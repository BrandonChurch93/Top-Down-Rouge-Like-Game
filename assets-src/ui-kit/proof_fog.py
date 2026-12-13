#!/usr/bin/env python3
"""THE WORLD MAP WITH THE KIT'S WORKING PICTURES LAID: AS IT STANDS; WITH THE LANDS' PAINTINGS AND THE LORD FLAGS UNDER
THE FOG DRAWN BY CODE; AND THE SAME UNDER THE FOG LAYER OF ONE TAKE (KIT 143, the keeper's row O1425).

NO CODE OF THE PAGE LAYS A REALM'S GROUND, A LORD'S FLAG OR A FOG LAYER (the laying is the screens'), so the second and
the third still of a window are the tool's trial, NOT a moment of the game: the game's own composer and painter,
served from the source, draw the carried file changed FOR THE TRIAL ALONE (tests/world/kit/stills.mjs `--lay`,
`--trial`; no file of src/ is touched):
  the grounds   as assets-src/ui-kit/proof_grounds.py lays them (KIT 140): each realm's ground under the name of a place
                the page lays whole (`TILE`), the World Map's copy `grounds/map.<code>.webp` of every land the menus'
                pack does not hold;
  the flags     as assets-src/ui-kit/proof_flags.py lays them (KIT 142): `flags/flag.lord.<code>.png` whole on its pole;
  the fog       in the third still alone: each box `fog layer (white on black) over <land>` of the carried file is
                answered as a picture of exactly its own size in px, cut by this script from `fog/fog.layer.png`.
THE RULE OF THE TRIAL'S FOG, MINE and the sheet's alone (no rule of the game): the layer lies over the whole map from
the map's own corner and repeats across and down (it is made to), A PX OF THE LAYER A PX OF THE WINDOW (nothing
enlarged); a land's fog is the part of that plane its box covers, so two lands side by side share one fog. The soft
edges and the lifting fog of the carried files stay as they are, drawn by code.

  python3 assets-src/ui-kit/proof_fog.py --lay out/work <moment>
  for k in today base layer; do for w in wide phoneUpright; do node tests/world/kit/stills.mjs --source --windows $w \
      $([ $k = today ] || echo "--lay out/work/lay_fog_$k.json --trial out/work/trial_fog_$k.json") --out out/work/stills/fog-$k world_map/<moment>; done; done
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_fog.py <moment> "<the head, in words>" "<the head, short, for the file's name>"

IT PROVES BEFORE IT WRITES, for each window of the sheet: (1) the second and the third still differ, in how many px
inside the fog's boxes (as far as the window shows them), and in NONE outside them, where the window shows px too (so
the two are one scene: a still of another scroll of the map would differ outside); (2) the first and the second differ,
and show the same scene: of the px inside the plates of the lands' names (which lie on the map and move with it) at
least `PLATES` are equal in both. The boxes are read from the carried file by name (not typed); the px of a unit is
the rules' own word for the file's shape. Every px of a still is the window's own. Reads no clock and no random
number. Needs Pillow and numpy.
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from proof_escape_well import GROUND, INK, PAD, ROOT, RULE, SOFT, STATUS, font  # noqa: E402
import proof_flags  # noqa: E402
import proof_grounds  # noqa: E402

HERE = Path(__file__).resolve().parent
LAYOUTS = ROOT / 'src/ui/layouts'
SCREEN = 'world_map'
# The windows of the sheet: the still's word (config/showcase.json), the family of the carried file, the name on the sheet.
WINDOWS = [('wide', 'computer', 'THE COMPUTER'), ('phoneUpright', 'upright_phone', 'THE UPRIGHT PHONE')]
KINDS = ['today', 'base', 'layer']
STILLS = {k: ROOT / f'out/work/stills/fog-{k}' for k in KINDS}
# The names the carried files give a land's fog, a realm's ground and the plate of a land's name; the head of a place the page lays whole.
FOG = 'fog layer (white on black) over '
REALM = proof_grounds.REALM
PLATE = [re.compile(r'^plaque plate \S+$'), re.compile(r'^plaque \S+$')]   # the plate of a land's name: the first of these names a file holds (the phones' files hold the first, the computer's the second)
TILE = 'tile '
CACHE = 'art/cache/'
RULES = json.loads((ROOT / 'src/data/ui/rules.json').read_text())
RECORD = json.loads((HERE / 'fog/fog.json').read_text())
CUTS = 'fog-trial'  # the folder of the trial's cuts of the layer, under the folder `--lay` names (never committed)
GAP = 24            # px between two stills of the sheet (MINE, the sheet's alone)
PLATES = 0.5        # the share of the px inside the lands' name plates that must be equal in two stills of one scene (MINE, the proof's alone)
LIMIT = 3_000_000   # the bytes a proof may weigh (the lead's rule); the sheet is saved at the first of `QUALITIES` that fits
QUALITIES = [90, 85, 80, 75, 70]


def lay(out, moment):
    """The files `stills.mjs --lay` and `--trial` read, for the second still (`base`) and the third (`layer`), of the moment's files of the sheet's families."""
    out = Path(out)
    (out / CUTS).mkdir(parents=True, exist_ok=True)
    layer = np.asarray(Image.open(HERE / 'fog' / RECORD['layer']).convert('RGBA'))
    lh, lw = layer.shape[:2]
    maps = proof_grounds.files('map')
    for kind in KINDS[1:]:
        laid, trial, count = {}, {}, {'grounds': 0, 'flags': 0, 'fog': 0}
        for _, family, _ in WINDOWS:
            path = LAYOUTS / SCREEN / f'{moment}_{family}.json'
            layout = json.loads(path.read_text())
            scale = RULES['shapes'][layout['shape']]['px_per_pt']

            def walk(el):
                children = el.get('children', [])
                # The grounds (proof_grounds.py `lay`).
                m = REALM.match(el.get('name', ''))
                if m and isinstance(el.get('picture'), str) and el['picture'].startswith(CACHE):
                    code = m.group(1)
                    el['name'] = TILE + el['name']
                    count['grounds'] += 1
                    if code in maps:
                        name, row = maps[code]
                        stem = name[:-len('.webp')]
                        el['picture'] = f'{CACHE}{stem}.webp'
                        trial[f'picture.{stem}'] = {'file': f'trial/{name}', 'size': row['size'], 'frame': {'x': 0, 'y': 0, 'w': row['size'][0], 'h': row['size'][1]}, 'kind': 'piece', 'status': 'not approved', 'from': f'assets-src/ui-kit/grounds/{name}'}
                    else:
                        el['picture'] = f'{CACHE}{code}.webp'
                # The flags (proof_flags.py `lay`).
                flags = {proof_flags.FLAG.match(c.get('name', '')).group(1): c for c in children if proof_flags.FLAG.match(c.get('name', ''))}
                for at, child in enumerate(children):
                    p = proof_flags.POLE.match(child.get('name', ''))
                    if p and p.group(1) in flags and f'{proof_flags.HEAD}{p.group(1)}.png' in proof_flags.RECORD['pieces']:
                        code, flag = p.group(1), flags[p.group(1)]
                        row = proof_flags.RECORD['pieces'][f'{proof_flags.HEAD}{code}.png']
                        children[at] = {'name': f'{TILE}lord flag {code} on its pole (the tool\'s trial)', 'box': proof_flags.piece_box(code, child['box'], flag['box']),
                                        'picture': f'{CACHE}{proof_flags.HEAD}{code}.webp', 'fit': 'contain'}
                        flag['children'] = [c for c in flag.get('children', []) if 'crop' not in c]
                        trial[f'picture.{proof_flags.HEAD}{code}'] = {'file': f'trial/{proof_flags.HEAD}{code}.png', 'size': row['size'], 'frame': {'x': 0, 'y': 0, 'w': row['size'][0], 'h': row['size'][1]},
                                                                      'kind': 'piece', 'status': 'not approved', 'from': f'assets-src/ui-kit/flags/{proof_flags.HEAD}{code}.png'}
                        count['flags'] += 1
                # The fog (the head: the rule of the trial's fog), in the third still alone.
                for at, child in enumerate(children):
                    if kind == 'layer' and child.get('name', '').startswith(FOG):
                        code = child['name'][len(FOG):]
                        x, y, w, h = (int(round(v * scale)) for v in child['box'])
                        cut = layer[np.ix_(np.arange(y, y + h) % lh, np.arange(x, x + w) % lw)]
                        stem = f'fog.{code}.{path.stem}'
                        Image.fromarray(cut, 'RGBA').save(out / CUTS / f'{stem}.png')
                        children[at] = {'name': f'{TILE}fog over {code} (the tool\'s trial)', 'box': child['box'], 'picture': f'{CACHE}{stem}.webp', 'fit': 'cover', **({'bleed': child['bleed']} if 'bleed' in child else {})}
                        trial[f'picture.{stem}'] = {'file': f'trial/{stem}.png', 'size': [w, h], 'frame': {'x': 0, 'y': 0, 'w': w, 'h': h}, 'kind': 'piece', 'status': 'not approved',
                                                    'from': str((out / CUTS / f'{stem}.png').resolve().relative_to(ROOT))}
                        count['fog'] += 1
                for child in children: walk(child)
            for el in layout['elements']: walk(el)
            laid[path.stem] = layout['elements']
        (out / f'lay_fog_{kind}.json').write_text(json.dumps(laid))
        (out / f'trial_fog_{kind}.json').write_text(json.dumps({'parts': trial}))
        print(f'{kind}: {len(laid)} files, {count["grounds"]} grounds renamed, {count["flags"]} flags changed, {count["fog"]} boxes of fog answered, {len(trial)} rows of the trial')


def shown(layout, wanted):
    """The parts of the window, in the file's units from its corner, that show an element `wanted` says yes to. A
    holder that scrolls (`scroll`) lifts what it holds; one that clips (`clip`) shows it inside its own box alone."""
    found = []

    def walk(el, ox, oy, clip):
        b = el.get('box', [0, 0, 0, 0])
        x, y = ox + b[0], oy + b[1]
        if wanted(el.get('name', '')):
            seen = (max(x, clip[0]), max(y, clip[1]), min(x + b[2], clip[2]), min(y + b[3], clip[3]))
            if seen[2] > seen[0] and seen[3] > seen[1]: found.append(seen)
        inner = (max(x, clip[0]), max(y, clip[1]), min(x + b[2], clip[2]), min(y + b[3], clip[3])) if el.get('clip') else clip
        for child in el.get('children', []): walk(child, x, y - el.get('scroll', 0), inner)
    for el in layout['elements']: walk(el, 0, 0, (float('-inf'), float('-inf'), float('inf'), float('inf')))
    return found


def proved(moment, window, family):
    """The three stills of a window and what the proof says of them."""
    stills = {k: Image.open(STILLS[k] / SCREEN / f'{moment}_{window}.png').convert('RGB') for k in KINDS}
    if len({s.size for s in stills.values()}) != 1: raise SystemExit(f'{window}: the stills are of more than one size')
    w, h = stills['today'].size
    layout = json.loads((LAYOUTS / SCREEN / f'{moment}_{family}.json').read_text())
    scale = RULES['shapes'][layout['shape']]['px_per_pt']

    def mask(wanted):
        m = np.zeros((h, w), dtype=bool)
        for seen in shown(layout, wanted):
            x0, y0, x1, y1 = (max(0, int(np.floor(seen[0] * scale))), max(0, int(np.floor(seen[1] * scale))), min(w, int(np.ceil(seen[2] * scale))), min(h, int(np.ceil(seen[3] * scale))))
            if x1 > x0 and y1 > y0: m[y0:y1, x0:x1] = True
        return m
    px = {k: np.asarray(stills[k]).astype(np.int16) for k in KINDS}
    fog = mask(lambda name: name.startswith(FOG))
    plates = next((m for m in (mask(lambda name, r=r: bool(r.match(name))) for r in PLATE) if m.any()), np.zeros((h, w), dtype=bool))
    d = np.abs(px['base'] - px['layer']).max(axis=2) > 0
    if not (d & fog).any(): raise SystemExit(f'{window}: the second and the third still are EQUAL inside the fog\'s boxes: no sheet')
    if not (~fog).any(): raise SystemExit(f'{window}: the window shows nothing outside the fog\'s boxes: one scene is not proved: no sheet')
    if (d & ~fog).any(): raise SystemExit(f'{window}: the second and the third still differ in {int((d & ~fog).sum()):,} px OUTSIDE the fog\'s boxes: not one scene, or the trial touched more than the fog: no sheet')
    e = np.abs(px['today'] - px['base']).max(axis=2) > 0
    if not e.any(): raise SystemExit(f'{window}: the first and the second still are EQUAL: no sheet')
    if not plates.any(): raise SystemExit(f'{window}: the window shows no plate of a land\'s name: one scene is not proved: no sheet')
    equal = float((~e & plates).sum() / plates.sum())
    if equal < PLATES: raise SystemExit(f'{window}: of the px inside the lands\' name plates {equal:.2f} are equal in the first and the second still, under {PLATES}: NOT THE SAME SCENE: no sheet')
    said = (f'{w} x {h}: the fog by code against the fog layer: {int((d & fog).sum()):,} of {int(fog.sum()):,} px differ inside the fog\'s boxes, 0 of {int((~fog).sum()):,} outside them; '
            f'as it stands against the paintings and flags laid: {int(e.sum()):,} px differ, and {equal:.2f} of the {int(plates.sum()):,} px inside the lands\' name plates are equal (the script refuses under {PLATES})')
    return stills, said


def main(moment, head, short):
    got = [(name, *proved(moment, window, family)) for window, family, name in WINDOWS]
    for name, _, said in got: print(f'{name}, {said}')
    (wide_name, wide, _), (tall_name, tall, _) = got
    ww, wh = wide['today'].size
    tw, th = tall['today'].size
    f_title, f_text, f_small = font(34), font(22), font(20)
    width = max(ww + GAP + tw, 2 * tw + GAP) + 2 * PAD
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def wrapped(words, f, room=width - 2 * PAD):
        lines, line = [], ''
        for word in words.split(' '):
            t = (line + ' ' + word).strip()
            if probe.textlength(t, font=f) <= room or not line: line = t
            else: lines.append(line); line = word
        return lines + [line]
    c = RECORD['carried']
    lines = [(l, f_title, INK) for l in wrapped(f'THE WORLD MAP (the moment "{moment}") AT TRUE SIZE: AS IT STANDS; WITH THE LANDS\' PAINTINGS AND THE LORD FLAGS LAID UNDER THE FOG DRAWN BY CODE; AND THE SAME UNDER THE FOG LAYER OF ONE TAKE. NOT APPROVED: working pictures, Brandon has seen none in its place; nothing is finished before the look sample is approved.', f_title)]
    lines += [(l, f_text, SOFT) for l in wrapped(f'Drawn by the game\'s composer and painter from the source of {head}. THE SECOND AND THE THIRD STILL ARE THE TOOL\'S TRIAL, NOT A MOMENT OF THE GAME: no code of the page lays a realm\'s ground, a lord\'s flag or a fog layer (the laying is the screens\'), so the carried file is changed for the still alone. The paintings: assets-src/ui-kit/grounds/map.<code>.webp (KIT 140; land 1 is the menus\' own). The flags: assets-src/ui-kit/flags/flag.lord.<code>.png (KIT 142). THE FOG LAYER: assets-src/ui-kit/fog/{RECORD["layer"]}, {RECORD["size"][0]} x {RECORD["size"][1]}, made by code from ONE take of gpt_image_2_6_flare (original/takes/fog_layer_t1.png, white on black) to repeat across and down; its colour runs between the two greys the carried files name for the fog ({c["flat"][0]},{c["flat"][1]},{c["flat"][2]} and {c["patches"][0]},{c["patches"][1]},{c["patches"][2]}) and its mean cover is theirs ({c["cover"]}). The trial lays it over the whole map from the map\'s corner, a px of the layer a px of the window; the soft edges stay as they are, by code. No row of the kit, nothing in the pack.', f_text)]
    lines += [(l, f_text, SOFT) for l in wrapped('MEASURED by the script before it wrote: ' + '; '.join(f'{name}, {said}' for name, _, said in got) + '.', f_text)]
    foot = wrapped(STATUS, f_small)
    names = {'today': 'AS IT STANDS', 'base': 'THE PAINTINGS AND THE FLAGS LAID, THE FOG BY CODE (the tool\'s trial)', 'layer': 'THE PAINTINGS AND THE FLAGS LAID, THE FOG LAYER (the tool\'s trial)'}
    upper = max(len(KINDS) * (30 + wh + 20), 30 + th + 20)
    height = PAD + sum(48 if f is f_title else 30 for _, f, _ in lines) + 16 + upper + 30 + th + 20 + len(foot) * 28 + PAD
    sheet = Image.new('RGB', (width, height), GROUND)
    dr = ImageDraw.Draw(sheet)
    y = PAD
    for l, f, ink in lines:
        dr.text((PAD, y), l, font=f, fill=ink); y += 48 if f is f_title else 30
    y += 16
    # The upper block: the computer's three stills one under another, and beside them the upright phone as it stands.
    yy = y
    for kind in KINDS:
        dr.text((PAD, yy), f'{wide_name}, {ww} x {wh}: {names[kind]}', font=f_small, fill=INK); yy += 30
        sheet.paste(wide[kind], (PAD, yy)); dr.rectangle([PAD - 1, yy - 1, PAD + ww, yy + wh], outline=RULE); yy += wh + 20
    x = PAD + ww + GAP
    dr.text((x, y), f'{tall_name}, {tw} x {th}: {names["today"]}', font=f_small, fill=INK)
    sheet.paste(tall['today'], (x, y + 30)); dr.rectangle([x - 1, y + 29, x + tw, y + 30 + th], outline=RULE)
    y += upper
    # The lower block: the upright phone's second and third still side by side.
    for i, kind in enumerate(KINDS[1:]):
        x = PAD + i * (tw + GAP)
        for j, l in enumerate(wrapped(f'{tall_name}, {tw} x {th}: {names[kind]}', f_small, tw)[:1]): dr.text((x, y), l, font=f_small, fill=INK)
        sheet.paste(tall[kind], (x, y + 30)); dr.rectangle([x - 1, y + 29, x + tw, y + 30 + th], outline=RULE)
    y += 30 + th + 20
    for i, l in enumerate(foot): dr.text((PAD, y + i * 28), l, font=f_small, fill=SOFT)
    out = HERE / 'proof' / f'Dusk Knight - the World Map as it stands, with the paintings and flags under the fog by code, and under the fog layer of one take, computer and upright phone at true size, {moment}, not approved, {short} - {width}x{height}.webp'
    for quality in QUALITIES:
        sheet.save(out, 'WEBP', quality=quality, method=6)
        if out.stat().st_size < LIMIT: break
    else:
        out.unlink()
        raise SystemExit(f'the sheet weighs {LIMIT:,} B or more at every quality of {QUALITIES}: no sheet')
    print(f'{out.relative_to(ROOT)}: {out.stat().st_size:,} B at quality {quality}')


if __name__ == '__main__':
    if len(sys.argv) == 4 and sys.argv[1] == '--lay': lay(sys.argv[2], sys.argv[3])
    elif len(sys.argv) == 4: main(sys.argv[1], sys.argv[2], sys.argv[3])
    else: raise SystemExit(__doc__)
