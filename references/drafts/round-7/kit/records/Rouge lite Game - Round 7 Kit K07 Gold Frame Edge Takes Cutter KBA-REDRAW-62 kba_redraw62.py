#!/usr/bin/env python3
"""KBA-REDRAW-62. Independent edge counter and two cuts of a bound RGBA PNG.

The only PNG writes are the two named takes, outside game. Never run the
frozen cutter on an already cut RGBA file: import just the named read-only
checks. All other checks here read the candidate as cut, not as a raw sheet
or browser-composed art.
"""
import argparse
import csv
from decimal import Decimal
import hashlib
import io
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as ndi


IDENTITY = (96229, "ba3c92d051d8bea770a6ef17a914c819e99374b48df195a3e9ce57d312a5b909")
PRIOR = (98897, "f0198cf0f6e0240d2b02a28167e54ab2bcb7da65375addac11e1f6664c2b9a5c")
ARCHIVE = {
    "MEASURED.json": "c6d5b4d6c5a809873b4e993908d532da4cbbf7c8d450ebd2b913966f7fa79f2b",
    "R1.3c_t1_raw.png": "05da9d1f03440fc32350d96fdc7cdef69092b61002a1d96bb73c86f4599c0623",
    "scan/KBA cutter.tsv": "726c6b505356c13fcbf60fdaf3ad3da9cc219922b3842629594450913ddb172d",
    "scan/KBA scan.json": "b776fe2c507c243344c67f6dc3d0989bbdcaf7e58ecd8ba6e372d1fe87c102a3",
}
KEY = (251, 4, 250)  # R1.3c_t1 original measured key, not a resampled color guess.
BINS = ("passed", "fault", "not judged")
EDGES = ("top", "bottom", "left", "right")
CAPS = (39, 38, 39, 37)
NAMES = ("Rouge lite Game - K07 Gold Frame - Edge Take A - Clear Top Row.png",
         "Rouge lite Game - K07 Gold Frame - Edge Take B - Cut Top Row.png")
EDGE_RULE = ("One run is a contiguous interval on a single edge with alpha > 0. "
             "Flag three or more ink runs AND fewer than 60% as many ink pixels as on the next inward line "
             "of the same span. A wholly clear outer line with inward support passes; "
             "no inward ink support is not judged. Count whole edges and nine-slice runs separately.")


def must(test, why):
    if not test:
        raise ValueError(why)


def ident(b):
    return len(b), hashlib.sha256(b).hexdigest()


def canonical(png):
    with Image.open(io.BytesIO(png)) as im:
        must(im.format == "PNG" and im.mode == "RGBA", "expected a straight RGBA PNG")
        im.load()
        return np.array(im)


def one_line(a, offset):
    ink = np.asarray(a) > 0
    change = np.diff(np.r_[False, ink, False].astype(np.int8))
    runs = [[int(x) + offset, int(y) + offset] for x, y in
            zip(np.flatnonzero(change == 1), np.flatnonzero(change == -1))]
    n = int(np.count_nonzero(ink))
    must(n == sum(y - x for x, y in runs), "incomplete run inventory")
    return n, runs


def read_edge(outer, inner, lo=0, hi=None):
    hi = len(outer) if hi is None else hi
    must(len(outer) == len(inner) and 0 <= lo < hi <= len(outer), "invalid edge support")
    n, runs = one_line(outer[lo:hi], lo)
    m, inward = one_line(inner[lo:hi], lo)
    disposition = "not judged" if m == 0 else (
        "fault" if len(runs) >= 3 and n * 5 < m * 3 else "passed")
    return {"span_half_open": [lo, hi], "ink_px": n, "ink_runs": len(runs), "runs": runs,
            "inward_ink_px": m, "inward_ink_runs": len(inward), "inward_runs": inward,
            "ratio": n / m if m else None, "result": disposition}


def turned(q):
    return (q, q[::-1], q.transpose(1, 0, 2), q[:, ::-1].transpose(1, 0, 2))


def edge_checks(q, caps):
    l, t, r, b = caps
    H, W = q.shape[:2]
    rail_spans = ((l, W - r), (l, W - r), (t, H - b), (t, H - b))
    return {side: {"whole_edge": read_edge(z[0, :, 3], z[1, :, 3]),
                   "nine_slice_run": read_edge(z[0, :, 3], z[1, :, 3], *span)}
            for side, z, span in zip(EDGES, turned(q), rail_spans)}


