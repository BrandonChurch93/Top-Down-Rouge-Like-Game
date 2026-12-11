#!/usr/bin/env python3
"""THE WORLD MAP ON THE UPRIGHT PHONE AT TRUE SIZE, THE LANDS' PAINTINGS LAID THREE WAYS (KIT 140, O2803; the lead's
kt52 of Dec 10, 2026, 2:15 PM MT: "The first sheet of the grounds shows the World Map on the upright phone at true
size, the small copy beside the whole, so that its softness is seen and not guessed").

THE THREE WAYS, a column each, of every land the menus' pack does not hold (land 1 is the menus' own picture in all):
  card   the card's copy that ships today, the kit's row `picture.<code>` (assets-src/ui-kit/lands/, KIT 134);
  map    the World Map's copy, assets-src/ui-kit/grounds/map.<code>.webp, no row of the kit;
  whole  the whole, assets-src/ui-kit/grounds/ground.<code>.webp, no row of the kit.

NO CODE OF THE PAGE LAYS A REALM'S GROUND YET (the laying is the app builder's, O2803: the page lays a picture whole
at named places alone, src/ui/menu-pictures.ts `laidWhole`, and a realm's ground is none of them), so the stills are
the tool's trial, NOT a moment of the game: the game's own composer and painter, served from the source, draw the
carried file with ONE change to each realm's ground: its name is given the head of a place the page lays whole
(`TILE`, READ in src/ui/menu-pictures.ts: "const TILE = 'tile '"), and for the columns `map` and `whole` its picture
names a row read beside the register for the trial alone (tests/world/kit/stills.mjs `--trial`). The page then lays
the picture to cover its box, by its own code (src/ui/art-fill.ts). Nothing else of the file is touched.

  python3 assets-src/ui-kit/proof_grounds.py --lay out/work
  for k in card map whole; do node tests/world/kit/stills.mjs --source --windows phoneUpright --lay out/work/lay_grounds_$k.json \
      --trial out/work/trial_grounds_$k.json --out out/work/stills/grounds-$k <the moments, `world_map/<moment>`>; done
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_grounds.py <moment> "<the head, in words>" "<the head, short, for the file's name>"

IT PROVES BEFORE IT WRITES: the three stills differ two and two inside the boxes of the lands the kit holds, and it
says in how many px there, and in how many outside every such box; AND that the three show the same scene (reduced
`COARSE` times they differ by no more than `SAME` levels in the mean), since a still of another scroll of the map
differs everywhere and would pass the first proof. EACH STILL IS TAKEN ALONE, one moment an asking of stills.mjs:
asked after other moments of the World Map in one run, a moment was drawn at another scroll (SEEN, Dec 10, 2026).
The tool is cured of it since (KIT 141, tests/world/kit/ui_kit.stills_alone.test.ts); the proof stays. The boxes are read from the carried file by the
name of a realm's ground (not typed); the px of a unit is the rules' own word for the file's shape. Every px of a
still is the window's own. Reads no clock and no random number. Needs Pillow and numpy.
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
# The window drawn: the still's word (config/showcase.json), the family of the carried file, the name on the sheet.
WINDOW, FAMILY = 'phoneUpright', 'upright_phone'
KINDS = ['card', 'map', 'whole']
STILLS = {k: ROOT / f'out/work/stills/grounds-{k}' for k in KINDS}
# A realm's ground, by the name the carried files give it, and the head of a place the page lays whole (src/ui/menu-pictures.ts `TILE`).
REALM = re.compile(r'^realm ground (\S+)')
TILE = 'tile '
CACHE = 'art/cache/'
RULES = json.loads((ROOT / 'src/data/ui/rules.json').read_text())
RECORD = json.loads((HERE / 'grounds/grounds.json').read_text())
CARDS = json.loads((HERE / 'lands/lands.json').read_text())['lands']
GAP = 24           # px between two stills of the sheet (MINE, the sheet's alone)
COARSE = 16        # how many times a still is reduced to ask whether two show the same scene (MINE, the proof's alone)
SAME = 4           # levels of 255 in the mean that two stills of one scene may differ by when so reduced (MINE, the proof's alone)


def files(kind):
    """The folder's record of a kind of the grounds: the file's name by the land's code."""
    rows = RECORD['map' if kind == 'map' else 'whole']['lands']
    head = 'map.' if kind == 'map' else 'ground.'
    return {name[len(head):-len('.webp')]: (name, row) for name, row in rows.items()}


