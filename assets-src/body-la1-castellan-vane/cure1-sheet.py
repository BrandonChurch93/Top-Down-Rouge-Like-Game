#!/usr/bin/env python3
"""PHASE I, THE SWEEP'S TELL CUT SMALLER BY CODE, A TRIAL ON ONE SHEET, NOTHING CUT (my pick of Dec 5, 2026, 11:54 AM
MT on the head strip, cure 1: `the sheet's keys cut smaller about the foot by the head's measure (keys.json,
headOver ...), by the share its helm stands over the middle, laid on one sheet beside the keys as they are before
anything is cut. It is only right if the boot comes to the others' with it; the sheet shows that`; the lead's word of
11:58 AM MT: the sheet after the Crossbowman's sha).

  python3 assets-src/body-la1-castellan-vane/cure1-sheet.py "<the tree's words>"
      from the repo's root, after cut-keys.py, make-part.py and derive.py, and after the floor's stills (the Fox's
      look.json, `floors`: the game's own page, `npm run view`, on a step of my ride where the knight stands alone)

THE MEASURE, typed nowhere here: heads.json holds the box of his helm in every key, read by my eye (STATED). The
phase's middle is the median width and the median height over Phase I's counted keys (those not set `apart`). A key's
share is the root of (its width over the middle width) times (its height over the middle height): one number for a
helm that a turn makes narrow and tall or broad and short. A SHEET's `over` is the median share of its keys of the
sweep's tell, because cut-keys.py cuts a sheet by one factor (keys.json, `headOver`).

THE TRIAL IS THE CUT ITSELF, in a thrown-away folder: cut-keys.py and derive.py are loaded as they lie and run with
their folder set to a temporary one that holds keys.json with the two `headOver` rows added and links to original/
and passed-in/. No file of this part is written but this sheet and its record. It is proven that every key the trial
cut that is not of the two sheets is the key of keys/, pixel for pixel: the trial differs from the part by the two
rows alone.

THE CLIP: the game holds no clip of the lord yet, so no rate is typed: a cell a key in the order of play (the guard
he tells from, the tell's four keys, the strike's first key), every cell the same piece of the game's floor with his
anchor on the same pixel. Two strips: the keys as they are, and with the tell's four cut smaller.

IT PROVES BEFORE IT WRITES: each trial key differs from its key; its lowest paint lies on the same row; its paint's
height is the key's over the sheet's `over` (within `HEIGHT_SLACK_PX`); the two strips are equal in the cells of the
guard and the strike and differ in the tell's four. Where one does not hold it stops with `NOT PROVEN`.
"""
import contextlib, glob, importlib.util, io, json, os, shutil, statistics, sys, tempfile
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
FOX = 'assets-src/body-la1-fox-plunder-rider/look.json'          # the floors' stills and their facts
WINDOW = 'wide'
PHASE = 'I'
TELL = ['p1-v1-tell-1', 'p1-v1-tell-2', 'p1-v1-tell-3', 'p1-v1-tell-4']
CLIP = ['p1-guard-1'] + TELL + ['p1-v1-strike-1']
WORDS = {'p1-guard-1': 'the guard', 'p1-v1-tell-1': 'tell 1', 'p1-v1-tell-2': 'tell 2', 'p1-v1-tell-3': 'tell 3', 'p1-v1-tell-4': 'tell 4', 'p1-v1-strike-1': 'the strike'}
# THE NEAR BOOT, heel to toe in px of the key, READ BY MY EYE on the grid of the head strip (my report of Dec 5, 2026,
# 11:54 AM MT; STATED, coarser than the helm: a boot turns). Not a measure of a script; two of the tell's four are read.
BOOT = {'p1-open-1': 91, 'p1-v1-strike-1': 90, 'p1-v1-tell-1': 105, 'p1-v1-tell-3': 113}
BOOT_OF = ['p1-open-1', 'p1-v1-strike-1']                       # the boots the tell's are held against
# the sheet's own picks (PICKS, mine), no number of the game
CELL_PAD_L, CELL_ABOVE_L, CELL_BELOW_L = 0.05, 3.5, 0.15         # a cell: the room beside the widest key, over and under the anchor
HEAD_ROOM_L = 0.05                                               # the floor kept over a figure's top; over that the cell is left dark (the sheet's bytes)
FLOOR_AT = (40, 640)                                             # the cells' piece of floor: its top left on the still, clear of the knight and of the bar
HEIGHT_SLACK_PX = 2                                              # px of the key: a resized picture's height is a whole number
BIG = 3
M, GAP, APART = 28, 18, 40
DARK = (24, 24, 28)


