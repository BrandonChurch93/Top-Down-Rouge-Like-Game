#!/usr/bin/env python3
"""ROW O1147: THE MOUNT'S FROST BREATH BEFORE AND AFTER THE THREE CURES THAT ARE CODE, ON ONE SHEET (the lead's fx195a
of Dec 13, 2026, 3:05 PM MT: a working look under the guard of fx20, the pictures untouched, no take).

It reads three sets of stills of the game's own page, made by src/world/effects/dev/still.mjs on ONE stored ride at
the same ticks (out/work/frost-o1147/<set>/level-wide-t<tick>-painted.png and FACTS-t720.json beside them):
  before    the tree before the cure;
  after     the tree with the cure (the keys cut anew by cut.py, laid over the copy of the pack by the page's scratch;
            the painter's two shares);
  without   the same ride with the look muted on the page (`--muteshapes mutation_frost`): what a breath is laid on.
and writes, ONLY under out/work/frost-o1147/sheet/ (a folder of the clone's ignored out/; nothing of the tree, nothing
removed): the sheet as JPEG of quality 92, parted at a row's end where it is over 3,000,000 B
(assets-src/fx-rings/sheet_file.py, parts_of), and cure.measures.json.

PROVED BEFORE THE SHEET IS WRITTEN (the lead's rule for a sheet that sets two states side by side): on every tick a
breath is listed, the still of `before` differs from that of `after`, and both differ from `without`; on the ticks
none is listed the three are the same picture. Where that does not hold the script stops and writes nothing.

MEASURED, a tick and a set, on the DRAWN stills (the change against `without` of the same tick, the greatest of the
three colours a pixel; a pixel is SEEN where it is over SEEN of 255):
  strength          the sum of the change, as a share of that set's strongest tick;
  beginsL           how far from the stated place (the rules' shape's point, the knight's ground point as drawn) the
                    seen pixels begin: their 5th hundredth, in L (the nearest single pixel is said beside it);
  reach             their farthest, as a share of the stated reach;
  inside            the share of the seen pixels inside the stated shape, taken ROOM px wider.
The stated shape is the rules': its place a tick from the still's own facts (FACTS-t720.json, `shapes`), its way and
half angle from the ride's scan (out/work/lines/rides/<ride>.scan.json), its reach the facts' sizeL.

Run from the repository's root: python3 -B assets-src/fx-frost/cure_sheet.py
"""
import hashlib, json, math, os, sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rings'))
from sheet_file import parts_of  # noqa: E402

WORK = os.path.join(ROOT, 'out', 'work', 'frost-o1147')
OUT = os.path.join(WORK, 'sheet')
RIDE = 'out/work/lines/rides/longbow-frost-la1-1-wide-seed-20261202-none-kept-until-14000'
SETS = ('before', 'after', 'without')
LOOK = 'mutation_frost'
# the two breaths of the ride that are shown: the rules' tick of each, and the ticks drawn
BREATHS = ({'ruled': 721, 'ticks': tuple(range(720, 729)), 'large': (721, 722, 724, 727), 'what': 'aimed down and to the left'},
           {'ruled': 1441, 'ticks': (1443,), 'large': (1443,), 'what': 'aimed level, to the right'})
SEEN = 12        # of 255: a change that counts as seen (as line_strip.py and cap_states.py count it)
ROOM = 3         # px: the stated shape is taken this much wider before a pixel is said to lie outside it
KNIGHT_L = 0.9   # L: the cut holds this much about the stated place each way, so the mount's picture is in it
PAD_L = 0.3      # L: and this much about the stated shape
TIMES = 2        # the large cells are drawn this many times the window's size, not smoothed
BG, INK, DIM = (18, 18, 20), (236, 236, 236), (170, 170, 170)
GAP = 10
STANDING = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.',
            'No sheet already made is made again for the line and nothing already sent is rewritten.')


def font(size):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def still(name, tick):
    return Image.open(os.path.join(WORK, name, f'level-wide-t{tick}-painted.png')).convert('RGB')


