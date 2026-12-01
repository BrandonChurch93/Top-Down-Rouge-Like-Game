#!/usr/bin/env python3
"""
Step 1 (blind, before opening any maker mask/script/manifest/HBB check):
Build independent body mattes for painter_ef's 13 stills using:
1. Witness registration on static border + empirical floor Lab model fitted to clean floor strips.
2. Witness-floor pattern preservation (9x9 NCC & translucent-tint check) to separate unchanged floor
   and translucent painted floor from opaque body pixels.
3. OpenCV GrabCut (GMM + min-cut graph cut) + component cleanup (keep body + nearby detached coins,
   exclude translucent ground mark and AT1-1_m4 white swing arc).
"""
import os, hashlib
import numpy as np
import cv2
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

STILLS = [
    ("AT1-1_m1_t1", "r5/clean/AT1-1_m1_t1.webp", ["r5/clean/AT1-1_m9_t1.webp"]),
    ("AT1-1_m2_t1", "r5/clean/AT1-1_m2_t1.webp", ["r5/clean/AT1-1_m9_t1.webp"]),
    ("AT1-1_m3_t1", "r5/clean/AT1-1_m3_t1.webp", ["r5/clean/AT1-1_m9_t1.webp"]),
    ("AT1-1_m4_t1", "r5/clean/AT1-1_m4_t1.webp", ["r5/clean/AT1-1_m9_t1.webp"]),
    ("AT1-1_m5_t1", "r5/clean/AT1-1_m5_t1.webp", ["r5/clean/AT1-1_m9_t1.webp"]),
    ("AT1-1_m6_t1", "r5/clean/AT1-1_m6_t1.webp", ["r5/clean/AT1-1_m9_t1.webp"]),
    ("AT93-1_m6_t2", "r6/clean/AT93-1_m6_t2.webp", ["r5/clean/AT1-1_m9_t1.webp"]),
    ("AT2-5_m1_t1", "r5/clean/AT2-5_m1_t1.webp", ["r5/clean/AT2-5_m9_t1.webp"]),
    ("AT2-5_m2_t1", "r5/clean/AT2-5_m2_t1.webp", ["r5/clean/AT2-5_m9_t1.webp"]),
    ("AT2-5_m3_t1", "r5/clean/AT2-5_m3_t1.webp", ["r5/clean/AT2-5_m9_t1.webp"]),
    ("AT2-5_m4_t1", "r5/clean/AT2-5_m4_t1.webp", ["r5/clean/AT2-5_m9_t1.webp"]),
    ("AT2-5_m5_t1", "r5/clean/AT2-5_m5_t1.webp", ["r5/clean/AT2-5_m9_t1.webp", "r5/clean/AT2-5_m8_t1.webp"]),
    ("AT2-5_m6_t1", "r5/clean/AT2-5_m6_t1.webp", ["r5/clean/AT2-5_m9_t1.webp"]),
]

OUT_OWN = "r6/marks/out/pb3_matte_read/painter_ef/own"
SHM_DIR = "/dev/shm/pb3_matte_read/painter_ef"
os.makedirs(OUT_OWN, exist_ok=True)
os.makedirs(SHM_DIR, exist_ok=True)

def register_to_witness(P_raw, W):
    """Align P_raw to W (1672x941) by integer shift on static top border."""
    H, Ww = W.shape[:2]
    Ph, Pw = P_raw.shape[:2]
    best = (1e9, 0, 0)
    for dy in range(-3, 4):
        for dx in range(-3, 4):
            y0, y1 = 20, 140
            x0, x1 = 80, 1580
            py0, py1 = y0 - dy, y1 - dy
            px0, px1 = x0 - dx, x1 - dx
            if py0 < 0 or px0 < 0 or py1 > Ph or px1 > Pw:
                continue
            mad = float(np.mean(np.abs(P_raw[py0:py1, px0:px1].astype(np.float32) - W[y0:y1, x0:x1].astype(np.float32))))
            if mad < best[0]:
                best = (mad, dx, dy)
    _, dx, dy = best
    P_aligned = np.zeros_like(W)
    sy0 = max(0, -dy); sy1 = min(Ph, H - dy)
    sx0 = max(0, -dx); sx1 = min(Pw, Ww - dx)
    dy0 = sy0 + dy; dy1 = sy1 + dy
    dx0 = sx0 + dx; dx1 = sx1 + dx
    P_aligned[dy0:dy1, dx0:dx1] = P_raw[sy0:sy1, sx0:sx1]
    if dx > 0:
        P_aligned[:, :dx] = P_aligned[:, dx:dx+1]
    elif dx < 0:
        P_aligned[:, Ww+dx:] = P_aligned[:, Ww+dx-1:Ww+dx]
    return P_aligned, (dx, dy), best[0]

