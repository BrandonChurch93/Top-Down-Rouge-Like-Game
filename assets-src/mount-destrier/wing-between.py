#!/usr/bin/env python3
"""PROOFS, NOTHING WIRED: THE TWO PICTURES BETWEEN HALF OPEN AND SPREAD (the lead, Dec 7, 2026, 4:25 AM MT: `THE
PICTURES BETWEEN FOLDED AND SPREAD: your pick, one take of two pictures, YES for the take. Cut both as proofs on your
test page and make the film of the beat twice, with one picture between and with two ... Say in the hand-in,
MEASURED: the picture memory each way adds in the bytes of the card (width times height times 4 of every sheet the
pack gains, not the bytes of the file)`).

  python3 assets-src/mount-destrier/wing-between.py grid <out.png>   half open, the two between and spread, enlarged, for the painter's eye
  python3 assets-src/mount-destrier/wing-between.py packs            the scratch packs and proof/wing-between.json (the memory)
  python3 assets-src/mount-destrier/wing-between.py films            the three films (no picture between, one, two) and the still sheet, from the pictures of wing-between-film.mjs

The two figures of original/t3_wing.png are cut by the cut's own steps (wingcut.py with wing-cut-marks.json, the
take, the pieces, their roots, shares and turns from wing-between-marks.json) on every key of the horse, plain and
white. SCRATCH ALONE, under out/work/rider/between/: no frame of wing/, no part.json and nothing of src/ is written.

`packs` packs the shared pack four times from this tree's parts by links (pipeline/art/pack.mjs, as
wing-sweep-pack.sh does), the part of the mount a scratch copy by links with a part.json of its own:
  today   the tree as it stands;
  one     the first picture between ADDED on every key, plain and white;
  two     both ADDED;
  film    for the films alone: under the NAMES of the half-open and the spread frames stand the first and the second
          picture between, so that the game's own painter, unchanged, lays them when the tick is told.
It reads each pack's sheets from the packer's pack.json and writes what each way adds to the picture memory
(width times height times 4 of every sheet).
`films` reads the pictures the driver cut on two rides of the same recorded ride (the pack `today`, the pack `film`)
and sets, tick by tick, the picture the way's order names. It stops with NOT PROVEN unless, on every tick of the beat,
the four pictures (half open, the two between, spread) are told from each other by `film.leastPx` pixels or more that
differ by more than `film.sameLevels`, and outside the beat both rides gave the same picture by that same measure
(the same frames stand at another place of the scratch sheet, so some pixels step by a level or two; counted).
"""
import copy, hashlib, json, os, shutil, subprocess, sys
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
sys.path.insert(0, HERE)
import wingcut   # noqa: E402

MODE = sys.argv[1] if len(sys.argv) > 1 else ''
if MODE not in ('grid', 'packs', 'films') or (MODE == 'grid' and len(sys.argv) < 3):
    sys.exit(__doc__)
OUT = os.path.join(ROOT, 'out', 'work', 'rider', 'between')
cutmarks = json.load(open(os.path.join(HERE, 'wing-cut-marks.json')))
M = json.load(open(os.path.join(HERE, 'wing-between-marks.json')))
part = json.load(open(os.path.join(HERE, 'part.json')))
rig = json.load(open(os.path.join(ROOT, 'src/world/rider/rig.json')))
lines = json.load(open(os.path.join(ROOT, 'src/world/bodies/plan-lines.json')))['values']
BY = {f['name']: f for f in part['frames']}
PX = part['size']['px']
KEYS = rig['halt'] + rig['gallop'] + rig['rear']
dark = lines['edge_dark_rgb']['value']
LINE = (tuple(int(dark[i:i + 2], 16) for i in (1, 3, 5)), lines['edge_dark_L']['value'], lines['edge_dark_inside_L']['value'])
BEAT = [b[0] for b in cutmarks['game']['beat']]
HALF, SPREAD = BEAT[0], BEAT[1]
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store "
          "or given a copyright line before Brandon's word in writing.")


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def between(keys):
    """The two pictures between, cut by the cut's own steps: {state: {key: (frame, white shape, anchor)}}."""
    marks = copy.deepcopy(cutmarks)
    marks.pop('from', None)
    for name in ('take', 'pieces', 'root', 'share', 'turnDeg', 'piecePadPx'):
        marks[name] = M[name]
    horses = {k: (np.array(Image.open(os.path.join(HERE, BY[f'horse-{k}']['file'])).convert('RGBA')), BY[f'horse-{k}']['anchor']) for k in keys}
    frames, measures, _ = wingcut.cut(HERE, marks, horses, PX, rig, LINE)
    return frames, measures, horses


