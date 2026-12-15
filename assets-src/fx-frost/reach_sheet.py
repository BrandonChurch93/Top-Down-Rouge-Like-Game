#!/usr/bin/env python3
"""ROW O1147, THE SECOND HEAD: THE MOUNT'S FROST BREATH AT A GROWN REACH, BEFORE AND AFTER THE CURE THAT IS CODE, ON ONE SHEET
(the lead's fx196a (3) of Dec 13, 2026, 4:39 PM MT: a working look under fx195a and the guard of fx20, the pictures untouched,
no take).

It reads three sets of stills of the game's own page, made by src/world/effects/dev/still.mjs on ONE ride at the same ticks
(out/work/frost-o1147b/<set>/level-wide-t<tick>-painted.png and FACTS-t720.json beside them):
  before    the tree before the cure (the painter sizes the keys from the cone's point by the reach);
  after     the tree with the cure (along the cone the keys are stretched from the rider's round);
  without   the tree of `before` with the look muted on the page (`--muteshapes mutation_frost`): what a breath is laid on.
`before` and `after` lay the SAME twelve keys, those of the first head, over a copy of the pack by the page's scratch
(keys_scratch.mjs): they are in no pack of the game.
It writes, ONLY under out/work/frost-o1147b/sheet-rev2/ (a folder of the clone's ignored out/; nothing of the tree, nothing removed;
rev 1 wrote out/work/frost-o1147b/sheet/, where the large cells' words ran over the next cell's: those pages stand there, not sent on):
a page a breath as JPEG of quality 92 (assets-src/fx-rings/sheet_file.py), EACH WITH THE WHOLE HEAD ON ITS FACE, and
reach.measures.json. A page over 3,000,000 B is not parted: the script stops and writes nothing.

PROVED BEFORE THE SHEET IS WRITTEN (the lead's rule for a sheet that sets two states side by side): on every tick a breath
is listed, the still of `before` differs from that of `after`, and both differ from `without`; on the tick none is listed the
three are the same picture. Where that does not hold the script stops and writes nothing.

MEASURED, a tick and a set, on the DRAWN stills (the change against `without` of the same tick, the greatest of the three
colours a pixel; a pixel is SEEN where it is over SEEN of 255):
  beginsOnTheMiddleL  how far from the stated place (the rules' shape's point, the knight's ground point as drawn) the seen
                      pixels begin within MIDDLE degrees of the rules' way, in L: the nearest;
  beginsL             the same over the whole cone: the 5th hundredth of the seen pixels' distance (the nearest single pixel
                      is said beside it);
  reach               their farthest, as a share of the stated reach;
  inside              the share of the seen pixels inside the stated shape, taken ROOM px wider.
The stated shape is the rules': its place a tick from the still's own facts (FACTS-t720.json, `shapes`), its way and half
angle from the ride's scan (out/work/lines/rides/<ride>.scan.json), its reach the facts' sizeL. The rider's round is read by
its name from src/data/settings.json (rider_body_radius_L); the stage's own length from mutation_frost_frost_breath.

Run from the repository's root: python3 -B assets-src/fx-frost/reach_sheet.py <the full sha of the cure's commit>
(the trees are STATED by the one who runs it: the script reads no git; the sha is written on the pages and in the measures).
"""
import hashlib, json, math, os, sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rings'))
from sheet_file import MOST, parts_of  # noqa: E402

WORK = os.path.join(ROOT, 'out', 'work', 'frost-o1147b')
OUT = os.path.join(WORK, 'sheet-rev2')
WINDOW = (1920, 1080)   # the computer's window, one of the four the brief names; held against every still the sheet opens
RIDE = 'out/work/lines/rides/longbow-frost-la1-1-wide-seed-20261202-none-kept-until-14000'
SETS = ('before', 'after', 'without')
LOOK = 'mutation_frost'
BEFORE_TREE = '3176ead3ea90adee61eb67de04b4ce0555e22757'   # the failing test's commit: the paint of 00d2056e519083db13e63ebd0e0eb57a3f9fc039
# the two breaths of the ride that are shown: the rules' tick of each, and the ticks drawn
BREATHS = ({'ruled': 721, 'ticks': (720, 722, 724, 726), 'large': (722, 724, 726), 'what': 'aimed down and to the left'},
           {'ruled': 1441, 'ticks': (1443,), 'large': (1443,), 'what': 'aimed level, to the right'})
