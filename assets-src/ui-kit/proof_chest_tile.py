#!/usr/bin/env python3
"""THE REWARD CARD'S PICTURE TILE, TODAY AND TWO WAYS: A SHEET FOR THE LEAD'S WORD, NOTHING BUILT (KIT 76; the
lead's row of Dec 6, 2026, 12:00 PM MT: "the reward card's picture tile (src/ui/layouts/chest/
chest_peak_one_FAMILY.json, the element picture tile: a flat fill 41291d with a stroke, noted as a STAND-IN for
well.art, and the item's art laid contain in a wide low box, 367 by 137 on the computer): a long thin picture like
the Longbow stands small and dim in a bare brown field. Show two ways on a sheet (the redrawn well.art under the
picture; a taller tile or the picture laid larger), computer and upright phone, with the Longbow and one broad
picture").

WHAT IS THE GAME'S AND WHAT IS THE SHEET'S. Every still is PAINTED BY THE GAME'S OWN COMPOSER AND PAINTER from the
source, through the stills tool's trial (`--lay`): the carried moment chest/chest_peak_one with the elements this
script gives in the place of its own. NOT a moment of the game: no layout is written, nothing of src/ is touched.
In every drawing, TODAY's too, the card's picture and its name are the item's of the row (the carried moment shows
the Greatsword); the card's three lines stay the carried moment's.

  now    today's tile: the flat fill and the stroke, the picture laid contain in its box.
  well   WAY 1: the tile drawn as the kit's part well.art.field (the redrawn well.art as nine slices, KIT 24; in
         the pack, drawn by no layout today), the picture as today.
  tall   WAY 2a: the tile TALLER times as high, flat as today; the card's top kept, what stands under the tile in
         the card moved down as one piece, the card as much higher; the open chest under the card moved down only
         by what the card would otherwise cover of it.
  side   WAY 2b: the picture laid larger: a picture more than LONG times as high as wide is laid on its side
         (turned a quarter) in the same box; any other picture stays as today (no still: the sheet says so).

  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_chest_tile.py lay
  (S = node tests/world/kit/stills.mjs --source --windows wide,phoneUpright; for each file the script names:)
  $S --lay out/work/tile/lay_<way>_<item>.json --out out/work/tile/<way>_<item> chest/chest_peak_one
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_chest_tile.py sheet "<main, short sha>" "<the head, in words>"

IT PROVES BEFORE IT WRITES: every way's still differs from today's of the same item and window (a sheet of two
states is not written when one does not), and says how many px and in which box.

The trial's two measures (TALLER, LONG) are MINE and named below; every other size is read from the layouts and
the pictures. Reads no clock and no random number. Needs Pillow and numpy.
"""
import copy
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WORK = ROOT / 'out/work/tile'
PROOF = HERE / 'proof'
FONT = HERE / 'fonts/Vollkorn-wght.ttf'
LAYOUTS = ROOT / 'src/ui/layouts/chest'
ITEMS_AT = ROOT / 'public/assets/items'
MOMENT = 'chest_peak_one'
CARD, TILE, ART, NAME, CHEST = 'Greatsword card', 'Greatsword picture tile', 'Greatsword art', 'Greatsword name', 'chest, open'
FIELD = 'well.art.field'    # assets-src/ui-kit/binds.json: the redrawn well.art as nine slices (KIT 24)
FAMILIES = [('computer', 'wide', 'the computer', 1.0), ('upright_phone', 'phoneUpright', 'the upright phone', 0.5)]
ITEMS = [('longbow', 'the Longbow'), ('relic_gilded_spurs', 'the Gilded Spurs, a broad picture')]
WAYS = [('now', 'TODAY'), ('well', 'WAY 1: the redrawn well.art under the picture'), ('tall', 'WAY 2a: a taller tile'), ('side', 'WAY 2b: a long picture laid on its side'), ('both', 'WAYS 1 AND 2b together')]
TALLER = 1.5                # MINE: the taller tile is half again as high
LONG = 1.5                  # MINE: a picture this many times as high as wide is laid on its side
QUARTER = 90                # src/ui/layouts.ts `rotate`: degrees clockwise
ROOM = 24                   # px of the still shown about the card and the chest
STATUS = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'


def font(size):
    return ImageFont.truetype(str(FONT), size)


def shape_of(item):
    """The picture's own px that are not nothing: width, height."""
    box = Image.open(ITEMS_AT / f'{item}.webp').convert('RGBA').getchannel('A').getbbox()
    return box[2] - box[0], box[3] - box[1]


def find(elements, name):
    for e in elements:
        if e.get('name') == name: return e
        got = find(e.get('children') or [], name)
        if got: return got
    return None


