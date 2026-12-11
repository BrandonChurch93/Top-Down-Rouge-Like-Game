#!/usr/bin/env python3
"""EVERY KEY OF A BODY AS THE GAME DRAWS IT, AT THE GAME'S SIZE: the sheet a fresh eye reads the keys from (row O421).

Row O421 carries faults named on Dec 3, 2026 from sheets at 300 and 400 percent and at the source's size. The kit judges
"at the size of the game, not of the sheet": this sheet lays each key of one part once, as the body's own painter draws
it alone in a window's own camera, on land 1's painted floor at its palest and its darkest place at 100 percent, and
the palest again three times enlarged, so that what is seen at the game's size is told from what is seen enlarged alone.
No picture is generated.

  node src/world/bodies/dev/still.mjs --seed <seed> --play <floors' folder> --part <part> --windows <names>
  python3 assets-src/body-common/keys-read-proof.py --play <folder with PLAY.json and its stills> --main <short sha> [--out <folder>] [--windows <names>]

A KEY'S STILL is the first moment of the play at which the painter laid that key (PLAY.json names the key of each
still), in the clips' own order. The script stops where a key has no still on a floor, and SAYS under a key where its
still is, pixel for pixel, the still of the key before it, and NAMES the keys of part.json that the play never laid
(the keys of the body's parts apart, `nohead-`, `head-` and `flash-`, are counted, not named: the game lays them
together as the whole key). Each still is cut to ONE box a window: the box of all that is not the flat ground in the
flat stills of every key, and a margin, so that a large body's sheet is not floor; it stops where a body reaches
the side of its still (the still would cut it, as the game does not: --cell of still.mjs lays it wider). A sheet is held under 3 MB: where
a window's keys weigh more they go on pages, the fewest that hold. The enlargement is this script's: each pixel three
times, by the nearest pixel. No number of the game is typed here.
"""
import hashlib, io, json, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
WINDOW_WORDS = {'wide': 'COMPUTER, 1920x1080', 'ipad': 'iPad, 2048x1536', 'phoneUpright': 'UPRIGHT PHONE, 1179x2556', 'phoneSideways': 'sideways phone, 2556x1179'}
# the sheet's own: the enlargement, the gaps, the paper and the inks, and how wide a row of keys may grow in px
BIG, GAP, PAD, PAPER, INK, HEAD, FAINT, ROW_PX = 3, 8, 18, (14, 14, 16), (236, 236, 230), (240, 214, 140), (150, 150, 146), 3000
# the sheet's own: the margin round the body's box as a share of the still, the bytes a sheet may weigh, and the parts' prefixes
MARGIN, MAX_BYTES, APART = 0.07, 3_000_000, ('nohead-', 'head-', 'flash-')
FLOORS = ['palest', 'darkest']


def stop(why):
    raise SystemExit('keys read: ' + why)


def at(p):
    return p if os.path.isabs(p) else os.path.join(ROOT, p)


