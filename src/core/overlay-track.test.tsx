import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { BrowserAsset } from "../components/AssetBrowser";
import { CinematicPreview } from "../components/CinematicPreview";
import { MediaBin } from "../components/MediaBin";
import { OverlayTrackHeader, OverlayTrackLane } from "../components/OverlayTrack";
import { Timeline } from "../components/Timeline";
import { buildTimelineClips } from "../sequence/animate";
import { setPicture } from "./edits";
import {
  buildKeyframes,
  collectImageReferences,
  collectMediaReferences,
  type ProjectState,
  type StoryLike,
} from "./model";
import {
  addOverlayClip,
  buildActiveVideoAudioClips,
  clampVolume01,
  deleteOverlayClip,
  duplicateOverlayClip,
  findGapRanges,
  fitOverlayClipToGap,
  moveOverlayClip,
  promoteOverlayClipToV1,
  resolveFrameWithOverlay,
  splitOverlayClipAt,
  trimOverlayClipLeft,
  trimOverlayClipRight,
  updateOverlayClip,
} from "./overlayTrack";
import { FPS } from "./timing";

const noop = () => {};

function makeProject(): ProjectState {
  const story: StoryLike = {
    id: "story-test",
    startSceneId: "s1",
    characters: [],
    scenes: [
      {
        id: "s1",
        title: "Scene 1",
        dialogueBeats: [
          {
            id: "b1",
            characterId: "nw_narrator",
            text: "First line",
            silent: true,
            background: "/film/img/shot1.png",
            durationSeconds: 2,
          },
          {
            id: "b2",
            characterId: "nw_narrator",
            text: "Gap line",
            silent: true,
            gap: true,
            durationSeconds: 3,
          },
          {
            id: "b3",
            characterId: "nw_narrator",
            text: "Video line",
            silent: true,
            background: "video:/film/video/shot3.mp4",
            videoAudioEnabled: true,
            videoAudioVolume: 0.65,
            durationSeconds: 2,
          },
        ],
      },
    ],
  };
  return {
    id: "proj-test",
    title: "Overlay Test Film",
    sourceName: "test.json",
    createdAt: 1,
    updatedAt: 1,
    assets: [],
    story,
    originalStory: story,
    missing: [],
    importedMissing: [],
    snapshots: [],
  };
}