def local_ncc(A, B, k=9):
    meanA = cv2.boxFilter(A, cv2.CV_32F, (k, k))
    meanB = cv2.boxFilter(B, cv2.CV_32F, (k, k))
    dA = A - meanA
    dB = B - meanB
    num = cv2.boxFilter(dA * dB, cv2.CV_32F, (k, k))
    denA = np.sqrt(np.maximum(cv2.boxFilter(dA * dA, cv2.CV_32F, (k, k)), 1e-4))
    denB = np.sqrt(np.maximum(cv2.boxFilter(dB * dB, cv2.CV_32F, (k, k)), 1e-4))
    return num / (denA * denB + 1e-4)

def build_body_matte(sid, P, W_list):
    H, Ww = P.shape[:2]
    W = W_list[0]

    # Action ROI covering character + ground mark, staying inside the open grass arena (away from ruins/well)
    if sid.startswith("AT1-1") or sid.startswith("AT93-1"):
        rx0, ry0, rx1, ry1 = 300, 175, 1460, 710
    else:  # AT2-5
        rx0, ry0, rx1, ry1 = 280, 260, 1600, 810

    P_roi = P[ry0:ry1, rx0:rx1]
    W_roi = W[ry0:ry1, rx0:rx1]

    P_lab = cv2.cvtColor(P_roi, cv2.COLOR_RGB2LAB).astype(np.float32)
    W_lab = cv2.cvtColor(W_roi, cv2.COLOR_RGB2LAB).astype(np.float32)
    P_f = P_roi.astype(np.float32)
    W_f = W_roi.astype(np.float32)

    # Empirical meadow-grass floor signature (golden-olive grass: b* in [156, 194], a* in [112, 143], L in [82, 196], G-B > 42)
    grass_P = (P_lab[:,:,2] >= 156) & (P_lab[:,:,1] >= 112) & (P_lab[:,:,1] <= 143) & (P_lab[:,:,0] >= 82) & (P_lab[:,:,0] <= 196) & ((P_f[:,:,1] - P_f[:,:,2]) > 42)
    grass_W = (W_lab[:,:,2] >= 156) & (W_lab[:,:,1] >= 112) & (W_lab[:,:,1] <= 143) & (W_lab[:,:,0] >= 82) & (W_lab[:,:,0] <= 196) & ((W_f[:,:,1] - W_f[:,:,2]) > 42)
    # Also pale stone tiles on the grass floor (matching witness tightly!)
    diff_rgb = np.linalg.norm(P_f - W_f, axis=2)
    diff_lab = np.linalg.norm(P_lab - W_lab, axis=2)
    ncc_L = local_ncc(P_lab[:,:,0], W_lab[:,:,0], k=9)
    grad_P = np.sqrt(cv2.Sobel(P_lab[:,:,0], cv2.CV_32F, 1, 0, ksize=3)**2 + cv2.Sobel(P_lab[:,:,0], cv2.CV_32F, 0, 1, ksize=3)**2)

    # Witness-body region in W (where W itself is NOT grass floor — e.g. witness character)
    # Wait: stone tiles in W are also non-grass, so where P and W match closely on stone tiles, it's unchanged floor!
    # Unchanged floor: either grass_P, OR (matches W closely AND not inside a character-like dark/textured overlap)
    # To avoid calling static overlapping character parts "unchanged floor", only trust W-match where W is grass OR far from character!
    # Actually: stone tiles have very low chroma (|a-128|<10, b in [132,162]) and high L (>125) and match W tightly.
    stone_W = (W_lab[:,:,0] > 118) & (np.abs(W_lab[:,:,1] - 128) < 12) & (W_lab[:,:,2] >= 132) & (W_lab[:,:,2] <= 164) & (diff_lab < 16)
    def_floor = grass_P | stone_W

    # Ground shadow under character on grass: darker olive grass (still b* >= 148, a* in [116, 140], G-B > 28, L in [45, 92], low gradient)
    grass_shadow = (P_lab[:,:,2] >= 148) & (P_lab[:,:,1] >= 116) & (P_lab[:,:,1] <= 140) & (P_lab[:,:,0] >= 44) & (P_lab[:,:,0] < 92) & ((P_f[:,:,1] - P_f[:,:,2]) > 28) & (grad_P < 40)

    # Translucent painted ground mark over witness grass floor:
    # W is grass floor (or stone tile), P is shifted +a* (pink/red) and -b* (less yellow),
    # and preserves witness floor luminance/texture (ncc_L > 0.15 or smooth low gradient)
    d_a = P_lab[:,:,1] - W_lab[:,:,1]
    d_b = P_lab[:,:,2] - W_lab[:,:,2]
    W_clean_floor = grass_W | stone_W
    translucent_wash = (
        W_clean_floor &
        (d_a > 6) & (d_b < -4) &
        (P_lab[:,:,0] > 72) & (P_lab[:,:,0] < 215) &
        (P_lab[:,:,1] > 134) &
        ((ncc_L > 0.12) | (grad_P < 48))
    )
    # Thin bright pink/magenta cone rim over witness clean floor
    cone_rim = (
        W_clean_floor &
        (P_lab[:,:,1] > 148) & (P_lab[:,:,2] < 160) &
        (P_lab[:,:,0] > 70) & (P_lab[:,:,0] < 230) &
        (P_f[:,:,0] > P_f[:,:,1] + 22)
    )
    # Thin dark-magenta outer hairline directly touching cone_rim/translucent_wash over witness clean floor
    near_mark = ndi.binary_dilation(translucent_wash | cone_rim, iterations=4)
    cone_dark_rim = (
        W_clean_floor & near_mark &
        (P_lab[:,:,1] > 134) & (P_lab[:,:,0] > 48) & (P_lab[:,:,0] < 115) &
        (P_f[:,:,0] > P_f[:,:,1] + 10)
    )
    mark_bg = translucent_wash | cone_rim | cone_dark_rim

    # White swing arc on AT1-1_m4_t1 (staying cue, NOT body)
    swing_arc = np.zeros(P_roi.shape[:2], dtype=bool)
    if sid == "AT1-1_m4_t1":
        # Bright desaturated white/pale-pink arc (L > 188, |a-128| < 26, |b-128| < 28) over floor or cone
        swing_arc = (P_lab[:,:,0] > 188) & (np.abs(P_lab[:,:,1] - 128) < 28) & (np.abs(P_lab[:,:,2] - 128) < 30) & (W_clean_floor | near_mark)
        # Dilate by 1 px to catch pale pink fringe of swing arc over cone
        swing_arc = ndi.binary_dilation(swing_arc, iterations=1) & (P_lab[:,:,0] > 155) & W_clean_floor

    # Build GrabCut seed mask
    gc_mask = np.full(P_roi.shape[:2], cv2.GC_PR_BGD, dtype=np.uint8)
    gc_mask[:20, :] = cv2.GC_BGD
    gc_mask[-20:, :] = cv2.GC_BGD
    gc_mask[:, :20] = cv2.GC_BGD
    gc_mask[:, -20:] = cv2.GC_BGD

    bg_union = def_floor | mark_bg | grass_shadow | swing_arc
    gc_mask[ndi.binary_erosion(def_floor, iterations=2)] = cv2.GC_BGD
    gc_mask[ndi.binary_erosion(mark_bg, iterations=1)] = cv2.GC_BGD
    if sid == "AT1-1_m4_t1":
        gc_mask[swing_arc] = cv2.GC_BGD

    non_bg = ~bg_union
    # Remove tiny noise components < 10 px
    lbl, n = ndi.label(non_bg)
    if n > 0:
        counts = np.bincount(lbl.ravel())
        counts[0] = 0
        non_bg = (counts >= 10)[lbl]

    # Restrict definite FG to the character's main neighborhood (avoid distant ruins stones if any peeked into ROI)
    # Find largest non_bg component (always the character!)
    lbl, n = ndi.label(non_bg)
    if n > 0:
        counts = np.bincount(lbl.ravel())
        counts[0] = 0
        main_id = int(np.argmax(counts))
        main_c = (lbl == main_id)
        near_char = ndi.binary_dilation(main_c, iterations=85)
        char_cand = non_bg & near_char
    else:
        char_cand = non_bg

    # Anything far from character is definite background
    gc_mask[~ndi.binary_dilation(char_cand, iterations=25)] = cv2.GC_BGD
    gc_mask[char_cand] = cv2.GC_PR_FGD
    def_fg = ndi.binary_erosion(char_cand, iterations=2) & (~ndi.binary_dilation(mark_bg | swing_arc, iterations=2))
    gc_mask[def_fg] = cv2.GC_FGD

    bgdModel = np.zeros((1, 65), np.float64)
    fgdModel = np.zeros((1, 65), np.float64)
    cv2.grabCut(P_roi, gc_mask, None, bgdModel, fgdModel, 5, cv2.GC_INIT_WITH_MASK)

    fg = (gc_mask == cv2.GC_FGD) | (gc_mask == cv2.GC_PR_FGD)

    # Keep main body component + any detached bright/opaque component within 70 px (floating gold coins near pack)
    lbl, n = ndi.label(fg)
    if n > 0:
        counts = np.bincount(lbl.ravel())
        counts[0] = 0
        main_id = int(np.argmax(counts))
        main_mask = (lbl == main_id)
        near_main = ndi.binary_dilation(main_mask, iterations=70)
        keep_mask = np.zeros_like(fg)
        for cid in range(1, n + 1):
            if cid == main_id:
                keep_mask |= main_mask
            elif counts[cid] >= 20:
                comp = (lbl == cid)
                # Keep detached components only if near main body AND opaque/bright (coins/sparks), not dark floor shadow
                if np.any(comp & near_main) and float(np.percentile(P_lab[:,:,0][comp], 90)) > 150.0 and not np.mean(mark_bg[comp]) > 0.35:
                    keep_mask |= comp
        fg = keep_mask

    # Fill enclosed interior holes (<= 2500 px) inside body unless the hole is predominantly clean grass floor
    inv = ~fg
    inv_lbl, inv_n = ndi.label(inv)
    if inv_n > 0:
        border_lbls = set(np.unique(np.concatenate([
            inv_lbl[0,:], inv_lbl[-1,:], inv_lbl[:,0], inv_lbl[:,-1]
        ])))
        inv_counts = np.bincount(inv_lbl.ravel())
        for cid in range(1, inv_n + 1):
            if cid not in border_lbls and inv_counts[cid] <= 2500:
                hole = (inv_lbl == cid)
                # Don't fill genuine grass window between arm/leg/shield if >55% clean grass or translucent wash
                if float(np.mean((grass_P | mark_bg)[hole])) < 0.55:
                    fg[hole] = True

    full_mask = np.zeros((H, Ww), dtype=np.uint8)
    full_mask[ry0:ry1, rx0:rx1] = (fg.astype(np.uint8) * 255)
    return full_mask

