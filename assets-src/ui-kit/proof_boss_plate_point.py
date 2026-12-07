#!/usr/bin/env python3
"""KIT 106, AN OFFER ON A SHEET, NOTHING CUT IN: the name plate of the boss's bar with pointed ends, its studs at
their own size and one rim (assets-src/ui-kit/point/make.py), beside KIT 105's plate and the approved picture UI2-1,
in the four windows at true size, with the bytes it would cost and the maker's own list of faults first.

    python3 assets-src/ui-kit/proof_boss_plate_point.py <UI2-1.png> "<head, short>"

Reads the stills of out/work/k106/ (tests/world/kit/stills.mjs --source, the game's own painter from the source):
`k105` this tree as it stands; `offer` the same tree with the offer in the plate's place, cut in on the working
tree by the kit's own steps and taken out again before this script runs (nothing of it is committed): `words` and
`bare` the same moment with and without its words; the name of two lines laid into the Dread bar's carried layout
by a --lay file of lit/lay.py; out/work/k106/strip.json (lit/strip.mjs: the foot of the strip the rules hold).
point/cost.json: what the offer would cost, STATED (typed by the maker from what the kit's steps printed while the
offer stood cut in; see its note); KIT 105's figures are read here from the tree itself.
PROVES BEFORE IT WRITES that every pair of stills differs. Reads no clock and no random number.
"""
import json
import math
import os
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from proof_escape_well import GROUND, INK, PAD, ROOT, RULE, SOFT, STATUS, font  # noqa: E402
from proof_boss_plate_lit import APPROVED, APPROVED_BOX, LETTER, LIGHT, PART, SCREEN, WIDEST, carried, read, room  # noqa: E402

HERE = Path(__file__).resolve().parent
WORK = ROOT / 'out/work/k106'
CASES = [
    ('wide', 'computer', 'bar_giant', 'bar', 'THE COMPUTER, 1920 x 1080 ("Giant Battering Rammer")'),
    ('ipad', 'ipad', 'bar_giant', 'bar', 'THE iPAD, 2048 x 1536'),
    ('phoneSideways', 'sideways_phone', 'bar_giant', 'bar', 'THE SIDEWAYS PHONE, 2556 x 1179'),
    ('phoneUpright', 'upright_phone', 'bar_giant', 'bar', 'THE UPRIGHT PHONE, 1179 x 2556, the same name (the game\'s own code sets it on two lines there, on the plate drawn higher)'),
    ('phoneUpright', 'upright_phone', 'bar_twin', 'twin', 'THE UPRIGHT PHONE, "Twin Forge-Wardens" (the Twins\' bar as carried)'),
    ('phoneUpright', 'upright_phone', 'bar_dread', 'dread', f'THE UPRIGHT PHONE, the widest name of two lines, "{WIDEST}" (the third screens helper\'s word, STATED)'),
]
STATES = (('k105', 'KIT 105'), ('offer', 'THE OFFER'))
ROOM = 14          # px of the still shown about the block (MINE, the sheet's alone)
SIDE = 0.8         # the share of the plate's width shown to each side of its middle (MINE)
TICK = 10
LARGE = 4          # times a px is drawn in the large cut (MINE)
END = 96           # px of the window shown of the plate's left end in the large cut (MINE)
GOLD = (140, 50)   # a px is the rim's gold where its red is over the first and stands the second over its blue (MINE)
EDGE = 8           # px of the window shown about the plate in the large cut (MINE)
APPROVED_TIP = (651, 96)   # the px of the approved picture where its name plate's left point stands, and its upper edge (MINE, read off it)
FOOT_INK, LIT_INK, LETTER_INK = (255, 60, 200), (90, 220, 255), (255, 235, 120)


def still(who, kind, moment, word):
    return np.asarray(Image.open(WORK / who / kind / SCREEN / f'{moment}_{word}.png').convert('RGB')).astype(np.int16)


