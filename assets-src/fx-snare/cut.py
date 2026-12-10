#!/usr/bin/env python3
"""Cuts the Iron Snares' trap out of the weapon's own icon picture (the planning's clean sheet of round 3, kept
bytes untouched under original/; the same file and the same box as the item icon `iron_snares` of
assets-src/items/recipe.json; the catalogue's picture WE4-3, game-plan/GAME-PLAN-catalogue.md l.23: "Toothed
iron traps left in the rider's wake.") into one piece, pieces/open.png, and writes pieces/index.json and
part.json. NO TAKE.

Run from the repository's root or from this folder: python3 assets-src/fx-snare/cut.py

What it does, and nothing else:
  1. reads the box of the icon from assets-src/items/recipe.json (id `iron_snares`) and holds the original's
     sha256 to the one written there: no box and no hash is typed here;
  2. keeps the one joined piece of paint in the box (alpha over SEEN, grown by the recipe's `join`, the largest
     piece): a neighbour's paint the box may catch is cleared;
  3. trims to the paint and MEASURES the trap on its own pixels: the middle of its solid paint (the point the
     painter lays on the rules' place of the snare) and the farthest solid paint from that middle (the circle
     the trap stands in); and the trap's own pale iron and dark iron, the middle colours of its pale and of its
     dark grey paint, in which the painter lays the strokes of a snap;
  4. writes part.json: the part's size is the trap's circle and a rim, said as the radius of the circle that
     springs a snare (`w_snares_trigger_radius_L`): the trap's iron stands inside the circle a foe springs it
     by, as the hatchet's, the glaive's and the falcon's solid paint stand inside the circle that hits.
No colour is repainted, no pixel is scaled and nothing is painted in or out.
"""
import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
ITEM = 'iron_snares'
PART = 'fx-snare'
FRAME = 'open'
SETTING = 'w_snares_trigger_radius_L'
SEEN = 8       # the items' own rule (assets-src/items/RECIPE.md, "The paint is every pixel whose alpha is over 8")
SOLID = 128    # an alpha that counts as the trap itself when it is measured
RIM = 0.04     # PICK, the hatchet's, the glaive's and the falcon's own: the farthest solid paint stands this share of the part's radius inside it
# pale iron: a grey (its channels within GREY of each other) lighter than PALE of 255; dark iron: a grey between
# DARK[0] and DARK[1] of 255, over the ink of the outline (looks, by eye on the icon)
GREY = 40
PALE = 150
DARK = (25, 80)


def cut(item_id, here, frame):
    """The one joined piece of an item's icon, trimmed; its measures. Shared with assets-src/fx-maw/cut.py."""
    recipe = json.loads((ROOT / 'assets-src/items/recipe.json').read_text())
    items = recipe if isinstance(recipe, list) else recipe['items']
    item = next(i for i in items if isinstance(i, dict) and i.get('id') == item_id)
    original = here / item['original']
    sha = hashlib.sha256(original.read_bytes()).hexdigest()
    if sha != item['sha256']:
        raise SystemExit(f'cut.py: {original.name} is not the file of the items\' recipe ({sha})')
    sheet = np.array(Image.open(original).convert('RGBA'))
    # an icon that is the whole picture has no box in the recipe: the whole picture is its box
    x, y, w, h = item['box'] if item['box'] else (0, 0, sheet.shape[1], sheet.shape[0])
    join = item['join'] if item['join'] else 0
    al = sheet[:, :, 3] > SEEN
    outside = 0
    if item['box']:
        outside = int(al[y - 1, x:x + w].sum() + al[y + h, x:x + w].sum() + al[y:y + h, x - 1].sum() + al[y:y + h, x + w].sum())
        if outside:
            raise SystemExit(f'cut.py: the box cuts the paint ({outside} px of paint just outside it)')
    px = sheet[y:y + h, x:x + w].copy()
    paint = px[:, :, 3] > SEEN
    grown = ndimage.binary_dilation(paint, iterations=join) if join else paint
    labels, n = ndimage.label(grown)
    if n == 0:
        raise SystemExit('cut.py: the box holds no paint')
    sizes = ndimage.sum(paint, labels, range(1, n + 1))
    keep = labels == (int(np.argmax(sizes)) + 1)
    cleared = int((paint & ~keep).sum())
    px[~keep] = 0
    ys, xs = np.nonzero(px[:, :, 3] > SEEN)
    x0, x1, y0, y1 = int(xs.min()), int(xs.max()) + 1, int(ys.min()), int(ys.max()) + 1
    out = px[y0:y1, x0:x1]
    on_edge = {
        'top': int((out[0, :, 3] > SEEN).sum()) if y0 + y == 0 else 0, 'left': int((out[:, 0, 3] > SEEN).sum()) if x0 + x == 0 else 0,
        'bottom': int((out[-1, :, 3] > SEEN).sum()) if y1 + y == sheet.shape[0] else 0, 'right': int((out[:, -1, 3] > SEEN).sum()) if x1 + x == sheet.shape[1] else 0,
    }
    (here / 'pieces').mkdir(exist_ok=True)
    file = f'pieces/{frame}.png'
    Image.fromarray(out, 'RGBA').save(here / file, optimize=True)
    head = {
        'original': item['original'], 'sha256': sha, 'item': item_id, 'box': item['box'], 'join': item['join'],
        'file': file, 'fileSha256': hashlib.sha256((here / file).read_bytes()).hexdigest(),
        'pieces': int(n), 'clearedPx': cleared, 'frame': [int(out.shape[1]), int(out.shape[0])],
        'paintJustOutsideTheBoxPx': outside, 'paintOnTheOriginalsEdgePx': on_edge,
    }
    return item, out, head


