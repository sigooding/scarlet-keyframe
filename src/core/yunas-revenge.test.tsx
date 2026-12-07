import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { BUILT_IN_FILMS, createBundledFilm } from "./bundledFilms";
import { buildAudioClipsFromFilm } from "./audioClips";
import mediaIndex from "../data/media-index.json";

const project = () => createBundledFilm("yunas-revenge-film", new Map(), new Map())!;
const beats = () => project().story.scenes.flatMap((scene) => scene.dialogueBeats ?? []);
const publicFile = (url: string) => resolve(__dirname, "../../public", url.replace(/^\//, ""));
const SOUNDTRACK = "/yunas-revenge/audio/justice-has-a-new-name.mp3";

describe("Yuna's Revenge (trailer)", () => {
  it("is a bundled 36 second trailer in one scene", () => {
    expect(BUILT_IN_FILMS.map((item) => item.id)).toContain("yunas-revenge-film");
    const built = project();
    expect(built.story.title).toBe("Yuna's Revenge (trailer)");
    expect(built.story.scenes).toHaveLength(1);
    expect(beats()).toHaveLength(10);
    const frames = beats().reduce((sum, beat) => sum + Number(beat.durationFrames), 0);
    expect(frames).toBe(36 * 24);
  });

  it("plays every shot from its own clip, and the clips are in the repo", () => {
    for (const beat of beats()) {
      const background = String(beat.background ?? "");
      expect(background).toMatch(/^video:\/yunas-revenge\/video\/\d\d-[a-z-]+\.mp4$/);
      const url = background.slice("video:".length);
      expect(existsSync(publicFile(url))).toBe(true);
      expect(mediaIndex).toContain(url);
    }
  });

  it("runs the soundtrack, narration and score, under the whole trailer", () => {
    const scene = project().story.scenes[0];
    expect(scene.musicUrl).toBe(SOUNDTRACK);
    expect(scene.musicMode).toBe("track");
    expect(existsSync(publicFile(SOUNDTRACK))).toBe(true);
    const music = buildAudioClipsFromFilm(project().story).filter((clip) => clip.lane === "music");
    expect(music).toHaveLength(1);
    expect(music[0].src).toBe(SOUNDTRACK);
    expect(music[0].durationMs).toBeGreaterThanOrEqual(35_900);
  });

  it("subtitles every narration line once, in order", () => {
    let start = 0;
    const lines: { text: string; at: number }[] = [];
    for (const beat of beats()) {
      for (const caption of beat.captions ?? []) {
        expect(caption.isNarration).toBe(true);
        lines.push({ text: String(caption.text), at: start + Number(caption.inFrame) });
      }
      start += Number(beat.durationFrames);
    }
    expect(lines.map((line) => line.text)).toEqual([
      "In a city that never forgets,",
      "one woman is about to make the past pay.",
      "When a shadow clan takes everything from her,",
      "the streets become her battlefield.",
      "From rain-soaked alleys to the rooftops of Tokyo,",
      "she follows the trail of the man who pulled the trigger.",
      "This winter...",
      "Justice has a new name.",
    ]);
    expect(lines.map((line) => line.at)).toEqual([...lines.map((line) => line.at)].sort((a, b) => a - b));
  });
});