def plate_of(bare, box):
    """The plate on a still without words: the first run of rows that hold the rim's gold within the box of all that
    differs, and the first and the last gold px of those rows: (x0, y0, x1, y1), px of the window."""
    x0, y0 = max(box[0] - 6, 0), max(box[1] - 6, 0)
    sub = bare[y0:box[3] + 7, x0:box[2] + 7]
    gold = (sub[:, :, 0] > GOLD[0]) & (sub[:, :, 0] - sub[:, :, 2] > GOLD[1])
    has = gold.any(1)
    first = int(np.argmax(has))
    last = first
    while last + 1 < len(has) and has[last + 1]: last += 1
    xs = np.where(gold[first:last + 1].any(0))[0]
    return int(xs[0]) + x0, first + y0, int(xs[-1]) + x0, last + y0


def lines_of(words, bare, plate):
    """How many lines the name stands on: the runs of rows of the plate that hold a letter (lighter than the bare plate)."""
    cut = (slice(plate[1], plate[3] + 1), slice(plate[0], plate[2] + 1))
    has = (((words[cut] * LIGHT).sum(2) - (bare[cut] * LIGHT).sum(2)) > LETTER).any(1)
    return int((has[1:] & ~has[:-1]).sum()) + int(has[0])


def figures():
    """The offer's cost (point/cost.json, STATED) and KIT 105's (read from this tree), as the sheet says them."""
    cost = json.loads((HERE / 'point/cost.json').read_text())
    edges = json.loads((ROOT / 'src/ui/part-edges.json').read_text())['parts'][PART]
    kept = ROOT / 'public/assets/ui/kit' / f'{PART}.png'
    size = Image.open(kept).size
    if list(size) != edges['size']: raise SystemExit(f'{PART}: the shipped picture is {size}, its row of part edges says {edges["size"]}')
    table = (HERE / 'BASE-TABLE.md').read_text()
    base = int(table.split('THE BASE OF THE KIT:')[1].split(' B')[0].split(', ')[1].replace(',', ''))
    files = [f for f in (ROOT / 'public/assets/ui').rglob('*') if f.is_file()]
    pack = sum(f.stat().st_size for f in files)
    made = [l for l in subprocess.run([sys.executable, str(HERE / 'point/make.py'), '--check'], capture_output=True, text=True, check=True, env={**os.environ, 'PYTHONDONTWRITEBYTECODE': '1'}).stdout.splitlines()]
    laid = next(l for l in made if 'px of the two ends' in l)
    lit = next(l for l in made if 'lit flat face rows' in l)
    take = next(l for l in made if 'point: the take' in l)
    sw, sh = cost['shipped']['size']
    ow, oh = cost['part_edges']['size']
    loaded, loaded_k = sw * sh * 4, size[0] * size[1] * 4
    if (ow, oh) != (sw, sh): raise SystemExit('point/cost.json: the two sizes of the shipped picture differ')
    if cost['base_loaded'] - base != loaded - loaded_k: raise SystemExit(f'point/cost.json: the base with the offer is {cost["base_loaded"] - base:,} B over this tree\'s, the two pictures differ by {loaded - loaded_k:,} B')
    if len(files) != cost['pack']['files']: raise SystemExit('point/cost.json: the pack\'s files are not this tree\'s count')
    flat = lambda e: e['size'][1] - e['flat'][0] - e['flat'][1]
    share = lambda n, of: f'{n} of {of} rows ({100 * n / of:.1f} %)'
    fig = {
        'mixed_px': laid.split('; ')[1].split(' px')[0], 'mixed_share': laid.split('(')[-1].split(' of')[0],
        'flat_ends': ' and '.join(str(v) for v in cost['part_edges']['flat_ends']), 'flat_ends_k105': ' and '.join(str(v) for v in edges['flat_ends']),
        'flat_whole': share(int(lit.split('(')[1].split(' rows')[0]), 159),
        'flat_shipped': share(flat(cost['part_edges']), oh), 'flat_shipped_k105': share(flat(edges), size[1]),
        'flat_kept': share(int(take.split('lit flat face ')[1].split(' rows')[0]), 159),
        'shipped': f'{sw} x {sh}', 'loaded': f'{loaded:,}', 'disk': f'{cost["shipped"]["bytes"]:,}',
        'shipped_k105': f'{size[0]} x {size[1]}', 'loaded_k105': f'{loaded_k:,}', 'disk_k105': f'{kept.stat().st_size:,}',
        'base': f'{cost["base_loaded"]:,}', 'base_k105': f'{base:,}', 'more_loaded': f'{loaded - loaded_k:,}',
        'pack': f'{cost["pack"]["bytes"]:,}', 'pack_k105': f'{pack:,}', 'more_disk': f'{cost["pack"]["bytes"] - pack:,}',
    }
    return fig


