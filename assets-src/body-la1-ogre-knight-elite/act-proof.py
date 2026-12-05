#!/usr/bin/env python3
"""THE ELITE'S OWN KEYS PLAYED: its attack (the wind-up, the strike, the recovery of its card) or its standing
clips (the idle, the arrival), at the game's size on land 1's painted floor beside its approved rim form (the
lead's word of Dec 5, 2026, 4:45 AM MT: "FROM HERE ON his sheets stand beside EN11-1 ... the approved cut at
the game's size in the first cell").

Run: node src/world/bodies/dev/still.mjs --seed 20261202 --floor painted
     python3 assets-src/<the regular's part>-elite/act-proof.py attack|stand <the approved sheet EN11>

The approved sheet is read where the caller keeps it (one file of references/approved/, never a checkout of
the folder). The script cuts the palest and the darkest place of each shown window's still of the floor, has
the bodies' dev page draw the elite alone by the game's own painter, a still every so many ticks of each clip (the sheet's `every`)
(src/world/bodies/dev/still.mjs --play --clips: on the page's flat ground with no shadow, for the measure, and
on both places of the floor), and makes one sheet (JPEG, quality 92, the legend on it): a window and a place a
row at 100 percent, the approved figure first, then the first still of each key in the order the painter plays
them; under them each window at ZOOM times, nearest pixel, on both places: the keys named in BIG.
MEASURED and printed: each still's height above the feet's line and its width (with the rim); every key of the
clips was laid; no two stills that lay two keys are one picture (the script stops if two are).
No size is typed: the windows' px a L are the stills' own; the length is read from part.json (which the bodies'
tests hold to the plan's table); `every`, ZOOM, CLEAR, ROOM and `big` are the sheet's own layout.
"""
import importlib.util, json, os, shutil, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np
from scipy import ndimage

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
APPROVED = 'EN11-1'
# the tile of the approved sheet EN11 that holds this body, as shares of the sheet (left, top, right, bottom)
TILE = (0.0, 0.0, 0.5, 0.5)
# what a sheet shows: the clips asked of the page, the sets of part.json they play in order, the keys enlarged
SHEETS = {
    # 'every': a still every so many ticks; the strike's four keys share the card's strike ticks, which are fewer
    # than three a key, so the attack is read at every tick
    'attack': {'clips': ['card'], 'sets': ['windup', 'strike', 'recovery'], 'big': ['windup-4', 'strike-3'], 'every': 1,
               'what': 'its own wind-up and strike of 4 keys each, then its regular\'s recovery'},
    'stand': {'clips': ['idle', 'arrival'], 'sets': ['idle', 'arrival'], 'big': ['idle-2', 'arrival-3'], 'every': 3,
              'what': 'its own idle of 3 keys and arrival of 4'},
}


def approved(path):
    """This body's figure of the approved sheet: the largest painted piece of its tile, trimmed to its paint."""
    im = Image.open(path).convert('RGBA')
    l, t, r, b = TILE
    tile = np.array(im.crop((int(l * im.width), int(t * im.height), int(r * im.width), int(b * im.height))))
    lab, n = ndimage.label(tile[..., 3] > 0)
    if n == 0:
        sys.exit('STOPPED, no sheet written: the approved sheet\'s tile holds no paint')
    sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    tile[lab != int(np.argmax(sizes)) + 1, 3] = 0
    return S.trimmed(Image.fromarray(tile, 'RGBA'))


