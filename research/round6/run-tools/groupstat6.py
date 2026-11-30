#!/usr/bin/env python3
"""Read the Round 6 status snapshot; do not land, build, or deploy."""
import argparse
import json
from pathlib import Path

from common6 import RUN, SITE
from report6 import disk_report, stats


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--run", type=Path, default=RUN)
    ap.add_argument("--site", type=Path, default=SITE)
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args()
    s = stats(a.run)
    if a.json:
        print(json.dumps(s, indent=2, ensure_ascii=False))
        return
    for g in s["groups"]:
        print(f"MEASURED G{g['n']} {g['name']}: {g['done']}/{g['entries']} entries, "
              f"{g['complete']}/{g['tiles']} tiles complete, {g['pictures']} pictures landed, {g['faults']} faults shown.")
    kept = s["keptMeasured"]
    print(f"MEASURED kept controls measured under the floor: {len({k['picture'] for k in kept})} pictures "
          f"on {len({k['tile'] for k in kept})} tiles.")
    print("MEASURED by way (entries / pictures): " + ", ".join(
        f"{k} {n['entries']} / {n['pictures']}" for k,n in s["byWay"].items() if k != "unknown" or n["pictures"]))
    c = s["calls"]
    print(f"MEASURED logged generator jobs: {c['logged']} ({c['failed']} failed); "
          f"attempts {c['attempts']} ({c['failedAttempts']} failed), {c['logFiles']} received logs.")
    disk_report(a.run,a.site)


if __name__ == "__main__":
    main()