def stop(why):
    print('NOT PROVEN: ' + why); sys.exit(1)


def measure(heads, spec):
    """(the phase's middle width and height, each tell key's share, each sheet's `over`), from heads.json alone"""
    order = next(p['keys'] for p in heads['order'] if p['phase'] == PHASE)
    counted = [k for k in order if k not in heads.get('apart', {})]
    wide = lambda k: heads['boxes'][k][2] - heads['boxes'][k][0]
    tall = lambda k: heads['boxes'][k][3] - heads['boxes'][k][1]
    mw, mh = statistics.median(wide(k) for k in counted), statistics.median(tall(k) for k in counted)
    share = {k: ((wide(k) / mw) * (tall(k) / mh)) ** 0.5 for k in TELL}
    sheets = {}
    for sheet, sh in spec['sheets'].items():
        mine = [k for k in sh['figures'] if k in TELL]
        if mine: sheets[sheet] = dict(keys=mine, over=round(statistics.median(share[k] for k in mine), 3))
    if sorted(k for s in sheets.values() for k in s['keys']) != sorted(TELL): stop('the tell\'s keys are not each on one sheet')
    for sheet in sheets:
        if sheet in spec.get('headOver', {}): stop(f'keys.json holds a headOver for {sheet} already: this sheet is the trial before the cut')
    return mw, mh, len(counted), share, sheets


