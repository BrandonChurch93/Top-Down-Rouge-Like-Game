#!/usr/bin/env python3
"""KIT 104, AN OFFER; CUT IN BY KIT 105 (the lead's ruling of Dec 7, 2026, 10:39 AM MT) as the kit's row plate.boss_name (binds.json, `cut_anew_of_the_record`): the name plate of the boss's bar with a larger lit share at the same outer height.

The lead's order of Dec 7, 2026, 9:17 AM MT: "ONE offer of the same outer height whose lit flat face holds a name
with tails at its size with 2 clear rows over and under it (rows of the true window) ... By a new cut of the same
picture if that gives it, else a new take."

    PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/lit/make.py [--check]

Makes `plate.boss_name.lit.not_approved.png` and `trial.json` of this folder from the kept take of `plate.boss_name`
(assets-src/ui-kit/original/, which stays as it came) by the numbers of `cut.json`. No call of a picture tool, and no
px painted, mixed or stretched: EVERY PX OF THE OFFER IS A PX OF THE SAME COLUMN OF THE TAKE (held below).

THE CUT, in two steps.
 (1) THE SHADE LEFT OUT. The rows of the take's face are read by the third screens helper's own measure
     (tests/ui/fit/part-edges.py, read and never written: `plate` gives the ground from under the upper rim's black
     line to over the lower gold line's; `flat` the LIT FLAT FACE inside it, within 4
     levels of the face's light). The shade the rim throws is the rows of the ground from its edge to the first row
     within `within` levels (cut.json) of the face's own light: the upper shade and the lower.
     - In the far field (the columns between the studs' own, `far` of tall/words.json) no row of a shade stays but
       its `keep` darkest (cut.json; 0 is none) and THE BLACK LINE under the upper rim and over the lower gold line,
       which stays as painted (`line`, the rows of each; held: the darkest row of the shade is of it): rows of the flat face lie in their place, mirrored at the row where
       the shade ended, so each lies beside its own neighbour.
     - From the far field toward each stud (the columns from `stair` to `far`) the shade comes back by a stair:
       column by column more of its rows stay, pressed together (chosen evenly from its darkest to its lightest),
       and under them rows of the clean flat face over the stud. So no straight edge stands across the face.
     - The ends and the studs' own columns are the take's.
 (2) THE FACE GROWN. Rows of the flat face's own are laid in over and under the two studs by the walk of
     tall/make.py (`taller_moved`, KIT 53, with its numbers of tall/words.json), to `high` rows. Drawn at the SAME
     OUTER HEIGHT the rims then take a smaller share and the lit flat face a larger.

WHAT IT GIVES UP: at the same outer height the rims, the ends and the studs are smaller by the take's height over
the offer's (printed); between the studs the face has no soft shade under its rims.

A WORKING PICTURE, NOT APPROVED: in no register, no pack, no layout. `trial.json` is the row of the kit's trial of
the painter (tests/world/kit/stills.mjs --trial), by which the sheet is made.
"""
import importlib.util
import io
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
SRC = HERE.parent
ROOT = SRC.parents[1]
sys.path.insert(0, str(SRC / 'tall'))
import make as tall  # noqa: E402  (the kit's: the walk that lays rows in over and under the studs, KIT 53)

# A shade climbs: the most levels (of 255) a row of it may stand UNDER the row nearer the rim (the grain of the paint).
CLIMB = 2


def helper():
    """The third screens helper's measure of a plate's face, read as it stands (never written by the kit)."""
    spec = importlib.util.spec_from_file_location('part_edges', ROOT / 'tests/ui/fit/part-edges.py')
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def read(im, caps, edges):
    """[face, flat, flat_ends] of a plate's picture by the helper's measure."""
    row = {'caps': caps}
    face, _ = edges.plate(im, row)
    if face is None: return None, None, None
    return face, edges.flat(im, face, row), edges.flat_ends(im, face, row)


