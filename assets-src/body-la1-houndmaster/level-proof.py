#!/usr/bin/env python3
"""The Houndmaster DRAWN BY THE GAME: his own painter, through the scene's own sink, on the level's floor at the
game's size, beside the Ironclad Captain in the committed replay. The rules place him in no level a committed
replay rides (MEASURED Dec 4, 2026: the three replays of replays/ played in the rules alone hold no body
`enemy_la1_houndmaster`), so the dev page of the big bodies draws him beside the Captain, held in the states
named: his place is the page's, not the rules'; the painter, the pack, the sink, the floor and the size are the
game's.

The two stills are made by src/world/bodies/big/dev/still.mjs at one step of one replay, with the packs made of
assets-src/ (so his keys are in the la1 pack the page enters):
  node src/world/bodies/big/dev/still.mjs --elite enemy_la1_ironclad_captain --moment "tell:Heavy Cleave:0.9" \
       --nth seen --out <without>
  the same with --beside "<the list>" --out <with>
Run: python3 assets-src/body-la1-houndmaster/level-proof.py <with> <without> "<the list given to --beside>"

PROVED before the sheet is written: the two stills are of one replay, one step, one tick and one view; in the
cell of every Houndmaster the two stills differ (he is drawn there), and the cells are different pictures from
one another where their states differ. The px that differ outside every cell are counted and said. Reads no
clock and no random number; no number of the game is typed: the cell's room about his feet is in his own drawn
lengths, read from his part.json.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import differ   # noqa: E402
import sheet as S   # noqa: E402

NAME = 'Houndmaster'
FACTS = 'FACTS-elite-tell.json'
STILL = 'rules'
# The sheet's own: the room of a cell about his feet in his drawn lengths (to a side, up, down), and the zoom.
ROOM = {'side': 1.0, 'up': 1.6, 'down': 0.35}
ZOOM = 3
PAD = 10
STATES = {'rest': 'stands (idle)', 'move': 'runs (move)', 'tell': 'tell', 'strike': 'strike', 'recover': 'recovery'}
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
        sys.exit('STOPPED, no sheet written: the two stills part in the view or in the Captain\'s place')
    part = json.load(open(os.path.join(HERE, 'part.json')))
    look, drawn = part['looks'][0]['look'], part['size']['L']
    cards = json.load(open(os.path.join(ROOT, 'src', 'world', 'bodies', 'big', 'keys.json')))['parts'][part['part']]
    if cards['look'] != look:
        sys.exit('STOPPED: keys.json holds another look for his part')
    px, view, cap = a['pxPerL'], a['view'], a['body']
    bodies = []
    for item in listed.split(','):
        f = item.split(':')
        if f[0] != look:
            sys.exit(f'STOPPED: the list names {f[0]}, the sheet is the {NAME}\'s ({look})')
        state = f[3] if len(f) > 3 and f[3] else 'rest'
        card, share = (int(f[4]) if len(f) > 4 else 0), (float(f[5]) if len(f) > 5 else 0.0)
        x = (cap['x'] + float(f[1]) - view['x']) * px + a['width'] / 2
        y = (cap['y'] + float(f[2]) - view['y']) * px + a['height'] / 2
        box = (round(x - ROOM['side'] * drawn * px), round(y - ROOM['up'] * drawn * px), round(x + ROOM['side'] * drawn * px), round(y + ROOM['down'] * drawn * px))
        if box[0] < 0 or box[1] < 0 or box[2] > a['width'] or box[3] > a['height']:
            sys.exit(f'STOPPED, no sheet written: the cell of {item} lies outside the still')
        moves = ['Kennel Call', 'Chain-Collar Lash']
        word = STATES[state] if state in ('rest', 'move') else f'{moves[card]}, {STATES[state]}, held at {share:g} of the clip'
        bodies.append({'state': state, 'card': card, 'share': share, 'box': box, 'word': word})
    # PROVED: he is drawn in every cell; cells of different states are different pictures
    inside = np.zeros((a['height'], a['width']), dtype=bool)
    counts = []
    for bd in bodies:
        x0, y0, x1, y1 = bd['box']
        m = differ.measure(im_a.crop(bd['box']), im_b.crop(bd['box']))
        if m is None or m[1] == 0:
            sys.exit(f'STOPPED, no sheet written: in the cell of "{bd["word"]}" the still with him and the still without are one picture')
        counts.append(m[1])
        inside[y0:y1, x0:x1] = True
    for i in range(len(bodies)):
        for j in range(i + 1, len(bodies)):
            if (bodies[i]['state'], bodies[i]['card'], bodies[i]['share']) == (bodies[j]['state'], bodies[j]['card'], bodies[j]['share']):
                continue
            ci, cj = im_a.crop(bodies[i]['box']), im_a.crop(bodies[j]['box'])
            if ci.size == cj.size and ci.tobytes() == cj.tobytes():
                sys.exit(f'STOPPED, no sheet written: the cells of "{bodies[i]["word"]}" and "{bodies[j]["word"]}" are one picture')
    d = np.abs(np.asarray(im_a, dtype=np.int16) - np.asarray(im_b, dtype=np.int16)).max(axis=2) > differ.SEEN
    outside = int((d & ~inside).sum())
    # the sheet: the whole group in the still without and with him at 100 percent, then each cell at 300 percent
    gx0, gy0 = min(bd['box'][0] for bd in bodies), min(bd['box'][1] for bd in bodies)
    gx1, gy1 = max(bd['box'][2] for bd in bodies), max(bd['box'][3] for bd in bodies)
    # the Captain, whose still it is, shown where he lies within the group's box widened to hold him
    cx = (cap['x'] - view['x']) * px + a['width'] / 2
    cy = (cap['y'] - view['y']) * px + a['height'] / 2
    gx0, gy0 = max(0, min(gx0, round(cx - ROOM['side'] * drawn * px))), max(0, min(gy0, round(cy - ROOM['up'] * drawn * px)))
    gx1, gy1 = min(a['width'], max(gx1, round(cx + ROOM['side'] * drawn * px))), min(a['height'], max(gy1, round(cy + ROOM['down'] * drawn * px)))
    group = (gx0, gy0, gx1, gy1)
    gw, gh = gx1 - gx0, gy1 - gy0
    cw, ch = bodies[0]['box'][2] - bodies[0]['box'][0], bodies[0]['box'][3] - bodies[0]['box'][1]
    per_row = max(1, min(len(bodies), (2 * gw + PAD) // (cw * ZOOM + PAD)))
    rows = -(-len(bodies) // per_row)
    font = ImageFont.load_default(size=16)
    label = 24
    width = max(2 * gw + 3 * PAD, per_row * (cw * ZOOM + PAD) + PAD)
    height = PAD + label + gh + PAD + rows * (label + ch * ZOOM + PAD)
    out = Image.new('RGB', (width, height), S.BAND)
    dr = ImageDraw.Draw(out)
    dr.text((PAD, PAD), 'the level WITHOUT him, 100 percent (the same step)', font=font, fill=S.TITLE)
    dr.text((2 * PAD + gw, PAD), 'the level WITH him drawn beside the Captain, 100 percent', font=font, fill=S.TITLE)
    out.paste(im_b.crop(group), (PAD, PAD + label))
    out.paste(im_a.crop(group), (2 * PAD + gw, PAD + label))
    for k, bd in enumerate(bodies):
        x = PAD + (k % per_row) * (cw * ZOOM + PAD)
        y = PAD + label + gh + PAD + (k // per_row) * (label + ch * ZOOM + PAD)
        dr.text((x, y), f'{bd["word"]}, 300 percent', font=font, fill=S.TITLE)
        cell = im_a.crop(bd['box'])
        out.paste(cell.resize((cell.width * ZOOM, cell.height * ZOOM), Image.NEAREST), (x, y + label))
    sheet = S.legend(out, f'{NAME}: DRAWN BY THE GAME, his own painter through the scene\'s sink on land 1\'s floor at the game\'s size, beside the Ironclad Captain. WORKING PICTURES, not approved.', [
        f'THE STILL: the game playing the committed replay {a["replay"]} at the wide window, step {a["step"]}, tick {a["tick"]}, {a["pxPerL"]:g} px a L; the packs made of assets-src/ on this tree (his keys in the la1 pack the page entered).',
        'HIS PLACE IS THE PAGE\'S, NOT THE RULES\': the rules place him in no level a committed replay rides, so the dev page draws him beside the Captain, held in the state named over each cell; he faces as the Captain faces. The lash\'s long chain and the hounds are not his keys\' and are not drawn here.',
        f'UPPER ROW: the same step without him and with him, 100 percent. BELOW: each of the {len(bodies)} at 300 percent, nearest pixel: for the eye on a detail, not for a judgement of how it reads.',
        f'MEASURED before this sheet was written: one replay, step, tick and view in both stills; in each of the {len(bodies)} cells the two stills differ (by more than {differ.SEEN} of 255: {", ".join(str(c) for c in counts)} px); the cells of different states are different pictures; {outside} px differ outside the cells.',
        'BUILT: his code (src/world/bodies/big/houndmaster.ts, named.ts) plays these keys. In no committed pack: NOT in the game until the sheets\' builder packs him.',
        STATUS,
    ])
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    name = f'Dusk Knight - Work In Progress - {NAME} drawn by the game beside the Ironclad Captain on land 1\'s floor, 100 percent and 300 - {sheet.width}x{sheet.height}.jpg'
    size = S.write(sheet, os.path.join(HERE, 'proof', name))
    json.dump({'tree': S.tree(), 'replay': a['replay'], 'step': a['step'], 'tick': a['tick'], 'pxPerL': a['pxPerL'],
               'with': {'file': a['file'], 'sha256': a['sha256']}, 'without': {'file': b['file'], 'sha256': b['sha256']},
               'beside': listed, 'cells': [{'word': bd['word'], 'box': bd['box'], 'differPx': c} for bd, c in zip(bodies, counts)],
               'differOutsidePx': outside, 'sheet': name, 'bytes': size},
              open(os.path.join(HERE, 'proof', 'level-measures.json'), 'w'), indent=1)
    print(f'{name}: {size} B; cells differ by {counts} px; {outside} px differ outside the cells')


if __name__ == '__main__':
    main()
