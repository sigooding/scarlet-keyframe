# Fixes made without a new take (24 Dec 2026)

Kept as worked examples. Their paths point at the session's scratch folder, so change those first.

- `dress-matte.py`, `dress-matte_run.py`: the wet glare taken off Vera's dress and hair as she leaves the hotel (55:22).
- `home-fix_takeA.py`, `home-teal.py`: two bare feet put into shadow, and a shot that was too blue turned back.
- `home-reg_feet.py`, `home-track_feet.py`, `home-feet_mask.py`, `home-patch_feet.py`: the shoe moved to the right foot. One frame's feet are cropped (`home-takeC-feet-440.jpg`), corrected by Nano Banana 3 (`home-takeC-feet-440-fixed.jpg`, 305 credits), then tracked over the shot's 125 frames. For a small mistake in a slow, steady shot.
- `home-home_sound.py`: the takes' own sound joined in the film's order. Two takes in one room had the same room tone 8 dB apart, so they are matched by level alone.
- `hotel-woman.py`: a person missing from a gliding wide shot, put back (26 Dec 2026). One frame of the take (`hotel-arrival-shot1-frame54.png`) is edited by Nano Banana 3 to add her (`hotel-arrival-shot1-woman.jpg`, 407 credits); her chair is tracked through the shot, the front chair and the lamp stay in front of her, and she sways by a pixel or so.
- `clock_sweep.py`: a still of a clock becomes a clip (`clock-ten.mp4`, `clock-1152.mp4`): a drawn second hand sweeps round, with a very slow push in. No credits.
- `office-red-bird.py`: a wrong prop in a slow overhead shot, painted out and replaced (26 Dec 2026). The photographs on Jack's desk had a round red fish on a pin for Mara's clip: the wood beside it covers it, and the film's own bird (`public/film/img/props/red-bird-clip.jpg`) is laid in with a shadow, following the camera's drift. Only the difference is written back. No credits.
- `office-desk-prints.py`: flat prints laid on a desk in five clips (26 Dec 2026). Mara's passport photo lies beside the other pictures in every shot of Jack's desk, and take B1 gets the right photo-booth sheet over a wrong one. Each print follows the camera, takes the light of the paper beside it and passes under hands. No credits.
- `office-lighter-flame.py`: a lighter that flashed a flame for single frames, painted out with the frames on either side (26 Dec 2026). No credits.
- `truck-cars-1-track.py` to `-4-paint.py`: two parked cars with their headlights on, painted out behind a rainy side window (26 Dec 2026). The cab's small drift is tracked; the clip's own rain streaks are carried down over the cars along their slant; Jack is cut out with MediaPipe's `selfie_multiclass` person mask, so his head and hands stay in front; only the change is written back into each frame. For anything wrong behind glass in a steady shot. No credits.
