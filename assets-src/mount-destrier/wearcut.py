"""Fit the painted MU sheets to the Destrier's moving sockets. Run with python3 -B."""
import hashlib
import json
import math
from pathlib import Path
from shutil import copyfile

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent
HERE = 'assets-src/mount-destrier/'


def take(number):
    path, = (ROOT.parent / 'mutations/original').glob(f'* MU{number} - Clean -*')
    local = f'original/mu{number}.png'
    copyfile(path, ROOT / local)
    return local, Image.open(path).convert('RGBA')


def piece(image, polygon, offset=(0, 0)):
    """Mask a free-standing detail with its own painted edge, never the rider."""
    mask = Image.new('L', image.size)
    ImageDraw.Draw(mask).polygon([(x + offset[0], y + offset[1]) for x, y in polygon], fill=255)
    out = Image.new('RGBA', image.size)
    out.paste(image, mask=mask)
    return out


def aim(image, root, length, angle):
    """Rotate around the painted root, not around the middle of the whole sheet."""
    box = image.getbbox()
    factor = length / (root[0] - box[0])
    if factor > 1:
        raise ValueError('A hair key would be enlarged.')
    # Rotate and scale the untrimmed paint in premultiplied alpha. Trim only
    # afterwards, so each of the three keys keeps its precise root.
    side = math.ceil(length * 1.6)
    c, s = math.cos(angle) / factor, math.sin(angle) / factor
    transform = (c, s, root[0] - side * (c + s), -s, c, root[1] - side * (c - s))
    frame = image.convert('RGBa').transform((side * 2, side * 2), Image.Transform.AFFINE,
                                             transform, Image.Resampling.BICUBIC).convert('RGBA')
    bounds = frame.getbbox()
    return frame.crop(bounds), [side - bounds[0], side - bounds[1]]


def storm(add, keys):
    # MU7-4..6, coordinates local to the tail and crest regions of the source.
    tails = [
        [(145, 49), (442, 49), (474, 77), (447, 112), (419, 161), (400, 265), (145, 265)],
        [(115, 41), (410, 41), (461, 71), (432, 110), (405, 183), (390, 281), (115, 281)],
        [(46, 18), (280, 18), (338, 49), (360, 36), (452, 65), (421, 112), (405, 253), (323, 335), (46, 335)],
    ]
    crests = [
        [(42, 110), (83, 90), (65, 86), (115, 78), (155, 70), (178, 68), (199, 84),
         (190, 90), (194, 115), (168, 106), (191, 127), (158, 124), (116, 144),
         (102, 160), (60, 182), (75, 158), (43, 165), (69, 151), (27, 143), (57, 133)],
        [(37, 105), (67, 95), (44, 87), (86, 73), (127, 76), (158, 54),
         (184, 58), (193, 77), (181, 79), (197, 114), (174, 112), (199, 131),
         (167, 127), (122, 145), (89, 173), (48, 184), (61, 163), (29, 160),
         (63, 147), (26, 134), (59, 122)],
        [(25, 119), (66, 102), (29, 93), (69, 78), (48, 65), (88, 59),
         (115, 63), (147, 46), (181, 42), (198, 64), (189, 72), (201, 117),
         (170, 118), (147, 137), (102, 154), (69, 185), (42, 174),
         (61, 161), (27, 153), (55, 139)],
    ]
    for stage, (tail, crest) in enumerate(zip(tails, crests), 1):
        src, sheet = take(f'7-{stage+3}')
        for hair, mask, origin, root, span, pitch in [
            ('tail', tail, (0, 410), [(452, 504), (445, 496), (440, 490)][stage-1],
             [151, 165, 195][stage-1], .51),
            ('mane', crest, (782, 290), [(961, 389), (958, 385), (961, 376)][stage-1],
             [130, 139, 150][stage-1], .24),
        ]:
            paint = piece(sheet, mask, origin)
            for name, key in keys.items():
                if not name.startswith(hair + '-'):
                    continue
                alpha = np.asarray(Image.open(ROOT / key['file']).getchannel('A'), dtype=float)
                y, x = np.indices(alpha.shape)
                ax, ay = key['anchor']
                angle = math.atan2(np.average(y, weights=alpha) - ay, ax - np.average(x, weights=alpha))
                frame, anchor = aim(paint, root, span, pitch - angle)
                if hair == 'mane':
                    # The cut along the rider and the ear needs its own ink.
                    frame = ImageOps.expand(frame, 2)
                    edge = Image.new('RGBA', frame.size, (31, 20, 33))
                    edge.putalpha(frame.getchannel('A').filter(ImageFilter.MaxFilter(5)))
                    frame = Image.alpha_composite(edge, frame)
                    anchor = [v + 2 for v in anchor]
                add(f'storm-{stage}-{name}', frame, anchor, src)


def cut():
    part = json.loads((ROOT / 'part.json').read_text())
    marks = json.loads((ROOT / 'marks.json').read_text())
    part['frames'] = [f for f in part['frames'] if not f['file'].startswith('wear/')]
    keys = {f['name']: f for f in part['frames'] if f['file'].startswith('keys/')}
    folder = ROOT / 'wear'
    folder.mkdir(exist_ok=True)
    index = {}

    def add(name, image, anchor, src):
        file = f'wear/{name}.png'
        image.save(ROOT / file)
        sha = hashlib.sha256((ROOT / src).read_bytes()).hexdigest()
        index[name] = dict(sheet=HERE + src, sheetSha256=sha)
        marks['files'][HERE + file] = dict(original=HERE + src, sha256=sha)
        part['frames'].append(dict(name=name, file=file, anchor=anchor, **{'from': src}))

    storm(add, keys)
    (folder / 'index.json').write_text(json.dumps(dict(keys=index), indent=1))
    (ROOT / 'part.json').write_text(json.dumps(part, indent=2))
    (ROOT / 'marks.json').write_text(json.dumps(marks, indent=1))


if __name__ == '__main__':
    cut()
