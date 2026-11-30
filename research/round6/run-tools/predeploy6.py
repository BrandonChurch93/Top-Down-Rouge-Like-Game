#!/usr/bin/env python3
"""Check the exact Round 6 tree before publishing, without writing to it."""
import argparse
from pathlib import Path

from common6 import SITE
from page6 import HARD, SHELL, js_read


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--site", type=Path, default=SITE)
    args = ap.parse_args()
    site = args.site.resolve()
    d = js_read(site / "data6.js")
    refs = {*(t["before"]["image"] for t in d["tiles"]),
            *(m["image"] for t in d["tiles"] for m in [*t["moments"], *t["extra"]])} - {None}
    files = {p.relative_to(site).as_posix() for p in site.rglob("*") if p.is_file()}
    expected = refs | {*SHELL, "data6.js"}
    errors = [f"missing: {s}" for s in sorted(expected - files)]
    errors.extend(f"unreferenced: {s}" for s in sorted(files - expected))
    errors.extend(f"invalid image path: {s}" for s in sorted(refs)
                  if not s.startswith("assets6/") or not (site / s).resolve().is_relative_to(site))
    if len(files) != d["files"] or len(files) > HARD:
        errors.append(f"actual files {len(files)}, data {d['files']}, hard limit {HARD}")
    if len(d["waits"]) != 18 or len(d["tiles"]) != 536 or sum(g["listed"] for g in d["groups"]) != 842:
        errors.append("unexpected spec coverage")
    if any(not t["before"]["image"] for t in d["tiles"]):
        errors.append("comparison missing for: " + ", ".join(t["id"] for t in d["tiles"] if not t["before"]["image"]))
    print(f"MEASURED: {len(files)} files, {len(refs)} distinct images, {len(errors)} problems")
    for error in errors:
        print(error)
    return bool(errors)


if __name__ == "__main__":
    raise SystemExit(main())
