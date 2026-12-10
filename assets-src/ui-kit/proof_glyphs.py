#!/usr/bin/env python3
"""THE TWO GLYPHS THE KIT DRAWS BY CODE AND NO WORD KEEPS (work/OWED.md O1712, what is left of it): `icon.arrow` and
`icon.plus`, AS THE GAME'S OWN PAINTER DRAWS THEM TODAY, in the four windows. A sheet for the lead's look, nothing built.

The rows are the register's own (public/assets/ui/kit/register.json, `by_code`, kind `glyph`): this script types none of
their figures. The stills are moments of the carried layouts drawn by the game's painter served from the source, Text 100:

  node tests/world/kit/stills.mjs --source --out out/work/k130 codex_armoury/sections_scrolled resume_panel/incompatible
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_glyphs.py "<the head, short sha>"

WHERE A GLYPH STANDS is read from the layout (src/ui/layouts/<screen>/<moment>_<family>.json): the first element whose
`icon` is the row's name, its box in the layout's units turned to px of the still by the still's own width. Every px of
a still is drawn as a whole square of sheet px, none smoothed. No two states stand side by side: nothing is compared.
Reads no clock and no random number.
"""
import json
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WORK = ROOT / 'out/work/k130'
LAYOUTS = ROOT / 'src/ui/layouts'
REGISTER = ROOT / 'public/assets/ui/kit/register.json'
FONT = HERE / 'fonts/Vollkorn-wght.ttf'
WINDOWS = [('wide', 'computer', 'the computer'), ('ipad', 'ipad', 'the iPad'),
           ('phoneUpright', 'upright_phone', 'the upright phone'), ('phoneSideways', 'sideways_phone', 'the sideways phone')]
PLACES = [('icon.plus', 'codex_armoury/sections_scrolled', 'icon.plus: the Armoury, between the two things a recipe joins'),
          ('icon.arrow', 'codex_armoury/sections_scrolled', 'icon.arrow: the Armoury, before what the recipe makes')]
UNDER = ('icon.arrow stands also on the Resume card\'s open mark (resume_panel, two moments): no arrow is seen at its place in '
         'the four stills of resume_panel/incompatible, where the panel lies over the card (by my look), so no cut of it is shown.')
ROOM = 1.6           # of the glyph's own box, shown about it on every side
CELL = 420           # sheet px, the least a cell is across
PAD = 28
STATUS = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a '
          'store or given a copyright line before Brandon\'s word in writing.')


def font(size):
    return ImageFont.truetype(str(FONT), size)


def place(name, moment, family):
    lay = json.loads((LAYOUTS / f'{moment}_{family}.json').read_text())
    hit = []

    def walk(items, ox, oy, parent):
        for e in items:
            b = e.get('box') or [0, 0, parent[2], parent[3]]
            box = [ox + b[0], oy + b[1], b[2], b[3]]
            if e.get('icon') == name and not hit: hit.append((e, box))
            walk(e.get('children', []), box[0], box[1], box)
    walk(lay['elements'], 0, 0, None)
    return lay['elements'][0]['box'][2], hit[0]


def count(name):
    n, files = 0, 0
    for path in LAYOUTS.glob('*/*.json'):
        c = path.read_text().count(f'"icon": "{name}"')
        n += c; files += bool(c)
    return n, files


def cell(name, moment, window, family):
    still = Image.open(WORK / f'{moment}_{window}.png').convert('RGB')
    units, (e, box) = place(name, moment, family)
    k = still.width / units
    side = e.get('icon_h') or box[3]
    cx, cy = box[0] + box[2] / 2, box[1] + box[3] / 2
    half = side * (0.5 + ROOM)
    x0, y0, x1, y1 = (round(v * k) for v in (cx - half, cy - half, cx + half, cy + half))
    cut = still.crop((max(0, x0), max(0, y0), min(still.width, x1), min(still.height, y1)))
    times = max(1, -(-CELL // cut.width))
    big = cut.resize((cut.width * times, cut.height * times), Image.NEAREST)
    return big, f'{round(side * k)} px tall, still {still.width} x {still.height}, at {times}00 percent'


def sheet(head):
    reg = json.loads(REGISTER.read_text())['by_code']
    rows = []
    for name, moment, words in PLACES:
        cells = [cell(name, moment, w, fam) + (label,) for w, fam, label in WINDOWS]
        n, files = count(name)
        row = reg[name]
        rows.append((f'{words}.  Kind `{row.get("kind")}`, status in the register: {row.get("status") or "NONE"}; '
                     f'named {n} times in {files} carried layouts.', cells))
    f_head, f_text, f_small = font(34), font(24), font(20)
    width = PAD + sum(c[0].width + PAD for c in rows[0][1])
    width = max(width, max(PAD + sum(c[0].width + PAD for c in r[1]) for r in rows))
    height = PAD + 50 + 34 + sum(40 + max(c[0].height for c in r[1]) + 64 + PAD for r in rows) + 74
    out = Image.new('RGB', (width, height), (24, 22, 26))
    d = ImageDraw.Draw(out)
    d.text((PAD, PAD), f'icon.arrow and icon.plus as the game draws them by code today, four windows, Text 100, head {head}. NOT JUDGED, nothing built.', font=f_head, fill=(236, 226, 200))
    y = PAD + 50 + 34
    for words, cells in rows:
        d.text((PAD, y), words, font=f_text, fill=(236, 226, 200)); y += 40
        x = PAD
        tall = max(c[0].height for c in cells)
        for big, note, label in cells:
            out.paste(big, (x, y))
            d.text((x, y + tall + 6), label, font=f_text, fill=(220, 190, 120))
            d.text((x, y + tall + 34), note, font=f_small, fill=(190, 186, 176))
            x += big.width + PAD
        y += tall + 64 + PAD
    d.text((PAD, y), UNDER, font=f_small, fill=(236, 226, 200)); y += 34
    d.text((PAD, y), STATUS, font=f_small, fill=(190, 186, 176))
    name = f'Dusk Knight - icon.arrow and icon.plus drawn by code as the game draws them today, four windows, not judged, nothing built - {out.width}x{out.height}.png'
    (HERE / 'proof').mkdir(exist_ok=True)
    out.save(HERE / 'proof' / name, optimize=True)
    print(name, (HERE / 'proof' / name).stat().st_size, 'B')


if __name__ == '__main__':
    sheet(sys.argv[1] if len(sys.argv) > 1 else 'UNKNOWN')