def pressed(first, count, keep, step):
    """`keep` rows of the `count` rows of a shade that begins (at its darkest) on `first` and goes on by `step`,
    chosen evenly from its darkest to its lightest."""
    return [first + step * ((i * count) // keep) for i in range(keep)]


def cut(im, face, flat, moved, numbers, edges):
    """Step (1): the take with the shade left out between the studs. Returns the picture and the rows of its two shades."""
    a = np.asarray(im)
    wide, high = im.size
    stair, far, clean = numbers['stair'], moved['far'], moved['row']
    light = lambda y: float(np.median((a[y, far:wide - far, :3] * np.array(edges.LIGHT)).sum(1)))
    # THE SHADE ENDS where a row first stands within `within` levels of the face's own light (the light of the
    # middle third of the helper's lit flat face). The helper's lit flat face begins `FLAT_LEVELS` under it, and the
    # rows between would lie as a faint dark band inside the face if they were its mirror.
    third = (high - flat[0] - flat[1]) // 3
    own = float(np.median([light(y) for y in range(flat[0] + third, high - flat[1] - third)]))
    first = next(y for y in range(face[1], high) if light(y) >= own - numbers['within'])
    last = next(y for y in range(high - 1 - face[3], 0, -1) if light(y) >= own - numbers['within'])
    if not (flat[0] <= first <= clean and moved['foot'] < last <= high - 1 - flat[1]): raise SystemExit(f'lit: the face\'s own light begins on row {first} and ends on {last}: not between the helper\'s lit flat face and the studs\' rows')
    upper = list(range(face[1], first))                               # from the darkest row down to the lightest
    lower = list(range(high - 1 - face[3], last, -1))                 # from the darkest row up to the lightest
    # THE BLACK LINE under the upper rim and over the lower gold line stays as painted: the first rows of each shade
    line = dict(zip(('upper', 'lower'), numbers['line']))
    for name, rows in (('upper', upper), ('lower', lower)):
        if not 0 <= line[name] < len(rows): raise SystemExit(f'lit: the {name} line is more rows than its shade has')
        darkest = min(rows, key=light)
        if darkest not in rows[:line[name]]: raise SystemExit(f'lit: the darkest row of the {name} shade ({darkest}) is not of its line, so the line is not the black line')
        if any(light(rows[k]) > light(rows[k + 1]) + CLIMB for k in range(line[name], len(rows) - 1)): raise SystemExit(f'lit: the {name} shade does not climb from its line to the flat face')
    upper_line, upper = upper[:line['upper']], upper[line['upper']:]
    lower_line, lower = lower[:line['lower']], lower[line['lower']:]
    keep = numbers['keep']
    if not 0 <= keep <= min(len(upper), len(lower)): raise SystemExit('lit: `keep` is more rows than a shade has')
    if not moved['stud'][0] <= stair < far: raise SystemExit('lit: the stair does not begin in the studs\' own columns')
    if clean - first + 1 < 2: raise SystemExit('lit: no clean rows of the flat face stand over the stud')
    out = a.copy()
    # the clean rows of the flat face over the stud, walked down and up again, for the columns where a stud's shade lies lower
    walk = list(range(first, clean + 1)); walk = walk + walk[::-1]
    for x in range(stair, wide - stair):
        d = min(x, wide - 1 - x)                                      # the column as it stands from the nearer end
        if d >= far: n_up = n_low = keep
        else:
            share = (far - d) / (far - stair)
            n_up, n_low = max(keep, int(len(upper) * share)), max(keep, int(len(lower) * share))
        for rows, n, step in ((upper, n_up, 1), (lower, n_low, -1)):
            count, first, last = len(rows), rows[0], rows[-1]
            if n == count: continue
            kept = pressed(first, count, n, step)
            if d >= far: flat_rows = [last + step * (k + 1) for k in range(count - n)][::-1]   # mirrored at the shade's end
            else: flat_rows = [walk[k % len(walk)] for k in range(count - n)]
            for k, y in enumerate(rows): out[y, x] = a[kept[k] if k < n else flat_rows[k - n], x]
    return Image.fromarray(out), upper, lower


def own_columns(out, a):
    """Every px of `out` is a px of the same column of `a`."""
    ok = np.zeros(out.shape[:2], bool)
    for k in range(a.shape[0]): ok |= (out == a[k][None]).all(-1)
    return bool(ok.all()), int((~ok).sum())


def png(im):
    b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return b.getvalue()


def main():
    check = '--check' in sys.argv
    numbers = json.loads((HERE / 'cut.json').read_text())
    kit = json.loads((SRC / 'kit.json').read_text())
    words = json.loads((SRC / 'tall/words.json').read_text())['rows']
    of = numbers['of']
    # The take is the record's picture: from KIT 105 the kit's row of that name is the cut itself (binds.json
    # `cut_anew_of_the_record`), and what the record's row held stands in it as `record_row`.
    base = kit['rows'][of].get('record_row', kit['rows'][of])
    moved = words[numbers['moved_of']]['moved']
    faults = []
    im = Image.open(SRC / base['original']).convert('RGBA')
    if list(im.size) != base['size']: faults.append(f'{of}: its original is not of the size kit.json says')
    edges = helper()
    face, flat, ends = read(im, base['caps'], edges)
    if face is None or flat is None: raise SystemExit('lit: the take\'s face cannot be told by the helper\'s measure')
    left, upper, lower = cut(im, face, flat, moved, numbers, edges)
    offer, walk = tall.taller_moved(left, numbers['high'], moved)
    a, o = np.asarray(im), np.asarray(offer)
    whole, strangers = own_columns(o, a)
    if not whole: faults.append(f'{strangers} px of the offer are no px of the same column of {base["original"]}')
    if walk['seam'] > tall.SEAM: faults.append(f'a moved box meets the field with a step of {walk["seam"]} levels, over {tall.SEAM}')
    # the two studs stand whole, px for px the take's, lower by half the rows laid in (the middle of the offer)
    one = tall.studs_two(im)
    for x, y, w, h_ in one:
        x, w = max(x, moved['ends']), min(x + w, im.width - moved['ends']) - max(x, moved['ends'])   # the studs' own columns (the ends' walk their own rows)
        if not (o[y + walk['half']:y + walk['half'] + h_, x:x + w] == a[y:y + h_, x:x + w]).all(): faults.append(f'the stud at column {x} is not px for px the take\'s, lower by {walk["half"]}')
    # the ends and the studs' own columns outside the stair are the taller plate's of the same walk (KIT 53's make)
    plain, _ = tall.taller_moved(im, numbers['high'], moved)
    p = np.asarray(plain)
    stair = numbers['stair']
    if not ((o[:, :stair] == p[:, :stair]).all() and (o[:, im.width - stair:] == p[:, im.width - stair:]).all()): faults.append('a px outside the stair and the far field differs from the taller plate of the same walk')
    oface, oflat, oends = read(offer, base['caps'], edges)
    if oface is None or oflat is None: faults.append('the offer\'s lit flat face cannot be told by the helper\'s measure')
    data = png(offer)
    name = numbers['name']
    path = HERE / f'{name}.png'
    trial = {
        'note': 'KIT 104, an offer; cut in by KIT 105 as the kit\'s row plate.boss_name (binds.json): the row of the kit\'s trial of the painter (tests/world/kit/stills.mjs --trial) by which the sheet of KIT 104 was made, the picture whole, before its trim. A WORKING PICTURE, NOT APPROVED. Written by lit/make.py.',
        'parts': {name: {'file': f'trial/{name}.png', 'size': list(offer.size), 'frame': {'x': 0, 'y': 0, 'w': offer.width, 'h': offer.height}, 'kind': 'plate', 'caps': base['caps'], 'status': 'not approved', 'from': str(path.relative_to(ROOT))}},
    }
    text = json.dumps(trial, indent=1) + '\n'
    # THE ROW THE HELPER'S TABLE WOULD CARRY (src/ui/part-edges.json), made by his own functions of the offer's
    # picture as the trial serves it: his composer reads the offer's lit flat face from it (lit/other.py).
    edge = {'size': list(offer.size)}
    paint, paint_rows = edges.piece(offer)
    if paint is not None: edge['paint'] = paint
    if paint_rows is not None: edge['paint_rows'] = paint_rows
    face_o, face_rows = edges.plate(offer, {'caps': base['caps']})
    if face_o is not None: edge['face'] = face_o
    if face_rows is not None: edge['face_rows'] = face_rows
    if oflat is not None: edge['flat'] = oflat
    if oends is not None: edge['flat_ends'] = oends
    edge_text = json.dumps({'note': 'KIT 104: the row src/ui/part-edges.json would carry of the picture whole, before its trim (from KIT 105 that table carries the row of the shipped, trimmed file, written by the helper\'s own script), made by the functions of tests/ui/fit/part-edges.py (read, never written by the kit) of the picture as the trial serves it. Written by lit/make.py.', 'parts': {name: edge}}) + '\n'
    if check:
        if not path.exists() or path.read_bytes() != data: faults.append(f'{name}.png is not what {base["original"]} gives now')
        if not (HERE / 'trial.json').exists() or (HERE / 'trial.json').read_text() != text: faults.append('trial.json is not what the make writes now')
        if not (HERE / 'edges.json').exists() or (HERE / 'edges.json').read_text() != edge_text: faults.append('edges.json is not what the make writes now')
    else:
        path.write_bytes(data)
        (HERE / 'trial.json').write_text(text)
        (HERE / 'edges.json').write_text(edge_text)
    h, H = im.height, offer.height
    lit_take, lit_offer = h - flat[0] - flat[1], (H - oflat[0] - oflat[1]) if oflat else 0
    print(f'lit: the take {base["original"]} {im.width} x {h}: ground rows {face[1]}..{h - 1 - face[3]}, lit flat face rows {flat[0]}..{h - 1 - flat[1]} ({lit_take} rows, {100 * lit_take / h:.1f} % of its height), across from {ends} (the helper\'s measure)')
    print(f'lit: the shade left out between the studs: {len(upper)} rows over ({upper[0]}..{upper[-1]}), {len(lower)} under ({lower[-1]}..{lower[0]}), {numbers["keep"]} kept of each, the black line over them and under them as painted; the stair from column {stair} to {moved["far"]} at each end')
    print(f'lit: {name}.png {offer.width} x {H}: {walk["more"]} rows of the flat face laid in, {walk["half"]} over the studs and {walk["half"]} under; seam {walk["seam"]} levels (bound {tall.SEAM}); every px a px of its own column of the take: {"yes" if whole else "NO"}')
    if oflat: print(f'lit: the offer by the helper\'s measure: ground rows {oface[1]}..{H - 1 - oface[3]}, lit flat face rows {oflat[0]}..{H - 1 - oflat[1]} ({lit_offer} rows, {100 * lit_offer / H:.1f} % of its height; the take\'s {100 * lit_take / h:.1f} %), `flat` {oflat}, across from {oends}')
    print(f'lit: drawn at the same outer height the rims, the ends and the studs are {100 * (1 - h / H):.1f} % smaller than the kept plate\'s; {len(data):,} B on disk, {offer.width * H * 4:,} B loaded at the take\'s size ({im.width * h * 4:,} B the take)')
    print(f'lit: {"checked" if check else "made"}, {len(faults)} faults')
    for f in faults: print(f'  FAULT: {f}')
    sys.exit(1 if faults else 0)


if __name__ == '__main__': main()
