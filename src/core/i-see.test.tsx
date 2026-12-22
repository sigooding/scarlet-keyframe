import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { BUILT_IN_FILMS, createBundledFilm, refreshSavedFilm } from "./bundledFilms";
import { buildAudioClipsFromFilm } from "./audioClips";
import mediaIndex from "../data/media-index.json";

const project = () => createBundledFilm("i-see-film", new Map(), new Map())!;
const beats = () => project().story.scenes.flatMap((scene) => scene.dialogueBeats ?? []);
const publicFile = (url: string) => resolve(__dirname, "../../public", url.replace(/^\//, ""));
const SONG = "/i-see/audio/i-see.mp3";

describe("I See (music video)", () => {
  it("is a bundled two-minute music video in one scene, as long as the song", () => {
    expect(BUILT_IN_FILMS.map((item) => item.id)).toContain("i-see-film");
    const built = project();
    expect(built.story.title).toBe("I See (music video)");
    expect(built.story.scenes).toHaveLength(1);
    expect(beats()).toHaveLength(22);
    const frames = beats().reduce((sum, beat) => sum + Number(beat.durationFrames), 0);
    expect(frames).toBe(Math.round(121.2 * 24));
  });

  it("plays every shot from its own clip, and the clips are in the repo", () => {
    const urls = beats().map((beat) => String(beat.background ?? ""));
    for (const background of urls) {
      expect(background).toMatch(/^video:\/i-see\/video\/\d\d-[a-z-]+\.mp4$/);
      const url = background.slice("video:".length);
      expect(existsSync(publicFile(url))).toBe(true);
      expect(statSync(publicFile(url)).size).toBeGreaterThan(100_000);
      expect(mediaIndex).toContain(url);
    }
    expect(new Set(urls).size).toBe(urls.length);
  });

  it("brings a saved copy up to date when its shots have changed length, and keeps the old edit", () => {
    const lengths = (built: { story: ReturnType<typeof project>["story"] }) =>
      built.story.scenes.flatMap((scene) => scene.dialogueBeats ?? []).map((beat) => Number(beat.durationFrames));
    // As a browser saved it before the update: the second shot ten frames shorter than its clip is now.
    const saved = project();
    for (const story of [saved.story, saved.originalStory]) {
      const second = story.scenes[0].dialogueBeats![1];
      second.durationFrames = Number(second.durationFrames) - 10;
    }
    const opened = refreshSavedFilm(saved, new Map(), new Map());
    expect(lengths(opened)).toEqual(lengths(project()));
    expect(opened.snapshots[0].name).toBe("Before the I See (music video) update");
    expect(lengths(opened.snapshots[0])).toEqual(lengths(saved));
    // Opened again it is up to date, and the user's own edits are left alone.
    opened.story.scenes[0].dialogueBeats![0].durationFrames = 200;
    expect(refreshSavedFilm(opened, new Map(), new Map())).toBe(opened);
  });

  it("runs the song, and nothing else, under the whole video", () => {
    const scene = project().story.scenes[0];
    expect(scene.musicUrl).toBe(SONG);
    expect(scene.musicMode).toBe("track");
    expect(existsSync(publicFile(SONG))).toBe(true);
    expect(mediaIndex).toContain(SONG);
    const clips = buildAudioClipsFromFilm(project().story);
    expect(clips).toHaveLength(1);
    expect(clips[0].lane).toBe("music");
    expect(clips[0].src).toBe(SONG);
    expect(clips[0].durationMs).toBeGreaterThanOrEqual(121_000);
  });

  it("carries the song's sound only: no tags, lyrics or cover picture", () => {
    const bytes = readFileSync(publicFile(SONG));
    expect(bytes.subarray(0, 3).toString("latin1")).not.toBe("ID3");
    expect(bytes.subarray(bytes.length - 128, bytes.length - 125).toString("latin1")).not.toBe("TAG");
    expect(bytes.includes("APETAGEX")).toBe(false);
  });

  it("has a page for saving the song and both videos, and every file it names is there at the size it states", () => {
    const page = readFileSync(publicFile("/i-see/download.html"), "utf8");
    const named = new Set([...page.matchAll(/(?:href|src|poster)="([^"]+)"/g)].map((match) => match[1]));
    expect([...named].sort()).toEqual([
      SONG,
      "/i-see/download/black-and-white.jpg",
      "/i-see/download/colour.jpg",
      "/i-see/download/i-see-black-and-white.mp4",
      "/i-see/download/i-see-colour.mp4",
    ]);
    for (const url of named) expect(existsSync(publicFile(url))).toBe(true);
    const stated = [...page.matchAll(/class="facts">2:01, MP[34], ([\d.]+) MB<[\s\S]*?class="save" href="([^"]+)"/g)];
    expect(stated).toHaveLength(3);
    for (const [, size, url] of stated) expect(Math.abs(statSync(publicFile(url)).size / 1e6 - Number(size))).toBeLessThan(0.6);
  });

  it("has no subtitles, and the film adds no letterbox (the 4:3 picture is framed in the clips)", () => {
    for (const beat of beats()) expect(beat.captions ?? []).toHaveLength(0);
    expect(project().story.cutOptions?.aspectFraming).toBe("16:9");
    expect(project().story.scenes[0].letterbox).toBeFalsy();
  });
});
