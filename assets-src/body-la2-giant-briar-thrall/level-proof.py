#!/usr/bin/env python3
"""Land 2's three giants DRAWN BY THE GAME: each by its own painter, through the scene's own sink, on a level's
floor at the game's size, beside the Giant Boar Raider in the first fight of a ride of land 1. No level of land 2
is ridden yet and the rules place none of the three in land 1, so the dev page of the big bodies draws them
beside the fight's body, held in the states named: their place is the page's, not the rules'; the painters, the
pack, the sink, the floor and the size are the game's. The floor is land 1's, not their own land's.

The two stills are made by src/world/bodies/big/dev/still.mjs at one step of one ride, with the packs made of
assets-src/ (so their keys are in the la2 pack the page enters):
  node src/world/bodies/big/dev/still.mjs --replay <ride> --fight 0 --moment tell:hook:0.5 --nth seen --out <without>
  the same with --beside "<the list>" --out <with>
Run: python3 assets-src/body-la2-giant-briar-thrall/level-proof.py <with> <without> "<the list given to --beside>"

PROVED before the sheet is written: the two stills are of one ride, one step, one tick and one view; in the cell
of every giant the two stills differ (it is drawn there), and the cells of one giant in two states are different
pictures. The px that differ outside every cell are counted and said. Reads no clock and no random number; no
number of the game is typed: a cell's room about a giant's feet is in its own drawn lengths, read from its
part.json.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import differ   # noqa: E402
import sheet as S   # noqa: E402

LAND = 'la2'
FACTS = 'FACTS-fight0.json'
STILL = 'rules'
# The sheet's own: the room of a cell about a giant's feet in its drawn lengths (to a side, up, down), and the zoom.
ROOM = {'side': 0.7, 'up': 1.35, 'down': 0.25}
ZOOM = 2
PAD = 10
STATES = {'rest': 'stands (rest)', 'move': 'walks (move)', 'tell': 'the tell of its first attack', 'strike': 'the strike of its first attack', 'recover': 'the recovery of its first attack'}
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a "
          "store or given a copyright line before Brandon's word in writing.")


def still_of(folder):
    facts = json.load(open(os.path.join(folder, FACTS)))
    s = next(x for x in facts['stills'] if x.get('painter') == STILL and x.get('window') == 'wide')
    return facts, s, Image.open(os.path.join(ROOT, s['file'])).convert('RGB')


def main():
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    with_dir, without_dir, listed = sys.argv[1:]
    fa, a, im_a = still_of(with_dir)
    fb, b, im_b = still_of(without_dir)
    for k in ('replay', 'step', 'tick', 'width', 'height', 'pxPerL'):
        if a[k] != b[k]:
            sys.exit(f'STOPPED, no sheet written: the two stills part in {k}: {a[k]} and {b[k]}')
    if a['view'] != b['view'] or a['body'] != b['body']:
        sys.exit('STOPPED, no sheet written: the two stills part in the view or in the fight\'s body\'s place')
    keys = json.load(open(os.path.join(ROOT, 'src', 'world', 'bodies', 'big', 'keys.json')))['parts']
    parts = {v['look']: p for p, v in keys.items() if v['pack'] == LAND}
    px, view, boar = a['pxPerL'], a['view'], a['body']
    bodies = []
    for item in listed.split(','):
        f = item.split(':')
        if f[0] not in parts:
            sys.exit(f'STOPPED: the list names {f[0]}, no big body of pack {LAND}')
        part = json.load(open(os.path.join(ROOT, 'assets-src', parts[f[0]], 'part.json')))
        drawn = part['size']['L']
        name = ' '.join(w.capitalize() for w in f[0].split('_')[2:])
        state = f[3] if len(f) > 3 and f[3] else 'rest'
        x = (boar['x'] + float(f[1]) - view['x']) * px + a['width'] / 2
        y = (boar['y'] + float(f[2]) - view['y']) * px + a['height'] / 2
        box = (round(x - ROOM['side'] * drawn * px), round(y - ROOM['up'] * drawn * px), round(x + ROOM['side'] * drawn * px), round(y + ROOM['down'] * drawn * px))
        if box[0] < 0 or box[1] < 0 or box[2] > a['width'] or box[3] > a['height']:
            sys.exit(f'STOPPED, no sheet written: the cell of {item} lies outside the still: {box}')
        bodies.append({'look': f[0], 'name': name, 'state': state, 'box': box, 'word': f'{name}, {STATES[state]}'})
    # PROVED: a giant is drawn in every cell; the cells of one giant in two states are different pictures
    inside = np.zeros((a['height'], a['width']), dtype=bool)
    counts = []
    for bd in bodies:
        x0, y0, x1, y1 = bd['box']
        m = differ.measure(im_a.crop(bd['box']), im_b.crop(bd['box']))
        if m is None or m[1] == 0:
            sys.exit(f'STOPPED, no sheet written: in the cell of "{bd["word"]}" the still with it and the still without are one picture')
        counts.append(m[1])
        inside[y0:y1, x0:x1] = True
    for i in range(len(bodies)):
        for j in range(i + 1, len(bodies)):
            if bodies[i]['look'] != bodies[j]['look'] or bodies[i]['state'] == bodies[j]['state']:
                continue
            ci, cj = im_a.crop(bodies[i]['box']), im_a.crop(bodies[j]['box'])
            if ci.size == cj.size and ci.tobytes() == cj.tobytes():
                sys.exit(f'STOPPED, no sheet written: the cells of "{bodies[i]["word"]}" and "{bodies[j]["word"]}" are one picture')
    d = np.abs(np.asarray(im_a, dtype=np.int16) - np.asarray(im_b, dtype=np.int16)).max(axis=2) > differ.SEEN
    outside = int((d & ~inside).sum())
    # the sheet: the whole group in the still without and with them at 100 percent, then each cell enlarged
    drawn_boar = 1.0
    for p, v in keys.items():
        if v['look'] == boar.get('look'):
            drawn_boar = json.load(open(os.path.join(ROOT, 'assets-src', p, 'part.json')))['size']['L']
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
    two = 2 * label   # a cell's label takes two lines: the giant, then its state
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
        dr.text((x, y + label), f'{STATES[bd["state"]]}, {ZOOM * 100} percent', font=font, fill=S.TITLE)
        cell = im_a.crop(bd['box'])
        out.paste(cell.resize((cell.width * ZOOM, cell.height * ZOOM), Image.NEAREST), (x, y + two))
    names = sorted({bd['name'] for bd in bodies})
    sheet = S.legend(out, f'Land 2\'s three giants ({", ".join(names)}): DRAWN BY THE GAME, each by its own painter through the scene\'s sink at the game\'s size, beside the Giant Boar Raider on LAND 1\'S floor. WORKING PICTURES, not approved.', [
        f'THE STILL: the game playing {a["replay"]} at the wide window, step {a["step"]}, tick {a["tick"]}, {a["pxPerL"]:g} px a L; the packs made of assets-src/ on this tree (their keys in the la2 pack the page entered). The ride is the bots\' own of this tree (LA1.1, rider none, seed 0, under out/): the committed replays are of the data set before this tree and are refused.',
        'THEIR PLACE IS THE PAGE\'S, NOT THE RULES\': no level of land 2 is ridden and the rules place none of them in land 1, so the dev page draws them beside the fight\'s body, held in the state named over each cell; they face as the Boar faces. THE FLOOR IS LAND 1\'S, not Blackwood Weald\'s.',
        f'UPPER ROW: the same step without them and with them, 100 percent. BELOW: each of the {len(bodies)} at {ZOOM * 100} percent, nearest pixel: for the eye on a detail, not for a judgement of how it reads.',
        f'MEASURED before this sheet was written: one ride, step, tick and view in both stills; in each of the {len(bodies)} cells the two stills differ (by more than {differ.SEEN} of 255: {", ".join(str(c) for c in counts)} px); the two cells of each giant are different pictures; {outside} px differ outside the cells.',
        'BUILT: their code (src/world/bodies/big/giant.ts, flanker.ts, heavy.ts) plays these keys. Pack la2 is not on the game\'s list: NOT in the game until the sheets\' builder packs land 2.',
        STATUS,
    ])
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    name = f'Dusk Knight - Work In Progress - Land 2 giants drawn by the game beside the Giant Boar Raider on land 1\'s floor, 100 percent and {ZOOM * 100} - {sheet.width}x{sheet.height}.jpg'
    size = S.write(sheet, os.path.join(HERE, 'proof', name))
    json.dump({'tree': S.tree(), 'replay': a['replay'], 'step': a['step'], 'tick': a['tick'], 'pxPerL': a['pxPerL'],
               'with': {'file': a['file'], 'sha256': a['sha256']}, 'without': {'file': b['file'], 'sha256': b['sha256']},
               'beside': listed, 'cells': [{'word': bd['word'], 'box': bd['box'], 'differPx': c} for bd, c in zip(bodies, counts)],
               'differOutsidePx': outside, 'sheet': name, 'bytes': size},
              open(os.path.join(HERE, 'proof', 'level-measures.json'), 'w'), indent=1)
    print(f'{name}: {size} B; cells differ by {counts} px; {outside} px differ outside the cells')


if __name__ == '__main__':
    main()
