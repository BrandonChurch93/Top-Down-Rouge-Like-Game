#!/usr/bin/env python3
"""The veteran's ring as built (the rim's own widths) beside the letter's ring, on land 1's own floor, and the
veteran at the px a L of a ring's zoom: two sheets, each proved on the drawn strips before it is written
(the manager's ruling of Dec 4, 2026, work/manager/BUILD-46.md, 12 (b) and (d); kit/addenda/020-the-veterans-ring.md,
rule 6 and its UNKNOWN; the lead's mail of Dec 4, 4:46 AM MT).

  node src/world/bodies/dev/still.mjs --seed <seed> --floor
      the game's own window at the run's first tick, a window a file (out/work/bodies/FLOOR.json)
  python3 assets-src/body-common/ring-proof.py floors out/work/bodies/FLOOR.json <folder>
      cuts the floor of each window's still into <folder> (floors.json says each)
  node src/world/bodies/dev/still.mjs --rim <folder> --thin <gold px>,<dark px> --ring
      the proof page draws the strips (RIM.json)
  python3 assets-src/body-common/ring-proof.py sheet <folder> [<folder of RIM.json>]
      measures every strip, proves what the sheets claim, writes the two sheets and ring-measures.json into proof/

THE FLOOR is the built level's own (land 1): a cut of the game's own window at the run's first tick, when no body
stands on the field, clear of the knight at the window's middle. The level's ground is one green with tufts; of
all the cuts on a grid of half a L the PALEST by mean linear luminance is taken (the plan's measure of a floor,
game-plan/BALANCE-feel.md l.217; a pale line is hardest to read on a pale floor), and how little the darkest
differs is said. For the ring's zoom the same cut of the world is scaled to that zoom's px a L (Lanczos: not the
game's own draw of its floor at that zoom).

THE MEASURE is rim-proof.py's own, on drawn strips on the page's flat ground with the shadow left out: a line
laid outside another moves the figure's outermost pixel out by its width, the same to the left, to the right and
upward (or the script STOPS); the gold all round against the bare body. The built ring and the built rim are the
game's own painter's, its lines untouched; the letter's ring (game-plan/LEAD-RULINGS.md l.259: the phone's px
times the screen's width over the phone's, rounded up) is BUILT NOWHERE and is laid by the proof page's hand
(dev.ts, letterRing, Relay), read back here from the drawn picture. A measure that parts from the plan's px
(read by name from src/data/settings.json) or from the letter's sum STOPS the script before a sheet is written.

No number of the game is typed here.
"""
import hashlib, importlib.util, json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import differ  # noqa: E402
import sheet as S  # noqa: E402
_spec = importlib.util.spec_from_file_location('rim_proof', os.path.join(HERE, 'rim-proof.py'))
R = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(R)

PROOF = os.path.join(HERE, 'proof')
# The proof's own, no number of the game:
CLEAR_L = 1.5    # a floor's cut stays this far, in L, from the window's middle on one axis at least: clear of the knight and his marks
STEP_L = 0.5     # the grid of the cuts tried, in L
FLOOR = 'land1'
BIG = 3          # the enlargement of the crops, nearest pixel (the manager looked at 300 percent)
MARGIN = 8       # px of floor kept round a figure in a crop
PAD = 14         # px between the cells of a sheet
SHEET_WINDOWS = ['wide', 'ipad']   # the windows the ruling moves (the lead's mail: `on the wide window and the iPad`)
ZOOM_WINDOW = 'wide'               # the window of the still in a ring's zoom
ELITES = R.ELITES
SEED = 20261202  # the lead's seed of the proofs


def settings():
    return json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))


