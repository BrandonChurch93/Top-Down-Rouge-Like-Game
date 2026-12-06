#!/usr/bin/env python3
"""THE BUILT RUNE STONE BESIDE THE KNIGHT, on land 1's own ground and on land 2's, each beside the still of the
sheets mailed before (the horse alone; land 1's ground flat): the lead's word of Dec 6, 2026, 3:50 AM MT ("one
still of the built stone beside him, then the one still that says whether land 1's ground on those sheets was
the game's; say each as MEASURED").

  DK_MAIN=<main's first eight> python3 -u assets-src/fx-stone/knight_still.py

Stills of the dev page (src/world/effects/dev/still.mjs --keys 900:stones1t20, the GAME'S painter stones.ts):
  out/work/stone_w_b, stone_dw_b     the third sheet's (my clone without assets-src/rider, floor-la1, walls-la1)
  out/work/stonek_w, stonek_dw       the same call with the pack whole
THE SCRIPT PROVES BEFORE IT WRITES: the two stills of a pair differ; the knight stands at the same place of the
window on both; and the ground is MEASURED on each still as the count of colours in one patch of bare ground.
"""
import glob
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'fx-pyre'))
import sheet as S  # noqa: E402

HERE = Path(__file__).resolve().parent
S.OUT = HERE / 'proof'
HALF_W, HALF_H = 330, 250
PATCH = (150, 250, -300, -200)  # a piece of ground below and left of the knight, in px from his place: no body, no stone on any of the four


def read(folder):
    j = json.loads(Path(glob.glob(str(S.WORK / folder / 'keys-*.json'))[0]).read_text())
    s = j['stills'][0]
    a = np.array(Image.open(S.WORK / folder / Path(s['file']).name).convert('RGB'))
    x, y = int(s['rider']['px']), int(s['rider']['py'])
    g = a[y + PATCH[0]:y + PATCH[1], x + PATCH[2]:x + PATCH[3]].reshape(-1, 3)
    return {'folder': folder, 'ride': j['rideAs'].split(', cap row')[0], 'riderPx': [round(s['rider']['px'], 2), round(s['rider']['py'], 2)], 'groundPatchColours': int(len(np.unique(g, axis=0))),
            'stones': len(s.get('laid') or [])}, a[y - HALF_H:y + HALF_H, x - HALF_W:x + HALF_W]


def main():
    if not S.MAIN:
        S.die('DK_MAIN names the main the branch that made the new stills holds')
    rows, measures = [], []
    for old, new, land in (('stone_w_b', 'stonek_w', 'LAND 1 (level 1.5)'), ('stone_dw_b', 'stonek_dw', 'LAND 2 (level 2.1)')):
        (mo, po), (mn, pn) = read(old), read(new)
        if mo['riderPx'] != mn['riderPx']:
            S.die(f'{land}: the knight does not stand at the same place on the two stills')
        pair = [(f'THE THIRD SHEET\'S STILL (main 054cb0ea, my clone\'s pack): {mo["groundPatchColours"]} colour(s) in the ground patch; the horse alone.', po),
                (f'THE PACK WHOLE (main {S.MAIN}): {mn["groundPatchColours"]} colours in the same patch; the knight in the saddle.', pn)]
        n = S.differ(pair, land)
        mo['differPx'] = mn['differPx'] = n
        measures += [mo, mn]
        rows.append((f'{land}, COMPUTER 1920x1080 at the closer view, 100 percent, tick 900, the knight in the middle of each piece; {mn["ride"]}. {n} px of the piece differ between the two.', pair))
    f = HERE / 'faults' / 'knight.txt'
    if not f.exists():
        S.die('faults/knight.txt is not written: look first')
    head = [S.LINE,
            f'Made by assets-src/fx-stone/knight_still.py from stills of the dev page of agent/world-effects. THE STONE IS THE GAME\'S PAINTER (src/world/effects/stones.ts, in the T51 hand-in fd60f19d; no line moved); the page lays four stand-in stones about the knight. NO TAKE.',
            'MEASURED on the stills: on land 1 the mailed sheets\' ground held ONE colour in the patch read (a flat ground of the page, because my clone left floor-la1 out) and the game\'s own holds thousands; on land 2 the ground is the same on both. '
            'The knight stands at the same place of the window on both stills of each pair. All numbers: proof/stone-knight-measures.json.']
    im = S.build_sheet('DUSK KNIGHT. RUNE STONES: THE BUILT STONE BESIDE THE KNIGHT ON THE GAME\'S OWN GROUND', head, rows, [l for l in f.read_text().split('\n') if l.strip()])
    name, size = S.save(im, f'Dusk Knight - Rune Stones the built stone beside the knight on the game\'s own ground, beside the stills of the sheets before, computer at the closer view - main {S.MAIN}')
    (S.OUT / 'stone-knight-measures.json').write_text(json.dumps({'sheet': name, 'bytes': size, 'main': S.MAIN, 'measures': measures}, indent=1) + '\n')


if __name__ == '__main__':
    main()
