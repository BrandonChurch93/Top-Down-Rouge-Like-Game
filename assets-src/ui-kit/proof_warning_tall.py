#!/usr/bin/env python3
"""KIT 47, a sheet for the lead's ruling: THE TWO-LINE WARNING PLATE beside the one-line plate of today.

    python3 assets-src/ui-kit/proof_warning_tall.py            the sheet under proof/, and its measures
    python3 assets-src/ui-kit/proof_warning_tall.py --measure  the measures alone, nothing written

The lead's order of Dec 5, 2026, 7:55 PM MT: "a taller plate of the same family for each of the two files, made
by the kits own composer from the KEPT plates pieces (corners, studs, edges, the red field), no new painting if
the pieces allow it ... its record names the rooms: the names room for TWO lines at the names full size, and the
kind words room wide enough for the longest kind word of the data at the size BOSS has today, the hairlines moved
out to it ... A SHEET FIRST, before the files are handed in: the one-line plate and your taller plate side by
side at 100 percent in the four windows with the three longest names and DREAD BOSS and BOSS on them, the
lettering laid by hand for the sheet; with the plates height in each window." And of 8:05 PM MT: "both plates in
four windows at 100 percent with DREAD SKULL-BANNER / WARCHIEF on two lines, one short name on one line on the
plate of today beside it, and the kind words DREAD BOSS and BOSS."

NOTHING IS GENERATED AND NO PICTURE OF THE KIT IS CHANGED BY THIS SCRIPT. The taller plate is the kept plate
(the row `banner.danger` of kit.json, its redrawn original) with rows of its own middle laid in: the rows
between the upper studs' shade and the lower studs, walked down and up again so that every row lies beside the
row it lay beside in the take (`taller`). The corners, the four studs, the two long edges and the field are the
take's own px; nothing is stretched and nothing is painted.

THE ROOMS (`rooms`), in px of the picture, as px IN from its four sides (so they hold at any run), as the third
screens helper reads them (his mail of Dec 5, 2026, 8:00 and 8:12 PM MT: a word on one line is judged by its
width and centred on its room's middle; a name on two lines is also fitted to its room's height):
  studs  the four studs' boxes, the gold of each and the dark line round it, MEASURED on the take (`studs`);
  name   left and right: a stud's far edge and half a stud more, so a line level with a stud is clear of it;
         top: where the name's line stands today in the window whose type is largest against the plate; high
         enough for the plate's lines (1, or 2) at full size in that window;
  kind   under the name's room, as high as the kind word's line is in the window where it is highest against
         the plate; left and right: the least that leaves a rule of today's length and gap clear of a stud in
         every window, which holds the longest kind word of the data at full size on today's narrowest plate.
The taller picture's height follows from them: the name's two lines, the kind word's line, and under it what
the one-line plate leaves under its own kind word in that window.

THE LETTERING IS LAID BY HAND (Pillow, the kit's face at the layouts' sizes, the styles' treatments read from
src/data/ui/styles.json: the base under, the light edge, the ramp from the line's top to its foot; no shadow's
blur): the binding in src/ui/compose.ts is the third screens helper's and is not built. A STILL OF THE GAME IT
IS NOT. The ground is a flat colour of the sheet, not the field. The names are the three widest on two lines of
the helper's list (his mail of 7:59 PM MT) and the layouts' own sample name; the kind words are read from
src/data/text.json. Reads no clock and no random number. Needs Pillow, numpy and scipy.
"""
import json
import math
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFont
from scipy import ndimage

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
LAYOUTS = ROOT / 'src/ui/layouts/boss_warning'
PART = 'banner.danger'
TALL = 'banner.danger.tall'
# The judged windows (config/showcase.json) and the family of layouts each is given.
WINDOWS = (('wide', 'computer'), ('ipad', 'ipad'), ('phoneSideways', 'sideways_phone'), ('phoneUpright', 'upright_phone'))
FILES = ('warning_boss', 'warning_giant')
# The elements of a warning's layout, by their names.
PLATE, NAME, KIND, RULE = 'boss warning banner', 'boss name in capitals', 'boss kind', 'rule before the kind word'
# The names of the sheet: the three widest on two lines (the helper's list, every window's first), broken where
# his rule breaks them (at a space, the widest line the least); and the layouts' own sample, one line.
LONG = (('DREAD SKULL-BANNER', 'WARCHIEF'), ('DREAD', 'SIEGE-BREAKER OGRE'), ('DREAD', 'WOLFMOTHER THANE'))
KINDS = ('run.boss.kind_boss', 'run.boss.kind_dread')
KIND_KEYS = 'run.boss.kind_'   # every kind word of the data is a text of this start
# The sheet's own look, px of the sheet: none is a number of the game.
SHEET, GROUND, LABEL, FAINT = '#23262c', '#55603f', '#ffeb9c', '#b9bcc4'
ROOM_INK = {'name': '#7fe7ff', 'kind': '#ffffff', 'studs': '#ffe14d'}
PAD, GAP, TEXT, SMALL, HEAD = 28, 26, 19, 16, 30
# The take's own measures: what is field (red well over green and blue) and what is gold.
SOLID, FIELD_RED, FIELD_OTHER, GOLD_FROM = 250, 60, 32, 45

