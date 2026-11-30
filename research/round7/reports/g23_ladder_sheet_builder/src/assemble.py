#!/usr/bin/env python3
"""G23 depth ladder: blind pages, key.csv, QUESTIONS-naive.txt and the lead's ladder pictures.

  python3 src/assemble.py     (after ladder_cells.py)

Blind sheet laid out as C1_assemble.py lays C1's: 300 x 240 cells at game size 1:1, 4 per row, 20 per page,
page 1280 px wide, a 50 px band at the top (left EMPTY here: C1 printed a line of text there), the number
above each cell. Shuffle: random.Random(SEED).shuffle over the 144 cells in plan order.
"""
import csv, pickle, random, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = Path(__file__).resolve().parent; ROOT = HERE.parent
sys.path.insert(0, str(HERE)); sys.path.insert(0, str(HERE / 'tools'))
import mark_paint as mk
SEED = 2026113023
F_ = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
font = lambda s, b=False: ImageFont.truetype(FB if b else F_, s)
INK, BG = '#f2ecde', '#1d1f22'
CW, CH = 300, 240
HURT_R = 0.32 * 96.4
DEPTHS = [12, 6, 0, -6, -12, -18, -24, -30]; SIDES = ['N', 'S', 'E', 'W']
SHORT = {'FX6-7': 'disk', 'FX6-4': 'lane'}

cells = pickle.load(open(ROOT / 'work/cells.pkl', 'rb'))
assert len(cells) == 144
for i, c in enumerate(cells): c['id'] = i

