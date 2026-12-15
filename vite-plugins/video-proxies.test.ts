import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { listClips, posterArgs, proxyArgs, pruneCopies, readyIndex } from "../scripts/video-proxies-core.mjs";
import { videoProxiesPlugin } from "./video-proxies";

const made: string[] = [];
afterEach(() => {
  for (const dir of made.splice(0)) fs.rmSync(dir, { recursive: true, force: true });
});

function publicDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "proxies-"));
  made.push(dir);
  return dir;
}
function write(file: string, text = "x", ageSec = 0): void {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  const at = new Date(Date.now() - ageSec * 1000);
  fs.utimesSync(file, at, at);
}

describe("light copies of the clips", () => {
  it("lists every clip under film/video with where its copy and still go", () => {
    const pub = publicDir();
    write(path.join(pub, "film", "video", "festival", "a.mp4"));
    write(path.join(pub, "film", "video", "b.webm"));
    write(path.join(pub, "film", "img", "s1", "c.jpg"));
    const clips = listClips(pub);
    expect(clips.map((c) => c.src)).toEqual(["/film/video/b.webm", "/film/video/festival/a.mp4"]);
    const a = clips[1];
    expect(a.proxyUrl).toBe("/proxies/film/video/festival/a.mp4");
    expect(a.posterUrl).toBe("/proxies/film/video/festival/a.jpg");
    expect(a.proxyReady).toBe(false);
    expect(clips[0].proxyUrl).toBe("/proxies/film/video/b.mp4"); // a webm's copy is an mp4
  });

  it("a copy counts only while it is newer than its clip", () => {
    const pub = publicDir();
    const clip = path.join(pub, "film", "video", "festival", "a.mp4");
    write(clip, "x", 60);
    write(path.join(pub, "proxies", "film", "video", "festival", "a.mp4"), "copy", 30);
    write(path.join(pub, "proxies", "film", "video", "festival", "a.jpg"), "still", 30);
    let [a] = listClips(pub);
    expect(a.proxyReady && a.posterReady).toBe(true);
    expect(readyIndex([a])["/film/video/festival/a.mp4"].proxy).toMatch(/^\/proxies\/film\/video\/festival\/a\.mp4\?v=\d+$/);
    write(clip, "a new take under the same name"); // replaced: newer than its copy
    [a] = listClips(pub);
    expect(a.proxyReady || a.posterReady).toBe(false);
    expect(readyIndex([a])).toEqual({});
  });

  it("clears out copies whose clip is gone, and nothing outside public/proxies", () => {
    const pub = publicDir();
    write(path.join(pub, "film", "video", "a.mp4"));
    write(path.join(pub, "proxies", "film", "video", "a.mp4"));
    write(path.join(pub, "proxies", "film", "video", "gone.mp4"));
    write(path.join(pub, "proxies", "film", "video", "a.tmp-1-abc.mp4"));
    const removed = pruneCopies(pub, listClips(pub));
    expect(removed).toBe(2);
    expect(fs.existsSync(path.join(pub, "proxies", "film", "video", "a.mp4"))).toBe(true);
    expect(fs.existsSync(path.join(pub, "film", "video", "a.mp4"))).toBe(true);
  });

  it("copies are quick to jump into: a keyframe every 12 frames, no B-frames, no sound, 960 px", () => {
    const args = proxyArgs("in.mp4", "out.mp4").join(" ");
    expect(args).toContain("-g 12");
    expect(args).toContain("-bf 0");
    expect(args).toContain("-an");
    expect(args).toContain("min(960,iw)");
    expect(args).toContain("+faststart");
    expect(posterArgs("in.mp4", "out.jpg").join(" ")).toContain("-frames:v 1");
  });

  it("the server tells the page which copies are ready", async () => {
    const pub = publicDir();
    write(path.join(pub, "film", "video", "a.mp4"), "x", 60);
    write(path.join(pub, "film", "video", "b.mp4"), "x", 60);
    write(path.join(pub, "proxies", "film", "video", "a.mp4"), "copy", 1);
    write(path.join(pub, "proxies", "film", "video", "a.jpg"), "still", 1);
    const plugin = videoProxiesPlugin({ publicDir: pub, build: false });
    const handlers: Array<(req: unknown, res: unknown, next: () => void) => void> = [];
    const server = { middlewares: { use: (a: unknown, b?: unknown) => handlers.push((b ?? a) as never) } };
    (plugin.configurePreviewServer as (s: unknown) => void)(server);
    const answer = await new Promise<{ status: number; body: string; type: string }>((resolve) => {
      const headers: Record<string, string> = {};
      const res = {
        statusCode: 0,
        setHeader: (k: string, v: string) => (headers[k.toLowerCase()] = v),
        end(body: string) {
          resolve({ status: this.statusCode, body, type: headers["content-type"] });
        },
      };
      handlers[0]({ url: "/__api/video-proxies", method: "GET" }, res, () => resolve({ status: 404, body: "", type: "" }));
    });
    expect(answer.status).toBe(200);
    expect(answer.type).toContain("application/json");
    const json = JSON.parse(answer.body);
    expect(Object.keys(json.clips)).toEqual(["/film/video/a.mp4"]);
    expect(json.pending).toBe(1); // b.mp4 has no copy yet
  });
});
