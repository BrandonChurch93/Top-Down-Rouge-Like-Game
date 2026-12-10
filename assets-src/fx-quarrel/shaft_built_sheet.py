#!/usr/bin/env python3
"""THE ARROWED SHOT'S SHAFT AS BUILT, BEFORE AND AFTER ON SIXTEEN WAYS (the lead's ruling of Dec 5, 2026, 10:07 AM MT:
"YES, 0.8 of the disks radius for every arrowed shot, ONE figure (QUARREL.shaftWide), built in a sha AFTER T48 with
your two scripts as its measure"). The stills:
    node src/world/effects/dev/still.mjs --quarrel floor:450 --quarrelways 16 --shafts 0,0.7 [--quarrelrfrom assets-src/fx-quarrel/proof/bolt-measured.json] --level 1.5 --windows <w> --out out/work/<qmb|qcb>_<w>
(`game-shaft-0`: NO shaft named to the page, the game's painter as built; `game-shaft-0.7`: the share before the build,
named to the dev page), measured first by
    python3 assets-src/fx-quarrel/ways16_measure.py --as=quarrelmaster-built wide:qmb_wide ipad:qmb_ipad phoneSideways:qmb_side phoneUpright:qmb_up
    python3 assets-src/fx-quarrel/ways16_measure.py --as=crossbowman-built wide:qcb_wide ipad:qcb_ipad phoneSideways:qcb_side phoneUpright:qcb_up
    python3 assets-src/fx-quarrel/bolt_ride_measure.py --as=built 0.7:qbb_07 built:qbb_built
then
    python3 assets-src/fx-quarrel/shaft_built_sheet.py --main <main's short sha>
THE SCRIPT PROVES on the drawn stills, before it writes: the still before and the still after are unlike; the SHAFT'S
BREADTH claimed is measured on the still itself (the four straight ways: the paint across the shaft at the disk's
middle, lines and all, against the share x radius + the two lines both sides), the share AFTER read from the game's
own file src/world/effects/shots.ts and typed nowhere here; each cell's fit is the measured one. Stops where a check fails.
"""
import json, os, re, sys
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'fx-rings'))
import sheet_proof as sp
from sheet_file import write_sheet
from ways16_sheet import across

Z = 3
BEFORE, AFTER = '0.7', '0'
BANDS = (('quarrelmaster-built', 'wide', 'qmb_wide', "THE QUARRELMASTER'S BOLT"),
         ('crossbowman-built', 'wide', 'qcb_wide', "THE CROSSBOWMAN'S QUARREL"),
         ('quarrelmaster-built', 'phoneUpright', 'qmb_up', "THE QUARRELMASTER'S BOLT"))


