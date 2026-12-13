#!/usr/bin/env python3
"""THE BANNER'S CLIP WITH TWO KEYS MIRRORED, A TRIAL ON ONE SHEET, NOTHING CUT (the lead's ruling of Dec 5, 2026,
2:04 PM MT on the halberd that changes sides in Phase II's banner clip: `it IS cured, cheapest first: (a) a sheet with
tell 2 and the strike MIRRORED by script in the clip, no take (the game mirrors every body for its facing already, so a
mirrored light is no new fault); judge on it whether the strap across his chest or the light then pops worse than the
halberd did`).

  python3 assets-src/body-la1-castellan-vane/mirror-sheet.py "<the tree's words>"
      from the repo's root, after cut-keys.py, make-part.py and derive.py, and after the floor's stills (the Fox's
      look.json, `floors`: the game's own page, `npm run view`, on a step of my ride where the knight stands alone)

WHAT IS MIRRORED: the key and its own frame of edge/, each turned left for right on its canvas (column x goes to the
canvas' width less one less x; the anchor's column stands at the canvas' middle, so his ground point stays within half
a px of the key, a seventh of a px of the game). No key of keys/ and no frame of edge/ is written: the mirrored
pictures live in this script's memory alone.

THE CLIP: the game holds no clip of the lord yet, so no rate is typed: a cell a key, in the clip's order, every cell
the same piece of the game's floor with his anchor on the same pixel, so that the eye going from cell to cell sees what
a change of key moves. Two strips: the keys as they are, and with the named keys mirrored.

TWO PROBES OF MINE beside the eye (STATED until a test holds them). THE SHAPES: for each change of key, the share of
the two figures' paint that lies in one of them alone (0: the same shape; 1: no pixel shared), both ways. THE LIGHT:
the mean lightness (0 to 255) of the paint under the head's box of heads.json, left and right of the box's middle
column (`TRUNK_ROWS` rows, `TRUNK_HALF` columns a side, px of the key); an arm that lies in the box is read with the
trunk (tell 4's raised arm lies in its left half).

AFTER THE CUT (the lead's YES of Dec 5, 2026, 2:23 PM MT; keys.json, `mirrored`; cut-keys.py turns the two keys) the
same script makes the sheet of the cut: the strip `as it was` is laid from the keys and edge frames of the commit WAS
(read by git, the hand-in before the cut), the strip `as cut` from the files as they lie, and it is proven first that
each cut key and its edge frame ARE the commit's turned left for right, pixel for pixel: the cut is the trial the lead
looked at and nothing else. The head's box of a cut key is heads.json's as it lies; of the key as it was, that box
turned back.

IT PROVES BEFORE IT WRITES: a mirrored key differs from the key; mirrored twice it is the key again, pixel for pixel;
it holds as many painted px as the key and its lowest paint lies on the same row; the two strips are equal in every
cell but the mirrored keys' and differ there. Where one does not hold it stops with `NOT PROVEN`.
"""
import glob, importlib.util, io, json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps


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
CLIP = ['p2-v6-tell-1', 'p2-v6-tell-2', 'p2-v6-tell-3', 'p2-v6-tell-4', 'p2-v6-strike-1', 'p2-v6-rec-1']
MIRRORED = ['p2-v6-tell-2', 'p2-v6-strike-1']                    # the ruling's two
WAS = 'b4f8abccd8be54ada1d3277c0d79a4e5424aaf2f'                 # the hand-in before the cut: its keys are the keys as they were
WORDS = {'p2-v6-tell-1': 'tell 1', 'p2-v6-tell-2': 'tell 2', 'p2-v6-tell-3': 'tell 3', 'p2-v6-tell-4': 'tell 4', 'p2-v6-strike-1': 'the strike', 'p2-v6-rec-1': 'the recovery'}
# the sheet's own picks (PICKS, mine), no number of the game
CELL_PAD_L, CELL_ABOVE_L, CELL_BELOW_L = 0.12, 3.5, 0.3          # a cell: the room beside the widest key, over and under the anchor
TRUNK_ROWS, TRUNK_HALF = 220, 110                                # the light's probe: the box under the head, in px of the key
HEAD_ROOM_L = 0.2                                                # the floor kept over a figure's top; over that the cell is left dark (the sheet's bytes)
FLOOR_AT = (40, 640)                                             # the cells' piece of floor: its top left on the still, clear of the knight and of the bar
BIG = 3
M, GAP, APART = 28, 18, 40
DARK = (24, 24, 28)