if MODE == 'grid':
    keys = M['gridKeys']
    frames, measures, horses = between(keys)
    order = [HALF] + M['pieces'] + [SPREAD]
    room, t = 110, 2
    cw = max(h[0].shape[1] for h in horses.values()) + 2 * room + 60
    ch = max(h[0].shape[0] for h in horses.values()) + 2 * room
    out = Image.new('RGB', (cw * len(order), ch * len(keys)), (110, 120, 96))
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
    for j, key in enumerate(keys):
        hk = BY[f'horse-{key}']
        for i, state in enumerate(order):
            cell = Image.new('RGBA', (cw, ch), (110, 120, 96, 255))
            o = (room + 60, room)
            cell.alpha_composite(Image.fromarray(horses[key][0], 'RGBA'), o)
            cell.alpha_composite(Image.open(os.path.join(HERE, BY[f'edge-horse-{key}']['file'])).convert('RGBA'), o)
            if state in frames:
                F, _, anchor = frames[state][key]
                im, paint = Image.fromarray(F, 'RGBA'), measures[state][key]['wingPaintPx']
            else:
                f = BY[f'wing-{state}-horse-{key}']
                im, anchor, paint = Image.open(os.path.join(HERE, f['file'])).convert('RGBA'), f['anchor'], '(the cut)'
            cell.alpha_composite(im, (round(o[0] + hk['anchor'][0] - anchor[0]), round(o[1] + hk['anchor'][1] - anchor[1])))
            ImageDraw.Draw(cell).text((8, 6), f'{key} {state}: paint {paint} px', font=font, fill=(255, 255, 255))
            out.paste(cell.convert('RGB'), (i * cw, j * ch))
    out.save(sys.argv[2])
    sys.exit(0)

