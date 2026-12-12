#!/usr/bin/env python3
"""THE SIGHT'S GLINT OVER THE HEAD OF THE NOCKED QUARREL, EVERY STEP OF W3 IN THE GAME'S OWN LINE, FOUR WINDOWS
(G5 of src/world/effects/shots.ts; the knight painter's finding of Dec 11, 2026, 5:56 AM MT: the white star lay over
the crimson head of the Brigand Crossbowman's quarrel). The stills, one window after another (the bowman's own tick
differs from window to window: the page's rider is not a stored ride):
    node src/world/effects/dev/still.mjs --windows <w> --packed public/assets --out out/work/glint --level 1.2 \
        --glintfilm <tick>:<n> [--glintid <id>] --glintlooks none,centred,game
then
    python3 assets-src/fx-quarrel/glint_sheet.py --main <main's short sha> [--from out/work/glint]
Each still is a cut of 1.2 L about his sight out of the game's whole picture: the glint laid by HIS BODY'S painter on
the game's own line (src/world/bodies/sight.ts); the page lays none and only names the look for a picture (`none`: no
glint; `centred`: the star on the sight as it stood until G5; `game`: the look in force).
THE SCRIPT PROVES on the drawn stills, before it writes, a window at a time:
  - the three stills of a step are unlike pixel for pixel wherever a glint is laid (every step of W3 but its first:
    there the glint has not opened, G3, and the three are one picture: that too is held);
  - THE RED: the crimson pixels of the quarrel's head within 0.1 L of the sight (the knight painter's own measure) are
    counted on each still; with the look in force no fewer stand than with no glint on any step;
  - THE PLACE: the paint the look in force adds is read back from the still (what differs from the still with no
    glint): none of it at or under the sight's row; its lowest row as far over the sight as the game's file says
    (`lift` of the shot's disk radius, read from shots.ts and the card, typed nowhere here) within a pixel and a half;
    the middle of its light (the mean column of its light pixels) from the sight's column: the offset measured, 0
    wanted, held within a pixel;
  - THE SIZE: the breadth of the glint's whole paint (light and dark edge; the light alone starves short of its tips
    by where the picture's grid falls, the picture being drawn without softened edges) measured on the key's last step
    for the look in force and for the star of until now: each no narrower than its light by the file less two pixels
    and no broader than its light and dark edge by the file and a pixel (`size`, `arm`, the card's radius and the
    bodies' dark edge read from the game's files), and the look in force narrower than the star of until now.
It stops where a check fails. The measures go to proof/glint-measured.json.
"""
import json, os, re, sys
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'fx-rings'))
import sheet_proof as sp
from sheet_file import write_sheet

WINDOWS = ('wide', 'ipad', 'phoneUpright', 'phoneSideways')
LOOKS = (('none', 'NO GLINT'), ('centred', 'UNTIL NOW: THE STAR ON THE SIGHT'), ('game', 'NOW (G5): THE STAR OVER THE HEAD'))
ZOOM = {'wide': 3, 'ipad': 2, 'phoneUpright': 2, 'phoneSideways': 2}
NEAR_L = 0.1          # the knight painter's own measure: "red within 0.1 L of the sight"
CELL_L = (0.25, 0.45, 0.35, 0.35)   # the cell of the sheet about the sight: before him, behind, over, under (L)
SHOTS = open(os.path.join(ROOT, 'src', 'world', 'effects', 'shots.ts')).read()
GLINT = SHOTS[SHOTS.index('export const GLINT = {'):SHOTS.index('export type GlintLook')]


def glint(name):
    return float(re.search(r'^\s*%s:\s*([0-9.]+),' % name, GLINT, re.M).group(1))


LIFT, SIZE, ARM = glint('lift'), glint('size'), glint('arm')
_o = re.search(r'^\s*openOver:\s*([0-9.]+)\s*/\s*([0-9.]+),', GLINT, re.M)
OPEN_OVER = float(_o.group(1)) / float(_o.group(2))
EDGE_L = sp.setting('edge_dark_L')      # the bodies' whole dark edge, by name
VIEWS = json.load(open(os.path.join(ROOT, 'src', 'data', 'views.json')))
R_L = VIEWS['behaviourAttacks']['cards']['Single Bolt, Skirmisher']['numbers']['shotDiameter_L'] / 2
BG, INK, DIM, RED = (24, 24, 28), (236, 236, 236), (168, 168, 172), (255, 120, 120)


def crimson(a):
    r, g, b = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 2].astype(int)
    return (r >= 140) & (g <= 80) & (r - g >= 100) & (b >= g)


