#!/usr/bin/env python3
"""THE BODIES UNDER THE BAR AT THE CLOSER VIEW, AND WHAT EACH CURE WOULD GIVE (the lead, Dec 6, 2026, 1:59 AM MT: "the two under the
bar: your pick of a cure with a sheet (the outline a shade stronger on those bodies, or the judged place moved, or the bar's
reading at the closer view), nothing built before my look").

Nothing of the game is changed by this script. It reads the judge's record (proof/outline-judge.json) and the judge's own stills
(out/work/bodies/judge, of the same run), takes of every (body, window) the judge names under the gate its lowest place, lays the
body there exactly as the judge does (the judge's own sums, called and typed nowhere again), and says the number three ways:
  as it is      the plan's reading, "the best actual rendered ink within 2 px" (game-plan/BALANCE-feel.md l.217), at any view;
  the reading   the same 2 px read at the size the plan names them at ("at 91 px full rig height", l.217; "at 96.4 px/L",
                l.216): at a closer view a body is larger, and the same share of it is the 2 px times the view's px a L over the
                plan's px a L, rounded to whole px. The plan's px a L is read from the floor's own still of the upright phone
                (FLOOR-PAINTED.json, basePxPerL), not typed;
  the edge      the body's own dark edge laid once more beneath it at a share of its strength (TRIED): a shade stronger, as a
                painter would lay it; the masks of the sum stay the body's own (STATED: the stronger edge's fringe is not re-read).
The judged place is not moved in any column: a place the rules allow is a place a body stands at.

  python3 assets-src/body-common/under-bar-proof.py            (after outline-judge.py, on its stills)
writes proof/under-bar.json and the sheet proof/Dusk Knight - the bodies under the bar at the closer view, three cures (<main>) - <W>x<H>.jpg
"""
import hashlib, importlib.util, io, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))