kit = json.loads((HERE / 'kit.json').read_text())
styles = json.loads((ROOT / 'src/data/ui/styles.json').read_text())
texts = json.loads((ROOT / 'src/data/text.json').read_text())
judged = json.loads((ROOT / 'config/showcase.json').read_text())['windows']
FACE = str(HERE / kit['fonts']['display']['file'])


def keys_from(start):
    out = []
    def walk(n):
        if isinstance(n, dict):
            for k, v in n.items():
                if isinstance(v, str) and k.startswith(start): out.append(k)
                else: walk(v)
    walk(texts)
    return sorted(set(out))


ALL_KINDS = keys_from(KIND_KEYS)


def word(key):
    def walk(n):
        if isinstance(n, dict):
            if isinstance(n.get(key), str): return n[key]
            for v in n.values():
                got = walk(v)
                if got is not None: return got
        return None
    got = walk(texts)
    if got is None: raise SystemExit(f'proof_warning_tall: no text {key}')
    return got


def take():
    row = kit['rows'][PART]
    return Image.open(HERE / row['original']).convert('RGBA'), row


# ---------------------------------------------------------------- the take's measures

def field(im):
    a = np.asarray(im).astype(int)
    return (a[..., 3] > SOLID) & (a[..., 0] >= FIELD_RED) & (a[..., 1] < FIELD_OTHER) & (a[..., 2] < FIELD_OTHER)


def studs(im):
    """The four studs' boxes [x, y, w, h], TL TR BL BR: the gold of each at the least level of green at which
    the four stand alone inside the field (no gold of the frame joined to one), and the 1 px dark line round it."""
    a = np.asarray(im).astype(int)
    high, wide = a.shape[:2]
    # the field's own rectangle: the columns and the rows that are field for more than half their length
    f = field(im)
    cols, rws = np.where(f.mean(axis=0) > 0.5)[0], np.where(f.mean(axis=1) > 0.5)[0]
    x0, x1, y0, y1 = cols.min(), cols.max(), rws.min(), rws.max()
    for level in range(GOLD_FROM, 256):
        lab, n = ndimage.label((a[..., 3] > SOLID) & (a[..., 1] >= level))
        found = []
        for box in ndimage.find_objects(lab):
            ys, xs = box
            w, h = xs.stop - xs.start, ys.stop - ys.start
            # a stud: a small round thing, wholly inside the picture and off its middle column and row
            if xs.start > x0 and xs.stop <= x1 and ys.start > y0 and ys.stop <= y1 and w < wide / 20 and h < high / 4 and w > 2 * h / 3 and h > 2 * w / 3 and w * h > (high / 12) ** 2 and (xs.stop < wide / 2 or xs.start > wide / 2) and (ys.stop < high / 2 or ys.start > high / 2):
                found.append([xs.start - 1, ys.start - 1, w + 2, h + 2])
        if len(found) == 4:
            found.sort(key=lambda b: (b[1] > high / 2, b[0] > wide / 2))
            return found, level
    raise SystemExit('proof_warning_tall: the take shows no four studs')


def band(im, found):
    """The rows that hold nothing but the two edges and the field: from under the upper studs' shade to over the
    lower studs. Read on the field between the studs' columns: a row is of the band where no px there is not field."""
    f = field(im)
    left = max(b[0] + b[2] for b in found if b[0] < im.width / 2)
    right = min(b[0] for b in found if b[0] > im.width / 2)
    inner = max(left, im.width - right)   # the frame's own inner line lies nearer the side than a stud's far edge
    clear = [bool(f[y, inner:im.width - inner].all()) and bool(f[y, found[0][0]:found[0][0] + found[0][2]].all()) and bool(f[y, found[1][0]:found[1][0] + found[1][2]].all()) for y in range(im.height)]
    top = max(b[1] + b[3] for b in found if b[1] < im.height / 2)
    low = min(b[1] for b in found if b[1] > im.height / 2)
    rows = [y for y in range(top, low) if clear[y]]
    # the longest run of clear rows between the studs
    best, run = [], []
    for y in range(top, low):
        if clear[y]: run.append(y)
        else:
            if len(run) > len(best): best = run
            run = []
    if len(run) > len(best): best = run
    if not best: raise SystemExit('proof_warning_tall: no row between the studs is field alone')
    return best[0], best[-1]


