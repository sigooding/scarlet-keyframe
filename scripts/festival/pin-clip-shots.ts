// Pins the length of every shot (or cutaway piece) that shows a video clip: `clipShotFrames` in
// src/data/festival-cut.json. The festival test fails when a pinned shot changes length, the way lipSyncTimings guards
// the lines, so a clip's shot never drifts without someone deciding it should (docs/timeline-fits-video-plan.md, code
// work 4). Lengths are the app's: a montage or song shot runs on its voice's measured length.
//
//   npx vite-node scripts/festival/pin-clip-shots.ts                    pins shots that have none, drops pins of shots
//                                                                        that no longer show a clip, and lists any shot
//                                                                        whose length differs from its pin
//   npx vite-node scripts/festival/pin-clip-shots.ts --repin <shot>...  re-pins those shots (once you have decided they
//                                                                        should change length, e.g. a new take)
//   npx vite-node scripts/festival/pin-clip-shots.ts --all              re-pins every shot
import { readFileSync, writeFileSync } from "node:fs";
import bundledAudioDurations from "../../src/data/audio-durations.json";
import bundledFilm from "../../src/data/nobodys-witness-film.json";
import bundledEdits from "../../src/data/studio-edits.json";
import { buildDirectorsCutById } from "../../src/core/directorsCut";
import { applyStudioMusicSync, buildKeyframes, createProjectState, parseImportPayload } from "../../src/core/model";
import { extractKnownMusicDurations } from "../../src/core/previewAudio";
import { playedFrames } from "../../src/core/timing";

const FILE = "src/data/festival-cut.json";
const args = process.argv.slice(2);
const all = args.includes("--all");
const repinAt = args.indexOf("--repin");
const repin = new Set(repinAt >= 0 ? args.slice(repinAt + 1).filter((a) => !a.startsWith("--")) : []);

const voiceMap = new Map(Object.entries(bundledAudioDurations as Record<string, number>));
const imported = parseImportPayload(bundledFilm, "nobodys-witness-film.json", { voiceDurations: voiceMap });
const base = createProjectState({ ...imported, story: applyStudioMusicSync(imported.story, bundledEdits) }, [], bundledEdits);
const film = buildDirectorsCutById(base, "festival", voiceMap, extractKnownMusicDurations(bundledEdits));

const shown = new Map<string, number>();
for (const f of buildKeyframes(film.story)) {
  const picture = String(f.picture ?? f.beat.background ?? "");
  if (picture.startsWith("video:")) shown.set(String(f.beat.id), playedFrames(f, voiceMap));
}
for (const id of repin) if (!shown.has(id)) throw new Error(`${id} shows no video clip`);

const data = JSON.parse(readFileSync(FILE, "utf8"));
const pins: Record<string, number> = data.clipShotFrames ?? {};
const next: Record<string, number> = {};
const changed: string[] = [];
const drift: string[] = [];
for (const id of [...shown.keys()].sort()) {
  const frames = shown.get(id)!;
  const pin = pins[id];
  if (pin === undefined || all || repin.has(id)) {
    next[id] = frames;
    if (pin !== frames) changed.push(`${id}: ${pin ?? "no pin"} -> ${frames} frames`);
  } else {
    next[id] = pin;
    if (pin !== frames) drift.push(`${id}: pinned at ${pin} frames, plays ${frames}`);
  }
}
const dropped = Object.keys(pins).filter((id) => !shown.has(id));
data.clipShotFrames = next;
writeFileSync(FILE, `${JSON.stringify(data, null, 1)}\n`);

console.log(`${shown.size} shots with a clip; ${changed.length} pinned or re-pinned; ${dropped.length} pins dropped`);
for (const line of changed) console.log(`  pinned ${line}`);
for (const id of dropped) console.log(`  dropped ${id} (shows no clip now)`);
if (drift.length) {
  console.log(`${drift.length} shots differ from their pins (the festival test fails until they are fixed or re-pinned with --repin):`);
  for (const line of drift) console.log(`  ${line}`);
}
