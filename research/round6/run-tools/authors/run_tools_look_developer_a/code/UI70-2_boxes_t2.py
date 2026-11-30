# look_developer_a, Round 6: UI70-2 take 2 boxes. Plates are one plate each (name and count inside); edges by r6/vprof.py at x 60/200/420/780/1130/1250.
import json, subprocess
def T(n, b, p=11): return {"name": n, "box": b, "dark": False, "min_pt": p}
def C(n, b): return {"name": n, "box": b}
R1, R2 = (147, 280), (621, 754)
B = {"device": "ipad", "controls": [C("BACK", [26, 26, 257, 97]),
     C("Borderland Keep", [40, *R1[:1], 357, R1[1]]), C("Blackwood Weald", [400, 138, 710, 290]), C("Blighted Mire", [757, R1[0], 1061, R1[1]]), C("Scorched Wastes", [1114, R1[0], 1417, R1[1]]),
     C("Highdawn Terrace", [43, R2[0], 350, R2[1]]), C("Gloaming Glade", [404, R2[0], 700, R2[1]]), C("Ashen Citadel", [750, R2[0], 1050, R2[1]]), C("Frostpeak Pass", [1103, R2[0], 1414, R2[1]])],
     "text": [T("BACK", [121, 43, 229, 79]), T("WORLD MAP", [617, 31, 1107, 93]),
     T("BORDERLAND (Borderland Keep)", [79, 160, 321, 196]), T("BLACKWOOD (Blackwood Weald)", [440, 160, 669, 196]), T("BLIGHTED (Blighted Mire)", [814, 160, 1007, 196]), T("SCORCHED (Scorched Wastes)", [1169, 160, 1371, 196]),
     T("HIGHDAWN (Highdawn Terrace)", [89, 631, 307, 667]), T("GLOAMING (Gloaming Glade)", [450, 631, 657, 667]), T("ASHEN (Ashen Citadel)", [836, 631, 964, 667]), T("FROSTPEAK (Frostpeak Pass)", [1150, 631, 1371, 667]),
     T("3/10", [154, 240, 243, 276]), T("0/10 Weald", [511, 240, 600, 276]), T("0/10 Mire", [869, 240, 957, 276]), T("0/10 Wastes", [1226, 240, 1311, 276]),
     T("0/10 Highdawn", [154, 714, 243, 750]), T("0/10 Gloaming", [511, 714, 600, 750]), T("0/10 Ashen", [857, 714, 946, 750]), T("0/10 Frostpeak", [1217, 714, 1304, 750]),
     T("Beat Castellan Vane", [433, 326, 683, 354]), T("Borderland Keep Level 10", [414, 364, 703, 389])]}
json.dump(B, open("r6/tests/boxes/UI70-2_t2.json", "w"), indent=1)
print(subprocess.run(["python3", "r6/tools/boxes6.py", "UI70-2_t2"], capture_output=True, text=True).stdout)
