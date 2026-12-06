#!/usr/bin/env python3
"""THE ELITE'S RECOVERY IN THE ORDER 2, 1, 3 BESIDE TODAY'S, tick by tick (the lead's ruling E of Dec 5, 2026,
2:32 PM MT: "RULING E: YES, no take; show the order 2, 1, 3 tick by tick beside todays, the take only if that
does not read").

Run: node src/world/bodies/dev/still.mjs --seed 20261202 --floor painted
     python3 assets-src/body-la1-ogre-knight-elite/order-proof.py

The fault (b): the strike ends bent low over the blow and the recovery begins on the key that stands nearly
upright, so head and trunk rise a quarter of his length in one tick. The three recovery keys are painted; the
second of them is the lowest. The script
  1. cuts the palest and the darkest place of each shown window's still of the floor (as join-proof.py);
  2. has the bodies' dev page draw the elite alone by the game's own painter at EVERY tick of its card, as the
     part stands today (the keys in the order 1, 2, 3);
  3. EXCHANGES, in the working tree and for the length of the second run only, the files of recovery-1 and
     recovery-2 in every layer of the part (LAYERS), has the page draw the card again, and exchanges them back
     (in a `finally`: the tree is left as it was, and the script says so by git);
  4. lays the two runs one above the other, a tick a cell, from the strike's last BEFORE ticks to the
     recovery's last, at 100 percent, and the ticks where a key changes at ZOOM times, nearest pixel.
No picture is made anew, no key is touched and nothing is packed for the game: the second run's pack is the dev
page's own (out/work/, which git ignores).
MEASURED and printed: each still's height above the feet's line, and how far the top moved from the tick before,
in px and as a share of the Elite's length; the greatest move of one tick in each order. The script stops if the
two orders' stills are one picture at a tick where the keys differ, or differ where the keys are one.
No size is typed: the windows' px a L are the stills' own, the length is part.json's; BEFORE, WRAP, PART, HEADROOM, ZOOM,
CLEAR and ROOM are the sheet's own layout.
"""
import importlib.util, json, os, pickle, shutil, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))


