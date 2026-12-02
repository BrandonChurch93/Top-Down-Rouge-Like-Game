#!/usr/bin/env python3
"""Edits to GAME-PLAN-systems.md and GAME-PLAN-catalogue.md for rulings LR333 to LR477.

Run:  python3 apply.py --root <copy of the repository>
      python3 apply.py --root <copy> --check-only     (changes nothing, prints what it would do)
      python3 apply.py --root <base copy> --table     (changes nothing in the copy, writes EDITS.md beside this script)

Rules (COMMON.md):
- An edit applies only if its `old` stands exactly once in its file. If any edit finds
  0 or more than 1, nothing is changed in any file, the edit is printed, exit code 1.
- All edits of a file are checked against the file as it is, then applied together.
  No `old` may overlap another, and no `old` may reach into section 14 of the systems file.
- A second run sees every `new` in place and every `old` gone, changes nothing, says so, exit 0.
- A plain run also writes edits.json beside this script.
Python 3 standard library only.
"""
import argparse
import json
import os
import sys

SYS = "game-plan/GAME-PLAN-systems.md"
CAT = "game-plan/GAME-PLAN-catalogue.md"
FILES = [SYS, CAT]

# Lines that are not this integrator's: from this heading up to (not including) the next one.
FENCED = {SYS: ("## 14. Still Brandon's to decide", "## Decision records")}

