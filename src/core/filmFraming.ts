import { normalizeCutOptions } from "./directorsCut";
import type { CutOptions, ProjectState } from "./model";

/** The cut options a project plays with: its own, or else its story's. */
export function effectiveFilmCutOptions(project: Pick<ProjectState, "cutOptions" | "story"> | null | undefined): Required<CutOptions> {
  return normalizeCutOptions(project?.cutOptions ?? project?.story.cutOptions);
}
