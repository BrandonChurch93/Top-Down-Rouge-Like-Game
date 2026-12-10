#!/usr/bin/env python3
"""Makes the sheets passed in to the picture tool for Castellan Vane's takes (passed-in/<row>.png and .json).

  python3 assets-src/body-la1-castellan-vane/rows.py        from the repo's root

The approved picture (references/approved/, read as the blob of HEAD, never checked out) holds three figures left to
right: Phase I, Phase II, Phase III. A row is ONE of them, its own pixels made smaller by one factor, several times
in one horizontal row on a transparent sheet of the size the tool returns. A take then redraws the sheet with figure 1
as it stands (the YARDSTICK, no key) and the others in new poses `at exactly the scale of figure 1`, the way that
held the Fox Plunder-Rider's body, look and size (assets-src/body-la1-fox-plunder-rider/RECIPE.md).

The rows (ROWS): `five` a row of five equal places for upright poses; `four` a narrow place for the yardstick and
three wide places for poses with the halberd held out. The factor of a row is the largest at which its widest asked
pose (WIDEST, a share of the approved Phase I figure's whole height, by eye from the approved picture: the halberd is
nearly as long as the figure is tall) still fits its place with the margin.

Writes for each row what cut-keys.py reads, so that it types nothing: the figure's box in the approved picture, the
factor, and each figure's box on the sheet.
"""
import io, json, os, subprocess
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
APPROVED = 'references/approved/Dusk Knight - Approved - EN6 - Borderland Keep lord Castellan Vane three phases - 1672x941.png'
SHEET = (2172, 724)         # the size the tool returns for a sheet of this shape (every kept take of the Fox)
ALPHA_MIN = 40
GROUND = 0.92               # the ground line's share of the sheet's height
ROOM = 0.90                 # a pose may fill this share of its place
TOP = 0.03                  # the clear share over the tallest figure
FIRST = 0.80                # the yardstick fills this share of its own narrower place (a row of four)
# row: (figure of the approved picture from 0, places, the widest asked pose as a share of Phase I's whole height)
ROWS = {
    'p1-five': (0, 5, 0.62),
    'p1-four': (0, 4, 1.05),
    'p2-five': (1, 5, 0.75),
    'p2-four': (1, 4, 1.05),
    'p3-five': (2, 5, 0.62),
    'p3-four': (2, 4, 0.90),
}


def approved():
    raw = subprocess.run(['git', 'cat-file', 'blob', 'HEAD:' + APPROVED], cwd=ROOT, capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(raw)).convert('RGBA')


def figures(im):
    a = np.asarray(im)[..., 3] > ALPHA_MIN
    cols, out, start = a.any(0), [], None
    for x, v in enumerate(list(cols) + [False]):
        if v and start is None:
            start = x
        if not v and start is not None:
            if x - start > 20:
                rows = np.where(a[:, start:x].any(1))[0]
                out.append((start, int(rows[0]), x, int(rows[-1]) + 1))
            start = None
    return out


def main():
    im = approved()
    figs = figures(im)
    if len(figs) != 3:
        raise SystemExit(f'rows: the approved picture holds {len(figs)} figures, not three')
    tall = figs[0][3] - figs[0][1]                       # Phase I's whole height, halberd's tip to boots
    os.makedirs(os.path.join(HERE, 'passed-in'), exist_ok=True)
    for name, (which, places, widest) in ROWS.items():
        box = figs[which]
        w, h = box[2] - box[0], box[3] - box[1]
        if places == 5:
            cells = [SHEET[0] / 5] * 5
            f = min(ROOM * cells[0] / max(w, widest * tall), (GROUND - TOP) * SHEET[1] / h)
        else:
            # the yardstick's place is as wide as it needs; the three others share the rest
            f = SHEET[0] / (3 * widest * tall / ROOM + w / FIRST)
            f = min(f, (GROUND - TOP) * SHEET[1] / h)
            first = w * f / FIRST
            cells = [first] + [(SHEET[0] - first) / 3] * 3
        fig = im.crop(box).resize((round(w * f), round(h * f)), Image.LANCZOS)
        sheet = Image.new('RGBA', SHEET, (0, 0, 0, 0))
        boxes, x0 = [], 0.0
        for c in cells:
            x, y = round(x0 + (c - fig.width) / 2), round(SHEET[1] * GROUND) - fig.height
            sheet.alpha_composite(fig, (x, y)); boxes.append([x, y, fig.width, fig.height]); x0 += c
        sheet.save(os.path.join(HERE, 'passed-in', name + '.png'), optimize=True)
        json.dump({'file': f'passed-in/{name}.png', 'from': APPROVED, 'figure': which, 'approvedBox': list(box),
                   'scale': f, 'boxes': boxes, 'places': [round(c, 1) for c in cells]},
                  open(os.path.join(HERE, 'passed-in', name + '.json'), 'w'), indent=1)
        print(name, 'factor', round(f, 4), 'figure', fig.size, 'places', [round(c) for c in cells])


if __name__ == '__main__':
    main()
