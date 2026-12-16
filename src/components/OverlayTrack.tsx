import { useMemo, useRef, useState, type DragEvent as ReactDragEvent } from "react";
import { pictureLabel } from "../core/helpers";
import {
  clampVolume01,
  findGapRanges,
  isVideoRef,
  overlayClipEndFrame,
  type OverlayClip,
} from "../core/overlayTrack";
import { formatTimecode, MIN_CLIP_FRAMES } from "../core/timing";
import { thumbFor } from "../core/thumbs";
import { posterFor, useVideoCopies } from "../core/videoProxies";
import type { TimelineClip } from "../sequence/animate";
import { snapFrame, type SnapTarget } from "../sequence/snap";
import { LaneEyeButton, LaneResizeHandle } from "./DepthCutoutLanes";
import { decodeDraggedAsset } from "./MediaBin";
import type { ResizableLaneKey, TimelineLaneId } from "../core/depthLanes";

/** Where shots dragged down from the Video row would land on V2 Fill. */
export interface OverlayDropGhost {
  startFrame: number;
  durationFrames: number;
  copy: boolean;
  count: number;
}

/** The timeline lane under a screen point (`overlay` is V2 Fill), or null. Pointer capture does not change it. */
export function laneAtPoint(clientX: number, clientY: number): string | null {
  if (typeof document === "undefined") return null;
  const el = document.elementFromPoint(clientX, clientY) as HTMLElement | null;
  return el?.closest<HTMLElement>("[data-lane-id]")?.dataset.laneId ?? null;
}

/** The Video-row shot (or gap) under a screen point, or null. */
export function shotAtPoint(clientX: number, clientY: number): string | null {
  if (typeof document === "undefined") return null;
  const el = document.elementFromPoint(clientX, clientY) as HTMLElement | null;
  return el?.closest<HTMLElement>(".timeline-clip[data-frame-id]")?.dataset.frameId ?? null;
}

export interface OverlayTrackHeaderProps {
  clipCount: number;
  height: number;
  overlayEnabled: boolean;
  onToggleOverlayEnabled: () => void;
  onToggleLaneVisible: (lane: TimelineLaneId) => void;
  onResizeLane: (key: ResizableLaneKey, nextHeight: number) => void;
  onResetLaneHeight: (key: ResizableLaneKey) => void;
}

export function OverlayTrackHeader({
  clipCount,
  height,
  overlayEnabled,
  onToggleOverlayEnabled,
  onToggleLaneVisible,
  onResizeLane,
  onResetLaneHeight,
}: OverlayTrackHeaderProps) {
  return (
    <div
      className={`track-header-row is-overlay ${!overlayEnabled ? "is-silenced" : ""}`}
      data-testid="track-header-overlay"
      style={{ height, minHeight: height, maxHeight: height }}
    >
      <div className="track-header-top">
        <span
          className="track-header-title"
          title="Second row for video/image keyframes — plays automatically whenever the Video row has a gap"
        >
          <i aria-hidden>▣</i> V2 Fill
          {clipCount > 0 && <em className="track-header-count">{clipCount}</em>}
        </span>
        <div className="track-header-btns">
          <button
            type="button"
            className={`track-ms-btn is-mute ${!overlayEnabled ? "is-active" : ""}`}
            data-testid="track-mute-overlay"
            aria-label={overlayEnabled ? "Mute V2 Fill row" : "Enable V2 Fill row"}
            aria-pressed={!overlayEnabled}
            title={
              overlayEnabled
                ? "V2 Fill active — plays in Video gaps (click to disable)"
                : "V2 Fill muted — gaps stay black (click to enable)"
            }
            onClick={onToggleOverlayEnabled}
          >
            M
          </button>
          <LaneEyeButton
            laneLabel="V2 Fill"
            testId="track-eye-overlay"
            visible
            onClick={() => onToggleLaneVisible("overlay")}
          />
        </div>
      </div>
      <div className="track-header-overlay-note">Plays in gaps</div>
      <LaneResizeHandle
        laneKey="overlay"
        label="V2 Fill"
        currentHeight={height}
        onResize={onResizeLane}
        onReset={onResetLaneHeight}
      />
    </div>
  );
}

