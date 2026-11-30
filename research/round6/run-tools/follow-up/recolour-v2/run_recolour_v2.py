#!/usr/bin/env python3
"""
Round 6 TK12 AT22-5 m1 (W3) and m2 (S2) javelin head recolour — Version 2:
  - Matches hue, chroma-by-lightness envelope, and lightness (median + spread)
    to EN18-4's crimson crystal head at the same head scale, while preserving
    facet shading and specular highlights.
  - Changes 0 pixels outside the tight head box (verified on reloaded lossless PNG).
  - Breaks C6's line "the lightness of each pixel in the box is as before"
    (explicitly flagged in metrics and handoff notes).
  - Produces one 200% three-way board per moment:
      EN18-4 head | Version 1 (lightness kept) | Version 2 (lightness matched)
"""
import json, os, sys
from collections import deque
import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, 'game/research/round6/tools')
import danger_check as dc

OUT_DIR = 'r6/recolour_tk12_v2/out'
os.makedirs(OUT_DIR, exist_ok=True)

SRC_EN18 = 'game/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN18 - Clean - 1672x941.png'
SRC_M1   = 'game/references/drafts/round-5/clean/Rouge lite Game - Round 5 AT22-5_m1 - Clean - 1672x941.webp'
SRC_M2   = 'game/references/drafts/round-5/clean/Rouge lite Game - Round 5 AT22-5_m2 - Clean - 1671x941.webp'
V1_M1    = 'r6/recolour_tk12_icons/out/Rouge lite Game - Round 6 AT22-5 m1 Head Recolour - 1672x941.png'
V1_M2    = 'r6/recolour_tk12_icons/out/Rouge lite Game - Round 6 AT22-5 m2 Head Recolour - 1671x941.png'

EN18_BOX = (429, 484, 506, 522)
M1_BOX   = (359, 282, 446, 318)
M2_BOX   = (1113, 420, 1207, 454)

def get_font(size, bold=True):
    paths = (
        ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf']
        if bold else
        ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']
    )
    for p in paths:
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

FONT_TITLE = get_font(15, bold=True)
FONT_LABEL = get_font(13, bold=True)
FONT_SUB   = get_font(11, bold=False)

def lab_to_rgb_float(lab):
    fy = (lab[..., 0] + 16.0) / 116.0
    fx = fy + lab[..., 1] / 500.0
    fz = fy - lab[..., 2] / 200.0
    d = 6.0 / 29.0
    f = lambda t: np.where(t > d, t ** 3, 3 * d * d * (t - 4.0 / 29.0))
    X, Y, Z = 0.95047 * f(fx), f(fy), 1.08883 * f(fz)
    r =  3.2404542 * X - 1.5371385 * Y - 0.4985314 * Z
    g = -0.9692660 * X + 1.8760108 * Y + 0.0415560 * Z
    b =  0.0556434 * X - 0.2040259 * Y + 1.0572252 * Z
    return np.stack([r, g, b], -1)

def linear_to_srgb_u8(lin):
    lin = np.clip(lin, 0.0, 1.0)
    s = np.where(lin <= 0.0031308, 12.92 * lin, 1.055 * (lin ** (1.0 / 2.4)) - 0.055)
    return np.clip(np.round(s * 255.0), 0, 255).astype(np.uint8)

def clamp_chroma_to_srgb(L, C, h_rad):
    cos_h, sin_h = np.cos(h_rad), np.sin(h_rad)
    lo = np.zeros_like(C)
    hi = C.copy()
    lin_hi = lab_to_rgb_float(np.stack([L, hi * cos_h, hi * sin_h], -1))
    in_g = np.all((lin_hi >= 0.0) & (lin_hi <= 1.0), axis=-1)
    lo = np.where(in_g, hi, lo)
    for _ in range(16):
        mid = 0.5 * (lo + hi)
        lin_m = lab_to_rgb_float(np.stack([L, mid * cos_h, mid * sin_h], -1))
        ok = np.all((lin_m >= 0.0) & (lin_m <= 1.0), axis=-1)
        lo = np.where(ok, mid, lo)
        hi = np.where(ok, hi, mid)
    return linear_to_srgb_u8(lab_to_rgb_float(np.stack([L, lo * cos_h, lo * sin_h], -1))), lo

