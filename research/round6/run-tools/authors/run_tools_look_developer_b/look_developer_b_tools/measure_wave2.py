#!/usr/bin/env python3
"""Run boxes6.py on all 16 newly built/retaken pictures + fog_check terrain metrics on UI70-3_t1 & UI70-4_t1."""
import json, os, subprocess, sys
import numpy as np
from PIL import Image

W = "/home/user/workspace"
BDIR = f"{W}/r6/tests/boxes"
os.makedirs(BDIR, exist_ok=True)

specs = [
    # 1. UI64-1_m3_t2 (upright phone 852x1846)
    {
        "pic": "UI64-1_m3_t2", "device": "phone",
        "controls": [
            {"name": "Pause", "box": [726, 48, 844, 166]},
        ],
        "text": [
            {"name": "Level 8", "box": [72, 66, 172, 102], "dark": False, "min_pt": 11.0},
            {"name": "84 / 100", "box": [222, 66, 338, 102], "dark": False, "min_pt": 11.0},
            {"name": "04:00", "box": [392, 54, 526, 100], "dark": False, "min_pt": 11.0},
            {"name": "CASTELLAN VANE", "box": [410, 198, 774, 238], "dark": False, "min_pt": 11.0},
            {"name": "APPROACHES", "box": [472, 238, 712, 272], "dark": False, "min_pt": 11.0},
        ]
    },
    # 2. UI61-3_m1a_t2 (upright phone — 934x1684 honest measurement!)
    {
        "pic": "UI61-3_m1a_t2", "device": "phone",
        "controls": [
            {"name": "BUILD tab", "box": [58, 224, 458, 344]},
            {"name": "STATS tab", "box": [476, 224, 876, 344]},
            {"name": "RESUME", "box": [60, 1192, 874, 1308]},
            {"name": "SETTINGS", "box": [60, 1332, 874, 1448]},
            {"name": "ABANDON RUN", "box": [60, 1472, 874, 1592]},
        ],
        "text": [
            {"name": "PAUSED", "box": [290, 148, 644, 212], "dark": False, "min_pt": 11.0},
            {"name": "Health", "box": [74, 376, 198, 412], "dark": False, "min_pt": 11.0},
            {"name": "Chest luck bonus", "box": [74, 776, 366, 816], "dark": False, "min_pt": 11.0},
            {"name": "0 percentage points", "box": [518, 776, 862, 816], "dark": False, "min_pt": 11.0},
            {"name": "Area multiplier", "box": [74, 608, 336, 646], "dark": False, "min_pt": 11.0},
            {"name": "1.00x", "box": [750, 608, 862, 646], "dark": False, "min_pt": 11.0},
        ]
    },
    # 3. UI61-4_m1a_t2 (sideways phone 1846x852, EDIT: STATS panel is changed, left/top R5 controls untouched)
    {
        "pic": "UI61-4_m1a_t2", "device": "sideways", "edit": True,
        "controls": [
            {"name": "BUILD tab", "box": [876, 250, 1184, 326], "changed": False},
            {"name": "STATS tab", "box": [1188, 250, 1476, 326], "changed": False},
            {"name": "RESUME", "box": [410, 384, 808, 468], "changed": False},
            {"name": "SETTINGS", "box": [410, 480, 808, 560], "changed": False},
            {"name": "RESTART", "box": [410, 572, 808, 650], "changed": False},
            {"name": "LEAVE", "box": [410, 664, 808, 742], "changed": False},
        ],
        "text": [
            {"name": "Health", "box": [892, 342, 996, 370], "dark": False, "min_pt": 11.0, "changed": True},
            {"name": "Area multiplier", "box": [892, 460, 1110, 488], "dark": False, "min_pt": 11.0, "changed": True},
            {"name": "Area 1.00x", "box": [1370, 460, 1456, 488], "dark": False, "min_pt": 11.0, "changed": True},
            {"name": "Chest luck bonus", "box": [892, 548, 1126, 576], "dark": False, "min_pt": 11.0, "changed": True},
            {"name": "0 percentage points", "box": [1188, 548, 1456, 576], "dark": False, "min_pt": 11.0, "changed": True},
            {"name": "Revives left", "box": [892, 720, 1054, 748], "dark": False, "min_pt": 11.0, "changed": True},
        ]
    },
    # 4. UI63-3_m1_t1 (upright phone — 934x1684 honest measurement!)
    {
        "pic": "UI63-3_m1_t1", "device": "phone",
        "controls": [
            {"name": "RETRY", "box": [92, 1226, 842, 1340]},
            {"name": "UPGRADES", "box": [92, 1358, 842, 1468]},
            {"name": "MAIN MENU", "box": [92, 1486, 842, 1594]},
        ],
        "text": [
            {"name": "TIME 06:39", "box": [356, 472, 756, 514], "dark": False, "min_pt": 11.0},
            {"name": "Gold kept", "box": [140, 696, 286, 728], "dark": False, "min_pt": 11.0},
            {"name": "Already in your purse", "box": [324, 854, 616, 886], "dark": False, "min_pt": 11.0},
            {"name": "Your gold can buy MIGHT.", "box": [274, 1420, 660, 1454], "dark": False, "min_pt": 11.0},
            {"name": "Greatsword", "box": [300, 944, 480, 976], "dark": False, "min_pt": 11.0},
        ]
    },
    # 5. UI63-3_m2_t1 (upright phone 852x1846, unchanged byte-copy of UI28-3_m2)
    {
        "pic": "UI63-3_m2_t1", "device": "phone", "edit": True,
        "controls": [
            {"name": "RETRY", "box": [84, 1506, 768, 1602], "changed": False},
            {"name": "UPGRADES", "box": [84, 1614, 768, 1690], "changed": False},
            {"name": "MAIN MENU", "box": [84, 1702, 768, 1776], "changed": False},
        ],
        "text": [
            {"name": "DEFEAT", "box": [216, 434, 636, 510], "dark": False, "min_pt": 11.0, "changed": False},
            {"name": "Already in your purse", "box": [126, 1110, 366, 1140], "dark": False, "min_pt": 11.0, "changed": False},
        ]
    },
    # 6. UI63-3_m3_t1 (upright phone 852x1846, rail-only by-code edit of UI28-3_m3)
    {
        "pic": "UI63-3_m3_t1", "device": "phone", "edit": True,
        "controls": [
            {"name": "RETRY", "box": [84, 1508, 768, 1602], "changed": False},
            {"name": "UPGRADES", "box": [84, 1612, 768, 1688], "changed": False},
            {"name": "MAIN MENU", "box": [84, 1700, 768, 1774], "changed": False},
        ],
        "text": [
            {"name": "Castellan Vane, Phase 2 of 3", "box": [144, 540, 708, 582], "dark": False, "min_pt": 11.0, "changed": False},
            {"name": "Already in your purse", "box": [124, 1106, 368, 1138], "dark": False, "min_pt": 11.0, "changed": False},
        ]
    },
    # 7. UI73-1_m1_t1 (computer 1672x941)
    {
        "pic": "UI73-1_m1_t1", "device": "computer", "edit": True,
        "controls": [
            {"name": "BACK", "box": [32, 48, 260, 124], "changed": False},
            {"name": "OUTFITTER", "box": [1380, 224, 1612, 294], "changed": False},
            {"name": "White Hart slot", "box": [1412, 378, 1516, 488], "changed": True},
            {"name": "RIDE OUT", "box": [1214, 808, 1648, 916], "changed": False},
        ],
        "text": [
            {"name": "White Hart", "box": [1346, 490, 1482, 514], "dark": False, "min_pt": 11.0, "changed": True},
            {"name": "Beat The Gloaming Queen", "box": [1286, 514, 1524, 538], "dark": False, "min_pt": 11.0, "changed": True},
            {"name": "Knight's Lance 200", "box": [1042, 690, 1198, 720], "dark": False, "min_pt": 11.0, "changed": True},
        ]
    },
    # 8. UI73-1_m2_t1 (computer 1672x941)
    {
        "pic": "UI73-1_m2_t1", "device": "computer", "edit": True,
        "controls": [
            {"name": "CANCEL", "box": [560, 592, 814, 670], "changed": True},
            {"name": "BUY modal", "box": [836, 586, 1122, 676], "changed": True},
            {"name": "Pyre Nova BUY", "box": [1114, 780, 1216, 822], "changed": True},
            {"name": "Rune Stones BUY", "box": [1474, 780, 1574, 822], "changed": True},
        ],
        "text": [
            {"name": "BUY Pyre Nova?", "box": [626, 228, 1064, 282], "dark": False, "min_pt": 11.0, "changed": True},
            {"name": "Adds to card choices", "box": [564, 474, 1112, 504], "dark": False, "min_pt": 11.0, "changed": True},
            {"name": "Weapons and looks", "box": [620, 538, 1054, 568], "dark": False, "min_pt": 11.0, "changed": True},
            {"name": "Rune Stones", "box": [1344, 746, 1488, 774], "dark": False, "min_pt": 11.0, "changed": True},
        ]
    },
    # 9. UI73-2_m1_t1 (iPad 1448x1086, 48 pt = 68 px!)
    {
        "pic": "UI73-2_m1_t1", "device": "ipad",
        "controls": [
            {"name": "BACK", "box": [40, 32, 236, 102]},
            {"name": "OUTFITTER", "box": [1138, 226, 1392, 298]},
            {"name": "Destrier", "box": [604, 384, 784, 518]},
            {"name": "Giant Boar", "box": [806, 384, 986, 514]},
            {"name": "White Hart", "box": [1084, 524, 1232, 640]},
            {"name": "Greatsword", "box": [562, 768, 766, 922]},
            {"name": "Knight's Lance", "box": [784, 768, 982, 922]},
            {"name": "RIDE OUT", "box": [882, 960, 1424, 1066]},
        ],
        "text": [
            {"name": "White Hart", "box": [1038, 646, 1192, 674], "dark": False, "min_pt": 11.0},
            {"name": "Beat The Gloaming Queen", "box": [964, 672, 1262, 698], "dark": False, "min_pt": 11.0},
            {"name": "No weapons revealed yet.", "box": [274, 1004, 588, 1040], "dark": False, "min_pt": 11.0},
        ]
    },
    # 10. UI73-2_m2_t1 (iPad 1448x1086, 48 pt = 68 px!)
    {
        "pic": "UI73-2_m2_t1", "device": "ipad",
        "controls": [
            {"name": "BACK", "box": [40, 32, 236, 102]},
            {"name": "OUTFITTER", "box": [1138, 226, 1392, 298]},
            {"name": "CANCEL", "box": [448, 676, 706, 756]},
            {"name": "BUY modal", "box": [732, 672, 1004, 762]},
            {"name": "Pyre Nova BUY", "box": [310, 1004, 414, 1054]},
            {"name": "Rune Stones BUY", "box": [726, 1004, 830, 1054]},
            {"name": "RIDE OUT", "box": [882, 960, 1424, 1066]},
        ],
        "text": [
            {"name": "BUY Pyre Nova?", "box": [502, 354, 944, 412], "dark": False, "min_pt": 11.0},
            {"name": "Adds to card choices", "box": [444, 578, 1004, 608], "dark": False, "min_pt": 11.0},
            {"name": "Weapons and looks", "box": [496, 624, 952, 654], "dark": False, "min_pt": 11.0},
            {"name": "Starter 200", "box": [878, 862, 952, 896], "dark": False, "min_pt": 11.0},
        ]
    },
    # 11. UI73-3_m1_t1 (upright phone 852x1846, 48 pt = 104 px!)
    {
        "pic": "UI73-3_m1_t1", "device": "phone",
        "controls": [
            {"name": "BACK", "box": [14, 14, 200, 120]},
            {"name": "OUTFITTER", "box": [566, 576, 822, 686]},
            {"name": "Destrier", "box": [32, 760, 182, 902]},
            {"name": "Giant Boar", "box": [196, 760, 344, 902]},
            {"name": "White Hart", "box": [438, 916, 590, 1056]},
            {"name": "Greatsword", "box": [30, 1204, 224, 1408]},
            {"name": "Knight's Lance", "box": [238, 1204, 424, 1408]},
            {"name": "RIDE OUT", "box": [22, 1690, 828, 1824]},
        ],
        "text": [
            {"name": "Giant Boar caption", "box": [50, 1064, 492, 1096], "dark": False, "min_pt": 11.0},
            {"name": "White Hart caption", "box": [50, 1096, 548, 1128], "dark": False, "min_pt": 11.0},
            {"name": "Knight's Lance", "box": [254, 1326, 412, 1356], "dark": False, "min_pt": 11.0},
            {"name": "No weapons revealed yet.", "box": [226, 1546, 626, 1582], "dark": False, "min_pt": 11.0},
        ]
    },
    # 12. UI73-3_m2_t1 (upright phone 852x1846, 48 pt = 104 px!)
    {
        "pic": "UI73-3_m2_t1", "device": "phone",
        "controls": [
            {"name": "BACK", "box": [14, 14, 206, 118]},
            {"name": "CANCEL", "box": [94, 1280, 418, 1388]},
            {"name": "BUY modal", "box": [438, 1280, 762, 1388]},
            {"name": "Pyre Nova BUY", "box": [294, 1646, 408, 1720]},
            {"name": "Rune Stones BUY", "box": [698, 1646, 812, 1720]},
            {"name": "RIDE OUT", "box": [22, 1756, 828, 1834]},
        ],
        "text": [
            {"name": "BUY Pyre Nova?", "box": [206, 988, 646, 1044], "dark": False, "min_pt": 11.0},
            {"name": "Adds to card choices", "box": [134, 1204, 718, 1236], "dark": False, "min_pt": 11.0},
            {"name": "Weapons and looks", "box": [190, 1240, 662, 1272], "dark": False, "min_pt": 11.0},
            {"name": "Knight's Lance 200", "box": [244, 1528, 414, 1560], "dark": False, "min_pt": 11.0},
        ]
    },
    # 13. UI73-4_m1_t1 (sideways phone 1846x852, 48 pt = 104 px!)
    {
        "pic": "UI73-4_m1_t1", "device": "sideways",
        "controls": [
            {"name": "BACK", "box": [20, 14, 250, 118]},
            {"name": "OUTFITTER", "box": [1524, 152, 1806, 254]},
            {"name": "Destrier", "box": [572, 322, 698, 438]},
            {"name": "Giant Boar", "box": [708, 322, 834, 438]},
            {"name": "White Hart", "box": [1518, 322, 1646, 438]},
            {"name": "Greatsword", "box": [572, 548, 868, 686]},
            {"name": "Knight's Lance", "box": [882, 548, 1176, 686]},
            {"name": "RIDE OUT", "box": [1434, 720, 1824, 834]},
        ],
        "text": [
            {"name": "MOUNT captions", "box": [712, 282, 1756, 314], "dark": False, "min_pt": 11.0},
            {"name": "White Hart", "box": [1524, 442, 1644, 468], "dark": False, "min_pt": 11.0},
            {"name": "No weapons revealed yet.", "box": [864, 762, 1212, 796], "dark": False, "min_pt": 11.0},
        ]
    },
    # 14. UI73-4_m2_t1 (sideways phone 1846x852, 48 pt = 104 px!)
    {
        "pic": "UI73-4_m2_t1", "device": "sideways",
        "controls": [
            {"name": "BACK", "box": [20, 14, 250, 118]},
            {"name": "OUTFITTER", "box": [1534, 148, 1808, 250]},
            {"name": "CANCEL", "box": [546, 542, 912, 658]},
            {"name": "BUY modal", "box": [938, 542, 1304, 658]},
            {"name": "Pyre Nova BUY", "box": [828, 728, 962, 832]},
            {"name": "Rune Stones BUY", "box": [1266, 728, 1404, 832]},
            {"name": "RIDE OUT", "box": [1432, 718, 1824, 834]},
        ],
        "text": [
            {"name": "BUY Pyre Nova?", "box": [704, 174, 1146, 232], "dark": False, "min_pt": 11.0},
            {"name": "Adds to card choices", "box": [590, 444, 1262, 478], "dark": False, "min_pt": 11.0},
            {"name": "Weapons and looks", "box": [650, 484, 1200, 518], "dark": False, "min_pt": 11.0},
            {"name": "Rune Stones", "box": [1100, 742, 1252, 772], "dark": False, "min_pt": 11.0},
        ]
    },
    # 15. UI70-3_t1 (upright phone — 934x1684 honest measurement!)
    {
        "pic": "UI70-3_t1", "device": "phone",
        "controls": [
            {"name": "BACK", "box": [12, 12, 234, 112]},
            {"name": "BORDERLAND KEEP plaque", "box": [154, 130, 776, 258]},
            {"name": "BLACKWOOD WEALD plaque", "box": [140, 504, 792, 636]},
            {"name": "BLIGHTED MIRE plaque", "box": [144, 842, 788, 966]},
            {"name": "SCORCHED WASTES plaque", "box": [144, 1148, 788, 1272]},
        ],
        "text": [
            {"name": "BORDERLAND KEEP", "box": [230, 150, 704, 192], "dark": False, "min_pt": 11.0},
            {"name": "3/10", "box": [416, 210, 514, 246], "dark": False, "min_pt": 11.0},
            {"name": "Beat Castellan Vane", "box": [174, 1510, 758, 1564], "dark": False, "min_pt": 16.0},
            {"name": "Borderland Keep • Level 10", "box": [152, 1574, 780, 1622], "dark": False, "min_pt": 16.0},
        ]
    },
    # 16. UI70-4_t1 (sideways phone 1846x852, 48 pt = 104 px!)
    {
        "pic": "UI70-4_t1", "device": "sideways",
        "controls": [
            {"name": "BACK", "box": [14, 14, 286, 118]},
            {"name": "BORDERLAND KEEP plaque", "box": [18, 152, 444, 286]},
            {"name": "BLACKWOOD WEALD plaque", "box": [458, 152, 896, 290]},
            {"name": "BLIGHTED MIRE plaque", "box": [916, 152, 1344, 286]},
        ],
        "text": [
            {"name": "BORDERLAND KEEP", "box": [44, 180, 418, 218], "dark": False, "min_pt": 11.0},
            {"name": "3/10", "box": [182, 238, 278, 272], "dark": False, "min_pt": 11.0},
            {"name": "Beat Castellan Vane", "box": [1394, 376, 1812, 424], "dark": False, "min_pt": 16.0},
            {"name": "Borderland Keep • Level 10", "box": [1390, 466, 1818, 506], "dark": False, "min_pt": 16.0},
        ]
    },
]

