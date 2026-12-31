// "The Festival Cut": the Director's Export, finished as a feature. The edit itself is the director's — every shot,
// line and caption, at the same length, so nothing drifts out of sync — and the finishing is the cinematographer's
// and the sound designer's:
//
//  - Depth. Every shot whose picture has a depth map plays as a 2.5D shot. The depth camera moves with the shot's own
//    zoom/x/y keys (FrameDepthParallax), so a shot keeps its move and gains parallax. The amount breathes from a
//    gentle 0.14 to 0.24 across the shot: inside the range the film's hand-made rigs use. The close-ups that hold the
//    screen longest have their people cut out (a plate with the people painted out, and a layer per person), so they
//    can take more depth, 0.2 to 0.34. However much depth a shot has, its near layers never grow or slide more than
//    3% of the frame against the background over the shot (MAX_PARALLAX, by the engine's own maths: a push-in
//    multiplies the depth). Past that the picture stretched at the edges of what is near and cut-out people slid,
//    worst in Mara's service, where slow 18% push-ins met full depth. Shots that already have a depth rig (the
//    director's own) keep their camera exactly as it is, within the same limit, unless their picture was repaired: a
//    rig's plate and cut-outs are slices of the old picture, so the shot moves to the repaired picture's own map.
//  - Camera. The "dolly" preset switches the depth camera off, so a dolly shot with keys is re-based on its keys
//    (mode static: the keys already carry the move). A shot with no move at all gets a slow push-in, or a slow
//    lateral drift on a wide shot, so no frame is a dead still. The four Vertigo dolly-zooms are left alone. The
//    raids, the Hive shootout, Vera's run and the night of the call go handheld: a float over the shot's own move.
//  - Light and particles: none (the user, 21 Dec 2026: "can you get rid of all light and particle effects on festive
//    cut"). No glow on a lamp or sign, no lens flare, no fog, no rain on the lens, no dark wash, and no rain, drizzle,
//    dust motes, smoke, snow or embers drawn over a picture or clip: each plays with only the light and weather it has.
//  - Motion. Six shots play as real motion, made from their own pictures (Vera starting to run, the train overhead,
//    the red shoe, the car, the incense, the rain at the service).
//  - Pictures. A handful of stills with visible faults (reviewed frame by frame) are replaced by repaired versions
//    that keep composition, cast, wardrobe and light. The originals are untouched.
//  - Sound. Every line of dialogue brought to one level (within 1.5 dB of the film's median, never more than 6 dB
//    of correction); Foley where the film had none, Kurose's sedan, a fuller Hive shootout; the rain under Mara's service plays
//    only outside, so the song has the room to itself indoors.
//  - Weather. The rain is in the pictures, the clips and the sound: the app draws none (see Light and particles).
//  - Credits. The cast is credited to ElevenLabs, who made it; the tagline is gone from the title card and the end
//    card after the credits is left out, so the film ends on the credits. The closing song comes up from under the
//    last scene to full as the credits start and plays to its last note: the credits carry the film's own credit lines
//    for the pictures and the engine, and a longer closing montage in story order, re-timed so they end as the song does.
//  - Look. No colour grade, noir lighting, vignette or light shafts anywhere (the user, Dec 2026): every picture plays
//    in its own colours and light, without the export's grades (Tokyo noir, midnight teal, IMAX), its eye lights, blind
//    slats, key slashes and rim lights, its darkened corners or its shafts of light, and no grain (the user, 21 Dec
//    2026: "Remove grain too"). No flicker anywhere: the film-grade overlay's flicker is never switched on.
//
// Data: src/data/festival-cut.json, made by scripts/build-festival-cut.mjs. Code is pure: the input is never changed.

import bundledAudioDurations from "../data/audio-durations.json";
import festivalData from "../data/festival-cut.json";
import { volumeScaleAtMs, type AudioClip } from "./audioClips";
import { handheldAnimation } from "./cameraDrive";
import { cutawayPieceId, splitShot } from "./cutaways";
import { buildKeyframes, speakerLabel, type AnyRecord, type BeatAnimation, type BeatLike, type Key, type Keyframe, type ProjectState, type StoryLike } from "./model";
import { FPS, MIN_CLIP_FRAMES, playedFrames } from "./timing";

export interface FestivalCutout {
  depthMap: string;
  depthPlate: string;
  depthCutouts: { image: string; depth: number }[];
}

export interface FestivalTitleCard {
  kicker?: string;
  title: string;
  subtitle?: string;
}

export interface FestivalCreditCard {
  id: string;
  picture: string;
  /** the card it follows (by default, the scene's last) */
  after?: string;
  titleCard?: FestivalTitleCard;
}

export interface FestivalMusicHandoff {
  /** the export's music clip */
  clipId: string;
  /** the song's full length, ms: with runToEnd, the film plays all of it */
  songMs?: number;
  /** re-time this scene so the film ends as the song does: the cards in fill share the time, the rest keep theirs */
  runToEnd?: { sceneId: string; fill: string[] };
  /** the shot where it comes up */
  atAnchorId: string;
  /** its level from there (1 = full) */
  gain: number;
  /** how long it takes to come up */
  fadeMs: number;
  /** how long it takes to go, ending on the film's last frame */
  fadeOutMs: number;
}

/** A song drawn back while a sound of the scene carries it (Jack starting the truck), then let up again. It hangs on
 *  shots, not on the song's clock, so it stays on its pictures when a shot before it changes length. */
export interface FestivalMusicDip {
  /** the export's music clip */
  clipId: string;
  /** the shot it starts to draw back in, and when: ms from that shot's start */
  fromAnchorId: string;
  fromMs?: number;
  /** the shot it starts to come up again in, and when */
  toAnchorId: string;
  toMs?: number;
  /** its level in between, as a share of its own (0.5 is 6 dB down) */
  gain: number;
  /** how long it takes to draw back, and to come up again, ms */
  downMs: number;
  upMs: number;
}

export interface FestivalSound {
  id: string;
  lane: "sfx" | "ambience" | "music" | "voice";
  src: string;
  anchorId: string;
  gain: number;
  offsetMs?: number;
  /** where in the file it starts, ms (a piece joined part-way through, e.g. to land in step with the song after it) */
  inMs?: number;
  fadeInMs?: number;
  fadeOutMs?: number;
  loop?: boolean;
  /** length of the file, ms (a clip never plays past its file unless it loops) */
  fileMs?: number;
  /** cut it short */
  maxMs?: number;
  /** run it to the end of this shot (inclusive) */
  untilAnchorId?: string;
}

