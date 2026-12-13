#!/usr/bin/env python3
"""Castellan Vane, THE KEYS OF THE LOOK ROWS IN THE GAME'S OWN STILLS: as the main holds them (AS THEY WERE) beside
as the head holds them (AS CUT), each clip beside the guard of its phase. For the look sample; nothing is cut here.

The lead's word of Dec 10, 2026, 7:54 AM MT: `under the guard you build now what does not depend on the look ... and
lay the looks on sheets for the sample`. The cures of the mapper's rows O1649, O1650, O1653, O1670, O1690 and O1702
were shown on sheets of the KEYS; this one shows the same keys as the game lays them, wide window and upright phone,
at 100 and 300 percent, as cure 1 and cure 2 had (cure1-game-sheet.py, cure2-game-sheet.py).

    node pipeline/art/pack.mjs --src assets-src --out out/work/bodies/pack --format png          (the folder as the head holds it)
    node assets-src/body-la1-castellan-vane/clip-stills.mjs --nopack --clips assets-src/body-la1-castellan-vane/look-stills.json --windows wide --out out/work/bodies-q4/look/cut-wide      (and phoneUpright)
    python3 assets-src/body-la1-castellan-vane/look-stills-sheet.py lay         keys.json, keys/, edge/, flash/, part.json, marks.json as look-stills.json's `was` holds them
    (the pack again; the two rides into was-wide and was-phoneUpright)
    python3 assets-src/body-la1-castellan-vane/look-stills-sheet.py back        the folder as git's HEAD holds it
    python3 assets-src/body-la1-castellan-vane/look-stills-sheet.py             the sheets and proof/look-stills-sheet.json
    python3 assets-src/body-la1-castellan-vane/look-stills-sheet.py open        the sheet of the thrust's open recovery of Phase III
                                                                                (open-stills.json, ridden by open-stills.mjs into
                                                                                out/work/bodies-q4/open/cut-<window> and was-<window>
                                                                                between the same `lay` and `back`) and proof/open-stills-sheet.json
    python3 assets-src/body-la1-castellan-vane/look-stills-sheet.py open-ipad-sideways
                                                                                the same clip in the other two of the four judged
                                                                                windows (--windows ipad, --windows phoneSideways)
                                                                                and proof/open-stills-sheet-ipad-sideways.json

`lay` writes the working tree alone (git's index is not touched) and PROVES that the keys' pictures that differ from
HEAD's are the keys the clips name and no other; `back` proves that nothing of the folder differs from HEAD any more.
Neither is a cut: what a hand-in holds is what `back` leaves.

THE SHEET LAYS NO FIGURE: it cuts the same rectangle out of the two stills of a key, about the place the page itself
gives for his feet (where(), px and py), and sets the two rows over each other on one ground line.
IT PROVES BEFORE IT WRITES, and stops with `NOT PROVEN` where one does not hold:
  - the folder is as HEAD holds it; the keys whose pictures differ between `was` and HEAD (git names them) are the
    keys the clips name, and no other;
  - the two rides are one ride: the same window, seed, level, and for each still the same clip, tick, key laid, first
    tick of the key, place of his feet, px a L, facing and state;
  - the index kept at `lay` is the one `was` holds;
  - NO STILL WAS TAKEN UNDER A HIT'S FLASH BY THE PAGE'S OWN WORD (where().flash, in every still's record; added Dec 10,
    2026, 10:20 AM MT: the sheets of 9:34 AM MT held the sweep's fourth tell pale, under the game's hit look, which the
    share of white px alone let pass), and on the open recovery's sheet the page's rider stood off by the ride's own
    length or more;
  - a still of a guard (no cure touched it) is one picture in the two rows but for `ONE_LEVEL` of 255
    (cure1-game-sheet.py says why a level may stand between two packs); THE TWO STILLS OF A CURED KEY DIFFER inside
    their cell by more;
  - a cell holds the whole figure of both rows (the keys' boxes of the two indexes, turned by his facing, at the
    still's own px a L).
"""
import glob, importlib.util, io, json, os, shutil, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


