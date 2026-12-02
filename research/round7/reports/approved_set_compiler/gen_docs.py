#!/usr/bin/env python3
"""Writes README.md, SETTLED-DIFFERENCES.md and REJECTED.tsv from APPROVED.tsv
and PLAN.md at 5cf695e2. Every quote is checked to be an exact part of the
PLAN.md line it is said to come from."""
import csv, os, re, subprocess
HERE = os.path.dirname(os.path.abspath(__file__))
REPO, REV = "/tmp/dk_integrate", "5cf695e2"
PLAN_LINES = subprocess.run(["git", "-C", REPO, "show", f"{REV}:PLAN.md"], check=True,
                            stdout=subprocess.PIPE).stdout.decode("utf-8").split("\n")
rows = list(csv.DictReader(open(os.path.join(HERE, "APPROVED.tsv"), encoding="utf-8"), delimiter="\t",
                           quoting=csv.QUOTE_NONE))


def hdate(ln):
    for i in range(ln - 1, -1, -1):
        m = re.match(r"^## Brandon's (?:words|answers?) of (.*)$", PLAN_LINES[i])
        if m:
            return m.group(1)
    return None


def q(ln, text):
    assert text in PLAN_LINES[ln - 1], (ln, text)
    return text


def grp(k):
    if k.startswith(("KN", "MO")): return "Knight and mounts"
    if k.startswith("EN"): return "Enemies"
    if k.startswith("LA"): return "Lands"
    if k.startswith("SC"): return "Finished game views"
    if k.startswith("CO"): return "Armour looks and dyes"
    if k.startswith("FX"): return "Effects and danger marks"
    if k.startswith("MU"): return "Mutations"
    if k.startswith(("UI9", "UI17")): return "Icon and interface kit"
    if k.startswith("UI"): return "Screens"
    raise SystemExit("no group for " + k)


GROUPS = ["Knight and mounts", "Enemies", "Lands", "Finished game views", "Armour looks and dyes",
          "Effects and danger marks", "Mutations", "Screens", "Icon and interface kit"]

# his words, each once, in the order of the list
words = []
for r in rows:
    k = (r["his_words"], r["date"], r["plan_line"], r["tier"])
    if k not in words:
        words.append(k)
wid = {k: f"W{i + 1}" for i, k in enumerate(words)}
READINGS = {
    282: "[night = knight]",
    283: "[`MO1` with no number is read as `MO1-1`, the Destrier, to confirm; `mo1-6 (but red?)` is the Wingless Drake, later picked in red as `MO14-2`]",
    284: "[the enemies = `EN1` to `EN27`; the land areas = `LA1` to `LA6`]",
    298: "[dice = dyes; the armour sets are on `CO1` and `CO2`, the dyes on `CO3` and `CO4`]",
    303: "[hood = HUD]",
    308: "[the loadout screen is `UI6-2`]",
    309: "[the Stable is `UI8-1`, the Outfitter is `UI8-2`]",
    313: "[first views = finished views, `SC1` to `SC6`]",
    433: "[the new effects = `FX4` to `FX7`; the mutations = `MU5` to `MU10`]",
    441: "[the new treasure screens = `UI13`; the evolve cards = `UI14`]",
    449: "[the heights = the HUDs, `UI18-1` on an iPad and `UI18-2` on an upright phone]",
}
n_rows = len(rows)
LOOK = (225, "Darn, he sent me a couple videos. I approved the look of the videos.")
assert LOOK[1] in PLAN_LINES[LOOK[0] - 1]
n_named = sum(1 for r in rows if r["tier"] == "named")
n_set = n_rows - n_named
total_bytes = sum(int(r["bytes"]) for r in rows)

