#!/usr/bin/env python3
"""THE OGRE-KNIGHT'S WIND-UP OF THE SHIELD SHOVE, TODAY'S THREE KEYS BESIDE THE THREE PAINTED ANEW (the lead's finding
and order of Dec 6, 2026, 4:46 and 4:55 PM MT: "THE SHIELD SHOVE CANNOT BE READ ... ONE pose through the 0.85 s of the
wind-up"; "the three wind-up keys ... painted anew so that the outline changes at the phone's size ... A SHEET FIRST,
nothing rides before my look: today's three keys beside the new at the game's size on the upright phone and the
computer, at 100 and 300 percent, alone ..., with the 0.85 s played step by step").

  python3 assets-src/body-la1-ogre-knight/windup-proof.py --stage today    on a tree with the keys as they stand
  python3 assets-src/body-la1-ogre-knight/windup-proof.py --stage new      on a tree with the keys painted anew
  python3 assets-src/body-la1-ogre-knight/windup-proof.py --sheet          the sheets and the record

A stage: the palest and the darkest place of each shown window's still of land 1's painted floor are cut
(look-proof.py, places; out/work/bodies/FLOOR-PAINTED.json: node src/world/bodies/dev/still.mjs --seed 20261202
--floor painted), and the bodies' dev page draws the body alone by the game's own painter through the tell of his
card, a still every EVERY ticks and its last two ticks (still.mjs --play --clips card --tell), on the page's flat
ground with no shadow (for the measure) and on both places; the stills are kept under out/work/bodies/windup/<stage>/.

The sheets: each window at 100 percent, today over new, tick by tick; and at ZOOM times, nearest pixel, the first
still of each key. MEASURED on the flat stills, per stage: how much of the body's outline changes from the tell's
first still to each later one (the pixels that are body in one and not in the other, as a share of the pixels that
are body in either), and the body's height and width. The script stops where a stage's stills lay fewer keys than
the plan's three, and where today's still and the new one of a tick are one picture (differ.py).
No size is typed: the windows' px a L are the stills' own; EVERY, ZOOM and CLEAR are the sheet's own layout.
"""
import importlib.util, json, os, shutil, subprocess, sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S   # noqa: E402
import differ       # noqa: E402


def load(name):
    spec = importlib.util.spec_from_file_location(name.replace('-', '_'), os.path.join(HERE, name + '.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


look = load('look-proof')
PART = os.path.basename(HERE)
OUT = 'out/work/bodies'      # the dev page reads its packs there (dev.ts, PACK_BASE)
FLOORS = 'play-floors'
KEPT = 'windup'
SHOWN = ('phoneUpright', 'wide')
NAMES = {'phoneUpright': 'upright phone', 'wide': 'computer'}
EVERY = 3           # a still every this many ticks
ZOOM = look.ZOOM
CLEAR = 0.15        # clear floor beside the widest key's reach, in L: the sheet's own layout


def stage(which):
    floor_stills = {st['window']: st for st in json.load(open(os.path.join(ROOT, look.STILLS)))['stills']}
    out = os.path.join(ROOT, OUT)
    shutil.rmtree(os.path.join(out, FLOORS), ignore_errors=True)
    os.makedirs(os.path.join(out, FLOORS))
    for f in os.listdir(out):
        if f.startswith('play-') and f.endswith('.png'):
            os.remove(os.path.join(out, f))
    spec, index, size = (json.load(open(os.path.join(HERE, f))) for f in ('keys.json', 'keys/index.json', 'part.json'))
    foot_x = spec['canvas']['footX']
    reach = max(max(foot_x - b['box'][0], b['box'][0] + b['box'][2] - foot_x) for b in index['keys'].values())
    cell_l = 2 * (reach * size['size']['L'] / size['size']['px'] + CLEAR)
    room = max(cell_l, 2 * size['size']['L'])
    floors, found_at = {}, {}
    for w in SHOWN:
        st = floor_stills[w]
        still = Image.open(os.path.join(ROOT, st['file'])).convert('RGB')
        side = int(np.ceil(room * st['pxPerL'])) + 1
        found, _ = look.places(still, side, st['pxPerL'])
        floors[w], found_at[w] = {}, {}
        for place, (lum, x, y) in found.items():
            file = f'{OUT}/{FLOORS}/{w}-{place}.png'
            still.crop((x, y, x + side, y + side)).save(os.path.join(ROOT, file))
            floors[w][place] = {'file': file}
            found_at[w][place] = {'atPx': [x, y], 'sidePx': side, 'luminance': lum}
    json.dump(floors, open(os.path.join(out, FLOORS, 'floors.json'), 'w'), indent=1)
    seed = json.load(open(os.path.join(ROOT, look.STILLS)))['seed']
    run = subprocess.run(['node', 'src/world/bodies/dev/still.mjs', '--seed', str(seed), '--windows', ','.join(SHOWN), '--play', f'{OUT}/{FLOORS}', '--part', PART,
                          '--every', str(EVERY), '--clips', 'card', '--tell', '--cell', f'{cell_l:.4f}'], cwd=ROOT, capture_output=True, text=True)
    sys.stdout.write('\n'.join(l for l in run.stdout.splitlines() if l.startswith('bodies still')) + '\n')
    if run.returncode != 0:
        sys.exit(f'STOPPED: still.mjs --play failed:\n{run.stderr[-1500:]}')
    kept = os.path.join(out, KEPT, which)
    shutil.rmtree(kept, ignore_errors=True)
    os.makedirs(kept)
    n = 0
    for f in os.listdir(out):
        if f.startswith('play-') and f.endswith('.png'):
            shutil.move(os.path.join(out, f), os.path.join(kept, f))
            n += 1
    shutil.copy(os.path.join(out, 'PLAY.json'), os.path.join(kept, 'PLAY.json'))
    json.dump({'floors': found_at, 'cellL': cell_l, 'tree': S.tree(), 'keys': {k: v for k, v in index['keys'].items() if k.startswith('windup')}}, open(os.path.join(kept, 'STAGE.json'), 'w'), indent=1)
    print(f'KEPT {n} stills of the stage `{which}` under {OUT}/{KEPT}/{which}/')


if __name__ == '__main__':
    if '--stage' in sys.argv:
        stage(sys.argv[sys.argv.index('--stage') + 1])
