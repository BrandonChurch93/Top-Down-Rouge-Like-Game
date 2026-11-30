"""Measured Round 6 totals and the rolling archive README."""
import json
import re
import shutil
from collections import Counter
from pathlib import Path

from common6 import GROUPS, PREFIX, REPO, atomic, mt, read, write
from land6 import shown

WAYS = ("draw again", "edit", "add moment", "by code")
KEPT_RULE = ("Where an edit or a by code entry's Change does not name a control, a touch or text test on "
             "that control is measured and written on the tile; it is not a fault and gives no retake, "
             "and the sweep named last under Order lists those pictures.")


def fmt(x):
    if isinstance(x, dict):
        return "; ".join(f"{k}: {fmt(v)}" for k, v in x.items())
    if isinstance(x, (list, tuple)):
        return "; ".join(map(fmt,x))
    return str(x or "").replace("\n", " ").strip()


def call_counts(run):
    sums = Counter()
    fails, errors = [], []
    for f in sorted((run / "log").glob("gen*.jsonl")):
        sums["logFiles"] += 1
        for n, line in enumerate(f.read_text().splitlines(), 1):
            if not line.strip():
                continue
            try:
                r = json.loads(line)
                if not isinstance(r.get("ok"), bool):
                    raise ValueError("no ok flag")
                attempt = int(r.get("attempt", 1))
                if attempt < 1:
                    raise ValueError("invalid attempt number")
            except (ValueError, AttributeError) as exc:
                errors.append(f"{f.name}:{n}: {exc}")
                continue
            sums["logged"] += 1
            sums["succeeded" if r["ok"] else "failed"] += 1
            sums["attempts"] += attempt
            sums["failedAttempts"] += attempt - int(r["ok"])
            if not r["ok"]:
                fails.append({"log": f.name, **r})
    return {**{k: sums[k] for k in ("logFiles", "logged", "succeeded", "failed", "attempts", "failedAttempts")},
            "failedRecords": fails, "errors": errors}


def method(run, pic, v, t):
    if pic.endswith("_c") or re.search(r"_(?:plate\d*|arena)$", pic) or t["nocode_plate"]:
        return "by code"
    p = run / v["prompt"] if v.get("prompt") else None
    if p and not p.is_file():
        p = REPO / "references/drafts/round-6" / v["prompt"]
    rest = ""
    if p and p.is_file():
        with p.open(encoding="utf8", errors="replace") as f:
            s = f.readline().strip().upper()
            rest = f.read()
        if s.startswith("BY CODE"):
            return "by code"
        if s.startswith(("DRAW AGAIN", "REDRAW")) and any(e["way"] == "edit" and pic in e["pics"] for e in t["entries"]):
            return "draw again"
    actual = {e["authorTest"].get("actualWay") for e in t["entries"] if pic in e["pics"] and
              e["authorTest"].get("actualWay") in WAYS}
    possible = actual or {e["way"] for e in t["entries"] if pic in e["pics"]}
    if len(possible) > 1:
        for e in t["entries"]:
            if pic in e["pics"] and e["kind"] == "added" and re.search(r"_m\d+[a-z]$", pic):
                return e["way"]
    if not possible:
        if re.search(r"^This picture is an edit of image 1\.", rest, re.M):
            return "edit"
        if re.search(r"^Draw the whole screen again\b", rest, re.M):
            return "draw again"
    return next(iter(possible)) if len(possible) == 1 else "unknown"


def kept_measures(state):
    rows = []
    for tid, t in state.get("tiles", {}).items():
        selected = {f'{pic}_t{p["shown"]}': shown(p) for pic, p in t["pictures"].items() if p["shown"] is not None}
        for e in t["entries"]:
            if not e["done"]:
                continue
            targets = [name for name, take in selected.items() if take["pic"] in e["pics"]]
            tagged = [name for name in targets if "inherited-under-floor" in selected[name].get("flags", ())]
            for c in e["test"].get("code", []):
                if not c.get("kept") or c.get("pass") is not False:
                    continue
                explicit = c.get("picture")
                if explicit:
                    pictures = [name for name, take in selected.items()
                                if explicit in (name, take["pic"], Path(take["file"]).stem)]
                else:
                    pictures = tagged or targets
                if len(pictures) != 1:
                    raise ValueError(f"{tid} #{e['n']}: kept measure needs one selected picture: {c!r}; matches {pictures}")
                rows.append({"tile": tid, "entry": e["n"], "picture": pictures[0],
                             **{k: c[k] for k in ("what", "value", "limit")}})
    return rows


