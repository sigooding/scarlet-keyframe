// The clock, the shots and the sound of one scene of the Festival Cut, for a grey-box animatic
// (scripts/festival/greybox/): the film's own cut, line times and sound track, taken straight from the cut.
//
//   npx vite-node scripts/festival/animatic-track.ts <scene id> <out dir> [--wav]
//
// Writes <out dir>/<scene id>.json  (shots, lines, sounds, on the scene's own clock from 0)
// and, with --wav, <out dir>/<scene id>-track.wav: the scene's sound (voices, sfx, ambience) mixed with ffmpeg
// at the same moments and levels the Festival Cut plays them.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import bundledAudioDurations from "../../src/data/audio-durations.json";
import bundledFilm from "../../src/data/nobodys-witness-film.json";
import bundledEdits from "../../src/data/studio-edits.json";
import { buildDirectorsCutById } from "../../src/core/directorsCut";
import { applyStudioMusicSync, buildKeyframes, createProjectState, parseImportPayload } from "../../src/core/model";
import { extractKnownMusicDurations } from "../../src/core/previewAudio";
import { buildTimelineClips } from "../../src/sequence/animate";
import { resolveAudioClips } from "../../src/core/audioClips";
import { resolveTimelineCaptions } from "../../src/core/captions";
import { FPS, playedFrames } from "../../src/core/timing";

const ROOT = resolve(import.meta.dirname ?? ".", "../..");
const args = process.argv.slice(2);
const wantWav = args.includes("--wav");
const plain = args.filter((a) => !a.startsWith("--"));
const [sceneId, outDirArg] = plain;
if (!sceneId || !outDirArg) {
  console.error("usage: animatic-track.ts <scene id> <out dir> [--wav]");
  process.exit(1);
}
const outDir = resolve(outDirArg);
mkdirSync(outDir, { recursive: true });

const voiceMap = new Map(Object.entries(bundledAudioDurations as Record<string, number>));
const musicMap = extractKnownMusicDurations(bundledEdits as never);
const imported = parseImportPayload(bundledFilm as never, "nobodys-witness-film.json", { voiceDurations: voiceMap });
const base = createProjectState({ ...imported, story: applyStudioMusicSync(imported.story, bundledEdits as never) }, [], bundledEdits as never);
const film = buildDirectorsCutById(base, "festival", voiceMap, musicMap);
const frames = buildKeyframes(film.story);
const kfById = new Map(frames.map((f) => [String(f.id), f]));
const { clips } = buildTimelineClips(frames, voiceMap);

// The scene's shots: the timeline clips of the scene, in order.
const sceneClips = clips.filter((c) => String(c.keyframe.sceneId) === sceneId);
if (!sceneClips.length) {
  console.error(`scene ${sceneId} has no shots in the Festival Cut`);
  process.exit(1);
}
for (let i = 1; i < sceneClips.length; i += 1) {
  if (sceneClips[i].startFrame !== sceneClips[i - 1].endFrame) {
    console.error(`scene ${sceneId} is not one run of shots (gap before ${String(sceneClips[i].keyframe.id)})`);
    process.exit(1);
  }
}
const s0 = sceneClips[0].startFrame;
const s1 = sceneClips[sceneClips.length - 1].endFrame;
const s0ms = (s0 / FPS) * 1000;
const s1ms = (s1 / FPS) * 1000;

const shots = sceneClips.map((c, index) => {
  const kf = kfById.get(String(c.keyframe.id)) ?? c.keyframe;
  const pic = String(kf.picture ?? "");
  return {
    index,
    beatId: String(kf.id),
    mark: kf.mark,
    number: kf.number,
    startFrame: c.startFrame - s0,
    frames: c.endFrame - c.startFrame,
    startMs: Math.round(((c.startFrame - s0) / FPS) * 1000 * 10) / 10,
    picture: pic.replace(/^video:/, ""),
    isVideo: pic.startsWith("video:"),
    board: String(kf.beat.text ?? ""),
    text: String(kf.text ?? ""),
    captions: ((kf.beat.captions ?? []) as Array<{ text?: string; speaker?: string; inFrame?: number; outFrame?: number; isNarration?: boolean }>).map((cap) => ({
      speaker: String(cap.speaker ?? ""),
      text: String(cap.text ?? ""),
      inFrame: Number(cap.inFrame ?? 0),
      outFrame: Number(cap.outFrame ?? 0),
      isNarration: Boolean(cap.isNarration),
    })),
  };
});

const resolved = resolveAudioClips(film.audioClips, clips);
const clipStartById = new Map(clips.map((c) => [String(c.keyframe.id), c.startFrame]));

