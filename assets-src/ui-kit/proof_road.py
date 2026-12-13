#!/usr/bin/env python3
"""THE WORLD MAP WITH THE KIT'S WORKING PICTURES LAID: AS IT STANDS; WITH THE LANDS' PAINTINGS AND THE LORD FLAGS UNDER
THE ROAD DRAWN BY CODE; AND THE SAME WITH THE ROAD STRIP OF ONE TAKE LAID ALONG THE ROAD'S LINE (KIT 146, the keeper's
row O1425).

NO CODE OF THE PAGE LAYS A REALM'S GROUND, A LORD'S FLAG OR A ROAD STRIP (the laying is the screens'), so the second and
the third still of a window are the tool's trial, NOT a moment of the game: the game's own composer and painter,
served from the source, draw the carried file changed FOR THE TRIAL ALONE (tests/world/kit/stills.mjs `--lay`,
`--trial`; no file of src/ is touched):
  the grounds   as assets-src/ui-kit/proof_grounds.py lays them (KIT 140);
  the flags     as assets-src/ui-kit/proof_flags.py lays them (KIT 142);
  the road      in the third still alone: the carried file's lines `road piece <n> (STAND-IN by code)` are answered as
                ONE picture, made by this script of `road/road.strip.png` and laid where the lines lie.
THE RULE OF THE TRIAL'S ROAD, MINE and the sheet's alone (no rule of the game): the strip is made smaller ONCE (Lanczos,
end to end with itself so that it still repeats) until it is as high as the code's line is wide in px of the window;
it then runs along the middle of the code's line from the line's first point to its last, repeating, a px of the
strip a px of the window: a px of the picture takes the strip's px at how far along the line its nearest point of the
line lies and how far to which side of it (between four px of the strip, weighed by their alpha). So the trial's road
is exactly as wide as the code's and lies inside it; it ends square where the code's line ends round.

  python3 assets-src/ui-kit/proof_road.py --lay out/work <moment>
  for k in today base road; do node tests/world/kit/stills.mjs --source --windows wide,phoneUpright \\
      $([ $k = today ] || echo "--lay out/work/lay_road_$k.json --trial out/work/trial_road_$k.json") --out out/work/stills/road-$k world_map/<moment>; done
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_road.py <moment> "<the head, in words>" "<the head, short, for the file's name>"

IT PROVES BEFORE IT WRITES, for each window of the sheet: (1) the second and the third still differ, in how many px
inside the code's line (every px no farther from the line than half its width and `MARGIN` px more, for the soft rim
the browser gives a line; as far as the window shows it), and in NONE outside it, where the window shows px too (so
the two are one scene, and the trial touched nothing but the road); (2) the first and the second differ, and show the
same scene: of the px inside the plates of the lands' names at least `PLATES` are equal in both. The line is read from
the carried file by name (not typed); the px of a unit is the rules' own word for the file's shape. Every px of a
still is the window's own; the two cuts above the stills are those px enlarged `LARGER` times with no smoothing, and
say so. Reads no clock and no random number. Needs Pillow and numpy.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from proof_escape_well import GROUND, INK, PAD, ROOT, RULE, SOFT, STATUS, font  # noqa: E402
import proof_flags  # noqa: E402
import proof_grounds  # noqa: E402
from proof_fog import CACHE, PLATE, PLATES, REALM, TILE, shown  # noqa: E402

HERE = Path(__file__).resolve().parent
LAYOUTS = ROOT / 'src/ui/layouts'
SCREEN = 'world_map'
# The windows of the sheet: the still's word (config/showcase.json), the family of the carried file, the name on the sheet.
WINDOWS = [('wide', 'computer', 'THE COMPUTER'), ('phoneUpright', 'upright_phone', 'THE UPRIGHT PHONE')]
KINDS = ['today', 'base', 'road']
STILLS = {k: ROOT / f'out/work/stills/road-{k}' for k in KINDS}
# The name the carried files give a line of the road (READ on the files).
PIECE = 'road piece '
RULES = json.loads((ROOT / 'src/data/ui/rules.json').read_text())
RECORD = json.loads((HERE / 'road/road.json').read_text())
CUTS = 'road-trial'  # the folder of the trial's pictures of the road, under the folder `--lay` names (never committed)
GAP = 24            # px between two stills of the sheet (MINE, the sheet's alone)
MARGIN = 1          # px beyond the code's line that the browser's soft rim of a line may reach (MINE, the proof's alone)
LARGER = 3          # how many times a cut of a still is enlarged, with no smoothing (MINE, the sheet's alone)
CUT = (480, 300)    # the px of a still a cut shows, around the middle of the road's length (MINE, the sheet's alone)
LIMIT = 3_000_000   # the bytes a proof may weigh (the lead's rule); the sheet is saved at the first of `QUALITIES` that fits
QUALITIES = [90, 85, 80, 75, 70, 65, 60]


def line_of(layout):
    """The road of a carried file: the points of its line in the file's units (from the corner of what holds the
    lines), the line's width, where that corner lies in the window (the holder's `scroll` taken off), the part of
    the window the holder shows, and the index of the first line among the holder's children."""
    found = []

    def walk(el, ox, oy, clip):
        b = el.get('box', [0, 0, 0, 0])
        x, y = ox + b[0], oy + b[1]
        inner = (max(x, clip[0]), max(y, clip[1]), min(x + b[2], clip[2]), min(y + b[3], clip[3])) if el.get('clip') else clip
        children = el.get('children', [])
        at = [i for i, c in enumerate(children) if c.get('name', '').startswith(PIECE)]
        if at:
            if at != list(range(at[0], at[-1] + 1)): raise SystemExit('the lines of the road do not lie one after another in their holder')
            lines = [children[i] for i in at]
            if any(a['points'][2:] != b_['points'][:2] for a, b_ in zip(lines, lines[1:])): raise SystemExit('the lines of the road are not end to end')
            if len({l['stroke_w'] for l in lines}) != 1: raise SystemExit('the lines of the road are of more than one width')
            points = [lines[0]['points'][:2]] + [l['points'][2:] for l in lines]
            found.append((np.array(points, dtype=np.float64), lines[0]['stroke_w'], (x, y - el.get('scroll', 0)), inner, at[0]))
        for child in children: walk(child, x, y - el.get('scroll', 0), inner)
    for el in layout['elements']: walk(el, 0, 0, (float('-inf'), float('-inf'), float('inf'), float('inf')))
    if len(found) != 1: raise SystemExit(f'the file holds {len(found)} roads, not one')
    return found[0]