def _removes_nothing_by_git(*words):
    """THIS SCRIPT TURNS NO FILE OF THE TREE BY GIT (the prober's rules of the seats; the lead's knp10 (2)): where it
    called git to lay files back, it now stops and names the call. A COARSE STOP: turned finer when it is next needed."""
    raise SystemExit('this script turns no file by git: it would have called git ' + ' '.join(str(w) for w in words[:3]) + ' ...; that is done by hand, by the seat\'s keeper\'s word')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
REL = os.path.relpath(HERE, ROOT)
MADE = ['keys.json', 'keys', 'edge', 'flash', 'part.json', 'marks.json']


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    return mod


LS = load('look_sheet', os.path.join(ROOT, 'assets-src/body-la1-warhorn-herald/look-sheet.py'))
STILLS = 'out/work/bodies-q4/look'
# the two sets of stills: the clips' file, the folder of their rides, the script that rides them, the sheets' name, the record
OPEN_NAME = "Dusk Knight - Castellan Vane, the thrust's open recovery of Phase III as it was and as cut, the game's own stills"
SETS = {
    'look': dict(clips='look-stills.json', stills=STILLS, by='clip-stills.mjs', record='look-stills-sheet.json'),
    'open': dict(clips='open-stills.json', stills='out/work/bodies-q4/open', by='open-stills.mjs', record='open-stills-sheet.json'),
    # the other two of the four judged windows of config/showcase.json, the same clip and the same script, a record of their own
    'open-ipad-sideways': dict(clips='open-stills.json', stills='out/work/bodies-q4/open', by='open-stills.mjs', record='open-stills-sheet-ipad-sideways.json',
                               windows={'ipad': 'iPad', 'phoneSideways': 'sideways phone'}),
}
WINDOWS = {'wide': 'wide window', 'phoneUpright': 'upright phone'}


def cap(w):
    """a first letter made large, but for a name that is written small (iPad)"""
    return w if w.startswith('iPad') else w[0].upper() + w[1:]
NAME = "Dusk Knight - Castellan Vane, the keys of the look rows as they were and as cut, the game's own stills"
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


