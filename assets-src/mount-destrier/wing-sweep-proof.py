#!/usr/bin/env python3
"""THE WING OPENING WITH THE SWEEP, ONE SHEET (the lead's order of Dec 7, 2026, 1:41 AM MT: `the wing opening with
the sweep as a proof on a scratch page (no src), one sheet`).

  node assets-src/mount-destrier/wing-sweep-ride.mjs     (the ride by the rules: out/work/rider/sweep/ride.json)
  node assets-src/mount-destrier/wing-sweep.mjs          (the stills: out/work/rider/sweep/stills/)
  python3 assets-src/mount-destrier/wing-sweep-proof.py

Every still is the game's own picture of a tick of that ride, cut round him at the window's own pixels. Each tick
is cut twice: TODAY (the painter is told of no sweep, as in the build: the item does not say it) and TOLD (the
painter is told how many ticks ago the rules swept, by the proof page's own word; the rules' tick, not a pick).
Nothing is scaled but the last row of each sweep, which says so.

The sheet sets the two side by side. The script stops with NOT PROVEN unless
  the stills were drawn on the data of this tree, the page said no error, and on the sweep's tick the page stood at
  the ride's own step and place;
  the ride shows no line of the mount's mutation but the Holy line at the stage the wing opens from;
  on the tick before the sweep the two stills are the same pixel for pixel;
  on every tick cut inside the wing's cue the two differ, and every pixel that differs lies inside the enlarged
  row's cut (the wing and nothing else changes);
  on every tick cut from the end of the cue on the two are the same pixel for pixel again;
  where he stands, the bare piece of ground is lit on the sweep's tick and dark again on a tick cut inside the cue.
It measures ON THE STILLS how many pixels the telling changes and for how many ticks the game's light of the sweep
is on the ground. Writes proof/wing-sweep.json and the sheet under proof/ (JPEG of quality 92; 3,000,000 B or more
stops it).

NO PLAYER'S RIDE: what this script makes hangs on wing-sweep-ride.mjs (tests/sim/cards/outside-rides.list.ts). After
it, `python3 assets-src/mount-destrier/hand-set.py` lays HAND-SET and the facts line (playersRide: false) into its
record and its sheet's title; tests/world/rider/hand-set.test.ts is red until then.
"""
import json, os, shutil, sys, tempfile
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
sheet = json.load(open(os.path.join(HERE, 'wing-sweep-sheet.json')))
pick, texts = sheet['stills'], sheet['words']
game = json.load(open(os.path.join(HERE, 'proof', 'wing-game.json')))          # the cue and the stage the cut wing was proven with
STILLS = os.path.join(ROOT, 'out/work/rider/sweep/stills')
rec = json.load(open(os.path.join(STILLS, 'stills.json')))
ride = json.load(open(os.path.join(ROOT, 'out/work/rider/sweep/ride-facts.json')))
MOST, QUALITY = 3_000_000, 92
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store "
          "or given a copyright line before Brandon's word in writing.")
CUE, STAGE = game['cueTicks'], game['stage']
TITLE = 'Dusk Knight - The wing opening with the sweep, drawn by the game, wide screen'


def font(size, bold=False):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), size)


F, FS, FB, FT = font(17), font(14), font(18, True), font(27, True)
INK, PAPER, GOLD, DIM = (236, 230, 214), (24, 22, 28), (232, 190, 96), (160, 156, 148)
PAD, GAP, LABEL = 22, 6, 20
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


def fill(text, facts):
    for k, v in facts.items():
        text = text.replace('{' + k + '}', str(v))
    if '{' in text:
        sys.exit('NOT PROVEN: a word of the sheet is not filled: ' + text)
    return text


def still(name):
    return np.asarray(Image.open(os.path.join(STILLS, name)).convert('RGB')).astype(np.int16)


def age_word(age):
    if age < 0:
        return texts['ages']['before'].replace('{n}', str(-age))
    return texts['ages']['at'] if age == 0 else texts['ages']['after'].replace('{n}', str(age))


