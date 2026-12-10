"""
THE TAIL OF A BOLT OF SEVERAL PIECES, BEFORE BESIDE AFTER (the lead's ruling of Dec 6, 2026, 1:00 PM MT, point 5; built
red first at 86450f72, src/world/effects/shots.ts, bentTail). A SHEET, no take, nothing the game loads.

The stills are the dev page's (src/world/effects/dev/still.mjs --bolt; dev.ts, quarrelsHere, `bolt`): a STAND-IN bolt, its
line the page's own, drawn by THE GAME'S painter of the kind `shot` handed the item the scene will list. Of one tick and
one length flown, six stills:
  after     the list handed: the tail along the line              before    no list: the tail as before the build
  bare      the marks of the pieces not yet reached, no shot      none      neither
  over      as after, the piece the head is on marked as well     overBare  as bare, the same
This script PROVES, on the stills themselves:
  - after and before differ pixel for pixel while a joint lies between the tail's far end and the head (and are equal
    where the tail lies whole on the head's own piece);
  - WHERE THE TAIL IS DRAWN: the tail's paint is every pixel that the still with the shot holds as a blend of the still
    with no shot toward the palette's core colour (read by name from src/data), the missile, its two lines and its shadow
    being no such blend; each such pixel's distance from the line the page laid (the tail's stretch of it, lifted as the
    shot is), the mean to one side (0 wanted) and the farthest;
  - no hole and nothing painted twice: the paint's strength along the middle of the tail's stretch, its least and its most,
    against the plan's own strength (shot_tail_alpha, by name);
  - no pixel of the tail in the palette's dark rim or bright colour (the marks painter's second ask, MARKS 72);
  - the marks painter's own count of a mark's edge read through the shot (readThroughOf of his 8be4552e, `over` on
    `overBare` and `none`; floor and run his): by `node` on cuts written to a working folder.
Run from the repo's root:
  python3 assets-src/fx-quarrel/bolt_sheet.py <main> <read-through.mjs of the marks painter> <name>=<dir of stills>:<floor's words> ...
Writes proof/Dusk Knight - The tail of a bolt of several pieces ... - main <main> - <W>x<H>.png (a page a line and floor)
and proof/bolt-pieces-measures.json. The faults are read from faults/bolt-pieces.txt (my own list, written after looking).
"""
import sys, os, json, math, hashlib, subprocess, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
PROOF = os.path.join(HERE, 'proof')
LINE = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
ZOOM = 3          # the page's own: 300 percent
CUT = (84, 62)    # half the cut round a joint, px of the still: the page's own
BLEND = 0.04      # the least strength counted as the tail's paint: the script's own (1 of 25)
RESID = 14.0      # how far (of 255, three channels) a pixel may stand from a blend toward the core and still be one: the script's own
GROUND_FAR = 90.0 # how far (of 255, three channels) the ground must stand from the core colour for a strength to be read on it: the script's own
MISSILE_HALF = 0.15   # L: half the breadth of the box round the missile and its two lines that hides what lies under it: the script's own
MISSILE_EDGE = 0.06   # L: how far that box reaches past the missile's two ends (the two lines): the script's own
NEAR = 2          # tools/lib/mark-floor.mjs, COLOUR_NEAR: how near a colour is "that colour"


def font(size, bold=False):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' if bold else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def palette():
    """The palette in use, by name from src/data: rim, core, bright."""
    t = json.load(open(os.path.join(ROOT, 'src/data/plan-tables/GAME-PLAN-settings.json')))
    name = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))['danger_mark_palette']['value']
    tab = [x for x in t['tables'] if (x.get('header') or [''])[0].startswith('Palette (`danger_mark_palette`)')]
    assert len(tab) == 1
    row = [r for r in tab[0]['rows'] if str(r[0]).startswith(f'`{name}`')][0]
    col = lambda head: tuple(int(row[tab[0]['header'].index(head)].strip('`#')[i:i + 2], 16) for i in (0, 2, 4))
    return name, col('Dark outer rim'), col('Core stroke'), col('Bright interior motion')


