"""KIT 99. The treasure show's four working pieces (the coin face on and edge on, the ray of light, the chest half
open) BESIDE THE CHEST AT THE GAME SIZE on the computer and the upright phone: one sheet, NOT APPROVED.

The lead's row of Dec 6, 2026, 10:49 PM MT: "with a sheet beside the chest at the game size on the computer and the
upright phone". What the sheet shows in each window, every panel the window cut short at 100 per cent:
  1. SHUT, as the game is: the still of chest/chest_lands.
  2. HALF OPEN, a trial: the still of chest/chest_open drawn WITHOUT its chest, and the piece
     chest.front.half.not_approved laid by this script where the game lays the open chest: whole, keeping its shape,
     in the middle of the layout's box (PROVED first: the kit's own open chest laid by the same rule on the same
     ground gives the game's still back, or the script stops).
  3. OPEN, as the game is: the still of chest/chest_open.
  4. OPEN WITH THE RAY AND THE COINS, a trial: panel 3 with light.ray.not_approved laid RAYS times, added, turned
     about its root, and the coin laid as a spin (the face, the face squeezed across, the edge).
No show is wired: where the rays stand, how long they are, how many, and where the coins fly are THE SHEET'S OWN
(written once below) and are the second screens helper's to set; the coin's size is his figure of 10:57 PM MT,
STATED ("a coin across at most about an eighth of the chest's drawn width").

  node tests/world/kit/stills.mjs --source --windows wide,phoneUpright --out out/work/k99/today chest/chest_lands chest/chest_open
  node tests/world/kit/stills.mjs --source --without open --windows wide,phoneUpright --out out/work/k99/bare chest/chest_open
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_treasure_pieces.py <this head's short sha> <main's short sha>

The script writes nothing before it has found that panels 1, 2, 3 and 4 of a window differ from one another.
"""
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, str(Path(__file__).resolve().parent))
from proof_escape_well import GROUND, INK, PAD, ROOT, RULE, SOFT, STATUS, font  # noqa: E402

HERE = Path(__file__).resolve().parent
WORK = ROOT / 'out/work/k99'
PIECES = HERE / 'pieces'
PACK = ROOT / 'public/assets/ui/kit'
RULES = json.loads((ROOT / 'src/data/ui/rules.json').read_text())
WINDOWS = [('wide', 'computer', 'THE COMPUTER, 1920 x 1080'), ('phoneUpright', 'upright_phone', 'THE UPRIGHT PHONE, 1179 x 2556')]
CHEST = 'chest, open'

# THE SHEET'S OWN, no number of the game (the show is wired by the second screens helper, who sets his own):
RAYS = 9                # how many times the ray is laid
FAN = 62                # degrees to each side of upright that the rays' fan opens
RAY_LONG = 1.0          # a ray's length, in widths of the open chest as drawn
COIN_ACROSS = 1 / 8     # a coin across, in widths of the open chest as drawn (the helper's figure, STATED)
SPIN = (1.0, 0.62, 0.3, None)   # the spin: the face's width as a share of itself, then the edge (None)
PANEL_W = 760           # px of the window a panel shows across
OVER = 1.42             # px of the window shown over the chest's top, in heights of the chest's box
UNDER = 0.10            # and under its foot
NEAR = 14               # two px nearer than this (of 255, any channel) are the same px for the proof of the laying
SOFTEN = 2              # px by which both stills are made soft before that proof
FEW = 1 / 50            # the share of the chest's px that may be further apart than NEAR (MEASURED: laid right 1.2 and 0.1 per cent; laid 2 px aside 11 and 18 per cent)
STRIP_H = 460           # the height of the pieces' own strip


def element(layout, name):
    found = []

    def walk(o):
        if isinstance(o, list):
            for v in o: walk(v)
        elif isinstance(o, dict):
            if o.get('name') == name and isinstance(o.get('box'), list): found.append(o)
            for v in o.values(): walk(v)
    walk(layout)
    if len(found) != 1: raise SystemExit(f'{name}: {len(found)} elements of that name')
    return found[0]


def small(im, size):
    """A picture reduced once, on colour times alpha."""
    return im.convert('RGBa').resize((max(1, round(size[0])), max(1, round(size[1]))), Image.LANCZOS).convert('RGBA')


def whole_in(box, size):
    """Where a picture of `size` lies in `box` when it is laid whole, keeping its shape, in the box's middle."""
    k = min(box[2] / size[0], box[3] / size[1])
    w, h = size[0] * k, size[1] * k
    return (box[0] + (box[2] - w) / 2, box[1] + (box[3] - h) / 2, w, h)


