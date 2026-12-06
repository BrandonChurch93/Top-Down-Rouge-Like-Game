#!/usr/bin/env python3
"""THE KEGS' REDUCED FLASH, BEFORE AND AFTER, AND A KEG ON THE BADGER'S BACK AGAINST THE SET KEG: one sheet, proved.

The lead's ruling of Dec 5, 2026, 12:27 PM MT on sheet 5: "REDUCED stays paint of a fifth as you pick, BUT the smear
goes: lay the reduced flash UNDER the smoke and the splinters, or in the bursts own warm rim colour and not its pale
core, so that nothing grey lies over the smoke; if by your eye it still reads as dirt, then under reduced no flash at
all ... Your call between the two on the sheet; a strip of the first tick before and after in the hand-in, proved to
differ. THE SET KEGS SIZE STANDS if it is a keg of the Badgers own frame at the games size: one line in the hand-in
with the two measures (a keg on his back against the set keg, px, wide)".

The stills: `node src/world/effects/dev/still.mjs --kegsbuilt 450 --kegspart settings --level 1.5 --packed <pack>`
(`reduced-over`: the flash as it stood at 9af3c3ea, named by the dev page; `reduced-under`: the game's own now;
`reduced-none`: no flash; `set-off-b100`: flashing off; `badger*`: one key of the giants painter's part laid as a
picture at the pack's own size beside a set keg with no ring).

  python3 -u assets-src/fx-keg/kegs_reduced_sheet.py --main <sha7> wide:<folder> phoneUpright:<folder>

PROVED before the sheet is written (the script stops where a check fails): BEFORE and AFTER are unlike, AFTER is unlike
no flash at all (a flash is still laid) and unlike the ring alone; and THE SMEAR ITSELF is measured: on the smoke's own
pixels (those the still with no flash darkens against the ring alone) the mean gain of luminance against the still
with no flash, 0 wanted: AFTER must stand under a tenth of BEFORE. The Badger: his picture's own pixels against the
bare still (its box against the size the page said, its foot against its place, 0 wanted); the set keg's own pixels;
and the keg on his shoulder inside a box SET BY MY EYE on the drawn still (STATED as a box; the px are the still's).
The figures go to proof/kegs-reduced-measured.json. A new sheet under a new name: no sheet already sent is rewritten.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'fx-quarrel')); sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'fx-rings')); sys.path.insert(0, HERE)
import sheet_proof as sp
from sheet_file import write_sheet
from kegs_built_sheet import Sheet, W, PAD, BG, INK, DIM, facts_of, still, crop, own
from kegs_settings_sheet import lum, box

# The keg on the Badger's shoulder in the key lob-tell-3: a box set by eye on the wide still (x 801 to 834, y 437 to
# 469 with his ground point at 844.8, 594 and 80 px a length), kept here in lengths from his ground point.
BACK_KEG_L = (-0.5475, -1.9625, -0.135, -1.5625)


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
        fr, rings = still(folder, F, 'set-rings')
        fo, over = still(folder, F, 'reduced-over'); fu, under = still(folder, F, 'reduced-under'); fn, none = still(folder, F, 'reduced-none'); ff, off = still(folder, F, 'set-off-b100')
        assert (over != under).any(), (window, 'BEFORE and AFTER are alike')
        assert (under != none).any(), (window, 'AFTER lays no flash')
        assert (over != none).any() and (under != rings).any() and (none != rings).any(), (window, 'reduced')
        blasts = fr['laid']['things']
        # no flash under reduced against flashing off: equal in every blast's own box (ring's radius and 4 px); elsewhere on the
        # still a hit spark of the fight itself obeys Flashing too and may differ: its px are counted, not hidden
        P['noFlashUnderReducedEqualsFlashingOff'] = bool(all((box(none, t['ringPx'][0], t['ringPx'][1], int(t['ringRPx'] + 4)) == box(off, t['ringPx'][0], t['ringPx'][1], int(t['ringRPx'] + 4))).all() for t in blasts))
        P['noFlashUnderReducedUnlikeFlashingOffElsewherePx'] = int((none != off).any(axis=2).sum())
        rows = []
        for n, b in enumerate(blasts):
            cx, cy = b['ringPx']; R = b['ringRPx']; half = int(R + 4)
            base = lum(box(rings, cx, cy, half)); plain = lum(box(none, cx, cy, half))
            smoke = (base - plain) > 24          # the smoke's own pixels: where the blast with no flash darkens the ring alone
            assert smoke.sum() > 200, (window, 'no smoke found', int(smoke.sum()))
            per = {}
            for tag, a in (('BEFORE (over the smoke, pale core)', over), ('AFTER (under the smoke, warm alone)', under), ('no flash at all', none)):
                mine = lum(box(a, cx, cy, half))
                per[tag] = {
                    'unlikeRingsAlonePx': int((box(a, cx, cy, half) != box(rings, cx, cy, half)).any(axis=2).sum()),
                    'unlikeNoFlashPx': int((box(a, cx, cy, half) != box(none, cx, cy, half)).any(axis=2).sum()),
                    'lightAddedMean': round(float(np.clip(mine - base, 0, None).mean()), 2),
                    'smearOnTheSmokeMean': round(float(np.clip(mine - plain, 0, None)[smoke].mean()), 2),
                    'smearOnTheSmokeMost': int(round(float((mine - plain)[smoke].max()))),
                }
            keys = list(per)
            assert per[keys[1]]['smearOnTheSmokeMean'] < per[keys[0]]['smearOnTheSmokeMean'] / 10, (window, b['agoTicks'], per)
            assert per[keys[1]]['unlikeNoFlashPx'] > 0
            rows.append({'agoTicks': b['agoTicks'], 'smokePx': int(smoke.sum()), 'stills': per})
        P['reducedBeforeAndAfter'] = rows
        for n, b in enumerate(blasts):
            cx, cy = b['ringPx']; R = b['ringRPx']; side = int(2 * R + 40)
            per = rows[n]['stills']; keys = list(per)
            tiles = [(crop(rings, cx, cy, side, side, 2), 'the ring alone (no blast)')]
            for tag, a in zip(keys, (over, under, none)):
                s = per[tag]
                tiles.append((crop(a, cx, cy, side, side, 2), f'{tag}: paler than the smoke on the smoke\'s own {rows[n]["smokePx"]} px by {s["smearOnTheSmokeMean"]} in the mean, {s["smearOnTheSmokeMost"]} at most (0 wanted); light added in the ring\'s box {s["lightAddedMean"]}; {s["unlikeNoFlashPx"]} px unlike no flash'))
            when = 'THE STRIKE\'S FIRST TICK' if b['agoTicks'] == 0 else f'TICK {b["agoTicks"]} OF THE STRIKE'
            sheet.band(f'{name}: FLASHING REDUCED, {when}, 200 percent: BEFORE, AFTER, and no flash at all',
                       'BEFORE: the flash as it stood at 9af3c3ea (the dev page names it for this still). AFTER: the game now: the flash laid FIRST, under the smoke and the splinters, in the warm colour alone, plain paint of a fifth at most. The smear is MEASURED on the smoke\'s own pixels against the still with no flash.',
                       tiles, per=2)
        # ---- THE BADGER'S KEG AGAINST THE SET KEG --------------------------------------------------------------------
        fg, badger = still(folder, F, 'badger'); fk, kega = still(folder, F, 'badger-keg-alone'); fa, balone = still(folder, F, 'badger-alone')
        assert (badger != bare).any() and (kega != bare).any() and (balone != bare).any() and (kega != balone).any(), (window, 'badger')
        s = next(t for t in fg['laid']['things'] if t['what'] == 'set'); fr0 = next(t for t in fg['laid']['things'] if t['what'] == 'frame')
        assert fr0['held'], (window, 'the pack holds no key of the Badger')
        kx, ky = s['groundPx']; bx, by = fr0['groundPx']
        gk = own(kega, bare, kx, ky - 15, 40)
        assert gk is not None, (window, 'no set keg drawn')
        kw, kh = float(gk[0].max() - gk[0].min() + 1), float(gk[1].max() - gk[1].min() + 1)
        gb = own(balone, bare, bx, by - fr0['sizePx'][1] / 2, max(fr0['sizePx']) * 0.75)
        assert gb is not None, (window, 'no Badger drawn')
        bw, bh = float(gb[0].max() - gb[0].min() + 1), float(gb[1].max() - gb[1].min() + 1)
        x0, y0, x1, y1 = [v * k for v in BACK_KEG_L]
        row = {
            'setKegPx': [round(kw, 1), round(kh, 1)], 'setKegFootOffPx': [round(float((gk[0].max() + gk[0].min()) / 2 - kx), 1), round(float(gk[1].max() + 0.5 - ky), 1)],
            'badgerFrame': fr0['frame'], 'badgerSaidPx': fr0['sizePx'], 'badgerDrawnPx': [round(bw, 1), round(bh, 1)], 'badgerFootOffPx': round(float(gb[1].max() + 0.5 - by), 1),
            'kegOnHisShoulderBoxByEyePx': [round(x1 - x0, 1), round(y1 - y0, 1)], 'kegOnHisShoulderBoxAt': [round(bx + x0, 1), round(by + y0, 1), round(bx + x1, 1), round(by + y1, 1)],
            'setKegOfHisBreadth': round(kw / (x1 - x0), 2),
        }
        # the Badger's picture was drawn where and as large as the page said: its own pixels lie inside the said size, its foot on its place
        assert bw <= fr0['sizePx'][0] + 2 and bh <= fr0['sizePx'][1] + 2 and bh >= fr0['sizePx'][1] * 0.9, (window, row)
        assert abs(row['badgerFootOffPx']) <= 2, (window, row)
        assert abs(row['setKegFootOffPx'][0]) <= 1.5 and abs(row['setKegFootOffPx'][1]) <= 1.5, (window, row)
        P['badger'] = row
        cx, cy = (kx + bx) / 2, by - fr0['sizePx'][1] / 2 + 10
        cw, ch = int(abs(kx - bx) + 220), int(fr0['sizePx'][1] + 80)
        z = 12
        gx0, gy0 = int(bx + x0 - 12), int(by + y0 - 12); gw, gh = int(x1 - x0 + 24), int(y1 - y0 + 24)
        grid = Image.fromarray(balone[gy0:gy0 + gh, gx0:gx0 + gw]).resize((gw * z, gh * z), Image.NEAREST)
        d = ImageDraw.Draw(grid)
        d.rectangle([(bx + x0 - gx0) * z, (by + y0 - gy0) * z, (bx + x1 - gx0) * z, (by + y1 - gy0) * z], outline=(0, 255, 255), width=2)
        sgx0, sgy0 = int(kx - gw / 2), int(ky - gh + 6)
        sgrid = Image.fromarray(kega[sgy0:sgy0 + gh, sgx0:sgx0 + gw]).resize((gw * z, gh * z), Image.NEAREST)
        d2 = ImageDraw.Draw(sgrid)
        d2.rectangle([(gk[0].min() - 0.5 - sgx0) * z, (gk[1].min() - 0.5 - sgy0) * z, (gk[0].max() + 0.5 - sgx0) * z, (gk[1].max() + 0.5 - sgy0) * z], outline=(0, 255, 255), width=2)
        sheet.band(f'{name}: A KEG ON THE BADGER\'S SHOULDER AGAINST THE SET KEG',
                   f'One key of the giants painter\'s part ({fr0["frame"]}) laid as a picture at the pack\'s own size (no body of the rules; the page said {fr0["sizePx"][0]:.0f}x{fr0["sizePx"][1]:.0f} px, its own pixels drawn {bw:.0f}x{bh:.0f} px, its foot off its place {row["badgerFootOffPx"]} px, 0 wanted) and a set keg with no ring. '
                   f'THE TWO MEASURES: the set keg {kw:.0f}x{kh:.0f} px (its own pixels, MEASURED); the keg on his shoulder {x1 - x0:.0f}x{y1 - y0:.0f} px inside the box set BY MY EYE (cyan; STATED as a box: his keg is drawn tilted and his arm and his pack hide its lower end). That the pack\'s size of his key is the size his body is drawn at in a fight is STATED (the bodies\' painter is not mine).',
                   [(crop(badger, cx, cy, cw, ch, 1), '100 percent'), (crop(badger, cx, cy, cw, ch, 2), '200 percent'), (grid, f'his keg, {z} times, the box by eye'), (sgrid, f'the set keg, {z} times, its own pixels\' box')])
    w0 = proof['windows'][wins[0][0]]; r0 = w0['reducedBeforeAndAfter'][0]['stills']; kk = list(r0); bd = w0['badger']
    head_lines = [
        f'DUSK KNIGHT: THE KEGS\' FLASH UNDER FLASHING REDUCED, BEFORE AND AFTER (THE SMEAR GONE), AND A KEG ON THE BADGER\'S SHOULDER AGAINST THE SET KEG. main {main_sha}. A SHEET WITH THE HAND-IN.',
        sp.LINE,
        f'MY CALL (the lead, 12:27 PM: "Your call between the two on the sheet"): BOTH cures at once, PICK K11: the reduced flash is laid UNDER the smoke and the splinters AND in the warm colour alone (no pale core, the spark\'s picture tinted warm), still plain paint of a fifth at most. MEASURED on the first tick, {wins[0][0]}: paler than the smoke on the smoke\'s own pixels by {r0[kk[0]]["smearOnTheSmokeMean"]} in the mean BEFORE, {r0[kk[1]]["smearOnTheSmokeMean"]} AFTER (0 wanted); AFTER is unlike no flash at all on {r0[kk[1]]["unlikeNoFlashPx"]} px, so a flash is still laid. Under reduced with no flash the blasts\' own boxes are {"EQUAL pixel for pixel to" if w0["noFlashUnderReducedEqualsFlashingOff"] else "NOT equal to"} those under flashing off (elsewhere on the still {w0["noFlashUnderReducedUnlikeFlashingOffElsewherePx"]} px differ: a hit spark of the fight itself, which obeys Flashing too; not the keg\'s).',
        f'THE SET KEG\'S SIZE, the two measures, {wins[0][0]}: the set keg {bd["setKegPx"][0]:.0f}x{bd["setKegPx"][1]:.0f} px; the keg on his shoulder {bd["kegOnHisShoulderBoxByEyePx"][0]:.0f}x{bd["kegOnHisShoulderBoxByEyePx"][1]:.0f} px in my eye\'s box: the set keg {bd["setKegOfHisBreadth"]} of its breadth. MY READING: they do not differ by more than my box can tell (about 2 px a side); THE SET KEG\'S SIZE STANDS. If you hold 2 px a difference, the set keg takes his breadth by one figure.',
        'Every figure but the eye\'s box is MEASURED on the drawn still by this script (assets-src/fx-keg/kegs_reduced_sheet.py), which stops where BEFORE and AFTER are alike, where AFTER lays no flash, or where the smear AFTER is not under a tenth of the smear BEFORE.',
        'MY OWN FAULTS, by the kinds of kit/FAULTS.md, no number given: (1) READ: AFTER, the reduced flash is so faint (thin warm rays about the smoke, a warm breath on the ground) that a player may not see it at all; it is nearly the still with no flash. It does not read as dirt, so I keep it; "no flash at all" is one word (KEG_FLASH.reduced). (2) the keg on his shoulder is measured in a box of my eye, not by a script. (3) NOT SHOWN: iPad and the sideways phone; the blast moving under reduced.',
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
    json.dump(proof, open(os.path.join(HERE, 'proof', 'kegs-reduced-measured.json'), 'w'), indent=1)
    names = write_sheet(im, os.path.join(HERE, 'proof'), f'Dusk Knight - the kegs flash under Flashing reduced BEFORE and AFTER on the first tick with the smear measured, and a keg on the Badgers shoulder against the set keg, wide and upright phone - main {main_sha}', ends)
    for w, P in proof['windows'].items():
        for r in P['reducedBeforeAndAfter']:
            print(w, 'ago', r['agoTicks'], 'smoke px', r['smokePx'], {key[:6]: (v['smearOnTheSmokeMean'], v['smearOnTheSmokeMost'], v['lightAddedMean'], v['unlikeNoFlashPx']) for key, v in r['stills'].items()})
        print(w, 'none==off in the boxes', P['noFlashUnderReducedEqualsFlashingOff'], 'elsewhere px', P['noFlashUnderReducedUnlikeFlashingOffElsewherePx'], P['badger'])
    print(names)


if __name__ == '__main__':
    main()
