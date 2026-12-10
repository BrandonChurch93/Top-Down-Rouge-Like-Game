#!/usr/bin/env python3
"""head-fit.py: the boxes of Phase II's three retaken heads, CARRIED from a box read by eye (heads.json) by a fit, not read anew.

The three keys `p2-v2-tell-1`, `p2-v6-tell-2` and `p2-v6-strike-1` were cut anew (head-row.py, `p2-tell-2nd`, `p2-heads`, `p2-strike-2nd`). For each, a head
whose box my eye had read is searched in the new key at a hundred sizes: the grey picture inside the box (with PAD px about it), made larger or smaller, is laid
over every place of AROUND in the new key, and the size and place that agree best (the normalised cross-correlation of opencv's matchTemplate) carry the box over.
  - p2-v2-tell-1 wears the WALK's head: the walk's box (p2-move-1) is carried;
  - p2-v6-tell-2 and p2-v6-strike-1 wear their OWN heads made larger: the box of the key AS IT WAS (read from the commit WAS) is carried.
What it prints is STATED, a builder's probe: no test holds it. My eye checked each carried box on its key eight times enlarged: within about 3 of the key's
pixels at each side; on p2-v2-tell-1 the helm reads 2 to 3 px broader at its back than the carried box.

    python3 assets-src/body-la1-castellan-vane/head-fit.py          prints the fits and the boxes
A KEY keys.json NAMES IN `mirrored` (cut-keys.py turns it left for right about the foot's column) is turned back before the fit, since the head it is
searched for was read before the mirror, and the box found is turned with the key: the same search, the same sizes, the box of heads.json.
Needs numpy, Pillow and opencv (cv2). It writes nothing.
"""
import io, json, os, subprocess, sys
import numpy as np
from PIL import Image
import cv2

HERE = os.path.dirname(os.path.abspath(__file__))
WAS = '5bbb90624d7563862dff4e011e52551ddbf54bec'      # the hand-in before these three were cut anew
PAD = 4                                                # PICK: px of the key kept about the box, so the dark outline takes part in the fit
SIZES = [round(0.70 + 0.01 * i, 2) for i in range(71)]  # PICK: 0.70 to 1.40 by hundredths
GROUND = (30, 70, 40, 255)                             # PICK: the ground the keys are laid on before they are made grey
TO_GAME = 0.289                                        # the key's px to the game's at the wide window (look.json of the Fox, keyToGame)
FITS = [
    # the key the box is read on,  its box (heads.json),      the new key,        where in the new key the head is looked for
    ('p2-move-1',               [1066, 585, 1140, 677], 'p2-v2-tell-1',   [940, 440, 1160, 680]),
    ('p2-move-2',               [1034, 573, 1110, 666], 'p2-v2-tell-1',   [940, 440, 1160, 680]),
    (WAS + ':p2-v6-tell-2',     [944, 540, 1005, 604],  'p2-v6-tell-2',   [880, 480, 1080, 680]),
    (WAS + ':p2-v6-strike-1',   [930, 504, 996, 576],   'p2-v6-strike-1', [860, 440, 1080, 660]),
]


MIRRORED = json.load(open(os.path.join(HERE, 'keys.json'))).get('mirrored', {}).get('keys', [])


def grey(spec):
    if ':' in spec:
        rev, name = spec.split(':')
        rel = os.path.relpath(os.path.join(HERE, 'keys', name + '.png'), subprocess.run(['git', '-C', HERE, 'rev-parse', '--show-toplevel'], capture_output=True, text=True, check=True).stdout.strip())
        im = Image.open(io.BytesIO(subprocess.run(['git', '-C', HERE, 'show', f'{rev}:{rel}'], capture_output=True, check=True).stdout))
    else:
        im = Image.open(os.path.join(HERE, 'keys', spec + '.png'))
    im = im.convert('RGBA'); bg = Image.new('RGBA', im.size, GROUND); bg.alpha_composite(im)
    return np.asarray(bg.convert('L')).astype(np.float32)


def fit(src, box, dst, around, turned=False):
    a, b = grey(src), grey(dst); x0, y0, x1, y1 = box
    if turned: b = np.ascontiguousarray(b[:, ::-1])
    t = a[y0 - PAD:y1 + PAD, x0 - PAD:x1 + PAD]
    ax0, ay0, ax1, ay1 = around; reg = b[ay0:ay1, ax0:ax1]; best = None
    for s in SIZES:
        ts = cv2.resize(t, (round(t.shape[1] * s), round(t.shape[0] * s)), interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_LANCZOS4)
        if ts.shape[0] > reg.shape[0] or ts.shape[1] > reg.shape[1]: continue
        r = cv2.matchTemplate(reg, ts, cv2.TM_CCOEFF_NORMED); _, mx, _, loc = cv2.minMaxLoc(r)
        if best is None or mx > best[1]: best = (s, float(mx), (ax0 + loc[0] + PAD * s, ay0 + loc[1] + PAD * s))
    s, mx, at = best
    found = [round(at[0]), round(at[1]), round(at[0] + (x1 - x0) * s), round(at[1] + (y1 - y0) * s)]
    return s, mx, [b.shape[1] - found[2], found[1], b.shape[1] - found[0], found[3]] if turned else found


def main():
    for src, box, dst, around in FITS:
        turned = dst in MIRRORED
        s, mx, nb = fit(src, box, dst, around, turned)
        print(f"{src.split(':')[-1]} {'as it was ' if ':' in src else ''}-> {dst}{' (mirrored by the cut: fitted on the key turned back, the box turned with it)' if turned else ''}: size {s}, agrees {mx:.3f}, box {nb}, "
              f"{(box[2] - box[0]) * s * TO_GAME:.1f} px broad by {(box[3] - box[1]) * s * TO_GAME:.1f} tall in the game")


if __name__ == '__main__':
    main()
