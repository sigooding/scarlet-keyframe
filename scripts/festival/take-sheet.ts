// A review sheet for a planned video take: the user sees the shots before anything is generated, and suggests changes
// to the take (the user's rule, Dec 2026: "show me the shots that you plan to use for vid gen in future so i can make
// suggestions on the take").
//
//   npx vite-node scripts/festival/take-sheet.ts <out.jpg> <shot> [<shot> ...] [--title "..."] [--plan "..."]...
//        [--ref <picture>[::<job>]]... [--alt-ref <picture>[::<job>]]... [--map <picture>[::<job>]]...
//        [--not-sent <shot>[::<why>]]... [--shot "<shot>::<planned view>::<heading>::<what happens>"]... [--context N]
//
// One card per shot of the take: the picture the model would be given, the shot's id and scene, where it sits on the
// Festival Cut's clock, how long it is, what the cut shows there now (a still or which clip), every line spoken while it
// is on screen, timed from the take's start, and the board's own words for a shot nobody speaks in. N shots before and
// after (default 1) come as dimmed cards for context; one that shows the same picture as the take is flagged, because a
// still of it next to the take would freeze the actor at the cut. A shot id without "~fc" takes in all its pieces;
// "<id>~fc0" is the shot's first piece only. Each --plan is one line of the planned take (length, track, action, cuts,
// model, price), printed under the title. --ref adds a reference picture that isn't one of the shots' own
// (/film/img/..., asset:<id>, or video:/film/video/... for a frame of a clip).
//
// Two routes (the user, Dec 2026: "give me option in future to take that route but also give preview of images you will
// use before hand"). Route 1 sends the model the take's own pictures (the orange cards) plus the --ref pictures (blue).
// Route 2, room and characters only, sends only the --alt-ref pictures (green): the scene's place and its people, and
// the model frames every shot itself from the prompt. Give --alt-ref pictures to offer route 2 on the sheet; the header
// then says which pictures each route sends. "::<job>" after a reference prints what it is for under it, e.g.
// --alt-ref "/film/img/s72/69-the-wait.jpg::the lounge: room, light, pianist, clock".
// --map shows a picture for the user that is never sent to the model (grey): the set's 3D plan or a render of the shot's
// camera from the 3D world map (scripts/festival/greybox/, the user, 21 Dec 2026: "created 3d world map of the movie for
// references"). A --map, --ref or --alt-ref picture can also be a file in the repo, e.g. takes/greybox-guides/x.jpg.
// "make:" before a reference says it doesn't exist yet and will be made from that picture (an empty room from a shot of
// it, a character sheet from a still): its card is dimmed and says so, e.g. --alt-ref "make:/film/img/.../x.jpg::the bath, empty".
// --not-sent marks a take shot whose own picture route 1 leaves out (fewer references, or a board that's wrong): its
// card is dimmed and says why, e.g. --not-sent "nw_b1640::her face is hidden; the bend is described in words".
// --shot makes it a storyboard, the clearest sheet when the shots change: a row for each shot with its planned view (a 3D
// render of the new camera), what happens in plain words, and the still or clip the film has there now, small. The map
// then prints large, and a stretch of film between two shots of the take gets a line that says it stays.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import bundledAudioDurations from "../../src/data/audio-durations.json";
import bundledFilm from "../../src/data/nobodys-witness-film.json";
import bundledEdits from "../../src/data/studio-edits.json";
import directorExport from "../../src/data/director-export.json";
import festivalData from "../../src/data/festival-cut.json";
import { buildDirectorsCutById } from "../../src/core/directorsCut";
import { applyStudioMusicSync, buildKeyframes, createProjectState, parseImportPayload } from "../../src/core/model";
import { extractKnownMusicDurations } from "../../src/core/previewAudio";
import { FPS, playedFrames } from "../../src/core/timing";

