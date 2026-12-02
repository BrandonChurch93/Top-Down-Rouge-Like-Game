#!/usr/bin/env python3
"""KBA-REDRAW-60 B4–5: read the handed-over R5 Way 3 data, not the frozen cutter.

Run with the extracted c48d045 text/cuts/lays directory as RECORD and the four
source files selected by their stated SHA-256. Only --out is written. No
unkept lay is generated. The local mirrored-donor proof is supplementary to
Mail 26(g), which uses the handed-over float64 factor as the control input.
"""
import argparse
import csv
import hashlib
import io
import json
import re
from pathlib import Path

import numpy as np
from PIL import Image, features


MAIL = "Planner Mail 26:12–13"
RGBA = "RGBA"
QUESTIONS = (
    ("matched baseline", "For Mail 26:22, what exact RGBA raster or deterministic float-to-RGBA rule, including level, gain/clipping and alpha/support, do you intend for the grain-only seam baseline?"),
    ("local versus page", "Is matching at the pre-ink lay's local grid and phase sufficient for your seam baseline, with the layout's rounded/fractional page origin and clipping kept as separate support fields?"),
    ("unkept 17", "For the 17 listed calls, can we have their original JSON and hash-bound outputs, or the exact R5 tool and inputs to remake them and check against the record's hashes?"),
    ("tile preparation", "Can the next recipe state the RGB four-quadrant mirror and the quality-93 JPEG encode and decode before grey conversion, or bind the prepared tile as an input?"),
)


def must(ok, why):
    if not ok:
        raise ValueError(why)


def sha(b):
    return hashlib.sha256(b).hexdigest()


def rgba(b):
    with Image.open(io.BytesIO(b)) as im:
        return np.array(im.convert("RGBA"))


def wh(picture):
    return list(picture.shape[:2][::-1])


def row_field(painted, box, w, h):
    x0, y0, x1, y1 = box
    must(0 <= x0 < x1 <= painted.shape[1] and 0 <= y0 < y1 <= painted.shape[0],
         f"bad source crop {box}")
    src = painted[y0:y1, x0:x1]
    solid = src[:, :, 3] > 128
    rows = np.flatnonzero(solid.sum(axis=1) > 4)
    must(len(rows) > 0, "no eligible row: not a generated Way 3 run")
    cols = np.empty((len(src), 1, 4), dtype=np.float64)
    cols[:, 0, 3] = np.median(src[:, :, 3], axis=1)
    at = max(0, int(np.searchsorted(rows, 0, side="right")) - 1)
    for y in range(len(src)):
        if at + 1 < len(rows) and rows[at + 1] <= y:
            at += 1
        ref = rows[at]
        cols[y, 0, :3] = np.median(src[ref, solid[ref], :3], axis=0)
    col = Image.fromarray(cols.clip(0, 255).astype(np.uint8))
    return np.repeat(np.asarray(col.resize((1, h), Image.Resampling.LANCZOS)), w, axis=1)


def apply_grain(rgba_rows, gain):
    must(gain.shape == rgba_rows.shape[:2] and gain.dtype == np.dtype("float64") and
         np.isfinite(gain).all(), "not the aligned finite float64 grain grid")
    image = rgba_rows.copy()
    image[:, :, :3] = (image[:, :, :3] * gain[:, :, None]).clip(0, 255).astype(np.uint8)
    return image


def compare(actual, expected, scope, offset=(0, 0)):
    must(actual.shape == expected.shape and actual.shape[-1] == 4, "RGBA grid mismatch")
    must(actual.shape[:2] == scope.shape and scope.any(), "empty or wrong comparison scope")
    diff = np.abs(actual.astype(np.int16) - expected.astype(np.int16))
    max_in_px = diff.max(axis=2)
    eq = int((scope & (max_in_px == 0)).sum())
    one = int((scope & (max_in_px == 1)).sum())
    many = int((scope & (max_in_px >= 2)).sum())
    px = int(scope.sum())
    peak = int(diff[scope].max())
    must(px == eq + one + many, "disjoint px counts do not add up")
    where = dict()
    peak_px = 0
    if peak:
        y, x = np.argwhere(scope & (max_in_px == peak))[0]
        at = np.flatnonzero(diff[y, x] == peak)
        place = [int(x) + offset[0], int(y) + offset[1]]
        where = {"laid_xy": place, "channels": [RGBA[c] for c in at],
                 "actual_RGBA": actual[y, x].tolist(), "rebuild_RGBA": expected[y, x].tolist()}
        peak_px = int((scope & (max_in_px == peak)).sum())
    result = "not judged under (h)" if many else ("passes (g), one-code tolerance" if one else "passes (g), exactly")
    return dict(compared=px, equal=eq, off_one=one, off_two_plus=many, max_channel_difference=peak,
                first_peak=where or "none; all compared channels equal", px_at_peak=peak_px, result=result)


