#!/usr/bin/env python3
"""
THE REGULAR BODIES' LEAN BY THE WAY THEY GO: one sheet a window of what a player sees.

A regular body that walks leaned by its walk's share of the plan's limit to the side it faced, whatever way it
went. It now leans by the share of its way that goes down the screen (src/world/bodies/clip.ts, walkLeanShare;
the rule is the big bodies', src/world/bodies/big/way.ts, row O2633 of work/OWED.md).

The stills are made by the bodies' dev page, the game's own painter, a still a way:
  node src/world/bodies/dev/still.mjs --seed 20261202 --play <floors> --part <part> --clips walk --every 999 [--way down|level|up]
each run's play-*.png and PLAY.json moved into <plays>/<none|down|level|up>/<part>/.

  python3 assets-src/body-common/lean-way-proof.py --plays <plays> --main <sha8> [--windows wide] [--out assets-src/body-common/proof]

THE SHEET PROVES ITS STILLS: for every part the still of the way `down` is pixel for pixel the still that says no
way (the lean as it was), the still of `level` differs from it, the still of `up` differs from both; else it stops.
Types no number of the game: the px a L and the ticks are read from PLAY.json.
"""
import hashlib, io, json, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
WINDOW_WORDS = {'wide': 'COMPUTER, 1920x1080', 'ipad': 'iPad, 2048x1536', 'phoneUpright': 'UPRIGHT PHONE, 1179x2556', 'phoneSideways': 'sideways phone, 2556x1179'}
# the sheet's own: the enlargement, the gaps, the paper and the inks, the margin round the body's box as a share of the still, the bytes a sheet may weigh
BIG, GAP, PAD, PAPER, INK, HEAD, MARGIN, MAX_BYTES = 3, 8, 18, (14, 14, 16), (236, 236, 230), (240, 214, 140), 0.07, 3_000_000
WAYS = [('none', 'BEFORE: on every way (the item says no way)'), ('down', 'NOW, going straight DOWN the screen'), ('level', 'NOW, going LEVEL'), ('up', 'NOW, going straight UP the screen')]
FLOORS = ['palest', 'darkest']


def stop(why):
    raise SystemExit('lean by the way: ' + why)


def at(p):
    return p if os.path.isabs(p) else os.path.join(ROOT, p)


def differing(a, b):
    """How many px of two stills of one size differ at all."""
    if a.size != b.size:
        stop('two stills of one part are not of one size')
    return ImageChops.difference(a, b).convert('L').point(lambda v: 255 if v > 0 else 0).histogram()[255]


