#!/usr/bin/env python3
"""
THE MOUNT'S FIRE TRAIL AT A SHARP TURN, AS THE GAME DRAWS IT, IN MOTION, WITH IT AND WITHOUT (the keeper's row O2740:
"THE MOUNT'S FIRE TRAIL UNDER A FIRE STARTER SHOWS FLAT BROWN PATCHES WITH STRAIGHT HARD EDGES AND A NOTCH AT EACH
TURN"; cured on main and seen on a turn of 10 degrees a length alone: fade_strip.py; "a sharper turn NOT SEEN").
NOTHING OF THE GAME MOVES HERE: no painter's file, no take. The turn is the dev page's own rider's (dev.ts, `veer`:
straight legs, each turned so many degrees from the leg before, a new leg every so many stamps of the trail): NOT a
stored ride, NOT the build, and said so on the leaf.

  python3 assets-src/fx-trail/turn_strip.py stills <degrees> --as <commit> [--mute]
      one set of stills of the computer's window under out/work/trail-turn/<degrees>[-mute]: the page's rider with a
      Fire starter on Borderland Keep level 1, veering from tick FROM, a still every STEP ticks from the tick he
      turns to one step past the tick he turns again; --mute: the same with the trail painted by nothing
      (--muteshapes mutation_fire). Refuses a tree whose src/ is not the commit's, and under FREE_MB.
  python3 assets-src/fx-trail/turn_strip.py sheet --main <sha> [--look] [--faults "..."]
      the leaf of every angle whose two sets stand.

THE SCRIPT STOPS, and no leaf is written, unless ON THE STILLS THEMSELVES AND THEIR OWN RECORDS, for each angle:
  1. both sets are of one commit and src/ of this tree is that commit's (git);
  2. every still is the file its facts name (sha256), of the computer's window; both sets say the same veer and the
     angle of their folder; WITHOUT says the trail muted and WITH says nothing muted; tick for tick the knight
     stands at the same pixel in the two and the bodies are as many (one ride);
  3. on every tick the two stills are NOT equal pixel for pixel, and every pixel that differs lies inside the cut shown;
  4. THE TURN IS READ BACK FROM THE DRAWN PICTURE, not from the state: on the last still the trail is what differs
     from the still without it; the way of each leg is the long axis of its drawn pixels about the leg's middle,
     and the turn drawn (the angle between the two) stands within TURN_OFF degrees of the angle asked.
MEASURED beside it on the same still: the band's breadth as drawn in the middle of each leg, and HOW MUCH OF A DISC OF
THAT BREADTH ABOUT THE CORNER IS PAINTED (a notch is an unpainted bite of that disc; the same disc in the middle
of a leg is the measure's own control). STATED beside it, from the scene's list in the facts (used to find the corner
and the legs' middles, never for the proof of the angle): the ends of each length in the window.
No number of the game is typed here: the ticks, the pad and the times drawn are the sheet's own frame.
"""
import argparse
import hashlib
import json
import math
import os
import shutil
import subprocess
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
LOOK = 'mutation_fire'
STARTER = 'fireball'
SCRATCH = 'trail-turn'
FROM = 1107        # the tick the page's rider begins to veer at: the tick a stamp of the trail is laid on in this ride (read on two trial stills' facts: stamps on 1137, 1152, 1167), so that a turn falls between two lengths and not inside one
LEG = 2            # stamps of the trail in one straight leg
STEP = 3           # a still every so many ticks
PAD = 14           # px of the still left about the trail's own box in the cut
TIMES = 3          # the corner's cut drawn so many times its size, not smoothed
A_ROW = 6          # cells in one row of the strip
FREE_MB = 1750     # no still job under so much free disk (the prober's line)
TURN_OFF = 6.0     # degrees the drawn turn may stand from the angle asked
STRONG = 0.25      # a pixel is the band's where it differs at least so much of the strongest change in the legs' middles


