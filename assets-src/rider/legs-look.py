#!/usr/bin/env python3
"""THE LEGS, A LOOK (the lead's order of Dec 4, 2026, 4:19 PM MT: `THE LEGS, as a sheet, nothing built, no take, no
frame repainted ... Offer at most two cures by the bake's script beside the ruled one, your pick marked ... Shown at
the halt and the gallop on the darkest place in the iPad's and the upright phone's windows at 100 and 300 percent,
with the measure of each (the floor 2.5 must hold in every window)`).

Run (RECIPE.md, `The legs, a look`):
  bash assets-src/rider/legs-look.sh
  python3 assets-src/rider/legs-look.py

The stills are the build's scene on the rules at step 2 of replays/la1-1-none-seed-0.json, his picture alone laid by
the proof page on the darkest piece of the window's field, as he stands and at the gallop by the page's hand: once
on this tree's pack (the ruled edge) and once on each cure's pack (legs-look.sh). The measure of each is the knight's
own judge (contrast-pass.py) run in the cure's thrown-away copy.

The sheet sets states side by side. The script stops with NOT PROVEN unless, on the stills themselves: a cure's still
is not the ruled one's pixel for pixel; the two differ nowhere outside the cut shown at 100 percent; he is drawn in
the cut; where they differ the cure's still is the lighter on four pixels of five (the dark edge gives way to the
limb's paint); and in the cut round the legs the pixels as dark as the dark edge are fewer with each cure than
ruled, and fewest with the inner half gone. No number of the game is typed: cuts and bounds are the sheet's own.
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
PROOF = os.path.join(HERE, 'proof')
WORK = os.path.join(ROOT, 'out/work/rider')
MOST, QUALITY = 3_000_000, 92
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store "
          "or given a copyright line before Brandon's word in writing.")
WORDS = json.load(open(os.path.join(HERE, 'legs-look-sheet.json')))
LINES = json.load(open(os.path.join(ROOT, 'src/world/bodies/plan-lines.json')))['values']
WINDOWS = [('ipad', 'iPad'), ('phoneUpright', 'upright phone')]
STATES = ['ruled', 'thindarkhalf', 'thindark']          # the ruled edge, then the two cures of edgelook.py, the milder first
POSES = [('plain', 'halt'), ('gallop', 'gallop')]
# the sheet's own: the cut at 100 percent and the cut round the legs (shown at 300 percent), in L round his ground
# point (left, up, right, down); how many levels of 255 count as a pixel that differs to the eye (two packs lay his
# frames at other places of their sheets); the share of those on which a cure's still must be the lighter; and how
# far a pixel may stand from the dark edge's own colour, a channel, to count as dark as the edge
CUT_L, LEGS_L, LEVELS, LIGHTER_AT_LEAST, AS_DARK, BIG = (1.25, 1.45, 1.75, 0.4), (0.75, 0.8, 0.75, 0.3), 6, 0.8, 24, 3
h = LINES['edge_dark_rgb']['value'].lstrip('#')
DARK = np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)])


def font(size, bold=False):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), size)


def wrap(text, f, width):
    probe = ImageDraw.Draw(Image.new('RGB', (4, 4)))
    lines, line = [], ''
    for word in text.split(' '):
        t = (line + ' ' + word).strip()
        if probe.textlength(t, font=f) <= width:
            line = t
        else:
            lines.append(line); line = word
    return lines + [line]


def still(path):
    return np.asarray(Image.open(path).convert('RGB')).astype(int)


def stop(why):
    sys.exit(f'NOT PROVEN: {why}')


def light(im):
    return 0.2126 * im[..., 0] + 0.7152 * im[..., 1] + 0.0722 * im[..., 2]


# ---- the measure of each: the knight's own judge
def measure(state):
    """(the judge's result, whether it stopped under the floor). A cure's is read from its thrown-away copy."""
    if state == 'ruled':
        return json.load(open(os.path.join(PROOF, 'contrast.json'))), False
    copy = os.path.join(WORK, 'legs', state)
    log = open(os.path.join(copy, 'contrast.log')).read()
    stopped = os.path.join(copy, 'out/work/rider/contrast-stopped.json')
    if log.strip().endswith('exit 0'):
        return json.load(open(os.path.join(copy, 'assets-src/rider/proof/contrast.json'))), False
    if 'THE BAKE STOPS' in log and os.path.exists(stopped):
        return json.load(open(stopped)), True
    stop(f'{state}: the judge neither ended nor stopped under the floor (see {copy}/contrast.log)')


facts = dict(note='MADE BY assets-src/rider/legs-look.py. A LOOK: nothing built. The measure of each state by the knight\'s own judge (contrast-pass.py; a cure\'s in its thrown-away copy), and MEASURED on the stills themselves, a window, a pose, a cure: the pixels that differ from the ruled still, on how many of them the cure\'s still is the lighter, how many of them lie in the cut round the legs, and in that cut the pixels as dark as the dark edge.',
             levels=LEVELS, asDarkAsTheEdge=f'every channel within {AS_DARK} of 255 of {LINES["edge_dark_rgb"]["value"]}', states={}, stills={})
for state in STATES:
    r, stopped = measure(state)
    floor = r['windowsFloor']['value']
    wins = {n: dict(least=min(p['band'] for p in w['patches']), under=sum(p['band'] < floor for p in w['patches']), patches=len(w['patches'])) for n, w in r['atTheWindows'].items()}
    hp = r['atThePlansHeight']['patches']
    facts['states'][state] = dict(
        name=WORDS['cols'][state], stoppedUnderTheFloor=stopped, floor=floor, passAtLeast=r['passAtLeast'],
        atThePlansHeight=dict(patches=len(hp), passing=sum(p['passes'] for p in hp), least=min(p['after'] for p in hp)),
        atTheWindows=wins, holdsTheFloor=all(w['under'] == 0 for w in wins.values()))
    if stopped != (not facts['states'][state]['holdsTheFloor']):
        stop(f'{state}: the judge\'s stop and its numbers do not agree')

# ---- the stills, proven
cells = {}
for key, name in WINDOWS:
    folder = lambda tag=None: os.path.join(WORK, f'floor-{key}' + (f'-legs-{tag}' if tag else ''))
    field = still(os.path.join(folder(), 'floor.png'))
    places = {s: json.load(open(os.path.join(folder(s), 'place.json'))) for s in STATES}
    facts['stills'][name] = {}
    for pose, pose_name in POSES:
        base, rb = still(os.path.join(folder('ruled'), f'{pose}-0.png')), places['ruled'][pose][0]
        p, x, y = rb['pxPerL'], rb['x'], rb['y']
        box = lambda reach: [round(x - reach[0] * p), round(y - reach[1] * p), round(x + reach[2] * p), round(y + reach[3] * p)]
        cut, legs = box(CUT_L), box(LEGS_L)
        crop = lambda im, b: im[b[1]:b[3], b[0]:b[2]]
        dark_px = lambda im: int((np.abs(crop(im, legs) - DARK).max(axis=2) <= AS_DARK).sum())
        if (np.abs(crop(base, cut) - crop(field, cut)).max(axis=2) > 0).sum() == 0:
            stop(f'{name}, {pose_name}: the cut is the field\'s own picture: he is not drawn there')
        row = dict(pxPerL=round(p, 2), at=[round(x, 1), round(y, 1)], cut=cut, legsCut=legs, ruled=dict(pixelsOfTheLegsCutAsDarkAsTheEdge=dark_px(base)))
        last = row['ruled']['pixelsOfTheLegsCutAsDarkAsTheEdge']
        cells[(key, pose, 'ruled')] = base
        for s in STATES[1:]:
            im, r = still(os.path.join(folder(s), f'{pose}-0.png')), places[s][pose][0]
            if r != rb or places[s]['places'] != places['ruled']['places'] or places[s]['step'] != places['ruled']['step']:
                stop(f'{name}, {pose_name}, {s}: he is not laid on the same place at the same step as ruled')
            d = np.abs(im - base).max(axis=2) > 0
            if not d.any():
                stop(f'{name}, {pose_name}, {s}: the cure\'s still is the ruled still')
            inside = np.zeros_like(d); inside[cut[1]:cut[3], cut[0]:cut[2]] = True
            if (d & ~inside).any():
                stop(f'{name}, {pose_name}, {s}: {int((d & ~inside).sum())} pixels differ outside the cut')
            d = np.abs(im - base).max(axis=2) > LEVELS
            lighter = int((d & (light(im) > light(base))).sum())
            if d.sum() == 0 or lighter < LIGHTER_AT_LEAST * d.sum():
                stop(f'{name}, {pose_name}, {s}: of {int(d.sum())} px that differ by more than {LEVELS} of 255 the cure\'s still is the lighter on {lighter}')
            in_legs = np.zeros_like(d); in_legs[legs[1]:legs[3], legs[0]:legs[2]] = True
            dark = dark_px(im)
            if dark >= last:
                stop(f'{name}, {pose_name}, {s}: {dark} px of the legs\' cut are as dark as the edge, not fewer than the state before it ({last})')
            last = dark
            row[s] = dict(pixelsThatDiffer=int(d.sum()), ofThemTheCuresStillIsTheLighter=lighter, ofThemInTheLegsCut=int((d & in_legs).sum()), pixelsOfTheLegsCutAsDarkAsTheEdge=dark)
            cells[(key, pose, s)] = im
        facts['stills'][name][pose_name] = row

# ---- the sheet
F, FB, FH = font(15), font(15, True), font(22, True)
PAD, LABEL = 10, 190
first = facts['stills'][WINDOWS[0][1]]['halt']
lw = (first['legsCut'][2] - first['legsCut'][0]) * BIG
cw = max(lw, max(v['cut'][2] - v['cut'][0] for w in facts['stills'].values() for v in w.values()))
W = LABEL + len(STATES) * (cw + PAD) + PAD
head_lines = wrap(WORDS['head'], FH, W - 2 * PAD)


def measure_lines(s):
    v = facts['states'][s]
    hp, w = v['atThePlansHeight'], v['atTheWindows']
    lines = [f"the plan's height: {hp['passing']} of {hp['patches']} at {v['passAtLeast']:g}, the least {hp['least']:.2f}",
             'least band: ' + ', '.join(f"{n} {x['least']:.2f}" for n, x in w.items())]
    under = sum(x['under'] for x in w.values())
    lines.append(f"the floor of {v['floor']:g}: HOLDS in every window" if v['holdsTheFloor'] else f"the floor of {v['floor']:g}: {under} patches UNDER IT; the bake stops")
    return lines


col_heads = {s: wrap(WORDS['cols'][s], FB, cw) + sum((wrap(l, F, cw) for l in measure_lines(s)), []) for s in STATES}
HEAD = 19 * max(len(v) for v in col_heads.values()) + 14
foot = []
for para in WORDS['foot'] + [STATUS]:
    foot += wrap(para, F, W - 2 * PAD) + ['']
measured = []
for key, name in WINDOWS:
    for pose, pose_name in POSES:
        v = facts['stills'][name][pose_name]
        measured.append(f"MEASURED on the stills, {name}, {pose_name}: in the cut round the legs {v['ruled']['pixelsOfTheLegsCutAsDarkAsTheEdge']} px are as dark as the edge with the ruled edge; " + '; '.join(
            f"{WORDS['short'][s]}: {v[s]['pixelsOfTheLegsCutAsDarkAsTheEdge']} px, {v[s]['pixelsThatDiffer']} px differ from the ruled still by more than {LEVELS} of 255 ({v[s]['ofThemInTheLegsCut']} of them in the legs' cut), the cure's still the lighter on {v[s]['ofThemTheCuresStillIsTheLighter']}" for s in STATES[1:]) + '.')
for para in measured:
    foot += wrap(para, F, W - 2 * PAD) + ['']
rows = []
for key, name in WINDOWS:
    for pose, pose_name in POSES:
        v = facts['stills'][name][pose_name]
        rows.append((key, name, pose, pose_name, v, 1, v['cut']))
        rows.append((key, name, pose, pose_name, v, BIG, v['legsCut']))
H = PAD + 28 * len(head_lines) + HEAD + sum((b[3] - b[1]) * z + PAD for *_, z, b in rows) + PAD + 19 * len(foot)
sheet = Image.new('RGB', (W, H), (24, 24, 26))
d = ImageDraw.Draw(sheet)
y = PAD
for line in head_lines:
    d.text((PAD, y), line, font=FH, fill=(240, 240, 236)); y += 28
for c, s in enumerate(STATES):
    bold = len(wrap(WORDS['cols'][s], FB, cw))
    for n, line in enumerate(col_heads[s]):
        d.text((LABEL + PAD + c * (cw + PAD), y + 6 + 19 * n), line, font=FB if n < bold else F, fill=(240, 240, 236) if n < bold else (205, 205, 200))
y += HEAD
for key, name, pose, pose_name, v, z, b in rows:
    label = [name, pose_name, f"{v['pxPerL']:g} px a L", f'{z}00 percent' + ('' if z == 1 else ', the legs'), 'the darkest place']
    for n, line in enumerate(label):
        d.text((PAD, y + 8 + 20 * n), line, font=FB if n in (0, 3) else F, fill=(240, 240, 236) if n in (0, 3) else (190, 190, 186))
    for c, s in enumerate(STATES):
        im = Image.fromarray(cells[(key, pose, s)][b[1]:b[3], b[0]:b[2]].astype(np.uint8), 'RGB')
        if z != 1:
            im = im.resize((im.width * z, im.height * z), Image.NEAREST)
        sheet.paste(im, (LABEL + PAD + c * (cw + PAD), y))
    y += (b[3] - b[1]) * z + PAD
y += PAD
for line in foot:
    d.text((PAD, y), line, font=F, fill=(205, 205, 200)); y += 19

START = 'Dusk Knight - The Destrier\'s legs, the ruled dark edge beside two cures by the bake\'s script'
name = f'{START}, halt and gallop on the darkest place, iPad and upright phone at 100 and 300 percent - {W}x{H}.jpg'
for old in os.listdir(PROOF):
    if old.startswith(START):
        _removes_nothing(os.path.join(PROOF, old))
quality = QUALITY
while True:
    sheet.save(os.path.join(PROOF, name), quality=quality, subsampling=0)
    if os.path.getsize(os.path.join(PROOF, name)) <= MOST or quality <= 60:
        break
    quality -= 4
facts['sheet'] = dict(file=name, bytes=os.path.getsize(os.path.join(PROOF, name)), jpegQuality=quality)
json.dump(facts, open(os.path.join(PROOF, 'legs-look.json'), 'w'), indent=1)
print(name, os.path.getsize(os.path.join(PROOF, name)), 'B, JPEG quality', quality)
for s in STATES:
    print(f"{WORDS['cols'][s]}: " + '; '.join(measure_lines(s)))
for line in measured:
    print(line)
