#!/usr/bin/env python3
"""part-edges.py: where the PAINT of the kit's pictures stands, as a table the strip's words are laid by.

    python3 tests/ui/fit/part-edges.py            writes src/ui/part-edges.json
    python3 tests/ui/fit/part-edges.py --check    writes nothing; exit 1 if the file on hand differs
    python3 tests/ui/fit/part-edges.py --check --kit=<folder>    the same of another kit's folder (a test's copy)

The lead's rule of Dec 6, 2026, 1:48 and 1:50 AM MT (Brandon named the top strip first): a word stands in the
middle of the room THE EYE SEES, "from the ink to the nearest other thing at each side", and "the room's ends
are the PAINTED edges at the word's rows, read from the kit's pictures by a script into a carried table"; a
word on a label plate stands "in the middle of the plate's PAINTED FACE, the flat face the eye sees inside the
rim, the bevel, the studs, the lip and the shadow, and not in the middle of the picture's box".

The register tells a picture's box and, of a plate, how far in its ends' art reaches (`clear_from`). It does not
tell where the paint of a seal or an icon stops inside its box, nor a plate's face from its top and its foot.
This script reads both from the pictures the built game draws (public/assets/ui/kit/register.json `parts`), for
every part that is a picture of one file (`size`: the picture's own, so a reader can tell its scale as drawn):

  a piece (a seal, an icon): `paint` [left, top, right, foot], how far in from each side of the picture its
      paint begins, in the picture's own pixels: left and right as the middle one of the rows of its middle
      third (where a word beside it stands), top and foot of the whole. `lit`, where it differs: the same
      of the paint the eye tells from the dark ground of the strip's plates, read at the size a window
      draws it (a seal's rim in its own shade is paint, and on a dark plate it is not where the eye ends
      the seal). `lit_on`: the same on another dark plate of the strip, by that plate's name, where it differs.
      `ends` [left, right]: how far in from the picture's left and right its paint begins at its farthest,
      over all its rows (an X's arms, where `paint` tells its crossing): a group of an icon and its word is
      set in the middle of its plate by these two ends.
  a plate: `paint` as a piece's (where its own paint ends, for a word on a plate this one lies over), and
      `face` [left, top, right, foot], how far in from each side of the picture its flat face begins: top
      and foot down the middle of its run, left and right along the rows of the face's middle third, each the
      first pixel outward that is no longer the face's ground (a rim, a bevel, a stud, a chevron's point).
      A bar's track, which the register gives a `rim` (the track with its well cut clear, laid over the
      fill): its face is the rim's hole, which is all of a fill the eye sees.
      `flat` [top, foot], how far in from the picture's top and foot its LIT FLAT FACE begins (`flat`): the face
      less the shade, the highlight and the hairline that lie inside its gold line.
      `flat_ends` [left, right], how far in from the picture's left and right its LIT FLAT FACE begins across, at
      the rows where a word stands (`flat_ends`): the face less the shade that lies inside its rim at each end.

`paint_rows`, `lit_rows`, `face_rows`: the left and right of `paint`, of `lit` and of `face` again, band by band: the rows from the
paint's (the face's) top to its foot in seventy-two runs of equal height, each [left, right] as the middle one of its
rows; written only where a band differs (a round seal, a stack of coins, a chevron's point), so a word is laid by
the ends AT ITS OWN ROWS.

A part whose face cannot be told (no flat run through its middle) is left out, and the game lays its words as
before. Nothing here is a number of the game: those below say how a pixel is read.
"""
import json, os, sys

from PIL import Image

sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'kit-register'))
import strips  # noqa: E402  (tests/ui/kit-register/strips.py: a row written as strips is read as the whole it stands for)

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
OUT = os.path.join(ROOT, 'src', 'ui', 'part-edges.json')
KIT = os.path.join('public', 'assets', 'ui')
# The kit's folder: the game's own, or another named by --kit=<folder> (a test's copy; the table is then only checked, never written).
KIT_DIR = next((a.split('=', 1)[1] for a in sys.argv[1:] if a.startswith('--kit=')), os.path.join(ROOT, KIT))
SEEN = 128                                  # a pixel is painted from this alpha up
OFF = 48                                    # a channel this far off the ground is no longer the ground
THIRD = 3
DARK_PLATES = ('pill.dark.plain', 'plate.level')  # the plates whose grounds the strip's pieces are told from: `lit` by the first, `lit_on` by each other where it differs
DRAWN = 0.4                                 # the share of its own size a window draws a seal or an icon at, about (a third to a half)
FLAT_LEVELS = 4                             # levels of 255: a row within this of the face's own light is of the lit flat face (the lead's rulings of 6:41 and 8:08 AM MT)
FLAT_BEHIND = 12                            # the rows behind the walk whose mean is a shaded face's own light where the row stands
FLAT_REACH = 1 / 12                         # the share of a plate's height within which the shade its rim throws on its face ends, across
FLAT_EVEN = 4                               # pixels of the picture: the shade inside a rim is so much alike at a plate's two ends, or `flat_ends` is no reading
FLAT_LEAST = 0.25                           # the least share of a plate's height a face takes: a reading under it is no reading
LIGHT = (0.2126, 0.7152, 0.0722)            # the light of a pixel: the weights of Rec. 709 on its red, green and blue
BANDS = 72                                  # a shape's ends are told in so many runs of rows, top to foot


