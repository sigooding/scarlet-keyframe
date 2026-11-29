/** Types for the shared list of cuts the exporter can render (plain ESM, used by the CLI too). */
export const EXPORT_CUT_IDS: readonly string[];
export const DEFAULT_EXPORT_CUT: string;
export function normalizeExportCut(raw: unknown): string | null;
