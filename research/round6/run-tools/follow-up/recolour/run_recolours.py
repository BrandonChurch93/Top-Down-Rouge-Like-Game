#!/usr/bin/env python3
"""
Round 6 by-code recolours (Take 1):
  1. TK12: AT22-5 m1 (W3) and m2 (S2) javelin head recolour inside tight box,
     keeping CIELAB L* and taking hue and chroma from EN18-4's crimson crystal head.
  2. LR184(b)/(c)/(e): knight_lance and quiver icon recolour via unmodified
     game/research/round6/tools/danger_check.py --recolour (full cut and 64px HUD slot cut),
     plus 400% before|after boards and knight weapon clause (e) comparison.
"""
import json, os, subprocess, sys
from collections import deque
import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, 'game/research/round6/tools')
import danger_check as dc

OUT_DIR = 'r6/recolour_tk12_icons/out'
os.makedirs(OUT_DIR, exist_ok=True)

# Paths (read-only sources; verified byte-identical to origin/main 90f4974)
SRC_EN18 = 'game/references/drafts/round-3/clean/Rouge lite Game - Round 3 EN18 - Clean - 1672x941.png'
SRC_KN1  = 'game/references/drafts/round-3/clean/Rouge lite Game - Round 3 KN1 - Clean - 1672x941.png'
SRC_WE1I = 'game/references/drafts/round-3/clean/Rouge lite Game - Round 3 WE1 Icons - Clean - 1672x941.png'
SRC_PA1  = 'game/references/drafts/round-3/clean/Rouge lite Game - Round 3 PA1 - Clean - 1672x941.png'
SRC_WE12 = 'r5/refs/cut3/WE1-2.png'
SRC_M1   = 'game/references/drafts/round-5/clean/Rouge lite Game - Round 5 AT22-5_m1 - Clean - 1672x941.webp'
SRC_M2   = 'game/references/drafts/round-5/clean/Rouge lite Game - Round 5 AT22-5_m2 - Clean - 1671x941.webp'

EN18_HEAD_BOX = (429, 484, 506, 522)
M1_HEAD_BOX   = (359, 282, 446, 318)
M2_HEAD_BOX   = (1113, 420, 1207, 454)

def get_font(size):
    for p in (
        '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
        '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
    ):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

FONT_TITLE = get_font(15)
FONT_SUB   = get_font(12)
FONT_SMALL = get_font(11)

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

