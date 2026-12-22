import { afterEach, describe, expect, it } from "vitest";
import {
  CLIP_CLOCK_AHEAD_MAX_SEC,
  CLIP_CLOCK_BEHIND_MAX_SEC,
  CLIP_START_LEAD_DEFAULT_SEC,
  CLIP_START_LEAD_MAX_SEC,
  CLIP_STEER_MAX,
  CLIP_WARM_START_AHEAD_SEC,
  CLIP_WARM_START_BEHIND_SEC,
  clipStartLeadSec,
  clockOffsetSec,
  learnClipStart,
  planClipStart,
  resetClipStartLeads,
  steeredRate,
} from "./clipSync";

afterEach(() => resetClipStartLeads());

describe("keeping a playing clip in step with the song", () => {
  it("speeds a clip that is behind and slows one that is ahead, never by more than 8%", () => {
    expect(steeredRate(1, 0)).toBe(1);
    // 30 ms behind: about 4.5% faster, so the gap closes in well under a second.
    expect(steeredRate(1, -0.03)).toBeCloseTo(1.045, 3);
    expect(steeredRate(1, 0.03)).toBeCloseTo(0.955, 3);
    // Far out of step: capped.
    expect(steeredRate(1, -0.2)).toBeCloseTo(1 + CLIP_STEER_MAX, 6);
    expect(steeredRate(1, 0.2)).toBeCloseTo(1 - CLIP_STEER_MAX, 6);
    // At double speed the lean scales with the speed.
    expect(steeredRate(2, -0.2)).toBeCloseTo(2 * (1 + CLIP_STEER_MAX), 6);
    expect(steeredRate(1, Number.NaN)).toBe(1);
  });

  it("starts a ready clip where it stands, and seeks one that is not ready or stands too far off", () => {
    const { seek, cold } = CLIP_START_LEAD_DEFAULT_SEC;
    // The next clip, held at its first frame and ready, at its cut: the song heard is 30 ms short of the cut (the
    // speakers' delay), so it comes in a little ahead. No seek.
    expect(planClipStart({ songSec: -0.03, currentSec: 0, ready: true, rate: 1, endSec: 5 })).toEqual({
      kind: "warm",
      atSec: 0,
    });
    // The render of the cut came late and the song is 30 ms into the shot: under a frame behind, still no seek.
    expect(planClipStart({ songSec: 0.03, currentSec: 0, ready: true, rate: 1, endSec: 5 }).kind).toBe("warm");
    // More than a frame behind (play pressed, and the editor was busy): a seek, which is quick in a ready clip.
    expect(planClipStart({ songSec: CLIP_WARM_START_BEHIND_SEC + 0.01, currentSec: 0, ready: true, rate: 1, endSec: 5 })).toEqual({
      kind: "seek",
      atSec: CLIP_WARM_START_BEHIND_SEC + 0.01 + seek,
    });
    // More than two frames ahead: a seek too.
    expect(planClipStart({ songSec: 2, currentSec: 2 + CLIP_WARM_START_AHEAD_SEC + 0.01, ready: true, rate: 1, endSec: 5 }).kind).toBe("seek");
    // Not loaded yet: it seeks ahead by the longer lead of a clip that has to load.
    expect(planClipStart({ songSec: 0.01, currentSec: 0, ready: false, rate: 1, endSec: 5 })).toEqual({
      kind: "cold",
      atSec: 0.01 + cold,
    });
    // Never past the clip's end, nor before its first frame.
    expect(planClipStart({ songSec: 4.98, currentSec: 0, ready: false, rate: 1, endSec: 5 }).atSec).toBe(5);
    expect(planClipStart({ songSec: -0.25, currentSec: 0, ready: false, rate: 1, endSec: 5 }).atSec).toBe(0);
  });

  it("learns how long each kind of start takes, and leads by it", () => {
    expect(clipStartLeadSec("warm")).toBe(CLIP_START_LEAD_DEFAULT_SEC.warm);
    expect(clipStartLeadSec("seek")).toBe(CLIP_START_LEAD_DEFAULT_SEC.seek);
    // Loads that really take 0.18 s: asked to start at song + lead, each comes in (lead − 0.18) off. The lead settles
    // near 0.18 s, and the other kinds are untouched.
    for (let i = 0; i < 30; i += 1) {
      const lead = clipStartLeadSec("cold");
      learnClipStart("cold", 1 + lead, 1, lead - 0.18);
    }
    expect(clipStartLeadSec("cold")).toBeCloseTo(0.18, 3);
    expect(clipStartLeadSec("warm")).toBe(CLIP_START_LEAD_DEFAULT_SEC.warm);
    expect(clipStartLeadSec("seek")).toBe(CLIP_START_LEAD_DEFAULT_SEC.seek);
    // A warm start from 0.03 s with the song at 0.01 s, seen 5 ms ahead: it took 15 ms.
    learnClipStart("warm", 0.03, 0.01, 0.005);
    expect(clipStartLeadSec("warm")).toBeCloseTo(0.6 * 0.015, 6);
    // At double speed, the same clip-seconds gap is half the real time.
    resetClipStartLeads();
    learnClipStart("seek", 0.2, 0, 0, 2);
    expect(clipStartLeadSec("seek")).toBeCloseTo(0.05 + 0.6 * (0.1 - 0.05), 6);
    // Clamped, and a bad reading changes nothing.
    for (let i = 0; i < 30; i += 1) learnClipStart("seek", 0, 0, -1);
    expect(clipStartLeadSec("seek")).toBe(CLIP_START_LEAD_MAX_SEC);
    for (let i = 0; i < 30; i += 1) learnClipStart("seek", 0, 0, 1);
    expect(clipStartLeadSec("seek")).toBe(0);
    expect(learnClipStart("seek", Number.NaN, 0, 0)).toBe(0);
  });

  it("follows the song as heard, between drawn frames and after the speakers' delay, within reason", () => {
    // Frame 240 began at 10 s; the song heard is at 10.03 s.
    expect(clockOffsetSec(10.03, 240, 24)).toBeCloseTo(0.03, 6);
    // Heard 25 ms behind the frame (the speakers' delay).
    expect(clockOffsetSec(9.975, 240, 24)).toBeCloseTo(-0.025, 6);
    // Unknown clock: the drawn frame is followed.
    expect(clockOffsetSec(undefined, 240, 24)).toBe(0);
    expect(clockOffsetSec(10.03, undefined, 24)).toBe(0);
    // A render far behind the song, or a clock far behind the frame (just moved): counted as at most the caps.
    expect(clockOffsetSec(11, 240, 24)).toBe(CLIP_CLOCK_AHEAD_MAX_SEC);
    expect(clockOffsetSec(9, 240, 24)).toBe(-CLIP_CLOCK_BEHIND_MAX_SEC);
  });
});
