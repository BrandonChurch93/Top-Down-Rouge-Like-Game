#!/usr/bin/env python3
"""A HEAL ON THE KNIGHT, IN THE GAME, BEFORE AND AFTER (Dec 10, 2026; the keeper's row O2735).

The fault: a heal's yellow-green motes rose over the knight's head and read as a poison set on him. The cure:
src/world/effects/rings.ts, RINGS.heal and RINGS.healGlints (tests/world/effects/heal-reads.test.ts, red first):
nothing of a heal over his collar, a green whose red is the least, the four-pointed glint beside the motes.

TWO HANDS, run from the repository's root:
  python3 assets-src/fx-rings/heal_reads_sheet.py stills <folder under out/work> --as <commit>
      the moments of the dev page's own ride (src/world/effects/dev/still.mjs, the computer's window, the pack as
      it stands in public/assets). Refuses a tree whose src/ is not that of the commit named (git diff --quiet
      <commit> -- src), and a disk under the lead's line. Writes <folder>/HEAD.json.
  python3 assets-src/fx-rings/heal_reads_sheet.py sheet --before <folder> --after <folder> --main <sha> [--look]
      the leaf and its record under assets-src/fx-rings/proof/.

PROVED before the leaf is written (the script stops where one fails):
  1. the two folders are of two commits, and between the two no file under src/ differs but
     src/world/effects/rings.ts (the painter alone);
  2. every still is the file its facts name; the knight stands at the same pixel in the two at every tick, and
     the bodies are as many (one ride);
  3. the still before the heal is equal pixel for pixel in the two; at every tick of the heal the two are NOT
     equal pixel for pixel, and every pixel that differs lies inside the cut shown;
  4. MEASURED ON THE STILLS THEMSELVES, each against a THIRD still of the same moment with the heal's ring painted
     by nothing (`stills ... --mute`, the dev page's `--mute heal`): what differs from it is the heal alone, be it
     light or paint. The middle of the AFTER's heal (the mean row of what differs, weighed by how far it differs)
     stands at or under his collar at every tick shown; the share of each heal that stands over the collar's line
     is said, and its highest pixel. The collar's line is the rig's own (src/world/rider/rig.json: the seat of a
     key and the collar from it, at its lowest over his gallop and his halt) at the pixels a L the facts name,
     over the knight's place as the facts name it.
"""
import argparse
import hashlib
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))
import sheet as S  # noqa: E402

S.OUT = HERE / 'proof'
GUARD = ('A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, '
         'Borderland Keep level 1.')
# The sheet's own frame, nothing of the game: the brightness gained (of the three channels' sum) over which a
# pixel counts as lit when the highest lit pixel is read; the least free disk for a still job, in MB (the lead's
# line). Each pixel of a cut is drawn `--times` its size.
HEALS = {'wide': 4761, 'ipad': 3507, 'phoneUpright': 2649, 'phoneSideways': 2933}
WORDS = {'wide': ('the computer\'s window 1920x1080', ' at a kill', ''), 'ipad': ('the iPad\'s window 2048x1536', '', ', the iPad'),
         'phoneUpright': ('the upright phone\'s window 1179x2556', '', ', the upright phone'), 'phoneSideways': ('the sideways phone\'s window 2556x1179', '', ', the sideways phone')}
# The heal's first tick in each window's own first ride (each read by `still.mjs --windows <w> --count ring,<from>,<to>,1`),
# the ticks after it that are shown, and the cut at the computer's window, whose stills hold CUT_AT px a L: in
# another window the cut is as many L (its px by the still's own px a L).
SHOWN = (2, 5, 9, 13, 17)
CUT = (150, 150, 200, 60)
CUT_AT = 89.6
LIT = 24
FREE_MB = 1200
PAINTER = 'src/world/effects/rings.ts'


def git(*a):
    return subprocess.run(['git', '-C', str(ROOT), *a], capture_output=True, text=True, env=dict(os.environ, GIT_NO_LAZY_FETCH='1', TZ='America/Boise'))