# ---------- blind pages and key ----------
order = list(range(len(cells))); random.Random(SEED).shuffle(order)
PER_ROW, PER_PAGE = 4, 20
(ROOT / 'pages').mkdir(exist_ok=True)
for old in (ROOT / 'pages').glob('*'): old.unlink()
key = []; pages = []
for p0 in range(0, len(order), PER_PAGE):
    chunk = order[p0:p0 + PER_PAGE]
    nrow = (len(chunk) + PER_ROW - 1) // PER_ROW
    sw, sh = PER_ROW * (CW + 16) + 16, 50 + nrow * (CH + 40) + 10
    sheet = Image.new('RGB', (sw, sh), BG); sd = ImageDraw.Draw(sheet)
    pg = p0 // PER_PAGE + 1
    for n, idx in enumerate(chunk):
        num = p0 + n + 1; c = cells[idx]
        xx = 16 + (n % PER_ROW) * (CW + 16); yy = 50 + (n // PER_ROW) * (CH + 40)
        sd.text((xx, yy), f"{num}", font=font(20, True), fill=INK)
        sheet.paste(Image.fromarray(c['img']), (xx, yy + 28))
        key.append(dict(n=num, page=pg, mark=c['mark'], mark_name=mk.MARKS[c['mark']], side=c['side'], rig=c['rig'],
                        floor='LA%d' % c['land'], depth_px=c['depth'], catch=c['catch'], cell_id=idx))
    fn = f"page{pg:02d}.png"
    Image.fromarray(np.asarray(sheet)).save(ROOT / 'pages' / fn)      # fresh image: no text chunks, no metadata
    pages.append(fn)
import json
json.dump({str(k['cell_id']): k['n'] for k in key}, open(ROOT / 'work/order.json', 'w'))     # cell id -> sheet number, for proof.csv
COLS = ['n', 'page', 'mark', 'mark_name', 'side', 'rig', 'floor', 'depth_px', 'catch']
with open(ROOT / 'key.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=COLS, extrasaction='ignore'); w.writeheader(); w.writerows(key)
# proof of the key: the picture under each number on the saved page is the picture of the cell the key names
for k in key:
    pg = np.asarray(Image.open(ROOT / 'pages' / f"page{k['page']:02d}.png").convert('RGB')) if k['n'] % PER_PAGE == 1 else pg
    q = (k['n'] - 1) % PER_PAGE; xx = 16 + (q % PER_ROW) * (CW + 16); yy = 50 + (q // PER_ROW) * (CH + 40) + 28
    c = cells[k['cell_id']]
    assert (c['mark'], c['side'], c['rig'], c['depth'], c['catch']) == (k['mark'], k['side'], k['rig'], k['depth_px'], k['catch'])
    assert np.array_equal(pg[yy:yy + CH, xx:xx + CW], c['img']), k['n']
print('key check: all', len(key), 'page crops equal the cell picture the key names')
print('pages', pages, 'cells', len(key))

# ---------- questions: the lead's text, numbers and page names changed, the 'small line of text' line dropped ----------
src = open('/home/user/workspace/dk_decisions/round7/lead/g23/QUESTIONS-naive.txt', encoding='utf-8').read()
a = "Pages: page01.png to page12.png"; b = "Answer every number from 1 to 225"
drop = "Ignore the small line of text at the top of each page; it belongs to an earlier test.\n"
assert a in src and b in src and drop in src
out = src.replace(a, f"Pages: {pages[0]} to {pages[-1]}").replace(b, f"Answer every number from 1 to {len(key)}").replace(drop, '')
open(ROOT / 'QUESTIONS-naive.txt', 'w', encoding='utf-8').write(out)

# ---------- ladder pictures for the lead (NOT for readers) ----------
def overlay(img, pivot):
    S = 4
    big = Image.fromarray(img).resize((CW * S, CH * S), Image.NEAREST); d = ImageDraw.Draw(big)
    x, y = (pivot[0] + .5) * S, (pivot[1] + .5) * S; r = HURT_R * S     # pixel centre i sits at (i + .5) in picture space
    d.ellipse([x - r, y - r, x + r, y + r], outline='#00e5ff', width=S)
    for dx, dy in ((1, 0), (0, 1)):
        d.line([x - 7 * S * dx, y - 7 * S * dy, x + 7 * S * dx, y + 7 * S * dy], fill='#ffffff', width=S)
    d.ellipse([x - S, y - S, x + S, y + S], fill='#ffe600')
    return np.asarray(big.resize((CW, CH), Image.LANCZOS))

by = {(c['mark'], c['rig'], c['side'], c['depth']): c for c in cells if not c['catch']}
GAP, LEFT, TOP, LBL = 8, 70, 96, 20
for mark in SHORT:
    for rig in ('KN1-1', 'MO14-2'):
        for ov in (False, True):
            W = LEFT + 8 * (CW + GAP) + GAP; H = TOP + 4 * (CH + LBL + GAP) + 10
            im = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(im)
            d.text((12, 8), f"G23 depth ladder - {rig} on {mark} ({mk.MARKS[mark]}, {mk.LAYOUT[mark]}) - FOR THE LEAD, NOT FOR READERS" + (' - OVERLAY' if ov else ''),
                   font=font(20, True), fill=INK)
            d.text((12, 36), "Game size 96.4 px per L, 1:1. Depth = pivot to the mark's outer drawn edge along the normal: + inside, - outside. Rows: the side of the mark the pivot is at."
                   + (" Cyan: hurt circle r 0.32 L = 30.8 px. Cross and dot: the pivot." if ov else ''), font=font(14), fill=INK)
            for j, dp in enumerate(DEPTHS):
                d.text((LEFT + GAP + j * (CW + GAP) + 110, TOP - 30), f"{dp:+d} px" if dp else "0 px", font=font(20, True), fill=INK)
            for i, side in enumerate(SIDES):
                yy = TOP + i * (CH + LBL + GAP)
                d.text((16, yy + 100), side, font=font(34, True), fill=INK)
                for j, dp in enumerate(DEPTHS):
                    c = by[(mark, rig, side, dp)]; xx = LEFT + GAP + j * (CW + GAP)
                    im.paste(Image.fromarray(overlay(c['img'], c['pivot']) if ov else c['img']), (xx, yy))
                    n = next(k['n'] for k in key if k['cell_id'] == c['id'])
                    d.text((xx + 2, yy + CH + 2), f"LA{c['land']}  sheet no. {n}  placed {c['depth'] + c['place_error_px']:+.2f} px", font=font(12), fill=INK)
            im.save(ROOT / f"ladder_{rig}_{SHORT[mark]}{'_overlay' if ov else ''}.png")
# catch cells, for the lead
cc = [c for c in cells if c['catch']]
W = GAP + 8 * (CW + GAP); H = 60 + 2 * 2 * (CH + LBL + GAP)
im = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(im)
d.text((12, 8), "G23 depth ladder - the 16 catch cells (+45 px inside, -70 px outside), clean above, overlay below - FOR THE LEAD, NOT FOR READERS", font=font(20, True), fill=INK)
for k, c in enumerate(cc):
    r, j = divmod(k, 8)
    for v in (0, 1):
        xx = GAP + j * (CW + GAP); yy = 50 + (2 * r + v) * (CH + LBL + GAP)
        im.paste(Image.fromarray(overlay(c['img'], c['pivot']) if v else c['img']), (xx, yy))
        n = next(q['n'] for q in key if q['cell_id'] == c['id'])
        d.text((xx + 2, yy + CH + 2), f"{c['depth']:+d} px  {c['side']}  {SHORT[c['mark']]}  {c['rig']}  LA{c['land']}  no. {n}", font=font(12), fill=INK)
im.save(ROOT / 'ladder_catch_cells.png')
print('ladders done')