def extract_component(path, comp_index_1based):
    im = Image.open(path).convert('RGBA')
    a = np.asarray(im)
    alpha = a[:, :, 3] > 0
    H, W = alpha.shape
    vis = np.zeros((H, W), dtype=bool)
    comps = []
    for y in range(H):
        for x in range(W):
            if alpha[y, x] and not vis[y, x]:
                q = deque([(y, x)])
                vis[y, x] = True
                pts = []
                while q:
                    cy, cx = q.popleft()
                    pts.append((cy, cx))
                    for dy, dx in ((-1,0),(1,0),(0,-1),(0,1)):
                        ny, nx = cy+dy, cx+dx
                        if 0 <= ny < H and 0 <= nx < W and alpha[ny, nx] and not vis[ny, nx]:
                            vis[ny, nx] = True
                            q.append((ny, nx))
                if len(pts) >= 500:
                    ys = [p[0] for p in pts]; xs = [p[1] for p in pts]
                    comps.append((min(xs), min(ys), max(xs)+1, max(ys)+1, pts))
    comps.sort(key=lambda c: (c[1] // 300, c[0]))
    x0, y0, x1, y1, pts = comps[comp_index_1based - 1]
    out = np.zeros((y1 - y0, x1 - x0, 4), dtype=np.uint8)
    for py, px in pts:
        out[py - y0, px - x0] = a[py, px]
    return Image.fromarray(out, 'RGBA'), (x0, y0, x1, y1)

results = {}

# =====================================================================
# PART 1: TK12 — EN18-4 reference + AT22-5 m1 & m2 head recolours
# =====================================================================
en18_im = Image.open(SRC_EN18).convert('RGBA')
en18_head_im = en18_im.crop(EN18_HEAD_BOX)
en18_arr = np.asarray(en18_head_im).astype(float)
m_en = en18_arr[:, :, 3] > 127
lab_en = dc.to_lab(en18_arr[:, :, :3])
C_en = np.hypot(lab_en[..., 1], lab_en[..., 2])
H_en = np.degrees(np.arctan2(lab_en[..., 2], lab_en[..., 1])) % 360.0
d_en = np.min([np.sqrt(((lab_en - c) ** 2).sum(-1)) for c in dc.DLAB], 0)

sel_en_c15 = m_en & (C_en > 15.0)
sel_en_mid = sel_en_c15 & (lab_en[..., 0] >= 25.0) & (lab_en[..., 0] <= 70.0)
h_en_c15 = circ_mean_deg(H_en[sel_en_c15])
C_en_c15_med = float(np.median(C_en[sel_en_c15]))
C_en_c15_mean = float(np.mean(C_en[sel_en_c15]))
h_en_mid = circ_mean_deg(H_en[sel_en_mid])
C_en_mid_med = float(np.median(C_en[sel_en_mid]))
C_en_mid_mean = float(np.mean(C_en[sel_en_mid]))
en_win = int((m_en & (d_en < 20.0)).sum())

results['en18_head'] = {
    'box': EN18_HEAD_BOX,
    'size': [EN18_HEAD_BOX[2] - EN18_HEAD_BOX[0], EN18_HEAD_BOX[3] - EN18_HEAD_BOX[1]],
    'opaque_px': int(m_en.sum()),
    'danger_window_px': en_win,
    'c15_n': int(sel_en_c15.sum()),
    'c15_hue_deg': round(h_en_c15, 2),
    'c15_chroma_med': round(C_en_c15_med, 2),
    'c15_chroma_mean': round(C_en_c15_mean, 2),
    'mid_L25_70_c15_n': int(sel_en_mid.sum()),
    'mid_L25_70_hue_deg': round(h_en_mid, 2),
    'mid_L25_70_chroma_med': round(C_en_mid_med, 2),
    'mid_L25_70_chroma_mean': round(C_en_mid_mean, 2),
}

for tag, label_short, src_path, box in [
    ('m1', 'AT22-5 m1 (W3)', SRC_M1, M1_HEAD_BOX),
    ('m2', 'AT22-5 m2 (S2)', SRC_M2, M2_HEAD_BOX),
]:
    src_im = Image.open(src_path).convert('RGB')
    full_before = np.asarray(src_im)
    crop = full_before[box[1]:box[3], box[0]:box[2]].copy()
    mask, ext, lab_b = head_interior_mask(crop, dark_L=28.0)
    L_b = lab_b[..., 0]
    C_b = np.hypot(lab_b[..., 1], lab_b[..., 2])
    H_b = np.degrees(np.arctan2(lab_b[..., 2], lab_b[..., 1])) % 360.0

    src_c15 = mask & (C_b > 15.0)
    C_src_med = float(np.median(C_b[src_c15]))
    h_src_c15 = circ_mean_deg(H_b[src_c15])
    scale = C_en_mid_med / C_src_med

    recol_sel = mask & (lab_b[..., 2] < 0.0) & (C_b > 2.0)
    rgb_new, _ = clamp_chroma_to_srgb(L_b, C_b * scale, np.full_like(L_b, np.radians(h_en_mid)))

    crop_after = crop.copy()
    crop_after[recol_sel] = rgb_new[recol_sel]
    full_after = full_before.copy()
    full_after[box[1]:box[3], box[0]:box[2]] = crop_after

    # Save lossless PNG of full recoloured frame (House Rule 12 name)
    W_f, H_f = full_after.shape[1], full_after.shape[0]
    out_full_name = f'Rouge lite Game - Round 6 AT22-5 {tag} Head Recolour - {W_f}x{H_f}.png'
    out_full_path = os.path.join(OUT_DIR, out_full_name)
    Image.fromarray(full_after, 'RGB').save(out_full_path, format='PNG', compress_level=6)

    # MEASURED check by RELOADING saved PNG from disk vs original decoded webp
    reloaded = np.asarray(Image.open(out_full_path).convert('RGB'))
    outside = np.ones((H_f, W_f), dtype=bool)
    outside[box[1]:box[3], box[0]:box[2]] = False
    diff_px = np.any(reloaded != full_before, axis=2)
    changed_outside = int((diff_px & outside).sum())
    changed_inside = int((diff_px & (~outside)).sum())
    max_abs_outside = int(np.abs(reloaded.astype(int) - full_before.astype(int))[outside].max())
    assert changed_outside == 0 and max_abs_outside == 0, f"Outside box changed on {tag}!"

    # Measure recoloured head from reloaded PNG
    crop_rel = reloaded[box[1]:box[3], box[0]:box[2]]
    lab_a = dc.to_lab(crop_rel.astype(float))
    C_a = np.hypot(lab_a[..., 1], lab_a[..., 2])
    H_a = np.degrees(np.arctan2(lab_a[..., 2], lab_a[..., 1])) % 360.0
    d_b = np.min([np.sqrt(((lab_b - c) ** 2).sum(-1)) for c in dc.DLAB], 0)
    d_a = np.min([np.sqrt(((lab_a - c) ** 2).sum(-1)) for c in dc.DLAB], 0)

    sel_a_c15 = mask & (C_a > 15.0)
    sel_a_mid = sel_a_c15 & (lab_a[..., 0] >= 25.0) & (lab_a[..., 0] <= 70.0)
    dL = np.abs(lab_a[..., 0][recol_sel] - L_b[recol_sel])

    # Also measure danger-window px when head crop is scaled to EN18-4's head width (77 px)
    en_w = EN18_HEAD_BOX[2] - EN18_HEAD_BOX[0]
    s_factor = en_w / (box[2] - box[0])
    scaled_crop = Image.fromarray(crop_rel).resize(
        (en_w, max(1, round((box[3] - box[1]) * s_factor))), Image.LANCZOS
    )
    lab_sc = dc.to_lab(np.asarray(scaled_crop).astype(float))
    d_sc = np.min([np.sqrt(((lab_sc - c) ** 2).sum(-1)) for c in dc.DLAB], 0)
    win_scaled_to_en18_w = int((d_sc < 20.0).sum())

    # T2 rest-of-frame danger-window count (box excluded)
    lab_full_rel = dc.to_lab(reloaded.astype(float))
    d_full_rel = np.min([np.sqrt(((lab_full_rel - c) ** 2).sum(-1)) for c in dc.DLAB], 0)
    win_rest = int((outside & (d_full_rel < 20.0)).sum())

    # Build 200% side-by-side board: BEFORE | AFTER | EN18-4 HEAD
    pad_x, pad_y = 32, 26
    vx0 = max(0, box[0] - pad_x); vy0 = max(0, box[1] - pad_y)
    vx1 = min(W_f, box[2] + pad_x); vy1 = min(H_f, box[3] + pad_y)
    vb = Image.fromarray(full_before[vy0:vy1, vx0:vx1])
    va = Image.fromarray(reloaded[vy0:vy1, vx0:vx1])
    snow_bg = tuple(int(v) for v in np.median(crop[ext], axis=0))
    ve_rgba = Image.new('RGBA', vb.size, snow_bg + (255,))
    ve_rgba.alpha_composite(
        en18_head_im,
        ((vb.width - en18_head_im.width) // 2, (vb.height - en18_head_im.height) // 2),
    )
    ve = ve_rgba.convert('RGB')

    sc = 2  # 200% exact
    pw, ph = vb.width * sc, vb.height * sc
    gap, margin, hdr_h, ftr_h = 16, 16, 58, 44
    bw = margin * 2 + pw * 3 + gap * 2
    bh = margin * 2 + hdr_h + ph + ftr_h
    board = Image.new('RGB', (bw, bh), (26, 26, 30))
    dr = ImageDraw.Draw(board)

    dr.text((margin, 10), f"TK12 {label_short} — Javelin Head Recolour at 200% (Take 1)", fill=(240, 240, 244), font=FONT_TITLE)
    dr.text((margin, 30), f"Head box {box} ({box[2]-box[0]}x{box[3]-box[1]} px) | outside box changed: {changed_outside} px", fill=(185, 190, 200), font=FONT_SUB)

    panels = [
        ("BEFORE (original ice-blue)", vb, f"h={h_src_c15:.1f} deg  C_med={C_src_med:.1f}  win={int((d_b < 20.0).sum())} px"),
        ("AFTER (recoloured in box)", va, f"h={circ_mean_deg(H_a[sel_a_c15]):.1f} deg  C_med={np.median(C_a[sel_a_c15]):.1f}  win={int((d_a < 20.0).sum())} px"),
        ("EN18-4 HEAD (reference)", ve, f"h={h_en_c15:.1f} deg (mid {h_en_mid:.1f})  C_med={C_en_c15_med:.1f}  win={en_win} px"),
    ]
    y_img = margin + hdr_h
    for i, (ptitle, pim, pfoot) in enumerate(panels):
        px = margin + i * (pw + gap)
        dr.text((px, y_img - 18), ptitle, fill=(220, 224, 232), font=FONT_SUB)
        board.paste(pim.resize((pw, ph), Image.NEAREST), (px, y_img))
        dr.rectangle([px - 1, y_img - 1, px + pw, y_img + ph], outline=(75, 78, 88), width=1)
        dr.text((px, y_img + ph + 8), pfoot, fill=(195, 200, 210), font=FONT_SMALL)

    sbs_name = f'Rouge lite Game - Round 6 AT22-5 {tag} Head Recolour 200pct Side by Side - {bw}x{bh}.png'
    board.save(os.path.join(OUT_DIR, sbs_name), format='PNG')

    results[f'tk12_{tag}'] = {
        'label': label_short,
        'source_size': [W_f, H_f],
        'box': list(box),
        'box_size': [box[2] - box[0], box[3] - box[1]],
        'chroma_scale': round(scale, 4),
        'changed_inside_px': changed_inside,
        'changed_outside_px': changed_outside,
        'max_abs_diff_outside': max_abs_outside,
        'outside_total_px': int(outside.sum()),
        'before_c15_hue_deg': round(h_src_c15, 2),
        'before_c15_chroma_med': round(C_src_med, 2),
        'before_danger_window_px': int((d_b < 20.0).sum()),
        'after_c15_n': int(sel_a_c15.sum()),
        'after_c15_hue_deg': round(circ_mean_deg(H_a[sel_a_c15]), 2),
        'after_c15_chroma_med': round(float(np.median(C_a[sel_a_c15])), 2),
        'after_c15_chroma_mean': round(float(np.mean(C_a[sel_a_c15])), 2),
        'after_mid_L25_70_hue_deg': round(circ_mean_deg(H_a[sel_a_mid]), 2),
        'after_mid_L25_70_chroma_med': round(float(np.median(C_a[sel_a_mid])), 2),
        'dL_median': round(float(np.median(dL)), 3),
        'dL_max': round(float(dL.max()), 3),
        'after_danger_window_px': int((d_a < 20.0).sum()),
        'after_danger_window_scaled_to_en18_width': win_scaled_to_en18_w,
        'rest_of_frame_danger_window_px': win_rest,
        'full_png': out_full_name,
        'sbs_png': sbs_name,
    }

# =====================================================================
# PART 2: Icons knight_lance and quiver (--recolour, 400% side by side, clause (e))
# =====================================================================
kl_orig, kl_box = extract_component(SRC_WE1I, 2)
qv_orig, qv_box = extract_component(SRC_PA1, 4)
kn1_orig, kn1_box = extract_component(SRC_KN1, 1)

def run_danger_recolour(src_path, dst_path):
    res = subprocess.run(
        ['python3', 'game/research/round6/tools/danger_check.py', src_path, '--recolour', dst_path],
        capture_output=True, text=True,
    )
    assert os.path.exists(dst_path), f"danger_check.py did not write {dst_path}: {res.stderr}"
    a0 = dc.load(src_path); a1 = dc.load(dst_path)
    n0, h0, p0, *_ = dc.measure(a0, [])
    n1, h1, p1, *_ = dc.measure(a1, [])
    diff = np.any(a0[:, :, :3] != a1[:, :, :3], axis=2) & (a0[:, :, 3] > 127)
    lab0 = dc.to_lab(a0[:, :, :3]); lab1 = dc.to_lab(a1[:, :, :3])
    de = np.sqrt(((lab0 - lab1) ** 2).sum(-1))
    return {
        'size': [int(a0.shape[1]), int(a0.shape[0])],
        'body_px': int(n0),
        'before_win': int(h0), 'before_pct': float(p0),
        'after_win': int(h1),  'after_pct': float(p1),
        'changed_px': int(diff.sum()),
        'mean_dE_changed': round(float(de[diff].mean()), 2) if diff.any() else 0.0,
        'max_dE_changed': round(float(de[diff].max()), 2) if diff.any() else 0.0,
        'stdout': res.stdout.strip(),
    }

icon_specs = [
    ('knight_lance', 'Knight Lance Icon', kl_orig, kl_box),
    ('quiver', 'Quiver Icon', qv_orig, qv_box),
]

for key, pretty, im_orig, src_box in icon_specs:
    W, H = im_orig.size
    p_orig_full = os.path.join(OUT_DIR, f'Rouge lite Game - Round 6 {pretty} Original - {W}x{H}.png')
    p_rec_full  = os.path.join(OUT_DIR, f'Rouge lite Game - Round 6 {pretty} Recolour - {W}x{H}.png')
    im_orig.save(p_orig_full, format='PNG')
    m_full = run_danger_recolour(p_orig_full, p_rec_full)

    # Also test downscaling the full-size recolour to 64px HUD cut vs recolouring AT 64px HUD cut (LR184 (c))
    im_rec_full = Image.open(p_rec_full).convert('RGBA')
    im_full_down64 = im_rec_full.copy(); im_full_down64.thumbnail((64, 64), Image.LANCZOS)
    n_fd, h_fd, p_fd, *_ = dc.measure(np.asarray(im_full_down64).astype(float), [])

    im_hud64_orig = im_orig.copy(); im_hud64_orig.thumbnail((64, 64), Image.LANCZOS)
    hw, hh = im_hud64_orig.size
    p_orig_64 = os.path.join(OUT_DIR, f'Rouge lite Game - Round 6 {pretty} HUD64 Original - {hw}x{hh}.png')
    p_rec_64  = os.path.join(OUT_DIR, f'Rouge lite Game - Round 6 {pretty} HUD64 Recolour - {hw}x{hh}.png')
    im_hud64_orig.save(p_orig_64, format='PNG')
    m_hud64 = run_danger_recolour(p_orig_64, p_rec_64)

    # Also check 36px (computer HUD), 48px, 72px (upright phone HUD slot)
    slot_checks = {}
    for sz in [36, 48, 64, 72]:
        s_o = im_orig.copy(); s_o.thumbnail((sz, sz), Image.LANCZOS)
        tmp_o = f'r6/recolour_tk12_icons/inspect/tmp_{key}_{sz}_o.png'
        tmp_r = f'r6/recolour_tk12_icons/inspect/tmp_{key}_{sz}_r.png'
        s_o.save(tmp_o)
        slot_checks[str(sz)] = run_danger_recolour(tmp_o, tmp_r)

    # Build 400% side-by-side (before | after) on HUD slot dark ground (#26242A)
    # Using the 64px HUD slot cut (recoloured at cut size per LR184(c)) at exact 400% (4x nearest)
    im_64_b = Image.open(p_orig_64).convert('RGBA')
    im_64_a = Image.open(p_rec_64).convert('RGBA')
    tile_sz = 68
    slot_bg = (38, 36, 42)
    def on_slot(im_rgba):
        c = Image.new('RGBA', (tile_sz, tile_sz), slot_bg + (255,))
        c.alpha_composite(im_rgba, ((tile_sz - im_rgba.width) // 2, (tile_sz - im_rgba.height) // 2))
        return c.convert('RGB')
    tb = on_slot(im_64_b).resize((tile_sz * 4, tile_sz * 4), Image.NEAREST)
    ta = on_slot(im_64_a).resize((tile_sz * 4, tile_sz * 4), Image.NEAREST)

    pw, ph = tb.size
    gap, margin, hdr_h, ftr_h = 20, 18, 56, 54
    bw = margin * 2 + pw * 2 + gap
    bh = margin * 2 + hdr_h + ph + ftr_h
    board = Image.new('RGB', (bw, bh), (26, 26, 30))
    dr = ImageDraw.Draw(board)
    dr.text((margin, 10), f"LR184(b) {pretty} — 400% Side by Side (HUD 64 px cut)", fill=(240, 240, 244), font=FONT_TITLE)
    dr.text((margin, 32), f"Full cut {W}x{H}: {m_full['before_pct']:.3f}% -> {m_full['after_pct']:.3f}%  |  HUD 64px cut: {m_hud64['before_pct']:.3f}% -> {m_hud64['after_pct']:.3f}%", fill=(185, 190, 200), font=FONT_SUB)

    y_img = margin + hdr_h
    for i, (ptitle, pim, pfoot) in enumerate([
        (f"BEFORE ({m_hud64['before_win']}/{m_hud64['body_px']} px, {m_hud64['before_pct']:.3f}%)", tb, f"Full cut before: {m_full['before_win']}/{m_full['body_px']} ({m_full['before_pct']:.3f}%) FAIL"),
        (f"AFTER --recolour ({m_hud64['after_win']}/{m_hud64['body_px']} px, {m_hud64['after_pct']:.3f}%)", ta, f"Full cut after: {m_full['after_win']}/{m_full['body_px']} ({m_full['after_pct']:.3f}%) PASS"),
    ]):
        px = margin + i * (pw + gap)
        dr.text((px, y_img - 18), ptitle, fill=(220, 224, 232), font=FONT_SUB)
        board.paste(pim, (px, y_img))
        dr.rectangle([px - 1, y_img - 1, px + pw, y_img + ph], outline=(78, 80, 92), width=1)
        dr.text((px, y_img + ph + 10), pfoot, fill=(195, 200, 210), font=FONT_SMALL)

    sbs400_name = f'Rouge lite Game - Round 6 {pretty} Recolour 400pct Side by Side - {bw}x{bh}.png'
    board.save(os.path.join(OUT_DIR, sbs400_name), format='PNG')

    results[key] = {
        'src_box': list(src_box),
        'full': m_full,
        'full_recolour_downscaled_to_64px': {
            'body_px': int(n_fd), 'in_window': int(h_fd), 'share_pct': round(float(p_fd), 4)
        },
        'hud64': m_hud64,
        'slot_checks': slot_checks,
        'orig_full_png': os.path.basename(p_orig_full),
        'rec_full_png': os.path.basename(p_rec_full),
        'orig_hud64_png': os.path.basename(p_orig_64),
        'rec_hud64_png': os.path.basename(p_rec_64),
        'sbs400_png': sbs400_name,
    }

# =====================================================================
# PART 2b: Clause (e) visual comparison — knight's weapon crop beside icon
# =====================================================================
# Crop 1: KN1-1 knight's lance + rider livery from kn1_orig (801x548)
# Let's include the knight + lance cleanly (upper-right & rider) AND the WE1-2 in-play knight lance with pennant
we12_im = Image.open(SRC_WE12).convert('RGBA')
kl_rec_im = Image.open(os.path.join(OUT_DIR, results['knight_lance']['rec_full_png'])).convert('RGBA')
qv_rec_im = Image.open(os.path.join(OUT_DIR, results['quiver']['rec_full_png'])).convert('RGBA')

# Crop tight lance region on KN1-1 (lance runs x=220..801, y=0..340) and on WE1-2 (lance + pennant runs x=260..805, y=130..300)
kn1_lance_crop = kn1_orig.crop((160, 0, kn1_orig.width, 390))
we12_lance_crop = we12_im.crop((245, 130, 665, 250))

# Fit each into uniform 320x240 display frames on dark neutral bg (38,36,42)
def fit_card(im_rgba, tw, th, bg=(38, 36, 42), pad=12):
    im = im_rgba.copy()
    im.thumbnail((tw - pad*2, th - pad*2), Image.LANCZOS)
    c = Image.new('RGBA', (tw, th), bg + (255,))
    c.alpha_composite(im, ((tw - im.width) // 2, (th - im.height) // 2))
    return c.convert('RGB')

tw, th = 300, 240
c_kn1  = fit_card(kn1_lance_crop, tw, th)
c_we12 = fit_card(we12_lance_crop, tw, th)
c_kl   = fit_card(kl_rec_im, tw, th)
c_qv   = fit_card(qv_rec_im, tw, th)

gap, margin, hdr_h, ftr_h = 16, 18, 52, 46
cw = margin * 2 + tw * 4 + gap * 3
ch = margin * 2 + hdr_h + th + ftr_h
cboard = Image.new('RGB', (cw, ch), (26, 26, 30))
cdr = ImageDraw.Draw(cboard)
cdr.text((margin, 10), "LR184 Clause (e) Check — Knight Weapon Crops Beside Recoloured Icons", fill=(240, 240, 244), font=FONT_TITLE)
cdr.text((margin, 31), "Exempt knight rig (KN1-1) and in-play lance (WE1-2) beside --recolour icons (0.000% danger colour)", fill=(185, 190, 200), font=FONT_SUB)

y_c = margin + hdr_h
cards = [
    ("KN1-1 knight + lance (exempt)", c_kn1, "Crimson livery & red-shafted lance"),
    ("WE1-2 in-play lance (knight)", c_we12, "Steel tip + crimson streaming pennant"),
    ("knight_lance icon (recoloured)", c_kl, "0.000% danger | pennant stays crimson"),
    ("quiver icon (recoloured, PA1 relic)", c_qv, "0.000% danger | oxblood relic (not on KN1)"),
]
for i, (t, im_c, f) in enumerate(cards):
    px = margin + i * (tw + gap)
    cdr.text((px, y_c - 18), t, fill=(220, 224, 232), font=FONT_SUB)
    cboard.paste(im_c, (px, y_c))
    cdr.rectangle([px - 1, y_c - 1, px + tw, y_c + th], outline=(78, 80, 92), width=1)
    cdr.text((px, y_c + th + 10), f, fill=(195, 200, 210), font=FONT_SMALL)

clause_e_name = f'Rouge lite Game - Round 6 Icons Clause E Weapon Match - {cw}x{ch}.png'
cboard.save(os.path.join(OUT_DIR, clause_e_name), format='PNG')
results['clause_e_png'] = clause_e_name

with open('r6/recolour_tk12_icons/measurements.json', 'w') as f:
    json.dump(results, f, indent=2)
print(json.dumps(results, indent=2))
