#!/usr/bin/env python3
"""The proof of Pause's three icons: each take beside the kit's nearest icons, at the game's size.

    python3 assets-src/ui-kit/proof_pause.py

Band 1: Pause's four buttons of the wide window (one design unit is one pixel there), each on the kit's own
plate at the layout's box, its icon at the layout's `icon_h`, its word in the kit's face at the layout's size
and in the ink the styles give it. Three icons are the takes, NOT APPROVED and used nowhere; the gear is the
kit's. Band 2: each take and the kit's nearest icons alone on the face of the plate, at that height. Under each
band the same pixels larger (the buttons twice, the icons alone three times), each pixel a square, nothing drawn again.

LAID BY THIS SCRIPT, NOT BY THE BINDER: the composer draws no icon beside a word yet (src/ui/compose.ts l.385:
"An icon beside words has no box here yet"). Here the icon stands before the word, the two centred together,
a quarter of the icon's height between them (a pick of this sheet's, the game's rule being not built).

Nothing is typed of the game: the boxes, heights and sizes are read from src/ui/layouts/pause by the node's
name, the inks from src/data/ui/styles.json, the words from src/data/text.json, the plates' caps from kit.json.
A kit icon this folder does not hold yet is read from the planning record on origin/main by `git show` (the
record is never checked out whole). Needs Pillow and git. Reads no clock and no random number.
"""
import io, json, os, re, subprocess
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'assets-src/ui-kit')
LAYOUT = os.path.join(ROOT, 'src/ui/layouts/pause/pause_build_computer.json')
RECORD = 'references/kit/parts/redraw/'
kit = json.load(open(os.path.join(SRC, 'kit.json')))
styles = json.load(open(os.path.join(ROOT, 'src/data/ui/styles.json')))
texts = json.load(open(os.path.join(ROOT, 'src/data/text.json')))
FACE = os.path.join(SRC, kit['fonts']['display']['file'])
PAPER, INK, FAINT = (24, 25, 28, 255), (236, 232, 220, 255), (160, 160, 150, 255)
TWICE, THRICE = 2, 3   # how much larger the lower row of a band is: the sheet's own measure
note, small, title = (ImageFont.truetype(FACE, s) for s in (20, 16, 30))

# The four buttons, by their node's name, and the icon each shows: a take, or the kit's own.
BUTTONS = [('RESUME', 'original/takes/icon_resume_t1.png', 'take 1, NOT APPROVED'),
           ('SETTINGS', 'icon.gear.png', "the kit's gear"),
           ('RESTART', 'original/takes/icon_restart_t1.png', 'take 1, NOT APPROVED'),
           ('LEAVE', 'original/takes/icon_quit_t1.png', 'take 1, NOT APPROVED')]
# Each take with the kit's nearest icons, on the plate of its button.
NEAR = [('RESUME', [('icon.resume, take 1', 'original/takes/icon_resume_t1.png'), ('icon.skip', 'icon.skip.png'), ('icon.banish', 'icon.banish.png'), ('icon.hold', 'icon.hold.png'), ('icon.reroll', 'icon.reroll.png')]),
        ('RESTART', [('icon.restart, take 1', 'original/takes/icon_restart_t1.png'), ('icon.turn', 'icon.turn.png'), ('icon.gear', 'icon.gear.png'), ('icon.back', 'icon.back.png')]),
        ('LEAVE', [('icon.quit, take 1', 'original/takes/icon_quit_t1.png'), ('icon.back', 'icon.back.png'), ('icon.portcullis', 'icon.portcullis.png'), ('icon.gear', 'icon.gear.png')])]


def nodes(n):
    if isinstance(n, dict):
        yield n
        for v in n.values():
            if isinstance(v, (dict, list)): yield from nodes(v)
    elif isinstance(n, list):
        for v in n: yield from nodes(v)


layout = json.load(open(LAYOUT))
node = lambda name: next(n for n in nodes(layout) if n.get('name') == name and 'icon' in n)


def word(key):
    for v in nodes(texts):
        if key in v and isinstance(v[key], str): return v[key]
    raise SystemExit(f'no text {key}')


def picture(path):
    """A file of this folder; a kit icon it does not hold yet comes from the planning record on origin/main."""
    for p in (os.path.join(SRC, path), os.path.join(SRC, 'original/redraw', path)):
        if os.path.exists(p): return Image.open(p).convert('RGBA')
    got = subprocess.run(['git', '-C', ROOT, 'show', f'origin/main:{RECORD}{path}'], capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(got)).convert('RGBA')


def icon(path, high):
    """A picture cut to what is drawn and reduced once, whole, to a height."""
    im = picture(path)
    im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox())
    h = max(1, round(high))
    return im.convert('RGBa').resize((max(1, round(im.width * h / im.height)), h), Image.LANCZOS).convert('RGBA')


