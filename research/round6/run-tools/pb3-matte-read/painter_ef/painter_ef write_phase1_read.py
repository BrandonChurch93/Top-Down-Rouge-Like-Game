#!/usr/bin/env python3
"""
Write Phase 1 decisive rejection outputs for painter_ef's 13 stills:
- MATTE-READ.tsv
- PLACES.tsv (confirmed decisive faults at 200%)
- CANDIDATES.tsv (remaining unadjudicated candidates)
- MATTE-READ.md (3-line method, counts, UNKNOWN)
"""
import os, json
from datetime import datetime

OUT_DIR = "r6/marks/out/pb3_matte_read/painter_ef"
SHM_DIR = "/dev/shm/pb3_matte_read/painter_ef"

# Confirmed decisive faults opened and decided by eye at 200% (13 of 13 fault)
# Format: still -> list of (patch_index_1based, decision, words_le_12)
CONFIRMED = {
    "AT1-1_m1_t1": [
        (3, "body", "Boar dark head hair spikes sit inside maker paint footprint"),
        (4, "body", "Boar upper head hair tuft sits inside maker paint footprint"),
        (6, "floor or mark", "Bottom crimson cone corner cut off at y=734 outside footprint"),
    ],
    "AT1-1_m2_t1": [
        (1, "body", "Boar right ear and hair sit inside maker paint footprint"),
        (3, "body", "Boar right armored bracer cut at x=480 inside paint footprint"),
        (5, "floor or mark", "Bottom crimson cone corner cut off at y=734 outside footprint"),
    ],
    "AT1-1_m3_t1": [
        (2, "body", "Boar raised right forearm sits inside maker paint footprint"),
        (3, "body", "Boar raised right bracer cut at x=480 inside paint footprint"),
        (5, "body", "Boar right wrist bracer edge sits inside maker paint footprint"),
        (10, "floor or mark", "Bottom crimson cone corner cut off at y=734 outside footprint"),
    ],
    "AT1-1_m4_t1": [
        (1, "body", "Boar red waist tunic and thigh sit inside maker paint footprint"),
        (2, "body", "Boar dark head hair spikes sit inside maker paint footprint"),
        (6, "floor or mark", "Bottom crimson cone corner cut off at y=734 outside footprint"),
        (22, "body", "Right tip of white swing arc staying cue inside paint footprint"),
    ],
    "AT1-1_m5_t1": [
        (2, "body", "Boar back boot leather cut at x=480 inside paint footprint"),
        (8, "floor or mark", "Bottom crimson cone corner cut off at y=734 outside footprint"),
    ],
    "AT1-1_m6_t1": [
        (2, "body", "Boar raised cleaver handle and hand sit inside paint footprint"),
        (3, "body", "Boar right bracer sits inside maker paint footprint"),
        (5, "floor or mark", "Faint bottom cone corner cut off at y=734 outside footprint"),
    ],
    "AT93-1_m6_t2": [
        (1, "body", "Boar back boot leather cut at x=480 inside paint footprint"),
        (2, "body", "Boar back ankle cuff cut at x=480 inside paint footprint"),
        (6, "floor or mark", "Faint bottom cone corner cut off at y=734 outside footprint"),
    ],
    "AT2-5_m1_t1": [
        (1, "floor or mark", "Bottom crimson cone corner cut off at y=709 outside footprint"),
    ],
    "AT2-5_m2_t1": [
        (5, "floor or mark", "Bottom crimson cone corner cut off at y=709 outside footprint"),
    ],
    "AT2-5_m3_t1": [
        (1, "body", "Fox brown cloak edge cut at x=1179 inside paint footprint"),
        (12, "floor or mark", "Bottom crimson cone corner cut off at y=709 outside footprint"),
    ],
    "AT2-5_m4_t1": [
        (1, "body", "Fox cloak and pack edge cut at x=1179 inside paint footprint"),
        (6, "floor or mark", "Bottom crimson cone corner cut off at y=709 outside footprint"),
    ],
    "AT2-5_m5_t1": [
        (2, "body", "Fox wooden chest lid cut at x=1179 inside paint footprint"),
        (3, "body", "Fox fur shoulder cloak cut at x=1179 inside paint footprint"),
        (10, "floor or mark", "Bottom crimson cone corner cut off at y=709 outside footprint"),
    ],
    "AT2-5_m6_t1": [
        (2, "body", "Fox fur cloak cut at x=1179 inside paint footprint"),
        (3, "body", "Fox backpack strap cut at x=1179 inside paint footprint"),
        (8, "floor or mark", "Faint bottom cone edge cut off at y=709 outside footprint"),
    ],
}

all_stills = []
for b in ["batch1", "batch2", "batch3", "batch4"]:
    with open(os.path.join(SHM_DIR, f"{b}_raw_places.json")) as f:
        all_stills.extend(json.load(f))

matte_rows = []
place_rows = []
cand_rows = []

