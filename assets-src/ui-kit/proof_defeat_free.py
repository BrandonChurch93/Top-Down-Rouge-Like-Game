#!/usr/bin/env python3
"""THE FALLEN KNIGHT ON DEFEAT CUT FREE OF HIS OWN GROUND, WITH A SOFT SHADOW OF HIS OWN: A SHEET FOR THE LEAD'S
WORD BEFORE ANYTHING IS WIRED (KIT 75; the lead's row of Dec 6, 2026, 11:42 AM MT: "the fallen knight on Defeat cut
free of his own ground, with a soft shadow of his own, so that he lies on the paving of a ring with no green patch
under him, and a larger cut for the upright phone; a sheet first (the four windows, on paving and on grass, beside
the matte of KIT 68), nothing wired before my look; say its megabytes").

WHAT IS CUT. Every colour is a px of the picture Brandon picked for Defeat (assets-src/ui-kit/original/picked/, the
kit's two cuts are boxes of it), px for px, not scaled, not painted. The ALPHA ALONE is new: where the knight (his
cloak, his armour, his plume and his two hands) and his sword stand it is whole, where the picture's grass stands it
is nothing. The shadow is no px of the picture: it is the knight's own outline, blurred, dropped a few px and laid
dark under him by this script (the measures are named below, MINE).

HOW THE OUTLINE IS FOUND (`matte`). No picture is generated and no take is made. The outline is the answer of a
net that tells a thing from its ground, IS-Net (the file isnet-general-use.onnx of the rembg project's release
v0.0.0, held by sha256 below; it is NOT in the repo: 178 MB), asked twice: for the knight in the box KNIGHT_BOX of
the picked picture and for the sword in SWORD_BOX, each box made 1024 x 1024 for the net and its answer made the
box's size again. The two answers are kept as they came in assets-src/ui-kit/free/ (two grey pictures), so the
pieces are made again without the net. From an answer to the alpha (`pieces`): the largest joined body of it alone
(the net's faint ghost of the horse's hoof and of the blade's far end go), a smooth step between two levels (the
knight: nothing under KNIGHT_STEP[0], whole over KNIGHT_STEP[1]; the sword, which the net answers fainter, between
SWORD_STEP), and a hole wholly inside the knight (the dark under his arm) made whole.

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

  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_defeat_free.py matte <path of isnet-general-use.onnx>
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_defeat_free.py pieces
  (stills) -> out/work/free/<today|free|wide>/<ring|level1>/<window>.png
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_defeat_free.py sheet "<main, short sha>" "<the head, in words>"

IT PROVES BEFORE IT WRITES: in every row today's still and the cut-free one differ, and the sheet says how many px
and in which box; a sheet of two states is not written when they do not.

Reads no clock and no random number. Needs Pillow, numpy and OpenCV (`matte` also onnxruntime).
"""
import hashlib
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WORK = ROOT / 'out/work/free'
PROOF = HERE / 'proof'
FREE = HERE / 'free'
FONT = HERE / 'fonts/Vollkorn-wght.ttf'
PICKED = HERE / 'original/picked/Rouge lite Game - Round 4 UI11-4 - Clean - 1672x941.png'
NET_SHA256 = '60920e99c45464f2ba57bee2ad08c919a52bbf852739e96947fbb4358c0d964a'
NET_FROM = 'https://github.com/danielgatis/rembg/releases/download/v0.0.0/isnet-general-use.onnx'
NET_SIDE = 1024             # the net's own input
# Boxes of the picked picture (x0, y0, x1, y1). MINE: about the knight and about the sword, with ground around.
KNIGHT_BOX = (30, 395, 480, 630)
SWORD_BOX = (230, 525, 450, 620)
KNIGHT_STEP = (0.30, 0.80)  # MINE: the net's answer under the first is nothing, over the second whole
SWORD_STEP = (0.12, 0.45)   # MINE: the net answers the blade at about a half
JOINED = (0.5, 0.3)         # MINE: the level a body is joined at, the knight's and the sword's
GROW = 4                    # px about the largest body that are kept (its soft rim)
# The shadow. MINE, all four.
SHADOW_BLUR = 5.0           # px, the Gaussian's radius
SHADOW_DROP = (2, 4)        # px right and down
SHADOW_DARK = 0.55          # its alpha where it is darkest
SHADOW_INK = (14, 10, 8)
EDGE = 6                    # px at a piece's four sides over which the shadow goes to nothing
# The kit's two cuts (ASSETS.md, the Defeat art's row): the picked picture's x 50 to 460, y 418 to 612 and 559.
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


def picked():
    return Image.open(PICKED).convert('RGB')


