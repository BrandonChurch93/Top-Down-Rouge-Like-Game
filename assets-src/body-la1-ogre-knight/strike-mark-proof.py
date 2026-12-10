#!/usr/bin/env python3
"""THE OGRE-KNIGHT'S STRIKE AGAINST THE SHIELD SHOVE'S OWN SHAPE: one measure before any take (the lead's mail of
Dec 4, 2026, 11:41 AM MT, point 3: "(ii) one sheet: Shield Shove's own danger mark, the rules' shape at its place,
laid under windup-3 and strike-1 to -3 in both facings in the wide window at 300, with the share of the shield's
pixels that lie inside the mark at each key. If at strike-2 or -3 less than half of the shield is inside the mark,
one take of those two keys with the shield driven along his facing is ordered ...; if more, the strike stands.").

  python3 assets-src/body-la1-ogre-knight/strike-mark-proof.py
      (after the stills of the ice's sheets: out/work/bodies/icep/floors.json, land 1's painted floor)
      Two sheets, one a place of the floor (the palest, the darkest), each under the proof's limit of bytes.

THE RULES' SHAPE (src/sim/enemies/index.ts, cardShape: a cone is a sector from the body's place, no inner radius,
as long as the card's reach, about the bearing locked at the tell, half the card's angle to either side): its
reach and its angle are read from the card's own Strike field in src/data/enemy-cards.json by the card's heading
and the measure's unit; no number of the game is typed here. The body's place is its feet anchor (part.json,
`anchor`; src/world/bodies/regular.ts lays every key by it). The ground is seen from straight above: a length on
the floor is the same along and across the screen (the scene's own, as a ring of the marks' painter shows).

THE BEARING: the rules aim at the rider where he is (aim: a cone's bearing is from the body to the rider) and the
body looks to the side the rider is on, so the bearing lies within a quarter turn of the facing, up or down the
screen. The sheet lays the shape ALONG THE FACING (the rider level with the body), in both facings; the numbers
for the rider a named turn up and down the screen (TURNS, the measure's own) are printed beside.

THE SHIELD'S PIXELS: no part of a key is named in any file, so the shield of each of the four keys is marked BY
EYE (STATED) as a polygon on the key's own canvas (SHIELD below, read on the key at 200 percent with a grid), and
its pixels are the key's own painted pixels inside it. The key is scaled by this script to the plan's length at
the wide window (part.json's px for the plan's L; the window's px a L from the stills' floors.json): the sheet is
NOT a still of the game, and the shape is drawn by this script in a plain pale tone, not the marks' painter's
picture (a regular's Shield Shove lays no mark in its tell: the strike's shape comes with the strike).

A pixel of the shield is INSIDE where its middle lies in the sector. Every two cells set side by side differ
(differ.py); the sheet is written into proof/ with strike-mark-measures.json.
"""
import importlib.util, json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'body-common'))
import sheet as S

spec = importlib.util.spec_from_file_location('painted_proof', os.path.join(ROOT, 'assets-src', 'body-ice', 'painted-proof.py'))
P = importlib.util.module_from_spec(spec)
spec.loader.exec_module(P)

PROOF = os.path.join(HERE, 'proof')
STEM = "Dusk Knight - Ogre-Knight Shield Shove, the shield against the rules' cone at windup-3 and strike-1 to 3, both facings, on land 1's painted floor"
CARD = 'Shield Shove, Heavy Shieldbearer'
KEYS = ['windup-3', 'strike-1', 'strike-2', 'strike-3']
# The shield of each key, BY EYE, a polygon in px of the key's own canvas (STATED; the measure's own).
SHIELD = {
    'windup-3': [(517, 255), (632, 198), (648, 208), (718, 462), (712, 478), (628, 518), (612, 508)],
    'strike-1': [(627, 205), (728, 172), (742, 180), (788, 448), (784, 465), (712, 502), (700, 492), (626, 240)],
    'strike-2': [(770, 150), (805, 135), (872, 128), (884, 140), (916, 420), (912, 436), (848, 478), (808, 474), (770, 195)],
    'strike-3': [(820, 182), (850, 170), (908, 158), (918, 165), (928, 430), (924, 448), (856, 492), (822, 482)],
}
# The measure's own: the rider this many degrees up (-) or down (+) the screen from level, beside the level bearing.
TURNS = [-45, -20, 0, 20, 45]
# The sheet's own: the room about the body in px of the window, the zoom, the shape's tone (no colour of the game's).
ROOM, ZOOM, TONE = 12, 3, (236, 240, 244)
INSIDE, OUTSIDE = (255, 255, 255), (20, 20, 20)


