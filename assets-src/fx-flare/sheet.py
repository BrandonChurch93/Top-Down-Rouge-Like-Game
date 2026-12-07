#!/usr/bin/env python3
"""THE HOLY LINE'S WINGS AND THE STORM LINE'S SPARKS UNDER THE BUILT RULE OF THE PLAYER'S `flashing` (the lead's order of
Dec 6, 2026, 8:42 PM MT: "the stills of the built Flashing rule with on, reduced and off, the holy wings and the storm
sparks FIRST since you flag them as too weak with paint alone, on the palest and the darkest floor, computer and upright
phone at true size and 300 percent, with your own faults").

The rule is the game's own (src/world/effects/flare.ts; game-plan/GAME-PLAN-settings.md l.36): under ON a picture of these
two is laid as paint and, over it, as ADDED LIGHT; under REDUCED and under OFF the added light is NOT LAID and the paint
stays. The shares of the paint and of the light are the painter's own (src/world/effects/mutations.ts, WINGS and SPARKS,
`body` and `glow`): this script READS them from that file and types neither.

A STAND-IN, said on every sheet's name: no ride of the dev page reaches these lines of the mount, so the page shows the
scene the shapes the rules would lay now, with the data's numbers, in a copy of the list of shapes (dev.ts, flashHere);
the scene is handed the player's word (dev.ts, sceneMotion) and THE GAME'S OWN PAINTER lays them. The twin: the same tick
at the same share of it with the shapes of that look painted by nothing (still.mjs --hide; dev.ts, blowHidden).

  the stills (two jobs at a time, never beside a tsc; the pack is the main's own committed one, copied: public/assets/common,
  la1, la4, la5 to out/work/pack_t54/assets); <what> holy | storm; <f> p: level 1.5, the palest paving, d: level 1.1, the
  darkest floor; T = 960:
    node src/world/effects/dev/still.mjs --windows wide,phoneUpright --level <1.5|1.1> --zoom 0.75 --starter knight_lance --meet 900
       --tick 959 --more 961,962,963,964,965,966 --pulse 960 --flash <what> [--flashing reduced|off] [--hide mutation_<what>]
       --packed out/work/pack_t54/assets --out out/work/ws_<what>_<f>_<on|red|off>_<shown|bare>
    and after each, for the disk: python3 assets-src/fx-flare/compact.py <out>   (a piece about him, lossless)
  DK_MAIN=<the main the tree holds> python3 assets-src/fx-flare/sheet.py        (DK_LOOK=1: the rows alone to /tmp/gs/ws_look)

THE SCRIPT PROVES BEFORE IT WRITES, ON THE DRAWN STILLS and never from the state: the six of a case are the same ticks with
the knight on the same pixel and the same shapes laid; no still shown equals its twin; no two pictures set side by side are
equal; the place of what differs from the twin is measured on the still (how wide, how high, its middle against the knight's
point of that still) and set beside what the page listed; under REDUCED and under OFF next to no pixel is lighter than under ON
(the count and how much are said on the sheet).
"""
import importlib.util
import json
import os
import re
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
_spec = importlib.util.spec_from_file_location('pyre_sheet', HERE.parent / 'fx-pyre' / 'sheet.py')
S = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(S)
S.OUT = HERE / 'proof'

LUM = np.array([0.2126, 0.7152, 0.0722])
FOUND = 8     # PICK of this script: the shape counts as found where it stands this much of 255 off the picture without it
LIGHTER = 0.005   # PICK of this script: the share of the place's pixels that may be lighter (by more than 1 of 255) without the added light than with it before the script dies
BIG = 3       # the close piece: each pixel of the still so many times a side, nearest neighbour (nothing made up between pixels)
CLOSE = 140   # PICK of this script: the close piece's side, px of the still
WHATS = {'holy': ('mutation_holy', 'WINGS', 'The holy line\'s wings', 'THE HOLY LINE\'S WINGS (Wings of Light)'),
         'storm': ('mutation_storm', 'SPARKS', 'The storm line\'s sparks', 'THE STORM LINE\'S SPARKS (Static Charge)')}
FLOORS = {'p': ('the palest paving', 'the palest paving (land 1, level 5)'), 'd': ('the darkest floor', 'the darkest floor (land 1, level 1)')}
WORDS = (('on', 'ON'), ('red', 'REDUCED'), ('off', 'OFF'))
WINDOWS = (('wide', 'computer 1920x1080'), ('phoneUpright', 'upright phone 1179x2556'))
ONLY = [x for x in os.environ.get('DK_ONLY', '').split(',') if x]   # DK_ONLY='holy p,holy d': those sheets alone


