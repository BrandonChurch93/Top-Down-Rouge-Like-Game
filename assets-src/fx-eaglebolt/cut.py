#!/usr/bin/env python3
"""Cuts the Storm Eagles' own lightning, a bolt and the strike where it lands, out of the sheet the picture
tool returned (original/t1_eagle_bolt.png, bytes untouched; one take, RECIPE.md) into two pieces (pieces/),
by the Thunder Bell's own hands (assets-src/fx-bell/cut.py: the same functions, read from that file, not
copied).

Run from the repository's root or from this folder: python3 assets-src/fx-eaglebolt/cut.py

What it does, and nothing else:
  1. the sheet is lightning painted on flat black: alpha from the light, the colour divided by it;
  2. the sheet is parted at its widest clear gap: the bolt, the strike;
  3. the strike is kept AT ITS OWN PIXELS; its radius is MEASURED: the largest circle about the middle of its
     box that is still painted to LEVEL of its round. That radius is the part's size: it stands for the
     lightning's own radius (`w_falcons_bolt_radius_L_evolved`);
  4. the bolt is shrunk so that it is BOLT of those radii tall; its anchor is its striking point: the middle of
     the paint in its lowest FOOT rows, on its last row;
  5. where the painted bolt runs off the sheet's upper edge, the alpha of its upper TOP share is thinned
     evenly, from nothing on the first row to whole on the last of them; no colour is changed;
  6. writes pieces/bolt.png, strike.png, pieces/index.json and part.json.
No colour is repainted and nothing is painted in or out.
"""
import hashlib
import importlib.util
import json
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
PART = 'fx-eaglebolt'
SETTING = 'w_falcons_bolt_radius_L_evolved'
SHEET = 'original/t1_eagle_bolt.png'
LEVEL = 0.5   # the Thunder Bell's own: the circle that hurts lies where half of the round is still light
BOLT = 1.6    # PICK: the bolt is this many of the lightning's radii tall (rev 1 stood the Thunder Bell's at about as much)
FOOT = 8      # the Thunder Bell's own: the rows the striking point is read on
TOP = 0.2     # the Thunder Bell's own share: the bolt's upper fifth thins to nothing where the sheet's edge cuts it

spec = importlib.util.spec_from_file_location('bell_cut', ROOT / 'assets-src/fx-bell/cut.py')
bell = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bell)


def sha(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def main():
    rgb = np.array(Image.open(HERE / SHEET).convert('RGB'))
    px = bell.glow_to_alpha(rgb)
    (bolt, bx, by), (strike, sx, sy) = bell.parts(px, 2, 1)
    r = bell.reach(strike, strike.shape[1] / 2.0, strike.shape[0] / 2.0, LEVEL)
    k = BOLT * r / bolt.shape[0]
    if k > 1:
        raise SystemExit(f'cut.py: the bolt would be drawn larger than it is painted ({k:.3f})')
    bolt2 = bell.scaled(bolt, k).copy()
    runs_off = by == 0
    top = int(round(bolt2.shape[0] * TOP)) if runs_off else 0
    if top:
        ramp = np.clip(np.arange(bolt2.shape[0]) / float(top), 0.0, 1.0)[:, None]
        bolt2[:, :, 3] = np.round(bolt2[:, :, 3] * ramp).astype(np.uint8)
    cols = np.nonzero((bolt2[-FOOT:, :, 3] > bell.SEEN).any(axis=0))[0]
    foot = (int(cols.min()) + int(cols.max()) + 1) / 2.0
    (HERE / 'pieces').mkdir(exist_ok=True)
    Image.fromarray(bolt2, 'RGBA').save(HERE / 'pieces/bolt.png', optimize=True)
    Image.fromarray(strike, 'RGBA').save(HERE / 'pieces/strike.png', optimize=True)
    o = strike.astype(int)
    lit = o[:, :, 3] >= 128
    index = {
        'made': f'{PART}/cut.py; one take (RECIPE.md)',
        'sheet': SHEET, 'sha256': sha(HERE / SHEET), 'sheetPx': [int(rgb.shape[1]), int(rgb.shape[0])],
        'strikeBox': [sx, sy, sx + strike.shape[1], sy + strike.shape[0]], 'strikeRadiusPainted': r, 'level': LEVEL,
        'strikeFrame': [int(strike.shape[1]), int(strike.shape[0])], 'strikeAnchorPx': [strike.shape[1] / 2.0, strike.shape[0] / 2.0],
        'boltBox': [bx, by, bx + bolt.shape[1], by + bolt.shape[0]], 'boltRadii': BOLT, 'boltScaled': round(k, 6),
        'boltFrame': [int(bolt2.shape[1]), int(bolt2.shape[0])], 'boltAnchorPx': [foot, float(bolt2.shape[0])],
        'boltRunsOffTheSheet': bool(runs_off), 'topRowsThinned': top,
        'partRadiusPx': r,
        # the lightning's own colour, for the trace of the eagle: the middle colour of the strike's solid light
        'colour': '0x' + ''.join(f'{int(np.median(o[:, :, c][lit])):02x}' for c in range(3)), 'colourPx': int(lit.sum()),
        'files': {'bolt': sha(HERE / 'pieces/bolt.png'), 'strike': sha(HERE / 'pieces/strike.png')},
    }
    (HERE / 'pieces/index.json').write_text(json.dumps(index, indent=1) + '\n')
    part = {
        'part': PART, 'pack': 'common',
        'size': {'px': r, 'setting': SETTING},
        'anchor': 'centre', 'alpha': 'asis',
        'frames': [
            {'name': 'bolt', 'anchor': index['boltAnchorPx'], 'file': 'pieces/bolt.png', 'from': SHEET},
            {'name': 'strike', 'anchor': index['strikeAnchorPx'], 'file': 'pieces/strike.png', 'from': SHEET},
        ],
    }
    (HERE / 'part.json').write_text(json.dumps(part, indent=2) + '\n')
    print(json.dumps(index))


if __name__ == '__main__':
    main()
