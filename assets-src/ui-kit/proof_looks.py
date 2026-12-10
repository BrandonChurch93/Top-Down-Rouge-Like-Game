#!/usr/bin/env python3
"""THE LOOKS AFTER BUILD-52, three sheets made by script: one take each of the pointed divider and of the closed
front-view chest (RECIPE.md, Takes: divider_t1, chest_closed_t1, both OFFERED and bound to nothing), and the
picture field as a nine-slice cut by this script from the kit's own redrawn well.art (no take), each laid at the
game's size in the screen it is for, in the wide window and the upright phone, beside the nearest approved picture.

  node tests/world/kit/stills.mjs --whole __none__ boss_warning/warning_boss chest/chest_lands teach_captions/teach_first_chest_summary
  node tests/world/kit/stills.mjs --without "divider,rule before the kind word,rule after the kind word,picture tile" boss_warning/warning_boss teach_captions/teach_first_chest_summary
  python3 assets-src/ui-kit/proof_looks.py <tree's word>

THE OPEN CHEST'S LOOK (the lead's order of Dec 4, 2026, 7:47 AM MT; take chest_open_t1), a fourth sheet, made alone:

  node tests/world/kit/stills.mjs --whole __none__ chest/chest_summary_one chest/chest_lands
  node tests/world/kit/stills.mjs --without "Redraw (1),COLLECT" chest/chest_summary_one
  python3 assets-src/ui-kit/proof_looks.py <tree's word> open

NOT the game's painter and NOT a moment of the game where a panel says "laid by the sheet": the game binds none
of the three today. The first stills are the game's own, served from the source (the tool's `--whole` with a
part no layout holds: nothing changed); the second leave out what the game draws there today (the tool's
`--without`), and on those the sheet lays the offered picture in the box the layout gives, as the painter lays a
piece: whole, at its own shape, as large as the box holds, centred. Where the sheet lays it otherwise the panel
says how.

Every panel that sets the game as it is beside the same crop with the offered picture is a pair of two states:
the script PROVES each pair apart before it writes (not equal pixel for pixel), counts the px that differ, and
measures on the laid still itself the box of what differs; it stops where a pair is equal or where what differs
leaves the place the sheet claims. What it measured stands under each pair.

Nothing of the game is typed here: boxes, strokes and the window's unit are read from the layouts
(src/ui/layouts/), the well's cut from the picture itself. The grounds, the gaps, the margins of a crop and the
times of a zoom are the sheet's own. Not a test. Writes WebPs into assets-src/ui-kit/proof/, named with their size.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
AS_IS = os.path.join(ROOT, 'out', 'work', 'stills', 'kit-whole')
BARE = os.path.join(ROOT, 'out', 'work', 'stills', 'kit-without')
TAKES = os.path.join(HERE, 'original', 'takes')
WELL = os.path.join(HERE, 'original', 'redraw', 'well.art.normal.png')
ITEMS = os.path.join(ROOT, 'public', 'assets', 'items')
# The approved pictures, read out of the tree by `git show origin/main:<path>` into APPROVED_DIR (never checked out whole).
APPROVED_DIR = os.environ.get('APPROVED_DIR', '/tmp/appr')
APPROVED = {'UI17-1': 'ui17-1.png', 'UI13-1_m1': 'ui13-1_m1.png', 'UI13-1_m5': 'ui13-1_m5.png', 'UI13-3': 'ui13-3.png'}
WINDOWS = {'wide': ('computer', 'the wide window'), 'phoneUpright': ('upright_phone', 'the upright phone')}

# the sheet's own
PAD, GAP = 24, 18
GROUND, INK, FAINT, RULE = (24, 21, 19), (236, 226, 204), (160, 150, 132), (70, 62, 54)
WEBP = 90
ZOOM = 3
SEEN = 8            # an alpha a picture's drawn box counts from
FACE = os.path.join(HERE, 'fonts', 'Vollkorn-wght.ttf')


def font(size):
    return ImageFont.truetype(FACE, size) if os.path.exists(FACE) else ImageFont.load_default()


F_HEAD, F_TEXT, F_SMALL = font(30), font(19), font(16)


def layout(screen, shape):
    return json.load(open(os.path.join(ROOT, 'src', 'ui', 'layouts', f'{screen}_{shape}.json')))


def elements(tree):
    """Every element with its box from the layout's corner: (element, [x, y, w, h])."""
    out = []

    def walk(el, ox, oy):
        b = el.get('box') or [0, 0, 0, 0]
        box = [ox + b[0], oy + b[1], b[2], b[3]]
        out.append((el, box))
        for child in el.get('children', []):
            walk(child, box[0], box[1])

    for el in tree['elements']:
        walk(el, 0, 0)
    return out


def unit_of(tree, still):
    """How many px of the still one unit of the layout is: the layout's own whole box against the still's width."""
    whole = [el['box'] for el in tree['elements'] if el.get('box') and el['box'][0] == 0 and el['box'][1] == 0 and el.get('bleed')]
    assert whole, 'no element of the layout spans it'
    w, h = max(b[2] for b in whole), max(b[3] for b in whole)
    unit = still.width / w
    assert abs(still.height / h - unit) < 0.01, (still.size, w, h)
    return unit


def named(els, name):
    got = [(el, box) for el, box in els if el.get('name') == name]
    assert len(got) == 1, (name, len(got))
    return got[0]


def px(box, unit):
    return [box[0] * unit, box[1] * unit, box[2] * unit, box[3] * unit]


def drawn(img):
    """The picture cut to what is drawn of it."""
    a = np.array(img.convert('RGBA'))[:, :, 3]
    ys, xs = np.where(a > SEEN)
    return img.convert('RGBA').crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))


def runs_of(img):
    """The picture's parts along its length: the runs of columns that hold something drawn."""
    cols = (np.array(img)[:, :, 3] > SEEN).any(axis=0)
    runs, start = [], None
    for x, on in enumerate(cols):
        if on and start is None:
            start = x
        if not on and start is not None:
            runs.append((start, x)); start = None
    if start is not None:
        runs.append((start, len(cols)))
    return runs


