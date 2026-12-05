#!/usr/bin/env python3
"""THE OUTLINE'S SHEET: three ways to look at the outline of the bodies; the plan's measure beside it.

The lead's order of Dec 4, 2026, 2:25 PM MT, on Brandon's question of 2:20 PM MT ("I wonder if the characters would
look better with a black outline instead of a white one? ... The white outline kind of feels like it's lowering the
sharpness or the quality of the actual characters."): "ONE SHEET, A DEV LEVER ALONE, NOTHING OF THE GAME CHANGED, no
take, no new painting. Three columns ... Rows, on land 1's painted floor at its palest and at its darkest place ...
wide at 100 percent with one inset at 300 percent, and the upright phone at 100 percent. ... THE NUMBERS beside it,
reported and no gate: the plan's own measure (game-plan/BALANCE-feel.md l.217: nine patches, the worst patch's 10th
percentile of the contour's contrast, the line 3.0 to 1) for the Boar Raider, the Gargoyle Hound and the darkest body
of land 1, in each column on both floors; and how many pixels of the painting each column covers on a Boar Raider at
the wide window's size."

  node src/world/bodies/dev/outline-still.mjs --seed <seed> --floors <folder of floors.json>
  python3 assets-src/body-common/outline-proof.py

NOTHING HERE IS BUILT: columns 2 and 3 are the bodies' dev page's lever (src/world/bodies/dev/dev.ts, outlineStill).

THE MEASURE (game-plan/BALANCE-feel.md l.217, read by this script as follows; no gate):
- a body's CONTOUR: the pixels of its own painting (no outline, no shadow) covered by half or more that touch a pixel
  covered by less (the plan's "original contour pixel"; the half is the plan's contour, read by name);
- the INK of a column: the body with that column's outline, the pixels covered by half or more;
- for each contour pixel the best ink within 2 px (the plan's reach) against the visible floor pixel nearest to it
  that nothing of the body covers (under 2 in 100), after the contact shadow: the higher of the two contrasts the
  lightest and the darkest ink there give, as (lighter + 0.05) / (darker + 0.05) of linear sRGB luminance;
- a PATCH: the body laid over land 1's painted floor at one of nine places, three by three, of the floor's cut (the
  palest place, the darkest place: 18 patches); the picture is laid by this script from the body's own coverage (its
  stills on flat black and on flat white) and held against the game's own still of the middle patch;
- the number said: the 10th of 100 of the contour's contrasts in a patch, and of the nine patches the worst.
THE PAINTING COVERED: of the pixels of a Boar Raider's own painting covered by half or more, how many the outline's
picture covers by half or more, and the outline's coverage summed over them (in pixels).
The script STOPS where two stills set side by side are one picture.
"""
import hashlib, importlib.util, io, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import sheet as S  # noqa: E402


def module(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


P = module('painted_proof', '../body-ice/painted-proof.py')
OUT = os.path.join(ROOT, 'out', 'work', 'bodies', 'outline')
PROOF = os.path.join(HERE, 'proof')
STEM = 'Dusk Knight - The outline, three ways to look at it (the bodies; nothing built)'
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
FLOORS = ['palest', 'darkest']
# the column heads, word for word as agreed with the knight's painter (its mail of 2:25 PM MT, mine of 2:27 PM MT)
HEADS = {
    'pair': 'AS BUILT: the dark edge and the pale line',
    'dark': 'THE DARK EDGE ALONE: no pale line, the painting shows up to the dark edge',
    'third': 'THE DARK EDGE WITH THE PALE LINE AT A THIRD of its strength',
}
TITLE = 'The outline: three ways to look at it. Nothing of this is built; the game is as in column 1.'
INSET, INSET_PX = 3, 112     # the sheet's own: the inset's zoom (the lead's 300 percent) and its side in px of the still
REACH = 2                    # the plan's: "the best actual rendered ink within 2 px" (game-plan/BALANCE-feel.md l.217)
BARE = 0.02                  # the sheet's own: a floor pixel is unpainted where the body covers under 2 in 100 of it
GRID = 3                     # the plan's nine patches, three by three


def plan_line(key):
    lines = json.load(open(os.path.join(ROOT, 'src', 'world', 'bodies', 'plan-lines.json')))
    return lines['values'][key]['value']


def lin(a):
    a = np.asarray(a, dtype=np.float64) / 255
    return np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)


def lum(rgb):
    l = lin(rgb)
    return 0.2126 * l[..., 0] + 0.7152 * l[..., 1] + 0.0722 * l[..., 2]


def ratio(a, b):
    return (np.maximum(a, b) + 0.05) / (np.minimum(a, b) + 0.05)