def main():
    records = []
    crops = []
    for sid, ppath, wpaths in STILLS:
        P_raw = np.array(Image.open(ppath).convert("RGB"))
        W_list = [np.array(Image.open(wp).convert("RGB")) for wp in wpaths]
        P_aligned, (dx, dy), bg_mad = register_to_witness(P_raw, W_list[0])
        mask = build_body_matte(sid, P_aligned, W_list)

        out_path = os.path.join(OUT_OWN, f"{sid}_body_matte_own.png")
        Image.fromarray(mask, mode="L").save(out_path)
        sha = hashlib.sha256(open(out_path, "rb").read()).hexdigest()
        px = int(np.sum(mask > 0))
        print(f"{sid:14s} shift=({dx:+d},{dy:+d}) bg_MAD={bg_mad:.2f} own_px={px:6d} sha256={sha[:12]}")
        records.append({
            "id": sid, "parent": ppath, "witnesses": wpaths,
            "shift_dx": dx, "shift_dy": dy, "bg_mad": round(bg_mad, 3),
            "own_px": px, "own_matte": out_path, "sha256": sha
        })

        ys, xs = np.where(mask > 0)
        y0 = max(0, int(ys.min()) - 40); y1 = min(mask.shape[0], int(ys.max()) + 40)
        x0 = max(0, int(xs.min()) - 40); x1 = min(mask.shape[1], int(xs.max()) + 40)
        vis = P_aligned[y0:y1, x0:x1].copy()
        m_crop = mask[y0:y1, x0:x1] > 0
        edge = m_crop ^ ndi.binary_erosion(m_crop, iterations=2)
        vis[edge] = [0, 255, 255]
        crops.append((sid, vis, px))

    cw, ch = 420, 340
    cols = 4
    rows = (len(crops) + cols - 1) // cols
    sheet = Image.new("RGB", (cw * cols, ch * rows), (24, 24, 24))
    draw = ImageDraw.Draw(sheet)
    for idx, (sid, vis, px) in enumerate(crops):
        im = Image.fromarray(vis)
        im.thumbnail((cw - 8, ch - 28), Image.LANCZOS)
        x = (idx % cols) * cw + 4
        y = (idx // cols) * ch + 24
        sheet.paste(im, (x, y))
        draw.text((x, y - 20), f"{sid} ({px} px)", fill=(255, 255, 255))
    sheet.save(os.path.join(SHM_DIR, "own_mattes_sanity.png"))

    with open(os.path.join(OUT_OWN, "OWN-MATTES-SHA256.tsv"), "w") as f:
        f.write("id\tshift_dx\tshift_dy\town_px\tsha256\tpath\n")
        for r in records:
            f.write(f"{r['id']}\t{r['shift_dx']}\t{r['shift_dy']}\t{r['own_px']}\t{r['sha256']}\t{r['own_matte']}\n")
    print("Saved own_mattes_sanity.png and OWN-MATTES-SHA256.tsv")

if __name__ == "__main__":
    main()
