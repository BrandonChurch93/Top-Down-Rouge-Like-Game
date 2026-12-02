#!/usr/bin/env python3
"""Writes NOTES.md. Counts come from APPROVED.tsv; every quote is checked against PLAN.md at 5cf695e2."""
import csv, json, re, subprocess, collections, os
HERE = os.path.dirname(os.path.abspath(__file__))
plan = subprocess.run(["git", "-C", "/tmp/dk_integrate", "show", "5cf695e2:PLAN.md"], check=True,
                      stdout=subprocess.PIPE).stdout.decode("utf-8").split("\n")
rows = list(csv.DictReader(open(os.path.join(HERE, "APPROVED.tsv"), encoding="utf-8"), delimiter="\t",
                           quoting=csv.QUOTE_NONE))
cand = json.load(open(os.path.join(HERE, "work/candidates.json")))


def q(text, line):
    assert text in plan[line - 1], (text, line)
    return f'"{text}" (`PLAN.md` line {line})'


def n(x):
    return f"{x:,}"


by = collections.OrderedDict()
for r in rows:
    p = re.match(r"[A-Z]+", r["key"]).group(0)
    by.setdefault(p, [0, 0, 0])
    by[p][0] += 1
    by[p][1] += int(r["bytes"])
    by[p][2] += r["tier"] == "named"
total = sum(int(r["bytes"]) for r in rows)
named = sum(r["tier"] == "named" for r in rows)
mom = [r for r in rows if re.search(r"_m\d+$", r["key"])]
strips = sorted({re.sub(r"_m\d+$", "", r["key"]) for r in mom})


def grp(prefixes):
    rs = [r for r in rows if any(re.match(p + r"\d", r["key"]) for p in prefixes)]
    return len(rs), sum(int(r["bytes"]) for r in rs)


NAMES = {"KN": "Knight", "MO": "Mounts", "EN": "Enemies", "LA": "Lands", "SC": "Finished views",
         "CO": "Armour sets and dyes", "FX": "Effects and danger marks", "MU": "Mutations",
         "UI": "Screens, icon and interface kit"}
L = []
A = L.append
A("# Notes of the approved set compiler")
A("")
A("These notes go with `APPROVED.tsv`. They hold every reading I made, every id of his that has no file of its own, every doubt, and the counts. Quotation marks hold Brandon's words alone, copied from `PLAN.md` at commit `5cf695e2`. Every quote here was checked by `gen_notes.py` against the line it names.")
A("")
A("## Counts")
A("")
A("All counts come from `APPROVED.tsv` by script. `verify.py` proves the same numbers against the repo.")
A("")
A(f"- Rows: {len(rows)}. Tier `named`: {named}. Tier `set`: {len(rows) - named}.")
A(f"- Total bytes: {n(total)}.")
A(f"- Distinct quotes of his that carry rows: {len({r['his_words'] for r in rows})}.")
A(f"- Rows with a stated change: {sum(1 for r in rows if r['changes'])}.")
A(f"- Rows that are moments of a strip: {len(mom)}, from {len(strips)} strips, {n(sum(int(r['bytes']) for r in mom))} bytes.")
A("")
A("| Group | Rows | Named | Bytes |")
A("|---|---|---|---|")
for p, v in by.items():
    A(f"| {NAMES[p]} (`{p}`) | {v[0]} | {v[2]} | {n(v[1])} |")
A(f"| All | {len(rows)} | {named} | {n(total)} |")
A("")
A("## The lead's starting list, item by item")
A("")
A("Every picture id on the lead's list is proved from `PLAN.md` and is in. The look in motion has no row: the lead ruled the `ACE2` still out (ruling APPROVED-1, Dec 2, 2026). Two sets were added and the lead confirmed them.")
A("")
A("| Item on the lead's list | Result | His words |")
A("|---|---|---|")
T = [
    ("`KN1-1`", "In, named", None, "KN1-1"),
    ("Mounts `MO1-1`, `MO4-1`, `MO5-3`, `MO7-1`, `MO9-3`, `MO2-2`, `MO12-3`", "In, named. `MO1-1` rests on a reading, see Doubts", None, "MO4-1"),
    ("`MO14-2`", "In, named", None, "MO14-2"),
    ("`UI2-1`", "In, named", None, "UI2-1"),
    ("`UI3-1`", "In, named", None, "UI3-1"),
    ("`UI5-1` with his changes", "In, named, changes carried", None, "UI5-1"),
    ("`UI6-2`", "In, set", None, "UI6-2"),
    ("`UI8`", "In, set, as `UI8-1` and `UI8-2`", None, "UI8-1"),
    ("`UI9-4`", "In, named", None, "UI9-4"),
    ("`UI17-1`", "In, named", None, "UI17-1"),
    ("`UI12-1`", "In, named", None, "UI12-1"),
    ("`EN1` to `EN27`, `LA1` to `LA6`", "In, set", None, "EN1"),
    ("Round 4 effects and mutations", "In, set. `FX6`, `FX7` and `MU10` rest on a reading, see Doubts", None, "FX4-1"),
    ("New treasure screens and evolve cards", "In, set, as `UI13` and `UI14`", None, "UI13-2"),
    ("`LA7`, `LA8`", "In, named", None, "LA7"),
    ("`UI18-1`, `UI18-2` with his one change", "In, set, change carried on `UI18-2`", None, "UI18-1"),
]
R = {r["key"]: r for r in rows}
for item, res, _x, key in T:
    r = R[key]
    A(f"| {item} | {res} | {q(r['his_words'], int(r['plan_line']))} |")