def main():
    if len(sys.argv) != 3 or sys.argv[1] not in SHEETS:
        sys.exit('act-proof.py attack|stand <the approved sheet EN11>')
    which, sheet_of = sys.argv[1], SHEETS[sys.argv[1]]
    EVERY = sheet_of['every']
    floor_stills = {st['window']: st for st in json.load(open(os.path.join(ROOT, look.STILLS)))['stills']}
    seed = json.load(open(os.path.join(ROOT, look.STILLS)))['seed']
    out = os.path.join(ROOT, OUT)
    part = json.load(open(os.path.join(HERE, 'part.json')))
    length, px = part['size']['L'], part['size']['px']
    sets = part['looks'][0]['sets']
    wanted = [k for s in sheet_of['sets'] for k in sets[s]]
    spec, index = (json.load(open(os.path.join(HERE, f))) for f in ('keys.json', 'keys/index.json'))
    foot_x = spec['canvas']['footX']
    reach = max(max(foot_x - index['keys'][k]['box'][0], index['keys'][k]['box'][0] + index['keys'][k]['box'][2] - foot_x) for k in wanted)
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
                          '--clips', ','.join(sheet_of['clips']), '--every', str(EVERY), '--cell', f'{cell_l:.4f}'], cwd=ROOT, capture_output=True, text=True)
    said_by_page = [l for l in run.stdout.splitlines() if l.startswith('bodies still')]
    sys.stdout.write('\n'.join(said_by_page) + '\n')
    if run.returncode != 0:
        sys.exit(f'STOPPED, no sheet written: the page\'s stills failed: {run.stderr[-600:]}')
    play = json.load(open(os.path.join(out, 'PLAY.json')))
    keep = os.path.join(out, f'play-{which}-elite')
    shutil.rmtree(keep, ignore_errors=True)
    os.makedirs(keep)
    for s in play['stills']:
        moved = os.path.join(keep, os.path.basename(s['file']))
        shutil.move(os.path.join(ROOT, s['file']), moved)
        s['file'] = moved
    ref_full = approved(sys.argv[2])
    small, head, big = ImageFont.load_default(size=11), ImageFont.load_default(size=18), ImageFont.load_default(size=22)
    measures, rows100, rows300, said = {}, [], [], []
    for w in SHOWN:
        stills = [s for s in play['stills'] if s['window'] == w]
        px_l, zoom, foot = stills[0]['pxPerL'], stills[0]['zoom'], stills[0]['footPx']
        ground = tuple((stills[0]['ground'] >> sh) & 255 for sh in (16, 8, 0))
        flat = sorted([s for s in stills if s['floor'] is None], key=lambda s: s['file'])
        laid = {s['key'].split('/')[-1] for s in flat}
        if not set(wanted) <= laid:
            sys.exit(f'STOPPED, no sheet written: {w}: the painter never laid {sorted(set(wanted) - laid)}')
        table = []
        for s in flat:
            m = W.seen(Image.open(s['file']), ground)
            ys, xs = np.where(m)
            table.append({'clip': s['clip'], 'tick': s['tick'], 'key': s['key'].split('/')[-1], 'heightPx': int(round(foot) - ys.min()), 'widthPx': int(xs.max() - xs.min() + 1), 'pixels': int(m.sum())})
        for a, b in zip(flat, flat[1:]):
            if a['key'] != b['key'] and differ.measure(Image.open(a['file']), Image.open(b['file']))[0] == 0:
                sys.exit(f'STOPPED, no sheet written: {w}: ticks {a["tick"]} and {b["tick"]} of {a["clip"]} lay two keys and are one picture')
        # the first still of each key, in the order the keys are named by part.json
        firsts = [next(i for i, t in enumerate(table) if t['key'] == k) for k in wanted]
        print(f'MEASURED {w}: clip, tick, key, height above the feet\'s line, width, pixels: ' + '; '.join(f'{t["clip"]} {t["tick"]} {t["key"]} {t["heightPx"]} {t["widthPx"]} {t["pixels"]}' for t in table))
        want = length * px_l
        mean = {p: tuple(int(v) for v in np.asarray(Image.open(os.path.join(ROOT, floors[w][p]['file'])).convert('RGB')).reshape(-1, 3).mean(axis=0)) for p in floors[w]}
        ref, got = S.at_length(ref_full, want, True, mean['palest'], f'{BODY} elite, {w}')
        measures[w] = {'pxPerL': px_l, 'zoom': zoom, 'planPx': round(want, 1), 'approvedPx': got, 'footPx': foot, 'floor': found_at[w], 'stills': table}
        at_window = f'{S.WINDOWS[w].upper()} at 100 percent, {px_l:.2f} px a L, zoom {zoom:.2f}: the Elite\'s length {want:.1f} px, the approved {APPROVED} painted {got} px with its rim. '
        for place in ('palest', 'darkest'):
            on = sorted([s for s in stills if s['floor'] == place], key=lambda s: s['file'])
            side = found_at[w][place]['sidePx']
            over = [s for s in on if s['width'] > side or s['height'] > side]
            if over:
                sys.exit(f'STOPPED, no sheet written: {w}, {place}: the page\'s cell is {over[0]["width"]}x{over[0]["height"]} px, the cut of the floor {side} px a side: the floor would not fill the cell')
            if len(on) != len(table):
                sys.exit(f'STOPPED, no sheet written: {w}, {place}: {len(on)} stills on the floor, {len(table)} on the flat ground')
            cells = []
            for i in firsts:
                t = table[i]
                cells.append((t['key'], Image.open(on[i]['file']).convert('RGB'), [f't {t["tick"]}', t['key'], f'{t["heightPx"]} x {t["widthPx"]} px']))
            for (ka, ca, _), (kb, cb, _) in zip(cells, cells[1:]):
                differ.must_differ(ca, cb, f'{w}, {place}: {ka} and {kb}')
            floor = Image.open(os.path.join(ROOT, floors[w][place]['file'])).convert('RGB')
            cw, ch = cells[0][1].size
            first = floor.crop(((floor.width - cw) // 2, (floor.height - ch) // 2, (floor.width - cw) // 2 + cw, (floor.height - ch) // 2 + ch))
            first.paste(ref, (cw // 2 - ref.width // 2, round(foot) - ref.height), ref)
            lined = []
            for key, c, words in cells:
                c = c.copy()
                # the sheet's own hairline: the Elite's length above the feet's line
                ImageDraw.Draw(c).line([(0, round(foot - want)), (6, round(foot - want))], fill=W.LINE, width=1)
                lined.append(W.captioned(c, words, small))
            rows100.append(W.titled(look.row_of([W.captioned(first, [APPROVED, 'approved, not built', f'{got} px'], small)] + lined), f'{at_window}On the {place} place of the floor', head))
            up = [W.captioned(c.resize((c.width * ZOOM, c.height * ZOOM), Image.NEAREST), [' '.join(words)], big) for key, c, words in cells if key in sheet_of['big']]
            rows300.append(W.titled(look.row_of(up), f'{S.WINDOWS[w].upper()} at {ZOOM}00 percent, nearest pixel, on the {place} place: {", ".join(sheet_of["big"])}', ImageFont.load_default(size=26)))
        by_set = {s: [table[i] for i, k in zip(firsts, wanted) if k in sets[s]] for s in sheet_of['sets']}
        said.append(f'{S.WINDOWS[w]} ({px_l:.2f} px a L, zoom {zoom:.2f}), height x width with the rim, the Elite\'s length {want:.1f} px without it: '
                    + '; '.join(f'{s} ' + ', '.join(f'{t["heightPx"]}x{t["widthPx"]}' for t in ts) for s, ts in by_set.items()))
    hz = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))['sim_step_hz']['value']
    own = json.load(open(os.path.join(HERE, 'own.json')))['sheets']
    lines = [
        f'EVERY CELL BUT THE FIRST OF A ROW IS DRAWN BY THE GAME\'S OWN PAINTER (src/world/bodies/regular.ts) from the packed keys, the elite alone with its gold rim and its head on its own layer, through the bodies\' dev page (src/world/bodies/dev: no level, no knight, no effect, no HUD): the first still of each key as the painter plays the clip by the tick ({hz} ticks a second; a still every {EVERY} ticks; t is the tick of the clip). ' + ' '.join(said_by_page[-2:-1]),
        f'THE FIRST CELL of a row at 100 percent is the approved {APPROVED} (the upper left figure of the approved picture EN11, the Ogre-Knight\'s rim form; a cut, NOT a take, NOT built), scaled so that its painted height with its rim is the Elite\'s length. THE WHITE TICK at a cell\'s left edge is the sheet\'s own, not the game\'s: the Elite\'s length above the feet\'s line.',
        'THE FLOOR IS BUILT: land 1\'s painted floor as the game\'s own window draws it at the run\'s first tick (seed 20261202), cut at the palest and the darkest place of each window\'s still. The contact shadow is the game\'s.',
        'MEASURED: ' + '. '.join(said) + '.',
        'MEASURED before the sheet was written: the approved figure\'s painted height is the Elite\'s length within 1 px in both windows; the painter laid every key named; no two stills that lay two keys are one picture, and no two cells that stand side by side are one picture.',
        f'THE ELITE\'S OWN SHEETS (own.json): {", ".join(sorted(own))}. Its walk, hit, death and recovery are its regular\'s keys, byte for byte (make.py). THE KEYS are generated working pictures, NOT APPROVED (RECIPE.md of this folder and of assets-src/{os.path.basename(W.REG)} say each one\'s model).',
        'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.',
    ]
    folder = os.path.join(HERE, 'proof')
    os.makedirs(folder, exist_ok=True)
    stem = f'Dusk Knight - {BODY} elite, {sheet_of["what"]}, with the rim beside the approved {APPROVED} on land 1\'s painted floor'
    for f in os.listdir(folder):
        if f.startswith(stem):
            os.remove(os.path.join(folder, f))
    main_of = S.main_of()
    sheet = S.legend(kp.stack(rows100 + rows300), f'{BODY.upper()} ELITE: {sheet_of["what"]}, at the game\'s size on land 1\'s painted floor beside the approved {APPROVED}; wide and upright phone at 100 and {ZOOM}00 percent; {main_of}', lines)
    name = f'{stem}, wide and upright phone at 100 and {ZOOM}00 percent ({main_of}) - {sheet.width}x{sheet.height}.jpg'
    got = S.write(sheet, os.path.join(folder, name))
    print(f'{name}  {got} bytes')
    json.dump({'tree': S.tree(), 'main': main_of, 'every': EVERY, 'stepHz': hz, 'browser': play['browser'], 'windows': measures, 'sheet': {'name': name, 'bytes': got}},
              open(os.path.join(folder, f'{which}-measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
