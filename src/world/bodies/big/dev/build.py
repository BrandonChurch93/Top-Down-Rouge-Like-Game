#!/usr/bin/env python3
"""Builds the part of a prepared giant from its kept takes: cuts the sheets the picture tool returned (original/,
bytes untouched) into one file a key (keys/), writes part.json, and makes the two frames the code lays over each
key (edge/, flash/) with the mark's trail (marks.json). The Keep's first giant has the same three steps as three
scripts of its own folder (cut-keys.py, make-part.py, derive.py); this is those steps for every giant prepared by
prepare.py, reading what the folder already holds instead of a list typed twice.

  python3 src/world/bodies/big/dev/build.py assets-src/body-la1-giant-gargoyle-hound

What it reads:
  prepared.json   the plan: each sheet's keys in their order, the reference pose that is a key (`calKey`), the pack
  takes.json      the painter's book: which take of each piece is KEPT
  cut.json        what is this body's own, where the cut needs a word (all of it optional):
                    measure   `width` or `height`: the side of the reference pose the sheet is scaled by
                              (when absent: the longer side of the approved cut under passed-in/)
                    side      the words part.json names that side by, where a body measured across is no beast
                              from nose to tail (when absent: `length, nose to tail tip,` or `height`)
                    anchor    `feet` (the middle of the stance, read on the lowest rows of the body: a body on two
                              legs), `mass` (the body's own centre of paint: a body on four legs, whose lowest
                              rows hold one paw) or `boots` (the middle between its two boots, each a broad run of
                              paint a little above the lowest row: a body on two legs whose blade's point stands
                              low beside it and would be read as a foot; a key that shows fewer than two such runs
                              is anchored as `feet`)
                    canvas    {width, height, footX, footY}
                    figures   {sheet: [names]} where a kept sheet's figures are not the plan's (`unused`: a pose
                              that is no key)
                    stance    {key: [x0, x1]} the feet's own columns on the sheet
                    ground    {key: row} the ground line's row on the sheet, where a pose stands above or lies
                              below the lowest paint (a leap)
                    leaveOut  {sheet: [[x0, y0, x1, y1]]} boxes of stray marks of the tool, no part of a figure
                    scale     {key: factor} a key's own factor on top of its sheet's, where a kept sheet paints
                              one pose at another size than its first and the size is MEASURED on the cut keys
                              (the lead's ruling of Dec 4, 2026, 10:32 PM MT, on the Giant Sandstone Golem's
                              flinch: "with a factor a key as you measured"); a key not named keeps the sheet's
What it does, and nothing else:
  1. splits a sheet into its poses at the columns that hold no paint, or by the islands of paint where two poses
     share a column (a small island joins the body nearest to it), so nothing is cut by eye;
  2. scales the whole sheet by one factor, so that its first pose (asked as an unchanged copy of the approved
     painting) is as long as that painting on its approved sheet: one scale a sheet, the same body in every key
     (a key named under `scale` of cut.json is scaled by its own factor on top, about its own ground and anchor);
  3. sets each key on one canvas with its ground on one line and its anchor on one column;
  4. writes keys/<name>.png, keys/index.json, part.json, edge/<name>.png, flash/<name>.png and marks.json.
The clip the plan calls `opening` is named `open` in the part, the name the painter asks (src/world/bodies/big).
No colour is changed and nothing is painted in. No number of the game is typed here: the size is the class's drawn
length read from the plan's table, the edge's widths and colours from src/world/bodies/plan-lines.json.
The pale line is laid at the data's strength (src/data/settings.json, edge_ivory_strength, 0 to 1): its share of a
pixel is multiplied by it and the dark edge does not move.
THE NARROW GAPS STAY OPEN (row O3439, Dec 12, 2026; game-plan/BALANCE-feel.md l.214): no dark edge is laid in ground
bracketed by paint within the clearance (`edge_dark_L` at the part's pixels a L), by row, by column and by both
diagonals: ./gaps.py, the bodies' builder's own measure.
Nothing reads a clock and nothing is random: run twice, the files are the same bytes."""
import hashlib, json, os, re, sys

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..', '..'))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gaps import narrow_gaps                                         # the one measure of a narrow gap (row O3439)
ALPHA_MIN = 24      # a column or a row "holds paint" above this alpha
SOLID = 128         # paint as solid as not (the anchor `boots`: a soft smear under a blade's point is no boot)
BOOT_ROWS = (0.035, 0.07)   # the anchor `boots` reads the rows this far above the lowest paint, in the reference pose's heights
BOOT_MIN = 0.09     # and a run of paint there is a boot when it is at least this broad, in the same heights
GAP_MIN = 6         # empty columns that part two poses
CANVAS = {'width': 1024, 'height': 800, 'footX': 512, 'footY': 740}   # the Keep's first giant's own canvas
CLASS = 'Giant'


