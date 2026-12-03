#!/usr/bin/env python3
"""The proof of the Censer's smoke in the real level at the four windows, before and after its rest share was
set to one (FX 13), each cut at 100 percent about the knight, with the approved FX5-3 and FX7-1 below.

Run from the repository's root, after (the first two on the tree before the change, the third after it)
    node src/world/effects/dev/still.mjs --tick 14929 --more 14946,14960 --windows wide --out out/work/fx7
    node src/world/effects/dev/still.mjs --tick 14929 --more 14946,14960 --field wide \
        --windows ipad,phoneUpright,phoneSideways --out out/work/fx7f
    node src/world/effects/dev/still.mjs --tick 14929 --more 14946,14960 --field wide --out out/work/fx13
    python3 assets-src/fx-censer/level_proof.py
The stills are the real rules ridden by the dev page's own rider (seed of the facts; NOT a committed replay),
one run in the wide window's field shown in the four windows. The approved pictures are read out of git
(origin/main, never checked out). One JPEG of quality 92 into assets-src/fx-censer/proof/. Nothing is repainted.
"""
import json, os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-steel'))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-greatsword'))
from level_proof import WORDS, git_picture, labelled  # noqa: E402
from swing_proof import BG, FX71, PART_FX71, ROOT  # noqa: E402

FX53 = 'references/approved/Dusk Knight - Approved - FX5-3 - Holy attack - 1672x941.png'
TICK = 14946
SIDE_L = 5      # the side of the square cut about the knight, in L of the window (the page's own choice)
BEFORE = {'wide': 'fx7', 'ipad': 'fx7f', 'phoneUpright': 'fx7f', 'phoneSideways': 'fx7f'}
AFTER = 'fx13'


def facts(folder, name):
    """The pixels a L the still's own facts give for a window, and the still's size."""
    for f in sorted(os.listdir(os.path.join(ROOT, 'out', 'work', folder))):
        if not f.startswith('FACTS'):
            continue
        for row in json.load(open(os.path.join(ROOT, 'out', 'work', folder, f))).get('stills', []):
            if isinstance(row, dict) and str(row.get('file', '')).endswith(f'level-{name}-t14929-painted.png'):
                return row['pxPerL']
    raise SystemExit(f'no fact of the window {name} in out/work/{folder}')


def cut(folder, name, px):
    im = Image.open(os.path.join(ROOT, 'out', 'work', folder, f'level-{name}-t{TICK}-painted.png')).convert('RGB')
    side = min(round(SIDE_L * px), im.width, im.height)
    cx, cy = im.width // 2, im.height // 2
    return im.crop((cx - side // 2, cy - side // 2, cx - side // 2 + side, cy - side // 2 + side)), im.size


def part(ref, shares, wide):
    r = ref.resize((wide, round(ref.height * wide / ref.width)), Image.LANCZOS)
    return r.crop(tuple(round(s * (r.width if i % 2 == 0 else r.height)) for i, s in enumerate(shares)))


def main():
    rows = []
    for name in ('wide', 'ipad', 'phoneUpright', 'phoneSideways'):
        px = facts(AFTER, name)
        a, size = cut(BEFORE[name], name, px)
        b, _ = cut(AFTER, name, px)
        rows.append(labelled(f'The real level LA1.1, {WORDS[name]} {size[0]}x{size[1]}, {px:.2f} px a L, 100 percent, tick {TICK}, a square of {a.width} px about the knight. Left: the smoke at 0.55 of the '
                             'plan\'s most between two ticks of its damage (FX 11, 68a6d06a). Right: at the plan\'s most always (FX 13). The same ride of the dev page\'s own rider, seed 20261202 '
                             '(NOT a committed replay), in the wide window\'s field.', [a, b]))
    fx53, fx71 = git_picture(FX53), git_picture(FX71)
    rows.append(labelled('Approved FX5-3, the holy attack, and approved FX7-1, the crowded test view (its part about the knight), both scaled 1920/1672 to the wide window: their knight is drawn several '
                         'times the plan\'s size (LR230).', [part(fx53, (0.2, 0.1, 0.8, 0.9), 1920), part(fx71, PART_FX71, 1920)]))
    sheet = Image.new('RGB', (max(r.width for r in rows), sum(r.height for r in rows)), BG)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    path = os.path.join(HERE, 'proof', f'Dusk Knight - The Censer smoke in the real level at the four windows before and after its rest share beside FX5-3 and FX7-1 - {sheet.width}x{sheet.height}.jpg')
    sheet.save(path, quality=92)
    print(path, os.path.getsize(path))


if __name__ == '__main__':
    main()
