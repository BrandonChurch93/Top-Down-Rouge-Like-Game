"""C1 diagnostic on the failing cells (no change to any picture): where on the contour the low readings sit,
and the same cell read with the LR113 light companion on (LA8 has dark only under LR113)."""
import json, pickle, sys
import numpy as np, cv2 as cv
sys.path.insert(0, '/home/user/workspace/r6/code')
import C1_knight_marks as K
mp, mk = K.mp, K.mk
F = K.floors(); R = K.rigs()
rows = pickle.load(open(K.OUT / 'cells.pkl', 'rb'))
pts = {m: K.mark_points(m) for m in K.MARKS}
out = []
for c in rows:
    if c['pass']: continue
    rig = R[c['rig']]; ax, ay = K.anchor(rig[1], rig[2]); pos = mp.POSITIONS[c['worst']['pos']]
    fl, mask, _ = K.lay(c['mark'], K.patch(F[c['land']], pos), ax, ay, pts[c['mark']][c['key']])
    r = mp.pose(fl, rig[0], rig[1], rig[2], light=False)
    before, after, m, inner, outer, rim, _ = r
    core = m & (mp.dt(m) <= 1)
    y1 = mp.luminance(after); bg1 = mp.values_near_visible_floor(after, ~(m | outer) & (mp.dt(~m) > 1.5))
    near = cv.dilate((mp.ratio(y1, bg1) * (inner | outer | rim)).astype(np.float32), mp.RADIUS_TWO)
    low = core & (near < 3)
    # what lies under the low contour: the mark's dark rim stroke, its fill, or bare floor
    paint = np.abs(fl.astype(int) - K.patch(F[c['land']], pos).astype(int)).sum(2) > 30
    ring = cv.dilate(np.uint8(low), np.ones((5, 5), np.uint8)) > 0
    lum_fl = mp.luminance(fl)
    darkrim = paint & (lum_fl < .03)
    under = dict(on_dark_rim=round(float(np.mean(cv.dilate(np.uint8(darkrim), np.ones((7, 7), np.uint8))[low] > 0)), 3),
                 on_mark_paint=round(float(np.mean(cv.dilate(np.uint8(paint), np.ones((7, 7), np.uint8))[low] > 0)), 3))
    # rig colour at the low contour: red cape (hue red, saturated) or other
    hsv = cv.cvtColor(rig_canvas := after, cv.COLOR_RGB2HSV)
    rb = before.astype(int)
    red = (rb[..., 0] > 120) & (rb[..., 0] > rb[..., 1] * 1.6) & (rb[..., 0] > rb[..., 2] * 1.6)
    capeish = round(float(np.mean(red[low])), 3) if low.any() else 0
    lt = mp.edge_score(*mp.pose(fl, rig[0], rig[1], rig[2], light=True))[1]
    out.append(dict(cell=f"{c['mark']} {c['key']} {K.LANDS[c['land']]} {c['rig']}", worst_p10=c['worst']['p10'], tol=c['tol'],
                    low_contour_share=round(float(low.sum() / core.sum()), 3), low_px_near_dark_rim=under['on_dark_rim'],
                    low_px_near_mark_paint=under['on_mark_paint'], low_px_red_rig_colour=capeish,
                    same_cell_with_light_companion_p10=round(float(lt), 3)))
    print(out[-1], flush=True)
json.dump(out, open(K.OUT / 'fail_diagnostic.json', 'w'), indent=1)