def runs(mask, gap):
    out, start, last = [], None, None
    for i, v in enumerate(mask):
        if v:
            if start is None:
                start = i
            elif i - last > gap:
                out.append((start, last + 1))
                start = i
            last = i
    if start is not None:
        out.append((start, last + 1))
    return out


def boot_runs(pa, cal_h):
    """The boots of a figure: the runs of solid paint, broad enough, in the rows a little above its lowest paint."""
    rows = np.where((pa > ALPHA_MIN).sum(axis=1) > 0)[0]
    low = int(rows[-1])
    band = pa[max(0, low - round(BOOT_ROWS[1] * cal_h)):max(1, low - round(BOOT_ROWS[0] * cal_h)), :] >= SOLID
    return [r for r in runs(band.any(axis=0), 1) if r[1] - r[0] >= BOOT_MIN * cal_h]


def part_name(key):
    return 'open-' + key.split('-')[-1] if key.startswith('opening-') else key


def sheets_of(folder, plan, spec):
    """The kept sheets and the name of each figure on them, left to right."""
    book = json.load(open(os.path.join(folder, 'takes.json'), encoding='utf8'))
    planned = {t['piece']: t for t in plan['takes']}
    out = {}
    for b in book:
        if not b['kept'] or b['piece'] == 'look':
            continue
        t = planned[b['piece']]
        names = spec.get('figures', {}).get(b['file'])
        if names is None:
            names = ['cal' + (':' + part_name(t['calKey']) if t.get('calKey') else '')] + [part_name(k) for k in t['keys']]
        out[b['file']] = names
    return out


def split(im, a, n, sheet):
    cols = [c for c in runs((a > ALPHA_MIN).sum(axis=0) > 1, GAP_MIN) if c[1] - c[0] > 40]
    parts = []
    if len(cols) == n:
        for (x0, x1) in cols:
            rows = np.where((a[:, x0:x1] > ALPHA_MIN).sum(axis=1) > 1)[0]
            box = (x0, int(rows[0]), x1, int(rows[-1]) + 1)
            parts.append((box, im.crop(box)))
        return parts
    lab, k = ndimage.label(a > ALPHA_MIN)
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, k + 1))
    order = np.argsort(-sizes)
    bodies = sorted([int(i) + 1 for i in order[:n]], key=lambda i: ndimage.center_of_mass(lab == i)[1])
    if len(bodies) != n:
        raise SystemExit(f'{sheet}: {len(bodies)} poses found, {n} named')
    centres = [ndimage.center_of_mass(lab == i)[1] for i in bodies]
    owner = np.full(k + 1, -1, dtype=int)
    for i in range(1, k + 1):
        if sizes[i - 1] > 12:
            owner[i] = int(np.argmin([abs(ndimage.center_of_mass(lab == i)[1] - c) for c in centres]))
    own = owner[lab]
    for j in range(n):
        m = own == j
        ys, xs = np.where(m)
        box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
        px = np.array(im.crop(box))
        px[~m[box[1]:box[3], box[0]:box[2]]] = 0
        parts.append((box, Image.fromarray(px, 'RGBA')))
    return parts


