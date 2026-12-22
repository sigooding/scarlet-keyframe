/**
 * Keeping a playing clip in step with the song (the viewer's video while the transport runs).
 *
 * A clip plays by itself and is only steered (see CinematicPreview's ShotLayer). Measured in Chromium on the I See
 * music video (Dec 2026), the old steering left every clip 60–120 ms behind the song when its shot began and still
 * 30–45 ms behind after five seconds, enough to see on a singer's lips:
 * - a clip that is not loaded yet takes 0.1–0.2 s to start once asked to play, and it was started level with the song;
 * - the steering closed half the gap a second (2–3% faster), so it took seconds to catch up;
 * - it was aimed at the frame the screen was drawn for, which the song has already left by the time React renders.
 *
 * So now:
 * - the next clip is set up out of sight shortly before its cut (CLIP_STANDBY_FRAMES), loaded and held at its first
 *   frame, and started there at the cut without a seek (a seek holds the picture for 30–100 ms);
 * - a clip that has to seek starts ahead by the time that takes here, learnt from each start, apart for a clip that is
 *   ready ("seek") and one that has to load ("cold");
 * - the speed leans harder (the same 8% at most), and aims at the song as heard now: between the frames the screen
 *   is drawn for, and after the speakers' delay (when play is pressed, a clip waits for the song to be heard).
 */

/** How a clip is started: from where it stands, already decoded ("warm"); after a seek in a clip that is ready
 *  ("seek"); or after a seek in a clip still loading ("cold"). */
export type ClipStartKind = "warm" | "seek" | "cold";

/** The share of a gap a playing clip's speed closes each second. */
export const CLIP_STEER_GAIN = 1.5;
/** The most a playing clip's speed is changed to close a gap: 8%, which is not seen. */
export const CLIP_STEER_MAX = 0.08;
/** The first guess at how long each kind of start takes once asked to play, in seconds. Each start corrects it. */
export const CLIP_START_LEAD_DEFAULT_SEC: Readonly<Record<ClipStartKind, number>> = { warm: 0, seek: 0.05, cold: 0.15 };
/** The most a clip is started ahead of the song. */
export const CLIP_START_LEAD_MAX_SEC = 0.3;
/** A clip that is ready starts where it stands if it would come in at most this far behind the song (a frame)... */
export const CLIP_WARM_START_BEHIND_SEC = 1 / 24;
/** ...or this far ahead of it (two frames; a picture a little ahead of its sound is the gap least seen). A seek would
 *  hold the picture for longer than such a gap is worth, and the speed closes it instead. */
export const CLIP_WARM_START_AHEAD_SEC = 2 / 24;
/** How far the song heard may have run on past the frame the screen was drawn for and still be followed. Further
 *  than this the render is far behind (or the clock was just moved), and is counted as this. */
export const CLIP_CLOCK_AHEAD_MAX_SEC = 0.12;
/** How far the song heard may be behind the frame drawn (the speakers' delay) and still be followed. */
export const CLIP_CLOCK_BEHIND_MAX_SEC = 0.3;
/** The longest a clip waits for the song to be heard before it starts anyway. */
export const CLIP_START_WAIT_MAX_MS = 400;
/** How long before a cut to a clip the viewer sets that clip up out of sight (36 frames: 1.5 s at 24 fps), so it is
 *  loaded and ready at the cut. */
export const CLIP_STANDBY_FRAMES = 36;
/** How much of what one start showed goes into the next start's lead. */
const LEARN_RATE = 0.6;

/** The speed for a playing clip that is `driftSec` ahead (+) of or behind (−) the song. */
export function steeredRate(nativeRate: number, driftSec: number): number {
  if (!Number.isFinite(driftSec)) return nativeRate;
  const lean = Math.max(-CLIP_STEER_MAX, Math.min(CLIP_STEER_MAX, -driftSec * CLIP_STEER_GAIN));
  return nativeRate * (1 + lean);
}

const leads: Record<ClipStartKind, number> = { ...CLIP_START_LEAD_DEFAULT_SEC };

/** How far ahead of the song (in seconds of real time) a clip started this way is started, to come in level with it. */
export function clipStartLeadSec(kind: ClipStartKind): number {
  return leads[kind];
}

/**
 * Where to start a paused clip, given where the song is in the clip (`songSec`) and where the clip stands. A clip
 * that is ready and close enough starts where it stands ("warm"); any other seeks to the song plus the lead of its
 * kind of start.
 */
export function planClipStart(opts: {
  songSec: number;
  currentSec: number;
  ready: boolean;
  rate: number;
  endSec: number;
}): { kind: ClipStartKind; atSec: number } {
  const { songSec, currentSec, ready, rate, endSec } = opts;
  // A seek lands somewhere in the clip: not before its first frame (the song heard can still be in the shot before).
  const seekTo = (lead: number) => Math.max(0, Math.min(endSec, songSec + lead * rate));
  if (!ready) return { kind: "cold", atSec: seekTo(leads.cold) };
  const comesIn = currentSec - (songSec + leads.warm * rate); // + ahead of the song, − behind it
  if (comesIn >= -CLIP_WARM_START_BEHIND_SEC * rate && comesIn <= CLIP_WARM_START_AHEAD_SEC * rate) {
    return { kind: "warm", atSec: currentSec };
  }
  return { kind: "seek", atSec: seekTo(leads.seek) };
}

/**
 * A clip started at `startSec` when the song stood at `songSec` (both in the clip's seconds) was then seen running
 * `driftSec` ahead (+) of or behind (−) the song: it took `(startSec − songSec − driftSec) / rate` seconds to get
 * going. The next start of that kind leads by about that. Returns the new lead.
 */
export function learnClipStart(kind: ClipStartKind, startSec: number, songSec: number, driftSec: number, rate = 1): number {
  const took = (startSec - songSec - driftSec) / (rate > 0 ? rate : 1);
  if (!Number.isFinite(took)) return leads[kind];
  leads[kind] = Math.max(0, Math.min(CLIP_START_LEAD_MAX_SEC, leads[kind] + LEARN_RATE * (took - leads[kind])));
  return leads[kind];
}

/** Back to the first guesses (tests). */
export function resetClipStartLeads(): void {
  Object.assign(leads, CLIP_START_LEAD_DEFAULT_SEC);
}

/**
 * Where the song heard is against the start of `frame` (the frame the screen was drawn for), in seconds: + it has run
 * on past it, − it is still behind it (the speakers' delay). 0 when the song's clock is not known; within
 * −CLIP_CLOCK_BEHIND_MAX_SEC … +CLIP_CLOCK_AHEAD_MAX_SEC.
 */
export function clockOffsetSec(liveSec: number | undefined, frame: number | undefined, fps: number): number {
  if (liveSec === undefined || frame === undefined || !Number.isFinite(liveSec) || !Number.isFinite(frame) || fps <= 0) {
    return 0;
  }
  const offset = liveSec - frame / fps;
  return Math.max(-CLIP_CLOCK_BEHIND_MAX_SEC, Math.min(CLIP_CLOCK_AHEAD_MAX_SEC, offset));
}