def shares(const):
    """The painter's own shares of the paint and of the added light, read from its file (never typed here), with the lines they stand on."""
    lines = (ROOT / 'src/world/effects/mutations.ts').read_text().split('\n')
    start = next(i for i, l in enumerate(lines) if l.startswith(f'export const {const} = {{'))
    out = {}
    for i in range(start, len(lines)):
        if lines[i].startswith('} as const'):
            break
        m = re.match(r'\s+(body|glow): ([0-9.]+),', lines[i])
        if m:
            out[m.group(1)] = (m.group(2), i + 1)
    if set(out) != {'body', 'glow'}:
        S.die(f'mutations.ts: the shares of {const} are not found')
    return out


def facts(what, f, word, kind, window):
    j = json.loads(next((S.WORK / f'ws_{what}_{f}_{word}_{kind}').glob('FACTS-*.json')).read_text())
    return [s for s in j['stills'] if s['window'] == window]


def load(what, f, word, kind, still):
    return np.asarray(Image.open(S.WORK / f'ws_{what}_{f}_{word}_{kind}' / Path(still['file']).name).convert('RGB'))


def listed_px(still):
    """What the page listed, in px of the still, about the knight's place of the tick it was laid at: how wide and how high the shapes reach together."""
    k = still['pxPerL']
    wide = high = 0.0
    for l in still['pulse']['laid']:
        sh = l['shape']
        if sh['kind'] == 'box':
            wide, high = max(wide, 2 * sh['w'] * k + 2 * abs(sh['hx']) * 2 * k), max(high, 2 * (2 * abs(sh['hy']) * k) + (2 * sh['w'] * k if sh['hx'] else 0))
        elif sh['kind'] == 'circle':
            wide, high = max(wide, 2 * sh['r'] * k), max(high, 2 * sh['r'] * k)
    return round(wide, 1), round(high, 1)