def matte(model):
    import onnxruntime as ort
    got = hashlib.sha256(Path(model).read_bytes()).hexdigest()
    if got != NET_SHA256: raise SystemExit(f'{model} is not the net named here (sha256 {got})')
    net = ort.InferenceSession(str(model), providers=['CPUExecutionProvider'])
    name = net.get_inputs()[0].name
    src = picked()
    FREE.mkdir(exist_ok=True)
    for what, box in (('knight', KNIGHT_BOX), ('sword', SWORD_BOX)):
        cut = src.crop(box)
        x = np.asarray(cut.resize((NET_SIDE, NET_SIDE), Image.LANCZOS)).astype(np.float32) / 255.0 - 0.5
        out = net.run(None, {name: x.transpose(2, 0, 1)[None]})[0][0, 0]
        out = (out - out.min()) / (out.max() - out.min())
        answer = Image.fromarray((out * 255).astype(np.uint8)).resize(cut.size, Image.LANCZOS)
        path = FREE / f'{what}.matte.png'
        answer.save(path, optimize=True)
        print(f'{path.relative_to(ROOT)} {answer.size[0]} x {answer.size[1]}, sha256 {hashlib.sha256(path.read_bytes()).hexdigest()}')


def step(a, lo, hi):
    t = np.clip((a - lo) / (hi - lo), 0, 1)
    return t * t * (3 - 2 * t)


def alphas():
    """The knight's and the sword's alpha, each the picked picture's size, 0 to 1."""
    import cv2
    w, h = picked().size
    out = []
    for what, box, levels, joined in (('knight', KNIGHT_BOX, KNIGHT_STEP, JOINED[0]), ('sword', SWORD_BOX, SWORD_STEP, JOINED[1])):
        a = np.zeros((h, w), np.float32)
        a[box[1]:box[3], box[0]:box[2]] = np.asarray(Image.open(FREE / f'{what}.matte.png').convert('L'), np.float32) / 255
        _, lab, stats, _ = cv2.connectedComponentsWithStats((a > joined).astype(np.uint8))
        body = lab == 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
        near = cv2.dilate(body.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * GROW + 1, 2 * GROW + 1)))
        a = step(a * near, *levels)
        if what == 'knight':            # a hole wholly inside him is his own dark, not ground
            solid = (a > 0.5).astype(np.uint8)
            flood = solid.copy()
            cv2.floodFill(flood, np.zeros((h + 2, w + 2), np.uint8), (0, 0), 1)
            hole = cv2.dilate((flood == 0).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
            a = np.where((hole > 0) & (cv2.dilate(solid, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))) > 0) & (flood == 0), 1.0, a).astype(np.float32)
        out.append(a)
    return out


def piece(box, with_sword, knight, sword):
    """The piece of a box: the picture's own colours under the new alpha, over the shadow."""
    a = np.maximum(knight, sword) if with_sword else knight
    whole = Image.fromarray((a * 255).round().astype(np.uint8))
    blurred = np.asarray(whole.filter(ImageFilter.GaussianBlur(SHADOW_BLUR)), np.float32) / 255
    dx, dy = SHADOW_DROP
    dropped = np.zeros_like(blurred)
    dropped[dy:, dx:] = blurred[:blurred.shape[0] - dy, :blurred.shape[1] - dx]
    x0, y0, x1, y1 = box
    s = dropped[y0:y1, x0:x1] * SHADOW_DARK
    hh, ww = s.shape
    ramp = lambda n: step(np.minimum(np.arange(n), np.arange(n)[::-1]).astype(np.float32), 0, EDGE)
    s = s * ramp(hh)[:, None] * ramp(ww)[None, :]
    k = a[y0:y1, x0:x1]
    if k[0].max() > 0 or k[-1].max() > 0 or k[:, 0].max() > 0 or k[:, -1].max() > 0: raise SystemExit(f'the box {box} cuts the knight or his sword')
    rgb = np.asarray(picked(), np.float32)[y0:y1, x0:x1]
    alpha = k + s * (1 - k)
    colour = np.where(alpha[..., None] > 0, (rgb * k[..., None] + np.array(SHADOW_INK, np.float32) * (s * (1 - k))[..., None]) / np.maximum(alpha, 1e-6)[..., None], 0)
    return Image.fromarray(np.dstack([colour.round().clip(0, 255), (alpha * 255).round()]).astype(np.uint8), 'RGBA')


def pieces():
    knight, sword = alphas()
    out = WORK / 'pieces'
    out.mkdir(parents=True, exist_ok=True)
    for name, (box, with_sword) in PIECES.items():
        im = piece(box, with_sword, knight, sword)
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


