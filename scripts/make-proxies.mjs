#!/usr/bin/env node
/**
 * `npm run proxies` — make every light copy and first-frame still now (see scripts/video-proxies-core.mjs).
 *
 * Not needed day to day: `npm run serve` and `npm run dev` make the missing ones in the background. Run this to
 * have them all before opening the editor, or after replacing many clips.
 *
 * Usage:
 *   npm run proxies              # the missing and out-of-date ones
 *   npm run proxies -- --force   # all of them again
 *   npm run proxies -- --jobs 4  # clips encoded at once (default: half the CPU cores)
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PROXY_FOLDER, isFresh, listClips, makeClipCopies, pool, pruneCopies, resolveFfmpeg } from "./video-proxies-core.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PUBLIC_DIR = path.join(REPO_ROOT, "public");

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  console.log("Usage: npm run proxies [-- --force] [-- --jobs <n>]");
  process.exit(0);
}
const force = args.includes("--force");
const jobsAt = args.indexOf("--jobs");
const jobs = Math.max(1, Math.round(Number(jobsAt >= 0 ? args[jobsAt + 1] : NaN) || Math.max(1, Math.floor(os.cpus().length / 2))));

const ffmpeg = await resolveFfmpeg();
if (!ffmpeg) {
  console.error("No FFmpeg found (FFMPEG points at a file that does not exist).");
  process.exit(1);
}
const clips = listClips(PUBLIC_DIR);
const removed = pruneCopies(PUBLIC_DIR, clips);
if (force) {
  for (const clip of clips) {
    fs.rmSync(clip.proxyFile, { force: true });
    fs.rmSync(clip.posterFile, { force: true });
  }
}
const todo = clips.filter((clip) => force || !isFresh(clip.file, clip.proxyFile) || !isFresh(clip.file, clip.posterFile));
console.log(
  `${clips.length} clips under public/film/video; ${todo.length} to copy into public/${PROXY_FOLDER}/ ` +
    `(${jobs} at a time)${removed ? `; ${removed} stale files removed` : ""}.`,
);
const startedAt = Date.now();
let done = 0;
let failures = 0;
await pool(todo, jobs, async (clip) => {
  try {
    await makeClipCopies(ffmpeg, clip, { threads: 2 });
    done += 1;
    process.stdout.write(`\r[${done}/${todo.length}] ${clip.src}${" ".repeat(20)}`);
  } catch (error) {
    failures += 1;
    console.warn(`\nCould not copy ${clip.src}: ${error instanceof Error ? error.message : String(error)}`);
  }
});
console.log(`\n${done} copied${failures ? `, ${failures} failed` : ""} in ${((Date.now() - startedAt) / 1000).toFixed(0)} s. Originals untouched.`);
process.exitCode = failures ? 1 : 0;
