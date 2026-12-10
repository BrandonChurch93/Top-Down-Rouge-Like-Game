"""
THE PALE BAND OF THE MUSTER LINE, TODAY BESIDE THREE LOOKS (the scene builder's row of Dec 6, 2026, 3:24 PM MT, and his
answer of 4:15 PM: the item `burst`, look `muster.band`, form `live`; game-plan/ENEMIES-bosses.md l.519 to l.528, W4).
A SHEET, no take, nothing the game loads: the lead's rule "a sheet before a build each time".

The stills are the dev page's (src/world/effects/dev/still.mjs --muster; dev.ts, musterHere; dev/muster.ts): a STAND-IN row
of the Muster Line on open floor (no ring's wall), the rules' own capsule a side (warlord.ts, rowOf, copied) and a printed
Stampede box a side drawn by the marks' painter of this tree. Of one tick and one share of the march, seven stills:
  none   no row at all                               mark   the two marks alone, no band
  today  what the scene lists today: a plain live danger capsule a side, drawn by the marks' painter
  B      look B on the capsule's own ground          Ag, Bg, Cg   looks A, B, C grown (front: the marks' outset; the gap: to the
                                                                  inside of the mark's two edges; the back: not at all)
This script PROVES, on the stills themselves:
  - the six stills with a row differ pixel for pixel, each from each;
  - WHERE THE BAND IS DRAWN: the band's paint is every pixel of a look's still that is not its twin `mark`'s; in the row's
    own frame (the ring's middle and the march's way as the page laid them, the capsule's two middles and its radius of
    the page's facts): how far its end at the gap stands from the aisle's edge and how square that end is, how far its
    front and its back stand from the capsule's, and how many of its pixels lie outside the mark's own ground (0 wanted);
  - how many pixels of the mark's dark edge and of its pale edge the band paints over (0 wanted), and the marks painter's
    own count of the mark's edge read through the band (readThroughOf of his 8be4552e; floor and run his);
  - how strong it is: the paint's share of the way from the mark under it to its own colour, near its front, at its middle
    and near its back, and the mean step of a channel there (of 255).
Run from the repo's root:
  python3 assets-src/fx-muster/muster_sheet.py <main> <read-through.mjs of the marks painter> <name>=<dir of stills>:<floor's words> ...
Writes proof/Dusk Knight - The pale band of the Muster Line ... - main <main> - <W>x<H>.png (a page a share of the march and floor) and
proof/muster-band-measures.json. The faults are read from faults/muster-band.txt (my own list, written after looking).
"""
import sys, os, json, math, hashlib, subprocess, tempfile, itertools
import numpy as np
from scipy import ndimage
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
PROOF = os.path.join(HERE, 'proof')
LINE = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
ZOOM = 3            # the page's own: 300 percent
WHOLE = (440, 300)  # the cut at its own pixels, round the aisle's middle on the row's middle line: the page's own
CUT = (146, 240)    # the cut at 300 percent, round the longer side's end at the gap: the page's own
GROUND_FAR = 40.0   # how far (of 255, three channels) the mark must stand from the band's colour for a strength to be read on it: the script's own
NEAR = 2            # tools/lib/mark-floor.mjs, COLOUR_NEAR: how near a colour is "that colour"
SHOWS = ('mark', 'today', 'B', 'Ag', 'Bg', 'Cg')
LABEL = {'mark': 'NO BAND: the two Stampede marks alone', 'today': 'TODAY: the plain live capsule (stand-in)',
         'B': 'B on the capsule\'s own ground', 'Ag': 'A, grown: flat pale steel, both edges soft',
         'Bg': 'B, grown: strong at the front, fading back', 'Cg': 'C, grown: as B, in the danger\'s bright'}


def font(size, bold=False):
    p = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' if bold else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
    return ImageFont.truetype(p, size) if os.path.exists(p) else ImageFont.load_default()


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


def frame(m, shape):
    """Every pixel's place in the row's frame: along the march and across it, in L from the ring's middle."""
    k = m['pxPerL']; rx, ry = m['ringPx']
    mx, my = math.cos(m['way']), math.sin(m['way'])
    yy, xx = np.mgrid[0:shape[0], 0:shape[1]]
    al = ((xx + 0.5 - rx) * mx + (yy + 0.5 - ry) * my) / k
    ac = ((xx + 0.5 - rx) * -my + (yy + 0.5 - ry) * mx) / k
    return al, ac


