#!/usr/bin/env python3
"""THE SHEET `Holy stage 3 from the halt to the gallop to the halt, computer and upright phone` (the lead's order of
Dec 9, 2026, 3:42 PM MT for the joined gallop arc: `one fresh sheet (computer and upright phone, true size, from halt
to gallop to halt)`).

ONE JPEG of the pictures of halt-gallop-halt.mjs (a picture a tick of the game, cut from the game's own picture in
the window; scratch under out/work/rider/halt-gallop-halt/). A block a window, five rows a block, every cell at TRUE
SIZE (a pixel of the game a pixel of the sheet, no scaling):
  he stands (the wing's last tick at rest, then the beat); he sets off (the ticks from the steering on); he gallops
  at the whole riding speed (the last tick at rest, then the beat); he comes to a stand (the ticks from the letting go to the
  first he stands); he stands again (the last tick at rest, then the beat).
Under each cell: the tick, the key the painter laid, his speed as a share of the ride's whole riding speed (measured
from his place, tick to tick), and the wing: at rest, or the tick of the beat.

THE SCRIPT STOPS unless every two neighbouring cells of a row differ (and the first of a row from the last of the
row before), unless he stands on every cell of the two halts and rides at the whole speed on every cell of the
gallop, and if the sheet is over the picks' most bytes. The record: proof/halt-gallop-halt.json.

  python3 assets-src/mount-destrier/halt-gallop-halt.py

No number of the game is typed: the sheet's picks are halt-gallop-halt.json. JPEG quality: the picks' (the lead's
rule for a side-by-side sheet).
"""
import hashlib
import json
import os

from PIL import Image, ImageChops, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PICK = json.load(open(os.path.join(ROOT, 'assets-src/mount-destrier/halt-gallop-halt.json')))
CUTS = 'out/work/rider/halt-gallop-halt/cuts-%s'
PROOF = 'assets-src/mount-destrier/proof'
RECORD = f'{PROOF}/halt-gallop-halt.json'
STATUS = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, '
          'listed on a store or given a copyright line before Brandon\'s word in writing.')
PAPER = tuple(bytes.fromhex(PICK['paper']))
INK = tuple(bytes.fromhex(PICK['ink']))


def at(path):
    return os.path.join(ROOT, path)


def font(size, bold=False):
    path = '/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else '')
    return ImageFont.truetype(path, size) if os.path.exists(path) else ImageFont.load_default()


def differ(a, b):
    """How many pixels of two cells differ."""
    diff = ImageChops.difference(a, b).convert('L').point(lambda v: 255 if v else 0)
    return diff.histogram()[255]


