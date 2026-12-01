#!/usr/bin/env python3
"""PEF-M0b-tiles (painter_ef): PROPOSAL ONLY.

Builds on top of painter_ab's /dev/shm/pab36/data6.final.proposed.js and
/dev/shm/pab36/LANDED.proposed.json to produce:
  - /dev/shm/pef_m0b/data6.m0b.proposed.js
  - /dev/shm/pef_m0b/LANDED.m0b.proposed.json

Touches NOTHING under game/ or rr6-deploy/.
Asserts deep equality on every other tile/key, byte-for-byte round-trip, and prints changed byte spans.
"""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

ROOT = Path("/home/user/workspace")
OUT_SHM = Path("/dev/shm/pef_m0b")
OUT_SHM.mkdir(parents=True, exist_ok=True)

DATA6_IN = Path("/dev/shm/pab36/data6.final.proposed.js")
DATA6_OUT = OUT_SHM / "data6.m0b.proposed.js"
LANDED_IN = Path("/dev/shm/pab36/LANDED.proposed.json")
LANDED_OUT = OUT_SHM / "LANDED.m0b.proposed.json"
M0B_DIR = ROOT / "r6/out/m5c/M0b_no_mark_regulars"


def sha256_file(p: Path) -> str:
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


PLATES = [
    {
        "tile": "AT94-4",
        "pic": "AT94-4_plate1_t2",
        "src_rel": "r6/out/m5c/M0b_no_mark_regulars/AT94-4_plate1_t2_M0.webp",
        "old_clean_rel": "r6/clean/AT94-4_plate1_t2.webp",
        "old_repo_rel": "clean/Rouge lite Game - Round 6 AT94-4_plate1 take 2 - Clean - 1227x667.webp",
        "new_repo_rel": "extra/M5c/Rouge lite Game - Round 6 AT94-4_plate1_t2 M5c no ground mark - By Code - 1227x667.webp",
        "old_page_img": "assets6/shown/AT94-4_plate1_t2.jpg",
        "new_page_img": "assets6/shown/AT94-4_plate1_t2_M0.webp",
        "new_code": "AT94-4_plate1_t2_M0",
        "new_stamp": "AT94-4 plate 1, take 2, by code (M0b, no ground mark)",
        "caption_extra": "no ground mark in the game",
        "face_line": "No ground mark in the game: regular Back Kick cone omitted by code (RULING-MARKS-WHO MW7, PEF-M0b).",
    },
    {
        "tile": "AT95-1",
        "pic": "AT95-1_plate1_t2",
        "src_rel": "r6/out/m5c/M0b_no_mark_regulars/AT95-1_plate1_t2_M0.webp",
        "old_clean_rel": "r6/clean/AT95-1_plate1_t2.webp",
        "old_repo_rel": "clean/Rouge lite Game - Round 6 AT95-1_plate1 take 2 - Clean - 2080x428.webp",
        "new_repo_rel": "extra/M5c/Rouge lite Game - Round 6 AT95-1_plate1_t2 M5c no ground mark - By Code - 2080x428.webp",
        "old_page_img": "assets6/shown/AT95-1_plate1_t2.jpg",
        "new_page_img": "assets6/shown/AT95-1_plate1_t2_M0.webp",
        "new_code": "AT95-1_plate1_t2_M0",
        "new_stamp": "AT95-1 plate 1, take 2, by code (M0b, no ground mark)",
        "caption_extra": "no ground mark in the game",
        "face_line": "No ground mark in the game: regular Shield Shove cone omitted by code (RULING-MARKS-WHO MW7, PEF-M0b).",
    },
    {
        "tile": "AT114-3",
        "pic": "AT114-3_plate1_t1",
        "src_rel": "r6/out/m5c/M0b_no_mark_regulars/AT114-3_plate1_t1_M0.webp",
        "old_clean_rel": "r6/clean/AT114-3_plate1_t1.webp",
        "old_repo_rel": "clean/Rouge lite Game - Round 6 AT114-3_plate1 - Clean - 1672x941.webp",
        "new_repo_rel": "extra/M5c/Rouge lite Game - Round 6 AT114-3_plate1_t1 M5c no ground mark - By Code - 1672x941.webp",
        "old_page_img": "assets6/shown/AT114-3_plate1_t1.jpg",
        "new_page_img": "assets6/shown/AT114-3_plate1_t1_M0.webp",
        "new_code": "AT114-3_plate1_t1_M0",
        "new_stamp": "AT114-3 plate 1, take 1, by code (M0b, no ground mark)",
        "caption_extra": "no ground mark in the game — the parent Single Bolt line is left out; the three Shatter Shard lines stay",
        "face_line": "No ground mark in the game: regular parent Single Bolt line omitted by code; the three Shatter Shard lines stay (RULING-MARKS-WHO MW4, MW7, PEF-M0b).",
    },
    {
        "tile": "AT115-1",
        "pic": "AT115-1_plate1_t1",
        "src_rel": "r6/out/m5c/M0b_no_mark_regulars/AT115-1_plate1_t1_M0.webp",
        "old_clean_rel": "r6/clean/AT115-1_plate1_t1.webp",
        "old_repo_rel": "clean/Rouge lite Game - Round 6 AT115-1_plate1 - Clean - 900x560.webp",
        "new_repo_rel": "extra/M5c/Rouge lite Game - Round 6 AT115-1_plate1_t1 M5c no ground mark - By Code - 900x560.webp",
        "old_page_img": "assets6/shown/AT115-1_plate1_t1.jpg",
        "new_page_img": "assets6/shown/AT115-1_plate1_t1_M0.webp",
        "new_code": "AT115-1_plate1_t1_M0",
        "new_stamp": "AT115-1 plate 1, take 1, by code (M0b, no ground mark)",
        "caption_extra": "no ground mark in the game — the regular's Single Bolt line is left out; the Glamour cue stays",
        "face_line": "No ground mark in the game: regular Single Bolt line omitted by code; the Glamour cue stays (RULING-MARKS-WHO MW7, PEF-M0b).",
    },
]


