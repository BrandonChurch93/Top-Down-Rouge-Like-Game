"""Cut the ten right-facing regulars from the approved transparent sheets.

Run with Python, Pillow, NumPy and OpenCV. The named cut lines below are in
source pixels relative to their individual windows. No image is enlarged.
"""
import json
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
CELLS = {
    'EN14-1': (65, 25, 520, 485),
    'EN14-2': (568, 138, 1082, 434),
    'EN14-3': (1122, 3, 1669, 505),
    'EN14-4': (18, 540, 535, 923),
    'EN14-5': (625, 488, 1048, 930),
    'EN15-1': (42, 14, 521, 486),
    'EN15-2': (589, 13, 1102, 478),
    'EN15-3': (1157, 12, 1669, 485),
    'EN15-4': (22, 525, 565, 917),
    'EN15-5': (632, 476, 1105, 925),
}


def records(obj):
    if isinstance(obj, dict):
        yield obj
        for v in obj.values():
            yield from records(v)
    elif isinstance(obj, list):
        for v in obj:
            yield from records(v)


def approved(key):
    config = json.loads((ROOT / 'config/showcase.json').read_text())
    path, = {row['file'] for row in records(config) if row.get('key') == key and 'file' in row}
    return Image.open(ROOT / path).convert('RGBA')


def cut(key, art):
    alpha = art.getchannel('A')
    pen = ImageDraw.Draw(alpha)
    if key == 'EN14-4':
        # Keep the tongue inside the open mouth, not a live projectile.
        pen.polygon([(369, 59), (387, 46), (517, 42), (517, 131),
                     (430, 119), (399, 100), (380, 86), (374, 82),
                     (368, 80), (364, 78), (362, 74)], 0)
    if key == 'EN15-1':
        # Follow the lower coil, above its pool.
        pen.polygon([(0, 308), (51, 308), (51, 334), (54, 359), (68, 380),
                     (90, 397), (117, 411), (147, 421), (184, 429), (227, 435),
                     (268, 434), (304, 429), (348, 420), (380, 408), (404, 392),
                     (419, 373), (425, 353), (425, 308), (479, 308),
                     (479, 480), (0, 480)], 0)
    if key == 'EN15-4':
        # Follow the exposed back, forefeet and the line under the chin.
        pen.polygon([(0, 124), (109, 124), (97, 164), (85, 186), (89, 199),
                     (82, 208), (89, 233), (101, 247), (119, 251), (138, 250),
                     (147, 267), (149, 299), (156, 318), (166, 282),
                     (173, 275), (177, 295), (189, 319), (194, 296),
                     (201, 280), (216, 283), (232, 312), (242, 343),
                     (248, 321), (246, 301), (237, 278), (253, 279),
                     (273, 295), (283, 303), (276, 283), (269, 270), (255, 256), (235, 242),
                     (224, 224), (240, 213), (259, 214), (289, 225),
                     (308, 234), (327, 236), (354, 251), (363, 255),
                     (353, 232), (376, 230), (390, 246), (406, 253),
                     (421, 251), (413, 274), (420, 283), (439, 261),
                     (454, 272), (462, 309), (470, 309), (482, 288),
                     (491, 276), (502, 286), (509, 296), (520, 288),
                     (529, 264), (543, 260), (543, 392), (0, 392)], 0)
    if key == 'EN15-5':
        pen.polygon([(0, 132), (102, 132), (104, 166), (73, 187),
                     (55, 222), (52, 244), (66, 279), (68, 311),
                     (0, 311)], 0)
    # Reject stray matte pixels and detached flecks, retaining antialiasing
    # only immediately adjacent to the main painted shape.
    a = np.asarray(alpha)
    _, labels, stats, _ = cv2.connectedComponentsWithStats((a > 96).astype('uint8'))
    body = labels == (1 + stats[1:, cv2.CC_STAT_AREA].argmax())
    rim = cv2.dilate(body.astype('uint8'), np.ones((3, 3), 'uint8'))
    art.putalpha(Image.fromarray(np.where(rim & (a > 30), a, 0).astype('uint8')))
    art = art.crop(art.getbbox())
    ink = Image.new('RGBA', (art.width + 8, art.height + 8))
    ink.paste(art, (4, 4))
    under = Image.new('RGBA', ink.size, (12, 8, 7, 0))
    under.putalpha(ink.getchannel('A').filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(0.55)))
    sprite = Image.alpha_composite(under, ink)
    sprite = sprite.crop(sprite.getbbox())
    sprite.thumbnail((512, 512), Image.Resampling.LANCZOS)
    return sprite.crop(sprite.getbbox())


if __name__ == '__main__':
    catalogue = json.loads((ROOT / 'src/data/catalogue.json').read_text())
    names = {v['Base picture']['raw']: name for group in records(catalogue)
             for name, v in group.items() if name.startswith('enemy_la3_')
             and isinstance(v, dict) and 'Base picture' in v
             and v['Kind and role']['raw'].startswith('Regular:')}
    assert names.keys() == CELLS.keys()
    sheets = {k: approved(k) for k in ('EN14', 'EN15')}
    for key, box in CELLS.items():
        cut(key, sheets[key[:4]].crop(box)).save(HERE / (names[key] + '.png'))
