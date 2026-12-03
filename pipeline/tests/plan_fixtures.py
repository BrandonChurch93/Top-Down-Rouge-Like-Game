#!/usr/bin/env python3
"""Prints, as JSON, what the plan's own check scripts read from the plan's tables.

It imports the five check scripts of game-plan/model/ as they stand (never edited) and calls their own
reading functions. Nothing of the plan is read by code of this file: it only asks the scripts.
Used by pipeline/tests/m3.test.mjs to compare the built data with what the scripts read.
"""
import contextlib
import io
import json
import re
import sys
from fractions import Fraction
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MODEL = ROOT / "game-plan" / "model"
sys.path.insert(0, str(MODEL))
sys.dont_write_bytecode = True


def num(x):
    if isinstance(x, Fraction):
        return float(x)
    return x


def names_called(source, pattern):
    return sorted(set(re.findall(pattern, source)))


out = {}

with contextlib.redirect_stdout(io.StringIO()):
    import check_build
    import check_feel
    import check_weapons
    import check_catalogue
    import check_settings

# check_build.py: find_setting, relic, perm, on the names the script itself asks for.
src = (MODEL / "check_build.py").read_text()
build = {"find_setting": {}, "relic": {}, "perm": {}}
for name in names_called(src, r"(?:\bw|find_setting)\('([a-z0-9_]+)'"):
    try:
        v = check_build.find_setting(name)
        build["find_setting"][name] = [num(x) for x in v] if isinstance(v, tuple) else num(v)
    except AssertionError:
        build["find_setting"][name] = None
names_in_map = re.findall(r"map\(w, \(([^)]*)\)\)", src)
for group in names_in_map:
    for name in re.findall(r"'([a-z0-9_]+)'", group):
        v = check_build.find_setting(name)
        build["find_setting"][name] = [num(x) for x in v] if isinstance(v, tuple) else num(v)
for name in names_called(src, r"\brelic\('([a-z0-9_]+)'"):
    build["relic"][name] = {}
    for rank in range(1, 6):
        fields = []
        for field in range(0, 3):
            try:
                fields.append(num(check_build.relic(name, rank, field)))
            except (IndexError, ValueError, ZeroDivisionError):
                break
        build["relic"][name][str(rank)] = fields
for name in names_called(src, r"\bperm\('([a-z0-9_]+)'"):
    build["perm"][name] = num(check_build.perm(name, 1, flat=True))
out["check_build"] = build

# check_feel.py: the section 8 table, name to the text of the value cell.
out["check_feel"] = check_feel.parse_feel_settings(str(ROOT / "game-plan" / "BALANCE-feel.md"))

# check_settings.py: the three tables it parses.
lines = check_settings.SETTINGS_MD.read_text(encoding="utf-8").splitlines()
out["check_settings"] = {
    "master": check_settings.parse_markdown_table(lines, "### Master settings table"),
    "save": check_settings.parse_markdown_table(lines, "### Save and About rows"),
    "bindings": check_settings.parse_markdown_table(lines, "### Bindings for every screen"),
}

# check_catalogue.py: the 176 bodies it builds from the rosters, the elites, the bosses, the cards and the lords.
with contextlib.redirect_stdout(io.StringIO()):
    bodies, errors = check_catalogue.build_bodies()
out["check_catalogue"] = {
    "bodies": [{"id": b.id, "name": b.name, "land": b.land, "kind": b.kind, "role": b.role, "origin": b.origin, "line": b.line} for b in bodies],
    "errors": errors,
}

# check_weapons.py: the weapon rows the script holds (ranks 1 to 5 and the evolved form).
out["check_weapons"] = {"rows": check_weapons.R, "kinds": check_weapons.KINDS, "rank_mult": list(check_weapons.RANK_MULT)}

json.dump(out, sys.stdout, sort_keys=True)
