import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { cinematicLayer } from "../../vendor/scarlet-reel/cinematicRenderer";
import type { CinematicSettings } from "../../vendor/scarlet-reel/types";
import {
  FrameCinematicOverlays,
  FrameGrainOverlay,
  FrameLensFlareLayer,
  FrameLightGlow,
} from "./FrameCinematicOverlays";
import { FrameDepthParallaxLayer } from "./FrameDepthParallax";
import { FrameParticles, type ParticleKind } from "./FrameParticles";
import { filterActiveCutoutsForPreview } from "../core/depthLanes";
import {
  activeCaptionAtLocalFrame,
  DEFAULT_CAPTION_STYLE,
  isNarrationBeat,
  normalizeCaptionStyle,
  wrapCaptionLines,
  type CaptionStyle,
  type ResolvedTimelineCaption,
} from "../core/captions";
import type { AspectFramingMode, BeatAnimation, KenBurnsBox, Keyframe } from "../core/model";
import { pictureLabel, storyboardGradient } from "../core/helpers";
import { clipFrames, formatTimecode, FPS } from "../core/timing";
import {
  applyDirectViewerPoseAtFrame,
  applyKenBurnsBoxes,
  clampKenBurnsBox,
  clampPoseToPictureEdges,
  clampPropValue,
  effectiveFrameCinematic,
  evaluate,
  hasCustomTransform,
  kenBurnsBoxFromDrag,
  minZoomForRotation,
  poseToKenBurnsBox,
  remapLocalFrameWithSpeedRamp,
  zoomPoseAroundPointer,
  type EvaluatedPose,
} from "../sequence/animate";
import type { ActiveTransition } from "../sequence/transitions";
import { sampleDrive, type DriveOffset } from "../core/cameraDrive";
import { posterFor, proxyFor, useVideoCopies } from "../core/videoProxies";
import {
  CLIP_START_WAIT_MAX_MS,
  clipStartLeadSec,
  clockOffsetSec,
  learnClipStart,
  planClipStart,
  steeredRate,
  type ClipStartKind,
} from "../core/clipSync";

/** While playing, a clip further than this out of step with the playhead jumps back into step (once a second at most);
 *  closer than this it is steered by its speed. */
const PLAY_DRIFT_JUMP_SEC = 0.25;
const PLAY_JUMP_COOLDOWN_MS = 1000;
/** A jump lands this far ahead of the playhead, for the time the jump itself takes. */
const PLAY_JUMP_LEAD_SEC = 0.06;

/** The next shot, set up out of sight while the transport plays toward its cut (CinematicPreview's `standby`). */
export interface ViewerStandby {
  frame: Keyframe;
  /** The key the shot will have on screen (its picture run's, or its own id), so its player is kept at the cut. */
  shotKeyId: string;
  durationFrames: number;
  presetFrame: number;
  carriedStartPose?: Partial<EvaluatedPose>;
}

export interface CinematicPreviewProps {
  frame: Keyframe;
  /** Driving the camera by hand: armed, where the hand has it, and the way back to the app. */
  driveArmed?: boolean;
  driveOffset?: DriveOffset;
  driveLive?: boolean;
  onToggleDrive?: () => void;
  onDriveDrag?: (drag: { dx: number; dy: number; width: number; height: number; roll?: boolean } | null) => void;
  onDriveWheel?: (deltaY: number) => void;
  localFrame?: number;
  presetFrame?: number;
  shotKeyId?: string;
  carriedStartPose?: Partial<EvaluatedPose>;
  clipDurationFrames?: number;
  playheadFrame?: number;
  totalFrames?: number;
  captionStyle?: CaptionStyle;
  activeTimelineCaption?: ResolvedTimelineCaption | null;
  renderMode?: boolean;
  imageSrc?: string;
  imagePosition?: string;
  prevOnionSrc?: string;
  nextOnionSrc?: string;
  transition?: ActiveTransition;
  outgoingImageSrc?: string;
  outgoingImagePosition?: string;
  outgoingPresetFrame?: number;
  outgoingShotKeyId?: string;
  incomingImageSrc?: string;
  incomingImagePosition?: string;
  incomingPresetFrame?: number;
  incomingShotKeyId?: string;
  videoLevel?: number;
  /** True when the current frame is being supplied by a V2 Fill clip inside a V1 gap. */
  overlayActive?: boolean;
  resolveMedia: (value: string | undefined) => string | undefined;
  playing: boolean;
  /** How fast the transport plays forward (1, 2, …); 0 while stopped, scrubbing or shuttling back. A video shot
   *  plays by itself at this speed instead of being stepped frame by frame. Defaults to 1 while `playing`. */
  playRate?: number;
  /** While playing: where the song heard now is, in seconds on the film's clock (undefined until it is heard), read
   *  each time a playing clip is steered, so the clip follows the song between the frames the screen is drawn for and
   *  after the speakers' delay (core/clipSync). */
  liveClockSec?: () => number | undefined;
  /** While playing forward toward a cut to a clip: the next shot, set up out of sight with its clip loaded and on
   *  its first frame, and kept as the same player when the cut comes. A clip asked to start cold takes about 0.15 s
   *  (measured in Chromium), which put the picture behind the song at every cut. */
  standby?: ViewerStandby;
  soundOn: boolean;
  showCaption: boolean;
  showMark: boolean;
  showDepthMaps?: boolean;
  showDepthMapOverlay?: boolean;
  showCutouts?: boolean;
  mutedCutoutLayers?: ReadonlySet<number>;
  showTimecodeOverlay?: boolean;
  showSafeGuides?: boolean;
  showOnionSkin?: boolean;
  isFullscreen?: boolean;
  interactiveFraming?: boolean;
  isClipSelected?: boolean;
  kenBurnsSuppressed?: boolean;
  kenBurnsDrawStep?: "start" | "end" | null;
  kenBurnsDraftStart?: KenBurnsBox | null;
  externalEdgeWarningToken?: number;
  aspectFraming?: AspectFramingMode;
  monochromeFilm?: boolean;
  compareActive?: boolean;
  compareLabel?: string;
  compareTargetId?: string;
  onToggleCompare?: () => void;
  onChangeCompareTarget?: (targetId: string) => void;
  onToggleSafeGuides?: () => void;
  onToggleOnionSkin?: () => void;
  onToggleTimecodeOverlay?: () => void;
  onToggleMarkOverlay?: () => void;
  onToggleFullscreen?: () => void;
  onToggleKenBurns?: () => void;
  onStartKenBurnsRedraw?: () => void;
  onClearKenBurns?: () => void;
  onCompleteKenBurnsDraw?: (step: "start" | "end", box: KenBurnsBox) => void;
  onDragStart?: () => void;
  onDragEnd?: (label: string) => void;
  onPreviewAnimation?: (animation: BeatAnimation | undefined) => void;
  onCommitAnimation?: (animation: BeatAnimation | undefined, label: string) => void;
  setFocalPoint?: (value: string) => void;
  /** Rings drawn over the picture for this shot's lights and flares (the one being edited stands out). */
  pointMarkers?: PreviewPointMarker[];
  /** While set, a click or drag on the picture places the selected light or flare instead of panning the shot. */
  placingPoint?: { label: string } | null;
  /** Where on the picture (percent of its width and height) the pointer is: "down" on press, "move" while dragging,
   *  "up" on release. */
  onPlacePoint?: (xPercent: number, yPercent: number, phase: "down" | "move" | "up") => void;
}

export interface PreviewPointMarker {
  x: number;
  y: number;
  kind: "light" | "flare";
  label: string;
  selected: boolean;
}

type KBCorner = "nw" | "ne" | "sw" | "se";

