#!/usr/bin/env python3
"""THE LAND ALONE UNDER THE WON MOUNT: THE THIRD TAKE OF THE REVEAL PAINTING OF MOUNT WON, LAND 1, a painting with no
rider, no mount and no other figure, AND THE APPROVED MOUNT LAID ON IT BY THIS SCRIPT in the room each window keeps, on
ONE WORKING SHEET, NOT APPROVED (the lead's knp11 of Dec 12, 2026, 11:41 PM MT: "ONE third take on this word: THE LAND
ALONE, no rider, no mount, no other figure, the ground level and plain where each windows room stands so that hooves can
stand on it. The game lays the approved mount (the kits cut of the approved picture, as passed in) in the room: so the
figure is the mount he has just ridden, and its box lies whole in the room by the record and not by the paint"; his
terms: "(1) a soft ground shade under the hooves, laid by the page ... (2) ONE sheet: the four windows at true size with
the pages own plates, words and CONTINUE drawn, beside the second take ... (4) NO FOURTH TAKE before Brandon or I have
spoken ... (5) A working picture: bound nowhere and cut into no pack before my word on that sheet"; the mapper's row
O1727).

Run: python3 assets-src/rider/won-mount/land.py            (the record land.json and the sheet; its words: land-sheet.json)
     python3 assets-src/rider/won-mount/land.py <folder>   (a look: both are written into that folder and nowhere else)

WHAT IT DOES: it reads, and changes nothing of the game. The take, its words and THE STAND (the boxes of the painting
that are level and plain, a PICK read by eye on the take) are those land-sheet.json names. The mount is the first a lord
gives by the data's own table; its picture THE KIT'S OWN CUT of the approved Round picture, laid in the room the
carried layout keeps by the game's own rule (stage.py `whole_of`: whole, never larger than its file, in the middle).
Under it lies THE SHADE, a soft dark oval made here (`shade_of`): as wide as the legs' paint and a little more, its
middle row on the lowest painted row of the cut, the lowest hoof. For each of the four windows `land_piece` gives THE
PIECE of the painting: the least drawn up that covers the painting's place and sets the shade's box whole on one
box of the stand, never drawn up more than the Title's own painting is in that family; of such pieces the one that
sets the shade's middle nearest that box's middle. Where a window has no such piece the record says so (`fits` false) and the
sheet lays the place's fill (stage.py `fill_of`), so that an eye sees it.
THE PAGE ON THE SHEET IS DRAWN BY THIS SCRIPT, NOT BY THE GAME: each element of the carried layout in its own box, in
the window's own pixels, from the kit's own files by the register's kinds (a plate in three slices, a frame in nine
with its floor, a piece whole at its shape), the words in the kit's own face by the rows of src/data/ui/styles.json.
It is no still of the game: the game lays no painting and no mount at Mount won today. What this hand does not draw
(a soft shadow under a panel, the ring of the button in focus, a part made by code) is named on the sheet.
tests/world/rider/won-mount-land.test.ts and tests/world/rider/won-mount-pieces.test.ts hold the record.

WHAT IT DOES NOT DO: it makes no take and names no model but as the words file says it; it lays nothing in the game,
writes nothing under public/ and cuts nothing into a pack; it removes no file: where the sheet it wrote before, by the
one whole name its own record holds, has another name than the new one and still lies there, it stops.

No number of the game is typed here: boxes are the layouts', the windows the rules', the sizes the files' own, the
colours and the faces the styles' and the register's.
"""
import importlib.util, json, os, re, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


REVEAL = load('won_mount_reveal_for_land', os.path.join(HERE, 'reveal.py'))   # `lay`: a piece of a take drawn in a place
PLATE = load('won_mount_plate_for_land', os.path.join(HERE, 'plate.py'))      # the four windows: place, room, most drawn up
STAGE, MAKE = REVEAL.STAGE, REVEAL.MAKE
sha, flat, data = MAKE.sha, STAGE.flat, STAGE.data
AT, UI = 'assets-src/rider/won-mount', 'public/assets/ui'
RECORD, WORDS, SECOND = 'land.json', 'land-sheet.json', 'pieces.json'
# PICK (a working pick of the painter's, read by floor reader 2 on Dec 13, 2026, 12:42 AM MT for this sheet's script alone): THE SHADE under the mount on the reveal's land, the five lines below. game-plan/BALANCE-feel.md l.216 (`Contact shadow`) gives the shade of the ridden mount IN THE FIELD: it is OF THE FIELD AND NOT OF THE REVEAL, and the plan is silent on a shade under the mount of the Mount won painting; the lead's pr249 (8) of Dec 13, 2026, 12:37 AM MT (the land stays, the approved mount is laid as he is) names none. None of the five is a number of the game: where a page under src/ lays a shade, its mark reads l.216 first. UNDO: turn the five to l.216's own colour, shape, strength and feather, or take the shade out, and run this script once more.
FEET = 1 / 5              # the legs are the paint of this lowest share of the cut's height
WIDER = 1 / 10            # the shade is this share of the legs' width wider at each end
FLATNESS = 1 / 7          # the shade's height over its width
SOFT = 1 / 4              # its soft edge, as a share of its height
DARK = (20, 16, 10, 160)  # its colour and its most strength
# THE SHEET'S OWN (PICKS, none a number of the game): its margin; the share the second take's windows and the whole
# take are shown at; the colours; the qualities tried, the first that brings the sheet under the proofs' most bytes
M, SHOWN, LESS = STAGE.M, 2 / 5, 1 / 4
PAPER, INK, LINE, ROOM, BOX = STAGE.PAPER, STAGE.INK, STAGE.LINE, STAGE.ROOM, (64, 255, 255)
QUALITIES = (MAKE.QUALITY, 88, 84, 80, 76, 72, 68, 64, 60)
NEAR, DIGITS = PLATE.NEAR, 9
NOT_READ = ('bleed', 'turned', 'strips', 'ink', 'unit')   # words of a register's row this hand does not read: such a part is not drawn


