#!/usr/bin/env python3
"""PEF-MW-labels proposal generator and verifier.

Read-only on game/, rr5-deploy/, rr6-deploy/, and /dev/shm/pef_m0b/.
Writes:
  - /dev/shm/pef_mwl/data6.mwl.proposed.js (built on /dev/shm/pef_m0b/data6.m0b.r2.proposed.js)
  - /dev/shm/pef_mwl/data5.mwl.proposed.js (built on rr5-deploy/data5.js)
  - r6/out/m5c/MW_labels/MW-LABELS-STILLS.tsv
  - /dev/shm/pef_mwl/mw_labels_summary.json (metrics for proposal md)
"""
import copy
import csv
import hashlib
import json
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path("/home/user/workspace")
MARKS_DIR = ROOT / "game/references/drafts/round-6/extra/marks-M5"
D6_BASE = Path("/dev/shm/pef_m0b/data6.m0b.r2.proposed.js")
D5_BASE = ROOT / "rr5-deploy/data5.js"
SHM_OUT = Path("/dev/shm/pef_mwl")
DISK_OUT = ROOT / "r6/out/m5c/MW_labels"
SHM_OUT.mkdir(parents=True, exist_ok=True)
DISK_OUT.mkdir(parents=True, exist_ok=True)

DONE_18 = {
    "AT183-1_S2_c", "AT183-1_S3_c", "AT183-1_W1_c", "AT183-1_W2_c", "AT183-1_W2_c_reviewed",
    "AT183-1_W3_c", "AT183-1_W3_c_reviewed", "AT183-1_W3_hold_c", "AT183-1_W3_hold_c_reviewed",
    "AT184-1_W1_c", "AT184-1_W1_c_reviewed", "AT184-1_W2_c", "AT184-1_W3_c", "AT184-1_W3_hold_c",
    "AT94-4_plate1_t2", "AT95-1_plate1_t2", "AT114-3_plate1_t1", "AT115-1_plate1_t1",
}

TAIL = "Project Planner's ruling MW: this attack has none in the game. Repaint in work."


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def extract_moment_or_plate(pic_id: str):
    m = re.search(r"_m(\d+)", pic_id)
    if m:
        return ("m", int(m.group(1)))
    p = re.search(r"_plate(\d+)", pic_id)
    if p:
        return ("plate", int(p.group(1)))
    return ("other", pic_id)


def format_label(items, total_moments: int) -> str:
    ms = sorted(x[1] for x in items if x[0] == "m")
    ps = sorted(x[1] for x in items if x[0] == "plate")
    if ms and not ps:
        if len(ms) == total_moments and ms == list(range(1, total_moments + 1)):
            return f"Still shows a ground mark. {TAIL}"
        if len(ms) == 1:
            return f"Moment {ms[0]} still shows a ground mark. {TAIL}"
        if len(ms) == 2 and ms[1] == ms[0] + 1:
            return f"Moments {ms[0]} and {ms[1]} still show a ground mark. {TAIL}"
        if ms == list(range(ms[0], ms[-1] + 1)):
            return f"Moments {ms[0]} to {ms[-1]} still show a ground mark. {TAIL}"
        return f"Moments {', '.join(map(str, ms))} still show a ground mark. {TAIL}"
    if ps and not ms:
        if len(ps) == 1:
            return f"Comparison plate {ps[0]} still shows a ground mark. {TAIL}"
        return f"Comparison plates {', '.join(map(str, ps))} still show a ground mark. {TAIL}"
    m_part = f"Moment {ms[0]}" if len(ms) == 1 else f"Moments {ms[0]} to {ms[-1]}"
    p_part = f"comparison plate {ps[0]}" if len(ps) == 1 else f"comparison plates {', '.join(map(str, ps))}"
    return f"{m_part} and {p_part} still show a ground mark. {TAIL}"


def load_js_object(path: Path, var_name: str):
    raw = path.read_text(encoding="utf-8")
    m = re.match(rf"^(window\.{re.escape(var_name)}\s*=\s*)(\{{.*\}})(;?\s*)$", raw, re.S)
    assert m, f"Failed to parse {path} as window.{var_name} = {{...}}"
    return raw, m.group(1), m.group(2), m.group(3), json.loads(m.group(2))


