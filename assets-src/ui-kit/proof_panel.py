#!/usr/bin/env python3
"""THE SHEET OF WHOLE PANELS BEFORE AND AFTER A PICTURE'S SHORT RUN, AT TRUE SIZE (the lead's order of Dec 6, 2026,
8:45 AM MT for panel.frame: "a sheet of two panels that use it (Pause and Victory) before and after, computer and
upright phone at true size ... a frame drawn from a run of 512 can show its repeat").

    python3 assets-src/ui-kit/proof_panel.py <part> <window> <main, short sha> <screen>/<moment> [<screen>/<moment> ...]

READS two folders of stills of the game's own page, drawn by tests/world/kit/stills.mjs --source:

    out/work/panel/whole/   drawn with the pack as it stood BEFORE the picture was made short
    out/work/panel/short/   drawn with the pack as it stands, the picture short

For each moment the cut is the box the carried layout gives the element whose part is <part> (every such element,
their boxes taken together), with EDGE px of the still about it, shown px for px: the whole on the left, the short
on the right. Nothing is scaled, nothing is generated, and no size of the game is typed: the windows are the
stills' own sizes and the boxes are the layout's.

IT PROVES BEFORE IT WRITES: every px of each pair of cuts is compared, and the sheet prints for each how many px
differ at all, how many by more than SMALL and by more than LARGE levels of a channel, and the largest difference.
A pair that is equal px for px is said so on the sheet and on the last line, which then reads EQUAL: such a sheet
shows one picture twice and is not mailed as a before and an after. Reads no clock and no random number.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
STILLS = ROOT / 'out/work/panel'
PROOF = HERE / 'proof'
FONT = HERE / 'fonts/Vollkorn-wght.ttf'
LAYOUTS = ROOT / 'src/ui/layouts'
FAMILY = {'wide': 'computer', 'ipad': 'ipad', 'phoneUpright': 'upright_phone', 'phoneSideways': 'sideways_phone'}
SAID = {'wide': 'the computer', 'ipad': 'the iPad', 'phoneUpright': 'the upright phone', 'phoneSideways': 'the sideways phone'}
EDGE = 12                   # px of the still shown about the part's box
SMALL, LARGE = 8, 64        # levels of a channel (LARGE: the lead's bound of 5:47 AM MT for a short run)
PAD, HEAD, GAP = 16, 64, 16
QUALITY = 90


def font(size):
    return ImageFont.truetype(str(FONT), size) if FONT.exists() else ImageFont.load_default()


def box_of(part, moment, window, width, height):
    """The box in px of the still of every element of the carried layout drawn with `part`, taken together."""
    screen, name = moment.split('/')
    lay = json.loads((LAYOUTS / screen / f'{name}_{FAMILY[window]}.json').read_text())
    k = width / lay['elements'][0]['box'][2]
    found = []

    def walk(items, ox, oy):
        for e in items:
            b = e.get('box', [0, 0, 0, 0])
            x, y = ox + b[0], oy + b[1]
            if e.get('part') == part:
                found.append((x * k, y * k, (x + b[2]) * k, (y + b[3]) * k))
            walk(e.get('children', []), x, y)

    walk(lay['elements'], 0, 0)
    if not found:
        raise SystemExit(f'{moment} {window}: the carried layout draws no element with the part {part}')
    x0, y0 = min(f[0] for f in found), min(f[1] for f in found)
    x1, y1 = max(f[2] for f in found), max(f[3] for f in found)
    return (max(0, int(x0) - EDGE), max(0, int(y0) - EDGE), min(width, int(x1 + 1) + EDGE), min(height, int(y1 + 1) + EDGE)), len(found)


def main(argv):
    if len(argv) < 4:
        raise SystemExit(__doc__)
    part, window, main_sha, moments = argv[0], argv[1], argv[2], argv[3:]
    rows, equal = [], 0
    for moment in moments:
        screen, name = moment.split('/')
        pair = []
        for which in ('whole', 'short'):
            path = STILLS / which / screen / f'{name}_{window}.png'
            if not path.exists():
                raise SystemExit(f'the still {path} is not drawn')
            pair.append(Image.open(path).convert('RGB'))
        if pair[0].size != pair[1].size:
            raise SystemExit(f'{moment} {window}: the two stills are of two sizes')
        cut, count = box_of(part, moment, window, *pair[0].size)
        a, b = (np.asarray(p.crop(cut)).astype(int) for p in pair)
        d = np.abs(a - b).max(axis=2)
        said = (f'{moment}, {SAID[window]}, {pair[0].size[0]}x{pair[0].size[1]}: the cut x{cut[0]}..{cut[2] - 1} y{cut[1]}..{cut[3] - 1} '
                f'({cut[2] - cut[0]}x{cut[3] - cut[1]} px, px for px; {count} element of {part}). MEASURED by this script: of {d.size:,} px '
                f'{int((d > 0).sum()):,} differ at all, {int((d > SMALL).sum()):,} by more than {SMALL} levels, {int((d > LARGE).sum()):,} by more than {LARGE}; the largest {int(d.max())}.')
        if int((d > 0).sum()) == 0:
            equal += 1
            said += ' THE TWO ARE EQUAL PX FOR PX.'
        rows.append((said, pair[0].crop(cut), pair[1].crop(cut)))
        print(said)
    width = PAD + max(r[1].width for r in rows) * 2 + GAP + PAD
    height = sum(HEAD + r[1].height + GAP for r in rows) + 40
    page = Image.new('RGB', (width, height), (70, 70, 70))
    draw = ImageDraw.Draw(page)
    y = 0
    for said, whole, short in rows:
        words, line = said.split(' '), ''
        lines = []
        for w in words:
            if draw.textlength(line + ' ' + w, font=font(18)) > width - 2 * PAD:
                lines.append(line); line = w
            else:
                line = (line + ' ' + w).strip()
        lines.append(line)
        for i, text in enumerate(lines[:2]):
            draw.text((PAD, y + 6 + i * 22), text, fill=(255, 255, 255), font=font(18))
        draw.text((PAD, y + HEAD - 18), 'BEFORE: the picture whole', fill=(255, 220, 120), font=font(14))
        draw.text((PAD + whole.width + GAP, y + HEAD - 18), 'AFTER: the picture with its short run', fill=(255, 220, 120), font=font(14))
        page.paste(whole, (PAD, y + HEAD))
        page.paste(short, (PAD + whole.width + GAP, y + HEAD))
        y += HEAD + whole.height + GAP
    draw.text((PAD, y + 8), f'Stills of the game\'s own page (tests/world/kit/stills.mjs --source), main {main_sha}; made by assets-src/ui-kit/proof_panel.py; a working sheet, not approved.', fill=(255, 255, 255), font=font(14))
    names = ' and '.join(m.split('/')[0].capitalize() for m in moments)
    out = PROOF / f'Dusk Knight - {part} whole and with its short run, {names} on {SAID[window]} at true size, not approved, main {main_sha[:8]} - {page.width}x{page.height}.webp'
    page.save(out, quality=QUALITY, method=6)
    print(f'{out.relative_to(ROOT)}: {out.stat().st_size:,} B')
    print('EQUAL: a pair is one picture twice' if equal else f'PROVED: the {len(rows)} pairs differ')
    return 1 if equal else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