SETTLED = [
    ("The title word",
     [(677, "I noticed that he's still looking at UI menus with the wrong game title on them. That's OK with me as long as he's aware that the game title has changed and he's accounting for that."),
      (13, "Dusk Knight")],
     "`UI5-1` and `UI17-1` carry the word `ROUGELITE`. It is the old placeholder of Round 3. The game's title is DUSK KNIGHT, and it is set by code. The painted word is never copied."
     " The date of the name: Nov 28, 2026, between about 4:05 and 4:08 PM MT (`PLAN.md` line 9).",
     "UI5-1, UI17-1"),
    ("The boss's health bar on the phone",
     [(449, "on iPhone it's a bit weird that the bosses health bar isn't centered in that open space it's kind of just pushed all the way to the left touching the weapons. I think it should be centered right there in that space or just use all the available space right there.")],
     "On `UI18-2` the bar sits at the left and touches the weapon slots. In the game it is centred in the open space or uses all of it.",
     "UI18-2"),
    ("The main menu",
     [(305, "I like the resume button, but instead of New run I think we should have it say like level select or something, and then below that we should have upgrades, we can also just toss the setting since the setting icon is already in the top right hand corner. It would be nice if we replaced that with like a gold counter kinda like how the second UI is set up")],
     "`UI5-1` gives the look. The buttons differ: Resume stays, New Run becomes Level Select, Upgrades sits below it, the Settings button goes, and a gold counter is added as on `UI5-2` [the second UI = `UI5-2`].",
     "UI5-1"),
    ("The danger marks are filled",
     [(290, "The enemy danger marks are pretty cool and very helpful for a game like this. I kinda wish they were like filled in though maybe not the same color as the border but a lighter transparency color think like Diablo handles this it's like the border is like really dark, kinda like it is now, but the inner is also filled in but more transparent, and then we could have like an animated arrow like pointing direction the attacks gonna go or like an animated cylinder or something that moves for the circle we could have it kinda like spinning in a circle indicating that this is how he's going to attack.")],
     "Said of the Round 3 marks (`FX3`). The Round 4 marks (`FX6-1` to `FX6-9`) were drawn to these words and are approved. The finished views `SC1` to `SC6` still show the Round 3 marks, with no fill. In the game a mark has a dark border, a lighter see-through fill and movement.",
     "SC1 to SC6"),
    ("Which attacks get a mark on the ground",
     [(725, "I just wanna make sure we're not doing that for all enemies right? Cause if so, it would be an absolute mess on screen. We should only do that for like elite and bosses or attacks aren't just a swing in front of them when it actually go across the map and aren't projectiles either things that happen fast you can't really predict")],
     "The look of each mark on `FX6` and `FX7` is approved. Which attack carries a mark follows these words. `FX6-1` shows a mark for a regular enemy's bolt, and `FX7-1` and `FX7-2` each show the bolt mark.",
     "FX6-1 to FX6-9, FX7-1, FX7-2"),
    ("Achievements, not Deeds",
     [(309, "Deeds is a clever name for achievements, but I really think achievements is probably more straightforward for users.")],
     "`UI8-2` carries the label `DEED ONLY`. In the game the word is Achievement.",
     "UI8-2"),
    ("The mutations are renamed",
     [(433, "But we gotta rename those mutations. Everything is just something step and they don't all apply to the feet anymore.")],
     "The clean pictures `MU5` to `MU10` carry no words. The names come from the plan, not from any label of Round 4. `UI8-1` shows six older mutation names; they are placeholders.",
     "MU5 to MU10, UI8-1"),
    ("The effects of Round 3 are not the effects of the game",
     [(289, "Now, when we get to the effects, they're all pretty much lackluster. They need to look a lot better.")],
     "Said in the same message as his words on the finished views. `SC1` to `SC6` show weapon effects of Round 3. The approved effects are `FX4` and `FX5`.",
     "SC1 to SC6"),
]
for _t, qs, _n, _k in SETTLED:
    for ln, text in qs:
        q(ln, text)

