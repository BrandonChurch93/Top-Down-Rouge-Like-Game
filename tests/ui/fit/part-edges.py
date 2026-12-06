#!/usr/bin/env python3
"""part-edges.py: where the PAINT of the kit's pictures stands, as a table the strip's words are laid by.

    python3 tests/ui/fit/part-edges.py            writes src/ui/part-edges.json
    python3 tests/ui/fit/part-edges.py --check    writes nothing; exit 1 if the file on hand differs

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
  a plate: `paint` as a piece's (where its own paint ends, for a word on a plate this one lies over), and
      `face` [left, top, right, foot], how far in from each side of the picture its flat face begins: top
      and foot down the middle of its run, left and right along the rows of the face's middle third, each the
      first pixel outward that is no longer the face's ground (a rim, a bevel, a stud, a chevron's point).
      A bar's track, which the register gives a `rim` (the track with its well cut clear, laid over the
      fill): its face is the rim's hole, which is all of a fill the eye sees.
      `flat` [top, foot], how far in from the picture's top and foot its LIT FLAT FACE begins (`flat`): the face
      less the shade, the highlight and the hairline that lie inside its gold line.

`paint_rows`, `lit_rows`, `face_rows`: the left and right of `paint`, of `lit` and of `face` again, band by band: the rows from the
paint's (the face's) top to its foot in seventy-two runs of equal height, each [left, right] as the middle one of its
rows; written only where a band differs (a round seal, a stack of coins, a chevron's point), so a word is laid by
the ends AT ITS OWN ROWS.

A part whose face cannot be told (no flat run through its middle) is left out, and the game lays its words as
before. Nothing here is a number of the game: those below say how a pixel is read.
"""
import json, os, sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
OUT = os.path.join(ROOT, 'src', 'ui', 'part-edges.json')
KIT = os.path.join('public', 'assets', 'ui')
SEEN = 128                                  # a pixel is painted from this alpha up
OFF = 48                                    # a channel this far off the ground is no longer the ground
THIRD = 3
DARK_PLATES = ('pill.dark.plain', 'plate.level')  # the plates whose grounds the strip's pieces are told from: `lit` by the first, `lit_on` by each other where it differs
DRAWN = 0.4                                 # the share of its own size a window draws a seal or an icon at, about (a third to a half)
FLAT_OFF = 8                                # a row this far of a channel off the rows before it is no longer the flat face (a hairline, a shade, a bevel)
FLAT_RUN = 6                                # the rows before it that a row is told against (their middle colour)
FLAT_ACROSS = 64                            # a row's colour is the middle one of about so many of its pixels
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


def flat(im, face):
    """The LIT FLAT FACE of a plate, up and down (the lead's ruling of Dec 6, 2026, 4:09 AM MT: "from the first row
    under the top's shade and highlight to the last row above the bottom's hairline or shade"; his ruling of 5:37 AM
    on the sixth reader's ninth table: a tail's clear rows are counted to that last row, not to the gold line).
    `face` ends where a row is no longer the ground to OFF, and a dark hairline or a cast shade on a dark ground
    is nearer the ground than that: read at half its size it stands as rows of its own under the face. Told here
    row by row from the face's middle outward, each row the middle colour of the face's middle third: the flat
    face ends before the first row that stands FLAT_OFF of a channel off the middle colour of the FLAT_RUN rows
    before it (a face that fades slowly from row to row does not end; a hairline, a shade's start, a bevel does).
    [top, foot], each from its own side of the picture, never outside `face`."""
    w, h = im.size
    px = im.load()
    left, top, right, foot = face
    third = (w - left - right) // THIRD
    xs = range(left + third, w - right - third, max(1, (w - left - right - third - third) // FLAT_ACROSS))
    if len(xs) == 0: return [top, foot]
    row = lambda y: tuple(median([px[x, y][c] for x in xs]) for c in range(3))
    first, last = top, h - 1 - foot
    start = (first + last) // 2

    def walk(step, end):
        y = start
        seen = [row(y)]
        while y != end:
            c = row(y + step)
            run = seen[-FLAT_RUN:]
            g = tuple(median([q[i] for q in run]) for i in range(3))
            if max(abs(c[i] - g[i]) for i in range(3)) > FLAT_OFF: break
            y += step
            seen.append(c)
        return y
    return [walk(-1, first), h - 1 - walk(1, last)]


def main():
    register = json.load(open(os.path.join(ROOT, KIT, 'kit', 'register.json'), encoding='utf-8'))
    parts = {}
    # The dark grounds the strip's icons and seal lie on: the middle of each of its dark plates.
    darks = {}
    for plate_name in DARK_PLATES:
        dark_im = Image.open(os.path.join(ROOT, KIT, register['parts'][plate_name]['file'])).convert('RGBA')
        darks[plate_name] = dark_im.getpixel((dark_im.size[0] // 2, dark_im.size[1] // 2))
    for name in sorted(register['parts']):
        row = register['parts'][name]
        path = os.path.join(ROOT, KIT, row.get('file', ''))
        if not isinstance(row.get('file'), str) or not os.path.isfile(path) or row.get('turned') is True: continue
        im = Image.open(path).convert('RGBA')
        if list(im.size) != list(row.get('size', [])): continue
        if row.get('kind') not in ('piece', 'plate'): continue
        out = {'size': list(im.size)}
        paint, paint_rows = piece(im)
        if paint is not None: out['paint'] = paint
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
            rim = os.path.join(ROOT, KIT, row['rim']) if isinstance(row.get('rim'), str) else None
            cut = Image.open(rim).convert('RGBA') if rim is not None and os.path.isfile(rim) else None
            face, face_rows = hole(cut, row) if cut is not None and cut.size == im.size else plate(im, row)
            if face is not None: out['face'] = face
            if face_rows is not None: out['face_rows'] = face_rows
            if face is not None: out['flat'] = flat(im, face)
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
