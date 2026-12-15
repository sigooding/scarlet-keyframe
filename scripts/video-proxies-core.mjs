/**
 * Light copies of the film's video clips, for the editor only.
 *
 * Why: the clips under public/film/video/ are 1080p, and most of them carry a single keyframe (178 of the 282
 * festival clips in Dec 2026), because that is how the video models deliver them. A browser that is asked for frame
 * N of such a clip decodes every frame from the start of the clip up to N. The editor asks for a new frame every time
 * the playhead moves, so scrubbing, stepping and starting playback deep inside a clip were slow.
 *
 * What: for every clip, a copy 960 px wide with a keyframe every 12 frames (so a jump decodes at most 11 frames, at a
 * quarter of the pixels) and no sound, plus a still of its first frame for thumbnails and posters. Both live under
 * public/proxies/, mirroring the clip's path, and are never committed (.gitignore): every machine makes its own.
 *
 *     public/film/video/festival/x.mp4  ->  public/proxies/film/video/festival/x.mp4   (the light copy)
 *                                       ->  public/proxies/film/video/festival/x.jpg   (the first frame)
 *
 * A copy counts only while it is newer than its clip: a clip replaced under the same name is played from the
 * original until its new copy is made. The originals are only ever read. The MP4 export never uses the copies.
 *
 * Used by vite-plugins/video-proxies.ts (the dev and preview servers make the copies in the background and tell the
 * page which are ready) and by `npm run proxies` (make them all now).
 *
 * Node only, no shell commands, path.join throughout: this runs on Windows.
 */
import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

/** Where the clips are looked for, relative to public/. */
export const VIDEO_ROOT = "film/video";
/** The folder of light copies, relative to public/, and the URL it is served at. */
export const PROXY_FOLDER = "proxies";
export const PROXY_URL = `/${PROXY_FOLDER}`;
/** The page asks here which copies are ready. */
export const VIDEO_PROXY_API = "/__api/video-proxies";

export const PROXY_WIDTH = 960;
export const PROXY_KEYFRAME_EVERY = 12;
export const POSTER_WIDTH = 640;

const VIDEO_EXTENSIONS = new Set([".mp4", ".webm"]);

/** The FFmpeg that ships in node_modules, or the one FFMPEG names, or a system one. */
export async function resolveFfmpeg() {
  const explicit = process.env.FFMPEG?.trim();
  if (explicit) return fs.existsSync(explicit) ? explicit : null;
  try {
    const mod = await import("@ffmpeg-installer/ffmpeg");
    const info = mod.default ?? mod;
    if (typeof info === "string" && fs.existsSync(info)) return info;
    if (info?.path && fs.existsSync(info.path)) return info.path;
  } catch {
    /* fall through to a system ffmpeg */
  }
  return "ffmpeg";
}

function statOrNull(file) {
  try {
    return fs.statSync(file);
  } catch {
    return null;
  }
}

/** True when `derived` exists, is not empty and is at least as new as `source`. */
export function isFresh(source, derived) {
  const s = statOrNull(source);
  const d = statOrNull(derived);
  return Boolean(s && d && d.size > 0 && d.mtimeMs >= s.mtimeMs);
}

/**
 * Every clip under public/film/video/, with where its copy and still go and whether they are up to date.
 * `src` is the site path the film uses (`/film/video/festival/x.mp4`).
 */
export function listClips(publicDir) {
  const root = path.join(publicDir, ...VIDEO_ROOT.split("/"));
  const proxyRoot = path.join(publicDir, PROXY_FOLDER);
  const clips = [];
  const walk = (dir) => {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (entry.name.startsWith(".")) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
        continue;
      }
      const extension = path.extname(entry.name).toLowerCase();
      if (!entry.isFile() || !VIDEO_EXTENSIONS.has(extension)) continue;
      const relative = path.relative(publicDir, full);
      const parts = relative.split(path.sep);
      const base = relative.slice(0, -extension.length);
      const proxyFile = path.join(proxyRoot, `${base}.mp4`);
      const posterFile = path.join(proxyRoot, `${base}.jpg`);
      clips.push({
        src: `/${parts.join("/")}`,
        file: full,
        proxyFile,
        posterFile,
        proxyUrl: `${PROXY_URL}/${base.split(path.sep).join("/")}.mp4`,
        posterUrl: `${PROXY_URL}/${base.split(path.sep).join("/")}.jpg`,
        proxyReady: isFresh(full, proxyFile),
        posterReady: isFresh(full, posterFile),
      });
    }
  };
  walk(root);
  return clips.sort((a, b) => a.src.localeCompare(b.src));
}

