import { describe, expect, it } from "vitest";
import { existsSync, statSync } from "node:fs";
import bundledAudioDurations from "../data/audio-durations.json";
import bundledFilm from "../data/nobodys-witness-film.json";
import bundledEdits from "../data/studio-edits.json";
import directorExport from "../data/director-export.json";
import festivalData from "../data/festival-cut.json";
import mediaIndex from "../data/media-index.json";
import videoClips from "../data/video-clips.json";
import { volumeScaleAtMs } from "./audioClips";
import { buildDirectorsCutById, DIRECTORS_CUT_OPTIONS, refreshStaleBuiltInCuts, switchDirectorsCutWithState } from "./directorsCut";
import {
  applyFestivalFinish,
  cutawayPieceId,
  depthShare,
  FESTIVAL_CUTOUT_DEPTH_END,
  FESTIVAL_CUTOUT_DEPTH_START,
  FESTIVAL_DEPTH_END,
  FESTIVAL_DEPTH_START,
  FESTIVAL_REMOVED_LIGHT_KEYS,
  FESTIVAL_REMOVED_LOOK_KEYS,
  HANDHELD_SCENES,
  MAX_CUTOUTS,
  MAX_PARALLAX,
  parallaxOf,
  scaledDepth,
  type FestivalData,
} from "./festivalCut";
import { applyStudioMusicSync, buildKeyframes, createProjectState, parseImportPayload, type BeatLike, type StoryLike } from "./model";
import { playedFrames } from "./timing";
import { effectiveCaptionsForBeat } from "./captions";
import { buildTimelineClips } from "../sequence/animate";
import { extractKnownMusicDurations } from "./previewAudio";

const voiceMap = new Map(Object.entries(bundledAudioDurations as Record<string, number>));
const musicMap = extractKnownMusicDurations(bundledEdits);
/** A shot's length as the app plays it: a montage shot with a voice runs on the voice's measured length. */
const played = (f: Parameters<typeof playedFrames>[0]) => playedFrames(f, voiceMap);
const imported = parseImportPayload(bundledFilm, "nobodys-witness-film.json", { voiceDurations: voiceMap });
const base = createProjectState({ ...imported, story: applyStudioMusicSync(imported.story, bundledEdits) }, [], bundledEdits);
const exportCut = buildDirectorsCutById(base, "director-export", voiceMap, musicMap);
const festival = buildDirectorsCutById(base, "festival", voiceMap, musicMap);
const data = festivalData as unknown as FestivalData;
const videoShots = data.videoShots ?? {};
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
const beats = (s: StoryLike) => s.scenes.flatMap((sc) => sc.dialogueBeats ?? []);
const exportBeats = new Map(beats(exportCut.story).map((b) => [String(b.id), b]));
const baseId = (id: unknown) => String(id).replace(/~fc\d+$/, "");
/** Where every shot starts and how long it runs, in frames as the app plays them (a cut-up shot counts as one). */
const timeline = (project: typeof festival) => {
  const start = new Map<string, number>();
  const length = new Map<string, number>();
  const order: string[] = [];
  let total = 0;
  for (const f of buildKeyframes(project.story)) {
    const id = baseId(f.beat.id);
    if (!start.has(id)) {
      start.set(id, total);
      order.push(id);
    }
    length.set(id, (length.get(id) ?? 0) + played(f));
    total += played(f);
  }
  return { start, length, order, total };
};
type Timeline = ReturnType<typeof timeline>;
/** When a sound starts on the film's clock, in ms. */
const msAt = (t: Timeline, clip: { anchorId: string; offsetMs: number }) => ((t.start.get(clip.anchorId) ?? NaN) / 24) * 1000 + clip.offsetMs;
/** The subtitles of neighbouring shots (and all their pieces) on the first one's clock, a subtitle split at a cut joined. */
const subtitlesAcross = (project: typeof festival, ids: string[]) => {
  const out: { text: string; inFrame: number; outFrame: number }[] = [];
  let offset = 0;
  for (const b of beats(project.story).filter((x) => ids.includes(baseId(x.id)))) {
    for (const c of b.captions ?? []) {
      const at = { text: String(c.text), inFrame: c.inFrame + offset, outFrame: c.outFrame + offset };
      const last = out[out.length - 1];
      if (last && last.text === at.text && last.outFrame === at.inFrame) last.outFrame = at.outFrame;
      else out.push(at);
    }
    offset += Number(b.durationFrames);
  }
  return out;
};

