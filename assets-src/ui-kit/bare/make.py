#!/usr/bin/env python3
"""KIT 120: THE CHEST'S RIBBON WITH NO RIVETS, `section.strip.iron.tall.bare`. A WORKING PICTURE, NOT APPROVED.

    python3 assets-src/ui-kit/bare/make.py            writes the bare picture; exit 1 on a fault
    python3 assets-src/ui-kit/bare/make.py --check    writes nothing; exit 1 when the picture is not what the
                                                      tall ribbon gives now, or a thing held below does not hold

THE ORDER (the look sample's line chest.282, the second screens helper's ask of Dec 9, 2026, 2:09 PM MT: the
approved picture of the chest shows its ribbons with no rivets; the lead's yes of 2:15 PM MT, (B): "a working
picture by script, marked not approved, no generated take ... It stays a working look under the guard until
Brandon approves the look sample").

WHAT IS DONE TO THE TALL RIBBON, and nothing else (`bare`). NOTHING IS GENERATED, PAINTED, BLENDED, STRETCHED OR
MIRRORED: every px of the bare picture is one px of the tall chest ribbon (`of`, a row of binds.json: KIT 71, the
kept ribbon made higher of its own px), in its own row. At each end the field of another stretch of the same
ribbon, `far` columns nearer the middle, is laid over the stud and its shade, joined to the ribbon along the CUT
on which the two differ least (tall/ribbon.py `cut`, `laid`: the tall ribbon's own first step, which made the
ribbon with no studs before it moved them; the same numbers, bare.json). So the rim, the gold line, the corners
and the whole field between the two ends are the tall ribbon's own px where they stood.

WHAT IS HELD, in both ways of running (each a fault, exit 1): the picture read is the one binds.json names for
`of`; every px of the bare picture is the px of the tall ribbon its map names, of its own row, moved whole columns
and none turned or mirrored; outside the two ends' regions (the field from `inside` to `reach` past a stud) no px
moves, and no px's alpha moves anywhere; the bare picture shows NO free stud, by the eye of the tall ribbon's own
finder (`studs_two`'s rule, read here as a count); the cuts' mean step (a px against its neighbour across a cut)
is no more than SEAM times the mean step of the field's own neighbours; and the bind's caps (binds.json) are the
tall ribbon's. Reads no clock and no random number. Needs Pillow, numpy and scipy.
"""
import io
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

HERE = Path(__file__).resolve().parent
SRC = HERE.parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(SRC / 'tall'))
import ribbon  # noqa: E402  (tall/ribbon.py: the cut, the moves and the finder of studs, KIT 71)

ROWS = HERE / 'bare.json'
BINDS = SRC / 'binds.json'


def free_studs(a):
    """The gold things that stand free in the dark field, by the rule of tall/ribbon.py `studs_two`: their boxes."""
    a = a.astype(int)
    high = a.shape[0]
    gold = (a[..., 3] > ribbon.SOLID) & (a[..., 0] - a[..., 2] > ribbon.STUD_RED_OVER_BLUE) & (a[..., :3].sum(2) / 3 > ribbon.STUD_LIGHT)
    labels, _ = ndimage.label(gold)
    found = []
    for ys, xs in ndimage.find_objects(labels):
        w, h = xs.stop - xs.start, ys.stop - ys.start
        if w < high / 2 and h < high / 2 and w > high / 6 and h > high / 6 and w > 2 * h / 3 and h > 2 * w / 3 and high / 3 < (ys.start + ys.stop) / 2 < 2 * high / 3:
            found.append([int(xs.start) - 1, int(ys.start) - 1, w + 2, h + 2])
    return sorted(found)


def bare(kept, row):
    """The map of the bare ribbon: for every px the row and the column of the tall ribbon's px; and the two ends' regions."""
    rows, wide = kept.shape[:2]
    inside, (top, foot), reach, far = row['inside'], row['field'], row['reach'], row['far']
    near, over, toward, under = row['shade']
    found = ribbon.studs_two(kept)
    own = np.stack(np.meshgrid(np.arange(rows), np.arange(wide), indexing='ij')).astype(np.int32)
    out = own
    ends = np.zeros((rows, wide), bool)
    for b in found:
        left = b[0] < wide / 2
        region = ribbon.box((rows, wide), inside, top, b[0] + b[2] + reach, foot + 1) if left else ribbon.box((rows, wide), b[0] - reach, top, wide - inside, foot + 1)
        must = ribbon.box((rows, wide), b[0] - (near if left else toward), b[1] - over, b[0] + b[2] + (toward if left else near), b[1] + b[3] + under)
        out = ribbon.laid(kept, out, ribbon.moved(own, 0, far if left else -far, rows), region, must)
        ends |= region
    if (out < 0).any(): raise SystemExit('bare: a px of the bare ribbon is no px of the tall one')
    return out, ends, found