def controls():
    painted = np.full((4, 7, 4), [4, 6, 8, 255], dtype=np.uint8)
    painted[0, :4, 3] = 128
    painted[1, :, :3] = [[27, 38, 237], [28, 39, 238], [29, 40, 239], [30, 41, 240],
                          [31, 42, 241], [32, 43, 242], [33, 44, 243]]
    painted[2, :3, 3] = 0
    painted[3, :, :3] = [70, 81, 90]
    dims = [0, 0, 7, 4]
    rows = row_field(painted, dims, 5, 4)
    hand_rows = np.array([[30, 41, 240, 128], [30, 41, 240, 255],
                         [30, 41, 240, 255], [70, 81, 90, 255]], dtype=np.uint8)
    must(np.array_equal(rows, np.repeat(hand_rows[:, None, :], 5, axis=1)), "synthetic row medians")
    factor = np.broadcast_to(np.array([1, 0.5, 1, 1.5, 1], dtype=np.float64), (4, 5))
    known = np.array([
        [[30, 41, 240, 128], [15, 20, 120, 128], [30, 41, 240, 128], [45, 61, 255, 128], [30, 41, 240, 128]],
        [[30, 41, 240, 255], [15, 20, 120, 255], [30, 41, 240, 255], [45, 61, 255, 255], [30, 41, 240, 255]],
        [[30, 41, 240, 255], [15, 20, 120, 255], [30, 41, 240, 255], [45, 61, 255, 255], [30, 41, 240, 255]],
        [[70, 81, 90, 255], [35, 40, 45, 255], [70, 81, 90, 255], [105, 121, 135, 255], [70, 81, 90, 255]],
    ], dtype=np.uint8)
    rebuilt = apply_grain(rows, factor)
    scope = np.zeros((4, 5), bool)
    scope[:, 1:4] = True
    exact = compare(known, rebuilt, scope)
    one_px = known.copy()
    one_px[1, 1, [1, 2]] += 1
    one_px[0, 0, 0] += 30  # outside the support; never counted
    one = compare(one_px, rebuilt, scope)
    two_px = one_px.copy()
    two_px[2, 2, 3] -= 2
    two = compare(two_px, rebuilt, scope, (10, 4))
    must((exact["compared"], exact["equal"], exact["off_one"], exact["off_two_plus"]) == (12, 12, 0, 0)
         and exact["result"] == "passes (g), exactly", "synthetic exact")
    must((one["compared"], one["equal"], one["off_one"], one["off_two_plus"]) == (12, 11, 1, 0)
         and one["max_channel_difference"] == 1 and one["result"] == "passes (g), one-code tolerance",
         "synthetic two channels on one tolerated pixel")
    must((two["compared"], two["equal"], two["off_one"], two["off_two_plus"]) == (12, 10, 1, 1)
         and two["max_channel_difference"] == 2 and two["first_peak"]["laid_xy"] == [12, 6]
         and two["first_peak"]["channels"] == ["A"] and two["result"] == "not judged under (h)",
         "synthetic unsupported big difference ignored, supported alpha +2 not judged")
    return {"exact": exact, "one-code": one, "two-code": two}


def read_marked_rgba(base, meta, expected_name, expected_sha, expected_rgba):
    must(meta["file"] == expected_name and meta["sha256"] == expected_sha and
         meta["sha256_of_the_rgba_bytes"] == expected_rgba, f"TSV vs JSON {expected_name}")
    b = (base / expected_name).read_bytes()
    must(sha(b) == expected_sha, f"encoded bytes {expected_name}")
    arr = rgba(b)
    must(sha(arr.tobytes()) == expected_rgba and wh(arr) == meta["size_px"], f"decoded {expected_name}")
    return arr