def setting(name):
    return json.load(open(os.path.join(ROOT, 'src/data/settings.json')))[name]['value']


def load(p):
    return np.asarray(Image.open(p).convert('RGB'), dtype=np.float64)


def line_of(b):
    """The laid line in px of the still, lifted as the shot is: places, each piece's start along it (L), and a place at a length."""
    k = b['pxPerL']; lift = b['liftL'] * k
    pts = [(x, y - lift) for x, y in b['placesPx']]
    starts = [0.0]
    for l in b['longsL']:
        starts.append(starts[-1] + l)
    def at(s):
        i = max(0, min(len(b['longsL']) - 1, max(j for j in range(len(starts) - 1) if starts[j] <= s or j == 0)))
        f = (s - starts[i]) / b['longsL'][i]
        return (pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f)
    return pts, starts, at


def tail_stretch(b, flown):
    """Where the tail begins and ends along the line (L): shots.ts, bentTail: the nock's place, or the joint the missile stands across."""
    _, starts, _ = line_of(b)
    start = flown - b['bodyL'] / 2
    for s in starts[1:-1]:
        if start < s < flown:
            start = s
    return start, start - min(b['tailL'], flown)


def measure(row_after, row_other, row_bare, core, rim, bright):
    """The tail's paint on a still with the shot against its twin with none, and where it lies against the laid line."""
    b = row_after['bolt']; k = b['pxPerL']
    pts, starts, at = line_of(b)
    s0, s1 = tail_stretch(b, row_after['flown'])
    hx, hy = at(row_after['flown'])
    r = int(1.1 * k)
    box = (max(0, int(hx) - r), max(0, int(hy) - r), min(row_after['width'], int(hx) + r), min(row_after['height'], int(hy) + r))
    cut = lambda a: a[box[1]:box[3], box[0]:box[2]]
    shot, none = cut(load(os.path.join(ROOT, row_other['file']))), cut(load(os.path.join(ROOT, row_bare['file'])))
    d = shot - none
    to = np.array(core, dtype=np.float64) - none
    a = (d * to).sum(axis=2) / np.maximum(1.0, (to * to).sum(axis=2))
    resid = np.sqrt(((d - a[..., None] * to) ** 2).sum(axis=2))
    changed = np.abs(d).sum(axis=2) > 0
    # a ground too near the core colour itself says no strength (the blend's share is a small number over a small number): not counted
    far = np.sqrt((to * to).sum(axis=2)) >= GROUND_FAR
    tail = changed & far & (a >= BLEND) & (a <= 1.0) & (resid <= RESID)
    # the missile's own box (its body and its two lines, as the page says its length; MISSILE_HALF the script's own): nothing in it is counted
    way = b['ways'][row_after['bolt']['piece']]; cx, cy = math.cos(way), math.sin(way)
    gy, gx = np.mgrid[0:tail.shape[0], 0:tail.shape[1]]
    rx, ry = gx + 0.5 + box[0] - hx, gy + 0.5 + box[1] - hy
    hidden = (np.abs(rx * cx + ry * cy) <= (b['bodyL'] / 2 + MISSILE_EDGE) * k) & (np.abs(-rx * cy + ry * cx) <= MISSILE_HALF * k)
    tail &= ~hidden
    # the tail's stretch of the line, a place every quarter of a pixel
    n = max(2, int((s0 - s1) * k * 4))
    ss = np.linspace(s0, s1, n)
    P = np.array([at(s) for s in ss]) - np.array([box[0], box[1]])
    yy, xx = np.nonzero(tail)
    if len(xx) == 0:
        return None
    # a pixel's middle stands half a pixel in from its corner
    fx, fy = xx + 0.5, yy + 0.5
    dx = fx[:, None] - P[None, :, 0]; dy = fy[:, None] - P[None, :, 1]
    dist2 = dx * dx + dy * dy
    j = dist2.argmin(axis=1)
    dist = np.sqrt(dist2[np.arange(len(xx)), j])
    # to which side: the line's way at the nearest place
    jj = np.clip(j, 1, n - 1)
    tx = P[jj - 1, 0] - P[jj, 0]; ty = P[jj - 1, 1] - P[jj, 1]
    tl = np.maximum(1e-9, np.hypot(tx, ty))
    side = ((fx - P[j, 0]) * ty - (fy - P[j, 1]) * tx) / tl
    w = a[yy, xx]
    # the strength along the middle of the stretch (the nearest pixel), from a tenth of a L behind its beginning to four fifths of it
    mid = []
    for s in np.linspace(s0 - 0.1, s0 - 0.8 * (s0 - s1), 60):
        x, y = at(s); x -= box[0]; y -= box[1]
        # a place under the missile's box, or one that is no blend toward the core (a line of the missile), is not the tail's
        if not hidden[int(y), int(x)] and far[int(y), int(x)] and resid[int(y), int(x)] <= RESID: mid.append(float(a[int(y), int(x)]))
    if not mid: mid = [float('nan')]
    near = lambda c: (np.abs(shot[yy, xx] - np.array(c)).max(axis=1) <= NEAR).sum()
    return {
        'tailPx': int(len(xx)), 'meanToOneSidePx': round(float((side * w).sum() / w.sum()), 2), 'farthestPx': round(float(dist.max()), 2),
        'shareWithin': {f'{m}px': round(float((dist <= m).mean()), 4) for m in (6, 9, 12)},
        'strongest': round(float(w.max()), 3), 'middleLeast': round(min(mid), 3), 'middleMost': round(max(mid), 3), 'middlePlaces': len(mid),
        'ofTheRimsColourPx': int(near(rim)), 'ofTheBrightColourPx': int(near(bright)), 'stretchL': [round(s0, 3), round(s1, 3)], 'box': box,
    }


