#!/usr/bin/env python3
"""THE POWDER-BADGER'S KEGS, A SHEET FIRST, NOTHING BUILT (the lead's order of Dec 5, 2026, 3:56 and 5:45 AM MT).

Reads the stills of `node src/world/effects/dev/still.mjs --kegs <tick>` (out/work/<folder>/kegs-<window>.json and
its pictures), PROVES on the drawn stills that the states set side by side differ (not equal pixel for pixel) and
measures each thing where the sheet claims a place or a size, then lays the sheet: wide and upright phone, at 100
and 300 percent. Nothing of the game is typed here: the places the page laid are read of the stills' own facts.

    python3 assets-src/fx-keg/kegs_proof.py --main <sha> wide:<folder> phoneUpright:<folder>

Writes proof/kegs-measured.json and the sheet (JPEG, each part under 3,000,000 B).
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rings'))
from sheet_file import write_sheet
from big_forms_proof import ROOT, PAD, BG, INK, DIM, NAMES, LINE, Z, font, wrapped, crop


def near(a, b, cx, cy, hw, hh):
    """The pixels where two stills differ inside a box about a point: (n, x0, y0, x1, y1), or (0, ..) where none."""
    H, W = a.shape[:2]
    x0, x1 = int(max(cx - hw, 0)), int(min(cx + hw, W)); y0, y1 = int(max(cy - hh, 0)), int(min(cy + hh, H))
    if x1 <= x0 or y1 <= y0:
        return 0, 0, 0, 0, 0
    own = (a[y0:y1, x0:x1] != b[y0:y1, x0:x1]).any(axis=2)
    if not own.any():
        return 0, 0, 0, 0, 0
    ys, xs = np.nonzero(own)
    return int(own.sum()), x0 + int(xs.min()), y0 + int(ys.min()), x0 + int(xs.max()) + 1, y0 + int(ys.max()) + 1


def painted_radius(a, b, cx, cy, most):
    """The radius of a mark as painted: the last whole pixel ring about its middle on which more than half the pixels of two stills differ."""
    own = (a != b).any(axis=2)
    H, W = own.shape
    ys, xs = np.mgrid[0:H, 0:W]
    rr = np.hypot(xs - cx, ys - cy)
    last = 0
    for r in range(1, int(most)):
        on = own[(rr >= r - 0.5) & (rr < r + 0.5)]
        if on.size and on.mean() > 0.5:
            last = r
    return last


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--') and ':' in a]
    main_sha = sys.argv[sys.argv.index('--main') + 1] if '--main' in sys.argv else 'UNKNOWN'
    out = {'main': main_sha, 'windows': {}}
    rows = []
    for arg in args:
        window, folder = arg.split(':')
        folder = os.path.join(ROOT, 'out', 'work', folder)
        facts = {f['what']: f for f in json.load(open(os.path.join(folder, f'kegs-{window}.json')))}
        st = {k: np.asarray(Image.open(os.path.join(folder, f['file'])).convert('RGB')) for k, f in facts.items()}
        for a, b in (('bare', 'lob-rings'), ('lob-rings', 'lob'), ('bare', 'blast-rings'), ('blast-rings', 'blast'), ('bare', 'roll'), ('lob', 'blast'), ('lob', 'roll'), ('blast', 'roll')):
            assert (st[a] != st[b]).any(), (window, a, b)
        laid = facts['lob']['laid']
        kw, kh = laid['kegPx']
        R = laid['things'][0]['ringRPx']
        outset = float(json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))['mark_paint_outset_L']['raw'])
        m = {'tick': facts['lob']['tick'], 'markPaintOutsetL': outset, 'pxPerL': laid['pxPerL'], 'ringL': laid['ringL'], 'ringRPx': R, 'tellTicks': laid['tellTicks'], 'strikeTicks': laid['strikeTicks'], 'gapTicks': laid['gapTicks'], 'kegL': laid['kegL'], 'kegPx': laid['kegPx'], 'lobs': [], 'blasts': [], 'rolls': []}
        for t in laid['things']:
            rx, ry = t['ringPx']; kx, ky = t['kegPx']
            # the ring as drawn (the marks' painter's): the rings' still against the bare one, about the ring's middle
            pr = painted_radius(st['lob-rings'], st['bare'], rx, ry, R * 1.9)
            # the keg as drawn: the kegs' still against the rings' one, about the place the page said
            half = max(kw, kh) * t['scale'] * 0.85
            kn, a0, b0, a1, b1 = near(st['lob'], st['lob-rings'], kx, ky, half, half)
            # its shadow: about the ring's middle, a keg's width each way
            sn, s0, t0, s1, t1 = near(st['lob'], st['lob-rings'], rx, ry, kw * 0.8, kw * 0.45)
            m['lobs'].append({'share': t['share'], 'ringPx': t['ringPx'], 'ringPaintedRadiusPx': pr, 'ringWantedRadiusPx': round((laid['ringL'] + outset) * laid['pxPerL'], 1),
                              'kegSaidPx': t['kegPx'], 'kegChangedPx': kn, 'kegBoxPx': [a1 - a0, b1 - b0], 'kegMiddleOffSaidPx': [round((a0 + a1) / 2 - kx, 1), round((b0 + b1) / 2 - ky, 1)],
                              'heightPx': t['heightPx'], 'shadowChangedPx': sn, 'shadowBoxPx': [s1 - s0, t1 - t0], 'shadowMiddleOffRingPx': [round((s0 + s1) / 2 - rx, 1), round((t0 + t1) / 2 - ry, 1)]})
            assert kn > 0 and sn > 0, (window, t)
        for t in facts['blast']['laid']['things']:
            rx, ry = t['ringPx']
            n, x0, y0, x1, y1 = near(st['blast'], st['blast-rings'], rx, ry, R * 2.2, R * 2.2)
            assert n > 0, (window, t)
            m['blasts'].append({'agoTicks': t['agoTicks'], 'lifeTicks': t['lifeTicks'], 'strikeTicks': t['strikeTicks'], 'ringPx': t['ringPx'], 'changedPx': n, 'boxPx': [x1 - x0, y1 - y0], 'boxOfRing': [round((x1 - x0) / (2 * R), 2), round((y1 - y0) / (2 * R), 2)], 'middleOffRingPx': [round((x0 + x1) / 2 - rx, 1), round((y0 + y1) / 2 - ry, 1)]})
        for t in facts['roll']['laid']['things']:
            gx, gy = t['groundPx']
            n, x0, y0, x1, y1 = near(st['roll'], st['bare'], gx, gy, kw * 1.1, kw * 1.1)
            assert n > 0, (window, t)
            m['rolls'].append({'way': round(t['way'], 3), 'rolledL': t['rolledL'], 'groundPx': t['groundPx'], 'changedPx': n, 'boxPx': [x1 - x0, y1 - y0], 'middleOffGroundPx': [round((x0 + x1) / 2 - gx, 1), round((y0 + y1) / 2 - gy, 1)]})
        shadows = [l['shadowBoxPx'][0] for l in sorted(m['lobs'], key=lambda l: l['share'])]
        assert shadows[0] < shadows[1] < shadows[2], (window, shadows)
        m['shadowGrowsPx'] = shadows
        out['windows'][window] = m
        rows.append((window, m, st, facts))
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    json.dump(out, open(os.path.join(HERE, 'proof', 'kegs-measured.json'), 'w'), indent=1)

    f, small = font(20), font(14)
    cw, ch, zw, zh = 760, 620, 200, 170
    W = PAD + cw + 8 + 3 * (zw * Z + 8) + PAD
    intro = (f'Main {main_sha}; seed 20261202; land 1, level 1, on the floor of the giant\'s ring. A SHEET FIRST, NOTHING BUILT, NO TAKE. No Badger stands here (no body is painted for him and no level of this main reaches him): '
             'the Landing rings are stand-in hazards as the rules lay them (Card Bo1: radius, tell and strike by name from src/data), drawn by the marks\' own painter; the kegs, the blasts and the rolling kegs are a draft painter of the dev page '
             '(src/world/effects/dev/kegs.ts) on stand-in shots. Every picture is a KEPT piece: the keg is land 1\'s pickup keg at its own size, the smoke the steel part\'s dust laid dark, the splinters its shards in a wood colour, the flash its spark. '
             'The places are the page\'s (in a fight each ring lies where the knight was at its throw). The danger colour is on the rings alone, never on a keg.')
    need = ('WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md): the ROLLING keg reads as a keg standing on end (one thing reads as another): the kept picture is a keg lying along the row, and turned across its way it shows its flat end; it has two faces '
            'alone, so it would stutter in motion. The smoke is one soft piece laid dark: flat material, no curl. The splinters are steel shards in a wood colour: they read as chips, not staves. The keg in flight is the pickup itself: a player may '
            'read a pickup falling. WHAT I WOULD NEED, for your word: ONE take (gpt_image_2_6_flare, transparent), a sheet of the Badger\'s own keg: 4 frames of it rolling seen from the game\'s angle, 1 tumbling in the air, 2 puffs of black smoke, '
            '1 burst of staves and hoops. AND ONE LINE for kit/REQUESTS.md: the scene lists an item for each keg in the air (its ring\'s middle, the paw it left, the ticks of its throw and its landing), for each blast (its middle, its tick) '
            'and for the rolling keg (its place, its way): it hands none today. MY PICK: the lob and the blast as drawn here are good enough to build on kept pieces once the scene hands the items; the rolling keg waits for the take.')
    panel = max(ch, zh * Z) + 118
    sheet = Image.new('RGB', (W, 320 + len(rows) * 3 * panel + 8), BG)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, PAD), 'THE POWDER-BADGER\'S KEGS: THE KEG IN THE AIR, THE BLAST, THE ROLLING KEG. A sheet first (ordered 3:56 and 5:45 AM MT, Dec 5, 2026).', font=f, fill=INK)
    y = wrapped(d, (PAD, PAD + 30), intro, small, INK, W - 2 * PAD)
    y = wrapped(d, (PAD, y + 4), need, small, INK, W - 2 * PAD)
    d.text((PAD, y + 6), LINE, font=small, fill=DIM)
    top = y + 34
    ends = []
    for i, (window, m, st, facts) in enumerate(rows):
        things = facts['lob']['laid']['things']
        cx = sum(t['ringPx'][0] for t in things) / 3; cy = sum(t['ringPx'][1] for t in things) / 3
        fx, fy = facts['lob']['laid']['fromPx']
        lobs = sorted(m['lobs'], key=lambda l: l['share'])
        R = m['ringRPx']
        tell = m['tellTicks']
        # KEG LOB
        y0 = top + (3 * i) * panel
        sheet.paste(crop(st['lob'], cx, (cy + fy) / 2 + 40, cw, ch), (PAD, y0)); d.text((PAD + 4, y0 + ch + 2), 'KEG LOB, three throws a gap apart, 100 percent', font=small, fill=INK)
        x = PAD + cw + 8
        for l in lobs:
            kx, ky = l['kegSaidPx']; rx, ry = l['ringPx']
            # the keg and its shadow in one cut where they are near, else the keg alone
            mid = ((kx + rx) / 2, (ky + ry) / 2) if abs(ky - ry) < zh * 0.7 and abs(kx - rx) < zw * 0.7 else (kx, ky)
            sheet.paste(crop(st['lob'], mid[0], mid[1], zw, zh, Z), (x, y0)); d.text((x + 4, y0 + zh * Z + 2), f'the keg {round(l["share"] * tell)} of {tell} ticks after its throw, 300 percent', font=small, fill=INK); x += zw * Z + 8
        wrapped(d, (PAD, y0 + max(ch, zh * Z) + 22), f'{NAMES[window]}, tick {m["tick"]}, {m["pxPerL"]} px to the L; the ring {m["ringL"]} L, tell {tell} ticks, throws {m["gapTicks"]} ticks apart; the keg {m["kegPx"][0]}x{m["kegPx"][1]} px (the pickup\'s own size). '
                f'MEASURED on the drawn stills (rings alone against rings with kegs, unlike pixel for pixel): the three rings painted to a radius of {", ".join(str(l["ringPaintedRadiusPx"]) for l in lobs)} px for {lobs[0]["ringWantedRadiusPx"]} wanted (the card\'s {m["ringL"]} L grown by the marks\' `mark_paint_outset_L` {m["markPaintOutsetL"]} L, src/world/marks/paint.ts l.5); '
                f'each keg\'s paint about the place the page said, its middle off it by {", ".join(str(l["kegMiddleOffSaidPx"]) for l in lobs)} px (0 wanted: the rope hangs to one side of the keg); '
                f'the SHADOW on the ring\'s middle {", ".join(str(l["shadowBoxPx"][0]) + "x" + str(l["shadowBoxPx"][1]) for l in lobs)} px wide and tall at {", ".join(str(round(l["share"] * tell)) for l in lobs)} ticks (it grows), its middle off the ring\'s by {", ".join(str(l["shadowMiddleOffRingPx"]) for l in lobs)} px (0 wanted); '
                f'the keg {", ".join(str(l["heightPx"]) for l in lobs)} px over its ground point.', small, INK, W - 2 * PAD)
        ends.append(y0 + panel)
        # THE BLAST
        y0 = top + (3 * i + 1) * panel
        sheet.paste(crop(st['blast'], cx, cy - 40, cw, ch), (PAD, y0)); d.text((PAD + 4, y0 + ch + 2), 'THE BLAST at three ages, 100 percent', font=small, fill=INK)
        x = PAD + cw + 8
        for b in sorted(m['blasts'], key=lambda b: b['agoTicks']):
            rx, ry = b['ringPx']
            sheet.paste(crop(st['blast'], rx, ry - R * 0.2, zw, zh, Z), (x, y0)); d.text((x + 4, y0 + zh * Z + 2), f'{b["agoTicks"]} of its {b["lifeTicks"]} ticks old (the strike {b["strikeTicks"]} ticks), 300 percent', font=small, fill=INK); x += zw * Z + 8
        bs = sorted(m['blasts'], key=lambda b: b['agoTicks'])
        wrapped(d, (PAD, y0 + max(ch, zh * Z) + 22), f'{NAMES[window]}: black smoke and splinters, no fire left behind (ENEMIES-bosses.md l.377); the ring stays live while the strike lasts and is the marks\' own. '
                f'MEASURED (rings alone against rings with blasts, unlike pixel for pixel): the blast\'s paint {", ".join(str(b["changedPx"]) for b in bs)} px at {", ".join(str(b["agoTicks"]) for b in bs)} ticks, its box {", ".join(str(b["boxOfRing"]) for b in bs)} of the ring\'s own width and height, '
                f'its middle off the ring\'s by {", ".join(str(b["middleOffRingPx"]) for b in bs)} px (the smoke rises: up the picture wanted). The 300 percent cut shows the middle of each blast, not the whole of it.', small, INK, W - 2 * PAD)
        ends.append(y0 + panel)
        # THE ROLLING KEG
        y0 = top + (3 * i + 2) * panel
        rs = m['rolls']
        qx = sum(r['groundPx'][0] for r in rs) / len(rs); qy = sum(r['groundPx'][1] for r in rs) / len(rs)
        sheet.paste(crop(st['roll'], qx, qy, cw, ch), (PAD, y0)); d.text((PAD + 4, y0 + ch + 2), 'THE ROLLING KEG (Card Bo2), four of them, 100 percent', font=small, fill=INK)
        x = PAD + cw + 8
        ways = {0.0: 'along the row to the right', 1.571: 'down the picture', -0.785: 'up and to the right'}
        for r in rs[1:]:
            gx, gy = r['groundPx']
            sheet.paste(crop(st['roll'], gx, gy - m['kegPx'][1] * 0.4, zw, zh, Z), (x, y0)); d.text((x + 4, y0 + zh * Z + 2), f'rolling {ways.get(r["way"], r["way"])}, {r["rolledL"]} L rolled, 300 percent', font=small, fill=INK); x += zw * Z + 8
        wrapped(d, (PAD, y0 + max(ch, zh * Z) + 22), f'{NAMES[window]}: the keg on its side across its way, its shadow under it, dust behind, the fuse lit; no lane is laid here (the Charge lane and its end ring are the marks\'). '
                f'MEASURED (against the bare still, unlike pixel for pixel): each keg\'s paint {", ".join(str(r["changedPx"]) for r in rs)} px, its box {", ".join(str(r["boxPx"][0]) + "x" + str(r["boxPx"][1]) for r in rs)} px, '
                f'its middle off its ground point by {", ".join(str(r["middleOffGroundPx"]) for r in rs)} px (the keg stands over its ground point and its dust lies behind it: 0 not wanted).', small, INK, W - 2 * PAD)
        ends.append(y0 + panel)
    sheet = sheet.crop((0, 0, W, top + len(rows) * 3 * panel + 8))
    names = write_sheet(sheet, os.path.join(HERE, 'proof'), f'Dusk Knight - the Powder-Badgers kegs, a sheet first, the keg in the air, the blast and the rolling keg, wide and upright phone at 100 and 300 percent - main {main_sha}', ends)
    print(json.dumps(out['windows']))
    print(names)


if __name__ == '__main__':
    main()