if MODE == 'packs':
    frames, measures, _ = between(KEYS)
    # held: on every key the wing grows through the four pictures, half open < between 1 < between 2 < spread
    cut_m = json.load(open(os.path.join(HERE, 'proof', 'wing-cut.json')))['states']
    for k in KEYS:
        grow = [cut_m[HALF][k]['wingPaintPx']] + [measures[s][k]['wingPaintPx'] for s in M['pieces']] + [cut_m[SPREAD][k]['wingPaintPx']]
        if any(b <= a for a, b in zip(grow, grow[1:])):
            sys.exit(f'NOT PROVEN: on {k} the wing does not grow through the pictures: {grow}')
        for s in M['pieces']:
            m = measures[s][k]
            if m['onTheHeadPx'] or m['onTheForelegsPx'] or m['shadeUnderTheFloorPx'] or m['shadeOffTheHorsePx']:
                sys.exit(f'NOT PROVEN: {s} on {k}: on the head, on the forelegs, its shade under the horse\'s tone or off the horse')
    _removes_nothing(OUT, ignore_errors=True)
    os.makedirs(os.path.join(OUT, 'frames'))
    more = {}
    for s in M['pieces']:
        more[s] = []
        for k, (frame, flash, anchor) in frames[s].items():
            for head, im in (('', frame), ('flash-', flash)):
                Image.fromarray(im, 'RGBA').save(os.path.join(OUT, 'frames', f'{head}{s}-horse-{k}.png'), optimize=True)
                more[s].append(dict(name=f'{head}wing-{s}-horse-{k}', file=f'between/{head}{s}-horse-{k}.png', anchor=[round(float(v), 2) for v in anchor], **{'from': M['take']}))
    swap = dict(zip((HALF, SPREAD), M['pieces']))

    def swapped():
        got = []
        for f in part['frames']:
            f = dict(f)
            for state, s in swap.items():
                for head in ('', 'flash-'):
                    if f['name'].startswith(f'{head}wing-{state}-horse-'):
                        key = f['name'][len(f'{head}wing-{state}-horse-'):]
                        f.update(file=f'between/{head}{s}-horse-{key}.png', anchor=[round(float(v), 2) for v in frames[s][key][2]], **{'from': M['take']})
            got.append(f)
        return got
    ways = dict(today=part['frames'], one=part['frames'] + more[M['pieces'][0]], two=part['frames'] + more[M['pieces'][0]] + more[M['pieces'][1]], film=swapped())
    common = sorted(os.path.basename(os.path.dirname(p)) for p in
                    (os.path.join(ROOT, 'assets-src', d, 'part.json') for d in os.listdir(os.path.join(ROOT, 'assets-src')))
                    if os.path.exists(p) and json.load(open(p)).get('pack') == part['pack'])
    facts = dict(note='MADE BY assets-src/mount-destrier/wing-between.py packs. PROOFS, NOTHING WIRED: the shared pack packed anew in scratch (out/work/rider/between/) from this tree\'s parts, with the pictures between half open and spread added. `memoryBytes`: width times height times 4 of every sheet of the pack (the packer\'s own pack.json). `adds`: against `today`.',
                 status=STATUS, take=M['take'], takeSha256=sha(os.path.join(HERE, M['take'])), pack=part['pack'], ways={})
    for way, fr in ways.items():
        src = os.path.join(OUT, f'src-{way}')
        mine = os.path.join(src, part['part'])
        os.makedirs(mine)
        for d in common:
            if d != os.path.basename(HERE):
                os.symlink(os.path.join(ROOT, 'assets-src', d), os.path.join(src, d))
        for e in os.listdir(HERE):
            if e != 'part.json':
                os.symlink(os.path.join(HERE, e), os.path.join(mine, e))
        os.symlink(os.path.join(OUT, 'frames'), os.path.join(mine, 'between'))
        json.dump(dict(part, frames=fr), open(os.path.join(mine, 'part.json'), 'w'), indent=1)
        run = subprocess.run(['node', 'pipeline/art/pack.mjs', '--src', src, '--out', os.path.join(OUT, f'packed-{way}')], cwd=ROOT, capture_output=True, text=True)
        if run.returncode != 0:
            sys.exit(f'NOT PROVEN: the packer on {way}: {run.stdout[-600:]} {run.stderr[-600:]}')
        pj = json.load(open(os.path.join(OUT, f'packed-{way}', part['pack'], 'pack.json')))
        mem = sum(s['width'] * s['height'] * 4 for s in pj['sheets'])
        if mem != pj['memoryBytes']:
            sys.exit('NOT PROVEN: the packer\'s own figure is not width times height times 4 of its sheets')
        facts['ways'][way] = dict(frames=len(pj['frames']), wingFrames=sum(1 for n in pj['frames'] if 'wing-' in n),
                                  sheets=[dict(width=s['width'], height=s['height'], fileBytes=s['bytes']) for s in pj['sheets']], memoryBytes=mem)
        assets = os.path.join(OUT, f'assets-{way}')
        os.makedirs(assets)
        for name in os.listdir(os.path.join(ROOT, 'public', 'assets')):
            if name != part['pack'] and os.path.isdir(os.path.join(ROOT, 'public', 'assets', name)):
                os.symlink(os.path.join(ROOT, 'public', 'assets', name), os.path.join(assets, name))
        os.symlink(os.path.join(OUT, f'packed-{way}', part['pack']), os.path.join(assets, part['pack']))
    base = facts['ways']['today']
    for way in ('one', 'two'):
        w = facts['ways'][way]
        w['adds'] = dict(frames=w['frames'] - base['frames'], memoryBytes=w['memoryBytes'] - base['memoryBytes'],
                         fileBytes=sum(s['fileBytes'] for s in w['sheets']) - sum(s['fileBytes'] for s in base['sheets']))
    if facts['ways']['film']['frames'] != base['frames']:
        sys.exit('NOT PROVEN: the pack of the films holds another count of frames than today\'s')
    facts['cut'] = {s: dict(piece=s, share=M['share'][s], wingPaintPx=[min(m['wingPaintPx'] for m in measures[s].values()), max(m['wingPaintPx'] for m in measures[s].values())],
                            framePx=[int(np.mean([f[0].shape[0] * f[0].shape[1] for f in frames[s].values()]))]) for s in M['pieces']}
    json.dump(facts, open(os.path.join(HERE, 'proof', 'wing-between.json'), 'w'), indent=1)
    for way, w in facts['ways'].items():
        print(way, w['frames'], 'frames', [(s['width'], s['height']) for s in w['sheets']], w['memoryBytes'], 'B of picture memory', w.get('adds', ''))
    sys.exit(0)