EDITS = [
    {
        "id": "SY01",
        "ruling": "LR374",
        "file": SYS,
        "old": "Victory offers Next Level, Upgrades, Retry and Main Menu.",
        "new": "Victory offers Next Level, which reads `CONTINUE` on a lord's level (LR374), Upgrades, Retry and Main Menu.",
        "note": "Section 2 step 11 named one main button for every Victory; LR374 (RULINGS-6.md line 86, R41): `NEXT LEVEL` on levels 1 to 9, `CONTINUE` on every lord's level, the four buttons stay.",
    },
    {
        "id": "SY02",
        "ruling": "LR349 (4)",
        "file": SYS,
        "old": "controller B is Back and does nothing on the card screen; Escape does not close a hand (LR28; exact rules C6).",
        "new": "controller B is Back and does nothing on the card screen, except inside the pick step of Hold and Banish, where Back does what the step's `Cancel` does and nothing else; Escape does not close a hand (LR28; LR349 (4); exact rules C6).",
        "note": "Section 5, card screen keys: `does nothing on the card screen` is untrue inside the pick step; LR349 (4) (RULINGS-6.md line 52, R16 point 4): Back does what the step's `Cancel` does and nothing else, and never closes the hand.",
    },
    {
        "id": "SY03",
        "ruling": "LR374",
        "file": SYS,
        "old": "Victory, then Next Level plays the mount reveal (to be drawn)",
        "new": "Victory, then `CONTINUE` (LR374) plays the mount reveal (to be drawn)",
        "note": "Section 8, after a lord's first defeat: the button that plays the mount reveal is `CONTINUE`, not Next Level; LR374 (RULINGS-6.md line 86): on every lord's level the first defeat plays the mount reveal.",
    },
    {
        "id": "SY04",
        "ruling": "LR441",
        "file": SYS,
        "old": "locked ones as dark shapes with a tooltip naming the lord who gives it.",
        "new": "locked ones as dark shapes with a lock line in the detail area naming the lord who gives it (LR441).",
        "note": "Section 8, the Stable: a locked mount has no tooltip; LR441 (RULINGS-6.md line 192, M64): in the detail area a locked mount shows its lock line; LR442 (line 193) gives its two lines, `Beat {lord}` first.",
    },
    {
        "id": "SY05",
        "ruling": "LR460 (5)",
        "file": SYS,
        "old": "- Tapping a land opens its ten levels (UI12-2 is the phone view).",
        "new": "- Tapping a land opens its land tip, whose `ENTER` opens its ten levels (LR460 (5); UI12-2 is the phone view).",
        "note": "Section 9, the world map: a tap no longer opens the levels at once; LR460 (5) (RULINGS-7.md line 11, TX5): the land's action in the land tip is `ENTER` and it opens the Land view; the tip is the map's detail area (LR414, RULINGS-6.md line 156).",
    },
    {
        "id": "SY06",
        "ruling": "LR349 (4)",
        "file": SYS,
        "old": "on the card and chest screens it does nothing (LR28).",
        "new": "on the card and chest screens it does nothing, except inside the pick step of Hold and Banish, where it does what the step's `Cancel` does and nothing else (LR28; LR349 (4)).",
        "note": "Section 11, opening paragraph: same sentence as SY02 said of every screen; LR349 (4) (RULINGS-6.md line 52).",
    },
    {
        "id": "SY07",
        "ruling": "LR243 (2) and (3), kept by LR414, LR417, LR423, LR441",
        "file": SYS,
        "old": "| Locked tooltip | What opens it | Close | Any locked thing | no picture yet |",
        "new": "| Locked tooltip | What opens it | Close | A locked thing on a screen with no detail area (a locked row of the Main menu); where the screen has a detail area the lock line stands there (LR243 (2) and (3)) | no picture yet |",
        "note": "Section 11 screen table: `Any locked thing` is untrue since the map, the Land view, the Loadout and the Stable show the lock line in their detail area (LR414, LR417, LR423, LR441; RULINGS-6.md lines 156, 159, 168, 192); the words for where the tooltip stays are LR243 (3)'s (LEAD-RULINGS.md line 330).",
    },
    {
        "id": "SY08",
        "ruling": "LR374",
        "file": SYS,
        "old": "Next Level opens the next level's Loadout, or after a lord the mount reveal (exact rules F6)",
        "new": "Next Level opens the next level's Loadout; on a lord's level the button reads `CONTINUE` and plays the mount reveal on the first defeat (LR374; exact rules F6)",
        "note": "Section 11 screen table, Victory row: Next Level does not play the mount reveal; LR374 (RULINGS-6.md line 86): `CONTINUE` on every lord's level, the first defeat plays the mount reveal.",
    },
    {
        "id": "SY09",
        "ruling": "LR453, LR456",
        "file": SYS,
        "old": "| Continue, skip on a later viewing |",
        "new": "| `CONTINUE` on the Ending, `WORLD MAP` on the Credits in the finale; Back alone on a later viewing of the Credits (LR453, LR456) |",
        "note": "Section 11 screen table, Campaign end and credits row: a later viewing has no skip and the finale's buttons are named; LR453 and LR456 (RULINGS-6.md lines 207 and 210); the cell's words are the lead's, LEAD-ANSWERS.md A5 point 4, letter for letter.",
    },
    {
        "id": "SY10",
        "ruling": "LR408",
        "file": SYS,
        "old": "| Any screen (exact rules H7) |",
        "new": "| Any screen, but it is not drawn over live play (LR408; exact rules H7) |",
        "note": "Section 11 screen table, Progress cannot be saved row: `Any screen` is untrue for the ride itself; LR408 (RULINGS-6.md line 147, M31) is rule BN (line 108): `It is not drawn over live play.`",
    },
    {
        "id": "SY11",
        "ruling": "LR349 (4)",
        "file": SYS,
        "old": "on the card and chest screens Back does nothing (D51; exact rules C6 and I4).",
        "new": "on the card and chest screens Back does nothing, except inside the pick step of Hold and Banish, where it does what the step's `Cancel` does and nothing else (D51; LR349 (4); exact rules C6 and I4).",
        "note": "Section 12, settings rules: same sentence as SY02 and SY06; LR349 (4) (RULINGS-6.md line 52).",
    },
    {
        "id": "SY12",
        "ruling": "LR408",
        "file": SYS,
        "old": "and with flashing Off no cue is a bright flash.",
        "new": "and with flashing Off no cue is a bright flash. A save that fails while the ride is live gives its cue, the sound and the banner together, on the first screen after it where the banner stands (LR408: the banner is not drawn over live play), so the sound is never heard without its picture.",
        "note": "Section 13, the cues that carry meaning: with rule BN the save banner is not drawn over live play, so the bullet's `each also has a picture` needed the lead's answer; sentence added at the bullet's end, the lead's words letter for letter (LEAD-ANSWERS.md A5 point 1, PROPOSAL of Project Planner).",
    },
    {
        "id": "SY13",
        "ruling": "LR374",
        "file": SYS,
        "old": "| Next Level, Upgrades, Retry, Main Menu |",
        "new": "| Next Level (`CONTINUE` on a lord's level, LR374), Upgrades, Retry, Main Menu |",
        "note": "Section 11 screen table, Victory row, Player can cell: the main button reads `CONTINUE` on a lord's level; LR374 (RULINGS-6.md line 86); the cell's words are the lead's, LEAD-ANSWERS.md A5 point 4, letter for letter.",
    },
    {
        "id": "SY14",
        "ruling": "LR77 (LEAD-ANSWERS.md A5 point 5)",
        "file": SYS,
        "old": "the two colour sets for the danger marks",
        "new": "the three colour sets for the danger marks",
        "note": "Section 12, opening line: the settings file owns the count (LR77) and holds three (`default`, `red_green`, `blue_yellow`); an old slip, not from today's rulings; the lead's words, LEAD-ANSWERS.md A5 point 5, which give no citation for this line.",
    },
    {
        "id": "SY15",
        "ruling": "LR77 (LEAD-ANSWERS.md A5 point 5)",
        "file": SYS,
        "old": "there are two colour sets (D49)",
        "new": "there are three colour sets (D49; `GAME-PLAN-settings.md`, Three danger-mark colour sets)",
        "note": "Section 12, Danger marks bullet: same count as SY14; the lead's words, LEAD-ANSWERS.md A5 point 5, letter for letter.",
    },
    {
        "id": "SY16",
        "ruling": "LR225, LR233 (LEAD-ANSWERS.md A13)",
        "file": SYS,
        "old": "clear for the six lines once its second take passes (LR111).",
        "new": "clear for the six lines (LR111). The second take is drawn (`MO16-1`); both takes meet the six places as now worded (LR225), the first take is the working picture (LR233), and which of the two is the picture is Brandon's to pick (LR225 (3)).",
        "note": "Section 7, Animals with no mane, White Hart bullet: `once its second take passes` is overtaken; LR225 (LEAD-RULINGS.md line 303): `MO15-1 and MO16-1 both meet the six places`, the pick is Brandon's; LR233 (line 320): the working picture is the first take. Old work the first integration missed; the lead's words, LEAD-ANSWERS.md A13, letter for letter.",
    },
    {
        "id": "SY17",
        "ruling": "LR225 (3), LR233 (LEAD-ANSWERS.md A13)",
        "file": SYS,
        "old": "MO15-1; the second take replaces the reference only when it passes and is picked, with the six clear places in section 7 (LR111)",
        "new": "MO15-1, the working picture (LR233); the second take, `MO16-1`, is drawn and replaces it only if Brandon picks it (LR225 (3)); the six clear places are in section 7 (LR111)",
        "note": "Section 8, mount table, White Hart row, third cell: `only when it passes and is picked` is overtaken; LR225 (3) (LEAD-RULINGS.md line 303): until he picks, MO15-1 stays the picture; LR233 (1) (line 320). The lead's words, LEAD-ANSWERS.md A13, letter for letter.",
    },
    # GAME-PLAN-catalogue.md: read whole, no sentence is made untrue by LR333 to LR477. No edit.
]

