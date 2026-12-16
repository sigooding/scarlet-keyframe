import type { ResolvedAudioClip } from "./audioClips";
import { cloneStory, liftKeyframes, setPicture } from "./edits";
import type { Keyframe, OverlayClip, ProjectState } from "./model";
import { FPS, MIN_CLIP_FRAMES } from "./timing";
import { computePictureRuns, type TimelineClip } from "../sequence/animate";

export type { OverlayClip } from "./model";

export const DEFAULT_OVERLAY_DURATION_FRAMES = 72; // 3s at 24fps

export function clampVolume01(value: unknown, fallback = 1): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(0, Math.min(1, Math.round(num * 100) / 100));
}

export function isVideoRef(ref: string | undefined): boolean {
  return Boolean(ref && ref.startsWith("video:"));
}

export function isGapKeyframe(frame: Keyframe | undefined): boolean {
  return Boolean(!frame || frame.beat.gap === true || !frame.picture);
}

export function normalizeOverlayClip(clip: OverlayClip): OverlayClip {
  const startFrame = Math.max(0, Math.round(Number(clip.startFrame) || 0));
  const durationFrames = Math.max(MIN_CLIP_FRAMES, Math.round(Number(clip.durationFrames) || DEFAULT_OVERLAY_DURATION_FRAMES));
  const inFrame = clip.inFrame !== undefined ? Math.max(0, Math.round(Number(clip.inFrame) || 0)) : 0;
  const vol = clampVolume01(clip.videoAudioVolume, 1);
  return {
    id: clip.id,
    startFrame,
    durationFrames,
    picture: String(clip.picture || ""),
    ...(clip.label ? { label: clip.label } : {}),
    ...(clip.videoAudioEnabled ? { videoAudioEnabled: true } : {}),
    ...(clip.videoAudioVolume !== undefined ? { videoAudioVolume: vol } : {}),
    ...(inFrame > 0 ? { inFrame } : {}),
  };
}

export function overlayClipEndFrame(clip: Pick<OverlayClip, "startFrame" | "durationFrames">): number {
  const start = Math.max(0, Math.round(Number(clip.startFrame) || 0));
  const dur = Math.max(MIN_CLIP_FRAMES, Math.round(Number(clip.durationFrames) || MIN_CLIP_FRAMES));
  return start + dur;
}

export function activeOverlayAtFrame(
  overlayClips: readonly OverlayClip[] | undefined,
  frame: number,
): OverlayClip | undefined {
  if (!overlayClips?.length) return undefined;
  const f = Math.round(frame);
  // Last matching clip wins if the user overlapped two clips on Row 2.
  for (let i = overlayClips.length - 1; i >= 0; i -= 1) {
    const clip = overlayClips[i];
    if (f >= clip.startFrame && f < overlayClipEndFrame(clip)) return clip;
  }
  return undefined;
}

export interface GapRange {
  startFrame: number;
  endFrame: number;
  durationFrames: number;
  frameIds: string[];
}

/** Collects every contiguous gap run on the primary Video row (V1). */
export function findGapRanges(clips: readonly TimelineClip[]): GapRange[] {
  const ranges: GapRange[] = [];
  let current: GapRange | null = null;
  for (const clip of clips) {
    if (isGapKeyframe(clip.keyframe)) {
      if (current && current.endFrame === clip.startFrame) {
        current.endFrame = clip.endFrame;
        current.durationFrames = current.endFrame - current.startFrame;
        current.frameIds.push(clip.keyframe.id);
      } else {
        if (current) ranges.push(current);
        current = {
          startFrame: clip.startFrame,
          endFrame: clip.endFrame,
          durationFrames: clip.durationFrames,
          frameIds: [clip.keyframe.id],
        };
      }
    } else if (current) {
      ranges.push(current);
      current = null;
    }
  }
  if (current) ranges.push(current);
  return ranges;
}

export function findGapRangeAtFrame(clips: readonly TimelineClip[], frame: number): GapRange | undefined {
  const f = Math.round(frame);
  return findGapRanges(clips).find((r) => f >= r.startFrame && f < r.endFrame);
}