def floors(stills_json, out):
    facts = json.load(open(stills_json))
    if facts.get('seed') != SEED:
        sys.exit(f"STOPPED: {stills_json} is of the seed {facts.get('seed')}, the proofs' seed is {SEED}")
    most = settings()['boss_camera_max_zoom_out']['value']
    os.makedirs(out, exist_ok=True)
    said = {}
    for s in facts['stills']:
        w = s['window']
        if s['zoom'] != 1 or s['enemies'] != 0:
            sys.exit(f"STOPPED: the floor's still of {w} is at zoom {s['zoom']} with {s['enemies']} bodies on the field")
        im = Image.open(os.path.join(ROOT, s['file'])).convert('RGB')
        a, px = np.asarray(im), s['pxPerL']
        side, step, clear = round(R.CUT_L * px), round(STEP_L * px), CLEAR_L * px
        rows = []
        for y0 in range(0, im.height - side + 1, step):
            for x0 in range(0, im.width - side + 1, step):
                cx, cy = x0 + side / 2, y0 + side / 2
                if abs(cx - im.width / 2) < side / 2 + clear and abs(cy - im.height / 2) < side / 2 + clear:
                    continue
                rows.append((R.luminance(a[y0:y0 + side, x0:x0 + side]), x0, y0))
        if len(rows) < 2:
            sys.exit(f'STOPPED: the window {w} has no two cuts of {side} px clear of its middle')
        rows.sort()
        lum, x0, y0 = rows[-1]
        cut = im.crop((x0, y0, x0 + side, y0 + side))
        rel = os.path.relpath(os.path.join(out, f'floor-{FLOOR}-{w}.png'), ROOT)
        cut.save(os.path.join(ROOT, rel))
        one = {'file': rel, 'still': s['file'], 'stillSha256': s['sha256'], 'tick': s['tick'], 'cutAtPx': [x0, y0], 'sidePx': side, 'pxPerL': px, 'zoom': s['zoom'],
               'luminance': lum, 'darkestLuminance': rows[0][0], 'cuts': len(rows)}
        said[w] = {FLOOR: one}
        print(f"MEASURED {S.WINDOWS[w]}: the level's floor at tick {s['tick']}, {len(rows)} cuts of {side} px ({R.CUT_L} L) clear of the middle: palest at ({x0}, {y0}), mean linear luminance {lum:.4f}; the darkest {rows[0][0]:.4f}")
        if w == ZOOM_WINDOW:
            far = round(side / most)
            rel = os.path.relpath(os.path.join(out, f'floor-{FLOOR}-{w}-zoomed.png'), ROOT)
            cut.resize((far, far), Image.LANCZOS).save(os.path.join(ROOT, rel))
            said[f'{w}@zoom'] = {FLOOR: {**one, 'file': rel, 'sidePx': far, 'pxPerL': px / most, 'zoom': most}}
    if sorted(k for k in said if '@' not in k) != sorted(S.WINDOWS):
        sys.exit(f'STOPPED: {stills_json} does not hold the four windows')
    json.dump({**said, 'seed': facts['seed'], 'procedure': {'measure': 'mean linear luminance (assets-src/body-common/rim-proof.py, luminance)', 'cutL': R.CUT_L, 'stepL': STEP_L, 'clearL': CLEAR_L}},
              open(os.path.join(out, 'floors.json'), 'w'), indent=1)
    print(os.path.join(out, 'floors.json'))


def box_of(fig, size):
    """The box of a figure with MARGIN px round it, inside the strip."""
    cols, rows = np.where(fig.any(axis=0))[0], np.where(fig.any(axis=1))[0]
    return (max(0, int(cols[0]) - MARGIN), max(0, int(rows[0]) - MARGIN), min(size[0], int(cols[-1]) + 1 + MARGIN), min(size[1], int(rows[-1]) + 1 + MARGIN))


def big(im):
    return im.resize((im.width * BIG, im.height * BIG), Image.NEAREST)


