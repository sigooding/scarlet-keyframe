import { AFTER_VOICE_SECONDS, readingSeconds, untilNextMusicBeat } from "../../vendor/scarlet-reel/game/animatic";
import { makeCaptionsSrt, makeCaptionsVtt } from "./captions";
import type { Keyframe } from "./model";

export { AFTER_VOICE_SECONDS, readingSeconds, untilNextMusicBeat };

export const FPS = 24;
export const MIN_CLIP_FRAMES = 6;

export function sceneProseSeconds(frame: Keyframe, pace = 1): number {
  if (frame.beatIndex !== 0) return 0;
  const prose = String(frame.scene.prose ?? "").trim();
  if (!prose) return 0;
  return /^(INT|EXT|I\/E)[./\s]/i.test(prose) ? 1.6 * pace : readingSeconds(prose, pace);
}

export function sceneProseFrames(frame: Keyframe, pace = 1): number {
  const sec = sceneProseSeconds(frame, pace);
  return sec > 0 ? Math.round(sec * FPS) : 0;
}

export function keyframeDuration(frame: Keyframe, voiceSeconds?: number, pace = 1): number {
  const beat = frame.beat;
  const explicit = Number(beat.holdSeconds ?? beat.holdDuration ?? beat.durationSeconds ?? beat.hold);
  if (Number.isFinite(explicit) && explicit > 0) return explicit;
  const beats = frame.scene.dialogueBeats ?? [];
  const isLastBeat = frame.beatIndex === beats.length - 1;
  const proseSec = sceneProseSeconds(frame, pace);
  const rawDelay = Number(beat.afterBeatDelaySeconds);
  const hasAutoDelay =
    isLastBeat &&
    beat.afterBeatMode === "auto" &&
    Number.isFinite(rawDelay) &&
    rawDelay > 0 &&
    rawDelay !== 1;
  const sceneTrans =
    isLastBeat &&
    frame.scene.transition &&
    frame.scene.transition !== "none" &&
    frame.scene.transition !== "cut"
      ? Math.min(2.4, Math.max(0, Number(frame.scene.transitionSpeed) || 0))
      : 0;
  const nodeOverhead = hasAutoDelay ? 0.28 : 0;
  const text = String(beat.text || "")
    .replace(/\s+/g, " ")
    .trim();
  if (beat.audioUrl) {
    const estVoice =
      voiceSeconds ?? (text ? Math.min(10, Math.max(3, 0.8 + text.length / 13)) : 3);
    const post = hasAutoDelay
      ? 0.4 + rawDelay + 0.18
      : isLastBeat
        ? (Number.isFinite(rawDelay) && rawDelay > 0 ? rawDelay : 1) + 0.1
        : AFTER_VOICE_SECONDS + 0.1;
    return Math.max(0.5, proseSec + estVoice + post + sceneTrans);
  }
  if (hasAutoDelay) {
    return Math.max(0.5, proseSec + rawDelay + nodeOverhead + sceneTrans);
  }
  if (text && text !== "·") {
    return proseSec + readingSeconds(text, pace, Number(frame.scene.animaticReadPace) || 1) + sceneTrans;
  }
  const delay = Number(beat.afterBeatDelaySeconds ?? frame.scene.autoAdvanceDelaySeconds);
  return proseSec + (Number.isFinite(delay) && delay > 0 ? delay : 1.5) + sceneTrans;
}

export function clipFrames(frame: Keyframe, voiceSeconds?: number, pace = 1): number {
  const explicit = Number(frame.beat.durationFrames);
  if (Number.isFinite(explicit) && explicit > 0) {
    return Math.max(1, Math.round(explicit));
  }
  return Math.max(1, Math.round(keyframeDuration(frame, voiceSeconds, pace) * FPS));
}

/**
 * A shot's length as the app plays and exports it (buildTimelineClips with the measured voice lengths). A shot with a
 * voice and no length of its own (a montage or song shot) runs on its voice's measured length. clipFrames without
 * that length guesses it from the words, which can be far out: Mrs Noda's "My husband —" is 77 frames on screen and
 * 107 guessed. Anything that has to agree with the film on screen (the Festival Cut's own timing, its tests, the
 * lip-sync and take tools) uses this.
 */
export function playedFrames(frame: Keyframe, voiceSeconds?: ReadonlyMap<string, number>, pace = 1): number {
  const ref = frame.beat.audioUrl;
  return clipFrames(frame, ref ? voiceSeconds?.get(ref) : undefined, pace);
}

export function formatTimecode(frameNumber: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(frameNumber) ? frameNumber : 0));
  const ff = safe % FPS;
  const totalSeconds = Math.floor(safe / FPS);
  const minutes = Math.floor(totalSeconds / 60);
  const ss = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(ss).padStart(2, "0")}:${String(ff).padStart(2, "0")}`;
}

export function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const minutes = Math.floor(safe / 60);
  const remainder = safe % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

export function srtTime(seconds: number): string {
  const millis = Math.max(0, Math.round(seconds * 1000));
  const hours = Math.floor(millis / 3_600_000);
  const minutes = Math.floor((millis % 3_600_000) / 60_000);
  const secs = Math.floor((millis % 60_000) / 1000);
  const remainder = millis % 1000;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")},${String(remainder).padStart(3, "0")}`;
}

export function makeSrt(frames: Keyframe[], durations?: number[]): string {
  const durationFrames = frames.map((frame, index) =>
    durations?.[index] !== undefined ? Math.max(1, Math.round(durations[index] * FPS)) : clipFrames(frame),
  );
  return makeCaptionsSrt(frames, durationFrames, FPS);
}

export function makeVtt(frames: Keyframe[], durations?: number[]): string {
  const durationFrames = frames.map((frame, index) =>
    durations?.[index] !== undefined ? Math.max(1, Math.round(durations[index] * FPS)) : clipFrames(frame),
  );
  return makeCaptionsVtt(frames, durationFrames, FPS);
}