# ---------------------------------------------------------------- the films and the sheet of stills
P = {tag: json.load(open(os.path.join(OUT, f'pictures-{tag}', 'pictures.json'))) for tag in ('today', 'film')}
A, B = P['today'], P['film']
if A['treeData'] != B['treeData'] or not A['sameData'] or not B['sameData'] or [(p['n'], p['tick'], p['key']) for p in A['pictures']] != [(p['n'], p['tick'], p['key']) for p in B['pictures']]:
    sys.exit('NOT PROVEN: the two rides are not the same ride on this tree\'s data')
beat, pick = A['beat'], M['film']
# under which name of which pack a picture of the wing stands
WHERE = {HALF: ('today', 'half'), M['pieces'][0]: ('film', 'half'), M['pieces'][1]: ('film', 'spread'), SPREAD: ('today', 'spread')}


def pic(tag, n, word):
    return np.array(Image.open(os.path.join(OUT, f'pictures-{tag}', f'{n}-{word}.png')).convert('RGB'))


def apart(a, b):
    """How many pixels of two pictures differ by more than `sameLevels` (0 where the sizes differ is not asked)."""
    return int((np.abs(a.astype(int) - b.astype(int)).max(-1) > pick['sameLevels']).sum())


sizes, noise, off, least = set(), 0, 0, 10 ** 9
for p in A['pictures']:
    if not p['inBeat']:
        a, b = pic('today', p['n'], 'rest'), pic('film', p['n'], 'rest')
        if a.shape != b.shape or apart(a, b) >= pick['leastPx']:
            sys.exit(f"NOT PROVEN: tick {p['tick']}, outside the beat: the two rides gave another picture")
        noise = max(noise, int((a != b).any(-1).sum()))
        off = max(off, int(np.abs(a.astype(int) - b.astype(int)).max()))
        sizes.add(a.shape[:2])
    else:
        four = {s: pic(*WHERE[s][:1], p['n'], WHERE[s][1]) for s in WHERE}
        names = list(four)
        for i, x in enumerate(names):
            sizes.add(four[x].shape[:2])
            for y in names[i + 1:]:
                if four[x].shape != four[y].shape or apart(four[x], four[y]) < pick['leastPx']:
                    sys.exit(f"NOT PROVEN: tick {p['tick']}: the picture {x} is not told from the picture {y}")
                least = min(least, apart(four[x], four[y]))
H, W = min(s[0] for s in sizes), min(s[1] for s in sizes)
H -= H % 2
W -= W % 2


def state_at(order, age):
    """The picture of the wing `age` ticks after the sweep in a way's order: up through the first quarter, the
    spread through the half, back down through the last quarter."""
    if age < beat['spread']:
        return order[(age - beat['half']) * len(order) // (beat['spread'] - beat['half'])]
    if age < beat['back']:
        return SPREAD
    return order[len(order) - 1 - (age - beat['back']) * len(order) // (beat['over'] - beat['back'])]


t = pick['times']
film_dir = os.path.join(ROOT, 'out', 'work', 'rider', 'film')
os.makedirs(film_dir, exist_ok=True)
facts = json.load(open(os.path.join(HERE, 'proof', 'wing-between.json')))
facts['films'] = dict(note='NOT COMMITTED (scratch under out/work/rider/film/; they go with the mail). Every picture is the game\'s own of one tick of the recorded ride, cut round him; on a tick of the beat the game\'s painter laid the frame its own name asks for, and on the scratch pack `film` the pictures between stand under the half-open and the spread frame\'s names. NOTHING IS WIRED.',
                      window=A['window'], pxPerL=A['pxPerL'], outsideTheBeatMostPixelsThatDiffer=noise, outsideTheBeatMostLevelsOff=off, inTheBeatLeastPixelsApart=least, picturesASecond=A['picturesASecond'], treeData=A['treeData'], beat=beat, ways={})
for old in os.listdir(film_dir):
    if old.startswith("Dusk Knight - The wing's beat at the gallop with"):
        _removes_nothing(os.path.join(film_dir, old))
for way, order in M['ways'].items():
    tmp = os.path.join(OUT, f'film-{way}')
    _removes_nothing(tmp, ignore_errors=True)
    os.makedirs(tmp)
    ticks = {}
    for i, p in enumerate(A['pictures']):
        if p['inBeat']:
            s = state_at(order, p['age'])
            im = pic(*WHERE[s][:1], p['n'], WHERE[s][1])
            if p['sweep'] == pick['sweeps'][0]:
                ticks[s] = ticks.get(s, 0) + 1
        else:
            im = pic('today', p['n'], 'rest')
        Image.fromarray(im[:H, :W], 'RGB').save(os.path.join(tmp, f'{i:05d}.png'))
    wide, high = W + W * t, H * t
    name = f"Dusk Knight - The wing's beat at the gallop with {M['wayWords'][way]}, PROOF, drawn by the game at true size and {t * 100} percent, wide screen - {wide}x{high}.mp4"
    flt = f"[0:v]split[a][b];[a]pad=iw:ih*{t}:0:(oh-ih)/2:color={pick['paper']}[small];[b]scale=iw*{t}:ih*{t}:flags=neighbor[big];[small][big]hstack"
    run = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(A['picturesASecond']), '-i', os.path.join(tmp, '%05d.png'), '-filter_complex', flt,
                          '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', str(pick['crf']), '-movflags', '+faststart', os.path.join(film_dir, name)], capture_output=True, text=True)
    if run.returncode != 0:
        sys.exit('NOT PROVEN: ffmpeg: ' + run.stderr[-600:])
    _removes_nothing(tmp)
    size_b = os.path.getsize(os.path.join(film_dir, name))
    if size_b >= pick['most']:
        sys.exit(f'NOT PROVEN: the film is {size_b} bytes')
    facts['films']['ways'][way] = dict(order=order, ticksOfABeat=ticks, file=name, bytes=size_b, size=[wide, high], pictures=len(A['pictures']), seconds=round(len(A['pictures']) / A['picturesASecond'], 2))
    print(way, ticks, size_b, name)

