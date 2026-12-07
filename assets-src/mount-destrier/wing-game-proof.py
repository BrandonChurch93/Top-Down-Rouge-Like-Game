#!/usr/bin/env python3
"""THE NEAR WING, CUT, SEEN IN THE GAME: the cut frames (wingcut.py by build-rig.py) laid by the painter in the
build's scene (the lead's order of Dec 7, 2026, 12:53 AM MT: `Report with a sheet of stills drawn by the game
itself, at true size, with your own list of faults`).

  npm run art -- --out out/work/rider/assets
  bash assets-src/mount-destrier/wing-game.sh           (the stills: out/work/rider/wing/, .../wing-phoneUpright/)
  python3 assets-src/mount-destrier/wing-game-proof.py

MY OWN RIDE (the replay's inputs on this tree's rules, the stick let go for good at the first still so that he and
the view stand). The Holy stage, the tick of the sweep, the pose, the hit and the fall are said by the proof page
(src/world/rider/dev/level.ts: `wing`, `pose`, `fall`); every still is the game's own picture of that tick, cut
round him at the window's own pixels, nothing scaled but the last row, which says so.

The sheet sets states side by side. The script stops with NOT PROVEN unless
  both windows were drawn on the same data of this tree with no error of the page;
  on every key of the gallop and of the halt, on both floors, the still with the wing at rest, the one of the first
  part of its beat and the one of the second each differ from the still without the wing AND from each other;
  the third part of the beat is, pixel for pixel, the still of the first, and the first tick after the cue the
  still of the wing at rest;
  looking left, in the hit, in the hurt's outline and on both keys of the fall the still with the wing differs
  from the one without;
  no pixel differs from the still without the wing further than `proof.reachL` (wing-cut-marks.json) from his place.
It measures ON THE STILLS how many pixels the wing changes, the box of them, and how far the wing's box steps
between the halt's two keys.
Writes proof/wing-game.json and the pages under proof/ (JPEG of quality 92; a page of 3,000,000 B or more stops it).
"""
import json, os, shutil, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
marks = json.load(open(os.path.join(HERE, 'wing-cut-marks.json')))
texts = json.load(open(os.path.join(HERE, 'wing-game-sheet.json')))
cut = json.load(open(os.path.join(HERE, 'proof', 'wing-cut.json')))
rig = json.load(open(os.path.join(ROOT, 'src/world/rider/rig.json')))
DIRS = {'wide': os.path.join(ROOT, 'out/work/rider/wing'), 'phoneUpright': os.path.join(ROOT, 'out/work/rider/wing-phoneUpright')}
FLOORS = ('the palest', 'the darkest')        # the order assets-src/rider/moment-proof.py floor-pick prints them in
MOST, QUALITY = 3_000_000, 92
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store "
          "or given a copyright line before Brandon's word in writing.")
P = marks['proof']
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
worst_far, least_px, most_px = 0.0, None, 0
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
wide, phone = facts['windows']['wide'], facts['windows']['phoneUpright']
head_gaps = [m['headGapL'] for st in cut['states'].values() for m in st.values()]
FACTS = dict(
    stage=facts['stage'], frames=sum(len(v) for v in cut['states'].values()), keys=len(KEYS) + len(rig['rear']), states=len(WINGS),
    cueTicks=num(facts['cueTicks']), cueS=num(rig['wing']['cueS']), cue=rig['wing']['cue'],
    t1=first['beat'][1]['since'], t2=first['beat'][2]['since'], t3=first['over'],
    least=least_px, most=most_px, far=num(worst_far), reach=num(P['reachL']),
    widePx=num(wide['pxPerL']), phonePx=num(phone['pxPerL']),
    onHead=max(m['onTheHeadPx'] for st in cut['states'].values() for m in st.values()), gapLeast=num(min(head_gaps)), gapMost=num(max(head_gaps)),
    shadeOff=max(m['shadeOffTheHorsePx'] for st in cut['states'].values() for m in st.values()),
    haltStep=num(max(abs(v) for w in facts['windows'].values() for fl in w['floors'].values() for v in fl['haltStepL'])),
    haltStepPx=num(max(abs(v) for fl in wide['floors'].values() for v in fl['haltStepL']) * wide['pxPerL']),
    foldedWide=wide['floors'][FLOORS[0]]['keys'][rig['halt'][0]][REST]['pixelsChanged'], spreadWide=wide['floors'][FLOORS[0]]['keys'][rig['halt'][0]][WINGS[2]]['pixelsChanged'],
    times=P['times'] * 100, edgePx=num(cut['line']['wideL'] * wide['pxPerL']), steps=f"{first['step']} to {first['lastStep']}", foes=first['enemies'],
)