export interface OverlayTrackLaneProps {
  clips: TimelineClip[];
  overlayClips: readonly OverlayClip[];
  selectedOverlayClipId: string | null;
  overlayEnabled: boolean;
  pxPerFrame: number;
  height: number;
  snapEnabled: boolean;
  playheadFrame: number;
  minVisibleFrame: number;
  maxVisibleFrame: number;
  /** The timeline's scroll position: where the visible part of the lane starts. The visible
   *  frame range includes an off-screen margin, so it cannot place the empty-row hint. */
  viewStartPx?: number;
  resolveMedia: (value: string | undefined) => string | undefined;
  rawFrameFromClientX: (clientX: number) => number;
  onSetSnapGuide: (frame: number | null) => void;
  onSelectOverlayClip: (clipId: string, jumpToFrame?: number) => void;
  onDropAssetOnOverlay?: (ref: string, dropFrame: number) => void;
  onDropFileOnOverlay?: (file: File, dropFrame: number) => void;
  onDragStart: () => void;
  onDragEnd: (label: string) => void;
  onMoveOverlayClipPreview?: (clipId: string, nextStartFrame: number) => void;
  onTrimOverlayClipPreview?: (clipId: string, edge: "left" | "right", nextFrame: number) => void;
  onOpenOverlayMenu?: (clip: OverlayClip, clientX: number, clientY: number) => void;
  /** Shots being dragged down from the Video row: where they would land. */
  dropGhost?: OverlayDropGhost | null;
  /** Tells the timeline which Video-row shot a dragged V2 clip is over (null when none). */
  onShotDropTarget?: (target: { frameId: string; copy: boolean } | null) => void;
  /** Drops a V2 clip onto a Video-row shot. */
  onPlaceOnShot?: (clipId: string, frameId: string, copy: boolean) => void;
}