describe("V2 Fill overlay track helpers", () => {
  it("detects V1 gaps and resolves overlay playback only during gaps when enabled", () => {
    const project = makeProject();
    const kfs = buildKeyframes(project.story);
    const { clips } = buildTimelineClips(kfs);
    const gaps = findGapRanges(clips);
    expect(gaps).toHaveLength(1);
    expect(gaps[0].startFrame).toBe(clips[1].startFrame);
    expect(gaps[0].endFrame).toBe(clips[1].endFrame);

    const added = addOverlayClip(project, {
      startFrame: gaps[0].startFrame,
      durationFrames: gaps[0].durationFrames,
      picture: "video:/film/video/broll.mp4",
      videoAudioEnabled: true,
      videoAudioVolume: 0.5,
      inFrame: 12,
    });
    const overlays = added.project.story.overlayClips ?? [];
    expect(overlays).toHaveLength(1);

    // Inside V1 shot (not a gap) -> stays on V1
    const onShot = resolveFrameWithOverlay(kfs[0], 5, clips[0].durationFrames, 5, overlays, true);
    expect(onShot.overlayClip).toBeUndefined();
    expect(onShot.frame.picture).toBe("/film/img/shot1.png");

    // Inside V1 gap with V2 enabled -> switches to V2 clip and preserves beat text/caption
    const gapFrame = gaps[0].startFrame + 10;
    const onGap = resolveFrameWithOverlay(
      kfs[1],
      10,
      clips[1].durationFrames,
      gapFrame,
      overlays,
      true,
    );
    expect(onGap.overlayClip?.id).toBe(added.clip.id);
    expect(onGap.frame.picture).toBe("video:/film/video/broll.mp4");
    expect(Boolean(onGap.frame.beat.gap)).toBe(false);
    expect(onGap.frame.beat.text).toBe("Gap line");
    expect(onGap.localFrame).toBe(10 + 12);
    expect(onGap.frame.beat.videoAudioEnabled).toBe(true);
    expect(onGap.frame.beat.videoAudioVolume).toBe(0.5);

    // Inside V1 gap with V2 disabled -> stays on V1 gap
    const disabled = resolveFrameWithOverlay(
      kfs[1],
      10,
      clips[1].durationFrames,
      gapFrame,
      overlays,
      false,
    );
    expect(disabled.overlayClip).toBeUndefined();
    expect(Boolean(disabled.frame.beat.gap)).toBe(true);
  });

  it("supports move, trim, split, duplicate, fitToGap, promoteToV1, and delete immutably", () => {
    const project = makeProject();
    const kfs = buildKeyframes(project.story);
    const { clips } = buildTimelineClips(kfs);
    const gap = findGapRanges(clips)[0];

    const { project: p1, clip } = addOverlayClip(project, {
      startFrame: gap.startFrame + 5,
      durationFrames: 20,
      picture: "/film/img/fill.png",
    });

    const moved = moveOverlayClip(p1, clip.id, gap.startFrame + 10);
    expect(moved.story.overlayClips?.[0].startFrame).toBe(gap.startFrame + 10);

    const trimmedR = trimOverlayClipRight(moved, clip.id, gap.startFrame + 40);
    expect(trimmedR.story.overlayClips?.[0].durationFrames).toBe(30);

    const trimmedL = trimOverlayClipLeft(trimmedR, clip.id, gap.startFrame + 15);
    expect(trimmedL.story.overlayClips?.[0].startFrame).toBe(gap.startFrame + 15);
    expect(trimmedL.story.overlayClips?.[0].durationFrames).toBe(25);

    const split = splitOverlayClipAt(trimmedL, clip.id, gap.startFrame + 25);
    expect(split?.project.story.overlayClips).toHaveLength(2);

    const dup = duplicateOverlayClip(split!.project, clip.id);
    expect(dup?.project.story.overlayClips).toHaveLength(3);

    const fitted = fitOverlayClipToGap(p1, clip.id, clips);
    expect(fitted.story.overlayClips?.[0].startFrame).toBe(gap.startFrame);
    expect(fitted.story.overlayClips?.[0].durationFrames).toBe(gap.durationFrames);

    const promoted = promoteOverlayClipToV1(fitted, clip.id, clips);
    expect(promoted.targetFrameId).toBe(kfs[1].id);
    expect(promoted.project.story.overlayClips ?? []).toHaveLength(0);
    const promotedKfs = buildKeyframes(promoted.project.story);
    expect(promotedKfs[1].picture).toBe("/film/img/fill.png");
    expect(Boolean(promotedKfs[1].beat.gap)).toBe(false);

    const updated = updateOverlayClip(p1, clip.id, { videoAudioVolume: 1.7 });
    expect(clampVolume01(updated.story.overlayClips?.[0].videoAudioVolume)).toBe(1);

    const deleted = deleteOverlayClip(p1, clip.id);
    expect(deleted.story.overlayClips ?? []).toHaveLength(0);
  });

  it("collects overlay media references alongside story references", () => {
    const base = makeProject();
    const { project: p1 } = addOverlayClip(base, {
      startFrame: 48,
      durationFrames: 24,
      picture: "video:/film/video/filler.mp4",
    });
    const { project } = addOverlayClip(p1, {
      startFrame: 72,
      durationFrames: 24,
      picture: "/film/img/filler-still.png",
    });
    const allRefs = collectMediaReferences(project.story, []);
    const imgRefs = collectImageReferences(project.story);
    expect(allRefs).toContain("/film/video/filler.mp4");
    expect(allRefs).toContain("/film/img/filler-still.png");
    expect(imgRefs).toContain("/film/img/filler-still.png");
  });
});

