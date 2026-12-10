#!/usr/bin/env python3
"""Land 4's three giants as FIRST LOOKS, DRAWN BY THE GAME (the lead, Dec 4, 2026, 1:52 PM MT: "one take each, drawn
by the game at the game's size beside the Giant Boar Raider on land 1's floor, on one sheet ... NO KEYS are cut
before my word on that sheet"). No key is cut and no part.json stands in assets-src/ for them, so none of the three
is in a pack of the tree. For the sheet alone each look is packed, as the tool gave it, as a part of ONE frame into
a pack `la4` made under out/ (never committed), and the game's own door (src/world/index.ts, `stand`) stands the
plain painter of a packed look for it (src/world/sheets/pack.ts, `lookPainter`): the page of the big bodies draws
it through the scene's sink beside the fight's body. No code of the big bodies plays it: one frame, no rim, no
shadow, no state.

  python3 assets-src/body-la4-giant-sand-skitterer/first-looks.py prepare out/work/giants/la4-looks/src
      lays that folder: a link to every part of assets-src/ and the three parts of one frame (their part.json
      written here: the pack, the frame, the look, and the size, the look's LONGER SIDE as the class's drawn length)
  node src/world/bodies/big/dev/still.mjs --replay <ride> --fight 0 --moment tell:hook:0.5 --nth seen
      --src out/work/giants/la4-looks/src --packs la4 --beside "<the list, each id:dx:dy:look>" --out <with>
  python3 assets-src/body-la4-giant-sand-skitterer/first-looks.py sheet <with> <without> "<the list>" out/work/giants/la4-looks/src
      <without>: a still of the same ride, step, tick and view with nothing beside (the one of land 2's sheet)

PROVED before the sheet is written: the two stills are of one ride, one step, one tick and one view; in the cell of
every giant the two stills differ (it is drawn there). The px that differ outside every cell are counted and said.
Reads no clock and no random number; no number of the game is typed: the drawn length is read from the plan's
table (src/data/plan-tables/BALANCE-feel.json, the row Giant), a cell's room about the feet is in drawn lengths.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import differ   # noqa: E402
import sheet as S   # noqa: E402

LAND, LAND_NAME = 'la4', 'Scorched Wastes'
BODIES = ['sand-skitterer', 'jackal-raider', 'sandstone-golem']
FACTS = 'FACTS-fight0.json'
STILL = 'rules'
SOLID = 24
# The sheet's own: the room of a cell about a giant's feet in its drawn lengths (to a side, up, down), and the zoom.
ROOM = {'side': 0.7, 'up': 1.35, 'down': 0.25}
ZOOM = 2
PAD = 10
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a "
          "store or given a copyright line before Brandon's word in writing.")
# What the painter faults on the sheet as it stands (written after the sheet was looked at; the lead's "your own list of faults").
FAULTS = [
    'ALL THREE stand with no rim and no shadow (they are one frame laid plain, not played by the bodies\' code), so they lie flatter on the floor than the Boar; a fault of how a first look is drawn, not of the paint.',
    'GIANT JACKAL RAIDER: by his longer side (tail to blade tip) he stands about two thirds as tall as the Boar and reads as a raider, not as a giant; the two scimitars are thin and nearly lost on the grass; the card\'s cracked war paint on the snout is not painted on the take at all.',
    'GIANT SAND SKITTERER: low and flat, its shell is under half of its drawn length and the rest is legs and antennae, dark and thin, which the grass\'s dark patches swallow; the gold bands read, the card\'s notched plates and scarred mandibles cannot be told at this size.',
    'GIANT SANDSTONE GOLEM: reads best and largest; its teal eyes are two or three pixels and hardly seen, the grooves on the shield\'s straps are not seen at 100 percent, the head is small.',
    'THE FLOOR IS GRASS: rose stone and cream fur stand out on it; on their own land\'s sand they will stand out less. Their read on their own ground is not shown.',
    'The tool gave 1536x1024 for the Skitterer and the Jackal where 1:1 was asked (both whole inside, no solid pixel on an edge).',
]


def giant_length():
    """The class Giant's drawn length in L, from the plan's table as the tree carries it."""
    tables = json.load(open(os.path.join(ROOT, 'src', 'data', 'plan-tables', 'BALANCE-feel.json')))['tables']
    nums = []
    for t in tables:
        if 'Drawn length (L)' in t.get('header', []):
            col = t['header'].index('Drawn length (L)')
            nums += [float(r[col]) for r in t['rows'] if r[0] == 'Giant']
    if len(nums) != 1:
        raise SystemExit(f'the plan\'s table gives the Giant\'s drawn length {nums!r}: not one number')
    return nums[0]


def prepare(src):
    src = os.path.join(ROOT, src)
    if not os.path.relpath(src, ROOT).startswith('out' + os.sep):
        raise SystemExit('the folder of the packs\' source must lie under out/')
    os.makedirs(src, exist_ok=True)
    assets = os.path.join(ROOT, 'assets-src')
    n = 0
    for name in sorted(os.listdir(assets)):
        if os.path.exists(os.path.join(assets, name, 'part.json')):
            link = os.path.join(src, name)
            if not os.path.lexists(link):
                os.symlink(os.path.join(assets, name), link)
            n += 1
    L = giant_length()
    for b in BODIES:
        folder = os.path.join(assets, f'body-{LAND}-giant-{b}')
        a = np.array(Image.open(os.path.join(folder, 'original', 't1_look.png')).convert('RGBA'))[..., 3] > SOLID
        ys, xs = np.where(a)
        w, h = int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)
        part = os.path.join(src, f'look-{LAND}-giant-{b}')
        os.makedirs(part, exist_ok=True)
        if not os.path.lexists(os.path.join(part, 'original')):
            os.symlink(os.path.join(folder, 'original'), os.path.join(part, 'original'))
        look = f'enemy_{LAND}_giant_{b.replace("-", "_")}'
        json.dump({
            'part': f'look-{LAND}-giant-{b}', 'pack': LAND,
            'size': {'px': max(w, h), 'L': L,
                     'pick': f'game-plan/BALANCE-feel.md l.240: Giant, drawn length {L} L, and no setting holds it; {max(w, h)} px is the longer side '
                             f'of the look\'s own outline ({w} x {h} px, {"across" if w >= h else "tall"}) in original/t1_look.png. A FIRST LOOK\'s size, the painter\'s pick, for a sheet alone.'},
            'anchor': 'feet',
            'frames': [{'name': 'look-1', 'file': 'original/t1_look.png', 'from': 'original/t1_look.png'}],
            'looks': [{'kind': 'enemy', 'look': look, 'form': 'giant', 'sets': {'rest': ['look-1']}}],
        }, open(os.path.join(part, 'part.json'), 'w'), indent=1)
        print(f'{part}: {look}, {w} x {h} px, {max(w, h)} px = {L} L')
    print(f'{src}: {n} parts of assets-src/ linked, {len(BODIES)} first looks as parts of one frame, pack {LAND}')


def still_of(folder):
    facts = json.load(open(os.path.join(folder, FACTS)))
    s = next(x for x in facts['stills'] if x.get('painter') == STILL and x.get('window') == 'wide')
    return facts, s, Image.open(os.path.join(ROOT, s['file'])).convert('RGB')


def sheet(with_dir, without_dir, listed, src):
    fa, a, im_a = still_of(with_dir)
    fb, b, im_b = still_of(without_dir)
    for k in ('replay', 'step', 'tick', 'width', 'height', 'pxPerL'):
        if a[k] != b[k]:
            sys.exit(f'STOPPED, no sheet written: the two stills part in {k}: {a[k]} and {b[k]}')
    if a['view'] != b['view'] or a['body'] != b['body']:
        sys.exit('STOPPED, no sheet written: the two stills part in the view or in the fight\'s body\'s place')
    px, view, boar = a['pxPerL'], a['view'], a['body']
    bodies = []
    for item in listed.split(','):
        f = item.split(':')
        slug = f[0].replace(f'enemy_{LAND}_giant_', '').replace('_', '-')
        if slug not in BODIES or len(f) < 4 or f[3] != 'look':
            sys.exit(f'STOPPED: the list names {item}: no first look of land 4 drawn as a look')
        part = json.load(open(os.path.join(ROOT, src, f'look-{LAND}-giant-{slug}', 'part.json')))
        made = json.load(open(os.path.join(ROOT, 'assets-src', f'body-{LAND}-giant-{slug}', 'prepared.json')))['made']
        if [m['file'] for m in made] != ['t1_look']:
            sys.exit(f'STOPPED: {slug}: more than the one take of the look is booked')
        drawn = part['size']['L']
        name = ' '.join(w.capitalize() for w in f[0].split('_')[2:])
        x = (boar['x'] + float(f[1]) - view['x']) * px + a['width'] / 2
        y = (boar['y'] + float(f[2]) - view['y']) * px + a['height'] / 2
        box = (round(x - ROOM['side'] * drawn * px), round(y - ROOM['up'] * drawn * px), round(x + ROOM['side'] * drawn * px), round(y + ROOM['down'] * drawn * px))
        if box[0] < 0 or box[1] < 0 or box[2] > a['width'] or box[3] > a['height']:
            sys.exit(f'STOPPED, no sheet written: the cell of {item} lies outside the still: {box}')
        bodies.append({'look': f[0], 'name': name, 'box': box, 'pick': part['size']['pick'], 'sha256': made[0]['sha256'], 'model': made[0]['model']})
    inside = np.zeros((a['height'], a['width']), dtype=bool)
    counts = []
    for bd in bodies:
        x0, y0, x1, y1 = bd['box']
        m = differ.measure(im_a.crop(bd['box']), im_b.crop(bd['box']))
        if m is None or m[1] == 0:
            sys.exit(f'STOPPED, no sheet written: in the cell of "{bd["name"]}" the still with it and the still without are one picture')
        counts.append(m[1])
        inside[y0:y1, x0:x1] = True
    d = np.abs(np.asarray(im_a, dtype=np.int16) - np.asarray(im_b, dtype=np.int16)).max(axis=2) > differ.SEEN
    outside = int((d & ~inside).sum())
    drawn_boar = json.load(open(os.path.join(ROOT, 'assets-src', 'body-la1-giant-boar-raider', 'part.json')))['size']['L']
    bx = (boar['x'] - view['x']) * px + a['width'] / 2
    by = (boar['y'] - view['y']) * px + a['height'] / 2
    gx0 = max(0, min([bd['box'][0] for bd in bodies] + [round(bx - ROOM['side'] * drawn_boar * px)]))
    gy0 = max(0, min([bd['box'][1] for bd in bodies] + [round(by - ROOM['up'] * drawn_boar * px)]))
    gx1 = min(a['width'], max([bd['box'][2] for bd in bodies] + [round(bx + ROOM['side'] * drawn_boar * px)]))
    gy1 = min(a['height'], max([bd['box'][3] for bd in bodies] + [round(by + ROOM['down'] * drawn_boar * px)]))
    group = (gx0, gy0, gx1, gy1)
    gw, gh = gx1 - gx0, gy1 - gy0
    cw = max(bd['box'][2] - bd['box'][0] for bd in bodies)
    ch = max(bd['box'][3] - bd['box'][1] for bd in bodies)
    per_row = max(1, min(len(bodies), (2 * gw + PAD) // (cw * ZOOM + PAD)))
    rows = -(-len(bodies) // per_row)
    font = ImageFont.load_default(size=16)
    label = 24
    width = max(2 * gw + 3 * PAD, per_row * (cw * ZOOM + PAD) + PAD)
    two = 2 * label
    height = PAD + label + gh + PAD + rows * (two + ch * ZOOM + PAD)
    out = Image.new('RGB', (width, height), S.BAND)
    dr = ImageDraw.Draw(out)
    dr.text((PAD, PAD), 'the level WITHOUT them, 100 percent (the same step)', font=font, fill=S.TITLE)
    dr.text((2 * PAD + gw, PAD), 'the level WITH them drawn beside the Giant Boar Raider, 100 percent', font=font, fill=S.TITLE)
    out.paste(im_b.crop(group), (PAD, PAD + label))
    out.paste(im_a.crop(group), (2 * PAD + gw, PAD + label))
    for k, bd in enumerate(bodies):
        x = PAD + (k % per_row) * (cw * ZOOM + PAD)
        y = PAD + label + gh + PAD + (k // per_row) * (two + ch * ZOOM + PAD)
        dr.text((x, y), bd['name'], font=font, fill=S.TITLE)
        dr.text((x, y + label), f'the first look, one frame, {ZOOM * 100} percent', font=font, fill=S.TITLE)
        cell = im_a.crop(bd['box'])
        out.paste(cell.resize((cell.width * ZOOM, cell.height * ZOOM), Image.NEAREST), (x, y + two))
    names = [bd['name'] for bd in bodies]
    drawn = json.load(open(os.path.join(ROOT, src, f'look-{LAND}-giant-{BODIES[0]}', 'part.json')))['size']['L']
    lines = [
        f'THE STILL: the game playing {a["replay"]} at the wide window, step {a["step"]}, tick {a["tick"]}, {a["pxPerL"]:g} px a L; the packs made of {src}/ (every part of assets-src/ of this tree, linked, and the three looks) by pipeline/art/pack.mjs unedited. The still WITHOUT them is the one of land 2\'s sheet ({b["file"]}): the same ride, step, tick and view, MEASURED below.',
        'HOW THEY ARE DRAWN: each look is the tool\'s file as it came (original/t1_look.png, ONE take each, model ' + ', '.join(sorted({bd['model'] for bd in bodies})) + '), packed as a part of ONE frame into a pack la4 under out/ (not committed, not in the tree\'s packs); the game\'s own door stood the plain painter of a packed look for it and the dev page drew it through the scene\'s sink beside the fight\'s body. NO KEY IS CUT, no part.json stands in assets-src/, no code of the big bodies plays them: one frame, NO RIM (the dark edge and the ivory line of the other giants), NO SHADOW, no state.',
        f'THEIR SIZE IS THE PAINTER\'S PICK: the LONGER SIDE of each look\'s own outline is the class Giant\'s drawn length, {drawn:g} L (game-plan/BALANCE-feel.md l.240; lands 1 to 3 measure an upright giant by its height and a long one by its length). THEIR PLACE IS THE PAGE\'S, NOT THE RULES\'; they face as the Boar faces. THE FLOOR IS LAND 1\'S, not {LAND_NAME}\'s.',
        f'UPPER ROW: the same step without them and with them, 100 percent. BELOW: each of the {len(bodies)} at {ZOOM * 100} percent, nearest pixel: for the eye on a detail, not for a judgement of how it reads.',
        f'MEASURED before this sheet was written: one ride, step, tick and view in both stills; in each of the {len(bodies)} cells the two stills differ (by more than {differ.SEEN} of 255: {", ".join(str(c) for c in counts)} px); {outside} px differ outside the cells.',
    ] + [f'FAULT {i + 1} (the painter\'s own list): {t}' for i, t in enumerate(FAULTS)] + [
        'WORKING PICTURES, not approved: what Brandon has not seen is not approved. NOT in the game. ' + STATUS,
    ]
    sheet_im = S.legend(out, f'Land 4\'s three giants ({", ".join(names)}) as FIRST LOOKS: DRAWN BY THE GAME through the scene\'s sink at the game\'s size, beside the Giant Boar Raider on LAND 1\'S floor. One take each; no key is cut.', lines)
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    name = f'Dusk Knight - Work In Progress - Land 4 giants as first looks drawn by the game beside the Giant Boar Raider on land 1\'s floor, 100 percent and {ZOOM * 100} - {sheet_im.width}x{sheet_im.height}.jpg'
    for old in os.listdir(os.path.join(HERE, 'proof')):
        if old.startswith('Dusk Knight - Work In Progress - Land 4 giants as first looks') and old != name:
            os.remove(os.path.join(HERE, 'proof', old))
    size = S.write(sheet_im, os.path.join(HERE, 'proof', name))
    json.dump({'tree': S.tree(), 'replay': a['replay'], 'step': a['step'], 'tick': a['tick'], 'pxPerL': a['pxPerL'],
               'with': {'file': a['file'], 'sha256': a['sha256']}, 'without': {'file': b['file'], 'sha256': b['sha256']},
               'beside': listed, 'src': src,
               'cells': [{'name': bd['name'], 'look': bd['look'], 'takeSha256': bd['sha256'], 'model': bd['model'], 'box': bd['box'], 'differPx': c, 'size': bd['pick']} for bd, c in zip(bodies, counts)],
               'differOutsidePx': outside, 'faults': FAULTS, 'sheet': name, 'bytes': size},
              open(os.path.join(HERE, 'proof', 'first-looks-measures.json'), 'w'), indent=1)
    print(f'{name}: {size} B; cells differ by {counts} px; {outside} px differ outside the cells')


if __name__ == '__main__':
    if len(sys.argv) == 3 and sys.argv[1] == 'prepare':
        prepare(sys.argv[2])
    elif len(sys.argv) == 6 and sys.argv[1] == 'sheet':
        sheet(*sys.argv[2:])
    else:
        sys.exit(__doc__)
