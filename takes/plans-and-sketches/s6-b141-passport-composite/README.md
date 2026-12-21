# Scene 6, nw_b141: Mara's photograph put into take 2b's wallet insert (20 Dec 2026)

Take 2b (`takes/happywan-scene-6/s6-take2b-b137-b141fc1-17s.mp4`) cut to an insert of Vera's hands at frame 191: she opens
her wallet, lifts the passport photo, looks at it and hands it off to the right (frames 191–243). The model had no picture of
Mara, so the photo showed a child. The user: "it has to be visually perfect so don't have to cut to the script if other ways
make it better". So the take's own insert was kept and Mara's photo was put in its place, frame by frame. A remake would have
cost about 10,000 credits and might have drawn another wrong girl.

The result is `public/film/video/festival/s6-passport-photo-mara.mp4`: 53 frames, exactly the take's frames 191–243
(take 2b's piece `-3` ends at 190 and `-4` starts at 244), so it plays as nw_b141 from frame 0 to 53 with no change to any
timing. Frames 191–211 and 241–243 are the take's own; 212–240 are the composites.

Mara's photo is the one Vera holds in the b145 still (`public/film/img/festival/s6/325-squared-to-the-corner-r1.jpg`), so
the photo she shows Ishida and the one she hands over match.

## The method in one line

Track the old card, learn what it looks like (a plate), then for each frame take the old card out and put the new one in
under the same light, blur and grain, with the hand and fingers in front.

## The steps, in order

Python 3 with `opencv-contrib-python` (for SIFT) and `numpy` (scipy wasn't there, so none of it needs scipy). Every
script reads and writes one working folder, `W` at its top: the scratchpad of 20 Dec 2026. Point it at a new folder first:
`sed -i 's#/tmp/claude-0/s/839781452299/scratchpad/s6/passport#/your/folder#' *.py`. Card space is 436×524 (the photo
squared up); frame 227, where the card is flat and sharp, is the reference.

| Step | Script | Makes | What it does |
|---|---|---|---|
| 0a | `rectify_mara.py` | `mara-rect-raw.png` | Squares Mara's photo out of the b145 still (four corners by hand). |
| 0b | `skin_mask.py` | `skin.npy` | Masks Vera's finger and thumb where they cover it (red-minus-green and red-minus-blue). |
| 0c | `clean_photo4.py` | `mara-clean.png` | Fills under the finger and thumb: the mirror of the other side where it is clean, a made shoulder and backdrop where both sides are covered, the white border fitted as a plane. |
| 1 | `frames-and-encode.sh` (first half) | `frames/0189.png`… | The take's frames 189–246. Seek 0.004 s early or ffmpeg lands one frame late. |
| 2 | `quad-227.json` (by hand), `track.py` | `track.json` | The card's corners in frame 227, then SIFT matches plus ECC on the upper 78% of the card (the hand is at the bottom) for each frame. |
| 3 | `track2.py`, `quads.py` | `H-all.json`, `quads-auto.json` | Carries the track to the ends; one homography per frame and the card's corners. Frames 212–213 and 239–240 move too fast to track. |
| 4 | `plate.py` | `OC.npy`, `OC_invalid.npy` (`OC.png` to look at) | The old card in card space: the median of frames 222–233 after a per-frame gain, and where the thumb always covers it. |
| 5 | `hand-prior.json`, `fing-prior.json` (by hand), `snap.py`, `snapx.py` | `hand-snap.json`, `fingers.json` | The hand's top edge (frames 212–219) and the left fingers' edge (212–220), drawn roughly, then snapped to the colour edge: two local colour models (Lab and saturation) and a best path along the edge (Viterbi). |
| 6 | `fitquad.py` | `quads-fit.json` | For the blurred lift frames, the card's corners and motion blur, found by rendering the old card and comparing (Nelder–Mead). 212's corners were set by hand from its visible top edge. |
| 7 | `render.py`, `render2.py`, `render3.py`, `render4.py` | `out4/0212.png`–`0235.png` | The renderer (each builds on the one before; `render4.py` is the one to run: `render4.py 212-235`). 212–214 ("direct"): the new card drawn soft, with the fit's gain and blur. 215–235: the light across the card (a plane of gain, the frame against the plate) and the motion blur (searched) are measured and given to Mara's card, which is drawn inside the card and added as a difference (new − old) along its edges, so the edges keep the frame's own blend. Warps at 3×, averaged down. The hand and fingers from step 5 stay in front. |
| 8 | `exitprep.py` | `bg-exit.npy` (`bg-exit.png`), `hand-exit-*.npy` | For the hand-off (236–240): the table with no card (frame 241, its right side from frame 230), and the hands found by their redness. |
| 9 | `fitexit.py`, then `quads-exit-final.json` (smoothed by hand) | `quads-exit.json` | The old card's path as it leaves; the fit breaks at 239, so the path was smoothed and carried on by hand. |
| 10 | `render_exit.py` | `out4/0236.png`–`0240.png` | Paints out the old card with the empty table, draws Mara's card on the smoothed path with motion blur, puts the hands back. |
| 11 | `frames-and-encode.sh` (second half) | the clip | Frames 191–243 (composites for 212–240), scaled and encoded as the installers do (1920×1080, x264 CRF 19, no sound). |

`cmp.py` puts the take and the composite side by side for any frames and crop (`cmp.py 220,221,222 out.jpg x0,x1,y0,y1 0.9 out4`).

## What to know next time

- **Give the model a picture of every photograph, document or screen it shows up close.** It had Vera and the room, not Mara.
- **A wrong prop can be fixed after the take, not remade,** when the prop is flat and the camera is still: track it, learn
  its plate, swap it. It costs time, not credits; start from these scripts.
- **Blurred frames:** the difference method leaves ghosts where the plate doesn't match the blur. Draw the new card
  directly there, soft, with the gain and blur from the fit.
- **Hands in front:** an automatic edge gave blobs; edges drawn roughly by hand and then snapped to the colour edge were clean.
