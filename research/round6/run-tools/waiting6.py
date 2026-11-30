#!/usr/bin/env python3
"""Root's helper: who waits for which Round 6 tile, and what may be announced.
usage: python3 r6/tools/waiting6.py            # shows what is newly free, per owner (nothing is recorded)
       python3 r6/tools/waiting6.py --mark      # the same, and records the tiles as announced (run after the push and the messages)
       python3 r6/tools/waiting6.py --blockers  # the tiles others still wait for, with their state
A tile is free when every tile on its `after` list is complete in r6/state/landed.json (a pass, or the better take shown with its fault)."""
import json, sys, time, os, collections
W = "/home/user/workspace"
T = json.load(open(f"{W}/r6/spec/tiles.json"))["tiles"]
OWN = json.load(open(f"{W}/r6/spec/assign.json"))["tileOwner"]
L = json.load(open(f"{W}/r6/state/landed.json"))["tiles"]
AP = f"{W}/r6/state/announced.json"
ann = json.load(open(AP)) if os.path.exists(AP) else {}
done = {k for k, v in L.items() if v.get("complete")}
def state(t):
    v = L.get(t, {})
    if v.get("complete"): return "landed"
    pics = v.get("pictures", {})
    have = sum(1 for p in pics.values() if p.get("takes")); shown = sum(1 for p in pics.values() if p.get("shown"))
    return f"{shown}/{len(pics)} shown, {have} with a take"
if "--blockers" in sys.argv:
    need = collections.defaultdict(list)
    for k, t in T.items():
        for a in t.get("after", []):
            if a not in done: need[a].append(k)
    for a, ks in sorted(need.items(), key=lambda x: -len(x[1])):
        print(f"{a} ({OWN.get(a,'?')}; {state(a)}): {len(ks)} tiles wait: {' '.join(ks[:14])}{' ...' if len(ks) > 14 else ''}")
    sys.exit(0)
free = collections.defaultdict(list)
for k, t in T.items():
    af = t.get("after", [])
    if af and all(a in done for a in af) and k not in ann and k not in done:
        free[OWN.get(k, "?")].append((k, af))
for o, rows in sorted(free.items()):
    fetch = sorted({a for _, af in rows for a in af if OWN.get(a) != o})
    own = sorted({a for _, af in rows for a in af if OWN.get(a) == o})
    print(f"== {o}: {len(rows)} tiles are free to draw now")
    print("   tiles: " + ", ".join(f"{k} (after {' and '.join(af)})" for k, af in rows))
    if fetch: print("   fetch after git -C game pull: " + " ".join(fetch))
    if own: print("   your own, already passed: " + " ".join(own))
if not free: print("nothing newly free")
if "--mark" in sys.argv:
    now = time.strftime("%Y-%m-%d %H:%M UTC", time.gmtime())
    for rows in free.values():
        for k, _ in rows: ann[k] = now
    json.dump(ann, open(AP, "w"), indent=0); print("recorded", sum(len(r) for r in free.values()))