def taller(im, high, found):
    """The take with rows of its own band laid in until it is `high`: from the band's middle the walk goes down
    the band and up again, so each row lies beside its own neighbour (or itself). Returns the picture and the walk."""
    more = high - im.height
    first, last = band(im, found)
    half = more // 2
    if more <= 0 or half > last - first: raise SystemExit(f'proof_warning_tall: {more} rows more do not come of a band of {last - first + 1} rows walked twice')
    lo = first + (last - first - half) // 2
    hi = lo + half
    walk = list(range(0, hi + 1)) + list(range(hi - 1, lo - 1, -1)) + ([lo] if more % 2 else []) + list(range(lo + 1, hi + 1)) + list(range(hi + 1, im.height))
    if len(walk) != high: raise SystemExit('proof_warning_tall: the walk is not the height asked')
    return Image.fromarray(np.asarray(im)[walk]), {'band': [first, last], 'walked': [lo, hi], 'rows_more': more}


# ---------------------------------------------------------------- the layouts and the windows

def layout(file, family):
    return json.loads((LAYOUTS / f'{file}_{family}.json').read_text())


def element(lay, name):
    found = [el for el in lay['elements'] if el.get('name') == name]
    if len(found) != 1: raise SystemExit(f'proof_warning_tall: {lay["screen"]} {lay["shape"]} holds {len(found)} elements named {name}')
    return found[0]


def window(key, family):
    """A judged window: its px for a unit of the layout, and the warning's elements of both files, in px."""
    out = {'key': key, 'family': family, 'said': judged[key]['name'], 'size': (judged[key]['width'], judged[key]['height']), 'files': {}}
    for file in FILES:
        lay = layout(file, family)
        ground = lay['elements'][0]
        if not ground['name'].startswith('the field') or ground['box'][:2] != [0, 0]: raise SystemExit(f'proof_warning_tall: {file}_{family}: the first element is not the field')
        k = judged[key]['width'] / ground['box'][2]
        px = lambda box: [v * k for v in box]
        plate, name, kind, rule = (element(lay, n) for n in (PLATE, NAME, KIND, RULE))
        if plate.get('part') != PART: raise SystemExit(f'proof_warning_tall: {file}_{family}: the banner is not {PART}')
        out['px_per_unit'] = k
        out['files'][file] = {
            'plate': px(plate['box']), 'name': px(name['box']), 'kind': px(kind['box']), 'rule': px(rule['box']),
            'name_size': name['size'] * k, 'kind_size': kind['size'] * k, 'name_style': name['style'], 'kind_style': kind['style'],
            'sample': name['vars']['boss'], 'rule_fill': rule['fill'], 'lines': name['lines'],
        }
    return out


def line_of(file):
    """A line's height over its type's size, read on the layout: the name's box holds its `lines`."""
    return file['name'][3] / file['lines'] / file['name_size']


# ---------------------------------------------------------------- the rooms

