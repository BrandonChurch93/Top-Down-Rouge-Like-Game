#!/usr/bin/env python3
"""
Step 2 & Step 3 comparator for painter_ef's PB3 matte read.
Compares frozen own body mattes + independent witness-based ground-mark detector against
look_developer_b's v2 masks (body_matte_v2, paint_fp_v2, staying_cue_v2).
Does NOT open maker's manifest or HBB-PB2-CHECK (that happens in Step 4 after decisions).
"""
import os, sys, json
import numpy as np
import cv2
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

from build_own_mattes import STILLS, register_to_witness, OUT_OWN, SHM_DIR

MAKER_MASKS = "r6/marks/inbox/x_ldb_PB3_queueB_v2/masks_only/masks"

def detect_own_mark_and_cue(sid, P, W, own_body):
    """
    Independent detector of old ground mark (pink/red cone wash + rim) against registered witness W,
    and staying cue (white swing arc on AT1-1_m4_t1).
    """
    H, Ww = P.shape[:2]
    P_lab = cv2.cvtColor(P, cv2.COLOR_RGB2LAB).astype(np.float32)
    W_lab = cv2.cvtColor(W, cv2.COLOR_RGB2LAB).astype(np.float32)
    P_f = P.astype(np.float32)
    W_f = W.astype(np.float32)

    # Witness clean grass/stone floor
    grass_W = (W_lab[:,:,2] >= 154) & (W_lab[:,:,1] >= 110) & (W_lab[:,:,1] <= 145) & (W_lab[:,:,0] >= 75) & (W_lab[:,:,0] <= 200)
    stone_W = (W_lab[:,:,0] > 115) & (np.abs(W_lab[:,:,1] - 128) < 14) & (W_lab[:,:,2] >= 130) & (W_lab[:,:,2] <= 165)
    W_floor = grass_W | stone_W

    d_a = P_lab[:,:,1] - W_lab[:,:,1]
    d_b = P_lab[:,:,2] - W_lab[:,:,2]

    # Staying cue on AT1-1_m4_t1: bright white swing arc above floor
    own_cue = np.zeros((H, Ww), dtype=bool)
    if sid == "AT1-1_m4_t1":
        # Bright desaturated white/pale streak (high L, low chroma, or very bright pale-pink core of swing arc)
        # Restrict to swing-arc band around boar's cleaver sweep (y in [220, 560], x in [450, 1450])
        roi_arc = np.zeros((H, Ww), dtype=bool)
        roi_arc[220:560, 450:1450] = True
        own_cue = roi_arc & (~own_body) & (P_lab[:,:,0] > 185) & (np.abs(P_lab[:,:,1] - 128) < 32) & (np.abs(P_lab[:,:,2] - 128) < 34)

    # Old ground mark: strong pink/red shift relative to witness floor, outside filled own_body and outside own_cue
    # Restrict to the arena ROI (avoid distant flowers/ruins in borders!)
    own_body_solid = ndi.binary_fill_holes(own_body)
    roi = np.zeros((H, Ww), dtype=bool)
    if sid.startswith("AT1-1") or sid.startswith("AT93-1"):
        roi[200:840, 450:1550] = True
    else:
        roi[250:860, 200:1500] = True

    # Translucent pink wash + pink/crimson rim over witness floor
    # Note: on AT93-1_m6_t2, the residual mark is very faint, so check d_a >= 7 and P_a >= 134 there
    if sid == "AT93-1_m6_t2":
        mark_raw = roi & W_floor & (~own_body_solid) & (
            ((d_a >= 7) & (d_b <= -4) & (P_lab[:,:,1] >= 134)) |
            ((d_a >= 12) & (P_lab[:,:,1] >= 138))
        )
    else:
        mark_raw = roi & W_floor & (~own_body_solid) & (~own_cue) & (
            ((d_a >= 10) & (d_b <= -5) & (P_lab[:,:,1] >= 136)) |
            ((P_lab[:,:,1] >= 146) & (P_f[:,:,0] > P_f[:,:,1] + 20) & (P_lab[:,:,0] >= 55))
        )

    # Remove tiny isolated noise specks (< 6 px)
    lbl, n = ndi.label(mark_raw)
    if n > 0:
        counts = np.bincount(lbl.ravel())
        counts[0] = 0
        # Keep only components >= 8 px
        mark_clean = (counts >= 8)[lbl]
    else:
        mark_clean = mark_raw

    return mark_clean, own_cue