def cut(folder, plan, spec):
    cv = spec.get('canvas', CANVAS)
    # The reference: where the land's approved sheet draws the giant itself, that painting cut off its sheet, and
    # every key is scaled to its size there. Where it does not, the kept look (the tool's own canvas, far larger
    # than a key): the side measured is the look's, and its size in px is the reference pose's own on the first
    # kept sheet of the plan's order, so that no sheet's figures are made larger than painted for the first's
    # sake (`px` of cut.json names another).
    if plan['drawn']:
        ref_file = plan['parent']['cut']['file']
        ref = Image.open(os.path.join(folder, ref_file))
        rw, rh = ref.width, ref.height
    else:
        if not plan.get('look'):
            raise SystemExit('no kept look: nothing to scale the keys by')
        ref_file = plan['look']['file']
        rw, rh = plan['look']['box'][2] - plan['look']['box'][0], plan['look']['box'][3] - plan['look']['box'][1]
    measure = spec.get('measure', 'width' if rw > rh else 'height')
    ref_px = (rw if measure == 'width' else rh) if plan['drawn'] else spec.get('px')
    px_from = None
    anchor = spec.get('anchor', 'feet')
    os.makedirs(os.path.join(folder, 'keys'), exist_ok=True)
    index, order, bad = {}, [], 0
    for sheet, names in sheets_of(folder, plan, spec).items():
        path = os.path.join(folder, 'original', sheet + '.png')
        sha = hashlib.sha256(open(path, 'rb').read()).hexdigest()
        im = Image.open(path).convert('RGBA')
        left_out = spec.get('leaveOut', {}).get(sheet, [])
        if left_out:
            px0 = np.array(im)
            for (bx0, by0, bx1, by1) in left_out:
                px0[by0:by1, bx0:bx1, 3] = 0
            im = Image.fromarray(px0, 'RGBA')
        a = np.array(im)[:, :, 3]
        parts = split(im, a, len(names), sheet)
        cal = parts[0][0]
        if not names[0].startswith('cal'):
            raise SystemExit(f'{sheet}: its first figure is not the reference pose')
        if ref_px is None:
            ref_px, px_from = (cal[2] - cal[0]) if measure == 'width' else (cal[3] - cal[1]), f'original/{sheet}.png'
        factor = ref_px / ((cal[2] - cal[0]) if measure == 'width' else (cal[3] - cal[1]))
        cal_h = (cal[3] - cal[1]) * factor
        for name, ((x0, y0, x1, y1), part) in zip(names, parts):
            if name.startswith('cal'):
                name = name[4:]
            if name in ('', 'unused'):
                continue
            # the key's own factor on top of the sheet's, where cut.json names one; the sheet's stays in `factor`
            own = spec.get('scale', {}).get(name, 1)
            sheet_factor, factor = factor, factor * own
            w, h = max(1, round(part.width * factor)), max(1, round(part.height * factor))
            part = part.resize((w, h), Image.LANCZOS)
            pa = np.array(part)[:, :, 3]
            named = spec.get('stance', {}).get(name)
            if named:
                stance = ((named[0] + named[1]) / 2 - x0) * factor
            else:
                lab2, n2 = ndimage.label(pa > ALPHA_MIN)
                if n2 > 1:
                    big = 1 + int(np.argmax(ndimage.sum(np.ones_like(lab2), lab2, range(1, n2 + 1))))
                    pa = np.where(lab2 == big, pa, 0)
                boots = boot_runs(pa, cal_h) if anchor == 'boots' else []
                if anchor == 'mass':
                    stance = float(ndimage.center_of_mass(pa > ALPHA_MIN)[1]) + 0.5
                elif len(boots) >= 2:
                    stance = (boots[0][0] + boots[-1][1]) / 2
                else:
                    rows_b = np.where((pa > ALPHA_MIN).sum(axis=1) > 0)[0]
                    foot_rows = pa[int(rows_b[-1] + 1 - (rows_b[-1] + 1 - rows_b[0]) * 0.12):rows_b[-1] + 1, :]
                    xs = np.where((foot_rows > ALPHA_MIN).sum(axis=0) > 0)[0]
                    stance = (int(xs[0]) + int(xs[-1]) + 1) / 2
            ground = spec.get('ground', {}).get(name)
            ox = round(cv['footX'] - stance)
            oy = cv['footY'] - h if ground is None else cv['footY'] - round((ground - y0) * factor)
            canvas = Image.new('RGBA', (cv['width'], cv['height']), (0, 0, 0, 0))
            canvas.paste(part, (ox, oy))
            if ox < 0 or oy < 0 or ox + w > cv['width'] or oy + h > cv['height']:
                print(f'{name}: does not fit the canvas ({ox},{oy},{w},{h})', file=sys.stderr)
                bad += 1
            canvas.save(os.path.join(folder, 'keys', name + '.png'), optimize=True)
            if name in index:
                raise SystemExit(f'{name}: cut twice ({index[name]["sheet"]} and {sheet})')
            index[name] = {'sheet': f'original/{sheet}.png', 'sheetSha256': sha, 'sheetBox': [x0, y0, x1, y1],
                           'factor': round(sheet_factor, 5), **({'own': own} if own != 1 else {}),
                           'box': [ox, oy, w, h], 'stance': round(float(stance), 1)}
            order.append(name)
            factor = sheet_factor
    for stale in sorted(os.listdir(os.path.join(folder, 'keys'))):
        if stale.endswith('.png') and stale[:-4] not in index:
            os.remove(os.path.join(folder, 'keys', stale))
    with open(os.path.join(folder, 'keys', 'index.json'), 'w') as f:
        json.dump({'canvas': cv, 'reference': {'file': ref_file, 'measure': measure, 'px': ref_px, **({'pxFrom': px_from} if px_from else {})},
                   'anchor': anchor, 'keys': index}, f, indent=1)
        f.write('\n')
    if bad:
        raise SystemExit(f'{bad} keys do not fit the canvas')
    return cv, ref_px, measure, index, order


