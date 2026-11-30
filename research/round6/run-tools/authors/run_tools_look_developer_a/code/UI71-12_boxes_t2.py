import json, subprocess
W = "/home/user/workspace/r6/tests/boxes/"
def T(n, b, p=11): return {"name": n, "box": b, "dark": False, "min_pt": p}
def C(n, b): return {"name": n, "box": b}
def seals(L): return [C(f"Seal {i+1}", b) for i, b in enumerate(L)]
def run(name, B):
    json.dump(B, open(W + name + ".json", "w"), indent=1)
    print(subprocess.run(["python3", "r6/tools/boxes6.py", name], capture_output=True, text=True, cwd="/home/user/workspace").stdout.strip())
def L5(r):  # r maps name -> box
    return [T(k, v) for k, v in r]
# UI71-1 m3 t2, computer: controls listed only
S = [[121,769,232,876],[326,749,437,855],[540,744,651,850],[693,646,804,753],[489,581,602,685],[237,532,347,632],[247,392,355,489],[476,416,584,513],[715,381,823,477],[532,274,648,382]]
t = L5([("BACK",[148,102,242,132]),("BORDERLAND KEEP",[327,89,989,137]),("LEVEL 5",[1269,105,1529,158]),("Win the level before",[1269,165,1544,190]),("A weapon can be found",[1315,229,1602,255]),("on this level",[1315,261,1468,287]),
 ("FEATURED EVENT",[1213,323,1552,350]),("Crow Sweep",[1287,358,1479,387]),("BOSSES",[1303,424,1455,453]),("Powder-Badger",[1156,468,1366,494]),("3 30",[1540,468,1602,494]),("Battlement Gargoyle",[1156,510,1435,535]),("7 00",[1540,510,1602,535]),
 ("Dread Siege-Breaker Ogre",[1156,552,1484,577]),("10 00",[1529,552,1608,577]),("LENGTH 10 00",[1261,615,1511,642]),("FIRST CLEAR REWARD",[1189,679,1582,705]),("+200",[1406,729,1526,768])])
run("UI71-1_m3_t2", {"device": "computer", "controls": [C("BACK",[68,85,266,148])] + seals(S), "text": t})
# UI71-2 m2 t2, iPad. BACK = bright gold rim (vprof x=200, y=120): 50 84 285 155
S = [[62,836,177,946],[257,800,366,905],[471,800,587,911],[594,701,712,814],[400,617,536,746],[153,564,286,696],[139,419,269,546],[374,439,507,569],[600,396,731,529],[414,279,557,414]]
t = L5([("BACK",[150,103,254,139]),("BORDERLAND KEEP",[389,94,1107,149]),("LEVEL 3",[1046,269,1314,331]),("Cleared",[1139,364,1303,407]),("BOSSES",[1111,460,1250,497]),
 ("Siege-Breaker Ogre",[966,523,1264,557]),("3 30",[1331,523,1397,557]),("Fox Plunder-Rider",[966,569,1253,604]),("7 00",[1331,569,1396,604]),("Powder-Badger",[966,614,1214,650]),("10 00",[1311,614,1400,650]),
 ("LENGTH 10 00",[1054,693,1307,726]),("START",[1061,900,1303,964])])
run("UI71-2_m2_t2", {"device": "ipad", "controls": [C("BACK",[50,84,285,155]), C("START",[960,874,1400,996])] + seals(S), "text": t})
# UI71-2 m3 t2, iPad, locked (no START)
S = [[50,827,187,956],[245,793,378,917],[466,791,598,918],[584,692,724,823],[389,624,536,767],[150,557,297,700],[124,403,267,543],[361,436,503,579],[597,396,740,531],[407,260,557,407]]
t = L5([("BACK",[150,103,254,139]),("BORDERLAND KEEP",[389,94,1107,149]),("LEVEL 5",[1050,271,1314,326]),("Win the level before",[1079,333,1339,360]),("A weapon can be found",[1107,391,1389,417]),("on this level",[1107,423,1257,449]),
 ("FEATURED EVENT",[1017,486,1343,514]),("Crow Sweep",[1083,517,1279,549]),("BOSSES",[1111,577,1250,609]),("Powder-Badger",[964,619,1171,646]),("3 30",[1331,619,1397,646]),("Battlement Gargoyle",[964,659,1243,686]),("7 00",[1333,659,1396,686]),
 ("Dread Siege-Breaker Ogre",[964,699,1286,726]),("10 00",[1311,699,1403,726]),("LENGTH 10 00",[1054,760,1307,789]),("FIRST CLEAR REWARD",[993,821,1369,850]),("+200",[1203,864,1311,904])])
run("UI71-2_m3_t2", {"device": "ipad", "controls": [C("BACK",[50,84,285,155])] + seals(S), "text": t})
