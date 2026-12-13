#!/usr/bin/env python3
"""Castellan Vane, Phase I's sweep tell cut smaller by code (cure 1): THE GAME'S OWN STILLS, before the cut and after.

The lead's condition (a) of Dec 5, 2026, 5:05 PM MT: "the cut is about the foots anchor, the boots on the same ground
point as today, shown by the games own stills of guard, tells 1 to 4 and strike on the built page, wide and upright
phone at 100 and 300 percent, not laid by script". The stills are sweep-stills.mjs's: the bodies' dev page with the
real rules of his level, the lord laid by the game's own code from the pack of assets-src/, once with the keys as they
were in the hand-in 696a8146 and once with the keys as they lie after the cut. THIS SCRIPT LAYS NO FIGURE: it cuts the
same rectangle out of each still, about the place the page itself gives for his feet (where(), px and py), and sets the
two rows over each other. One file a window and a size.

    node assets-src/body-la1-castellan-vane/sweep-stills.mjs --windows wide --out out/work/bodies-q4/vane-cure1/asis-wide      (the keys as they were)
    node assets-src/body-la1-castellan-vane/sweep-stills.mjs --windows wide --out out/work/bodies-q4/vane-cure1/cut-wide       (the keys as cut)
    (and both with --windows phoneUpright, into asis-phoneUpright and cut-phoneUpright)
    python3 assets-src/body-la1-castellan-vane/cure1-game-sheet.py

IT PROVES BEFORE IT WRITES, and stops with `NOT PROVEN` where one does not hold:
  - the two rides are one ride: the same window, seed, level, and for each of the six stills the same tick, the same
    key laid, the same first tick of the key, the same place of his feet, px a L, facing and state;
  - the pictures as they were are the hand-in's: the cut's index of 696a8146 differs from the one that lies here in the
    tell's four keys and in no other (the stills themselves cannot be asked which pack made them; the record says which
    tree each was ridden on, STATED by me who ran them);
  - the stills of the guard and of the strike are one picture in the two rows BUT FOR A LEVEL: no px of the whole
    still differs by more than `ONE_LEVEL` of 255 in any channel (the first run of this script asked them equal pixel
    for pixel and stopped: some tens of px inside his figure came one level apart. The 89 keys of the other sheets are
    byte for byte the hand-in's; what moved is where the packer laid his frames once four of them were smaller, and
    the draw reads a frame from another place of the sheet: my reading, STATED). The count of such px is recorded.
    Each of the tell's four differs by more than a level;
  - a cell holds the whole figure of both rows: the cell is reckoned from the keys' boxes in the two indexes, turned by
    his facing, at the still's own px a L.
A cell's rectangle is the same in both rows, so a boot that stood elsewhere after the cut would show against the floor.
"""
import glob, importlib.util, io, json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    return mod


LS = load('look_sheet', os.path.join(ROOT, 'assets-src/body-la1-warhorn-herald/look-sheet.py'))
WAS = '696a8146e183e48a2d729847bc1691c6387a35e4'                 # the hand-in before the cut
STILLS = 'out/work/bodies-q4/vane-cure1'
WINDOWS = {'wide': 'wide window', 'phoneUpright': 'upright phone'}
TELL = ['p1-v1-tell-1', 'p1-v1-tell-2', 'p1-v1-tell-3', 'p1-v1-tell-4']
CLIP = ['p1-guard-1'] + TELL + ['p1-v1-strike-1']
WORDS = {'p1-guard-1': 'the guard', 'p1-v1-tell-1': 'tell 1', 'p1-v1-tell-2': 'tell 2', 'p1-v1-tell-3': 'tell 3', 'p1-v1-tell-4': 'tell 4', 'p1-v1-strike-1': 'the strike'}
# the sheet's own picks (PICKS, mine), no number of the game
PAD_L = 0.2                    # the floor kept about the figure's box in a cell, in L
BELOW_L = 0.45                 # the floor kept under his feet (the game's mark at his feet lies there)
SAME = 1e-6                    # two places of the page's own reckoning are one place within this
ONE_LEVEL = 1                  # of 255, a channel: what two draws of the same key from two packs may stand apart
BIG = 3
M, GAP, GUT = 28, 18, 6
DARK = (24, 24, 28)