def drawn_length():
    lines = open(os.path.join(ROOT, 'game-plan', 'BALANCE-feel.md'), encoding='utf-8').read().split('\n')
    head = next(i for i, l in enumerate(lines) if l.startswith('| Enemy class |') and 'Drawn length (L)' in l)
    col = [c.strip() for c in lines[head].strip('|').split('|')].index('Drawn length (L)')
    for i in range(head + 2, len(lines)):
        if not lines[i].startswith('|'):
            break
        cells = [c.strip() for c in lines[i].strip('|').split('|')]
        if cells[0] == CLASS:
            return float(cells[col]), i + 1
    raise SystemExit('the plan gives no drawn length for ' + CLASS)


PART_FRAMES = (('keys', ''), ('edge', 'edge-'))


def clip_of(name):
    return name.rsplit('-', 1)[0]


def write_part(folder, plan, cv, ref_px, measure, index, order, side_words=None):
    L, line = drawn_length()
    # the keys of a clip in their own order (move-1, move-2, ...), the clips in the order they were cut
    sets = {}
    for n in order:
        sets.setdefault(clip_of(n), []).append(n)
    for c in sets:
        sets[c].sort(key=lambda n: int(n.rsplit('-', 1)[1]))
    names = [n for c in sets.values() for n in c]
    # The key's white shape (flash/<key>.png) is no frame of the part since Dec 4, 2026, 11:18 PM MT (the lead's ruling): the
    # painters make it at the draw from the key's own frame (src/world/bodies/big/shape.ts), so no sheet holds it. The file
    # is still written beside the key and held to the key byte for byte (tests/world/bodies/big/flash.test.ts).
    frames = [{'name': pre + n, 'file': f'{sub}/{n}.png', 'from': index[n]['sheet']}
              for sub, pre in PART_FRAMES for n in names]
    side = side_words or ('length, nose to tail tip,' if measure == 'width' else 'height')
    index_from = json.load(open(os.path.join(folder, 'keys', 'index.json'), encoding='utf8'))['reference'].get('pxFrom')
    # "dangerTest": the owner's word that this part is a body of the plan's body test (game-plan/GAME-PLAN-settings.md,
    # Body test, point (c): measured and recoloured at the final cut size). tests/world/bodies/big/danger-word.test.ts holds it.
    part = {
        'part': os.path.basename(os.path.abspath(folder)), 'pack': f"la{plan['land']}", 'dangerTest': True,
        'size': {'px': ref_px, 'L': L,
                 'pick': f"game-plan/BALANCE-feel.md l.{line}: {CLASS}, drawn length {L} L, and no setting holds it; "
                         + (f"{ref_px} px is the {plan['name']}'s {side} on its approved painting "
                            f"({plan['parent']['cut']['file']}), to which build.py scales every key. " if plan['drawn'] else
                            f"{ref_px} px is the {plan['name']}'s {side} in the reference pose (the kept look, "
                            f"{plan['look']['file']}, asked again as the first figure of every sheet) as "
                            f"{index_from or 'cut.json'} paints it, to which build.py scales every key. ") +
                         "tests/world/bodies/big/keys.test.ts reads the plan's table in src/data and fails if this "
                         "number parts from it."},
        'anchor': [cv['footX'], cv['footY']],
        'frames': frames,
        'looks': [{'kind': 'enemy', 'look': plan['id'], 'form': 'giant', 'sets': sets}],
    }
    with open(os.path.join(folder, 'part.json'), 'w') as f:
        json.dump(part, f, indent=2)
        f.write('\n')
    return part, names


