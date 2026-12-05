#!/usr/bin/env python3
"""A PAIR OF KEYS WITH THEIR HEADS RETAKEN, ON ONE SHEET (the lead's ruling of Dec 5, 2026, 12:47 PM MT: `the six by
this same road ..., p3-v2-tell-1 and -2 first, a sheet like this one before the next pair; the bound stays 19.5 to
21.5 broad`). It is rest-sheet.py made general: a case of CASES names the keys retaken, the hand-in that holds them
as they were, the keys set beside them and the cells of the clip as it plays.

  python3 assets-src/body-la1-castellan-vane/head-sheet.py <case> "<the tree's words>"
      from the repo's root, after cut-keys.py, make-part.py and derive.py, and after the floor's stills (the Fox's
      look.json, `floors`: the game's own page, `npm run view`, on a step of my ride where the knight stands alone)

The floor and the knight are DRAWN BY THE GAME. Vane is LAID BY THIS SCRIPT on that still: the game does not draw the
lord yet (no pack holds him). Each figure is its key with its own frame of edge/ laid over it, as the code lays the
dark edge over a key (derive.py), made smaller by the part's one factor. No shadow, no breath, nothing of the game
moves him. The figures stand left and right of the knight in the order the case names, a gap of GAP_L between them.

THE CLIP: the game holds no clip of the lord yet, so no rate is typed: a cell a key, in the order the case names,
every cell the same piece of floor with his anchor on the same pixel. Two strips: the keys as they were, and as
they are.

THE HEADS' FIGURES are the boxes of heads.json (read by my eye; STATED) times the factor; the bound is the ruling's
share about the walk's middle. Beside them rest-sheet.py's second reading that no eye makes (the paint's columns
from the back of the hair to the nose's tip, the rows the shoulder stands out behind left out).

IT PROVES BEFORE IT WRITES: every key retaken differs from what it was; no two figures laid are equal; every figure
beside the knight is read back from the patch as tall as its factor says, within a pixel and a half, its lowest
paint where it was laid; the two strips are equal in every cell but the retaken keys', and differ there. Where one
does not hold it stops with `NOT PROVEN`.
"""
import glob, importlib.util, io, json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
spec = importlib.util.spec_from_file_location('look_sheet', os.path.join(ROOT, 'assets-src/body-la1-warhorn-herald/look-sheet.py'))
LS = importlib.util.module_from_spec(spec); spec.loader.exec_module(LS)
FOX = 'assets-src/body-la1-fox-plunder-rider/look.json'          # the floors' stills and their facts
WINDOW = 'wide'
WALK = ['p3-move-1', 'p3-move-2']
BOUND = 0.05                                                     # the ruling's: `within 5 percent` of the walk's middle
CASES = {
    'p3-thrust-tell': dict(
        was='5e8e19c6506b5751fd132c7212d89e8b36cbab6a',          # the hand-in that holds the keys as they were (VANE REST 1)
        keys=['p3-v2-tell-1', 'p3-v2-tell-2'],
        left=['was:p3-v2-tell-1', 'p3-v2-tell-1', 'was:p3-v2-tell-2', 'p3-v2-tell-2'], right=['p3-move-1', 'p3-v2-tell-3'],
        clip=['p3-guard-1', 'p3-v2-tell-1', 'p3-v2-tell-2', 'p3-v2-tell-3', 'p3-v2-strike-1'],
        title="Phase III, the Gate Thrust's tell, its first two keys with their heads retaken", besideSay="the walk's first key and the tell's third", playSay="the tell as it plays",
        clipSay="guard, TELL 1, TELL 2, tell 3, strike 1",
        what="Castellan Vane Phase III, the thrust's tell keys 1 and 2 with heads retaken beside the keys as they were, the knight beside him, and the tell as it plays, wide window at 100 and 300 percent"),
    'p3-thrust-recopen': dict(
        was='832f95f635bb8e45e53d9de8a7b9b84ed26b6459',          # VANE TELL 1
        keys=['p3-v2-recopen-1'],
        left=['was:p3-v2-recopen-1', 'p3-v2-recopen-1'], right=['p3-move-1', 'p3-rest-1'],
        clip=['p3-v2-strike-2', 'p3-v2-rec-1', 'p3-v2-recopen-1', 'p3-guard-1'],
        title="Phase III, the Gate Thrust's open recovery with its head retaken", besideSay="the walk's first key and the rest", playSay="the thrust's end as it plays",
        clipSay="strike 2, recovery 1, THE OPEN RECOVERY, guard",
        what="Castellan Vane Phase III, the thrust's open recovery with its head retaken beside the key as it was, the knight beside him, and the thrust's end as it plays, wide window at 100 and 300 percent"),
}
WORDS = {'p3-move-1': "the walk's first key", 'p3-move-2': "the walk's second key", 'p3-v2-tell-1': 'tell 1', 'p3-v2-tell-2': 'tell 2', 'p3-v2-tell-3': 'tell 3 (not retaken)',
         'p3-guard-1': 'the guard', 'p3-v2-strike-1': 'strike 1', 'p3-v2-recopen-1': 'the open recovery', 'p3-rest-1': 'the rest (retaken before)', 'p3-v2-strike-2': 'strike 2',
         'p3-v2-rec-1': 'recovery 1'}
