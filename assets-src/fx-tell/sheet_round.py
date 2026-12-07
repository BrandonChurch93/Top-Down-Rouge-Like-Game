#!/usr/bin/env python3
"""THE TELL'S ROUND, A TRIAL OF THREE WAYS SIDE BY SIDE (my pick mailed to the lead on Dec 6, 2026, 6:27 PM MT with the first
sheets: the whole round at the Greatsword's 0.5 reads as fog). The Pyre Nova's round of the first rank, laid by the game's
own painter of the tell (reach.ts, tellFill) on the dev page's stand-in three ways: AS IT IS; HALF (every layer at half its
strength); RIM (every layer an annulus: the middle clear, the fill whole in the outer part and fading inward, no line).
The two other ways are the dev page's alone (dev.ts, tellTrial, TELL_TRIAL): nothing of the game.

  node src/world/effects/dev/still.mjs --windows wide,phoneUpright --level <1.5|1.1> --zoom 0.75 --after 0 \
       --packed out/work/pack_t53/assets --out out/work/tt_<level> --keys "900:tellPyre,900:tellPyreHalf,900:tellPyreRim"
  the same with --keys "900:tellPyre" --bare --out out/work/tt_<level>_bare
  DK_MAIN=<the main the branch holds> python3 assets-src/fx-tell/sheet_round.py      (DK_LOOK=1: the rows alone)

THE SCRIPT PROVES BEFORE IT WRITES, ON THE DRAWN STILLS and never from the state: each still differs from the bare still of
its tick and from the two other ways; no pixel differs outside the rules' circle (0 wanted); the paint's far end against the
circle's radius (0 wanted); the strength of the fill in five rings of the radius; under RIM no pixel differs inside the
clear middle (0 wanted); and how much lighter the whole round makes the floor, as a share of the way as it is.
"""
import importlib.util
import json
import re
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
_spec = importlib.util.spec_from_file_location('tell_sheet', HERE / 'sheet.py')
T = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(T)
S = T.S

WAYS = (('tellPyre', 'AS IT IS', None), ('tellPyreHalf', 'HALF', 'half'), ('tellPyreRim', 'RIM', 'rim'))
RINGS = ((0.10, 0.30), (0.46, 0.54), (0.58, 0.66), (0.70, 0.78), (0.82, 0.86))


def z(v, places):
    """A signed number with no minus before a nought."""
    t = f'{v:+.{places}f}'
    return t[1:] if float(t) == 0 else t


def span(pair):
    lo, hi = f'{pair[0] * 100:.0f}', f'{pair[1] * 100:.0f}'
    return lo if lo == hi else f'{lo} to {hi}'


def trial_numbers():
    src = (S.ROOT / 'src/world/effects/dev/dev.ts').read_text()
    m = re.search(r'const TELL_TRIAL = \{ half: ([0-9.]+), rimFrom: ([0-9.]+), rimTo: ([0-9.]+) \}', src)
    if not m:
        S.die('dev.ts: TELL_TRIAL is not found')
    return {'half': float(m.group(1)), 'rimFrom': float(m.group(2)), 'rimTo': float(m.group(3))}


def rings(laid, bare, still, colour):
    """The fill's strength in rings of the circle's radius, each the median rise toward the fill's colour of the pixels that have room to rise and that nothing
    lies over; the share of each ring's pixels that differ; and the luma the whole round adds, summed."""
    r = still['rider']
    k = r['pxPerL']
    t = still['laid'][0]['tell']
    hh, ww = laid.shape[:2]
    gy, gx = np.mgrid[0:hh, 0:ww]
    ax, ay = r['px'] + (t['x'] - r['x']) * k, r['py'] + (t['y'] - r['y']) * k
    dist = np.hypot(gx + 0.5 - ax, gy + 0.5 - ay) / (t['size'] * k)
    diff = np.any(laid != bare, axis=2)
    out = []
    for lo, hi in RINGS:
        m = (dist >= lo) & (dist < hi)
        md = m & diff
        strength = 0.0
        if int(md.sum()) >= 200:
            a, b = laid[md].astype(float), bare[md].astype(float)
            room = colour[None, :] - b
            use = np.abs(room) >= 40
            strength = float(np.median(((a - b) / np.where(use, room, 1))[use]))
        out.append({'from': lo, 'to': hi, 'strength': round(strength, 3), 'differ': round(float(md.sum()) / max(1, int(m.sum())), 3)})
    disc = dist <= 1.02
    added = float(((laid[disc].astype(float) - bare[disc].astype(float)) @ T.LUM).sum())
    return out, added, int((diff & (dist < 0.40)).sum())