def lay(out):
    """The files `stills.mjs --lay` and `--trial` read, one pair a kind: every carried file of the World Map of the family, its realms' grounds renamed."""
    out = Path(out)
    for kind in KINDS:
        own = files(kind) if kind != 'card' else {}
        laid, trial, named = {}, {}, 0
        for path in sorted((LAYOUTS / SCREEN).glob(f'*_{FAMILY}*.json')):
            layout = json.loads(path.read_text())

            def walk(el):
                nonlocal named
                m = REALM.match(el.get('name', ''))
                if m and isinstance(el.get('picture'), str) and el['picture'].startswith(CACHE):
                    code = m.group(1)
                    el['name'] = TILE + el['name']
                    named += 1
                    if code in own:
                        name, row = own[code]
                        stem = name[:-len('.webp')]
                        el['picture'] = f'{CACHE}{stem}.webp'
                        trial[f'picture.{stem}'] = {'file': f'trial/{name}', 'size': row['size'], 'frame': {'x': 0, 'y': 0, 'w': row['size'][0], 'h': row['size'][1]}, 'kind': 'piece', 'status': 'not approved', 'from': f'assets-src/ui-kit/grounds/{name}'}
                    else:
                        el['picture'] = f'{CACHE}{code}.webp'
                for child in el.get('children', []): walk(child)
            for el in layout['elements']: walk(el)
            laid[path.stem] = layout['elements']
        (out / f'lay_grounds_{kind}.json').write_text(json.dumps(laid))
        (out / f'trial_grounds_{kind}.json').write_text(json.dumps({'parts': trial}))
        print(f'{kind}: {len(laid)} files, {named} realms\' grounds renamed, {len(trial)} rows of the trial')


def boxes(layout):
    """Every realm's ground with its land's code: its box as laid (its width and height in the file's units), and
    the part of the window it shows, in the file's units from the window's corner: a holder that scrolls
    (`scroll`, in units) lifts what it holds by that much, and one that clips (`clip`) shows it inside its own box alone."""
    found = []

    def walk(el, ox, oy, clip):
        b = el.get('box', [0, 0, 0, 0])
        x, y = ox + b[0], oy + b[1]
        m = REALM.match(el.get('name', ''))
        if m and 'picture' in el:
            seen = (max(x, clip[0]), max(y, clip[1]), min(x + b[2], clip[2]), min(y + b[3], clip[3]))
            found.append((m.group(1), (b[2], b[3]), seen if seen[2] > seen[0] and seen[3] > seen[1] else None))
        inner = (max(x, clip[0]), max(y, clip[1]), min(x + b[2], clip[2]), min(y + b[3], clip[3])) if el.get('clip') else clip
        for child in el.get('children', []): walk(child, x, y - el.get('scroll', 0), inner)
    for el in layout['elements']: walk(el, 0, 0, (float('-inf'), float('-inf'), float('inf'), float('inf')))
    return found


