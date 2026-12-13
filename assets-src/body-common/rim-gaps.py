#!/usr/bin/env python3
"""THE DARK EDGE CLOSES A HOLE OF A TOUGHER BODY THAT THE RIM LEAVES NO FLOOR IN (O3370 of work/OWED.md).

  close(<part folder>, <the narrow_gaps of the regular's derive.py>)      (called by a tougher part's make.py, after
                                                  its edge/ is made and before crest.py and bake.py read it)

NOT FOR A BODY WITH A MADE RIM, AND THAT IS NO FAULT (RULED by the lead as a working pick: gp230, Dec 12, 2026, 5:46 PM
MT). On body-la1-houndmaster and body-la1-ironclad-captain, the giants painter's, the rim is a picture laid OVER the
key and its edge (src/world/bodies/big/elite.ts, elitePainter), so a closed edge would hide no gold there. Their made
rim lays nothing in a hole narrower than the rim's two sides and the hole STAYS OPEN: their edge/ is not closed and
this script is not called on them. The difference from the rule below (a rim by code closes such a hole dark) is
accepted by the lead. STATED by the giants painter, not in this tree: his test tests/world/bodies/big/rim-holes.test.ts
and his two derive.py hold it.

The elite rim is the body's own shape laid round it in the rim's dark and then in its gold
(src/world/bodies/regular.ts, RIM_ROUND; game-plan/LEAD-RULINGS.md l.232), so its two lines stand inside every hole
of the body too. Where a hole is so narrow that the two lines reach every pixel of it, no floor is left in it and it
reads as a flat gold fleck on the body (floor reader 4, blind, Dec 12, 2026: the gap between the tougher
Ogre-Knight's arm and his belly). Here the body's own dark edge closes such a hole: in edge/<key>.png every pixel of
it is laid in the plan's edge dark (`edge_dark_rgb`), solid. The key is not touched (a key an elite shares with its
regular stays the regular's file byte for byte); baked/ (bake.py) and crest/ (crest.py) take the edge as it lies.

WHICH HOLES: the body is the key with its edge over it, as bake.py lays the two; a pixel is the body where its paint
is half solid or more (PICK: the gold shows through less paint than that); a hole is what the floor outside cannot
reach by a pixel's side; it is closed where every pixel of it lies within the rim's reach of the body. The reach is
the rim's two widths (`elite_rim_gold_px`, `elite_rim_dark_px`) at the smaller of the plan's two proofs
(`elite_rim_proof_desktop_px`, `elite_rim_proof_phone_px`: where the body is drawn smallest a hole is narrowest),
in the key's own pixels by the part's size (part.json). A hole the rim leaves floor in stays a hole: the rim rings
it, as the plan draws the rim round the body. No number of the game is typed here.

ONE OF THE PLAN'S NARROW GAPS IS LEFT AS IT LIES. The plan's dark edge (game-plan/BALANCE-feel.md l.214): "do not
fill background bracketed by foreground within two pixels of clearance at the reference scale (orthogonal or
diagonal)". derive.py leaves such ground open and lays nothing in a pinhole (tests/world/bodies/pinholes.test.ts),
and so does this script: a hole whose every pixel is ground of the key bracketed by the key's paint within the dark
edge's clearance (`edge_dark_L`; the key's contour at `edge_contour_alpha_pct`), by the measure of the part's own
derive.py (`narrow_gaps`, handed in by make.py: one measure, no second), is not closed. The gold stands in it in
the game, no wider than that clearance; gaps.json counts those left. PICK: a hole that is closed is closed whole,
its narrow corners with it (a hole half dark and half gold would be two flecks for one).

Writes edge/<key>.png anew where a hole is closed, and gaps.json (which keys, how many holes and pixels each).
Removes nothing.
"""
import importlib.util, json, os
import numpy as np
from PIL import Image
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
SOLID = 255
ME = '../body-common/rim-gaps.py'


def lines():
    return json.load(open(os.path.join(ROOT, 'src', 'world', 'bodies', 'plan-lines.json')))['values']