export function CinematicPreview({
  frame,
  driveArmed = false,
  driveOffset,
  driveLive = false,
  onToggleDrive,
  onDriveDrag,
  onDriveWheel,
  localFrame = 0,
  presetFrame,
  shotKeyId,
  carriedStartPose,
  clipDurationFrames,
  playheadFrame = 0,
  totalFrames = 0,
  captionStyle,
  activeTimelineCaption,
  renderMode = false,
  imageSrc,
  imagePosition,
  prevOnionSrc,
  nextOnionSrc,
  transition,
  outgoingImageSrc,
  outgoingImagePosition,
  outgoingPresetFrame,
  outgoingShotKeyId,
  incomingImageSrc,
  incomingImagePosition,
  incomingPresetFrame,
  incomingShotKeyId,
  videoLevel = 1,
  overlayActive = false,
  resolveMedia,
  playing,
  playRate,
  liveClockSec,
  standby,
  soundOn,
  showCaption,
  showMark,
  showDepthMaps = true,
  showDepthMapOverlay = false,
  showCutouts = true,
  mutedCutoutLayers,
  showTimecodeOverlay = false,
  showSafeGuides = false,
  showOnionSkin = false,
  isFullscreen = false,
  interactiveFraming = false,
  isClipSelected = true,
  kenBurnsSuppressed = false,
  kenBurnsDrawStep = null,
  kenBurnsDraftStart = null,
  externalEdgeWarningToken = 0,
  aspectFraming,
  compareActive = false,
  compareLabel,
  compareTargetId = "neo-noir",
  onToggleCompare,
  onChangeCompareTarget,
  onToggleSafeGuides,
  onToggleOnionSkin,
  onToggleTimecodeOverlay,
  onToggleMarkOverlay,
  onToggleFullscreen,
  onToggleKenBurns,
  onStartKenBurnsRedraw,
  onClearKenBurns,
  onCompleteKenBurnsDraw,
  onDragStart,
  onDragEnd,
  onPreviewAnimation,
  onCommitAnimation,
  setFocalPoint,
  pointMarkers,
  placingPoint = null,
  onPlacePoint,
}: CinematicPreviewProps) {
  const previewRef = useRef<HTMLDivElement | null>(null);
  const placeSessionRef = useRef<number | null>(null);
  /** The drag that is driving the camera: where it started and how big the viewer is. */
  const driveSessionRef = useRef<{ pointerId: number; startX: number; startY: number; width: number; height: number } | null>(null);
  const isPlacingPoint = Boolean(placingPoint && onPlacePoint && !renderMode);
  const pointerPercent = (event: { clientX: number; clientY: number; currentTarget: HTMLElement }) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    return {
      x: Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100)),
      y: Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100)),
    };
  };
  const [edgeWarningMsg, setEdgeWarningMsg] = useState<string | null>(null);
  const edgeTimerRef = useRef<number | null>(null);
  const [shiftAxisGuide, setShiftAxisGuide] = useState<"x" | "y" | null>(null);
  const [isRotating, setIsRotating] = useState(false);
  const [isPanning, setIsPanning] = useState(false);
  const [liveDrawBox, setLiveDrawBox] = useState<KenBurnsBox | null>(null);

  const triggerEdgeWarning = useCallback((msg: string) => {
    setEdgeWarningMsg(msg);
    if (edgeTimerRef.current !== null && typeof window !== "undefined") {
      window.clearTimeout(edgeTimerRef.current);
    }
    if (typeof window !== "undefined") {
      edgeTimerRef.current = window.setTimeout(() => {
        setEdgeWarningMsg(null);
        edgeTimerRef.current = null;
      }, 1800);
    }
  }, []);

  useEffect(() => {
    if (externalEdgeWarningToken > 0) {
      triggerEdgeWarning("Picture edge reached — clamped to avoid black border");
    }
  }, [externalEdgeWarningToken, triggerEdgeWarning]);

  useEffect(() => {
    return () => {
      if (edgeTimerRef.current !== null && typeof window !== "undefined") {
        window.clearTimeout(edgeTimerRef.current);
      }
    };
  }, []);

  const cinematic = frame.beat.gap
    ? {}
    : ((effectiveFrameCinematic(frame) || {}) as Record<string, any>);
  const ownOverlay = cinematic.vignette ? "fx-vignette" : "";
  const previewTimeSec = (presetFrame ?? localFrame) / FPS;

  const style = normalizeCaptionStyle(captionStyle ?? DEFAULT_CAPTION_STYLE);
  const effectiveAspectFraming: AspectFramingMode =
    aspectFraming ??
    (frame.scene.letterbox ? "2.35:1" : "16:9");
  const isAcademy = effectiveAspectFraming === "1.37:1";
  const hasScopeLetterbox =
    effectiveAspectFraming === "2.35:1" && Boolean(frame.scene.letterbox);
  const compareBadgeText = compareLabel
    ? compareLabel.toUpperCase().startsWith("COMPARE")
      ? compareLabel
      : `COMPARE · ${compareLabel}`
    : "COMPARE · REFERENCE CUT";
  const resolvedClipDuration =
    clipDurationFrames !== undefined && clipDurationFrames > 0
      ? clipDurationFrames
      : clipFrames(frame);
  const fallbackLocalCaption = useMemo(
    () =>
      activeTimelineCaption === undefined
        ? activeCaptionAtLocalFrame(frame.beat, resolvedClipDuration, localFrame)
        : undefined,
    [activeTimelineCaption, frame.beat, resolvedClipDuration, localFrame],
  );
  const effectiveCaptionText =
    activeTimelineCaption !== undefined
      ? activeTimelineCaption?.text ?? ""
      : fallbackLocalCaption?.text ?? "";
  const wrappedCaptionText = useMemo(
    () => (effectiveCaptionText ? wrapCaptionLines(effectiveCaptionText, 42).join("\n") : ""),
    [effectiveCaptionText],
  );
  const captionSpeaker =
    activeTimelineCaption !== undefined
      ? activeTimelineCaption?.speaker ?? frame.speaker
      : fallbackLocalCaption?.speaker ?? frame.speaker;
  const isNarration =
    activeTimelineCaption !== undefined
      ? activeTimelineCaption?.isNarration ?? isNarrationBeat(frame.beat)
      : fallbackLocalCaption?.isNarration ?? isNarrationBeat(frame.beat);

  const hasEditablePicture =
    !frame.beat.gap && Boolean(imageSrc || (frame.picture && frame.picture.length > 0));
  const storedKenBurns = frame.beat.animation?.kenBurns;
  const showKenBurnsBoxes =
    !renderMode &&
    interactiveFraming &&
    isClipSelected &&
    hasEditablePicture &&
    !playing &&
    !isFullscreen &&
    (kenBurnsDrawStep !== null || (Boolean(storedKenBurns) && !kenBurnsSuppressed));

  const canDirectFrame =
    !renderMode &&
    interactiveFraming &&
    hasEditablePicture &&
    !playing &&
    !isFullscreen &&
    !showKenBurnsBoxes;

  const viewerCin = effectiveFrameCinematic(frame);
  const hasViewerDepth = Boolean(
    viewerCin?.depthMap &&
      imageSrc &&
      !String(frame.picture || "").startsWith("video:") &&
      !String(frame.picture || "").startsWith("gradient:") &&
      String(viewerCin?.mode ?? "pan") !== "dolly",
  );

  const currentEvaluatedPose = useMemo(
    () => evaluate(frame, localFrame, carriedStartPose),
    [frame, localFrame, carriedStartPose],
  );
  const currentClampedPose = useMemo(() => {
    if (hasViewerDepth) {
      return {
        zoom: Math.max(1, currentEvaluatedPose.zoom),
        x: clampPropValue("x", currentEvaluatedPose.x),
        y: clampPropValue("y", currentEvaluatedPose.y),
        rotation: clampPropValue("rotation", currentEvaluatedPose.rotation),
        clamped: currentEvaluatedPose.zoom < 1,
      };
    }
    return clampPoseToPictureEdges(currentEvaluatedPose);
  }, [currentEvaluatedPose, hasViewerDepth]);
  const poseHitsEdge =
    hasEditablePicture &&
    hasCustomTransform(frame) &&
    currentClampedPose.clamped;

  // Keep refs fresh for wheel listener without re-binding passive:false handler on every frame
  const latestRef = useRef({
    frame,
    localFrame,
    carriedStartPose,
    hasViewerDepth,
    canDirectFrame,
    onDragStart,
    onDragEnd,
    onPreviewAnimation,
    triggerEdgeWarning,
  });
  latestRef.current = {
    frame,
    localFrame,
    carriedStartPose,
    hasViewerDepth,
    canDirectFrame,
    onDragStart,
    onDragEnd,
    onPreviewAnimation,
    triggerEdgeWarning,
  };

  const wheelSessionRef = useRef<{
    active: boolean;
    timer: number | null;
    initialPose: { zoom: number; x: number; y: number; rotation: number } | null;
  }>({
    active: false,
    timer: null,
    initialPose: null,
  });

  useEffect(() => {
    const el = previewRef.current;
    if (!el || !interactiveFraming) return;

    const handleWheel = (event: WheelEvent) => {
      const state = latestRef.current;
      if (!state.canDirectFrame || !state.onPreviewAnimation) return;
      event.preventDefault();
      event.stopPropagation();

      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const curRaw = evaluate(state.frame, state.localFrame, state.carriedStartPose);
      const curPose = state.hasViewerDepth
        ? {
            zoom: Math.max(1, curRaw.zoom),
            x: curRaw.x,
            y: curRaw.y,
            rotation: curRaw.rotation,
            clamped: false,
          }
        : clampPoseToPictureEdges(curRaw);

      if (!wheelSessionRef.current.active) {
        wheelSessionRef.current.active = true;
        wheelSessionRef.current.initialPose = {
          zoom: curPose.zoom,
          x: curPose.x,
          y: curPose.y,
          rotation: curPose.rotation,
        };
        state.onDragStart?.();
      }
      if (wheelSessionRef.current.timer !== null) {
        window.clearTimeout(wheelSessionRef.current.timer);
      }
      wheelSessionRef.current.timer = window.setTimeout(() => {
        if (wheelSessionRef.current.active) {
          wheelSessionRef.current.active = false;
          wheelSessionRef.current.initialPose = null;
          wheelSessionRef.current.timer = null;
          latestRef.current.onDragEnd?.("Zoomed shot around pointer");
        }
      }, 260);

      const normX = (event.clientX - rect.left) / rect.width;
      const normY = (event.clientY - rect.top) / rect.height;

      const factor = Math.exp(-event.deltaY * 0.0018);
      const targetZoom = curPose.zoom * factor;

      const zoomed = zoomPoseAroundPointer(curPose, targetZoom, normX, normY);
      if (zoomed.clamped) {
        const minZ = minZoomForRotation(curPose.rotation);
        state.triggerEdgeWarning(
          targetZoom < minZ
            ? "Picture edge reached — cannot zoom out past picture border"
            : "Picture edge reached — clamped to avoid black border",
        );
      }

      const anim = state.frame.beat.animation;
      const basePose = wheelSessionRef.current.initialPose ?? curPose;
      const includeX =
        Math.abs(zoomed.x - basePose.x) > 1e-6 ||
        Math.abs(zoomed.x - curPose.x) > 1e-6 ||
        Boolean(anim?.x?.length) ||
        typeof anim?.values?.x === "number";
      const includeY =
        Math.abs(zoomed.y - basePose.y) > 1e-6 ||
        Math.abs(zoomed.y - curPose.y) > 1e-6 ||
        Boolean(anim?.y?.length) ||
        typeof anim?.values?.y === "number";

      const nextAnim = applyDirectViewerPoseAtFrame(
        anim,
        state.localFrame,
        {
          zoom: zoomed.zoom,
          ...(includeX ? { x: zoomed.x } : {}),
          ...(includeY ? { y: zoomed.y } : {}),
        },
        basePose,
      );
      state.onPreviewAnimation(nextAnim);
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", handleWheel);
      if (wheelSessionRef.current.timer !== null) {
        window.clearTimeout(wheelSessionRef.current.timer);
        wheelSessionRef.current.timer = null;
      }
    };
  }, [interactiveFraming]);

  // Direct pan drag session
  const panSessionRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    rectWidth: number;
    rectHeight: number;
    initialPose: { zoom: number; x: number; y: number; rotation: number };
    initialAnim: BeatAnimation | undefined;
    moved: boolean;
  } | null>(null);

  // Rotation handle drag session
  const rotateSessionRef = useRef<{
    pointerId: number;
    centerX: number;
    centerY: number;
    startAngleDeg: number;
    initialPose: { zoom: number; x: number; y: number; rotation: number };
    initialAnim: BeatAnimation | undefined;
  } | null>(null);

  // Ken Burns draw / adjust session
  const kbSessionRef = useRef<{
    pointerId: number;
    mode: "draw" | "move" | "resize";
    which: "start" | "end";
    corner?: KBCorner;
    rectLeft: number;
    rectTop: number;
    rectWidth: number;
    rectHeight: number;
    anchorX: number;
    anchorY: number;
    initialBox: KenBurnsBox;
    lastBox?: KenBurnsBox;
    otherBox: KenBurnsBox;
  } | null>(null);

  const clampedVideoLevel = Math.max(0, Math.min(1, Number.isFinite(videoLevel) ? videoLevel : 1));
  const p = transition ? Math.max(0, Math.min(1, transition.progress)) : 0;

  let outgoingWrapperStyle: CSSProperties | undefined;
  let incomingWrapperStyle: CSSProperties | undefined;

  if (transition) {
    if (transition.kind === "dissolve") {
      outgoingWrapperStyle = { opacity: 1, transition: "none", animation: "none" };
      incomingWrapperStyle = { opacity: p, transition: "none", animation: "none" };
    } else if (transition.kind === "dip-to-black") {
      const outOpacity = p < 0.5 ? Math.max(0, Math.min(1, 1 - p * 2)) : 0;
      const inOpacity = p >= 0.5 ? Math.max(0, Math.min(1, (p - 0.5) * 2)) : 0;
      outgoingWrapperStyle = { opacity: outOpacity, transition: "none", animation: "none" };
      incomingWrapperStyle = { opacity: inOpacity, transition: "none", animation: "none" };
    } else if (transition.kind === "wipe-left") {
      outgoingWrapperStyle = { opacity: 1, transition: "none", animation: "none" };
      incomingWrapperStyle = {
        opacity: 1,
        clipPath: `inset(0 0 0 ${((1 - p) * 100).toFixed(4)}%)`,
        transition: "none",
        animation: "none",
      };
    } else if (transition.kind === "wipe-right") {
      outgoingWrapperStyle = { opacity: 1, transition: "none", animation: "none" };
      incomingWrapperStyle = {
        opacity: 1,
        clipPath: `inset(0 ${((1 - p) * 100).toFixed(4)}% 0 0)`,
        transition: "none",
        animation: "none",
      };
    }
  }

  const showEdgeBanner = !renderMode && (Boolean(edgeWarningMsg) || poseHitsEdge);

  return (
    <div
      ref={previewRef}
      className={[
        "cin-preview",
        renderMode ? "is-render-mode" : "",
        frame.beat.gap ? "" : ownOverlay,
        canDirectFrame ? "is-direct-framing" : "",
        isPanning ? "is-panning" : "",
        showEdgeBanner ? "is-edge-clamped" : "",
        isPlacingPoint ? "is-placing-point" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      data-testid="cinematic-preview"
      data-aspect-framing={effectiveAspectFraming}
      data-gap={frame.beat.gap ? "true" : undefined}
      data-overlay-active={overlayActive ? "true" : undefined}
      data-transition-kind={transition?.kind || "none"}
      data-transition-progress={transition ? p.toFixed(4) : undefined}
      data-placing-point={isPlacingPoint ? "true" : undefined}
      onWheel={(event) => {
        if (!driveArmed || !onDriveWheel) return;
        event.preventDefault();
        onDriveWheel(event.deltaY);
      }}
      onPointerDown={(event) => {
        if (driveArmed && onDriveDrag && event.button === 0) {
          const target = event.target as HTMLElement | null;
          if (target?.closest("button, .cin-kb-trigger-wrap, .cin-corner-toggles")) return;
          const rect = event.currentTarget.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) return;
          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
          driveSessionRef.current = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            width: rect.width,
            height: rect.height,
          };
          return;
        }
        if (isPlacingPoint && event.button === 0) {
          // Placing a light or flare: the press (and a drag) sets its position; the shot is not panned.
          if ((event.target as HTMLElement | null)?.closest("button, .cin-kb-trigger-wrap, .cin-corner-toggles")) return;
          const at = pointerPercent(event);
          if (!at) return;
          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
          placeSessionRef.current = event.pointerId;
          onPlacePoint?.(at.x, at.y, "down");
          return;
        }
        if (!canDirectFrame || event.button !== 0 || !onPreviewAnimation) return;
        const target = event.target as HTMLElement | null;
        if (
          target?.closest(
            ".cin-kb-trigger-wrap, .cin-corner-toggles, .cin-rotation-gizmo, .cin-ken-burns-layer, button",
          )
        ) {
          return;
        }
        const rect = event.currentTarget.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        panSessionRef.current = {
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          rectWidth: rect.width,
          rectHeight: rect.height,
          initialPose: { ...currentClampedPose },
          initialAnim: frame.beat.animation,
          moved: false,
        };
      }}
      onPointerMove={(event) => {
        const driving = driveSessionRef.current;
        if (driving && driving.pointerId === event.pointerId) {
          onDriveDrag?.({
            dx: event.clientX - driving.startX,
            dy: event.clientY - driving.startY,
            width: driving.width,
            height: driving.height,
            roll: event.altKey,
          });
          return;
        }
        if (placeSessionRef.current === event.pointerId) {
          const at = pointerPercent(event);
          if (at) onPlacePoint?.(at.x, at.y, "move");
          return;
        }
        const session = panSessionRef.current;
        if (!session || session.pointerId !== event.pointerId || !onPreviewAnimation) return;
        let dxPx = event.clientX - session.startX;
        let dyPx = event.clientY - session.startY;
        if (!session.moved && Math.hypot(dxPx, dyPx) < 2) return;
        if (!session.moved) {
          session.moved = true;
          setIsPanning(true);
          onDragStart?.();
        }

        let lockedAxis: "x" | "y" | null = null;
        if (event.shiftKey) {
          if (Math.abs(dxPx) >= Math.abs(dyPx)) {
            dyPx = 0;
            lockedAxis = "x";
          } else {
            dxPx = 0;
            lockedAxis = "y";
          }
        }
        setShiftAxisGuide(lockedAxis);

        const rawX = session.initialPose.x + (dxPx / session.rectWidth) * 100;
        const rawY = session.initialPose.y + (dyPx / session.rectHeight) * 100;
        const clamped = hasViewerDepth
          ? {
              zoom: Math.max(1, session.initialPose.zoom),
              x: clampPropValue("x", rawX),
              y: clampPropValue("y", rawY),
              rotation: session.initialPose.rotation,
              clamped: false,
            }
          : clampPoseToPictureEdges({
              zoom: session.initialPose.zoom,
              x: rawX,
              y: rawY,
              rotation: session.initialPose.rotation,
            });

        if (clamped.clamped) {
          triggerEdgeWarning(
            session.initialPose.zoom <= 1.0001
              ? "Zoom in first to pan — clamped at picture edge"
              : "Picture edge reached — clamped to avoid black border",
          );
        }

        const posePatch: Partial<{ zoom: number; x: number; y: number; rotation: number }> = {};
        if (lockedAxis === "x" && Math.abs(clamped.y - session.initialPose.y) < 1e-6) {
          posePatch.x = clamped.x;
        } else if (lockedAxis === "y" && Math.abs(clamped.x - session.initialPose.x) < 1e-6) {
          posePatch.y = clamped.y;
        } else {
          posePatch.x = clamped.x;
          posePatch.y = clamped.y;
        }
        if (
          Math.abs(clamped.zoom - session.initialPose.zoom) > 1e-6 ||
          (clamped.zoom > 1.0001 && !session.initialAnim?.zoom?.length)
        ) {
          posePatch.zoom = clamped.zoom;
        }

        const nextAnim = applyDirectViewerPoseAtFrame(
          session.initialAnim,
          localFrame,
          posePatch,
          session.initialPose,
        );
        onPreviewAnimation(nextAnim);
      }}
      onPointerUp={(event) => {
        if (driveSessionRef.current?.pointerId === event.pointerId) {
          driveSessionRef.current = null;
          onDriveDrag?.(null); // the camera stays where the hand let go
          return;
        }
        if (placeSessionRef.current === event.pointerId) {
          placeSessionRef.current = null;
          const at = pointerPercent(event);
          if (at) onPlacePoint?.(at.x, at.y, "up");
          return;
        }
        const session = panSessionRef.current;
        if (!session || session.pointerId !== event.pointerId) return;
        panSessionRef.current = null;
        setShiftAxisGuide(null);
        setIsPanning(false);
        if (session.moved) {
          onDragEnd?.("Framed shot position");
        } else if (event.altKey && (setFocalPoint || onCommitAnimation || onPreviewAnimation)) {
          const rect = event.currentTarget.getBoundingClientRect();
          const normX = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
          const normY = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
          setFocalPoint?.(`${Math.round(normX * 100)}% ${Math.round(normY * 100)}%`);
          const targetZoom =
            currentClampedPose.zoom > 1.0001 ? currentClampedPose.zoom : 1.12;
          const targetX = -(normX - 0.5) * 100 * targetZoom;
          const targetY = -(normY - 0.5) * 100 * targetZoom;
          const focalClamped = hasViewerDepth
            ? {
                zoom: targetZoom,
                x: clampPropValue("x", targetX),
                y: clampPropValue("y", targetY),
                rotation: currentClampedPose.rotation,
              }
            : clampPoseToPictureEdges({
                zoom: targetZoom,
                x: targetX,
                y: targetY,
                rotation: currentClampedPose.rotation,
              });
          const nextAnim = applyDirectViewerPoseAtFrame(
            frame.beat.animation,
            localFrame,
            { zoom: focalClamped.zoom, x: focalClamped.x, y: focalClamped.y },
            currentClampedPose,
          );
          if (onCommitAnimation) {
            onCommitAnimation(nextAnim, "Framed focal keyframe");
          } else {
            onDragStart?.();
            onPreviewAnimation?.(nextAnim);
            onDragEnd?.("Framed focal keyframe");
          }
        }
      }}
      onPointerCancel={(event) => {
        if (placeSessionRef.current === event.pointerId) {
          placeSessionRef.current = null;
          const at = pointerPercent(event);
          if (at) onPlacePoint?.(at.x, at.y, "up");
          return;
        }
        const session = panSessionRef.current;
        panSessionRef.current = null;
        setShiftAxisGuide(null);
        setIsPanning(false);
        if (session?.moved) onDragEnd?.("Framed shot position");
      }}
    >
      <div
        className="cin-video-bus"
        data-testid="cinematic-video-bus"
        style={{ opacity: clampedVideoLevel, transition: "none", animation: "none" }}
      >
        {(() => {
          const outKey = transition
            ? outgoingShotKeyId || transition.outgoingClip.keyframe.id
            : undefined;
          const rawInKey = transition
            ? incomingShotKeyId || transition.incomingClip.keyframe.id
            : shotKeyId || frame.id;
          const inKey =
            transition && rawInKey === outKey
              ? transition.incomingClip.keyframe.id
              : rawInKey;

          const items = transition
            ? [
                {
                  keyId: outKey!,
                  role: "outgoing" as const,
                  testId: "transition-outgoing" as string | undefined,
                  plateTestId: "cinematic-plate-outgoing",
                  style: { ...outgoingWrapperStyle, zIndex: 1 } as CSSProperties,
                  shotFrame: transition.outgoingClip.keyframe,
                  shotLocalFrame: transition.outLocalFrame,
                  shotDurationFrames: transition.outgoingClip.durationFrames,
                  shotPresetFrame: outgoingPresetFrame ?? transition.outLocalFrame,
                  shotCarriedStartPose: transition.outgoingClip.carriedStartPose,
                  shotImageSrc: outgoingImageSrc,
                  shotImagePosition: outgoingImagePosition,
                  shotSoundOn: soundOn,
                  forceUncropped: false,
                },
                {
                  keyId: inKey,
                  role: "incoming" as const,
                  testId: "transition-incoming" as string | undefined,
                  plateTestId: "cinematic-plate",
                  style: { ...incomingWrapperStyle, zIndex: 2 } as CSSProperties,
                  shotFrame: transition.incomingClip.keyframe,
                  shotLocalFrame: transition.inLocalFrame,
                  shotDurationFrames: transition.incomingClip.durationFrames,
                  shotPresetFrame: incomingPresetFrame ?? transition.inLocalFrame,
                  shotCarriedStartPose: transition.incomingClip.carriedStartPose,
                  shotImageSrc: incomingImageSrc,
                  shotImagePosition: incomingImagePosition,
                  shotSoundOn: false,
                  forceUncropped: false,
                },
              ]
            : [
                {
                  keyId: inKey,
                  role: "steady" as const,
                  testId: undefined,
                  plateTestId: "cinematic-plate",
                  style: {
                    opacity: 1,
                    zIndex: 2,
                    transition: "none",
                    animation: "none",
                  } as CSSProperties,
                  shotFrame: frame,
                  shotLocalFrame: localFrame,
                  shotDurationFrames: clipDurationFrames,
                  shotPresetFrame: presetFrame ?? localFrame,
                  shotCarriedStartPose: carriedStartPose,
                  shotImageSrc: imageSrc,
                  shotImagePosition: imagePosition,
                  shotSoundOn: soundOn,
                  forceUncropped: showKenBurnsBoxes,
                },
              ];

          // The next shot's clip, out of sight until its cut, under the key it will have on screen: React keeps this
          // player at the cut, so the clip is loaded and on its first frame when it is asked to play.
          const layers =
            standby && !transition && !renderMode && standby.shotKeyId !== inKey
              ? [
                  ...items,
                  {
                    keyId: standby.shotKeyId,
                    role: "standby" as const,
                    testId: undefined as string | undefined,
                    plateTestId: "cinematic-plate-standby",
                    style: { opacity: 0, zIndex: 0, transition: "none", animation: "none" } as CSSProperties,
                    shotFrame: standby.frame,
                    shotLocalFrame: 0,
                    shotDurationFrames: standby.durationFrames as number | undefined,
                    shotPresetFrame: standby.presetFrame,
                    shotCarriedStartPose: standby.carriedStartPose,
                    shotImageSrc: undefined as string | undefined,
                    shotImagePosition: undefined as string | undefined,
                    shotSoundOn: false,
                    forceUncropped: false,
                  },
                ]
              : items;

          return layers.map((item) => (
            <div
              key={`shot-${item.keyId}`}
              className={`cin-transition-layer cin-transition-${item.role}`}
              data-testid={item.testId}
              style={item.style}
            >
              <ShotLayer
                frame={item.shotFrame}
                seedId={item.keyId}
                localFrame={item.shotLocalFrame}
                shotDurationFrames={item.shotDurationFrames}
                presetFrame={item.shotPresetFrame}
                carriedStartPose={item.shotCarriedStartPose}
                driveOffset={driveArmed ? driveOffset : undefined}
                imageSrc={item.shotImageSrc}
                imagePosition={item.shotImagePosition}
                resolveMedia={resolveMedia}
                playRate={renderMode || item.role === "standby" ? 0 : (playRate ?? (playing ? 1 : 0))}
                clockFrame={playheadFrame}
                liveClockSec={renderMode || item.role === "standby" ? undefined : liveClockSec}
                holdAheadSec={
                  item.role === "standby" ? clipStartLeadSec("warm") * Math.max(1, playRate ?? 1) : undefined
                }
                lightCopies={!renderMode}
                videoLevel={clampedVideoLevel}
                renderMode={renderMode}
                soundOn={item.shotSoundOn}
                plateTestId={item.plateTestId}
                forceUncropped={item.forceUncropped}
                showDepthMaps={showDepthMaps}
                showDepthMapOverlay={showDepthMapOverlay && !renderMode}
                showCutouts={showCutouts}
                mutedCutoutLayers={mutedCutoutLayers}
              />
            </div>
          ));
        })()}
      </div>
      <FrameGrainOverlay
        active={!frame.beat.gap && Boolean(cinematic.grain)}
        timeSec={previewTimeSec}
        opacity={typeof cinematic.grainOpacity === "number" ? cinematic.grainOpacity : 0.08}
      />

      {/* Onion skin overlay: previous and next clips' pictures at 30% opacity */}
      {showOnionSkin && (prevOnionSrc || nextOnionSrc) && (
        <div
          className="cin-onion-skin-layer"
          data-testid="viewer-onion-skin"
          aria-hidden="true"
        >
          {prevOnionSrc && (
            <div
              className="cin-onion-plate cin-onion-prev"
              data-testid="viewer-onion-prev"
              style={{
                opacity: 0.3,
                backgroundImage: prevOnionSrc.startsWith("gradient:")
                  ? prevOnionSrc.slice(9)
                  : `url(${JSON.stringify(prevOnionSrc)})`,
              }}
            />
          )}
          {nextOnionSrc && (
            <div
              className="cin-onion-plate cin-onion-next"
              data-testid="viewer-onion-next"
              style={{
                opacity: 0.3,
                backgroundImage: nextOnionSrc.startsWith("gradient:")
                  ? nextOnionSrc.slice(9)
                  : `url(${JSON.stringify(nextOnionSrc)})`,
              }}
            />
          )}
          <div className="cin-onion-legend">
            {prevOnionSrc && <span>PREV 30%</span>}
            {nextOnionSrc && <span>NEXT 30%</span>}
          </div>
        </div>
      )}

      {/* Action-safe (90%) and Title-safe (80%) guides */}
      {showSafeGuides && (
        <div
          className="cin-safe-guides"
          data-testid="viewer-safe-guides"
          aria-hidden="true"
        >
          <div className="cin-safe-box cin-action-safe" data-testid="viewer-action-safe">
            <span>ACTION SAFE 90%</span>
          </div>
          <div className="cin-safe-box cin-title-safe" data-testid="viewer-title-safe">
            <span>TITLE SAFE 80%</span>
          </div>
          <i className="cin-safe-center-h" />
          <i className="cin-safe-center-v" />
        </div>
      )}

      {shiftAxisGuide && (
        <div
          className={`cin-shift-axis-guide is-axis-${shiftAxisGuide}`}
          data-testid={`viewer-axis-guide-${shiftAxisGuide}`}
          aria-hidden="true"
        />
      )}

      {/* Round handle at the top sets rotation */}
      {canDirectFrame && onPreviewAnimation && (
        <div className="cin-rotation-gizmo" data-testid="viewer-rotation-gizmo">
          <i className="cin-rotation-stem" aria-hidden="true" />
          <button
            type="button"
            className={`cin-rotation-handle ${isRotating ? "is-dragging" : ""}`}
            data-testid="viewer-rotation-handle"
            aria-label="Rotate shot"
            title={`Drag to rotate (${currentClampedPose.rotation.toFixed(1)}°)`}
            onPointerDown={(event) => {
              if (event.button !== 0) return;
              event.stopPropagation();
              const previewEl = previewRef.current;
              if (!previewEl) return;
              const rect = previewEl.getBoundingClientRect();
              const cx = rect.left + rect.width / 2;
              const cy = rect.top + rect.height / 2;
              const startAngleDeg = (Math.atan2(event.clientY - cy, event.clientX - cx) * 180) / Math.PI;
              event.currentTarget.setPointerCapture(event.pointerId);
              onDragStart?.();
              setIsRotating(true);
              rotateSessionRef.current = {
                pointerId: event.pointerId,
                centerX: cx,
                centerY: cy,
                startAngleDeg,
                initialPose: { ...currentClampedPose },
                initialAnim: frame.beat.animation,
              };
            }}
            onPointerMove={(event) => {
              const session = rotateSessionRef.current;
              if (!session || session.pointerId !== event.pointerId) return;
              const curAngleDeg =
                (Math.atan2(event.clientY - session.centerY, event.clientX - session.centerX) *
                  180) /
                Math.PI;
              const delta = ((curAngleDeg - session.startAngleDeg + 540) % 360) - 180;
              const rawRot = clampPropValue("rotation", session.initialPose.rotation + delta);
              const clamped = clampPoseToPictureEdges({
                zoom: session.initialPose.zoom,
                x: session.initialPose.x,
                y: session.initialPose.y,
                rotation: rawRot,
              });
              if (clamped.clamped) {
                triggerEdgeWarning("Auto-clamped zoom/position so rotated frame never shows black");
              }
              const patch: Partial<{ zoom: number; x: number; y: number; rotation: number }> = {
                rotation: clamped.rotation,
              };
              if (Math.abs(clamped.zoom - session.initialPose.zoom) > 1e-6) {
                patch.zoom = clamped.zoom;
              }
              if (Math.abs(clamped.x - session.initialPose.x) > 1e-5) {
                patch.x = clamped.x;
              }
              if (Math.abs(clamped.y - session.initialPose.y) > 1e-5) {
                patch.y = clamped.y;
              }
              onPreviewAnimation(
                applyDirectViewerPoseAtFrame(
                  session.initialAnim,
                  localFrame,
                  patch,
                  session.initialPose,
                ),
              );
            }}
            onPointerUp={(event) => {
              const session = rotateSessionRef.current;
              if (!session || session.pointerId !== event.pointerId) return;
              rotateSessionRef.current = null;
              setIsRotating(false);
              onDragEnd?.("Rotated shot");
            }}
            onPointerCancel={() => {
              if (!rotateSessionRef.current) return;
              rotateSessionRef.current = null;
              setIsRotating(false);
              onDragEnd?.("Rotated shot");
            }}
          >
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
              <path
                d="M9.5 4.2A4 4 0 1 0 10 6.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <path
                d="M9.8 1.9v2.5H7.3"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          {(isRotating || Math.abs(currentClampedPose.rotation) > 0.05) && (
            <span className="cin-rotation-readout" data-testid="viewer-rotation-readout">
              {currentClampedPose.rotation.toFixed(1)}°
            </span>
          )}
        </div>
      )}

      {/* Ken Burns START / END 16:9 interactive box layer */}
      {showKenBurnsBoxes && (
        <div
          className={`cin-ken-burns-layer ${kenBurnsDrawStep ? "is-drawing" : "is-adjusting"}`}
          data-testid="ken-burns-layer"
          onPointerDown={(event) => {
            if (!kenBurnsDrawStep || event.button !== 0) return;
            const target = event.target as HTMLElement | null;
            if (target?.closest(".cin-kb-banner-actions, button")) return;
            event.stopPropagation();
            const rect = event.currentTarget.getBoundingClientRect();
            if (rect.width <= 0 || rect.height <= 0) return;
            const ax = clamp01((event.clientX - rect.left) / rect.width);
            const ay = clamp01((event.clientY - rect.top) / rect.height);
            event.currentTarget.setPointerCapture(event.pointerId);
            const initial = clampKenBurnsBox({ x: ax, y: ay, width: 0.25 }).box;
            setLiveDrawBox(initial);
            kbSessionRef.current = {
              pointerId: event.pointerId,
              mode: "draw",
              which: kenBurnsDrawStep,
              rectLeft: rect.left,
              rectTop: rect.top,
              rectWidth: rect.width,
              rectHeight: rect.height,
              anchorX: ax,
              anchorY: ay,
              initialBox: initial,
              otherBox:
                kenBurnsDrawStep === "end" && kenBurnsDraftStart
                  ? kenBurnsDraftStart
                  : storedKenBurns?.end ?? { x: 0.1, y: 0.1, width: 0.8 },
            };
          }}
          onPointerMove={(event) => {
            const session = kbSessionRef.current;
            if (!session || session.pointerId !== event.pointerId) return;
            const px = (event.clientX - session.rectLeft) / session.rectWidth;
            const py = (event.clientY - session.rectTop) / session.rectHeight;

            if (session.mode === "draw") {
              const drawn = kenBurnsBoxFromDrag(session.anchorX, session.anchorY, px, py);
              if (drawn.clamped) {
                triggerEdgeWarning("Ken Burns 16:9 box clamped to picture edge");
              }
              session.lastBox = drawn.box;
              setLiveDrawBox(drawn.box);
              return;
            }

            if (session.mode === "move") {
              const dx = px - session.anchorX;
              const dy = py - session.anchorY;
              const moved = clampKenBurnsBox({
                x: session.initialBox.x + dx,
                y: session.initialBox.y + dy,
                width: session.initialBox.width,
              });
              if (moved.clamped) {
                triggerEdgeWarning("Ken Burns 16:9 box clamped to picture edge");
              }
              const nextStart = session.which === "start" ? moved.box : session.otherBox;
              const nextEnd = session.which === "end" ? moved.box : session.otherBox;
              const applied = applyKenBurnsBoxes(
                frame.beat.animation,
                nextStart,
                nextEnd,
                resolvedClipDuration,
              );
              onPreviewAnimation?.(applied.animation);
              return;
            }

            if (session.mode === "resize") {
              const resized = kenBurnsBoxFromDrag(session.anchorX, session.anchorY, px, py);
              if (resized.clamped) {
                triggerEdgeWarning("Ken Burns 16:9 box clamped to picture edge");
              }
              const nextStart = session.which === "start" ? resized.box : session.otherBox;
              const nextEnd = session.which === "end" ? resized.box : session.otherBox;
              const applied = applyKenBurnsBoxes(
                frame.beat.animation,
                nextStart,
                nextEnd,
                resolvedClipDuration,
              );
              onPreviewAnimation?.(applied.animation);
            }
          }}
          onPointerUp={(event) => {
            const session = kbSessionRef.current;
            if (!session || session.pointerId !== event.pointerId) return;
            kbSessionRef.current = null;
            if (session.mode === "draw") {
              const finalBox = session.lastBox ?? liveDrawBox ?? session.initialBox;
              setLiveDrawBox(null);
              onCompleteKenBurnsDraw?.(session.which, finalBox);
            } else {
              onDragEnd?.(`Adjusted Ken Burns ${session.which.toUpperCase()} box`);
            }
          }}
          onPointerCancel={() => {
            const session = kbSessionRef.current;
            kbSessionRef.current = null;
            setLiveDrawBox(null);
            if (session && session.mode !== "draw") {
              onDragEnd?.(`Adjusted Ken Burns ${session.which.toUpperCase()} box`);
            }
          }}
        >
          <div className="cin-kb-banner" data-testid="ken-burns-banner">
            <span>
              {kenBurnsDrawStep === "start"
                ? "KEN BURNS · Drag on picture to draw START (16:9)"
                : kenBurnsDrawStep === "end"
                  ? "KEN BURNS · Drag on picture to draw END (16:9)"
                  : "KEN BURNS · Drag START / END boxes or corners · Press Space to play"}
            </span>
            <div className="cin-kb-banner-actions">
              {!kenBurnsDrawStep && onStartKenBurnsRedraw && (
                <button
                  type="button"
                  data-testid="ken-burns-redraw-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onStartKenBurnsRedraw();
                  }}
                >
                  Redraw
                </button>
              )}
              {!kenBurnsDrawStep && onClearKenBurns && (
                <button
                  type="button"
                  data-testid="ken-burns-clear-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onClearKenBurns();
                  }}
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {(() => {
            const dispStart =
              kenBurnsDrawStep === "start"
                ? liveDrawBox
                : kenBurnsDrawStep === "end"
                  ? kenBurnsDraftStart
                  : storedKenBurns?.start ?? null;
            const dispEnd =
              kenBurnsDrawStep === "end"
                ? liveDrawBox
                : kenBurnsDrawStep === "start"
                  ? null
                  : storedKenBurns?.end ?? null;
            const nowBox =
              !kenBurnsDrawStep && storedKenBurns
                ? poseToKenBurnsBox(currentClampedPose)
                : null;

            const startInteractiveMove = (
              which: "start" | "end",
              box: KenBurnsBox,
              other: KenBurnsBox,
              e: React.PointerEvent<HTMLElement>,
            ) => {
              if (kenBurnsDrawStep || e.button !== 0) return;
              e.stopPropagation();
              const layerEl = e.currentTarget.closest(".cin-ken-burns-layer") as HTMLElement | null;
              if (!layerEl) return;
              const rect = layerEl.getBoundingClientRect();
              layerEl.setPointerCapture(e.pointerId);
              onDragStart?.();
              kbSessionRef.current = {
                pointerId: e.pointerId,
                mode: "move",
                which,
                rectLeft: rect.left,
                rectTop: rect.top,
                rectWidth: rect.width,
                rectHeight: rect.height,
                anchorX: (e.clientX - rect.left) / rect.width,
                anchorY: (e.clientY - rect.top) / rect.height,
                initialBox: { ...box },
                otherBox: { ...other },
              };
            };

            const startInteractiveResize = (
              which: "start" | "end",
              corner: KBCorner,
              box: KenBurnsBox,
              other: KenBurnsBox,
              e: React.PointerEvent<HTMLElement>,
            ) => {
              if (kenBurnsDrawStep || e.button !== 0) return;
              e.stopPropagation();
              const layerEl = e.currentTarget.closest(".cin-ken-burns-layer") as HTMLElement | null;
              if (!layerEl) return;
              const rect = layerEl.getBoundingClientRect();
              layerEl.setPointerCapture(e.pointerId);
              onDragStart?.();
              const oppX = corner === "nw" || corner === "sw" ? box.x + box.width : box.x;
              const oppY = corner === "nw" || corner === "ne" ? box.y + box.width : box.y;
              kbSessionRef.current = {
                pointerId: e.pointerId,
                mode: "resize",
                which,
                corner,
                rectLeft: rect.left,
                rectTop: rect.top,
                rectWidth: rect.width,
                rectHeight: rect.height,
                anchorX: oppX,
                anchorY: oppY,
                initialBox: { ...box },
                otherBox: { ...other },
              };
            };

            return (
              <>
                {dispStart && dispEnd && (
                  <svg
                    className="cin-kb-vector-overlay"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <defs>
                      <marker
                        id="kb-arrow-head"
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="5"
                        markerHeight="5"
                        orient="auto-start-reverse"
                      >
                        <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#f5a623" />
                      </marker>
                    </defs>
                    <line
                      x1={(dispStart.x + dispStart.width / 2) * 100}
                      y1={(dispStart.y + dispStart.width / 2) * 100}
                      x2={(dispEnd.x + dispEnd.width / 2) * 100}
                      y2={(dispEnd.y + dispEnd.width / 2) * 100}
                      stroke="#f5a623"
                      strokeWidth="0.45"
                      strokeDasharray="1.4 1"
                      markerEnd="url(#kb-arrow-head)"
                    />
                  </svg>
                )}

                {nowBox && (
                  <div
                    className="cin-kb-box is-now"
                    data-testid="ken-burns-now-box"
                    style={{
                      left: `${nowBox.x * 100}%`,
                      top: `${nowBox.y * 100}%`,
                      width: `${nowBox.width * 100}%`,
                      height: `${nowBox.width * 100}%`,
                    }}
                  />
                )}

                {dispStart && (
                  <div
                    className="cin-kb-box is-start"
                    data-testid="ken-burns-start-box"
                    style={{
                      left: `${dispStart.x * 100}%`,
                      top: `${dispStart.y * 100}%`,
                      width: `${dispStart.width * 100}%`,
                      height: `${dispStart.width * 100}%`,
                    }}
                    onPointerDown={(e) =>
                      dispEnd && startInteractiveMove("start", dispStart, dispEnd, e)
                    }
                  >
                    <span className="cin-kb-tag">START · {(1 / dispStart.width).toFixed(2)}×</span>
                    {!kenBurnsDrawStep &&
                      dispEnd &&
                      (["nw", "ne", "sw", "se"] as const).map((corner) => (
                        <i
                          key={corner}
                          className={`cin-kb-handle is-${corner}`}
                          data-testid={`ken-burns-start-${corner}`}
                          onPointerDown={(e) =>
                            startInteractiveResize("start", corner, dispStart, dispEnd, e)
                          }
                        />
                      ))}
                  </div>
                )}

                {dispEnd && (
                  <div
                    className="cin-kb-box is-end"
                    data-testid="ken-burns-end-box"
                    style={{
                      left: `${dispEnd.x * 100}%`,
                      top: `${dispEnd.y * 100}%`,
                      width: `${dispEnd.width * 100}%`,
                      height: `${dispEnd.width * 100}%`,
                    }}
                    onPointerDown={(e) =>
                      dispStart && startInteractiveMove("end", dispEnd, dispStart, e)
                    }
                  >
                    <span className="cin-kb-tag">END · {(1 / dispEnd.width).toFixed(2)}×</span>
                    {!kenBurnsDrawStep &&
                      dispStart &&
                      (["nw", "ne", "sw", "se"] as const).map((corner) => (
                        <i
                          key={corner}
                          className={`cin-kb-handle is-${corner}`}
                          data-testid={`ken-burns-end-${corner}`}
                          onPointerDown={(e) =>
                            startInteractiveResize("end", corner, dispEnd, dispStart, e)
                          }
                        />
                      ))}
                  </div>
                )}
              </>
            );
          })()}
        </div>
      )}

      {/* Edge-clamp warning banner (shown instead of letting black show past picture edge) */}
      {showEdgeBanner && (
        <div
          className="cin-edge-warning"
          data-testid="viewer-edge-warning"
          role="status"
          aria-live="polite"
        >
          {edgeWarningMsg || "Picture edge reached — clamped to avoid black border"}
        </div>
      )}

      {hasScopeLetterbox && (
        <>
          <div className="cin-letterbox cin-letterbox-top" />
          <div className="cin-letterbox cin-letterbox-bottom" />
        </>
      )}
      {isAcademy && (
        <>
          <div className="cin-pillarbox cin-pillarbox-left" data-testid="viewer-pillarbox-left" />
          <div className="cin-pillarbox cin-pillarbox-right" data-testid="viewer-pillarbox-right" />
        </>
      )}
      {!renderMode && compareActive && (
        <div
          className="cin-compare-badge"
          data-testid="viewer-compare-badge"
          style={{ transition: "none", animation: "none" }}
        >
        {compareBadgeText}
        </div>
      )}
      {showMark && (
        <div className="cin-mark" data-testid="viewer-mark-overlay">
          SC {frame.mark} <span>·</span> BEAT {frame.number}
          {transition && (
            <>
              {" "}
              <span>·</span> {transition.kind.toUpperCase()} {Math.round(p * 100)}%
            </>
          )}
        </div>
      )}
      {showTimecodeOverlay && (
        <div className="cin-timecode-overlay" data-testid="viewer-timecode-overlay">
          <strong>{formatTimecode(playheadFrame)}</strong>
          <span>
            +{localFrame}f{totalFrames > 0 ? ` / ${formatTimecode(totalFrames)}` : ""}
          </span>
        </div>
      )}
      {overlayActive && !renderMode && (
        <div className="cin-overlay-active-badge" data-testid="viewer-overlay-badge">
          V2 FILL
        </div>
      )}

      {/* Top-left Ken Burns & Instant Cut-Compare controls */}
      {!renderMode && !isFullscreen && (onToggleKenBurns || onToggleCompare || onChangeCompareTarget) && (
        <div
          className="cin-kb-trigger-wrap"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          {onToggleKenBurns && (
            <button
              type="button"
              className={`cin-corner-btn ${showKenBurnsBoxes || kenBurnsDrawStep ? "is-active" : ""}`}
              data-testid="viewer-ken-burns-btn"
              disabled={!hasEditablePicture}
              aria-pressed={showKenBurnsBoxes || Boolean(kenBurnsDrawStep)}
              title="Draw or edit 16:9 START and END Ken Burns boxes on this clip"
              onClick={onToggleKenBurns}
            >
              Ken Burns
            </button>
          )}
          {onToggleDrive && (
            <button
              type="button"
              className={`cin-corner-btn ${driveArmed ? "is-active is-driving" : ""}`}
              data-testid="viewer-drive-btn"
              disabled={!hasEditablePicture}
              aria-pressed={driveArmed}
              title={
                driveArmed
                  ? "Driving: drag to move the camera, Alt-drag to roll it, the wheel to push in. Press play and it is recorded; stop and it is written to the shot."
                  : "Drive the camera by hand while the film plays"
              }
              onClick={onToggleDrive}
            >
              {driveArmed ? (driveLive ? "● Driving" : "● Drive: on") : "Drive"}
            </button>
          )}
          {onToggleCompare && (
            <button
              type="button"
              className={`cin-corner-btn ${compareActive ? "is-active" : ""}`}
              data-testid="viewer-compare-btn"
              aria-pressed={compareActive}
              title="Toggle or hold backslash (\) to compare current frame against reference cut"
              onClick={onToggleCompare}
            >
              Compare (\)
            </button>
          )}
          {onChangeCompareTarget && (
            <select
              className="cin-corner-select"
              data-testid="viewer-compare-target"
              value={compareTargetId}
              aria-label="Compare reference cut"
              title="Choose which cut Compare (\) previews"
              onChange={(e) => onChangeCompareTarget(e.target.value)}
            >
              <option value="neo-noir">vs Neo-Noir</option>
              <option value="creative">vs Creative</option>
              <option value="noir-1940s">vs 1940s B&amp;W</option>
              <option value="noir-1950s">vs 1950s B&amp;W</option>
              <option value="uncut">vs Uncut</option>
            </select>
          )}
        </div>
      )}

      {/* Viewer corner overlay toggles & Full Screen control */}
      {!renderMode &&
        (onToggleSafeGuides ||
          onToggleOnionSkin ||
          onToggleTimecodeOverlay ||
          onToggleMarkOverlay ||
          onToggleFullscreen) && (
        <div
          className="cin-corner-toggles"
          data-testid="viewer-corner-toggles"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          {onToggleSafeGuides && (
            <button
              type="button"
              className={`cin-corner-btn ${showSafeGuides ? "is-active" : ""}`}
              data-testid="viewer-toggle-safe"
              aria-pressed={showSafeGuides}
              title="Toggle action-safe (90%) and title-safe (80%) guides"
              onClick={onToggleSafeGuides}
            >
              Safe
            </button>
          )}
          {onToggleOnionSkin && (
            <button
              type="button"
              className={`cin-corner-btn ${showOnionSkin ? "is-active" : ""}`}
              data-testid="viewer-toggle-onion"
              aria-pressed={showOnionSkin}
              title="Toggle onion skin (previous and next clips' pictures at 30%)"
              onClick={onToggleOnionSkin}
            >
              Onion
            </button>
          )}
          {onToggleTimecodeOverlay && (
            <button
              type="button"
              className={`cin-corner-btn ${showTimecodeOverlay ? "is-active" : ""}`}
              data-testid="viewer-toggle-tc"
              aria-pressed={showTimecodeOverlay}
              title="Toggle timecode overlay"
              onClick={onToggleTimecodeOverlay}
            >
              TC
            </button>
          )}
          {onToggleMarkOverlay && (
            <button
              type="button"
              className={`cin-corner-btn ${showMark ? "is-active" : ""}`}
              data-testid="viewer-toggle-mark"
              aria-pressed={showMark}
              title="Toggle scene and beat overlay"
              onClick={onToggleMarkOverlay}
            >
              SC
            </button>
          )}
          {onToggleFullscreen && (
            <button
              type="button"
              className={`cin-corner-btn ${isFullscreen ? "is-active" : ""}`}
              data-testid="viewer-fullscreen-btn"
              aria-pressed={isFullscreen}
              title={isFullscreen ? "Exit full screen (F or Esc)" : "Play in full screen (F)"}
              onClick={onToggleFullscreen}
            >
              {isFullscreen ? "Exit FS" : "Full (F)"}
            </button>
          )}
        </div>
      )}

      {(() => {
        const tc = (frame.beat as Record<string, any>).titleCard as
          | {
              kicker?: string;
              title?: string;
              subtitle?: string;
              align?: "center" | "lower-left";
              monochrome?: boolean;
            }
          | undefined;
        if (!tc || (!tc.title && !tc.kicker && !tc.subtitle)) return null;
        const dur = Math.max(12, clipDurationFrames ?? clipFrames(frame));
        const fadeFrames = Math.min(18, Math.max(6, Math.floor(dur * 0.16)));
        const inOp = Math.min(1, (localFrame + 1) / fadeFrames);
        const outOp = Math.min(1, Math.max(0, dur - localFrame) / fadeFrames);
        const cardOpacity = Math.max(0, Math.min(1, Math.min(inOp, outOp)));
        const isMonoGrade =
          cinematic.colorGrade === "noir-1950s" ||
          cinematic.colorGrade === "noir-1940s";
        return (
          <div
            className={`cin-title-card ${tc.align === "lower-left" ? "is-lower-left" : "is-center"} ${tc.monochrome || isMonoGrade ? "is-monochrome" : ""} ${isAcademy ? "has-academy" : ""}`}
            data-testid="viewer-title-card"
            style={{
              opacity: Number(cardOpacity.toFixed(4)),
              transition: "none",
              animation: "none",
            }}
          >
            {tc.kicker && <span className="cin-title-card-kicker">{tc.kicker}</span>}
            {tc.title && <strong className="cin-title-card-main">{tc.title}</strong>}
            {tc.subtitle && <em className="cin-title-card-sub">{tc.subtitle}</em>}
          </div>
        );
      })()}

      {showCaption && wrappedCaptionText && (
        <div
          className={[
            "cin-caption",
            style.position === "top" ? "pos-top" : "pos-bottom",
            hasScopeLetterbox ? "has-letterbox" : "",
            isAcademy ? "has-academy" : "",
            `size-${style.size.toLowerCase()}`,
            style.backgroundBox ? "has-box" : "no-box",
            cinematic.colorGrade === "noir-1950s" ||
            cinematic.colorGrade === "noir-1940s"
              ? "is-monochrome"
              : "",
          ]
            .filter(Boolean)
            .join(" ")}
          data-testid="viewer-caption"
          data-position={style.position}
          data-size={style.size}
          data-box={style.backgroundBox ? "on" : "off"}
          data-speaker={style.showSpeaker ? "on" : "off"}
          data-italic-narration={style.italicNarration ? "on" : "off"}
        >
          {style.showSpeaker && captionSpeaker && <span>{captionSpeaker}</span>}
          <p className={style.italicNarration && isNarration ? "is-italic" : undefined}>
            {wrappedCaptionText}
          </p>
        </div>
      )}
      {!renderMode && frame.carried && (
        <div className="cin-carried-mark">
          {frame.pictureSource === "scene" ? "SCENE PLATE" : "CARRIED PICTURE"}
        </div>
      )}
      {!renderMode && (
        <div className="cin-preview-crosshair" aria-hidden>
          <i />
          <b />
        </div>
      )}
      {!renderMode && pointMarkers && pointMarkers.length > 0 && (
        <div className="cin-point-markers" data-testid="cin-point-markers" aria-hidden="true">
          {pointMarkers.map((marker, index) => (
            <div
              key={`${marker.kind}-${index}`}
              className={`cin-point-marker is-${marker.kind} ${marker.selected ? "is-selected" : ""} ${
                // A flare that follows a light sits right on it: that second label goes above its ring, not on the first.
                pointMarkers.slice(0, index).some((other) => Math.abs(other.x - marker.x) < 7 && Math.abs(other.y - marker.y) < 7)
                  ? "label-above"
                  : ""
              }`}
              data-testid={`cin-point-marker-${index}`}
              style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
            >
              <span>{marker.label}</span>
            </div>
          ))}
        </div>
      )}
      {isPlacingPoint && (
        <div className="cin-placing-hint" data-testid="cin-placing-hint" aria-hidden="true">
          Click or drag to place {placingPoint?.label} · Esc to stop
        </div>
      )}
    </div>
  );
}

