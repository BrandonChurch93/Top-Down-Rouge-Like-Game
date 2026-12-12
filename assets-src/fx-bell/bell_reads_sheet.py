#!/usr/bin/env python3
"""THE THUNDER BELL'S BOLT, IN THE GAME, BEFORE AND AFTER (Dec 10, 2026; the keeper's row O2743).

The fault: "the Thunder Bell's strike reads as a hit spark, not a bolt from above". The painter took the bolt
away a little past the half of the span it can hit; the later half showed the strike on the ground alone. The
cure: src/world/effects/open.ts, BELL.boltUntil and BELL.boltGone (tests/world/effects/bell-reads.test.ts, red
first); src/world/effects/falcons.ts keeps the old two shares as the Storm Eagles' own.

TWO HANDS, run from the repository's root:
  python3 assets-src/fx-bell/bell_reads_sheet.py stills <folder under out/work> --as <commit>
      the ticks of one peal in the dev page's own first ride with the Bell as the starter
      (src/world/effects/dev/still.mjs --starter thunder_bell, the computer's window, the pack as it stands in
      public/assets). Refuses a tree whose src/ is not that of the commit named (git diff --quiet <commit> --
      src), and a disk under the lead's line. Writes <folder>/HEAD.json.
  python3 assets-src/fx-bell/bell_reads_sheet.py sheet --before <folder> --after <folder> --main <sha> [--look]
      the leaf and its record under assets-src/fx-bell/proof/.

PROVED before the leaf is written (the script stops where one fails):
  1. the two folders are of two commits, and between the two no file under src/ differs but the two painters
     (src/world/effects/open.ts, src/world/effects/falcons.ts);
  2. every still is the file its facts name; at every tick the knight and the Bell's strikes stand at the same
     pixels in the two and the bodies are as many (one ride); the facts list the strikes live on the ticks shown
     and on no tick before them, and let go on the tick after;
  3. the stills of the tick before the peal and of the tick after its last are equal pixel for pixel in the two;
     so are those of the ticks on which the bolt stands whole in both (EQUAL below) and of the peal's last tick;
     on the ticks named in DIFFER the two are NOT equal pixel for pixel, and every pixel that differs lies inside
     the cut shown;
  4. MEASURED ON THE STILLS THEMSELVES, on the ticks where the BEFORE lays no bolt at all (BOLT_ALONE: what
     differs there is the AFTER's bolt as it is drawn): every pixel that differs lies in the box of a bolt over
     one of the strikes' places (the pack's own frame of the bolt, public/assets/common/pack.json, laid by the
     strike's size over the part's setting, part.json, at the still's px a L); the highest pixel that differs over the upper strike's place
     against the bolt's height as laid; the lowest against the lower strike's place (0 wanted).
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
# The sheet's own frame, nothing of the game. The peal shown: the first tick the dev page's own first ride with the
# Bell as the starter lists two strikes live in the computer's window with foes under them (read by
# `still.mjs --starter thunder_bell --shapes 600,1800`: a peal begins every 84 ticks from tick 75) and the
# ticks from it that are made; the last is the tick the facts list the strikes let go.
LOOK = 'thunder_bell'
PART = 'fx-bell'
FIRST, MADE = 327, 7
# On which of the peal's ticks, counted from its first, the two are equal (the bolt whole in both, or nothing of the
# Bell laid in either), on which they differ, and on which of those the BEFORE lays no bolt at all. The script
# proves each on the stills; none is taken on trust.
EQUAL, DIFFER, BOLT_ALONE = (0, 1, 5), (2, 3, 4), (3, 4)
# The cut about the strikes, in px of the window: to each side of the strikes' middle, over the upper strike's place,
# under the lower one's. The room a bolt's box is given beyond the piece's own, in px (the picture is drawn
# smoothed). The least free disk for a still job, in MB (the lead's line).
CUT = (170, 170, 250, 110)
ROOM = 3
FREE_MB = 1200
PAINTERS = ['src/world/effects/falcons.ts', 'src/world/effects/open.ts']
WINDOW = 'wide'
# A SECOND ROW ON THE SAME PEAL (Dec 12, 2026; the keeper's row O2879: "the Thunder Bell's bolt that goes from a part of its
# weight to nothing in one tick"): `sheet --row O2879`. The cure: open.ts, bellStands (the bolt leaves in even steps, one a
# tick; tests/world/effects/bell-reads.test.ts, red first), index.ts hands the span's ticks. The bolt stands whole in both on
# the peal's first three ticks and nothing of the Bell is laid on its last; on its fourth and fifth the two differ, and the
# BEFORE lays a bolt on both, so no tick shows the AFTER's bolt alone. PROVED besides, on the stills: on each tick that
# differs the AFTER's bolt is the WEAKER (the lightest tenth of the pixels that differ, the bolt's white core, is less light in it).
ROWS = {
    'O2743': None,   # the script as it was: the globals above
    'O2879': {
        'equal': (0, 1, 2, 5), 'differ': (3, 4), 'alone': (),
        'painters': ['src/world/effects/index.ts', 'src/world/effects/open.ts'],
        'title': 'DUSK KNIGHT. THE THUNDER BELL\'S BOLT AS IT LEAVES, IN THE GAME: BEFORE AND AFTER, a working look (the keeper\'s row O2879)',
        'differs': 'of src/ two files alone differ between the two (open.ts: the bolt leaves in even steps, one a tick; index.ts hands the painter the ticks of the span by name).',
        'stem': 'The Thunder Bell bolt as it leaves, in the game, before and after, one peal tick by tick',
        'record': 'bell-leaves-game-wide.measures.json',
    },
}


def git(*a):
    return subprocess.run(['git', '-C', str(ROOT), *a], capture_output=True, text=True, env=dict(os.environ, GIT_NO_LAZY_FETCH='1', TZ='America/Boise'))


def made_when(commit):
    """The commit's own time, in Mountain Time."""
    return git('show', '-s', '--format=%cd', '--date=format-local:%b %-d, %Y, %-I:%M %p MT', commit).stdout.strip()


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
    r = subprocess.run(['node', 'src/world/effects/dev/still.mjs', '--starter', LOOK, '--tick', str(FIRST - 1), '--more', ','.join(str(FIRST + t) for t in range(MADE)), '--windows', WINDOW,
                        '--packed', 'public/assets', '--out', str(out)], cwd=ROOT, capture_output=True, text=True)
    shutil.rmtree(ROOT / out / 'assets', ignore_errors=True)
    shutil.rmtree(ROOT / out / '.vite', ignore_errors=True)
    if r.returncode != 0:
        S.die(f'still.mjs: exit {r.returncode}: {r.stderr[-400:]}')
    (ROOT / out / 'HEAD.json').write_text(json.dumps({'commit': commit, 'srcOfTheTreeIsTheCommits': True, 'made': made_when(commit), 'window': WINDOW, 'starter': LOOK}, indent=1) + '\n')
    print(f'{out}: the stills of {commit[:8]}')