def load_js(p: Path):
    s = p.read_text(encoding="utf-8")
    i = s.index("=") + 1
    j = s.rstrip().rindex(";")
    pre, body, post = s[:i], s[i:j], s[j:]
    d = json.loads(body)
    assert json.dumps(d, ensure_ascii=False) == body, f"round-trip failed on input {p}"
    return s, pre, d, post


def main():
    # 1. Build data6.m0b.proposed.js on top of data6.final.proposed.js
    s0, pre, d0, post = load_js(DATA6_IN)
    d1 = json.loads(json.dumps(d0))
    by_tile = {p["tile"]: p for p in PLATES}

    touched = []
    for t in d1["tiles"]:
        if t["id"] in by_tile:
            spec = by_tile[t["id"]]
            assert len(t["extra"]) >= 1
            ex = t["extra"][0]
            assert ex["image"] == spec["old_page_img"], f"unexpected old image on {t['id']}: {ex['image']}"
            ex["image"] = spec["new_page_img"]
            ex["code"] = spec["new_code"]
            ex["stamp"] = spec["new_stamp"]
            ex["captionExtra"] = spec["caption_extra"]
            t["faceLines"].append({"kind": "label", "text": spec["face_line"]})
            touched.append(t["id"])

    assert sorted(touched) == sorted(by_tile.keys()), f"touched mismatch: {touched}"

    # Deep-equality assertions on every other tile and top-level key
    assert len(d0["tiles"]) == len(d1["tiles"])
    for x, y in zip(d0["tiles"], d1["tiles"]):
        if x["id"] in by_tile:
            changed_keys = sorted(k for k in set(x) | set(y) if x.get(k) != y.get(k))
            assert changed_keys == ["extra", "faceLines"], f"unexpected changed keys on {x['id']}: {changed_keys}"
            assert x["faceLines"] == y["faceLines"][:-1]
            assert len(x["extra"]) == len(y["extra"])
            if len(x["extra"]) > 1:
                assert x["extra"][1:] == y["extra"][1:]
        else:
            assert x == y, f"other tile changed: {x['id']}"
    assert {k: v for k, v in d0.items() if k != "tiles"} == {k: v for k, v in d1.items() if k != "tiles"}

    # Ensure no two exported image names collide on the page
    shown_names = [p["new_page_img"] for p in PLATES]
    assert len(shown_names) == len(set(shown_names))
    for name in shown_names:
        assert not (ROOT / "rr6-deploy" / name).exists(), f"destination already exists: {name}"

    out_js = pre + json.dumps(d1, ensure_ascii=False) + post
    assert json.dumps(json.loads(out_js[len(pre) : len(out_js) - len(post)]), ensure_ascii=False) == out_js[len(pre) : len(out_js) - len(post)]
    DATA6_OUT.write_text(out_js, encoding="utf-8")

    # Compute changed byte spans against data6.final.proposed.js
    b0, b1 = s0.encode("utf-8"), out_js.encode("utf-8")
    spans = []
    for x, y in zip(d0["tiles"], d1["tiles"]):
        if x != y:
            tx = json.dumps(x, ensure_ascii=False).encode("utf-8")
            ty = json.dumps(y, ensure_ascii=False).encode("utf-8")
            o0 = b0.index(tx)
            o1 = b1.index(ty)
            p = 0
            while tx[p] == ty[p]:
                p += 1
            s = 0
            while tx[-1 - s] == ty[-1 - s]:
                s += 1
            spans.append(("tiles", x["id"], o0 + p, o0 + len(tx) - s, o1 + p, o1 + len(ty) - s))

    # 2. Build LANDED.m0b.proposed.json on top of LANDED.proposed.json
    l_raw = LANDED_IN.read_text(encoding="utf-8")
    l0 = json.loads(l_raw)
    l1 = json.loads(l_raw)
    assert len(l0["m5c"]) == 14

    copy_list = []
    for spec in PLATES:
        src = ROOT / spec["src_rel"]
        old_clean = ROOT / spec["old_clean_rel"]
        old_repo = ROOT / "game/references/drafts/round-6" / spec["old_repo_rel"]
        assert src.exists(), f"missing {src}"
        assert old_clean.exists(), f"missing {old_clean}"
        src_sha = sha256_file(src)
        old_sha = sha256_file(old_clean)
        if old_repo.exists():
            assert sha256_file(old_repo) == old_sha, f"old sha mismatch for {spec['pic']}"
        l1["m5c"].append(
            {
                "tile": spec["tile"],
                "pic": spec["pic"],
                "kind": "b",
                "file": spec["new_repo_rel"],
                "sha256": src_sha,
                "old": spec["old_repo_rel"],
                "old_sha256": old_sha,
                "made_by": "painter_ef",
                "checked_by": ["pending: painter_cd (PCD16 part 2)", "pending: root"],
                "class_from": "CODED-NO-MARK.tsv (pcd14)",
                "caption_add": spec["caption_extra"],
                "landed_in": None,
            }
        )
        copy_list.append(
            {
                "pic": spec["pic"],
                "source": spec["src_rel"],
                "page_dest": "rr6-deploy/" + spec["new_page_img"],
                "repo_dest": "game/references/drafts/round-6/" + spec["new_repo_rel"],
                "bytes": src.stat().st_size,
                "sha256": src_sha,
                "old_sha256": old_sha,
            }
        )

    assert len(l1["m5c"]) == 18
    assert l1["m5c"][:14] == l0["m5c"]
    assert {k: v for k, v in l0.items() if k != "m5c"} == {k: v for k, v in l1.items() if k != "m5c"}

    # Preserve exact single-line compact JSON + trailing newline formatting of LANDED.proposed.json
    l_out = json.dumps(l1, ensure_ascii=False, separators=(",", ":")) + "\n"
    assert json.loads(l_out) == l1
    # Verify prefix before the new 4 rows is byte-identical to LANDED.proposed.json[:-3]
    assert l_out.startswith(l_raw[:-3]), "LANDED prefix changed unexpectedly"
    LANDED_OUT.write_text(l_out, encoding="utf-8")

    summary = {
        "data6_in": {"path": str(DATA6_IN), "bytes": len(b0), "sha256": hashlib.sha256(b0).hexdigest()},
        "data6_out": {"path": str(DATA6_OUT), "bytes": len(b1), "sha256": hashlib.sha256(b1).hexdigest()},
        "landed_in": {"path": str(LANDED_IN), "bytes": len(l_raw.encode("utf-8")), "sha256": hashlib.sha256(l_raw.encode("utf-8")).hexdigest(), "m5c_rows": len(l0["m5c"])},
        "landed_out": {"path": str(LANDED_OUT), "bytes": len(l_out.encode("utf-8")), "sha256": hashlib.sha256(l_out.encode("utf-8")).hexdigest(), "m5c_rows": len(l1["m5c"])},
        "changed_spans": [
            {"region": r[0], "tile": r[1], "base_bytes": [r[2], r[3]], "proposed_bytes": [r[4], r[5]]}
            for r in spans
        ],
        "copy_list": copy_list,
    }
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
