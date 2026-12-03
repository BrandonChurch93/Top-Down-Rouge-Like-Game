#!/usr/bin/env python3
"""The field's pictures of the interface kit: the ten digits of a number and an enemy's health mark.

    python3 pipeline/art/ui_kit.field.py            writes assets-src/ui-kit/field/, part.json and field.json
    python3 pipeline/art/ui_kit.field.py --check    says whether what lies there is what the sources give

Nothing is generated: the digits are set in the kit's face (assets-src/ui-kit/fonts/, weight and features as
the styles of the HUD's numerals name them), the health mark's track is cut from the kit's own groove
(assets-src/ui-kit/original/redraw/bar.groove.track.track.png, a byte copy of the planning record's), its
fill is the record's red of the HUD's health bar, two flat bands. The pictures reach the game through the
sheets' pack (`npm run art`, pipeline/art/PACK.md): this script writes the part's manifest, part.json, and the
pack is another owner's. Who lays them in the field is a painter under src/world/ (the scene's word).

NO NUMBER OF THE GAME IS TYPED. Read by name:
  src/scenes/level/standin-style.ts   RATIO.hpWide, RATIO.hpTall (the health mark's box, of the body's radius),
                                      COLOUR.numberEdge (the dark edge of a number)
  src/data/ui/styles.json             the weight of `number_gold` and of `small`, `features`
  src/data/settings.json              the unit: a length in L (SETTING, below)
  assets-src/ui-kit/kit.json          the groove's caps and well, the red's two bands
The picks of this file, each a look value the data does not hold, stand under PICKS with file and line.

Needs Pillow with raqm (the face's features). Reads no clock and no random number.
"""
import hashlib, json, math, os, re, sys
from PIL import Image, ImageDraw, ImageFont, features

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'assets-src/ui-kit')
OUT = 'field'

# PICKS
# The unit of the part: a body's radius. The track is drawn so that, laid at `scaleFor(part, r)`, its groove
# is the health mark's box of a body of the radius r. The setting named is the giant's (the largest body of
# the look sample that carries the mark: src/scenes/level/table.ts l.284, the forms elite, namedElite, giant
# and boss), so that his bar is the kit's groove at its own pixels and no smaller body's is enlarged.
SETTING = 'enemy_giant_body_radius_L'
# The dark edge round a digit, as a share of the digit's height: the stand-in lays its edge that far off
# (src/scenes/level/table.ts l.741, `tall * 0.06`). Here it runs all round, so a number reads on any ground.
EDGE_SHARE = 0.06
# The digits are set this many times larger and reduced once, whole (the edge is a count of whole pixels
# only at the larger size).
OVER = 8
GROOVE = 'bar.groove.track'
RED = 'bar.fill.red'
STYLES = ('number_gold', 'small')     # the two faces of a number in the field (src/scenes/level/kinds.ts l.403)


def read(path):
    with open(os.path.join(ROOT, path), encoding='utf8') as f: return f.read()


def named(text, name, path):
    """A value of a table of the scene's style file, by its name."""
    m = re.search(r'^\s*' + re.escape(name) + r':\s*(0x[0-9a-fA-F]+|[0-9.]+),', text, re.M)
    if not m: raise SystemExit(f'{path}: no value named {name}')
    v = m.group(1)
    return int(v, 16) if v.startswith('0x') else float(v)


def premult_reduce(im, size):
    """Reduce whole, the colour weighed by its alpha (no dark or pale fringe)."""
    return im.convert('RGBa').resize(size, Image.BOX).convert('RGBA')


def sources():
    style_path = 'src/scenes/level/standin-style.ts'
    style = read(style_path)
    styles = json.loads(read('src/data/ui/styles.json'))
    weights = {styles['styles'][s]['weight'] for s in STYLES}
    fonts = {styles['styles'][s]['font'] for s in STYLES}
    if len(weights) != 1 or len(fonts) != 1: raise SystemExit(f'the styles {STYLES} are not of one weight and one face: one set of digits cannot serve both')
    feats = [f.strip().strip("'\"") for f in styles['features'].split(',') if f.strip()]
    kit = json.loads(read('assets-src/ui-kit/kit.json'))
    setting = json.loads(read('src/data/settings.json')).get(SETTING)
    if not setting or setting.get('unit') != 'L': raise SystemExit(f'{SETTING} is no length in L of src/data/settings.json')
    groove = kit['rows'].get(GROOVE)
    if not groove or 'original' not in groove: raise SystemExit(f'kit.json holds no file for {GROOVE} (binds.json `also`, then --take)')
    red = kit['rows'][RED]
    face = kit['fonts'][fonts.pop()]
    return dict(hpWide=named(style, 'hpWide', style_path), hpTall=named(style, 'hpTall', style_path), edge=named(style, 'numberEdge', style_path),
                weight=weights.pop(), features=feats, groove=groove, red=red, face=face)


