#!/usr/bin/env python3
"""Castellan Vane, cure 2, A TRIAL: the keys whose helm stands under the guard's, AS THEY ARE and CUT LARGER by code,
in THE GAME'S OWN STILLS beside the guard of their phase. Nothing is cut: the rows are cure2.json's, laid for the
rides alone by cure2-trial.py and taken out again.

The lead's word of Dec 5, 2026, 7:06 PM MT: `(1) the Phase II Banners clip and (2) the Phase I strike ends as ONE
trial sheet by code, no take, nothing cut before my look: the games own stills beside the guard, wide and upright
phone, 100 and 300 percent, as cure 1 had. Since these are cuts LARGER on factors already 1.2 to 1.4: say by a
measure of your choosing whether the larger cut softens him, and show the one worst key at 300 percent beside the
same key as it is.`

    node pipeline/art/pack.mjs --src assets-src --out out/work/bodies/pack --format png        (the keys as they are)
    python3 assets-src/body-la1-castellan-vane/cure2-soft.py keep asis
    node assets-src/body-la1-castellan-vane/clip-stills.mjs --nopack --windows wide --out out/work/bodies-q4/vane-cure2/asis-wide      (and phoneUpright)
    python3 assets-src/body-la1-castellan-vane/cure2-trial.py lay
    (the pack again; cure2-soft.py keep cut; the two rides into cut-wide and cut-phoneUpright)
    python3 assets-src/body-la1-castellan-vane/cure2-trial.py back
    python3 assets-src/body-la1-castellan-vane/cure2-soft.py
    python3 assets-src/body-la1-castellan-vane/cure2-game-sheet.py

THIS SCRIPT LAYS NO FIGURE: it cuts the same rectangle out of the two stills of a key, about the place the page
itself gives for his feet (where(), px and py), and sets the two rows over each other on one ground line.
IT PROVES BEFORE IT WRITES, and stops with `NOT PROVEN` where one does not hold:
  - the two rides are one ride: the same window, seed, level, and for each still the same clip, tick, key laid, first
    tick of the key, place of his feet, px a L, facing and state;
  - the keys' index kept from the trial's cut differs from the one that lies here (HEAD's, after `back`) in the
    trial's keys and in no other;
  - a still of a key the trial does not cut (the guards, the strikes' first keys, the Banner's recovery) is one
    picture in the two rows but for `ONE_LEVEL` of 255 (cure1-game-sheet.py says why a level may stand between two
    packs); a still of a key the trial cuts differs by more inside its cell;
  - the painter's pick (cure2.json, `pick`) names keys of the trial alone; its row is made of the cells of the two
    rows over it and of no other picture;
  - a cell holds the whole figure of both rows (the keys' boxes of the two indexes, turned by his facing, at the
    still's own px a L).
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
SOFT = load('cure2_soft', os.path.join(HERE, 'cure2-soft.py'))
STILLS = 'out/work/bodies-q4/vane-cure2'
WINDOWS = {'wide': 'wide window', 'phoneUpright': 'upright phone'}
NAME = "Dusk Knight - Castellan Vane TRIAL, keys under the guard's helm as they are and cut larger by code, the game's own stills"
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


def word(k):
    n = k.split('-')
    what = {'guard': 'the guard', 'tell': 'tell', 'strike': 'strike', 'rec': 'recovery'}[n[-2]]
    return what if n[-2] == 'guard' else f'{what} {n[-1]}'


def main():
    part = json.load(open(os.path.join(HERE, 'part.json'), encoding='utf8'))
    spec = json.load(open(os.path.join(HERE, 'keys.json'), encoding='utf8'))
    trial = json.load(open(os.path.join(HERE, 'cure2.json'), encoding='utf8'))
    cut_keys, shown = SOFT.trial()
    was = json.load(open(os.path.join(HERE, 'keys', 'index.json'), encoding='utf8'))
    now = json.load(open(os.path.join(ROOT, STILLS, 'frames-cut', 'index.json'), encoding='utf8'))
    moved = sorted(k for k in now['keys'] if now['keys'][k] != was['keys'].get(k))
    if moved != sorted(cut_keys) or set(now['keys']) != set(was['keys']): stop(f'the trial\'s index differs from the one here in {moved}')
    dirty = subprocess.run(['git', 'status', '--porcelain', '--', *[os.path.join(os.path.relpath(HERE, ROOT), m) for m in ('keys.json', 'keys', 'edge', 'flash', 'part.json', 'marks.json')]], cwd=ROOT, capture_output=True, text=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'}).stdout.strip()
    if dirty: stop('the trial is still laid in the folder: run cure2-trial.py back first')
    soft = json.load(open(os.path.join(HERE, 'proof', 'cure2-soft.json'), encoding='utf8'))
    soft_of = {r['key']: r for r in soft['rows']}
    key_px_a_l = part['size']['px'] / part['size']['L']
    fx, fy = spec['canvas']['footX'], spec['canvas']['footY']
    tree = subprocess.run(['git', 'rev-parse', '--short=8', 'HEAD'], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    f_t, f_h, f_b, f_s = (ImageFont.truetype(LS.BOLD, 30), ImageFont.truetype(LS.BOLD, 20), ImageFont.truetype(LS.FONT, 18), ImageFont.truetype(LS.FONT, 15))
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    out = os.path.join(HERE, 'proof'); os.makedirs(out, exist_ok=True)
    for old in glob.glob(os.path.join(out, NAME + '*')): _removes_nothing(old)
    if any(k not in cut_keys for k in trial['pick']['cutLarger']): stop('the pick names a key the trial does not cut')
    record = dict(made_by='cure2-game-sheet.py', stillsBy='clip-stills.mjs', tree=tree, trial='cure2.json', cutLarger=sorted(cut_keys), paintersPick=trial['pick'], windows={}, sheets=[])
    worst_cells = []

    def save(sheet, name):
        buf = io.BytesIO(); sheet.save(buf, 'JPEG', quality=LS.QUALITY, optimize=True, progressive=True)
        return buf.getvalue()

    def page(title, says, blocks, foot, least=1500):
        """one sheet: the title, what it says, the blocks (a label and a picture each), the foot"""
        wide = max(2 * M + max(b[1].width for b in blocks), least)
        title_l = LS.wrap(probe, title, f_t, wide - 2 * M)
        says_l = [l for para in says for l in LS.wrap(probe, para, f_b, wide - 2 * M) + ['']]
        foot_l = [l for para in foot for l in LS.wrap(probe, para, f_s, wide - 2 * M)]
        high = M + len(title_l) * 38 + 8 + len(says_l) * 24 + sum(26 + b[1].height + GAP for b in blocks) + len(foot_l) * 20 + M
        s = Image.new('RGB', (wide, high), DARK); d = ImageDraw.Draw(s); y = M
        for l in title_l: d.text((M, y), l, font=f_t, fill=(255, 255, 255)); y += 38
        y += 8
        for l in says_l: d.text((M, y), l, font=f_b, fill=(232, 232, 232)); y += 24
        for label, pic in blocks:
            d.text((M, y), label, font=f_h, fill=(255, 214, 120)); s.paste(pic, (M, y + 26)); y += 26 + pic.height + GAP
        for l in foot_l: d.text((M, y), l, font=f_s, fill=(210, 210, 210)); y += 20
        return s

    def strip(cs, times):
        """the cells side by side on the one ground line: a cell is set down so that his feet's row is the same in all"""
        high_of = max(c.height for c in cs)
        s = Image.new('RGB', (sum(c.width for c in cs) * times + (len(cs) - 1) * GUT, high_of * times), DARK); x = 0
        for c in cs:
            s.paste(c.resize((c.width * times, c.height * times), Image.NEAREST), (x, (high_of - c.height) * times)); x += c.width * times + GUT
        return s

    for window, wword in WINDOWS.items():
        rides = {}
        for row in ('asis', 'cut'):
            p = os.path.join(ROOT, STILLS, f'{row}-{window}', 'CLIPS.json')
            if not os.path.exists(p): stop(f'no stills of {row}-{window}: run clip-stills.mjs (the head of this file)')
            rides[row] = json.load(open(p, encoding='utf8'))
        a, c = rides['asis'], rides['cut']
        for k in ('seed', 'level', 'rider', 'keptAlive', 'windows', 'drawing'):
            if a[k] != c[k]: stop(f'{window}: the two rides differ in {k}')
        clips = []
        for clip in trial['clips']:
            sa = [s for s in a['stills'] if s['clip'] == clip['name']]; sc = [s for s in c['stills'] if s['clip'] == clip['name']]
            keys = [s['at']['key'] for s in sa]
            if keys != [k for k in [clip['guard']] + clip['keys'] + clip.get('maybe', []) if k in keys] or any(k not in keys for k in clip['keys']) or [s['at']['key'] for s in sc] != keys: stop(f"{window}: the stills of {clip['name']} are not its keys")
            cells = {'asis': [], 'cut': []}; facts = []
            for i, n in enumerate(keys):
                x, y = sa[i], sc[i]
                for k in ('window', 'width', 'height', 'seed', 'level', 'tick', 'keyFirstTick', 'pose', 'phase', 'card'):
                    if x[k] != y[k]: stop(f'{window} {n}: the two stills differ in {k}: {x[k]} and {y[k]}')
                for k in ('px', 'py', 'pxPerL', 'x', 'y'):
                    if abs(x['at'][k] - y['at'][k]) > SAME: stop(f'{window} {n}: his {k} differs')
                for k in ('facing', 'state', 'key', 'dead'):
                    if x['at'][k] != y['at'][k]: stop(f'{window} {n}: his {k} differs')
                per = x['at']['pxPerL']; f = per / key_px_a_l; face = x['at']['facing']
                left = right = top = 0
                for ix in (was, now):
                    bx, by, bw, bh = ix['keys'][n]['box']
                    l, r = fx - bx, bx + bw - fx
                    if face < 0: l, r = r, l
                    left, right, top = max(left, l), max(right, r), max(top, fy - by)
                px, py = x['at']['px'], x['at']['py']
                rect = (round(px - left * f - PAD_L * per), round(py - top * f - PAD_L * per), round(px + right * f + PAD_L * per), round(py + BELOW_L * per))
                clipped = rect[0] < 0 or rect[1] < 0 or rect[2] > x['width'] or rect[3] > x['height']
                rect = (max(rect[0], 0), max(rect[1], 0), min(rect[2], x['width']), min(rect[3], x['height']))
                ia = Image.open(os.path.join(ROOT, x['file'])).convert('RGB'); ic = Image.open(os.path.join(ROOT, y['file'])).convert('RGB')
                if ia.size != (x['width'], x['height']) or ic.size != ia.size: stop(f'{window} {n}: a still is not the window')
                ca, cc = ia.crop(rect), ic.crop(rect)
                apart = np.abs(np.asarray(ia).astype(int) - np.asarray(ic).astype(int)).max(axis=2)
                differ, most = int((apart > 0).sum()), int(apart.max())
                cell_apart = np.abs(np.asarray(ca).astype(int) - np.asarray(cc).astype(int)).max(axis=2)
                eq = bool(cell_apart.max() <= ONE_LEVEL)
                if n in cut_keys and eq: stop(f'{window} {n}: the two cells are equal')
                if n not in cut_keys and most > ONE_LEVEL: stop(f'{window} {n}: the two stills of a key the trial does not cut stand {most} levels apart')
                cells['asis'].append(ca); cells['cut'].append(cc)
                facts.append(dict(key=n, cutLarger=n in cut_keys, tick=x['tick'], keyFirstTick=x['keyFirstTick'], ticksPassedForAFlash=x['tick'] - x['keyFirstTick'], feetPx=[round(px, 2), round(py, 2)], pxPerL=round(per, 3), zoom=x['at'].get('zoom'), facing=face,
                                  state=x['at']['state'], cell=list(rect), cellMeetsTheWindowsEdge=clipped, pxOfTheWholeStillThatDiffer=differ, mostLevelsApart=most, files=[x['file'], y['file']]))
                if n == soft['worst']: worst_cells.append((wword, per, ca, cc))
            clips.append((clip, keys, cells, facts))
        W, H = a['stills'][0]['width'], a['stills'][0]['height']
        pers = sorted({round(t['pxPerL'], 1) for _, _, _, fs in clips for t in fs})
        zooms = sorted({t['zoom'] for _, _, _, fs in clips for t in fs if t['zoom']})
        uncut = [t['pxOfTheWholeStillThatDiffer'] for _, _, _, fs in clips for t in fs if not t['cutLarger']]
        passed = [f"{word(t['key'])} of {cl['name']} {t['ticksPassedForAFlash']}" for cl, _, _, fs in clips for t in fs if t['ticksPassedForAFlash']]
        met = [f"{word(t['key'])} of {cl['name']}" for cl, _, _, fs in clips for t in fs if t['cellMeetsTheWindowsEdge']]
        grown = ', '.join(f"{k} {soft_of[k]['grown']:.3f}" for k in shown if k in cut_keys)
        says = [
            f"A TRIAL, NOTHING IS CUT. THE GAME'S OWN STILLS (clip-stills.mjs on the bodies' dev page: the real rules of {a['level']}, seed {a['seed']}, the page's meeting rider kept alive, the game's floor and marks, the lord laid by the game's code from the pack of "
            f"assets-src/). {wword.capitalize()}, {W}x{H}; in his fight the game draws at {' and '.join(str(p) for p in pers)} px a L here" + (f" (the rules' camera stands back by {' and '.join(str(z) for z in zooms)})" if zooms and zooms != [1] else '') + ". UPPER ROW of each clip: the keys AS THEY ARE. "
            "LOWER ROW: the keys whose helm stands under the guard's (helm-table.py) CUT LARGER by cut-keys.py, each over its helm's factor against the guard, from the tool's own take in one resize; no take. Each grew by: " + grown + ". "
            "The guard of the phase stands first in each clip; a key marked `not cut` is the same key in both rows. This script lays no figure: each cell is the same rectangle of the two stills, about the place the page gives for his feet.",
            f"THE SAME RIDE TWICE, proven before writing: the same tick, key, place of his feet, px a L, facing and state in every pair of stills; the stills of the keys not cut are one picture in the two rows but for {min(uncut)} to {max(uncut)} px that stand one level of 255 apart; each cut key's differs. "
            "A still is taken at its key's first tick at which no hit's white flash lies on him" + (': ticks passed over, ' + ', '.join(passed) + '.' if passed else '; none was passed over.') + (' A cell that meets the window\'s edge is cut off there: ' + ', '.join(met) + '.' if met else '')
            + " What else stands in a cell (the knight, a number of a hit, the game's marks on the ground) is the game's and is the same in both rows.",
            "DOES THE LARGER CUT SOFTEN HIM (cure2-soft.py, a probe of mine, STATED; on the pack's own frames, which the game draws): a frame's crispness is the mean change of grey from a px to its neighbour inside the paint. Against the frame as it is (one), "
            "the cut frame and, as the lower mark, the frame as it is blown up to the same size: " + '; '.join(f"{k} {soft_of[k]['cut']:.2f} against {soft_of[k]['stretched']:.2f}" for k in shown if k in cut_keys)
            + f". One px of a frame is made of {min(soft_of[k]['takePxAFramePxCut'] for k in cut_keys):.2f} to {max(soft_of[k]['takePxAFramePxCut'] for k in cut_keys):.2f} px of the tool's take after the cut ({min(soft_of[k]['takePxAFramePxAsItIs'] for k in cut_keys):.2f} to {max(soft_of[k]['takePxAFramePxAsItIs'] for k in cut_keys):.2f} as they are): still a reduction of the take.",
        ]
        foot = [f"Ridden on one working tree (git's HEAD as this sheet was made: {tree}): the upper rows with the folder as HEAD holds it, the lower rows with cure2.json's rows laid into keys.json by cure2-trial.py and taken out again before this sheet was made "
                f"(STATED: a still cannot be asked which pack made it; PROVEN: the index kept from the trial's cut differs from HEAD's in the trial's keys and in no other; git's status of the folder is clean). Drawing: {a['drawing']}. {LS.STATUS}"]
        files = []

        def blocks_of(group, times):
            bl = []
            for clip, keys, cells, facts in group:
                names = ', '.join(word(k) + ('' if k in cut_keys or 'guard' in k else ' (not cut)') for k in keys)
                smooth = ', no smoothing' if times > 1 else ''
                bl.append((f"{clip['name']}, AS THEY ARE, {times * 100} percent{smooth}: {names}", strip(cells['asis'], times)))
                bl.append((f"{clip['name']}, CUT LARGER, {times * 100} percent{smooth}: {names}", strip(cells['cut'], times)))
                mine = [k for k in keys if k in trial['pick']['cutLarger']]
                if mine:      # the painter's pick: the same stills, chosen key by key
                    left = [k for k in keys if k in cut_keys and k not in mine]
                    bl.append((f"{clip['name']}, THE PAINTER'S PICK (the cells of the two rows above chosen key by key, no third ride): cut larger {', '.join(word(k) for k in mine)}; as they are {', '.join(word(k) for k in left)}",
                               strip([cells['cut'][i] if k in mine else cells['asis'][i] for i, k in enumerate(keys)], times)))
            return bl

        def halves(group):
            """a clip over the proof's limit goes in two: the guard stays first in each half"""
            (clip, keys, cells, facts), = group
            rest = list(range(1, len(keys))); half = (len(rest) + 1) // 2
            if len(rest) < 2: stop(f'{window}: one key beside the guard is still over the proof\'s limit')
            outg = []
            for part_i, idx in enumerate((rest[:half], rest[half:])):
                pick = [0] + idx
                outg.append([({**clip, 'name': clip['name']}, [keys[i] for i in pick], {r: [cells[r][i] for i in pick] for r in cells}, [facts[i] for i in pick])])
            return outg

        for times in (1, BIG):
            groups = [clips] if times == 1 else [[cl] for cl in clips]          # at 100 percent the three clips on one sheet; at 300 one a clip
            done = []
            while groups:
                g = groups.pop(0)
                what = '' if len(g) > 1 else f". {g[0][0]['name']}: {', '.join(word(k) for k in g[0][1])}"
                s = page(f"Dusk Knight: Castellan Vane, A TRIAL (nothing cut): the keys whose helm stands under the guard's, as they are and cut larger by code, in the game's own stills. {wword.capitalize()}, {times * 100} percent{what}", says, blocks_of(g, times), foot)
                b = save(s, None)
                if len(b) <= LS.MOST: done.append((g, s.size, b)); continue
                if len(g) > 1: groups = [[cl] for cl in g] + groups
                else: groups = halves(g) + groups
            for i, (g, size, b) in enumerate(done):
                tag = '' if len(done) == 1 else f' part {i + 1} of {len(done)}'
                name = f"{NAME}, {wword} at {times * 100} percent{tag} - {size[0]}x{size[1]}.jpg"
                open(os.path.join(out, name), 'wb').write(b); files.append(dict(file=name, bytes=len(b), holds=[[cl[0]['name'], cl[1]] for cl in g])); print('written', name, len(b), 'B')
        record['windows'][window] = dict(width=W, height=H, seed=a['seed'], level=a['level'], drawing=a['drawing'], clips=[dict(clip=cl['name'], stills=fs) for cl, _, _, fs in clips], sheets=files)

    # THE WORST KEY at 300 percent beside the same key as it is, in both windows
    w = soft_of[soft['worst']]
    blocks = []
    for wword, per, ca, cc in worst_cells:
        pair = Image.new('RGB', (ca.width * BIG * 2 + GUT * 4, ca.height * BIG), DARK)
        pair.paste(ca.resize((ca.width * BIG, ca.height * BIG), Image.NEAREST), (0, 0)); pair.paste(cc.resize((cc.width * BIG, cc.height * BIG), Image.NEAREST), (ca.width * BIG + GUT * 4, 0))
        blocks.append((f"{wword.capitalize()}, {per:.1f} px a L, {BIG * 100} percent, no smoothing: AS IT IS (left), CUT LARGER (right)", pair))
    says = [f"THE WORST KEY BY THE MEASURE, {soft['worst']} ({word(soft['worst'])} of its clip): of the trial's keys the one whose cut frame keeps the least of its crispness (cure2-soft.py, STATED: {w['cut']:.2f} of the frame as it is, where a mere blow-up of the frame would stand at {w['stretched']:.2f}; "
            f"it grew by {w['grown']:.3f}; one px of its frame is made of {w['takePxAFramePxCut']:.2f} px of the tool's take after the cut, {w['takePxAFramePxAsItIs']:.2f} as it is). The game's own stills, the same rectangle of the two rides, nothing laid by this script. A TRIAL: nothing is cut."]
    foot = [f"The stills are the ones of the trial's other sheets (clip-stills.mjs; cure2-game-sheet.py proves the two rides one ride). HEAD as this sheet was made: {tree}. {LS.STATUS}"]
    s = page(f"Dusk Knight: Castellan Vane, A TRIAL (nothing cut): the worst key of the larger cut at 300 percent beside the same key as it is, the game's own stills", says, blocks, foot, least=1200)
    b = save(s, None)
    if len(b) > LS.MOST: stop('the worst key\'s sheet is over the proof\'s limit')
    name = f"{NAME}, the worst key at 300 percent - {s.size[0]}x{s.size[1]}.jpg"
    open(os.path.join(out, name), 'wb').write(b); record['sheets'].append(dict(file=name, bytes=len(b), key=soft['worst'])); print('written', name, len(b), 'B')
    with open(os.path.join(out, 'cure2-game-sheet.json'), 'w', encoding='utf8') as f: f.write(json.dumps(record, indent=1, ensure_ascii=False))


if __name__ == '__main__':
    main()
