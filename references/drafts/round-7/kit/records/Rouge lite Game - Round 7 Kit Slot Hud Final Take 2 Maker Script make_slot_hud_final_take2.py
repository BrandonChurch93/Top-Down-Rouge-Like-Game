#!/usr/bin/env python3
"""make_slot_hud_final_take2.py - slot.hud.final Take 2 (LDA-REDRAW-27, root's pick 399 on pick 367).
look_developer_a. Code lays marks only; zero model calls.

Method: make_slot_hud_final.py (look_developer_b, sha256 cc9f9065...3114) run on the 440 px cut with every
DISTANCE doubled and nothing else changed:
  inside   = alpha > 20 (not a distance; unchanged), padded by 1 False px, Euclidean distance transform
  rim band = inside & dist_edge <= 17.0            (was 8.5)
  rim_w    = clip((17.0 - dist_edge) / 3.6, 0, 1) * inside   (was (8.5 - d) / 1.8)
  ramp     = LUM_OFFSET 8.0, LUM_RANGE 190.0, the seven stops: unchanged to the digit
  alpha copied from the input at every pixel; RGB untouched outside the rim band
Then checks 4a-4e on the file read back from disk, the comparison against Take 1, and the view.
"""
import hashlib, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

W = "/home/user/workspace/r6/kit7/SLOT2"
SRC = f"{W}/in/Rouge lite Game - Round 7 Kit Slot Hud RO9 Take 1 Cut At Twice The Landed Size - 440x440.png"
SRC_EVOLVED = f"{W}/in/card.frame.evolved.frame_t5.webp"
T1 = f"{W}/in/slot.hud.final_t1.png"
T1_SLOT = f"{W}/in/slot.hud.slot.png"
OUT_PIECE = f"{W}/out/Rouge lite Game - Round 7 Kit Slot Hud Final Take 2 Gold Rim At Twice The Landed Size - 440x440.png"

LUM_OFFSET = 8.0
LUM_RANGE = 190.0
STOPS_T = np.array([0.00, 0.08, 0.20, 0.42, 0.62, 0.84, 1.00], dtype=np.float64)
STOPS_RGB = np.array([
    [14, 8, 3], [78, 46, 11], [174, 114, 26], [232, 168, 44],
    [249, 193, 66], [253, 219, 128], [255, 243, 194]], dtype=np.float64)
ALPHA_INSIDE_THRESH = 20
SCALE = 2.0
RIM_OUTER_LIMIT = 8.5 * SCALE      # 17.0
RIM_FEATHER_WIDTH = 1.8 * SCALE    # 3.6
MEAS_LO, MEAS_HI = 1.5 * SCALE, 6.2 * SCALE   # 3.0 .. 12.4 for check 4d


def meta(p):
    b = open(p, "rb").read()
    return dict(path=os.path.basename(p), bytes=len(b), sha256=hashlib.sha256(b).hexdigest())


def dist_of(alpha):
    inside = alpha > ALPHA_INSIDE_THRESH
    d = ndimage.distance_transform_edt(np.pad(inside, 1, mode="constant", constant_values=False))[1:-1, 1:-1]
    return inside, d


def lay(slot_arr, limit, feather):
    inside, d = dist_of(slot_arr[:, :, 3])
    sr = slot_arr[:, :, :3].astype(np.float64)
    slum = 0.299 * sr[:, :, 0] + 0.587 * sr[:, :, 1] + 0.114 * sr[:, :, 2]
    t = np.clip((slum - LUM_OFFSET) / LUM_RANGE, 0.0, 1.0)
    gold = np.stack([np.interp(t, STOPS_T, STOPS_RGB[:, c]) for c in range(3)], -1)
    rim_w = np.clip((limit - d) / feather, 0.0, 1.0) * inside.astype(np.float64)
    band = inside & (d <= limit)
    out = slot_arr.copy()
    for c in range(3):
        out[:, :, c] = np.round(sr[:, :, c] * (1.0 - rim_w) + gold[:, :, c] * rim_w).astype(np.uint8)
    out[:, :, 3] = slot_arr[:, :, 3]
    return out, band, rim_w, d, inside, slum