def rooms(im, found, windows):
    """The rooms of the one-line plate and of the taller plate, and the taller picture's height."""
    high = im.height
    # each window: its scale on the one-line plate, the name's line and the kind word's line in px of the picture,
    # and where today's layout stands the name's line and ends the kind word's box (the wider-typed file: both agree).
    rows = []
    for w in windows:
        f = w['files'][FILES[0]]
        s = f['plate'][3] / high
        name_line = f['name'][3] / f['lines'] / s
        kind_line = f['kind'][3] / s
        name_top = (f['name'][1] + (f['name'][3] - f['name'][3] / f['lines']) / 2 - f['plate'][1]) / s
        under = (f['plate'][1] + f['plate'][3] - f['kind'][1] - f['kind'][3]) / s
        rule = max((ff['kind'][0] - ff['rule'][0]) / s for ff in w['files'].values())   # a rule and its gap, in px of the picture
        longest = max(wide_of(word(k), f['kind_size'], f['kind_style']) for k in ALL_KINDS)
        kind_most = min((ff['plate'][2] - longest) / 2 / s for ff in w['files'].values())
        rows.append({'window': w['key'], 's': s, 'name_line': name_line, 'kind_line': kind_line, 'name_top': name_top, 'under': under, 'rule': rule, 'kind_most': kind_most})
    most = max(rows, key=lambda r: r['name_line'])          # the window whose name is largest against the plate
    kind_most = max(rows, key=lambda r: r['kind_line'])
    top = math.floor(most['name_top'])
    half = lambda b: b[2] / 2
    left = math.ceil(max(b[0] + b[2] + half(b) for b in found if b[0] < im.width / 2))
    right = math.ceil(max(im.width - b[0] + half(b) for b in found if b[0] > im.width / 2))
    # the kind word's sides: at least what leaves a rule of today's length and gap, set outside the room, clear of
    # the name's side in every window; at most what holds the longest kind word of the data at full size on
    # today's narrowest plate; the middle of the two
    k_least = math.ceil(max(left, right) + max(r['rule'] for r in rows))
    k_most = math.floor(min(r['kind_most'] for r in rows))
    if k_least > k_most: raise SystemExit(f'proof_warning_tall: no kind room holds the longest kind word and leaves the rules clear of the studs ({k_least} over {k_most})')
    side = (k_least + k_most) // 2
    one_name = math.ceil(2 * most['name_line']) / 2
    one_kind = math.ceil(10 * most['kind_line']) / 10
    one = {'lines': 1, 'name': [left, top, right, high - top - one_name], 'kind': [side, top + one_name, side, round(high - top - one_name - one_kind, 1)]}
    two_name = math.ceil(2 * most['name_line'])
    two_kind = math.ceil(kind_most['kind_line'])
    under = math.floor(kind_most['under'])
    tall_high = top + two_name + two_kind + under
    two = {'lines': 2, 'name': [left, top, right, tall_high - top - two_name], 'kind': [side, top + two_name, side, under]}
    return one, two, tall_high, rows


# ---------------------------------------------------------------- the drawing

def plate(im, caps, w, h):
    """A plate at a box: its caps whole at the height's scale, its run stretched (the register's rule of a plate)."""
    k = h / im.height
    w, h = round(w), round(h)
    left, right = (round(c * k) for c in caps)
    out = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    part = lambda box, size: im.crop(box).convert('RGBa').resize(size, Image.LANCZOS).convert('RGBA')
    out.alpha_composite(part((0, 0, caps[0], im.height), (left, h)), (0, 0))
    out.alpha_composite(part((caps[0], 0, im.width - caps[1], im.height), (w - left - right, h)), (left, 0))
    out.alpha_composite(part((im.width - caps[1], 0, im.width, im.height), (right, h)), (w - right, 0))
    return out


def face(size, style):
    f = ImageFont.truetype(FACE, size)
    f.set_variation_by_axes([styles['styles'][style]['weight']])
    return f


def wide_of(words, size, style):
    """A line's width by the face's own advances and the style's tracking (the game's table gives the same)."""
    f = face(size, style)
    return f.getlength(words) + styles['styles'][style].get('tracking_em', 0) * size * len(words)


def ramp(css, high):
    """A CSS ramp from top to foot as a column of colours."""
    stops = [(int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), float(p) / 100) for h, p in re.findall(r'(#[0-9a-fA-F]{6})\s+([\d.]+)%', css)]
    col = Image.new('RGBA', (1, max(1, high)))
    for y in range(col.height):
        t = (y + 0.5) / col.height
        if t <= stops[0][3]: c = stops[0][:3]
        elif t >= stops[-1][3]: c = stops[-1][:3]
        else:
            for a, b in zip(stops, stops[1:]):
                if a[3] <= t <= b[3]:
                    u = (t - a[3]) / (b[3] - a[3])
                    c = tuple(round(a[i] + (b[i] - a[i]) * u) for i in range(3))
                    break
        col.putpixel((0, y), (*c, 255))
    return col


