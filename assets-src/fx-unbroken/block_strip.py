#!/usr/bin/env python3
"""THE UNBROKEN CHARGE'S BLOCK, ITS FLASH IN MOTION, IN THE GAME'S OWN LINE (Dec 12, 2026; the keeper's row O2951, my part).

What is drawn: src/world/effects/unbroken.ts, unbrokenBlock, on the item the scene lists for the life of its spark
(src/scenes/level/kinds.ts, CHARGE_BLOCK). No ride of the dev page carries the fusion and takes a hit couched, so the
BEAT is a stand-in: the page hands the scene the rules' beat `block` on one tick of its own first ride of level 1
with the Lance as the starter (src/world/effects/dev/dev.ts, blockOn; still.mjs --block). The item is the scene's
own, the painter the game's own line; the state of the rules is not written. What is said of the flash below is
read from the DRAWN stills, never from what was handed in.

TWO HANDS, run from the repository's root:
  python3 assets-src/fx-unbroken/block_strip.py stills <folder under out/work> --as <commit> [--flashing reduced|off] [--none]
      the tick before the beat and every tick from it to the first with no flash, the computer's window, the pack as
      it stands in public/assets; --none: the same ride with no beat handed (the control). Refuses a tree whose src/
      is not that of the commit named, and a disk under the lead's line. Writes <folder>/HEAD.json.
  python3 assets-src/fx-unbroken/block_strip.py sheet --at <folder stem> --main <sha> [--look] [--faults ...]
      reads <stem>-on, -reduced, -off and <stem>-on-none, -reduced-none, -off-none; the leaf and its record under proof/.

PROVED before the leaf is written (the script stops where one fails):
  1. the six folders are of ONE commit; every still is the file its facts name; at every tick the knight stands at
     the same pixels and the bodies are as many in all six (one ride);
  2. under each word of Flashing the still WITH the beat and the still WITHOUT it are EQUAL pixel for pixel on the
     tick before the beat and on the first tick after the flash's life, and NOT equal on every tick of that life;
     the life is the scene's spark's (src/scenes/level/standin-style.ts, LIFE_S.spark) at the ride's ticks a second;
  3. MEASURED ON THE STILLS: every pixel that differs lies within the flash's reach as laid about the knight's chest
     (the item's place in the still's facts; the shares of unbroken.ts, CHARGE_SHIELD; the knight's radius and the
     bodies' dark edge by name from src/data), thrown out at the most; on the beat's tick the farthest pixel that
     differs stands at no less than three quarters of the reach as laid there;
  4. the flash LEAVES: what differs, summed over the still, is less on the last tick of the life than on the first,
     under each word; and it falls from each tick to the next;
  5. THE WORDS: with Flashing on the flash is LIGHTER than under reduced (the light is laid over the paint): over the
     pixels that differ under both, the mean of the three channels is higher with on, on every tick; under reduced
     and off the flash is the same paint: within the reach, what differs from the control is equal in the two.
"""
import argparse
import hashlib
import json
import math
import os
import re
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
# The sheet's own frame, nothing of the game: the tick of the page's ride the beat is handed on (the knight stands
# clear of foes and of the window's edge there), the starter, the window, the cut about the knight in px of the
# window (to his left, right, over, under), the room a pixel is given beyond the reach as laid (the picture is drawn
# smoothed), the least free disk for a still job in MB (the lead's line).
BEAT = 300
STARTER = 'knight_lance'
LOOK = 'unbroken_charge'
WINDOW = 'wide'
CUT = (170, 80, 165, 70)
ROOM = 3
FREE_MB = 1200
WORDS = ('on', 'reduced', 'off')


def git(*a):
    return subprocess.run(['git', '-C', str(ROOT), *a], capture_output=True, text=True, env=dict(os.environ, GIT_NO_LAZY_FETCH='1', TZ='America/Boise'))


def made_when(commit):
    return git('show', '-s', '--format=%cd', '--date=format-local:%b %-d, %Y, %-I:%M %p MT', commit).stdout.strip()


def spark_life_s():
    """The life of the scene's spark in seconds, read from its file: not typed here."""
    src = (ROOT / 'src/scenes/level/standin-style.ts').read_text()
    body = src[src.index('export const LIFE_S = {'):]
    m = re.search(r'\bspark:\s*([0-9.]+)', body[:body.index('}')])
    if not m:
        S.die('standin-style.ts: no LIFE_S.spark')
    return float(m.group(1))


