export const VIDEO_ROOT: string;
export const PROXY_FOLDER: string;
export const PROXY_URL: string;
export const VIDEO_PROXY_API: string;
export const PROXY_WIDTH: number;
export const PROXY_KEYFRAME_EVERY: number;
export const POSTER_WIDTH: number;

export interface ClipCopies {
  /** The site path the film uses, e.g. `/film/video/festival/x.mp4`. */
  src: string;
  file: string;
  proxyFile: string;
  posterFile: string;
  proxyUrl: string;
  posterUrl: string;
  proxyReady: boolean;
  posterReady: boolean;
}

export interface ReadyCopies {
  proxy?: string;
  poster?: string;
}

export function resolveFfmpeg(): Promise<string | null>;
export function isFresh(source: string, derived: string): boolean;
export function listClips(publicDir: string): ClipCopies[];
export function readyIndex(clips: ClipCopies[]): Record<string, ReadyCopies>;
export function proxyArgs(input: string, output: string, threads?: number): string[];
export function posterArgs(input: string, output: string): string[];
export function makeClipCopies(ffmpeg: string, clip: ClipCopies, options?: { threads?: number }): Promise<void>;
export function pruneCopies(publicDir: string, clips: ClipCopies[]): number;
export function pool<T>(items: T[], concurrency: number, worker: (item: T, index: number) => Promise<void>): Promise<void>;