def run_at97_control():
    sys.path.insert(0, str(ROOT / "r6/code"))
    sys.path.insert(0, str(ROOT / "r6/tools"))
    import lay6
    from hb_shareout_plates import XY, S, RED, rect

    bare_path = ROOT / "r5/clean/AT5-1_m9_t1.webp"
    bare = np.array(
        Image.open(bare_path).convert("RGB").resize((1100, 619), Image.Resampling.LANCZOS),
        dtype=np.uint8,
    )
    m = rect(393, 313, 279, 126)
    d, l = round(6 * 348.7 / S), round(3 * 348.7 / S)
    _, _, pal_f, _ = map(lay6.rgb, lay6.PALETTES["default"])
    dt = lay6.edt2d(m)
    outer = m & (dt <= d)
    pale = m & (dt > d) & (dt <= d + l)
    core = m & (dt > d + l)

    results = []
    for j in range(1, 7):
        v = [39, 26, 13, 0, 0, 0][j - 1]
        track = (np.abs(XY[1] - 376 - v) <= l / 2) | (np.abs(XY[1] - 376 + v) <= l / 2)
        cue = m & track
        prog = (j - 1) / 3.0
        keep = np.broadcast_to(RED, bare.shape) if 4 <= j <= 6 else None
        painted, _, _, ovf, _ = lay6.paint(
            bare, m, cue, "default", prog, width=d, light_px=l, keep_rgb=keep
        )
        assert ovf == 0
        surround = lay6.dilate_ellipse7(cue)
        if keep is not None:
            opaque_mask = m.copy()
            semi_mask = np.zeros_like(m)
            w = 1.0
        else:
            opaque_mask = outer | pale | (surround & core) | (cue & core)
            semi_mask = core & ~opaque_mask
            w = 0.25 + 0.10 * float(np.clip(prog, 0.0, 1.0))

        rec = painted.copy()
        if np.any(semi_mask):
            num = painted[semi_mask].astype(np.float32) - pal_f.astype(np.float32) * w
            rec[semi_mask] = np.clip(np.rint(num / (1.0 - w)), 0, 255).astype(np.uint8)

        semi_diff = np.any(rec != bare, axis=-1) & semi_mask
        total_diff = np.any(rec != bare, axis=-1)
        max_semi_err = (
            int(np.max(np.abs(rec[semi_mask].astype(np.int16) - bare[semi_mask].astype(np.int16))))
            if np.any(semi_mask)
            else 0
        )
        results.append(
            {
                "moment": f"m{j}",
                "seam_offset_v_px": v,
                "core_alpha": round(w, 4),
                "box_px": int(m.sum()),
                "opaque_unrecoverable_px": int(opaque_mask.sum()),
                "opaque_pct": round(100.0 * opaque_mask.sum() / m.sum(), 1),
                "semi_px": int(semi_mask.sum()),
                "semi_diff_after_unblend_px": int(semi_diff.sum()),
                "semi_max_ch_err": max_semi_err,
                "total_diff_vs_bare_px": int(total_diff.sum()),
            }
        )
    return {
        "control_bare_floor": str(bare_path.relative_to(ROOT)),
        "control_bare_floor_sha256": sha256_file(bare_path),
        "canvas_px": [1100, 619],
        "box_xywh": [393, 313, 279, 126],
        "dark_width_d_px": d,
        "light_width_l_px": l,
        "moments": results,
    }