const ROOT = resolve(import.meta.dirname ?? ".", "../..");
const args = process.argv.slice(2);
const flag = (name: string) => args.flatMap((a, i) => (a === name && args[i + 1] !== undefined ? [args[i + 1]] : []));
const valued = new Set(["--title", "--plan", "--ref", "--alt-ref", "--map", "--not-sent", "--shot", "--context"]);
const plain = args.filter((a, i) => !valued.has(a) && !valued.has(args[i - 1] ?? ""));
const [out, ...shots] = plain;
if (!out || !shots.length) {
  console.error("usage: take-sheet.ts <out.jpg> <shot> [<shot> ...] [--title t] [--plan line]... [--ref picture[::job]]... [--alt-ref picture[::job]]... [--map picture[::job]]... [--context N]");
  process.exit(1);
}
const context = Number(flag("--context")[0] ?? 1);

const voiceMap = new Map(Object.entries(bundledAudioDurations as Record<string, number>));
const imported = parseImportPayload(bundledFilm, "nobodys-witness-film.json", { voiceDurations: voiceMap });
const base = createProjectState({ ...imported, story: applyStudioMusicSync(imported.story, bundledEdits) }, [], bundledEdits);
const film = buildDirectorsCutById(base, "festival", voiceMap, extractKnownMusicDurations(bundledEdits));
const frames = buildKeyframes(film.story);
const starts: number[] = [];
let clock = 0;
for (const f of frames) { starts.push(clock); clock += playedFrames(f, voiceMap); }

const baseOf = (id: string) => id.replace(/~fc\d+$/, "");
const dir = mkdtempSync(join(tmpdir(), "take-sheet-"));
const exportPicture = new Map<string, string>();
const exportBeat = new Map<string, any>();
for (const scene of (directorExport as any).story.scenes) {
  for (const b of scene.dialogueBeats ?? []) { exportPicture.set(String(b.id), String(b.background ?? "")); exportBeat.set(String(b.id), b); }
}
const replacements = ((festivalData as any).pictureReplacements ?? {}) as Record<string, string>;
const shotPictures = ((festivalData as any).shotPictures ?? {}) as Record<string, string>;
type Caption = { text: string; inFrame: number; speaker?: string; isNarration?: boolean };
const textPatches = ((festivalData as any).textPatches ?? {}) as Record<string, { text?: string; captions?: Caption[] }>;
// The script's beats, each under the export shot it was merged into (the export keeps one beat per shot), so a card can
// give the board's words for everything that happens in its shot.
const merged = new Map<string, any[]>();
for (const scene of base.story.scenes) {
  let owner = "";
  for (const b of (scene.dialogueBeats ?? []) as any[]) {
    if (exportPicture.has(String(b.id))) owner = String(b.id);
    if (owner) merged.set(owner, [...(merged.get(owner) ?? []), b]);
  }
}
// what each insert cut shows, by its shot and first frame (an inserted still or clip has its own words)
const insertCuts = new Map<string, { from: number; text?: string }[]>();
for (const ins of ((festivalData as any).inserts ?? []) as any[]) insertCuts.set(String(ins.beatId), ins.cuts ?? []);
const boardOf = (id: string) => (merged.get(id) ?? (exportBeat.has(id) ? [exportBeat.get(id)] : [])).filter((b) => String(b.characterId ?? "") === "nw_narrator")
  .map((b) => String(textPatches[String(b.id)]?.text ?? b.text ?? "").trim()).filter(Boolean).join(" ");

// asset: pictures live inside the reel the Director's Export is built from; a clip shows its frame at 0.8 s
let assets: Map<string, string> | undefined;
let grabbed = 0;
function src(picture: string): string | undefined {
  if (picture.startsWith("asset:")) {
    assets ??= new Map(JSON.parse(readFileSync(join(ROOT, "exports/nobodys-witness.reel.json"), "utf8")).assets.map((a: any) => [String(a.id), String(a.dataUrl)]));
    return assets.get(picture.slice(6));
  }
  const rel = picture.replace(/^video:/, "");
  // a file in the repo itself (a 3D render or plan in takes/), not one of the film's own pictures
  if (!rel.startsWith("/film/") && !picture.startsWith("video:") && existsSync(join(ROOT, rel))) return pathToFileURL(join(ROOT, rel)).href;
  const file = join(ROOT, "public", rel);
  if (!rel.startsWith("/film/") || !existsSync(file)) return undefined;
  if (!picture.startsWith("video:")) return pathToFileURL(file).href;
  const still = join(dir, `frame-${(grabbed += 1)}.jpg`);
  try {
    execFileSync("ffmpeg", ["-nostdin", "-v", "error", "-ss", "0.8", "-i", file, "-frames:v", "1", "-q:v", "3", "-y", still]);
    return pathToFileURL(still).href;
  } catch {
    return undefined;
  }
}

