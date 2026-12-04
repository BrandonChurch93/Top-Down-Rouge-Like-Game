#!/usr/bin/env python3
"""The elite rim as built beside a rim of other widths, at 100 percent in the four windows, on the palest and
the darkest floor: one sheet for Brandon, and the built rim and the veteran's ring measured in device px
(the lead's mail of Dec 4, 2026, 3:36 AM MT, 2 and 3; the manager's BUILD-43, 9).

  python3 assets-src/body-common/rim-proof.py floors <a stills JSON that names each window's px a L> <folder>
      picks the two floors and cuts them at each window's px a L into <folder> (floors.json says each)
  node src/world/bodies/dev/still.mjs --rim <folder> --thin <gold px>,<dark px>
      the proof page draws the strips (RIM.json)
  python3 assets-src/body-common/rim-proof.py sheet <folder> [<folder of RIM.json>]
      measures every strip, proves what the sheet claims, writes the sheet and rim-measures.json into proof/
  python3 assets-src/body-common/rim-proof.py measure <folder> [<folder of RIM.json>]
      the same measures and proofs, said and not written: no sheet, no file (the sheet that went to the manager
      and to Brandon stays the file it was)

THE FLOORS. The game's level is land 1; the rim is every land's, so the floors are cuts of the eight approved
land pictures (references/approved/, LA1 to LA8), read one at a time from origin/main. The palest and the
darkest are picked by the plan's own proof procedure of a body on a floor (game-plan/BALANCE-feel.md l.217:
`nine representative floor patches`, `linear sRGB luminance`, `research/round6/tools/mount_proof.py`): the
picture scaled to the tool's width in L at the tool's px a L, the tool's nine places, the tool's patch; the
mean luminance of each of the 72 patches. The tool's numbers are READ from the tool's file, not typed here.

THE MEASURE, on the drawn strips (the page's flat ground, the shadow left out: it reaches past a body's side).
The figure is every pixel that parts from the ground by more than FAINT of 255, its holes filled. A line by
code is the body's shape laid round the body at the line's reach, so:
- a line laid outside another moves the figure's outermost pixel out by its width, the same to the left, to the
  right and upward: the rim's dark, the ring's light, the ring's dark, and the built gold past the page's gold.
  The three must agree, or the script STOPS;
- the gold lies against the body's own painted edge, which is no line by code (it reaches a pixel further here
  and there): its width is measured all round, at each pixel of the gold's own rim how far the bare body lies,
  as the median, the least and the most; the ends to the left, right and top are said beside.
The bare body, the gold alone and the ring's light alone are drawn by the page's hand (dev.ts, Relay); the built
rim and the built ring by the game's own painter, its lines untouched. The veteran's ring is built at the rim's
own widths in every window since the manager's ruling of Dec 4, 2026 (work/manager/BUILD-46.md, 12 (b)); the
ring by the letter of game-plan/LEAD-RULINGS.md l.259 is built nowhere and is laid by the page (dev.ts,
letterRing): ring-proof.py sets the two side by side. A measure that parts from the plan's px
(read by name) or from the px the page was asked STOPS the script before a sheet is written.

No number of the game is typed here: the rim's px and colours are read by name (src/world/bodies/plan-lines.json).
"""
import io, json, os, re, subprocess, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import differ  # noqa: E402
import sheet as S  # noqa: E402

PROOF = os.path.join(HERE, 'proof')
TOOL = 'research/round6/tools/mount_proof.py'
LANDS = 'references/approved/'
# The proof's own, no number of the game:
CUT_L = 3.4      # the side of a floor's cut in L: wider than the widest strip of one elite (dev.ts, strip: CELL_W times the elite's growth)
FAINT = 2        # of 255: a pixel that parts from the ground by more than this is the figure's
PAD = 14         # px between the cells of the sheet
GAP = 44         # px between the two floors' blocks
FLOORS = ['palest', 'darkest']
ELITES = {'body-la1-boar-raider-elite': 'Boar Raider elite', 'body-la1-gargoyle-hound-elite': 'Gargoyle Hound elite'}


def git(*a, binary=False):
    r = subprocess.run(['git', *a], cwd=ROOT, capture_output=True)
    if r.returncode != 0:
        sys.exit(f'STOPPED: git {" ".join(a)}: {r.stderr.decode()[:200]}')
    return r.stdout if binary else r.stdout.decode()