def main():
    with open(MARKS_DIR / "MW-WHO-LIST-B.tsv", newline="", encoding="utf-8") as f:
        list_b = list(csv.DictReader(f, delimiter="\t"))
    with open(MARKS_DIR / "MW-WHO-M5-rows-dropped.tsv", newline="", encoding="utf-8") as f:
        dropped = list(csv.DictReader(f, delimiter="\t"))
    with open(MARKS_DIR / "MW-WHO-by-tile.tsv", newline="", encoding="utf-8") as f:
        by_tile_all = list(csv.DictReader(f, delimiter="\t"))

    assert len(list_b) == 141, f"Expected 141 List B rows, got {len(list_b)}"

    # Load base page data
    d6_raw, d6_pre, d6_body, d6_suf, d6 = load_js_object(D6_BASE, "RR6_DATA")
    d5_raw, d5_pre, d5_body, d5_suf, d5 = load_js_object(D5_BASE, "RR5_DATA")

    d6_tiles_by_id = {t["id"]: (i, t) for i, t in enumerate(d6["tiles"])}
    d5_tiles_by_id = {}
    for gi, g in enumerate(d5["groups"]):
        for si, s in enumerate(g["sheets"]):
            for ri, r in enumerate(s["rows"]):
                for ti, t in enumerate(r["tiles"]):
                    d5_tiles_by_id[t["id"]] = (gi, si, ri, ti, t)

    # Group remaining shown stills by (round, tile)
    rem_by_rt = defaultdict(list)
    rem_rows = []
    done_rows = []
    preview_rows = []
    for row in list_b:
        rnd = row["review round or set"]
        pid = row["IDs or displayed frame range"]
        if rnd not in ("5", "6"):
            preview_rows.append(row)
            continue
        if pid in DONE_18:
            done_rows.append(row)
            continue
        rem_rows.append(row)
        rem_by_rt[(rnd, row["tile or clip"])].append(row)

    assert len(done_rows) == 18, f"Expected 18 done rows, got {len(done_rows)}"
    assert len(preview_rows) == 12, f"Expected 12 preview rows, got {len(preview_rows)}"
    assert len(rem_rows) == 111, f"Expected 111 remaining still rows, got {len(rem_rows)}"

    # Build labels per tile and assert NO mark-stays tile is labeled
    stays_regular_tiles = set()
    for r in by_tile_all:
        if "regular" in r["user class"].lower() and not any(
            x in r["MW1 outcome"] for x in ("MW1.3", "MW1.4")
        ):
            stays_regular_tiles.add((r["round"], r["tile"]))
        elif r["user class"].lower() not in ("regular",):
            stays_regular_tiles.add((r["round"], r["tile"]))

    r5_labels = {}
    r6_labels = {}
    for (rnd, tid), rows in sorted(rem_by_rt.items()):
        assert (rnd, tid) not in stays_regular_tiles, f"Refusing to label stays tile {(rnd, tid)}"
        assert all(r["user class"] == "regular" for r in rows)
        items = [extract_moment_or_plate(r["IDs or displayed frame range"]) for r in rows]
        if rnd == "5":
            t = d5_tiles_by_id[tid][4]
            r5_labels[tid] = format_label(items, len(t.get("moments", [])))
        else:
            t = d6_tiles_by_id[tid][1]
            r6_labels[tid] = format_label(items, len(t.get("moments", [])))

    assert len(r5_labels) == 24, f"Expected 24 R5 tiles, got {len(r5_labels)}"
    assert len(r6_labels) == 18, f"Expected 18 R6 tiles, got {len(r6_labels)}"

    # Write MW-LABELS-STILLS.tsv
    tsv_path = DISK_OUT / "MW-LABELS-STILLS.tsv"
    fieldnames = [
        "id", "round", "tile", "page_data", "mark_origin", "row_unit",
        "land", "enemy", "attack", "mw1_outcome", "in_dropped_tsv", "label_text"
    ]
    dropped_still_ids = {r["exact ID / M5 preview row"] for r in dropped if r["source TSV"] == "still"}
    with open(tsv_path, "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=fieldnames, delimiter="\t")
        w.writeheader()
        for row in sorted(rem_rows, key=lambda r: (r["review round or set"], r["tile or clip"], r["IDs or displayed frame range"])):
            rnd = row["review round or set"]
            tid = row["tile or clip"]
            pid = row["IDs or displayed frame range"]
            w.writerow({
                "id": pid,
                "round": rnd,
                "tile": tid,
                "page_data": "rr5-deploy/data5.js" if rnd == "5" else "rr6-deploy/data6.js",
                "mark_origin": row["mark origin"],
                "row_unit": row["row unit"],
                "land": row["land of panel"],
                "enemy": row["enemy id and name"],
                "attack": row["attack"],
                "mw1_outcome": row["MW1 outcome"],
                "in_dropped_tsv": "yes" if pid in dropped_still_ids else "no (AT1-3_m2_t1 absent from M5b)",
                "label_text": r5_labels[tid] if rnd == "5" else r6_labels[tid],
            })

    # 2a. Build /dev/shm/pef_mwl/data6.mwl.proposed.js (append one faceLines label per tile)
    d6_new = copy.deepcopy(d6)
    for tid, lbl in sorted(r6_labels.items()):
        idx, _ = d6_tiles_by_id[tid]
        d6_new["tiles"][idx]["faceLines"].append({"kind": "label", "text": lbl})

    # Deep-equal checks on data6
    for k in d6:
        if k != "tiles":
            assert d6[k] == d6_new[k], f"data6 top key {k} changed"
    changed_d6 = 0
    for t_old, t_new in zip(d6["tiles"], d6_new["tiles"]):
        if t_old["id"] in r6_labels:
            changed_d6 += 1
            for k in t_old:
                if k != "faceLines":
                    assert t_old[k] == t_new[k], f"data6 {t_old['id']}.{k} changed"
            assert t_new["faceLines"][:-1] == t_old["faceLines"]
            assert t_new["faceLines"][-1] == {"kind": "label", "text": r6_labels[t_old["id"]]}
        else:
            assert t_old == t_new, f"data6 untouched tile {t_old['id']} changed"
    assert changed_d6 == 18

    d6_out_path = SHM_OUT / "data6.mwl.proposed.js"
    d6_out_text = d6_pre + json.dumps(d6_new, ensure_ascii=False, separators=(",", ":")) + d6_suf
    d6_out_path.write_text(d6_out_text, encoding="utf-8")
    _, _, _, _, d6_rt = load_js_object(d6_out_path, "RR6_DATA")
    assert d6_rt == d6_new, "data6.mwl.proposed.js round-trip failed"

    # 2b. Build /dev/shm/pef_mwl/data5.mwl.proposed.js (append label to t["note"], which rr5-deploy/app.js renders)
    d5_new = copy.deepcopy(d5)
    for tid, lbl in sorted(r5_labels.items()):
        gi, si, ri, ti, _ = d5_tiles_by_id[tid]
        t_mut = d5_new["groups"][gi]["sheets"][si]["rows"][ri]["tiles"][ti]
        if t_mut["note"]:
            t_mut["note"] = t_mut["note"] + " " + lbl
        else:
            t_mut["note"] = lbl

    # Deep-equal checks on data5
    for k in d5:
        if k != "groups":
            assert d5[k] == d5_new[k], f"data5 top key {k} changed"
    changed_d5 = 0
    total_d5_tiles = 0
    for g_old, g_new in zip(d5["groups"], d5_new["groups"]):
        for k in g_old:
            if k != "sheets":
                assert g_old[k] == g_new[k]
        for s_old, s_new in zip(g_old["sheets"], g_new["sheets"]):
            for k in s_old:
                if k != "rows":
                    assert s_old[k] == s_new[k]
            for r_old, r_new in zip(s_old["rows"], s_new["rows"]):
                for k in r_old:
                    if k != "tiles":
                        assert r_old[k] == r_new[k]
                for t_old, t_new in zip(r_old["tiles"], r_new["tiles"]):
                    total_d5_tiles += 1
                    if t_old["id"] in r5_labels:
                        changed_d5 += 1
                        for k in t_old:
                            if k != "note":
                                assert t_old[k] == t_new[k], f"data5 {t_old['id']}.{k} changed"
                        expected = (t_old["note"] + " " + r5_labels[t_old["id"]]) if t_old["note"] else r5_labels[t_old["id"]]
                        assert t_new["note"] == expected
                    else:
                        assert t_old == t_new, f"data5 untouched tile {t_old['id']} changed"
    assert changed_d5 == 24

    d5_out_path = SHM_OUT / "data5.mwl.proposed.js"
    d5_out_text = d5_pre + json.dumps(d5_new, ensure_ascii=False, separators=(",", ":")) + d5_suf
    d5_out_path.write_text(d5_out_text, encoding="utf-8")
    _, _, _, _, d5_rt = load_js_object(d5_out_path, "RR5_DATA")
    assert d5_rt == d5_new, "data5.mwl.proposed.js round-trip failed"

    # 4. Run AT97-1 un-blend control proof
    at97_ctrl = run_at97_control()

    summary = {
        "list_b_total_rows": len(list_b),
        "list_b_by_round": dict(Counter(r["review round or set"] for r in list_b)),
        "list_b_by_origin_stills": dict(Counter(r["mark origin"] for r in list_b if r["review round or set"] in ("5", "6"))),
        "done_18_rows": len(done_rows),
        "preview_12_rows": len(preview_rows),
        "remaining_still_rows": len(rem_rows),
        "remaining_r5_rows": sum(1 for r in rem_rows if r["review round or set"] == "5"),
        "remaining_r6_rows": sum(1 for r in rem_rows if r["review round or set"] == "6"),
        "remaining_r6_painted": sum(1 for r in rem_rows if r["review round or set"] == "6" and r["mark origin"] == "painted"),
        "remaining_r6_coded": sum(1 for r in rem_rows if r["review round or set"] == "6" and r["mark origin"] == "coded"),
        "r5_tiles_labeled": changed_d5,
        "r5_tiles_total": total_d5_tiles,
        "r6_tiles_labeled": changed_d6,
        "r6_tiles_total": len(d6["tiles"]),
        "r6_tellkeys_labeled": 0,
        "r6_tellkeys_total": len(d6.get("tellKeys", {}).get("tiles", [])),
        "data6_base": {"path": str(D6_BASE), "bytes": D6_BASE.stat().st_size, "sha256": sha256_file(D6_BASE)},
        "data6_proposed": {"path": str(d6_out_path), "bytes": d6_out_path.stat().st_size, "sha256": sha256_file(d6_out_path)},
        "data5_base": {"path": str(D5_BASE), "bytes": D5_BASE.stat().st_size, "sha256": sha256_file(D5_BASE)},
        "data5_proposed": {"path": str(d5_out_path), "bytes": d5_out_path.stat().st_size, "sha256": sha256_file(d5_out_path)},
        "tsv": {"path": str(tsv_path), "bytes": tsv_path.stat().st_size, "sha256": sha256_file(tsv_path)},
        "r5_labels": r5_labels,
        "r6_labels": r6_labels,
        "at97_control": at97_ctrl,
    }
    (SHM_OUT / "mw_labels_summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps({k: v for k, v in summary.items() if k not in ("r5_labels", "r6_labels")}, indent=2))


if __name__ == "__main__":
    main()
