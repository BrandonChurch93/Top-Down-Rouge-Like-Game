#!/usr/bin/env python3
"""Row O179 of work/OWED.md: THE PROOF SHEET OF THE FLOOR REFERENCE (Dec 3, 2026, commit acfa0275) was one PNG of
11,324,080 B, older than the rule of proof sheets (a JPEG of quality 92, at most 3 MB a file). This script cuts that
sheet IN TWO PAGES at the gap between its two rows of pictures and writes each as a JPEG of quality 92. No picture is
made, none is drawn again: the pages' px are the old sheet's own, read from git (the blob below), and a strip is added
under each with what the page is and the standing line.

  python3 assets-src/floor-la1/proof_ref_pages.py

IT PROVES BEFORE IT WRITES: the blob read is the one named (git's own name of it and its sha256); every row of the
old sheet that holds anything lies in one page or in both (the title's rows are in both); the rows of each page are
the old sheet's px for px (asserted on the page before the JPEG is written); each page is under the 3 MB line."""
import hashlib, io, json, os, subprocess, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'walls-la1'))
from proof import font, wrap, LIMIT_B, QUALITY  # noqa: E402  (the walls' sheets' own font and line: one hand for all my sheets)

OUT = os.path.join(HERE, 'proof')
BLOB = '9ea5b2692dd13645453f50bb3b11f148480b551c'      # git's name of the old sheet's bytes
COMMIT = 'acfa0275ce45b131063be45ca603ae7098938d94'     # the commit that added it (Dec 3, 2026)
OLD = 'Dusk Knight - Floor reference take 2 beside LA1 at game size and 200 percent - 3416x2088.png'
MARK = 'Floor reference take 2 beside LA1, the sheet of Dec 3 in two pages'
# The cut, in rows of the old sheet: its head (the title), its upper row (the labels and the two pictures at the
# game's size) and its lower row (the labels and the two pictures at 200 percent). Read from the sheet: the rows
# between them hold the sheet's ground alone (asserted).
HEAD = (0, 68)
UPPER = (68, 1073)
LOWER = (1073, 2088)
PAGES = (('at the game\'s size', UPPER), ('at 200 percent', LOWER))
NEAR = 12            # of 765: a px this near the sheet's ground is ground
PAD = 24
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.")


