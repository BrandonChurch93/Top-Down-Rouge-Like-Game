#!/usr/bin/env python3
"""Build the Round 6 landing record and derived review artifacts."""
import argparse
import json
from pathlib import Path

from common6 import REPO, RUN, SITE, lock, read, write
from land6 import landed
from page6 import Earlier, Page, forecast
from deliver6 import delivery
from report6 import archive_readme, disk_report


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--run", type=Path, default=RUN)
    ap.add_argument("--repo", type=Path, default=REPO)
    ap.add_argument("--site", type=Path, default=SITE)
    ap.add_argument("--land-only", action="store_true")
    ap.add_argument("--budget", action="store_true")
    ap.add_argument("--no-delivery", action="store_true", help="build the site but defer delivery sheets")
    ap.add_argument("--refresh-delivery-group", type=int, choices=(1, 2, 3, 4), action="append", default=[],
                    help="regenerate all stamped sheets and the contact for this group despite cached inputs")
    ap.add_argument("--revise-delivery-group", type=int, choices=(3, 4), action="append", default=[],
                    help="replace stamps for designated groups after retaining the previous delivery")
    ap.add_argument("--sheet-legend", action="store_true", help="save the standalone stamped-sheet legend")
    args = ap.parse_args()
    spec = read(args.run / "spec/tiles.json")["tiles"]
    if args.budget:
        print(json.dumps(forecast(spec), indent=2))
        return
    with lock(args.run):
        prior = None if args.land_only else Earlier(args.repo)
        machine = (prior.machine_entries(spec) if prior else
                   read(args.run / "state/pipeline_entries6.json", {}))
        if prior:
            write(args.run / "state/pipeline_entries6.json", {f"{t}/{n}": v for (t,n),v in machine.items()})
        else:
            machine = {(k.split("/")[0], int(k.split("/")[1])): v for k,v in machine.items()}
        data = landed(args.run, args.repo, machine)
        archive_readme(args.run, args.repo, data)
        if prior:
            page = Page(args.run, args.repo, args.site, prior, data)
            body = page.build()
            print(f'MEASURED: {body["files"]} files in Round 6 manifest before build (hard limit 4800).')
            page.emit(body)
            if not args.no_delivery:
                delivery(args.run, args.site, args.run / "deliver", force_groups=args.refresh_delivery_group,
                         revise_groups=args.revise_delivery_group, make_legend=args.sheet_legend)
    tiles = data["tiles"].values()
    print(f'MEASURED: {sum(e["done"] for t in tiles for e in t["entries"])}/'
          f'{sum(len(t["entries"]) for t in tiles)} entries done; '
          f'{sum(t["complete"] for t in tiles)}/{len(tiles)} tiles complete, '
          f'{sum(p["shown"] is not None for t in tiles for p in t["pictures"].values())} pictures landed; '
          f'{len(data["warnings"])} warnings')
    for w in data["warnings"]:
        print(w)
    disk_report(args.run, args.site)


if __name__ == "__main__":
    main()
