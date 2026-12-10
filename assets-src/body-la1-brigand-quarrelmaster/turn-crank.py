#!/usr/bin/env python3
"""The crank's turn: the level layer (layers/bow.png) in four pictures, the handle turned about its shaft.

Run after cut-layers.py: python3 assets-src/body-la1-brigand-quarrelmaster/turn-crank.py

layers.json, `crank` (and `dreadCrank`, the stronger form's level layer, layers/dreadbow.png), says what is read:
the grip's outline with the collar the arm enters, the arm's outline, their `joint`, the knuckle where the arm meets
the shaft, the radius of the knuckle's disc, a second point of the shaft's line, and how wide the handle shows
across that line in each picture (1: as painted). The handle is painted IN the level layer, so level_places() parts
it there into disc, grip and arm, each pixel in one piece, and lays the pieces back: the arm squashed ACROSS the
shaft's line about the knuckle (along the line nothing moves, so the arm stays on its shaft); the grip, which lies
along the shaft and so keeps its thickness, moved unscaled across the line by as much as the arm's end moves and,
while the arm is past the line, mirrored in it with the disc; the shaft and all else as painted. Nothing is painted
in and no colour is changed but by the resampling of the moved pieces. The first picture is layers/bow.png itself,
byte for byte, and the pieces laid back unmoved must give it again or the script stops.

  layers/bow-2.png, bow-3.png, bow-4.png   the level layer with the handle at the other three places of its turn
  layers/index.json, `crank`, `dreadCrank` the files, and how many pixels of each differ from the layer as painted

THE LAYERS OF A STEEP AIM DOWN (layers.json, `crankDown` and `dreadCrankDown`, where the file holds them): the down
layers were lifted off their sheets without a handle (the plain form's) or with its shaft's end alone (the stronger
form's), but each sheet's WHOLE AIMING MAN, the figure the layer was lifted off, holds the handle painted at that
aim. turn_down() lifts THAT handle's own pixels by the outlines of layers.json off the whole man as cut-layers.py
lays him on the canvas, moves them by `shift` so the handle meets the layer, and lays the four places of the turn
as above: the arm squashed across the shaft's line about the knuckle, the grip (with its `cap`, the collar the arm
enters, where the outline of the grip does not hold it) moved unscaled by what the arm's end (`joint`) moves.
WHILE THE ARM IS ON THE FAR SIDE of the shaft's line the grip and the knuckle's disc are MIRRORED in that line: the
grip is painted leaning away from the shaft's line toward the eye, so past the line it leans away the other way
(moved unmirrored it lay across the knuckle at the third place, the fault of the look sheet of Dec 7, 2026), its
collar meets the arm from the side the arm now comes from, and the stump of the arm the disc holds points where the
arm goes. A `shaft` is laid as painted. `under`: the handle lies under the layer's own paint (its shaft runs behind
the shoulder cloth); else over it (on the layer's own shaft end). Nothing is painted in and no colour is changed
but by the resampling of the arm, the grip and the disc.

  layers/bow-down-1.png .. -4.png, dreadbow-down-1.png .. -4.png   the down layers with the handle at its four places
  layers/index.json, `crankDown`, `dreadCrankDown`                 the files, and how many pixels of each differ
                                                                   from the layer as cut-layers.py lifted it
"""
import importlib.util, json, math, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))


def main():
    # the plain form's level layer, and his stronger form's (layers.json, `dreadCrank`, layers/dreadbow.png)
    for key, layer in (('crank', 'bow'), ('dreadCrank', 'dreadbow')):
        turn(key, layer)
    # the layers of a steep aim down, where layers.json names their handle
    for key, layer, of in (('crankDown', 'bow-down', 'bowDown'), ('dreadCrankDown', 'dreadbow-down', 'dreadBowDown')):
        turn_down(key, layer, of)


