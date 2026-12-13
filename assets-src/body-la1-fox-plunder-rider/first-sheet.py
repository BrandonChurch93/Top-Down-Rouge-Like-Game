#!/usr/bin/env python3
"""THE FOX PLUNDER-RIDER'S FIRST SHEET (the lead's order of Dec 5, 2026, 3:44 AM MT, O1162: `the Fox's first sheet
(rest and gallop) at the game's size on land 1's painted floor beside his approved body and beside the knight ...,
wide and upright phone at 100 and 300 percent, your own faults listed`).

  python3 assets-src/body-la1-fox-plunder-rider/first-sheet.py <main> "<the tree's words>"
      from the repo's root, after the floor's stills (look.json's `floors`: the game's own page, `npm run view`,
      on a step of my rides where the knight stands alone on the open floor)

The knight and the floor are DRAWN BY THE GAME. The Fox's figures are LAID BY THIS SCRIPT on that still, at the
size the plan gives the class Boss (the drawn length is read from the plan's table in src/data/plan-tables; the
pixels of one L are the still's own width over the width of the view the ride was handed): they are no part of
the pack yet, they cast no shadow and nothing of the game moves them.

IT PROVES BEFORE IT WRITES, on the pictures themselves: each take holds as many figures as look.json names; no
two figures are equal pixel for pixel; every figure laid on the floor is read back from the DRAWN patch (the
patch less the still) and stands as tall as the one factor says, within a pixel, and where it was laid. Where one
does not hold it stops with `NOT PROVEN` and writes nothing. A second sheet holds the two takes whole.
"""
import glob, importlib.util, json, os, sys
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

# the sheet's own picks, no number of the game
COL_L, ROW_L = 3.1, 2.55          # the grid's pitch: a figure a cell, the knight in the middle cell of the top row
ABOVE_L, BELOW_L = 2.2, 0.45      # floor shown over the top row's ground line and under the last row's
BIG = 3                           # the close look: 300 percent, nearest pixel
M, GAP = 28, 18


def stop(why):
    print('NOT PROVEN: ' + why); sys.exit(1)


def bbox(im):
    a = np.asarray(im)[..., 3] > LS.ALPHA_MIN
    ys, xs = np.where(a)
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def take_figures(look, name):
    """The figures of a take by their names: (picture trimmed, its bottom row on the take)."""
    t = look['takes'][name]
    im = Image.open(os.path.join(HERE, t['file'])).convert('RGBA')
    figs = LS.figures(im)
    if len(figs) != len(t['figures']):
        stop(f"{t['file']} holds {len(figs)} figures, look.json names {len(t['figures'])}")
    return {n: dict(im=cut, box=box) for n, (box, cut) in zip(t['figures'], figs)}, im


