#!/usr/bin/env python3
"""CASTELLAN VANE, TWO ROWS OF PHASE 3'S LOOK LIST CURED BY THE CUT ALONE, EACH KEY BESIDE THE KEY IT REPLACES (the
lead's kp21 of Dec 10, 2026, 4:45 AM MT: `under the guard each cure is a working picture, shown on a sheet beside the
picture it replaces, and called finished by no one before the look sample is approved`). No take.

  python3 assets-src/body-la1-castellan-vane/look-rows-sheet.py "<the tree's words>"
      from the repo's root, after boots-before.py, cut-keys.py, make-part.py and derive.py

ROW O1649 (2): the thrust's tell of Phase III, keys 1 and 2, whose heads were retaken on Dec 5; the tool repainted
the whole figure and tell 1 stood left of its old boots. The cut slides it to them (keys.json, `bootsOf`).
ROW O1650 (2): the thrust's open recovery, whose retake left a black horn right of his beard. The cut clears the
place (keys.json, `takenOut`).

THE KEYS AS THEY WERE are read by `git show` from WAS, the hand-in this cure stands over; the keys as cut are the
files as they lie. Each is laid with its own frame of edge/ over it, as the code lays the dark edge, at the part's one
factor for the wide window. THE GROUND IS A FLAT COLOUR, a pick of this sheet (GROUND): no floor of the game and no
still of the game; the game's own stills wait for the pack of these keys.

IT PROVES BEFORE IT WRITES, and stops with `NOT PROVEN` where one does not hold:
  - a key keys/index.json says was slid IS the key of WAS moved by that many columns, pixel for pixel, and differs
    from it; a key the index says was slid by nothing is the key of WAS, pixel for pixel;
  - the key with a place taken out IS the key of WAS outside the place, holds no paint in it, and the key of WAS held
    there the count the index names;
  - every other key laid here is the key of WAS, pixel for pixel;
  - on the sheet, a cell of a changed key differs between the two states and a cell of an unchanged key is one
    picture in both.
A PROBE OF MINE (STATED; tests/world/rider/vane-look-rows.test.ts holds the boots): for the tell's keys, how far the
columns of the lowest rows stand from the columns of the key before the retake (boots-before.json), as the key was
and as cut.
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
WAS = 'e05f08e5bd896a0ca2a1eeeb5dff61b712e0af53'            # the hand-in this cure stands over: its keys are the keys as they were
TELL = ['p3-guard-1', 'p3-v2-tell-1', 'p3-v2-tell-2', 'p3-v2-tell-3']
OPEN = ['p3-v2-strike-2', 'p3-v2-recopen-1']
WORDS = {'p3-guard-1': 'the guard', 'p3-v2-tell-1': 'tell 1', 'p3-v2-tell-2': 'tell 2', 'p3-v2-tell-3': 'tell 3', 'p3-v2-strike-2': 'the strike\'s end', 'p3-v2-recopen-1': 'the open recovery'}
PX_FROM = 'head-strip.json'                                 # proof/: the px a L of the wide window as head-strip.py read it off the game's own still; not typed here
# the sheet's own picks (PICKS, mine), no number of the game
GROUND = (104, 98, 92)             # the flat ground under every figure
CELL_PAD, CELL_UNDER = 10, 8       # px of the game beside the widest figure and under the anchor's line
BIG = 3                            # the close look, nearest pixel
BOOT_ROWS_OVER = 2.0               # the boots' close look shows this many times the counted rows
BOOT_PAD = 40                      # px of the key beside the boots in their close look
HEAD_PAD = (70, 40, 110, 60)       # px of the key left of, over, right of and under the place taken out, in its close look
HEAD_BIG = 4
KEY_BIG = 2                        # a close look of the key's own pixels, each drawn this many times, nearest pixel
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
    index = json.load(open(os.path.join(HERE, 'keys', 'index.json')))['keys']
    part = json.load(open(os.path.join(HERE, 'part.json')))
    before = json.load(open(os.path.join(HERE, spec['bootsOf']['record'])))
    strip_rec = json.load(open(os.path.join(HERE, 'proof', PX_FROM)))      # the px a L head-strip.py read off the game's own still of this window
    if strip_rec['window'] != 'wide': stop(f'{PX_FROM} is not of the wide window')
    per = strip_rec['pxPerL']
    f = per * part['size']['L'] / part['size']['px']

    def was(sub, n):
        rel = os.path.relpath(os.path.join(HERE, sub, n + '.png'), ROOT)
        return Image.open(io.BytesIO(subprocess.run(['git', '-C', ROOT, 'show', f'{WAS}:{rel}'], capture_output=True, check=True).stdout)).convert('RGBA')
    now = lambda sub, n: Image.open(os.path.join(HERE, sub, n + '.png')).convert('RGBA')
    px = lambda im: np.asarray(im)

    slid = {n: index[n]['bootsSlide'] for n in spec['bootsOf']['keys']}
    taken = spec['takenOut']['keys']
    changed = [n for n, by in slid.items() if by] + list(taken)
    for n in TELL + OPEN:
        a, b = px(was('keys', n)), px(now('keys', n))
        if n in slid:
            moved = np.zeros_like(a); by = slid[n]
            if by > 0: moved[:, by:] = a[:, :-by]
            elif by < 0: moved[:, :by] = a[:, -by:]
            else: moved = a
            if not np.array_equal(moved, b): stop(f'{n} as cut is not the key of {WAS[:8]} moved by {by} columns, pixel for pixel')
            if by and np.array_equal(a, b): stop(f'{n} as cut is the key as it was')
        elif n in taken:
            pl = taken[n]; place = np.zeros(a.shape[:2], bool)
            (ax, ay), (bx, by_) = pl['line']
            for x in range(pl['columns'][0], pl['columns'][1] + 1): place[pl['top']:round(ay + (x - ax) * (by_ - ay) / (bx - ax)), x] = True
            if not np.array_equal(a[~place], b[~place]): stop(f'{n} as cut differs from the key of {WAS[:8]} outside the place taken out')
            if (b[place][:, 3] > 0).any(): stop(f'{n} holds paint in the place taken out')
            if int((a[place][:, 3] > 0).sum()) != index[n]['takenOutPx']: stop(f'{n}: the key of {WAS[:8]} held another count in the place than the index names')
        elif not np.array_equal(a, b): stop(f'{n} is not the key of {WAS[:8]}, and no rule of this cure names it')

    def laid(key, edge):
        both = key.copy(); both.alpha_composite(edge)
        a = px(both)[..., 3] > LS.ALPHA_MIN; ys, xs = np.where(a)
        x0, y0, x1, y1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
        return both.crop((x0, y0, x1, y1)), cv['footX'] - x0, y1 - cv['footY']
    figs = {}
    for n in TELL + OPEN:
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
    for n in TELL + OPEN:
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

    # the boots' probe and their close look (px of the key, the foot's line the lowest row)
    rows = before['rows']
    def columns(key):
        return (px(key)[cv['footY'] - rows:cv['footY'], :, 3] > before['paintIsCoverOver']).sum(0)
    def off(n, key):
        rec = before['keys'][n]; w = np.zeros(cv['width'], int); w[rec['first']:rec['first'] + len(rec['columns'])] = rec['columns']
        best, least = 0, None; c = columns(key)
        for dx in range(-before['reach'], before['reach'] + 1):
            m = np.zeros_like(c)
            if dx >= 0: m[dx:] = c[:len(c) - dx]
            else: m[:dx] = c[-dx:]
            cost = int(np.abs(w - m).sum())
            if least is None or cost < least or (cost == least and abs(dx) < abs(best)): best, least = dx, cost
        return best
    boots = {n: dict(was=off(n, was('keys', n)), cut=off(n, now('keys', n))) for n in slid}
    for n in slid:
        if boots[n]['cut'] != 0: stop(f'{n} as cut stands {boots[n]["cut"]} columns off the boots it had')
        if boots[n]['was'] != slid[n]: stop(f'{n} as it was stood {boots[n]["was"]} columns off the boots it had, and the index names a slide of {slid[n]}')

    def old_boots(n):
        """the key before the retake, by the record's own sha"""
        rel = os.path.relpath(os.path.join(HERE, 'keys', n + '.png'), ROOT)
        return Image.open(io.BytesIO(subprocess.run(['git', '-C', ROOT, 'show', f"{before['keys'][n]['from']}:{rel}"], capture_output=True, check=True).stdout)).convert('RGBA')

    def boot_look(n, key):
        rec = before['keys'][n]; x0, x1 = rec['first'] - BOOT_PAD, rec['first'] + len(rec['columns']) + BOOT_PAD
        y0, y1 = cv['footY'] - round(rows * BOOT_ROWS_OVER), cv['footY'] + 6
        c = Image.new('RGBA', (x1 - x0, y1 - y0), GROUND + (255,)); c.alpha_composite(key.crop((x0, y0, x1, y1)))
        o = px(old_boots(n).crop((x0, y0, x1, y1)))[..., 3] > LS.ALPHA_MIN
        rim = o & ~(np.roll(o, 1, 0) & np.roll(o, -1, 0) & np.roll(o, 1, 1) & np.roll(o, -1, 1))       # the old boots' outline, one px
        p = px(c).copy(); p[rim] = TICK + (255,)
        c = Image.fromarray(p, 'RGBA').convert('RGB')
        return c.resize((c.width * KEY_BIG, c.height * KEY_BIG), Image.NEAREST)
    looks = [(f"{WORDS[n]} AS IT WAS", boot_look(n, was('keys', n))) for n in slid if slid[n]] + [(f"{WORDS[n]} AS CUT", boot_look(n, now('keys', n))) for n in slid if slid[n]]
    if np.array_equal(px(looks[0][1]), px(looks[-1][1])): stop('the boots\' two close looks are one picture')

    def head_look(n, key, edge):
        pl = taken[n]; ys = [p[1] for p in pl['line']]
        x0, y0, x1, y1 = pl['columns'][0] - HEAD_PAD[0], pl['top'] - HEAD_PAD[1], pl['columns'][1] + HEAD_PAD[2], max(ys) + HEAD_PAD[3]
        both = key.copy(); both.alpha_composite(edge)
        c = Image.new('RGBA', (x1 - x0, y1 - y0), GROUND + (255,)); c.alpha_composite(both.crop((x0, y0, x1, y1)))
        sm = LS.scaled(both.crop((x0, y0, x1, y1)), f); g = Image.new('RGB', sm.size, GROUND); g.paste(sm, (0, 0), sm)
        return c.convert('RGB').resize((c.width * KEY_BIG, c.height * KEY_BIG), Image.NEAREST), g.resize((g.width * HEAD_BIG * 2, g.height * HEAD_BIG * 2), Image.NEAREST)
    hn = list(taken)[0]
    h_was, h_now = head_look(hn, was('keys', hn), was('edge', hn)), head_look(hn, now('keys', hn), now('edge', hn))
    for a, b in zip(h_was, h_now):
        if np.array_equal(px(a), px(b)): stop('the head\'s two close looks are one picture')

    def beside(pairs, f_l):
        w = sum(p[1].width for p in pairs) + APART * (len(pairs) - 1); h = max(p[1].height for p in pairs) + 24
        s = Image.new('RGB', (w, h), DARK); d = ImageDraw.Draw(s); x = 0
        for label, pic in pairs:
            d.text((x, 0), label, font=f_l, fill=(232, 232, 232)); s.paste(pic, (x, 24)); x += pic.width + APART
        return s

    f_t, f_h, f_b, f_s = (ImageFont.truetype(LS.BOLD, 30), ImageFont.truetype(LS.BOLD, 20), ImageFont.truetype(LS.FONT, 18), ImageFont.truetype(LS.FONT, 15))
    order = lambda keys, state: [('was:' + n if state == 'was' else n) for n in keys]
    t_small = beside([('AS IT WAS', strip(order(TELL, 'was'), 1)), ('AS CUT', strip(order(TELL, 'cut'), 1))], f_b)
    o_small = beside([('AS IT WAS', strip(order(OPEN, 'was'), 1)), ('AS CUT', strip(order(OPEN, 'cut'), 1))], f_b)
    names = lambda keys: ', '.join(WORDS[n].upper() if n in changed else WORDS[n] for n in keys)
    game = lambda n: abs(slid[n]) * f
    side = lambda by: 'right' if by > 0 else 'left'
    slid_say = '; '.join(f"{WORDS[n]} stood {abs(boots[n]['was'])} px of the key off the boots it had and is slid {abs(slid[n])} px to our {side(slid[n])} ({game(n):.1f} px of the game)" if slid[n]
                         else f"{WORDS[n]} stood on the boots it had and is the key it was, pixel for pixel" for n in slid)
    blocks = [
        (f"ROW O1649 (2). The thrust's tell at 100 percent ({per:.0f} px a L): {names(TELL)}. The tick under a cell is his anchor's column", t_small),
        (f"THE TELL AS IT WAS, {BIG * 100} percent, no smoothing", strip(order(TELL, 'was'), BIG)),
        (f"THE TELL AS CUT, {BIG * 100} percent, no smoothing", strip(order(TELL, 'cut'), BIG)),
        (f"THE BOOTS, the key's own pixels each drawn {KEY_BIG} times (a px of the key is {f:.3f} px of the game): the line is the outline of the boots the key had before its head was retaken ({list(before['keys'].values())[0]['from'][:8]})", beside(looks, f_b)),
        (f"ROW O1650 (2). The thrust's end and the open recovery at 100 percent: {names(OPEN)}", o_small),
        (f"THE OPEN RECOVERY AS IT WAS and AS CUT, {BIG * 100} percent, no smoothing", beside([('AS IT WAS', strip(['was:' + hn], BIG)), ('AS CUT', strip([hn], BIG))], f_b)),
        (f"THE PLACE: at the size of the game {HEAD_BIG * 2} times enlarged, no smoothing (left pair), and the key's own pixels each drawn {KEY_BIG} times (right pair)",
         beside([('AS IT WAS', h_was[1]), ('AS CUT', h_now[1]), ('AS IT WAS, the key', h_was[0]), ('AS CUT, the key', h_now[0])], f_b)),
    ]
    wide = 2 * M + max(b[1].width for b in blocks)
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    says = [
        "THE ORDER (the lead's kp21, Dec 10, 2026, 4:45 AM MT): `They are cures of faults you named yourself for the look list of Phase 3: under the guard each cure is a working picture, shown on a sheet beside the picture it "
        "replaces, and called finished by no one before the look sample is approved.` TWO CURES BY THE CUT ALONE, NO TAKE, nothing painted in. These are working pictures.",
        f"ROW O1649 (2), `both figures stand a little left of where they stood on the anchor`: the retake of Dec 5 repainted the whole figure with the head. Measured on the boots (the lowest {rows} rows of the key over the foot's "
        f"line, column by column, against the key before the retake): {slid_say}. No slide is typed: cut-keys.py finds it (keys.json, `bootsOf`; boots-before.json). "
        f"ROW O1650 (2), `a black spur ... right of the beard`: the cut clears {index[hn]['takenOutPx']} px of the key in the place keys.json names (`takenOut`), from the beard's edge to the pauldron's, down to a line from under "
        "the beard's tip to the pauldron's top; what lies under the line stays.",
        SEEN,
    ]
    foot_w = [f"Laid by this script, no still of the game: each key with its own frame of edge/ over it at the part's one factor for the wide window ({per:.0f} px a L, as head-strip.py read it off the game's own still: proof/head-strip.json), on a flat ground that is this sheet's "
              f"pick and no floor of the game. The keys as they were are read by git from {WAS[:8]}. Proven before writing: tell 1 as cut is that key moved by the columns the index names, pixel for pixel; tell 2 is that key; the open "
              "recovery is that key outside the place and holds no paint in it; every other key laid is that commit's; a cell of a changed key differs between the two states and a cell of an unchanged key is one picture. "
              "NOT RUN: the game's own stills of these keys; they wait for the pack.",
              f"Tree: {tree}. {LS.STATUS}"]
    title = LS.wrap(probe, "Dusk Knight: Castellan Vane Phase III, two rows of the look list cured by the cut alone: the thrust's tell 1 slid to its old boots, the open recovery's black horn taken out. As it was and as cut, wide window, 100 and 300 percent", f_t, wide - 2 * M)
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
    what = "Castellan Vane Phase III, the thrust's tell 1 slid to its old boots and the open recovery's black horn taken out, as it was and as cut, wide window at 100 and 300 percent"
    name = f"Dusk Knight - {what} - {wide}x{high}.jpg"
    for old in glob.glob(os.path.join(out, f"Dusk Knight - {what} - *")): _removes_nothing(old)
    s.save(os.path.join(out, name), quality=LS.QUALITY, optimize=True, progressive=True)
    size = os.path.getsize(os.path.join(out, name))
    if size > LS.MOST: _removes_nothing(os.path.join(out, name)); stop(f'{name} is over the proof\'s limit ({size} B)')
    rec = dict(made_by='look-rows-sheet.py', was=WAS, tree=tree, window='wide', pxPerL=per, keyToGame=round(f, 3), ground=list(GROUND),
               boots=dict(what='columns the key\'s lowest rows stand off the boots of the key before its head was retaken, as it was and as cut; the test holds the cut', rows=rows, keys=boots),
               slid=slid, takenOutPx={n: index[n]['takenOutPx'] for n in taken}, changed=changed, gameStills='NOT RUN: they wait for the pack', sheet=dict(file=name, bytes=size))
    json.dump(rec, open(os.path.join(out, 'look-rows-sheet.json'), 'w'), indent=1); open(os.path.join(out, 'look-rows-sheet.json'), 'a').write('\n')
    print('written', name, size, 'B'); print(' ', slid_say)


