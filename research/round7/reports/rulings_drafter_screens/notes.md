# rulings_drafter_screens: notes

Written Nov 30, 2026, about 12:55 AM MT. Rulings: `rulings.md` in this folder (15 blocks). Nothing edited outside this folder. Labels: MEASURED (I ran it), STATED (a file, helper or page says so), UNKNOWN.

## What I read
- BRIEF.md, SECOND-PASS.md in full.
- Helpers: plan_gaps_reader_a (notes.md, gaps.jsonl UI rows), working_picks_reader_a and _b (notes.md), faults_screens_a and _b (notes.md), kept_controls_judge/notes.md (first 7,000 characters), ui86_judge/notes.md (first 6,000), typeface_judge/notes.md (top), lead/DECISIONS-WORKING.md (top).
- Plan, lines opened and quoted: `LEAD-RULINGS.md` 182 (LR125), 183 (LR126), 185 (LR128), 198 (LR141), 204 (LR147), 206 (LR149), 241 (LR184); `GAME-PLAN-text.md` 10 to 34, 329; `SCREENS-menus.md` 476, 515, 538 to 543, 547 to 554; `SCREENS-run.md` 56 to 60, 251 to 262 (header and Pause row), 315, 331; `prompts/08-round-6-the-fixes.md` 129, 131, 155; `GAME-PLAN-settings.md` 40, 136, 140.
- `/tmp/r6_README_9.md` line 260 (UI67-3 m3) and `second_pass_assembler/LANDED_fe0717e.json` rows for UI67-3_m3.

## What I measured (commands run from /home/user/workspace/tdr_r6)
- ROUND6-ENTRIES.json: 842 entries, 279 with a UI code (upright 76, sideways 73, iPad 65, computer 64, one with no device).
  - Test contains "1.778": 18 computer entries. "1.333": 19 iPad entries. So 46 and 46 lack a shape test.
  - Test names a text size: 64 entries. Change names one: 12. Change or Test names crop rows (y 130 or 1722): 4 upright. Names safe area, inset or status bar: 2.
  - Regex for a Test that ties a control to another picture ("within N% of", "matches UI", "same size as"): UI59-1 to -4 only.
  - Entries printed and read: UI59-3, UI59-4, UI76-4, UI82-1.
- Arithmetic: 794/0.466 = 1703.9, 794/0.456 = 1741.2. Gear y 11 to 110 px on 794 px = 5.4 to 54.4 pt. Pause audit y 61 to 176 on the 941 grid = about 76 to 220 px on 1179 = 25 to 73 pt. Model fit: floor(0.95 x 58 / (11 x 0.52)) = 9; 115 pt gives 19. Rows: 48 + 8 + 6 x 52 + 5 x 8 = 408 pt; with 48 pt rows 384 pt.
- Colour (CIE76, sRGB D65, numpy), against seal (122,30,20), `#CD2449`, `#E63962`, and white label contrast:
  - `#D63028` 35.0, 22.7, 27.9, 4.87:1
  - `#C82824` 30.6, 20.6, 27.0, 5.55:1
  - `#BE2414` 30.3, 25.9, 32.8, 6.08:1
  - `#CC2C16` 35.1, 28.3, 34.2, 5.33:1 (picked: all three at 28 or more)
  - `#D23414` 37.5, 31.2, 36.6, 4.95:1 (hue 10)
  - Run's orange `#E87618` white label 2.98:1; `#F6500C` 3.46:1.
- grep: `GAME-PLAN-text.md` has 603 key rows. Layout tables with x and y: `SCREENS-run.md` lines 251, 288, 303, 319 only; `SCREENS-menus.md` pt fixtures at 541, 542 only. "safe area" appears in the plan only at `SCREENS-menus.md` 541, 542.

## Pages read (Nov 30, 2026)
- https://developer.apple.com/design/human-interface-guidelines/layout : safe area quote; background art fills the screen. No inset sizes on the page.
- https://developer.apple.com/design/human-interface-guidelines/buttons : hit region 44x44 pt; destructive button uses system red; no primary role for a destructive action.
- https://developer.apple.com/design/human-interface-guidelines/color : "Avoid using the same color to mean different things." No red values shown.
- https://m3.material.io/styles/color/roles : error roles; nothing on destructive buttons.
- Not read by me: Material structure (quoted from LR125 and faults_screens_b), any Material page on insets, WCAG, any Vampire Survivors or Survivor.io page. Every competitor line in rulings.md is UNKNOWN.

## Not done
- I opened no picture. Every statement about what a picture shows is STATED by a helper, the README or LANDED.
- No sweep of shown pictures against the new shape test or the safe box.
- kept_controls_judge and ui86_judge notes were read in part only. working_picks picks.jsonl rows were read through the notes, not row by row.
- `ROUND6-screens-run.md`, `ROUND6-screens-menus.md` prose and `GAME-PLAN-systems.md` were not read beyond grep. LR118 to LR158 were read only where named above.
- The longest weapon name was not looked up for ruling 8.
- Focus outline (working_picks_reader_a R6: `#F0C35A` and `#120E0A`, 3 and 2 pt), lock tips panel and found-weapon badge picks were not drafted.

## Found on the way (not in the lead's ten points)
- The upright HUD's own table (`SCREENS-run.md` line 257) puts Pause at about 25 to 73 pt from the top, above the y 60 line the Store fixture gives. Ruling 5 cannot be written for every screen until the lead decides whether the HUD moves down or is the exception.
- The plan names Back two ways: `GAME-PLAN-text.md` line 329 the word BACK; `SCREENS-menus.md` line 549 a back arrow.
- UI59-4_m2 take 2 and UI59-4_m3 take 2 are shown with a second word "Skip" at the bottom right that LANDED does not list (STATED faults_screens_a, by eye).
