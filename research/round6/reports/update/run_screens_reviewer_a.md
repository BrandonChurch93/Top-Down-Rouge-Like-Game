# Round 6, run_screens_reviewer_a: UI19 to UI25

Times are Mountain Time, Nov 29 2026. Old codes throughout.

## Decisions and why
- UI19-3 edit (1 picture). Name centred over the bar, phase tag under the bar's right end, Pause 144 x 144 px, READY as a shape on phones (LR140, -2, -3). Cause: plan gap; the plan's own table put name and phase in one 351 px plate and Pause at 95 px.
- UI20 m2 to m7 draw again on all four shapes (24 pictures), bar crop passed in and kept. Behind each bar: the boss it names at its ring's scale (LR145). UI20-3 m6 is fixed to 0.461 by the redraw, so no separate crop.
- UI20-3 m1 edit (1 picture), follow-on of UI19-3 (it edits UI19's lord ring, STATED in round 5 README).
- UI21 draw again, all 4 shapes x 5 moments (20 pictures). One card design: moment 3's horizontal card, now only in m3; m1, m2 and m5 use square cards with gold names on parchment; m4 uses a third strip (MEASURED by eye in the round 5 review). Pass: name fill 4.5:1 or more (LR143).
- UI24 edit, all 4 shapes x 4 moments (16 pictures): Sunderlance in every moment, one Skip cue. UI24-3 m1 crop by code first (0.400 to 0.461).
- One Skip cue: UI22's plated button, dark iron plate, gold rim, fast-forward icon and the word Skip, bottom left (LR144).
- UI25-3 m1 crop by code (0.400 to 0.461). UI22 and UI23 keep.
- Pictures kept this round stand as look references for control size; the build sizes controls from LR141. I did not send them back for button size.

## Counts
- Entries 64: draw again 44, edit 18, by code 2. Pictures 62. Rulings 10. Gaps 10 (ids 35 to 44): plan changed 9, picture stands 1.
- Plan patch: 21 hunks in 3 files: `game-plan/SCREENS-run.md` (Screen 3 table, three new HUD tables, painter brief rows; Screens 4, 9, 18, 25, 26 notes), `game-plan/GAME-PLAN-text.md` (50 rooms to 11 pt, `{base_boss}`), and `game-plan/model/check_text_output.txt` (rewritten by the check).
- check_text.py printed: Placeholders declared: 42; Keys with text: 686; rank card keys: 72; total keys: 758; Rank card bodies checked: 72; Bestiary entries 104 of 104; Lore keys 72 = catalogue 72; Screens covered 26 run, 18 menu pictures, 15 menu copy rows; ERRORS: none. check_catalogue.py, check_build.py and check_weapons.py exited 0.

## Measurements and how
- UI19-3 round 5: nameplate centre 428 vs bar centre 484 px on the 692 px tile; READY cap height 4 px (0.568 pt per px) = about 3 pt. MEASURED by code in the round 5 review.
- Plan upright Pause: 76 audit px x 1.253 = 95 px = 32 pt (STATED, Screen 3 table; arithmetic mine).
- Text width model: 0.52 x type height per mixed-case character, 0.66 per capital (PROPOSAL, from cap-height checks in the round 5 review). At 33 px: `Castellan Vane` about 240 px, `Phase 1 of 3` about 206 px, `Guarded` about 120 px, `READY` about 109 px (36 pt).
- New upright layout (1179 wide): Pause 1017 to 1161; Gold 789 to 1003; Kill pill 819 to 1003; Nameplate 649 to 1000 centred 824; Phase tag 955 to 1161; Guarded about 764 to 884, so 71 px clear of the tag.
- UI22-3 clean m1 and m5 (1100 x 2383 px), gold rim bounding box by code: Skip 282 x 118 px, Collect 632 x 133 px; scaled to 1179 wide: 302 x 126 and 678 x 143, both under 144 px tall. Pause about 72 px by eye at one third scale (about 77 px scaled).
- Ring scales and body lengths: STATED, `game-plan/BALANCE-feel.md`, `Boss, Lord, and Runner rings across shapes` and the enemy class table (Boss and Giant 1.85 L). The test numbers in entries are 1.85 L x px/L and 2 x ring radius x px/L.
- UI21-1 m1 gold name 1.05:1, outline 4.9:1: MEASURED by code in the round 5 review (relative luminance of mean colours).
- Frame shapes UI24-3 m1 and UI25-3 m1 0.400, UI20-3 m6 0.407: MEASURED by code in the round 5 review.

## Pages opened in this task
- [W3C Understanding 1.4.3](https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum.html): text contrast at least 4.5:1, large text 3:1.
- [Apple HIG Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility): iOS and iPadOS minimum control size 28 x 28 pt, minimum text size 11 pt. The 48 pt touch floor is the round 6 brief's test, stricter than Apple's minimum.
- What Vampire Survivors and Survivor.io do for Skip, card design or boss bars: UNKNOWN (no page opened in this task).

## Case against
- Drawing UI20 m2 to m7 again (24 pictures) could instead be edits with the background replaced; I chose draw again because the background is most of the paint. If the painter can hold the bar, edit would be cheaper.
- READY with no word on phones loses the word players learn on computer; a lead may prefer a 2-line slot badge or a larger slot.
- Letting kept pictures stand with under-floor buttons means the references show buttons smaller than the build; a later look check may read them as the target.
- The 0.52 / 0.66 width model is an estimate; real serif widths may differ by 10 to 15%.

## Follow-up from the lead (round 6, second message)
- UI24-3 m2 to m4: MEASURED by code on the round 5 sheet and clean takes. The sheet uses take 2 for m2 to m4, each 1100 x 2383 = 0.4616, inside 0.461 within 0.005, so no crop. Only m1 (take 2 still 0.4009) is cropped.
- Text floor: 50 keys had rooms under 11 pt (8, 9 or 10). Under the file's own model (0.95 x width / (size x k)), all 50 fit at 11 pt with the same width and lines, so all were raised; none needed a shape cue. The one failure, `run.boss.dread_name`, came from the check filling `{boss}` (which already holds the Dread form) after the word Dread; it now uses `{base_boss}`. READY stays a shape cue on phones because the phone slot (about 24 pt) is narrower than the 40 pt room.
- Upright nameplate: the plate now grows with longer names up to the bar's width (674 px), still centred at x = 824, because `run.boss.bar_name` allows 220 pt and the 351 px plate is only 117 pt.
- Painter brief rows (Row 2, Row 3 Right, Extra edge clearances) now match the Screen 3 table: Pause 1017 to 1161 px and 61 to 176 art y, Gold 789 to 1003, Kill 819 to 1003, name only on the plate, phase tag under the bar's right end.
- Gap 41: computer, iPad and sideways HUD tables written from UI19-1, -2 and -4 (MEASURED, PROPOSAL as record). Pause was under the floor on iPad (92 x 86 px against 96) and on the sideways phone (86 x 83 px against 144); corrected boxes are given. The timer, nameplate and chest marker boxes were read by eye, the rest by code mask.
- Gap 39: lead's ruling written into Screen 26 and as LR148.

## For the lead
- Kept pictures UI19-2 and UI19-4 still show the small Pause; per LR141 they stand as look references.
- UI20-3 m6 redraw at 0.461 had two failed takes in round 5 (STATED, README); a crop by code may be the fallback.

## Waits for his pick
- None.
