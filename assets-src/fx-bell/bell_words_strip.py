#!/usr/bin/env python3
"""THE THUNDER BELL'S BOLT UNDER THE PLAYER'S THREE WORDS OF FLASHING, ONE PEAL IN MOTION (Dec 12, 2026; the lead's fx92:
"no look that moves is listed for a round on stills alone; a strip of every step in motion").

What is drawn: src/world/effects/open.ts, the Bell's painter as it stands after 89ca2552 (the bolt leaves in even
steps, one a tick, weighed after the paint's hold at 1; its light laid only with Flashing on, the paint stays under
reduced and off). The peal is the one of bell_reads_sheet.py: the dev page's own first ride of level 1 with the Bell
as the starter. THE CONTROL is the same ride with the Bell's shapes painted by nothing (still.mjs --muteshapes): a
hand of the dev page on the PAINT alone; the ride, the hits and the scene's list are the same.

TWO HANDS, run from the repository's root:
  python3 assets-src/fx-bell/bell_words_strip.py stills <on|reduced|off> --as <commit> [--mute] [--window <name>]
      the tick before the peal, its ticks and the tick after, into out/work/bell-words/<word>[-mute] (another window
      than the computer's: out/work/bell-words-<window>/..., its cut the computer's by the px a L of the two). Refuses a tree
      whose src/ is not that of the commit named, and a disk under the lead's line. Removes the job's own copy of the
      pack and of the page (<folder>/assets, <folder>/.vite: named to the prober before the job). Writes HEAD.json.
  python3 assets-src/fx-bell/bell_words_strip.py sheet --main <sha> [--window <name>] [--look] [--faults ...]
      reads the six folders; the leaf and its record under assets-src/fx-bell/proof/.

PROVED before the leaf is written (the script stops where one fails):
  1. the six folders are of ONE commit; every still is the file its facts name; at every tick the knight and the
     Bell's strikes stand at the same pixels and the bodies are as many in all six (one ride);
  2. under each word the still with the Bell painted and the still with it muted are EQUAL pixel for pixel on the tick
     before the peal, on the peal's last tick (nothing of the Bell is laid) and on the tick after; and NOT equal on
     every other tick of the peal;
  3. MEASURED ON THE STILLS: every pixel that differs lies in the box of a bolt over one of the strikes' places as the
     game lays it, or within the reach of the strike's own piece on the ground (the pack's frame, laid turned, at the
     larger of the painter's two shares); on the peal's first tick the highest pixel that differs stands over the
     upper strike's place by the bolt's height as laid;
  4. the bolt LEAVES: in the rows over the reach of the upper strike's piece (the bolts alone) what differs, summed,
     falls from the peal's third tick to its fourth and from its fourth to its fifth, under each word; the shares of
     the whole are said as measured;
  5. THE WORDS, read only on the pixels where the CONTROLS of the two words are equal pixel for pixel (the hit's sparks
     and a body's flash answer the words too): with Flashing on the Bell is the LIGHTER (the mean of the three
     channels over the Bell's pixels is higher with on, on every tick); under reduced and off the Bell is the same
     paint to within one step of 255 (the pixels one step apart are counted on the leaf).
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
sys.path.insert(0, str(HERE))
import bell_reads_sheet as B  # noqa: E402  (the peal, the cut, the bolt's box as laid, the git under the flag)

S = B.S
S.OUT = HERE / 'proof'
WORDS = ('on', 'reduced', 'off')
SCRATCH = 'bell-words'
# The tick of the peal, counted from 0, on which the bolt begins to leave (open.ts, bellStands: whole on the three before it;
# the script proves the fall from it on, on the stills).
LEAVES_FROM = 3
ORD = ('first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth')


def strike_reach_px(per, size_l):
    """The farthest the strike's piece on the ground can reach from the strike's place as the game lays it, in px: half the
    diagonal of the pack's own frame (it is laid turned), by the strike's size over the part's setting, at the larger of the
    painter's two shares (src/world/effects/open.ts, BELL.from and BELL.to: read from the file, not typed here)."""
    frame = json.load(open(ROOT / 'public/assets/common/pack.json'))['frames'][f'{B.PART}/strike']
    part = json.load(open(HERE / 'part.json'))
    src = (ROOT / 'src/world/effects/open.ts').read_text()
    body = src[src.index('export const BELL = {'):]
    body = body[:body.index('} as const')]
    share = max(float(re.search(rf'\b{name}:\s*([0-9.]+)', body).group(1)) for name in ('from', 'to'))
    return math.hypot(frame['wL'], frame['hL']) / 2 * size_l / S.setting(part['size']['setting']) * share * per


