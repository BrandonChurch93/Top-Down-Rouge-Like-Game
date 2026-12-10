#!/usr/bin/env python3
"""The stack pip of Chill as a picture (the lead's pk11 of Dec 9, 2026, 1:51 PM MT; asked by the marks painter).

    python3 assets-src/status-pip/draw.py            writes pip.png and part.json beside this file
    python3 assets-src/status-pip/draw.py --check    ends with 1 where they are not what this script draws

WHY: the marks painter lays the pip by code (src/world/marks/status.ts, statusPipParts) and the renderer has no
antialias, so over a walking foe one pip takes many shapes (his MARKS 192). A picture carries its own soft edge.

THE LOOK IS THE CODE'S, NOT A NEW ONE: a round middle in the pip's blue, about it the marks' outline. Every
measure and both colours are READ from the marks painter's files; this script types none of them:
  src/world/marks/status.ts   STATUS_PIP  `r` (the middle's radius, a share of the mark's size) and `blue`
  src/world/marks/status.ts   STATUS_MARK `rim` (the outline's breadth, the same share) and `outline`
  assets-src/marks/status/pack.json  parts.status-mark: sizeL (the mark's size in L) and pxPerL (the px a L the
                                     five marks are cut at and go into the pack at, pixel for pixel)
So the pip is 2 x (r + rim) of the mark's size across, and its middle 2 x r.

HOW: the round is drawn AT THE FIVE MARKS' OWN PX A L, on the middle of the least whole square of pixels that
holds it, so the pack takes it in pixel for pixel as it takes the five (its part.json says the same px a L) and
no scaler touches its edge. (A first cut drew it at 128 px for the pack to bring down: MEASURED, the pack's
scaler rang on so small a round, alpha 249 to 253 inside it and 4 outside; it was not kept.) Each pixel is the
mean of SUB x SUB points of it, colour weighted by cover (so no dark fringe stands where the outline meets the
clear). No clock, no random number: the same bytes every run.
"""
import json
import math
import os
import re
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
STATUS = os.path.join(ROOT, 'src', 'world', 'marks', 'status.ts')
CUT = os.path.join(ROOT, 'assets-src', 'marks', 'status', 'pack.json')
SUB = 16  # points a side within one pixel: a working measure of this script, no number of the game


def line_of(text, pattern):
    """The 1-based line a pattern first stands at, and its match."""
    m = re.search(pattern, text, re.M)
    if not m:
        raise SystemExit(f'draw.py: {pattern!r} is not in the file it is read from')
    return text.count('\n', 0, m.start()) + 1, m


def field(body, name, what):
    m = re.search(r'\b' + name + r':\s*(0x[0-9a-fA-F]+|[0-9.]+)', body)
    if not m:
        raise SystemExit(f'draw.py: {what} holds no `{name}`')
    return m.group(1)


def measures():
    src = open(STATUS, encoding='utf8').read()
    _, pip = line_of(src, r'^export const STATUS_PIP = \{([^}]*)\}')
    _, mark = line_of(src, r'^export const STATUS_MARK = \{([\s\S]*?)\n\}')
    r = float(field(pip.group(1), 'r', 'STATUS_PIP'))
    blue = int(field(pip.group(1), 'blue', 'STATUS_PIP'), 16)
    rim = float(field(mark.group(1), 'rim', 'STATUS_MARK'))
    outline = int(field(mark.group(1), 'outline', 'STATUS_MARK'), 16)
    cut_text = open(CUT, encoding='utf8').read()
    cut = json.loads(cut_text)
    size_l = cut['parts']['status-mark']['sizeL']
    px_per_l = cut['parts']['status-mark']['pxPerL']
    across = 2 * (r + rim) * size_l * px_per_l  # the pip with its outline, across, in px of the five marks' cut
    return {'r': r, 'rim': rim, 'blue': blue, 'outline': outline, 'sizeL': size_l, 'pxPerL': px_per_l,
            'across': across, 'side': math.ceil(across - 1e-9)}


def rgb(c):
    return ((c >> 16) & 255, (c >> 8) & 255, c & 255)


def draw(m):
    SIDE = m['side']
    middle = SIDE / 2
    whole = m['across'] / 2
    inner = whole * m['r'] / (m['r'] + m['rim'])
    mid, dark = rgb(m['blue']), rgb(m['outline'])
    img = Image.new('RGBA', (SIDE, SIDE), (0, 0, 0, 0))
    px = img.load()
    n = SUB * SUB
    for y in range(SIDE):
        for x in range(SIDE):
            a = b = 0
            for j in range(SUB):
                dy = y + (j + 0.5) / SUB - middle
                for i in range(SUB):
                    dx = x + (i + 0.5) / SUB - middle
                    d2 = dx * dx + dy * dy
                    if d2 <= inner * inner:
                        a += 1
                    elif d2 <= whole * whole:
                        b += 1
            if a + b == 0:
                continue
            colour = tuple(int((mid[k] * a + dark[k] * b) / (a + b) + 0.5) for k in range(3))
            px[x, y] = colour + (int(255 * (a + b) / n + 0.5),)
    return img


def manifest(m):
    return {
        'part': 'status-pip',
        'pack': 'common',
        'size': {
            'px': m['pxPerL'],
            'L': 1,
            'closer': 'field_zoom_start_choices',
            # NO LINE NUMBER OF A FILE OF THE MARKS PAINTER (the landing builder, Dec 9, 2026, 6:54 PM MT: his 3a7372d1
            # lengthened src/world/marks/status.ts by a line and this file's check turned red on the join with
            # nothing of the pip changed): his words are named, which stand wherever his lines move.
            'pick': ("assets-src/status-mark/part.json l.5 to l.7: the px to 1 L and the word of the closer cut of the five marks "
                     "(the marks painter's cut, assets-src/marks/status/pack.json, `pxPerL`), so the pip goes in pixel for pixel "
                     "beside them. The round in the picture is 2 x (r + rim) of the mark's size across: src/world/marks/status.ts "
                     "(STATUS_PIP.r; STATUS_MARK, its rim), and the mark's size in L of "
                     "assets-src/marks/status/pack.json (`sizeL`). Written by assets-src/status-pip/draw.py, which reads them "
                     "and types none."),
        },
        'anchor': 'centre',
        'alpha': 'asis',
        'made': 'code',
        'frames': [{'name': 'pip', 'file': 'pip.png'}],
    }


def main():
    m = measures()
    img = draw(m)
    text = json.dumps(manifest(m), indent=2) + '\n'
    png, part = os.path.join(HERE, 'pip.png'), os.path.join(HERE, 'part.json')
    if '--check' in sys.argv:
        bad = []
        if not os.path.exists(png) or Image.open(png).convert('RGBA').tobytes() != img.tobytes() or Image.open(png).size != img.size:
            bad.append('pip.png')
        if not os.path.exists(part) or open(part, encoding='utf8').read() != text:
            bad.append('part.json')
        for b in bad:
            print(f'draw.py --check: assets-src/status-pip/{b} is not what this script draws from the marks painter\'s measures')
        print(f'draw.py --check: {"whole" if not bad else str(len(bad)) + " faults"}')
        sys.exit(1 if bad else 0)
    img.save(png, optimize=False)
    open(part, 'w', encoding='utf8').write(text)
    share = 2 * (m['r'] + m['rim'])
    print(f"draw.py: pip.png {m['side']}x{m['side']}, the round {m['across']:.3f} px across ({share:.2f} of the mark's size), its middle {2 * m['r']:.2f} of it")


if __name__ == '__main__':
    main()
