"""The three sheets of a regular's keys (proof/), under their legend: the keys beside the approved figure at the
game's size, at 400 percent and at the source's size; every key at the source's size; the keys in a row at the
game's size.

These sheets are NOT BUILT: the keys are laid by this script from a part's keys/ (and edge/ where the part's
proof.py says so), on one flat ground; nothing went through the game's painter. So no zoom of the rules' camera
is in them: the game's size is the wide window's with no zoom (zoom 1.00), which the legend says.

What the lead ordered of every sheet that sets two things side by side (Dec 3, 2026, 11:34 PM and 11:59 PM MT;
Dec 4, 12:03 AM MT) is held here, in the one script that writes the sheet:
  - the approved figure's painted length is the plan's length within 1 px (sheet.at_length; it STOPS otherwise);
  - the cells differ: the approved figure from every key, and no two keys of a sheet are one picture
    (differ.py; it STOPS otherwise);
  - every size the legend claims is MEASURED on the cell as it lies on the sheet (sheet.seen_box);
  - the legend is on the picture: the title, what each row and column is, the tree's sha, built or not built.

No size of the game is typed: the plan's length and the wide window's pixels come from the part's proof.py
(plan_sizes, read from src/data/plan-tables/), the source's sizes from keys.json and keys/index.json. PAD and
the 400 percent are the sheet's own framing.
"""
import os, sys
from PIL import Image, ImageDraw

import differ
import sheet as S

PAD = 16
ZOOM = 4
LINE = (20, 21, 22, 255)