def letter(canvas, words, style, size, middle_x, line_top, line_high):
    """A line of words by hand: centred on `middle_x`, its line box from `line_top`, `line_high` high; the style's
    treatment (the base under with its stroke, the light edge, the ramp from the line's top to its foot)."""
    t = styles['treatments'][styles['styles'][style]['treatment']]
    f = face(size, style)
    track = styles['styles'][style].get('tracking_em', 0) * size
    up, down = f.getmetrics()
    base_y = line_top + (line_high - (up + down)) / 2 + up
    x0 = middle_x - wide_of(words, size, style) / 2 + track / 2
    def mask(dy=0, stroke=0):
        m = Image.new('L', canvas.size, 0)
        d = ImageDraw.Draw(m)
        for i, ch in enumerate(words):
            d.text((x0 + f.getlength(words[:i]) + track * i, base_y + dy), ch, font=f, fill=255, anchor='ls', stroke_width=stroke)
        return m
    hexa = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
    canvas.paste(Image.new('RGBA', canvas.size, (*hexa(t['base']), 255)), (0, 0), mask(t['base_dy_em'] * size, max(1, round(t['base_stroke_em'] * size / 2))))
    canvas.paste(Image.new('RGBA', canvas.size, (*hexa(t['edge']), 255)), (0, 0), mask(t['edge_dy_em'] * size))
    fill = ramp(t['fill'], round(line_high)).resize((canvas.width, round(line_high)))
    whole = Image.new('RGBA', canvas.size, (0, 0, 0, 0))
    whole.paste(fill, (0, round(line_top)))
    canvas.paste(whole, (0, 0), mask())


def rule(canvas, box, css):
    x, y, w, h = box
    stops = re.findall(r'(#[0-9a-fA-F]{6})\s+([\d.]+)%', css)
    colour = tuple(int(stops[0][0][i:i + 2], 16) for i in (1, 3, 5))
    a, b = float(stops[0][1]) / 100, float(stops[-1][1]) / 100
    strip = Image.new('RGBA', (max(1, round(w)), max(1, round(h))))
    for i in range(strip.width):
        t = (i + 0.5) / strip.width
        alpha = t / a if t < a else ((1 - t) / (1 - b) if t > b else 1)
        for j in range(strip.height): strip.putpixel((i, j), (*colour, round(255 * max(0, min(1, alpha)))))
    canvas.alpha_composite(strip, (round(x), round(y - strip.height / 2 + 0.5)))


def today(im, row, w, kind_word):
    """The one-line plate as main lays it today: the layout's own boxes (the boss's file), the sample name on one
    line fitted to the name's box by its width, the kind word fitted to its box."""
    f = w['files'][FILES[0]]
    px, py, pw, ph = f['plate']
    out = plate(im, row['caps'], pw, ph)
    name = f['sample']
    share = min(1, f['name'][2] / wide_of(name, f['name_size'], f['name_style']))
    size = f['name_size'] * share
    line = line_of(f) * size
    letter(out, name, f['name_style'], size, f['name'][0] + f['name'][2] / 2 - px, f['name'][1] + (f['name'][3] - line) / 2 - py, line)
    kshare = min(1, f['kind'][2] / wide_of(kind_word, f['kind_size'], f['kind_style']))
    ksize = f['kind_size'] * kshare
    kline = line_of(f) * ksize
    letter(out, kind_word, f['kind_style'], ksize, f['kind'][0] + f['kind'][2] / 2 - px, f['kind'][1] + (f['kind'][3] - kline) / 2 - py, kline)
    for sign in (0, 1):
        x = f['rule'][0] - px if sign == 0 else pw - (f['rule'][0] - px) - f['rule'][2]
        rule(out, [x, f['rule'][1] - py + f['rule'][3] / 2, f['rule'][2], f['rule'][3]], f['rule_fill'])
    return out, {'plate': [round(pw, 1), round(ph, 1)], 'name_share': round(share, 3), 'kind_share': round(kshare, 3)}


def clear_room(w):
    """The name's ONE clear room in a window, for both plates and both files (the lead, Dec 5, 2026, 8:05 PM MT):
    the wider of today's widest room for the name in the window and the widest line of the longest two-line
    names of the helper's list, to the whole px above."""
    f = w['files'][FILES[0]]
    lines = max(wide_of(l, f['name_size'], f['name_style']) for name in LONG for l in name)
    return math.ceil(max(max(ff['name'][2] for ff in w['files'].values()), lines))