def median(values):
    s = sorted(values)
    return s[len(s) // 2]


def bands(top, foot):
    """The rows from top to foot in BANDS runs of equal height (the last takes the rest)."""
    high = foot - top + 1
    return [range(top + (high * k) // BANDS, top + (high * (k + 1)) // BANDS) for k in range(BANDS)]


def across(ends, top, foot):
    """Left and right, each the middle one of the rows of the middle third; and band by band, where a band differs."""
    third = (foot - top + 1) // THIRD
    mid = [ends(y) for y in range(top + third, foot - third + 1)]
    mid = [e for e in mid if e is not None]
    if not mid: return None, None
    whole = [median([e[0] for e in mid]), median([e[1] for e in mid])]
    rows = []
    for band in bands(top, foot):
        got = [e for e in (ends(y) for y in band) if e is not None]
        rows.append([median([e[0] for e in got]), median([e[1] for e in got])] if got else whole)
    return whole, (rows if any(r != whole for r in rows) else None)


def lit_piece(im, dark):
    """Where a picture's paint is told from a dark ground AS DRAWN: the picture is laid on that ground and read at
    DRAWN of its size (a rim in the picture's own shade, a soft edge, blend into the ground at the size a window
    draws it, and a reader's eye and a still's pixels take the piece to end where they do), then told in the
    picture's own pixels."""
    w, h = im.size
    small = (max(1, round(w * DRAWN)), max(1, round(h * DRAWN)))
    on = Image.alpha_composite(Image.new('RGBA', im.size, tuple(dark[:3]) + (255,)), im).resize(small, Image.LANCZOS)
    paint, rows = piece(on, dark)
    if paint is None: return None, None
    up = lambda v, by: int(round(v * by))
    paint = [up(paint[0], w / small[0]), up(paint[1], h / small[1]), up(paint[2], w / small[0]), up(paint[3], h / small[1])]
    rows = None if rows is None else [[up(l, w / small[0]), up(r, w / small[0])] for l, r in rows]
    return paint, rows


def piece(im, dark=None):
    """Where a picture's paint stands; with `dark`, where its paint is told from that dark ground."""
    w, h = im.size
    px = im.load()
    seen = lambda p: p[3] >= SEEN and (dark is None or max(abs(p[0] - dark[0]), abs(p[1] - dark[1]), abs(p[2] - dark[2])) > OFF)
    rows = [y for y in range(h) if any(seen(px[x, y]) for x in range(w))]
    if not rows: return None, None
    top, foot = rows[0], rows[-1]

    def ends(y):
        xs = [x for x in range(w) if seen(px[x, y])]
        return [xs[0], w - 1 - xs[-1]] if xs else None
    whole, by_band = across(ends, top, foot)
    if whole is None: return None, None
    return [whole[0], top, whole[1], h - 1 - foot], by_band


def hole(rim, row):
    """The face of a bar's track: the hole of its rim (the track with its well cut clear), which is all of a fill the eye sees."""
    w, h = rim.size
    a = rim.getchannel('A').load()
    caps = row.get('caps') or [0, 0]
    mid = int(caps[0] + (w - caps[0] - caps[1]) / 2)
    if a[mid, h // 2] >= SEEN: return None, None
    top = h // 2
    while top - 1 >= 0 and a[mid, top - 1] < SEEN: top -= 1
    foot = h // 2
    while foot + 1 < h and a[mid, foot + 1] < SEEN: foot += 1

    def ends(y):
        left = mid
        while left - 1 >= 0 and a[left - 1, y] < SEEN: left -= 1
        right = mid
        while right + 1 < w and a[right + 1, y] < SEEN: right += 1
        return [left, w - 1 - right]
    whole, by_band = across(ends, top, foot)
    if whole is None: return None, None
    return [whole[0], top, whole[1], h - 1 - foot], by_band


def plate(im, row):
    w, h = im.size
    px = im.load()
    caps = row.get('caps') or [0, 0]
    mid = int(caps[0] + (w - caps[0] - caps[1]) / 2)
    off = lambda p, g: p[3] < SEEN or max(abs(p[0] - g[0]), abs(p[1] - g[1]), abs(p[2] - g[2])) > OFF
    ground = px[mid, h // 2]
    if ground[3] < SEEN: return None, None
    top = h // 2
    while top - 1 >= 0 and not off(px[mid, top - 1], ground): top -= 1
    foot = h // 2
    while foot + 1 < h and not off(px[mid, foot + 1], ground): foot += 1

    def ends(y):
        g = px[mid, y]
        left = mid
        while left - 1 >= 0 and not off(px[left - 1, y], g): left -= 1
        right = mid
        while right + 1 < w and not off(px[right + 1, y], g): right += 1
        return [left, w - 1 - right]
    whole, by_band = across(ends, top, foot)
    if whole is None: return None, None
    return [whole[0], top, whole[1], h - 1 - foot], by_band


def rows_light(im, row):
    """The light of each row of a plate's picture: the middle value (the median) of the light of its pixels over
    the plate's run, between its caps (the caps hold the rounded ends, studs and points; the run is what a plate
    drawn longer repeats)."""
    w, h = im.size
    caps = row.get('caps') or [0, 0]
    data = im.tobytes()                         # RGBA, four bytes a pixel
    out = []
    for y in range(h):
        at = range((y * w + caps[0]) * 4, (y * w + w - caps[1]) * 4, 4)
        run = sorted(data[i] * LIGHT[0] + data[i + 1] * LIGHT[1] + data[i + 2] * LIGHT[2] for i in at)
        half = len(run) // 2
        out.append(0.0 if not run else run[half] if len(run) % 2 else (run[half - 1] + run[half]) / 2)
    return out


def flat(im, face, row):
    """The LIT FLAT FACE of a plate, up and down (the lead's ruling of Dec 6, 2026, 4:09 AM MT: "from the first row
    under the top's shade and highlight to the last row above the bottom's hairline or shade"; his ruling of 5:37 AM
    on the sixth reader's ninth table: a tail's clear rows are counted to that last row, not to the gold line).
    THE BOUND OF A PLATE THAT FADES (his ruling D1 of 8:08 AM MT): "the face's last row is the last row whose light
    is within 4 levels of the face's light beside the word's foot (both readers' count)", and (8:09 AM) the rows
    are taken "from a measure of the plate's own picture (the kit's file), not from a reader's still".
    READ AS THE KIT BUILDER READS IT (his `face_inset`, assets-src/ui-kit/faces/inset.py on agent/world-kit, the ONE
    WAY of his mail of 8:29 AM MT; until that word of the register is on main this table carries the same reading,
    so the two do not part): a word stands in the middle third of a plate's rows; the face's own light is the
    straight line fitted (least squares) to the rows' light over that third. A FLAT face (the line changes by no
    more than FLAT_LEVELS over the third): the light beside the word's foot is the line's value at the third's last
    row, beside its head the value at its first; from each a walk goes out while a row stays within FLAT_LEVELS of
    it. A SHADED face (the line changes by more: a chip, the dark pill, the gold button): a row is held to the mean
    of the FLAT_BEHIND rows behind the walk, so an even shade is followed and the rim's fade ends it.
    [top, foot], each from its own side of the picture, never outside `face`; None where the rows of the middle
    third themselves stand more than FLAT_LEVELS off their line (hammered gold whose light runs unevenly: the kit
    builder asks no such row either) or the face so read takes under FLAT_LEAST of the plate's height: no reading,
    and the words are laid by `face`."""
    light = rows_light(im, row)
    h = len(light)
    head, foot = h // THIRD, h - h // THIRD - 1
    n = foot - head + 1
    if n < 2: return None
    mean_y = (head + foot) / 2
    mean_l = sum(light[head:foot + 1]) / n
    slope = sum((y - mean_y) * (light[y] - mean_l) for y in range(head, foot + 1)) / sum((y - mean_y) ** 2 for y in range(head, foot + 1))
    line = lambda y: mean_l + slope * (y - mean_y)
    # A face whose rows stand off their own line where the word stands is no even face (hammered gold): no reading.
    if max(abs(light[y] - line(y)) for y in range(head, foot + 1)) > FLAT_LEVELS: return None
    shaded = abs(slope * (foot - head)) > FLAT_LEVELS

    def reach(start, step, own):
        behind = light[head:foot + 1][::step]       # the rows behind the walk, the nearest last
        y = start
        while 0 <= y + step < h:
            held = sum(behind[-FLAT_BEHIND:]) / len(behind[-FLAT_BEHIND:]) if shaded else own
            if abs(light[y + step] - held) > FLAT_LEVELS: break
            y += step
            behind.append(light[y])
        return y
    first, last = reach(head, -1, line(head)), reach(foot, 1, line(foot))
    if last - first + 1 < FLAT_LEAST * h: return None
    return [max(first, face[1]), max(h - 1 - last, face[3])]


def flat_ends(im, face, row):
    """The LIT FLAT FACE of a plate ACROSS, at the rows where a word stands (the lead's ruling (A) of Dec 6, 2026,
    10:35 AM MT on the sixth reader's sixteenth table: "the room is the lit face from the inner rim to the key cap,
    NEVER the plate's outer box"; the reader's inner rim stood where the SHADE the rim throws on the face ends: on
    the dimmed plate of the computer's tool row 3 px further in than `face`, on the gold one at the first column
    after the dark hairline). The light of a column is the middle value of its pixels over the middle third of the
    plate's rows. At each end, in the columns from `face`'s end inward as far as a share FLAT_REACH of the plate's
    height (where a rim's shade lies), first the columns still lighter than the face's own light by more than
    FLAT_LEVELS are passed (what is left of the rim), then the columns darker by more than FLAT_LEVELS (the shade;
    D1's measure: "within 4 levels of the face's light"), and the flat face begins after them: at `face`'s end where
    no column is so (one column between the two may pass through the face's light on its way down). The face's own light there is the middle value of the columns of the next such run inward. [left, right], each from its own side of the picture; None where the face is too short for the runs or
    the two ends' shades differ by more than FLAT_EVEN (a face lit from one side: no reading)."""
    w, h = im.size
    head, foot = h // THIRD, h - h // THIRD - 1
    reach = max(1, round(h * FLAT_REACH))
    if foot <= head or face[0] + face[2] + 4 * reach >= w: return None
    data = im.tobytes()

    def light(x):
        run = sorted(data[(y * w + x) * 4] * LIGHT[0] + data[(y * w + x) * 4 + 1] * LIGHT[1] + data[(y * w + x) * 4 + 2] * LIGHT[2] for y in range(head, foot + 1))
        half = len(run) // 2
        return run[half] if len(run) % 2 else (run[half - 1] + run[half]) / 2

    def end(start, step):
        own = median([light(start + step * (reach + k)) for k in range(reach)])
        k = 0
        while k < reach and light(start + step * k) - own > FLAT_LEVELS: k += 1     # what is left of the rim's own light
        # One column between the two may pass through the face's light on its way from the rim's light down to its shade.
        if 0 < k < reach - 1 and own - light(start + step * (k + 1)) > FLAT_LEVELS: k += 1
        while k < reach and own - light(start + step * k) > FLAT_LEVELS: k += 1     # the shade it throws
        return k
    ends = [face[0] + end(face[0], 1), face[2] + end(w - 1 - face[2], -1)]
    if abs((ends[0] - face[0]) - (ends[1] - face[2])) > FLAT_EVEN: return None
    return ends


def main():
    if KIT_DIR != os.path.join(ROOT, KIT) and '--check' not in sys.argv[1:]:
        print('part-edges: a table is written from the game\'s own kit only; name --check with --kit')
        sys.exit(1)
    register = json.load(open(os.path.join(KIT_DIR, 'kit', 'register.json'), encoding='utf-8'))
    parts = {}
    # The dark grounds the strip's icons and seal lie on: the middle of each of its dark plates.
    darks = {}
    for plate_name in DARK_PLATES:
        dark_im = Image.open(os.path.join(KIT_DIR, register['parts'][plate_name]['file'])).convert('RGBA')
        darks[plate_name] = dark_im.getpixel((dark_im.size[0] // 2, dark_im.size[1] // 2))
    for name in sorted(register['parts']):
        row = register['parts'][name]
        path = os.path.join(KIT_DIR, row.get('file', ''))
        if not isinstance(row.get('file'), str) or not os.path.isfile(path) or row.get('turned') is True: continue
        # A row written as the strips of its band names a pack: measured as the whole picture it stands for (R210).
        im = strips.whole_of(path, row).convert('RGBA')
        if list(im.size) != list(row.get('size', [])): continue
        if row.get('kind') not in ('piece', 'plate'): continue
        out = {'size': list(im.size)}
        paint, paint_rows = piece(im)
        if paint is not None: out['paint'] = paint
        # A piece's farthest paint, for a group that is set by its ink's two ends (an icon beside its word on a button).
        if row.get('kind') == 'piece':
            reach = im.getchannel('A').point(lambda v: 255 if v >= SEEN else 0).getbbox()
            if reach is not None: out['ends'] = [reach[0], im.size[0] - reach[2]]
        # A piece's ends row by row are told once: of its lit paint (what a word beside it is laid by).
        lit, lit_rows = lit_piece(im, darks[DARK_PLATES[0]]) if row.get('kind') == 'piece' else (None, None)
        if lit is not None:
            out['lit'] = lit
            if lit_rows is not None: out['lit_rows'] = lit_rows
            # On another dark plate, where the eye ends the piece elsewhere (a rim in shade is told from a darker ground and not from a lighter).
            for plate_name in DARK_PLATES[1:]:
                other, other_rows = lit_piece(im, darks[plate_name])
                if other is not None and (other, other_rows) != (lit, lit_rows):
                    out.setdefault('lit_on', {})[plate_name] = {'lit': other, **({'lit_rows': other_rows} if other_rows is not None else {})}
        elif paint_rows is not None: out['paint_rows'] = paint_rows
        if row.get('kind') == 'plate':
            rim = os.path.join(KIT_DIR, row['rim']) if isinstance(row.get('rim'), str) else None
            cut = Image.open(rim).convert('RGBA') if rim is not None and os.path.isfile(rim) else None
            face, face_rows = hole(cut, row) if cut is not None and cut.size == im.size else plate(im, row)
            if face is not None: out['face'] = face
            if face_rows is not None: out['face_rows'] = face_rows
            lit_flat = flat(im, face, row) if face is not None else None
            if lit_flat is not None: out['flat'] = lit_flat
            ends = flat_ends(im, face, row) if face is not None else None
            if ends is not None: out['flat_ends'] = ends
        if len(out) > 1: parts[name] = out
    table = {
        'note': 'Made by tests/ui/fit/part-edges.py from the pictures of public/assets/ui/kit; do not edit by hand. In the pictures\' own pixels, each from its own side: [left, top, right, foot]; *_rows: [left, right] in each of the runs of rows from that top to that foot.',
        'parts': parts,
    }
    rows = ',\n'.join(f'  {json.dumps(name)}: {json.dumps(parts[name])}' for name in parts)
    text = '{\n "note": ' + json.dumps(table['note'], ensure_ascii=False) + ',\n "parts": {\n' + rows + '\n }\n}\n'
    if '--check' in sys.argv[1:]:
        on_hand = open(OUT, encoding='utf-8').read() if os.path.isfile(OUT) else ''
        if on_hand != text:
            print('part-edges: src/ui/part-edges.json is not what the pictures give; run tests/ui/fit/part-edges.py')
            sys.exit(1)
        print(f'part-edges: {len(parts)} parts, as carried')
        return
    with open(OUT, 'w', encoding='utf-8') as f: f.write(text)
    print(f'part-edges: {len(parts)} parts written')


if __name__ == '__main__':
    main()
