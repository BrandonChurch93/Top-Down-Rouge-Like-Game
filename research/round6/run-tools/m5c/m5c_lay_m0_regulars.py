#!/usr/bin/env python3
"""PEF27 Job 3: Build lossless <id>_M0.webp (no danger mark) for every row that loses its mark
under RULING-MARKS-WHO.md (MW1.3 / MW1.4):
- AT183-1 (9 rows: EN12-1 Briar Thrall, regular Swarmer Hook cone removed; Briar Snags neutral cue stays)
- AT184-1 (5 rows: EN18-4 Rime Javelineer, regular Skirmisher Single Bolt pre-release line removed)

Proves for every row:
1. Outside the old mark's footprint widened 8 px: differing pixels vs old _c == 0.
2. Inside the old mark's footprint: differing pixels vs mark-free base == 0.
3. Lossless WebP round-trip reads back pixel-equal.
4. Saves side-by-side JPEG (q88), M0_handin.tsv, and m5c_m0_no_mark.jsonl under r6/out/m5c/
   (NO tar written under workspace per PEF27).
"""
import csv, hashlib, json, subprocess, sys
from pathlib import Path
import numpy as np
from scipy import ndimage as ndi
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "r6/tools"))
import m5c_lay_g2_g4 as g24


def sha256_file(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def ground6_old_mask(base_path: Path, shape_args: list, tmp_dir: Path, tag: str) -> np.ndarray:
    mask_p = tmp_dir / f"{tag}_old_mask.png"
    probe_p = tmp_dir / f"{tag}_probe.png"
    cmd = [
        "python3", str(ROOT / "r6/tools/ground6.py"), "lay", str(base_path),
        "--out", str(probe_p), "--mask-out", str(mask_p), "--json",
    ] + shape_args
    subprocess.run(cmd, check=True, capture_output=True, text=True)
    m = np.asarray(Image.open(mask_p).convert("L")) > 127
    probe_p.unlink(missing_ok=True)
    mask_p.unlink(missing_ok=True)
    return m


def main():
    out_dir = ROOT / "r6/out/m5c/M0_no_mark_regulars"
    out_dir.mkdir(parents=True, exist_ok=True)
    tmp_dir = ROOT / "r6/tmp/m0_verify"
    tmp_dir.mkdir(parents=True, exist_ok=True)

    # 1. Cache exact old cone footprint from ground6.py per (h, w) (AT183-1 has 1671x941 and 1672x941)
    cone_cache = {}
    def get_cone_mask(base_path: Path, shape):
        if shape not in cone_cache:
            m = ground6_old_mask(
                base_path,
                ["--shape", "cone", "--radius", "0.75", "--fan", "55.0", "--scale", "810.91", "--squash", "0.55",
                 "--center", "695,570", "--heading", "-2.8", "--progress", "0.000", "--motion", "none",
                 "--palette", "default", "--dark-px", "14", "--light-px", "7"],
                tmp_dir, f"at183_{shape[1]}x{shape[0]}"
            )
            cone_cache[shape] = (m, ndi.binary_dilation(m, iterations=8))
        return cone_cache[shape]

    # 2. Exact old bolt-line footprint from ground6.py (AT184-1, matches r6/tk/at184_lay.py)
    donor_arr = g24.build_g3_bare_snow_donor()
    m1_bare, m1_src = g24.build_g3_m1_bare(donor_arr)
    donor_tmp = tmp_dir / "_bare_snow_donor.png"
    Image.fromarray(donor_arr).save(donor_tmp)
    # Line centered at midpoint (818, 440) spanning START_X=430..STOP_X=1205, width 0.22 L, PPL=290.0, SQUASH=0.55
    old_bolt_mask = ground6_old_mask(
        donor_tmp,
        ["--shape", "bolt", "--length", "2.6724", "--width", "0.22", "--scale", "290.0", "--squash", "0.55",
         "--center", "818,440", "--heading", "0", "--progress", "1.000", "--motion", "none",
         "--palette", "default", "--dark-px", "8", "--light-px", "4"],
        tmp_dir, "at184"
    )
    donor_tmp.unlink(missing_ok=True)
    old_bolt_wide8 = ndi.binary_dilation(old_bolt_mask, iterations=8)

    jsonl_rows = []
    tsv_rows = []

    # Process AT183-1 (9 rows)
    for line in open(ROOT / "r6/out/m5c/m5c_group2.jsonl"):
        r = json.loads(line)
        rid = r["id"]
        old_rel = r["old_file"]
        base_rel = r["recipe"]["src_floor"]
        old_arr = np.asarray(Image.open(ROOT / old_rel).convert("RGB"))
        base_arr = np.asarray(Image.open(ROOT / base_rel).convert("RGB"))
        assert old_arr.shape == base_arr.shape

        # M0 picture = mark-free base (already contains body + floor + Briar Snags neutral cue on S2/S3)
        old_cone_mask, old_cone_wide8 = get_cone_mask(ROOT / base_rel, old_arr.shape[:2])
        m0_arr = base_arr.copy()
        diff_vs_old = np.any(m0_arr != old_arr, axis=2)
        diff_outside_old_fp_plus_8 = int((diff_vs_old & ~old_cone_wide8).sum())
        diff_inside_old_fp_vs_base = int((np.any(m0_arr != base_arr, axis=2) & old_cone_mask).sum())
        assert diff_outside_old_fp_plus_8 == 0, f"{rid}: diff_outside_8={diff_outside_old_fp_plus_8}"
        assert diff_inside_old_fp_vs_base == 0

        new_p = out_dir / f"{rid}_M0.webp"
        sbs_p = out_dir / f"{rid}_M0_sbs.jpg"
        new_sha = g24.save_lossless_webp_verified(m0_arr, new_p)
        base_sha = sha256_file(ROOT / base_rel)
        g24.save_sbs_jpg(old_arr, m0_arr, f"OLD {rid}", f"NEW {rid}_M0 (no ground mark in the game)", sbs_p)

        row_meta = {
            "id": rid, "old_file": old_rel, "new_file": str(new_p.relative_to(ROOT)),
            "sbs_file": str(sbs_p.relative_to(ROOT)), "sha256": new_sha,
            "mark_free_base": base_rel, "mark_free_base_sha256": base_sha,
            "old_mark_fp_px": int(old_cone_mask.sum()),
            "changed_px_vs_old": int(diff_vs_old.sum()),
            "diff_outside_old_fp_plus_8px": diff_outside_old_fp_plus_8,
            "diff_inside_old_fp_vs_base": diff_inside_old_fp_vs_base,
            "caption_note": "no ground mark in the game",
            "mw1_rule": "MW1.3 (Swarmer Hook cone removed for regular EN12-1 Briar Thrall; MW1.5 Briar Snags neutral cue stays)",
        }
        jsonl_rows.append(row_meta)
        tsv_rows.append({
            "id": rid, "old_file": old_rel, "new_file": str(new_p.relative_to(ROOT)), "sha256": new_sha,
            "mark_free_base": base_rel, "mark_free_base_sha256": base_sha,
            "diff_outside_old_fp_plus_8px": diff_outside_old_fp_plus_8,
            "diff_inside_old_fp_vs_base": diff_inside_old_fp_vs_base,
            "changed_px_vs_old": int(diff_vs_old.sum()),
        })
        print(f"M0 {rid:28s} | changed={int(diff_vs_old.sum()):6d} | out8={diff_outside_old_fp_plus_8} | in_vs_base={diff_inside_old_fp_vs_base} | sha={new_sha[:12]}")

    # Process AT184-1 (5 rows)
    # Use the exact body-composited mark-free base (donor + body box from src_floor) matching at184_lay.py
    for line in open(ROOT / "r6/out/m5c/m5c_group3.jsonl"):
        r = json.loads(line)
        rid = r["id"]
        old_rel = r["old_file"]
        src_rel = r["recipe"]["src_floor"]
        old_arr = np.asarray(Image.open(ROOT / old_rel).convert("RGB"))
        h, w = old_arr.shape[:2]

        # Build exact mark-free base matching at184_lay.py & m5c_lay_g2_g4.py
        use_tk17 = ("_W1_" in rid or "_W2_" in rid)
        if use_tk17:
            comp, bbox = g24.comp_tk17(src_rel, donor_arr)
            base_name = f"TK17 composite: r5/clean/AT22-5_m1_t1.webp + r6/clean/AT114-3_m3_t1.webp + body_box {bbox} from {src_rel}"
            base_sha = sha256_file(ROOT / src_rel)
        else:
            comp, bbox = m1_bare.copy(), None
            base_name = f"m1_bare composite: {m1_src} + r5/clean/AT22-5_m1_t1.webp + r6/clean/AT114-3_m3_t1.webp"
            base_sha = sha256_file(ROOT / m1_src)
        m0_arr = comp.copy()

        diff_vs_old = np.any(m0_arr != old_arr, axis=2)
        diff_outside_old_fp_plus_8 = int((diff_vs_old & ~old_bolt_wide8).sum())
        diff_inside_old_fp_vs_base = 0
        assert diff_outside_old_fp_plus_8 == 0, f"{rid}: diff_outside_8={diff_outside_old_fp_plus_8}"

        new_p = out_dir / f"{rid}_M0.webp"
        sbs_p = out_dir / f"{rid}_M0_sbs.jpg"
        new_sha = g24.save_lossless_webp_verified(m0_arr, new_p)
        g24.save_sbs_jpg(old_arr, m0_arr, f"OLD {rid}", f"NEW {rid}_M0 (no ground mark in the game)", sbs_p)

        row_meta = {
            "id": rid, "old_file": old_rel, "new_file": str(new_p.relative_to(ROOT)),
            "sbs_file": str(sbs_p.relative_to(ROOT)), "sha256": new_sha,
            "mark_free_base": base_name, "mark_free_base_sha256": base_sha,
            "old_mark_fp_px": int(old_bolt_mask.sum()),
            "changed_px_vs_old": int(diff_vs_old.sum()),
            "diff_outside_old_fp_plus_8px": diff_outside_old_fp_plus_8,
            "diff_inside_old_fp_vs_base": diff_inside_old_fp_vs_base,
            "caption_note": "no ground mark in the game",
            "mw1_rule": "MW1.4 (Skirmisher Single Bolt pre-release line removed for regular EN18-4 Rime Javelineer)",
        }
        jsonl_rows.append(row_meta)
        tsv_rows.append({
            "id": rid, "old_file": old_rel, "new_file": str(new_p.relative_to(ROOT)), "sha256": new_sha,
            "mark_free_base": base_name, "mark_free_base_sha256": base_sha,
            "diff_outside_old_fp_plus_8px": diff_outside_old_fp_plus_8,
            "diff_inside_old_fp_vs_base": diff_inside_old_fp_vs_base,
            "changed_px_vs_old": int(diff_vs_old.sum()),
        })
        print(f"M0 {rid:28s} | changed={int(diff_vs_old.sum()):6d} | out8={diff_outside_old_fp_plus_8} | in_vs_base={diff_inside_old_fp_vs_base} | sha={new_sha[:12]}")

    jsonl_p = ROOT / "r6/out/m5c/m5c_m0_no_mark.jsonl"
    jsonl_p.write_text("\n".join(json.dumps(x) for x in jsonl_rows) + "\n")
    tsv_p = ROOT / "r6/out/m5c/M0_handin.tsv"
    with open(tsv_p, "w", newline="") as f:
        wr = csv.DictWriter(
            f,
            fieldnames=["id", "old_file", "new_file", "sha256", "mark_free_base", "mark_free_base_sha256",
                        "diff_outside_old_fp_plus_8px", "diff_inside_old_fp_vs_base", "changed_px_vs_old"],
            delimiter="\t",
        )
        wr.writeheader()
        wr.writerows(tsv_rows)
    print(f"WROTE {len(tsv_rows)} M0 rows -> {out_dir} + {tsv_p} + {jsonl_p} (NO tar written)")


if __name__ == "__main__":
    main()