# the sheet's own picks (PICKS, mine), no number of the game
KNIGHT_L = (1.45, 1.75)                                          # the room kept for the knight, left and right of his feet, in L
GAP_L, ABOVE_L, BELOW_L, EDGE_L = 0.3, 2.25, 0.55, 0.3            # between two figures; the patch over and under the feet; its margin at the sides
CELL_PAD_L, CELL_ABOVE_L, CELL_BELOW_L = 0.15, 2.1, 0.3          # a cell of the clip: the room beside the widest key, over and under the anchor
FLOOR_AT = (40, 640)                                             # the clip's piece of floor: its top left on the still, clear of the knight and of the bar
BIG = 3
M, GAP = 28, 18
UPPER, MIDDLE, SHOULDER = (0.04, 0.45), (0.40, 0.75), 6          # rest-sheet.py's second reading


def stop(why):
    print('NOT PROVEN: ' + why); sys.exit(1)


def blob(rev, path):
    return subprocess.run(['git', 'show', f'{rev}:{path}'], cwd=ROOT, capture_output=True, check=True).stdout


def main():
    if len(sys.argv) != 3 or sys.argv[1] not in CASES: raise SystemExit(__doc__)
    case_name, tree = sys.argv[1], sys.argv[2]; case = CASES[case_name]; was = case['was']
    rel = os.path.relpath(HERE, ROOT)
    cv = json.load(open(os.path.join(HERE, 'keys.json')))['canvas']
    part = json.load(open(os.path.join(HERE, 'part.json')))
    index = json.load(open(os.path.join(HERE, 'keys', 'index.json')))
    index_was = json.loads(blob(was, f'{rel}/keys/index.json'))
    heads = json.load(open(os.path.join(HERE, 'heads.json')))['boxes']
    heads_was = json.loads(blob(was, f'{rel}/heads.json'))['boxes']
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

    def fig(name):
        if name.startswith('was:'):
            n = name[4:]; return laid(blob(was, f'{rel}/keys/{n}.png'), blob(was, f'{rel}/edge/{n}.png'))
        return laid(open(os.path.join(HERE, 'keys', name + '.png'), 'rb').read(), open(os.path.join(HERE, 'edge', name + '.png'), 'rb').read())

    def word(name):
        return WORDS[name[4:]] + ' as it was' if name.startswith('was:') else (WORDS[name].upper() + ', RETAKEN' if name in case['keys'] else WORDS[name])

    def box(name):
        return heads_was[name[4:]] if name.startswith('was:') else heads[name]

    names = list(dict.fromkeys(case['left'] + case['right'] + WALK + case['clip'] + ['was:' + k for k in case['keys']]))
    figs = {n: fig(n) for n in names}
    for k in case['keys']:
        if np.array_equal(np.asarray(figs[k][3]), np.asarray(figs['was:' + k][3])): stop(f'{k} is what it was, pixel for pixel')
    for n in WALK + [x for x in names if not x.startswith('was:') and x not in case['keys']]:
        if heads_was[n] != heads[n]: stop(f'the box of {n} moved since {was[:8]}')
    for i, a in enumerate(names):
        for b in names[i + 1:]:
            if figs[a][3].size == figs[b][3].size and np.array_equal(np.asarray(figs[a][3]), np.asarray(figs[b][3])): stop(f'{a} and {b} are equal pixel for pixel')
    small = {n: LS.scaled(figs[n][0], f) for n in names}

    def silhouette(key, bx):
        a = np.asarray(key)[..., 3] > LS.ALPHA_MIN; x0, y0, x1, y1 = bx; h = y1 - y0
        lefts = [int(np.where(a[y])[0][0]) for y in range(y0 + round(UPPER[0] * h), y0 + round(UPPER[1] * h)) if a[y].any()]
        lefts = [x for x in lefts if x >= x0 - SHOULDER]
        rights = [int(np.where(a[y, :x1 + SHOULDER])[0][-1]) for y in range(y0 + round(MIDDLE[0] * h), y0 + round(MIDDLE[1] * h)) if a[y, :x1 + SHOULDER].any()]
        if not lefts or not rights: return None
        return max(rights) + 1 - min(lefts)
    head = {}
    for n in names:
        b = box(n); p = silhouette(figs[n][3], b)
        head[n] = dict(box=b, broad=(b[2] - b[0]) * f, tall=(b[3] - b[1]) * f, paint=None if p is None else p * f)
    mid_b = sum(head[w]['broad'] for w in WALK) / 2; mid_t = sum(head[w]['tall'] for w in WALK) / 2; mid_p = sum(head[w]['paint'] for w in WALK) / 2
    for n in names:
        head[n].update(broadOver=head[n]['broad'] / mid_b, tallOver=head[n]['tall'] / mid_t, paintOver=None if head[n]['paint'] is None else head[n]['paint'] / mid_p)
    within = {k: bool(abs(head[k]['broadOver'] - 1) <= BOUND) for k in case['keys']}

    # 1. side by side beside the knight, drawn by the game: packed outward from the knight's room
    place = {}
    x = -KNIGHT_L[0]
    for n in reversed(case['left']):
        sm = small[n]; to_anchor = figs[n][1] * f
        right = x * per - GAP_L * per if n != case['left'][-1] else x * per
        left = right - sm.width; place[n] = (left + to_anchor) / per; x = left / per
    left_l = -x + EDGE_L
    x = KNIGHT_L[1]
    for n in case['right']:
        sm = small[n]; to_anchor = figs[n][1] * f
        left = x * per + (GAP_L * per if n != case['right'][0] else 0)
        place[n] = (left + to_anchor) / per; x = (left + sm.width) / per
    right_l = x + EDGE_L
    x0, y0 = round(kx - left_l * per), round(ky - ABOVE_L * per)
    x1, y1 = round(kx + right_l * per), round(ky + BELOW_L * per)
    if x0 < 0 or y0 < 0 or x1 > still.width or y1 > still.height: stop(f'the patch leaves the still ({x0}, {y0}, {x1}, {y1})')
    patch = still.crop((x0, y0, x1, y1)); labels = []; rec_f = []
    for n in case['left'] + case['right']:
        im, to_anchor, under, _ = figs[n]; sm = small[n]
        cx, gy = kx - x0 + place[n] * per, ky - y0
        px, py = round(cx - to_anchor * f), round(gy + under * f - sm.height)
        if px < 0 or py < 0 or px + sm.width > patch.width or py + sm.height > patch.height: stop(f'{n} leaves the patch')
        before = patch.copy(); patch.paste(sm, (px, py), sm)
        d = np.abs(np.asarray(patch).astype(int) - np.asarray(before).astype(int)).sum(-1) > 24
        ys, xs = np.where(d)
        if abs((ys.max() + 1 - ys.min()) - im.height * f) > 1.5: stop(f'{n}: drawn {ys.max() + 1 - ys.min()} px tall, the factor says {im.height * f:.1f}')
        if abs(ys.max() + 1 - (gy + under * f)) > 1.5: stop(f'{n}: its lowest paint is not where it was laid')
        rec_f.append(dict(what=n, atL=round(place[n], 3), drawnPx=[int(xs.max() + 1 - xs.min()), int(ys.max() + 1 - ys.min())]))
        labels.append((px + sm.width / 2, gy, [word(n), f"head {head[n]['broad']:.1f} by {head[n]['tall']:.1f} px"]))
    labels.append((kx - x0, ky - y0, ['the knight', "the game's own"]))
    big = patch.resize((patch.width * BIG, patch.height * BIG), Image.NEAREST)

    # 2. the clip, a cell a key
    cells = case['clip'] + ['was:' + k for k in case['keys']]
    left_px = max(figs[n][1] * f for n in cells) + CELL_PAD_L * per
    right_px = max(small[n].width - figs[n][1] * f for n in cells) + CELL_PAD_L * per
    cw, ch = round(left_px + right_px), round((CELL_ABOVE_L + CELL_BELOW_L) * per)
    floor = still.crop((FLOOR_AT[0], FLOOR_AT[1], FLOOR_AT[0] + cw, FLOOR_AT[1] + ch))
    if floor.size != (cw, ch) or FLOOR_AT[0] + cw > still.width or FLOOR_AT[1] + ch > still.height: stop('the clip\'s piece of floor leaves the still')

    def cell(n):
        im, to_anchor, under, _ = figs[n]; sm = small[n]; c = floor.copy()
        px, py = round(left_px - to_anchor * f), round(CELL_ABOVE_L * per + under * f - sm.height)
        if px < 0 or py < 0 or px + sm.width > cw or py + sm.height > ch: stop(f'{n} leaves its cell')
        c.paste(sm, (px, py), sm)
        return c
    now = [cell(n) for n in case['clip']]; then = [cell('was:' + n if n in case['keys'] else n) for n in case['clip']]
    for i, n in enumerate(case['clip']):
        same = np.array_equal(np.asarray(now[i]), np.asarray(then[i]))
        if (n in case['keys']) == same: stop(f'the clip\'s two strips are {"equal" if same else "not equal"} in cell {i + 1}')

    def strip(cs):
        s = Image.new('RGB', (len(cs) * cw * BIG + (len(cs) - 1) * 6, ch * BIG), (24, 24, 28))
        for i, c in enumerate(cs): s.paste(c.resize((cw * BIG, ch * BIG), Image.NEAREST), (i * (cw * BIG + 6), 0))
        return s
    s_was, s_now = strip(then), strip(now)

    yards = index['yardsticks'][index['keys'][case['keys'][0]]['sheet'].split('/')[-1]]
    own = {k: yards.get('sizeOfEach', {}).get(k) or dict(size=yards['size'], agrees=yards['agrees']) for k in case['keys']}      # `sizeOf` a list, or one key
    figure1 = yards.get('yardstickSize', yards['size'])
    f_t, f_h, f_b, f_s = (ImageFont.truetype(LS.BOLD, 30), ImageFont.truetype(LS.BOLD, 20), ImageFont.truetype(LS.FONT, 18), ImageFont.truetype(LS.FONT, 15))
    wide = 2 * M + max(big.width, s_was.width)
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    pct = lambda v: f"{(v - 1) * 100:+.0f} percent"
    hb = lambda n: f"{head[n]['broad']:.1f} by {head[n]['tall']:.1f}"
    says = [
        f"THE HEADS, in px of the game at 100 percent of the wide window ({per:.0f} px a L; a px of a key is {f:.3f} px here). By the boxes of heads.json (my eye, STATED, good to about a px of the game): the walk's two keys "
        f"{hb(WALK[0])} and {hb(WALK[1])}, their middle {mid_b:.1f} by {mid_t:.1f}; the bound is {BOUND * 100:.0f} percent each way in width: {mid_b * (1 - BOUND):.1f} to {mid_b * (1 + BOUND):.1f} broad. "
        + ' '.join(f"{WORDS[k].upper()}: was {hb('was:' + k)} ({pct(head['was:' + k]['broadOver'])} broad), IS {hb(k)} ({pct(head[k]['broadOver'])} broad, {pct(head[k]['tallOver'])} tall): "
                   + ("within the bound." if within[k] else "NOT WITHIN THE BOUND.") for k in case['keys']),
        "A SECOND READING that no eye makes, the paint's own columns from the back of the hair to the nose's tip: the walk "
        + ' and '.join(f"{head[w]['paint']:.1f}" for w in WALK) + '; '
        + '; '.join(f"{WORDS[k]} was {head['was:' + k]['paint']:.1f} ({pct(head['was:' + k]['paintOver'])}), is {head[k]['paint']:.1f} ({pct(head[k]['paintOver'])})" for k in case['keys']) + '.',
        "THE BODY UNDER IT: the take was passed each key as it was cut, with the walk's head laid on by code a little smaller (head-row.py), and asked to keep the body. Each key is cut by the size the tool drew ITS OWN BODY at "
        "(the passed-in figure laid without its head): "
        + ', '.join(f"{WORDS[k]} {own[k]['size']} (the fit agrees {own[k]['agrees']})" for k in case['keys'])
        + f"; the sheet's figure 1 came at {figure1}. The keys' boxes on the canvas: "
        + ', '.join(f"{WORDS[k]} was {index_was['keys'][k]['box'][2]} by {index_was['keys'][k]['box'][3]} px and is {index['keys'][k]['box'][2]} by {index['keys'][k]['box'][3]}" for k in case['keys']) + '.',
        FAULTS[case_name],
    ]
    foot_w = [f"The floor and the knight are the game's own page (npm run view) on step {facts['floor']['step']} of my ride of {facts['level']}, seed {facts['seed']}; the replay came equal on a second ride. Vane is laid by this script, "
              "each key with its own frame of edge/ over it as the code lays the dark edge: the game does not draw the lord yet, so nothing of the game moves him and no rate of the clip is typed; a cell is a change of key, not a tick. "
              "Proven before writing: each retaken key differs from what it was; no two figures laid are equal; each figure beside the knight is read back as tall as its factor says, its lowest paint where it was laid; the clip's two "
              "strips are equal in every cell but the retaken keys'.",
              f"Tree: {tree}. {LS.STATUS}"]
    title = LS.wrap(probe, f"Dusk Knight: Castellan Vane, {case['title']}, beside the keys as they were, {case['besideSay']}; the knight beside him; {case['playSay']}. Wide window, 100 and 300 percent", f_t, wide - 2 * M)
    says_l = [l for para in says for l in LS.wrap(probe, para, f_b, wide - 2 * M) + ['']]
    foot_l = [l for para in foot_w for l in LS.wrap(probe, para, f_s, wide - 2 * M)]
    blocks = [(f"SIDE BY SIDE, 100 percent ({per:.0f} px a L), in the order named under the larger one", patch, [], 1), (f"THE SAME, {BIG * 100} percent, no smoothing", big, labels, BIG),
              (f"THE CLIP WITH THE KEYS AS THEY WERE, {BIG * 100} percent: {case['clipSay']}", s_was, [], 1), (f"THE CLIP WITH THE KEYS RETAKEN, {BIG * 100} percent: {case['clipSay']}", s_now, [], 1)]
    high = M + len(title) * 38 + 8 + len(says_l) * 24 + sum(26 + b[1].height + GAP for b in blocks) + len(foot_l) * 20 + M
    s = Image.new('RGB', (wide, high), (24, 24, 28)); d = ImageDraw.Draw(s)
    y = M
    for l in title: d.text((M, y), l, font=f_t, fill=(255, 255, 255)); y += 38
    y += 8
    for l in says_l: d.text((M, y), l, font=f_b, fill=(232, 232, 232)); y += 24
    for label, pic, labs, times in blocks:
        d.text((M, y), label, font=f_h, fill=(255, 214, 120)); s.paste(pic, (M, y + 26))
        for cx, gy, wd in labs:
            for i, w in enumerate(wd):
                tw = d.textlength(w, font=f_s)
                tx, ty = M + cx * times - tw / 2, y + 26 + gy * times + 8 * times + i * 19
                tx = min(max(tx, M + 3), M + pic.width - tw - 3)
                if ty + 18 > y + 26 + pic.height: continue
                d.rectangle((tx - 3, ty - 1, tx + tw + 3, ty + 18), fill=(24, 24, 28)); d.text((tx, ty), w, font=f_s, fill=(255, 255, 255))
        y += 26 + pic.height + GAP
    for l in foot_l: d.text((M, y), l, font=f_s, fill=(210, 210, 210)); y += 20
    out = os.path.join(HERE, 'proof'); os.makedirs(out, exist_ok=True)
    name = f"Dusk Knight - {case['what']} - {wide}x{high}.jpg"
    for old in glob.glob(os.path.join(out, f"Dusk Knight - {case['what']} - *")): os.remove(old)
    s.save(os.path.join(out, name), quality=LS.QUALITY)
    if os.path.getsize(os.path.join(out, name)) > LS.MOST: stop(f'{name} is over the proof\'s limit ({os.path.getsize(os.path.join(out, name))} B)')
    rnd = lambda h_: {k: (round(v_, 2) if isinstance(v_, float) else v_) for k, v_ in h_.items()}
    rec = dict(made_by='head-sheet.py', case=case_name, tree=tree, window=WINDOW, pxPerL=round(per, 3), keyToGame=round(f, 5), was=was, bound=BOUND,
               heads={n: rnd(head[n]) for n in names}, walkMiddle=dict(broad=round(mid_b, 2), tall=round(mid_t, 2), paint=round(mid_p, 2)), withinTheBound=within,
               readBy='the boxes of heads.json, my eye: STATED; `paint` is the silhouette\'s own columns, read by this script',
               body={k: dict(size=own[k]['size'], agrees=own[k]['agrees'], boxWas=index_was['keys'][k]['box'], boxIs=index['keys'][k]['box']) for k in case['keys']},
               figure1=figure1, beside=rec_f, clip=case['clip'], floor=dict(step=facts['floor']['step'], seed=facts['seed'], level=facts['level']),
               sheet=dict(file=name, bytes=os.path.getsize(os.path.join(out, name))))
    json.dump(rec, open(os.path.join(out, f'head-sheet-{case_name}.json'), 'w'), indent=1)
    print('written', name, rec['sheet']['bytes'], 'B; within the bound:', within)
    for n in names: print(f"  {n:22s} {hb(n)} px ({pct(head[n]['broadOver'])}, {pct(head[n]['tallOver'])}); paint {head[n]['paint']}")


