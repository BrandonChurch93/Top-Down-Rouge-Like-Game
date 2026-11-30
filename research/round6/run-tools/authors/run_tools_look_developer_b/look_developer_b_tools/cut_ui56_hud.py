#!/usr/bin/env python3
"""Cut the UI56-1 run HUD into a transparent 1179x2556 RGBA PNG (by code, zero generator calls).

Extracts all 11 HUD elements from r6/gen/UI56-1_t2.png (852x1846) using 4x supersampled
polygonal/rounded-rect masks, direct glyph/outline matte for 15:00, organic wax seal and
slot-2 sparkle masks, premultiplied-alpha Lanczos resize to 1179x2556, and prints measured
px and pt (3.0 px/pt) boxes.
"""
import os
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

SRC = sys.argv[1] if len(sys.argv) > 1 else "r6/gen/UI56-1_t2.png"
DST = sys.argv[2] if len(sys.argv) > 2 else (
    "r6/outbox/Rouge lite Game - Round 6 Run HUD Layer Upright Phone - 1179x2556.png"
)


def main():
    im_full = Image.open(SRC).convert("RGB")
    arr_full = np.array(im_full)
    h_src, w_src = arr_full.shape[:2]  # 1846, 852
    h_top = 390
    sub = arr_full[:h_top, :, :].astype(np.float32)
    lum = 0.299 * sub[:, :, 0] + 0.587 * sub[:, :, 1] + 0.114 * sub[:, :, 2]

    ss = 4
    mask_ss = Image.new("L", (w_src * ss, h_top * ss), 0)
    draw_ss = ImageDraw.Draw(mask_ss)

    def poly_ss(pts):
        draw_ss.polygon([(x * ss, y * ss) for x, y in pts], fill=255)

    def rrect_ss(x0, y0, x1, y1, rad):
        draw_ss.rounded_rectangle([x0 * ss, y0 * ss, x1 * ss, y1 * ss], radius=rad * ss, fill=255)

    def fit_hex(x0, y0, x1, y1, y_top_band, y_bot_band, thr=65, top_xs=None):
        cx0, cx1 = int(x0 + (x1 - x0) * 0.22), int(x1 - (x1 - x0) * 0.22)
        tx_iter = top_xs if top_xs is not None else range(cx0, cx1)
        ty = [y0 + np.where(lum[y0:y_top_band, x] < thr)[0][0]
              for x in tx_iter if np.any(lum[y0:y_top_band, x] < thr)]
        by = [y_bot_band + np.where(lum[y_bot_band:y1, x] < thr)[0][-1] + 1
              for x in range(cx0, cx1) if np.any(lum[y_bot_band:y1, x] < thr)]
        y_t, y_b = float(np.median(ty)), float(np.median(by))
        y_m = 0.5 * (y_t + y_b)
        half_h = 0.5 * (y_b - y_t)
        my0, my1 = int(y_m - 4), int(y_m + 5)
        lx = [x0 + np.where(lum[y, x0:cx0] < thr)[0][0]
              for y in range(my0, my1) if np.any(lum[y, x0:cx0] < thr)]
        rx = [cx1 + np.where(lum[y, cx1:x1] < thr)[0][-1] + 1
              for y in range(my0, my1) if np.any(lum[y, cx1:x1] < thr)]
        x_l, x_r = float(np.min(lx)), float(np.max(rx))
        return [(x_l, y_m), (x_l + half_h, y_t), (x_r - half_h, y_t),
                (x_r, y_m), (x_r - half_h, y_b), (x_l + half_h, y_b)]

    def fit_oct(x0, y0, x1, y1, chamfer, thr=65):
        mx0, mx1 = int(x0 + chamfer + 6), int(x1 - chamfer - 6)
        my0, my1 = int(y0 + chamfer + 6), int(y1 - chamfer - 6)
        ty = [y0 + np.where(lum[y0:my0, x] < thr)[0][0]
              for x in range(mx0, mx1) if np.any(lum[y0:my0, x] < thr)]
        by = [my1 + np.where(lum[my1:y1, x] < thr)[0][-1] + 1
              for x in range(mx0, mx1) if np.any(lum[my1:y1, x] < thr)]
        lx = [x0 + np.where(lum[y, x0:mx0] < thr)[0][0]
              for y in range(my0, my1) if np.any(lum[y, x0:mx0] < thr)]
        rx = [mx1 + np.where(lum[y, mx1:x1] < thr)[0][-1] + 1
              for y in range(my0, my1) if np.any(lum[y, mx1:x1] < thr)]
        x_l, x_r = float(np.median(lx)), float(np.median(rx))
        y_t, y_b = float(np.median(ty)), float(np.median(by))
        c = chamfer
        return [(x_l + c, y_t), (x_r - c, y_t), (x_r, y_t + c), (x_r, y_b - c),
                (x_r - c, y_b), (x_l + c, y_b), (x_l, y_b - c), (x_l, y_t + c)]

    # Geometric HUD plates
    poly_ss(fit_hex(6, 5, 848, 43, 22, 26, thr=65))  # XP bar
    poly_ss([(42, 64.5), (162, 64.5), (183, 86.0), (162, 107.5), (42, 107.5)])  # Level ribbon
    poly_ss(fit_hex(166, 61, 380, 112, 82, 90, thr=65))  # HP bar
    poly_ss(fit_oct(551, 54, 710, 111, chamfer=12.5, thr=65))  # Gold pill
    poly_ss(fit_oct(551, 103, 710, 162, chamfer=12.5, thr=65))  # Kill pill
    poly_ss(fit_oct(718, 44, 851, 174, chamfer=21.0, thr=65))  # Pause button
    poly_ss(fit_hex(445, 164, 722, 217, 186, 194, thr=65))  # Boss nameplate
    bhp_top_xs = list(range(375, 445)) + list(range(725, 815))
    poly_ss(fit_hex(342, 206, 846, 255, 224, 234, thr=65, top_xs=bhp_top_xs))  # Boss HP bar
    poly_ss(fit_hex(647, 256, 848, 309, 278, 286, thr=65))  # Phase pill

    # Chest tab
    ct_yt = float(np.median([312 + np.where(lum[312:332, x] < 65)[0][0]
                             for x in range(775, 816) if np.any(lum[312:332, x] < 65)]))
    ct_yb = float(np.median([350 + np.where(lum[350:370, x] < 65)[0][-1] + 1
                             for x in range(775, 816) if np.any(lum[350:370, x] < 65)]))
    ct_xl = float(np.median([756 + np.where(lum[y, 756:776] < 65)[0][0]
                             for y in range(328, 354) if np.any(lum[y, 756:776] < 65)]))
    ct_ym = 0.5 * (ct_yt + ct_yb)
    ct_xr = float(np.max([820 + np.where(lum[y, 820:848] < 65)[0][-1] + 1
                          for y in range(int(ct_ym - 4), int(ct_ym + 5)) if np.any(lum[y, 820:848] < 65)]))
    ct_hh = 0.5 * (ct_yb - ct_yt)
    poly_ss([(ct_xl + 7, ct_yt), (ct_xr - ct_hh, ct_yt), (ct_xr, ct_ym),
             (ct_xr - ct_hh, ct_yb), (ct_xl + 7, ct_yb), (ct_xl, ct_yb - 7), (ct_xl, ct_yt + 7)])

    # 12 item slots (2x6)
    slot_centers_x = [44, 97, 150, 203, 256, 309]
    slot_centers_y = [163, 221]
    for r_i, cy in enumerate(slot_centers_y):
        for c_i, cx in enumerate(slot_centers_x):
            sx0, sx1, sy0, sy1 = cx - 26, cx + 26, cy - 28, cy + 28
            if r_i == 0 and c_i == 1:
                m = ((sub[:, :, 0] > 175) & (sub[:, :, 1] > 140) & (sub[:, :, 2] < 95)) | (lum < 60)
                ys_t = [sy0 + np.where(m[sy0:cy - 12, x])[0][0] for x in range(cx - 14, cx + 10) if np.any(m[sy0:cy - 12, x])]
                ys_b = [cy + 12 + np.where(m[cy + 12:sy1, x])[0][-1] + 1 for x in range(cx - 14, cx + 14) if np.any(m[cy + 12:sy1, x])]
                xs_l = [sx0 + np.where(m[y, sx0:cx - 12])[0][0] for y in range(cy - 14, cy + 14) if np.any(m[y, sx0:cx - 12])]
                xs_r = [cx + 12 + np.where(m[y, cx + 12:sx1])[0][-1] + 1 for y in range(cy - 10, cy + 14) if np.any(m[y, cx + 12:sx1])]
            else:
                ys_t = [sy0 + np.where(lum[sy0:cy - 12, x] < 64)[0][0] for x in range(cx - 14, cx + 14) if np.any(lum[sy0:cy - 12, x] < 64)]
                ys_b = [cy + 12 + np.where(lum[cy + 12:sy1, x] < 64)[0][-1] + 1 for x in range(cx - 14, cx + 14) if np.any(lum[cy + 12:sy1, x] < 64)]
                xs_l = [sx0 + np.where(lum[y, sx0:cx - 12] < 64)[0][0] for y in range(cy - 14, cy + 14) if np.any(lum[y, sx0:cx - 12] < 64)]
                xs_r = [cx + 12 + np.where(lum[y, cx + 12:sx1] < 64)[0][-1] + 1 for y in range(cy - 14, cy + 14) if np.any(lum[y, cx + 12:sx1] < 64)]
            rrect_ss(float(np.median(xs_l)), float(np.median(ys_t)),
                     float(np.median(xs_r)), float(np.median(ys_b)), rad=5.0)

    alpha_top = np.array(mask_ss.resize((w_src, h_top), Image.LANCZOS), dtype=np.float32) / 255.0
    rgb_top = sub.copy()

    # Organic red wax seal
    wx0, wy0, wx1, wy1 = 8, 52, 72, 118
    wp = sub[wy0:wy1, wx0:wx1]
    wr, wg, wb = wp[:, :, 0], wp[:, :, 1], wp[:, :, 2]
    wlum = 0.299 * wr + 0.587 * wg + 0.114 * wb
    is_wax = ((wr - wg > 28) & (wr > 65)) | ((wlum < 48) & ~((wg - wb > 22) & (wr - wg < 20)))
    wh, ww = is_wax.shape
    wpad = np.ones((wh + 2, ww + 2), dtype=bool)
    wpad[1:-1, 1:-1] = ~is_wax
    wlbl, _ = ndimage.label(wpad)
    wfg = ~(wlbl == wlbl[0, 0])[1:-1, 1:-1]
    clbl, nc = ndimage.label(wfg, structure=np.ones((3, 3)))
    szs = sorted(((ndimage.sum(wfg, clbl, i), i) for i in range(1, nc + 1)), reverse=True)
    wax_mask = ndimage.binary_fill_holes(clbl == szs[0][1])
    wax_a = ndimage.gaussian_filter(wax_mask.astype(np.float32), sigma=0.55)
    wax_a[wax_mask] = np.maximum(wax_a[wax_mask], 0.92)
    wax_a[ndimage.binary_erosion(wax_mask, iterations=1)] = 1.0
    wax_a[wax_a < 0.08] = 0.0
    alpha_top[wy0:wy1, wx0:wx1] = np.maximum(alpha_top[wy0:wy1, wx0:wx1], wax_a)

    # Weapon slot 2 gold sparkle
    sx0, sy0, sx1, sy1 = 113, 129, 130, 148
    sp = sub[sy0:sy1, sx0:sx1]
    sr, sg, sb = sp[:, :, 0], sp[:, :, 1], sp[:, :, 2]
    slum = 0.299 * sr + 0.587 * sg + 0.114 * sb
    spark_a = np.clip((slum - 165.0) / 55.0, 0.0, 1.0) * ((sr > 175) & (sr >= sg)).astype(np.float32)
    alpha_top[sy0:sy1, sx0:sx1] = np.maximum(alpha_top[sy0:sy1, sx0:sx1], spark_a)

    # Run timer 15:00
    tx0, ty0, tx1, ty1 = 412, 62, 532, 112
    tp = sub[ty0:ty1, tx0:tx1]
    tr, tg, tb = tp[:, :, 0], tp[:, :, 1], tp[:, :, 2]
    tlum = 0.299 * tr + 0.587 * tg + 0.114 * tb
    is_tgrass = (tg - tb > 28) & (tr - tb > 28) & (tlum > 42)
    is_tglyph = (tlum > 135) & (np.abs(tr - tb) < 48) & (np.abs(tg - tb) < 42)
    is_toutline = (tlum < 68) & ~is_tgrass
    tfg = is_tglyph | is_toutline
    tlbl, tnc = ndimage.label(tfg, structure=np.ones((3, 3)))
    tszs = ndimage.sum(tfg, tlbl, range(1, tnc + 1))
    tfg_clean = np.zeros_like(tfg)
    for i, s in enumerate(tszs, 1):
        if s >= 12:
            tfg_clean |= (tlbl == i)
    tbg_mask = ~ndimage.binary_dilation(tfg_clean, iterations=2)
    tbg_rgb = np.median(tp[tbg_mask], axis=0)
    tbg_lum = 0.299 * tbg_rgb[0] + 0.587 * tbg_rgb[1] + 0.114 * tbg_rgb[2]
    ta = np.zeros(tfg.shape, dtype=np.float32)
    trgb = tp.copy()
    tinner = ndimage.binary_erosion(tfg_clean, iterations=1)
    trim = tfg_clean & ~tinner
    touter = ndimage.binary_dilation(tfg_clean, iterations=1) & ~tfg_clean
    ta[tinner] = 1.0
    for y, x in zip(*np.where(trim)):
        px = tp[y, x]
        l = 0.299 * px[0] + 0.587 * px[1] + 0.114 * px[2]
        if is_tglyph[y, x]:
            ta[y, x] = 1.0
        else:
            ta[y, x] = np.clip((tbg_lum - l) / max(tbg_lum - 14.0, 1.0), 0.25, 1.0)
            trgb[y, x] = np.array([12.0, 12.0, 12.0])
    for y, x in zip(*np.where(touter)):
        px = tp[y, x]
        l = 0.299 * px[0] + 0.587 * px[1] + 0.114 * px[2]
        diff = tbg_lum - l
        if diff > 16:
            cov = np.clip((diff - 12.0) / max(tbg_lum - 24.0, 20.0), 0.0, 0.72)
            if cov > 0.06:
                ta[y, x] = cov
                trgb[y, x] = np.array([12.0, 12.0, 12.0])
    alpha_top[ty0:ty1, tx0:tx1] = np.maximum(alpha_top[ty0:ty1, tx0:tx1], ta)
    rgb_top[ty0:ty1, tx0:tx1][ta > 0] = trgb[ta > 0]

    # Mild green fringe decontamination on outer anti-aliased edge
    edge_mask = (alpha_top > 0.02) & (alpha_top < 0.88)
    for y, x in zip(*np.where(edge_mask)):
        px = rgb_top[y, x]
        if not (px[0] > 180 and px[1] > 145) and not (px[0] - px[1] > 30):
            if px[1] > px[0] + 2:
                rgb_top[y, x, 1] = px[0]

    # Premultiplied-alpha Lanczos resize to 1179x2556
    w_dst, h_dst = 1179, 2556
    pm = np.zeros((h_src, w_src, 4), dtype=np.float32)
    pm[:h_top, :, :3] = rgb_top * alpha_top[:, :, None]
    pm[:h_top, :, 3] = alpha_top

    out_pm = np.zeros((h_dst, w_dst, 4), dtype=np.float32)
    for ch in range(4):
        out_pm[:, :, ch] = np.array(Image.fromarray(pm[:, :, ch], mode="F").resize((w_dst, h_dst), Image.LANCZOS))

    out_a = np.clip(out_pm[:, :, 3], 0.0, 1.0)
    out_a[out_a < 0.02] = 0.0
    out_rgb = np.zeros((h_dst, w_dst, 3), dtype=np.float32)
    nz = out_a > 0
    for ch in range(3):
        out_rgb[:, :, ch][nz] = np.clip(out_pm[:, :, ch][nz] / out_a[nz], 0.0, 255.0)

    rgba_u8 = np.zeros((h_dst, w_dst, 4), dtype=np.uint8)
    rgba_u8[:, :, :3] = np.round(out_rgb).astype(np.uint8)
    rgba_u8[:, :, 3] = np.round(out_a * 255.0).astype(np.uint8)
    os.makedirs(os.path.dirname(DST) or ".", exist_ok=True)
    Image.fromarray(rgba_u8, mode="RGBA").save(DST, optimize=True)
    print(f"Saved {DST} ({w_dst}x{h_dst} RGBA, {os.path.getsize(DST)} bytes)")


if __name__ == "__main__":
    main()