def main(args):
    opt = {'out': os.path.join('assets-src', 'body-common', 'proof')}
    for n, a in enumerate(args):
        if a.startswith('--'):
            opt[a[2:]] = args[n + 1] if n + 1 < len(args) and not args[n + 1].startswith('--') else True
    for need in ('plays', 'main'):
        if not isinstance(opt.get(need), str):
            stop(f'--{need} is needed')
    plays = at(opt['plays'])
    parts = sorted(os.listdir(os.path.join(plays, 'none')), key=lambda p: (p.endswith('-elite'), p))
    font, small, head = ImageFont.load_default(size=15), ImageFont.load_default(size=13), ImageFont.load_default(size=21)
    book = {}
    for way, _ in WAYS:
        for part in parts:
            folder = os.path.join(plays, way, part)
            play = json.load(open(os.path.join(folder, 'PLAY.json')))
            if play['part'] != part or (play.get('way') or 'none') != way:
                stop(f"{folder}: its PLAY.json is of {play['part']}, way {play.get('way')}")
            book[(way, part)] = (folder, play)
    first = book[('none', parts[0])][1]
    windows = []
    for s in first['stills']:
        if s['window'] not in windows:
            windows.append(s['window'])
    if isinstance(opt.get('windows'), str):
        windows = opt['windows'].split(',')
    os.makedirs(at(opt['out']), exist_ok=True)
    record = {'what': "The regular bodies' lean by the way they go, a still a way (python3 assets-src/body-common/lean-way-proof.py).", 'main': opt['main'], 'seed': first['seed'], 'browser': first['browser'], 'drawing': first['drawing'], 'windows': {}, 'sheets': []}
    for win in windows:
        rows, said = [], []
        for part in parts:
            words = json.load(open(at(os.path.join('assets-src', part, 'part.json')))).get('words') or part.replace('body-', '').replace('la1-', '').replace('-', ' ').title()
            got, box, full = {}, None, None
            for way, _ in WAYS:
                folder, play = book[(way, part)]
                mine = [s for s in play['stills'] if s['window'] == win and s['clip'] == 'walk']
                if not mine:
                    stop(f'{part}, {way}: no still of the walk in {win}')
                tick = min(s['tick'] for s in mine)
                cell = {'tick': tick, 'pxPerL': mine[0]['pxPerL']}
                for ground in [None] + FLOORS:
                    one = [s for s in mine if s['tick'] == tick and s['floor'] == ground]
                    if len(one) != 1:
                        stop(f'{part}, {way}, {win}: {len(one)} stills of the walk at tick {tick} on {ground}')
                    path = os.path.join(folder, os.path.basename(one[0]['file']))
                    cell[ground or 'flat'] = Image.open(path).convert('RGB')
                    cell[(ground or 'flat') + 'Sha256'] = hashlib.sha256(open(path, 'rb').read()).hexdigest()
                    cell['key'] = one[0]['key']
                    if ground is None:
                        g = one[0]['ground']
                        back = Image.new('RGB', cell['flat'].size, ((g >> 16) & 255, (g >> 8) & 255, g & 255))
                        b = ImageChops.difference(cell['flat'], back).convert('L').point(lambda v: 255 if v > 6 else 0).getbbox()
                        if b is None:
                            stop(f'{part}, {way}, {win}: its flat still is all ground')
                        full = cell['flat'].size
                        if b[0] <= 0 or b[1] <= 0 or b[2] >= full[0] or b[3] >= full[1]:
                            stop(f'{part}, {way}, {win}: the body reaches the side of its still')
                        box = b if box is None else (min(box[0], b[0]), min(box[1], b[1]), max(box[2], b[2]), max(box[3], b[3]))
                got[way] = cell
            # THE PROOF: the stills of the ways differ as the rule says, on the flat ground and on each floor
            diffs = {}
            for ground in ['flat'] + FLOORS:
                d = {'downFromNone': differing(got['down'][ground], got['none'][ground]), 'levelFromNone': differing(got['level'][ground], got['none'][ground]), 'upFromNone': differing(got['up'][ground], got['none'][ground]), 'upFromLevel': differing(got['up'][ground], got['level'][ground])}
                if d['downFromNone'] != 0:
                    stop(f"{part}, {win}, {ground}: going down differs from the lean as it was in {d['downFromNone']} px")
                for k in ('levelFromNone', 'upFromNone', 'upFromLevel'):
                    if d[k] == 0:
                        stop(f'{part}, {win}, {ground}: {k} is 0 px: two ways are drawn the same')
                diffs[ground] = d
            if len({got[w]['key'] for w, _ in WAYS}) != 1 or len({got[w]['tick'] for w, _ in WAYS}) != 1:
                stop(f'{part}, {win}: the ways are not stilled in one key at one tick')
            m = round(MARGIN * max(full))
            box = (max(0, box[0] - m), max(0, box[1] - m), min(full[0], box[2] + m), min(full[1], box[3] + m))
            rows.append({'part': part, 'words': words, 'cells': got, 'box': box, 'diffs': diffs})
            said.append({'part': part, 'key': got['none']['key'], 'tick': got['none']['tick'], 'pxPerL': got['none']['pxPerL'], 'stillPx': list(full), 'boxPx': list(box), 'differingPx': diffs, 'sha256': {w: {g: got[w][g + 'Sha256'] for g in ['flat'] + FLOORS} for w, _ in WAYS}})
        w1 = max(r['box'][2] - r['box'][0] for r in rows)
        cw = 2 * w1 + w1 * BIG + 2 * GAP
        heights = [r['box'][3] - r['box'][1] for r in rows]
        body_w = len(WAYS) * cw + (len(WAYS) - 1) * 3 * GAP
        body_h = sum(40 + h * BIG + 20 + GAP for h in heights)
        im = Image.new('RGB', (body_w, body_h), PAPER)
        dr = ImageDraw.Draw(im)
        y = 0
        for r, h in zip(rows, heights):
            dr.text((0, y), f"{r['words']}: {r['cells']['none']['key'].split('/')[-1]}, the first tick of its walk", font=font, fill=HEAD)
            for c, (way, word) in enumerate(WAYS):
                x = c * (cw + 3 * GAP)
                dr.text((x, y + 20), word, font=small, fill=INK)
                cx = x
                for f in FLOORS:
                    im.paste(r['cells'][way][f].crop(r['box']), (cx, y + 40 + h * BIG - h))
                    cx += w1 + GAP
                big = r['cells'][way]['palest'].crop(r['box'])
                im.paste(big.resize((big.width * BIG, big.height * BIG), Image.NEAREST), (cx, y + 40))
                d = r['diffs']['palest']
                under = {'none': 'the lean as it was', 'down': 'PIXEL FOR PIXEL the still before', 'level': f"differs from before in {d['levelFromNone']:,} px", 'up': f"differs from before in {d['upFromNone']:,} px, from level in {d['upFromLevel']:,} px"}[way]
                dr.text((x, y + 40 + h * BIG + 2), under, font=small, fill=HEAD)
            y += 40 + h * BIG + 20 + GAP
        win_word = WINDOW_WORDS.get(win, win).split(',')[0].lower()
        legend = [
            f"THE REGULAR BODIES' LEAN BY THE WAY THEY GO, {win_word.upper()}. A working look, not a finished one.",
            'BEFORE: a walking body leaned to the side it faced on every way, so going up the screen it held its head down it. NOW: it leans by the share of its way that goes down the screen;',
            'going level it stands as painted (the mirror alone tells the side), going up it leans back. Shown: the three ends of the rule; between them the lean goes by the sine of the way. Never more lean than before.',
            f"Each cell, left to right: at 100 percent on land 1's painted floor as the game draws it, its palest place; the same on its darkest place; the palest three times enlarged ({BIG}00%, nearest pixel).",
            f"{WINDOW_WORDS.get(win, win)}, {rows[0]['cells']['none']['pxPerL']:.2f} px a L, the window's own camera; each body alone, facing right, by its own painter, with its contact shadow. Main {opt['main']}, seed {first['seed']}; {first['browser']}, {first['drawing']}.",
            'The differing px are counted by the script on the whole still, palest floor; it stops where two ways that must differ are drawn the same. The pictures are generated working pictures, NOT APPROVED.',
            STATUS,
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
        buf = io.BytesIO()
        sheet.save(buf, 'JPEG', quality=92)
        data = buf.getvalue()
        if len(data) > MAX_BYTES:
            stop(f'{win}: the sheet is {len(data):,} B, over {MAX_BYTES:,} B')
        name = f"Dusk Knight - Working - Regular bodies' lean by the way they go, {win_word}, 100 and 300 percent (main {opt['main']}) - {sheet.width}x{sheet.height}.jpg"
        with open(os.path.join(at(opt['out']), name), 'wb') as f:
            f.write(data)
        print(f"WROTE {os.path.join(opt['out'], name)} ({len(data):,} B)")
        record['sheets'].append({'window': win, 'file': name, 'bytes': len(data), 'widthPx': sheet.width, 'heightPx': sheet.height, 'quality': 92})
        record['windows'][win] = said
        for s in said:
            d = s['differingPx']['palest']
            print(f"  {win:13s} {s['part']:34s} {s['key'].split('/')[-1]:8s} down 0, level {d['levelFromNone']}, up {d['upFromNone']}, up from level {d['upFromLevel']} px")
    with open(os.path.join(at(opt['out']), 'lean-way.json'), 'w') as f:
        json.dump(record, f, indent=1)
        f.write('\n')


if __name__ == '__main__':
    main(sys.argv[1:])