def reach_of(part):
    """The rim's reach from the body, both lines, in the pixels of the part's keys."""
    v = lines()
    proof = min(v['elite_rim_proof_desktop_px']['value'], v['elite_rim_proof_phone_px']['value'])
    return (v['elite_rim_gold_px']['value'] + v['elite_rim_dark_px']['value']) * part['size']['px'] / proof


def laid(edge, key):
    """The paint of each pixel of the key with its edge over it, 0 to 1, by bake.py's own `over` (8 bits a channel)."""
    spec = importlib.util.spec_from_file_location('bake', os.path.join(HERE, 'bake.py'))
    bake = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(bake)
    return np.asarray(bake.over(edge, key))[..., 3] / SOLID


def no_floor(paint, reach, narrow):
    """The pixels of the holes of a body that the rim leaves no floor in and that are none of the plan's narrow
    gaps, how many holes they are, and how many narrow gaps were left. `narrow`: the key's ground that its paint
    brackets within the dark edge's clearance."""
    body = paint * SOLID >= SOLID / 2
    holes = nd.binary_fill_holes(body) & ~body
    if not holes.any():
        return holes, 0, 0
    far = nd.distance_transform_edt(~body)
    marked, count = nd.label(holes)
    each = range(1, count + 1)
    within = np.asarray(nd.maximum(far, marked, each)) <= reach
    wide = np.asarray(nd.minimum(narrow.astype(int), marked, each)) == 0
    closed = np.flatnonzero(within & wide) + 1
    return np.isin(marked, closed), len(closed), int((within & ~wide).sum())


def close(folder, narrow_gaps):
    part = json.load(open(os.path.join(folder, 'part.json')))
    reach = reach_of(part)
    v = lines()
    level = v['edge_contour_alpha_pct']['value'] / 100 * SOLID
    clearance = v['edge_dark_L']['value'] * part['size']['px'] / part['size']['L']
    dark = [int(lines()['edge_dark_rgb']['value'][i:i + 2], 16) for i in (1, 3, 5)]
    names = sorted(n[:-4] for n in os.listdir(os.path.join(folder, 'edge')) if n.endswith('.png'))
    if not names:
        raise SystemExit(f'{folder}: edge/ holds no picture: nothing is closed and nothing is written')
    record, left_holes = {}, 0
    for key in names:
        edge_at = os.path.join(folder, 'edge', key + '.png')
        edge = np.array(Image.open(edge_at).convert('RGBA'))
        pic = np.array(Image.open(os.path.join(folder, 'keys', key + '.png')).convert('RGBA'))
        if edge.shape != pic.shape:
            raise SystemExit(f'{folder}: edge/{key}.png and keys/{key}.png are not of one size')
        narrow = narrow_gaps(pic[..., 3] >= level, clearance)
        where, count, kept = no_floor(laid(edge, pic), reach, narrow)
        left_holes += kept
        if not count:
            continue
        edge[where] = dark + [SOLID]
        Image.fromarray(edge, 'RGBA').save(edge_at)
        again, left, _ = no_floor(laid(edge, pic), reach, narrow)
        if left:
            raise SystemExit(f'{folder}: edge/{key}.png holds {left} such holes after the closing')
        record[key] = {'holes': count, 'px': int(where.sum())}
    out = {'made_by': ME, 'what': "the holes of each key that the elite rim leaves no floor in, closed by the dark edge in edge/<key>.png (O3370); "
                                   "narrowGapsLeft: the holes within the rim's reach that are the plan's narrow gaps and stay as they lie",
           'reachPx': round(reach, 3), 'clearancePx': round(clearance, 3), 'narrowGapsLeft': left_holes, 'keys': record}
    with open(os.path.join(folder, 'gaps.json'), 'w') as f:
        json.dump(out, f, indent=1)
        f.write('\n')
    print(f'{os.path.basename(folder)}: {sum(r["holes"] for r in record.values())} holes closed in {len(record)} of {len(names)} keys, '
          f'{sum(r["px"] for r in record.values())} px, reach {reach:.2f} px; {left_holes} narrow gaps of the plan left as they lie (clearance {clearance:.2f} px)')


if __name__ == '__main__':
    raise SystemExit(__doc__)
