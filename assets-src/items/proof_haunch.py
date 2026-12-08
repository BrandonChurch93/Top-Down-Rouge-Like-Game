#!/usr/bin/env python3
"""assets-src/items/proof_haunch.py: THE ROAST HAUNCH AS THE HEAL CARD'S PICTURE, the look sheets (the lead's order of
Dec 7, 2026, 7:02 PM MT: "A SHEET FIRST, nothing handed before my look: the Heal card in a Level Up hand, before and
after, in the four windows at true size, and once the card beside the pickup on the field"; his word of 7:14 PM MT:
"the Heal card ONCE at the films wide window size ... at true size").

EVERY PIXEL OF A STILL IS AS THE PAGE DREW IT: a sheet is plain crops of stills, laid beside each other with a line
of words over each; nothing is scaled and nothing is repainted. The stills are made by two tools of other owners, RUN
AS THEY STAND and not edited (the kit's tests/world/kit/stills.mjs, the floors' tests/world/floors/dev/walls-still.mjs),
each the tool's trial and NOT a moment of a ride. The steps, from the tree's root, one at a time:
  (on the tree BEFORE the recipe's change)
  node tests/world/kit/stills.mjs --source --out out/work/haunch/before level_up/hand_fallback_only
  (on the tree AFTER npm run art)
  node tests/world/kit/stills.mjs --source --window 3840x2160 --out out/work/haunch/after level_up/hand_fallback_only
  node tests/world/floors/dev/walls-still.mjs --windows wide,phoneUpright --things --kinds food --out out/work/haunch/field
  node tests/world/floors/dev/walls-still.mjs --windows wide --things --kinds food --rows 2.4 --packed --out out/work/haunch/field-wide
  python3 assets-src/items/proof_haunch.py <the tree's sha before> <the words for the tree after>
What is typed here and is not the game's: the margins of a crop, the size of the field's crop, the colours and the
height of a line of words (places on a sheet, no number of the game). Where a card lies on a still is read from the
page's own controls beside the still (`card:0`); where the pickup lies, from the floors' FACTS.json (the view, px per L).
It reads no clock and no random number.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2] if Path(__file__).resolve().parent.name == 'items' else Path('/home/user/workspace/dusk-knight')
WORK = ROOT / 'out/work/haunch'
OUT = ROOT / 'assets-src/items/proof'
MOMENT = 'hand_fallback_only'
WINDOWS = [('wide', 'the wide window 1920x1080'), ('ipad', 'the iPad 2048x1536'), ('phoneUpright', 'the upright phone 1179x2556'), ('phoneSideways', 'the sideways phone 2556x1179')]
FILM = '3840x2160'
BEFORE_SHA = sys.argv[1] if len(sys.argv) > 1 else 'UNKNOWN'
AFTER_WORDS = sys.argv[2] if len(sys.argv) > 2 else 'UNKNOWN'
MARGIN = 0.16          # of a card's height, around a crop of cards
FIELD = (640, 420)     # the field's crop, px of the still
LINE = 40              # a line of words, px
INK, PAPER, GREY = (236, 232, 222), (24, 24, 26), (96, 96, 96)
FONT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)


def still(folder, window):
    base = WORK / folder / 'level_up' / f'{MOMENT}_{window}'
    im = Image.open(f'{base}.png').convert('RGB')
    controls = json.load(open(f'{base}.controls.json'))['controls']
    return im, [c for c in controls if c['id'].startswith('card:')]


def band(im, cards, only=None):
    """The crop that holds the cards (or the one card) whole, with a margin; never past the still."""
    cs = cards if only is None else [cards[only]]
    m = round(MARGIN * max(c['height'] for c in cs))
    x0 = 0 if only is None else max(0, round(min(c['x'] for c in cs)) - m)
    x1 = im.width if only is None else min(im.width, round(max(c['x'] + c['width'] for c in cs)) + m)
    y0 = max(0, round(min(c['y'] for c in cs)) - m)
    y1 = min(im.height, round(max(c['y'] + c['height'] for c in cs)) + m)
    return im.crop((x0, y0, x1, y1))


def stack(rows, pad=12):
    """Rows of (words, picture) one under the other; a row may be a list of such pairs, laid side by side."""
    laid = []
    for row in rows:
        pairs = row if isinstance(row, list) else [row]
        w = sum(max(p.width, int(FONT.getlength(t)) + 2 * pad) for t, p in pairs) + pad * (len(pairs) - 1)
        h = LINE + max(p.height for _, p in pairs)
        laid.append((pairs, w, h))
    W = max(w for _, w, _ in laid) + 2 * pad
    H = sum(h for _, _, h in laid) + pad * (len(laid) + 1)
    sheet = Image.new('RGB', (W, H), PAPER)
    d = ImageDraw.Draw(sheet)
    y = pad
    for pairs, _, h in laid:
        x = pad
        for t, p in pairs:
            d.text((x, y + 8), t, fill=INK, font=FONT)
            sheet.paste(p, (x, y + LINE))
            x += max(p.width, int(FONT.getlength(t)) + 2 * pad) + pad
        y += h + pad
    return sheet


def save(sheet, what):
    OUT.mkdir(parents=True, exist_ok=True)
    name = f'Dusk Knight - {what} - {sheet.width}x{sheet.height}.png'
    for old in OUT.glob(f'Dusk Knight - {what} - *.png'):
        old.unlink()
    sheet.save(OUT / name, optimize=True)
    print(name, (OUT / name).stat().st_size)


def on_grey(path):
    im = Image.open(path).convert('RGBA')
    g = Image.new('RGBA', im.size, GREY + (255,))
    g.alpha_composite(im)
    return g.convert('RGB')


def field_crop(folder, window):
    facts = json.load(open(WORK / folder / 'FACTS.json'))
    s = next(s for s in facts['stills'] if s['window'] == window and s['kind'] == 'with things')
    im = Image.open(ROOT / s['file']).convert('RGB')
    q, v, k = s['things']['laid']['pickups'][0], s['held']['view'], s['held']['pxPerL']
    cx, cy = im.width / 2 + (q['x'] - v['x']) * k, im.height / 2 + (q['y'] - v['y']) * k
    x0 = min(max(0, round(cx - FIELD[0] / 2)), im.width - FIELD[0])
    y0 = min(max(0, round(cy - FIELD[1] / 2)), im.height - FIELD[1])
    return im.crop((x0, y0, x0 + FIELD[0], y0 + FIELD[1])), s


def main():
    after = {}
    for window, words in WINDOWS:
        b, bc = still('before', window)
        a, ac = still('after', window)
        after[window] = (a, ac)
        save(stack([(f'BEFORE, {words}, the hand at true size: the red heart vial of PA4 ({BEFORE_SHA})', band(b, bc)),
                    (f'AFTER, {words}, the hand at true size: the Roast Haunch ({AFTER_WORDS})', band(a, ac))]),
             f'Heal card in a Level Up hand before and after - {window} at true size')
    f, fc = still('after', FILM)
    save(stack([(f'AFTER, the film\'s wide window {FILM} (the wide layout doubled), the Heal card at true size: the cut at its largest', band(f, fc, 0))]),
         'Heal card with the Roast Haunch at the films wide window 3840x2160 at true size')
    rows = []
    for folder, window, words in [('field-wide', 'wide', 'the wide window 1920x1080'), ('field', 'phoneUpright', 'the upright phone 1179x2556')]:
        crop, s = field_crop(folder, window)
        a, ac = after[window]
        rows.append([(f'{words}: the Heal card, true size', band(a, ac, 0)),
                     (f'the pickup on the field, true size ({s["level"]}, tick {s["tick"]}, the floors\' dev still)', crop)])
    rows.append([('the card\'s file public/assets/items/pickup_heal.webp, 432x360, its own pixels on grey', on_grey(ROOT / 'public/assets/items/pickup_heal.webp')),
                 ('the field\'s frame assets-src/props-la1/pickup_food.png, 180x150, its own pixels on grey', on_grey(ROOT / 'assets-src/props-la1/pickup_food.png')),
                 ('BEFORE: the vial, 283x375, from the commit', on_grey(WORK / 'vial-before.webp'))])
    save(stack(rows), 'Heal card beside the Roast Haunch pickup on the field at true size')


main()
