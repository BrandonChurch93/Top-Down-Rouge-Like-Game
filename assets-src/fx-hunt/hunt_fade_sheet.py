#!/usr/bin/env python3
"""
THE WILD HUNT'S MARK BY THE GAME'S OWN PAINTER: WHOLE, AND THROUGH ITS FADE (step two of the lead's fx26 and fx28;
his fx29: "The cap 0.35 of the plan STANDS", the fade over the last half second my pick).

  python3 assets-src/fx-hunt/hunt_fade_sheet.py <stills> --main 988badfc --head <sha> --out assets-src/fx-hunt/proof

THE PAINTER IS THE GAME'S (src/world/effects/hunt.ts, huntMark, at weapon_ground_alpha_max). THE ITEM IS A STAND-IN
OF THE DEV PAGE (src/world/effects/dev/dev.ts, the way `game`): the rules' word for the mark is on no main yet, so
the page lists a twin under each foe the rules hold marked, in the Pyre Nova's ring's layer (on the ground, under
the danger marks and the bodies: the lead's row R215 asks that layer of the scene), with the foe's own radius, and
hands it to the game's painter with the rules' word. THE TIME LEFT IS LAID BY HAND, the same on every marked foe of
a picture: the mark's whole time, the first tick of the fade's stretch, three shares of the fade, its last tick.
<stills> holds, a floor and a window a folder, what the still job wrote (src/world/effects/dev/still.mjs
--huntfade <ticks>). The moments are the `alone` and `crowd` ones of hunt_mark_moments.json.
THE MOMENT SHOWN IS READ FROM THE PAGE, NOT FROM WHAT WAS LAID: the page draws a tick at the end of its step, so the
painter sees the ticks laid less that share (`drawn` of the facts: dev.ts, huntMarkDrawn, the sink the game's
painter was handed). Every count of ticks on the sheet is the ticks the painter saw.

PROVES before the sheet is written, and breaks if a proof fails:
  1. every cell with the mark differs from its twin, and no two cells shown are equal pixel for pixel;
  2. THE MARK IS MEASURED ON THE STILL, never read from the state it was laid into (hunt_mark_sheet.py, laid_by):
     the whole ring's middle against the foe's place (the offset, 0 wanted), its radius, no laid pixel near a
     diagonal, none outside its band. A FAINT OR COVERED picture is not read for the place and is named with its
     raw offset; the script breaks over a tenth of a window's pictures;
  3. IT IS WHOLE UNTIL THE FADE: the picture at the first tick of the fade's stretch equals the whole one pixel for
     pixel;
  4. IT FADES AND DOES NOT POP: on the pixels the whole ring lays, the mean colour step against the twin (CIE76)
     falls from each cell to the next (whole, 3/4, 1/2, 1/4 of the fade left, the last tick) and is still more
     than nothing on the last tick;
  6. IT IS GONE WHEN ITS LAST STEP IS OVER: the picture laid with its last tick's step over (-over) equals the twin
     pixel for pixel;
  5. THE BUILT RING AGAINST THE SHEET'S: the whole ring against the stand-in at the cap that the lead looked at
     (the page's own paint, typed in L): equal pixel for pixel, or the greatest difference said.
Every cell at the window's own pixels. The sheet is a JPG at the highest quality that stays under 3,000,000 B.
"""
import argparse
import hashlib
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from hunt_mark_sheet import BOLD, CH, CW, DIM, FLOORS, FLOOR_WORDS, FONT, GAP, GROUND, GUARD_LINE, INK, PARTNER, ROOT, SEEN, WARN, WINDOWS, WINDOW_WORDS, box_about, fit_text, laid_by, load, save_under, step  # noqa: E402

