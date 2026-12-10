#!/usr/bin/env python3
"""A SECOND CUT OF THE SAME KEPT PICTURE, NO TAKE: `pieces/front.png`, the fire trail's band with its white-hot
seam and ONE side of its flame alone, for a fire that travels (the Pyre Nova's ring, src/world/effects/pyre.ts;
the lead's cure (d) of Dec 6, 2026, 1:53 AM MT: "the approved picture's flame leans OUTWARD, the way the ring
travels, with its bright seam toward the inner side; a band with its seam down the middle and tongues both
sides reads as a wheel ... Try it by laying the piece off its middle or by a second piece").

Run from the repository's root or from this folder: python3 assets-src/fx-trail/cut_front.py

What it does, and nothing else: reads pieces/trail.png as cut.py wrote it (the frame, the seam on its middle row)
and multiplies its ALPHA by a ramp down the rows: 1 from the top to KEEP rows under the seam's row, falling by a
half cosine to 0 over FADE rows more. No colour is touched, nothing is scaled, nothing is painted in. The frame
keeps its size and the seam its row, so the part's anchor (part.json) is the seam's as it is the trail's.
It MEASURES what is left (pieces/front.json): the rows that hold paint, and the shares of the frame's height the
paint reaches over and under the seam.
"""
import hashlib, json, os
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
KEEP = 6     # PICK: rows under the seam's row kept whole: to the last row on which the seam's white-hot light is half of its most (MEASURED below, seamHalfRows). At 10 and a fade of 24 the roots of the other side's tongues stood under the seam as a red patch on every chord (the first stills of cure (d))
FADE = 12    # PICK: rows over which the alpha then falls to nothing: a soft foot under the seam, not a cut edge
FEATHER = 16 # PICK: columns at each end of the picture over which the alpha rises by a half cosine: two chords' ends cross at their halves and no cut end stands in the flame (the second sheet's fault 3)


def main():
    index = json.load(open(os.path.join(HERE, 'pieces', 'index.json')))
    src = os.path.join(HERE, 'pieces', 'trail.png')
    px = np.array(Image.open(src).convert('RGBA'))
    h, w = px.shape[:2]
    if [w, h] != index['frame']:
        raise SystemExit('pieces/trail.png is not the frame of pieces/index.json')
    seam = h // 2
    a = px[:, :, 3].astype(np.float64) / 255.0
    white = (px[:, :, :3].min(axis=2).astype(np.float64) / 255.0 * a).mean(axis=1)
    if int(np.argmax(white)) != seam:
        raise SystemExit(f'the white-hot row is {int(np.argmax(white))}, not the frame\'s middle {seam}')
    half = np.nonzero(white >= 0.5 * white.max())[0]
    rows = np.arange(h, dtype=np.float64)
    ramp = np.clip((rows - (seam + KEEP)) / FADE, 0.0, 1.0)
    ramp = 0.5 + 0.5 * np.cos(ramp * np.pi)
    out = px.copy()
    cols = np.arange(w, dtype=np.float64) + 0.5
    ends = np.clip(np.minimum(cols, w - cols) / FEATHER, 0.0, 1.0)
    ends = 0.5 - 0.5 * np.cos(ends * np.pi)
    out[:, :, 3] = np.round(px[:, :, 3].astype(np.float64) * ramp[:, None] * ends[None, :]).astype(np.uint8)
    out[out[:, :, 3] == 0] = 0
    Image.fromarray(out, 'RGBA').save(os.path.join(HERE, 'pieces', 'front.png'))
    painted = np.nonzero(out[:, :, 3].max(axis=1) > 0)[0]
    top, bottom = int(painted.min()), int(painted.max()) + 1
    said = {
        'piece': 'pieces/front.png', 'from': 'pieces/trail.png', 'fromSha256': hashlib.sha256(open(src, 'rb').read()).hexdigest(),
        'frame': [w, h], 'seamRow': seam, 'keep': KEEP, 'fade': FADE, 'featherColumns': FEATHER,
        'seamHalfRows': [int(half.min()), int(half.max())],
        'paintedRows': [top, bottom],
        # the shares of the frame's height the paint reaches over the seam (the side the fire travels to) and under it
        'overOfFrame': round((seam - top) / h, 4), 'underOfFrame': round((bottom - seam) / h, 4),
        # how far over the seam the flame is still a body and not tongue tips: the share of the frame's height over the seam on
        # whose every row at least half of the columns between the feathered ends hold paint of over a quarter of full alpha (the painter's width that covers)
        'halfCoveredOfFrame': round((seam - int(min(r for r in range(seam) if (out[r, FEATHER:w - FEATHER, 3] > 64).mean() >= 0.5))) / h, 4),
    }
    json.dump(said, open(os.path.join(HERE, 'pieces', 'front.json'), 'w'), indent=2)
    open(os.path.join(HERE, 'pieces', 'front.json'), 'a').write('\n')
    print(json.dumps(said))


if __name__ == '__main__':
    main()