def shield():
    """The painter's own shares, read from its file (src/world/effects/unbroken.ts, CHARGE_SHIELD): not typed here."""
    src = (ROOT / 'src/world/effects/unbroken.ts').read_text()
    body = src[src.index('export const CHARGE_SHIELD = {'):]
    body = body[:body.index('} as const')]
    code = '\n'.join(line for line in body.split('\n') if not line.strip().startswith(('/', '*')))
    return {name: float(eval(value, {'__builtins__': {}}, {})) for name, value in re.findall(r'(\w+):\s*([0-9][0-9. /]*),', code)}


def ticks_of():
    """The flash's life in ticks (the scene's spark's, at the rules' ticks a second by name from src/data), the tick before the beat, its ticks, the first after."""
    life = round(spark_life_s() * S.setting('sim_step_hz'))
    return life, BEAT - 1, tuple(BEAT + i for i in range(life)), BEAT + life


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
    life, quiet, ticks, gone = ticks_of()
    cmd = ['node', 'src/world/effects/dev/still.mjs', '--starter', STARTER, '--tick', str(quiet), '--more', ','.join(str(t) for t in (*ticks, gone)), '--windows', WINDOW,
           '--packed', 'public/assets', '--out', str(out)]
    if not a.none:
        cmd += ['--block', str(BEAT)]
    if a.flashing != 'on':
        cmd += ['--flashing', a.flashing]
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, env=dict(os.environ, GIT_NO_LAZY_FETCH='1'))
    # the job's own copy of the pack and of the page, under its own folder: scratch of this job alone
    shutil.rmtree(ROOT / out / 'assets', ignore_errors=True)
    shutil.rmtree(ROOT / out / '.vite', ignore_errors=True)
    if r.returncode != 0:
        S.die(f'still.mjs: exit {r.returncode}: {r.stderr[-400:]}')
    (ROOT / out / 'HEAD.json').write_text(json.dumps({'commit': commit, 'srcOfTheTreeIsTheCommits': True, 'made': made_when(commit), 'window': WINDOW, 'starter': STARTER,
                                                      'flashing': a.flashing, 'beatHandedOnTick': None if a.none else BEAT}, indent=1) + '\n')
    print(f'{out}: the stills of {commit[:8]}, Flashing {a.flashing}, {"no beat" if a.none else f"the beat on tick {BEAT}"}; {shutil.disk_usage(ROOT).free // (1024 * 1024)} MB free')