# ---------------------------------------------------------------- the stills, proven and measured
if rec['treeData'] != game['treeData'] or not rec['sameData'] or rec['errors']:
    sys.exit('NOT PROVEN: the stills are not of this tree\'s data, or the page erred')
if rec['window'] != 'wide screen' or pick['window'] != 'wide':
    sys.exit('NOT PROVEN: the stills are not of the wide screen')
px = rec['pxPerL']
shown = pick['shown']
if any(a not in pick['ages'] for a in shown) or any(a not in pick['ages'] for _, a in pick['big']):
    sys.exit('NOT PROVEN: an age of the sheet was not cut')
if min(pick['ages']) >= 0 or max(pick['ages']) < CUE or CUE - 1 not in pick['ages']:
    sys.exit('NOT PROVEN: the ages do not hold a tick before the sweep, the last tick of the cue and its end')
cb = pick['closeBoxL']
measured = []
for s in rec['sweeps']:
    if s['lines'] != ['holy%d' % STAGE]:
        sys.exit(f"NOT PROVEN: at sweep {s['n']} the ride shows {s['lines']}, not the Holy line of stage {STAGE} alone")
    if s['pageStep'] != s['step'] or s['placeOff'] != 0:
        sys.exit(f"NOT PROVEN: at sweep {s['n']} the page did not stand where the ride stood")
    b = s['boxL']
    if cb[0] < b[0] or cb[1] < b[1] or cb[2] > b[2] or cb[3] > b[3]:
        sys.exit('NOT PROVEN: the enlarged cut lies outside the still')
    # the enlarged cut, in the still's pixels
    close = [int(round((cb[0] - b[0]) * px)), int(round((cb[1] - b[1]) * px)), int(round((cb[2] - b[0]) * px)), int(round((cb[3] - b[1]) * px))]
    s['close'] = close
    row = dict(n=s['n'], word=s['word'], tick=s['tick'], step=s['step'], speedLPerS=round(s['speed'], 2), foes=s['foes'], keys=[], changed=[])
    for st in s['stills']:
        today, told = still(st['today']['file']), still(st['told']['file'])
        diff = np.abs(today - told).max(axis=2) > 0
        count = int(diff.sum())
        if st['age'] < 0 or st['age'] >= CUE:
            if count:
                sys.exit(f"NOT PROVEN: sweep {s['n']}, age {st['age']}: the two stills differ by {count} pixels outside the cue")
        else:
            if not count:
                sys.exit(f"NOT PROVEN: sweep {s['n']}, age {st['age']}: the two stills are the same inside the cue")
            ys, xs = np.nonzero(diff)
            if xs.min() < close[0] or ys.min() < close[1] or xs.max() >= close[2] or ys.max() >= close[3]:
                sys.exit(f"NOT PROVEN: sweep {s['n']}, age {st['age']}: a pixel outside the enlarged cut differs")
        if st['today']['key'] != st['told']['key']:
            sys.exit('NOT PROVEN: the two stills of one tick are of two keys')
        row['changed'].append(dict(age=st['age'], pixels=count, key=st['told']['key']))
        if st['told']['key'] not in row['keys']:
            row['keys'].append(st['told']['key'])
    inside = [c['pixels'] for c in row['changed'] if 0 <= c['age'] < CUE]
    row['changedLeast'], row['changedMost'] = min(inside), max(inside)
    row['cellPixels'] = s['stills'][0]['today']['w'] * s['stills'][0]['today']['h']
    # THE LIGHT'S LIFE: where he stands and the camera with him, a bare piece of ground against the tick before the sweep.
    if s['bareL']:
        r = s['bareL']
        x0, y0, x1, y1 = [int(round(v)) for v in ((r[0] - b[0]) * px, (r[1] - b[1]) * px, (r[2] - b[0]) * px, (r[3] - b[1]) * px)]
        ref = still([st for st in s['stills'] if st['age'] == -1][0]['today']['file'])[y0:y1, x0:x1]
        lit = []
        for st in s['stills']:
            if st['age'] < 0:
                continue
            n = int((np.abs(still(st['today']['file'])[y0:y1, x0:x1] - ref).max(axis=2) > pick['lightOver']).sum())
            lit.append(dict(age=st['age'], pixels=n))
        on = []
        for l in lit:                      # the run of lit ticks from the sweep's tick on
            if not l['pixels']:
                break
            on.append(l['age'])
        if not on or on[0] != 0 or len(on) == len(lit) or on != list(range(len(on))) or on[-1] + 1 >= CUE:
            sys.exit(f"NOT PROVEN: sweep {s['n']}: the bare piece does not show the light go on with the sweep and off inside the cue: {lit}")
        row['light'] = dict(bareL=r, piecePixels=(x1 - x0) * (y1 - y0), lit=lit, onTicks=len(on), lastLitAge=on[-1], firstDarkAge=on[-1] + 1)
    measured.append(row)
