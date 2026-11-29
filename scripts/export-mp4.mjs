#!/usr/bin/env node
import { spawn } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer as createViteServer } from "vite";
import { isSoftwareWebglRenderer, prepareChromiumLauncher } from "./chromium-launcher.mjs";
import { DEFAULT_EXPORT_CUT, EXPORT_CUT_IDS, normalizeExportCut } from "./export-cuts.mjs";
import {
  buildSegmentEncodeArgs,
  clampExportWorkers,
  MAX_EXPORT_WORKERS,
  makeSoftwareEncoderPlan,
  normalizeRequestedEncoder,
  resolveFfmpegBinary,
  selectVideoEncoder,
  suggestExportWorkers,
} from "./video-encoder.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");

// `npm run serve` always serves the production build here; browser saves and
// the export API belong to that one address. When it is running, render from
// it instead of starting a second, slower development server.
const DEFAULT_SERVE_URL =
  process.env.SCARLET_KEYFRAME_SERVE_URL?.trim() || "http://127.0.0.1:4173";

const FPS = 24;
const SAMPLE_RATE = 48000;
const SAMPLES_PER_FRAME = SAMPLE_RATE / FPS; // Exact integer: 2000 samples/frame
const BYTES_PER_STEREO_SAMPLE = 4; // 16-bit L + 16-bit R
const AUDIO_CHUNK_FRAMES = 1440; // 60s chunks for OfflineAudioContext

function printHelp() {
  console.log(`Usage:
  npm run export -- [options]

Options:
  --from <frame>          Start frame index, 0-based inclusive (default: 0)
  --to <frame>            End frame index, 0-based inclusive (default: last frame of film)
  --cut <id>              Built-in cut to render (default: ${DEFAULT_EXPORT_CUT}, the Festival Cut):
                          ${EXPORT_CUT_IDS.join(", ")}.
                          Ignored with --project, which renders that file instead
  --project <file>        Path to .reel.json bundle, story.json, or studio-edits.json patch
  --media <path>          Extra media folder (default: this repo's public/; only needed for media kept elsewhere)
  --out <dir|file.mp4>    Output directory or .mp4 file path (default: exports/)
  --name <slug>           Base output filename when --out is a directory (default: project slug)
  --quality <master|draft> master = 1920x1080 PNG CRF 18 (default); draft = 1280x720 JPEG fast
  --draft                 Shorthand for --quality draft (1280x720 fast review render)
  --capture <auto|png|jpeg> Frame capture format (default: auto = png for master, jpeg for draft)
  --capture-quality <1..100> JPEG capture quality when --capture jpeg (default: 97)
  --workers <1..${MAX_EXPORT_WORKERS}>       Parallel headless Chromium + ffmpeg segment workers (default: 1)
  --gpu                   Enable GPU WebGL/compositor rendering + hardware H.264 encoding (default: on)
  --no-gpu                Force CPU SwiftShader rendering and libx264 software encoding
  --encoder <name>        H.264 encoder: auto, nvenc, videotoolbox, amf, qsv, vaapi, libx264 (default: auto)
  --loudnorm <off|-24|-16|-14> Loudness mastering target: off, -24 LUFS (festival / broadcast), -16 LUFS (theatrical), -14 LUFS (streaming)
  --normalize             Shorthand for --loudnorm -14 (-14 LUFS with -1.0 dBTP peak ceiling)
  --no-normalize          Shorthand for --loudnorm off (default)
  --optical-eq            Apply warm 1950s optical-print EQ (85 Hz HPF, +1.8 dB @ 1.8 kHz, 7.8 kHz LPF)
  --no-optical-eq         Bypass 1950s optical-print EQ
  --chapters              Embed timeline chapter/scene markers in MP4 container (default: on)
  --no-chapters           Do not embed MP4 chapter markers
  --captions              Burn captions into picture (default: on)
  --no-captions           Disable burnt-in captions (alias: --no-subs)
  --srt                   Write sidecar .srt subtitle file (default: on)
  --no-srt                Do not write .srt file
  --marks                 Burn timecode and scene/beat mark in corners
  --no-marks              Hide timecode and scene/beat mark (default)
  --url <http://...>      Existing server URL (uses a running \`npm run serve\` on
                          http://127.0.0.1:4173, otherwise starts its own Vite server)
  --job <id>              Dev-server live project job ID
  --progress-json         Emit JSON progress events on stdout
  --help                  Show this help

Browser: Playwright Chromium, installed Chrome or Edge, or bundled Linux x64 Chromium.
Set PLAYWRIGHT_CHROMIUM_PATH to use a specific browser executable. If none is found,
run: npx playwright install chromium
`);
}

