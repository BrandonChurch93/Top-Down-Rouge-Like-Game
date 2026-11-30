#!/usr/bin/env python3
"""Copy the shown, reviewed clean take(s) for a Round 6 tile or picture."""
import argparse
import json
import shutil
from pathlib import Path


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("code", help="Round 6 tile or picture code")
    ap.add_argument("folder", type=Path, help="folder to copy the clean original(s) into")
    ap.add_argument("--repo", type=Path, help="game repo root (automatically located if omitted)")
    ap.add_argument("--inspection", action="store_true", help="allow an inspection take that is not the retained reference")
    args = ap.parse_args()
    relative = Path("references/drafts/round-6")
    bases = [args.repo] if args.repo else [Path.cwd(), Path.cwd() / "game",
        *Path.cwd().parents, *Path(__file__).resolve().parents]
    archive = next((p / relative for p in bases if (p / relative / "LANDED.json").is_file()), None)
    if archive is None:
        ap.exit(1, "No Round 6 LANDED.json. Pull the game repo or pass --repo.\n")
    manifest = json.loads((archive / "LANDED.json").read_text())
    if not args.inspection and args.code in manifest.get("retained", {}):
        refs = ", ".join(manifest["retained"][args.code])
        ap.exit(1, f"{args.code}: the body reference is still Round 5 {refs}; use that original. "
                  "Use --inspection only if you need the Round 6 proof or rejected comparison.\n")
    found = [r for r in manifest["pictures"] if (r["shown"] or (args.inspection and r.get("evidenceOnly")))
             and args.code in (r["pic"], r["tile"])
             and (args.inspection or r.get("reference", True))]
    if not found:
        ap.exit(1, f"{args.code}: no reviewed take has landed.\n")
    sources = [(archive / r["file"]).resolve() for r in found]
    if not all(p.is_file() and p.is_relative_to(archive.resolve()) for p in sources):
        ap.exit(1, "Manifest refers to a missing or invalid archive path. Pull the game repo.\n")
    args.folder.mkdir(parents=True, exist_ok=True)
    for r, src in zip(found, sources):
        dst = args.folder / src.name
        if dst.exists() and dst.read_bytes() != src.read_bytes():
            ap.exit(1, f"Refusing to overwrite a different file: {dst}\n")
        if not dst.exists():
            shutil.copy2(src, dst)
        status = ("uncropped source evidence, not scored" if r.get("evidenceOnly") else
                  "passed" if r["verdict"] == "pass" else "better take with a fault")
        if not r.get("reference", True):
            status += " (inspection only, not the retained reference)"
        faults = "; ".join(": ".join(str(f[k]) for k in ("kind", "where", "what") if f.get(k))
                           for f in r.get("faults", []) if isinstance(f, dict))
        print(f"{r['pic']} take {r['take']}: {status}. {dst}" + (f" | {faults}" if faults else ""))


if __name__ == "__main__":
    main()
