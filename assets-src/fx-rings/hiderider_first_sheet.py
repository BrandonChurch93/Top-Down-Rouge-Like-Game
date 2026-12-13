#!/usr/bin/env python3
"""THE STILLS TOOL LAYS --hiderider FROM THE FIRST STILL OF A JOB (the keeper's row O3506): the proof on drawn stills.

Two jobs of src/world/effects/dev/still.mjs, the same tick, the same window, the same seed, one still each in both
hands (painted, stand-ins), one job after the other, each alone:
  A  node src/world/effects/dev/still.mjs --tick <tick> --windows wide --mute heal --packed public/assets --out out/work/<a>
  B  the same with --hiderider and --out out/work/<b>
then
  python3 -B assets-src/fx-rings/hiderider_first_sheet.py --a out/work/<a> --b out/work/<b> --main <full sha> [--look] [--faults <file>]

THE SCRIPT STOPS, and no leaf is written, unless ON THE STILLS THEMSELVES AND THEIR OWN RECORDS, for both hands:
  A's first still does not say `riderHidden` and B's says it; both stand at the same tick and the same px a length;
  the two stills are not equal pixel for pixel; every px that differs lies within ABOUT_L lengths of the knight's
  place by B's own facts (so nothing else of the picture moves by the word); and the cuts set side by side differ.
It reads the state of no game: the stills and the FACTS files alone. --look writes out/work/hiderider-look.png alone.
"""
import argparse
import glob
import hashlib
import json
import os
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))
import sheet as S  # noqa: E402

ABOUT_L = 1.5          # this script's own word of "about his place": so many lengths each way (no number of the game)
HALF_W, HALF_H, UP = 190, 150, 60   # the cut of the sheet in px of the still, at 100 percent (this sheet's own)


def facts(folder):
    fs = sorted(glob.glob(str(folder / 'FACTS*.json')))
    if len(fs) != 1:
        S.die(f'{folder}: {len(fs)} FACTS files')
    out = {}
    for s in json.load(open(fs[0]))['stills']:
        if s.get('mode') in ('painted', 'standin') and 'stepsOn' not in s and s['file'].endswith(f"-{s['mode']}.png"):
            out.setdefault(s['mode'], s)   # the FIRST still of the job in that hand
    return out


def main():
    p = argparse.ArgumentParser()
    p.add_argument('--a', required=True)
    p.add_argument('--b', required=True)
    p.add_argument('--main', required=True)
    p.add_argument('--look', action='store_true')
    p.add_argument('--faults')
    a = p.parse_args()
    head = subprocess.run(['git', 'rev-parse', 'HEAD'], cwd=ROOT, capture_output=True, text=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'}).stdout.strip()
    fa, fb = facts(ROOT / a.a), facts(ROOT / a.b)
    rows, said, record = [], [], {'main': a.main, 'head': head, 'aboutL': ABOUT_L, 'hands': {}}
    for mode in ('painted', 'standin'):
        sa, sb = fa[mode], fb[mode]
        if 'riderHidden' in sa or sb.get('riderHidden') is not True:
            S.die(f'{mode}: riderHidden A {sa.get("riderHidden")} B {sb.get("riderHidden")}')
        if sa['tick'] != sb['tick'] or abs(sa['pxPerL'] - sb['pxPerL']) > 1e-9:
            S.die(f'{mode}: not the same tick or the same px a length')
        pa = np.asarray(Image.open(ROOT / sa['file']).convert('RGB'))
        pb = np.asarray(Image.open(ROOT / sb['file']).convert('RGB'))
        if pa.shape != pb.shape:
            S.die(f'{mode}: the stills are not of one size')
        d = np.any(pa != pb, axis=2)
        n = int(d.sum())
        if n == 0:
            S.die(f'{mode}: the still with him and the still without are equal pixel for pixel')
        k = sb['knight'][0]
        reach = ABOUT_L * sb['pxPerL']
        ys, xs = np.nonzero(d)
        inside = int(((np.abs(xs - k['px']) <= reach) & (np.abs(ys - k['py']) <= reach)).sum())
        if inside != n:
            S.die(f'{mode}: {n - inside} of {n} px that differ lie further than {ABOUT_L} L from his place')
        ca, cb = S.crop(pa, k, HALF_W, HALF_H, UP), S.crop(pb, k, HALF_W, HALF_H, UP)
        hand = 'the pictures of the pack' if mode == 'painted' else 'the stand-ins'
        S.differ([('A ' + mode, ca), ('B ' + mode, cb)], mode)
        rows.append((f'{hand.upper()}: the FIRST still of each job, tick {sb["tick"]}, a cut at 100 percent about his place', [
            ('A, without the word: the knight is drawn', ca), ('B, with --hiderider: he is drawn by nothing; all else stands', cb)]))
        line = (f'{hand}: {n} px differ between A and B, all {inside} within {ABOUT_L} L ({round(reach)} px) of his place by B\'s own facts ({k["px"]}, {k["py"]} px); '
                f'their box x {int(xs.min())}..{int(xs.max())}, y {int(ys.min())}..{int(ys.max())}; outside it the two stills are equal pixel for pixel.')
        said.append(line)
        record['hands'][mode] = {'a': sa['file'], 'b': sb['file'], 'tick': sb['tick'], 'pxPerL': sb['pxPerL'], 'knightPx': [k['px'], k['py']], 'differPx': n, 'withinAboutL': inside,
                                 'box': [int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())],
                                 'md5': {'a': hashlib.md5((ROOT / sa['file']).read_bytes()).hexdigest(), 'b': hashlib.md5((ROOT / sb['file']).read_bytes()).hexdigest()}}
    head_lines = [
        S.LINE,
        f'A WORKING PROOF OF A DEV TOOL, no look of the game judged: row O3506, src/world/effects/dev/still.mjs lays --hiderider before the FIRST still of a job (the red 582433c0, the cure 2ab083d6). '
        f'Stills of {head[:8]}, my line over main {a.main} (the store\'s main; not origin\'s 02dfdff0), Borderland Keep level 1, the computer 1920x1080, seed 20261202, the heal\'s ring muted in both.',
        'MEASURED by the script before this sheet was written (it stops otherwise): A\'s first stills do not say riderHidden and B\'s say it; the stills differ; every px that differs lies about his place. Read on the DRAWN stills, never from the state.',
    ] + said
    faults = Path(a.faults).read_text().strip().split('\n') if a.faults else ['(the look before the faults are written)']
    im = S.build_sheet('The stills tool with --hiderider: the first still of a job with the knight and without him', head_lines, rows, faults)
    if a.look:
        look = ROOT / 'out' / 'work' / 'hiderider-look.png'   # the clone's own out folder: no picture in /tmp
        im.save(look)
        print('\n'.join(said))
        print('look:', look, im.size)
        return
    S.OUT = HERE / 'proof'
    name, size = S.save(im, f'Dusk Knight - Working - The stills tool hides the rider from the first still of a job, with him and without, a dev tools proof, {head[:8]} - main {a.main[:8]}')
    record.update({'sheet': name, 'bytes': size, 'said': said})
    (HERE / 'proof' / f'hiderider-first-{head[:8]}-main-{a.main[:8]}.measures.json').write_text(json.dumps(record, indent=1) + '\n')


if __name__ == '__main__':
    main()