A("| The look in motion (`ACE2`) | Out, by the lead's ruling APPROVED-1. He approved the look of the videos and named no still (`PLAN.md` line 244). The still is a working picture | " + q("I approved the look of the videos.", 225) + " |")
A(f"| Not on the lead's list: `SC1` to `SC6` | Added, set | {q(R['SC1']['his_words'], int(R['SC1']['plan_line']))} |")
A(f"| Not on the lead's list: `CO1` to `CO4` | Added, set | {q(R['CO1']['his_words'], int(R['CO1']['plan_line']))} |")
A("")
A("## Readings")
A("")
A("1. Tier. A row is `named` when his words carry the id itself. A row is `set` when his words praise a group or a screen. Where `PLAN.md` names the ids, they are its reading: `EN1` to `EN27` and `LA1` to `LA6` on line 318, `UI6-2` and `UI8` on line 324, `CO1` to `CO4` on line 342, `UI18-1` and `UI18-2` on line 449. Where `PLAN.md` names none, they are the reading of Project Planner of Dec 2, 2026 (ruling APPROVED-1), and Brandon's to change: `SC1` to `SC6`; `FX4` to `FX7` and `MU5` to `MU10`; `UI13` and `UI14`; `UI8-1` and `UI8-2` as the two screens of `UI8`. A script found no line of `PLAN.md` that holds `SC1` to `SC6`, `UI13`, `UI14`, `UI8-1` or `UI8-2`, and none that holds `FX4` to `FX7` or `MU5` to `MU10` with his words of line 433. `UI6-2`, `UI8-1`, `UI8-2`, `UI18-1` and `UI18-2` are `set` for that reason, though the lead's list gives them by id.")
A("2. Date. The `date` column is the text of the nearest heading of his words above the line, as `PLAN.md` gives it. `verify.py` checks this.")
A("3. Line. `plan_line` is the line of `PLAN.md` at `5cf695e2` that holds the quote, counted from 1.")
A("4. Whole sheet for a named tile of Round 3. `KN1-1`, `MO1-1`, `MO4-1`, `MO5-3`, `MO7-1`, `MO9-3`, `MO2-2` and `MO12-3` have no clean file of the single figure. The clean file is the whole sheet. I took the sheet and wrote in `what` which figure is his. I looked at each sheet on `contact-sheet-1.jpg` to place the figure. The table in `README.md` says the other figures are not approved.")
A("5. The enemies. " + q("All the enemies look really good, as well as the land areas", 284) + " was said when the enemy sheets were `EN1` to `EN27` and the lands were `LA1` to `LA6`. Enemy sheets drawn later are working.")
A("6. The take shown. Where a picture was drawn more than once, the round's README has a column for the take shown to him. I took that take. The list of these is under Candidates below.")
A("7. Strips of Round 4. A strip (a death, a danger mark, the chest opening, the evolution) exists as a stamped strip and as clean moments, one file each. The task says to use the clean file, and `REFERENCE-PLAN.md` says to copy the clean original. So each moment is a row and the key ends in `_m1`, `_m2` and so on.")
A("8. `FX6` base files. The clean folder also holds a base picture for each danger mark (the ground before the mark is laid). They are ingredients and were not shown to him as pictures. They are left out.")
A("9. " + q("Stable cosmetics, and outfitter look really good", 309) + " is read by `PLAN.md` line 324 as `UI8`. That the two screens of `UI8` are the Stable (`UI8-1`) and the Outfitter, which sells the cosmetics (`UI8-2`), is the reading of Project Planner, not of `PLAN.md`.")
A("10. " + q("The new treasure screens look great and the evolve cards", 441) + " is read as every picture of `UI13` (the chest) and `UI14` (the evolution, the fusion and the card frame). `PLAN.md` names no id here (line 466). The ids are the reading of Project Planner.")
A("11. " + q("Both the heights look good to me", 449) + " is read by `PLAN.md` as `UI18-1` and `UI18-2`. The change he states in the same breath is carried on `UI18-2` alone, because he says it of the phone.")
A("12. " + q("The first views look really good", 313) + " is read by `PLAN.md` as the finished views. `PLAN.md` names no id. That they are `SC1` to `SC6` is the reading of Project Planner.")
A("13. " + q("all of these look great", 298) + " is said of the armour he was shown. The sets are on `CO1` and `CO2`. " + q("I really like the dice too nice touch", 298) + " [dice = dyes] is read as `CO3` and `CO4`.")
A("14. The app icon. He first leaned to `UI9-2`, then said " + q("UI9-4 is my pick for the icon", 357) + ". Only `UI9-4` is in.")
A("15. `UI12-1`. Two clean takes exist. I compared both with the stamped tile he was shown, in memory. Take 2 matches it and take 1 does not, so take 2 is taken.")
A("16. `UI2-1`, `UI5-1`, `UI6-2`. The file named take 2 has the same blob as the file with the plain name. I took the plain name.")
A("17. The `changes` column holds his stated change to that picture, as his words, then the date and the line in round brackets. Where more than one change applies they are joined with ` | `.")
A("18. The look in motion. He approved the look of the videos. The clips are not in the repo. My first list took the one still of Motion Test 04 under the key `ACE2`. The lead ruled it out, because `PLAN.md` line 244 says he has named no still. It is a working picture and `README.md` says so.")
A("19. `MO1-1` carries the words `reading to confirm` in the `what` column and in `keys.json`. The file name does not carry them, so no file is renamed when he confirms.")
A("")
A("## Ids of his with no file of their own")
A("")
A("- `KN1-1`, `MO1-1`, `MO4-1`, `MO5-3`, `MO7-1`, `MO9-3`, `MO2-2`, `MO12-3`: no single-figure file. The whole clean sheet is taken (reading 4).")
A("- The drake. His earlier pick of the drake of sheet `MO1` in red has no file. `MO14-2`, which he named later, is that drake in red and has its own clean tile.")
A("- The videos of the look: not in the repo. No picture stands for them in the list (reading 18).")
A("- `UI8`: no file has that key alone. The two screens are `UI8-1` and `UI8-2`.")
A("")
A("## Doubts, and the lead's ruling on each")
A("")
A("I sent these doubts to the lead with the first list of 173 rows. The lead answered with ruling APPROVED-1 on Dec 2, 2026. The list of 172 rows follows that ruling.")
A("")
A("1. `ACE2`. His words: " + q("I approved the look of the videos.", 225) + ". `PLAN.md` line 244 says he has not named a still picture. Ruling: out. It is a working picture.")
A(f"2. `FX6` and `FX7` ({grp(['FX6-', 'FX7-'])[0]} rows, {n(grp(['FX6-', 'FX7-'])[1])} bytes). His words: {q('All the new effects, mutations look great to me!', 433)}. `SHEETS-PLAN.md` reads the words as `FX4` to `FX7`. The reading in `PLAN.md` at line 464 says only the Round 4 effects and mutations. `FX6` shows each danger mark two ways, A and B. Ruling: in. His words did not choose between A and B. Where two approved pictures show two ways of one thing, the plan says which is built, and it is his to change. Neither picture is a fault of the other.")
A(f"3. `MU10` ({grp(['MU10-'])[0]} rows). Second ideas for Frost and Holy, another way to draw the steps of `MU6`. Ruling: in, on the same reading. Which picture a stage uses is the plan's to say.")
A(f"4. `CO3` and `CO4` ({grp(['CO3', 'CO4'])[0]} rows). The dyes. The word is dictated as dice. Ruling: in. Dyes is the reading `PLAN.md` gives at line 298.")
A("5. `MO1-1`. His word was the sheet id with no number. `PLAN.md` line 339 reads it as the Destrier and says to confirm. Ruling: in, and marked to confirm wherever it is listed.")
A("6. The size of the set. Ruling: keep the clean moment files. Nothing is swapped.")
A("")
A("Doubts I did not put to the lead as questions. They are written as cautions in `README.md`:")
A("")
A(f"- `SC1` to `SC6` ({grp(['SC'])[0]} rows). His praise is clear, but the views show things he changed later: the effects of Round 3, the unfilled danger marks, and the first interface kit.")
A("- `UI8-1` shows the old names and looks of the mutations. He asked for new names (line 433).")
A("- `MU9-2` shows the drake in the colour it was first drawn in. The drake he picked is `MO14-2`.")
A("")
A("## Left out, and why")
A("")
A("| What | Why |")
A("|---|---|")
A("| Weapons in play, `WE-EV1` to `WE-EV5`, `WE-FU1`, `WE-FU2` | " + q("for the most part. A lot of them look cool", 288) + ". He does not say good, great or right, and he faults the icons in the same sentence. `PLAN.md` line 319 says the pictures in play stay, which makes them working |")
A("| Codex, `UI7` | " + q("I love the Kodak", 309) + " praises the feature and then asks for more. `PLAN.md` line 351 says `UI7-1` was not spoken of |")
A("| `UI1-1`, `UI1-2`, the first interface kits | " + q("they both look really good!", 302) + " Then he asked for a new one: " + q("We should have him generate a new UI kit.", 358) + " and picked `UI17-1`. Listed in `REJECTED.tsv` as each alone |")
A("| Chest and evolution of Round 3, `UI4` | " + q("look pretty good as well", 304) + ", then he asks for more animation and calls the evolution screen mid. Replaced by `UI13` and `UI14` |")
A("| Store layout B | " + q("For the store, I might prefer a layout B", 445) + " is a lean, not a pick |")
A("| `UI9-2` | His first favourite for the icon. He then picked `UI9-4` |")
A("| `MO14-1`, `MO14-3`, `UI17-2`, the other figures of the mount sheets | Shown beside a pick of his and not picked |")
A("| `LA9` | Not taken. He named `LA7` and `LA8` and did not speak against `LA9`. It has a row in `REJECTED.tsv` that says so |")
A("| `PA1` to `PA4`, `PR1` to `PR6`, `CO5` to `CO8`, `UI7-1` | `PLAN.md` line 351: not said in his message |")
A("| The `ACE2` still of Motion Test 04 | He approved the look of the videos and named no still. Working, by the lead's ruling |")
A("| `UI10`, `UI11`, `UI15`, `UI16`, weapons and cosmetics of Round 4 | Not spoken of by id or by group in `PLAN.md` |")
A("| Everything of Rounds 5, 6 and 7 | Working. " + q("Looks great to me! Let's get to work on this", 558) + " answers a list of recommendations, not a picture. I found no words of his that name a picture of these rounds as right |")
A("| `FX6` base pictures | Ingredients, not pictures shown to him |")
A("")
A("## Candidates, where more than one file could be the picture")
A("")
A("The take shown is from the round's README. The stamped file with the plain name is take 1 in every case I checked.")
A("")
A("| Picture | Taken | Candidates |")
A("|---|---|---|")
for k, v in cand.items():
    cs = "<br>".join(f"take {t}: `{p}`" for t, p in v["candidates"].items())
    why = f"take {v['taken']}"
    if k.split()[1] in ("UI2-1", "UI5-1", "UI6-2"):
        why += " (same blob as take 2)"
    if len(v["candidates"]) == 1:
        why += " (the only clean file)"
    A(f"| `{k.split()[1]}` | {why} | {cs} |")