def facts(name):
    d = json.load(open(os.path.join(WORK, name, 'FACTS-t720.json')))
    return {s['tick']: s for s in d['stills'] if s['mode'] == 'painted'}, d


def change(a, b):
    return np.abs(np.asarray(a).astype(int) - np.asarray(b).astype(int)).max(axis=2)


def sector_mask(w, h, at, way, half, reach, room=0.0):
    ys, xs = np.mgrid[0:h, 0:w]
    dx, dy = xs + 0.5 - at[0], ys + 0.5 - at[1]
    r = np.hypot(dx, dy)
    off = np.abs((np.arctan2(dy, dx) - way + math.pi) % (2 * math.pi) - math.pi)
    # `room` px wider: by the reach, and by the angle that many px make at each distance
    return (r <= reach + room) & ((off <= half + np.arctan2(room, np.maximum(r, 1e-9))) | (r <= room)), r


def main():
    scan = json.load(open(os.path.join(ROOT, RIDE + '.scan.json')))
    ruled = {}
    for line in scan['lines']:
        for s in line['shapes']:
            if s['kind'] == 'sector' and s['from'] == line['tick']:
                ruled[line['tick']] = s
    by_set = {name: facts(name) for name in SETS}
    heads = {name: by_set[name][1] for name in SETS}
    assert heads['without'].get('stills') and LOOK in json.dumps(by_set['without'][0][720].get('mutedShapes', by_set['without'][1])), 'the set `without` does not name the muted look'
    measures = {'madeBy': 'assets-src/fx-frost/cure_sheet.py; never typed by hand', 'ride': RIDE + '.json', 'sets': {},
                'how': {'seen': SEEN, 'roomPx': ROOM, 'knightL': KNIGHT_L, 'padL': PAD_L, 'times': TIMES}, 'breaths': [], 'theStillsDiffer': []}
    for name in SETS:
        measures['sets'][name] = {str(t): hashlib.md5(open(os.path.join(WORK, name, f'level-wide-t{t}-painted.png'), 'rb').read()).hexdigest() for b in BREATHS for t in b['ticks']}
    rows, ends = [], []
    f_small, f_text, f_head = font(15), font(20), font(30)
    for b in BREATHS:
        shape = ruled[b['ruled']]
        way, half = shape['dir'], shape['halfAngle']
        ticks = b['ticks']
        stills = {name: {t: still(name, t) for t in ticks} for name in SETS}
        w, h = stills['before'][ticks[0]].size
        # the stated place a tick, as the still's own facts name it; where no breath is listed, the place of the nearest tick that lists one
        places, px_per_l, reach_l = {}, None, None
        for t in ticks:
            f = by_set['before'][0][t]
            px_per_l = f['pxPerL']
            listed = [s for s in f.get('shapes', []) if s.get('look') == LOOK]
            if listed:
                places[t] = (listed[0]['px'], listed[0]['py'])
                reach_l = listed[0]['sizeL']
        assert places and reach_l, (b['ruled'], 'no tick of the strip lists the breath')
        for t in ticks:
            if t not in places:
                places[t] = places[min(places, key=lambda k: abs(k - t))]
        reach = reach_l * px_per_l
        # PROVED: the stills differ where a breath is listed, and are one picture where none is
        per_tick = {}
        for t in ticks:
            listed = t in {k for k in places if any(s.get('look') == LOOK for s in by_set['before'][0][k].get('shapes', []))}
            d = {pair: int((change(stills[pair[0]][t], stills[pair[1]][t]) > 0).sum()) for pair in (('before', 'after'), ('before', 'without'), ('after', 'without'))}
            measures['theStillsDiffer'].append({'tick': t, 'listed': listed, **{f'{a} against {c}, px that differ': n for (a, c), n in d.items()}})
            if listed:
                assert all(n > 0 for n in d.values()), (t, d, 'a breath is listed and two of the three stills are one picture: no sheet')
            else:
                assert all(n == 0 for n in d.values()), (t, d, 'no breath is listed and the three stills are not one picture: no sheet')
            per_tick[t] = listed
        # MEASURED on the drawn stills
        said = {'ruledTick': b['ruled'], 'what': b['what'], 'wayDeg': round(math.degrees(way), 2), 'halfAngleDeg': round(math.degrees(half), 2), 'reachL': reach_l, 'pxPerL': px_per_l, 'ticks': []}
        sums = {name: {} for name in ('before', 'after')}
        for t in ticks:
            entry = {'tick': t, 'listed': per_tick[t]}
            mask, r = sector_mask(w, h, places[t], way, half, reach, ROOM)
            for name in ('before', 'after'):
                c = change(stills[name][t], stills['without'][t])
                seen = c > SEEN
                sums[name][t] = int(c[seen].sum())
                e = {'pxSeen': int(seen.sum()), 'sumOfChange': sums[name][t]}
                if seen.any():
                    e.update({'beginsL': round(float(np.percentile(r[seen], 5)) / px_per_l, 3), 'nearestSeenPxL': round(float(r[seen].min()) / px_per_l, 3),
                              'reachShare': round(float(r[seen].max()) / reach, 3), 'insideShare': round(float((seen & mask).sum()) / float(seen.sum()), 4)})
                entry[name] = e
            said['ticks'].append(entry)
        for name in ('before', 'after'):
            most = max(sums[name].values())
            for entry in said['ticks']:
                entry[name]['strength'] = round(sums[name][entry['tick']] / most, 3) if most else 0.0
        measures['breaths'].append(said)
        # the cut: the box about the stated shape and the knight, over every tick of the strip (one cut a strip, so nothing jumps but what is drawn)
        xs, ys = [], []
        for t in ticks:
            px, py = places[t]
            for a in np.linspace(way - half, way + half, 9):
                xs.append(px + reach * math.cos(a))
                ys.append(py + reach * math.sin(a))
            xs += [px - KNIGHT_L * px_per_l, px + KNIGHT_L * px_per_l]
            ys += [py - KNIGHT_L * px_per_l, py + KNIGHT_L * px_per_l]
        pad = PAD_L * px_per_l
        box = (max(0, math.floor(min(xs) - pad)), max(0, math.floor(min(ys) - pad)), min(w, math.ceil(max(xs) + pad)), min(h, math.ceil(max(ys) + pad)))
        said['cutPx'] = list(box)
        cw, ch = box[2] - box[0], box[3] - box[1]
        figures = {e['tick']: e for e in said['ticks']}

        def label(t, name):
            e = figures[t].get(name)
            if not e or not e.get('pxSeen'):
                return f'tick {t}: nothing seen' if name != 'without' else f'tick {t}'
            return f"tick {t}: {round(100 * e['strength'])} of 100, begins {e['beginsL']} L, reach {e['reachShare']}, inside {e['insideShare']}"

        # the strip at the game's own size: a row a set
        for name in SETS:
            band = Image.new('RGB', (GAP + len(ticks) * (cw + GAP), ch + 24 + GAP), BG)
            d = ImageDraw.Draw(band)
            for i, t in enumerate(ticks):
                x = GAP + i * (cw + GAP)
                e = figures[t].get(name)
                short = f'tick {t}' if name == 'without' else f"tick {t}: {round(100 * e['strength'])} of 100" if e and e.get('pxSeen') else f'tick {t}: nothing seen'
                d.text((x, 2), short, fill=INK if name != 'without' else DIM, font=f_small)
                band.paste(stills[name][t].crop(box), (x, 24))
            what = {'before': 'BEFORE', 'after': 'AFTER', 'without': 'WITHOUT THE LOOK (muted on the page)'}[name]
            rows.append((f'{what}: the breath of tick {b["ruled"]}, {b["what"]}; the window\'s own size, nothing smoothed', band))
        # the large cells: before over after
        for name in ('before', 'after'):
            band = Image.new('RGB', (GAP + len(b['large']) * (cw * TIMES + GAP), ch * TIMES + 26 + GAP), BG)
            d = ImageDraw.Draw(band)
            for i, t in enumerate(b['large']):
                x = GAP + i * (cw * TIMES + GAP)
                d.text((x, 2), label(t, name), fill=INK, font=f_text)
                band.paste(stills[name][t].crop(box).resize((cw * TIMES, ch * TIMES), Image.NEAREST), (x, 26))
            rows.append((f'{"BEFORE" if name == "before" else "AFTER"}, {TIMES} times the window\'s size, not smoothed: the breath of tick {b["ruled"]}', band))
    # the page
    width = max(band.width for _, band in rows)
    head = ['Dusk Knight: the mount\'s frost breath, stage 1, BEFORE and AFTER the three cures that are code (row O1147). A WORKING LOOK; nothing is called finished.',
            'Stills of the game\'s own page on one stored ride, Borderland Keep level 1, the computer (1920x1080), seed 20261202. The pictures of take 2 are untouched; no take.',
            'A cell\'s words, MEASURED on the drawn stills against the same tick without the look: strength of 100 of that row\'s strongest tick; where the seen paint begins, in L from the rules\' point;',
            'its farthest reach as a share of the rules\' reach; the share of it inside the rules\' shape. The small strips say the strength alone.',
            'BEFORE is the tree d7032ec1ca6990d2ec0db3b041157e5b3bacc5ff. AFTER is the tree 115880d8560321c8aa24c078937a016c2c6994a2 WITH its twelve keys, cut anew,',
            'laid over a copy of the pack by the page\'s scratch: they are in NO PACK OF THE GAME. The game as that tree stands draws the OLD keys at the NEW pace',
            'until the sheets\' builder makes the pack. WITHOUT is the tree of BEFORE with the look muted on the page.'] + list(STANDING)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    width = max(width, max(int(probe.textlength(line, font=f_text)) for line in head) + 2 * GAP)
    height = GAP + 40 + len(head) * 26 + GAP + sum(34 + band.height for _, band in rows) + GAP
    page = Image.new('RGB', (width, height), BG)
    d = ImageDraw.Draw(page)
    y = GAP
    d.text((GAP, y), head[0], fill=INK, font=f_head if probe.textlength(head[0], font=f_head) < width - 2 * GAP else f_text)
    y += 40
    for line in head[1:]:
        d.text((GAP, y), line, fill=DIM, font=f_text)
        y += 26
    y += GAP
    ends.append(y)
    for words, band in rows:
        d.text((GAP, y + 4), words, fill=INK, font=f_text)
        y += 34
        page.paste(band, (0, y))
        y += band.height
        ends.append(y)
    os.makedirs(OUT, exist_ok=True)
    made = parts_of(page, ends)
    stem = 'Dusk Knight - The mounts frost breath stage 1 before and after the three cures that are code beside the same ticks without the look Borderland Keep level 1 the computer a working look'
    names = []
    for i, (data, pw, ph) in enumerate(made):
        name = f'{stem}{f" part {i + 1} of {len(made)}" if len(made) > 1 else ""} - {pw}x{ph}.jpg'
        with open(os.path.join(OUT, name), 'wb') as f:
            f.write(data)
        names.append({'file': name, 'bytes': len(data), 'px': [pw, ph], 'md5': hashlib.md5(data).hexdigest()})
    measures['sheet'] = names
    with open(os.path.join(OUT, 'cure.measures.json'), 'w') as f:
        json.dump(measures, f, indent=1)
        f.write('\n')
    for n in names:
        print(json.dumps(n))
    for b in measures['breaths']:
        for e in b['ticks']:
            print(b['ruledTick'], json.dumps(e))
    print('THE STILLS DIFFER where a breath is listed and are one picture where none is:', json.dumps(measures['theStillsDiffer']))


if __name__ == '__main__':
    main()
