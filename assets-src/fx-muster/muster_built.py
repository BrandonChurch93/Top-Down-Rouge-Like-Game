"""
THE PALE BAND OF THE MUSTER LINE AS BUILT: the game's own line (src/world/effects/muster.ts, named for burst, muster.band,
live) beside the sheet's look B grown (the trial of src/world/effects/dev/muster.ts the lead ruled on, Dec 6, 2026, 4:51 PM MT)
and beside the two marks alone. No take; a proof of a build, not a sheet of looks.

The stills are the dev page's (src/world/effects/dev/still.mjs --muster ... --mustershows none,mark,Bg,game): the same STAND-IN
row on open floor as the sheet's (no ring's wall, no guards). `game` hands the item the scene will list to the painter the
register answers for the scene's own words; `Bg` hands it to the trial.
This script PROVES, on the stills themselves (the measures are muster_sheet.py's own, read from the drawn picture):
  - the three stills with a row differ pixel for pixel, each from each, and each from the still with no row;
  - where the built band is drawn: its end at the gap, its front, its back, its pixels outside the mark's ground (0 wanted),
    over the mark's dark edge (0 wanted) and its pale edge, its strength at the front, the middle and the back, the marks
    painter's count of the mark's edge read through it;
  - how far the built band stands from the trial's on each of those (0 wanted but for the layers: 24 for the trial's 20).
Run from the repo's root:
  python3 assets-src/fx-muster/muster_built.py <main> <read-through.mjs of the marks painter> <name>=<dir of stills>:<floor's words> ...
Writes proof/Dusk Knight - The pale band of the Muster Line as built ... - main <main> - <W>x<H>.png and proof/muster-built-measures.json.
"""
import sys, os, json, math, hashlib, tempfile, itertools
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import muster_sheet as ms

SHOWS = ('mark', 'Bg', 'game')
LABEL = {'mark': 'NO BAND: the two marks alone', 'Bg': "THE SHEET'S: look B grown (the trial)", 'game': "BUILT: the game's own line"}
KEYS = ('gapEndFromTheAislesEdgePx', 'gapEndSquareWithinPx', 'frontPastTheCapsulesPx', 'backPastTheCapsulesPx', 'farEndPastTheSecondMiddlePx')