def stop(why):
    print('NOT PROVEN: ' + why); sys.exit(1)


def git_json(path):
    return json.loads(subprocess.run(['git', 'show', f'{WAS}:{path}'], cwd=ROOT, capture_output=True, check=True).stdout.decode('utf8'))


def main():
    rel = os.path.relpath(HERE, ROOT)
    part = json.load(open(os.path.join(HERE, 'part.json'), encoding='utf8'))
    spec = json.load(open(os.path.join(HERE, 'keys.json'), encoding='utf8'))
    now = json.load(open(os.path.join(HERE, 'keys', 'index.json'), encoding='utf8'))
    was = git_json(f'{rel}/keys/index.json')
    moved = sorted(k for k in now['keys'] if now['keys'][k] != was['keys'].get(k))
    if moved != sorted(TELL) or set(now['keys']) != set(was['keys']): stop(f'the index differs from the hand-in in {moved}')
    key_px_a_l = part['size']['px'] / part['size']['L']
    fx, fy = spec['canvas']['footX'], spec['canvas']['footY']
    tree = subprocess.run(['git', 'rev-parse', '--short=8', 'HEAD'], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    f_t, f_h, f_b, f_s = (ImageFont.truetype(LS.BOLD, 30), ImageFont.truetype(LS.BOLD, 20), ImageFont.truetype(LS.FONT, 18), ImageFont.truetype(LS.FONT, 15))
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    out = os.path.join(HERE, 'proof'); os.makedirs(out, exist_ok=True)
    for old in glob.glob(os.path.join(out, "Dusk Knight - Castellan Vane Phase I, the sweep's tell in the game's own stills*")): _removes_nothing(old)
    record = dict(made_by='cure1-game-sheet.py', stillsBy='sweep-stills.mjs', tree=tree, was=WAS, clip=CLIP, tell=TELL, windows={})
    for window, word in WINDOWS.items():
        rides = {}
        for row in ('asis', 'cut'):
            p = os.path.join(ROOT, STILLS, f'{row}-{window}', 'SWEEP.json')
            if not os.path.exists(p): stop(f'no stills of {row}-{window}: run sweep-stills.mjs (the head of this file)')
            rides[row] = json.load(open(p, encoding='utf8'))
        a, c = rides['asis'], rides['cut']
        for k in ('seed', 'level', 'rider', 'keptAlive', 'windows', 'drawing'):
            if a[k] != c[k]: stop(f'{window}: the two rides differ in {k}')
        sa, sc = a['stills'], c['stills']
        if [s['at']['key'] for s in sa] != CLIP or [s['at']['key'] for s in sc] != CLIP: stop(f'{window}: the stills are not the clip')
        cells = {'asis': [], 'cut': []}; facts = []; rects = []
        for i, n in enumerate(CLIP):
            x, y = sa[i], sc[i]
            for k in ('window', 'width', 'height', 'seed', 'level', 'tick', 'keyFirstTick', 'pose', 'phase', 'card'):
                if x[k] != y[k]: stop(f'{window} {n}: the two stills differ in {k}: {x[k]} and {y[k]}')
            for k in ('px', 'py', 'pxPerL', 'x', 'y'):
                if abs(x['at'][k] - y['at'][k]) > SAME: stop(f'{window} {n}: his {k} differs')
            for k in ('facing', 'state', 'key', 'dead'):
                if x['at'][k] != y['at'][k]: stop(f'{window} {n}: his {k} differs')
            per = x['at']['pxPerL']; f = per / key_px_a_l; face = x['at']['facing']
            # the cell: the two boxes of the key (before and after) about the foot, turned by his facing, at the still's scale, and the pad
            left = right = top = 0
            for ix in (was, now):
                bx, by, bw, bh = ix['keys'][n]['box']
                l, r = fx - bx, bx + bw - fx
                if face < 0: l, r = r, l
                left, right, top = max(left, l), max(right, r), max(top, fy - by)
            px, py = x['at']['px'], x['at']['py']
            rect = (round(px - left * f - PAD_L * per), round(py - top * f - PAD_L * per), round(px + right * f + PAD_L * per), round(py + BELOW_L * per))
            if rect[0] < 0 or rect[1] < 0 or rect[2] > x['width'] or rect[3] > x['height']: stop(f'{window} {n}: the cell {rect} leaves the window')
            ia = Image.open(os.path.join(ROOT, x['file'])).convert('RGB'); ic = Image.open(os.path.join(ROOT, y['file'])).convert('RGB')
            if ia.size != (x['width'], x['height']) or ic.size != ia.size: stop(f'{window} {n}: a still is not the window')
            ca, cc = ia.crop(rect), ic.crop(rect)
            apart = np.abs(np.asarray(ia).astype(int) - np.asarray(ic).astype(int)).max(axis=2)
            differ, most = int((apart > 0).sum()), int(apart.max())
            cell_apart = np.abs(np.asarray(ca).astype(int) - np.asarray(cc).astype(int)).max(axis=2)
            eq = bool(cell_apart.max() <= ONE_LEVEL)
            if n in TELL and eq: stop(f'{window} {n}: the two cells are equal')
            if n not in TELL and most > ONE_LEVEL: stop(f'{window} {n}: the two stills stand {most} levels apart')
            cells['asis'].append(ca); cells['cut'].append(cc); rects.append(rect)
            facts.append(dict(key=n, tick=x['tick'], keyFirstTick=x['keyFirstTick'], ticksPassedForAFlash=x['tick'] - x['keyFirstTick'], feetPx=[round(px, 2), round(py, 2)], pxPerL=round(per, 3), facing=face,
                              state=x['at']['state'], cell=list(rect), cellsEqualButForALevel=bool(eq), pxOfTheWholeStillThatDiffer=differ, mostLevelsApart=most, pxOfTheCellOverALevelApart=int((cell_apart > ONE_LEVEL).sum()), files=[x['file'], y['file']]))
        per = sa[0]['at']['pxPerL']; W, H = sa[0]['width'], sa[0]['height']
        high_of = max(c.height for c in cells['asis'])

        def strip(cs, times, which):
            """the cells side by side, each on the one ground line: a cell is set down so that his feet's row is the same in all"""
            wide = sum(c.width for c in cs) * times + (len(cs) - 1) * GUT
            s = Image.new('RGB', (wide, high_of * times), DARK); x = 0
            for c in cs:
                s.paste(c.resize((c.width * times, c.height * times), Image.NEAREST), (x, (high_of - c.height) * times)); x += c.width * times + GUT
            return s

        order = ', '.join(f"{WORDS[n]} (tick {t['tick']})" for n, t in zip(CLIP, facts))
        passed = [f"{WORDS[t['key']]} {t['ticksPassedForAFlash']}" for t in facts if t['ticksPassedForAFlash']]
        zoom = sa[0]['at'].get('zoom')
        says = [
            f"THE GAME'S OWN STILLS (sweep-stills.mjs on the bodies' dev page: the real rules of {a['level']}, seed {a['seed']}, the page's meeting rider kept alive, the game's floor and marks, the lord laid by the game's code from the pack of "
            f"assets-src/). {word.capitalize()}, {W}x{H}; in his fight the game draws at {per:.1f} px a L here" + (f" (the rules' camera stands back by {zoom})" if zoom and zoom != 1 else '') + f". UPPER ROW: the keys AS THEY WERE (the hand-in {WAS[:8]}). "
            "LOWER ROW: the tell's four keys CUT SMALLER by cut-keys.py (keys.json, headOver: 1.111 for tells 1, 2 and 4, 1.088 for tell 3), their edge and flash made anew by derive.py; no take. This script lays no figure: each cell is the "
            "same rectangle of the two stills, cut about the place the page gives for his feet, and the cells stand on one ground line.",
            f"THE SAME RIDE TWICE, proven before writing: the same tick, key, place of his feet, px a L, facing and state in every pair of stills; the guard's and the strike's stills one picture in the two rows but for {' and '.join(str(t['pxOfTheWholeStillThatDiffer']) for t in facts if t['key'] not in TELL)} px inside his figure that stand "
            f"one level of 255 apart (his frames lie elsewhere in the pack once four are smaller: my reading, STATED), each of the tell's four different. The order: {order}. A still is taken at its key's first tick at which no hit's white flash lies on him (the rider strikes him)" + (': ticks passed over, ' + ', '.join(passed) + '.' if passed else '; none was passed over.')
            + " What else stands in a cell (the knight, a number of a hit, the game's marks on the ground) is the game's and is the same in both rows.",
        ]
        foot = [f"Ridden on one working tree (git's HEAD as this sheet was made: {tree}): the lower row with the cut's files as they lie beside this sheet, the upper row with the tell's twelve pictures (keys, edge, flash), the index, keys.json "
                f"and heads.json of {WAS[:8]} laid back for the ride (STATED: a still cannot be asked which pack made it; PROVEN: the index of {WAS[:8]} differs from the one here in the tell's four keys and in no other). "
                f"Drawing: {a['drawing']}. {LS.STATUS}"]
        files = []
        for times in (1, BIG):
            groups = [list(range(len(CLIP)))]
            while True:
                made = []
                for gi, g in enumerate(groups):
                    up, low = strip([cells['asis'][i] for i in g], times, 'asis'), strip([cells['cut'][i] for i in g], times, 'cut')
                    wide = max(2 * M + up.width, 1500)
                    of = '' if len(groups) == 1 else f', part {gi + 1} of {len(groups)} ({", ".join(WORDS[CLIP[i]] for i in g)})'
                    title = LS.wrap(probe, f"Dusk Knight: Castellan Vane Phase I, the sweep's tell in the game's own stills, as it was and cut smaller by code. {word.capitalize()}, {times * 100} percent{of}", f_t, wide - 2 * M)
                    says_l = [l for para in says for l in LS.wrap(probe, para, f_b, wide - 2 * M) + ['']]
                    foot_l = [l for para in foot for l in LS.wrap(probe, para, f_s, wide - 2 * M)]
                    names = ', '.join(WORDS[CLIP[i]] for i in g)
                    blocks = [(f"AS THEY WERE, {times * 100} percent" + (', no smoothing' if times > 1 else '') + f": {names}", up),
                              (f"THE TELL CUT SMALLER, {times * 100} percent" + (', no smoothing' if times > 1 else '') + f": {names}", low)]
                    high = M + len(title) * 38 + 8 + len(says_l) * 24 + sum(26 + b[1].height + GAP for b in blocks) + len(foot_l) * 20 + M
                    s = Image.new('RGB', (wide, high), DARK); d = ImageDraw.Draw(s); y = M
                    for l in title: d.text((M, y), l, font=f_t, fill=(255, 255, 255)); y += 38
                    y += 8
                    for l in says_l: d.text((M, y), l, font=f_b, fill=(232, 232, 232)); y += 24
                    for label, pic in blocks:
                        d.text((M, y), label, font=f_h, fill=(255, 214, 120)); s.paste(pic, (M, y + 26)); y += 26 + pic.height + GAP
                    for l in foot_l: d.text((M, y), l, font=f_s, fill=(210, 210, 210)); y += 20
                    buf = io.BytesIO(); s.save(buf, 'JPEG', quality=LS.QUALITY, optimize=True, progressive=True)
                    part_word = '' if len(groups) == 1 else f' part {gi + 1} of {len(groups)}'
                    made.append((f"Dusk Knight - Castellan Vane Phase I, the sweep's tell in the game's own stills as it was and cut smaller by code, {word} at {times * 100} percent{part_word} - {wide}x{high}.jpg", buf.getvalue()))
                if all(len(b) <= LS.MOST for _, b in made): break
                if len(groups[0]) == 1: stop(f'{window} at {times * 100} percent: one cell a file is still over the proof\'s limit')
                half = (len(groups[0]) + 1) // 2                      # over the limit: half the cells a file
                groups = [g[i:i + half] for g in groups for i in range(0, len(g), half)]
            for name, b in made:
                open(os.path.join(out, name), 'wb').write(b); files.append(dict(file=name, bytes=len(b))); print('written', name, len(b), 'B')
        record['windows'][window] = dict(width=W, height=H, pxPerL=round(per, 3), zoom=zoom, seed=a['seed'], level=a['level'], drawing=a['drawing'], stills=facts, sheets=files)
    json.dump(record, open(os.path.join(out, 'cure1-game-sheet.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