export function parseCliArgs(argv) {
  const opts = {
    from: null,
    to: null,
    cut: DEFAULT_EXPORT_CUT,
    project: "",
    media: process.env.SCARLETT_WITNESS_PUBLIC || "",
    out: "exports/",
    name: "",
    quality: "master",
    capture: "auto",
    captureQuality: 97,
    workers: 1,
    gpu: true,
    encoder: "auto",
    normalize: false,
    loudnorm: "off",
    opticalEq: undefined,
    chapters: true,
    captions: true,
    srt: true,
    marks: false,
    url: "",
    job: "",
    progressJson: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(`Missing value after ${arg}`);
      i += 1;
      return argv[i];
    };

    if (arg === "--help" || arg === "-h") {
      opts.help = true;
    } else if (arg === "--from") {
      const n = Number(next());
      if (!Number.isFinite(n) || n < 0) throw new Error(`Invalid --from frame: ${argv[i]}`);
      opts.from = Math.round(n);
    } else if (arg.startsWith("--from=")) {
      const n = Number(arg.slice(7));
      if (!Number.isFinite(n) || n < 0) throw new Error(`Invalid --from frame: ${arg}`);
      opts.from = Math.round(n);
    } else if (arg === "--to") {
      const n = Number(next());
      if (!Number.isFinite(n) || n < 0) throw new Error(`Invalid --to frame: ${argv[i]}`);
      opts.to = Math.round(n);
    } else if (arg.startsWith("--to=")) {
      const n = Number(arg.slice(5));
      if (!Number.isFinite(n) || n < 0) throw new Error(`Invalid --to frame: ${arg}`);
      opts.to = Math.round(n);
    } else if (arg === "--project") {
      opts.project = next();
    } else if (arg.startsWith("--project=")) {
      opts.project = arg.slice(10);
    } else if (arg === "--media") {
      opts.media = next();
    } else if (arg.startsWith("--media=")) {
      opts.media = arg.slice(8);
    } else if (arg === "--out") {
      opts.out = next();
    } else if (arg.startsWith("--out=")) {
      opts.out = arg.slice(6);
    } else if (arg === "--name") {
      opts.name = next();
    } else if (arg.startsWith("--name=")) {
      opts.name = arg.slice(7);
    } else if (arg === "--draft") {
      opts.quality = "draft";
    } else if (arg === "--quality") {
      const q = next().toLowerCase();
      if (q !== "master" && q !== "draft") {
        throw new Error(`Invalid --quality "${q}" (expected "master" or "draft")`);
      }
      opts.quality = q;
    } else if (arg.startsWith("--quality=")) {
      const q = arg.slice(10).toLowerCase();
      if (q !== "master" && q !== "draft") {
        throw new Error(`Invalid --quality "${q}" (expected "master" or "draft")`);
      }
      opts.quality = q;
    } else if (arg === "--capture") {
      const v = next().toLowerCase();
      if (v !== "auto" && v !== "png" && v !== "jpeg" && v !== "jpg") {
        throw new Error(`Invalid --capture \"${v}\" (expected \"auto\", \"png\", or \"jpeg\")`);
      }
      opts.capture = v === "jpg" ? "jpeg" : v;
    } else if (arg.startsWith("--capture=")) {
      const v = arg.slice(10).toLowerCase();
      if (v !== "auto" && v !== "png" && v !== "jpeg" && v !== "jpg") {
        throw new Error(`Invalid --capture \"${v}\" (expected \"auto\", \"png\", or \"jpeg\")`);
      }
      opts.capture = v === "jpg" ? "jpeg" : v;
    } else if (arg === "--capture-quality") {
      const q = Number(next());
      if (!Number.isFinite(q) || q < 1 || q > 100) {
        throw new Error(`Invalid --capture-quality \"${argv[i]}\" (expected 1..100)`);
      }
      opts.captureQuality = Math.round(q);
    } else if (arg.startsWith("--capture-quality=")) {
      const q = Number(arg.slice(18));
      if (!Number.isFinite(q) || q < 1 || q > 100) {
        throw new Error(`Invalid --capture-quality \"${arg}\" (expected 1..100)`);
      }
      opts.captureQuality = Math.round(q);
    } else if (arg === "--cut" || arg.startsWith("--cut=")) {
      const raw = arg === "--cut" ? next() : arg.slice(6);
      const cut = normalizeExportCut(raw);
      if (!cut) throw new Error(`Unknown --cut "${raw}" (expected one of: ${EXPORT_CUT_IDS.join(", ")})`);
      opts.cut = cut;
    } else if (arg === "--workers" || arg.startsWith("--workers=")) {
      const raw = arg === "--workers" ? next() : arg.slice(10);
      const w = Number(raw);
      if (!Number.isFinite(w) || w < 1) throw new Error(`Invalid --workers count: ${raw}`);
      opts.workers = Math.max(1, Math.min(MAX_EXPORT_WORKERS, Math.round(w)));
      if (Math.round(w) > MAX_EXPORT_WORKERS) {
        process.stderr.write(`[export] --workers ${raw} is above the most allowed (${MAX_EXPORT_WORKERS}); using ${MAX_EXPORT_WORKERS}.\n`);
      }
    } else if (arg === "--gpu" || arg === "--hwaccel") {
      opts.gpu = true;
    } else if (arg === "--no-gpu" || arg === "--no-hwaccel") {
      opts.gpu = false;
    } else if (arg === "--encoder") {
      opts.encoder = normalizeRequestedEncoder(next());
    } else if (arg.startsWith("--encoder=")) {
      opts.encoder = normalizeRequestedEncoder(arg.slice(10));
    } else if (arg === "--normalize") {
      opts.normalize = true;
      opts.loudnorm = "-14";
    } else if (arg === "--no-normalize") {
      opts.normalize = false;
      opts.loudnorm = "off";
    } else if (arg === "--loudnorm") {
      const v = String(next()).toLowerCase();
      if (v !== "off" && v !== "-24" && v !== "-16" && v !== "-14") {
        throw new Error(`Invalid --loudnorm "${v}" (expected "off", "-24", "-16", or "-14")`);
      }
      opts.loudnorm = v;
      opts.normalize = v !== "off";
    } else if (arg.startsWith("--loudnorm=")) {
      const v = arg.slice(11).toLowerCase();
      if (v !== "off" && v !== "-24" && v !== "-16" && v !== "-14") {
        throw new Error(`Invalid --loudnorm "${v}" (expected "off", "-24", "-16", or "-14")`);
      }
      opts.loudnorm = v;
      opts.normalize = v !== "off";
    } else if (arg === "--optical-eq") {
      opts.opticalEq = true;
    } else if (arg === "--no-optical-eq") {
      opts.opticalEq = false;
    } else if (arg === "--chapters") {
      opts.chapters = true;
    } else if (arg === "--no-chapters") {
      opts.chapters = false;
    } else if (arg === "--captions" || arg === "--subs") {
      opts.captions = true;
    } else if (arg === "--no-captions" || arg === "--no-subs") {
      opts.captions = false;
    } else if (arg === "--srt") {
      opts.srt = true;
    } else if (arg === "--no-srt") {
      opts.srt = false;
    } else if (arg === "--marks") {
      opts.marks = true;
    } else if (arg === "--no-marks") {
      opts.marks = false;
    } else if (arg === "--url") {
      opts.url = next();
    } else if (arg.startsWith("--url=")) {
      opts.url = arg.slice(6);
    } else if (arg === "--job") {
      opts.job = next();
    } else if (arg.startsWith("--job=")) {
      opts.job = arg.slice(6);
    } else if (arg === "--progress-json") {
      opts.progressJson = true;
    }
  }

  return opts;
}

