#!/usr/bin/env python3
"""THE JOIN OF THE ELITE'S STRIKE AND ITS RECOVERY, tick by tick (the lead's word of Dec 5, 2026, 11:46 AM MT:
"FAULT (b), the elite Ogre-Knights head and trunk rising a quarter of his height in one tick: a row under you;
before Phase 3s look I want the two following ticks at 100 and 300 percent wide and on the upright phone, in
your next hand-in, no new take until I have looked").

Run: node src/world/bodies/dev/still.mjs --seed 20261202 --floor painted
     python3 assets-src/body-la1-ogre-knight-elite/join-proof.py

The script cuts the palest and the darkest place of each shown window's still of the floor (as act-proof.py), has
the bodies' dev page draw the elite alone by the game's own painter at EVERY tick of its card (src/world/bodies/
dev/still.mjs --play --clips card --every 1: on the page's flat ground with no shadow, for the measure, and on
both places of the floor), and lays the sheets (JPEG, quality 92, the legend on each; a part a file under the limit): the strike's last BEFORE
ticks, the recovery's first tick (the join) and the AFTER ticks that follow, a window and a place a row at 100
percent, then at ZOOM times, nearest pixel. No picture is made anew and no key is touched.
MEASURED and printed: each still's height above the feet's line and its width (with the rim) and how far the top
moved from the tick before, in px and as a share of the Elite's length; the script stops if two neighbouring
cells are one picture where the measure says they part, and names the pairs that ARE one picture (a held key).
No size is typed: the windows' px a L are the stills' own, the length is part.json's; BEFORE, AFTER, ZOOM, CLEAR
and ROOM are the sheet's own layout.
"""
import importlib.util, json, os, shutil, subprocess, sys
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
BEFORE, AFTER = 2, 3     # the strike's last ticks shown, and the ticks shown after the recovery's first


