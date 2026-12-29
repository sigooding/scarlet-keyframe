# The drive away from the inn (41:00 to 41:12)

**Status, 29 Dec 2026: in the film.** One HappyWan take, 12 s, 720p, 7,271 credits, run once. It replaces the two stills after the raid, `nw_b856` and `nw_b859`. What it got right and wrong is in `takes/README.md` (`raid-take-8-drive-away-12s.mp4`).

- `sheet.jpg` (drawn by `sheet.sh`, its two pictures by `sheet-views.py`), `prompt.txt`, `track.mp3` (made by `track.py`).
- Its cuts came within a frame or two of the times asked: new shots start on frames 54, 102, 128, 190 and 224.
- **Learned:** a mirror comes out as a plain picture of the road, not turned round. Say which side the centre line is on inside the mirror, or turn the glass by hand (`fix-scripts/drive-mirror.py`).

## Why not the old stills

They show another truck (a blue-lit dashboard, a badge on the wheel), another windscreen, Jack without his coat, plain grey pages, and blood in the wrong places. The filmed raid decides instead: the old pickup with its brown bench seat, the star of cracks, the soaked black coat over the cream shirt.

## The six shots

| Shot | Time | What we see | Picture |
|---|---|---|---|
| 1 | 0 to 2.2 | His view of the road, one hand on the wheel | `ahead-road.jpg` |
| 2 | 2.2 to 4.2 | His face from the dashboard; at 3.2 his eyes go up to the mirror | `cab-road.jpg`, Jack |
| 3 | 4.2 to 5.3 | The mirror: the back window and an empty road | `ahead-road.jpg` |
| 4 | 5.3 to 7.9 | From the seat beside him: the receipts come out of his coat (5.5 to 6.5); he breathes out at 7.1 | `cab-road.jpg`, Jack, the receipts |
| 5 | 7.9 to 9.3 | The receipts in his hand; at 8.3 it starts to shake | `receipts-soaked.jpg` |
| 6 | 9.3 to 12 | His face, closer: at 10 his eyes come up and the thought is there | `cab-road.jpg`, Jack |

`nw_b856` gets shots 1 to 3 (about 127 frames), `nw_b859` shots 4 to 6 (about 161).

- **The camera never leaves the cab,** so he has the road to himself. The outside view comes right after, at 41:12.
- **Nothing is explained.** The story: "Only two people knew where he was going tonight", Ishida and Vera. It has to be in his face. It is: his eyes come up, his brows draw together and he stares ahead. If the user wants it said more plainly, two short looks back would do it without credits: Ishida's hand writing down the address (`nw_b592`, 29:17, `lipsync-ishida-the-address.mp4`) and Vera on the phone, "Come back safe anyway." (`nw_b774`, 38:37, `lipsync-jack-and-vera-come-back-safe-anyway-2.mp4`).

## What must match

- **The truck:** left-hand drive. The hole in the glass is a palm wide and just right of the wheel, at the height of his eyes. In the raid it was smaller: the crushed glass fell out at the gate.
- **The road:** the truck keeps left, as cars do in Japan. White edge line on its left, dashed yellow line on its right. No lamps, no other cars.
- **The wound:** one cut at the hairline above his **left** eyebrow (the right of the picture when he faces us), with blood down that side to his collar. The bathroom clips from 41:36 on show it there.
- **The receipts:** the top one is the locker receipt he read at the inn (37:57), "KATO RENTAL LOCKERS UENO, No. 114", soaked, in his **right** hand. The left stays on the wheel.
- **No seat belt.** It hangs on the pillar in the cab picture.

## In the film

- The mended take is `raid-the-drive-away-1.mp4` (128 frames, shots 1 to 3) and `-2.mp4` (161 frames, shots 4 to 6).
- **Sound:** `track.py <out.mp3> --film coat=5.45-6.45 paper=6.5 end=12.042 on=3.958` made `raid-drive-away.mp3` (`fc_sfx_68`): the same bed on the take's own times, carried on over the next shot, the truck from outside, which had no rain in its sound. It took the place of the film's truck loop (`ac_amb_818`), which also ran on for three seconds into the office at 41:16. The film's own breath (`ac_sfx_440`) falls where he breathes out.