def elements_of(family, way, item):
    els = copy.deepcopy(json.loads((LAYOUTS / f'{MOMENT}_{family}.json').read_text())['elements'])
    card, tile, art, name, chest = (find(els, n) for n in (CARD, TILE, ART, NAME, CHEST))
    art['picture'] = f'art/cache/{item}.webp'
    name['name_id'] = item
    if way in ('well', 'both'):
        for k in ('fill', 'stroke', 'stroke_w', 'cut', 'note'): tile.pop(k, None)
        tile['part'] = FIELD
    if way == 'tall':
        foot = tile['box'][1] + tile['box'][3]
        more = tile['box'][3] * (TALLER - 1)
        tile['box'][3] += more; art['box'][3] += more
        for child in card['children']:
            if child is not tile and child['box'][1] >= foot: child['box'][1] += more
        card['box'][3] += more
        over = card['box'][1] + card['box'][3] - chest['box'][1]
        if over > 0: chest['box'][1] += over
    if way in ('side', 'both'):
        w, h = shape_of(item)
        if h <= w * LONG: return None
        x, y, bw, bh = art['box']
        art['box'] = [x + (bw - bh) / 2, y + (bh - bw) / 2, bh, bw]
        art['rotate'] = QUARTER
    return els


def lay():
    WORK.mkdir(parents=True, exist_ok=True)
    for item, _ in ITEMS:
        for way, _ in WAYS:
            out = {}
            for family, _, _, _ in FAMILIES:
                els = elements_of(family, way, item)
                if els is not None: out[f'{MOMENT}_{family}'] = els
            if not out: print(f'{way} {item}: no file (the picture is not a long one)'); continue
            (WORK / f'lay_{way}_{item}.json').write_text(json.dumps(out))
            print(f'out/work/tile/lay_{way}_{item}.json')


def laid(family, way, item):
    """The picture's share of its tile, as contain lays it: (the picture's px wide, high, the tile's, the share)."""
    els = elements_of(family, way, item)
    tile, art = find(els, TILE), find(els, ART)
    w, h = shape_of(item)
    bw, bh = art['box'][2], art['box'][3]
    if art.get('rotate'): bw, bh, w, h = bh, bw, h, w
    k = min(bw / w, bh / h)
    return w * k, h * k, tile['box'][2], tile['box'][3], (w * k * h * k) / (tile['box'][2] * tile['box'][3])


def still(way, item, window):
    path = WORK / f'{way}_{item}' / 'chest' / f'{MOMENT}_{window}.png'
    if not path.exists(): raise SystemExit(f'the still {path.relative_to(ROOT)} is not drawn')
    return Image.open(path).convert('RGB')


def differ(a, b):
    d = np.abs(np.asarray(a).astype(np.int16) - np.asarray(b).astype(np.int16)).max(axis=2)
    if not d.any(): return 0, None
    ys, xs = np.nonzero(d)
    return int((d > 0).sum()), (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)


def wrapped(draw, words, f, width):
    lines, line = [], ''
    for w in words.split(' '):
        t = (line + ' ' + w).strip()
        if draw.textlength(t, font=f) <= width or not line: line = t
        else: lines.append(line); line = w
    return lines + [line]