# what I saw on the sheet at full size, by the kinds of kit/FAULTS.md (my eye: STATED)
FAULTS = {'p3-thrust-tell': "WHAT A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; my eye, STATED). Does not match the approved picture: the tool painted both bodies anew, close but not stroke for stroke (the tatters of the "
          "tabard's hem, the mail's rings); in tell 1 the pike's blade stands further in than it was (the key's box is 12 px of the key narrower, near 3.5 px of the game). Flicker or pop: both figures stand a little left of where "
          "they stood on the anchor (6 and 4 px of the key by my fit of new over old below the collar, under 2 px of the game), so the body may step a pixel between the guard and tell 1. Blurry where it should be sharp: at 300 "
          "percent both faces read as sharp as the retaken rest's, brow and eye apart; the hair of tell 1 is a little smoother than the walk's. The second reading puts tell 2 further out than the box does because in that key "
          "it takes in the fore collar under the beard; the box is the measure the bound is laid on.",
          'p3-thrust-recopen': "WHAT A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; my eye, STATED). Does not match the approved picture: the key as it was held his head raised with the mouth open, the gasp of the "
          "open recovery; the walk's head laid on is bowed with the mouth shut, so the gasp is gone (the road ruled for these keys lays the walk's head on). One thing reads as another: right of the beard the far shoulder's "
          "edge, which the larger head covered, came as a black spur about 4 by 6 px of the game with no steel in it. Flicker or pop, not this cure's: recovery 1, the key before it in the clip, holds a head 22.5 by 30.3 px "
          "(+10 percent broad, +13 percent tall) and is not one of the seven; beside the retaken key the head now shrinks at that change of key. Blurry where it should be sharp: at 300 percent the face reads as sharp as the "
          "retaken rest's. The second reading takes in that spur and the fore collar; the box is the measure the bound is laid on."}

if __name__ == '__main__':
    main()