def stop(why):
    print('NOT PROVEN: ' + why); sys.exit(1)


def main():
    if len(sys.argv) != 2: raise SystemExit(__doc__)
    tree = sys.argv[1]
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    cv = spec['canvas']
    done = [n for n in MIRRORED if n in spec.get('mirrored', {}).get('keys', [])]
    if done and done != MIRRORED: stop(f'keys.json names {done} as mirrored, this sheet is of {MIRRORED}')
    cut = bool(done)

    def was(sub, n):
        rel = os.path.relpath(os.path.join(HERE, sub, n + '.png'), ROOT)
        return Image.open(io.BytesIO(subprocess.run(['git', '-C', ROOT, 'show', f'{WAS}:{rel}'], capture_output=True, check=True).stdout)).convert('RGBA')
    heads = json.load(open(os.path.join(HERE, 'heads.json')))['boxes']
    part = json.load(open(os.path.join(HERE, 'part.json')))
    fl = json.load(open(os.path.join(ROOT, FOX)))['floors'][WINDOW]
    facts = json.load(open(os.path.join(ROOT, fl['facts'])))
    g = glob.glob(os.path.join(ROOT, fl['still'], '*.png'))
    if len(g) != 1: stop(f'{len(g)} stills')
    if facts.get('secondRideEqual') is not True: stop('the ride was not found equal on a second ride')
    still = Image.open(g[0]).convert('RGB')
    per = still.width / facts['floor']['view']['w']
    f = per * part['size']['L'] / part['size']['px']
    if cv['footX'] * 2 != cv['width']: stop('the anchor\'s column is not the canvas\' middle: a mirror would move his ground point')

    def laid(key, edge):
        """(the key with its edge over it, trimmed; px from its left edge to the anchor's column; px of the anchor's line over its lowest paint; the key alone)"""
        both = key.copy(); both.alpha_composite(edge)
        a = np.asarray(both)[..., 3] > LS.ALPHA_MIN; ys, xs = np.where(a)
        x0, y0, x1, y1 = int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1
        return both.crop((x0, y0, x1, y1)), cv['footX'] - x0, y1 - cv['footY'], key

    figs = {}
    for n in CLIP:
        key = Image.open(os.path.join(HERE, 'keys', n + '.png')).convert('RGBA'); edge = Image.open(os.path.join(HERE, 'edge', n + '.png')).convert('RGBA')
        if n in MIRRORED and cut:      # the files as they lie are the mirrored ones: the key as it was is the commit's
            mk, me, key, edge = key, edge, was('keys', n), was('edge', n)
            if not np.array_equal(np.asarray(ImageOps.mirror(key)), np.asarray(mk)): stop(f'{n} as cut is not the key of {WAS[:8]} turned left for right, pixel for pixel')
            if not np.array_equal(np.asarray(ImageOps.mirror(edge)), np.asarray(me)): stop(f'the edge frame of {n} as cut is not that of {WAS[:8]} turned left for right, pixel for pixel')
        figs[n] = laid(key, edge)
        if n in MIRRORED:
            if not cut: mk, me = ImageOps.mirror(key), ImageOps.mirror(edge)
            if np.array_equal(np.asarray(mk), np.asarray(key)): stop(f'{n} mirrored is the key itself')
            if not np.array_equal(np.asarray(ImageOps.mirror(mk)), np.asarray(key)): stop(f'{n} mirrored twice is not the key')
            a, b = np.asarray(key)[..., 3] > LS.ALPHA_MIN, np.asarray(mk)[..., 3] > LS.ALPHA_MIN
            if a.sum() != b.sum() or np.where(a)[0].max() != np.where(b)[0].max(): stop(f'{n} mirrored holds other paint or stands on another row')
            figs['mirrored:' + n] = laid(mk, me)
    small = {n: LS.scaled(figs[n][0], f) for n in figs}
    left_px = max(figs[n][1] * f for n in figs) + CELL_PAD_L * per
    right_px = max(small[n].width - figs[n][1] * f for n in figs) + CELL_PAD_L * per
    cw, ch = round(left_px + right_px), round((CELL_ABOVE_L + CELL_BELOW_L) * per)
    if FLOOR_AT[0] + cw > still.width or FLOOR_AT[1] + ch > still.height: stop('the cells\' piece of floor leaves the still')

    def cell(n):
        c = still.crop((FLOOR_AT[0], FLOOR_AT[1], FLOOR_AT[0] + cw, FLOOR_AT[1] + ch))
        im, to_anchor, under, _ = figs[n]; sm = small[n]
        px, py = round(left_px - to_anchor * f), round(CELL_ABOVE_L * per + under * f - sm.height)
        if px < 0 or py < 0 or px + sm.width > cw or py + sm.height > ch: stop(f'{n} leaves its cell')
        c.paste(sm, (px, py), sm)
        return c
    tall = max((figs[n][0].height - figs[n][2]) * f for n in figs)
    if tall > CELL_ABOVE_L * per: stop('a figure is taller than its cell')
    order_is = CLIP; order_mir = ['mirrored:' + n if n in MIRRORED else n for n in CLIP]
    cells_is = [cell(n) for n in order_is]; cells_mir = [cell(n) for n in order_mir]
    for i, n in enumerate(CLIP):
        same = np.array_equal(np.asarray(cells_is[i]), np.asarray(cells_mir[i]))
        if n in MIRRORED and same: stop(f'the two strips are equal in cell {i + 1} ({n})')
        if n not in MIRRORED and not same: stop(f'the two strips are not equal in cell {i + 1} ({n})')

    def dark(c, n):
        """the floor over a figure's head room left dark, after the proof: the sheet's bytes alone"""
        c = c.copy()
        top = round(CELL_ABOVE_L * per - (figs[n][0].height - figs[n][2]) * f - HEAD_ROOM_L * per)
        if top > 0: c.paste(DARK, (0, 0, cw, top))
        return c

    def strip(cs, order, times):
        s = Image.new('RGB', (cw * times * len(cs) + (len(cs) - 1) * 6, ch * times), DARK); x = 0
        for c, n in zip(cs, order): s.paste(dark(c, n).resize((cw * times, ch * times), Image.NEAREST), (x, 0)); x += cw * times + 6
        return s

    def apart(a, b):
        """the share of two figures' paint that lies in one of them alone, on the canvas (the anchor on the anchor)"""
        def mask(n):
            im, to_anchor, under, _ = figs[n]; m = np.zeros((cv['height'], cv['width']), bool)
            x0, y1 = cv['footX'] - to_anchor, cv['footY'] + under
            m[y1 - im.height:y1, x0:x0 + im.width] = np.asarray(im)[..., 3] > LS.ALPHA_MIN
            return m
        ma, mb = mask(a), mask(b)
        return float((ma ^ mb).sum() / (ma | mb).sum())
    steps = [dict(change=f'{WORDS[CLIP[i]]} to {WORDS[CLIP[i + 1]]}', asItIs=round(apart(order_is[i], order_is[i + 1]), 3), mirrored=round(apart(order_mir[i], order_mir[i + 1]), 3)) for i in range(len(CLIP) - 1)]

    def light(n):
        """the mean lightness of the paint under the head, left and right of the head's middle column"""
        k = n.split(':')[-1]; key = figs[n][3]; b = list(heads[k])
        if k in MIRRORED and (n != k) != cut: b = [cv['width'] - b[2], b[1], cv['width'] - b[0], b[3]]     # heads.json holds the box of the key as it lies: the other state's box is that box turned
        a = np.asarray(key).astype(float); cx = (b[0] + b[2]) // 2
        lum = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]; paint = a[..., 3] > LS.ALPHA_MIN
        rows = slice(b[3], b[3] + TRUNK_ROWS); lc, rc = slice(cx - TRUNK_HALF, cx), slice(cx, cx + TRUNK_HALF)
        return round(float(lum[rows, lc][paint[rows, lc]].mean()), 1), round(float(lum[rows, rc][paint[rows, rc]].mean()), 1)
    lights = {n: light(n) for n in figs}
    side = lambda n: 'left' if lights[n][0] > lights[n][1] else 'right'

    small_is, small_mir = strip(cells_is, order_is, 1), strip(cells_mir, order_mir, 1)
    both_small = Image.new('RGB', (small_is.width + APART + small_mir.width, small_is.height), DARK); both_small.paste(small_is, (0, 0)); both_small.paste(small_mir, (small_is.width + APART, 0))
    big_is, big_mir = strip(cells_is, order_is, BIG), strip(cells_mir, order_mir, BIG)
    f_t, f_h, f_b, f_s = (ImageFont.truetype(LS.BOLD, 30), ImageFont.truetype(LS.BOLD, 20), ImageFont.truetype(LS.FONT, 18), ImageFont.truetype(LS.FONT, 15))
    wide = 2 * M + max(big_is.width, both_small.width)
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    names = ', '.join(WORDS[n] for n in MIRRORED)
    says = [
        f"THE ORDER (the lead, Dec 5, 2026, 2:04 PM MT): the halberd changes sides in the banner's clip; `a sheet with tell 2 and the strike MIRRORED by script in the clip, no take ...; judge on it whether the strap across his chest "
        f"or the light then pops worse than the halberd did`. " + (f"THE CUT IS MADE (the lead's YES of 2:23 PM MT: `the mirror is the lesser fault`): keys.json names {names} in `mirrored` and cut-keys.py turns them; the strip `as it was` is laid from the commit "
        f"{WAS[:8]}, the strip `as cut` from the files as they lie, and each cut key and its edge frame are proven to be the commit's turned left for right, pixel for pixel: the cut is the trial that was looked at. Mirrored: {names}, each key and its own dark edge turned left for right on its canvas; " if cut else
        f"THIS SHEET IS A TRIAL: no key and no edge frame of the part is changed. Mirrored here: {names}, each key and its own dark edge turned left for right on its canvas; ")
        + f"the anchor's column is the canvas' middle, so his ground point stays (within half a px of the key). A cell is a change of key, not a tick; every cell is the same piece of floor with his anchor on the same pixel.",
        "A PROBE OF MINE, STATED until a test holds it: the share of two neighbouring figures' paint that lies in one of them alone (0 the same shape, 1 nothing shared). "
        + ' '.join(f"{s['change']}: {s['asItIs']:.2f} as it is, {s['mirrored']:.2f} mirrored." for s in steps)
        + " It reads the shapes (the halberd, the banner, the limbs), not the strap and not the light. THE LIGHT, a second probe, STATED: the paint under the head, left and right of the head's middle (0 to 255): "
        + ', '.join(f"{WORDS[n]} {lights[n][0]:.0f} and {lights[n][1]:.0f} (the lighter on our {side(n)})" + (f", MIRRORED {lights['mirrored:' + n][0]:.0f} and {lights['mirrored:' + n][1]:.0f} (our {side('mirrored:' + n)})" if n in MIRRORED else '') for n in CLIP)
        + ". Tell 4's raised arm lies in its left half and darkens it.",
        SEEN,
    ]
    foot_w = [f"The floor is the game's own page (npm run view) on step {facts['floor']['step']} of my ride of {facts['level']}, seed {facts['seed']}; the replay came equal on a second ride. Vane is laid by this script, each key with its own "
              f"frame of edge/ over it as the code lays the dark edge, at the part's one factor ({per:.0f} px a L; a px of a key is {f:.3f} px here): the game does not draw the lord yet, so nothing of the game moves him and no rate of the "
              "clip is typed. Proven before writing: " + (f"each cut key and its edge frame are those of {WAS[:8]} turned left for right, pixel for pixel; " if cut else '') + "each mirrored key differs from the key, is the key again when mirrored twice, holds as many painted px and stands on the same row; the two strips are equal in every cell but the "
              "mirrored keys' and differ there. The floor over each figure's head room is left dark to keep the sheet under the proof's limit.",
              f"Tree: {tree}. {LS.STATUS}"]
    title = LS.wrap(probe, ("Dusk Knight: Castellan Vane Phase II, the Banner's clip as it was and as cut, tell 2 and the strike mirrored by code; no take. Wide window, 100 and 300 percent" if cut else
                            "Dusk Knight: Castellan Vane Phase II, the Banner's clip as it is and with tell 2 and the strike mirrored by script; a trial, nothing cut. Wide window, 100 and 300 percent"), f_t, wide - 2 * M)
    says_l = [l for para in says for l in LS.wrap(probe, para, f_b, wide - 2 * M) + ['']]
    foot_l = [l for para in foot_w for l in LS.wrap(probe, para, f_s, wide - 2 * M)]
    order_say = ', '.join(WORDS[n].upper() + ' (MIRRORED BELOW)' if n in MIRRORED else WORDS[n] for n in CLIP)
    order_say2 = ', '.join(WORDS[n].upper() + ', MIRRORED' if n in MIRRORED else WORDS[n] for n in CLIP)
    was_say, now_say = ('AS IT WAS', 'AS CUT, TWO KEYS MIRRORED') if cut else ('AS IT IS', 'WITH TWO KEYS MIRRORED')
    blocks = [(f"100 percent ({per:.0f} px a L). Left: the clip {was_say}. Right: {'as cut, ' if cut else ''}with {names} MIRRORED. The order: tell 1, tell 2, tell 3, tell 4, the strike, the recovery", both_small),
              (f"THE CLIP {was_say}, {BIG * 100} percent, no smoothing: {order_say}", big_is),
              (f"THE CLIP {now_say}, {BIG * 100} percent, no smoothing: {order_say2}", big_mir)]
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
    trial = "Castellan Vane Phase II, the Banner's clip as it is and with tell 2 and the strike mirrored by script, a trial, wide window at 100 and 300 percent"
    what = "Castellan Vane Phase II, the Banner's clip as it was and as cut with tell 2 and the strike mirrored by code, wide window at 100 and 300 percent" if cut else trial
    name = f"Dusk Knight - {what} - {wide}x{high}.jpg"
    for old in glob.glob(os.path.join(out, f"Dusk Knight - {what} - *")) + (glob.glob(os.path.join(out, f"Dusk Knight - {trial} - *")) if cut else []): _removes_nothing(old)     # the cut's sheet stands in the trial's place
    s.save(os.path.join(out, name), quality=LS.QUALITY, optimize=True, progressive=True)
    size = os.path.getsize(os.path.join(out, name))
    if size > LS.MOST: _removes_nothing(os.path.join(out, name)); stop(f'{name} is over the proof\'s limit ({size} B)')
    rec = dict(made_by='mirror-sheet.py', cut=cut, **({'was': WAS, 'cutIsTheCommitsMirror': 'each cut key and its edge frame, pixel for pixel: proven before the sheet was written'} if cut else {}), tree=tree, window=WINDOW, pxPerL=round(per, 3), keyToGame=round(f, 5), clip=CLIP, mirrored=MIRRORED, cellPx=[cw, ch],
               probe=dict(what="the share of two neighbouring figures' paint that lies in one of them alone; STATED", steps=steps),
               light=dict(what='the mean lightness (0 to 255) of the paint under the head, [left, right] of the head\'s middle column; STATED', box=dict(rows=TRUNK_ROWS, half=TRUNK_HALF), keys={n: list(lights[n]) for n in lights}),
               floor=dict(step=facts['floor']['step'], seed=facts['seed'], level=facts['level']), sheet=dict(file=name, bytes=size))
    json.dump(rec, open(os.path.join(out, 'mirror-sheet.json'), 'w'), indent=1)
    print('written', name, size, 'B')
    for st in steps: print(f"  {st['change']:28s} as it is {st['asItIs']:.3f}   mirrored {st['mirrored']:.3f}")