def tool_numbers():
    """The plan's proof procedure's own numbers, read from its file: px a L, the nine places, the patch, the picture's width in L."""
    src = git('show', f'origin/main:{TOOL}')
    def find(pattern, what):
        m = re.search(pattern, src, re.M)
        if not m:
            sys.exit(f'STOPPED: {TOOL} names no {what} as it did')
        return m
    scale = float(find(r'^SCALE = ([0-9.]+)', 'SCALE').group(1))
    m = find(r'^POSITIONS = list\(product\(\(([^)]*)\), \(([^)]*)\)\)\)', 'POSITIONS')
    xs, ys = ([float(v) for v in g.split(',')] for g in m.groups())
    m = find(r'^\s+W, H = (\d+), (\d+)', 'patch')
    w, h = int(m.group(1)), int(m.group(2))
    wide_l = float(find(r'factor = ([0-9.]+) \* SCALE / im\.shape\[1\]', "picture's width in L").group(1))
    line = lambda pat: 1 + src[:re.search(pat, src, re.M).start()].count('\n')
    lines = {'SCALE': line(r'^SCALE = '), 'POSITIONS': line(r'^POSITIONS = '), 'patch': line(r'^\s+W, H = '), 'width': line(r'factor = [0-9.]+ \* SCALE')}
    return scale, [(x, y) for x in xs for y in ys], (w, h), wide_l, lines


def luminance(a):
    c = a.astype(np.float64) / 255.0
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return float((lin @ np.array([0.2126, 0.7152, 0.0722])).mean())


def floors(stills_json, out):
    scale, places, (pw, ph), wide_l, lines = tool_numbers()
    names = sorted(n for n in git('ls-tree', '-r', '--name-only', 'origin/main', LANDS).split('\n') if re.search(r' - Approved - LA\d+ - ', n))
    if len(names) < 2:
        sys.exit('STOPPED: the approved land pictures are not on origin/main as they were')
    lands, rows = {}, []
    for n in names:   # read one at a time, never checked out
        code = re.search(r' - (LA\d+) - ', n).group(1)
        im = Image.open(io.BytesIO(git('show', f'origin/main:{n}', binary=True))).convert('RGB')
        lands[code] = (n, im)
        k = wide_l * scale / im.width
        a = np.asarray(im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS))
        for x, y in places:
            x0, y0 = round(a.shape[1] * x - pw / 2), round(a.shape[0] * y - ph / 2)
            rows.append((luminance(a[y0:y0 + ph, x0:x0 + pw]), code, x, y))
    rows.sort()
    picks = {'palest': rows[-1], 'darkest': rows[0]}
    px = {}
    for s in json.load(open(stills_json))['stills']:
        if 'basePxPerL' in s and s.get('zoom') == 1:
            px[s['window']] = s['basePxPerL']
    if sorted(px) != sorted(S.WINDOWS):
        sys.exit(f'STOPPED: {stills_json} does not name the px a L of the four windows at zoom 1')
    os.makedirs(out, exist_ok=True)
    said = {w: {} for w in S.WINDOWS}
    for floor, (lum, code, x, y) in picks.items():
        n, im = lands[code]
        print(f'MEASURED the {floor} of {len(rows)} patches ({len(lands)} approved land pictures, {len(places)} places each): {code} at ({x:.2f}, {y:.2f}) of the picture, mean linear luminance {lum:.4f}')
        for w in S.WINDOWS:
            k = wide_l * px[w] / im.width
            big = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
            side = round(CUT_L * px[w])
            x0, y0 = round(big.width * x - side / 2), round(big.height * y - side / 2)
            if x0 < 0 or y0 < 0 or x0 + side > big.width or y0 + side > big.height:
                sys.exit(f'STOPPED: the cut of {code} at ({x}, {y}) leaves the picture in the window {w}')
            rel = os.path.relpath(os.path.join(out, f'floor-{floor}-{w}.png'), ROOT)
            big.crop((x0, y0, x0 + side, y0 + side)).save(os.path.join(ROOT, rel))
            said[w][floor] = {'file': rel, 'land': code, 'picture': n, 'place': [x, y], 'luminance': lum, 'pxPerL': px[w], 'sidePx': side, 'pictureWidthL': wide_l}
    json.dump({**said, 'procedure': {'tool': TOOL, 'lines': lines, 'pxPerL': scale, 'patch': [pw, ph], 'places': places, 'pictureWidthL': wide_l, 'patches': len(rows),
                                     'all': [{'land': c, 'place': [x, y], 'luminance': l} for l, c, x, y in rows]}}, open(os.path.join(out, 'floors.json'), 'w'), indent=1)
    print(f'{os.path.join(out, "floors.json")}')


