# look_developer_a, Round 6: fog on the UI71 take-2 pictures, plus the R5 controls on the same boxes. Adds to r6/fog/results_UI71.json.
import json, sys, shlex
sys.path.insert(0, "/home/user/workspace/r6"); sys.argv = ["x"]
import fogbox
R = json.load(open("/home/user/workspace/r6/fog/results_UI71.json"))
jobs = [("UI71-1_m3_t2", "UI36-1", "r6/clean/UI71-1_m3_t2.webp", None),
        ("UI71-2_m2_t2", "UI36-2", "r6/clean/UI71-2_m2_t2.webp", None), ("UI71-2_m3_t2", "UI36-2", "r6/clean/UI71-2_m3_t2.webp", None),
        ("UI71-4_m1_t2", "UI36-4", "r6/clean/UI71-4_m1_t2.webp", None), ("UI71-4_m2_t2", "UI36-4", "r6/clean/UI71-4_m2_t2.webp", None), ("UI71-4_m3_t2", "UI36-4", "r6/clean/UI71-4_m3_t2.webp", None),
        ("UI71-3_m1_t2", "UI71-3t2", "r6/clean/UI71-3_m1_c_t2.webp", "R5:UI36-3_m1@UI71-3t2"), ("UI71-3_m2_t2", "UI71-3t2_m2", "r6/clean/UI71-3_m2_c_t2.webp", "R5:UI36-3_m2@UI71-3t2_m2"),
        ("UI71-3_m3_t2", "UI71-3t2", "r6/clean/UI71-3_m3_c_t2.webp", "R5:UI36-3_m3@UI71-3t2")]
for key, bs, img, ctl in jobs:
    ov = f"r6/fog/{key}_boxes.jpg"
    res = fogbox.run(bs, "/home/user/workspace/" + img, "/home/user/workspace/" + ov); res["image"] = img
    R[key] = dict(cmd=f"python3 r6/fogbox.py {bs} {img} --overlay {ov}", line=fogbox.short(res), data=res); print(key, R[key]["line"])
    if ctl:
        m = ctl.split(":")[1].split("@")[0].split("_")[1]; ci = f"r6/refs/r5/UI36-3/{m}.jpg"
        res = fogbox.run(bs, "/home/user/workspace/" + ci); res["image"] = ci
        R[ctl] = dict(cmd=f"python3 r6/fogbox.py {bs} {ci}", line=fogbox.short(res), data=res); print(ctl, R[ctl]["line"])
json.dump(R, open("/home/user/workspace/r6/fog/results_UI71.json", "w"), indent=1, default=float)
