#!/usr/bin/env python3
"""
ONE place of a weapon's whole still (arsenal_stills.py keeps it in <cells>/whole/) at true size and larger, for a
fault that the eye must meet close.

  python3 assets-src/fx-arsenal/arsenal_close.py --cells out/work/arsenal/cells --weapon fireball --box -60,-70,380,110 \
      --times 3 --what "the mounts fire trail under the Fireball" --say "<what the eye faults>" --main <sha8> --out assets-src/fx-arsenal/proof

--box: px of the window from the knight's place on the ground (left, top, right, bottom). The larger picture is
the same px made --times as large with no smoothing (nearest), so that an edge in it is an edge of the game's
own picture and none of the enlarging.
"""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'fx-snare'))
from snare_sheet import BOLD, DIM, GROUND, INK, PARTNER, WARN, head_of, save_under  # noqa: E402

GUARD = 'A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.'


def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def main():
    folder, weapon, out = arg('--cells'), arg('--weapon'), arg('--out')
    times = int(arg('--times', '3'))
    box = [int(v) for v in arg('--box').split(',')]
    c = next(x for x in json.load(open(os.path.join(ROOT, folder, 'cells.json')))['cells'] if x['weapon'] == weapon)
    if c['page']['dirty']:
        raise SystemExit('arsenal close: the page was dirty')
    im = Image.open(os.path.join(ROOT, folder, 'whole', f"{weapon}-s{c['show']}.png")).convert('RGB')
    kx, ky = c['cut'][0] + c['knightAt'][0], c['cut'][1] + c['knightAt'][1]
    x0, y0, x1, y1 = (int(round(kx + box[0])), int(round(ky + box[1])), int(round(kx + box[2])), int(round(ky + box[3])))
    if x0 < 0 or y0 < 0 or x1 > im.width or y1 > im.height:
        raise SystemExit('arsenal close: the box leaves the window')
    cut = im.crop((x0, y0, x1, y1))
    big = cut.resize((cut.width * times, cut.height * times), Image.NEAREST)
    width = max(big.width, cut.width) + 32
    lines = [
        (f"{c['number']}. {c['shown']} as the starter, Borderland Keep level 1 ({c['level']}), the computer's window {im.width}x{im.height}, seed {c['seed']}, step {c['show']} of the ride: "
         f"the game's own page of {c['page']['commit'][:8]} (clean) over main {arg('--main')}. ABOVE: {cut.width}x{cut.height} px of the window at true size. BELOW: the same px {times} times as large, not smoothed.", INK),
        ('THE EYE\'S: ' + arg('--say'), WARN),
        (PARTNER, WARN),
        (GUARD, WARN),
    ]
    hl, hfont, hh = head_of(lines, width, size=17, lead=23, top=54)
    leaf = Image.new('RGB', (width, hh + cut.height + 12 + big.height + 16), GROUND)
    d = ImageDraw.Draw(leaf)
    d.text((16, 14), f"DUSK KNIGHT. CLOSE: {arg('--what').upper()}", font=ImageFont.truetype(BOLD, 24), fill=INK)
    for text, ink, y in hl:
        d.text((16, y), text, font=hfont, fill=ink)
    leaf.paste(cut, (16, hh))
    leaf.paste(big, (16, hh + cut.height + 12))
    name = f"Dusk Knight - Close, {arg('--what')}, {c['shown']} as the starter, Borderland Keep level 1, the computer, true size and {times} times - main {arg('--main')} - {leaf.width}x{leaf.height}.png"
    os.makedirs(os.path.join(ROOT, out), exist_ok=True)
    leaf.save(os.path.join(ROOT, out, name), optimize=True)
    size = os.path.getsize(os.path.join(ROOT, out, name))
    if size > 3_000_000:
        os.remove(os.path.join(ROOT, out, name))
        raise SystemExit(f'arsenal close: {size} B is over the proofs\' limit')
    print(f'{size:>9} B  {name}')


if __name__ == '__main__':
    main()