def here(name):
    spec = importlib.util.spec_from_file_location(name.replace('-', '_'), os.path.join(HERE, name + '.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


W = here('walk-proof')
S, differ, look, kp = W.S, W.differ, W.look, W.kp
ROOT, OUT, FLOORS, SHOWN, BODY = W.ROOT, W.OUT, W.FLOORS, W.SHOWN, W.BODY
ZOOM, CLEAR, ROOM = W.ZOOM, W.CLEAR, W.ROOM
BEFORE = 2          # the strike's last ticks shown before the recovery
WRAP = 12           # cells a line of the sheet
PART = 24           # ticks a part of the sheet (a file under the limit)
HEADROOM = 0.2      # floor kept above the tallest still shown, in L: the sheet's own layout
EXCHANGED = ('recovery-1', 'recovery-2')
LAYERS = ('keys', 'edge', 'flash', 'crest/head', 'crest/nohead', 'crest/flash-head', 'crest/flash-nohead')
ORDERS = (('today', 'TODAY, the keys in the order 1, 2, 3'), ('other', 'THE ORDER 2, 1, 3'))


def exchange():
    a, b = EXCHANGED
    for layer in LAYERS:
        fa, fb, tmp = (os.path.join(HERE, layer, n + '.png') for n in (a, b, a + '.exchange'))
        if not (os.path.isfile(fa) and os.path.isfile(fb)):
            sys.exit(f'STOPPED: {layer} holds no {a}.png or no {b}.png')
        os.replace(fa, tmp)
        os.replace(fb, fa)
        os.replace(tmp, fb)


def clean():
    got = subprocess.run(['git', 'status', '--porcelain', '--', os.path.relpath(HERE, ROOT)], cwd=ROOT, capture_output=True, text=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'}).stdout
    return [l for l in got.splitlines() if any(f'/{layer}/' in l for layer in LAYERS)]


def played(seed, cell_l, ground_of):
    """One run of the page: per window, the table of the flat stills and the stills on each place, in memory."""
    out = os.path.join(ROOT, OUT)
    for f in os.listdir(out):
        if f.startswith('play-') and f.endswith('.png'):
            os.remove(os.path.join(out, f))
    run = subprocess.run(['node', 'src/world/bodies/dev/still.mjs', '--seed', str(seed), '--windows', ','.join(SHOWN), '--play', f'{OUT}/{FLOORS}', '--part', os.path.basename(HERE),
                          '--clips', 'card', '--every', '1', '--cell', f'{cell_l:.4f}'], cwd=ROOT, capture_output=True, text=True)
    if run.returncode != 0:
        raise RuntimeError(f'the page\'s stills failed: {run.stderr[-600:]}')
    play = json.load(open(os.path.join(out, 'PLAY.json')))
    got = {'browser': play['browser']}
    for w in SHOWN:
        stills = [s for s in play['stills'] if s['window'] == w]
        px_l, zoom, foot = stills[0]['pxPerL'], stills[0]['zoom'], stills[0]['footPx']
        ground = tuple((stills[0]['ground'] >> sh) & 255 for sh in (16, 8, 0))
        table = []
        for s in sorted([s for s in stills if s['floor'] is None], key=lambda s: s['tick']):
            m = W.seen(Image.open(os.path.join(ROOT, s['file'])), ground)
            ys, _ = np.where(m)
            table.append({'tick': s['tick'], 'key': s['key'].split('/')[-1], 'heightPx': int(round(foot) - ys.min())})
        on = {}
        for place in ('palest', 'darkest'):
            cells = [Image.open(os.path.join(ROOT, s['file'])).convert('RGB') for s in sorted([s for s in stills if s['floor'] == place], key=lambda s: s['tick'])]
            if len(cells) != len(table):
                raise RuntimeError(f'{w}, {place}: the stills on the floor are not the flat ones\' count')
            on[place] = cells
        got[w] = {'pxPerL': px_l, 'zoom': zoom, 'footPx': foot, 'table': table, 'on': on}
    return got


def main():
    if clean():
        sys.exit('STOPPED: a layer of this part differs from the commit; the exchange is made on a clean folder only')
    floor_stills = {st['window']: st for st in json.load(open(os.path.join(ROOT, look.STILLS)))['stills']}
    seed = json.load(open(os.path.join(ROOT, look.STILLS)))['seed']
    out = os.path.join(ROOT, OUT)
    part = json.load(open(os.path.join(HERE, 'part.json')))
    length, px = part['size']['L'], part['size']['px']
    sets = part['looks'][0]['sets']
    if sets['recovery'] != ['recovery-1', 'recovery-2', 'recovery-3']:
        sys.exit(f'STOPPED: the recovery\'s keys are {sets["recovery"]}, not the three this sheet is about')
    wanted = [k for s in ('windup', 'strike', 'recovery') for k in sets[s]]
    spec, index = (json.load(open(os.path.join(HERE, f))) for f in ('keys.json', 'keys/index.json'))
    foot_x = spec['canvas']['footX']
    reach = max(max(foot_x - index['keys'][k]['box'][0], index['keys'][k]['box'][0] + index['keys'][k]['box'][2] - foot_x) for k in wanted if k in index['keys'])
    cell_l = 2 * (reach * length / px + CLEAR)
    reach_shown = max(max(foot_x - index['keys'][k]['box'][0], index['keys'][k]['box'][0] + index['keys'][k]['box'][2] - foot_x) for k in [sets['strike'][-1], *sets['recovery']])
    room = max(cell_l, ROOM * length)
    shutil.rmtree(os.path.join(out, FLOORS), ignore_errors=True)
    os.makedirs(os.path.join(out, FLOORS))
    floors, found_at = {}, {}
    for w in SHOWN:
        st = floor_stills[w]
        still = Image.open(os.path.join(ROOT, st['file'])).convert('RGB')
        side = int(np.ceil(room * st['pxPerL'])) + 1
        found, _ = look.places(still, side, st['pxPerL'])
        if found['palest'][1:] == found['darkest'][1:] or not found['palest'][0] > found['darkest'][0]:
            sys.exit(f'STOPPED, no sheet written: {w}: the palest place and the darkest are one')
        floors[w], found_at[w] = {}, {}
        for place, (lum, x, y) in found.items():
            file = f'{OUT}/{FLOORS}/{w}-{place}.png'
            still.crop((x, y, x + side, y + side)).save(os.path.join(ROOT, file))
            floors[w][place] = {'file': file}
            found_at[w][place] = {'atPx': [x, y], 'sidePx': side, 'luminance': lum}
    json.dump(floors, open(os.path.join(out, FLOORS, 'floors.json'), 'w'), indent=1)

    kept = os.path.join(out, 'order-runs.pickle')
    if os.environ.get('ORDER_REUSE') == '1' and os.path.isfile(kept):
        # the layout alone made anew: the stills of this script's last run (out/work/, which git ignores), named on the sheet
        runs = pickle.load(open(kept, 'rb'))
    else:
        runs = {}
        try:
            runs['today'] = played(seed, cell_l, None)
            exchange()
            try:
                runs['other'] = played(seed, cell_l, None)
            finally:
                exchange()
        except RuntimeError as e:
            sys.exit(f'STOPPED, no sheet written: {e}')
        if clean():
            sys.exit('STOPPED, no sheet written: the exchange was not undone: ' + '; '.join(clean()))
        print('MEASURED by git: the part\'s layers are as committed after the second run (the exchange undone).')
        runs['tree'] = S.tree()
        pickle.dump(runs, open(kept, 'wb'))
    stills_of = runs['tree']

    small, big = ImageFont.load_default(size=11), ImageFont.load_default(size=22)
    name_of = {'today': {k: k for k in sets['recovery']}, 'other': {EXCHANGED[0]: EXCHANGED[1], EXCHANGED[1]: EXCHANGED[0], 'recovery-3': 'recovery-3'}}
    measures, rows100, rows300, said = {}, {}, {}, []
    for w in SHOWN:
        a, b = runs['today'][w], runs['other'][w]
        px_l, foot = a['pxPerL'], a['footPx']
        want = length * px_l
        j = next(i for i, t in enumerate(a['table']) if t['key'].startswith('recovery-'))
        end = max(i for i, t in enumerate(a['table']) if t['key'].startswith('recovery-'))
        if [t['tick'] for t in a['table']] != [t['tick'] for t in b['table']] or [t['key'] for t in a['table']] != [t['key'] for t in b['table']]:
            sys.exit(f'STOPPED, no sheet written: {w}: the two runs do not lay the same key names at the same ticks')
        span = list(range(j - BEFORE, end + 1))
        measures[w] = {'pxPerL': px_l, 'zoom': a['zoom'], 'elitePx': round(want, 1), 'footPx': foot, 'floor': found_at[w], 'recoveryFromTick': a['table'][j]['tick'], 'recoveryToTick': a['table'][end]['tick'], 'orders': {}}
        for order, words in ORDERS:
            table = runs[order][w]['table']
            for i in span:
                table[i]['picture'] = name_of[order].get(table[i]['key'], table[i]['key'])
                table[i]['topMovedPx'] = table[i]['heightPx'] - table[i - 1]['heightPx']
                table[i]['topMovedShare'] = round(table[i]['topMovedPx'] / want, 3)
            most = max((table[i] for i in span), key=lambda t: abs(t['topMovedPx']))
            steps = [table[i] for i in span if i == span[0] or table[i]['picture'] != table[i - 1]['picture']]
            told = ', '.join(f'tick {t["tick"]} {t["picture"]} {t["heightPx"]} px ({t["topMovedPx"]:+d})' for t in steps)
            print(f'MEASURED {w}, {words}: where the picture changes, its height above the feet\'s line (the top\'s move from the tick before): {told}; the last tick {table[end]["heightPx"]} px; '
                  f'THE GREATEST MOVE OF ONE TICK {most["topMovedPx"]:+d} px = {abs(most["topMovedShare"]) * 100:.0f} percent of the Elite\'s {want:.1f} px, at tick {most["tick"]}')
            said.append(f'{S.WINDOWS[w]}, {words}: {told}; the greatest move of one tick {most["topMovedPx"]:+d} px, {abs(most["topMovedShare"]) * 100:.0f} percent of the Elite\'s {want:.1f} px, at tick {most["tick"]}')
            measures[w]['orders'][order] = {'stills': [table[i] for i in span], 'greatestMoveOfOneTick': {'tick': most['tick'], 'px': most['topMovedPx'], 'share': most['topMovedShare']}}
        # a cell is cut above the tallest still shown and its headroom: the floor above it shows nothing
        tallest = max(runs[order][w]['table'][i]['heightPx'] for order, _ in ORDERS for i in span)
        for place in ('palest', 'darkest'):
            side = found_at[w][place]['sidePx']
            for i in span:
                ca, cb = a['on'][place][i], b['on'][place][i]
                one = differ.measure(ca, cb)[0] == 0
                same = a['table'][i]['picture'] == b['table'][i]['picture']
                if one != same and a['table'][i]['key'].startswith('recovery-'):
                    sys.exit(f'STOPPED, no sheet written: {w}, {place}, tick {a["table"][i]["tick"]}: the two orders are ' + ('one picture where their keys differ' if one else 'two pictures where their key is one'))
            parted = sum(1 for i in span if differ.measure(a['on'][place][i], b['on'][place][i])[0] != 0)
            print(f'MEASURED {w}, {place}: {parted} of {len(span)} ticks shown differ between the two orders (the script stops where they are one picture and their keys differ)')
            for order, words in ORDERS:
                run = runs[order][w]
                cells = []
                for i in span:
                    t = run['table'][i]
                    c = run['on'][place][i].copy()
                    if c.width > side or c.height > side:
                        sys.exit(f'STOPPED, no sheet written: {w}, {place}: the floor does not fill the page\'s cell')
                    ImageDraw.Draw(c).line([(0, round(foot - want)), (6, round(foot - want))], fill=W.LINE, width=1)
                    c = c.crop((0, max(0, round(foot) - tallest - round(HEADROOM * px_l)), c.width, c.height))
                    cells.append((t, c, [f'tick {t["tick"]}', t['picture'], f'{t["heightPx"]} px, top {t["topMovedPx"]:+d}']))
                for n, k0 in enumerate(range(0, len(cells), PART)):
                    part_cells = cells[k0:k0 + PART]
                    lines_of = [part_cells[k:k + WRAP] for k in range(0, len(part_cells), WRAP)]
                    block = kp.stack([look.row_of([W.captioned(c, ws, small) for _, c, ws in line]) for line in lines_of])
                    rows100.setdefault((w, place, n), []).append(W.titled(block, f'{S.WINDOWS[w].upper()} at 100 percent, {px_l:.2f} px a L, on the {place} place of the floor. {words}: ticks {part_cells[0][0]["tick"]} to {part_cells[-1][0]["tick"]} '
                                                                 f'(the strike\'s last {BEFORE} ticks, then every tick of the recovery, which runs from tick {a["table"][j]["tick"]} to {a["table"][end]["tick"]})', ImageFont.load_default(size=18)))
                if place == 'palest':
                    turn = [k for k, (t, _, _) in enumerate(cells) if k > 0 and t['picture'] != cells[k - 1][0]['picture']]
                    shown = sorted({x for k in turn for x in (k - 1, k)})
                    # enlarged, a cell is cut to the reach of the keys shown and the clear floor beside it (the page's cell holds the card's widest key)
                    half = int(np.ceil((reach_shown * length / px + CLEAR) * px_l))
                    cut = lambda c: c.crop((max(0, c.width // 2 - half), 0, min(c.width, c.width // 2 + half), c.height))
                    rows300.setdefault(w, []).append(W.titled(look.row_of([W.captioned((lambda c: c.resize((c.width * ZOOM, c.height * ZOOM), Image.NEAREST))(cut(cells[k][1])), [' '.join(cells[k][2])], big) for k in shown]),
                                            f'{S.WINDOWS[w].upper()} at {ZOOM}00 percent, nearest pixel, on the palest place. {words}: the tick before each change of picture, and the tick of the change', ImageFont.load_default(size=26)))
    main_of = S.main_of()
    faults = []
    if os.path.isfile(os.path.join(HERE, 'order-faults.txt')):
        faults = [l.strip() for l in open(os.path.join(HERE, 'order-faults.txt')) if l.strip()]
    lines = [
        'EVERY CELL IS DRAWN BY THE GAME\'S OWN PAINTER (src/world/bodies/regular.ts) from packed keys, the elite alone with its gold rim, through the bodies\' dev page (src/world/bodies/dev: no level, no player, no blow); one cell a tick of the rules. Under a cell: the tick, the PICTURE laid (by its name of today), its height above the feet\'s line and how far the top moved from the tick before.',
        'THE ORDER 2, 1, 3 IS NOT IN THE GAME: for the second run alone the script exchanged the files of recovery-1 and recovery-2 in every layer of the part and exchanged them back (MEASURED by git: the folder is as committed). No picture was made anew, no key touched, nothing packed for the game.',
        'THE FAULT (b): the strike ends bent low over the blow; today the recovery begins on the picture that stands nearly upright, so head and trunk rise in one tick. In the order 2, 1, 3 the recovery begins on the lowest of its three pictures.',
        'THE WHITE TICK at a cell\'s left edge is the sheet\'s own, not the game\'s: the Elite\'s length above the feet\'s line. THE FLOOR IS BUILT: land 1\'s painted floor as the game\'s own window draws it, cut at the palest and the darkest place of each window\'s still. The contact shadow is the game\'s.',
        'MEASURED (on the page\'s flat ground with no shadow): ' + '. '.join(said) + '.',
        'MEASURED before the sheet was written: at every tick of the recovery shown the two orders are two pictures where their pictures\' names differ and one picture where the name is one.',
        *faults,
        f'THE STILLS are those of this script\'s run; its {stills_of}.',
        f'THE KEYS are generated working pictures, NOT APPROVED (RECIPE.md of this folder and of assets-src/{os.path.basename(W.REG)} say each one\'s model).',
        'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.',
    ]
    folder = os.path.join(HERE, 'proof')
    stem = f'Dusk Knight - {BODY} elite, its recovery in the order 2, 1, 3 beside today\'s tick by tick (fault b), with the rim on land 1\'s painted floor'
    for f in os.listdir(folder):
        if f.startswith(stem):
            os.remove(os.path.join(folder, f))
    # a sheet a part, each under the limit of a file: a window, a place and PART ticks at 100 percent, both orders one above the other; then a window a part at ZOOM times
    groups = [(rows, f'{S.WINDOWS[w]} at 100 percent on the {place} place, ticks part {n + 1}') for (w, place, n), rows in rows100.items()] + [(rows300[w], f'{S.WINDOWS[w]} at {ZOOM}00 percent') for w in SHOWN]
    written = []
    for n, (rows, what) in enumerate(groups, 1):
        sheet = S.legend(kp.stack(rows), f'{BODY.upper()} ELITE: ITS RECOVERY IN THE ORDER 2, 1, 3 BESIDE TODAY\'S, tick by tick, at the game\'s size on land 1\'s painted floor; {what} (part {n} of {len(groups)}); {main_of}', lines)
        name = f'{stem}, {what}, part {n} of {len(groups)} ({main_of}) - {sheet.width}x{sheet.height}.jpg'
        got = S.write(sheet, os.path.join(folder, name))
        print(f'{name}  {got} bytes')
        written.append({'name': name, 'bytes': got})
    json.dump({'tree': S.tree(), 'stillsOf': stills_of, 'main': main_of, 'browser': runs['today']['browser'], 'exchanged': {'keys': list(EXCHANGED), 'layers': list(LAYERS)}, 'windows': measures, 'sheets': written},
              open(os.path.join(folder, 'order-measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
