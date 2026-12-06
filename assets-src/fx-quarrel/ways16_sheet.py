#!/usr/bin/env python3
"""THE SHEET OF THE ARROWED SHOT'S SHAFT ON SIXTEEN WAYS (the lead's ruling of Dec 5, 2026, 9:29 AM MT: "the shaft at
0.7 to 0.8 of the disks radius, a sheet and a drawn test on sixteen ways first, in a sha after T48"). Nothing built:
the game's painter draws every still (src/world/effects/shots.ts), the dev page alone names the shaft (dev.ts,
`quarrelsHere` `shaft`, `shaftAs`). Run after ways16_measure.py (both tags) and bolt_ride_measure.py:
    python3 assets-src/fx-quarrel/ways16_sheet.py --main <main's short sha>
THE SCRIPT PROVES on the drawn stills, before it writes: every still set beside another is unlike it; the SHAFT'S
BREADTH claimed is measured on the still itself (the flights on the row and up and down the picture: the paint across
the shaft at the disk's middle, lines and all, against shaft x radius + the two lines both sides); each cell's fit is
the measured one of the jsons. Stops where a check fails.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'fx-rings'))
import sheet_proof as sp
from sheet_file import write_sheet

Z = 3
BANDS = (('quarrelmaster', 'wide', 'qm16_wide', ('0.7', '0.8', '0.9'), "THE QUARRELMASTER'S BOLT"),
         ('crossbowman', 'wide', 'q16_wide', ('0.7', '0.8'), "THE CROSSBOWMAN'S QUARREL"),
         ('quarrelmaster', 'phoneUpright', 'qm16_up', ('0.7', '0.8'), "THE QUARRELMASTER'S BOLT"))


def across(still, bare, s, px):
    """The paint across the missile at the disk's middle, in pixels, for a flight on the row or up and down the picture."""
    x, y = int(s['drawnPx'][0]), int(s['drawnPx'][1])
    changed = np.abs(still.astype(int) - bare.astype(int)).sum(axis=2) > 0
    reach = int(s['r'] * px) + 2
    deg = round(float(np.degrees(s['way']))) % 180
    line = changed[y - reach:y + reach + 1, x] if deg == 0 else changed[y, x - reach:x + reach + 1]
    return int(line.sum())