export function OverlayTrackLane({
  clips,
  overlayClips,
  selectedOverlayClipId,
  overlayEnabled,
  pxPerFrame,
  height,
  snapEnabled,
  playheadFrame,
  minVisibleFrame,
  maxVisibleFrame,
  viewStartPx,
  resolveMedia,
  rawFrameFromClientX,
  onSetSnapGuide,
  onSelectOverlayClip,
  onDropAssetOnOverlay,
  onDropFileOnOverlay,
  onDragStart,
  onDragEnd,
  onMoveOverlayClipPreview,
  onTrimOverlayClipPreview,
  onOpenOverlayMenu,
  dropGhost = null,
  onShotDropTarget,
  onPlaceOnShot,
}: OverlayTrackLaneProps) {
  useVideoCopies();
  const [dropHover, setDropHover] = useState(false);

  const gapRanges = useMemo(() => findGapRanges(clips), [clips]);
  const visibleGaps = useMemo(
    () => gapRanges.filter((g) => g.endFrame >= minVisibleFrame && g.startFrame <= maxVisibleFrame),
    [gapRanges, minVisibleFrame, maxVisibleFrame],
  );
  const visibleOverlays = useMemo(
    () =>
      overlayClips.filter((ov) => {
        const end = overlayClipEndFrame(ov);
        return end >= minVisibleFrame && ov.startFrame <= maxVisibleFrame;
      }),
    [overlayClips, minVisibleFrame, maxVisibleFrame],
  );

  const snapTargets = useMemo(() => {
    const out: SnapTarget[] = [
      { frame: playheadFrame, kind: "playhead" },
    ];
    for (const c of clips) {
      out.push({ frame: c.startFrame, kind: "clip-edge" });
      out.push({ frame: c.endFrame, kind: "clip-edge" });
    }
    for (const g of gapRanges) {
      out.push({ frame: g.startFrame, kind: "clip-edge" });
      out.push({ frame: g.endFrame, kind: "clip-edge" });
    }
    return out;
  }, [clips, gapRanges, playheadFrame]);

  const handleDragOver = (event: ReactDragEvent<HTMLDivElement>) => {
    if ([...event.dataTransfer.types].length > 0) {
      event.preventDefault();
      if (!dropHover) setDropHover(true);
    }
  };

  const handleDrop = (event: ReactDragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setDropHover(false);
    const rawFrame = Math.max(0, rawFrameFromClientX(event.clientX));
    const snapped = snapFrame(rawFrame, snapTargets, pxPerFrame, snapEnabled);
    const dropFrame = Math.max(0, Math.round(snapped.frame));

    const dragged = decodeDraggedAsset(event);
    if (dragged && (dragged.kind === "image" || dragged.kind === "video") && onDropAssetOnOverlay) {
      onDropAssetOnOverlay(dragged.ref, dropFrame);
      return;
    }

    const file = [...event.dataTransfer.files].find(
      (f) => f.type.startsWith("image/") || f.type.startsWith("video/"),
    );
    if (file && onDropFileOnOverlay) {
      onDropFileOnOverlay(file, dropFrame);
    }
  };

  return (
    <div
      className={`timeline-overlay-track ${!overlayEnabled ? "is-silenced" : ""} ${dropHover ? "is-drop-hover" : ""}`}
      data-testid="lane-overlay"
      data-lane-id="overlay"
      style={{ height, minHeight: height, maxHeight: height }}
      onDragOver={handleDragOver}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setDropHover(false);
      }}
      onDrop={handleDrop}
    >
      {/* Subtle dashed guide bands showing where the main Video row has gaps */}
      {visibleGaps.map((gap) => {
        const left = gap.startFrame * pxPerFrame;
        const width = Math.max(6, gap.durationFrames * pxPerFrame);
        return (
          <div
            key={`gap-guide-${gap.startFrame}`}
            className="overlay-gap-guide"
            data-testid={`overlay-gap-guide-${gap.startFrame}`}
            style={{ left, width }}
            aria-hidden="true"
          >
            {width >= 44 && <span>V1 gap</span>}
          </div>
        );
      })}

      {overlayClips.length === 0 && !dropGhost && (
        <div
          className="overlay-empty-hint"
          style={{ left: Math.max(0, viewStartPx ?? minVisibleFrame * pxPerFrame) + 12 }}
          aria-hidden="true"
        >
          Drag a shot down here, or drop a video or still from the Bin · it plays wherever the Video row has a gap
        </div>
      )}

      {dropGhost && (
        <div
          className={`overlay-drop-ghost ${dropGhost.copy ? "is-copy" : ""}`}
          data-testid="overlay-drop-ghost"
          style={{ left: dropGhost.startFrame * pxPerFrame, width: Math.max(12, dropGhost.durationFrames * pxPerFrame) }}
          aria-hidden="true"
        >
          <span>
            {dropGhost.copy ? "Copy" : "Move"}
            {dropGhost.count > 1 ? ` ${dropGhost.count}` : ""} here
          </span>
        </div>
      )}

      {visibleOverlays.map((ov) => {
        const isVideo = isVideoRef(ov.picture);
        const rawSrc = resolveMedia(ov.picture);
        const thumbSrc =
          rawSrc && !rawSrc.startsWith("gradient:") && !rawSrc.startsWith("emoji:")
            ? isVideo
              ? posterFor(rawSrc)
              : thumbFor(rawSrc)
            : undefined;
        const ovEnd = overlayClipEndFrame(ov);
        const fillsGap = gapRanges.some((g) => g.startFrame < ovEnd && g.endFrame > ov.startFrame);
        return (
          <OverlayClipItem
            key={ov.id}
            clip={ov}
            thumbSrc={thumbSrc}
            isVideo={isVideo}
            isSelected={selectedOverlayClipId === ov.id}
            fillsGap={fillsGap}
            pxPerFrame={pxPerFrame}
            snapEnabled={snapEnabled}
            snapTargets={snapTargets}
            rawFrameFromClientX={rawFrameFromClientX}
            onSetSnapGuide={onSetSnapGuide}
            onSelect={() => onSelectOverlayClip(ov.id, ov.startFrame)}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            onMovePreview={(nextStart) => onMoveOverlayClipPreview?.(ov.id, nextStart)}
            onTrimPreview={(edge, nextFrame) => onTrimOverlayClipPreview?.(ov.id, edge, nextFrame)}
            onOpenMenu={(clientX, clientY) => onOpenOverlayMenu?.(ov, clientX, clientY)}
            onDropAsset={(ref) => onDropAssetOnOverlay?.(ref, ov.startFrame)}
            onShotDropTarget={onShotDropTarget}
            onPlaceOnShot={onPlaceOnShot ? (frameId, copy) => onPlaceOnShot(ov.id, frameId, copy) : undefined}
          />
        );
      })}
    </div>
  );
}

interface OverlayClipItemProps {
  clip: OverlayClip;
  thumbSrc?: string;
  isVideo: boolean;
  isSelected: boolean;
  fillsGap: boolean;
  pxPerFrame: number;
  snapEnabled: boolean;
  snapTargets: SnapTarget[];
  rawFrameFromClientX: (clientX: number) => number;
  onSetSnapGuide: (frame: number | null) => void;
  onSelect: () => void;
  onDragStart: () => void;
  onDragEnd: (label: string) => void;
  onMovePreview: (nextStartFrame: number) => void;
  onTrimPreview: (edge: "left" | "right", nextFrame: number) => void;
  onOpenMenu: (clientX: number, clientY: number) => void;
  onDropAsset: (ref: string) => void;
  onShotDropTarget?: (target: { frameId: string; copy: boolean } | null) => void;
  onPlaceOnShot?: (frameId: string, copy: boolean) => void;
}

