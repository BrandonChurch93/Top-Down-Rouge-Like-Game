#!/usr/bin/env python3
"""THE SIX LAND BADGES OF THE FOUND WEAPONS, BEFORE AND AFTER THE GLAIVE IS LAID LEFT FOR RIGHT (KIT 139; the
keeper's O2050, the lead's line of Dec 8, 2026, 6:27 AM MT: "the hatchet and the glaive badges alike at a glance on
the phones").

    PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_badges_alike.py <the commit before the cure> "<the head, short, for the file's name>"

Before: the six pieces of assets-src/ui-kit/badges/ as the commit named holds them (read by `git show`, no checkout).
After: the six as this tree holds them. No carried layout lays the six (the Land view's binder is to lay them by
code), so the sheet shows the pieces themselves and no still of the game: each at its own px, at the px the upright
phone draws the two that stand (the sample mapper's figure, typed below as the sheet's own), and each px drawn whole,
enlarged.

IT PROVES BEFORE IT WRITES: the glaive's two pieces differ (and in how many px), no px of the glaive past the coin's field
differs, the folder's index says the glaive alone is laid left for right, and the five others are the same file byte
for byte. It measures the six as tests/world/kit/ui_kit.land_badges.test.ts does (the room of the
marks at their own px) and says the figures. Reads no clock and no random number. Needs Pillow and numpy.
"""
import io
import itertools
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from proof_escape_well import GROUND, INK, PAD, ROOT, RULE, SOFT, font  # noqa: E402

HERE = Path(__file__).resolve().parent
LARGE = 4            # times a px is drawn in the large cut (MINE, the sheet's alone)
PHONE = (74, 75)     # the px the upright phone draws a land badge at (the sample mapper's e9da2e4b, STATED; the sheet's alone)
GAP = 22


def room_figures(pieces):
    """Every pair's mean difference in the room of the marks, a share; the most alike first."""
    a = {n: np.asarray(p).astype(np.float64) for n, p in pieces.items()}
    first = next(iter(a.values()))
    room = np.zeros(first.shape[:2], bool)
    for v in a.values():
        room |= (v != first).any(axis=2)
    out = []
    for p, q in itertools.combinations(a, 2):
        d = np.abs(a[p][..., :3] * a[p][..., 3:] / 255 - a[q][..., :3] * a[q][..., 3:] / 255) / 255
        out.append((float(d[room].mean()), f'{p}+{q}'))
    return sorted(out), int(room.sum())


