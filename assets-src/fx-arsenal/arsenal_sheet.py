#!/usr/bin/env python3
"""
The leaves of the arsenal as the game draws it in the first minutes: each of the eighteen weapons as the
starter on Borderland Keep level 1, the cell of arsenal_stills.py beside its twin (the rules' shapes as lines).

  python3 assets-src/fx-arsenal/arsenal_sheet.py --cells out/work/arsenal/cells --main <sha8> --head <sha> \
      [--verdicts assets-src/fx-arsenal/arsenal_verdicts.json] --out assets-src/fx-arsenal/proof

Nine weapons a leaf, three by three, every cell at true size (a px of the window a px of the leaf). PROVED
before a leaf is written, else the script stops: no two cells equal pixel for pixel; every cell as large as its
cut; every page clean and of the head (or of a commit after it between which only this folder's scripts, the
ride's script and the record moved). The lines of the twins are WORKED from the rules' shapes, and the leaf says
so. The record goes to <out>/arsenal-first-minutes.measures.json (the computer) or
<out>/arsenal-first-minutes-<window>.measures.json (the window is read from cells.json: the moments' --window).
"""
import json
import os
import subprocess
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'fx-snare'))
from snare_sheet import BOLD, DIM, FONT, GROUND, INK, PARTNER, WARN, head_of, save_under, wrapped  # noqa: E402

GUARD = 'A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.'
OWN = ('assets-src/fx-arsenal/', 'assets-src/fx-curse/rooted_ride.mjs', 'work/reports/effects_painter.md')
GAP, PAD = 14, 16
# the windows' words on a leaf and in its name; the names are config/showcase.json's own (the four judged windows)
WINDOWS = {'wide': 'the computer', 'ipad': 'the iPad', 'phoneUpright': 'the upright phone', 'phoneSideways': 'the sideways phone'}


