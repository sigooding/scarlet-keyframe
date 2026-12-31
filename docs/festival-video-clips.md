# The Festival Cut's video clips

Every video clip the Festival Cut plays, in film order. **Timecode** is what the editor shows (minutes:seconds:frames,
24 frames a second): type it in the timecode box, or pick the scene under GO TO and find the shot. Written by
`npx vite-node scripts/festival/video-map.ts`; run it again after installing or swapping clips.

## Where the clips are

- **In the film:** `public/film/video/festival/` (the paths below start there; a few older ones sit in `public/film/video/`).
- **Takes that are not wholly in the film** (other takes, tests, the raw takes with their own sound): `takes/`, listed in
  `takes/README.md`.
- **Which shot plays which clip** is set in `src/data/festival-cut.json` (`videoShots` for a whole shot, `inserts` for
  pieces laid inside a shot).
- **The editor's light copies** (`public/proxies/`) are made from these files automatically and never committed:
  don't edit them, and don't swap clips there.

## Swapping a clip

- **Same length, same name:** replace the file in `public/film/video/festival/` and reload the editor. Its light copy
  and thumbnail are remade in the background (the original plays until then).
- **Another file, in the editor:** select the shot, and in the Inspector's *Picture path* write
  `video:/film/video/festival/<file>.mp4` (or *Choose…* and pick the clip; clips show a VIDEO mark). This is an edit
  in your browser, like any other.
- **A different length:** the take decides the shot's length (no padding, no speed change). In the editor, drag the
  shot's end to the clip's length below. For the repository's cut, Claude installs it with the installers, which move
  the lines and captions with it (`docs/timeline-fits-video-plan.md`).

## In film order