# what I saw on the sheet at full size (my eye: STATED), by the kinds of kit/FAULTS.md
SEEN = ("WHAT I SAW at 100 and at 300 percent (my eye, STATED; the kinds of kit/FAULTS.md). MIRRORED, THE HALBERD AND THE BANNER HOLD THEIR SIDES through the six keys: the halberd on our right, the banner on our left (on his back in "
        "tell 1, drawn off it in tell 2, out in tell 3, raised in tell 4, aloft in the strike). As it is the halberd crosses him twice and the banner with it. THE STRAP: no pop of the mirror's. The strap across his chest is painted "
        "in tell 2 and in the strike alone, the two keys that face us square; tells 1, 3 and 4 and the recovery, turned three quarters, show none, so no neighbour holds a strap the mirrored one could run against, and mirrored "
        "together the two run the same way. That the strap comes and goes with the square keys is as it is today and is not cured here. THE LIGHT: no pop of the mirror's; it comes nearer: tells 1 and 3 are lit from our left, "
        "tell 2 and the strike as painted from our right, and mirrored from our left. WHAT THE MIRROR COSTS, flicker or pop: THE FACE TURNS. In every key as painted he looks to our right; mirrored he looks to our left in tell 2 "
        "and up to our left in the strike, the helm's black tuft on the other side, between keys that look right. In tell 2 it reads as a look back at the banner he draws; in the strike he shouts toward the banner where tell 4 "
        "shouts away from it. At 100 percent the turn is seen as the tuft changing sides on a head 21 px broad; the halberd crossing him is a pole as tall as he is changing sides, and the banner with it. MY PICK on the trial: the "
        "mirror is the lesser fault by far: cut it by code, no take; the turned face is a row of the look list.")

if __name__ == '__main__':
    main()