def strength():
    """The standing pale line's strength, 0 to 1 (the lead's ruling of Dec 4, 2026, 2:47 PM MT): the data's setting
    edge_ivory_strength, read by name. The pale band's share of a pixel is multiplied by it and nothing else moves:
    at 1 a frame is the frame as it was, at 0 no pale pixel is laid and the painting shows up to the dark edge."""
    held = json.load(open(os.path.join(ROOT, 'src/data/settings.json'))).get('edge_ivory_strength')
    if held is None:
        raise SystemExit('src/data/settings.json holds no edge_ivory_strength: the pale line cannot be laid')
    return held['value']


def pack_clears():
    """The faintest alpha the pack clears from a frame before it trims it, read from the pack's own cleaner
    (pipeline/art/lib/image.mjs, cleanAlpha: alpha at or under its `lo` comes out 0). The script stops where the
    cleaner is not written as it was read here."""
    text = open(os.path.join(ROOT, 'pipeline/art/lib/image.mjs')).read()
    found = re.search(r'export function cleanAlpha\(img, lo = (\d+), hi = \d+\)', text)
    if found is None:
        raise SystemExit('pipeline/art/lib/image.mjs: cleanAlpha(img, lo = ..., hi = ...) is not found: what the pack clears cannot be read')
    return int(found.group(1))


def band(s, lo, hi):
    return np.clip(s - lo + 0.5, 0, 1) * np.clip(hi - s + 0.5, 0, 1)