describe("Video audio opt-in and volume mixing", () => {
  it("builds active video audio clips for V1 and gap-filling V2 segments", () => {
    const project = makeProject();
    const kfs = buildKeyframes(project.story);
    const { clips } = buildTimelineClips(kfs);
    const gap = findGapRanges(clips)[0];
    const { project: withOv } = addOverlayClip(project, {
      startFrame: gap.startFrame,
      durationFrames: gap.durationFrames,
      picture: "video:/film/video/gap-sound.mp4",
      videoAudioEnabled: true,
      videoAudioVolume: 0.4,
      inFrame: 12,
    });
    const overlays = withOv.story.overlayClips ?? [];

    const active = buildActiveVideoAudioClips(clips, overlays, true, FPS);
    expect(active).toHaveLength(2);
    expect(active[0].src).toBe("/film/video/gap-sound.mp4");
    expect(active[0].gain).toBeCloseTo(0.4, 4);
    expect(active[0].inMs).toBeCloseTo((12 / FPS) * 1000, 1);
    expect(active[1].src).toBe("/film/video/shot3.mp4");
    expect(active[1].gain).toBeCloseTo(0.65, 4);

    // When V2 Fill is disabled, only the enabled V1 video shot stays in the mix
    const withoutV2 = buildActiveVideoAudioClips(clips, overlays, false, FPS);
    expect(withoutV2).toHaveLength(1);
    expect(withoutV2[0].src).toBe("/film/video/shot3.mp4");
  });

  it("renders CinematicPreview with unmuted video volume and original src when videoAudioEnabled is true", () => {
    const project = makeProject();
    const kfs = buildKeyframes(project.story);
    const htmlOn = renderToStaticMarkup(
      <CinematicPreview
        frame={kfs[2]}
        videoLevel={0.8}
        overlayActive
        resolveMedia={(v) => v}
        playing={true}
        soundOn={true}
        showCaption={false}
        showMark={false}
      />,
    );
    expect(htmlOn).toContain('data-overlay-active="true"');
    expect(htmlOn).toContain('data-testid="viewer-overlay-badge"');
    expect(htmlOn).toContain('data-video-audio="on"');
    expect(htmlOn).toContain('data-video-volume="0.52"');
    expect(htmlOn).toContain('src="/film/video/shot3.mp4"');

    // Off by default (muted lip-sync behavior)
    const mutedKf = { ...kfs[2], beat: { ...kfs[2].beat, videoAudioEnabled: false } };
    const htmlOff = renderToStaticMarkup(
      <CinematicPreview
        frame={mutedKf}
        videoLevel={0.8}
        resolveMedia={(v) => v}
        playing={true}
        soundOn={true}
        showCaption={false}
        showMark={false}
      />,
    );
    expect(htmlOff).toContain('data-video-audio="off"');
    expect(htmlOff).toContain('muted=""');
  });
});