# what I saw on the sheet at full size (my eye: STATED), by the kinds of kit/FAULTS.md
SEEN = ("WHAT I SAW at 100 and at 300 percent (my eye, STATED; the kinds of kit/FAULTS.md). THE TELL: as cut, tell 1's boots lie inside the outline of the boots it had (the close look); as it was they stood left of it. "
        "At 100 percent the slide is under two px of the game and I cannot tell the two rows of cells apart by eye: whether the step is felt is seen in play alone, and the game's own stills are NOT RUN. What a fresh eye would "
        "still fault in this tell, and this cure does not touch: motion that stutters: tell 1 draws his feet together between the guard's broad stance and tell 2's broad stance, so he steps in and out again within the tell; "
        "and flicker or pop: the halberd's head goes from low at the guard to over his shoulder in tell 1 and level in tell 2. Both are of the pictures, not of the cut. "
        "THE OPEN RECOVERY: as cut the black horn no longer stands up beside the beard over the pauldron's top; at the size of the game the black right of the beard is about two px lower. What a fresh eye would still fault: "
        "visible seam or edge: a black notch stays between the beard and the far shoulder, about three px of the game each way, where the dark edge fills the gap the paint left; it reads as the shade under the beard, heavier "
        "than the edge elsewhere on him. Nothing is painted in, so the shoulder's line there is the take's and is not drawn through. NOT FINISHED: no painted look is called finished before Brandon has approved the look sample.")

if __name__ == '__main__':
    main()