def laid(ground, piece, rect):
    out = ground.convert('RGBA')
    pic = small(piece, (rect[2], rect[3]))
    out.alpha_composite(pic, (round(rect[0]), round(rect[1])))
    return out.convert('RGB')


def added(base, piece, at, turn=0.0):
    """`piece` added to `base` (colour times alpha, summed), its foot's middle at `at`, turned `turn` degrees
    clockwise about that point."""
    side = 2 * int(math.ceil(math.hypot(piece.width / 2, piece.height))) + 4
    field = Image.new('RGBa', (side, side), (0, 0, 0, 0))
    field.paste(piece.convert('RGBa'), (side // 2 - piece.width // 2, side // 2 - piece.height))
    field = field.rotate(-turn, resample=Image.BICUBIC, center=(side / 2, side / 2))
    light = np.asarray(field).astype(np.int32)[..., :3]
    out = np.asarray(base).astype(np.int32).copy()
    x0, y0 = round(at[0]) - side // 2, round(at[1]) - side // 2
    sx0, sy0, sx1, sy1 = max(0, -x0), max(0, -y0), min(side, base.width - x0), min(side, base.height - y0)
    if sx1 > sx0 and sy1 > sy0:
        out[y0 + sy0:y0 + sy1, x0 + sx0:x0 + sx1] += light[sy0:sy1, sx0:sx1]
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), 'RGB')


def over(base, piece, middle, turn=0.0):
    pic = piece.rotate(-turn, resample=Image.BICUBIC, expand=True) if turn else piece
    out = base.convert('RGBA')
    out.alpha_composite(pic, (round(middle[0] - pic.width / 2), round(middle[1] - pic.height / 2)))
    return out.convert('RGB')


def differ(a, b):
    return int((np.abs(np.asarray(a).astype(np.int16) - np.asarray(b).astype(np.int16)).max(axis=2) > 0).sum())


def back_rim():
    """The open chest's back rim, a share of the piece's height from its top: read by the kit's own cut
    (pieces/make.py, `iron_lid`: \"the body's back rim, on which the open lid stands\")."""
    sys.path.insert(0, str(PIECES))
    argv, sys.argv = sys.argv, ['make.py']
    import make as M
    sys.argv = argv
    made = M.chests()
    return M.LID['chest.front.open.png']['back rim'] / made['chest.front.open.png'].height


