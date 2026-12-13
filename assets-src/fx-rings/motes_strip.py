#!/usr/bin/env python3
"""
A LEVEL GAINED AND A REVIVE AS THE SCENE DRAWS THEM, EVERY STEP OF EACH, WITH ITS LIGHT AND WITHOUT
(src/world/effects/rings.ts: RINGS.level, RINGS.levelBurst, RINGS.revive, RINGS.reviveBurst, RINGS.reviveRing).
For the look sample's list (the giants' painter's lot IG, the picture e-motes: "the gold motes of a level and of
a revive"; the keeper's row O2822, "THE GOLD MOTES OF A LEVEL AND OF A REVIVE STILL RISE OVER THE KNIGHT'S HEAD, BY
THE OLDER PICK"). NOTHING OF THE GAME MOVES HERE: no file of src/, no take.

FOUR SETS OF STILLS OF TWO STORED RIDES ridden as recorded on the effects' dev page (the scene and its painters
alone: NO INTERFACE, so not the hand of cards that stands over a level in the game), the computer's window, each
on a clean tree of one commit:
  LEVEL    node src/world/effects/dev/still.mjs --windows wide --packed public/assets --out out/work/<dir>
           --replay replays/la1-1-none-seed-0.json --tick <t> --stepson 1,2,...,<n>
           (t: the world's tick of a level earned, found by --find; the world STANDS at it while the hand of
           cards is open, and the stills are the steps of that stand, dev.ts rideOn), and the same with --mute level;
  REVIVE   ... --replay replays/la1-1-death-revive.json --tick <t> --more <t+1>,...,<t+n>
           (from before the revive to after its last tick), and the same with --mute revive,reviveFloor;
  and a HEAD.json beside each set: {"commit": the page's, "trackedOrNewFilesChanged": 0, "made": ...}.
  python3 assets-src/fx-rings/motes_strip.py --level <dir> --levelnone <dir> --revive <dir> --revivenone <dir>
          --main <sha> [--pages <dir>] [--look] [--faults "<the level's>|||<the revive's>"]     (two leaves: a level; a revive)
  THE REAL PAGE (--pages): stills of the game's own page with its interface, of the level's stored ride, one a
  step named, each in a folder s<step> with its record view.json:
           node tools/view.mjs --replay replays/la1-1-none-seed-0.json --clock step --tick <step> --out <dir>/s<step>
  the script reads each record (the commit, the tree clean, the ride, the step, the world's tick, the screen) and
  measures each still of the stand against the last still of the stand.

THE SCRIPT STOPS, and no leaf is written, unless ON THE STILLS THEMSELVES AND THEIR OWN RECORDS:
  1. all four sets are of one commit, their trees clean, and src/ of this tree is that commit's (git);
  2. every still is the file its facts name (sha256); step for step the knight stands at the same pixel in the two
     sets of a pair, the bodies are as many and the pixels a L equal (one ride, the ride the facts name, as
     recorded); WITHOUT's facts say the looks muted and WITH's say nothing muted;
  3. the steps at which the two stills are NOT equal pixel for pixel are ONE RUN (the light's life as drawn); the
     run ends inside the set, and after it the two ARE equal pixel for pixel; where it begins inside the set, the
     step before it is equal too;
  4. at every step of the run every pixel that differs lies inside the cut shown about the knight's place.
MEASURED on the stills, step by step, the light being what differs from the still without it: its pixels; those
of them changed by a quarter of the whole range or more (HID); the share of it over the knight's collar line and
over the top of his crest (the rig's own, src/world/rider/rig.json, read as heal_reads_sheet.py reads the collar).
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
HID = 191          # of 765: a pixel the light changes by a quarter of the whole range or more
ROOM = (70, 70, 150, 34)   # the least cut about the knight's place: px left, right, up, down
EDGE = 6
WIDE = 2300        # px a row of cells may take


def page(folder):
    h = json.load(open(S.WORK / folder / 'HEAD.json'))
    if h.get('trackedOrNewFilesChanged') != 0:
        S.die(f'{folder}: the tree was not clean when its stills were made')
    facts = [json.load(open(p)) for p in sorted((S.WORK / folder).glob('FACTS-t*.json'))]
    if len(facts) != 1:
        S.die(f'{folder}: one FACTS file is wanted, {len(facts)} stand')
    stills = [s for s in facts[0]['stills'] if s['mode'] == 'painted']
    return h, facts[0], stills


def pair(game, none, looks, by_step):
    """One pair of sets: the stills in order, what differs, the run, the cells' measures."""
    hg, jg, sg = page(game)
    hn, jn, sn = page(none)
    if hg['commit'] != hn['commit']:
        S.die(f'{game}, {none}: of two commits')
    if jg['seed'] != jn['seed'] or jg['replay'] is None or jg['replay'] != jn['replay'] or jg['rideAs'] != jn['rideAs'] or len(sg) != len(sn):
        S.die(f'{game}, {none}: not the same stored ride ridden alike')
    if not str(jg['rideAs'][WINDOW]).startswith('as recorded'):
        S.die(f'{game}: the ride is not ridden as recorded: {jg["rideAs"][WINDOW]}')
    key = (lambda s: s.get('stepsOn', 0)) if by_step else (lambda s: s['tick'])
    keys = [key(s) for s in sg]
    if keys != [key(s) for s in sn] or keys != list(range(keys[0], keys[0] + len(keys))):
        S.die(f'{game}: the stills are not every step on end, alike in the two')
    pics, differs = [], []
    for g, n in zip(sg, sn):
        for f in (g, n):
            path = ROOT / f['file']
            if hashlib.sha256(path.read_bytes()).hexdigest() != f['sha256']:
                S.die(f'{path} is not the file its facts name')
            if f['window'] != WINDOW:
                S.die(f'{path}: not the window {WINDOW}')
        muted = n.get('mutedRings', {}).get('looks', [])
        if 'mutedRings' in g or sorted(muted) != sorted(looks):
            S.die(f'{game} {key(g)}: WITH names a muted ring, or WITHOUT does not name {looks} muted (it names {muted})')
        if g['tick'] != n['tick'] or json.dumps(g['knight'], sort_keys=True) != json.dumps(n['knight'], sort_keys=True) or g['bodies'] != n['bodies'] or g['pxPerL'] != n['pxPerL']:
            S.die(f'{game} {key(g)}: the knight or the bodies do not stand alike in the two: not one ride')
        p = tuple(np.asarray(Image.open(ROOT / f['file']).convert('RGB')).astype(np.int16) for f in (g, n))
        pics.append(p)
        differs.append(np.abs(p[0] - p[1]).sum(axis=2))
    run = [i for i in range(len(sg)) if differs[i].any()]
    if not run or run != list(range(run[0], run[-1] + 1)):
        S.die(f'{game}: the steps at which the two differ are {[keys[i] for i in run]}: one run is wanted')
    if run[-1] == len(sg) - 1:
        S.die(f'{game}: the stills must hold a step after the light\'s last')
    h, w = pics[0][0].shape[:2]
    per = sg[0]['pxPerL']
    x0, x1, y0, y1 = w, 0, h, 0
    for i in run:
        kx, ky = sg[i]['knight'][0]['px'], sg[i]['knight'][0]['py']
        ys, xs = np.nonzero(differs[i])
        x0, x1 = min(x0, int(xs.min()) - kx), max(x1, int(xs.max()) + 1 - kx)
        y0, y1 = min(y0, int(ys.min()) - ky), max(y1, int(ys.max()) + 1 - ky)
    cut = (max(ROOM[0], -x0 + EDGE), max(ROOM[1], x1 + EDGE), max(ROOM[2], -y0 + EDGE), max(ROOM[3], y1 + EDGE))
    collar_px = H.collar_up_l() * per
    cells = []
    for i in run:
        kx, ky = sg[i]['knight'][0]['px'], sg[i]['knight'][0]['py']
        d = differs[i]
        g = d.astype(np.float64)
        ys, xs = np.nonzero(d)
        total = float(g.sum())
        hid = d >= HID
        cells.append({'step': keys[i], 'worldTick': sg[i]['tick'], 'pxOfTheLight': int((d > 0).sum()), 'pxItHid': int(hid.sum()),
                      'boxOfTheLightFromHisPlacePx': [int(xs.min()) - kx, int(ys.min()) - ky, int(xs.max()) + 1 - kx, int(ys.max()) + 1 - ky],
                      'shareOfItOverTheCollar': round(float(g[:int(np.floor(ky - collar_px))].sum() / total), 4),
                      'topOfItOverHisPlacePx': ky - int(ys.min()), 'knightPlacePx': [kx, ky]})
    for i in range(len(sg)):
        if i not in run and (pics[i][0] != pics[i][1]).any():
            S.die(f'{game} {keys[i]}: not of the run and not equal pixel for pixel')
    return {'head': hg, 'facts': jg, 'stills': sg, 'keys': keys, 'pics': pics, 'run': run, 'cut': cut, 'cells': cells, 'per': per, 'w': w, 'h': h, 'collarPx': collar_px,
            'beginsInside': run[0] > 0, 'quiet': [keys[i] for i in range(len(sg)) if i not in run]}


