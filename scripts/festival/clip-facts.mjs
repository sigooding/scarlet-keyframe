// Clip facts: what the Festival Cut's tests need to know about a video clip without decoding it. For each clip, its
// frame rate, its frame count and its last moving frame. `npm run build:festival-cut` keeps them in
// src/data/video-clips.json (measured once per clip, again when the file's size changes); the audit
// (scripts/festival/audit-video-fit.ts) measures the same way.
//
// Motion is the mean absolute difference between neighbouring frames at 96x54 grey (0-255). A frame differing by less
// than 0.05 from the one before is a held frame. The last moving frame needs a moving neighbour: a lone blip among held
// frames is the encoder starting a new keyframe, not movement.
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const run = promisify(execFile);
const W = 96;
const H = 54;
export const HELD = 0.05;

/** True when ffmpeg and ffprobe are installed. */
export async function haveFfmpeg() {
  try {
    await run("ffmpeg", ["-version"]);
    await run("ffprobe", ["-version"]);
    return true;
  } catch {
    return false;
  }
}

/**
 * { fps, frames, lastMoving } for a clip file (lastMoving is the 0-based index of its last moving frame), or null if
 * it can't be decoded.
 */
export async function measureClip(file) {
  try {
    const probe = await run("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate", "-of", "csv=p=0", file]);
    const [a, b] = probe.stdout.trim().split(/\s+/)[0].replace(/,$/, "").split("/").map(Number);
    const fps = a / (b || 1);
    const { stdout } = await run("ffmpeg", ["-nostdin", "-v", "error", "-i", file, "-vf", `scale=${W}:${H},format=gray`, "-f", "rawvideo", "-"], {
      encoding: "buffer",
      maxBuffer: 1 << 30,
    });
    const n = Math.floor(stdout.length / (W * H));
    if (!(fps > 0) || n === 0) return null;
    const diff = [0];
    for (let i = 1; i < n; i += 1) {
      let sum = 0;
      for (let p = 0; p < W * H; p += 1) sum += Math.abs(stdout[i * W * H + p] - stdout[(i - 1) * W * H + p]);
      diff.push(sum / (W * H));
    }
    let lastMoving = 0;
    for (let i = 1; i < n; i += 1) {
      if (diff[i] >= HELD && ((diff[i - 1] ?? 0) >= HELD || (diff[i + 1] ?? 0) >= HELD)) lastMoving = i;
    }
    return { fps: Math.round(fps * 1e6) / 1e6, frames: n, lastMoving };
  } catch {
    return null;
  }
}