def controls():
    inner = np.full(15, 255, np.uint8)
    fail = np.zeros(15, np.uint8)
    fail[[0, 2, 3, 5, 6, 9]] = [255, 255, 255, 1, 255, 255]
    planted = read_edge(fail, inner, 2, 13)
    must((planted["ink_px"], planted["ink_runs"], planted["inward_ink_px"], planted["runs"],
          planted["result"]) == (5, 3, 11, [[2, 4], [5, 7], [9, 10]], "fault"),
         "must fail, three dim/opaque planted runs and one cap position omitted")
    clean = read_edge(inner, inner, 2, 13)
    must((clean["ink_px"], clean["ink_runs"], clean["result"]) == (11, 1, "passed"),
         "must pass, solid body edge")
    cleared = read_edge(np.zeros_like(inner), inner, 2, 13)
    must((cleared["ink_px"], cleared["ink_runs"], cleared["result"]) == (0, 0, "passed"),
         "must pass, deliberately clear outer line before supported inner line")
    unknown = read_edge(np.zeros_like(inner), np.zeros_like(inner))
    must(unknown["result"] == "not judged", "no inward support is not a pass")
    exactly = read_edge(np.array([1, 0, 1, 0, 1]), np.ones(5))
    must(exactly["ratio"] == .6 and exactly["result"] == "passed", "strict ratio boundary")
    two = read_edge(np.array([1, 0, 0, 0, 1]), np.ones(5))
    must(two["ink_runs"] == 2 and two["result"] == "passed", "strict run boundary")
    q = np.tile(np.array([200, 80, 10, 255], np.uint8), (9, 15, 1))
    q[0, :, 3] = fail
    checked = edge_checks(q, (2, 2, 2, 2))
    must(checked["top"]["nine_slice_run"] == planted and all(
         checked[k]["nine_slice_run"]["result"] == "passed" for k in EDGES[1:]), "axis/side dispatch")
    for k, view in zip(("bottom","left","right"), (q[::-1], q.transpose(1,0,2), q[::-1].transpose(1,0,2))):
        must(edge_checks(view,(2,2,2,2))[k]["nine_slice_run"] == planted, f"planted {k} orientation")
    return {"must-pass clean": clean, "must-pass cleared": cleared, "must-fail planted": planted,
            "not-judged absent support": unknown, "boundary exactly 60%": exactly, "boundary two runs": two}


def cut_controls():
    layers = np.full((4, 7, 4), 255, np.uint8)
    layers[0, 1, :] = [23, 24, 25, 0]  # transparent RGB is still a channel value.
    a = layers.copy()
    a[0] = 0
    b = layers[1:].copy()
    must(cut_delta(layers, a, b)["A_outside_top_row_different_px"] == 0, "A control")
    must(cut_delta(layers, a, b)["B_mapped_different_px"] == 0, "B control")
    a[2, 2, 0] ^= 1
    b[1, 2, 3] ^= 1
    d = cut_delta(layers, a, b)
    must(d["A_outside_top_row_different_px"] == d["B_mapped_different_px"] == 1,
         "a retained one-code mutation in any channel must fail either cut")
    return {"exact_retained_control": 0, "planted_one_code_control_detected_px_A_B": [1, 1]}


def cut_delta(source, a, b):
    must(a.shape == source.shape and b.shape == source[1:].shape, "take shapes differ")
    a_diff = a != source
    b_diff = b != source[1:]
    return {"A_row0_is_zero_RGBA": bool(not np.any(a[0])),
            "A_all_different_px": int(np.count_nonzero(np.any(a_diff, axis=2))),
            "A_row0_different_by_channel": a_diff[0].sum(axis=0).tolist(),
            "A_outside_top_row_different_px": int(np.count_nonzero(np.any(a_diff[1:], axis=2))),
            "A_rows_1_to_end_px": int(np.prod(source[1:].shape[:2])),
            "B_mapped_different_px": int(np.count_nonzero(np.any(b_diff, axis=2))),
            "B_mapped_px": int(np.prod(b.shape[:2])),
            "B_mapping": "B(x,y) = attached(x,y+1), all four channels"}