def made_when(commit):
    """The commit's own time, in Mountain Time."""
    return git('show', '-s', '--format=%cd', '--date=format-local:%b %-d, %Y, %-I:%M %p MT', commit).stdout.strip()


def collar_up_l():
    rig = json.load(open(ROOT / 'src/world/rider/rig.json'))
    return min(-(rig['states'][k]['seat'][1] + rig['collar'][1]) for k in (*rig['gallop'], *rig['halt']))


def make_stills(a):
    out = Path('out/work') / a.folder
    commit = git('rev-parse', a.commit).stdout.strip()
    if len(commit) != 40:
        S.die(f'{a.commit}: no commit')
    if git('diff', '--quiet', commit, '--', 'src').returncode != 0:
        S.die(f'the tree\'s src/ is not that of {commit[:8]}')
    free = shutil.disk_usage(ROOT).free // (1024 * 1024)
    if free < FREE_MB:
        S.die(f'{free} MB free: under {FREE_MB}, no still job')
    heal = HEALS[a.window]
    r = subprocess.run(['node', 'src/world/effects/dev/still.mjs', '--tick', str(heal - 1), '--more', ','.join(str(heal + t) for t in SHOWN), '--windows', a.window, *(['--mute', 'heal'] if a.mute else []),
                        '--packed', 'public/assets', '--out', str(out)], cwd=ROOT, capture_output=True, text=True)
    shutil.rmtree(ROOT / out / 'assets', ignore_errors=True)
    shutil.rmtree(ROOT / out / '.vite', ignore_errors=True)
    if r.returncode != 0:
        S.die(f'still.mjs: exit {r.returncode}: {r.stderr[-400:]}')
    (ROOT / out / 'HEAD.json').write_text(json.dumps({'commit': commit, 'srcOfTheTreeIsTheCommits': True, 'made': made_when(commit), 'window': a.window, 'healMuted': bool(a.mute)}, indent=1) + '\n')
    print(f'{out}: the stills of {commit[:8]}')