def stop(why):
    raise SystemExit('reveal land: ' + why)


def rnd(v):
    return [round(x, DIGITS) for x in v] if isinstance(v, (list, tuple)) else round(v, DIGITS)


def within(inner, outer):
    return (inner[0] >= outer[0] - NEAR and inner[1] >= outer[1] - NEAR and
            inner[0] + inner[2] <= outer[0] + outer[2] + NEAR and inner[1] + inner[3] <= outer[1] + outer[3] + NEAR)


def shade_of(cut, at):
    """The shade's box in the window, by the cut's own paint and the box the mount is drawn in: as wide as the paint of
    the cut's lowest `FEET` and `WIDER` more at each end, `FLATNESS` as high, its middle row the lowest painted row."""
    box = cut.split()[3].getbbox()
    legs = cut.split()[3].crop((0, round(box[3] - (box[3] - box[1]) * FEET), cut.width, box[3])).getbbox()
    s = at[2] / cut.width
    w = (legs[2] - legs[0]) * (1 + 2 * WIDER) * s
    h = w * FLATNESS
    return [at[0] + (legs[0] + legs[2]) / 2 * s - w / 2, at[1] + box[3] * s - h / 2, w, h]


def piece_on(size, place, most, shade, stand):
    """The piece of the painting that sets the shade's box whole on ONE box of the stand, or None: of the place's shape
    and in the painting; the least drawn up that covers the place, never more than `most`; of such pieces the one that
    sets the shade's middle nearest the box's middle."""
    b0 = [shade[0] - place[0], shade[1] - place[1]]
    b1 = [b0[0] + shade[2], b0[1] + shade[3]]
    s = max(max(place[2 + i] / size[i], b1[i] / (stand[i] + stand[2 + i]), (place[2 + i] - b0[i]) / (size[i] - stand[i]), (b1[i] - b0[i]) / stand[2 + i]) for i in range(2))
    if s > most + NEAR:
        return None
    lo = [max(0, stand[i] - b0[i] / s) for i in range(2)]
    hi = [min(size[i] - place[2 + i] / s, stand[i] + stand[2 + i] - b1[i] / s) for i in range(2)]
    want = [stand[i] + stand[2 + i] / 2 - (b0[i] + b1[i]) / 2 / s for i in range(2)]
    at = [min(max(want[i], lo[i]), max(lo[i], hi[i])) for i in range(2)]
    return dict(scale=s, cutPx=[at[0], at[1], place[2] / s, place[3] / s], drawnPx=list(place), standPx=list(stand))


def land_piece(size, place, most, shade, stands):
    """The piece of the painting a window is given, or None: the stand is one box or more, each level and plain; the
    piece is the least drawn up of the boxes' pieces, the first named where two are drawn up alike."""
    best = None
    for stand in stands:
        p = piece_on(size, place, most, shade, stand)
        if p is not None and (best is None or p['scale'] < best['scale'] - NEAR):
            best = p
    return best


def on_take(b, piece):
    """A box of the window in the painting's own pixels, by the piece."""
    c, d, s = piece['cutPx'], piece['drawnPx'], piece['scale']
    return [c[0] + (b[0] - d[0]) / s, c[1] + (b[1] - d[1]) / s, b[2] / s, b[3] / s]


# ---- the page, drawn from the kit's own files --------------------------------------------------------------------------

def rgba_of(text):
    t = text.strip()
    m = re.fullmatch(r'rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([0-9.]+)\s*)?\)', t)
    if m:
        return (int(m[1]), int(m[2]), int(m[3]), round(float(m[4] if m[4] is not None else 1) * 255))
    if re.fullmatch(r'#[0-9a-fA-F]{3,8}', t) and len(t) in (4, 5, 7, 9):
        h = t[1:]
        h = ''.join(c * 2 for c in h) if len(h) in (3, 4) else h
        return tuple(int(h[i:i + 2], 16) for i in range(0, len(h), 2)) + ((255,) if len(h) == 6 else ())
    return None


