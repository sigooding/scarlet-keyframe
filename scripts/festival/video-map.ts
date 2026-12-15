// Writes docs/festival-video-clips.md: every video clip the Festival Cut plays, in film order, with the timecode the
// editor shows, the scene and shot it is in, how long it is on screen, and its file under public/film/video/. Clips in
// the folder that the film does not play are listed at the end.
//
//   npx vite-node scripts/festival/video-map.ts [--out docs/festival-video-clips.md]
//
// Run it again after installing or swapping clips.
import { existsSync, readdirSync, writeFileSync } from "node:fs";
import bundledAudioDurations from "../../src/data/audio-durations.json";
import bundledFilm from "../../src/data/nobodys-witness-film.json";
import bundledEdits from "../../src/data/studio-edits.json";
import videoClips from "../../src/data/video-clips.json";
import { buildDirectorsCutById } from "../../src/core/directorsCut";
import { applyStudioMusicSync, buildKeyframes, createProjectState, parseImportPayload } from "../../src/core/model";
import { extractKnownMusicDurations } from "../../src/core/previewAudio";
import { FPS, formatTimecode, playedFrames } from "../../src/core/timing";

const arg = (name: string) => {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : undefined;
};
const out = arg("--out") ?? "docs/festival-video-clips.md";

const voiceMap = new Map(Object.entries(bundledAudioDurations as Record<string, number>));
const imported = parseImportPayload(bundledFilm, "nobodys-witness-film.json", { voiceDurations: voiceMap });
const base = createProjectState({ ...imported, story: applyStudioMusicSync(imported.story, bundledEdits) }, [], bundledEdits);
const film = buildDirectorsCutById(base, "festival", voiceMap, extractKnownMusicDurations(bundledEdits));
const frames = buildKeyframes(film.story);
const sceneTitle = new Map(film.story.scenes.map((scene: { id: string; title?: string }) => [scene.id, scene.title ?? scene.id]));
const facts = videoClips as Record<string, { fps: number; frames: number }>;

type Row = { at: number; scene: string; shot: string; frames: number; clip: string };
const rows: Row[] = [];
let at = 0;
for (const f of frames as Array<{ picture?: string; sceneId: string; beat: { id: string; background?: string } }>) {
  const picture = String(f.picture ?? f.beat.background ?? "");
  const n = playedFrames(f as never, voiceMap);
  if (picture.startsWith("video:")) rows.push({ at, scene: String(sceneTitle.get(f.sceneId) ?? f.sceneId), shot: f.beat.id, frames: n, clip: picture.slice(6) });
  at += n;
}

const seconds = (n: number) => `${(n / FPS).toFixed(2)} s`;
const clipLength = (clip: string) => {
  const fact = facts[clip];
  return fact ? `${(fact.frames / fact.fps).toFixed(2)} s` : "";
};
const file = (clip: string) => clip.replace(/^\/film\/video\//, "");
const used = new Set(rows.map((row) => row.clip));
const folder = "public/film/video/festival";
const unused = existsSync(folder)
  ? readdirSync(folder)
      .filter((name) => /\.(?:mp4|webm)$/i.test(name) && !used.has(`/film/video/festival/${name}`))
      .sort()
  : [];

const lines = [
  "# The Festival Cut's video clips",
  "",
  "Every video clip the Festival Cut plays, in film order. **Timecode** is what the editor shows (minutes:seconds:frames,",
  "24 frames a second): type it in the timecode box, or pick the scene under GO TO and find the shot. Written by",
  "`npx vite-node scripts/festival/video-map.ts`; run it again after installing or swapping clips.",
  "",
  "## Where the clips are",
  "",
  "- **In the film:** `public/film/video/festival/` (the paths below start there; a few older ones sit in `public/film/video/`).",
  "- **Takes that are not wholly in the film** (other takes, tests, the raw takes with their own sound): `takes/`, listed in",
  "  `takes/README.md`.",
  "- **Which shot plays which clip** is set in `src/data/festival-cut.json` (`videoShots` for a whole shot, `inserts` for",
  "  pieces laid inside a shot).",
  "- **The editor's light copies** (`public/proxies/`) are made from these files automatically and never committed:",
  "  don't edit them, and don't swap clips there.",
  "",
  "## Swapping a clip",
  "",
  "- **Same length, same name:** replace the file in `public/film/video/festival/` and reload the editor. Its light copy",
  "  and thumbnail are remade in the background (the original plays until then).",
  "- **Another file, in the editor:** select the shot, and in the Inspector's *Picture path* write",
  "  `video:/film/video/festival/<file>.mp4` (or *Choose…* and pick the clip; clips show a VIDEO mark). This is an edit",
  "  in your browser, like any other.",
  "- **A different length:** the take decides the shot's length (no padding, no speed change). In the editor, drag the",
  "  shot's end to the clip's length below. For the repository's cut, Claude installs it with the installers, which move",
  "  the lines and captions with it (`docs/timeline-fits-video-plan.md`).",
  "",
  "## In film order",
  "",
  "| Timecode | Scene | Shot | On screen | Clip | Clip length |",
  "|---|---|---|---|---|---|",
  ...rows.map((row) => `| ${formatTimecode(row.at)} | ${row.scene.replace(/\|/g, "/")} | \`${row.shot}\` | ${seconds(row.frames)} | \`${file(row.clip)}\` | ${clipLength(row.clip)} |`),
  "",
  `${rows.length} pieces on screen, from ${used.size} clips.`,
  "",
  "## In the folder but not in the film",
  "",
  unused.length ? unused.map((name) => `- \`festival/${name}\` ${clipLength(`/film/video/festival/${name}`)}`).join("\n") : "None.",
  "",
];
writeFileSync(out, `${lines.join("\n")}\n`);
console.log(`${out}: ${rows.length} pieces from ${used.size} clips; ${unused.length} clips in the folder not in the film.`);