def main(moment, head, short):
    stills = {k: Image.open(STILLS[k] / SCREEN / f'{moment}_{WINDOW}.png').convert('RGB') for k in KINDS}
    if len({s.size for s in stills.values()}) != 1: raise SystemExit('the stills are of more than one size')
    w, h = stills['card'].size
    layout = json.loads((LAYOUTS / SCREEN / f'{moment}_{FAMILY}.json').read_text())
    scale = RULES['shapes'][layout['shape']]['px_per_pt']
    owed = set(files('map'))
    name_of = {l['code']: l['name'] for l in json.loads((ROOT / 'src/data/levels.json').read_text())['lands']}
    every = np.zeros((h, w), dtype=bool)
    same = []
    sized = {}
    for code, (bw, bh), seen in boxes(layout):
        if seen is None: continue
        x0, y0, x1, y1 = (max(0, int(np.floor(seen[0] * scale))), max(0, int(np.floor(seen[1] * scale))), min(w, int(np.ceil(seen[2] * scale))), min(h, int(np.ceil(seen[3] * scale))))
        if x1 <= x0 or y1 <= y0: continue
        sized[code] = (bw * scale, bh * scale)
        if code in owed: every[y0:y1, x0:x1] = True
    said = []
    for a, b in (('card', 'map'), ('map', 'whole'), ('card', 'whole')):
        d = np.abs(np.asarray(stills[a]).astype(np.int16) - np.asarray(stills[b]).astype(np.int16)).max(axis=2) > 0
        if not (d & every).any(): raise SystemExit(f'{a} and {b}: the two stills are EQUAL inside the lands\' boxes: no sheet')
        # THE SAME SCENE: the same paintings stand in the same places, so two stills reduced `COARSE` times differ little.
        # (A still taken at another scroll of the map differs there by tens of levels: the first sheet of this script was so, and was thrown away.)
        small = [np.asarray(stills[k].resize((w // COARSE, h // COARSE), Image.BOX)).astype(np.int16) for k in (a, b)]
        apart = float(np.abs(small[0] - small[1]).mean())
        if apart > SAME: raise SystemExit(f'{a} and {b}: reduced {COARSE} times the two stills differ by {apart:.2f} levels in the mean, over {SAME}: NOT THE SAME SCENE (another scroll of the map?): no sheet')
        same.append(f'{a} against {b} {apart:.2f}')
        said.append(f'{a} against {b}: {int((d & every).sum()):,} of {int(every.sum()):,} px differ inside the boxes of the lands the kit holds, {int((d & ~every).sum()):,} outside them')
    said.append(f'the same scene in all three: reduced {COARSE} times the stills differ in the mean by ' + ', '.join(same) + f' levels of 255 (the script refuses over {SAME})')
    for line in said: print(line)

    # How large each column's picture is drawn in this file: the largest share over the file's realms of the lands the kit holds (the picture covers its box).
    def share(size): return max(max(sized[c][0] / size[0], sized[c][1] / size[1]) for c in owed if c in sized)
    a_card = next(iter(CARDS.values()))
    a_map, a_whole = next(iter(RECORD['map']['lands'].values())), next(iter(RECORD['whole']['lands'].values()))
    cols = [('card', f'THE CARD\'S COPY, IN THE PACK TODAY (picture.<code>): {a_card["size"][0]} x {a_card["size"][1]}; 0 B more', f'drawn here at up to {share(a_card["size"]):.2f} times its own size'),
            ('map', f'THE MAP\'S COPY (grounds/map.<code>.webp), NO ROW: {a_map["size"][0]} x {a_map["size"][1]}; seven are {RECORD["map"]["loaded_bytes"]:,} B loaded, {RECORD["map"]["bytes"]:,} B of files', f'drawn here at up to {share(a_map["size"]):.2f} times its own size'),
            ('whole', f'THE WHOLE (grounds/ground.<code>.webp), NO ROW: {a_whole["size"][0]} x {a_whole["size"][1]}; seven are {RECORD["whole"]["loaded_bytes"]:,} B loaded, {RECORD["whole"]["bytes"]:,} B of files', f'drawn here at up to {share(a_whole["size"]):.2f} times its own size')]
    f_title, f_text, f_small = font(34), font(22), font(20)
    width = 3 * w + 2 * GAP + 2 * PAD
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def wrapped(words, f, room=width - 2 * PAD):
        lines, line = [], ''
        for word in words.split(' '):
            t = (line + ' ' + word).strip()
            if probe.textlength(t, font=f) <= room or not line: line = t
            else: lines.append(line); line = word
        return lines + [line]
    shown = sorted(c for c in sized if c in owed)
    lines = [(l, f_title, INK) for l in wrapped(f'THE WORLD MAP ON THE UPRIGHT PHONE, 1179 x 2556, AT TRUE SIZE (the moment "{moment}"): THE LANDS\' PAINTINGS LAID THREE WAYS. NOT APPROVED: working pictures, none finished before the look sample is approved.', f_title)]
    lines += [(l, f_text, SOFT) for l in wrapped(f'Drawn by the game\'s composer and painter from the source of {head}. THE TOOL\'S TRIAL, NOT A MOMENT OF THE GAME: no code of the page lays a realm\'s ground yet (the laying is the app builder\'s, O2803), so each realm\'s ground of the carried file is given the name of a place the page lays whole, and for the second and third column a row read for the trial alone; the page lays each picture to cover its box by its own code. Land 1 (LA1, {name_of["LA1"]}) is the menus\' own picture, 1672 x 941, in all three. The lands of the kit this moment shows: {", ".join(shown)}; their boxes as laid {", ".join(sorted({f"{sized[c][0]:g} x {sized[c][1]:g} px" for c in shown}))}.', f_text)]
    lines += [(l, f_text, SOFT) for l in wrapped('MEASURED by the script before it wrote: ' + '; '.join(said) + '.', f_text)]
    lines += [(l, f_text, SOFT) for l in wrapped('NEITHER the map\'s copy NOR the whole is in the pack: marked menus, the seven copies of the second column lift the ledger of picture memory to 309.6 MB of its 300 (MEASURED), and the wholes wait on a word that loads one land\'s picture alone.', f_text)]
    foot = wrapped(STATUS, f_small)
    heads = [[wrapped(t, f_small, w), wrapped(u, f_small, w)] for _, t, u in cols]
    head_h = max(sum(len(x) for x in hh) for hh in heads) * 26 + 10
    height = PAD + sum(48 if f is f_title else 30 for _, f, _ in lines) + 16 + head_h + h + 20 + len(foot) * 28 + PAD
    sheet = Image.new('RGB', (width, height), GROUND)
    dr = ImageDraw.Draw(sheet)
    y = PAD
    for l, f, ink in lines:
        dr.text((PAD, y), l, font=f, fill=ink); y += 48 if f is f_title else 30
    y += 16
    for i, (kind, _, _) in enumerate(cols):
        x = PAD + i * (w + GAP)
        yy = y
        for l in heads[i][0]: dr.text((x, yy), l, font=f_small, fill=INK); yy += 26
        for l in heads[i][1]: dr.text((x, yy), l, font=f_small, fill=SOFT); yy += 26
        sheet.paste(stills[kind], (x, y + head_h)); dr.rectangle([x - 1, y + head_h - 1, x + w, y + head_h + h], outline=RULE)
    y += head_h + h + 20
    for i, l in enumerate(foot): dr.text((PAD, y + i * 28), l, font=f_small, fill=SOFT)
    out = HERE / 'proof' / f'Dusk Knight - the World Map on the upright phone at true size, the lands paintings as the card copy, the map copy and the whole, {moment}, not approved, {short} - {width}x{height}.webp'
    sheet.save(out, 'WEBP', quality=90, method=6)
    print(f'{out.relative_to(ROOT)}: {out.stat().st_size:,} B')


if __name__ == '__main__':
    if len(sys.argv) == 3 and sys.argv[1] == '--lay': lay(sys.argv[2])
    elif len(sys.argv) == 4: main(sys.argv[1], sys.argv[2], sys.argv[3])
    else: raise SystemExit(__doc__)