HERE = os.path.dirname(os.path.abspath(__file__))


def line_of(text, pos):
    return text.count("\n", 0, pos) + 1


def fenced_span(rel, text):
    if rel not in FENCED:
        return None
    start_mark, end_mark = FENCED[rel]
    a = text.find("\n" + start_mark)
    b = text.find("\n" + end_mark)
    if a < 0 or b < 0 or b < a:
        return "missing"
    return (a + 1, b + 1)


def show(e, why):
    print("EDIT %s (%s) in %s: %s" % (e["id"], e["ruling"], e["file"], why))
    print("  old: %s" % e["old"])
    print("  new: %s" % e["new"])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", required=True)
    ap.add_argument("--check-only", action="store_true")
    ap.add_argument("--table", action="store_true", help="write EDITS.md from a copy the edits are not yet in")
    args = ap.parse_args()

    ids = [e["id"] for e in EDITS]
    if len(ids) != len(set(ids)):
        print("FAIL: an edit id is used twice")
        return 1
    for e in EDITS:
        if e["file"] not in FILES:
            print("FAIL: %s names a file that is not mine: %s" % (e["id"], e["file"]))
            return 1
        if not e["old"] or e["old"] == e["new"] or "\u2014" in e["new"]:
            print("FAIL: %s has an empty or unchanged old, or an em dash" % e["id"])
            return 1

    texts = {}
    for rel in FILES:
        path = os.path.join(args.root, rel)
        if not os.path.isfile(path):
            print("FAIL: file not found: %s" % path)
            return 1
        with open(path, encoding="utf-8", newline="") as f:
            texts[rel] = f.read()

    # 1. Check every edit against the files as they are.
    pending, done, bad = [], [], 0
    places = {rel: [] for rel in FILES}
    for e in EDITS:
        text = texts[e["file"]]
        n_new = text.count(e["new"])
        n_old = text.count(e["old"]) - n_new * e["new"].count(e["old"])
        if n_old == 1 and n_new == 0:
            # position of the one `old` that is not inside a `new`
            pos = text.find(e["old"])
            fence = fenced_span(e["file"], text)
            if fence == "missing":
                show(e, "the headings that fence section 14 were not found")
                bad += 1
                continue
            if fence and pos < fence[1] and pos + len(e["old"]) > fence[0]:
                show(e, "old reaches into section 14, which is not this integrator's")
                bad += 1
                continue
            places[e["file"]].append((pos, pos + len(e["old"]), e))
            pending.append(e)
        elif n_old == 0 and n_new == 1:
            done.append(e)
        else:
            show(e, "old found %d times, new found %d times (wanted 1 and 0, or 0 and 1)" % (n_old, n_new))
            bad += 1
    for rel in FILES:
        spans = sorted(places[rel], key=lambda s: s[0])
        for (a0, a1, ea), (b0, b1, eb) in zip(spans, spans[1:]):
            if b0 < a1:
                show(ea, "old overlaps the old of %s" % eb["id"])
                bad += 1
    if pending and done:
        for e in pending:
            show(e, "not yet applied while other edits are already in place (half-applied copy)")
        bad += 1
    if bad:
        print("NOTHING CHANGED: %d problem(s). Exit 1." % bad)
        return 1

    # 2. Report or apply.
    if args.table:
        if done:
            print("FAIL: --table needs a copy the edits are not yet in")
            return 1
        rows = ["# Edits of /root/systems_integrator", "",
                "%d edits in 1 file. Line numbers are those of the base copy (origin/main). "
                "`GAME-PLAN-catalogue.md`: no edit." % len(EDITS), "",
                "| id | ruling | file and line | old (first 160 letters) | new (first 240 letters) |",
                "|---|---|---|---|---|"]

        def cell(s, n):
            return s[:n].replace("|", "\\|").replace("\n", " ")
        for e in EDITS:
            pos = texts[e["file"]].find(e["old"])
            rows.append("| %s | %s | `%s`:%d | %s | %s |" % (
                e["id"], e["ruling"], e["file"], line_of(texts[e["file"]], pos),
                cell(e["old"], 160), cell(e["new"], 240)))
        with open(os.path.join(HERE, "EDITS.md"), "w", encoding="utf-8") as f:
            f.write("\n".join(rows) + "\n")
        print("EDITS.md written: %d rows." % len(EDITS))
        return 0

    if not pending:
        for rel in FILES:
            n = sum(1 for e in EDITS if e["file"] == rel)
            lines = texts[rel].count("\n")
            print("%s: 0 edits applied (%d already in place), lines %d before, %d after" % (rel, n, lines, lines))
        print("Every new is in place and every old is gone. Nothing changed. Exit 0.")
        return 0

    for rel in FILES:
        text = texts[rel]
        before = text.count("\n")
        out = text
        for a, b, e in sorted(places[rel], key=lambda s: s[0], reverse=True):
            out = out[:a] + e["new"] + out[b:]
        after = out.count("\n")
        n = len(places[rel])
        if args.check_only:
            for a, b, e in sorted(places[rel], key=lambda s: s[0]):
                print("would apply %s (%s) at %s line %d" % (e["id"], e["ruling"], rel, line_of(text, a)))
            print("%s: %d edits would be applied, lines %d before, %d after" % (rel, n, before, after))
        else:
            if n:
                with open(os.path.join(args.root, rel), "w", encoding="utf-8", newline="") as f:
                    f.write(out)
            print("%s: %d edits applied, lines %d before, %d after" % (rel, n, before, after))
    if args.check_only:
        print("Check only: nothing changed. Exit 0.")
        return 0
    with open(os.path.join(HERE, "edits.json"), "w", encoding="utf-8") as f:
        json.dump(EDITS, f, indent=2, ensure_ascii=False)
        f.write("\n")
    print("edits.json written: %d edits." % len(EDITS))
    return 0


if __name__ == "__main__":
    sys.exit(main())
