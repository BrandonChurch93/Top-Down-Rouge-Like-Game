#!/usr/bin/env python3
"""HOLY STAGE 3, CUT AND WIRED, SEEN IN THE GAME: the three pictures (holycut.py by build-rig.py) laid by the
painter in the build's scene. The lead's order of Dec 7, 2026, 6:44 AM MT: `Then a sheet DRAWN BY THE GAME, not laid
by a script: the four windows at true size, halt and gallop, both facings, the palest and the darkest floor of land
1, and the stop step by step in one window, with your own list of faults`; and of 7:25 AM MT on the sweep's beat
at this stage: `the ONE picture turned further by the rig through the beat, no new picture, in the sweepAt sha, with
a strip of the beat step by step at true size`.

  bash assets-src/mount-destrier/holy-game.sh           (the light pack and the stills: out/work/rider/wing[-<window>]/)
  python3 assets-src/mount-destrier/holy-game-proof.py

MY OWN RIDE (the replay's inputs on this tree's rules, the stick let go for good at the first still so that he and
the view stand). The Holy stage, the pose, the share of his speed lost, the hit and the fall are said by the proof
page (src/world/rider/dev/level.ts: `wing`, `pose`, `fall`); every still is the game's own picture of that tick, cut
round him at the window's own pixels and laid on the sheet pixel for pixel: this script scales and paints nothing.

The sheets set states side by side. The script stops with NOT PROVEN unless
  all four windows were drawn on the same data of this tree with no error of the page, at the rig's stage;
  on every key of the gallop and of the halt, on both floors, the still at the stage differs from the still of the
  same tick without it;
  on every key and both floors the still ON the sweep's tick is, pixel for pixel, the still at rest, and the still
  on the first whole tick after the beat's first share (the wing has opened) differs from it;
  THE BEAT STEP BY STEP, at each gait: the sweep's tick and the first tick after the cue are the still at rest; every
  step of the opening differs from the step before it; the first step it has opened and the last before it closes are
  one picture (it holds whole) and differ from rest; every step of the closing differs from the step before it.
  (How many pixels each step differs from rest is MEASURED into the record and proves nothing: a wing that rises
  under the cape need not change more pixels where it is whole.)
  facing right and left, at the gallop and at the halt, the still at the stage differs from the one without it, and
  the four differ from each other;
  every step of the stop differs from the step before it, and the share lost the painter read grows with it;
  in the hit's white shape, in the hurt's outline and on both keys of the fall the still at the stage differs from
  the one without it.
It measures ON THE STILLS how many pixels the stage changes and the box of them in L from his place on the ground.
Writes proof/holy-game.json and the sheets under proof/ (JPEG of quality 92; 3,000,000 B or more stops it).
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
wing = json.load(open(os.path.join(HERE, 'wing-cut-marks.json')))
M = json.load(open(os.path.join(HERE, 'holy-game-marks.json')))
rig = json.load(open(os.path.join(ROOT, 'src/world/rider/rig.json')))
part = json.load(open(os.path.join(HERE, 'part.json')))
# the scratch pack the stills were drawn from (wing-sweep-pack.sh): its frames, its sheet and what it holds in memory
pack = json.load(open(os.path.join(ROOT, 'out/work/rider/sweep/packed/common/pack.json')))
THREE = [rig['wing']['raised'][k] for k in ('near', 'far', 'ring')]
HELD = pack['parts'][part['part']]['pxPerL']        # the pixels a L the packer holds the mount's pictures at (its own word)
WINDOWS = wing['proof']['windows']
DIRS = {key: os.path.join(ROOT, 'out/work/rider/wing' + ('' if key == 'wide' else f'-{key}')) for key in WINDOWS}
FLOORS = ('the palest floor', 'the darkest floor')    # the order assets-src/rider/moment-proof.py floor-pick prints them in
MOST, QUALITY = 3_000_000, 92
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store "
          "or given a copyright line before Brandon's word in writing.")
STAGE = rig['wing']['raised']['fromStage']
REST = wing['game']['rest']
BEAT = [b[0] for b in wing['game']['beat']]
KEYS = rig['gallop'] + rig['halt']
LEAST = M['leastPx']


def font(size, bold=False):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), size)


F, FS, FB, FT = font(17), font(14), font(18, True), font(27, True)
INK, PAPER, GOLD, DIM = (236, 230, 214), (24, 22, 28), (232, 190, 96), (160, 156, 148)
PAD, GAP, LABEL = 22, 6, 22
probe = ImageDraw.Draw(Image.new('RGB', (4, 4)))


def wrap(text, f, width):
    out, line = [], ''
    for word in text.split(' '):
        t = (line + ' ' + word).strip()
        if probe.textlength(t, font=f) <= width:
            line = t
        else:
            out.append(line); line = word
    return out + [line]


def num(v):
    return ('%.2f' % v).rstrip('0').rstrip('.')


recs = {key: json.load(open(os.path.join(d, 'wing.json'))) for key, d in DIRS.items()}
first = recs[WINDOWS[0]]
for key, r in recs.items():
    if r['treeData'] != first['treeData'] or not r['sameData'] or r['errors'] or r['outside']:
        sys.exit(f"NOT PROVEN: the stills of {key} are not of this tree's data, or the page erred")
    if r['stage'] != STAGE or r['box'] != M['boxL'] or r['slow'] != M['lost'] or not r['sweep'] or sorted(r['keys']) != sorted(KEYS) or sorted(r['reared']) != sorted(rig['rear']):
        sys.exit(f"NOT PROVEN: the stills of {key} are not of the rig's stage, the marks' cut and shares, and every key")


def still(key, name):
    return Image.open(os.path.join(DIRS[key], name + '.png')).convert('RGB')


def differ(a, b):
    return (np.asarray(a).astype(int) != np.asarray(b).astype(int)).any(axis=2)


def box_l(mask, p):
    ys, xs = np.nonzero(mask)
    ox, oy = -M['boxL'][0] * p, -M['boxL'][1] * p
    return [round((xs.min() - ox) / p, 3), round((ys.min() - oy) / p, 3), round((xs.max() + 1 - ox) / p, 3), round((ys.max() + 1 - oy) / p, 3)]


def changed(key, name, without, what):
    """The pixels a still at the stage changes against the one without it; NOT PROVEN under the least."""
    n = int(differ(still(key, name), still(key, without)).sum())
    if n < LEAST:
        sys.exit(f'NOT PROVEN: {what} in {key}: {name} differs from {without} in {n} pixels')
    return n


facts = dict(note="MADE BY assets-src/mount-destrier/holy-game-proof.py. MEASURED on the game's own stills (src/world/rider/dev/proof.mjs --wing --holy --slow): how many pixels the stage changes "
                  'against the still of the same tick without it, the box of them in L from his place on the ground, and what the script proved before it laid the sheets. The pictures are of MY '
                  'OWN RIDE; the Holy stage, the pose, the share of his speed lost, the hit and the fall are said by the proof page.',
             status=STATUS, replay=first['replay'], treeData=first['treeData'], stage=STAGE, lost=M['lost'],
             pack=dict(note='the scratch pack the stills were drawn from, packed from this tree by the game\'s packer (assets-src/mount-destrier/wing-sweep-pack.sh)', frames=len(pack['frames']),
                       sheets=[[s['width'], s['height']] for s in pack['sheets']], memoryBytes=pack['memoryBytes'], theThree={n: [pack['frames'][f"{part['part']}/{n}"][k] for k in ('w', 'h')] for n in THREE},
                       whiteShapesOfTheThreeStored=sum(1 for n in pack['frames'] if any(n.endswith('flash-' + t) for t in THREE)), theMountIsHeldAtPxPerL=HELD), windows={})
for key, r in recs.items():
    p = r['shots'][0]['pxPerL']
    shots = {s['file'][:-4]: s for s in r['shots']}
    w = dict(name=r['window'], width=r['width'], height=r['height'], pxPerL=p, aPackPixelOfTheMountIsDrawn=round(p / HELD, 3), steps=[r['step'], r['lastStep']], foesOnTheField=r['enemies'],
             places=r['places'], floors={})
    for i, floor in enumerate(FLOORS):
        f = dict(keys={}, sides={}, stop=[], more={})
        for state in KEYS:
            rest = still(key, f'{i}-{state}-{REST}')
            n = changed(key, f'{i}-{state}-{REST}', f'{i}-{state}-none', 'the stage on a key')
            if differ(rest, still(key, f'{i}-{state}-{BEAT[0]}')).any():
                sys.exit(f'NOT PROVEN: the sweep\'s own tick changes the still at the stage on {state} in {key}')
            f['keys'][state] = dict(pixelsChanged=n, boxL=box_l(differ(rest, still(key, f'{i}-{state}-none')), p),
                                    pixelsTheWholeBeatChanges=changed(key, f'{i}-{state}-{BEAT[1]}', f'{i}-{state}-{REST}', 'the beat where the wing has opened'))
        sides = [f'{i}-side-{side}-{how}' for side in ('right', 'left') for how in ('gallop', 'halt')]
        for name in sides:
            f['sides'][name[len(f'{i}-side-'):]] = changed(key, f'{name}-{REST}', f'{name}-none', 'the stage, a side and a gait')
        for a in range(len(sides)):
            for b in range(a + 1, len(sides)):
                changed(key, f'{sides[a]}-{REST}', f'{sides[b]}-{REST}', 'two cells set side by side')
        slack = -1.0
        for n in range(len(M['lost']) + 1):
            name = f'{i}-slow-{n}'
            got = dict(pixelsChanged=changed(key, f'{name}-{REST}', f'{name}-none', 'the stage, a step of the stop'), key=shots[f'{name}-{REST}']['key'])
            if n > 0:
                got['pixelsFromTheStepBefore'] = changed(key, f'{name}-{REST}', f'{i}-slow-{n - 1}-{REST}', 'a step of the stop and the one before')
            if n < len(M['lost']):
                s = shots[f'{name}-{REST}']
                if s['lost'] != M['lost'][n] or not s['slack'] > slack:
                    sys.exit(f'NOT PROVEN: the share lost the painter read does not grow at step {n} of the stop in {key}')
                slack = s['slack']
                got.update(lostSaid=s['lost'], slackThePainterRead=round(s['slack'], 4))
            f['stop'].append(got)
        # THE BEAT STEP BY STEP, a gait
        ticks = r['sweep']
        opened, closing, over = r['beat'][1]['since'], r['beat'][-1]['since'], r['over']
        if ticks[0] != 0 or ticks[-1] != over or opened not in ticks or closing - 1 not in ticks or ticks != sorted(set(ticks)):
            sys.exit(f'NOT PROVEN: the ticks of the beat in {key} are not from the sweep\'s tick to the first after the cue')
        f['sweep'] = {}
        for how in ('gallop', 'halt'):
            name = lambda t: f'{i}-sweep-{how}-{t}'
            rest = still(key, name(0))
            if differ(rest, still(key, name(over))).any() or differ(rest, still(key, f'{i}-side-right-{how}-{REST}')).any():
                sys.exit(f'NOT PROVEN: the sweep\'s tick or the first tick after the cue is not the still at rest ({how}, {key})')
            if differ(still(key, name(opened)), still(key, name(closing - 1))).any():
                sys.exit(f'NOT PROVEN: the wing does not hold whole between its opening and its closing ({how}, {key})')
            steps = []
            for a, t in enumerate(ticks):
                got = dict(ticksSince=t, key=shots[name(t)]['key'], pixelsFromRest=int(differ(rest, still(key, name(t))).sum()))
                if a > 0 and t != closing - 1:
                    got['pixelsFromTheStepBefore'] = changed(key, name(t), name(ticks[a - 1]), 'a step of the beat and the one before')
                steps.append(got)
            whole = [s for s in steps if s['ticksSince'] == opened][0]['pixelsFromRest']
            if whole < LEAST:
                sys.exit(f'NOT PROVEN: the wing where it is whole does not differ from rest ({how}, {key})')
            f['sweep'][how] = steps
        for hit in ('flash', 'hurt'):
            f['more'][hit] = changed(key, f'{i}-{hit}-{REST}', f'{i}-{hit}-none', 'the stage in a hit')
        for state in rig['rear']:
            f['more'][f'fall-{state}'] = changed(key, f'{i}-fall-{state}-{REST}', f'{i}-fall-{state}-none', 'the stage in the fall')
        w['floors'][floor] = f
    facts['windows'][key] = w
facts['proven'] = ['all four windows on the same data of this tree, no error of the page, at the stage the rig names',
                   f'on every key of the gallop and of the halt, on both floors, the still at the stage differs from the still without it in {LEAST} pixels or more',
                   'on every key and both floors the still on the sweep\'s own tick is the still at rest pixel for pixel, and the still on the first whole tick the wing has opened differs from it',
                   'the beat step by step at each gait: the sweep\'s tick and the first tick after the cue are the still at rest; every step of the opening and of the closing differs from the step before it; '
                   'the first step it has opened and the last before it closes are one picture, which differs from rest',
                   'facing right and left, at the gallop and at the halt: each differs from the one without the stage, and the four from each other',
                   'every step of the stop differs from the step before it and the share lost the painter read grows with it',
                   'in the hit\'s white shape, in the hurt\'s outline and on both keys of the fall the still at the stage differs from the one without it']

# ---------------------------------------------------------------- the sheets
def crop_to(img, p, box):
    b = M['boxL']
    return img.crop((round((box[0] - b[0]) * p), round((box[1] - b[1]) * p), round((box[2] - b[0]) * p), round((box[3] - b[1]) * p)))


def sheet(title, sub, rows, foot, name):
    """rows: [(row label, [(cell label, image)])]. Every image is laid pixel for pixel."""
    width = max(sum(c[1].width for c in cells) + GAP * (len(cells) - 1) for _, cells in rows) + 2 * PAD
    heads = wrap(title, FT, width - 2 * PAD)
    subs = wrap(sub, F, width - 2 * PAD)
    feet = [l for t in foot for l in wrap(t, FS, width - 2 * PAD)]
    height = PAD + 36 * len(heads) + len(subs) * 22 + 10 + sum(LABEL + 24 + max(c[1].height for c in cells) + 10 for _, cells in rows) + len(feet) * 18 + PAD
    im = Image.new('RGB', (width, height), PAPER)
    d = ImageDraw.Draw(im)
    y = PAD
    for l in heads:
        d.text((PAD, y), l, font=FT, fill=GOLD); y += 36
    for l in subs:
        d.text((PAD, y), l, font=F, fill=INK); y += 22
    y += 10
    for label, cells in rows:
        d.text((PAD, y), label, font=FB, fill=GOLD); y += 24
        x = PAD
        for text, img in cells:
            d.text((x, y), text, font=FS, fill=INK)
            im.paste(img, (x, y + LABEL))
            x += img.width + GAP
        y += LABEL + max(c[1].height for c in cells) + 10
    for l in feet:
        d.text((PAD, y), l, font=FS, fill=DIM); y += 18
    out = os.path.join(HERE, 'proof', f'{name} - {width}x{height}.jpg')
    for old in os.listdir(os.path.join(HERE, 'proof')):
        if old.startswith(name + ' - '):
            _removes_nothing(os.path.join(HERE, 'proof', old))
    im.save(out, quality=QUALITY)
    size = os.path.getsize(out)
    if size >= MOST:
        sys.exit(f'NOT WRITTEN AS RULED: {os.path.basename(out)} is {size} B')
    print(os.path.basename(out), size)
    return os.path.basename(out)


HEAD = 'Dusk Knight - Holy stage 3 DRAWN BY THE GAME'
TRUE = 'Every cell is the game\'s own picture, cut round him and laid pixel for pixel at the window\'s true size: nothing scaled, nothing painted by a script.'
made = []
for key, r in recs.items():
    p = r['shots'][0]['pxPerL']
    rows = []
    for i, floor in enumerate(FLOORS):
        cells = []
        for how, box in (('gallop', M['boxL']), ('halt', M['haltBoxL'])):
            for side in ('right', 'left'):
                cells.append((f'{how}, facing {side}', crop_to(still(key, f'{i}-side-{side}-{how}-{REST}'), p, box)))
        rows.append((f'{floor.upper()} of land 1', cells))
    made.append(sheet(f'HOLY STAGE {STAGE} DRAWN BY THE GAME: {r["window"]}, {r["width"]}x{r["height"]}',
                      f'The raised near wing (ONE picture, turned by the rig), the far wing darker and further back, the ring of eight rays. {TRUE} 1 L is {num(p)} px here; '
                      f'a pixel of the mount\'s pictures as the pack holds them is drawn {num(p / HELD)} times its size.',
                      rows, [STATUS], f'{HEAD}, {r["window"]}, halt and gallop, both facings, the palest and the darkest floor'))
key = M['stopWindow']
r = recs[key]; p = r['shots'][0]['pxPerL']
shots = {s['file'][:-4]: s for s in r['shots']}
rows = []
for i in M['stopFloors']:
    cells = []
    for n in range(len(M['lost']) + 1):
        s = shots[f'{i}-slow-{n}-{REST}']
        text = f'the halt ({s["key"]})' if n == len(M['lost']) else f'{round(M["lost"][n] * 100)} % of his speed lost ({s["key"]})'
        cells.append((text, crop_to(still(key, f'{i}-slow-{n}-{REST}'), p, M['stopBoxL'])))
    half = (len(cells) + 1) // 2
    rows.append((f'{FLOORS[i].upper()} of land 1: the stop, step by step', cells[:half]))
    rows.append(('', cells[half:]))
made.append(sheet(f'HOLY STAGE {STAGE} DRAWN BY THE GAME: THE STOP STEP BY STEP, {r["window"]}, {r["width"]}x{r["height"]}',
                  f'One tick of the gallop; his item is made to have lost each share of his riding speed by the proof page, the painter turns the wings between the gaits as the cape falls; '
                  f'the last cell is the halt\'s own key. {TRUE} How many ticks the rules\' own stop lasts: UNKNOWN to this sheet.',
                  rows, [STATUS], f'{HEAD}, the stop step by step, {r["window"]}'))
key = M['sweepWindow']
r = recs[key]; p = r['shots'][0]['pxPerL']
ticks, opened, closing = r['sweep'], r['beat'][1]['since'], r['beat'][-1]['since']
rows = []
for i in M['sweepFloors']:
    for how, box in (('gallop', M['boxL']), ('halt', M['haltBoxL'])):
        cell = lambda t: ('the sweep\'s tick: at rest' if t == 0 else f'{t} ticks after: whole' if t in (opened, closing - 1) else 'the first tick after the cue: at rest' if t == r['over'] else f'{t} ticks after',
                          crop_to(still(key, f'{i}-sweep-{how}-{t}'), p, box))
        rows.append((f'{FLOORS[i].upper()} of land 1, the {how}: THE WING OPENS', [cell(t) for t in ticks if t <= opened]))
        rows.append((f'the {how}: IT CLOSES (between, from tick {opened} to tick {closing - 1}, it holds whole: the two cells are one picture)', [cell(t) for t in ticks if t >= closing - 1]))
made.append(sheet(f'HOLY STAGE {STAGE} DRAWN BY THE GAME: THE SWEEP\'S BEAT STEP BY STEP, {r["window"]}, {r["width"]}x{r["height"]}',
                  f'A WORKING PICK, not approved (the offer of the film, ruled Dec 7, 2026, 8:50 AM MT; since then the far wing still at the halt, 9:58 AM MT, and the arc shorter at the gallop, 10:43 AM MT): ONE picture a wing, moved and turned about its root by the rig through the beat, the near wing down and out, no new picture. His item is made to say a sweep that many ticks ago by the proof page '
                  f'(the item\'s own sweepAt); the cue is {num(r["cueTicks"])} ticks long. ONE tick of the ride in every cell, so the horse\'s key holds and the wing alone moves: in the game the horse '
                  f'gallops on under it. The light of the sweep (the effects\' painter\'s) is not on this sheet. {TRUE}',
                  rows, [STATUS], f'{HEAD}, the sweep\'s beat step by step, {r["window"]}'))
key = M['moreWindow']
r = recs[key]; p = r['shots'][0]['pxPerL']
rows = []
for i, floor in enumerate(FLOORS):
    cells = [('a hit: the white shape', still(key, f'{i}-flash-{REST}')), ('hurt: the outline round the rig', still(key, f'{i}-hurt-{REST}'))]
    cells += [(f'the fall, {state}', still(key, f'{i}-fall-{state}-{REST}')) for state in rig['rear']]
    rows.append((f'{floor.upper()} of land 1', [(t, crop_to(im, p, M['moreBoxL'])) for t, im in cells]))
made.append(sheet(f'HOLY STAGE {STAGE} DRAWN BY THE GAME: A HIT, THE HURT\'S OUTLINE AND THE FALL, {r["window"]}, {r["width"]}x{r["height"]}',
                  f'The three pictures whitened with the horse in a hit (their white shape is made at the draw: none is stored), inside the hurt\'s outline, and carried round the hind hoof on the '
                  f'two rearing keys of the death moment. {TRUE}', rows, [STATUS], f'{HEAD}, a hit, the hurt\'s outline and the fall, {r["window"]}'))
facts['sheets'] = made
json.dump(facts, open(os.path.join(HERE, 'proof', 'holy-game.json'), 'w'), indent=1)
print('PROVEN:', len(facts['proven']), 'clauses;', len(made), 'sheets')