def old_row(old, q, tools):
    must(q.shape == old.shape, "old paint grid")
    delta = np.any(old != q, axis=2)
    removed = (old[0, :, 3] > 0) & (q[0, :, 3] == 0)
    kept = q[0, :, 3] > 0
    def med(a):
        return np.median(a, axis=0).tolist()
    f0, f1 = fringe_masks(old, tools), fringe_masks(q, tools)
    return {"old_row0_px": int((old[0, :, 3] > 0).sum()), "cleared": int(removed.sum()),
            "still_present": int(kept.sum()), "row0_changed_pixels": int(delta[0].sum()),
            "elsewhere_changed_px": int(delta[1:].sum()),
            "all_removed_became_zero_RGBA": bool(not np.any(q[0, removed])),
            "unchanged_survivor_rgba": bool(np.array_equal(old[0, kept], q[0, kept])),
            "survivor_median_rgba": med(q[0, kept]), "removed_median_rgba": med(old[0, removed]),
            "under_survivor_median_rgba": med(q[1, kept]),
            "survivors_over_clear_x": np.flatnonzero(kept & (q[1,:,3] == 0)).tolist(),
            "resized_fringe_counts_original_paint_visible_dark_KG22": [int(m.sum()) for m in f0],
            "resized_fringe_mask_difference_px_vs_attached": [int(np.count_nonzero(a!=b)) for a,b in zip(f0,f1)],
            "interior_RGBA_hash": hashlib.sha256(q[1:].tobytes()).hexdigest()}


def historic_rows(folder):
    proven = {name:(folder/name).read_bytes() for name in ARCHIVE}
    for name in proven:
        must(ident(proven[name])[1] == ARCHIVE[name], f"original cut record bind: {name}")
    m = json.loads(proven["MEASURED.json"])
    s = json.loads(proven["scan/KBA scan.json"])
    must(len(s["parts"]) == 1 and tuple(s["parts"][0]["key"]) == KEY, "historical measured key")
    yield "pass", "original source and desk binds", {"sha256":ARCHIVE,"native_px":m["native_size"], "canvas_box":m["source_box"]}
    for rr in csv.DictReader(io.StringIO(proven["scan/KBA cutter.tsv"].decode()),delimiter="\t"):
        yield rr["verdict"], rr["check"], {"reading":rr["reading"],"threshold":rr["threshold"],"unit":rr["unit"]}
    for name, oldval in (("T2 raw key ground", s["ground"]),
                         ("T6 raw key margins",m["key_margins"]),
                         ("T6 native scale",m["native_scale_at_paint_height"]),
                         ("LONG conservative bands",m["long_rim_count_conservative"]),
                         ("LONG named phone run dimensions",m["phone_runs"]),
                         ("T4 actual run thirds",m["rail_thirds_dE"]),
                         ("T4 straight rail 24 px end/middle",m["straight_rail_24px_end_comparisons_dE"])):
        yield "pass",name,oldval


CASES = (
    ("27","Dread upright floor",3,[199,185.5,157.5,16],[597,557],[1070,605]),
    ("8.10.1.0","Turn Knight iPad LT",2,[847,1055.5,46.5,29],[1694,2111],[1787,2169]),
    ("8.11.1.0","Turn Knight iPad RT",2,[847,1124.5,46.5,29],[1694,2249],[1787,2307]),
    ("13","Abandon upright saved-run panel",3,[35,182.5,323,121],[105,548],[1074,911]),
    ("4","Abandon upright Resume-card panel",3,[25,229,343,340.5],[75,687],[1104,1709]),
    ("22.1.0","Pause upright Sunderlance slot",3,[49,486.5,83.5,83.5],[147,1460],[398,1710]),
)


