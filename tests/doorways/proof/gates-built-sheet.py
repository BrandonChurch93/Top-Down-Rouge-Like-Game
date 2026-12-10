#!/usr/bin/env python3
"""K1, the lead's order pr24 (2) (Dec 10, 2026, 1:53 AM MT; the main named in pr32, 5:43 AM MT): THE TWO GATES OF LAND 1
ON THE BUILT SITE IN THE FOUR WINDOWS, with the interface and without it, one sheet. A working look. NOTHING OF THE
GAME MOVES BY THIS SHEET and no file of another owner is changed: the stills are made by the floors builder's tool as it
stands (tests/world/floors/dev/game-still.mjs: the built site, dist/, read through window.showcase alone).

  npm run build
  node tests/world/floors/dev/game-still.mjs --level LA1.3 --windows <window> --in 2.4 --wait <s> --interface off [--lower] --out <folder>
  python3 tests/doorways/proof/gates-built-sheet.py <picked.json> "<the main, in words>" <the faults' file>

<picked.json> names, for each gate and window, the folder of the stills taken (its FACTS.json) and is written by the
one who rode (the record says how). This script changes no pixel of a still but the whole window's reducing (said on
its label), and the JPEG's own loss (its quality is written on the sheet).

IT PROVES BEFORE IT WRITES, for each gate and window, ON THE STILLS (PNG):
  - each still is the picture its FACTS name (sha256) and has the window's size; the still with the interface and the
    still without it are of one tick of one ride;
  - THE STILL IS NOT TAKEN UNDER THE SHAKE OF A HIT, as far as the built page lets it be known: the built page gives no
    call that reads the scene's shake, so it is NOT READ. What is read is the tick of the knight's last hit taken (the
    state's safetyUntil less the data's safety_after_hit_s) and the still lies as many ticks after it as the scene's
    shake needs to end from its ceiling (the data's camera_shake_decay_s and camera_shake_trauma_max, the scene's own
    end share in src/scenes/level/standin-style.ts, the scene's own arithmetic in src/scenes/level/model.ts; asserted).
    The data gives the knight's own weapon hits a shake of 0 (asserted), and a boss's slam is not in this ride;
  - THE GATE IS READ BACK FROM THE DRAWN PICTURE and not from the state alone: the px of the gate's iron (blue-grey,
    IRON) are counted in a box about the place the state gives the gate; those in the box are at least TIMES those in
    the two bands of the box's breadth beside it (asserted); the iron's rows are grown from the row that holds the most of it (a rail)
    while a row of COLUMN px of iron lies within GAP rows, and its first and last column found in those rows; the iron stands whole inside the window (no column and no row of it on the window's edge;
    asserted);
  - the still with the interface differs from the still without it (asserted); how many px of the window differ, how
    many of the px of the iron's box differ (what of the gate the interface lies over) and how many rows lie between
    the iron and the nearest px of the interface over or under it in the iron's own columns, and how many columns of the
    window the interface changes in the iron's own rows (what of the wall beside the gate it lies over).
It writes gates-built-sheet.json beside itself."""
import hashlib, json, os, re, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
WINDOWS = ('wide', 'ipad', 'phoneUpright', 'phoneSideways')
NAME = {'wide': 'THE WIDE WINDOW', 'ipad': 'THE IPAD', 'phoneUpright': 'THE UPRIGHT PHONE', 'phoneSideways': 'THE SIDEWAYS PHONE'}
GATES = ('upper', 'lower')
WORD = {'upper': 'THE UPPER GATE (the wall of the least y)', 'lower': 'THE LOWER GATE (the wall of the greater y)'}
# The script's own frames and bounds, in px, in L of the still or as shares: none a number of the game.
FIT = (600, 560)                    # the whole window is reduced to fit this
CUT = (720, 560)                    # the cut about the gate at true size
BOX_L = (1.3, 1.7, 0.45)            # the box read for iron: this far to each side of the gate's place, this far over it and under it, in L of the still
IRON = {'under': 150, 'bluer': 10}  # of 255: a px whose mean is under this, its blue this much over its red and not under its green, is iron
TIMES = 3.0                         # the iron in the box is this many times the iron in the two bands beside it
COLUMN = 8                          # px of iron in a column or a row for it to count as iron
LINES = 4                           # the lines of words a row may take over its pictures
GAP = 3                             # rows: the iron's rows are grown over a gap of no more rows than this
QUALITY = (90, 86, 82, 78, 74, 70)  # the JPEG's quality: the first that keeps the sheet under LIMIT
LIMIT = 3_000_000
INK, PAPER, RULE, FAULT = (232, 228, 218), (22, 22, 26), (92, 92, 100), (240, 178, 96)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'