def circ_mean_deg(angles_deg):
    rad = np.radians(angles_deg)
    return float(np.degrees(np.arctan2(np.sin(rad).mean(), np.cos(rad).mean())) % 360.0)

def head_interior_mask(rgb_crop, dark_L=28.0):
    H, W, _ = rgb_crop.shape
    lab = dc.to_lab(rgb_crop.astype(float))
    L, a, b = lab[..., 0], lab[..., 1], lab[..., 2]
    barrier = L < dark_L
    ext = np.zeros((H, W), dtype=bool)
    q = deque()
    for x in range(W):
        if not barrier[0, x]: ext[0, x] = True; q.append((0, x))
        if not barrier[H-1, x]: ext[H-1, x] = True; q.append((H-1, x))
    for y in range(H):
        if not barrier[y, W-1]: ext[y, W-1] = True; q.append((y, W-1))
    for y in range(H):
        if not barrier[y, 0] and (y < 6 or y > H - 6):
            if not ext[y, 0]: ext[y, 0] = True; q.append((y, 0))
    while q:
        y, x = q.popleft()
        for dy, dx in ((-1,0),(1,0),(0,-1),(0,1)):
            ny, nx = y+dy, x+dx
            if 0 <= ny < H and 0 <= nx < W and not ext[ny, nx] and not barrier[ny, nx]:
                ext[ny, nx] = True
                q.append((ny, nx))
    xs = np.broadcast_to(np.arange(W)[None, :], (H, W))
    wood = (xs < 4) & (a > 2.0) & (b > 4.0)
    return (~ext) & (~wood), ext, lab

def measure_head(rgb_crop, mask):
    lab = dc.to_lab(rgb_crop.astype(float))
    L = lab[..., 0]
    C = np.hypot(lab[..., 1], lab[..., 2])
    H = np.degrees(np.arctan2(lab[..., 2], lab[..., 1])) % 360.0
    d = np.min([np.sqrt(((lab - c) ** 2).sum(-1)) for c in dc.DLAB], 0)
    sel_c15 = mask & (C > 15.0)
    sel_mid = sel_c15 & (L >= 25.0) & (L <= 70.0)
    q25, q50, q75 = np.percentile(L[mask], [25, 50, 75])
    return {
        'mask_px': int(mask.sum()),
        'L_med': round(float(q50), 2),
        'L_iqr': round(float(q75 - q25), 2),
        'L_sd': round(float(L[mask].std()), 2),
        'L_p25': round(float(q25), 2),
        'L_p75': round(float(q75), 2),
        'c15_n': int(sel_c15.sum()),
        'c15_hue_deg': round(circ_mean_deg(H[sel_c15]), 2),
        'c15_chroma_med': round(float(np.median(C[sel_c15])), 2),
        'c15_chroma_mean': round(float(np.mean(C[sel_c15])), 2),
        'c15_L_med': round(float(np.median(L[sel_c15])), 2),
        'mid_hue_deg': round(circ_mean_deg(H[sel_mid]), 2),
        'mid_chroma_med': round(float(np.median(C[sel_mid])), 2),
        'danger_window_px': int((mask & (d < 20.0)).sum()),
    }

en_im = Image.open(SRC_EN18).convert('RGBA').crop(EN18_BOX)
en_arr = np.asarray(en_im).astype(float)
m_en_nat = en_arr[..., 3] > 127
en_nat_stats = measure_head(en_arr[..., :3].astype(np.uint8), m_en_nat)

qs = np.linspace(0, 100, 21)
bins = [(0,10),(10,20),(20,30),(30,40),(40,50),(50,60),(60,70),(70,80),(80,90),(90,101)]

