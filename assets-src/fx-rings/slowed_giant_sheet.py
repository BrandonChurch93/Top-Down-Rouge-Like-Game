#!/usr/bin/env python3
"""
THE SLOWED MARK UNDER A GIANT WHILE HE MOVES, TELLS, STRIKES AND RECOVERS: DOES IT SHOW UNDER SO LARGE A BODY?
(src/world/effects/status.ts: the slowed ring, STATUS.slowed.line and, on a big form, `heels`; the lead's ruling of
Dec 5, 2026 on row O1445; tests/world/effects/status*.test.ts.)
The weapons' builder's question of Dec 11, 2026, 5:19 PM MT (row O3162, his head not landed): a giant, a boss or a
lord hit by a Freeze while it tells or strikes takes the slow, and all a player sees of it is this mark on the
ground under the body: "THE LOOK TO JUDGE, yours: whether that wave reads under so large a body."
NOTHING OF THE GAME MOVES HERE: no file of src/, no take.

THE STILLS, of ONE ride of the dev page (its own rider on a level's fight, NOT a stored ride, NOT the build), on a
clean tree of one commit:
  node src/world/effects/dev/still.mjs --windows wide --packed public/assets --out out/work/<dir> --level 1.1 --slowed <t1>,<t2>,...
  (the ticks of his acts found by `--level 1.1 --slowed scan:600,30000,30`)
At each tick the page makes `bare` (the ride as it is: he is not slowed) and `built`: THE SAME MOMENT WITH THE LIVING
BIG BODY SHOWN AS SLOWED IN A COPY OF THE STATE (dev.ts, slowHere), painted by the game's own painter untouched.
A STAND-IN, said on the leaf: no Freeze was cast, the rules were not asked; the mark alone is laid.
  python3 assets-src/fx-rings/slowed_giant_sheet.py --dir <dir> --main <sha> [--look] [--faults "..."]

THE SCRIPT STOPS, and no leaf is written, unless ON THE STILLS THEMSELVES AND THEIR OWN RECORDS:
  1. the tree was clean when the stills were made and src/ of this tree is that commit's (git);
  2. at every tick `built` and `bare` are NOT equal pixel for pixel, and the two name one body, one place of the
     knight and one tick;
  3. every pixel that differs lies inside the cuts shown.
THE MARK IS READ BACK FROM THE DRAWN PICTURE, never from the state it was laid into: it is the pixels in which
`built` differs from `bare`. MEASURED there, act by act: its pixels; its box; its weight (the summed change of the
three channels over 765) and the greatest change of a pixel; HOW MUCH OF THE ROUND SHOWS: of the SECTORS equal
slices about the middle of its own box, those that hold a pixel of it; and THE OFFSET: the middle of its box
against the ground point the page names for him (STATED by the facts; 0 wanted), and its width against his circle's
(his radius STATED by the facts).
No number of the game is typed here: the cuts, SECTORS and the times drawn are the sheet's own frame.
"""
import argparse
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE.parent / 'fx-stone'))
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))   # last, so `sheet` is fx-pyre's
import sheet as S  # noqa: E402
import stone_reads_sheet as R  # noqa: E402

