#!/usr/bin/env python3
"""The proof of the weapons on the scene's kind `shape` (kit/REQUESTS.md R24): the real level with the knight's
weapons painted on the shapes the rules lay, at the wide window, each cut at 100 percent about the knight, with
the approved FX4-1 and FX7-1 beside them at the game's size, and the Greatsword's cut at 300 percent beside
FX4-1's.

Run from the repository's root, after
    node src/world/effects/dev/still.mjs --tick 14929 --more 14946,14960 --windows wide --out out/work/fx13
    node src/world/effects/dev/still.mjs --tick 14878 --more 14929,14938,14960 --windows wide \
        --want fireball,frost_horn,thunder_bell,spiked_flail,longbow,iron_bulwark --out out/work/fx7w
    node src/world/effects/dev/still.mjs --tick 13096 --more 13100,13118,13126,13134,13142,13150,13158 --windows wide \
        --want fireball,thunder_bell,iron_bulwark --out out/work/fx13s
    python3 assets-src/fx-greatsword/shapes_proof.py "<what the tree is, for the sheet's first line>"
The stills are the real rules ridden by the dev page's own rider (seed of the facts; NOT a committed replay).
The approved pictures are read out of git (origin/main, never checked out). One JPEG of quality 92 into
assets-src/fx-greatsword/proof/. Nothing is repainted.
"""
import os, sys
from PIL import Image
from swing_proof import BODY_PX, FX41, FX71, GAME_BODY_L, PART_FX41, PART_FX71, ROOT, git_picture
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'fx-steel'))
from level_proof import labelled, save  # noqa: E402

SIDE = 640     # the side of the square cut about the knight, in pixels of the window (eight L at the wide window)
ZOOM = 3
WIDE = (1920, 1080)
PX_L = 80      # MEASURED by still.mjs on every still used here: 80.00 px a L


def cut(folder, tick, side=SIDE, dx=0, dy=0):
    im = Image.open(os.path.join(ROOT, 'out', 'work', folder, f'level-wide-t{tick}-painted.png')).convert('RGB')
    assert im.size == WIDE, im.size
    cx, cy = WIDE[0] // 2 + dx, WIDE[1] // 2 + dy
    return im.crop((cx - side // 2, cy - side // 2, cx + side // 2, cy + side // 2))


def part(ref, shares, scale):
    box = tuple(round(s * (ref.width if i % 2 == 0 else ref.height)) for i, s in enumerate(shares))
    p = ref.crop(box)
    return p.resize((max(1, round(p.width * scale)), max(1, round(p.height * scale))), Image.LANCZOS)


def stack(blocks):
    w = max(b.width for b in blocks)
    sheet = Image.new('RGB', (w, sum(b.height for b in blocks)), (24, 24, 28))
    y = 0
    for b in blocks:
        sheet.paste(b, (0, y))
        y += b.height
    return sheet


def main():
    tree = sys.argv[1] if len(sys.argv) > 1 else 'this tree'
    fx41, fx71 = git_picture(FX41), git_picture(FX71)
    game = GAME_BODY_L * PX_L / BODY_PX        # FX4-1 scaled so that its Boar Raider is as tall as the game's
    blocks = [
        labelled(f'The real level LA1.1, wide window, 100 percent, a square of eight L about the knight. {tree} The rules ridden by the dev page\'s own rider, seed 20261202 (NOT a committed replay); '
                 'he takes the first card of every hand and carries the Greatsword, the Knight\'s Lance and the Censer. Left to right: tick 14929, the Greatsword\'s cut 1 (on his left; he faces left); '
                 'tick 14946, its cut 2; tick 14960, the Lance\'s thrust; the Censer\'s circle of smoke in all three, at the plan\'s most for a ground effect always (setting weapon_ground_alpha_max; FX 13): a thin golden rim and a faint haze about him.',
                 [cut('fx13', 14929), cut('fx13', 14946), cut('fx13', 14960)]),
        labelled('The same seed, the rider taking a weapon where a hand offers one (Frost Horn, Spiked Flail, Longbow): another ride. Left to right: tick 14878, the Frost Horn\'s gust on its cone; '
                 'tick 14938, the Flail\'s ball on its chain from the knight (the scene\'s item names his place, kit/REQUESTS.md R48); tick 14960, the Lance\'s thrust.',
                 [cut('fx7w', 14878), cut('fx7w', 14938), cut('fx7w', 14960)]),
        labelled('The same seed, the rider taking the Fireball, the Thunder Bell or the Iron Bulwark where a hand offers one: a third ride (he carries the Greatsword, the Lance, the Iron Bulwark and the Fireball). '
                 'Left to right: tick 13100, the Iron Bulwark\'s wave about him after a block; tick 13126 and tick 13134, the Fireball in flight. The pale green band is a stand-in of the scene, not a painter\'s: most likely the capsules of the '
                 'mutation mutation_fire (MEASURED: the rules lay them on these ticks, and no painter is named for them). The brown discs with a dark rim are the danger marks.',
                 [cut('fx13s', 13100), cut('fx13s', 13126), cut('fx13s', 13134)]),
        labelled(f'Approved FX7-1 (the wide window\'s picture, scaled {WIDE[0]}/{fx71.width} to the window: its knight is drawn several times the plan\'s size, LR230) and approved FX4-1 scaled so that its '
                 f'Boar Raider ({BODY_PX} px, by eye) is as tall as the game\'s ({GAME_BODY_L} L, {GAME_BODY_L * PX_L:g} px).',
                 [part(fx71, PART_FX71, WIDE[0] / fx71.width), part(fx41, PART_FX41, game)]),
    ]
    near = cut('fx13', 14929, 240, -100, 60)
    ref = part(fx41, PART_FX41, game)
    blocks.append(labelled(f'The Greatsword\'s cut 1 in the level at {ZOOM * 100} percent, pixel by pixel (tick 14929), and FX4-1 at the game\'s size enlarged the same.',
                           [near.resize((near.width * ZOOM, near.height * ZOOM), Image.NEAREST), ref.resize((ref.width * ZOOM, ref.height * ZOOM), Image.NEAREST)]))
    sheet = stack(blocks)
    save_here(sheet)


def save_here(sheet):
    here = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'proof')
    os.makedirs(here, exist_ok=True)
    path = os.path.join(here, f'Dusk Knight - The weapons on the shapes of the rules in the real level beside FX7-1 and FX4-1 - {sheet.width}x{sheet.height}.jpg')
    sheet.save(path, quality=92)
    print(path, os.path.getsize(path))


if __name__ == '__main__':
    main()
