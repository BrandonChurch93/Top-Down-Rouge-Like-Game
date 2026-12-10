#!/usr/bin/env python3
"""THE GREAT BARREL AS BUILT: its burst over the knight tick by tick, the smoke's cover read from the picture, and
the standing barrel. Proved before the sheet is written.

The lead's rulings of Dec 5, 2026, 4:07 PM MT on the draft's sheet: "(1) THE LOOK: GREAT, yes ... (2) ITS LIFE: 72
ticks, yes ... (4) THE STANDING BARREL: yours to lay from the giants painter's three keys by the third of the tell
... IT STANDS IN THE BODIES DEPTH ORDER BY ITS FOOT ... (6) FAULT (1), the smoke hides the knight: YES, mended at the
build: after the strike's last tick the smoke over the knight or over a live danger mark is never above half, shown
moving and held by a test". The code: src/world/effects/great.ts (greatBurst, smokeUnderRule, greatBarrel); the
tests: tests/world/effects/great.test.ts, great-order.test.ts.

The stills: `node src/world/effects/dev/still.mjs --greatbuilt 450 --level 1.5 --packed <pack>`, each of one tick of
one ride: `bare`; `tell-s<share>` the ring of card Bo4 at a share of its tell with the game's standing barrel beside
the knight, `-ring` the same with none; `panel-black`, `panel-white` a flat panel of the page's alone;
`ago<n>-whole` the game's burst n ticks after it burst, its middle on the knight's ground point, `-ring` the same
tick with no burst; `ago<n>-smoke-black`, `-white` the same burst with every piece but its smoke held back, over the
panel.

  python3 -u assets-src/fx-keg/great_built_sheet.py --main <sha7> wide:<folder> phoneUpright:<folder>

HOW THE SMOKE'S COVER IS READ: where the two panel stills differ by 250 of 255 or more in every channel the panel is
seen bare (the mask). On such a pixel the cover of the smoke is 1 - (white - black with smoke) / (white - black
without), the mean of the three channels: what the smoke lets through of the difference under it. It is the cover of
ALL the smoke laid there, one puff over another, read from the drawn picture and from no number of the code.

PROVED (the script stops where a check fails): the panel's own box against the place and size the page said (0
wanted); outside the panel the black and the white still are alike (the pair differs by the panel alone); every still
with a burst is unlike the same tick with none and unlike the tick before it; from the strike's last tick on the
greatest cover on any pixel is at most half; the barrel's still is unlike the ring's alone where it stands and like it
where the Bombardier still holds it. The figures go to proof/great-built-measured.json.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'fx-quarrel')); sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'fx-rings'))
import sheet_proof as sp
from sheet_file import write_sheet
from kegs_built_sheet import Sheet, W, PAD, BG, INK, DIM, facts_of, still, crop

SEEN = 250          # of 255: a pixel of the panel seen bare
HALF = 0.5          # the ruling's own word: "never above half"
TILE = 640
# the knight's box about his ground point, in L: the script's own, wide enough for horse and rider
KNIGHT = (-0.8, 0.8, -1.2, 0.2)


def thing(f, what):
    return next(t for t in f['laid']['things'] if t['what'] == what)


def main():
    main_sha = sys.argv[sys.argv.index('--main') + 1]
    wins = [a.split(':') for a in sys.argv[1:] if ':' in a and not a.startswith('/')]
    sheet, proof = Sheet(), {'main': main_sha, 'windows': {}}
    for window, folder in wins:
        P = proof['windows'][window] = {}
        name = sp.NAMES[window]
        F = facts_of(folder, 'greatbuilt', window)
        k = F[0]['pxPerL']; P['pxPerL'] = k
        first = window == wins[0][0]
        agos = sorted(int(f['what'][3:-6]) for f in F if f['what'].startswith('ago') and f['what'].endswith('-whole'))
        fb, bare = still(folder, F, 'bare')
        kn = fb['knight']; kx, ky = kn['px'], kn['py']
        # ---- THE STANDING BARREL -------------------------------------------------------------------------------------
        S = P['standing'] = {}
        tiles = []
        for s_ in ('0.17', '0.5', '0.83'):
            ft, t = still(folder, F, f'tell-s{s_}'); fr, ring = still(folder, F, f'tell-s{s_}-ring')
            g = thing(ft, 'great'); gx, gy = g['groundPx']
            own = (t != ring).any(axis=2)
            row = S[s_] = {'share': round(g['share'], 3), 'stands': g['stands'], 'fuse': g['fuse'], 'thePackHoldsTheBarrel': g['inPack'], 'windUpTicks': g['windUpTicks'], 'tellTicks': g['tellTicks']}
            if not g['stands']:
                assert not own.any(), (window, s_, 'a barrel before the wind-up is spent')
                row['ownPx'] = 0
                cap = f'{float(s_):g} of the tell (tick {round(g["share"] * g["tellTicks"])} of {g["tellTicks"]}): the wind-up ({g["windUpTicks"]} ticks) is not spent, the Bombardier still holds the barrel: NOTHING STANDS (proved like the ring alone)'
            else:
                assert own.any(), (window, s_, 'no barrel drawn')
                ys, xs = np.nonzero(own)
                x0, x1, y0, y1 = int(xs.min()), int(xs.max()) + 1, int(ys.min()), int(ys.max()) + 1
                row.update({'ownPx': int(own.sum()), 'boxPx': [x1 - x0, y1 - y0], 'boxMiddleOffTheSpotXPx': round((x0 + x1) / 2 - gx, 1), 'lowestRowUnderTheSpotPx': round(y1 - gy, 1), 'topOverTheSpotPx': round(gy - y0, 1)})
                assert abs(row['boxMiddleOffTheSpotXPx']) <= 1.5, (window, s_, row)
                stand = '' if g['inPack'] else ' A STAND-IN: the keg\'s standing picture (the pack holds no barrel yet)'
                cap = f'{float(s_):g} of the tell: the frame the code asks is {g["fuse"]}.{stand}. Its own pixels {x1 - x0}x{y1 - y0} px, their middle {row["boxMiddleOffTheSpotXPx"]:+.1f} px off the spot (0 wanted), {row["topOverTheSpotPx"]:.0f} px over it and {row["lowestRowUnderTheSpotPx"]:.0f} px under it (its shadow)'
            side = min(TILE, int(2 * g['ringRPx'] + 60))
            tiles.append((crop(t, gx, gy, side, side, 1), '100 percent: ' + cap))
            if g['stands'] and s_ == '0.5':
                z = int(1.6 * k)
                tiles.append((crop(t, gx, gy - z * 0.25, z, z, 3), '300 percent: the same still about the spot'))
        both = [s for s in S.values() if s['stands']]
        sheet.band(f'{name}: THE STANDING BARREL IN ITS RING (card Bo4), beside the knight, from the tick the Bombardier lets it go',
                   'The game\'s own greatBarrel on a carrier item of the dev page: WHERE IT LIES AMONG THE BODIES IS NOT SHOWN HERE (the scene lists no such item yet; tests/world/effects/great-order.test.ts holds the order, an expected fail today). '
                   + ('The pack holds no barrel: the keg\'s standing picture stands in, so the three fuse states are NOT seen on this sheet (the giants painter\'s three keys are in no pack yet).' if not all(s['thePackHoldsTheBarrel'] for s in both) else 'The pack holds the barrel\'s three frames.'),
                   tiles, per=0)
        # ---- THE PANEL (the measure's own ground) --------------------------------------------------------------------
        _, pb = still(folder, F, 'panel-black'); fpw, pw = still(folder, F, 'panel-white')
        b0 = thing(fpw, 'burst'); cx, cy = b0['ringPx']
        assert abs(cx - kx) <= 0.01 * k and abs(cy - ky) <= 0.01 * k, (window, 'the burst is not on the knight\'s ground point', cx, cy, kx, ky)
        dp = pw.astype(float) - pb.astype(float)
        mask = dp.min(axis=2) >= SEEN
        ys, xs = np.nonzero(mask)
        x0, x1, y0, y1 = int(xs.min()), int(xs.max()) + 1, int(ys.min()), int(ys.max()) + 1
        # the panel is cut by the window's edge where it reaches past it: the side is asked of the axis it fits in
        fits_x, fits_y = x0 > 0 and x1 < pw.shape[1], y0 > 0 and y1 < pw.shape[0]
        sides = [v for v, ok in ((x1 - x0, fits_x), (y1 - y0, fits_y)) if ok]
        assert sides, (window, 'the panel fits the window in neither axis')
        side_off = round(max(abs(v - b0['panelPx']) for v in sides), 1)
        mid_off = [round((x0 + x1) / 2 - cx, 1) if fits_x else None, round((y0 + y1) / 2 - cy, 1) if fits_y else None]
        assert side_off <= 1.5 and all(v is None or abs(v) <= 1.5 for v in mid_off), (window, 'the panel\'s place', side_off, mid_off)
        P['panel'] = {'saidSidePx': b0['panelPx'], 'drawnBoxPx': [x1 - x0, y1 - y0], 'sideOffPx': side_off, 'middleOffTheBurstsMiddlePx': mid_off, 'seenBarePx': int(mask.sum()), 'ofTheBoxShare': round(float(mask.sum() / ((x1 - x0) * (y1 - y0))), 3)}
        scale = dp.mean(axis=2)
        kb = (slice(max(0, int(ky + KNIGHT[2] * k)), int(ky + KNIGHT[3] * k)), slice(max(0, int(kx + KNIGHT[0] * k)), int(kx + KNIGHT[1] * k)))
        # ---- THE BURST, TICK BY TICK ---------------------------------------------------------------------------------
        L = P['burst'] = {}
        tiles, before, cover_before = [], None, None
        strike = b0['strikeTicks']; life = b0['lifeTicks']
        for ago in agos:
            fw, whole = still(folder, F, f'ago{ago}-whole'); _, ring = still(folder, F, f'ago{ago}-ring')
            _, sb = still(folder, F, f'ago{ago}-smoke-black'); _, sw = still(folder, F, f'ago{ago}-smoke-white')
            assert thing(fw, 'burst')['agoTicks'] == ago
            own = int((whole != ring).any(axis=2).sum())
            assert own > 0, (window, ago, 'no burst drawn')
            ds = sw.astype(float) - sb.astype(float)
            outside = float(np.abs(ds)[~mask & ~(np.abs(dp).max(axis=2) > 0)].max())
            assert outside == 0, (window, ago, 'the pair differs off the panel', outside)
            cover = np.where(mask, 1 - ds.mean(axis=2) / np.where(scale > 0, scale, 1), 0)
            in_knight = cover[kb][mask[kb]]
            assert in_knight.size > 0.9 * mask[kb].size, (window, 'the knight\'s box is not on the panel')
            row = L[str(ago)] = {'ownPxAgainstTheRingAlone': own, 'greatestCover': round(float(cover.max()), 3), 'pxOverHalf': int((cover > HALF).sum()), 'pxWithSmoke': int((cover > 0.02).sum()),
                                 'meanCoverWhereSmokeIs': round(float(cover[cover > 0.02].mean()), 3) if (cover > 0.02).any() else 0,
                                 'overTheKnightsBox': {'mean': round(float(in_knight.mean()), 3), 'greatest': round(float(in_knight.max()), 3)}}
            if before is not None:
                n = int((whole != before).any(axis=2).sum())
                assert n > 0, (window, ago, 'two ticks alike')
                row['unlikeTheTickBeforePx'] = n
                row['greatestStepOfCoverOnAPixel'] = round(float(np.abs(cover - cover_before).max()), 3)
            if ago >= strike:
                assert row['pxOverHalf'] == 0 and row['greatestCover'] <= HALF, (window, ago, 'the smoke is above half after the strike', row)
            before, cover_before = whole, cover
            when = 'IN THE STRIKE (the ring hurts; the rule is not asked)' if ago < strike else 'AFTER THE STRIKE'
            tiles.append((crop(whole, cx, cy, TILE, TILE, 1), f'tick {ago} of {life}, {when}: smoke\'s greatest cover on a pixel {row["greatestCover"]:.2f}, {row["pxOverHalf"]} px above half; over the knight\'s box mean {row["overTheKnightsBox"]["mean"]:.2f}, greatest {row["overTheKnightsBox"]["greatest"]:.2f}'))
        after = [L[str(a)] for a in agos if a >= strike]
        P['afterTheStrike'] = {'ticksShot': [a for a in agos if a >= strike], 'greatestCover': max(r['greatestCover'] for r in after), 'pxOverHalf': sum(r['pxOverHalf'] for r in after),
                               'overTheKnightsBoxGreatest': max(r['overTheKnightsBox']['greatest'] for r in after), 'overTheKnightsBoxMeanFromTo': [min(r['overTheKnightsBox']['mean'] for r in after), max(r['overTheKnightsBox']['mean'] for r in after)]}
        sheet.band(f'{name}: THE BURST OVER THE KNIGHT, TICK BY TICK (its middle on his own ground point; strike {strike} ticks, life {life}), 100 percent, {TILE} px about him',
                   f'The game\'s own greatBurst, whole. Under each still the smoke\'s cover as read from the SAME tick\'s pair of measuring stills (the smoke alone over the page\'s black and white panel). The ring is {2 * b0["ringRPx"]:.0f} px across{"" if 2 * b0["ringRPx"] < TILE else ": its rim lies outside these crops"}. AFTER THE STRIKE, {window}: greatest cover on any pixel {P["afterTheStrike"]["greatestCover"]:.2f} (half is the rule), {P["afterTheStrike"]["pxOverHalf"]} px above half.',
                   tiles, per=3)
        if first:
            a_ = strike
            _, sb = still(folder, F, f'ago{a_}-smoke-black'); _, sw = still(folder, F, f'ago{a_}-smoke-white')
            half = lambda arr: crop(arr, cx, cy, 940, 940, 1).resize((470, 470), Image.LANCZOS)
            sheet.band(f'{name}: HOW IT IS READ: the measuring pair of tick {a_}, 50 percent',
                       f'The page\'s panel ({P["panel"]["drawnBoxPx"][0]}x{P["panel"]["drawnBoxPx"][1]} px drawn, {b0["panelPx"]:.0f} said, {side_off} px off; its middle {mid_off} px off the burst\'s) hides the floor and the knight; the game\'s burst is laid over it with every piece but its smoke held back. Cover = 1 - (white - black with smoke) / (white - black without).',
                       [(half(pb), 'the black panel alone'), (half(pw), 'the white panel alone'), (half(sb), f'tick {a_}: the smoke alone over black'), (half(sw), f'tick {a_}: the smoke alone over white')], per=4)
    wn = [w for w, _ in wins]
    A = {w: proof['windows'][w]['afterTheStrike'] for w in wn}
    B = {w: proof['windows'][w]['burst'] for w in wn}
    ST = {w: proof['windows'][w]['standing'] for w in wn}
    w0 = wn[0]
    strike_rows = {w: {a: r for a, r in B[w].items() if int(a) < A[w]['ticksShot'][0]} for w in wn}
    last_step = {w: round(B[w][str(A[w]['ticksShot'][0] - 1)]['greatestCover'] - B[w][str(A[w]['ticksShot'][0])]['greatestCover'], 3) for w in wn}
    for w in wn:
        proof['windows'][w]['greatestCoverFallsOnTheStrikesLastTickBy'] = last_step[w]
    head_lines = [
        f'DUSK KNIGHT: THE GREAT BARREL AS BUILT (card Bo4, the stronger Powder-Badger): ITS BURST OVER THE KNIGHT TICK BY TICK AND ITS STANDING BARREL. ON THE DEV PAGE; THE SCENE LISTS NEITHER ITEM YET. NO TAKE. main {main_sha}.',
        sp.LINE,
        'WHAT IT IS: the lead\'s rulings of Dec 5, 4:07 PM MT on the draft\'s sheet: the look GREAT, the life of six strikes, the settings as the keg\'s; "(6) ... after the strike\'s last tick the smoke over the knight or over a live danger mark is never above half, shown moving and held by a test; the knight himself is never drawn under the smoke at more than that"; "(4) THE STANDING BARREL ... by the third of the tell ... IT STANDS IN THE BODIES DEPTH ORDER BY ITS FOOT". The code is src/world/effects/great.ts; nothing of the look is changed but the smoke\'s strength after the strike.',
        'HOW THE RULE IS BUILT (my pick, great.ts, smokeUnderRule): every puff is cut by the share that brings the heaviest point it lies over down to half, so no point of the picture is under more than half of smoke, wherever the knight or a mark is: the code asks neither. Through the strike each puff\'s weight comes down from its own to the rule\'s by even RATIOS, so the mass falls fastest early, under the flash, and comes onto the rule gently. (First built by even steps of each puff\'s paint: on this sheet\'s first stills the greatest cover then fell from 0.66 to 0.44 on the strike\'s last tick, a cliff; mended, a test first.) The test holds it on every tick of the life for many ids, by the puffs\' rectangles; this sheet reads it from the drawn picture.',
        f'MEASURED on the drawn stills by this script (assets-src/fx-keg/great_built_sheet.py; figures in proof/great-built-measured.json), {", ".join(wn)}: AFTER THE STRIKE (ticks {", ".join(str(a) for a in A[w0]["ticksShot"])}) the smoke\'s greatest cover on any pixel: ' + '; '.join(f'{w} {A[w]["greatestCover"]:.2f}, {A[w]["pxOverHalf"]} px above half, over the knight\'s box greatest {A[w]["overTheKnightsBoxGreatest"]:.2f}, mean {A[w]["overTheKnightsBoxMeanFromTo"][0]:.2f} to {A[w]["overTheKnightsBoxMeanFromTo"][1]:.2f}' for w in wn)
        + '. IN THE STRIKE (not ruled): ' + '; '.join(f'{w} ' + ', '.join(f'tick {a} {r["greatestCover"]:.2f}' for a, r in strike_rows[w].items()) for w in wn)
        + '. From the strike\'s last tick to the tick after it the greatest cover falls by ' + ', '.join(f'{w} {last_step[w]:.2f}' for w in wn)
        + '. The panel\'s side against the page\'s word: ' + ', '.join(f'{w} {proof["windows"][w]["panel"]["sideOffPx"]} px off' for w in wn) + ' (0 wanted); off the panel the pair is alike in every still. Every still with a burst is unlike the same tick with none and unlike the tick before it. THE STANDING BARREL: its own pixels\' middle off the spot: '
        + ', '.join(f'{w} {max(abs(s["boxMiddleOffTheSpotXPx"]) for s in ST[w].values() if s["stands"])} px' for w in wn) + ' (0 wanted); before the wind-up is spent the still is the ring\'s alone, pixel for pixel.',
        'NOT ON THIS SHEET, each said so nobody reads it in: (1) the barrel\'s own picture and its three fuse states (the giants painter\'s part is in no pack: the keg stands in); (2) the barrel\'s place among the bodies (the scene\'s list; an expected-fail test waits on it); (3) the game\'s interface and a clip (owed at the build, when the scene lists the items); (4) a live danger mark under the smoke after the strike (the rule asks no place, so it holds there as well; not shot); (5) iPad and sideways phone.',
        'WHAT A FRESH EYE WOULD FAULT, by the kinds of kit/FAULTS.md, no number given: (1) FLICKER OR POP: from the strike\'s last tick to the tick after it the whole red disc of the ring and the last of the flash go at once: a great fire becomes a small haze in one tick (the ring\'s end is the rules\' and the marks\'; the flash is spent with the strike, as ruled; the smoke has no part in it since the mend). (2) ONE THING READS AS ANOTHER: after the strike the cloud is thin and near the floor\'s own olive on this floor: it reads as dust kicked up, not as the smoke of a great barrel of powder; it is small at first (about two fifths of the ring across on the tick after the strike) and grows as it thins. (3) PARTS PASS THROUGH EACH OTHER: for about a dozen ticks after the strike the splinters, which the rule does not thin, lie on the knight and the bodies in the middle and break their outlines. (4) EMPTY OR UNFINISHED AREA: the standing barrel is a keg of a keg\'s size in a ring of 3.5 lengths: a stand-in, and it shows no fuse state. (5) STRETCHED OR SMEARED: UNKNOWN on this sheet: the middle\'s puffs are laid larger than the pack holds them (said on the draft\'s sheet); at this strength the softness is not seen.',
        'MY PICKS, each the lead\'s to rule: (G4) the rule holds EVERYWHERE and on every tick after the strike (the painter is handed neither the knight nor the marks; asking them of the scene would be a seam for a thinner rule): YES as built. (G5) Through the strike the smoke comes down to the rule by even ratios of its weight: YES; fault (1) is then the ring\'s end alone, left. (G6) Fault (2), the thin cloud: LEAVE IT: it is the ruling\'s own price; a darker smoke under the same half would read better on this floor and worse on a dark one: a Phase 3 look row. (G7) Fault (3), the splinters on the knight: LEAVE IT now (they are small, opaque and gone from him within a dozen ticks); the cure if Brandon faults it at play: no splinter is laid inside the knight\'s box, which wants the knight\'s place from the scene. (G8) The barrel under a body at its own height and never over the knight: YES (the test\'s rule).',
    ]
    f, small = sp.font(22), sp.font(15)
    probe = ImageDraw.Draw(Image.new('RGB', (W, 10)))
    hh = PAD
    for i, t in enumerate(head_lines):
        hh = sp.wrapped(probe, (PAD, hh), t, f if i == 0 else small, INK, W - 2 * PAD, 26 if i == 0 else 19) + 6
    head = Image.new('RGB', (W, hh + 6), BG); d = ImageDraw.Draw(head); y = PAD
    for i, t in enumerate(head_lines):
        y = sp.wrapped(d, (PAD, y), t, f if i == 0 else small, INK if i < 2 else DIM, W - 2 * PAD, 26 if i == 0 else 19) + 6
    im, ends = sheet.image(head)
    json.dump(proof, open(os.path.join(HERE, 'proof', 'great-built-measured.json'), 'w'), indent=1)
    names = write_sheet(im, os.path.join(HERE, 'proof'), f'Dusk Knight - BUILT the Great Barrels burst over the knight tick by tick with its smokes cover read from the picture, and its standing barrel as a stand-in, wide and upright phone - main {main_sha}', ends)
    for w in wn:
        print(w, proof['windows'][w]['panel'], A[w]); print(' ', ST[w])
        for a, r in B[w].items(): print('  ', a, r)
    print(names)


if __name__ == '__main__':
    main()
