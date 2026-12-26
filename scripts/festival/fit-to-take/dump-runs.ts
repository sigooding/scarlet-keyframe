// For each take: the festival shots it covers (start frame, frames, captions) and the voice clips anchored to them.
//   npx vite-node dump-runs.ts <out.json> <name>:<firstBeat>:<seconds> ...
import { writeFileSync } from "node:fs";
import bundledAudioDurations from "../../../src/data/audio-durations.json";
import bundledFilm from "../../../src/data/nobodys-witness-film.json";
import bundledEdits from "../../../src/data/studio-edits.json";
import { effectiveCaptionsForBeat } from "../../../src/core/captions";
import { buildDirectorsCutById } from "../../../src/core/directorsCut";
import { applyStudioMusicSync, buildKeyframes, createProjectState, parseImportPayload } from "../../../src/core/model";
import { extractKnownMusicDurations } from "../../../src/core/previewAudio";
import { FPS, playedFrames } from "../../../src/core/timing";
import { buildTimelineClips } from "../../../src/sequence/animate";
const [out, ...specs] = process.argv.slice(2);
const voiceMap = new Map(Object.entries(bundledAudioDurations as Record<string, number>));
const imported = parseImportPayload(bundledFilm, "nobodys-witness-film.json", { voiceDurations: voiceMap });
const base = createProjectState({ ...imported, story: applyStudioMusicSync(imported.story, bundledEdits) }, [], bundledEdits);
const festival = buildDirectorsCutById(base, "festival", voiceMap, extractKnownMusicDurations(bundledEdits));
const keys = buildKeyframes(festival.story);
const rows: { id: string; start: number; frames: number; captions: unknown; background: string }[] = [];
buildTimelineClips(keys, voiceMap); // tells each shot where its words are
let at = 0;
for (const f of keys) {
  const n = playedFrames(f, voiceMap);
  // a subtitle that comes straight from the script has no times of its own: give it some, so repace.py moves it with its line
  const own = (f.beat as { captions?: unknown }).captions;
  const captions = Array.isArray(own) || !f.beat.audioUrl ? own ?? []
    : effectiveCaptionsForBeat(f.beat, n).map((c) => ({ ...c, speaker: f.speaker, isNarration: false }));
  rows.push({ id: String(f.beat.id), start: at, frames: n, captions, background: String(f.beat.background ?? "") });
  at += n;
}
const result: Record<string, unknown> = {};
for (const spec of specs) {
  const [name, first, secs] = spec.split(":");
  const i0 = rows.findIndex((r) => r.id === first);
  if (i0 < 0) throw new Error(`no shot ${first}`);
  const s0 = rows[i0].start;
  const shots = [];
  for (let i = i0; i < rows.length && rows[i].start < s0 + Number(secs) * FPS - 2; i++) shots.push(rows[i]);
  const ids = new Set(shots.map((s) => s.id));
  const startOf = new Map(rows.map((r) => [r.id, r.start]));
  const voices = (festival.audioClips ?? [])
    .filter((c) => c.lane === "voice" && ids.has(c.anchorId))
    .map((c) => ({ id: c.id, src: c.src, anchorId: c.anchorId, inMs: c.inMs, durationMs: c.durationMs, offsetMs: c.offsetMs, gain: c.gain,
                   takeMs: Math.round(((startOf.get(c.anchorId)! - s0) / FPS) * 1000 + c.offsetMs) }));
  result[name] = { startFrame: s0, shots: shots.map((s) => ({ ...s, takeFrame: s.start - s0 })), voices };
}
writeFileSync(out, JSON.stringify(result, null, 1));
console.log("ok", Object.keys(result).join(" "));