def resize_premult(arr, size):
    """Premultiplied Lanczos: R,G,B multiplied by alpha/255 in float, each of R*a, G*a, B*a and A resized
    by PIL Lanczos in mode 'F', then divided back by the new alpha where it is over 0; rounded and clipped."""
    a = arr[:, :, 3].astype(np.float32)
    chans = [arr[:, :, c].astype(np.float32) * a / 255.0 for c in range(3)] + [a]
    rs = [np.asarray(Image.fromarray(ch, "F").resize(size, Image.Resampling.LANCZOS)) for ch in chans]
    na = np.clip(rs[3], 0, 255)
    rgb = np.stack([np.where(na > 0, rs[c] * 255.0 / np.maximum(na, 1e-6), 0) for c in range(3)], -1)
    return np.dstack([np.clip(np.round(rgb), 0, 255), np.round(na)]).astype(np.uint8)


def stats(x):
    return dict(mean=round(float(x.mean()), 2), p95=round(float(np.percentile(x, 95)), 2), worst=round(float(x.max()), 2))


def main():
    src_img = Image.open(SRC)
    assert src_img.size == (440, 440) and src_img.mode == "RGBA", (src_img.size, src_img.mode)
    src = np.array(src_img)
    out, band, rim_w, d, inside, slum = lay(src, RIM_OUTER_LIMIT, RIM_FEATHER_WIDTH)
    os.makedirs(os.path.dirname(OUT_PIECE), exist_ok=True)
    Image.fromarray(out, "RGBA").save(OUT_PIECE, format="PNG", optimize=True)

    # --- checks on the file read back from disk
    rel_img = Image.open(OUT_PIECE)
    R = {"4a": dict(size=list(rel_img.size), mode=rel_img.mode, format=rel_img.format)}
    rel = np.array(rel_img)
    R["4b_alpha_diff_px"] = int((rel[:, :, 3] != src[:, :, 3]).sum())
    rd = np.any(rel[:, :, :3] != src[:, :, :3], axis=2)
    R["4c"] = dict(rim_band_px=int(band.sum()), rgb_diff_outside_band_px=int((rd & ~band).sum()),
                   rgb_diff_inside_band_px=int((rd & band).sum()),
                   low_alpha_1_to_20_px_in_src=int(((src[:, :, 3] > 0) & (src[:, :, 3] <= 20)).sum()))
    mb = inside & (d >= MEAS_LO) & (d <= MEAS_HI) & (slum > 50.0)
    R["4d_rim_median_rgb"] = [int(round(v)) for v in np.median(rel[mb][:, :3], axis=0)]
    R["4d_rim_measured_px"] = int(mb.sum())
    ev = np.array(Image.open(SRC_EVOLVED).convert("RGBA"))
    rc = np.concatenate([ev[:55, 500:1550].reshape(-1, 4), ev[-55:, 500:1550].reshape(-1, 4)], 0)
    rr, rg, rb, ra = [rc[:, i].astype(int) for i in range(4)]
    gm = (ra >= 220) & (rr > 120) & (rg > 80) & (rg - rb > 30) & (rr - rg < 95)
    R["4d_evolved_rail_median_rgb"] = [int(round(v)) for v in np.median(rc[gm][:, :3], axis=0)]
    R["4d_evolved_rail_px"] = int(gm.sum())
    R["4d_take1_rim_median_rgb_STATED"] = [246, 188, 62]
    # Take 1's own rim median by its own method, as a cross-check of the measuring code
    t1 = np.array(Image.open(T1)); s1 = np.array(Image.open(T1_SLOT))
    o1, band1, w1, d1, in1, sl1 = lay(s1, 8.5, 1.8)
    R["method_check_take1_rebuilt_px_diff"] = int(np.any(o1 != t1, axis=2).sum())
    mb1 = in1 & (d1 >= 1.5) & (d1 <= 6.2) & (sl1 > 50.0)
    R["4d_take1_rim_median_rgb_MEASURED"] = [int(round(v)) for v in np.median(t1[mb1][:, :3], axis=0)]
    # red check for 4e (the eye check is in the record): px with hue near red and saturation over 0.5
    hsv = np.asarray(Image.fromarray(rel[:, :, :3]).convert("HSV")).astype(float)
    hue = hsv[..., 0] * 360 / 255; sat = hsv[..., 1] / 255; val = hsv[..., 2] / 255
    red = ((hue >= 330) | (hue <= 10)) & (sat > 0.5) & (val > 0.35) & (rel[:, :, 3] > 20)
    R["4e_red_px"] = int(red.sum())

    # --- against Take 1: Take 2 halved (premultiplied Lanczos) beside file 4
    half = resize_premult(rel, (220, 220))
    Image.fromarray(half, "RGBA").save(f"{W}/out/take2_halved_premult_lanczos_220.png")
    inside4 = t1[:, :, 3] > 20
    da = np.abs(half[:, :, 3].astype(int) - t1[:, :, 3].astype(int))
    drgb = np.abs(half[:, :, :3].astype(int) - t1[:, :, :3].astype(int)).mean(-1)   # mean of |dR|,|dG|,|dB|
    cmp_ = {}
    for name, m in [("rim_band", band1), ("outside_rim_band_inside", inside4 & ~band1)]:
        cmp_[name] = dict(px=int(m.sum()), alpha=stats(da[m]), rgb=stats(drgb[m & inside4]))
        yy, xx = np.unravel_index(np.argmax(np.where(m & inside4, drgb, -1)), drgb.shape)
        cmp_[name]["rgb_worst_at_xy"] = [int(xx), int(yy)]
        cmp_[name]["rgb_worst_dist_edge_px"] = round(float(d1[yy, xx]), 2)
    cmp_["alpha_whole_picture"] = stats(da)
    R["against_take1_halved"] = cmp_

    # --- at the size it is laid: 250 px
    t2_250 = resize_premult(rel, (250, 250))
    t1_250 = resize_premult(t1, (250, 250))
    Image.fromarray(t2_250, "RGBA").save(f"{W}/out/take2_250_premult_lanczos.png")
    Image.fromarray(t1_250, "RGBA").save(f"{W}/out/take1_250_premult_lanczos.png")
    # rim width: the rim weight map resized the same way (Lanczos, mode F), px >= 0.5 counted along the
    # middle row and column, from each outer side inward
    def widths(w, size):
        ws = np.asarray(Image.fromarray(w.astype(np.float32), "F").resize(size, Image.Resampling.LANCZOS))
        mid = size[0] // 2
        row, col = ws[mid, :] >= 0.5, ws[:, mid] >= 0.5
        def run(v):
            i = int(np.argmax(v)); n = 0
            while i + n < len(v) and v[i + n]:
                n += 1
            return n
        return dict(left=run(row), right=run(row[::-1]), top=run(col), bottom=run(col[::-1]))
    R["rim_width_at_250"] = dict(take2_reduced=widths(rim_w, (250, 250)), take1_enlarged=widths(w1, (250, 250)))

    # --- the view: no words or numbers
    PAD, GAP = 30, 30
    cells = [Image.fromarray(rel, "RGBA"), Image.fromarray(t2_250, "RGBA"), Image.fromarray(t1_250, "RGBA"), Image.fromarray(t1, "RGBA")]
    pw = PAD + sum(c.size[0] + GAP for c in cells) - GAP + PAD
    ph = PAD + 440 + PAD
    view = Image.new("RGBA", (pw, ph * 2), (0, 0, 0, 255))
    for row, ground in enumerate([(24, 20, 18, 255), (236, 222, 192, 255)]):
        panel = Image.new("RGBA", (pw, ph), ground)
        x = PAD
        for c in cells:
            panel.alpha_composite(c, (x, PAD + (440 - c.size[1]) // 2)); x += c.size[0] + GAP
        view.paste(panel, (0, row * ph))
    vname = f"{W}/out/Rouge lite Game - Round 7 Kit Slot Hud Final Take 2 Beside Take 1 - {pw}x{ph * 2}.png"
    view.convert("RGB").save(vname, format="PNG", optimize=True)
    R["view"] = dict(size=[pw, ph * 2], layout="two rows of the same four, left to right: Take 2 at 440, Take 2 at 250, Take 1 (file 4) enlarged to 250, Take 1 at 220; top row on rgb(24,20,18), bottom row on rgb(236,222,192); 30 px pad and gaps; each smaller piece centred on the 440 height; no words or numbers")
    R["outputs"] = dict(piece=meta(OUT_PIECE), view=meta(vname))
    R["inputs"] = {k: meta(p) for k, p in dict(cut=SRC, method=f"{W}/in/make_slot_hud_final.py", take1=T1, take1_slot=T1_SLOT, evolved=SRC_EVOLVED).items()}
    R["numbers"] = dict(alpha_inside_thresh=ALPHA_INSIDE_THRESH, rim_outer_limit=RIM_OUTER_LIMIT, rim_feather_width=RIM_FEATHER_WIDTH,
                        lum_offset=LUM_OFFSET, lum_range=LUM_RANGE, stops_t=STOPS_T.tolist(), stops_rgb=STOPS_RGB.astype(int).tolist(),
                        meas_band=[MEAS_LO, MEAS_HI])
    json.dump(R, open(f"{W}/out/take2_summary.json", "w"), indent=1)
    print(json.dumps(R, indent=1))


if __name__ == "__main__":
    main()