def stop(why):
    raise SystemExit('glint_sheet: STOPPED: ' + why)


def main():
    args = sys.argv[1:]
    main_sha = args[args.index('--main') + 1] if '--main' in args else stop('--main <short sha> is wanted')
    src = args[args.index('--from') + 1] if '--from' in args else 'out/work/glint'
    measured, bands = {'main': main_sha, 'lift_ofTheShotsRadius_shots.ts': LIFT, 'size_ofTheFirst_shots.ts': SIZE, 'shotRadius_L_byTheCard': R_L,
                       'redWithin_L': NEAR_L, 'windows': {}}, []
    for w in WINDOWS:
        film = json.load(open(os.path.join(ROOT, src, f'glintfilm-{w}.json')))
        held = [p for p in film['pictures'] if p['man']]
        first = next((i for i, p in enumerate(held) if p['man']['key'] == 'windup-3'), None)
        if first is None or first < 1:
            stop(f'{w}: the film holds no step before W3')
        steps = held[first - 1:first + 10]
        w3 = [p for p in steps if p['man']['key'] == 'windup-3']
        if len(steps) != 11 or len(w3) != 9 or steps[0]['man']['key'] == 'windup-3' or steps[-1]['man']['state'] != 'strike':
            stop(f'{w}: the eleven steps wanted are the last of W2, the nine of W3 and the first of the strike; got {[p["man"]["key"] for p in steps]}')
        px = steps[0]['pxPerL']
        rows, cells = [], {k: [] for k, _ in LOOKS}
        for p in steps:
            a = {k: np.asarray(Image.open(os.path.join(ROOT, p['files'][k]['file'])).convert('RGB')) for k, _ in LOOKS}
            sx, sy = p['man']['sightInCut']
            yy, xx = np.mgrid[0:a['none'].shape[0], 0:a['none'].shape[1]]
            near = np.hypot(xx + 0.5 - sx, yy + 0.5 - sy) <= NEAR_L * px
            row = {'tick': p['tick'], 'key': p['man']['key'], 'share': round(p['man']['share'], 3), 'facing': p['man']['facing'],
                   'red_px': {k: int((crimson(a[k]) & near).sum()) for k, _ in LOOKS}}
            in_w3, opened = p['man']['key'] == 'windup-3', p['man']['key'] == 'windup-3' and p['man']['share'] > 0
            same = {f'{x}={y}': bool(np.array_equal(a[x], a[y])) for x, y in (('none', 'centred'), ('none', 'game'), ('centred', 'game'))}
            row['equalPixelForPixel'] = same
            if opened and any(same.values()):
                stop(f'{w} tick {p["tick"]}: two stills of an opened glint are equal pixel for pixel: {same}')
            if not opened and not all(same.values()):
                stop(f'{w} tick {p["tick"]} ({p["man"]["key"]}, share {row["share"]}): no glint is laid here and yet the stills differ: {same}')
            if row['red_px']['game'] < row['red_px']['none']:
                stop(f'{w} tick {p["tick"]}: the look in force hides red of the head: {row["red_px"]}')
            if opened:
                for k in ('centred', 'game'):
                    changed = (np.abs(a[k].astype(int) - a['none'].astype(int)).max(axis=2) > sp.SEEN)
                    light = changed & (a[k].min(axis=2) >= 200)
                    ys, xs = np.nonzero(changed); ly, lx = np.nonzero(light)
                    m = {'paint_px': int(changed.sum()), 'light_px': int(light.sum()),
                         'lowestPaintOverTheSight_px': round(float(sy - (ys.max() + 1)), 2), 'lowestPaintOverTheSight_L': round(float(sy - (ys.max() + 1)) / px, 4)}
                    if len(lx):
                        m['lightBreadth_px'] = int(lx.max() - lx.min() + 1); m['lightHeight_px'] = int(ly.max() - ly.min() + 1)
                        m['lightsMiddleFromTheSightsColumn_px'] = round(float(lx.mean()) + 0.5 - sx, 2)     # the mean column of its light: the ends of the arms starve unevenly
                    row[k] = m
                g = row['game']
                if g['lowestPaintOverTheSight_px'] <= 0:
                    stop(f'{w} tick {p["tick"]}: paint of the look in force at or under the sight\'s row: {g}')
                whole = p['man']['share'] >= OPEN_OVER      # while it opens its heart is smaller and its lowest paint stands higher
                if (abs(g['lowestPaintOverTheSight_px'] - LIFT * R_L * px) > 1.5) if whole else (g['lowestPaintOverTheSight_px'] < LIFT * R_L * px - 1.5):
                    stop(f'{w} tick {p["tick"]}: the lowest paint stands {g["lowestPaintOverTheSight_px"]} px over the sight, the file says {round(LIFT * R_L * px, 2)}')
                if 'lightsMiddleFromTheSightsColumn_px' in g and abs(g['lightsMiddleFromTheSightsColumn_px']) > 1.0:
                    stop(f'{w} tick {p["tick"]}: the light\'s middle is {g["lightsMiddleFromTheSightsColumn_px"]} px from the sight\'s column (0 wanted)')
            rows.append(row)
            f = p['man']['facing']
            before, behind = (CELL_L[0], CELL_L[1]) if f < 0 else (CELL_L[1], CELL_L[0])
            box = (int(round(sx - before * px)), int(round(sy - CELL_L[2] * px)), int(round(sx + behind * px)), int(round(sy + CELL_L[3] * px)))
            for k, _ in LOOKS:
                c = Image.fromarray(a[k]).crop(box)
                cells[k].append(c.resize((c.width * ZOOM[w], c.height * ZOOM[w]), Image.NEAREST))
        last = rows[9]
        for k in ('centred', 'game'):
            a_last = {x: np.asarray(Image.open(os.path.join(ROOT, steps[9]['files'][x]['file'])).convert('RGB')).astype(int) for x in ('none', k)}
            xs = np.nonzero(np.abs(a_last[k] - a_last['none']).max(axis=2) > sp.SEEN)[1]
            last[k]['paintBreadth_px'] = int(xs.max() - xs.min() + 1)
        by_file = {}
        for k, size in (('centred', 1), ('game', SIZE)):
            light = 2 * ARM * size * R_L * px
            by_file[k] = {'light_px': round(light, 2), 'paint_px': round(light + 2 * EDGE_L * px, 2)}
            if not (light - 2 <= last[k]['paintBreadth_px'] <= light + 2 * EDGE_L * px + 1):
                stop(f'{w}: the paint of `{k}` is {last[k]["paintBreadth_px"]} px broad on the last step; by the file its light is {round(light, 2)} and its whole paint {round(light + 2 * EDGE_L * px, 2)}')
        if not last['game']['paintBreadth_px'] < last['centred']['paintBreadth_px']:
            stop(f'{w}: the glint is no narrower than it was: {last["game"]["paintBreadth_px"]} for {last["centred"]["paintBreadth_px"]}')
        opened_rows = [r for r in rows if 'game' in r]
        summary = {
            'pxPerL': round(px, 3), 'window_px': [film['width'], film['height']], 'bowman': film['id'], 'ride': film['rideAs'], 'level': film['level'], 'seed': film['seed'],
            'ticks': [rows[0]['tick'], rows[-1]['tick']], 'zoomOnTheSheet': ZOOM[w],
            'red_px_noGlint': [r['red_px']['none'] for r in rows[1:10]], 'red_px_untilNow': [r['red_px']['centred'] for r in rows[1:10]], 'red_px_now': [r['red_px']['game'] for r in rows[1:10]],
            'lowestPaintOverTheSight_px_now': [r['game']['lowestPaintOverTheSight_px'] for r in opened_rows], 'thatByTheFile_px': round(LIFT * R_L * px, 2),
            'lowestPaintOverTheSight_px_untilNow': [r['centred']['lowestPaintOverTheSight_px'] for r in opened_rows],
            'lightsMiddleFromTheSightsColumn_px_now': [r['game'].get('lightsMiddleFromTheSightsColumn_px') for r in opened_rows],
            'paintBreadth_px_onTheLastStep': {'untilNow': last['centred']['paintBreadth_px'], 'now': last['game']['paintBreadth_px'], 'byTheFile_untilNow': by_file['centred'], 'byTheFile_now': by_file['game']},
            'lightBreadth_px_now_everyOpenedStep': [r['game'].get('lightBreadth_px') for r in rows if 'game' in r],
            'lightBreadth_px_untilNow_everyOpenedStep': [r['centred'].get('lightBreadth_px') for r in rows if 'centred' in r],
            'steps': rows,
        }
        measured['windows'][w] = summary
        bands.append((w, cells, rows, summary))

    # THE SHEET
    f_h, f_b, f_s = sp.font(22), sp.font(15), sp.font(13)
    left, gap = 250, 4
    width = left + max(sum(c.width + gap for c in cells['none']) for _, cells, _, _ in bands) + 16
    height = 150 + sum(64 + 3 * (cells['none'][0].height + gap) + 74 for _, cells, _, _ in bands) + 120
    sheet = Image.new('RGB', (width, height), BG); d = ImageDraw.Draw(sheet)
    y = 12
    d.text((16, y), "WORKING: THE BRIGAND CROSSBOWMAN'S SIGHT GLINT OVER THE HEAD OF HIS QUARREL, EVERY STEP OF HIS LAST WIND-UP KEY, IN THE GAME", font=f_h, fill=INK); y += 32
    y = sp.wrapped(d, (16, y), f"Land 1 level 2 (where he is first met), the page's own rider, seed 20261202, the game's own line of drawing, main {main_sha}. Each column a step of the rules (60 a second): the last step of W2, the nine of W3, the first of the strike. A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.", f_b, DIM, width - 32, 20)
    y = sp.wrapped(d, (16, y), sp.LINE, f_b, DIM, width - 32, 20) + 8
    ends = []
    for w, cells, rows, s in bands:
        d.text((16, y), f"{sp.NAMES[w]}   at {ZOOM[w] * 100} percent   ({round(s['pxPerL'], 1)} px to the L; bowman {s['bowman']}, ticks {s['ticks'][0]} to {s['ticks'][1]})", font=f_b, fill=INK); y += 24
        x = left
        for r, c in zip(rows, cells['none']):
            d.text((x, y), ('W2' if r['key'] == 'windup-2' else 'S1' if r['key'] != 'windup-3' else f"W3 {r['share']:.2f}"), font=f_s, fill=DIM); x += c.width + gap
        y += 18
        for k, words in LOOKS:
            sp.wrapped(d, (16, y + 8), words, f_b, INK, left - 28, 19)
            reds = [r['red_px'][k] for r in rows[1:10]]
            d.text((16, y + cells[k][0].height - 22), f"red px by the sight: {min(reds)} to {max(reds)}", font=f_s, fill=RED if (k == 'centred') else DIM)
            x = left
            for c in cells[k]:
                sheet.paste(c, (x, y)); x += c.width + gap
            y += cells[k][0].height + gap
        b = s['paintBreadth_px_onTheLastStep']; lows = s['lowestPaintOverTheSight_px_now']; mids = [m for m in s['lightsMiddleFromTheSightsColumn_px_now'] if m is not None]
        y = sp.wrapped(d, (16, y + 4), f"MEASURED on these stills. Red px of the head within {NEAR_L} L of the sight, the nine steps of W3: no glint {s['red_px_noGlint']}; until now {s['red_px_untilNow']}; now {s['red_px_now']}. The lowest paint of the glint over the sight's row: now {min(lows)} to {max(lows)} px ({s['thatByTheFile_px']} by the file); until now {max(s['lowestPaintOverTheSight_px_untilNow'])} px at the most (under the sight). The light's middle from the sight's column (0 wanted): {min(mids)} to {max(mids)} px. The breadth of the glint's whole paint on the last step: {b['untilNow']} px until now, {b['now']} now (by the file the light {b['byTheFile_untilNow']['light_px']} and {b['byTheFile_now']['light_px']}, with its dark edge {b['byTheFile_untilNow']['paint_px']} and {b['byTheFile_now']['paint_px']}). The three stills of every opened step unlike pixel for pixel; of W2, the first of W3 and S1 equal (no glint is laid there).", f_s, DIM, width - 32, 17) + 14
        ends.append(y)
    y = sp.wrapped(d, (16, y), "The red is counted as the knight painter counted it (px of the head's crimson within 0.1 L of the sight). The glint's paint is read back from the drawn picture (what differs from the still with no glint), never from the state.", f_s, DIM, width - 32, 17)
    sheet = sheet.crop((0, 0, width, y + 12))
    proof = os.path.join(HERE, 'proof')
    names = write_sheet(sheet, proof, f"Dusk Knight - Working - the Crossbowmans sight glint over the head of his quarrel, no glint, until now and now, every step of W3 in the game, four windows - main {main_sha}", ends)
    measured['sheets'] = names
    with open(os.path.join(proof, 'glint-measured.json'), 'w') as f:
        json.dump(measured, f, indent=1); f.write('\n')
    for w in WINDOWS:
        s = measured['windows'][w]
        print(w, 'red none/until now/now', s['red_px_noGlint'], s['red_px_untilNow'], s['red_px_now'], 'lowest', s['lowestPaintOverTheSight_px_now'], 'file', s['thatByTheFile_px'], 'mid', s['lightsMiddleFromTheSightsColumn_px_now'], 'breadth', s['paintBreadth_px_onTheLastStep'], 'light now', s['lightBreadth_px_now_everyOpenedStep'], 'light until now', s['lightBreadth_px_untilNow_everyOpenedStep'])


if __name__ == '__main__':
    main()
