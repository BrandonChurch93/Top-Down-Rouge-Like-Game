#!/usr/bin/env python3
"""THE WING SWEEP'S LIGHT AGAINST THE KNIGHT'S WING'S BEAT, ONE SHEET, NOTHING BUILT (the lead's order of Dec 7, 2026, 2:32 AM MT:
"the wing sweeps light is on for 7 steps and the wings ruled beat is 42 (spread from 11): the wing stands open 35 steps after the
light has gone ... ONE SHEET, nothing built: the light as built beside one or two offers that let it last toward the wings spread
(a longer fade of the crescents, or a second fainter pass), at the gallop and standing, the computer at true size, with flashing
reduced beside it.").

NOTHING HERE IS BUILT. The wings' two boxes are laid by the dev page alone (src/world/effects/dev/dev.ts, `wingsLast`), as the rules
lay them (src/sim/weapons/mutation.ts, `holy`: across his way forward, the data's reach and width). AS BUILT is the game's own
painter over the scene's own kept steps; the two offers are painted by the page. The knight's wing itself is NOT on this tree and
is NOT SHOWN: its beat is read by name (wings_last_beat.py) and drawn as a ruler.

  the stills: bash assets-src/fx-flare/wings_last_stills.sh <the rig's copy>          (WL_FLOOR=d: the darkest floor)
  DK_MAIN=<the main under the tree> DK_HEAD=<the head the stills were made on> DK_RIG=<the rig's copy> DK_RIG_SHA=<the head it was read from>
    [DK_FLOORS=pd] [DK_RIDES=gs] [DK_LOOK=1] python3 -u assets-src/fx-flare/wings_last_sheet.py
    DK_LOOK=1: the sheets to /tmp/gs/wl/look and the measures to /tmp/gs/wl, no proof file

PROVES before it writes, on the DRAWN stills, and dies otherwise:
  the jobs of a ride are ONE ride (the same ticks, his place of the state and the cut piece the same);
  standing he stands (his place the same at every still) and at the gallop his place moves between every two stills;
  AS BUILT is lit (unlike the twin with nothing laid) at every step to the scene's kept steps and equal to the twin PIXEL FOR PIXEL after;
  standing, each offer is equal to AS BUILT pixel for pixel to the kept steps;
  THE LONGER FADE is lit at every shot step after them to the step before the wing closes, never stronger than at the shot step before, and
  equal to the twin from the closing on; THE SECOND PASS is equal to the twin between the two passes, lit from the spread's first step to
  the step before the closing, equal to the twin after;
  under REDUCED every still that is lit under ON is unlike the same still under ON;
  no two cells set side by side are equal pixel for pixel, and each offer's row is unlike AS BUILT's at a step shown.
MEASURES on the drawn stills: the lit px, how far they stand off the twin, where the light's middle lies off his ground point (0
wanted, standing), how far its long axis is turned off the line across his way (0 wanted), and how far it reaches (the rules' length).
"""
import importlib.util
import json
import math
import os
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
_spec = importlib.util.spec_from_file_location('pyre_sheet', ROOT / 'assets-src/fx-pyre/sheet.py')
S = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(S)
S.OUT = HERE / 'proof'
_bspec = importlib.util.spec_from_file_location('wings_last_beat', HERE / 'wings_last_beat.py')
B = importlib.util.module_from_spec(_bspec)
_bspec.loader.exec_module(B)

HEAD = os.environ.get('DK_HEAD', '')
RIG = os.environ.get('DK_RIG', '')
RIG_SHA = os.environ.get('DK_RIG_SHA', '')
FLOORS = [('p', 'wl', 'the palest paving', '1.5'), ('d', 'wld', 'the darkest floor', '1.1')]
RIDES = [r for r in [('g', 'AT THE GALLOP'), ('s', 'STANDING')] if r[0] in os.environ.get('DK_RIDES', 'gs')]   # DK_RIDES=g|s: one ride's stills alone on the disk at a time
WAYS = [('built', 'AS BUILT'), ('fade', 'OFFER A, THE LONGER FADE'), ('second', 'OFFER B, A SECOND FAINTER PASS')]
SEEN = 8            # PICK of this script: a px the light changes by this much of 255 or more is counted as one an eye may catch
HALF_W, UP, DOWN = 112, 190, 190   # PICK of this script: a cell's sides about his ground point, px of the still: half its width, above him, below him (the script dies if the light leaves the cell)
GOLD = (255, 220, 130)