def sheet(a):
    heads, F, pics = {}, {}, {}
    for word in WORDS:
        for beat in (True, False):
            folder = f'{a.at}-{word}' + ('' if beat else '-none')
            h = json.load(open(ROOT / 'out/work' / folder / 'HEAD.json'))
            if not h.get('srcOfTheTreeIsTheCommits') or h.get('starter') != STARTER or h.get('flashing') != word or h.get('beatHandedOnTick') != (BEAT if beat else None):
                S.die(f'{folder}: not made of a commit\'s src/ with the Lance as the starter, Flashing {word}, {"the beat" if beat else "no beat"}')
            heads[word, beat] = h
            facts = json.load(open(ROOT / 'out/work' / folder / f'FACTS-t{BEAT - 1}.json'))
            F[word, beat] = {s['tick']: s for s in facts['stills'] if s['mode'] == 'painted'}
            seed = facts['seed']
    commits = {h['commit'] for h in heads.values()}
    if len(commits) != 1:
        S.die(f'the six folders are not of one commit: {sorted(commits)}')
    commit = commits.pop()
    life, quiet, ticks, gone = ticks_of()
    first = F['on', True][BEAT]
    per = first['pxPerL']
    for key, f in F.items():
        for t in (quiet, *ticks, gone):
            s = f.get(t)
            if s is None:
                S.die(f'{key}: no still of tick {t}')
            path = ROOT / s['file']
            if hashlib.sha256(path.read_bytes()).hexdigest() != s['sha256']:
                S.die(f'{path} is not the file its facts name')
            if s['window'] != WINDOW or s['pxPerL'] != per:
                S.die(f'{path}: not the window {WINDOW} at {per} px a L')
            ref = F['on', False][t]
            if json.dumps(s['knight'], sort_keys=True) != json.dumps(ref['knight'], sort_keys=True) or s['bodies'] != ref['bodies']:
                S.die(f'{key}, tick {t}: the knight or the bodies do not stand as in the control: not one ride')
            mine = [x for x in s['shapes'] if x['look'] == LOOK]
            if (key[1] and t in ticks) != (len(mine) == 1):
                S.die(f'{key}, tick {t}: the scene lists {len(mine)} items of the Charge')
            pics[key[0], key[1], t] = np.asarray(Image.open(path).convert('RGB')).astype(np.int16)
    sh = shield()
    body_l = S.setting('rider_body_radius_L')
    edge_l = S.setting('edge_dark_L') * sh['edgeOut']
    reach_at = body_l * sh['at'] * per
    reach_most = reach_at * (1 + sh['blockOut']) + edge_l * per
    H, Wd = pics['on', True, BEAT].shape[:2]
    yy, xx = np.mgrid[0:H, 0:Wd]
    cells = {w: [] for w in WORDS}
    for word in WORDS:
        for t in (quiet, gone):
            if (pics[word, True, t] != pics[word, False, t]).any():
                S.die(f'Flashing {word}, tick {t}: with the beat and without are not equal pixel for pixel')
        was = None
        for i, t in enumerate(ticks):
            apart = np.abs(pics[word, True, t] - pics[word, False, t]).max(axis=2)
            differs = apart > 0
            if not differs.any():
                S.die(f'Flashing {word}, tick {t}: with the beat and without are equal pixel for pixel')
            item = [x for x in F[word, True][t]['shapes'] if x['look'] == LOOK][0]
            cx, cy = item['px'], item['py'] - body_l * sh['lift'] * per
            far = np.hypot(xx[differs] + 0.5 - cx, yy[differs] + 0.5 - cy)
            if far.max() > reach_most + ROOM:
                S.die(f'Flashing {word}, tick {t}: a pixel differs {far.max():.1f} px from the knight\'s chest, beyond the reach as laid ({reach_most:.1f} px)')
            if i == 0 and far.max() < 0.75 * (reach_at + edge_l * per):
                S.die(f'Flashing {word}, tick {t}: the flash as drawn reaches {far.max():.1f} px, against {reach_at + edge_l * per:.1f} px as laid')
            total = int(apart.sum())
            if was is not None and not total < was:
                S.die(f'Flashing {word}, tick {t}: what differs does not fall from the tick before ({was} to {total})')
            was = total
            ys, xs = np.nonzero(differs)
            mx, my = float(xs.mean()) + 0.5 - cx, float(ys.mean()) + 0.5 - cy
            cells[word].append({'tick': t, 'tickOfTheFlash': i + 1, 'pxThatDiffer': int(differs.sum()), 'apartSummedOf255': total, 'apartMostOf255': int(apart.max()),
                                'farthestPxFromTheChest': round(float(far.max()), 2), 'middleOfWhatDiffersFromTheChestPx': [round(mx, 2), round(my, 2)],
                                'boxOfWhatDiffers': [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1], 'chestPx': [round(cx, 2), round(cy, 2)]})
        if not cells[word][-1]['apartSummedOf255'] < cells[word][0]['apartSummedOf255']:
            S.die(f'Flashing {word}: the flash does not leave')
    # THE WORDS, on the stills: on is the lighter over the pixels that differ under both; reduced and off the same paint
    lighter = []
    for i, t in enumerate(ticks):
        under = (np.abs(pics['on', True, t] - pics['on', False, t]).max(axis=2) > 0) & (np.abs(pics['reduced', True, t] - pics['reduced', False, t]).max(axis=2) > 0)
        # the words are set side by side ONLY where their controls are equal pixel for pixel: other paint than the flash's may answer the words too
        same = (pics['on', False, t] == pics['reduced', False, t]).all(axis=2)
        both = under & same
        if not both.any():
            S.die(f'tick {t}: no pixel of the flash stands where the controls of on and of reduced are equal: the words cannot be read here')
        lo, lr = float(pics['on', True, t][both].mean()), float(pics['reduced', True, t][both].mean())
        if not lo > lr:
            S.die(f'tick {t}: with Flashing on the flash is not the lighter ({lo:.2f} against {lr:.2f} of 255)')
        dr = pics['reduced', True, t] - pics['reduced', False, t]
        do = pics['off', True, t] - pics['off', False, t]
        if (dr != do).any():
            S.die(f'tick {t}: under reduced and under off the flash is not the same paint')
        lighter.append({'tick': t, 'pxUnderBoth': int(under.sum()), 'pxWhereTheControlsAreEqual': int(both.sum()), 'controlsApartPxInTheWholeStill': int((~same).sum()),
                        'onOf255': round(lo, 2), 'reducedOf255': round(lr, 2)})
    if a.check:
        # no leaf: the proofs above, and the words' reading, into a record of its own (a sheet already made is not made again)
        commit = heads['on', True]['commit']
        (HERE / 'proof' / 'block-words-check-wide.measures.json').write_text(json.dumps({
            'window': WINDOW, 'main': a.main, 'commit': commit, 'made': made_when(commit), 'starter': STARTER, 'pxPerL': per, 'theBeatHandedOnTick': BEAT,
            'what': 'the words of Flashing read over the pixels that differ under on and under reduced AND where the two controls are equal pixel for pixel',
            'onLighterThanReduced': lighter, 'reducedAndOffApartPx': 0, 'cells': cells, 'line': S.LINE, 'guard': GUARD}, indent=1) + '\n')
        print(json.dumps(lighter))
        return
    # the leaf
    kx, ky = first['knight'][0]['px'], first['knight'][0]['py']
    box = (max(kx - CUT[0], 0), max(ky - CUT[2], 0), min(kx + CUT[1], Wd), min(ky + CUT[3], H))
    for word in WORDS:
        for c in cells[word]:
            b = c['boxOfWhatDiffers']
            if b[0] < box[0] or b[1] < box[1] or b[2] > box[2] or b[3] > box[3]:
                S.die(f'Flashing {word}, tick {c["tick"]}: pixels differ outside the cut: {b} beside {box}')
    shown = (quiet, *ticks, gone)
    cw, ch, gap = box[2] - box[0], box[3] - box[1], 6
    W = len(shown) * cw + (len(shown) - 1) * gap + 32
    font, bold, small, title_font = S.label_font(15), S.label_font(15, True), S.label_font(13), S.label_font(22, True)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    on = cells['on']
    texts = [
        (title_font, S.INK, 'DUSK KNIGHT. THE UNBROKEN CHARGE\'S BLOCK: THE SHIELD\'S FLASH IN MOTION, tick by tick, a working look (the keeper\'s row O2951, the effects\' part)'),
        (font, S.INK, f'WHAT IT IS: the game\'s own line for the fusion (src/world/effects/unbroken.ts, unbrokenBlock, at {commit[:8]}, made {made_when(commit)}) on the item the scene lists for a block, '
                      f'in the dev page\'s own first ride of Borderland Keep level 1 (seed {seed}, the computer\'s window 1920x1080, the pack as it stands on main {a.main[:8]}; NOT a stored ride). '
                      f'THE BEAT IS A STAND-IN: no ride of the page carries the fusion and takes a hit couched, so the page hands the scene the rules\' beat `block` on tick {BEAT}; the knight carries the Lance, '
                      'the state of the rules is not written, and the spark of the hit turned (the scene lists it at a real block) is not on these stills. '
                      f'Every cell is the same cut of the window ({cw}x{ch} px about the knight), each pixel at its own size. Rows: Flashing on, reduced, off, and the same ride with no beat handed.'),
        (font, S.DIM_INK, 'MEASURED on the stills themselves, read from what is DRAWN: under each word the still with the beat and the still without are EQUAL pixel for pixel on the tick before the beat '
                          f'({quiet}) and on the first tick after the flash ({gone}), and NOT equal on each of its {life} ticks (the scene\'s spark life); the knight stands at the same pixels and the bodies are as many in all six rides. '
                          f'Every pixel that differs lies within the flash\'s reach as laid about the knight\'s chest ({reach_most:.0f} px thrown out at the most): the farthest stands at '
                          + ', '.join(f'{c["farthestPxFromTheChest"]:.0f}' for c in on) + f' px over the {life} ticks with Flashing on (as laid on the beat\'s tick: {reach_at + edge_l * per:.0f} px). '
                          'What differs, summed, falls from every tick to the next under each word (on: ' + ', '.join(f'{c["apartSummedOf255"] // 1000}' for c in on) + ' thousand of 255). '
                          'With Flashing on the flash is the LIGHTER on every tick, over the pixels that differ under both words (' + ', '.join(f'{l["onOf255"]:.0f} against {l["reducedOf255"]:.0f}' for l in lighter)
                          + ' of 255); under reduced and off it is the same paint (what differs from the control is equal in the two, 0 px apart).'),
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
    rows = [(f'FLASHING {w.upper()}, the beat on tick {BEAT}', w, True) for w in WORDS] + [('NO BEAT HANDED (the control), Flashing on', 'on', False)]
    im = Image.new('RGB', (W, head_h + len(rows) * (24 + ch) + 18 * 2 + 8 + 16), S.BG)
    d = ImageDraw.Draw(im)
    y = 14
    for fnt, ink, t in lines:
        if t:
            d.text((16, y), t, font=fnt, fill=ink)
            y += fnt.size + 7
        else:
            y += 6
    for label, word, beat in rows:
        d.text((16, y + 3), label, font=bold, fill=S.INK)
        y += 24
        for i, t in enumerate(shown):
            cut = Image.fromarray(pics[word, beat, t][box[1]:box[3], box[0]:box[2]].astype(np.uint8))
            im.paste(cut, (16 + i * (cw + gap), y))
        y += ch
    for i, t in enumerate(shown):
        cap = 'before the beat: equal' if t == quiet else 'after the flash: equal' if t == gone else f'the flash\'s {("first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth")[t - BEAT]}'
        d.text((16 + i * (cw + gap), y + 4), f'tick {t}', font=small, fill=S.DIM_INK)
        d.text((16 + i * (cw + gap), y + 22), cap, font=small, fill=S.DIM_INK)
    if a.look:
        S.OUT = ROOT / 'out/work/charge-block/leaves'
        S.OUT.mkdir(parents=True, exist_ok=True)
    stem = f'Dusk Knight - O2951 Unbroken Charge block flash in motion tick by tick under Flashing on reduced off, the beat a stand-in, level 1 from tick {quiet}, the computer, {commit[:8]} - main {a.main[:8]}'
    name, size = S.save(im, stem)
    if not a.look:
        (S.OUT / 'block-strip-wide.measures.json').write_text(json.dumps({
            'window': WINDOW, 'main': a.main, 'commit': commit, 'made': made_when(commit), 'starter': STARTER, 'seed': seed, 'pxPerL': per,
            'theBeat': {'handedOnTick': BEAT, 'by': 'the dev page (src/world/effects/dev/dev.ts, blockOn): a stand-in; the item is the scene\'s own and its painter the game\'s own line'},
            'flashLifeTicks': life, 'equalBeforeAtTick': quiet, 'equalAfterAtTick': gone, 'cut': box,
            'reachAsLaidPx': {'onTheBeatsTick': round(reach_at + edge_l * per, 2), 'thrownOutAtTheMost': round(reach_most, 2), 'room': ROOM},
            'cells': cells, 'onLighterThanReduced': lighter, 'reducedAndOffApartPx': 0, 'leaf': {'file': name, 'bytes': size}, 'faults': a.faults,
            'line': S.LINE, 'guard': GUARD}, indent=1) + '\n')
    print(json.dumps({'far': [c['farthestPxFromTheChest'] for c in on], 'asLaid': round(reach_at + edge_l * per, 1), 'most': round(reach_most, 1), 'sum': [c['apartSummedOf255'] for c in on],
                      'middle': on[0]['middleOfWhatDiffersFromTheChestPx'], 'lighter': lighter[0]}))


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest='hand', required=True)
    s = sub.add_parser('stills')
    s.add_argument('folder')
    s.add_argument('--as', dest='commit', required=True)
    s.add_argument('--flashing', default='on', choices=WORDS)
    s.add_argument('--none', action='store_true', help='no beat handed: the control')
    t = sub.add_parser('sheet')
    t.add_argument('--at', required=True, help='the stem of the six folders under out/work')
    t.add_argument('--main', required=True)
    t.add_argument('--faults', default='NOT YET LOOKED AT: a first leaf into scratch.')
    t.add_argument('--check', action='store_true', help='the proofs alone and the record block-words-check-wide.measures.json: no leaf')
    t.add_argument('--look', action='store_true', help='a first leaf into out/work/charge-block/leaves, no record: to be looked at before the faults are written')
    a = ap.parse_args()
    (make_stills if a.hand == 'stills' else sheet)(a)


if __name__ == '__main__':
    main()
