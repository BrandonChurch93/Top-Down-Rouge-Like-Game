#!/usr/bin/env python3
"""SCRATCH, FOR THE SHEET OF THE CENSER'S CURE (nothing built): the offers of the scratch painter (censerCure in
cure_scratch.patch) laid by the same sums on the pieces' own canvas, to count the pixels two pictures share
(0 wanted) at twelve places of a turn before a still is made, and to look at the offers bare (/tmp/cure/sim.png).
Not the proof: the proof is made on the stills (cure_proof.py). Needs pieces/cure/ (cure_cut.py)."""
import json, math, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
cure = json.load(open(os.path.join(HERE, 'pieces', 'cure', 'cure.json')))
P = [Image.open(os.path.join(HERE, 'pieces', 'cure', f'c{i}.png')) for i in range(8)]
STEP = 4
N, RIM, MID = 8, cure['rimPx'], cure['canvas'] / 2
CURE = json.loads(sys.argv[1]) if len(sys.argv) > 1 else {}
W = dict(most=0.34, room=0.7, frm=3, end=0.985); U = dict(by=0.34, breaths=3, step=3 / 8); ROW = dict(size=0.4, end=0.55, frm=4, lead=1 / 16); TAIL = dict(at=[0.74, 0.27], of=[0.38, 0.25], slow=0.5, by=0.2)
SET = json.load(open(os.path.join(HERE, '..', '..', 'src', 'data', 'settings.json')))
BASE = min(SET['w_censer_radius_L']['value']) / SET['w_censer_radius_L_evolved']['value']
for k, v in CURE.items():
    {'wisp': W, 'unlike': U, 'row': ROW, 'tail': TAIL}[k].update(v)


def lay(which, turn_share, breath_share, big=1.0):
    """Returns (count layer, picture). turn_share: the smoke's turn as a share of a round; breath_share: now / breath."""
    S = int(cure['canvas'])
    count = np.zeros((S, S), int)
    out = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    turn = turn_share * 2 * math.pi * (TAIL['slow'] if which == 'tail' else 1)

    def one(i, s, end, rot, centre_at=None):
        if s <= 0: return
        lean = ((cure['centreDeg'][i] - cure['farDeg'][i] + 540) % 360) - 180
        r = rot if centre_at is None else centre_at - math.radians(cure['farDeg'][i] + s * lean)
        a = math.radians(cure['farDeg'][i]) + r
        o = (end - s) * cure['reachPx'][i]
        tx, ty = math.cos(a) * o, math.sin(a) * o
        # forward: p' = MID + t + s * Rot(r) (p - MID); PIL wants the inverse
        c, sn = math.cos(r), math.sin(r)
        inv = [c / s, sn / s, 0, -sn / s, c / s, 0]
        inv[2] = MID - (inv[0] * (MID + tx) + inv[1] * (MID + ty))
        inv[5] = MID - (inv[3] * (MID + tx) + inv[4] * (MID + ty))
        im = P[i].transform((S, S), Image.AFFINE, inv, resample=Image.BICUBIC)
        count[np.asarray(im)[:, :, 3] > 8] += 1
        out.alpha_composite(im)

    tail = which == 'tail'
    base, by = (BASE, TAIL['by']) if tail else (1, U['by'])
    for i in range(N):
        s = 1 if which == 'gaps' else base * (1 - by * (0.5 - 0.5 * math.cos((i * U['step'] + breath_share) * 2 * math.pi)))
        one(i, s, 1, turn)
    for g in range(N):
        j = (g + W['frm']) % N
        gap = cure['gapDeg'][g]
        if tail:
            free = (1 - base) * cure['spanDeg'][j]
            room, frm = gap + free, cure['toDeg'][g] - free / 2
            for at, of in zip(TAIL['at'], TAIL['of']):
                one(j, of * room / cure['spanDeg'][j], W['end'], 0, math.radians(frm + room * at) + turn)
        else:
            one(j, min(W['most'], W['room'] * gap / cure['spanDeg'][j]), W['end'], 0, math.radians(cure['gapMidDeg'][g]) + turn)
    if which == 'row':
        for i in range(N): one((i + ROW['frm']) % N, ROW['size'], ROW['end'], -turn + ROW['lead'] * 2 * math.pi)
    return count, out


if __name__ == '__main__':
    views = []
    for which in ('gaps', 'unlike', 'row', 'tail'):
        worst = 0
        for step in range(0, 48, STEP):
            count, im = lay(which, step / 48, 3 * step / 48)
            worst = max(worst, int((count > 1).sum()))
            yy, xx = np.nonzero(count)
            far = np.hypot(xx + 0.5 - MID, yy + 0.5 - MID).max()
            if step in (0, 20):
                bg = Image.new('RGBA', im.size, (70, 90, 60, 255)); bg.alpha_composite(im); views.append(bg.convert('RGB').resize((512, 512), Image.LANCZOS))
        print(which, "pixels under two pictures at worst:", worst, "far", round(far, 1))
    sheet = Image.new('RGB', (512 * 4, 512 * 2))
    for n, v in enumerate(views): sheet.paste(v, (512 * (n // 2), 512 * (n % 2)))
    os.makedirs('/tmp/cure', exist_ok=True)
    sheet.save('/tmp/cure/sim.png')
