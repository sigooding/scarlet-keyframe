/**
 * The editor's light copies of the film's clips, and a still of each clip's first frame.
 *
 * The dev and preview servers make them in the background (vite-plugins/video-proxies.ts, which says why) and answer
 * `/__api/video-proxies` with the ones that are ready and newer than their clip. This module asks once, and again
 * every few seconds while copies are still being made, and answers:
 *
 * - `proxyFor(src)`: the light copy's URL, for the viewer while editing, or the clip itself;
 * - `posterFor(src)`: the first-frame still (thumbnails, and the viewer's poster while a clip loads), or undefined.
 *
 * Nothing here is required: on a `file:` page, or with no server answering, every clip plays itself and has no still.
 * The render page and the MP4 export never call it.
 */
import { useEffect, useState } from "react";

export const VIDEO_PROXY_API = "/__api/video-proxies";

export interface VideoCopies {
  proxy?: string;
  poster?: string;
}

interface IndexAnswer {
  version?: number;
  clips?: Record<string, VideoCopies>;
  pending?: number;
}

const POLL_MS = 8000;
const MAX_POLLS = 150; // 20 minutes of copies being made

let state: "idle" | "loading" | "ready" | "unavailable" = "idle";
let copies = new Map<string, VideoCopies>();
let generation = 0;
let polls = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function notify(): void {
  generation += 1;
  for (const listener of listeners) {
    try {
      listener();
    } catch {
      /* a listener must not break the others */
    }
  }
}

/** A clip reference as the server lists it: the site path, no origin, query or `video:` prefix, spaces literal. */
export function clipKey(ref: string | undefined): string | undefined {
  if (!ref) return undefined;
  let value = ref.trim().replace(/^video:/i, "");
  if (!value || /^(?:data:|blob:|asset:)/i.test(value)) return undefined;
  value = value.replace(/^[a-z]+:\/\/[^/]+/i, "").split("#")[0].split("?")[0];
  if (!/\.(?:mp4|webm)$/i.test(value)) return undefined;
  const parts = value.replace(/^\.?\/+/, "").replace(/^public\//, "").split("/").filter(Boolean);
  return `/${parts
    .map((part) => {
      try {
        return decodeURIComponent(part);
      } catch {
        return part;
      }
    })
    .join("/")}`;
}

/** Fills the lookup from an answer (exported for the tests). */
export function setVideoCopies(entries: Record<string, VideoCopies> | undefined): void {
  const next = new Map<string, VideoCopies>();
  for (const [src, entry] of Object.entries(entries ?? {})) {
    const key = clipKey(src);
    if (key && entry && (entry.proxy || entry.poster)) next.set(key, entry);
  }
  const same =
    next.size === copies.size &&
    [...next].every(([key, entry]) => copies.get(key)?.proxy === entry.proxy && copies.get(key)?.poster === entry.poster);
  copies = next;
  state = "ready";
  if (!same) notify();
}

async function ask(): Promise<void> {
  try {
    const response = await fetch(VIDEO_PROXY_API, { cache: "no-store" });
    if (!response.ok) throw new Error(String(response.status));
    const answer = (await response.json()) as IndexAnswer;
    setVideoCopies(answer.clips);
    polls += 1;
    if ((answer.pending ?? 0) > 0 && polls < MAX_POLLS) timer = setTimeout(() => void ask(), POLL_MS);
  } catch {
    if (state !== "ready") state = "unavailable";
  }
}

/** Asks the server once (a page served over http only); later calls do nothing. */
export function loadVideoCopies(): void {
  if (state !== "idle") return;
  if (typeof window === "undefined" || typeof fetch !== "function" || !/^https?:$/.test(window.location?.protocol ?? "")) {
    state = "unavailable";
    return;
  }
  state = "loading";
  void ask();
}

/** The light copy to play while editing, or the clip itself. */
export function proxyFor(src: string): string;
export function proxyFor(src: string | undefined): string | undefined;
export function proxyFor(src: string | undefined): string | undefined {
  const key = clipKey(src);
  return (key && copies.get(key)?.proxy) || src;
}

/** The still of the clip's first frame, when it has been made. */
export function posterFor(src: string | undefined): string | undefined {
  const key = clipKey(src);
  return key ? copies.get(key)?.poster : undefined;
}

export function subscribeVideoCopies(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Re-renders the caller when copies arrive; returns a number that changes each time. */
export function useVideoCopies(): number {
  const [seen, setSeen] = useState(generation);
  useEffect(() => {
    loadVideoCopies();
    const update = () => setSeen(generation);
    const stop = subscribeVideoCopies(update);
    update();
    return () => {
      stop();
    };
  }, []);
  return seen;
}

/** For the tests: forget everything. */
export function resetVideoCopiesForTests(): void {
  if (timer) clearTimeout(timer);
  timer = undefined;
  state = "idle";
  copies = new Map();
  polls = 0;
  notify();
}