def windows():
    """The four windows by name, with their own sizes (config/showcase.json: read, not typed)."""
    return {k: v for k, v in json.load(open(ROOT / 'config/showcase.json'))['windows'].items() if isinstance(v, dict)}


def scratch():
    """The scratch folder of the window in hand under out/work: the computer's keeps the first name."""
    return SCRATCH if B.WINDOW == 'wide' else f'{SCRATCH}-{B.WINDOW}'


def cut_px(per):
    """The cut about the two strikes in px of a still that holds `per` px a L: the computer's cut (bell_reads_sheet.CUT), by the
    px a L of this window over the computer's, which is read from the computer's own record (proof/, pxPerL) and not typed."""
    if B.WINDOW == 'wide':
        return B.CUT
    wide = json.load(open(HERE / 'proof' / 'bell-words-strip-wide.measures.json'))['pxPerL']
    return tuple(round(c * per / wide) for c in B.CUT)


def folder(word, painted):
    return Path('out/work') / scratch() / (word + ('' if painted else '-mute'))


def make_stills(a):
    B.WINDOW = a.window
    if a.first is not None:
        # each window plays its OWN run (the field of view is a rule): the peal's first tick is found for the window by
        # `still.mjs --starter thunder_bell --shapes 600,1200 --windows <name>` and handed here; the sheet proves it on the facts
        B.FIRST = a.first
    out = folder(a.word, not a.mute)
    commit = B.git('rev-parse', a.commit).stdout.strip()
    if len(commit) != 40:
        S.die(f'{a.commit}: no commit')
    if B.git('diff', '--quiet', commit, '--', 'src').returncode != 0:
        S.die(f'the tree\'s src/ is not that of {commit[:8]}')
    free = shutil.disk_usage(ROOT).free // (1024 * 1024)
    if free < B.FREE_MB:
        S.die(f'{free} MB free: under {B.FREE_MB}, no still job')
    cmd = ['node', 'src/world/effects/dev/still.mjs', '--starter', B.LOOK, '--tick', str(B.FIRST - 1), '--more', ','.join(str(B.FIRST + t) for t in range(B.MADE)), '--windows', B.WINDOW,
           '--packed', 'public/assets', '--out', str(out)]
    if a.word != 'on':
        cmd += ['--flashing', a.word]
    if a.mute:
        cmd += ['--muteshapes', B.LOOK]
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, env=dict(os.environ, GIT_NO_LAZY_FETCH='1'))
    # the job's own copy of the pack and of the page: the two paths named to the prober before the job
    shutil.rmtree(ROOT / out / 'assets', ignore_errors=True)
    shutil.rmtree(ROOT / out / '.vite', ignore_errors=True)
    if r.returncode != 0:
        S.die(f'still.mjs: exit {r.returncode}: {r.stderr[-400:]}')
    (ROOT / out / 'HEAD.json').write_text(json.dumps({'commit': commit, 'srcOfTheTreeIsTheCommits': True, 'made': B.made_when(commit), 'window': B.WINDOW, 'starter': B.LOOK,
                                                      'flashing': a.word, 'theBellPainted': not a.mute, 'pealFromTick': B.FIRST}, indent=1) + '\n')
    print(f'{out}: the stills of {commit[:8]}, Flashing {a.word}, the Bell {"muted" if a.mute else "painted"}; {shutil.disk_usage(ROOT).free // (1024 * 1024)} MB free')


