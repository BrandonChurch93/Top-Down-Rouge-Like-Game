#!/usr/bin/env python3
"""C1 assembly: proof of the measure (LR229 point 1), the plate, the blind sheet pages and the key.

  python3 r6/code/C1_assemble.py      (after C1_knight_marks.py has written r6/c1out/cells.pkl)
"""
import json, pickle, random, sys
from pathlib import Path
import numpy as np, cv2 as cv
from PIL import Image, ImageDraw, ImageFont

W0 = Path('/home/user/workspace')
sys.path.insert(0, str(W0 / 'r6/code'))
import C1_knight_marks as K
mp, mk = K.mp, K.mk
OUT = K.OUT
F_ = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
font = lambda s, b=False: ImageFont.truetype(FB if b else F_, s)
INK, BG = '#f2ecde', '#1d1f22'
CW, CH = K.CW, K.CH
rows = pickle.load(open(OUT / 'cells.pkl', 'rb'))
plate_cells = [c for c in rows if c['place'] != 'out']
out_cells = [c for c in rows if c['place'] == 'out']

# ---------- proof of the measure (LR229 point 1) ----------
F = K.floors(); R = K.rigs()
proof = {}
rig = R['MO14-2']; ax, ay = K.anchor(rig[1], rig[2])
pt = K.mark_points('FX6-7')['in']
fl, mask, _ = K.lay('FX6-7', K.patch(F[1], mp.POSITIONS[4]), ax, ay, pt)
r, s = K.measure(fl, rig, 1)
proof['must_fail'] = dict(cell='MO14-2 on the core of FX6-7 (Airdrop ring, growing fill), LA1, centre patch, rider edge and shadow OFF',
                          reading=s['p10_before'], line='p10 >= 3.0', result='FAIL' if s['p10_before'] < 3 else 'PASS (proof broken)')
img_fail = r[0]
grey = np.full((CH, CW, 3), 128, np.uint8)
r2, s2 = K.measure(grey, rig, 8)
proof['must_pass'] = dict(cell='dummy by code: MO14-2 on a plain #808080 floor, no mark, rider edge and shadow ON (dark only)',
                          reading=s2['p10'], line='p10 >= 3.0', result='PASS' if s2['p10'] >= 3 else 'FAIL (proof broken)')
img_pass = r2[1]
proof['same_cell_edge_on'] = dict(cell='the must-fail cell with the rider edge and shadow ON', reading=s['p10'],
                                  result='PASS' if s['p10'] >= 3 else 'FAIL')
img_on = r[1]
json.dump(proof, open(OUT / 'proof.json', 'w'), indent=1)
print(json.dumps(proof, indent=1))

# ---------- plate ----------
MARKS = K.MARKS
cols = [(land, rc) for land in K.LANDS for rc in K.RIGS]
LBL = 30; GAP = 8; LEFT = 230
HEAD = 420
pw = LEFT + len(cols) * (CW + GAP) + GAP
ph = HEAD + 40 + len(MARKS) * 2 * (CH + LBL + GAP) + 60
plate = Image.new('RGB', (pw, ph), BG); d = ImageDraw.Draw(plate)
import os
_diag = os.environ.get('C1_TAG', '')
d.text((12, 10), 'Rouge lite Game - Round 6 Plate Knight on the Marks (LR222 e) - by code, no generator call' + (' - DIAGNOSTIC, NOT THE PLATE' if _diag else ''), font=font(26, True), fill=INK)
_lt = ', '.join(f'LA{v}' for v in sorted(K.LIGHT) if v in K.LANDS)
d.text((12, 48), 'Game size: 96.4 px per L, 1:1 pixels. Rig 91 px tall with the LR113 rider edge and contact shadow on (light companion on ' + _lt + ('' if not _diag else ' - DIAGNOSTIC switch, not LR113') + '). '
       'Marks: mark_paint.py default palette, stage 1, true shape, no squash (LR230).', font=font(15), fill=INK)
d.text((12, 70), 'Reading under each cell: p10 of the mount_proof.py contour ratio on this patch / worst of the 9 floor patches (pass >= 3.0), and the anchor depth in px '
       '(+ inside the mark edge, - outside).', font=font(15), fill=INK)
d.text((12, 92), 'on = his ground anchor on the middle of the mark\'s dark rim (N or S rim); in = his ground anchor on the mark\'s deepest point. Cape not recoloured.',
       font=font(15), fill=INK)
x = 12; y = 124
for im, t in ((img_fail, f"Proof, must fail: edge OFF on FX6-7 core, LA1: p10 {proof['must_fail']['reading']:.2f} -> {proof['must_fail']['result']}"),
              (img_on, f"Same cell, edge ON: p10 {proof['same_cell_edge_on']['reading']:.2f} -> {proof['same_cell_edge_on']['result']}"),
              (img_pass, f"Proof, must pass: dummy, edge ON, #808080: p10 {proof['must_pass']['reading']:.2f} -> {proof['must_pass']['result']}")):
    plate.paste(Image.fromarray(im), (x, y + 22)); d.text((x, y), t, font=font(13, True), fill=INK); x += CW + 320