def contain(img, box):
    """As the painter lays a piece: whole, at its own shape, as large as the box holds, centred. (picture, x, y)."""
    scale = min(box[2] / img.width, box[3] / img.height)
    return at_scale(img, box, scale)


def at_scale(img, box, scale):
    w, h = max(1, round(img.width * scale)), max(1, round(img.height * scale))
    return img.resize((w, h), Image.LANCZOS), round(box[0] + (box[2] - w) / 2), round(box[1] + (box[3] - h) / 2)


def lay(still, laid):
    out = still.convert('RGBA').copy()
    for img, x, y in laid:
        out.alpha_composite(img, (x, y))
    return out.convert('RGB')


def nine(img, cut, scale, box):
    """The picture as nine slices in the box (px): the corners keep their shape at `scale`, the runs are laid along."""
    w, h = round(box[2]), round(box[3])
    c = max(1, round(cut * scale))
    out = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    sx = [(0, cut, 0, c), (cut, img.width - cut, c, w - c), (img.width - cut, img.width, w - c, w)]
    sy = [(0, cut, 0, c), (cut, img.height - cut, c, h - c), (img.height - cut, img.height, h - c, h)]
    for x0, x1, dx0, dx1 in sx:
        for y0, y1, dy0, dy1 in sy:
            out.paste(img.crop((x0, y0, x1, y1)).resize((dx1 - dx0, dy1 - dy0), Image.LANCZOS), (dx0, dy0))
    return out, round(box[0]), round(box[1])


def apart(a, b, claim, what):
    """PROVES the two crops differ; the count of px that differ and their box, which must lie in `claim` (grown 2 px)."""
    assert a.size == b.size, (what, a.size, b.size)
    d = (np.array(a.convert('RGB')).astype(int) != np.array(b.convert('RGB')).astype(int)).any(axis=2)
    count = int(d.sum())
    assert count > 0, f'{what}: the two stills are equal pixel for pixel'
    ys, xs = np.where(d)
    box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
    if claim is not None:
        assert box[0] >= claim[0] - 2 and box[1] >= claim[1] - 2 and box[2] <= claim[2] + 2 and box[3] <= claim[3] + 2, (what, box, claim)
    return count, box


def zoom(img, box, times=ZOOM):
    return img.crop(tuple(round(v) for v in box)).resize((round(box[2] - box[0]) * times, round(box[3] - box[1]) * times), Image.NEAREST)


def panel(img, lines):
    """A picture with its words under it."""
    lines = [l for l in lines if l]
    widths = [ImageDraw.Draw(img).textlength(l, font=F_SMALL) for l in lines]
    w = max([img.width] + [int(x) + 2 for x in widths])
    out = Image.new('RGB', (w, img.height + 8 + 21 * len(lines)), GROUND)
    out.paste(img.convert('RGB'), (0, 0))
    d = ImageDraw.Draw(out)
    for i, l in enumerate(lines):
        d.text((0, img.height + 8 + 21 * i), l, font=F_SMALL, fill=INK if i == 0 else FAINT)
    return out


def row(panels, title):
    h = max(p.height for p in panels)
    w = sum(p.width for p in panels) + GAP * (len(panels) - 1)
    out = Image.new('RGB', (w, h + 34), GROUND)
    ImageDraw.Draw(out).text((0, 0), title, font=F_TEXT, fill=INK)
    x = 0
    for p in panels:
        out.paste(p, (x, 34)); x += p.width + GAP
    return out


def sheet(rows, heading, notes, name):
    w = max([r.width for r in rows] + [int(ImageDraw.Draw(rows[0]).textlength(n, font=F_SMALL)) for n in notes] + [int(ImageDraw.Draw(rows[0]).textlength(heading, font=F_HEAD))]) + 2 * PAD
    h = PAD + 44 + 22 * len(notes) + 10 + sum(r.height + GAP + 12 for r in rows) + PAD
    out = Image.new('RGB', (w, h), GROUND)
    d = ImageDraw.Draw(out)
    d.text((PAD, PAD), heading, font=F_HEAD, fill=INK)
    y = PAD + 44
    for n in notes:
        d.text((PAD, y), n, font=F_SMALL, fill=FAINT); y += 22
    y += 10
    for r in rows:
        d.line((PAD, y, w - PAD, y), fill=RULE); y += 12
        out.paste(r, (PAD, y)); y += r.height + GAP
    path = os.path.join(HERE, 'proof', f'Dusk Knight - {name} - {out.width}x{out.height}.webp')
    for old in os.listdir(os.path.join(HERE, 'proof')):
        if old.startswith(f'Dusk Knight - {name} - '):
            os.remove(os.path.join(HERE, 'proof', old))
    out.save(path, 'WEBP', quality=WEBP, method=6)
    print(f'{os.path.relpath(path, ROOT)}  {os.path.getsize(path)} bytes')
    return path


def approved(key, box):
    img = Image.open(os.path.join(APPROVED_DIR, APPROVED[key])).convert('RGB')
    return img.crop(box), img.size


def still(folder, moment, window):
    return Image.open(os.path.join(folder, f'{moment}_{window}.png')).convert('RGB')


def grown(box, by, size):
    return (max(0, round(box[0] - by)), max(0, round(box[1] - by)), min(size[0], round(box[0] + box[2] + by)), min(size[1], round(box[1] + box[3] + by)))


def within(box, crop):
    """A box of the still in the px of a crop of it."""
    return (box[0] - crop[0], box[1] - crop[1], box[0] + box[2] - crop[0], box[1] + box[3] - crop[1])


