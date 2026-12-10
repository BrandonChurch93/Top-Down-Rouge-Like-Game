#!/usr/bin/env python3
"""THE KEGS' BLAST UNDER THE PLAYER'S TWO SETTINGS, AND A SET KEG BESIDE LAND 1'S FOOD BARREL: one sheet, proved.

The lead's mail of Dec 5, 2026, 12:11 PM MT: "(b) your 5, the flash hides what is under it: ONE LINE, how many ticks
at full strength, and does the kegs flash obey the Flashing setting (reduced and off) and Effect brightness as the hit
flashes do? If it does not, that is owed in the same sha, red first, and the sheet shows the blast under on, reduced
and off." and "(a) your 2, the set keg against land 1s food barrel, both small brown casks: ... show a set keg beside
a food barrel at 100 percent, wide and upright phone, with the ring and at the first tick the keg stands".

The stills: `node src/world/effects/dev/still.mjs --kegsbuilt 450 --kegspart settings --level 1.5 --packed <pack>`
(the game's own painters of src/world/effects/kegs.ts on stand-in items; the food barrel a stand-in PROP of the rules'
kind `food` in a copy of the state, drawn by the scene's own painter of a prop; nothing of the rules' state written).

  python3 -u assets-src/fx-keg/kegs_settings_sheet.py --main <sha7> wide:<folder> phoneUpright:<folder>

EVERY STILL SET BESIDE ANOTHER IS PROVED UNLIKE IT before the sheet is written (the script stops where one is not), and
every size and place the sheet says is measured on the drawn still:
  the blast: each of the five stills against the rings alone inside the ring's box: the pixels unlike, the light it adds
    (the mean gain of luminance over the ring's box, 0 to 255) and the brightest pixel; the order on > reduced > off and
    100 > 50 > 25 is checked on those figures, and under off no pixel is brighter than the rings alone by more than the
    splinters' own paint allows (the figure is written, no bound typed);
  the casks: each keg's own pixels (the still of the kegs alone against the bare one) and each barrel's (the barrels
    alone against the bare one): breadth and height in px, the keg's foot against the place it was laid (0 wanted), the
    barrel's middle against the prop's place, and the mean colour of each.
The figures go to proof/kegs-settings-measured.json. A new sheet under a new name: no sheet already sent is rewritten.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'fx-quarrel')); sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'fx-rings')); sys.path.insert(0, HERE)
import sheet_proof as sp
from sheet_file import write_sheet
from kegs_built_sheet import Sheet, W, PAD, BG, INK, DIM, facts_of, still, crop, own

SETS = [('on', 100), ('reduced', 100), ('off', 100), ('on', 50), ('on', 25)]


def lum(a):
    return a[..., 0].astype(float) * 0.2126 + a[..., 1].astype(float) * 0.7152 + a[..., 2].astype(float) * 0.0722


def box(a, cx, cy, half):
    x0, y0 = int(round(cx - half)), int(round(cy - half))
    return a[y0:y0 + 2 * int(half), x0:x0 + 2 * int(half)]


def main():
    main_sha = sys.argv[sys.argv.index('--main') + 1]
    wins = [a.split(':') for a in sys.argv[1:] if ':' in a]
    sheet, proof = Sheet(), {'main': main_sha, 'windows': {}}
    for window, folder in wins:
        P = proof['windows'][window] = {}
        name = sp.NAMES[window]
        F = facts_of(folder, 'kegsbuilt', window)
        k = F[0]['pxPerL']; P['pxPerL'] = k
        fb, bare = still(folder, F, 'bare')
        # ---- THE BLAST UNDER THE TWO SETTINGS ------------------------------------------------------------------------
        fr, rings = still(folder, F, 'set-rings')
        assert (rings != bare).any(), (window, 'no ring drawn')
        blasts = fr['laid']['things']
        strike, life = None, None
        got = {}
        for word, pct in SETS:
            f, a = still(folder, F, f'set-{word}-b{pct}')
            got[(word, pct)] = (f, a)
            strike, life = f['laid']['things'][0]['strikeTicks'], f['laid']['things'][0]['lifeTicks']
        keys = list(got)
        for i in range(len(keys)):
            assert (got[keys[i]][1] != rings).any(), (window, keys[i], 'no blast drawn')
            for j in range(i + 1, len(keys)):
                assert (got[keys[i]][1] != got[keys[j]][1]).any(), (window, keys[i], keys[j], 'two stills alike')
        rows = []
        for n, b in enumerate(blasts):
            cx, cy = b['ringPx']; R = b['ringRPx']; half = int(R + 4)
            base = lum(box(rings, cx, cy, half))
            per = {}
            for (word, pct), (f, a) in got.items():
                assert f['laid']['things'][n]['agoTicks'] == b['agoTicks']
                mine = box(a, cx, cy, half)
                gain = lum(mine) - base
                per[f'{word}-b{pct}'] = {
                    'unlikeRingsAlonePx': int((mine != box(rings, cx, cy, half)).any(axis=2).sum()),
                    'lightAddedMean': round(float(np.clip(gain, 0, None).mean()), 2),
                    'darkAddedMean': round(float(np.clip(-gain, 0, None).mean()), 2),
                    'brightestPx': int(round(float(lum(mine).max()))),
                    'brightestGainPx': int(round(float(gain.max()))),
                }
            L = {key: v['lightAddedMean'] for key, v in per.items()}
            assert L['on-b100'] > L['reduced-b100'] > L['off-b100'], (window, b['agoTicks'], L)
            assert L['on-b100'] > L['on-b50'] > L['on-b25'], (window, b['agoTicks'], L)
            D = {key: v['darkAddedMean'] for key, v in per.items()}
            assert D['off-b100'] > D['on-b50'] > D['on-b25'], (window, b['agoTicks'], 'the smoke is not thinned by the brightness', D)
            rows.append({'agoTicks': b['agoTicks'], 'strikeTicks': strike, 'lifeTicks': life, 'ringRPx': R, 'ringBoxPx': 2 * half, 'stills': per})
        P['blastUnderSettings'] = rows
        for n, b in enumerate(blasts):
            cx, cy = b['ringPx']; R = b['ringRPx']
            side = int(2 * R + 40)
            zoom = 2 if n == 0 else 1
            r = rows[n]['stills']
            tiles = [(crop(rings, cx, cy, side, side, zoom), 'the ring alone (no blast)')]
            for word, pct in SETS:
                s = r[f'{word}-b{pct}']
                tiles.append((crop(got[(word, pct)][1], cx, cy, side, side, zoom), f'Flashing {word.upper()}, Effect brightness {pct}: light added {s["lightAddedMean"]}, dark added {s["darkAddedMean"]}, brightest pixel {s["brightestPx"]}; {s["unlikeRingsAlonePx"]} px unlike the ring alone'))
            when = 'THE STRIKE\'S FIRST TICK (the flash whole: the only tick at full strength)' if b['agoTicks'] == 0 else f'TICK {b["agoTicks"]} OF THE STRIKE\'S {strike} (the flash at {round(1 - b["agoTicks"] / strike, 2)} of its strength)'
            sheet.band(f'{name}: THE BLAST UNDER THE PLAYER\'S TWO SETTINGS, {when}, {zoom * 100} percent',
                       'MEASURED inside the ring\'s box against the still of the ring alone: "light added" and "dark added" are the mean gain and the mean loss of luminance over the box (0 to 255). '
                       'Flashing OFF: no flash at all, the smoke and the splinters stand. REDUCED: the flash as plain paint of a fifth at most, no added light. Effect brightness: every piece of the blast at the share (PICK K10). The ring is the rules\' danger mark, the scene\'s: no setting of these dims it.',
                       tiles, per=3 if zoom == 2 else 0)
        # ---- THE CASKS -----------------------------------------------------------------------------------------------
        fc, casks = still(folder, F, 'casks'); fk, kegs = still(folder, F, 'casks-kegs-alone'); fo, barrels = still(folder, F, 'casks-barrels-alone'); fq, crings = still(folder, F, 'casks-rings')
        assert (kegs != crings).any() and (crings != bare).any(), (window, 'casks: the rings alone')
        assert (casks != bare).any() and (kegs != bare).any() and (barrels != bare).any() and (kegs != barrels).any() and (casks != kegs).any() and (casks != barrels).any(), (window, 'casks')
        sets = [t for t in fc['laid']['things'] if t['what'] == 'set']; brs = [t for t in fc['laid']['things'] if t['what'] == 'barrel']
        pairs = []
        for s, b in zip(sets, brs):
            kx, ky = s['groundPx']; bx, by = b['groundPx']
            gk = own(kegs, crings, kx, ky - 15, 40)
            assert gk is not None, (window, 'no keg drawn', s)
            gb = own(barrels, bare, bx, by, b['radiusPx'] * 1.9)
            assert gb is not None, (window, 'no food barrel drawn', b)
            kw, kh = gk[0].max() - gk[0].min() + 1, gk[1].max() - gk[1].min() + 1
            bw, bh = gb[0].max() - gb[0].min() + 1, gb[1].max() - gb[1].min() + 1
            mean = lambda a, g: [int(round(v)) for v in a[(g[1] - 0.5).astype(int), (g[0] - 0.5).astype(int)].mean(axis=0)]
            row = {
                'ring': s['ring'], 'tellSpent': s['tellSpent'],
                'kegPx': [round(float(kw), 1), round(float(kh), 1)], 'kegFootOffPx': [round(float((gk[0].max() + gk[0].min()) / 2 - kx), 1), round(float(gk[1].max() + 0.5 - ky), 1)],
                'barrelPx': [round(float(bw), 1), round(float(bh), 1)], 'barrelBoxAboutItsPlacePx': {'left': round(float(gb[0].min() - 0.5 - bx), 1), 'right': round(float(gb[0].max() + 0.5 - bx), 1), 'top': round(float(gb[1].min() - 0.5 - by), 1), 'bottom': round(float(gb[1].max() + 0.5 - by), 1)},
                'barrelRadiusOfTheRulesPx': b['radiusPx'], 'kegMeanRGB': mean(kegs, gk), 'barrelMeanRGB': mean(barrels, gb),
                'kegOfBarrelBreadth': round(float(kw / bw), 2), 'kegOfBarrelHeight': round(float(kh / bh), 2),
                'apartPx': round(float(kx - bx), 1),
            }
            # the barrel was drawn about the prop's place: its place lies inside its own pixels' box
            q = row['barrelBoxAboutItsPlacePx']
            assert q['left'] < 0 < q['right'] and q['top'] < 0 < q['bottom'], (window, 'the food barrel is not drawn about its place', row)
            # the keg stands where it was laid (its foot on its place), and the barrel is a food barrel's size by the rules' own radius
            assert abs(row['kegFootOffPx'][0]) <= 1.5 and abs(row['kegFootOffPx'][1]) <= 1.5, (window, row)
            assert kw < bw and kh < bh, (window, 'the keg is not the smaller cask', row)
            pairs.append(row)
        P['casks'] = pairs
        xs = [t['groundPx'][0] for t in sets + brs]; ys = [t['groundPx'][1] for t in sets + brs]
        tall = (max(ys) - min(ys)) > (max(xs) - min(xs))
        tiles = []
        for s, b, row in zip(sets, brs, pairs):
            cx, cy = (s['groundPx'][0] + b['groundPx'][0]) / 2, s['groundPx'][1] - 10
            what = 'no ring (the keg and the barrel alone)' if not s['ring'] else ('the ring at THE FIRST TICK the keg stands' if s['tellSpent'] == 0 else 'the ring half spent')
            cap = f'{what}. Keg {row["kegPx"][0]:.0f}x{row["kegPx"][1]:.0f} px, food barrel {row["barrelPx"][0]:.0f}x{row["barrelPx"][1]:.0f} px: the keg {row["kegOfBarrelBreadth"]} of its breadth, {row["kegOfBarrelHeight"]} of its height. Keg\'s foot off its place {row["kegFootOffPx"][0]}, {row["kegFootOffPx"][1]} px (0 wanted). Mean colour keg {tuple(row["kegMeanRGB"])}, barrel {tuple(row["barrelMeanRGB"])}'
            tiles.append((crop(casks, cx, cy, 620 if not tall else 600, 300, 1), cap))
        sheet.band(f'{name}: A SET KEG (right) BESIDE LAND 1\'S FOOD BARREL (left), 100 percent',
                   'The food barrel is a stand-in PROP of the rules\' kind food in a copy of the state, drawn by the scene\'s own painter of a prop at the data\'s own radius; read back here from the drawn still. The ring IS drawn at the first tick of its tell (MEASURED here, on a stand-in ring); that the rules lay the ring on the very tick the keg stands is STATED until the scene hands the item at T49. In the middle pair the knight stands over the barrel\'s right edge.',
                   tiles)
        s, b = sets[-1], brs[-1]
        cx, cy = (s['groundPx'][0] + b['groundPx'][0]) / 2, s['groundPx'][1] - 20
        cw = int(abs(s['groundPx'][0] - b['groundPx'][0]) + 160)
        sheet.band(f'{name}: the same two with no ring, 300 percent', 'The barrel: pale orange staves, three iron hoops with rivets, bread, a haunch and apples heaped over its rim. The keg: far the smaller, dark staves, two hoops, a closed lid, a rope fuse with the code\'s flame and spark. (The barrel\'s own pixels measured above hold its shadow on the ground.)',
                   [(crop(casks, cx, cy, cw, 150, 3), '')])
    # ---- the head ---------------------------------------------------------------------------------------------------
    w0 = proof['windows'][wins[0][0]]
    b0 = w0['blastUnderSettings'][0]
    head_lines = [
        f'DUSK KNIGHT: THE KEGS\' BLAST UNDER FLASHING ON, REDUCED AND OFF AND UNDER EFFECT BRIGHTNESS 100, 50 AND 25; AND A SET KEG BESIDE LAND 1\'S FOOD BARREL. main {main_sha}. A SHEET BEFORE THE HAND-IN.',
        sp.LINE,
        f'THE ONE LINE (the lead, 12:11 PM): the flash is at full strength on ONE tick, the strike\'s first; it falls by a {b0["strikeTicks"]}th a tick and is gone with the strike ({b0["strikeTicks"]} ticks of the blast\'s {b0["lifeTicks"]}); a test holds it. It obeyed Flashing as built (off: none; reduced: plain paint of a fifth at most, never added light). It did NOT read Effect brightness: BUILT NOW, red first (2 failed of 29, then 29 passed), every piece of the blast at the share (PICK K10: the plan dims "explosion" layers; the keg in the air, set and rolling is an enemy\'s shot in flight and is not dimmed).',
        'Every figure is MEASURED on the drawn still by this script (assets-src/fx-keg/kegs_settings_sheet.py), which stops where two stills set side by side are alike, where the order on > reduced > off or 100 > 50 > 25 fails on the light measured, where the keg\'s foot is off its place, or where the keg is not the smaller cask.',
        'MY OWN FAULTS, by the kinds of kit/FAULTS.md, no number given: (1) MY FAULT 2 OF THE LAST SHEET WAS WRONG: at 100 percent, with no ring, the eye tells the two at once: the keg is a third of the barrel\'s breadth, dark where the barrel is pale orange, closed where the barrel is heaped with food, and lit. I had not laid them side by side. (2) READ: the set keg is SMALL in its ring and beside every prop; at the first tick the ring\'s fill is a small circle about its foot and the keg is the lesser thing (the lob\'s fault 1 again). (3) READ: at Effect brightness 25 the smoke is so thin that the blast is hardly a thing; the ring alone says where it struck. That is the plan\'s word for an explosion\'s layer, and the smoke and the splinters can be held whole by one word if you rule so. (4) UNDER REDUCED the first tick is a grey-green smear over the smoke, not a flash and not clean smoke. (5) the flash at full brightness still hides the ground and whatever stands in the ring\'s middle for its first ticks.',
        'MY PICKS: NO mark of paint on the keg (the two are told apart at 100 percent without the ring); the whole blast dimmed by Effect brightness (K10); under reduced the flash stays plain paint of a fifth. NOT SHOWN: iPad and the sideways phone; the kegs moving; a real Powder Ring beside a real food barrel of a ride (the barrel here is a stand-in prop).',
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
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    json.dump(proof, open(os.path.join(HERE, 'proof', 'kegs-settings-measured.json'), 'w'), indent=1)
    names = write_sheet(im, os.path.join(HERE, 'proof'), f'Dusk Knight - the kegs blast under Flashing on, reduced and off and Effect brightness 100, 50 and 25, and a set keg beside the food barrel at 100 percent, wide and upright phone - main {main_sha}', ends)
    for w, P in proof['windows'].items():
        for r in P['blastUnderSettings']:
            print(w, 'ago', r['agoTicks'], {key: (v['lightAddedMean'], v['darkAddedMean'], v['brightestPx']) for key, v in r['stills'].items()})
        for c in P['casks']:
            print(w, 'casks', c)
    print(names)


if __name__ == '__main__':
    main()
