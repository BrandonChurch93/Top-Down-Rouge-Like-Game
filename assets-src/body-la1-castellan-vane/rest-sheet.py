#!/usr/bin/env python3
"""THE REST OF PHASE III WITH ITS HEAD RETAKEN, ON ONE SHEET (the lead's ruling of Dec 5, 2026, 12:11 PM MT: `THEN A
SHEET before the other six keys: the old rest, the new rest and the walks two keys side by side at 100 and 300
percent in the wide window, the knight beside him, and the halt as it plays (walk, rest, walk, tick by tick or a
clip)`).

  python3 assets-src/body-la1-castellan-vane/rest-sheet.py "<the tree's words>"
      from the repo's root, after cut-keys.py, make-part.py and derive.py, and after the floor's stills (the Fox's
      look.json, `floors`: the game's own page, `npm run view`, on a step of my ride where the knight stands alone)

The floor and the knight are DRAWN BY THE GAME. Vane is LAID BY THIS SCRIPT on that still: the game does not draw the
lord yet (no pack holds him). Each figure is its key with its own frame of edge/ laid over it, as the code lays the
dark edge over a key (derive.py), made smaller by the part's one factor (the class row's drawn length over
reference.heightPx). No shadow, no breath, nothing of the game moves him.

THE REST AS IT WAS is not in keys/ any more: its key and its edge are read as blobs of the hand-in named in WAS.

THE HALT: the game holds no clip of the lord yet, so no rate is typed here: a cell a key, in the order the halt
plays them (the walk's two keys, the rest, the walk's two keys), every cell the same piece of floor with his anchor
on the same pixel. Two strips: with the rest as it was, and with the rest as it is.

THE HEADS' FIGURES are the boxes of heads.json (read by my eye; STATED) times the factor; the bound is the ruling's
share about the walk's middle. Beside them a second reading that no eye makes (SILHOUETTE): the paint's own columns
from the back of the hair (the rows of the box's upper part that the shoulder does not stand out behind: in the walk he
is bowed and his shoulder rises behind his head) to the nose's tip (the box's middle part). It leans on the eye's
box for WHERE to read and on nothing of it for the width.

IT PROVES BEFORE IT WRITES: the rest as it was and the rest as it is differ, and so do the walk's two keys; every
figure laid beside the knight is read back from the patch as tall as its factor says, within a pixel and a half, its
lowest paint where it was laid; the two strips of the halt are equal in every cell but the rest's, and differ there.
Where one does not hold it stops with `NOT PROVEN`.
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
spec = importlib.util.spec_from_file_location('look_sheet', os.path.join(ROOT, 'assets-src/body-la1-warhorn-herald/look-sheet.py'))
LS = importlib.util.module_from_spec(spec); spec.loader.exec_module(LS)
FOX = 'assets-src/body-la1-fox-plunder-rider/look.json'          # the floors' stills and their facts
WINDOW = 'wide'
WAS = 'b56c982f35cba300acc8f3313bea7b0b4fd672cc'                 # the hand-in that holds the rest as it was (VANE HEAD 1)
REST, WALK = 'p3-rest-1', ['p3-move-1', 'p3-move-2']
BOUND = 0.05                                                     # the ruling's: `within 5 percent`
# the sheet's own picks (PICKS, mine: BESIDE, the patch, CELL_L, FLOOR_AT, BIG, UPPER, MIDDLE, SHOULDER), no number of the game
BESIDE = [('was', -5.0), ('rest', -2.6), ('walk1', 1.9), ('walk2', 4.1)]      # where each stands about the knight, in L
LEFT_L, RIGHT_L, ABOVE_L, BELOW_L = 5.9, 5.3, 2.6, 0.7           # the patch about the knight's feet
CELL_L = (0.8, 1.2, 2.45, 0.3)                                   # a cell of the halt about his anchor: left, right, above, below
FLOOR_AT = (40, 640)                                             # the halt's piece of floor: its top left on the still, clear of the knight and of the bar
BIG = 3
M, GAP = 28, 18
UPPER, MIDDLE = (0.04, 0.45), (0.40, 0.75)                       # SILHOUETTE: the shares of the box's height the back and the nose are read in
SHOULDER = 6                                                     # SILHOUETTE: a row whose paint begins more than this many key px behind the box is the shoulder's, and is left out


def stop(why):
    print('NOT PROVEN: ' + why); sys.exit(1)


def blob(rev, path):
    return subprocess.run(['git', 'show', f'{rev}:{path}'], cwd=ROOT, capture_output=True, check=True).stdout


def main():
    if len(sys.argv) != 2: raise SystemExit(__doc__)
    tree = sys.argv[1]
    rel = os.path.relpath(HERE, ROOT)
    spec_v = json.load(open(os.path.join(HERE, 'keys.json'))); cv = spec_v['canvas']
    part = json.load(open(os.path.join(HERE, 'part.json')))
    index = json.load(open(os.path.join(HERE, 'keys', 'index.json')))
    heads = json.load(open(os.path.join(HERE, 'heads.json')))['boxes']
    heads_was = json.loads(blob(WAS, f'{rel}/heads.json'))['boxes']
    fl = json.load(open(os.path.join(ROOT, FOX)))['floors'][WINDOW]
    facts = json.load(open(os.path.join(ROOT, fl['facts'])))
    g = glob.glob(os.path.join(ROOT, fl['still'], '*.png'))
    if len(g) != 1: stop(f'{len(g)} stills')
    if facts.get('secondRideEqual') is not True: stop('the ride was not found equal on a second ride')
    still = Image.open(g[0]).convert('RGB')
    v, r = facts['floor']['view'], facts['floor']['rider']
    per = still.width / v['w']
    f = per * part['size']['L'] / part['size']['px']
    kx, ky = (r['x'] - (v['x'] - v['w'] / 2)) * per, (r['y'] - (v['y'] - v['h'] / 2)) * per

    def laid(key_png, edge_png):
        """(the key with its edge over it, trimmed; px from its left edge to the anchor's column; px of the anchor's line over its lowest paint; the key alone)"""
        key = Image.open(io.BytesIO(key_png)).convert('RGBA'); both = key.copy(); both.alpha_composite(Image.open(io.BytesIO(edge_png)).convert('RGBA'))
        a = np.asarray(both)[..., 3] > LS.ALPHA_MIN; ys, xs = np.where(a)
        x0, y0, x1, y1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
        return both.crop((x0, y0, x1, y1)), cv['footX'] - x0, y1 - cv['footY'], key

    def here(name):
        return laid(open(os.path.join(HERE, 'keys', name + '.png'), 'rb').read(), open(os.path.join(HERE, 'edge', name + '.png'), 'rb').read())

    figs = {'was': laid(blob(WAS, f'{rel}/keys/{REST}.png'), blob(WAS, f'{rel}/edge/{REST}.png')), 'rest': here(REST), 'walk1': here(WALK[0]), 'walk2': here(WALK[1])}
    boxes = {'was': heads_was[REST], 'rest': heads[REST], 'walk1': heads[WALK[0]], 'walk2': heads[WALK[1]]}
    words = {'was': 'the rest as it was', 'rest': 'THE REST, RETAKEN', 'walk1': "the walk's first key", 'walk2': "the walk's second key"}
    if heads_was[WALK[0]] != heads[WALK[0]] or heads_was[WALK[1]] != heads[WALK[1]]: stop('the walk\'s boxes moved since the strip')
    names = list(figs)
    for i, a in enumerate(names):
        for b in names[i + 1:]:
            if figs[a][3].size == figs[b][3].size and np.array_equal(np.asarray(figs[a][3]), np.asarray(figs[b][3])): stop(f'{a} and {b} are equal pixel for pixel')
    small = {n: LS.scaled(figs[n][0], f) for n in names}

    # the heads: the eye's boxes, and the paint's own columns
    def silhouette(key, box):
        a = np.asarray(key)[..., 3] > LS.ALPHA_MIN; x0, y0, x1, y1 = box; h = y1 - y0
        lefts = [int(np.where(a[y])[0][0]) for y in range(y0 + round(UPPER[0] * h), y0 + round(UPPER[1] * h)) if a[y].any()]
        lefts = [x for x in lefts if x >= x0 - SHOULDER]      # a row where the shoulder or the collar stands out behind the head is not the hair's
        rights = [int(np.where(a[y, :x1 + SHOULDER])[0][-1]) for y in range(y0 + round(MIDDLE[0] * h), y0 + round(MIDDLE[1] * h)) if a[y, :x1 + SHOULDER].any()]
        if not lefts or not rights: stop('no row of the head is clear of the shoulder')
        return max(rights) + 1 - min(lefts)
    head = {n: dict(box=boxes[n], broad=(boxes[n][2] - boxes[n][0]) * f, tall=(boxes[n][3] - boxes[n][1]) * f, paint=silhouette(figs[n][3], boxes[n]) * f) for n in names}
    mid_b = (head['walk1']['broad'] + head['walk2']['broad']) / 2; mid_t = (head['walk1']['tall'] + head['walk2']['tall']) / 2
    mid_p = (head['walk1']['paint'] + head['walk2']['paint']) / 2
    for n in names:
        head[n].update(broadOver=head[n]['broad'] / mid_b, tallOver=head[n]['tall'] / mid_t, paintOver=head[n]['paint'] / mid_p)
    within = abs(head['rest']['broadOver'] - 1) <= BOUND and abs(head['rest']['tallOver'] - 1) <= BOUND

    # 1. side by side beside the knight, drawn by the game
    x0, y0 = round(kx - LEFT_L * per), round(ky - ABOVE_L * per)
    x1, y1 = round(kx + RIGHT_L * per), round(ky + BELOW_L * per)
    if x0 < 0 or y0 < 0 or x1 > still.width or y1 > still.height: stop('the patch leaves the still')
    patch = still.crop((x0, y0, x1, y1)); labels = []; rec_f = []
    for n, dx in BESIDE:
        im, to_anchor, under, _ = figs[n]; sm = small[n]
        cx, gy = kx - x0 + dx * per, ky - y0
        px, py = round(cx - to_anchor * f), round(gy + under * f - sm.height)
        if px < 0 or py < 0 or px + sm.width > patch.width or py + sm.height > patch.height: stop(f'{n} leaves the patch')
        before = patch.copy(); patch.paste(sm, (px, py), sm)
        d = np.abs(np.asarray(patch).astype(int) - np.asarray(before).astype(int)).sum(-1) > 24
        ys, xs = np.where(d)
        if abs((ys.max() + 1 - ys.min()) - im.height * f) > 1.5: stop(f'{n}: drawn {ys.max() + 1 - ys.min()} px tall, the factor says {im.height * f:.1f}')
        if abs(ys.max() + 1 - (gy + under * f)) > 1.5: stop(f'{n}: its lowest paint is not where it was laid')
        rec_f.append(dict(what=n, drawnPx=[int(xs.max() + 1 - xs.min()), int(ys.max() + 1 - ys.min())]))
        labels.append((cx, gy, [words[n], f"head {head[n]['broad']:.1f} by {head[n]['tall']:.1f} px"]))
    labels.append((kx - x0, ky - y0, ['the knight', "the game's own"]))
    big = patch.resize((patch.width * BIG, patch.height * BIG), Image.NEAREST)

    # 2. the halt, a cell a key
    cw, ch = round((CELL_L[0] + CELL_L[1]) * per), round((CELL_L[2] + CELL_L[3]) * per)
    floor = still.crop((FLOOR_AT[0], FLOOR_AT[1], FLOOR_AT[0] + cw, FLOOR_AT[1] + ch))
    if floor.size != (cw, ch): stop('the halt\'s piece of floor leaves the still')

    def cell(n):
        im, to_anchor, under, _ = figs[n]; sm = small[n]; c = floor.copy()
        px, py = round(CELL_L[0] * per - to_anchor * f), round(CELL_L[2] * per + under * f - sm.height)
        if px < 0 or py < 0 or px + sm.width > cw or py + sm.height > ch: stop(f'{n} leaves its cell')
        c.paste(sm, (px, py), sm)
        return c
    order = lambda rest: ['walk1', 'walk2', rest, 'walk1', 'walk2']
    strips = {which: [cell(n) for n in order(which)] for which in ('was', 'rest')}
    for i in range(5):
        same = np.array_equal(np.asarray(strips['was'][i]), np.asarray(strips['rest'][i]))
        if (i == 2) == same: stop(f'the halt\'s two strips are {"equal" if same else "not equal"} in cell {i + 1}')
    if np.array_equal(np.asarray(strips['rest'][0]), np.asarray(strips['rest'][1])): stop('the walk\'s two cells are equal')

    def strip(cells):
        s = Image.new('RGB', (5 * cw * BIG + 4 * 6, ch * BIG), (24, 24, 28))
        for i, c in enumerate(cells): s.paste(c.resize((cw * BIG, ch * BIG), Image.NEAREST), (i * (cw * BIG + 6), 0))
        return s
    s_was, s_now = strip(strips['was']), strip(strips['rest'])

    y_ = index['yardsticks'][index['keys'][REST]['sheet'].split('/')[-1]]
    f_t, f_h, f_b, f_s = (ImageFont.truetype(LS.BOLD, 30), ImageFont.truetype(LS.BOLD, 20), ImageFont.truetype(LS.FONT, 18), ImageFont.truetype(LS.FONT, 15))
    wide = 2 * M + max(big.width, s_was.width)
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    pct = lambda v: f"{(v - 1) * 100:+.0f} percent"
    says = [
        f"THE HEADS, in px of the game at 100 percent of the wide window ({per:.0f} px a L; a px of a key is {f:.3f} px here). By the boxes of heads.json (my eye, STATED, good to about a px of the game): "
        f"the walk's two keys {head['walk1']['broad']:.1f} by {head['walk1']['tall']:.1f} and {head['walk2']['broad']:.1f} by {head['walk2']['tall']:.1f}, their middle {mid_b:.1f} by {mid_t:.1f}; "
        f"the rest as it was {head['was']['broad']:.1f} by {head['was']['tall']:.1f} ({pct(head['was']['broadOver'])} broad, {pct(head['was']['tallOver'])} tall); "
        f"THE REST RETAKEN {head['rest']['broad']:.1f} by {head['rest']['tall']:.1f} ({pct(head['rest']['broadOver'])} broad, {pct(head['rest']['tallOver'])} tall). The ruling's bound is {BOUND * 100:.0f} percent each way: "
        f"{mid_b * (1 - BOUND):.1f} to {mid_b * (1 + BOUND):.1f} broad, {mid_t * (1 - BOUND):.1f} to {mid_t * (1 + BOUND):.1f} tall. " + ("It lies within the bound." if within else "IT DOES NOT LIE WITHIN THE BOUND."),
        f"A SECOND READING that no eye makes, the paint's own columns from the back of the hair to the nose's tip: the walk {head['walk1']['paint']:.1f} and {head['walk2']['paint']:.1f}, "
        f"the rest as it was {head['was']['paint']:.1f} ({pct(head['was']['paintOver'])}), the rest retaken {head['rest']['paint']:.1f} ({pct(head['rest']['paintOver'])}).",
        f"THE BODY UNDER IT: the take was passed his own cut rest with the walk's head laid on by code (rest-row.py) and asked to keep the body. It drew that body {y_['size']} as large as passed in "
        f"(the fit agrees {y_['agrees']}) and the key is cut by that size, so the body is the size it was; the sheet's figure 1 came at {y_['yardstickSize']}. "
        f"The key's box on the canvas was {index_was(rel)['box'][2]} by {index_was(rel)['box'][3]} px and is {index['keys'][REST]['box'][2]} by {index['keys'][REST]['box'][3]}.",
        FAULTS,
    ]
    foot_w = [f"The floor and the knight are the game's own page (npm run view) on step {facts['floor']['step']} of my ride of {facts['level']}, seed {facts['seed']}; the replay came equal on a second ride. Vane is laid by this script, "
              "each key with its own frame of edge/ over it as the code lays the dark edge: the game does not draw the lord yet, so nothing of the game moves him and no rate of the halt is typed. Proven before writing: the rest as it "
              "was and as it is differ, the walk's two keys differ; each figure beside the knight is read back as tall as its factor says, its lowest paint where it was laid; the halt's two strips are equal in every cell but the rest's.",
              f"Tree: {tree}. {LS.STATUS}"]
    title = LS.wrap(probe, "Dusk Knight: Castellan Vane, Phase III, the rest with its head retaken, beside the rest as it was and the walk's two keys; the knight beside him; the halt as it plays. Wide window, 100 and 300 percent", f_t, wide - 2 * M)
    says_l = [l for para in says for l in LS.wrap(probe, para, f_b, wide - 2 * M) + ['']]
    foot_l = [l for para in foot_w for l in LS.wrap(probe, para, f_s, wide - 2 * M)]
    blocks = [(f"SIDE BY SIDE, 100 percent ({per:.0f} px a L)", patch, labels, 1), (f"THE SAME, {BIG * 100} percent, no smoothing", big, labels, BIG),
              (f"THE HALT WITH THE REST AS IT WAS, {BIG * 100} percent: walk, walk, REST, walk, walk", s_was, [], 1), (f"THE HALT WITH THE REST RETAKEN, {BIG * 100} percent: walk, walk, REST, walk, walk", s_now, [], 1)]
    high = M + len(title) * 38 + 8 + len(says_l) * 24 + sum(26 + b[1].height + GAP for b in blocks) + len(foot_l) * 20 + M
    s = Image.new('RGB', (wide, high), (24, 24, 28)); d = ImageDraw.Draw(s)
    y = M
    for l in title: d.text((M, y), l, font=f_t, fill=(255, 255, 255)); y += 38
    y += 8
    for l in says_l: d.text((M, y), l, font=f_b, fill=(232, 232, 232)); y += 24
    for label, pic, labs, times in blocks:
        d.text((M, y), label, font=f_h, fill=(255, 214, 120)); s.paste(pic, (M, y + 26))
        for cx, gy, word in labs:
            for i, w in enumerate(word):
                tw = d.textlength(w, font=f_s)
                tx, ty = M + cx * times - tw / 2, y + 26 + gy * times + 8 * times + i * 19
                tx = min(max(tx, M + 3), M + pic.width - tw - 3)
                if ty + 18 > y + 26 + pic.height: continue
                d.rectangle((tx - 3, ty - 1, tx + tw + 3, ty + 18), fill=(24, 24, 28)); d.text((tx, ty), w, font=f_s, fill=(255, 255, 255))
        y += 26 + pic.height + GAP
    for l in foot_l: d.text((M, y), l, font=f_s, fill=(210, 210, 210)); y += 20
    out = os.path.join(HERE, 'proof'); os.makedirs(out, exist_ok=True)
    what = "Castellan Vane Phase III, the rest's head retaken beside the rest as it was and the walk's two keys, the knight beside him, and the halt as it plays, wide window at 100 and 300 percent"
    name = f"Dusk Knight - {what} - {wide}x{high}.jpg"
    for old in glob.glob(os.path.join(out, f"Dusk Knight - {what} - *")): _removes_nothing(old)
    s.save(os.path.join(out, name), quality=LS.QUALITY)
    if os.path.getsize(os.path.join(out, name)) > LS.MOST: stop(f'{name} is over the proof\'s limit')
    rec = dict(made_by='rest-sheet.py', tree=tree, window=WINDOW, pxPerL=round(per, 3), keyToGame=round(f, 5), was=WAS, bound=BOUND,
               heads={n: {k: (round(v, 2) if isinstance(v, float) else v) for k, v in head[n].items()} for n in names}, walkMiddle=dict(broad=round(mid_b, 2), tall=round(mid_t, 2), paint=round(mid_p, 2)),
               withinTheBound=bool(within), readBy='the boxes of heads.json, my eye: STATED; `paint` is the silhouette\'s own columns, read by this script',
               body=dict(size=y_['size'], agrees=y_['agrees'], figure1=y_['yardstickSize'], boxWas=index_was(rel)['box'], boxIs=index['keys'][REST]['box']),
               beside=rec_f, floor=dict(step=facts['floor']['step'], seed=facts['seed'], level=facts['level']),
               sheet=dict(file=name, bytes=os.path.getsize(os.path.join(out, name))))
    json.dump(rec, open(os.path.join(out, 'rest-sheet.json'), 'w'), indent=1)
    print('written', name, rec['sheet']['bytes'], 'B; within the bound:', within)
    for n in names: print(f"  {n:6s} {head[n]['broad']:.1f} by {head[n]['tall']:.1f} px ({pct(head[n]['broadOver'])}, {pct(head[n]['tallOver'])}); paint {head[n]['paint']:.1f} ({pct(head[n]['paintOver'])})")


_WAS = {}
def index_was(rel):
    if not _WAS: _WAS.update(json.loads(blob(WAS, f'{rel}/keys/index.json'))['keys'][REST])
    return _WAS


FAULTS = ("WHAT A FRESH EYE WOULD FAULT ON THE RETAKEN REST, by the kinds of kit/FAULTS.md (my eye on this sheet): DOES NOT MATCH THE APPROVED PICTURE: his hair is a smoother, rounder cap with fewer tufts than the walk's "
          "and the old rest's, the take painted hair and brow with no dark outline of their own (the game's dark edge, laid here as the code lays it, closes it), and the mail collar is drawn a little heavier. "
          "BLURRY WHERE IT SHOULD BE SHARP: face and beard are softer than the walk's at 300 percent. FLICKER OR POP at the halt: the head no longer grows, but the rest still stands a head taller than the bowed walk "
          "and his axe swings from low to high in one key change; that is the approved pose and no part of this cure. At 100 percent beside the knight I can name neither of the first two without the larger block.")

if __name__ == '__main__':
    main()
