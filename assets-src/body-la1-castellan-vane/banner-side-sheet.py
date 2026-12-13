#!/usr/bin/env python3
"""CASTELLAN VANE, THE BANNER'S TWO MIRRORED KEYS PAINTED ANEW, THE CLIP BESIDE THE CLIP IT REPLACES (the lead's kp21
of Dec 10, 2026, 4:45 AM MT: `under the guard each cure is a working picture, shown on a sheet beside the picture it
replaces, and called finished by no one before the look sample is approved`). Rows O1670, O1702 and O1653 (2).

  python3 assets-src/body-la1-castellan-vane/banner-side-sheet.py "<the tree's words>"
      from the repo's root, after cut-keys.py, make-part.py and derive.py

The Banner's clip of Phase II is laid twice in the order the fight plays it: THE KEYS AS THEY WERE, read by
`git show` from WAS (the hand-in this cure stands over, where the cut mirrored tell 2 and the strike), and the keys
as cut. Each is laid with its own frame of edge/ over it, as the code lays the dark edge, at the part's one factor
for the wide window. THE GROUND IS A FLAT COLOUR, a pick of this sheet (GROUND): no floor of the game and no still
of the game; the game's own stills wait for the pack of these keys.

IT PROVES BEFORE IT WRITES, and stops with `NOT PROVEN` where one does not hold:
  - each key keys.json names as painted anew differs from the key of WAS, and the cut's index marks it mirrored no
    more; every other key of the clip is the key of WAS, pixel for pixel;
  - on the sheet, a cell of a changed key differs between the two states and a cell of an unchanged key is one
    picture in both; the two close looks of a changed head differ.
A PROBE OF MINE (STATED; tests/world/rider/vane-mirror.test.ts holds the strike's pole against the row passed in):
the length of the planted halberd in each key of the clip, from the highest paint in the figure's rightmost POLE_PX
columns down to the foot's line, as it was and as cut. (cut-keys.py reads the strike's pole in a share of the
figure's breadth; a share is too narrow for the narrow keys of this clip, so the probe counts columns.)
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
_s = importlib.util.spec_from_file_location('look_sheet', os.path.join(ROOT, 'assets-src/body-la1-warhorn-herald/look-sheet.py'))
LS = importlib.util.module_from_spec(_s); _s.loader.exec_module(LS)
_c = importlib.util.spec_from_file_location('cut_keys', os.path.join(HERE, 'cut-keys.py'))
CK = importlib.util.module_from_spec(_c); _c.loader.exec_module(CK)
WAS = '9b52cb980ebe93145d48b4aa8840c95d6e3b46b2'            # the hand-in this cure stands over: its keys are the keys as they were
CLIP = ['p2-v6-tell-1', 'p2-v6-tell-2', 'p2-v6-tell-3', 'p2-v6-tell-4', 'p2-v6-strike-1', 'p2-v6-rec-1']      # the order the fight plays them (keys.json's clips)
CLOSE = ['p2-v6-tell-1', 'p2-v6-tell-2', 'p2-v6-tell-3', 'p2-v6-tell-4', 'p2-v6-strike-1']                     # the keys shown again at the close look
WORDS = {'p2-v6-tell-1': 'tell 1', 'p2-v6-tell-2': 'tell 2', 'p2-v6-tell-3': 'tell 3', 'p2-v6-tell-4': 'tell 4', 'p2-v6-strike-1': 'the strike', 'p2-v6-rec-1': 'the recovery'}
PX_FROM = 'head-strip.json'                                 # proof/: the px a L of the wide window as head-strip.py read it off the game's own still; not typed here
# the sheet's own picks (PICKS, mine), no number of the game
GROUND = (104, 98, 92)             # the flat ground under every figure
CELL_PAD, CELL_UNDER = 8, 8        # px of the game beside the widest figure and under the anchor's line
BIG = 3                            # the close look, nearest pixel
HEAD_PAD = 46                      # px of the key round the head's two boxes in the head's close look
HEAD_BIG = 8                       # the head at the size of the game, each px drawn this many times, nearest pixel
POLE_PX = 110                      # the probe: the planted halberd's top is the highest paint in this many of the figure's rightmost columns, px of the key (its head is about as broad)
KEY_BIG = 2                        # the head's own pixels of the key, each drawn this many times, nearest pixel
M, GAP, APART = 28, 18, 40
DARK = (24, 24, 28)
TICK = (255, 214, 120)


def stop(why):
    print('NOT PROVEN: ' + why); sys.exit(1)


def main():
    if len(sys.argv) != 2: raise SystemExit(__doc__)
    tree = sys.argv[1]
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    cv = spec['canvas']
    ix = json.load(open(os.path.join(HERE, 'keys', 'index.json')))
    index = ix['keys']
    part = json.load(open(os.path.join(HERE, 'part.json')))
    heads = json.load(open(os.path.join(HERE, 'heads.json')))
    strip_rec = json.load(open(os.path.join(HERE, 'proof', PX_FROM)))
    if strip_rec['window'] != 'wide': stop(f'{PX_FROM} is not of the wide window')
    per = strip_rec['pxPerL']
    f = per * part['size']['L'] / part['size']['px']

    def show(rel):
        return subprocess.run(['git', '-C', ROOT, 'show', f'{WAS}:{os.path.relpath(os.path.join(HERE, rel), ROOT)}'], capture_output=True, check=True).stdout
    was = lambda sub, n: Image.open(io.BytesIO(show(f'{sub}/{n}.png'))).convert('RGBA')
    now = lambda sub, n: Image.open(os.path.join(HERE, sub, n + '.png')).convert('RGBA')
    px = lambda im: np.asarray(im)
    heads_was = json.loads(show('heads.json'))['boxes']
    index_was = json.loads(show('keys/index.json'))['keys']

    changed = list(spec['mirrored']['paintedAnew'])
    for n in changed:
        if n not in CLIP: stop(f'{n} is painted anew and is no key of this clip')
        if index[n].get('mirrored'): stop(f'{n} is painted anew and the index marks it mirrored')
        if not index_was[n].get('mirrored'): stop(f'{n} was not mirrored in {WAS[:8]}')
    for n in CLIP:
        same = np.array_equal(px(was('keys', n)), px(now('keys', n)))
        if n in changed and same: stop(f'{n} as cut is the key as it was')
        if n not in changed and not same: stop(f'{n} is not the key of {WAS[:8]}, and this cure does not name it')

    def laid(key, edge):
        both = key.copy(); both.alpha_composite(edge)
        a = px(both)[..., 3] > LS.ALPHA_MIN; ys, xs = np.where(a)
        x0, y0, x1, y1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
        return both.crop((x0, y0, x1, y1)), cv['footX'] - x0, y1 - cv['footY']
    figs = {}
    for n in CLIP:
        figs['was:' + n] = laid(was('keys', n), was('edge', n)); figs[n] = laid(now('keys', n), now('edge', n))
    small = {n: LS.scaled(figs[n][0], f) for n in figs}
    left_px = max(figs[n][1] * f for n in figs) + CELL_PAD
    right_px = max(small[n].width - figs[n][1] * f for n in figs) + CELL_PAD
    above = max((figs[n][0].height - figs[n][2]) * f for n in figs) + CELL_PAD
    cw, ch = round(left_px + right_px), round(above + CELL_UNDER)

    def cell(n):
        c = Image.new('RGB', (cw, ch), GROUND)
        im, to_anchor, under = figs[n]; sm = small[n]
        x, y = round(left_px - to_anchor * f), round(above + under * f - sm.height)
        if x < 0 or y < 0 or x + sm.width > cw or y + sm.height > ch: stop(f'{n} leaves its cell')
        c.paste(sm, (x, y), sm)
        return c
    cells = {n: cell(n) for n in figs}
    for n in CLIP:
        same = np.array_equal(px(cells[n]), px(cells['was:' + n]))
        if n in changed and same: stop(f'the two states are one picture in the cell of {n}')
        if n not in changed and not same: stop(f'the two states differ in the cell of {n}, a key this cure does not change')

    def strip(order, times):
        gap = 6
        s = Image.new('RGB', ((cw * times + gap) * len(order) - gap, ch * times + 10), DARK); d = ImageDraw.Draw(s); x = 0
        for n in order:
            s.paste(cells[n].resize((cw * times, ch * times), Image.NEAREST), (x, 0))
            ax = x + round(left_px * times); d.line([(ax, ch * times + 1), (ax, ch * times + 9)], fill=TICK, width=max(1, times))     # the anchor's column, under the cell
            x += cw * times + gap
        return s

    # the head's close look: one window of the key round both boxes of a changed head (as it was, as cut), and the same window of the tell beside it
    def head_look(key, edge, win):
        x0, y0, x1, y1 = win
        both = key.copy(); both.alpha_composite(edge)
        c = Image.new('RGBA', (x1 - x0, y1 - y0), GROUND + (255,)); c.alpha_composite(both.crop(win))
        sm = LS.scaled(both.crop(win), f); g = Image.new('RGB', sm.size, GROUND); g.paste(sm, (0, 0), sm)
        return g.resize((g.width * HEAD_BIG, g.height * HEAD_BIG), Image.NEAREST), c.convert('RGB').resize((c.width * KEY_BIG, c.height * KEY_BIG), Image.NEAREST)
    def window(boxes):
        return (min(b[0] for b in boxes) - HEAD_PAD, min(b[1] for b in boxes) - HEAD_PAD, max(b[2] for b in boxes) + HEAD_PAD, max(b[3] for b in boxes) + HEAD_PAD)
    looks_game, looks_key = [], []
    for n in changed:
        win = window([heads_was[n], heads['boxes'][n]])
        a, b = head_look(was('keys', n), was('edge', n), win), head_look(now('keys', n), now('edge', n), win)
        for p, q in zip(a, b):
            if np.array_equal(px(p), px(q)): stop(f'the two close looks of the head of {n} are one picture')
        looks_game += [(f'{WORDS[n]} AS IT WAS', a[0]), (f'{WORDS[n]} AS CUT', b[0])]
        looks_key += [(f'{WORDS[n]} AS IT WAS', a[1]), (f'{WORDS[n]} AS CUT', b[1])]
    ref = 'p2-v6-tell-4'
    r = head_look(now('keys', ref), now('edge', ref), window([heads['boxes'][ref]]))
    looks_game.append((f'{WORDS[ref]}, not changed', r[0])); looks_key.append((f'{WORDS[ref]}, not changed', r[1]))

    def beside(pairs, f_l):
        w = sum(p[1].width for p in pairs) + APART * (len(pairs) - 1); h = max(p[1].height for p in pairs) + 24
        s = Image.new('RGB', (w, h), DARK); d = ImageDraw.Draw(s); x = 0
        for label, pic in pairs:
            d.text((x, 0), label, font=f_l, fill=(232, 232, 232)); s.paste(pic, (x, 24)); x += pic.width + APART
        return s

    # the probe: the planted halberd's length in each key, px of the key
    boxed = lambda im, b: im.crop((b[0], b[1], b[0] + b[2], b[1] + b[3]))        # the figure in its box of the cut's index, as the cut reads a pole
    def pole(im):
        a = px(im)[..., 3] > CK.ALPHA_MIN
        rows = np.where(a[:, -POLE_PX:].any(1))[0]
        return int(a.shape[0] - rows[0]) if len(rows) else 0
    poles = {n: dict(was=pole(boxed(was('keys', n), index_was[n]['box'])), cut=pole(boxed(now('keys', n), index[n]['box']))) for n in CLIP if n != 'p2-v6-rec-1'}
    if not all(p['was'] and p['cut'] for p in poles.values()): stop('a key of the clip holds no pole at its right')
    box = lambda b: f'{b[2] - b[0]} by {b[3] - b[1]}'
    helms = {n: dict(was=box(heads_was[n]), cut=box(heads['boxes'][n])) for n in CLIP if n != 'p2-v6-rec-1'}

    f_t, f_h, f_b, f_s = (ImageFont.truetype(LS.BOLD, 30), ImageFont.truetype(LS.BOLD, 20), ImageFont.truetype(LS.FONT, 18), ImageFont.truetype(LS.FONT, 15))
    order = lambda keys, state: [('was:' + n if state == 'was' else n) for n in keys]
    names = lambda keys: ', '.join(WORDS[n].upper() if n in changed else WORDS[n] for n in keys)
    yard = ix['yardsticks']
    sheet_of = lambda n: index[n]['sheet'].replace('original/', '')
    blocks = [
        (f"The Banner's clip at 100 percent ({per:.0f} px a L), in the order the fight plays it: {names(CLIP)}. The tick under a cell is his anchor's column",
         beside([('AS IT WAS (tell 2 and the strike mirrored by the cut)', strip(order(CLIP, 'was'), 1)), ('AS CUT (painted anew, no key mirrored)', strip(order(CLIP, 'cut'), 1))], f_b)),
        (f"AS IT WAS, {BIG * 100} percent, no smoothing: {names(CLOSE)}", strip(order(CLOSE, 'was'), BIG)),
        (f"AS CUT, {BIG * 100} percent, no smoothing: {names(CLOSE)}", strip(order(CLOSE, 'cut'), BIG)),
        (f"THE HEADS at the size of the game, each px drawn {HEAD_BIG} times, no smoothing", beside(looks_game, f_b)),
        (f"THE HEADS, the key's own pixels each drawn {KEY_BIG} times (a px of the key is {f:.3f} px of the game)", beside(looks_key, f_b)),
    ]
    wide = 2 * M + max(b[1].width for b in blocks)
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    pole_say = '; '.join(f"{WORDS[n]} {poles[n]['cut']}" + (f" (it was {poles[n]['was']})" if n in changed else '') for n in poles)
    helm_say = '; '.join(f"{WORDS[n]} {helms[n]['cut']}" + (f" (it was {helms[n]['was']})" if n in changed else '') for n in helms)
    ys2 = yard[sheet_of('p2-v6-strike-1')]
    says = [
        "THE ORDER (the lead's kp21, Dec 10, 2026, 4:45 AM MT): `They are cures of faults you named yourself for the look list of Phase 3: under the guard each cure is a working picture, shown on a sheet beside the picture it "
        "replaces, and called finished by no one before the look sample is approved.` ROWS O1670, O1702 and O1653 (2): since Dec 5 the cut mirrored tell 2 and the strike so that the halberd stays on our right through the clip; "
        "mirrored, his face turned away from the way he faces, the helm's light fell from the other side and the two helms stood small beside the clip's others. TWO TAKES, both kept, each for one key. These are working pictures.",
        f"TELL 2 is cut from {sheet_of('p2-v6-tell-2')}: the clip's tell 1, tell 2, strike and tell 4 passed in as they lay, the tool asked to turn the two heads in the middle to our right and paint their helms as large as the "
        f"helms at the ends; it turned tell 2's and left the strike's. THE STRIKE is cut from {sheet_of('p2-v6-strike-1')}: its own head cut out BY CODE, turned left for right and laid back larger, the tool asked to mend the join "
        f"alone. That take drew his legs taller and his body no broader (the body's fit read {ys2['bodyFit']} of the size passed in, the halberd {ys2['poleDrawn']} px against {ys2['polePassedIn']}), so the strike is cut by its "
        "halberd's length (keys.json, `sizeBy: pole`): the halberd is as long as it was in the key passed in. No key is mirrored by the cut any more.",
        f"A PROBE OF MINE (STATED), px of the key. The planted halberd's length: {pole_say}. The helm's box by heads.json, read by my eye, breadth by height: {helm_say}.",
        SEEN,
    ]
    foot_w = [f"Laid by this script, no still of the game: each key with its own frame of edge/ over it at the part's one factor for the wide window ({per:.0f} px a L, as head-strip.py read it off the game's own still: "
              f"proof/head-strip.json), on a flat ground that is a pick and no floor of the game. The keys as they were are read by git from {WAS[:8]}. Proven before writing: tell 2 and the strike as cut differ from that "
              "commit's keys and the index marks neither mirrored; tell 1, tell 3, tell 4 and the recovery are that commit's keys, pixel for pixel; a cell of a changed key differs between the two states and a cell of an "
              "unchanged key is one picture; the close looks of each changed head differ. NOT RUN: the game's own stills of these keys; they wait for the pack.",
              f"Tree: {tree}. {LS.STATUS}"]
    what = "Castellan Vane Phase II, the Banner's tell 2 and strike painted anew facing our right and mirrored no more, as it was and as cut, wide window at 100 and 300 percent"
    title = LS.wrap(probe, "Dusk Knight: " + what + ". WORKING PICTURES, not approved.", f_t, wide - 2 * M)
    says_l = [l for para in says for l in LS.wrap(probe, para, f_b, wide - 2 * M) + ['']]
    foot_l = [l for para in foot_w for l in LS.wrap(probe, para, f_s, wide - 2 * M)]
    high = M + len(title) * 38 + 8 + len(says_l) * 24 + sum(26 + b[1].height + GAP for b in blocks) + len(foot_l) * 20 + M
    s = Image.new('RGB', (wide, high), DARK); d = ImageDraw.Draw(s)
    y = M
    for l in title: d.text((M, y), l, font=f_t, fill=(255, 255, 255)); y += 38
    y += 8
    for l in says_l: d.text((M, y), l, font=f_b, fill=(232, 232, 232)); y += 24
    for label, pic in blocks:
        d.text((M, y), label, font=f_h, fill=TICK); s.paste(pic, (M, y + 26)); y += 26 + pic.height + GAP
    for l in foot_l: d.text((M, y), l, font=f_s, fill=(210, 210, 210)); y += 20
    out = os.path.join(HERE, 'proof'); os.makedirs(out, exist_ok=True)
    name = f"Dusk Knight - {what} - {wide}x{high}.jpg"
    for old in glob.glob(os.path.join(out, f"Dusk Knight - {what} - *")): _removes_nothing(old)
    s.save(os.path.join(out, name), quality=LS.QUALITY, optimize=True, progressive=True)
    size = os.path.getsize(os.path.join(out, name))
    if size > LS.MOST: _removes_nothing(os.path.join(out, name)); stop(f'{name} is over the proof\'s limit ({size} B)')
    rec = dict(made_by='banner-side-sheet.py', was=WAS, polePx=POLE_PX, tree=tree, window='wide', pxPerL=per, keyToGame=round(f, 3), ground=list(GROUND), changed=changed,
               poles=dict(what='the planted halberd\'s length, the highest paint in the figure\'s rightmost POLE_PX columns down to the foot\'s line, px of the key, as it was and as cut; STATED, a probe', keys=poles),
               helms=dict(what='heads.json\'s boxes, breadth by height, px of the key, as they were and as they are; read by eye, STATED', keys=helms),
               gameStills='NOT RUN: they wait for the pack', sheet=dict(file=name, bytes=size))
    json.dump(rec, open(os.path.join(out, 'banner-side-sheet.json'), 'w'), indent=1); open(os.path.join(out, 'banner-side-sheet.json'), 'a').write('\n')
    print('written', name, size, 'B'); print(' ', pole_say); print(' ', helm_say)


# what I saw on the sheet at full size (my eye: STATED), by the kinds of kit/FAULTS.md
SEEN = ("WHAT I SAW at 100 and at 300 percent (my eye, STATED; the kinds of kit/FAULTS.md). CURED: at 100 percent he looks to our right in all six keys; as it was, in tell 2 and in the strike his face looked to our left, away "
        "from the banner's foe. The tuft is behind his head on our left in both. The two helms no longer stand small in the clip. The strike keeps its head thrown back in the shout. WHAT A FRESH EYE WOULD STILL FAULT, "
        "and this cure does not touch, because the tool was asked to leave the bodies as they lay: flicker or pop: tell 2 and the strike hold another halberd than tells 1, 3 and 4 (a brass collar under the head, a "
        "broader blade, a longer pole: the probe's figures), so the weapon changes at tell 2, back at tell 3 and again at the strike; a leather strap crosses his chest in those two keys alone; their steel is paler and "
        "bluer and its light still falls as the mirror left it below the collar. Does not match: tell 2's helm has no raised comb band and its tuft hangs behind the helm, where tells 1, 3 and 4 wear the band with the "
        "tuft on the crown; at 100 percent I see it only when I look for it. Motion: the strike stands broader in the legs than tell 4 before it, as it did. Blurry where it should be sharp: at 300 percent the strike's "
        "tuft and the back of its helm are softer than tell 4's. A NEW THING OF THIS CUT: the strike is cut by its halberd, so its body stands about a fortieth narrower than it stood (the take drew him no broader and "
        "taller in the leg); I do not see it at 100 percent. NOT FINISHED: no painted look is called finished before Brandon has approved the look sample.")

if __name__ == '__main__':
    main()