def main():
    if not S.MAIN:
        S.die('DK_MAIN is not set')
    colour, alpha = T.steel()
    trial = trial_numbers()
    out = {'main': S.MAIN, 'tick': T.TICK, 'fill': {'colour': [int(c) for c in colour], 'alpha': alpha}, 'trial': trial, 'rings': [list(r) for r in RINGS], 'stills': {}}
    pics = {}
    for floor, _, level in T.FLOORS:
        for w, _ in T.WINDOWS:
            j = json.loads((S.WORK / f'tt_{level}/keys-{w}.json').read_text())
            jb = json.loads((S.WORK / f'tt_{level}_bare/keys-{w}-bare.json').read_text())
            b = [s for s in jb['stills'] if s['tick'] == T.TICK]
            if len(b) != 1:
                S.die(f'{floor} {w}: no one bare still of tick {T.TICK}')
            bare = T.load(b[0]['file'])
            box = None
            base = None
            for what, _, way in WAYS:
                ss = [s for s in j['stills'] if s['what'] == what and s['tick'] == T.TICK and s['laidAt'] == T.TICK]
                if len(ss) != 1:
                    S.die(f'{floor} {w}: no one still of {what}')
                s = ss[0]
                if abs(s['rider']['px'] - b[0]['rider']['px']) > 1e-6 or abs(s['rider']['py'] - b[0]['rider']['py']) > 1e-6:
                    S.die(f'{s["file"]}: the knight does not stand where he stands on the bare still')
                if s['laid'][0]['tell'].get('trial') != way:
                    S.die(f'{s["file"]}: the way laid is not {way}')
                laid = T.load(s['file'])
                m = T.measure(laid, bare, s, colour)
                m['rings'], added, m['differInMiddle'] = rings(laid, bare, s, colour)
                if base is None:
                    base = added
                m['lightAdded'] = round(added / base, 3)
                m['file'], m['sha256'], m['bare'] = s['file'], s['sha256'], b[0]['file']
                out['stills'][f'{what} {floor} {w}'] = m
                if box is None:
                    hh, ww = laid.shape[:2]
                    x0, y0, x1, y1 = T.box_of(s)
                    box = (max(x0, 0), max(y0, 0), min(x1, ww), min(y1, hh))
                pics[(floor, w, what)] = (laid[box[1]:box[3], box[0]:box[2]].astype(np.uint8), m)
    worst = {
        'outside': max(m['outside'] for m in out['stills'].values()),
        'reachOffPx': [min(m['shapes'][0]['reachOffPx'] for m in out['stills'].values()), max(m['shapes'][0]['reachOffPx'] for m in out['stills'].values())],
        'rimDifferInMiddle': max(m['differInMiddle'] for k, m in out['stills'].items() if k.startswith('tellPyreRim ')),
        'lightAdded': {what: [min(m['lightAdded'] for k, m in out['stills'].items() if k.startswith(what + ' ')), max(m['lightAdded'] for k, m in out['stills'].items() if k.startswith(what + ' '))] for what, _, _ in WAYS},
        'strengthByRing': {what: [[min(m['rings'][i]['strength'] for k, m in out['stills'].items() if k.startswith(what + ' ')), max(m['rings'][i]['strength'] for k, m in out['stills'].items() if k.startswith(what + ' '))] for i in range(len(RINGS))] for what, _, _ in WAYS},
    }
    out['worst'] = worst
    print(json.dumps(worst))
    for key, m in out['stills'].items():
        print(f'{key:38s} differ {m["differ"]:7d} outside {m["outside"]:4d} reach {m["shapes"][0]["reachOffPx"]:+.2f} middle {m["differInMiddle"]:6d} light {m["lightAdded"]:.3f} rings ' + ' '.join(f'{r["strength"]:.3f}/{r["differ"]:.2f}' for r in m['rings']))
    if worst['outside'] != 0:
        S.die(f'paint outside the rules\' circle: {worst["outside"]} pixels at the worst (0 wanted)')
    if worst['rimDifferInMiddle'] != 0:
        S.die(f'RIM: {worst["rimDifferInMiddle"]} pixels differ inside 0.40 of the radius (0 wanted)')
    if S.LOOK:
        look = Path('/tmp/lvl/tell_look')
        look.mkdir(parents=True, exist_ok=True)
        for (floor, w, what), (p, _) in pics.items():
            Image.fromarray(p).save(look / f'trial-{what}-{floor}-{w}.png')
        (look / 'trial-measures.json').write_text(json.dumps(out, indent=1))
        print(f'the rows alone: {look}')
        return
    faults_file = HERE / 'faults/round-trial.txt'
    if not faults_file.exists():
        S.die(f'{faults_file}: the faults are written after the rows are looked at (DK_LOOK=1)')
    faults = [l for l in faults_file.read_text().split('\n') if l.strip()]
    rows, side = [], []
    for floor, fname, _ in T.FLOORS:
        for w, wname in T.WINDOWS:
            cells = []
            for what, wayname, _ in WAYS:
                p, m = pics[(floor, w, what)]
                r = m['rings']
                cells.append((f'{wayname}. MEASURED on this still: {m["differ"]:,} px differ from the bare still, {m["outside"]} outside the circle; the paint ends {z(m["shapes"][0]["reachOffPx"], 1)} px from its radius (0 wanted); '
                              f'strength at 0.2 of the radius {r[0]["strength"]:.2f}, at 0.5 {r[1]["strength"]:.2f}, at 0.62 {r[2]["strength"]:.2f}, at 0.74 {r[3]["strength"]:.2f}, at 0.84 {r[4]["strength"]:.2f}; '
                              f'the light the whole round adds {m["lightAdded"] * 100:.0f} percent of the way as it is.', p))
                side.append((f'{what} {floor} {w}', p))
            rows.append((f'{fname} - {wname}, true size, {pics[(floor, w, "tellPyre")][1]["pxPerL"]} px a L', cells))
    S.differ(side, 'round-trial')
    la = worst['lightAdded']
    head = [
        f'The Pyre Nova\'s round of the first rank (the radius by name from src/data, no Area), laid by the game\'s own painter of the tell (src/world/effects/reach.ts, tellFill) on a STAND-IN of the dev page, three ways: '
        f'AS IT IS (the Greatsword\'s fill, {alpha}); HALF (every layer at {trial["half"]} of its strength); RIM (the middle clear, the fill rising from {trial["rimFrom"]} of the radius to whole at {trial["rimTo"]}, no line). '
        f'HALF and RIM are the dev page\'s alone (dev.ts, TELL_TRIAL: my picks, none ruled). Seed 20261202, tick {T.TICK} of the page\'s ride, no interface, the level\'s view at its start, main {S.MAIN[:8]}. NOTHING OF IT IS SWITCHED ON IN THE GAME.',
        f'MEASURED on the drawn stills, all {len(out["stills"])} (three ways, two floors, two windows), each against the still of its tick with nothing laid: none equal to it nor to another way; pixels outside the rules\' circle {worst["outside"]} (0 wanted); '
        f'the paint\'s far end against the radius {z(worst["reachOffPx"][0], 2)} to {z(worst["reachOffPx"][1], 2)} px (0 wanted); under RIM {worst["rimDifferInMiddle"]} px differ inside 0.40 of the radius (0 wanted); '
        f'the light the whole round adds, against the way as it is: HALF {span(la["tellPyreHalf"])} percent, RIM {span(la["tellPyreRim"])} percent.',
        S.LINE,
    ]
    im = S.build_sheet('The tell before the hit - THE ROUND, A TRIAL OF THREE WAYS', head, rows, faults)
    name, size = S.save(im, f'Dusk Knight - The tell before the hit, the round three ways, as it is, half and the rim alone, the palest and the darkest floor, computer and upright phone at true size, a stand-in - main {S.MAIN[:8]}')
    out['sheet'] = {'file': name, 'bytes': size}
    (S.OUT / 'tell-round-trial-measures.json').write_text(json.dumps(out, indent=1) + '\n')


if __name__ == '__main__':
    main()
