#!/usr/bin/env python3
"""CASTELLAN VANE, THE OPEN RECOVERY'S GASP, THE KEY BESIDE THE KEY IT REPLACES (the lead's kp21 of Dec 10, 2026,
4:45 AM MT: `under the guard each cure is a working picture, shown on a sheet beside the picture it replaces, and
called finished by no one before the look sample is approved`). Row O1650 (1), and with it O1650 (2).

  python3 assets-src/body-la1-castellan-vane/gasp-sheet.py "<the tree's words>"
      from the repo's root, after cut-keys.py, make-part.py and derive.py

The end of Phase III's Gate Thrust is laid in the order the fight plays it (CLIP), with the walk's first key after
it, in three states of the open recovery: THE KEY BEFORE ITS HEAD WAS RETAKEN on Dec 5 (read by `git show` from
FIRST: the head raised, the mouth open, too large), THE KEY AS IT WAS (from WAS, the hand-in this cure stands over:
the walk's head laid on, bowed, the mouth shut, the horn taken out by the cut) and the key AS CUT. Each is laid with
its own frame of edge/ over it, as the code lays the dark edge, at the part's one factor for the wide window. THE
GROUND IS A FLAT COLOUR, a pick of this sheet (GROUND): no floor of the game and no still of the game; the game's
own stills wait for the pack of this key.

IT PROVES BEFORE IT WRITES, and stops with `NOT PROVEN` where one does not hold:
  - the key keys.json names `mended` under `takenOut` differs from the key of WAS and from the key of FIRST; every
    other key of the clip is the key of WAS, pixel for pixel;
  - on the sheet, the cell of the changed key differs between each two of its three states and a cell of an
    unchanged key is one picture in the states it is shown in; the three close looks of the head differ.
A PROBE OF MINE (STATED; tests/world/rider/vane-look-rows.test.ts holds the breadth against the bound): the head's
box by heads.json in the three states and of the walk's two keys, px of the key and px of the game.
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
WAS = '9b52cb980ebe93145d48b4aa8840c95d6e3b46b2'            # the hand-in this cure stands over: its keys are the keys as they were
FIRST = '5e8e19c6506b5751fd132c7212d89e8b36cbab6a'          # the commit that holds the key before its head was retaken (keys.json's `bootsOf` names it for the tell)
FIRST_BOX_FROM = 'proof/head-sheet-p3-thrust-recopen.json'  # the record of Dec 5 that holds that head's box (`was:<key>`) and the bound
CLIP = ['p3-v2-strike-2', 'p3-v2-rec-1', 'p3-v2-recopen-1', 'p3-move-1']      # the order the fight plays them; the walk's first key comes after the recovery
WORDS = {'p3-v2-strike-2': "the strike's last key", 'p3-v2-rec-1': 'the recovery', 'p3-v2-recopen-1': 'the open recovery', 'p3-move-1': "the walk's first key"}
PX_FROM = 'head-strip.json'                                 # proof/: the px a L of the wide window as head-strip.py read it off the game's own still; not typed here
# the sheet's own picks (PICKS, mine), no number of the game
GROUND = (104, 98, 92)             # the flat ground under every figure
CELL_PAD, CELL_UNDER = 8, 8        # px of the game beside the widest figure and under the anchor's line
BIG = 3                            # the close look, nearest pixel
HEAD_PAD = 46                      # px of the key round the head's boxes in the head's close look
HEAD_BIG = 8                       # the head at the size of the game, each px drawn this many times, nearest pixel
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
    day5 = json.load(open(os.path.join(HERE, FIRST_BOX_FROM)))

    def show(sha, rel):
        return subprocess.run(['git', '-C', ROOT, 'show', f'{sha}:{os.path.relpath(os.path.join(HERE, rel), ROOT)}'], capture_output=True, check=True).stdout
    at = lambda sha, sub, n: Image.open(io.BytesIO(show(sha, f'{sub}/{n}.png'))).convert('RGBA')
    now = lambda sub, n: Image.open(os.path.join(HERE, sub, n + '.png')).convert('RGBA')
    px = lambda im: np.asarray(im)
    heads_was = json.loads(show(WAS, 'heads.json'))['boxes']

    changed = list(spec['takenOut']['mended'])
    if len(changed) != 1 or changed[0] not in CLIP: stop('keys.json names not one mended key of this clip')
    key = changed[0]
    if index[key].get('takenOutPx'): stop(f'the cut still clears a place of {key}')
    first_box = day5['heads'].get('was:' + key, {}).get('box')
    if not first_box: stop(f'{FIRST_BOX_FROM} holds no box of {key} as it was before the retake')
    for n in CLIP:
        same = np.array_equal(px(at(WAS, 'keys', n)), px(now('keys', n)))
        if n == key and same: stop(f'{n} as cut is the key as it was')
        if n != key and not same: stop(f'{n} is not the key of {WAS[:8]}, and this cure does not name it')
    if np.array_equal(px(at(FIRST, 'keys', key)), px(now('keys', key))): stop(f'{key} as cut is the key before its head was retaken')

    def laid(k, edge):
        both = k.copy(); both.alpha_composite(edge)
        a = px(both)[..., 3] > LS.ALPHA_MIN; ys, xs = np.where(a)
        x0, y0, x1, y1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
        return both.crop((x0, y0, x1, y1)), cv['footX'] - x0, y1 - cv['footY']
    figs = {n: laid(now('keys', n), now('edge', n)) for n in CLIP}
    figs['was:' + key] = laid(at(WAS, 'keys', key), at(WAS, 'edge', key))
    figs['first:' + key] = laid(at(FIRST, 'keys', key), at(FIRST, 'edge', key))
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
    states = ['first:' + key, 'was:' + key, key]
    for i, a in enumerate(states):
        for b in states[i + 1:]:
            if np.array_equal(px(cells[a]), px(cells[b])): stop(f'two states are one picture in the cell of {key}: {a}, {b}')

    def strip(order, times):
        gap = 6
        s = Image.new('RGB', ((cw * times + gap) * len(order) - gap, ch * times + 10), DARK); d = ImageDraw.Draw(s); x = 0
        for n in order:
            s.paste(cells[n].resize((cw * times, ch * times), Image.NEAREST), (x, 0))
            ax = x + round(left_px * times); d.line([(ax, ch * times + 1), (ax, ch * times + 9)], fill=TICK, width=max(1, times))     # the anchor's column, under the cell
            x += cw * times + gap
        return s
    clip_as = lambda state: [(state if n == key else n) for n in CLIP]       # the unchanged keys are one picture in every state: the same cells are laid

    def head_look(k, edge, win):
        both = k.copy(); both.alpha_composite(edge)
        c = Image.new('RGBA', (win[2] - win[0], win[3] - win[1]), GROUND + (255,)); c.alpha_composite(both.crop(win))
        sm = LS.scaled(both.crop(win), f); g = Image.new('RGB', sm.size, GROUND); g.paste(sm, (0, 0), sm)
        return g.resize((g.width * HEAD_BIG, g.height * HEAD_BIG), Image.NEAREST), c.convert('RGB').resize((c.width * KEY_BIG, c.height * KEY_BIG), Image.NEAREST)
    window = lambda boxes: (min(b[0] for b in boxes) - HEAD_PAD, min(b[1] for b in boxes) - HEAD_PAD, max(b[2] for b in boxes) + HEAD_PAD, max(b[3] for b in boxes) + HEAD_PAD)
    win = window([first_box, heads_was[key], heads['boxes'][key]])
    looks = [('BEFORE THE RETAKE of Dec 5', head_look(at(FIRST, 'keys', key), at(FIRST, 'edge', key), win)),
             ('AS IT WAS (bowed, shut)', head_look(at(WAS, 'keys', key), at(WAS, 'edge', key), win)),
             ('AS CUT', head_look(now('keys', key), now('edge', key), win))]
    for i, a in enumerate(looks):
        for b in looks[i + 1:]:
            for p, q in zip(a[1], b[1]):
                if np.array_equal(px(p), px(q)): stop(f'two close looks of the head of {key} are one picture: {a[0]}, {b[0]}')
    walk = heads['raised']['walk']
    ref = head_look(now('keys', walk[0]), now('edge', walk[0]), window([heads['boxes'][walk[0]]]))
    looks_game = [(l, p[0]) for l, p in looks] + [(f'{WORDS[walk[0]]}, not changed', ref[0])]
    looks_key = [(l, p[1]) for l, p in looks] + [(f'{WORDS[walk[0]]}, not changed', ref[1])]

    def beside(pairs, f_l):
        w = sum(p[1].width for p in pairs) + APART * (len(pairs) - 1); h = max(p[1].height for p in pairs) + 24
        s = Image.new('RGB', (w, h), DARK); d = ImageDraw.Draw(s); x = 0
        for label, pic in pairs:
            d.text((x, 0), label, font=f_l, fill=(232, 232, 232)); s.paste(pic, (x, 24)); x += pic.width + APART
        return s

    # the probe: the head's box, px of the key and px of the game
    broad = lambda b: b[2] - b[0]
    tall = lambda b: b[3] - b[1]
    middle = sum(broad(heads['boxes'][w]) for w in walk) / len(walk)
    bound = day5['bound']
    box_say = lambda b: f"{broad(b)} by {tall(b)} px of the key, {broad(b) * f:.1f} by {tall(b) * f:.1f} px of the game, {broad(b) / middle:.2f} of the walk's middle in breadth"
    probe_rec = {'first': first_box, 'was': heads_was[key], 'cut': heads['boxes'][key], 'walkMiddleBroad': middle, 'bound': bound,
                 'cutOverWalkMiddle': round(broad(heads['boxes'][key]) / middle, 3)}
    if abs(broad(heads['boxes'][key]) / middle - 1) > bound: stop(f'the head of {key} is not within the bound')

    f_t, f_h, f_b, f_s = (ImageFont.truetype(LS.BOLD, 30), ImageFont.truetype(LS.BOLD, 20), ImageFont.truetype(LS.FONT, 18), ImageFont.truetype(LS.FONT, 15))
    names = ', '.join(WORDS[n].upper() if n == key else WORDS[n] for n in CLIP)
    yard = ix['yardsticks'][index[key]['sheet'].replace('original/', '')]
    blocks = [
        (f"The end of the Gate Thrust at 100 percent ({per:.0f} px a L), in the order the fight plays it: {names}. The tick under a cell is his anchor's column",
         beside([('BEFORE THE RETAKE of Dec 5', strip(clip_as('first:' + key), 1)), ('AS IT WAS', strip(clip_as('was:' + key), 1)), ('AS CUT', strip(clip_as(key), 1))], f_b)),
        (f"{BIG * 100} percent, no smoothing: the recovery; THE OPEN RECOVERY before the retake of Dec 5, AS IT WAS and AS CUT; the walk's first key",
         strip(['p3-v2-rec-1', 'first:' + key, 'was:' + key, key, 'p3-move-1'], BIG)),
        (f"THE OPEN RECOVERY'S HEAD at the size of the game, each px drawn {HEAD_BIG} times, no smoothing", beside(looks_game, f_b)),
        (f"THE OPEN RECOVERY'S HEAD, the key's own pixels each drawn {KEY_BIG} times (a px of the key is {f:.3f} px of the game)", beside(looks_key, f_b)),
    ]
    wide = 2 * M + max(b[1].width for b in blocks)
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    says = [
        "THE ORDER (the lead's kp21, Dec 10, 2026, 4:45 AM MT): `They are cures of faults you named yourself for the look list of Phase 3: under the guard each cure is a working picture, shown on a sheet beside the picture it "
        "replaces, and called finished by no one before the look sample is approved.` ROW O1650 (1), my words of Dec 5: `the open recovery's head was raised with the mouth open (the gasp); retaken with the walk's head laid on it "
        "is bowed, mouth shut. CURE: a later repaint of that key's face alone, mouth open, held to the bound`. ONE TAKE, kept. This is a working picture.",
        f"THE KEY is cut from {index[key]['sheet'].replace('original/', '')}: the open recovery passed in twice as it lay, between the walk's two keys, the bowed head taken off whole and the key's OWN RAISED HEAD, as it was painted "
        f"before the retake, laid back smaller BY CODE (head-row.py); the tool asked to mend the join alone. The second figure is the key, cut by the size of its own body: {yard['size']} of the size passed in (the fit agrees "
        f"{yard['agrees']}; its box {yard['boxTall']} tall and {yard['boxBroad']} broad of the passed-in figure's). The take painted the collar and the far shoulder whole beside the beard: the place the cut cleared for row "
        "O1650 (2) is cleared no more (keys.json, `takenOut.mended`).",
        f"A PROBE OF MINE (STATED), the head's box by heads.json, read by my eye. Before the retake: {box_say(first_box)}. As it was: {box_say(heads_was[key])}. AS CUT: {box_say(heads['boxes'][key])}. The walk's two keys: "
        f"{' and '.join(str(broad(heads['boxes'][w])) for w in walk)} px broad, their middle {middle:g}; the bound of the lead's ruling of Dec 5 is {bound * 100:.0f} percent each way.",
        SEEN,
    ]
    foot_w = [f"Laid by this script, no still of the game: each key with its own frame of edge/ over it at the part's one factor for the wide window ({per:.0f} px a L, as head-strip.py read it off the game's own still: "
              f"proof/head-strip.json), on a flat ground that is a pick and no floor of the game. The key as it was is read by git from {WAS[:8]}, the key before its head was retaken from {FIRST[:8]}. Proven before writing: the "
              f"open recovery as cut differs from both; the other keys of the clip are the keys of {WAS[:8]}, pixel for pixel; its cell differs between each two of the three states; the three close looks of the head differ; "
              "its head is within the bound by heads.json's boxes. NOT RUN: the game's own stills of this key; they wait for the pack.",
              f"Tree: {tree}. {LS.STATUS}"]
    what = "Castellan Vane Phase III, the open recovery's gasp, its own raised head laid back within the bound, before the retake, as it was and as cut, wide window at 100 and 300 percent"
    title = LS.wrap(probe, "Dusk Knight: " + what + ". WORKING PICTURE, not approved.", f_t, wide - 2 * M)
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
    rec = dict(made_by='gasp-sheet.py', was=WAS, first=FIRST, tree=tree, window='wide', pxPerL=per, keyToGame=round(f, 3), ground=list(GROUND), changed=changed,
               head=dict(what='heads.json\'s boxes of the open recovery in its three states, px of the key; read by eye, STATED', **probe_rec),
               gameStills='NOT RUN: they wait for the pack', sheet=dict(file=name, bytes=size))
    json.dump(rec, open(os.path.join(out, 'gasp-sheet.json'), 'w'), indent=1); open(os.path.join(out, 'gasp-sheet.json'), 'a').write('\n')
    print('written', name, size, 'B'); print(' ', box_say(heads['boxes'][key]))


# what I saw on the sheet at full size (my eye: STATED), by the kinds of kit/FAULTS.md
SEEN = ("WHAT I SAW at 100 and at 300 percent (my eye, STATED; the kinds of kit/FAULTS.md). CURED: at 100 percent the open recovery's head is raised and its mouth is open again, as before the retake of Dec 5, and it is "
        "as broad as the walk's heads; the black horn and the notch right of the beard are gone, the collar and the far shoulder painted whole. At 300 percent his face is no softer than the walk's. WHAT A FRESH EYE WOULD "
        "STILL FAULT. Does not match the key it replaces: he stands lower: the top of his hair lies 16 px of the key (near 5 px of the game) under where it stood and his shoulders about as much, while the legs, the belt and the "
        "halberd are where they were: the take drew his trunk shorter and his neck sunk in the collar. At 100 percent he reads as a man who has not straightened, between the crouched recovery and the stooped walk; whether "
        "that pops in the clip is seen in play alone. One thing reads as another: the mouth is wide open with the teeth showing and reads as a shout as much as a gasp for breath, as it did before the retake. Untouched: "
        "the head of the recovery before it still reads larger (row O1650 (3)). NOT FINISHED: no painted look is called finished before Brandon has approved the look sample.")

if __name__ == '__main__':
    main()