export interface FestivalData {
  /** picture path -> depth map path (white near, black far), exact size of the picture */
  depthByPicture: Record<string, string>;
  /** picture path -> repaired picture path */
  pictureReplacements: Record<string, string>;
  /** beat id -> the picture this one shot shows, whatever its picture was. For shots that share one picture in the
   *  Director's Export but each show their own here (the inn raid), and for a recreated still (asset:). It comes before
   *  pictureReplacements, which changes a picture everywhere it is shown. */
  shotPictures?: Record<string, string>;
  /** picture path -> people cut out: depth map with them painted out, the plate, a layer per person */
  cutoutsByPicture?: Record<string, FestivalCutout>;
  /** beat ids of indoor shots (a room, inside a car; a split shot's pieces follow it). Not used since 21 Dec 2026: the
   *  Festival Cut draws no rain anywhere (see FESTIVAL_REMOVED_LIGHT_KEYS). Kept in case the drawn rain comes back. */
  dry?: string[];
  /** beat id -> the title card it shows instead (the credits), or null: no card, and a hard cut into the shot (the
   *  opening titles are one video with its own lettering, so its pieces must not dissolve into each other) */
  titleCards?: Record<string, FestivalTitleCard | null>;
  /** scenes the festival leaves out of the running order (the end card after the credits) */
  dropScenes?: string[];
  /** subtitles to take off a shot (beat id -> caption texts), for a line whose voice clip `removeClips` takes out */
  removeCaptions?: Record<string, string[]>;
  /** a rewritten line (the user's words): the shot's new text and subtitles; its new voice file goes in clipPatches */
  textPatches?: Record<string, { text?: string; captions?: AnyRecord[] }>;
  /** scene id -> its new title (the editor's scene list, an exported film's chapters), for a scene whose words changed */
  sceneTitles?: Record<string, string>;
  /** scenes played longer or shorter (scene id -> total frames): every shot keeps its share, the last takes the rounding */
  retimeScenes?: Record<string, number>;
  /** single shots played longer or shorter (beat id -> frames), e.g. to fit a video take: the take decides the shot's
   *  length (docs/timeline-fits-video-plan.md). Montage and song shots too (they have no length of their own until
   *  then). Only that shot changes: everything after it plays later or sooner, and music or ambience laid across it
   *  plays on, or is trimmed, by the time the shot gained or lost, so it still ends on the same picture. A shot is never
   *  made shorter than a line or effect that ends inside it (unless the clip is listed in lCuts): such a retime is not
   *  applied, and the report says so. A retimed shot can also be cut up (inserts): it is retimed first, so its
   *  cutaways' frames count on the new length. */
  retimeShots?: Record<string, number>;
  /** clip ids allowed to run past the end of a shot that retimeShots shortens: the line plays on over the next shot */
  lCuts?: string[];
  /** cuts moved (beat id -> frames; negative is sooner): the shot ends that much later or sooner and the next shot
   *  starts then, taking up the difference, so the film keeps its length. The next shot's voices, effects, anchored
   *  music and subtitles keep their time on the film's clock, and each shot's camera move is laid over its new length.
   *  Not applied (the report says why) when the next shot is a video clip (it would fall out of step with its sound),
   *  shows the same picture, or is cut up by inserts. */
  moveCuts?: Record<string, number>;
  /** every shot (or cutaway piece) that shows a video clip -> its length in frames on screen, as recorded when it went
   *  in. The festival test fails if a later edit changes one, the way lipSyncTimings guards the lines: a clip's shot
   *  never drifts without someone deciding it should (scripts/festival/pin-clip-shots.ts records them). */
  clipShotFrames?: Record<string, number>;
  /** a song the export plays low that comes up to full for the credits, and fades out with the last frame */
  musicHandoffs?: FestivalMusicHandoff[];
  /** where a song draws back under a sound of the scene, shot by shot */
  musicDips?: FestivalMusicDip[];
  /** cards the festival adds to the credits (more of the closing montage, and the film's own credit lines) */
  creditCards?: { sceneId: string; cards: FestivalCreditCard[] };
  /** picture path -> the practical light in it (x, y in % of the frame; its colour). Not used since 21 Dec 2026: the
   *  Festival Cut adds no glow (see FESTIVAL_REMOVED_LIGHT_KEYS). Kept in case the glows come back (`practicalLight`). */
  practicalByPicture?: Record<string, { x: number; y: number; color: string }>;
  /** beat id -> a real-motion clip made from its picture */
  videoShots?: Record<string, string>;
  sfx?: FestivalSound[];
  ambience?: FestivalSound[];
  /** music the festival adds: the bar pianist's Bad Guy in scene 72, joined so it runs into the full song in step */
  music?: FestivalSound[];
  /** lines the festival adds (the user's story fixes, e.g. Mara giving Jack the Sakai letter in scene 20): each one's
   *  subtitle goes on its shot through textPatches. A rewritten line is not added here: it goes in clipPatches */
  voices?: FestivalSound[];
  /** clip ids of the Director's Export that the festival mix drops (replaced by its own) */
  removeClips?: string[];
  /** clip id -> fields changed in the festival mix */
  clipPatches?: Record<string, Partial<AudioClip>>;
  /** where each lip-sync clip's lines start in the shot (or piece) that shows it, as recorded when it went in; the
   * festival test fails if a later edit moves a line, which would put lips and voice out of step
   * (.claude/skills/whole-shot-lipsync/scripts/lipsync-timings.ts) */
  lipSyncTimings?: Record<string, { shot: string; lines: { voice: string; atMs: number }[] }>;
  /**
   * Cutaways that break up a long-held shot: within the shot (by id), from frame `from` to frame `to` (relative to
   * the shot's start), the picture cuts to `picture`, then back. The shot's total length and every sound anchored to
   * it stay exactly where they were.
   */
  inserts?: { beatId: string; cuts: { from: number; to: number; picture: string; text: string }[] }[];
  /** voice file -> gain (dB) that brings the line to the film's median dialogue level (scripts/festival/measure-voices.mjs) */
  voiceGainDb?: Record<string, number>;
  /** the film's median dialogue loudness, LUFS */
  dialogueLufs?: number;
}

const BASE_DATA = festivalData as unknown as FestivalData;
/** The festival's data: src/data/festival-cut.json, or a test's version of it for one call (applyFestivalFinish's `data`). */
let DATA = BASE_DATA;
/** The film's measured voice lengths, the ones the app starts from: a montage shot with a voice runs on its length. */
const BUNDLED_VOICE_SECONDS: ReadonlyMap<string, number> = new Map(Object.entries(bundledAudioDurations as Record<string, number>));

export const FESTIVAL_DEPTH_START = 0.14;
export const FESTIVAL_DEPTH_END = 0.24;
export const FESTIVAL_CUTOUT_DEPTH_START = 0.2;
export const FESTIVAL_CUTOUT_DEPTH_END = 0.34;
/** The engine plays at most this many cut-outs in one shot. */
export const MAX_CUTOUTS = 4;
/**
 * The most a depth shot's near layers may grow or slide against its background over the shot, as a share of the
 * frame. Past this the picture visibly stretches at the edges of what is near, and cut-out people slide.
 */
export const MAX_PARALLAX = 0.03;

/** Scenes that go handheld: the raids, the Hive shootout, Kurose's men, Vera's run and the night of the call. */
export const HANDHELD_SCENES =
  /^(nw_cut_inn-raid_\d+|nw_song_raid_\d+|nw_s38|nw_s70|nw_s71|nw_s93|nw_s95|nw_song_bad-guy_(0[5-9]|[1-3]\d))$/;
export const HANDHELD = { sway: 0.55, bob: 0.4, roll: 0.3, speed: 1.3 } as const;

