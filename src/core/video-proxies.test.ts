import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { CinematicPreview } from "../components/CinematicPreview";
import { buildKeyframes, type Keyframe } from "./model";
import { clipKey, posterFor, proxyFor, resetVideoCopiesForTests, setVideoCopies } from "./videoProxies";

const CLIP = "/film/video/festival/lipsync-jack-at-ishidas-desk.mp4";
const COPY = "/proxies/film/video/festival/lipsync-jack-at-ishidas-desk.mp4?v=1";
const STILL = "/proxies/film/video/festival/lipsync-jack-at-ishidas-desk.jpg?v=1";

afterEach(() => resetVideoCopiesForTests());

describe("the editor's light copies of the clips", () => {
  it("knows a clip however it is spelled", () => {
    expect(clipKey(`video:${CLIP}`)).toBe(CLIP);
    expect(clipKey(`http://127.0.0.1:4173${CLIP}?t=3#x`)).toBe(CLIP);
    expect(clipKey("/film/video/my%20clip.mp4")).toBe("/film/video/my clip.mp4");
    expect(clipKey("public/film/video/a.webm")).toBe("/film/video/a.webm");
    expect(clipKey("/film/img/s1/01-backstreet.jpg")).toBeUndefined(); // a still is not a clip
    expect(clipKey("video:asset:abc123")).toBeUndefined(); // an upload plays itself
  });

  it("plays the copy and shows the still once the server lists them, and the clip itself before", () => {
    expect(proxyFor(CLIP)).toBe(CLIP);
    expect(posterFor(CLIP)).toBeUndefined();
    setVideoCopies({ [CLIP]: { proxy: COPY, poster: STILL } });
    expect(proxyFor(CLIP)).toBe(COPY);
    expect(proxyFor(`video:${CLIP}`)).toBe(COPY);
    expect(posterFor(CLIP)).toBe(STILL);
    expect(proxyFor("/film/video/other.mp4")).toBe("/film/video/other.mp4");
  });

  it("a still alone (the copy still being made) leaves the clip playing itself", () => {
    setVideoCopies({ [CLIP]: { poster: STILL } });
    expect(proxyFor(CLIP)).toBe(CLIP);
    expect(posterFor(CLIP)).toBe(STILL);
  });
});

function shot(picture: string): Keyframe {
  return buildKeyframes({
    id: "t",
    startSceneId: "a",
    characters: [],
    scenes: [{ id: "a", title: "A", dialogueBeats: [{ id: "b1", characterId: "nw_narrator", text: ".", silent: true, background: picture }] }],
  })[0];
}

const viewer = (renderMode: boolean) =>
  renderToStaticMarkup(
    createElement(CinematicPreview, {
      frame: shot(`video:${CLIP}`),
      resolveMedia: (v: string | undefined) => v,
      playing: false,
      soundOn: false,
      showCaption: false,
      showMark: false,
      renderMode,
    }),
  );

describe("the viewer and the export", () => {
  it("the editor's viewer plays the light copy, with the first frame as its poster", () => {
    setVideoCopies({ [CLIP]: { proxy: COPY, poster: STILL } });
    const html = viewer(false);
    expect(html).toContain(`src="${COPY}"`);
    expect(html).toContain(`poster="${STILL}"`);
  });

  it("the render page (the MP4 export) always plays the clip itself, never a copy", () => {
    setVideoCopies({ [CLIP]: { proxy: COPY, poster: STILL } });
    const html = viewer(true);
    expect(html).toContain(`src="${CLIP}"`);
    expect(html).not.toContain("/proxies/");
  });
});