def case(what, f, window):
    where = f'{what} {f} {window}'
    js = {w: facts(what, f, w, 'shown', window) for w, _ in WORDS}
    jt = {w: facts(what, f, w, 'bare', window) for w, _ in WORDS}
    ticks = [s['tick'] for s in js['on']]
    for key, j in list(js.items()) + [('twin ' + k, v) for k, v in jt.items()]:
        if [s['tick'] for s in j] != ticks:
            S.die(f'{where} {key}: not the same ticks as ON')
        for s, t in zip(j, js['on']):
            if s['knight'] != t['knight'] or s['cut'] != t['cut'] or s['share'] != t['share'] or s['pulse']['laid'] != t['pulse']['laid']:
                S.die(f'{where} {key} tick {s["tick"]}: not the knight\'s place, the share of the tick or the shapes of ON')
    for w, _ in WORDS:
        for s in js[w]:
            if (s.get('flashing') or 'on') != {'on': 'on', 'red': 'reduced', 'off': 'off'}[w] or s.get('hidden'):
                S.die(f'{where} {w}: the still does not say the word, or says a look hidden')
        for s in jt[w]:
            if not s.get('hidden') or (s.get('flashing') or 'on') != {'on': 'on', 'red': 'reduced', 'off': 'off'}[w]:
                S.die(f'{where} twin {w}: the still does not say its look hidden, or not the word')
    n = len(ticks)
    pics = {(w, i): load(what, f, w, 'shown', js[w][i]) for w, _ in WORDS for i in range(n)}
    twins = {(w, i): load(what, f, w, 'bare', jt[w][i]) for w, _ in WORDS for i in range(n)}
    lift = {key: (pics[key].astype(float) - twins[key].astype(float)) @ LUM for key in pics}
    # the step shown: where the shape stands the most off the picture without it under ON
    summed = [float(np.abs(lift[('on', i)]).sum()) for i in range(n)]
    at = int(np.argmax(summed))
    if summed[at] == 0:
        S.die(f'{where}: at no tick shot does ON differ from its twin')
    st = js['on'][at]
    cut = st['cut']
    place = np.any(pics[('on', at)] != twins[('on', at)], axis=2)     # the shape's own place: where ON differs from its twin
    ys, xs = np.nonzero(place)
    kn = st['knight'][0]
    measured = {'widePx': int(xs.max() - xs.min() + 1), 'highPx': int(ys.max() - ys.min() + 1),
                'middleOffKnightPx': [float(round((xs.min() + xs.max() + 1) / 2 + cut[0] - kn['px'], 1)), float(round((ys.min() + ys.max() + 1) / 2 + cut[1] - kn['py'], 1))]}
    lw, lh = listed_px(st)
    if measured['widePx'] > lw + 24 or measured['highPx'] > lh + 24:
        S.die(f'{where}: the place measured on the still ({measured}) is larger than the shapes the page listed ({lw} x {lh} px)')
    same_floor = np.all(twins[('on', at)] == twins[('red', at)], axis=2) & np.all(twins[('on', at)] == twins[('off', at)], axis=2)
    lum = {w: pics[(w, at)].astype(float) @ LUM for w, _ in WORDS}
    over = {w: round(float((lum[w] - lum['on'])[same_floor].max()), 1) for w in ('red', 'off')}
    over_px = {w: int(((lum[w] - lum['on'])[same_floor] > 1.0).sum()) for w in ('red', 'off')}
    # the rule on the still: the added light is gone and nothing is added in its place. A FEW pixels come out lighter without the light than with it (said on the
    # sheet, their count and how much; why is UNKNOWN to this script): more than LIGHTER of the place's pixels and the script dies
    if max(over_px.values()) > LIGHTER * int(place.sum()):
        S.die(f'{where}: {over_px} pixels are lighter under reduced or off than under on (by up to {over} of 255)')
    words = {}
    for w, _ in WORDS:
        if np.array_equal(pics[(w, at)], twins[(w, at)]):
            S.die(f'{where} {w}: the still is equal to its twin without the shape')
        a = np.abs(lift[(w, at)])[place]
        words[w] = {'offMean': round(float(a.mean()), 1), 'offMost': round(float(np.percentile(a, 99)), 1), 'foundShare': round(float((a >= FOUND).mean()), 3),
                    'differPx': int(np.any(pics[(w, at)] != twins[(w, at)], axis=2).sum()),
                    'bySteps': [{'tick': ticks[i], 'offMean': round(float(np.abs(lift[(w, i)])[place].mean()), 1), 'foundShare': round(float((np.abs(lift[(w, i)])[place] >= FOUND).mean()), 3)} for i in range(n)]}
    floor = twins[('on', at)].astype(float) @ LUM
    out = {'tick': st['tick'], 'laidAtTick': st['pulse']['tick'], 'share': st['share'], 'pxPerL': round(st['pxPerL'], 2), 'placePx': int(place.sum()), 'measured': measured, 'listedPx': [lw, lh],
           'floorLum': round(float(floor[place].mean()), 1), 'floorUneven': round(float(floor[place].std()), 1), 'lighterThanOnAtMost': over, 'lighterThanOnPx': over_px,
           'reducedAgainstOffPxDiffer': int((np.any(pics[('red', at)] != pics[('off', at)], axis=2) & same_floor).sum()), 'words': words}
    # the piece at true size: the shape's place and a margin; the close piece: where ON stands the most off its twin
    h, wd = place.shape
    m = 40
    x0, x1, y0, y1 = max(xs.min() - m, 0), min(xs.max() + 1 + m, wd), max(ys.min() - m, 0), min(ys.max() + 1 + m, h)
    if x1 - x0 < 300:
        mid = (x0 + x1) // 2
        x0, x1 = max(mid - 150, 0), min(mid + 150, wd)
    dense = ndimage.uniform_filter(np.abs(lift[('on', at)]), CLOSE, mode='constant')
    cy, cx = np.unravel_index(int(np.argmax(dense)), dense.shape)
    c0x, c0y = min(max(cx - CLOSE // 2, 0), wd - CLOSE), min(max(cy - CLOSE // 2, 0), h - CLOSE)
    out['pieceOnStill'] = [int(x0 + cut[0]), int(y0 + cut[1]), int(x1 + cut[0]), int(y1 + cut[1])]
    out['closeOnStill'] = [int(c0x + cut[0]), int(c0y + cut[1]), int(c0x + CLOSE + cut[0]), int(c0y + CLOSE + cut[1])]

    def close(a):
        return np.repeat(np.repeat(a[c0y:c0y + CLOSE, c0x:c0x + CLOSE], BIG, axis=0), BIG, axis=1)

    true = [('WITHOUT THEM (the twin under on).', twins[('on', at)][y0:y1, x0:x1])]
    big = [('WITHOUT THEM, 300 percent.', close(twins[('on', at)]))]
    side = [(f'bare {where}', true[0][1]), (f'bare close {where}', big[0][1])]
    # REDUCED and OFF lay the same paint: where two pieces are equal pixel for pixel they are shown ONCE and said so (two equal pictures are never set side by side as
    # two). The piece at true size and the close piece are asked each for itself: a body's own white of a hit (the scene's, dimmed under reduced, none under off) may
    # stand in the one and not in the other.
    ONCE = 'REDUCED AND OFF, equal pixel for pixel in this piece (MEASURED), shown once'
    same_true = np.array_equal(pics[('red', at)][y0:y1, x0:x1], pics[('off', at)][y0:y1, x0:x1])
    same_close = np.array_equal(close(pics[('red', at)]), close(pics[('off', at)]))
    out['reducedEqualsOffInThePiece'] = {'trueSize': bool(same_true), 'close': bool(same_close)}
    for w, title in (WORDS[:1] + (('red', ONCE),) if same_true else WORDS):
        v = words[w]
        true.append((f'{title}. MEASURED over their own place: {v["offMean"]:.0f} of 255 off the picture without them in the mean, {v["offMost"]:.0f} at the most; found ({FOUND} or more off) on {v["foundShare"] * 100:.0f} percent of it.', pics[(w, at)][y0:y1, x0:x1]))
        side.append((f'{w} {where}', true[-1][1]))
    for w, title in (WORDS[:1] + (('red', ONCE),) if same_close else WORDS):
        big.append((f'{title}, 300 percent.', close(pics[(w, at)])))
        side.append((f'{w} close {where}', big[-1][1]))
    return out, true, big, side


def lighter(mine):
    px = max(max(c['lighterThanOnPx'].values()) for c in mine)
    if not px:
        return 'under reduced and off no pixel is lighter than under on by more than 1 of 255. '
    most = max(max(c['lighterThanOnAtMost'].values()) for c in mine)
    return f'under reduced and off {px} pixels at the most are lighter than under on by more than 1 of 255 (by {most:.1f} at the most; why any is, UNKNOWN). '


def main():
    if not S.MAIN:
        S.die('DK_MAIN is not set')
    measures = {'main': S.MAIN, 'found': FOUND, 'close': CLOSE, 'cases': {}, 'sheets': []}
    made = []
    for what, (look, const, short, long) in WHATS.items():
        sh = shares(const)
        for f, (fshort, flong) in FLOORS.items():
            if ONLY and f'{what} {f}' not in ONLY:
                continue
            rows, side = [], []
            for window, wtitle in WINDOWS:
                c, true, big, sd = case(what, f, window)
                measures['cases'][f'{what} {f} {window}'] = c
                side += sd
                rows.append((f'{long} on {flong} - {wtitle}, TRUE SIZE, {c["pxPerL"]} px a L; tick {c["tick"]}, laid at tick {c["laidAtTick"]}', true))
                rows.append((f'the same stills, the piece where they stand the most off under ON, {CLOSE} px a side, at 300 PERCENT (each pixel three times a side, nothing made up between)', big))
                v = c['words']
                print(f'{what} {f} {window}: tick {c["tick"]} place {c["placePx"]} px measured {c["measured"]} listed {c["listedPx"]}; floor {c["floorLum"]} uneven {c["floorUneven"]}; '
                      f'off mean on/red/off {v["on"]["offMean"]} / {v["red"]["offMean"]} / {v["off"]["offMean"]}; most {v["on"]["offMost"]} / {v["red"]["offMost"]} / {v["off"]["offMost"]}; '
                      f'found {v["on"]["foundShare"]} / {v["red"]["foundShare"]} / {v["off"]["foundShare"]}; lighter than on at most {c["lighterThanOnAtMost"]} on {c["lighterThanOnPx"]} px; reduced against off {c["reducedAgainstOffPxDiffer"]} px')
                if S.LOOK:
                    look_dir = Path('/tmp/gs/ws_look')
                    look_dir.mkdir(parents=True, exist_ok=True)
                    hh = max(p.shape[0] for _, p in true)
                    Image.fromarray(np.concatenate([np.pad(p, ((0, hh - p.shape[0]), (0, 0), (0, 0))) for _, p in true], axis=1)).save(look_dir / f'{what}-{f}-{window}-true.png')
                    Image.fromarray(np.concatenate([p for _, p in big], axis=1)).save(look_dir / f'{what}-{f}-{window}-close.png')
            least = S.differ(side, f'{what} {f}')
            made.append((what, f, rows, least, sh))
    if S.LOOK:
        (Path('/tmp/gs/ws_look') / 'measures.json').write_text(json.dumps(measures, indent=1))
        print('the rows alone: /tmp/gs/ws_look')
        return
    C = measures['cases']

    def rng(vals, places=0):
        lo, hi = f'{min(vals):.{places}f}', f'{max(vals):.{places}f}'
        return lo if lo == hi else f'{lo} to {hi}'

    for what, f, rows, least, sh in made:
        look, const, short, long = WHATS[what]
        fshort, flong = FLOORS[f]
        faults_file = HERE / f'faults/{what}.txt'
        if not faults_file.exists():
            S.die(f'{faults_file}: the faults are written after the rows are looked at (DK_LOOK=1)')
        faults = [l for l in faults_file.read_text().split('\n') if l.strip()]
        mine = [c for name, c in C.items() if name.startswith(f'{what} {f} ')]
        head = [
            f'{long} by the game\'s own painter (src/world/effects/mutations.ts, {const}: the paint at {sh["body"][0]} of the picture, l.{sh["body"][1]}; the added light at {sh["glow"][0]}, l.{sh["glow"][1]}) under the player\'s Flashing, THE BUILT RULE '
            f'(the lead\'s rulings of Dec 6, 2026, 6:44 PM and 7:09 PM MT; game-plan/GAME-PLAN-settings.md l.36): under ON the paint and, over it, the added light; under REDUCED and under OFF the added light is NOT LAID and the paint stays.',
            f'A STAND-IN: no ride of the dev page reaches this line of the mount, so the page shows the scene the shapes the rules would lay now, with the data\'s numbers (dev.ts, flashHere); the scene is handed the player\'s word and THE GAME\'S OWN PAINTER lays them. '
            f'The page\'s own ride in a crowd on {flong}, seed 20261202, no interface, the main\'s own pack of pictures, main {S.MAIN[:8]}. WITHOUT THEM: the same tick with the shapes of this look painted by nothing. '
            f'The step shown: of the six ticks shot after the shapes are laid, the one where they stand the most off under ON.',
            f'MEASURED on the drawn stills, {len(mine) * 36} read (three words and their twins, two windows, six ticks): the six of a case are the same ticks with the knight on the same pixel and the same shapes laid; no still shown equals its twin; '
            f'no two pictures set side by side are equal (the least differ by {least:,} px); ' + lighter(mine) +
            f'THEIR PLACE, where ON differs from its twin: ' + '; '.join(f'{c["measured"]["widePx"]} px wide and {c["measured"]["highPx"]} high (the shapes the page listed reach {c["listedPx"][0]:.0f} by {c["listedPx"][1]:.0f}), its middle {c["measured"]["middleOffKnightPx"][0]:+.1f} px across and {c["measured"]["middleOffKnightPx"][1]:+.1f} px down off the knight\'s point of that still '
                                                                    f'(they lie where they were laid and he rides on)' for c in mine) + '.',
            f'HOW FAR THEY STAND OFF THE PICTURE WITHOUT THEM, in the mean over their own place, of 255 (FOUND, a PICK of the script: {FOUND} or more): ON {rng([c["words"]["on"]["offMean"] for c in mine])}, found on {rng([c["words"]["on"]["foundShare"] * 100 for c in mine])} percent of it; '
            f'REDUCED {rng([c["words"]["red"]["offMean"] for c in mine])}, found on {rng([c["words"]["red"]["foundShare"] * 100 for c in mine])} percent; OFF {rng([c["words"]["off"]["offMean"] for c in mine])}, found on {rng([c["words"]["off"]["foundShare"] * 100 for c in mine])} percent. '
            f'The floor\'s own unevenness in that place: {rng([c["floorUneven"] for c in mine])} of 255.',
            S.LINE,
        ]
        im = S.build_sheet(f'{short} under Flashing, the built rule, on {fshort}', head, rows, faults)
        name, size = S.save(im, f'Dusk Knight - {short} under Flashing, the built rule, on, reduced and off, {fshort}, computer and upright phone at true size and 300 percent, a stand-in - main {S.MAIN[:8]}')
        measures['sheets'].append({'file': name, 'bytes': size, 'leastDiffer': least})
    (S.OUT / 'measures.json').write_text(json.dumps(measures, indent=1) + '\n')


if __name__ == '__main__':
    main()