/** Finds the first V1 gap range that overlaps `[startFrame, endFrame)`. */
export function findOverlappingGapRange(
  clips: readonly TimelineClip[],
  startFrame: number,
  endFrame: number,
): GapRange | undefined {
  return findGapRanges(clips).find((r) => r.startFrame < endFrame && r.endFrame > startFrame);
}

export interface ResolvedOverlayFrame {
  frame: Keyframe;
  localFrame: number;
  durationFrames: number;
  overlayClip?: OverlayClip;
}

/**
 * When the primary Video row (V1) has a gap at `playheadFrame`, plays the matching
 * Row 2 (`overlayClips`) clip in its place — preserving underlying captions so subtitles
 * stay in sync across the gap.
 */
export function resolveFrameWithOverlay(
  frame: Keyframe,
  localFrame: number,
  durationFrames: number,
  playheadFrame: number,
  overlayClips: readonly OverlayClip[] | undefined,
  overlayEnabled = true,
): ResolvedOverlayFrame {
  if (!overlayEnabled || !isGapKeyframe(frame)) {
    return { frame, localFrame, durationFrames };
  }
  const hit = activeOverlayAtFrame(overlayClips, playheadFrame);
  if (!hit || !hit.picture) {
    return { frame, localFrame, durationFrames };
  }
  const overlayLocal = Math.max(0, Math.round(playheadFrame - hit.startFrame + (hit.inFrame ?? 0)));
  const virtualFrame: Keyframe = {
    ...frame,
    picture: hit.picture,
    pictureSource: "beat",
    carried: false,
    cinematic: undefined,
    beat: {
      id: `overlay:${hit.id}`,
      text: frame.beat.text,
      captions: frame.beat.captions,
      gap: false,
      background: hit.picture,
      durationFrames: hit.durationFrames,
      ...(hit.videoAudioEnabled ? { videoAudioEnabled: true } : {}),
      videoAudioVolume: clampVolume01(hit.videoAudioVolume, 1),
    },
  };
  return {
    frame: virtualFrame,
    localFrame: overlayLocal,
    durationFrames: hit.durationFrames,
    overlayClip: hit,
  };
}

function makeOverlayId(): string {
  return `ov-${crypto.randomUUID().slice(0, 8)}`;
}

export function getOverlayClips(project: ProjectState): OverlayClip[] {
  return Array.isArray(project.story.overlayClips) ? project.story.overlayClips : [];
}

export function setOverlayClips(project: ProjectState, nextClips: OverlayClip[]): ProjectState {
  const story = cloneStory(project.story);
  const cleaned = nextClips.map(normalizeOverlayClip).sort((a, b) => a.startFrame - b.startFrame);
  if (cleaned.length > 0) story.overlayClips = cleaned;
  else delete story.overlayClips;
  return { ...project, story, updatedAt: Date.now() };
}

export function addOverlayClip(
  project: ProjectState,
  input: Omit<OverlayClip, "id"> & { id?: string },
): { project: ProjectState; clip: OverlayClip } {
  const clip = normalizeOverlayClip({
    ...input,
    id: input.id || makeOverlayId(),
  });
  return {
    project: setOverlayClips(project, [...getOverlayClips(project), clip]),
    clip,
  };
}

export function updateOverlayClip(
  project: ProjectState,
  clipId: string,
  patch: Partial<Omit<OverlayClip, "id">>,
): ProjectState {
  const existing = getOverlayClips(project);
  let changed = false;
  const next = existing.map((clip) => {
    if (clip.id !== clipId) return clip;
    changed = true;
    return normalizeOverlayClip({ ...clip, ...patch, id: clip.id });
  });
  if (!changed) return project;
  return setOverlayClips(project, next);
}

export function moveOverlayClip(
  project: ProjectState,
  clipId: string,
  nextStartFrame: number,
): ProjectState {
  return updateOverlayClip(project, clipId, { startFrame: Math.max(0, Math.round(nextStartFrame)) });
}