type Line = { speaker: string; text: string; startMs: number; endMs: number; voiceFile: string };
const lines: Line[] = [];
type Sound = {
  id: string; lane: string; files: string[]; startMs: number; endMs: number; gain: number; loop: boolean;
  fadeInMs: number; fadeOutMs: number; inMs: number; durationMs: number; src: string;
};
const sounds: Sound[] = [];
const missing: string[] = [];

for (const a of resolved) {
  if (a.endMs <= s0ms || a.startMs >= s1ms) continue;
  const parts = String(a.src).replace(/^file:/, "").split("+");
  const files: string[] = [];
  for (const raw of parts) {
    const rel = raw.replace(/^file:/, "");
    if (!existsSync(join(ROOT, "public", rel))) missing.push(rel);
    files.push(rel);
  }
  sounds.push({
    id: a.id, lane: a.lane, files, src: String(a.src),
    startMs: Math.round((a.startMs - s0ms) * 10) / 10,
    endMs: Math.round((a.endMs - s0ms) * 10) / 10,
    gain: a.gain, loop: Boolean(a.loop), fadeInMs: a.fadeInMs ?? 0, fadeOutMs: a.fadeOutMs ?? 0,
    inMs: a.inMs ?? 0, durationMs: a.durationMs,
  });

  if (a.lane !== "voice") continue;
  // The words: the caption of the anchored shot that starts with this voice clip.
  const anchorClip = clips.find((c) => String(c.keyframe.id) === String(a.anchorId));
  const anchorKf = anchorClip ? kfById.get(String(anchorClip.keyframe.id)) : undefined;
  const caps = ((anchorKf?.beat.captions ?? []) as Array<{ text?: string; speaker?: string; inFrame?: number; isNarration?: boolean }>) ?? [];
  const anchorStartMs = anchorClip ? (anchorClip.startFrame / FPS) * 1000 : s0ms;
  const voiceAtInAnchor = a.startMs - anchorStartMs; // ms
  let best: (typeof caps)[number] | undefined;
  let bestDiff = Infinity;
  for (const cap of caps) {
    const d = Math.abs((Number(cap.inFrame ?? 0) / FPS) * 1000 - voiceAtInAnchor);
    if (d < bestDiff) { bestDiff = d; best = cap; }
  }
  const file = String(a.src).split("/").pop() ?? "";
  let speaker = best && bestDiff < 700 ? String(best.speaker ?? "") : "";
  if (!speaker) speaker = /ishida/i.test(file) ? "ISHIDA" : /vera/i.test(file) ? "VERA" : "NARRATOR";
  const text = best && bestDiff < 700 ? String(best.text ?? "") : "";
  const endMs = Math.min(a.endMs, s1ms);
  lines.push({
    speaker, text,
    startMs: Math.round(Math.max(0, a.startMs - s0ms) * 10) / 10,
    endMs: Math.round((endMs - s0ms) * 10) / 10,
    voiceFile: file,
  });
}
lines.sort((x, y) => x.startMs - y.startMs);
sounds.sort((x, y) => x.startMs - y.startMs);

// Subtitles as the film's own timeline resolves them (free captions carry across cuts).
const captions = resolveTimelineCaptions(
  clips.map((c) => ({ keyframe: c.keyframe, startFrame: c.startFrame - s0, durationFrames: c.endFrame - c.startFrame })),
)
  .filter((c) => c.globalOutFrame > 0 && c.globalInFrame < s1 - s0)
  .map((c) => ({
    startFrame: c.globalInFrame, endFrame: c.globalOutFrame,
    speaker: String(c.speaker ?? ""), text: c.text, free: c.free,
  }));

const sceneTitle = String(sceneClips[0].keyframe.scene.title ?? sceneId);
const track = {
  made: new Date().toISOString().slice(0, 10),
  sceneId, title: sceneTitle, fps: FPS,
  filmStartFrame: s0, frames: s1 - s0, durationMs: Math.round((s1 - s0) * (1000 / FPS) * 10) / 10,
  shots, lines, captions, sounds,
};
const jsonPath = join(outDir, `${sceneId}.json`);
writeFileSync(jsonPath, JSON.stringify(track, null, 1));
console.log(`scene ${sceneId}: ${shots.length} shots, ${track.frames} frames (${(track.frames / FPS).toFixed(2)} s), ${lines.length} lines, ${captions.length} captions, ${sounds.length} sounds`);
console.log(`wrote ${jsonPath}`);
if (missing.length) console.log("MISSING FILES:", [...new Set(missing)].join(", "));