def row_of(cells):
    h = max(c.height for c in cells)
    out = Image.new('RGB', (sum(c.width for c in cells) + PAD * (len(cells) - 1), h), (0, 0, 0))
    x = 0
    for c in cells:
        out.paste(c, (x, (h - c.height) // 2))
        x += c.width + PAD
    return out


def stack(rows):
    out = Image.new('RGB', (max(r.width for r in rows) + 2 * PAD, sum(r.height for r in rows) + PAD * (len(rows) + 1)), (0, 0, 0))
    y = PAD
    for r in rows:
        out.paste(r, (PAD, y))
        y += r.height + PAD
    return out


def sheet(folder, stills_dir):
    facts = json.load(open(os.path.join(stills_dir, 'RIM.json')))
    fl = json.load(open(os.path.join(folder, 'floors.json')))
    data = settings()
    lines = json.load(open(os.path.join(ROOT, 'src', 'world', 'bodies', 'plan-lines.json')))['values']
    NAMES = ('elite_rim_gold_px', 'elite_rim_dark_px', 'veteran_ring_light_px', 'veteran_ring_dark_px', 'veteran_ring_phone_width_px')
    for k in NAMES:   # the data's name and the plan's line say one value (O173)
        if data[k]['value'] != lines[k]['value']:
            sys.exit(f"STOPPED: {k} is {data[k]['value']} in src/data/settings.json and {lines[k]['value']} on the plan's line")
    px = lambda k: data[k]['value']
    most = data['boss_camera_max_zoom_out']['value']
    stills = facts['stills']

    def one(w, part, kind, floor=None, zoomed=False):
        got = [s for s in stills if s['window'] == w and s['part'] == part and s['kind'] == kind and s['floor'] == floor and bool(s.get('zoomed')) == zoomed]
        if len(got) != 1:
            sys.exit(f'STOPPED: RIM.json holds {len(got)} strips of {part}, {kind}, {floor}, {w}{", zoomed" if zoomed else ""}')
        if got[0]['relay'] is not None and not got[0]['moved'] > 0:
            sys.exit(f'STOPPED: the page moved no line in the strip {got[0]["file"]}')
        return got[0], Image.open(os.path.join(ROOT, got[0]['file'])).convert('RGB')
    ground = lambda s: ((s['ground'] >> 16) & 255, (s['ground'] >> 8) & 255, s['ground'] & 255)

    def figures(w, part, kinds, zoomed=False):
        e = {}
        for kind in kinds:
            s, im = one(w, part, kind, None, zoomed)
            e[kind] = R.figure(im, ground=ground(s))
        return e

    def lines_of(e, what, letter=False):
        m = {
            'rim': {'gold': R.band(e['bare'], e['gold']), 'dark': R.one_width(e['gold'], e['built'], f'{what}: the rim\'s dark')},
            'ring': {'light': R.one_width(e['built'], e['veteran-light'], f"{what}: the ring's light"), 'dark': R.one_width(e['veteran-light'], e['veteran'], f"{what}: the ring's dark")},
            'figureWidePx': {k: R.extent(e[k])[1] - R.extent(e[k])[0] + 1 for k in ('bare', 'built', 'veteran')},
        }
        if letter:
            m['letter'] = {'light': R.one_width(e['built'], e['veteran-letter-light'], f"{what}: the letter's light"), 'dark': R.one_width(e['veteran-letter-light'], e['veteran-letter'], f"{what}: the letter's dark")}
            m['figureWidePx']['letter'] = R.extent(e['veteran-letter'])[1] - R.extent(e['veteran-letter'])[0] + 1
        return m

    def held(m, what):
        """The built lines are the plan's px: the rim's, and the ring's band for band as the rim's."""
        stops = [
            (m['rim']['gold']['median'] != px('elite_rim_gold_px'), f"the built gold measures {m['rim']['gold']['median']} px all round (median), the plan says {px('elite_rim_gold_px')}"),
            (m['rim']['dark'] != px('elite_rim_dark_px'), f"the built dark measures {m['rim']['dark']} px, the plan says {px('elite_rim_dark_px')}"),
            (m['ring']['light'] != px('veteran_ring_light_px'), f"the built ring's light measures {m['ring']['light']} px, the plan says {px('veteran_ring_light_px')}"),
            (m['ring']['dark'] != px('veteran_ring_dark_px'), f"the built ring's dark measures {m['ring']['dark']} px, the plan says {px('veteran_ring_dark_px')}"),
            (m['ring']['light'] != m['rim']['gold']['median'] or m['ring']['dark'] != m['rim']['dark'], f"the ring ({m['ring']['light']} and {m['ring']['dark']} px) is not the rim's widths band for band ({m['rim']['gold']['median']:g} and {m['rim']['dark']})"),
        ]
        for bad, why in stops:
            if bad:
                sys.exit(f'STOPPED, no sheet written: {what}: {why}')

    def on_floor(w, part, kind, e, what, zoomed=False):
        """A cell on the floor, proved to carry the measured figure: the same topmost pixel as on the flat ground."""
        s, im = one(w, part, kind, FLOOR, zoomed)
        under = R.under_of(fl[f'{w}@zoom' if zoomed else w][FLOOR]['file'], im.size)
        got, want = R.extent(R.figure(im, under=under))[2], R.extent(e[kind])[2]
        if got != want:
            sys.exit(f"STOPPED, no sheet written: {what}, {kind} on the floor: the figure's top is at row {got}, on the flat ground at row {want}")
        return im

    KINDS = ('built', 'bare', 'gold', 'veteran', 'veteran-light', 'veteran-letter', 'veteran-letter-light')
    measures, cells_100, cells_big = {}, {}, {}
    for w, shown in S.WINDOWS.items():
        measures[w] = {}
        for part, name in ELITES.items():
            what = f'{name}, {shown}'
            e = figures(w, part, KINDS)
            m = lines_of(e, what, letter=True)
            held(m, what)
            s = one(w, part, 'veteran')[0]
            k = s['windowWidthPx'] / px('veteran_ring_phone_width_px')
            m['lettersSum'] = {'light': max(px('veteran_ring_light_px'), int(np.ceil(px('veteran_ring_light_px') * k))), 'dark': max(px('veteran_ring_dark_px'), int(np.ceil(px('veteran_ring_dark_px') * k)))}
            if m['letter'] != m['lettersSum']:
                sys.exit(f"STOPPED, no sheet written: {what}: the letter's ring as the page laid it measures {m['letter']}, the letter's sum gives {m['lettersSum']}")
            measures[w][part] = m
            print(f"MEASURED {what} ({s['pxPerL']:.2f} px a L, zoom {S.number(s['zoom'])}): RIM gold {m['rim']['gold']['median']:g} px (median; least {m['rim']['gold']['least']:g}), dark {m['rim']['dark']} px; "
                  f"RING AS BUILT {m['ring']['light']} px light and {m['ring']['dark']} px dark; THE LETTER'S RING, laid by the page, {m['letter']['light']} and {m['letter']['dark']} px. "
                  f"The figure is {m['figureWidePx']['bare']} px wide bare, {m['figureWidePx']['built']} with the rim, {m['figureWidePx']['veteran']} with the built ring, {m['figureWidePx']['letter']} with the letter's.")
            if w not in SHEET_WINDOWS:
                continue
            if m['letter'] == m['ring']:
                sys.exit(f'STOPPED, no sheet written: {what}: the letter gives the built widths here, the sheet claims two')
            pair = [on_floor(w, part, kind, e, what) for kind in ('veteran', 'veteran-letter')]
            differ.must_differ(pair[0], pair[1], f"{what}, on land 1's floor: the ring as built and the letter's ring")
            # where the two cells part reaches as far left, right and up as the measured letter's ring (the shadow and the body are one in both)
            got = R.extent(R.figure(pair[1], under=pair[0]))
            if got != R.extent(e['veteran-letter']):
                sys.exit(f"STOPPED, no sheet written: {what}, on the floor: the two cells part out to {got} (left, right, top), the measured letter's ring reaches {R.extent(e['veteran-letter'])}")
            # the crops: the letter's figure and its shadow with MARGIN px round them, the same box for both
            box = box_of(R.figure(pair[1], under=R.under_of(fl[w][FLOOR]['file'], pair[1].size)), pair[1].size)
            cells_100.setdefault(w, []).extend(pair)
            cells_big.setdefault(w, []).extend(big(c.crop(box)) for c in pair)

    # ---- sheet 1, for Brandon: the ring as built beside the letter's, on land 1's floor ----
    names = list(ELITES.values())
    first = measures[SHEET_WINDOWS[0]][next(iter(ELITES))]
    scale_of = lambda w, zoomed=False: S.scale([s for s in stills if s['window'] == w and bool(s.get('zoomed')) == zoomed])
    same = lambda pick, wins=S.WINDOWS: ', '.join(f"{S.WINDOWS[w]} {' and '.join(sorted({str(pick(measures[w][p])) for p in ELITES}))}" for w in wins)
    both = lambda d: f"{d['light']} + {d['dark']}"
    f0 = fl[SHEET_WINDOWS[0]][FLOOR]
    rows = []
    for w in SHEET_WINDOWS:
        rows += [row_of(cells_100[w]), row_of(cells_big[w])]
    title = (f"The veteran's ring AS BUILT ({both(first['ring'])} px, the rim's own widths) beside the ring by the plan's letter ({both(first['letter'])} px, NOT BUILT), "
             f"on the wide window and the iPad, on land 1's own floor, at 100 and at {BIG}00 percent")
    words = [
        'ROWS, top to bottom: ' + '; '.join(f"{S.WINDOWS[w]} ({scale_of(w)}) at 100 percent (one pixel of the sheet is one device pixel of that window), then the same four at {BIG}00 percent, nearest pixel, cut to the figure" for w in SHEET_WINDOWS) + '.',
        f"COLUMNS, left to right, in every row: {names[0]} as a veteran with its ring AS BUILT; the same with the ring by the LETTER; {names[1]} as a veteran with its ring AS BUILT; the same with the ring by the LETTER.",
        f"BUILT: the body at its first idle key, its outline pair, its shadow, its rim ({px('elite_rim_gold_px')} px gold, {px('elite_rim_dark_px')} px dark; game-plan/LEAD-RULINGS.md l.{lines['elite_rim_gold_px']['line']}) and, in the columns AS BUILT, "
        f"its veteran's ring at the rim's own widths ({px('veteran_ring_light_px')} px light, {px('veteran_ring_dark_px')} px dark in every window: the manager's ruling, work/manager/BUILD-46.md, 12 (b); kit/addenda/020-the-veterans-ring.md, rule 1), "
        f"drawn by the game's own painter on the bodies' proof page, the body alone, at the window's px a L.",
        f"NOT BUILT INTO THE GAME: the ring by the letter of game-plan/LEAD-RULINGS.md l.{lines['veteran_ring_light_px']['line']} (the phone's px times the screen's width over {px('veteran_ring_phone_width_px')}, rounded up; it was built until this tree) "
        f"is laid by the proof page's hand: it moves the painter's two ring lines out; the game's painter is not touched. No level of land 1 makes a veteran (from level {data['elite_veteran_from_level']['value']} on): the page flags the elite a veteran.",
        f"THE FLOOR is the built level's own: a cut of the game's own window at the run's first tick (seed {fl['seed']}, no body on the field), clear of the knight; of {f0['cuts']} cuts on the wide window the palest "
        f"(mean linear luminance {f0['luminance']:.4f}; the darkest {f0['darkestLuminance']:.4f}), each window's own still at its own px a L.",
        f"MEASURED on drawn strips of the same bodies on flat ground with the shadow left out, before this sheet was written (how far the figure's outermost pixel moves out when a line is drawn; left, right and upward agree): "
        f"the ring AS BUILT, light + dark in device px: {same(lambda m: both(m['ring']))}. The LETTER'S ring as the page laid it: {same(lambda m: both(m['letter']), SHEET_WINDOWS)}. "
        f"The rim: gold {same(lambda m: format(m['rim']['gold']['median'], 'g'))} px (median all round), dark {same(lambda m: m['rim']['dark'])} px. "
        f"Figure's width in px, with the built ring and with the letter's: " + '; '.join(f"{n} {', '.join(f'{S.WINDOWS[w]} {measures[w][p]['figureWidePx']['veteran']} and {measures[w][p]['figureWidePx']['letter']}' for w in SHEET_WINDOWS)}" for p, n in ELITES.items()) + '. '
        f"Each cell AS BUILT differs from the LETTER'S cell beside it (body-common/differ.py), and where the two part reaches as far left, right and up as the measured letter's ring.",
    ]
    out = S.legend(stack(rows), title, words)
    os.makedirs(PROOF, exist_ok=True)
    for old in os.listdir(PROOF):
        if old.startswith("Dusk Knight - Veteran ring as built beside the letter") or old.startswith("Dusk Knight - Veteran in a ring's zoom"):
            os.remove(os.path.join(PROOF, old))
    paths = [os.path.join(PROOF, f"Dusk Knight - Veteran ring as built beside the letter's, wide window and iPad at 100 and {BIG}00 percent, land 1's floor - {out.width}x{out.height}.jpg")]
    S.write(out, paths[0], fine=True)

    # ---- sheet 2: the veteran at the px a L of a ring's zoom on the wide window ----
    w, shown = ZOOM_WINDOW, S.WINDOWS[ZOOM_WINDOW]
    # what the page's own ride of the level read of the rules' camera (still.mjs --probe, PROBE.json): said as it was read
    probe = json.load(open(os.path.join(stills_dir, 'PROBE.json')))
    secs = [p for p in probe['seconds'] if p['window'] == w]
    if probe['seed'] != SEED or not secs:
        sys.exit(f"STOPPED: PROBE.json is of the seed {probe['seed']} with {len(secs)} seconds of the {shown} window; ride it with --seed {SEED} --windows {w} --meet --probe <seconds>")
    zooms = sorted({round(p['zoom'], 3) for p in secs})
    lone = [p for p in secs if p['enemies'] == 1]
    with_elite = [p for p in secs if p['zoom'] > 1 and p['elitesInView'] > 0]
    if with_elite:
        sys.exit(f"STOPPED, no sheet written: the ride holds an elite in the view at a zoom over 1 at {with_elite[0]['clockS']:.0f} s: take the still of the game's own window there")
    ride = (f"in the page's ride of level 1 on the {shown} window ({'the meeting rider kept alive' if probe['keptAlive'] else 'the round rider'}, seed {probe['seed']}), at the {len(secs)} seconds asked "
            f"from {min(p['clockS'] for p in secs):.0f} s to {max(p['clockS'] for p in secs):.0f} s the rules' zoom read {' and '.join(f'{z:.3f}' for z in zooms)}"
            + (f", and at {len(lone)} of them (from {min(p['clockS'] for p in lone):.0f} s) the field held one body alone and no elite in the view" if lone and all(p['elitesInView'] == 0 for p in lone) else '')
            + ': no moment was found where an elite stands in a zoomed view.')
    far, near_cells, far_cells, crops = {}, [], [], []
    for part, name in ELITES.items():
        what = f"{name}, {shown} at the ring's zoom"
        ez = figures(w, part, ('built', 'bare', 'gold', 'veteran', 'veteran-light'), zoomed=True)
        mz = lines_of(ez, what)
        held(mz, what)
        s = one(w, part, 'veteran', None, True)[0]
        if abs(s['zoom'] - most) > 1e-9 or abs(s['pxPerL'] * most - s['basePxPerL']) > 1e-6:
            sys.exit(f"STOPPED, no sheet written: {what}: the strip is at zoom {s['zoom']} and {s['pxPerL']} px a L, the plan's most is {most}")
        far[part] = mz
        e1 = figures(w, part, ('veteran',))
        near, zoomed = on_floor(w, part, 'veteran', e1, f'{name}, {shown}'), on_floor(w, part, 'veteran', ez, what, zoomed=True)
        n1, nz = measures[w][part]['figureWidePx'], mz['figureWidePx']
        # the body is drawn smaller by the zoom, its lines are not: the bare figure's width shrinks to within a px of its share, the lines stay the plan's px
        if abs(nz['bare'] - n1['bare'] / most) > 1.5:
            sys.exit(f"STOPPED, no sheet written: {what}: the bare figure is {nz['bare']} px wide, at zoom 1.00 {n1['bare']}: not smaller by the zoom {most}")
        print(f"MEASURED {what} ({s['pxPerL']:.2f} px a L, zoom {S.number(s['zoom'])}): RIM gold {mz['rim']['gold']['median']:g} px (median; least {mz['rim']['gold']['least']:g}), dark {mz['rim']['dark']} px; RING {mz['ring']['light']} px light and {mz['ring']['dark']} px dark. "
              f"The figure is {nz['bare']} px wide bare ({n1['bare']} at zoom 1.00), {nz['built']} with the rim ({n1['built']}), {nz['veteran']} with the ring ({n1['veteran']}).")
        print(f"MEASURED {name}, {shown}: the cell at the ring's zoom is {zoomed.width}x{zoomed.height}, at zoom 1.00 {near.width}x{near.height}")
        if zoomed.size == near.size:
            differ.must_differ(zoomed, near, f"{name}, {shown}: at the ring's zoom and at zoom 1.00")
        far_cells.append(zoomed)
        near_cells.append(near)
        bz = box_of(R.figure(zoomed, under=R.under_of(fl[f'{w}@zoom'][FLOOR]['file'], zoomed.size)), zoomed.size)
        b1 = box_of(R.figure(near, under=R.under_of(fl[w][FLOOR]['file'], near.size)), near.size)
        crops += [big(zoomed.crop(bz)), big(near.crop(b1))]
    zs = [s for s in stills if s['window'] == w and s.get('zoomed')]
    fz = fl[f'{w}@zoom'][FLOOR]
    title = (f"The veteran at the px a L of a ring's zoom of {S.number(most)} on the wide window ({zs[0]['pxPerL']:.2f} px a L), beside the same at zoom 1.00, on land 1's own floor, at 100 and at {BIG}00 percent")
    words = [
        f"ROW 1, at 100 percent of the wide window, left to right: {names[0]} as a veteran at the ring's zoom ({scale_of(w, True)}); the same at zoom 1.00 ({scale_of(w)}); {names[1]} at the ring's zoom; the same at zoom 1.00. "
        f"ROW 2: the same four at {BIG}00 percent, nearest pixel, cut to the figure.",
        f"WHAT THIS IS: the body alone, drawn by the game's own painter on the bodies' proof page at the px a L the rules' camera gives when it zooms out the most in a fight's ring (the plan's boss_camera_max_zoom_out, {S.number(most)}; src/sim/rider/index.ts, ringFit). "
        f"It is NOT a still of a fight: {ride} "
        f"No level of land 1 makes a veteran (from level {data['elite_veteran_from_level']['value']} on): the page flags the elite a veteran.",
        f"BUILT: every figure: body, outline pair, shadow, rim and veteran's ring by the game's own painter of this tree, its lines untouched. THE FLOOR: the built level's own, the cut of the wide window's still at the run's first tick; "
        f"for the ring's zoom the same cut scaled to {fz['pxPerL']:.2f} px a L (Lanczos: not the game's own draw of its floor at that zoom).",
        f"MEASURED on drawn strips of the same bodies on flat ground with the shadow left out, before this sheet was written: at the ring's zoom the rim is "
        + ' and '.join(sorted({f"{far[p]['rim']['gold']['median']:g} px gold (median all round; least {far[p]['rim']['gold']['least']:g}) + {far[p]['rim']['dark']} px dark" for p in ELITES}))
        + ' and the ring ' + ' and '.join(sorted({both(far[p]['ring']) for p in ELITES})) + " px light + dark, in device px: the widths of zoom 1.00, while the body is drawn smaller: "
        + '; '.join(f"{n} {far[p]['figureWidePx']['bare']} px wide bare ({measures[w][p]['figureWidePx']['bare']} at zoom 1.00), {far[p]['figureWidePx']['veteran']} with rim and ring ({measures[w][p]['figureWidePx']['veteran']})" for p, n in ELITES.items()) + '.',
    ]
    out2 = S.legend(stack([row_of([c for pair in zip(far_cells, near_cells) for c in pair]), row_of(crops)]), title, words)
    paths.append(os.path.join(PROOF, f"Dusk Knight - Veteran in a ring's zoom of {S.number(most)} beside zoom 1.00, wide window at 100 and {BIG}00 percent, land 1's floor - {out2.width}x{out2.height}.jpg"))
    S.write(out2, paths[1], fine=True)

    json.dump({'tree': S.tree(), 'seed': fl['seed'], 'plan': {k: {'value': data[k]['value'], 'line': lines[k]['line'], 'file': lines[k].get('file')} for k in NAMES}, 'mostZoom': most, 'faintOf255': R.FAINT,
               'floors': {k: v for k, v in fl.items() if k not in ('procedure', 'seed')}, 'procedure': fl['procedure'],
               'windows': {w: {'pxPerL': one(w, next(iter(ELITES)), 'veteran')[0]['pxPerL'], 'zoom': one(w, next(iter(ELITES)), 'veteran')[0]['zoom'], 'bodies': measures[w]} for w in S.WINDOWS},
               'ringsZoom': {'window': ZOOM_WINDOW, 'pxPerL': zs[0]['pxPerL'], 'zoom': most, 'bodies': far, 'ride': {'seed': probe['seed'], 'rider': probe['rider'], 'keptAlive': probe['keptAlive'], 'seconds': secs}},
               'stills': [{k: s[k] for k in ('file', 'window', 'part', 'kind', 'floor', 'zoomed', 'relay', 'moved', 'width', 'height', 'pxPerL', 'zoom', 'sha256')} for s in stills]},
              open(os.path.join(PROOF, 'ring-measures.json'), 'w'), indent=1)
    for p in paths:
        print(f'{os.path.basename(p)}  {os.path.getsize(p)} bytes  sha256 {hashlib.sha256(open(p, "rb").read()).hexdigest()}')


if __name__ == '__main__':
    if len(sys.argv) >= 4 and sys.argv[1] == 'floors':
        floors(sys.argv[2], sys.argv[3])
    elif len(sys.argv) >= 3 and sys.argv[1] == 'sheet':
        sheet(sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else os.path.join(ROOT, 'out', 'work', 'bodies'))
    else:
        sys.exit(__doc__)
