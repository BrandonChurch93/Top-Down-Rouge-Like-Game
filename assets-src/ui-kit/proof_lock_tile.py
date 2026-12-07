#!/usr/bin/env python3
"""THE CHEST'S LOCKS (chest_lock_in): THE CHOSEN TILE DRAWN FROM THE MENUS' LARGE PICTURE AND FROM A CUT AT ITS WIDEST
DRAW, BOTH WAYS IN THE FOUR WINDOWS (KIT 92/94; the lead's question of Dec 6, 2026, 5:11 PM MT and his word of
5:20 PM MT: "make it on a scratch as well.art.chosen.lock and the one sheet (the tile both ways in the four windows,
the stills proved to differ) for my look, nothing in a round").

A SCRATCH: nothing of the kit, of the pack or of src/ is written. The cut lies under out/work/lock/ (git ignores
it) and is read by the stills tool's trial beside the register; the twelve composed files of the moment are not
carried (research/round7/compose/layouts/chest/chest_lock_in_*), so the four at the page's own Text size are read
from git, one file at a time, and laid by the tool in the place of a carried moment of the chest (`--lay`): the
tool's trial, NOT a moment of the game.

  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_lock_tile.py --prepare <rev of main>
  node tests/world/kit/stills.mjs --source --lay out/work/lock/lay_large.json --out out/work/lock/large chest/chest_open
  node tests/world/kit/stills.mjs --source --lay out/work/lock/lay_cut.json --trial out/work/lock/trial.json --out out/work/lock/cut chest/chest_open
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_lock_tile.py "<the head, in words>" "<the head, short, for the file's name>"

THE CUT'S SIZE is not typed: the largest box a tile of the four files has, in px of its window (the rules' own
px a unit, src/data/ui/rules.json), as that tile's own box. IT PROVES BEFORE IT WRITES: in every window the two
stills differ, and it says in how many px and by how many levels at most. Reads no clock and no random number.
Needs Pillow and numpy.
"""
import json
import math
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from proof_escape_well import GROUND, INK, PAD, ROOT, RULE, SOFT, STATUS, font  # noqa: E402

HERE = Path(__file__).resolve().parent
WORK = ROOT / 'out/work/lock'
RULES = json.loads((ROOT / 'src/data/ui/rules.json').read_text())
REGISTER = json.loads((ROOT / 'public/assets/ui/kit/register.json').read_text())
PART = 'well.art.chosen'
CUT = 'well.art.chosen.lock'
RECORD = 'research/round7/compose/layouts/chest'
MOMENT = 'chest_lock_in'
STANDS_IN = 'chest_open'      # the carried moment of the chest whose place the tool lays the locks in
# The four judged windows: the family's word in a file's name, the still's word, the name on the sheet.
WINDOWS = [('computer', 'wide', 'the computer, 1920 x 1080'), ('ipad', 'ipad', 'the iPad, 2048 x 1536'),
           ('upright_phone', 'phoneUpright', 'the upright phone, 1179 x 2556'), ('sideways_phone', 'phoneSideways', 'the sideways phone, 2556 x 1179')]
LARGE = 3          # times a px is drawn in the large cut of one tile (MINE, the sheet's alone)
ROOM = 10          # px of the still shown about the tiles (MINE, the sheet's alone)


def tiles(elements):
    """The boxes of the elements that name the part, in the layout's units, from the page's corner."""
    found = []

    def walk(el, ox, oy):
        b = el.get('box', [0, 0, 0, 0])
        if el.get('part') in (PART, CUT): found.append((ox + b[0], oy + b[1], b[2], b[3]))
        for child in el.get('children', []): walk(child, ox + b[0], oy + b[1])
    for el in elements: walk(el, 0, 0)
    return found


def renamed(el):
    out = {**el, **({'part': CUT} if el.get('part') == PART else {})}
    if 'children' in el: out['children'] = [renamed(c) for c in el['children']]
    return out