def stats(run, state=None):
    state = state if state is not None else read(run / "state/landed.json", {})
    counts = {n: Counter() for n in GROUPS}
    entry_ways = Counter()
    picture_ways = Counter()
    picks, gaps, faults, code, redraws = [], [], [], [], []
    seen = set()
    for tid,t in state.get("tiles", {}).items():
        row = counts[t["displayGroup"]]
        row["tiles"] += 1
        row["complete"] += int(t["complete"])
        for e in t["entries"]:
            row["entries"] += 1
            row["done"] += int(e["done"])
            if e["done"]:
                entry_ways[e["way"]] += 1
                if e["way"] == "by code":
                    code.append(f"{tid} #{e['n']} ({e['kind']}): {fmt(e['test'].get('line') or e['follows'])}")
        for pic,p in t["pictures"].items():
            row["archived"] += sum("archive" in v for v in p["takes"])
            v = shown(p)
            if not v:
                continue
            row["pictures"] += 1
            way = method(run,pic,v,t)
            picture_ways[way] += 1
            if way == "draw again" and any(e["way"] == "edit" and pic in e["pics"] for e in t["entries"]):
                redraws.append(f"{pic} take {v['take']}")
            if v["verdict"] == "fault":
                row["faults"] += 1
                fs = [": ".join(str(f[k]) for k in ("kind", "where", "what") if f.get(k))
                      if isinstance(f, dict) else str(f) for f in v.get("faults", [])]
                faults.append(f"{pic} take {v['take']}: {'; '.join(fs) or 'no fault wording filed'}")
        for field, dest in (("workingPicks", picks), ("planGaps", gaps), ("editNeededRedraw", redraws)):
            x = t["note"].get(field) or []
            if isinstance(x, (str, dict)):
                x = [x]
            for block in x:
                key = (field, t["sheet"] or tid, fmt(block))
                if key not in seen:
                    seen.add(key); dest.append(f"{key[1]}: {key[2]}")
    for gap in read(run / "state/pipeline_gaps6.json", []):
        gaps.append(fmt(gap))
    # root's own lists (hand-written by root): gaps and working picks that belong to no single tile's note
    for gap in read(run / "state/root_gaps6.json", []):
        gaps.append("root: " + fmt(gap))
    for pick in read(run / "state/root_picks6.json", []):
        picks.append("root: " + fmt(pick))
    calls = call_counts(run)
    return {"groups": [{"n": n, "name": name, **{k: counts[n][k] for k in
             ("done", "entries", "complete", "tiles", "pictures", "faults", "archived")}}
            for n, name in GROUPS.items()],
            "byWay": {way: {"entries": entry_ways[way], "pictures": picture_ways[way]}
                      for way in (*WAYS, "unknown")},
            "picks": picks, "gaps": gaps, "faults": faults, "code": code, "editRedraws": redraws,
            "keptMeasured": kept_measures(state), "calls": calls, "warnings": state.get("warnings", [])}