def stamp_ticks():
    """The ticks between two stamps of the trail, read by name from the data (the first number of mutation_fire_trail_cadence, seconds) and the rules' ticks a second."""
    js = ("import('./src/data/index.ts').then(async (d) => { const t = await import('./src/sim/contract/ticks.ts');"
          " console.log(t.ticksOf(d.settingNumbers('mutation_fire_trail_cadence')[0])); })")
    r = subprocess.run(['npx', 'tsx', '-e', js], cwd=ROOT, capture_output=True, text=True, env=dict(os.environ, GIT_NO_LAZY_FETCH='1'))
    if r.returncode != 0 or not r.stdout.strip().isdigit():
        S.die(f'the stamp\'s ticks are not read: {r.stderr[-300:]}')
    return int(r.stdout.strip())


def folder(deg, painted):
    return Path('out/work') / SCRATCH / (str(deg) + ('' if painted else '-mute'))


def make_stills(a):
    out = folder(a.degrees, not a.mute)
    commit = R.git('rev-parse', a.commit).stdout.strip()
    if len(commit) != 40:
        S.die(f'{a.commit}: no commit')
    if R.git('diff', '--quiet', commit, '--', 'src').returncode != 0:
        S.die(f'the tree\'s src/ is not that of {commit[:8]}')
    free = shutil.disk_usage(ROOT).free // (1024 * 1024)
    if free < FREE_MB:
        S.die(f'{free} MB free: under {FREE_MB}, no still job')
    leg = stamp_ticks() * LEG
    # from the tick he turns to one step past the tick he turns again (the length laid on that tick is then listed)
    ticks = list(range(FROM + leg, FROM + 2 * leg + STEP + 1, STEP))
    cmd = ['node', 'src/world/effects/dev/still.mjs', '--starter', STARTER, '--veer', f'{FROM},{a.degrees},{LEG}', '--tick', str(ticks[0]), '--more', ','.join(str(t) for t in ticks[1:]),
           '--windows', WINDOW, '--packed', 'public/assets', '--out', str(out)]
    if a.mute:
        cmd += ['--muteshapes', LOOK]
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, env=dict(os.environ, GIT_NO_LAZY_FETCH='1'))
    # the job's own copy of the pack and of the page: the two paths named to the prober before the job
    shutil.rmtree(ROOT / out / 'assets', ignore_errors=True)
    shutil.rmtree(ROOT / out / '.vite', ignore_errors=True)
    if r.returncode != 0:
        S.die(f'still.mjs: exit {r.returncode}: {r.stderr[-400:]}')
    (ROOT / out / 'HEAD.json').write_text(json.dumps({'commit': commit, 'srcOfTheTreeIsTheCommits': True, 'made': R.made_when(commit), 'window': WINDOW, 'starter': STARTER,
                                                      'veer': {'fromTick': FROM, 'degreesALeg': a.degrees, 'stampsALeg': LEG}, 'theTrailPainted': not a.mute, 'ticks': ticks}, indent=1) + '\n')
    print(f'{out}: {len(ticks)} stills of {commit[:8]}, a turn of {a.degrees} degrees, the trail {"muted" if a.mute else "painted"}; {shutil.disk_usage(ROOT).free // (1024 * 1024)} MB free')


def page(deg, painted):
    d = ROOT / folder(deg, painted)
    h = json.load(open(d / 'HEAD.json'))
    facts = [json.load(open(p)) for p in sorted(d.glob('FACTS-t*.json'))]
    if len(facts) != 1:
        S.die(f'{d}: one FACTS file is wanted, {len(facts)} stand')
    return h, facts[0], {s['tick']: s for s in facts[0]['stills'] if s['mode'] == 'painted'}


def axis(xs, ys):
    """The long axis of a cloud of pixels: its middle and its way as a unit vector."""
    mx, my = xs.mean(), ys.mean()
    c = np.cov(np.vstack([xs - mx, ys - my]))
    w, v = np.linalg.eigh(c)
    return (mx, my), v[:, int(np.argmax(w))]