def font(size, bold=False): return ImageFont.truetype(BOLD if bold else FONT, size)


def sha_of(path): return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def found(o, key):
    if isinstance(o, dict):
        if key in o and isinstance(o[key], dict) and 'value' in o[key]: return o[key]['value']
        for v in o.values():
            r = found(v, key)
            if r is not None: return r
    return None


def shake_numbers():
    """The ticks a shake needs to end from its ceiling, by the scene's own arithmetic, and the ticks of the safety after a hit."""
    settings = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))
    views = json.load(open(os.path.join(ROOT, 'src/data/views.json')))
    decay, safe_s = found(settings, 'camera_shake_decay_s'), found(settings, 'safety_after_hit_s')
    ceiling = found(views, 'camera_shake_trauma_max')
    light = (found(views, 'camera_shake_light_hit_min_L'), found(views, 'camera_shake_light_hit_max_L'))
    end = float(re.search(r'endShare:\s*([0-9.]+)', open(os.path.join(ROOT, 'src/scenes/level/standin-style.ts')).read()).group(1))
    return {'stepHz': found(settings, 'sim_step_hz'), 'decayS': decay, 'safeS': safe_s, 'ceiling': ceiling, 'light': light, 'endShare': end}


def ticks_at(seconds, hz): return (round(seconds * 1000) * hz + 999) // 1000   # src/sim/contract/ticks.ts, ticksAtRate


def quiet_ticks(n, hz):
    life = ticks_at(n['decayS'], hz); keeps = 1 - 1 / life
    t, ticks = n['ceiling'], 0
    while t >= n['endShare']: t *= keeps; ticks += 1
    return ticks