def main(short, main_sha):
    half, face, edge, ray = (Image.open(PIECES / f'{n}.not_approved.png').convert('RGBA') for n in ('chest.front.half', 'coin.face', 'coin.edge', 'light.ray'))
    open_pack = Image.open(PACK / 'chest.front.open.png').convert('RGBA')
    open_piece, shut_piece = (Image.open(PIECES / f'chest.front.{n}.png').convert('RGBA') for n in ('open', 'closed'))
    rim = back_rim()
    rows, said = [], []
    for word, family, name in WINDOWS:
        shut, opened, bare = (Image.open(WORK / which / 'chest' / f'{moment}_{word}.png').convert('RGB') for which, moment in (('today', 'chest_lands'), ('today', 'chest_open'), ('bare', 'chest_open')))
        layout = json.loads((ROOT / 'src/ui/layouts/chest' / f'chest_open_{family}.json').read_text())
        scale = RULES['shapes'][layout['shape']]['px_per_pt']
        box = [v * scale for v in element(layout, CHEST)['box']]
        # THE PROOF OF THE LAYING: the kit's own open chest, laid by this script's rule on the ground without it,
        # is the game's still.
        rect = whole_in(box, open_pack.size)
        again = laid(bare, open_pack, rect)
        # (Both made soft by SOFTEN px first: the page and this script make a picture smaller in two ways, and a
        # sharp edge of the painting then differs by its sharpness alone; a picture laid a px aside or at another
        # size differs still.)
        d = np.abs(np.asarray(again.filter(ImageFilter.GaussianBlur(SOFTEN))).astype(np.int16) - np.asarray(opened.filter(ImageFilter.GaussianBlur(SOFTEN))).astype(np.int16)).max(axis=2)
        drawn = differ(bare, opened)
        far = int((d > NEAR).sum())
        if drawn == 0: raise SystemExit(f'{name}: the still without the chest is the still with it')
        if far > drawn * FEW: raise SystemExit(f'{name}: the open chest laid by the sheet\'s rule is not the game\'s: {far:,} px of {drawn:,} further than {NEAR} of 255, both made soft by {SOFTEN} px')
        trial_half = laid(bare, half, whole_in(box, half.size))
        mouth = (rect[0] + rect[2] / 2, rect[1] + rect[3] * rim)
        long = rect[2] * RAY_LONG
        beam = small(ray, (ray.width * long / ray.height, long))
        show = opened
        for i in range(RAYS):
            show = added(show, beam, mouth, -FAN + 2 * FAN * i / (RAYS - 1))
        across = rect[2] * COIN_ACROSS
        k = across / face.width
        for side in (1, -1):
            for i, squeeze in enumerate(SPIN):
                t = (i + 1) / (len(SPIN) + 1)
                at = (mouth[0] + side * rect[2] * (0.16 + 0.62 * t), mouth[1] - rect[2] * (0.14 + 0.95 * t - 0.78 * t * t))
                view = small(edge, (edge.width * k, edge.height * k)) if squeeze is None else small(face, (face.width * k * squeeze, face.height * k))
                show = over(show, view, at, side * 24 * i if side < 0 else 0)
        pairs = {'1 and 2': differ(shut, trial_half), '2 and 3': differ(trial_half, opened), '1 and 3': differ(shut, opened), '3 and 4': differ(opened, show)}
        if min(pairs.values()) == 0: raise SystemExit(f'{name}: two panels are EQUAL: {pairs}: no sheet')
        said.append(f'{name}: the open chest laid by the sheet\'s rule against the game\'s still, {far:,} px of the chest\'s {drawn:,} further than {NEAR} of 255 when both are made soft by {SOFTEN} px; the panels differ, ' + ', '.join(f'{a}: {n:,} px' for a, n in pairs.items()) + f'; the chest is drawn {rect[2]:.0f} x {rect[3]:.0f} px, a coin {across:.0f} px across, a ray {long:.0f} px long')
        cx = rect[0] + rect[2] / 2
        x0 = int(max(0, min(shut.width - PANEL_W, cx - PANEL_W / 2)))
        y0, y1 = int(max(0, box[1] - box[3] * OVER)), int(min(shut.height, box[1] + box[3] * (1 + UNDER)))
        cut = (x0, y0, x0 + PANEL_W, y1)
        rows.append((name, [('1. SHUT, as the game is (chest_lands)', shut.crop(cut)), ('2. HALF OPEN, a trial: the new piece laid in the open chest\'s box', trial_half.crop(cut)),
                            ('3. OPEN, as the game is (chest_open)', opened.crop(cut)), (f'4. OPEN, a trial: the ray laid {RAYS} times, added; the coin\'s spin', show.crop(cut))]))
    for line in said: print(line)

    gap = 20
    width = 4 * PANEL_W + 3 * gap + 2 * PAD
    f_title, f_text, f_small = font(36), font(23), font(21)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def wrapped(words, f):
        lines, line = [], ''
        for w in words.split(' '):
            t = (line + ' ' + w).strip()
            if probe.textlength(t, font=f) <= width - 2 * PAD or not line: line = t
            else: lines.append(line); line = w
        return lines + [line]
    lines = [(l, f_title, INK) for l in wrapped('THE TREASURE SHOW\'S WORKING PICTURES BESIDE THE CHEST AT THE GAME SIZE: A COIN FACE ON AND EDGE ON, ONE RAY OF LIGHT, THE CHEST HALF OPEN. NOT APPROVED: working pictures, bound in no row of the game.', f_title)]
    lines += [(l, f_text, SOFT) for l in wrapped(f'Take 1 of each, gpt_image_2_6_flare, kept as the tool gave them (assets-src/ui-kit/original/takes/coin_single_t1.png, light_ray_t1.png, chest_half_t1.png; the words of the calls in RECIPE.md, KIT 99) and cut by assets-src/ui-kit/pieces/make.py: coin.face.not_approved and coin.edge.not_approved on one canvas, {face.width} x {face.height} px; light.ray.not_approved, cut from black by its own light, {ray.width} x {ray.height} px, its root at the middle of its foot; chest.front.half.not_approved on the open chest\'s canvas, {half.width} x {half.height} px, its body at the open chest\'s scale. Stills of the source of {short} over main {main_sha}; panels 1 and 3 are the game as it is, panels 2 and 4 are trials of this script.', f_text)]
    lines += [(l, f_text, SOFT) for l in wrapped('MEASURED by the script before it wrote. ' + ' '.join(s + '.' for s in said), f_text)]
    foot = [l for words in (f'THE SHEET\'S OWN, not the show\'s (no show is wired; the second screens helper sets his own): {RAYS} rays in a fan of {FAN} degrees to each side, each as long as the open chest is drawn wide, their roots at the middle of the body\'s back rim; where the coins fly. STATED by him, 10:57 PM MT, held by no test: a coin across an eighth of the chest\'s drawn width. No ride is drawn (the capture draws no run), so the ground under the dim layer is not the game\'s. AS THE GAME IS, MEASURED on panels 1 and 3: it lays the shut chest and the open one each whole in the middle of a box of its own, so the body is narrower open than shut and stands on another foot; the half-open piece is cut on the open chest\'s canvas and stands as the open one does.', STATUS) for l in wrapped(words, f_small)]
    height = PAD + sum(50 if f is f_title else 31 for _, f, _ in lines) + 16
    for _, panels in rows: height += 34 + 30 + panels[0][1].height + 22
    height += 34 + STRIP_H + 22 + len(foot) * 29 + PAD
    sheet = Image.new('RGB', (width, height), GROUND)
    dr = ImageDraw.Draw(sheet)
    y = PAD
    for l, f, ink in lines:
        dr.text((PAD, y), l, font=f, fill=ink); y += 50 if f is f_title else 31
    y += 16
    for name, panels in rows:
        dr.text((PAD, y), f'{name}, each panel the window cut short, at 100 per cent', font=f_text, fill=INK); y += 34
        x = PAD
        for label, pic in panels:
            dr.text((x, y), label, font=f_small, fill=SOFT)
            sheet.paste(pic, (x, y + 30)); dr.rectangle([x - 1, y + 29, x + pic.width, y + 30 + pic.height], outline=RULE)
            x += pic.width + gap
        y += 30 + panels[0][1].height + 22
    # THE PIECES' OWN STRIP: each smaller than it is cut, on the sheet's ground and on black.
    dr.text((PAD, y), 'THE PIECES ALONE, smaller than they are cut: the coin\'s two views on their one canvas; the ray on the sheet\'s ground and added to black; the three chests on one foot at one scale (shut and open are the kit\'s kept pieces of KIT 24, the middle one is new)', font=f_small, fill=INK); y += 34
    strip = Image.new('RGBA', (width - 2 * PAD, STRIP_H), GROUND + (255,))
    x = 20
    k = (STRIP_H - 120) / face.height
    for im in (face, edge):
        pic = small(im, (im.width * k, im.height * k)); strip.alpha_composite(pic, (x, (STRIP_H - pic.height) // 2)); x += pic.width + 30
    k = (STRIP_H - 30) / ray.height
    beam = small(ray, (ray.width * k, ray.height * k))
    strip.alpha_composite(beam, (x + 30, 15)); x += beam.width + 90
    black = Image.new('RGB', (beam.width + 80, STRIP_H - 20), (0, 0, 0))
    black = added(black, beam, (black.width / 2, black.height - 5))
    strip.paste(black, (x, 10)); x += black.width + 50
    room = strip.width - x - 20
    k = min((room - 60) / (3 * shut_piece.width), (STRIP_H - 30) / open_piece.height)
    for im in (shut_piece, half, open_piece):
        pic = small(im, (im.width * k, im.height * k)); strip.alpha_composite(pic, (x, STRIP_H - 15 - pic.height)); x += pic.width + 30
    sheet.paste(strip.convert('RGB'), (PAD, y)); dr.rectangle([PAD - 1, y - 1, PAD + strip.width, y + STRIP_H], outline=RULE)
    y += STRIP_H + 22
    for i, l in enumerate(foot): dr.text((PAD, y + i * 29), l, font=f_small, fill=SOFT)
    out = HERE / 'proof' / f'Dusk Knight - the treasure show\'s working pictures beside the chest at the game size, the computer and the upright phone, a coin, a ray of light, the chest half open, not approved, KIT 99 {short} over main {main_sha} - {width}x{height}.webp'
    sheet.save(out, 'WEBP', quality=90, method=6)
    print(f'{out.relative_to(ROOT)}: {out.stat().st_size:,} B')


if __name__ == '__main__':
    if len(sys.argv) != 3: raise SystemExit(__doc__)
    main(sys.argv[1], sys.argv[2])