def read_turn(strong, lengths):
    """The turn as drawn, read on the pixels of the band (`strong`, a mask): the corner is where the scene says the sharpest
    joint of its lengths (STATED: it only finds where to look); the way of each leg is the long axis of the band's drawn
    pixels about the leg's middle; the breadth is twice the farthest of those pixels from that axis, by their 98th in a hundred."""
    ways = [math.atan2(s['p2y'] - s['py'], s['p2x'] - s['px']) for s in lengths]
    joints = [abs((ways[i + 1] - ways[i] + math.pi) % (2 * math.pi) - math.pi) for i in range(len(ways) - 1)]
    k = int(np.argmax(joints))
    before, after = lengths[k], lengths[k + 1]
    corner = ((before['p2x'] + after['px']) / 2, (before['p2y'] + after['py']) / 2)
    ys, xs = np.nonzero(strong)
    out = {'cornerStatedPx': [round(c, 1) for c in corner], 'turnStatedDeg': round(math.degrees(joints[k]), 1), 'legs': []}
    for s in (before, after):
        mid = ((s['px'] + s['p2x']) / 2, (s['py'] + s['p2y']) / 2)
        long = math.hypot(s['p2x'] - s['px'], s['p2y'] - s['py'])
        near = (xs - mid[0]) ** 2 + (ys - mid[1]) ** 2 <= (long * 0.3) ** 2
        if near.sum() < 50:
            S.die('too few of the band\'s pixels about a leg\'s middle to read its way')
        (mx, my), v = axis(xs[near].astype(float), ys[near].astype(float))
        st = (math.cos(math.atan2(s['p2y'] - s['py'], s['p2x'] - s['px'])), math.sin(math.atan2(s['p2y'] - s['py'], s['p2x'] - s['px'])))
        if v[0] * st[0] + v[1] * st[1] < 0:
            v = -v   # an axis has no sense: his is taken (the way he rode), the line itself is the picture's
        across = np.abs((xs[near] - mx) * -v[1] + (ys[near] - my) * v[0])
        out['legs'].append({'middleStatedPx': [round(m, 1) for m in mid], 'middleDrawnPx': [round(float(mx), 1), round(float(my), 1)], 'wayDrawnDeg': round(math.degrees(math.atan2(v[1], v[0])), 1),
                            'lengthStatedPx': round(long, 1), 'breadthDrawnPx': round(2 * float(np.percentile(across, 98)), 1), '_v': v, '_mid': (float(mx), float(my))})
    a, b = out['legs'][0]['_v'], out['legs'][1]['_v']
    out['turnDrawnDeg'] = round(math.degrees(math.acos(max(-1.0, min(1.0, float(a[0] * b[0] + a[1] * b[1]))))), 1)
    r = min(leg['breadthDrawnPx'] for leg in out['legs']) / 2
    out['discRadiusPx'] = round(r, 1)

    def painted(cx, cy):
        yy, xx = np.ogrid[:strong.shape[0], :strong.shape[1]]
        disc = (xx - cx) ** 2 + (yy - cy) ** 2 <= r * r
        return round(float(strong[disc].mean()), 3)

    out['discAboutTheCornerPainted'] = painted(*corner)
    out['discInALegsMiddlePainted'] = [painted(*leg['_mid']) for leg in out['legs']]
    for leg in out['legs']:
        del leg['_v'], leg['_mid']
    return out


