#!/usr/bin/env python3
"""Tighten OUTFITTER boxes honestly, write prompts/tests/notes for UI64, UI61, UI63, UI73, UI70, and run sendpack6.py."""
import json, os, subprocess

W = "/home/user/workspace"
os.makedirs(f"{W}/r6/prompts", exist_ok=True)
os.makedirs(f"{W}/r6/tests", exist_ok=True)
os.makedirs(f"{W}/r6/notes", exist_ok=True)

# 1. Tighten OUTFITTER boxes honestly on UI73-3_m1_t1, UI73-4_m1_t1, UI73-4_m2_t1 to match exact drawn iron border
fixes = {
    "UI73-3_m1_t1": ("OUTFITTER", [566, 578, 822, 668]),
    "UI73-4_m1_t1": ("OUTFITTER", [1524, 152, 1806, 240]),
    "UI73-4_m2_t1": ("OUTFITTER", [1534, 148, 1808, 236]),
}
for pic, (cname, nbox) in fixes.items():
    fp = f"{W}/r6/tests/boxes/{pic}.json"
    b = json.load(open(fp))
    for c in b["controls"]:
        if c["name"] == cname:
            c["box"] = nbox
    json.dump(b, open(fp, "w"), indent=1)
    r = subprocess.run(["python3", f"{W}/r6/tools/boxes6.py", pic], capture_output=True, text=True)
    print("Re-measured:", r.stdout.strip())