def main():
    floor_stills = {st['window']: st for st in json.load(open(os.path.join(ROOT, look.STILLS)))['stills']}
    seed = json.load(open(os.path.join(ROOT, look.STILLS)))['seed']
    out = os.path.join(ROOT, OUT)
    part = json.load(open(os.path.join(HERE, 'part.json')))
    length, px = part['size']['L'], part['size']['px']
    sets = part['looks'][0]['sets']
    wanted = [k for s in ('windup', 'strike', 'recovery') for k in sets[s]]
    spec, index = (json.load(open(os.path.join(HERE, f))) for f in ('keys.json', 'keys/index.json'))
    foot_x = spec['canvas']['footX']
    reach = max(max(foot_x - index['keys'][k]['box'][0], index['keys'][k]['box'][0] + index['keys'][k]['box'][2] - foot_x) for k in wanted if k in index['keys'])
    cell_l = 2 * (reach * length / px + CLEAR)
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
    for f in os.listdir(out):
        if f.startswith('play-') and f.endswith('.png'):
            os.remove(os.path.join(out, f))
    run = subprocess.run(['node', 'src/world/bodies/dev/still.mjs', '--seed', str(seed), '--windows', ','.join(SHOWN), '--play', f'{OUT}/{FLOORS}', '--part', os.path.basename(HERE),
                          '--clips', 'card', '--every', '1', '--cell', f'{cell_l:.4f}'], cwd=ROOT, capture_output=True, text=True)
    sys.stdout.write('\n'.join(l for l in run.stdout.splitlines() if l.startswith('bodies still')) + '\n')
    if run.returncode != 0:
        sys.exit(f'STOPPED, no sheet written: the page\'s stills failed: {run.stderr[-600:]}')
    play = json.load(open(os.path.join(out, 'PLAY.json')))
    small, head, big = ImageFont.load_default(size=11), ImageFont.load_default(size=18), ImageFont.load_default(size=22)
    measures, rows100, rows300, said = {}, [], [], []
    for w in SHOWN:
        stills = [s for s in play['stills'] if s['window'] == w]
        px_l, zoom, foot = stills[0]['pxPerL'], stills[0]['zoom'], stills[0]['footPx']
        ground = tuple((stills[0]['ground'] >> sh) & 255 for sh in (16, 8, 0))
        want = length * px_l
        flat = sorted([s for s in stills if s['floor'] is None], key=lambda s: s['tick'])
        table = []
        for s in flat:
            m = W.seen(Image.open(os.path.join(ROOT, s['file'])), ground)
            ys, xs = np.where(m)
            table.append({'tick': s['tick'], 'key': s['key'].split('/')[-1], 'heightPx': int(round(foot) - ys.min()), 'widthPx': int(xs.max() - xs.min() + 1), 'pixels': int(m.sum())})
        j = next(i for i, t in enumerate(table) if t['key'].startswith('recovery-'))
        if not table[j - 1]['key'].startswith('strike-'):
            sys.exit(f'STOPPED, no sheet written: {w}: the tick before the recovery lays {table[j - 1]["key"]}, no key of the strike')
        span = list(range(j - BEFORE, j + AFTER + 1))
        for i in span:
            table[i]['topMovedPx'] = table[i]['heightPx'] - table[i - 1]['heightPx']
            table[i]['topMovedShare'] = round(table[i]['topMovedPx'] / want, 3)
        measures[w] = {'pxPerL': px_l, 'zoom': zoom, 'elitePx': round(want, 1), 'footPx': foot, 'floor': found_at[w], 'joinAtTick': table[j]['tick'], 'stills': [table[i] for i in span]}
        told = '; '.join(f'tick {table[i]["tick"]} {table[i]["key"]} {table[i]["heightPx"]} px ({table[i]["topMovedPx"]:+d} px, {table[i]["topMovedShare"] * 100:+.0f} percent)' for i in span)
        print(f'MEASURED {w}: tick, key, height above the feet\'s line (how far the top moved from the tick before, in px and of the Elite\'s {want:.1f} px): {told}')
        said.append(f'{S.WINDOWS[w]} ({px_l:.2f} px a L, zoom {zoom:.2f}; the Elite\'s length {want:.1f} px): {told}')
        for place in ('palest', 'darkest'):
            on = sorted([s for s in stills if s['floor'] == place], key=lambda s: s['tick'])
            side = found_at[w][place]['sidePx']
            if any(s['width'] > side or s['height'] > side for s in on) or len(on) != len(table):
                sys.exit(f'STOPPED, no sheet written: {w}, {place}: the floor does not fill the page\'s cell, or the stills on the floor are not the flat ones\' count')
            cells = []
            for i in span:
                t = table[i]
                what = 'THE JOIN' if i == j else f'{i - j:+d}'
                cells.append((t, Image.open(os.path.join(ROOT, on[i]['file'])).convert('RGB'), [f'tick {t["tick"]} ({what})', t['key'], f'{t["heightPx"]} px, top {t["topMovedPx"]:+d}']))
            for (ta, ca, _), (tb, cb, _) in zip(cells, cells[1:]):
                one = differ.measure(ca, cb)[0] == 0
                if one and (ta['key'] != tb['key'] or tb['topMovedPx'] != 0):
                    sys.exit(f'STOPPED, no sheet written: {w}, {place}: ticks {ta["tick"]} and {tb["tick"]} are one picture and the measure says they part')
                print(f'MEASURED {w}, {place}: ticks {ta["tick"]} and {tb["tick"]}: ' + ('THE SAME PICTURE (the key held)' if one else 'two pictures'))
            lined = []
            for t, c, words in cells:
                c = c.copy()
                # the sheet's own tick: the Elite's length above the feet's line
                ImageDraw.Draw(c).line([(0, round(foot - want)), (6, round(foot - want))], fill=W.LINE, width=1)
                lined.append((c, words))
            rows100.append(W.titled(look.row_of([W.captioned(c, words, small) for c, words in lined]),
                                    f'{S.WINDOWS[w].upper()} at 100 percent, {px_l:.2f} px a L, on the {place} place of the floor: the strike\'s last {BEFORE} ticks, the recovery\'s first, the {AFTER} after it', head))
            rows300.append(W.titled(look.row_of([W.captioned(c.resize((c.width * ZOOM, c.height * ZOOM), Image.NEAREST), [' '.join(words)], big) for c, words in lined]),
                                    f'{S.WINDOWS[w].upper()} at {ZOOM}00 percent, nearest pixel, on the {place} place', ImageFont.load_default(size=26)))
    main_of = S.main_of()
    lines = [
        'EVERY CELL IS DRAWN BY THE GAME\'S OWN PAINTER (src/world/bodies/regular.ts) from the packed keys, the elite alone with its gold rim, through the bodies\' dev page (src/world/bodies/dev: no level, no knight, no effect, no HUD), '
        'one cell a tick of the rules as the painter plays the card: the strike\'s last ticks, THE JOIN (the recovery\'s first tick) and the ticks that follow. Under a cell: the tick, the key laid, the body\'s height above the feet\'s line and how far its top moved from the tick before.',
        'THE FAULT (b), named Dec 5, 2026: the strike ends bent low over the blow (its own fourth key) and the recovery begins on its regular\'s first recovery key, which stands nearly upright: the head and the trunk rise in ONE tick, with no key between. '
        'The ticks after the join hold that key (the painter moves between keys by no blend; a breath of a pixel at most). NO NEW TAKE and no key touched: the sheet is for the lead\'s look before Phase 3.',
        'THE WHITE TICK at a cell\'s left edge is the sheet\'s own, not the game\'s: the Elite\'s length above the feet\'s line. THE FLOOR IS BUILT: land 1\'s painted floor as the game\'s own window draws it at the run\'s first tick (seed 20261202), '
        'cut at the palest and the darkest place of each window\'s still. The contact shadow is the game\'s. A place may hold what the level painted on its floor (stones, a stump): the SHEET lays the body over it; the game sorts a body and a solid by their depth.',
        'MEASURED (on the page\'s flat ground with no shadow): ' + '. '.join(said) + '.',
        'MEASURED before the sheet was written: no two neighbouring cells are one picture where the measure says they part; the pairs that ARE one picture (a key held with no move) are printed by the script.',
        f'THE KEYS are generated working pictures, NOT APPROVED (RECIPE.md of this folder and of assets-src/{os.path.basename(W.REG)} say each one\'s model).',
        'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.',
    ]
    folder = os.path.join(HERE, 'proof')
    stem = f'Dusk Knight - {BODY} elite, the join of its strike and its recovery tick by tick (fault b), with the rim on land 1\'s painted floor'
    for f in os.listdir(folder):
        if f.startswith(stem):
            os.remove(os.path.join(folder, f))
    # a sheet a part, each under the limit of a file: the four rows at 100 percent, then a window a part at ZOOM times
    groups = [(rows100, 'wide and upright phone at 100 percent')] + [(rows300[2 * i:2 * i + 2], f'{S.WINDOWS[w]} at {ZOOM}00 percent') for i, w in enumerate(SHOWN)]
    written = []
    for n, (rows, what) in enumerate(groups, 1):
        sheet = S.legend(kp.stack(rows), f'{BODY.upper()} ELITE: THE JOIN OF ITS STRIKE AND ITS RECOVERY, tick by tick, at the game\'s size on land 1\'s painted floor; {what} (part {n} of {len(groups)}); {main_of}', lines)
        name = f'{stem}, {what}, part {n} of {len(groups)} ({main_of}) - {sheet.width}x{sheet.height}.jpg'
        got = S.write(sheet, os.path.join(folder, name))
        print(f'{name}  {got} bytes')
        written.append({'name': name, 'bytes': got})
    json.dump({'tree': S.tree(), 'main': main_of, 'browser': play['browser'], 'windows': measures, 'sheets': written}, open(os.path.join(folder, 'join-measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
