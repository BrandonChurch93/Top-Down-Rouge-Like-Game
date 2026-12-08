#!/usr/bin/env python3
"""KIT 105: THE NAME PLATE OF THE BOSS'S BAR WITH A LARGER LIT FACE, CUT IN. The sheet of the four windows at true
size, the main before the cut over the tree with the cut, and the measure of both.

    python3 assets-src/ui-kit/proof_boss_plate_cut_in.py "<main short>" "<megabytes before>" "<megabytes after>"

Reads the stills of out/work/k105/ (made by tests/world/kit/stills.mjs --source, the game's own painter from the
source; `before` with the pack and the part edges of the main, `after` with this tree's; `words` and `bare` the
same moment with and without its words; the name of two lines laid into the Dread bar's carried layout by a --lay
file of lit/lay.py) and out/work/k105/strip.json (lit/strip.mjs: the foot of the strip the rules hold).
PROVES BEFORE IT WRITES that every pair of stills differs (it writes no sheet of two equal states), and counts the
px that differ in the plate's own box and outside it. The megabytes are the two last lines of
`node pipeline/art/ui_kit.base_table.mjs` on the main and on this tree, given by the caller as they were read.
Reads no clock and no random number. Needs Pillow and numpy.
"""
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from proof_escape_well import GROUND, INK, PAD, ROOT, RULE, SOFT, STATUS, font  # noqa: E402
from proof_boss_plate_lit import CLEAR, PART, SCREEN, WIDEST, carried, read, room  # noqa: E402

HERE = Path(__file__).resolve().parent
WORK = ROOT / 'out/work/k105'
# (the window's word, the layouts' family, the moment, its kind of bar in src/ui/hud-top.ts, the line of the sheet)
CASES = [
    ('wide', 'computer', 'bar_giant', 'bar', 'THE COMPUTER, 1920 x 1080, a name of one line ("Giant Battering Rammer")'),
    ('ipad', 'ipad', 'bar_giant', 'bar', 'THE iPAD, 2048 x 1536, a name of one line'),
    ('phoneSideways', 'sideways_phone', 'bar_giant', 'bar', 'THE SIDEWAYS PHONE, 2556 x 1179, a name of one line'),
    ('phoneUpright', 'upright_phone', 'bar_giant', 'bar', 'THE UPRIGHT PHONE, 1179 x 2556, the same name, which the main\'s own code sets on TWO LINES there (its plate is the kept one in a higher box): the break of the line and the size of the letters are the composer\'s answer to the new row of the part edges, no line of its code is touched'),
    ('phoneUpright', 'upright_phone', 'bar_twin', 'twin', 'THE UPRIGHT PHONE, a name of one line ("Twin Forge-Wardens", the Twins\' bar as carried)'),
    ('phoneUpright', 'upright_phone', 'bar_dread', 'dread', f'THE UPRIGHT PHONE, A NAME OF TWO LINES: "{WIDEST}" (the widest of the game by the third screens helper\'s word, STATED), as the main\'s own code lays it today; the lay 5 rows lower with the name of one line set smaller is the helper\'s row over this sha, NOT in it'),
]
STATES = (('before', 'BEFORE'), ('after', 'AFTER, THE CUT'))
ROOM = 14          # px of the still shown about the block (MINE, the sheet's alone)
SIDE = 0.8         # the share of the plate's width shown to each side of its middle (MINE)
TICK = 10
FOOT_INK, LIT_INK, LETTER_INK = (255, 60, 200), (90, 220, 255), (255, 235, 120)


def still(who, kind, moment, word):
    return np.asarray(Image.open(WORK / who / kind / SCREEN / f'{moment}_{word}.png').convert('RGB')).astype(np.int16)


def said(m):
    lit, le = m['lit'], m['letters']
    return f'lit flat face y{lit[0]}..{lit[1]} ({lit[1] - lit[0] + 1} rows); the letters y{le[0]}..{le[1]} ({le[1] - le[0] + 1} rows): {room(le[0] - lit[0], "over")}, {room(lit[1] - le[1], "under")}'


