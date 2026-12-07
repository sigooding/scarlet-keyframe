// Finds the pauses: every video piece on screen in the Festival Cut, and how long its picture stands still before the
// cut. A piece stands still when its clip runs out before the piece ends (the export holds the clip's last frame) or
// when the clip itself ends on held frames (an installer padded a short take to fill its shot).
//
//   npx vite-node scripts/festival/audit-video-fit.ts [--json out.json] [--min 0.25]
//
// For each piece it prints how long it is on screen, how much clip it has, where the clip's last real movement is, and
// so how long the picture is frozen before the cut ("frozen"), of which how much is past the clip's end ("past end").
// It also says whether the piece is a cutaway (its shot comes back after it) or ends its shot, and what comes next:
// that decides the fix (docs/timeline-fits-video-plan.md). Motion is measured as in scripts/festival/clip-facts.mjs (the
// build's clip facts are used where a file hasn't changed).
import { existsSync, statSync, writeFileSync } from "node:fs";
import bundledAudioDurations from "../../src/data/audio-durations.json";
import bundledFilm from "../../src/data/nobodys-witness-film.json";
import bundledEdits from "../../src/data/studio-edits.json";
import videoClips from "../../src/data/video-clips.json";
import { buildDirectorsCutById } from "../../src/core/directorsCut";
import { applyStudioMusicSync, buildKeyframes, createProjectState, parseImportPayload } from "../../src/core/model";
import { extractKnownMusicDurations } from "../../src/core/previewAudio";
import { FPS, playedFrames } from "../../src/core/timing";
// @ts-expect-error plain JS module shared with the build script
import { measureClip } from "./clip-facts.mjs";

const arg = (name: string) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined; };
const minFrozen = Number(arg("--min") ?? 0.25);

const voiceMap = new Map(Object.entries(bundledAudioDurations as Record<string, number>));
const imported = parseImportPayload(bundledFilm, "nobodys-witness-film.json", { voiceDurations: voiceMap });
const base = createProjectState({ ...imported, story: applyStudioMusicSync(imported.story, bundledEdits) }, [], bundledEdits);
const film = buildDirectorsCutById(base, "festival", voiceMap, extractKnownMusicDurations(bundledEdits));
const frames = buildKeyframes(film.story);

type Clip = { fps: number; frames: number; lastMovingS: number };
// the build's clip facts (src/data/video-clips.json) where the file is unchanged, else measured here the same way
const facts = videoClips as Record<string, { bytes: number; fps: number; frames: number; lastMoving: number }>;
async function measure(rel: string): Promise<Clip | null> {
  const file = `public${rel}`;
  if (!existsSync(file)) return null; // not a clip file (a logo card)
  const known = facts[rel]?.bytes === statSync(file).size ? facts[rel] : await measureClip(file);
  return known ? { fps: known.fps, frames: known.frames, lastMovingS: (known.lastMoving + 1) / known.fps } : null;
}

const pieces: { id: string; scene: string; atS: number; frames: number; clip: string; next?: string; nextKind: string; cutaway: boolean }[] = [];
let at = 0;
const baseOf = (id: string) => id.replace(/~fc\d+$/, "");
const pictureOf = (f: any) => String(f?.picture ?? f?.beat?.background ?? "");
frames.forEach((f: any, i) => {
  const pic = pictureOf(f);
  const n = playedFrames(f, voiceMap);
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
