You're working in the GitHub repo sigooding/scarlet-keyframe: the Scarlet Keyframe animatic editor and the film "Nobody's Witness". Read CLAUDE.md first. Then read "Route 2: room and characters only" in `.claude/skills/whole-shot-lipsync/SKILL.md`, which is how your pictures will be used.

## The job

Make reference pictures for the video models by editing the film's own pictures with Nano Banana 3 (`gemini-nano-banana-3`). Use the full ElevenLabs connector, the one with image and video tools: the restricted one refuses them. Make two sets:
1. **Empty sets:** every place in the film as its pictures show it, with nobody in it.
2. **Cast:** every character who is seen, in each look they have in the film, on a plain background.

Why: a take will be given the empty place and its people as separate pictures, with every shot described in words. That keeps each place the same from take to take, and stops a model copying a board's mistakes (people on the wrong side, a face that looks like someone else's).

You make pictures only. Leave alone:
- `src/data/festival-cut.json`;
- the Director's Export;
- the skills in `.claude/skills/`, which another session is editing.

## 1. Inventory (no credits)

**Where to find the scenes and pictures**
- Scenes are in `src/data/nobodys-witness-film.json` under `scenes`.
  - The first line of a scene's `prose` is its slugline, e.g. `INT. JACK'S OFFICE - NIGHT`. There are about 70.
  - Each of its `dialogueBeats` has a `background` (the shot's picture, under `public/film/img/`) and a `characterId` (who speaks).
  - Montage and song scenes have no slugline. Place them by their pictures.
- The Festival Cut sometimes shows a newer picture than the beat's own (retakes, fixes). This draws shots with the picture the film shows:
  ```
  npx vite-node scripts/festival/take-sheet.ts <out.jpg> <shot ids...> --title "..."
  ```
- Other sources, for when they're clearer:
  - `public/film/img/vid_references/` holds the user's reference shots for a few scenes;
  - frames of installed clips (`public/film/video/festival/`) show how people look in video.

**Places**
- Group the scenes into places. A place is one set at one time of day and weather: the small bar by day and by night are two places.
- For each place, list:
  - its scenes;
  - the pictures that show the most of it;
  - the views its scenes need: usually one wide view, plus the reverse view where a scene cuts between two people facing each other.

**Looks**
- Characters are in `characters` in the same file. Skip voices nobody sees: the narrator, the vending machine, TV and radio voices.
- For each character, list each look (clothes, hair, age), with its scenes and its clearest pictures. For example, Vera's hair is tied back in a bun in scene 83.

**Before you spend anything**
- Send the user the inventory as a short table, with the number of pictures and the price, and wait for their go-ahead.
- Start with the main cast (Vera, Jack, Mara, Ishida, Okada, Kaneko, Harada, Kurose) and the places where people talk.

## 2. Making each picture

**Getting the pictures to ElevenLabs:** put the source pictures on a flow with `creative_attach_reference_file`, using a raw URL at a commit:
```
https://raw.githubusercontent.com/sigooding/scarlet-keyframe/<sha>/public/film/img/...
```

**Two ways to run the edit**
- **Quick route (1K, about 1344×756):** `creative_edit_image` with `model_id: "gemini-nano-banana-3"` and `generations_count: 1`. Its default is 4, at four times the price.
- **Node route (needed for 2K, or any aspect other than 16:9):**
  1. `creative_add_flow_node` with `node_type: "image-generation"`, `model_id: "gemini-nano-banana-3"` and `model_parameters: {"resolution": "2K", "aspect_ratio": "16:9"}`.
  2. Wire the pictures to its `images` port with `creative_connect_flow_nodes`.
  3. Set the prompt with `creative_update_node`.
  4. Run it with `creative_run_flow_nodes` and `generations_count: 1`.

  1K is enough for a 720p video model. Use 2K if it costs little more.

**Credits**
- Price with `estimate_only` first. A 1K edit cost about 250 credits in Dec 2026.
- Make one generation per picture. Never run one again to retry without asking the user.
- After the first picture, compare what it actually charged (`price.credits` in `creative_get_flow_run_status`) with the estimate. Tell the user if they differ: a video model's price doubled partway through a batch on 12 Dec 2026.

**Prompts:** do what worked when Nano Banana 3 moved Jack to the correct side of a scene 98 shot.
- First say what each reference is for, e.g. "Reference 1 provides the room exactly…; Reference 2 shows the part of the room hidden behind Vera".
- Then say the change in plain words.

**Saving:** download each result from its `full_res_url` (`creative_get_generations`). Save it as JPEG quality 90, at most 1920 px wide: the repo is about 4.2 GB, and every picture stays in its history.

### Empty sets

Edit the place's widest picture.
- **Take out** every person, and everything they wear or hold.
- **Keep everything else exactly as it is:**
  - the same camera, framing, lens, light, colours and grain;
  - the furniture, and the props that matter (name them in the prompt: the green banker's lamp, the rotary phone, the frosted window);
  - signs and writing, unchanged.
- **Fill in** what the people hid with what is plainly there (the chair back, the table edge, the wall). Give the place's other pictures as references for this.
- **Add nothing new:** no extra objects, no new light.
- **Reverse view:** edit the board that looks that way.

**Weather and light, as CLAUDE.md says**
- An outside place keeps its rain: falling, with the street wet and shining.
- Scene 98 has no rain.
- Use each picture's own colours and light. No grade, noir light, vignette or light shafts.

### Cast

For each look, make two pictures from its clearest pictures:
- (a) head and shoulders, facing the camera, at 16:9;
- (b) full length, standing, facing the camera, at 3:4 (the node route).

A minor character with one scene needs only (a).
- **Background:** plain mid-grey studio background, soft even light, nothing else in the picture. The Route 2 test found that a character picture's background leaks into the take.
- **The person:** keep the face, age, hair, skin, build and clothes exactly as the film shows them. It must be the same person, not a lookalike.

## 3. Check every picture before the user sees it

**An empty set,** side by side with its source:
- Nobody is left: look at the edges for a hand or a shoulder, and look for reflections and shadows.
- The frame lines up with the board.
- The props are where they were.
- The writing is unchanged.
- The weather is right.

**A cast picture,** next to its sources: the same face and clothes, on a plain background.

**A picture that fails:** tell the user what's wrong, and ask before making it again.

## 4. Show the user, then save

**Show:** send each batch as a labelled contact sheet, each source next to its new picture, and wait for the user's verdict.

**Where pictures go**
- Empty sets: `public/film/img/sets/<place>/<view>.jpg`
- Cast: `public/film/img/cast/<character>/<look>-<view>.jpg`
- Names in lower case, with hyphens.
- Keep the pictures the user turns down in a `rejected/` folder beside the others.

**`index.json`:** write one in each of the two folders, for later sessions.
- For each set picture: the place, its slugline, its view and the scenes it serves.
- For each cast picture: the character id (`nw_vera`), the look, the view and the scenes.
- For both: the source pictures and the prompt used.

**README.md:** add one to each folder, saying how the pictures were made and how to use them: Route 2, and take-sheet's `--alt-ref "<picture>::<job>"`.

**CLAUDE.md:** add one line to its "Video work" list pointing to the two READMEs.

## 5. Finish

1. Work on your own branch.
2. Run `npm run build:festival-cut` and `npx vitest run`.
3. Open a PR, and merge it once the user has approved the pictures.