def stops_of(text, head):
    """The stops of a CSS gradient as (share, colour), and its first word (an angle, a shape); None where it is another fill."""
    m = re.fullmatch(head + r'\((.*)\)', (text or '').strip())
    if m is None:
        return None
    parts = [p.strip() for p in re.split(r',(?![^(]*\))', m[1])]
    out = []
    for p in parts[1:]:
        mm = re.fullmatch(r'(.*?)(?:\s+([0-9.]+)%)?', p)
        col = rgba_of(mm[1])
        if col is None:
            return None
        out.append([None if mm[2] is None else float(mm[2]) / 100, col])
    if len(out) < 2:
        return None
    if out[0][0] is None:
        out[0][0] = 0.0
    if out[-1][0] is None:
        out[-1][0] = 1.0
    for i, o in enumerate(out):                                     # a stop with no share lies evenly between its neighbours
        if o[0] is None:
            j = next(k for k in range(i + 1, len(out)) if out[k][0] is not None)
            o[0] = out[i - 1][0] + (out[j][0] - out[i - 1][0]) / (j - i + 1)
    return parts[0], out


def ramp(stops, n):
    """A gradient's colours at n even steps: a strip n px long, one px thick."""
    strip = Image.new('RGBA', (n, 1))
    for x in range(n):
        t = (x + 0.5) / n
        a, b = stops[0], stops[-1]
        for i in range(len(stops) - 1):
            if stops[i][0] <= t <= stops[i + 1][0]:
                a, b = stops[i], stops[i + 1]
                break
        if t < stops[0][0]:
            a = b = stops[0]
        if t > stops[-1][0]:
            a = b = stops[-1]
        k = 0 if b[0] == a[0] else (t - a[0]) / (b[0] - a[0])
        strip.putpixel((x, 0), tuple(round(a[1][c] + (b[1][c] - a[1][c]) * k) for c in range(4)))
    return strip