def whole_man(of):
    """The whole aiming man of a down sheet on the keys' canvas, laid where cut-layers.py matched the layer over him."""
    spec = importlib.util.spec_from_file_location('cut_layers', os.path.join(HERE, 'cut-layers.py'))
    cl = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(cl)
    more = json.load(open(os.path.join(HERE, 'layers.json')))[of]
    index = json.load(open(os.path.join(HERE, 'layers', 'index.json')))
    row, cv = index[of], index['canvas']
    found = cl.islands(os.path.join(HERE, 'original', more['sheet']), len(more['figures']))
    man = cl.scaled(found[more['figures'].index('whole')][2], row['factor'])
    mx, my = row['matchAtInWholeMan']
    canvas = Image.new('RGBA', (cv['width'], cv['height']), (0, 0, 0, 0))
    canvas.paste(man, (round(row['box'][0] - mx * row['factor']), round(row['box'][1] - my * row['factor'])))
    return canvas


def turn_down(key, layer, of):
    spec = json.load(open(os.path.join(HERE, 'layers.json'))).get(key)
    if spec is None:
        return
    index_path = os.path.join(HERE, 'layers', 'index.json')
    index = json.load(open(index_path))
    src = whole_man(of)
    lifted_off = Image.open(os.path.join(HERE, 'layers', layer + '.png')).convert('RGBA')

    def lifted(outlines):
        mask = Image.new('L', src.size, 0)
        for outline in outlines:
            ImageDraw.Draw(mask).polygon([tuple(p) for p in outline], fill=255)
        piece = Image.new('RGBA', src.size, (0, 0, 0, 0))
        piece.paste(src, (0, 0), mask)
        return piece

    k = np.array(spec['knuckle'], float)
    u = np.array(spec['shaftTo'], float) - k
    u /= np.hypot(*u)
    n = np.array([-u[1], u[0]])
    r = spec['discRadius']
    disc = lifted([[(k[0] + r * math.cos(t * math.pi / 8), k[1] + r * math.sin(t * math.pi / 8)) for t in range(16)]])
    arm, grip = lifted([spec['arm']]), lifted([spec['grip']] + ([spec['cap']] if 'cap' in spec else []))
    shaft = lifted([spec['shaft']]) if 'shaft' in spec else None
    sx, sy = spec['shift']
    if spec['across'][0] != 1:
        raise SystemExit('the first picture of the turn is the handle as painted: across 1')
    base = np.array(lifted_off).astype(int)
    made = {}
    # the joint's distance from the shaft's line, and the mirror in that line (its own inverse)
    d = float((np.array(spec['joint'], float) - k) @ n)
    m = np.outer(u, u) - np.outer(n, n)

    def mirrored(piece, by):
        """A piece mirrored in the shaft's line and then moved by `by`: a pixel q shows the piece's pixel k + M (q - by - k)."""
        mo = k - m @ (k + by)
        return piece.transform(src.size, Image.AFFINE, (m[0, 0], m[0, 1], mo[0], m[1, 0], m[1, 1], mo[1]), resample=Image.BICUBIC)

    for i, c in enumerate(spec['across'], start=1):
        a = np.outer(u, u) + np.outer(n, n) / c
        off = k - a @ k
        turned = arm.transform(src.size, Image.AFFINE, (a[0, 0], a[0, 1], off[0], a[1, 0], a[1, 1], off[1]), resample=Image.BICUBIC)
        if c > 0:
            # the grip keeps its side: moved across the line by what the arm's end moves
            move = (c - 1) * d * n
            moved = grip.transform(src.size, Image.AFFINE, (1, 0, -move[0], 0, 1, -move[1]), resample=Image.BICUBIC)
            held = disc
        else:
            # past the line: the mirror puts the joint at -d of the line, the arm's end stands at c d
            moved = mirrored(grip, (c + 1) * d * n)
            held = mirrored(disc, np.zeros(2))
        handle = Image.alpha_composite(Image.alpha_composite(turned, moved), held)
        if shaft is not None:
            handle = Image.alpha_composite(handle, shaft)
        handle = handle.transform(src.size, Image.AFFINE, (1, 0, -sx, 0, 1, -sy), resample=Image.NEAREST)
        out = Image.alpha_composite(handle, lifted_off) if spec['under'] else Image.alpha_composite(lifted_off, handle)
        px = np.array(out)
        px[px[..., 3] == 0] = 0
        Image.fromarray(px, 'RGBA').save(os.path.join(HERE, 'layers', f'{layer}-{i}.png'), optimize=True)
        differs = int((np.abs(px.astype(int) - base).max(axis=2) > 0).sum())
        if differs == 0:
            raise SystemExit(f'{layer}-{i}: no pixel differs from the layer as it was lifted')
        made[f'{layer}-{i}'] = {'file': f'layers/{layer}-{i}.png', 'across': c, 'differs': differs}
    index[key] = {'from': json.load(open(os.path.join(HERE, 'layers.json')))[of]['sheet'], 'shaftDeg': round(float(np.degrees(np.arctan2(u[1], u[0]))), 1), 'frames': made, 'turn': spec['turn']}
    json.dump(index, open(index_path, 'w'), indent=1)
    print(json.dumps(index[key]))


