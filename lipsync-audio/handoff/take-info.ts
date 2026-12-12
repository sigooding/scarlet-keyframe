// A review sheet for a planned video take: the user sees the shots before anything is generated, and suggests changes
// to the take (the user's rule, Dec 2026: "show me the shots that you plan to use for vid gen in future so i can make
// suggestions on the take").
//
//   npx vite-node scripts/festival/take-sheet.ts <out.jpg> <shot> [<shot> ...] [--title "..."] [--plan "..."]...
//        [--ref <picture>[::<job>]]... [--alt-ref <picture>[::<job>]]... [--not-sent <shot>[::<why>]]... [--context N]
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
// --not-sent marks a take shot whose own picture route 1 leaves out (fewer references, or a board that's wrong): its
// card is dimmed and says why, e.g. --not-sent "nw_b1640::her face is hidden; the bend is described in words".
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import bundledAudioDurations from "/home/user/scarlet-keyframe/src/data/audio-durations.json";
import bundledFilm from "/home/user/scarlet-keyframe/src/data/nobodys-witness-film.json";
import bundledEdits from "/home/user/scarlet-keyframe/src/data/studio-edits.json";
import directorExport from "/home/user/scarlet-keyframe/src/data/director-export.json";
import festivalData from "/home/user/scarlet-keyframe/src/data/festival-cut.json";
import { buildDirectorsCutById } from "/home/user/scarlet-keyframe/src/core/directorsCut";
import { applyStudioMusicSync, buildKeyframes, createProjectState, parseImportPayload } from "/home/user/scarlet-keyframe/src/core/model";
import { extractKnownMusicDurations } from "/home/user/scarlet-keyframe/src/core/previewAudio";
import { FPS, playedFrames } from "/home/user/scarlet-keyframe/src/core/timing";

const ROOT = "/home/user/scarlet-keyframe";
const args = process.argv.slice(2);
const flag = (name: string) => args.flatMap((a, i) => (a === name && args[i + 1] !== undefined ? [args[i + 1]] : []));
const valued = new Set(["--title", "--plan", "--ref", "--alt-ref", "--not-sent", "--context"]);
const plain = args.filter((a, i) => !valued.has(a) && !valued.has(args[i - 1] ?? ""));
const [out, ...shots] = plain;
if (!out || !shots.length) {
  console.error("usage: take-sheet.ts <out.jpg> <shot> [<shot> ...] [--title t] [--plan line]... [--ref picture[::job]]... [--alt-ref picture[::job]]... [--context N]");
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
  role: "take" | "before" | "after" | "ref" | "alt"; samePicture?: boolean; cuts: string[]; job?: string;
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
      : id.includes("~fc") && shownNow ? shownNow : (replacements[exp] ?? exp);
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

for (const c of cards) {
  console.log(`\n[${c.role}${c.samePicture ? " SAME PICTURE AS TAKE" : ""}] ${c.id} ${seconds(c.startF - takeStart)} +${seconds(c.frames)}  ${c.picture}`);
  for (const n of c.now) console.log(`   now: ${n}`);
  if (c.board) console.log(`   board: ${c.board}`);
  for (const k of c.cuts) console.log(`   ${k}`);
  for (const l of c.lines) console.log(`   ${l}`);
}
console.log(`\ntake ${seconds(takeEnd - takeStart)} from ${(takeStart / FPS).toFixed(2)} s`);
