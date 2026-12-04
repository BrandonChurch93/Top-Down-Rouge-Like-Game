"""A MEND OF THE DECK'S PAVING ON TRIAL, BY SCRIPT (the lead's ruling of Dec 4, 2026, 1:01 PM MT: "B as it is beside
your two mends by script ... the slabs' joints and faces quieter, the same laying"). No new take, and NOTHING of the
game is changed by it: it writes quiet copies of the six kept paving pieces under a folder of out/ for a dev still.
  python3 assets-src/floor-la1/quiet.py <folder under out/>
Each px of a piece is drawn toward the piece's own middle colour (the median of its opaque px, channel by channel) by
the share QUIET: the dark joints rise, the bright faces fall, the hue and the outline stay. Alpha is not touched, so
the piece keeps its size, its place and its edge to the px. QUIET is a PICK of this trial (the ruling names no share):
half the way. If the lead picks this mend, the share goes into make.py's own chain and the pieces are made anew there.
It prints, piece by piece, the spread of the luminance (the 5th to the 95th of a hundred) before and after."""
import json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
QUIET = 0.5  # PICK (the lead's mail of Dec 4, 2026, 1:01 PM MT names no share): half the way to the piece's middle colour
OPAQUE = 200  # of 255: the px the middle colour is read from (as make.py reads a piece's body)
LUM = np.array([0.2126, 0.7152, 0.0722])


def spread(rgb):
    lum = rgb @ LUM
    lo, hi = np.percentile(lum, [5, 95])
    return round(float(hi - lo), 1)


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    out = os.path.abspath(sys.argv[1])
    if f'{os.sep}out{os.sep}' not in out + os.sep:
        sys.exit('quiet: the folder lies under out/ (a trial writes nothing into assets-src/)')
    os.makedirs(out, exist_ok=True)
    part = json.load(open(os.path.join(HERE, 'part.json')))
    facts = {'quiet': QUIET, 'pieces': {}}
    for frame in part['frames']:
        if not frame['name'].startswith('paving_'):
            continue
        im = Image.open(os.path.join(HERE, frame['file'])).convert('RGBA')
        a = np.asarray(im).astype(np.float64)
        body = a[..., 3] >= OPAQUE
        mid = np.median(a[..., :3][body], axis=0)
        b = a.copy()
        b[..., :3] = a[..., :3] + (mid - a[..., :3]) * QUIET
        q = np.clip(np.rint(b), 0, 255).astype(np.uint8)
        assert (q[..., 3] == np.asarray(im)[..., 3]).all()
        Image.fromarray(q, 'RGBA').save(os.path.join(out, frame['file']))
        facts['pieces'][frame['name']] = {'middle': [int(v) for v in mid], 'spreadBefore': spread(a[..., :3][body]), 'spreadAfter': spread(q[..., :3][body].astype(np.float64)), 'alphaEqual': True}
        print(f"quiet: {frame['name']}: the luminance's spread {facts['pieces'][frame['name']]['spreadBefore']} -> {facts['pieces'][frame['name']]['spreadAfter']}; alpha equal")
    json.dump(facts, open(os.path.join(out, 'QUIET.json'), 'w'), indent=2)


main()