def main(before_commit, short):
    index = json.loads((HERE / 'badges/index.json').read_text())
    names = list(index['pieces'])
    before_bytes = {n: subprocess.run(['git', 'show', f'{before_commit}:assets-src/ui-kit/badges/{n}.png'], cwd=ROOT, check=True, capture_output=True).stdout for n in names}
    after_bytes = {n: (HERE / 'badges' / f'{n}.png').read_bytes() for n in names}
    before = {n: Image.open(io.BytesIO(b)).convert('RGBA') for n, b in before_bytes.items()}
    after = {n: Image.open(io.BytesIO(b)).convert('RGBA') for n, b in after_bytes.items()}
    moved = [n for n in names if before_bytes[n] != after_bytes[n]]
    if moved != ['glaive']:
        raise SystemExit(f'the pieces that are not the same file byte for byte: {moved}; the glaive alone is wanted: no sheet')
    old, new = np.asarray(before['glaive']), np.asarray(after['glaive'])
    differ = (old != new).any(axis=2)
    if not differ.any():
        raise SystemExit('the glaive before and after are EQUAL px for px: no sheet')
    cx, cy = index['centre']
    yy, xx = np.mgrid[0:old.shape[0], 0:old.shape[1]]
    past = np.hypot(yy - cy, xx - cx) >= index['field']
    if (differ & past).any():
        raise SystemExit('the glaive differs past the field of the coin: no sheet')
    if not index['pieces']['glaive'].get('mirrored') or any(index['pieces'][n].get('mirrored') for n in names if n != 'glaive'):
        raise SystemExit('the index does not say the glaive alone is laid left for right: no sheet')
    fb, room_b = room_figures(before)
    fa, room_a = room_figures(after)
    pair = lambda figs: next(f for f in figs if f[1] == 'hatchet+glaive')
    pct = lambda v: f'{v * 100:.2f} %'
    said = (f'the glaive differs in {int(differ.sum()):,} of its {differ.size:,} px, none of them past the field; the five others are the same file byte for byte. '
            f'In the room of the marks at their own px: BEFORE hatchet+glaive {pct(pair(fb)[0])}, place {fb.index(pair(fb)) + 1} of {len(fb)} from the most alike, the next pair {fb[1][1]} {pct(fb[1][0])}; '
            f'AFTER hatchet+glaive {pct(pair(fa)[0])}, place {fa.index(pair(fa)) + 1} of {len(fa)}, the pair most alike {fa[0][1]} {pct(fa[0][0])}')
    print(said)

    f_title, f_text, f_small = font(30), font(20), font(18)
    w, h = before['glaive'].size
    cell = w * LARGE + GAP
    width = PAD * 2 + len(names) * cell - GAP
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def wrapped(words, f):
        lines, line = [], ''
        for word in words.split(' '):
            t = (line + ' ' + word).strip()
            if probe.textlength(t, font=f) <= width - 2 * PAD or not line: line = t
            else: lines.append(line); line = word
        return lines + [line]
    head = [(l, f_title, INK) for l in wrapped('THE SIX LAND BADGES OF THE FOUND WEAPONS, BEFORE AND AFTER: THE GLAIVE LAID LEFT FOR RIGHT. NOT APPROVED: working pictures, made by code.', f_title)]
    head += [(l, f_text, SOFT) for l in wrapped(f'The lead\'s line of Dec 8, 2026: "the hatchet and the glaive badges alike at a glance on the phones". The two icons are painted in one pose. AFTER, the glaive\'s dark shape is its icon\'s own px left for right, none redrawn, thickened, thinned or turned; on the coin it leans the other way than its icon does in the hand. Each row: the six at their own px ({w} x {h}), at {PHONE[0]} x {PHONE[1]} px (the upright phone, by the sheet\'s own Lanczos resize, which is not the page\'s sampler), and each px drawn whole at {LARGE * 100} percent.', f_text)]
    head += [(l, f_text, SOFT) for l in wrapped('MEASURED by the script before it wrote: ' + said + '.', f_text)]
    foot = wrapped(f'The pieces themselves, on the sheet\'s ground: no carried layout lays the six, so no still of the game is shown. Before: {before_commit[:8]}. After: {short}. Order: ' + ', '.join(f'{n} ({index["pieces"][n]["land"]})' for n in names) + '.', f_small)
    row_h = 26 + h + 10 + PHONE[1] + 10 + h * LARGE + 26
    height = PAD + sum(42 if f is f_title else 27 for _, f, _ in head) + 14 + 2 * row_h + len(foot) * 25 + PAD
    sheet = Image.new('RGB', (width, height), GROUND)
    dr = ImageDraw.Draw(sheet)
    y = PAD
    for l, f, ink in head:
        dr.text((PAD, y), l, font=f, fill=ink); y += 42 if f is f_title else 27
    y += 14
    for word, pieces in (('BEFORE', before), ('AFTER', after)):
        dr.text((PAD, y), word, font=f_small, fill=INK)
        for i, n in enumerate(names):
            x = PAD + i * cell
            dr.text((x + 90, y), n, font=f_small, fill=SOFT)
            p = pieces[n]
            sheet.paste(p, (x, y + 26), p)
            q = p.resize(PHONE, Image.LANCZOS)
            sheet.paste(q, (x, y + 26 + h + 10), q)
            big = p.resize((w * LARGE, h * LARGE), Image.NEAREST)
            sheet.paste(big, (x, y + 26 + h + 10 + PHONE[1] + 10), big)
        y += row_h
    for i, l in enumerate(foot): dr.text((PAD, y + i * 25), l, font=f_small, fill=SOFT)
    dr.rectangle([0, 0, width - 1, height - 1], outline=RULE)
    out = HERE / 'proof' / f'Dusk Knight - the six land badges, the glaive laid left for right, before and after, 100 and {LARGE * 100} percent, not approved, {short} - {width}x{height}.png'
    sheet.save(out, 'PNG', optimize=True)
    print(f'{out.relative_to(ROOT)}: {out.stat().st_size:,} B')


if __name__ == '__main__':
    if len(sys.argv) != 3: raise SystemExit(__doc__)
    main(*sys.argv[1:])