def by_rooms(im, row, room, w, lines, kind_word, high_of):
    """A plate laid by its rooms: drawn at the one-line plate's own scale in the window; its width what gives the
    name its one clear room in the window (`clear_room`) between the record's sides, to the half px above, and
    never under today's widest file (the width is the helper's to bind); the name's lines at full size centred
    in the name's room, the kind word at full size centred on the kind room's middle, a rule of today's length
    and gap outside the kind room on each side."""
    f = w['files'][FILES[0]]
    s = f['plate'][3] / high_of
    ph = im.height * s
    widest = max(wide_of(l, f['name_size'], f['name_style']) for l in lines)
    need = clear_room(w) + (room['name'][0] + room['name'][2]) * s
    pw = max(max(ff['plate'][2] for ff in w['files'].values()), math.ceil(2 * need) / 2)
    out = plate(im, row['caps'], pw, ph)
    line = line_of(f) * f['name_size']
    top = room['name'][1] * s
    room_high = ph - (room['name'][1] + room['name'][3]) * s
    y = top + (room_high - line * len(lines)) / 2
    mid = (room['name'][0] * s + pw - room['name'][2] * s) / 2
    for i, l in enumerate(lines): letter(out, l, f['name_style'], f['name_size'], mid, y + i * line, line)
    k_top, k_high = room['kind'][1] * s, ph - (room['kind'][1] + room['kind'][3]) * s
    kline = line_of(f) * f['kind_size']
    kmid = (room['kind'][0] * s + pw - room['kind'][2] * s) / 2
    letter(out, kind_word, f['kind_style'], f['kind_size'], kmid, k_top + (k_high - kline) / 2, kline)
    gap = f['kind'][0] - f['rule'][0] - f['rule'][2]
    for x in (room['kind'][0] * s - gap - f['rule'][2], pw - room['kind'][2] * s + gap):
        rule(out, [x, k_top + k_high / 2, f['rule'][2], f['rule'][3]], f['rule_fill'])
    kind_room = pw - (room['kind'][0] + room['kind'][2]) * s
    return out, {'plate': [pw, ph], 'scale': round(s, 4), 'name_room': round(pw - (room['name'][0] + room['name'][2]) * s, 1), 'widest_line': round(widest, 1),
                 'kind_room': round(kind_room, 1), 'kind_word': round(wide_of(kind_word, f['kind_size'], f['kind_style']), 1), 'name_room_high': round(room_high, 1), 'lines_high': round(line * len(lines), 1)}


def differ(a, b):
    """How two stills differ: their sizes, and the share of the px of their common box (from the left top) that differ."""
    w, h = min(a.width, b.width), min(a.height, b.height)
    d = np.asarray(ImageChops.difference(a.crop((0, 0, w, h)).convert('RGB'), b.crop((0, 0, w, h)).convert('RGB'))).max(axis=2)
    return a.size != b.size, float((d > 0).mean())


def plan(im, room, found, label):
    """A picture at its own px with its rooms and its studs' boxes drawn over it."""
    out = Image.new('RGBA', im.size, GROUND)
    out.alpha_composite(im)
    d = ImageDraw.Draw(out)
    for key in ('name', 'kind'):
        l, t, r, b = room[key]
        d.rectangle([l, t, im.width - r - 1, im.height - b - 1], outline=ROOM_INK[key], width=2)
    for b in found: d.rectangle([b[0], b[1], b[0] + b[2] - 1, b[1] + b[3] - 1], outline=ROOM_INK['studs'], width=1)
    return out