def trial_cut(spec, sheets):
    """the keys and edge frames of the tell, cut by cut-keys.py and derive.py as they lie, in a thrown-away folder"""
    tmp = tempfile.mkdtemp(prefix='vane-cure1-')
    try:
        t = json.loads(json.dumps(spec))
        for sheet, s in sheets.items():
            t.setdefault('headOver', {})[sheet] = {'over': s['over'], 'say': 'a trial of cure1-sheet.py'}
        json.dump(t, open(os.path.join(tmp, 'keys.json'), 'w'), indent=1)
        for sub in ('original', 'passed-in'): os.symlink(os.path.join(HERE, sub), os.path.join(tmp, sub))
        shutil.copy(os.path.join(HERE, 'part.json'), os.path.join(tmp, 'part.json'))
        cut = load('cut_keys', os.path.join(HERE, 'cut-keys.py')); cut.HERE = tmp
        said = io.StringIO()
        try:
            with contextlib.redirect_stdout(said): cut.main()
        except SystemExit as e:
            if e.code: stop('cut-keys.py did not cut the trial: ' + said.getvalue()[-300:])
        index = json.load(open(os.path.join(tmp, 'keys', 'index.json')))
        real = json.load(open(os.path.join(HERE, 'keys', 'index.json')))
        if sorted(index['keys']) != sorted(real['keys']): stop('the trial cut other keys than the part holds')
        same = 0
        for n in sorted(index['keys']):
            a = np.asarray(Image.open(os.path.join(tmp, 'keys', n + '.png')).convert('RGBA'))
            if n in TELL: continue
            if not np.array_equal(a, np.asarray(Image.open(os.path.join(HERE, 'keys', n + '.png')).convert('RGBA'))): stop(f'the trial moved {n}, a key of another sheet')
            same += 1
            _removes_nothing(os.path.join(tmp, 'keys', n + '.png'))
        der = load('derive', os.path.join(HERE, 'derive.py')); der.HERE = tmp
        with contextlib.redirect_stdout(said): der.main()
        keys = {n: Image.open(os.path.join(tmp, 'keys', n + '.png')).convert('RGBA').copy() for n in TELL}
        edges = {n: Image.open(os.path.join(tmp, 'edge', n + '.png')).convert('RGBA').copy() for n in TELL}
        return keys, edges, {n: index['keys'][n] for n in TELL}, same
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def main():
    if len(sys.argv) != 2: raise SystemExit(__doc__)
    tree = sys.argv[1]
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    cv = spec['canvas']
    heads = json.load(open(os.path.join(HERE, 'heads.json')))
    part = json.load(open(os.path.join(HERE, 'part.json')))
    real = json.load(open(os.path.join(HERE, 'keys', 'index.json')))['keys']
    mw, mh, counted, share, sheets = measure(heads, spec)
    over = {k: s['over'] for s in sheets.values() for k in s['keys']}
    t_keys, t_edges, t_index, same = trial_cut(spec, sheets)
    fl = json.load(open(os.path.join(ROOT, FOX)))['floors'][WINDOW]
    facts = json.load(open(os.path.join(ROOT, fl['facts'])))
    g = glob.glob(os.path.join(ROOT, fl['still'], '*.png'))
    if len(g) != 1: stop(f'{len(g)} stills')
    if facts.get('secondRideEqual') is not True: stop('the ride was not found equal on a second ride')
    still = Image.open(g[0]).convert('RGB')
    per = still.width / facts['floor']['view']['w']
    f = per * part['size']['L'] / part['size']['px']

    def laid(key, edge):
        """(the key with its edge over it, trimmed; px from its left edge to the anchor's column; px of the anchor's line over its lowest paint)"""
        both = key.copy(); both.alpha_composite(edge)
        a = np.asarray(both)[..., 3] > LS.ALPHA_MIN; ys, xs = np.where(a)
        x0, y0, x1, y1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
        return both.crop((x0, y0, x1, y1)), cv['footX'] - x0, y1 - cv['footY']

    def paint(key):
        ys, xs = np.where(np.asarray(key)[..., 3] > LS.ALPHA_MIN)
        return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1

    figs, sizes = {}, {}
    for n in CLIP:
        key = Image.open(os.path.join(HERE, 'keys', n + '.png')).convert('RGBA'); edge = Image.open(os.path.join(HERE, 'edge', n + '.png')).convert('RGBA')
        figs[n] = laid(key, edge)
        if n in TELL:
            tk = t_keys[n]
            if np.array_equal(np.asarray(tk), np.asarray(key)): stop(f'{n} of the trial is the key itself')
            a, b = paint(key), paint(tk)
            if a[3] != b[3]: stop(f'{n} of the trial stands on another row ({b[3]} for {a[3]})')
            if abs((b[3] - b[1]) - (a[3] - a[1]) / over[n]) > HEIGHT_SLACK_PX: stop(f'{n} of the trial is {b[3] - b[1]} px tall; the key {a[3] - a[1]} over {over[n]} is not that')
            sizes[n] = dict(key=[a[2] - a[0], a[3] - a[1]], trial=[b[2] - b[0], b[3] - b[1]], factor=[real[n]['factor'], t_index[n]['factor']])
            figs['cut:' + n] = laid(tk, t_edges[n])
    small = {n: LS.scaled(figs[n][0], f) for n in figs}
    left_px = max(figs[n][1] * f for n in figs) + CELL_PAD_L * per
    right_px = max(small[n].width - figs[n][1] * f for n in figs) + CELL_PAD_L * per
    cw, ch = round(left_px + right_px), round((CELL_ABOVE_L + CELL_BELOW_L) * per)
    if FLOOR_AT[0] + cw > still.width or FLOOR_AT[1] + ch > still.height: stop('the cells\' piece of floor leaves the still')

    def cell(n):
        c = still.crop((FLOOR_AT[0], FLOOR_AT[1], FLOOR_AT[0] + cw, FLOOR_AT[1] + ch))
        im, to_anchor, under = figs[n]; sm = small[n]
        px, py = round(left_px - to_anchor * f), round(CELL_ABOVE_L * per + under * f - sm.height)
        if px < 0 or py < 0 or px + sm.width > cw or py + sm.height > ch: stop(f'{n} leaves its cell')
        c.paste(sm, (px, py), sm)
        return c
    if max((figs[n][0].height - figs[n][2]) * f for n in figs) > CELL_ABOVE_L * per: stop('a figure is taller than its cell')
    order_is = CLIP; order_cut = ['cut:' + n if n in TELL else n for n in CLIP]
    cells_is = [cell(n) for n in order_is]; cells_cut = [cell(n) for n in order_cut]
    for i, n in enumerate(CLIP):
        eq = np.array_equal(np.asarray(cells_is[i]), np.asarray(cells_cut[i]))
        if n in TELL and eq: stop(f'the two strips are equal in cell {i + 1} ({n})')
        if n not in TELL and not eq: stop(f'the two strips are not equal in cell {i + 1} ({n})')
    top_of = max((figs[n][0].height - figs[n][2]) * f for n in figs)      # one head room for the two strips, so that the dark is no difference between them

    def strip(cs, times):
        s = Image.new('RGB', (cw * times * len(cs) + (len(cs) - 1) * 6, ch * times), DARK); x = 0
        top = round(CELL_ABOVE_L * per - top_of - HEAD_ROOM_L * per)
        for c in cs:
            c = c.copy()
            if top > 0: c.paste(DARK, (0, 0, cw, top))
            s.paste(c.resize((cw * times, ch * times), Image.NEAREST), (x, 0)); x += cw * times + 6
        return s

    # the helm's box at the game's size, as it is and after the cut, beside the phase's middle; the boot likewise
    helm = {}
    for n in TELL:
        b = heads['boxes'][n]; w, h = b[2] - b[0], b[3] - b[1]
        helm[n] = dict(asItIs=[round(w * f, 1), round(h * f, 1)], cut=[round(w * f / over[n], 1), round(h * f / over[n], 1)], share=round(share[n], 3), over=over[n], shareAfter=round(share[n] / over[n], 3))
    middle = [round(mw * f, 1), round(mh * f, 1)]
    boot_mid = statistics.mean(BOOT[k] for k in BOOT_OF)
    boot = {n: dict(asItIs=BOOT[n], cut=round(BOOT[n] / over[n], 1), overTheOthers=round(BOOT[n] / boot_mid, 3), afterOverTheOthers=round(BOOT[n] / over[n] / boot_mid, 3)) for n in TELL if n in BOOT}

    small_is, small_cut = strip(cells_is, 1), strip(cells_cut, 1)
    both_small = Image.new('RGB', (small_is.width + APART + small_cut.width, small_is.height), DARK); both_small.paste(small_is, (0, 0)); both_small.paste(small_cut, (small_is.width + APART, 0))
    big_is, big_cut = strip(cells_is, BIG), strip(cells_cut, BIG)
    f_t, f_h, f_b, f_s = (ImageFont.truetype(LS.BOLD, 30), ImageFont.truetype(LS.BOLD, 20), ImageFont.truetype(LS.FONT, 18), ImageFont.truetype(LS.FONT, 15))
    wide = 2 * M + max(big_is.width, both_small.width)
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    says = [
        "MY PICK OF 11:54 AM MT on the head strip, cure 1: the sweep's tell of Phase I swells (its helms stand over the phase's middle), and in it the boot is larger with the helm, so the WHOLE FIGURE is drawn larger: cut its sheets' keys "
        "smaller about the foot by the head's measure, by code, no take, and lay it on ONE sheet beside the keys as they are BEFORE anything is cut. THIS SHEET IS THAT TRIAL: no key and no edge frame of the part is changed.",
        f"THE MEASURE (heads.json, the helm's box read by my eye, STATED; nothing of it typed in the script). Phase I's middle over its {counted} counted keys: {middle[0]} x {middle[1]} px of the game. A key's share: the root of its width over the "
        "middle's times its height over the middle's. " + ' '.join(f"{WORDS[n]}: {helm[n]['asItIs'][0]} x {helm[n]['asItIs'][1]}, share {helm[n]['share']:.3f}; cut {helm[n]['cut'][0]} x {helm[n]['cut'][1]}, share {helm[n]['shareAfter']:.3f}." for n in TELL)
        + " ONE FACTOR A SHEET (cut-keys.py cuts a sheet by one factor): " + '; '.join(f"{sheet} ({', '.join(WORDS[k] for k in s['keys'])}) over {s['over']}" for sheet, s in sheets.items()) + ", the median share of its keys.",
        "THE BOOT, the second reading (the near boot heel to toe, px of the key, my eye, STATED and coarser; read on two of the four): the opening and the strike " + ' and '.join(str(BOOT[k]) for k in BOOT_OF) + "; "
        + '; '.join(f"{WORDS[n]} {boot[n]['asItIs']} ({boot[n]['overTheOthers']:.2f} of the others), cut {boot[n]['cut']} ({boot[n]['afterOverTheOthers']:.2f})" for n in boot) + ".",
        SEEN,
    ]
    foot_w = [f"The floor is the game's own page (npm run view) on step {facts['floor']['step']} of my ride of {facts['level']}, seed {facts['seed']}; the replay came equal on a second ride. Vane is laid by this script, each key with its own "
              f"frame of edge/ over it as the code lays the dark edge, at the part's one factor ({per:.0f} px a L; a px of a key is {f:.3f} px here): the game does not draw the lord yet, so nothing of the game moves him and no rate of the "
              f"clip is typed. The trial's keys and edge frames are cut by cut-keys.py and derive.py as they lie, in a thrown-away folder whose keys.json holds the two headOver rows; proven before writing: the {same} keys of the other sheets came "
              "out of that cut pixel for pixel as they lie in keys/; each trial key differs from its key, stands on the same row and is the key's height over its sheet's factor; the two strips are equal in the guard's and the strike's cells and "
              "differ in the tell's four. The floor over the tallest figure's head room is left dark to keep the sheet under the proof's limit.",
              f"Tree: {tree}. {LS.STATUS}"]
    title = LS.wrap(probe, "Dusk Knight: Castellan Vane Phase I, the sweep's tell as it is and cut smaller by code by the helm's measure; a trial, nothing cut, no take. Wide window, 100 and 300 percent", f_t, wide - 2 * M)
    says_l = [l for para in says for l in LS.wrap(probe, para, f_b, wide - 2 * M) + ['']]
    foot_l = [l for para in foot_w for l in LS.wrap(probe, para, f_s, wide - 2 * M)]
    order_say = ', '.join(WORDS[n] for n in CLIP)
    order_cut_say = ', '.join(WORDS[n].upper() + f' OVER {over[n]}' if n in TELL else WORDS[n] for n in CLIP)
    blocks = [(f"100 percent ({per:.0f} px a L). Left: the keys AS THEY ARE. Right: the tell's four CUT SMALLER. The order: {order_say}", both_small),
              (f"AS THEY ARE, {BIG * 100} percent, no smoothing: {order_say}", big_is),
              (f"THE TELL CUT SMALLER, {BIG * 100} percent, no smoothing: {order_cut_say}", big_cut)]
    high = M + len(title) * 38 + 8 + len(says_l) * 24 + sum(26 + b[1].height + GAP for b in blocks) + len(foot_l) * 20 + M
    s = Image.new('RGB', (wide, high), DARK); d = ImageDraw.Draw(s)
    y = M
    for l in title: d.text((M, y), l, font=f_t, fill=(255, 255, 255)); y += 38
    y += 8
    for l in says_l: d.text((M, y), l, font=f_b, fill=(232, 232, 232)); y += 24
    for label, pic in blocks:
        d.text((M, y), label, font=f_h, fill=(255, 214, 120)); s.paste(pic, (M, y + 26)); y += 26 + pic.height + GAP
    for l in foot_l: d.text((M, y), l, font=f_s, fill=(210, 210, 210)); y += 20
    out = os.path.join(HERE, 'proof'); os.makedirs(out, exist_ok=True)
    what = "Castellan Vane Phase I, the sweep's tell as it is and cut smaller by code by the helm's measure, a trial, wide window at 100 and 300 percent"
    name = f"Dusk Knight - {what} - {wide}x{high}.jpg"
    for old in glob.glob(os.path.join(out, f"Dusk Knight - {what} - *")): _removes_nothing(old)
    s.save(os.path.join(out, name), quality=LS.QUALITY, optimize=True, progressive=True)
    size = os.path.getsize(os.path.join(out, name))
    if size > LS.MOST: _removes_nothing(os.path.join(out, name)); stop(f'{name} is over the proof\'s limit ({size} B)')
    rec = dict(made_by='cure1-sheet.py', trial=True, tree=tree, window=WINDOW, pxPerL=round(per, 3), keyToGame=round(f, 5), clip=CLIP, tell=TELL, cellPx=[cw, ch],
               measure=dict(what="the helm's box of heads.json (my eye, STATED), px of the game [width, height]; a key's share is the root of width over the middle's times height over the middle's", phase=PHASE, countedKeys=counted, middle=middle, keys=helm),
               sheets=sheets,
               boot=dict(what='the near boot heel to toe, px of the key, my eye (STATED); the others are ' + ', '.join(BOOT_OF), others={k: BOOT[k] for k in BOOT_OF}, keys=boot),
               paintPx=dict(what="the box of each key's paint [width, height] in px of the key, and the cut's factor, as it is and in the trial", keys=sizes),
               otherKeysEqual=same, floor=dict(step=facts['floor']['step'], seed=facts['seed'], level=facts['level']), sheet=dict(file=name, bytes=size))
    json.dump(rec, open(os.path.join(out, 'cure1-sheet.json'), 'w'), indent=1)
    print('written', name, size, 'B')
    for n in TELL: print(f"  {WORDS[n]:8s} helm {helm[n]['asItIs']} share {helm[n]['share']:.3f}  over {over[n]}  cut {helm[n]['cut']} share {helm[n]['shareAfter']:.3f}   paint {sizes[n]['key']} to {sizes[n]['trial']}")
    for n in boot: print(f"  {WORDS[n]:8s} boot {boot[n]}")