def sheet(a):
    B.WINDOW = a.window
    win = windows()[a.window]
    firsts = {json.load(open(ROOT / folder(w, p) / 'HEAD.json')).get('pealFromTick', B.FIRST) for w in WORDS for p in (True, False)}
    if len(firsts) != 1:
        S.die(f'the six folders are not of one peal: {sorted(firsts)}')
    B.FIRST = firsts.pop()
    QUIET, TICKS, GONE = B.FIRST - 1, tuple(B.FIRST + t for t in range(B.MADE - 1)), B.FIRST + B.MADE - 1
    heads, F, pics, strikes = {}, {}, {}, {}
    for word in WORDS:
        for painted in (True, False):
            at = ROOT / folder(word, painted)
            h = json.load(open(at / 'HEAD.json'))
            if not h.get('srcOfTheTreeIsTheCommits') or h.get('starter') != B.LOOK or h.get('flashing') != word or h.get('theBellPainted') != painted:
                S.die(f'{at}: not made of a commit\'s src/ with the Bell as the starter, Flashing {word}, the Bell {"painted" if painted else "muted"}')
            heads[word, painted] = h
            facts = json.load(open(at / f'FACTS-t{QUIET}.json'))
            F[word, painted] = {s['tick']: s for s in facts['stills'] if s['mode'] == 'painted'}
            seed = facts['seed']
    commits = {h['commit'] for h in heads.values()}
    if len(commits) != 1:
        S.die(f'the six folders are not of one commit: {sorted(commits)}')
    commit = commits.pop()
    ref = F['on', False]
    per = ref[B.FIRST]['pxPerL']
    for key, f in F.items():
        for t in (QUIET, *TICKS, GONE):
            s = f.get(t)
            if s is None:
                S.die(f'{key}: no still of tick {t}')
            path = ROOT / s['file']
            if hashlib.sha256(path.read_bytes()).hexdigest() != s['sha256']:
                S.die(f'{path} is not the file its facts name')
            mine, theirs = ([x for x in g['shapes'] if x['look'] == B.LOOK] for g in (s, ref[t]))
            if s['window'] != B.WINDOW or s['pxPerL'] != per or json.dumps(s['knight'], sort_keys=True) != json.dumps(ref[t]['knight'], sort_keys=True) or s['bodies'] != ref[t]['bodies'] \
                    or json.dumps(mine, sort_keys=True) != json.dumps(theirs, sort_keys=True):
                S.die(f'{key}, tick {t}: the knight, the bodies or the Bell\'s strikes do not stand as in the control: not one ride')
            pics[key[0], key[1], t] = np.asarray(Image.open(path).convert('RGB')).astype(np.int16)
    for t in (QUIET, *TICKS, GONE):
        mine = [x for x in ref[t]['shapes'] if x['look'] == B.LOOK]
        live = [x for x in mine if 'endAt' not in x]
        if (t == QUIET and mine) or (t in TICKS and (len(live) < 1 or len(live) != len(mine))) or (t == GONE and (live or not mine)):
            S.die(f'tick {t}: the Bell\'s strikes are not listed as the peal says')
        strikes[t] = sorted(([x['px'], x['py'], x['sizeL']] for x in mine), key=lambda p: p[1])
    sizes = {s[2] for t in TICKS for s in strikes[t]}
    if len(sizes) != 1:
        S.die(f'the strikes are not of one size: {sizes}')
    size_l = sizes.pop()
    bw, b_up, b_down = B.bolt_box_px(per, size_l)
    reach = strike_reach_px(per, size_l)
    H, Wd = pics['on', True, B.FIRST].shape[:2]
    yy, xx = np.mgrid[0:H, 0:Wd]
    mx = round(sum(p[0] for p in strikes[B.FIRST]) / len(strikes[B.FIRST]))
    top, low = round(strikes[B.FIRST][0][1]), round(strikes[B.FIRST][-1][1])
    if (Wd, H) != (win['width'], win['height']):
        S.die(f'the stills are {Wd}x{H}, not the window\'s {win["width"]}x{win["height"]}')
    cut = cut_px(per)
    if a.window == 'wide':
        box, about = (max(mx - cut[0], 0), max(top - cut[2], 0), min(mx + cut[1], Wd), min(low + cut[3], H)), None
    else:
        # another window, another run: the peal's strikes may stand far apart there. The cells show the cut about ONE strike
        # (the upper one whose cut lies whole in the window, else the upper one), each pixel at its own size; every proof
        # below reads the WHOLE still and so both strikes.
        fits = [p for p in strikes[B.FIRST] if p[0] - cut[0] >= 0 and p[1] - cut[2] >= 0 and p[0] + cut[1] <= Wd and p[1] + cut[3] <= H]
        about = (fits or strikes[B.FIRST])[0]
        ax, ay = round(about[0]), round(about[1])
        box = (max(ax - cut[0], 0), max(ay - cut[2], 0), min(ax + cut[1], Wd), min(ay + cut[3], H))
    cells, differ_on = {w: [] for w in WORDS}, None
    for word in WORDS:
        for t in (QUIET, TICKS[-1], GONE):
            if (pics[word, True, t] != pics[word, False, t]).any():
                S.die(f'Flashing {word}, tick {t}: the Bell painted and the Bell muted are not equal pixel for pixel')
        sums = []
        for i, t in enumerate(TICKS[:-1]):
            apart = np.abs(pics[word, True, t] - pics[word, False, t]).max(axis=2)
            differs = apart > 0
            if not differs.any():
                S.die(f'Flashing {word}, tick {t}: the Bell painted and the Bell muted are equal pixel for pixel')
            inside = np.zeros_like(differs)
            for sx, sy, sl in strikes[t]:
                inside[max(int(np.floor(sy - b_up - B.ROOM)), 0):int(np.ceil(sy + b_down + B.ROOM)) + 1, max(int(np.floor(sx - bw - B.ROOM)), 0):int(np.ceil(sx + bw + B.ROOM)) + 1] = True
                inside |= np.hypot(xx + 0.5 - sx, yy + 0.5 - sy) <= reach + B.ROOM
            out = int((differs & ~inside).sum())
            if out:
                S.die(f'Flashing {word}, tick {t}: {out} px differ outside the bolt\'s box and the reach of the strike\'s piece')
            ys, xs = np.nonzero(differs)
            dbox = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
            if about is None and (dbox[0] < box[0] or dbox[1] < box[1] or dbox[2] > box[2] or dbox[3] > box[3]):
                S.die(f'Flashing {word}, tick {t}: pixels differ outside the cut: {dbox} beside {box}')
            cell = {'tick': t, 'tickOfThePeal': i + 1, 'pxThatDiffer': int(differs.sum()), 'apartSummedOf255': int(apart.sum()), 'apartMostOf255': int(apart.max()), 'boxOfWhatDiffers': dbox}
            if i == 0:
                up = strikes[t][0][1] - dbox[1]
                cell['bolt'] = {'highestPxOverTheUpperStrikesPlace': round(up, 2), 'heightAsLaidPx': round(b_up, 2)}
                if not (0.75 * b_up <= up <= b_up + B.ROOM):
                    S.die(f'Flashing {word}, tick {t}: the bolt as drawn stands {up:.1f} px over the strike\'s place, against {b_up:.1f} px as laid')
            # THE BOLTS ALONE: the rows over the reach of the upper strike's piece (the strike on the ground grows as the bolt stands)
            cell['boltsOverTheStrikesSummedOf255'] = int(apart[:max(int(strikes[t][0][1] - reach - B.ROOM), 0)].sum())
            sums.append(cell['boltsOverTheStrikesSummedOf255'])
            cells[word].append(cell)
        whole = sum(sums[:LEAVES_FROM]) / LEAVES_FROM
        for i in range(LEAVES_FROM, len(sums)):
            if not sums[i] < sums[i - 1]:
                S.die(f'Flashing {word}: the bolts do not fall from the peal\'s {ORD[i - 1]} tick to its {ORD[i]} ({sums[i - 1]} to {sums[i]})')
            cells[word][i]['boltsShareOfTheirWhole'] = round(sums[i] / whole, 3)
    # THE WORDS. Other paint than the Bell's answers the words too (the hit's sparks, a body's flash), so the two are set side by
    # side only on the pixels where the CONTROLS of the two words are equal pixel for pixel: there what differs is the Bell's.
    lighter, same = [], []
    for t in TICKS[:-1]:
        bell = (np.abs(pics['on', True, t] - pics['on', False, t]).max(axis=2) > 0) & (np.abs(pics['reduced', True, t] - pics['reduced', False, t]).max(axis=2) > 0)
        both = bell & ~(pics['on', False, t] != pics['reduced', False, t]).any(axis=2)
        if not both.any():
            S.die(f'tick {t}: no pixel of the Bell lies where the controls of on and reduced are equal')
        lo, lr = float(pics['on', True, t][both].mean()), float(pics['reduced', True, t][both].mean())
        if not lo > lr:
            S.die(f'tick {t}: with Flashing on the Bell is not the lighter ({lo:.2f} against {lr:.2f} of 255)')
        lighter.append({'tick': t, 'pxOfTheBellUnderBoth': int(bell.sum()), 'pxWhereTheControlsAreEqual': int(both.sum()), 'onOf255': round(lo, 2), 'reducedOf255': round(lr, 2)})
        bell = (np.abs(pics['reduced', True, t] - pics['reduced', False, t]).max(axis=2) > 0) | (np.abs(pics['off', True, t] - pics['off', False, t]).max(axis=2) > 0)
        even = bell & ~(pics['reduced', False, t] != pics['off', False, t]).any(axis=2)
        gap = np.abs(pics['reduced', True, t] - pics['off', True, t]).max(axis=2)[even]
        if not even.any() or gap.max() > 1:
            S.die(f'tick {t}: under reduced and under off the Bell is not the same paint ({int(gap.max())} of 255 apart where the controls are equal)')
        same.append({'tick': t, 'pxOfTheBell': int(bell.sum()), 'pxWhereTheControlsAreEqual': int(even.sum()), 'pxOneOf255ApartThere': int((gap == 1).sum()), 'mostApartOf255': int(gap.max())})
    # the computer's leaf shows every tick made; another window's shows the tick before and the five the Bell is laid on
    # (the two equal ticks after are proved above and not drawn: the leaf stays under the mail's size)
    shown = (QUIET, *TICKS, GONE) if about is None else (QUIET, *TICKS[:-1])
    cw, ch, gap = box[2] - box[0], box[3] - box[1], 6
    W = len(shown) * cw + (len(shown) - 1) * gap + 32
    font, bold, small, title_font = S.label_font(15), S.label_font(15, True), S.label_font(13), S.label_font(22, True)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    on = cells['on']
    bolt = on[0]['bolt']
    texts = [
        (title_font, S.INK, 'DUSK KNIGHT. THE THUNDER BELL\'S BOLT UNDER THE PLAYER\'S THREE WORDS OF FLASHING: ONE PEAL IN MOTION, tick by tick, a working look'),
        (font, S.INK, f'WHAT IT IS: the game as it is at {commit[:8]} (made {B.made_when(commit)}; src/world/effects/open.ts after the cure 89ca2552: the bolt leaves in even steps, weighed after the paint\'s hold; '
                      f'its light laid only with Flashing on) in the dev page\'s own first ride of Borderland Keep level 1 with the Thunder Bell as the starter (seed {seed}, the window "{win["name"]}" {Wd}x{H} at {per:.2f} px a L, '
                      f'the pack as it stands on main {a.main[:8]}; NOT a stored ride): one peal of two bolts, from the tick before it ({QUIET}) to the tick after ({GONE}). '
                      f'Every cell is the same cut of the window ({cw}x{ch} px about ' + ('the two strikes' if about is None else
                          f'the strike at {round(about[0])}, {round(about[1])} px; the peal\'s other strike stands at ' + ' and '.join(f'{round(p[0])}, {round(p[1])} px' for p in strikes[B.FIRST] if p is not about)
                          + ', is read by every measure below and ' + ('stands within the cut too' if all(box[0] <= p[0] < box[2] and box[1] <= p[1] < box[3] for p in strikes[B.FIRST]) else 'is not shown'))
                          + '), each pixel at its own size. Rows: Flashing on, reduced, off, and the same ride with the Bell\'s shapes painted by nothing '
                      '(the control: a hand of the dev page on the paint alone).'),
        (font, S.DIM_INK, 'MEASURED on the stills themselves, read from what is DRAWN: under each word the still with the Bell painted and the still with it muted are EQUAL pixel for pixel on the tick before the peal, '
                          f'on its last tick ({TICKS[-1]}: nothing of the Bell is laid) and on the tick after, and NOT equal on each of its first {len(TICKS) - 1} ticks; the knight and both strikes stand at the same pixels and the bodies are as many in all six rides. '
                          'Every pixel that differs lies in the box of a bolt over a strike\'s place as the game lays it or within the reach of the strike\'s own piece on the ground. '
                          f'On the peal\'s first tick with Flashing on the highest pixel that differs stands {bolt["highestPxOverTheUpperStrikesPlace"]:.0f} px over the upper strike\'s place (the bolt as laid: {bolt["heightAsLaidPx"]:.0f} px; {abs(bolt["highestPxOverTheUpperStrikesPlace"] - bolt["heightAsLaidPx"]):.1f} px between them, 0 wanted). '
                          'THE BOLTS ALONE (the rows over the reach of the upper strike\'s piece; the strike on the ground grows while the bolt stands): what differs, summed, is '
                          + ', '.join(f'{c["boltsOverTheStrikesSummedOf255"] // 1000}' for c in on) + ' thousand of 255 with Flashing on and '
                          + ', '.join(f'{c["boltsOverTheStrikesSummedOf255"] // 1000}' for c in cells['reduced']) + ' under reduced: it falls from the third tick to the fourth and from the fourth to the fifth under each word, to '
                          + ' and '.join(f'{c["boltsShareOfTheirWhole"]:.2f}' for c in on[LEAVES_FROM:]) + ' of the whole with on and ' + ' and '.join(f'{c["boltsShareOfTheirWhole"]:.2f}' for c in cells['reduced'][LEAVES_FROM:])
                          + ' under reduced (as the painter lays it: two thirds and one third), then nothing. '
                          'THE WORDS, read only where the two words\' controls are equal pixel for pixel (the hit\'s sparks and a body\'s flash answer the words too): with Flashing on the Bell is the LIGHTER on every tick ('
                          + ', '.join(f'{l["onOf255"]:.0f} against {l["reducedOf255"]:.0f}' for l in lighter) + ' of 255 over ' + ', '.join(str(l['pxWhereTheControlsAreEqual']) for l in lighter)
                          + ' px); under reduced and off it is the same paint to within one step of 255 (over ' + ', '.join(str(x['pxWhereTheControlsAreEqual']) for x in same) + ' px of the Bell, '
                          + ', '.join(str(x['pxOneOf255ApartThere']) for x in same) + ' stand one step apart and none more; my reading, not measured: a faint other paint under the Bell that the control rounds away).'),
        (font, (236, 196, 110), 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults),
        (font, (236, 196, 110), S.LINE),
        (font, (236, 196, 110), B.GUARD),
    ]
    lines = []
    for fnt, ink, text in texts:
        for l in S.wrap(probe, text, fnt, W - 32):
            lines.append((fnt, ink, l))
        lines.append((font, S.INK, ''))
    head_h = sum((f.size + 7) if t else 6 for f, _, t in lines) + 16
    rows = [(f'FLASHING {w.upper()}', w, True) for w in WORDS] + [('THE BELL\'S SHAPES PAINTED BY NOTHING (the control), Flashing on', 'on', False)]
    im = Image.new('RGB', (W, head_h + len(rows) * (24 + ch) + 18 * 2 + 8 + 16), S.BG)
    d = ImageDraw.Draw(im)
    y = 14
    for fnt, ink, t in lines:
        if t:
            d.text((16, y), t, font=fnt, fill=ink)
            y += fnt.size + 7
        else:
            y += 6
    for label, word, painted in rows:
        d.text((16, y + 3), label, font=bold, fill=S.INK)
        y += 24
        for i, t in enumerate(shown):
            im.paste(Image.fromarray(pics[word, painted, t][box[1]:box[3], box[0]:box[2]].astype(np.uint8)), (16 + i * (cw + gap), y))
        y += ch
    for i, t in enumerate(shown):
        cap = 'before the peal: equal' if t == QUIET else 'after the peal: equal' if t == GONE else f'the peal\'s {ORD[t - B.FIRST]}' + (': equal, nothing laid' if t == TICKS[-1] else '')
        d.text((16 + i * (cw + gap), y + 4), f'tick {t}', font=small, fill=S.DIM_INK)
        d.text((16 + i * (cw + gap), y + 22), cap, font=small, fill=S.DIM_INK)
    if a.look:
        S.OUT = ROOT / 'out/work' / scratch() / 'leaves'
        S.OUT.mkdir(parents=True, exist_ok=True)
    stem = f'Dusk Knight - The Thunder Bell bolt in motion tick by tick under Flashing on reduced off, one peal, level 1 from tick {QUIET}, {"the computer" if a.window == "wide" else "the " + win["name"]}, {commit[:8]} - main {a.main[:8]}'
    name, size = S.save(im, stem)
    if not a.look:
        (S.OUT / f'bell-words-strip-{a.window}.measures.json').write_text(json.dumps({
            'window': B.WINDOW, 'windowPx': [Wd, H], 'main': a.main, 'commit': commit, 'made': B.made_when(commit), 'starter': B.LOOK, 'seed': seed, 'pxPerL': per, 'pealFromTick': B.FIRST,
            'theControl': 'the same ride with the Bell\'s shapes painted by nothing (src/world/effects/dev/still.mjs --muteshapes): a hand of the dev page on the paint alone',
            'equalAtTicks': [QUIET, TICKS[-1], GONE], 'cut': box, 'strikesOnThePealsFirstTickPx': strikes[B.FIRST], 'theCutIsAbout': 'the two strikes' if about is None else about, 'boltBoxAsLaidPx': {'toEachSide': round(bw, 2), 'up': round(b_up, 2), 'down': round(b_down, 2), 'room': B.ROOM},
            'strikesPieceReachAsLaidAtTheMostPx': round(reach, 2), 'cells': cells, 'onLighterThanReduced': lighter, 'reducedAndOffTheSamePaint': same, 'leaf': {'file': name, 'bytes': size}, 'faults': a.faults,
            'line': S.LINE, 'guard': B.GUARD}, indent=1) + '\n')
    print(json.dumps({'boltsOn': [c['boltsOverTheStrikesSummedOf255'] for c in on], 'boltsReduced': [c['boltsOverTheStrikesSummedOf255'] for c in cells['reduced']], 'shares': [[c.get('boltsShareOfTheirWhole') for c in cells[w]] for w in WORDS], 'bolt': bolt, 'lighter': lighter}))


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest='hand', required=True)
    s = sub.add_parser('stills')
    s.add_argument('word', choices=WORDS)
    s.add_argument('--as', dest='commit', required=True)
    s.add_argument('--mute', action='store_true', help='the Bell\'s shapes painted by nothing: the control')
    s.add_argument('--first', type=int, help='the first tick of the peal in this window\'s own run (the computer\'s by default)')
    t = sub.add_parser('sheet')
    t.add_argument('--main', required=True)
    t.add_argument('--faults', default='NOT YET LOOKED AT: a first leaf into scratch.')
    for hand in (s, t):
        hand.add_argument('--window', default='wide', choices=sorted(windows()), help='one of the four windows of config/showcase.json (the computer\'s by default)')
    t.add_argument('--look', action='store_true', help='a first leaf into out/work/bell-words/leaves, no record: to be looked at before the faults are written')
    a = ap.parse_args()
    (make_stills if a.hand == 'stills' else sheet)(a)


if __name__ == '__main__':
    main()