def make(here, name, key, ref, upright, drawn_l, wide_px, ref_len, canvas, ground, edge, six, crop_six, rows, crop_all, step_share, where_ref):
    """`ref`: the approved figure cut off its sheet; `upright`: its length is its height; `six`: the keys of the first sheet;
    `rows`: every key, clip by clip, with `key` where the approved figure stands; `edge`: lay the part's edge/ over a key."""
    proof = os.path.join(here, 'proof')
    os.makedirs(proof, exist_ok=True)
    side = 'height' if upright else 'width'
    k = wide_px / ref_len                      # the source's px to px of the wide window
    px_a_l = wide_px / drawn_l
    g = tuple(ground) + (255,)
    cw_, ch_ = canvas['width'], canvas['height']
    sw, sh = round(cw_ * k), round(ch_ * k)
    fig, fig_px = S.at_length(ref, wide_px, upright, tuple(ground), f'{name}, the wide window, {key}')

    def full(n, with_edge=True):
        """A key on the keys' one canvas at the source's size."""
        if n == key:
            c = Image.new('RGBA', (cw_, ch_), (0, 0, 0, 0))
            t = S.trimmed(ref)
            c.paste(t, (canvas['footX'] - t.width // 2, canvas['footY'] - t.height))
            return c
        c = Image.open(os.path.join(here, 'keys', n + '.png')).convert('RGBA')
        if edge and with_edge:   # as the game lays it: the outline pair of derive.py over the key
            c.alpha_composite(Image.open(os.path.join(here, 'edge', n + '.png')).convert('RGBA'))
        return c

    def small(n):
        """A key at the wide window's size: the approved figure by its painted length, a painted key by the reference's one factor."""
        if n == key:
            c = Image.new('RGBA', (sw, sh), (0, 0, 0, 0))
            c.paste(fig, (round(canvas['footX'] * k) - fig.width // 2, round(canvas['footY'] * k) - fig.height))
            return c
        c = full(n)
        return c.resize((sw, sh), Image.LANCZOS)

    def seen(n):
        w, h = S.seen_box(small(n), tuple(ground))
        return h if upright else w

    def on_ground(im):
        flat = Image.new('RGBA', im.size, g)
        flat.alpha_composite(im)
        return flat.convert('RGB')

    def all_differ(names, cell, what):
        """The approved figure against every key, and every two keys: none is the other's picture."""
        pics = {n: on_ground(cell(n)) for n in names}
        for n in names:
            if n != key and key in pics:
                differ.must_differ(pics[key], pics[n], f'{name}, {what}: {key} and {n}')
        kinds = {}
        for n in names:
            kinds.setdefault(pics[n].tobytes(), []).append(n)
        twins = [v for v in kinds.values() if len(v) > 1]
        print(f'MEASURED {name}, {what}: {len(names)} cells, {len(kinds)} different pictures')
        if twins:
            sys.exit(f'STOPPED, no sheet written: {name}, {what}: one picture stands twice: {twins}')
        return len(kinds)

    def save(im, what, lines):
        out = S.legend(im, what, lines)
        fname = f'Dusk Knight - {what} - {out.width}x{out.height}.jpg'
        for old in os.listdir(proof):
            if old.startswith(f'Dusk Knight - {what} - '):
                os.remove(os.path.join(proof, old))
        size = S.write(out, os.path.join(proof, fname))
        print(f'{fname}  {size} bytes')

    not_built = (f"NOT BUILT: every figure is laid by this script on one flat ground (the median of FX7-1's grass): the keys from assets-src/{os.path.basename(here)}/keys/"
                 + (" with the outline pair of edge/ over each, as the game lays it" if edge else '') + "; nothing here went through the game's painter or the level.")
    game = (f"the wide window's size with no zoom of the rules' camera (zoom 1.00: {px_a_l:.2f} px a L, the plan's {drawn_l} L = {wide_px:.1f} px)")
    approved = (f"THE APPROVED FIGURE: {key}, {where_ref}, cut to its paint and scaled so that its painted {side}, from its outermost painted pixel to its outermost, "
                f"is the plan's {wide_px:.1f} px: MEASURED on the figure as it lies here {fig_px} px.")

    def sizes(names):
        return ', '.join(f'{n} {seen(n)} px' for n in names if n != key)

    # 1. The approved figure and the painted keys: at the game's size, at 400 percent of it, at the source's size.
    cw, ch = crop_six[2] - crop_six[0], crop_six[3] - crop_six[1]
    W = PAD + len(six) * (cw + PAD)
    H = PAD + sh + PAD + sh * ZOOM + PAD + ch + PAD
    out = Image.new('RGBA', (W, H), g)
    for i, n in enumerate(six):
        x = PAD + i * (cw + PAD)
        s = small(n)
        out.alpha_composite(s, (x + (cw - sw) // 2, PAD))
        out.alpha_composite(s.resize((sw * ZOOM, sh * ZOOM), Image.NEAREST), (x + (cw - sw * ZOOM) // 2, PAD + sh + PAD))
        out.alpha_composite(full(n).crop(crop_six), (x, PAD + sh + PAD + sh * ZOOM + PAD))
    ImageDraw.Draw(out).line([(PAD + cw + PAD // 2, 0), (PAD + cw + PAD // 2, H)], fill=LINE, width=2)
    all_differ(six, small, "the keys beside the approved figure at the game's size")
    all_differ(six, lambda n: full(n).crop(crop_six), "the keys beside the approved figure at the source's size")
    save(out, f'{name} keys beside {key} at game size, 400 percent and source size', [
        not_built,
        f"COLUMNS, left to right: {key}, the approved figure (left of the dark line); then the painted keys {', '.join(n for n in six if n != key)}.",
        f"ROWS, top to bottom: at {game}; the same pixels at {ZOOM * 100} percent (nearest pixel); at 100 percent of the source.",
        approved,
        f"THE KEYS are scaled by one factor, the reference figure's ({ref_len} px in the source to {wide_px:.1f} px), so a key's own pose may stand taller or wider than the plan's length. "
        f"MEASURED, the painted {side} of each at the game's size as it lies here: {sizes(six)}.",
    ])

    # 2. Every key at the source's size, clip by clip, as cut (no edge laid over).
    cw, ch = crop_all[2] - crop_all[0], crop_all[3] - crop_all[1]
    out = Image.new('RGBA', (cw * len(rows[0]), ch * len(rows)), g)
    for r, row in enumerate(rows):
        for c, n in enumerate(row):
            out.alpha_composite(full(n, with_edge=False).crop(crop_all), (c * cw, r * ch))
    every = [n for row in rows for n in row]
    all_differ(every, lambda n: full(n, with_edge=False).crop(crop_all), "every key at the source's size")
    save(out, f'{name} {len(every) - 1} keys at source size with {key}', [
        not_built.replace(" with the outline pair of edge/ over each, as the game lays it", " as cut, with no outline pair over them"),
        "EVERY CELL at 100 percent of the source (the keys' one canvas, each cut to the same box).",
        'ROWS, top to bottom, each left to right: ' + '; '.join(f"row {r + 1}: {', '.join(row)}" for r, row in enumerate(rows)) + '.',
        f"{key} is the approved figure, {where_ref}, cut to its paint at the source's size ({ref_len} px along its {side}); every other cell is a painted key.",
    ])

    # 3. The same keys in a row at the game's size, and the row's first quarter again at 400 percent.
    order = [key] + [n for n in every if n != key]
    step = round(sw * step_share)
    out = Image.new('RGBA', (PAD * 2 + step * len(order) + sw, PAD * 3 + sh + sh * ZOOM), g)
    big = Image.new('RGBA', (step * len(order) + sw, sh), (0, 0, 0, 0))
    for i, n in enumerate(order):
        big.alpha_composite(small(n), (i * step, 0))
    out.alpha_composite(big, (PAD, PAD))
    part = big.crop((0, 0, big.width // ZOOM, sh))
    out.alpha_composite(part.resize((part.width * ZOOM, sh * ZOOM), Image.NEAREST), (PAD, PAD * 2 + sh))
    all_differ(order, small, "the keys in a row at the game's size")
    shown = max(1, (part.width - sw) // step + 1)
    save(out, f'{name} keys in a row at game size and 400 percent', [
        not_built,
        f"UPPER ROW, left to right, at {game}: {', '.join(order)} (each a step of {step} px from the last: the canvases overlap, the figures do not).",
        f"LOWER ROW: the upper row's left quarter again at {ZOOM * 100} percent (nearest pixel): its first {shown} figures whole.",
        approved,
        f"MEASURED, the painted {side} of each key at the game's size as it lies here: {sizes(order)}.",
    ])