lights = [m['light'] for m in measured if 'light' in m]
if len(lights) != 1:
    sys.exit('NOT PROVEN: the light is to be measured on one standing sweep')
light = lights[0]
stage_at = [g for g in ride['stages'] if g['element'] == 'Holy' and g['stage'] == STAGE]
if len(stage_at) != 1:
    sys.exit('NOT PROVEN: the ride does not reach the stage by the rules')
beat = game['beat']
FACTS = dict(stage=STAGE, cue=CUE, cueLast=CUE - 1, lightTicks=light['onTicks'], lightLast=light['lastLitAge'], lightDark=light['firstDarkAge'],
             openAfter=CUE - light['onTicks'], spreadAt=beat[1]['since'], closeAt=beat[2]['since'], period=ride['periodTicks'],
             starter=ride['starter'], seed=ride['seed'], stageTick=stage_at[0]['tick'], steps=ride['steps'], lastTick=ride['tick'],
             px=num(px), times=pick['times'] * 100, least=min(m['changedLeast'] for m in measured), most=max(m['changedMost'] for m in measured),
             haltFrom=ride['halt']['from'], haltTo=ride['halt']['to'])
for m in measured:
    for k in ('tick', 'step', 'speedLPerS', 'foes', 'changedLeast', 'changedMost', 'cellPixels'):
        FACTS['s%d_%s' % (m['n'], k)] = m[k]
    FACTS['s%d_keys' % m['n']] = len(m['keys'])


# ---------------------------------------------------------------- the sheet
def strip(cells):
    """cells: [(label, image)] laid left to right with their labels over them."""
    w = sum(im.width for _, im in cells) + GAP * (len(cells) - 1)
    h = LABEL + max(im.height for _, im in cells)
    out = Image.new('RGB', (w, h), PAPER)
    d = ImageDraw.Draw(out)
    x = 0
    for label, im in cells:
        d.text((x, 1), label, font=FS, fill=INK)
        out.paste(im, (x, LABEL))
        x += im.width + GAP
    return out


blocks = []                                 # ('title'|'head'|'text'|'dim'|'bullet'|'image'|'gap', thing)
blocks.append(('title', texts['title']))
for t in texts['intro']:
    blocks.append(('text', fill(t, FACTS)))
    blocks.append(('gap', 6))
for s in rec['sweeps']:
    facts = dict(FACTS, n=s['n'], word=s['word'], tick=s['tick'], step=s['step'], speed=num(s['speed']), foes=s['foes'])
    by_age = {st['age']: st for st in s['stills']}
    blocks.append(('gap', 10))
    blocks.append(('head', fill(texts['rows']['sweep'], facts)))
    for which in ('today', 'told'):
        blocks.append(('text', fill(texts['rows'][which], facts)))
        blocks.append(('image', strip([(age_word(a) + ', ' + by_age[a][which]['key'], Image.open(os.path.join(STILLS, by_age[a][which]['file'])).convert('RGB')) for a in shown])))
    blocks.append(('text', fill(texts['rows']['big'], facts)))
    c = s['close']
    cells = []
    for which, a in pick['big']:
        im = Image.open(os.path.join(STILLS, by_age[a][which]['file'])).convert('RGB').crop(tuple(c))
        cells.append((texts['big'][which] + ', ' + age_word(a), im.resize((im.width * pick['times'], im.height * pick['times']), Image.NEAREST)))
    blocks.append(('image', strip(cells)))
