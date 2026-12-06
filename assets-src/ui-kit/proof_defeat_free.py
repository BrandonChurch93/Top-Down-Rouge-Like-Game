#!/usr/bin/env python3
"""THE FALLEN KNIGHT ON DEFEAT CUT FREE OF HIS OWN GROUND. SINCE KIT 78 `sheet` DRAWS THE WIRING: the build before
it (the matte, out/work/free/today/) beside the build of the head (out/work/free/wired/), on the three windows that
draw the cut with the sword, on paving and on grass; and it proves that no px differs on the upright phone, whose
picture is kept (the lead's ruling of Dec 6, 2026, 1:15 PM MT). `pieces` is the trial's tool still (the upright
phone's larger box, UPRIGHT_BOX, is in no piece of the game). WHAT FOLLOWS IS THE RECORD OF KIT 75, whose sheet
has left the tree.

KIT 75: THE FALLEN KNIGHT ON DEFEAT CUT FREE OF HIS OWN GROUND, WITH A SOFT SHADOW OF HIS OWN: A SHEET FOR THE LEAD'S
WORD BEFORE ANYTHING IS WIRED (KIT 75; the lead's row of Dec 6, 2026, 11:42 AM MT: "the fallen knight on Defeat cut
free of his own ground, with a soft shadow of his own, so that he lies on the paving of a ring with no green patch
under him, and a larger cut for the upright phone; a sheet first (the four windows, on paving and on grass, beside
the matte of KIT 68), nothing wired before my look; say its megabytes").

WHAT IS CUT. Every colour is a px of the picture Brandon picked for Defeat (assets-src/ui-kit/original/picked/, the
kit's two cuts are boxes of it), px for px, not scaled, not painted. The ALPHA ALONE is new: where the knight (his
cloak, his armour, his plume and his two hands) and his sword stand it is whole, where the picture's grass stands it
is nothing. The shadow is no px of the picture: it is the knight's own outline, blurred, dropped a few px and laid
dark under him by this script (the measures are named below, MINE).

HOW THE OUTLINE IS FOUND. Since KIT 77: BY HAND, with no net and no model (free/outline.json, read by free/cut.py:
points set on the picked picture, and thresholds of colour for the grass in the outline's rim). THE SHEET OF KIT 75
(commit 94aac9a3) was drawn with another outline, the answer of a net (IS-Net); the net's weights carry no licence
of their own that I could read, so the net, its two grey answers and the command that asked it are gone from this
script and from the tree (RECIPE.md, KIT 77). `pieces` now cuts by the hand-set outline, with KIT 77's shadow.

THE PIECES (`pieces` -> out/work/free/pieces/, NOT in the pack):
  art.defeat.knight.sword.png   the box of today's cut with the sword, px for px the same place and size: the
                                knight, his sword, their shadow.
  art.defeat.knight.png         the upright phone's cut (the layout lays the cut without the sword there): today's
                                box ends 4 px over the foot of the knight's hand; this one is UPRIGHT_BOX, which
                                holds the hand and the shadow whole: "a larger cut for the upright phone" as I
                                read it.
  art.defeat.knight.wide.png    the same with the sword, for a second look on the upright phone.

THE STILLS. Every still is THE GAME'S OWN PICTURE of a ride that ended (tools/views.mjs, the judged views still5
to still8 of screens-run: Defeat inside the boss's ring of LA1.5, paving; tools/view.mjs, replays/la1-1-death.json
at its end: LA1.1, grass), from the build of this tree. "Today" is that build as it is (the matte of KIT 68, wired
since KIT 70). "Cut free" is the same build with the two pictures' files under dist/assets/ui/kit/ answered by
the pieces for the time of the stills, and set back from public/ (checked byte for byte): the tool's trial, NOT a
state of the game. Nothing under public/ or src/ is touched, no build is made, nothing of it is committed.

  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_defeat_free.py pieces
  (stills) -> out/work/free/<today|free|wide>/<ring|level1>/<window>.png
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_defeat_free.py sheet "<main, short sha>" "<the head, in words>"

IT PROVES BEFORE IT WRITES: in every row today's still and the cut-free one differ, and the sheet says how many px
and in which box; a sheet of two states is not written when they do not.

Reads no clock and no random number. Needs Pillow and numpy.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parent / 'free'))
import cut  # noqa: E402  (free/cut.py: the outline, the shadow)

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WORK = ROOT / 'out/work/free'
PROOF = HERE / 'proof'
FONT = HERE / 'fonts/Vollkorn-wght.ttf'
PICKED = HERE / 'original/picked/Rouge lite Game - Round 4 UI11-4 - Clean - 1672x941.png'
# Boxes of the picked picture (x0, y0, x1, y1).
SWORD_CUT = (50, 418, 460, 612)
UPRIGHT_TODAY = (50, 418, 460, 559)
UPRIGHT_BOX = (50, 421, 460, 574)       # MINE: the knight whole with his hand and his shadow
PIECES = {'art.defeat.knight.sword': (SWORD_CUT, True), 'art.defeat.knight': (UPRIGHT_BOX, False), 'art.defeat.knight.wide': (SWORD_CUT, True)}
WINDOWS = [('wide', 'the computer', 2), ('ipad', 'the iPad', 2), ('phoneUpright', 'the upright phone', 1), ('phoneSideways', 'the sideways phone', 2)]
FLOORS = [('ring', 'PAVING: LA1.5, inside the boss\'s ring (the judged views still5 to still8 of screens-run)'),
          ('level1', 'GRASS: LA1.1 (replays/la1-1-death.json at its end)')]
ROOM = 40                   # px of the still shown about the place on the sheet
BYTES_A_PX = 4              # pipeline/PICTURE-MEMORY.tsv: width times height times four
STATUS = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'


def font(size):
    return ImageFont.truetype(str(FONT), size)


def pieces():
    knight, sword = cut.alphas()
    out = WORK / 'pieces'
    out.mkdir(parents=True, exist_ok=True)
    for name, (box, with_sword) in PIECES.items():
        im = cut.piece(box, with_sword, knight, sword)
        im.save(out / f'{name}.png', optimize=True)
        a = np.asarray(im)[..., 3]
        ys, xs = np.nonzero(a == 255)
        print(f'{name}: {im.size[0]} x {im.size[1]}, {im.size[0] * im.size[1] * BYTES_A_PX:,} B loaded, {(out / (name + ".png")).stat().st_size:,} B on disk; whole alpha from x {xs.min()} to {xs.max()}, y {ys.min()} to {ys.max()} of it; {int((a == 0).sum()):,} px of nothing')
    ys, xs = np.nonzero(knight > 0.02)
    print(f'the knight in the picked picture: x {xs.min()} to {xs.max()}, y {ys.min()} to {ys.max()} (today\'s cut for the upright phone ends at y {UPRIGHT_TODAY[3]})')
    ys, xs = np.nonzero(sword > 0.02)
    print(f'the sword: x {xs.min()} to {xs.max()}, y {ys.min()} to {ys.max()}')


def still(which, floor, window):
    path = WORK / which / floor / f'{window}.png'
    if not path.exists(): raise SystemExit(f'the still {path.relative_to(ROOT)} is not made')
    return Image.open(path).convert('RGB')


def differ(a, b):
    d = np.abs(np.asarray(a).astype(np.int16) - np.asarray(b).astype(np.int16)).max(axis=2)
    if not d.any(): return 0, None, 0
    ys, xs = np.nonzero(d)
    return int((d > 0).sum()), (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1), int(d.max())


def wrapped(draw, words, f, width):
    lines, line = [], ''
    for w in words.split(' '):
        t = (line + ' ' + w).strip()
        if draw.textlength(t, font=f) <= width or not line: line = t
        else: lines.append(line); line = w
    return lines + [line]


# KIT 78. The windows that draw the cut with the sword, which is the one cut free; and the one that draws the other.
WIRED = [w for w in WINDOWS if w[0] != 'phoneUpright']
KEPT = [w for w in WINDOWS if w[0] == 'phoneUpright']


def sheet(main, head):
    """KIT 78's sheet: the build before the wiring (the matte, `today`) beside the build of the head (`wired`)."""
    rows, said = [], []
    for floor, floor_words in FLOORS:
        for window, called, zoom in WIRED:
            today, wired = still('today', floor, window), still('wired', floor, window)
            n, box, most = differ(today, wired)
            if not n: raise SystemExit(f'{floor} {window}: the still before the wiring and the wired one do not differ: no sheet')
            words = f'{n:,} px differ, all in x {box[0]} to {box[2]}, y {box[1]} to {box[3]} of the still {today.size[0]} x {today.size[1]} (the most {most} levels)'
            w, h = today.size
            crop = (max(0, box[0] - ROOM), max(0, box[1] - ROOM), min(w, box[2] + ROOM), min(h, box[3] + ROOM))
            cuts = [('BEFORE (the matte of KIT 70, on its own ground)', today), ('WIRED: cut free, his shadow, the pool of dusk', wired)]
            rows.append((f'{floor_words}. {called.upper()}, shown at {zoom * 100} percent, px for px. {words}.', [(t, im.crop(crop).resize(((crop[2] - crop[0]) * zoom, (crop[3] - crop[1]) * zoom), Image.NEAREST)) for t, im in cuts]))
            said.append(f'{floor} {window}: {words}')
    kept = []
    for floor, _ in FLOORS:
        for window, called, _ in KEPT:
            n, _, _ = differ(still('today', floor, window), still('wired', floor, window))
            if n: raise SystemExit(f'{floor} {window}: {n} px differ on the window whose picture is kept: no sheet')
            kept.append(f'{floor} {window}: 0 px differ')
    said += kept
    head_lines = [
        'RULED 12:56 PM, 1:00 PM and 1:15 PM, Dec 6, 2026: the knight "CUT FREE WITH HIS OWN SHADOW"; the outline made with no net; "the hand outline, the shadow at 0.80, the pool at 0.45" as the working look; "the upright phone KEEPS THE PICTURE OF TODAY ...; the wiring you build now is for the computer, the iPad and the phone held sideways alone".',
        f'THE PIECE: art.defeat.knight.sword, the same box of the picked picture ({SWORD_CUT[2] - SWORD_CUT[0]} x {SWORD_CUT[3] - SWORD_CUT[1]}, {(SWORD_CUT[2] - SWORD_CUT[0]) * (SWORD_CUT[3] - SWORD_CUT[1]) * BYTES_A_PX:,} B loaded, as before). Every colour of the knight and his sword is the picked picture\'s px; the alpha is an outline set by hand (free/outline.json: no net, no model); the shadow ({cut.SHADOW_DARK} of whole at its darkest) and the pool ({cut.POOL_DARK}) are one ink laid by free/cut.py.']
    foot_lines = [
        f'The stills are the game\'s own pictures of a ride that ended (tools/views.mjs screens-run, still5 to still8; replays/la1-1-death.json at its end). BEFORE: the build of this branch over {main} before KIT 78, the pack as it was. WIRED: the build of {head}, the pack as committed, nothing answered by hand.',
        f'MEASURED by this script before the sheet was written: the two stills differ in every one of the {len(rows)} rows (the counts stand over each row); and on the upright phone, whose picture is kept, no px differs on either ground ({"; ".join(kept)}).',
        STATUS]
    pad, gap, f_title, f_text = 28, 16, font(34), font(19)
    width = max(sum(im.width for _, im in pics) + gap * (len(pics) - 1) for _, pics in rows) + 2 * pad
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    title = 'Dusk Knight: the fallen knight on Defeat cut free of his own ground, wired for the computer, the iPad and the sideways phone. NOT APPROVED: a working picture.'
    blocks = [('title', wrapped(probe, title, f_title, width - 2 * pad))] + [('text', wrapped(probe, l, f_text, width - 2 * pad)) for l in head_lines]
    height = pad + sum(len(l) * (44 if k == 'title' else 26) + 8 for k, l in blocks)
    for words, pics in rows:
        height += len(wrapped(probe, words, f_text, width - 2 * pad)) * 26 + 6 + 26 + max(im.height for _, im in pics) + gap
    height += sum(len(wrapped(probe, l, f_text, width - 2 * pad)) * 26 + 6 for l in foot_lines) + pad
    out = Image.new('RGB', (width, height), (20, 18, 22))
    d = ImageDraw.Draw(out)
    y = pad
    for kind, lines in blocks:
        for line in lines:
            d.text((pad, y), line, font=f_title if kind == 'title' else f_text, fill=(244, 236, 220) if kind == 'title' else (200, 194, 184))
            y += 44 if kind == 'title' else 26
        y += 8
    for words, pics in rows:
        for line in wrapped(probe, words, f_text, width - 2 * pad):
            d.text((pad, y), line, font=f_text, fill=(244, 236, 220)); y += 26
        y += 6
        x = pad
        for t, im in pics:
            d.text((x, y), t, font=f_text, fill=(226, 180, 90))
            out.paste(im, (x, y + 26))
            x += im.width + gap
        y += 26 + max(im.height for _, im in pics) + gap
    for l in foot_lines:
        for line in wrapped(probe, l, f_text, width - 2 * pad):
            d.text((pad, y), line, font=f_text, fill=(200, 194, 184)); y += 26
        y += 6
    PROOF.mkdir(exist_ok=True)
    name = f'Dusk Knight - the fallen knight on Defeat cut free of his own ground and wired, computer, iPad and sideways phone on paving and on grass, beside the matte, not approved, {main} - {width}x{height}.webp'
    for q in (92, 88, 84, 80, 74):
        out.save(PROOF / name, 'WEBP', quality=q, method=6)
        if (PROOF / name).stat().st_size < 2_900_000: break
    for line in said: print(line)
    print(f'WROTE {(PROOF / name).relative_to(ROOT)} {(PROOF / name).stat().st_size} B (WebP at quality {q})')


def main(argv):
    if argv[:1] == ['pieces']: return pieces()
    if argv[:1] == ['sheet'] and len(argv) == 3: return sheet(argv[1], argv[2])
    raise SystemExit(__doc__)


if __name__ == '__main__':
    main(sys.argv[1:])
