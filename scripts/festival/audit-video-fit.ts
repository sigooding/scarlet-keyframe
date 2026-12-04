// Finds the pauses: every video piece on screen in the Festival Cut, and how long its picture stands still before the
// cut. A piece stands still when its clip runs out before the piece ends (the export holds the clip's last frame) or
// when the clip itself ends on held frames (an installer padded a short take to fill its shot).
//
//   npx vite-node scripts/festival/audit-video-fit.ts [--json out.json] [--min 0.25]
//
// For each piece it prints how long it is on screen, how much clip it has, where the clip's last real movement is, and
// so how long the picture is frozen before the cut ("frozen"), of which how much is past the clip's end ("past end").
// It also says whether the piece is a cutaway (its shot comes back after it) or ends its shot, and what comes next:
// that decides the fix (docs/timeline-fits-video-plan.md). Motion is the mean absolute difference between neighbouring
// frames at 96x54 grey (0-255); a frame differing by less than 0.05 from the one before is a held frame.
import { execFile } from "node:child_process";
import { writeFileSync } from "node:fs";
import { promisify } from "node:util";
import bundledAudioDurations from "../../src/data/audio-durations.json";
import bundledFilm from "../../src/data/nobodys-witness-film.json";
import bundledEdits from "../../src/data/studio-edits.json";
import { buildDirectorsCutById } from "../../src/core/directorsCut";
import { applyStudioMusicSync, buildKeyframes, createProjectState, parseImportPayload } from "../../src/core/model";
import { extractKnownMusicDurations } from "../../src/core/previewAudio";
import { clipFrames, FPS } from "../../src/core/timing";

const run = promisify(execFile);
const W = 96, H = 54, HELD = 0.05;
const arg = (name: string) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined; };
const minFrozen = Number(arg("--min") ?? 0.25);

const voiceMap = new Map(Object.entries(bundledAudioDurations as Record<string, number>));
const imported = parseImportPayload(bundledFilm, "nobodys-witness-film.json", { voiceDurations: voiceMap });
const base = createProjectState({ ...imported, story: applyStudioMusicSync(imported.story, bundledEdits) }, [], bundledEdits);
const film = buildDirectorsCutById(base, "festival", voiceMap, extractKnownMusicDurations(bundledEdits));
const frames = buildKeyframes(film.story);

type Clip = { fps: number; frames: number; lastMovingS: number };
async function measure(rel: string): Promise<Clip | null> {
  const file = `public${rel}`;
  try {
    const probe = await run("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate", "-of", "csv=p=0", file]);
    const [a, b] = probe.stdout.trim().split(/\s+/)[0].replace(/,$/, "").split("/").map(Number);
    const fps = a / (b || 1);
    const { stdout } = await run("ffmpeg", ["-nostdin", "-v", "error", "-i", file, "-vf", `scale=${W}:${H},format=gray`, "-f", "rawvideo", "-"],
      { encoding: "buffer", maxBuffer: 1 << 30 });
    const n = Math.floor(stdout.length / (W * H));
    const diff: number[] = [0];
    for (let i = 1; i < n; i += 1) {
      let sum = 0;
      for (let p = 0; p < W * H; p += 1) sum += Math.abs(stdout[i * W * H + p] - stdout[(i - 1) * W * H + p]);
      diff.push(sum / (W * H));
    }
    // the last frame that moves, with a neighbour that moves too: a lone blip among held frames is the encoder
    // starting a new keyframe, not movement
    let lastMoving = 0;
    for (let i = 1; i < n; i += 1) {
      if (diff[i] >= HELD && ((diff[i - 1] ?? 0) >= HELD || (diff[i + 1] ?? 0) >= HELD)) lastMoving = i;
    }
    if (!(fps > 0) || n === 0) return null;
    return { fps, frames: n, lastMovingS: (lastMoving + 1) / fps };
  } catch {
    return null; // not a decodable clip (a logo card, a missing file)
  }
}

const pieces: { id: string; scene: string; atS: number; frames: number; clip: string; next?: string; nextKind: string; cutaway: boolean }[] = [];
let at = 0;
const baseOf = (id: string) => id.replace(/~fc\d+$/, "");
const pictureOf = (f: any) => String(f?.picture ?? f?.beat?.background ?? "");
frames.forEach((f: any, i) => {
  const pic = pictureOf(f);
  const n = clipFrames(f);
  if (pic.startsWith("video:/film/video/festival/")) {
    const next: any = frames[i + 1];
    const nextPic = pictureOf(next);
    pieces.push({
      id: String(f.beat.id), scene: String(f.sceneId), atS: at / FPS, frames: n, clip: pic.slice(6),
      next: next ? String(next.beat.id) : undefined,
      nextKind: !next ? "end" : nextPic.startsWith("video:") ? (nextPic.includes("/lipsync-") ? "lip sync" : "clip") : "still",
      cutaway: Boolean(next) && baseOf(String(next.beat.id)) === baseOf(String(f.beat.id)),
    });
  }
  at += n;
});

const clips = new Map<string, Clip | null>();
const todo = [...new Set(pieces.map((p) => p.clip))];
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let rel = todo.shift(); rel; rel = todo.shift()) clips.set(rel, await measure(rel));
}));

const rows = pieces.flatMap((p) => {
  const c = clips.get(p.clip);
  if (!c) return [];
  const shownS = p.frames / FPS;
  const clipS = c.frames / c.fps;
  return [{ ...p, shownS: +shownS.toFixed(3), clipS: +clipS.toFixed(3), lastMovingS: +c.lastMovingS.toFixed(3),
    frozenS: +Math.max(0, shownS - c.lastMovingS).toFixed(3), pastEndS: +Math.max(0, shownS - clipS).toFixed(3) }];
});
const json = arg("--json");
if (json) writeFileSync(json, JSON.stringify(rows, null, 1));

const bad = rows.filter((r) => r.frozenS >= minFrozen).sort((a, b) => b.frozenS - a.frozenS);
const clock = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`;
console.log(`${rows.length} video pieces on screen. Frozen ${minFrozen}s or more before the cut: ${bad.length} ` +
  `(${bad.filter((r) => r.pastEndS > 0).length} of them run past the end of their clip). Frozen in all: ${bad.reduce((s, r) => s + r.frozenS, 0).toFixed(1)}s`);
console.log("frozen  past end  piece           at       on screen  clip ends  moves until  kind / next");
for (const r of bad) {
  console.log(`${r.frozenS.toFixed(2).padStart(5)}s  ${r.pastEndS.toFixed(2).padStart(6)}s  ${r.id.padEnd(15)} ${clock(r.atS).padStart(7)}  ` +
    `${r.shownS.toFixed(2).padStart(7)}s  ${r.clipS.toFixed(2).padStart(7)}s  ${r.lastMovingS.toFixed(2).padStart(9)}s  ` +
    `${r.cutaway ? "cutaway" : "ends shot"} / ${r.nextKind}  ${r.clip.split("/").pop()}`);
}