def correction_rows(p59,p60):
    # Ancestor/device box placements are not browser reads. Only replay six
    # scalar edge positions from the already filed audit, not their rasters.
    by_id = dict()
    for path, digest, label in ((p59,"2758ec654e04cef97406d6092b0a39830d02e17e9ccea68973baf18479fb0c6e","59"),
                                (p60,"6fac6ce4cf4e5fca15a8bc9a50736dbe7b32467373b7e9851c55b614a377a374","60 A")):
        encoded = path.read_bytes()
        must(ident(encoded)[1] == digest, f"prior hand-in {label} hash")
        for line, row in enumerate(csv.DictReader(io.StringIO(encoded.decode()),delimiter="\t"),2):
            if row["key"].endswith(".device_edges_and_size"):
                key = row["key"].split("]")[0][6:]
                by_id[(key,label)] = (line,row["file"],json.loads(row["measured"]))
    for case,name,k,box,old_near,old_far in CASES:
        x,y,w,h = (Decimal(str(v)) for v in box)
        edge = lambda d:int(d + Decimal(".5")) * k
        near, far = [edge(x),edge(y)], [edge(x+w),edge(y+h)]
        for label in (("59","60 A") if case in {"13","4"} else ("59",)):
            line,file,rec = by_id[(case,label)]
            must(old_near == rec["origin_px"]["after_rounding"] and old_far == rec["far_edge_px"]["after_rounding"],
                 "old placement mismatch")
            laid = rec["size_px"]["of_the_lay"]
            extent = [hi-lo for lo,hi in zip(near,far)]
            yield (f"REDRAW-{label}",f"{name}: case {case}",{"record_line":line,"file":file,"scale":k,
                  "old_near_far":[old_near,old_far],"corrected_model_near_far":[near,far],
                  "old_extent_px":rec["size_px"]["between_the_rounded_edges"],"corrected_extent_px":extent,
                  "unchanged_scratch_raster_px":laid,"corrected_model_size_mismatch":extent!=laid})


def report_slices(q, caps):
    H, W = q.shape[:2]
    l, t, r, b = caps
    xs, ys = (0, l, W - r, W), (0, t, H - b, H)
    must(all(x < y for v in (xs, ys) for x, y in zip(v, v[1:])), "nonpositive slice")
    rows = (("TL", "top", "TR"), ("left", "middle", "right"), ("BL", "bottom", "BR"))
    boxes = dict()
    for j in range(3):
        for i in range(3):
            name = rows[j][i]
            piece = q[ys[j]:ys[j+1], xs[i]:xs[i+1]]
            boxes[name] = {"box": [xs[i], ys[j], xs[i+1], ys[j+1]],
                           "ink_px": int(np.count_nonzero(piece[..., 3])),
                           "rgba_sha256": hashlib.sha256(piece.tobytes()).hexdigest()}
    return {"LTRB": caps, "edge_pt": 9, "centre_px": [W-l-r, H-t-b], "regions": boxes,
            "whole_top_rows_clear": int(np.count_nonzero(~np.any(q[:t, :, 3] > 0, axis=1)))}