REJECTED = [
    ("The Blender knight (the knight and horse made in Blender)", 251,
     "as of right now, what he gave me a blender doesn't really look amazing. I know we haven't settled on what the look of the night should be in the enemies and so on or the areas, but just pointing that out, comparing the two side-by-side, painted does look better."),
    ("The Blender knight: the game is painted", 259, "Let's just go with the painted game."),
    ("The Round 3 effects (FX1, FX2)", 289,
     "Now, when we get to the effects, they're all pretty much lackluster. They need to look a lot better."),
    ("The Round 3 world map (UI6-1)", 307,
     "The world map can definitely be better. I don't like the way it looks currently let's come up with some better ideas for that."),
    ("Mutations that all sit at the feet (MU1 to MU4)", 294,
     "I do have some major issues with the mutations themselves. They all seem to be related to the mount's feet. This should not be the case mutations will stack. They all can't be happening on the feet"),
    ("The two first names (Steedshift, Hoofstorm)", 17, "I think we can do a bit better than that!"),
    ("The menu he asked to regenerate (read as UI5-4; the other reading is UI5-2)", 306,
     "I feel like we should probably regenerate the menu. It definitely doesn't look as good as the main menu screen."),
    ("LA9, the land that mixes fae and heavenly: not taken, he named LA7 and LA8", 429,
     "can we do LA7 and LA8?"),
    ("The Round 3 evolution screen as it was (UI4-2)", 304,
     "The evolution screen is a bit mid to be honest it doesn't look bad but really what's going to make it as you really feel like these two objects are forming together"),
    ("The icons of some evolved weapons of Round 3 (he names the sword)", 288,
     "the icons for some of them are a bit bland like the sword for example, it hardly even changes it doesn't feel like some super powerful evolved weapon when you look at the icon."),
    ("The two first interface kits each on its own (UI1-1, UI1-2)", 358,
     "We should have him generate a new UI kit. The one on the left looks better color wise, but the one on the right has that seal with the fern leaves coming out of it and it looks really good. Maybe we can make a third option a combination of the two?"),
    ("The Round 3 danger marks with no fill (FX3)", 290,
     "I kinda wish they were like filled in though maybe not the same color as the border but a lighter transparency color"),
    ("A magic weapon to start with", 224,
     "I actually don't think we should have a magic weapon to start with. I think all magic item should be weapons that you pick up"),
]
with open(os.path.join(HERE, "REJECTED.tsv"), "w", encoding="utf-8", newline="") as f:
    f.write("what\this_words\tdate\tplan_line\n")
    for what, ln, text in REJECTED:
        q(ln, text)
        d = hdate(ln) if ln > 100 else "no time given in PLAN.md; said of the two names offered on Nov 27, 2026 (section Name)"
        f.write(f"{what}\t{text}\t{d}\t{ln}\n")

# SETTLED-DIFFERENCES.md -------------------------------------------------------
o = []
o.append("# Dusk Knight: settled differences on the approved pictures\n")
o.append("Each entry is a change Brandon stated to a picture that is approved, or to a thing an approved picture shows. "
         "Quotation marks hold his words alone, copied from `PLAN.md` at `5cf695e2`. "
         "Square brackets hold readings of dictated words. The lines under `What it means` are the lead's readings from `PLAN.md`, not his words.\n")
o.append("Where a picture and an entry here differ, the entry holds. A build chat does not copy the difference from the picture.\n")
for i, (title, qs, note, keys) in enumerate(SETTLED, 1):
    o.append(f"## {i}. {title}\n")
    for ln, text in qs:
        d = hdate(ln) if ln > 100 else "Nov 28, 2026, between about 4:05 and 4:08 PM MT"
        rd = {677: " [he = the reference chat]", 290: "", 13: " [the name, as he spelled it]"}.get(ln, "")
        o.append(f"- His words: \"{text}\"{rd}")
        o.append(f"- Date: {d}. `PLAN.md` line {ln}.")
    o.append(f"- Pictures it touches: {keys}.")
    o.append(f"- What it means: {note}\n")
