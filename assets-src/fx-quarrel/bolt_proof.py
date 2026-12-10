"""THE QUARRELMASTER'S BOLT IN FLIGHT, A SHEET FIRST (the lead's order of Dec 5, 2026, 5:45 AM MT: "the arrow sheet,
the kegs sheet, the Quarrelmaster's bolt"). NOTHING BUILT FOR IT, NO TAKE.

What the game draws for his bolts TODAY: the rules lay each Bolt line of Fan Volley (M1) and Tracking Burst (M2) as
a hazard spent by its first hit (src/sim/boss/marksman.ts, lock), the scene lists it as a `shot` while it strikes
(src/scenes/level/footprint.ts, isShot), and the painter of an enemy's shot draws it (shots.ts: the arrowed shot,
ruled Dec 5, 6:15 AM MT). So his bolt is the Crossbowman's quarrel already; this sheet shows it on a REAL ride.

Reads the dev page's stills `--level 1.4 --slowed <ticks> --bareonly --noshots` of two trees: BEFORE (this build
without the one line of installEffects that names the shot: the scene's own stand-in) and AFTER (this build). The
bolts are the RULES' own hazards of a real fight (the page's own rider kept alive; not a stored ride): nothing is
laid by the page. The script PROVES, on the drawn stills:
  - before and after differ pixel for pixel in the strike; in the tell (no bolt flies) they are equal;
  - the stills without the shots (dev.ts, shotsHide) of the two trees are equal pixel for pixel (nothing else moved);
  - as many flights are drawn as the scene listed (five of a fan, one of a burst);
  - THE FIT of every flight at the height the plan flies a shot (BALANCE-feel.md l.201, `shot_fit_tolerance_L`), and
    the shadow's middle against the ground point the scene listed (0 wanted).
The places are the scene's own items of that picture (dev.ts, shotsListed): no stand-in is read here.
JPEG or PNG into proof/ (sheet_file.write_sheet), numbers into proof/bolt-measured.json. Nothing is repainted.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rings'))
import sheet_proof as sp
import arrowed_proof as ap
from sheet_file import write_sheet

Z, CW, CH = 3, 150, 130
BW, BH = 620, 430
ATTACKS = (('M1', 'FAN VOLLEY (Card M1): five bolts at once'), ('M2', 'TRACKING BURST (Card M2): one bolt at a time'))


def load(tag, window):
    folder = os.path.join(sp.ROOT, 'out', 'work', f'{tag}_{window}')
    facts = json.load(open(os.path.join(folder, f'slowed-{window}.json')))
    out = {}
    for f in facts:
        out[(f['tick'], f['what'])] = (f, np.asarray(Image.open(os.path.join(folder, f['file'])).convert('RGB')))
    return out


def main():
    opt = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
    main_sha = opt('--main', 'UNKNOWN')
    srgb = ap.shadow_rgb()
    height = sp.setting('shot_flight_height_L')
    unlike = lambda a, b: int((a != b).any(axis=2).sum())
    out, rows = {'main': main_sha, 'windows': {}}, []
    for window in ('wide', 'phoneUpright'):
        g0, g1 = load('qb0', window), load('qb1', window)
        ticks = sorted({t for t, _ in g1})
        by = {}
        for t in ticks:
            f = g1[(t, 'bare')][0]
            by.setdefault(f['body']['card'], {})[f['body']['state']] = t
        m = {}
        for card, _ in ATTACKS:
            tell, strike = by[card]['tell'], by[card]['strike']
            f = g1[(strike, 'bare')][0]
            px = f['pxPerL']
            before, after = g0[(strike, 'bare')][1], g1[(strike, 'bare')][1]
            b0, b1 = g0[(strike, 'noshots')][1], g1[(strike, 'noshots')][1]
            assert g0[(strike, 'bare')][0]['shots'] == f['shots'], (window, card, 'the two trees list unlike shots')
            assert unlike(before, after) > 0 and unlike(before, b0) > 0 and unlike(after, b1) > 0, (window, card, 'stills equal')
            assert unlike(b0, b1) == 0, (window, card, 'the stills without the shots differ between the trees')
            assert unlike(g0[(tell, 'bare')][1], g1[(tell, 'bare')][1]) == 0, (window, card, 'the tell differs between the trees')
            assert not g1[(tell, 'bare')][0]['shots'], (window, card, 'a shot is listed in the tell')
            shots = [{'groundPx': s['groundPx'], 'drawnPx': [s['groundPx'][0], s['groundPx'][1] - height * px], 'r': s['r'], 'way': s['way'], 'id': s['id'], 'wasPx': s['wasPx']} for s in f['shots']]
            assert all(s['way'] is not None for s in shots), (window, card, 'a shot without a way')
            a = {'tick': strike, 'tellTick': tell, 'pxPerL': px, 'listed': len(shots), 'radiusL': shots[0]['r'], 'stepPx': [round(float(np.hypot(s['groundPx'][0] - s['wasPx'][0], s['groundPx'][1] - s['wasPx'][1])), 1) for s in shots],
                 'beforeUnlikeAfterPx': unlike(before, after), 'tellBeforeUnlikeAfterPx': 0, 'noShotsUnlikeNoShotsPx': 0, 'fitWantedPx': round(sp.setting('shot_fit_tolerance_L') * px, 2)}
            for name, still, bare in (('before', before, b0), ('after', after, b1)):
                per = ap.flights_of(still, bare, shots, px, srgb)
                fits = [p['fitFarthestPx'] for p in per if p['fitFarthestPx'] is not None]
                sh, boxes = [], []
                for s in shots:
                    g, pc, _, (bx, byy) = sp.measure_flight(still, bare, s, px, srgb)
                    if 'shadow' in g:
                        sh.append(round(float(np.hypot(*g['shadow']['offGround'])), 2))
                    if pc.any():
                        ys, xs = np.nonzero(pc)
                        ux, uy = np.cos(s['way']), np.sin(s['way'])
                        along = (xs + 0.5) * ux + (ys + 0.5) * uy
                        boxes.append(round(float(along.max() - along.min()), 1))
                a[name] = {'drawn': len(per), 'fitFarthestPx': max(fits) if fits else None, 'missilePx': sorted(p['missilePx'] for p in per),
                           'shadows': len(sh), 'shadowMiddleOffGroundPx': max(sh) if sh else None, 'paintAlongItsWayPx': [min(boxes), max(boxes)] if boxes else None}
            assert a['after']['drawn'] == len(shots), (window, card, 'not every listed flight is drawn')
            a['after']['fitPasses'] = bool(a['after']['fitFarthestPx'] is not None and a['after']['fitFarthestPx'] <= a['fitWantedPx'])
            a['after']['fits'] = [p['fitFarthestPx'] for p in ap.flights_of(after, b1, shots, px, srgb)]
            m[card] = a
            rows.append((window, card, a, g1[(tell, 'bare')], before, after, shots, f))
        out['windows'][window] = m
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    json.dump(out, open(os.path.join(HERE, 'proof', 'bolt-measured.json'), 'w'), indent=1)

    f, small = sp.font(20), sp.font(14)
    W = sp.PAD + 3 * (BW + 8) + 4 * (CW * Z + 8) + sp.PAD
    intro = (f'Main {main_sha}; seed 20261202; land 1, level 4, his first fight (3:30); the page\'s own rider kept alive, not a stored ride. A SHEET FIRST, NOTHING BUILT FOR IT, NO TAKE. His bolts are the RULES\' own hazards of that fight '
             '(src/sim/boss/marksman.ts: a line a bolt, spent by its first hit, flown from the body\'s edge to the first wall in the card\'s strike time); the scene lists each as a shot while it strikes and the painter of an enemy\'s shot draws it. '
             'So the Quarrelmaster\'s bolt IS the arrowed shot of my next sha (ruled Dec 5, 6:15 AM): the plan asks one bolt for all five in the family of FX6-1 (game-plan/ENEMIES-bosses.md l.315, l.320), and no line of it asks another picture. '
             'HIS BODY IS NOT ON THIS MAIN: the blue disk is the scene\'s own stand-in (his painted body is the giants\' painter\'s, agent/world-giants). Each row: the tell (the lines he will shoot along), then the strike BEFORE (the scene\'s stand-in for a shot) '
             'and AFTER (the arrowed shot) at 100 percent, then two flights before and after at 300 percent.')
    faults = ('WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md): (1) ONE THING READS AS ANOTHER: a boss\'s bolt is the same quarrel at the same size as a Crossbowman\'s (the plan asks no other; said for Brandon\'s eye). (2) DOES NOT MATCH, STATED and not measured (his body is not on this main): '
              'the rules release a bolt at the EDGE OF HIS BODY on the ground line and my painter lifts it to the plan\'s flight height at once; his painted bow\'s mouth stands farther out and higher (the giants\' painter\'s figure), so on his painted body a bolt will appear short of the bow and under it '
              'for its first step. It is cured by the release place on the shot\'s item (the scene\'s T48 seam `from`) and the bow\'s point on his body card; nothing of mine waits on it. (3) In the first tick of a fan the five quarrels lie over each other at the bow: one clump for one tick. '
              '(4) A bolt crosses its whole line in the card\'s strike time: about half a length a tick; the eye gets few pictures of it, which is the plan\'s speed. (5) ONE THING READS AS ANOTHER, a burst alone: a bolt that flies beside the next line\'s mark melts into that mark\'s edge (same dark, same bright line): seen in the 300 percent cells of the burst. '
              'MY PICK: nothing more is built or painted for his bolt; (2) goes to the scene\'s seam as already asked; (5) to the Phase 3 look list.')
    probe = ImageDraw.Draw(Image.new('RGB', (W, 400)))
    top = sp.PAD + 30 + (sp.wrapped(probe, (sp.PAD, 0), intro, small, sp.INK, W - 2 * sp.PAD) or 0) + 26
    rowh = max(BH, CH * Z) + 78
    probe2 = sp.wrapped(probe, (sp.PAD, 0), faults, small, sp.INK, W - 2 * sp.PAD) or 0
    sheet = Image.new('RGB', (W, top + len(rows) * rowh + probe2 + 24), sp.BG)
    d = ImageDraw.Draw(sheet)
    d.text((sp.PAD, sp.PAD), 'THE QUARRELMASTER\'S BOLT IN FLIGHT, on a real fight of land 1: BEFORE (the scene\'s stand-in) and AFTER (the arrowed shot). A sheet first; nothing built for it; no take.', font=f, fill=sp.INK)
    sp.wrapped(d, (sp.PAD, sp.PAD + 30), intro, small, sp.INK, W - 2 * sp.PAD)
    d.text((sp.PAD, top - 22), sp.LINE, font=small, fill=sp.DIM)
    ends = []
    for i, (window, card, a, (tf, tell), before, after, shots, fct) in enumerate(rows):
        y0 = top + i * rowh
        ends.append(y0)
        # the 100 percent box: about the body and the flights
        pts = [fct['seen']['px'], fct['seen']['py']] if fct.get('seen') else list(shots[0]['groundPx'])
        xs = [pts[0]] + [s['groundPx'][0] for s in shots]; ys = [pts[1]] + [s['groundPx'][1] for s in shots]
        cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
        h, w = after.shape[:2]
        x0, yb = int(max(0, min(w - BW, cx - BW / 2))), int(max(0, min(h - BH, cy - BH / 2)))
        box = (x0, yb, x0 + min(BW, w), yb + BH)
        x = sp.PAD
        for name, still in ((f'the TELL, {a["tick"] - a["tellTick"]} ticks before', tell), ('the strike BEFORE', before), ('the strike AFTER', after)):
            sheet.paste(Image.fromarray(still).crop(box), (x, y0)); d.text((x + 6, y0 + BH + 4), f'{sp.NAMES[window]}: {name}, 100 percent', font=small, fill=sp.INK); x += BW + 8
        pick = [shots[0], shots[len(shots) // 2]] if len(shots) > 1 else [shots[0]]
        for s in pick:
            mx, my = (s['drawnPx'][0] + s['groundPx'][0]) / 2, (s['drawnPx'][1] + s['groundPx'][1]) / 2
            cb = (int(mx - CW / 2), int(my - CH / 2), int(mx - CW / 2) + CW, int(my - CH / 2) + CH)
            for name, still in (('before', before), ('after', after)):
                sheet.paste(Image.fromarray(still).crop(cb).resize((CW * Z, CH * Z), Image.NEAREST), (x, y0)); d.text((x + 6, y0 + CH * Z + 4), f'{name}, 300 percent', font=small, fill=sp.INK); x += CW * Z + 8
        b, aa = a['before'], a['after']
        label = dict(ATTACKS)[card]
        sp.wrapped(d, (sp.PAD, y0 + max(BH, CH * Z) + 24), f'{label}, tick {a["tick"]}. MEASURED at {a["pxPerL"]:.2f} px a length: the scene listed {a["listed"]} shot(s) of radius {a["radiusL"]} L, each {min(a["stepPx"])} to {max(a["stepPx"])} px on from the tick before; '
                   f'before unlike after {a["beforeUnlikeAfterPx"]} px; in the tell before unlike after 0 px; without the shots the two trees are unlike in 0 px. AFTER: {aa["drawn"]} of {a["listed"]} flights drawn; FIT at the flight height {aa["fitFarthestPx"]} px at worst '
                   f'({a["fitWantedPx"]} allowed: ' + ('PASS' if aa['fitPasses'] else 'NOT PASSED BY THIS MEASURE: the bolt lies across the dark and bright edge of the NEXT line\'s mark, whose two colours are its own rims\' colours, so no pixel changes there; see fault (5)') + f'); the paint along its way {aa["paintAlongItsWayPx"][0]} to {aa["paintAlongItsWayPx"][1]} px; {aa["shadows"]} shadow(s), middle off the listed ground point {aa["shadowMiddleOffGroundPx"]} px at worst (0 wanted). '
                   f'BEFORE: {b["drawn"]} flights with paint at the flight height' + (f', fit {b["fitFarthestPx"]} px' if b['fitFarthestPx'] is not None else ' (the stand-in lies on the ground point)') + '.', small, sp.INK, W - 2 * sp.PAD)
    sp.wrapped(d, (sp.PAD, top + len(rows) * rowh + 4), faults, small, sp.INK, W - 2 * sp.PAD)
    stem = f'Dusk Knight - the Quarrelmasters bolt in flight, a sheet first, a real fight of land 1 BEFORE and AFTER, wide and upright phone at 100 and 300 percent - main {main_sha}'
    for p in write_sheet(sheet, os.path.join(HERE, 'proof'), stem, ends[1:]):
        print(p, os.path.getsize(os.path.join(HERE, 'proof', p)))
    print(json.dumps(out['windows']))


if __name__ == '__main__':
    main()
