#!/usr/bin/env python3
"""THE POWDER-BADGER'S KEGS, SHEET 2: A REAL FIGHT OF LAND 1, LEVEL 5, ON THE PIECES OF THE ONE TAKE. NOTHING BUILT.
(The lead's ruling of Dec 5, 2026, 8:21 AM MT and his word of 8:25 AM MT: "main DOES call the Powder-Badger ...
LA1.5 at 3:30 (FIRST fight) ... set them right in the next sheet".)

Reads the stills of `node src/world/effects/dev/still.mjs --level 1.5 --kegsride <ticks>` (out/work/<folder>/
kegsride-<window>.json and its pictures: at each tick `bare`, this main, and `kegs`, the draft's kegs on the same
tick), PROVES on the drawn stills that the two differ (not equal pixel for pixel) and measures each keg where the
sheet claims a place or a size, then lays the sheet: wide and upright phone, at 100 and 300 percent. Nothing of the
game is typed here: the places and sizes the page said are read of the stills' own facts and set against the paint.

    python3 assets-src/fx-keg/kegs2_proof.py --main <sha> wide:<folder> phoneUpright:<folder>

Writes proof/kegs2-measured.json and the sheet (JPEG, each part under 3,000,000 B).
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rings'))
from sheet_file import write_sheet
from big_forms_proof import ROOT, PAD, BG, INK, DIM, NAMES, LINE, Z, font, wrapped, crop
from kegs_proof import near

def extent(a, b, cx, cy, way, half):
    """A keg's own picture as painted about a point (the `alone` still against the bare one): the reach of the changed pixels ALONG its way and ACROSS it, in px, and their middle from the point."""
    H, W = a.shape[:2]
    x0, x1 = int(max(cx - half, 0)), int(min(cx + half, W)); y0, y1 = int(max(cy - half, 0)), int(min(cy + half, H))
    d = np.abs(a[y0:y1, x0:x1].astype(int) - b[y0:y1, x0:x1].astype(int)).sum(axis=2)
    ys, xs = np.nonzero(d > 0)
    if not len(xs):
        return None
    px, py = xs + x0 - cx, ys + y0 - cy
    ux, uy = math.cos(way), math.sin(way)
    al, ac = px * ux + py * uy, -px * uy + py * ux
    return {'ownPx': int(len(px)), 'alongPx': round(float(al.max() - al.min()) + 1, 1), 'acrossPx': round(float(ac.max() - ac.min()) + 1, 1), 'middleOffPx': [round(float((px.max() + px.min()) / 2), 1), round(float((py.max() + py.min()) / 2), 1)]}


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--') and ':' in a]
    main_sha = sys.argv[sys.argv.index('--main') + 1] if '--main' in sys.argv else 'UNKNOWN'
    out = {'main': main_sha, 'level': None, 'windows': {}}
    rows = []
    for arg in args:
        window, folder = arg.split(':')
        folder = os.path.join(ROOT, 'out', 'work', folder)
        facts = json.load(open(os.path.join(folder, f'kegsride-{window}.json')))
        out['level'] = facts[0]['level']
        by = {}
        for f in facts:
            by.setdefault(f['tick'], {})[f['what']] = f
        m = {'pxPerL': facts[0]['pxPerL'], 'unpainted': facts[0]['unpainted'], 'ticks': {}, 'equal': []}
        st = {}
        for tick, pair in sorted(by.items()):
            bare = np.asarray(Image.open(os.path.join(folder, pair['bare']['file'])).convert('RGB'))
            kegs = np.asarray(Image.open(os.path.join(folder, pair['kegs']['file'])).convert('RGB'))
            alone = np.asarray(Image.open(os.path.join(folder, pair['alone']['file'])).convert('RGB'))
            assert bare.shape == kegs.shape, (window, tick)
            laid = pair['kegs']['laid']
            if not (bare != kegs).any():
                # every keg of this tick lies outside this window: the two stills are equal pixel for pixel and the sheet sets no pair of them side by side
                H, W = kegs.shape[:2]
                for th in laid['things']:
                    q = th.get('groundPx') or th.get('ringPx')
                    R = th.get('ringRPx', 0)
                    assert q[0] + R < 0 or q[0] - R >= W or q[1] + R < 0 or q[1] - R >= H, (window, tick, th)
                m['equal'].append({'tick': tick, 'things': [{'what': th['what'], 'of': th.get('of'), 'placePx': th.get('groundPx') or th.get('ringPx')} for th in laid['things']]})
                continue
            kw, kh = laid['kegPx']
            t = {'unlikePx': int((bare != kegs).any(axis=2).sum()), 'boss': pair['kegs']['boss'], 'kegPx': laid['kegPx'], 'kegL': laid['kegL'], 'things': []}
            for th in laid['things']:
                rec = {'what': th['what']}
                if th['what'] == 'lob':
                    kx, ky = th['kegPx']; rx, ry = th['ringPx']
                    half = kh * th['scale'] * 0.8
                    n, a0, b0, a1, b1 = near(alone, bare, kx, ky, half, half)
                    sn, s0, t0, s1, t1 = near(kegs, bare, rx, ry, kh * 0.6, kh * 0.35)
                    # a keg thrown from outside the window is not in the picture yet: its shadow on the ring is
                    inside = 0 <= kx < kegs.shape[1] and 0 <= ky < kegs.shape[0]
                    assert sn > 0 and (n > 0 or not inside), (window, tick, th)
                    rec['inWindow'] = bool(inside)
                    if not inside:
                        rec['kegMiddleOffSaidPx'] = None
                    rec.update({'share': round(th['share'], 3), 'ringPx': th['ringPx'], 'ringRPx': th['ringRPx'], 'kegSaidPx': th['kegPx'], 'heightPx': th['heightPx'], 'kegChangedPx': n, 'kegBoxPx': [a1 - a0, b1 - b0],
                                'kegMiddleOffSaidPx': [round((a0 + a1) / 2 - kx, 1), round((b0 + b1) / 2 - ky, 1)], 'shadowChangedPx': sn, 'shadowBoxPx': [s1 - s0, t1 - t0], 'shadowMiddleOffRingPx': [round((s0 + s1) / 2 - rx, 1), round((t0 + t1) / 2 - ry, 1)]})
                elif th['what'] == 'blast':
                    rx, ry = th['ringPx']; R = th['ringRPx']
                    n, x0, y0, x1, y1 = near(kegs, bare, rx, ry, R * 1.6, R * 1.6)
                    assert n > 0, (window, tick, th)
                    rec.update({'of': th['of'], 'agoTicks': th['agoTicks'], 'lifeTicks': th['lifeTicks'], 'strikeTicks': th['strikeTicks'], 'ringPx': th['ringPx'], 'ringRPx': R, 'changedPx': n, 'boxPx': [x1 - x0, y1 - y0], 'middleOffRingPx': [round((x0 + x1) / 2 - rx, 1), round((y0 + y1) / 2 - ry, 1)]})
                elif th['what'] in ('roll', 'dropped'):
                    gx, gy = th['groundPx']
                    way = th.get('way', 0.0)
                    n, x0, y0, x1, y1 = near(kegs, bare, gx, gy, kh * 1.4, kh * 1.4)
                    assert n > 0, (window, tick, th)
                    ext = extent(alone, bare, gx, gy, way, kh * 0.95)
                    assert ext, (window, tick, th)
                    # the keg's length lies ACROSS its way, its girth ALONG it
                    rec.update({'way': round(way, 3), 'groundPx': th['groundPx'], 'changedPx': n, 'boxPx': [x1 - x0, y1 - y0], **ext, 'wantedLengthPx': kh, 'wantedGirthPx': kw, 'wantedLiftPx': laid['liftPx'], 'liftOffPx': round(-ext['middleOffPx'][1] - laid['liftPx'], 1),
                                'lengthOffPx': round(ext['acrossPx'] - kh, 1), 'girthOffPx': round(ext['alongPx'] - kw, 1)})
                    for k in ('rolledL', 'frontL', 'lengthL', 'frame', 'hurts', 'lanePx', 'share', 'ringPx', 'ringRPx'):
                        if k in th:
                            rec[k] = th[k]
                t['things'].append(rec)
            m['ticks'][tick] = t
            st[tick] = (bare, kegs)
        out['windows'][window] = m
        rows.append((window, m, st))
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    json.dump(out, open(os.path.join(HERE, 'proof', 'kegs2-measured.json'), 'w'), indent=1)

    f, small = font(20), font(14)
    cw, ch, zw, zh = 600, 440, 180, 146
    W = PAD + 2 * (cw + 8) + 3 * (zw * Z + 8) + PAD
    intro = (f'Main {main_sha}; seed 20261202; LAND 1, LEVEL 5: the Powder-Badger\'s FIRST fight (he is called at 3:30), a REAL fight of the page\'s own rider, kept alive. SET RIGHT: the kegs\' sheet of 8:11 AM said "no level of this main reaches him"; '
             'that is true of level 1 alone: this main calls him on LA1.3 (third fight), LA1.5 (first fight), LA1.7 and LA1.9 (the stronger form). A SHEET FIRST, NOTHING OF IT IN THE GAME. '
             'BEFORE is this main on the tick: the rules\' own Landing rings, Charge lane and end ring, and no keg at all. AFTER is the same tick with the draft\'s kegs (src/world/effects/dev/kegs.ts, draft 2) on the pieces of the ONE take '
             '(assets-src/fx-keg, t1, gpt_image_2_6_flare; in no pack of the game: a scratch pack of the page\'s). What the draft draws is read of the Bombardier\'s bag (src/sim/boss/bombardier.ts, `blasts` and `roll`) and written nowhere: '
             'a keg in the air for each Keg Lob ring from its throw to its burst, a blast for each ring that burst, the rolling keg on the middle of what hurts on the tick, a keg lying in each Powder Ring ring. '
             'HIS BODY on this main is the scene\'s stand-in (the dark disc in the purple rim; the still\'s facts say `unpainted`); his painted body is the giants painter\'s (agent/world-giants ad61b493, not on this main). '
             'The danger colour is on the rings and the lane alone, never on a keg.')
    faults = ('WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md). One thing reads as another: a keg lying on its side seen from above reads as a keg standing seen from the side, until it rolls and its bung turns over. '
              'Does not match: the keg in the air leaves the stand-in\'s middle, two of his radii up (a PICK of the page), not his paw: his body\'s throw point comes with the scene\'s item. '
              'Picture out of step: on a Powder Ring the kegs lie in their rings from the lock on; the plan drops them in his wind-up, 0.8 s inside the tell (ENEMIES-bosses.md l.398). '
              'Flat or repeated: every blast throws the same ten splinters the same ways (two turns of it by the ring\'s id) and its smoke is two pictures laid five times. '
              'The flash is the steel part\'s spark, the knight\'s own hit in large: it reads as a hit, not as powder. At 100 percent on the wide window the keg is small (its fuse\'s flame a few px). '
              'The splinters cross the ring\'s rim (they hurt nothing; the ring is what hurts). NOT IN THIS SHEET: the Great Barrel\'s burst (the stronger form, LA1.7 and LA1.9). '
              'MY PICK: build the keg in the air, the blast and the rolling keg as drawn here once the scene hands the three items (its T49); the keg at 0.6 L long (a PICK read off the giants painter\'s key roll-tell-2; the sheets builder is asked the count before a pack holds it); '
              'the smoke its own part at 2.2 L so that no puff is drawn larger than it is packed.')
    labels = {'lob': 'KEG LOB (Card Bo1): the kegs in the air', 'blast': 'THE BLAST (Card Bo1)', 'roll': 'THE ROLLING KEG (Card Bo2, Fuse Roll)', 'ring': 'POWDER RING (Card Bo3): four blasts at once', 'dropped': 'POWDER RING (Card Bo3): the kegs dropped in their rings', 'end': 'THE END OF THE LANE (Card Bo2): the keg bursts in the end ring'}
    panel = max(ch, zh * Z) + 104
    count = sum(len(m['ticks']) for _, m, _ in rows)
    sheet = Image.new('RGB', (W, 520 + count * panel + 8), BG)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, PAD), 'THE POWDER-BADGER\'S KEGS, SHEET 2: A REAL FIGHT OF LAND 1, LEVEL 5, BEFORE AND AFTER, ON THE PIECES OF THE ONE TAKE (Dec 5, 2026).', font=f, fill=INK)
    y = wrapped(d, (PAD, PAD + 30), intro, small, INK, W - 2 * PAD)
    y = wrapped(d, (PAD, y + 4), faults, small, INK, W - 2 * PAD)
    d.text((PAD, y + 6), LINE, font=small, fill=DIM)
    y0 = y + 34
    ends = []
    for window, m, st in rows:
        for tick, t in sorted(m['ticks'].items()):
            bare, kegs = st[tick]
            things = t['things']
            kinds = [th['what'] for th in things]
            if 'lob' in kinds and 'blast' in kinds: kind = 'blast'
            elif 'lob' in kinds: kind = 'lob'
            elif 'roll' in kinds: kind = 'roll'
            elif 'dropped' in kinds: kind = 'dropped'
            elif things and things[0].get('of') == 'roll': kind = 'end'
            else: kind = 'ring'
            pts = [th.get('kegSaidPx') or th.get('groundPx') or th.get('ringPx') for th in things] + [th['ringPx'] for th in things if 'ringPx' in th]
            pts = [p for p in pts if 0 <= p[0] < kegs.shape[1] and 0 <= p[1] < kegs.shape[0]] or pts
            cx = sum(p[0] for p in pts) / len(pts); cy = sum(p[1] for p in pts) / len(pts)
            sheet.paste(crop(bare, cx, cy, cw, ch), (PAD, y0)); d.text((PAD + 4, y0 + ch + 2), f'BEFORE: this main, tick {tick}, 100 percent', font=small, fill=INK)
            sheet.paste(crop(kegs, cx, cy, cw, ch), (PAD + cw + 8, y0)); d.text((PAD + cw + 12, y0 + ch + 2), f'AFTER: the draft\'s kegs, tick {tick}, 100 percent', font=small, fill=INK)
            x = PAD + 2 * (cw + 8)
            said = []
            for th in things[:3]:
                if th['what'] == 'lob' and not th['inWindow']:
                    p = th['ringPx']; cap = f'its shadow on the ring, {round(th["share"] * 100)} percent of its tell spent (the keg outside the window)'
                elif th['what'] == 'lob':
                    p = th['kegSaidPx']; cap = f'in the air, {round(th["share"] * 100)} percent of its tell spent'
                elif th['what'] == 'blast':
                    p = [th['ringPx'][0], th['ringPx'][1] - th['ringRPx'] * 0.15]; cap = f'the blast, {th["agoTicks"]} of its {th["lifeTicks"]} ticks old'
                elif th['what'] == 'roll':
                    p = [th['groundPx'][0], th['groundPx'][1] - t['kegPx'][1] * 0.3]; cap = f'rolling, {round(th["rolledL"], 2)} L of {round(th["lengthL"], 2)} rolled, frame {th["frame"]} of 4'
                else:
                    p = [th['groundPx'][0], th['groundPx'][1] - t['kegPx'][1] * 0.3]; cap = 'dropped, lying in its ring'
                sheet.paste(crop(kegs, p[0], p[1], zw, zh, Z), (x, y0)); d.text((x + 4, y0 + zh * Z + 2), f'AFTER, 300 percent: {cap}', font=small, fill=INK); x += zw * Z + 8
            for th in things:
                if th['what'] == 'lob' and not th['inWindow']:
                    said.append(f'a keg in the air still outside the window (thrown from outside it), its shadow {th["shadowBoxPx"][0]}x{th["shadowBoxPx"][1]} px on the ring\'s middle (off by {th["shadowMiddleOffRingPx"]})')
                elif th['what'] == 'lob':
                    said.append(f'a keg in the air {th["heightPx"]} px over its ground point, its own picture {th["kegChangedPx"]} px in a box {th["kegBoxPx"][0]}x{th["kegBoxPx"][1]}, its middle off the place said by {th["kegMiddleOffSaidPx"]} px (0 wanted), its shadow {th["shadowBoxPx"][0]}x{th["shadowBoxPx"][1]} px on the ring\'s middle (off by {th["shadowMiddleOffRingPx"]})')
                elif th['what'] == 'blast':
                    said.append(f'a blast {th["agoTicks"]} ticks old, {th["changedPx"]} px in a box {th["boxPx"][0]}x{th["boxPx"][1]} within 1.6 radii of the middle of a ring of radius {th["ringRPx"]} px (where rings overlap, their blasts are counted together)')
                else:
                    said.append(f'{"the rolling keg" if th["what"] == "roll" else "a dropped keg"}: its own picture (the still of the keg alone against the bare one) {th["acrossPx"]} px across its way for a length of {th["wantedLengthPx"]} ({th["lengthOffPx"]:+} px) and {th["alongPx"]} px along it for a girth of {th["wantedGirthPx"]} ({th["girthOffPx"]:+} px), its middle {-th["middleOffPx"][1]} px over its ground point for {th["wantedLiftPx"]} wanted ({th["liftOffPx"]:+} px) and {th["middleOffPx"][0]} px to its side (0 wanted)')
            wrapped(d, (PAD, y0 + max(ch, zh * Z) + 22), f'{NAMES[window]}, {m["pxPerL"]} px to the L. {labels[kind]}; the Badger {t["boss"]["state"]} of {t["boss"]["actCard"]}. MEASURED on the drawn stills: before unlike after in {t["unlikePx"]} px; ' + '; '.join(said) + '.', small, INK, W - 2 * PAD)
            y0 += panel
            ends.append(y0)
    for window, m, _ in rows:
        for e in m['equal']:
            y0 = wrapped(d, (PAD, y0), f'{NAMES[window]}, tick {e["tick"]}: NO PAIR IS SET SIDE BY SIDE. MEASURED: the two stills are equal pixel for pixel, for every keg of this tick lies outside this window (' + ', '.join(f'{th["what"]} of {th["of"]} at {th["placePx"]} px' for th in e['things']) + ').', small, INK, W - 2 * PAD) + 10
            ends.append(y0)
    sheet = sheet.crop((0, 0, W, y0 + 8))
    names = write_sheet(sheet, os.path.join(HERE, 'proof'), f'Dusk Knight - the Powder-Badgers kegs SHEET 2, a real fight of land 1 level 5 BEFORE and AFTER on the pieces of the one take, wide and upright phone at 100 and 300 percent - main {main_sha}', ends)
    print(json.dumps({w: {k: [(th['what'], th.get('lengthOffPx'), th.get('girthOffPx'), th.get('liftOffPx'), th.get('kegMiddleOffSaidPx'), th.get('middleOffPx')) for th in v['things']] for k, v in m['ticks'].items()} for w, m, _ in rows}))
    print(names)


if __name__ == '__main__':
    main()
