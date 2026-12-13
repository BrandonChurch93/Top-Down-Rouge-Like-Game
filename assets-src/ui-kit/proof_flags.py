#!/usr/bin/env python3
"""THE WORLD MAP WITH THE EIGHT LORD FLAGS LAID, BESIDE THE MAP AS IT STANDS (KIT 142, the keeper's row O1425).

NO CODE OF THE PAGE LAYS A LORD'S FLAG (the carried files name a cut of the composing's own picture, which no pack
holds, on a pole drawn by code; the laying is the screens'), so the stills with the flags are the tool's trial, NOT a
moment of the game: the game's own composer and painter, served from the source, draw the carried file with each
land's flag changed so: the pole drawn by code is answered as the piece `assets-src/ui-kit/flags/flag.lord.<code>.png`
whole, under the name of a place the page lays whole (`TILE`, READ in src/ui/menu-pictures.ts: "const TILE = 'tile '")
and a row read beside the register for the trial alone (tests/world/kit/stills.mjs `--trial`), and the flag's own
child that names the cut picture is left out (a padlock the file lays there stays). THE RULE OF THE TRIAL'S LAYING,
MINE and the sheet's alone (no rule of the game): the piece's cloth is as wide as the file's own box of the flag (its
note: "the cloth 73 across or more"), the piece's pole stands in the code's pole's first column and its finial at the
code's pole's top. Nothing else of the file is touched.

  python3 assets-src/ui-kit/proof_flags.py --lay out/work
  node tests/world/kit/stills.mjs --source --windows <the windows> --out out/work/stills/flags-today <the moments, `world_map/<moment>`>
  node tests/world/kit/stills.mjs --source --windows <the windows> --lay out/work/lay_flags.json --trial out/work/trial_flags.json \
      --out out/work/stills/flags-trial <the same moments>
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_flags.py <moment> "<the head, in words>" "<the head, short, for the file's name>"

IT PROVES BEFORE IT WRITES, for each window of the sheet: the two stills differ, in how many px inside the flags'
places (the piece's box, the code's pole and the file's box of the flag, of every land, as far as the window shows
them) and in how many outside them; AND that the two show the same scene (reduced `COARSE` times they differ by no
more than `SAME` levels in the mean), since a still of another scroll of the map would pass the first proof. The
places are read from the carried file by name (not typed); the px of a unit is the rules' own word for the file's
shape. Every px of a still is the window's own. Reads no clock and no random number. Needs Pillow and numpy.
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from proof_escape_well import GROUND, INK, PAD, ROOT, RULE, SOFT, STATUS, font  # noqa: E402

HERE = Path(__file__).resolve().parent
LAYOUTS = ROOT / 'src/ui/layouts'
SCREEN = 'world_map'
# The windows of the sheet: the still's word (config/showcase.json), the family of the carried file, the name on the sheet.
WINDOWS = [('wide', 'computer', 'THE COMPUTER'), ('phoneUpright', 'upright_phone', 'THE UPRIGHT PHONE')]
STILLS = {'today': ROOT / 'out/work/stills/flags-today', 'trial': ROOT / 'out/work/stills/flags-trial'}
# A land's flag and its pole, by the names the carried files give them, and the head of a place the page lays whole.
POLE = re.compile(r'^flag pole (\S+) ')
FLAG = re.compile(r'^flag (\S+)$')
TILE = 'tile '
CACHE = 'art/cache/'
RULES = json.loads((ROOT / 'src/data/ui/rules.json').read_text())
RECORD = json.loads((HERE / 'flags/flags.json').read_text())
HEAD = 'flag.lord.'
GAP = 24           # px between two stills of the sheet (MINE, the sheet's alone)
COARSE = 16        # how many times a still is reduced to ask whether two show the same scene (MINE, the proof's alone)
SAME = 4           # levels of 255 in the mean that two stills of one scene may differ by when so reduced (MINE, the proof's alone)


def piece_box(code, pole, flag):
    """Where the trial lays a land's piece, in the file's units, by the rule of the head: (x, y, width, height)."""
    row = RECORD['pieces'][f'{HEAD}{code}.png']
    by = flag[2] / row['cloth_across']
    return [pole[0] - row['pole'][0] * by, pole[1], row['size'][0] * by, row['size'][1] * by]


def lay(out):
    """The files `stills.mjs --lay` and `--trial` read: every carried file of the World Map, its flags changed."""
    out = Path(out)
    laid, trial, changed = {}, {}, 0
    for path in sorted((LAYOUTS / SCREEN).glob('*.json')):
        layout = json.loads(path.read_text())
        if 'elements' not in layout: continue

        def walk(el):
            nonlocal changed
            children = el.get('children', [])
            flags = {FLAG.match(c.get('name', '')).group(1): c for c in children if FLAG.match(c.get('name', ''))}
            for at, child in enumerate(children):
                m = POLE.match(child.get('name', ''))
                if m and m.group(1) in flags and f'{HEAD}{m.group(1)}.png' in RECORD['pieces']:
                    code, flag = m.group(1), flags[m.group(1)]
                    children[at] = {'name': f'{TILE}lord flag {code} on its pole (the tool\'s trial)', 'box': piece_box(code, child['box'], flag['box']),
                                    'picture': f'{CACHE}{HEAD}{code}.webp', 'fit': 'contain'}
                    flag['children'] = [c for c in flag.get('children', []) if 'crop' not in c]
                    row = RECORD['pieces'][f'{HEAD}{code}.png']
                    trial[f'picture.{HEAD}{code}'] = {'file': f'trial/{HEAD}{code}.png', 'size': row['size'], 'frame': {'x': 0, 'y': 0, 'w': row['size'][0], 'h': row['size'][1]},
                                                      'kind': 'piece', 'status': 'not approved', 'from': f'assets-src/ui-kit/flags/{HEAD}{code}.png'}
                    changed += 1
            for child in children: walk(child)
        for el in layout['elements']: walk(el)
        laid[path.stem] = layout['elements']
    (out / 'lay_flags.json').write_text(json.dumps(laid))
    (out / 'trial_flags.json').write_text(json.dumps({'parts': trial}))
    print(f'{len(laid)} files, {changed} flags changed, {len(trial)} rows of the trial')


def places(layout):
    """The flags' places in a carried file, as far as the window shows them, in the file's units from the window's
    corner: of every land the piece's box (the rule of the head), the code's pole and the file's box of the flag. A
    holder that scrolls (`scroll`) lifts what it holds; one that clips (`clip`) shows it inside its own box alone."""
    found = []

    def walk(el, ox, oy, clip):
        b = el.get('box', [0, 0, 0, 0])
        x, y = ox + b[0], oy + b[1]
        inner = (max(x, clip[0]), max(y, clip[1]), min(x + b[2], clip[2]), min(y + b[3], clip[3])) if el.get('clip') else clip
        children = el.get('children', [])
        flags = {FLAG.match(c.get('name', '')).group(1): c for c in children if FLAG.match(c.get('name', ''))}
        for child in children:
            m = POLE.match(child.get('name', ''))
            if m and m.group(1) in flags:
                for bx in (piece_box(m.group(1), child['box'], flags[m.group(1)]['box']), child['box'], flags[m.group(1)]['box']):
                    cx, cy = x + bx[0], y - el.get('scroll', 0) + bx[1]
                    seen = (max(cx, inner[0]), max(cy, inner[1]), min(cx + bx[2], inner[2]), min(cy + bx[3], inner[3]))
                    if seen[2] > seen[0] and seen[3] > seen[1]: found.append(seen)
            walk(child, x, y - el.get('scroll', 0), inner)
    for el in layout['elements']: walk(el, 0, 0, (float('-inf'), float('-inf'), float('inf'), float('inf')))
    return found


def proved(moment, window, family):
    """The two stills of a window and what the proof says of them."""
    stills = {k: Image.open(STILLS[k] / SCREEN / f'{moment}_{window}.png').convert('RGB') for k in STILLS}
    if stills['today'].size != stills['trial'].size: raise SystemExit(f'{window}: the stills are of two sizes')
    w, h = stills['today'].size
    layout = json.loads((LAYOUTS / SCREEN / f'{moment}_{family}.json').read_text())
    scale = RULES['shapes'][layout['shape']]['px_per_pt']
    inside = np.zeros((h, w), dtype=bool)
    for seen in places(layout):
        x0, y0, x1, y1 = (max(0, int(np.floor(seen[0] * scale))), max(0, int(np.floor(seen[1] * scale))), min(w, int(np.ceil(seen[2] * scale))), min(h, int(np.ceil(seen[3] * scale))))
        if x1 > x0 and y1 > y0: inside[y0:y1, x0:x1] = True
    d = np.abs(np.asarray(stills['today']).astype(np.int16) - np.asarray(stills['trial']).astype(np.int16)).max(axis=2) > 0
    if not (d & inside).any(): raise SystemExit(f'{window}: the two stills are EQUAL inside the flags\' places: no sheet')
    small = [np.asarray(stills[k].resize((w // COARSE, h // COARSE), Image.BOX)).astype(np.int16) for k in ('today', 'trial')]
    apart = float(np.abs(small[0] - small[1]).mean())
    if apart > SAME: raise SystemExit(f'{window}: reduced {COARSE} times the two stills differ by {apart:.2f} levels in the mean, over {SAME}: NOT THE SAME SCENE: no sheet')
    said = f'{w} x {h}: {int((d & inside).sum()):,} of {int(inside.sum()):,} px differ inside the flags\' places, {int((d & ~inside).sum()):,} outside them; reduced {COARSE} times the two differ by {apart:.2f} levels of 255 in the mean (the script refuses over {SAME})'
    return stills, said


def main(moment, head, short):
    shown = [(name, *proved(moment, window, family)) for window, family, name in WINDOWS]
    for name, _, said in shown: print(f'{name}, {said}')
    (wide_name, wide, _), (tall_name, tall, _) = shown
    ww, wh = wide['today'].size
    tw, th = tall['today'].size
    f_title, f_text, f_small = font(34), font(22), font(20)
    width = max(ww, 2 * tw + GAP) + 2 * PAD
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def wrapped(words, f, room=width - 2 * PAD):
        lines, line = [], ''
        for word in words.split(' '):
            t = (line + ' ' + word).strip()
            if probe.textlength(t, font=f) <= room or not line: line = t
            else: lines.append(line); line = word
        return lines + [line]
    a = next(iter(RECORD['pieces'].values()))
    lines = [(l, f_title, INK) for l in wrapped(f'THE WORLD MAP (the moment "{moment}") AT TRUE SIZE: AS IT STANDS, AND WITH THE EIGHT LORD FLAGS OF ONE TAKE LAID. NOT APPROVED: working pictures, Brandon has seen none; nothing is finished before the look sample is approved.', f_title)]
    lines += [(l, f_text, SOFT) for l in wrapped(f'Drawn by the game\'s composer and painter from the source of {head}. THE TOOL\'S TRIAL, NOT A MOMENT OF THE GAME: no code of the page lays a lord\'s flag (the carried files name a cut of a picture no pack holds, on a pole drawn by code; the laying is the screens\'), so each pole of the carried file is answered as the piece whole, its cloth as wide as the file\'s own box of the flag, and the cut picture is left out. The pieces: assets-src/ui-kit/flags/flag.lord.<code>.png, {a["size"][0]} x {a["size"][1]}, cut by code from ONE take of {RECORD["model"]} ({RECORD["take"]}), no row of the kit, nothing in the pack. The flags\' emblems are the plan\'s PROPOSAL (game-plan/SCREENS-menus.md l.499).', f_text)]
    lines += [(l, f_text, SOFT) for l in wrapped('MEASURED by the script before it wrote: ' + '; '.join(f'{name}, {said}' for name, _, said in shown) + '.', f_text)]
    foot = wrapped(STATUS, f_small)
    rows = [(f'{wide_name}, {ww} x {wh}: AS IT STANDS', wide['today']), (f'{wide_name}, {ww} x {wh}: THE FLAGS LAID (the tool\'s trial)', wide['trial'])]
    height = PAD + sum(48 if f is f_title else 30 for _, f, _ in lines) + 16 + len(rows) * (30 + wh + 20) + 30 + th + 20 + len(foot) * 28 + PAD
    sheet = Image.new('RGB', (width, height), GROUND)
    dr = ImageDraw.Draw(sheet)
    y = PAD
    for l, f, ink in lines:
        dr.text((PAD, y), l, font=f, fill=ink); y += 48 if f is f_title else 30
    y += 16
    for words, still in rows:
        dr.text((PAD, y), words, font=f_small, fill=INK); y += 30
        sheet.paste(still, (PAD, y)); dr.rectangle([PAD - 1, y - 1, PAD + ww, y + wh], outline=RULE); y += wh + 20
    for i, (words, still) in enumerate(((f'{tall_name}, {tw} x {th}: AS IT STANDS', tall['today']), (f'{tall_name}, {tw} x {th}: THE FLAGS LAID (the tool\'s trial)', tall['trial']))):
        x = PAD + i * (tw + GAP)
        dr.text((x, y), words, font=f_small, fill=INK)
        sheet.paste(still, (x, y + 30)); dr.rectangle([x - 1, y + 29, x + tw, y + 30 + th], outline=RULE)
    y += 30 + th + 20
    for i, l in enumerate(foot): dr.text((PAD, y + i * 28), l, font=f_small, fill=SOFT)
    out = HERE / 'proof' / f'Dusk Knight - the World Map as it stands and with the eight lord flags of one take laid, computer and upright phone at true size, {moment}, not approved, {short} - {width}x{height}.webp'
    sheet.save(out, 'WEBP', quality=90, method=6)
    print(f'{out.relative_to(ROOT)}: {out.stat().st_size:,} B')


if __name__ == '__main__':
    if len(sys.argv) == 3 and sys.argv[1] == '--lay': lay(sys.argv[2])
    elif len(sys.argv) == 4: main(sys.argv[1], sys.argv[2], sys.argv[3])
    else: raise SystemExit(__doc__)