def module(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


O, S = module('outline_proof', 'outline-proof.py'), module('sheet', 'sheet.py')
OUT = os.path.join(ROOT, 'out', 'work', 'bodies', 'judge')
TRIED = (0.5, 1.0)     # the sheet's own: the shares of the edge laid once more
ZOOM = 3               # the sheet's own: the crop beside the 100 percent one
WIDE = 600             # the sheet's own: a crop wider than this at ZOOM is shown at ZOOM - 1


def main():
    M = json.load(open(os.path.join(HERE, 'proof', 'outline-judge.json')))
    # THE SHEET OF THE THREE CURES IS OF ONE RECORD: the judge's of 10009044 (Dec 6, 2026, 2:34 AM MT), which searched the ink
    # within 2 px at every view. The lead ruled on it (2:37 AM MT: the third cure stands, the search is the plan's length),
    # and the judge's record says `search` since: its numbers are the third column of that sheet. No sheet is made of it.
    if 'search' in M:
        sys.exit("STOPPED: the judge's record searches by the plan's length already (the ruling of Dec 6, 2026, 2:37 AM MT): the sheet of the three cures and proof/under-bar.json are of the record of 10009044 and stay as they are")
    said = json.load(open(os.path.join(OUT, 'OUTLINE.json')))
    ones = {(o['body'], o['how'], o['parts'], o['window'], o['ground']): o for o in said['ones']}
    half = float(O.plan_line('edge_contour_alpha_pct')) / 100
    gate = M['gate']
    floor_list = json.load(open(os.path.join(ROOT, 'out', 'work', 'bodies', 'FLOOR-PAINTED.json')))
    plan_px = [s for s in floor_list['stills'] if s['window'] == 'phoneUpright'][0]['basePxPerL']

    def pic(o):
        raw = open(os.path.join(ROOT, o['file']), 'rb').read()
        if hashlib.sha256(raw).hexdigest() != o['sha256']:
            sys.exit(f"STOPPED: {o['file']} is not the still its list names")
        return np.asarray(Image.open(io.BytesIO(raw)).convert('RGB'), dtype=np.float64)

    def cover(body, how, parts, window):
        k, w = pic(ones[(body, how, parts, window, 'black')]), pic(ones[(body, how, parts, window, 'white')])
        return k, np.clip(1 - (w - k).mean(axis=2) / 255, 0, 1)

    stills = {}

    def still(window, name):
        wk = [x for x in M['walk'][window] if x['still'] == name][0]
        if (window, name) not in stills:
            raw = open(os.path.join(ROOT, wk['file']), 'rb').read()
            if hashlib.sha256(raw).hexdigest() != wk['sha256']:
                sys.exit(f"STOPPED: {wk['file']} is not the still the judge's record names")
            stills[(window, name)] = np.asarray(Image.open(io.BytesIO(raw)).convert('RGB'), dtype=np.float64)
        return stills[(window, name)]

    # every (body, window) the judge names, its lowest place: on the whole floor, and in front of a solid
    asked = []
    for key in M['underGateWhole']:
        body, window = key.split(', ')
        w = M['bodies'][body]['windows'][window]['whole']
        asked.append((body, window, 'the open floor', 'first', w['atPx'], w['worst'], w['under'], w['places']))
    for key in M['underGateTouching']:
        body, window = key.split(', ')
        t = M['bodies'][body]['windows'][window]['touching']
        asked.append((body, window, f"in front of the {t['solid']['class']} solid {t['solid']['id']}", t['solid']['still'], t['atPx'], t['worst'], t['under'], t['places']))
    rows, cells = [], []
    for body, window, where, name, (x, y), was, under, places in asked:
        k0, a0 = cover(body, 'none', 'b', window)
        art = a0 >= half
        contour = art & ~ndimage.binary_erosion(art)
        k, a = cover(body, 'pair', 'sbe', window)
        _, abe = cover(body, 'pair', 'be', window)
        ke, ae = cover(body, 'pair', 'e', window)
        ink, bare = abe >= half, abe < O.BARE
        _, (iy, ix) = ndimage.distance_transform_edt(~bare, return_indices=True)
        px_l = M['bodies'][body]['windows'][window]['pxPerL']
        h, w = a.shape
        floor = still(window, name)[y:y + h, x:x + w]

        def number(under_px, reach):
            laid = np.clip(np.round(k + under_px * (1 - a[..., None])), 0, 255)
            L = O.lum(laid)
            hi = ndimage.maximum_filter(np.where(ink, L, -1.0), size=2 * reach + 1)
            lo = ndimage.minimum_filter(np.where(ink, L, 9.0), size=2 * reach + 1)
            c = np.maximum(O.ratio(hi, L[iy, ix]), O.ratio(lo, L[iy, ix]))
            return laid, float(np.percentile(c[contour], 10)), c

        laid, as_is, c = number(floor, O.REACH)
        if abs(as_is - was) > 1e-9:
            sys.exit(f'STOPPED: {body}, {window}: this laying gives {as_is}, the judge\'s record {was}: not the same stills')
        reach = max(1, round(O.REACH * px_l / plan_px))
        _, read, _ = number(floor, reach)
        more = {}
        for g in TRIED:
            more[g] = number(ke * g + floor * (1 - g * ae[..., None]), O.REACH)
        need = next((g for g in TRIED if more[g][1] >= gate), None)
        rows.append({'body': body, 'window': window, 'where': where, 'still': name, 'atPx': [x, y], 'pxPerL': px_l, 'asItIs': as_is, 'underPlaces': under, 'places': places,
                     'reachPx': O.REACH, 'reachAtViewPx': reach, 'readAtView': read, 'edgeOnceMore': {str(g): more[g][1] for g in TRIED}, 'edgeShareThatHolds': need})
        # where it reads weakest: the tenth of the contour with the lowest contrasts
        weak = contour & (c <= np.percentile(c[contour], 10))
        marked = laid.copy()
        marked[weak] = (255, 255, 255)
        z = ZOOM if w * ZOOM <= WIDE else ZOOM - 1
        cells.append((rows[-1], [Image.fromarray(laid.astype(np.uint8)), Image.fromarray(laid.astype(np.uint8)).resize((w * z, h * z), Image.NEAREST),
                                 Image.fromarray(marked.astype(np.uint8)).resize((w * z, h * z), Image.NEAREST)], z))
        print(f"MEASURED {body}, {S.WINDOWS[window]}, {where}, at ({x}, {y}) of the still {name}: as it is {as_is:.2f} ({under} of {places} places under {gate:g}); the plan's 2 px read at this view ({reach} px at {px_l:.2f} px a L, the plan's {plan_px:.2f}): {read:.2f}; the edge once more at "
              + ', '.join(f'{g:g}: {more[g][1]:.2f}' for g in TRIED))
    # the sheet: a row a place: every one of the open floor, and of the walk each body's lowest (all of them are in the file)
    lowest = {}
    for r, ims, g in cells:
        if r['still'] != 'first' and (r['body'] not in lowest or r['asItIs'] < lowest[r['body']][0]['asItIs']):
            lowest[r['body']] = (r, ims, g)
    cells = [c for c in cells if c[0]['still'] == 'first'] + list(lowest.values())
    size = 17
    font = ImageFont.load_default(size=size)
    pad, text_w = 14, 800
    heights = [max(im.height for im in ims) + 2 * pad for _, ims, _ in cells]
    width = pad + max(sum(im.width + pad for im in ims) for _, ims, _ in cells) + text_w
    sheet = Image.new('RGB', (width, sum(heights)), (24, 24, 26))
    draw, y = ImageDraw.Draw(sheet), 0
    for (r, ims, g), hgt in zip(cells, heights):
        x = pad
        for im in ims:
            sheet.paste(im, (x, y + pad))
            x += im.width + pad
        lines = [f"{r['body']}, {S.WINDOWS[r['window']]}, {r['where']}", f"at ({r['atPx'][0]}, {r['atPx'][1]}) of the still, {r['pxPerL']:.2f} px a L; {r['underPlaces']} of {r['places']} places under {gate:g}",
                 f"AS IT IS (2 px): {r['asItIs']:.2f}", f"THE PLAN'S 2 px READ AT THIS VIEW ({r['reachAtViewPx']} px): {r['readAtView']:.2f}",
                 'THE EDGE ONCE MORE: ' + ', '.join(f"at {k}: {v:.2f}" for k, v in r['edgeOnceMore'].items()),
                 f"pictures: 100%, {g}00%, {g}00% with the weakest tenth of the contour white"]
        for i, line in enumerate(lines):
            draw.text((x, y + pad + i * round(size * 1.4)), line, font=font, fill=(232, 230, 222))
        y += hgt
    under_read = [r for r in rows if r['readAtView'] < gate]
    title = f"Dusk Knight: the bodies the outline's judge names under its gate of {gate:g} to 1 at the closer view, each at its lowest place, and what each cure would give ({S.main_of()})"
    lines = ["Every picture is the body laid on the game's own still of land 1's painted floor at that place, by the judge's own laying (held against the game's still to a few of 255). Nothing here is built into the game.",
             f"{len(rows)} (a body, a window): {sum(1 for r in rows if r['still'] == 'first')} on the open floor, {sum(1 for r in rows if r['still'] != 'first')} in front of a solid of the level (the walk, on the stills with the view over a solid). Shown: every one of the open floor, and of the walk each body's lowest; all are in proof/under-bar.json.",
             f"THE PLAN'S 2 px READ AT THE VIEW (game-plan/BALANCE-feel.md l.217 names them \"at 91 px full rig height\", l.216 \"at 96.4 px/L\"): {len(rows) - len(under_read)} of {len(rows)} hold the gate, {len(under_read)} do not" + (': ' + '; '.join(f"{r['body']}, {S.WINDOWS[r['window']]} {r['readAtView']:.2f}" for r in under_read) if under_read else '') + '.',
             f"THE EDGE ONCE MORE beneath the body (a shade stronger): at {TRIED[0]:g} of its strength {sum(1 for r in rows if r['edgeOnceMore'][str(TRIED[0])] >= gate)} of {len(rows)} hold, at {TRIED[1]:g} {sum(1 for r in rows if r['edgeOnceMore'][str(TRIED[1])] >= gate)} of {len(rows)}.",
             "THE JUDGED PLACE MOVED: shown nowhere; a place the rules allow is a place a body stands at.",
             O.STATUS]
    out = S.legend(sheet, title, lines)
    for f in os.listdir(os.path.join(HERE, 'proof')):
        if f.startswith('Dusk Knight - the bodies under the bar at the closer view'):
            os.remove(os.path.join(HERE, 'proof', f))
    path = os.path.join(HERE, 'proof', f"Dusk Knight - the bodies under the bar at the closer view, three cures ({S.main_of()}) - {out.width}x{out.height}.jpg")
    kb = S.write(out, path)
    with open(os.path.join(HERE, 'proof', 'under-bar.json'), 'w') as f:
        json.dump({'tree': S.tree(), 'judgeTree': M['tree'], 'gate': gate, 'planPxPerL': plan_px, 'tried': list(TRIED), 'rows': rows, 'sheet': os.path.basename(path)}, f, indent=1)
        f.write('\n')
    print(f'WROTE {os.path.basename(path)} ({kb} bytes), proof/under-bar.json')


if __name__ == '__main__':
    main()