def kept_steps():
    """The steps the scene keeps a one-tick shape after its tick: SHAPE_KEPT_S of src/scenes/level/kinds.ts times the data's steps a second."""
    import re
    m = re.search(r'export const SHAPE_KEPT_S = ([0-9.]+);', (ROOT / 'src/scenes/level/kinds.ts').read_text())
    if not m:
        S.die('SHAPE_KEPT_S is not in src/scenes/level/kinds.ts')
    return round(float(m.group(1)) * S.setting('sim_step_hz')), m.group(1)


def job(prefix, ride, way, word):
    d = S.WORK / f'{prefix}_{ride}_{way}_{word}'
    fs = sorted(d.glob('FACTS-*.json'))
    if not fs:
        S.die(f'{d.name}: no stills')
    j = json.loads(fs[0].read_text())
    return d, [s for s in j['stills'] if 'cut' in s], j['laidAt']


def load(d, s):
    return np.asarray(Image.open(d / Path(s['file']).name).convert('RGB')).astype(np.int16)


def him(s):
    return s['riderAt']['px'] - s['cut'][0], s['riderAt']['py'] - s['cut'][1]


def light(a, z, s, across):
    """What the light changes on a still against its twin with nothing laid."""
    d = np.abs(a - z).max(axis=2)
    lit = d > 0
    out = {'px': int(lit.sum()), 'seenPx': int((d >= SEEN).sum()), 'off': 0.0, 'sum': int(d.sum())}
    if not lit.any():
        return out
    out['off'] = round(float(d[lit].mean()), 1)
    ys, xs = np.nonzero(lit)
    w = d[lit].astype(float)
    rx, ry = him(s)
    dx, dy = xs - rx, ys - ry
    out['box'] = [int(dx.min()), int(dy.min()), int(dx.max()), int(dy.max())]
    # the middle of the light's bounds: where it lies about him, whatever of it bodies cover
    out['boundsMiddle'] = [round(float(dx.min() + dx.max()) / 2, 1), round(float(dy.min() + dy.max()) / 2, 1)]
    cx, cy = float((dx * w).sum() / w.sum()), float((dy * w).sum() / w.sum())
    out['middle'] = [round(cx, 1), round(cy, 1)]
    # the long axis of the light about its own middle, against the line across his way
    ux, uy = dx - cx, dy - cy
    sxx, syy, sxy = float((w * ux * ux).sum()), float((w * uy * uy).sum()), float((w * ux * uy).sum())
    ang = 0.5 * math.atan2(2 * sxy, sxx - syy)
    want = math.atan2(across[1], across[0])
    turn = math.degrees(ang - want)
    while turn > 90:
        turn -= 180
    while turn <= -90:
        turn += 180
    out['axisOffAcrossDeg'] = round(turn, 1)
    seen = d >= SEEN
    if seen.any():
        ys2, xs2 = np.nonzero(seen)
        out['reachPx'] = round(float(np.abs((xs2 - rx) * across[0] + (ys2 - ry) * across[1]).max()), 1)
    return out


def cell(a, s):
    rx, ry = him(s)
    x0, y0 = int(round(rx)) - HALF_W, int(round(ry)) - UP
    if x0 < 0 or y0 < 0 or x0 + 2 * HALF_W > a.shape[1] or y0 + UP + DOWN > a.shape[0]:
        S.die(f'{s["file"]}: the cell leaves the cut piece')
    return a[y0:y0 + UP + DOWN, x0:x0 + 2 * HALF_W].astype(np.uint8)


def wing_state(beat, age):
    name = beat['rest']
    for n, e in beat['states']:
        if age >= e:
            name = n
    if age >= beat['steps']:
        return beat['rest']
    return 'closing' if name == 'opening' and age >= beat['close'] else name