def main():
    main_sha = sys.argv[sys.argv.index('--main') + 1]
    built = float(re.search(r'^\s*shaftWide:\s*([0-9.]+),', open(os.path.join(ROOT, 'src', 'world', 'effects', 'shots.ts')).read(), re.M).group(1))
    assert built != float(BEFORE), 'the game holds the share of before: nothing built'
    share = {BEFORE: float(BEFORE), AFTER: built}
    measured = {t: json.load(open(os.path.join(HERE, 'proof', f'ways16-{t}-measured.json'))) for t in ('quarrelmaster-built', 'crossbowman-built')}
    # every window of both, after the build: no way over the allowance
    for t, m in measured.items():
        assert sorted(m['windows']) == ['ipad', 'phoneSideways', 'phoneUpright', 'wide'], (t, sorted(m['windows']))
        for w, v in m['windows'].items():
            assert v['shafts'][AFTER]['passes'] and not v['shafts'][AFTER]['waysOver'], (t, w, v['shafts'][AFTER]['worstPx'], v['allowedPx'])
    ride = json.load(open(os.path.join(HERE, 'proof', 'bolt-ride-built-measured.json')))
    f, small = sp.font(20), sp.font(14)
    rows, proof = [], {'main': main_sha, 'shaftWideBuilt': built, 'shaftWideBefore': float(BEFORE), 'bands': [],
                       'allWindowsAfter': {t: {w: {'worstPx': v['shafts'][AFTER]['worstPx'], 'allowedPx': v['allowedPx'], 'worstBeforePx': v['shafts'][BEFORE]['worstPx'], 'waysOverBefore': v['shafts'][BEFORE]['waysOver']} for w, v in m['windows'].items()} for t, m in measured.items()}}
    for tag, window, name, title in BANDS:
        folder = os.path.join(ROOT, 'out', 'work', name)
        facts = json.load(open(os.path.join(folder, f'quarrel-{window}.json')))
        px = facts[0]['pxPerL']
        fb, bare = sp.load(folder, facts, 'bare')
        shots = sorted(fb['seen']['shots'], key=lambda s: round(float(np.degrees(s['way'])) % 360, 1))
        m = measured[tag]['windows'][window]
        stills = {}
        for sh in (BEFORE, AFTER):
            fa, arr = sp.load(folder, facts, f'game-shaft-{sh}')
            assert fa['opts']['shaft'] == float(sh) and fa['opts']['shots'] == 'game', fa['opts']
            assert (arr != bare).any(), (tag, window, sh)
            stills[sh] = arr
        unlike = int((np.abs(stills[BEFORE].astype(int) - stills[AFTER].astype(int)).sum(axis=2) > 0).sum())
        assert unlike > 0, (tag, window, 'before and after are equal pixel for pixel')
        r_px = shots[0]['r'] * px
        breadth = {}
        for sh in (BEFORE, AFTER):
            got = [across(stills[sh], bare, s, px) for s in shots if round(float(np.degrees(s['way']))) % 90 == 0]
            dark = max(2, round(sp.setting('shot_rim_dark_L') * px)); bright = max(1, round(sp.setting('shot_rim_bright_L') * px), dark)
            want = share[sh] * r_px + 2 * dark + 2 * bright
            assert len(got) == 4 and all(abs(g - want) <= 1.5 for g in got), (tag, window, sh, got, want)
            breadth[sh] = {'acrossPx': got, 'wantedPx': round(want, 2)}
        assert sum(breadth[AFTER]['acrossPx']) > sum(breadth[BEFORE]['acrossPx']) or (built - float(BEFORE)) * r_px < 1, (tag, window, breadth)
        proof['bands'].append({'what': tag, 'window': window, 'stills': name, 'pxPerL': px, 'radiusL': shots[0]['r'], 'radiusPx': round(r_px, 2), 'allowedPx': m['allowedPx'], 'unlikeBeforeAfterPx': unlike,
                               'before': {**breadth[BEFORE], 'worstFitPx': m['shafts'][BEFORE]['worstPx'], 'waysOver': m['shafts'][BEFORE]['waysOver']},
                               'after': {**breadth[AFTER], 'worstFitPx': m['shafts'][AFTER]['worstPx'], 'waysOver': m['shafts'][AFTER]['waysOver']}})
        rows.append((tag, window, title, stills, shots, px, m, breadth, unlike))
    r7, rb = ride['shafts'][BEFORE], ride['shafts']['built']
    proof['ride'] = {'before': {k: r7[k] for k in ('allowedPx', 'worstPx', 'over', 'of')}, 'after': {k: rb[k] for k in ('allowedPx', 'worstPx', 'over', 'of')},
                     'afterOverTicks': sorted({r['tick'] for r in rb['rows'] if r['fitPx'] > rb['allowedPx']})}
    json.dump(proof, open(os.path.join(HERE, 'proof', 'shaft-built-measured.json'), 'w'), indent=1)

    cell = max(int(round(0.56 * r[5])) for r in rows)
    W = sp.PAD * 2 + 16 * (cell * Z + 6)
    worst = proof['allWindowsAfter']
    allw = '; '.join(('his bolt ' if t.startswith('quarrelmaster') else 'the quarrel ') + ' '.join('%s %s of %s,' % (sp.NAMES[w], v['worstPx'], v['allowedPx']) for w, v in sorted(m.items())) for t, m in worst.items())
    rest = [r['fitPx'] for r in rb['rows'] if r['fitPx'] <= rb['allowedPx']]
    intro = (f'Main {main_sha}; seed 20261202; land 1, level 5, tick {rows[0][6]["tick"]}; the dev page: sixteen stand-in flights in a copy of the state, settled, each on its own way a sixteenth of a turn apart, drawn by THE GAME\'S OWN PAINTER (src/world/effects/shots.ts). '
             f'BEFORE: the shaft at {BEFORE} of the disk\'s radius, named to the dev page (the game before this build). AFTER: NO shaft named, the game as built, `QUARREL.shaftWide` = {built} read by this script from the game\'s file. No take; no frame more in a pack. '
             'THE RULE (game-plan/BALANCE-feel.md l.203, `shot_fit_tolerance_L`): no point of the disk that hurts lies farther than the allowance from a drawn pixel of the shot. '
             f'MEASURED AFTER, the worst of the sixteen ways in pixels, of the allowance: {allw} no way over in any of the four windows. '
             f'THE REAL RIDE of land 1\'s level 4 (the Quarrelmaster\'s three bolts, wide): before {r7["over"]} of {r7["of"]} readings over (worst {r7["worstPx"]} px of {r7["allowedPx"]}); after {rb["over"]} of {rb["of"]} over, at most {max(rest)} px on the others'
             + (f' and {rb["worstPx"]} px on tick {", ".join(str(t) for t in proof["ride"]["afterOverTicks"])}, where the next line\'s mark lies under the bolt: the reading across that mark\'s edge, not the fit. ' if rb['over'] else '. ')
             + 'Each cell: 300 percent, its way in degrees and the farthest point of its disk from paint in pixels (red where over the allowance). Under each band the same cells at 100 percent.')
    faults = ('WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md): at 100 percent before and after are told apart only side by side (one pixel of shaft in the wide window): the cure is of the rule, not of the look. '
              'The one reading over in the ride is NAMED, not cured: it is read across another mark\'s edge under the bolt. '
              'NOT SHOWN: a shot of a larger disk than his (none is in land 1; the share of the radius would fail again there: a row in shots.ts for the day one comes). The bolt moving is judged on its mark at the round\'s film, not here.')
    probe = ImageDraw.Draw(Image.new('RGB', (W, 800)))
    top = sp.PAD + 30 + (sp.wrapped(probe, (sp.PAD, 0), intro, small, sp.INK, W - 2 * sp.PAD) or 0) + 26
    bandh = [2 * (cell * Z + 42) + cell + 22 + 44 for _ in rows]
    tail = sp.wrapped(probe, (sp.PAD, 0), faults, small, sp.INK, W - 2 * sp.PAD) or 0
    sheet = Image.new('RGB', (W, top + sum(bandh) + tail + 24), sp.BG)
    d = ImageDraw.Draw(sheet)
    d.text((sp.PAD, sp.PAD), f'THE ARROWED SHOT\'S SHAFT, BUILT: BEFORE (shaft {BEFORE}) AND AFTER (the game as built, {built}) on sixteen ways, the fit of the disk measured on the drawn stills.', font=f, fill=sp.INK)
    sp.wrapped(d, (sp.PAD, sp.PAD + 30), intro, small, sp.INK, W - 2 * sp.PAD)
    d.text((sp.PAD, top - 22), sp.LINE, font=small, fill=sp.DIM)
    y, ends = top, []
    for (tag, window, title, stills, shots, px, m, breadth, unlike), h in zip(rows, bandh):
        ends.append(y)
        c = int(round(0.56 * px))
        d.text((sp.PAD, y), f'{title}, {sp.NAMES[window]}: disk radius {shots[0]["r"]} L = {shots[0]["r"] * px:.1f} px at {px:.2f} px a length; allowed {m["allowedPx"]} px; before and after unlike in {unlike} px.', font=small, fill=sp.INK)
        y += 22
        for sh, word in ((BEFORE, f'BEFORE, shaft {BEFORE}'), (AFTER, f'AFTER, as built ({built})')):
            v = m['shafts'][sh]
            for i, s in enumerate(shots):
                mx, my = s['drawnPx'][0], s['drawnPx'][1] - 0.02 * px
                box = (int(mx - c / 2), int(my - c / 2), int(mx - c / 2) + c, int(my - c / 2) + c)
                x = sp.PAD + i * (cell * Z + 6)
                sheet.paste(Image.fromarray(stills[sh]).crop(box).resize((c * Z, c * Z), Image.NEAREST), (x, y + 20))
                deg = f'{round(float(np.degrees(s["way"])) % 360, 1)}'
                fit = v['byWayDeg'][deg]
                d.text((x + 4, y + 2), f'{deg}: {fit} px', font=small, fill=(255, 96, 96) if fit > m['allowedPx'] else sp.INK)
            d.text((sp.PAD, y + c * Z + 22), f'{word}: worst {v["worstPx"]} px, {len(v["waysOver"])} of 16 ways over; MEASURED across the shaft and its lines on the four straight ways {breadth[sh]["acrossPx"]} px ({breadth[sh]["wantedPx"]} wanted).', font=small, fill=sp.INK)
            y += cell * Z + 42
        x = sp.PAD
        for sh in (BEFORE, AFTER):
            for s in shots:
                mx, my = s['drawnPx'][0], s['drawnPx'][1] + 0.1 * px
                sheet.paste(Image.fromarray(stills[sh]).crop((int(mx - c / 2), int(my - c / 2), int(mx - c / 2) + c, int(my - c / 2) + c)), (x, y)); x += c + 4
            x += 24
        d.text((sp.PAD, y + c + 2), '100 percent: the sixteen before, then the sixteen after.', font=small, fill=sp.INK)
        y += cell + 22 + 22
    sp.wrapped(d, (sp.PAD, y + 4), faults, small, sp.INK, W - 2 * sp.PAD)
    stem = f'Dusk Knight - the arrowed shots shaft BUILT, BEFORE and AFTER on sixteen ways with the fit of the disk measured, the Quarrelmasters bolt and the Crossbowmans quarrel, wide and upright phone at 100 and 300 percent - main {main_sha}'
    for p in write_sheet(sheet, os.path.join(HERE, 'proof'), stem, ends[1:]):
        print(p, os.path.getsize(os.path.join(HERE, 'proof', p)))
    print(json.dumps(proof)[:1800])


if __name__ == '__main__':
    main()
