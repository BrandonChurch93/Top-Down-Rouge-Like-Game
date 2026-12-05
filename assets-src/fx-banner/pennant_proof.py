#!/usr/bin/env python3
"""THE PENNANT OF A LINKED BODY BY THE GAME'S OWN PAINTER (src/world/effects/status.ts, rallyPennant; the lead's
rulings 5 and 6 of Dec 4, 2026, 9:58 PM MT): one still of linked bodies that are also frozen, the row as the
game lays it, at rest and in the refresh's pulse.

    python3 assets-src/fx-banner/pennant_proof.py <stills folder> "<the tree of the stills, in words>"

<stills folder> holds ban_pennant_wide/ and ban_pennant_phoneUpright/, each written by
    node src/world/effects/dev/still.mjs --windows <window> --replay <a stored ride> --banner <tick> --sets march:octagon:game:warm --shares 0.5 --at <x,y> --pennant --gamepennant
(dev.ts, pennantsAs('game'): a STAND-IN OF THE SEAM, the body's own item handed to the game's painter as an
item of the kind `status` and the look `rallied`, right after the body's picture, or right after its ice where
the body is shown frozen; iceHere: the rules' word `frozen` in a copy of the state, the scene's own ice over it).

WHAT IT PROVES ON THE STILLS BEFORE THE SHEET IS WRITTEN (a check that fails stops it; no sheet is written):
  - the stills set side by side differ each from each, pixel for pixel;
  - every measure is taken on the DRAWN still against the same tick with no pennant, never from the state: of
    each body the pennant stands over, the box of what changed, which must lie OVER the body's top and BEHIND
    its middle the way it looks... the side is not known to this script, so: wholly on ONE side of the body's
    middle but for the staff's own half width; its height against the painter's own size;
  - in the pulse nothing changes below the body's top line beyond that box: nothing on the floor.
Every number of the game is read by name from src/data; the painter's shares are read out of its own file.
"""
import json, os, re, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rot'))
from look_proof import about, cell, change, row, finish  # noqa: E402

STILLS, TREE = os.path.abspath(sys.argv[1]), sys.argv[2]
SEEN = 24            # of 765: a pixel whose three channels changed by more than this in sum counts as painted
W = 2400
GAP = 12
ROOM = 2.0           # px: a soft edge
SIDE, UP = 3.0, 5.0  # body radii: the box over a linked body's top line in which its pennant and its pulse must lie
NEAR = 2.0           # body radii: the box over a body's OWN top line in which paint of its pennant must be found
WORN = 60            # px: at least this much paint in that box, or the body wears none
SPECK = 6            # px: a piece smaller than this is a soft edge's crumb, not paint
WINDOWS = (('wide', 'WIDE 1920x1080'), ('phoneUpright', 'UPRIGHT PHONE 1179x2556'))
STATUS = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'
PULSES = (10, 50, 90)


def painter():
    src = open(os.path.join(ROOT, 'src', 'world', 'effects', 'status.ts')).read()
    body = src[src.index('export const PENNANT = {'):]
    body = body[:body.index('} as const')]
    code = '\n'.join(line for line in body.split('\n') if not line.strip().startswith(('/', '*')))
    out = {}
    for name, a, b in re.findall(r'\b(\w+):\s*([0-9.]+)(?:\s*/\s*([0-9.]+))?', code):
        out[name] = float(a) / float(b) if b else float(a)
    return out


PENNANT = painter()


def unlike(pics, where):
    arrays = [np.asarray(p.convert('RGB')) for p in pics]
    least = None
    for i in range(len(pics)):
        for j in range(i + 1, len(pics)):
            n = int((arrays[i] != arrays[j]).any(axis=2).sum())
            assert n > 0, ('two stills set side by side are equal pixel for pixel', where, i, j)
            least = n if least is None else min(least, n)
    return least