def level_places(spec, bow):
    """The places of the turn of a LEVEL layer's handle, which is painted in the layer itself: (number, across, pixels).

    The outlines of `spec` part the handle into the knuckle's disc, the grip (with the collar the arm enters) and
    the arm, each pixel in ONE piece (the disc first, then the grip, then the arm), so that the pieces laid back as
    they were lifted give the layer again, pixel for pixel. The grip's border with the arm lies along the shaft's
    own direction through `joint`: the squash of the arm and the move of the grip keep such a line whole, so the
    two pieces meet again along it in every place. The disc and the shaft stay as painted; the arm is squashed
    across the shaft's line about the knuckle; the grip is moved by what the arm's end moves and, while the arm is
    past the line, mirrored in it with the disc, as turn_down() does.

    A moved piece is read from the WHOLE layer and then cut by its outline moved the same way (nearest pixel), not
    cut first and then moved: a piece cut first gets a soft rim from the resampling, and two soft rims that meet
    leave a half-clear seam in the middle of the handle."""
    size = bow.size
    k = np.array(spec['knuckle'], float)
    u = np.array(spec['shaftTo'], float) - k
    u /= np.hypot(*u)
    n = np.array([-u[1], u[0]])
    r = spec['discRadius']

    def mask_of(outline):
        mask = Image.new('L', size, 0)
        ImageDraw.Draw(mask).polygon([tuple(p) for p in outline], fill=255)
        return np.array(mask) > 0

    in_disc = mask_of([(k[0] + r * math.cos(t * math.pi / 8), k[1] + r * math.sin(t * math.pi / 8)) for t in range(16)])
    in_grip = mask_of(spec['grip']) & ~in_disc
    in_arm = mask_of(spec['arm']) & ~in_disc & ~in_grip
    # the arm reaches one pixel under the grip and under the disc, so that a rounding of the moved outlines opens no crack
    wide = np.array(Image.fromarray((in_arm * 255).astype(np.uint8), 'L').filter(ImageFilter.MaxFilter(3))) > 0
    arm_under = in_arm | (wide & (in_grip | in_disc))
    painted = np.array(bow)
    painted[painted[..., 3] == 0] = 0
    whole = Image.fromarray(painted, 'RGBA')

    def piece(mask):
        px = painted.copy()
        px[~mask] = 0
        return Image.fromarray(px, 'RGBA')

    def moved(mask, coeffs):
        """The layer read through the affine `coeffs` (a pixel of the picture shows the layer's pixel coeffs gives), cut by `mask` read the same way."""
        px = np.array(whole.transform(size, Image.AFFINE, coeffs, resample=Image.BICUBIC))
        cut = np.array(Image.fromarray((mask * 255).astype(np.uint8), 'L').transform(size, Image.AFFINE, coeffs, resample=Image.NEAREST)) > 0
        px[~cut] = 0
        return Image.fromarray(px, 'RGBA')

    bare = piece(~(in_grip | in_arm | in_disc))
    with_disc = piece(~(in_grip | in_arm))
    over = Image.alpha_composite

    if spec['across'][0] != 1:
        raise SystemExit('the first picture of the turn is the layer as painted: across 1')
    # the joint's distance from the shaft's line, and the mirror in that line (its own inverse)
    d = float((np.array(spec['joint'], float) - k) @ n)
    m = np.outer(u, u) - np.outer(n, n)

    def mirror(by):
        """Mirrored in the shaft's line and then moved by `by`: a pixel q shows the layer's pixel k + M (q - by - k)."""
        mo = k - m @ (k + by)
        return (m[0, 0], m[0, 1], mo[0], m[1, 0], m[1, 1], mo[1])

    for i, c in enumerate(spec['across'], start=1):
        if c == 1:
            out = over(over(over(bare, piece(in_arm)), piece(in_grip)), piece(in_disc))
        else:
            # a pixel q of the picture shows the arm's pixel p = k + A (q - k), A = u u' + n n' / c
            a = np.outer(u, u) + np.outer(n, n) / c
            off = k - a @ k
            turned = moved(arm_under, (a[0, 0], a[0, 1], off[0], a[1, 0], a[1, 1], off[1]))
            if c > 0:
                # the grip keeps its side: moved across the line by what the arm's end moves; the disc as painted over the arm's end
                move = (c - 1) * d * n
                out = over(over(over(bare, turned), moved(in_grip, (1, 0, -move[0], 0, 1, -move[1]))), piece(in_disc))
            else:
                # past the line: the mirror puts the joint at -d of the line, the arm's end stands at c d; the
                # mirrored disc lies over the disc as painted
                out = over(over(over(with_disc, turned), moved(in_grip, mirror((c + 1) * d * n))), moved(in_disc, mirror(np.zeros(2))))
        px = np.array(out)
        px[px[..., 3] == 0] = 0
        yield i, c, px
    level_places.shaft_deg = round(float(np.degrees(np.arctan2(u[1], u[0]))), 1)
    level_places.handle = int((painted[..., 3] > 0)[in_grip | in_arm | in_disc].sum())