export function trimOverlayClipLeft(
  project: ProjectState,
  clipId: string,
  nextStartFrame: number,
): ProjectState {
  const existing = getOverlayClips(project);
  const target = existing.find((c) => c.id === clipId);
  if (!target) return project;
  const end = overlayClipEndFrame(target);
  const clampedStart = Math.max(0, Math.min(end - MIN_CLIP_FRAMES, Math.round(nextStartFrame)));
  const delta = clampedStart - target.startFrame;
  const nextDur = end - clampedStart;
  const nextIn = isVideoRef(target.picture)
    ? Math.max(0, (target.inFrame ?? 0) + delta)
    : target.inFrame;
  return updateOverlayClip(project, clipId, {
    startFrame: clampedStart,
    durationFrames: nextDur,
    ...(nextIn !== undefined ? { inFrame: nextIn } : {}),
  });
}

export function trimOverlayClipRight(
  project: ProjectState,
  clipId: string,
  nextEndFrame: number,
): ProjectState {
  const existing = getOverlayClips(project);
  const target = existing.find((c) => c.id === clipId);
  if (!target) return project;
  const nextDur = Math.max(MIN_CLIP_FRAMES, Math.round(nextEndFrame) - target.startFrame);
  return updateOverlayClip(project, clipId, { durationFrames: nextDur });
}

export function splitOverlayClipAt(
  project: ProjectState,
  clipId: string,
  splitFrame: number,
): { project: ProjectState; leftId: string; rightId: string } | undefined {
  const existing = getOverlayClips(project);
  const target = existing.find((c) => c.id === clipId);
  if (!target) return undefined;
  const end = overlayClipEndFrame(target);
  const cut = Math.round(splitFrame);
  if (cut - target.startFrame < MIN_CLIP_FRAMES || end - cut < MIN_CLIP_FRAMES) {
    return undefined;
  }
  const left = normalizeOverlayClip({
    ...target,
    durationFrames: cut - target.startFrame,
  });
  const right = normalizeOverlayClip({
    ...target,
    id: makeOverlayId(),
    startFrame: cut,
    durationFrames: end - cut,
    inFrame: isVideoRef(target.picture) ? (target.inFrame ?? 0) + (cut - target.startFrame) : undefined,
  });
  const next = existing.flatMap((c) => (c.id === clipId ? [left, right] : [c]));
  return {
    project: setOverlayClips(project, next),
    leftId: left.id,
    rightId: right.id,
  };
}

export function duplicateOverlayClip(
  project: ProjectState,
  clipId: string,
): { project: ProjectState; insertedId: string } | undefined {
  const existing = getOverlayClips(project);
  const target = existing.find((c) => c.id === clipId);
  if (!target) return undefined;
  const copy = normalizeOverlayClip({
    ...target,
    id: makeOverlayId(),
    startFrame: overlayClipEndFrame(target),
  });
  return {
    project: setOverlayClips(project, [...existing, copy]),
    insertedId: copy.id,
  };
}

export function deleteOverlayClip(project: ProjectState, clipId: string): ProjectState {
  const existing = getOverlayClips(project);
  const next = existing.filter((c) => c.id !== clipId);
  if (next.length === existing.length) return project;
  return setOverlayClips(project, next);
}

export function fitOverlayClipToGap(
  project: ProjectState,
  clipId: string,
  clips: readonly TimelineClip[],
): ProjectState {
  const target = getOverlayClips(project).find((c) => c.id === clipId);
  if (!target) return project;
  const gap = findOverlappingGapRange(clips, target.startFrame, overlayClipEndFrame(target));
  if (!gap) return project;
  return updateOverlayClip(project, clipId, {
    startFrame: gap.startFrame,
    durationFrames: gap.durationFrames,
  });
}

/**
 * Promotes a Row 2 clip straight onto the primary Video row (V1) slot covering its start frame
 * (or the gap it overlaps), preserving video audio settings, and removes it from Row 2.
 */
