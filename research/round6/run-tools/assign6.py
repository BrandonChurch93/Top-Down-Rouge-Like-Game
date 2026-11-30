#!/usr/bin/env python3
"""Round 6: who owns which sheet. Writes r6/spec/assign.json and one list per owner, r6/spec/owner_<name>.md.
The owner of a tile does every entry of it, drawn and by code, except caption and label entries (the pipeline lays those).
usage: python3 r6/tools/assign6.py"""
import json, collections, os
W = "/home/user/workspace"
O = json.load(open(f"{W}/r6/verify/sheets_overview.json")); S = json.load(open(f"{W}/r6/spec/tiles.json")); T = S["tiles"]
OVER = json.load(open(f"{W}/r6/spec/assign_overrides.json")) if os.path.exists(f"{W}/r6/spec/assign_overrides.json") else {}
def owner(sheet, group):
    if sheet in OVER: return OVER[sheet]
    if sheet.startswith("PL-") or sheet.startswith("FX"): return "painter_ef"
    if sheet == "UI55": return "look_developer_a"
    if sheet == "EN95": return "knight_builder_a"
    if sheet == "AT93": return "horse_builder_a"
    a = (O.get(sheet) or {}).get("author5") or "painter_ef"
    if a == "painter_ab": a = "horse_builder_a"
    if a == "horse_builder_b" and group in ("veteran elites", "stronger forms"): a = "knight_builder_b"
    if a == "look_developer_b" and group in ("lord backs", "strips"): a = "knight_builder_b"
    return a
sheets = collections.OrderedDict()
for k, t in T.items():
    sh = t["sheet"] or k
    s = sheets.setdefault(sh, {"sheet": sh, "group": t["group"], "tiles": [], "owner": owner(sh, t["group"]), "file": t["file"]})
    s["tiles"].append(k)
own = {t: OVER.get(t) or sheets[(T[t]["sheet"] or t)]["owner"] for t in T}  # a tile named in the overrides wins over its sheet (root, Nov 29 about 10:51 PM MT: share-out of unstarted tiles)
json.dump({"sheets": sheets, "tileOwner": own}, open(f"{W}/r6/spec/assign.json", "w"), indent=0)
tot = collections.defaultdict(collections.Counter)
by = collections.defaultdict(list)
for sh, s in sheets.items():
    for o in sorted({own[k] for k in s["tiles"]}): by[o].append(dict(s, tiles=[k for k in s["tiles"] if own[k] == o]))
GROUP_ORDER = ["marks", "props", "other", "mount", "glade", "terrace", "lords", "bosses and giants", "stronger forms", "tougher regulars", "veteran elites", "lord backs", "strips", "screens"]
for o, ss in by.items():
    ss.sort(key=lambda s: (GROUP_ORDER.index(s["group"]) if s["group"] in GROUP_ORDER else 99))
    L = [f"# Round 6 sheets of {o} (made by r6/tools/assign6.py from ROUND6-ENTRIES.json; the entries themselves: `python3 research/round6/tools/entry.py <code>` in game/)", "",
         "One line per tile: tile <- the Round 5 tile it follows | entries as way:pictures (kind) | Round 6 tiles it is drawn after (wait for them to land) | whose those are.",
         "kind: moments = the named moments of the strip or the one picture; added = a new moment; plate; captions and label are laid by the pipeline, not by you.", ""]
    g = None
    for s in ss:
        if s["group"] != g: g = s["group"]; L.append(f"\n## {g}")
        L.append(f"\n### {s['sheet']}  ({s['file']})")
        for k in s["tiles"]:
            t = T[k]; ents = []
            for e in t["entries"]:
                tot[o]["entries"] += 1
                if e["way"] == "by code": tot[o]["code_" + e["kind"]] += 1
                else: tot[o]["draw"] += e["pictures"]
                ents.append(f"{e['way']}:{e['pictures']} ({e['kind']}{' ' + e['moments5'] if e['moments5'] else ''})")
            aft = [f"{a} ({own.get(a, '?')})" for a in t["after"]]
            tot[o]["tiles"] += 1; tot[o]["waits"] += 1 if aft else 0
            L.append(f"- {k} <- {t['follows5'] or 'new'} | {'; '.join(ents)} | after: {', '.join(aft) or 'nothing'}")
        tot[o]["sheets"] += 1
    open(f"{W}/r6/spec/owner_{o}.md", "w").write("\n".join(L) + "\n")
for o, c in sorted(tot.items()): print(o, dict(c))
