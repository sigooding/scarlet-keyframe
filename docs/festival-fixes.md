# Festival Cut: problems to fix later

These are notes from the user's reviews. Each problem was let through for now and may be fixed later. Read this before remaking a shot, so the redo deals with it. Delete an item once it is fixed.

## Batch four lip syncs (MiniMax H3, Dec 2026)

All fourteen takes went in on the user's word ("the rest are all good"). The numbers are the order of the review copies. The skill has the method and the lessons: `.claude/skills/whole-shot-lipsync/SKILL.md`, "The fourth MiniMax batch".

### The user's notes

**01: scene 25a, nw_b636** (`lipsync-vera-and-jack-whats-this.mp4`)
- Problem: Vera already has the breakfast in front of her before Jack gives it to her.
- Cause: the take opens on the reference insert "exactly as in that picture", and that still has the plate on the counter already.
- For a redo: open on the bare counter, with Jack's hand sliding the plate in on "What's this?" (about 1.2 s). Then cut to the wide shot, where he has just set it down.

**02: scene 25a, nw_b644, first take** (`lipsync-vera-she-used-to-stand-over-me.mp4`, frames 0–287)
- Problem: Vera talks looking across the counter. She should be facing slightly towards the camera.
- Cause: the prompt had her "look up at the cooking show on the television" while she talked.
- For a redo: keep her look near the lens: "three-quarter view, turned slightly towards the camera, eyes just off the lens, half smiling at a memory".

### Smaller things found in checking

The user passed these.

- **04: scene 29, nw_b718** (`lipsync-mrssakai-and-jack-the-police-already-came.mp4`). Its cuts land about 0.4 s after the asked times. The voices are in step.
- **09: scene 29, nw_b728, second take** (`lipsync-mrssakai-he-left-these-here.mp4`). The model added a cut of its own at 7.0 s of the take. That is 0.4 s before Mrs Sakai finishes "Maybe on purpose", so the end of the line plays over the next framing.
- **10: scene 60, nw_b985** (`lipsync-mara-she-was-right-there.mp4`). Mara's first phrase, "She was right there.", is mumbled.
  - The take's sound doesn't match our track from 3.6 to 5.2 s (`sync_check.py`), so her lips there were made for a mumble, not the words.
  - The film plays its own voice over the take, so only the mouth is off.
- **11: scene 60, nw_b991, first take** (`lipsync-mara-and-jack-she-was-so-happy.mp4`). The cut comes 0.3 s after Mara's last word, short of the half-second breath.
- **13 → 14: scene 60, nw_b996** (`lipsync-jack-moving-you-out-of-here.mp4`, then `lipsync-mara-and-jack-and-then.mp4`).
  - Take 13 added a cut of its own at 7.08 s, onto the framing that take 14 opens on.
  - So the join at frame 259 has nearly the same picture on both sides, and the face jumps a little.

## Story

**Mara never gives Jack the Sakai letter.** The user found this (Dec 2026). It is not decided yet, and suggestions are wanted, not edits.

How the letter moves through the script:
- **Scene 14:** Vera lets Jack borrow Mara's sketchbook.
- **Scene 18:** Jack finds the letter tucked inside its back cover.
- **Scene 20:** he gives the sketchbook back to Mara, who tells the letter's story ("I took it out [of the bin]") as if she doesn't know he has it.
- **Scene 22:** the letter is in his coat.
- **Scenes 77–79:** Jack leaves it at Vera's door with the notebook.

The gap in the film:
- Scene 18 shows Jack turning the sketchbook's pages, then the letter already open on the desk. It never shows the letter coming out of the book.
- Nobody ever says Jack may keep it.

Options:
1. **Show where it came from (no new lines).** Add one insert in scene 18, between "the last page" and "the letter": the back cover opens, and a small letter is tucked inside, creased as if crumpled and smoothed flat. Move the letter's caption onto the letter's close-up.
2. **Make it a hand-over (one new line for Mara).**
   - In scene 20, as Mara says "He wrote to Vera. Mr. Sakai…", Jack lays the letter on the flour sack.
   - At the end of the scene she pushes it back to him: "Keep it. Give it to her when it's over."
   - Scene 78, the letter at Vera's door, then becomes a promise he keeps after Mara's death.
3. **Both.** This is the clearest version.