def main():
    said = json.load(open(os.path.join(OUT, 'OUTLINE.json')))
    hows, windows = said['hows'], said['windows']
    if hows != list(HEADS):
        sys.exit('STOPPED: the stills are not of the three columns')
    floors = json.load(open(os.path.join(ROOT, said['floors'])))

    def pic(path, sha):
        raw = open(os.path.join(ROOT, path), 'rb').read()
        if hashlib.sha256(raw).hexdigest() != sha:
            sys.exit(f'STOPPED: {path} is not the still its list names')
        return Image.open(io.BytesIO(raw)).convert('RGB')

    ones = {(o['body'], o['how'], o['parts'], o['window'], o['ground']): o for o in said['ones']}

    def cover(body, how, parts, window):
        """A still's own coverage and its colour times the coverage, from the same picture on flat black and on flat white."""
        k = np.asarray(pic(ones[(body, how, parts, window, 'black')]['file'], ones[(body, how, parts, window, 'black')]['sha256']), dtype=np.float64)
        w = np.asarray(pic(ones[(body, how, parts, window, 'white')]['file'], ones[(body, how, parts, window, 'white')]['sha256']), dtype=np.float64)
        return k, np.clip(1 - (w - k).mean(axis=2) / 255, 0, 1)

    half = float(plan_line('edge_contour_alpha_pct')) / 100

    bodies = [f"{b['look']}.{b['form']}" for b in said['bodies']]
    M = {'tree': S.tree(), 'browser': said['browser'], 'drawing': said['drawing'], 'contourAlpha': half, 'reachPx': REACH, 'bare': BARE, 'bodies': {}, 'check': {}}
    worst_check = 0
    for body in bodies:
        M['bodies'][body] = {}
        for window in windows:
            k0, a0 = cover(body, 'none', 'b', window)
            art = a0 >= half
            contour = art & ~ndimage.binary_erosion(art)
            body_lum = float(lum(np.clip(k0[art] / a0[art][:, None], 0, 255)).mean())
            rec = {'paintingPx': int(art.sum()), 'contourPx': int(contour.sum()), 'meanLuminance': body_lum, 'how': {}}
            for how in ['none', *hows]:
                k, a = cover(body, how, 'sbe', window)
                _, abe = cover(body, how, 'be', window)
                ink, bare = abe >= half, abe < BARE
                # the visible floor pixel nearest to each pixel that nothing of the body covers
                _, (iy, ix) = ndimage.distance_transform_edt(~bare, return_indices=True)
                per_floor = {}
                for floor in FLOORS:
                    f = floors[window][floor]
                    whole = np.asarray(Image.open(os.path.join(ROOT, f['file'])).convert('RGB'), dtype=np.float64)
                    h, w = a.shape
                    cy, cx = (whole.shape[0] - h) // 2, (whole.shape[1] - w) // 2   # the middle patch: where the game's still lays the floor
                    p10s = []
                    for gy in range(GRID):
                        for gx in range(GRID):
                            y, x = round(gy * (whole.shape[0] - h) / (GRID - 1)), round(gx * (whole.shape[1] - w) / (GRID - 1))
                            laid = np.clip(np.round(k + whole[y:y + h, x:x + w] * (1 - a[..., None])), 0, 255)
                            if how == 'pair' and (y, x) == (cy, cx):
                                o = ones[(body, 'pair', 'sbe', window, floor)]
                                d = float(np.abs(laid - np.asarray(pic(o['file'], o['sha256']), dtype=np.float64)).max())
                                M['check'][f'{body} {window} {floor}'] = d
                                worst_check = max(worst_check, d)
                            L = lum(laid)
                            hi = ndimage.maximum_filter(np.where(ink, L, -1.0), size=2 * REACH + 1)
                            lo = ndimage.minimum_filter(np.where(ink, L, 9.0), size=2 * REACH + 1)
                            ground = L[iy, ix]
                            c = np.maximum(ratio(hi, ground), ratio(lo, ground))[contour]
                            p10s.append(float(np.percentile(c, 10)))
                    per_floor[floor] = {'worst': min(p10s), 'best': max(p10s), 'patches': p10s}
                rec['how'][how] = per_floor
            # the painting covered by the outline's picture
            rec['covered'] = {}
            for how in hows:
                ke, ae = cover(body, how, 'e', window)
                rec['covered'][how] = {'halfOrMorePx': int((ae[art] >= half).sum()), 'sumPx': float(ae[art].sum())}
            M['bodies'][body][window] = rec
    M['checkWorst'] = worst_check
    print(f"MEASURED the measure's own laying against the game's own still of the middle patch, as built: the most a pixel's channel is apart is {worst_check:.0f} of 255 ({len(M['check'])} stills)")

    # the darkest painted body of land 1 (its painting's mean linear luminance, at the plan's 96.4 px a L: the upright phone)
    plan_window = 'phoneUpright'
    darkest = min(bodies, key=lambda b: M['bodies'][b][plan_window]['meanLuminance'])
    M['darkestBody'] = darkest
    named = {'body-la1-boar-raider.regular': 'the Boar Raider', 'body-la1-gargoyle-hound.regular': 'the Gargoyle Hound'}
    name_of = lambda b: named.get(b, 'the ' + b.split('.')[0].replace('body-la1-', '').replace('enemy_la1_', '').replace('-', ' ').replace('_', ' ').title().replace(' Elite', '') + (' as an elite' if b.endswith('.elite') else ''))
    # an elite and the Captain wear the rim by code outside the outline: their contour is the rim's, so the darkest body that wears no rim is said too
    rimmed = lambda b: b.endswith('.elite') or 'captain' in b
    darkest_bare = min([b for b in bodies if not rimmed(b)], key=lambda b: M['bodies'][b][plan_window]['meanLuminance'])
    M['darkestBodyWithNoRim'] = darkest_bare
    three = list(dict.fromkeys([*named, darkest, darkest_bare]))
    words = {'none': 'no outline', 'pair': 'column 1', 'dark': 'column 2', 'third': 'column 3'}
    for b in bodies:
        for window in windows:
            r = M['bodies'][b][window]
            print(f"MEASURED {name_of(b)}, {S.WINDOWS[window]}: luminance {r['meanLuminance']:.3f}; " + '; '.join(f"{floor}: " + ', '.join(f"{words[h]} {r['how'][h][floor]['worst']:.2f}" for h in ['none', *hows]) for floor in FLOORS)
                  + f"; painting {r['paintingPx']} px, covered " + ', '.join(f"{words[h]} {r['covered'][h]['halfOrMorePx']} px (sum {r['covered'][h]['sumPx']:.0f})" for h in hows))

    def numbers(window):
        """A line a body: the worst patch's number on the palest and on the darkest place, column by column."""
        px = next(o['pxPerL'] for o in said['ones'] if o['window'] == window)
        out = []
        for b in three:
            r = M['bodies'][b][window]['how']
            cells = '; '.join(f"{words[h]} {r[h]['palest']['worst']:.1f} and {r[h]['darkest']['worst']:.1f}" for h in ['none', *hows])
            note = ' (the darkest painted body of land 1' + ('; his contour is his gold rim\'s, which lies outside the outline' if rimmed(b) else '') + ')' if b == darkest and b not in named else ' (the darkest that wears no rim)' if b == darkest_bare and b not in named else ''
            out.append(f"   {name_of(b)[0].upper() + name_of(b)[1:]}{note}, {S.WINDOWS[window]}, {px:.2f} px a L, to 1 on the palest and on the darkest place: {cells}.")
        return out

    # THE SHEET: a part a floor
    os.makedirs(PROOF, exist_ok=True)
    for f in os.listdir(PROOF):
        if f.startswith(STEM):
            os.remove(os.path.join(PROOF, f))
    rows_said = said['rows']
    pairs, least = 0, None
    boar = M['bodies']['body-la1-boar-raider.regular']['wide']
    files = []
    for part, floor in enumerate(FLOORS, 1):
        bands = []
        colw = {}
        for window in windows:
            for row in list(dict.fromkeys(r['row'] for r in rows_said)):
                cells = [next(r for r in rows_said if (r['row'], r['how'], r['window'], r['floor']) == (row, how, window, floor)) for how in hows]
                pics = [pic(c['file'], c['sha256']) for c in cells]
                for i in range(len(pics)):
                    for j in range(i + 1, len(pics)):
                        d = np.abs(np.asarray(pics[i], dtype=np.int16) - np.asarray(pics[j], dtype=np.int16)).max(axis=2)
                        if pics[i].size != pics[j].size or not (d > 0).any():
                            sys.exit(f'STOPPED, no sheet: two stills set side by side are one picture or of two sizes: {row}, {window}, {floor}: {hows[i]} and {hows[j]}')
                        pairs += 1
                        least = int((d > 0).sum()) if least is None else min(least, int((d > 0).sum()))
                shown = []
                for c, im in zip(cells, pics):
                    if window == 'wide':
                        # the inset: about the still's middle (a row, the crowd) or about the head (one tall body), the still's own pixels three times
                        # (the row of five: a Boar Raider and the Gargoyle Hound beside it, so the inset is wider by the way between two of the row)
                        five = row == 'five'
                        step = round((c['bodies'][1]['x'] - c['bodies'][0]['x']) * c['pxPerL']) if five else 0
                        side_w, side_h = min(INSET_PX + step, im.width), min(INSET_PX, im.height)
                        x = (im.width - side_w) // 2 - step // 2
                        y = (im.height - side_h) // 2 if len(c['bodies']) > 1 else min(im.height - side_h, max(0, round(0.06 * im.height)))
                        inset = im.crop((x, y, x + side_w, y + side_h)).resize((side_w * INSET, side_h * INSET), Image.NEAREST)
                        shown.append(P.beside([im, inset]))
                    else:
                        shown.append(im)
                colw[window] = max(colw.get(window, 0), max(s.width for s in shown))
                bands.append((window, cells[0], shown))
        width = max(colw.values())

        def padded(im):
            out = Image.new('RGB', (width, im.height), S.BAND)
            out.paste(im, (0, 0))
            return out

        heads = P.beside([padded(P.label(f'({n}) {HEADS[how]}', colour=S.TITLE, width=width)) for n, how in enumerate(hows, 1)])
        rows = [heads]
        for window, c, shown in bands:
            rows.append(P.under([
                P.label(f"{S.WINDOWS[window]}, {c['pxPerL']:.2f} px a L, zoom {S.number(c['cameraZoom'])}, at 100 percent{' and, right of each, a part of it at 300 percent' if window == 'wide' else ''}: {c['what']}; land 1's painted floor at its {floor} place", width=len(hows) * (width + P.PAD)),
                P.beside([padded(s) for s in shown])], gap=4))
        lines = [
            "WHAT THIS IS. Brandon asked (Dec 4, 2026, 2:20 PM MT) whether the characters would look better with a black outline instead of a white one. Every body of the game wears two lines today: a DARK EDGE on the outside and, just inside it, a thin PALE LINE (ivory) that lies on the first pixel of the painting all the way round. The three columns show the same bodies at the same places three ways.",
            "COLUMN 1 is the game as it is built. COLUMNS 2 AND 3 ARE NOT BUILT: they are made on the bodies' test page by a lever that takes the pale line out of the outline's picture (column 2) or lays it at a third of its strength (column 3). No file of the game is changed, nothing is painted anew, no take. The bodies are generated WORKING pictures, not approved; the Ironclad Captain and the Giant Boar Raider are the giants' painter's.",
            f"ROWS: five regulars side by side; the Ironclad Captain with his gold rim; the Giant Boar Raider; a crowd of twelve. This part: land 1's painted floor at its {floor.upper()} place (part {part} of {len(FLOORS)}; the other part is the {FLOORS[1 - (part - 1)]} place). Wide window at 100 percent with a part of each still at 300 percent beside it; upright phone at 100 percent.",
            "THE NUMBERS, reported, no gate: the plan's own measure (game-plan/BALANCE-feel.md l.217) says how well a body's contour stands off the floor: nine patches of the floor, the worst patch's 10th of 100 of the contrasts round the contour; the plan's line is 3.0 to 1 and higher is better. 'No outline' is the painting with neither line.",
            *numbers('phoneUpright'), *numbers('wide'),
            f"THE PAINTING COVERED on one Boar Raider at the wide window's size (its own painting is {boar['paintingPx']} px): " + '; '.join(f"column {n}: {boar['covered'][h]['halfOrMorePx']} px covered by half or more, {boar['covered'][h]['sumPx']:.0f} px summed" for n, h in enumerate(hows, 1)) + '.',
            "SIZES: the Boar Raider is the plan's 0.55 L tall: 44.0 px in the wide window, 53.0 px on the upright phone. (The approved HUD picture draws its boar 0.66 x 0.76 L in a view 2.73 times larger; the plan's size holds.)",
            f"MEASURED by the script: the {pairs} pairs of stills set side by side (every two columns of a row, both parts) each differ, the least by {least} px." if part == len(FLOORS) else "MEASURED by the script: every two columns of a row differ (the count is on the last part).",
            STATUS,
        ]
        sheet = S.legend(P.under(rows, gap=P.GAP // 2), TITLE + f" THE BODIES, part {part} of {len(FLOORS)}: the {floor} place of the floor.", lines)
        file = f'{STEM}, part {part} of {len(FLOORS)}, the {floor} place, wide and upright phone at 100 percent - {sheet.width}x{sheet.height}.jpg'
        size = S.write(sheet, os.path.join(PROOF, file), fine=True)
        print(f'{file}  {size} bytes')
        files.append(file)
    M['pairs'], M['pairsLeastPx'], M['sheets'] = pairs, least, files
    print(f'MEASURED {pairs} pairs of stills set side by side each differ, the least by {least} px')
    json.dump(M, open(os.path.join(PROOF, 'outline-measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