def prepare(rev):
    WORK.mkdir(parents=True, exist_ok=True)
    large, cut, widest = {}, {}, (0.0, 0.0, '')
    for family, _, name in WINDOWS:
        text = subprocess.run(['git', 'show', f'{rev}:{RECORD}/{MOMENT}_{family}.json'], cwd=ROOT, check=True, capture_output=True, text=True).stdout
        layout = json.loads(text)
        scale = RULES['shapes'][layout['shape']]['px_per_pt']
        for _, _, w, h in tiles(layout['elements']):
            if w * scale > widest[0]: widest = (w * scale, h * scale, name)
        large[f'{STANDS_IN}_{family}'] = layout['elements']
        cut[f'{STANDS_IN}_{family}'] = [renamed(el) for el in layout['elements']]
    row = REGISTER['parts'][PART]
    src = Image.open(ROOT / 'public/assets/ui' / row['file']).convert('RGBA')
    # The cut is the widest tile's own box, whole px: on that window it is drawn px for px.
    size = (math.ceil(widest[0]), math.ceil(widest[1]))
    small = src.resize(size, Image.LANCZOS)
    small.save(WORK / f'{CUT}.png')
    k = size[0] / src.width
    trial = {'parts': {CUT: {'file': f'kit/{CUT}.png', 'size': list(size), 'frame': {'x': 0, 'y': 0, 'w': size[0], 'h': size[1]}, 'kind': row['kind'],
                             'well': [round(v * k) for v in row['well']], 'status': 'not approved', 'from': f'out/work/lock/{CUT}.png'}}}
    (WORK / 'lay_large.json').write_text(json.dumps(large))
    (WORK / 'lay_cut.json').write_text(json.dumps(cut))
    (WORK / 'trial.json').write_text(json.dumps(trial))
    (WORK / 'said.json').write_text(json.dumps({'rev': rev, 'widest': widest, 'size': size, 'of': [src.width, src.height], 'well': trial['parts'][CUT]['well']}))
    print(f'the widest tile: {widest[0]:g} x {widest[1]:g} px on {widest[2]}; the cut {size[0]} x {size[1]} of {src.width} x {src.height} ({row["file"]}), {size[0] * size[1] * 4:,} B loaded against {src.width * src.height * 4:,}; its well {trial["parts"][CUT]["well"]} of {row["well"]}')


