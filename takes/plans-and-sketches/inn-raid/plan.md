# The inn raid: the plan (26 Dec 2026)

**State:** picture sheet 1 (1,031 credits) and take 2, the lobby (7,271), are made. The masks hold in every shot. The raw take, `takes/happywan-inn/raid-take-2-lobby-12s.mp4`, was sent to the user on 26 Dec 2026: wait for their answer before installing it or making another take. The rest of the raid comes to about 45,000. `plan-1.jpg` and `plan-2.jpg` show all 39 shots (made by `plan-page.py`); `take-2-sheet.jpg` is the first take's sheet.

About **53,000 credits**: 84 s of new video in six takes (50,900) and three 4K picture sheets (687 each plus about 172 for every picture sent: sheet 1 came to 1,031 with its references joined into two collages). HappyWan, 720p, Route 2. **First: picture sheet 1 (1,031) and take 2, the lobby (7,271), as the test of the masks.** Each take installs on its own, so the user can stop after any of them.

## What the user asked for

Three cars at most. Two go in first, because at 41:23 he says "Two that I saw. Masks." The raiders carry guns and wear masks; Jack has no gun. Real light, no comic-book look. Of the old take: "forget masks because it dont work - seriously need to work on your prompting", so the masked man gets a picture. The shots may be rewritten where they don't make sense.

## Who is where

- **L**, the leader (the man from the Kanda rain), and **G1** go in by the front: the two Jack sees. L runs upstairs, leans out of the broken window, comes down again. G1 stays in the lobby; Jack takes him, and at the gate he holds his sore shoulder. **G2** passes Jack's cream saloon, goes round the west side and comes round the corner behind Jack as he crosses the mud. All three are at the broken gate.
- **Mr. Noda** dozes behind the counter, drops at the burst, and is in the pantry with his wife from shot 28. **Mrs. Noda** is by the stove, then in the pantry.
- The building is `inn-set.js`; every camera is in `inn-raid.js` (`board` 0-35, and 36-43 for the ones changed here). Views: `takes/greybox-guides/inn-raid/layout-A` to `-E.jpg`, `take-2-cameras.jpg`.

## Carried from shot to shot

- Jack wears his coat throughout; the receipts and the silver recorder are in it from shot 5; he is soaked from shot 15.
- The key case is broken from shot 9 on (still 25 shows it whole: wrong). Plaster on the lobby floor from shot 8.
- Lamps and televisions are off from shot 23 on. The drinks machine goes dark with them and blinks back on by itself in 25. Outside, the ground floor is dark from then on (still 28 shows it lit: wrong); only the broken window upstairs is lit. The yard's light is its one lamp.
- The phone rings from shot 27 to the end.
- The pickup: dark, 1980s, left-hand drive, facing east. The cars are parked at the front, never in the yard. Jack's car is the cream saloon of `alive-inn-jack-arrives-1.mp4`, not the grey one of `s31/169`.
- Rain in every outside shot and in its sound. No blood. Feet out of the room shots.

## The takes, with their film shots

`bN` is `nw_cut_inn-raid_bN`; the number in front is the plan's. Shot words and cameras: the two plan pictures.

| Take | Shots | Length, credits | Lines |
|---|---|---|---|
| 1, they arrive | 1 `nw_b789`, 3 `b2`, 4 `b3` | 9 s, 5,454 | none |
| 2, the lobby, lit | 6 `b5`, 7 `nw_b802`, 8 `b7`, 9 `b8`, 10 `b9` | 12 s, 7,271, **made**; new shots start on frames 78, 141, 198, 241 | Mr. Noda, "We're closed", from 4.91 s in the take |
| 3, upstairs and out | 11 `b10`, 12 `b11`, 13 `b12`, 14 `b13`, 15 `b14`, 16 `b15`, 17 new | 15 s, 9,089 | none |
| 4, kitchen and pantry | 18 `b16`, 19 `nw_b817`, 20 `nw_b818`, 21 `nw_b819`, 28 `b26`, 29 `nw_b837` | 18 s, 10,907 | "Stay. Whatever you hear." / "My husband" / "I'll get him." / "I'm sorry." |
| 5, the lobby, dark | 22 `b20`, 23 `b21`, 24 `b22`, 25 `nw_b830`, 26 `b24`, 27 `b25`, 39 `b37` | 16 s, 9,695 | the drinks machine, "Thank you very much." |
| 6, the yard | 30 `b28`, 31 `b29`, 36 `b34`, 37 `b35`, 38 `nw_b854` | 14 s, 8,483 | the leader, "He's gone. He has what she gave him." (the mask hides his lips) |
| paid for | 2 `b1`, 5 `b4` | `takes/happywan-inn/inn-take-E-...21s.mp4`, frames 97-163 and 308-355 | none |
| paid for, needs the user's OK | 32-35 `b30`, `b31`, `nw_b847`, `b33` | `takes/minimax-batch-5/2-raid-b847-jack-truck-no-cars.mp4`, frames 0-231 | "Come on. Come on.": the film's own line falls where it is now |

If the user turns the truck clip down, the three stills round the present "Come on" clip are 5.6 s new, about 3,400 credits. That clip has the same two cars behind him, so paint them out of it too.

**Changed on purpose:** 7 and 19 were over-the-shoulder shots. 8, 12, 24 and 31 show what the gunfire does, not a gun fired at someone. 17 is new (it goes inside `b15`'s clip): it tells us why nobody follows him to the kitchen. 20 was an old clip with another kitchen. 36: a gate plank breaks the windscreen, which explains the cut on his head in the next scene.

**When installing:** `hounds.mp3` (`ac_mus_767`) hangs on `nw_b789` +3916.67 ms and must still start on the cut to `b1`. Take a shot's stand-in out of `shotPictures` when it is filmed.

## Pictures

- **There already:** `sets/inn-lobby-night/wide.jpg`, `sets/inn-stairs-night/up.jpg`, `sets/inn-corridor-night/wide.jpg` (ground floor), `s31/31-00-the-inn-before-he-arrives.jpg` (the front), stills 25 and 36 (nobody in them), the cast heads of Jack (coat) and Mrs. Noda (apron). Not `sets/inn-bath-night/wide.jpg` (it has the kitchen outside its door), nor `sets/inn-lobby-night/plan.jpg` (the first layout).
- **Sheet 1, made:** the masked man close up, from the front, the side and behind (`cast/nw_masked_men/`); Mr. Noda (`cast/nw_mr_noda/cardigan-*.jpg`); the counter and the key case (`sets/inn-lobby-night/`); a black saloon (`props/black-saloon.jpg`).
- **ElevenLabs blocked the masked man's picture with the gun in his hand.** Send `costume-sheet.jpg`, where his hands are empty, and name the prop guns in words, as `take-2-prompt.txt` does. The references are already in the ElevenLabs flow "Inn raid: people, places and the lobby take".
- **Still to make, for takes 1 and 6:** Jack's cream saloon and the dark pickup.
- **Sheets 2 and 3, eighteen empty places,** made from the stills with everyone taken out: 01, 03, 11, 12, 13, 14, 16, the back wall from the yard, 17, 19, 26 (dark), 23, 21, 25 (case broken), 28 and 29 (ground floor dark), 33, 34.
- Wording that passed for the pictures is in `prompt-A.txt`: "a fictional Japanese crime film, played by actors with prop guns. Nobody is hurt and there is no blood", "a black knitted balaclava that shows only his eyes, a long wet black raincoat, black trousers, black boots".

**Later, outside the raid:** the drive-away stills `nw_b856` and `nw_b859` (he has no coat there, and the cab is modern): 12.25 s, about 7,400 credits.