def nearest(points, x0, y0, wide, high):
    """Of every px of a field (its middle), by its nearest point of the line: how far it lies from the line, to which
    side (+1 or -1), how far along the line that point lies, and whether the px lies past one of the line's two ends."""
    far = np.full((high, wide), np.inf)
    side = np.zeros((high, wide))
    along = np.zeros((high, wide))
    past = np.zeros((high, wide), dtype=bool)
    ys, xs = np.mgrid[0:high, 0:wide]
    px, py = xs + x0 + 0.5, ys + y0 + 0.5
    lengths = np.hypot(*(points[1:] - points[:-1]).T)
    before = np.concatenate([[0], np.cumsum(lengths)])
    for i, (a, b) in enumerate(zip(points[:-1], points[1:])):
        d = b - a
        raw = ((px - a[0]) * d[0] + (py - a[1]) * d[1]) / (lengths[i] ** 2)
        t = np.clip(raw, 0, 1)
        dist = np.hypot(px - (a[0] + t * d[0]), py - (a[1] + t * d[1]))
        nearer = dist < far
        far = np.where(nearer, dist, far)
        side = np.where(nearer, np.sign(d[0] * (py - a[1]) - d[1] * (px - a[0])), side)
        along = np.where(nearer, before[i] + t * lengths[i], along)
        past = np.where(nearer, ((raw < 0) & (i == 0)) | ((raw > 1) & (i == len(lengths) - 1)), past)
    return far, side, along, past