def bolt_box_px(per, size_l):
    """The bolt's box about its foot as the game lays it, in px of a still that holds `per` px a L, for a strike of `size_l`: to each side, up, down.
    The frame is the pack's own (public/assets/common/pack.json, the pack the stills were made of): its size in L at the part's
    setting (part.json) and its anchor; the painter lays it by the strike's size over that setting, mirrored from its flip on."""
    frame = json.load(open(ROOT / 'public/assets/common/pack.json'))['frames'][f'{PART}/bolt']
    part = json.load(open(HERE / 'part.json'))
    k = size_l / S.setting(part['size']['setting']) * per
    side = max(frame['ax'], 1 - frame['ax']) * frame['wL'] * k
    return side, frame['ay'] * frame['hL'] * k, (1 - frame['ay']) * frame['hL'] * k


def sheet(a):
    global EQUAL, DIFFER, BOLT_ALONE, PAINTERS
    row = ROWS[a.row]
    if row:
        EQUAL, DIFFER, BOLT_ALONE, PAINTERS = row['equal'], row['differ'], row['alone'], row['painters']
    QUIET, TICKS, GONE = FIRST - 1, tuple(FIRST + t for t in range(MADE - 1)), FIRST + MADE - 1
    heads, F = {}, {}
    for word, folder in (('before', a.before), ('after', a.after)):
        heads[word] = json.load(open(ROOT / 'out/work' / folder / 'HEAD.json'))
        if not heads[word].get('srcOfTheTreeIsTheCommits') or heads[word].get('starter') != LOOK:
            S.die(f'{folder}: not made of a commit\'s src/ with the Bell as the starter')
        heads[word]['made'] = made_when(heads[word]['commit'])
        facts = json.load(open(ROOT / 'out/work' / folder / f'FACTS-t{QUIET}.json'))
        F[word] = {s['tick']: s for s in facts['stills'] if s['mode'] == 'painted'}
        seed = facts['seed']
    if heads['before']['commit'] == heads['after']['commit']:
        S.die('BEFORE and AFTER are of one commit')
    moved = sorted(git('diff', '--name-only', heads['before']['commit'], heads['after']['commit'], '--', 'src').stdout.split())
    if moved != PAINTERS:
        S.die(f'between the two commits more or less of src/ differs than the files named: {moved}')
    pics, cells, strikes = {}, [], {}
    for t in (QUIET, *TICKS, GONE):
        fb, fa = F['before'].get(t), F['after'].get(t)
        if fb is None or fa is None:
            S.die(f'tick {t}: no still of it in the two')
        for word, f in (('before', fb), ('after', fa)):
            path = ROOT / f['file']
            if hashlib.sha256(path.read_bytes()).hexdigest() != f['sha256']:
                S.die(f'{path} is not the file its facts name')
            if f['window'] != WINDOW:
                S.die(f'{path}: not the window {WINDOW}')
            pics[word, t] = np.asarray(Image.open(path).convert('RGB')).astype(np.int16)
        mine = [[s for s in f['shapes'] if s['look'] == LOOK] for f in (fb, fa)]
        if json.dumps(fb['knight'], sort_keys=True) != json.dumps(fa['knight'], sort_keys=True) or fb['bodies'] != fa['bodies'] or fb['pxPerL'] != fa['pxPerL'] \
                or json.dumps(mine[0], sort_keys=True) != json.dumps(mine[1], sort_keys=True):
            S.die(f'tick {t}: the knight, the bodies or the Bell\'s strikes do not stand alike in the two: not one ride')
        live = [s for s in mine[1] if 'endAt' not in s]
        if t == QUIET and mine[1]:
            S.die(f'tick {t}: the Bell is listed before the peal')
        if t in TICKS and (len(live) < 1 or len(live) != len(mine[1])):
            S.die(f'tick {t}: no strike of the Bell is listed live, or one is let go')
        if t == GONE and (live or not mine[1]):
            S.die(f'tick {t}: the strikes are not listed let go')
        strikes[t] = sorted(([s['px'], s['py']] for s in mine[1]), key=lambda p: p[1])
    per = F['after'][FIRST]['pxPerL']
    sizes = {s['sizeL'] for t in TICKS for s in F['after'][t]['shapes'] if s['look'] == LOOK}
    if len(sizes) != 1:
        S.die(f'the strikes are not of one size: {sizes}')
    bw_l, b_up, b_down = bolt_box_px(per, sizes.pop())
    bw_r = bw_l
    # one cut for every tick and both rows: about the strikes as they stand on the peal's first tick
    mx = round(sum(p[0] for p in strikes[FIRST]) / len(strikes[FIRST]))
    top, low = round(strikes[FIRST][0][1]), round(strikes[FIRST][-1][1])
    H, Wd = pics['after', FIRST].shape[:2]
    box = (max(mx - CUT[0], 0), max(top - CUT[2], 0), min(mx + CUT[1], Wd), min(low + CUT[3], H))
    for t in (QUIET, *TICKS, GONE):
        differs = np.abs(pics['before', t] - pics['after', t]).max(axis=2) > 0
        n = t - FIRST
        if t in (QUIET, GONE) or n in EQUAL:
            if differs.any():
                S.die(f'tick {t}: BEFORE and AFTER are not equal pixel for pixel')
        elif n in DIFFER:
            if not differs.any():
                S.die(f'tick {t}: BEFORE and AFTER are equal pixel for pixel')
        else:
            S.die(f'tick {t}: named neither equal nor not')
        if t in (QUIET, GONE):
            continue
        cell = {'tick': t, 'tickOfThePeal': n + 1, 'shareTheSceneSays': round(n / (len(TICKS) - 1), 4), 'pxThatDiffer': int(differs.sum()), 'strikesPx': [[round(v, 2) for v in p] for p in strikes[t]], 'pxPerL': per}
        if differs.any():
            ys, xs = np.nonzero(differs)
            dbox = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
            if dbox[0] < box[0] or dbox[1] < box[1] or dbox[2] > box[2] or dbox[3] > box[3]:
                S.die(f'tick {t}: pixels differ outside the cut: {dbox} beside {box}')
            cell['boxOfWhatDiffers'] = dbox
            if row:
                # the AFTER's bolt is the weaker, read in the bolt's CORE: of the pixels that differ, the lightest tenth of the
                # BEFORE (the bolt's white middle, lighter than any floor under it; elsewhere a bolt's dark ink over a pale floor
                # would read the other way) is less light in the AFTER. And how far apart the two stand over all that differs.
                lb, la = pics['before', t][differs].sum(axis=1) / 3, pics['after', t][differs].sum(axis=1) / 3
                core = lb >= np.percentile(lb, 90)
                apart = np.abs(pics['before', t][differs] - pics['after', t][differs]).max(axis=1)
                cell['lightOfThePxThatDiffer'] = {'corePx': int(core.sum()), 'coreBeforeOf255': round(float(lb[core].mean()), 2), 'coreAfterOf255': round(float(la[core].mean()), 2),
                                                  'lostOf255APx': round(float((lb[core] - la[core]).mean()), 2), 'apartOf255APx': round(float(apart.mean()), 2), 'apartMostOf255': int(apart.max())}
                if not la[core].mean() < lb[core].mean():
                    S.die(f'tick {t}: the AFTER is not the weaker in the bolt\'s core')
            # every pixel that differs lies in the box of a bolt over one of the strikes' places
            inside = np.zeros_like(differs)
            for sx, sy in strikes[t]:
                inside[max(int(np.floor(sy - b_up - ROOM)), 0):int(np.ceil(sy + b_down + ROOM)) + 1, max(int(np.floor(sx - bw_l - ROOM)), 0):int(np.ceil(sx + bw_r + ROOM)) + 1] = True
            out = int((differs & ~inside).sum())
            if out:
                S.die(f'tick {t}: {out} px differ outside the box of a bolt over a strike\'s place')
            if n in BOLT_ALONE:
                up = strikes[t][0][1] - dbox[1]             # the highest pixel that differs, over the upper strike's place
                foot = strikes[t][-1][1] - dbox[3]          # the lowest, over (+) or under (-) the lower strike's place
                cell['bolt'] = {'highestPxOverTheUpperStrikesPlace': round(up, 2), 'heightAsLaidPx': round(b_up, 2), 'lowestPxOverTheLowerStrikesPlace': round(foot, 2)}
                if not (0.75 * b_up <= up <= b_up + ROOM):
                    S.die(f'tick {t}: the bolt as drawn stands {up:.1f} px over the strike\'s place, against {b_up:.1f} px as laid')
                if abs(foot) > ROOM + 1:
                    S.die(f'tick {t}: the bolt\'s foot as drawn lies {foot:.1f} px from the strike\'s place (0 wanted)')
        cells.append(cell)
    z = a.times
    cw, ch = (box[2] - box[0]) * z, (box[3] - box[1]) * z
    gap = 8
    W = len(TICKS) * cw + (len(TICKS) - 1) * gap + 32
    font, bold, small, title_font = S.label_font(15), S.label_font(15, True), S.label_font(13), S.label_font(22, True)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    alone = [c for c in cells if 'bolt' in c]
    texts = [
        (title_font, S.INK, 'DUSK KNIGHT. THE THUNDER BELL\'S BOLT, IN THE GAME: BEFORE AND AFTER, a working look (the keeper\'s row O2743)'),
        (font, S.INK, f'WHAT IT IS: the dev page\'s own first ride of Borderland Keep level 1 with the Thunder Bell as the starter (seed {seed}, the computer\'s window 1920x1080, the pack as it stands on main {a.main[:8]}; NOT a stored ride), '
                      f'the same six ticks of the same ride twice: one peal of two bolts, from the tick they land ({TICKS[0]}, the ride\'s sixth second) to the last tick the rules list them live ({TICKS[-1]}). '
                      f'Every cell is the same cut of the window ({box[2] - box[0]}x{box[3] - box[1]} px about the two strikes), each pixel drawn {z} time{"" if z == 1 else "s"} its size. '
                      f'BEFORE: {heads["before"]["commit"][:8]} (made {heads["before"]["made"]}). AFTER: {heads["after"]["commit"][:8]} (made {heads["after"]["made"]}); of src/ the two painters alone differ between the two '
                      '(open.ts: the Bell\'s two shares; falcons.ts: the Storm Eagles keep the old two as their own).'),
        (font, S.DIM_INK, f'MEASURED on the stills themselves: the two are EQUAL pixel for pixel on the tick before the peal ({QUIET}), on its first two ticks (the bolt whole in both), on its last tick (nothing of the Bell drawn in either) '
                          f'and on the tick after ({GONE}, the strikes let go); they are NOT equal on its third, fourth and fifth ticks (the count stands under each cell; every pixel that differs lies inside the cut and inside the box of a bolt over a strike\'s place). '
                          'The knight and both strikes stand at the same pixels in the two at every tick (0 px between them). On the fourth and fifth ticks the BEFORE draws no bolt, so what differs there is the AFTER\'s bolt as drawn: '
                          + '; '.join(f'tick {c["tick"]}: its highest pixel {c["bolt"]["highestPxOverTheUpperStrikesPlace"]:.0f} px over the upper strike\'s place (the bolt as laid: {c["bolt"]["heightAsLaidPx"]:.0f} px), '
                                      f'its lowest {abs(c["bolt"]["lowestPxOverTheLowerStrikesPlace"]):.0f} px from the lower strike\'s place (0 wanted)' for c in alone) + '.'),
        (font, (236, 196, 110), 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults),
        (font, (236, 196, 110), S.LINE),
        (font, (236, 196, 110), GUARD),
    ]
    if row:
        lost = {c['tickOfThePeal']: c['lightOfThePxThatDiffer'] for c in cells if 'lightOfThePxThatDiffer' in c}
        texts[0] = (title_font, S.INK, row['title'])
        texts[1] = (font, S.INK, texts[1][2].split('; of src/')[0] + '; ' + row['differs'])
        texts[2] = (font, S.DIM_INK, f'MEASURED on the stills themselves: the two are EQUAL pixel for pixel on the tick before the peal ({QUIET}), on its first three ticks (the bolt whole in both), on its last tick (nothing of the Bell drawn in either) '
                                     f'and on the tick after ({GONE}, the strikes let go); they are NOT equal on its fourth and fifth ticks (the count stands under each cell; every pixel that differs lies inside the cut and inside the box of a bolt over a strike\'s place). '
                                     'The knight and both strikes stand at the same pixels in the two at every tick (0 px between them). On both ticks that differ the AFTER\'s bolt is the WEAKER, read in its core (the lightest tenth of the pixels that differ, a mean of the three channels): '
                                     + '; '.join(f'on the {("first", "second", "third", "fourth", "fifth", "sixth")[n - 1]} tick {v["coreBeforeOf255"]:.0f} of 255 before and {v["coreAfterOf255"]:.0f} after, and over all that differs the two stand {v["apartOf255APx"]:.1f} of 255 a pixel apart (at most {v["apartMostOf255"]})' for n, v in sorted(lost.items()))
                                     + '. AS THE PAINTER LAYS IT (the test holds this, the stills do not measure it): BEFORE whole, whole, whole, whole, 0.43, nothing; AFTER whole, whole, whole, two thirds, one third, nothing.')
    lines = []
    for fnt, ink, text in texts:
        for l in S.wrap(probe, text, fnt, W - 32):
            lines.append((fnt, ink, l))
        lines.append((font, S.INK, ''))
    head_h = sum((f.size + 7) if t else 6 for f, _, t in lines) + 16
    caps = [S.wrap(probe, f'tick {c["tick"]}, the peal\'s {("first", "second", "third", "fourth", "fifth", "sixth")[c["tickOfThePeal"] - 1]} · '
                          + (f'{c["pxThatDiffer"]} px differ' if c['pxThatDiffer'] else 'equal pixel for pixel'), small, cw) for c in cells]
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
            cut = Image.fromarray(pics[word, c['tick']][box[1]:box[3], box[0]:box[2]].astype(np.uint8))
            if z != 1:
                cut = cut.resize((cut.width * z, cut.height * z), Image.NEAREST)
            im.paste(cut, (16 + i * (cw + gap), y))
        y += ch
    for i, lines_of in enumerate(caps):
        for k, l in enumerate(lines_of):
            d.text((16 + i * (cw + gap), y + 4 + 18 * k), l, font=small, fill=S.DIM_INK)
    if a.look:
        S.OUT = ROOT / 'out/work/bell/leaves'
        S.OUT.mkdir(parents=True, exist_ok=True)
    stem = (f'Dusk Knight - {row["stem"] if row else "The Thunder Bell bolt, in the game, before and after, one peal tick by tick"}, level 1 from tick {FIRST}, the computer, '
            f'{heads["before"]["commit"][:8]} and {heads["after"]["commit"][:8]} - main {a.main[:8]}')
    name, size = S.save(im, stem)
    if not a.look:
        (S.OUT / (row['record'] if row else 'bell-reads-game-wide.measures.json')).write_text(json.dumps({
            'window': WINDOW, 'main': a.main, 'before': heads['before'], 'after': heads['after'], 'filesOfSrcThatDiffer': moved, 'starter': LOOK, 'pealFromTick': FIRST,
            'equalBeforeThePealAtTick': QUIET, 'equalAfterItAtTick': GONE, 'cut': box, 'boltBoxAsLaidPx': {'toEachSide': round(bw_l, 2), 'up': round(b_up, 2), 'down': round(b_down, 2), 'room': ROOM},
            'cells': cells, 'leaf': {'file': name, 'bytes': size}, 'faults': a.faults}, indent=1) + '\n')
    print(json.dumps([{k: c[k] for k in ('tick', 'pxThatDiffer', 'bolt', 'lightOfThePxThatDiffer') if k in c} for c in cells]))


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest='hand', required=True)
    s = sub.add_parser('stills')
    s.add_argument('folder')
    s.add_argument('--as', dest='commit', required=True)
    t = sub.add_parser('sheet')
    t.add_argument('--before', required=True)
    t.add_argument('--after', required=True)
    t.add_argument('--main', required=True)
    t.add_argument('--row', default='O2743', choices=sorted(ROWS), help='the keeper\'s row the leaf is of: which ticks are equal and which differ')
    t.add_argument('--times', type=int, default=1, help='how many times each pixel of a cut is drawn')
    t.add_argument('--faults', default='NOT YET LOOKED AT: a first leaf into scratch.')
    t.add_argument('--look', action='store_true', help='a first leaf into out/work/bell/leaves, no record: to be looked at before the faults are written')
    a = ap.parse_args()
    (make_stills if a.hand == 'stills' else sheet)(a)


if __name__ == '__main__':
    main()