def main(approved, head):
    fig = figures()
    strip = json.loads((WORK / 'strip.json').read_text())['windows']
    rows, lines = [], []
    for word, family, moment, kind, title in CASES:
        top, high, wide = carried(moment, family)
        held = strip[word]['kinds'][kind]['held_px']
        line = math.ceil(held)
        bare = {who: still(who, 'bare', moment, word) for who, _ in STATES}
        words = {who: still(who, 'words', moment, word) for who, _ in STATES}
        for kind_of, stills in (('without the words', bare), ('with the words', words)):
            if not (np.abs(stills['k105'] - stills['offer']).max(2) > 0).any(): raise SystemExit(f'{title}: the stills {kind_of} of KIT 105 and of the offer are EQUAL: no sheet')
        d = np.abs(bare['k105'] - bare['offer']).max(2) > 0
        ys, xs = np.where(d.any(1))[0], np.where(d.any(0))[0]
        box = (int(xs[0]), int(ys[0]), int(xs[-1]), int(ys[-1]))
        centre = (box[0] + box[2]) // 2
        m, ends, count = {}, {}, {}
        for who, _ in STATES:
            p = ends[who] = plate_of(bare[who], box)
            count[who] = lines_of(words[who], bare[who], p)
            m[who] = read(words[who], bare[who], p[1], p[3] - p[1] + 1, p[2] - p[0] + 1, centre)
        half = max(max(centre - ends[w][0], ends[w][2] - centre) for w, _ in STATES) + 60
        cut = (max(centre - half, 0), min(int(top), box[1]) - ROOM, min(centre + half, bare['offer'].shape[1]), max(line, box[3]) + ROOM)
        rows.append((title, cut, [(label, words[who], bare[who], m[who], ends[who], count[who]) for who, label in STATES], line, box))
        def said(who):
            p, lit, le = ends[who], m[who]['lit'], m[who]['letters']
            return (f'the plate {p[2] - p[0] + 1} px from gold to gold and {p[3] - p[1] + 1} rows high (y{p[1]}..{p[3]}), the name on {count[who]} line{"s" if count[who] != 1 else ""}, '
                    f'lit flat face y{lit[0]}..{lit[1]} ({lit[1] - lit[0] + 1} rows), the letters y{le[0]}..{le[1]}: {room(le[0] - lit[0], "over")}, {room(lit[1] - le[1], "under")}')
        low = max(box[3], 0)
        lines.append(f'{title.split(" (")[0].split(",")[0] if moment == "bar_giant" and word != "phoneUpright" else title.split(" (")[0]} ({moment}): KIT 105: {said("k105")}. THE OFFER: {said("offer")}. '
                     f'{int(d.sum()):,} px differ without the words, in x{box[0]}..{box[2]}, y{box[1]}..{box[3]}; the strip\'s foot y{held:g}: {"nothing under it" if low < line else f"{low - line + 1} ROWS UNDER THE STRIP\'S FOOT"}.')
    ap = Image.open(approved).convert('RGB')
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

    g = lambda a, b: next(r for r in rows if r[0] == CASES[a][4])[2][b]
    twin, dread = g(4, 1), g(5, 1)
    wide_k, wide_o = g(0, 0), g(0, 1)
    twin_row = next(r for r in rows if r[0] == CASES[4][4])
    under = twin_row[4][3] - twin_row[3] + 1
    if under <= 0: raise SystemExit('the Twins\' plate is not under the strip\'s foot: the list of faults says it is')
    if (wide_k[5], twin[5], dread[5]) != (1, 2, 3) or g(4, 0)[5] != 1: raise SystemExit('the lines of the names are not those the list of faults says')
    wk, wo = wide_k[4][2] - wide_k[4][0] + 1, wide_o[4][2] - wide_o[4][0] + 1
    head_lines = [(l, f_title, INK) for l in wrapped('THE NAME PLATE OF THE BOSS\'S BAR WITH POINTED ENDS, ITS STUDS AT THEIR OWN SIZE AND ONE RIM. AN OFFER, NOTHING CUT IN. NOT APPROVED: a working picture. KIT 106.', f_title)]
    head_lines += [(l, f_text, SOFT) for l in wrapped(f'WHICH: A NEW CUT OF THE KEPT PAINTING BY CODE (assets-src/ui-kit/point/make.py), NO GENERATED TAKE, no call of a picture tool. The field between the ends is the painting\'s own px, column for column: rows of its rim left out, rows of its flat face laid again. The two ends are laid anew by code of the painting\'s own px: two slants that meet in a point, the rim rows laid across them (mixed px there, {fig["mixed_px"]} px, {fig["mixed_share"]} of the picture), and the painting\'s two round studs moved in, px for px. The same height as the kept painting (1809 x 159), so nothing of it is drawn smaller. Stills by the game\'s own painter from the source, over {head}: the offer stood in the plate\'s place by the kit\'s own steps on the working tree and was taken out again; nothing of it is committed but its picture and its make.', f_text)]
    stud = round(2 * json.loads((HERE / 'point/cut.json').read_text())['stud']['radius'])
    faults = [
        'MY OWN LIST OF FAULTS, FIRST:',
        f'1. ON THE UPRIGHT PHONE THE POINTS TAKE THE NAME\'S ROOM. A point is half as long as the plate is high, and the composer keeps a name out of a plate\'s ends (the third screens helper\'s rule, src/ui/strip-words.ts namePlates; the ends where the face is not full are {fig["flat_ends"]} px of the shipped picture, KIT 105\'s {fig["flat_ends_k105"]}). MEASURED on these stills, with his table of the room beside a name as it stands (src/ui/name-plates.json, made for the old ends): "Twin Forge-Wardens" goes from 1 line to {twin[5]} and its plate "One health for both" is pushed {under} rows under the foot of the strip the rules hold; the widest name of two lines goes to {dread[5]} lines, set smaller; on the plate drawn higher the points and the studs grow with it. STATED, my sum by his rule: the Twins\' one line is about 7 units of the bar\'s 197 too wide; whether his table made again gives the line back is UNKNOWN and his to say. In the three other windows the name stays on one line and the plate is wider (the computer: {wk} px to {wo} px from gold to gold).',
        '2. THE ENDS ARE LAID BY CODE, NOT PAINTED. Across the slants the rim is the mix of the painting\'s rim rows; where the upper slant meets the lower at the tip their rims meet on one level line; the tip is sharp where the approved plate\'s is a little blunt. At 4 times (below) I see no stair on the slants.',
        '3. THE ONE RIM is 10 rows of the painting\'s bevel of 21 (its light and the rows beside it) between the dark outline and the black line: a bright line with a darker inner edge, not a bevel. The thin inner gold line over the lower rim is gone. It is the kit\'s clean gold, not the worn gold with pale patches of the approved picture.',
        '4. NO SOFT SHADE under the rim, at the ends or about the studs: the face is flat from line to line (as KIT 105\'s between its studs). Rows of the flat face lie again over and under it, mirrored; I see no seam at 4 times, and none is measured.',
        f'5. THE STUDS are the painting\'s own round gold domes at their own size (a disc {stud} px across of the plate\'s 159, with its dark ring; the lead\'s word of 12:48 PM MT: round domes as the approved plate has them), each moved 32 px toward the middle so that it stands inside the point; each is cut as a disc and casts no shadow.',
        f'6. THE BYTES: {fig["more_loaded"]} B more loaded than KIT 105 (below; STATED), what KIT 105 gave back: a picture with points as long as these and no short run ships wider.',
        '7. The plate of two lines kept from KIT 53 (plate.boss_name.tall, not drawn by these moments) keeps the old ends and the thick rim: it would want the same cut. Not made.',
    ]
    fault_lines = []
    for i, f in enumerate(faults): fault_lines += [(l, f_small, INK if i < 2 else SOFT) for l in wrapped(f, f_small)]
    measured = [(l, f_small, INK) for l in wrapped('MEASURED by this script on these stills before it wrote; every pair of stills (KIT 105 and the offer, with the words and without) is proven different:', f_small)]
    for line_ in lines: measured += [(l, f_small, SOFT) for l in wrapped(line_, f_small)]
    measured += [(l, f_small, INK) for l in wrapped(f'THE LIT FLAT FACE by the third screens helper\'s measure: the offer {fig["flat_whole"]} whole (MEASURED, point/make.py) and {fig["flat_shipped"]} as it would ship (STATED); KIT 105 {fig["flat_shipped_k105"]} as it ships; the kept painting {fig["flat_kept"]}.', f_small)]
    measured += [(l, f_small, INK) for l in wrapped(f'THE BYTES IT WOULD COST. STATED: typed by me into point/cost.json from what the kit\'s own steps printed while the offer stood cut in on the working tree (its trim, pack and table of the base); their printed lines were not kept in a file. It would ship at {fig["shipped"]} ({fig["loaded"]} B loaded = width x height x 4, {fig["disk"]} B on disk). MEASURED on this tree: KIT 105 ships at {fig["shipped_k105"]} ({fig["loaded_k105"]} B loaded, {fig["disk_k105"]} B on disk). The base: {fig["base"]} B loaded with the offer, {fig["base_k105"]} B with KIT 105: {fig["more_loaded"]} B more. The kit\'s pack on disk: {fig["pack"]} B, {fig["pack_k105"]} B with KIT 105: {fig["more_disk"]} B more. NOT BUILT AND NOT MEASURED: its field is flat, so a short run (the trim\'s own way) could ship it narrower; by the lead\'s bound that rides only where no px differs or after his look.', f_small)]
    foot_text = wrapped(STATUS, f_small)
    step = lambda f: 48 if f is f_title else 30 if f is f_text else 28
    scale = 1920 / ap.width
    ab = APPROVED_BOX
    ap_own = ap.crop(ab)
    ap_big = ap_own.resize((round(ap_own.width * scale), round(ap_own.height * scale)), Image.LANCZOS)
    # the large cut: the left end of each plate on the computer, LARGE times
    def end_of(words_still, plate):
        pic = Image.fromarray(words_still[plate[1] - EDGE:plate[3] + EDGE + 1, plate[0] - EDGE:plate[0] - EDGE + END].astype(np.uint8))
        return pic.resize((pic.width * LARGE, pic.height * LARGE), Image.NEAREST)
    large = [('KIT 105', end_of(wide_k[1], wide_k[4])), ('THE OFFER', end_of(wide_o[1], wide_o[4]))]
    tall = large[1][1].height // LARGE
    ap_end = ap.crop((APPROVED_TIP[0] - round(EDGE / scale), APPROVED_TIP[1] - round(EDGE / scale), APPROVED_TIP[0] - round(EDGE / scale) + round(END / scale), APPROVED_TIP[1] - round(EDGE / scale) + round(tall / scale)))
    ap_end = ap_end.resize((END * LARGE, tall * LARGE), Image.LANCZOS)
    large = [(f'{APPROVED} (soft: its own px made larger)', ap_end)] + large
    height = PAD + sum(step(f) for _, f, _ in head_lines) + 16 + sum(step(f) for _, f, _ in fault_lines) + 16
    height += 30 + ap_own.height + 12 + 30 + ap_big.height + 12 + 30 + max(p.height for _, p in large) + 28 + 16
    for title, cut, states, line, box in rows:
        height += 30 * len(wrapped(f'{title}, TRUE SIZE', f_text)) + 10 + sum(28 + 2 + (cut[3] - cut[1]) + 12 for _ in states) + 14
    height += sum(step(f) for _, f, _ in measured) + 16 + 28 * len(foot_text) + PAD
    sheet = Image.new('RGB', (width, height), GROUND)
    dr = ImageDraw.Draw(sheet)
    y = PAD
    for l, f, ink in head_lines:
        dr.text((PAD, y), l, font=f, fill=ink); y += step(f)
    y += 16
    for l, f, ink in fault_lines:
        dr.text((PAD, y), l, font=f, fill=ink); y += step(f)
    y += 16
    left = PAD + TICK + 6
    dr.text((PAD, y), f'THE APPROVED PICTURE {APPROVED} (the HUD in a run on the wide screen, {ap.width} x {ap.height}), its name plate and bar at its own px:', font=f_text, fill=INK); y += 30
    sheet.paste(ap_own, (left, y)); y += ap_own.height + 12
    dr.text((PAD, y), f'The same, made larger by 1920/{ap.width} to the computer\'s width (so soft):', font=f_text, fill=INK); y += 30
    sheet.paste(ap_big, (left, y)); y += ap_big.height + 12
    dr.text((PAD, y), f'THE LEFT END ON THE COMPUTER, {LARGE} TIMES (each px of the window drawn {LARGE} x {LARGE}):', font=f_text, fill=INK); y += 30
    x = left
    for label, pic in large:
        sheet.paste(pic, (x, y)); dr.rectangle([x - 1, y - 1, x + pic.width, y + pic.height], outline=RULE)
        dr.text((x, y + pic.height + 4), label, font=f_small, fill=SOFT)
        x += pic.width + 24
    y += max(p.height for _, p in large) + 28 + 16
    for title, cut, states, line, box in rows:
        for l in wrapped(f'{title}, TRUE SIZE', f_text):
            dr.text((PAD, y), l, font=f_text, fill=INK); y += 30
        y += 10
        for label, im, _, m, ends, count in states:
            dr.text((PAD, y), f'{label}: {ends[2] - ends[0] + 1} px from gold to gold, {ends[3] - ends[1] + 1} rows high, the name on {count} line{"s" if count != 1 else ""}', font=f_small, fill=INK); y += 30
            pic = Image.fromarray(im[cut[1]:cut[3], cut[0]:cut[2]].astype(np.uint8))
            sheet.paste(pic, (left, y)); dr.rectangle([left - 1, y - 1, left + pic.width, y + pic.height], outline=RULE)
            if cut[1] <= line < cut[3]: dr.line([left, y + line - cut[1], left + pic.width - 1, y + line - cut[1]], fill=FOOT_INK)
            if m:
                for row in m['lit']: dr.line([left - 4 - TICK, y + row - cut[1], left - 4, y + row - cut[1]], fill=LIT_INK)
                for row in m['letters']: dr.line([left + pic.width + 3, y + row - cut[1], left + pic.width + 3 + TICK, y + row - cut[1]], fill=LETTER_INK)
            y += pic.height + 12
        y += 14
    for l, f, ink in measured:
        dr.text((PAD, y), l, font=f, fill=ink); y += step(f)
    y += 16
    for i, l in enumerate(foot_text): dr.text((PAD, y + i * 28), l, font=f_small, fill=SOFT)
    out = HERE / 'proof' / f'Dusk Knight - the name plate of the boss bar with pointed ends, round studs and one rim, an offer not cut in, not approved, KIT 106, beside KIT 105 ({head}) and {APPROVED}, four windows at true size - {width}x{height}.webp'
    sheet.save(out, 'WEBP', quality=92, method=6)
    for line_ in lines: print(line_)
    print(f'{out.relative_to(ROOT)}: {out.stat().st_size:,} B')


if __name__ == '__main__':
    if len(sys.argv) != 3: raise SystemExit(__doc__)
    main(sys.argv[1], sys.argv[2])