const matches = (shot: string, id: string) => shot === id || shot === `${id}~fc0` || (!shot.includes("~fc") && shot === baseOf(id));
const wanted = (id: string) => shots.some((s) => matches(s, id));
const indices = frames.map((f, i) => (wanted(String(f.beat.id)) ? i : -1)).filter((i) => i >= 0);
const missing = shots.filter((s) => !frames.some((f) => matches(s, String(f.beat.id))));
if (!indices.length || missing.length) {
  console.error(`not in the Festival Cut: ${missing.join(", ") || shots.join(", ")}`);
  process.exit(1);
}
const takeStart = starts[indices[0]];
const shotStart = new Map<string, number>();
frames.forEach((f, i) => { if (!shotStart.has(baseOf(String(f.beat.id)))) shotStart.set(baseOf(String(f.beat.id)), starts[i]); });
const takeEnd = starts[indices[indices.length - 1]] + playedFrames(frames[indices[indices.length - 1]], voiceMap);

// one card per shot (its pieces together), in film order, with the context around the take
type Card = {
  id: string; scene: string; startF: number; frames: number; picture: string; now: string[]; lines: string[]; board: string;
  role: "take" | "before" | "after" | "ref" | "alt" | "map"; samePicture?: boolean; cuts: string[]; job?: string;
  toMake?: boolean;
};
const cards: Card[] = [];
const pictureOf = (f: any) => String(f?.picture ?? f?.beat?.background ?? "");
const seconds = (f: number) => `${(f / FPS).toFixed(2)} s`;
function addCard(i: number, role: Card["role"]) {
  const f: any = frames[i];
  const id = String(f.beat.id);
  const key = role === "take" && !shots.includes(id) ? baseOf(id) : id;
  let card = cards.find((c) => c.id === key && c.role === role);
  if (!card) {
    // the picture: a still the cut shows now, else the shot's own picture in the export; a piece that plays a clip
    // shows a frame of it (an insert's picture isn't the shot's own)
    const shownNow = pictureOf(f);
    const exp = exportPicture.get(baseOf(id)) ?? "";
    const picture = shownNow && !shownNow.startsWith("video:") ? (replacements[shownNow] ?? shownNow)
      : id.includes("~fc") && shownNow ? shownNow : (shotPictures[id] ?? replacements[exp] ?? exp);
    // the board's words: what happens in the shot (a piece of a split shot leaves them to the shot's own card)
    const board = key.includes("~fc") ? "" : boardOf(baseOf(id));
    card = { id: key, scene: String(f.sceneId), startF: starts[i], frames: 0, picture, now: [], lines: [], board, role, cuts: [] };
    cards.push(card);
  }
  const shown = pictureOf(f);
  const piece = `${seconds(starts[i] - takeStart)} to ${seconds(starts[i] + playedFrames(f, voiceMap) - takeStart)}`;
  card.now.push(shown.startsWith("video:") ? `${piece}: clip ${shown.split("/").pop()}` : `${piece}: still ${shown.split("/").pop()}`);
  const offset = starts[i] - (shotStart.get(baseOf(id)) ?? starts[i]);
  const cut = (insertCuts.get(baseOf(id)) ?? []).find((c) => Math.abs(Number(c.from) - offset) <= 2);
  if (cut?.text && !/lip sync$/i.test(cut.text)) card.cuts.push(`cut from ${seconds(starts[i] - takeStart)}: ${cut.text}`);
  card.frames += playedFrames(f, voiceMap);
}
for (let k = 1; k <= context; k += 1) {
  let i = indices[0] - k;
  while (i >= 0 && wanted(String(frames[i].beat.id))) i -= 1;
  if (i >= 0) addCard(i, "before");
}
cards.reverse();
for (const i of indices) addCard(i, "take");
for (let k = 1, i = indices[indices.length - 1] + 1; k <= context && i < frames.length; k += 1, i += 1) {
  while (i < frames.length && wanted(String(frames[i].beat.id))) i += 1;
  if (i < frames.length) addCard(i, "after");
}
// every line spoken while a card is on screen, from the film's own voice clips, timed from the take's start
const beatByVoice = new Map<string, any>();
for (const story of [base.story, film.story]) for (const scene of story.scenes) {
  for (const b of (scene.dialogueBeats ?? []) as any[]) if (b.audioUrl) beatByVoice.set(String(b.audioUrl), b);
}
const startOf = new Map(frames.map((f, i) => [String(f.beat.id), starts[i]]));
const voices = (film.audioClips ?? []).filter((c) => c.lane === "voice" && startOf.has(c.anchorId)).map((c) => {
  const from = startOf.get(c.anchorId)! + Math.round((c.offsetMs / 1000) * FPS);
  const beat = beatByVoice.get(c.src);
  // a line the Festival Cut adds has no beat: its words are in its shot's subtitles, at its time
  const atFrame = Math.round((c.offsetMs / 1000) * FPS);
  const caption = beat ? undefined : (textPatches[baseOf(c.anchorId)]?.captions ?? [])
    .find((k) => !k.isNarration && Math.abs(Number(k.inFrame) - atFrame) <= 12);
  const file = (c.src.split("/").pop() ?? "").replace(/\.mp3$/, "");
  const who = beat?.characterId ? String(beat.characterId).replace(/^nw_/, "").replace(/_/g, " ") : caption?.speaker ?? file.split("-")[1] ?? "";
  const words = String(beat?.text ?? caption?.text ?? file.split("-").slice(2).join(" "));
  return { from, to: from + Math.round((c.durationMs / 1000) * FPS), who, words };
});
for (const card of cards) {
  if (card.startF < 0) continue;
  for (const v of voices.filter((x) => x.from < card.startF + card.frames && x.to > card.startF).sort((a, b) => a.from - b.from)) {
    card.lines.push(`${seconds(v.from - takeStart)} to ${seconds(v.to - takeStart)} · ${v.who.toUpperCase()}: ${v.words}`);
  }
}
const takePictures = new Set(cards.filter((c) => c.role === "take").map((c) => c.picture));
// a neighbour that already plays a clip of that picture can't freeze; one that shows it as a still can
for (const c of cards) if (c.role !== "take" && c.picture && takePictures.has(c.picture) && c.now.some((n) => n.includes(": still "))) c.samePicture = true;
const refCard = (spec: string, role: "ref" | "alt" | "map"): Card => {
  const [named, job = ""] = spec.split("::");
  const toMake = named.startsWith("make:");
  const picture = toMake ? named.slice(5) : named;
  return { id: toMake ? "to be made" : picture.split("/").pop() ?? picture, scene: "reference", startF: -1, frames: 0, picture, now: [], lines: [], board: "", role, cuts: [], job, toMake };
};
for (const ref of flag("--ref")) cards.push(refCard(ref, "ref"));
for (const ref of flag("--alt-ref")) cards.push(refCard(ref, "alt"));
for (const ref of flag("--map")) cards.push(refCard(ref, "map"));
const routes = flag("--alt-ref").length > 0;
const notSent = new Map(flag("--not-sent").map((spec) => { const [id, why = ""] = spec.split("::"); return [id, why] as [string, string]; }));
const planned = new Map(flag("--shot").map((spec) => { const [id, view = "", heading = "", ...words] = spec.split("::"); return [id, { view, heading, words: words.join("::") }] as const; }));
const unknown = [...planned.keys()].filter((id) => !cards.some((c) => c.role === "take" && c.id === id));
if (unknown.length) { console.error(`--shot names a shot that isn't in the take: ${unknown.join(", ")}`); process.exit(1); }
const unsent = (c: Card) => c.role === "take" && notSent.has(c.id);
const allSent = notSent.size ? " except the ones marked not sent" : "";
const roleLabel = (r: Card["role"]) => (r === "take" ? "in the take" : r === "alt" ? "route 2 picture" : r === "map" ? "3D map, not sent" : r === "ref" && routes ? "route 1 reference" : r);
const blue = flag("--ref").length;
const sends = routes
  ? `Route 1 (the boards) sends the model the orange pictures${allSent}${blue ? ", and the blue ones" : ""}. Route 2 (room and characters only) sends only the green ones: the model frames every shot itself from the prompt. Check the setting behind each person in a green picture: the model can copy it into a shot (test A, Dec 2026, took its last shot's street from the character picture).`
  : `The model gets the orange pictures${allSent}${blue ? ", and the blue ones" : ""}.`;
