p='build_rows.py'; s=open(p).read()
def rep(old,new,n=1):
    global s
    assert s.count(old)==n, (s.count(old), old[:90])
    s=s.replace(old,new)

# ---- U4 (I3)
rep("One test for any destructive button: fill hue between 355 and 12 degrees; fill at least CIE76 dE 28 from the UI17-1 wax seal, from the danger stroke `#CD2449` and from the danger fill `#E63962`; label contrast at least 4.5 to 1. The fill is set by code (LR229 (5)) and is not asked of the generator.",
    "One test for any destructive button: the mean of the button's face lies within CIE76 dE 2 of `#CC2C16` (LR-K10 (8)). The fill is set by code (LR229 (5)), so it lands where code puts it, and it is not asked of the generator. That one test carries the older lines of LR128 with it: `#CC2C16` reads dE 35.1 from the UI17-1 wax seal, where LR128 asks 28 or more, and its white label reads 5.33 to 1, where LR128 asks 4.5 or more. No line tests the fill's distance from the danger colours `#CD2449` and `#E63962`: a line of `at least dE 28` stood here until Nov 30, 2026 and is struck, since the pick itself reads 28.3 and 34.2 from them and a line set on the pick's own reading leaves no room.")
rep("made by code (G7 of LR-U24; STATED", "made by code (LR-K10 (7); STATED")
rep("Case against: the orange already passes label contrast with a dark label and Brandon may like it, but the plan's word is red, so he is shown both.",
    "MEASURED by the screens drafter (CIE76, the same sum, Nov 30, 2026, about 2:15 AM MT): the four shown orange fills, as that helper measured them, read dE 19.2 to 30.4 from `#CC2C16`, and the Round 5 fills 34.0 to 38.8, so the one test reports both old faults. STATED `research/round7/lead/RULINGS-3.md`, I3: the lead's own reading of 28.3 and 34.2, and the reason the danger-colour line is struck. Case against: the orange already passes label contrast with a dark label and Brandon may like it, but the plan's word is red, so he is shown both. With no line against the danger colours, a later change of the pick could move toward them unseen; the dE 2 test holds the pick where it is, and the button is never drawn in a run.")

# ---- U5 (F6)
rep("The upright HUD rows are laid down from y 60, in the HUD layout file (LR231, LR236). (5)",
    "The upright HUD rows are laid down from y 60, in the HUD layout file (LR231, LR236). The Pause, Gold and Kill boxes of the two HUD tables of `game-plan/SCREENS-run.md` (the upright table at lines 249 to 262 and the sideways table at lines 321 to 333) are superseded by this ruling. No number in those tables is edited by hand: one line above each says so, and the HUD layout files are the layout of record once they are composed. (5)")

# ---- U6 (I2)
rep("with the fast-forward icon and the word Skip, bottom left inside the safe box (LR-U5).",
    "with the fast-forward icon before the word Skip (a run's repeated choice tools carry their icon before the word, LR-K10 (17)), bottom left inside the safe box (LR-U5).")

# ---- U7 (I11, T1 (3), I1)
rep("6 pt wide on phones and 8 pt on the iPad; on touch it shows the place only and the list is dragged.",
    "6 pt wide on phones, 8 pt on the iPad and 12 px on the computer; on touch it shows the place only and the list is dragged, and with a mouse the bar itself is dragged, so it is the wider there.")
rep("where its nine chips do not fit (G19 of LR-U24).",
    "where its nine chips do not fit (LR-K10 (19)). A screen that offers a choice (level up, chest, a prompt) is not a list of this rule either: it shows every choice without scrolling at every text size on every shape (LR-T1 (3)).")

# ---- U8 (F7, T1 (2))
rep("the room grows, wraps or stacks. On the upright Resume Run card",
    "the room grows, stacks or wraps, in that order (LR-T1 (2)). The Resume panel lies over the dimmed Main menu or Title on every shape and is closed by the X at its top right (LR-K5 (2)); its buttons are RESUME (gold) and ABANDON (iron), and the word BACK is not drawn on it. On the upright Resume Run card")
rep("Case against: two rows make the card about 60 pt taller.",
    "STATED `research/round7/lead/RULINGS-3.md`, F7: the Resume panel is not a prompt, since it offers two different actions and leaving is a third; `game-plan/SCREENS-menus.md` lines 11 and 525 named `Back` among its words until Nov 30, 2026. Case against: two rows make the card about 60 pt taller.")