# the sheet of stills: the four pictures of one tick, enlarged
S = M['sheet']
p = next(p for p in A['pictures'] if p['sweep'] == S['sweep'] and p['age'] == S['age'])
px, box, fb = A['pxPerL'], S['boxL'], pick['boxL']
crop = (round((box[0] - fb[0]) * px), round((box[1] - fb[1]) * px), round((box[2] - fb[0]) * px), round((box[3] - fb[1]) * px))
order = [HALF] + M['pieces'] + [SPREAD]
labels = dict(zip(order, ('HALF OPEN (the cut)', 'BETWEEN, the first (proof)', 'BETWEEN, the second (proof)', 'SPREAD (the cut)')))


def font(size, bold=False):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), size)


F, FS, FB, FT = font(17), font(14), font(18, True), font(25, True)
INK, PAPER, GOLD, DIM = (236, 230, 214), (24, 22, 28), (232, 190, 96), (160, 156, 148)
PAD, GAP = 22, 8
probe = ImageDraw.Draw(Image.new('RGB', (4, 4)))


def wrap(text, f, width):
    got, line = [], ''
    for word in text.split(' '):
        x = (line + ' ' + word).strip()
        if probe.textlength(x, font=f) <= width:
            line = x
        else:
            got.append(line); line = word
    return got + [line]


cells = []
for s in order:
    im = Image.fromarray(pic(*WHERE[s][:1], p['n'], WHERE[s][1]), 'RGB').crop(crop)
    cells.append((s, im, im.resize((im.width * S['times'], im.height * S['times']), Image.NEAREST)))
for i, x in enumerate(cells):
    for y in cells[i + 1:]:
        if apart(np.array(x[1]), np.array(y[1])) < pick['leastPx']:
            sys.exit(f'NOT PROVEN: the still {x[0]} is not told from the still {y[0]}')