def plate(part, w, h):
    """A plate of the kit at a box: its caps whole, its run stretched (the register's caps of kit.json)."""
    row = kit['rows'][part]
    im = picture(row['original'])
    k = h / im.height
    left, right = (round(c * k) for c in row['caps'])
    w, h = round(w), round(h)
    out = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    part_of = lambda box, size: im.crop(box).convert('RGBa').resize(size, Image.LANCZOS).convert('RGBA')
    out.alpha_composite(part_of((0, 0, row['caps'][0], im.height), (left, h)), (0, 0))
    out.alpha_composite(part_of((row['caps'][0], 0, im.width - row['caps'][1], im.height), (w - left - right, h)), (left, 0))
    out.alpha_composite(part_of((im.width - row['caps'][1], 0, im.width, im.height), (right, h)), (w - right, 0))
    return out


def ink(style):
    t = styles['treatments'][styles['styles'][style]['treatment']]
    return re.search(r'#[0-9a-fA-F]{6}', t.get('color') or t['fill']).group(0)


def button(name, path):
    n = node(name)
    _, _, w, h = n['box']
    g = plate(n['part'], w, h)
    pic = icon(path, n['icon_h'])
    font = ImageFont.truetype(FACE, round(n['size']))
    try: font.set_variation_by_axes([styles['styles'][n['style']]['weight']])
    except Exception: pass
    words = word(n['text_key'])
    d = ImageDraw.Draw(g)
    tw = d.textlength(words, font=font)
    gap = pic.height / 4
    x = (g.width - (pic.width + gap + tw)) / 2
    g.alpha_composite(pic, (round(x), round((g.height - pic.height) / 2)))
    d.text((x + pic.width + gap, g.height / 2), words, font=font, fill=ink(n['style']), anchor='lm')
    return g


def alone(name, path):
    """An icon at its button's height, on a piece of that button's plate (its run, no cap)."""
    n = node(name)
    pic = icon(path, n['icon_h'])
    row = kit['rows'][n['part']]
    im = picture(row['original'])
    run = im.crop((row['caps'][0], 0, im.width - row['caps'][1], im.height))
    h = round(n['box'][3]); w = max(pic.width + 2 * round(pic.height / 2), h)
    g = run.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')
    g.alpha_composite(pic, (round((w - pic.width) / 2), round((h - pic.height) / 2)))
    return g


def main():
    band1 = [(f"{name}: {what}", f"{node(name)['part']}, icon {node(name)['icon_h']:g} px high", button(name, path)) for name, path, what in BUTTONS]
    band2 = [(label, f"on {node(name)['part']}, {node(name)['icon_h']:g} px high", alone(name, path)) for name, group in NEAR for label, path in group]
    pad, gap = 32, 28
    d0 = ImageDraw.Draw(Image.new('RGBA', (8, 8)))
    wide = lambda c, times: max(c[2].width * times, round(d0.textlength(c[0], font=note)), round(d0.textlength(c[1], font=small)))
    rows = [(band1, 1), (band1, TWICE), (band2, 1), (band2, THRICE)]
    W = max(sum(wide(c, t) for c in cs) + gap * (len(cs) - 1) for cs, t in rows) + 2 * pad
    H = pad + 44 + 30 + sum(max(c[2].height for c in cs) * t + 76 for cs, t in rows) + pad
    sheet = Image.new('RGBA', (W, H), PAPER)
    d = ImageDraw.Draw(sheet)
    d.text((pad, pad), "Dusk Knight: Pause's three icons, one take each, NOT APPROVED, beside the kit's own. Rows 1 and 3: the game's size on the wide window.", font=title, fill=INK)
    d.text((pad, pad + 40), "Rows 2 and 4: the same pixels twice and three times. Laid by this sheet's script: the game's composer draws no icon beside a word yet.", font=note, fill=FAINT)
    y = pad + 44 + 30
    for cs, t in rows:
        x = pad
        r = max(c[2].height for c in cs) * t
        for c in cs:
            g = c[2] if t == 1 else c[2].resize((c[2].width * t, c[2].height * t), Image.NEAREST)
            cw = wide(c, t)
            sheet.alpha_composite(g, (round(x + (cw - g.width) / 2), round(y + (r - g.height) / 2)))
            d.text((x, y + r + 8), c[0], font=note, fill=INK)
            d.text((x, y + r + 34), c[1], font=small, fill=FAINT)
            x += cw + gap
        y += r + 76
    start = "Dusk Knight - kit icons, Pause's three takes"
    out = os.path.join(SRC, 'proof', f"{start} beside the kit's nearest icons at the game's size - {W}x{H}.png")
    for old in os.listdir(os.path.join(SRC, 'proof')):
        if old.startswith(start): os.remove(os.path.join(SRC, 'proof', old))
    sheet.convert('RGB').save(out, optimize=True)
    print(out)


main()