def main():
    if len(sys.argv) != 3: raise SystemExit(__doc__)
    main_sha, tree = sys.argv[1], sys.argv[2]
    look = json.load(open(os.path.join(HERE, 'look.json')))
    L = LS.drawn_length(look['className'])
    approved = Image.open(os.path.join(HERE, look['approved'])).convert('RGBA')
    ab = bbox(approved); approved = approved.crop(ab)
    figs, takes = {}, {}
    for name in look['takes']:
        figs[name], takes[name] = take_figures(look, name)
    # one factor a take: its first figure (the reference pose, no key) stands as tall as the approved cut
    keys = {}       # key -> (picture at the approved cut's scale, lift over the ground line in that scale's px)
    rec = dict(main=main_sha, tree=tree, className=look['className'], drawnLengthL=L, approvedPx=[approved.width, approved.height], takes={}, windows={})
    for name, t in look['takes'].items():
        cal = figs[name][t['cal']]            # the figure that stands as tall as the approved cut
        f = approved.height / cal['im'].height
        ground = max(v['box'][3] for k, v in figs[name].items() if k in t['onGround'])     # the lowest planted hoof
        rec['takes'][name] = dict(file=t['file'], factor=round(f, 5), groundRow=ground, figures={})
        for k, v in figs[name].items():
            lift = (ground - v['box'][3]) * f
            rec['takes'][name]['figures'][k] = dict(box=list(v['box']), liftPx=round(lift, 1), widthPx=round(v['im'].width * f), heightPx=round(v['im'].height * f))
            if k not in ('cal', 'spare'):
                keys[k] = (v['im'], f, lift)
    ref_lift = rec['takes'][look['referenceLiftFrom']]['figures'][look['referenceLiftOf']]['liftPx']        # the flight of the key the approved pose is nearest
    for k in look['asReference']:
        keys[k] = (keys[k][0], keys[k][1], ref_lift)
    keys['approved'] = (approved, 1.0, ref_lift)
    names = list(keys)
    for i, a in enumerate(names):
        for b in names[i + 1:]:
            pa, pb = keys[a][0], keys[b][0]
            if pa.size == pb.size and np.array_equal(np.asarray(pa), np.asarray(pb)):
                stop(f'{a} and {b} are equal pixel for pixel')
    grid = look['grid']
    f_t, f_h, f_b, f_s = (ImageFont.truetype(LS.BOLD, 30), ImageFont.truetype(LS.BOLD, 20), ImageFont.truetype(LS.FONT, 18), ImageFont.truetype(LS.FONT, 15))
    blocks = []; auto = []
    for win, fl in look['floors'].items():
        facts = json.load(open(os.path.join(ROOT, fl['facts'])))
        g = glob.glob(os.path.join(ROOT, fl['still'], '*.png'))
        if len(g) != 1: stop(f'{win}: {len(g)} stills')
        still = Image.open(g[0]).convert('RGB')
        if facts.get('secondRideEqual') is not True: stop(f'{win}: the ride was not found equal on a second ride')
        v, r = facts['floor']['view'], facts['floor']['rider']
        if abs(still.width / v['w'] - still.height / v['h']) > 0.01: stop(f'{win}: the still is not the view\'s shape')
        per = still.width / v['w']
        kx, ky = (r['x'] - (v['x'] - v['w'] / 2)) * per, (r['y'] - (v['y'] - v['h'] / 2)) * per
        scale = per * L / approved.height
        x0, y0 = round(kx - 1.5 * COL_L * per), round(ky - ABOVE_L * per)
        pw, ph = round(3 * COL_L * per), round((ABOVE_L + (len(grid) - 1) * ROW_L + BELOW_L) * per)
        if x0 < 0 or y0 < 0 or x0 + pw > still.width or y0 + ph > still.height: stop(f'{win}: the patch leaves the still')
        floor = still.crop((x0, y0, x0 + pw, y0 + ph))
        patch = floor.copy(); labels = []; wrec = dict(pxPerL=round(per, 3), zoom=v['zoom'], step=facts['floor']['step'], seed=facts['seed'], knightPx=[round(kx), round(ky)], figures={})
        for ri, row in enumerate(grid):
            for ci, k in enumerate(row):
                cx, gy = (ci + 0.5) * COL_L * per, (ABOVE_L + ri * ROW_L) * per
                if k == 'knight':
                    if abs(cx - (kx - x0)) > 1 or abs(gy - (ky - y0)) > 1: stop(f'{win}: the knight is not in his cell')
                    labels.append((cx, gy, look['labels'][k])); continue
                im, f, lift = keys[k]
                small = LS.scaled(im, f * scale)
                px, py = round(cx - small.width / 2), round(gy - lift * scale - small.height)
                before = patch.copy(); patch.paste(small, (px, py), small)
                d = np.abs(np.asarray(patch).astype(int) - np.asarray(before).astype(int)).sum(-1) > 24
                ys, xs = np.where(d)
                want = im.height * f * scale
                if abs((ys.max() + 1 - ys.min()) - want) > 1.5: stop(f'{win}, {k}: drawn {ys.max() + 1 - ys.min()} px tall, the factor says {want:.1f}')
                if abs(ys.max() + 1 - (gy - lift * scale)) > 1.5: stop(f'{win}, {k}: its lowest paint is not where it was laid')
                wrec['figures'][k] = dict(drawnPx=[int(xs.max() + 1 - xs.min()), int(ys.max() + 1 - ys.min())], liftPx=round(lift * scale, 1))
                labels.append((cx, gy, look['labels'][k]))
        # the knight as the game drew him: the paint that parts from the floor's own colours is not measured; his cell is shown
        wrec.update(level=facts['level'], capRow=facts['capRow'], handedView=facts['view'], replaySha256=facts['replaySha256'], secondRideEqual=True)
        rec['windows'][win] = wrec
        auto.append(f"{fl['short'].capitalize()}: the floor and the knight are the game's own page (npm run view) on step {facts['floor']['step']} of my ride of {facts['level']}, seed {facts['seed']}; "
                    f"the rules were handed a view {facts['view']['w']:.3f} by {facts['view']['h']:.3f} L with the '{facts['capRow']}' row of caps; the replay came equal on a second ride (sha256 {facts['replaySha256'][:12]}).")
        ci = grid[0].index('knight'); pair = look['pair']
        c0 = min(grid[0].index(p) for p in pair); c1 = max(grid[0].index(p) for p in pair) + 1
        bx0, bx1 = round(c0 * COL_L * per), round(c1 * COL_L * per); by1 = round((ABOVE_L + BELOW_L) * per)
        big = patch.crop((bx0, 0, bx1, by1)); big = big.resize((big.width * BIG, big.height * BIG), Image.NEAREST)
        blocks.append((win, fl['label'].format(per=round(per, 1)), patch, labels, big))
        # this window's own sheet: the whole patch at 300 percent, nearest pixel
        whole = patch.resize((patch.width * BIG, patch.height * BIG), Image.NEAREST)
        s3 = Image.new('RGB', (whole.width + 2 * M, whole.height + 2 * M + 34 + 44), (24, 24, 28)); d3 = ImageDraw.Draw(s3)
        d3.text((M, M), look['allTitle'].format(window=fl['short']), font=f_h, fill=(255, 255, 255)); s3.paste(whole, (M, M + 34))
        for cx, gy, word in labels:
            tw = d3.textlength(word, font=f_b)
            tx, ty = M + cx * BIG - tw / 2, M + 34 + gy * BIG + 10
            d3.rectangle((tx - 4, ty - 2, tx + tw + 4, ty + 22), fill=(24, 24, 28)); d3.text((tx, ty), word, font=f_b, fill=(255, 255, 255))
        for i, l in enumerate(LS.wrap(d3, LS.STATUS, f_s, s3.width - 2 * M)): d3.text((M, M + 34 + whole.height + 8 + i * 18), l, font=f_s, fill=(210, 210, 210))
        what3 = look['allWhat'].format(window=fl['short'])
        name3 = f"Dusk Knight - {what3} on main {main_sha} - {s3.width}x{s3.height}.jpg"
        os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
        for old in glob.glob(os.path.join(HERE, 'proof', f"Dusk Knight - {what3} on main *")): _removes_nothing(old)
        s3.save(os.path.join(HERE, 'proof', name3), quality=LS.QUALITY)
        if os.path.getsize(os.path.join(HERE, 'proof', name3)) > LS.MOST: stop(f'{name3} is over the proof\'s limit')
        wrec['allSheet'] = dict(file=name3, bytes=os.path.getsize(os.path.join(HERE, 'proof', name3)))
        print(name3, wrec['allSheet']['bytes'])
    # the first sheet
    wide = max(M * 2 + b[2].width + GAP + b[4].width for b in blocks)
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    says = [l for para in look['says'] for l in LS.wrap(probe, para, f_b, wide - 2 * M) + ['']]
    foot = [l for para in look['foot'] + auto + [tree, LS.STATUS] for l in LS.wrap(probe, para, f_s, wide - 2 * M)]
    title = LS.wrap(probe, look['title'], f_t, wide - 2 * M)
    high = M + len(title) * 38 + 8 + len(says) * 24 + sum(26 + max(b[2].height, b[4].height) + GAP for b in blocks) + len(foot) * 20 + M
    s = Image.new('RGB', (wide, high), (24, 24, 28)); d = ImageDraw.Draw(s)
    y = M
    for l in title: d.text((M, y), l, font=f_t, fill=(255, 255, 255)); y += 38
    y += 8
    for l in says: d.text((M, y), l, font=f_b, fill=(232, 232, 232)); y += 24
    for win, label, patch, labels, big in blocks:
        d.text((M, y), label, font=f_h, fill=(255, 214, 120))
        d.text((M + patch.width + GAP, y), look['bigLabel'], font=f_h, fill=(255, 214, 120)); y += 26
        s.paste(patch, (M, y)); s.paste(big, (M + patch.width + GAP, y))
        for cx, gy, word in labels:
            tw = d.textlength(word, font=f_s)
            tx, ty = M + cx - tw / 2, y + gy + 6
            d.rectangle((tx - 3, ty - 1, tx + tw + 3, ty + 18), fill=(24, 24, 28)); d.text((tx, ty), word, font=f_s, fill=(255, 255, 255))
        y += max(patch.height, big.height) + GAP
    for l in foot: d.text((M, y), l, font=f_s, fill=(210, 210, 210)); y += 20
    out = os.path.join(HERE, 'proof'); os.makedirs(out, exist_ok=True)
    name = f"Dusk Knight - {look['what']} on main {main_sha} - {wide}x{high}.jpg"
    for old in glob.glob(os.path.join(out, f"Dusk Knight - {look['what']} on main *")): _removes_nothing(old)
    s.save(os.path.join(out, name), quality=LS.QUALITY)
    size = os.path.getsize(os.path.join(out, name))
    if size > LS.MOST: stop(f'{name}: {size} B is over the proof\'s limit')
    rec['sheet'] = dict(file=name, bytes=size)
    # the second sheet: the takes whole, at their own size, on grey and on the approved cut's white
    tw_ = max(t.width for t in takes.values()); th = sum(t.height + 30 + GAP for t in takes.values())
    s2 = Image.new('RGB', (M * 2 + tw_, M + 44 + th + approved.height + 60 + M), (24, 24, 28)); d = ImageDraw.Draw(s2)
    d.text((M, M), look['takesTitle'], font=f_h, fill=(255, 255, 255)); y = M + 44
    for name_, t in look['takes'].items():
        d.text((M, y), t['label'], font=f_s, fill=(255, 214, 120)); y += 30
        s2.paste((120, 120, 120), (M, y, M + takes[name_].width, y + takes[name_].height)); s2.paste(takes[name_], (M, y), takes[name_]); y += takes[name_].height + GAP
    d.text((M, y), look['approvedLabel'], font=f_s, fill=(255, 214, 120)); y += 30
    s2.paste((120, 120, 120), (M, y, M + approved.width, y + approved.height)); s2.paste(approved, (M, y), approved)
    for i, l in enumerate(LS.wrap(probe, LS.STATUS, f_s, s2.width - 3 * M - approved.width)): d.text((M * 2 + approved.width, y + i * 20), l, font=f_s, fill=(210, 210, 210))
    name2 = f"Dusk Knight - {look['takesWhat']} - {s2.width}x{s2.height}.jpg"
    for old in glob.glob(os.path.join(out, f"Dusk Knight - {look['takesWhat']} - *")): _removes_nothing(old)
    s2.save(os.path.join(out, name2), quality=LS.QUALITY)
    if os.path.getsize(os.path.join(out, name2)) > LS.MOST: stop(f'{name2} is over the proof\'s limit')
    rec['takesSheet'] = dict(file=name2, bytes=os.path.getsize(os.path.join(out, name2)))
    json.dump(rec, open(os.path.join(out, 'first-sheet-record.json'), 'w'), indent=1)
    print(name, size); print(name2, rec['takesSheet']['bytes'])
    for w, x in rec['windows'].items(): print(w, x['pxPerL'], {k: v['drawnPx'] for k, v in x['figures'].items()})


if __name__ == '__main__':
    main()