def one_angle(deg):
    hg, jg, sg = page(deg, True)
    hn, jn, sn = page(deg, False)
    if hg['commit'] != hn['commit']:
        S.die(f'{deg}: the two sets are of two commits')
    if R.git('diff', '--quiet', hg['commit'], '--', 'src').returncode != 0:
        S.die(f'src/ of this tree is not that of {hg["commit"][:8]}')
    if sorted(sg) != sorted(sn) or sorted(sg) != hg['ticks'] or jg['seed'] != jn['seed'] or jg['replay'] is not None or jn['replay'] is not None:
        S.die(f'{deg}: the two sets are not the same ticks of the page\'s own ride of one seed')
    ticks = sorted(sg)
    pics, differs = {}, {}
    for t in ticks:
        g, n = sg[t], sn[t]
        for f in (g, n):
            path = ROOT / f['file']
            if hashlib.sha256(path.read_bytes()).hexdigest() != f['sha256']:
                S.die(f'{path} is not the file its facts name')
            if f['window'] != WINDOW:
                S.die(f'{path}: not the window {WINDOW}')
            v = f.get('veer') or {}
            if (v.get('fromTick'), v.get('degreesALeg'), v.get('stampsALeg')) != (FROM, deg, LEG):
                S.die(f'{path}: its facts do not say the veer of {deg} degrees from tick {FROM}')
        if 'mutedShapes' in g or LOOK not in json.dumps(n.get('mutedShapes', {})):
            S.die(f'{deg}, tick {t}: WITH names a muted shape, or WITHOUT does not name the trail muted')
        if json.dumps(g['knight'], sort_keys=True) != json.dumps(n['knight'], sort_keys=True) or g['bodies'] != n['bodies'] or g['pxPerL'] != n['pxPerL']:
            S.die(f'{deg}, tick {t}: the knight or the bodies do not stand alike in the two: not one ride')
        pics[t] = tuple(np.asarray(Image.open(ROOT / f['file']).convert('RGB')).astype(np.int16) for f in (g, n))
        differs[t] = np.abs(pics[t][0] - pics[t][1]).sum(axis=2)
        if not differs[t].any():
            S.die(f'{deg}, tick {t}: the two stills are equal pixel for pixel: no trail is drawn')
    h, w = pics[ticks[0]][0].shape[:2]
    boxes = {}
    for t in ticks:
        ys, xs = np.nonzero(differs[t])
        boxes[t] = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
    cut = (max(0, min(b[0] for b in boxes.values()) - PAD), max(0, min(b[1] for b in boxes.values()) - PAD), min(w, max(b[2] for b in boxes.values()) + PAD), min(h, max(b[3] for b in boxes.values()) + PAD))
    for t in ticks:
        outside = differs[t].copy()
        outside[cut[1]:cut[3], cut[0]:cut[2]] = 0
        if outside.any():
            S.die(f'{deg}, tick {t}: pixels differ outside the cut shown')
    last = ticks[-1]
    lengths = [s for s in sg[last]['shapes'] if s['look'] == LOOK and 'endAt' not in s]
    if len(lengths) < 2:
        S.die(f'{deg}: under two living lengths on the last still')
    # the band: where the trail is at least STRONG of its strongest change in the still
    strong = differs[last] >= STRONG * differs[last].max()
    turn = read_turn(strong, lengths)
    if abs(turn['turnDrawnDeg'] - deg) > TURN_OFF:
        S.die(f'{deg}: the turn read on the drawn trail is {turn["turnDrawnDeg"]} degrees: not within {TURN_OFF} of the angle asked')
    return {'deg': deg, 'page': hg, 'pageWithout': hn, 'seed': jg['seed'], 'pxPerL': sg[last]['pxPerL'], 'ticks': ticks, 'cut': cut, 'window': (w, h), 'pics': pics, 'differs': differs,
            'turn': turn, 'knight': [sg[last]['knight'][0]['px'], sg[last]['knight'][0]['py']],
            'perTick': [{'tick': t, 'pxOfTheTrail': int((differs[t] > 0).sum()), 'greatestChangeOf765': int(differs[t].max()), 'boxInTheWindowPx': boxes[t],
                         'lengthsLivingStated': sum(1 for s in sg[t]['shapes'] if s['look'] == LOOK and 'endAt' not in s)} for t in ticks]}