# what I saw on the sheet at full size (my eye: STATED), by the kinds of kit/FAULTS.md
SEEN = ("WHAT I SAW at 100 and at 300 percent (my eye, STATED; the kinds of kit/FAULTS.md). AS THEY ARE, flicker or pop: he swells as the tell begins. Tell 1 stands larger than the guard beside it (helm, shoulders, boots), tells 2 to 4 "
        "hold that size, and the strike is the guard's man again; at 100 percent I see it without looking for it. CUT SMALLER, the four read as the guard's and the strike's man: the swell is gone going in and coming out. No softness "
        "is added: the keys are cut from the tool's sheet by a smaller factor, not made smaller a second time. WHAT THE CUT COSTS. (1) Does not match: THE HALBERD IS CUT WITH HIM. Laid along a rule on the 300 percent strips (my eye, "
        "coarse) it is about 181 px of the game long in the guard, about 171 in tell 2 as it is and about 155 cut: the tool drew the man larger and the halberd no longer, so through the cut tell the weapon is about a seventh "
        "shorter than the guard's, and longer again in the strike. At 100 percent I see that only when I look for it. (2) Tell 1's helm comes a little under the middle (its share after the cut is under 1: one factor a sheet, and its helm "
        "was the least swollen of its sheet). (3) Tell 3's boot stays large by my reading: its sheet is cut by its helm and the boot asks more. MY PICK: cut it by code (two rows of keys.json `headOver`), no take: the man changing "
        "size is met in every sweep of Phase I; the shorter halberd of the tell a row of the look list.")

if __name__ == '__main__':
    main()
