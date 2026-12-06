#!/usr/bin/env python3
"""THE FALLEN KNIGHT CUT FREE, WITH NO NET, A DARKER SHADOW, AND A POOL OF DUSK UNDER HIM AT TWO STRENGTHS: A SHORT
SHEET FOR THE LEAD'S WORD, NOTHING WIRED (KIT 77; the lead's mail of Dec 6, 2026, 12:56 PM MT, (3) and (4): "ONE
shadow for every ground, a step darker than drawn"; "the ring row of the upright phone and the paving row of the
computer, each three ways: as on KIT 75; with a soft pool of dusk under him as broad as the cut (the field under
the place of the picture darkened to a named share, soft at its rim, so that a wall or a fence under him falls
back and he stands out); and the same pool at a stronger share"; and of 1:00 PM MT: the outline made again with no
net, "if the seeded cut is less clean than the one I looked at, show both on the pool sheet and say so").

THE WAYS (a column each):
  seen   AS ON KIT 75, the sheet the lead looked at: the outline a net's answer, the shadow at 0.55. The stills
         are those of that sheet (out/work/free/free/), the piece the one of that trial (out/work/free/seen/):
         NOT made again, and not makeable again from this tree (the net is gone from it).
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
SEEN_DARK = 0.55            # KIT 75's shadow
WAYS = [('free', f'AS ON KIT 75 (looked at): a net\'s outline, shadow {SEEN_DARK}'),
        ('hand', f'NO NET: the outline by hand, shadow {cut.SHADOW_DARK}'),
        ('low', f'the same over a pool of dusk at {POOLS[0]}'),
        ('high', f'the same over a pool at {POOLS[1]}')]
ROWS = [('ring', 'wide', 'THE COMPUTER ON PAVING (LA1.5, inside the ring; still5 of screens-run)', 1.5),
        ('ring', 'phoneUpright', 'THE UPRIGHT PHONE IN THE RING (still7 of screens-run): he lies over the ring\'s wall, its palisade and a banner', 1),
        ('level1', 'wide', 'THE COMPUTER ON GRASS (LA1.1, replays/la1-1-death.json at its end), for the shadow', 1.5)]
PLAIN = (58, 56, 62)        # the flat ground of the two outlines at 300 percent
BIG = 3


def pieces():
    knight, sword = cut.alphas()
    for way, pool in (('hand', 0.0), ('low', POOLS[0]), ('high', POOLS[1])):
        out = WORK / 'pieces' / way
        out.mkdir(parents=True, exist_ok=True)
        for name, (box, with_sword) in base.PIECES.items():
            if name.endswith('.wide'): continue
            im = cut.piece(box, with_sword, knight, sword, pool=pool)
            im.save(out / f'{name}.png', optimize=True)
            a = np.asarray(im)[..., 3]
            print(f'{way} {name}: {im.size[0]} x {im.size[1]}, {im.size[0] * im.size[1] * base.BYTES_A_PX:,} B loaded, {(out / (name + ".png")).stat().st_size:,} B on disk; the largest alpha on its four sides {max(a[0].max(), a[-1].max(), a[:, 0].max(), a[:, -1].max())}')


def outlines():
    """The looked-at piece and the hand-set one on a flat ground at 300 percent, and how their alphas differ."""
    seen = Image.open(WORK / 'seen' / 'art.defeat.knight.sword.png').convert('RGBA')
    knight, sword = cut.alphas()
    hand = cut.piece(base.SWORD_CUT, True, knight, sword)
    x0, y0, x1, y1 = base.SWORD_CUT
    solid_hand = np.maximum(knight, sword)[y0:y1, x0:x1] >= 0.5
    # the seen piece carries its shadow in its alpha: its body is where its colour is not the shadow's ink
    a = np.asarray(seen).astype(np.int16)
    solid_seen = (a[..., 3] >= 128) & (np.abs(a[..., :3] - np.array(cut.SHADOW_INK)).max(axis=2) > 12)
    out = []
    for im in (seen, hand):
        ground = Image.new('RGBA', im.size, PLAIN + (255,))
        ground.alpha_composite(im)
        out.append(ground.convert('RGB').resize((im.width * BIG, im.height * BIG), Image.LANCZOS))
    return out, int((solid_hand != solid_seen).sum()), int(solid_hand.sum()), int(solid_seen.sum())


def sheet(main, head):
    (seen_big, hand_big), differ_px, hand_px, seen_px = outlines()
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
        'ORDERED 12:56 PM: "the ring row of the upright phone and the paving row of the computer, each three ways: as on KIT 75; with a soft pool of dusk under him as broad as the cut ...; and the same pool at a stronger share"; "ONE shadow for every ground, a step darker than drawn". And 1:00 PM: the outline made again with no net, both shown.',
        f'THE OUTLINE: {len(cut.OUTLINE["outlines"]["knight"])} points for the knight and {len(cut.OUTLINE["outlines"]["sword"])} for his sword, set by hand on the picked picture (free/outline.json); grass in its 2 px rim cleared by hand-set thresholds of colour. No net, no model. GrabCut was tried on the same seeds and is NOT used: it frayed the hands and the blade.',
        f'THE SHADOW: {SEEN_DARK} of whole at its darkest on KIT 75, {cut.SHADOW_DARK} now; its blur and drop as they were. THE POOL: the shadow\'s ink, as broad as the cut, whole inside and to nothing at the four sides over {cut.POOL_RIM} of the shorter side, the corners round; {POOLS[0]} and {POOLS[1]} of whole.']
    foot_lines = [
        f'The stills are the game\'s own pictures of a ride that ended, from the build of {head}; each way is that build with the two pictures\' files under dist/assets/ui/kit/ answered by the way\'s pieces for the time of the stills, and set back from public/ (checked byte for byte): a trial, NOT a state of the game. Nothing is wired. The first column is the still of KIT 75\'s sheet, not made again.',
        f'MEASURED by this script before it wrote: in every row each way differs from the one before it (the counts stand over each row). The two outlines: {differ_px:,} px are body in one and not in the other, of {seen_px:,} px of body in the looked-at one and {hand_px:,} in the hand-set one (the looked-at body is told from its shadow by colour: STATED to that extent).',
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
    d.text((pad, y), f'THE TWO OUTLINES at {BIG * 100} percent on a flat ground: left the one looked at (a net, shadow {SEEN_DARK}); right the hand-set one (shadow {cut.SHADOW_DARK}).', font=f_cap, fill=(226, 180, 90)); y += 26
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
    print(f'the two outlines: {differ_px:,} px differ ({seen_px:,} looked at, {hand_px:,} by hand)')
    print(f'WROTE {(PROOF / name).relative_to(ROOT)} {(PROOF / name).stat().st_size} B (WebP at quality {q})')


def main(argv):
    if argv[:1] == ['pieces']: return pieces()
    if argv[:1] == ['sheet'] and len(argv) == 3: return sheet(argv[1], argv[2])
    raise SystemExit(__doc__)


if __name__ == '__main__':
    main(sys.argv[1:])
