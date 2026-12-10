"""An elite's approved picture, its rim form, by the body's id.

The plan's catalogue names it (game-plan/GAME-PLAN-catalogue.md, the column `Further pictures in the same entry`:
`Tougher: EN7-3; rim form: EN11-1`); `npm run data` carries the column into src/data/catalogue.json, and this file
reads it there by the body's id (the lead's word of Dec 5, 2026, 5:32 AM MT: from the elite Crossbowman on, the
sheet script reads the rim form's name from src/data/catalogue.json by the body's id). No name of a picture is typed.

THE ONE LAYOUT FACT TYPED HERE (TILES): an approved sheet of rim forms holds four figures, one a quarter, and the
number after the dash counts them left to right, top to bottom (SEEN on EN11 and EN27: 1 upper left, 2 upper
right, 3 lower left, 4 lower right).
"""
import json, os, re, sys
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
COLUMN = 'Further pictures in the same entry'
TILES = {1: (0.0, 0.0, 0.5, 0.5), 2: (0.5, 0.0, 1.0, 0.5), 3: (0.0, 0.5, 0.5, 1.0), 4: (0.5, 0.5, 1.0, 1.0)}
WHERE = {1: 'upper left', 2: 'upper right', 3: 'lower left', 4: 'lower right'}


def _find(node, body_id):
    if isinstance(node, dict):
        if body_id in node and isinstance(node[body_id], dict) and COLUMN in node[body_id]:
            return node[body_id]
        for v in node.values():
            got = _find(v, body_id)
            if got:
                return got
    elif isinstance(node, list):
        for v in node:
            got = _find(v, body_id)
            if got:
                return got
    return None


def id_of(part):
    """The body's id of a part's folder, from the painted bodies' own table (src/world/bodies/index.ts, PAINTED)."""
    rows = re.findall(r"\{ id: '([^']+)', pack: '[^']+', part: '" + re.escape(part) + "'", open(os.path.join(ROOT, 'src/world/bodies/index.ts')).read())
    if len(set(rows)) != 1:
        sys.exit(f'STOPPED: src/world/bodies/index.ts names {len(set(rows))} bodies for the part {part}')
    return rows[0]


def name_of(body_id):
    """(`EN11-2`, the sheet's code `EN11`, the figure's number 2) of a body, from the catalogue's own words."""
    row = _find(json.load(open(os.path.join(ROOT, 'src/data/catalogue.json'))), body_id)
    if not row:
        sys.exit(f'STOPPED: src/data/catalogue.json holds no row {body_id} with the column `{COLUMN}`')
    m = re.search(r'rim form: ((EN\d+)-(\d+))\b', row[COLUMN]['raw'])
    if not m:
        sys.exit(f'STOPPED: the catalogue names no rim form for {body_id}: "{row[COLUMN]["raw"]}"')
    return m.group(1), m.group(2), int(m.group(3))


def figure(path, body_id):
    """The body's figure of its approved sheet of rim forms: the largest painted piece of its quarter, trimmed to
    its paint. Stops where the file handed is not the sheet the catalogue names."""
    name, sheet, n = name_of(body_id)
    if not re.search(rf'\b{sheet}\b', os.path.basename(path)) and not re.search(rf'{sheet}(\D|$)', os.path.basename(path)):
        sys.exit(f'STOPPED: the catalogue names {name} for {body_id}; the file handed is {os.path.basename(path)}')
    im = Image.open(path).convert('RGBA')
    l, t, r, b = TILES[n]
    tile = np.array(im.crop((int(l * im.width), int(t * im.height), int(r * im.width), int(b * im.height))))
    lab, count = ndimage.label(tile[..., 3] > 0)
    if count == 0:
        sys.exit(f'STOPPED: the {WHERE[n]} quarter of {os.path.basename(path)} holds no paint')
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, count + 1))
    tile[lab != int(np.argmax(sizes)) + 1, 3] = 0
    ys, xs = np.where(tile[..., 3] > 0)
    return Image.fromarray(tile, 'RGBA').crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)), name, WHERE[n]


if __name__ == '__main__':
    for body in sys.argv[1:]:
        body = id_of(body) if body.startswith('body-') else body
        print(body, *name_of(body))