def main(head, mb_before, mb_after):
    strip = json.loads((WORK / 'strip.json').read_text())['windows']
    kit = json.loads((HERE / 'kit.json').read_text())['rows'][PART]
    was = kit['record_row']
    shipped = json.loads((ROOT / 'public/assets/ui/kit/register.json').read_text())['parts'][PART]
    rows, lines = [], []
    for word, family, moment, kind, title in CASES:
        top, high, wide = carried(moment, family)
        held = strip[word]['kinds'][kind]['held_px']
        line = math.ceil(held)                                                       # the first whole row under the strip
        bare = {who: still(who, 'bare', moment, word) for who, _ in STATES}
        words = {who: still(who, 'words', moment, word) for who, _ in STATES}
        for kind_of, stills in (('without the words', bare), ('with the words', words)):
            if not (np.abs(stills['before'] - stills['after']).max(2) > 0).any(): raise SystemExit(f'{title}: the stills {kind_of} of before and after are EQUAL: no sheet')
        d = np.abs(bare['before'] - bare['after']).max(2) > 0
        ys, xs = np.where(d.any(1))[0], np.where(d.any(0))[0]
        box = (int(xs[0]), int(ys[0]), int(xs[-1]), int(ys[-1]))                     # all that differs without the words: the plate's own box
        centre = (box[0] + box[2]) // 2
        dw = np.abs(words['before'] - words['after']).max(2) > 0
        inside = int(dw[box[1]:box[3] + 1, box[0]:box[2] + 1].sum())
        outside = int(dw.sum()) - inside
        m = {who: read(words[who], bare[who], top, high, wide, centre) for who, _ in STATES}
        half = int(wide * SIDE) + ROOM
        cut = (max(centre - half, 0), int(top) - ROOM, min(centre + half, bare['after'].shape[1]), line + ROOM)
        rows.append((title, cut, [(label, words[who], m[who]) for who, label in STATES], line))
        lines.append(f'{title.split(",")[0] if moment == "bar_giant" else title.split(":")[0].split("(")[0].strip()} ({moment}): {int(d.sum()):,} px differ without the words, all in x{box[0]}..{box[2]}, y{box[1]}..{box[3]} (the carried plate\'s box y{top:g}..{top + high:g}); with the words {inside:,} px in that box and {outside:,} outside it. '
                     f'The strip\'s foot y{held:g}; the lowest row that differs y{box[3]}: {"nothing under the strip\'s foot" if box[3] < line else f"{box[3] - line + 1} ROWS UNDER THE STRIP\'S FOOT"}. BEFORE: {said(m["before"])}. AFTER: {said(m["after"])}.')
    f_title, f_text, f_small = font(34), font(22), font(20)
    width = max(max(r[1][2] - r[1][0] for r in rows) + 2 * TICK + 12 + 2 * PAD, 1400)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

    def wrapped(text, f):
        out, cur = [], ''
        for w in text.split(' '):
            t = (cur + ' ' + w).strip()
            if probe.textlength(t, font=f) > width - 2 * PAD and cur: out.append(cur); cur = w
            else: cur = t
        if cur: out.append(cur)
        return out

    h, hs = kit['size'][1], shipped['size']
    head_lines = [(l, f_title, INK) for l in wrapped(f'THE NAME PLATE OF THE BOSS\'S BAR WITH A LARGER LIT FACE, CUT IN. NOT APPROVED: a working picture. KIT 105, over the main {head}.', f_title)]
    head_lines += [(l, f_text, SOFT) for l in wrapped(f'The bar of a boss in the four windows at true size, drawn by the game\'s own painter from the source. BEFORE: the main {head} (its pack and its part edges). AFTER: this tree, where the kit\'s row {PART} is the kept plate cut anew ({was["size"][0]} x {was["size"][1]} to {kit["size"][0]} x {h}, every px a px of the same column of the kept plate; no take, no call of a picture tool), shipped trimmed to {hs[0]} x {hs[1]}. No layout and no line of the game\'s code is touched: the boxes are the carried ones. The pink line is the foot of the strip the rules hold; the blue ticks at the left are the lit flat face, the yellow ticks at the right the letters\' rows.', f_text)]
    measured = [(l, f_small, INK) for l in wrapped('MEASURED by this script on these stills before it wrote; every pair of stills is proven different (it writes no sheet of two equal states):', f_small)]
    for line_ in lines: measured += [(l, f_small, SOFT) for l in wrapped(line_, f_small)]
    measured += [(l, f_small, INK) for l in wrapped(f'THE MEGABYTES, as the base\'s table counts them (node pipeline/art/ui_kit.base_table.mjs, bytes loaded): {mb_before} before, {mb_after} after. The plate itself: {was["size"][0]} x {was["size"][1]} trimmed to 1674 x 147 before ({1674 * 147 * 4:,} B loaded), {kit["size"][0]} x {h} trimmed to {hs[0]} x {hs[1]} after ({hs[0] * hs[1] * 4:,} B).', f_small)]
    faults = ['FAULTS THAT STAY, by the lead\'s ruling of Dec 7, 2026, 10:39 AM MT: drawn at the same outer height the rims, the ends and the STUDS ARE 39.1 PERCENT SMALLER than the kept plate\'s, and THE RIM READS DOUBLE (the dark line under the upper gold rim and over the lower one stays as painted).',
              'NOT IN THIS SHA: the two-line lay 5 rows lower with the name of one line set smaller (the third screens helper builds it over this sha); the two-line plate plate.boss_name.tall stays as it is (the lead, 10:43 AM MT).']
    fault_lines = []
    for i, f in enumerate(faults): fault_lines += [(l, f_small, INK if i == 0 else SOFT) for l in wrapped(f, f_small)]
    foot_text = wrapped(STATUS, f_small)
    step = lambda f: 48 if f is f_title else 30 if f is f_text else 28
    cap = lambda label, m: f'{label}: {said(m)}'
    height = PAD + sum(step(f) for _, f, _ in head_lines) + 16
    for title, cut, states, line in rows:
        height += 30 * len(wrapped(f'{title}, TRUE SIZE', f_text)) + 10 + sum(28 * len(wrapped(cap(label, m), f_small)) + 2 + (cut[3] - cut[1]) + 12 for label, _, m in states) + 14
    height += sum(step(f) for _, f, _ in measured) + 16 + sum(step(f) for _, f, _ in fault_lines) + 16 + 28 * len(foot_text) + PAD
    sheet = Image.new('RGB', (width, height), GROUND)
    dr = ImageDraw.Draw(sheet)
    y = PAD
    for l, f, ink in head_lines:
        dr.text((PAD, y), l, font=f, fill=ink); y += step(f)
    y += 16
    left = PAD + TICK + 6
    for title, cut, states, line in rows:
        for l in wrapped(f'{title}, TRUE SIZE', f_text):
            dr.text((PAD, y), l, font=f_text, fill=INK); y += 30
        y += 10
        for label, im, m in states:
            for l in wrapped(cap(label, m), f_small):
                dr.text((PAD, y), l, font=f_small, fill=INK); y += 28
            y += 2
            pic = Image.fromarray(im[cut[1]:cut[3], cut[0]:cut[2]].astype(np.uint8))
            sheet.paste(pic, (left, y)); dr.rectangle([left - 1, y - 1, left + pic.width, y + pic.height], outline=RULE)
            dr.line([left, y + line - cut[1], left + pic.width - 1, y + line - cut[1]], fill=FOOT_INK)
            for row in m['lit']: dr.line([left - 4 - TICK, y + row - cut[1], left - 4, y + row - cut[1]], fill=LIT_INK)
            for row in m['letters']: dr.line([left + pic.width + 3, y + row - cut[1], left + pic.width + 3 + TICK, y + row - cut[1]], fill=LETTER_INK)
            y += pic.height + 12
        y += 14
    for l, f, ink in measured:
        dr.text((PAD, y), l, font=f, fill=ink); y += step(f)
    y += 16
    for l, f, ink in fault_lines:
        dr.text((PAD, y), l, font=f, fill=ink); y += step(f)
    y += 16
    for i, l in enumerate(foot_text): dr.text((PAD, y + i * 28), l, font=f_small, fill=SOFT)
    out = HERE / 'proof' / f'Dusk Knight - the name plate of the boss bar with a larger lit face, cut in, not approved, KIT 105, the main {head} before and the cut after, the four windows at true size - {width}x{height}.webp'
    sheet.save(out, 'WEBP', quality=92, method=6)
    for line_ in lines: print(line_)
    print(f'{out.relative_to(ROOT)}: {out.stat().st_size:,} B')


if __name__ == '__main__':
    if len(sys.argv) != 4: raise SystemExit(__doc__)
    main(sys.argv[1], sys.argv[2], sys.argv[3])
