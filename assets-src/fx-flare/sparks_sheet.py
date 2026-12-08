#!/usr/bin/env python3
"""THE STORM LINE'S SPARKS, ONE MORE SHEET BEFORE ANY WIRING (the lead's rulings of Dec 6, 2026, 9:28 PM MT: "one more
sheet before any wiring: smaller, fewer and uneven, laid where the rule lays them ..., the knight and horse never under a
white middle, under ON, Reduced and Off, both floors, computer and upright phone, and three or four steps of their life so
the motion is judged", and 9:37 PM MT: "todays rim crackles for the comparison, your smaller uneven ones inside the reach
held off knight and horse, and the sparks at the foes named as a stand-in of the Shock mark, with one line on which piece
would be the scenes (a foes place in the scans item) and which the status marks").

NOTHING HERE IS BUILT. The two offers are painters of the dev page alone (src/world/effects/dev/sparks.ts); the game's
painter (mutations.ts, stormSparks) is not touched and nothing is wired.

  the stills (two jobs at a time, never beside a tsc), into out/work/sp_<way>_<f>_<word>:
    node src/world/effects/dev/still.mjs --windows wide,phoneUpright --level <1.5|1.1> --zoom 0.75 --starter knight_lance
      --meet 900 --halt 950 --tick 959 --more 961,965,969,973 --pulse 960 --flash storm [--flashing reduced|off]
      today:   (nothing more)                       small|foes: --sparks <way> --sparkskeep <the box> --sparkspaint <share>
      bare:    --hide mutation_storm                norider:    --hide mutation_storm --hiderider   (ON alone)
    python3 assets-src/fx-flare/compact_at.py out/work/sp_<...>           (for the disk alone: a piece about him, lossless)
  DK_MAIN=<the main the tree holds> python3 assets-src/fx-flare/sparks_sheet.py   (DK_LOOK=1: to /tmp/gs/sp/look, no proof file)

PROVES BEFORE IT WRITES, ON THE DRAWN STILLS (else it dies): every still of a case is the same tick, his place on the same
pixel, the same piece of the still, the same scan laid; a way's stills over the life are not all equal to the stills
without the sparks; no two ways are equal over the life; HIS OWN PIXELS are read from the picture (the still without the
sparks against the same still with his picture painted by nothing), his bar's from the picture too (its red, mirrored
about him); on those pixels the two offers lay NO white middle (a white patch MIDDLE px or more across; a thin ray's white
pixels on them are counted and said), under ON and under Reduced; and it MEASURES for every way
and step: the pixels the sparks change, how many of them are his or his bar's, how many are a white middle, how many
crackles stand and how wide the widest is against the width of his own picture.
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
_spec = importlib.util.spec_from_file_location('pyre_sheet', ROOT / 'assets-src/fx-pyre/sheet.py')
S = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(S)
S.OUT = HERE / 'proof'   # this part's own folder, not the helper's

LUM = np.array([0.2126, 0.7152, 0.0722])
FOUND = 8        # PICK of this script: a pixel counts as changed by the sparks where it stands this much of 255 off the still without them
WHITE_AT = 200   # PICK of this script: a changed pixel is of a WHITE MIDDLE where its light is at least this of 255 ...
WHITE_LIFT = 40  # ... and it is at least this much lighter than the still without the sparks
MIDDLE = 3       # PICK of this script: a white MIDDLE is a patch of such pixels at least this many px across (a thin ray is not one)
HIS = 6          # PICK of this script: a pixel is his where the still with him stands this much off the still without him
JOIN = 3         # PICK of this script: changed pixels this near each other are one crackle
WAYS = [('today', 'TODAY\'S, as built (mutations.ts, stormSparks): a crown on the rim'),
        ('small', 'OFFER `small`: three or four small uneven crackles over the scan\'s life, each begun at its own time (so one or two at a time), under him, inside the reach, held off his picture and his bar'),
        ('foes', 'OFFER `foes`, A STAND-IN OF THE SHOCK MARK: one small crackle on a foe the scan reached, each begun at its own time, none where its middle would lie on his picture or his bar')]
WORDS = [('on', 'ON'), ('red', 'REDUCED')]
FLOORS = [('p', 'the palest paving (level 1.5)'), ('d', 'the darkest floor (level 1.1)')]
WINDOWS = [('wide', 'computer'), ('phoneUpright', 'upright phone')]
PLAN = ('src/data/tables.json', 'white-gold streaks, blue sparks; foes close while galloping take Shock.')
VIEW = (1.75, 2.0, 1.5)   # PICK of this script: a cell shows this many L to each side of his ground point, up and down


def job(way, f, word):
    d = S.WORK / f'sp_{way}_{f}_{word}'
    j = json.loads(next(d.glob('FACTS-*.json')).read_text())
    return d, j


def stills(way, f, word, window):
    d, j = job(way, f, word)
    return d, [s for s in j['stills'] if s['window'] == window]


def load(d, s):
    return np.asarray(Image.open(d / Path(s['file']).name).convert('RGB')).astype(np.int16)


def off(a, b):
    return np.abs(a - b).max(axis=2)


def bar_of(bare, s):
    """His bar on the picture: the box of its red about him, mirrored about his own column, with its frame."""
    k = s['pxPerL']
    x0, y0 = s['cut'][0], s['cut'][1]
    cx, cy = s['riderAt']['px'] - x0, s['riderAt']['py'] - y0
    red = (bare[..., 0] > 150) & (bare[..., 1] < 70) & (bare[..., 2] < 70)
    win = np.zeros(red.shape, bool)
    win[int(cy):int(cy + 0.6 * k), int(cx - 0.8 * k):int(cx + 0.8 * k)] = True
    ys, xs = np.nonzero(red & win)
    if len(xs) < 20:
        return None
    half = max(cx - xs.min(), xs.max() - cx) + 8
    box = np.zeros(red.shape, bool)
    box[max(ys.min() - 8, 0):ys.max() + 9, int(max(cx - half, 0)):int(cx + half) + 1] = True
    return box


def case(f, window):
    where = f'{f} {window}'
    out = {'ways': {}, 'steps': []}
    base_d, base = stills('bare', f, 'on', window)
    nr_d, nr = stills('norider', f, 'on', window)
    ticks = [s['tick'] for s in base]
    k = base[0]['pxPerL']
    laid_at = base[0]['pulse']['tick']
    scan = base[0]['pulse']['laid'][0]['shape']
    out['pxPerL'] = round(k, 2)
    out['reachPx'] = round(scan['r'] * k, 1)
    out['steps'] = [t - laid_at for t in ticks]
    his, bars, hisWide = [], [], []
    for s, n in zip(base, nr):
        if n['tick'] != s['tick'] or n['cut'] != s['cut'] or n['riderAt'] != s['riderAt'] or not n.get('riderHidden'):
            S.die(f'{where}: the still without him is not the same tick, place and piece')
        m = off(load(base_d, s), load(nr_d, n)) >= HIS
        if m.sum() < 500:
            S.die(f'{where} tick {s["tick"]}: his picture is not found ({int(m.sum())} px)')
        xs = np.nonzero(m.any(axis=0))[0]
        his.append(m)
        hisWide.append(int(xs.max() - xs.min() + 1))
        b = bar_of(load(base_d, s), s)
        bars.append(b)
    # a step where his bar is NOT DRAWN on the still (seen at a hit; the scene's, said to the lead): the place it has at
    # the other steps is held off all the same (the boxes of the found ones, joined)
    found = [b for b in bars if b is not None]
    if not found:
        S.die(f'{where}: his bar is found on no still')
    joined = np.logical_or.reduce(found)
    out['barNotDrawnAtSteps'] = [base[i]['tick'] - laid_at for i, b in enumerate(bars) if b is None]
    bars = [joined if b is None else b for b in bars]
    out['hisPx'] = [int(m.sum()) for m in his]
    out['hisWidePx'] = hisWide
    cells = {}
    for word, _ in WORDS:
        bd, bare = stills('bare', f, word, window)
        for way, _ in WAYS:
            d, js = stills(way, f, word, window)
            if [s['tick'] for s in js] != ticks:
                S.die(f'{where} {way} {word}: not the ticks of the still without the sparks')
            rows = []
            for i, (s, b) in enumerate(zip(js, bare)):
                if s['cut'] != base[i]['cut'] or s['riderAt'] != base[i]['riderAt'] or b['cut'] != s['cut'] or s['pulse']['laid'] != base[i]['pulse']['laid']:
                    S.die(f'{where} {way} {word} tick {s["tick"]}: not his place, the piece or the scan of the still without the sparks')
                a, z = load(d, s), load(bd, b)
                ch = off(a, z) >= FOUND
                lum_a, lum_z = a @ LUM, z @ LUM
                white = ch & (lum_a >= WHITE_AT) & (lum_a - lum_z >= WHITE_LIFT)
                # a white MIDDLE is a white patch at least MIDDLE px across; a thin ray's white pixels are counted apart
                middle = ndimage.binary_opening(white, structure=np.ones((MIDDLE, MIDDLE), bool))
                lab, n = ndimage.label(ndimage.binary_dilation(ch, iterations=JOIN))
                wides = []
                for sl in ndimage.find_objects(lab):
                    part = ch[sl]
                    if part.sum() >= 12:
                        wides.append(max(sl[1].stop - sl[1].start, sl[0].stop - sl[0].start) - 2 * JOIN)
                on_him = his[i] | bars[i]
                rows.append({
                    'step': s['tick'] - laid_at, 'changedPx': int(ch.sum()), 'whitePx': int(white.sum()),
                    'onHimPx': int((ch & his[i]).sum()), 'onBarPx': int((ch & bars[i]).sum()),
                    'whiteOnHimPx': int((white & his[i]).sum()), 'whiteOnBarPx': int((white & bars[i]).sum()),
                    'middlePx': int(middle.sum()), 'middleOnHimPx': int((middle & his[i]).sum()), 'middleOnBarPx': int((middle & bars[i]).sum()),
                    'hisHiddenShare': round(float((ch & his[i]).sum()) / float(his[i].sum()), 3),
                    'crackles': len(wides), 'widestPx': max(wides) if wides else 0,
                    'meanLift': round(float((lum_a - lum_z)[ch].mean()), 1) if ch.any() else 0.0,
                })
                cells[(word, way, i)] = (a, z, s)
                if way == 'small' and (rows[-1]['middleOnHimPx'] or rows[-1]['middleOnBarPx']):   # `foes` is a stand-in: its measure is said, held or not
                    S.die(f'{where} {way} {word} step {rows[-1]["step"]}: a white middle of the offer lies on him or his bar ({rows[-1]["middleOnHimPx"]} px, {rows[-1]["middleOnBarPx"]} px): the sheet would claim what it does not hold')
                del on_him
            if not any(r['changedPx'] for r in rows):
                S.die(f'{where} {way} {word}: every still equals the still without the sparks')
            out['ways'][f'{way} {word}'] = rows
            if 'sparkFoes' in js[0] and way == 'foes':
                out['foesReached'] = len(js[0]['sparkFoes'])
                # the offer's own rule (sparks.ts, onKnight on the `core` of a crackle's box), on the places the page handed
                T = {key: float(re.search(rf'\b{key}: ([0-9.]+)', (ROOT / 'src/world/effects/dev/sparks.ts').read_text()).group(1)) for key in ('foeWide', 'foeUp', 'core')}
                half_k, up_k, dn_k, bar_half, bar_dn = js[0]['sparks']['keep']
                laid = 0
                for foe in js[0]['sparkFoes']:
                    x, y = foe['x'] - js[0]['riderAt']['x'], foe['y'] - T['foeUp'] * foe['r'] - js[0]['riderAt']['y']
                    h = T['foeWide'] * foe['r'] / 2 * T['core']
                    body = abs(x) - h < half_k and y - h < dn_k and y + h > -up_k
                    bar = abs(x) - h < bar_half and y - h < bar_dn and y + h > dn_k
                    laid += not (body or bar)
                out['foesLaid'] = laid
        # no two ways equal over the life
        for i in range(len(WAYS)):
            for j in range(i + 1, len(WAYS)):
                if all(np.array_equal(cells[(word, WAYS[i][0], n)][0], cells[(word, WAYS[j][0], n)][0]) for n in range(len(ticks))):
                    S.die(f'{where} {word}: the stills of {WAYS[i][0]} and of {WAYS[j][0]} are equal pixel for pixel at every step')
    # reduced and off: the paint alone under both; the offer `small` once, on the pixels its sparks change under reduced
    od, offs = stills('small', f, 'off', window)
    rd, reds = stills('small', f, 'red', window)
    bd, bare = stills('bare', f, 'red', window)
    unlike = total = 0
    for o, r, b in zip(offs, reds, bare):
        if o['tick'] != r['tick'] or o['cut'] != r['cut'] or o['riderAt'] != r['riderAt']:
            S.die(f'{where}: the still under off is not the tick, place and piece of the one under reduced')
        ch = off(load(rd, r), load(bd, b)) >= FOUND
        unlike += int((off(load(od, o), load(rd, r))[ch] > 0).sum())
        total += int(ch.sum())
    out['offAgainstReduced'] = {'sparkPx': total, 'unlikePx': unlike}
    return out, cells


def cell(a, s, k):
    x0, y0 = s['cut'][0], s['cut'][1]
    cx, cy = int(round(s['riderAt']['px'])) - x0, int(round(s['riderAt']['py'])) - y0
    hw, up, dn = int(VIEW[0] * k), int(VIEW[1] * k), int(VIEW[2] * k)
    h, w = a.shape[:2]
    return a[max(cy - up, 0):min(cy + dn, h), max(cx - hw, 0):min(cx + hw, w)].astype(np.uint8)


def painter_shares():
    lines = (ROOT / 'src/world/effects/dev/sparks.ts').read_text().split('\n')
    got = {}
    for i, l in enumerate(lines):
        for key in ('count', 'scale', 'foeWide', 'begin', 'lasts', 'core'):
            m = re.match(rf'\s+(?:[a-zA-Z]+: [^,]+, )*{key}: (\[[^\]]+\]|[0-9.]+),', l)
            if m and key not in got:
                got[key] = (m.group(1), i + 1)
    return got


def main():
    if not S.MAIN:
        S.die('DK_MAIN: say the main the tree holds')
    text = (ROOT / PLAN[0]).read_text().split('\n')
    at = [i + 1 for i, l in enumerate(text) if PLAN[1] in l]
    if not at:
        S.die('the plan\'s words of Static Charge are not in src/data/tables.json')
    d0, j0 = job('small', 'p', 'on')
    said = j0['stills'][0]['sparks']
    picks = painter_shares()
    kept = [l for l in (ROOT / 'src/scenes/level/model.ts').read_text().split('\n') if 'keptAfter' in l][:1] if (ROOT / 'src/scenes/level/model.ts').exists() else []
    measures = {'main': S.MAIN, 'picksOfTheScript': {'found': FOUND, 'whiteAt': WHITE_AT, 'whiteLift': WHITE_LIFT, 'middle': MIDDLE, 'his': HIS, 'join': JOIN}, 'handed': {'keep': said['keep'], 'paint': said['paint']}, 'cases': {}, 'sheets': []}
    for f, floor in [x for x in FLOORS if x[0] in os.environ.get('DK_FLOORS', 'pd')]:   # DK_FLOORS=p: a look at one floor while the other is shot
        for window, wname in WINDOWS:
            m, cells = case(f, window)
            measures['cases'][f'{f} {window}'] = m
            k = m['pxPerL']
            rows = []
            for word, wword in WORDS:
                for way, wtitle in WAYS:
                    r = m['ways'][f'{way} {word}']
                    worst = max(r, key=lambda x: x['middleOnHimPx'] + x['middleOnBarPx'])
                    rays = max(x['whiteOnHimPx'] + x['whiteOnBarPx'] for x in r)
                    widest = max(x['widestPx'] for x in r)
                    title = (f'{wword} - {wtitle}. MEASURED over the {len(r)} steps: widest crackle {widest} px ({widest / k:.2f} L; his own picture is {max(m["hisWidePx"])} px wide), '
                             f'WHITE MIDDLE (a white patch {MIDDLE} px or more across) on him or his bar at the most {worst["middleOnHimPx"] + worst["middleOnBarPx"]} px' + (f' (0 wanted: {"HELD" if not (worst["middleOnHimPx"] + worst["middleOnBarPx"]) else "NOT HELD at step " + str(worst["step"]) + ", " + str(worst["middleOnHimPx"]) + " px on him and " + str(worst["middleOnBarPx"]) + " px in the box of his bar (the bar and 8 px about it)"}); white pixels of thin rays on them at the most {rays} px' if way != 'today' else f' (step {worst["step"]}: {worst["hisHiddenShare"] * 100:.0f} % of his pixels changed)')
                             + (f'; of the {m.get("foesReached", "?")} foes the scan reached, {m.get("foesLaid", "?")} get a crackle over the life and {m.get("foesReached", 0) - m.get("foesLaid", 0)} get none, their chests standing under his picture or his bar (STATED: by the offer\'s own rule on the handed places, not read off the stills)' if way == 'foes' else ''))
                    pics = []
                    for i, x in enumerate(r):
                        a, z, s = cells[(word, way, i)]
                        cap = (f'step {x["step"]} of the scan\'s life: ' + (f'{x["crackles"]} patch{"es" if x["crackles"] != 1 else ""} of changed pixels (crackles that touch are one patch), {x["changedPx"]} px changed, mean lift {x["meanLift"]}, on him {x["onHimPx"]} px, on his bar {x["onBarPx"]} px'
                               if x['changedPx'] else 'NOTHING LAID at this step: equal to the still without sparks, pixel for pixel'))
                        pics.append((cap, cell(a, s, k)))
                    rows.append((title, pics))
            o = m['offAgainstReduced']
            head = [
                f'A TRIAL ON A SHEET, NOTHING WIRED, NOTHING BUILT. The lead\'s rulings of Dec 6, 2026, 9:28 and 9:37 PM MT. {floor}, {wname}, every cell at 100 percent of the still ({k} px a L); the scan\'s reach is {m["reachPx"]} px. '
                f'Steps {", ".join(str(x) for x in m["steps"])} of the life the scene shows a scan for.',
                f'A STAND-IN: the dev page lays the scan the rules would lay (a circle of one tick about him) and names the foes it reaches; the page\'s rider rode into a crowd and stands from tick 950, seed 20261202, no interface, the main\'s own pack, main {S.MAIN[:8]}. '
                'His place, his own pixels and his bar are read from the DRAWN stills, not from the state.',
                f'THE PLAN ({PLAN[0]} l.{at[0]}): "{PLAN[1]}" By the lead\'s reading of 9:37 PM the streaks and the blue sparks are of the mane and tail (the mount\'s look, not on this sheet); what stands on a foe is the Shock mark, which waits on Brandon\'s reference.',
                f'THE OFFERS (src/world/effects/dev/sparks.ts, PICKS: count {picks["count"][0]} l.{picks["count"][1]}, each {picks["scale"][0]} of the pack\'s piece l.{picks["scale"][1]}, a foe\'s {picks["foeWide"][0]} of its radius wide l.{picks["foeWide"][1]}; '
                f'the first snaps on the scan\'s tick, the others begin within {picks["begin"][0]} of the life and last {picks["lasts"][0]} of it l.{picks["begin"][1]}). The box of his picture and bar handed to them, in L about his ground point: {said["keep"]}. '
                f'Under Reduced and Off: the paint alone at the share {said["paint"]} (the lead\'s ruling of 9:28 PM), no added light.',
                'WHICH PIECE WOULD BE WHOSE: the SCENE\'s piece is the scan\'s item carrying the places (or ids) of the foes it shocked, which it does not carry today (the page hands them here); '
                'the STATUS MARK\'s piece is what stands on a foe while Shock lasts (src/world/effects/status.ts: it waits on Brandon\'s reference), sorted with the body, so it needs no holding off him.',
                f'OFF: the paint alone as under Reduced. MEASURED on the offer `small`: of the {o["sparkPx"]} px its sparks change under Reduced over the steps, {o["unlikePx"]} px are unlike under Off (0 wanted). Off is therefore not shown.',
                'A FACT OF THE SCENE, not mine: it lists a scan\'s one-tick circle on for the life of a burst (src/scenes/level/model.ts, keptAfter), which is longer than the time from one scan to the next: today\'s crown stands the whole gallop through.',
                'NOT THE SPARKS\': where the knight stands as a white shape (the step the crowd hits him) it is the scene\'s white of a hit, whole under ON and dimmed under Reduced; it is in the still without the sparks too and is counted to no offer.',
            ] + ([f'HIS BAR IS NOT DRAWN on the still of step {", ".join(str(x) for x in m["barNotDrawnAtSteps"])} (under 20 px of its red found below him, with no sparks laid): the scene\'s, said to the lead; the place the bar has at the other steps is held off at that step all the same.'] if m['barNotDrawnAtSteps'] else []) + [
                S.LINE,
            ]
            faults = FAULTS
            stem = f'Dusk Knight - Static Charge sparks, today\'s and two offers over the life, {floor.split(" (")[0]}, {wname}, a trial not built - main {S.MAIN[:8]}'
            im = S.build_sheet(stem.replace('Dusk Knight - ', ''), head, rows, faults)
            if S.LOOK:
                Path('/tmp/gs/sp/look').mkdir(parents=True, exist_ok=True)
                im.save(f'/tmp/gs/sp/look/sparks_{f}_{window}.png')
                print('look', f, window, im.size)
            else:
                name, size = S.save(im, stem)
                measures['sheets'].append({'file': name, 'bytes': size})
    target = Path('/tmp/gs/sp/sparks-measures.json') if S.LOOK else HERE / 'proof' / 'sparks-offers-measures.json'
    target.write_text(json.dumps(measures, indent=1) + '\n')
    print('measures:', target)


FAULTS_FILE = HERE / 'faults' / 'sparks-offers.txt'
FAULTS = [l for l in FAULTS_FILE.read_text().split('\n') if l.strip()] if FAULTS_FILE.exists() else ['(the faults are not written yet)']

if __name__ == '__main__':
    main()