/**
 * What the page is told: for each clip, the URL of its copy and of its still when they are ready. The `v` query is
 * the file's time, so a copy made again is fetched again.
 */
export function readyIndex(clips) {
  const out = {};
  for (const clip of clips) {
    const entry = {};
    if (clip.proxyReady) entry.proxy = `${clip.proxyUrl}?v=${Math.round(statOrNull(clip.proxyFile)?.mtimeMs ?? 0)}`;
    if (clip.posterReady) entry.poster = `${clip.posterUrl}?v=${Math.round(statOrNull(clip.posterFile)?.mtimeMs ?? 0)}`;
    if (entry.proxy || entry.poster) out[clip.src] = entry;
  }
  return out;
}

function run(binary, args) {
  return new Promise((resolve, reject) => {
    execFile(binary, args, { maxBuffer: 1024 * 1024 * 8, windowsHide: true }, (error, _stdout, stderr) => {
      if (error) {
        const detail = String(stderr || error.message).trim().split("\n").slice(-3).join(" ");
        reject(new Error(detail || error.message));
        return;
      }
      resolve();
    });
  });
}

/** Writes to a temporary name beside the target, then renames: a half-written copy is never served. */
async function writeAtomically(target, make) {
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const extension = path.extname(target);
  const temporary = `${target.slice(0, -extension.length)}.tmp-${process.pid}-${Math.random().toString(36).slice(2, 8)}${extension}`;
  try {
    await make(temporary);
    fs.renameSync(temporary, target);
  } catch (error) {
    fs.rmSync(temporary, { force: true });
    throw error;
  }
}

/** The light copy: 960 px wide, a keyframe every 12 frames, no B-frames, no sound, quick to decode. */
export function proxyArgs(input, output, threads = 2) {
  return [
    "-hide_banner", "-loglevel", "error", "-y",
    "-i", input,
    "-map", "0:v:0", "-an", "-sn", "-dn",
    "-vf", `scale='min(${PROXY_WIDTH},iw)':-2:flags=bilinear`,
    "-c:v", "libx264", "-preset", "veryfast", "-tune", "fastdecode", "-crf", "26",
    "-g", String(PROXY_KEYFRAME_EVERY), "-keyint_min", String(PROXY_KEYFRAME_EVERY), "-sc_threshold", "0", "-bf", "0",
    "-pix_fmt", "yuv420p", "-threads", String(threads),
    "-movflags", "+faststart", "-map_metadata", "-1",
    output,
  ];
}

/** The clip's first frame, 640 px wide: the poster shown while a clip loads, and its thumbnail. */
export function posterArgs(input, output) {
  return [
    "-hide_banner", "-loglevel", "error", "-y",
    "-i", input,
    "-frames:v", "1",
    "-vf", `scale='min(${POSTER_WIDTH},iw)':-2:flags=lanczos`,
    "-q:v", "4", "-map_metadata", "-1",
    output,
  ];
}

/** Makes whatever is missing or older than its clip: the still first (it is quick), then the copy. */
export async function makeClipCopies(ffmpeg, clip, { threads = 2 } = {}) {
  if (!isFresh(clip.file, clip.posterFile)) {
    await writeAtomically(clip.posterFile, (temporary) => run(ffmpeg, posterArgs(clip.file, temporary)));
  }
  if (!isFresh(clip.file, clip.proxyFile)) {
    await writeAtomically(clip.proxyFile, (temporary) => run(ffmpeg, proxyArgs(clip.file, temporary, threads)));
  }
}

/**
 * Removes copies whose clip is gone, and stray temporary files from a run that was stopped. Only ever deletes inside
 * public/proxies/.
 */
export function pruneCopies(publicDir, clips) {
  const proxyRoot = path.join(publicDir, PROXY_FOLDER);
  const keep = new Set();
  for (const clip of clips) {
    keep.add(path.resolve(clip.proxyFile));
    keep.add(path.resolve(clip.posterFile));
  }
  let removed = 0;
  const walk = (dir) => {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
        continue;
      }
      if (keep.has(path.resolve(full))) continue;
      fs.rmSync(full, { force: true });
      removed += 1;
    }
  };
  walk(proxyRoot);
  return removed;
}

/** Runs `worker` over `items`, at most `concurrency` at a time. */
export async function pool(items, concurrency, worker) {
  let cursor = 0;
  const runners = Array.from({ length: Math.max(1, Math.min(concurrency, items.length)) }, async () => {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      await worker(items[index], index);
    }
  });
  await Promise.all(runners);
}