def main(head, short):
    said = json.loads((WORK / 'said.json').read_text())
    size, of = said['size'], said['of']
    lay = json.loads((WORK / 'lay_large.json').read_text())
    rows, told = [], []
    for family, word, name in WINDOWS:
        old, new = (Image.open(WORK / which / 'chest' / f'{STANDS_IN}_{word}.png').convert('RGB') for which in ('large', 'cut'))
        scale = RULES['shapes'][family]['px_per_pt']
        boxes = tiles(lay[f'{STANDS_IN}_{family}'])
        d = np.abs(np.asarray(old).astype(np.int16) - np.asarray(new).astype(np.int16)).max(axis=2)
        if not d.any(): raise SystemExit(f'{name}: the two stills are EQUAL: no sheet')
        x0, y0 = min(b[0] for b in boxes) * scale, min(b[1] for b in boxes) * scale
        x1, y1 = max(b[0] + b[2] for b in boxes) * scale, max(b[1] + b[3] for b in boxes) * scale
        strip = (max(0, int(x0) - ROOM), max(0, int(y0) - ROOM), min(old.width, math.ceil(x1) + ROOM), min(old.height, math.ceil(y1) + ROOM))
        inside = d[strip[1]:strip[3], strip[0]:strip[2]]
        b = boxes[0]
        one = (int(b[0] * scale) - ROOM, int(b[1] * scale) - ROOM, math.ceil((b[0] + b[2]) * scale) + ROOM, math.ceil((b[1] + b[3]) * scale) + ROOM)
        told.append(f'{name}: tile {b[2] * scale:g} x {b[3] * scale:g} px ({b[2] * scale / size[0]:.2f} of the cut, {b[2] * scale / of[0]:.2f} of the large), {int((d > 0).sum()):,} px differ ({int((d > 0).sum()) - int((inside > 0).sum()):,} outside the tiles\' strip), by {int(d.max())} levels of 255 at most, {int((d > 8).sum()):,} px by more than 8')
        rows.append((name, strip, one, old, new))
    for line in told: print(line)

    f_title, f_text, f_small = font(34), font(22), font(20)
    gap = 24
    width = max(max(2 * (r[1][2] - r[1][0]) + gap for r in rows), max(2 * (r[2][2] - r[2][0]) * LARGE + gap for r in rows)) + 2 * PAD
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def wrapped(words, f):
        lines, line = [], ''
        for w in words.split(' '):
            t = (line + ' ' + w).strip()
            if probe.textlength(t, font=f) <= width - 2 * PAD or not line: line = t
            else: lines.append(line); line = w
        return lines + [line]
    lines = [(l, f_title, INK) for l in wrapped('THE CHEST\'S LOCKS: THE CHOSEN TILE FROM THE MENUS\' LARGE PICTURE AND FROM A CUT AT ITS WIDEST DRAW, IN THE FOUR WINDOWS. A SCRATCH, NOTHING BUILT. NOT APPROVED: a working picture.', f_title)]
    lines += [(l, f_text, SOFT) for l in wrapped(f'Drawn by the game\'s painter from the source of {head}. LEFT: the tiles name well.art.chosen, the menus\' picture, {of[0]} x {of[1]}, {of[0] * of[1] * 4:,} B loaded. RIGHT: the same tiles name well.art.chosen.lock, a cut of that picture at {size[0]} x {size[1]} (the widest tile, {said["widest"][2]}), {size[0] * size[1] * 4:,} B loaded, read by the stills tool\'s trial beside the register: no row of the kit, no file of the pack. Each window: the three tiles at 100 percent (the window\'s own px), then the first tile at {LARGE * 100} percent.', f_text)]
    lines += [(l, f_text, SOFT) for l in wrapped('MEASURED by the script before it wrote: in every window the stills differ. ' + '; '.join(told) + '.', f_text)]
    foot = [l for words in (f'The moment is not carried: the four files {RECORD}/{MOMENT}_* of {said["rev"][:8]} are laid by the stills tool in the place of {STANDS_IN} (--lay), so what stands about the tiles is the tool\'s trial and NOT a moment of the game; the tiles are drawn by the game\'s own composer and painter. No px smoothed.', STATUS) for l in wrapped(words, f_small)]
    height = PAD + sum(48 if f is f_title else 30 for _, f, _ in lines) + 16
    for r in rows: height += 30 + (r[1][3] - r[1][1]) + 12 + (r[2][3] - r[2][1]) * LARGE + 26
    height += len(foot) * 28 + PAD
    sheet = Image.new('RGB', (width, height), GROUND)
    dr = ImageDraw.Draw(sheet)
    y = PAD
    for l, f, ink in lines:
        dr.text((PAD, y), l, font=f, fill=ink); y += 48 if f is f_title else 30
    y += 16
    for name, strip, one, old, new in rows:
        dr.text((PAD, y), f'{name}. THE LARGE PICTURE on the left, THE CUT on the right.', font=f_small, fill=INK)
        y += 30
        for box, times in ((strip, 1), (one, LARGE)):
            x = PAD
            for im in (old, new):
                pic = im.crop(box)
                if times != 1: pic = pic.resize((pic.width * times, pic.height * times), Image.NEAREST)
                sheet.paste(pic, (x, y)); dr.rectangle([x - 1, y - 1, x + pic.width, y + pic.height], outline=RULE)
                x += pic.width + gap
            y += (box[3] - box[1]) * times + (12 if times == 1 else 26)
    for i, l in enumerate(foot): dr.text((PAD, y + i * 28), l, font=f_small, fill=SOFT)
    out = HERE / 'proof' / f'Dusk Knight - the chosen tile of the chest\'s locks from the large picture and from a cut at its widest draw, the four windows, 100 and {LARGE * 100} percent, a scratch, not approved, {short} - {width}x{height}.webp'
    sheet.save(out, 'WEBP', quality=92, method=6)
    print(f'{out.relative_to(ROOT)}: {out.stat().st_size:,} B')


if __name__ == '__main__':
    if len(sys.argv) == 3 and sys.argv[1] == '--prepare': prepare(sys.argv[2])
    elif len(sys.argv) == 3: main(sys.argv[1], sys.argv[2])
    else: raise SystemExit(__doc__)
