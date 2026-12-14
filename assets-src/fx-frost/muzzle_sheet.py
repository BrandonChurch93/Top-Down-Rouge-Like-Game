#!/usr/bin/env python3
"""ROW O3839: THE FALL OF THE MOUNT'S FROST BREATH AT THE DRAWN MUZZLE, BEFORE AND AFTER THE CURE, ON ONE SHEET (the lead's
scene254 of Dec 13, 2026, 7:24 PM MT and fx202a: "the sheet with a cut to me before you give the head"; a working look under
fx195a and the guard of fx20, the pictures untouched, no take).

It reads four sets of stills of the game's own page, made by src/world/effects/dev/still.mjs on ONE ride at the same ticks, a ride made anew on the
head's data set (out/work/frost-o3839r/rides; out/work/frost-o3839/<set>/level-wide-t<tick>-painted.png and FACTS-t720.json beside them):
  before    the painter of the tree before the cure (the fall's anchor on x2, y2 of the item);
  after     the tree with the cure (the fall's anchor on the item's `muzzle`, where the item carries it);
  without   the tree of `after` with the look muted on the page (`--muteshapes mutation_frost`): what a breath is laid on;
  bare      `without` and the knight's picture painted by nothing too (`--hiderider`): against `without`, where he is DRAWN.
`before` and `after` lay the SAME twelve keys, those of row O1147, over a copy of the pack by the page's scratch.
It writes, ONLY under out/work/frost-o3839/sheet-2/ (the SECOND making; the first, out/work/frost-o3839/sheet/, said of tick 724 "a fall is asked" by a guess the still showed false; it is not touched) (a folder of the clone's ignored out/; nothing of the tree, nothing removed):
a page a breath as JPEG of quality 92 (assets-src/fx-rings/sheet_file.py), each with the whole head on its face, A CUT of
page 1 and of page 2 as PNG at the page's own pixels (the first large band of each, for the lead: CUT_PAGES below), and muzzle.measures.json. A page or a cut over
3,000,000 B is not parted: the script stops and writes nothing.

PROVED BEFORE THE SHEET IS WRITTEN (the lead's rule for a sheet that sets two states side by side), a tick: where a breath is
listed, `before` and `after` each differ from `without`; where none is listed the three are one picture; on every tick
`without` differs from `bare`; and `before` differs from `after` on one tick at least. A tick on which `before` and `after`
are ONE PICTURE is said so on its cell and `before` is not drawn beside `after` there. Where a clause does not hold the
script stops and writes nothing.

MEASURED, a tick and a set, on the DRAWN stills (the change against `without` of the same tick, the greatest of the three
colours a pixel; a pixel is SEEN where it is over SEEN of 255):
  fromTheToldMuzzlePx     from the place the scene tells as the drawn muzzle to the nearest seen pixel of the breath: 0 wanted
                          after the cure (the place is STATED by the scene's list, WorldItem.muzzle, the rider's painter's
                          answer; the page says where it falls in the picture: dev.ts, shapesListed, muzzlePx and muzzlePy);
  seenWithinNearOfIt      the seen pixels within NEAR_L of that place;
  fromX2Y2Px              the same distance from x2, y2 of the item (the anchor before the cure);
  outsideTheRulesShapePx  the seen pixels outside the rules' shape taken ROOM px wider (the fall lies over the cone's upper side).
And of the knight's own drawn paint (the change of `without` against `bare`, seen the same way), a tick:
  theKnightsPaintFromTheToldMuzzlePx   from the told muzzle to his nearest seen pixel;
  theKnightsPaintAheadOfItPx           how far his seen paint runs past the told muzzle to the side the muzzle lies from his
                                       place, within BAND px of the muzzle's height (below 0: it ends short of it).
The rules' shape: its place a tick from the still's own facts (`shapes`), its way and half angle from the ride's scan
(out/work/frost-o3839r/rides/<ride>.scan.json), its reach the facts' sizeL.

FOUR STILLS A SET ARE SHOWN, A WORKING PICK for the disk's room (the prober's line of Dec 13, 2026, 11:08:09 PM MT; to undo: six a set, two ticks
a breath, as the first text of the stills had them): a tick on which no breath is listed, and ONE tick of each of three breaths, the third tick
after the breath is laid. Every page says which are shown and what is not (BREATHS and NOT_SHOWN below).

Run from the repository's root:
  python3 -B assets-src/fx-frost/muzzle_sheet.py <the full sha of the tree whose painter `before` is> <the full sha of the cure>
(the trees are STATED by the one who runs it: the script reads no git; the shas are written on the pages and in the measures).
"""
import hashlib, io, json, math, os, sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rings'))
from sheet_file import MOST, parts_of  # noqa: E402