export interface FestivalReport {
  depthAdded: number;
  depthKept: number;
  depthSoftened: number;
  cutoutShots: number;
  dollyRebased: number;
  movesAdded: number;
  handheldShots: number;
  videoShots: number;
  picturesReplaced: number;
  soundsAdded: number;
  soundsRemoved: number;
  cutawaysAdded: number;
  gradesRemoved: number;
  noirLightingRemoved: number;
  vignettesRemoved: number;
  grainRemoved: number;
  /** scenes and shots that lost a light effect (lamp glows, lens flares, fog, rain on the lens, the dark wash) */
  lightEffectsRemoved: number;
  /** scenes and shots that lost drawn particles (rain, drizzle, dust motes, smoke and the like) */
  particlesRemoved: number;
  /** retimeShots entries not applied, and why (a line or effect would run past the shortened shot's end) */
  retimeRefused: string[];
  /** moveCuts entries not applied, and why */
  moveCutsRefused: string[];
  /** things to check by ear, e.g. a song whose last note a shortened shot cuts */
  warnings: string[];
}

/** What the festival takes off every scene and shot: the colour grade (its wash and filter), the film-stock grade (its
 *  brightness flicker, 2.6 times a second, and scratches made a viewer feel sick), the noir lighting (eye light, blind
 *  slats, key slash, rim light), the vignette and the grain. The user, Dec 2026: "remove all the noir lighting effects on
 *  festival version", "and any color grading", "remove vignette and light shafts"; 21 Dec 2026: "Remove grain too". */
export const FESTIVAL_REMOVED_LOOK_KEYS = [
  "colorGrade",
  "filmGrade",
  "filmGradeStrength",
  "hitchcockLighting",
  "vignette",
  "vignetteStrength",
  "shaftsIntensity",
  "grain",
  "grainOpacity",
] as const;

/** The light effects the festival takes off every scene and shot: the lamp glows (`lights`, and the old single light),
 *  lens flares, depth fog, rain on the lens, cast shadows and the dark wash (`dimAmount`). The user, 21 Dec 2026: "can
 *  you get rid of all light and particle effects on festive cut". The particles (`particles`, `particleConfig`) go too,
 *  in `noParticles`, and the grain with the look (FESTIVAL_REMOVED_LOOK_KEYS). */
export const FESTIVAL_REMOVED_LIGHT_KEYS = [
  "lights",
  "lightSource",
  "lightColor",
  "lightRadius",
  "lensFlare",
  "flares",
  "depthFog",
  "fogStrength",
  "rainOnLens",
  "rainLensIntensity",
  "shadowCasting",
  "shadowIntensity",
  "dimAmount",
] as const;

/** A look with none of the above, and its light shafts switched off. Off, not taken off: a shot with lights draws shafts
 *  unless `volumetricShafts` is false (and the app's own dust shows in a lit shot's shafts). */
function plainLook(cinematic: AnyRecord, report: FestivalReport): AnyRecord {
  if (cinematic.colorGrade) report.gradesRemoved += 1;
  if (cinematic.hitchcockLighting) report.noirLightingRemoved += 1;
  if (cinematic.vignette) report.vignettesRemoved += 1;
  if (cinematic.grain) report.grainRemoved += 1;
  if (FESTIVAL_REMOVED_LIGHT_KEYS.some((k) => k in cinematic && cinematic[k] !== undefined && cinematic[k] !== false && cinematic[k] !== 0))
    report.lightEffectsRemoved += 1;
  const out: AnyRecord = { ...cinematic };
  for (const k of FESTIVAL_REMOVED_LOOK_KEYS) delete out[k];
  for (const k of FESTIVAL_REMOVED_LIGHT_KEYS) delete out[k];
  out.volumetricShafts = false;
  return out;
}

/** No drawn particles: a scene's are "none" (its shots inherit that), and a shot loses its own. */
function noParticles(holder: AnyRecord, isScene: boolean, report: FestivalReport): void {
  if (holder.particles !== undefined && holder.particles !== "none") report.particlesRemoved += 1;
  delete holder.particleConfig;
  if (isScene) holder.particles = "none";
  else delete holder.particles;
}

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