def card_shape():
    cards = json.load(open(os.path.join(ROOT, 'src', 'data', 'enemy-cards.json')))['cards']
    card = [c for c in cards if c['heading'] == CARD]
    if len(card) != 1:
        sys.exit(f'STOPPED: the data holds {len(card)} cards "{CARD}"')
    ms = card[0]['fields']['Strike']['measures']
    reach = [m['value'] for m in ms if m['unit'] == 'L']
    angle = [m['value'] for m in ms if m['unit'] == 'degree']
    if len(reach) != 1 or len(angle) != 1:
        sys.exit(f"STOPPED: the card's Strike names {len(reach)} lengths and {len(angle)} angles, one of each is read")
    return reach[0], angle[0], card[0]['fields']['Strike']['raw'], card[0]['file']


def in_sector(dx, dy, reach, half, bearing):
    """Whether the points (dx, dy), in L from the body's place, lie in the sector about `bearing` (radians)."""
    r = np.hypot(dx, dy)
    a = np.arctan2(dy, dx) - bearing
    a = (a + np.pi) % (2 * np.pi) - np.pi
    return (r <= reach) & (np.abs(a) <= half)


def main():
    part = json.load(open(os.path.join(HERE, 'part.json')))
    floors = json.load(open(os.path.join(ROOT, 'out', 'work', 'bodies', 'icep', 'floors.json')))['wide']
    px_l = floors['palest']['pxPerL']
    reach, angle, raw, file = card_shape()
    half = math.radians(angle) / 2
    k = part['size']['L'] * px_l / part['size']['px']          # the key's canvas to the window
    ax, ay = part['anchor']
    keys, masks = {}, {}
    for name in KEYS:
        im = Image.open(os.path.join(HERE, 'keys', f'{name}.png')).convert('RGBA')
        poly = Image.new('L', im.size, 0)
        ImageDraw.Draw(poly).polygon(SHIELD[name], fill=255)
        mask = Image.fromarray(np.where((np.asarray(poly) > 0) & (np.asarray(im)[..., 3] > 127), 255, 0).astype(np.uint8))
        size = (round(im.width * k), round(im.height * k))
        keys[name] = im.resize(size, Image.LANCZOS)
        masks[name] = np.asarray(mask.resize(size, Image.LANCZOS)) > 127
    # the cell: the room of the widest key and of the shape, the body's place on a whole pixel
    left = max(ax * k - np.argwhere(np.asarray(keys[n])[..., 3] > 0)[:, 1].min() for n in KEYS)
    right = max(max(np.argwhere(np.asarray(keys[n])[..., 3] > 0)[:, 1].max() - ax * k for n in KEYS), reach * px_l)
    up = max(ay * k - np.argwhere(np.asarray(keys[n])[..., 3] > 0)[:, 0].min() for n in KEYS)
    down = reach * px_l * math.sin(half)
    cw, ch = math.ceil(left + right) + 2 * ROOM, math.ceil(up + down) + 2 * ROOM
    measures = {'tree': S.tree(), 'card': CARD, 'reach_L': reach, 'angle_deg': angle, 'pxPerL': px_l, 'bodyPx': part['size']['L'] * px_l, 'keyScale': k, 'shieldByEye': SHIELD, 'turns': TURNS, 'floors': {}}
    rows, cells_all = [], []
    for floor in P.FLOORS:
        ground = Image.open(os.path.join(ROOT, floors[floor]['file'])).convert('RGB')
        if ground.width < cw or ground.height < ch:
            sys.exit(f'STOPPED: the floor {floors[floor]["file"]} is {ground.size}, the cell {cw}x{ch}')
        g0 = ((ground.width - cw) // 2, (ground.height - ch) // 2)
        measures['floors'][floor] = {}
        for facing in (1, -1):
            px0 = (ROOM + math.ceil(left)) if facing == 1 else cw - (ROOM + math.ceil(left))
            py0 = ROOM + math.ceil(up)
            pics, maps = [], []
            for name in KEYS:
                key, mask = keys[name], masks[name]
                if facing == -1:
                    key, mask = key.transpose(Image.FLIP_LEFT_RIGHT), mask[:, ::-1]
                kax = ax * k if facing == 1 else key.width - ax * k
                ox, oy = round(px0 - kax), round(py0 - ay * k)
                # the shield's pixels of the cell, and each one's middle in L from the body's place
                ys, xs = np.nonzero(mask)
                dx, dy = (xs + ox + 0.5 - px0) / px_l, (ys + oy + 0.5 - py0) / px_l
                shares = {}
                for t in TURNS:
                    bearing = math.radians(t) if facing == 1 else math.pi - math.radians(t)
                    shares[t] = float(in_sector(dx, dy, reach, half, bearing).mean())
                level = in_sector(dx, dy, reach, half, 0.0 if facing == 1 else math.pi)
                # beside the share: how far along the facing the shield lies, its height over the floor left out
                along = dx * facing
                ahead = float(((along >= 0) & (along <= reach)).mean())
                far, near, low = float(along.max()), float(along.min()), float(-dy.max())
                # the picture: the floor, the shape under the body, the body
                cell = ground.crop((g0[0], g0[1], g0[0] + cw, g0[1] + ch)).convert('RGBA')
                yy, xx = np.mgrid[0:ch, 0:cw]
                shape = in_sector((xx + 0.5 - px0) / px_l, (yy + 0.5 - py0) / px_l, reach, half, 0.0 if facing == 1 else math.pi)
                veil = np.zeros((ch, cw, 4), dtype=np.uint8)
                veil[shape] = (*TONE, 150)
                edge = shape & ~(np.roll(shape, 1, 0) & np.roll(shape, -1, 0) & np.roll(shape, 1, 1) & np.roll(shape, -1, 1))
                veil[edge] = (*TONE, 255)
                cell.alpha_composite(Image.fromarray(veil))
                cell.alpha_composite(key, (ox, oy))
                # the measure's map: the same cell with the shield's pixels flat, inside pale and outside dark
                plan = cell.copy()
                flat = np.asarray(plan).copy()
                flat[ys[level] + oy, xs[level] + ox] = (*INSIDE, 255)
                flat[ys[~level] + oy, xs[~level] + ox] = (*OUTSIDE, 255)
                plan = Image.fromarray(flat)
                measures['floors'][floor].setdefault('right' if facing == 1 else 'left', {})[name] = {'shieldPx': int(mask.sum()), 'insidePx': int(level.sum()), 'share': shares[0], 'shareAlongTheFacingAlone': ahead, 'farEdge_L': far, 'nearEdge_L': near, 'lowestOverTheFeet_L': low, 'byTurn': {str(t): shares[t] for t in TURNS}}
                says = f"{name}: {level.sum()} of {mask.sum()} px of the shield inside, {100 * shares[0]:.1f} in 100"
                pics.append((f'{floor} {facing} {name} picture', P.under([P.big(cell.convert('RGB'), ZOOM), P.label(says, width=cw * ZOOM)], gap=2)))
                maps.append((f'{floor} {facing} {name} map', P.under([P.big(plan.convert('RGB'), ZOOM), P.label(f"{name}: the shield's pixels, inside pale, outside dark", width=cw * ZOOM)], gap=2)))
            way = 'LOOKS RIGHT, the key as painted (facing 1, unmirrored)' if facing == 1 else 'LOOKS LEFT, the key mirrored (facing -1)'
            rows.append(P.under([P.label(f"WIDE at {ZOOM}00 percent, nearest pixel, the {floor} place of land 1's painted floor: {way}; the rules' cone along the facing", colour=S.WORDS), P.beside([c for _, c in pics] + [c for _, c in maps])], gap=4))
            cells_all += pics + maps
    for i, (a, im_a) in enumerate(cells_all):
        for b, im_b in cells_all[i + 1:]:
            if im_a.size == im_b.size and np.array_equal(np.asarray(im_a), np.asarray(im_b)):
                sys.exit(f'STOPPED, no sheet: two cells are one picture: {a} and {b}')
    pairs = len(cells_all) * (len(cells_all) - 1) // 2
    m = measures['floors'][P.FLOORS[0]]
    said = lambda side: '; '.join(f"{n} {100 * m[side][n]['share']:.1f}" for n in KEYS)
    turned = lambda n: ', '.join(f"{t:+d} deg {100 * m['right'][n]['byTurn'][str(t)]:.1f}" for t in TURNS)
    edges = lambda side: '; '.join(f"{n} {m[side][n]['nearEdge_L']:.2f} to {m[side][n]['farEdge_L']:.2f} L, {100 * m[side][n]['shareAlongTheFacingAlone']:.1f} in 100, lowest {m[side][n]['lowestOverTheFeet_L']:.2f} L over the feet" for n in KEYS)
    least = min(m[s][n]['share'] for s in ('right', 'left') for n in ('strike-2', 'strike-3'))
    measures['verdict'] = 'less than half at strike-2 or strike-3' if least < 0.5 else 'half or more at strike-2 and strike-3'
    measures['pairs'] = pairs
    lines = [
        "WHAT IT IS: a MEASURE before any take (the lead's mail of Dec 4, 2026, 11:41 AM MT, point 3), NOT a still of the game: the four keys as cut (assets-src/body-la1-ogre-knight/keys), scaled by the script to the plan's length "
        f"({part['size']['L']} L = {part['size']['L'] * px_l:.1f} px at the wide window's {px_l} px a L), on a cut of land 1's painted floor as the game draws it, with the rules' shape under the body. Left four cells of a row: the picture. Right four: the same cell with the shield's pixels painted flat, pale where inside the shape and dark where outside.",
        f"THE RULES' SHAPE (BUILT in the rules, drawn here by the script in a plain pale tone; a regular's Shield Shove lays no mark in its tell): a sector from the body's place, the feet anchor, {reach} L long and {angle} degrees wide about the bearing locked at the tell (src/sim/enemies/index.ts, cardShape; the card \"{CARD}\", its Strike field in src/data/enemy-cards.json from {file}: \"{raw.split('. ')[0]}.\"). The bearing drawn: along the facing, the rider level with the body.",
        "WHICH FACING IS THE UNMIRRORED ONE, from the code: src/world/bodies/regular.ts lays every key with the width `p.wL * scale * item.facing`: facing 1 lays the key as painted, facing -1 mirrors it about the feet anchor. His keys are painted LOOKING RIGHT (shield hand to the right of the picture), so the unmirrored facing is the one that looks right.",
        "THE SHIELD'S PIXELS: marked BY EYE (STATED) as a polygon on each key's canvas (the script's SHIELD); the key's painted pixels inside it, scaled with the key. A pixel is inside where its middle lies in the sector.",
        f"MEASURED, the share of the shield's pixels inside the shape, in 100, bearing along the facing: looks right: {said('right')}; looks left: {said('left')}. THE LEAD'S LINE (half at strike-2 and strike-3): {measures['verdict'].upper()}.",
        f"MEASURED beside it, the rider turned up (-) or down (+) the screen from level, looks right: strike-2: {turned('strike-2')}; strike-3: {turned('strike-3')}.",
        f"MEASURED beside it, ALONG THE FACING ALONE (the shield's height over the floor left out; the shape is {reach} L long): the shield lies from its near edge to its far edge ahead of the feet anchor, and the share of its pixels no farther ahead than the shape is long; looks right: {edges('right')}.",
        "WHAT THE NUMBERS SAY (STATED): the body stands upright on the screen and the shape lies on the floor about the feet. The shield is carried at chest height, so with the rider level most of it is drawn over the floor above the cone, though at strike-2 and strike-3 it is driven along the facing as far as the cone is long.",
        f"MEASURED before the sheet was written: {pairs} pairs of cells each differ pixel for pixel.",
        "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.",
    ]
    os.makedirs(PROOF, exist_ok=True)
    for f in os.listdir(PROOF):
        if f.startswith(STEM):
            os.remove(os.path.join(PROOF, f))
    # one sheet a floor (two rows each: looks right, looks left): a file stays under the proof's limit
    names = []
    for i, floor in enumerate(P.FLOORS):
        sheet = S.legend(P.under(rows[2 * i:2 * i + 2], gap=P.GAP // 2), f"THE OGRE-KNIGHT'S SHIELD AGAINST THE SHIELD SHOVE'S OWN SHAPE, windup-3 and strike-1 to -3, both facings: wide at 300 percent, the {floor} place of land 1's painted floor (part {i + 1} of {len(P.FLOORS)})", lines)
        name = f'{STEM}, part {i + 1} of {len(P.FLOORS)}, the {floor} place, wide at {ZOOM}00 percent - {sheet.width}x{sheet.height}.jpg'
        names.append((name, S.write(sheet, os.path.join(PROOF, name))))
    for side in ('right', 'left'):
        print(f"MEASURED looks {side}: " + '; '.join(f"{n} {m[side][n]['insidePx']} of {m[side][n]['shieldPx']} px, {100 * m[side][n]['share']:.1f}" for n in KEYS))
    print(f"MEASURED along the facing alone, looks right: {edges('right')}")
    for n in KEYS:
        print(f'MEASURED by turn, looks right, {n}: {turned(n)}')
    print(f'MEASURED {pairs} pairs differ')
    for name, size in names:
        print(f'{name}  {size} bytes')
    json.dump(measures, open(os.path.join(PROOF, 'strike-mark-measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
