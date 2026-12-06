#!/usr/bin/env python3
"""Castellan Vane, THE BODY BESIDE THE HELM of the three single keys of Phase II (the lead's word of Dec 6, 2026,
3:17 AM MT: `measure the BODY beside the helm (shoulder width or the height from feet to shoulder, on the key's own
pixels, against the guard's). Where the body is over the guard's by a like share (1.05 or more), the whole key was
drawn larger: cut it by code to the guard's helm ... Where the body is the guard's and the helm alone is larger, the
key stays`). It reads the keys and writes no key.

    python3 assets-src/body-la1-castellan-vane/body-table.py        (prints the table, writes proof/body-table.json)

ONCE A KEY IS CUT (keys.json, `headOver`, `keys`: the lead's ruling on this table) the table of the keys as they lie
is written to proof/body-table-cut.json and proof/body-table.json STANDS as the measure the cut was read from: a cut
key's boot is measured anew on the smaller key, its clasp is the box as it was over the key's factor (no eye read
it anew), and its helm is the table's factor over the same.

THE LEAD'S MEASURE, feet to shoulder: the foot's line of the canvas down from the lowest point of the head's box
(heads.json). It is given, and it is ruled by the posture: the guard crouches and the pikes' keys stand upright, so
a key that stands reads tall at any scale. The shoulder's width is not taken: the guard is turned three quarters
and the pikes' keys face the player.
TWO PIECES THAT DO NOT BEND are measured instead, each against the guard's:
  the front boot    BY SCRIPT: right of the foot's column by BOOT_FROM px, in the BOOT_ROWS rows up from the lowest
                    paint there, the run of painted columns that ends at the rightmost paint: the boot's length with
                    its dark outline. A key whose front boot is turned or covered is named in body.json (`noBoot`).
  the cloak's clasp BY EYE (body.json): the root of its box's width times its height.
THE BODY'S FACTOR of a key is the root of the two pieces' factors multiplied (the clasp's alone where there is no
boot). The neighbours of each single key in its clip are measured too, so that the measure's own scatter shows: a
piece of a key whose helm IS the guard's does not come out at one.
What it cannot say: the clasp is small and read to a pixel and a half a side; a boot the tool drew a little longer
is not a larger man. Two pieces that agree are a pointer, and a third was not found that a script or my eye could
read on every key.
"""
import json, math, os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
# PICKS (the measure's own, none a number of the game): a pixel is paint above this alpha (cut-keys.py's own line);
# the boot is looked for this far right of the foot's column, in this many rows up from the lowest paint there.
ALPHA_MIN, BOOT_FROM, BOOT_ROWS = 24, 40, 22
# THE LEAD'S LINE (3:17 AM MT, Dec 6, 2026): a body at or over this share of the guard's is a key drawn larger.
LARGER = 1.05


def boot(name, foot_x):
    a = np.asarray(Image.open(os.path.join(HERE, 'keys', name + '.png')).convert('RGBA'))[:, :, 3] > ALPHA_MIN
    a[:, :foot_x + BOOT_FROM] = False
    low = int(np.where(a.any(axis=1))[0].max())
    cols = a[low - BOOT_ROWS:low + 1].any(axis=0)
    right = int(np.where(cols)[0].max()); x = right
    while x > 0 and cols[x]: x -= 1
    return right - x


def main():
    say = json.load(open(os.path.join(HERE, 'body.json'), encoding='utf8'))
    heads = json.load(open(os.path.join(HERE, 'heads.json'), encoding='utf8'))['boxes']
    spec = json.load(open(os.path.join(HERE, 'keys.json'), encoding='utf8'))
    single = json.load(open(os.path.join(HERE, 'singles.json'), encoding='utf8'))['single']
    helm = {k: v for r in json.load(open(os.path.join(HERE, 'proof', 'helm-table.json'), encoding='utf8'))['rows'] for k, v in r.get('each', {}).items()}
    index = json.load(open(os.path.join(HERE, 'keys', 'index.json'), encoding='utf8'))['keys']
    foot_x, foot_y = spec['canvas']['footX'], spec['canvas']['footY']
    cut = {k: v for row in spec.get('headOver', {}).values() for k, v in row.get('keys', {}).items()}
    cut = {k: v for k, v in cut.items() if k in say['clasp']}
    g = say['guard']
    clasp = lambda k: math.sqrt((say['clasp'][k][2] - say['clasp'][k][0]) * (say['clasp'][k][3] - say['clasp'][k][1])) / cut.get(k, 1)
    shoulder = lambda k: foot_y - heads[k][3]
    rows = []
    for k in say['clasp']:
        b = None if k in say.get('noBoot', {}) else boot(k, foot_x)
        f_clasp = clasp(k) / clasp(g)
        f_boot = None if b is None else b / boot(g, foot_x)
        body = f_clasp if f_boot is None else math.sqrt(f_clasp * f_boot)
        rows.append(dict(key=k, sheet=os.path.basename(index[k]['sheet']), single=k in single, **({'cutBy': cut[k]} if k in cut else {}),
                         helmOverTheGuard=None if helm.get(k) is None else round(helm[k] / cut.get(k, 1), 3),
                         bootPx=b, bootOverTheGuard=None if f_boot is None else round(f_boot, 3), claspPx=round(clasp(k), 2), claspOverTheGuard=round(f_clasp, 3),
                         bodyOverTheGuard=round(body, 3), drawnLarger=bool(body >= LARGER),
                         feetToShoulderPx=shoulder(k), feetToShoulderOverTheGuard=round(shoulder(k) / shoulder(g), 3)))
    for r in rows:
        print(f"{r['key']:16s} {'SINGLE' if r['single'] else '      '} helm {r['helmOverTheGuard']}  boot {r['bootPx']} {r['bootOverTheGuard']}  clasp {r['claspPx']} {r['claspOverTheGuard']}  "
              f"BODY {r['bodyOverTheGuard']} {'LARGER' if r['drawnLarger'] else ''}  feet to shoulder {r['feetToShoulderPx']} {r['feetToShoulderOverTheGuard']}")
    name = 'body-table-cut.json' if cut else 'body-table.json'
    out = dict(readBy='body-table.py: the keys (the boot), body.json (the clasp, by eye), heads.json, keys.json', guard=g, larger=LARGER,
               largerSay="the lead's line of Dec 6, 2026, 3:17 AM MT", state='the keys as they lie, the single keys cut' if cut else 'before any cut', measure=__doc__.split('TWO PIECES')[1].split('What it cannot say')[0].strip(), rows=rows)
    json.dump(out, open(os.path.join(HERE, 'proof', name), 'w', encoding='utf8'), indent=1); open(os.path.join(HERE, 'proof', name), 'a').write('\n')


if __name__ == '__main__':
    main()