def close(p, i, which, times):
    s = p['stills'][i]
    kx, ky = s['knight'][0]['px'], s['knight'][0]['py']
    c = p['cut']
    bx = (kx - c[0], ky - c[2], kx + c[1], ky + c[3])
    if bx[0] < 0 or bx[1] < 0 or bx[2] > p['w'] or bx[3] > p['h']:
        S.die(f'{p["keys"][i]}: the cut about the knight runs past the window')
    a = p['pics'][i][which][bx[1]:bx[3], bx[0]:bx[2]].astype(np.uint8)
    return np.repeat(np.repeat(a, times, axis=0), times, axis=1) if times > 1 else a


def strips(p, name, unit, times):
    cw, ch = p['cut'][0] + p['cut'][1], p['cut'][2] + p['cut'][3]
    a_row = max(3, WIDE // (cw * times + 12))
    by = {c['step']: c for c in p['cells']}
    shown = ([p['run'][0] - 1] if p['beginsInside'] else []) + p['run'] + [p['run'][-1] + 1]
    first = p['keys'][p['run'][0]]

    def say(i):
        k = p['keys'][i]
        if k not in by:
            return f'{unit} {k}: none of it (the two equal)'
        return f'{unit} {k} ({k - first + 1} of {len(p["run"])}): {by[k]["pxOfTheLight"]} px, {by[k]["pxItHid"]} hid'
    rows = []
    for k in range(0, len(shown), a_row):
        part = shown[k:k + a_row]
        for i in part:
            if i in p['run']:
                S.differ([('with', close(p, i, 0, times)), ('without', close(p, i, 1, times))], f'{name}: the closes of {unit} {p["keys"][i]}')
        rows.append((f'{name}, WITH ITS LIGHT (the game\'s scene): EVERY {unit.upper()}, {unit}s {p["keys"][part[0]]} to {p["keys"][part[-1]]}; {cw}x{ch} px of the still about his place'
                     + (f', drawn {times} times its size' if times > 1 else ', at the window\'s own size') + '. Under each: the light\'s pixels and those it hid.', [(say(i), close(p, i, 0, times)) for i in part]))
        rows.append((f'{name}, WITHOUT IT: the same {unit}s of the same ride, its light painted by nothing: what stands under it.', [(f'{unit} {p["keys"][i]}', close(p, i, 1, times)) for i in part]))
    return rows


def said(p, unit):
    c = p['cells']
    full = max(c, key=lambda x: x['pxOfTheLight'])
    most = max(c, key=lambda x: x['pxItHid'])
    return (f'ONE RUN of {len(p["run"])} {unit}s ({unit}s {c[0]["step"]} to {c[-1]["step"]}); '
            + (f'equal pixel for pixel on the {unit}s {", ".join(str(q) for q in p["quiet"])}; ' if p['quiet'] else '')
            + f'the light is {min(x["pxOfTheLight"] for x in c)} to {full["pxOfTheLight"]} px (the most at {unit} {full["step"]}; {c[0]["pxOfTheLight"]} px on its first {unit}); '
            f'it HID, {unit} by {unit}, {", ".join(str(x["pxItHid"]) for x in c)} px (the most {most["pxItHid"]} at {unit} {most["step"]}); '
            f'the share of it over his collar\'s line ({p["collarPx"]:.1f} px over his place), in percent: {", ".join(f"{x["shareOfItOverTheCollar"] * 100:.0f}" for x in c)}; '
            f'its top stands {min(x["topOfItOverHisPlacePx"] for x in c)} to {max(x["topOfItOverHisPlacePx"] for x in c)} px over his place')


def main():
    ap = argparse.ArgumentParser()
    for n in ('level', 'levelnone', 'revive', 'revivenone', 'main'):
        ap.add_argument('--' + n, required=True)
    ap.add_argument('--pages', help='a folder of stills of the real page (tools/view.mjs), one a step in s<step>/, with the interface')
    ap.add_argument('--look', action='store_true', help='a look for the maker: the leaf goes under out/work, no record')
    ap.add_argument('--faults', default='NOT YET LOOKED AT.')
    a = ap.parse_args()
    lv = pair(a.level, a.levelnone, ['level'], True)
    rv = pair(a.revive, a.revivenone, ['revive', 'reviveFloor'], False)
    commit = lv['head']['commit']
    if rv['head']['commit'] != commit:
        S.die('the level\'s sets and the revive\'s are of two commits')
    if R.git('diff', '--quiet', commit, '--', 'src').returncode != 0:
        S.die(f'src/ of this tree is not that of {commit[:8]}')
    if lv['beginsInside']:
        S.die('the level\'s light is wanted from the stand\'s first step (the still of --tick)')
    if not rv['beginsInside']:
        S.die('the revive\'s stills must hold a tick before the revive')
    stand = [s['tick'] for s in lv['stills']]
    stood = sum(1 for t in stand if t == stand[0])
    if any(lv['stills'][i]['tick'] != stand[0] for i in lv['run']):
        S.die('a step of the level\'s light lies after the stand')
    rows = []
    real = None
    if a.pages:
        got = []
        for d in sorted((S.WORK / a.pages).glob('s*'), key=lambda q: int(q.name[1:])):
            v = json.load(open(d / 'view.json'))
            f = v['files'][0]
            if v['commit'] != commit or v['dirty'] or not v['pass'] or v['replay'] != lv['facts']['replay'] or f['window'] != WINDOW or f['step'] != int(d.name[1:]) or not f['interface']:
                S.die(f'{d}: not a still of the real page of this commit, a clean tree, this ride and this window')
            if hashlib.sha256((ROOT / f['file']).read_bytes()).hexdigest() != f['sha256']:
                S.die(f'{f["file"]} is not the file its record names')
            got.append({'step': f['step'], 'worldTick': f['run']['tick'], 'screen': f['screen']['id'], 'moment': f['screen']['moment'], 'file': f['file'],
                        'pic': np.asarray(Image.open(ROOT / f['file']).convert('RGB')).astype(np.int16)})
        hand = [g for g in got if g['screen'] == 'level_up']
        if len(hand) < 2 or any(g['worldTick'] != stand[0] for g in hand) or got[0]['screen'] == 'level_up' or got[-1]['screen'] == 'level_up':
            S.die('the real page\'s stills: one before the hand, two or more of the stand at the level\'s tick, one after it are wanted')
        if hand[0]['step'] != stand[0]:
            S.die('the stand\'s first still of the real page is not the step of the level\'s tick (a ride as recorded has stood at no hand before it)')
        last = hand[-1]
        if last['step'] - hand[0]['step'] < len(lv['run']):
            S.die('the last still of the stand must lie after the light\'s last step')
        for g in hand[:-1]:
            d = np.abs(g['pic'] - last['pic']).sum(axis=2)
            g['differsFromTheLastOfTheStand'] = {'px': int((d > 0).sum()), 'mostOf765': int(d.max()), 'box': None if not d.any() else [int(np.nonzero(d)[1].min()), int(np.nonzero(d)[0].min()), int(np.nonzero(d)[1].max()) + 1, int(np.nonzero(d)[0].max()) + 1]}
        kx, ky = lv['stills'][0]['knight'][0]['px'], lv['stills'][0]['knight'][0]['py']
        bx = (max(0, kx - 560), max(0, ky - 420), min(lv['w'], kx + 560), min(lv['h'], ky + 330))
        cutp = lambda g: g['pic'][bx[1]:bx[3]:2, bx[0]:bx[2]:2].astype(np.uint8)   # noqa: E731
        show = [got[0], hand[0], hand[len(hand) // 2], last, got[-1]]
        S.differ([('before', cutp(got[0])), ('the hand', cutp(hand[0])), ('after', cutp(got[-1]))], 'the real page before, at and after the hand')
        diffs = '; '.join(f'step {g["step"] - hand[0]["step"]} of the stand: {g["differsFromTheLastOfTheStand"]["px"]} px, by {g["differsFromTheLastOfTheStand"]["mostOf765"]} of 765 at the most' for g in hand[:-1])
        rows.append((f'WHAT A PLAYER HAS OVER IT AT A LEVEL (the game\'s own page WITH its interface, tools/view.mjs, the same stored ride; a cut of {bx[2] - bx[0]}x{bx[3] - bx[1]} px about the knight\'s place at half its size): '
                     f'the hand of cards stands over the knight. THE TOOL\'S STILL SHOWS THE HAND AT REST from its first step: how the hand COMES IN over the light (the dimming of the field, the cards\' rise) is NOT SEEN here. '
                     f'MEASURED: each still of the stand against the stand\'s last (step {last["step"] - hand[0]["step"]}, after the light\'s end; the world stands, so what differs is what the scene still moves under the hand): {diffs}.',
                     [(f'step {g["step"]} of the ride, the world at tick {g["worldTick"]}: {"the hand, step " + str(g["step"] - hand[0]["step"]) + " of the stand" if g["screen"] == "level_up" else "no hand"}', cutp(g)) for g in show]))
        real = [{k: v for k, v in g.items() if k != 'pic'} for g in got]

    def twice(p, picks, unit):
        cells = []
        for k in picks:
            i = p['keys'].index(k)
            cells += [(f'{unit} {k}, WITH', close(p, i, 0, 2)), (f'{unit} {k}, WITHOUT', close(p, i, 1, 2))]
        return cells
    lk = [lv['cells'][j]['step'] for j in (0, len(lv['cells']) // 4, len(lv['cells']) // 2)]
    rk = [rv['cells'][j]['step'] for j in (0, len(rv['cells']) // 4, len(rv['cells']) // 2)]
    rows.append((f'A LEVEL GAINED AT TWICE ITS SIZE, steps {lk[0]}, {lk[1]} and {lk[2]} of its light: WITH it and WITHOUT, side by side.', twice(lv, lk, 'step')))
    rows += strips(lv, 'A LEVEL GAINED', 'step', 1)
    rrows = [(f'A REVIVE AT TWICE ITS SIZE, ticks {rk[0]}, {rk[1]} and {rk[2]}: WITH its light and WITHOUT, side by side.', twice(rv, rk, 'tick'))]
    rrows += strips(rv, 'A REVIVE', 'tick', 1)
    made = R.made_when(commit)
    what = ('WHAT IT IS: at a level gained and at a revive the game\'s scene lays a light on the knight: gold motes that rise and a starburst (a revive\'s with a ring of dashes on the floor); src/world/effects/rings.ts, as built; nothing of the game moves here. '
            f'The stills: a STORED ride ridden as recorded on the effects\' dev page (the scene and its painters alone, NO INTERFACE), the computer\'s window {lv["w"]}x{lv["h"]}, the pack as it stands on main {a.main[:8]}; of {commit[:8]} (made {made}). ')
    twice_said = 'Twice: as the scene draws it, and with its light painted by nothing (the dev page\'s --mute). EVERY STEP OF THE LIGHT IS ON THIS LEAF; it is no film. The other three windows are NOT on it. THIS IS LEAF {n} OF 2 (a level gained; a revive).'
    measured = 'MEASURED on the stills themselves (step for step the knight at the same pixel, the bodies as many; every pixel that differs inside the cut shown): the two differ in '
    faults = a.faults.split('|||')
    if len(faults) != 2:
        faults = [a.faults, a.faults]
    S.OUT = S.WORK / a.level / 'leaves' if a.look else HERE / 'proof'
    S.OUT.mkdir(parents=True, exist_ok=True)
    leaves = []
    for n, (title, lines, rws, fault, nm) in enumerate([
        ('A LEVEL GAINED, EVERY STEP OF ITS LIGHT AS THE SCENE DRAWS IT, WITH IT AND WITHOUT, AND THE HAND OF CARDS THAT STANDS OVER IT',
         [what + f'A LEVEL: {lv["facts"]["replay"]}, {lv["per"]:.2f} px a L; the level earned at the world\'s tick {stand[0]}; the world\'s tick STANDS at {stand[0]} through the steps 0 to {stood - 1} of these stills while the hand of cards is open '
          f'(the ride\'s own pick), and the scene\'s count runs on: the stills are the steps of that stand. ' + twice_said.format(n=1), measured + said(lv, 'step') + '.'],
         rows, faults[0], f'A level gained, every step of its light as the scene draws it, with it and without, and the hand of cards over it, Borderland Keep level 1 at tick {stand[0]}, a stored ride'),
        ('A REVIVE, EVERY TICK OF ITS LIGHT AS THE SCENE DRAWS IT, WITH IT AND WITHOUT',
         [what + f'A REVIVE: {rv["facts"]["replay"]}, {rv["per"]:.2f} px a L, ticks {rv["keys"][0]} to {rv["keys"][-1]}; the world runs. ' + twice_said.format(n=2), measured + said(rv, 'tick') + '.'],
         rrows, faults[1], f'A revive, every tick of its light as the scene draws it, with it and without, Borderland Keep level 1 from tick {rv["cells"][0]["step"]}, a stored ride'),
    ], 1):
        im = S.build_sheet(f'DUSK KNIGHT. {title}, a working look (the look sample\'s list, the picture e-motes; row O2822), leaf {n} of 2', [*lines, S.LINE, R.GUARD], rws,
                           ['WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + fault])
        name, size = S.save(im, f'Dusk Knight - {nm}, the computer, the page of {commit[:8]} - main {a.main[:8]}')
        leaves.append({'file': name, 'bytes': size})
    strip = lambda p: {'ride': p['facts']['replay'], 'rideAs': p['facts']['rideAs'], 'page': p['head'], 'pxPerL': p['per'], 'cutAboutHisPlacePx': p['cut'], 'collarOverHisPlacePx': round(p['collarPx'], 2), 'equalPixelForPixel': p['quiet'], 'steps': p['cells']}   # noqa: E731
    out = {'window': WINDOW, 'main': a.main, 'made': made, 'hidFrom': HID, 'level': {**strip(lv), 'worldTick': stand[0], 'stillsAtThatTick': stood}, 'revive': strip(rv),
           'realPage': real, 'leaves': leaves, 'faults': faults}
    if not a.look:
        path = S.OUT / f'motes-strip-wide-{commit[:8]}.measures.json'
        if path.exists():
            S.die(f'{path} stands: a record of a leaf is not written over')
        path.write_text(json.dumps(out, indent=1) + '\n')
    print(json.dumps({'level': said(lv, 'step'), 'revive': said(rv, 'tick'), 'stood': stood, 'cuts': [lv['cut'], rv['cut']], 'realPage': [(g['step'], g.get('differsFromTheLastOfTheStand')) for g in (real or [])], 'leaves': leaves}))


if __name__ == '__main__':
    main()