def sheet(main, head):
    rows, said = [], []
    for family, window, called, shown in FAMILIES:
        layout = json.loads((LAYOUTS / f'{MOMENT}_{family}.json').read_text())['elements']
        for item, item_words in ITEMS:
            today = still('now', item, window)
            k = today.size[0] / layout[0]['box'][2]
            tall = elements_of(family, 'tall', item)
            card, chest = find(tall, CARD)['box'], find(tall, CHEST)['box']
            x0, y0 = min(card[0], chest[0]), find(tall, CARD)['box'][1] + find(tall, 'Greatsword seal')['box'][1]
            x1, y1 = max(card[0] + card[2], chest[0] + chest[2]), chest[1] + chest[3]
            crop = (max(0, round(x0 * k) - ROOM), max(0, round(y0 * k) - ROOM), min(today.size[0], round(x1 * k) + ROOM), min(today.size[1], round(y1 * k) + ROOM))
            pics, words = [], []
            for way, way_words in WAYS:
                if elements_of(family, way, item) is None:
                    pics.append((f'{way_words}: AS {"WAY 1" if way == "both" else "TODAY"} (this picture is not a long one)', None)); continue
                im = still(way, item, window)
                pw, ph, tw, th, share = laid(family, way, item)
                note = f'the picture {pw * k:.0f} x {ph * k:.0f} px in a tile of {tw * k:.0f} x {th * k:.0f}: {share * 100:.0f} percent of it'
                if way != 'now':
                    n, box = differ(today, im)
                    if not n: raise SystemExit(f'{family} {item} {way}: the still does not differ from today\'s: no sheet')
                    words.append(f'{way}: {n:,} px differ from today, in x {box[0]} to {box[2]}, y {box[1]} to {box[3]}')
                cut = im.crop(crop)
                if shown != 1.0: cut = cut.resize((round(cut.width * shown), round(cut.height * shown)), Image.LANCZOS)
                pics.append((f'{way_words}. {note}', cut))
            rows.append((f'{called.upper()}, {item_words} (still {today.size[0]} x {today.size[1]}; shown at {shown * 100:.0f} percent). MEASURED: {"; ".join(words)}.', pics))
            said.append(f'{family} {item}: {"; ".join(words)}')
    head_lines = [
        'ORDERED 12:00 PM: "the reward card\'s picture tile ...: a long thin picture like the Longbow stands small and dim in a bare brown field. Show two ways on a sheet (the redrawn well.art under the picture; a taller tile or the picture laid larger), computer and upright phone, with the Longbow and one broad picture".',
        f'WAY 1: the tile drawn as the kit\'s part {FIELD} (the redrawn well.art as nine slices, in the pack since KIT 24, drawn by no layout today). WAY 2a: the tile {TALLER} times as high, the card as much higher, its top kept; the chest under it moved down only by what the card would cover. WAY 2b: a picture more than {LONG} times as high as wide laid on its side in the same box. Both measures are MINE, for the look.',
        'In every drawing, TODAY\'s too, the card\'s picture and name are the item\'s of the row; the three lines under the name stay the carried moment\'s (the Greatsword\'s).']
    foot_lines = [
        f'Every still is painted by the game\'s own composer and painter from the source ({head}), the carried moment chest/chest_peak_one through the stills tool\'s trial (--lay): NOT a moment of the game. No layout is written, nothing of src/ is touched, nothing is built.',
        'MEASURED by this script before the sheet was written: every way\'s still differs from today\'s of the same item and window (the counts stand over each row). The picture\'s share of its tile is this script\'s arithmetic from the layout\'s boxes and the picture\'s own px: STATED.',
        STATUS]
    pad, gap, f_title, f_text, f_cap = 28, 16, font(34), font(19), font(17)
    cell = max(im.width for _, pics in rows for _, im in pics if im is not None)
    width = cell * len(WAYS) + gap * (len(WAYS) - 1) + 2 * pad
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    title = 'Dusk Knight: the reward card\'s picture tile, today and two ways. NOT APPROVED: a look, nothing built.'
    height = pad + len(wrapped(probe, title, f_title, width - 2 * pad)) * 44 + 8 + sum(len(wrapped(probe, l, f_text, width - 2 * pad)) * 26 + 8 for l in head_lines)
    for words, pics in rows:
        caps = max(len(wrapped(probe, t, f_cap, cell)) for t, _ in pics)
        height += len(wrapped(probe, words, f_text, width - 2 * pad)) * 26 + 6 + caps * 22 + 4 + max(im.height for _, im in pics if im is not None) + gap
    height += sum(len(wrapped(probe, l, f_text, width - 2 * pad)) * 26 + 6 for l in foot_lines) + pad
    out = Image.new('RGB', (width, height), (20, 18, 22))
    d = ImageDraw.Draw(out)
    y = pad
    for line in wrapped(probe, title, f_title, width - 2 * pad):
        d.text((pad, y), line, font=f_title, fill=(244, 236, 220)); y += 44
    y += 8
    for l in head_lines:
        for line in wrapped(probe, l, f_text, width - 2 * pad):
            d.text((pad, y), line, font=f_text, fill=(200, 194, 184)); y += 26
        y += 8
    for words, pics in rows:
        for line in wrapped(probe, words, f_text, width - 2 * pad):
            d.text((pad, y), line, font=f_text, fill=(244, 236, 220)); y += 26
        y += 6
        caps = max(len(wrapped(probe, t, f_cap, cell)) for t, _ in pics)
        for i, (t, im) in enumerate(pics):
            x = pad + i * (cell + gap)
            for j, line in enumerate(wrapped(probe, t, f_cap, cell)):
                d.text((x, y + j * 22), line, font=f_cap, fill=(226, 180, 90))
            if im is not None: out.paste(im, (x, y + caps * 22 + 4))
        y += caps * 22 + 4 + max(im.height for _, im in pics if im is not None) + gap
    for l in foot_lines:
        for line in wrapped(probe, l, f_text, width - 2 * pad):
            d.text((pad, y), line, font=f_text, fill=(200, 194, 184)); y += 26
        y += 6
    PROOF.mkdir(exist_ok=True)
    name = f'Dusk Knight - the reward card picture tile today and two ways, the Longbow and a broad picture, computer and upright phone, not approved, nothing built, {main} - {width}x{height}.webp'
    for q in (92, 88, 84, 80):
        out.save(PROOF / name, 'WEBP', quality=q, method=6)
        if (PROOF / name).stat().st_size < 2_900_000: break
    for line in said: print(line)
    print(f'WROTE {(PROOF / name).relative_to(ROOT)} {(PROOF / name).stat().st_size} B (WebP at quality {q})')


def main(argv):
    if argv[:1] == ['lay']: return lay()
    if argv[:1] == ['sheet'] and len(argv) == 3: return sheet(argv[1], argv[2])
    raise SystemExit(__doc__)


if __name__ == '__main__':
    main(sys.argv[1:])
