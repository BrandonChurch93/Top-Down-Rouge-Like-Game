#!/usr/bin/env python3
"""THE STILLS TOOL LAYS --hide ON THE FIRST STILL OF A JOB TOO (the keeper's row O3528): the proof on drawn stills.

Three jobs of src/world/effects/dev/still.mjs, the same tick, the same window, the same seed, one still each in both
hands (painted, stand-ins), one job after the other, each alone:
  A  node src/world/effects/dev/still.mjs --tick <tick> --windows wide --mute heal --packed public/assets --out out/work/<a>
  B  the same with --hide <looks> and --out out/work/<b>                       (the tool's text of the cure)
  C  the same as B with --out out/work/<c>, ridden with the tool's text of the RED laid for that one run (the fault)
then
  python3 -B assets-src/fx-rings/hide_first_sheet.py --a out/work/<a> --b out/work/<b> --c out/work/<c> --looks <looks> --tree <full sha> --red <full sha> --when <words> [--look] [--faults <file>]

THE SCRIPT STOPS, and no leaf is written, unless ON THE STILLS THEMSELVES AND THEIR OWN RECORDS, for both hands:
  A's first still does not say `hidden`, B's says it with those very looks, C's (the fault) does not say it;
  all three stand at the same tick and the same px a length; A's own facts list a shape of every look named;
  A and B are not equal pixel for pixel, and every px that differs lies within the reach of a shape of a named look
  as A's own facts hold it (its place, its far end, its size) and ABOUT_L lengths more: nothing else moves by the word;
  A and C ARE equal pixel for pixel (before the cure the word did nothing on the first still: the fault, drawn);
  and the cuts set side by side differ where the sheet says they do.
It reads the state of no game and runs no git: the stills and the FACTS files alone. The tree the jobs were ridden on, the red and the clock of the jobs are
words handed in by the one who rode them and are written on the sheet as STATED. --look writes one picture under out/work alone, by the name
--lookname gives it (hide-first-look.png where none is given), and stops where a file of that name stands already.
"""
import argparse
import glob
import hashlib
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))
import sheet as S  # noqa: E402

ABOUT_L = 1.0          # this script's own word of "about the shape": so many lengths beyond its own size (no number of the game)
HALF_W, HALF_H, UP = 190, 190, 100   # the cut of the sheet in px of the still, at 100 percent (this sheet's own)
PALE, DARK = 255, 64   # this sheet's own two tones for the map of the px that differ; the dark one is lighter than the sheet's ground, so a map's edges show (no number of the game)
TITLE_PT, PAD = 21, 22   # the size of fx-pyre/sheet.py's title and its pad (its build_sheet), read here to hold the title inside the sheet


def facts(folder):
    fs = sorted(glob.glob(str(folder / 'FACTS*.json')))
    if len(fs) != 1:
        S.die(f'{folder}: {len(fs)} FACTS files')
    out = {}
    for s in json.load(open(fs[0]))['stills']:
        if s.get('mode') in ('painted', 'standin') and 'stepsOn' not in s and s['file'].endswith(f"-{s['mode']}.png"):
            out.setdefault(s['mode'], s)   # the FIRST still of the job in that hand
    return out


def away(xs, ys, sh):
    """How far each px lies from the line between a shape's place and its far end, in px (a sector's far end is its own place)."""
    ax, ay, bx, by = sh['px'], sh['py'], sh.get('p2x', sh['px']), sh.get('p2y', sh['py'])
    dx, dy = bx - ax, by - ay
    ll = dx * dx + dy * dy
    t = np.zeros(xs.shape) if ll == 0 else np.clip(((xs - ax) * dx + (ys - ay) * dy) / ll, 0, 1)
    return np.hypot(xs - (ax + t * dx), ys - (ay + t * dy))


