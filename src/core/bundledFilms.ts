import bundledFilm from "../data/nobodys-witness-film.json";
import yunasRevengeFilm from "../data/yunas-revenge-film.json";
import iSeeFilm from "../data/i-see-film.json";
import bundledEdits from "../data/studio-edits.json";
import { buildAudioClipsFromFilm } from "./audioClips";
import { buildDirectorsCutProject } from "./directorsCut";
import { applyStudioMusicSync, createProjectState, parseImportPayload, type AnyRecord, type ProjectState } from "./model";

export const BUILT_IN_FILMS = [
  { id: "nobodys-witness-film", title: "Nobody's Witness" },
  { id: "yunas-revenge-film", title: "Yuna's Revenge (trailer)" },
  { id: "i-see-film", title: "I See (music video)" },
] as const;

/** Small films that play straight from their own clips and one music track, as they were built. */
const STANDALONE_FILMS = new Map<string, { data: unknown; file: string }>([
  ["yunas-revenge-film", { data: yunasRevengeFilm, file: "yunas-revenge-film.json" }],
  ["i-see-film", { data: iSeeFilm, file: "i-see-film.json" }],
]);

/** Create a fresh bundled project without applying another film's edits or media. */
export function createBundledFilm(
  id: string,
  voiceDurations: ReadonlyMap<string, number>,
  musicDurations: ReadonlyMap<string, number>,
): ProjectState | undefined {
  const standalone = STANDALONE_FILMS.get(id);
  if (standalone) {
    const imported = parseImportPayload(standalone.data, standalone.file, { voiceDurations });
    const project = createProjectState(imported);
    return {
      ...project,
      originalStory: JSON.parse(JSON.stringify(project.story)),
      audioClips: buildAudioClipsFromFilm(project.story, voiceDurations, musicDurations),
    };
  }
  if (id === "nobodys-witness-film") {
    const edits = bundledEdits as AnyRecord;
    const imported = parseImportPayload(bundledFilm, "nobodys-witness-film.json", { voiceDurations });
    const contextual = { ...imported, story: applyStudioMusicSync(imported.story, edits) };
    return buildDirectorsCutProject(createProjectState(contextual, [], edits), voiceDurations, musicDurations);
  }
  return undefined;
}