class Page:
    """One window of a carried layout drawn in its own pixels. `paint(im, place)` lays the painting; `mount` the cut,
    its box and its shade, or None where the painting holds its own figure."""

    def __init__(self, register, styles, strings, not_drawn):
        self.parts, self.styles, self.strings, self.not_drawn = register['parts'], styles, strings, not_drawn
        self.files, self.fonts = {}, register['fonts']

    def file(self, row):
        if row['file'] not in self.files:
            self.files[row['file']] = Image.open(os.path.join(ROOT, UI, row['file'])).convert('RGBA')
        return self.files[row['file']]

    def put(self, im, layer, x, y, clip):
        X, Y = round(x), round(y)
        c = clip or (0, 0, im.width, im.height)
        x0, y0, x1, y1 = max(X, round(c[0]), 0), max(Y, round(c[1]), 0), min(X + layer.width, round(c[2]), im.width), min(Y + layer.height, round(c[3]), im.height)
        if x1 > x0 and y1 > y0:
            cut = layer.crop((x0 - X, y0 - Y, x1 - X, y1 - Y))
            im.paste(cut, (x0, y0), cut)

    def runs(self, painted, need, how):
        """src/ui/kit-register.ts `repeatRun`: a frame's run in repeated lengths; one stretched length where the row names no `repeat`."""
        if not (painted > 0 and need > 0):
            return []
        if how is None:
            return [(0, need, False)]
        n = 2 * int(need / painted / 2) + 1 if how == 'mirror' else max(1, int(need / painted + 0.5))
        edge = lambda i: need if i == n else i * need / n
        return [(edge(i), edge(i + 1) - edge(i), how == 'mirror' and i % 2 == 1) for i in range(n)]

    def floor(self, row, by, w, h):
        """src/ui/kit-register.ts `floorOf` and `floorTiles`: the floor's picture cropped to the frame's inner box at its
        own scale, mirrored and repeated where the box is larger; and the soft dark edge inside it. This hand crops from
        the floor's own corner; the game's crop moves with the box's place."""
        named = self.parts.get(row.get('floor'))
        if named is None or not named.get('px_per_pt') or row.get('floor_inset_pt') is None:
            return None
        inset = row['floor_inset_pt'] * by
        iw, ih = round(w - 2 * inset), round(h - 2 * inset)
        if iw <= 0 or ih <= 0:
            return None
        tile = by / named['px_per_pt']
        src = self.file(named)
        pic = src.resize((round(src.width * tile), round(src.height * tile)), Image.LANCZOS)
        out = Image.new('RGBA', (iw, ih))
        for ty in range(0, ih, pic.height):
            for tx in range(0, iw, pic.width):
                t = pic
                if (tx // pic.width) % 2 == 1:
                    t = t.transpose(Image.FLIP_LEFT_RIGHT)
                if (ty // pic.height) % 2 == 1:
                    t = t.transpose(Image.FLIP_TOP_BOTTOM)
                out.paste(t, (tx, ty))
        blur = (row.get('inner_shadow_pt') or 0) * by
        if blur > 0:
            col = rgba_of(self.styles['inner_shadow'])
            pad = round(blur * 2)
            mask = Image.new('L', (iw + 2 * pad, ih + 2 * pad), 255)
            mask.paste(0, (pad, pad, pad + iw, pad + ih))
            mask = mask.filter(ImageFilter.GaussianBlur(blur / 2)).crop((pad, pad, pad + iw, pad + ih)).point(lambda v: round(v * col[3] / 255))
            out.paste(Image.new('RGBA', (iw, ih), col[:3] + (255,)), (0, 0), mask)
        return out, inset

    def part(self, el, row, w, h, by):
        """A part of the kit on a canvas of its element's box, by the register's kind (src/ui/kit-register.ts `lay`)."""
        W, H = max(1, round(w)), max(1, round(h))
        src = self.file(row)
        out = Image.new('RGBA', (W, H))
        if row['kind'] == 'piece':
            s = min(w / src.width, h / src.height)
            pic = src.resize((max(1, round(src.width * s)), max(1, round(src.height * s))), Image.LANCZOS)
            out.paste(pic, (round((w - src.width * s) / 2), round((h - src.height * s) / 2)))
        elif row['kind'] == 'plate':
            c0, c1 = row['caps']
            s = min(h / src.height, w / (c0 + c1))
            hh, l, r = max(1, round(src.height * s)), round(c0 * s), round(c1 * s)
            out.paste(src.crop((0, 0, c0, src.height)).resize((l, hh), Image.LANCZOS), (0, 0))
            if W - l - r > 0:
                out.paste(src.crop((c0, 0, src.width - c1, src.height)).resize((W - l - r, hh), Image.LANCZOS), (l, 0))
            out.paste(src.crop((src.width - c1, 0, src.width, src.height)).resize((r, hh), Image.LANCZOS), (W - r, 0))
        else:
            sl = row['slice']
            s = min(el.get('slice_pt', row['slice_pt']) * by / sl['top'], w / (sl['left'] + sl['right']), h / (sl['top'] + sl['bottom']))
            under = self.floor(row, by, w, h)
            if under is not None:
                out.paste(under[0], (round(under[1]), round(under[1])))
            def way(first, last, whole, long, LONG):
                """One way of the picture: the corner at its start, the run's lengths, the corner at its end."""
                a0, a1 = round(first * s), round(last * s)
                mid = [(first, whole - last, round((first + a) * s), max(1, round((first + a + n) * s) - round((first + a) * s)), m)
                       for a, n, m in self.runs(whole - first - last, long / s - first - last, row.get('repeat'))]
                return [(0, first, 0, a0, False)] + mid + [(whole - last, whole, LONG - a1, a1, False)]

            xs, ys = way(sl['left'], sl['right'], src.width, w, W), way(sl['top'], sl['bottom'], src.height, h, H)
            for j, (y0, y1, ay, ah, my) in enumerate(ys):
                for i, (x0, x1, ax, aw, mx) in enumerate(xs):
                    if 0 < i < len(xs) - 1 and 0 < j < len(ys) - 1:
                        continue                                    # the middle is the floor's
                    pic = src.crop((x0, y0, x1, y1)).resize((aw, ah), Image.LANCZOS)
                    if mx:
                        pic = pic.transpose(Image.FLIP_LEFT_RIGHT)
                    if my:
                        pic = pic.transpose(Image.FLIP_TOP_BOTTOM)
                    out.alpha_composite(pic, (ax, ay))
        return out

    def word(self, el, w, h, by):
        """A word in its style's face, weight and treatment, its capitals' height at the middle of its box."""
        style = self.styles['styles'][el['style']]
        treat = self.styles['treatments'][style['treatment']]
        text = el['text'] if 'text' in el else self.strings[el['text_key']].format(**el.get('vars', {}))
        size = el['size'] * by
        if style['font'] not in self.fonts:
            stop(f'the kit holds no face for the style {el["style"]}')
        font = ImageFont.truetype(os.path.join(ROOT, UI, self.fonts[style['font']]['file']), round(size))
        font.set_variation_by_axes([style['weight']])
        gap = style.get('tracking_em', 0) * size
        at = [font.getlength(text[:i]) + i * gap for i in range(len(text))]
        long = font.getlength(text) + (len(text) - 1) * gap
        cap = font.getbbox('H', anchor='ls')
        pad = round(size / 2)
        x0 = pad + (0 if el.get('align') == 'left' else (w - long) / 2)
        base = pad + h / 2 - (cap[1] + cap[3]) / 2
        W, H = round(w) + 2 * pad, round(h) + 2 * pad

        def letters(dy, stroke):
            mask = Image.new('L', (W, H), 0)
            pen = ImageDraw.Draw(mask)
            for i, ch in enumerate(text):
                pen.text((x0 + at[i], base + dy), ch, font=font, fill=255, anchor='ls', stroke_width=stroke, stroke_fill=255)
            return mask

        out = Image.new('RGBA', (W, H))
        lay = lambda colour, mask: out.alpha_composite(Image.merge('RGBA', [Image.new('L', (W, H), c) for c in colour[:3]] + [mask.point(lambda v: round(v * colour[3] / 255))]))
        if 'fill' in treat:
            lay(rgba_of(treat['base']), letters(treat['base_dy_em'] * size, round(treat.get('base_stroke_em', 0) * size / 2)))
            lay(rgba_of(treat['edge']), letters(treat['edge_dy_em'] * size, 0))
            up, down = font.getmetrics()
            grad = ramp(stops_of(treat['fill'], 'linear-gradient')[1], up + down).rotate(-90, expand=True).resize((W, up + down))
            fill = Image.new('RGBA', (W, H))
            fill.paste(grad, (0, round(base) - up))
            fill.putalpha(letters(0, 0))
            out.alpha_composite(fill)
        else:
            lay((0, 0, 0, 255), letters(by, 0).filter(ImageFilter.GaussianBlur(by / 2)))   # the row's shadow, `0 1px 1px #000`, in the window's pixels
            lay(rgba_of(treat['color']), letters(0, 0))
        return out, pad

    def draw(self, im, el, ox, oy, by, clip, paint, mount):
        box = el.get('box')
        if box is None:
            return
        x, y, w, h = ox + box[0] * by, oy + box[1] * by, box[2] * by, box[3] * by
        W, H = max(1, round(w)), max(1, round(h))
        name = el['name']
        if name.startswith(STAGE.SCENE):
            pass                                                    # the land's own painting, the stand-in: the reveal painting lies in its place
        elif name.startswith(PLATE.OWED):
            paint(im, [x, y, w, h])
        elif name.startswith(STAGE.ART):
            if mount is not None:
                self.put(im, mount['shade'], mount['shadeAt'][0], mount['shadeAt'][1], clip)
                self.put(im, mount['pic'], mount['at'][0], mount['at'][1], clip)
        elif el.get('picture') is not None:
            self.put(im, Image.new('RGBA', (W, H), STAGE.FLAT + (255,)), x, y, clip)   # the ride behind a panel, not drawn: a flat ground
        elif el.get('dim') not in (None, False):
            key = 'dim_layer' if el['dim'] is True else f'dim_layer_{el["dim"]}'
            self.put(im, Image.new('RGBA', (W, H), rgba_of(self.styles[key]['color'])), x, y, clip)
        if el.get('part') is not None:
            row = self.parts.get(el['part'])
            if row is None or row.get('file') is None or any(k in row for k in NOT_READ) or el.get('state') is not None:
                self.not_drawn.add(el['part'])
            else:
                layer = self.part(el, row, w, h, by)
                self.put(im, layer.transpose(Image.FLIP_LEFT_RIGHT) if el.get('flip') == 'h' else layer.transpose(Image.FLIP_TOP_BOTTOM) if el.get('flip') == 'v' else layer, x, y, clip)
        elif el.get('fill') is not None and not name.startswith(PLATE.OWED):
            flat_, lin, rad = rgba_of(el['fill']), stops_of(el['fill'], 'linear-gradient'), stops_of(el['fill'], 'radial-gradient')
            if flat_ is not None:
                self.put(im, Image.new('RGBA', (W, H), flat_), x, y, clip)
            elif lin is not None and lin[0] == '90deg':
                self.put(im, ramp(lin[1], W).resize((W, H)), x, y, clip)
            elif rad is not None and rad[0] == 'closest-side':
                round_ = Image.radial_gradient('L')                              # 0 at its middle, growing evenly to its corners
                side = round_.getpixel((0, round_.height // 2))                    # what it reads at the middle of a side: the nearest side
                strip = ramp(rad[1], side + 1)
                mask = round_.resize((W, H), Image.BILINEAR)
                layer = Image.merge('RGBA', [mask.point([strip.getpixel((min(v, side), 0))[c] for v in range(256)]) for c in range(4)])
                self.put(im, layer, x, y, clip)
            else:
                self.not_drawn.add(f'the fill of "{name}"')
        if el.get('text') is not None or el.get('text_key') is not None:
            layer, pad = self.word(el, w, h, by)
            self.put(im, layer, x - pad, y - pad, clip)
        for kid in el.get('children') or []:
            self.draw(im, kid, x, y, by, (x, y, x + w, y + h) if el.get('clip') else clip, paint, mount)

    def window(self, d, w, paint, mount):
        im = Image.new('RGB', tuple(int(v) for v in w['windowPx']), STAGE.FLAT)
        for el in d['elements']:
            self.draw(im, el, 0, 0, w['pxPerPt'], None, paint, mount)
        return im


def main():
    to = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else None        # a look: a folder that takes the record and the sheet
    words = data(os.path.join(AT, WORDS))
    second = data(os.path.join(AT, SECOND))['takes']['second']
    table = data('src/data/tables.json')['tables']['mounts']
    register = data(f'{STAGE.KIT}/register.json')
    styles = data('src/data/ui/styles.json')
    strings = {}
    def keys(d, at):
        for k, v in d.items():
            keys(v, at + [k]) if isinstance(v, dict) else strings.update({'.'.join(at + [k]): v})
    keys(data('src/data/text.json')['strings'], [])
    land_of = lambda mid: (table['rows'][mid].get('lands') or [None])[0]
    mount = next(mid for mid in table['order'] if land_of(mid) is not None)   # the first mount a lord gives, by the Stable's order
    part = register['parts'][f'picture.{mount}']
    cut_rel = f'{UI}/{part["file"]}'
    t, stands = words['take'], words['standPx']
    for rel in [t['file'], t['words'], second['file'], cut_rel] + t['passedIn']:
        if not os.path.exists(os.path.join(ROOT, rel)):
            stop(f'{rel} is not on this tree')
    if not os.path.basename(part['from']).startswith(STAGE.APPROVED):
        stop(f'{mount}: the kit\'s cut is from no approved picture: {part["from"]}')
    cut = Image.open(os.path.join(ROOT, cut_rel)).convert('RGBA')
    land = Image.open(os.path.join(ROOT, t['file'])).convert('RGB')
    was = Image.open(os.path.join(ROOT, second['file'])).convert('RGB')
    size = list(land.size)
    if list(cut.size) != part['size'] or list(was.size) != size:
        stop('the cut is not as large as its row says, or the third take is not of the second\'s size')
    if not stands or any(not within(b, [0, 0] + size) or b[2] <= 0 or b[3] <= 0 for b in stands):
        stop('the stand names no box, or a box of it does not lie in the take')
    wins = PLATE.windows_of(mount, size)
    families = sorted(wins)
    not_drawn = set()
    page = Page(register, styles, strings, not_drawn)

    windows, stills, befores = {}, {}, {}
    for fam in families:
        w = wins[fam]
        d = STAGE.layout_of(mount, fam)[1]
        place, room = w['placePx'], w['roomPx']
        at = STAGE.whole_of(room, cut.size)
        shade = shade_of(cut, at)
        p = land_piece(size, place, w['mostDrawnUp'], shade, stands)
        fits = p is not None and within(at, room) and within(on_take(shade, p), p['standPx'])
        shown = p if p is not None else dict(STAGE.fill_of(place, size))
        pic = cut if (round(at[2]), round(at[3])) == cut.size else cut.resize((round(at[2]), round(at[3])), Image.LANCZOS)
        soft = shade[3] * SOFT
        pad = round(soft * 3)
        oval = Image.new('L', (round(shade[2]) + 2 * pad, round(shade[3]) + 2 * pad), 0)
        ImageDraw.Draw(oval).ellipse((pad, pad, pad + round(shade[2]) - 1, pad + round(shade[3]) - 1), fill=DARK[3])
        dark = Image.new('RGBA', oval.size, DARK[:3] + (0,))
        dark.putalpha(oval.filter(ImageFilter.GaussianBlur(soft)))
        laid = dict(pic=pic, at=at, shade=dark, shadeAt=[shade[0] - pad, shade[1] - pad])
        stills[fam] = page.window(d, w, lambda im, pl, s=shown: REVEAL.lay(im, land, s['cutPx'], s['drawnPx'], pl), laid)
        b = second['windows'][fam]['shown']
        befores[fam] = page.window(d, w, lambda im, pl, s=b: REVEAL.lay(im, was, s['cutPx'], s['drawnPx'], pl), None)
        windows[fam] = dict(layout=w['layout'], windowPx=w['windowPx'], pxPerPt=w['pxPerPt'], placePx=w['placePx'], roomPx=w['roomPx'],
                            mostDrawnUp=w['mostDrawnUp'], coverScale=w['coverScale'], mountPx=rnd(at), shadePx=rnd(shade), fits=fits,
                            piece=None if p is None else dict(by='land.py land_piece', scale=rnd(p['scale']), cutPx=rnd(p['cutPx']), drawnPx=rnd(p['drawnPx']), standPx=p['standPx'],
                                                              shadeOnTheTakePx=rnd(on_take(shade, p)), mountOnTheTakePx=rnd(on_take(at, p))))

    # ---- the sheet ------------------------------------------------------------------------------------------------
    f_t, f_b, f_s = ImageFont.truetype(MAKE.BOLD, 30), ImageFont.truetype(MAKE.FONT, 18), ImageFont.truetype(MAKE.FONT, 15)
    small = lambda im, by: im.resize((round(im.width * by), round(im.height * by)), Image.LANCZOS)
    px = lambda fam: f'{int(wins[fam]["windowPx"][0])}x{int(wins[fam]["windowPx"][1])}'
    pct = lambda v: f'{round(v * 100)} percent'
    LABEL = 2 * 18 + 6                                                      # two lines of a label over each picture

    def said(fam):
        l = windows[fam]
        if not l['fits']:
            return f'{fam}, {px(fam)}, AT TRUE SIZE: THE THIRD TAKE, NO PIECE sets the shade whole on the stand; the place\'s fill is laid'
        return (f'{fam}, {px(fam)}, AT TRUE SIZE: THE THIRD TAKE, the land alone, drawn at {l["piece"]["scale"]:.2f} of its file; '
                f'the mount at {l["mountPx"][2] / cut.width:.2f} of its file, whole in its room; the shade whole on the stand')

    before = lambda fam: (f'{fam}: THE SECOND TAKE (the figure painted in) at {pct(SHOWN)}, the same page drawn over it', small(befores[fam], SHOWN))
    by_w = sorted(families, key=lambda f: -wins[f]['windowPx'][0])          # the widest window first
    tall = max(families, key=lambda f: wins[f]['windowPx'][1])
    rest = [f for f in by_w if f != tall]
    marked = land.copy()
    pen = ImageDraw.Draw(marked)
    for fam in families:
        if windows[fam]['piece'] is not None:
            c = windows[fam]['piece']['cutPx']
            pen.rectangle((c[0], c[1], c[0] + c[2] - 1, c[1] + c[3] - 1), outline=ROOM, width=6)
    for b in stands:
        pen.rectangle((b[0], b[1], b[0] + b[2] - 1, b[1] + b[3] - 1), outline=BOX, width=8)
    whole = (f'THE THIRD TAKE WHOLE, {size[0]}x{size[1]} px, at {pct(LESS)}: THE STAND (blue-green, a pick read by eye) and each window\'s piece (yellow)', small(marked, LESS))
    kit = ('THE MOUNT LAID: the kit\'s cut of the approved picture, at its file\'s size', Image.alpha_composite(Image.new('RGBA', cut.size, PAPER + (255,)), cut).convert('RGB'))
    # the left column: the windows but the tallest, one under the other, the second take's windows beside the narrower ones; the right column: the tallest
    left_w = max(wins[f]['windowPx'][0] for f in rest)
    placed, y = [], 0
    spare = [before(f) for f in by_w] + [whole, kit]

    def fill(x0, y0, wide, high):
        """The spare pictures that find room in a free box of the sheet, laid in shelves; the rest stay spare."""
        cx, cy, shelf = 0, 0, 0
        for item in list(spare):
            iw, ih = item[1].width, item[1].height + LABEL
            if cx + iw > wide and shelf and iw <= wide:
                cx, cy, shelf = 0, cy + shelf + M, 0
            if cx + iw <= wide and cy + ih <= high:
                placed.append((item[0], item[1], x0 + cx, y0 + cy))
                spare.remove(item)
                cx, shelf = cx + iw + M, max(shelf, ih)

    for fam in rest:
        placed.append((said(fam), stills[fam], 0, y))
        fill(stills[fam].width + M, y, left_w - stills[fam].width - M, stills[fam].height + LABEL)
        y += stills[fam].height + LABEL + M
    placed.append((said(tall), stills[tall], left_w + M, 0))
    under = stills[tall].height + LABEL + M
    fill(left_w + M, under, stills[tall].width, y - M - under)
    x = 0
    for item in spare:                                                      # what found no room: a last row
        placed.append((item[0], item[1], x, y)); x += item[1].width + M
    W = max(xx + im.width for _, im, xx, _ in placed) + 2 * M
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    count = sum(l['fits'] for l in windows.values())
    auto = (f"MEASURED by land.py: the third take is {t['file']} ({size[0]}x{size[1]} px), model {t['model']}, made {t['made']}; its words {t['words']}. The mount is {mount}, its land "
            f"{land_of(mount)}, its picture {cut_rel} ({cut.width}x{cut.height} px). The mount lies whole in its room and its shade whole on the stand in {count} of {len(families)} windows. "
            'THE PAGE IS DRAWN BY THIS SCRIPT from the kit\'s own files in the layouts\' own boxes, in each window\'s own pixels; IT IS NO STILL OF THE GAME, which lays no painting and no mount at Mount won today. '
            'Not drawn by this hand: the soft shadow under a panel, the ring of the button in focus' + (', and these parts: ' + ', '.join(sorted(not_drawn)) if not_drawn else '') +
            '. The flat ground round the upright phone\'s panel stands for the ride, which is not drawn.')
    head = [(f_t, words['title']), (f_b, MAKE.STATUS), (f_b, words['says']), (f_s, auto), (f_b, 'DOES THE CRISP FIGURE READ AS CUT OUT ON THE SOFT PAINTING: ' + words['cutOut']['says']),
            (f_b, 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md): ' + words['faults'])]
    lines = [(fo, l) for fo, tx in head for l in MAKE.wrap(probe, tx, fo, W - 2 * M)]
    top = sum(fo.size + 7 for fo, _ in lines) + M
    H = top + max(yy + im.height + LABEL for _, im, _, yy in placed) + M
    sheet = Image.new('RGB', (W, H), PAPER)
    pen = ImageDraw.Draw(sheet)
    y = M // 2
    for fo, l in lines:
        pen.text((M, y), l, font=fo, fill=INK); y += fo.size + 7
    for text, im, xx, yy in placed:
        label = MAKE.wrap(probe, text, f_s, max(im.width, 280))
        if len(label) > 2:                                                  # no label is cut short without a word
            stop(f'a label is longer than the two lines it is given: {text}')
        for i, l in enumerate(label):
            pen.text((M + xx, top + yy + i * 18), l, font=f_s, fill=INK)
        sheet.paste(im, (M + xx, top + yy + LABEL))
    folder = to or os.path.join(HERE, '..', 'proof')
    name = f'Dusk Knight - {words["file"]} - {sheet.width}x{sheet.height}.jpg'
    out = os.path.join(folder, name)
    record_at = os.path.join(to or HERE, RECORD)
    # THE SCRIPT REMOVES NO FILE: where the sheet it wrote before, by the one whole name its own record holds, has
    # another name than the new one and still lies there, it stops and writes nothing
    if to is None and os.path.exists(record_at):
        old = os.path.normpath(os.path.join(HERE, json.load(open(record_at))['sheet']['file']))
        if old != os.path.normpath(out) and os.path.exists(old):
            stop(f'a sheet of another name lies there ({os.path.basename(old)}): this script removes nothing')
    for q in QUALITIES:
        sheet.save(out, quality=q)
        if os.path.getsize(out) < MAKE.MOST:
            break
    else:
        stop(f'the sheet is {os.path.getsize(out)} B at the least quality tried')
    record = dict(
        what='The third take of the reveal painting of Mount won for land 1, the land alone, and the approved mount laid on it in the room each of the four windows keeps, with the piece of the painting each window is given, by its numbers.',
        row='O1727',
        status='A WORKING PICTURE ON A WORKING SHEET, NOT APPROVED. The third take; no fourth before Brandon or the lead has spoken (the lead\'s knp11 (4)).',
        take=dict(file=t['file'], sha256=sha(os.path.join(ROOT, t['file'])), px=size, model=t['model'], aspect=t['aspect'], made=t['made'], words=t['words'],
                  wordsSha256=sha(os.path.join(ROOT, t['words'])), passedIn=[dict(file=rel, sha256=sha(os.path.join(ROOT, rel))) for rel in t['passedIn']]),
        bound='nowhere: the game lays no painting and no mount at Mount won but the land\'s ground; neither the kit\'s register nor a pack names the take',
        pack='none: the script lays nothing in a pack and writes nothing under public/',
        rules=dict(piece='land.py land_piece', mount='stage.py whole_of (src/ui/art-fill.ts wholeOf, src/ui/art-size.ts artSize)', shade='land.py shade_of', noPiece='stage.py fill_of'),
        mount={'id': mount, 'land': land_of(mount), 'row': f'picture.{mount}', 'file': cut_rel, 'sha256': sha(os.path.join(ROOT, cut_rel)), 'px': list(cut.size), 'from': part['from']},
        stand=dict(boxesPx=stands, pick='read by eye on the take: the boxes that are level and plain; drawn on the sheet'),
        shade=dict(picks=dict(feet=FEET, wider=WIDER, flatness=FLATNESS, soft=SOFT, colour=list(DARK)), laidBy='this sheet\'s script; the page that lays the mount in the game names its own'),
        fitsAllFour=count == len(families),
        windows=windows,
        besideIt=dict(take='second', file=second['file'], sha256=sha(os.path.join(ROOT, second['file'])), piecesOf=f'{AT}/{SECOND}'),
        notDrawnOnTheSheet=sorted(not_drawn),
        sheet=dict(file=name if to else '../proof/' + name, bytes=os.path.getsize(out), sha256=sha(out), quality=q),
    )
    with open(record_at, 'w') as fh:
        json.dump(record, fh, indent=1)
        fh.write('\n')
    print(f'{RECORD} and the sheet written{" into " + to if to else ""}: {name}, {os.path.getsize(out)} B at quality {q}; whole in the room and on the stand in {count} of {len(families)}; ' +
          '; '.join(f'{fam} at {windows[fam]["piece"]["scale"]:.3f}' if windows[fam]['piece'] else f'{fam}: no piece' for fam in families))


if __name__ == '__main__':
    main()