o.append("## Not differences\n")
o.append("- Words of his that asked for more pictures and changed none of these: the armour sets and the dyes doubled (`PLAN.md` line 298), two more lands (line 429), the chest and the evolution made to feel more animated (line 304; the Round 4 pictures `UI13` and `UI14` answer it and are approved).")
o.append("- Working rules of the lead are not in this file. They are in `game-plan/LEAD-RULINGS.md`.\n")
open(os.path.join(HERE, "SETTLED-DIFFERENCES.md"), "w", encoding="utf-8").write("\n".join(o))

# README.md --------------------------------------------------------------------
o = []
o.append("# Approved reference pictures\n")
o.append(f"This folder holds the {n_rows} reference pictures of Dusk Knight that Brandon has approved. "
         "A build chat judges its work against these pictures.\n")
o.append("The lead (Project Planner) laid the folder on Dec 2, 2026, from `PLAN.md` at commit `5cf695e2`. "
         "Before that day the folder held no picture, on purpose.\n")
o.append("Quotation marks in this file hold Brandon's words alone, copied character for character from `PLAN.md`. "
         "Square brackets after a quote hold a reading of dictated words. In the table of his words the brackets also name the keys the words are read to cover. Whose reading that is, the rule below says. Names of files, keys and labels are in code marks.\n")
o.append("## What is here\n")
o.append(f"- {n_rows} pictures, all PNG. Each is a byte-for-byte copy of a clean file in the repo (no label burned in), under a new name: `Dusk Knight - Approved - <KEY> - <What> - <W>x<H>.png`.")
o.append("- `MANIFEST.sha256`: the SHA-256 of every picture.")
o.append("- `keys.json`: every key with its file, in the order of the list.")
o.append("- `APPROVED.tsv`: the full list. For each picture it gives the key, the tier, his words, the date, the line in `PLAN.md`, the path the copy came from, the git blob id, the SHA-256, the size and his stated changes. It is tab separated and has no quoting: read it with quoting off.")
o.append("- `SETTLED-DIFFERENCES.md`: each change he stated to an approved picture, in his words.")
o.append("- `REJECTED.tsv`: each direction he rejected, in his words, and one land he was shown and did not take (`LA9`).")
o.append(f"- `contact-sheet-1.jpg` to `contact-sheet-6.jpg`: every picture as a thumbnail with its key under it.\n")
o.append("## The rule\n")
o.append("- Approved: a picture his words name by its id as his pick or favourite, or a group of pictures his words say look good, great or right. Each has the quote and the date from `PLAN.md`. Only these are in this folder. Only these are targets for a critic.")
o.append("- Working: every picture of Rounds 5, 6 and 7, and everything of Rounds 1 to 4 that he did not name. A part is built from them. They are shown to him in statuses and at the play reviews. They are not targets for a critic until he approves them. Where a working picture and an approved picture of the same thing differ in look, the approved one wins.")
o.append("- Settled differences: his alone. Where his words changed something an approved picture shows, his words hold and the picture is not copied on that point. They are listed below and in `SETTLED-DIFFERENCES.md`.")
o.append("- Rejected or not taken: in `REJECTED.tsv`, in his words with dates. One row, `LA9`, is a land he did not take when he named `LA7` and `LA8`; he did not speak against it. Nothing in this folder comes from any of them.\n")
o.append("The two tiers in the list:\n")
o.append(f"- `named` ({n_named} pictures): his words carry the id.")
o.append(f"- `set` ({n_set} pictures): his words praise a group or a screen. Where `PLAN.md` names the ids, they are its reading: `EN1` to `EN27` and `LA1` to `LA6` on line 318, `UI6-2` and `UI8` on line 324, `CO1` to `CO4` on line 342, `UI18-1` and `UI18-2` on line 449. Where `PLAN.md` names none, they are the reading of Project Planner of Dec 2, 2026 (ruling APPROVED-1), and Brandon's to change: `SC1` to `SC6`; `FX4` to `FX7` and `MU5` to `MU10`; `UI13` and `UI14`; `UI8-1` and `UI8-2` as the two screens of `UI8`.\n")
o.append("## How to check the files\n")
o.append("Run this inside `references/approved/`:\n")
o.append("```\nsha256sum -c MANIFEST.sha256\n```\n")
o.append(f"Every line must end in `OK`. There are {n_rows} lines. The pictures total {total_bytes:,} bytes.\n")
o.append("## A sheet with more than one figure\n")
o.append("The pictures of Round 3 for the knight and seven mounts are whole sheets, because no file of the single figure exists in the repo. On each of these sheets one figure is approved and the others are not.\n")
o.append("| Key | The approved figure | The others on the sheet |")
o.append("|---|---|---|")
SHEETFIG = [
    ("KN1-1", "The left figure: the knight on the horse as the game's camera sees him", "The front view and the third view (rider, lance and horse apart) show the same knight. He named the game view"),
    ("MO1-1", "Top left: the Destrier. A reading, to confirm", "Dire Wolf, War Bear, Great Stag, Giant Boar and Wingless Drake as first drawn. Not approved from this sheet"),
    ("MO4-1", "Left: Dire Wolf, option 1", "Options 2 and 3. Not approved"),
    ("MO5-3", "Right: War Bear, option 3, ivory white", "Options 1 and 2. Not approved"),
    ("MO7-1", "Left: Giant Boar, option 1", "Options 2 and 3. Not approved"),
    ("MO9-3", "Right: Sabre Cat, option 3, spotted", "Options 1 and 2. Not approved"),
    ("MO2-2", "Top middle: the Aurochs", "Sabre Cat, War Ram, Gryphon and Nightmare as first drawn. Not approved from this sheet"),
    ("MO12-3", "Right: Gryphon, option 3, pale grey", "Options 1 and 2. Not approved"),
]
have = {r["key"] for r in rows}
for k, a, b in SHEETFIG:
    assert k in have
    o.append(f"| `{k}` | {a} | {b} |")