function hashInt(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function key(frame: number, value: number, easing: Key["easing"] = "ease-in-out"): Key {
  return { frame, value, easing };
}

function hasMove(animation: BeatAnimation | undefined): boolean {
  if (!animation) return false;
  return (["zoom", "x", "y"] as const).some((ch) => {
    const keys = animation[ch];
    return Array.isArray(keys) && keys.length > 1 && keys.some((k) => k.value !== keys[0].value);
  });
}

/** A channel's value at a frame, straight between its keys (close enough to lay a hand over). */
function valueAt(keys: Key[] | undefined, frame: number, rest: number): number {
  if (!Array.isArray(keys) || !keys.length) return rest;
  const sorted = [...keys].sort((a, b) => a.frame - b.frame);
  if (frame <= sorted[0].frame) return sorted[0].value;
  for (let i = 1; i < sorted.length; i += 1) {
    if (frame <= sorted[i].frame) {
      const a = sorted[i - 1];
      const b = sorted[i];
      const t = b.frame === a.frame ? 1 : (frame - a.frame) / (b.frame - a.frame);
      return a.value + (b.value - a.value) * t;
    }
  }
  return sorted[sorted.length - 1].value;
}

/** A slow, motivated move for a shot that had none: a push-in, or on a wide establishing shot a lateral drift. */
function addMove(beat: BeatLike, frames: number): void {
  const last = Math.max(1, frames - 1);
  const anim: BeatAnimation = { ...(beat.animation ?? {}) };
  const text = String(beat.text ?? "").toLowerCase();
  const wide = /\b(street|avenue|lane|city|skyline|rain|harbour|viaduct|rooftop|exterior|ext\.|crowd|plaza|road)\b/.test(text);
  if (wide) {
    const dir = hashInt(String(beat.id ?? text)) % 2 === 0 ? 1 : -1;
    anim.zoom = [key(0, 1.06), key(last, 1.06, "linear")];
    anim.x = [key(0, -1.6 * dir), key(last, 1.6 * dir)];
  } else {
    anim.zoom = [key(0, 1.0), key(last, 1.055)];
  }
  beat.animation = anim;
}

/**
 * How far a depth shot's near layers move against its background over the shot, as a share of the frame, by the
 * engine's own maths (FrameDepthParallax): near layers zoom by 1 + (zoom - 1)(1 + 2r) against the background's zoom
 * and slide by r times the pan, where r is the depth on the frame over the shot's authored depth.
 */
export function parallaxOf(animation: BeatAnimation | undefined, authored: unknown, frames: number): number {
  const anim = animation ?? {};
  const own = typeof authored === "number" && Number.isFinite(authored) ? authored : 0.4;
  const base = own > 1e-4 ? Math.min(1, Math.max(0.05, own)) : 0.4;
  const at = (f: number): [number, number, number] => {
    const zoom = Math.max(1, valueAt(anim.zoom, f, 1));
    const r = Math.min(1, Math.max(0, valueAt(anim.depthAmount, f, own))) / base;
    return [(r * (zoom - 1)) / zoom, (r * valueAt(anim.x, f, 0)) / 100, (r * valueAt(anim.y, f, 0)) / 100];
  };
  const last = Math.max(1, frames - 1);
  const times = new Set<number>([0, last]);
  for (let f = 0; f <= last; f += Math.max(1, Math.floor(last / 24))) times.add(f);
  for (const ch of ["zoom", "x", "y", "depthAmount"] as const) for (const k of anim[ch] ?? []) if (k.frame <= last) times.add(Math.max(0, k.frame));
  const [z0, x0, y0] = at(0);
  let most = 0;
  for (const f of times) {
    const [z, x, y] = at(f);
    most = Math.max(most, Math.abs(z - z0) + Math.abs(x - x0) + Math.abs(y - y0));
  }
  return most;
}

/** The share of its depth a shot can play at without its near layers moving more than MAX_PARALLAX (1 for most). */
export function depthShare(parallax: number): number {
  // a hair under the exact share, so rounding the depth keys can never tip a shot over the limit
  return parallax > MAX_PARALLAX ? (MAX_PARALLAX / parallax) * 0.99 : 1;
}

/** A depth amount at a shot's share (rounded down, to five places). */
export function scaledDepth(value: number, share: number): number {
  return share >= 1 ? value : Math.floor(value * share * 100000) / 100000;
}

/**
 * A director's rig keeps its camera, but its depth plays at the share that keeps its near layers within
 * MAX_PARALLAX. The engine's parallax is the depth on the frame over the authored depth, so the authored amount
 * stays and the depth on every frame comes down: its keys at their share, or one held key for a rig that had none.
 */
function soften(beat: BeatLike, cinematic: AnyRecord, frames: number): boolean {
  const share = depthShare(parallaxOf(beat.animation, cinematic.depthAmount, frames));
  if (share >= 1) return false;
  const anim: BeatAnimation = { ...(beat.animation ?? {}) };
  const values = anim.values as AnyRecord | undefined;
  const authored = typeof cinematic.depthAmount === "number" ? cinematic.depthAmount : 0.4;
  const held = typeof values?.depthAmount === "number" ? values.depthAmount : authored;
  const keys = anim.depthAmount;
  anim.depthAmount =
    Array.isArray(keys) && keys.length
      ? keys.map((k) => ({ ...k, value: scaledDepth(k.value, share) }))
      : [key(0, scaledDepth(held, share), "linear")];
  if (values && "depthAmount" in values) {
    const rest = { ...values };
    delete rest.depthAmount;
    anim.values = rest as BeatAnimation["values"];
  }
  beat.animation = anim;
  return true;
}

function breathe(beat: BeatLike, frames: number, from: number, to: number): void {
  const anim: BeatAnimation = { ...(beat.animation ?? {}) };
  anim.depthAmount = [key(0, from), key(Math.max(1, frames - 1), to, "linear")];
  if (anim.values) {
    anim.values = { ...anim.values };
    delete anim.values.depthAmount;
  }
  beat.animation = anim;
}

/** How the light in the picture breathes, from what the shot says it is. Not used since 21 Dec 2026 (the Festival Cut
 *  draws no glows); kept with `practicalByPicture` in case they come back. */
export function practicalLight(spot: { x: number; y: number; color: string }, text: string): AnyRecord {
  const t = text.toLowerCase();
  let pulseSeconds = 4.5;
  let pulseAmount = 0.2;
  let intensity = 0.3;
  // Slow on purpose: a fast pulse reads as flicker, and flicker makes people feel sick.
  if (/\bneon|\bsign\b|signboard/.test(t)) [pulseSeconds, pulseAmount, intensity] = [2.6, 0.3, 0.34];
  else if (/candle|fire|flame|incense|lighter|\bmatch\b/.test(t)) [pulseSeconds, pulseAmount, intensity] = [2.2, 0.3, 0.34];
  else if (/vending|fluorescent|\btube\b|television|\btv\b|screen/.test(t)) [pulseSeconds, pulseAmount] = [3.5, 0.12];
  return { x: spot.x, y: spot.y, color: spot.color, intensity, size: 16, pulseSeconds, pulseAmount };
}

/** The id of the n-th piece a split shot becomes (piece 0 keeps the shot's own id, so its sounds stay anchored). */
export { cutawayPieceId };

/** Lays a shot's own camera keys over its new length (a moved cut), so the move still runs from its start to its end. */
function rescaleMove(beat: BeatLike, was: number, now: number): void {
  if (!beat.animation || was === now || was <= 1 || now <= 1) return;
  const k = (now - 1) / (was - 1);
  const animation: AnyRecord = { ...beat.animation };
  for (const [prop, keys] of Object.entries(animation)) {
    if (!Array.isArray(keys)) continue;
    animation[prop] = keys.map((key: AnyRecord) => (key && typeof key.frame === "number" ? { ...key, frame: Math.round(key.frame * k) } : key));
  }
  beat.animation = animation as BeatAnimation;
}

/** Moves the cut between two shots by `d` frames, keeping every subtitle where it was on the film's clock: a subtitle
 *  that now straddles the cut is split across it (one already split at the old cut is joined first). */
function moveCaptions(a: BeatLike, aLen: number, b: BeatLike, bLen: number, d: number): void {
  if (!Array.isArray(a.captions) && !Array.isArray(b.captions)) return;
  const all: AnyRecord[] = (a.captions ?? []).map((c) => ({ ...c }));
  for (const c of b.captions ?? []) {
    const at: AnyRecord = { ...c, inFrame: c.inFrame + aLen, outFrame: c.outFrame + aLen };
    const last = all[all.length - 1];
    if (last && last.text === at.text && last.outFrame === at.inFrame) last.outFrame = at.outFrame;
    else all.push(at);
  }
  const cut = aLen + d;
  const end = aLen + bLen;
  a.captions = all.filter((c) => c.inFrame < cut).map((c) => ({ ...c, outFrame: Math.min(c.outFrame, cut) })) as typeof a.captions;
  b.captions = all
    .filter((c) => c.outFrame > cut && c.inFrame < end)
    .map((c) => ({ ...c, inFrame: Math.max(c.inFrame, cut) - cut, outFrame: Math.min(c.outFrame, end) - cut })) as typeof b.captions;
}

/** A shot made shorter than a subtitle on it: the part past the new end goes onto the next shot, where the line plays
 *  on (an L-cut), so the subtitle keeps its time on the film's clock. */
function carryCaptions(a: BeatLike, cut: number, b: BeatLike | undefined, bLen: number): void {
  if (!Array.isArray(a.captions) || !a.captions.some((c) => c.outFrame > cut)) return;
  const over = a.captions
    .filter((c) => c.outFrame > cut && c.inFrame - cut < bLen)
    .map((c) => ({ ...c, inFrame: Math.max(c.inFrame, cut) - cut, outFrame: Math.min(c.outFrame - cut, bLen) }));
  a.captions = a.captions.filter((c) => c.inFrame < cut).map((c) => ({ ...c, outFrame: Math.min(c.outFrame, cut) })) as typeof a.captions;
  if (b && over.length) b.captions = [...over, ...(b.captions ?? [])] as typeof b.captions;
}

/**
 * Splits each listed shot at its cutaways: the shot plays, the cutaway takes over, the shot comes back. Captions
 * are split at the cuts; the route to the next scene moves to the last piece. Returns how many cutaways went in.
 */
function insertCutaways(story: StoryLike): number {
  const byBeat = new Map((DATA.inserts ?? []).map((i) => [i.beatId, i.cuts]));
  let added = 0;
  for (const scene of story.scenes) {
    const out: BeatLike[] = [];
    for (const beat of scene.dialogueBeats ?? []) {
      const cuts = byBeat.get(String(beat.id));
      const total = Math.round(Number(beat.durationFrames) || 0);
      if (!cuts?.length || total <= 0) {
        out.push(beat);
        continue;
      }
      // the first piece keeps the shot's move up to its cut (keys past its end are never reached); each other piece
      // gets a fresh camera from the festival's own pass
      const pieces = splitShot(beat, total, cuts, (n) => cutawayPieceId(String(beat.id), n), undefined, speakerLabel(story, beat.characterId));
      added += pieces.filter((p) => cuts.some((c) => c.picture === p.background)).length;
      out.push(...pieces);
    }
    scene.dialogueBeats = out;
  }
  return added;
}

/** Applies the festival finish to a copy of the Director's Export project. */
/** A card for the credits, in the look of the scene's own montage cards (its picture's depth and move come later). */
function creditBeat(template: BeatLike, card: FestivalCreditCard): BeatLike {
  const beat = clone(template) as AnyRecord;
  const cinematic: AnyRecord = { ...(beat.cinematic ?? {}) };
  for (const k of ["depthMap", "depthPlate", "depthCutouts", "depthAmount", "depthMotion", "depthSeconds", "depthDirection", "depthFocus", "focalPoint", "lights", "lightSource"]) delete cinematic[k];
  beat.cinematic = cinematic;
  delete beat.animation;
  delete beat.titleCard;
  delete beat.mergedBeatIds;
  beat.id = card.id;
  beat.background = card.picture;
  beat.captions = [];
  if (card.titleCard) {
    beat.titleCard = { ...card.titleCard };
    beat.text = card.titleCard.kicker ? `${card.titleCard.kicker}: ${card.titleCard.title}` : card.titleCard.title;
  } else {
    beat.text = "Closing montage";
  }
  return beat as BeatLike;
}

/** Re-times a scene so the film ends on the song's last note: its fill cards share the time the song has left. */
function runSceneToSongEnd(story: StoryLike, audio: AudioClip[], handoff: FestivalMusicHandoff, lengthOf: (f: Keyframe) => number): boolean {
  const run = handoff.runToEnd;
  const clip = audio.find((c) => c.id === handoff.clipId);
  const scene = story.scenes.find((sc) => sc.id === run?.sceneId);
  if (!run || !clip || !scene || !handoff.songMs || !scene.dialogueBeats?.length) return false;
  const start = new Map<string, number>();
  let at = 0;
  for (const f of buildKeyframes(story)) {
    start.set(String(f.beat.id), at);
    at += lengthOf(f);
  }
  const songStart = start.get(clip.anchorId);
  const sceneStart = start.get(String(scene.dialogueBeats[0].id));
  if (songStart === undefined || sceneStart === undefined) return false;
  // the song's last note falls at its start + its offset + what is left of the file after its in-point
  const left = Math.round(((handoff.songMs - clip.inMs + clip.offsetMs) / 1000) * FPS) - (sceneStart - songStart);
  const fill = scene.dialogueBeats.filter((b) => run.fill.includes(String(b.id)));
  const fixed = scene.dialogueBeats.filter((b) => !run.fill.includes(String(b.id))).reduce((t, b) => t + (Number(b.durationFrames) || 0), 0);
  const each = Math.floor((left - fixed) / Math.max(1, fill.length));
  if (!fill.length || each < 2 * FPS) return false;
  fill.forEach((b, i) => {
    b.durationFrames = i === fill.length - 1 ? left - fixed - each * (fill.length - 1) : each;
  });
  return true;
}

/**
 * `voiceSeconds` and `musicSeconds` are the measured lengths of the film's voices and songs (the app's own maps). The
 * finish times every shot the way the app plays it: a montage shot with a voice runs on that voice's length.
 */
export function applyFestivalFinish(
  exportProject: ProjectState,
  voiceSeconds?: ReadonlyMap<string, number>,
  musicSeconds?: ReadonlyMap<string, number>,
  /** for tests: entries that replace the festival data's own for this call (e.g. a retimeShots or moveCuts to try) */
  data?: Partial<FestivalData>,
): { project: ProjectState; report: FestivalReport } {
  if (!data) return finish(exportProject, voiceSeconds, musicSeconds);
  const saved = DATA;
  DATA = { ...saved, ...data };
  try {
    return finish(exportProject, voiceSeconds, musicSeconds);
  } finally {
    DATA = saved;
  }
}

function finish(
  exportProject: ProjectState,
  voiceSeconds?: ReadonlyMap<string, number>,
  musicSeconds?: ReadonlyMap<string, number>,
): { project: ProjectState; report: FestivalReport } {
  const story: StoryLike = clone(exportProject.story);
  // The film's clock is the app's: a montage shot with a voice runs on its measured length (playedFrames), not on a
  // guess from its words.
  const voices: ReadonlyMap<string, number> = voiceSeconds?.size ? new Map([...BUNDLED_VOICE_SECONDS, ...voiceSeconds]) : BUNDLED_VOICE_SECONDS;
  const lengthOf = (f: Keyframe): number => playedFrames(f, voices);
  const report: FestivalReport = {
    depthAdded: 0,
    depthKept: 0,
    depthSoftened: 0,
    cutoutShots: 0,
    dollyRebased: 0,
    movesAdded: 0,
    handheldShots: 0,
    videoShots: 0,
    picturesReplaced: 0,
    soundsAdded: 0,
    soundsRemoved: 0,
    cutawaysAdded: 0,
    gradesRemoved: 0,
    noirLightingRemoved: 0,
    vignettesRemoved: 0,
    grainRemoved: 0,
    lightEffectsRemoved: 0,
    particlesRemoved: 0,
    retimeRefused: [],
    moveCutsRefused: [],
    warnings: [],
  };
  // Running order: a scene the festival leaves out is gone, and nothing leads to it.
  const dropped = new Set(DATA.dropScenes ?? []);
  if (dropped.size) {
    story.scenes = story.scenes.filter((scene) => !dropped.has(String(scene.id)));
    for (const scene of story.scenes) {
      if (dropped.has(String(scene.autoAdvanceTargetSceneId))) delete scene.autoAdvanceTargetSceneId;
      if (scene.choices) scene.choices = scene.choices.filter((c) => !dropped.has(String(c.targetSceneId)));
      for (const beat of scene.dialogueBeats ?? []) {
        if (dropped.has(String(beat.afterBeatTargetSceneId))) delete beat.afterBeatTargetSceneId;
      }
    }
  }
  // A line taken out of the mix takes its subtitle with it; a rewritten line brings its new words.
  for (const scene of story.scenes) {
    const title = DATA.sceneTitles?.[String(scene.id)];
    if (title) scene.title = title;
    for (const beat of scene.dialogueBeats ?? []) {
      const patch = DATA.textPatches?.[String(beat.id)];
      if (patch?.text !== undefined) beat.text = patch.text;
      if (patch?.captions) beat.captions = patch.captions.map((c) => ({ ...c })) as typeof beat.captions;
      const gone = DATA.removeCaptions?.[String(beat.id)];
      if (gone?.length && Array.isArray(beat.captions)) beat.captions = beat.captions.filter((c) => !gone.includes(String(c.text)));
    }
  }
  // A scene played longer (the opening titles, to hear more of the theme): every shot keeps its share of the new length.
  for (const scene of story.scenes) {
    const total = DATA.retimeScenes?.[String(scene.id)];
    const beats = scene.dialogueBeats ?? [];
    const was = beats.reduce((t, b) => t + Math.round(Number(b.durationFrames) || 0), 0);
    if (!total || !was) continue;
    let left = total;
    beats.forEach((beat, k) => {
      const frames = k === beats.length - 1 ? left : Math.round((Math.round(Number(beat.durationFrames) || 0) * total) / was);
      beat.durationFrames = frames;
      left -= frames;
    });
  }
  // How far into its shot each line and effect ends, in frames: what a shorter shot must not cut.
  const removedIds = new Set(DATA.removeClips ?? []);
  const soundEnds = (shot: string): { id: string; end: number }[] => {
    const ends: { id: string; end: number }[] = [];
    for (const raw of exportProject.audioClips ?? []) {
      if (removedIds.has(raw.id)) continue;
      const clip = DATA.clipPatches?.[raw.id] ? { ...raw, ...DATA.clipPatches[raw.id] } : raw;
      if (clip.anchorId === shot && (clip.lane === "voice" || clip.lane === "sfx")) ends.push({ id: clip.id, end: ((clip.offsetMs + clip.durationMs) / 1000) * FPS });
    }
    for (const sound of [...(DATA.sfx ?? []), ...(DATA.voices ?? [])]) {
      if (sound.anchorId !== shot || sound.untilAnchorId || sound.loop) continue;
      const ms = Math.min(sound.maxMs ?? Infinity, (sound.fileMs ?? 0) - (sound.inMs ?? 0));
      if (ms > 0 && Number.isFinite(ms)) ends.push({ id: sound.id, end: (((sound.offsetMs ?? 0) + ms) / 1000) * FPS });
    }
    return ends;
  };
  // A single shot played longer or shorter (to fit a video take): only it changes; the sound section below keeps the
  // music and ambience laid across it ending on the same picture. A montage shot gets a length of its own here.
  const retimedMs = new Map<string, { wasMs: number; deltaMs: number }>();
  if (DATA.retimeShots && Object.keys(DATA.retimeShots).length) {
    const list = buildKeyframes(story);
    const played = new Map(list.map((f) => [String(f.beat.id), lengthOf(f)]));
    const nextOf = new Map(list.map((f, i) => [String(f.beat.id), list[i + 1]]));
    const lCuts = new Set(DATA.lCuts ?? []);
    for (const scene of story.scenes) for (const beat of scene.dialogueBeats ?? []) {
      const id = String(beat.id);
      const frames = Math.round(Number(DATA.retimeShots[id]) || 0);
      const was = played.get(id) ?? Math.round(Number(beat.durationFrames) || 0);
      if (!(frames > 0) || !was || frames === was) continue;
      if (frames < was) {
        // a line or effect that ended inside the shot must still end inside it (one already running on is an L-cut)
        const cut = soundEnds(id).filter((sound) => sound.end <= was + 0.5 && sound.end > frames + 0.5 && !lCuts.has(sound.id));
        if (cut.length) {
          report.retimeRefused.push(`${id}: ${cut.map((sound) => `${sound.id} ends at frame ${Math.round(sound.end)}`).join(", ")}, past the new end (${frames}); list it in lCuts to let it run on`);
          continue;
        }
      }
      retimedMs.set(id, { wasMs: (was / FPS) * 1000, deltaMs: ((frames - was) / FPS) * 1000 });
      const next = nextOf.get(id);
      if (frames < was) carryCaptions(beat, frames, next?.beat, next ? lengthOf(next) : 0);
      beat.durationFrames = frames;
    }
  }
  // A cut moved: the shot ends sooner or later and the next one starts then, taking up the difference, so the film
  // keeps its length. The next shot's sounds and subtitles stay where they were on the film's clock.
  const startMoved = new Map<string, number>();
  if (DATA.moveCuts && Object.keys(DATA.moveCuts).length) {
    const inserted = new Set((DATA.inserts ?? []).map((i) => i.beatId));
    const played = buildKeyframes(story);
    for (const [id, raw] of Object.entries(DATA.moveCuts)) {
      const d = Math.round(Number(raw) || 0);
      if (!d) continue;
      const i = played.findIndex((f) => String(f.beat.id) === id);
      const a = played[i];
      const b = played[i + 1];
      if (!a || !b) {
        report.moveCutsRefused.push(`${id}: ${a ? "it is the film's last shot" : "there is no such shot"}`);
        continue;
      }
      const bId = String(b.beat.id);
      const aLen = lengthOf(a);
      const bLen = lengthOf(b);
      const why =
        DATA.videoShots?.[bId] || String(b.picture ?? "").startsWith("video:")
          ? `the next shot (${bId}) is a video clip, which would fall out of step with its sound`
          : b.picture && b.picture === a.picture
            ? `the next shot (${bId}) shows the same picture: make one take across both instead`
            : inserted.has(bId)
              ? `the next shot (${bId}) is cut up by inserts`
              : aLen + d < MIN_CLIP_FRAMES || bLen - d < MIN_CLIP_FRAMES
                ? `a shot would be shorter than ${MIN_CLIP_FRAMES} frames`
                : "";
      if (why) {
        report.moveCutsRefused.push(`${id}: ${why}`);
        continue;
      }
      rescaleMove(a.beat, aLen, aLen + d);
      rescaleMove(b.beat, bLen, bLen - d);
      moveCaptions(a.beat, aLen, b.beat, bLen, d);
      a.beat.durationFrames = aLen + d;
      b.beat.durationFrames = bLen - d;
      startMoved.set(bId, (startMoved.get(bId) ?? 0) + d);
    }
  }
  report.cutawaysAdded = insertCutaways(story);

  // Credits: the festival's own cards join the scene, after the card each names, in the look of its montage.
  const credits = DATA.creditCards;
  const creditScene = credits ? story.scenes.find((sc) => sc.id === credits.sceneId) : undefined;
  if (credits && creditScene?.dialogueBeats?.length) {
    const list = creditScene.dialogueBeats;
    const template = list[list.length - 1];
    for (const card of credits.cards) {
      const at = card.after ? list.findIndex((b) => String(b.id) === card.after) : -1;
      list.splice(at >= 0 ? at + 1 : list.length, 0, creditBeat(template, card));
    }
  }
  // ...and the closing song plays to its last note: the credits run as long as it has left.
  for (const handoff of DATA.musicHandoffs ?? []) runSceneToSongEnd(story, exportProject.audioClips ?? [], handoff, lengthOf);

  // Every shot's real length as the app plays it (a montage shot has no durationFrames: it runs on its voice, or its
  // delay), in play order.
  const keyframes = buildKeyframes(story);
  const framesOf = new Map<string, number>();
  const order: string[] = [];
  for (const frame of keyframes) {
    const id = String(frame.beat.id);
    framesOf.set(id, lengthOf(frame));
    order.push(id);
  }

  for (const scene of story.scenes) {
    const handheld = HANDHELD_SCENES.test(String(scene.id));
    for (const beat of scene.dialogueBeats ?? []) {
      // Credits: a card can say something else (the cast's maker; no tagline on the title).
      const card = DATA.titleCards?.[String(beat.id)];
      if (card === null) {
        delete beat.titleCard;
        if (beat !== scene.dialogueBeats?.[0]) for (const k of ["backgroundTransition", "backgroundTransitionSpeed", "transitionAlignment"]) delete (beat as AnyRecord)[k];
      }
      if (card) {
        beat.titleCard = { ...card };
        beat.text = card.kicker ? `${card.kicker}: ${card.title}` : card.title;
      }
      const pic = typeof beat.background === "string" ? beat.background : "";
      if (!pic.startsWith("/film/img/") && !beat.gap && beat.cinematic?.depthMap) {
        // a director's rig on a library picture: nothing else is finished here, but its depth plays at its share
        const rig: AnyRecord = { ...beat.cinematic };
        const length = Math.max(1, framesOf.get(String(beat.id)) ?? Math.round(Number(beat.durationFrames) || 0));
        if (soften(beat, rig, length)) report.depthSoftened += 1;
        beat.cinematic = rig;
      }
      // A clip plays in its own framing: the app adds no camera move to it, since a take that moves its own camera would
      // get two moves, and the shot's push would jump wherever two shots of one take meet (the user, Dec 2026: "better
      // bypass camera movements on video files"). This covers a cutaway piece that plays a clip; a video shot is below.
      if (pic.startsWith("video:")) delete beat.animation;
      // A recreated still (asset:) is left as it is, unless it is given a real clip or its own
      // picture (shotPictures): then it plays like any video shot, or like any still.
      const givenOnAsset = pic.startsWith("asset:") && Boolean(DATA.videoShots?.[String(beat.id)] ?? DATA.shotPictures?.[String(beat.id)]);
      if ((!pic.startsWith("/film/img/") && !givenOnAsset) || beat.gap) continue;
      const id = String(beat.id);
      const frames = Math.max(1, framesOf.get(id) ?? Math.round(Number(beat.durationFrames) || 0));
      const cinematic: AnyRecord = { ...(beat.cinematic ?? {}) };

      // Motion: a real clip made from this picture. A video shot has no depth or cut-outs of its own, and no camera
      // move: the clip plays in its own framing (see above).
      const video = DATA.videoShots?.[id];
      if (video) {
        beat.background = `video:${video}`;
        for (const k of ["depthMap", "depthPlate", "depthCutouts", "depthAmount", "depthMotion", "depthFocus"]) delete cinematic[k];
        cinematic.mode = "static";
        delete beat.animation;
        report.videoShots += 1;
        beat.cinematic = cinematic;
        continue;
      }

      // Pictures: a shot's own picture, or a repaired still in place of a faulty one (its depth map is looked up for the
      // new picture).
      const repaired = DATA.shotPictures?.[id] ?? DATA.pictureReplacements[pic];
      if (repaired) {
        beat.background = repaired;
        report.picturesReplaced += 1;
      }
      const shown = repaired ?? pic;

      if (repaired && cinematic.depthMap) {
        // A rig drawn on the faulty picture (its plate and cut-outs are slices of it) would paint the old picture
        // over the repaired one: the shot keeps its depth amount and move, on the repaired picture's own map.
        delete cinematic.depthPlate;
        delete cinematic.depthCutouts;
        const map = DATA.depthByPicture[shown];
        if (map) cinematic.depthMap = map;
        else delete cinematic.depthMap;
        if (soften(beat, cinematic, frames)) report.depthSoftened += 1;
        report.depthKept += 1;
        beat.cinematic = cinematic;
        continue;
      }
      if (cinematic.depthMap) {
        // The director's own rig: its camera is never touched; its depth keeps its near layers within MAX_PARALLAX.
        if (soften(beat, cinematic, frames)) report.depthSoftened += 1;
        report.depthKept += 1;
        beat.cinematic = cinematic;
        continue;
      }

      if (cinematic.mode === "dolly-zoom") {
        beat.cinematic = cinematic;
        continue;
      }
      if (!hasMove(beat.animation)) {
        addMove(beat, frames);
        report.movesAdded += 1;
      }
      if (handheld) {
        const own = beat.animation ?? {};
        const animation = handheldAnimation({
          durationFrames: frames,
          ...HANDHELD,
          seed: id,
          base: own,
          basePoseAt: (f) => ({
            zoom: valueAt(own.zoom, f, 1),
            x: valueAt(own.x, f, 0),
            y: valueAt(own.y, f, 0),
            rotation: valueAt(own.rotation, f, 0),
          }),
        });
        if (animation) {
          beat.animation = animation;
          report.handheldShots += 1;
        }
      }

      const cutout = DATA.cutoutsByPicture?.[shown];
      const depthMap = cutout?.depthMap ?? DATA.depthByPicture[shown];
      if (depthMap) {
        if (cinematic.mode === "dolly") report.dollyRebased += 1;
        cinematic.mode = "static";
        cinematic.depthMap = depthMap;
        cinematic.depthMotion = "push";
        const [from, to] = cutout ? [FESTIVAL_CUTOUT_DEPTH_START, FESTIVAL_CUTOUT_DEPTH_END] : [FESTIVAL_DEPTH_START, FESTIVAL_DEPTH_END];
        if (cutout) {
          cinematic.depthPlate = cutout.depthPlate;
          cinematic.depthCutouts = cutout.depthCutouts.slice(0, MAX_CUTOUTS);
          report.cutoutShots += 1;
        }
        // The authored amount is the top of the range; the depth breathes up to it across the shot, at the share that
        // keeps the near layers within MAX_PARALLAX of the background (a big push takes less depth than a slow one).
        cinematic.depthAmount = to;
        breathe(beat, frames, from, to);
        const share = depthShare(parallaxOf(beat.animation, to, frames));
        if (share < 1) {
          breathe(beat, frames, scaledDepth(from, share), scaledDepth(to, share));
          report.depthSoftened += 1;
        }
        report.depthAdded += 1;
      }
      beat.cinematic = cinematic;
    }
  }

  // Look: no colour grade, noir lighting, vignette, grain, light shafts, light effects or particles anywhere in the
  // Festival Cut, so every picture and clip plays in its own colours, light and weather. Every scene and every shot
  // (video, card and cutaway too) loses them: a shot with no settings of its own plays its scene's.
  for (const scene of story.scenes) {
    if (scene.cinematic) scene.cinematic = plainLook(scene.cinematic, report);
    noParticles(scene, true, report);
    for (const beat of scene.dialogueBeats ?? []) {
      if (beat.cinematic) beat.cinematic = plainLook(beat.cinematic, report);
      noParticles(beat, false, report);
    }
  }

  // Each shot's start, on the festival's clock.
  const startMs = new Map<string, number>();
  let elapsed = 0;
  for (const id of order) {
    startMs.set(id, (elapsed / FPS) * 1000);
    elapsed += framesOf.get(id) ?? 0;
  }
  const filmEndMs = (elapsed / FPS) * 1000;
  // Music or ambience the export lays across a retimed shot plays on, or is trimmed, by the time the shot gained or
  // lost, so it still ends on the same picture; one that ended in the time a shorter shot lost ends with the shot.
  // (Voices and effects belong to their own shots and move with them.)
  // A clip that ends exactly on a retimed shot's old end ends in that shot, not past it: compare past the float noise
  // of adding up the shots' starts (the inn's ambience once gained the next shot's 2 frames by 0.0000000003 ms).
  const NOISE_MS = 1e-6;
  const acrossRetimed = (clip: AudioClip): number => {
    if (clip.lane !== "music" && clip.lane !== "ambience") return 0;
    const from = (startMs.get(clip.anchorId) ?? NaN) + clip.offsetMs;
    let delta = 0;
    // A shot before the clip's own has moved the clip already, start and end: one that starts on the cut after a
    // shortened shot loses nothing (the inn's hum once lost the frame the arriving cars' shot gave up before it).
    for (const id of order.slice(Math.max(0, order.indexOf(clip.anchorId)))) {
      const shot = retimedMs.get(id);
      if (!shot || !(from >= 0)) continue;
      const wasEnd = (startMs.get(id) ?? 0) + shot.wasMs - from;
      const nowEnd = wasEnd + shot.deltaMs;
      const end = clip.durationMs + delta;
      if (wasEnd > 0 && end > wasEnd + NOISE_MS) delta += shot.deltaMs;
      else if (shot.deltaMs < 0 && nowEnd >= 0 && end > nowEnd + NOISE_MS) delta += nowEnd - end;
    }
    return Math.round(delta);
  };
  // A shot whose start a moved cut shifted: its own sounds keep their time on the film's clock.
  const movedMs = (anchorId: string): number => ((startMoved.get(anchorId) ?? 0) / FPS) * 1000;
  // Sound: the export's mix, less what the festival replaces, plus its own.
  const removed = new Set(DATA.removeClips ?? []);
  const patches = DATA.clipPatches ?? {};
  const audioClips: AudioClip[] = [];
  for (const clip of exportProject.audioClips ?? []) {
    if (removed.has(clip.id)) {
      report.soundsRemoved += 1;
      continue;
    }
    const patchedOnly = patches[clip.id] ? { ...clip, ...patches[clip.id] } : clip;
    const delta = acrossRetimed(patchedOnly);
    if (delta < 0 && patchedOnly.lane === "music") {
      // a song trimmed: say so if it played to its last note
      const fileMs = (musicSeconds?.get(patchedOnly.src) ?? NaN) * 1000;
      if (!(fileMs > 0) || patchedOnly.inMs + patchedOnly.durationMs >= fileMs - 100) {
        report.warnings.push(`${patchedOnly.id} (${patchedOnly.src}): a shorter shot trims ${-delta} ms off its end${fileMs > 0 ? ", cutting the song's last note" : ""}`);
      }
    }
    const moved = movedMs(patchedOnly.anchorId);
    const patched = delta || moved ? { ...patchedOnly, durationMs: patchedOnly.durationMs + delta, offsetMs: patchedOnly.offsetMs - moved } : patchedOnly;
    // Dialogue at one level: each line is brought toward the film's median loudness, on top of the director's own
    // gain for the clip (a line set quieter on purpose stays quieter).
    const db = clip.lane === "voice" ? DATA.voiceGainDb?.[clip.src] : undefined;
    audioClips.push(db ? { ...patched, gain: Math.round(patched.gain * 10 ** (db / 20) * 1000) / 1000 } : patched);
  }
  const spanMs = (from: string, until: string): number => {
    const a = order.indexOf(from);
    const b = order.indexOf(until);
    if (a < 0 || b < a) return 0;
    let frames = 0;
    for (let i = a; i <= b; i += 1) frames += framesOf.get(order[i]) ?? 0;
    return (frames / FPS) * 1000;
  };
  for (const sound of [...(DATA.sfx ?? []), ...(DATA.ambience ?? []), ...(DATA.music ?? []), ...(DATA.voices ?? [])]) {
    if (!framesOf.has(sound.anchorId)) continue;
    const offsetMs = (sound.offsetMs ?? 0) - movedMs(sound.anchorId);
    const inMs = sound.inMs ?? 0;
    let durationMs = sound.untilAnchorId ? spanMs(sound.anchorId, sound.untilAnchorId) - offsetMs : (sound.fileMs ?? 0) - inMs;
    if (!sound.loop && sound.fileMs) durationMs = Math.min(durationMs, sound.fileMs - inMs);
    if (sound.maxMs) durationMs = Math.min(durationMs, sound.maxMs);
    if (!(durationMs > 0)) continue;
    audioClips.push({
      id: sound.id,
      lane: sound.lane,
      src: sound.src,
      anchorId: sound.anchorId,
      offsetMs,
      inMs,
      durationMs: Math.round(durationMs),
      gain: sound.gain,
      fadeInMs: sound.fadeInMs ?? 0,
      fadeOutMs: sound.fadeOutMs ?? 0,
      loop: Boolean(sound.loop),
    });
    report.soundsAdded += 1;
  }

  // Music: a song the export plays low under the last scene comes up to full for the credits. Its clip plays on to the
  // hand-over and crossfades into the same song, in step (so the crossfade is a pure rise in level), which runs to the
  // film's last frame and fades out with it.
  for (const handoff of DATA.musicHandoffs ?? []) {
    const index = audioClips.findIndex((c) => c.id === handoff.clipId);
    const from = startMs.get(handoff.atAnchorId);
    if (index < 0 || from === undefined) continue;
    const clip = audioClips[index];
    const into = from - ((startMs.get(clip.anchorId) ?? 0) + clip.offsetMs);
    if (!(into > 0) || into >= clip.durationMs) continue;
    audioClips[index] = { ...clip, durationMs: Math.round(into + handoff.fadeMs), fadeOutMs: handoff.fadeMs };
    audioClips.push({
      ...clip,
      id: `${clip.id}~up`,
      anchorId: handoff.atAnchorId,
      offsetMs: 0,
      inMs: Math.round(clip.inMs + into),
      durationMs: Math.round(Math.min(filmEndMs - from, (handoff.songMs ? handoff.songMs - clip.inMs : clip.durationMs) - into)),
      gain: handoff.gain,
      fadeInMs: handoff.fadeMs,
      fadeOutMs: handoff.fadeOutMs,
      loop: false,
    });
    report.soundsAdded += 1;
  }

  // Music that draws back under a sound of the scene: points on the song's own volume curve, so the editor shows them.
  for (const dip of DATA.musicDips ?? []) {
    const index = audioClips.findIndex((c) => c.id === dip.clipId);
    const [from, to] = [startMs.get(dip.fromAnchorId), startMs.get(dip.toAnchorId)];
    if (index < 0 || from === undefined || to === undefined) continue;
    const clip = audioClips[index];
    const clipStart = (startMs.get(clip.anchorId) ?? 0) + clip.offsetMs;
    const down = Math.round(from + (dip.fromMs ?? 0) - clipStart);
    const up = Math.round(to + (dip.toMs ?? 0) - clipStart);
    const [low, back] = [down + dip.downMs, up + dip.upMs];
    if (!(down >= 0 && low <= up && back <= clip.durationMs)) {
      report.warnings.push(`${clip.id}: its dip from ${dip.fromAnchorId} to ${dip.toAnchorId} doesn't fit inside it`);
      continue;
    }
    const level = (ms: number) => volumeScaleAtMs(clip, ms);
    const keys = clip.volumeKeys?.length ? clip.volumeKeys : [{ atMs: 0, gain: 1 }];
    audioClips[index] = {
      ...clip,
      volumeKeys: [
        ...keys.filter((k) => k.atMs < down),
        { atMs: down, gain: level(down) },
        { atMs: low, gain: level(low) * dip.gain },
        ...keys.filter((k) => k.atMs > low && k.atMs < up).map((k) => ({ ...k, gain: k.gain * dip.gain })),
        { atMs: up, gain: level(up) * dip.gain },
        { atMs: back, gain: level(back) },
        ...keys.filter((k) => k.atMs > back),
      ],
    };
  }

  return { project: { ...exportProject, story, audioClips, updatedAt: Date.now() }, report };
}

export const FESTIVAL_DATA = BASE_DATA;

/** Bump when the finishing code changes in a way the data does not show. */
export const FESTIVAL_CODE_VERSION = 11;
