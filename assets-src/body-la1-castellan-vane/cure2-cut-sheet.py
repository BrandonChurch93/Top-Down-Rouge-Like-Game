#!/usr/bin/env python3
"""Castellan Vane, cure 2, THE CUT: the Banner's clip of Phase II AS CUT (tells 1, 3 and 4 cut larger by code), in
THE GAME'S OWN STILLS beside the guard, wide window and upright phone, 100 and 300 percent.

The lead's ruling of Dec 5, 2026, 8:29 PM MT on the trial's sheets: `YES, YOUR PICK: cut larger the Banners tells 1,
3 and 4 ALONE. NOT tell 2, NOT the strike, NOT the ends of Phase I`; `the cut of the three keys rides it, then art,
the whole run alone and ONE sha, with the stills of the three cut keys in both windows beside the guard`.

    node pipeline/art/pack.mjs --src assets-src --out out/work/bodies/pack --format png
    python3 assets-src/body-la1-castellan-vane/cure2-soft.py keep final
    node assets-src/body-la1-castellan-vane/clip-stills.mjs --nopack --windows wide --out out/work/bodies-q4/vane-cure2/final-wide      (and phoneUpright)
    python3 assets-src/body-la1-castellan-vane/cure2-cut-sheet.py

ONE STATE, the one handed in; NO ROW `as it was` stands beside it. The trial's rides were ridden before main
bb9f84f1 was merged; on this main his fight plays at other ticks (MEASURED: the Banner's first tell at tick 66229
in the wide window against 66091 then), so a ride of the keys as they were and this ride are not one ride and no
script could prove two rows of them to differ in the keys alone. How he stood before is on the trial's sheets.
THIS SCRIPT LAYS NO FIGURE: a cell is a rectangle of the still about the place the page itself gives for his feet.
IT PROVES BEFORE IT WRITES, and stops with `NOT PROVEN` where one does not hold:
  - the keys' index here differs from WAS's in the keys heads.json names under `cure2` and in no other;
  - THE PACK'S FRAMES (which the game draws; kept by `cure2-soft.py keep`): the frame of each cut key is px for px
    the trial's frame of that key cut larger (of whose stills the trial's pick row was made, the row the lead ruled
    on), and the frame of every other key of the clip is px for px the trial's frame of the key as it was;
  - the stills are the clip's keys, the guard first, each cut key among them;
  - a cell holds the whole figure (the key's box of the index, turned by his facing).
"""
import importlib.util, io, json, os, subprocess, sys, glob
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
REL = os.path.relpath(HERE, ROOT)


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    return mod