def road_picture(points, across):
    """The trial's picture of the road for a line in px (the head: the rule of the trial's road), and its corner."""
    strip = Image.open(HERE / 'road' / RECORD['strip']).convert('RGBA')
    sw, sh = strip.size
    length = int(round(sw * across / sh))
    three = Image.new('RGBA', (3 * sw, sh))
    for i in range(3): three.paste(strip, (i * sw, 0))
    small = np.asarray(three.resize((3 * length, across), Image.LANCZOS).crop((length, 0, 2 * length, across))).astype(np.float64)
    small[..., :3] *= small[..., 3:4] / 255
    x0, y0 = int(np.floor(points[:, 0].min() - across / 2)), int(np.floor(points[:, 1].min() - across / 2))
    x1, y1 = int(np.ceil(points[:, 0].max() + across / 2)), int(np.ceil(points[:, 1].max() + across / 2))
    far, side, along, past = nearest(points, x0, y0, x1 - x0, y1 - y0)
    on = (far <= across / 2) & ~past
    u, v = along - 0.5, across / 2 + side * far - 0.5
    u0, v0 = np.floor(u).astype(int), np.floor(v).astype(int)
    fu, fv = (u - u0)[..., None], (v - v0)[..., None]

    def at(uu, vv):
        inside = ((vv >= 0) & (vv < across))[..., None]
        return small[np.clip(vv, 0, across - 1), uu % length] * inside
    px = (at(u0, v0) * (1 - fu) + at(u0 + 1, v0) * fu) * (1 - fv) + (at(u0, v0 + 1) * (1 - fu) + at(u0 + 1, v0 + 1) * fu) * fv
    alpha = px[..., 3:4]
    px[..., :3] = np.where(alpha > 0, px[..., :3] * 255 / np.maximum(alpha, 1e-9), 0)
    px *= on[..., None]
    return Image.fromarray(np.clip(np.rint(px), 0, 255).astype(np.uint8), 'RGBA'), (x0, y0)


def lay(out, moment):
    """The files `stills.mjs --lay` and `--trial` read, for the second still (`base`) and the third (`road`), of the moment's files of the sheet's families."""
    out = Path(out)
    (out / CUTS).mkdir(parents=True, exist_ok=True)
    maps = proof_grounds.files('map')
    for kind in KINDS[1:]:
        laid, trial, count = {}, {}, {'grounds': 0, 'flags': 0, 'lines': 0}
        for _, family, _ in WINDOWS:
            path = LAYOUTS / SCREEN / f'{moment}_{family}.json'
            layout = json.loads(path.read_text())
            scale = RULES['shapes'][layout['shape']]['px_per_pt']
            points, width, _, _, _ = line_of(layout)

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
                # The road (the head: the rule of the trial's road), in the third still alone.
                lines = [i for i, c in enumerate(children) if c.get('name', '').startswith(PIECE)]
                if kind == 'road' and lines:
                    picture, (x0, y0) = road_picture(points * scale, int(round(width * scale)))
                    stem = f'road.{path.stem}'
                    picture.save(out / CUTS / f'{stem}.png')
                    first = children[lines[0]]
                    tile = {'name': f'{TILE}road (the tool\'s trial)', 'box': [x0 / scale, y0 / scale, picture.size[0] / scale, picture.size[1] / scale], 'picture': f'{CACHE}{stem}.webp', 'fit': 'cover',
                            **({'bleed': first['bleed']} if 'bleed' in first else {})}
                    children[lines[0]:lines[-1] + 1] = [tile]
                    trial[f'picture.{stem}'] = {'file': f'trial/{stem}.png', 'size': list(picture.size), 'frame': {'x': 0, 'y': 0, 'w': picture.size[0], 'h': picture.size[1]}, 'kind': 'piece', 'status': 'not approved',
                                                'from': str((out / CUTS / f'{stem}.png').resolve().relative_to(ROOT))}
                    count['lines'] += len(lines)
                for child in children: walk(child)
            for el in layout['elements']: walk(el)
            laid[path.stem] = layout['elements']
        (out / f'lay_road_{kind}.json').write_text(json.dumps(laid))
        (out / f'trial_road_{kind}.json').write_text(json.dumps({'parts': trial}))
        print(f'{kind}: {len(laid)} files, {count["grounds"]} grounds renamed, {count["flags"]} flags changed, {count["lines"]} lines of the road answered as one picture a file, {len(trial)} rows of the trial')