def ruler(beat, kept, rows, width):
    """The wing's beat, a box a step, and under it the light of each way as MEASURED on the stills shot (a filled box: lit, the fuller the stronger; an empty box: dark; a dot: not shot)."""
    f, fb = S.label_font(14), S.label_font(14, True)
    n = beat['steps']
    bw = (width - 2) // n
    im = Image.new('RGB', (width, 30 + 44 + 14 + len(rows) * 44), S.BG)
    d = ImageDraw.Draw(im)
    tone = {'opening': (112, 104, 84), 'spread': (214, 196, 140), 'closing': (112, 104, 84)}
    y = 0
    d.text((0, y), 'THE KNIGHT\'S WING (his painter\'s beat, NOT SHOWN): a box a step of the rules, from the step the light is laid', font=fb, fill=S.INK)
    y += 22
    for k in range(n):
        st = wing_state(beat, k)
        d.rectangle((k * bw, y, k * bw + bw - 2, y + 22), fill=tone[st])
    for st, a, b in (('opening', 0, beat['spread'] - 1), ('SPREAD', beat['spread'], beat['close'] - 1), ('closing', beat['close'], n - 1)):
        t = f'{st} {a} to {b}'
        d.text((a * bw + ((b - a + 1) * bw - d.textlength(t, font=fb)) / 2, y + 3), t, font=fb, fill=(20, 20, 24))
    y += 26
    for k in range(n):
        if k % 5 == 0 or k in (kept, kept + 1, beat['spread'], beat['close'], n - 1):
            t = str(k)
            d.text((k * bw + (bw - 2 - d.textlength(t, font=f)) / 2, y), t, font=f, fill=S.DIM_INK)
    y += 22
    top = max((m['sum'] for _, ms in rows for m in ms.values()), default=1) or 1
    for title, ms in rows:
        d.text((0, y), title, font=f, fill=S.INK)
        y += 19
        for k in range(n):
            x0 = k * bw
            if k not in ms:
                d.ellipse((x0 + bw // 2 - 2, y + 8, x0 + bw // 2 + 1, y + 11), fill=(90, 90, 96))
                continue
            d.rectangle((x0, y, x0 + bw - 2, y + 19), outline=(120, 116, 104))
            if ms[k]['px']:
                h = max(2, round(18 * (ms[k]['sum'] / top) ** 0.5))
                d.rectangle((x0 + 1, y + 19 - h, x0 + bw - 3, y + 18), fill=GOLD)
        y += 25
    return np.asarray(im)


def case(prefix, ride, beat, kept):
    where = f'{prefix} {ride}'
    out = {'ways': {}, 'reduced': {}}
    pics = {}
    nd, none, at = job(prefix, ride, 'none', 'on')
    ages = [s['tick'] - at for s in none]
    out['laidAtTick'], out['ages'], out['pxPerL'] = at, ages, round(none[0]['pxPerL'], 2)
    zs = {'on': [load(nd, s) for s in none]}
    rd, rnone, _ = job(prefix, ride, 'none', 'red')
    zs['red'] = [load(rd, s) for s in rnone]
    places = [(s['riderAt']['x'], s['riderAt']['y']) for s in none]
    if ride == 's':
        if any(p != places[0] for p in places):
            S.die(f'{where}: he does not stand: his place of the state changes over the stills')
        out['stands'] = True
    else:
        steps = [math.hypot(places[i + 1][0] - places[i][0], places[i + 1][1] - places[i][1]) / (ages[i + 1] - ages[i]) for i in range(len(places) - 1)]
        if min(steps) <= 0:
            S.die(f'{where}: he does not move between two stills')
        hz = S.setting('sim_step_hz')
        out['speedLs'] = [round(min(steps) * hz, 2), round(max(steps) * hz, 2)]
        out['speedPxStep'] = [round(min(steps) * none[0]['pxPerL'], 1), round(max(steps) * none[0]['pxPerL'], 1)]
    way0 = None
    for word in ('on', 'red'):
        zj = none if word == 'on' else rnone
        for way, _ in WAYS:
            d, js, at2 = job(prefix, ride, way, word)
            if at2 != at or [s['tick'] - at for s in js] != ages:
                S.die(f'{where} {way} {word}: not the ticks of the twin')
            w = js[0]['wingsLast']
            if w['way'] != way or w['spread'] != beat['spread'] or w['out'] != beat['close'] or w['keptSteps'] != kept:
                S.die(f'{where} {way} {word}: the page was not told this way and the beat\'s steps ({w})')
            way0 = way0 or w['wayForward']
            if w['wayForward'] != way0:
                S.die(f'{where} {way} {word}: not the way forward of the other jobs')
            across = (-way0['y'], way0['x'])
            ms = {}
            for i, s in enumerate(js):
                t = zj[i]
                if s['cut'] != t['cut'] or s['riderAt'] != t['riderAt'] or s['riderAt'] != none[i]['riderAt']:
                    S.die(f'{where} {way} {word} age {ages[i]}: not his place or the piece of the twin: not one ride')
                a = load(d, s)
                pics[(way, word, ages[i])] = (a, s)
                ms[ages[i]] = light(a, zs[word][i], s, across)
            (out['ways'] if word == 'on' else out['reduced'])[way] = ms
    out['wayForward'] = way0
    out['secondShare'] = w['second']
    b, f, sec = (out['ways'][k] for k in ('built', 'fade', 'second'))
    # AS BUILT: lit to the kept steps, the twin after
    for a in ages:
        if a <= kept and not b[a]['px']:
            S.die(f'{where}: AS BUILT is not lit at age {a}')
        if a > kept and b[a]['px']:
            S.die(f'{where}: AS BUILT is lit at age {a}, after the scene\'s kept steps')
    out['builtLitAges'] = [a for a in ages if b[a]['px']]
    # the offers against AS BUILT to the kept steps
    for way, ms in (('fade', f), ('second', sec)):
        same = [a for a in ages if a <= kept and np.array_equal(pics[(way, 'on', a)][0], pics[('built', 'on', a)][0])]
        out.setdefault('equalToBuiltAges', {})[way] = same
        if ride == 's' and same != [a for a in ages if a <= kept]:
            S.die(f'{where} {way}: standing, the offer is not AS BUILT pixel for pixel to the kept steps (equal at {same})')
    # the longer fade
    last = None
    for a in ages:
        if kept < a < beat['close']:
            if not f[a]['px']:
                S.die(f'{where}: the longer fade is dark at age {a}')
            if last is not None and f[a]['sum'] > last:
                S.die(f'{where}: the longer fade is stronger at age {a} than at the shot step before')
            last = f[a]['sum']
        if a >= beat['close'] and f[a]['px']:
            S.die(f'{where}: the longer fade is lit at age {a}, in the closing')
    # the second pass
    for a in ages:
        if kept < a < beat['spread'] and sec[a]['px']:
            S.die(f'{where}: the second pass is lit at age {a}, between the passes')
        if beat['spread'] <= a < beat['close'] and not sec[a]['px']:
            S.die(f'{where}: the second pass is dark at age {a}')
        if a >= beat['close'] and sec[a]['px']:
            S.die(f'{where}: the second pass is lit at age {a}, in the closing')
    first = max(sec[a]['sum'] for a in ages if a <= kept)
    again = max(sec[a]['sum'] for a in ages if a >= beat['spread'])
    out['secondPassPeakOfFirst'] = round(again / first, 2)
    # under Reduced
    for way, _ in WAYS:
        for a in ages:
            if out['ways'][way][a]['px'] and np.array_equal(pics[(way, 'red', a)][0], pics[(way, 'on', a)][0]):
                S.die(f'{where} {way} age {a}: the still under Reduced is the still under ON pixel for pixel')
    return out, pics


def main():
    if not S.MAIN or not HEAD or not RIG or not RIG_SHA:
        S.die('DK_MAIN, DK_HEAD, DK_RIG, DK_RIG_SHA: say the main, the head, the rig\'s copy and the head it was read from')
    beat = B.beat_of(RIG)
    kept, kept_s = kept_steps()
    reach_l = S.setting('rider_body_radius_L') + S.setting('mutation_holy_wings_of_light')[1]
    kinds = (ROOT / 'src/scenes/level/kinds.ts').read_text().split('\n')
    cap_at = next((i + 1 for i, l in enumerate(kinds) if 'GROUND_SHAPE_LOOKS' in l and 'export const' in l), 0)
    plan = (ROOT / 'game-plan/BALANCE-weapons.md').read_text().split('\n')
    cap_plan = next((i + 1 for i, l in enumerate(plan) if '`weapon_ground_alpha_max`' in l and 'never draw above this opacity anywhere' in l), 0)
    if not cap_at or not cap_plan:
        S.die('the ground looks\' list or the plan\'s line of the cap is not where it is read')
    cap_max = S.setting('weapon_ground_alpha_max')
    measures = {'main': S.MAIN, 'head': HEAD, 'rigReadFrom': RIG_SHA, 'beat': beat, 'keptSteps': kept, 'picksOfTheScript': {'seen': SEEN, 'cell': {'halfWidth': HALF_W, 'up': UP, 'down': DOWN}}, 'cases': {}, 'sheets': []}
    # one sheet a floor and a ride (a sheet of both rides stood far over the cap of a proof's bytes): AS BUILT at its own steps and the first dark one,
    # each offer at four steps of the spread; the last cell of each row is the same way under Flashing: Reduced
    shown_of = {'built': [kept // 2, kept, kept + 1]}
    shown_of['fade'] = shown_of['second'] = [beat['spread'], beat['spread'] + 5, beat['spread'] + 15, beat['close'] - 1]
    # under Reduced: AS BUILT at the step of its whole crescents, each offer at a step of the spread
    red_at = {'built': kept // 2, 'fade': beat['spread'] + 5, 'second': beat['spread'] + 15}
    faults_file = HERE / 'faults' / 'wings-last.txt'
    if not faults_file.exists() and not S.LOOK:
        S.die('the faults are not written')
    faults = [l for l in faults_file.read_text().split('\n') if l.strip()] if faults_file.exists() else ['(the faults are not written yet)']
    for fkey, prefix, floor, level in [x for x in FLOORS if x[0] in os.environ.get('DK_FLOORS', 'pd')]:
        width = (len(shown_of['fade']) + 1) * 2 * HALF_W + len(shown_of['fade']) * 14
        for ride, rname in RIDES:
            rows = []
            m, pics = case(prefix, ride, beat, kept)
            measures['cases'][f'{fkey} {ride}'] = m
            k = m['pxPerL']
            b = m['ways']['built']
            whole = b[kept // 2]
            if ride == 'g':
                lag = (f' THE BUILT LIGHT IS LEFT BEHIND: he rides on at {m["speedPxStep"][0]} to {m["speedPxStep"][1]} px a step and the kept light stands where it was laid; MEASURED the middle of its bounds lies '
                       f'{b[kept // 2]["boundsMiddle"][0]:+} px along the picture off his ground point at age {kept // 2} and {b[kept]["boundsMiddle"][0]:+} px at age {kept} (an offer\'s: {m["ways"]["fade"][kept]["boundsMiddle"][0]:+} px at age {kept}). The two offers are laid anew at his place every step (my pick: a light that '
                       f'lasts must ride with him), so at the gallop they are AS BUILT pixel for pixel only at the ages {m["equalToBuiltAges"]["fade"]}.')
            else:
                lag = (f' MEASURED at age {kept // 2} (the whole crescents): the middle of the light\'s bounds {whole["boundsMiddle"][0]:+}, {whole["boundsMiddle"][1]:+} px off his ground point (0 wanted; the light lies under him and the crowd, so the weight of what is seen lies '
                       f'{whole["middle"][0]:+}, {whole["middle"][1]:+} px off him), its long axis {whole["axisOffAcrossDeg"]:+} degrees off the line '
                       f'across his way (0 wanted), its far end {whole.get("reachPx", 0)} px from him (the rules\' length {reach_l:.2f} L = {reach_l * k:.1f} px). Each offer is AS BUILT pixel for pixel at the ages {m["equalToBuiltAges"]["fade"]}.')
            wf = m['wayForward']
            rows.append((f'{rname}, {floor}: the light laid at tick {m["laidAtTick"]}; his way forward {wf["x"]:+.2f}, {wf["y"]:+.2f} (the boxes lie across it, as the rules lay them).' + lag,
                         [('the beat and the light over it, MEASURED on the stills shot (a filled box: lit, the fuller the stronger; an empty box: dark, equal to the still with nothing laid pixel for pixel; a dot: no still shot)',
                           ruler(beat, kept, [(f'{name}, ON' + (f': lit at the ages {m["builtLitAges"][0]} to {m["builtLitAges"][-1]}, dark from {kept + 1}' if way == 'built' else ''), m['ways'][way]) for way, name in WAYS], width))]))
            for way, name in WAYS:
                ms = m['ways'][way]
                cells = []
                for a in shown_of[way]:
                    x = ms[a]
                    bx = x.get('box')
                    if bx and (bx[0] < -HALF_W or bx[2] >= HALF_W or bx[1] < -UP or bx[3] >= DOWN):
                        S.die(f'{prefix} {ride} {way} age {a}: the light leaves the cell ({bx})')
                    cap = f'age {a}, wing {wing_state(beat, a)}: ' + (f'{x["px"]} px lit ({x["seenPx"]} by {SEEN} or more), {x["off"]} off' if x['px'] else 'DARK')
                    cells.append((cap, cell(pics[(way, 'on', a)][0], pics[(way, 'on', a)][1])))
                a = red_at[way]
                x = m['reduced'][way][a]
                red = cell(*pics[(way, 'red', a)])
                if np.array_equal(red, cell(*pics[(way, 'on', a)])):
                    S.die(f'{prefix} {ride} {way} age {a}: the still under Reduced equals the one under On pixel for pixel')
                cells.append((f'FLASHING REDUCED, age {a}: ' + (f'{x["px"]} px, {x["seenPx"]} by {SEEN} or more, {x["off"]} off' if x['px'] else 'NOTHING LAID'), red))
                S.differ(cells, f'{prefix} {ride} {way}')
                if way != 'built':
                    # the offer's row against AS BUILT's stills of the same steps (not shown: they are dark): not equal pixel for pixel at any step the offer is lit at
                    same = [a for a in shown_of[way] if np.array_equal(cell(*pics[(way, 'on', a)]), cell(*pics[('built', 'on', a)]))]
                    if any(ms[a]['px'] for a in same) or len(same) == len(shown_of[way]):
                        S.die(f'{prefix} {ride} {way}: the row is AS BUILT\'s pixel for pixel at the steps {same}')
                if way == 'built':
                    dark = [a for a in m['ages'] if a > kept]
                    if any(ms[a]['px'] for a in dark):
                        S.die(f'{prefix} {ride}: AS BUILT is lit past its kept steps')
                    t = (f'{rname}, {name}, ON (the game\'s own painter, the scene\'s kept steps): lit {len(m["builtLitAges"])} steps, the wing then stands {beat["steps"] - kept - 1} steps with no light. MEASURED: at every later step shot '
                         f'({dark[0]} to {dark[-1]}, {len(dark)} stills) the still equals the one with nothing laid pixel for pixel; those are not shown.' + f' THE LAST CELL: the same under Flashing: Reduced (the built rule: no light laid, the paint stays at its own share), at age {red_at[way]}; MEASURED: it differs from its still under On.')
                elif way == 'fade':
                    lastseen = max((a for a in m['ages'] if ms[a]['seenPx']), default=None)
                    t = (f'{rname}, {name}, ON: the sweep as built, then the whole crescents stay and thin from what the built light ends at to nothing at the step the wing begins to close ({beat["close"]}). '
                         f'MEASURED: lit at every shot step to {beat["close"] - 1}; the last shot step with a px changed by {SEEN} or more: {lastseen}.' + f' THE LAST CELL: the same under Flashing: Reduced (the built rule: no light laid, the paint stays at its own share), at age {red_at[way]}; MEASURED: it differs from its still under On.')
                else:
                    t = (f'{rname}, {name}, ON: the sweep as built, dark, then from the spread\'s first step ({beat["spread"]}) the same sweep once more at {m["secondShare"]} of its strength, run over the spread and thinned to nothing at '
                         f'the step the wing begins to close. MEASURED: dark at the shot steps between; the second pass at its strongest stands {m["secondPassPeakOfFirst"]} of the first\'s (summed over its px).' + f' THE LAST CELL: the same under Flashing: Reduced (the built rule: no light laid, the paint stays at its own share), at age {red_at[way]}; MEASURED: it differs from its still under On.')
                rows.append((t, cells))
            head = [
                f'ONE SHEET OF FOUR (two floors, two rides), NOTHING BUILT (the lead\'s order of Dec 7, 2026, 2:32 AM MT). {floor.capitalize()} (level {level}), the computer (1920x1080) at the closer view, every cell at 100 percent of the still, '
                f'{UP} px above his ground point to {DOWN} below, {HALF_W} to each side; seed 20261202; the page\'s rider with the Lance rides at a crowd from tick 900' + (' and is halted at tick 950.' if ride == 's' else '.'),
                f'THE TREE: main {S.MAIN[:8]} under the effects\' head {HEAD[:8]}. A STAND-IN: no ride of the page reaches the holy line, so the dev page lists the wings\' two boxes as the rules lay them (they hurt nobody). AS BUILT is painted by '
                f'the game\'s own painter and kept by the scene\'s own {kept} steps ({kept_s} s, src/scenes/level/kinds.ts SHAPE_KEPT_S); the two offers are painted by the page alone (src/world/effects/dev/dev.ts, wingsLast).',
                f'THE WING\'S BEAT, read by name and NOT SHOWN (the wing\'s picture is the knight painter\'s, on his head {RIG_SHA[:8]}, not on this tree): the cue {beat["cue"]} of src/data/sound.json, {beat["cueS"]} s, times the data\'s {beat["hz"]} steps a second = '
                f'{beat["steps"]} steps; his shares {", ".join(f"{n} {s}" for n, s in beat["shares"])} (STATED by him, ruled by the lead): spread from step {beat["spread"]}, closing from {beat["close"]}, folded at {beat["steps"]}. '
                f'By his mail the beat begins on the tick the rules lay the boxes: age 0 here.',
                f'THE BUILT LIGHT ENDS AT 0.45 OF ITS STRENGTH AND IS THEN GONE (src/world/effects/greatsword.ts, SWING.fadeTo): it does not thin to nothing. Offer A goes on from there. MY PICKS in the offers: the light ends at the step the wing '
                f'begins to close, not at the fold; the second pass at {m["secondShare"]} of the first; both ride with him.',
                f'UNDER THE CAP: the look lies in the ground looks\' one capped layer (src/scenes/level/kinds.ts l.{cap_at}, GROUND_SHAPE_LOOKS), shown at no more than the plan\'s weapon_ground_alpha_max = {cap_max} (game-plan/BALANCE-weapons.md l.{cap_plan}), so '
                f'what is seen does not follow the share laid: a first run of this sheet with the second pass at a half stood 0.79 to 0.93 of the first (MEASURED then, summed over its px); the pick is a quarter now. The offers are shown in that same layer.',
                '"Off": the mean distance of the largest channel, of 255, over the px the light changes, against the same still with nothing laid (the twin, one ride). Under each cell: the px the light changes at all, and those it changes by '
                f'{SEEN} or more.',
                'NOT OF THE LIGHT: the white shape of the knight at some steps is the scene\'s white of a hit by the crowd; a streak of fire at his lance is the Lance\'s own thrust.',
                S.LINE,
            ]
            what = 'at the gallop' if ride == 'g' else 'standing'
            stem = f'Dusk Knight - The wing sweeps light against the wings beat, as built beside a longer fade and a second pass, {what}, {floor}, computer, nothing built - main {S.MAIN[:8]} under {HEAD[:8]}'
            im = S.build_sheet(f'The wing sweep\'s light and the wing\'s beat. {rname.capitalize()}, {floor}. Nothing built.', head, rows, faults)
            if S.LOOK:
                Path('/tmp/gs/wl/look').mkdir(parents=True, exist_ok=True)
                import io
                bb = io.BytesIO(); im.save(bb, 'PNG', optimize=True)
                Path(f'/tmp/gs/wl/look/wingslast_{fkey}_{ride}.png').write_bytes(bb.getvalue())
                print('look', fkey, ride, im.size, len(bb.getvalue()))
            else:
                name, size = S.save(im, stem)
                if not name.endswith('.png'):
                    S.die(f'{name}: over the cap as a PNG')
                measures['sheets'].append({'file': name, 'bytes': size})
    target = Path('/tmp/gs/wl/wings-last-measures.json') if S.LOOK else HERE / 'proof' / 'wings-last-measures.json'
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(json.dumps(measures, indent=1) + '\n')
    print('measures:', target)


if __name__ == '__main__':
    main()