def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def same_game(head, commit):
    if commit.startswith(head) or head.startswith(commit):
        return True
    r = subprocess.run(['git', 'diff', '--name-only', head, commit], cwd=ROOT, capture_output=True, text=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'})
    if r.returncode != 0:
        return False
    return all(n.startswith(OWN) for n in r.stdout.split('\n') if n)


def held_words(held, weapons):
    out = []
    for part in held.split(' '):
        item, rest = part.split(':')
        form, rank = rest.split('/')
        name = weapons.get(item, {}).get('armoury', {}).get('Shown name', item)
        out.append(f"{name} rank {rank}" + ('' if form == 'base' else f' ({form})'))
    return ', '.join(out)


def main():
    folder = arg('--cells')
    main_sha, head, out = arg('--main'), arg('--head'), arg('--out')
    verdicts = json.load(open(os.path.join(ROOT, arg('--verdicts')))) if '--verdicts' in sys.argv else {}
    src = json.load(open(os.path.join(ROOT, folder, 'cells.json')))
    weapons = json.load(open(os.path.join(ROOT, 'src/data/weapons.json')))['weapons']
    cells = [c for c in src['cells'] if not c.get('none')]
    none = [c for c in src['cells'] if c.get('none')]
    CELL = src['cell']
    if src['window'] not in WINDOWS:
        raise SystemExit(f"arsenal sheet: no word for the window {src['window']}")
    where = WINDOWS[src['window']]
    # THE PROOFS
    pics = {}
    for c in cells:
        im = Image.open(os.path.join(ROOT, folder, c['file'])).convert('RGB')
        tw = Image.open(os.path.join(ROOT, folder, c['twin'])).convert('RGB')
        if im.size != (c['cut'][2], c['cut'][3]) or tw.size != im.size:
            raise SystemExit(f"arsenal sheet: {c['file']} is not as large as its cut")
        pics[c['weapon']] = (im, tw)
    shas = [c['sha256'] for c in cells]
    if len(set(shas)) != len(shas):
        raise SystemExit('arsenal sheet: two cells are equal pixel for pixel')
    for c in cells:
        if c['page']['dirty']:
            raise SystemExit(f"arsenal sheet: the page of {c['weapon']} was dirty")
        if not same_game(head, c['page']['commit']):
            raise SystemExit(f"arsenal sheet: the page of {c['weapon']} ({c['page']['commit'][:8]}) is not the head's game")
    small = ImageFont.truetype(FONT, 15)
    word = ImageFont.truetype(FONT, 17)
    bold = ImageFont.truetype(BOLD, 21)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    tile_w = 2 * CELL + 6
    width = 3 * tile_w + 2 * GAP + 2 * PAD
    made = []
    leaves = [cells[i:i + 9] for i in range(0, len(cells), 9)]
    for li, group in enumerate(leaves):
        first, last = group[0]['number'], group[-1]['number']
        head_lines = [
            (f"Each weapon as the STARTER on Borderland Keep level 1 ({src['level']}), {where}, its picture {group[0]['windowPx'][0]}x{group[0]['windowPx'][1]} px, seed {src['seed']}, the real rules, the riders' own rider. "
             f"LEFT of a pair: the game's own page at the step named, cut {CELL}x{CELL} px at true size. RIGHT: the same cut with the rules' own shapes of that weapon as lines "
             f"(a live shape cyan, a tell pale, a cross at the knight's place on the ground).", INK),
            ('THE STEP: of the steps on which he carries the starter alone and the rules list a live shape of it, those with the most live shapes; of those the latest unbroken run (the foes have come by then); its middle step '
             f"(a strike of one step is shown {src['after']} steps later). Where he never has a live shape alone, the span is said in the cell's line.", DIM),
            (f"MEASURED: no two of the {len(cells)} cells equal pixel for pixel; every cell as large as its cut; every page clean, of the game of {head[:8]} over main {main_sha}. "
             "WORKED, not measured on the still: the lines of the right cells, from the rules' shape and the view of that step.", DIM),
            (PARTNER, WARN),
            (GUARD, WARN),
        ]
        hl, hfont, hh = head_of(head_lines, width, size=17, lead=23, top=58)
        rows = [group[i:i + 3] for i in range(0, len(group), 3)]
        tiles = []
        for row in rows:
            row_tiles = []
            for c in row:
                lines = [(f"{c['number']}. {c['shown']}", bold, INK)]
                span = '' if c['span'] == 'the starter alone' else f" (NOT alone: {c['span']})"
                lines.append((f"step {c['show']}" + (f" (the strike of step {c['picked']})" if c['show'] != c['picked'] else '') + f", rank {c['rank']}{span}; "
                              f"{c['liveShapes']} live of {c['shapesListed']} listed, {c['whollyIn']} wholly in the cell: {' '.join(c['kinds'])}", small, DIM))
                if not c['how'].startswith('the knight and'):
                    lines.append((c['how'], small, DIM))
                if c['span'] != 'the starter alone':
                    for part in wrapped(probe, 'carried: ' + held_words(c['held'], weapons), small, tile_w):
                        lines.append((part, small, DIM))
                v = verdicts.get(c['weapon'])
                vlines = [(part, word, WARN) for part in wrapped(probe, v, word, tile_w)] if v else []
                row_tiles.append((c, lines, vlines))
            tiles.append(row_tiles)
        row_heights = []
        for row_tiles in tiles:
            top = max(sum(28 if f is bold else 20 for _, f, _ in lines) for _, lines, _ in row_tiles) + 6
            bottom = max((len(v) * 22 for _, _, v in row_tiles), default=0) + (8 if any(v for _, _, v in row_tiles) else 0)
            row_heights.append((top, bottom))
        height = hh + sum(t + CELL + b + GAP for t, b in row_heights) + PAD
        leaf = Image.new('RGB', (width, height), GROUND)
        d = ImageDraw.Draw(leaf)
        d.text((PAD, 14), f'DUSK KNIGHT. THE ARSENAL AS THE GAME DRAWS IT IN THE FIRST MINUTES: WEAPONS {first} TO {last} (leaf {li + 1} of {len(leaves)})', font=ImageFont.truetype(BOLD, 26), fill=INK)
        for text, ink, y in hl:
            d.text((PAD, y), text, font=hfont, fill=ink)
        y = hh
        for (top, bottom), row_tiles in zip(row_heights, tiles):
            for ci, (c, lines, vlines) in enumerate(row_tiles):
                x = PAD + ci * (tile_w + GAP)
                ty = y
                for text, font, ink in lines:
                    d.text((x, ty), text, font=font, fill=ink)
                    ty += 28 if font is bold else 20
                im, tw = pics[c['weapon']]
                leaf.paste(im, (x, y + top))
                leaf.paste(tw, (x + CELL + 6, y + top))
                vy = y + top + CELL + 6
                for text, font, ink in vlines:
                    d.text((x, vy), text, font=font, fill=ink)
                    vy += 22
            y += top + CELL + bottom + GAP
        name = f"Dusk Knight - The arsenal as the game draws it in the first minutes, each weapon as the starter, weapons {first} to {last}, Borderland Keep level 1, {where} - main {main_sha} - {width}x{height}.jpg"
        os.makedirs(os.path.join(ROOT, out), exist_ok=True)
        q = save_under(leaf, os.path.join(ROOT, out, name))
        made.append({'file': name, 'bytes': os.path.getsize(os.path.join(ROOT, out, name)), 'quality': q})
    record = {
        'partner': PARTNER, 'guard': GUARD, 'main': main_sha, 'head': head, 'seed': src['seed'], 'level': src['level'], 'window': src['window'],
        'cell': CELL, 'reach': src['reach'], 'lift': src['lift'], 'after': src['after'],
        'proved': {'cells': len(cells), 'noTwoEqual': True, 'everyCellAsLargeAsItsCut': True, 'everyPageCleanAndOfTheHead': True,
                   'theLinesOfTheTwins': 'worked from the rules\' shape and the view of the step, not measured on the still'},
        'weaponsWithNoLiveShape': [c['weapon'] for c in none],
        'cells': [{k: c[k] for k in ('number', 'weapon', 'shown', 'span', 'picked', 'show', 'run', 'liveShapes', 'shapesListed', 'whollyIn', 'form', 'rank', 'held', 'kinds', 'how',
                                     'stepsWithALiveShape', 'stepsOfTheRide', 'cut', 'knightAt', 'per', 'page', 'sha256')} | {'verdict': verdicts.get(c['weapon'])} for c in cells],
        'leaves': made,
    }
    # the computer's record keeps its first name; every other window's carries the window's
    record_name = 'arsenal-first-minutes.measures.json' if src['window'] == 'wide' else f"arsenal-first-minutes-{src['window']}.measures.json"
    json.dump(record, open(os.path.join(ROOT, out, record_name), 'w'), indent=1)
    for m in made:
        print(f"{m['bytes']:>9} B  q{m['quality']}  {m['file']}")


if __name__ == '__main__':
    main()
