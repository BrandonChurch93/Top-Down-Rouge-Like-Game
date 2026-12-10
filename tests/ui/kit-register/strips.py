"""A PICTURE WRITTEN AS THE STRIPS OF ITS BAND (kit/REQUESTS.md R210, line 1): the one packed file, read and written.

A row of the register that carries `strips` {left, top, right, bottom} keeps every number of the WHOLE picture
(`size`, `slice`, `bleed`, ...) and names ONE file, the pack, which holds the band alone: the middle the four
strips leave is clear on the whole (the kit's tool proves that before it packs) and is not stored.

THE PACK, for a whole picture W by H px and strips l, t, r, b (px in from the picture's four edges), S = H - t - b,
a = APRON:
  the top strip     the whole's box (0, 0, W, t)          stands upright at the pack's (a, a)
  the bottom strip  the whole's box (0, H - b, W, b)      stands upright under it, at (a, t + 3a)
  the left strip    the whole's box (0, t, l, S)          lies turned under that, at (a, t + b + 5a), S wide, l high
  the right strip   the whole's box (W - r, t, r, S)      lies turned under that, at (a, t + b + l + 7a)
  the pack is max(W, S) + 2a wide and t + b + l + r + 8a high.
A side strip lies TURNED A QUARTER WITH THE CLOCK, the turn of a row with `turned` (the file's right is the read
picture's top): its top end at the pack's right, its outer or inner left side at the pack's top.
Each strip carries an APRON of a px about it: the px of the whole picture that stand beside it, and beyond the
picture's edge the edge's own px again (what a picture drawn whole reads beyond its edge), so that a crop drawn
larger than painted reads at its edge what the whole picture reads there: no seam shows where two strips meet
and the outer px of the band are drawn as before. A strip of no thickness is stored as its apron alone.

`src/ui/kit-register.ts` (`stripBoxes`) lays by the same boxes; tests/ui/kit-register/strips.test.ts holds the two
to each other. The readers of the kit's pictures (tests/ui/frame-faces.py, tests/ui/fit/part-edges.py) open a
picture by `whole_of`, so a packed row is measured as the whole it stands for.
"""
from PIL import Image

APRON = 1
SIDES = ('left', 'top', 'right', 'bottom')


def is_strips(strips, size):
    """Four whole lengths, none under nothing, that leave a middle or none: the word as a row may carry it."""
    if not isinstance(strips, dict) or any(not isinstance(strips.get(s), int) or isinstance(strips.get(s), bool) or strips[s] < 0 for s in SIDES):
        return False
    return strips['left'] + strips['right'] <= size[0] and strips['top'] + strips['bottom'] <= size[1] and any(strips[s] > 0 for s in SIDES)


def boxes(size, strips):
    """The four strips, each (name, its box in the whole, its box in the pack with no apron, turned), and the pack's size."""
    w, h = size
    l, t, r, b = (strips[s] for s in SIDES)
    s, a = h - t - b, APRON
    rows = [
        ('top', (0, 0, w, t), (a, a, w, t), False),
        ('bottom', (0, h - b, w, b), (a, t + 3 * a, w, b), False),
        ('left', (0, t, l, s), (a, t + b + 5 * a, s, l), True),
        ('right', (w - r, t, r, s), (a, t + b + l + 7 * a, s, r), True),
    ]
    return rows, (max(w, s) + 2 * a, t + b + l + r + 8 * a)


def pack(whole, strips):
    """The pack of a whole picture. Raises where the middle the strips leave is not clear: nothing painted is lost."""
    whole = whole.convert('RGBA')
    rows, size = boxes(whole.size, strips)
    w, h = whole.size
    l, t, r, b = (strips[s] for s in SIDES)
    if w - l - r > 0 and h - t - b > 0:
        middle = whole.crop((l, t, w - r, h - b)).getchannel('A')
        if middle.getextrema()[1] != 0:
            raise ValueError('the middle the strips leave is not clear')
    a = APRON
    # The whole picture with its own edge px drawn out an apron wide about it: rows first, then columns (the corners with them).
    wide = Image.new('RGBA', (w + 2 * a, h + 2 * a), (0, 0, 0, 0))
    wide.paste(whole, (a, a))
    for k in range(a):
        wide.paste(whole.crop((0, 0, w, 1)), (a, k))
        wide.paste(whole.crop((0, h - 1, w, h)), (a, h + a + k))
    for k in range(a):
        wide.paste(wide.crop((a, 0, a + 1, h + 2 * a)), (k, 0))
        wide.paste(wide.crop((w + a - 1, 0, w + a, h + 2 * a)), (w + a + k, 0))
    out = Image.new('RGBA', size, (0, 0, 0, 0))
    for _name, (x, y, bw, bh), (px, py, _pw, _ph), turned in rows:
        # The strip with its apron about it.
        cut = wide.crop((x, y, x + bw + 2 * a, y + bh + 2 * a))
        if turned:
            cut = cut.transpose(Image.ROTATE_270)
        out.paste(cut, (px - a, py - a))
    return out


def unpack(packed, size, strips):
    """The whole picture a pack stands for: the four strips at their places, the middle clear."""
    packed = packed.convert('RGBA')
    rows, pack_size = boxes(size, strips)
    if tuple(packed.size) != tuple(pack_size):
        raise ValueError(f'the pack is {packed.size[0]} by {packed.size[1]} px and its row tells {pack_size[0]} by {pack_size[1]}')
    out = Image.new('RGBA', tuple(size), (0, 0, 0, 0))
    for _name, (x, y, bw, bh), (px, py, pw, ph), turned in rows:
        if bw <= 0 or bh <= 0:
            continue
        cut = packed.crop((px, py, px + pw, py + ph))
        if turned:
            cut = cut.transpose(Image.ROTATE_90)
        out.paste(cut, (x, y))
    return out


def whole_of(path, row):
    """A row's picture as the whole it stands for: the file itself, or the pack of a row with `strips` unpacked."""
    im = Image.open(path)
    strips = row.get('strips')
    if strips is None:
        return im
    if not is_strips(strips, row['size']):
        raise ValueError('the row carries `strips` that are no four whole lengths inside its size')
    return unpack(im, row['size'], strips)


def reach(whole):
    """The strips of a whole picture whose middle is clear: the largest clear box grown from the picture's middle
    px, side by side a px at a time, and how far its four sides stand in from the picture's edges. None where
    the middle px itself is painted. An offer to the kit's tool, which proves the middle clear on the whole in
    assets-src; `pack` refuses whatever leaves paint in the middle."""
    alpha = whole.convert('RGBA').getchannel('A')
    w, h = alpha.size
    x0, y0 = w // 2, h // 2
    if alpha.getpixel((x0, y0)) != 0:
        return None
    x1, y1 = x0 + 1, y0 + 1
    clear = lambda box: alpha.crop(box).getbbox() is None
    grown = True
    while grown:
        grown = False
        if x0 > 0 and clear((x0 - 1, y0, x0, y1)): x0, grown = x0 - 1, True
        if x1 < w and clear((x1, y0, x1 + 1, y1)): x1, grown = x1 + 1, True
        if y0 > 0 and clear((x0, y0 - 1, x1, y0)): y0, grown = y0 - 1, True
        if y1 < h and clear((x0, y1, x1, y1 + 1)): y1, grown = y1 + 1, True
    return {'left': x0, 'top': y0, 'right': w - x1, 'bottom': h - y1}