def page(key, i):
    r, w = recs[key], facts['windows'][key]
    cw, ch = r['shots'][0]['w'], r['shots'][0]['h']
    p = w['pxPerL']
    cb = P['closeBoxL']
    close = (round((cb[0] - P['boxL'][0]) * p), round((cb[1] - P['boxL'][1]) * p), round((cb[2] - P['boxL'][0]) * p), round((cb[3] - P['boxL'][1]) * p))
    bw, bh = (close[2] - close[0]) * P['times'], (close[3] - close[1]) * P['times']
    rows = [(texts['rows'][s], [(texts['keys'].get(k, k), f'{i}-{k}-{s}') for k in KEYS]) for s in STATES]
    rows.append((texts['rows']['left'], [(f"{texts['more'][how]}, {texts['short'][s]}", f'{i}-left-{how}-{s}') for how in ('gallop', 'halt') for s in STATES]))
    rows.append((texts['rows']['hit'], [(f"{texts['more'][hit]}, {texts['short'][s]}", f'{i}-{hit}-{s}') for hit in ('flash', 'hurt') for s in ('none', WINGS[0], WINGS[2])]
                 + [(f"{texts['more']['fall']} {k}, {texts['short'][REST]}", f'{i}-fall-{k}-{REST}') for k in rig['rear']]))
    big = [(f"{texts['keys'][rig['halt'][0]]}, {texts['short'][s]}", f"{i}-{rig['halt'][0]}-{s}") for s in WINGS] \
        + [(f"{texts['keys'][rig['gallop'][0]]}, {texts['short'][WINGS[2]]}", f"{i}-{rig['gallop'][0]}-{WINGS[2]}"), (f"{texts['more']['flash']}, {texts['short'][WINGS[2]]}", f'{i}-flash-{WINGS[2]}')]
    cols = len(KEYS)
    width = 2 * PAD + cols * cw + (cols - 1) * GAP
    title = fill(texts['title'], dict(window=w['name'], px=num(p), which=FLOORS[i]))
    intro = [l for t in texts['pageIntro'] for l in wrap(fill(t, FACTS), F, width - 2 * PAD)]
    height = PAD + 40 + 23 * len(intro) + 10 + len(rows) * (26 + LABEL + ch + GAP) + 30 + LABEL + bh + PAD
    im = Image.new('RGB', (width, height), PAPER)
    d = ImageDraw.Draw(im)
    d.text((PAD, PAD), title, font=FT, fill=GOLD)
    y = PAD + 40
    for l in intro:
        d.text((PAD, y), l, font=F, fill=INK); y += 23
    y += 10
    for head, cells in rows:
        d.text((PAD, y), fill(head, FACTS), font=FB, fill=GOLD); y += 26
        for c, (label, name) in enumerate(cells):
            x = PAD + c * (cw + GAP)
            d.text((x, y), label, font=FS, fill=INK)
            im.paste(still(key, name), (x, y + LABEL))
        y += LABEL + ch + GAP
    d.text((PAD, y), fill(texts['rows']['big'], FACTS), font=FB, fill=GOLD); y += 30
    for c, (label, name) in enumerate(big):
        x = PAD + c * (bw + GAP)
        d.text((x, y), label, font=FS, fill=INK)
        im.paste(still(key, name).crop(close).resize((bw, bh), Image.NEAREST), (x, y + LABEL))
    return im, f"Dusk Knight - The true wing CUT, drawn by the game, {w['name']}, {FLOORS[i]} floor of land 1 - {im.width}x{im.height}.jpg"


def words():
    width = 1900
    body = width - 2 * PAD
    lines = [(FT, GOLD, texts['wordsTitle'], 40)]
    for t in texts['intro']:
        for l in wrap(fill(t, FACTS), F, body):
            lines.append((F, INK, l, 23))
        lines.append((F, INK, '', 8))
    for head, rows in texts['foot']:
        lines.append((F, INK, '', 9))
        for l in wrap(head, FB, body):
            lines.append((FB, GOLD, l, 25))
        for t in rows:
            for n, l in enumerate(wrap(fill(t, FACTS), F, body - 24)):
                lines.append((F, INK, ('- ' if n == 0 else '  ') + l, 23))
    lines.append((F, INK, '', 12))
    for l in wrap(STATUS, F, body):
        lines.append((F, DIM, l, 23))
    height = 2 * PAD + sum(l[3] for l in lines)
    im = Image.new('RGB', (width, height), PAPER)
    d = ImageDraw.Draw(im)
    y = PAD
    for f, colour, text, step in lines:
        d.text((PAD, y), text, font=f, fill=colour); y += step
    return im, f'Dusk Knight - The true wing CUT, drawn by the game, the words, what was measured and the faults - {im.width}x{im.height}.png'


PROOF = os.path.join(HERE, 'proof')
for old in os.listdir(PROOF):
    if old.startswith('Dusk Knight - The true wing CUT, drawn by the game'):
        os.remove(os.path.join(PROOF, old))
tmp = tempfile.mkdtemp()
facts['pages'] = []
for im, name in [page(key, i) for key in DIRS for i in range(len(FLOORS))] + [words()]:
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