/**
 * Waits for the render page to open its film. When it can't (an in-app job the server no longer holds, a bad
 * --project file), the page says why in window.__renderError, and the export stops with that reason rather than a
 * bare timeout.
 */
async function waitForRenderPage(page) {
  await page.waitForFunction(
    () => Boolean((window.__render && window.__render.ready) || window.__renderError),
    null,
    { timeout: 60000 },
  );
  const reason = await page.evaluate(() => window.__renderError || "");
  if (reason) throw new Error(`The render page could not open the film: ${reason}`);
}

function resolveMediaDir(rawMedia) {
  if (!rawMedia) return "";
  const abs = path.resolve(process.cwd(), rawMedia);
  if (!fs.existsSync(abs)) {
    throw new Error(`Media path does not exist: ${abs}`);
  }
  const nestedPublic = path.join(abs, "public");
  if (
    fs.existsSync(nestedPublic) &&
    fs.statSync(nestedPublic).isDirectory() &&
    !fs.existsSync(path.join(abs, "film")) &&
    !fs.existsSync(path.join(abs, "audio"))
  ) {
    return nestedPublic;
  }
  return abs;
}

function makeWavHeader(dataSizeBytes, sampleRate = SAMPLE_RATE) {
  const numChannels = 2;
  const bitsPerSample = 16;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const byteRate = sampleRate * blockAlign;
  const header = Buffer.alloc(44);
  header.write("RIFF", 0, "ascii");
  header.writeUInt32LE(36 + dataSizeBytes, 4);
  header.write("WAVE", 8, "ascii");
  header.write("fmt ", 12, "ascii");
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36, "ascii");
  header.writeUInt32LE(dataSizeBytes, 40);
  return header;
}

/**
 * ITU-R BS.1770-4 K-weighted -14 LUFS loudness normalization + -1.0 dBTP smooth peak ceiling
 * across the entire assembled 16-bit stereo WAV file, preserving exact sample count.
 */
async function normalizeWav16StereoFileInPlace(
  wavPath,
  sampleRate = SAMPLE_RATE,
  targetLufs = -14,
) {
  const raw = await fsp.readFile(wavPath);
  if (raw.length <= 44) return;
  const numSamples = Math.floor((raw.length - 44) / 4);
  if (numSamples <= 0) return;

  const left = new Float32Array(numSamples);
  const right = new Float32Array(numSamples);
  let off = 44;
  for (let i = 0; i < numSamples; i += 1) {
    left[i] = raw.readInt16LE(off) / 32768;
    right[i] = raw.readInt16LE(off + 2) / 32768;
    off += 4;
  }

  const kEnergy = (samples) => {
    const out = new Float32Array(numSamples);
    const b0 = 1.53512485958697;
    const b1 = -2.69169618940638;
    const b2 = 1.19839281085285;
    const a1 = -1.69065929318241;
    const a2 = 0.73248077421585;
    const hb0 = 1.0;
    const hb1 = -2.0;
    const hb2 = 1.0;
    const ha1 = -1.99004745483398;
    const ha2 = 0.99007225036621;
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    let hx1 = 0, hx2 = 0, hy1 = 0, hy2 = 0;
    for (let i = 0; i < numSamples; i += 1) {
      const x0 = samples[i];
      const y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      x2 = x1;
      x1 = x0;
      y2 = y1;
      y1 = y0;
      const hy0 = hb0 * y0 + hb1 * hx1 + hb2 * hx2 - ha1 * hy1 - ha2 * hy2;
      hx2 = hx1;
      hx1 = y0;
      hy2 = hy1;
      hy1 = hy0;
      out[i] = hy0 * hy0;
    }
    return out;
  };

  const sqL = kEnergy(left);
  const sqR = kEnergy(right);
  const blockLen = Math.max(1, Math.round(0.4 * sampleRate));
  const hopLen = Math.max(1, Math.round(0.1 * sampleRate));
  const blockPowers = [];
  if (numSamples >= blockLen) {
    for (let s = 0; s + blockLen <= numSamples; s += hopLen) {
      let sum = 0;
      for (let i = s; i < s + blockLen; i += 1) sum += sqL[i] + sqR[i];
      blockPowers.push(sum / blockLen);
    }
  } else {
    let sum = 0;
    for (let i = 0; i < numSamples; i += 1) sum += sqL[i] + sqR[i];
    blockPowers.push(sum / numSamples);
  }

  const absGate = Math.pow(10, (-70 + 0.691) / 10);
  const absGated = blockPowers.filter((p) => p > absGate);
  let measuredLufs = -Infinity;
  if (absGated.length > 0) {
    const meanAbs = absGated.reduce((a, v) => a + v, 0) / absGated.length;
    const relGateLufs = -0.691 + 10 * Math.log10(meanAbs) - 10;
    const relGate = Math.pow(10, (relGateLufs + 0.691) / 10);
    const relGated = absGated.filter((p) => p >= relGate);
    const set = relGated.length > 0 ? relGated : absGated;
    const meanFinal = set.reduce((a, v) => a + v, 0) / set.length;
    if (meanFinal > 0) measuredLufs = -0.691 + 10 * Math.log10(meanFinal);
  }

  const ceilingDb = targetLufs <= -24 ? -2.0 : targetLufs <= -16 ? -1.5 : -1.0;
  const ceilingLinear = Math.pow(10, ceilingDb / 20);
  const gainDb = Number.isFinite(measuredLufs)
    ? Math.max(-24, Math.min(12, targetLufs - measuredLufs))
    : 0;
  const linearGain = Math.pow(10, gainDb / 20);
  const releaseCoeff = Math.exp(-1 / Math.max(1, 0.06 * sampleRate));

  let envGain = 1.0;
  off = 44;
  for (let i = 0; i < numSamples; i += 1) {
    let l = left[i] * linearGain;
    let r = right[i] * linearGain;
    const absMax = Math.max(Math.abs(l), Math.abs(r));
    const needed = absMax > ceilingLinear ? ceilingLinear / absMax : 1.0;
    if (needed < envGain) {
      envGain = needed;
    } else {
      envGain = releaseCoeff * envGain + (1 - releaseCoeff) * 1.0;
      if (needed < envGain) envGain = needed;
    }
    l = Math.max(-1, Math.min(1, l * envGain));
    r = Math.max(-1, Math.min(1, r * envGain));
    raw.writeInt16LE(Math.round(l < 0 ? l * 32768 : l * 32767), off);
    raw.writeInt16LE(Math.round(r < 0 ? r * 32768 : r * 32767), off + 2);
    off += 4;
  }

  await fsp.writeFile(wavPath, raw);
}