def sheet(a):
    degs = sorted(int(p.name) for p in (ROOT / 'out/work' / SCRATCH).iterdir() if p.name.isdigit() and (p.parent / f'{p.name}-mute').is_dir())
    if not degs:
        S.die('no angle stands with its two sets')
    sets = [one_angle(d) for d in degs]
    if len({s['page']['commit'] for s in sets}) != 1:
        S.die('the angles are not of one commit')
    commit = sets[0]['page']['commit']
    rows, record = [], []
    for s in sets:
        last = s['ticks'][-1]
        t = s['turn']
        cx, cy = t['cornerStatedPx']
        half = int(max(leg['lengthStatedPx'] for leg in t['legs']) * 0.9)
        box = (max(0, int(cx) - half), max(0, int(cy) - half), min(s['window'][0], int(cx) + half), min(s['window'][1], int(cy) + half))

        def close(i, tick, times=1, b=s['cut'], s=s):
            c = s['pics'][tick][i][b[1]:b[3], b[0]:b[2]].astype(np.uint8)
            return np.repeat(np.repeat(c, times, axis=0), times, axis=1) if times > 1 else c

        S.differ([('with', close(0, last, TIMES, box)), ('without', close(1, last, TIMES, box))], f'{s["deg"]}: the corner\'s cut')
        for tick in s['ticks']:
            S.differ([('with', close(0, tick)), ('without', close(1, tick))], f'{s["deg"]}: the cuts of tick {tick}')
        legs = t['legs']
        rows.append((f'A TURN OF {s["deg"]} DEGREES. THE CORNER, tick {last}, {box[2] - box[0]}x{box[3] - box[1]} px of the still drawn {TIMES} times its size, NOT smoothed (an edge here is an edge of the game\'s own picture): '
                     f'WITH the trail (the game) and the same moment WITHOUT it. MEASURED on the drawn trail: the turn {t["turnDrawnDeg"]} degrees ({s["deg"]} asked; the scene\'s list says {t["turnStatedDeg"]}); '
                     f'the band {legs[0]["breadthDrawnPx"]} and {legs[1]["breadthDrawnPx"]} px broad in the two legs\' middles; a disc of that breadth about the corner is painted to {t["discAboutTheCornerPainted"]} of its pixels '
                     f'(the same disc in the legs\' middles: {t["discInALegsMiddlePainted"][0]} and {t["discInALegsMiddlePainted"][1]}).',
                     [(f'WITH, {s["deg"]} degrees, tick {last}, {TIMES} times', close(0, last, TIMES, box)), (f'WITHOUT, tick {last}, {TIMES} times', close(1, last, TIMES, box))]))
        by = {p['tick']: p for p in s['perTick']}
        for k in range(0, len(s['ticks']), A_ROW):
            part = s['ticks'][k:k + A_ROW]
            rows.append(((f'{s["deg"]} DEGREES IN MOTION, WITH THE TRAIL (the game): a still every {STEP} ticks, ticks {s["ticks"][0]} to {last}, from the tick the rider turns to the tick he turns again; '
                          f'{s["cut"][2] - s["cut"][0]}x{s["cut"][3] - s["cut"][1]} px of the still at the window\'s own size (100 percent). Under each: the trail\'s pixels and the lengths the scene lists living (STATED).') if k == 0 else '',
                         [(f'tick {tick}: {by[tick]["pxOfTheTrail"]} px, {by[tick]["lengthsLivingStated"]} lengths', close(0, tick)) for tick in part]))
        record.append({'degreesAsked': s['deg'], 'ticks': s['ticks'], 'cutInTheWindowPx': s['cut'], 'cornerCutInTheWindowPx': box, 'knightPlacePxOnTheLastTick': s['knight'], 'theTurnReadOnTheLastStill': t, 'perTick': s['perTick']})
    made = R.made_when(commit)
    w, h = sets[0]['window']
    stamp = stamp_ticks()
    head = [
        f'WHAT IT IS: with the Fire line the horse leaves a trail of fire behind his rear hooves; the game lays it length by length, a length every {stamp} ticks (src/world/effects/mutations.ts, as built; nothing of the game moves here). '
        f'Row O2740 (flat patches with hard edges and a notch at each turn) was cured on main and seen on a turn of 10 degrees a length alone. HERE: SHARP TURNS, {", ".join(str(d) for d in degs)} degrees. '
        f'THE STILLS: the dev page\'s own rider on Borderland Keep level 1 with a Fire starter (--starter {STARTER}; seed {sets[0]["seed"]}, the computer\'s window {w}x{h}, {sets[0]["pxPerL"]:.2f} px a L, the pack as it stands on main {a.main[:8]}); '
        f'from tick {FROM} the page steers him in straight legs of {LEG} lengths, each turned the angle from the leg before (STATED: the dev page\'s --veer; a player turns so with one push of the stick). '
        f'NOT a stored ride, NOT the build. Each angle twice: as the game draws it, and with the trail painted by nothing (--muteshapes {LOOK}). All of {commit[:8]} (made {made}). '
        f'It is no film: how it reads at speed is NOT SEEN here. The first stage of the Fire line alone, the computer\'s window alone.',
        f'MEASURED on the stills themselves, for each angle (the script stops otherwise): two sets of one ride (tick for tick the knight at the same pixel, the bodies as many); on every tick the two are NOT equal pixel for pixel '
        f'and every pixel that differs lies inside the cut shown; THE TURN IS READ BACK FROM THE DRAWN TRAIL (the long axis of the band\'s pixels about each leg\'s middle, the band being where the still differs from its twin by at least '
        f'{STRONG} of the strongest change): ' + '; '.join(f'{s["deg"]} asked, {s["turn"]["turnDrawnDeg"]} drawn (off {abs(round(s["turn"]["turnDrawnDeg"] - s["deg"], 1))}; 0 wanted)' for s in sets) + '. '
        f'A NOTCH would be an unpainted bite of the disc about the corner: painted ' + ', '.join(f'{s["turn"]["discAboutTheCornerPainted"]} at {s["deg"]}' for s in sets) + ' of the disc\'s pixels.',
        S.LINE,
        R.GUARD,
    ]
    im = S.build_sheet('DUSK KNIGHT. THE MOUNT\'S FIRE TRAIL AT A SHARP TURN, IN MOTION, AS THE GAME DRAWS IT, WITH IT AND WITHOUT, a working look (row O2740)', head, rows,
                       ['WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults])
    S.OUT = ROOT / 'out/work' / SCRATCH / 'leaves' if a.look else HERE / 'proof'
    S.OUT.mkdir(parents=True, exist_ok=True)
    name, size = S.save(im, f'Dusk Knight - The mounts fire trail at sharp turns of {" ".join(str(d) for d in degs)} degrees in motion, with it and without, a Fire starter, the dev pages rider, Borderland Keep level 1 from tick {FROM}, the computer, the page of {commit[:8]} - main {a.main[:8]}')
    out = {'window': WINDOW, 'main': a.main, 'page': sets[0]['page'], 'made': made, 'seed': sets[0]['seed'], 'pxPerL': sets[0]['pxPerL'], 'veerFromTickStated': FROM, 'stampsALegStated': LEG, 'ticksOfAStamp': stamp,
           'aPixelIsTheBandsFromThisShareOfTheStrongestChange': STRONG, 'angles': record, 'leaf': {'file': name, 'bytes': size}, 'faults': a.faults}
    if not a.look:
        path = S.OUT / f'turn-strip-wide-{commit[:8]}.measures.json'
        if path.exists():
            S.die(f'{path} stands: a record of a leaf is not written over')
        path.write_text(json.dumps(out, indent=1) + '\n')
    print(json.dumps({'angles': [{'deg': r['degreesAsked'], 'turn': r['theTurnReadOnTheLastStill']} for r in record], 'leaf': out['leaf']}))


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest='cmd', required=True)
    st = sub.add_parser('stills')
    st.add_argument('degrees', type=int)
    st.add_argument('--as', dest='commit', required=True)
    st.add_argument('--mute', action='store_true')
    sh = sub.add_parser('sheet')
    sh.add_argument('--main', required=True)
    sh.add_argument('--look', action='store_true', help='a look for the maker: the leaf goes under out/work, no record')
    sh.add_argument('--faults', default='NOT YET LOOKED AT.')
    a = ap.parse_args()
    (make_stills if a.cmd == 'stills' else sheet)(a)


if __name__ == '__main__':
    main()