def block(key):
    """The rows of one window: [(title, [(picture, [label lines])])] and the facts of its ride."""
    ride = json.load(open(at(CUTS % key + '/ride.json')))
    ticks, most = ride['ticks'], ride['mostL']
    rest, over, rnd, n = ride['restTicks'], ride['over'], ride['round'], PICK['cells']
    ages = [round(i * (over - 1) / (n - 2)) for i in range(n - 1)]
    stand = next(t['k'] for t in ticks if t['k'] > ride['letGoAt'] and t['movedL'] == 0)
    if stand - ride['letGoAt'] >= min(rest, n):
        raise SystemExit(f'{key}: he stands only at tick {stand}, after the rest of the round or past a row of the sheet')
    beat = lambda base: [base + rest - 1] + [base + rest + a for a in ages]
    rows = [
        ('HE STANDS: the wing\'s last tick at rest, then the beat', beat(0), 'halt'),
        ('THE STEERING IS GIVEN: he sets off, tick by tick', list(range(ride['setOff'], ride['setOff'] + n)), None),
        ('HE GALLOPS at the whole riding speed: the wing\'s last tick at rest, then the beat', beat(ride['letGoAt'] - rnd), 'whole'),
        ('THE STICK IS LET GO: he comes to a stand, tick by tick', list(range(ride['letGoAt'], stand + 1)), None),
        ('HE STANDS AGAIN: the wing\'s last tick at rest, then the beat', beat(ride['letGoAt']), 'halt'),
    ]
    box, cell, ppl = ride['boxL'], PICK['cellBoxL'], ticks[0]['pxPerL']
    crop = (round((cell[0] - box[0]) * ppl), round((cell[1] - box[1]) * ppl), round((cell[2] - box[0]) * ppl), round((cell[3] - box[1]) * ppl))
    if crop[0] < 0 or crop[1] < 0 or crop[2] > ticks[0]['w'] or crop[3] > ticks[0]['h']:
        raise SystemExit(f'{key}: the cell\'s cut {crop} leaves the picture {ticks[0]["w"]}x{ticks[0]["h"]}')
    out, told, before = [], [], None
    for title, ks, must in rows:
        cells = []
        for k in ks:
            t = ticks[k]
            if t['k'] != k:
                raise SystemExit(f'{key}: picture {k} is not tick {k}')
            share = t['movedL'] / most
            if must == 'halt' and t['movedL'] != 0:
                raise SystemExit(f'{key}: he moves on tick {k} of a halt row')
            if must == 'whole' and round(share * 1000) != 1000:
                raise SystemExit(f'{key}: tick {k} of the gallop row is not at the whole speed ({share})')
            picture = Image.open(at(CUTS % key + f'/{k:04d}.png')).convert('RGB').crop(crop)
            if before is not None:
                d = differ(before[1], picture)
                if d == 0:
                    raise SystemExit(f'{key}: ticks {before[0]} and {k} are the same picture: the sheet would set a thing beside itself')
                told.append({'a': before[0], 'b': k, 'pixelsThatDiffer': d})
            before = (k, picture)
            wing = 'wing at rest' if t['age'] is None else f'beat {t["age"] + 1} of {over}'
            cells.append((picture, [f'tick {k}  {t["key"]}', f'speed {round(share * 100)}%  {wing}'], {'tick': k, 'key': t['key'], 'speedShare': round(share, 4), 'beatTick': t['age'], 'sha256OfTheWholePicture': t['sha256']}))
        out.append((title, cells))
    return ride, out, told, crop