SEEN = 12        # of 255: a change that counts as seen (as cure_sheet.py counts it)
ROOM = 3         # px: the stated shape is taken this much wider before a pixel is said to lie outside it
MIDDLE = 4.0     # degrees: the cone's middle, about the rules' way (as the read of the first head's sheet took it)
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


def wrapped(words, fnt, width):
    """The words broken at their spaces into lines no broader than `width` px in the font."""
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    lines, line = [], ''
    for word in words.split(' '):
        trial = (line + ' ' + word).strip()
        if line and probe.textlength(trial, font=fnt) > width:
            lines.append(line)
            line = word
        else:
            line = trial
    return lines + [line]


def still(name, tick):
    return Image.open(os.path.join(WORK, name, f'level-wide-t{tick}-painted.png')).convert('RGB')


def facts(name):
    d = json.load(open(os.path.join(WORK, name, 'FACTS-t720.json')))
    return {s['tick']: s for s in d['stills'] if s['mode'] == 'painted'}, d


def setting(name):
    return json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))[name]


def change(a, b):
    return np.abs(np.asarray(a).astype(int) - np.asarray(b).astype(int)).max(axis=2)


def sector_mask(w, h, at, way, half, reach, room=0.0):
    ys, xs = np.mgrid[0:h, 0:w]
    dx, dy = xs + 0.5 - at[0], ys + 0.5 - at[1]
    r = np.hypot(dx, dy)
    off = np.abs((np.arctan2(dy, dx) - way + math.pi) % (2 * math.pi) - math.pi)
    # `room` px wider: by the reach, and by the angle that many px make at each distance
    return (r <= reach + room) & ((off <= half + np.arctan2(room, np.maximum(r, 1e-9))) | (r <= room)), r, off