A("")
A("Every other row has one clean file and no other candidate, apart from the stamped copy of the same picture.")
A("")
A("## How the files were made")
A("")
A("- `build.py` holds the list as a spec and writes `APPROVED.tsv`, `keys.json` and `MANIFEST.sha256`. It reads each file from the repo through a pipe and writes no picture.")
A("- `gen_docs.py` writes `README.md`, `SETTLED-DIFFERENCES.md` and `REJECTED.tsv`, and stops if a quote is not on its line.")
A("- `make_sheets.py` writes the six contact sheets. I opened all six and looked: labels readable, nothing cut, no blank cell inside a group. Sheet 1 was made again after `ACE2` left the list, and I looked at it again.")
A("- `gen_notes.py` writes this file.")
A("- `verify.py` proves the list and writes `VERIFY.txt`.")
A("- The repo at `/tmp/dk_integrate` was only read. Twice I held a text copy of a plan file in `/dev/shm` for a moment and deleted it. No picture was written outside this folder.")
A("")
A("## Not checked")
A("")
A(f"- I did not open each of the {len(rows)} pictures at full size. I looked at each as a thumbnail on the contact sheets.")
A("- I did not read the other chats' records. A word of his that is not in `PLAN.md` is not in this list.")
A("- The reading of which figure on a mount sheet is his rests on the order of the options on the sheet, left to right, and on the sheet's README text.")
text = "\n".join(L) + "\n"
assert all(ord(c) < 127 for c in text) and "!" not in re.sub(r'"[^"]*"', "", text)
open(os.path.join(HERE, "NOTES.md"), "w", encoding="utf-8").write(text)
print("NOTES.md", len(text), "chars")