LS = load('look_sheet', os.path.join(ROOT, 'assets-src/body-la1-warhorn-herald/look-sheet.py'))
WAS = '807b6289d210fe54fe2538bafc50a2c2a40af92f'                 # the hand-in before the cut
STILLS = 'out/work/bodies-q4/vane-cure2'
CLIP = 'Phase II, the Banner'                                    # cure2.json's name of the clip
WINDOWS = {'wide': 'wide window', 'phoneUpright': 'upright phone'}
NAME = "Dusk Knight - Castellan Vane Phase II, the Banner's clip with tells 1, 3 and 4 cut larger by code, the game's own stills beside the guard"
# the sheet's own picks (PICKS, mine), no number of the game: cure2-game-sheet.py's, the same
PAD_L = 0.2                    # the floor kept about the figure's box in a cell, in L
BELOW_L = 0.45                 # the floor kept under his feet (the game's mark at his feet lies there)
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
    env = {**os.environ, 'GIT_NO_LAZY_FETCH': '1'}
    part = json.load(open(os.path.join(HERE, 'part.json'), encoding='utf8'))
    spec = json.load(open(os.path.join(HERE, 'keys.json'), encoding='utf8'))
    cut_keys = sorted(json.load(open(os.path.join(HERE, 'heads.json'), encoding='utf8'))['cure2']['keys'])
    was = json.loads(subprocess.run(['git', 'show', f'{WAS}:{REL}/keys/index.json'], cwd=ROOT, capture_output=True, text=True, check=True, env=env).stdout)
    now = json.load(open(os.path.join(HERE, 'keys', 'index.json'), encoding='utf8'))
    moved = sorted(k for k in now['keys'] if now['keys'][k] != was['keys'].get(k))
    if moved != cut_keys or set(now['keys']) != set(was['keys']): stop(f'the index here differs from {WAS[:8]}\'s in {moved}, heads.json names {cut_keys}')
    grown = {k: ((now['keys'][k]['box'][2] / was['keys'][k]['box'][2]) * (now['keys'][k]['box'][3] / was['keys'][k]['box'][3])) ** 0.5 for k in cut_keys}
    key_px_a_l = part['size']['px'] / part['size']['L']
    fx, fy = spec['canvas']['footX'], spec['canvas']['footY']
    tree = subprocess.run(['git', 'rev-parse', '--short=8', 'HEAD'], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    f_t, f_h, f_b, f_s = (ImageFont.truetype(LS.BOLD, 30), ImageFont.truetype(LS.BOLD, 20), ImageFont.truetype(LS.FONT, 18), ImageFont.truetype(LS.FONT, 15))
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    out = os.path.join(HERE, 'proof'); os.makedirs(out, exist_ok=True)
    for old in glob.glob(os.path.join(out, NAME + '*')): _removes_nothing(old)
    record = dict(made_by='cure2-cut-sheet.py', stillsBy='clip-stills.mjs', tree=tree, was=WAS, clip=CLIP, cutLarger=cut_keys, grown={k: round(v, 4) for k, v in grown.items()}, windows={})

    def save(sheet):
        buf = io.BytesIO(); sheet.save(buf, 'JPEG', quality=LS.QUALITY, optimize=True, progressive=True)
        return buf.getvalue()

    def page(title, says, blocks, foot, least=1500):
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
        """the cells side by side on the one ground line"""
        high_of = max(c.height for c in cs)
        s = Image.new('RGB', (sum(c.width for c in cs) * times + (len(cs) - 1) * GUT, high_of * times), DARK); x = 0
        for c in cs:
            s.paste(c.resize((c.width * times, c.height * times), Image.NEAREST), (x, (high_of - c.height) * times)); x += c.width * times + GUT
        return s

    # THE PACK'S FRAMES: the final pack's against the trial's kept frames
    kept = os.path.join(ROOT, STILLS)
    shown = [k for k in sorted(now['keys']) if os.path.exists(os.path.join(kept, 'frames-final', k + '.png')) and (k.startswith('p2-v6-') or k == 'p2-guard-1')]
    if any(k not in shown for k in cut_keys): stop('the frames of the cut keys are not kept: cure2-soft.py keep final')
    frames = {}
    for k in shown:
        fin = np.asarray(Image.open(os.path.join(kept, 'frames-final', k + '.png')).convert('RGBA'))
        ref = 'frames-cut' if k in cut_keys else 'frames-asis'
        if not os.path.exists(os.path.join(kept, ref, k + '.png')): stop(f'the trial\'s frame {ref}/{k}.png lies here no more')
        other = np.asarray(Image.open(os.path.join(kept, ref, k + '.png')).convert('RGBA'))
        if fin.shape != other.shape or not np.array_equal(fin, other): stop(f'{k}: the pack\'s frame is not the trial\'s ({ref})')
        frames[k] = dict(size=[fin.shape[1], fin.shape[0]], pxForPxTheTrials='cut larger' if k in cut_keys else 'as it was')
    record['packFrames'] = frames

    for window, wword in WINDOWS.items():
        p = os.path.join(ROOT, STILLS, f'final-{window}', 'CLIPS.json')
        if not os.path.exists(p): stop(f'no stills of final-{window}: run clip-stills.mjs (the head of this file)')
        c = json.load(open(p, encoding='utf8'))
        sc = [s for s in c['stills'] if s['clip'] == CLIP]
        keys = [s['at']['key'] for s in sc]
        if any(k not in keys for k in cut_keys) or 'guard' not in keys[0] or any(k not in frames for k in keys): stop(f'{window}: the stills lack a cut key or the guard, or hold a key whose frame is not proven')
        cells = []; facts = []
        for i, n in enumerate(keys):
            y = sc[i]
            per = y['at']['pxPerL']; f = per / key_px_a_l; face = y['at']['facing']
            bx, by, bw, bh = now['keys'][n]['box']
            left, right, top = fx - bx, bx + bw - fx, fy - by
            if face < 0: left, right = right, left
            px, py = y['at']['px'], y['at']['py']
            rect = (round(px - left * f - PAD_L * per), round(py - top * f - PAD_L * per), round(px + right * f + PAD_L * per), round(py + BELOW_L * per))
            clipped = rect[0] < 0 or rect[1] < 0 or rect[2] > y['width'] or rect[3] > y['height']
            rect = (max(rect[0], 0), max(rect[1], 0), min(rect[2], y['width']), min(rect[3], y['height']))
            ic = Image.open(os.path.join(ROOT, y['file'])).convert('RGB')
            if ic.size != (y['width'], y['height']): stop(f'{window} {n}: a still is not the window')
            cells.append(ic.crop(rect))
            facts.append(dict(key=n, cutLarger=n in cut_keys, tick=y['tick'], keyFirstTick=y['keyFirstTick'], ticksPassedForAFlash=y['tick'] - y['keyFirstTick'], feetPx=[round(px, 2), round(py, 2)], pxPerL=round(per, 3), zoom=y['at'].get('zoom'), facing=face,
                              state=y['at']['state'], cell=list(rect), cellMeetsTheWindowsEdge=clipped, file=y['file']))
        W, H = sc[0]['width'], sc[0]['height']
        pers = sorted({round(t['pxPerL'], 1) for t in facts}); zooms = sorted({t['zoom'] for t in facts if t['zoom']})
        passed = [f"{t['ticksPassedForAFlash']} at {word(t['key'])}" for t in facts if t['ticksPassedForAFlash']]
        met = [word(t['key']) for t in facts if t['cellMeetsTheWindowsEdge']]
        says = [
            f"THE CUT (the lead's ruling of Dec 5, 2026, 8:29 PM MT on the trial's sheets), AS IT IS HANDED IN. THE GAME'S OWN STILLS (clip-stills.mjs on the bodies' dev page: the real rules of {c['level']}, seed {c['seed']}, the page's meeting rider kept alive, the game's floor and marks, the lord laid by the game's code from the pack of "
            f"assets-src/). {wword.capitalize()}, {W}x{H}; in his fight the game draws at {' and '.join(str(p) for p in pers)} px a L here" + (f" (the rules' camera stands back by {' and '.join(str(z) for z in zooms)})" if zooms and zooms != [1] else '') + ". "
            "Tells 1, 3 and 4 (one sheet of the tool's) are CUT LARGER by cut-keys.py over their sheet's helm factor against the guard, from the tool's own take in one resize; no take. Each grew by: " + ', '.join(f"{k} {grown[k]:.3f}" for k in cut_keys) + ". "
            "Tell 2, the strike and the recovery are NOT cut. This script lays no figure: each cell is a rectangle of the still about the place the page gives for his feet.",
            "NO ROW `AS IT WAS` STANDS HERE: the trial's rides were ridden before main bb9f84f1 was merged, and on this main his fight plays at other ticks, so the two would not be one ride. PROVEN INSTEAD on the pack's own frames, which the game draws: the frame of each cut key is px for px the trial's frame of that key cut larger "
            "(the trial's pick row, which the lead ruled on, was made of stills of those), and the frame of the guard, tell 2, the strike and the recovery is px for px the trial's frame of the key as it was. "
            "A still is taken at its key's first tick at which no hit's white flash lies on him" + (': ticks passed over, ' + ', '.join(passed) + '.' if passed else '; none was passed over.') + (' A cell that meets the window\'s edge is cut off there: ' + ', '.join(met) + '.' if met else '')
            + " What else stands in a cell (the knight, a number of a hit, the game's marks on the ground) is the game's.",
        ]
        foot = [f"Ridden with the folder as it lies beside this script (git's HEAD as this sheet was made: {tree}, the cut laid over it; PROVEN: the index here differs from {WAS[:8]}'s in the three keys and in no other). Drawing: {c['drawing']}. {LS.STATUS}"]
        files = []

        def blocks_of(idx, times):
            ks = ', '.join(word(keys[i]) + (' (CUT LARGER)' if keys[i] in cut_keys else '') for i in idx)
            smooth = ', no smoothing' if times > 1 else ''
            return [(f"AS CUT, {times * 100} percent{smooth}: {ks}", strip([cells[i] for i in idx], times))]

        for times in (1, BIG):
            groups = [list(range(len(keys)))]; done = []
            while groups:
                g = groups.pop(0)
                s = page(f"Dusk Knight: Castellan Vane, Phase II, the Banner: tells 1, 3 and 4 CUT LARGER by code, the clip as cut, in the game's own stills beside the guard. {wword.capitalize()}, {times * 100} percent", says, blocks_of(g, times), foot)
                b = save(s)
                if len(b) <= LS.MOST: done.append((g, s.size, b)); continue
                rest = g[1:]; half = (len(rest) + 1) // 2
                if len(rest) < 2: stop(f'{window}: one key beside the guard is still over the proof\'s limit')
                groups = [[g[0]] + rest[:half], [g[0]] + rest[half:]] + groups          # the guard stays first in each half
            for i, (g, size, b) in enumerate(done):
                tag = '' if len(done) == 1 else f' part {i + 1} of {len(done)}'
                name = f"{NAME}, {wword} at {times * 100} percent{tag} - {size[0]}x{size[1]}.jpg"
                open(os.path.join(out, name), 'wb').write(b); files.append(dict(file=name, bytes=len(b), holds=[keys[i] for i in g])); print('written', name, len(b), 'B')
        record['windows'][window] = dict(width=W, height=H, seed=c['seed'], level=c['level'], drawing=c['drawing'], stills=facts, sheets=files)
    with open(os.path.join(out, 'cure2-cut-sheet.json'), 'w', encoding='utf8') as f: f.write(json.dumps(record, indent=1, ensure_ascii=False))


if __name__ == '__main__':
    main()