function runFfmpeg(ffmpegBin, args, onChild) {
  return new Promise((resolve, reject) => {
    const child = spawn(ffmpegBin, args, { stdio: ["ignore", "pipe", "pipe"] });
    onChild?.(child);
    let stderr = "";
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
      if (stderr.length > 16000) stderr = stderr.slice(-16000);
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited with code ${code}: ${stderr.slice(-800)}`));
    });
  });
}

/**
 * Fast frame capture for export.
 *
 * `page.screenshot()` re-issues layout/metrics round trips on every call and
 * always asks Chromium for a size-optimised PNG. Talking to CDP directly lets us
 * ask for `optimizeForSpeed` (trade a larger file for a much faster encode) and
 * halve the number of protocol round trips per frame. Falls back to Playwright's
 * own screenshot if the browser refuses the CDP call.
 */
function makeFrameGrabber(page, format, quality) {
  let session = null;
  let cdpFailed = false;
  return async () => {
    if (!cdpFailed) {
      try {
        if (!session) session = await page.context().newCDPSession(page);
        const shot = await session.send("Page.captureScreenshot", {
          format,
          ...(format === "jpeg" ? { quality } : {}),
          optimizeForSpeed: true,
          fromSurface: true,
          captureBeyondViewport: false,
        });
        return Buffer.from(shot.data, "base64");
      } catch {
        cdpFailed = true;
        session = null;
      }
    }
    return format === "jpeg"
      ? page.screenshot({ type: "jpeg", quality, animations: "disabled" })
      : page.screenshot({ type: "png", animations: "disabled" });
  };
}

function createSemaphore(limit) {
  let active = 0;
  const queue = [];
  const acquire = () =>
    new Promise((resolve) => {
      if (active < limit) {
        active += 1;
        resolve();
      } else {
        queue.push(resolve);
      }
    });
  const release = () => {
    const next = queue.shift();
    if (next) next();
    else active = Math.max(0, active - 1);
  };
  return { acquire, release };
}

/** True when something at baseUrl serves the Scarlet Keyframe editor page. */
async function isScarletKeyframeServer(baseUrl) {
  try {
    const res = await fetch(`${baseUrl}/`, {
      redirect: "follow",
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return false;
    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("text/html")) return false;
    const html = await res.text();
    return html.includes('id="root"');
  } catch {
    return false;
  }
}

async function main() {
  const opts = parseCliArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }

  const isDraft = opts.quality === "draft";
  const renderWidth = isDraft ? 1280 : 1920;
  const renderHeight = isDraft ? 720 : 1080;
  const captureFormat = opts.capture === "auto" ? (isDraft ? "jpeg" : "png") : opts.capture;
  const captureQuality = Math.min(100, Math.max(1, Math.round(opts.captureQuality)));
  const captureLabel =
    captureFormat === "jpeg" ? `JPEG q${captureQuality} capture` : "PNG lossless capture";
  const stageMs = { setFrame: 0, capture: 0, pipe: 0 };
  const captureStart = Date.now();
  const grabberByPage = new WeakMap();
  const grabberFor = (page) => {
    let grab = grabberByPage.get(page);
    if (!grab) {
      grab = makeFrameGrabber(page, captureFormat, captureQuality);
      grabberByPage.set(page, grab);
    }
    return grab;
  };

  const emitProgress = (payload) => {
    if (opts.progressJson) {
      process.stdout.write(`${JSON.stringify({ type: "progress", ...payload })}\n`);
    } else if (payload.phase) {
      const pct = payload.percent !== undefined ? ` (${Math.round(payload.percent)}%)` : "";
      process.stderr.write(`\r\x1b[K[export] ${payload.phase}${pct}`);
    }
  };

  const ffmpegBin = await resolveFfmpegBinary();
  const mediaDir = resolveMediaDir(opts.media);
  if (mediaDir) {
    process.env.SCARLETT_WITNESS_PUBLIC = mediaDir;
  }

  let cliProjectPayload = null;
  let cliSourceName = "";
  if (opts.project) {
    const absProj = path.resolve(process.cwd(), opts.project);
    if (!fs.existsSync(absProj)) {
      throw new Error(`Project file does not exist: ${absProj}`);
    }
    const rawProjText = await fsp.readFile(absProj, "utf8");
    cliProjectPayload = JSON.parse(rawProjText);
    cliSourceName = path.basename(absProj);
  }

  const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), "frame24-export-"));
  let viteServer = null;
  const activeBrowsers = new Set();
  const activeFfmpegs = new Set();
  let cancelled = false;

  const cleanup = async () => {
    for (const proc of activeFfmpegs) {
      if (proc && !proc.killed) {
        try {
          proc.kill("SIGKILL");
        } catch {
          // ignore
        }
      }
    }
    activeFfmpegs.clear();

    const browsers = [...activeBrowsers];
    activeBrowsers.clear();
    await Promise.all(browsers.map((b) => b.close().catch(() => undefined)));

    if (viteServer) {
      const s = viteServer;
      viteServer = null;
      await s.close().catch(() => undefined);
    }
    await fsp.rm(tmpDir, { recursive: true, force: true }).catch(() => undefined);
  };

  const handleSignal = () => {
    cancelled = true;
    void cleanup().finally(() => process.exit(130));
  };
  process.on("SIGTERM", handleSignal);
  process.on("SIGINT", handleSignal);

  try {
    let serverBaseUrl = opts.url.replace(/\/+$/, "");
    let usingRunningServer = false;
    if (!serverBaseUrl && (await isScarletKeyframeServer(DEFAULT_SERVE_URL))) {
      serverBaseUrl = DEFAULT_SERVE_URL;
      usingRunningServer = true;
      if (!opts.progressJson) {
        process.stderr.write(
          `\n[export] Rendering from the running server at ${serverBaseUrl} (npm run serve).\n`,
        );
      }
      emitProgress({
        phase: `Using the running production server at ${serverBaseUrl}…`,
        completedFrames: 0,
        totalFrames: 1,
        percent: 1,
      });
    }
    if (!serverBaseUrl) {
      emitProgress({
        phase: "Starting local Vite render server…",
        completedFrames: 0,
        totalFrames: 1,
        percent: 1,
      });
      viteServer = await createViteServer({
        root: REPO_ROOT,
        logLevel: "error",
        server: {
          host: "127.0.0.1",
          port: 0,
          strictPort: false,
        },
      });
      await viteServer.listen();
      const addr = viteServer.httpServer?.address();
      const port = typeof addr === "object" && addr ? addr.port : 5173;
      serverBaseUrl = `http://127.0.0.1:${port}`;
    }

    let effectiveJobId = opts.job;
    if (cliProjectPayload !== null) {
      const regRes = await fetch(`${serverBaseUrl}/__api/export/register-cli`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cliProjectPayload, cliSourceName }),
      });
      if (!regRes.ok) {
        throw new Error(`Failed to register --project payload (${regRes.status})`);
      }
      const regData = await regRes.json();
      effectiveJobId = regData.jobId;
    }

    emitProgress({
      phase: `Launching headless Chromium (${renderWidth}×${renderHeight}${opts.workers > 1 ? `, ${opts.workers} workers` : ""}, ${opts.gpu ? "GPU" : "CPU"})…`,
      completedFrames: 0,
      totalFrames: 1,
      percent: 3,
    });

    const launchBrowser = await prepareChromiumLauncher({ gpu: opts.gpu });

    const makeRenderUrl = (fFrom, fTo) => {
      const query = new URLSearchParams();
      query.set("render", "1");
      query.set("from", String(fFrom));
      if (fTo !== null && fTo !== undefined) query.set("to", String(fTo));
      query.set("captions", opts.captions ? "1" : "0");
      query.set("marks", opts.marks ? "1" : "0");
      if (isDraft) {
        query.set("w", String(renderWidth));
        query.set("h", String(renderHeight));
      }
      // A job (the app's open project, or --project) carries its own film; otherwise the page builds the chosen cut.
      if (effectiveJobId) query.set("job", effectiveJobId);
      else query.set("cut", opts.cut);
      return `${serverBaseUrl}/?${query.toString()}`;
    };

    const primaryBrowser = await launchBrowser();
    activeBrowsers.add(primaryBrowser);
    const primaryCtx = await primaryBrowser.newContext({
      viewport: { width: renderWidth, height: renderHeight },
      deviceScaleFactor: 1,
    });
    const primaryPage = await primaryCtx.newPage();

    await primaryPage.goto(makeRenderUrl(opts.from ?? 0, opts.to), {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });
    await waitForRenderPage(primaryPage);
    await primaryPage.evaluate(() => (document.fonts ? document.fonts.ready.then(() => true) : true));

    const filmBounds = await primaryPage.evaluate(() => {
      let webglRenderer = "";
      try {
        const c = document.createElement("canvas");
        const gl = c.getContext("webgl", { powerPreference: "high-performance" });
        if (gl) {
          const dbg = gl.getExtension("WEBGL_debug_renderer_info");
          webglRenderer = String(
            dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER),
          );
          gl.getExtension("WEBGL_lose_context")?.loseContext();
        }
      } catch {
        // ignore
      }
      return {
        totalFrames: window.__render.totalFrames,
        from: window.__render.from,
        to: window.__render.to,
        cutLabel: window.__render.cutLabel || "",
        webglRenderer,
      };
    });
    if (!effectiveJobId && !filmBounds.cutLabel) {
      // A page from before --cut existed ignores ?cut= and builds another film; say so instead of rendering it.
      throw new Error(
        `The server at ${serverBaseUrl} runs an older build of the app that can't render a chosen cut, so it would make the wrong film. Restart \`npm run serve\` (it rebuilds on start) and run the export again.`,
      );
    }
    if (filmBounds.cutLabel && !opts.progressJson) {
      process.stderr.write(`\n[export] Rendering ${filmBounds.cutLabel} (${filmBounds.totalFrames} frames).\n`);
    }

    const browserGpuActive =
      opts.gpu &&
      Boolean(launchBrowser.gpuAccelerated) &&
      !isSoftwareWebglRenderer(filmBounds.webglRenderer);

    const maxFrameIdx = Math.max(0, filmBounds.totalFrames - 1);
    const fromFrame =
      opts.from !== null ? Math.max(0, Math.min(maxFrameIdx, opts.from)) : filmBounds.from;
    const toFrame =
      opts.to !== null ? Math.max(fromFrame, Math.min(maxFrameIdx, opts.to)) : maxFrameIdx;

    if (opts.to !== null && opts.from !== null && opts.to < opts.from) {
      throw new Error(`--to (${opts.to}) must be >= --from (${opts.from})`);
    }

    const expectedFrames = toFrame - fromFrame + 1;
    const isWholeFilm = fromFrame === 0 && toFrame === maxFrameIdx;

    // Resolve output paths
    const outResolved = path.resolve(process.cwd(), opts.out);
    let finalMp4Path;
    if (outResolved.toLowerCase().endsWith(".mp4")) {
      finalMp4Path = outResolved;
      await fsp.mkdir(path.dirname(finalMp4Path), { recursive: true });
    } else {
      await fsp.mkdir(outResolved, { recursive: true });
      const defaultStem = cliSourceName
        ? cliSourceName.replace(/\.(?:reel\.json|json)$/i, "")
        : effectiveJobId
          ? "nobodys-witness"
          : `nobodys-witness-${opts.cut}`;
      const baseSlug = (opts.name || defaultStem).replace(/[^a-zA-Z0-9._-]+/g, "-");
      const draftSuffix = isDraft ? "-720p" : "";
      const fileStem = isWholeFilm
        ? `${baseSlug}${draftSuffix}`
        : `${baseSlug}-${fromFrame}-${toFrame}${draftSuffix}`;
      finalMp4Path = path.join(outResolved, `${fileStem}.mp4`);
    }
    const finalSrtPath = finalMp4Path.replace(/\.mp4$/i, ".srt");

    const tempVideoPath = path.join(tmpDir, "picture.mp4");
    const tempWavPath = path.join(tmpDir, "sound.wav");

    // 1. Partition [fromFrame..toFrame] across W workers (1..MAX_EXPORT_WORKERS, exact sum == expectedFrames)
    const workerCount = Math.max(
      1,
      Math.min(clampExportWorkers(opts.workers), Math.ceil(expectedFrames / 2)),
    );
    const segments = [];
    const basePerWorker = Math.floor(expectedFrames / workerCount);
    const remainder = expectedFrames % workerCount;
    let segCursor = fromFrame;
    for (let w = 0; w < workerCount; w += 1) {
      const segFrames = basePerWorker + (w < remainder ? 1 : 0);
      const outPath =
        workerCount === 1
          ? tempVideoPath
          : path.join(tmpDir, `seg-${String(w).padStart(3, "0")}.mp4`);
      segments.push({
        index: w,
        from: segCursor,
        to: segCursor + segFrames - 1,
        count: segFrames,
        outPath,
      });
      segCursor += segFrames;
    }

    // Select hardware GPU or CPU H.264 encoder and launch secondary workers in parallel
    const [initialEncoderPlan, extraWorkers] = await Promise.all([
      selectVideoEncoder({
        ffmpegBin,
        gpu: opts.gpu,
        requestedEncoder: opts.encoder,
        quality: opts.quality,
        workers: workerCount,
      }),
      workerCount > 1
        ? Promise.all(
            segments.slice(1).map(async (seg) => {
              const b = await launchBrowser();
              activeBrowsers.add(b);
              const ctx = await b.newContext({
                viewport: { width: renderWidth, height: renderHeight },
                deviceScaleFactor: 1,
              });
              const p = await ctx.newPage();
              await p.goto(makeRenderUrl(seg.from, seg.to), {
                waitUntil: "domcontentloaded",
                timeout: 60000,
              });
              await waitForRenderPage(p);
              await p.evaluate(() =>
                document.fonts ? document.fonts.ready.then(() => true) : true,
              );
              return { browser: b, page: p };
            }),
          )
        : Promise.resolve([]),
    ]);

    const extraBrowsers = extraWorkers.map((w) => w.browser);
    const extraPages = extraWorkers.map((w) => w.page);

    let activeEncoderPlan = initialEncoderPlan;
    let completedFramesTotal = 0;

    const formatAccelBadge = (plan) => {
      const parts = [];
      if (workerCount > 1) parts.push(`${workerCount}w`);
      parts.push(browserGpuActive ? "GPU WebGL" : "CPU WebGL");
      parts.push(plan.id);
      return parts.join(" · ");
    };

    const runAllSegments = async (plan) => {
      const streamDirect = (plan.maxConcurrentSessions ?? workerCount) >= workerCount;
      const encodeSem = streamDirect
        ? null
        : createSemaphore(Math.max(1, plan.maxConcurrentSessions ?? 1));
      const accelBadge = formatAccelBadge(plan);

      const encodeSegmentStreaming = async (seg, page) => {
        const grab = grabberFor(page);
        const segArgs = buildSegmentEncodeArgs({
          plan,
          quality: opts.quality,
          capture: captureFormat,
          fps: FPS,
          frameCount: seg.count,
          outPath: seg.outPath,
        });

        const encoder = spawn(ffmpegBin, segArgs, {
          stdio: ["pipe", "ignore", "pipe"],
        });
        activeFfmpegs.add(encoder);
        encoder.stdin.on("error", () => {});
        let stderr = "";
        encoder.stderr.on("data", (d) => {
          stderr += d.toString();
          if (stderr.length > 12000) stderr = stderr.slice(-12000);
        });
        const exitPromise = new Promise((resolve, reject) => {
          encoder.on("error", reject);
          encoder.on("close", (code) => {
            activeFfmpegs.delete(encoder);
            if (code === 0) resolve();
            else reject(new Error(`ffmpeg segment ${seg.index} exited ${code}: ${stderr.slice(-800)}`));
          });
        });

        try {
          for (let f = seg.from; f <= seg.to; f += 1) {
            if (cancelled) throw new Error("Export cancelled");
            let stageStart = performance.now();
            await page.evaluate((frameIndex) => window.__render.setFrame(frameIndex), f);
            stageMs.setFrame += performance.now() - stageStart;
            stageStart = performance.now();
            const imgBuf = await grab();
            stageMs.capture += performance.now() - stageStart;
            stageStart = performance.now();
            const canContinue = encoder.stdin.write(imgBuf);
            if (!canContinue) {
              await once(encoder.stdin, "drain");
            }
            stageMs.pipe += performance.now() - stageStart;
            completedFramesTotal += 1;
            const pct = Math.min(82, 5 + (completedFramesTotal / expectedFrames) * 77);
            emitProgress({
              phase: `Rendering picture frame ${completedFramesTotal} / ${expectedFrames} (${accelBadge})`,
              frame: f,
              completedFrames: completedFramesTotal,
              totalFrames: expectedFrames,
              percent: pct,
            });
          }
          encoder.stdin.end();
        } catch (err) {
          try {
            encoder.kill("SIGKILL");
          } catch {
            // ignore
          }
          await exitPromise.catch(() => undefined);
          throw err;
        }

        await exitPromise;
      };

      const encodeSegmentStaged = async (seg, page) => {
        const grab = grabberFor(page);
        const ext = captureFormat === "jpeg" ? "jpg" : "png";
        const segFramesDir = path.join(tmpDir, `frames-${String(seg.index).padStart(3, "0")}`);
        await fsp.mkdir(segFramesDir, { recursive: true });
        try {
          let localIdx = 0;
          for (let f = seg.from; f <= seg.to; f += 1) {
            if (cancelled) throw new Error("Export cancelled");
            let stageStart = performance.now();
            await page.evaluate((frameIndex) => window.__render.setFrame(frameIndex), f);
            stageMs.setFrame += performance.now() - stageStart;
            stageStart = performance.now();
            const imgBuf = await grab();
            stageMs.capture += performance.now() - stageStart;
            stageStart = performance.now();
            const frameFile = path.join(
              segFramesDir,
              `frame-${String(localIdx).padStart(6, "0")}.${ext}`,
            );
            await fsp.writeFile(frameFile, imgBuf);
            stageMs.pipe += performance.now() - stageStart;
            localIdx += 1;
            completedFramesTotal += 1;
            const pct = Math.min(80, 5 + (completedFramesTotal / expectedFrames) * 75);
            emitProgress({
              phase: `Rendering picture frame ${completedFramesTotal} / ${expectedFrames} (${accelBadge})`,
              frame: f,
              completedFrames: completedFramesTotal,
              totalFrames: expectedFrames,
              percent: pct,
            });
          }

          await encodeSem.acquire();
          try {
            if (cancelled) throw new Error("Export cancelled");
            const segArgs = buildSegmentEncodeArgs({
              plan,
              quality: opts.quality,
              capture: captureFormat,
              fps: FPS,
              frameCount: seg.count,
              outPath: seg.outPath,
              sequencePattern: path.join(segFramesDir, `frame-%06d.${ext}`),
            });
            await runFfmpeg(ffmpegBin, segArgs, (child) => activeFfmpegs.add(child));
          } finally {
            encodeSem.release();
          }
        } finally {
          await fsp.rm(segFramesDir, { recursive: true, force: true }).catch(() => undefined);
        }
      };

      await Promise.all(
        segments.map((seg, idx) => {
          const page = idx === 0 ? primaryPage : extraPages[idx - 1];
          return streamDirect
            ? encodeSegmentStreaming(seg, page)
            : encodeSegmentStaged(seg, page);
        }),
      );
    };

    try {
      await runAllSegments(activeEncoderPlan);
    } catch (err) {
      if (cancelled || !activeEncoderPlan.hardware || opts.encoder !== "auto") {
        throw err;
      }
      // Runtime safety fallback: ensure all segments share identical libx264 SPS/PPS for concat copy
      for (const proc of activeFfmpegs) {
        if (proc && !proc.killed) {
          try {
            proc.kill("SIGKILL");
          } catch {
            // ignore
          }
        }
      }
      activeFfmpegs.clear();
      await Promise.all(
        segments.map((s) => fsp.rm(s.outPath, { force: true }).catch(() => undefined)),
      );
      completedFramesTotal = 0;
      activeEncoderPlan = makeSoftwareEncoderPlan(opts.quality, workerCount);
      emitProgress({
        phase: "Hardware H.264 encoder failed mid-render; retrying with libx264 (CPU)…",
        completedFrames: 0,
        totalFrames: expectedFrames,
        percent: 5,
      });
      await runAllSegments(activeEncoderPlan);
    }

    // Close secondary worker browsers immediately after picture capture
    if (extraBrowsers.length > 0) {
      await Promise.all(
        extraBrowsers.map(async (b) => {
          activeBrowsers.delete(b);
          await b.close().catch(() => undefined);
        }),
      );

      // Concatenate segment MP4s losslessly
      emitProgress({
        phase: `Concatenating ${workerCount} video segments…`,
        completedFrames: expectedFrames,
        totalFrames: expectedFrames,
        percent: 84,
      });
      const concatListPath = path.join(tmpDir, "concat.txt");
      const concatBody = segments
        .map((s) => `file '${s.outPath.replace(/'/g, "'\\''")}'`)
        .join("\n");
      await fsp.writeFile(concatListPath, `${concatBody}\n`, "utf8");
      await runFfmpeg(
        ffmpegBin,
        [
          "-y",
          "-f",
          "concat",
          "-safe",
          "0",
          "-i",
          concatListPath,
          "-c",
          "copy",
          "-video_track_timescale",
          String(FPS),
          "-frames:v",
          String(expectedFrames),
          tempVideoPath,
        ],
        (child) => activeFfmpegs.add(child),
      );
    }

    // 2. Mix 4-track audio (voices, SFX, music with fades & ducking, ambience) via OfflineAudioContext
    emitProgress({
      phase: "Mixing 4-track audio (voices, SFX, music fades & ducking, ambience)…",
      completedFrames: expectedFrames,
      totalFrames: expectedFrames,
      percent: 86,
    });

    const totalPcmBytes = expectedFrames * SAMPLES_PER_FRAME * BYTES_PER_STEREO_SAMPLE;
    const wavHandle = await fsp.open(tempWavPath, "w");
    try {
      await wavHandle.write(makeWavHeader(totalPcmBytes, SAMPLE_RATE));
      let chunkStart = fromFrame;
      while (chunkStart <= toFrame) {
        if (cancelled) throw new Error("Export cancelled");
        const chunkEnd = Math.min(toFrame, chunkStart + AUDIO_CHUNK_FRAMES - 1);
        const chunkFrames = chunkEnd - chunkStart + 1;
        const expectedChunkBytes = chunkFrames * SAMPLES_PER_FRAME * BYTES_PER_STEREO_SAMPLE;

        const b64Wav = await primaryPage.evaluate(
          ([a, b, sr, eq]) => window.__render.renderAudioOffline(a, b, sr, false, eq),
          [chunkStart, chunkEnd, SAMPLE_RATE, opts.opticalEq],
        );
        const wavBuf = Buffer.from(b64Wav, "base64");
        const pcmSlice = wavBuf.subarray(44);
        if (pcmSlice.length >= expectedChunkBytes) {
          await wavHandle.write(pcmSlice.subarray(0, expectedChunkBytes));
        } else {
          await wavHandle.write(pcmSlice);
          await wavHandle.write(Buffer.alloc(expectedChunkBytes - pcmSlice.length));
        }

        const audioProgress = 86 + ((chunkEnd - fromFrame + 1) / expectedFrames) * 7;
        emitProgress({
          phase: "Mixing 4-track audio…",
          completedFrames: expectedFrames,
          totalFrames: expectedFrames,
          percent: Math.min(93, audioProgress),
        });
        chunkStart = chunkEnd + 1;
      }
    } finally {
      await wavHandle.close();
    }

    if (opts.loudnorm === "-24" || opts.loudnorm === "-16" || opts.loudnorm === "-14") {
      const targetNum = Number(opts.loudnorm);
      const ceilStr = targetNum <= -24 ? "−2.0 dBTP" : targetNum <= -16 ? "−1.5 dBTP" : "−1.0 dBTP";
      emitProgress({
        phase: `Normalizing audio loudness (${targetNum} LUFS / ${ceilStr})…`,
        completedFrames: expectedFrames,
        totalFrames: expectedFrames,
        percent: 94,
      });
      await normalizeWav16StereoFileInPlace(tempWavPath, SAMPLE_RATE, targetNum);
    }

    // 3. Generate sidecar .srt if enabled
    if (opts.srt) {
      const srtText = await primaryPage.evaluate(
        ([a, b]) => window.__render.getSrt(a, b),
        [fromFrame, toFrame],
      );
      await fsp.writeFile(finalSrtPath, srtText, "utf8");
    }

    // 3b. Generate FFMETADATA1 chapters if enabled
    let chaptersMetaPath = "";
    if (opts.chapters) {
      const ffmetaText = await primaryPage.evaluate(
        ([a, b]) =>
          typeof window.__render.getFfmetadataChapters === "function"
            ? window.__render.getFfmetadataChapters(a, b)
            : "",
        [fromFrame, toFrame],
      );
      if (ffmetaText && ffmetaText.includes("[CHAPTER]")) {
        chaptersMetaPath = path.join(tmpDir, "chapters.ffmetadata");
        await fsp.writeFile(chaptersMetaPath, ffmetaText, "utf8");
      }
    }

    // Close primary Chromium before final mux
    activeBrowsers.delete(primaryBrowser);
    await primaryBrowser.close();

    // 4. Mux H.264 video + AAC audio (+ optional chapter metadata) with exact frame count `to - from + 1`
    emitProgress({
      phase: "Muxing H.264 video + AAC audio…",
      completedFrames: expectedFrames,
      totalFrames: expectedFrames,
      percent: 96,
    });

    const exactDurationSec = (expectedFrames / FPS).toFixed(6);
    const muxArgs = [
      "-y",
      "-i",
      tempVideoPath,
      "-i",
      tempWavPath,
      ...(chaptersMetaPath ? ["-f", "ffmetadata", "-i", chaptersMetaPath] : []),
      "-map",
      "0:v:0",
      "-map",
      "1:a:0",
      ...(chaptersMetaPath ? ["-map_metadata", "2", "-map_chapters", "2"] : []),
      "-c:v",
      "copy",
      "-video_track_timescale",
      String(FPS),
      "-frames:v",
      String(expectedFrames),
      "-c:a",
      "aac",
      "-b:a",
      isDraft ? "160k" : "192k",
      "-ar",
      String(SAMPLE_RATE),
      "-ac",
      "2",
      "-af",
      `apad,atrim=0:${exactDurationSec}`,
      "-movflags",
      "+faststart",
      finalMp4Path,
    ];
    await runFfmpeg(ffmpegBin, muxArgs, (child) => activeFfmpegs.add(child));

    if (!opts.progressJson) {
      process.stderr.write("\r\x1b[K");
      console.log(
        `Exported ${expectedFrames} exact frame${expectedFrames === 1 ? "" : "s"} (${fromFrame}..${toFrame} @ ${FPS} fps, ${renderWidth}x${renderHeight}, ${workerCount}w, ${browserGpuActive ? "GPU WebGL" : "CPU WebGL"}, ${activeEncoderPlan.id}, ${captureLabel}) -> ${finalMp4Path}${opts.srt ? ` (+ ${finalSrtPath})` : ""}`,
      );
      if (usingRunningServer) {
        console.log(`Rendered from the running server at ${serverBaseUrl}.`);
      }
      const wallSec = (Date.now() - captureStart) / 1000;
      const per = Math.max(1, expectedFrames);
      const ms = (v) => (v / per).toFixed(1);
      console.log(
        `Picture pass: ${wallSec.toFixed(1)}s wall (${(expectedFrames / Math.max(0.001, wallSec)).toFixed(2)} fps) — per frame: setFrame ${ms(stageMs.setFrame)}ms, capture ${ms(stageMs.capture)}ms, pipe/write ${ms(stageMs.pipe)}ms`,
      );
      const suggested = suggestExportWorkers();
      if (workerCount === 1 && suggested > 1) {
        console.log(
          `Tip: this machine has ${os.cpus().length} CPUs and is using one render worker. --workers ${suggested} usually cuts wall time by 2-4x; each worker adds one Chromium (about 300-600 MB RAM).`,
        );
      } else if (workerCount > 1 && stageMs.capture < stageMs.setFrame) {
        console.log(
          "Tip: frame setup is now the slowest stage, so more workers (rather than a different capture format) is the next lever.",
        );
      }
    } else {
      process.stdout.write(
        `${JSON.stringify({
          type: "done",
          fromFrame,
          toFrame,
          totalFrames: expectedFrames,
          workers: workerCount,
          videoEncoder: activeEncoderPlan.id,
          gpu: {
            requested: opts.gpu,
            browserGpu: browserGpuActive,
            webglRenderer: filmBounds.webglRenderer,
            videoEncoder: activeEncoderPlan.id,
            hardwareEncoding: activeEncoderPlan.hardware,
          },
          mp4Path: finalMp4Path,
          srtPath: opts.srt ? finalSrtPath : null,
          percent: 100,
          phase: "Complete",
        })}\n`,
      );
    }
  } finally {
    await cleanup();
  }
}

const isDirectExecution = (() => {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync(process.argv[1]) === fs.realpathSync(__filename);
  } catch {
    return path.resolve(process.argv[1]) === __filename;
  }
})();

if (isDirectExecution) {
  main().catch((err) => {
    const message = err instanceof Error ? err.message : String(err);
    if (process.argv.includes("--progress-json")) {
      process.stdout.write(`${JSON.stringify({ type: "error", error: message })}\n`);
    } else {
      process.stderr.write(`\n[export] ERROR: ${message}\n`);
    }
    process.exit(1);
  });
}