def main():
    raw = subprocess.run(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'cat-file', 'blob', BLOB], cwd=ROOT, capture_output=True, check=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'}).stdout
    named = subprocess.run(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'hash-object', '--stdin'], cwd=ROOT, input=raw, capture_output=True, check=True).stdout.decode().strip()
    assert named == BLOB, ('not the blob named', named)
    sha = hashlib.sha256(raw).hexdigest()
    old = Image.open(io.BytesIO(raw)).convert('RGB')
    a = np.asarray(old).astype(np.int32)
    H, W = a.shape[:2]
    ground = a[2, 2]
    holds = (np.abs(a - ground).sum(axis=2) >= NEAR).any(axis=1)          # the rows that hold anything
    assert HEAD[0] == 0 and HEAD[1] == UPPER[0] and UPPER[1] == LOWER[0] and LOWER[1] == H, 'the cuts do not cover the sheet'
    for at in (HEAD[1], UPPER[1]): assert not holds[at - 1] and not holds[at], ('a cut runs through a row that holds something', at)
    ink, pale = (236, 236, 236), (190, 190, 190)
    here = subprocess.run(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'rev-parse', 'HEAD'], cwd=ROOT, capture_output=True, check=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'}).stdout.decode().strip()
    record = {'made': 'python3 assets-src/floor-la1/proof_ref_pages.py', 'tree': here, 'the_old_sheet': {'file': OLD, 'commit': COMMIT, 'blob': BLOB, 'sha256': sha, 'bytes': len(raw), 'size': [W, H]},
              'the_cut_rows': {'head': list(HEAD), 'upper': list(UPPER), 'lower': list(LOWER)}, 'takes_made': 0, 'pages': []}
    for old_page in os.listdir(OUT):
        if MARK in old_page: os.remove(os.path.join(OUT, old_page))
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    for n, (what, rows) in enumerate(PAGES):
        parts = [(HEAD if n else None), rows]
        parts = [p for p in parts if p is not None]
        if n == 0: parts = [(HEAD[0], rows[1])]                      # the head and the upper row are one run of rows
        words = [
            (font(22, True), ink, f"PAGE {n + 1} OF {len(PAGES)}, {what.upper()}: the proof sheet of the floor reference of Dec 3, 2026 (commit {COMMIT[:8]}), cut in two by script (row O179 of work/OWED.md: it was one PNG of {len(raw):,} B, over the line of 3 MB a sheet)."),
            (font(18), pale, f"The px over this strip are the old sheet's own rows {', '.join(f'{p[0]} to {p[1] - 1}' for p in parts)} of {H}, untouched but for this JPEG's loss (quality {QUALITY}); asserted px for px before the JPEG was written. NO TAKE WAS MADE FOR THIS PAGE: takes made 0, kept 0. "
             "ON THE LEFT the approved key LA1 (a reference; its tilt is not the game's). ON THE RIGHT the working floor reference, take 2 of 2 made (generated; references/working/Dusk Knight - Working - Floor LA1 Borderland Keep flat calm - take 2 - 1254x1254.png, its bytes untouched), "
             "mirrored and repeated by the sheet's script of that day. The floor reference is a reference alone: nothing of it is in the game's files. ITS MODEL: the take was made on Dec 3, 2026, with the model left unset, before the rule that a take names its model; "
             "which model ran is UNKNOWN (its own record: references/working/Dusk Knight - Working - Floor LA1 Borderland Keep flat calm - RECIPE.md, l.14). "
             f"The old sheet's bytes: git blob {BLOB}, sha256 {sha}. This script ran on the tree {here}."),
            (font(18), pale, "A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number): the floor reference repeats (the same paving and the same bare patches come again across the window: a visible seam or edge by its pattern); "
             "its grass is flatter and greener than the key's and holds none of the key's flowers, stones and ruins (does not match the approved picture; empty area); at 200 percent its paving is softer than the key's (blurry where it should be sharp). "
             "It was a reference of the first day: the floor in the game today is of later takes and is not on this page."),
            (font(20, True), ink, "WORKING pictures, not approved: what Brandon has not seen is not approved. " + STATUS),
        ]
        laid = [(f, c, wrap(probe, t, f, W - 2 * PAD)) for f, c, t in words]
        strip_h = PAD + sum(len(ls) * (f.size + 8) + 10 for f, _, ls in laid) + PAD
        tall = sum(p[1] - p[0] for p in parts)
        page = Image.new('RGB', (W, tall + strip_h), tuple(int(v) for v in ground))
        y = 0
        for p in parts:
            page.paste(old.crop((0, p[0], W, p[1])), (0, y)); y += p[1] - p[0]
        got = np.asarray(page)[:tall].astype(np.int32)
        want = np.concatenate([a[p[0]:p[1]] for p in parts])
        assert (got == want).all(), ('a page is not the old sheet\'s px', n)
        d = ImageDraw.Draw(page)
        y = tall + PAD
        for f, c, ls in laid:
            for ln in ls: d.text((PAD, y), ln, font=f, fill=c); y += f.size + 8
            y += 10
        name = f"Dusk Knight - Working - {MARK}, page {n + 1} of {len(PAGES)}, {what} - {page.width}x{page.height}.jpg"
        path = os.path.join(OUT, name)
        page.save(path, 'JPEG', quality=QUALITY)
        size = os.path.getsize(path)
        assert size < LIMIT_B, (name, size)
        record['pages'].append({'file': name, 'bytes': size, 'quality': QUALITY, 'size': [page.width, page.height], 'the_old_sheets_rows': [list(p) for p in parts]})
        print(name, size)
    covered = np.zeros(H, bool)
    for pg in record['pages']:
        for p in pg['the_old_sheets_rows']: covered[p[0]:p[1]] = True
    assert covered[holds].all(), 'a row of the old sheet that holds something is in no page'
    json.dump(record, open(os.path.join(OUT, 'floor-reference-pages.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