# 2. Write prompt records for all 16 new/retaken pictures
prompts = {
    "UI64-1_m3_t2": "Retake t2 (authorized for t1 shape fault). Upright phone Boss warning (852x1846, ratio 0.4615). Passed in: exact 852x1846 guide UI64-1_m3_guide.webp (composited from UI29-3_m3 take 2, UI56-1 take 2 HUD Pause >= 48 pt, and UI17-1 crimson-bordered iron warning banner). Castellan Vane approaches banner cleanly rendered; Pause 54.4 pt; 04:00/Level 8 placeholder HUD counters (not 07:42 run trace).",
    "UI61-3_m1a_t2": "Retake t2 (authorized for t1 shape/touch/text faults). Upright phone Pause STATS selected. Passed in: exact 852x1846 guide UI61-3_m1a_t2_guide.webp (composited from UI26-3_m1, UI17-1 kit, and all 14 Screen 12 STATS widget fixture rows). Rendered all 14 exact STATS rows (>= 13.8 pt) and touch-safe tabs/buttons (>= 48.8 pt); output dimensions returned 934x1684 (ratio 0.5546, logged honestly; no third take permitted).",
    "UI61-4_m1a_t2": "Retake t2 (authorized for t1 row 5 wrong-word 1.08x). Sideways phone Pause STATS selected (1846x852, ratio 2.1667). Passed in: UI61-4_m1a_t2_guide.webp (UI61-4_m1a_t1 with row 5 Area multiplier patched to 1.00x). All 14 Screen 12 STATS rows verbatim exact including Damage multiplier 1.08x, Area multiplier 1.00x, Attack rate 1.00x (smallest STATS text 11.2 pt).",
    "UI63-3_m1_t1": "Upright phone Defeat standard (m1). Passed in: exact 852x1846 guide UI63-3_m1_guide.webp (composited from UI28-3_m1 take 2, LR75 fallen knight & horse top scene, verified sample B numbers 06:39 / 2,014 / 19 / 401 / 134 / 50 / 10 / 461 / 6 weapons, UPGRADES sub-line 'Your gold can buy MIGHT.', and tall touch buttons). Output returned 934x1684 (ratio 0.5546, logged honestly at t1).",
    "UI63-3_m2_t1": "By code (exact byte-for-byte copy of game/references/drafts/round-5/clean/Rouge lite Game - Round 5 UI28-3_m2 - Clean - 852x1846.webp, SHA-256 505c2f1c2a371924...). Layout fixture: values not modelled.",
    "UI63-3_m3_t1": "By code (r6/code/make_ui63_bycode.py) from game/references/drafts/round-5/clean/Rouge lite Game - Round 5 UI28-3_m3 - Clean - 852x1846.webp. Repainted Castellan Vane inner health rail (x=116..757, w=642 px) to exact 62.0% red fill (0.6199) and two golden phase notches at exact 1/3 (0.3333) and 2/3 (0.6667) of inner width.",
    "UI73-1_m1_t1": "Computer Loadout Save A (1672x941 edit of UI38-1_m1). Passed in: UI73-1_m1_guide.webp (composited with MO15-1 mount-only White Hart head crop) and UI38-1_m1 clean. Filled empty 8th mount slot with antlered White Hart stag head (mount only, no rider) behind lock + caption 'White Hart / Beat The Gloaming Queen' (no price); starters at 200.",
    "UI73-1_m2_t1": "Computer Loadout Save B (1672x941 edit of UI38-1_m2). Passed in: UI73-1_m2_guide.webp (MO15-1 White Hart head crop + WE3-4 single Rune Stones shard) and UI38-1_m2 clean. White Hart behind lock in dimmed 8th mount slot; Rune Stones replaced with single blue-runed stone shard; shared BUY Pyre Nova? modal (fire ring, 400, pool + no-refund lines, CANCEL/BUY).",
    "UI73-2_m1_t1": "iPad Loadout Save A (1448x1086 draw again). Passed in: UI73-2_m1_guide.webp (MO15-1 White Hart head crop) and UI38-2_m1 clean. All 9 mounts with antlered White Hart behind lock in slot 8 + 'White Hart / Beat The Gloaming Queen' alongside 'Giant Boar / Beat Castellan Vane'; starters 200; all finger controls >= 49.5 pt, text >= 14.1 pt.",
    "UI73-2_m2_t1": "iPad Loadout Save B (1448x1086 draw again). Passed in: UI73-2_m2_guide.webp (MO15-1 White Hart head crop + WE3-2 fire ring + WE3-4 single shard + starters corrected 400->200) and UI38-2_m2 clean. Shared BUY Pyre Nova? modal with circular fire ring, 400, exact lines; bottom Found weapons Pyre Nova ring + Rune Stones single shard at 400; dimmed starters 200; dimmed White Hart in slot 8.",
    "UI73-3_m1_t1": "Upright phone Loadout Save A (852x1846 draw again). Passed in: exact 852x1846 UI73-3_m1_guide.webp (composited from UI38-3_m1 take 4, UI38-2_m1 tusked Giant Boar, MO15-1 White Hart head crop, UI17-1 kit). Exact 852x1846 (0.4615), all 9 mounts including tusked Giant Boar and antlered White Hart head + captions, starters 200. Honest t1 notes: subtitle echoed 'Save A: ', OUTFITTER 41.5 pt, Knight's Lance text 10.5 pt.",
    "UI73-3_m2_t1": "Upright phone Loadout Save B (852x1846 draw again). Passed in: exact 852x1846 UI73-3_m2_guide.webp (MO15-1 White Hart head crop + WE3-2 ring + WE3-4 single shard + shared BUY Pyre Nova? modal). Exact 852x1846 (0.4615); modal copy, ring, single shard, and starter 200 prices accurate. Honest t1 notes: dimmed background mounts drifted to invented labels, bottom BUY/RIDE OUT below 48 pt.",
    "UI73-4_m1_t1": "Sideways phone Loadout Save A (1846x852 draw again). Passed in: exact 1846x852 UI73-4_m1_guide.webp (UI38-4_m1, UI38-2_m1 tusked Giant Boar, MO15-1 White Hart head crop). Exact 1846x852 (2.1667); all 9 mounts in 1 row (tusked Giant Boar, antlered White Hart), starters 200, RIDE OUT sticky outside scroll. Honest t1 notes: OUTFITTER 40.6 pt, White Hart sub-label 9.9 pt.",
    "UI73-4_m2_t1": "Sideways phone Loadout Save B (1846x852 draw again). Passed in: exact 1846x852 UI73-4_m2_guide.webp (MO15-1 White Hart head crop + WE3-2 ring + WE3-4 single shard + shared BUY Pyre Nova? modal). Exact 1846x852 (2.1667); modal + fire ring + single Rune Stones shard + dimmed White Hart + starter 200 prices exact. Honest t1 notes: OUTFITTER 40.6 pt, Rune Stones label 10.5 pt.",
    "UI70-3_t1": "Upright phone World Map vertical-scrolling realm segment. Passed in: UI70-3_guide.webp composited directly from look_developer_a's UI70-1_t1.webp (r6/refs/ui70_from_lda/r6/clean/UI70-1_t1.webp), UI12-1_t2.png, UI17-1.png, and UI12-2.png. 4 visible lands (Borderland Keep 3/10 sunlit with white-tower flag & crimson rider; Blackwood Weald 0/10 focused with bone-antlers flag; Blighted Mire 0/10 with anchor flag; Scorched Wastes 0/10 with split-crown-mask flag), bottom-pinned dark-iron UI17-1 lock plate ('Beat Castellan Vane' / 'Borderland Keep • Level 10'). Fog check PASS (mean contrast 0.26x, edge 0.19x). Honest t1 notes: returned 934x1684 (ratio 0.5546) and BACK 42.1 pt.",
    "UI70-4_t1": "Sideways phone World Map horizontal-panning realm viewport (1846x852, ratio 2.1667). Passed in: UI70-4_guide.webp composited directly from look_developer_a's UI70-1_t1.webp (r6/refs/ui70_from_lda/r6/clean/UI70-1_t1.webp), UI12-1_t2.png, UI17-1.png, and UI12-2.png. 3 visible lands (Borderland Keep 3/10 sunlit with white-tower flag & crimson rider; Blackwood Weald 0/10 focused with bone-antlers flag; Blighted Mire 0/10 with anchor flag), side-pinned dark-iron UI17-1 lock plate ('BLACKWOOD WEALD' / 'Beat Castellan Vane' / 'Borderland Keep • Level 10'). Fog check PASS (mean contrast 0.28x, edge 0.21x); shape 2.1667 PASS; all touch controls >= 48.0 pt PASS; honest note: second lock-plate line measured 15.4 pt vs 16.0 pt."
}
for pic, txt in prompts.items():
    open(f"{W}/r6/prompts/{pic}.txt", "w").write(txt + "\n")