def extract_patches(mask, question_code):
    """
    Split binary mask into connected components (8-connectivity).
    Return list of patches with area >= 20 OR max_edt > 1.25 (thicker than 2 px),
    plus total thin-band pixel count.
    """
    struct = np.ones((3, 3), dtype=int)
    lbl, n = ndi.label(mask, structure=struct)
    if n == 0:
        return [], 0
    objs = ndi.find_objects(lbl)
    places = []
    thin_px = 0
    for cid, slc in enumerate(objs, start=1):
        if slc is None:
            continue
        sub = (lbl[slc] == cid)
        area = int(sub.sum())
        # Pad by 1 px so border pixels have edt=1.0
        sub_pad = np.pad(sub, 1, mode="constant", constant_values=False)
        max_r = float(ndi.distance_transform_edt(sub_pad).max())
        if area >= 20 or max_r > 1.25:
            y0, y1 = slc[0].start, slc[0].stop - 1
            x0, x1 = slc[1].start, slc[1].stop - 1
            places.append({
                "question": question_code,
                "pixels": area,
                "max_thick_px": round(max_r * 2.0, 2),
                "box": [int(x0), int(y0), int(x1), int(y1)],
            })
        else:
            thin_px += area
    places.sort(key=lambda d: -d["pixels"])
    return places, thin_px

def draw_outline(img, mask, color):
    edge = mask ^ ndi.binary_erosion(mask, iterations=1)
    img[edge] = color

def render_200pct_panel(P, W, own_body, maker_body, maker_fp, maker_cue, box, label_text, pad=36):
    H, Ww = P.shape[:2]
    x0, y0, x1, y1 = box
    cx0 = max(0, x0 - pad); cy0 = max(0, y0 - pad)
    cx1 = min(Ww, x1 + pad + 1); cy1 = min(H, y1 + pad + 1)
    # Cap crop size at 220x220 so 200% is at most 440x440
    if cx1 - cx0 > 220:
        mx = (x0 + x1) // 2
        cx0 = max(0, mx - 110); cx1 = min(Ww, cx0 + 220)
    if cy1 - cy0 > 220:
        my = (y0 + y1) // 2
        cy0 = max(0, my - 110); cy1 = min(H, cy0 + 220)

    p_clean = P[cy0:cy1, cx0:cx1].copy()
    p_ov = P[cy0:cy1, cx0:cx1].copy()
    w_clean = W[cy0:cy1, cx0:cx1].copy()

    # Outlines: cyan = own_body, yellow = maker_body, magenta = maker_fp, lime = maker_cue
    draw_outline(p_ov, own_body[cy0:cy1, cx0:cx1], [0, 255, 255])
    draw_outline(p_ov, maker_body[cy0:cy1, cx0:cx1], [255, 230, 0])
    draw_outline(p_ov, maker_fp[cy0:cy1, cx0:cx1], [255, 0, 255])
    if maker_cue is not None and np.any(maker_cue[cy0:cy1, cx0:cx1]):
        draw_outline(p_ov, maker_cue[cy0:cy1, cx0:cx1], [0, 255, 0])

    # Draw thin white box around exact patch bbox on p_ov
    bx0, by0, bx1, by1 = x0 - cx0, y0 - cy0, x1 - cx0, y1 - cy0
    cv2.rectangle(p_ov, (max(0, bx0-1), max(0, by0-1)), (min(p_ov.shape[1]-1, bx1+1), min(p_ov.shape[0]-1, by1+1)), (255, 255, 255), 1)

    # Upscale 200% (nearest neighbor so every pixel is crisp and measurable!)
    def up2(arr):
        return cv2.resize(arr, (arr.shape[1]*2, arr.shape[0]*2), interpolation=cv2.INTER_NEAREST)

    t1, t2, t3 = up2(p_clean), up2(p_ov), up2(w_clean)
    th, tw = t1.shape[:2]
    hdr = 26
    panel = np.full((th + hdr, tw * 3 + 8, 3), 24, dtype=np.uint8)
    panel[hdr:hdr+th, 0:tw] = t1
    panel[hdr:hdr+th, tw+4:tw*2+4] = t2
    panel[hdr:hdr+th, tw*2+8:tw*3+8] = t3
    pil = Image.fromarray(panel)
    d = ImageDraw.Draw(pil)
    d.text((6, 5), f"{label_text} | L:still  M:cyan=own yel=mkrBody mag=mkrFP grn=cue  R:witness", fill=(255, 255, 255))
    return pil