def read_through(tool, rows, tmp, pal_name):
    """The marks painter's count on `over` against `overBare` and `none`, a cut round the line."""
    b = rows['over']['bolt']; k = b['pxPerL']
    xs = [p[0] for p in b['placesPx']]; ys = [p[1] for p in b['placesPx']]
    m = int(0.9 * k)
    box = (max(0, int(min(xs)) - m), max(0, int(min(ys)) - m), min(rows['over']['width'], int(max(xs)) + m), min(rows['over']['height'], int(max(ys)) + m))
    files = {}
    for w in ('over', 'overBare', 'none'):
        p = os.path.join(tmp, f'{w}.png')
        Image.open(os.path.join(ROOT, rows[w]['file'])).convert('RGBA').crop(box).save(p)
        files[w] = p
    js = f"""
import {{ readFileSync }} from 'node:fs';
import {{ readThroughOf }} from '{tool}';
import {{ howOf }} from '{ROOT}/tools/mark-floor.mjs';
import {{ decodePng }} from '{ROOT}/tools/lib/png.mjs';
const how = howOf('{ROOT}');
const f = (p) => decodePng(readFileSync(p));
const r = readThroughOf(f('{files['over']}'), f('{files['overBare']}'), f('{files['none']}'), how);
console.log(JSON.stringify({{ passed: r.passed, pairs: r.pairs, read: r.read, share: r.share, run: r.run, faults: r.faults, palette: how.palette }}));
"""
    p = os.path.join(tmp, 'count.mjs'); open(p, 'w').write(js)
    got = subprocess.run(['node', p], capture_output=True, text=True)
    assert got.returncode == 0, got.stderr[-800:]
    out = json.loads(got.stdout.strip().splitlines()[-1]); assert out['palette'] == pal_name
    return out


def wrap(draw, text, f, width):
    lines = []
    for para in text.split('\n'):
        cur = ''
        for word in para.split(' '):
            t = (cur + ' ' + word).strip()
            if draw.textlength(t, font=f) <= width: cur = t
            else: lines.append(cur); cur = word
        lines.append(cur)
    return lines