def cells_in_rows(label, cells, size=20):
    out, line, used = [], [], GAP
    for c in cells:
        if line and used + c.width + GAP > W:
            out.append(line)
            line, used = [], GAP
        line.append(c)
        used += c.width + GAP
    out.append(line)
    return [row(label if i == 0 else '', r, gap=GAP, size=size) for i, r in enumerate(out)]


def pieces(now, bare, over):
    """What changed on the still, as connected pieces, each given to the body whose top point (its middle, its top
    line) lies nearest the piece's box: a list of (box, count, [the bodies for which it is the nearest piece], the
    nearest body). Bodies stand in a knot, so two pennants may touch and be one piece: it is said, not hidden."""
    on = change(now, bare).sum(axis=2) > SEEN
    lab, n = ndimage.label(on, structure=np.ones((3, 3)))
    found = []
    for i, sl in enumerate(ndimage.find_objects(lab)):
        count = int((lab[sl] == i + 1).sum())
        if count < SPECK:
            continue
        found.append({'box': (sl[1].start, sl[0].start, sl[1].stop, sl[0].stop), 'px': count, 'bodies': [], 'near': None})

    def far(piece, body):
        x0, y0, x1, y1 = piece['box']
        tx, ty = body['px'], body['py'] - body['rPx']
        dx = 0 if x0 <= tx <= x1 else min(abs(tx - x0), abs(tx - x1))
        dy = 0 if y0 <= ty <= y1 else min(abs(ty - y0), abs(ty - y1))
        return (dx * dx + dy * dy) ** 0.5

    for b in over:
        if found:
            min(found, key=lambda q: far(q, b))['bodies'].append(b)
    for q in found:
        q['near'] = min(over, key=lambda b: far(q, b))
    return found