def main():
    after_tree = sys.argv[1] if len(sys.argv) > 1 else ''
    assert len(after_tree) == 40 and all(c in '0123456789abcdef' for c in after_tree), 'the full sha of the cure\'s commit is wanted as the one word'
    scan = json.load(open(os.path.join(ROOT, RIDE + '.scan.json')))
    ruled = {}
    for line in scan['lines']:
        for s in line['shapes']:
            if s['kind'] == 'sector' and s['from'] == line['tick']:
                ruled[line['tick']] = s
    round_l = setting('rider_body_radius_L')['value']
    own_l = setting('mutation_frost_frost_breath')['value'][1]
    by_set = {name: facts(name) for name in SETS}
    for name in SETS:   # the facts of `without` alone say the look muted, on each tick shown (rev 2: rev 1's read could hold where nothing was muted)
        for b in BREATHS:
            for t in b['ticks']:
                muted = by_set[name][0][t].get('mutedShapes', {}).get('looks', [])
                assert (LOOK in muted) == (name == 'without'), (name, t, muted, 'the facts do not say the look muted in `without` alone: no sheet')
    measures = {'madeBy': 'assets-src/fx-frost/reach_sheet.py; never typed by hand', 'ride': RIDE + '.json', 'sets': {},
                'how': {'seen': SEEN, 'roomPx': ROOM, 'middleDeg': MIDDLE, 'knightL': KNIGHT_L, 'padL': PAD_L, 'times': TIMES},
                'trees, STATED by the one who ran it': {'before and without': BEFORE_TREE, 'after': after_tree}, 'riderBodyRadiusL': round_l, 'theStagesOwnLengthL': own_l, 'breaths': [], 'theStillsDiffer': []}
    for name in SETS:
        measures['sets'][name] = {str(t): hashlib.md5(open(os.path.join(WORK, name, f'level-wide-t{t}-painted.png'), 'rb').read()).hexdigest() for b in BREATHS for t in b['ticks']}
    pages = []
    f_small, f_text, f_head = font(15), font(20), font(30)
    for b in BREATHS:
        rows = []
        shape = ruled[b['ruled']]
        way, half = shape['dir'], shape['halfAngle']
        ticks = b['ticks']
        stills = {name: {t: still(name, t) for t in ticks} for name in SETS}
        w, h = stills['before'][ticks[0]].size
        assert all(im.size == WINDOW for row in stills.values() for im in row.values()), (b['ruled'], 'a still is not of the window the head names: no sheet')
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
        listed_ticks = set(places)
        for t in ticks:
            if t not in places:
                places[t] = places[min(places, key=lambda k: abs(k - t))]
        reach = reach_l * px_per_l
        # PROVED: the stills differ where a breath is listed, and are one picture where none is
        for t in ticks:
            listed = t in listed_ticks
            d = {pair: int((change(stills[pair[0]][t], stills[pair[1]][t]) > 0).sum()) for pair in (('before', 'after'), ('before', 'without'), ('after', 'without'))}
            measures['theStillsDiffer'].append({'tick': t, 'listed': listed, **{f'{a} against {c}, px that differ': n for (a, c), n in d.items()}})
            if listed:
                assert all(n > 0 for n in d.values()), (t, d, 'a breath is listed and two of the three stills are one picture: no sheet')
            else:
                assert all(n == 0 for n in d.values()), (t, d, 'no breath is listed and the three stills are not one picture: no sheet')
        # MEASURED on the drawn stills
        said = {'ruledTick': b['ruled'], 'what': b['what'], 'wayDeg': round(math.degrees(way), 2), 'halfAngleDeg': round(math.degrees(half), 2), 'reachL': reach_l,
                'reachAsAShareOfTheStagesOwn': round(reach_l / own_l, 4), 'pxPerL': px_per_l, 'ticks': []}
        for t in ticks:
            entry = {'tick': t, 'listed': t in listed_ticks}
            mask, r, off = sector_mask(w, h, places[t], way, half, reach, ROOM)
            middle = (off <= math.radians(MIDDLE)) & (r <= reach)
            for name in ('before', 'after'):
                seen = change(stills[name][t], stills['without'][t]) > SEEN
                e = {'pxSeen': int(seen.sum())}
                if seen.any():
                    on = seen & middle
                    e.update({'beginsOnTheMiddleL': round(float(r[on].min()) / px_per_l, 3) if on.any() else None,
                              'beginsL': round(float(np.percentile(r[seen], 5)) / px_per_l, 3), 'nearestSeenPxL': round(float(r[seen].min()) / px_per_l, 3),
                              'reachShare': round(float(r[seen].max()) / reach, 3), 'insideShare': round(float((seen & mask).sum()) / float(seen.sum()), 4)})
                entry[name] = e
            said['ticks'].append(entry)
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

        def label(t, name, long):
            e = figures[t].get(name)
            if name == 'without':
                return f'tick {t}'
            if not e or not e.get('pxSeen'):
                return f'tick {t}: nothing seen'
            if not long:
                return f"tick {t}: begins {e['beginsOnTheMiddleL']} L"
            return f"tick {t}: on the middle the paint begins {e['beginsOnTheMiddleL']} L from the point (the round {round_l} L); reach {e['reachShare']}, inside {e['insideShare']}"

        # the strip at the game's own size: a row a set
        for name in SETS:
            band = Image.new('RGB', (GAP + len(ticks) * (cw + GAP), ch + 24 + GAP), BG)
            d = ImageDraw.Draw(band)
            for i, t in enumerate(ticks):
                x = GAP + i * (cw + GAP)
                d.text((x, 2), label(t, name, False), fill=INK if name != 'without' else DIM, font=f_small)
                band.paste(stills[name][t].crop(box), (x, 24))
            what = {'before': 'BEFORE', 'after': 'AFTER', 'without': 'WITHOUT THE LOOK (muted on the page)'}[name]
            rows.append((f'{what}: the breath of tick {b["ruled"]}, {b["what"]}; the window\'s own size, nothing smoothed', band))
        # the large cells: before over after
        for name in ('before', 'after'):
            # a cell's words are broken into lines no broader than the cell (rev 2: in rev 1 they ran over the next cell's)
            texts = {t: wrapped(label(t, name, True), f_small, cw * TIMES) for t in b['large']}
            top = 4 + 18 * max(len(lines) for lines in texts.values())
            band = Image.new('RGB', (GAP + len(b['large']) * (cw * TIMES + GAP), ch * TIMES + top + GAP), BG)
            d = ImageDraw.Draw(band)
            for i, t in enumerate(b['large']):
                x = GAP + i * (cw * TIMES + GAP)
                for j, words in enumerate(texts[t]):
                    assert d.textlength(words, font=f_small) <= cw * TIMES, (t, words, 'a line of a cell\'s words is broader than the cell: no sheet')
                    d.text((x, 2 + 18 * j), words, fill=INK, font=f_small)
                band.paste(stills[name][t].crop(box).resize((cw * TIMES, ch * TIMES), Image.NEAREST), (x, top))
            rows.append((f'{"BEFORE" if name == "before" else "AFTER"}, {TIMES} times the window\'s size, not smoothed: the breath of tick {b["ruled"]}', band))
        pages.append((b, said, rows))
    # the pages: one a breath, the whole head on each
    made = []
    for i, (b, said, rows) in enumerate(pages):
        head = [f'Dusk Knight: the mount\'s frost breath, stage 1, AT A GROWN REACH, before and after the cure that is code (row O1147, the second head). Page {i + 1} of {len(pages)}. A WORKING LOOK; nothing is called finished.',
                'Stills of the game\'s own page on one ride (not a stored one), Borderland Keep level 1, the computer (1920x1080), seed 20261202. The pictures of take 2 are untouched; no take.',
                f'On this ride the rules\' reach of the breath is {said["reachL"]} L where the stage\'s own is {own_l} L: {said["reachAsAShareOfTheStagesOwn"]} times. The rider\'s round is {round_l} L. This page: the breath the rules lay on tick {b["ruled"]}, {b["what"]}.',
                f'BEFORE (the tree {BEFORE_TREE}, the paint of 00d2056e…): the keys are sized from the cone\'s point by the reach, so their paint begins that much farther out.',
                f'AFTER (the tree {after_tree}): along the cone the keys are stretched from the rider\'s round; across they are as broad as the reach makes the cone.',
                'WITHOUT is the tree of BEFORE with the look muted on the page. BEFORE and AFTER lay the same twelve keys of the first head over a copy of the pack: they are in NO PACK OF THE GAME yet.',
                'A cell\'s words, MEASURED on the drawn stills against the same tick without the look: where the seen paint begins on the cone\'s middle, in L from the rules\' point; its farthest reach',
                'as a share of the rules\' reach; the share of it inside the rules\' shape. NOT OF THIS LOOK and the same in all three rows: the pale fan across the cut, where one is seen, is, by the stills\'',
                'own facts, the Greatsword\'s sweep at the rider (they list its shapes on every tick shown; STATED from the facts, not measured on the paint). The puff at the painted muzzle is not built (row O3839); the pale flat patch waits for the look sample.'] + list(STANDING)
        probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        width = max(max(band.width for _, band in rows), max(int(probe.textlength(line, font=f_text)) for line in head) + 2 * GAP)
        height = GAP + 40 + (len(head) - 1) * 26 + GAP + sum(34 + band.height for _, band in rows) + GAP
        page = Image.new('RGB', (width, height), BG)
        d = ImageDraw.Draw(page)
        y = GAP
        d.text((GAP, y), head[0], fill=INK, font=f_head if probe.textlength(head[0], font=f_head) < width - 2 * GAP else f_text)
        y += 40
        for line in head[1:]:
            d.text((GAP, y), line, fill=DIM, font=f_text)
            y += 26
        y += GAP
        for words, band in rows:
            d.text((GAP, y + 4), words, fill=INK, font=f_text)
            y += 34
            page.paste(band, (0, y))
            y += band.height
        parts = parts_of(page)
        assert len(parts) == 1 and len(parts[0][0]) <= MOST, (i + 1, len(parts), 'a page is over the line: it is not parted, for a part would stand without the head: no sheet')
        made.append((i, parts[0]))
    os.makedirs(OUT, exist_ok=True)
    stem = 'Dusk Knight - The mounts frost breath stage 1 at a grown reach before and after the cure that is code beside the same ticks without the look Borderland Keep level 1 the computer a working look'
    names = []
    for i, (data, pw, ph) in made:
        name = f'{stem} page {i + 1} of {len(made)} - {pw}x{ph}.jpg'
        with open(os.path.join(OUT, name), 'wb') as f:
            f.write(data)
        names.append({'file': name, 'bytes': len(data), 'px': [pw, ph], 'md5': hashlib.md5(data).hexdigest()})
    measures['sheet'] = names
    with open(os.path.join(OUT, 'reach.measures.json'), 'w') as f:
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