def figure(im, ground=None, under=None):
    """The figure of a strip as a mask: every pixel that parts from the ground (a flat colour, or the picture under it) by more than FAINT, its holes filled."""
    a = np.asarray(im.convert('RGB')).astype(np.int16)
    base = np.asarray(under.convert('RGB')).astype(np.int16) if under is not None else np.array(ground, dtype=np.int16)
    fig = np.abs(a - base).max(axis=2) > FAINT
    if not fig.any():
        sys.exit('STOPPED: a strip shows no figure')
    return ndimage.binary_fill_holes(fig) if under is None else fig


def extent(fig):
    """(left, right, top) of a figure: its outermost columns and its topmost row."""
    cols, rows = np.where(fig.any(axis=0))[0], np.where(fig.any(axis=1))[0]
    return int(cols[0]), int(cols[-1]), int(rows[0])


def sides(inner, outer):
    """How far the figure's outermost pixel moves out from `inner` to `outer`, in px: (to the left, to the right, upward)."""
    i, o = extent(inner), extent(outer)
    return [i[0] - o[0], o[1] - i[1], i[2] - o[2]]


def one_width(inner, outer, what):
    d = sides(inner, outer)
    if len(set(d)) != 1:
        sys.exit(f'STOPPED, no sheet written: {what}: the figure grows by {d[0]} px to the left, {d[1]} px to the right and {d[2]} px upward: no one width')
    return d[0]


def band(inner, outer):
    """The width of the line between two figures, all round: at each pixel of the outer figure's own rim, how far the inner figure lies (the median, the least, the most)."""
    far = ndimage.distance_transform_edt(~inner)
    rim = outer & ~ndimage.binary_erosion(outer)
    v = far[rim]
    return {'median': round(float(np.median(v)), 2), 'least': round(float(v.min()), 2), 'most': round(float(v.max()), 2), 'pixels': int(v.size)}


def under_of(floor_file, size):
    """The floor as the page laid it under a strip of `size`: its own pixels about the strip's middle (dev.ts, strip)."""
    f = Image.open(os.path.join(ROOT, floor_file)).convert('RGB')
    w, h = size
    # the page: round((w - f.width) / 2) from the strip's corner, in JavaScript's rounding (half up)
    x, y = int(np.floor((w - f.width) / 2 + 0.5)), int(np.floor((h - f.height) / 2 + 0.5))
    return f.crop((-x, -y, -x + w, -y + h))


