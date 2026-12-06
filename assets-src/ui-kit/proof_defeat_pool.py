#!/usr/bin/env python3
"""THE FALLEN KNIGHT CUT FREE, WITH NO NET, A DARKER SHADOW, AND A POOL OF DUSK UNDER HIM AT TWO STRENGTHS: A SHORT
SHEET FOR THE LEAD'S WORD, NOTHING WIRED (KIT 77; the lead's mail of Dec 6, 2026, 12:56 PM MT, (3) and (4): "ONE
shadow for every ground, a step darker than drawn"; "the ring row of the upright phone and the paving row of the
computer, each three ways: as on KIT 75; with a soft pool of dusk under him as broad as the cut (the field under
the place of the picture darkened to a named share, soft at its rim, so that a wall or a fence under him falls
back and he stands out); and the same pool at a stronger share"; and of 1:00 PM MT: the outline made again with no
net, "if the seeded cut is less clean than the one I looked at, show both on the pool sheet and say so").

NO PX OF THIS SHEET IS A NET'S. Its first make (commit 8736c5c1) showed KIT 75's outline, a net's answer, beside the
hand-set one; the lead's rule of 1:14 PM MT: "no file made with the alpha of the net lies in the TREE of any hand-in
of yours". So that column and that picture are gone and the sheet is made again from the stills of the three ways that
were never a net's; KIT 75's shadow is shown under the hand-set outline on the flat ground alone.

THE WAYS (a column each):
  hand   the outline set by hand (free/outline.json, free/cut.py), the shadow a step darker (cut.SHADOW_DARK).
  low    the same over a pool of dusk at POOLS[0] of whole.
  high   the same over a pool at POOLS[1].
THE ROWS: the computer on paving and the upright phone in the ring (the judged views still5 and still7 of
screens-run, LA1.5), and, mine, the computer on grass (replays/la1-1-death.json at TICK), for the shadow's sake.

  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_defeat_pool.py pieces
  (stills: the build's two files under dist/assets/ui/kit/ answered by a way's pieces for the time of the stills
   and set back from public/, checked byte for byte: out/work/free/<way>/<ring|level1>/<window>.png)
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_defeat_pool.py sheet "<main, short sha>" "<the head, in words>"

IT PROVES BEFORE IT WRITES: in every row each way's still differs from the one before it, and the sheet says by
how many px. Reads no clock and no random number. Needs Pillow and numpy.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE)); sys.path.insert(0, str(HERE / 'free'))
import cut                          # noqa: E402
import proof_defeat_free as base    # noqa: E402  (the boxes, the stills' places, the sheet's hand)

ROOT, WORK, PROOF = base.ROOT, base.WORK, base.PROOF
POOLS = (0.45, 0.65)        # MINE: the pool's alpha where it is whole, the lower and the stronger
WAS_DARK = 0.55             # KIT 75's shadow
WAYS = [('hand', f'NO NET: the outline by hand, the shadow at {cut.SHADOW_DARK}'),
        ('low', f'the same over a pool of dusk at {POOLS[0]}'),
        ('high', f'the same over a pool at {POOLS[1]}')]
ROWS = [('ring', 'wide', 'THE COMPUTER ON PAVING (LA1.5, inside the ring; still5 of screens-run)', 1.5),
        ('ring', 'phoneUpright', 'THE UPRIGHT PHONE IN THE RING (still7 of screens-run): he lies over the ring\'s wall, its palisade and a banner', 1),
        ('level1', 'wide', 'THE COMPUTER ON GRASS (LA1.1, replays/la1-1-death.json at its end), for the shadow', 1.5)]
PLAIN = (58, 56, 62)        # the flat ground of the two outlines at 300 percent
BIG = 3


def pieces():
    knight, sword = cut.alphas()
    for way, dark, pool in (('hand', cut.SHADOW_DARK, 0.0), ('low', cut.SHADOW_DARK, POOLS[0]), ('high', cut.SHADOW_DARK, POOLS[1])):
        out = WORK / 'pieces' / way
        out.mkdir(parents=True, exist_ok=True)
        for name, (box, with_sword) in base.PIECES.items():
            if name.endswith('.wide'): continue
            im = cut.piece(box, with_sword, knight, sword, dark=dark, pool=pool)
            im.save(out / f'{name}.png', optimize=True)
            a = np.asarray(im)[..., 3]
            print(f'{way} {name}: {im.size[0]} x {im.size[1]}, {im.size[0] * im.size[1] * base.BYTES_A_PX:,} B loaded, {(out / (name + ".png")).stat().st_size:,} B on disk; the largest alpha on its four sides {max(a[0].max(), a[-1].max(), a[:, 0].max(), a[:, -1].max())}')


def outlines():
    """The hand-set piece on a flat ground at BIG times, under each of the two shadows; and its body's px."""
    knight, sword = cut.alphas()
    x0, y0, x1, y1 = base.SWORD_CUT
    out = []
    for dark in (WAS_DARK, cut.SHADOW_DARK):
        im = cut.piece(base.SWORD_CUT, True, knight, sword, dark=dark)
        ground = Image.new('RGBA', im.size, PLAIN + (255,))
        ground.alpha_composite(im)
        out.append(ground.convert('RGB').resize((im.width * BIG, im.height * BIG), Image.LANCZOS))
    return out, int((np.maximum(knight, sword)[y0:y1, x0:x1] >= 0.5).sum())


