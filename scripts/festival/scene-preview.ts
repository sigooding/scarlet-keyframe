// What the Festival Cut plays between two shots, as JSON for scene_preview.py: the shots (picture or clip, frames,
// subtitles) and every sound that is heard there.   npx vite-node scripts/festival/scene-preview.ts <first shot> <last shot>
import durations from "../../src/data/audio-durations.json";
import film from "../../src/data/nobodys-witness-film.json";
import edits from "../../src/data/studio-edits.json";
import { effectiveCaptionsForBeat } from "../../src/core/captions";
import { buildDirectorsCutById } from "../../src/core/directorsCut";
import { applyStudioMusicSync, buildKeyframes, createProjectState, parseImportPayload } from "../../src/core/model";
import { extractKnownMusicDurations } from "../../src/core/previewAudio";
import { FPS, playedFrames } from "../../src/core/timing";

const [first, last = first] = process.argv.slice(2);
const voices = new Map(Object.entries(durations as Record<string, number>));
const imported = parseImportPayload(film, "nobodys-witness-film.json", { voiceDurations: voices });
const base = createProjectState({ ...imported, story: applyStudioMusicSync(imported.story, edits) }, [], edits);
const cut = buildDirectorsCutById(base, "festival", voices, extractKnownMusicDurations(edits));
let at = 0;
const shots = buildKeyframes(cut.story).map((k) => {
  const id = String(k.beat.id), frames = playedFrames(k, voices), from = at;
  at += frames;
  const captions = effectiveCaptionsForBeat(k.beat, frames).map((c) => ({ text: c.text, in: c.inFrame, out: c.outFrame }));
  return { id, from, frames, picture: String(k.beat.background ?? ""), captions };
});
const a = shots.findIndex((s) => s.id === first), b = shots.findIndex((s) => s.id === last);
if (a < 0 || b < a) throw new Error(`no such run of shots: ${first} to ${last}`);
const t0 = shots[a].from / FPS, t1 = (shots[b].from + shots[b].frames) / FPS;
const start = new Map(shots.map((s) => [s.id, s.from / FPS]));
const sounds = (cut.audioClips ?? [])
  .map((c) => ({ ...c, at: (start.get(c.anchorId) ?? 0) + c.offsetMs / 1000 - t0 }))
  .filter((c) => start.has(c.anchorId) && c.at < t1 - t0 && c.at + c.durationMs / 1000 > 0);
console.log(JSON.stringify({ clock: t0, shots: shots.slice(a, b + 1), sounds }));
