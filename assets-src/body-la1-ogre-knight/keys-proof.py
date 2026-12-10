#!/usr/bin/env python3
"""The Ogre-Knight's cut keys at the game's size on land 1's painted floor (the lead's order of Dec 4, 2026,
8:19 AM MT: after the cut, "a few seconds of the walk on land 1's painted floor at the game's size, the wide
window and the upright phone, beside EN1-3 standing, as a clip or tick by tick"; and the six sheets of keys "to
me as one, on the painted floor, with what a fresh eye would fault").

Run: node src/world/bodies/dev/still.mjs --seed 20261202 --floor painted
     python3 assets-src/body-la1-ogre-knight/cut-keys.py
     python3 assets-src/body-la1-ogre-knight/keys-proof.py

Two sheets (JPEG, quality 92, the legend on each), both of the keys as cut-keys.py set them on their one canvas
(so a jump from key to key shows as it would in the game), every figure at 100 percent of its window on a cut of
land 1's painted floor as the game's own window draws it (`still.mjs --floor painted`), at the palest and the
darkest place of that window's still (look-proof.py's search):
  1. THE WALK, key by key in the order played, two turns of it, beside the approved EN1-3 standing at the plan's
     length; a hairline of the sheet's own (not of the game) lies at the standing figure's top, so the rise of a
     key reads against it; then one turn of the wide window at 300 percent, nearest pixel.
  2. THE KEYS AS ONE: a row a clip, the approved EN1-3 first in every row; the wide window and the upright
     phone, the palest and the darkest place; then the wide window at 300 percent (a file of its own if the
     sheet would pass the limit).
No size is typed: the drawn length is read from the plan's table in src/data (BALANCE-feel, the row Heavy), the
walk's rate from the plan's clip table (ENEMIES-behaviours, the column Heavy), the step rate from the settings,
the pixels a L from the stills' own file. PROVED before a sheet is written: the approved figure's painted height
is the plan's within a pixel; the keys are as many as keys.json names and no two are one picture; the palest
place and the darkest are two places. MEASURED and written to proof/keys-measures.json: each key's painted
height above the feet's line in each window.
"""
import importlib.util, json, os, re, sys
from PIL import Image, ImageDraw
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S  # noqa: E402

spec_ = importlib.util.spec_from_file_location('look', os.path.join(HERE, 'look-proof.py'))
look = importlib.util.module_from_spec(spec_)
spec_.loader.exec_module(look)

NAME, REF = look.NAME, look.REF
SHOWN = ('wide', 'phoneUpright')
PAD, ZOOM = look.PAD, look.ZOOM
MARGIN = 0.06      # clear floor round the keys' paint in a cell, as a share of the drawn length: the sheet's own layout
TURNS = 2          # turns of the walk on the first sheet
LINE = (255, 255, 255)
CLIPS = ['move', 'idle', 'hit', 'arrival', 'windup', 'strike', 'recovery', 'death']
WORDS = {'move': 'the walk', 'idle': 'the idle', 'hit': 'the hit', 'arrival': 'the arrival', 'windup': 'the wind-up of Shield Shove',
         'strike': 'its strike', 'recovery': 'its recovery', 'death': 'the death'}


def walk_rate():
    t = json.load(open(os.path.join(ROOT, 'src/data/plan-tables/ENEMIES-behaviours.json')))
    for table in t['tables']:
        head = table['header']
        col = [h for h in head if h.startswith('Heavy')]
        if 'Clip' in head and col:
            for row in table['rows']:
                if row[0] == 'Move':
                    m = re.match(r'(\d+) frames, (\d+) frames/s at Slow', row[head.index(col[0])])
                    return int(m.group(1)), int(m.group(2))
    sys.exit('The plan gives no walk for the Heavy column')