def sheet(main, head):
    (seen_big, hand_big), hand_px = outlines()
    rows = []
    for floor, window, words, shown in ROWS:
        stills = [base.still(way, floor, window) for way, _ in WAYS]
        counts, place = [], None
        for i in range(1, len(stills)):
            n, box, _ = base.differ(stills[i - 1], stills[i])
            if not n: raise SystemExit(f'{floor} {window}: {WAYS[i][0]} does not differ from {WAYS[i - 1][0]}: no sheet')
            counts.append(f'{WAYS[i][0]} from {WAYS[i - 1][0]}: {n:,} px')
            if WAYS[i][0] == 'low': place = box
        w, h = stills[0].size
        crop = (max(0, place[0] - base.ROOM), max(0, place[1] - base.ROOM), min(w, place[2] + base.ROOM), min(h, place[3] + base.ROOM))
        cells = []
        for (way, way_words), im in zip(WAYS, stills):
            c = im.crop(crop)
            if shown != 1: c = c.resize((round(c.width * shown), round(c.height * shown)), Image.LANCZOS)
            cells.append((way_words, c))
        rows.append((f'{words}. Still {w} x {h}, shown at {shown * 100:.0f} percent. MEASURED, px that differ: {"; ".join(counts)}.', cells))
        print(f'{floor} {window}: {"; ".join(counts)}; the place x {place[0]} to {place[2]}, y {place[1]} to {place[3]}')
    head_lines = [
        'ORDERED 12:56 PM: "the ring row of the upright phone and the paving row of the computer, each three ways: as on KIT 75; with a soft pool of dusk under him as broad as the cut ...; and the same pool at a stronger share"; "ONE shadow for every ground, a step darker than drawn". 1:00 PM: the outline made again with no net. 1:14 PM: "no file made with the alpha of the net lies in the TREE": this sheet is made again, and no px of it is a net\'s.',
        f'THE OUTLINE: {len(cut.OUTLINE["outlines"]["knight"])} points for the knight and {len(cut.OUTLINE["outlines"]["sword"])} for his sword, set by hand on the picked picture (free/outline.json); grass in its 2 px rim cleared by hand-set thresholds of colour. No net, no model. GrabCut was tried on the same seeds and is NOT used: it frayed the hands and the blade.',
        f'THE SHADOW: {WAS_DARK} of whole at its darkest on KIT 75, {cut.SHADOW_DARK} now; its blur and drop as they were. THE POOL: the shadow\'s ink, as broad as the cut, whole inside and to nothing at the four sides over {cut.POOL_RIM} of the shorter side, the corners round; {POOLS[0]} and {POOLS[1]} of whole.']
    foot_lines = [
        f'The stills are the game\'s own pictures of a ride that ended, from the build of {head}; each way is that build with the two pictures\' files under dist/assets/ui/kit/ answered by the way\'s pieces for the time of the stills, and set back from public/ (checked byte for byte): a trial, NOT a state of the game. Nothing is wired.',
        f'MEASURED by this script before it wrote: in every row each way differs from the one before it (the counts stand over each row). The hand-set outline holds {hand_px:,} px of body in the box with the sword.',
        base.STATUS]
    pad, gap, f_title, f_text, f_cap = 28, 16, base.font(34), base.font(19), base.font(17)
    cell = max(c.width for _, cells in rows for _, c in cells)
    width = max(cell * len(WAYS) + gap * (len(WAYS) - 1), seen_big.width * 2 + gap) + 2 * pad
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    lines_of = lambda t, f, wd=None: base.wrapped(probe, t, f, wd or width - 2 * pad)
    title = 'Dusk Knight: the fallen knight of Defeat cut free with no net, a darker shadow, and a pool of dusk under him. NOT APPROVED: a look, nothing wired.'
    height = pad + len(lines_of(title, f_title)) * 44 + 8 + sum(len(lines_of(l, f_text)) * 26 + 8 for l in head_lines)
    height += 26 + seen_big.height + gap
    for words, cells in rows:
        caps = max(len(lines_of(t, f_cap, cell)) for t, _ in cells)
        height += len(lines_of(words, f_text)) * 26 + 6 + caps * 22 + 4 + max(c.height for _, c in cells) + gap
    height += sum(len(lines_of(l, f_text)) * 26 + 6 for l in foot_lines) + pad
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
    d.text((pad, y), f'THE HAND-SET OUTLINE at {BIG * 100} percent on a flat ground: left under the shadow as KIT 75 drew it ({WAS_DARK}); right under the darker one ({cut.SHADOW_DARK}).', font=f_cap, fill=(226, 180, 90)); y += 26
    out.paste(seen_big, (pad, y)); out.paste(hand_big, (pad + seen_big.width + gap, y)); y += seen_big.height + gap
    for words, cells in rows:
        for line in lines_of(words, f_text):
            d.text((pad, y), line, font=f_text, fill=(244, 236, 220)); y += 26
        y += 6
        caps = max(len(lines_of(t, f_cap, cell)) for t, _ in cells)
        for i, (t, c) in enumerate(cells):
            x = pad + i * (cell + gap)
            for j, line in enumerate(lines_of(t, f_cap, cell)):
                d.text((x, y + j * 22), line, font=f_cap, fill=(226, 180, 90))
            out.paste(c, (x, y + caps * 22 + 4))
        y += caps * 22 + 4 + max(c.height for _, c in cells) + gap
    for l in foot_lines:
        for line in lines_of(l, f_text):
            d.text((pad, y), line, font=f_text, fill=(200, 194, 184)); y += 26
        y += 6
    name = f'Dusk Knight - the fallen knight on Defeat cut free with no net, a darker shadow and a pool of dusk at two strengths, computer and upright phone, not approved, nothing wired, {main} - {width}x{height}.webp'
    for q in (92, 88, 84, 80, 74):
        out.save(PROOF / name, 'WEBP', quality=q, method=6)
        if (PROOF / name).stat().st_size < 2_900_000: break
    print(f'the hand-set outline: {hand_px:,} px of body')
    print(f'WROTE {(PROOF / name).relative_to(ROOT)} {(PROOF / name).stat().st_size} B (WebP at quality {q})')


def main(argv):
    if argv[:1] == ['pieces']: return pieces()
    if argv[:1] == ['sheet'] and len(argv) == 3: return sheet(argv[1], argv[2])
    raise SystemExit(__doc__)


if __name__ == '__main__':
    main(sys.argv[1:])
