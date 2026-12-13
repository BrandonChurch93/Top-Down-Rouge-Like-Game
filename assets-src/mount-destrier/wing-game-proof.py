#!/usr/bin/env python3
"""THE NEAR WING, CUT, SEEN IN THE GAME: the cut frames (wingcut.py by build-rig.py) laid by the painter in the
build's scene. The lead's order of Dec 7, 2026, 12:53 AM MT: `Report with a sheet of stills drawn by the game
itself, at true size, with your own list of faults`; and, for the wing laid BACK, of 3:18 AM MT: `one proof sheet:
the four windows at true size and 300 percent, facing left too, and BACK beside the far wing of stage 3`.

  bash assets-src/mount-destrier/wing-game.sh           (the light pack and the stills: out/work/rider/wing[-<window>]/)
  python3 assets-src/mount-destrier/wing-far-look.py    (the look of the far wing: out/work/rider/far/)
  python3 assets-src/mount-destrier/wing-game-proof.py

MY OWN RIDE (the replay's inputs on this tree's rules, the stick let go for good at the first still so that he and
the view stand). The Holy stage, the tick of the sweep, the pose, the hit and the fall are said by the proof page
(src/world/rider/dev/level.ts: `wing`, `pose`, `fall`); every still is the game's own picture of that tick, cut
round him at the window's own pixels, nothing scaled but the cells that say so. The cells of the far wing are NOT
the game's: a script lays them (wing-far-look.py) and the sheet says so.

The sheet sets states side by side. The script stops with NOT PROVEN unless
  all four windows were drawn on the same data of this tree with no error of the page;
  on every key of the gallop and of the halt, on both floors, the still with the wing at rest, the one of the first
  part of its beat and the one of the second each differ from the still without the wing AND from each other;
  the third part of the beat is, pixel for pixel, the still of the first, and the first tick after the cue the
  still of the wing at rest;
  looking left, in the hurt's outline, on both keys of the fall and, spread, in the hit's white shape the still
  with the wing differs from the one without (FOLDED and laid back the wing lies inside his own white shape in a
  hit, so that still is only measured: `insideTheWhiteShape`);
  no pixel differs from the still without the wing further than `proof.reachL` (wing-cut-marks.json) from his place;
  every still the sheet sets beside another differs from it.
It measures ON THE STILLS how many pixels the wing changes, the box of them, and how far the wing's box steps
between the halt's two keys.
Writes proof/wing-game.json and ONE sheet under proof/ (JPEG of quality 92; 3,000,000 B or more stops it).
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
sys.path.insert(0, HERE)
import wingcut   # noqa: E402  (the tone of a colour as the cut compares it)
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
marks = json.load(open(os.path.join(HERE, 'wing-cut-marks.json')))
texts = json.load(open(os.path.join(HERE, 'wing-game-sheet.json')))
cut = json.load(open(os.path.join(HERE, 'proof', 'wing-cut.json')))
rig = json.load(open(os.path.join(ROOT, 'src/world/rider/rig.json')))
P = marks['proof']
DIRS = {key: os.path.join(ROOT, 'out/work/rider/wing' + ('' if key == 'wide' else f'-{key}')) for key in P['windows']}
FAR = os.path.join(ROOT, 'out/work/rider/far')
FLOORS = ('the palest', 'the darkest')        # the order assets-src/rider/moment-proof.py floor-pick prints them in
MOST, QUALITY = 3_000_000, 92
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store "
          "or given a copyright line before Brandon's word in writing.")
REST = marks['game']['rest']
BEAT = [b[0] for b in marks['game']['beat']]
WINGS = [REST] + BEAT[:2]                      # the three states of the wing, as they grow
STATES = ['none'] + WINGS
KEYS = rig['gallop'] + rig['halt']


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


# ---------------------------------------------------------------- the stills, proven and measured
recs = {key: json.load(open(os.path.join(d, 'wing.json'))) for key, d in DIRS.items()}
first = recs['wide']
for key, r in recs.items():
    if r['treeData'] != first['treeData'] or not r['sameData'] or r['errors'] or r['outside']:
        sys.exit(f'NOT PROVEN: the stills of {key} are not of this tree\'s data, or the page erred')
    if r['stage'] != marks['game']['fromStage'] or r['box'] != P['boxL'] or sorted(r['keys']) != sorted(KEYS) or sorted(r['reared']) != sorted(rig['rear']):
        sys.exit(f'NOT PROVEN: the stills of {key} are not of the marks\' stage, cut and keys')


def still(key, name):
    return Image.open(os.path.join(DIRS[key], name + '.png')).convert('RGB')


def differ(a, b):
    """Where two stills differ (any channel), as a mask."""
    return (np.asarray(a).astype(int) != np.asarray(b).astype(int)).any(axis=2)


def box_l(mask, shot):
    """The box of a mask in L from his place on the ground, and the furthest pixel of it from that place."""
    ys, xs = np.nonzero(mask)
    p = shot['pxPerL']
    ox, oy = -shot['boxL'][0] * p, -shot['boxL'][1] * p
    far = float(np.hypot(xs + 0.5 - ox, ys + 0.5 - oy).max()) / p
    return [round((xs.min() - ox) / p, 3), round((ys.min() - oy) / p, 3), round((xs.max() + 1 - ox) / p, 3), round((ys.max() + 1 - oy) / p, 3)], far


facts = dict(note='MADE BY assets-src/mount-destrier/wing-game-proof.py. MEASURED on the game\'s own stills (src/world/rider/dev/proof.mjs --wing): how many pixels the wing changes against the still '
                  'of the same tick without it, the box of them in L from his place on the ground, and what the script proved before it laid the sheet. The pictures are of MY OWN RIDE; the Holy '
                  'stage, the sweep\'s tick, the pose, the hit and the fall are said by the proof page.',
             status=STATUS, replay=first['replay'], treeData=first['treeData'], stage=first['stage'], cueTicks=first['cueTicks'], beat=first['beat'], overAtTick=first['over'],
             reachL=P['reachL'], madeFromTheCut=cut['madeFrom']['sha256'], windows={})
worst_far, least_px, most_px, most_inside = 0.0, None, 0, 0
INSIDE = f'flash, {REST}'
for key, r in recs.items():
    shots = {s['file'][:-4]: dict(s, boxL=r['box']) for s in r['shots']}
    w = dict(name=r['window'], width=r['width'], height=r['height'], pxPerL=r['shots'][0]['pxPerL'], steps=[r['step'], r['lastStep']], foesOnTheField=r['enemies'],
             places=r['places'], keysLaidAtStep=r['keys'], floors={})
    for i, floor in enumerate(FLOORS):
        fl = dict(keys={}, more={})
        for k in KEYS:
            none = still(key, f'{i}-{k}-none')
            got = {s: still(key, f'{i}-{k}-{s}') for s in WINGS}
            row = {}
            for n, s in enumerate(WINGS):
                m = differ(none, got[s])
                if not m.any():
                    sys.exit(f'NOT PROVEN: {key} {floor} {k}: the still with the wing {s} is the still without it')
                if n and not differ(got[WINGS[n - 1]], got[s]).any():
                    sys.exit(f'NOT PROVEN: {key} {floor} {k}: the still of {s} is the still of {WINGS[n - 1]}')
                b, far = box_l(m, shots[f'{i}-{k}-{s}'])
                if far > P['reachL']:
                    sys.exit(f'NOT PROVEN: {key} {floor} {k} {s}: a pixel differs {far:.2f} L from his place')
                worst_far = max(worst_far, far)
                row[s] = dict(pixelsChanged=int(m.sum()), boxFromHisPlaceL=b)
                least_px = int(m.sum()) if least_px is None else min(least_px, int(m.sum()))
                most_px = max(most_px, int(m.sum()))
            if not differ(got[WINGS[0]], got[WINGS[2]]).any():
                sys.exit(f'NOT PROVEN: {key} {floor} {k}: the still of {WINGS[2]} is the still of {WINGS[0]}')
            fl['keys'][k] = row
        # the beat: its third part is the first part's picture, the tick after the cue the wing at rest
        k0 = min(r['keys'], key=lambda k: (r['keys'][k], k.startswith('halt')))
        beat = [s for s in shots.values() if s['place'] == i and s['what'] in ('beat', 'over')]
        if len(beat) != len(BEAT) - 2 + 1:
            sys.exit(f'NOT PROVEN: {key} {floor}: the stills of the rest of the beat are not there')
        for s in beat:
            same = still(key, f"{i}-{s['key']}-{s['state']}")
            if differ(same, still(key, s['file'][:-4])).any():
                sys.exit(f"NOT PROVEN: {key} {floor}: the still {s['since']} ticks after the sweep is not the still of the wing {s['state']}")
        fl['beatProven'] = [dict(ticksAfterTheSweep=s['since'], isTheStillOf=s['state'], key=s['key']) for s in beat]
        # looking left, the hit, the hurt's outline, the fall
        pairs = [(f'{i}-left-{how}-none', f'{i}-left-{how}-{s}', f'looking left, {how}, {s}') for how in ('gallop', 'halt') for s in WINGS]
        pairs += [(f'{i}-{hit}-none', f'{i}-{hit}-{s}', f'{hit}, {s}') for hit in ('flash', 'hurt') for s in (WINGS[0], WINGS[2])]
        pairs += [(f'{i}-fall-{k}-none', f'{i}-fall-{k}-{REST}', f'the fall, {k}, {REST}') for k in rig['rear']]
        for a, b, what in pairs:
            m = differ(still(key, a), still(key, b))
            if what == INSIDE:
                # folded and laid back, the wing lies inside his white shape: the pixels are counted, none is asked for
                fl['more'][what] = dict(pixelsChanged=int(m.sum()), insideTheWhiteShape=True)
                most_inside = max(most_inside, int(m.sum()))
                continue
            if not m.any():
                sys.exit(f'NOT PROVEN: {key} {floor}: {what}: the still with the wing is the still without it')
            bl, far = box_l(m, shots[b])
            if far > P['reachL']:
                sys.exit(f'NOT PROVEN: {key} {floor} {what}: a pixel differs {far:.2f} L from his place')
            worst_far = max(worst_far, far)
            fl['more'][what] = dict(pixelsChanged=int(m.sum()), boxFromHisPlaceL=bl)
        # how far the wing's box steps between the halt's two keys (its left edge and its top), folded
        h = [fl['keys'][k][REST]['boxFromHisPlaceL'] for k in rig['halt']]
        fl['haltStepL'] = [round(h[1][0] - h[0][0], 3), round(h[1][1] - h[0][1], 3)]
        w['floors'][floor] = fl
    facts['windows'][key] = w
facts['furthestChangedPixelL'] = round(worst_far, 3)

# ---------------------------------------------------------------- the pages
wide = facts['windows']['wide']
head_gaps = [m['headGapL'] for st in cut['states'].values() for m in st.values()]
ALL = [m for st in cut['states'].values() for m in st.values()]
DARK_TONE = float(wingcut.tone_of(np.array([int(cut['line']['rgb'][i:i + 2], 16) for i in (1, 3, 5)]) / 255)) * 255
STAR = {s: max((m['starCoveredPx'], 100 * m['starCoveredPx'] / m['starPx']) for m in st.values()) for s, st in cut['states'].items()}
FACTS = dict(
    stage=facts['stage'], frames=sum(len(v) for v in cut['states'].values()), keys=len(KEYS) + len(rig['rear']), states=len(WINGS),
    cueTicks=num(facts['cueTicks']), cueS=num(rig['wing']['cueS']), cue=rig['wing']['cue'],
    t1=first['beat'][1]['since'], t2=first['beat'][2]['since'], t3=first['over'],
    least=least_px, most=most_px, inside=most_inside, far=num(worst_far), reach=num(P['reachL']),
    pxs=', '.join(f"{w['name']} {num(w['pxPerL'])}" for w in facts['windows'].values()), windows=len(facts['windows']),
    onLegs=max(m['onTheForelegsPx'] for st in cut['states'].values() for m in st.values() if m['onTheForelegsPx'] is not None),
    backLeast=num(min(m['backOfRootL'] for st in cut['states'].values() for m in st.values())),
    onHead=max(m['onTheHeadPx'] for st in cut['states'].values() for m in st.values()), gapLeast=num(min(head_gaps)), gapMost=num(max(head_gaps)),
    shadeOff=max(m['shadeOffTheHorsePx'] for st in cut['states'].values() for m in st.values()),
    haltStep=num(max(abs(v) for w in facts['windows'].values() for fl in w['floors'].values() for v in fl['haltStepL'])),
    haltStepPx=num(max(abs(v) for fl in wide['floors'].values() for v in fl['haltStepL']) * wide['pxPerL']),
    foldedWide=wide['floors'][FLOORS[0]]['keys'][rig['halt'][0]][REST]['pixelsChanged'], spreadWide=wide['floors'][FLOORS[0]]['keys'][rig['halt'][0]][WINGS[2]]['pixelsChanged'],
    shadeUnder=max(m['shadeUnderTheFloorPx'] for m in ALL), floorTone=num(max(m['shadeFloorTone'] for m in ALL)), darkTone=num(DARK_TONE),
    paleLeast=num(min(m['lowerPaintTone'] for m in ALL)), paleMost=num(max(m['lowerPaintTone'] for m in ALL)),
    goldLeast=num(min(m['clothGoldTone'] for m in ALL)), goldMost=num(max(m['clothGoldTone'] for m in ALL)),
    starLeast=min(m['starPx'] for m in ALL), starMost=max(m['starPx'] for m in ALL),
    starFolded=STAR[REST][0], starFoldedShare=num(STAR[REST][1]), starOpening=STAR[WINGS[1]][0], starSpread=STAR[WINGS[2]][0],
    starHalt=max(m['starCoveredPx'] for st in cut['states'].values() for k, m in st.items() if k not in rig['gallop']),
    times=P['times'] * 100, edgePx=num(cut['line']['wideL'] * wide['pxPerL']), steps=f"{first['step']} to {first['lastStep']}", foes=first['enemies'],
)


def crop_of(box, shot_box, p, left=False):
    """A cut in L from his place as pixels of a still; looking left the cut is mirrored about his place."""
    b = [-box[2], box[1], -box[0], box[3]] if left else box
    return (round((b[0] - shot_box[0]) * p), round((b[1] - shot_box[1]) * p), round((b[2] - shot_box[0]) * p), round((b[3] - shot_box[1]) * p))


def strip(cells):
    w = sum(im.width for _, im in cells) + GAP * (len(cells) - 1)
    out = Image.new('RGB', (w, LABEL + max(im.height for _, im in cells)), PAPER)
    d, x = ImageDraw.Draw(out), 0
    for label, im in cells:
        d.text((x, 1), label, font=FS, fill=INK)
        out.paste(im, (x, LABEL))
        x += im.width + GAP
    return out


def big(im):
    return im.resize((im.width * P['times'], im.height * P['times']), Image.NEAREST)


def sheet():
    blocks = [('title', fill(texts['title'], FACTS))]
    for t in texts['intro']:
        blocks.append(('text', fill(t, FACTS)))
    for key, r in recs.items():
        w = facts['windows'][key]
        p = w['pxPerL']
        blocks.append(('gap', 8))
        blocks.append(('head', fill(texts['window'], dict(FACTS, window=w['name'].upper(), px=num(p), w=w['width'], h=w['height']))))
        true = [(label, still(key, f'0-{name}').crop(crop_of(P['sheetBoxL'], P['boxL'], p, name.startswith('left')))) for label, name in texts['row']]
        close = [(f"{label}, {P['times'] * 100} percent", big(still(key, f'1-{name}').crop(crop_of(P['closeBoxL'], P['boxL'], p, name.startswith('left'))))) for label, name in texts['big']]
        seen = [np.asarray(im) for _, im in true]
        for a in range(len(seen)):
            for b in range(a + 1, len(seen)):
                if seen[a].shape == seen[b].shape and np.array_equal(seen[a], seen[b]):
                    sys.exit(f"NOT PROVEN: {key}: the cell {true[a][0]} equals the cell {true[b][0]}")
        if np.array_equal(np.asarray(close[0][1]), np.asarray(close[1][1])):
            sys.exit(f'NOT PROVEN: {key}: the two enlarged cells are the same')
        blocks.append(('image', strip(true)))
        blocks.append(('image', strip(close)))
    # the look of the far wing: a script's cells, not the game's
    far = json.load(open(os.path.join(FAR, 'far.json')))
    fl = marks['farLook']
    blocks.append(('gap', 8))
    blocks.append(('head', fill(texts['far'], dict(FACTS, window=far['window'], px=num(far['pxPerL'])))))
    def far_cell(key, state, way):
        return Image.open(os.path.join(FAR, f'{key}-{state}-{way}.png')).convert('RGB')
    cells = [(f"{texts['farKeys'][key]}, {texts['farWays'][way]}", far_cell(key, state, way)) for key in fl['keys'] for state in fl['states'] for way in ['none'] + list(fl['ways'])]
    blocks.append(('image', strip(cells)))
    cb = crop_of(fl['closeBoxL'], fl['boxL'], far['pxPerL'])
    blocks.append(('image', strip([(f"{texts['farKeys'][key]}, {texts['farWays'][way]}, {fl['times'] * 100} percent", far_cell(key, fl['states'][0], way).crop(cb).resize(((cb[2] - cb[0]) * fl['times'], (cb[3] - cb[1]) * fl['times']), Image.NEAREST))
                                   for key, way in fl['closeCells']])))
    for head, rows in texts['foot']:
        blocks.append(('gap', 10))
        blocks.append(('head', fill(head, FACTS)))
        for t in rows:
            blocks.append(('bullet', fill(t, FACTS)))
    blocks.append(('gap', 12))
    blocks.append(('dim', STATUS))
    width = max(2 * PAD + b[1].width for b in blocks if b[0] == 'image')
    body = width - 2 * PAD
    rows = []
    for kind, thing in blocks:
        if kind == 'title':
            rows += [(FT, GOLD, l, 38) for l in wrap(thing, FT, body)]
        elif kind == 'head':
            rows += [(FB, GOLD, l, 26) for l in wrap(thing, FB, body)]
        elif kind in ('text', 'dim'):
            rows += [(F, INK if kind == 'text' else DIM, l, 23) for l in wrap(thing, F, body)]
        elif kind == 'bullet':
            rows += [(F, INK, ('- ' if n == 0 else '  ') + l, 23) for n, l in enumerate(wrap(thing, F, body - 24))]
        elif kind == 'gap':
            rows.append((None, None, None, thing))
        else:
            rows.append(('image', None, thing, thing.height + GAP))
    im = Image.new('RGB', (width, 2 * PAD + sum(r[3] for r in rows)), PAPER)
    d, y = ImageDraw.Draw(im), PAD
    for f, colour, thing, step in rows:
        if f == 'image':
            im.paste(thing, (PAD, y))
        elif f is not None:
            d.text((PAD, y), thing, font=f, fill=colour)
        y += step
    return im, f"Dusk Knight - The true wing CUT ALL THREE, drawn by the game, the four windows at true size and 300 percent - {im.width}x{im.height}.jpg"


PROOF = os.path.join(HERE, 'proof')
for old in os.listdir(PROOF):
    if old.startswith('Dusk Knight - The true wing CUT'):   # the pages of an older run, the forearm's five among them
        _removes_nothing(os.path.join(PROOF, old))
tmp = tempfile.mkdtemp()
facts['pages'] = []
for im, name in [sheet()]:
    path = os.path.join(tmp, 'page' + os.path.splitext(name)[1])
    im.save(path, quality=QUALITY) if name.endswith('.jpg') else im.save(path, optimize=True)
    size = os.path.getsize(path)
    if size >= MOST:
        sys.exit(f'NOT PROVEN: {name} is {size} bytes')
    shutil.move(path, os.path.join(PROOF, name))
    facts['pages'].append(dict(file='proof/' + name, bytes=size))
    print(size, name)
json.dump(facts, open(os.path.join(PROOF, 'wing-game.json'), 'w'), indent=1)
shutil.rmtree(tmp)
