#!/usr/bin/env python3
"""THE FALLEN KNIGHT ON DEFEAT IN A RING ON THE UPRIGHT PHONE: THE WHOLE WINDOW, TODAY AND THE CUT LAID BY HAND AT A
LOWER PLACE AND SMALLER. A SHEET, NOTHING BUILT, NO LAYOUT MOVED (KIT 79; the lead's ruling of Dec 6, 2026, 1:15 PM
MT: "the upright phone KEEPS THE PICTURE OF TODAY ... until a sheet is ruled"; "THE SHEET, by hand, nothing built,
behind the wiring: the WHOLE upright window of Defeat in a ring (the judged view) three ways beside today: (i) the
cut at a lower place, the place named by the second helper who owns the layout ...; (ii) the cut drawn smaller at
its place of today so that he lies on the ground under the wall; (iii) today. Your own list of faults under it").

THE STILLS (the game's own pictures, tools/views.mjs screens-run, still7: Defeat inside the ring of LA1.5 on the
upright phone, 1179 x 2556):
  today  the build of the head as it is: out/work/free/wired/ring/phoneUpright.png (the upright phone's picture is
         the patch on its own ground, untouched by KIT 78).
  bare   the same build with the one file dist/assets/ui/kit/art.defeat.knight.png answered by a clear picture of
         its size for the time of the still, and set back from public/ (checked byte for byte): the window with NO
         knight's picture: out/work/free/bare/ring/phoneUpright.png. A trial, NOT a state of the game.

THE WAYS BY HAND: the knight alone cut free (free/cut.py: the hand-set outline, his shadow, the pool; the box
UPRIGHT_BOX of proof_defeat_free.py, which holds his hand whole) is laid by THIS SCRIPT over the bare still, as the
binder lays the piece in the layout's box: contained and centred (src/ui/binders/results.ts, STATED by the second
helper). The boxes are in the layout's units (393 x 852, UNIT px a unit on this window), the second helper's
figures of 1:20 PM MT (STATED by him, read in src/ui/layouts/defeat/defeat_boss_ring_upright_phone.json):
  today's box [16, 60, 361, 88.5]; "lowest top edge 68.0 ... without meeting the crest; 91.0 without meeting the
  panel's frame, and there it lies across the crest's upper 23 units".
Where a lower box meets the crest, the seal is laid back over him by a mask read off the bare still (its red), as the
layout draws the panel and its crest after the picture. No layout file is read or changed by this script.

  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_defeat_upright.py sheet "<main, short sha>" "<the head, in words>"

IT PROVES BEFORE IT WRITES: every way differs from today's still, and each from the one before it.
Reads no clock and no random number. Needs Pillow, numpy and scipy.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE)); sys.path.insert(0, str(HERE / 'free'))
import cut                          # noqa: E402
import proof_defeat_free as base    # noqa: E402

ROOT, WORK, PROOF = base.ROOT, base.WORK, base.PROOF
UNIT = 3                            # px a unit: 1179 px over the layout's 393 units
BOX = (16, 60, 361, 88.5)           # the layout's box of the knight's picture: left, top, width, height, in units
LOWER = (68.0, 91.0)                # the second helper's two lower tops
WALL_FOOT = 300                     # px of the still: where the outer wall's foot stands under today's box (READ on the bare still, MINE)
TOP_ROWS = (120, 640)               # the rows of the still shown at true size
SEAL = (480, 440, 700, 560)         # the part of the still the seal's mask is read in (its upper half; MINE)


def knight():
    k, s = cut.alphas()
    return cut.piece(base.UPRIGHT_BOX, False, k, s, pool=cut.POOL_DARK)


def laid(bare, piece, box_px, under=None):
    """The piece contained and centred in a box of the still, over the bare still; `under`: a mask laid back over it."""
    x, y, w, h = box_px
    k = min(w / piece.width, h / piece.height)
    size = (round(piece.width * k), round(piece.height * k))
    small = piece.convert('RGBa').resize(size, Image.LANCZOS).convert('RGBA')
    out = bare.convert('RGBA')
    out.alpha_composite(small, (round(x + (w - size[0]) / 2), round(y + (h - size[1]) / 2)))
    out = out.convert('RGB')
    if under is not None: out.paste(bare, (0, 0), under)
    return out, size


def seal_mask(bare):
    """The seal of the crest where a lower box meets it: its red, read off the bare still, holes closed."""
    a = np.asarray(bare).astype(np.int16)
    x0, y0, x1, y1 = SEAL
    red = np.zeros(a.shape[:2], bool)
    part = a[y0:y1, x0:x1]
    red[y0:y1, x0:x1] = (part[..., 0] > 90) & (part[..., 0] > 2 * part[..., 1]) & (part[..., 0] > 2 * part[..., 2])
    red = ndimage.binary_fill_holes(ndimage.binary_closing(red, iterations=3))
    lab, n = ndimage.label(red)
    if not n: raise SystemExit('no seal found on the bare still')
    big = 1 + int(np.argmax(ndimage.sum(red, lab, range(1, n + 1))))
    return Image.fromarray(((lab == big) * 255).astype(np.uint8))


def sheet(main, head):
    today, bare = base.still('wired', 'ring', 'phoneUpright'), base.still('bare', 'ring', 'phoneUpright')
    piece = knight()
    px = lambda top, high=BOX[3]: (BOX[0] * UNIT, top * UNIT, BOX[2] * UNIT, high * UNIT)
    mask = seal_mask(bare)
    ways = [('(iii) TODAY: the patch on its own ground, the layout\'s box', today, None)]
    for top in LOWER:
        im, size = laid(bare, piece, px(top), mask)
        ways.append((f'(i) THE CUT FREE AT A LOWER PLACE: the box\'s top at {top} of the layout\'s units (today {BOX[1]}), {size[0]} x {size[1]} px', im, size))
    # (ii) smaller at today's place: its foot the box's foot, its top the wall's foot, its middle the box's middle.
    foot = (BOX[1] + BOX[3]) * UNIT
    im, size = laid(bare, piece, (BOX[0] * UNIT, WALL_FOOT, BOX[2] * UNIT, foot - WALL_FOOT))
    ways.append((f'(ii) THE CUT FREE DRAWN SMALLER AT TODAY\'S PLACE, under the wall: from the wall\'s foot (row {WALL_FOOT}) to the box\'s foot, {size[0]} x {size[1]} px', im, size))
    counts = []
    for i in range(1, len(ways)):
        n, box, _ = base.differ(today, ways[i][1])
        m, _, _ = base.differ(ways[i - 1][1], ways[i][1])
        if not n or not m: raise SystemExit(f'way {i} does not differ from today or from the way before it: no sheet')
        counts.append(f'way {i + 1} from today {n:,} px (rows {box[1]} to {box[3]}), from the cell at its left {m:,} px')
    n_bare, box_bare, _ = base.differ(today, bare)
    pad, gap, f_title, f_text, f_cap = 28, 16, base.font(34), base.font(19), base.font(18)
    cell = today.width
    half = (today.width // 2, today.height // 2)
    width = cell * len(ways) + gap * (len(ways) - 1) + 2 * pad
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    lines_of = lambda t, f, wd=None: base.wrapped(probe, t, f, wd or width - 2 * pad)
    title = 'Dusk Knight: the fallen knight on Defeat in a ring, the upright phone whole: today, and the cut free laid BY HAND lower and smaller. NOT APPROVED: a look, nothing built, no layout moved.'
    head_lines = [
        'ORDERED 1:15 PM: "the WHOLE upright window of Defeat in a ring (the judged view) three ways beside today: (i) the cut at a lower place, the place named by the second helper who owns the layout ...; (ii) the cut drawn smaller at its place of today so that he lies on the ground under the wall; (iii) today".',
        f'THE SECOND HELPER\'S ROOM (STATED by him, 1:20 PM, read in the layout): the picture\'s box is [16, 60, 361, 88.5] of 393 x 852 units; "lowest top edge 68.0 ... without meeting the crest; 91.0 without meeting the panel\'s frame, and there it lies across the crest\'s upper 23 units"; lower than 91 it is inside the panel, and no band of that height is free there or under MAIN MENU at any Text size. Both tops are drawn.',
        f'BY HAND: the knight alone cut free (the hand-set outline, shadow {cut.SHADOW_DARK}, pool {cut.POOL_DARK}; his box {base.UPRIGHT_BOX[2] - base.UPRIGHT_BOX[0]} x {base.UPRIGHT_BOX[3] - base.UPRIGHT_BOX[1]} of the picked picture, which holds his hand whole) laid by the script over a still of the same window with no knight\'s picture, contained and centred in the box as the binder lays it; at 91 the seal is laid back over him. In a taller box than today\'s cut ({base.UPRIGHT_BOX[3] - base.UPRIGHT_BOX[1]} against 141 px of the picture) he is drawn a little smaller than today in the same box of the layout.']
    foot_lines = [
        f'The stills are the game\'s own pictures of a ride that ended (tools/views.mjs screens-run, still7), from the build of {head}. TODAY is that build as it is. The other three are a still of the same build with the one file of the knight\'s picture answered by a clear picture for the time of the still and set back (checked byte for byte), with the cut laid over it by this script: BY HAND, NOT a state of the game; nothing is built, no layout is moved.',
        f'MEASURED by this script before it wrote: every way differs from today and from the cell at its left ({"; ".join(counts)}); the still with no picture differs from today in {n_bare:,} px, all in rows {box_bare[1]} to {box_bare[3]}.',
        base.STATUS]
    caps = max(len(lines_of(t, f_cap, cell)) for t, _, _ in ways)
    top_h = TOP_ROWS[1] - TOP_ROWS[0]
    height = pad + len(lines_of(title, f_title)) * 44 + 8 + sum(len(lines_of(l, f_text)) * 26 + 8 for l in head_lines)
    height += caps * 24 + 4 + 26 + top_h + gap + 26 + half[1] + gap + sum(len(lines_of(l, f_text)) * 26 + 6 for l in foot_lines) + pad
    out = Image.new('RGB', (width, height), (20, 18, 22))
    d = ImageDraw.Draw(out)
    y = pad
    for line in lines_of(title, f_title):
        d.text((pad, y), line, font=f_title, fill=(244, 236, 220)); y += 44
    y += 8
    for l in head_lines:
        for line in lines_of(l, f_text):
            d.text((pad, y), line, font=f_text, fill=(200, 194, 184)); y += 26
        y += 8
    for i, (t, im, _) in enumerate(ways):
        x = pad + i * (cell + gap)
        for j, line in enumerate(lines_of(t, f_cap, cell)):
            d.text((x, y + j * 24), line, font=f_cap, fill=(226, 180, 90))
        yy = y + caps * 24 + 4
        d.text((x, yy), f'The top of the window at true size (rows {TOP_ROWS[0]} to {TOP_ROWS[1]} of {im.height}):', font=f_text, fill=(200, 194, 184))
        out.paste(im.crop((0, TOP_ROWS[0], im.width, TOP_ROWS[1])), (x, yy + 26))
        yy += 26 + top_h + gap
        d.text((x, yy), 'The whole window at 50 percent:', font=f_text, fill=(200, 194, 184))
        out.paste(im.resize(half, Image.LANCZOS), (x + (cell - half[0]) // 2, yy + 26))
    y += caps * 24 + 4 + 26 + top_h + gap + 26 + half[1] + gap
    for l in foot_lines:
        for line in lines_of(l, f_text):
            d.text((pad, y), line, font=f_text, fill=(200, 194, 184)); y += 26
        y += 6
    name = f'Dusk Knight - the fallen knight on Defeat in a ring, the upright phone whole, today and the cut free laid by hand at two lower places and smaller, not approved, nothing built, {main} - {width}x{height}.webp'
    for q in (92, 88, 84, 80, 74):
        out.save(PROOF / name, 'WEBP', quality=q, method=6)
        if (PROOF / name).stat().st_size < 2_900_000: break
    for c in counts: print(c)
    print(f'WROTE {(PROOF / name).relative_to(ROOT)} {(PROOF / name).stat().st_size} B (WebP at quality {q})')


def main(argv):
    if argv[:1] == ['sheet'] and len(argv) == 3: return sheet(argv[1], argv[2])
    raise SystemExit(__doc__)


if __name__ == '__main__':
    main(sys.argv[1:])