def get_texture(path, meta):
    b = path.read_bytes()
    original = rgba(b)
    src = meta["source"]
    must(sha(b) == src["sha256"] and wh(original) == src["as_the_tool_reads_it"]["size_px"] and
         sha(original.tobytes()) == src["as_the_tool_reads_it"]["sha256_of_the_rgba_bytes"], str(path))
    base = original[:, :, :3]
    top = np.concatenate([base, base[:, ::-1]], axis=1)
    mir = np.concatenate([top, top[::-1]], axis=0)
    # The record names Kit.floor_tile() and its decoded hash, not the JPEG
    # save. This supplementary proof comes from an already-held compose copy;
    # accept its interpretation only if the disclosed tile hash repeats.
    b2 = io.BytesIO()
    Image.fromarray(mir).save(b2, format="JPEG", quality=93)
    b2.seek(0)
    with Image.open(b2) as tile:
        proof = tile.convert("RGBA")
        observed_tile_hash = sha(proof.tobytes())
        expect = meta["tile_the_tool_reads"]
        must(list(tile.size) == expect["size_px"] and observed_tile_hash == expect["sha256_of_the_rgba_bytes"],
             f"donor tile does not repeat for {path}")
        return np.asarray(tile.convert("L")), observed_tile_hash


def rebuild_grain(grey, w, h, k, recipe):
    orig_h, orig_w = grey.shape[0] // 2, grey.shape[1] // 2
    dpp = recipe["texture"]["px_per_pt"]
    cw, ch = max(1, round(w / k * dpp)), max(1, round(h / k * dpp))
    x0, y0 = max(0, (orig_w - cw) // 2), max(0, (orig_h - ch) // 2)
    must([cw, ch] == recipe["crop"]["size_px"] and [x0, y0] == recipe["crop"]["origin_px"],
         "donor crop geometry")
    sub = grey.take(np.arange(y0, y0 + ch), axis=0, mode="wrap")
    sub = sub.take(np.arange(x0, x0 + cw), axis=1, mode="wrap")
    res = np.asarray(Image.fromarray(sub).resize((w, h), Image.Resampling.LANCZOS), dtype=np.float64)
    return 1 + recipe["strength"] * (res / max(1.0, res.mean()) - 1)


def run_kept(directory, number, row, paints, textures, cached_tiles):
    key, stem, part = [row[k] for k in ("lay key", "files, stem", "piece (id in the tool)")]
    p = lambda head: Path(row[head + ": kept here as"]).name
    jf = directory / (stem + ".lay.json")
    j = json.loads(jf.read_bytes())
    must(j["part"] == part and j["kind"] == row["kind"] == "plate", key)
    must(j["tool"]["pillow"] == Image.__version__ and j["tool"]["numpy"] == np.__version__, "tool versions")
    tool_keys = (("compose_py_sha256", "compose.py SHA-256"), ("lay_py_sha256", "lay.py SHA-256"),
                 ("parts_json_sha256", "parts.json SHA-256"))
    must(all(j["tool"][a] == row[b] for a, b in tool_keys), "tool identities differ between JSON and TSV")
    must(j["tool"]["rules"] == {"file": "rules.json", "plate_run_from": "ends"} and not j["asked"]["seat"]
         and j["asked"]["slice_pt"] is None, "unexpected effective branch")
    left = j["asked"]
    w_pt, h_pt, k = map(float, [row["laid W pt"], row["laid H pt"], row["device scale, px per pt"]])
    must((left["w_pt"], left["h_pt"], left["device_px_per_pt"]) == (w_pt, h_pt, k), "call mismatch")
    m = j["map"]
    gen, = [s for s in m["segments"] if s.get("generated") and s["what"] == "run"]
    fl = gen["files"]
    x0, x1 = gen["x"]
    y0, y1 = gen["y"]
    w, h = x1 - x0, y1 - y0
    lay = read_marked_rgba(directory, j["lay"], p("the lay"),
                           row["the lay: SHA-256 of the file"], row["the lay: SHA-256 of its RGBA bytes"])
    row_art = read_marked_rgba(directory, fl["row_field"], p("Way 3 control (row field)"),
                               row["Way 3 control: SHA-256 of the file"], row["Way 3 control: SHA-256 of its RGBA bytes"])
    run_art = read_marked_rgba(directory, fl["run"], p("Way 3 run"),
                               row["Way 3 run: SHA-256 of the file"], row["Way 3 run: SHA-256 of its RGBA bytes"])
    g_meta = fl["grain"]
    g_bytes = (directory / p("Way 3 grain")).read_bytes()
    must(g_meta["file"] == p("Way 3 grain") and g_meta["sha256"] == row["Way 3 grain: SHA-256"] ==
         sha(g_bytes), "grain file identity")
    gain = np.load(io.BytesIO(g_bytes), allow_pickle=False)
    must(g_meta["dtype"] == gain.dtype.name == "float64" and
         g_meta["shape"] == list(gain.shape) == [h, w], "grain dtype or shape")
    kit_path = paints[part]
    kit_bytes = kit_path.read_bytes()
    src = j["source"]
    kit = rgba(kit_bytes)
    must(sha(kit_bytes) == src["sha256"] == row["kit picture SHA-256"] and
         wh(kit) == src["as_the_tool_reads_it"]["size_px"] and
         sha(kit.tobytes()) == src["as_the_tool_reads_it"]["sha256_of_the_rgba_bytes"], "painted source identity")
    scope = np.zeros((h, w), bool)
    spans = gen["spans_with_no_seam"]
    for a, b in spans:
        must(x0 <= a < b <= x1 and not scope[:, a - x0:b - x0].any(), f"bad seam-free span {a, b}")
        scope[:, a - x0:b - x0] = True
    must(m["raster_px"] == wh(lay) == [max(1, round(w_pt * k)), max(1, round(h_pt * k))]
         and scope.any() and 0 <= x0 < x1 <= lay.shape[1] and 0 <= y0 < y1 <= lay.shape[0], "whole lay support")
    actual = lay[y0:y1, x0:x1]
    field = row_field(kit, gen["source_box"], w, h)
    result = compare(actual, apply_grain(field, gain), scope, (x0, y0))
    donor = gen["recipe"]["texture"]
    did = donor["part"]
    d_path = textures[did]
    if did not in cached_tiles:
        cached_tiles[did] = get_texture(d_path, donor)
    grey, tile_sha = cached_tiles[did]
    must(tile_sha == donor["tile_the_tool_reads"]["sha256_of_the_rgba_bytes"], "tile varies unexpectedly")
    re_gain = rebuild_grain(grey, w, h, k, gen["recipe"])
    delta = np.abs(re_gain - gain)
    return {"where": f"k_lays.tsv:{number}; lays/{jf.name}", "key": key, "call": row["the call"],
            "rule": MAIL, "x_spans": spans, "y_span": [y0, y1], "source_box": gen["source_box"], **result,
            "row_field_full_run_match_px": int(np.count_nonzero(np.all(field == row_art, axis=2))),
            "cropped_lay_vs_run_export_match_px": int(np.count_nonzero(np.all(actual == run_art, axis=2))),
            "full_run_px": w * h,
            "painted_source_file": str(kit_path), "painted_source_sha256": src["sha256"],
            "donor_file": str(d_path), "donor_sha256": donor["source"]["sha256"],
            "read_tile_rgba_sha256": tile_sha, "grain_sha256": sha(g_bytes),
            "rebuilt_grain_values_exact_bits": int(np.count_nonzero(re_gain.view(np.uint64) == gain.view(np.uint64))),
            "grain_values": w * h, "grain_max_absolute_difference": float(delta.max()),
            "crop": gen["recipe"]["crop"], "strength": gen["recipe"]["strength"],
            "actual_alpha_min_max_on_support": [int(actual[..., 3][scope].min()), int(actual[..., 3][scope].max())],
            "tool_compose_sha256_stated": j["tool"]["compose_py_sha256"],
            "tool_lay_sha256_stated": j["tool"]["lay_py_sha256"],
            "same_as_verified_page_raster": "UNKNOWN; identity here is the pre-page lossless lay only"}


def missing(directory, number, row, seam_map, seen_paints, seen_donors):
    stem, key = row["files, stem"], row["lay key"]
    ends = (".lay.json", ".lay.webp", ".row_field.webp", ".run.webp", ".grain.npy")
    filenames = [stem + s for s in ends]
    keys = ("the lay: SHA-256 of the file", "Way 3 control: SHA-256 of the file",
            "Way 3 run: SHA-256 of the file", "Way 3 grain: SHA-256")
    must(all(not (directory / n).exists() for n in filenames) and
         all(re.fullmatch(r"[a-f0-9]{64}", row[k]) for k in keys), key)
    render_hashes = ["the lay: SHA-256 of its RGBA bytes", "Way 3 control: SHA-256 of its RGBA bytes",
                     "Way 3 run: SHA-256 of its RGBA bytes"]
    seams = seam_map[key]
    donor = row["Way 3 texture: part, picture, SHA-256"]
    must(row["kit picture SHA-256"] == seen_paints[row["piece (id in the tool)"]] and
         donor.rsplit(", ", 1)[-1] == seen_donors[donor.split(", ", 1)[0]],
         f"unkept input identity is not one of the held files: {key}")
    return {"where": f"k_lays.tsv:{number}", "key": key, "call": row["the call"], "run_size": row["Way 3 run: W by H px"],
            "first_case": row["the first of them (the matched case)"],
            "cap_seam_ledger": [[n, s["what"], s["at"]] for n, s in seams],
            "painted_source_sha256": row["kit picture SHA-256"], "painted_source_bound_in_kept_cases": True,
            "donor": donor, "donor_bound_in_kept_cases": True,
            "not_kept": filenames, "encoded_hashes": dict(zip(filenames, ["not stated"] + [row[k] for k in keys])),
            "rgba_hashes": dict(zip(filenames[1:4], [row[k] for k in render_hashes])),
            "recipe_text": row["Way 3 recipe (lay.py)"],
            "to_run": {"exact_compose_py": row["compose.py SHA-256"], "exact_lay_py": row["lay.py SHA-256"],
                       "exact_parts_json": row["parts.json SHA-256"], "versions": row["Pillow and numpy"],
                       "also": "Matching rules.json and other runtime inputs needed by the R5 call; same codecs when checking file-byte hashes."},
            "or_supply": "Original .lay.json (bounds and clean spans) plus the hash-matched lossless whole lay and three named Way 3 files.",
            "reading": "UNKNOWN; not run, no result under (g) or (h). An independent rebuild must not be its own reference."}


def terms(j):
    area = next(s for s in j["map"]["segments"] if s.get("generated"))
    r = area["recipe"]
    t = r["texture"]
    origin = r["crop"]
    return [
        ("grid", "named, lay-local", f'{j["convention"]}; {area["files"]["grain"]["shape"]} float64; {area["files"]["grain"]["what"]}'),
        ("transform", "named", r["row_field"] + "; " + r["field_light"]),
        ("donor", "named", t),
        ("sampler", "named (post-tile); tile encoding not named", j["sampler"] + "; " + area["sampler_of_the_row_field"]),
        ("gain", "named", r["blend"] + "; strength " + str(r["strength"]) + "; " + r["quantization"]),
        ("origin", "named locally; page origin not named in recipe", origin),
        ("alpha", "named for reconstruction; not specified on a separate baseline raster", r["row_field"] + "; " + r["blend"] + "; " + r["mask"]),
    ]


def rows(path):
    with path.open(newline="") as f:
        return list(enumerate(csv.DictReader(f, delimiter="\t"), 2))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("record", type=Path)
    for option in ("escape", "groove", "goldleaf", "iron", "out"):
        parser.add_argument("--" + option, type=Path, required=True)
    a = parser.parse_args()
    paints = {"bar.escape.track": a.escape, "bar.groove.track": a.groove}
    donors = {"fill.goldleaf": a.goldleaf, "floor.iron": a.iron}
    must(not a.out.resolve().is_relative_to(a.record.resolve()), "output must be outside source record")
    control = controls()
    whole_dir = a.record / "lays"
    records = [(n, v) for n, v in rows(a.record / "k_lays.tsv") if v["Way 3 recipe (lay.py)"]]
    wanted = {r["lay key"] for _, r in records}
    seam_map = {key: [] for key in wanted}
    for n, s in rows(a.record / "k_lay_seams.tsv"):
        if s["lay key"] in wanted:
            seam_map[s["lay key"]].append((n, s))
    cache = {}
    checked, waiting = [], []
    for n, row in records:
        if row["the lay: kept here as"].startswith("lays/"):
            checked.append(run_kept(whole_dir, n, row, paints, donors, cache))
        else:
            waiting.append((n, row))
    seen_paints = {q["key"].split("/")[0]: q["painted_source_sha256"] for q in checked}
    seen_donors = {k: sha(f.read_bytes()) for k, f in donors.items()}
    unkept = [missing(whole_dir, n, r, seam_map, seen_paints, seen_donors) for n, r in waiting]
    must(len(records) == 27 and len(checked) == 10 and len(unkept) == 17, "inventory changed")
    js = json.loads((whole_dir / (Path(checked[0]["where"].split("; ")[1]).name)).read_bytes())
    total = {k: sum(q[k] for q in checked) for k in (
        "compared", "equal", "off_one", "off_two_plus", "full_run_px", "row_field_full_run_match_px",
        "cropped_lay_vs_run_export_match_px", "grain_values", "rebuilt_grain_values_exact_bits")}
    total["largest_code_difference"] = max(q["max_channel_difference"] for q in checked)
    total["largest_abs_grain_difference"] = max(q["grain_max_absolute_difference"] for q in checked)
    total["kept"] = len(checked)
    total["unkept"] = len(unkept)
    with a.out.open("w", newline="") as f:
        wr = csv.writer(f, delimiter="\t", lineterminator="\n")
        wr.writerow(("status", "check", "case or term", "identity result", "compared px", "equal px",
                     "off one px", "off two or more px", "max channel delta", "place of first maximum",
                     "support and other details"))

        def dumped(d):
            return json.dumps(d, ensure_ascii=False, sort_keys=True, separators=(",", ":"))

        def count_row(kind, label, v):
            keys = ("result", "compared", "equal", "off_one", "off_two_plus", "max_channel_difference")
            wr.writerow(["MEASURED", kind, label, *(v[k] for k in keys), dumped(v["first_peak"]),
                         dumped({k: val for k, val in v.items() if k not in keys + ("first_peak",)})])

        def note(status, check, key, desc, details):
            wr.writerow((status, check, key, desc, "", "", "", "", "", "", dumped(details)))

        note("MEASURED", "runtime", "independent runner", "",
             {"Pillow": Image.__version__, "numpy": np.__version__, "libwebp": features.version("webp"),
              "libjpeg": features.version("jpg"), "basis": MAIL})
        for label, v in control.items():
            count_row("synthetic control before any record lay", label, v)
        for v in checked:
            count_row("whole lay against independent build", v["key"], v)
        note("MEASURED", "whole lay totals", "10 kept", "not an art pass", total)
        for term, named, quote in terms(js):
            note("STATED", "seven recipe terms", term, named, quote)
        note("UNKNOWN", "baseline", "separate matched grain-only RGBA", "not supplied or uniquely specified",
             "The row field has no grain. The float64 factor has no alpha or RGBA encoding. Neither is by itself a defined matched raster for the baseline pools in Mail 26:22.")
        note("MEASURED", "recipe dependency", "mirrored texture as read", "not the same as the plain mirror",
             "Exact local donors reproduce both decoded tile hashes via JPEG quality 93, and those decoded pixels reproduce all ten arrays bit for bit. The tile encoding step is outside the written recipe. This extra proof does not change the supplied-control check.")
        note("STATED", "scope", "page", "not the held lay", "The held lay is pre-ink and pre-glow. Fractional page origins and clipping are separate. No cap comparison or look is in this result.")
        for v in unkept:
            note("UNKNOWN", "unkept lay", v["key"], v["reading"], v)
        for key, question in QUESTIONS:
            note("UNKNOWN", "question for Planner", key, "", question)
    print(json.dumps({"totals": total, "kept": checked, "unkept": [v["key"] for v in unkept]}, ensure_ascii=False))


if __name__ == "__main__":
    main()