def main(args):
    opt = {'out': None}
    for n, a in enumerate(args):
        if a.startswith('--'):
            opt[a[2:]] = args[n + 1] if n + 1 < len(args) and not args[n + 1].startswith('--') else True
    for need in ('play', 'main'):
        if not isinstance(opt.get(need), str):
            stop(f'--{need} is needed')
    folder = at(opt['play'])
    play = json.load(open(os.path.join(folder, 'PLAY.json')))
    part = play['part']
    out = opt['out'] if isinstance(opt['out'], str) else os.path.join('assets-src', part, 'proof')
    os.makedirs(at(out), exist_ok=True)
    sheet_of_part = json.load(open(at(os.path.join('assets-src', part, 'part.json'))))
    name_words = sheet_of_part.get('words') or part.replace('body-', '').replace('la1-', '').replace('-', ' ').title()
    font, small, head = ImageFont.load_default(size=15), ImageFont.load_default(size=13), ImageFont.load_default(size=21)
    windows = []
    for s in play['stills']:
        if s['window'] not in windows:
            windows.append(s['window'])
    record = {'what': 'Every key of a part as its painter draws it, a still a key (python3 assets-src/body-common/keys-read-proof.py).', 'main': opt['main'], 'part': part, 'seed': play['seed'], 'browser': play['browser'], 'drawing': play['drawing'], 'floorsOf': play['floors'], 'windows': {}, 'sheets': []}
    laid = {s['key'].split('/')[-1] for s in play['stills'] if s['key'] is not None}
    never = [f['name'] for f in sheet_of_part['frames'] if f['name'] not in laid]
    record['neverLaid'] = [n for n in never if not n.startswith(APART)]
    record['neverLaidOfThePartsApart'] = len(never) - len(record['neverLaid'])
    if isinstance(opt.get('windows'), str):
        asked = opt['windows'].split(',')
        for w in asked:
            if w not in windows:
                stop(f'--windows: the play holds no still of "{w}" ({", ".join(windows)})')
        record['windowsOfThePlayNotLaid'] = [w for w in windows if w not in asked]
        windows = asked
    for win in windows:
        mine = [s for s in play['stills'] if s['window'] == win]
        keys = []
        for s in mine:
            if s['key'] is not None and s['key'] not in [k['key'] for k in keys]:
                keys.append({'key': s['key'], 'clip': s['clip'], 'tick': s['tick']})
        box = None
        for k in keys:
            got = [s for s in mine if s['key'] == k['key'] and s['clip'] == k['clip'] and s['tick'] == k['tick'] and s['floor'] is None]
            if len(got) != 1:
                stop(f"{win}: {k['key']} has {len(got)} flat stills at its first moment")
            flat = Image.open(os.path.join(folder, os.path.basename(got[0]['file']))).convert('RGB')
            g = got[0]['ground']
            ground = Image.new('RGB', flat.size, ((g >> 16) & 255, (g >> 8) & 255, g & 255))
            b = ImageChops.difference(flat, ground).convert('L').point(lambda v: 255 if v > 6 else 0).getbbox()
            if b is None:
                stop(f"{win}: {k['key']}: its flat still is all ground")
            full = flat.size
            # a body that reaches the still's own side is cut by the still, not by the game: lay it again wider
            if b[0] <= 0 or b[1] <= 0 or b[2] >= full[0] or b[3] >= full[1]:
                stop(f"{win}: {k['key']} reaches the side of its still ({b} of {full}): the still cuts the body, lay the play again with a wider --cell")
            box = b if box is None else (min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3]))
        m = round(MARGIN * max(full))
        box = (max(0, box[0] - m), max(0, box[1] - m), min(full[0], box[2] + m), min(full[1], box[3] + m))
        cells = []
        for k in keys:
            cell = {}
            for f in FLOORS:
                got = [s for s in mine if s['key'] == k['key'] and s['clip'] == k['clip'] and s['tick'] == k['tick'] and s['floor'] == f]
                if len(got) != 1:
                    stop(f"{win}: {k['key']} has {len(got)} stills on the {f} floor at its first moment")
                path = os.path.join(folder, os.path.basename(got[0]['file']))
                whole = Image.open(path).convert('RGB')
                if whole.size != full:
                    stop(f"{win}: {k['key']}: its stills are not of one size")
                cell[f] = whole.crop(box)
                k[f + 'Sha256'] = hashlib.sha256(open(path, 'rb').read()).hexdigest()
                k['pxPerL'] = got[0]['pxPerL']
            cells.append(cell)
        for n, k in enumerate(keys):
            k['theStillOfTheKeyBefore'] = n > 0 and all(k[f + 'Sha256'] == keys[n - 1][f + 'Sha256'] for f in FLOORS)
        w1 = max(c[f].width for c in cells for f in FLOORS)
        h1 = max(c[f].height for c in cells for f in FLOORS)
        cw = 2 * w1 + w1 * BIG + 2 * GAP
        per = max(1, (ROW_PX + 3 * GAP) // (cw + 3 * GAP))
        rows = [keys[n:n + per] for n in range(0, len(keys), per)]
        ch = 20 + h1 * BIG + 18
        win_word = WINDOW_WORDS.get(win, win).split(',')[0].lower()

        def sheet_of(some, page, pages):
            im = Image.new('RGB', (per * cw + (per - 1) * 3 * GAP, len(some) * (ch + GAP)), PAPER)
            dr = ImageDraw.Draw(im)
            for r, row in enumerate(some):
                for c, k in enumerate(row):
                    x, y = c * (cw + 3 * GAP), r * (ch + GAP)
                    cell = cells[keys.index(k)]
                    dr.text((x, y), f"{k['key'].split('/')[-1]}  (its clip: {k['clip']}, tick {k['tick']})", font=font, fill=HEAD)
                    cx = x
                    for f in FLOORS:
                        im.paste(cell[f], (cx, y + 20 + h1 * BIG - cell[f].height))
                        cx += w1 + GAP
                    big = cell['palest'].resize((cell['palest'].width * BIG, cell['palest'].height * BIG), Image.NEAREST)
                    im.paste(big, (cx, y + 20 + h1 * BIG - big.height))
                    if k['theStillOfTheKeyBefore']:
                        dr.text((x, y + 20 + h1 * BIG + 2), 'PIXEL FOR PIXEL THE STILL OF THE KEY BEFORE IT', font=small, fill=HEAD)
            of = '' if pages == 1 else f' PAGE {page} OF {pages}.'
            legend = [
                f"THE {name_words.upper()}: EVERY KEY ONCE, AS THE GAME DRAWS IT, {win_word.upper()}.{of} Row O421 read at the game's size. Working pictures, not a finished look.",
                f"Each key, left to right: at 100 percent on land 1's painted floor as the game draws it, its palest place; the same on its darkest place; the palest three times enlarged ({BIG}00%, nearest pixel).",
                f"{WINDOW_WORDS.get(win, win)}, {keys[0]['pxPerL']:.2f} px a L, the window's own camera; the body alone, by its own painter, with its contact shadow. {len(keys)} keys, each at the first moment its clip lays it.",
                f"Each still cut to one box, {box[2] - box[0]}x{box[3] - box[1]} px of {full[0]}x{full[1]}. Main {opt['main']}, seed {play['seed']}; {play['browser']}, {play['drawing']}.",
                'The pictures are generated working pictures, NOT APPROVED. ' + STATUS,
            ]
            width = max(im.width, 1500) + 2 * PAD
            top = PAD + len(legend) * 22 + PAD
            sheet = Image.new('RGB', (width, top + im.height + PAD), PAPER)
            dr = ImageDraw.Draw(sheet)
            for n, line in enumerate(legend):
                if dr.textlength(line, font=head if n == 0 else font) > width - 2 * PAD:
                    stop(f"the legend's line {n + 1} is wider than the sheet")
                dr.text((PAD, PAD + n * 22), line, font=head if n == 0 else font, fill=HEAD if n == 0 else INK)
            sheet.paste(im, (PAD, top))
            return sheet

        for pages in range(1, len(rows) + 1):
            share = -(-len(rows) // pages)
            parts = [rows[n:n + share] for n in range(0, len(rows), share)]
            made = []
            for n, some in enumerate(parts):
                sheet = sheet_of(some, n + 1, len(parts))
                buf = io.BytesIO()
                sheet.save(buf, 'JPEG', quality=92)
                made.append((sheet, buf.getvalue()))
            if all(len(data) <= MAX_BYTES for _, data in made):
                break
        else:
            stop(f'{win}: one row of keys is over {MAX_BYTES:,} B')
        for n, (sheet, data) in enumerate(made):
            of = '' if len(made) == 1 else f', page {n + 1} of {len(made)}'
            name = f"Dusk Knight - Working - {name_words}, every key as the game draws it, {win_word}{of}, 100 and 300 percent (main {opt['main']}) - {sheet.width}x{sheet.height}.jpg"
            with open(os.path.join(at(out), name), 'wb') as f:
                f.write(data)
            print(f'WROTE {os.path.join(out, name)} ({len(data):,} B)')
            record['sheets'].append({'window': win, 'file': name, 'bytes': len(data), 'widthPx': sheet.width, 'heightPx': sheet.height, 'quality': 92})
        record['windows'][win] = {'keys': keys, 'stillPx': list(full), 'boxPx': list(box)}
    with open(os.path.join(at(out), 'keys-read.json'), 'w') as f:
        json.dump(record, f, indent=1)
        f.write('\n')
    for win, w in record['windows'].items():
        same = [k['key'].split('/')[-1] for k in w['keys'] if k['theStillOfTheKeyBefore']]
        print(f"  {win:13s} {len(w['keys'])} keys, box {w['boxPx']} of {w['stillPx']}; the still of the key before: {', '.join(same) or 'none'}")
    print(f"  never laid by the play: {', '.join(record['neverLaid']) or 'none'}; of the parts apart: {record['neverLaidOfThePartsApart']}")


if __name__ == '__main__':
    main(sys.argv[1:])