def main():
    main_sha = sys.argv[sys.argv.index('--main') + 1]
    measured = {t: json.load(open(os.path.join(HERE, 'proof', f'ways16-{t}-measured.json'))) for t in ('quarrelmaster', 'crossbowman')}
    ride = json.load(open(os.path.join(HERE, 'proof', 'bolt-ride-shafts-measured.json')))
    lines_l = sp.setting('shot_rim_dark_L') + sp.setting('shot_rim_bright_L')
    f, small = sp.font(20), sp.font(14)
    rows, proof = [], {'main': main_sha, 'bands': []}
    for tag, window, name, shafts, title in BANDS:
        folder = os.path.join(ROOT, 'out', 'work', name)
        facts = json.load(open(os.path.join(folder, f'quarrel-{window}.json')))
        px = facts[0]['pxPerL']
        fb, bare = sp.load(folder, facts, 'bare')
        shots = sorted(fb['seen']['shots'], key=lambda s: round(float(np.degrees(s['way'])) % 360, 1))
        m = measured[tag]['windows'][window]
        stills = {}
        for sh in shafts:
            _, arr = sp.load(folder, facts, f'game-shaft-{sh}')
            assert (arr != bare).any(), (tag, window, sh)
            for o in stills.values():
                assert (arr != o).any(), (tag, window, sh, 'equal pixel for pixel')
            stills[sh] = arr
        r_px = shots[0]['r'] * px
        # the size claimed, on the still itself: the four flights on the row and up and down
        breadth = {}
        for sh in shafts:
            got = [across(stills[sh], bare, s, px) for s in shots if round(float(np.degrees(s['way']))) % 90 == 0]
            # the two lines as the painter lays them (shots.ts, lineWidths): whole device pixels, the dark at least 2, the bright at least the dark
            dark = max(2, round(sp.setting('shot_rim_dark_L') * px)); bright = max(1, round(sp.setting('shot_rim_bright_L') * px), dark)
            want = float(sh) * r_px + 2 * dark + 2 * bright
            assert len(got) == 4 and all(abs(g - want) <= 1.5 for g in got), (tag, window, sh, got, want)
            breadth[sh] = {'acrossPx': got, 'wantedPx': round(want, 2)}
        for a, b in zip(shafts, shafts[1:]):
            assert sum(breadth[b]['acrossPx']) > sum(breadth[a]['acrossPx']) or float(b) * r_px - float(a) * r_px < 1, (tag, window, a, b, breadth)
        proof['bands'].append({'what': tag, 'window': window, 'stills': name, 'pxPerL': px, 'radiusL': shots[0]['r'], 'radiusPx': round(r_px, 2), 'allowedPx': m['allowedPx'],
                               'shafts': {sh: {**breadth[sh], 'worstFitPx': m['shafts'][sh]['worstPx'], 'waysOver': m['shafts'][sh]['waysOver'], 'missilePx': m['shafts'][sh]['missilePx'],
                                               'unlikeFirstPx': int((np.abs(stills[sh].astype(int) - stills[shafts[0]].astype(int)).sum(axis=2) > 0).sum())} for sh in shafts}})
        rows.append((tag, window, title, shafts, stills, shots, px, m, breadth))
    json.dump(proof, open(os.path.join(HERE, 'proof', 'ways16-sheet-measured.json'), 'w'), indent=1)

    cell = max(int(round(0.56 * r[6])) for r in rows)        # a crop that holds the missile, its lines and its shadow's top
    W = sp.PAD * 2 + 16 * (cell * Z + 6)
    r7, r8 = ride['shafts']['0.7'], ride['shafts']['0.8']
    rest8 = max(r['fitPx'] for r in r8['rows'] if r['fitPx'] <= r8['allowedPx'])
    intro = (f'Main {main_sha}; seed 20261202; land 1, level 5, tick {rows[0][7]["tick"]}; the dev page: sixteen stand-in flights in a copy of the state, settled, each on its own way a sixteenth of a turn apart, drawn by THE GAME\'S OWN PAINTER '
             '(src/world/effects/shots.ts) with the shaft named; not a ride of the rules, nothing built, no take. THE RULE (game-plan/BALANCE-feel.md, `shot_fit_tolerance_L`): no point of the disk that hurts lies farther than the allowance from a drawn pixel of the shot. '
             f'WHY: in the real fight of land 1\'s level 4 the Quarrelmaster\'s bolt read over the allowance on {r7["over"]} of {r7["of"]} ticks (MEASURED again on the ride with the game\'s shaft 0.7: worst {r7["worstPx"]} px, {r7["allowedPx"]} allowed; '
             f'with the shaft at 0.8: {r8["over"]} of {r8["of"]} over, at most {rest8} px on the other {r8["of"] - r8["over"]} ticks and {r8["worstPx"]} px on the one tick where the next line\'s mark lies under the bolt, which is the reading across that mark\'s edge and not the fit). '
             'THE CAUSE, MEASURED HERE: the shaft is a share of the disk\'s radius and the two lines are whole pixels, so the bigger disk of his bolt leaves more bare floor beside the shaft than the Crossbowman\'s smaller one. '
             'Each cell: 300 percent, its way in degrees and the farthest point of its disk from paint in pixels (red where over the allowance). Under each band the same cells at 100 percent.')
    faults = ('WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md): nothing new at 0.8: at 100 percent the two shafts are told apart only side by side (one pixel in the wide window). At 0.9 the shaft nears the head\'s breadth and the arrow begins to read as a bar: ONE THING READS AS ANOTHER. '
              'NOT SHOWN: a shot of a larger disk than his (none is in land 1; the share of the radius would fail again there: a row for the day one comes). '
              'MY PICK: 0.8 for every arrowed shot (one figure, `QUARREL.shaftWide`): his bolt passes on the sixteen ways in the four windows and in the ride; the Crossbowman\'s quarrel passes at 0.7 and at 0.8 alike and gains one pixel of shaft. Built in a sha after T48, with these two scripts as its measure.')
    probe = ImageDraw.Draw(Image.new('RGB', (W, 600)))
    top = sp.PAD + 30 + (sp.wrapped(probe, (sp.PAD, 0), intro, small, sp.INK, W - 2 * sp.PAD) or 0) + 26
    bandh = [len(r[3]) * (cell * Z + 42) + cell + 22 + 44 for r in rows]
    tail = sp.wrapped(probe, (sp.PAD, 0), faults, small, sp.INK, W - 2 * sp.PAD) or 0
    sheet = Image.new('RGB', (W, top + sum(bandh) + tail + 24), sp.BG)
    d = ImageDraw.Draw(sheet)
    d.text((sp.PAD, sp.PAD), 'THE ARROWED SHOT\'S SHAFT ON SIXTEEN WAYS: the fit of the disk measured, the shaft at 0.7 (the game today), 0.8 and 0.9 of the disk\'s radius. A sheet first; nothing built; no take.', font=f, fill=sp.INK)
    sp.wrapped(d, (sp.PAD, sp.PAD + 30), intro, small, sp.INK, W - 2 * sp.PAD)
    d.text((sp.PAD, top - 22), sp.LINE, font=small, fill=sp.DIM)
    y, ends = top, []
    for (tag, window, title, shafts, stills, shots, px, m, breadth), h in zip(rows, bandh):
        ends.append(y)
        c = int(round(0.56 * px))
        d.text((sp.PAD, y), f'{title}, {sp.NAMES[window]}: disk radius {shots[0]["r"]} L = {shots[0]["r"] * px:.1f} px at {px:.2f} px a length; allowed {m["allowedPx"]} px.', font=small, fill=sp.INK)
        y += 22
        for sh in shafts:
            v = m['shafts'][sh]
            for i, s in enumerate(shots):
                mx, my = s['drawnPx'][0], s['drawnPx'][1] - 0.02 * px
                box = (int(mx - c / 2), int(my - c / 2), int(mx - c / 2) + c, int(my - c / 2) + c)
                x = sp.PAD + i * (cell * Z + 6)
                sheet.paste(Image.fromarray(stills[sh]).crop(box).resize((c * Z, c * Z), Image.NEAREST), (x, y + 20))
                deg = f'{round(float(np.degrees(s["way"])) % 360, 1)}'
                fit = v['byWayDeg'][deg]
                d.text((x + 4, y + 2), f'{deg}: {fit} px', font=small, fill=(255, 96, 96) if fit > m['allowedPx'] else sp.INK)
            d.text((sp.PAD, y + c * Z + 22), f'shaft {sh}: worst {v["worstPx"]} px, {len(v["waysOver"])} of 16 ways over; MEASURED across the shaft and its lines on the four straight ways {breadth[sh]["acrossPx"]} px ({breadth[sh]["wantedPx"]} wanted).', font=small, fill=sp.INK)
            y += cell * Z + 42
        x = sp.PAD
        for sh in shafts[:2]:
            for s in shots:
                mx, my = s['drawnPx'][0], s['drawnPx'][1] + 0.1 * px
                sheet.paste(Image.fromarray(stills[sh]).crop((int(mx - c / 2), int(my - c / 2), int(mx - c / 2) + c, int(my - c / 2) + c)), (x, y)); x += c + 4
            x += 24
        d.text((sp.PAD, y + c + 2), f'100 percent: the sixteen at shaft {shafts[0]}, then the sixteen at shaft {shafts[1]}.', font=small, fill=sp.INK)
        y += cell + 22 + 22
    sp.wrapped(d, (sp.PAD, y + 4), faults, small, sp.INK, W - 2 * sp.PAD)
    stem = f'Dusk Knight - the arrowed shots shaft on sixteen ways, the fit of the disk measured at shaft 0.7, 0.8 and 0.9, the Quarrelmasters bolt and the Crossbowmans quarrel, wide and upright phone at 100 and 300 percent - main {main_sha}'
    for p in write_sheet(sheet, os.path.join(HERE, 'proof'), stem, ends[1:]):
        print(p, os.path.getsize(os.path.join(HERE, 'proof', p)))
    print(json.dumps(proof)[:1500])


if __name__ == '__main__':
    main()
