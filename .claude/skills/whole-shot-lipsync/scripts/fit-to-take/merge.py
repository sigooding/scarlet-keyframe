"""Put fitted runs into the Festival Cut: each run's line moves (clipPatches), subtitles (textPatches) and shot lengths
(retimeShots), from repace.py's <work>/plan-out/<name>.json, into src/data/festival-cut.json. An entry already there for
the same line, shot or beat is updated, not replaced.
   merge.py <work> <name>...
Then install the take with install_run_clip.py --any --lipsync <work>/plan-out/<name>-voices.wav (several shots) or
install_clip.py (one shot), and run the build, pin-clip-shots.ts, audit-video-fit.ts and the tests."""
import json, os, sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../../../.."))
F = f"{ROOT}/src/data/festival-cut.json"
work, names = sys.argv[1], sys.argv[2:]
if not names:
    sys.exit(__doc__)
d = json.load(open(F, encoding="utf-8"))
for n in names:
    p = json.load(open(f"{work}/plan-out/{n}.json", encoding="utf-8"))
    for cid, patch in p.get("clipPatches", {}).items():
        d.setdefault("clipPatches", {}).setdefault(cid, {}).update(patch)
    for beat, tp in p.get("textPatches", {}).items():
        d.setdefault("textPatches", {}).setdefault(beat, {}).update(tp)
    for beat, frames in p.get("retimeShots", {}).items():
        d.setdefault("retimeShots", {})[beat] = frames
    print(f"{n}: {len(p.get('clipPatches', {}))} lines moved, subtitles for {len(p.get('textPatches', {}))} shots, "
          f"{len(p.get('retimeShots', {}))} shots retimed {p.get('retimeShots', {})}")
    if p.get("pieces"):
        print(f"  split shots, frames per piece: {p['pieces']} (install_run_clip.py lays the take over each piece)")
open(F, "w", encoding="utf-8").write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