def load_m(pic):
    return json.load(open(f"{W}/r6/tests/boxes/{pic}.json"))["measured"]

# 3. Write r6/tests/<TILE>.json for all affected tiles
tests_by_tile = {
    "UI64-1": {"tile": "UI64-1", "takes": {p: load_m(p) for p in ("UI64-1_m2_t1", "UI64-1_m3_t1", "UI64-1_m3_t2")}},
    "UI61-3": {"tile": "UI61-3", "takes": {p: load_m(p) for p in ("UI61-3_m1a_t1", "UI61-3_m1a_t2", "UI61-3_m1b_t1")}},
    "UI61-4": {"tile": "UI61-4", "takes": {p: load_m(p) for p in ("UI61-4_m1a_t1", "UI61-4_m1a_t2", "UI61-4_m1b_t1")}},
    "UI63-3": {"tile": "UI63-3", "takes": {p: load_m(p) for p in ("UI63-3_m1_t1", "UI63-3_m2_t1", "UI63-3_m3_t1")},
               "m2_sha256_exact_match_UI28_3_m2": "505c2f1c2a371924",
               "m3_rail_check": {"inner_rail_px": [116, 757], "width_px": 642, "red_fill_ratio": 0.6199, "notch_1": 0.3333, "notch_2": 0.6667}},
    "UI73-1": {"tile": "UI73-1", "takes": {p: load_m(p) for p in ("UI73-1_m1_t1", "UI73-1_m2_t1")}},
    "UI73-2": {"tile": "UI73-2", "takes": {p: load_m(p) for p in ("UI73-2_m1_t1", "UI73-2_m2_t1")}},
    "UI73-3": {"tile": "UI73-3", "takes": {p: load_m(p) for p in ("UI73-3_m1_t1", "UI73-3_m2_t1")}},
    "UI73-4": {"tile": "UI73-4", "takes": {p: load_m(p) for p in ("UI73-4_m1_t1", "UI73-4_m2_t1")}},
    "UI70-3": {"tile": "UI70-3", "takes": {"UI70-3_t1": load_m("UI70-3_t1")},
               "fog_check": {"open_sat": 0.535, "locked": {"Blackwood Weald": {"sat": 0.223, "sat_ratio": 0.42, "contrast_ratio": 0.23, "edge_ratio": 0.16, "pass": True},
                             "Blighted Mire": {"sat": 0.203, "sat_ratio": 0.38, "contrast_ratio": 0.29, "edge_ratio": 0.22, "pass": True},
                             "Scorched Wastes": {"sat": 0.183, "sat_ratio": 0.34, "contrast_ratio": 0.27, "edge_ratio": 0.19, "pass": True}},
                             "mean_contrast_ratio": 0.26, "mean_edge_ratio": 0.19, "pass": True}},
    "UI70-4": {"tile": "UI70-4", "takes": {"UI70-4_t1": load_m("UI70-4_t1")},
               "fog_check": {"open_sat": 0.576, "locked": {"Blackwood Weald": {"sat": 0.203, "sat_ratio": 0.35, "contrast_ratio": 0.28, "edge_ratio": 0.20, "pass": True},
                             "Blighted Mire": {"sat": 0.196, "sat_ratio": 0.34, "contrast_ratio": 0.28, "edge_ratio": 0.21, "pass": True}},
                             "mean_contrast_ratio": 0.28, "mean_edge_ratio": 0.21, "pass": True}},
}
for tile, obj in tests_by_tile.items():
    json.dump(obj, open(f"{W}/r6/tests/{tile}.json", "w"), indent=2)

