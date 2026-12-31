# Spare takes: parts to cut from before paying for a new take

The user, 31 Dec 2026: "make note of scenes already recorded for future use for any newer failed generations where they might be used for spliting up for parts". **When a new take fails, or a shot is still a still, look here first.** Paths are in `takes/`; the full list, with every take's faults, is `takes/README.md` (grep it). Times are the film's on 31 Dec 2026.

## Good as they are, over shots that are still pictures

| Scene, shot | Take | What to use, and what to watch |
|---|---|---|
| 62, umbrella, `nw_b1025` (48:16) | `happywan-batch/s62b-b1025-b1027-ten-oclock-19s` | The first 8.6 s: "There's something I need to tell you." The rest is in the film |
| 14a, the car, `nw_b396` (18:50) | `minimax-batch-2/s14a-b396-A`, `-B` | Crop the black strips at the sides of the windscreen shots |
| 14a, the car, `nw_b423` (19:58) | `minimax-batch-1/s14a-b423`, `minimax-batch-2/s14a-b423` | The same strips. `s14a-b411-B` is another cut of the talk |
| 20, the letter, `nw_b509` (24:02), `nw_b526` (25:16) | `minimax-batch-5/8-s20-b509-letter-down`, `9-s20-b526-letter-back` | Close hands and paper, no lines |
| 25a, the counter | `minimax-batch-4/s25a-b636`, `minimax-batch-5/6-s25a-b644-sister` | Check the faces against the scene's other clips |
| 26, the train, `nw_b668` | `minimax-batch-1/s26-b668` | Vera and Jack in the carriage |
| 44, Mrs. Noda, `nw_b818` | `minimax-batch-5/1-s44-b818-mrs-noda` | |
| 82a, the newsroom, `nw_b1412` | `minimax-batch-5/5-s82a-b1412-ill-go` | "I'll go" |

## Good parts inside takes that failed or were replaced

| Part | Take |
|---|---|
| The Hive's passage, about 10 s of it, empty and with people | `minimax-route-2-tests/A-s69-hive-passage` (its last shot is in a wet street: leave that) |
| Vera's run: the car, the red signal, the crossing | Vera's run, take B, in `happywan-run/` |
| The masked men, the street and the cars, shots 8 to 12 | the shooting's 45 s take (`plans-and-sketches/shooting-one-take/plan.md`) |
| The raid: masked men outside, the porch, the lobby | `happywan-inn/raid-take-1-arrive-9s`, `raid-take-3b-outside-7s`, `raid-take-2-lobby-12s`, and the inn's take C (the porch). `inn-take-B2b`'s first shot has two Jacks: leave it |
| Jack's truck on the road at night | `minimax-batch-5/2-raid-b847-jack-truck`, and `-no-cars` |
| The song's meeting: "You knew.", waiting | `minimax-batch-5/3-song-b1226-you-knew`, `4-song-b1237-waiting` |
| The kitchenette at night, the two of them | the 480p test (`plans-and-sketches/480p-idea/`) |
| The title sequence's eight silhouette takes (`build.py` there lists the shots it uses). Spare: the car's headlights, a hand closing on the bird clip, a red shoe hitting water, the walk away under one umbrella, the iron stairs, the joined hands. The silver take 6 (tunnel, bullets, smoke face, heels) is out at the user's word | `plans-and-sketches/opening-titles/` |
| Older single shots | `minimax-batch-4/s29-b728-A`, `minimax-batch-3/s10-b224`, `s22-b551-B`, `s23-b593`, `minimax-batch-2/s23-b580-C` |

## How to use a part

- **One shot from a take:** `install_motion_clip.py <shot> <take> <slug> --start S --out S`. Several: `install_run_clip.py … --start S --frames …` (`whole-shot-lipsync`, "Install").
- **A line that's early or late:** move the words onto the lips, as `plans-and-sketches/rooftop/install.py` does. It costs nothing, and did better than a paid re-sync.
- Clothes, light and side of the frame must match the shots around it. If they don't, use the part as a cutaway (hands, a street, a train), not in the middle of an exchange.