WORK = os.path.join(ROOT, 'out', 'work', 'frost-o3839')
OUT = os.path.join(WORK, 'sheet-2')
WINDOW = (1920, 1080)   # the computer's window, one of the four the brief names; held against every still the sheet opens
RIDE = 'out/work/frost-o3839r/rides/longbow-frost-la1-1-wide-seed-20261202-none-kept-until-14000'
SETS = ('before', 'after', 'without', 'bare')
LOOK = 'mutation_frost'
# the three breaths of the ride that are shown: the rules' tick of each, the ticks drawn, those drawn large, and a word of its aim. The words are STATED:
# reckoned from the ride's scan by awk (and anew by floor reader 2, Dec 13, 2026, 11:14:32 PM MT: no row parts), the way off the level
# on the side the breath goes to; "the edge" is the aim at which the keys' muzzle, standing on the diagonal, lies ON the cone's upper side (the stage's half
# angle less a quarter of pi). That figure holds for a knight DRAWN to the side his breath goes to, which was the painter's guess. THE FIRST MAKING OF THIS
# SHEET SHOWED THE GUESS FALSE on tick 724 (the breath to the left, the knight drawn to the right), and its words "a fall is asked" there were false. So the
# words below say the aim alone; whether the guess holds on a tick and whether a fall is SEEN after the cure is MEASURED from the stills and said on the
# page (`theSideTheBreathGoesTo`, `theKnightIsDrawnToTheBreathsSide`, `outsideTheRulesShapePx`). No figure of the edge is given for the breath of 721.
BREATHS = ({'ruled': 721, 'ticks': (720, 724), 'large': (724,), 'word': 'a steep aim down the picture, to the left, at the first stage'},
           {'ruled': 6961, 'ticks': (6964,), 'large': (6964,), 'word': 'a level aim, to the right, at the second stage: 0.3054 rad OVER the edge, the nearest over it that the ride gives'},
           {'ruled': 1921, 'ticks': (1924,), 'large': (1924,), 'word': 'an aim a little up the picture, to the left, at the second stage: 0.0875 rad UNDER the edge, the nearest to it that the ride gives'})
CUT_PAGES = (0, 1)   # the pages (from 0) whose first large band is cut out for the lead: the breath of 721 (tick 724) and the breath of 6961 (tick 6964)
NOT_SHOWN = ('a steep aim up the picture; a steep aim down on the right; a second tick of any breath; the first stage but on tick 724; the widest of the three stages '
             '(the ride does not reach it); any window but this one')
SEEN = 12        # of 255: a change that counts as seen (as cure_sheet.py and reach_sheet.py count it)
ROOM = 3         # px: the rules' shape is taken this much wider before a pixel is said to lie outside it
NEAR_L = 0.1     # L: the round about the told muzzle in which the seen pixels are counted
BAND = 3         # px: the band about the told muzzle's height in which the knight's paint ahead of it is read
KNIGHT_L = 0.9   # L: a strip's cut holds this much about the rules' place each way, so the mount's picture is in it
PAD_L = 0.3      # L: and this much about the rules' shape
HEAD_L = 0.7     # L: a large cell holds this much about the told muzzle and the knight's place each way
TIMES = 4        # the large cells are drawn this many times the window's size, not smoothed
BG, INK, DIM = (18, 18, 20), (236, 236, 236), (170, 170, 170)
MARK = (255, 255, 255)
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
    return {s['tick']: s for s in d['stills'] if s['mode'] == 'painted'}


