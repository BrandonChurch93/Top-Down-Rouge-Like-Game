"""One-page close look for Project Planner: the 14 failing LA8 cells at 300 %, LR113 edge only beside the light companion on,
the same floor patch (the worst of the 9), with the reading under each.  Nothing here is the plate."""
import pickle, sys
import numpy as np, cv2 as cv
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, '/home/user/workspace/r6/code')
import C1_knight_marks as K
mp, mk = K.mp, K.mk
F_ = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
font = lambda s, b=False: ImageFont.truetype(FB if b else F_, s)
INK, BG = '#f2ecde', '#1d1f22'
rows = pickle.load(open('/home/user/workspace/r6/c1out/cells.pkl', 'rb'))
fails = [c for c in rows if not c['pass']]
F = K.floors(); R = K.rigs(); pts = {m: K.mark_points(m) for m in K.MARKS}
CX, CY, CWd, CHt, Z = (K.CW - 200) // 2, 0, 200, 140, 3
tw, th = CWd * Z, CHt * Z
GAP, LBL, PAIR = 16, 52, 2
pair_w = 2 * tw + GAP
W = 24 + PAIR * pair_w + (PAIR - 1) * 40 + 24
nrow = (len(fails) + PAIR - 1) // PAIR
H = 130 + nrow * (th + LBL + 34) + 20
page = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(page)
d.text((24, 16), 'Rouge lite Game - Round 6 Plate Knight on the Marks - LA8 fails close look (300 %, nearest) - DIAGNOSTIC, not the plate', font=font(28, True), fill=INK)
d.text((24, 58), 'Each pair: left = LR113 as ruled on LA8 (2 px dark rider edge and shadow only); right = the same cell with the LR113 light companion switched on. '
       'Same worst floor patch, same mark, same rig.', font=font(18), fill=INK)
d.text((24, 86), 'Reading = p10 of the mount_proof.py contour ratio, pass >= 3.0. Cape not recoloured. Readings MEASURED by horse_builder_a.', font=font(18), fill=INK)
for i, c in enumerate(fails):
    rig = R[c['rig']]; ax, ay = K.anchor(rig[1], rig[2]); pos = mp.POSITIONS[c['worst']['pos']]
    fl, mask, _ = K.lay(c['mark'], K.patch(F[c['land']], pos), ax, ay, pts[c['mark']][c['key']])
    out = []
    for light in (False, True):
        r = mp.pose(fl, rig[0], rig[1], rig[2], light=light)
        out.append((r[1], mp.edge_score(*r)[1]))
    x0 = 24 + (i % PAIR) * (pair_w + 40); y0 = 130 + (i // PAIR) * (th + LBL + 34)
    place = 'rim through anchor' if c['place'] == 'on' else 'anchor at deepest point'
    d.text((x0, y0), f"{c['mark']} {mk.MARKS[c['mark']]} - {place} - {K.LANDS[c['land']]} - {c['rig']} {K.RIGS[c['rig']][0]}", font=font(18, True), fill=INK)
    for k, (im, p10) in enumerate(out):
        crop = im[CY:CY + CHt, CX:CX + CWd]
        big = Image.fromarray(crop).resize((tw, th), Image.NEAREST)
        xx = x0 + k * (tw + GAP); page.paste(big, (xx, y0 + 28))
        lab = ('edge only (LR113)' if k == 0 else 'light companion on') + f":  p10 {p10:.2f}  " + ('PASS' if p10 >= 3 else 'FAIL')
        d.text((xx, y0 + 28 + th + 8), lab, font=font(18, True), fill=INK)
    c['_cl'] = [round(float(o[1]), 3) for o in out]
nm = f"Rouge lite Game - Round 6 Plate Knight on the Marks LA8 Fails Close Look - {W}x{H}.jpg"
page.save('/home/user/workspace/r6/c1out/' + nm, quality=92)
print(nm); [print(c['mark'], c['key'], c['rig'], c['_cl'], 'plate worst', c['worst']['p10']) for c in fails]
