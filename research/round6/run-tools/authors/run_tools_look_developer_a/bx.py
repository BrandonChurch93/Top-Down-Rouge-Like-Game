#!/usr/bin/env python3
"""Write r6/tests/boxes/<PIC_tN>.json from a compact line and run boxes6.py.
usage: bx.py PIC_tN device [picture] -- C name x0 y0 x1 y1 ... T name x0 y0 x1 y1 [d] ..."""
import sys, json, subprocess
a = sys.argv[1:]; k = a.index("--"); head, body = a[:k], a[k + 1:]
name, dev = head[0], head[1]; B = {"device": dev, "controls": [], "text": []}
if len(head) > 2: B["picture"] = head[2]
i = 0
while i < len(body):
    t = body[i]; nm = body[i + 1].replace("_", " "); bx = list(map(int, body[i + 2:i + 6])); i += 6
    if t == "C": B["controls"].append({"name": nm, "box": bx})
    else:
        e = {"name": nm, "box": bx, "dark": False, "min_pt": 11}
        while i < len(body) and (body[i] == "d" or (body[i].startswith("p") and body[i][1:].isdigit())):
            if body[i] == "d": e["dark"] = True
            else: e["min_pt"] = int(body[i][1:])
            i += 1
        B["text"].append(e)
json.dump(B, open(f"/home/user/workspace/r6/tests/boxes/{name}.json", "w"), indent=1)
print(subprocess.run([sys.executable, "/home/user/workspace/r6/tools/boxes6.py", name], capture_output=True, text=True, cwd="/home/user/workspace").stdout.strip())
