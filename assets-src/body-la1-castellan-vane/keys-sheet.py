#!/usr/bin/env python3
"""CASTELLAN VANE'S KEYS AT THE GAME'S SIZE, a sheet a phase (the lead's ruling of Dec 5, 2026, 7:16 AM MT, point 3:
the in-betweens `only after I have seen the first sheets at the game's size`).

  python3 assets-src/body-la1-castellan-vane/keys-sheet.py <main> "<the tree's words>"
      from the repo's root, after cut-keys.py and after the floor's stills (the Fox's look.json, `floors`)

Every key the part holds, laid BY THIS SCRIPT at 100 percent of the wide window on a piece of land 1's painted
floor cut from the game's own still, at the size the part is cut to (the class row's drawn length, helm to boots);
a thin line marks each key's ground line and a tick its anchor. No shadow, no pack, nothing of the game moves them.

IT PROVES BEFORE IT WRITES: the keys laid are the keys of keys/index.json, each once; no two keys of the part are
equal pixel for pixel; every key is read back from its cell as tall as its factor says, within a pixel and a half.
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
FOX = 'assets-src/body-la1-fox-plunder-rider/look.json'
WINDOW = 'wide'
COLS = 7
PAD = 10                 # px of floor about the phase's widest key
FLOOR_AT = (40, 640)     # the floor's piece: its top left on the still, clear of the knight and of the bar
M = 24
PHASES = [('p1', 'Phase I, with the entry and the first gate', ('p1-', 'entry-', 'gate1-')),
          ('p2', 'Phase II, with the second gate', ('p2-', 'gate2-')),
          ('p3', 'Phase III, with the death', ('p3-', 'death-'))]


def stop(why):
    print('NOT PROVEN: ' + why); sys.exit(1)


def main():
    if len(sys.argv) != 3: raise SystemExit(__doc__)
    main_sha, tree = sys.argv[1], sys.argv[2]
    spec_v = json.load(open(os.path.join(HERE, 'keys.json')))
    index = json.load(open(os.path.join(HERE, 'keys', 'index.json')))['keys']
    order = [k for sh in spec_v['sheets'].values() for k in sh['figures'] if k not in ('yardstick', 'unused')]
    order = [k for k in spec_v['approved']] + order
    if sorted(order) != sorted(index): stop('keys.json and keys/index.json do not name the same keys')
    L = LS.drawn_length('Lord'); body = spec_v['reference']['heightPx']; cv = spec_v['canvas']
    fl = json.load(open(os.path.join(ROOT, FOX)))['floors'][WINDOW]
    facts = json.load(open(os.path.join(ROOT, fl['facts'])))
    g = glob.glob(os.path.join(ROOT, fl['still'], '*.png'))
    if len(g) != 1: stop(f'{len(g)} stills')
    still = Image.open(g[0]).convert('RGB')
    per = still.width / facts['floor']['view']['w']; f = per * L / body
    ims = {k: Image.open(os.path.join(HERE, 'keys', k + '.png')).convert('RGBA') for k in order}
    arrs = {k: np.asarray(v) for k, v in ims.items()}
    names = list(order)
    for i, a in enumerate(names):
        for b in names[i + 1:]:
            if np.array_equal(arrs[a], arrs[b]): stop(f'{a} and {b} are equal pixel for pixel')
    f_t, f_h, f_s = ImageFont.truetype(LS.BOLD, 26), ImageFont.truetype(LS.BOLD, 18), ImageFont.truetype(LS.FONT, 14)
    out = os.path.join(HERE, 'proof'); os.makedirs(out, exist_ok=True)
    done = 0
    for tag, words, starts in PHASES:
        keys = [k for k in order if k.startswith(starts)]
        sets = []
        for k in keys:
            if k.rsplit('-', 1)[0] not in sets: sets.append(k.rsplit('-', 1)[0])
        keys = sorted(keys, key=lambda k: (sets.index(k.rsplit('-', 1)[0]), int(k.rsplit('-', 1)[1])))     # a set's keys in their order, whatever place the tool gave them
        if not keys: continue
        boxes = {}
        for k in keys:
            ys, xs = np.where(arrs[k][..., 3] > LS.ALPHA_MIN)
            boxes[k] = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
        left = max(cv['footX'] - b[0] for b in boxes.values()); right = max(b[2] - cv['footX'] for b in boxes.values())
        up = max(cv['footY'] - b[1] for b in boxes.values()); down = max(b[3] - cv['footY'] for b in boxes.values())
        cw, ch = round((left + right) * f) + 2 * PAD, round((up + max(down, 0)) * f) + 2 * PAD
        if FLOOR_AT[0] + cw > still.width or FLOOR_AT[1] + ch > still.height: stop(f'{tag}: the cell leaves the still')
        floor = still.crop((FLOOR_AT[0], FLOOR_AT[1], FLOOR_AT[0] + cw, FLOOR_AT[1] + ch))
        rows = -(-len(keys) // COLS)
        wide = 2 * M + COLS * (cw + 4)
        probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
        title = LS.wrap(probe, f"Dusk Knight: Castellan Vane, {words}: the {len(keys)} keys at the game's size, wide window, 100 percent, {per:.1f} px a L", f_t, wide - 2 * M)
        foot = [l for para in [f"Laid by this script on a piece of the floor cut from the game's own still (step {facts['floor']['step']} of my ride of {facts['level']}, seed {facts['seed']}) at the size the part is cut to: "
                               f"{L} L helm to boots, the class row. The pale line is each key's ground line, the tick its anchor. No shadow, no pack; nothing of the game moves them. "
                               "Proven before writing: the part's keys each once, no two equal, each read back as tall as its factor says.", tree, LS.STATUS]
                for l in LS.wrap(probe, para, f_s, wide - 2 * M)]
        high = M + len(title) * 32 + 8 + rows * (ch + 22) + 6 + len(foot) * 18 + M
        s = Image.new('RGB', (wide, high), (24, 24, 28)); d = ImageDraw.Draw(s)
        y = M
        for l in title: d.text((M, y), l, font=f_t, fill=(255, 255, 255)); y += 32
        y += 8
        for i, k in enumerate(keys):
            x0, y0 = M + (i % COLS) * (cw + 4), y + (i // COLS) * (ch + 22)
            cell = floor.copy(); b = boxes[k]
            small = LS.scaled(ims[k].crop(b), f)
            gx, gy = PAD + left * f, PAD + up * f
            px, py = round(gx - (cv['footX'] - b[0]) * f), round(gy + (b[3] - cv['footY']) * f - small.height)
            before = cell.copy(); cell.paste(small, (px, py), small)
            diff = np.abs(np.asarray(cell).astype(int) - np.asarray(before).astype(int)).sum(-1) > 24
            ys, xs = np.where(diff)
            if abs((ys.max() + 1 - ys.min()) - (b[3] - b[1]) * f) > 1.5: stop(f'{k}: drawn {ys.max() + 1 - ys.min()} px tall, the factor says {(b[3] - b[1]) * f:.1f}')
            dc = ImageDraw.Draw(cell)
            dc.line((0, round(gy), 6, round(gy)), fill=(255, 244, 200)); dc.line((cw - 7, round(gy), cw, round(gy)), fill=(255, 244, 200))
            dc.line((round(gx), round(gy) + 2, round(gx), round(gy) + 7), fill=(255, 244, 200))
            s.paste(cell, (x0, y0)); d.text((x0 + 2, y0 + ch + 2), k, font=f_s, fill=(232, 232, 232)); done += 1
        y += rows * (ch + 22) + 6
        for l in foot: d.text((M, y), l, font=f_s, fill=(210, 210, 210)); y += 18
        what = f"Castellan Vane {words.split(',')[0]} keys at the game's size"
        name = f"Dusk Knight - {what} on main {main_sha} - {wide}x{high}.jpg"
        for old in glob.glob(os.path.join(out, f"Dusk Knight - {what} on main *")): _removes_nothing(old)
        s.save(os.path.join(out, name), quality=LS.QUALITY)
        if os.path.getsize(os.path.join(out, name)) > LS.MOST: stop(f'{name} is over the proof\'s limit')
        print('written', name, os.path.getsize(os.path.join(out, name)))
    if done != len(order): stop(f'{done} keys laid, the part holds {len(order)}')
    print('PROVEN:', done, 'keys')


if __name__ == '__main__':
    main()
