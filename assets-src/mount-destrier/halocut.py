"""Cut the unrayed Halo and Wings of Light rings from the far wing's existing take.

Run alone on the checked-in horse or at the end of build-rig's horse manifest.
Both cuts turn about the hole, just as the rayed ring does. No new image call.
"""
import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

from holycut import sized


def cut():
    root = Path(__file__).resolve().parent
    part = json.loads((root / 'part.json').read_text())
    marks = json.loads((root / 'marks.json').read_text())
    wing = json.loads((root / 'wing-marks.json').read_text())
    far = wing['takes']['far']
    source = root / far['file']
    digest = hashlib.sha256(source.read_bytes()).hexdigest()
    if digest != '5f1de91f5bb7d222ebd4b308b5e81ebfb90c30bffd1546a6257e97838eb7c358':
        raise ValueError('The far wing sheet changed; inspect its ring before cutting.')
    pixels = np.array(Image.open(source).convert('RGBA'))
    labels, _ = ndimage.label(pixels[:, :, 3] > 127)
    pieces = sorted((box for box in ndimage.find_objects(labels)
                     if box[1].stop - box[1].start > 100), key=lambda box: box[1].start)
    if len(pieces) != len(far['pieces']):
        raise ValueError('Expected the two wings and the ring.')
    y, x = pieces[far['pieces'].index('ring')]
    pad = 8  # take pixels of feathered edge, clear of the other two pieces
    piece = pixels[y.start-pad:y.stop+pad, x.start-pad:x.stop+pad].astype(float) / 255
    solid = piece[:, :, 3] > .5
    hole = ndimage.binary_fill_holes(solid) & ~solid
    (iy, ix), = ndimage.find_objects(hole.astype(int))
    anchor = [(ix.start + ix.stop) / 2, (iy.start + iy.stop) / 2]
    if not hole[int(anchor[1]), int(anchor[0])]:
        raise ValueError('Expected a clear ring centre.')
    folder = root / 'halo'
    folder.mkdir(exist_ok=True)
    rel = 'assets-src/mount-destrier/'
    index = {}
    # PICK: stage one keeps the original gold edge and a warm centre; the next
    # has its full ivory light, a quarter wider but still within the rayed cut.
    for name, scale, colour in [('thin-halo', 1, [1, .84, .51]), ('bright-halo', 1.25, [1, 1, 1])]:
        take = piece.copy()
        take[:, :, :3] *= colour
        density = (x.stop - x.start) / (wing['ringWideL'] * scale)
        frame, point = sized(take, anchor, density, part['size']['px'])
        file = 'halo/' + name + '.png'
        Image.fromarray(frame).save(root / file)
        index[name] = dict(sheet=rel + far['file'], sheetSha256=digest)
        marks['files'][rel + file] = dict(original=rel + far['file'], sha256=digest)
        row = dict(name=name, file=file, anchor=point, **{'from': far['file']})
        part['frames'] = [f for f in part['frames'] if f['name'] != name] + [row]
    (folder / 'index.json').write_text(json.dumps(dict(keys=index), indent=1))
    (root / 'part.json').write_text(json.dumps(part, indent=2))
    (root / 'marks.json').write_text(json.dumps(marks, indent=1))


if __name__ == '__main__':
    cut()