def proved(moment, window, family):
    """The three stills of a window, the middle of the road's length in the window's px, and what the proof says of them."""
    stills = {k: Image.open(STILLS[k] / SCREEN / f'{moment}_{window}.png').convert('RGB') for k in KINDS}
    if len({s.size for s in stills.values()}) != 1: raise SystemExit(f'{window}: the stills are of more than one size')
    w, h = stills['today'].size
    layout = json.loads((LAYOUTS / SCREEN / f'{moment}_{family}.json').read_text())
    scale = RULES['shapes'][layout['shape']]['px_per_pt']
    points, width, corner, clip, _ = line_of(layout)
    in_window = (points + np.array(corner)) * scale
    far, _, along, _ = nearest(in_window, 0, 0, w, h)
    road = far <= width * scale / 2 + MARGIN
    seen = np.zeros((h, w), dtype=bool)
    x0, y0, x1, y1 = (max(0, int(np.floor(clip[0] * scale))) if np.isfinite(clip[0]) else 0, max(0, int(np.floor(clip[1] * scale))) if np.isfinite(clip[1]) else 0,
                      min(w, int(np.ceil(clip[2] * scale))) if np.isfinite(clip[2]) else w, min(h, int(np.ceil(clip[3] * scale))) if np.isfinite(clip[3]) else h)
    seen[y0:y1, x0:x1] = True
    road &= seen

    def mask(wanted):
        m = np.zeros((h, w), dtype=bool)
        for part in shown(layout, wanted):
            a0, b0, a1, b1 = (max(0, int(np.floor(part[0] * scale))), max(0, int(np.floor(part[1] * scale))), min(w, int(np.ceil(part[2] * scale))), min(h, int(np.ceil(part[3] * scale))))
            if a1 > a0 and b1 > b0: m[b0:b1, a0:a1] = True
        return m
    px = {k: np.asarray(stills[k]).astype(np.int16) for k in KINDS}
    plates = next((m for m in (mask(lambda name, r=r: bool(r.match(name))) for r in PLATE) if m.any()), np.zeros((h, w), dtype=bool))
    d = np.abs(px['base'] - px['road']).max(axis=2) > 0
    if not road.any(): raise SystemExit(f'{window}: the window shows nothing of the road: no sheet')
    if not (d & road).any(): raise SystemExit(f'{window}: the second and the third still are EQUAL inside the code\'s line: no sheet')
    if (d & ~road).any(): raise SystemExit(f'{window}: the second and the third still differ in {int((d & ~road).sum()):,} px OUTSIDE the code\'s line: not one scene, or the trial touched more than the road: no sheet')
    e = np.abs(px['today'] - px['base']).max(axis=2) > 0
    if not e.any(): raise SystemExit(f'{window}: the first and the second still are EQUAL: no sheet')
    if not plates.any(): raise SystemExit(f'{window}: the window shows no plate of a land\'s name: one scene is not proved: no sheet')
    equal = float((~e & plates).sum() / plates.sum())
    if equal < PLATES: raise SystemExit(f'{window}: of the px inside the lands\' name plates {equal:.2f} are equal in the first and the second still, under {PLATES}: NOT THE SAME SCENE: no sheet')
    said = (f'{w} x {h}: the road by code against the road strip: {int((d & road).sum()):,} of {int(road.sum()):,} px differ inside the code\'s line ({width * scale:g} px wide), 0 of {int((~road).sum()):,} outside it; '
            f'as it stands against the paintings and flags laid: {int(e.sum()):,} px differ, and {equal:.2f} of the {int(plates.sum()):,} px inside the lands\' name plates are equal (the script refuses under {PLATES})')
    # The middle of the road's length, where the window shows the road: the px of the line nearest to half its length.
    whole = float(np.hypot(*(in_window[1:] - in_window[:-1]).T).sum())
    on = road & (far <= 1)
    ys, xs = np.nonzero(on)
    best = int(np.argmin(np.abs(along[ys, xs] - whole / 2)))
    return stills, (int(xs[best]), int(ys[best])), said