def change(a, b):
    return np.abs(np.asarray(a).astype(int) - np.asarray(b).astype(int)).max(axis=2)


def sector_mask(xs, ys, at, way, half, reach, room=0.0):
    dx, dy = xs + 0.5 - at[0], ys + 0.5 - at[1]
    r = np.hypot(dx, dy)
    off = np.abs((np.arctan2(dy, dx) - way + math.pi) % (2 * math.pi) - math.pi)
    # `room` px wider: by the reach, and by the angle that many px make at each distance
    return (r <= reach + room) & ((off <= half + np.arctan2(room, np.maximum(r, 1e-9))) | (r <= room))


def nearest(xs, ys, mask, at):
    """From `at` to the nearest pixel of the mask (a pixel's middle), in px; None where the mask is empty."""
    if not mask.any():
        return None
    return round(float(np.hypot(xs[mask] + 0.5 - at[0], ys[mask] + 0.5 - at[1]).min()), 2)


def png_bytes(im):
    b = io.BytesIO()
    im.save(b, 'PNG', optimize=True)
    return b.getvalue()


def main():
    before_tree, after_tree = (sys.argv + ['', ''])[1:3]
    for sha in (before_tree, after_tree):
        assert len(sha) == 40 and all(c in '0123456789abcdef' for c in sha), 'two full shas are wanted: the tree of `before`, then the cure\'s'
    scan = json.load(open(os.path.join(ROOT, RIDE + '.scan.json')))
    ruled = {}
    for line in scan['lines']:
        for s in line['shapes']:
            if s['kind'] == 'sector' and s['from'] == line['tick']:
                ruled[line['tick']] = s
    by_set = {name: facts(name) for name in SETS}
    for name in SETS:   # the facts alone say what the page muted and hid, on each tick shown
        for b in BREATHS:
            for t in b['ticks']:
                f = by_set[name][t]
                muted = f.get('mutedShapes', {}).get('looks', [])
                assert (LOOK in muted) == (name in ('without', 'bare')), (name, t, muted, 'the facts do not say the look muted in `without` and `bare` alone: no sheet')
                assert bool(f.get('riderHidden')) == (name == 'bare'), (name, t, 'the facts do not say the knight hidden in `bare` alone: no sheet')
    w, h = WINDOW
    ys, xs = np.mgrid[0:h, 0:w]
    measures = {'madeBy': 'assets-src/fx-frost/muzzle_sheet.py; never typed by hand', 'ride': RIDE + '.json', 'sets': {},
                'how': {'seen': SEEN, 'roomPx': ROOM, 'nearL': NEAR_L, 'bandPx': BAND, 'knightL': KNIGHT_L, 'padL': PAD_L, 'headL': HEAD_L, 'times': TIMES},
                'trees, STATED by the one who ran it': {'the painter of before': before_tree, 'after, without and bare': after_tree}, 'breaths': [], 'theStillsDiffer': []}
    for name in SETS:
        measures['sets'][name] = {str(t): hashlib.md5(open(os.path.join(WORK, name, f'level-wide-t{t}-painted.png'), 'rb').read()).hexdigest() for b in BREATHS for t in b['ticks']}
    pages = []
    f_small, f_text, f_head = font(15), font(20), font(30)
    moved = 0
    for b in BREATHS:
        rows = []
        shape = ruled[b['ruled']]
        way, half = shape['dir'], shape['halfAngle']
        ticks = b['ticks']
        stills = {name: {t: still(name, t) for t in ticks} for name in SETS}
        assert all(im.size == WINDOW for row in stills.values() for im in row.values()), (b['ruled'], 'a still is not of the window the head names: no sheet')
        # what the lists tell a tick: the rules' place, the told muzzle, x2 and y2, the knight's place; `before` and `after` must be told the same
        told, px_per_l, reach_l = {}, None, None
        for t in ticks:
            f = by_set['after'][t]
            px_per_l = f['pxPerL']
            listed = [s for s in f.get('shapes', []) if s.get('look') == LOOK]
            knight = [s for s in f.get('shapes', []) if s.get('look') == 'the knight']
            assert len(knight) == 1 and len(listed) <= 1, (t, len(knight), len(listed), 'the list holds not one knight, or more than one breath: no sheet')
            if listed:
                s = listed[0]
                assert 'muzzlePx' in s and 'muzzlePy' in s, (t, 'the list tells no muzzle on the breath: no sheet')
                twin = [x for x in by_set['before'][t].get('shapes', []) if x.get('look') == LOOK]
                assert len(twin) == 1 and all(abs(twin[0][k] - s[k]) < 1e-6 for k in ('px', 'py', 'p2x', 'p2y', 'muzzlePx', 'muzzlePy', 'sizeL')), (t, 'the lists of `before` and `after` are not told the same: no sheet')
                told[t] = {'point': (s['px'], s['py']), 'muzzle': (s['muzzlePx'], s['muzzlePy']), 'x2y2': (s['p2x'], s['p2y']), 'knight': (knight[0]['px'], knight[0]['py'])}
                reach_l = s['sizeL']
        assert told and reach_l, (b['ruled'], 'no tick of the strip lists the breath')
        listed_ticks = set(told)
        assert all(t in listed_ticks for t in b['large']), (b['ruled'], 'a large tick lists no breath: no sheet')
        places = {t: told[t]['point'] if t in told else told[min(told, key=lambda k: abs(k - t))]['point'] for t in ticks}
        reach = reach_l * px_per_l
        # PROVED: the stills differ where a breath is listed, and are one picture where none is; the knight is drawn in all but `bare`
        differ = {}
        for t in ticks:
            listed = t in listed_ticks
            d = {pair: int((change(stills[pair[0]][t], stills[pair[1]][t]) > 0).sum()) for pair in (('before', 'after'), ('before', 'without'), ('after', 'without'), ('without', 'bare'))}
            differ[t] = d[('before', 'after')]
            measures['theStillsDiffer'].append({'tick': t, 'listed': listed, **{f'{a} against {c}, px that differ': n for (a, c), n in d.items()}})
            assert d[('without', 'bare')] > 0, (t, d, '`without` and `bare` are one picture: the knight is not shown hidden: no sheet')
            if listed:
                assert d[('before', 'without')] > 0 and d[('after', 'without')] > 0, (t, d, 'a breath is listed and a still with it is the still without it: no sheet')
                moved += 1 if differ[t] > 0 else 0
            else:
                assert d[('before', 'after')] == 0 and d[('before', 'without')] == 0 and d[('after', 'without')] == 0, (t, d, 'no breath is listed and the three stills are not one picture: no sheet')
        # MEASURED on the drawn stills
        said = {'ruledTick': b['ruled'], 'wayDeg': round(math.degrees(way), 2), 'halfAngleDeg': round(math.degrees(half), 2), 'reachL': reach_l, 'pxPerL': px_per_l, 'ticks': []}
        for t in ticks:
            entry = {'tick': t, 'listed': t in listed_ticks, 'beforeAgainstAfterPxThatDiffer': differ[t]}
            if t in told:
                at = told[t]
                side = 1 if at['muzzle'][0] >= at['knight'][0] else -1
                entry['told, in the picture\'s px'] = {k: [round(v[0], 2), round(v[1], 2)] for k, v in at.items()}
                mask = sector_mask(xs, ys, at['point'], way, half, reach, ROOM)
                near = np.hypot(xs + 0.5 - at['muzzle'][0], ys + 0.5 - at['muzzle'][1]) <= NEAR_L * px_per_l
                for name in ('before', 'after'):
                    seen = change(stills[name][t], stills['without'][t]) > SEEN
                    from_muzzle = nearest(xs, ys, seen, at['muzzle'])
                    entry[name] = {'pxSeen': int(seen.sum()), 'fromTheToldMuzzlePx': from_muzzle, 'fromTheToldMuzzleL': None if from_muzzle is None else round(from_muzzle / px_per_l, 3),
                                   'seenWithinNearOfIt': int((seen & near).sum()), 'fromX2Y2Px': nearest(xs, ys, seen, at['x2y2']), 'outsideTheRulesShapePx': int((seen & ~mask).sum())}
                own = change(stills['without'][t], stills['bare'][t]) > SEEN
                band = own & (np.abs(ys + 0.5 - at['muzzle'][1]) <= BAND)
                entry['theKnightsPaintFromTheToldMuzzlePx'] = nearest(xs, ys, own, at['muzzle'])
                entry['theKnightsPaintAheadOfItPx'] = round(float((side * (xs[band] + 0.5 - at['muzzle'][0])).max()), 2) if band.any() else None
                entry['theSideTheMuzzleLiesFromHisPlace'] = 'right' if side > 0 else 'left'
                entry['theSideTheBreathGoesTo'] = 'right' if math.cos(way) >= 0 else 'left'
                entry['theKnightIsDrawnToTheBreathsSide'] = entry['theSideTheMuzzleLiesFromHisPlace'] == entry['theSideTheBreathGoesTo']
            said['ticks'].append(entry)
        measures['breaths'].append(said)
        figures = {e['tick']: e for e in said['ticks']}
        # a strip's cut: the box about the rules' shape and the knight, over every tick of the strip (one cut a strip, so nothing jumps but what is drawn)
        bx, by = [], []
        for t in ticks:
            px, py = places[t]
            for a in np.linspace(way - half, way + half, 9):
                bx.append(px + reach * math.cos(a))
                by.append(py + reach * math.sin(a))
            bx += [px - KNIGHT_L * px_per_l, px + KNIGHT_L * px_per_l]
            by += [py - KNIGHT_L * px_per_l, py + KNIGHT_L * px_per_l]
        pad = PAD_L * px_per_l
        box = (max(0, math.floor(min(bx) - pad)), max(0, math.floor(min(by) - pad)), min(w, math.ceil(max(bx) + pad)), min(h, math.ceil(max(by) + pad)))
        said['cutPx'] = list(box)
        cw, ch = box[2] - box[0], box[3] - box[1]

        def short(t, name):
            e = figures[t]
            if name == 'without':
                return f'tick {t}'
            if not e['listed']:
                return f'tick {t}: no breath listed'
            if name == 'before' and differ[t] == 0:
                return f'tick {t}: ONE PICTURE WITH AFTER'
            return f"tick {t}: {e[name]['fromTheToldMuzzlePx']} px from the muzzle"

        for name in ('before', 'after', 'without'):
            band_im = Image.new('RGB', (GAP + len(ticks) * (cw + GAP), ch + 24 + GAP), BG)
            d = ImageDraw.Draw(band_im)
            for i, t in enumerate(ticks):
                x = GAP + i * (cw + GAP)
                d.text((x, 2), short(t, name), fill=INK if name != 'without' else DIM, font=f_small)
                band_im.paste(stills[name][t].crop(box), (x, 24))
            what = {'before': 'BEFORE', 'after': 'AFTER', 'without': 'WITHOUT THE LOOK (muted on the page)'}[name]
            rows.append((f'{what}: the breath of tick {b["ruled"]}, the whole cone; the window\'s own size, nothing smoothed', band_im))
        # the large bands, one a tick: before, after, and after with the sheet's two marks, about the knight's head
        for t in b['large']:
            at, e = told[t], figures[t]
            hx = [at['muzzle'][0], at['knight'][0]]
            hy = [at['muzzle'][1], at['knight'][1]]
            room = HEAD_L * px_per_l
            hb = (max(0, math.floor(min(hx) - room)), max(0, math.floor(min(hy) - room)), min(w, math.ceil(max(hx) + room)), min(h, math.ceil(max(hy) + room)))
            e['headCutPx'] = list(hb)
            gw, gh = (hb[2] - hb[0]) * TIMES, (hb[3] - hb[1]) * TIMES

            def large(name):
                return stills[name][t].crop(hb).resize((gw, gh), Image.NEAREST)

            def words(name):
                m = e[name]
                return (f"{name.upper()}, tick {t}: the breath's seen paint lies {m['fromTheToldMuzzlePx']} px ({m['fromTheToldMuzzleL']} L) from the told muzzle; "
                        f"{m['seenWithinNearOfIt']} seen px within {NEAR_L} L of it; {m['fromX2Y2Px']} px from x2, y2")

            marked = large('after')
            dm = ImageDraw.Draw(marked)
            mx, my = (at['muzzle'][0] - hb[0]) * TIMES, (at['muzzle'][1] - hb[1]) * TIMES
            for ux, uy in ((1, 0), (-1, 0), (0, 1), (0, -1)):   # a cross of four arms that leaves the place itself and its next pixels free
                dm.line((mx + ux * 2 * TIMES, my + uy * 2 * TIMES, mx + ux * 5 * TIMES, my + uy * 5 * TIMES), fill=MARK, width=1)
            qx, qy = (at['x2y2'][0] - hb[0]) * TIMES, (at['x2y2'][1] - hb[1]) * TIMES
            dm.rectangle((qx - 3 * TIMES, qy - 3 * TIMES, qx + 3 * TIMES, qy + 3 * TIMES), outline=MARK, width=1)
            cells = [(words('before') if differ[t] > 0 else f'BEFORE, tick {t}: ONE PICTURE WITH AFTER (0 px differ): not drawn beside it', large('before') if differ[t] > 0 else None),
                     (words('after'), large('after')),
                     (f"AFTER, tick {t}, WITH THE SHEET'S MARKS (not the game's): the cross, the told muzzle; the square, x2, y2. The knight's own drawn paint lies "
                      f"{e['theKnightsPaintFromTheToldMuzzlePx']} px from the told muzzle and runs {e['theKnightsPaintAheadOfItPx']} px past it to the {e['theSideTheMuzzleLiesFromHisPlace']} at its height", marked)]
            texts = [wrapped(label, f_small, gw) for label, _ in cells]
            top = 4 + 18 * max(len(lines) for lines in texts)
            band_im = Image.new('RGB', (GAP + len(cells) * (gw + GAP), gh + top + GAP), BG)
            d = ImageDraw.Draw(band_im)
            for i, ((_, im), lines) in enumerate(zip(cells, texts)):
                x = GAP + i * (gw + GAP)
                for j, line in enumerate(lines):
                    assert d.textlength(line, font=f_small) <= gw, (t, line, 'a line of a cell\'s words is broader than the cell: no sheet')
                    d.text((x, 2 + 18 * j), line, fill=INK, font=f_small)
                if im is not None:
                    band_im.paste(im, (x, top))
            rows.append((f'TICK {t}, the knight\'s head, {TIMES} times the window\'s size, not smoothed: BEFORE, AFTER, and AFTER with the sheet\'s marks ({differ[t]} px of the window differ between the two)', band_im))
        pages.append((b, said, rows))
    assert moved > 0, 'on no tick shown does `before` differ from `after`: the cure moves no picture here: no sheet'
    # the pages: one a breath, the whole head on each
    made, cuts = [], {}
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    # the ticks of the whole sheet on which, after the cure, no seen paint of the breath lies outside the rules' shape
    none_after = [str(e['tick']) for _, s, _ in pages for e in s['ticks'] if 'after' in e and e['after']['outsideTheRulesShapePx'] == 0]
    for i, (b, said, rows) in enumerate(pages):
        width = max(band_im.width for _, band_im in rows) + GAP
        first = f'Dusk Knight: the fall of the mount\'s frost breath at the drawn muzzle, before and after the cure (row O3839). Page {i + 1} of {len(pages)}. A WORKING LOOK; nothing is called finished.'
        body = [f'Stills of the game\'s own page on one ride (not a stored one), level {scan["level"]}, the window `{scan["window"]}` ({WINDOW[0]}x{WINDOW[1]}), seed {scan["seed"]}. No take: the pictures are untouched. The keys are the twelve of row O1147, laid over a copy of the pack by the page\'s scratch.',
                f'This page: the breath the rules lay on tick {b["ruled"]}; its way {said["wayDeg"]} degrees (0 is to the right, plus is down the picture), its half angle {said["halfAngleDeg"]} degrees, its reach {said["reachL"]} L: {b["word"]}.',
                f'FOUR stills a set are shown, a WORKING PICK for the disk\'s room (to undo: six a set): tick {BREATHS[0]["ticks"][0]}, on which no breath is listed, and one tick each of three breaths, the third after the breath is laid: '
                + '; '.join(f'tick {x["large"][0]}, {x["word"]}' for x in BREATHS) + '.',
                'The words of the aims are STATED, reckoned from the ride\'s scan; "the edge" is the aim at which the keys\' muzzle lies ON the cone\'s upper side, for a knight drawn to the side his breath goes to. '
                'Where the drawn muzzle does not stand over that side the cure lays NO fall: on such a breath the figure "from the told muzzle" is not wanted 0 after the cure, and the fall of BEFORE is gone.',
                'MEASURED on this page\'s stills: ' + ' '.join(
                    f'Tick {e["tick"]}: the breath goes to the {e["theSideTheBreathGoesTo"]} and the knight is drawn to the {e["theSideTheMuzzleLiesFromHisPlace"]}'
                    + (': one side.' if e['theKnightIsDrawnToTheBreathsSide'] else ': NOT ONE SIDE.')
                    + f' Outside the rules\' shape lie {e["before"]["outsideTheRulesShapePx"]} px of the breath\'s seen paint before the cure and {e["after"]["outsideTheRulesShapePx"]} px after it: '
                    + ('paint of the breath lies outside the rules\' shape after: read as the fall.' if e['after']['outsideTheRulesShapePx'] > 0 else 'NO fall is seen after.')
                    for e in said['ticks'] if 'after' in e)
                + f' That such paint outside the rules\' shape (taken {ROOM} px wider) is the fall is the PAINTER\'S READING, not a thing the script proves. It rests on this alone: on '
                + (f'the ticks {", ".join(none_after)} of this sheet' if none_after else 'NO tick of this sheet')
                + ' 0 px lie there after the cure.',
                'This is the SECOND making of the sheet from the same stills. The first said of tick 724 "a fall is asked", by the painter\'s guess that the knight is drawn to the side his breath goes to; its own stills showed the guess false there.',
                f'NOT SHOWN: {NOT_SHOWN}.',
                f'BEFORE (the painter of the tree {before_tree}): the fall\'s anchor is x2, y2 of the item, the scene\'s muzzle turned to the breath\'s way.',
                f'AFTER (the tree {after_tree}): where the item carries `muzzle`, the place where the scene says the muzzle is DRAWN, the fall\'s anchor is on it; a muzzle that does not stand over the cone\'s upper side has no fall. The cone is laid as before; x2, y2 are not written.',
                'WITHOUT is the tree of AFTER with the look muted on the page. A cell\'s words are MEASURED on the drawn stills against the same tick without the look: how far the breath\'s seen paint lies from the told muzzle (0 wanted after the cure), and from x2, y2.',
                'The told muzzle is STATED by the scene\'s list (the rider\'s painter\'s answer). So that it is not taken for the drawn one unread, the third cell says, MEASURED, where the knight\'s own drawn paint lies by it (WITHOUT against the same tick with his picture painted by nothing).',
                'Not built here and not judged: the pale flat patch of the breath waits for the look sample.'] + list(STANDING)
        head_lines = wrapped(first, f_head, width - 2 * GAP)
        body_lines = [line for para in body for line in wrapped(para, f_text, width - 2 * GAP)]
        height = GAP + 40 * len(head_lines) + 26 * len(body_lines) + GAP + sum(34 + band_im.height for _, band_im in rows) + GAP
        page = Image.new('RGB', (width, height), BG)
        d = ImageDraw.Draw(page)
        y = GAP
        for line in head_lines:
            d.text((GAP, y), line, fill=INK, font=f_head)
            y += 40
        for line in body_lines:
            d.text((GAP, y), line, fill=DIM, font=f_text)
            y += 26
        y += GAP
        for title, band_im in rows:
            assert probe.textlength(title, font=f_text) <= width - 2 * GAP, (i + 1, title, 'a row\'s words are broader than the page: no sheet')
            d.text((GAP, y + 4), title, fill=INK, font=f_text)
            if i in CUT_PAGES and i not in cuts and title.startswith('TICK '):   # a cut for the lead: the first large band of the page, its words with it, at the page's own pixels
                cuts[i] = (page, (0, y, band_im.width + GAP, y + 34 + band_im.height), title)
            y += 34
            page.paste(band_im, (0, y))
            y += band_im.height
        parts = parts_of(page)
        assert len(parts) == 1 and len(parts[0][0]) <= MOST, (i + 1, len(parts), 'a page is over the line: it is not parted, for a part would stand without the head: no sheet')
        made.append((i, parts[0]))
    assert sorted(cuts) == list(CUT_PAGES), (sorted(cuts), 'a page to be cut holds no large band: no cut: no sheet')
    cut_made = []
    for i in CUT_PAGES:
        cut_im = cuts[i][0].crop(cuts[i][1])
        cut_data = png_bytes(cut_im)
        assert len(cut_data) <= MOST, (i + 1, len(cut_data), 'a cut is over the line: no sheet')
        cut_made.append((i, cut_im, cut_data))
    os.makedirs(OUT, exist_ok=True)
    stem = 'Dusk Knight - The fall of the mounts frost breath at the drawn muzzle before and after the cure beside the same ticks without the look the computer a working look'
    names = []
    for i, (data, pw, ph) in made:
        name = f'{stem} page {i + 1} of {len(made)} - {pw}x{ph}.jpg'
        with open(os.path.join(OUT, name), 'wb') as f:
            f.write(data)
        names.append({'file': name, 'bytes': len(data), 'px': [pw, ph], 'md5': hashlib.md5(data).hexdigest()})
    measures['theCuts'] = []
    for i, cut_im, cut_data in cut_made:
        cut_name = f'{stem} a cut of page {i + 1} its first large band at the pages own pixels - {cut_im.width}x{cut_im.height}.png'
        with open(os.path.join(OUT, cut_name), 'wb') as f:
            f.write(cut_data)
        measures['theCuts'].append({'file': cut_name, 'bytes': len(cut_data), 'px': [cut_im.width, cut_im.height], 'md5': hashlib.md5(cut_data).hexdigest(), 'ofPage': i + 1, 'boxOfThePagePx': list(cuts[i][1]), 'row': cuts[i][2]})
    measures['sheet'] = names
    with open(os.path.join(OUT, 'muzzle.measures.json'), 'w') as f:
        json.dump(measures, f, indent=1)
        f.write('\n')
    for n in names:
        print(json.dumps(n))
    for c in measures['theCuts']:
        print('the cut', json.dumps(c))
    for b in measures['breaths']:
        for e in b['ticks']:
            print(b['ruledTick'], json.dumps(e))
    print('THE STILLS, a tick:', json.dumps(measures['theStillsDiffer']))


if __name__ == '__main__':
    main()