def sheet(folder, stills_dir, write=True):
    facts = json.load(open(os.path.join(stills_dir, 'RIM.json')))
    fl = json.load(open(os.path.join(folder, 'floors.json')))
    lines = json.load(open(os.path.join(ROOT, 'src', 'world', 'bodies', 'plan-lines.json')))['values']
    plan = {k: lines[k] for k in ('elite_rim_gold_px', 'elite_rim_dark_px', 'veteran_ring_light_px', 'veteran_ring_dark_px', 'veteran_ring_phone_width_px')}
    thin_gold, thin_dark = (int(v) for v in facts['thin'].split(','))
    px = lambda k: plan[k]['value']
    stills = facts['stills']
    def one(w, part, kind, floor=None):
        got = [s for s in stills if s['window'] == w and s['part'] == part and s['kind'] == kind and s['floor'] == floor and not s.get('zoomed')]
        if len(got) != 1:
            sys.exit(f'STOPPED: RIM.json holds {len(got)} strips of {part}, {kind}, {floor}, {w}')
        return got[0], Image.open(os.path.join(ROOT, got[0]['file'])).convert('RGB')
    ground = lambda s: ((s['ground'] >> 16) & 255, (s['ground'] >> 8) & 255, s['ground'] & 255)
    measures, rows, widths = {}, [], {}
    for w, shown in S.WINDOWS.items():
        cells = {f: [] for f in FLOORS}
        measures[w] = {}
        for part, name in ELITES.items():
            e = {}
            for kind in ('built', 'bare', 'gold', 'thin', 'thin-gold', 'veteran', 'veteran-light', 'veteran-letter', 'veteran-letter-light'):
                s, im = one(w, part, kind)
                e[kind] = figure(im, ground=ground(s))
                if s['relay'] is not None and not s['moved'] > 0:
                    sys.exit(f'STOPPED: the page moved no line in the strip {s["file"]}')
            what = f'{name}, {shown}'
            s, im = one(w, part, 'built')
            # the lines' own widths: a line laid outside another moves the figure's outermost pixel out by its width, the same to the left, to the right and upward
            m = {
                'built': {'gold': band(e['bare'], e['gold']), 'goldSides': sides(e['bare'], e['gold']), 'dark': one_width(e['gold'], e['built'], f'{what}: the built dark'), 'darkBand': band(e['gold'], e['built'])},
                'thin': {'gold': band(e['bare'], e['thin-gold']), 'goldSides': sides(e['bare'], e['thin-gold']), 'dark': one_width(e['thin-gold'], e['thin'], f'{what}: the thin dark'), 'darkBand': band(e['thin-gold'], e['thin'])},
                'goldBuiltPastThin': one_width(e['thin-gold'], e['gold'], f'{what}: the built gold past the thin gold'),
                'ring': {'light': one_width(e['built'], e['veteran-light'], f"{what}: the ring's light"), 'dark': one_width(e['veteran-light'], e['veteran'], f"{what}: the ring's dark")},
                'ringByTheLetter': {'light': one_width(e['built'], e['veteran-letter-light'], f"{what}: the letter's light"), 'dark': one_width(e['veteran-letter-light'], e['veteran-letter'], f"{what}: the letter's dark")},
                'figureWidePx': {k: extent(e[k])[1] - extent(e[k])[0] + 1 for k in ('bare', 'built', 'thin', 'veteran')},
            }
            # the letter of game-plan/LEAD-RULINGS.md (the ring scaled by the screen's width over the phone's, rounded up), from the plan's values by name
            k = s['windowWidthPx'] / px('veteran_ring_phone_width_px')
            m['ringByTheLettersSum'] = {'light': max(px('veteran_ring_light_px'), int(np.ceil(px('veteran_ring_light_px') * k))), 'dark': max(px('veteran_ring_dark_px'), int(np.ceil(px('veteran_ring_dark_px') * k)))}
            stops = [
                (m['built']['gold']['median'] != px('elite_rim_gold_px'), f"the built gold measures {m['built']['gold']['median']} px all round (median), the plan says {px('elite_rim_gold_px')}"),
                (m['built']['dark'] != px('elite_rim_dark_px'), f"the built dark measures {m['built']['dark']} px, the plan says {px('elite_rim_dark_px')}"),
                (m['thin']['gold']['median'] != thin_gold or m['thin']['dark'] != thin_dark, f"the page was asked a rim of {thin_gold} px gold and {thin_dark} px dark, the drawn strip measures {m['thin']['gold']['median']} (median) and {m['thin']['dark']}"),
                (m['goldBuiltPastThin'] != px('elite_rim_gold_px') - thin_gold, f"the built gold reaches {m['goldBuiltPastThin']} px past the page's gold of {thin_gold} px"),
                (m['ring'] != {'light': px('veteran_ring_light_px'), 'dark': px('veteran_ring_dark_px')}, f"the built ring measures {m['ring']}, the plan's px are {px('veteran_ring_light_px')} and {px('veteran_ring_dark_px')} in every window (BUILD-46, 12 (b))"),
                (m['ringByTheLetter'] != m['ringByTheLettersSum'], f"the letter's ring as the page laid it measures {m['ringByTheLetter']}, the letter's sum gives {m['ringByTheLettersSum']}"),
            ]
            for bad, why in stops:
                if bad:
                    sys.exit(f'STOPPED, no sheet written: {what}: {why}')
            measures[w][part] = m
            b, t = m['built'], m['thin']
            print(f"MEASURED {what} ({s['pxPerL']:.2f} px a L, zoom {S.number(s['zoom'])}): BUILT RIM gold {b['gold']['median']:g} px all round (median of {b['gold']['pixels']} places; least {b['gold']['least']:g}, most {b['gold']['most']:g}; "
                  f"at the left, right and top ends {b['goldSides']}), dark {b['dark']} px (left, right and top agree). THE PAGE'S RIM gold {t['gold']['median']:g} px (least {t['gold']['least']:g}, most {t['gold']['most']:g}; ends {t['goldSides']}), dark {t['dark']} px. "
                  f"VETERAN'S RING as built {m['ring']['light']} px light and {m['ring']['dark']} px dark; by the letter, laid by the page and not built, {m['ringByTheLetter']['light']} and {m['ringByTheLetter']['dark']}. "
                  f"The figure is {m['figureWidePx']['bare']} px wide bare, {m['figureWidePx']['thin']} with the page's rim, {m['figureWidePx']['built']} with the built rim, {m['figureWidePx']['veteran']} with the built ring.")
            for floor in FLOORS if write else []:
                pair = []
                for kind in ('built', 'thin'):
                    s, im = one(w, part, kind, floor)
                    under = under_of(fl[w][floor]['file'], im.size)
                    # the cell on the floor must carry the measured figure: the same topmost pixel (to the sides the cell's shadow may reach past the body)
                    got, want = extent(figure(im, under=under))[2], extent(e[kind])[2]
                    if got != want:
                        sys.exit(f'STOPPED, no sheet written: {what}, {kind} on the {floor} floor: the figure\'s top is at row {got}, on the flat ground at row {want}')
                    pair.append(im)
                differ.must_differ(pair[0], pair[1], f'{what}, on the {floor} floor: the built rim and the thin rim')
                # and where the two cells part is the built rim's own reach to the left, to the right and upward (the shadow is one in both)
                got = extent(figure(pair[0], under=pair[1]))
                if got != extent(e['built']):
                    sys.exit(f'STOPPED, no sheet written: {what}, on the {floor} floor: the two cells part out to {got} (left, right, top), the measured built rim reaches {extent(e["built"])}')
                cells[floor] += pair
        widths[w] = [c.width for c in cells[FLOORS[0]]]
        rows.append((w, cells))
    if not write:
        print('MEASURED and proved; no sheet and no file written')
        return
    # the sheet: a window a row, the palest floor's four cells then the darkest's
    col_w = [max(widths[w][i] for w in S.WINDOWS) for i in range(4)]
    block = sum(col_w) + 3 * PAD
    heights = [max(c.height for c in cells[FLOORS[0]]) for _, cells in rows]
    sh = Image.new('RGB', (2 * block + GAP + 2 * PAD, sum(heights) + (len(rows) + 1) * PAD), (0, 0, 0))
    y = PAD
    for (w, cells), h in zip(rows, heights):
        for b, floor in enumerate(FLOORS):
            x = PAD + b * (block + GAP)
            for i, c in enumerate(cells[floor]):
                sh.paste(c, (x + (col_w[i] - c.width) // 2, y + (h - c.height) // 2))
                x += col_w[i] + PAD
        y += h + PAD
    first = next(iter(S.WINDOWS))
    span = lambda b: f"{b['median']:g} ({b['least']:g} to {b['most']:g})"
    def same(pick):
        vals = {w: [pick(measures[w][p]) for p in ELITES] for w in S.WINDOWS}
        short = [n.split(' ')[0] for n in ELITES.values()]
        return ', '.join(f"{S.WINDOWS[w]} " + (str(vals[w][0]) if len(set(vals[w])) == 1 else ' and '.join(f'{v} on the {n}' for v, n in zip(vals[w], short))) for w in S.WINDOWS)
    f = fl[first]
    proc = fl['procedure']
    land = lambda fl_: re.search(r' - Approved - (LA\d+ - .*?) - \d+x\d+', fl_['picture']).group(1)
    names = list(ELITES.values())
    title = (f"The elite rim as built ({px('elite_rim_gold_px')} px gold, {px('elite_rim_dark_px')} px dark) beside a rim of {thin_gold} px gold and {thin_dark} px dark, "
             f"at 100 percent in the four windows, on the palest and the darkest floor")
    scale_of = lambda w: S.scale([s for s in stills if s['window'] == w])
    words = [
        'ROWS, top to bottom: ' + ', '.join(f'{shown} ({scale_of(w)})' for w, shown in S.WINDOWS.items()) + '. Every cell is at 100 percent: one pixel of the sheet is one device pixel of that window.',
        f"COLUMNS, left to right: 1 to 4 on the PALEST floor, 5 to 8 on the DARKEST. In each four: {names[0]} with the rim AS BUILT; the same with a rim of {thin_gold} px gold and {thin_dark} px dark; "
        f"{names[1]} with the rim AS BUILT; the same with a rim of {thin_gold} px gold and {thin_dark} px dark.",
        f"BUILT: the body at its first idle key, its outline pair, its shadow and, in the columns AS BUILT, its rim ({px('elite_rim_gold_px')} px gold, {px('elite_rim_dark_px')} px dark; "
        f"game-plan/LEAD-RULINGS.md l.{plan['elite_rim_gold_px']['line']}) are drawn by the game's own painter on the bodies' proof page, the body alone, at the window's px a L.",
        f"NOT BUILT INTO THE GAME: the rim of {thin_gold} px gold and {thin_dark} px dark is laid by the proof page's hand (it moves the painter's two lines; the game's painter is not touched). "
        f"NOT THE GAME'S FLOOR (the built level is land 1): the floors are cuts of the approved land pictures, the palest and the darkest of {proc['patches']} patches by mean linear luminance "
        f"(game-plan/BALANCE-feel.md l.217 and its tool {proc['tool']}: {len(proc['places'])} places a picture, the picture {S.number(proc['pictureWidthL'])} L wide): "
        f"palest {land(f['palest'])} at ({f['palest']['place'][0]:.2f}, {f['palest']['place'][1]:.2f}) of the picture, luminance {f['palest']['luminance']:.3f}; "
        f"darkest {land(f['darkest'])} at ({f['darkest']['place'][0]:.2f}, {f['darkest']['place'][1]:.2f}), luminance {f['darkest']['luminance']:.3f}; each scaled to the window's px a L.",
        f"MEASURED on drawn strips of the same bodies with the shadow left out, before this sheet was written: "
        f"the built rim's gold, all round (median; least to most): {same(lambda m: span(m['built']['gold']))} px; "
        f"its dark (how far the figure's outermost pixel moves out when the line is drawn; left, right and upward agree): {same(lambda m: m['built']['dark'])} px. "
        f"The page's rim, gold: {same(lambda m: span(m['thin']['gold']))} px; dark: {same(lambda m: m['thin']['dark'])} px. "
        + ("Least 0: there the page's gold is not seen, the body's own painted edge reaching as far. " if any(measures[w][p]['thin']['gold']['least'] == 0 for w in S.WINDOWS for p in ELITES) else '') +
        f"Each built cell differs from the thin cell beside it (body-common/differ.py), and where the two part reaches as far left, right and up as the measured built rim.",
    ]
    out = S.legend(sh, title, words)
    os.makedirs(PROOF, exist_ok=True)
    for old in os.listdir(PROOF):
        if old.startswith('Dusk Knight - Elite rim as built beside '):
            os.remove(os.path.join(PROOF, old))
    path = os.path.join(PROOF, f'Dusk Knight - Elite rim as built beside {thin_gold} px gold and {thin_dark} px dark, four windows at 100 percent, palest and darkest floor - {out.width}x{out.height}.jpg')
    S.write(out, path, fine=True)
    json.dump({'tree': S.tree(), 'thin': {'gold': thin_gold, 'dark': thin_dark}, 'plan': plan, 'faintOf255': FAINT,
               'floors': {w: fl[w] for w in S.WINDOWS}, 'procedure': {k: v for k, v in proc.items() if k != 'all'},
               'windows': {w: {'pxPerL': one(w, next(iter(ELITES)), 'built')[0]['pxPerL'], 'zoom': one(w, next(iter(ELITES)), 'built')[0]['zoom'], 'widthPx': one(w, next(iter(ELITES)), 'built')[0]['windowWidthPx'],
                               'heightPx': one(w, next(iter(ELITES)), 'built')[0]['windowHeightPx'], 'capRow': one(w, next(iter(ELITES)), 'built')[0]['capRow'], 'bodies': measures[w]} for w in S.WINDOWS},
               'stills': [{k: s[k] for k in ('file', 'window', 'part', 'kind', 'floor', 'relay', 'moved', 'width', 'height', 'sha256')} for s in stills]},
              open(os.path.join(PROOF, 'rim-measures.json'), 'w'), indent=1)
    import hashlib
    print(f'{os.path.basename(path)}  {os.path.getsize(path)} bytes  sha256 {hashlib.sha256(open(path, "rb").read()).hexdigest()}')


if __name__ == '__main__':
    if len(sys.argv) >= 4 and sys.argv[1] == 'floors':
        floors(sys.argv[2], sys.argv[3])
    elif len(sys.argv) >= 3 and sys.argv[1] in ('sheet', 'measure'):
        sheet(sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else os.path.join(ROOT, 'out', 'work', 'bodies'), write=sys.argv[1] == 'sheet')
    else:
        sys.exit(__doc__)