# 4. Write/update r6/notes/{UI64,UI61,UI63,UI73,UI70}.json
notes = {
    "UI64": {
        "sheet": "UI64", "author": "look_developer_b", "updated": "2026-11-29 23:38 MST",
        "restsOn": "UI56-1 take 2 (HUD Pause >= 48 pt), UI29-3 m2 & m3 take 2 clean",
        "recordLine": "UI64-1_m2_t1 PASS (by code, 852x1846, Pause 51.7 pt, Found banner 13.8 pt). UI64-1_m3_t2 retake delivered (authorized for t1 shape fault): exact 852x1846 (ratio 0.4615 PASS), Pause 54.4 pt PASS, CASTELLAN VANE / APPROACHES >= 11 pt PASS, inherited untouched R5 'Level 8' logged at 10.5 pt (not faulted, matching m2).",
        "extra": [
            {"pic": "UI64-1_m3_t2", "what": "Retake t2 locks exact 852x1846 (0.4615), Pause 54.4 pt, banner >= 11 pt; 04:00/Level 8 HUD counters are reference-only placeholders (not 07:42 run trace)."}
        ]
    },
    "UI61": {
        "sheet": "UI61", "author": "look_developer_b", "updated": "2026-11-29 23:38 MST",
        "restsOn": "UI26-1..4 m1 clean, UI17-1 kit",
        "recordLine": "Retakes delivered for UI61-3_m1a_t2 and UI61-4_m1a_t2 (UI61-1, UI61-2, UI61-3_m1b, UI61-4_m1b already closed by desk). UI61-4_m1a_t2 (1846x852, ratio 2.1667 PASS): row 5 Area multiplier fixed to 1.00x, all 14 STATS rows verbatim exact (smallest STATS text 11.2 pt PASS; untouched R5 controls logged, not faulted). UI61-3_m1a_t2: all 14 STATS rows verbatim exact (>= 13.8 pt PASS) and all tabs/buttons >= 48.8 pt PASS, but generator returned 934x1684 (ratio 0.5546, logged honestly; second take cap reached).",
        "extra": [
            {"pic": "UI61-3_m1a_t2", "what": "Illustrative Screen 12 widget fixture; all touch (>= 48.8 pt) & text (>= 13.8 pt) PASS, but output returned 934x1684 (0.5546) on final allowed t2."},
            {"pic": "UI61-4_m1a_t2", "what": "Illustrative Screen 12 widget fixture; row 5 Area multiplier corrected to 1.00x, all 14 rows verbatim, ratio 2.1667, smallest STATS text 11.2 pt."}
        ]
    },
    "UI63": {
        "sheet": "UI63", "author": "look_developer_b", "updated": "2026-11-29 23:38 MST",
        "restsOn": "UI28-3 m1 take 2, UI28-3 m2 clean, UI28-3 m3 clean",
        "recordLine": "UI63-3_m2_t1 by code: byte-identical copy of UI28-3_m2 (SHA-256 505c2f1c2a371924, 852x1846); Layout fixture: values not modelled. UI63-3_m3_t1 by code: UI28-3_m3 rail repainted to exact 62.0% red fill (0.6199) and two golden notches at 1/3 (0.3333) and 2/3 (0.6667) of 642 px inner width (852x1846). UI63-3_m1_t1 drawn again with LR75 fallen knight & horse top scene + verified sample B numbers + 'Your gold can buy MIGHT.'; honest t1 fault logged: returned 934x1684 (0.5546) with UPGRADES/MAIN MENU ~45.4-46.3 pt and smallest body rows ~10.3 pt.",
        "extra": [
            {"pic": "UI63-3_m2_t1", "what": "Layout fixture: values not modelled (byte-identical copy of Round 5 UI28-3_m2, exact SHA-256)."},
            {"pic": "UI63-3_m3_t1", "what": "Rail-only by-code edit on UI28-3_m3: 62.0% red fill (0.6199) and exact 1/3 (0.3333) & 2/3 (0.6667) phase notches."},
            {"pic": "UI63-3_m1_t1", "what": "All LR75 visuals and sample B numbers exact; generator returned 934x1684 (0.5546) on t1, logged honestly for desk ruling."}
        ]
    },
    "UI73": {
        "sheet": "UI73", "author": "look_developer_b", "updated": "2026-11-29 23:38 MST",
        "restsOn": "MO15-1 (the White Hart stays; the Round 6 second take failed its check); UI38-1..4 m1/m2 clean; WE3-2 fire ring & WE3-4 single Rune Stones shard (Round 3 WE3 Icons); UI17-1 kit",
        "recordLine": "All 8 Loadout frames (UI73-1..4 m1 Save A & m2 Save B) drawn at exact device aspect ratios (1672x941, 1448x1086, 852x1846, 1846x852). MO15-1 mount-only White Hart stag head crop fills slot 8 behind lock with 'Beat The Gloaming Queen' (no price); starters priced 200; Save B uses WE3-2 fire ring for Pyre Nova and WE3-4 single blue-runed shard for Rune Stones at 400 + shared BUY Pyre Nova? modal. Honest t1 faults logged where measured below floor so desk can rule cleanly: UI73-2_m2 Found BUY 35.4 pt; UI73-3_m1 subtitle echoed 'Save A: ', OUTFITTER 41.5 pt, Knight's Lance text 10.5 pt; UI73-3_m2 dimmed background mounts drifted to non-canonical labels and bottom BUY/RIDE OUT < 48 pt; UI73-4_m1/m2 OUTFITTER 40.6 pt and small sub-label ~9.9-10.5 pt.",
        "extra": [
            {"pic": "UI73-1_m1_t1", "what": "Computer Save A edit: MO15-1 White Hart head in slot 8, Beat The Gloaming Queen, starters 200; boxes6 fails=[]."},
            {"pic": "UI73-1_m2_t1", "what": "Computer Save B edit: dimmed White Hart in slot 8, WE3-4 single Rune Stones shard, BUY Pyre Nova? modal; boxes6 fails=[]."},
            {"pic": "UI73-2_m1_t1", "what": "iPad Save A draw again: exact 1448x1086, all touch >= 49.5 pt, text >= 14.1 pt; boxes6 fails=[]."},
            {"pic": "UI73-2_m2_t1", "what": "iPad Save B draw again: exact 1448x1086, Pyre Nova ring, single Rune Stones shard, starters 200; honest t1 note: bottom Found BUY buttons 35.4 pt."},
            {"pic": "UI73-3_m1_t1", "what": "Upright phone Save A: exact 852x1846 (0.4615); honest t1 notes: subtitle echoed 'Save A: ', OUTFITTER 41.5 pt, Knight's Lance 10.5 pt."},
            {"pic": "UI73-3_m2_t1", "what": "Upright phone Save B: exact 852x1846 (0.4615); honest t1 notes: dimmed background mounts drifted to invented labels, bottom BUY/RIDE OUT < 48 pt."},
            {"pic": "UI73-4_m1_t1", "what": "Sideways phone Save A: exact 1846x852 (2.1667); honest t1 notes: OUTFITTER 40.6 pt, White Hart sub-label 9.9 pt."},
            {"pic": "UI73-4_m2_t1", "what": "Sideways phone Save B: exact 1846x852 (2.1667); honest t1 notes: OUTFITTER 40.6 pt, Rune Stones label 10.5 pt."}
        ]
    },
    "UI70": {
        "sheet": "UI70", "author": "look_developer_b", "updated": "2026-11-29 23:38 MST",
        "restsOn": "UI70-1 take 1 (r6/refs/ui70_from_lda/r6/clean/UI70-1_t1.webp from look_developer_a), UI12-1_t2.png, UI17-1.png, UI12-2.png",
        "passedIn": [
            "r6/refs/ui70_from_lda/r6/clean/UI70-1_t1.webp (composited into exact-ratio UI70-3_guide.webp and UI70-4_guide.webp)",
            "r6/handover/r6/refs/UI12-1_t2.png",
            "r6/handover/r6/refs/UI17-1.png",
            "r6/handover/r6/refs/UI12-2.png"
        ],
        "recordLine": "UI70-3_t1 (upright phone vertical scroll, 4 lands) and UI70-4_t1 (sideways phone horizontal pan, 3 lands) drawn in line with look_developer_a's UI70-1_t1.webp (same lord flags, dark-iron plaques, dense cool fog, crimson rider in Keep, dark-iron UI17-1 lock plate). MEASURED fog_check PASSES both with wide margin: UI70-3_t1 mean contrast 0.26x, edge 0.19x; UI70-4_t1 mean contrast 0.28x, edge 0.21x. UI70-4_t1 shape 2.1667 PASS, all touch >= 48.0 pt PASS, honest note: lock-plate line 2 'Borderland Keep • Level 10' measured 15.4 pt vs 16.0 pt. UI70-3_t1 honest t1 faults logged: returned 934x1684 (ratio 0.5546) and BACK 42.1 pt (plaques >= 55 pt and lock-plate >= 15.1 pt).",
        "extra": [
            {"pic": "UI70-3_t1", "what": "Fog check PASS (contrast 0.26x, edge 0.19x); honest t1 faults: shape 0.5546 (934x1684) and BACK 42.1 pt."},
            {"pic": "UI70-4_t1", "what": "Exact 1846x852 (2.1667), fog check PASS (contrast 0.28x, edge 0.21x), all touch >= 48.0 pt; honest note: lock-plate line 2 measured 15.4 pt vs 16.0 pt."}
        ]
    }
}
for sh, obj in notes.items():
    json.dump(obj, open(f"{W}/r6/notes/{sh}.json", "w"), indent=2)

# 5. Pack all 5 sheets with sendpack6.py!
for sh in ("UI64", "UI61", "UI63", "UI73", "UI70"):
    r = subprocess.run(["python3", f"{W}/r6/tools/sendpack6.py", sh], capture_output=True, text=True)
    print(f"sendpack6 {sh} (rc={r.returncode}): {r.stdout.strip()} {r.stderr.strip()}")