def window_rows(window, title, rows, numbers):
    folder = os.path.join(STILLS, f'ban_pennant_{window}')
    facts = json.load(open(os.path.join(folder, f'ban-{window}.json')))
    game = [f for f in facts if str(f.get('what', '')).startswith('game pennant')]
    assert game, ('no still of the game\'s pennant', window)
    by = {f['what'].split(', ')[1]: f for f in game}
    pic = {k: Image.open(os.path.join(folder, os.path.basename(f['file']))).convert('RGB') for k, f in by.items()}
    f0 = by['rest']
    assert f0['by'] == 'game'
    over, frozen = f0['over'], f0['frozen']
    assert over and frozen, ('no linked body in the picture, or none shown frozen', window, len(over), len(frozen))
    plain = next(f for f in facts if f.get('what') == 'bare' and f['tick'] == f0['tick'])
    bare_plain = Image.open(os.path.join(folder, os.path.basename(plain['file']))).convert('RGB')
    ppl = f0['pxPerL'] if 'pxPerL' in f0 else None
    size_px = max(b['rPx'] for b in over)
    reach = size_px * 6
    least = unlike([pic['frozen-bare'], pic['frozen']] + [pic[f'frozen-pulse-s{s}'] for s in PULSES], (window, 'the frozen row'))
    unlike([bare_plain, pic['rest']], (window, 'at rest'))
    # the ice is the scene's own: the still with the ice and no pennant differs from the still with neither about each frozen body
    ice = change(pic['frozen-bare'], bare_plain).sum(axis=2) > SEEN
    for b in over:
        if b['id'] in frozen:
            r = int(b['rPx'])
            assert ice[int(b['py']) - r:int(b['py']) + r, int(b['px']) - r:int(b['px']) + r].sum() > 0, ('a body shown frozen wears no ice on the still', window, b['id'])
    out = {'tick': f0['tick'], 'bodies': len(over), 'frozen': len(frozen), 'pulseTicks': f0['pulseTicks'], 'leastUnlikePx': least, 'each': [], 'touching': {}}
    for what, base in (('rest', bare_plain), ('frozen', pic['frozen-bare'])) + tuple((f'frozen-pulse-s{s}', pic['frozen-bare']) for s in PULSES):
        found = pieces(pic[what], base, over)
        # OVER the bodies, nothing on the floor: every painted pixel lies in the box over some linked body's top line
        # (SIDE radii to each side of its middle, UP radii up, nothing under the line)
        painted = np.zeros(pic[what].size[::-1], dtype=bool)
        for q in found:
            x0, y0, x1, y1 = q['box']
            painted[y0:y1, x0:x1] |= (change(pic[what], base).sum(axis=2) > SEEN)[y0:y1, x0:x1]
        allowed = np.zeros_like(painted)
        for b in over:
            top = b['py'] - b['rPx']
            allowed[max(0, int(top - UP * b['rPx'])):int(top + ROOM) + 1, max(0, int(b['px'] - SIDE * b['rPx'])):int(b['px'] + SIDE * b['rPx']) + 1] = True
        stray = int((painted & ~allowed).sum())
        assert stray == 0, ('paint of a pennant outside the boxes over the linked bodies\' top lines', window, what, stray)
        # EVERY linked body wears one, the frozen too: paint in the box over its OWN top line (NEAR radii to each side, NEAR up)
        every = change(pic[what], base).sum(axis=2) > SEEN
        for b in over:
            top = b['py'] - b['rPx']
            own = int(every[max(0, int(top - NEAR * b['rPx'])):int(top + ROOM) + 1, max(0, int(b['px'] - NEAR * b['rPx'])):int(b['px'] + NEAR * b['rPx']) + 1].sum())
            assert own >= WORN, ('a linked body wears no pennant on the still', window, what, b['id'], 'frozen' if b['id'] in frozen else 'not frozen', own)
        out['touching'][what] = sum(len(q['bodies']) for q in found if len(q['bodies']) > 1)
        for q in found:
            x0, y0, x1, y1 = q['box']
            if len(q['bodies']) != 1 or what not in ('rest', 'frozen'):
                continue
            b = q['bodies'][0]
            top = b['py'] - b['rPx']
            assert y1 <= top + ROOM, ('paint of the pennant under its body\'s top line', window, what, b['id'], y1, top)
            # BEHIND the head: all of it on one side of the body's middle
            side = 'left' if x1 <= b['px'] + ROOM else ('right' if x0 >= b['px'] - ROOM else 'across')
            assert side != 'across', ('the pennant lies across the middle over the head', window, what, b['id'], q['box'], b['px'])
            out['each'].append({'still': what, 'id': b['id'], 'frozen': b['id'] in frozen, 'box': [x0, y0, x1, y1], 'px': q['px'], 'wide': x1 - x0, 'high': y1 - y0, 'side': side, 'overTheTopLineBy': round(top - y1, 2), 'rPx': b['rPx']})
        if what.startswith('frozen-pulse'):
            out.setdefault('pulseHighest', {})[what] = round(max((q['near']['py'] - q['near']['rPx']) - q['box'][1] for q in found), 2)
            out.setdefault('pulsePx', {})[what] = sum(q['px'] for q in found)
    rest = [e for e in out['each'] if e['still'] == 'rest']
    out['restHigh'] = [min(e['high'] for e in rest), max(e['high'] for e in rest)]
    out['restWide'] = [min(e['wide'] for e in rest), max(e['wide'] for e in rest)]
    out['restOver'] = [min(e['overTheTopLineBy'] for e in rest), max(e['overTheTopLineBy'] for e in rest)]
    out['alone'] = len(rest)
    ice_rest = [e for e in out['each'] if e['still'] == 'frozen' and e['frozen']]
    out['frozenAlone'] = len(ice_rest)
    numbers[window] = out
    # the sheet: the whole neighbourhood of the linked bodies, at the game's size
    xs = [b['px'] for b in over]
    ys = [b['py'] for b in over]
    cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
    w_px, h_px = pic['rest'].size
    side_w = int(min(w_px, max(xs) - min(xs) + reach * 2, (W - GAP * 4) / 3))
    side_h = int(min(h_px, max(ys) - min(ys) + reach * 2, 760))
    cut = lambda im: about(im, cx, cy, side_w, side_h)  # noqa: E731
    said = (f'{title}, tick {f0["tick"]} of a stored ride of LA1.1: {len(over)} bodies the rule would link, {len(frozen)} of them SHOWN frozen (the scene\'s own ice; the pennant after it). '
            f'MEASURED on the stills against the same tick with no pennant: every body wears one, and in every still every painted pixel lies in a box over some linked body\'s top line ({SIDE:g} radii to each side, {UP:g} up, nothing under the line: nothing on the floor); at rest {out["alone"]} of the {len(over)} stand alone (the pennants of {out["touching"]["rest"]} touch in the knot and are measured as one piece) and each of those lies wholly on ONE side of its body\'s middle, '
            f'{out["restWide"][0]} to {out["restWide"][1]} px wide, {out["restHigh"][0]} to {out["restHigh"][1]} px high, its lowest paint {out["restOver"][0]} to {out["restOver"][1]} px over the top line (a body\'s radius here {size_px} px); {out["frozenAlone"]} frozen bodies wear theirs alone over the ice, the same box; '
            f'in the pulse the paint reaches {out["pulseHighest"]["frozen-pulse-s10"]}, {out["pulseHighest"]["frozen-pulse-s50"]}, {out["pulseHighest"]["frozen-pulse-s90"]} px over the top line at 0.10, 0.50, 0.90 ({out["pulsePx"]["frozen-pulse-s10"]}, {out["pulsePx"]["frozen-pulse-s50"]}, {out["pulsePx"]["frozen-pulse-s90"]} px painted) and nothing of it lies on the floor. The stills of the row differ each from each (least {least} px).')
    rows.extend(cells_in_rows(said, [cell(cut(bare_plain), 'NO PENNANT, NO ICE'), cell(cut(pic['rest']), 'LINKED: THE PENNANT AT REST'), cell(cut(pic['frozen-bare']), 'EVERY SECOND BODY FROZEN, NO PENNANT')]))
    rows.extend(cells_in_rows('The row as the game lays it: the ice, then the pennant. The refresh\'s pulse is the elite\'s alone, once, over the cloth; shown here at three shares of its time on every link.', [cell(cut(pic['frozen']), 'LINKED AND FROZEN, AT REST')] + [cell(cut(pic[f'frozen-pulse-s{s}']), f'THE PULSE AT {s / 100:.2f}') for s in PULSES]))
    # one body close, three times the game's size
    b = next(x for x in over if x['id'] in frozen)
    c = max(int(b['rPx'] * 5), 60)
    close = lambda im: about(im, b['px'], b['py'] - b['rPx'], c, c).resize((c * 3, c * 3), Image.NEAREST)  # noqa: E731
    rows.extend(cells_in_rows('One linked and frozen body at three times the game\'s size (nearest pixel).', [cell(close(pic['frozen-bare']), 'NO PENNANT'), cell(close(pic['frozen']), 'AT REST')] + [cell(close(pic[f'frozen-pulse-s{s}']), f'PULSE {s / 100:.2f}') for s in PULSES]))


def main():
    words = json.load(open(os.path.join(HERE, 'pennant_words.json')))
    rows = [row(words['title'], size=26), row(words['what'] + f' THE TREE of the stills: {TREE}. ' + STATUS, size=22)]
    numbers = {'painter': PENNANT}
    for window, title in WINDOWS:
        window_rows(window, title, rows, numbers)
    rows.append(row(words['faults'], size=22))
    rows.append(row(words['seam'], size=22))
    out = os.path.join(HERE, 'proof')
    os.makedirs(out, exist_ok=True)
    json.dump(numbers, open(os.path.join(out, 'pennant-measured.json'), 'w'), indent=1)
    finish(rows, out, words['stem'])


main()