def sheet(main, head):
    rows, said = [], []
    for floor, floor_words in FLOORS:
        for window, called, zoom in WINDOWS:
            today, free = still('today', floor, window), still('free', floor, window)
            n, box, most = differ(today, free)
            if not n: raise SystemExit(f'{floor} {window}: today\'s still and the cut-free one do not differ: no sheet')
            cuts = [('TODAY (the matte of KIT 68)', today), ('CUT FREE, with his shadow', free)]
            words = f'{n:,} px differ, all in x {box[0]} to {box[2]}, y {box[1]} to {box[3]} of the still {today.size[0]} x {today.size[1]} (the most {most} levels)'
            if window == 'phoneUpright':
                wide = still('wide', floor, window)
                n2, box2, _ = differ(today, wide)
                if not n2: raise SystemExit(f'{floor} {window}: the cut with the sword does not differ from today')
                cuts.append(('CUT FREE, the cut with his sword laid in the same place', wide))
                box = (min(box[0], box2[0]), min(box[1], box2[1]), max(box[2], box2[2]), max(box[3], box2[3]))
                words += f'; with the sword {n2:,} px differ from today'
            w, h = today.size
            crop = (max(0, box[0] - ROOM), max(0, box[1] - ROOM), min(w, box[2] + ROOM), min(h, box[3] + ROOM))
            rows.append((f'{floor_words}. {called.upper()}, shown at {zoom * 100} percent, px for px. {words}.', [(t, im.crop(crop).resize(((crop[2] - crop[0]) * zoom, (crop[3] - crop[1]) * zoom), Image.NEAREST)) for t, im in cuts]))
            said.append(f'{floor} {window}: {words}')
    made = {name: Image.open(WORK / 'pieces' / f'{name}.png') for name in PIECES}
    today_px = [(410, 194), (410, 141)]
    bytes_of = lambda s: s[0] * s[1] * BYTES_A_PX
    head_lines = [
        'ORDERED 11:42 AM: "the fallen knight on Defeat cut free of his own ground, with a soft shadow of his own, so that he lies on the paving of a ring with no green patch under him, and a larger cut for the upright phone; a sheet first ... nothing wired before my look; say its megabytes".',
        'THE CUT: every colour is a px of the picture Brandon picked, not scaled, not painted; the alpha alone is new (the knight\'s and his sword\'s outline, found by a net that tells a thing from its ground; no picture generated, no take). The shadow is his own outline, blurred, dropped and laid dark under him by the script.',
        f'THE MEGABYTES: the cut with the sword stays {made["art.defeat.knight.sword"].size[0]} x {made["art.defeat.knight.sword"].size[1]}: {bytes_of(made["art.defeat.knight.sword"].size):,} B loaded, as today. The upright phone\'s cut: today {today_px[1][0]} x {today_px[1][1]} ({bytes_of(today_px[1]):,} B), its box ends 4 px over the foot of the knight\'s hand; cut free {made["art.defeat.knight"].size[0]} x {made["art.defeat.knight"].size[1]} ({bytes_of(made["art.defeat.knight"].size):,} B, {bytes_of(made["art.defeat.knight"].size) - bytes_of(today_px[1]):,} B more) with the hand and the shadow whole. The layout lays a cut whole inside its place, so a higher cut is drawn smaller there until the place is given more room (the layout\'s, not the kit\'s).']
    foot_lines = [
        f'The stills are the game\'s own pictures of a ride that ended, from the build of {head}. TODAY is that build as it is. CUT FREE is the same build with the two pictures\' files under dist/ answered by the trial pieces for the time of the stills and set back (checked byte for byte): the tool\'s trial, NOT a state of the game. Nothing wired, nothing of the pack moved, nothing of src/ touched.',
        'MEASURED by this script before the sheet was written: today\'s still and the cut-free one differ in every one of the 8 rows (the counts stand over each row).',
        STATUS]
    pad, gap, f_title, f_text = 28, 16, font(34), font(19)
    width = max(sum(im.width for _, im in pics) + gap * (len(pics) - 1) for _, pics in rows) + 2 * pad
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    title = 'Dusk Knight: the fallen knight on Defeat, today and cut free of his own ground. NOT APPROVED: a trial, nothing wired.'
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
    name = f'Dusk Knight - the fallen knight on Defeat today and cut free of his own ground with a shadow of his own, the four windows on paving and on grass, not approved, {main} - {width}x{height}.webp'
    for q in (92, 88, 84, 80):
        out.save(PROOF / name, 'WEBP', quality=q, method=6)
        if (PROOF / name).stat().st_size < 2_900_000: break
    for line in said: print(line)
    print(f'WROTE {(PROOF / name).relative_to(ROOT)} {(PROOF / name).stat().st_size} B (WebP at quality {q})')


def main(argv):
    if argv[:1] == ['matte'] and len(argv) == 2: return matte(argv[1])
    if argv[:1] == ['pieces']: return pieces()
    if argv[:1] == ['sheet'] and len(argv) == 3: return sheet(argv[1], argv[2])
    raise SystemExit(__doc__)


if __name__ == '__main__':
    main(sys.argv[1:])