results = {
    'en18_native': {
        'box': list(EN18_BOX),
        'size': [en_im.width, en_im.height],
        **en_nat_stats,
    }
}

for tag, label_short, src_path, v1_path, box in [
    ('m1', 'AT22-5 m1 (W3)', SRC_M1, V1_M1, M1_BOX),
    ('m2', 'AT22-5 m2 (S2)', SRC_M2, V1_M2, M2_BOX),
]:
    bw, bh = box[2] - box[0], box[3] - box[1]
    # Scale EN18-4 head to the same width as this moment's head (same scale!)
    en_sc_h = max(1, round(en_im.height * bw / en_im.width))
    en_sc_im = en_im.resize((bw, en_sc_h), Image.LANCZOS)
    en_sc_arr = np.asarray(en_sc_im).astype(float)
    m_en_sc = en_sc_arr[..., 3] > 127
    lab_en_sc = dc.to_lab(en_sc_arr[..., :3])
    L_en_sc = lab_en_sc[..., 0]
    C_en_sc = np.hypot(lab_en_sc[..., 1], lab_en_sc[..., 2])
    H_en_sc = np.degrees(np.arctan2(lab_en_sc[..., 2], lab_en_sc[..., 1])) % 360.0
    sel_en_mid = m_en_sc & (C_en_sc > 15.0) & (L_en_sc >= 25.0) & (L_en_sc <= 70.0)
    h_target = circ_mean_deg(H_en_sc[sel_en_mid])
    en_sc_stats = measure_head(en_sc_arr[..., :3].astype(np.uint8), m_en_sc)

    en_q = np.percentile(L_en_sc[m_en_sc], qs)
    bin_L, bin_C = [0.0], [0.0]
    for lo, hi in bins:
        s = m_en_sc & (L_en_sc >= lo) & (L_en_sc < hi)
        if s.sum() > 0:
            bin_L.append(0.5 * (lo + hi))
            bin_C.append(float(np.median(C_en_sc[s])))
    bin_L.append(100.0); bin_C.append(0.0)

    full_before = np.asarray(Image.open(src_path).convert('RGB'))
    full_v1     = np.asarray(Image.open(v1_path).convert('RGB'))
    H_f, W_f, _ = full_before.shape
    crop_b = full_before[box[1]:box[3], box[0]:box[2]].copy()
    crop_v1 = full_v1[box[1]:box[3], box[0]:box[2]].copy()
    mask, ext, lab_b = head_interior_mask(crop_b, dark_L=28.0)
    L_b = lab_b[..., 0]
    C_b = np.hypot(lab_b[..., 1], lab_b[..., 2])
    recol_sel = mask & (lab_b[..., 2] < 0.0) & (C_b > 2.0)

    # Monotone quantile lightness map to EN18-4 at the same scale
    src_q = np.percentile(L_b[mask], qs)
    L_new = np.interp(L_b, src_q, en_q)

    # Chroma-by-lightness envelope from EN18-4 at the same scale, preserving facet variation
    C_env = np.interp(L_new, bin_L, bin_C)
    src_bin_L, src_bin_C = [0.0], [1.0]
    for lo, hi in bins:
        s = mask & (L_b >= lo) & (L_b < hi)
        if s.sum() >= 5:
            src_bin_L.append(0.5 * (lo + hi))
            src_bin_C.append(max(4.0, float(np.median(C_b[s]))))
    src_bin_L.append(100.0); src_bin_C.append(4.0)
    C_src_ref = np.interp(L_b, src_bin_L, src_bin_C)
    rel_sat = np.clip(C_b / C_src_ref, 0.55, 1.30)
    C_target = np.where(recol_sel, C_env * rel_sat * 1.04, 0.0)

    rgb_new, _ = clamp_chroma_to_srgb(L_new, C_target, np.full_like(L_b, np.radians(h_target)))
    crop_v2 = crop_b.copy()
    crop_v2[mask] = rgb_new[mask]

    full_v2 = full_before.copy()
    full_v2[box[1]:box[3], box[0]:box[2]] = crop_v2

    out_full_name = f'Rouge lite Game - Round 6 AT22-5 {tag} Head Recolour v2 - {W_f}x{H_f}.png'
    out_full_path = os.path.join(OUT_DIR, out_full_name)
    Image.fromarray(full_v2, 'RGB').save(out_full_path, format='PNG', compress_level=6)

    # Reload lossless PNG from disk and verify 0 pixels changed outside head box
    reloaded = np.asarray(Image.open(out_full_path).convert('RGB'))
    outside = np.ones((H_f, W_f), dtype=bool)
    outside[box[1]:box[3], box[0]:box[2]] = False
    diff_px = np.any(reloaded != full_before, axis=2)
    changed_outside = int((diff_px & outside).sum())
    changed_inside  = int((diff_px & (~outside)).sum())
    max_abs_outside = int(np.abs(reloaded.astype(int) - full_before.astype(int))[outside].max())
    assert changed_outside == 0 and max_abs_outside == 0, f"Outside changed on {tag}!"

    crop_rel = reloaded[box[1]:box[3], box[0]:box[2]]
    lab_v2 = dc.to_lab(crop_rel.astype(float))
    dL_mask = np.abs(lab_v2[..., 0][mask] - L_b[mask])
    dL_recol = np.abs(lab_v2[..., 0][recol_sel] - L_b[recol_sel])

    v1_stats = measure_head(crop_v1, mask)
    v2_stats = measure_head(crop_rel, mask)

    # Danger-window count when v2 head is scaled to EN18-4 native width (77 px)
    en_w = EN18_BOX[2] - EN18_BOX[0]
    s_fac = en_w / bw
    sc_v2 = Image.fromarray(crop_rel).resize((en_w, max(1, round(bh * s_fac))), Image.LANCZOS)
    d_sc_v2 = np.min([np.sqrt(((dc.to_lab(np.asarray(sc_v2).astype(float)) - c) ** 2).sum(-1)) for c in dc.DLAB], 0)
    win_at_en18_w = int((d_sc_v2 < 20.0).sum())

    # Full-frame danger-window count outside head box (verifies unchanged rest of frame)
    lab_full_v2 = dc.to_lab(reloaded.astype(float))
    d_full_v2 = np.min([np.sqrt(((lab_full_v2 - c) ** 2).sum(-1)) for c in dc.DLAB], 0)
    win_rest_of_frame = int((outside & (d_full_v2 < 20.0)).sum())

    # Build 200% three-way comparison board: EN18-4 head | Version 1 (lightness kept) | Version 2 (lightness matched)
    # All three panels at the exact same scale (200% of this moment's head width)!
    pad_x, pad_y = 28, 24
    vx0 = max(0, box[0] - pad_x); vy0 = max(0, box[1] - pad_y)
    vx1 = min(W_f, box[2] + pad_x); vy1 = min(H_f, box[3] + pad_y)
    pw_1x, ph_1x = vx1 - vx0, vy1 - vy0
    pw, ph = pw_1x * 2, ph_1x * 2

    snow_bg = tuple(int(v) for v in np.median(crop_b[ext], axis=0))
    # EN18-4 scaled to this moment's head width (1x), then 200% nearest (same scale as v1 & v2!)
    p_en_1x = Image.new('RGBA', (pw_1x, ph_1x), snow_bg + (255,))
    p_en_1x.alpha_composite(
        en_sc_im,
        ((pw_1x - en_sc_im.width) // 2, (ph_1x - en_sc_im.height) // 2),
    )
    p_en = p_en_1x.convert('RGB').resize((pw, ph), Image.NEAREST)
    p_v1 = Image.fromarray(full_v1[vy0:vy1, vx0:vx1]).resize((pw, ph), Image.NEAREST)
    p_v2 = Image.fromarray(reloaded[vy0:vy1, vx0:vx1]).resize((pw, ph), Image.NEAREST)

    gap = 18
    margin = 18
    top_h = 80
    bot_h = 56
    board_w = margin * 2 + pw * 3 + gap * 2
    board_h = top_h + ph + bot_h
    board = Image.new('RGB', (board_w, board_h), (28, 30, 36))
    draw = ImageDraw.Draw(board)

    draw.text((margin, 12), f"{label_short} Javelin Head — 200% Same-Scale Comparison (EN18-4 vs v1 vs v2)", fill=(242, 244, 248), font=FONT_TITLE)
    draw.text((margin, 34), f"All three heads at {bw*2} px display width (200% of {tag} {bw}x{bh} px box). Neither version is final until Planner rules.", fill=(185, 192, 204), font=FONT_SUB)

    panels = [
        ("EN18-4 head (reference)", p_en,
         f"L* med {en_sc_stats['L_med']:.1f}  IQR {en_sc_stats['L_iqr']:.1f}  h {en_sc_stats['c15_hue_deg']:.1f} deg",
         f"C* med {en_sc_stats['c15_chroma_med']:.1f}  win {en_sc_stats['danger_window_px']} px (nat {en_nat_stats['danger_window_px']})"),
        ("Version 1 (lightness kept)", p_v1,
         f"L* med {v1_stats['L_med']:.1f}  IQR {v1_stats['L_iqr']:.1f}  h {v1_stats['c15_hue_deg']:.1f} deg",
         f"C* med {v1_stats['c15_chroma_med']:.1f}  win {v1_stats['danger_window_px']} px  |dL*|<=0.23"),
        ("Version 2 (lightness matched)", p_v2,
         f"L* med {v2_stats['L_med']:.1f}  IQR {v2_stats['L_iqr']:.1f}  h {v2_stats['c15_hue_deg']:.1f} deg",
         f"C* med {v2_stats['c15_chroma_med']:.1f}  win {v2_stats['danger_window_px']} px  breaks C6 L*"),
    ]

    for idx, (lbl, pim, line1, line2) in enumerate(panels):
        px = margin + idx * (pw + gap)
        draw.text((px, top_h - 20), lbl, fill=(235, 238, 245), font=FONT_LABEL)
        board.paste(pim, (px, top_h))
        draw.rectangle([px - 1, top_h - 1, px + pw, top_h + ph], outline=(90, 96, 110), width=1)
        draw.text((px, top_h + ph + 8), line1, fill=(220, 224, 232), font=FONT_SUB)
        draw.text((px, top_h + ph + 26), line2, fill=(185, 192, 204), font=FONT_SUB)

    board_name = f'Rouge lite Game - Round 6 AT22-5 {tag} Head Recolour v1 vs v2 200pct Board - {board_w}x{board_h}.png'
    board_path = os.path.join(OUT_DIR, board_name)
    board.save(board_path, format='PNG', compress_level=6)

    results[tag] = {
        'label': label_short,
        'source_size': [W_f, H_f],
        'box': list(box),
        'box_size': [bw, bh],
        'en18_at_same_scale': en_sc_stats,
        'v1': v1_stats,
        'v2': {
            **v2_stats,
            'changed_inside_px': changed_inside,
            'changed_outside_px': changed_outside,
            'max_abs_outside': max_abs_outside,
            'outside_total_px': int(outside.sum()),
            'dL_mask_median': round(float(np.median(dL_mask)), 2),
            'dL_mask_max': round(float(np.max(dL_mask)), 2),
            'dL_recol_median': round(float(np.median(dL_recol)), 2),
            'dL_recol_max': round(float(np.max(dL_recol)), 2),
            'danger_window_scaled_to_en18_width': win_at_en18_w,
            'danger_window_rest_of_frame': win_rest_of_frame,
            'breaks_c6_lightness_line': True,
        },
        'full_png': out_full_name,
        'board_png': board_name,
    }

with open('r6/recolour_tk12_v2/measurements_v2.json', 'w') as f:
    json.dump(results, f, indent=2)

print(json.dumps(results, indent=2))