def main():
    names = {'wide': 'COMPUTER', 'phoneUpright': 'UPRIGHT PHONE'}
    blocks = [(key,) + block(key) for key in PICK['windows']]
    pad, gap, line, small = PICK['pad'], PICK['gap'], PICK['line'], PICK['small']
    f_title, f_text, f_bold, f_small = font(PICK['title'], True), font(PICK['type']), font(PICK['type'], True), font(small)
    first = blocks[0][1]
    head = [
        'Every cell is ONE TICK OF THE GAME, cut from the game\'s own picture in that window: a pixel of the game is a pixel of this sheet. Read each row from left to right.',
        f'BY THE RULES AND THE SCENE: his speed, his keys, his place, the floor and the view. A ride of my own: the stored ride {os.path.basename(first["replay"])} with its own start, seed and data,',
        f'and of its inputs one steering alone, given at tick {first["setOff"]} and let go at tick {first["letGoAt"]}. He faces as the ride starts until the steering is given; the steering turns him.',
        f'BY THE PAGE\'S HAND, and nothing else: Holy stage {first["stage"]} (the ride holds no Holy weapon) and when the wing sweeps: a beat of {first["over"]} ticks after every {first["restTicks"]} ticks at rest.',
        f'The grey blade on the ground and the pale arc across some cells are the ride\'s own starter weapon ({first["starter"]}, read in the stored ride\'s start), not the wing\'s; its ticks were not measured here.',
        'No hit fell on him. The ride brings foes onto the field; the nearest stood ' + ', '.join(f'{b[1]["leastClearL"]:.2f} L outside the cut ({names[b[0]].lower()})' for b in blocks) + '. The pack: the game\'s own (public/assets).',
    ]
    foot = [STATUS]
    widths, heights = [], []
    for key, ride, rows, told, crop in blocks:
        cw, ch = crop[2] - crop[0], crop[3] - crop[1]
        widths.append(PICK['cells'] * cw + (PICK['cells'] - 1) * gap)
        heights.append(2 * line + pad + len(rows) * (line + ch + 2 * (small + 4) + pad))
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    text_w = max(max(probe.textlength(t, font=f_text) for t in head + foot), probe.textlength('x', font=f_title))
    title = 'Dusk Knight: Holy stage 3 from the halt to the gallop to the halt, DRAWN BY THE GAME, at true size'
    W = int(2 * pad + max(max(widths), text_w, probe.textlength(title, font=f_title)))
    H = pad + PICK['title'] + pad + len(head) * line + pad + sum(heights) + len(foot) * line + pad
    sheet = Image.new('RGB', (W, H), PAPER)
    draw = ImageDraw.Draw(sheet)
    y = pad
    draw.text((pad, y), title, font=f_title, fill=INK)
    y += PICK['title'] + pad
    for t in head:
        draw.text((pad, y), t, font=f_text, fill=INK)
        y += line
    y += pad
    record = {'note': 'MADE BY assets-src/mount-destrier/halt-gallop-halt.py of the pictures of halt-gallop-halt.mjs (scratch, never committed).', 'status': STATUS, 'quality': PICK['quality'], 'windows': {}}
    for key, ride, rows, told, crop in blocks:
        cw, ch = crop[2] - crop[0], crop[3] - crop[1]
        draw.text((pad, y), f'{names[key]} ({ride["window"]}, {ride["width"]}x{ride["height"]}): {ride["ticks"][0]["pxPerL"]:.1f} px of the game a L; a cell {cw}x{ch} px', font=f_bold, fill=INK)
        y += line
        draw.text((pad, y), f'the steering of this window\'s ride: {ride["steer"]["x"]}, {ride["steer"]["y"]} (the stored ride\'s own, first given at its tick {ride["steer"]["firstTick"]}); the field: {ride["field"]}', font=f_text, fill=INK)
        y += line + pad
        told_rows = []
        for name, cells in rows:
            draw.text((pad, y), name, font=f_text, fill=INK)
            y += line
            for i, (picture, lines, fact) in enumerate(cells):
                x = pad + i * (cw + gap)
                sheet.paste(picture, (x, y))
                for j, t in enumerate(lines):
                    draw.text((x, y + ch + 2 + j * (small + 4)), t, font=f_small, fill=INK)
            y += ch + 2 * (small + 4) + pad
            told_rows.append({'row': name, 'cells': [c[2] for c in cells]})
        record['windows'][key] = {
            'window': ride['window'], 'width': ride['width'], 'height': ride['height'], 'pxPerL': ride['ticks'][0]['pxPerL'], 'browser': ride['browser'], 'drawing': ride['drawing'],
            'replay': ride['replay'], 'field': ride['field'], 'treeData': ride['treeData'], 'sameData': ride['sameData'], 'base': ride['base'], 'stage': ride['stage'],
            'setOff': ride['setOff'], 'letGoAt': ride['letGoAt'], 'steer': ride['steer'], 'waysTried': ride['tried'], 'leastClearL': ride['leastClearL'], 'clearL': ride['clearL'],
            'beatTicks': ride['over'], 'wholeFrom': ride['opened'], 'closingFrom': ride['closing'], 'restTicks': ride['restTicks'], 'pictures': len(ride['ticks']), 'picturesThatDiffer': len({t['sha256'] for t in ride['ticks']}),
            'keysLaid': ride['keys'], 'cellCutPx': list(crop), 'rows': told_rows, 'neighboursProvedToDiffer': told,
        }
    for t in foot:
        draw.text((pad, y), t, font=f_text, fill=INK)
        y += line
    for old in os.listdir(at(PROOF)):
        if old.startswith('Dusk Knight - Holy stage 3 from the halt to the gallop to the halt'):
            os.remove(at(f'{PROOF}/{old}'))
    name = f'Dusk Knight - Holy stage 3 from the halt to the gallop to the halt, computer and upright phone - {W}x{H}.jpg'
    sheet.save(at(f'{PROOF}/{name}'), quality=PICK['quality'])
    size = os.path.getsize(at(f'{PROOF}/{name}'))
    if size > PICK['most']:
        os.remove(at(f'{PROOF}/{name}'))
        raise SystemExit(f'the sheet is {size} bytes, over the most of {PICK["most"]}')
    record['sheet'] = {'file': f'{PROOF}/{name}', 'bytes': size, 'sha256': hashlib.sha256(open(at(f'{PROOF}/{name}'), 'rb').read()).hexdigest()}
    json.dump(record, open(at(RECORD), 'w'), indent=1)
    open(at(RECORD), 'a').write('\n')
    print(f'{name}: {size} bytes; ' + '; '.join(f'{b[0]}: {len(b[3])} pairs of neighbours proved to differ, the least by {min(t["pixelsThatDiffer"] for t in b[3])} px' for b in blocks))


main()