# ---------------------------------------------------------------- 1. the pointed divider
def divider_sheet(word):
    take = Image.open(os.path.join(TAKES, 'divider_t1.png'))
    whole = drawn(take)
    parts = runs_of(whole)
    assert len(parts) == 3, f'the take holds {len(parts)} parts along its length, not an arm, a star and an arm'
    arms = [drawn(whole.crop((parts[0][0], 0, parts[0][1], whole.height))), drawn(whole.crop((parts[2][0], 0, parts[2][1], whole.height)))]
    rows = []
    for window, (shape, said) in WINDOWS.items():
        # the boss warning: an arm in the place of each plain rule, at the rule's own length, centred on its line
        tree = layout('boss_warning/warning_boss', shape)
        as_is, bare = still(AS_IS, 'boss_warning/warning_boss', window), still(BARE, 'boss_warning/warning_boss', window)
        unit = unit_of(tree, as_is)
        els = elements(tree)
        banner = px(named(els, 'boss warning banner')[1], unit)
        rules = [px(named(els, n)[1], unit) for n in ('rule before the kind word', 'rule after the kind word')]
        laid = [at_scale(arm, r, r[2] / arm.width) for arm, r in zip(arms, rules)]
        with_take = lay(bare, laid)
        crop = grown(banner, 12 * unit, as_is.size)
        a, b = as_is.crop(crop), with_take.crop(crop)
        span = (rules[0][0] - crop[0], min(y for _, _, y in laid) - crop[1], rules[1][0] + rules[1][2] - crop[0], max(y + i.height for i, _, y in laid) - crop[1])
        count, box = apart(a, b, span, f'the boss warning, {window}')
        arm_px = laid[0][0].size
        near = grown([rules[0][0], rules[0][1] - 6 * unit, rules[1][0] + rules[1][2] - rules[0][0], 12 * unit], 4 * unit, as_is.size)
        times = round(ZOOM / unit)                                   # a zoom only where the window's px are the layout's own
        rows.append(row([
            panel(a, ['AS THE GAME IS: a plain rule by code each side of the kind word', f'each rule {rules[0][2]:.0f} x {rules[0][3]:.0f} px ({rules[0][2] / unit:g} x {rules[0][3] / unit:g} of the layout)']),
            panel(b, ['THE TAKE, laid by the sheet: one arm in each rule\'s place, its point outward', f'MEASURED on this still: each arm {arm_px[0]} x {arm_px[1]} px; {count} px differ, in {box[2] - box[0]} x {box[3] - box[1]} px']),
        ] + ([] if times <= 1 else [
            panel(zoom(as_is, near, times), [f'as the game is, x{times}']),
            panel(zoom(with_take, near, times), [f'the take, x{times}']),
        ]), f'{said}, {as_is.width} x {as_is.height}: the boss warning (boss_warning/warning_boss), at the game\'s own px'))

        # the lesson card's rule: the kit's faulted divider today; the take whole in the same box, and at the box's width
        tree = layout('teach_captions/teach_first_chest_summary', shape)
        as_is, bare = still(AS_IS, 'teach_captions/teach_first_chest_summary', window), still(BARE, 'teach_captions/teach_first_chest_summary', window)
        unit = unit_of(tree, as_is)
        els = elements(tree)
        card = px(named(els, 'Greatsword card')[1], unit)
        rule = px(named(els, 'Greatsword rule')[1], unit)
        crop = grown(card, 6 * unit, as_is.size)
        # the bare still also leaves the picture tile out: only the rule's own band is taken from it
        band = grown(rule, rule[3] * 2, as_is.size)
        ground = as_is.copy(); ground.paste(bare.crop(band), band[:2])
        in_box = lay(ground, [contain(whole, rule)])
        wide_one = at_scale(whole, rule, rule[2] / whole.width)
        at_width = lay(ground, [wide_one])
        a, b, c = as_is.crop(crop), in_box.crop(crop), at_width.crop(crop)
        n1, b1 = apart(a, b, within(band, crop), f'the card\'s rule in its box, {window}')
        n2, b2 = apart(a, c, within(band, crop), f'the card\'s rule at the box\'s width, {window}')
        n3, _ = apart(b, c, None, f'the two ways of laying the take, {window}')
        got = contain(whole, rule)[0].size
        rows.append(row([
            panel(a, ['AS THE GAME IS: the kit\'s first divider (status fault) as a piece in the rule\'s box', f'the box {rule[2]:.0f} x {rule[3]:.0f} px ({rule[2] / unit:g} x {rule[3] / unit:g} of the layout)']),
            panel(b, ['THE TAKE, laid by the sheet as a piece in the same box', f'MEASURED: {got[0]} x {got[1]} px; {n1} px differ from the game\'s, in {b1[2] - b1[0]} x {b1[3] - b1[1]} px']),
            panel(c, ['THE TAKE, laid by the sheet at the box\'s width (taller than the box: the layout\'s to grant)', f'MEASURED: {wide_one[0].width} x {wide_one[0].height} px; {n2} px differ from the game\'s; {n3} from the panel before']),
        ], f'{said}: the lesson card\'s rule (teach_captions/teach_first_chest_summary, the first card), at the game\'s own px'))
    ref, size = approved('UI17-1', (100, 90, 720, 290))
    ref3, size3 = approved('UI13-3', (500, 40, 1170, 200))
    rows.append(row([
        panel(ref, ['APPROVED UI17-1, the rule under its title', f'a crop at its own px of the {size[0]} x {size[1]} picture']),
        panel(ref3, ['APPROVED UI13-3, the rule under TREASURE', f'a crop at its own px of the {size3[0]} x {size3[1]} picture']),
        panel(Image.alpha_composite(Image.new('RGBA', (whole.width // 2 + 40, whole.height // 2 + 40), GROUND + (255,)), _centre(whole.resize((whole.width // 2, whole.height // 2), Image.LANCZOS), 20)),
              ['THE TAKE divider_t1 alone, at half its own px', f'drawn {whole.width} x {whole.height} px of {take.width} x {take.height}; an arm {arms[0].width} x {arms[0].height}, the star {parts[1][1] - parts[1][0]} px long']),
    ], 'The nearest approved pictures, and the take alone'))
    return sheet(rows, 'The pointed divider: one take, laid at the game\'s size (OFFERED, bound to nothing)', [
        f'Take divider_t1, generated by a machine (generate_image, gpt_image_2_6_flare), not approved. Made by assets-src/ui-kit/proof_looks.py on {word}.',
        'Left of each pair: the game\'s own still, served from the source. Right: the same still with the take laid by this sheet where the layout\'s box is; not the game\'s painter.',
        'Each pair was proven apart by the script before the sheet was written; the sizes under a panel are measured on the laid still.',
    ], 'The pointed divider, one take at game size')


def _centre(img, pad):
    out = Image.new('RGBA', (img.width + 2 * pad, img.height + 2 * pad), (0, 0, 0, 0))
    out.paste(img, (pad, pad))
    return out


# ---------------------------------------------------------------- 2. the closed front-view chest
def chest_sheet(word):
    take = Image.open(os.path.join(TAKES, 'chest_closed_t1.png'))
    chest = drawn(take)
    rows = []
    for window, (shape, said) in WINDOWS.items():
        tree = layout('chest/chest_lands', shape)
        as_is = still(AS_IS, 'chest/chest_lands', window)
        unit = unit_of(tree, as_is)
        el, box = named(elements(tree), 'chest, closed')
        box = px(box, unit)
        got = contain(chest, box)
        with_take = lay(as_is, [got])
        crop = grown(box, 150 * unit if window == 'wide' else 60 * unit, as_is.size)
        a, b = as_is.crop(crop), with_take.crop(crop)
        count, d = apart(a, b, within(box, crop), f'the chest screen, {window}')
        lit = np.array(a.crop(tuple(round(v) for v in within(box, crop)))).reshape(-1, 3).max(axis=0)
        rows.append(row([
            panel(a, [f'AS THE GAME IS: the layout names {el["picture"]}; no such picture is in the game', f'MEASURED: the box {box[2]:.0f} x {box[3]:.0f} px ({box[2] / unit:g} x {box[3] / unit:g} of the layout) holds nothing brighter than {tuple(int(v) for v in lit)}']),
            panel(b, ['THE TAKE, laid by the sheet as a piece in the layout\'s box', f'MEASURED on this still: the chest {got[0].width} x {got[0].height} px; {count} px differ, in {d[2] - d[0]} x {d[3] - d[1]} px']),
        ], f'{said}, {as_is.width} x {as_is.height}: the chest screen as the chest lands (chest/chest_lands), at the game\'s own px'))
    ref, size = approved('UI13-1_m1', (480, 430, 1180, 900))
    half = chest.resize((chest.width // 2, chest.height // 2), Image.LANCZOS)
    rows.append(row([
        panel(ref, ['APPROVED UI13-1_m1, the chest as it lands', f'a crop at its own px of the {size[0]} x {size[1]} picture']),
        panel(Image.alpha_composite(Image.new('RGBA', (half.width + 40, half.height + 40), GROUND + (255,)), _centre(half, 20)),
              ['THE TAKE chest_closed_t1 alone, at half its own px', f'drawn {chest.width} x {chest.height} px of {take.width} x {take.height}']),
    ], 'The nearest approved picture, and the take alone'))
    return sheet(rows, 'The closed chest, seen from the front: one take, laid at the game\'s size (OFFERED, bound to nothing)', [
        f'Take chest_closed_t1, generated by a machine (generate_image, gpt_image_2_6_flare), not approved. Made by assets-src/ui-kit/proof_looks.py on {word}.',
        'Left of each pair: the game\'s own still, served from the source. Right: the same still with the take laid by this sheet in the layout\'s box; not the game\'s painter.',
        'Each pair was proven apart by the script before the sheet was written; the sizes under a panel are measured on the laid still.',
    ], 'The closed front-view chest, one take at game size')


# ---------------------------------------------------------------- 2b. the open front-view chest
def open_chest_sheet(word):
    """The open chest's look (RECIPE.md, Takes: chest_open_t1), laid in the box of `chest, open` of the summary.
    Grounds: `stills.mjs --whole __none__ chest/chest_summary_one` (the game as it is) and
    `stills.mjs --without "Redraw (1),COLLECT" chest/chest_summary_one` (the plates the layout draws AFTER the chest
    left out): the take is laid on the second and the plates' own pixels of the first are put back over it."""
    moment = 'chest/chest_summary_one'
    take = Image.open(os.path.join(TAKES, 'chest_open_t1.png'))
    chest = drawn(take)
    shut_take = Image.open(os.path.join(TAKES, 'chest_closed_t1.png'))
    shut = drawn(shut_take)
    rows, widths = [], []
    for window, (shape, said) in WINDOWS.items():
        tree = layout(moment, shape)
        as_is, bare = still(AS_IS, moment, window), still(BARE, moment, window)
        unit = unit_of(tree, as_is)
        el, box = named(elements(tree), 'chest, open')
        box = px(box, unit)
        got = contain(chest, box)
        under = np.array(lay(bare, [got]))
        was, ground = np.array(as_is), np.array(bare)
        later = (was != ground).any(axis=2)                      # what the layout draws after the chest
        under[later] = was[later]
        with_take = Image.fromarray(under)
        crop = grown(box, 150 * unit if window == 'wide' else 60 * unit, as_is.size)
        a, b = as_is.crop(crop), with_take.crop(crop)
        count, d = apart(a, b, within(box, crop), f'the summary, {window}')
        x0, y0, x1, y1 = (round(v) for v in (box[0], box[1], box[0] + box[2], box[1] + box[3]))
        free = ~later[y0:y1, x0:x1]
        lit = was[y0:y1, x0:x1][free].max(axis=0)
        over = int(later[got[2]:got[2] + got[0].height, got[1]:got[1] + got[0].width].sum())
        lands_tree = layout('chest/chest_lands', shape)
        lands_box = px(named(elements(lands_tree), 'chest, closed')[1], unit)
        shut_got = contain(shut, lands_box)
        widths.append(f'{said}: the closed chest in the box of chest/chest_lands {shut_got[0].width} x {shut_got[0].height} px, the open one in the box of {moment} {got[0].width} x {got[0].height} px')
        rows.append(row([
            panel(a, [f'AS THE GAME IS: the layout names {el["picture"]}; no such picture is in the game', f'MEASURED: the box {box[2]:.0f} x {box[3]:.0f} px ({box[2] / unit:g} x {box[3] / unit:g} of the layout), where no later plate lies, holds nothing brighter than {tuple(int(v) for v in lit)}']),
            panel(b, ['THE TAKE, laid by the sheet as a piece in the layout\'s box, under the plates the layout draws after it', f'MEASURED on this still: the chest {got[0].width} x {got[0].height} px; {count} px differ, in {d[2] - d[0]} x {d[3] - d[1]} px; {over} px of it lie under a later plate']),
        ], f'{said}, {as_is.width} x {as_is.height}: the chest\'s summary of one item ({moment}), at the game\'s own px'))
    ref, size = approved('UI13-1_m5', (480, 400, 1190, 930))
    half = chest.resize((chest.width // 2, chest.height // 2), Image.LANCZOS)
    shut_half = shut.resize((shut.width // 2, shut.height // 2), Image.LANCZOS)

    def alone(img):
        return Image.alpha_composite(Image.new('RGBA', (img.width + 40, img.height + 40), GROUND + (255,)), _centre(img, 20))

    rows.append(row([
        panel(ref, ['APPROVED UI13-1_m5, the open chest of the summary', f'a crop at its own px of the {size[0]} x {size[1]} picture']),
        panel(alone(half), ['THE TAKE chest_open_t1 alone, at half its own px', f'drawn {chest.width} x {chest.height} px of {take.width} x {take.height}']),
        panel(alone(shut_half), ['The closed chest, take chest_closed_t1, at half its own px', f'drawn {shut.width} x {shut.height} px of {shut_take.width} x {shut_take.height}; it was passed into the call']),
    ], 'The nearest approved picture, the take alone, and the closed chest it was made from'))
    return sheet(rows, 'The open chest, seen from the front: one take, laid at the game\'s size (OFFERED, bound to nothing)', [
        f'Take chest_open_t1, generated by a machine (generate_image, gpt_image_2_6_flare), not approved. Made by assets-src/ui-kit/proof_looks.py on {word}.',
        'Left of each pair: the game\'s own still, served from the source. Right: the same still with the take laid by this sheet in the layout\'s box; not the game\'s painter.',
        'Each pair was proven apart by the script before the sheet was written; the sizes under a panel are measured on the laid still.',
        'MEASURED, the two chests as pieces in the layouts\' own boxes: ' + '; '.join(widths) + '.',
    ], 'The open front-view chest, one take at game size')


# ---------------------------------------------------------------- 2c. the open chest's lid rimmed in iron
def lid_sheet(word):
    """The open chest's lid as the take gave it (rimmed in gold) beside the piece as pieces/make.py makes it now
    (`iron_lid`: the rim's colour set to the iron of the chest's body; BUILD-53, point 11 (a)). The first is built
    here from the take: its alpha lifted, cut to its drawn box, laid where the piece's own drawn box is; nothing
    else. Grounds for the game's size: the stills of the open chest's sheet (above)."""
    moment = 'chest/chest_summary_one'
    after = Image.open(os.path.join(HERE, 'pieces', 'chest.front.open.png')).convert('RGBA')
    shut = Image.open(os.path.join(HERE, 'pieces', 'chest.front.closed.png')).convert('RGBA')
    take = Image.open(os.path.join(TAKES, 'chest_open_t1.png')).convert('RGBA')
    take.putalpha(take.getchannel('A').point(lambda v: 255 if v >= 250 else v))
    cut = drawn(take)
    place = Image.fromarray(((np.array(after)[..., 3] > SEEN) * 255).astype(np.uint8)).getbbox()
    assert (place[2] - place[0], place[3] - place[1]) == cut.size, (place, cut.size)
    before = Image.new('RGBA', after.size, (0, 0, 0, 0))
    before.paste(cut, (place[0], place[1]))
    was, now = np.array(before), np.array(after)
    # PROVEN before a word is written: the alpha is the take's own, the colours differ, and only above the lid's neck.
    assert (was[..., 3] == now[..., 3]).all(), 'the alpha of the piece is not the take\'s lifted alpha'
    differ = (was[..., :3] != now[..., :3]).any(axis=2) & (now[..., 3] > 0)
    count = int(differ.sum())
    assert count > 0, 'the piece is the take, pixel for pixel: nothing was mended'
    ys, xs = np.where(differ)
    shape = now[..., 3] > 127
    wide = shape.sum(axis=1)
    widest = int(wide.argmax())
    neck = widest // 2 + int(wide[widest // 2:widest].argmin())
    assert int(ys.max()) < neck, (int(ys.max()), neck)
    assert not differ[neck:].any()

    def gold_share(px):
        """The share of the lid's outline band (12 px deep along the rows and the columns, above the neck) that is
        gold: its greatest channel at least 140, its least under half of it. The test's own measure, written again."""
        inside = np.pad(shape, 12, constant_values=False)
        near = np.zeros_like(shape)
        for d in range(-12, 13):
            near |= ~inside[12:-12, 12 + d:inside.shape[1] - 12 + d]
        rows = np.pad(near, ((12, 12), (0, 0)), constant_values=True)
        band = np.zeros_like(shape)
        for d in range(-12, 13):
            band |= rows[12 + d:rows.shape[0] - 12 + d]
        band &= shape
        band[neck:] = False
        most, least = px[..., :3].max(axis=2).astype(int), px[..., :3].min(axis=2).astype(int)
        return float(((most >= 140) & (least * 2 < most) & band).sum() / band.sum())

    g0, g1 = gold_share(was), gold_share(now)
    assert g1 < 0.05 < g0, (g0, g1)

    def alone(img, times=0.5):
        img = img.resize((round(img.width * times), round(img.height * times)), Image.LANCZOS)
        return Image.alpha_composite(Image.new('RGBA', (img.width + 40, img.height + 40), GROUND + (255,)), _centre(img, 20))

    rows = [row([
        panel(alone(shut), ['The closed chest, the piece chest.front.closed, at half its own px', f'{shut.width} x {shut.height} px; its lid is banded in iron']),
        panel(alone(before), ['THE OPEN CHEST AS THE TAKE GAVE IT, at half its own px', f'MEASURED: {g0 * 100:.1f}% of the lid\'s outline band is gold']),
        panel(alone(after), ['THE PIECE NOW, chest.front.open: the lid\'s rim in iron, by script', f'MEASURED: {g1 * 100:.1f}% of that band is gold; {count} px differ, in x {int(xs.min())} to {int(xs.max())}, y {int(ys.min())} to {int(ys.max())}, all above the neck (row {neck}); no alpha differs']),
    ], f'The two pieces and the open chest before the mending ({after.width} px wide each, the body at one scale)')]
    pairs = []
    for said, box in (('the lid\'s left corner and its clasp', (80, 0, 640, 200)), ('the left hinge block, on the body\'s back rim', (80, 290, 380, 480))):
        a, b = alone(before.crop(box), 1.5), alone(after.crop(box), 1.5)
        n, _ = apart(a, b, None, said)
        pairs += [panel(a, [f'As the take gave it: {said}', 'one and a half times its own px']), panel(b, ['The piece now', f'{n} px of this panel differ'])]
    rows.append(row(pairs, 'Near: the rim, its corner block, its clasp and a hinge block; the wood, the straps, the inner wall and the body\'s rim are the take\'s own pixels'))
    for window, (shape_name, said) in WINDOWS.items():
        tree = layout(moment, shape_name)
        as_is, bare = still(AS_IS, moment, window), still(BARE, moment, window)
        unit = unit_of(tree, as_is)
        box = px(named(elements(tree), 'chest, open')[1], unit)
        later = (np.array(as_is) != np.array(bare)).any(axis=2)
        laid = []
        for piece in (before, after):
            got = contain(piece, box)
            under = np.array(lay(bare, [got]))
            under[later] = np.array(as_is)[later]
            laid.append((Image.fromarray(under), got))
        crop = grown(box, 150 * unit if window == 'wide' else 60 * unit, as_is.size)
        a, b = laid[0][0].crop(crop), laid[1][0].crop(crop)
        n, d = apart(a, b, within(box, crop), f'the lid in the summary, {window}')
        got = laid[1][1][0]
        rows.append(row([
            panel(a, ['The open chest as the take gave it, laid by the sheet as a piece in the layout\'s box', f'the piece {got.width} x {got.height} px in the box {box[2]:.0f} x {box[3]:.0f} px']),
            panel(b, ['THE PIECE NOW, laid the same way, under the plates the layout draws after it', f'MEASURED on this still: {n} px differ, in {d[2] - d[0]} x {d[3] - d[1]} px, inside the chest\'s box']),
        ], f'{said}, {as_is.width} x {as_is.height}: the chest\'s summary of one item ({moment}), at the game\'s own px'))
    return sheet(rows, 'The open chest\'s lid, rimmed in iron by script, beside the lid as the take gave it (WORKING LOOK, NOT APPROVED)', [
        f'Take chest_open_t1, generated by a machine (generate_image, gpt_image_2_6_flare), not approved, offered to Brandon. No take was made for the mending. Made by assets-src/ui-kit/proof_looks.py on {word}.',
        'The mending (assets-src/ui-kit/pieces/make.py, iron_lid): the colour of the lid\'s rim, corner blocks, clasp and hinge blocks is set to the iron of the chest\'s own body, tone for tone; no alpha, no shape.',
        'Each pair was proven apart by the script before the sheet was written; what differs was counted and placed on the pictures themselves. The game\'s stills: not the game\'s painter, the piece is laid by the sheet.',
        'No layout names the piece yet: where the chest stands in the game is the screens\' agent\'s to lay.',
    ], 'The open chest\'s lid rimmed in iron by script, beside the take\'s')


# ---------------------------------------------------------------- 3. the picture field as a nine-slice
def well_rim(img):
    """Read from the picture itself: how far its cut corner reaches, and how thick its rim is at the middle of its left side."""
    a = np.array(img.convert('RGBA'))
    corner = int(np.argmax(a[0, :, 3] > SEEN))                       # the first drawn px of the top row
    mid = a[img.height // 2, :, :3].astype(int)
    field = mid[img.width // 8]                                      # the field, well inside the rim
    rim = next(x for x in range(img.width // 8, 0, -1) if np.abs(mid[x] - field).sum() > 60) + 1   # the last px that is not the field's
    return corner, rim


def nine_sheet(word):
    well = Image.open(WELL).convert('RGBA')
    corner, rim = well_rim(well)
    cut = corner + rim                                                # a corner slice holds the whole cut corner and the rim behind it
    rows = []
    for window, (shape, said) in WINDOWS.items():
        tree = layout('teach_captions/teach_first_chest_summary', shape)
        as_is, bare = still(AS_IS, 'teach_captions/teach_first_chest_summary', window), still(BARE, 'teach_captions/teach_first_chest_summary', window)
        unit = unit_of(tree, as_is)
        els = elements(tree)
        card = px(named(els, 'Greatsword card')[1], unit)
        el, tile = named(els, 'Greatsword picture tile')
        art_el, art = named(els, 'Greatsword art')
        tile, art = px(tile, unit), px(art, unit)
        scale = el['stroke_w'] * unit / rim                          # the rim as thick as the layout's own line by code
        field = nine(well, cut, scale, tile)
        picture = Image.open(os.path.join(ITEMS, os.path.basename(art_el['picture']))).convert('RGBA')
        ground = as_is.copy(); band = grown(tile, 2, as_is.size); ground.paste(bare.crop(band), band[:2])
        with_nine = lay(ground, [field, contain(picture, art)])
        crop = grown([card[0], card[1], card[2], tile[1] + tile[3] - card[1] + 60 * unit], 6 * unit, as_is.size)
        a, b = as_is.crop(crop), with_nine.crop(crop)
        count, d = apart(a, b, within(band, crop), f'the lesson card\'s picture field, {window}')
        # measured on the laid still: the field's own box, by where the bare still and the laid one part
        _, own = apart(ground.crop(band), with_nine.crop(band), None, f'the nine-slice against the bare card, {window}')
        near = (round(tile[0] - 4 * unit), round(tile[1] - 4 * unit), round(tile[0] + 30 * unit), round(tile[1] + 22 * unit))
        rows.append(row([
            panel(a, ['AS THE GAME IS: the field by code in well.art\'s colours', f'the box {tile[2]:.0f} x {tile[3]:.0f} px ({tile[2] / unit:g} x {tile[3] / unit:g} of the layout), line {el["stroke_w"]:g}, cut {el["cut"]:g}']),
            panel(b, ['WELL.ART AS NINE SLICES, laid by the sheet in the same box', f'MEASURED on this still: the field {own[2] - own[0]} x {own[3] - own[1]} px; {count} px differ from the game\'s']),
            panel(zoom(as_is, near, ZOOM + 1), [f'as the game is, a corner x{ZOOM + 1}']),
            panel(zoom(with_nine, near, ZOOM + 1), [f'nine slices, a corner x{ZOOM + 1}', f'a corner slice {cut} px of the picture drawn {max(1, round(cut * scale))} px']),
        ], f'{said}, {as_is.width} x {as_is.height}: the lesson card (teach_captions/teach_first_chest_summary, the first card), at the game\'s own px'))
    ref, size = approved('UI13-3', (380, 190, 1290, 540))
    half = well.resize((well.width // 2, well.height // 2), Image.LANCZOS)
    rows.append(row([
        panel(ref, ['APPROVED UI13-3, the picture fields of the chest\'s three items', f'a crop at its own px of the {size[0]} x {size[1]} picture']),
        panel(half.convert('RGB'), ['The kit\'s redrawn well.art, one fixed shape, at half its own px', f'{well.width} x {well.height} px; READ from it: the cut corner reaches {corner} px, the rim is {rim} px thick']),
    ], 'The nearest approved picture, and the picture the slices are cut from'))
    return sheet(rows, 'The picture field as a nine-slice: cut by script from the kit\'s own well.art, NO take (a proposal, bound to nothing)', [
        f'Nothing generated: the nine slices are cut by this script from assets-src/ui-kit/original/redraw/well.art.normal.png. Made by assets-src/ui-kit/proof_looks.py on {word}.',
        'Left of each pair: the game\'s own still, served from the source. Right: the same still with the field laid by this sheet as nine slices and the item\'s own picture laid over it in the layout\'s box.',
        'The corners keep their shape, the rim drawn as thick as the layout\'s own line; the runs and the field are stretched along. Each pair was proven apart by the script before the sheet was written.',
    ], 'The picture field as a nine-slice, by script')


# ---------------------------------------------------------------- 4. the field's states, by the game's own painter
AS = os.path.join(ROOT, 'out', 'work', 'stills', 'kit-as')
AS_LINE = os.path.join(ROOT, 'out', 'work', 'stills', 'kit-as-line')
STATES_MOMENT = 'outfitter/owned_equip'
STATES = [('tile look Knight\'s Plate', 'well.art.field', 'the field'), ('tile look Borderland Keep', 'well.art.field.locked', 'locked'), ('tile look Tourney Champion', 'well.art.field.chosen', 'chosen')]
STATE_WINDOWS = {'wide': ('computer', 'the wide window'), 'ipad': ('ipad', 'the iPad'), 'phoneUpright': ('upright_phone', 'the upright phone')}
# One still more, asked by the lead (9:57 AM MT, Dec 4): on the upright phone the chosen tile is out of sight at
# STATES_MOMENT, so the same three panels at a moment of the same screen where it is in sight.
PHONE_MOMENT = 'outfitter/tab_horse_cloth'
PHONE_STATES = [None, ('tile look Midnight Chevrons', 'well.art.field.locked', 'locked'), ('tile look Crimson Sunbursts', 'well.art.field.chosen', 'chosen')]
PHONE_WINDOWS = {'phoneUpright': STATE_WINDOWS['phoneUpright']}


def differ(a, b):
    """The px that differ between two stills and their box, or (0, None) where they are equal."""
    d = (np.array(a).astype(int) != np.array(b).astype(int)).any(axis=2)
    if not d.any():
        return 0, None
    ys, xs = np.where(d)
    return int(d.sum()), (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)


def states_sheet(word, moment=None, states=None, windows=None, title=None, name=None):
    """The field and its two states on the Outfitter's tiles, drawn by the game's own painter (stills.mjs --as)."""
    moment, states, windows = moment or STATES_MOMENT, states or STATES, windows or STATE_WINDOWS
    said_of = '. '.join(f'{s[2][0].upper()}{s[2][1:]}: {s[0].replace("tile look ", "")}' for s in states if s) + '.'
    laid_rows = [s[1] for s in states if s]
    rows_said, how_many = ', '.join(laid_rows[:-1]) + ' and ' + laid_rows[-1], {2: 'two', 3: 'three'}[len(laid_rows)]
    rows = []
    for window, (shape, said) in windows.items():
        tree = layout(moment, shape)
        as_is, laid, lined = still(AS_IS, moment, window), still(AS, moment, window), still(AS_LINE, moment, window)
        unit = unit_of(tree, as_is)
        els = elements(tree)
        tile_el, tile = named(els, states[2][0])
        rim_el = next(c for c in tile_el['children'] if 'gold rim' in c.get('name', ''))
        want = (round(tile[2] * unit), round(tile[3] * unit))            # the layout's own size of a tile, in px of this still
        # PROVEN apart before anything is written: the game as it is against the parts laid, and where the chosen
        # tile is in sight, its rim at the tile's line against its rim at the gold line's.
        count, box = differ(as_is, laid)
        assert count > 0, f'{window}: the stills with the parts laid equal the game\'s pixel for pixel'
        more, chosen = differ(laid, lined)
        crop = grown([box[0], box[1], box[2] - box[0], box[3] - box[1]], 10 * unit, as_is.size)
        lines_b = [f'MEASURED: {count} px differ from the game\'s, all inside {box[2] - box[0]} x {box[3] - box[1]} px at {box[0]}, {box[1]}']
        panels = [
            panel(as_is.crop(crop), ['AS THE GAME IS: the tiles\' rim and ground by code', f'a tile {want[0]} x {want[1]} px ({tile[2]:g} x {tile[3]:g} of the layout), line {tile_el["stroke_w"]:g}, the gold line {rim_el["stroke_w"]:g}']),
            panel(laid.crop(crop), [f'THE {how_many.upper()} ROWS LAID by the game\'s painter, each rim at the tile\'s line'] + lines_b),
        ]
        if chosen is not None:
            got = (chosen[2] - chosen[0], chosen[3] - chosen[1])
            # the place the sheet claims: what differs is the chosen tile and nothing else, the layout's size to 2 px
            assert abs(got[0] - want[0]) <= 2 and abs(got[1] - want[1]) <= 2, (window, got, want)
            panels.append(panel(lined.crop(crop), ['THE CHOSEN RIM AS THICK AS TODAY\'S GOLD LINE (the element\'s own slice_pt)', f'MEASURED: {more} px differ from the panel to the left, all inside {got[0]} x {got[1]} px at {chosen[0]}, {chosen[1]}: the chosen tile, {want[0]} x {want[1]} by the layout']))
            near = grown([chosen[0], chosen[1], got[0] * 0.42, got[1]], 3 * unit, as_is.size)
            times = max(2, round(ZOOM * 1.0 / unit)) if unit < 1.5 else 2
            zooms = [panel(zoom(img, near, times), [f'{what}, x{times}']) for img, what in ((as_is, 'the chosen tile as the game is'), (laid, 'chosen, the rim at the tile\'s line'), (lined, 'chosen, the rim at the gold line\'s'))]
        else:
            zooms = []
            panels[1] = panel(laid.crop(crop), ['THE FIELD AND LOCKED LAID by the game\'s painter (the chosen tile is out of sight at this moment)'] + lines_b)
        rows.append(row(panels, f'{said}, {as_is.width} x {as_is.height}: the Outfitter ({moment}), at the game\'s own px. {said_of}'))
        if zooms:
            rows.append(row(zooms, f'{said}: the chosen tile\'s left end'))
    wells = [(Image.open(os.path.join(HERE, 'original', 'redraw', f'well.art.{n}.png')).convert('RGBA'), n) for n in ('normal', 'chosen', 'locked')] if states is STATES else []
    rows.append(row([panel(Image.alpha_composite(Image.new('RGBA', (w.width // 2, w.height // 2), GROUND + (255,)), w.resize((w.width // 2, w.height // 2), Image.LANCZOS)).convert('RGB'), [f'well.art.{n}.png, at half its own px', f'{w.width} x {w.height} px']) for w, n in wells], 'The three pictures the rows are cut from: the kit\'s own redrawn tiles, one fixed shape each, not judged') if wells else row([panel(Image.new('RGB', (8, 8), GROUND), ['The pictures the rows are cut from stand on the sheet of the wide rows (The picture field\'s states chosen and locked as nine slices, by the game\'s painter).'])], 'The same rows, the same pictures: one still more, where the chosen tile is in sight on the upright phone'))
    return sheet(rows, title or 'The picture field and its states chosen and locked, as nine slices on the Outfitter\'s tiles: drawn by the game\'s own painter', [
        f'Nothing generated, no pixel made: the rows {rows_said} lay the kit\'s own tiles as frames with their own centre. NOT APPROVED. Made by assets-src/ui-kit/proof_looks.py on {word}.',
        f'The stills are the tool\'s trial, NOT a moment of the game: tests/world/kit/stills.mjs --as answers {how_many} elements of the layout with the part in place of the rim and ground by code, and the game\'s painter draws them.',
        f'Only those {how_many} tiles are changed; every other tile stays by code, so the two ways stand side by side in one still. Each pair of stills was proven apart by the script before the sheet was written.',
    ], name or 'The picture field\'s states chosen and locked as nine slices, by the game\'s painter')


def states_phone_sheet(word):
    """The same panels on the upright phone at a moment where the chosen tile is in sight."""
    return states_sheet(word, PHONE_MOMENT, PHONE_STATES, PHONE_WINDOWS,
                        'The picture field\'s states chosen and locked on the upright phone, the chosen tile in sight: drawn by the game\'s own painter',
                        'The picture field\'s states chosen and locked on the upright phone, by the game\'s painter')


def main():
    word = sys.argv[1] if len(sys.argv) > 1 else 'a tree not named'
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    # The second word names the sheets to make; with none, the three of the first look. `open`: the open chest's alone;
    # `lid`: the open chest's lid rimmed in iron beside the take's (the same stills as `open`).
    sheets = {'divider': divider_sheet, 'chest': chest_sheet, 'nine': nine_sheet, 'open': open_chest_sheet, 'lid': lid_sheet, 'states': states_sheet, 'states_phone': states_phone_sheet}
    for name in (sys.argv[2].split(',') if len(sys.argv) > 2 else ['divider', 'chest', 'nine']):
        sheets[name](word)


if __name__ == '__main__':
    main()
