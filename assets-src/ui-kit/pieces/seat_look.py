"""A LOOK AT THE SEAT'S WORDS, BY SCRIPT (KIT 41). NOT A STILL OF THE GAME: the game's painter is the third screens
helper's (src/ui/paint.ts, src/ui/seat.ts) and lays the seat from the same words; this sheet is the kit's own
pictures laid by those words so the words can be looked at before the painter reads them.

Run from the repo's root, after the kit is made (it reads the pack's register and pictures):

  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/pieces/seat_look.py <folder>

It writes one sheet into <folder> and prints its name. Every plate the carried layouts of the Main Menu lay a
seat's note on (src/ui/layouts/main_menu/, the layouts at Text 100), in the px of its own window (the layout's box
times the window's px a pt, src/data/ui/rules.json), TWICE: at the left as the seat's words stood BEFORE (no
`across_least`: the seat a share of the plate's height alone; no `rule_edge`), at the right as the register's row
`button.seat` says now. Nothing here is a number of the game: the boxes, the words' sizes and the icons' are read by
name from the layouts, the words from src/data/text.json, the seat's words from the register.

What is NOT the game's: the word is set by Pillow in the kit's face at the layout's size, cream, with no treatment,
where the painter's rule lays it (its own room while that is clear of the rule, else the room after the rule); the
line under a word (LEVEL SELECT's) is not drawn.

IT PROVES THE TWO DIFFER before it writes the sheet (the lead's rule for a sheet of two states side by side): each
pair is compared byte for byte (red, green, blue and alpha of every px), the count that differ is printed, and a pair that does not differ where the words
say it must (the seat grows, or the rule has an edge) stops the script with no sheet written.
"""
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[3]
PACK = ROOT / 'public/assets/ui'
LAYOUTS = ROOT / 'src/ui/layouts/main_menu'
ROW = 'button.seat'
NOTE = 'STAND-IN on `'
# The windows whose layouts lay the note, and the layouts read: those at Text 100 (no `_t125`, `_t150` in the name).
SCALED = ('_t125', '_t150')
# The sheet's own look: its ground, its labels, the room between things, in px of the sheet.
GROUND = '#2b2f36'
LABEL = '#ffeb9c'
SMALL = '#d9d0bd'
WORD = '#f4ecd8'
PAD = 24
LABEL_PX = 22
SMALL_PX = 16
WEIGHT = 700
# The lead's rule: a proof over 2 MB is JPEG or WebP.
PNG_MOST = 2_000_000
WEBP_QUALITY = 95


def font(size):
    f = ImageFont.truetype(str(PACK / 'fonts/Vollkorn-wght.ttf'), max(1, round(size)))
    f.set_variation_by_axes([WEIGHT])
    return f


def find(tree, key):
    if isinstance(tree, dict):
        if key in tree:
            return tree[key]
        for v in tree.values():
            got = find(v, key)
            if got is not None:
                return got
    return None


def places(parts, seat):
    """Every distinct seated plate of the Main Menu's layouts at Text 100, by window."""
    shapes = json.loads((ROOT / 'src/data/ui/rules.json').read_text())['shapes']
    text = json.loads((ROOT / 'src/data/text.json').read_text())
    out = {}
    for path in sorted(LAYOUTS.glob('*.json')):
        if path.name == 'MANIFEST.json' or any(s in path.stem for s in SCALED):
            continue
        doc = json.loads(path.read_text())
        px = shapes[doc['shape']]['px_per_pt']

        def walk(e):
            if e.get('note', '').startswith(NOTE) and e.get('part') in seat['on']:
                for c in [e] + e.get('children', []):
                    if c.get('icon') in seat['icons']:
                        own = c['box'] if c is not e else [0, 0, e['box'][2], e['box'][3]]
                        key = (doc['shape'], e['part'], e['box'][2] * px, e['box'][3] * px, c['icon'], c['size'] * px, find(text, c['text_key']), (own[1] + own[3] / 2) * px)
                        out.setdefault(key[:4], key)
            for c in e.get('children', []) or []:
                walk(c)

        for e in doc.get('elements', []):
            walk(e)
    return [out[k] for k in sorted(out)]


def plate(parts, name, w, h):
    """A plate drawn w by h from its picture: its two ends at the plate's height, its run between them."""
    src = Image.open(PACK / parts[name]['file']).convert('RGBA')
    sw, sh = src.size
    cl, cr = parts[name]['caps']
    l, r = round(cl * h / sh), round(cr * h / sh)
    out = Image.new('RGBA', (w, h))
    out.paste(src.crop((0, 0, cl, sh)).resize((l, h), Image.LANCZOS), (0, 0))
    out.paste(src.crop((sw - cr, 0, sw, sh)).resize((r, h), Image.LANCZOS), (w - r, 0))
    out.paste(src.crop((cl, 0, sw - cr, sh)).resize((w - l - r, h), Image.LANCZOS), (l, 0))
    return out


def fade(width, height, paint):
    """A paint `linear-gradient(#0000,#rrggbb,#0000)` in a box: its colour whole at the middle row, clear at both ends."""
    rgb = paint.split(',')[1].strip()
    colour = tuple(int(rgb[i:i + 2], 16) for i in (1, 3, 5))
    im = Image.new('RGBA', (width, height))
    for y in range(height):
        a = 1 - abs((y + 0.5) / height * 2 - 1)
        for x in range(width):
            im.putpixel((x, y), (*colour, round(255 * a)))
    return im