export function promoteOverlayClipToV1(
  project: ProjectState,
  clipId: string,
  clips: readonly TimelineClip[],
): { project: ProjectState; targetFrameId?: string } {
  const target = getOverlayClips(project).find((c) => c.id === clipId);
  if (!target || !clips.length) return { project };
  const overlappingGap = findOverlappingGapRange(clips, target.startFrame, overlayClipEndFrame(target));
  const hitClip = overlappingGap
    ? clips.find((c) => c.keyframe.id === overlappingGap.frameIds[0])
    : clips.find((c) => target.startFrame >= c.startFrame && target.startFrame < c.endFrame) ?? clips[clips.length - 1];
  if (!hitClip) return { project };

  let next = setPicture(project, hitClip.keyframe.id, target.picture);
  const story = cloneStory(next.story);
  for (const scene of story.scenes) {
    const beat = (scene.dialogueBeats ?? []).find((b) => b.id === hitClip.keyframe.id);
    if (!beat) continue;
    if (isVideoRef(target.picture)) {
      if (target.videoAudioEnabled) beat.videoAudioEnabled = true;
      else delete beat.videoAudioEnabled;
      beat.videoAudioVolume = clampVolume01(target.videoAudioVolume, 1);
    } else {
      delete beat.videoAudioEnabled;
      delete beat.videoAudioVolume;
    }
    break;
  }
  next = deleteOverlayClip({ ...next, story, updatedAt: Date.now() }, clipId);
  return { project: next, targetFrameId: hitClip.keyframe.id };
}

/**
 * "Use video's audio" and its volume, set on several shots in one edit: the inspector sets them on every shot of the
 * selected shot's video run, so the sound plays on across the cuts of one clip.
 */
export function setVideoAudioOnShots(
  project: ProjectState,
  frameIds: readonly string[],
  patch: { enabled?: boolean; volume?: number },
): ProjectState {
  if (!frameIds.length || (patch.enabled === undefined && patch.volume === undefined)) return project;
  const ids = new Set(frameIds);
  const story = cloneStory(project.story);
  let changed = false;
  for (const scene of story.scenes) {
    for (const beat of scene.dialogueBeats ?? []) {
      if (!beat.id || !ids.has(beat.id)) continue;
      if (patch.enabled !== undefined) {
        if (patch.enabled) beat.videoAudioEnabled = true;
        else delete beat.videoAudioEnabled;
      }
      if (patch.volume !== undefined) beat.videoAudioVolume = clampVolume01(patch.volume, 1);
      changed = true;
    }
  }
  return changed ? { ...project, story, updatedAt: Date.now() } : project;
}

/** One V1 shot as the cross-row drag carries it: where it sits and what it shows. */
export interface ShotForOverlay {
  frameId: string;
  startFrame: number;
  durationFrames: number;
  picture: string;
  /** For a video laid across several shots (a run): how far into the video this shot starts. */
  inFrame?: number;
  videoAudioEnabled?: boolean;
  videoAudioVolume?: number;
}

/**
 * Drag from the Video row (V1) down onto V2 Fill: each shot's picture becomes a V2 clip of the same length, the
 * group starting at `dropFrame` and keeping its spacing. A move (the default, as on V1) lifts the shots to gaps of
 * the same length, so the timing, lines and captions stay where they were; a copy (Alt) leaves V1 alone.
 */
export function moveShotsToOverlay(
  project: ProjectState,
  shots: readonly ShotForOverlay[],
  dropFrame: number,
  copy: boolean,
  voiceDurationByRef?: ReadonlyMap<string, number>,
): { project: ProjectState; createdIds: string[] } {
  const usable = shots.filter((shot) => shot.picture && !shot.picture.startsWith("gradient:"));
  if (!usable.length) return { project, createdIds: [] };
  const firstStart = Math.min(...usable.map((shot) => shot.startFrame));
  const base = Math.max(0, Math.round(dropFrame));
  let next = copy ? project : liftKeyframes(project, usable.map((shot) => shot.frameId), voiceDurationByRef);
  const createdIds: string[] = [];
  for (const shot of usable) {
    const isVideo = isVideoRef(shot.picture);
    const res = addOverlayClip(next, {
      startFrame: base + (shot.startFrame - firstStart),
      durationFrames: shot.durationFrames,
      picture: shot.picture,
      ...(isVideo && shot.inFrame ? { inFrame: shot.inFrame } : {}),
      ...(isVideo && shot.videoAudioEnabled ? { videoAudioEnabled: true } : {}),
      ...(isVideo && shot.videoAudioVolume !== undefined ? { videoAudioVolume: shot.videoAudioVolume } : {}),
    });
    next = res.project;
    createdIds.push(res.clip.id);
  }
  return { project: next, createdIds };
}

/**
 * Drag from V2 Fill up onto a Video-row shot: the shot takes the V2 clip's picture (and, for a video, its audio
 * setting). A move removes the V2 clip; a copy (Alt) keeps it.
 */