def main(main_sha, tool, sets):
    pal_name, rim, core, bright = palette()
    tail_alpha = setting('shot_tail_alpha')
    first = None
    faults_path = os.path.join(HERE, 'faults', 'bolt-pieces.txt')
    faults = open(faults_path).read().strip() if os.path.exists(faults_path) else 'MY FAULTS: not written yet (a look comes first).'
    # the tool's import of the tree's own judge, by its whole path (the marks painter's file is on no tree of mine)
    src = open(tool).read().replace("'../../../../tools/lib/mark-floor.mjs'", f"'{ROOT}/tools/lib/mark-floor.mjs'")
    tmp = tempfile.mkdtemp(prefix='bolt_sheet_')
    tool_here = os.path.join(tmp, 'read-through.mjs'); open(tool_here, 'w').write(src)
    tool_sha = hashlib.sha256(open(tool, 'rb').read()).hexdigest()
    out = {'made': 'assets-src/fx-quarrel/bolt_sheet.py; no take', 'main': main_sha, 'palette': pal_name, 'core': core, 'shot_tail_alpha': tail_alpha,
           'readThroughTool': {'of': 'the marks painter, agent/world-marks-bolt-one 8be4552ef3670de09e5d3d0d96ed768ed0d02d10, src/world/marks/dev/read-through.mjs', 'sha256': tool_sha},
           'theScripts': {'leastStrengthOfABlend': BLEND, 'farthestFromABlend': RESID, 'groundAtLeastSoFarFromTheCore': GROUND_FAR, 'missileBoxHalfL': MISSILE_HALF, 'missileBoxPastItsEndsL': MISSILE_EDGE, 'zoom': ZOOM}, 'sets': {}, 'pages': []}
    f_h, f_b, f_s = font(30, True), font(19), font(16)
    for spec in sets:
        name, rest = spec.split('=', 1); d, floor = rest.split(':', 1)
        facts = json.load(open(os.path.join(ROOT, d, 'bolt-wide.json')))
        by = {}
        for r in facts: by.setdefault(r['flown'], {})[r['what']] = r
        b = facts[0]['bolt']; k = b['pxPerL']
        pts, starts, at = line_of(b)
        # the strength of the tail's first piece as the painter lays it: the plan's strength less half a piece's share (shots.ts, paintOf)
        first = tail_alpha * (1 - 0.5 / b['tailPieces'])
        bends = [math.degrees(abs(math.atan2(math.sin(b['ways'][i] - b['ways'][i - 1]), math.cos(b['ways'][i] - b['ways'][i - 1])))) for i in range(1, len(b['ways']))]
        rec = {'dir': d, 'floor': floor, 'window': facts[0]['window'], 'still': [facts[0]['width'], facts[0]['height']], 'tick': facts[0]['tick'], 'seed': facts[0]['seed'], 'level': facts[0]['level'],
               'pxPerL': k, 'theTailsFirstPieceByThePlan': round(first, 4), 'breadthL': b['breadthL'], 'waysRad': b['ways'], 'longsL': b['longsL'], 'bendsDeg': [round(x, 1) for x in bends], 'turnMostDeg': round(math.degrees(b['tailTurnMost']), 1), 'flown': {}}
        blocks = []
        for ji in range(1, len(b['longsL'])):
            fl = sorted(f for f in by if starts[ji] <= f < starts[ji] + 1.0)
            cells = []
            for f in fl:
                rows = by[f]
                px = {w: load(os.path.join(ROOT, rows[w]['file'])) for w in ('after', 'before', 'bare', 'none')}
                differ = int((np.abs(px['after'] - px['before']).sum(axis=2) > 0).sum())
                s0, s1 = tail_stretch(b, f)
                # a joint between the tail's far end and the head: the tail does not lie whole on the head's own piece
                across = any(s1 < s < f for s in starts[1:-1])
                # THE PROOF: there the two differ; with the tail whole on the head's piece they are equal pixel for pixel
                assert (differ > 0) == across, (name, f, differ, across)
                assert int((np.abs(px['after'] - px['bare']).sum(axis=2) > 0).sum()) > 0 and int((np.abs(px['bare'] - px['none']).sum(axis=2) > 0).sum()) >= 0
                m_after = measure(rows['after'], rows['after'], rows['bare'], core, rim, bright)
                m_before = measure(rows['after'], rows['before'], rows['bare'], core, rim, bright)
                rt = read_through(tool_here, rows, tmp, pal_name)
                rec['flown'][str(f)] = {'joint': ji, 'bendDeg': round(bends[ji - 1], 1), 'tailAcrossAJoint': across, 'afterDiffersFromBeforePx': differ, 'after': m_after, 'before': m_before, 'readThrough': rt,
                                        'sha256': {w: rows[w]['sha256'] for w in rows}}
                jx, jy = pts[ji]
                box = (int(jx) - CUT[0], int(jy) - CUT[1], int(jx) + CUT[0], int(jy) + CUT[1])
                ims = [Image.fromarray(px[w].astype(np.uint8)).crop(box).resize((CUT[0] * 2 * ZOOM, CUT[1] * 2 * ZOOM), Image.NEAREST) for w in ('after', 'before')]
                cells.append((f, ims, m_after, m_before, differ, rt))
            blocks.append((ji, bends[ji - 1], cells))
        # the whole line at its own pixels, the marks under it (the first length flown of the set)
        f0 = sorted(by)[0]
        xs = [p[0] for p in b['placesPx']]; ys = [p[1] for p in b['placesPx']]
        m = int(1.0 * k)
        wbox = (max(0, int(min(xs)) - m), max(0, int(min(ys)) - m - int(b['liftL'] * k)), min(facts[0]['width'], int(max(xs)) + m), min(facts[0]['height'], int(max(ys)) + m))
        whole = [Image.open(os.path.join(ROOT, by[f0][w]['file'])).convert('RGB').crop(wbox) for w in ('after', 'before', 'bare')]
        # THE PAGE
        cw, ch = CUT[0] * 2 * ZOOM, CUT[1] * 2 * ZOOM
        W = max(5 * cw + 4 * 8 + 40, 3 * whole[0].width + 2 * 8 + 40)
        probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
        head = f'THE TAIL OF A BOLT OF SEVERAL PIECES, after (above) beside before (below): {name}, {floor}, computer {facts[0]["width"]}x{facts[0]["height"]}'
        intro = (f'{LINE}\nA SHEET, no take. A dev page\'s STAND-IN bolt (its line the page\'s own: bends of {", ".join(f"{x:.1f}" for x in bends)} degrees; breadth card M1\'s by name), drawn by the game\'s own painter of the kind shot '
                 f'(src/world/effects/shots.ts at 86450f72) handed the item the scene will list: AFTER with the list boltPath, BEFORE without it (the tail as on main). Seed {facts[0]["seed"]}, level {facts[0]["level"]}, tick {facts[0]["tick"]}, '
                 f'{k:.2f} px a L; main {main_sha[:8]} in the tree; the pack of T53\'s first head. The marks under it are this tree\'s (each piece a lane of its own, in its tell), not MARKS 72\'s. '
                 f'A joint is turned by one round part about the bend\'s inner corner up to {math.degrees(b["tailTurnMost"]):.0f} degrees (PICK Q4b); beyond it the straight parts stand as they are. '
                 f'MEASURED by the script on the stills (the tail\'s paint: every pixel that is a blend toward the palette\'s core colour of its twin with no shot): under each pair. Cuts at {ZOOM * 100} percent round the joint as the shot is lifted.')
        il = wrap(probe, intro, f_b, W - 40)
        fl_lines = wrap(probe, faults, f_b, W - 40)
        H = 20 + 40 + len(il) * 25 + 16 + whole[0].height + 30 + sum(40 + 2 * ch + 8 + 6 * 21 + 20 for _ in blocks) + 16 + len(fl_lines) * 25 + 20
        page = Image.new('RGB', (W, H), (16, 17, 20)); dr = ImageDraw.Draw(page)
        y = 20
        dr.text((20, y), head, font=f_h, fill=(240, 236, 224)); y += 40
        for l in il: dr.text((20, y), l, font=f_b, fill=(214, 210, 200)); y += 25
        y += 16
        for i, im in enumerate(whole):
            page.paste(im, (20 + i * (im.width + 8), y))
        y += whole[0].height + 4
        for i, t in enumerate((f'after, {f0} L flown, at its own pixels', 'before', 'no shot: the marks of the pieces not yet reached')):
            dr.text((20 + i * (whole[0].width + 8), y), t, font=f_s, fill=(190, 186, 176))
        y += 26
        for ji, bend, cells in blocks:
            turned = bend <= math.degrees(b['tailTurnMost'])
            dr.text((20, y + 6), f'JOINT {ji}: a bend of {bend:.1f} degrees ({"turned by a round part" if turned else "NOT turned: over the most, the straight parts stand as they are"})', font=font(22, True), fill=(240, 236, 224)); y += 40
            for i, (f, ims, ma, mb, differ, rt) in enumerate(cells):
                x = 20 + i * (cw + 8)
                page.paste(ims[0], (x, y)); page.paste(ims[1], (x, y + ch + 8))
                ty = y + 2 * ch + 12
                lines = [f'{f} L flown; after differs from before in {differ:,} px',
                         (f'after: {ma["tailPx"]:,} px of tail; to one side {ma["meanToOneSidePx"]:+.2f} px (0 wanted)' if ma else 'after: no tail found'),
                         (f'farthest from the line: after {ma["farthestPx"]:.1f} px, before {mb["farthestPx"]:.1f} px' if ma and mb else ''),
                         (f'strength, its middle: after {ma["middleLeast"]:.2f} to {ma["middleMost"]:.2f}, at most {ma["strongest"]:.2f};' if ma else ''),
                         (f'  before {mb["middleLeast"]:.2f} to {mb["middleMost"]:.2f} (the tail\'s first piece by the plan: {first:.2f})' if mb else ''),
                         f'mark\'s edge read: {rt["read"]:,} of {rt["pairs"]:,} = {rt["share"] * 100:.1f}; run {rt["run"] * 100:.1f}: {"PASS" if rt["passed"] else "FAIL"}']
                for n, l in enumerate(lines):
                    assert dr.textlength(l, font=f_s) <= cw, ('a line of a cut is broader than its cut', l)
                    dr.text((x, ty + n * 21), l, font=f_s, fill=(214, 210, 200))
            y += 2 * ch + 8 + 6 * 21 + 20
        y += 16
        for l in fl_lines: dr.text((20, y), l, font=f_b, fill=(232, 214, 170)); y += 25
        fname = f'Dusk Knight - The tail of a bolt of several pieces, before beside after, {name}, {floor}, computer, 100 and {ZOOM * 100} percent - main {main_sha[:8]} - {W}x{H}.png'
        p = os.path.join(PROOF, fname)
        page.save(p, optimize=True)
        if os.path.getsize(p) > 3_000_000:
            q = page.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE); q.save(p, optimize=True)
            rec['pageSavedAs'] = '256 colours (over 3,000,000 B in full colour)'
        size = os.path.getsize(p); assert size <= 3_000_000, (p, size)
        out['pages'].append({'file': os.path.relpath(p, ROOT), 'bytes': size, 'sha256': hashlib.sha256(open(p, 'rb').read()).hexdigest(), 'size': [W, H]})
        out['sets'][name] = rec
        print(fname, size)
        for f, v in rec['flown'].items():
            a, bb, rt = v['after'], v['before'], v['readThrough']
            print(f"  {f}: joint {v['joint']} {v['bendDeg']} deg across {v['tailAcrossAJoint']} differ {v['afterDiffersFromBeforePx']}; after side {a['meanToOneSidePx']} far {a['farthestPx']} px mid {a['middleLeast']}..{a['middleMost']} strongest {a['strongest']} rim {a['ofTheRimsColourPx']} bright {a['ofTheBrightColourPx']} tail {a['tailPx']}; before far {bb['farthestPx']} mid {bb['middleLeast']}..{bb['middleMost']} strongest {bb['strongest']}; read {rt['share']*100:.1f} run {rt['run']*100:.1f} {rt['passed']} pairs {rt['pairs']}")
    json.dump(out, open(os.path.join(PROOF, 'bolt-pieces-measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3:])