def derive(folder, part, names, index):
    lines = json.load(open(os.path.join(ROOT, 'src/world/bodies/plan-lines.json')))['values']
    value = lambda n: lines[n]['value']
    rgb = lambda n: [int(value(n).lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)]
    px_per_l = part['size']['px'] / part['size']['L']
    inside = value('edge_dark_inside_L') * px_per_l
    outside = (value('edge_dark_L') - value('edge_dark_inside_L')) * px_per_l
    if outside > value('edge_dark_outside_max_L') * px_per_l + 1e-9:
        raise SystemExit('the dark edge would stand further outside than the plan allows')
    ivory = value('edge_ivory_L') * px_per_l
    clearance = value('edge_dark_L') * px_per_l                         # the plan's clearance of a narrow gap (gaps.py)
    pale_share = strength()
    level = value('edge_contour_alpha_pct') / 100 * 255
    clears = pack_clears()
    dark, pale = np.array(rgb('edge_dark_rgb'), float), np.array(rgb('edge_ivory_rgb'), float)
    for sub in ('edge', 'flash'):
        os.makedirs(os.path.join(folder, sub), exist_ok=True)
        for stale in sorted(os.listdir(os.path.join(folder, sub))):
            if stale.endswith('.png') and stale[:-4] not in index:
                os.remove(os.path.join(folder, sub, stale))
    part_dir = os.path.relpath(os.path.abspath(folder), ROOT).replace(os.sep, '/')
    marks = {}
    for name in names:
        im = np.array(Image.open(os.path.join(folder, 'keys', name + '.png')).convert('RGBA'))
        m = im[..., 3].astype(float) >= level
        s = np.where(m, ndimage.distance_transform_edt(m) - 0.5, -(ndimage.distance_transform_edt(~m) - 0.5))
        cd, ci = band(s, -outside, inside), band(s, inside, inside + ivory) * pale_share
        cd = np.where(narrow_gaps(m, clearance), 0, cd)                 # a narrow gap stays open: no dark edge in it
        out = np.zeros_like(im)
        w = np.maximum(cd + ci, 1e-9)[..., None]
        out[..., :3] = np.round((dark * cd[..., None] + pale * ci[..., None]) / w).astype(np.uint8)
        out[..., 3] = np.round(np.clip(cd + ci, 0, 1) * 255).astype(np.uint8)
        # NO PIXEL THE PACK CLEARS IS LAID. A band whose width falls a hair past a whole pixel ends in a ring one
        # pixel wide of alpha 3 to 4 of 255 (MEASURED by the sheets builder on Dec 6, 2026, 7:27 PM MT on the
        # Redcap Cutthroat and the Gloam Hound); the pack clears it before it trims, so the file reached a pixel
        # farther than the sheet and tops.json stood a pixel off the pack (tests/world/bodies/big/top.test.ts).
        out[out[..., 3] <= clears] = 0
        if out[0].any() or out[-1].any() or out[:, 0].any() or out[:, -1].any():
            raise SystemExit(f'{name}: the edge touches the canvas; the canvas is too small')
        Image.fromarray(out, 'RGBA').save(os.path.join(folder, 'edge', name + '.png'), optimize=True)
        fl = np.zeros_like(im)
        fl[..., :3] = 255
        fl[..., 3] = im[..., 3]
        fl[fl[..., 3] == 0] = 0
        Image.fromarray(fl, 'RGBA').save(os.path.join(folder, 'flash', name + '.png'), optimize=True)
        sheet = index[name]['sheet']
        sha = hashlib.sha256(open(os.path.join(folder, sheet), 'rb').read()).hexdigest()
        if sha != index[name]['sheetSha256']:
            raise SystemExit(f'{name}: {sheet} is not the file keys/index.json names')
        for sub in ('keys', 'edge', 'flash'):
            marks[f'{part_dir}/{sub}/{name}.png'] = {'original': f'{part_dir}/{sheet}', 'sha256': sha}
    with open(os.path.join(folder, 'marks.json'), 'w') as f:
        json.dump({'made_by': ['src/world/bodies/big/dev/build.py'], 'files': marks}, f, indent=1)
        f.write('\n')
    return outside, inside, ivory, px_per_l, pale_share


def main():
    folder = sys.argv[1]
    plan = json.load(open(os.path.join(folder, 'prepared.json'), encoding='utf8'))
    spec_path = os.path.join(folder, 'cut.json')
    spec = json.load(open(spec_path, encoding='utf8')) if os.path.exists(spec_path) else {}
    cv, ref_px, measure, index, order = cut(folder, plan, spec)
    part, names = write_part(folder, plan, cv, ref_px, measure, index, order, spec.get('side'))
    outside, inside, ivory, px_per_l, pale_share = derive(folder, part, names, index)
    want = sorted(part_name(k) for k in plan['keys'])
    missing = [k for k in want if k not in index]
    print(f"{plan['name']}: {len(names)} keys of {len(want)} cut ({ref_px} px the {measure}, {px_per_l:.1f} px a L; edge "
          f"{outside:.2f} px outside, {inside:.2f} inside, {ivory:.2f} ivory, the pale line at strength {pale_share})" + (f"; NOT YET: {', '.join(missing)}" if missing else ''))


if __name__ == '__main__':
    main()
