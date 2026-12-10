#!/usr/bin/env python3
"""
THE PAIRS UNDER THE KNIGHT, BEFORE AND AFTER THE SCENE'S CURE: one sheet of the game's own stills, the same
ride and the same step drawn by two built pages (the effects' painter's look, Dec 10, 2026; the scene
builder's word of 4:03 AM MT: the four pairs of the sweep and the Blight Curse's are in his head, "No page
seen by me", and the Comet Flail's pair takes the Comet's fireball's blast with it).

    python3 assets-src/fx-curse/under_pairs.py --before out/work/rooted/cells --after out/work/rooted/cells-trial \
      --main 817cc4b7 [--verdicts assets-src/fx-curse/under_verdicts.json] --out assets-src/fx-curse/proof

WHAT IS SHOWN: every cell of the sweep's rows whose pair the scene has listed (the same rides, the same
steps, the four ways, both windows), and the Comet's blasts that lie across him. Left of each pair the page
BEFORE (the effects' line, the pairs not listed), right the page AFTER (the trial: the scene builder's head
merged under the effects' line), each cut at the window's own pixels and pasted pixel for pixel.

WHAT IS MEASURED before a leaf is written (the script stops otherwise): each pair is of the same ride, the
same step, the same tick of the rules and the same cut; each page's tree was clean; the two cells of every
pair DRAWN are NOT equal pixel for pixel (the count of the pixels that differ and the box they lie in are
written under the pair and into the record). A step whose two cells ARE equal pixel for pixel is not set side
by side: it is named in a line under its row (the shape did not reach his picture on that step, or the scene
lists it as before). WHAT IS NOT MEASURED: whether the shape now lies under him. That is the eye's, read from
the verdicts file, written after every pair was looked at. The page after holds the scene builder's whole
head, so a pixel that differs is not proved to be the pairs' alone.

Without --verdicts the leaves are working leaves for that look (their name says LOOK) and no record is written.
"""
import json
import os
import subprocess
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-snare'))
sys.path.insert(0, HERE)
from snare_sheet import BOLD, DIM, FONT, GROUND, INK, PARTNER, WARN, fit_text, head_of, save_under  # noqa: E402
from rooted_sheet import FLOOR, GUARD, NO, ORDER, WINDOWS, YES, arg, same_game, under_the_knight  # noqa: E402

LABEL = 520      # PICK, px: the row's words
GAP = 6          # PICK, px
CAP = 40         # PICK, px: the two lines under a pair
LEAF = 2500      # PICK, px: the most a leaf's rows stand high
WINDOW_SHORT = {'wide': 'the computer', 'phoneUpright': 'the upright phone'}
ASKED_WORDS = {'up': 'the shape runs up the screen from him', 'right': 'the shape runs to the right from him', 'down': 'the shape runs down the screen from him',
               'left': 'the shape runs to the left from him', 'jump-past': 'a jump of the thread that passes him', 'jump-up': 'a jump of the thread up the screen, foe to foe',
               'blast-down-tell': 'the fireball in the air, he within its landing below him',
               'blast-down-live': 'the blast landed below him, he within it',
               'blast-up-tell': 'the fireball in the air, he within its landing above him',
               'blast-up-live': 'the blast landed above him, he within it'}


def words(weapon, c):
    """What a cell shows, in a line."""
    if weapon == 'cathedral_of_dawn':
        return 'the star of six beams about him'
    also = ''.join(' and ' + ASKED_WORDS[a].split('runs ')[1].replace(' from him', '') for a in c.get('also', []))
    return ASKED_WORDS.get(c['asked'], c['asked']) + also