def of_px(m, p):
    k = m['pxPerL']; rx, ry = m['ringPx']
    mx, my = math.cos(m['way']), math.sin(m['way'])
    return ((p[0] - rx) * mx + (p[1] - ry) * my) / k, ((p[0] - rx) * -my + (p[1] - ry) * mx) / k


def measure(look, px, m, al, ac, colour, rim, bright, outset):
    """A look's paint against its twin with no band, a side at a time, in the capsule's own frame."""
    k = m['pxPerL']
    paint_all = np.abs(px[look] - px['mark']).sum(axis=2) > 0
    # the mark's ground: its paint with its holes filled (the bodies and the props that stand on it are drawn over it and are no hole of the mark)
    mark_paint = ndimage.binary_fill_holes(np.abs(px['mark'] - px['none']).sum(axis=2) > 0)
    is_rim = np.abs(px['mark'] - np.array(rim)).max(axis=2) <= NEAR
    is_pale = np.abs(px['mark'] - np.array(bright)).max(axis=2) <= NEAR
    d = px[look] - px['mark']
    to = np.array(colour, dtype=np.float64) - px['mark']
    share = (d * to).sum(axis=2) / np.maximum(1.0, (to * to).sum(axis=2))
    readable = np.sqrt((to * to).sum(axis=2)) >= GROUND_FAR
    step = np.abs(d).mean(axis=2)
    out = []
    for s in m['sides']:
        if not s['r'] > 0:
            out.append({'side': s['side'], 'noRow': 'the row has no depth on this side at this share (the rules cut it at the ring)'}); continue
        sign = s['side']
        al_f, ac_f = of_px(m, s['firstPx'])
        sa = (ac - ac_f) * sign; sm = al - al_f
        paint = paint_all & ((ac - m['gapL']) * sign > 0)
        n = int(paint.sum())
        if n == 0:
            out.append({'side': sign, 'paintPx': 0}); continue
        r = s['r']; lo, hi = float(sm[paint].min()), float(sm[paint].max())
        # the end at the gap: the least place across of the paint, a slice a pixel of the front half of the band; the middle one of them, and how far
        # the 5th of a hundred stands from the 95th (a body that stands on the end hides a slice or two of it)
        ends = []
        for y in np.arange(0.1 * hi, 0.9 * hi, 1.0 / k):
            row = paint & (sm >= y) & (sm < y + 1.0 / k)
            if row.any(): ends.append(float(sa[row].min()))
        f = lambda a, b: paint & readable & (sm >= lo + (hi - lo) * a) & (sm <= lo + (hi - lo) * b) & (sa >= min(0.3, s['longL'])) & (sa <= max(0.3, s['longL']))
        zone = {}
        for name, (a, b) in (('front', (0.82, 0.92)), ('middle', (0.45, 0.55)), ('back', (0.08, 0.18))):
            z = f(a, b)
            zone[name] = {'strength': round(float(np.median(share[z])), 3) if z.sum() >= 50 else None,
                          'stepOf255': round(float(np.median(step[paint & (sm >= lo + (hi - lo) * a) & (sm <= lo + (hi - lo) * b)])), 1) if (paint & (sm >= lo + (hi - lo) * a) & (sm <= lo + (hi - lo) * b)).any() else None}
        out.append({
            'side': sign, 'paintPx': n, 'outsideTheMarksPaintPx': int((paint & ~mark_paint).sum()),
            'gapEndFromTheAislesEdgePx': round((float(np.median(ends)) + r) * k, 1) if ends else None, 'gapEndSquareWithinPx': round(float(np.percentile(ends, 95) - np.percentile(ends, 5)) * k, 1) if ends else None,
            'frontPastTheCapsulesPx': round((hi - r) * k, 1), 'backPastTheCapsulesPx': round((-r - lo) * k, 1), 'depthPx': round((hi - lo) * k, 1),
            'capsulesDepthPx': round(2 * r * k, 1), 'marksOutsetPx': round(outset * k, 1),
            'farEndPastTheSecondMiddlePx': round((float(sa[paint].max()) - s['longL']) * k, 1),
            'overTheMarksDarkEdgePx': int((paint & is_rim).sum()), 'overTheMarksPaleEdgePx': int((paint & is_pale).sum()), 'zones': zone,
        })
    return out, paint_all