def cut(still, middle):
    """A still's px around a point, enlarged with no smoothing."""
    w, h = still.size
    x0, y0 = min(max(0, middle[0] - CUT[0] // 2), w - CUT[0]), min(max(0, middle[1] - CUT[1] // 2), h - CUT[1])
    part = still.crop((x0, y0, x0 + CUT[0], y0 + CUT[1]))
    return part.resize((part.size[0] * LARGER, part.size[1] * LARGER), Image.NEAREST)


def main(moment, head, short):
    got = [(name, *proved(moment, window, family)) for window, family, name in WINDOWS]
    for name, _, _, said in got: print(f'{name}, {said}')
    (wide_name, wide, wide_middle, _), (tall_name, tall, _, _) = got
    ww, wh = wide['today'].size
    tw, th = tall['today'].size
    f_title, f_text, f_small = font(34), font(22), font(20)
    width = max(ww + GAP + tw, 2 * tw + GAP, 2 * CUT[0] * LARGER + GAP) + 2 * PAD
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def wrapped(words, f, room=width - 2 * PAD):
        lines, line = [], ''
        for word in words.split(' '):
            t = (line + ' ' + word).strip()
            if probe.textlength(t, font=f) <= room or not line: line = t
            else: lines.append(line); line = word
        return lines + [line]
    lines = [(l, f_title, INK) for l in wrapped(f'THE WORLD MAP (the moment "{moment}") AT TRUE SIZE: AS IT STANDS; WITH THE LANDS\' PAINTINGS AND THE LORD FLAGS LAID UNDER THE ROAD DRAWN BY CODE; AND THE SAME WITH THE ROAD STRIP OF ONE TAKE LAID ALONG THE ROAD\'S LINE. NOT APPROVED: working pictures, Brandon has seen none in its place; nothing is finished before the look sample is approved.', f_title)]
    lines += [(l, f_text, SOFT) for l in wrapped(f'Drawn by the game\'s composer and painter from the source of {head}. THE SECOND AND THE THIRD STILL ARE THE TOOL\'S TRIAL, NOT A MOMENT OF THE GAME: no code of the page lays a realm\'s ground, a lord\'s flag or a road strip (the laying is the screens\'), so the carried file is changed for the still alone. The paintings: assets-src/ui-kit/grounds/map.<code>.webp (KIT 140). The flags: flags/flag.lord.<code>.png (KIT 142). The road: road/road.strip.png ({RECORD["size"][0]} x {RECORD["size"][1]}, of one take of the model {RECORD["model"]}, made by code to repeat along its length), made smaller once to the width of the code\'s line and run along the middle of that line, repeating, a px of the strip a px of the window: the trial\'s rule, mine and the sheet\'s alone. It ends square where the code\'s line ends round.', f_text)]
    lines += [(l, f_text, SOFT) for l in wrapped('MEASURED by the script before it wrote: ' + '; '.join(f'{name}, {said}' for name, _, _, said in got) + '.', f_text)]
    foot = wrapped(STATUS, f_small)
    names = {'today': 'AS IT STANDS', 'base': 'THE PAINTINGS AND THE FLAGS LAID, THE ROAD BY CODE (the tool\'s trial)', 'road': 'THE PAINTINGS AND THE FLAGS LAID, THE ROAD STRIP (the tool\'s trial)'}
    cuts = [(f'{wide_name}, the middle of the road\'s length, enlarged {LARGER} times, no smoothing: {names[kind]}', cut(wide[kind], wide_middle)) for kind in KINDS[1:]]
    upper = max(len(KINDS) * (30 + wh + 20), 30 + th + 20)
    height = PAD + sum(48 if f is f_title else 30 for _, f, _ in lines) + 16 + 30 + CUT[1] * LARGER + 20 + upper + 30 + th + 20 + len(foot) * 28 + PAD
    sheet = Image.new('RGB', (width, height), GROUND)
    dr = ImageDraw.Draw(sheet)
    y = PAD
    for l, f, ink in lines:
        dr.text((PAD, y), l, font=f, fill=ink); y += 48 if f is f_title else 30
    y += 16
    # The cuts: the computer's second and third still around the middle of the road's length.
    x = PAD
    for words, c in cuts:
        dr.text((x, y), words, font=f_small, fill=INK)
        sheet.paste(c, (x, y + 30)); dr.rectangle([x - 1, y + 29, x + c.size[0], y + 30 + c.size[1]], outline=RULE)
        x += c.size[0] + GAP
    y += 30 + CUT[1] * LARGER + 20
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
        dr.text((x, y), wrapped(f'{tall_name}, {tw} x {th}: {names[kind]}', f_small, tw)[0], font=f_small, fill=INK)
        sheet.paste(tall[kind], (x, y + 30)); dr.rectangle([x - 1, y + 29, x + tw, y + 30 + th], outline=RULE)
    y += 30 + th + 20
    for i, l in enumerate(foot): dr.text((PAD, y + i * 28), l, font=f_small, fill=SOFT)
    out = HERE / 'proof' / f'Dusk Knight - the World Map as it stands, with the paintings and flags under the road by code, and with the road strip of one take laid along its line, computer and upright phone at true size, {moment}, not approved, {short} - {width}x{height}.webp'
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
