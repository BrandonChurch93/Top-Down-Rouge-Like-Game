#!/usr/bin/env python3
"""THE TOUGHER FORM OF A PAINTED REGULAR AS THE GAME'S LINE LAYS IT, beside its first picture (the mapper's row O1438).

  node src/world/bodies/dev/still.mjs --floor painted --seed <seed>
  python3 assets-src/body-ice/painted-proof.py floors out/work/bodies/judge-floors
  node src/world/bodies/dev/outline-still.mjs --judge --seed <seed> --floors out/work/bodies/judge-floors
  python3 assets-src/body-common/tougher-proof.py

It reads the outline judge's stills (out/work/bodies/judge/OUTLINE.json): each body alone, standing free at its first
tick, laid on land 1's painted floor as the game's own window drew it (the palest and the darkest place of each
window). The first picture is the body's own painter; the further picture is THE GAME'S OWN LINE of the same look and
form handed an item of that picture (src/world/bodies/further.ts; the page: src/world/bodies/dev/dev.ts, FURTHER).

WHICH BODIES: every folder assets-src/<part>-tougher that stands beside a folder assets-src/<part>.

WHAT IT MEASURES AND STOPS ON:
- TWO STATES: the two stills of a pair are of one size and differ (differ.py; the count is said): a sheet that set one
  picture beside itself is not written;
- the further picture's still was laid from the further part's frames alone, the first's from the first part's (the
  frames the page says it laid, OUTLINE.json).

NOT ON THE SHEET: the real level at a level of the tougher tier (no ride of it is made here); the approved keys (the
knight's painter's own proofs set his parts beside them).
"""
import glob
import importlib.util
import json
import os
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))


def module(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


S, D = module('sheet', 'sheet.py'), module('differ', 'differ.py')
OUT = os.path.join(ROOT, 'out', 'work', 'bodies', 'judge')
PROOF = os.path.join(HERE, 'proof')
STEM = 'Dusk Knight - The tougher form of the Battering Rammer, the Brigand Crossbowman and the Warhorn Herald beside the first, as the line lays each'
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
SUFFIX = '-tougher'
FORM = 'regular'
ZOOM = 3      # the last pair of a row: the wide window's pair this many times larger, each pixel a square (no smoothing)
GAP = 12
GROUND = (24, 24, 28)


def main():
    said = json.load(open(os.path.join(OUT, 'OUTLINE.json')))
    pairs = sorted(os.path.basename(d)[:-len(SUFFIX)] for d in glob.glob(os.path.join(ROOT, 'assets-src', 'body-*' + SUFFIX))
                   if os.path.isdir(d[:-len(SUFFIX)]))
    if not pairs:
        sys.exit('STOPPED: no folder assets-src/<part>-tougher stands beside its first')
    stills = {(o['body'], o['window'], o['ground']): o for o in said['ones'] if o['how'] == 'pair' and o['parts'] == 'sbe' and 'floorFile' in o}
    frames = {f"{b['look']}.{b['form']}": b.get('frames', []) for b in said['bodies']}
    windows = [w for w in said['windows']]
    floors = sorted({g for (_, _, g) in stills})
    rows, facts = [], []
    for part in pairs:
        first, further = f'{part}.{FORM}', f'{part}{SUFFIX}.{FORM}'
        for key, of in ((first, part), (further, part + SUFFIX)):
            laid = sorted({f.split('/')[0] for f in frames.get(key, [])})
            if laid != [of]:
                sys.exit(f'STOPPED: {key} was laid from {laid}, not from {of} alone')
        for floor in floors:
            cells = []
            for w in windows:
                a, b = (Image.open(os.path.join(ROOT, stills[(k, w, floor)]['file'])).convert('RGB') for k in (first, further))
                D.must_differ(a, b, f'{part}, {S.WINDOWS[w]}, the {floor} floor: the first picture and the tougher')
                m = D.measure(a, b)   # None where the two stills are of two sizes (the page cuts a still round its body's own picture)
                facts.append({'part': part, 'window': w, 'floor': floor, 'first': [a.width, a.height], 'tougher': [b.width, b.height],
                              'differ': None if m is None else m[0], 'differSeen': None if m is None else m[1], 'pxPerL': stills[(first, w, floor)]['pxPerL']})
                cells += [a, b]
            wide = windows[0]
            for k in (first, further):
                im = Image.open(os.path.join(ROOT, stills[(k, wide, floor)]['file'])).convert('RGB')
                cells.append(im.resize((im.width * ZOOM, im.height * ZOOM), Image.NEAREST))
            rows.append(cells)
    widths = [max(r[c].width for r in rows) for c in range(len(rows[0]))]
    heights = [max(c.height for c in r) for r in rows]
    sheet = Image.new('RGB', (GAP + sum(w + GAP for w in widths), GAP + sum(h + GAP for h in heights)), GROUND)
    y = GAP
    for r, h in zip(rows, heights):
        x = GAP
        for c, w in zip(r, widths):
            sheet.paste(c, (x, y + h - c.height))
            x += w + GAP
        y += h + GAP
    lines = [
        STATUS,
        'BUILT: every cell is a still of the page of the bodies (src/world/bodies/dev/), the body alone, standing free at its first tick, laid on a cut of '
        "land 1's painted floor as the game's own window drew it. The first picture is laid by the body's own painter; the tougher by THE GAME'S OWN LINE of the "
        'same look and form, handed an item of the further picture (src/world/bodies/further.ts). NOT the real level: no level of the tougher tier is ridden here.',
        'ROWS, from the top: ' + '; '.join(f'{p[len("body-"):]} on the {f} floor' for p in pairs for f in floors) + '.',
        'COLUMNS, in pairs, the FIRST picture then the TOUGHER, at 100 percent of the window: ' + ', '.join(S.WINDOWS[w] for w in windows)
        + f'; then the {S.WINDOWS[windows[0]]} pair {ZOOM} times larger, each pixel a square.',
        'MEASURED by this script: every pair differs, by its two sizes or, of one size, by its pixels (the run\'s words and tougher-measures.json say which); each still was laid from its own part\'s frames alone.',
    ]
    out = S.legend(sheet, STEM + ', ' + S.main_of(), lines)
    os.makedirs(PROOF, exist_ok=True)
    file = f'{STEM}, {S.main_of()} - {out.width}x{out.height}.jpg'
    for old in glob.glob(os.path.join(PROOF, STEM + ',*')):
        os.remove(old)
    size = S.write(out, os.path.join(PROOF, file))
    json.dump({'tree': S.tree(), 'sheet': file, 'bytes': size, 'pairs': facts}, open(os.path.join(PROOF, 'tougher-measures.json'), 'w'), indent=1)
    sized = sum(1 for f in facts if f['differ'] is None)
    counted = [f['differ'] for f in facts if f['differ'] is not None]
    print(f'WROTE {file}, {size} bytes; {len(facts)} pairs, each differs: {sized} by two sizes, {len(counted)} of one size by pixels'
          + (f', the least {min(counted)} px' if counted else ''))


if __name__ == '__main__':
    main()