def main(main_sha, tool, sets):
    pal_name, rim, core, bright = ms.palette()
    outset = ms.setting('mark_paint_outset_L')
    src = open(tool).read().replace("'../../../../tools/lib/mark-floor.mjs'", f"'{ms.ROOT}/tools/lib/mark-floor.mjs'")
    tmp = tempfile.mkdtemp(prefix='muster_built_')
    tool_here = os.path.join(tmp, 'read-through.mjs'); open(tool_here, 'w').write(src)
    out = {'made': 'assets-src/fx-muster/muster_built.py; no take', 'main': main_sha, 'palette': pal_name, 'mark_paint_outset_L': outset, 'rows': []}
    f_h, f_b, f_s = ms.font(28, True), ms.font(18), ms.font(16)
    Z = ms.ZOOM; cw, ch = ms.CUT[0] * Z, ms.CUT[1] * Z
    W = 40 + len(SHOWS) * cw + (len(SHOWS) - 1) * 8
    rows_made = []
    for spec in sets:
        name, rest = spec.split('=', 1); d, floor = rest.split(':', 1)
        facts = json.load(open(os.path.join(ms.ROOT, d, 'muster-wide.json')))
        by = {}
        for r in facts: by.setdefault(r['share'], {})[r['show']] = r
        for share in sorted(by):
            rows = by[share]; m = rows['mark']['muster']; k = m['pxPerL']
            # the band's colour: the trial's, as the page's facts say it (the built band's is the same word, REACH.colour: tests/world/effects/muster.test.ts)
            c = rows['Bg']['muster']['trial']['pale']; pale = ((c >> 16) & 255, (c >> 8) & 255, c & 255)
            px = {w: ms.load(os.path.join(ms.ROOT, rows[w]['file'])) for w in ('none',) + SHOWS}
            differ = {}
            for a, b in itertools.combinations(('none',) + SHOWS, 2):
                n = int((np.abs(px[a] - px[b]).sum(axis=2) > 0).sum()); differ[f'{a}/{b}'] = n
                assert n > 0, (name, share, a, b, 'two stills are equal pixel for pixel')
            al, ac = ms.frame(m, px['mark'].shape)
            got = {}; boxes = []
            for w in SHOWS[1:]:
                sides, paint = ms.measure(w, px, m, al, ac, pale, rim, bright, outset)
                ys, xs = np.nonzero(paint); boxes.append((xs.min(), ys.min(), xs.max(), ys.max()))
                got[w] = {'sides': sides}
            mg = int(0.6 * k)
            box = (max(0, int(min(b[0] for b in boxes)) - mg), max(0, int(min(b[1] for b in boxes)) - mg),
                   min(rows['mark']['width'], int(max(b[2] for b in boxes)) + mg), min(rows['mark']['height'], int(max(b[3] for b in boxes)) + mg))
            for w in SHOWS[1:]:
                got[w]['readThrough'] = ms.read_through(tool_here, {'on': os.path.join(ms.ROOT, rows[w]['file']), 'off': os.path.join(ms.ROOT, rows['mark']['file']), 'bare': os.path.join(ms.ROOT, rows['none']['file'])}, box, tmp, pal_name, f'{name}-{share}-{w}'.replace(' ', '_'))
            # the built band against the trial's, a side at a time: 0 wanted
            off = []
            for sg, sb in zip(got['game']['sides'], got['Bg']['sides']):
                if 'paintPx' not in sg or not sg.get('paintPx'): off.append({'side': sg['side'], 'noRow': True}); continue
                o = {'side': sg['side'], 'paintPx': sg['paintPx'] - sb['paintPx']}
                for key in KEYS: o[key] = round(sg[key] - sb[key], 1)
                for zn in ('front', 'middle', 'back'):
                    a, b = sg['zones'][zn]['strength'], sb['zones'][zn]['strength']
                    o['strength_' + zn] = None if a is None or b is None else round(a - b, 3)
                off.append(o)
            longer = max(m['sides'], key=lambda s: (s['r'], s['longL']))
            mx, my = math.cos(m['way']), math.sin(m['way'])
            ex, ey = longer['aisleEdgePx']
            zx, zy = ex + -my * longer['side'] * 0.3 * k, ey + mx * longer['side'] * 0.3 * k
            zbox = (int(zx - ms.CUT[0] / 2), int(zy - ms.CUT[1] / 2), int(zx - ms.CUT[0] / 2) + ms.CUT[0], int(zy - ms.CUT[1] / 2) + ms.CUT[1])
            rec = {'set': name, 'floor': floor, 'dir': d, 'share': share, 'window': rows['mark']['window'], 'still': [rows['mark']['width'], rows['mark']['height']], 'tick': rows['mark']['tick'], 'seed': rows['mark']['seed'],
                   'level': rows['mark']['level'], 'pxPerL': k, 'differPx': differ, 'looks': got, 'builtLessTheTrial': off, 'sha256': {w: rows[w]['sha256'] for w in rows}}
            out['rows'].append(rec)
            rows_made.append((name, floor, share, px, zbox, got, longer, k, off))
            for w in SHOWS[1:]:
                for sd in got[w]['sides']: print('  ', name, share, w, json.dumps(sd)[:460])
                rt = got[w]['readThrough']; print('     read', rt['read'], rt['pairs'], round(rt['share'], 4), rt['passed'])
            print('   built less trial', json.dumps(off)); print('   differ', differ)
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    head = 'THE PALE BAND OF THE MUSTER LINE AS BUILT'
    intro = (f"{ms.LINE}\nA PROOF OF A BUILD, no take. The game's own line (src/world/effects/muster.ts: burst, muster.band, live) beside the sheet's look B grown and the two marks alone, "
             f"on the dev page's STAND-IN row (open floor, NO ring's wall, NO guards; the marks this tree's). Computer 1920x1080, seed 20261202, tick 300, main {main_sha[:8]} in the tree, the pack of T53's first head. "
             f"Each cut at {Z * 100} percent round the longer side's end at the gap; the march goes DOWN the page. MEASURED by the script on the stills (the band's paint: every pixel that is not its twin with no band), of the longer side. "
             f"The built band wears 24 layers for the trial's 20 (no layer stronger than a thirtieth); its ground and its rise are the trial's.")
    il = ms.wrap(probe, intro, f_b, W - 40)
    row_h = 30 + ch + 8 + 10 * 21 + 16
    H = 20 + 40 + len(il) * 24 + 12 + len(rows_made) * row_h + 10
    page = Image.new('RGB', (W, H), (16, 17, 20)); dr = ImageDraw.Draw(page)
    y = 20
    assert dr.textlength(head, font=f_h) <= W - 40
    dr.text((20, y), head, font=f_h, fill=(240, 236, 224)); y += 40
    for l in il: dr.text((20, y), l, font=f_b, fill=(214, 210, 200)); y += 24
    y += 12
    st = lambda v: '-' if v is None else f'{v:.2f}'
    for name, floor, share, px, zbox, got, longer, k, off in rows_made:
        t = f'{name}, {floor}, {share:g} of the march run'
        assert dr.textlength(t, font=f_b) <= W - 40
        dr.text((20, y), t, font=f_b, fill=(232, 214, 170)); y += 30
        for i, w in enumerate(SHOWS):
            x = 20 + i * (cw + 8)
            page.paste(Image.fromarray(px[w].astype(np.uint8)).crop(zbox).resize((cw, ch), Image.NEAREST), (x, y))
            ty = y + ch + 8
            lines = [LABEL[w]]
            if w != 'mark':
                sd = [q for q in got[w]['sides'] if q['side'] == longer['side']][0]; rt = got[w]['readThrough']; z = sd['zones']
                lines += [f'paint {sd["paintPx"]:,} px; outside the mark {sd["outsideTheMarksPaintPx"]:,} (0 wanted)',
                          f'end at the gap {sd["gapEndFromTheAislesEdgePx"]:+.1f} px of the aisle\'s edge,',
                          f'  square within {sd["gapEndSquareWithinPx"]:.1f} px',
                          f'front {sd["frontPastTheCapsulesPx"]:+.1f}, back {sd["backPastTheCapsulesPx"]:+.1f} px past the capsule',
                          f'over the mark\'s dark edge {sd["overTheMarksDarkEdgePx"]:,} px, pale {sd["overTheMarksPaleEdgePx"]:,}',
                          f'strength front {st(z["front"]["strength"])}, middle {st(z["middle"]["strength"])}, back {st(z["back"]["strength"])}',
                          f'mark\'s edge read {rt["read"]:,} of {rt["pairs"]:,} = {rt["share"] * 100:.1f}: {"PASS" if rt["passed"] else "FAIL"}']
                if w == 'game':
                    o = [q for q in off if q['side'] == longer['side']][0]
                    lines += [f'less the trial (0 wanted): gap {o["gapEndFromTheAislesEdgePx"]:+.1f},', f'  front {o["frontPastTheCapsulesPx"]:+.1f}, back {o["backPastTheCapsulesPx"]:+.1f} px']
            else:
                lines += [f'the capsule {2 * longer["r"] * k:.0f} px deep on this tick', f'the marks\' outset {outset * k:.0f} px']
            for n, l in enumerate(lines):
                assert dr.textlength(l, font=f_s) <= cw, ('a line of a cut is broader than its cut', l)
                dr.text((x, ty + n * 21), l, font=f_s, fill=(240, 236, 224) if n == 0 else (214, 210, 200))
        y += ch + 8 + 10 * 21 + 16
    fname = f"Dusk Knight - The pale band of the Muster Line as built, the game's own line beside the sheet's look B grown, stand-in row, computer, {Z * 100} percent - main {main_sha[:8]} - {W}x{H}.png"
    p = os.path.join(ms.PROOF, fname)
    page.save(p, optimize=True)
    if os.path.getsize(p) > 3_000_000:
        page.quantize(colors=256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(p, optimize=True)
        out['pageSavedAs'] = '256 colours (over 3,000,000 B in full colour)'
    size = os.path.getsize(p); assert size <= 3_000_000, (p, size)
    out['page'] = {'file': os.path.relpath(p, ms.ROOT), 'bytes': size, 'sha256': hashlib.sha256(open(p, 'rb').read()).hexdigest(), 'size': [W, H]}
    json.dump(out, open(os.path.join(ms.PROOF, 'muster-built-measures.json'), 'w'), indent=1)
    print(fname, size)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3:])
