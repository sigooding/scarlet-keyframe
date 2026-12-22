import bundledFilm from "../data/nobodys-witness-film.json";
import yunasRevengeFilm from "../data/yunas-revenge-film.json";
import iSeeFilm from "../data/i-see-film.json";
import bundledEdits from "../data/studio-edits.json";
import { buildAudioClipsFromFilm } from "./audioClips";
import { buildDirectorsCutProject, refreshStaleBuiltInCuts } from "./directorsCut";
import {
  applyStudioMusicSync,
  createProjectState,
  parseImportPayload,
  type AnyRecord,
  type ProjectSnapshot,
  type ProjectState,
  type StoryLike,
} from "./model";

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

/** What a small film is made of: its shots with their clips and lengths, and its music. */
function filmOutline(story: StoryLike): string {
  return JSON.stringify(
    story.scenes.map((scene) => [
      scene.id,
      scene.musicUrl ?? "",
      (scene.dialogueBeats ?? []).map((beat) => [beat.id, beat.background ?? "", beat.durationFrames ?? 0]),
    ]),
  );
}

/**
 * Opening a saved film: anything built into the app is brought up to date with this build's data. Nobody's Witness
 * refreshes its built-in cuts. A small film (its clips and their lengths belong together, so an old length under a new
 * clip plays out of sync) is built again when its shots, lengths or music have changed since the copy was made. The old
 * edit is kept as a snapshot. A copy that is up to date is returned unchanged, with the user's own edits.
 */
export function refreshSavedFilm(
  project: ProjectState,
  voiceDurations: ReadonlyMap<string, number>,
  musicDurations: ReadonlyMap<string, number>,
): ProjectState {
  if (!STANDALONE_FILMS.has(project.id)) return refreshStaleBuiltInCuts(project, voiceDurations, musicDurations);
  const fresh = createBundledFilm(project.id, voiceDurations, musicDurations);
  if (!fresh || filmOutline(project.originalStory) === filmOutline(fresh.originalStory)) return project;
  const snapshot: ProjectSnapshot = {
    id: `snapshot-before-${project.id}-update`,
    name: `Before the ${fresh.title} update`,
    createdAt: project.updatedAt || Date.now(),
    story: JSON.parse(JSON.stringify(project.story)),
    ...(project.audioClips ? { audioClips: JSON.parse(JSON.stringify(project.audioClips)) } : {}),
  };
  return {
    ...fresh,
    assets: project.assets ?? [],
    createdAt: project.createdAt,
    snapshots: [snapshot, ...(project.snapshots ?? []).filter((s) => s.id !== snapshot.id)],
  };
}
