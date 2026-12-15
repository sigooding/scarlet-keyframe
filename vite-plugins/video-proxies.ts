import path from "node:path";
import type { ServerResponse } from "node:http";
import sirv from "sirv";
import type { Connect, Plugin } from "vite";
// The work itself is shared with `npm run proxies` (scripts/make-proxies.mjs).
import {
  PROXY_FOLDER,
  PROXY_URL,
  VIDEO_PROXY_API,
  listClips,
  makeClipCopies,
  pool,
  pruneCopies,
  readyIndex,
  resolveFfmpeg,
} from "../scripts/video-proxies-core.mjs";

/**
 * Light copies of the film's clips for the editor's viewer, made in the background by the dev and preview servers
 * (see scripts/video-proxies-core.mjs for why). Nothing to run by hand:
 *
 * - `GET /__api/video-proxies` answers which copies and first-frame stills are ready (and newer than their clip), and
 *   starts making the missing ones, two at a time, at a low thread count so the editor stays responsive;
 * - `/proxies/…` serves them with range requests. A versioned URL (`?v=<time>`) is cached for good: a copy made again
 *   gets a new version.
 *
 * The page (src/core/videoProxies.ts) plays a copy while editing and the clip itself everywhere else; the MP4 export
 * never asks for copies.
 */

export interface VideoProxiesOptions {
  /** Absolute path to the repository's public/ folder. */
  publicDir: string;
  /** Make missing copies in the background (default true; the tests switch it off). */
  build?: boolean;
  /** How many clips are encoded at once (default 2). */
  concurrency?: number;
}

type Clip = ReturnType<typeof listClips>[number];

const LIST_CACHE_MS = 3000;
const VERSIONED = Symbol("video-proxy-versioned");

export function videoProxiesPlugin({ publicDir, build = true, concurrency = 2 }: VideoProxiesOptions): Plugin {
  let cache: { at: number; clips: Clip[] } | null = null;
  let building: Promise<void> | null = null;
  const failed = new Set<string>();

  const list = (fresh = false): Clip[] => {
    if (!fresh && cache && Date.now() - cache.at < LIST_CACHE_MS) return cache.clips;
    cache = { at: Date.now(), clips: listClips(publicDir) };
    return cache.clips;
  };
  const isPending = (clip: Clip) => (!clip.proxyReady || !clip.posterReady) && !failed.has(clip.file);

  const startBuilding = () => {
    if (!build || building) return;
    const clips = list(true);
    const todo = clips.filter(isPending);
    if (todo.length === 0) return;
    building = (async () => {
      const ffmpeg = await resolveFfmpeg();
      if (!ffmpeg) return;
      pruneCopies(publicDir, clips);
      let made = 0;
      console.log(
        `\n[video] Making light copies of ${todo.length} clip${todo.length === 1 ? "" : "s"} for smooth playback in the editor ` +
          `(public/${PROXY_FOLDER}/, in the background). The viewer uses each one as soon as it is ready.`,
      );
      await pool(todo, concurrency, async (clip) => {
        try {
          await makeClipCopies(ffmpeg, clip);
          made += 1;
          if (made % 25 === 0 && made < todo.length) console.log(`[video] ${made}/${todo.length} light copies made…`);
        } catch (error) {
          failed.add(clip.file);
          console.warn(`[video] Could not copy ${clip.src}: ${error instanceof Error ? error.message : String(error)}`);
        }
        cache = null;
      });
      console.log(`[video] Light copies ready: ${made} made${failed.size ? `, ${failed.size} could not be made` : ""}.`);
    })()
      .catch((error) => console.warn(`[video] Light copies stopped: ${error instanceof Error ? error.message : String(error)}`))
      .finally(() => {
        building = null;
        cache = null;
      });
  };

  const api: Connect.NextHandleFunction = (req, res, next) => {
    const urlPath = (req.url || "").split("?")[0];
    if (urlPath !== VIDEO_PROXY_API || (req.method !== "GET" && req.method !== "HEAD")) {
      next();
      return;
    }
    const clips = list();
    startBuilding();
    const body = JSON.stringify({
      version: 1,
      clips: readyIndex(clips),
      pending: clips.filter(isPending).length,
      building: Boolean(building),
    });
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "no-store");
    res.end(req.method === "HEAD" ? undefined : body);
  };

  const serveCopies = sirv(path.join(publicDir, PROXY_FOLDER), {
    dev: true, // read from disk on every request: copies appear while the server runs
    etag: true,
    setHeaders(res: ServerResponse) {
      res.setHeader("Accept-Ranges", "bytes");
      res.setHeader(
        "Cache-Control",
        (res as ServerResponse & { [VERSIONED]?: boolean })[VERSIONED] ? "public, max-age=31536000, immutable" : "no-cache",
      );
    },
  });
  const files: Connect.NextHandleFunction = (req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") {
      next();
      return;
    }
    (res as ServerResponse & { [VERSIONED]?: boolean })[VERSIONED] = /[?&]v=\d+/.test(req.url || "");
    serveCopies(req, res, next);
  };

  return {
    name: "scarlet-video-proxies",
    configureServer(server) {
      server.middlewares.use(api);
      server.middlewares.use(PROXY_URL, files);
    },
    configurePreviewServer(server) {
      server.middlewares.use(api);
      server.middlewares.use(PROXY_URL, files);
    },
  };
}