def laid(parts, seat, place, now):
    """One plate with its seat: by the words as they stood before (`now` False) or as the row says now."""
    _, name, w, h, icon, size, word, word_mid = place
    w, h = round(w), round(h)
    out = plate(parts, name, w, h)
    k = max(1.0, seat['across_least'] * w / (seat['across'] * h)) if now else 1.0
    across = seat['across'] * h * k
    middle = seat['in'] * h * k
    socket = Image.open(PACK / parts[ROW]['file']).convert('RGBA')
    socket = socket.resize((round(across), round(across * socket.size[1] / socket.size[0])), Image.LANCZOS)
    out.alpha_composite(socket, (round(middle - socket.size[0] / 2), round(h / 2 - socket.size[1] / 2)))
    pic = Image.open(PACK / parts[icon]['file']).convert('RGBA')
    side = seat['icon'] * across
    s = side / max(pic.size)
    pic = pic.resize((max(1, round(pic.size[0] * s)), max(1, round(pic.size[1] * s))), Image.LANCZOS)
    out.alpha_composite(pic, (round(middle - pic.size[0] / 2), round(h / 2 - pic.size[1] / 2)))
    rule_mid = seat['rule_in'] * h * k
    tall = round(seat['rule_tall'] * h)
    thick = max(1, round(seat['rule_thick'] * h * k))
    reach = thick
    if now:
        reach = max(1, round(seat['rule_edge_thick'] * h * k))
        out.alpha_composite(fade(reach, tall, seat['rule_edge']), (round(rule_mid - reach / 2), round(h / 2 - tall / 2)))
    out.alpha_composite(fade(thick, tall, seat['rule_fill']), (round(rule_mid - thick / 2), round(h / 2 - tall / 2)))
    # The word's room is after the RULE and the gap: the edge under the rule moves no word.
    start = rule_mid + thick / 2 + seat['gap'] * h * k
    f = font(size)
    d = ImageDraw.Draw(out)
    width = d.textlength(word, font=f)
    own = (w - width) / 2
    x = own if own >= start else max(start, start + (w - start - width) / 2)
    d.text((x, word_mid), word, font=f, fill=WORD, anchor='lm')
    return out, {'k': k, 'socket': across, 'icon': side, 'left': middle - across / 2, 'rule': thick}


def main():
    folder = Path(sys.argv[1])
    parts = json.loads((PACK / 'kit/register.json').read_text())['parts']
    seat = parts[ROW]['seat']
    rows = []
    for place in places(parts, seat):
        before, was = laid(parts, seat, place, False)
        after, said = laid(parts, seat, place, True)
        differ = sum(1 for a, b in zip(before.tobytes('raw', 'RGBA')[0::1], after.tobytes('raw', 'RGBA')[0::1]) if a != b)
        print(f'seat_look: {place[0]} {place[1]} {round(place[2])}x{round(place[3])}: {differ} bytes of {before.size[0] * before.size[1] * 4} differ; k {said["k"]:.3f}')
        if differ == 0:
            sys.exit(f'seat_look: {place[:4]}: the two do not differ; no sheet written')
        rows.append((place, before, was, after, said))
    wide = max(r[1].size[0] for r in rows)
    high = sum(r[1].size[1] + SMALL_PX + PAD * 2 for r in rows) + PAD * 2 + LABEL_PX
    sheet = Image.new('RGBA', (PAD * 3 + wide * 2, high), GROUND)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, PAD), 'BEFORE: the seat a share of the plate\'s height alone, the rule gold alone', font=font(LABEL_PX), fill=LABEL)
    d.text((PAD * 2 + wide, PAD), f'NOW: across_least {seat["across_least"]} of the plate\'s width, the rule on rule_edge, {seat["rule_edge_thick"]} wide', font=font(LABEL_PX), fill=LABEL)
    y = PAD * 2 + LABEL_PX
    for place, before, was, after, said in rows:
        for x, im, m in ((PAD, before, was), (PAD * 2 + wide, after, said)):
            d.text((x, y), f'{place[0]}, {place[1]} {im.size[0]}x{im.size[1]} px: k {m["k"]:.2f}, socket {m["socket"]:.1f} px, icon {m["icon"]:.1f} px, socket\'s left edge {m["left"]:.1f} px from the tip, rule {m["rule"]} px', font=font(SMALL_PX), fill=SMALL)
            sheet.alpha_composite(im, (x, y + SMALL_PX + PAD // 2))
        y += before.size[1] + SMALL_PX + PAD * 2
    stem = f'Dusk Knight - KIT 41 the seat\'s words before and now, a look by script from the kit\'s pictures, not a still of the game - {sheet.size[0]}x{sheet.size[1]}'
    folder.mkdir(parents=True, exist_ok=True)
    # A proof over PNG_MOST bytes is kept as WebP (the lead's rule for proofs).
    name = stem + '.png'
    sheet.convert('RGB').save(folder / name, optimize=True)
    if (folder / name).stat().st_size > PNG_MOST:
        (folder / name).unlink()
        name = stem + '.webp'
        sheet.convert('RGB').save(folder / name, quality=WEBP_QUALITY, method=6)
    print('seat_look:', len(rows), 'pairs, each proved to differ; written', folder / name, (folder / name).stat().st_size, 'B')


if __name__ == '__main__':
    main()