for head, rows in texts['foot']:
    blocks.append(('gap', 12))
    blocks.append(('head', head))
    for t in rows:
        blocks.append(('bullet', fill(t, FACTS)))
blocks.append(('gap', 12))
blocks.append(('dim', STATUS))

width = 2 * PAD + max(b[1].width for b in blocks if b[0] == 'image')
body = width - 2 * PAD
lines = []                                   # (kind, thing, step)
for kind, thing in blocks:
    if kind == 'title':
        lines.append((FT, GOLD, thing, 42))
    elif kind == 'head':
        lines += [(FB, GOLD, l, 26) for l in wrap(thing, FB, body)]
    elif kind in ('text', 'dim'):
        lines += [(F, INK if kind == 'text' else DIM, l, 23) for l in wrap(thing, F, body)]
    elif kind == 'bullet':
        lines += [(F, INK, ('- ' if n == 0 else '  ') + l, 23) for n, l in enumerate(wrap(thing, F, body - 24))]
    elif kind == 'gap':
        lines.append((None, None, None, thing))
    else:
        lines.append(('image', None, thing, thing.height + 10))
height = 2 * PAD + sum(l[3] for l in lines)
page = Image.new('RGB', (width, height), PAPER)
d = ImageDraw.Draw(page)
y = PAD
for f, colour, thing, step in lines:
    if f == 'image':
        page.paste(thing, (PAD, y))
    elif f is not None:
        d.text((PAD, y), thing, font=f, fill=colour)
    y += step

PROOF = os.path.join(HERE, 'proof')
for old in os.listdir(PROOF):
    if old.startswith(TITLE):
        _removes_nothing(os.path.join(PROOF, old))
name = f'{TITLE} - {page.width}x{page.height}.jpg'
tmp = tempfile.mkdtemp()
path = os.path.join(tmp, 'page.jpg')
page.save(path, quality=QUALITY)
size = os.path.getsize(path)
if size >= MOST:
    sys.exit(f'NOT PROVEN: {name} is {size} bytes')
shutil.move(path, os.path.join(PROOF, name))
shutil.rmtree(tmp)
out = dict(
    note=("MADE BY assets-src/mount-destrier/wing-sweep-proof.py. MEASURED on the game's own stills of a ride by the rules (wing-sweep-ride.mjs, wing-sweep.mjs): "
          "each tick cut twice, the painter told of no sweep (as in the build today) and told the rules' own tick of the sweep; how many pixels the telling changes, "
          "and for how many ticks the game's light of the sweep is on a bare piece of ground where he stands. Nothing under src/ was changed for it."),
    status=STATUS, treeData=rec['treeData'], window=rec['window'], width=rec['width'], height=rec['height'], pxPerL=px, browser=rec['browser'], drawing=rec['drawing'],
    ride=dict(starter=ride['starter'], seed=ride['seed'], steps=ride['steps'], lastTick=ride['tick'], stages=ride['stages'], halt=ride['halt'], periodTicks=ride['periodTicks'],
              sweeps=ride['sweeps']),
    stage=STAGE, cueTicks=CUE, beat=beat, lightOver=pick['lightOver'], sweeps=measured, page=dict(file='proof/' + name, bytes=size))
json.dump(out, open(os.path.join(PROOF, 'wing-sweep.json'), 'w'), indent=1)
open(os.path.join(PROOF, 'wing-sweep.json'), 'a').write('\n')
print(size, name)
print(json.dumps({k: v for k, v in FACTS.items()}))