def make():
    """Every file of the part, in memory: name -> bytes, with the numbers a painter needs."""
    s = sources()
    if not features.check('raqm'): raise SystemExit('Pillow has no raqm: the face cannot be set with its features')
    left, top, right, bottom = s['groove']['well']
    gw, gh = s['groove']['size']
    well_tall = gh - top - bottom
    # The unit: `px` pixels of these pictures stand for the setting, a body's radius. The groove's height is
    # hpTall of the radius, so the radius is the groove's height over hpTall; and a digit's em is the same count
    # of pixels, so a number laid at scaleFor(part, its size in L) stands with its em at that size.
    px = well_tall / s['hpTall']
    em = px
    files, frames = {}, []

    # THE DIGITS
    big = ImageFont.truetype(os.path.join(SRC, s['face']['file']), em * OVER)
    big.set_variation_by_axes([s['weight']])
    feats = s['features']
    boxes = [big.getbbox(str(d), features=feats, anchor='ls') for d in range(10)]
    advances = {round(big.getlength(str(d), features=feats), 3) for d in range(10)}
    if len(advances) != 1: raise SystemExit(f'the figures are not of one width with the features {feats}: {sorted(advances)}')
    advance = advances.pop() / OVER
    rise = -min(b[1] for b in boxes) / OVER          # the tallest figure over the baseline
    sink = max(b[3] for b in boxes) / OVER           # the lowest under it (the round figures' overshoot)
    flat = [(-boxes[d][1]) for d in (1, 4, 7)]       # the figures that stand flat: their height is the figures' height
    digit_tall = max(flat) / OVER
    edge = EDGE_SHARE * digit_tall
    edge_over = max(1, round(edge * OVER))
    pad = math.ceil(edge) + 1
    cell_w = math.ceil(advance) + 2 * pad
    # Up and down the cell holds the figures' height in its middle, and above and below it the room of the
    # figure that reaches furthest past it (the round ones and the 5's flag), with the edge.
    room = math.ceil(max(rise - digit_tall, sink) + edge) + 1
    cell_h = math.ceil(digit_tall) + 2 * room
    edge_colour = ((s['edge'] >> 16) & 255, (s['edge'] >> 8) & 255, s['edge'] & 255, 255)
    for d in range(10):
        im = Image.new('RGBA', (cell_w * OVER, cell_h * OVER), edge_colour[:3] + (0,))
        # The figure stands in the middle of the cell: across by its even width, up and down by the figures' height.
        x = (cell_w - advance) / 2 * OVER
        base = (cell_h + digit_tall) / 2 * OVER
        ImageDraw.Draw(im).text((x, base), str(d), font=big, features=feats, anchor='ls', fill=(255, 255, 255, 255), stroke_width=edge_over, stroke_fill=edge_colour)
        out = premult_reduce(im, (cell_w, cell_h))
        name = f'digit_{d}'
        files[f'{OUT}/{name}.png'] = out
        frames.append({'name': name, 'file': f'{OUT}/{name}.png', 'anchor': [cell_w / 2, cell_h / 2]})

    # THE HEALTH MARK
    src = Image.open(os.path.join(SRC, s['groove']['original'])).convert('RGBA')
    if src.size != (gw, gh): raise SystemExit(f"{s['groove']['original']} is {src.size}, the record says {gw} x {gh}")
    cap_l, cap_r = s['groove']['caps']
    well_wide = round(well_tall * s['hpWide'] / s['hpTall'])
    wide = well_wide + left + right
    if wide < cap_l + cap_r or wide > gw: raise SystemExit('the groove cannot be cut to the health mark: its caps do not fit, or it is too short')
    half = wide // 2
    track = Image.new('RGBA', (wide, gh), (0, 0, 0, 0))
    # Both ends whole, the run cut in the middle; nothing stretched.
    track.paste(src.crop((0, 0, half, gh)), (0, 0))
    track.paste(src.crop((gw - (wide - half), 0, gw, gh)), (half, 0))
    # The rim: the track with its well made clear, to lie over the fill, so the fill's square ends are under
    # the groove's pointed ends. The well is what joins the groove's middle and is as dark as it.
    mid = track.getpixel((wide // 2, top + well_tall // 2))
    seen = Image.new('L', track.size, 0)
    near = lambda p: p[3] > 0 and max(abs(p[0] - mid[0]), abs(p[1] - mid[1]), abs(p[2] - mid[2])) <= WELL_NEAR
    stack = [(wide // 2, top + well_tall // 2)]
    tp, sp = track.load(), seen.load()
    while stack:
        x, y = stack.pop()
        if x < 0 or y < 0 or x >= wide or y >= gh or sp[x, y] or not near(tp[x, y]): continue
        sp[x, y] = 255
        stack += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    rim = track.copy()
    rp = rim.load()
    for y in range(gh):
        for x in range(wide):
            if sp[x, y]: rp[x, y] = (0, 0, 0, 0)
    # The fill: the groove's box, the record's two flat bands, split at the middle.
    hexa = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
    fill_over = Image.new('RGBA', (well_wide, well_tall * 2), hexa(s['red']['top']))
    fill_over.paste(hexa(s['red']['bottom']), (0, well_tall, well_wide, well_tall * 2))
    fill = premult_reduce(fill_over, (well_wide, well_tall))
    centre = [left + well_wide / 2, top + well_tall / 2]
    files[f'{OUT}/health_track.png'] = track
    files[f'{OUT}/health_fill.png'] = fill
    files[f'{OUT}/health_rim.png'] = rim
    frames.append({'name': 'health_track', 'file': f'{OUT}/health_track.png', 'anchor': centre, 'from': s['groove']['original']})
    frames.append({'name': 'health_fill', 'file': f'{OUT}/health_fill.png', 'anchor': [0, well_tall / 2]})
    frames.append({'name': 'health_rim', 'file': f'{OUT}/health_rim.png', 'anchor': centre, 'from': s['groove']['original']})

    part = {
        'part': 'ui-kit',
        'pack': 'common',
        'size': {'px': round(px, 6), 'setting': SETTING},
        'alpha': 'asis',
        'made': 'code',
        'frames': frames,
    }
    r6 = lambda v: round(v, 6)
    field = {
        'note': 'Written by `python3 pipeline/art/ui_kit.field.py`; never by hand. What a painter of the field needs beside the pack: every length is a share, none a size of the game. The pictures are the frames `ui-kit/<name>` of the pack `common`.',
        'unit': {'px': r6(px), 'setting': SETTING, 'why': 'px pixels of these pictures stand for a body\'s radius: the groove\'s height over RATIO.hpTall (src/scenes/level/standin-style.ts). A digit\'s em is the same count of pixels.'},
        'number': {
            'frames': [f'ui-kit/digit_{d}' for d in range(10)],
            'lay': 'each digit at scaleFor(the part ui-kit, the number\'s size in L) of src/world/sheets/pack.ts: the size is the em, as the type table gives it (research/round7/compose/dk/README.md l.48 `mark`, l.55 `hud`). The anchor is the cell\'s middle; the step from digit to digit is `step_of_em` of the size. The face is white: tint it; the edge is dark and stays dark under a tint.',
            'face': {'file': s['face']['file'], 'weight': s['weight'], 'features': feats},
            'em_px': r6(em),
            'cell_px': [cell_w, cell_h],
            'cell_wide_over_tall': r6(cell_w / cell_h),
            'digit_tall_of_cell': r6(digit_tall / cell_h),
            'digit_tall_of_em': r6(digit_tall / em),
            'step_of_em': r6(advance / em),
            'step_of_digit_tall': r6(advance / digit_tall),
            'cell_tall_of_em': r6(cell_h / em),
            'edge_of_digit_tall': EDGE_SHARE,
            'edge_px': r6(edge),
            'edge_colour': '#%06x' % s['edge'],
            'over_and_under_px': [r6(rise - digit_tall), r6(sink)],
        },
        'health': {
            'frames': {'track': 'ui-kit/health_track', 'fill': 'ui-kit/health_fill', 'rim': 'ui-kit/health_rim'},
            'lay': 'at scaleFor(the part ui-kit, the body\'s radius), the bar\'s middle on the anchor: the track; then the fill, its anchor (the middle of its left end) on the groove\'s left end and its width times the share left; then the rim over both. The fill is two flat bands, so a width of its own changes no pixel of its look.',
            'track_px': [wide, gh],
            'groove_px': [well_wide, well_tall],
            'groove_inset_of_track': {'left': r6(left / wide), 'top': r6(top / gh), 'right': r6(right / wide), 'bottom': r6(bottom / gh)},
            'track_over_groove': {'wide': r6(wide / well_wide), 'tall': r6(gh / well_tall)},
            'groove_of_radius': {'wide': r6(well_wide / px), 'tall': r6(well_tall / px)},
            'stand_in': {'wide': s['hpWide'], 'tall': s['hpTall']},
            'fill': {'top': s['red']['top'], 'bottom': s['red']['bottom']},
            'cut_from': s['groove']['original'],
        },
    }
    return files, part, field


def finish(field, out):
    """The sha256 of every picture, into field.json: a file changed by hand is seen by the test without Python."""
    field['files'] = {name: hashlib.sha256(b).hexdigest() for name, b in sorted(out.items()) if name.endswith('.png')}
    return field


# The well is told from the rim by its colour: within this of the groove's middle, each channel. PICK,
# MEASURED on the kit's groove, columns 40 to 474: rows 7 to 22 differ from the middle by 11 at most; row 6,
# the shadow the rim throws into the well, by 39 to 47; the rim (rows 5 and 23 and beyond) by 68 and more.
# So the shadow line stays with the rim and lies over the fill, as it does in the kit's bars.
WELL_NEAR = 24


def png_bytes(im):
    import io
    b = io.BytesIO()
    im.save(b, 'PNG', optimize=False, compress_level=9)
    return b.getvalue()


def text(obj):
    return (json.dumps(obj, indent=2, ensure_ascii=False) + '\n').encode('utf8')


def main():
    files, part, field = make()
    out = {name: png_bytes(im) for name, im in files.items()}
    out['part.json'] = text(part)
    out['field.json'] = text(finish(field, out))
    if '--check' in sys.argv:
        bad = []
        for name, b in out.items():
            p = os.path.join(SRC, name)
            if not os.path.exists(p): bad.append(f'{name}: not there')
            elif open(p, 'rb').read() != b: bad.append(f'{name}: not what the sources give')
        there = {f'{OUT}/{n}' for n in os.listdir(os.path.join(SRC, OUT))} if os.path.isdir(os.path.join(SRC, OUT)) else set()
        for extra in sorted(there - set(out)): bad.append(f'{extra}: a file the script does not write')
        for b in bad: print('ui kit field:', b)
        print(f'ui kit field: {len(out)} files checked, {len(bad)} faults')
        sys.exit(1 if bad else 0)
    os.makedirs(os.path.join(SRC, OUT), exist_ok=True)
    for old in os.listdir(os.path.join(SRC, OUT)):
        if f'{OUT}/{old}' not in out: os.remove(os.path.join(SRC, OUT, old))
    for name, b in out.items():
        with open(os.path.join(SRC, name), 'wb') as f: f.write(b)
    n = field['number']
    h = field['health']
    print(f"ui kit field: {len(out)} files; unit {part['size']['px']} px a {SETTING}; digits em {n['em_px']} px, cell {n['cell_px']}, figure {n['digit_tall_of_em']} of the em, step {n['step_of_em']} of the em, edge {n['edge_px']} px; "
          f"health track {h['track_px']}, groove {h['groove_px']} ({h['groove_of_radius']['wide']} by {h['groove_of_radius']['tall']} of the radius)")
    for name, b in sorted(out.items()): print(f'  {name}  {len(b)} bytes  sha256 {hashlib.sha256(b).hexdigest()}')


if __name__ == '__main__':
    main()