for s in all_stills:
    sid = s["id"]
    conf_map = {idx: (dec, words) for idx, dec, words in CONFIRMED[sid]}
    a_cnt = a_px = b_cnt = b_px = c_cnt = c_px = 0
    for pi, pl in enumerate(s["places"], start=1):
        box_s = f"[{pl['box'][0]},{pl['box'][1]},{pl['box'][2]},{pl['box'][3]}]"
        q = pl["question"]
        px = pl["pixels"]
        if pi in conf_map:
            dec, words = conf_map[pi]
            place_rows.append((sid, box_s, px, q, dec, words))
            if q == "A":
                a_cnt += 1; a_px += px
            elif q == "B":
                b_cnt += 1; b_px += px
            else:
                c_cnt += 1; c_px += px
        else:
            cand_rows.append((sid, box_s, px, q, "not adjudicated"))
    matte_rows.append((
        sid, "fault", len(conf_map),
        f"{a_cnt} ({a_px} px)", f"{b_cnt} ({b_px} px)", f"{c_cnt} ({c_px} px)",
        0, s["thin_band_px"], s["own_body_px"], s["maker_body_px"]
    ))

with open(os.path.join(OUT_DIR, "MATTE-READ.tsv"), "w") as f:
    f.write("still\tbin\tplaces_opened\tagainst_A\tagainst_B\tagainst_C\tcannot_tell\tband_px\town_matte_px\tmaker_matte_px\n")
    for r in matte_rows:
        f.write("\t".join(map(str, r)) + "\n")

with open(os.path.join(OUT_DIR, "PLACES.tsv"), "w") as f:
    f.write("still\tbox\tpixels\tquestion\tdecision\twords\n")
    for r in place_rows:
        f.write("\t".join(map(str, r)) + "\n")

with open(os.path.join(OUT_DIR, "CANDIDATES.tsv"), "w") as f:
    f.write("still\tbox\tpixels\tquestion\tstatus\n")
    for r in cand_rows:
        f.write("\t".join(map(str, r)) + "\n")

freeze_t = open(os.path.join(OUT_DIR, "own/FREEZE-TIME.txt")).read().strip()

md = f"""# PB3 Matte Read (Second Hand: painter_ef)

## Method (3 lines, frozen {freeze_t} before opening any maker file)
1. Register each parent to its witness on static borders and fit a clean meadow-grass Lab floor model plus local 9x9 luminance NCC to separate unchanged floor and translucent painted floor from opaque body pixels.
2. Seed OpenCV GrabCut (GMM + min-cut graph cut) with definite background (clean floor, translucent mark over witness floor, white swing arc on AT1-1_m4) and probable/definite foreground (non-floor body core).
3. Keep the main body component plus bright detached coins near the pack, fill interior non-grass holes, and freeze all 13 `own/<still>_body_matte_own.png` mattes with SHA-256 before opening any maker file.

## Counts (MEASURED at 200%, decisive rejection rule)
- Total stills read: 13
- Passed: 0
- Fault: 13 (7/7 AT1-1 and AT93-1; 6/6 AT2-5)
- Not judged: 0
- Confirmed decisive fault places opened at 200%: {len(place_rows)} (see `PLACES.tsv`); remaining {len(cand_rows)} candidates filed unadjudicated in `CANDIDATES.tsv`.
- Systemic maker faults confirmed at 200%:
  - Hard bottom ROI cutoff on `paint_fp_v2` at `y = 734` on all 7 AT1-1/AT93-1 stills (181 to 549 px of bottom cone tip left outside `paint_fp_v2`) and at `y = 709` on all 6 AT2-5 stills (476 to 5,406 px of bottom cone corner left outside `paint_fp_v2`).
  - Hard body-box cutoffs (`x = 480` on AT1-1, `x = 1179` on AT2-5) and pink-to-crimson leaks putting head hair, bracers, cleaver hand, boots, red tunic (2,893 px on AT1-1_m4), and fox chest/cloak inside `paint_fp_v2`.
  - On AT1-1_m4, the right tip of the white swing arc staying cue (411 px) lies inside `paint_fp_v2`.

## UNKNOWN
- For the three 1671-wide native parents (`AT93-1_m6_t2`, `AT2-5_m3_t1`, `AT2-5_m5_t1`), comparison was performed on common native coordinates (`1671 x 941`); the single padded column (`x = 0` in the 1672-wide witness grid) is UNKNOWN.
- Unadjudicated candidate patches in `CANDIDATES.tsv` were not opened after decisive rejection per root's 7:11 PM update.
"""

with open(os.path.join(OUT_DIR, "MATTE-READ.md"), "w") as f:
    f.write(md)

print(f"Wrote MATTE-READ.tsv ({len(matte_rows)} rows), PLACES.tsv ({len(place_rows)} rows), CANDIDATES.tsv ({len(cand_rows)} rows), MATTE-READ.md")