def main():
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    cv, ref_h = spec['canvas'], spec['reference']['heightPx']
    index = json.load(open(os.path.join(HERE, 'keys', 'index.json')))['keys']
    names = [n for sheet in spec['sheets'].values() for n in sheet if n not in ('cal', 'unused')]
    keys = {n: Image.open(os.path.join(HERE, 'keys', n + '.png')).convert('RGBA') for n in names}
    kinds = {k.tobytes() for k in keys.values()}
    print(f'MEASURED the keys: {len(keys)} keys of {len(names)} named, {len(kinds)} different pictures')
    if len(kinds) != len(names) or sorted(index) != sorted(names):
        sys.exit('STOPPED, no sheet written: a key is missing or two keys are one and the same picture')
    by_clip = {c: [n for n in names if n.split('-')[0] == c] for c in CLIPS}
    walk_keys, per_s = walk_rate()
    if len(by_clip['move']) != walk_keys:
        sys.exit(f'STOPPED, no sheet written: {len(by_clip["move"])} walk keys cut, the plan\'s column Heavy says {walk_keys}')
    hz = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))['sim_step_hz']['value']
    drawn_l = look.plan_length()
    stills = {st['window']: st for st in json.load(open(os.path.join(ROOT, look.STILLS)))['stills']}
    approved = S.trimmed(Image.open(os.path.join(HERE, 'passed-in', f'{REF}-crop-alpha.png')))
    # the part of the canvas that holds paint in any key, with a margin: one box for every cell
    x0 = min(v['box'][0] for v in index.values()); x1 = max(v['box'][0] + v['box'][2] for v in index.values())
    y0 = min(v['box'][1] for v in index.values())
    m = round(MARGIN * ref_h)
    box = (max(0, x0 - m), max(0, y0 - m), min(cv['width'], x1 + m), min(cv['height'], cv['footY'] + m))
    measures, walk_rows, walk_big, grid_blocks, grid_big, said = {}, [], None, {}, None, []
    for w in SHOWN:
        st = stills[w]
        px_l, zoom, words = st['pxPerL'], st['zoom'], S.WINDOWS[w]
        want = drawn_l * px_l
        k = want / ref_h
        cw, ch = round((box[2] - box[0]) * k), round((box[3] - box[1]) * k)
        ax, ay = round((cv['footX'] - box[0]) * k), round((cv['footY'] - box[1]) * k)   # the foot point in a cell
        still = Image.open(os.path.join(ROOT, st['file'])).convert('RGB')
        found, cuts = look.places(still, max(cw, ch), px_l)
        if found['palest'][1:] == found['darkest'][1:] or not found['palest'][0] > found['darkest'][0]:
            sys.exit(f'STOPPED, no sheet written: {w}: the palest place and the darkest are one')
        floors = {p: still.crop((x, y, x + cw, y + ch)) for p, (_, x, y) in found.items()}
        ground = tuple(int(v) for v in np.asarray(floors['palest']).reshape(-1, 3).mean(axis=0))
        ref, got = S.at_length(approved, want, True, ground, f'{NAME}, {w}')
        small, tops = {}, {}
        for n, key in keys.items():
            cut = key.crop(box).resize((cw, ch), Image.LANCZOS)
            small[n] = cut
            rows = np.where((np.asarray(cut)[..., 3] > 24).sum(axis=1) > 0)[0]
            tops[n] = int(ay - rows[0])
        measures[w] = {'pxPerL': px_l, 'zoom': zoom, 'planPx': round(want, 1), 'approvedPx': got, 'cellPx': [cw, ch],
                       'floor': {p: {'atPx': [x, y], 'luminance': lum} for p, (lum, x, y) in found.items()},
                       'still': st['file'], 'stillSha256': st['sha256'], 'keyHeightPx': tops}
        walk = [tops[n] for n in by_clip['move']]
        print(f'MEASURED {w}: the plan\'s {want:.1f} px, the approved figure {got} px; the walk\'s keys stand {walk} px above the feet\'s line (from {min(walk)} to {max(walk)}: {max(walk) - min(walk)} px, {100 * (max(walk) - min(walk)) / want:.0f} percent of the plan\'s length)')
        said.append(f'{words} ({px_l:.2f} px a L, zoom {zoom:.2f}): the plan\'s {want:.1f} px, the approved figure painted {got} px, the walk\'s keys {", ".join(str(v) for v in walk)} px above the feet\'s line')

        def cell(place, fig=None, standing=False, line=False):
            c = floors[place].copy()
            if standing:
                c.paste(ref, (ax - ref.width // 2, ay - ref.height), ref)
            elif fig is not None:
                c.paste(fig, (0, 0), fig)
            if line:
                ImageDraw.Draw(c).line([(0, ay - got), (cw, ay - got)], fill=LINE, width=1)
            return c

        for place in ('palest', 'darkest'):
            cells = [cell(place, standing=True, line=True)] + [cell(place, small[n], line=True) for _ in range(TURNS) for n in by_clip['move']]
            walk_rows.append(look.row_of(cells))
            block = [look.row_of([cell(place, standing=True)] + [cell(place, small[n]) for n in by_clip[c]] + [cell(place)] * (walk_keys - len(by_clip[c]))) for c in CLIPS]
            grid_blocks[(w, place)] = stack(block)
            if w == 'wide' and place == 'palest':
                big = lambda c: c.resize((c.width * ZOOM, c.height * ZOOM), Image.NEAREST)
                walk_big = look.row_of([big(cell(place, standing=True, line=True))] + [big(cell(place, small[n], line=True)) for n in by_clip['move']])
                grid_big = stack([look.row_of([big(cell(place, standing=True))] + [big(cell(place, small[n])) for n in by_clip[c]] + [big(cell(place))] * (walk_keys - len(by_clip[c]))) for c in CLIPS])
    folder = os.path.join(HERE, 'proof')
    os.makedirs(folder, exist_ok=True)
    for old in os.listdir(folder):
        if old.startswith(f'Dusk Knight - {NAME} keys as cut,'):
            os.remove(os.path.join(folder, old))
    size_line = f'SIZE: the plan\'s drawn length of a `Size: 1.4x` regular is {drawn_l} L, the row Heavy (game-plan/BALANCE-feel.md l.238, l.244; read from src/data, not typed), measured along the figure\'s height; every sheet of keys is scaled by ONE factor, the one that brings its first figure to the approved figure\'s height, and no key alone.'
    not_built = 'NOT BUILT: generated working pictures, NOT APPROVED, cut into keys by cut-keys.py and laid on the floor by this script; in no pack, not in the game. THE FLOOR IS BUILT: land 1\'s painted floor as the game\'s own window draws it at the run\'s first tick (seed 20261202), cut at the palest and the darkest place of each window\'s still.'
    proved = f'MEASURED before this sheet was written: the approved figure\'s painted height is the plan\'s length within 1 px in both windows; {len(keys)} keys of {len(names)} named, {len(kinds)} different pictures; in both windows the palest place and the darkest are two places.'
    status = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'
    written = []
    out = S.legend(stack(walk_rows + [walk_big]), f'{NAME}: the walk as cut, key by key, at the game\'s size on land 1\'s painted floor beside the approved {REF} standing', [
        'ROWS, top to bottom, each at 100 percent of its window: ' + '; '.join(f'{S.WINDOWS[w]} on the palest place, then on the darkest' for w in SHOWN) + f'. LAST ROW: one turn of the wide window on the palest place at {ZOOM}00 percent, nearest pixel.',
        f'COLUMNS, left to right: the approved {REF} standing (a cut of the approved sheet EN1, NOT a take); then the walk\'s {walk_keys} keys in the order played, {TURNS} turns of it: contact, weight down, passing, and the same three on the other leg. By the plan a key holds {hz / per_s:g} ticks ({per_s} keys a second at Slow, {hz} ticks a second; game-plan/ENEMIES-behaviours.md, the clip table, the column Heavy), so a turn is {walk_keys * hz / per_s:g} ticks.',
        'THE WHITE HAIRLINE is this sheet\'s own, not the game\'s: it lies at the top of the standing figure, the plan\'s length above the feet\'s line. Every key stands with its feet on that one line.',
        'MEASURED on the keys as scaled: ' + '; '.join(said) + '.',
        size_line, not_built, proved, status,
    ])
    name = f'Dusk Knight - {NAME} keys as cut, the walk key by key on land 1\'s painted floor beside {REF}, wide and upright phone at 100 percent and wide at {ZOOM}00 - {out.width}x{out.height}.jpg'
    written.append((name, S.write(out, os.path.join(folder, name))))
    cols = f'COLUMNS, left to right: the approved {REF} standing (a cut of the approved sheet EN1, NOT a take); then the row\'s keys in the order played. ROWS, top to bottom: ' + '; '.join(f'{WORDS[c]} ({len(by_clip[c])})' for c in CLIPS) + '.'
    anchor = 'PLACING: every key lies on the keys\' one canvas as the game would lay it. The walk, idle, hit, arrival and death are set by the middle of the stance; the wind-up, strike and recovery by the rear boot\'s heel (game-plan/ENEMIES-behaviours.md l.171: the feet anchor does not move).'
    pair = lambda w: side_by_side([grid_blocks[(w, 'palest')], grid_blocks[(w, 'darkest')]])
    out = S.legend(stack([pair(w) for w in SHOWN]), f'{NAME}: the {len(keys)} keys as cut, as one, at the game\'s size on land 1\'s painted floor beside the approved {REF}', [
        'BLOCKS, top to bottom, each at 100 percent of its window, the palest place on the left and the darkest on the right: ' + '; '.join(f'{S.WINDOWS[w]} ({measures[w]["pxPerL"]:.2f} px a L, zoom {measures[w]["zoom"]:.2f}; the plan\'s {measures[w]["planPx"]} px, the approved figure painted {measures[w]["approvedPx"]} px)' for w in SHOWN) + '.',
        cols, anchor, size_line, not_built, proved, status,
    ])
    name = f'Dusk Knight - {NAME} keys as cut, the {len(keys)} keys as one on land 1\'s painted floor beside {REF}, part 1 of 2, wide and upright phone at 100 percent - {out.width}x{out.height}.jpg'
    written.append((name, S.write(out, os.path.join(folder, name))))
    out = S.legend(grid_big, f'{NAME}: the {len(keys)} keys as cut, as one, the wide window at {ZOOM}00 percent on the palest place of land 1\'s painted floor', [
        f'ONE BLOCK: the wide window ({measures["wide"]["pxPerL"]:.2f} px a L, zoom {measures["wide"]["zoom"]:.2f}; the plan\'s {measures["wide"]["planPx"]} px, the approved figure painted {measures["wide"]["approvedPx"]} px) at {ZOOM}00 percent, nearest pixel.',
        cols, anchor, size_line, not_built, proved, status,
    ])
    name = f'Dusk Knight - {NAME} keys as cut, the {len(keys)} keys as one on land 1\'s painted floor beside {REF}, part 2 of 2, wide at {ZOOM}00 percent - {out.width}x{out.height}.jpg'
    written.append((name, S.write(out, os.path.join(folder, name))))
    json.dump({'tree': S.tree(), 'drawnL': drawn_l, 'walk': {'keys': walk_keys, 'keysPerSecondAtSlow': per_s, 'stepHz': hz},
               'canvasBox': list(box), 'windows': measures, 'sheets': [{'file': n, 'bytes': b} for n, b in written]},
              open(os.path.join(folder, 'keys-measures.json'), 'w'), indent=1)
    for n, b in written:
        print(f'{n}  {b} bytes')


def stack(rows):
    out = Image.new('RGB', (max(r.width for r in rows), sum(r.height for r in rows)), S.BAND)
    y = 0
    for r in rows:
        out.paste(r, (0, y))
        y += r.height
    return out


def side_by_side(blocks):
    out = Image.new('RGB', (sum(b.width for b in blocks), max(b.height for b in blocks)), S.BAND)
    x = 0
    for b in blocks:
        out.paste(b, (x, 0))
        x += b.width
    return out


if __name__ == '__main__':
    main()
