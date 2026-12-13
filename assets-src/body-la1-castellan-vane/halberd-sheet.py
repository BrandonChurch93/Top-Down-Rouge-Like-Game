#!/usr/bin/env python3
"""CASTELLAN VANE, THE HALBERD OF PHASE I'S SWEEP TELL MADE AS LONG AS THE GUARD'S, EACH KEY BESIDE THE KEY IT REPLACES
(the lead's kp21 of Dec 10, 2026, 4:45 AM MT: `under the guard each cure is a working picture, shown on a sheet
beside the picture it replaces, and called finished by no one before the look sample is approved`). Row O1690.

  python3 assets-src/body-la1-castellan-vane/halberd-sheet.py "<the tree's words>"
      from the repo's root, after cut-keys.py, make-part.py and derive.py

Phase I's first sweep is laid in the order the fight plays it (CLIP: the guard, the tell's four keys, the strike's
two), AS IT WAS (the keys read by `git show` from WAS, the hand-in this cure stands over) and AS CUT. Each key is laid
with its own frame of edge/ over it, as the code lays the dark edge, at the part's one factor for the wide window.
THE GROUND IS A FLAT COLOUR, a pick of this sheet (GROUND): no floor of the game and no still of the game; the
game's own stills wait for the pack of these keys.

IT PROVES BEFORE IT WRITES, and stops with `NOT PROVEN` where one does not hold:
  - each key keys.json names in `longer` differs from the key of WAS; every other key of the clip is the key of
    WAS, pixel for pixel;
  - NOT ONE PIXEL OF THE MAN MOVED: in each changed key every pixel that differs from the key of WAS lies on the
    head's side of the second point keys.json names on the wood;
  - on the sheet the cell of each changed key differs between its two states, and so do its two close looks.
A PROBE OF MINE (STATED; the points are keys.json's, set by my eye on a grid): the halberd's length from the blade's
tip to the butt's cap in the guard and in each key of the tell, as it was and as cut, px of the key and of the game.
"""
import glob, importlib.util, io, json, math, os, subprocess, sys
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
CLIP = ['p1-guard-1', 'p1-v1-tell-1', 'p1-v1-tell-2', 'p1-v1-tell-3', 'p1-v1-tell-4', 'p1-v1-strike-1', 'p1-v1-strike-2']      # the order the fight plays them
WORDS = {'p1-guard-1': 'the guard', 'p1-v1-tell-1': 'tell 1', 'p1-v1-tell-2': 'tell 2', 'p1-v1-tell-3': 'tell 3', 'p1-v1-tell-4': 'tell 4', 'p1-v1-strike-1': 'strike 1', 'p1-v1-strike-2': 'strike 2'}
PX_FROM = 'head-strip.json'                                 # proof/: the px a L of the wide window as head-strip.py read it off the game's own still; not typed here
# the sheet's own picks (PICKS, mine), no number of the game
GROUND = (104, 98, 92)             # the flat ground under every figure
CELL_PAD, CELL_UNDER = 8, 8        # px of the game beside the widest figure and under the anchor's line
BIG = 3                            # the close look, nearest pixel
WOOD_PAD = 40                      # px of the key round the weapon's head and its wood in the close look of the wood
KEY_BIG = 2                        # the wood's own pixels of the key, each drawn this many times, nearest pixel
M, GAP, APART = 28, 18, 24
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
    strip_rec = json.load(open(os.path.join(HERE, 'proof', PX_FROM)))
    if strip_rec['window'] != 'wide': stop(f'{PX_FROM} is not of the wide window')
    per = strip_rec['pxPerL']
    f = per * part['size']['L'] / part['size']['px']

    def show(sha, rel):
        return subprocess.run(['git', '-C', ROOT, 'show', f'{sha}:{os.path.relpath(os.path.join(HERE, rel), ROOT)}'], capture_output=True, check=True).stdout
    at = lambda sha, sub, n: Image.open(io.BytesIO(show(sha, f'{sub}/{n}.png'))).convert('RGBA')
    now = lambda sub, n: Image.open(os.path.join(HERE, sub, n + '.png')).convert('RGBA')
    px = lambda im: np.asarray(im)
    index_was = json.loads(show(WAS, 'keys/index.json'))['keys']

    lg = spec['longer']
    changed = [n for n in CLIP if n in lg['keys']]
    if sorted(changed) != sorted(lg['keys']): stop('keys.json names a longer key that is no key of this clip')
    if lg['yardstick']['key'] not in CLIP: stop('the yardstick is no key of this clip')
    far = lambda a, b: math.dist(a, b)
    yard_len = far(lg['yardstick']['tip'], lg['yardstick']['butt'])
    lengths = {}
    for n in CLIP:
        was, cut = px(at(WAS, 'keys', n)), px(now('keys', n))
        same = np.array_equal(was, cut)
        if n in changed and same: stop(f'{n} as cut is the key as it was')
        if n not in changed and not same: stop(f'{n} is not the key of {WAS[:8]}, and this cure does not name it')
        if n in changed:
            row = lg['keys'][n]; (cx, cy), (bx, by) = row['wood']; L = far((cx, cy), (bx, by))
            ys, xs = np.nonzero((was != cut).any(2))
            behind = ((xs - bx) * (cx - bx) / L + (ys - by) * (cy - by) / L).min()
            if behind < -1: stop(f'{n}: a pixel behind the second point of the wood differs from the key as it was ({behind:.1f} px behind)')
            own = far(row['tip'], row['butt'])
            lengths[n] = dict(was=round(own, 1), by=index[n]['longer']['by'], cut=round(own + index[n]['longer']['by'], 1), over=round(yard_len / (own + index[n]['longer']['by']), 4),
                              differPx=int(len(xs)), movedPx=index[n]['longer']['movedPx'], vector=index[n]['longer']['vector'])

    def laid(k, edge):
        both = k.copy(); both.alpha_composite(edge)
        a = px(both)[..., 3] > LS.ALPHA_MIN; ys, xs = np.where(a)
        x0, y0, x1, y1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
        return both.crop((x0, y0, x1, y1)), cv['footX'] - x0, y1 - cv['footY']
    figs = {n: laid(now('keys', n), now('edge', n)) for n in CLIP}
    for n in changed: figs['was:' + n] = laid(at(WAS, 'keys', n), at(WAS, 'edge', n))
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
    for n in changed:
        if np.array_equal(px(cells[n]), px(cells['was:' + n])): stop(f'the two states are one picture in the cell of {n}')

    def strip(order, times, trim=False):
        # trim: the cells of a close strip are cut to the columns and rows that hold paint in any of them, so the sheet stays under its limit
        x0, x1, y0 = 0, cw, 0
        if trim:
            ink = np.zeros((ch, cw), bool)
            for n in order: ink |= (px(cells[n]) != np.array(GROUND)).any(2)
            ys, xs = np.where(ink); x0, x1, y0 = max(0, xs.min() - CELL_PAD), min(cw, xs.max() + 1 + CELL_PAD), max(0, ys.min() - CELL_PAD)
        w, h, gap = x1 - x0, ch - y0, 6
        s = Image.new('RGB', ((w * times + gap) * len(order) - gap, h * times + 10), DARK); d = ImageDraw.Draw(s); x = 0
        for n in order:
            s.paste(cells[n].crop((x0, y0, x1, ch)).resize((w * times, h * times), Image.NEAREST), (x, 0))
            ax = x + round((left_px - x0) * times); d.line([(ax, h * times + 1), (ax, h * times + 9)], fill=TICK, width=max(1, times))     # the anchor's column, under the cell
            x += w * times + gap
        return s

    def wood_look(n):
        """The weapon's head and its wood, the key's own pixels with its edge over them: as it was and as cut, in one window."""
        row = lg['keys'][n]; v = index[n]['longer']['vector']
        b, bw = index[n]['box'], index_was[n]['box']
        pts = [row['tip'], (row['tip'][0] + v[0], row['tip'][1] + v[1]), row['wood'][1]]
        # the window: from the moved tip to the wood's second point, and as far across as the old and the new box reach on the head's side
        x0 = min(b[0], bw[0]) - 4; x1 = max(p[0] for p in pts) + WOOD_PAD
        y0 = min(min(p[1] for p in pts) - 3 * WOOD_PAD, b[1] - 4) if v[1] < -abs(v[0]) / 2 else min(p[1] for p in pts) - 2 * WOOD_PAD
        y1 = max(p[1] for p in pts) + 4 * WOOD_PAD
        win = (max(0, x0), max(0, y0), min(cv['width'], x1), min(cv['height'], y1))
        out = []
        for k, e in ((at(WAS, 'keys', n), at(WAS, 'edge', n)), (now('keys', n), now('edge', n))):
            both = k.copy(); both.alpha_composite(e)
            c = Image.new('RGBA', (win[2] - win[0], win[3] - win[1]), GROUND + (255,)); c.alpha_composite(both.crop(win))
            out.append(c.convert('RGB').resize((c.width * KEY_BIG, c.height * KEY_BIG), Image.NEAREST))
        if np.array_equal(px(out[0]), px(out[1])): stop(f'the two close looks of the wood of {n} are one picture')
        return out
    woods = {n: wood_look(n) for n in changed}

    def beside(pairs, f_l, top=False):
        w = sum(p[1].width for p in pairs) + APART * (len(pairs) - 1); h = max(p[1].height for p in pairs) + 24
        s = Image.new('RGB', (w, h), DARK); d = ImageDraw.Draw(s); x = 0
        for label, pic in pairs:
            d.text((x, 0), label, font=f_l, fill=(232, 232, 232)); s.paste(pic, (x, 24)); x += pic.width + APART
        return s

    def stacked(pairs, f_l):
        w = max(p[1].width for p in pairs); h = sum(p[1].height + 24 for p in pairs) + 8 * (len(pairs) - 1)
        s = Image.new('RGB', (w, h), DARK); d = ImageDraw.Draw(s); y = 0
        for label, pic in pairs:
            d.text((0, y), label, font=f_l, fill=(232, 232, 232)); s.paste(pic, (0, y + 24)); y += pic.height + 32
        return s

    f_t, f_h, f_b, f_s = (ImageFont.truetype(LS.BOLD, 30), ImageFont.truetype(LS.BOLD, 20), ImageFont.truetype(LS.FONT, 18), ImageFont.truetype(LS.FONT, 15))
    pair = lambda n: beside([(f'{WORDS[n].upper()}, AS IT WAS', woods[n][0]), ('AS CUT', woods[n][1])], f_b)
    names = ', '.join(WORDS[n].upper() if n in changed else WORDS[n] for n in CLIP)
    blocks = [
        (f"Phase I's first sweep at 100 percent ({per:.0f} px a L), in the order the fight plays it: {names}. The tick under a cell is his anchor's column",
         stacked([('AS IT WAS', strip([('was:' + n if n in changed else n) for n in CLIP], 1)), ('AS CUT', strip(CLIP, 1))], f_b)),
        (f"{BIG * 100} percent, no smoothing: the tell's four keys",
         stacked([('AS IT WAS', strip(['was:' + n for n in changed], BIG, True)), ('AS CUT', strip(changed, BIG, True))], f_b)),
        (f"THE WEAPON'S HEAD AND ITS WOOD, the key's own pixels each drawn {KEY_BIG} times (a px of the key is {f:.3f} px of the game), with the dark edge the code lays",
         beside([('', pair(changed[0])), ('', stacked([('', pair(n)) for n in changed[1:3]], f_b))], f_b)),
        ("the same of the tell's last key", pair(changed[3])),
    ]
    wide = 2 * M + max(b[1].width for b in blocks)
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    game = lambda v: f'{v:.0f} px of the key, {v * f:.0f} px of the game'
    says = [
        "THE ORDER (the lead's kp21, Dec 10, 2026, 4:45 AM MT): `They are cures of faults you named yourself for the look list of Phase 3: under the guard each cure is a working picture, shown on a sheet beside the picture it "
        "replaces, and called finished by no one before the look sample is approved.` ROW O1690, my words of Dec 5: `through the sweep's tell of Phase I (p1-v1-tell-1 to -4) the halberd is about a seventh shorter than in the "
        "guard and the strike (the tool drew the man larger and the weapon no longer; the cut made both smaller). Cure: a take of the tell's row with the guard's halberd passed in as the yardstick; no cure by code.` "
        "NO TAKE WAS MADE, and the cure IS by code: MY PICK, against my own words of Dec 5. Each retake of a whole figure has brought new faults of its own; by code not one pixel of the man moves. This is a working picture.",
        "WHAT THE CUT DOES (cut-keys.py, step 11; keys.json, `longer`): the wood is parted at a point by the head's collar, the head of the weapon (blade, collar, pennon) is moved out along the wood's line, its pixels "
        "untouched, and the wood between two points of the bare wood is drawn out to reach it. HOW FAR IS RECKONED, never typed: the guard's length over the factor the key's sheet is cut smaller by, less the key's own "
        "length. All the length goes out at the head: at the butt it would have to pass behind his arm and across his body, which code cannot paint.",
        f"A PROBE OF MINE (STATED: the ends are set by my eye on a grid of each key), from the blade's tip to the butt's cap. The guard: {game(yard_len)}. "
        + ' '.join(f"{WORDS[n].capitalize()}: {l['was']:.0f} px of the key ({l['was'] / yard_len:.2f} of the guard's), made {l['by']} px longer: {game(l['cut'])} ({l['cut'] / yard_len:.2f} of the guard's; its sheet is cut smaller by {l['over']:.3f})." for n, l in lengths.items()),
        SEEN,
    ]
    foot_w = [f"Laid by this script, no still of the game: each key with its own frame of edge/ over it at the part's one factor for the wide window ({per:.0f} px a L, as head-strip.py read it off the game's own still: "
              f"proof/head-strip.json), on a flat ground that is a pick and no floor of the game. The keys as they were are read by git from {WAS[:8]}. Proven before writing: the tell's four keys as cut differ from the keys "
              f"as they were; the guard and the strike's two keys are the keys of {WAS[:8]}, pixel for pixel; in each changed key every pixel that differs lies on the head's side of the second point named on its wood; the "
              "cell and the close look of each changed key differ between the two states. NOT RUN: the game's own stills of these keys; they wait for the pack.",
              f"Tree: {tree}. {LS.STATUS}"]
    what = "Castellan Vane Phase I, the halberd of the first sweep's tell made as long as the guard's by code, no take, as it was and as cut, wide window at 100 and 300 percent"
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
    rec = dict(made_by='halberd-sheet.py', was=WAS, tree=tree, window='wide', pxPerL=per, keyToGame=round(f, 3), ground=list(GROUND), changed=changed,
               halberd=dict(what='the halberd from the blade\'s tip to the butt\'s cap by the points keys.json names (`longer`), px of the key; set by eye, STATED', yardstick=dict(key=lg['yardstick']['key'], length=round(yard_len, 1)), keys=lengths),
               gameStills='NOT RUN: they wait for the pack', sheet=dict(file=name, bytes=size))
    json.dump(rec, open(os.path.join(out, 'halberd-sheet.json'), 'w'), indent=1); open(os.path.join(out, 'halberd-sheet.json'), 'a').write('\n')
    print('written', name, size, 'B')
    for n, l in lengths.items(): print(' ', n, l)