def main():
    im, row = take()
    found, level = studs(im)
    windows = [window(k, f) for k, f in WINDOWS]
    one, two, tall_high, rows = rooms(im, found, windows)
    tall, walk = taller(im, tall_high, found)
    tall_studs = [[b[0], b[1] + (walk['rows_more'] if b[1] > im.height / 2 else 0), b[2], b[3]] for b in found]
    boss, dread = (word(k) for k in KINDS)
    says = [f'the take: {row["original"]}, {im.width} x {im.height} px; its studs (TL TR BL BR, the gold from green {level} and its dark line): {found}',
            f'the band of rows that is edges and field alone: {walk["band"][0]} to {walk["band"][1]}; walked {walk["walked"][0]} to {walk["walked"][1]} down and up: {walk["rows_more"]} rows more; the taller picture {tall.width} x {tall.height} px, its studs {tall_studs}',
            f'the rooms, px in from the left, top, right, bottom: one-line name {one["name"]} kind {one["kind"]}; taller name {two["name"]} kind {two["kind"]}']
    # every row of the taller picture is a row of the take, and the take's rows are all there in their order
    a, t = np.asarray(im), np.asarray(tall)
    rows_of_take = all(any((t[y] == a[k]).all() for k in range(im.height)) for y in range(tall.height))
    says.append(f'every row of the taller picture is a row of the take: {rows_of_take}; nothing painted, nothing stretched')
    if not rows_of_take: raise SystemExit('proof_warning_tall: a row of the taller picture is no row of the take')
    cells = []
    for w in windows:
        f = w['files'][FILES[0]]
        was, was_m = today(im, row, w, boss)
        one_d, one_m = by_rooms(im, row, one, w, [f['sample']], dread, im.height)
        talls = [by_rooms(tall, row, two, w, list(l), k, im.height) for l, k in zip(LONG, (dread, dread, boss))]
        sized, share = differ(one_d, talls[0][0])
        if not sized and share == 0: raise SystemExit(f'proof_warning_tall: {w["key"]}: the one-line plate and the taller plate do not differ')
        pairs = [differ(talls[i][0], talls[j][0])[1] for i, j in ((0, 1), (0, 2), (1, 2))]
        was_dif = differ(was, one_d)
        if min(pairs) == 0 or (not was_dif[0] and was_dif[1] == 0): raise SystemExit(f'proof_warning_tall: {w["key"]}: two stills of the sheet are the same')
        other = w['files'][FILES[1]]
        says.append(f'{w["said"]} ({w["size"][0]} x {w["size"][1]}; {w["px_per_unit"]:g} px a unit; name {f["name_size"]:g} px, kind word {f["kind_size"]:g} px): today {was_m["plate"][0]:g} x {was_m["plate"][1]:g} px (the giant\'s file {other["plate"][2]:g} wide); '
                    f'the one-line plate by its rooms {one_m["plate"][0]:g} x {one_m["plate"][1]:g}, the name\'s one clear room {one_m["name_room"]} px on both plates (today {f["name"][2]:g} and {other["name"][2]:g}); the taller plate {talls[0][1]["plate"][0]:g} x {talls[0][1]["plate"][1]:g} px at the same scale {talls[0][1]["scale"]}: the name\'s room {talls[0][1]["name_room"]} px wide and {talls[0][1]["name_room_high"]} high for {talls[0][1]["widest_line"]} and {talls[0][1]["lines_high"]}; '
                    f'the kind word\'s room {talls[0][1]["kind_room"]} px for {dread} {talls[0][1]["kind_word"]} (one-line plate: {one_m["kind_room"]}); DIFFER: one-line and taller in size {sized}, {share:.1%} of their common px; the three taller stills pairwise {", ".join(f"{p:.1%}" for p in pairs)}; today and by the rooms {was_dif[1]:.1%}')
        for m, need in ((talls[0][1], 'taller'), (one_m, 'one-line')):
            if m['kind_room'] < m['kind_word']: raise SystemExit(f'proof_warning_tall: {w["key"]}: {dread} does not fit the {need} plate\'s kind room')
        if talls[0][1]['name_room_high'] + 0.05 < talls[0][1]['lines_high']: raise SystemExit(f'proof_warning_tall: {w["key"]}: two lines do not fit the name\'s room')
        cells.append((w, was, was_m, one_d, one_m, talls))
    for line in says: print('MEASURED', line)
    if '--measure' in sys.argv: return

    note, small, head = ImageFont.truetype(FACE, TEXT), ImageFont.truetype(FACE, SMALL), ImageFont.truetype(FACE, HEAD)
    for f_ in (note, small, head): f_.set_variation_by_axes([600])
    cap = TEXT + SMALL + 14
    bands = []
    for w, was, was_m, one_d, one_m, talls in cells:
        f = w['files'][FILES[0]]
        first = [(was, f'TODAY, as main lays it: {was_m["plate"][0]:g} x {was_m["plate"][1]:g} px', f'{f["sample"]} at {was_m["name_share"]:g} of its size, {boss} at {was_m["kind_share"]:g}'),
                 (one_d, f'THE ONE-LINE PLATE BY ITS ROOMS: {one_m["plate"][0]:g} x {one_m["plate"][1]:g} px', f'the name\'s room {one_m["name_room"]:g} px; {dread} at full size in a room of {one_m["kind_room"]:g} px, the rules moved out'),
                 (talls[0][0], f'THE TALLER PLATE: {talls[0][1]["plate"][0]:g} x {talls[0][1]["plate"][1]:g} px', f'{" / ".join(LONG[0])}: the name\'s room {talls[0][1]["name_room"]:g} px for {talls[0][1]["widest_line"]:g}')]
        second = [(talls[1][0], f'THE TALLER PLATE: {talls[1][1]["plate"][0]:g} x {talls[1][1]["plate"][1]:g} px', f'{" / ".join(LONG[1])}'),
                  (talls[2][0], f'THE TALLER PLATE: {talls[2][1]["plate"][0]:g} x {talls[2][1]["plate"][1]:g} px', f'{" / ".join(LONG[2])}, with {boss} in the {dread} room (the sheet\'s own pairing)')]
        bands.append((w, [first, second]))
    wide = max(sum(c[0].width for c in r) + GAP * (len(r) - 1) for _, rs in bands for r in rs) + 2 * PAD
    plans = [(plan(im, one, found, PART), f'{PART}, the kept picture, {im.width} x {im.height} px: name {one["name"]}, kind {one["kind"]} (px in from left, top, right, bottom)'),
             (plan(tall, two, tall_studs, TALL), f'{TALL}, {tall.width} x {tall.height} px, the same px with {walk["rows_more"]} rows of its own middle laid in: name {two["name"]}, kind {two["kind"]}')]
    wide = max(wide, sum(p[0].width for p in plans) + GAP + 2 * PAD)
    high = PAD + HEAD + 3 * (SMALL + 8) + 10
    for w, rs in bands: high += HEAD + 14 + sum(max(c[0].height for c in r) + cap + GAP for r in rs) + 10
    high += HEAD + 14 + max(p[0].height for p in plans) + cap + PAD + 2 * (SMALL + 8)
    sheet = Image.new('RGBA', (wide, high), SHEET)
    d = ImageDraw.Draw(sheet)
    y = PAD
    d.text((PAD, y), 'KIT 47: THE TWO-LINE WARNING PLATE beside the one-line plate, at 100 percent in the four windows', font=head, fill=LABEL); y += HEAD + 10
    for line in ('A look by script for the lead\'s ruling. NOT A STILL OF THE GAME: the lettering is laid by hand (the kit\'s face, the layouts\' sizes, the styles\' treatments); the binding is not built. Nothing generated; no picture of the kit changed.',
                 f'The taller plate is the kept plate with {walk["rows_more"]} rows of its own middle laid in (every row a row of the take), drawn at the one-line plate\'s own scale: frame and studs alike px for px. A flat ground of the sheet, not the field.',
                 f'Both plates as wide here as gives the name ONE clear room in a window, the wider of today\'s widest room and the longest two-line name\'s (the width is the helper\'s to bind). A rule keeps today\'s length and gap and stands outside the kind word\'s room.'):
        d.text((PAD, y), line, font=small, fill=FAINT); y += SMALL + 8
    y += 10
    for w, rs in bands:
        f = w['files'][FILES[0]]
        d.text((PAD, y), f'{w["said"].upper()}, {w["size"][0]} x {w["size"][1]} px: the name {f["name_size"]:g} px, the kind word {f["kind_size"]:g} px', font=head, fill=LABEL); y += HEAD + 14
        for r in rs:
            tall_r = max(c[0].height for c in r)
            d.rectangle([0, y - 8, wide, y + tall_r + 8], fill=GROUND)
            x = PAD
            for pic, a_, b_ in r:
                sheet.alpha_composite(pic, (x, y))
                d.text((x, y + tall_r + 12), a_, font=note, fill=LABEL)
                d.text((x, y + tall_r + 12 + TEXT + 4), b_, font=small, fill=FAINT)
                x += pic.width + GAP
            y += tall_r + cap + GAP
        y += 10
    d.text((PAD, y), 'THE RECORD\'S ROOMS, on the two pictures at their own px', font=head, fill=LABEL); y += HEAD + 14
    x = PAD
    tall_r = max(p[0].height for p in plans)
    for pic, a_ in plans:
        sheet.alpha_composite(pic, (x, y))
        d.text((x, y + tall_r + 12), a_[:a_.index(':')], font=note, fill=LABEL)
        d.text((x, y + tall_r + 12 + TEXT + 4), a_[a_.index(':') + 2:], font=small, fill=FAINT)
        x += pic.width + GAP
    y += tall_r + 12 + TEXT + 4 + SMALL + 12
    d.text((PAD, y), 'pale blue: the name\'s room (its lines at full size; half a stud clear of the studs). white: the kind word\'s room. yellow: the four studs\' boxes.', font=small, fill=FAINT)
    out = HERE / 'proof' / f'Dusk Knight - KIT 47 the two-line warning plate beside the one-line plate at 100 percent in the four windows, lettering by hand, a look by script, not a still of the game - {wide}x{high}.png'
    sheet.convert('RGB').save(out, optimize=True)
    if out.stat().st_size > 2_000_000:
        webp = out.with_suffix('.webp')
        sheet.convert('RGB').save(webp, quality=92, method=6)
        out.unlink()
        out = webp
    print(f'proof_warning_tall: {out.relative_to(ROOT)} {out.stat().st_size} bytes')


if __name__ == '__main__':
    main()