# ---- U12 (I1)
rep("(G20 of LR-U24)", "(LR-K10 (20))")
rep("(G14 of LR-U24)", "(LR-K10 (14))")

# ---- U14 (T1, F1)
rep("so the table has a row for each of them. On the computer",
    "so the table has a row for each of them. The table also says of each row whether it scales with Text size: reading text, which is every word set in mixed case, scales to 125% and 150%; a label set in capitals on a control or a bar, the title lettering and the HUD's numerals and name plate do not (LR-T1 (1)). Tab labels are 15 pt (LR-K7 (2)); the tab rows of `game-plan/GAME-PLAN-text.md` that said 12 and 14 pt are corrected. On the computer")
rep("`check_text.py` does not yet measure a real face: owed. Case against: none; this is a list and a job.",
    "`check_text.py` does not yet measure a real face: owed. MEASURED by the screens drafter with that tool's own sum (0.66 of the size for a capital, 95% of the room), Nov 30, 2026: at 15 pt `BESTIARY` needs a room of 84 pt, and the Codex tab widths that the lead's rule gives from the real widths (`research/round7/lead/RULINGS-3.md`, F2: ARMOURY 78.4, BESTIARY 74.8, ACHIEVEMENTS 122.6 pt) leave it 81.9 pt, so the three Codex rooms in the text file are worked out by the same rule from the tool's letter widths (79, 89 and 128 pt) until the tool measures the real face. Case against: none for the list; for the Codex rooms, they are the tool's figures and not the tab widths a layout file will give.")

# ---- U16 (F3)
rep("A locked seal, flag or land can still be selected and explains itself with the `tooltip` part; no lock plaque hangs from it (LR-K6).",
    "A locked seal, flag or land can still be selected. Its lock line is shown in the screen's detail area, which is the level panel on the Land view and the land tip on the World Map, in place of START or the land's action; nothing pops up and no lock plaque hangs from it (LR-K6 (2) and (3) as corrected Nov 30, 2026).")

# ---- U17 (F10, I8, I2)
rep("(2) The first-chest lesson `run.teach.first_chest` begins `Skip the show any time.` That sentence is shown only where the screen has Skip, which is the reveal. The summary before Collect has no Skip, and no Skip is added to it.",
    "(2) The first-chest lesson is two keys, so that each sentence stands where its control is. On the reveal, where Skip is, `run.teach.first_chest` reads `Skip the show any time. The reward is the same.` On the summary before Collect the new key `run.teach.first_chest_collect` reads `Press Collect to take it.` (room 361/12/1). The summary has no Skip, and no Skip is added to it. `UI85-2_m2` passes for its look only (LR236): the Skip sentence its caption shows is ruled out here.")
rep("stand two by two on the upright phone (LR-K3 (9)). What the summary prints in place of the full lesson is not settled by the plan and is open (see the report).",
    "stand two by two on the upright phone (LR-K3 (9)); each carries its icon before the word (LR-K10 (17)).")
rep("Case against: the plan kept one caption through both screens so that the lesson does not vanish when a new player skips at once, and cutting the sentence on the summary needs a second text key or a rule for showing part of a key.",
    "STATED `research/round7/lead/RULINGS-3.md`, F10: the split into two keys and their words. Case against: the plan kept one caption through both screens so that the lesson does not vanish when a new player skips at once; with two keys a player who skips the reveal at once never reads its line, and the game carries one more key to translate.")

# ---- U18 (F12)
rep("36 pt high on the touch shapes at Text size 100% whether its caption takes one line or two (the computer draws at 1.40 times the pt sizes, LR-K4), with the caption at 12 pt or larger on up to two lines, laid by code.",
    "at least 36 pt high on the touch shapes (the computer draws at 1.40 times the pt sizes, LR-K4), with the caption at 12 pt or larger on up to two lines, laid by code. The ribbon grows to keep 8 pt above and below its words where the caption takes two lines or the text size is larger (LR-T1): one line of 12 pt stands in the 36 pt ribbon, and two lines need 28.8 pt of words and 16 pt of room, 44.8 pt. This replaces the plan's 108 px ribbon for two lines.")
rep("Case against: the caption speaks of a copy that the one painted frame does not show, so a reader of that frame alone cannot see what it teaches; and 36 pt for a one-line caption leaves empty plate.",
    "STATED `research/round7/lead/RULINGS-3.md`, F12: the ribbon is at least 36 pt high and grows to keep 8 pt above and below its words; MEASURED there by arithmetic: two lines of 12 pt at 1.2 are 28.8 pt, which leaves 3.6 pt above and below inside 36. Case against: the caption speaks of a copy that the one painted frame does not show, so a reader of that frame alone cannot see what it teaches; and a ribbon that is 36 pt for one line and about 45 pt for two is one part at two heights across the seven lands.")