export function placeOverlayClipOnShot(
  project: ProjectState,
  clipId: string,
  frameId: string,
  copy: boolean,
): ProjectState {
  const target = getOverlayClips(project).find((c) => c.id === clipId);
  if (!target || !target.picture) return project;
  let next = setPicture(project, frameId, target.picture);
  if (next === project) return project;
  const story = cloneStory(next.story);
  for (const scene of story.scenes) {
    const beat = (scene.dialogueBeats ?? []).find((b) => b.id === frameId);
    if (!beat) continue;
    if (isVideoRef(target.picture) && target.videoAudioEnabled) {
      beat.videoAudioEnabled = true;
      beat.videoAudioVolume = clampVolume01(target.videoAudioVolume, 1);
    } else {
      delete beat.videoAudioEnabled;
      delete beat.videoAudioVolume;
    }
    break;
  }
  next = { ...next, story, updatedAt: Date.now() };
  return copy ? next : deleteOverlayClip(next, clipId);
}

/**
 * Builds virtual audio clips for offline MP4 mixing covering every video shot whose
 * built-in audio is enabled (`videoAudioEnabled: true`):
 * - Non-gap V1 shots playing a `video:` clip.
 * - V2 overlay clips active inside V1 gaps playing a `video:` clip.
 */
export function buildActiveVideoAudioClips(
  clips: readonly TimelineClip[],
  overlayClips: readonly OverlayClip[] | undefined,
  overlayEnabled = true,
  fps = FPS,
): ResolvedAudioClip[] {
  const out: ResolvedAudioClip[] = [];
  const ms = (frames: number) => (frames * 1000) / fps;
  // A video laid across several shots plays on from shot to shot, so each shot's sound starts where the last one
  // stopped in the file, not at its beginning.
  const runs = computePictureRuns(clips);

  for (const [index, clip] of clips.entries()) {
    if (!isGapKeyframe(clip.keyframe)) {
      const pic = clip.keyframe.picture || "";
      if (isVideoRef(pic) && clip.keyframe.beat.videoAudioEnabled) {
        const gain = clampVolume01(clip.keyframe.beat.videoAudioVolume, 1);
        if (gain > 0) {
          const src = pic.slice(6);
          const startMs = ms(clip.startFrame);
          const durationMs = ms(clip.durationFrames);
          const runStart = runs[index]?.runStartFrame ?? clip.startFrame;
          out.push({
            id: `va-v1-${clip.keyframe.id}`,
            lane: "sfx",
            src,
            anchorId: clip.keyframe.id,
            anchorStartMs: startMs,
            offsetMs: 0,
            startMs,
            durationMs,
            endMs: startMs + durationMs,
            inMs: ms(Math.max(0, clip.startFrame - runStart)),
            gain,
            fadeInMs: 0,
            fadeOutMs: 0,
          });
        }
      }
      continue;
    }

    if (!overlayEnabled || !overlayClips?.length) continue;

    // Intersect this V1 gap with every matching V2 video clip whose audio is enabled.
    for (const ov of overlayClips) {
      if (!isVideoRef(ov.picture) || !ov.videoAudioEnabled) continue;
      const gain = clampVolume01(ov.videoAudioVolume, 1);
      if (gain <= 0) continue;
      const ovEnd = overlayClipEndFrame(ov);
      const segStart = Math.max(clip.startFrame, ov.startFrame);
      const segEnd = Math.min(clip.endFrame, ovEnd);
      if (segEnd <= segStart) continue;
      const startMs = ms(segStart);
      const durationMs = ms(segEnd - segStart);
      const inFrames = (ov.inFrame ?? 0) + (segStart - ov.startFrame);
      out.push({
        id: `va-v2-${ov.id}-${segStart}`,
        lane: "sfx",
        src: ov.picture.slice(6),
        anchorId: clip.keyframe.id,
        anchorStartMs: ms(clip.startFrame),
        offsetMs: ms(segStart - clip.startFrame),
        startMs,
        durationMs,
        endMs: startMs + durationMs,
        inMs: ms(Math.max(0, inFrames)),
        gain,
        fadeInMs: 0,
        fadeOutMs: 0,
      });
    }
  }

  return out;
}
