/**
 * Which built-in cut of Nobody's Witness the exporter renders when it isn't given a project (`--project`) or an
 * in-app job: `npm run export -- --cut festival`.
 *
 * Kept dependency-free (no Node built-ins, no TypeScript) so the CLI and the browser bundle share it. The ids are
 * those of DIRECTORS_CUT_OPTIONS in src/core/directorsCut.ts; a test keeps the two lists the same.
 */

export const EXPORT_CUT_IDS = [
  "festival",
  "director-export",
  "neo-noir",
  "creative",
  "noir-1940s",
  "noir-1950s",
  "jack-noir",
  "jack-narrated",
  "witness",
  "uncut",
];

/** The Festival Cut (video, lip sync and fixes) is the film the exporter makes unless told otherwise. */
export const DEFAULT_EXPORT_CUT = "festival";

/** The cut id for `raw`, or null when it isn't a built-in cut. */
export function normalizeExportCut(raw) {
  const id = String(raw ?? "").trim().toLowerCase();
  return EXPORT_CUT_IDS.includes(id) ? id : null;
}