def render_outline_200pct(sid, P, own_body, maker_body, maker_fp, maker_cue):
    """Render 200% view of the whole body/paint_fp interface zone so thin band <=2px is inspected by eye."""
    H, Ww = P.shape[:2]
    # Focus on body + adjacent paint_fp interface (body bbox + 45 px)
    union = own_body | maker_body
    ys, xs = np.where(union)
    x0 = max(0, int(xs.min()) - 35); x1 = min(Ww, int(xs.max()) + 35)
    y0 = max(0, int(ys.min()) - 35); y1 = min(H, int(ys.max()) + 35)
    ov = P[y0:y1, x0:x1].copy()
    draw_outline(ov, own_body[y0:y1, x0:x1], [0, 255, 255])
    draw_outline(ov, maker_body[y0:y1, x0:x1], [255, 230, 0])
    draw_outline(ov, maker_fp[y0:y1, x0:x1], [255, 0, 255])
    if maker_cue is not None:
        draw_outline(ov, maker_cue[y0:y1, x0:x1], [0, 255, 0])
    ov2 = cv2.resize(ov, (ov.shape[1]*2, ov.shape[0]*2), interpolation=cv2.INTER_NEAREST)
    return Image.fromarray(ov2)

def run_batch(batch_indices, batch_name):
    summary = []
    all_panels = []
    for idx in batch_indices:
        sid, ppath, wpaths = STILLS[idx]
        P_raw = np.array(Image.open(ppath).convert("RGB"))
        W_full = np.array(Image.open(wpaths[0]).convert("RGB"))
        P_aligned, (dx, dy), bg_mad = register_to_witness(P_raw, W_full)

        own_body_full = np.array(Image.open(os.path.join(OUT_OWN, f"{sid}_body_matte_own.png"))) > 127
        maker_body_raw = np.array(Image.open(os.path.join(MAKER_MASKS, f"{sid}_body_matte_v2.png"))) > 127
        maker_fp_raw = np.array(Image.open(os.path.join(MAKER_MASKS, f"{sid}_paint_fp_v2.png"))) > 127
        cue_path = os.path.join(MAKER_MASKS, f"{sid}_staying_cue_v2.png")
        maker_cue_raw = (np.array(Image.open(cue_path)) > 127) if os.path.exists(cue_path) else None

        # Compare in native parent coordinates (handle 1671-wide parents/masks cleanly; padded col = UNKNOWN)
        Ph, Pw = P_raw.shape[:2]
        if maker_body_raw.shape[1] == Pw and Pw < W_full.shape[1]:
            # P_aligned placed P_raw[:, x] at x + dx in W_full coords; shift back to native P_raw coords
            P = P_raw
            W = np.zeros_like(P_raw)
            sx0 = max(0, dx); sx1 = min(W_full.shape[1], Pw + dx)
            dx0 = sx0 - dx; dx1 = dx0 + (sx1 - sx0)
            W[:, dx0:dx1] = W_full[:, sx0:sx1]
            own_body = np.zeros((Ph, Pw), dtype=bool)
            own_body[:, dx0:dx1] = own_body_full[:, sx0:sx1]
            maker_body = maker_body_raw
            maker_fp = maker_fp_raw
            maker_cue = maker_cue_raw
        else:
            P = P_aligned
            W = W_full
            own_body = own_body_full
            maker_body = maker_body_raw
            maker_fp = maker_fp_raw
            maker_cue = maker_cue_raw

        own_mark, own_cue = detect_own_mark_and_cue(sid, P, W, own_body)

        # Question A: own_body inside maker_fp
        diff_A = own_body & maker_fp
        # Question B: own_mark outside maker_fp (and not inside maker_cue if staying cue)
        diff_B = own_mark & (~maker_fp)
        if maker_cue is not None:
            diff_B = diff_B & (~maker_cue)
        # Question C (AT1-1_m4_t1):
        # C1: own_cue inside maker_fp (cue would be removed)
        # C2: own_mark inside maker_cue (mark would stay)
        diff_C1 = (own_cue & maker_fp) if maker_cue is not None else np.zeros_like(own_body)
        diff_C2 = (own_mark & maker_cue) if maker_cue is not None else np.zeros_like(own_body)

        places_A, thin_A = extract_patches(diff_A, "A")
        places_B, thin_B = extract_patches(diff_B, "B")
        places_C1, thin_C1 = extract_patches(diff_C1, "C_cue_in_fp")
        places_C2, thin_C2 = extract_patches(diff_C2, "C_mark_in_cue")

        places = places_A + places_B + places_C1 + places_C2
        thin_total = thin_A + thin_B + thin_C1 + thin_C2

        # Also check symmetric body difference (own_body ^ maker_body) for thin band stats
        sym_body = own_body ^ maker_body
        print(f"=== {sid} === own_body={int(own_body.sum())} maker_body={int(maker_body.sum())} maker_fp={int(maker_fp.sum())} "
              f"A_px={int(diff_A.sum())}({len(places_A)}p) B_px={int(diff_B.sum())}({len(places_B)}p) "
              f"C1_px={int(diff_C1.sum())}({len(places_C1)}p) C2_px={int(diff_C2.sum())}({len(places_C2)}p) thin_px={thin_total}")
        for pi, pl in enumerate(places):
            print(f"   P{pi+1:02d} [{pl['question']}] px={pl['pixels']} thick={pl['max_thick_px']} box={pl['box']}")
            lbl = f"{sid} P{pi+1:02d} [{pl['question']}] {pl['pixels']}px box={pl['box']}"
            all_panels.append((sid, pi+1, pl, render_200pct_panel(P, W, own_body, maker_body, maker_fp, maker_cue, pl["box"], lbl)))

        # Save 200% full body-outline view to /dev/shm for thin-band eye check
        ov_im = render_outline_200pct(sid, P, own_body, maker_body, maker_fp, maker_cue)
        ov_im.save(os.path.join(SHM_DIR, f"{sid}_outline_200pct.jpg"), quality=90)

        summary.append({
            "id": sid,
            "own_body_px": int(own_body.sum()),
            "maker_body_px": int(maker_body.sum()),
            "maker_fp_px": int(maker_fp.sum()),
            "diff_A_px": int(diff_A.sum()),
            "diff_B_px": int(diff_B.sum()),
            "diff_C1_px": int(diff_C1.sum()),
            "diff_C2_px": int(diff_C2.sum()),
            "thin_band_px": int(thin_total),
            "places": places,
        })

    # Pack all 200% place panels into compact vertical inspection sheet(s) in /dev/shm
    if all_panels:
        chunk_size = 8
        for ci in range(0, len(all_panels), chunk_size):
            chunk = all_panels[ci:ci+chunk_size]
            max_w = max(p[3].width for p in chunk)
            tot_h = sum(p[3].height + 6 for p in chunk)
            sheet = Image.new("RGB", (max_w, tot_h), (18, 18, 18))
            y = 0
            for _, _, _, im in chunk:
                sheet.paste(im, (0, y))
                y += im.height + 6
            out_p = os.path.join(SHM_DIR, f"{batch_name}_places_{ci//chunk_size+1}.jpg")
            sheet.save(out_p, quality=92)
            print(f"Saved inspection sheet: {out_p} ({os.path.getsize(out_p)} B)")

    with open(os.path.join(SHM_DIR, f"{batch_name}_raw_places.json"), "w") as f:
        json.dump(summary, f, indent=2)

if __name__ == "__main__":
    b = sys.argv[1]
    if b == "batch1":
        run_batch([0, 1, 2, 3], "batch1")
    elif b == "batch2":
        run_batch([4, 5, 6, 7], "batch2")
    elif b == "batch3":
        run_batch([8, 9, 10, 11], "batch3")
    elif b == "batch4":
        run_batch([12], "batch4")