def main():
    p = argparse.ArgumentParser()
    p.add_argument('--a', required=True)
    p.add_argument('--b', required=True)
    p.add_argument('--c', required=True)
    p.add_argument('--looks', required=True)
    p.add_argument('--tree', required=True, help='the full sha of the commit the three jobs were ridden on, as the one who rode them says it')
    p.add_argument('--when', required=True, help='the clock of the three jobs, in words, as the one who rode them says it')
    p.add_argument('--red', required=True, help='the full sha of the red, whose text of the tool job C was ridden with')
    p.add_argument('--look', action='store_true')
    p.add_argument('--lookname', default='hide-first-look.png')
    p.add_argument('--faults')
    a = p.parse_args()
    looks = a.looks.split(',')
    head = a.tree
    if len(head) != 40 or len(a.red) != 40:
        S.die('--tree and --red are full shas, 40 signs each')
    fa, fb, fc = facts(ROOT / a.a), facts(ROOT / a.b), facts(ROOT / a.c)
    rows, said, record = [], [], {'theTreeTheJobsWereRiddenOn, STATED': head, 'theClockOfTheJobs, STATED': a.when, 'theRed, STATED': a.red, 'looks': looks, 'aboutL': ABOUT_L, 'hands': {}}
    seeds = set()
    sizes = set()
    maps = []
    for mode in ('painted', 'standin'):
        sa, sb, sc = fa[mode], fb[mode], fc[mode]
        if 'hidden' in sa or 'hidden' in sc or (sb.get('hidden') or {}).get('looks') != looks:
            S.die(f'{mode}: hidden A {sa.get("hidden")} B {sb.get("hidden")} C {sc.get("hidden")}')
        if not (sa['tick'] == sb['tick'] == sc['tick']) or abs(sa['pxPerL'] - sb['pxPerL']) > 1e-9 or abs(sa['pxPerL'] - sc['pxPerL']) > 1e-9:
            S.die(f'{mode}: not the same tick or the same px a length')
        if sa.get('seed') is None or not (sa.get('seed') == sb.get('seed') == sc.get('seed')):
            S.die(f'{mode}: the stills\' own records do not say one seed')
        seeds.add(sa['seed'])
        shapes = [s for s in sa['shapes'] if s['look'] in looks]
        for look in looks:
            if not any(s['look'] == look for s in shapes):
                S.die(f'{mode}: A\'s own facts list no shape of the look {look}: the word would have nothing to hide at this tick')
        pa = np.asarray(Image.open(ROOT / sa['file']).convert('RGB'))
        pb = np.asarray(Image.open(ROOT / sb['file']).convert('RGB'))
        pc = np.asarray(Image.open(ROOT / sc['file']).convert('RGB'))
        if pa.shape != pb.shape or pa.shape != pc.shape:
            S.die(f'{mode}: the stills are not of one size')
        if len({s.get('window') for s in (sa, sb, sc)}) != 1 or sa.get('window') is None:
            S.die(f'{mode}: the stills\' own records do not name one window')
        if any((s.get('width'), s.get('height')) != (pa.shape[1], pa.shape[0]) for s in (sa, sb, sc)):
            S.die(f'{mode}: a still is not of the size its own record says')
        sizes.add((sa['window'], pa.shape[1], pa.shape[0]))
        d = np.any(pa != pb, axis=2)
        n = int(d.sum())
        if n == 0:
            S.die(f'{mode}: the still with the shapes and the still without are equal pixel for pixel')
        fault = int(np.any(pa != pc, axis=2).sum())
        if fault != 0:
            S.die(f'{mode}: with the red\'s text the first still differs from A in {fault} px: the fault is not as the row says')
        ys, xs = np.nonzero(d)
        near = np.zeros(xs.shape, dtype=bool)
        each = {}
        for s in shapes:
            reach = (s['sizeL'] + ABOUT_L) * sa['pxPerL']
            hit = away(xs, ys, s) <= reach
            each[s['look']] = max(each.get(s['look'], 0), int(hit.sum()))
            near |= hit
        inside = int(near.sum())
        if inside != n:
            S.die(f'{mode}: {n - inside} of {n} px that differ lie beyond the reach of every shape of {looks}')
        k = sa['knight'][0]
        ca, cb, cc = S.crop(pa, k, HALF_W, HALF_H, UP), S.crop(pb, k, HALF_W, HALF_H, UP), S.crop(pc, k, HALF_W, HALF_H, UP)
        hand = 'the pictures of the pack' if mode == 'painted' else 'the stand-ins'
        S.differ([('A ' + mode, ca), ('B ' + mode, cb)], mode)
        dm = S.crop(np.where(d[..., None], np.uint8(PALE), np.uint8(DARK)).repeat(3, axis=2), k, HALF_W, HALF_H, UP)
        held = int((dm[..., 0] == PALE).sum())
        if held != n:
            S.die(f'{mode}: the cut holds {held} of the {n} px that differ: the sheet would not show them all')
        maps.append((f'{hand}: the {n} px of the first still that are other in B than in A, pale; the same cut', dm))
        if not np.array_equal(ca, cc):
            S.die(f'{mode}: the cut of C is not equal to the cut of A')
        rows.append((f'{hand.upper()}: the FIRST still of each job, tick {sa["tick"]}, a cut at 100 percent about the knight', [
            ('A, without the word: the weapons\' shapes are drawn', ca),
            (f'B, with --hide {a.looks}, the cure: what those shapes draw is gone; the knight, the lance in his hand and the grey point are still drawn', cb),
            ('C, the same word with the tool\'s text BEFORE the cure: equal to A pixel for pixel (the fault)', cc)]))
        line = (f'{hand}: {n} px differ between A and B, all {inside} within the reach of a shape of the named looks by A\'s own facts and {ABOUT_L} L more '
                f'(of them within reach of: ' + ', '.join(f'{l} {c}' for l, c in each.items()) + f'); their box x {int(xs.min())}..{int(xs.max())}, y {int(ys.min())}..{int(ys.max())}; '
                f'outside it A and B are equal pixel for pixel. A and C: 0 px differ.')
        said.append(line)
        md5 = {x: hashlib.md5((ROOT / s['file']).read_bytes()).hexdigest() for x, s in (('a', sa), ('b', sb), ('c', sc))}
        record['hands'][mode] = {'a': sa['file'], 'b': sb['file'], 'c': sc['file'], 'tick': sa['tick'], 'pxPerL': sa['pxPerL'], 'knightPx': [k['px'], k['py']],
                                 'shapesOfTheLooksByAsFacts': shapes, 'differPx_AB': n, 'withinReach': inside, 'withinReachOf': each, 'differPx_AC': fault,
                                 'box': [int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())], 'md5': md5}
    rows.append(('WHERE A AND B DIFFER, MEASURED: every px that is other in B than in A, pale on dark, in the same cut (between A and C none differs)', maps))
    if len(seeds) != 1:
        S.die('the two hands do not say one seed')
    seed = seeds.pop()
    record['theSeedByTheStillsOwnRecords'] = seed
    if len(sizes) != 1:
        S.die('the two hands are not of one window and one size')
    win, win_w, win_h = sizes.pop()
    record['theWindowByTheStillsThemselves'] = {'window': win, 'width': win_w, 'height': win_h}
    head_lines = [
        S.LINE,
        f'A WORKING PROOF OF A DEV TOOL, no look of the game judged: row O3528, src/world/effects/dev/still.mjs lays --hide on the FIRST still of a job too (the red {a.red}, the cure {head}). '
        f'Stills of the tree {head}, ridden {a.when} (the tree, the red and the clock STATED by the one who rode the three jobs: this script runs no git), the window "{win}" of {win_w}x{win_h} px (the window\'s name by the stills\' records, its size by the stills themselves), '
        f'seed {seed} by the stills\' own records; Borderland Keep level 1 and the heal\'s ring muted in all three: STATED, the jobs\' words.',
        'MEASURED by the script before this sheet was written (it stops otherwise): A\'s and C\'s first stills do not say `hidden` and B\'s says it with the looks named; A and B differ, and every px that differs lies about a shape of those looks; '
        'A and C are equal pixel for pixel. Read on the DRAWN stills and their own records, never from the state.',
        'No sheet already made is made again for the line and nothing already sent is rewritten.',
    ] + said
    faults = Path(a.faults).read_text().strip().split('\n') if a.faults else ['(the look before the faults are written)']
    title = 'The stills tool\'s --hide on the first still of a job: with the shapes, without, and before the cure'
    im = S.build_sheet(title, head_lines, rows, faults)
    if ImageDraw.Draw(im).textlength(title, font=S.label_font(TITLE_PT, True)) > im.width - 2 * PAD:
        S.die('the sheet\'s title is cut at its right edge: shorten it')
    if a.look:
        look = ROOT / 'out' / 'work' / Path(a.lookname).name   # the clone's own out folder: no picture in /tmp
        if look.exists():
            S.die(f'{look.name} stands already: a look is not written over')
        im.save(look)
        print('\n'.join(said))
        print('look:', look, im.size)
        return
    S.OUT = HERE / 'proof'
    name, size = S.save(im, f'Dusk Knight - Working - The stills tool hides the named shapes on the first still of a job too, with them, without, and before the cure, a dev tools proof, the tree {head[:8]}')
    record.update({'sheet': name, 'bytes': size, 'said': said})
    (HERE / 'proof' / f'hide-first-{head[:8]}.measures.json').write_text(json.dumps(record, indent=1) + '\n')


if __name__ == '__main__':
    main()