def one(folder, window, gate, hz, n, quiet):
    facts = json.load(open(os.path.join(ROOT, folder, 'FACTS.json')))
    rows = [s for s in facts['stills'] if s['window'] == window]
    assert len(rows) == 2, (gate, window, 'two stills, with the interface and without')
    s = [r for r in rows if r['interface']][0]; plain = [r for r in rows if not r['interface']][0]
    pics = {}
    for key, row in (('with', s), ('without', plain)):
        path = os.path.join(ROOT, folder, row['file'])
        assert sha_of(path) == row['sha256'], (gate, window, key, 'the still is not the picture the facts name')
        pics[key] = Image.open(path).convert('RGB')
        assert pics[key].size == (row['width'], row['height']), (gate, window, key, 'the size')
    for key in ('tick', 'hp', 'safetyUntil', 'rider', 'view', 'gates'): assert s[key] == plain[key], (gate, window, key, 'the two stills are not of one tick of one ride')
    assert s['runEnd'] is None and s['end'] == 'reached' and s['overlay'] is None, (gate, window, 'the ride stands at its goal, the run not over, no overlay open')
    W, H = pics['with'].size
    safe = round(n['safeS'] * hz)
    since = None if s['safetyUntil'] == 0 else s['tick'] - (s['safetyUntil'] - safe)
    assert since is None or since >= quiet, (gate, window, since, quiet, 'the still lies under the shake of a hit')
    # The gate's place by the state (STATED) in px of the still: the window is the view, stretched to it.
    v = s['view']; want = min if gate == 'upper' else max
    g = want([x for x in s['gates'] if x['x'] == 0], key=lambda x: x['y'])
    assert (g['y'] < 0) == (gate == 'upper'), (gate, window, 'the gate asked for is in the state')
    ppl = W / v['w']; assert abs(ppl - H / v['h']) < 0.01, (gate, window, 'one length is as many px across as down')
    cx, cy = (g['x'] - (v['x'] - v['w'] / 2)) * ppl, (g['y'] - (v['y'] - v['h'] / 2)) * ppl
    x0, x1 = int(round(cx - BOX_L[0] * ppl)), int(round(cx + BOX_L[0] * ppl))
    y0, y1 = max(0, int(round(cy - BOX_L[1] * ppl))), min(H, int(round(cy + BOX_L[2] * ppl)))
    out = {'gate': gate, 'window': window, 'folder': folder, 'made': facts['made'], 'browser': facts['browser'], 'drawing': facts['drawing'],
           'size': [W, H], 'tick': s['tick'], 'hp': s['hp'], 'enemies': s['enemies'], 'ticksSinceTheLastHit': since, 'layout': s['layout'], 'view': v,
           'gateByTheState': g, 'gatePx': [round(cx, 1), round(cy, 1)], 'pxOfALength': round(ppl, 2), 'box': [x0, y0, x1, y1],
           'stills': {'with': {'file': s['file'], 'sha256': s['sha256']}, 'without': {'file': plain['file'], 'sha256': plain['sha256']}}}
    a = {k: np.asarray(p).astype(np.int16) for k, p in pics.items()}
    for key in ('with', 'without'):
        im = a[key]; r, gr, b = im[..., 0], im[..., 1], im[..., 2]
        iron = (im.mean(2) < IRON['under']) & (b - r >= IRON['bluer']) & (b >= gr)
        inside = int(iron[y0:y1, x0:x1].sum()); wide = x1 - x0
        beside = int(iron[y0:y1, max(0, x0 - wide // 2):x0].sum() + iron[y0:y1, x1:min(W, x1 + wide // 2)].sum())
        m = {'ironInTheBox': inside, 'ironBeside': beside}
        if key == 'without':
            assert inside >= TIMES * max(beside, 1), (gate, window, inside, beside, 'the iron of the gate is not where the state says the gate is')
            # The iron's rows: grown from the row that holds the most of it (a rail) while a row of iron lies within GAP rows
            # (what is iron-coloured and stands apart over the gate, a stone beyond the wall, is not the gate's).
            per = iron[y0:y1, x0:x1].sum(1); peak = int(per.argmax()); lo = hi = peak
            while True:
                nxt = [k for k in range(max(0, lo - GAP), lo) if per[k] >= COLUMN]
                if not nxt: break
                lo = min(nxt)
            while True:
                nxt = [k for k in range(hi + 1, min(len(per), hi + 1 + GAP)) if per[k] >= COLUMN]
                if not nxt: break
                hi = max(nxt)
            cols = np.nonzero(iron[y0 + lo:y0 + hi + 1, x0:x1].sum(0) >= COLUMN)[0]
            bx = [x0 + int(cols.min()), y0 + lo, x0 + int(cols.max()) + 1, y0 + hi + 1]
            m['ironInItsRows'] = int(iron[bx[1]:bx[3], bx[0]:bx[2]].sum())
            assert bx[0] > 0 and bx[1] > 0 and bx[2] < W and bx[3] < H, (gate, window, bx, 'the iron stands on the window\'s edge')
            m['iron'] = bx; m['ironToTheWindowsEdgePx'] = bx[1] if gate == 'upper' else H - bx[3]
            m['ironMiddleLessTheStatesPx'] = round((bx[0] + bx[2]) / 2 - cx, 1)
        out[key] = m
    differ = (a['with'] != a['without']).any(2)
    assert differ.any(), (gate, window, 'the still with the interface is the still without it')
    bx = out['without']['iron']
    over = differ[bx[1]:bx[3], bx[0]:bx[2]]
    out['interface'] = {'pxOfTheWindow': int(differ.sum()), 'shareOfTheWindow': round(float(differ.mean()), 4),
                        'pxOfTheIronsBox': int(over.sum()), 'shareOfTheIronsBox': round(float(over.mean()), 4)}
    strip = differ[:, bx[0]:bx[2]].any(1)
    above = np.nonzero(strip[:bx[1]])[0]; below = np.nonzero(strip[bx[3]:])[0]
    out['interface']['rowsBetweenTheIronAndTheInterfaceOver'] = None if len(above) == 0 else int(bx[1] - 1 - above.max())
    out['interface']['rowsBetweenTheIronAndTheInterfaceUnder'] = None if len(below) == 0 else int(below.min())
    # What of the wall beside the gate the interface lies over: in the iron's rows, the columns the interface changes.
    band = differ[bx[1]:bx[3], :].any(0); left = np.nonzero(band[:bx[0]])[0]; right = np.nonzero(band[bx[2]:])[0]
    out['interface']['columnsOfItInTheIronsRows'] = int(band.sum())
    out['interface']['columnsBetweenTheIronAndItToTheLeft'] = None if len(left) == 0 else int(bx[0] - 1 - left.max())
    out['interface']['columnsBetweenTheIronAndItToTheRight'] = None if len(right) == 0 else int(right.min())
    return out, pics


def cut_box(m, W, H):
    cx, cy = m['gatePx']; w, h = min(CUT[0], W), min(CUT[1], H)
    x = int(round(min(max(cx - w / 2, 0), W - w))); y = int(round(min(max(cy - h * 0.62, 0), H - h)))
    return (x, y, x + w, y + h)


def wrap(draw, text, f, width):
    lines = []
    for para in text.split('\n'):
        line = ''
        for word in para.split(' '):
            trial = (line + ' ' + word).strip()
            if draw.textlength(trial, font=f) <= width or not line: line = trial
            else: lines.append(line); line = word
        lines.append(line)
    return lines


def main():
    picked = json.load(open(sys.argv[1])); main_word = sys.argv[2]; faults = open(sys.argv[3]).read().strip().split('\n')
    n = shake_numbers(); hz = n['stepHz']
    assert n['light'] == (0, 0) or n['light'] == [0, 0], ('the knight\'s own weapon hits shake the picture: this script does not know of them', n['light'])
    quiet = quiet_ticks(n, hz)
    rows = []
    for gate in GATES:
        for window in WINDOWS:
            p = picked['picked'][f'{gate}/{window}']
            m, pics = one(p['dir'], window, gate, hz, n, quiet); m['wait'] = p['wait']
            rows.append((m, pics))
    for a in range(len(rows)):
        for b in range(a + 1, len(rows)):
            assert rows[a][0]['stills']['with']['sha256'] != rows[b][0]['stills']['with']['sha256'], 'two rows show one still'
    pad, cap = 24, 22
    width = pad + FIT[0] + pad + CUT[0] + pad + CUT[0] + pad
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    f_title, f_head, f_text, f_small = font(34, True), font(22, True), font(19), font(17)
    head = [
        ('t', 'The two gates of land 1 on the BUILT site, LA1.3, the four windows, with the interface and without it'),
        ('h', f'A WORKING LOOK, {main_word}. Asked by the lead (pr24 (2)); row O1311\'s last part ("the game\'s own page"). K1, the sandbox prober.'),
        ('p', 'WHAT IT IS: stills of the built site (npm run build, dist/) taken through window.showcase by the floors builder\'s tool as it stands '
              '(tests/world/floors/dev/game-still.mjs --level LA1.3 --in 2.4 --interface off, and --lower): the tool\'s own rider rides from the start to 2.4 L inside the wall and stands. '
              f'Browser {rows[0][0]["browser"]}, drawing {rows[0][0]["drawing"]}. LEFT: the whole window with the interface, reduced (the scale on its label). '
              'MIDDLE and RIGHT: the gate at TRUE SIZE (one px of the still is one px here), with the interface and without it, the same cut of the same tick. '
              'The thin frame in each is the iron as this script found it in the still without the interface.'),
        ('p', 'MEASURED (asserted by the script on the PNG stills): each still is the file its FACTS name (sha256) and has the window\'s size; the two stills of a row are of one tick; '
              f'the still lies {quiet} ticks or more after the knight\'s last hit taken (the ticks the scene\'s shake needs to end from its ceiling, by the data and the scene\'s own arithmetic; '
              'the data gives the knight\'s own weapon hits a shake of 0); the gate\'s iron is in the picture where the state says the gate is '
              f'({TIMES:g} times or more the iron-coloured px of the bands beside it) and stands whole inside the window; the px the interface changes, in the window and in the iron\'s box.'),
        ('p', 'NOT MEASURED: the shake itself (the built page gives no call that reads it; it is inferred from the ticks since a hit). A real card or a real device (software drawing). '
              'Motion, sound, a touch. The two side gates. Any other level or land. A window of another size. The ride is the tool\'s own and all four windows ride the cap row "computer" '
              '(the tool\'s default), so the phone\'s and the iPad\'s own rows of bodies are NOT shown. The place of the gate in px is the state\'s (STATED) checked against the iron found.'),
    ]
    head += [('f', 'WHAT A FRESH EYE WOULD FAULT:')] + [('fp', x) for x in faults]
    head += [('p', 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.')]
    laid, y = [], pad
    for kind, text in head:
        f = {'t': f_title, 'h': f_head, 'p': f_text, 'f': f_head, 'fp': f_text}[kind]
        for line in wrap(probe, text, f, width - 2 * pad):
            laid.append((y, line, f, FAULT if kind in ('f', 'fp') else INK)); y += int(f.size * 1.38)
        y += 10
    top = y + 6
    row_h = cap * (LINES + 1) + 14 + CUT[1] + cap + 8 + pad
    sheet = Image.new('RGB', (width, top + row_h * len(rows) + pad), PAPER)
    d = ImageDraw.Draw(sheet)
    for yy, line, f, ink in laid: d.text((pad, yy), line, font=f, fill=ink)
    for i, (m, pics) in enumerate(rows):
        y = top + i * row_h; W, H = m['size']
        d.line((pad, y, width - pad, y), fill=RULE, width=2)
        d.text((pad, y + 8), f'{WORD[m["gate"]]}, {NAME[m["window"]]} {W}x{H}', font=f_head, fill=INK)
        it, wo = m['interface'], m['without']
        since = 'no hit taken' if m['ticksSinceTheLastHit'] is None else f'{m["ticksSinceTheLastHit"]} ticks after the last hit taken'
        gap = it['rowsBetweenTheIronAndTheInterfaceOver'] if m['gate'] == 'upper' else it['rowsBetweenTheIronAndTheInterfaceUnder']
        side = 'over' if m['gate'] == 'upper' else 'under'
        l1 = (f'tick {m["tick"]} (the tool\'s --wait {m["wait"]:g}), {since}; hp {m["hp"]:.1f}; {m["enemies"]} enemies; layout {m["layout"]["family"]}, scale {m["layout"]["scale"]:g}; '
              f'{m["pxOfALength"]:g} px to a length; the gate by the state at px ({m["gatePx"][0]:.0f}, {m["gatePx"][1]:.0f}).')
        l2 = (f'IRON FOUND: columns {wo["iron"][0]} to {wo["iron"][2]}, rows {wo["iron"][1]} to {wo["iron"][3]} ({wo["ironInTheBox"]} px in the box, {wo["ironBeside"]} beside); its middle {wo["ironMiddleLessTheStatesPx"]:+g} px from the state\'s; '
              f'{wo["ironToTheWindowsEdgePx"]} px from the window\'s {"top" if m["gate"] == "upper" else "foot"}.')
        l3 = (f'THE INTERFACE changes {it["shareOfTheWindow"] * 100:.1f}% of the window\'s px and {it["pxOfTheIronsBox"]} px ({it["shareOfTheIronsBox"] * 100:.1f}%) of the iron\'s box; '
              + (f'no px of it {side} the iron in the iron\'s columns; ' if gap is None else f'{gap} rows lie between the iron and the nearest px of it {side} the iron, in the iron\'s columns; ')
              + (f'in the iron\'s rows it lies over no column of the window.' if it['columnsOfItInTheIronsRows'] == 0 else
                 f'in the iron\'s rows it lies over {it["columnsOfItInTheIronsRows"]} of the window\'s {W} columns'
                 + ('' if it['columnsBetweenTheIronAndItToTheLeft'] is None else f', the nearest {it["columnsBetweenTheIronAndItToTheLeft"]} px left of the iron')
                 + ('' if it['columnsBetweenTheIronAndItToTheRight'] is None else f', the nearest {it["columnsBetweenTheIronAndItToTheRight"]} px right of it') + '.'))
        lines = [x for line in (l1, l2, l3) for x in wrap(d, line, f_small, width - 2 * pad)]
        assert len(lines) <= LINES, (m['gate'], m['window'], len(lines), 'the row\'s words do not fit its lines')
        for k, line in enumerate(lines): d.text((pad, y + 8 + cap + 8 + k * cap), line, font=f_small, fill=INK)
        py = y + cap * (LINES + 1) + 14
        scale = min(FIT[0] / W, FIT[1] / H)
        small = pics['with'].resize((round(W * scale), round(H * scale)), Image.LANCZOS)
        sheet.paste(small, (pad, py))
        d.text((pad, py + CUT[1] + 4), f'the whole window WITH the interface, x{scale:.3f}; white: the cut', font=f_small, fill=INK)
        box = cut_box(m, W, H); m['cut'] = list(box)
        b = wo['iron']
        d.rectangle((pad + b[0] * scale, py + b[1] * scale, pad + b[2] * scale, py + b[3] * scale), outline=FAULT, width=1)
        d.rectangle((pad + box[0] * scale, py + box[1] * scale, pad + box[2] * scale - 1, py + box[3] * scale - 1), outline=INK, width=1)
        for k, key in enumerate(('with', 'without')):
            px = pad + FIT[0] + pad + k * (CUT[0] + pad)
            sheet.paste(pics[key].crop(box), (px, py))
            d.rectangle((px + b[0] - box[0] - 2, py + b[1] - box[1] - 2, px + b[2] - box[0] + 1, py + b[3] - box[1] + 1), outline=FAULT, width=1)
            d.text((px, py + CUT[1] + 4), f'{"WITH the interface" if key == "with" else "WITHOUT the interface"}, true size, px ({box[0]}, {box[1]}) to ({box[2]}, {box[3]})', font=f_small, fill=INK)
    mark = 'The two gates of land 1 on the built site, LA1.3, the four windows, with the interface and without it'
    for old in os.listdir(HERE):
        if old.startswith(f'Dusk Knight - Working - {mark}'): os.remove(os.path.join(HERE, old))
    name = f'Dusk Knight - Working - {mark}, {main_word} - {sheet.size[0]}x{sheet.size[1]}.jpg'
    path = os.path.join(HERE, name)
    for q in QUALITY:
        sheet.save(path, quality=q, optimize=True)
        if os.path.getsize(path) < LIMIT: break
    assert os.path.getsize(path) < LIMIT, (os.path.getsize(path), 'the sheet is over the limit at the least quality')
    facts = {'sheet': name, 'bytes': os.path.getsize(path), 'sha256': sha_of(path), 'jpegQuality': q, 'main': main_word,
             'shake': {**n, 'ticksToEndFromTheCeiling': quiet, 'ticksOfTheSafetyAfterAHit': round(n['safeS'] * hz)},
             'frames': {'fit': FIT, 'cut': CUT, 'boxL': BOX_L, 'iron': IRON, 'times': TIMES, 'column': COLUMN, 'gap': GAP},
             'rows': [m for m, _ in rows], 'faults': faults}
    json.dump(facts, open(os.path.join(HERE, 'gates-built-sheet.json'), 'w'), indent=1); open(os.path.join(HERE, 'gates-built-sheet.json'), 'a').write('\n')
    print(name, os.path.getsize(path), 'bytes, quality', q)
    for m, _ in rows:
        print(m['gate'], m['window'], 'tick', m['tick'], 'since', m['ticksSinceTheLastHit'], 'iron', m['without']['iron'], 'edge', m['without']['ironToTheWindowsEdgePx'], 'mid', m['without']['ironMiddleLessTheStatesPx'], 'iface', m['interface'])


main()