def turn(key, layer):
    spec = json.load(open(os.path.join(HERE, 'layers.json'))).get(key)
    if spec is None:
        return
    index_path = os.path.join(HERE, 'layers', 'index.json')
    index = json.load(open(index_path))
    bow = Image.open(os.path.join(HERE, 'layers', layer + '.png')).convert('RGBA')
    painted = np.array(bow).astype(int)
    made = {}
    for i, c, px in level_places(spec, bow):
        # what the eye can tell: a pixel's solidness, or its colour where either picture is painted
        differs = int(((px[..., 3] != painted[..., 3]) | (((px[..., 3] > 0) | (painted[..., 3] > 0)) & (np.abs(px[..., :3].astype(int) - painted[..., :3]).max(axis=2) > 0))).sum())
        if i == 1:
            # the first place is the file of the layer itself: the pieces laid back as they were lifted must give it again
            if differs != 0:
                raise SystemExit(f'{layer}: the handle laid back as painted differs from the layer in {differs} pixels')
            made[layer + '-1'] = {'file': f'layers/{layer}.png', 'across': c, 'differs': 0}
            continue
        Image.fromarray(px, 'RGBA').save(os.path.join(HERE, 'layers', f'{layer}-{i}.png'), optimize=True)
        if differs == 0:
            raise SystemExit(f'{layer}-{i}: no pixel differs from the layer as painted')
        made[f'{layer}-{i}'] = {'file': f'layers/{layer}-{i}.png', 'across': c, 'differs': differs}
    index[key] = {'handlePixels': level_places.handle, 'shaftDeg': level_places.shaft_deg, 'frames': made, 'turn': spec['turn']}
    json.dump(index, open(index_path, 'w'), indent=1)
    print(json.dumps(index[key]))


if __name__ == '__main__':
    main()
