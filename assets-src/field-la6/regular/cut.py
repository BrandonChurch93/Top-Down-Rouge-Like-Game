"""Separate approved EN20/21 keys without repainting their interiors. Requires OpenCV, NumPy, Pillow."""
import json
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
groups = json.loads((ROOT / 'src/data/catalogue.json').read_text())['groups']
land = next(g for g in groups.values() if 'enemy_la6_ash_thrall' in g['order'])
for sheet in (20, 21):
    art = np.array(Image.open(next((ROOT / 'references/approved').glob(f'* - EN{sheet} - *.png'))).convert('RGBA'))
    alpha = art[:, :, 3]
    _, labels, stats, _ = cv2.connectedComponentsWithStats((alpha > 96).astype(np.uint8))
    bodies = [i for i in range(1, len(stats)) if stats[i, 4] > 50000]
    assert len(bodies) == 5
    bodies.sort(key=lambda i: (stats[i, 1] > 400, stats[i, 0]))
    for pos, label in enumerate(bodies):
        look = land['order'][(sheet - 20) * 5 + pos]
        assert f'EN{sheet}-{pos + 1}' in [v.get('raw') for v in land['items'][look].values()]
        x, y, w, h, _ = stats[label]
        area = np.s_[y-6:y+h+6, x-6:x+w+6]
        frame = art[area].copy()
        shape = (labels[area] == label).astype(np.uint8)
        edge = cv2.dilate(shape, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
        frame[:, :, 3] *= edge
        frame[frame[:, :, 3] < 12] = 0
        # Ink hugs the opaque contours; do not outline smoke and translucent magic.
        ink = cv2.dilate((frame[:, :, 3] >= 225).astype(np.uint8) * 255,
                         cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
        line = Image.new('RGBA', (w+12, h+12))
        line.putalpha(Image.fromarray(cv2.GaussianBlur(ink, (3, 3), 0.65)))
        line.alpha_composite(Image.fromarray(frame))
        sprite = line.crop(line.getbbox())
        sprite.thumbnail((512, 512), Image.Resampling.LANCZOS)
        sprite = sprite.crop(sprite.getbbox())
        sprite.save(HERE / (look + '.png'), optimize=True)
        print(look, sprite.size)
