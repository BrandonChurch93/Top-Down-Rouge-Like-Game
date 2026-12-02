"""PAB76 (painter_ab): kit edge ink survey after Mend 2. Read only on the source.

Run: python3 -B scan76.py   (from r6/kit/out/pab76/). It writes, all in this folder:
  controls/CTRL-A-clean-copy.png, controls/CTRL-B-planted-copy.png (copies outside the source folder),
  PAB76-EDGE-INK.tsv, PAB76-RESULT.md, the sheet, and prints its run record to stdout.
Rule (root's starting form, unchanged): LISTED when ink (alpha > 0) is in 8+ runs, mean run <= 8 px,
and the next line inward holds at least twice its ink. Colour rules are copied from
r6/kit/out/pcd32/scan_edges.py, matches(), as they stand there.
"""
import csv, hashlib, os, sys
from datetime import datetime
from zoneinfo import ZoneInfo
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
SRC = HERE.parent / 'root_scan3' / 'kit_on_main'
TABLE = HERE.parent / 'root_scan3' / 'KIT-ON-MAIN-PICTURES-3.tsv'
SIDES = ('top', 'bottom', 'left', 'right')
DEPTHS = (0, 1, 2, 3)
GOLD = 'redraw/card.frame.gold.frame.png'
SHEET_NAME = 'Rouge lite Game - Round 7 Kit Edge Ink Survey After Mend 2 Listed Lines At 8 Times Dec 2 - {W}x{H}.png'


def clock():
    return datetime.now(ZoneInfo('America/Boise')).strftime('%-I:%M:%S %p MT')


def matches(line, key):  # copied from pcd32/scan_edges.py
    r, g, b, alpha = line.astype(np.int16).T
    if key == 'magenta':
        yes = (r - g >= 40) & (b - g >= 30)
    elif key == 'green':
        yes = (g - r >= 40) & (g - b >= 30)
    elif key == 'loose':
        yes = (r - g >= 40) & (b - g >= 20)
    else:
        raise ValueError(key)
    return yes & (alpha > 0)


def edge(a, side, depth):
    return {'top': lambda: a[depth], 'bottom': lambda: a[-depth - 1],
            'left': lambda: a[:, depth], 'right': lambda: a[:, -depth - 1]}[side]()


def runs(mask):
    b = np.flatnonzero(np.diff(np.r_[False, mask, False]))
    return [(int(x), int(y - 1)) for x, y in b.reshape(-1, 2)]


def measure(line):
    ink = line[:, 3] > 0
    seq = runs(ink)
    n = int(ink.sum())
    return dict(length=len(line), ink=n, runs=len(seq),
                longest=max((h - l + 1 for l, h in seq), default=0),
                median='-' if not n else ','.join(str(int(v)) for v in np.median(line[ink], axis=0)),
                magenta=int(matches(line, 'magenta').sum()), green=int(matches(line, 'green').sum()),
                loose=int(matches(line, 'loose').sum()))


def listed(m, nxt):
    return m['runs'] >= 8 and m['ink'] / m['runs'] <= 8 and nxt >= 2 * m['ink']


def lines_of(a):
    out = {}
    for s in SIDES:
        ms = [measure(edge(a, s, d)) for d in range(5)]
        for d in DEPTHS:
            out[(s, d)] = (ms[d], ms[d + 1]['ink'], listed(ms[d], ms[d + 1]['ink']))
    return out


SLICE = [  # (match on the file name stem, words) from Planner's mail of 6:29 PM MT Dec 1, point 3
    (lambda n: n.startswith('card.frame.default.'), 'nine slice in picture px: left 43, top 30, right 39, bottom 33; edge 11 pt'),
    (lambda n: n.startswith('panel.parchment.frame.'), 'nine slice in picture px: left 30, top 43, right 29, bottom 40; edge 10 pt'),
    (lambda n: n.startswith('card.frame.dark.'), 'nine slice in picture px: left 30, top 30, right 31, bottom 30; edge 5.04 pt'),
    (lambda n: n.startswith('card.frame.gold.'), 'nine slice in picture px: left 39, top 38, right 39, bottom 37; edge 9 pt'),
    (lambda n: n.startswith('card.frame.evolved.') and 't5' in n, 'nine slice (take 5): 273 px on each side; edge 11 pt'),
    (lambda n: n.startswith('header.plate.'), 'plate in three parts: a cap of 120 px at each end and a run of 1150 px'),
    (lambda n: n.startswith('seal.seal'), 'drawn whole and only scaled'),
    (lambda n: n.startswith('divider.'), 'drawn whole and only scaled'),
    (lambda n: n.startswith('tooltip.pointer'), 'drawn whole and only scaled'),
]