// ---- the sound track: the scene's sound as the Festival Cut plays it (voices, sfx, ambience, music)
if (wantWav) {
  let ffmpeg = "";
  try {
    const mod = await import("@ffmpeg-installer/ffmpeg");
    ffmpeg = (mod.default ?? mod).path;
  } catch { /* try PATH */ }
  toWav(ffmpeg);

  function toWav(binPath: string) {
    const durSec = (s1 - s0) / FPS;
    const inputs: string[] = [];
    const chains: string[] = [];
    let n = 0;
    for (const snd of sounds) {
      if (!snd.files.length) continue;
      if (snd.startMs >= track.durationMs - 1) continue;
      const file = join(ROOT, "public", snd.files[0]);
      const gain = Math.max(0, Number(snd.gain) || 0);
      if (gain <= 0) continue;
      const start = Math.max(0, snd.startMs / 1000);
      const end = Math.min(snd.endMs, track.durationMs) / 1000;
      if (end <= 0 || start >= durSec) continue;
      const lenS = Math.max(0.05, end - start);
      const fmt = `aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo`;
      const parts: string[] = [];
      const idx = n;
      if (snd.loop) {
        // started before the scene (or runs past its end): loop the file and start where the film's clock is
        inputs.push("-stream_loop", "-1", "-i", file);
        const off = (snd.inMs / 1000) + Math.max(0, -snd.startMs / 1000);
        parts.push(`[${idx}:a]atrim=start=${off.toFixed(3)}:end=${(off + lenS).toFixed(3)},asetpts=PTS-STARTPTS,${fmt}`);
      } else {
        inputs.push("-i", file);
        const inS = (snd.inMs / 1000) + Math.max(0, -snd.startMs / 1000);
        parts.push(`[${idx}:a]atrim=start=${inS.toFixed(3)}:end=${(inS + lenS).toFixed(3)},asetpts=PTS-STARTPTS,${fmt}`);
      }
      parts.push(`volume=${gain.toFixed(4)}`);
      if (snd.fadeInMs > 0) parts.push(`afade=t=in:d=${(snd.fadeInMs / 1000).toFixed(3)}`);
      if (snd.fadeOutMs > 0) {
        const fo = Math.min(snd.fadeOutMs / 1000, lenS);
        parts.push(`afade=t=out:st=${Math.max(0, lenS - fo).toFixed(3)}:d=${fo.toFixed(3)}`);
      }
      const delayMs = Math.round(start * 1000);
      if (delayMs > 0) parts.push(`adelay=${delayMs}|${delayMs}`);
      chains.push(`${parts.join(",")}[s${idx}]`);
      n += 1;
    }
    if (!n) { console.log("no sounds in range for the track"); return; }
    const mixIn = Array.from({ length: n }, (_, i) => `[s${i}]`).join("");
    // (this ffmpeg's amix averages its inputs; multiply back by the count to get the plain sum the film plays)
    const graph = `${chains.join(";")};${mixIn}amix=inputs=${n}:duration=longest,volume=${n},atrim=0:${durSec.toFixed(3)},asetpts=PTS-STARTPTS[mix]`;
    const rawWav = join(outDir, `${sceneId}-track-raw.wav`);
    const run = (extra: string[], out: string) => execFileSync(binPath || "ffmpeg",
      ["-nostdin", "-y", "-v", "error", ...inputs, "-filter_complex", graph, ...extra, "-map", "[mix]", out],
      { stdio: ["ignore", "inherit", "inherit"] });
    // Measure the peak, then write the final wav with one fixed gain so nothing clips.
    run(["-c:a", "pcm_f32le"], rawWav);
    let peakDb = 0;
    try {
      const res = execFileSync(binPath || "ffmpeg", ["-nostdin", "-hide_banner", "-i", rawWav, "-af", "volumedetect", "-f", "null", "-"], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
      const m = /max_volume:\s*(-?[0-9.]+) dB/.exec(res);
      if (m) peakDb = Number(m[1]);
    } catch (e) {
      const err = String((e as { stderr?: string }).stderr ?? "");
      const m = /max_volume:\s*(-?[0-9.]+) dB/.exec(err);
      if (m) peakDb = Number(m[1]);
    }
    const fixDb = peakDb > -0.5 ? -(peakDb + 0.5) : 0;
    const finalWav = join(outDir, `${sceneId}-track.wav`);
    execFileSync(binPath || "ffmpeg", ["-nostdin", "-y", "-v", "error", "-i", rawWav, "-af", `volume=${fixDb.toFixed(2)}dB`, "-c:a", "pcm_s16le", finalWav], { stdio: ["ignore", "inherit", "inherit"] });
    try { unlinkSync(rawWav); } catch { /* keep */ }
    console.log(`wrote ${finalWav} (peak ${peakDb.toFixed(1)} dB, trimmed ${fixDb.toFixed(1)} dB)`);
  }
}
