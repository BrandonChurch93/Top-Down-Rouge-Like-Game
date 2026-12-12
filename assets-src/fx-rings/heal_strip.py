#!/usr/bin/env python3
"""
A HEAL ON THE KNIGHT AS THE GAME DRAWS IT, EVERY TICK OF ONE HEAL, WITH IT AND WITHOUT
(src/world/effects/rings.ts: RINGS.heal, RINGS.healGlints; tests/world/effects/heal-reads.test.ts).
For the look sample's list (the giants' painter's lot IG, the picture HEAL: "a heal round the knight tick by tick";
the keeper's rows O636, the heal's colour round the knight, and O2840, "A GLINT OF THE HEAL HIDES THE KNIGHT'S
BREASTPLATE OR THE CAPARISON'S PAINTING FOR A FEW TICKS"). NOTHING OF THE GAME MOVES HERE: no file of src/, no take.

TWO SETS OF STILLS OF ONE RIDE, the dev page's own first ride of Borderland Keep level 1 (NOT a stored ride, NOT
the build), the computer's window, each on a clean tree of one commit:
  WITH     node src/world/effects/dev/still.mjs --windows wide --packed public/assets --out out/work/<dir>
           --tick <t> --more <t+1>,...,<t+n>            (from before the heal to after its last tick; the heal's
           first tick found by `--count ring,<from>,<to>,<step>`)
  WITHOUT  the same with --mute heal: the heal's ring painted by nothing (dev.ts, muteRings; said in the facts);
  and a HEAD.json beside the stills: {"commit": the page's, "trackedOrNewFilesChanged": 0, "made": ...}.
  python3 assets-src/fx-rings/heal_strip.py --game <dir> --none <dir> --main <sha> [--look] [--faults "..."]

THE SCRIPT STOPS, and no leaf is written, unless ON THE STILLS THEMSELVES AND THEIR OWN RECORDS:
  1. both sets are of one commit, their trees clean, and src/ of this tree is that commit's (git);
  2. every still is the file its facts name (sha256); tick for tick the knight stands at the same pixel in the
     two, the bodies are as many and the pixels a L equal (one ride); WITHOUT's facts say the heal muted and
     WITH's say nothing muted;
  3. the ticks at which the two stills are NOT equal pixel for pixel are ONE RUN (the heal's life as drawn);
     a tick before it and a tick after it stand in the sets, and there the two ARE equal pixel for pixel;
  4. at every tick of the run every pixel that differs lies inside the cut shown about the knight's place.
MEASURED on the stills, tick by tick, the heal being what differs from the still without it: its pixels; those
of them changed by a quarter of the whole range or more (HID: there the picture under it is mostly gone); the
middle of the heal over his place (the mean row of what differs, weighed by how far) and the share of it over
the collar's line (the rig's own, src/world/rider/rig.json, as assets-src/fx-rings/heal_reads_sheet.py reads it).
No number of the game is typed here: the cut, HID and the times drawn are the sheet's own frame.
"""
import argparse
import hashlib
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE))
sys.path.insert(0, str(HERE.parent / 'fx-stone'))
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))   # last, so `sheet` is fx-pyre's
import sheet as S  # noqa: E402
import stone_reads_sheet as R  # noqa: E402
import heal_reads_sheet as H  # noqa: E402

WINDOW = 'wide'
HID = 191          # of 765 (the three channels' range together): a pixel the heal changes by a quarter of it or more
ROOM = (70, 70, 150, 34)   # the least cut about the knight's place: px to the left, to the right, up, down (his whole figure and his horse)
EDGE = 6           # px of the still left about the heal's own box in the cut
TIMES = 2
A_ROW = 8          # cells in one row of the strip