CASES = ['alone', 'crowd']
CASE_WORDS = {'alone': 'alone', 'crowd': 'in a crowd of marked and unmarked foes'}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('stills')
    ap.add_argument('--main', required=True)
    ap.add_argument('--head', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--moments', default=os.path.join(HERE, 'hunt_mark_moments.json'))
    a = ap.parse_args()
    moments = json.load(open(a.moments))
    look = moments['mark']
    settings = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))
    cap = settings['weapon_ground_alpha_max']['value']
    life_s = settings['f_wildhunt_mark_s']['value']
    rows, hashes, measures = [], {}, []
    faint = {w: 0 for w in WINDOWS}
    count = {w: 0 for w in WINDOWS}
    order = None
    for mo in [m for m in moments['moments'] if m['case'] in CASES]:
        floor, window, case, tick, foe = mo['floor'], mo['window'], mo['case'], mo['tick'], mo['foe']
        where = f'{floor} {window} t{tick}'
        folder = os.path.join(a.stills, mo['folder'])
        facts = json.load(open(os.path.join(folder, f'huntfade-{window}.json')))
        still = next((x for x in facts['stills'] if x['tick'] == tick), None)
        if still is None:
            raise SystemExit(f'hunt fade sheet: {folder} holds no still of tick {tick}')
        if still['unpainted']:
            raise SystemExit(f'hunt fade sheet: {where}: {still["unpainted"]} unpainted on the page')
        m = next((x for x in still['seen']['marked'] if x['id'] == foe), None)
        if m is None:
            raise SystemExit(f'hunt fade sheet: {where}: the rules hold no mark on foe {foe}')
        drawn, times = still['drawn'], still['times']
        # the ticks the painter SAW: those laid less the share of a step the page draws at
        lefts = {k: v - drawn for k, v in still['lefts'].items()}
        fading = [k for k in lefts if k.startswith('f') and k != 'fade']
        fading.sort(key=lambda k: -lefts[k])
        shown = ['whole'] + fading + ['last']
        if order is None:
            order = shown
        elif order != shown:
            raise SystemExit(f'hunt fade sheet: {where}: the cells are not those of the other moments')
        if not (lefts['whole'] == times['life'] - drawn and lefts['fade'] == times['fade'] and lefts['last'] == 1 and lefts.get('over', 0) == 0 and all(lefts[x] > lefts[y] for x, y in zip(['fade'] + fading, fading + ['last']))):
            raise SystemExit(f'hunt fade sheet: {where}: the ticks left are not in their order: {lefts}')
        pics = {k: load(os.path.join(folder, os.path.basename(f))) for k, f in still['files'].items()}
        H, W = pics['whole'].shape[:2]
        if (W, H) != (still['width'], still['height']):
            raise SystemExit(f'hunt fade sheet: {where}: the still is {W}x{H}, the window {still["width"]}x{still["height"]}')
        arcs_area = look['arcs'] * 2 * look['halfRad'] * m['ringPx'] * m['edgePx']
        got = {'floor': floor, 'window': window, 'case': case, 'tick': tick, 'foe': foe, 'body': m['body'], 'pxPerL': still['pxPerL'], 'place': [m['px'], m['py']], 'ringPx': m['ringPx'], 'edgePx': m['edgePx'],
               'near': m['near'], 'nearMarked': m['nearMarked'], 'lefts': lefts, 'laid': still['lefts'], 'drawnShareOfAStep': drawn, 'times': times, 'ride': facts['replay'], 'rideAs': facts['rideAs']}
        # 2. the place, on the whole ring
        g = laid_by(pics['whole'], pics['twin'], m, arcs_area)
        got['whole'] = g
        count[window] += 1
        if not g['read']:
            faint[window] += 1
        if 'step95' not in g:
            raise SystemExit(f'hunt fade sheet: {where}: the whole mark lays next to nothing on the still ({g["bandPx"]} px in its band)')
        if g['inGapPx'] != 0:
            raise SystemExit(f'hunt fade sheet: {where}: {g["inGapPx"]} laid pixels within {GAP} degrees of a diagonal: the ring is not broken')
        if g['strayPx'] > g['bandPx'] / 20:
            raise SystemExit(f'hunt fade sheet: {where}: {g["strayPx"]} pixels laid outside the ring\'s band ({g["bandPx"]} inside)')
        # 3. whole until the fade
        if not np.array_equal(pics['fade'], pics['whole']):
            raise SystemExit(f'hunt fade sheet: {where}: the first tick of the fade\'s stretch is not the whole mark pixel for pixel')
        # 6. gone when its last step is over
        if 'over' in pics:
            if not np.array_equal(pics['over'], pics['twin']):
                raise SystemExit(f'hunt fade sheet: {where}: with its last step over the mark is still on the still')
            got['goneWhenOver'] = True
        # 5. the built ring against the sheet's stand-in at the cap
        d = np.abs(pics['whole'].astype(np.int16) - pics['cap'].astype(np.int16))
        got['againstTheSheetsCap'] = {'equal': bool(d.max() == 0), 'greatest': int(d.max()), 'pixels': int((d.max(axis=-1) > 0).sum())}
        # 4. the fade, on the pixels the whole ring lays about this foe
        reach = int(np.ceil(m['ringPx'] + 3 * m['edgePx'] + 6))
        x0, y0, x1, y1 = max(0, int(m['px']) - reach), max(0, int(m['py']) - reach), min(W, int(m['px']) + reach + 1), min(H, int(m['py']) + reach + 1)
        twin = pics['twin'][y0:y1, x0:x1]
        laid = np.abs(pics['whole'][y0:y1, x0:x1].astype(np.int16) - twin.astype(np.int16)).max(axis=-1) > SEEN
        steps = {k: float(step(pics[k][y0:y1, x0:x1], twin)[laid].mean()) for k in shown}
        got['meanStep'] = steps
        got['shareOfWhole'] = {k: steps[k] / steps['whole'] for k in shown}
        got['shareLaid'] = {k: min(1.0, lefts[k] / times['fade']) for k in shown}
        for x, y in zip(shown, shown[1:]):
            if not steps[y] < steps[x]:
                raise SystemExit(f'hunt fade sheet: {where}: the mark is no weaker at {y} ({steps[y]:.2f}) than at {x} ({steps[x]:.2f})')
        if not steps['last'] > 0:
            raise SystemExit(f'hunt fade sheet: {where}: nothing of the mark on its last tick')
        if case == 'alone' and m['near'] != 0:
            raise SystemExit(f'hunt fade sheet: {where}: named alone, but {m["near"]} foes stand within the near reach')
        if case == 'crowd' and not (m['near'] >= 4 and m['nearMarked'] >= 1 and m['near'] > m['nearMarked']):
            raise SystemExit(f'hunt fade sheet: {where}: named a crowd of marked and unmarked, but near {m["near"]}, marked among them {m["nearMarked"]}')
        bx0, by0, bx1, by1 = box_about(m['px'], m['py'], CW, CH, W, H)
        got['box'] = [bx0, by0, bx1, by1]
        cut = {k: pics[k][by0:by1, bx0:bx1] for k in shown + ['twin']}
        for k in shown:
            if np.array_equal(cut[k], cut['twin']):
                raise SystemExit(f'hunt fade sheet: {where}: the cell {k} equals its twin')
        for k, c in cut.items():
            h = hashlib.sha256(c.tobytes()).hexdigest()
            if h in hashes:
                raise SystemExit(f'hunt fade sheet: the cell {where} {case} {k} equals the cell {hashes[h]}')
            hashes[h] = f'{where} {case} {k}'
        rows.append((cut, got))
        measures.append(got)
    for w in WINDOWS:
        if count[w] and faint[w] > count[w] / 10:
            names = [f'{m["floor"]} {m["case"]}' for m in measures if m['window'] == w and not m['whole']['read']]
            raise SystemExit(f'hunt fade sheet: {w}: {faint[w]} of {count[w]} pictures are faint or covered, over a tenth: {names}')
    want = [(f, w, c) for f in FLOORS for w in WINDOWS for c in CASES]
    have = {(m['floor'], m['window'], m['case']) for m in measures}
    for x in want:
        if x not in have:
            raise SystemExit(f'hunt fade sheet: no moment of {x}')
    rows.sort(key=lambda r: want.index((r[1]['floor'], r[1]['window'], r[1]['case'])))
    read = [m for m in measures if m['whole']['read']]
    worst_off = max(m['whole']['offsetPx'] for m in read)
    worst_rad = max(abs(m['whole']['radiusOffPx']) for m in read)
    equal_cap = sum(1 for m in measures if m['againstTheSheetsCap']['equal'])
    worst_cap = max(m['againstTheSheetsCap']['greatest'] for m in measures)
    times, lefts = measures[0]['times'], measures[0]['lefts']
    over = sum(1 for m in measures if m.get('goneWhenOver'))
    cols = order + ['twin']
    words = {'whole': f'WHOLE ({lefts["whole"]} ticks left)', 'last': 'ITS LAST TICK (1 left)', 'twin': 'NO MARK LAID (the twin)'}
    for k in order:
        if k not in words:
            words[k] = f'{lefts[k]} OF THE FADE\'S {times["fade"]} TICKS LEFT'
    # the sheet
    pad, head_h, col_h, label_h, sep = 16, 330, 26, 46, 4
    Wt = pad * 2 + len(cols) * CW + (len(cols) - 1) * sep
    Ht = head_h + col_h + len(rows) * (CH + label_h) + pad
    im = Image.new('RGB', (Wt, Ht), GROUND)
    dr = ImageDraw.Draw(im)
    title = "THE WILD HUNT'S MARK BY THE GAME'S OWN PAINTER: WHOLE, AND THROUGH ITS FADE. The item is a stand-in of the dev page; its time left is laid by hand."
    dr.text((pad, 12), title, font=fit_text(dr, title, BOLD, 30, Wt - 2 * pad), fill=INK)
    fade_s = life_s * times['fade'] / times['life']
    lines = [
        (f'Stills of the dev page on head {a.head[:8]} over main {a.main} (seed 20261202; each ride replayed in its own window), every cell at the window\'s own pixels. The painter is the game\'s (hunt.ts, huntMark) at the plan\'s cap {cap:.2f} (weapon_ground_alpha_max); the rules\' word is on no main yet, so the page lists the item, in the layer row R215 asks of the scene (under the danger marks and the bodies).', INK),
        (f'A mark stands {life_s:g} s ({times["life"]} ticks) and fades evenly over its last {times["fade"]} ticks ({fade_s:g} s). In each row: the same step of the same ride with the mark whole, at three shares of the fade, on its last tick, and with no mark laid.', INK),
        (f'MEASURED on the stills ({len(measures)} moments, {len(read)} read for the place): every cell with the mark differs from its twin, no two cells are equal; the whole ring\'s middle against the foe\'s place: worst offset {worst_off:.2f} px (0 wanted); its radius: worst {worst_rad:.2f} px off; no laid pixel within {GAP} degrees of a diagonal; the first tick of the fade\'s stretch equals the whole mark pixel for pixel in every moment; with its last step over the picture equals the twin in {over} of {len(measures)} (the ticks said are those the painter saw: the page draws a tick at the end of its step).', INK),
        (f'THE FADE, MEASURED: on the pixels the whole ring lays, the mean colour step against the twin (CIE76) falls from each cell to the next in every row and is more than nothing on the last tick (the shares under each row). THE BUILT RING AGAINST THE STAND-IN AT THE CAP that was looked at on Dec 9: equal pixel for pixel in {equal_cap} of {len(measures)} moments' + ('.' if equal_cap == len(measures) else f'; greatest difference {worst_cap} of 255 on a channel.'), INK),
        (GUARD_LINE, WARN),
        (PARTNER, DIM),
    ]
    # the head's lines are broken at the sheet's width, never shrunk under their size
    from PIL import ImageFont
    f17 = ImageFont.truetype(FONT, 17)
    y = 56
    for t, ink in lines:
        row = ''
        for word in t.split(' '):
            if row and dr.textlength(row + ' ' + word, font=f17) > Wt - 2 * pad:
                dr.text((pad, y), row, font=f17, fill=ink)
                y += 22
                row = word
            else:
                row = (row + ' ' + word) if row else word
        dr.text((pad, y), row, font=f17, fill=ink)
        y += 28
    if y > head_h:
        raise SystemExit(f'hunt fade sheet: the head is {y} px tall, {head_h} are kept for it')
    for ki, k in enumerate(cols):
        dr.text((pad + ki * (CW + sep), head_h + 2), words[k], font=fit_text(dr, words[k], BOLD, 16, CW), fill=WARN)
    for ri, (cut, m) in enumerate(rows):
        y = head_h + col_h + ri * (CH + label_h)
        for ki, k in enumerate(cols):
            im.paste(Image.fromarray(cut[k]), (pad + ki * (CW + sep), y))
        body = m['body'].replace('enemy_la1_', '').replace('_', ' ')
        g = m['whole']
        l1 = f'{FLOOR_WORDS[m["floor"]]} ({m["floor"]}), {WINDOW_WORDS[m["window"]]}, {CASE_WORDS[m["case"]]}: {body}, step {m["tick"]}; the ring {2 * m["ringPx"]:.0f} px across, {m["edgePx"]:.1f} px wide; ' + (f'offset {g["offsetPx"]:.2f} px (0 wanted), radius {g["radiusPx"]:.1f} of {m["ringPx"]:.1f} px' if g['read'] else f'FAINT OR COVERED, not read for the place (raw offset {g["offsetPx"]:.2f} px)') + f', {g["bandPx"]} px laid of {g["wantPx"]:.0f}'
        dr.text((pad, y + CH + 3), l1, font=fit_text(dr, l1, FONT, 15, Wt - 2 * pad), fill=INK if g['read'] else WARN)
        l2 = 'the mean step, and its share of the whole ring\'s (the share of the strength laid): ' + '; '.join(f'{words[k].split(" (")[0].lower()} {m["meanStep"][k]:.1f} = {m["shareOfWhole"][k] * 100:.0f} of 100 ({m["shareLaid"][k] * 100:.0f})' for k in order)
        dr.text((pad, y + CH + 23), l2, font=fit_text(dr, l2, FONT, 15, Wt - 2 * pad), fill=DIM)
    os.makedirs(a.out, exist_ok=True)
    name = f"Dusk Knight - The Wild Hunt's mark by the game's painter, whole and through its fade, the item a dev page stand-in - main {a.main} - {Wt}x{Ht}.jpg"
    path = os.path.join(a.out, name)
    q = save_under(im, path)
    json.dump({'main': a.main, 'head': a.head, 'seen': SEEN, 'gapDegrees': GAP, 'cap': cap, 'sheet': name, 'quality': q, 'bytes': os.path.getsize(path), 'worstOffsetPx': worst_off, 'worstRadiusOffPx': worst_rad,
               'equalToTheSheetsCap': equal_cap, 'greatestDifferenceToTheSheetsCap': worst_cap, 'faint': faint, 'pictures': count, 'measures': measures}, open(os.path.join(a.out, 'hunt-fade.measures.json'), 'w'), indent=1)
    print(f'hunt fade sheet: {name}: {os.path.getsize(path)} B at quality {q}')
    print(f'hunt fade sheet: {len(measures)} moments, {len(read)} read; worst offset {worst_off:.2f} px, worst radius {worst_rad:.2f} px; equal to the sheet\'s cap in {equal_cap}, greatest difference {worst_cap}')
    for m in measures:
        print(f'  {m["floor"]} {m["window"]:12s} {m["case"]:5s} t{m["tick"]} {m["body"]}: read {m["whole"]["read"]} off {m["whole"]["offsetPx"]:.2f}; ' + ' '.join(f'{k} {m["shareOfWhole"][k] * 100:.0f}' for k in order))


if __name__ == '__main__':
    main()