# ---- U22 (I1)
rep("(G18 of LR-U24)", "(LR-K10 (18))")

# ---- U23 (I12)
rep("(the lead's L9, with the bodies drafter's row for B11)", "(the lead's L9, with LR-B11)")

# ---- U24 (I1, I14): rewritten whole
a = s.index('row("Kit gap rulings carried into the plan",')
b = s.index('def one_line(s):')
new24 = '''row("Plan lines edited for the kit gap rulings (lists the edits; the rulings are in LR-K10)",
"""The kit gap rulings G1 to G20 are stated once, in LR-K10, as its points (1) to (20). This row states none of them: it lists the plan lines edited for them, so that each edit can be read against the ruling. Line numbers are those of the plan before the edits. For LR-K10 (4), the word `shrines` is struck from every line that names shrines as a guide-arrow target, 17 lines: `game-plan/BALANCE-feel.md` lines 128 and 435; `game-plan/ENEMIES-behaviours.md` line 36; `game-plan/ENEMIES-bosses.md` line 127; `game-plan/GAME-PLAN-exact-rules.md` line 47; `game-plan/GAME-PLAN-settings.md` lines 39 and 133; `game-plan/GAME-PLAN-systems.md` lines 280 and 589; `game-plan/GAME-PLAN-text.md` line 585; `game-plan/SCREENS-menus.md` lines 10 and 521; `game-plan/SCREENS-run.md` lines 85, 137, 192, 265 and 1238. The help text `menu.settings.offscreen_arrows.help` becomes `Arrows at the screen edge to chests and elites. Danger warnings always show.` in the text file and where the settings and menus files quote it. LR83 carries a pointer to LR-K10. Left alone, because they speak of scenery, an arena or a Bestiary entry and not of guide arrows: `game-plan/BALANCE-feel.md` lines 299 and 512, `game-plan/ENEMIES-lords.md` line 132, `game-plan/ENEMIES-rosters.md` lines 214 and 476, and LR101. For LR-K10 (8), the one test of the destructive red: `game-plan/SCREENS-menus.md` line 476 and the pointer on LR128, with LR-U4. For LR-K10 (17), the icon before the word on a run's repeated choice tools: `game-plan/SCREENS-run.md` line 1260, with LR-K3 (9). No other point of LR-K10 needed a plan edit from the screens script; points (7), (14), (18), (19) and (20) are carried in LR-U4, LR-U12, LR-U22 and LR-U7.""",
f"""STATED `research/round7/lead/RULINGS-3.md`, I1: G1 to G20 are stated once, in the kit row, and this row becomes the list of plan lines edited for them; every plan pointer goes to the kit row. STATED `research/round7/lead/KIT-GAP-RULINGS.md`, G4: the plan names shrines beside chests and elites wherever it speaks of guide arrows, no line says what a shrine is or does, and the only other shrines are scenery props; the gap lists it answers are `research/round7/reports/kit_gaps/gaps_run.md` and `research/round7/reports/kit_gaps/gaps_menus.md`, which the screens drafter did not open. MEASURED by the screens drafter by a word search of `game-plan/` on Nov 30, 2026: the 17 lines above and LR83 (`game-plan/LEAD-RULINGS.md` line 109) are every line where the word stands as a guide-arrow target, and the six places left alone are every other line that has the word. STATED the same file, I1: the lead read each of the seven lines found beyond the lead's ten (`ENEMIES-behaviours.md` 36, `ENEMIES-bosses.md` 127, `GAME-PLAN-exact-rules.md` 47, `GAME-PLAN-settings.md` 133, `SCREENS-run.md` 192, 265 and 1238) and confirmed them. MEASURED by the screens drafter: the script makes 18 replacements on those 17 lines, since line 39 of the settings file carries the word twice, and was run twice on a scratch copy of `game-plan/` (`research/round7/reports/rulings_drafter_screens/test.log`). Vampire Survivors and Survivor.io: UNKNOWN, not looked for; this row is a list of edits, and the sources of each gap ruling are in LR-K10. Case against: the word is struck before Brandon has said whether the game has shrines; if it has, the word goes back into these 17 lines with what a shrine does, and this list says where. PROPOSAL of Project Planner.""")

'''
s = s[:a] + new24 + s[b:]
open(p,'w').write(s)