def main():
    before_dir, after_dir, main_sha, out = arg('--before'), arg('--after'), arg('--main'), arg('--out')
    verdicts = json.load(open(arg('--verdicts'))) if '--verdicts' in sys.argv else None
    data = json.load(open(os.path.join(ROOT, 'src/data/weapons.json')))
    rows, equal, pages, measured = {}, {}, {'before': set(), 'after': set()}, []
    for name in sorted(os.listdir(os.path.join(ROOT, after_dir))):
        if not name.endswith('.cells.json'):
            continue
        after = json.load(open(os.path.join(ROOT, after_dir, name)))
        before = json.load(open(os.path.join(ROOT, before_dir, name)))
        for side, d in (('before', before), ('after', after)):
            if d['page']['dirty']:
                raise SystemExit(f"under pairs: the page {side} of {name} was built of a tree that was not clean")
            pages[side].add(d['page']['commit'])
        was = {c['file']: c for c in before['cells']}
        for c in after['cells']:
            b = was.get(c['file'])
            if b is None:
                raise SystemExit(f"under pairs: {c['file']} has no cell before")
            for n in ('show', 'tick', 'cut', 'window', 'form', 'kind', 'asked'):
                if b[n] != c[n]:
                    raise SystemExit(f"under pairs: {c['file']}: {n} is {b[n]} before and {c[n]} after")
            ib = Image.open(os.path.join(ROOT, before_dir, c['file'])).convert('RGB')
            ia = Image.open(os.path.join(ROOT, after_dir, c['file'])).convert('RGB')
            if ib.size != ia.size or ib.size != (c['cut'][2], c['cut'][3]):
                raise SystemExit(f"under pairs: {c['file']}: the cells are not as large as their cut")
            diff = ImageChops.difference(ib, ia).convert('L').point(lambda v: 255 if v else 0)
            box = diff.getbbox()
            count = sum(diff.histogram()[1:])
            key = (after['weapon'], after['level'], c['form'], 'blast' if c['kind'] == 'blast' else 'jump' if c['asked'].startswith('jump') else c['kind'])
            if box is None:
                if b['sha256'] != c['sha256']:
                    raise SystemExit(f"under pairs: {c['file']}: equal by the pixels and not by the record")
                equal.setdefault(key, []).append((after['window'], c))
                measured.append({'file': c['file'], 'window': after['window'], 'step': c['show'], 'tick': c['tick'], 'cut': c['cut'], 'differ': 0, 'drawn': False,
                                 'before': {'commit': before['page']['commit'], 'sha256': b['sha256']}, 'after': {'commit': after['page']['commit'], 'sha256': c['sha256']}})
                continue
            rows.setdefault(key, []).append((after['window'], c, ib, ia, count, box))
            measured.append({'file': c['file'], 'window': after['window'], 'step': c['show'], 'tick': c['tick'], 'cut': c['cut'], 'knightAt': c['knightAt'], 'differ': count,
                             'box': list(box), 'before': {'commit': before['page']['commit'], 'sha256': b['sha256']}, 'after': {'commit': after['page']['commit'], 'sha256': c['sha256']}})
    if len(pages['after']) != 1:
        raise SystemExit(f"under pairs: the cells after are of more than one page: {sorted(pages['after'])}")
    after_head = next(iter(pages['after']))
    first = sorted(pages['before'])[0]
    for commit in sorted(pages['before']):
        if not same_game(first, commit):
            raise SystemExit(f'under pairs: the pages before are not of one game: something but this folder and the record moved between {first[:8]} and {commit[:8]}')
    # the pairs as the tree of the page AFTER writes them (read from that commit, not from the tree this script stands on)
    r = subprocess.run(['git', 'show', f'{after_head}:src/scenes/level/kinds.ts'], cwd=ROOT, capture_output=True, text=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'})
    if r.returncode != 0:
        raise SystemExit(f'under pairs: src/scenes/level/kinds.ts of {after_head} cannot be read')
    pairs_now = under_the_knight(r.stdout)
    for k in equal:
        rows.setdefault(k, [])
    ordered = sorted(rows, key=lambda k: (ORDER.index(k[0]), k[1], k[3] == 'blast', k[2] != 'base', k[3] == 'jump'))

    small, word, bold = ImageFont.truetype(FONT, 15), ImageFont.truetype(FONT, 18), ImageFont.truetype(BOLD, 21)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def wrap(text, font, w):
        lines, line = [], ''
        for t in text.split(' '):
            trial = (line + ' ' + t).strip()
            if probe.textlength(trial, font=font) > w and line:
                lines.append(line)
                line = t
            else:
                line = trial
        return lines + ([line] if line else [])

    blocks = []
    for k in ordered:
        weapon, level, form, kind = k
        group = 'weapons' if weapon in data['weapons'] else 'fusions'
        arm = data[group][weapon]['armoury']
        name = arm['Evolved name'] if form == 'evolved' else arm['Shown name']
        look_kind = 'circle' if kind in ('chain', 'blast') else 'capsule' if kind == 'jump' else kind
        text = [(f'{name} ({weapon})' + (', a fusion' if group == 'fusions' else f', {form}'), INK, bold)]
        what = {'blast': "the fireball it hurls: a circle of the Comet's look, a tell and then live", 'jump': 'a jump of the thread from foe to foe',
                'chain': "its chain (the painter's, laid with the ball's circle)"}.get(kind, f'its {kind}')
        for line in wrap(f'{what}; {FLOOR[level]}', word, LABEL - 28):
            text.append((line, DIM, word))
        if verdicts is not None:
            v = verdicts['rows'].get('|'.join(k))
            if v is None:
                raise SystemExit(f"under pairs: no verdict for {'|'.join(k)}")
            text.append((f"AFTER (the eye's): {v['after'].upper()}", NO if v['good'] else YES, bold))
            for line in wrap(v['faults'], word, LABEL - 28):
                text.append((line, INK, word))
        for window, c in sorted(equal.get(k, []), key=lambda r: (WINDOWS.index(r[0]), r[1]['show'])):
            for line in wrap(f"EQUAL pixel for pixel before and after, not drawn: {WINDOW_SHORT[window]}, step {c['show']}, {words(weapon, c)}.", small, LABEL - 28):
                text.append((line, DIM, small))
        listed = (weapon, look_kind) in pairs_now
        for line in wrap(f"['{weapon}', '{look_kind}'] " + ('is in' if listed else 'is NOT in') + ' SHAPES_UNDER_THE_KNIGHT of the page after.', word, LABEL - 28):
            text.append((line, DIM, word))
        if not rows[k]:
            raise SystemExit(f"under pairs: every cell of {'|'.join(k)} is equal before and after: the listing moved nothing of this row")
        cells = sorted(rows[k], key=lambda r: (WINDOWS.index(r[0]), r[1]['show']))
        size = max(r[2].size[1] for r in cells)
        per_line = 2 if size > 400 else 4
        lines_of_pairs = -(-len(cells) // per_line)
        blocks.append((k, text, max(lines_of_pairs * (size + CAP + GAP), 16 + sum(26 if f is not small else 19 for _, _, f in text)), size, cells, per_line))

    width = LABEL + 4 * (2 * 320 + GAP + 14) + 16
    common = [(PARTNER, WARN), (GUARD, WARN),
              (f"BEFORE (left of each pair): the built page of the effects' line (commits {', '.join(sorted(p[:8] for p in pages['before']))}; one game, no code of it moved between them) over main {main_sha}. "
               f"AFTER (right): the built page of a TRIAL made for this look alone and handed in nowhere, {after_head[:8]}: the scene builder's 99df4fe7 merged under the effects' line. "
               'Both trees clean (the pages\' own records); rides of the real rules, seed 20261202; every cell cut about the knight at the size of the window itself and pasted pixel for pixel.', INK),
              ('MEASURED by the script before this leaf was written: each pair is of the same ride, step, tick and cut; the two cells of every pair are NOT equal pixel for pixel (under each pair: how many pixels differ and the box '
               "they lie in, in the cell's own pixels); a step whose two cells are EQUAL pixel for pixel is not drawn and is named in its row. NOT MEASURED: whether the shape now lies under him: the eye's (STATED). "
               "The page after holds the scene builder's whole head, so a pixel that differs is not proved to be the pairs' alone.", INK)]
    leaves, cur, tall = [], [], 0
    for b in blocks:
        if cur and tall + b[2] > LEAF:
            leaves.append(cur)
            cur, tall = [], 0
        cur.append(b)
        tall += b[2] + 2 * GAP
    if cur:
        leaves.append(cur)
    made = []
    for n, group in enumerate(leaves, start=1):
        hl, hf, hh = head_of(common, width, 19, 25, 64)
        leaf = Image.new('RGB', (width, hh + sum(b[2] + 2 * GAP for b in group) + 40), GROUND)
        d = ImageDraw.Draw(leaf)
        d.text((16, 14), f'DUSK KNIGHT. THE SHAPES LISTED UNDER THE KNIGHT: THE PAGE BEFORE AND THE PAGE AFTER (leaf {n} of {len(leaves)})', font=ImageFont.truetype(BOLD, 28), fill=INK)
        for text, ink, yy in hl:
            d.text((16, yy), text, font=hf, fill=ink)
        y = hh + 8
        for k, text, height, size, cells, per_line in group:
            d.line((8, y - GAP, width - 8, y - GAP), fill=(60, 60, 68))
            ty = y + 4
            for line, ink, font in text:
                d.text((16, ty), line, font=fit_text(d, line, BOLD, 21, LABEL - 28) if font is bold else font, fill=ink)
                ty += 26 if font is not small else 19
            for i, (window, c, ib, ia, count, box) in enumerate(cells):
                x = LABEL + (i % per_line) * (2 * size + GAP + 14)
                yy = y + (i // per_line) * (size + CAP + GAP)
                leaf.paste(ib, (x, yy))
                leaf.paste(ia, (x + size + GAP, yy))
                cap = f"BEFORE | AFTER. {WINDOW_SHORT[window]}, step {c['show']}: {words(k[0], c)}"
                d.text((x, yy + size + 2), cap, font=fit_text(d, cap, FONT, 15, 2 * size), fill=DIM)
                d.text((x, yy + size + 20), f'{count} pixels differ, within x {box[0]} to {box[2]}, y {box[1]} to {box[3]} of the cell', font=small, fill=DIM)
            y += height + 2 * GAP
        leaf = leaf.crop((0, 0, width, y + 8))
        span = ', '.join(dict.fromkeys(data['weapons' if k[0] in data['weapons'] else 'fusions'][k[0]]['armoury']['Shown name'] for k, *_ in group)).replace("'", '')
        tag = 'the page before and after' if verdicts is not None else 'LOOK before and after'
        name = f'Dusk Knight - The shapes listed under the knight, {tag}, {span} - main {main_sha} - {leaf.size[0]}x{leaf.size[1]}.jpg'
        target = os.path.join(ROOT, out, name)
        q = save_under(leaf, target)
        made.append({'file': name, 'bytes': os.path.getsize(target), 'quality': q})
    for m in made:
        print(f"  {m['bytes']} B  q{m['quality']}  {m['file']}")
    if verdicts is not None:
        json.dump({'partner': PARTNER, 'guard': GUARD, 'main': main_sha, 'before': sorted(pages['before']), 'after': after_head, 'seed': 20261202,
                   'underTheKnightOfThePageAfter': [list(p) for p in pairs_now], 'rows': {'|'.join(k): verdicts['rows']['|'.join(k)] for k in ordered}, 'pairs': measured,
                   'proved': {'pagesBeforeOfOneGame': True, 'steps': len(measured), 'pairsDrawn': sum(1 for m in measured if m['differ']), 'stepsEqualAndNotDrawn': sum(1 for m in measured if not m['differ']), 'everyPairOfOneStepAndCut': True, 'noPairDrawnEqual': True, 'bothTreesClean': True, 'underHim': "the eye's, not measured"}, 'leaves': made},
                  open(os.path.join(ROOT, out, 'under-pairs.measures.json'), 'w'), indent=1)
    print(f"under pairs: {sum(1 for m in measured if m['differ'])} pairs drawn of {len(measured)} steps in {len(ordered)} rows on {len(leaves)} leaves; {sum(1 for m in measured if not m['differ'])} steps equal and not drawn; every pair of one step and cut; after is the page of {after_head[:8]}")
    print('rows: ' + ' '.join('|'.join(k) for k in ordered))


if __name__ == '__main__':
    main()