def depth_profile(rail):
    # P5 bands(): number of consecutive alpha >= 128 pixels from the first
    # alpha >= 128 in each column of the middle half, before the first gap.
    mid = rail[:, rail.shape[1]//4:3*rail.shape[1]//4, 3] >= 128
    depth, start = [], []
    for col in mid.T:
        hits = np.flatnonzero(col)
        if hits.size:
            i = int(hits[0])
            end = np.flatnonzero(~col[i:])
            if end.size:
                depth.append(int(end[0]))
                start.append(i)
    must(len(depth) <= mid.shape[1], "duplicate band reads")
    return (min(depth), float(np.median(depth)), max(depth)) if depth else None, start, mid.shape[1]


def color_values(run, lab):
    # P5 run thirds masks alpha >= 250. P5 additional 24-px window check
    # uses all RGB in the bound rail rectangle; retain that check separately.
    cs = lab(run[:, :, :3])
    masks = run[..., 3] >= 250
    groups = [z[m].mean(axis=0) if m.any() else None
              for z, m in zip(np.array_split(cs, 3, axis=1), np.array_split(masks, 3, axis=1))]
    thirds = (max(float(np.linalg.norm(groups[i] - groups[j])) for i, j in ((0, 1), (0, 2), (1, 2)))
              if all(g is not None for g in groups) else None)
    w = run.shape[1]
    ends = None
    if w >= 72:
        a, z, m = (x.mean(axis=(0, 1)) for x in (cs[:, :24], cs[:, -24:], cs[:, w//2-12:w//2+12]))
        ends = [float(np.linalg.norm(x)) for x in (a-m, z-m, a-z)]
    return thirds, ends, [int(x.sum()) for x in np.array_split(masks, 3, axis=1)]


def cutter_tools(r):
    must(ident((r/"kitcut7_r5.py").read_bytes())[1] ==
         "7371d0b2e234c653c3c2d9bfa4361d099d6a797fe8a1969ddbd7882687cdd744", "locked r5 read helper")
    must(ident((r/"kitcut7_rev5/frozen_rev4/kitchecks4.py").read_bytes())[1] ==
         "8f2607d17ff074523188a467c4de31adbb3b2a07e33ac7e9a75f198c3f2aafa9", "locked read helper")
    sys.dont_write_bytecode = True
    sys.path.insert(0, str(r))
    import kitcut7_r5 as frozen
    from kitchecks4 import lab, dark_candidates
    must(Path(frozen.__file__).resolve().parent == r, "wrong cutter import")
    return frozen, lab, dark_candidates


def read_only_controls(tools):
    f, lab, dark = tools
    q = np.full((8, 77, 4), [130, 80, 40, 255], np.uint8)
    q[0, 0, :3] = [255, 0, 255]
    q[0, 1, :3] = [32, 0, 32]
    q[0, 2] = [255, 0, 255, 0]
    must(int(((q[..., 3] > 0) & f.valid_key_hue(q[..., :3], KEY)).sum()) == 1, "visible key control")
    must(int(dark(q, KEY)[0].sum()) == 1, "dark key control")
    t = np.full((6, 90, 4), [96, 65, 20, 255], np.uint8)
    clean, clear, _ = color_values(t, lab)
    t[:, 60:, :3] = [165, 100, 25]
    step, ends, _ = color_values(t, lab)
    must(clean == 0 and max(clear) == 0 and step > 3 and max(ends) > 3, "T4 desk fixture")
    return {"bright_key_positive": 1, "dark_key_positive": 1, "T4_clean_dE": clean,
            "T4_clean_24px_dE": clear, "T4_planted_dE": step, "T4_planted_24px_dE": ends}


def fringe_masks(q, tools):
    f, lab, dark = tools
    bright = ((q[..., 3] > 0)&f.valid_key_hue(q[..., :3], KEY))
    short_dark, _, _ = dark(q, KEY)
    la = lab(q[..., :3])
    return bright, short_dark, short_dark & (np.hypot(la[..., 1], la[..., 2]) >= 8)


def cut_readings(q, caps, tools):
    f, lab, _ = tools
    rows = []
    H, W = q.shape[:2]

    def add(name, status, note, values=None, basis="MEASURED"):
        must(status in BINS, status)
        rows.append((basis, name, status, note, values))

    def key_info(mask):
        return {"px": int(mask.sum()), "row0_px": int(mask[0].sum()),
                "first_xy": [int(v) for v in np.argwhere(mask)[0][::-1]] if mask.any() else None,
                "key_RGB": KEY}
    for name, mask in zip(("3 Fringe: visible key hue, resized diagnostic",
                            "3 Fringe: dark visible key at contour, resized diagnostic",
                            "KG22 separately: dark contour at C* ≥ 8, resized diagnostic"), fringe_masks(q,tools)):
        add(name, "passed" if not mask.any() else "fault",
            "Same zero line applied as a diagnostic to this paint-sized raster; not a new verdict on the locked pre-resize cut",
            key_info(mask))
    for name in ("3 Fringe: locked visible pixels in key hue", "3 Fringe: locked dark visible key at contour"):
        add(name,"not judged","Locked stages judged the pre-resize keyed extraction, not any of these three paint-sized RGBA files.")

    alpha = q[..., 3]
    _, hard_count = ndi.label(alpha >= 128, structure=np.ones((3, 3)))
    islands, count = ndi.label(alpha > 0, structure=np.ones((3, 3)))
    sizes = np.bincount(islands.ravel())[1:]
    zero_lab, _ = ndi.label(alpha == 0, structure=ndi.generate_binary_structure(2, 1))
    external = set(map(int, np.unique(np.r_[zero_lab[0], zero_lab[-1], zero_lab[:, 0], zero_lab[:, -1]])))
    measured_hole = zero_lab[H//2, W//2]
    hole_body = (zero_lab == measured_hole) if measured_hole not in external and measured_hole else None
    bounds = None
    if hole_body is not None:
        y, x = np.where(hole_body)
        bounds = [int(x.min()), int(y.min()), int(x.max()+1), int(y.max()+1)]
    add("Cut: paint-grid body and hollow", "passed" if hard_count == 1 and bounds else "fault",
        "Supplemental geometry: one 8-connected alpha ≥128 body, and its exact-zero 4-connected centre must not reach an edge",
        {"alpha_128_components": int(hard_count), "well_bbox": bounds,
         "well_px": int(hole_body.sum()) if bounds else 0})
    add("Cut: paint-grid alpha-positive islands", "not judged",
        "A reading, not the original RGB mask connected-pieces test; no settled gate for islands on the resized paint grid",
        {"alpha_positive_components_all":int(count),"largest_px":int(sizes.max()),
         "smaller_components_total_px":int(sizes.sum()-sizes.max()),"smaller_components_largest_px":int(np.sort(sizes)[-2]) if count>1 else 0})

    l, t, r, b = caps
    spans = ((l, W-r), (l, W-r), (t, H-b), (t, H-b))
    details = {}
    for s, z, span in zip(EDGES, turned(q), spans):
        dep, start, cols = depth_profile(z)
        details[s] = {"depth_min_median_max": dep, "first_ink_min_max": [min(start), max(start)] if start else None,
                      "supported_middle_columns": len(start), "middle_columns": cols, "run_span": span}
        if dep is None or cols != len(start):
            add(f"T4 {s}: actual run thirds", "not judged", "missing contiguous band support", details[s])
            add(f"T4 {s}: straight rail 24 px end/middle", "not judged", "missing contiguous band support", details[s])
            continue
        # Use the historic full-depth rectangle from y=0, at the exact
        # source-run range in the effective nine-slice. Report support.
        band = z[:int(dep[1]), span[0]:span[1]]
        thirds, end, samples = color_values(band, lab)
        for test, values, vmax in (("actual run thirds", thirds, thirds),
                                   ("straight rail 24 px end/middle", end, max(end) if end else None)):
            add(f"T4 {s}: {test}", "not judged" if vmax is None else "passed" if vmax <= 3 else "fault",
                "CIE76 ≤3.0; third means use alpha ≥250, while the original 24 px window read used all RGB",
                {"dE":values, "max_dE":vmax, "solid_samples_by_third":samples, **details[s]})
    ds = [m["depth_min_median_max"][1] for m in details.values() if m["depth_min_median_max"] is not None]
    if len(ds) == 4:
        thick = max(ds)
        ratios = [W/thick, H/thick]
        add("LONG: conservative width/height in bands", "passed" if ratios[0]>=52.5 and ratios[1]>=23.5 else "fault",
            "Original P5 min width 52.5 and height 23.5 bands; same code basis on already-scaled cut",
            {"width_and_height_in_bands":ratios, "largest_median_actual_depth_px":thick, "by_side":details})
    else:
        add("LONG: conservative width/height in bands", "not judged", "at least one band depth unavailable")
    for w, h in ((1083, 288), (1083, 480)):
        add(f"LONG: named P5 {w}×{h} px one-run room", "passed" if W>=w and H>=h else "fault",
            "Only the original two named paint-grid boxes, no stretch or repeat needed by dimensions; no live extrema inferred",
            {"nominal_shortage_xy_px":[max(0,w-W),max(0,h-H)], "source_middle_px":[W-l-r,H-t-b]})
    add("LONG: later true shapes/extrema", "not judged", "This is not the separately ordered live draw. Actual screen bounds and band sampling not supplied.")
    verdict = f.ocr(q)
    add("6 Reading: OCR", {"pass":"passed","fail":"fault","fault":"fault","unknown":"not judged"}[verdict["verdict"].lower()],
        "Read with frozen OCR; absence of confirmed token is not proof of no letters or a new eye read.",
        {"confirmed":verdict.get("value"), "findings":verdict.get("details",{}).get("findings",[])})
    add("Stock 7 Size floor: keyed short side", "not judged",
        "Original 180 px test was on the keyed native source; current files are already scaled cuts, not keyed raw.",
        {"cut_short_side_px":min(W,H), "old_line_native_px":180})
    add("T6 native scale", "not judged",
        "The original native height and named paint height are not re-measured from these already scaled cuts. Under 1.5× alone is not a fail.",
        {"cut_height_px":H,"old_named_height_reading_px":480})
    add("T6 raw key margins", "not judged", "Already cut; no original keyed margins to measure in this file.")
    add("T2 raw key ground", "not judged", "No raw colored margin at >6 px around the subject in this file.")
    add("T2 matched exterior screen", "not judged", "No matched screen/ground pair or >2 px screen contour available; the native edge count is not this screen.")
    for n in ("1 Background (a): corner median spread","1 Background (a): 16 px frame p99 spread",
              "1 Background (b): asked hue band","2 Cut: connected pieces","2 Cut: piece touches canvas"):
        add(n,"not judged","Original check was on a raw keyed sheet, not on this pre-cut transparent PNG.")
    geo = report_slices(q, caps)
    support = all(v["ink_px"] for k,v in geo["regions"].items() if k != "middle")
    add("7 Slices: plan geometry and support", "passed" if support else "fault",
        "Nine positive cells; tested for positive-alpha support in four corners and four rails, without declaring color acceptance", geo)
    add("5 Mirror", "not judged", "The original stock wrapper recorded fixed input; no mirror adjudication in this order.")
    add("Check 8 formal eight slice exports", "not judged",
        "R1.3c had a fixed-input cutter receipt. This order delivers two whole RGBA PNGs and proves the given plan's slice boxes only; formal exports not run.")
    add("Check 11/KP42 cap joins and repeated top in a live layout", "not judged",
        "No independent 1:1 eye or bound composed screen in this order; the native edge fault is a different check.")
    for n in ("9 Way 1","10 Way 3","12 Selected tab"):
        add(n,"not judged","Historical stock wrapper marked this fixed-frame read not applicable; no new composing or tab is ordered.")
    return rows


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--prove", action="store_true", help="prove controls without opening target files")
    p.add_argument("--input", type=Path)
    p.add_argument("--prior-paint", type=Path)
    p.add_argument("--redraw59", type=Path, default=Path("/dev/shm/kba-matte/REDRAW-59/KBA-REDRAW-59 ROOT ONLY.tsv"))
    p.add_argument("--redraw60a", type=Path, default=Path("/dev/shm/kba-matte/REDRAW-60/A/KBA-REDRAW-60 ROOT ONLY A.tsv"))
    p.add_argument("--code", type=Path, default=Path("/home/user/workspace/r7"))
    p.add_argument("--out", type=Path)
    args = p.parse_args()
    fixture = controls()
    identity_control = cut_controls()
    tools = cutter_tools(args.code.resolve())
    more_controls = read_only_controls(tools)
    if args.prove:
        print(json.dumps({"edge_rule":EDGE_RULE, "edge":fixture, "cut":identity_control,
                          "frozen_read_checks":more_controls}, ensure_ascii=False))
        return
    must(args.input is not None and args.out is not None, "use --input and --out for production")
    out = args.out.resolve()
    must("game" not in out.parts and "approved" not in out.parts and out != args.input.resolve().parent,
         "use an outside scratch output folder")
    out.mkdir(parents=True, exist_ok=True)
    orig_bytes = args.input.read_bytes()
    must(ident(orig_bytes) == IDENTITY, "wrong attached image")
    q = canonical(orig_bytes)
    must(q.shape == (531,1191,4), "attached dimensions")

    # Counter is proved above. Read the attached file before making either take.
    initial_edges = edge_checks(q, CAPS)
    initial_top = [one_line(q[y,:,3], 0) for y in range(5)]
    a, b = q.copy(), q[1:].copy()
    a[0] = 0
    images = [("attached", args.input.name, orig_bytes, q, CAPS, initial_edges)]
    for letter, name, pixels, caps in zip("AB", NAMES, (a,b), (CAPS,(39,37,39,37))):
        dst = out/name
        if not dst.exists():
            im_bytes = io.BytesIO()
            Image.fromarray(pixels).save(im_bytes, "PNG", optimize=True)
            enc = im_bytes.getvalue()
            must(np.array_equal(canonical(enc),pixels), "PNG encode altered an RGBA sample")
            with dst.open("xb") as f:
                f.write(enc)
        round_trip = dst.read_bytes()
        saved = canonical(round_trip)
        must(np.array_equal(saved,pixels), f"existing take differs as decoded: {name}")
        images.append((letter, name, round_trip, saved, caps, edge_checks(saved,caps)))
    cut_proof = cut_delta(q, images[1][3], images[2][3])
    must(cut_proof["A_row0_is_zero_RGBA"] and not cut_proof["A_outside_top_row_different_px"] and
         not cut_proof["B_mapped_different_px"] and args.input.read_bytes() == orig_bytes, "identity proof or attached changed")
    cut_proof["retained_fringe_mask_diff_px_A_B"] = []
    ref = fringe_masks(q,tools)
    for pix in (images[1][3],images[2][3]):
        mask = fringe_masks(pix,tools)
        a = mask[0].shape == ref[0].shape
        delta = [int(np.count_nonzero(m[1:]!=n[1:] if a else m!=n[1:])) for m,n in zip(mask,ref)]
        cut_proof["retained_fringe_mask_diff_px_A_B"].append(delta)
    comparison = None
    if args.prior_paint is not None:
        earlier = args.prior_paint.read_bytes()
        must(ident(earlier) == PRIOR, "wrong landing 2 predecessor")
        comparison = old_row(canonical(earlier),q,tools)
    with (out/"KBA-REDRAW-62.tsv").open("w",newline="") as tsv:
        wri = csv.writer(tsv,delimiter="\t",lineterminator="\n")
        wri.writerow(("basis","file_or_control","check","result","reading","details"))
        def table(basis, file, name, result, note, detail):
            wri.writerow((basis,file,name,result,note,json.dumps(detail,ensure_ascii=False,separators=(",",":"))))
        for name,val in fixture.items():
            table("MEASURED","synthetic",name,val["result"],EDGE_RULE,val)
        table("MEASURED","synthetic","all-channel preservation controls","passed","No input files opened before controls",
              identity_control | more_controls)
        for tag,name,encoded,pix,caps,checks in images:
            n,h = ident(encoded)
            table("MEASURED",tag,"PNG bind","passed",name,{"bytes":n,"sha256":h,"size_px":pix.shape[:2][::-1],
                  "rgba_sha256":hashlib.sha256(pix.tobytes()).hexdigest(),"Pillow":Image.__version__})
            for side,val in checks.items():
                for region, d in val.items():
                    table("MEASURED",tag,f"Nine-slice edge line: {side} / {region}",d["result"],
                          f'{d["ink_px"]} ink px in {d["ink_runs"]} runs; next {d["inward_ink_px"]} px in {d["inward_ink_runs"]} runs',
                          d)
            if tag == "attached":
                table("MEASURED",tag,"top row depth cross-check",
                      "passed" if [(n,len(rs)) for n,rs in initial_top] == [(265,85),(1173,3),(1175,3),(1178,2),(1180,2)] else "fault",
                      "Cross-check attached top-row counts, on unaltered rows 0 through 4",
                      [{"y":y,"ink_px":n,"ink_runs":len(rs),"span_half_open":[rs[0][0],rs[-1][1]]}
                       for y,(n,rs) in enumerate(initial_top)])
            for basis,name2,result,note,values in cut_readings(pix,caps,tools):
                table(basis,tag,name2,result,note,values)
        table("MEASURED","A and B","RGBA retained-pixel proof","passed",
              "Compared lossless files read back; attached PNG bytes unchanged.",cut_proof)
        if comparison:
            table("MEASURED","landing 2 vs attached","historical row 0","",str(args.prior_paint),comparison)
            for verdict,name,value in historic_rows(args.prior_paint.parent):
                table("MEASURED","original keyed R1.3c cut record",name,
                      {"pass":"passed","not applicable":"not judged"}.get(verdict,verdict),
                      "Historical on the original raw/native stage only, not a new verdict for the three PNGs",value)
        else:
            table("UNKNOWN","landing 2 vs attached","historical row 0","not judged","Prior paint not supplied",None)
        for rec,name,det in correction_rows(args.redraw59,args.redraw60a):
            table("STATED",rec,name,"","Prior page-edge model corrected as instructed; unchanged scratch, actual browser UNKNOWN",det)
    concise = {tag:{side:{reg:[info[k] for k in ("ink_px","ink_runs","inward_ink_px","result")] for reg,info in detail.items()}
                    for side,detail in checks.items()} for tag,_,_,_,_,checks in images}
    print(json.dumps({"edges":concise,"proof":cut_proof,"historical":comparison},ensure_ascii=False))


if __name__ == "__main__":
    main()