COL = cells[0][2].width
WIDTH = 2 * PAD + len(cells) * COL + (len(cells) - 1) * GAP
BODY = WIDTH - 2 * PAD
ways = facts['ways']
mb = lambda v: f'{v:,} B'
said = [
    ('title', 'THE TWO PICTURES BETWEEN HALF OPEN AND SPREAD: PROOFS, NOTHING WIRED, drawn by the game\'s own painter from a scratch pack'),
    ('text', 'The lead, Dec 7, 2026, 4:25 AM MT: `one take of two pictures, YES for the take. Cut both as proofs on your test page and make the film of the beat twice, with one picture between and with two ... What is WIRED I rule after I have looked at that film`. The take: original/t3_wing.png, cut by the cut\'s own steps (tips, pale, the shade held). No frame of wing/, no part.json and nothing of src/ is written.'),
    ('text', f"The four pictures below are of ONE tick of the ride (the gallop, {A['window'].lower()}, {('%.2f' % px).rstrip('0').rstrip('.')} px a L): upper row TRUE SIZE, lower row {S['times'] * 100} PERCENT (each pixel made larger). On the scratch pack the pictures between stand under the half-open and the spread frame's names, so the painter, unchanged, lays them."),
    ('cells', None),
    ('head', 'THE BEAT IN THE THREE FILMS (ticks of one beat; the spread keeps its half of the cue in all three)'),
] + [('text', f"{M['wayWords'][w].upper()}: " + ', then '.join(f"{labels[s].split(' (')[0].lower()} {n}" for s, n in facts['films']['ways'][w]['ticksOfABeat'].items()) + ' ticks (up and back down together).') for w in M['ways']] + [
    ('head', 'THE PICTURE MEMORY EACH WAY ADDS (MEASURED: the shared pack packed anew in scratch by the game\'s own packer; width times height times 4 of its sheet)'),
    ('text', f"TODAY: {ways['today']['frames']} frames, one sheet of {ways['today']['sheets'][0]['width']}x{ways['today']['sheets'][0]['height']}, {mb(ways['today']['memoryBytes'])}. ONE PICTURE BETWEEN (+{ways['one']['adds']['frames']} frames, plain and white on every key): {ways['one']['sheets'][0]['width']}x{ways['one']['sheets'][0]['height']}, +{mb(ways['one']['adds']['memoryBytes'])} (the file +{mb(ways['one']['adds']['fileBytes'])}). TWO (+{ways['two']['adds']['frames']} frames): {ways['two']['sheets'][0]['width']}x{ways['two']['sheets'][0]['height']}, +{mb(ways['two']['adds']['memoryBytes'])} (the file +{mb(ways['two']['adds']['fileBytes'])})."),
    ('text', 'HELD ON EVERY RIDE, with the wings or without: the wing\'s frames are of the shared pack (`common`), which the game loads once and never leaves (src/world/index.ts, `SHARED`; STATED from reading the code).'),
    ('head', 'WHAT A FRESH EYE WOULD FAULT (my own list, by the kinds of kit/FAULTS.md; no picture is given a number)'),
] + [('text', x) for x in M['faults']] + [('dim', STATUS)]
rows = []
for kind, text in said:
    if kind == 'cells':
        rows.append(('labels', None, 22))
        rows.append(('true', None, cells[0][1].height + GAP))
        rows.append(('big', None, cells[0][2].height + GAP))
    else:
        f, colour, step = {'title': (FT, GOLD, 36), 'head': (FB, GOLD, 28), 'text': (F, INK, 23), 'dim': (FS, DIM, 20)}[kind]
        if kind in ('head', 'dim'):
            rows.append(('gap', None, 8))
        for l in wrap(text, f, BODY):
            rows.append(('line', (f, colour, l), step))
sheet = Image.new('RGB', (WIDTH, 2 * PAD + sum(r[2] for r in rows)), PAPER)
d, y = ImageDraw.Draw(sheet), PAD
for kind, thing, step in rows:
    if kind == 'line':
        d.text((PAD, y), thing[2], font=thing[0], fill=thing[1])
    elif kind == 'labels':
        for i, (s, _, _) in enumerate(cells):
            if probe.textlength(labels[s], font=FB) > COL:
                sys.exit('NOT PROVEN: a label is wider than its cell')
            d.text((PAD + i * (COL + GAP), y), labels[s], font=FB, fill=GOLD)
    elif kind in ('true', 'big'):
        for i, c in enumerate(cells):
            sheet.paste(c[1] if kind == 'true' else c[2], (PAD + i * (COL + GAP), y))
    y += step
proof = os.path.join(HERE, 'proof')
PREFIX = 'Dusk Knight - The two pictures between half open and spread'
for old in os.listdir(proof):
    if old.startswith(PREFIX):
        _removes_nothing(os.path.join(proof, old))
name = f"{PREFIX}, PROOFS drawn by the game, true size and {S['times'] * 100} percent, wide screen - {sheet.width}x{sheet.height}.jpg"
sheet.save(os.path.join(proof, name), quality=92)
size_b = os.path.getsize(os.path.join(proof, name))
if size_b >= 3_000_000:
    _removes_nothing(os.path.join(proof, name))
    sys.exit(f'NOT PROVEN: the sheet is {size_b} B')
facts['sheet'] = dict(file='proof/' + name, bytes=size_b, quality=92, tick=p['tick'], key=p['key'])
json.dump(facts, open(os.path.join(HERE, 'proof', 'wing-between.json'), 'w'), indent=1)
print(name, size_b)