WINDOW = 'wide'
SECTORS = 36
ROOM = (150, 150, 230, 70)   # the cut about his ground point at the window's own size: left, right, up, down (his whole figure)
NEAR = 26                    # px of the still left about the mark's own box in the cut drawn TIMES as large
TIMES = 4


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dir', required=True)
    ap.add_argument('--main', required=True)
    ap.add_argument('--look', action='store_true')
    ap.add_argument('--faults', default='NOT YET LOOKED AT.')
    a = ap.parse_args()
    folder = S.WORK / a.dir
    hd = json.load(open(folder / 'HEAD.json'))
    if hd.get('trackedOrNewFilesChanged') != 0:
        S.die('the tree was not clean when the stills were made')
    if R.git('diff', '--quiet', hd['commit'], '--', 'src').returncode != 0:
        S.die(f'src/ of this tree is not that of {hd["commit"][:8]}')
    facts = json.load(open(folder / f'slowed-{WINDOW}.json'))
    ticks = sorted({f['tick'] for f in facts})
    cells, cuts = [], {}
    for t in ticks:
        fs = {f['what']: f for f in facts if f['tick'] == t}
        bare, built = fs['bare'], fs['built']
        if bare['body'] != built['body'] or json.dumps(bare['knight'], sort_keys=True) != json.dumps(built['knight'], sort_keys=True) or bare['window'] != WINDOW:
            S.die(f'tick {t}: the two stills do not name one body and one place of the knight')
        pa = np.asarray(Image.open(folder / bare['file']).convert('RGB')).astype(np.int16)
        pb = np.asarray(Image.open(folder / built['file']).convert('RGB')).astype(np.int16)
        d = np.abs(pa - pb).sum(axis=2)
        if not d.any():
            S.die(f'tick {t}: the still with the mark equals the bare still pixel for pixel')
        h, w = d.shape
        ys, xs = np.nonzero(d)
        box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
        mx, my = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2
        seen = {int(((math.atan2(y + 0.5 - my, x + 0.5 - mx) + math.pi) / (2 * math.pi)) * SECTORS) % SECTORS for x, y in zip(xs.tolist(), ys.tolist())}
        b = bare['body']
        gx, gy = round(b['px']), round(b['py'])
        cut = (gx - ROOM[0], gy - ROOM[2], gx + ROOM[1], gy + ROOM[3])
        near = (box[0] - NEAR, box[1] - NEAR, box[2] + NEAR, box[3] + NEAR)
        for c in (cut, near):
            if c[0] < 0 or c[1] < 0 or c[2] > w or c[3] > h:
                S.die(f'tick {t}: a cut runs past the window')
        if box[0] < cut[0] or box[1] < cut[1] or box[2] > cut[2] or box[3] > cut[3]:
            S.die(f'tick {t}: pixels differ outside the cut shown')
        cuts[t] = (pa, pb, cut, near)
        cells.append({'tick': t, 'act': b['state'] or 'at rest', 'shareOfTheAct': b['share'], 'body': b['body'], 'pxOfTheMark': int(len(xs)), 'boxInTheWindowPx': box, 'boxPx': [box[2] - box[0], box[3] - box[1]],
                      'weight': round(float(d.sum()) / 765, 1), 'greatestChangeOf765': int(d.max()), 'sectorsThatHoldIt': len(seen), 'ofSectors': SECTORS,
                      'offsetFromHisGroundPointPx': [round(mx - b['px'], 1), round(my - b['py'], 1)], 'groundPointStatedPx': [b['px'], b['py']], 'hisRadiusStatedPx': b['rPx'],
                      'widthOverHisCircle': round((box[2] - box[0]) / (2 * b['rPx']), 3)})

    def close(t, i, which, times=1):
        box = cuts[t][2 if which == 'cut' else 3]
        c = cuts[t][i][box[1]:box[3], box[0]:box[2]].astype(np.uint8)
        return np.repeat(np.repeat(c, times, axis=0), times, axis=1) if times > 1 else c

    for t in ticks:
        S.differ([('with', close(t, 1, 'cut')), ('without', close(t, 0, 'cut'))], f'the cuts of tick {t}')
        S.differ([('with', close(t, 1, 'near', TIMES)), ('without', close(t, 0, 'near', TIMES))], f'the close cuts of tick {t}')
    by = {c['tick']: c for c in cells}
    say = lambda t: f'tick {t}, {by[t]["act"]} ({by[t]["shareOfTheAct"]} of it): the mark {by[t]["boxPx"][0]}x{by[t]["boxPx"][1]} px, {by[t]["pxOfTheMark"]} px of it, in {by[t]["sectorsThatHoldIt"]} of {SECTORS} slices of its round'   # noqa: E731
    cw, chh = ROOM[0] + ROOM[1], ROOM[2] + ROOM[3]
    rows = [(f'WHAT A PLAYER WOULD SEE, the window\'s own size (100 percent), {cw}x{chh} px about his ground point: THE GIANT SHOWN AS SLOWED (the mark as the game\'s painter lays it), act by act.', [(say(t), close(t, 1, 'cut')) for t in ticks]),
            ('THE SAME MOMENTS AS THE RIDE HAS THEM: he is not slowed, no mark.', [(f'tick {t}, {by[t]["act"]}', close(t, 0, 'cut')) for t in ticks]),
            (f'HIS FEET, {TIMES} times the window\'s size, NOT smoothed: the mark\'s own box and {NEAR} px about it. WITH the mark.', [(f'tick {t}, {by[t]["act"]}: weight {by[t]["weight"]}, the greatest change {by[t]["greatestChangeOf765"]} of 765', close(t, 1, 'near', TIMES)) for t in ticks]),
            ('THE SAME, WITHOUT the mark.', [(f'tick {t}, {by[t]["act"]}', close(t, 0, 'near', TIMES)) for t in ticks])]
    made = R.made_when(hd['commit'])
    per = facts[0]['pxPerL']
    head = [
        f'WHAT IT IS: a body that is slowed carries a pale blue ring on the ground at its feet, listed UNDER its body (src/world/effects/status.ts, as built; on a giant the ring is drawn at his heels by the lead\'s ruling of Dec 5, 2026). '
        f'The weapons\' builder\'s row O3162 (not landed) makes a Freeze on a giant, a boss or a lord that is telling or striking a slow, and this ring is then the only sign of it. THE QUESTION: does it show under so large a body? '
        f'The stills: the dev page\'s own rider on Borderland Keep level 1, the fight with {cells[0]["body"]} (seed {facts[0]["seed"]}, the computer\'s window {facts[0]["width"]}x{facts[0]["height"]}, {per:.2f} px a L, the pack as it stands on main {a.main[:8]}; NOT a stored ride, NOT the build), '
        f'at ticks {", ".join(str(t) for t in ticks)}: once as the ride has it, and once with HIM SHOWN AS SLOWED IN A COPY OF THE STATE (a stand-in of the dev page: no Freeze was cast and the rules were not asked; the game\'s own painter lays the mark). '
        f'Of {hd["commit"][:8]} (made {made}). Stills, no film; one giant, one window: a boss, a lord, the other three windows and a mark laid by the rules themselves are NOT on this leaf.',
        'MEASURED on the stills themselves, the mark being the pixels in which the still with it differs from the bare still (read back from the drawn picture, not from the state): '
        + '; '.join(f'tick {c["tick"]} ({c["act"]}): {c["pxOfTheMark"]} px in a box of {c["boxPx"][0]}x{c["boxPx"][1]} px, in {c["sectorsThatHoldIt"]} of {SECTORS} slices of its round, weight {c["weight"]}, '
                    f'{c["widthOverHisCircle"]} of his circle\'s width, its middle {c["offsetFromHisGroundPointPx"][0]:+.1f} px across and {c["offsetFromHisGroundPointPx"][1]:+.1f} px down from his ground point (0 wanted; the point and his radius of {c["hisRadiusStatedPx"]} px STATED by the page)' for c in cells) + '.',
        S.LINE,
        R.GUARD,
    ]
    im = S.build_sheet('DUSK KNIGHT. THE SLOWED MARK UNDER THE GIANT OF LEVEL 1 AS HE MOVES, TELLS, STRIKES AND RECOVERS: DOES IT SHOW? a working look, a stand-in on the dev page (row O3162)', head, rows,
                       ['WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults])
    S.OUT = folder / 'leaves' if a.look else HERE / 'proof'
    S.OUT.mkdir(parents=True, exist_ok=True)
    name, size = S.save(im, f'Dusk Knight - The slowed mark under the giant as he moves, tells, strikes and recovers, with it and without, a stand-in on the dev page, Borderland Keep level 1, the computer, the page of {hd["commit"][:8]} - main {a.main[:8]}')
    out = {'window': WINDOW, 'main': a.main, 'page': hd, 'made': made, 'seed': facts[0]['seed'], 'level': facts[0]['level'], 'pxPerL': per, 'standIn': facts[0]['mode'], 'sectors': SECTORS, 'ticks': cells, 'leaf': {'file': name, 'bytes': size}, 'faults': a.faults}
    if not a.look:
        path = S.OUT / f'slowed-giant-wide-{hd["commit"][:8]}.measures.json'
        if path.exists():
            S.die(f'{path} stands: a record of a leaf is not written over')
        path.write_text(json.dumps(out, indent=1) + '\n')
    print(json.dumps({'ticks': [{k: c[k] for k in ('tick', 'act', 'pxOfTheMark', 'boxPx', 'sectorsThatHoldIt', 'weight', 'greatestChangeOf765', 'widthOverHisCircle', 'offsetFromHisGroundPointPx')} for c in cells], 'leaf': out['leaf']}))


if __name__ == '__main__':
    main()