def read_through(tool, files, box, tmp, pal_name, tag):
    """The marks painter's count on a look against `mark` and `none`, a cut round the row."""
    cut = {}
    for w, f in files.items():
        p = os.path.join(tmp, f'{tag}-{w}.png')
        Image.open(f).convert('RGBA').crop(box).save(p); cut[w] = p
    js = f"""
import {{ readFileSync }} from 'node:fs';
import {{ readThroughOf }} from '{tool}';
import {{ howOf }} from '{ROOT}/tools/mark-floor.mjs';
import {{ decodePng }} from '{ROOT}/tools/lib/png.mjs';
const how = howOf('{ROOT}');
const f = (p) => decodePng(readFileSync(p));
const r = readThroughOf(f('{cut['on']}'), f('{cut['off']}'), f('{cut['bare']}'), how);
console.log(JSON.stringify({{ passed: r.passed, pairs: r.pairs, read: r.read, share: r.share, run: r.run, faults: r.faults, palette: how.palette }}));
"""
    p = os.path.join(tmp, f'{tag}.mjs'); open(p, 'w').write(js)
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
    outset = setting('mark_paint_outset_L')
    faults_path = os.path.join(HERE, 'faults', 'muster-band.txt')
    faults = open(faults_path).read().strip() if os.path.exists(faults_path) else 'MY FAULTS: not written yet (a look comes first).'
    src = open(tool).read().replace("'../../../../tools/lib/mark-floor.mjs'", f"'{ROOT}/tools/lib/mark-floor.mjs'")
    tmp = tempfile.mkdtemp(prefix='muster_sheet_')
    tool_here = os.path.join(tmp, 'read-through.mjs'); open(tool_here, 'w').write(src)
    out = {'made': 'assets-src/fx-muster/muster_sheet.py; no take', 'main': main_sha, 'palette': pal_name, 'mark_paint_outset_L': outset,
           'readThroughTool': {'of': 'the marks painter, agent/world-marks-bolt-one 8be4552ef3670de09e5d3d0d96ed768ed0d02d10, src/world/marks/dev/read-through.mjs', 'sha256': hashlib.sha256(open(tool, 'rb').read()).hexdigest()},
           'theScripts': {'groundAtLeastSoFarFromTheBandsColour': GROUND_FAR, 'colourNear': NEAR, 'zoom': ZOOM, 'cutAtItsOwnPixels': WHOLE, 'cutAt300': CUT}, 'sets': {}, 'pages': []}
    f_h, f_b, f_s = font(30, True), font(19), font(16)
    cw, ch = CUT[0] * ZOOM, CUT[1] * ZOOM
    W = len(SHOWS) * cw + (len(SHOWS) - 1) * 8 + 40
    for spec in sets:
        name, rest = spec.split('=', 1); d, floor = rest.split(':', 1)
        facts = json.load(open(os.path.join(ROOT, d, 'muster-wide.json')))
        by = {}
        for r in facts: by.setdefault(r['share'], {})[r['show']] = r
        rec = {'dir': d, 'floor': floor, 'window': facts[0]['window'], 'still': [facts[0]['width'], facts[0]['height']], 'tick': facts[0]['tick'], 'seed': facts[0]['seed'], 'level': facts[0]['level'], 'shares': {}}
        for share in sorted(by):
            rows = by[share]; m = rows['mark']['muster']; k = m['pxPerL']
            trial = rows['Bg']['muster']['trial']
            pale = ((trial['pale'] >> 16) & 255, (trial['pale'] >> 8) & 255, trial['pale'] & 255)
            px = {w: load(os.path.join(ROOT, rows[w]['file'])) for w in ('none',) + SHOWS}
            # THE PROOF: the six stills with a row differ, each from each
            differ = {}
            for a, b in itertools.combinations(SHOWS, 2):
                n = int((np.abs(px[a] - px[b]).sum(axis=2) > 0).sum()); differ[f'{a}/{b}'] = n
                assert n > 0, (name, share, a, b, 'two stills are equal pixel for pixel')
            assert int((np.abs(px['mark'] - px['none']).sum(axis=2) > 0).sum()) > 0
            al, ac = frame(m, px['mark'].shape)
            got = {}; boxes = []
            for w in SHOWS[1:]:
                sides, paint = measure(w, px, m, al, ac, bright if w == 'Cg' else pale, rim, bright, outset)
                ys, xs = np.nonzero(paint); boxes.append((xs.min(), ys.min(), xs.max(), ys.max()))
                got[w] = {'sides': sides}
            mg = int(0.6 * k)
            box = (max(0, int(min(b[0] for b in boxes)) - mg), max(0, int(min(b[1] for b in boxes)) - mg),
                   min(rows['mark']['width'], int(max(b[2] for b in boxes)) + mg), min(rows['mark']['height'], int(max(b[3] for b in boxes)) + mg))
            for w in SHOWS[1:]:
                got[w]['readThrough'] = read_through(tool_here, {'on': os.path.join(ROOT, rows[w]['file']), 'off': os.path.join(ROOT, rows['mark']['file']), 'bare': os.path.join(ROOT, rows['none']['file'])}, box, tmp, pal_name, f'{name}-{share}-{w}'.replace(' ', '_'))
            rec['shares'][str(share)] = {'frontL': m['frontL'], 'deepL': m['deepL'], 'aisleL': m['aisleL'], 'gapL': m['gapL'], 'wayRad': m['way'], 'pxPerL': k,
                                         'sides': [{'side': s['side'], 'radiusL': round(s['r'], 4), 'longL': round(s['longL'], 4)} for s in m['sides']],
                                         'differPx': differ, 'looks': got, 'readThroughCut': [int(x) for x in box], 'sha256': {w: rows[w]['sha256'] for w in rows}}
            # THE PAGE
            mx, my = math.cos(m['way']), math.sin(m['way']); rx, ry = m['ringPx']
            mid = m['frontL'] - m['deepL'] / 2
            wx, wy = rx + (mx * mid - my * m['gapL']) * k, ry + (my * mid + mx * m['gapL']) * k
            wbox = (int(wx - cw / 2), int(wy - WHOLE[1] / 2), int(wx - cw / 2) + cw, int(wy - WHOLE[1] / 2) + WHOLE[1])
            longer = max(m['sides'], key=lambda s: (s['r'], s['longL']))
            ex, ey = longer['aisleEdgePx']
            # the cut's middle: a little into the band from its end at the gap
            zx, zy = ex + -my * longer['side'] * 0.3 * k, ey + mx * longer['side'] * 0.3 * k
            zbox = (int(zx - CUT[0] / 2), int(zy - CUT[1] / 2), int(zx - CUT[0] / 2) + CUT[0], int(zy - CUT[1] / 2) + CUT[1])
            probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
            head = f'THE PALE BAND OF THE MUSTER LINE, today beside three looks: {name}, {floor}, {share:g} of the march run, computer {rows["mark"]["width"]}x{rows["mark"]["height"]}'
            intro = (f'{LINE}\nA SHEET, no take, nothing the game loads. A dev page\'s STAND-IN row on open floor (no ring\'s wall: the far ends are round where the game\'s are cut at the wall; no guards stand in it): '
                     f'the rules\' own capsule a side (warlord.ts, rowOf: the row {m["deepL"]} L deep, the aisle {m["aisleL"]} L wide, by name from the kit\'s card W4) and a printed Stampede box a side, '
                     f'the marks this tree\'s. The band is the item the scene will list (burst, muster.band, live: the capsule\'s two middles, its radius, the march\'s way), handed to a trial. '
                     f'Seed {rows["mark"]["seed"]}, level {rows["mark"]["level"]}, tick {rows["mark"]["tick"]}, {k:.2f} px a L; main {main_sha[:8]} in the tree; the pack of T53\'s first head. '
                     f'The march goes DOWN the page toward the knight; {share:g} of it is run (the row\'s front {abs(m["frontL"]):.2f} L {"before" if m["frontL"] < 0 else "past"} the ring\'s middle). '
                     f'GROWN: at the front by the marks\' outset ({outset} L = {outset * k:.0f} px, by name), at the gap as far as the inside of the mark\'s two edges, at the back not at all (the capsule\'s own back: the mark\'s corner is round from there). '
                     f'MEASURED by the script on the stills (the band\'s paint: every pixel that is not its twin with no band): under each look, of the longer side. '
                     f'Above at its own pixels round the aisle; below at {ZOOM * 100} percent round the longer side\'s end at the gap.')
            il = wrap(probe, intro, f_b, W - 40); fl_lines = wrap(probe, faults, f_b, W - 40)
            H = 20 + 40 + len(il) * 25 + 16 + WHOLE[1] + 8 + ch + 8 + 8 * 21 + 20 + len(fl_lines) * 25 + 20
            page = Image.new('RGB', (W, H), (16, 17, 20)); dr = ImageDraw.Draw(page)
            y = 20
            dr.text((20, y), head, font=f_h, fill=(240, 236, 224)); y += 40
            assert dr.textlength(head, font=f_h) <= W - 40, 'the head is broader than the page'
            for l in il: dr.text((20, y), l, font=f_b, fill=(214, 210, 200)); y += 25
            y += 16
            for i, w in enumerate(SHOWS):
                x = 20 + i * (cw + 8)
                im = Image.fromarray(px[w].astype(np.uint8))
                page.paste(im.crop(wbox), (x, y))
                page.paste(im.crop(zbox).resize((cw, ch), Image.NEAREST), (x, y + WHOLE[1] + 8))
                ty = y + WHOLE[1] + 8 + ch + 8
                lines = [LABEL[w]]
                if w != 'mark':
                    sd = [q for q in got[w]['sides'] if q['side'] == longer['side']][0]; rt = got[w]['readThrough']; z = sd['zones']
                    st = lambda v: '-' if v is None else f'{v:.2f}'
                    lines += [f'paint {sd["paintPx"]:,} px; outside the mark {sd["outsideTheMarksPaintPx"]:,} (0 wanted)',
                              f'end at the gap {sd["gapEndFromTheAislesEdgePx"]:+.1f} px of the aisle\'s edge,',
                              f'  square within {sd["gapEndSquareWithinPx"]:.1f} px',
                              f'front {sd["frontPastTheCapsulesPx"]:+.1f}, back {sd["backPastTheCapsulesPx"]:+.1f} px past the capsule',
                              f'over the mark\'s dark edge {sd["overTheMarksDarkEdgePx"]:,} px, pale {sd["overTheMarksPaleEdgePx"]:,}',
                              f'strength front {st(z["front"]["strength"])}, middle {st(z["middle"]["strength"])}, back {st(z["back"]["strength"])}',
                              f'mark\'s edge read {rt["read"]:,} of {rt["pairs"]:,} = {rt["share"] * 100:.1f}: {"PASS" if rt["passed"] else "FAIL"}']
                else:
                    lines += [f'the capsule {2 * longer["r"] * k:.0f} px deep on this tick', f'the marks\' outset {outset * k:.0f} px']
                for n, l in enumerate(lines):
                    assert dr.textlength(l, font=f_s) <= cw, ('a line of a cut is broader than its cut', l)
                    dr.text((x, ty + n * 21), l, font=f_s, fill=(240, 236, 224) if n == 0 else (214, 210, 200))
            y += WHOLE[1] + 8 + ch + 8 + 8 * 21 + 20
            for l in fl_lines: dr.text((20, y), l, font=f_b, fill=(232, 214, 170)); y += 25
            fname = f'Dusk Knight - The pale band of the Muster Line, today beside three looks, {name}, {floor}, {share:g} of the march run, computer, 100 and {ZOOM * 100} percent - main {main_sha[:8]} - {W}x{H}.png'
            p = os.path.join(PROOF, fname)
            page.save(p, optimize=True)
            if os.path.getsize(p) > 3_000_000:
                page.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(p, optimize=True)
                rec['shares'][str(share)]['pageSavedAs'] = '256 colours (over 3,000,000 B in full colour)'
            size = os.path.getsize(p); assert size <= 3_000_000, (p, size)
            out['pages'].append({'file': os.path.relpath(p, ROOT), 'bytes': size, 'sha256': hashlib.sha256(open(p, 'rb').read()).hexdigest(), 'size': [W, H]})
            print(fname, size)
            for w in SHOWS[1:]:
                for sd in got[w]['sides']:
                    print('  ', share, w, json.dumps(sd)[:420])
                rt = got[w]['readThrough']; print('     read', rt['read'], rt['pairs'], round(rt['share'], 4), 'run', round(rt['run'], 3), rt['passed'], rt['faults'][:1])
        out['sets'][name] = rec
    json.dump(out, open(os.path.join(PROOF, 'muster-band-measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3:])
