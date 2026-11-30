import json, subprocess
W = "/home/user/workspace/r6/tests/boxes/"
def T(n, b, p=11): return {"name": n, "box": b, "dark": False, "min_pt": p}
def C(n, b): return {"name": n, "box": b}
def seals(L): return [C(f"Seal {i+1}", b) for i, b in enumerate(L)]
def run(name, B):
    json.dump(B, open(W + name + ".json", "w"), indent=1)
    print(subprocess.run(["python3", "r6/tools/boxes6.py", name], capture_output=True, text=True, cwd="/home/user/workspace").stdout.strip())
# m1
S1 = [[132,675,254,792],[353,644,477,762],[592,644,718,763],[772,573,904,700],[500,512,641,647],[238,466,379,600],[229,328,366,457],[483,366,616,497],[779,328,914,457],[555,224,693,357]]
t1 = [T("BACK",[186,78,345,138]),T("BORDERLAND KEEP",[483,78,1129,147]),T("LEVEL 4",[1393,86,1672,147]),T("FEATURED EVENT",[1350,172,1719,207]),T("Ring or wall",[1419,210,1652,253]),T("BOSSES",[1457,279,1616,319]),
      T("Brigand Quarrelmaster",[1293,324,1629,359]),T("3 30",[1698,324,1776,359]),T("Giant Battering Rammer",[1293,369,1650,405]),T("7 00",[1707,369,1776,405]),T("Battlement Gargoyle",[1293,414,1603,452]),T("10 00",[1695,414,1776,452]),
      T("LENGTH 10 00",[1410,491,1660,526]),T("FIRST CLEAR REWARD",[1341,548,1728,586]),T("+200",[1543,595,1669,647]),T("START",[1405,693,1664,767])]
run("UI71-4_m1_t2", {"device": "sideways", "controls": [C("BACK",[18,25,371,192]), C("START",[1281,672,1788,784])] + seals(S1), "text": t1})
# m2: panel text and START from t1 (checked on overlay r6/tmp/ov42.png), header and seals re-marked
o = json.load(open(W + "UI71-4_m2_t1.json"))
S2 = [[132,673,257,793],[352,641,477,761],[586,644,717,773],[770,570,908,697],[491,486,638,634],[233,453,383,590],[207,316,353,445],[434,345,569,479],[759,316,905,445],[529,207,681,333]]
txt = [T("BACK",[147,83,336,147]), T("BORDERLAND KEEP",[469,86,1112,147])] + [t for t in o["text"] if t["name"] not in ("BACK","BORDERLAND KEEP")]
run("UI71-4_m2_t2", {"device": "sideways", "controls": [C("BACK",[17,32,371,186])] + [c for c in o["controls"] if c["name"] == "START"] + seals(S2), "text": txt})
# m3: all re-marked (t1 was another shape)
S3 = [[121,664,262,802],[346,640,482,771],[582,639,723,772],[752,567,901,707],[486,491,634,638],[216,440,362,578],[221,298,359,431],[457,331,595,462],[779,302,917,431],[548,203,690,328]]
t3 = [T("BACK",[147,69,336,134]),T("BORDERLAND KEEP",[445,78,1083,141]),T("LEVEL 5",[1379,78,1693,141]),T("Win the level before",[1393,152,1724,181]),T("A weapon can be found",[1440,207,1772,236]),T("on this level",[1440,241,1612,271]),
      T("FEATURED EVENT",[1333,297,1729,331]),T("Crow Sweep",[1414,331,1650,366]),T("BOSSES",[1440,393,1617,428]),T("Powder-Badger",[1284,436,1517,466]),T("3 30",[1703,436,1772,466]),T("Battlement Gargoyle",[1284,479,1586,509]),T("7 00",[1703,479,1776,509]),
      T("Dread Siege-Breaker Ogre",[1284,521,1660,552]),T("10 00",[1690,521,1779,552]),T("LENGTH 10 00",[1367,579,1676,616]),T("FIRST CLEAR REWARD",[1297,638,1759,676]),T("+200",[1534,686,1702,745])]
run("UI71-4_m3_t2", {"device": "sideways", "controls": [C("BACK",[17,24,364,177])] + seals(S3), "text": t3})
# m4
o = json.load(open(W + "UI71-4_m4_t1.json"))
S4 = [[110,652,278,813],[337,627,497,777],[583,634,733,779],[765,550,922,700],[514,517,660,652],[259,469,409,607],[241,328,383,466],[500,362,638,503],[784,336,931,474],[517,259,655,388]]
txt = [T("BACK",[172,66,353,129]), T("BLACKWOOD WEALD",[500,83,1147,147])] + [t for t in o["text"] if t["name"] not in ("BACK","BLACKWOOD WEALD")]
run("UI71-4_m4_t2", {"device": "sideways", "controls": [C("BACK",[24,15,390,184])] + [c for c in o["controls"] if c["name"] == "START"] + seals(S4), "text": txt})
