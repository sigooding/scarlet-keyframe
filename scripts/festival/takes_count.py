#!/usr/bin/env python3
"""Put the real file counts and sizes into takes/README.md (its first lines and its "Folders" table).

    python3 scripts/festival/takes_count.py [--check]

Counts every file under takes/ that git knows or would add, but for the README itself, in decimal megabytes.
--check only says what is out of date. Run it after keeping a take, a plan or a sheet.
"""
import collections, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
README = ROOT / "takes/README.md"
paths = subprocess.run(["git", "ls-files", "-z", "--cached", "--others", "--exclude-standard", "takes"], cwd=ROOT, capture_output=True, text=True, check=True).stdout.split("\0")
count = collections.defaultdict(lambda: [0, 0])
for p in {p for p in paths if p and p != "takes/README.md"}:
    f = ROOT / p
    if not f.is_file(): continue
    for key in ("all", p.split("/")[1]): count[key][0] += 1; count[key][1] += f.stat().st_size

text = old = README.read_text(encoding="utf8")
said = []
def line(m):
    n, s = count[m[2]]; new = f"{m[1]}{n} | {s / 1e6:,.1f} MB |"
    if new != m[0]: said.append(f"{m[2]}: {n} files, {s / 1e6:,.1f} MB")
    return new
text = re.sub(r"^(\| \[`([^`/]+)/`\]\([^)]*\) \| )[\d,]+ \| [\d.,]+ MB \|", line, text, flags=re.M)
n, s = count["all"]
text = re.sub(r"[\d,]+ files, [\d.,]+ MB(?=\. They're kept)", f"{n} files, {s / 1e6:,.1f} MB", text, count=1)
print("\n".join(said) or "the folders are right", f"\nall: {n} files, {s / 1e6:,.1f} MB")
if "--check" not in sys.argv and text != old: README.write_text(text, encoding="utf8"); print("takes/README.md updated")
