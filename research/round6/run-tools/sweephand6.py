#!/usr/bin/env python3
"""Round 6 sweep hand-outs (root). One tar per helper in r6/sweep/handout/<helper>.tar.
usage: python3 -B r6/tools/sweephand6.py [--dry]        (run from /home/user/workspace; needs r6/sweep/HOWTO.md unless --dry)
Inside each tar the paths are the shared machine's own, so a helper unpacks it anywhere and sets R6_ROOT to that folder:
  r6/tools/sweepbox6.py   game/research/round6/tools/cap_height.py   r6/sweep/set.json   r6/sweep/HOWTO.md
  r6/sweep/SHARE.txt (the helper's pictures, one per line)   r6/sweep/boxes/<four worked examples>.json and their look/*.jpg
  r5/clean/<the clean originals of the share>
A helper sends back a tar of r6/sweep/boxes/<PIC>.json (and r6/sweep/look/<PIC>.jpg where one was written) for its share only."""
import json, os, re, sys, tarfile, collections
W = "/home/user/workspace"; S = f"{W}/r6/sweep"; dry = "--dry" in sys.argv
SPLIT = {"horse_builder_b": ["UI32", "UI42"], "horse_builder_a": ["UI34", "UI35", "UI36", "UI37"], "look_developer_a": ["UI43"],
         "look_developer_b": ["UI46", "UI47"], "knight_builder_a": ["UI45", "UI48", "UI49"], "knight_builder_b": ["UI50", "UI51", "UI53"]}
SET = json.load(open(f"{S}/set.json"))["set"]; done = {m["pic"]: m for m in json.load(open(f"{S}/sweep.json"))}
left = [p for p in SET if p["pic"] not in done and not os.path.exists(f"{S}/boxes/{p['pic']}.json")]
sheet = lambda pic: re.match(r"UI\d+", pic).group(0)
owner = {s: h for h, ss in SPLIT.items() for s in ss}
un = sorted({sheet(p["pic"]) for p in left if sheet(p["pic"]) not in owner})
if un: sys.exit(f"sheets with no helper: {un}")
ex = {}                                              # one worked example per device, a failing one where there is one
for m in done.values():
    d = m["device"]; score = (bool(m.get("fails")), len(m.get("controls", [])) > 0 and len(m.get("text", [])) > 0)
    if d not in ex or score > ex[d][0]: ex[d] = (score, m["pic"])
examples = sorted(v[1] for v in ex.values())
if not dry and not os.path.exists(f"{S}/HOWTO.md"): sys.exit("write r6/sweep/HOWTO.md first")
os.makedirs(f"{S}/handout", exist_ok=True)
for h in SPLIT:
    mine = [p for p in left if owner[sheet(p["pic"])] == h]; size = sum(os.path.getsize(f"{W}/{p['file']}") for p in mine)
    print(f"{h}: {len(mine)} pictures, {size/1048576:.1f} MB; devices {dict(collections.Counter(p['device'] for p in mine))}; {mine[0]['pic']} to {mine[-1]['pic']}")
    if dry: continue
    open(f"{S}/handout/SHARE_{h}.txt", "w").write("\n".join(p["pic"] for p in mine) + "\n")
    with tarfile.open(f"{S}/handout/{h}.tar", "w") as t:
        t.add(f"{W}/r6/tools/sweepbox6.py", "r6/tools/sweepbox6.py"); t.add(f"{W}/game/research/round6/tools/cap_height.py", "game/research/round6/tools/cap_height.py")
        t.add(f"{S}/set.json", "r6/sweep/set.json"); t.add(f"{S}/HOWTO.md", "r6/sweep/HOWTO.md"); t.add(f"{S}/handout/SHARE_{h}.txt", "r6/sweep/SHARE.txt")
        for e in examples:
            t.add(f"{S}/boxes/{e}.json", f"r6/sweep/boxes/{e}.json"); t.add(f"{W}/{done[e]['file']}", done[e]["file"])
            if os.path.exists(f"{S}/look/{e}.jpg"): t.add(f"{S}/look/{e}.jpg", f"r6/sweep/look/{e}.jpg")
        for p in mine: t.add(f"{W}/{p['file']}", p["file"])
    print(f"   wrote r6/sweep/handout/{h}.tar {os.path.getsize(f'{S}/handout/{h}.tar')/1048576:.1f} MB")
print("worked examples:", examples, "| pictures handed out:", sum(1 for p in left), "of", len(SET), "| done before:", len(done))