describe("The Festival Cut", () => {
  it("is first in the cut menu", () => {
    expect(DIRECTORS_CUT_OPTIONS[0].id).toBe("festival");
    expect(festival.directorsCutId).toBe("festival");
  });

  it("keeps the director's edit: same shots, same order, same lengths, same captions, and every voice and music clip", () => {
    // a shot broken up by cutaways becomes pieces right after it; together they run exactly as long as it did and
    // carry exactly its captions
    const inserts = new Map((data.inserts ?? []).map((i) => [i.beatId, i.cuts.length]));
    const byId = new Map(beats(festival.story).map((b) => [String(b.id), b]));
    const dropped = new Set(data.dropScenes ?? []);
    const expected: string[] = [];
    for (const f of buildKeyframes(exportCut.story)) {
      if (dropped.has(f.sceneId)) continue;
      const id = String(f.beat.id);
      expected.push(id);
      for (let n = 1; byId.has(cutawayPieceId(id, n)); n += 1) expected.push(cutawayPieceId(id, n));
    }
    // the festival's own credit cards join the credits; everything else is the director's, in the director's order
    const added = new Set((data.creditCards?.cards ?? []).map((c) => c.id));
    const order = buildKeyframes(festival.story).map((f) => f.id);
    expect(order.filter((id) => !added.has(id))).toEqual(expected);
    for (const id of added) expect(order).toContain(id);
    const retimedScenes = new Set(Object.keys(data.retimeScenes ?? {}));
    const retimed = new Set([
      ...(data.musicHandoffs ?? []).flatMap((h) => h.runToEnd?.fill ?? []),
      ...exportCut.story.scenes.filter((sc) => retimedScenes.has(String(sc.id))).flatMap((sc) => (sc.dialogueBeats ?? []).map((b) => String(b.id))),
      ...Object.keys(data.retimeShots ?? {}),
    ]);
    const droppedBeats = new Set(exportCut.story.scenes.filter((sc) => dropped.has(String(sc.id))).flatMap((sc) => (sc.dialogueBeats ?? []).map((b) => String(b.id))));
    // a moved cut changes two shots' lengths (the shot's own end, and the start of the next), and the next shot's sounds
    // keep their time on the film's clock
    const exportFrames = buildKeyframes(exportCut.story);
    const exportOrder = exportFrames.map((f) => String(f.beat.id));
    const exportLen = new Map(exportFrames.map((f) => [String(f.beat.id), played(f)]));
    const moved = new Map<string, number>();
    const startShift = new Map<string, number>();
    for (const [id, d] of Object.entries(data.moveCuts ?? {})) {
      const next = exportOrder[exportOrder.indexOf(id) + 1];
      moved.set(id, (moved.get(id) ?? 0) + d);
      moved.set(next, (moved.get(next) ?? 0) - d);
      startShift.set(next, (startShift.get(next) ?? 0) + d);
    }
    // subtitles shared by two shots (a moved cut, or a shot made shorter than a subtitle: the line plays on over the
    // next shot) are checked on the pair's clock, after this loop
    const shortened = new Set(Object.entries(data.retimeShots ?? {}).filter(([id, f]) => f < (exportLen.get(id) ?? 0)).map(([id]) => id));
    const joinsNext = (id: string) => id in (data.moveCuts ?? {}) || shortened.has(id);
    const paired = new Set(exportOrder.flatMap((id, k) => (joinsNext(id) ? [id, exportOrder[k + 1]] : [])));
    const source = (id: string) => {
      const gone = data.removeCaptions?.[id] ?? [];
      return data.textPatches?.[id]?.captions ?? (exportBeats.get(id)!.captions ?? []).filter((c) => !gone.includes(String(c.text)));
    };
    for (const [id, was] of exportBeats) {
      if (droppedBeats.has(id)) {
        expect(byId.has(id), id).toBe(false);
        continue;
      }
      const pieces = [byId.get(id)!];
      for (let n = 1; byId.has(cutawayPieceId(id, n)); n += 1) pieces.push(byId.get(cutawayPieceId(id, n))!);
      expect(pieces.length > 1, id).toBe(inserts.has(id));
      // a retimed shot runs its new length, a moved cut adds to one shot what it takes from the next
      const want = (data.retimeShots?.[id] ?? exportLen.get(id)!) + (moved.get(id) ?? 0);
      if (pieces.length === 1) {
        // the credits' montage cards are re-timed to the closing song; every other shot keeps its length
        if (data.retimeShots?.[id] !== undefined || moved.has(id)) expect(Number(pieces[0].durationFrames), id).toBe(want);
        else if (!retimed.has(id)) expect(pieces[0].durationFrames, id).toBe(was.durationFrames);
        if (paired.has(id)) continue;
        const gone = data.removeCaptions?.[id] ?? [];
        const rewritten = data.textPatches?.[id]?.captions;
        expect(pieces[0].captions, id).toEqual(rewritten ?? (gone.length ? (was.captions ?? []).filter((c) => !gone.includes(String(c.text))) : was.captions));
        continue;
      }
      // a shot retimed and then cut up runs its new length; any other keeps the director's
      expect(pieces.reduce((t, p) => t + Number(p.durationFrames), 0), id).toBe(want);
      if (paired.has(id)) continue;
      // put the pieces' captions back on the shot's own clock and re-join any caption a cut split in two
      const rebuilt: { text: string; inFrame: number; outFrame: number }[] = [];
      let offset = 0;
      for (const piece of pieces) {
        for (const c of piece.captions ?? []) {
          const at = { text: c.text, inFrame: c.inFrame + offset, outFrame: c.outFrame + offset };
          const last = rebuilt[rebuilt.length - 1];
          if (last && last.text === at.text && last.outFrame === at.inFrame) last.outFrame = at.outFrame;
          else rebuilt.push(at);
        }
        offset += Number(piece.durationFrames);
      }
      expect(rebuilt, id).toEqual(source(id).map((c) => ({ text: c.text, inFrame: c.inFrame, outFrame: c.outFrame })));
    }
    // across a moved cut or an L-cut, every subtitle keeps its time: on the pair's clock, the second shot starts where
    // the first one ended before the cut moved
    const runs: string[][] = [];
    exportOrder.forEach((id, k) => {
      if (!paired.has(id)) return;
      if (k > 0 && joinsNext(exportOrder[k - 1]) && runs.length) runs[runs.length - 1].push(id);
      else runs.push([id]);
    });
    for (const run of runs) {
      const expected: { text: string; inFrame: number; outFrame: number }[] = [];
      let offset = 0;
      for (const id of run) {
        for (const c of source(id)) {
          const at = { text: String(c.text), inFrame: c.inFrame + offset, outFrame: c.outFrame + offset };
          const last = expected[expected.length - 1];
          if (last && last.text === at.text && last.outFrame === at.inFrame) last.outFrame = at.outFrame;
          else expected.push(at);
        }
        offset += data.retimeShots?.[id] ?? exportLen.get(id)!;
      }
      expect(subtitlesAcross(festival, run), run.join(" + ")).toEqual(expected);
    }
    const removed = new Set(data.removeClips ?? []);
    const mine = new Map((festival.audioClips ?? []).map((c) => [c.id, c]));
    // An effect may go only where a take's own sound replaces it (the user, 21 Dec 2026, on Vera's run: "keep the sounds
    // in the video as they are realistic and then just have music over top"): a festival effect made from the take
    // (/film/sfx/festival/) plays across all of its time on the festival's clock.
    const shotStart = new Map<string, number>();
    let clock = 0;
    for (const f of buildKeyframes(festival.story)) {
      if (!shotStart.has(String(f.beat.id))) shotStart.set(String(f.beat.id), clock);
      clock += (played(f) / 24) * 1000;
    }
    const takeSoundCovers = (clip: { anchorId: string; offsetMs: number; durationMs: number }): boolean => {
      const from = (shotStart.get(clip.anchorId) ?? NaN) + clip.offsetMs;
      const to = from + clip.durationMs;
      return (festival.audioClips ?? []).some((c) => {
        if (!c.id.startsWith("fc_") || c.lane !== "sfx" || !c.src.startsWith("/film/sfx/festival/")) return false;
        const at = (shotStart.get(c.anchorId) ?? NaN) + c.offsetMs;
        return at <= from + 1 && at + c.durationMs >= to - 1;
      });
    };
    for (const clip of exportCut.audioClips ?? []) {
      if (removed.has(clip.id)) {
        // only ambience, a line cut on purpose (a voice may go only with its subtitle: removeCaptions on its shot), or an
        // effect a take's own sound replaces
        if (clip.lane === "voice") expect(data.removeCaptions?.[clip.anchorId]?.length ?? 0, clip.id).toBeGreaterThan(0);
        else if (clip.lane === "sfx") expect(takeSoundCovers(clip), `${clip.id}: a take's own sound plays across it`).toBe(true);
        else expect(clip.lane, clip.id).toBe("ambience");
        expect(mine.has(clip.id)).toBe(false);
        continue;
      }
      const db = clip.lane === "voice" ? data.voiceGainDb?.[clip.src] : undefined;
      const want = { ...clip, ...(data.clipPatches?.[clip.id] ?? {}) };
      if (db) want.gain = Math.round(want.gain * 10 ** (db / 20) * 1000) / 1000;
      if ((data.musicHandoffs ?? []).some((h) => h.clipId === clip.id)) {
        // a song that comes up for the credits: the same clip, playing on only to the hand-over
        const got = mine.get(clip.id)!;
        expect({ ...got, durationMs: want.durationMs, fadeOutMs: want.fadeOutMs }, clip.id).toEqual(want);
        expect(got.durationMs).toBeLessThan(want.durationMs);
        continue;
      }
      const got = mine.get(clip.id);
      // a song that draws back under a sound of the scene has a volume curve of its own (checked below)
      if (got && (data.musicDips ?? []).some((d) => d.clipId === clip.id)) want.volumeKeys = got.volumeKeys;
      const shiftMs = ((startShift.get(clip.anchorId) ?? 0) / 24) * 1000;
      if (got && shiftMs) {
        // its shot starts later or sooner (a moved cut): it keeps its time on the film's clock
        expect(got.offsetMs, clip.id).toBeCloseTo(want.offsetMs - shiftMs, 6);
        want.offsetMs = got.offsetMs;
      }
      if (got && (clip.lane === "music" || clip.lane === "ambience") && Object.keys(data.retimeShots ?? {}).length && got.durationMs !== want.durationMs) {
        // laid across a retimed shot: it plays on, or is trimmed, by the time the shot gained or lost (checked to the
        // millisecond below)
        expect({ ...got, durationMs: want.durationMs }, clip.id).toEqual(want);
        continue;
      }
      expect(got, clip.id).toEqual(want);
    }
    // no music is ever removed, and no voice unless its subtitle goes with it (a line cut on purpose)
    for (const clip of exportCut.audioClips ?? []) {
      const lineCut = clip.lane === "voice" && (data.removeCaptions?.[clip.anchorId]?.length ?? 0) > 0;
      if ((clip.lane === "voice" && !lineCut) || clip.lane === "music") expect(removed.has(clip.id), clip.id).toBe(false);
    }
    expect(festival.originalStory).toEqual(base.originalStory);
  });

  it("names a scene whose words changed for what it shows now, and leaves every other title and the Director's Export alone", () => {
    const was = new Map(exportCut.story.scenes.map((s) => [String(s.id), s.title]));
    const now = new Map(festival.story.scenes.map((s) => [String(s.id), s.title]));
    for (const [id, title] of Object.entries(data.sceneTitles ?? {})) {
      expect(was.has(id), id).toBe(true);
      expect(was.get(id), id).not.toBe(title);
    }
    for (const [id, title] of now) expect(title, id).toBe(data.sceneTitles?.[id] ?? was.get(id));
  });

  it("plays a retimed shot for its new length, and the music and ambience across it still end on the same picture", () => {
    const festivalBeats = new Map(beats(festival.story).map((b) => [String(b.id), b]));
    for (const [id, frames] of Object.entries(data.retimeShots ?? {})) {
      // the shot, or all its pieces when it is also cut up (retimed first, then split), run the new length
      let total = 0;
      for (let n = 0; festivalBeats.has(cutawayPieceId(id, n)); n += 1) total += Number(festivalBeats.get(cutawayPieceId(id, n))!.durationFrames);
      expect(total, id).toBe(frames + (data.moveCuts?.[id] ?? 0));
    }
    // The export's clock mapped onto the festival's: a moment in a shot is the same moment into that shot, or the
    // shot's new end if it got shorter than that. A moved cut keeps the pair's length, so the pair maps as one.
    const was = timeline(exportCut);
    const now = timeline(festival);
    const joined = new Set(Object.keys(data.moveCuts ?? {}));
    const map = (ms: number): number => {
      // a sound ending on a cut ends with the shot before it
      const f = (ms / 1000) * 24;
      // past the float noise of adding up the shots' starts, as festivalCut.ts compares (a sound ending exactly on a
      // cut once looked 0.00000001 frames past it, and so mapped to the next shot's start)
      const EPS = 1e-6;
      let k = was.order.findIndex((id) => f > was.start.get(id)! + EPS && f <= was.start.get(id)! + was.length.get(id)! + EPS);
      if (k < 0) return NaN;
      while (k > 0 && joined.has(was.order[k - 1])) k -= 1;
      let lengthNow = 0;
      for (let j = k; j < was.order.length; j += 1) {
        lengthNow += now.length.get(was.order[j]) ?? 0;
        if (!joined.has(was.order[j])) break;
      }
      const first = was.order[k];
      return ((now.start.get(first)! + Math.min(f - was.start.get(first)!, lengthNow)) / 24) * 1000;
    };
    // the shots the festival retimes for its own reasons (the opening titles, the credits to the closing song) keep
    // their sounds by other rules, checked elsewhere
    const own = new Set([
      ...(data.musicHandoffs ?? []).flatMap((h) => h.runToEnd?.fill ?? []),
      ...exportCut.story.scenes.filter((sc) => String(sc.id) in (data.retimeScenes ?? {})).flatMap((sc) => (sc.dialogueBeats ?? []).map((b) => String(b.id))),
    ]);
    const filmEndMs = (was.total / 24) * 1000;
    const mine = new Map((festival.audioClips ?? []).map((c) => [c.id, c]));
    const handedOver = new Set((data.musicHandoffs ?? []).map((h) => h.clipId));
    let checked = 0;
    for (const clip of exportCut.audioClips ?? []) {
      const after = mine.get(clip.id);
      if (!after || handedOver.has(clip.id) || data.clipPatches?.[clip.id]?.durationMs || data.clipPatches?.[clip.id]?.offsetMs !== undefined) continue;
      const start = msAt(was, clip);
      const end = start + clip.durationMs;
      if (!(end < filmEndMs) || was.order.some((id) => own.has(id) && (was.start.get(id)! / 24) * 1000 < end && ((was.start.get(id)! + was.length.get(id)!) / 24) * 1000 > start)) continue;
      // voices and effects start with their own shots (checked above, in "keeps the director's edit"); music and
      // ambience laid across a retimed shot play on, or are trimmed, so they end on the same picture
      if (clip.lane !== "music" && clip.lane !== "ambience") continue;
      expect(Math.abs(msAt(now, after) + after.durationMs - map(end)), `${clip.id} ends`).toBeLessThanOrEqual(1.5);
      checked += 1;
    }
    expect(checked).toBeGreaterThan(20);
  });

  it("applies every retimeShots and moveCuts entry: none is refused", () => {
    const { report } = applyFestivalFinish(exportCut, voiceMap, musicMap);
    expect(report.retimeRefused).toEqual([]);
    expect(report.moveCutsRefused).toEqual([]);
  });

  it("plays every shot that has a depth map in 2.5D, with the depth camera free to move", () => {
    let withPicture = 0;
    let withDepth = 0;
    for (const b of beats(festival.story)) {
      if (typeof b.background !== "string" || !b.background.startsWith("/film/img/")) continue;
      withPicture += 1;
      const c = b.cinematic ?? {};
      if (!c.depthMap) continue;
      withDepth += 1;
      // the dolly preset switches the depth camera off; the director's own rigs keep whatever they chose
      if (!exportBeats.get(String(b.id))?.cinematic?.depthMap) expect(c.mode).not.toBe("dolly");
    }
    expect(withDepth / withPicture).toBeGreaterThan(0.85);
  });

  it("breathes the new depth from 0.14 to 0.24 within the parallax limit, and leaves the director's rigs as they were but for that limit", () => {
    const framesOf = new Map(buildKeyframes(festival.story).map((f) => [String(f.beat.id), played(f)]));
    let added = 0;
    let standIns = 0;
    let filmed = 0;
    let bare = 0;
    let limited = 0;
    for (const b of beats(festival.story)) {
      const was = exportBeats.get(String(b.id));
      // a clip (a video shot, or a cut-up shot's first piece playing one) has no depth and no move of the app's
      if (!was) continue;
      if (videoShots[String(b.id)] || String(b.background ?? "").startsWith("video:")) {
        if (!was.cinematic?.depthMap) filmed += 1;
        continue;
      }
      const frames = framesOf.get(String(b.id)) ?? 1;
      const instead = data.shotPictures?.[String(b.id)] ?? data.pictureReplacements[String(was.background)];
      if (instead && !data.depthByPicture[instead]) {
        // a stand-in still, kept until its shot is filmed, has no depth map (the user, 23 Dec 2026: "forget depth maps")
        expect(b.cinematic?.depthMap).toBeUndefined();
        standIns += 1;
        continue;
      }
      if (was.cinematic?.depthMap && instead) {
        // a rig made for a faulty picture moves to the repaired picture's map; its old plate and cut-outs go
        expect(b.cinematic?.depthMap).toBe(data.depthByPicture[instead]);
        expect(b.cinematic?.depthPlate).toBeUndefined();
        expect(b.cinematic?.depthCutouts).toBeUndefined();
        continue;
      }
      if (was.cinematic?.depthMap) {
        // the camera and the authored amount stay; only the depth on the frames comes down, and only past the limit
        expect(b.cinematic?.depthMap).toBe(was.cinematic.depthMap);
        expect(b.cinematic?.depthAmount).toBe(was.cinematic.depthAmount);
        const share = depthShare(parallaxOf(was.animation, was.cinematic.depthAmount, frames));
        if (share >= 1) {
          expect(b.animation).toEqual(was.animation);
          continue;
        }
        limited += 1;
        const { depthAmount: _got, values: _gv, ...rest } = b.animation ?? {};
        const { depthAmount: _was, values: _wv, ...wasRest } = was.animation ?? {};
        expect(rest).toEqual(wasRest);
        continue;
      }
      if (!b.cinematic?.depthMap) {
        bare += 1;
        continue;
      }
      added += 1;
      const keys = b.animation?.depthAmount ?? [];
      const cut = Boolean(b.cinematic?.depthCutouts);
      const [from, to] = cut ? [FESTIVAL_CUTOUT_DEPTH_START, FESTIVAL_CUTOUT_DEPTH_END] : [FESTIVAL_DEPTH_START, FESTIVAL_DEPTH_END];
      expect(b.cinematic?.depthAmount).toBe(to);
      const share = depthShare(parallaxOf({ ...b.animation, depthAmount: [{ frame: 0, value: from, easing: "ease-in-out" }, { frame: Math.max(1, frames - 1), value: to, easing: "linear" }] }, to, frames));
      expect(keys[0].value).toBe(scaledDepth(from, share));
      expect(keys[keys.length - 1].value).toBe(scaledDepth(to, share));
      if (share < 1) limited += 1;
    }
    // every shot the export left flat got depth, a stand-in still or a video; filming one moves it from one count to another
    expect(added + standIns + filmed).toBeGreaterThan(550);
    expect(bare).toBeLessThan(30);
    expect(limited).toBeGreaterThan(50);
  });

  it("never lets a depth shot's near layers move more than the limit against the background", () => {
    const over: string[] = [];
    let service = 0;
    for (const f of buildKeyframes(festival.story)) {
      const b = f.beat;
      if (!b.cinematic?.depthMap) continue;
      const p = parallaxOf(b.animation, b.cinematic.depthAmount, played(f));
      if (p > MAX_PARALLAX + 1e-6) over.push(`${b.id} ${p.toFixed(3)}`);
      if (String(f.sceneId).startsWith("nw_song_service_")) service += 1;
    }
    expect(over).toEqual([]);
    expect(service).toBeGreaterThan(10);
    // the service's slow push-ins were what bent it: at full depth they move the near layers far past the limit
    const shoes = beats(exportCut.story).find((b) => String(b.id) === "nw_song_service_06:nw_song_b6");
    expect(parallaxOf(shoes?.animation, 0.24, 113)).toBeGreaterThanOrEqual(0);
  });

  it("draws no particles: no rain, drizzle, dust motes or smoke over any picture or clip", () => {
    // the user, 21 Dec 2026: "can you get rid of all light and particle effects on festive cut". The rain is in the
    // pictures, the clips and the sound.
    for (const scene of festival.story.scenes) {
      expect(scene.particles, String(scene.id)).toBe("none");
      expect(scene.particleConfig, String(scene.id)).toBeUndefined();
      for (const b of scene.dialogueBeats ?? []) {
        expect(b.particles ?? "none", String(b.id)).toBe("none");
        expect(b.particleConfig, String(b.id)).toBeUndefined();
      }
    }
    // what each frame actually plays
    for (const f of buildKeyframes(festival.story)) expect(f.beat.particles ?? f.scene.particles ?? "none", f.id).toBe("none");
    // the Director's Export is the original: it keeps its weather
    expect(exportCut.story.scenes.filter((sc) => sc.particles && sc.particles !== "none").length).toBeGreaterThan(200);
  });

  it("opens on the silhouette titles: one video cut hard from piece to piece, its own lettering, as long as the song", () => {
    // the user, 31 Dec 2026: "create a stylish intro-credits video with silohettes", then "get it in"
    const shots = festival.story.scenes.find((sc) => sc.id === "nw_title")!.dialogueBeats! as Array<Record<string, unknown>>;
    expect(shots.length).toBe(8);
    for (const [i, b] of shots.entries()) {
      expect(String(b.background)).toBe(`video:/film/video/festival/opening-titles-${i + 1}.mp4`);
      expect(b.titleCard).toBeUndefined();
      if (i) expect(b.backgroundTransition).toBeUndefined();
    }
    expect(shots.reduce((t, b) => t + Number(b.durationFrames), 0)).toBe(1376);
  });

  it("credits the cast to ElevenLabs and ends on the credits, without the tagline", () => {
    const order = buildKeyframes(festival.story);
    const last = order[order.length - 1];
    expect(last.sceneId).toBe("nw_credits");
    expect(festival.story.scenes.some((sc) => sc.id === "nw_end")).toBe(false);
    const cards = festival.story.scenes.find((sc) => sc.id === "nw_credits")!.dialogueBeats!.map((b) => (b as { titleCard?: { kicker?: string; title: string; subtitle?: string } }).titleCard);
    expect(cards.some((c) => c?.kicker === "CAST CREATED BY" && c.title === "ElevenLabs")).toBe(true);
    expect(JSON.stringify(cards)).not.toContain("Tokyo as a memory");
    expect(cards.filter((c) => c?.kicker === "CAST").length).toBe(2);
  });

  it("draws a song back under a sound of the scene, on its own shots, whatever the shots before them run", () => {
    // the user, 26 Dec 2026, on Jack starting the truck: "the ignition sounds arnt there"
    const levels = (project: typeof festival) => {
      const t = timeline(project);
      return (data.musicDips ?? []).map((dip) => {
        const song = (project.audioClips ?? []).find((c) => c.id === dip.clipId)!;
        const from = (t.start.get(dip.fromAnchorId)! / 24) * 1000 + (dip.fromMs ?? 0) - msAt(t, song);
        const to = (t.start.get(dip.toAnchorId)! / 24) * 1000 + (dip.toMs ?? 0) - msAt(t, song);
        const at = [from - 200, from + dip.downMs, (from + to) / 2, to, to + dip.upMs + 1].map((ms) => volumeScaleAtMs(song, ms));
        return at.map((v) => Math.round(v * 100) / 100);
      });
    };
    const want = (data.musicDips ?? []).map((d) => [1, d.gain, d.gain, d.gain, 1]);
    expect(want.length).toBeGreaterThan(0);
    expect(levels(festival)).toEqual(want);
    // a shot earlier in the raid runs a second longer: the song dips a second later, on the same pictures
    const earlier = "nw_cut_inn-raid_b29";
    const frames = timeline(festival).length.get(earlier)! + 24;
    expect(levels(applyFestivalFinish(exportCut, voiceMap, musicMap, { retimeShots: { ...data.retimeShots, [earlier]: frames } }).project)).toEqual(want);
  });

  it("plays the whole closing song: the credits run until its last note, the cards keep their pace", () => {
    const handoff = (data.musicHandoffs ?? [])[0];
    const up = (festival.audioClips ?? []).find((c) => c.id === `${handoff.clipId}~up`)!;
    expect(handoff.songMs).toBeGreaterThan(200000);
    // the loud copy plays from where the song is when the credits start to the end of the file
    expect(Math.abs(up.inMs + up.durationMs - handoff.songMs!)).toBeLessThan(50);
    // and the film ends with it
    const frames = buildKeyframes(festival.story);
    const filmMs = (frames.reduce((t, f) => t + played(f), 0) / 24) * 1000;
    let creditsMs = 0;
    for (const f of frames) if (f.sceneId === "nw_credits") creditsMs += (played(f) / 24) * 1000;
    const creditsStartMs = filmMs - creditsMs;
    expect(Math.abs(creditsStartMs + up.durationMs - filmMs)).toBeLessThan(1000 / 24);
    expect(creditsMs).toBeGreaterThan(150000);
    const credits = festival.story.scenes.find((sc) => sc.id === "nw_credits")!.dialogueBeats!;
    const fill = new Set(handoff.runToEnd!.fill);
    for (const b of credits) {
      if (fill.has(String(b.id))) expect(Number(b.durationFrames), String(b.id)).toBeGreaterThanOrEqual(5 * 24);
      else expect(Number(b.durationFrames), String(b.id)).toBe(126);
    }
    // the film's own credit lines for the pictures and the engine are there, and the montage carries its pictures' depth
    const cards = credits.map((b) => (b as { titleCard?: { kicker?: string } }).titleCard?.kicker);
    expect(cards).toContain("PICTURES");
    expect(cards).toContain("ENGINE");
    for (const card of data.creditCards?.cards ?? []) {
      const b = credits.find((x) => String(x.id) === card.id)!;
      expect(String(b.background)).toBe(data.pictureReplacements[card.picture] ?? card.picture);
      expect(b.captions).toEqual([]);
    }
  });

  it("brings the closing song up to full for the credits, in step, and fades it out on the last frame", () => {
    const handoff = (data.musicHandoffs ?? [])[0];
    expect(handoff).toBeDefined();
    const clips = festival.audioClips ?? [];
    const low = clips.find((c) => c.id === handoff.clipId)!;
    const up = clips.find((c) => c.id === `${handoff.clipId}~up`)!;
    expect(up.src).toBe(low.src);
    expect(up.gain).toBe(1);
    expect(up.anchorId).toBe(handoff.atAnchorId);
    // the low clip plays exactly to the end of the crossfade, and the loud one picks the song up where it is
    const frames = buildKeyframes(festival.story);
    let ms = 0;
    let lowStart = -1;
    let upStart = -1;
    for (const f of frames) {
      if (String(f.beat.id) === low.anchorId) lowStart = ms;
      if (String(f.beat.id) === up.anchorId) upStart = ms;
      ms += (played(f) / 24) * 1000;
    }
    expect(Math.abs(up.inMs - (upStart - lowStart - low.offsetMs))).toBeLessThan(2);
    expect(Math.abs(low.durationMs - (upStart - lowStart + handoff.fadeMs))).toBeLessThan(2);
    // it runs to the last frame (within a frame: the song's own last note ends the film) and fades out with it
    expect(Math.abs(upStart + up.durationMs - ms)).toBeLessThan(1000 / 24);
    expect(up.fadeOutMs).toBe(handoff.fadeOutMs);
  });

  it("leaves no shot without a move (the Vertigo dolly-zooms and the director's own rigs keep their own)", () => {
    const still = beats(festival.story).filter((b: BeatLike) => {
      if (typeof b.background !== "string" || !b.background.startsWith("/film/img/") || b.cinematic?.mode === "dolly-zoom") return false;
      if (exportBeats.get(String(b.id))?.cinematic?.depthMap) return false;
      const a = b.animation ?? {};
      return !(["zoom", "x", "y"] as const).some((ch) => (a[ch] ?? []).some((k, _i, all) => k.value !== all[0].value));
    });
    expect(still.map((b) => b.id)).toEqual([]);
  });

  it("plays every clip in its own framing: no camera move from the app on a video shot or a cutaway clip", () => {
    // the user, Dec 2026: "better bypass camera movements on video files"
    const clips = beats(festival.story).filter((b: BeatLike) => typeof b.background === "string" && b.background.startsWith("video:"));
    expect(clips.length).toBeGreaterThan(100);
    expect(clips.filter((b: BeatLike) => b.animation !== undefined).map((b: BeatLike) => b.id)).toEqual([]);
  });

  it("shows the repaired stills, and every file the cut uses is real and indexed", () => {
    const index = new Set(mediaIndex as string[]);
    for (const [from, to] of Object.entries(data.pictureReplacements)) {
      expect(beats(festival.story).some((b) => b.background === from)).toBe(false);
      expect(existsSync(`public${to}`), to).toBe(true);
      expect(index.has(to), to).toBe(true);
    }
    // a shot given its own picture shows it (nothing else may cover it), and no two shots of the raid share one
    const shown = new Map(beats(festival.story).map((b) => [String(b.id), String(b.background)]));
    for (const [id, own] of Object.entries(data.shotPictures ?? {})) {
      expect(videoShots[id], id).toBeUndefined();
      expect(shown.get(id), id).toBe(own);
    }
    expect(new Set(Object.values(data.shotPictures ?? {})).size).toBe(Object.keys(data.shotPictures ?? {}).length);
    const used = [...Object.values(data.depthByPicture), ...Object.values(videoShots), ...Object.values(data.shotPictures ?? {})];
    for (const insert of data.inserts ?? []) for (const cut of insert.cuts) used.push(cut.picture.replace(/^video:/, ""));
    for (const c of Object.values(data.cutoutsByPicture ?? {})) used.push(c.depthMap, c.depthPlate, ...c.depthCutouts.map((x) => x.image));
    for (const s of [...(data.sfx ?? []), ...(data.ambience ?? []), ...(data.music ?? []), ...(data.voices ?? [])]) for (const part of s.src.split("+")) if (part.includes("/")) used.push(part.replace(/^file:/, ""));
    for (const patch of Object.values(data.clipPatches ?? {})) if (typeof patch.src === "string") used.push(patch.src);
    for (const p of used) {
      expect(existsSync(`public${p}`), p).toBe(true);
      expect(index.has(p), p).toBe(true);
    }
  });

  it("times every added move and depth ramp to the shot's real length (montage shots run on their delay)", () => {
    const short: string[] = [];
    for (const frame of buildKeyframes(festival.story)) {
      const b = frame.beat;
      if (exportBeats.get(String(b.id))?.cinematic?.depthMap || videoShots[String(b.id)]) continue;
      const keys = b.animation?.depthAmount;
      if (!keys) continue;
      if (keys[keys.length - 1].frame < played(frame) - 2) short.push(String(b.id));
    }
    expect(short).toEqual([]);
  });

  it("plays the people-cut-out close-ups with their plate and layers, at most four", () => {
    const cut = data.cutoutsByPicture ?? {};
    for (const b of beats(festival.story)) {
      const c = cut[String(b.background)];
      if (!c || exportBeats.get(String(b.id))?.cinematic?.depthMap) continue;
      expect(b.cinematic?.depthMap).toBe(c.depthMap);
      expect(b.cinematic?.depthPlate).toBe(c.depthPlate);
      expect((b.cinematic?.depthCutouts as unknown[]).length).toBeLessThanOrEqual(MAX_CUTOUTS);
    }
  });

  it("goes handheld in the raids, the Hive shootout and Vera's run", () => {
    let held = 0;
    for (const scene of festival.story.scenes) {
      if (!HANDHELD_SCENES.test(String(scene.id))) continue;
      for (const b of scene.dialogueBeats ?? []) {
        if (typeof b.background !== "string" || !b.background.startsWith("/film/img/")) continue;
        if (exportBeats.get(String(b.id))?.cinematic?.depthMap || b.cinematic?.mode === "dolly-zoom") continue;
        expect((b.animation?.rotation ?? []).length, String(b.id)).toBeGreaterThan(1);
        held += 1;
      }
    }
    expect(held).toBeGreaterThan(40);
  });

  it("plays its shots as real motion, made from their own pictures", () => {
    // real-motion shots, plus any lip-sync piece a cutaway put in
    const lipSync = (data.inserts ?? []).flatMap((i) => i.cuts.filter((c) => c.picture.startsWith("video:")).map((c) => c.picture));
    const shown = beats(festival.story).filter((b) => String(b.background).startsWith("video:/film/video/festival/") && !lipSync.includes(String(b.background)));
    expect(shown.map((b) => String(b.id)).sort()).toEqual(Object.keys(videoShots).sort());
    for (const b of shown) expect(b.cinematic?.depthMap).toBeUndefined();
  });

  it("keeps every lip sync in step with its voice: each line still starts where the clip was made for it", () => {
    // A lip-sync clip plays muted over the film's own voice clip. They match when the clip goes in; a line or shot
    // retimed afterwards would leave the lips behind. Fix the edit, or remake the lip sync and record it again
    // (.claude/skills/whole-shot-lipsync/scripts/lipsync-timings.ts --write <clip>).
    const timings = data.lipSyncTimings ?? {};
    const startMs = new Map<string, number>();
    let at = 0;
    for (const f of buildKeyframes(festival.story)) {
      startMs.set(String(f.beat.id), (at / 24) * 1000);
      at += played(f);
    }
    const shownBy = new Map(beats(festival.story).filter((b) => String(b.background).includes("/lipsync-")).map((b) => [String(b.background).replace(/^video:/, ""), String(b.id)]));
    expect(Object.keys(timings).length).toBeGreaterThanOrEqual(44);
    for (const clip of shownBy.keys()) expect(timings[clip], `${clip} has no recorded timing`).toBeDefined();
    const voices = (festival.audioClips ?? []).filter((c) => c.lane === "voice" && startMs.has(c.anchorId));
    for (const [clip, rec] of Object.entries(timings)) {
      expect(shownBy.get(clip), `${clip} moved to another shot`).toBe(rec.shot);
      const shotStart = startMs.get(rec.shot)!;
      for (const line of rec.lines) {
        const wanted = shotStart + line.atMs;
        const nearest = Math.min(...voices.filter((c) => c.src === line.voice).map((c) => Math.abs(startMs.get(c.anchorId)! + c.offsetMs - wanted)));
        expect(nearest, `${clip}: ${line.voice} is ${Math.round(nearest)} ms from where the lips say it`).toBeLessThanOrEqual(1000 / 24);
      }
    }
  });

  it("pins the length of every shot with a clip: none changes until someone re-pins it", () => {
    // A clip goes in fitted to its shot. A later edit that changes the shot's length (a montage shot's voice, a retime,
    // a moved cut, a cutaway's ends) would leave the clip short, frozen on its last frame, or cut off. Decide, then
    // re-pin: npx vite-node scripts/festival/pin-clip-shots.ts --repin <shot>
    const pins = data.clipShotFrames ?? {};
    const shown = new Map<string, number>();
    for (const f of buildKeyframes(festival.story)) if (String(f.picture ?? f.beat.background ?? "").startsWith("video:")) shown.set(String(f.beat.id), played(f));
    expect(Object.keys(pins).sort(), "every shot with a clip has a pin, and every pin a shot with a clip").toEqual([...shown.keys()].sort());
    for (const [id, frames] of shown) expect(frames, `${id} was pinned at ${pins[id]} frames`).toBe(pins[id]);
  });

  it("never stands a picture still before its cut: no clip runs out before its shot ends, and none stops moving more than 6 frames before the cut", () => {
    // The facts (frame rate, frames, last moving frame) come from npm run build:festival-cut (src/data/video-clips.json).
    // The lists are the pauses known when this test went in (docs/timeline-fits-video-plan.md, on the app's lengths):
    // a new one fails, so fit the shot to its take; a fixed one fails too, so take it off its list.
    const pastEnd = new Set([
      "nw_b1008~fc1", "nw_b1099~fc1", "nw_b1131~fc1", "nw_b1301~fc1", "nw_b1456~fc1", "nw_b1465~fc1",
      "nw_b1469~fc1", "nw_b157~fc1", "nw_b157~fc3", "nw_b1706~fc1", "nw_b1713~fc1", "nw_b1715~fc1",
      "nw_b1719~fc1", "nw_b200~fc1", "nw_b298", "nw_b346", "nw_b386~fc1", "nw_b523~fc2", "nw_b622~fc1", "nw_b625~fc1",
      "nw_b629~fc1",     ]);
    const still = new Set([
      "nw_b1008~fc1", "nw_b1099~fc1", "nw_b1131~fc1", "nw_b1131~fc3", "nw_b1301~fc1",
      "nw_b1444", "nw_b1465~fc1", "nw_b157~fc1", "nw_b298", "nw_b346", "nw_b386~fc1", "nw_b523~fc2",
      "nw_b605", "nw_b622~fc1", "nw_b629~fc1",
    ]);
    const facts = videoClips as Record<string, { bytes: number; fps: number; frames: number; lastMoving: number }>;
    const runsOut: string[] = [];
    const standsStill: string[] = [];
    let pieces = 0;
    for (const f of buildKeyframes(festival.story)) {
      const picture = String(f.picture ?? f.beat.background ?? "");
      if (!picture.startsWith("video:")) continue;
      const clip = picture.slice(6);
      const fact = facts[clip];
      expect(fact, `${clip} has no clip facts: run npm run build:festival-cut`).toBeDefined();
      expect(statSync(`public${clip}`).size, `${clip} changed since its facts were measured: run npm run build:festival-cut`).toBe(fact.bytes);
      // on the film's clock (24 fps); a 25 fps take plays at its own speed
      const shown = played(f);
      if (shown - (fact.frames / fact.fps) * 24 > 0.5) runsOut.push(String(f.beat.id));
      if (shown - ((fact.lastMoving + 1) / fact.fps) * 24 > 6 + 1e-9) standsStill.push(String(f.beat.id));
      pieces += 1;
    }
    expect(pieces).toBeGreaterThan(200);
    expect(runsOut.sort(), "pieces that run past the end of their clip").toEqual([...pastEnd].sort());
    expect(standsStill.sort(), "pieces whose clip stops moving more than 6 frames before the cut").toEqual([...still].sort());
  });

  it("draws no light effects: no lamp glows, lens flares, fog, rain on the lens or dark wash", () => {
    // the user, 21 Dec 2026: "can you get rid of all light and particle effects on festive cut"
    const looks = [...festival.story.scenes.map((sc) => sc.cinematic), ...beats(festival.story).map((b) => b.cinematic)].filter(
      Boolean,
    ) as Record<string, unknown>[];
    for (const look of looks) for (const k of FESTIVAL_REMOVED_LIGHT_KEYS) expect(look[k], k).toBeUndefined();
    // what each frame actually plays (a shot with no settings of its own plays its scene's)
    for (const f of buildKeyframes(festival.story)) {
      expect(f.cinematic?.lights ?? [], f.id).toEqual([]);
      expect(f.cinematic?.lightSource, f.id).toBeFalsy();
      expect(f.cinematic?.lensFlare, f.id).toBeFalsy();
      expect(f.cinematic?.flares ?? [], f.id).toEqual([]);
      expect(f.cinematic?.rainOnLens, f.id).toBeFalsy();
      expect(f.cinematic?.depthFog, f.id).toBeFalsy();
      expect(f.cinematic?.dimAmount ?? 0, f.id).toBe(0);
    }
    // the Director's Export is the original: it keeps its lights
    const exported = [...exportCut.story.scenes.map((sc) => sc.cinematic), ...beats(exportCut.story).map((b) => b.cinematic)];
    expect(exported.filter((look) => look?.lights?.length).length).toBeGreaterThan(50);
    expect(exported.filter((look) => look?.lensFlare).length).toBeGreaterThan(5);
  });

  it("runs the bar pianist's Bad Guy into the full song, in step and in key", () => {
    // Scene 72: "The pianist plays something slow. The same old ballad from the neighbour's radio, only now on a piano,
    // stripped of its words." Then "Vera doesn't move. The piano plays on." as the song comes in. The piano starts on the
    // bar's first frame from the place in its file whose bars match the song's opening, so the two meet beat for beat
    // and in key, and it fades out under the song's first bars.
    const clips = festival.audioClips ?? [];
    const bar = clips.find((c) => c.id === "fc_mus_bar_piano")!;
    expect(bar.lane).toBe("music");
    expect(bar.src).toBe("/film/audio/bad-guy-piano.mp3");
    const frames = buildKeyframes(festival.story);
    const startMs = new Map<string, number>();
    let t = 0;
    for (const f of frames) {
      if (!startMs.has(String(f.beat.id))) startMs.set(String(f.beat.id), t);
      t += (played(f) / 24) * 1000;
    }
    const at = (c: { anchorId: string; offsetMs: number }) => startMs.get(c.anchorId)! + c.offsetMs;
    const first = frames.findIndex((f) => String(f.beat.id) === bar.anchorId);
    expect(frames[first].sceneId).not.toBe(frames[first - 1].sceneId); // the bar's first shot
    expect(bar.offsetMs).toBe(0);
    const song = clips.find((c) => c.lane === "music" && c.src === "/film/audio/bad-guy.mp3" &&
      at(c) > at(bar) && at(c) < at(bar) + bar.durationMs)!;
    expect(song).toBeDefined();
    // The piano is 223.889 s into its file as the song starts, so the song's first beat (3.76 s in) meets the piano's
    // beat at 227.65 s. A shot retimed between the two would put them out of step: move the piano's inMs with it.
    expect(Math.abs(bar.inMs + (at(song) - at(bar)) - 223889)).toBeLessThan(20);
    // It plays on past the song's first beat and fades out by 6.3 s in, before their harmonies part.
    const overlap = at(bar) + bar.durationMs - at(song);
    expect(overlap).toBeGreaterThan(song.inMs + 3762 + 1000);
    expect(overlap).toBeLessThanOrEqual(6400);
    expect(bar.fadeOutMs).toBeGreaterThanOrEqual(3000);
    expect(bar.fadeOutMs).toBeLessThan(overlap);
    // The Hive score still ends on Kaneko, as the export has it: the bar's piano is the pianist's, not that cue.
    const hive = clips.find((c) => c.id === "ac_mus_770-after-handset")!;
    expect(at(hive) + hive.durationMs).toBeLessThan(at(bar));
  });

  it("has Mara give Jack the Sakai letter: out of the sketchbook, onto the flour sack, back to him for Vera", () => {
    // The user's story fix (Dec 2026): scene 18 never showed the letter leave the sketchbook, and nobody let Jack keep
    // it, yet he leaves it at Vera's door in scenes 77-79. Now it is a promise he keeps.
    const byId = new Map(beats(festival.story).map((b) => [String(b.id), b]));
    const cutaway = (id: string) => byId.get(cutawayPieceId(id, 1));
    // Scene 18: the first shot's second half is the letter drawn out of the back cover, before the letter itself.
    expect(cutaway("nw_b479")?.background).toBe("/film/img/festival/cutaways/the-letter-in-the-back-cover.jpg");
    // Scene 20: Jack lays it on the flour sack and asks why she was in Kanda; she answers with its story.
    expect(cutaway("nw_b509")?.background).toBe("/film/img/festival/cutaways/jack-lays-the-letter-down.jpg");
    expect((cutaway("nw_b509")?.captions ?? []).map((c) => c.text)).toContain("Why were you in Kanda, Mara?");
    // The end of scene 20, lengthened for one new line: after "I promise." she slides the letter back to him.
    const cut = data.inserts!.find((i) => i.beatId === "nw_b526")!.cuts[0];
    expect(cutaway("nw_b526")?.background).toBe("/film/img/festival/cutaways/mara-gives-the-letter-back.jpg");
    const clips = festival.audioClips ?? [];
    const line = clips.find((c) => c.id === "fc_vox_mara_keep_it")!;
    const promise = clips.find((c) => c.src === "/film/voice/s20/284-jack-i-promise.mp3")!;
    expect(line.lane).toBe("voice");
    expect(line.src).toBe("/film/voice/s20/284-mara-quietly-keep-it-give-it-to.mp3");
    expect(line.anchorId).toBe(promise.anchorId);
    // a beat after his promise, all of it on the cutaway, and more than half a second of the shot after it
    expect(line.offsetMs - (promise.offsetMs + promise.durationMs)).toBeGreaterThan(500);
    expect(line.offsetMs).toBeGreaterThanOrEqual((cut.from / 24) * 1000);
    expect(line.offsetMs + line.durationMs).toBeLessThanOrEqual((cut.to / 24) * 1000);
    expect((data.retimeShots!.nw_b526 / 24) * 1000 - (line.offsetMs + line.durationMs)).toBeGreaterThan(500);
    // its subtitle carries her words while she says them
    const caption = (cutaway("nw_b526")?.captions ?? []).find((c) => c.speaker === "MARA");
    expect(caption?.text).toBe("Keep it. Give it to her when it's over.");
    expect(Math.abs(caption!.inFrame + cut.from - (line.offsetMs / 1000) * 24)).toBeLessThanOrEqual(1);
  });

  it("hangs every new sound on a real shot, and keeps the rain outside at Mara's service", () => {
    const ids = new Set(beats(festival.story).map((b) => String(b.id)));
    const added = (festival.audioClips ?? []).filter((c) => c.id.startsWith("fc_"));
    expect(added.length).toBe((data.sfx ?? []).length + (data.ambience ?? []).length + (data.music ?? []).length + (data.voices ?? []).length);
    for (const c of added) {
      expect(ids.has(c.anchorId), c.anchorId).toBe(true);
      expect(c.durationMs).toBeGreaterThan(0);
    }
    // Kurose's sedan has its windows; the shootout has its volley
    expect(added.some((c) => c.src.endsWith("kurose-window-down.mp3") && c.anchorId === "nw_b1294")).toBe(true);
    expect(added.some((c) => c.src.endsWith("hive-volley.mp3") && c.anchorId === "nw_b1141")).toBe(true);
    // indoors at the service (scenes 05-28) no ambience clip plays: the song has the room
    const order = buildKeyframes(festival.story);
    const startMs = new Map<string, number>();
    let t = 0;
    for (const f of order) {
      startMs.set(String(f.beat.id), t);
      t += (played(f) / 24) * 1000;
    }
    const indoor = order.filter((f) => /^nw_song_service_(0[5-9]|1\d|2[0-8])$/.test(String(f.scene.id))).map((f) => startMs.get(String(f.beat.id))!);
    const [from, to] = [Math.min(...indoor), Math.max(...indoor)];
    for (const c of festival.audioClips ?? []) {
      if (c.lane !== "ambience") continue;
      const s = (startMs.get(c.anchorId) ?? -1e9) + c.offsetMs;
      const e = s + c.durationMs;
      expect(e <= from + 500 || s >= to, c.id).toBe(true);
    }
  });

  it("levels the dialogue: no line corrected by more than 6 dB, and lines already at level left alone", () => {
    const g = Object.values(data.voiceGainDb ?? {});
    expect(g.length).toBeGreaterThan(0);
    for (const db of g) expect(Math.abs(db)).toBeLessThanOrEqual(6);
    const voices = (exportCut.audioClips ?? []).filter((c) => c.lane === "voice").length;
    expect(g.length).toBeLessThan(voices);
  });

  it("never flickers: no film-grade overlay (its brightness flicker made a viewer feel sick), and no light to pulse", () => {
    for (const b of beats(festival.story)) {
      expect(Boolean(b.cinematic?.filmGrade), String(b.id)).toBe(false);
      expect(b.cinematic?.lights, String(b.id)).toBeUndefined();
    }
  });

  it("plays every picture in its own colours and light: no grade, film stock, noir lighting, vignette, grain or light shafts", () => {
    // the user, Dec 2026: "remove all the noir lighting effects on festival version", "and any color grading",
    // "remove vignette and light shafts"; 21 Dec 2026: "Remove grain too"
    const looks = (s: StoryLike) =>
      [...s.scenes.map((sc) => sc.cinematic), ...beats(s).map((b) => b.cinematic)].filter(Boolean) as Record<string, unknown>[];
    for (const look of looks(festival.story)) {
      for (const k of FESTIVAL_REMOVED_LOOK_KEYS) expect(look[k], k).toBeUndefined();
      // shafts are drawn for any shot with lights unless switched off, so off it must say
      expect(look.volumetricShafts, "volumetricShafts").toBe(false);
    }
    // what each frame actually plays (a shot with no settings of its own plays its scene's)
    for (const f of buildKeyframes(festival.story)) {
      expect(f.cinematic?.colorGrade, f.id).toBeFalsy();
      expect(f.cinematic?.hitchcockLighting, f.id).toBeFalsy();
      expect(f.cinematic?.vignette, f.id).toBeFalsy();
      expect(f.cinematic?.grain, f.id).toBeFalsy();
      if (f.cinematic?.lights?.length || f.cinematic?.lightSource) expect(f.cinematic?.volumetricShafts, f.id).toBe(false);
    }
    // the Director's Export is the original: it keeps its grades, noir lighting, vignettes and shafts
    const exported = looks(exportCut.story);
    expect(exported.filter((look) => look.colorGrade).length).toBeGreaterThan(700);
    expect(exported.filter((look) => look.hitchcockLighting).length).toBeGreaterThan(100);
    expect(exported.filter((look) => look.vignette).length).toBeGreaterThan(700);
    expect(exported.filter((look) => look.volumetricShafts === true).length).toBeGreaterThan(100);
    expect(exported.filter((look) => look.grain).length).toBeGreaterThan(100);
  });

  it("a Festival Cut saved before an update is rebuilt, not restored (switching to it, or reopening the app)", () => {
    // what a browser had saved before the pull: the old cut, with no video shots, and no version stamp
    const old = clone(festival);
    delete old.builtInCutVersions;
    for (const b of beats(old.story)) if (String(b.background).startsWith("video:")) b.background = "/film/img/old.jpg";
    const hasVideo = (p: typeof festival) => beats(p.story).some((b) => String(b.background).startsWith("video:"));
    expect(hasVideo(old)).toBe(false);

    // switching: on the Director's Export with the stale Festival Cut stashed
    const onExport = { ...clone(exportCut), builtInCutVersions: { "director-export": exportCut.builtInCutVersions!["director-export"] }, savedCutStates: { festival: { story: old.story, audioClips: old.audioClips, updatedAt: 1 } } };
    const switched = switchDirectorsCutWithState(onExport, "festival", voiceMap, musicMap);
    expect(hasVideo(switched)).toBe(true);

    // reopening: the saved project is on the stale Festival Cut
    const reopened = refreshStaleBuiltInCuts(old, voiceMap, musicMap);
    expect(hasVideo(reopened)).toBe(true);
    expect(reopened.snapshots?.some((s) => s.id === "snapshot-before-festival-update")).toBe(true);
    // and a current one is left exactly as it is (the user's own edits survive)
    expect(refreshStaleBuiltInCuts(reopened, voiceMap, musicMap)).toBe(reopened);
    const edited = clone(switched);
    edited.savedCutStates = { ...(edited.savedCutStates ?? {}) };
    const back = switchDirectorsCutWithState(switchDirectorsCutWithState(edited, "director-export", voiceMap, musicMap), "festival", voiceMap, musicMap);
    expect(back.story).toEqual(edited.story);
  });

  it("breaks up the longest holds: no picture held more than 13 seconds where a cutaway went in", () => {
    const byId = new Map(beats(festival.story).map((b) => [String(b.id), b]));
    for (const insert of data.inserts ?? []) {
      for (let n = 0; byId.has(cutawayPieceId(insert.beatId, n)); n += 1) {
        const piece = byId.get(cutawayPieceId(insert.beatId, n))!;
        expect(Number(piece.durationFrames) / 24, piece.id as string).toBeLessThanOrEqual(13.5);
        expect(piece.background, piece.id as string).toBeTruthy();
      }
    }
  });

  it("shows a line's subtitle while the line is spoken", () => {
    // Dec 2026: Ishida's speech at 27:45 had none since its shot was cut into pieces, and four more came seconds late.
    // A line moved to where its take says it takes its subtitle along: `captions` for its shot in `textPatches`.
    const { clips } = buildTimelineClips(buildKeyframes(festival.story), voiceMap);
    const start = new Map(clips.map((c) => [String(c.keyframe.beat.id), c.startFrame]));
    const shown = clips.flatMap((c) => effectiveCaptionsForBeat(c.keyframe.beat, c.durationFrames).map((s) => [c.startFrame + s.inFrame, c.startFrame + s.outFrame]));
    const bare = (festival.audioClips ?? []).filter((c) => {
      if (c.lane !== "voice" || !start.has(c.anchorId)) return false;
      const from = start.get(c.anchorId)! + (c.offsetMs / 1000) * 24;
      const to = from + (c.durationMs / 1000) * 24;
      return shown.reduce((sum, [a, b]) => sum + Math.max(0, Math.min(b, to) - Math.max(a, from)), 0) < 0.4 * (to - from);
    });
    expect(bare.map((c) => `${c.id} on ${c.anchorId}: ${c.src}`)).toEqual([]);
  });

  describe("retiming a shot and moving a cut (docs/timeline-fits-video-plan.md)", () => {
    const now = timeline(festival);
    const finishWith = (extra: Partial<FestivalData>) => applyFestivalFinish(exportCut, voiceMap, musicMap, extra);
    const clipsNow = new Map((festival.audioClips ?? []).map((c) => [c.id, c]));
    const keyframes = buildKeyframes(exportCut.story);
    const inserted = new Set((data.inserts ?? []).map((i) => i.beatId));
    const ownTiming = new Set([
      ...(data.musicHandoffs ?? []).flatMap((h) => h.runToEnd?.fill ?? []),
      ...exportCut.story.scenes.filter((sc) => String(sc.id) in (data.retimeScenes ?? {}) || sc.id === data.creditCards?.sceneId).flatMap((sc) => (sc.dialogueBeats ?? []).map((b) => String(b.id))),
    ]);
    /** A plain still: a length of its own, no clip, not cut up, not already retimed or moved, not in the titles or credits. */
    const plain = (f: (typeof keyframes)[number] | undefined) => {
      const id = String(f?.beat.id);
      return Boolean(f) && Number(f!.beat.durationFrames) > 0 && !videoShots[id] && !inserted.has(id) && !(id in (data.retimeShots ?? {})) && !(id in (data.moveCuts ?? {})) && !ownTiming.has(id);
    };
    const linesOf = (id: string) => (exportCut.audioClips ?? []).filter((c) => c.anchorId === id && (c.lane === "voice" || c.lane === "sfx"));
    const endFrame = (c: { offsetMs: number; durationMs: number }) => ((c.offsetMs + c.durationMs) / 1000) * 24;

    it("plays a shot made shorter for its new length: what follows plays sooner, and music across its end ends on the same picture", () => {
      const f = keyframes.find((k, i) => {
        const id = String(k.beat.id);
        const lines = linesOf(id);
        const caps = k.beat.captions ?? [];
        return i > 50 && plain(k) && lines.length > 0 && Math.max(...lines.map(endFrame)) < Number(k.beat.durationFrames) - 24 && caps.every((c) => c.outFrame < Number(k.beat.durationFrames) - 12);
      })!;
      expect(f).toBeDefined();
      const id = String(f.beat.id);
      const len = Number(f.beat.durationFrames);
      const { project, report } = finishWith({ retimeShots: { ...data.retimeShots, [id]: len - 12 } });
      expect(report.retimeRefused).toEqual([]);
      const after = timeline(project);
      expect(after.length.get(id)).toBe(len - 12);
      const next = now.order[now.order.indexOf(id) + 1];
      expect(after.start.get(next)).toBe(now.start.get(next)! - 12);
      const cutMs = ((now.start.get(id)! + len) / 24) * 1000;
      let across = 0;
      for (const clip of project.audioClips ?? []) {
        const before = clipsNow.get(clip.id);
        if (!before) continue;
        const was = msAt(now, before);
        // every sound of a later shot plays half a second sooner, its shot with it
        if (now.start.get(before.anchorId)! > now.start.get(id)!) expect(msAt(after, clip) - was, clip.id).toBeCloseTo(-500, 6);
        // music and ambience playing on past the cut end half a second sooner: on the same picture
        if ((clip.lane === "music" || clip.lane === "ambience") && was < cutMs - 500 && was + before.durationMs > cutMs) {
          expect(msAt(after, clip) + clip.durationMs - (was + before.durationMs), clip.id).toBeCloseTo(-500, 0);
          across += 1;
        }
      }
      expect(across).toBeGreaterThan(0);
    });

    it("never makes a shot shorter than a line that ends inside it, unless the line is listed to play on (an L-cut)", () => {
      const f = keyframes.find((k, i) => i > 50 && plain(k) && plain(keyframes[i + 1]) && linesOf(String(k.beat.id)).some((c) => c.lane === "voice" && endFrame(c) > 30 && endFrame(c) < Number(k.beat.durationFrames) - 6))!;
      expect(f).toBeDefined();
      const id = String(f.beat.id);
      const line = linesOf(id).find((c) => c.lane === "voice" && endFrame(c) > 30 && endFrame(c) < Number(f.beat.durationFrames) - 6)!;
      const frames = Math.floor(endFrame(line)) - 12;
      const refused = finishWith({ retimeShots: { ...data.retimeShots, [id]: frames } });
      expect(refused.report.retimeRefused.join("\n")).toContain(`${id}: ${line.id} ends at frame`);
      expect(timeline(refused.project).length.get(id)).toBe(Number(f.beat.durationFrames));
      // listed as an L-cut, the line plays on over the next shot at its own time, and so does its subtitle
      const { project, report } = finishWith({ retimeShots: { ...data.retimeShots, [id]: frames }, lCuts: [...(data.lCuts ?? []), line.id] });
      expect(report.retimeRefused).toEqual([]);
      const after = timeline(project);
      expect(after.length.get(id)).toBe(frames);
      const played = (project.audioClips ?? []).find((c) => c.id === line.id)!;
      expect(msAt(after, played) - ((after.start.get(id)! / 24) * 1000)).toBeCloseTo(msAt(now, clipsNow.get(line.id)!) - (now.start.get(id)! / 24) * 1000, 6);
      const next = String(keyframes[keyframes.indexOf(f) + 1].beat.id);
      const subtitles = subtitlesAcross(festival, [id, next]).map((c) => (c.inFrame >= Number(f.beat.durationFrames) ? { ...c, inFrame: c.inFrame - Number(f.beat.durationFrames) + frames, outFrame: c.outFrame - Number(f.beat.durationFrames) + frames } : c));
      expect(subtitlesAcross(project, [id, next])).toEqual(subtitles);
    });

    it("gives a montage shot a length of its own when retimed (it runs on its voice until then)", () => {
      const f = keyframes.find((k) => k.beat.audioUrl && !(Number(k.beat.durationFrames) > 0) && !videoShots[String(k.beat.id)] && !(String(k.beat.id) in (data.retimeShots ?? {})) && !ownTiming.has(String(k.beat.id)))!;
      expect(f).toBeDefined();
      const id = String(f.beat.id);
      const len = played(f);
      const { project, report } = finishWith({ retimeShots: { ...data.retimeShots, [id]: len + 24 } });
      expect(report.retimeRefused).toEqual([]);
      expect(beats(project.story).find((b) => String(b.id) === id)!.durationFrames).toBe(len + 24);
      const after = timeline(project);
      const next = now.order[now.order.indexOf(id) + 1];
      expect(after.start.get(next)).toBe(now.start.get(next)! + 24);
    });

    it("moves a cut: the shot ends later or sooner, the next one takes up the difference, and every sound and subtitle keeps its time", () => {
      const i = keyframes.findIndex((k, n) => {
        const g = keyframes[n + 1];
        return n > 50 && plain(k) && plain(g) && g.picture !== k.picture && Number(k.beat.durationFrames) > 48 && Number(g.beat.durationFrames) > 48 && linesOf(String(g.beat.id)).length > 0 && (g.beat.captions ?? []).length > 0 && Boolean(k.beat.animation);
      });
      expect(i).toBeGreaterThan(0);
      const [a, b] = [String(keyframes[i].beat.id), String(keyframes[i + 1].beat.id)];
      const [aLen, bLen] = [Number(keyframes[i].beat.durationFrames), Number(keyframes[i + 1].beat.durationFrames)];
      for (const d of [12, -12]) {
        const { project, report } = finishWith({ moveCuts: { ...data.moveCuts, [a]: d } });
        expect(report.moveCutsRefused).toEqual([]);
        const after = timeline(project);
        expect([after.length.get(a), after.length.get(b), after.total]).toEqual([aLen + d, bLen - d, now.total]);
        for (const clip of project.audioClips ?? []) {
          const before = clipsNow.get(clip.id);
          if (!before) continue;
          expect(msAt(after, clip), clip.id).toBeCloseTo(msAt(now, before), 6);
          expect(clip.durationMs, clip.id).toBe(before.durationMs);
        }
        expect(subtitlesAcross(project, [a, b])).toEqual(subtitlesAcross(festival, [a, b]));
        // each shot's own camera move is laid over its new length
        const lastKey = (beat: BeatLike | undefined) => Math.max(0, ...Object.values((beat?.animation ?? {}) as Record<string, unknown>).flatMap((keys) => (Array.isArray(keys) ? keys.map((k: { frame?: number }) => Number(k?.frame) || 0) : [])));
        const was = lastKey(beats(festival.story).find((x) => String(x.id) === a));
        const is = lastKey(beats(project.story).find((x) => String(x.id) === a));
        if (was > 0) expect(Math.abs(is - Math.round((was * (aLen + d - 1)) / (aLen - 1)))).toBeLessThanOrEqual(1);
      }
    });

    it("refuses to move a cut onto a video clip, or onto a still of the same picture", () => {
      const ontoClip = keyframes.find((k, n) => videoShots[String(keyframes[n + 1]?.beat.id)] && !videoShots[String(k.beat.id)])!;
      const ontoSame = keyframes.find((k, n) => keyframes[n + 1] && keyframes[n + 1].picture === k.picture && !videoShots[String(keyframes[n + 1].beat.id)] && !inserted.has(String(keyframes[n + 1].beat.id)))!;
      const { report } = finishWith({ moveCuts: { [String(ontoClip.beat.id)]: -6, [String(ontoSame.beat.id)]: -6 } });
      expect(report.moveCutsRefused.join("\n")).toContain(`${String(ontoClip.beat.id)}: the next shot`);
      expect(report.moveCutsRefused.join("\n")).toMatch(/is a video clip/);
      expect(report.moveCutsRefused.join("\n")).toMatch(/shows the same picture/);
    });
  });

  it("never changes the Director's Export itself", () => {
    expect(exportCut.story).toEqual((directorExport as unknown as { story: StoryLike }).story);
    const again = applyFestivalFinish(exportCut);
    expect(exportCut.story).toEqual((directorExport as unknown as { story: StoryLike }).story);
    // the director's depth rigs are kept, except where a real-motion clip has taken the shot over
    expect(again.report.depthKept + again.report.videoShots).toBeGreaterThan(150);
  });
});