describe("MediaBin Videos tab & Timeline V2 row rendering", () => {
  it("shows Videos tab separately from Stills", () => {
    const stills: BrowserAsset[] = [
      { id: "i1", ref: "/film/img/a.png", name: "a.png", folder: "film/img", src: "/film/img/a.png", kind: "image" },
    ];
    const videos: BrowserAsset[] = [
      {
        id: "v1",
        ref: "video:/film/video/rain.mp4",
        name: "rain.mp4",
        folder: "film/video",
        mediaSrc: "/film/video/rain.mp4",
        kind: "video",
      },
    ];
    const html = renderToStaticMarkup(
      <MediaBin
        open={true}
        onClose={noop}
        imageAssets={stills}
        videoAssets={videos}
        audioAssets={[]}
        onApplyImageToSelection={noop}
        onApplyVideoToSelection={noop}
        onAddToOverlayAtPlayhead={noop}
        onInsertAudioAtPlayhead={noop}
      />,
    );
    expect(html).toContain('data-testid="media-bin-tab-image"');
    expect(html).toContain('data-testid="media-bin-tab-video"');
    expect(html).toContain("Videos (1)");
    expect(html).toContain('data-testid="media-bin-tab-audio"');
  });

  it("renders V2 Fill header, gap guide band, clip badge, and video-accepting picture input", () => {
    const project = makeProject();
    const kfs = buildKeyframes(project.story);
    const { clips, totalFrames } = buildTimelineClips(kfs);
    const gap = findGapRanges(clips)[0];
    const { project: withOv } = addOverlayClip(project, {
      startFrame: gap.startFrame,
      durationFrames: gap.durationFrames,
      picture: "video:/film/video/rain.mp4",
      videoAudioEnabled: true,
    });
    const overlays = withOv.story.overlayClips ?? [];

    const headerHtml = renderToStaticMarkup(
      <OverlayTrackHeader
        clipCount={overlays.length}
        height={64}
        overlayEnabled={true}
        onToggleOverlayEnabled={noop}
        onToggleLaneVisible={noop}
        onResizeLane={noop}
        onResetLaneHeight={noop}
      />,
    );
    expect(headerHtml).toContain('data-testid="track-header-overlay"');
    expect(headerHtml).toContain("V2 Fill");

    const laneHtml = renderToStaticMarkup(
      <OverlayTrackLane
        clips={clips}
        overlayClips={overlays}
        selectedOverlayClipId={overlays[0].id}
        overlayEnabled={true}
        pxPerFrame={2}
        height={64}
        snapEnabled={true}
        playheadFrame={0}
        minVisibleFrame={0}
        maxVisibleFrame={500}
        resolveMedia={(v) => v}
        rawFrameFromClientX={() => 0}
        onSetSnapGuide={noop}
        onSelectOverlayClip={noop}
        onDragStart={noop}
        onDragEnd={noop}
        onMoveOverlayClipPreview={noop}
        onTrimOverlayClipPreview={noop}
        onOpenOverlayMenu={noop}
      />,
    );
    expect(laneHtml).toContain('data-testid="lane-overlay"');
    expect(laneHtml).toContain(`data-testid="overlay-gap-guide-${gap.startFrame}"`);
    expect(laneHtml).toContain(`data-testid="overlay-clip-${overlays[0].id}"`);

    const timelineHtml = renderToStaticMarkup(
      <Timeline
        clips={clips}
        overlayClips={overlays}
        overlayEnabled={true}
        totalFrames={totalFrames}
        playheadFrame={0}
        selectedFrameId={kfs[0].id}
        selectedFrameIds={[kfs[0].id]}
        snapEnabled={true}
        noteMarkers={[]}
        editingMarkerId={null}
        canSplit={false}
        hasClipboard={false}
        musicDurations={new Map()}
        resolveMedia={(v) => v}
        onToggleSnap={noop}
        onAddNoteMarker={noop}
        onUpdateNoteMarker={noop}
        onDeleteNoteMarker={noop}
        onCloseMarkerEditor={noop}
        onEditMarker={noop}
        onScrub={noop}
        onSetSelection={noop}
        onDragStart={noop}
        onDragEnd={noop}
        onTrimPreview={noop}
        onRollPreview={noop}
        onMoveClips={noop}
        onSetTransition={noop}
        onAnimationPreview={noop}
        onCopy={noop}
        onPaste={noop}
        onSplit={noop}
        onDelete={noop}
        onMoveCue={noop}
        onDropFile={noop}
      />,
    );
    expect(timelineHtml).toContain('data-testid="track-header-overlay"');
    expect(timelineHtml).toContain('data-testid="lane-overlay"');
    expect(timelineHtml).toContain('accept="image/*,video/*"');
    expect(timelineHtml).toContain(`data-testid="clip-video-audio-badge-${kfs[2].id}"`);
  });

  it("replaces a gap shot cleanly when dropping a video via setPicture", () => {
    const project = makeProject();
    const kfs = buildKeyframes(project.story);
    const updated = setPicture(project, kfs[1].id, "video:/film/video/direct.mp4");
    const updatedKfs = buildKeyframes(updated.story);
    expect(updatedKfs[1].picture).toBe("video:/film/video/direct.mp4");
    expect(Boolean(updatedKfs[1].beat.gap)).toBe(false);
  });
});