function OverlayClipItem({
  clip,
  thumbSrc,
  isVideo,
  isSelected,
  fillsGap,
  pxPerFrame,
  snapEnabled,
  snapTargets,
  rawFrameFromClientX,
  onSetSnapGuide,
  onSelect,
  onDragStart,
  onDragEnd,
  onMovePreview,
  onTrimPreview,
  onOpenMenu,
  onDropAsset,
  onShotDropTarget,
  onPlaceOnShot,
}: OverlayClipItemProps) {
  const dragRef = useRef<
    | {
        mode: "move";
        startX: number;
        initialStart: number;
        moved: boolean;
        /** The Video-row shot under the pointer when the clip is dragged up onto V1. */
        overShot?: string;
      }
    | {
        mode: "trim-left" | "trim-right";
        initialStart: number;
        initialEnd: number;
      }
    | null
  >(null);

  const left = clip.startFrame * pxPerFrame;
  const width = Math.max(12, clip.durationFrames * pxPerFrame);
  const label = clip.label || pictureLabel(clip.picture, true, isVideo ? "Video" : "Still");
  const audioOn = isVideo && Boolean(clip.videoAudioEnabled);
  const volPct = Math.round(clampVolume01(clip.videoAudioVolume, 1) * 100);

  return (
    <div
      className={[
        "overlay-clip-item",
        isSelected ? "is-selected" : "",
        fillsGap ? "is-filling-gap" : "is-standby",
        isVideo ? "is-video" : "is-still",
      ]
        .filter(Boolean)
        .join(" ")}
      data-testid={`overlay-clip-${clip.id}`}
      data-overlay-id={clip.id}
      data-start-frame={clip.startFrame}
      data-duration-frames={clip.durationFrames}
      data-fills-gap={fillsGap ? "true" : "false"}
      style={{ left, width }}
      title={`${label} · V2 Fill · ${formatTimecode(clip.startFrame)} (${clip.durationFrames}f)${fillsGap ? " · Playing in V1 gap" : " · Standby (under V1)"}${audioOn ? ` · Audio ${volPct}%` : ""} — drag to move, edges to trim, right-click for actions`}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        if ((e.target as HTMLElement).closest(".overlay-trim-handle")) return;
        e.stopPropagation();
        e.currentTarget.setPointerCapture(e.pointerId);
        dragRef.current = {
          mode: "move",
          startX: e.clientX,
          initialStart: clip.startFrame,
          moved: false,
        };
      }}
      onPointerMove={(e) => {
        const s = dragRef.current;
        if (!s || s.mode !== "move") return;
        const dx = e.clientX - s.startX;
        if (!s.moved && Math.abs(dx) < 3) return;
        if (!s.moved) {
          s.moved = true;
          onSelect();
          onDragStart();
        }
        // Up onto a Video-row shot: the clip goes back to where it was on V2 and the shot is highlighted.
        if (onPlaceOnShot) {
          const shotId = shotAtPoint(e.clientX, e.clientY);
          if (shotId) {
            if (!s.overShot) onMovePreview(s.initialStart);
            s.overShot = shotId;
            onSetSnapGuide(null);
            onShotDropTarget?.({ frameId: shotId, copy: e.altKey });
            return;
          }
          if (s.overShot) {
            s.overShot = undefined;
            onShotDropTarget?.(null);
          }
        }
        const rawStart = Math.max(0, s.initialStart + dx / Math.max(1e-6, pxPerFrame));
        const snapped = snapFrame(rawStart, snapTargets, pxPerFrame, snapEnabled && !(e.ctrlKey || e.metaKey));
        onSetSnapGuide(snapped.snapped ? snapped.frame : null);
        onMovePreview(Math.max(0, Math.round(snapped.frame)));
      }}
      onPointerUp={(e) => {
        const s = dragRef.current;
        dragRef.current = null;
        onSetSnapGuide(null);
        onShotDropTarget?.(null);
        if (!s) return;
        if (s.mode === "move" && s.moved && s.overShot && onPlaceOnShot) {
          onDragEnd("");
          onPlaceOnShot(s.overShot, e.altKey);
          return;
        }
        if (s.mode === "move" && s.moved) {
          onDragEnd("V2 Fill clip moved");
        } else {
          onSelect();
        }
      }}
      onPointerCancel={() => {
        const s = dragRef.current;
        dragRef.current = null;
        onSetSnapGuide(null);
        onShotDropTarget?.(null);
        if (s?.mode === "move" && s.moved) {
          if (s.overShot) onMovePreview(s.initialStart);
          onDragEnd("");
        }
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onSelect();
        onOpenMenu(e.clientX, e.clientY);
      }}
      onDragOver={(e) => {
        if ([...e.dataTransfer.types].length > 0) {
          e.preventDefault();
        }
      }}
      onDrop={(e) => {
        const dragged = decodeDraggedAsset(e);
        if (dragged && (dragged.kind === "image" || dragged.kind === "video")) {
          e.preventDefault();
          e.stopPropagation();
          onDropAsset(dragged.ref);
        }
      }}
    >
      {thumbSrc && <img className="timeline-clip-thumb" src={thumbSrc} alt="" loading="lazy" decoding="async" />}

      <div className="overlay-clip-meta">
        {isVideo && <span className="overlay-type-badge" title="Video clip">▶</span>}
        {audioOn && (
          <span
            className="overlay-audio-badge"
            data-testid={`overlay-audio-badge-${clip.id}`}
            title={`Video audio ON (${volPct}%)`}
          >
            🔊 {volPct}%
          </span>
        )}
        {width >= 38 && <span className="overlay-clip-label">{label}</span>}
      </div>

      {/* Left trim handle */}
      <span
        className="overlay-trim-handle is-left"
        data-testid={`overlay-trim-left-${clip.id}`}
        title="Drag left edge to trim start"
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.stopPropagation();
          e.currentTarget.setPointerCapture(e.pointerId);
          dragRef.current = {
            mode: "trim-left",
            initialStart: clip.startFrame,
            initialEnd: overlayClipEndFrame(clip),
          };
          onSelect();
          onDragStart();
        }}
        onPointerMove={(e) => {
          const s = dragRef.current;
          if (!s || s.mode !== "trim-left") return;
          const raw = Math.max(0, rawFrameFromClientX(e.clientX));
          const snapped = snapFrame(raw, snapTargets, pxPerFrame, snapEnabled && !(e.ctrlKey || e.metaKey));
          onSetSnapGuide(snapped.snapped ? snapped.frame : null);
          onTrimPreview("left", Math.min(s.initialEnd - MIN_CLIP_FRAMES, Math.round(snapped.frame)));
        }}
        onPointerUp={() => {
          if (dragRef.current?.mode !== "trim-left") return;
          dragRef.current = null;
          onSetSnapGuide(null);
          onDragEnd("V2 Fill start trimmed");
        }}
        onPointerCancel={() => {
          dragRef.current = null;
          onSetSnapGuide(null);
          onDragEnd("");
        }}
      />

      {/* Right trim handle */}
      <span
        className="overlay-trim-handle is-right"
        data-testid={`overlay-trim-right-${clip.id}`}
        title="Drag right edge to trim length"
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.stopPropagation();
          e.currentTarget.setPointerCapture(e.pointerId);
          dragRef.current = {
            mode: "trim-right",
            initialStart: clip.startFrame,
            initialEnd: overlayClipEndFrame(clip),
          };
          onSelect();
          onDragStart();
        }}
        onPointerMove={(e) => {
          const s = dragRef.current;
          if (!s || s.mode !== "trim-right") return;
          const raw = Math.max(s.initialStart + MIN_CLIP_FRAMES, rawFrameFromClientX(e.clientX));
          const snapped = snapFrame(raw, snapTargets, pxPerFrame, snapEnabled && !(e.ctrlKey || e.metaKey));
          onSetSnapGuide(snapped.snapped ? snapped.frame : null);
          onTrimPreview("right", Math.max(s.initialStart + MIN_CLIP_FRAMES, Math.round(snapped.frame)));
        }}
        onPointerUp={() => {
          if (dragRef.current?.mode !== "trim-right") return;
          dragRef.current = null;
          onSetSnapGuide(null);
          onDragEnd("V2 Fill length trimmed");
        }}
        onPointerCancel={() => {
          dragRef.current = null;
          onSetSnapGuide(null);
          onDragEnd("");
        }}
      />
    </div>
  );
}