for sp in specs:
    pic = sp["pic"]
    p_in = f"{BDIR}/{pic}.json"
    obj = {"device": sp["device"], "controls": sp["controls"], "text": sp["text"]}
    if sp.get("edit"):
        obj["edit"] = True
    open(p_in, "w").write(json.dumps(obj, indent=2))
    out = subprocess.run(["python3", f"{W}/r6/tools/boxes6.py", pic], capture_output=True, text=True)
    m = json.load(open(p_in)).get("measured", {})
    fails = m.get("fails", ["ERR"])
    sh = m.get("shape", {})
    min_t = min((min(t["pt"]) for t in m.get("touch", [])), default=0)
    min_tx = min((tx["type_pt"] for tx in m.get("text", [])), default=0)
    print(f"{pic:15s}: ratio={sh.get('ratio')} ({'OK' if sh.get('pass') else 'FAIL'})  minTouch={min_t:.1f}pt  minType={min_tx:.1f}pt  fails={fails}")

# Also run fog_check terrain_metrics directly on UI70-3_t1 and UI70-4_t1!
sys.path.insert(0, f"{W}/game/research/round6/tools")
import fog_check

def check_fog(pic, open_box, locked_boxes):
    rgb = np.array(Image.open(f"{W}/r6/clean/{pic}.webp").convert("RGB"))
    om = fog_check.terrain_metrics(rgb, open_box)
    print(f"\n=== FOG CHECK {pic} ===")
    print(f"  OPEN   Keep: sat={om['sat']:.3f}, contrast={om['contrast']:.4f}, edge={om['edge']:.4f}")
    sats, cons, edgs = [], [], []
    all_ok = True
    for nm, bx in locked_boxes:
        lm = fog_check.terrain_metrics(rgb, bx)
        sr = lm["sat"] / om["sat"]
        cr = lm["contrast"] / om["contrast"]
        er = lm["edge"] / om["edge"]
        ok = (sr <= 0.45 and lm["sat"] <= 0.24 and cr <= 0.78 and er <= 0.75)
        all_ok = all_ok and ok
        sats.append(sr); cons.append(cr); edgs.append(er)
        print(f"  LOCKED {nm:15s}: sat={lm['sat']:.3f} ({sr:.2f}x), contrast={cr:.2f}x, edge={er:.2f}x -> {'PASS' if ok else 'FAIL'}")
    mc, me = float(np.mean(cons)), float(np.mean(edgs))
    mean_ok = (mc <= 0.65 and me <= 0.60)
    print(f"  MEANS: contrast={mc:.2f}x (<=0.65), edge={me:.2f}x (<=0.60) -> {'PASS' if (all_ok and mean_ok) else 'FAIL'}")

check_fog("UI70-3_t1",
    (0.02, 0.14, 0.96, 0.30),
    [("Blackwood Weald", (0.04, 0.37, 0.96, 0.49)),
     ("Blighted Mire",   (0.04, 0.57, 0.96, 0.67)),
     ("Scorched Wastes", (0.04, 0.75, 0.96, 0.86))])

check_fog("UI70-4_t1",
    (0.01, 0.32, 0.24, 0.94),
    [("Blackwood Weald", (0.26, 0.34, 0.49, 0.93)),
     ("Blighted Mire",   (0.51, 0.34, 0.73, 0.93))])
