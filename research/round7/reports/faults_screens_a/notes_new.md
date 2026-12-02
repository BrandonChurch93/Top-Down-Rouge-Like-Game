# faults_screens_a, second task: 20 pictures of UI85 and UI86 shown with a fault at the eleventh landing

Written Nov 30, 2026, about 12:45 AM MT. Per-picture rows: `faults_new.jsonl` (the usual fields plus `compose_needs` and `entry_or_test_error`). Sheets I looked at, in this folder: `n1.jpg` (upright: UI85-3 m1, m2; UI86-3 m2, m6, m3), `n2.jpg` (UI85-2), `n3.jpg` (UI85-4), `n4.jpg` (UI86-2), `n5.jpg` (UI86-4), `n6.jpg` (UI86-1_m3_c and the four plate2), `n7.jpg` (HUD and ribbon crops at 1 to 1), `n8.jpg` (hound, bracket, tool rows at 1 to 1).

All 20 were read from `origin/main` (05bf07f) by `git show` and opened. Touch and text numbers are STATED from `/tmp/LANDED_11.json`; I measured the ribbons and looked at everything else.

## Counts by class

- C (made the wrong way): 14. The six UI85; UI86 m3_c on all four shapes; UI86-3 m2, m6; UI86-4 m2, m6.
- A (the test is wrong): 4. The four `plate2`.
- B (a hair): 2. UI86-2 m2 and m6, Pause drawn 48.1 by 46.0 pt.
- D, E, F: none as the main class. Entry errors are listed below instead.

## Entry and test errors (so the composed versions are not built on them)

1. UI85, all first-hand entries: the pass-in is `UI21 ... card/tool facings`, the Round 5 card. UI58 is the Round 6 level-up screen and changed the item name to dark ink for 4.5 to 1. MEASURED by eye: UI85-2_m1 and UI85-3_m1_c have gold names on parchment (`n7.jpg`, the Longbow card); UI85-4_m1 has dark ink. The composed first hand must use the UI58 card face.
2. UI85, first hand: Change says `Skip with no number`. STATED, `GAME-PLAN-text.md` line 117: `Skip has no counter; its helper shows the actual experience returned`, and key `run.card.tool_skip_xp` is `+{xp} XP`. UI58 shows `Skip +18 XP`; UI85 shows a bare `Skip`. The entry should read `Skip has no charge counter and shows +N XP`. Open point, UNKNOWN: at Level 2 the level cost 8 (`xp_first`), 10% is 0.8, and exact rule C5 rounds down, so the first hand may read `+0 XP` beside `Skip is free`. The plan should say what the first hand shows.
3. UI85, first chest: the plan (Screen 15) keeps `Skip the show any time. The reward is the same. Press Collect to take it.` on the summary, and the entry forbids a Skip there. So the picture of record shows a line about skipping with nothing to skip. Either the picture should be the reveal with its Skip, or the summary should carry only the Collect half. That is Project Planner's to rule.
4. UI85 and UI86 tests charge the HUD's Pause on every moment (28 UI86 entries, 8 UI85). The HUD is one thing. MEASURED by eye (`n7.jpg`): the upright HUD of UI85-3 (boxed clock, coin and kills in one row, Pause about 21 pt, no experience bar) is not the HUD of UI86-3 (plain clock, gold pill, large Pause, kills pill under it). Compose one HUD part per shape at LR141 and LR147 and test it once.
5. UI85-3: the generator returned 794 by 1981 (0.401) and a crop to 794 by 1722 followed (STATED, `prompts/UI85-3_m1_c_t2.txt`). The crop removed the experience bar (MEASURED by eye). The entry never asked for a crop. Composing at 1179 by 2556 removes the step.
6. UI86, the common ribbon. The test says `compare all seven ribbon masks for matching padding/trim`. It was not applied between painted and by-code moments. MEASURED (dark-box bounding box): upright m2 24 pt high, m6 39 pt, m3_c 71 pt; iPad m2 30 pt, m3_c 69 pt; sideways m6 29 pt, m3_c 35 pt. The by-code ribbon is a plain dark box in a plain serif with no gold rim; on the upright phone it is 153 px on 852, which is 212 px at 1179, against Screen 19's 108 px. The README does not list this.
7. UI86 m6, Fae Glamour. Screen 19 and the entry choose the beat with the copy gone. The ribbon says `Some foes cast a copy with no shadow.` The frame cannot show what its caption teaches, and the caption fires on first meeting, when the copy is there. Also MEASURED by eye (`n8.jpg`): UI86-3_m6 take 2 still shows the pale copy and has no lane, the opposite of the iPad and sideways pictures. That fault is not in the README. Rule the beat before composing: I would show the copy with the caption and give the three beats as a strip made by code.
8. UI86 m3, Sand Ridges: Change against Keep is settled by LR228. For the composed version: under LR230 the bracket is a flat rectangle 1.50 by 0.45 L; the Round 5 painting tilts it; on UI86-4 the true mark touches the carrier because the carrier was painted for the old mark. Carrier and mark must be placed together.
9. Runtime lines in picture tests: `In runtime ribbon lasts 4.5 s`, `replay confirms`, `Test Skip leaves charges unchanged`, `Check two traces`. No picture can pass or fail them; the run wrote `runtime: UNKNOWN`. They belong to the build's tests.
10. The four `plate2` are proof plates of a removal that failed. They are shown with the same fault as their m3_c (charged twice, LR229 point 3). Their headings also run into each other (`n6.jpg`).

## What the composed versions need beyond standard parts

- UI85 first hand: the dimmed live field behind (LA1 floor, about 15 bodies, the knight); item art (Longbow, Greatsword, Whetstone and the small evolve icons); the LEVEL UP crest header (seal and laurel over a wide plate); the parchment card face; affinity pills (Frost, Steel).
- UI85 first chest: the same field; the chest painting with its light burst (a moving effect in the build); reward cards with item art; the TREASURE crest header; coin art on the +150 plate.
- UI86 land rules: the whole play field. A clean floor painting per land with no marks baked in (LA3, LA4, LA7 here); enemy and rider cut-outs with shadows, placed by code at the shape's px per L; blue gems; and per land: the bile pool (a painted or animated disk under a coded crimson rim), the sand bracket with its graining and the sand crest prop, the Cut-in lane with chevrons, the Fae copy (the body cut-out without shadow and with a teal outline, made by code).
- The four plate2 need nothing; they fall away.

## Main causes

1. Sizes asked of the generator, and a HUD drawn afresh in every picture (12 of 20).
2. Paint taken off a painting by code (4 m3_c and their 4 plates). A composed field has no old mark to remove.
3. Sideways screens are the computer layout shrunk (UI85-4, UI86-4), as LR223 point 5 says.

## Least sure

- UI86-3_m6: I class it C for the wrong beat; if the copy in view is ruled right (error 7), only its Pause is at fault and it is a B.
- UI86-3_m2: Pause 8 to 12% under; it reads right, so B could be argued.
- The `+0 XP` point is arithmetic on two plan lines; the smallest XP unit is UNKNOWN.

## Not done

- No independent measure of the Pause, tool and Collect sizes.
- UI85's chest numbers (Damage +17%, +33%, +25%) were not checked against BALANCE.
- UI85-1 and the passing UI86 moments were not opened.