| Timecode | Scene | Shot | On screen | Clip | Clip length |
|---|---|---|---|---|---|
| 00:00:00 | Black Cove | `nw_dc_intro_1` | 7.92 s | `black-cove.mp4` | 8.00 s |
| 00:07:22 | Scarlet Reel logo | `nw_dc_logo_1` | 9.92 s | `scarlet-reel-logo.mp4` | 10.00 s |
| 00:17:20 | 1 — The backstreet | `nw_b6` | 13.04 s | `festival/s1-over-the-city-down-to-mara.mp4` | 13.04 s |
| 00:30:21 | 1 — The backstreet | `nw_b8` | 3.08 s | `festival/lipsync-mara-opening-not-tonight-2.mp4` | 3.58 s |
| 00:33:23 | 1 — The backstreet | `nw_b9` | 4.63 s | `festival/lipsync-mara-opening-not-tonight-3.mp4` | 5.13 s |
| 00:38:14 | 1 — The backstreet | `nw_b10` | 0.17 s | `festival/lipsync-mara-opening-not-tonight-4.mp4` | 0.67 s |
| 00:38:18 | 1 — The backstreet | `nw_b10~fc1` | 5.46 s | `festival/lipsync-mara-opening-not-tonight-5.mp4` | 5.96 s |
| 00:44:05 | 1 — The backstreet | `nw_b10~fc2` | 0.54 s | `festival/lipsync-mara-opening-not-tonight-6.mp4` | 1.04 s |
| 00:44:18 | 1 — The backstreet | `nw_b12` | 2.17 s | `festival/lipsync-mara-opening-not-tonight-7.mp4` | 2.67 s |
| 00:46:22 | 1 — The backstreet | `nw_b13` | 3.83 s | `festival/s1-scrap-watch-doorway-1.mp4` | 4.33 s |
| 00:50:18 | 1 — The backstreet | `nw_b14` | 3.08 s | `festival/s1-scrap-watch-doorway-2.mp4` | 3.58 s |
| 00:53:20 | 1 — The backstreet | `nw_b15` | 2.96 s | `festival/s1-scrap-watch-doorway-3.mp4` | 3.46 s |
| 00:56:19 | 1 — The backstreet | `nw_b17` | 3.00 s | `festival/s1-scrap-watch-doorway-4.mp4` | 3.50 s |
| 00:59:19 | 1 — The backstreet | `nw_b18` | 2.17 s | `festival/s1-scrap-watch-doorway-5.mp4` | 2.67 s |
| 01:01:23 | 1 — The backstreet | `nw_b20` | 4.04 s | `festival/s1-the-old-man-refuses-1.mp4` | 4.54 s |
| 01:06:00 | 1 — The backstreet | `nw_b23` | 2.79 s | `festival/s1-the-old-man-refuses-2.mp4` | 3.29 s |
| 01:08:19 | 1 — The backstreet | `nw_b24` | 2.00 s | `festival/s1-sakai-no-stay-there-1.mp4` | 2.50 s |
| 01:10:19 | 1 — The backstreet | `nw_b25` | 2.00 s | `festival/s1-sakai-no-stay-there-2.mp4` | 2.04 s |
| 01:12:19 | 1 — The backstreet | `nw_b1722` | 2.08 s | `festival/s1-the-old-man-refuses-5.mp4` | 2.58 s |
| 01:14:21 | 1 — The backstreet | `nw_b1723` | 2.13 s | `festival/s1-the-old-man-refuses-6.mp4` | 2.63 s |
| 01:17:00 | 1 — The backstreet | `nw_b26` | 2.42 s | `festival/lipsync-oldman-and-maskedman-the-shooting-1.mp4` | 2.92 s |
| 01:19:10 | 1 — The backstreet | `nw_b27` | 1.17 s | `festival/lipsync-oldman-and-maskedman-the-shooting-2.mp4` | 1.67 s |
| 01:20:14 | 1 — The backstreet | `nw_b28` | 2.46 s | `festival/lipsync-oldman-and-maskedman-the-shooting-3.mp4` | 2.96 s |
| 01:23:01 | 1 — The backstreet | `nw_b29` | 4.00 s | `festival/lipsync-oldman-and-maskedman-the-shooting-4.mp4` | 4.50 s |
| 01:27:01 | 1 — The backstreet | `nw_b31` | 2.67 s | `festival/lipsync-oldman-and-maskedman-the-shooting-5.mp4` | 3.17 s |
| 01:29:17 | 1 — The backstreet | `nw_b32` | 4.00 s | `festival/lipsync-oldman-and-maskedman-the-shooting-6.mp4` | 4.50 s |
| 01:33:17 | 1 — The backstreet | `nw_b33` | 2.71 s | `festival/lipsync-oldman-and-maskedman-the-shooting-7.mp4` | 3.21 s |
| 01:36:10 | 1 — The backstreet | `nw_b35` | 4.63 s | `festival/lipsync-oldman-and-maskedman-the-shooting-8.mp4` | 5.13 s |
| 01:41:01 | 1 — The backstreet | `nw_b37` | 1.33 s | `festival/lipsync-oldman-and-maskedman-the-shooting-9.mp4` | 1.83 s |
| 01:42:09 | 1 — The backstreet | `nw_b38` | 1.33 s | `festival/lipsync-oldman-and-maskedman-the-shooting-10.mp4` | 1.33 s |
| 01:43:17 | 1 — The backstreet | `nw_b39` | 4.63 s | `festival/lipsync-mara-mr-sakai-hold-on-t6-1.mp4` | 5.13 s |
| 01:48:08 | 1 — The backstreet | `nw_b39~fc1` | 5.08 s | `festival/lipsync-mara-mr-sakai-hold-on-t6-2.mp4` | 5.58 s |
| 01:53:10 | 1 — The backstreet | `nw_b42` | 1.46 s | `festival/lipsync-mara-mr-sakai-hold-on-t6-3.mp4` | 1.96 s |
| 01:54:21 | 1 — The backstreet | `nw_b42~fc1` | 6.88 s | `festival/lipsync-oldman-and-mara-dont-let-them-have-t6-1.mp4` | 6.88 s |
| 02:01:18 | 1 — The backstreet | `nw_b46` | 2.79 s | `festival/s1-the-key-she-runs-1.mp4` | 3.33 s |
| 02:04:13 | 1 — The backstreet | `nw_b1724` | 1.00 s | `festival/s1-the-puddle.mp4` | 1.50 s |
| 02:05:13 | 1 — The backstreet | `nw_b47` | 3.04 s | `festival/s1-the-key-she-runs-3.mp4` | 3.54 s |
| 02:08:14 | 1 — The backstreet | `nw_b48` | 2.29 s | `festival/s1-the-key-she-runs-4.mp4` | 2.79 s |
| 02:10:21 | 2 — The small bar | `nw_b49` | 4.83 s | `festival/lipsync-journalist-and-mara-theyre-here-1.mp4` | 5.33 s |
| 02:15:17 | 2 — The small bar | `nw_b53` | 1.75 s | `festival/lipsync-journalist-and-mara-theyre-here-2.mp4` | 2.25 s |
| 02:17:11 | 2 — The small bar | `nw_b53~fc1` | 1.75 s | `festival/lipsync-journalist-and-mara-theyre-here-3.mp4` | 2.25 s |
| 02:19:05 | 2 — The small bar | `nw_b55` | 3.50 s | `festival/lipsync-journalist-and-mara-theyre-here-4.mp4` | 4.00 s |
| 02:22:17 | 2 — The small bar | `nw_b57` | 1.83 s | `festival/lipsync-journalist-and-mara-theyre-here-5.mp4` | 2.33 s |
| 02:24:13 | 2 — The small bar | `nw_b59` | 4.17 s | `festival/lipsync-journalist-and-mara-theyre-here-6.mp4` | 4.67 s |
| 02:28:17 | 2 — The small bar | `nw_b60` | 3.38 s | `festival/lipsync-journalist-and-mara-theyre-here-7.mp4` | 3.88 s |
| 02:32:02 | 2 — The small bar | `nw_b61` | 3.04 s | `festival/lipsync-journalist-and-mara-theyre-here-8.mp4` | 3.54 s |
| 02:35:03 | 2 — The small bar | `nw_b63` | 3.42 s | `festival/lipsync-journalist-and-mara-theyre-here-9.mp4` | 3.92 s |
| 02:38:13 | 2 — The small bar | `nw_b66` | 2.58 s | `festival/lipsync-journalist-and-mara-theyre-here-10.mp4` | 3.08 s |
| 02:41:03 | 2 — The small bar | `nw_b67` | 4.25 s | `festival/lipsync-journalist-and-mara-theyre-here-11.mp4` | 4.25 s |
| 02:45:09 | Opening titles | `nw_dc_title_1` | 6.08 s | `festival/opening-titles-1.mp4` | 6.58 s |
| 02:51:11 | Opening titles | `nw_dc_title_2` | 4.96 s | `festival/opening-titles-2.mp4` | 5.46 s |
| 02:56:10 | Opening titles | `nw_dc_title_3` | 5.58 s | `festival/opening-titles-3.mp4` | 6.08 s |
| 03:02:00 | Opening titles | `nw_dc_title_4` | 9.00 s | `festival/opening-titles-4.mp4` | 9.50 s |
| 03:11:00 | Opening titles | `nw_dc_title_5` | 8.79 s | `festival/opening-titles-5.mp4` | 9.29 s |
| 03:19:19 | Opening titles | `nw_dc_title_6` | 9.00 s | `festival/opening-titles-6.mp4` | 9.50 s |
| 03:28:19 | Opening titles | `nw_dc_title_7` | 6.79 s | `festival/opening-titles-7.mp4` | 7.29 s |
| 03:35:14 | Opening titles | `nw_dc_title_8` | 7.13 s | `festival/opening-titles-8.mp4` | 7.13 s |
| 04:37:06 | 3 — Three days later | `nw_b73` | 3.13 s | `festival/alive-s3-laundry-rain.mp4` | 3.63 s |
| 04:40:09 | 3 — Three days later | `nw_b74` | 3.58 s | `festival/alive-s3-elevated-line.mp4` | 4.08 s |
| 04:43:23 | 3 — Three days later | `nw_b75` | 3.54 s | `festival/alive-s3-lit-window.mp4` | 4.04 s |
| 04:47:12 | 4 — Vera's apartment | `nw_b76` | 4.96 s | `festival/alive-s4-rain-on-the-glass.mp4` | 5.46 s |
| 05:16:22 | 4 — Vera's apartment | `nw_b90` | 2.67 s | `festival/lipsync-vera-voicemail-its-me-again-1.mp4` | 3.17 s |
| 05:19:14 | 4 — Vera's apartment | `nw_b91` | 10.08 s | `festival/lipsync-vera-voicemail-its-me-again-2.mp4` | 10.58 s |
| 05:29:16 | 4 — Vera's apartment | `nw_b91~fc1` | 10.50 s | `festival/lipsync-vera-voicemail-umbrella.mp4` | 11.00 s |
| 06:09:16 | 5 — The front counter | `nw_b102` | 5.25 s | `festival/alive-s5-flickering-tube.mp4` | 5.75 s |
| 06:39:01 | 5 — The front counter | `nw_b114` | 5.25 s | `festival/lipsync-youngofficer-whispers-on-the-phone.mp4` | 5.75 s |
| 06:49:05 | 5 — The front counter | `nw_b117` | 3.21 s | `festival/lipsync-vera-listening-watches-the-officer.mp4` | 3.71 s |
| 06:52:10 | 6 — The interview room | `nw_b118` | 2.21 s | `festival/lipsync-ishida-and-vera-you-must-be-cold-1.mp4` | 2.71 s |
| 06:54:15 | 6 — The interview room | `nw_b119` | 3.04 s | `festival/lipsync-ishida-and-vera-you-must-be-cold-2.mp4` | 3.54 s |
| 06:57:16 | 6 — The interview room | `nw_b120` | 2.00 s | `festival/lipsync-ishida-and-vera-you-must-be-cold-3.mp4` | 2.50 s |
| 06:59:16 | 6 — The interview room | `nw_b121` | 3.17 s | `festival/lipsync-ishida-and-vera-you-must-be-cold-4.mp4` | 3.67 s |
| 07:02:20 | 6 — The interview room | `nw_b122` | 19.21 s | `festival/lipsync-ishida-and-vera-you-must-be-cold-5.mp4` | 19.71 s |
| 07:22:01 | 6 — The interview room | `nw_b127` | 3.79 s | `festival/lipsync-ishida-and-vera-you-must-be-cold-6.mp4` | 4.29 s |
| 07:25:20 | 6 — The interview room | `nw_b128` | 4.63 s | `festival/lipsync-ishida-and-vera-you-must-be-cold-7.mp4` | 4.63 s |
| 07:30:11 | 6 — The interview room | `nw_b129` | 6.58 s | `festival/lipsync-ishida-and-vera-voss-you-grew-up-here-1.mp4` | 7.08 s |
| 07:37:01 | 6 — The interview room | `nw_b129~fc1` | 8.13 s | `festival/lipsync-ishida-and-vera-voss-you-grew-up-here-2.mp4` | 8.63 s |
| 07:45:04 | 6 — The interview room | `nw_b129~fc2` | 8.33 s | `festival/lipsync-ishida-and-vera-voss-you-grew-up-here-3.mp4` | 8.33 s |
| 07:53:12 | 6 — The interview room | `nw_b137` | 1.29 s | `festival/lipsync-vera-she-was-four-and-the-photograph-1.mp4` | 1.79 s |
| 07:54:19 | 6 — The interview room | `nw_b137~fc1` | 3.38 s | `festival/lipsync-vera-she-was-four-and-the-photograph-2.mp4` | 3.88 s |
| 07:58:04 | 6 — The interview room | `nw_b137~fc2` | 3.29 s | `festival/lipsync-vera-she-was-four-and-the-photograph-3.mp4` | 3.79 s |
| 08:01:11 | 6 — The interview room | `nw_b141` | 2.21 s | `festival/s6-passport-photo-mara.mp4` | 2.21 s |
| 08:03:16 | 6 — The interview room | `nw_b141~fc1` | 6.04 s | `festival/lipsync-vera-she-was-four-and-the-photograph-4.mp4` | 6.54 s |
| 08:09:17 | 6 — The interview room | `nw_b145` | 3.67 s | `festival/lipsync-ishida-and-vera-when-did-you-last-see-her-1.mp4` | 4.17 s |
| 08:13:09 | 6 — The interview room | `nw_b147` | 4.21 s | `festival/lipsync-ishida-and-vera-when-did-you-last-see-her-2.mp4` | 4.71 s |
| 08:17:14 | 6 — The interview room | `nw_b148` | 2.33 s | `festival/lipsync-ishida-and-vera-when-did-you-last-see-her-3.mp4` | 2.83 s |
| 08:19:22 | 6 — The interview room | `nw_b149` | 3.83 s | `festival/lipsync-ishida-and-vera-when-did-you-last-see-her-4.mp4` | 3.83 s |
| 08:23:18 | 6 — The interview room | `nw_b151` | 6.17 s | `festival/lipsync-ishida-and-vera-did-she-ever-speak-of-your-family-1.mp4` | 6.67 s |
| 08:29:22 | 6 — The interview room | `nw_b151~fc1` | 0.83 s | `festival/lipsync-ishida-and-vera-did-she-ever-speak-of-your-family-2.mp4` | 1.33 s |
| 08:30:18 | 6 — The interview room | `nw_b151~fc2` | 4.46 s | `festival/lipsync-ishida-and-vera-did-she-ever-speak-of-your-family-3.mp4` | 4.96 s |
| 08:35:05 | 6 — The interview room | `nw_b155` | 4.42 s | `festival/lipsync-vera-breaks-off.mp4` | 4.92 s |
| 08:44:18 | 6 — The interview room | `nw_b157~fc1` | 1.83 s | `festival/lipsync-vera-is-she-hurt.mp4` | 1.48 s |
| 08:49:16 | 6 — The interview room | `nw_b157~fc3` | 2.75 s | `festival/lipsync-vera-that-s-not-the-same-as-saying-she-isn-t.mp4` | 2.60 s |
| 08:54:07 | 6 — The interview room | `nw_b163` | 12.04 s | `festival/lipsync-vera-and-ishida-stop-saying-that-1.mp4` | 12.54 s |
| 09:06:08 | 6 — The interview room | `nw_b167` | 3.54 s | `festival/lipsync-vera-and-ishida-stop-saying-that-2.mp4` | 4.04 s |
| 09:09:21 | 6 — The interview room | `nw_b168` | 20.04 s | `festival/lipsync-ishida-and-vera-two-separate-things-1.mp4` | 20.04 s |
| 09:50:20 | 6 — The interview room | `nw_b176` | 8.50 s | `festival/s6-rain-on-the-frosted-window.mp4` | 8.50 s |
| 10:20:10 | 7 — The detectives' room | `nw_b187` | 4.88 s | `festival/alive-s7-detectives-room.mp4` | 5.38 s |
| 10:32:10 | 7 — The detectives' room | `nw_b190` | 4.00 s | `festival/lipsync-ishida-listening-the-photograph.mp4` | 4.50 s |
| 10:55:08 | 8 — We're closed | `nw_b200~fc1` | 1.38 s | `festival/lipsync-okada-no.mp4` | 1.17 s |
| 10:58:14 | 8 — We're closed | `nw_b200~fc3` | 2.71 s | `festival/lipsync-okada-i-looked-no.mp4` | 2.96 s |
| 11:17:18 | 9 — Behind the counter | `nw_b213` | 15.00 s | `festival/lipsync-vera-and-okada-the-hair-clip.mp4` | 15.50 s |
| 11:49:21 | 10 — Depends who's calling | `nw_b224` | 6.00 s | `festival/s10-the-railway-building.mp4` | 6.50 s |
| 11:55:21 | 10 — Depends who's calling | `nw_b229` | 5.04 s | `festival/jack-and-the-lighter.mp4` | 5.04 s |
| 12:00:22 | 10 — Depends who's calling | `nw_b232` | 13.83 s | `festival/lipsync-vera-and-jack-depends-whos-calling-1.mp4` | 14.33 s |
| 12:14:18 | 10 — Depends who's calling | `nw_b239` | 12.21 s | `festival/lipsync-vera-and-jack-depends-whos-calling-2.mp4` | 12.71 s |
| 12:26:23 | 10 — Depends who's calling | `nw_b241` | 23.42 s | `festival/lipsync-vera-and-jack-she-was-in-that-bar-1.mp4` | 23.92 s |
| 12:50:09 | 10 — Depends who's calling | `nw_b251` | 13.83 s | `festival/lipsync-vera-and-jack-thats-us.mp4` | 14.33 s |
| 13:04:05 | 10 — Depends who's calling | `nw_b259` | 2.46 s | `festival/jack-lifts-the-photograph-1.mp4` | 2.96 s |
| 13:06:16 | 10 — Depends who's calling | `nw_b260` | 4.75 s | `festival/jack-lifts-the-photograph-2.mp4` | 5.25 s |
| 13:11:10 | 10 — Depends who's calling | `nw_b261` | 15.88 s | `festival/lipsync-vera-and-jack-ten-thousand-yen-a-day-1.mp4` | 16.38 s |
| 13:27:07 | 10 — Depends who's calling | `nw_b266` | 7.92 s | `festival/lipsync-vera-and-jack-ten-thousand-yen-a-day-2.mp4` | 8.42 s |
| 13:35:05 | 10 — Depends who's calling | `nw_b270` | 19.54 s | `festival/lipsync-vera-and-jack-ten-thousand-yen-a-day-3.mp4` | 20.04 s |
| 13:54:18 | 10 — Depends who's calling | `nw_b277` | 5.50 s | `festival/vera-leaves-jacks-office.mp4` | 5.50 s |
| 14:52:23 | 11 — Two men laughing | `nw_b298` | 2.79 s | `festival/lipsync-jack-twenty-years-ishida.mp4` | 2.28 s |
| 15:50:12 | 12 — The strap | `nw_b324` | 5.00 s | `festival/alive-s12-gutters.mp4` | 5.50 s |
| 16:35:13 | 14 — Someone who meant to come back | `nw_b346` | 11.67 s | `festival/lipsync-vera-it-was-about-dad-it-is-always-about-dad.mp4` | 11.24 s |
| 17:08:19 | 14 — Someone who meant to come back | `nw_b355` | 13.38 s | `festival/lipsync-vera-a-story-i-used-to-tell-her.mp4` | 13.88 s |
| 17:38:07 | 14 — Forty metres | `nw_b365` | 5.33 s | `festival/alive-s14a-wipers.mp4` | 5.83 s |
| 17:43:15 | 14 — Forty metres | `nw_b370` | 7.42 s | `festival/alive-s14a-lane-mouth.mp4` | 7.92 s |
| 17:58:22 | 14 — Forty metres | `nw_b379` | 5.33 s | `festival/lipsync-jack-at-the-car-window.mp4` | 5.83 s |
| 18:04:06 | 14 — Forty metres | `nw_b379~fc1` | 6.63 s | `festival/lipsync-vera-at-the-wheel-1.mp4` | 7.13 s |
| 18:10:21 | 14 — Forty metres | `nw_b379~fc2` | 2.79 s | `festival/lipsync-jack-at-the-window-1.mp4` | 3.29 s |
| 18:13:16 | 14 — Forty metres | `nw_b379~fc3` | 5.25 s | `festival/lipsync-vera-at-the-wheel-2.mp4` | 5.75 s |
| 18:18:22 | 14 — Forty metres | `nw_b379~fc4` | 3.13 s | `festival/lipsync-jack-at-the-window-2.mp4` | 3.63 s |
| 18:23:18 | 14 — Forty metres | `nw_b386~fc1` | 2.08 s | `festival/lipsync-vera-i-brought-food.mp4` | 1.64 s |
| 18:36:01 | 14 — Forty metres | `nw_b390` | 14.42 s | `festival/lipsync-vera-and-jack-a-lifestyle.mp4` | 14.92 s |
| 19:08:12 | 14 — Forty metres | `nw_b404` | 6.13 s | `festival/alive-s14a-red-bird-swings.mp4` | 6.63 s |
| 19:14:15 | 14 — Forty metres | `nw_b407` | 9.54 s | `festival/lipsync-vera-and-jack-she-always-runs.mp4` | 10.04 s |
| 19:24:04 | 14 — Forty metres | `nw_b411` | 9.00 s | `festival/lipsync-jack-runners-dont-pack.mp4` | 9.00 s |
| 19:47:06 | 14 — Forty metres | `nw_b417` | 3.25 s | `festival/alive-s14a-shuttered-door.mp4` | 3.75 s |
| 20:12:15 | 14 — Forty metres | `nw_b430` | 11.75 s | `festival/lipsync-jack-and-vera-thats-a-lie.mp4` | 12.25 s |
| 20:29:16 | 14 — Forty metres | `nw_b437` | 4.63 s | `festival/alive-s14a-headlights-swing.mp4` | 5.13 s |
| 20:34:07 | 15 — Forgotten by the city | `nw_b439` | 6.54 s | `festival/alive-s15-glass-towers.mp4` | 7.04 s |
| 20:40:20 | 15 — Forgotten by the city | `nw_b442` | 7.17 s | `festival/alive-s15-the-hive.mp4` | 7.67 s |
| 20:51:00 | 16 — Everybody sees him | `nw_b449` | 4.42 s | `festival/alive-s16-narrow-corridor.mp4` | 4.92 s |
| 23:19:02 | 20 — Prove it | `nw_b498` | 7.71 s | `festival/lipsync-jack-and-mara-prove-it.mp4` | 8.21 s |
| 24:06:22 | 20 — Prove it (cont.) | `nw_b517` | 25.79 s | `festival/lipsync-mara-he-wrote-to-vera.mp4` | 26.29 s |
| 24:32:17 | 20 — Prove it (cont.) | `nw_b519` | 2.17 s | `festival/lipsync-jack-and-mara-i-called-her-a-coward-1.mp4` | 2.67 s |
| 24:34:21 | 20 — Prove it (cont.) | `nw_b520` | 8.79 s | `festival/lipsync-jack-and-mara-i-called-her-a-coward-2.mp4` | 9.29 s |
| 24:43:16 | 20 — Prove it (cont.) | `nw_b521` | 3.42 s | `festival/lipsync-jack-and-mara-i-called-her-a-coward-3.mp4` | 3.92 s |
| 24:47:02 | 20 — Prove it (cont.) | `nw_b523` | 12.88 s | `festival/lipsync-mara-they-have-my-passport.mp4` | 13.38 s |
| 25:05:14 | 20 — Prove it (cont.) | `nw_b523~fc2` | 4.58 s | `festival/lipsync-mara-switching-off-lights.mp4` | 4.20 s |
| 25:56:16 | 22 — Somewhere like this | `nw_b548` | 11.58 s | `festival/lipsync-vera-and-jack-somewhere-like-this.mp4` | 12.08 s |
| 26:08:06 | 22 — Somewhere like this | `nw_b551` | 7.50 s | `festival/lipsync-vera-i-stayed-awake.mp4` | 8.00 s |
| 26:15:18 | 22 — Somewhere like this | `nw_b551~fc1` | 8.29 s | `festival/lipsync-vera-he-was-different-here.mp4` | 8.79 s |
| 26:24:01 | 22 — Somewhere like this | `nw_b553` | 11.88 s | `festival/lipsync-vera-and-jack-do-you-believe-it.mp4` | 12.38 s |
| 26:35:22 | 22 — Somewhere like this | `nw_b555` | 13.50 s | `festival/lipsync-vera-i-believe-he-was-sad.mp4` | 14.00 s |
| 26:49:10 | 22 — Somewhere like this | `nw_b555~fc1` | 10.50 s | `festival/lipsync-jack-and-vera-i-threw-it-in-the-bin.mp4` | 11.00 s |
| 26:59:22 | 22 — Somewhere like this | `nw_b555~fc2` | 7.96 s | `festival/lipsync-vera-nobody-even-looked.mp4` | 8.46 s |
| 27:07:21 | 22 — Somewhere like this | `nw_b560` | 3.79 s | `festival/lipsync-vera-and-jack-paid-to-listen-1.mp4` | 4.29 s |
| 27:11:16 | 22 — Somewhere like this | `nw_b562` | 3.67 s | `festival/lipsync-vera-and-jack-paid-to-listen-2.mp4` | 4.17 s |
| 27:15:08 | 22 — Somewhere like this | `nw_b563` | 5.71 s | `festival/lipsync-vera-and-jack-paid-to-listen-3.mp4` | 6.21 s |
| 27:21:01 | 22 — Somewhere like this | `nw_b566` | 11.92 s | `festival/lipsync-vera-and-jack-the-first-person.mp4` | 12.42 s |
| 27:37:11 | 23 — You never call | `nw_b574` | 7.67 s | `festival/lipsync-ishida-and-jack-you-never-call.mp4` | 8.17 s |
| 27:45:03 | 23 — You never call | `nw_b578` | 2.71 s | `festival/lipsync-ishida-the-skewer.mp4` | 3.21 s |
| 27:47:20 | 23 — You never call | `nw_b579` | 6.29 s | `festival/lipsync-ishida-in-the-bubble-years.mp4` | 6.79 s |
| 27:54:03 | 23 — You never call | `nw_b579~fc1` | 9.00 s | `festival/lipsync-ishida-first-flowers.mp4` | 9.50 s |
| 28:03:03 | 23 — You never call | `nw_b580` | 12.67 s | `festival/lipsync-jack-and-ishida-the-shiohama-fire.mp4` | 13.17 s |
| 28:15:19 | 23 — You never call | `nw_b580~fc1` | 10.13 s | `festival/lipsync-ishida-he-had-cancer.mp4` | 10.63 s |
| 28:25:22 | 23 — You never call | `nw_b580~fc2` | 7.71 s | `festival/lipsync-jack-and-ishida-confess-what.mp4` | 8.21 s |
| 28:33:15 | 23 — You never call | `nw_b584` | 3.83 s | `festival/lipsync-jack-and-ishida-why-tell-me.mp4` | 4.33 s |
| 28:37:11 | 23 — You never call | `nw_b586` | 8.08 s | `festival/lipsync-ishida-because-you-will-find-out.mp4` | 8.58 s |
| 28:45:13 | 23 — You never call | `nw_b586~fc1` | 11.67 s | `festival/lipsync-ishida-and-jack-i-still-signed-it.mp4` | 12.17 s |
| 28:57:05 | 23 — You never call | `nw_b589` | 13.00 s | `festival/lipsync-ishida-i-have-carried-it.mp4` | 13.50 s |
| 29:10:05 | 23 — You never call | `nw_b589~fc1` | 9.50 s | `festival/lipsync-jack-and-ishida-sakai-had-a-wife.mp4` | 10.00 s |
| 29:19:17 | 23 — You never call | `nw_b592` | 3.38 s | `festival/lipsync-ishida-the-address.mp4` | 3.88 s |
| 29:23:02 | 23 — You never call | `nw_b593` | 3.21 s | `festival/s23-the-lanterns-sway.mp4` | 3.71 s |
| 29:54:05 | 25 — The number 114 | `nw_b605` | 10.50 s | `festival/lipsync-mara-he-knew-me.mp4` | 10.75 s |
| 30:56:16 | 25 — The number 114 | `nw_b622~fc1` | 2.54 s | `festival/lipsync-jack-because-nobody-knows-where-you-are.mp4` | 2.28 s |
| 31:01:00 | 25 — The number 114 | `nw_b625~fc1` | 1.54 s | `festival/lipsync-mara-is-she-eating.mp4` | 1.32 s |
| 31:11:19 | 25 — The number 114 | `nw_b629~fc1` | 2.50 s | `festival/lipsync-jack-last-night-she-had-noodles.mp4` | 2.12 s |
| 31:27:08 | 25 — Breakfast | `nw_b636` | 10.75 s | `festival/lipsync-vera-and-jack-whats-this.mp4` | 11.25 s |
| 31:38:02 | 25 — Breakfast | `nw_b641` | 7.38 s | `festival/lipsync-vera-reporting-on-me.mp4` | 7.88 s |
| 31:45:11 | 25 — Breakfast | `nw_b644` | 11.96 s | `festival/lipsync-vera-she-used-to-stand-over-me.mp4` | 12.46 s |
| 31:57:10 | 25 — Breakfast | `nw_b644~fc1` | 8.42 s | `festival/lipsync-jack-and-vera-she-sounds-like-she-was-right.mp4` | 8.92 s |
| 32:09:02 | 25 — Breakfast | `nw_b651` | 5.33 s | `festival/alive-s25a-rain-on-the-window.mp4` | 5.83 s |
| 32:18:00 | 26 — The second hand | `nw_b659` | 5.08 s | `festival/train-loop-alive.mp4` | 5.58 s |
| 32:48:09 | 26 — The second hand | `nw_b668` | 14.71 s | `festival/lipsync-vera-and-jack-the-lighter.mp4` | 15.21 s |
| 35:28:12 | 29 — The tea she does not want to pour | `nw_b718` | 13.96 s | `festival/lipsync-mrssakai-and-jack-the-police-already-came.mp4` | 14.46 s |
| 35:42:11 | 29 — The tea she does not want to pour | `nw_b725` | 6.88 s | `festival/lipsync-jack-a-man-a-debt.mp4` | 7.38 s |
| 35:49:08 | 29 — The tea she does not want to pour | `nw_b726` | 11.75 s | `festival/lipsync-mrssakai-he-started-going-to-temple.mp4` | 12.25 s |
| 36:01:02 | 29 — The tea she does not want to pour | `nw_b726~fc1` | 9.33 s | `festival/lipsync-mrssakai-a-letter-in-english.mp4` | 9.83 s |
| 36:10:10 | 29 — The tea she does not want to pour | `nw_b726~fc2` | 9.08 s | `festival/lipsync-mrssakai-when-the-doctor-told-him.mp4` | 9.58 s |
| 36:19:12 | 29 — The tea she does not want to pour | `nw_b728` | 11.42 s | `festival/lipsync-jack-and-mrssakai-every-january.mp4` | 11.92 s |
| 36:30:22 | 29 — The tea she does not want to pour | `nw_b728~fc1` | 7.75 s | `festival/lipsync-mrssakai-he-left-these-here.mp4` | 8.25 s |
| 36:38:16 | 29 — The tea she does not want to pour | `nw_b732` | 3.63 s | `festival/s29-jack-reads-the-receipt.mp4` | 4.13 s |
| 36:46:07 | 29 — The tea she does not want to pour | `nw_b736` | 5.96 s | `festival/lipsync-mrssakai-quiet-grief.mp4` | 6.46 s |
| 36:52:06 | 30 — A light ahead | `nw_b737` | 4.83 s | `festival/alive-s30-only-thing-moving.mp4` | 5.33 s |
| 36:57:02 | 30 — A light ahead | `nw_b738` | 4.33 s | `festival/alive-s30-light-ahead.mp4` | 4.83 s |
| 37:01:10 | 31 — The only car | `nw_b739` | 3.25 s | `festival/alive-s31-the-inn.mp4` | 3.75 s |
| 37:04:16 | 31 — The only car | `nw_b742` | 5.04 s | `festival/alive-inn-jack-arrives-1.mp4` | 5.54 s |
| 37:09:17 | 32 — Just one night | `nw_b743` | 6.50 s | `festival/lipsync-mrsnoda-and-jack-just-one-night-1.mp4` | 7.00 s |
| 37:16:05 | 32 — Just one night | `nw_b748` | 2.42 s | `festival/lipsync-mrsnoda-and-jack-just-one-night-2.mp4` | 2.92 s |
| 37:18:15 | 32 — Just one night | `nw_b749` | 11.25 s | `festival/lipsync-mrsnoda-and-jack-just-one-night-3.mp4` | 11.75 s |
| 37:29:21 | 33 — The window swollen shut | `nw_b750` | 16.25 s | `festival/lipsync-mrsnoda-and-jack-just-one-night-4.mp4` | 16.75 s |
| 37:46:03 | 33 — The window swollen shut | `nw_b755` | 7.63 s | `festival/lipsync-mrsnoda-and-jack-just-one-night-5.mp4` | 8.13 s |
| 37:53:18 | 34 — Twenty years of Januaries | `nw_b757` | 6.00 s | `festival/alive-inn-receipt-and-payphone-1.mp4` | 6.50 s |
| 37:59:18 | 34 — Twenty years of Januaries | `nw_b759` | 4.42 s | `festival/alive-inn-receipt-and-payphone-2.mp4` | 4.92 s |
| 38:04:04 | 35 — The pink payphone | `nw_b761` | 5.63 s | `festival/alive-inn-receipt-and-payphone-3.mp4` | 6.13 s |
| 38:09:19 | 36 — Come back safe anyway | `nw_b762` | 20.04 s | `festival/lipsync-vera-and-jack-did-you-find-anything-1.mp4` | 20.54 s |
| 38:35:20 | 36 — Come back safe anyway | `nw_b773` | 4.38 s | `festival/lipsync-jack-and-vera-come-back-safe-anyway-1.mp4` | 4.88 s |
| 38:40:05 | 36 — Come back safe anyway | `nw_b774` | 2.33 s | `festival/lipsync-jack-and-vera-come-back-safe-anyway-2.mp4` | 2.83 s |
| 38:42:13 | 36 — Come back safe anyway | `nw_b774~fc1` | 1.00 s | `festival/lipsync-jack-and-vera-come-back-safe-anyway-3.mp4` | 1.50 s |
| 38:43:13 | 36 — Come back safe anyway | `nw_b776` | 5.33 s | `festival/lipsync-jack-and-vera-come-back-safe-anyway-4.mp4` | 5.83 s |
| 38:48:21 | 37 — The keys are always in it | `nw_b778` | 3.88 s | `festival/lipsync-mrsnoda-and-jack-the-keys-are-always-in-it-1.mp4` | 4.38 s |
| 38:52:18 | 37 — The keys are always in it | `nw_b779` | 3.17 s | `festival/lipsync-mrsnoda-and-jack-the-keys-are-always-in-it-2.mp4` | 3.67 s |
| 38:55:22 | 37 — The keys are always in it | `nw_b780` | 2.25 s | `festival/lipsync-mrsnoda-and-jack-the-keys-are-always-in-it-3.mp4` | 2.75 s |
| 38:58:04 | 37 — The keys are always in it | `nw_b780~fc1` | 5.88 s | `festival/lipsync-mrsnoda-and-jack-the-keys-are-always-in-it-4.mp4` | 6.38 s |
| 39:04:01 | 37 — The keys are always in it | `nw_b783` | 15.04 s | `festival/lipsync-mrsnoda-sorry-about-the-truck-1.mp4` | 15.54 s |
| 39:19:02 | 38 — Three black sedans | `nw_b787` | 5.63 s | `festival/alive-s38-2am-headlights.mp4` | 6.13 s |
| 39:24:17 | 38 — Three black sedans | `nw_b789` | 3.88 s | `festival/the-men-arrive-1.mp4` | 3.88 s |
| 39:28:14 | The raid on the inn: Jack's eyes open. Tyres on gravel. | `nw_cut_inn-raid_b1` | 2.79 s | `festival/alive-inn-raid-jack-wakes.mp4` | 2.96 s |
| 39:31:09 | The raid on the inn: Three black cars. Two masked men. | `nw_cut_inn-raid_b2` | 2.25 s | `festival/the-men-arrive-2.mp4` | 2.75 s |
| 39:33:15 | The raid on the inn: They split up without a word. | `nw_cut_inn-raid_b3` | 2.38 s | `festival/the-men-arrive-3.mp4` | 2.38 s |
| 39:36:00 | The raid on the inn: He takes the receipts. Nothing else. | `nw_cut_inn-raid_b4` | 2.00 s | `festival/alive-inn-raid-the-receipts.mp4` | 2.00 s |
| 39:38:00 | The raid on the inn: Two masked men walk in. The first is the | `nw_cut_inn-raid_b5` | 3.25 s | `festival/lipsync-mrnoda-the-raid-in-the-lobby-1.mp4` | 3.75 s |
| 39:41:06 | The raid on the inn: We're closed — | `nw_b802` | 2.63 s | `festival/lipsync-mrnoda-the-raid-in-the-lobby-2.mp4` | 3.13 s |
| 39:43:21 | The raid on the inn: A burst into the ceiling. Plaster rains  | `nw_cut_inn-raid_b7` | 2.38 s | `festival/lipsync-mrnoda-the-raid-in-the-lobby-3.mp4` | 2.88 s |
| 39:46:06 | The raid on the inn: The souvenir case shatters. | `nw_cut_inn-raid_b8` | 1.79 s | `festival/lipsync-mrnoda-the-raid-in-the-lobby-4.mp4` | 2.29 s |
| 39:48:01 | The raid on the inn: Boots on the stairs. | `nw_cut_inn-raid_b9` | 2.00 s | `festival/lipsync-mrnoda-the-raid-in-the-lobby-5.mp4` | 2.00 s |
| 39:50:01 | The raid on the inn: Jack goes the other way, toward the bath | `nw_cut_inn-raid_b10` | 2.04 s | `festival/raid-to-the-bath-1.mp4` | 2.54 s |
| 39:52:02 | The raid on the inn: Gunfire down the corridor. The screens b | `nw_cut_inn-raid_b11` | 1.96 s | `festival/raid-to-the-bath-2.mp4` | 2.46 s |
| 39:54:01 | The raid on the inn: Through the bathroom door. | `nw_cut_inn-raid_b12` | 1.42 s | `festival/raid-to-the-bath-3.mp4` | 1.92 s |
| 39:55:11 | The raid on the inn: Once. Twice. It won't move. | `nw_cut_inn-raid_b13` | 2.63 s | `festival/raid-to-the-bath-4.mp4` | 2.63 s |
| 39:58:02 | The raid on the inn: The third time, the window gives. | `nw_cut_inn-raid_b14` | 2.63 s | `festival/raid-out-of-the-window-1.mp4` | 3.13 s |
| 40:00:17 | The raid on the inn: Down the wet tin. He catches the gutter. | `nw_cut_inn-raid_b15` | 4.42 s | `festival/raid-out-of-the-window-2.mp4` | 4.42 s |
| 40:05:03 | The raid on the inn: Mrs. Noda, crouched in the kitchen. Into | `nw_cut_inn-raid_b16` | 3.38 s | `festival/lipsync-jack-and-mrsnoda-ill-get-him-1.mp4` | 3.88 s |
| 40:08:12 | The raid on the inn: Stay. Whatever you hear. | `nw_b817` | 3.29 s | `festival/lipsync-jack-and-mrsnoda-ill-get-him-2.mp4` | 3.79 s |
| 40:11:19 | The raid on the inn: My husband — | `nw_b818` | 2.25 s | `festival/lipsync-jack-and-mrsnoda-ill-get-him-3.mp4` | 2.75 s |
| 40:14:01 | The raid on the inn: I'll get him. | `nw_b819` | 3.13 s | `festival/lipsync-jack-and-mrsnoda-ill-get-him-4.mp4` | 3.13 s |
| 40:17:04 | The raid on the inn: One gunman in the lobby. Mr. Noda behind | `nw_cut_inn-raid_b20` | 2.54 s | `festival/raid-the-fight-1.mp4` | 3.04 s |
| 40:19:17 | The raid on the inn: Jack kills the lights. | `nw_cut_inn-raid_b21` | 1.63 s | `festival/raid-the-fight-2.mp4` | 2.13 s |
| 40:21:08 | The raid on the inn: The gunman fires blind into the dark. | `nw_cut_inn-raid_b22` | 1.88 s | `festival/raid-the-fight-3.mp4` | 2.38 s |
| 40:23:05 | The raid on the inn: Thank you very much. | `nw_b830` | 2.67 s | `festival/raid-the-fight-4.mp4` | 3.17 s |
| 40:25:21 | The raid on the inn: In that half-second, Jack has him. | `nw_cut_inn-raid_b24` | 2.33 s | `festival/raid-the-fight-5.mp4` | 2.33 s |
| 40:28:05 | The raid on the inn: The pink payphone starts to ring. | `nw_cut_inn-raid_b25` | 2.21 s | `festival/raid-the-phone-rings-1.mp4` | 2.21 s |
| 40:30:10 | The raid on the inn: The old couple, together in the dark. | `nw_cut_inn-raid_b26` | 2.54 s | `festival/lipsync-jack-im-sorry-in-the-pantry-1.mp4` | 3.04 s |
| 40:32:23 | The raid on the inn: I'm sorry. | `nw_b837` | 3.50 s | `festival/lipsync-jack-im-sorry-in-the-pantry-2.mp4` | 3.50 s |
| 40:36:11 | The raid on the inn: Gunfire chases him through the mud. | `nw_cut_inn-raid_b28` | 2.25 s | `festival/jack-crosses-the-yard-1.mp4` | 2.75 s |
| 40:38:17 | The raid on the inn: He dives behind the truck. Rounds punch  | `nw_cut_inn-raid_b29` | 2.79 s | `festival/jack-crosses-the-yard-2.mp4` | 2.79 s |
| 40:41:12 | The raid on the inn: The keys are in it. The engine coughs. D | `nw_cut_inn-raid_b30` | 2.79 s | `festival/lipsync-jack-in-the-truck-1.mp4` | 3.29 s |
| 40:44:07 | The raid on the inn: A round through the windscreen. | `nw_cut_inn-raid_b31` | 1.00 s | `festival/lipsync-jack-in-the-truck-2.mp4` | 1.50 s |
| 40:45:07 | The raid on the inn: Come on. Come on. | `nw_b847` | 3.33 s | `festival/lipsync-jack-in-the-truck-3.mp4` | 3.83 s |
| 40:48:15 | The raid on the inn: It catches. Roars. | `nw_cut_inn-raid_b33` | 2.79 s | `festival/lipsync-jack-in-the-truck-4.mp4` | 2.79 s |
| 40:51:10 | The raid on the inn: Through the farm gate. | `nw_cut_inn-raid_b34` | 2.33 s | `festival/lipsync-maskedleader-hes-gone-1.mp4` | 2.83 s |
| 40:53:18 | The raid on the inn: They don't chase him. They don't need to | `nw_cut_inn-raid_b35` | 2.71 s | `festival/lipsync-maskedleader-hes-gone-2.mp4` | 3.21 s |
| 40:56:11 | The raid on the inn: He's gone. He has what she gave him. | `nw_b854` | 4.00 s | `festival/lipsync-maskedleader-hes-gone-3.mp4` | 4.00 s |
| 41:00:11 | The raid on the inn: Inside, the payphone is still ringing. | `nw_cut_inn-raid_b37` | 2.83 s | `festival/raid-the-phone-rings-2.mp4` | 2.83 s |
| 41:03:07 | 50 — Hand starts to shake | `nw_b856` | 5.33 s | `festival/raid-the-drive-away-1.mp4` | 5.83 s |
| 41:08:15 | 50 — Hand starts to shake | `nw_b859` | 6.71 s | `festival/raid-the-drive-away-2.mp4` | 6.71 s |
| 41:15:08 | 50 — Hand starts to shake | `nw_b865` | 3.96 s | `festival/s50-pickup-keeps-left.mp4` | 4.46 s |
| 41:19:07 | 51 — The model, corrected | `nw_b866` | 2.83 s | `festival/alive-s51-the-model-1.mp4` | 3.33 s |
| 41:22:03 | 51 — The model, corrected | `nw_b871` | 5.21 s | `festival/alive-s51-the-model-2.mp4` | 5.21 s |
| 41:27:08 | 52 — She pulls him in | `nw_b872` | 4.25 s | `festival/lipsync-vera-oh-my-god-1.mp4` | 4.75 s |
| 41:31:14 | 52 — She pulls him in | `nw_b875` | 2.79 s | `festival/lipsync-vera-oh-my-god-2.mp4` | 2.79 s |
| 41:34:09 | 53 — Pink water | `nw_b876` | 12.58 s | `festival/lipsync-jack-and-vera-the-bathroom-1.mp4` | 13.08 s |
| 41:46:23 | 53 — Pink water | `nw_b883` | 1.67 s | `festival/lipsync-jack-and-vera-the-bathroom-2.mp4` | 2.17 s |
| 41:48:15 | 53 — Pink water | `nw_b884` | 4.50 s | `festival/lipsync-jack-and-vera-the-bathroom-3.mp4` | 5.00 s |
| 41:53:03 | 53 — Pink water | `nw_b887` | 1.46 s | `festival/lipsync-jack-and-vera-the-bathroom-4.mp4` | 1.96 s |
| 41:54:14 | 53 — Pink water | `nw_b888` | 1.25 s | `festival/lipsync-jack-and-vera-the-bathroom-5.mp4` | 1.75 s |
| 41:55:20 | 53 — Pink water | `nw_b888~fc1` | 2.00 s | `festival/lipsync-jack-and-vera-the-bathroom-6.mp4` | 2.50 s |
| 41:57:20 | 53 — Pink water | `nw_b891` | 2.04 s | `festival/lipsync-jack-and-vera-the-bathroom-7.mp4` | 2.54 s |
| 41:59:21 | 53 — Pink water | `nw_b892` | 0.33 s | `festival/lipsync-jack-and-vera-the-bathroom-8.mp4` | 0.83 s |
| 42:00:05 | 53 — Pink water | `nw_b893` | 1.58 s | `festival/lipsync-jack-and-vera-the-bathroom-9.mp4` | 2.08 s |
| 42:01:19 | 53 — Pink water | `nw_b894` | 4.29 s | `festival/lipsync-jack-and-vera-the-bathroom-10.mp4` | 4.79 s |
| 42:06:02 | 53 — Pink water | `nw_b899` | 10.79 s | `festival/lipsync-jack-and-vera-the-bathroom-11.mp4` | 11.29 s |
| 42:16:21 | 53 — Pink water | `nw_b899~fc1` | 2.54 s | `festival/lipsync-jack-and-vera-the-bathroom-12.mp4` | 2.54 s |
| 42:19:10 | 53 — Pink water | `nw_b899~fc2` | 7.79 s | `festival/alive-s53-the-light-goes-out-1.mp4` | 7.92 s |
| 42:41:10 | 53 — There was no car | `nw_b910~fc1` | 9.50 s | `festival/lipsync-harada-and-vera-a-letter-from-lawyers-1.mp4` | 10.00 s |
| 42:50:22 | 53 — There was no car | `nw_b910~fc2` | 5.38 s | `festival/lipsync-harada-and-vera-a-letter-from-lawyers-2.mp4` | 5.88 s |
| 42:56:07 | 53 — There was no car | `nw_b916` | 15.04 s | `festival/lipsync-harada-and-vera-which-detective.mp4` | 15.54 s |
| 46:06:17 | 60 — I want my sister | `nw_b985` | 10.42 s | `festival/lipsync-mara-she-was-right-there.mp4` | 10.92 s |
| 46:17:03 | 60 — I want my sister | `nw_b991` | 11.92 s | `festival/lipsync-mara-and-jack-she-was-so-happy.mp4` | 12.42 s |
| 46:29:01 | 60 — I want my sister | `nw_b991~fc1` | 10.08 s | `festival/lipsync-mara-i-want-my-sister.mp4` | 10.58 s |
| 46:39:03 | 60 — I want my sister | `nw_b996` | 10.79 s | `festival/lipsync-jack-moving-you-out-of-here.mp4` | 11.29 s |
| 46:49:22 | 60 — I want my sister | `nw_b996~fc1` | 6.21 s | `festival/lipsync-mara-and-jack-and-then.mp4` | 6.71 s |
| 46:56:03 | 61 — Nine o'clock | `nw_b1001` | 4.00 s | `festival/alive-s61-under-the-expressway.mp4` | 4.50 s |
| 47:28:00 | 61 — Nine o'clock | `nw_b1008~fc1` | 1.75 s | `festival/lipsync-jack-tomorrow-night.mp4` | 1.32 s |
| 47:30:14 | 61 — Nine o'clock | `nw_b1012` | 10.75 s | `festival/lipsync-ishida-nine-oclock.mp4` | 11.25 s |
| 48:00:01 | 62 — Like a date | `nw_b1019` | 4.38 s | `festival/lipsync-jack-and-vera-like-a-date-1.mp4` | 4.88 s |
| 48:04:10 | 62 — Like a date | `nw_b1020` | 3.21 s | `festival/lipsync-jack-and-vera-like-a-date-2.mp4` | 3.71 s |
| 48:07:15 | 62 — Like a date | `nw_b1021` | 8.46 s | `festival/lipsync-jack-and-vera-like-a-date-3.mp4` | 8.96 s |
| 48:24:23 | 62 — Like a date | `nw_b1027` | 10.38 s | `festival/lipsync-vera-and-jack-the-old-hotel.mp4` | 10.88 s |
| 50:38:21 | 66 — Waiting for someone | `nw_b1085` | 4.54 s | `festival/lipsync-bartender-and-vera-for-you-1.mp4` | 5.04 s |
| 50:43:10 | 66 — Waiting for someone | `nw_b1089` | 4.50 s | `festival/lipsync-bartender-and-vera-for-you-2.mp4` | 5.00 s |
| 50:47:22 | 66 — Waiting for someone | `nw_b1091` | 10.00 s | `festival/lipsync-bartender-and-vera-for-you-3.mp4` | 10.00 s |
| 50:57:22 | 66 — Waiting for someone | `nw_b1095` | 2.92 s | `festival/hotel-clock-ten.mp4` | 3.38 s |
| 51:00:20 | 67 — A different clock | `nw_b1096` | 7.04 s | `festival/alive-s67-steam-street.mp4` | 7.54 s |
| 51:15:04 | 68 — Rice balls for the car | `nw_b1099~fc1` | 2.54 s | `festival/lipsync-mara-thank-you-for.mp4` | 2.28 s |
| 51:17:17 | 68 — Rice balls for the car | `nw_b1106` | 5.83 s | `festival/lipsync-kaneko-come-back-with-your-sister.mp4` | 6.33 s |
| 51:23:13 | 68 — Rice balls for the car | `nw_b1107` | 3.88 s | `festival/alive-s68-like-a-grandmother.mp4` | 4.38 s |
| 51:27:10 | 68 — Rice balls for the car | `nw_b1706` | 7.38 s | `festival/lipsync-jack-and-mara-at-the-curtain.mp4` | 7.88 s |
| 51:34:19 | 68 — Rice balls for the car | `nw_b1706~fc1` | 2.50 s | `festival/lipsync-jack-in-the-car-we-have-to-move.mp4` | 2.44 s |
| 51:37:07 | 68 — Rice balls for the car | `nw_b1706~fc2` | 4.96 s | `festival/lipsync-jack-and-mara-at-the-curtain-two.mp4` | 5.46 s |
| 51:42:12 | 68 — Rice balls for the car | `nw_b1713~fc1` | 1.88 s | `festival/lipsync-mara-did-he-kill-himself.mp4` | 1.80 s |
| 51:44:09 | 68 — Rice balls for the car | `nw_b1714` | 1.17 s | `festival/lipsync-jack-no.mp4` | 1.67 s |
| 51:45:17 | 68 — Rice balls for the car | `nw_b1715~fc1` | 1.38 s | `festival/lipsync-mara-what-happened.mp4` | 1.32 s |
| 51:47:02 | 68 — Rice balls for the car | `nw_b1716` | 6.17 s | `festival/lipsync-jack-tells-her.mp4` | 6.67 s |
| 51:53:10 | 68 — Rice balls for the car | `nw_b1717~fc1` | 1.50 s | `festival/lipsync-mara-who-killed-him.mp4` | 1.48 s |
| 51:54:22 | 68 — Rice balls for the car | `nw_b1718` | 1.04 s | `festival/lipsync-jack-answers.mp4` | 1.54 s |
| 51:57:05 | 68 — Rice balls for the car | `nw_b1719~fc1` | 1.92 s | `festival/lipsync-mara-i-have-to-tell-vera.mp4` | 1.80 s |
| 51:59:03 | 68 — Rice balls for the car | `nw_b1719~fc2` | 2.33 s | `festival/lipsync-jack-at-the-telephone.mp4` | 2.83 s |
| 52:49:18 | 70 — Position | `nw_b1131~fc1` | 1.63 s | `festival/lipsync-mara-that-s-him.mp4` | 1.33 s |
| 52:52:15 | 70 — Position | `nw_b1131~fc3` | 2.29 s | `festival/lipsync-mara-the-bar-his-voice.mp4` | 2.54 s |
| 52:54:22 | 70 — Position | `nw_b1136` | 2.83 s | `festival/lipsync-driver-and-jack-run-1.mp4` | 3.33 s |
| 52:57:18 | 70 — Position | `nw_b1138` | 2.63 s | `festival/lipsync-driver-and-jack-run-2.mp4` | 3.13 s |
| 53:00:09 | 70 — Position | `nw_b1139` | 2.71 s | `festival/lipsync-driver-and-jack-run-3.mp4` | 3.21 s |
| 53:34:20 | 71 — Everyone's awake | `nw_b1151` | 6.50 s | `festival/alive-s71-windows-wake.mp4` | 7.00 s |
| 54:19:17 | 71 — Everyone's awake | `nw_b1173` | 3.08 s | `festival/alive-s71-bulbs-swing.mp4` | 3.58 s |
| 54:22:19 | 72 — The call | `nw_b1174` | 3.67 s | `festival/hotel-clock-1152.mp4` | 4.13 s |
| 54:26:11 | 72 — The call | `nw_b1175` | 2.67 s | `festival/hotel-wait-1.mp4` | 3.17 s |
| 54:29:03 | 72 — The call | `nw_b1176` | 3.00 s | `festival/hotel-wait-2.mp4` | 3.50 s |
| 54:32:03 | 72 — The call | `nw_b1177` | 3.38 s | `festival/hotel-wait-3.mp4` | 3.38 s |
| 54:35:12 | 72 — The call | `nw_b1178` | 6.71 s | `festival/lipsync-vera-the-call-from-ishida-1.mp4` | 7.21 s |
| 54:42:05 | 72 — The call | `nw_b1183` | 7.96 s | `festival/lipsync-vera-the-call-from-ishida-2.mp4` | 8.46 s |
| 54:50:04 | 72 — The call | `nw_b1187` | 9.04 s | `festival/hotel-news-1.mp4` | 9.04 s |
| 54:59:05 | The night after the call: Vera doesn't move. The piano plays on. | `nw_song_b1` | 2.58 s | `festival/bad-guy-hotel-1.mp4` | 3.08 s |
| 55:01:19 | The night after the call: She was with Mr. Jack. He had been hidin | `nw_b1190` | 10.79 s | `festival/bad-guy-hotel-2.mp4` | 11.29 s |
| 55:12:14 | The night after the call: The phone slowly lowers from her ear. | `nw_song_b2` | 4.96 s | `festival/bad-guy-hotel-3.mp4` | 5.46 s |
| 55:17:13 | The night after the call: The clock ticks. She puts his lighter in | `nw_song_b3` | 5.00 s | `festival/bad-guy-hotel-4.mp4` | 5.50 s |
| 55:22:13 | The night after the call: Not running yet. Walking very carefully. | `nw_song_b4` | 5.00 s | `festival/bad-guy-hotel-5.mp4` | 5.50 s |
| 55:27:13 | The night after the call: The blue umbrella stays where she left i | `nw_song_b5` | 5.00 s | `festival/bad-guy-hotel-6.mp4` | 5.50 s |
| 55:32:13 | The night after the call: Vera comes out of the hotel into the rai | `nw_song_b6` | 4.79 s | `festival/bad-guy-run-a1-1-dry.mp4` | 5.29 s |
| 55:37:08 | The night after the call: and starts to run. | `nw_song_b7` | 5.04 s | `festival/bad-guy-run-a1-2.mp4` | 5.54 s |
| 55:42:09 | The night after the call: The call is still lit in her fist: ISHID | `nw_song_b8` | 5.00 s | `festival/bad-guy-run-a1-3.mp4` | 5.50 s |
| 55:47:09 | The night after the call: The railway glows at the end of the stre | `nw_song_b9` | 5.00 s | `festival/bad-guy-run-a1-4.mp4` | 5.50 s |
| 55:52:09 | The night after the call: Rain plasters her hair to her face. | `nw_song_b10` | 4.92 s | `festival/bad-guy-run-a1-5.mp4` | 5.42 s |
| 55:57:07 | The night after the call: Not elegantly. Badly. In heels, in the r | `nw_song_b11` | 4.96 s | `festival/bad-guy-run-a1-6.mp4` | 5.46 s |
| 56:02:06 | The night after the call: She keeps going, slipping, stumbling. | `nw_song_b12` | 5.33 s | `festival/bad-guy-run-a1-7.mp4` | 5.33 s |
| 56:07:14 | The night after the call: Stopping for half a second because she c | `nw_song_b13` | 5.08 s | `festival/bad-guy-run-a2-1.mp4` | 5.58 s |
| 56:12:16 | The night after the call: A car passes, its tyres hissing. | `nw_song_b14` | 5.00 s | `festival/bad-guy-run-a2-2.mp4` | 5.50 s |
| 56:17:16 | The night after the call: She runs past a vending machine. It glow | `nw_song_b15` | 5.00 s | `festival/bad-guy-run-a2-3.mp4` | 5.50 s |
| 56:22:16 | The night after the call: At the crossing, the old melody chimes f | `nw_song_b16` | 5.00 s | `festival/bad-guy-run-a2-4.mp4` | 5.50 s |
| 56:27:16 | The night after the call: She runs through it on red. | `nw_song_b17` | 5.00 s | `festival/bad-guy-run-a2-5.mp4` | 5.50 s |
| 56:32:16 | The night after the call: One heel skids. The shoe stays behind in | `nw_song_b18` | 5.00 s | `festival/bad-guy-run-a2-6.mp4` | 5.50 s |
| 56:37:16 | The night after the call: In a city of fourteen million people, no | `nw_song_b19` | 4.88 s | `festival/bad-guy-run-a2-7.mp4` | 4.88 s |
| 56:42:13 | The night after the call: His hands are dark. He has not washed th | `nw_song_b20` | 5.00 s | `festival/lipsync-vera-dont-you-knew-1.mp4` | 5.50 s |
| 56:47:13 | The night after the call: Vera slows. Stops. Twenty metres apart. | `nw_song_b21` | 2.58 s | `festival/lipsync-vera-dont-you-knew-2.mp4` | 3.08 s |
| 56:50:03 | The night after the call: She is crying, almost silently. | `nw_song_b22` | 2.42 s | `festival/lipsync-vera-dont-you-knew-3.mp4` | 2.92 s |
| 56:52:13 | The night after the call: Jack takes one step toward her. | `nw_song_b23` | 2.04 s | `festival/lipsync-vera-dont-you-knew-4.mp4` | 2.54 s |
| 56:54:14 | The night after the call: Don't. | `nw_b1221` | 3.50 s | `festival/lipsync-vera-dont-you-knew-5.mp4` | 4.00 s |
| 56:58:02 | The night after the call: She walks toward him. One shoe, one bare | `nw_song_b24` | 4.63 s | `festival/lipsync-vera-dont-you-knew-6.mp4` | 5.13 s |
| 57:02:17 | The night after the call: You knew. | `nw_b1226` | 3.83 s | `festival/lipsync-vera-dont-you-knew-7.mp4` | 4.33 s |
| 57:06:13 | The night after the call: Jack doesn't answer. That silence is the | `nw_song_b25` | 5.04 s | `festival/lipsync-vera-dont-you-knew-8.mp4` | 5.54 s |
| 57:11:14 | The night after the call: She hits him. One desperate blow against | `nw_song_b26` | 2.58 s | `festival/lipsync-vera-accuses-jack-1.mp4` | 3.08 s |
| 57:14:04 | The night after the call: You knew where she was. | `nw_b1232` | 3.46 s | `festival/lipsync-vera-accuses-jack-2.mp4` | 3.96 s |
| 57:17:15 | The night after the call: Why didn't you tell me? | `nw_b1235` | 4.46 s | `festival/lipsync-vera-accuses-jack-3.mp4` | 4.96 s |
| 57:22:02 | The night after the call: She was waiting for me. | `nw_b1237` | 3.67 s | `festival/lipsync-vera-accuses-jack-4.mp4` | 4.17 s |
| 57:25:18 | The night after the call: And I was waiting for you. | `nw_b1240` | 3.25 s | `festival/lipsync-vera-accuses-jack-5.mp4` | 3.75 s |
| 57:29:00 | The night after the call: And you were with her. | `nw_b1241` | 4.25 s | `festival/lipsync-vera-accuses-jack-6.mp4` | 4.75 s |
| 57:33:06 | The night after the call: And that is when Vera finally breaks. He | `nw_song_b27` | 4.92 s | `festival/lipsync-vera-accuses-jack-7.mp4` | 5.38 s |
| 57:38:04 | The night after the call: Her hands grab the front of his coat. Sh | `nw_song_b28` | 5.00 s | `festival/bad-guy-knees-1.mp4` | 5.50 s |
| 57:43:04 | The night after the call: Then she realises whose coat it is. She  | `nw_song_b29` | 4.83 s | `festival/bad-guy-knees-2.mp4` | 5.33 s |
| 57:48:00 | The night after the call: Two small figures on a huge, empty, shin | `nw_song_b30` | 4.92 s | `festival/bad-guy-knees-3.mp4` | 5.42 s |
| 57:52:22 | The night after the call: In the black water, her reflection. For  | `nw_song_b31` | 5.00 s | `festival/bad-guy-knees-4.mp4` | 5.50 s |
| 57:57:22 | The night after the call: Vera covers her face with her hands. | `nw_song_b32` | 5.17 s | `festival/bad-guy-knees-5.mp4` | 5.67 s |
| 58:03:02 | The night after the call: Above them, an elevated train passes. | `nw_song_b33` | 5.08 s | `festival/bad-guy-knees-6.mp4` | 5.58 s |
| 58:08:04 | The night after the call: A single red shoe in a puddle on an empt | `nw_song_b34` | 5.00 s | `festival/red-shoe.mp4` | 5.04 s |
| 58:13:04 | The night after the call: The hotel lounge, empty. The blue umbrel | `nw_song_b35` | 5.00 s | `festival/alive-song-empty-lounge.mp4` | 5.50 s |
| 58:18:04 | The night after the call: The Hive at night. The noodle shop shutt | `nw_song_b36` | 5.00 s | `festival/bad-guy-empty-1.mp4` | 5.50 s |
| 58:23:04 | The night after the call: The vending machines hum, lit, waiting f | `nw_song_b37` | 5.00 s | `festival/bad-guy-empty-2.mp4` | 5.50 s |
| 58:28:04 | The night after the call: A small television in a shop window, sho | `nw_song_b38` | 5.00 s | `festival/alive-song-static-in-a-window.mp4` | 5.50 s |
| 58:33:04 | The night after the call: The signal turns green for no one. The o | `nw_song_b39` | 5.00 s | `festival/alive-song-empty-crossing.mp4` | 5.50 s |
| 58:38:04 | The night after the call: Home. | `nw_song_b40` | 4.83 s | `festival/bad-guy-home-end-door.mp4` | 5.00 s |
| 58:43:00 | The night after the call: The umbrella stand by the door is empty. | `nw_song_b41` | 5.00 s | `festival/bad-guy-home-2.mp4` | 5.50 s |
| 58:48:00 | The night after the call: Vera sits on the floor, still in the rui | `nw_song_b42` | 5.17 s | `festival/bad-guy-home-3.mp4` | 5.67 s |
| 58:53:04 | 76 — Mara’s message | `nw_b1697` | 3.92 s | `festival/home-message-1.mp4` | 4.42 s |
| 58:57:02 | 76 — Mara’s message | `nw_b1698` | 12.13 s | `festival/home-message-2.mp4` | 12.63 s |
| 59:09:05 | 76 — Mara’s message | `nw_b1701` | 20.04 s | `festival/home-message-3.mp4` | 20.04 s |
| 59:29:06 | The night after the call: The phone lights her face. A contact: MO | `nw_song_b43` | 5.21 s | `festival/lipsync-mother-vera-honey-1.mp4` | 5.71 s |
| 59:34:11 | The night after the call: Vera? Honey? | `nw_b1273` | 3.58 s | `festival/lipsync-mother-vera-honey-2.mp4` | 4.08 s |
| 59:38:01 | The night after the call: Vera? | `nw_b1275` | 3.42 s | `festival/lipsync-mother-vera-honey-3.mp4` | 3.92 s |
| 59:41:11 | The night after the call: The old steel lighter. She opens it. Clo | `nw_song_b44` | 3.63 s | `festival/lipsync-mother-vera-honey-4.mp4` | 4.13 s |
| 59:45:02 | The night after the call: She holds it against her chest and cries | `nw_song_b45` | 5.21 s | `festival/lipsync-mother-vera-honey-5.mp4` | 5.21 s |
| 60:38:12 | 77 — The black glass | `nw_b1301~fc1` | 2.42 s | `festival/lipsync-jack-maybe-that-was-a-mistake.mp4` | 1.96 s |
| 60:52:00 | 78 — No name | `nw_b1306` | 5.46 s | `festival/alive-s78-walkway.mp4` | 5.96 s |
| 62:57:22 | 80 — Where to find them | `nw_b1344` | 9.83 s | `festival/lipsync-jack-at-ishidas-desk.mp4` | 10.33 s |
| 63:07:18 | 80 — Where to find them | `nw_b1349` | 5.13 s | `festival/lipsync-ishida-you-told-me-yourself.mp4` | 5.63 s |
| 63:15:19 | 80 — Where to find them | `nw_b1351` | 4.21 s | `festival/lipsync-ishida-listening-was-that-you.mp4` | 4.71 s |
| 63:20:00 | 80 — Where to find them | `nw_b1352` | 4.71 s | `festival/lipsync-ishida-of-all-the-people.mp4` | 5.21 s |
| 63:45:01 | 80 — Where to find them | `nw_b1360` | 2.79 s | `festival/lipsync-ishida-sakais-thing.mp4` | 3.29 s |
| 66:44:07 | 82 — The notebook photocopied | `nw_b1412` | 6.58 s | `festival/lipsync-vera-it-isnt-yours-either.mp4` | 7.08 s |
| 67:00:14 | 83 — It's just a face | `nw_b1419` | 16.54 s | `festival/lipsync-kurose-and-vera-he-sat-where-you-re-sitting-1.mp4` | 17.04 s |
| 67:17:03 | 83 — It's just a face | `nw_b1424` | 16.50 s | `festival/lipsync-kurose-and-vera-he-sat-where-you-re-sitting-2.mp4` | 17.00 s |
| 67:49:22 | 83 — It's just a face | `nw_b1434` | 4.42 s | `festival/lipsync-vera-its-just-a-face.mp4` | 4.92 s |
| 68:11:16 | 84 — Three feet away | `nw_b1444` | 4.54 s | `festival/alive-s84-the-bulb.mp4` | 5.04 s |
| 68:37:14 | 84 — Three feet away | `nw_b1456~fc1` | 2.04 s | `festival/lipsync-vera-that-s-me.mp4` | 1.80 s |
| 69:02:12 | 84 — Three feet away | `nw_b1465` | 7.83 s | `festival/lipsync-jack-i-told-him.mp4` | 8.33 s |
| 69:10:08 | 84 — Three feet away | `nw_b1465~fc1` | 3.92 s | `festival/lipsync-jack-i-trusted-him-i-m-so-sorry.mp4` | 3.56 s |
| 69:24:19 | 84 — Three feet away | `nw_b1469~fc1` | 3.17 s | `festival/lipsync-vera-i-m-not-going-to-tell-you-it-wasn-t-your.mp4` | 2.92 s |
| 70:05:18 | The raid on the Hive: Four masked men enter the Hive, single f | `nw_song_raid_01:nw_song_b1` | 3.13 s | `festival/kling-raid-single-file.mp4` | 3.63 s |
| 70:08:21 | The raid on the Hive: Doors close softly as they pass. The Hiv | `nw_song_raid_02:nw_song_b2` | 3.13 s | `festival/gemini-raid-doors-close.mp4` | 3.63 s |
| 70:12:00 | The raid on the Hive: Kaneko strikes the iron pipe three times | `nw_song_raid_03:nw_song_b3` | 3.13 s | `festival/kling-raid-three-strikes.mp4` | 3.63 s |
| 70:31:02 | The raid on the Hive: I have lived here fifty years. They can  | `nw_b1497` | 5.92 s | `festival/lipsync-kaneko-fifty-years.mp4` | 6.42 s |
| 70:44:06 | The raid on the Hive: He pulls the main switch. | `nw_song_raid_11:nw_song_b6` | 3.13 s | `festival/kling-raid-main-switch.mp4` | 3.63 s |
| 70:50:12 | The raid on the Hive: The masked men stop. Flashlights snap on | `nw_song_raid_13:nw_song_b8` | 3.13 s | `festival/kling-raid-flashlights.mp4` | 3.63 s |
| 71:03:00 | The raid on the Hive: Her thumb on the lighter's wheel. She do | `nw_song_raid_17:nw_song_b12` | 3.13 s | `festival/gemini-raid-unlit-lighter.mp4` | 3.63 s |
| 71:21:18 | The raid on the Hive: A passage through the inside of someone' | `nw_song_raid_23:nw_song_b18` | 3.13 s | `festival/kling-raid-wardrobe-barber-a.mp4` | 3.63 s |
| 71:24:21 | The raid on the Hive: The barber turns his chair to the wall. | `nw_song_raid_24:nw_song_b19` | 3.13 s | `festival/kling-raid-wardrobe-barber-b.mp4` | 3.63 s |
| 71:28:00 | The raid on the Hive: Wet sheets part and close behind them. | `nw_song_raid_25:nw_song_b20` | 3.13 s | `festival/kling-raid-laundry.mp4` | 3.63 s |
| 71:46:18 | The raid on the Hive: A train roars over them. Her hand is in  | `nw_song_raid_31:nw_song_b26` | 3.13 s | `festival/train-over-hands.mp4` | 5.04 s |
| 71:49:21 | The raid on the Hive: When the train has passed, the ladder is | `nw_song_raid_32:nw_song_b27` | 3.13 s | `festival/alive-raid-train-has-passed.mp4` | 3.63 s |
| 72:16:16 | 93 — He knows this car | `nw_b1558` | 3.92 s | `festival/alive-s93-wipers.mp4` | 4.42 s |
| 72:44:10 | 95 — Taillights | `nw_b1567` | 6.71 s | `festival/s95-taillights.mp4` | 7.21 s |
| 73:15:21 | Mara's service: Rain. The last of the light. | `nw_song_service_01:nw_song_b1` | 4.71 s | `festival/alive-service-viaduct-dusk.mp4` | 5.21 s |
| 73:20:14 | Mara's service: Mourners under black umbrellas crowd the | `nw_song_service_02:nw_song_b2` | 4.71 s | `festival/alive-service-umbrellas.mp4` | 5.21 s |
| 73:58:06 | Mara's service: Mara's photograph. Chrysanthemums, incen | `nw_song_service_10:nw_song_b10` | 4.71 s | `festival/alive-service-incense.mp4` | 5.21 s |
| 74:21:19 | Mara's service: Jack watches Vera. | `nw_song_service_15:nw_song_b15` | 4.71 s | `festival/lipsync-jack-listening-grieving.mp4` | 5.21 s |
| 74:40:15 | Mara's service: The incense goes straight up. | `nw_song_service_19:nw_song_b19` | 4.71 s | `festival/incense.mp4` | 5.04 s |
| 74:59:11 | Mara's service: Rain on the window. The light going. | `nw_song_service_23:nw_song_b23` | 4.71 s | `festival/alive-service-rain-on-window.mp4` | 5.21 s |
| 75:55:23 | Mara's service: It rains all night. | `nw_song_service_35:nw_song_b35` | 4.71 s | `festival/rains-all-night.mp4` | 5.04 s |
| 76:10:17 | 98 — The rain has stopped | `nw_b1617` | 11.96 s | `festival/lipsync-vera-and-jack-on-the-roof-1.mp4` | 12.46 s |
| 76:22:16 | 98 — The rain has stopped | `nw_b1622` | 21.21 s | `festival/lipsync-vera-and-jack-on-the-roof-2.mp4` | 21.71 s |
| 76:43:21 | 98 — The rain has stopped | `nw_b1627` | 9.88 s | `festival/lipsync-vera-and-jack-on-the-roof-3.mp4` | 10.33 s |
| 76:53:18 | 98 — The rain has stopped | `nw_b1632` | 0.46 s | `festival/lipsync-vera-and-jack-on-the-roof-4.mp4` | 0.46 s |
| 76:54:05 | 98 — The rain has stopped | `nw_b1632~fc1` | 3.71 s | `festival/lipsync-vera-liar-it-was-mine.mp4` | 3.72 s |
| 76:57:22 | 98 — The rain has stopped | `nw_b1635` | 11.00 s | `festival/lipsync-jack-i-promised-her.mp4` | 11.50 s |
| 77:08:22 | 98 — The rain has stopped | `nw_b1637` | 2.88 s | `festival/lipsync-vera-and-jack-the-train-passes-1.mp4` | 3.38 s |
| 77:11:19 | 98 — The rain has stopped | `nw_b1638` | 4.25 s | `festival/lipsync-vera-and-jack-the-train-passes-2.mp4` | 4.75 s |
| 77:16:01 | 98 — The rain has stopped | `nw_b1640` | 14.75 s | `festival/lipsync-vera-and-jack-the-train-passes-3.mp4` | 15.25 s |
| 77:30:19 | 98 — The rain has stopped | `nw_b1648` | 10.25 s | `festival/lipsync-vera-and-jack-the-train-passes-4.mp4` | 10.25 s |
| 77:54:03 | 98 — The rain has stopped | `nw_b1659` | 4.42 s | `festival/alive-s98-train-passes.mp4` | 4.92 s |
| 77:58:13 | 99 — The Hive coming down, then the plaza | `nw_b1661` | 4.00 s | `festival/ltx-hive-cut-open-a.mp4` | 4.50 s |
| 78:02:13 | 99 — The Hive coming down, then the plaza | `nw_b1662` | 1.92 s | `festival/ltx-hive-cut-open-b.mp4` | 2.42 s |
| 78:32:13 | 100 — The city goes on | `nw_b1675` | 6.54 s | `festival/alive-s100-kaneko-steam.mp4` | 7.04 s |
| 79:07:12 | 100 — The city goes on | `nw_b1687` | 12.67 s | `festival/ltx-final-three-in-the-steam.mp4` | 13.17 s |

426 pieces on screen, from 426 clips.

## In the folder but not in the film

- `festival/bad-guy-home-1.mp4` 