def iron(out, solid, over, under):
    """The middle colour of the solid grey paint whose light lies over `over` and at or under `under` of 255, and its count."""
    o = out.astype(int)
    lum = 0.2126 * o[:, :, 0] + 0.7152 * o[:, :, 1] + 0.0722 * o[:, :, 2]
    spread = o[:, :, :3].max(axis=2) - o[:, :, :3].min(axis=2)
    grey = solid & (lum > over) & (lum <= under) & (spread < GREY)
    if grey.sum() == 0:
        raise SystemExit(f'cut.py: no grey paint between {over} and {under}')
    return int(grey.sum()), '0x' + ''.join(f'{int(np.median(o[:, :, c][grey])):02x}' for c in range(3))


def pale_iron(out, solid):
    return iron(out, solid, PALE, 255)


def far_seen(out, mx, my):
    """The farthest paint of any strength (alpha over SEEN) from a middle, in px."""
    ys, xs = np.nonzero(out[:, :, 3] > SEEN)
    return round(float(np.hypot(xs + 0.5 - mx, ys + 0.5 - my).max()), 2)


def main():
    item, out, head = cut(ITEM, HERE, FRAME)
    solid = out[:, :, 3] >= SOLID
    sy, sx = np.nonzero(solid)
    mx, my = float(sx.mean() + 0.5), float(sy.mean() + 0.5)
    far = float(np.hypot(sx + 0.5 - mx, sy + 0.5 - my).max())
    part_px = round(far / (1 - RIM), 2)
    pale_px, pale = pale_iron(out, solid)
    dark_px, dark = iron(out, solid, *DARK)
    seen_far = far_seen(out, mx, my)
    if seen_far > part_px:
        raise SystemExit(f'cut.py: paint outside the part\'s circle ({seen_far} px of {part_px})')
    index = {
        'made': f'{PART}/cut.py; no take', **head,
        'solidAreaPx': int(solid.sum()),
        # the farthest paint of any strength from the middle: all of the frame's paint stands inside the part's circle
        'farthestPaintPx': seen_far,
        # the middle of the trap's solid paint in its frame: the point laid on the rules' place of the snare
        'middlePx': [round(mx, 1), round(my, 1)],
        # the farthest solid paint from that middle, and the part's radius (that and the rim)
        'farthestSolidPaintPx': round(far, 2), 'rim': RIM, 'partRadiusPx': part_px,
        # the trap's own pale iron: the middle colour of its pale grey paint
        'paleIronPx': pale_px, 'paleIron': pale, 'paleIronSays': f'solid paint lighter than {PALE} of 255 whose channels lie within {GREY} of each other',
        # the trap's own dark iron: the middle colour of its dark grey paint, over the ink of its outline
        'darkIronPx': dark_px, 'darkIron': dark, 'darkIronSays': f'solid paint over {DARK[0]} and at or under {DARK[1]} of 255 whose channels lie within {GREY} of each other',
    }
    (HERE / 'pieces/index.json').write_text(json.dumps(index, indent=1) + '\n')
    part = {
        'part': PART, 'pack': 'common',
        'size': {'px': part_px, 'setting': SETTING, 'closer': 'field_zoom_start'},
        'anchor': 'centre', 'alpha': 'asis',
        'frames': [{'name': FRAME, 'anchor': [round(mx, 1), round(my, 1)], 'file': head['file'], 'from': item['original']}],
    }
    (HERE / 'part.json').write_text(json.dumps(part, indent=2) + '\n')
    print(json.dumps(index))


if __name__ == '__main__':
    main()