y0 = HEAD + 10
for j, (land, rc) in enumerate(cols):
    d.text((LEFT + GAP + j * (CW + GAP), y0 - 12), f"{K.LANDS[land]}", font=font(15, True), fill=INK)
    d.text((LEFT + GAP + j * (CW + GAP), y0 + 8), f"{rc} {K.RIGS[rc][0]}", font=font(14, True), fill=INK)
fails = []
by = {(c['mark'], c['place'], c['land'], c['rig']): c for c in plate_cells}
for i, mark in enumerate(MARKS):
    for k, place in enumerate(('on', 'in')):
        yy = y0 + 36 + (2 * i + k) * (CH + LBL + GAP)
        d.text((12, yy + 60), mark, font=font(18, True), fill=INK)
        d.text((12, yy + 86), mk.MARKS[mark][:24], font=font(13), fill=INK)
        if len(mk.MARKS[mark]) > 24: d.text((12, yy + 104), mk.MARKS[mark][24:48], font=font(13), fill=INK)
        d.text((12, yy + 130), 'rim through anchor' if place == 'on' else 'deepest point', font=font(14, True), fill=INK)
        for j, (land, rc) in enumerate(cols):
            c = by[(mark, place, land, rc)]
            xx = LEFT + GAP + j * (CW + GAP)
            plate.paste(Image.fromarray(c['_img'][0]), (xx, yy))
            ok = c['pass']
            if not ok: fails.append(c)
            t = f"{c['key']}  p10 {c['shown']['p10']:.2f} / worst {c['worst']['p10']:.2f}  d {c['anchor_depth_px']:+.0f}"
            d.text((xx + 2, yy + CH + 4), t + ('' if ok else '  FAIL'), font=font(13, not ok), fill=INK if ok else '#ffffff')
d.text((12, ph - 40), f"Cells: {len(plate_cells)}; under 3.0 at the worst patch: {len(fails)}. Tolerance and every reading: knight_marks_readings.json.",
       font=font(16, True), fill=INK)
import os
tag = os.environ.get('C1_TAG', '')
name = f"Rouge lite Game - Round 6 Plate Knight on the Marks{tag} - {pw}x{ph}"
plate.save(OUT / f"{name}.png")
print('plate', name, 'fails', len(fails))

# ---------- blind sheet ----------
allc = plate_cells + out_cells
order = list(range(len(allc))); random.Random(20261130).shuffle(order)
PER_ROW, PER_PAGE = 4, 20
key = []
pages = []
for p0 in range(0, len(order), PER_PAGE):
    chunk = order[p0:p0 + PER_PAGE]
    nrow = (len(chunk) + PER_ROW - 1) // PER_ROW
    sw, sh = PER_ROW * (CW + 16) + 16, 50 + nrow * (CH + 40) + 10
    sheet = Image.new('RGB', (sw, sh), BG); sd = ImageDraw.Draw(sheet)
    pg = p0 // PER_PAGE + 1
    sd.text((16, 12), f"Knight on the marks - blind sheet, page {pg}. Game size, 1:1. For each number: is his ground anchor inside, on or outside the mark?",
            font=font(14, True), fill=INK)
    for n, idx in enumerate(chunk):
        num = p0 + n + 1
        c = allc[idx]
        xx = 16 + (n % PER_ROW) * (CW + 16); yy = 50 + (n // PER_ROW) * (CH + 40)
        sd.text((xx, yy), f"{num}", font=font(20, True), fill=INK)
        sheet.paste(Image.fromarray(c['_img'][0]), (xx, yy + 28))
        key.append(dict(n=num, page=pg, answer={'on': 'on', 'in': 'inside', 'out': 'outside'}[c['place']], mark=c['mark'],
                        mark_name=mk.MARKS[c['mark']], floor=K.LANDS[c['land']], rig=c['rig'], point=c['key'],
                        anchor_depth_px=c['anchor_depth_px'], plate_cell=c['place'] != 'out'))
    fn = f"C1_blind_page{pg:02d}.png"; sheet.save(OUT / fn); pages.append(fn)
json.dump(key, open(OUT / 'C1_blind_KEY.json', 'w'), indent=1)
q = ["Knight on the marks - blind reading (C1). Pages: " + ", ".join(pages) + ".",
     "Each numbered cell shows the knight riding (on a horse or on a red-orange drake) over a floor, with a pink-red danger mark on the floor near him.",
     "His ground anchor is the point on the ground under the middle of his mount: the centre of the soft dark oval shadow under him.",
     "For every number, answer one word: inside (the anchor is within the mark), on (the mark's dark edge line passes through the anchor) or outside (the anchor is off the mark).",
     "The mark is the painted pink-red area inside its dark edge line. Some marks are rings or have a hole: a hole is not part of the mark, so an anchor in a hole is outside.",
     "Look at the pages at 100% (one picture pixel to one screen pixel) if you can. Answer every number; if unsure, give your best answer and add '?'.",
     "Reply as lines: <number> <inside|on|outside>."]
open(OUT / 'C1_blind_QUESTIONS.txt', 'w').write("\n".join(q) + "\n")
# readings record without images
rec = []
for c in rows:
    rec.append({k: v for k, v in c.items() if k != '_img'})
json.dump(dict(proof=proof, plate=name, cells=rec), open(OUT / 'knight_marks_readings.json', 'w'), indent=1)
print('pages', len(pages), 'cells on sheet', len(allc))