def main(check):
    faults = []
    binds = json.loads(BINDS.read_text())['rows']
    made = 0
    for name, row in json.loads(ROWS.read_text())['rows'].items():
        fault = lambda why: faults.append(f'{name}: {why}')
        of = binds.get(row['of'])
        if of is None: raise SystemExit(f'bare: {name}: binds.json holds no row {row["of"]}')
        kept = np.asarray(Image.open(SRC / of['piece']).convert('RGBA'))
        rows, wide = kept.shape[:2]
        m, ends, studs = bare(kept, row)
        t = ribbon.px(kept, m)
        down, along = np.arange(rows)[:, None] - m[0], m[1] - np.arange(wide)[None, :]
        if not (t == kept[m[0], m[1]]).all(): fault('a px is not the px of the tall ribbon its map names')
        if (down != 0).any(): fault('a px is not of its own row')
        if (along[~ends] != 0).any() or not (t[~ends] == kept[~ends]).all(): fault('a px outside the two ends moves')
        if not (t[..., 3] == kept[..., 3]).all(): fault('a px\'s alpha moves')
        moves = sorted(set(along.ravel().tolist()))
        if any(a not in (0, row['far'], -row['far']) for a in moves): fault(f'the moves {moves} are not 0 and {row["far"]} columns toward the middle')
        left_over = free_studs(t)
        if left_over: fault(f'the bare ribbon still shows {len(left_over)} free studs: {left_over}')
        parted_across = along[:, :-1] != along[:, 1:]
        parted_down = along[:-1] != along[1:]
        seam = ribbon.steps(t, parted_across, parted_down)
        top, foot = row['field']
        field = np.zeros((rows, wide), bool)
        field[top:foot + 1, row['inside']:wide - row['inside']] = True
        for b in studs: field[:, max(b[0] - row['reach'], 0):b[0] + b[2] + row['reach']] = False   # the studs' ends are no part of the measure
        own = ribbon.steps(kept, field[:, :-1] & field[:, 1:], field[:-1] & field[1:])
        if seam[0] > ribbon.SEAM * own[0]: fault(f'the cuts\' mean step is {seam[0]:.2f} levels, over {ribbon.SEAM} times the field\'s own {own[0]:.2f}')
        bind = binds.get(name)
        if bind is not None and bind.get('caps') != of.get('caps'): fault(f'binds.json says its caps are {bind.get("caps")}, and the tall ribbon\'s are {of.get("caps")}')
        if bind is not None and bind.get('piece') != f'{HERE.name}/{name}.webp': fault(f'binds.json names the piece {bind.get("piece")}, not {HERE.name}/{name}.webp')
        out = ribbon.webp(t)
        path = HERE / f'{name}.webp'
        if check:
            if not path.exists() or path.read_bytes() != out: fault(f'{name}.webp is not what {of["piece"]} gives now')
        else: path.write_bytes(out)
        made += 1
        changed = int((t != kept).any(-1).sum())
        print(f'bare: {name}.webp {wide} x {rows} ({len(out)} B; {wide * rows * 4} B once decoded) from {of["piece"]}: the two studs {studs} and their shade laid over by the field {row["far"]} columns nearer the middle; {int((along != 0).sum())} px moved, {changed} px of another colour than they were, no px outside the two ends, no alpha; free studs left: {len(left_over)}')
        print(f'bare: {name}: the cuts part {seam[2]} pairs of neighbours, mean step {seam[0]:.2f} levels, greatest {seam[1]}; the field\'s own neighbours: mean {own[0]:.2f}, greatest {own[1]} ({own[2]} pairs)')
    for f in faults: print(f'bare: FAULT: {f}')
    print(f'bare: {made} picture{"" if made == 1 else "s"} {"held" if check else "made"}, {len(faults)} fault{"" if len(faults) == 1 else "s"}')
    return 1 if faults else 0


if __name__ == '__main__':
    sys.exit(main('--check' in sys.argv[1:]))