o.append("")
o.append("The enemy sheets `EN1` to `EN27`, the armour sheets `CO1` and `CO2` and the dye sheets `CO3` and `CO4` are approved whole. On `CO2` the two figures at the bottom are studies of the rider's build, not armour sets (`PLAN.md` line 342).\n")
o.append("A strip of Round 4 (a death, a danger mark, the chest opening, the evolution) is here as its moments, one clean file each. The key ends in `_m1`, `_m2` and so on.\n")
o.append("## His words\n")
o.append("| Id | His words | Date | `PLAN.md` line | Tier | Keys |")
o.append("|---|---|---|---|---|---|")
for k in words:
    text, date, ln, tier = k
    ks = [r["key"] for r in rows if (r["his_words"], r["date"], r["plan_line"], r["tier"]) == k]
    def short(ks):
        if len(ks) <= 9:
            return ", ".join(f"`{x}`" for x in ks)
        sheets = []
        for x in ks:
            p = x.split("-")[0]
            if p not in sheets:
                sheets.append(p)
        if all(x == p for x, p in zip(ks, sheets)) and len(sheets) == len(ks):
            return f"`EN1` to `EN27` and `LA1` to `LA6` ({len(ks)} pictures)"
        return "every key of " + ", ".join(f"`{p}`" for p in sheets) + f" ({len(ks)} pictures)"
    rd = READINGS.get(int(ln), "")
    if int(ln) == 429:
        rd = "[m014-2 = `MO14-2`]" if text.startswith("UI17-1") else "[bosse = bosses]"
    o.append(f"| {wid[k]} | \"{text}\" {rd} | {date} | {ln} | {tier} | {short(ks)} |")