def git(*a):
    return subprocess.run(['git', *a], cwd=ROOT, capture_output=True, text=True, check=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'}).stdout


def differ():
    return sorted(l[3:].strip().strip('"') for l in git('status', '--porcelain', '--', *[f'{REL}/{m}' for m in MADE]).split('\n') if l.strip())


def said():
    return json.load(open(os.path.join(HERE, 'look-stills.json'), encoding='utf8'))


def cured(was):
    """the keys whose pictures differ between `was` and HEAD: git names them"""
    names = [l for l in git('diff', '--name-only', was, 'HEAD', '--', f'{REL}/keys').split('\n') if l.endswith('.png')]
    return sorted(os.path.basename(n)[:-4] for n in names)


def named(trial):
    return sorted(k for c in trial['clips'] for k in c['keys'] + c.get('maybe', []))


def lay():
    trial = said(); was = trial['was']
    if differ(): stop(f'the folder differs from HEAD before it is laid: {differ()[:5]}')
    if cured(was) != named(trial): stop(f'the clips name {named(trial)}; git names {cured(was)}')
    _removes_nothing_by_git('restore', f'--source={was}', '--worktree', '--', *[f'{REL}/{m}' for m in MADE])
    moved = sorted(os.path.basename(p)[:-4] for p in differ() if p.startswith(f'{REL}/keys/') and p.endswith('.png'))
    if moved != named(trial): stop(f'laid, the keys that differ from HEAD are {moved}')
    keep = os.path.join(ROOT, STILLS, 'frames-was'); os.makedirs(keep, exist_ok=True)
    shutil.copy(os.path.join(HERE, 'keys', 'index.json'), os.path.join(keep, 'index.json'))
    print(f'laid as {was[:8]} holds them: {len(differ())} paths of the folder differ from HEAD; the keys: {", ".join(moved)}')


def back():
    _removes_nothing_by_git('restore', '--source=HEAD', '--worktree', '--', *[f'{REL}/{m}' for m in MADE])
    if differ(): stop(f'the folder still differs from HEAD: {differ()[:5]}')
    print('back: nothing of keys.json, keys/, edge/, flash/, part.json, marks.json differs from HEAD')


def word(k):
    n = k.split('-')
    what = {'guard': 'the guard', 'tell': 'tell', 'strike': 'strike', 'rec': 'recovery', 'recopen': 'open recovery'}[n[-2]]
    return what if n[-2] == 'guard' else f'{what} {n[-1]}'


def main(which='look'):
    the = SETS[which]; name_of = NAME if which == 'look' else OPEN_NAME
    WIN = the.get('windows', WINDOWS); gasp = which != 'look'          # the set's own windows; `gasp`: a set of the open recovery
    part = json.load(open(os.path.join(HERE, 'part.json'), encoding='utf8'))
    spec = json.load(open(os.path.join(HERE, 'keys.json'), encoding='utf8'))
    trial = said(); was_rev = trial['was']
    if differ(): stop('the folder is not as HEAD holds it: run look-stills-sheet.py back first')
    cut_keys = cured(was_rev)
    if cut_keys != named(trial): stop(f'the clips name {named(trial)}; git names {cut_keys}')
    # the clips of this set: look-stills.json's own, or the open recovery's (a key look-stills.json names and does not wait for)
    clipset = trial if which == 'look' else json.load(open(os.path.join(HERE, the['clips']), encoding='utf8'))
    for k in named(clipset):
        if k not in cut_keys: stop(f"{the['clips']} names {k}, which no cure touched")
    now = json.load(open(os.path.join(HERE, 'keys', 'index.json'), encoding='utf8'))
    was = json.loads(git('show', f'{was_rev}:{REL}/keys/index.json'))
    kept = json.load(open(os.path.join(ROOT, STILLS, 'frames-was', 'index.json'), encoding='utf8'))
    if kept != was: stop('the index kept at `lay` is not the one `was` holds')
    if set(now['keys']) != set(was['keys']): stop('the two indexes do not hold the same keys')
    key_px_a_l = part['size']['px'] / part['size']['L']
    fx, fy = spec['canvas']['footX'], spec['canvas']['footY']
    tree = git('rev-parse', '--short=8', 'HEAD').strip()
    f_t, f_h, f_b, f_s = (ImageFont.truetype(LS.BOLD, 30), ImageFont.truetype(LS.BOLD, 20), ImageFont.truetype(LS.FONT, 18), ImageFont.truetype(LS.FONT, 15))
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    out = os.path.join(HERE, 'proof'); os.makedirs(out, exist_ok=True)
    # the sheets this set laid before go; a set of the open recovery removes its own windows' alone (the sets share the name's beginning)
    for begin in ([name_of] if not gasp else [f'{name_of}, {w}' for w in WIN.values()]):
        for old in glob.glob(os.path.join(out, glob.escape(begin) + '*')): _removes_nothing(old)
    record = dict(made_by='look-stills-sheet.py' + ('' if which == 'look' else ' ' + which), stillsBy=the['by'], clipsOf=the['clips'], was=was_rev, tree=tree, cured=cut_keys if not gasp else named(clipset), notStilled={}, windows={}, sheets=[])

    def save(sheet):
        buf = io.BytesIO(); sheet.save(buf, 'JPEG', quality=LS.QUALITY, optimize=True, progressive=True)
        return buf.getvalue()

    def page(title, says, blocks, foot, least=1500):
        """one sheet: the title, what it says, the blocks (a label and a picture each), the foot"""
        wide = max(2 * M + max(b[1].width for b in blocks), least)
        title_l = LS.wrap(probe, title, f_t, wide - 2 * M)
        says_l = [l for para in says for l in LS.wrap(probe, para, f_b, wide - 2 * M) + ['']]
        foot_l = [l for para in foot for l in LS.wrap(probe, para, f_s, wide - 2 * M)]
        labels = [LS.wrap(probe, b[0], f_h, wide - 2 * M) for b in blocks]          # a label may carry what the painter saw: it is wrapped
        high = M + len(title_l) * 38 + 8 + len(says_l) * 24 + sum(26 * len(labels[i]) + b[1].height + GAP for i, b in enumerate(blocks)) + len(foot_l) * 20 + M
        s = Image.new('RGB', (wide, high), DARK); d = ImageDraw.Draw(s); y = M
        for l in title_l: d.text((M, y), l, font=f_t, fill=(255, 255, 255)); y += 38
        y += 8
        for l in says_l: d.text((M, y), l, font=f_b, fill=(232, 232, 232)); y += 24
        for i, (label, pic) in enumerate(blocks):
            for l in labels[i]: d.text((M, y), l, font=f_h, fill=(255, 214, 120)); y += 26
            s.paste(pic, (M, y)); y += pic.height + GAP
        for l in foot_l: d.text((M, y), l, font=f_s, fill=(210, 210, 210)); y += 20
        return s

    def strip(cs, times):
        """the cells side by side on the one ground line: a cell is set down so that his feet's row is the same in all"""
        high_of = max(c.height for c in cs)
        s = Image.new('RGB', (sum(c.width for c in cs) * times + (len(cs) - 1) * GUT, high_of * times), DARK); x = 0
        for c in cs:
            s.paste(c.resize((c.width * times, c.height * times), Image.NEAREST), (x, (high_of - c.height) * times)); x += c.width * times + GUT
        return s

    covered = clipset.get('covered', [])
    for c in covered:
        if c['window'] not in WIN or c['clip'] not in [x['name'] for x in clipset['clips']]: stop(f"`covered` names {c['window']}, {c['clip']}")
    record['covered'] = covered
    # a set of the open recovery: the stills the clips' file names as cut off by the window's edge, those of this set's windows
    every_window = {w for t in SETS.values() for w in t.get('windows', WINDOWS)}
    for c in clipset.get('cutOff', []):
        if c['window'] not in every_window or c['key'] not in [k for x in clipset['clips'] for k in [x['guard']] + x['keys']]: stop(f"`cutOff` names {c['window']}, {c['key']}")
    cut_off = [c for c in clipset.get('cutOff', []) if c['window'] in WIN] if gasp else []
    if gasp: record['cutOff'] = cut_off
    per_window = {}
    for window, wword in WIN.items():
        rides = {}
        for row in ('was', 'cut'):
            p = os.path.join(ROOT, the['stills'], f'{row}-{window}', 'CLIPS.json')
            if not os.path.exists(p): stop(f"no stills of {row}-{window}: run {the['by']} (the head of this file)")
            rides[row] = json.load(open(p, encoding='utf8'))
        a, c = rides['was'], rides['cut']
        for k in ('seed', 'level', 'rider', 'keptAlive', 'windows', 'drawing', 'clips') + (('bearing', 'clearL') if gasp else ()):
            if a[k] != c[k]: stop(f'{window}: the two rides differ in {k}')
        if a['clips'] != clipset['clips']: stop(f"{window}: the rides are not of the clips of {the['clips']}")
        clips = []; lacking = []
        for clip in clipset['clips']:
            sa = [s for s in a['stills'] if s['clip'] == clip['name']]; sc = [s for s in c['stills'] if s['clip'] == clip['name']]
            keys = [s['at']['key'] for s in sa]
            if keys != [k for k in [clip['guard']] + clip['keys'] + clip.get('maybe', []) if k in keys] or any(k not in keys for k in clip['keys']) or [s['at']['key'] for s in sc] != keys: stop(f"{window}: the stills of {clip['name']} are not its keys")
            lacking += [k for k in clip.get('maybe', []) if k not in keys]
            cells = {'was': [], 'cut': []}; facts = []
            for i, n in enumerate(keys):
                x, y = sa[i], sc[i]
                for k in ('window', 'width', 'height', 'seed', 'level', 'tick', 'keyFirstTick', 'pose', 'phase', 'card'):
                    if x[k] != y[k]: stop(f'{window} {n}: the two stills differ in {k}: {x[k]} and {y[k]}')
                for k in ('px', 'py', 'pxPerL', 'x', 'y'):
                    if abs(x['at'][k] - y['at'][k]) > SAME: stop(f'{window} {n}: his {k} differs')
                for k in ('facing', 'state', 'key', 'dead'):
                    if x['at'][k] != y['at'][k]: stop(f'{window} {n}: his {k} differs')
                # the page's own word of a hit's flash, in both rides: a still under it shows the game's hit look and not the key
                for z in (x, y):
                    if z['at'].get('flash') is not False: stop(f"{window} {n}: a still was taken while the page said a hit's flash lay on him (or its record holds no such word)")
                if gasp:
                    if x['riderOffL'] != y['riderOffL']: stop(f'{window} {n}: the rider stood elsewhere in the two rides')
                    if x['riderOffL'] < a['clearL']: stop(f"{window} {n}: the rider stood {x['riderOffL']} L from him, nearer than the ride's own {a['clearL']}")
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
                most = int(apart.max())
                cell_apart = np.abs(np.asarray(ca).astype(int) - np.asarray(cc).astype(int)).max(axis=2)
                in_cell = int((cell_apart > ONE_LEVEL).sum())
                if n in cut_keys and in_cell == 0: stop(f'{window} {n}: the two stills of a cured key are one picture inside their cell')
                if n not in cut_keys and most > ONE_LEVEL: stop(f'{window} {n}: the two stills of a key no cure touched stand {most} levels apart')
                outside = int((apart > ONE_LEVEL).sum()) - in_cell
                cells['was'].append(ca); cells['cut'].append(cc)
                facts.append(dict(key=n, cured=n in cut_keys, flash=x['at']['flash'], **({'riderOffL': x['riderOffL']} if gasp else {}), tick=x['tick'], keyFirstTick=x['keyFirstTick'], ticksPassedForAFlash=x['tick'] - x['keyFirstTick'], feetPx=[round(px, 2), round(py, 2)], pxPerL=round(per, 3), zoom=x['at'].get('zoom'), facing=face,
                                  state=x['at']['state'], cell=list(rect), cellMeetsTheWindowsEdge=clipped, pxOfTheCellThatDiffer=in_cell, pxOfTheCell=int(cell_apart.size), pxOutsideTheCellThatDiffer=outside, mostLevelsApart=most, files=[x['file'], y['file']]))
            if gasp:
                # no cell meets the window's edge but one the clips' file names, each it names does, and none is a cured key
                for t in facts:
                    named_cut = any(c['window'] == window and c['key'] == t['key'] for c in cut_off)
                    if t['cellMeetsTheWindowsEdge'] and t['cured']: stop(f"{window} {t['key']}: the cured key's cell meets the window's edge")
                    if t['cellMeetsTheWindowsEdge'] != named_cut: stop(f"{window} {t['key']}: its cell {'meets' if t['cellMeetsTheWindowsEdge'] else 'does not meet'} the window's edge and {the['clips']} says otherwise (`cutOff`)")
            clips.append((clip, keys, cells, facts))
        record['notStilled'][window] = lacking
        per_window[window] = dict(word=wword, a=a, clips=clips, lacking=lacking, W=a['stills'][0]['width'], H=a['stills'][0]['height'])
        record['windows'][window] = dict(width=per_window[window]['W'], height=per_window[window]['H'], seed=a['seed'], level=a['level'], drawing=a['drawing'], clips=[dict(clip=cl['name'], stills=fs) for cl, _, _, fs in clips])

    first = next(iter(per_window.values()))['a']
    where = []
    for window, w in per_window.items():
        pers = sorted({round(t['pxPerL'], 1) for _, _, _, fs in w['clips'] for t in fs})
        zooms = sorted({round(t['zoom'], 3) for _, _, _, fs in w['clips'] for t in fs if t['zoom']})
        where.append(f"{w['word']} {w['W']}x{w['H']}, drawn at {' and '.join(str(p) for p in pers)} px a L" + (f" (the rules' camera stands back by {' and '.join(f'{z:.3g}' for z in zooms)})" if zooms and zooms != [1] else ''))
    passed = [f"{word(t['key'])} of {cl['name']} ({w['word']}) {t['ticksPassedForAFlash']}" for w in per_window.values() for cl, _, _, fs in w['clips'] for t in fs if t['ticksPassedForAFlash']]
    met = [f"{word(t['key'])} of {cl['name']} ({w['word']})" for w in per_window.values() for cl, _, _, fs in w['clips'] for t in fs if t['cellMeetsTheWindowsEdge']]
    lack = sorted({k for w in per_window.values() for k in w['lacking']})
    lack_all = [k for k in lack if all(k in w['lacking'] for w in per_window.values())]
    cells_px = [t['pxOfTheCellThatDiffer'] for w in per_window.values() for _, _, _, fs in w['clips'] for t in fs if t['cured']]
    by = the['by']
    rider_say = "the page's meeting rider kept alive" if which == 'look' else "the page's rider kept alive and steered to the ring's south wall"
    rows_say = ("UPPER ROW of each clip: the keys AS THEY WERE (the main the branch holds, {w}). LOWER ROW: the same keys AS CUT by the cures of the mapper's rows O1649, O1650, O1653, O1670, O1690 and O1702 (the branch's head). " if which == 'look'
                else "UPPER ROW: the key AS IT WAS (the main the branch holds, {w}). LOWER ROW: the same key AS CUT by the two cures of the mapper's row O1650 ((2) by the cut alone, (1) the gasp's raised head, one take; the branch's head). ").format(w=was_rev[:8])
    says = [
        f"NOTHING IS CUT HERE AND NO TAKE WAS MADE: WORKING PICTURES FOR THE LOOK SAMPLE. THE GAME'S OWN STILLS ({by} on the bodies' dev page: the real rules of {first['level']}, seed {first['seed']}, {rider_say}, the game's floor and marks, the lord laid by the game's code from a pack of "
        f"assets-src/). {cap('; '.join(where))}. " + rows_say +
        "The guard of the phase stands first in each clip and is the same key in both rows. This script lays no figure: each cell is the same rectangle of the two stills, about the place the page gives for his feet.",
    ]
    if gasp:
        says.append("WHERE THE GAME LAYS THIS KEY (READ in the rules: src/sim/boss/lords/vane.ts, frame.ts, cards.ts): where the thrust takes the last slot of his loop as the fallback for the Last Gate. The rules' roads to that fallback (frame.ts): "
                    "a run the wall cuts to nothing (he stands at the ring's wall, the knight on its far side of him: the way these stills were ridden), a Last Gate that leaves the rider no room to answer, and an approach that fails. "
                    "IT IS A KEY OF THE ORDINARY FIGHT FOR A RIDER WHO GOES AT HIM ALWAYS, and is laid to none who rides round him or stays away (the tools' builder's count of Dec 10, 2026 with his tools/keys-laid.mjs, "
                    "one fight under Node, not landed as this sheet was made; the ticks stand in RECIPE.md). The dev page's own riding never laid it "
                    "(a probe of mine, STATED: eight loops ridden at him to his death, 27 loops of the page's round); open-stills.mjs steers the page's rider to the south wall by the page's own two ways of riding and stills the key there.")
    says += [
        f"THE SAME RIDE TWICE, proven before writing: the same tick, key, place of his feet, px a L, facing and state in every pair of stills; the two stills of each guard are one picture but for one level of 255; THE TWO STILLS OF EACH CURED KEY DIFFER inside their cell (by {min(cells_px)} to {max(cells_px)} px of the cell). "
        "A still is taken at its key's first tick at which the page says no hit's flash lies on him (where().flash; under the game's hit look he is laid pale) and the picture holds no white flash"
        + (f", and at which the page's rider, a stand-in of that page, stands {first['clearL']} L or more from him" if gasp else '')
        + (': ticks passed over, ' + ', '.join(passed) + '.' if passed else '; none was passed over.') + (' A cell that meets the window\'s edge is cut off there: ' + ', '.join(met) + '.' if met else '')
        + " What else stands in a cell (the knight, a number of a hit, the game's marks on the ground) is the game's and is the same in both rows.",
    ]
    if lack:
        says.append("NOT STILLED: " + ', '.join(f"{k} ({word(k)})" for k in lack) + (" in neither window" if lack == lack_all else " (not in every window: the record names which)")
                    + ": the game does not lay it in the page's own riding (it is laid only where the thrust is the fallback in his loop's last slot). It is stilled on its own sheet (open-stills.mjs, look-stills-sheet.py open).")
    foot = [f"Ridden on one working tree (git's HEAD as this sheet was made: {tree}): the lower rows with the folder as HEAD holds it, the upper rows with keys.json, keys/, edge/, flash/, part.json and marks.json written as {was_rev[:8]} holds them (look-stills-sheet.py lay) and taken back before this sheet was made "
            f"(STATED: a still cannot be asked which pack made it; PROVEN: the index kept at `lay` is the one {was_rev[:8]} holds; git's status of the folder is clean). Drawing: {first['drawing']}. {LS.STATUS}"]

    def blocks_of(group, times):
        bl = []
        for wword, (clip, keys, cells, facts) in group:
            names = ', '.join(word(k) for k in keys) + ''.join('. ' + c['say'] for c in covered if WIN[c['window']] == wword and c['clip'] == clip['name']) + ''.join('. ' + c['say'] for c in cut_off if WIN[c['window']] == wword and c['key'] in keys)
            smooth = ', no smoothing' if times > 1 else ''
            bl.append((f"{cap(wword)}: {clip['name']}, {'AS THEY WERE' if which == 'look' else 'AS IT WAS'}, {times * 100} percent{smooth}: {names}", strip(cells['was'], times)))
            bl.append((f"{cap(wword)}: {clip['name']}, AS CUT, {times * 100} percent{smooth}: {names}", strip(cells['cut'], times)))
        return bl

    every = [(w['word'], cl) for w in per_window.values() for cl in w['clips']]
    for times in (1, BIG):
        # at 100 percent every clip of both windows on one sheet; at 300 a clip a sheet, both windows; what is over the proof's limit goes a window a sheet
        groups = [every] if times == 1 else [[e for e in every if e[1][0]['name'] == clip['name']] for clip in clipset['clips']]
        done = []
        while groups:
            g = groups.pop(0)
            clips_of = sorted({e[1][0]['name'] for e in g}, key=[c['name'] for c in clipset['clips']].index)
            windows_of = [w for w in WIN.values() if any(e[0] == w for e in g)]
            what = (('every clip' if len(clips_of) == len(clipset['clips']) else ', '.join(clips_of)) + ', ' if which == 'look' else '') + ' and '.join(windows_of)
            head = "the keys of the look rows AS THEY WERE and AS CUT" if which == 'look' else "the thrust's open recovery of Phase III (the gasp) AS IT WAS and AS CUT"
            s = page(f"Dusk Knight: Castellan Vane, {head}, in the game's own stills (working pictures, nothing finished). {times * 100} percent. {cap(what)}", says, blocks_of(g, times), foot)
            b = save(s)
            if len(b) <= LS.MOST: done.append((g, s.size, b, what)); continue
            if len(clips_of) > 1: groups = [[e for e in g if e[1][0]['name'] == n] for n in clips_of] + groups
            elif len(windows_of) > 1: groups = [[e for e in g if e[0] == w] for w in windows_of] + groups
            else: stop(f'{what}: one clip of one window is over the proof\'s limit at {times * 100} percent')
        for g, size, b, what in done:
            name = f"{name_of}, {what} at {times * 100} percent - {size[0]}x{size[1]}.jpg"
            open(os.path.join(out, name), 'wb').write(b)
            record['sheets'].append(dict(file=name, bytes=len(b), percent=times * 100, holds=[[{v: k for k, v in WIN.items()}[e[0]], e[1][0]['name'], e[1][1]] for e in g])); print('written', name, len(b), 'B')
    with open(os.path.join(out, the['record']), 'w', encoding='utf8') as f: f.write(json.dumps(record, indent=1, ensure_ascii=False))


if __name__ == '__main__':
    if sys.argv[1:] == ['lay']: lay()
    elif sys.argv[1:] == ['back']: back()
    elif sys.argv[1:] == []: main()
    elif sys.argv[1:] in (['open'], ['open-ipad-sideways']): main(sys.argv[1])
    else: stop('look-stills-sheet.py [lay|back|open|open-ipad-sideways]')