# what I saw on the sheet at full size (my eye: STATED), by the kinds of kit/FAULTS.md
SEEN = ("WHAT I SAW at 100 and at 300 percent (my eye, STATED; the kinds of kit/FAULTS.md). CURED: at 100 percent the halberd is one weapon from the guard through the tell to the strike; as it was it shrank by a third as he "
        "wound up and grew again as he struck. The joins do not show at 100 nor at 300 percent, and the man is the man he was, pixel for pixel. WHAT A FRESH EYE WOULD STILL FAULT. Flat or plastic material: at the key's own "
        "pixels the drawn-out wood is smooth streaks with no grain, beside the grained wood at his hands; at 100 percent I do not see it. Does not match the approved picture: in tells 3 and 4 he holds the whole length by its "
        "last quarter, both hands at the butt, level and at arm's length, and nothing in his stance carries that weight; as it was the short wood hid it. Flicker or pop, seen in play alone: from tell 2 to tell 3 his hands "
        "go from the middle of the wood to its end in one key, and the head now stands a third of the weapon farther out from one key to the next. The tell's weapon is still a tenth shorter than the guard's and the strike's, "
        "with its head: that is the cut of Dec 5 and is left. Row O1691 (tell 3's near boot reads large) is LEFT: its cure was `the same take as row 1, or none`, and no take was made. NOT FINISHED: no painted look is "
        "called finished before Brandon has approved the look sample.")

if __name__ == '__main__':
    main()