const sendsAll = planned.size ? `The model gets ${routes ? "only the green pictures and the words of the prompt, and frames every shot itself" : "the pictures marked below"}. The 3D views, the map and the pictures in the film now are for us: never sent.` : flag("--map").length ? `${sends} The grey ones are for us only (the 3D world map): never sent.` : sends;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const filmClock = (f: number) => { const s = f / FPS; return `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`; };
const title = flag("--title")[0] ?? shots.join(" + ");
const rows = cards.filter((c) => c.role === "take" && planned.has(c.id));
/** With --shot texts: a shot of the take without one of its own is played inside the shot before it. It is replaced too. */
const inside = (c: (typeof cards)[number]) => planned.size > 0 && c.role === "take" && !planned.has(c.id);
const rest = cards.filter((c) => !rows.includes(c) && !inside(c)).sort((a, b) => (planned.size ? Number(b.role === "map") - Number(a.role === "map") : 0));
const storyboard = rows.map((c, i) => {
  const plan = planned.get(c.id)!;
  const view = src(plan.view), now = src(c.picture);
  const before = rows[i - 1];
  const from = before ? cards.filter((x) => inside(x) && x.startF > before.startF && x.startF < c.startF).reduce((f, x) => Math.max(f, x.startF + x.frames), before.startF + before.frames) : c.startF;
  const between = c.startF > from ? `<div class="between">The film between these two shots (${filmClock(from)} to ${filmClock(c.startF)}) stays as it is.</div>` : "";
  return `${between}<div class="shot">${view ? `<img class="view" src="${view}">` : `<div class="noimg view">${esc(plan.view || "no view")}</div>`}<div class="words"><h2>${i + 1}. ${esc(plan.heading)}</h2>${esc(plan.words)}</div>
<div class="now">${now ? `<img src="${now}">` : ""}<div>In the film now, at ${filmClock(c.startF)}, ${(c.frames / FPS).toFixed(1)} s</div></div></div>`;
}).join("");
const html = `<!doctype html><meta charset="utf-8"><style>
body{margin:0;background:#111;color:#ddd;font:15px/1.35 "DejaVu Sans",sans-serif;width:1950px}
header{padding:18px 22px 6px} h1{margin:0 0 6px;font-size:24px;color:#fff} .plan{margin:2px 0;color:#cfc6b0}
.meta{color:#999;margin-top:6px} .grid{display:flex;flex-wrap:wrap;gap:14px;padding:14px 22px 22px}
.card{width:460px;background:#1c1c1c;border:3px solid #333;border-radius:8px;overflow:hidden}
.card.take{border-color:#e0a030} .card.before,.card.after{opacity:.6} .card.ref{border-color:#5a8fd0} .card.alt{border-color:#4fbf7a} .card.map{border-color:#8a8a8a;border-style:dashed}
.card img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;background:#000}
.noimg{aspect-ratio:16/9;display:flex;align-items:center;justify-content:center;color:#777;background:#000}
.body{padding:8px 10px 10px} .id{font-weight:bold;color:#fff} .role{float:right;font-size:12px;text-transform:uppercase;color:#e0a030}
.before .role,.after .role{color:#aaa} .ref .role{color:#7fb0ff} .alt .role{color:#7fe0a0} .map .role{color:#c8c8c8} .small{color:#999;font-size:13px} .line{margin-top:4px;color:#f2e7cf}
.job{margin-top:4px;color:#e8e8e8;font-weight:bold} .sends{margin-top:6px;color:#fff}
.board{margin-top:4px;color:#b9b2a2;font-style:italic} .same{margin-top:6px;color:#ff7a6a;font-weight:bold}
.card.unsent{border-style:dashed;border-color:#8a6a30} .card.make{border-style:dashed} .card.unsent img,.card.make img{opacity:.45} .unsent-note{margin-top:6px;color:#e0a030;font-weight:bold}
.shot{display:flex;gap:22px;margin:14px 22px 0;background:#1c1c1c;border:3px solid #e0a030;border-radius:8px;overflow:hidden} .shot .view{flex:none;width:800px;aspect-ratio:16/9;object-fit:cover;display:flex}
.words{flex:1;padding:16px 0;font-size:25px;line-height:1.38;color:#f2efe6} h2{margin:0 0 10px;font-size:29px;color:#ffc861} .now{flex:none;width:470px;padding:16px 16px 16px 0;color:#999;font-size:16px} .now img{width:100%;aspect-ratio:16/9;object-fit:cover;opacity:.8;margin-bottom:6px}
.between{margin:14px 22px 0;padding:10px 18px;border-radius:8px;background:#26333d;color:#cfe3f2;font-size:22px}
.board-sheet h1{font-size:38px} .board-sheet .plan{font-size:23px;margin:5px 0} .board-sheet .sends{font-size:20px;color:#b8b8b8} .board-sheet .grid{display:grid;grid-template-columns:repeat(4,460px);align-items:start} .board-sheet .job{font-size:18px}
.board-sheet .card.map{width:934px;grid-column:span 2;grid-row:span 2} .board-sheet .card.map img{aspect-ratio:auto} .board-sheet .card.make img{opacity:.8} .board-sheet .card.alt img,.board-sheet .card.ref img{object-fit:contain}
</style><body class="${planned.size ? "board-sheet" : ""}"><header><h1>${esc(title)}</h1>${flag("--plan").map((p) => `<div class="plan">${esc(p)}</div>`).join("")}
<div class="sends">${esc(sendsAll)}</div>
${planned.size ? "" : `<div class="meta">Take: ${filmClock(takeStart)} to ${filmClock(takeEnd)} on the Festival Cut's clock, ${seconds(takeEnd - takeStart)}. Orange: the take's shots. Dimmed: the shots either side. Times are from the take's start.</div>`}</header>${storyboard}
<div class="grid">${rest.map((c) => {
  const s = src(c.picture);
  return `<div class="card ${c.role}${unsent(c) ? " unsent" : ""}${c.toMake ? " make" : ""}">${s ? `<img src="${s}">` : `<div class="noimg">${esc(c.picture || "no picture")}</div>`}<div class="body">
<span class="role">${roleLabel(c.role)}</span><span class="id">${esc(c.id)}</span>
${c.startF >= 0 ? `<div class="small">${esc(c.scene)} · at ${filmClock(c.startF)} · ${seconds(c.frames)} · picture ${esc(c.picture.split("/").pop() ?? "")}</div>` : `<div class="small">${esc(c.picture)}</div>`}
${c.now.map((n) => `<div class="small">now ${esc(n)}</div>`).join("")}
${c.lines.map((l) => `<div class="line">${esc(l)}</div>`).join("")}
${c.job ? `<div class="job">${esc(c.job)}</div>` : ""}
${c.board ? `<div class="board">board: ${esc(c.board)}</div>` : ""}
${c.cuts.map((t) => `<div class="board">${esc(t)}</div>`).join("")}
${unsent(c) ? `<div class="unsent-note">Not sent to the model${notSent.get(c.id) ? `: ${esc(notSent.get(c.id) ?? "")}` : ""}</div>` : ""}
${c.toMake ? `<div class="unsent-note">Not made yet: this is the picture it will be made from</div>` : ""}
${c.samePicture ? `<div class="same">Same picture as the take: a still of it here would freeze the actor at the cut.</div>` : ""}</div></div>`;
}).join("")}</div>`;

const page = join(dir, "sheet.html");
writeFileSync(page, html);
const browser = await chromium.launch().catch(() => chromium.launch({ executablePath: "/opt/pw-browsers/chromium" }));
const tab = await browser.newPage({ viewport: { width: 1950, height: 800 }, deviceScaleFactor: 1.5 });
await tab.goto(pathToFileURL(page).href, { waitUntil: "load" });
await tab.screenshot({ path: out, fullPage: true, type: out.endsWith(".png") ? "png" : "jpeg", ...(out.endsWith(".png") ? {} : { quality: 85 }) });
await browser.close();
rmSync(dir, { recursive: true, force: true });
console.log(`${out}: ${cards.filter((c) => c.role === "take").length} shot(s) in the take, ${seconds(takeEnd - takeStart)}, from ${filmClock(takeStart)}`);