def page(folder):
    h = json.load(open(S.WORK / folder / 'HEAD.json'))
    if h.get('trackedOrNewFilesChanged') != 0:
        S.die(f'{folder}: the tree was not clean when its stills were made')
    facts = [json.load(open(p)) for p in sorted((S.WORK / folder).glob('FACTS-t*.json'))]
    if len(facts) != 1:
        S.die(f'{folder}: one FACTS file is wanted, {len(facts)} stand')
    stills = {s['tick']: s for s in facts[0]['stills'] if s['mode'] == 'painted'}
    return h, facts[0], stills


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--game', required=True)
    ap.add_argument('--none', required=True)
    ap.add_argument('--main', required=True)
    ap.add_argument('--look', action='store_true', help='a look for the maker: the leaf goes under out/work, no record')
    ap.add_argument('--faults', default='NOT YET LOOKED AT.')
    a = ap.parse_args()
    hg, jg, sg = page(a.game)
    hn, jn, sn = page(a.none)
    if hg['commit'] != hn['commit']:
        S.die('the two sets are of two commits')
    if R.git('diff', '--quiet', hg['commit'], '--', 'src').returncode != 0:
        S.die(f'src/ of this tree is not that of {hg["commit"][:8]}')
    if sorted(sg) != sorted(sn) or jg['seed'] != jn['seed'] or jg['replay'] is not None or jn['replay'] is not None:
        S.die('the two sets are not the same ticks of the page\'s own ride of one seed')
    ticks = sorted(sg)
    if ticks != list(range(ticks[0], ticks[-1] + 1)):
        S.die('the stills are not every tick on end')
    pics, differs = {}, {}
    for t in ticks:
        g, n = sg[t], sn[t]
        for f in (g, n):
            path = ROOT / f['file']
            if hashlib.sha256(path.read_bytes()).hexdigest() != f['sha256']:
                S.die(f'{path} is not the file its facts name')
            if f['window'] != WINDOW:
                S.die(f'{path}: not the window {WINDOW}')
        if 'mutedRings' in g or 'heal' not in json.dumps(n.get('mutedRings', {})):
            S.die(f'tick {t}: WITH names a muted ring, or WITHOUT does not name the heal muted')
        if json.dumps(g['knight'], sort_keys=True) != json.dumps(n['knight'], sort_keys=True) or g['bodies'] != n['bodies'] or g['pxPerL'] != n['pxPerL']:
            S.die(f'tick {t}: the knight or the bodies do not stand alike in the two: not one ride')
        pics[t] = tuple(np.asarray(Image.open(ROOT / f['file']).convert('RGB')).astype(np.int16) for f in (g, n))
        differs[t] = np.abs(pics[t][0] - pics[t][1]).sum(axis=2)
    run = [t for t in ticks if differs[t].any()]
    if not run or run != list(range(run[0], run[-1] + 1)):
        S.die(f'the ticks at which the two differ are {run}: one run is wanted')
    first, last = run[0], run[-1]
    if first == ticks[0] or last == ticks[-1]:
        S.die('the stills must hold a tick before the heal and one after its last')
    quiet = [t for t in ticks if t not in run]
    up_l = H.collar_up_l()
    h, w = pics[first][0].shape[:2]
    per = sg[first]['pxPerL']
    # one cut for the leaf: the knight's whole figure, and every pixel of the heal at every tick with EDGE about it
    x0, x1, y0, y1 = w, 0, h, 0
    cells = []
    for t in run:
        kx, ky = sg[t]['knight'][0]['px'], sg[t]['knight'][0]['py']
        ys, xs = np.nonzero(differs[t])
        x0, x1 = min(x0, int(xs.min()) - kx), max(x1, int(xs.max()) + 1 - kx)
        y0, y1 = min(y0, int(ys.min()) - ky), max(y1, int(ys.max()) + 1 - ky)
    cut = (max(ROOM[0], -x0 + EDGE), max(ROOM[1], x1 + EDGE), max(ROOM[2], -y0 + EDGE), max(ROOM[3], y1 + EDGE))

    def close(i, t, times=TIMES):
        kx, ky = sg[t]['knight'][0]['px'], sg[t]['knight'][0]['py']
        bx = (kx - cut[0], ky - cut[2], kx + cut[1], ky + cut[3])
        if bx[0] < 0 or bx[1] < 0 or bx[2] > w or bx[3] > h:
            S.die(f'tick {t}: the cut about the knight runs past the window')
        c = pics[t][i][bx[1]:bx[3], bx[0]:bx[2]].astype(np.uint8)
        return np.repeat(np.repeat(c, times, axis=0), times, axis=1) if times > 1 else c

    rows_i = np.arange(h)[:, None] + 0.5
    cols_i = np.arange(w)[None, :] + 0.5
    collar_px = up_l * per
    for t in run:
        kx, ky = sg[t]['knight'][0]['px'], sg[t]['knight'][0]['py']
        g = differs[t].astype(np.float64)
        ys, xs = np.nonzero(differs[t])
        dbox = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
        if dbox[0] < kx - cut[0] or dbox[1] < ky - cut[2] or dbox[2] > kx + cut[1] or dbox[3] > ky + cut[3]:
            S.die(f'tick {t}: pixels differ outside the cut shown')
        total = float(g.sum())
        hid = differs[t] >= HID
        cells.append({'tick': t, 'pxOfTheHeal': int((differs[t] > 0).sum()), 'pxItHid': int(hid.sum()), 'boxOfTheHealFromHisPlacePx': [dbox[0] - kx, dbox[1] - ky, dbox[2] - kx, dbox[3] - ky],
                      'boxOfWhatItHidFromHisPlacePx': None if not hid.any() else [int(np.nonzero(hid)[1].min()) - kx, int(np.nonzero(hid)[0].min()) - ky, int(np.nonzero(hid)[1].max()) + 1 - kx, int(np.nonzero(hid)[0].max()) + 1 - ky],
                      'middleOverHisPlacePx': round(ky - float((g * rows_i).sum() / total), 2), 'middleAcrossFromHisPlacePx': round(float((g * cols_i).sum() / total) - kx, 2),
                      'shareOfItOverTheCollar': round(float(g[:int(np.floor(ky - collar_px))].sum() / total), 4), 'knightPlacePx': [kx, ky]})
        S.differ([('with', close(0, t)), ('without', close(1, t))], f'the closes of tick {t}')
    for t in quiet:
        if (pics[t][0] != pics[t][1]).any():
            S.die(f'tick {t}: not of the run and not equal pixel for pixel')
    most = max(cells, key=lambda c: c['pxItHid'])
    full = max(cells, key=lambda c: c['pxOfTheHeal'])
    shown = [first - 1, *run, last + 1]
    by = {c['tick']: c for c in cells}
    say = lambda t: (f'tick {t}: no heal (the two equal)' if t not in by else f'tick {t} ({t - first + 1} of {len(run)}): {by[t]["pxOfTheHeal"]} px, {by[t]["pxItHid"]} hid')   # noqa: E731
    cw, chh = (cut[0] + cut[1]), (cut[2] + cut[3])
    kx, ky = sg[full['tick']]['knight'][0]['px'], sg[full['tick']]['knight'][0]['py']
    wx0, wx1 = max(0, kx - 480), min(w, kx + 480)
    wy0, wy1 = max(0, ky - 300), min(h, ky + 200)
    whole = lambda i, t: pics[t][i][wy0:wy1, wx0:wx1].astype(np.uint8)   # noqa: E731
    S.differ([('with', whole(0, full['tick'])), ('without', whole(1, full['tick']))], 'the window\'s cut')
    rows = [(f'WHAT A PLAYER SEES, the window\'s own size (100 percent), tick {full["tick"]}, where the heal is at its most ({full["pxOfTheHeal"]} px): WITH the heal on the left (the game), the same moment WITHOUT it on the right. '
             f'A cut of {wx1 - wx0}x{wy1 - wy0} px of the {w}x{h} window about the knight.',
             [(f'WITH, tick {full["tick"]}', whole(0, full['tick'])), (f'WITHOUT, tick {full["tick"]}', whole(1, full['tick']))])]
    for k in range(0, len(shown), A_ROW):
        part = shown[k:k + A_ROW]
        rows.append((f'WITH THE HEAL (the game): EVERY TICK, ticks {part[0]} to {part[-1]}; {cw}x{chh} px of the still about his place, drawn {TIMES} times its size. Under each: the heal\'s pixels and those it hid.', [(say(t), close(0, t)) for t in part]))
        rows.append(('WITHOUT IT: the same ticks of the same ride, the heal painted by nothing: what stands under it.', [(str(t), close(1, t)) for t in part]))
    half = (len(shown) + 1) // 2
    rows.append((f'THE SAME {len(shown)} TICKS AT THE WINDOW\'S OWN SIZE (100 percent), WITH the heal; ticks {shown[0]} to {shown[half - 1]}, then {shown[half]} to {shown[-1]}.', [(str(t), close(0, t, 1)) for t in shown[:half]]))
    rows.append(('', [(str(t), close(0, t, 1)) for t in shown[half:]]))
    made = R.made_when(hg['commit'])
    over = ', '.join(f'{c["shareOfItOverTheCollar"] * 100:.0f}' for c in cells)
    hidden = ', '.join(str(c['pxItHid']) for c in cells)
    head = [
        f'WHAT IT IS: the knight is healed at a kill; the game lays a heal on him: green motes that rise on his body and his horse, and four-pointed green glints beside them (src/world/effects/rings.ts, as built; nothing of the game moves here). '
        f'The stills: the dev page\'s own first ride of Borderland Keep level 1 (seed {jg["seed"]}, the computer\'s window {w}x{h}, {per:.2f} px a L, the pack as it stands on main {a.main[:8]}; NOT a stored ride, NOT the build), '
        f'every tick from {ticks[0]} to {ticks[-1]}, twice: as the game draws it, and with the heal painted by nothing (the dev page\'s --mute heal). Both of {hg["commit"][:8]} (made {made}). '
        f'EVERY TICK OF THE HEAL IS ON THIS LEAF, in order; it is no film: how it reads at speed is NOT SEEN here. The other three windows are NOT on this leaf.',
        f'MEASURED on the stills themselves (two sets, one ride: tick for tick the knight at the same pixel, the bodies as many): the two are NOT equal pixel for pixel on ticks {first} to {last}, ONE RUN of {len(run)} ticks, the heal\'s life as drawn; '
        f'on the {len(quiet)} ticks before and after ({", ".join(str(t) for t in quiet)}) they ARE equal pixel for pixel; at every tick of the run every pixel that differs lies inside the cut shown. '
        f'THE HEAL is what differs from the still without it: {min(c["pxOfTheHeal"] for c in cells)} to {full["pxOfTheHeal"]} px (the most at tick {full["tick"]}). '
        f'WHAT IT HID (a pixel changed by a quarter or more of the whole range, {HID} of 765): tick by tick {hidden} px; the most {most["pxItHid"]} px at tick {most["tick"]}, in a box of '
        f'{most["boxOfWhatItHidFromHisPlacePx"][2] - most["boxOfWhatItHidFromHisPlacePx"][0]}x{most["boxOfWhatItHidFromHisPlacePx"][3] - most["boxOfWhatItHidFromHisPlacePx"][1]} px. '
        f'THE PLACE: the middle of the heal stands {min(c["middleOverHisPlacePx"] for c in cells):.1f} to {max(c["middleOverHisPlacePx"] for c in cells):.1f} px over his place, his collar\'s line at {collar_px:.1f} px over it (the rig\'s own, {up_l:.4f} L); '
        f'the share of the heal over that line, tick by tick, in percent: {over}.',
        S.LINE,
        R.GUARD,
    ]
    im = S.build_sheet('DUSK KNIGHT. A HEAL ON THE KNIGHT, EVERY TICK OF ONE HEAL AS THE GAME DRAWS IT, WITH IT AND WITHOUT, a working look (the look sample\'s list, the picture HEAL; rows O636, O2840)', head, rows,
                       ['WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults])
    S.OUT = S.WORK / a.game / 'leaves' if a.look else HERE / 'proof'
    S.OUT.mkdir(parents=True, exist_ok=True)
    name, size = S.save(im, f'Dusk Knight - A heal on the knight, every tick of one heal as the game draws it, with it and without, Borderland Keep level 1 from tick {first}, the computer, the page of {hg["commit"][:8]} - main {a.main[:8]}')
    out = {'window': WINDOW, 'main': a.main, 'page': hg, 'pageOfTheStillsWithout': hn, 'made': made, 'seed': jg['seed'], 'pxPerL': per, 'hidFrom': HID, 'cutAboutHisPlacePx': cut, 'collarOverHisPlacePx': round(collar_px, 2),
           'firstTickOfTheHeal': first, 'lastTickOfTheHeal': last, 'ticksEqualPixelForPixel': quiet, 'ticks': cells, 'leaf': {'file': name, 'bytes': size}, 'faults': a.faults}
    if not a.look:
        path = S.OUT / f'heal-strip-wide-{hg["commit"][:8]}.measures.json'
        if path.exists():
            S.die(f'{path} stands: a record of a leaf is not written over')
        path.write_text(json.dumps(out, indent=1) + '\n')
    print(json.dumps({'first': first, 'last': last, 'quiet': quiet, 'cut': cut, 'px': [c['pxOfTheHeal'] for c in cells], 'hid': [c['pxItHid'] for c in cells], 'over': over, 'leaf': out['leaf']}))


if __name__ == '__main__':
    main()