function ShotLayer({
  frame,
  seedId,
  localFrame,
  shotDurationFrames,
  presetFrame,
  carriedStartPose,
  imageSrc,
  imagePosition,
  resolveMedia,
  playRate = 0,
  clockFrame,
  liveClockSec,
  holdAheadSec,
  lightCopies = false,
  videoLevel = 1,
  renderMode = false,
  soundOn,
  plateTestId,
  forceUncropped = false,
  showDepthMaps = true,
  showDepthMapOverlay = false,
  showCutouts = true,
  mutedCutoutLayers,
  driveOffset,
}: {
  frame: Keyframe;
  seedId: string;
  localFrame: number;
  shotDurationFrames?: number;
  presetFrame: number;
  carriedStartPose?: Partial<EvaluatedPose>;
  imageSrc?: string;
  imagePosition?: string;
  resolveMedia: (value: string | undefined) => string | undefined;
  /** > 0: the transport plays forward at this speed, and a video plays by itself. 0: every frame is a jump. */
  playRate?: number;
  /** The film's frame the screen is drawn for, and the song's clock now: a playing clip aims at the song. */
  clockFrame?: number;
  liveClockSec?: () => number | undefined;
  /** The next shot waiting for its cut: its clip is held this far past its frame, where it will start (core/clipSync). */
  holdAheadSec?: number;
  /** Play the editor's light copy of a clip and show its first-frame still while it loads (never on the render page). */
  lightCopies?: boolean;
  /** Video track mix level [0, 1] (0 when muted or another track is soloed). */
  videoLevel?: number;
  renderMode?: boolean;
  soundOn: boolean;
  plateTestId: string;
  forceUncropped?: boolean;
  showDepthMaps?: boolean;
  showDepthMapOverlay?: boolean;
  showCutouts?: boolean;
  mutedCutoutLayers?: ReadonlySet<number>;
  /** Where the hand has the camera right now, while it is being driven. */
  driveOffset?: DriveOffset;
}) {
  const cinematic = (effectiveFrameCinematic(frame) || {}) as Record<string, any>;
  const anim = frame.beat.animation;
  const speedRamp = typeof cinematic.speedRamp === "string" ? cinematic.speedRamp : undefined;
  const remappedLocalFrame = remapLocalFrameWithSpeedRamp(localFrame, shotDurationFrames, speedRamp);
  const rawPose = evaluate(frame, remappedLocalFrame, carriedStartPose);
  // Armed, the viewer shows where the hand has the camera: the keys are not written until the take is over.
  const clampedPose = driveOffset
    ? { ...sampleDrive(rawPose, driveOffset), clamped: false }
    : clampPoseToPictureEdges(rawPose);
  const timeSec = presetFrame / FPS;
  const particleSeed = seedId || frame.id;
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const picture = frame.picture || "";
  const isGradient = picture.startsWith("gradient:");
  const videoValue = picture.startsWith("video:") ? picture.slice(6) : "";
  const clipSrc = videoValue ? resolveMedia(videoValue) : undefined;
  const videoAudioEnabled = Boolean(frame.beat.videoAudioEnabled);
  const rawVideoAudioVolume = Number(frame.beat.videoAudioVolume);
  const videoAudioVolume = clamp01(Number.isFinite(rawVideoAudioVolume) ? rawVideoAudioVolume : 1);
  const effectiveVideoVolume = clamp01(videoAudioVolume * clamp01(videoLevel));
  useVideoCopies(); // re-render when the light copies arrive
  // While editing, muted clips play the light copy (960 px, keyframe every half second, NO audio track `-an`).
  // Clips with `videoAudioEnabled` play the original `clipSrc` so their built-in audio track is actually heard!
  const videoSrc = clipSrc && lightCopies && !videoAudioEnabled ? proxyFor(clipSrc) : clipSrc;
  const videoPoster = clipSrc && lightCopies ? posterFor(clipSrc) : undefined;
  const plateUrl = isGradient ? picture : imageSrc || storyboardGradient(picture);
  // A speed ramp bends the clip's clock, so it is stepped frame by frame even while playing.
  const nativeRate = playRate > 0 && !speedRamp ? playRate : 0;
  const wantVideoAudio = Boolean(
    videoAudioEnabled && soundOn && !renderMode && effectiveVideoVolume > 0 && nativeRate > 0,
  );
  const lastJumpAtRef = useRef(0);
  // A start under way, until the clip is seen running (to learn how long that kind of start takes).
  const startRef = useRef<{ kind: ClipStartKind; atSec: number; songSec: number } | null>(null);
  // Since when a paused clip has waited for the song to be heard at it.
  const waitSinceRef = useRef<number | null>(null);
  // Read inside the steering effect, which already runs at every new frame: not dependencies of it.
  const clockRef = useRef({ clockFrame, liveClockSec });
  clockRef.current = { clockFrame, liveClockSec };

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !videoSrc) return;
    vid.muted = !wantVideoAudio;
    vid.volume = effectiveVideoVolume;
    // A shot that outlasts its clip holds the clip's last frame, never jumps back to its first: the preview and the
    // export (which renders through this) show the same picture. Half a film frame short of the end lands inside the
    // last frame at any frame rate a take comes in.
    const targetSec = Math.max(0, remappedLocalFrame / FPS);
    const lastSec = () => (Number.isFinite(vid.duration) && vid.duration > 0 ? Math.max(0, vid.duration - 0.5 / FPS) : Infinity);

    if (nativeRate > 0) {
      // Playing: the clip plays by itself and is only steered. Jumping to every frame (what this did before) made the
      // browser seek 24 times a second, and a clip with few keyframes never kept up.
      const end = lastSec();
      // Aim at the song as heard now: it has run on since the frame the screen is drawn for began, and the speakers
      // play it a little later than the clock says (core/clipSync).
      const { clockFrame: drawnFrame, liveClockSec: readClock } = clockRef.current;
      const playSecNow = () => targetSec + clockOffsetSec(readClock?.(), drawnFrame, FPS);
      const playSec = playSecNow();
      if (playSec >= end) {
        if (!vid.paused) vid.pause();
        if (Number.isFinite(end) && !vid.seeking && Math.abs(vid.currentTime - end) > 0.5 / FPS) vid.currentTime = end;
        return;
      }
      const drift = vid.currentTime - playSec;
      const now = performance.now();
      if (vid.paused) {
        const begin = () => {
          waitSinceRef.current = null;
          const songSec = playSecNow();
          // A clip takes a moment to start once asked: start it that far ahead, so it comes in level with the song.
          // One that is ready close by (the next clip, held at its cut) starts where it stands: a seek would hold the
          // picture.
          const start = planClipStart({
            songSec,
            currentSec: vid.currentTime,
            ready: vid.readyState >= 3 && !vid.seeking,
            rate: nativeRate,
            endSec: end,
          });
          if (start.kind === "seek" && Math.abs(vid.currentTime - start.atSec) > 0.5 / FPS) vid.currentTime = start.atSec;
          vid.playbackRate = nativeRate;
          lastJumpAtRef.current = performance.now();
          startRef.current = { ...start, songSec };
          void vid.play().catch(() => {});
        };
        // Not heard yet: the song is only just starting (the speakers start a moment after the clock). The clip waits
        // on its frame and starts with the sound, not before it. (At a cut it starts at once: a wait there runs into
        // the render of the cut and comes in late; a clip a frame ahead is steered back within half a second.)
        const unheard = () => readClock !== undefined && readClock() === undefined;
        if (!unheard()) {
          begin();
          return;
        }
        if (waitSinceRef.current === null) waitSinceRef.current = now;
        let raf = 0;
        const wait = () => {
          if (!unheard() || performance.now() - (waitSinceRef.current ?? 0) > CLIP_START_WAIT_MAX_MS) begin();
          else raf = requestAnimationFrame(wait);
        };
        raf = requestAnimationFrame(wait);
        return () => cancelAnimationFrame(raf);
      }
      const start = startRef.current;
      if (start && vid.readyState >= 3 && !vid.seeking && vid.currentTime > start.atSec + 0.5 / FPS) {
        // Running now: how far off it came in tells the next start of its kind how far ahead to start.
        learnClipStart(start.kind, start.atSec, start.songSec, drift, nativeRate);
        startRef.current = null;
      }
      if (Math.abs(drift) > PLAY_DRIFT_JUMP_SEC && !vid.seeking && now - lastJumpAtRef.current > PLAY_JUMP_COOLDOWN_MS) {
        // Well out of step (a slow load, a stall): one jump, a little ahead to cover the time the jump takes.
        vid.currentTime = Math.min(lastSec(), playSec + PLAY_JUMP_LEAD_SEC * nativeRate);
        lastJumpAtRef.current = now;
        startRef.current = null;
        return;
      }
      // Still getting going: there is no speed to steer yet.
      if (startRef.current) return;
      // A little out of step: lean on the speed rather than jump, which would stall the picture.
      const rate = steeredRate(nativeRate, drift);
      if (Math.abs(vid.playbackRate - rate) > 0.004) vid.playbackRate = rate;
      return;
    }

    // Stopped, scrubbing, shuttling back, and every frame of an export: frame-exact. (The next shot waiting for its
    // cut holds just past its frame, where it will start.)
    startRef.current = null;
    waitSinceRef.current = null;
    if (!vid.paused) vid.pause();
    if (vid.playbackRate !== 1) vid.playbackRate = 1;
    const holdSec = targetSec + (holdAheadSec && holdAheadSec > 0 ? holdAheadSec : 0);
    const seek = () => {
      vid.currentTime = Math.min(holdSec, lastSec());
    };
    seek();
    if (vid.readyState >= 1) return;
    vid.addEventListener("loadedmetadata", seek, { once: true });
    return () => vid.removeEventListener("loadedmetadata", seek);
  }, [remappedLocalFrame, videoSrc, nativeRate, wantVideoAudio, effectiveVideoVolume, holdAheadSec]);

  // Keyframes are the sole camera: Scarlet Reel presets & CSS film-grade animations never run on the plate.
  const effectiveCinematic = useMemo<Record<string, any>>(
    () => ({ ...cinematic, mode: "static" as const, shakeAmount: 0 }),
    [cinematic],
  );
  const plateLayerCinematic = useMemo<Record<string, any>>(
    () => ({ ...effectiveCinematic, filmGrade: false }),
    [effectiveCinematic],
  );
  const ungradedCinematic = useMemo<Record<string, any>>(
    () => ({ ...effectiveCinematic, colorGrade: undefined, filmGrade: false }),
    [effectiveCinematic],
  );
  const layer = useMemo(
    () => cinematicLayer(plateLayerCinematic, plateUrl),
    [plateLayerCinematic, plateUrl],
  );
  const ungradedLayer = useMemo(
    () => cinematicLayer(ungradedCinematic, plateUrl),
    [ungradedCinematic, plateUrl],
  );

  const filteredCutouts = useMemo(
    () => filterActiveCutoutsForPreview(cinematic.depthCutouts, showCutouts, mutedCutoutLayers),
    [cinematic.depthCutouts, showCutouts, mutedCutoutLayers],
  );
  const effectiveDepthMap = showDepthMaps ? cinematic.depthMap : undefined;

  const hasDepth = Boolean(
    !forceUncropped &&
      (effectiveDepthMap ||
        cinematic.vertigoContraZoom ||
        (filteredCutouts && filteredCutouts.length > 0)) &&
      imageSrc &&
      !videoSrc &&
      !isGradient &&
      String(cinematic.mode ?? "pan") !== "dolly",
  );

  // These read the pose the viewer is about to show, not the one the keys alone give: while the camera is being
  // driven the hand is in `clampedPose`, and a shot with no move of its own would otherwise render no transform at
  // all and sit still under the hand.
  const hasRotation =
    Boolean(anim?.rotation?.length) ||
    typeof anim?.values?.rotation === "number" ||
    clampedPose.rotation !== 0;

  const hasCameraMove =
    hasCustomTransform(frame) ||
    hasRotation ||
    clampedPose.zoom !== 1 ||
    clampedPose.x !== 0 ||
    clampedPose.y !== 0;

  // Apply the camera transform ONCE:
  // - Non-depth shots: wrapper carries translate/scale/rotate; plate & missing card stay `transform: none`.
  // - Depth shots: `zoom`/`x`/`y` drive `FrameDepthParallaxLayer` shader (`uZoom`/`uShift`),
  //   wrapper carries `rotation` only, and both plate & `<canvas>` stay `transform: none`.
  let cameraWrapperTransform = "none";
  if (!forceUncropped) {
    if (hasDepth) {
      if (hasRotation) {
        const rotCover = minZoomForRotation(clampedPose.rotation);
        cameraWrapperTransform =
          rotCover > 1.0001
            ? `scale(${Number(rotCover.toFixed(6))}) rotate(${clampedPose.rotation}deg)`
            : `rotate(${clampedPose.rotation}deg)`;
      }
    } else if (hasCameraMove) {
      cameraWrapperTransform = hasRotation
        ? `translate(${clampedPose.x}%, ${clampedPose.y}%) scale(${clampedPose.zoom}) rotate(${clampedPose.rotation}deg)`
        : `translate(${clampedPose.x}%, ${clampedPose.y}%) scale(${clampedPose.zoom})`;
    }
  }

  const plateTransform = "none";

  const basePlateStyle = imagePosition
    ? { ...layer.style, backgroundPosition: imagePosition }
    : layer.style;
  const baseUngradedPlateStyle = imagePosition
    ? { ...ungradedLayer.style, backgroundPosition: imagePosition }
    : ungradedLayer.style;

  const plateStyle: CSSProperties = {
    ...basePlateStyle,
    transform: plateTransform,
    animation: "none",
    transition: "none",
  };
  const ungradedPlateStyle: CSSProperties = {
    ...baseUngradedPlateStyle,
    transform: plateTransform,
    animation: "none",
    transition: "none",
  };

  const clampedOpacity = clamp01(rawPose.opacity);
  const clampedBlur = Math.max(0, rawPose.blur);
  const clampedGradeStrength = clamp01(rawPose.gradeStrength);
  const hasGradeLayerSplit =
    (Boolean(anim?.gradeStrength?.length) || clampedGradeStrength < 1) &&
    Boolean(effectiveCinematic.colorGrade || effectiveCinematic.filmGrade);

  const filterParts: string[] = [];
  if (Boolean(anim?.blur?.length) || clampedBlur > 0) {
    filterParts.push(`blur(${Number(clampedBlur.toFixed(4))}px)`);
  }
  if (Boolean(anim?.exposure?.length) || rawPose.exposure !== 0) {
    const brightness = Number(Math.pow(2, rawPose.exposure).toFixed(6));
    filterParts.push(`brightness(${brightness})`);
  }
  const cameraFilter = filterParts.length > 0 ? filterParts.join(" ") : undefined;
  const cameraOpacity =
    Boolean(anim?.opacity?.length) || clampedOpacity !== 1 ? clampedOpacity : undefined;

  const currentDepthAmount = clamp01(rawPose.depthAmount);
  const authoredDepthAmount =
    typeof cinematic.depthAmount === "number" && Number.isFinite(cinematic.depthAmount)
      ? clamp01(cinematic.depthAmount)
      : 0.4;

  const resolvedCinematic = useMemo(
    () =>
      ({
        ...effectiveCinematic,
        depthAmount: currentDepthAmount,
        depthMap: effectiveDepthMap ? resolveMedia(effectiveDepthMap) : undefined,
        depthPlate: resolveMedia(cinematic.depthPlate),
        depthCutouts: filteredCutouts
          ? filteredCutouts.map((cutout) => ({
              ...cutout,
              image: resolveMedia(cutout.image) || cutout.image,
            }))
          : undefined,
      }) as unknown as CinematicSettings,
    [
      effectiveCinematic,
      currentDepthAmount,
      effectiveDepthMap,
      cinematic.depthPlate,
      filteredCutouts,
      resolveMedia,
    ],
  );

  const gradeClass =
    clampedGradeStrength > 0.001 &&
    effectiveCinematic.colorGrade &&
    effectiveCinematic.colorGrade !== "none"
      ? `cin-grade-${effectiveCinematic.colorGrade}`
      : "";
  const gradedLayerClassName = [
    layer.className,
    gradeClass && !layer.className.includes(gradeClass) ? gradeClass : "",
  ]
    .filter(Boolean)
    .join(" ");
  const hasGradeSplitEffective =
    (Boolean(anim?.gradeStrength?.length) || clampedGradeStrength < 1) &&
    Boolean(effectiveCinematic.colorGrade || effectiveCinematic.filmGrade || cinematic.vignette);

  const particleKind = (frame.beat.particles ?? frame.scene.particles ?? "none") as ParticleKind;
  const particleConfig = frame.beat.particleConfig ?? frame.scene.particleConfig;
  const shotName = pictureLabel(picture, false, "No picture on this keyframe");

  if (frame.beat.gap) {
    return (
      <div
        className="cin-preview-camera cin-preview-gap"
        style={{ background: "#000000", transition: "none", animation: "none" }}
      >
        <div
          className="cin-preview-plate cin-preview-gap-plate"
          style={{
            position: "absolute",
            inset: 0,
            background: "#000000",
            transition: "none",
            animation: "none",
          }}
          data-picture-ref=""
          data-gap="true"
          data-testid={plateTestId}
        />
      </div>
    );
  }

  return (
    <div
      className="cin-preview-camera"
      data-testid={plateTestId === "cinematic-plate" ? "cinematic-camera" : "cinematic-camera-outgoing"}
      style={{
        transform: cameraWrapperTransform,
        opacity: cameraOpacity,
        filter: cameraFilter,
        transition: "none",
        animation: "none",
      }}
    >
      {videoSrc ? (
        <video
          ref={videoRef}
          className={`cin-preview-video ${gradeClass}`.trim()}
          src={videoSrc}
          poster={videoPoster}
          data-clip-src={clipSrc}
          data-video-audio={videoAudioEnabled ? "on" : "off"}
          data-video-volume={effectiveVideoVolume.toFixed(2)}
          style={{
            transform: plateTransform,
            animation: "none",
            transition: "none",
          }}
          muted={!wantVideoAudio}
          playsInline
          preload="auto"
        />
      ) : hasGradeSplitEffective ? (
        <>
          <div
            className={`cin-preview-plate ${ungradedLayer.className}`}
            style={ungradedPlateStyle}
            data-picture-ref={picture}
            data-testid={plateTestId}
          />
          <div
            className={`cin-preview-plate cin-graded-plate ${gradedLayerClassName}`}
            style={{ ...plateStyle, opacity: clampedGradeStrength }}
            data-picture-ref={picture}
            data-testid={`${plateTestId}-graded`}
          />
        </>
      ) : (
        <div
          className={`cin-preview-plate ${gradedLayerClassName}`}
          style={plateStyle}
          data-picture-ref={picture}
          data-testid={plateTestId}
        />
      )}
      {!videoSrc && !isGradient && !imageSrc && (
        <div
          className="cin-preview-missing"
          style={{
            transform: plateTransform,
            animation: "none",
            transition: "none",
          }}
        >
          <div className="cin-storyboard-card">
            {!picture && frame.beat.shotDescription ? (
              <>
                <span className="cin-storyboard-kicker">SCENE {frame.mark} · STORYBOARD</span>
                <strong>{frame.scene.title || frame.mark}</strong>
                <p data-testid="viewer-shot-description">{frame.beat.shotDescription}</p>
                <small>Blank picture · add a still in the clip inspector</small>
              </>
            ) : (
              <>
                <span className="missing-cross">+</span>
                <strong>{shotName}</strong>
                <span>PICTURE NOT LINKED</span>
                <small>{picture || "No picture on this keyframe"}</small>
              </>
            )}
          </div>
        </div>
      )}
      {hasDepth && (
        <FrameDepthParallaxLayer
          cinematic={resolvedCinematic}
          picture={plateUrl || imageSrc || ""}
          zoom={Math.max(1, clampedPose.zoom)}
          x={clampedPose.x}
          y={clampedPose.y}
          depthAmount={currentDepthAmount}
          authoredDepthAmount={authoredDepthAmount}
          gradeClassName={gradeClass}
        />
      )}
      {showDepthMapOverlay && cinematic.depthMap && resolveMedia(cinematic.depthMap) && (
        <img
          className="cin-preview-depth-map-overlay"
          data-testid="viewer-depth-map-overlay"
          src={resolveMedia(cinematic.depthMap)}
          alt=""
        />
      )}
      {showCutouts && cinematic.foregroundImage && (
        <img
          className={`cin-preview-foreground ${gradeClass}`.trim()}
          src={resolveMedia(cinematic.foregroundImage)}
          alt=""
          style={{
            left: `${Number(cinematic.foregroundX ?? 50)}%`,
            top: `${Number(cinematic.foregroundY ?? 50)}%`,
            opacity: Number(cinematic.foregroundOpacity ?? 1),
            mixBlendMode: cinematic.foregroundBlendMode || "normal",
            transform: `translate(-50%, -50%) scale(${Number(cinematic.foregroundScale ?? 1)}) rotate(${Number(cinematic.foregroundRotation ?? 0)}deg)`,
          }}
        />
      )}
      {showCutouts &&
        Array.isArray(cinematic.foregroundExtras) &&
        cinematic.foregroundExtras.map((extra: Record<string, any>, index: number) => (
          <img
            key={`${extra.image}-${index}`}
            className={`cin-preview-foreground ${gradeClass}`.trim()}
            src={resolveMedia(extra.image)}
            alt=""
            style={{
              left: `${Number(extra.x ?? 50)}%`,
              top: `${Number(extra.y ?? 50)}%`,
              opacity: Number(extra.opacity ?? 1),
              mixBlendMode: extra.blendMode || "normal",
              transform: `translate(-50%, -50%) scale(${Number(extra.scale ?? 1)})`,
            }}
          />
        ))}
      {hasGradeLayerSplit || clampedGradeStrength < 1 ? (
        <div
          className="cin-grade-overlays-wrap"
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            opacity: clampedGradeStrength,
          }}
        >
          <FrameCinematicOverlays cinematic={effectiveCinematic} timeSec={timeSec} />
        </div>
      ) : (
        <FrameCinematicOverlays cinematic={effectiveCinematic} timeSec={timeSec} />
      )}
      <FrameLightGlow cinematic={effectiveCinematic} timeSec={timeSec} />
      <FrameLensFlareLayer cinematic={effectiveCinematic} timeSec={timeSec} />
      <FrameParticles
        kind={particleKind}
        seed={particleSeed}
        timeSec={timeSec}
        soundOn={soundOn}
        cinematic={effectiveCinematic}
        ambientAudio={frame.scene.ambientAudio}
        config={particleConfig}
      />
    </div>
  );
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}