def composer(path):
    n = path.split('/')[-1]
    for f, w in SLICE:
        if f(n):
            return w + ' (STATED by Planner; matched to this file by name, which file he draws is UNKNOWN)'
    return 'not stated'


def load_rgba(p):
    with Image.open(p) as im:
        im.load()
        alpha = im.mode in ('RGBA', 'LA', 'PA') or 'transparency' in im.info
        return im.mode, alpha, np.array(im.convert('RGBA'))


def main():
    rec = [f'start {clock()}']
    # 01: check all files against the table
    rows = [r for r in csv.reader(open(TABLE), delimiter='\t') if r and not r[0].startswith('#')][1:]
    bad = []
    for path, size, sha in rows:
        raw = (SRC / path).read_bytes()
        if len(raw) != int(size) or hashlib.sha256(raw).hexdigest() != sha:
            bad.append(path)
    on_disk = sorted(str(p.relative_to(SRC)) for p in SRC.rglob('*') if p.is_file())
    extra = sorted(set(on_disk) - {r[0] for r in rows})
    step01 = f'{len(rows)} rows in the table; {len(rows) - len(bad)} match in bytes and SHA-256; {len(bad)} do not {bad}; files in the folder not in the table: {len(extra)} {extra}'
    rec.append('01 ' + step01)
    if bad or len(rows) != 258:
        print('\n'.join(rec)); sys.exit('step 01 failed')

    # 04: controls (written down before the run in PAB76-CONTROLS-PLACED.md)
    _, _, g = load_rgba(SRC / GOLD)
    gl = lines_of(g)
    (HERE / 'controls').mkdir(exist_ok=True)
    A = g.copy(); A[0] = 0
    B = A.copy()
    for x in range(100, 981, 80):
        B[0, x:x + 3] = g[1, x:x + 3]; B[0, x:x + 3, 3] = 255
    for name, arr in (('CTRL-A-clean-copy.png', A), ('CTRL-B-planted-copy.png', B)):
        q = HERE / 'controls' / name
        if not q.exists():
            Image.fromarray(arr, 'RGBA').save(q)
    _, _, A2 = load_rgba(HERE / 'controls' / 'CTRL-A-clean-copy.png')
    _, _, B2 = load_rgba(HERE / 'controls' / 'CTRL-B-planted-copy.png')
    la, lb = lines_of(A2)[('top', 0)], lines_of(B2)[('top', 0)]
    controls = [
        ('C1 gold frame, top line depth 0: must be listed', gl[('top', 0)], True),
        ('C2 gold frame, top line depth 1: must not be listed', gl[('top', 1)], False),
        ('C3 clean copy CTRL-A, top line depth 0: must not be listed', la, False),
        ('C4 planted copy CTRL-B (12 runs of 3 px), top line depth 0: must be listed', lb, True),
    ]
    cres = []
    for name, (m, nxt, lst), want in controls:
        ok = lst == want
        cres.append((name, m, nxt, lst, ok))
        rec.append(f"control {name}: ink {m['ink']}, runs {m['runs']}, next line ink {nxt}, listed {lst} -> {'held' if ok else 'FAILED'}")
    if not all(c[4] for c in cres):
        print('\n'.join(rec)); sys.exit('a control failed: the rule is not proved')

    # 02/03/05: the survey
    out, noalpha, L = [], [], []
    for path, size, sha in rows:
        mode, alpha, a = load_rgba(SRC / path)
        if not alpha:
            noalpha.append((path, mode, a.shape[1], a.shape[0]))
            out.append([path, mode, f'{a.shape[1]}x{a.shape[0]}', '-', '-'] + ['no alpha channel: not measured'] + ['-'] * 10)
            continue
        for (s, d), (m, nxt, lst) in lines_of(a).items():
            way = composer(path) if lst else '-'
            out.append([path, mode, f'{a.shape[1]}x{a.shape[0]}', s, d, m['length'], m['ink'], m['runs'], m['longest'],
                        m['median'], m['magenta'], m['green'], m['loose'], nxt, 'yes' if lst else 'no', way])
            if lst:
                L.append((path, s, d, m, nxt, way, a))
    with open(HERE / 'PAB76-EDGE-INK.tsv', 'w', newline='') as f:
        w = csv.writer(f, delimiter='\t', lineterminator='\n')
        w.writerow([f'# PAB76 painter_ab, scan76.py, MEASURED; rule: listed = ink (alpha>0) in 8+ runs, mean run <= 8 px, next line inward ink >= 2x; colour rules as in pcd32/scan_edges.py matches(); source r6/kit/out/root_scan3/kit_on_main at main 519f7bb1; composer column: STATED by Planner (mail 6:29 PM MT Dec 1, point 3) for listed lines only'])
        w.writerow(['path', 'mode', 'size', 'side', 'depth', 'length', 'ink_px', 'runs', 'longest_run', 'median_rgba_of_ink',
                    'magenta_px', 'green_px', 'loose_px', 'next_line_ink_px', 'listed', 'composer_way'])
        w.writerows(out)
    rec.append(f'survey: {len(rows)} pictures, {len(noalpha)} without alpha {noalpha}; lines measured {sum(1 for r in out if r[3] != "-")}; listed lines {len(L)} in {len({x[0] for x in L})} pictures')

    # 06: sheet (run 2 layout: label above each strip; run 1's sheet was 7,210 px tall, kept in run1_SHEET-OVER-6000-PX-TALL/)
    Z, PAD, LAB, GAP, TOP = 8, 8, 22, 2, 96
    per = (2000 - 2 * PAD) // Z  # 248 source px per segment
    SEG = 6 * Z + GAP
    if len(L) > 40:
        shown = sorted(L, key=lambda t: -t[3]['ink'])[:40]
        note = f'{len(L)} lines are listed: the 40 with the most ink are shown.'
    else:
        shown, note = L, f'All {len(L)} listed lines are shown.'
    segs = []  # (line index, k, ink px of the listed depth in the segment)
    for i, (path, s, d, m, nxt, way, a) in enumerate(shown):
        ln = edge(a, s, d)
        for k in range(0, m['length'], per):
            segs.append((i, k, int((ln[k:k + per, 3] > 0).sum())))
    def total(keep):
        return TOP + sum(LAB + 10 for _ in shown) + SEG * len(keep)
    keep = list(segs)
    if total(keep) > 6000:
        # drop the segments with the least ink of the listed depth (ties: the later x) until the sheet fits
        order = sorted(segs, key=lambda t: (t[2], -t[1]))
        drop = set()
        for t in order:
            if total([x for x in segs if x not in drop]) <= 6000:
                break
            drop.add(t)
        keep = [x for x in segs if x not in drop]
        note += f' At full length they need {total(segs)} px: {len(drop)} of {len(segs)} segments of {per} px with the least ink on the listed line are left out (their ink: {sum(t[2] for t in drop)} px of {sum(t[2] for t in segs)}); each strip names the x ranges it shows.'
    try:
        fnt = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
        bold = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)
    except OSError:
        fnt = bold = ImageFont.load_default()
    W, H = 2000, total(keep)
    sheet = Image.new('RGB', (W, H), (40, 42, 48))
    dr = ImageDraw.Draw(sheet)
    dr.text((PAD, 6), 'Round 7 kit edge ink survey after Mend 2: listed lines at 8x, nearest neighbour, on a checkerboard (scan76.py, PAB76, painter_ab)', fill='white', font=bold)
    dr.text((PAD, 32), 'Each strip: the 4 outer lines (depth 0-3) and the 2 under them, depth 0 on top, the listed depth marked red at the left; left and right sides turned to run left to right.', fill=(220, 220, 220), font=fnt)
    dr.text((PAD, 52), note[:230], fill=(255, 210, 120), font=fnt)
    dr.text((PAD, 70), note[230:] + (' ' if len(note) > 230 else '') + 'Counts MEASURED; nothing judged.', fill=(255, 210, 120), font=fnt)
    y = TOP
    for i, (path, s, d, m, nxt, way, a) in enumerate(shown):
        mine = [k for (j, k, _) in keep if j == i]
        rng = ', '.join(f'{k}-{min(m["length"], k + per) - 1}' for k in mine)
        dr.text((PAD, y), f"{path} | {s} | depth {d} | ink {m['ink']} px in {m['runs']} runs, longest {m['longest']}, next line {nxt} | magenta {m['magenta']}, green {m['green']}, loose {m['loose']} | x shown: {rng}"[:250], fill='white', font=fnt)
        y += LAB
        six = np.stack([edge(a, s, q) for q in range(6)])
        for k in mine:
            seg = six[:, k:k + per].astype(np.float32)
            h, wd = seg.shape[:2]
            yy, xx = np.mgrid[0:h * Z, 0:wd * Z]
            chk = np.where(((yy // 4) + (xx // 4)) % 2 == 0, 200, 150)[..., None].astype(np.float32)
            big = seg.repeat(Z, 0).repeat(Z, 1)
            al = big[..., 3:4] / 255
            sheet.paste(Image.fromarray((big[..., :3] * al + chk * (1 - al)).astype(np.uint8), 'RGB'), (PAD, y))
            dr.rectangle([0, y + d * Z, PAD - 3, y + d * Z + Z - 1], fill=(255, 60, 60))
            y += SEG
        y += 10
    name = SHEET_NAME.format(W=W, H=H)
    sheet.save(HERE / name, optimize=True)
    rec.append(f'sheet {name}: {len(shown)} lines shown; {note}')

    # result md
    by_pic = {}
    for path, s, d, m, nxt, way, a in L:
        by_pic.setdefault(path, []).append(f"{s} d{d} ({m['ink']} px, {m['runs']} runs, next {nxt})")
    md = [f'# PAB76 result: kit edge ink survey after Mend 2 (painter_ab, scan76.py, run {rec[0][6:]} on)', '',
          'Read only; nothing is mended or judged. Numbers are MEASURED unless marked. Every line is in PAB76-EDGE-INK.tsv.', '',
          f'Step 01: {step01}.', '',
          'Rule as run, unchanged from root\'s starting form: a line is listed when its ink (alpha > 0) is in 8+ runs, its mean run is 8 px or less, and the next line inward holds at least 2x its ink. Runs are 1-D, along the line.', '',
          'Controls, placed and written down at the time in PAB76-CONTROLS-PLACED.md, before the run:']
    for name_, m, nxt, lst, ok in cres:
        md.append(f"- {name_}: ink {m['ink']}, runs {m['runs']}, next line {nxt}; listed {'yes' if lst else 'no'}; {'held' if ok else 'FAILED'}.")
    md += ['', f'Pictures: {len(rows)}. Without an alpha channel, listed as such and not measured: {len(noalpha)} ({", ".join(p for p, *_ in noalpha)}).',
           f'Lines measured: {sum(1 for r in out if r[3] != "-")}. Lines listed: {len(L)}, in {len(by_pic)} pictures.', '',
           'Listed pictures and their lines (side, depth, ink px, runs, the next line\'s ink); after each, the composer way:']
    for p, ls in by_pic.items():
        md.append(f"- {p}: {'; '.join(ls)}. Composer: {composer(p)}.")
    md += ['', 'What I could not tell (UNKNOWN):',
           '- Which file of a piece (top level or redraw/, which take) the composer draws: his words name pieces, not files. The composer way is matched by name only.',
           '- Whether a listed line shows as specks at the drawn size: that is a look question, not measured here.',
           '- Whether each listed line is the leftover strip of Mend 2 (pick 384) or ink drawn that way on purpose: the rule finds the pattern, not its cause.',
           '- Runs are 1-D along each line; a speck that joins the line under it is still counted as a run of the outer line.']
    (HERE / 'PAB76-RESULT.md').write_text('\n'.join(md) + '\n')
    rec.append(f'end {clock()}')
    print('\n'.join(rec))


if __name__ == '__main__':
    main()