o.append("")
o.append("## The pictures\n")
for g in GROUPS:
    items = [r for r in rows if grp(r["key"]) == g]
    o.append(f"### {g} ({len(items)})\n")
    o.append("| Key | What | File | His words | His changes |")
    o.append("|---|---|---|---|---|")
    for r in items:
        k = (r["his_words"], r["date"], r["plan_line"], r["tier"])
        ch = "yes, see below" if r["changes"] else ""
        o.append(f"| `{r['key']}` | {r['what']} | `{r['new_name']}` | {wid[k]} | {ch} |")
    o.append("")
o.append("## Settled differences\n")
o.append("Each is in his words. The full text, with what each means, is in `SETTLED-DIFFERENCES.md`.\n")
for i, (title, qs, note, keys) in enumerate(SETTLED, 1):
    ln, text = qs[0]
    o.append(f"{i}. {title}. Pictures: {keys}. \"{text}\" ({hdate(ln)}, `PLAN.md` line {ln})")
o.append("")
o.append("## Cautions\n")
o.append("These are readings of the helper that compiled the list and rulings of the lead (ruling APPROVED-1, Dec 2, 2026). They are not his words.\n")
o.append("- `SC1` to `SC6` are approved as whole views of a fight on each land. They were drawn before Round 4, so they show the effects and the danger marks of Round 3 (see the settled differences). They also show the paving tilted. Whether the ground view is flat or tilted is an open question for him (`PLAN.md` line 1116); the lead's working rule is flat.")
o.append("- `UI2-1`, `UI3-1`, `UI5-1`, `UI6-2`, `UI8-1` and `UI8-2` were drawn in the first interface kit, before he picked `UI17-1`. The screen gives the layout and the art. The interface kit he picked is `UI17-1` (the lead's working rule, `references/SHEETS-PLAN.md` line 508).")
o.append("- The words and numbers on the screens are placeholders of the reference chat (`references/drafts/round-3/README.md` line 188). Every word a player reads is set by code from the plan.")
o.append("- `UI8-1` shows mutation looks and names of Round 3. He rejected mutations that all sit at the feet, and the approved mutations are `MU5` to `MU10`.")
o.append("- `MU9-2` shows the six mutation lines on the Wingless Drake in the colour it was first drawn in. The approved drake is `MO14-2`, ember red.")
o.append("- `FX6` shows the charge line, the stampede lane, the airdrop ring and the boss shockwave two ways each, A and B. His words cover both ways and did not choose between them. Where two approved pictures show two ways of one thing, the plan says which is built, and it is Brandon's to change. Neither picture is a fault of the other. For the danger marks the lead names working rule LR17 and `ENEMIES-behaviours.md`.")
o.append("- `MU10` holds second ideas for Frost and Holy. His words cover them with the rest. The same rule holds: which picture a stage uses is the plan's to say.")
o.append("- `MO1-1`, to confirm: he wrote `MO1` with no number. It is read as the Destrier, the horse (`PLAN.md` line 339). He has not confirmed the reading.")
o.append("- `CO3` and `CO4`: his word is dictated as dice. `PLAN.md` line 298 reads it as dyes.\n")
o.append("## The look in motion\n")
o.append(f"His words approve the look in motion: \"{LOOK[1]}\" ({hdate(LOOK[0])}, `PLAN.md` line {LOOK[0]}) [the videos = the motion test clips]. He has named no still picture (`PLAN.md` line 244). So no picture of that look is in this folder. The still of Motion Test 04, the ACE2 look, is a working picture. It is at `research/motion-test/results/Rougelite-Game - Motion Test 04 - ACE2 - Still - 1280x720.png`.\n")
open(os.path.join(HERE, "README.md"), "w", encoding="utf-8").write("\n".join(o))
print("words", len(words), "rows", n_rows, "named", n_named, "set", n_set, "bytes", total_bytes,
      "settled", len(SETTLED), "rejected", len(REJECTED))
