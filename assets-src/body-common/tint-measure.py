#!/usr/bin/env python3
"""How much darker a body is under the player's `flashing: reduced` than under `off` at a hit's first tick,
measured on the drawn strips of the ice ride (still.mjs --frozen: each body's strip `ice` holds the hit under
the three words of the setting, on the page's flat ground).

  python3 assets-src/body-common/tint-measure.py [<folder of FROZEN.json>]

The lead's mail of Dec 4, 2026, 4:46 AM MT: the giants' painter MEASURED on its hit sheets that under reduced a
giant's body is darker than off by 1.1 to 2.7 of 255 in the box's mean; this is the same measure on the regulars
and the elites: the mean of every channel over the figure's box (the box of every pixel that parts from the
ground by more than FAINT under `off`), and over the figure's own pixels alone. It says and writes nothing else.
"""
import json, os, sys
import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
FAINT = 2   # of 255: a pixel that parts from the ground by more than this is the figure's


def main(folder):
    facts = json.load(open(os.path.join(folder, 'FROZEN.json')))
    rows = []
    for s in facts['stills']:
        if s.get('strip') != 'ice' or s['zoom'] != 1:
            continue
        ms = s['moments']
        at = {m.get('flashing', 'on'): i for i, m in enumerate(ms) if 'hit' in m and not m.get('frozen')}
        if sorted(at) != ['off', 'on', 'reduced']:
            sys.exit(f"STOPPED: the strip {s['file']} does not hold the hit under the three words of flashing")
        im = Image.open(os.path.join(ROOT, s['file'])).convert('RGB')
        w = im.width // len(ms)
        cell = {k: np.asarray(im.crop((i * w, 0, (i + 1) * w, im.height))).astype(np.float64) for k, i in at.items()}
        ground = np.asarray(im.getpixel((0, 0)), dtype=np.float64)
        fig = np.abs(cell['off'] - ground).max(axis=2) > FAINT
        ys, xs = np.where(fig)
        box = (slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1))
        r = {'window': s['window'], 'part': s['part'], 'box': cell['off'][box].mean() - cell['reduced'][box].mean(), 'figure': cell['off'][fig].mean() - cell['reduced'][fig].mean(),
             'on': cell['on'][box].mean() - cell['off'][box].mean(), 'seen': int((np.abs(cell['reduced'] - cell['off']).max(axis=2) > 15).sum()), 'pixels': int(fig.sum())}
        rows.append(r)
        print(f"MEASURED {r['window']}, {r['part']}: under reduced darker than off by {r['box']:.2f} of 255 in the box's mean, {r['figure']:.2f} over the figure alone; "
              f"{r['seen']} of the figure's {r['pixels']} px differ by more than 15; the white flash (on) is brighter than off by {r['on']:.1f} in the box's mean")
    if not rows:
        sys.exit('STOPPED: FROZEN.json holds no strip of the ice at 100 percent')
    print(f"MEASURED over {len(rows)} strips (seed {facts['seed']}): reduced is darker than off by {min(r['box'] for r in rows):.1f} to {max(r['box'] for r in rows):.1f} of 255 in the box's mean, "
          f"{min(r['figure'] for r in rows):.1f} to {max(r['figure'] for r in rows):.1f} over the figure alone")


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'out', 'work', 'bodies'))