def sheet(a):
    heal = HEALS[a.window]
    QUIET, TICKS = heal - 1, tuple(heal + t for t in SHOWN)
    window_words, at_words, name_words = WORDS[a.window]
    heads, F = {}, {}
    for word, folder in (('before', a.before), ('after', a.after), ('none', a.none)):
        heads[word] = json.load(open(ROOT / 'out/work' / folder / 'HEAD.json'))
        if bool(heads[word].get('healMuted')) != (word == 'none'):
            S.die(f'{folder}: the heal muted or not, against its place on the sheet')
        if not heads[word].get('srcOfTheTreeIsTheCommits'):
            S.die(f'{folder}: not made of a commit\'s src/')
        heads[word]['made'] = made_when(heads[word]['commit'])
        facts = json.load(open(ROOT / 'out/work' / folder / f'FACTS-t{QUIET}.json'))
        F[word] = {s['tick']: s for s in facts['stills'] if s['mode'] == 'painted'}
        seed = facts['seed']
    if heads['before']['commit'] == heads['after']['commit']:
        S.die('BEFORE and AFTER are of one commit')
    moved = git('diff', '--name-only', heads['before']['commit'], heads['after']['commit'], '--', 'src').stdout.split()
    if moved != [PAINTER]:
        S.die(f'between the two commits more of src/ differs than the painter: {moved}')
    up_l = collar_up_l()
    pics, cells = {}, []
    for t in (QUIET, *TICKS):
        fb, fa, fn = F['before'].get(t), F['after'].get(t), F['none'].get(t)
        if fb is None or fa is None or fn is None:
            S.die(f'tick {t}: no still of it in all three')
        if json.dumps(fn['knight'], sort_keys=True) != json.dumps(fa['knight'], sort_keys=True) or fn['bodies'] != fa['bodies'] or fn['pxPerL'] != fa['pxPerL']:
            S.die(f'tick {t}: the still with the heal muted is not of the same ride')
        for word, f in (('before', fb), ('after', fa), ('none', fn)):
            path = ROOT / f['file']
            if hashlib.sha256(path.read_bytes()).hexdigest() != f['sha256']:
                S.die(f'{path} is not the file its facts name')
            if f['window'] != a.window:
                S.die(f'{path}: not the window {a.window}')
            pics[word, t] = np.asarray(Image.open(path).convert('RGB')).astype(np.int16)
        if json.dumps(fb['knight'], sort_keys=True) != json.dumps(fa['knight'], sort_keys=True) or fb['bodies'] != fa['bodies'] or fb['pxPerL'] != fa['pxPerL']:
            S.die(f'tick {t}: the knight or the bodies do not stand alike in the two: not one ride')
        differs = np.abs(pics['before', t] - pics['after', t]).max(axis=2) > 0
        if t == QUIET:
            if differs.any() or (pics['none', t] != pics['after', t]).any():
                S.die(f'the still of tick {t}, before the heal, is not equal pixel for pixel in the three')
            continue
        if not differs.any():
            S.die(f'tick {t}: BEFORE and AFTER are equal pixel for pixel')
        kx, ky = fa['knight'][0]['px'], fa['knight'][0]['py']
        cut = tuple(round(v * fa['pxPerL'] / CUT_AT) for v in CUT) if a.window != 'wide' else CUT
        if t != TICKS[0] and cut != cells[0]['cutPx']:
            cut = tuple(cells[0]['cutPx'])        # one size of cell on a leaf
        box = (max(kx - cut[0], 0), max(ky - cut[2], 0), min(kx + cut[1], pics['after', t].shape[1]), min(ky + cut[3], pics['after', t].shape[0]))
        ys, xs = np.nonzero(differs)
        dbox = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
        if dbox[0] < box[0] or dbox[1] < box[1] or dbox[2] > box[2] or dbox[3] > box[3]:
            S.die(f'tick {t}: pixels differ outside the cut: {dbox} beside {box}')
        collar_px = up_l * fa['pxPerL']
        line = ky - collar_px                 # the row of the collar's line on the still
        cell = {'tick': t, 'pxThatDiffer': int(differs.sum()), 'knightPlacePx': [kx, ky], 'pxPerL': fa['pxPerL'], 'collarOverHisPlacePx': round(collar_px, 2), 'cut': box, 'cutPx': cut}
        rows = np.arange(differs.shape[0])[:, None] + 0.5
        cols = np.arange(differs.shape[1])[None, :] + 0.5
        for word in ('after', 'before'):
            g = np.abs(pics[word, t] - pics['none', t]).sum(axis=2).astype(np.float64)   # the heal alone: what differs from the still without it
            total = float(g.sum())
            if total <= 0:
                S.die(f'tick {t}: the {word} is equal pixel for pixel to the still with the heal muted')
            lit = np.nonzero((g > LIT).any(axis=1))[0]
            cell[word] = {
                'pxOfTheHeal': int((g > 0).sum()),
                'middleOverHisPlacePx': round(ky - float((g * rows).sum() / total), 2),
                'middleAcrossFromHisPlacePx': round(float((g * cols).sum() / total) - kx, 2),
                'shareOfItOverTheCollar': round(float(g[:int(np.floor(line))].sum() / total), 4),
                'highestPxOverHisPlace': None if len(lit) == 0 else int(ky - lit.min()),
            }
        if cell['after']['middleOverHisPlacePx'] > collar_px:
            S.die(f'tick {t}: the middle of the AFTER\'s heal stands {cell["after"]["middleOverHisPlacePx"]} px over his place, over the collar\'s {collar_px:.2f}')
        if cell['after']['middleOverHisPlacePx'] <= 0:
            S.die(f'tick {t}: the middle of the AFTER\'s heal stands under his place')
        cells.append(cell)
    z = a.times
    CUTPX = cells[0]['cutPx']
    cw, ch = (CUTPX[0] + CUTPX[1]) * z, (CUTPX[2] + CUTPX[3]) * z
    gap, rail = 8, 14
    W = len(TICKS) * (cw + rail) + (len(TICKS) - 1) * gap + 32
    font, bold, small, title_font = S.label_font(15), S.label_font(15, True), S.label_font(13), S.label_font(22, True)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    c0 = cells[0]
    over_b = ', '.join(f'{c["before"]["shareOfItOverTheCollar"] * 100:.0f}' for c in cells)
    over_a = ', '.join(f'{c["after"]["shareOfItOverTheCollar"] * 100:.0f}' for c in cells)
    texts = [
        (title_font, S.INK, 'DUSK KNIGHT. A HEAL ON THE KNIGHT, IN THE GAME: BEFORE AND AFTER, a working look (the keeper\'s row O2735)'),
        (font, S.INK, f'WHAT IT IS: the dev page\'s own first ride of Borderland Keep level 1 (seed {seed}, {window_words}, the pack as it stands on main {a.main[:8]}; NOT a stored ride), '
                      f'the same moments of the same ride twice. The knight is healed{at_words} on tick {heal}; the heal\'s light lives to tick {heal + 20}. A cell is the same cut of the window about his place '
                      f'({CUTPX[0]} px to the left, {CUTPX[1]} to the right, {CUTPX[2]} up, {CUTPX[3]} down; where the window ends sooner, the cell does), each pixel drawn {z} times its size. The mark in the rail at each cell\'s left is the line of his collar '
                      f'(the rig\'s own, {up_l:.4f} L over his place: {c0["collarOverHisPlacePx"]} px at the still\'s {c0["pxPerL"]:.2f} px a L); the lower mark is his place. '
                      f'BEFORE: {heads["before"]["commit"][:8]} (made {heads["before"]["made"]}). AFTER: {heads["after"]["commit"][:8]} (made {heads["after"]["made"]}); of src/ the painter alone differs between the two.'),
        (font, S.DIM_INK, f'MEASURED on the stills themselves: the two are NOT equal pixel for pixel at any tick shown (the count stands under each cell, and every pixel that differs lies inside the cut); the still of tick {QUIET}, '
                          'before the heal, IS equal pixel for pixel in the two; the knight stands at the same pixel in the two at every tick (0 px between them). Each heal is read against a THIRD still of the same '
                          f'moment with the heal painted by nothing (the dev page\'s --mute heal, {heads["none"]["commit"][:8]}; not shown): what differs from it is the heal alone, light or paint. The middle of a heal is the mean row of '
                          'what differs, weighed by how far it differs: the middle of the AFTER\'s heal stands under his collar at every tick shown (the figures under the cells, in px over his place). '
                          f'Of each heal the share over the collar\'s line, tick by tick, in percent: BEFORE {over_b}; AFTER {over_a} (the upper points of a glint whose middle stands under the collar).'),
        (font, (236, 196, 110), 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults),
        (font, (236, 196, 110), S.LINE),
        (font, (236, 196, 110), GUARD),
    ]
    lines = []
    for fnt, ink, text in texts:
        for l in S.wrap(probe, text, fnt, W - 32):
            lines.append((fnt, ink, l))
        lines.append((font, S.INK, ''))
    head_h = sum((f.size + 7) if t else 6 for f, _, t in lines) + 16
    caps = [S.wrap(probe, f'tick {c["tick"]} · {c["pxThatDiffer"]} px differ · collar {c["collarOverHisPlacePx"]} px', small, cw)
            + S.wrap(probe, f'middle of the heal: before {c["before"]["middleOverHisPlacePx"]}, after {c["after"]["middleOverHisPlacePx"]} px; '
                            f'highest: before {c["before"]["highestPxOverHisPlace"]}, after {c["after"]["highestPxOverHisPlace"]}', small, cw) for c in cells]
    im = Image.new('RGB', (W, head_h + 2 * (24 + ch) + 18 * max(len(c) for c in caps) + 8 + 16), S.BG)
    d = ImageDraw.Draw(im)
    y = 14
    for fnt, ink, t in lines:
        if t:
            d.text((16, y), t, font=fnt, fill=ink)
            y += fnt.size + 7
        else:
            y += 6
    for word in ('before', 'after'):
        d.text((16, y + 3), f'{word.upper()} ({heads[word]["commit"][:8]})', font=bold, fill=S.INK)
        y += 24
        for i, c in enumerate(cells):
            b = c['cut']
            x = 16 + i * (cw + rail + gap)
            cut = Image.fromarray(pics[word, c['tick']][b[1]:b[3], b[0]:b[2]].astype(np.uint8))
            cut = cut.resize((cut.width * z, cut.height * z), Image.NEAREST)
            kx, ky = c['knightPlacePx']
            im.paste(cut, (x + rail + (CUTPX[0] - (kx - b[0])) * z, y + (CUTPX[2] - (ky - b[1])) * z))
            # the rail beside the cell, never on the picture: the collar's line and his place
            yc = y + round((CUTPX[2] - c['collarOverHisPlacePx']) * z)
            yp = y + CUTPX[2] * z
            d.rectangle((x, yc - 1, x + rail - 3, yc + 1), fill=(236, 196, 110))
            d.rectangle((x + 5, yp - 1, x + rail - 3, yp + 1), fill=S.DIM_INK)
        y += ch
    for i, lines_of in enumerate(caps):
        x = 16 + i * (cw + rail + gap) + rail
        for k, l in enumerate(lines_of):
            d.text((x, y + 4 + 18 * k), l, font=small, fill=S.DIM_INK)
    if a.look:
        S.OUT = ROOT / 'out/work/heal/leaves'
    stem = (f'Dusk Knight - A heal on the knight, in the game, before and after, level 1 at tick {heal}{name_words}, '
            f'{heads["before"]["commit"][:8]} and {heads["after"]["commit"][:8]} - main {a.main[:8]}')
    name, size = S.save(im, stem)
    if not a.look:
        # proof/heal-reads-game.measures.json, with no window in its name, is the record of the first leaf (722abd04 and
        # a11058f5, the computer), written by this script as it stood at ec52a9e1: sent, and so never written again
        (S.OUT / f'heal-reads-game-{a.window}.measures.json').write_text(json.dumps({
            'window': a.window,
            'main': a.main, 'before': heads['before'], 'after': heads['after'], 'withTheHealMuted': heads['none'], 'filesOfSrcThatDiffer': moved, 'healAtTick': heal, 'equalBeforeTheHealAtTick': QUIET,
            'collarOverHisPlaceL': round(up_l, 4), 'litOver': LIT, 'cells': cells, 'leaf': {'file': name, 'bytes': size}, 'faults': a.faults}, indent=1) + '\n')
    print(json.dumps([{k: c[k] for k in ('tick', 'pxThatDiffer', 'collarOverHisPlacePx', 'before', 'after')} for c in cells]))


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest='hand', required=True)
    s = sub.add_parser('stills')
    s.add_argument('folder')
    s.add_argument('--as', dest='commit', required=True)
    s.add_argument('--window', default='wide', choices=sorted(HEALS))
    s.add_argument('--mute', action='store_true', help='the heal painted by nothing (the dev page\'s --mute heal): the third still of the measure')
    t = sub.add_parser('sheet')
    t.add_argument('--before', required=True)
    t.add_argument('--after', required=True)
    t.add_argument('--none', required=True, help='the folder of the stills with the heal muted (stills ... --mute)')
    t.add_argument('--main', required=True)
    t.add_argument('--window', default='wide', choices=sorted(HEALS))
    t.add_argument('--times', type=int, default=2, help='how many times each pixel of a cut is drawn')
    t.add_argument('--faults', default='NOT YET LOOKED AT: a first leaf into scratch.')
    t.add_argument('--look', action='store_true', help='a first leaf into out/work/heal/leaves, no record: to be looked at before the faults are written')
    a = ap.parse_args()
    (make_stills if a.hand == 'stills' else sheet)(a)


if __name__ == '__main__':
    main()