def archive_readme(run, repo, data):
    archive = repo / "references/drafts/round-6"
    path = archive / "README.md"
    r = stats(run, data)
    write(run / "state/kept_measured.json", r["keptMeasured"])
    originals = {tid: sum(bool(v.get("archive") and v.get("evidenceOnly"))
                         for p in t["pictures"].values() for v in p["takes"])
                 for tid, t in data["tiles"].items()}
    s = ["# Rouge lite Game: Round 6, the fixes", "",
         "Brandon approved Project Planner's nine recommendations as a whole on Nov 29, 2026. The individual changes, "
         "tests and order are Project Planner's proposals, not Brandon's rules or individual picks. These are working references. "
         "No Round 5 or approved file is replaced.", "",
         "## Files", "",
         f"- `clean/{PREFIX} <PIC> - Clean - <W>x<H>.webp`: unstamped original. "
         "Later takes append `take <N>`; uncoded plates start with `Plate after <code>`.",
         "- `prompts/<PIC>_t<N>.txt`: exact generator words or the exact by-code procedure. "
         "Earlier takes stay archived when the picture has a terminal verdict.",
         "- `LANDED.json`: manifest of reviewed takes. `shown: true` identifies the take passed or shown with a fault. "
         "The note decides which moments are used. `reference: false` flags an inspection-only take when the earlier reference was retained. "
         "Use `take6.py CODE FOLDER` on a current checkout.", "",
         "## Counts", "",
         "MEASURED from the landing and desk records. A completed entry can have no new picture, one picture or several. "
         "A picture counts once in the landing totals by its selected take, including by-code derivatives. "
         "An explicit build-only test is noted but not run in this round.", "",
         f"Originals and alternate crops kept as linked evidence and not scored: {sum(originals.values())}"
         + (" (" + ", ".join(f"{tid}: {n}" for tid, n in originals.items() if n) + ")." if any(originals.values()) else "."), "",
         "| Group | Entries done / listed | Tiles complete / listed | Pictures landed | Faults shown | Archived takes |",
         "|---|---:|---:|---:|---:|---:|"]
    for g in r["groups"]:
        s.append(f"| {g['n']} {g['name']} | {g['done']} / {g['entries']} | {g['complete']} / {g['tiles']} | "
                 f"{g['pictures']} | {g['faults']} | {g['archived']} |")
    s.extend(["", "| Way | Entries done | Pictures landed |", "|---|---:|---:|"])
    for w,v in r["byWay"].items():
        if w != "unknown" or v["pictures"]:
            s.append(f"| {w} | {v['entries']} | {v['pictures']} |")
    s.extend(["", "## Kept controls measured under the floor", "", KEPT_RULE, ""])
    s.extend([f"- {k['tile']} #{k['entry']}, {k['picture']}: {k['what']}, {k['value']} (floor {k['limit']})."
              for k in r["keptMeasured"]] or ["- None recorded at this snapshot."])
    for name, items in (("Working picks, not approvals", r["picks"]), ("Plan gaps", r["gaps"]),
                        ("Faults shown at terminal review", r["faults"]), ("Work done by code", r["code"]),
                        ("Edits that needed a redraw", r["editRedraws"]), ("Landing warnings", r["warnings"])):
        s.extend(["", "## " + name, ""])
        s.extend("- " + item for item in items or ["None recorded at this snapshot."])
    c = r["calls"]
    s.extend(["", "## Generator calls", "",
              f"MEASURED from {c['logFiles']} received log files: {c['logged']} logged jobs, {c['succeeded']} succeeded, "
              f"{c['failed']} failed; {c['attempts']} attempts, {c['failedAttempts']} failed attempts. "
              "Unreceived logs are UNKNOWN. A timed-out or empty call is not a take. No audio was generated."])
    for f in c["failedRecords"]:
        s.append(f"- {f.get('pic')} take {f.get('take')}: {fmt(f.get('err') or f.get('reason') or 'no reason filed')} ({f['log']}).")
    s.extend(f"- Unreadable log line: {x}" for x in c["errors"])
    body = "\n".join(s) + "\n"
    atomic(path, lambda tmp: tmp.write_text(body, encoding="utf-8"), unchanged=True)
    return r


def disk_report(run, site):
    def mib(path):
        # Charge each directory only for physically new files; separately disclose logical size.
        total, own = 0, 0
        for f in path.rglob("*"):
            if not f.is_file():
                continue
            stat = f.stat()
            total += stat.st_size
            if stat.st_nlink == 1:
                own += stat.st_blocks * 512
        return f"{total/2**20:.1f} MiB ({own/2**20:.1f} MiB not hard-linked)"
    free = shutil.disk_usage(run).free
    print(f"MEASURED: rr6-deploy {mib(site)}; r6/deliver {mib(run/'deliver')}; {free/2**30:.2f} GiB disk available"
          + ("; ALERT below 1.5 GiB" if free < 1.5*2**30 else ""))
