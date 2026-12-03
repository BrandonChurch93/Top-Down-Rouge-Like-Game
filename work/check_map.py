#!/usr/bin/env python3
"""Checks work/PHASE-1-MAP.md against the plan. Run from the repo's root: python3 work/check_map.py
1. Every row of the settings table (section 4.1): the setting's name stands in backticks on the plan line given.
2. Every citation 'SHORT l.N' in the map names a line that exists in that file.
Exit 0 when all hold. It reads the plan and changes nothing."""
import re, subprocess, sys, os

FILES = {
    "SYS": "game-plan/GAME-PLAN-systems.md", "XR": "game-plan/GAME-PLAN-exact-rules.md",
    "BAL": "game-plan/BALANCE.md", "FEEL": "game-plan/BALANCE-feel.md", "BLD": "game-plan/BALANCE-build.md",
    "WPN": "game-plan/BALANCE-weapons.md", "BEH": "game-plan/ENEMIES-behaviours.md",
    "ROS": "game-plan/ENEMIES-rosters.md", "BOS": "game-plan/ENEMIES-bosses.md", "ELI": "game-plan/ENEMIES-elites.md",
    "CARD": "game-plan/boss-cards/LA1-borderland-keep.md", "SET": "game-plan/GAME-PLAN-settings.md",
    "TXT": "game-plan/GAME-PLAN-text.md", "SCR": "game-plan/SCREENS-run.md", "LR": "game-plan/LEAD-RULINGS.md",
    "MODEL": "game-plan/model/balance_model.py", "MOUT": "game-plan/model/balance_model_output.txt",
    "K05": "kit/05-ARCHITECTURE.md", "K07": "kit/07-QUALITY-BAR.md", "K08": "kit/08-BUILD-ORDER.md",
}
_cache = {}

def lines(short):
    if short not in _cache:
        path = FILES[short]
        if os.path.exists(path):
            text = open(path, encoding="utf-8").read()
        else:  # a sparse clone may not hold the file: read it from the commit
            text = subprocess.run(["git", "show", "origin/main:" + path], capture_output=True, text=True, check=True).stdout
        _cache[short] = text.split("\n")
    return _cache[short]

doc = open("work/PHASE-1-MAP.md", encoding="utf-8").read()
bad = []

table = doc.split("<!-- settings-table-start -->")[1].split("<!-- settings-table-end -->")[0]
rows = 0
for row in table.strip().split("\n")[2:]:
    cells = [c.strip() for c in row.strip().strip("|").split("|")]
    name, short, n = cells[0].strip("`"), cells[2], int(cells[3])
    rows += 1
    L = lines(short)
    if n > len(L) or ("`" + name + "`") not in L[n - 1]:
        bad.append("settings table: `%s` is not on %s l.%d" % (name, short, n))

cites = 0
for short, n in re.findall(r"\b(" + "|".join(FILES) + r") (?:[A-Z]\d+ )?(?:`[^`]*` )?l\.(\d+)", doc):
    cites += 1
    if int(n) > len(lines(short)) or not lines(short)[int(n) - 1].strip():
        bad.append("citation: %s l.%s is past the end of the file or an empty line" % (short, n))

print("settings rows checked: %d" % rows)
print("line citations checked: %d" % cites)
for b in bad:
    print("FAIL " + b)
print("RESULT: %s" % ("ALL HOLD" if not bad else "%d FAILED" % len(bad)))
sys.exit(1 if bad else 0)
