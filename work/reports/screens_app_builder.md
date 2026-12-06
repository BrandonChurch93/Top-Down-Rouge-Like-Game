## T50, ROW B: THE STICK DRAWN (LR338; the lead's order of Dec 5, 8:26 PM MT, his picks (1) to (6) ALL YES of 8:48 PM, his ruling of 8:56 PM on the fixed stick at rest, DV68 by his word of 9:05 PM). Written 9:50 PM MT, Dec 5, 2026 (clock read before writing).

src/data/MANIFEST.json MOVES ONLY AS THE DATA'S MERGES DO (DV65, DV66 under c0b922f1; DV67 and DV68 1b148cc3d0454cf7fb19375933fe4a15291c76f5 merged here at 55df0e72); no line of mine touches it. No layout, kit part or style moves: no sha owed to the sheets' painter.

HAND-IN: agent/screens-t50, the commit of this report (its full sha is in the mail), over 61d73e8f62558d969d5b82f2e0ccfad08c5e0290, the last sha that moves src. It holds main bb9f84f150ca31cc1bc0f703a460adb27c46fc08 by the merge cf44388f; never rebased, never forced.

RED FIRST, said before the rest:
- TWO FILES ARE RED ON THIS HEAD AND NOT BY A LINE OF MINE, as on 90fbf149: tests/ui/ride-list.test.ts (4 tests) and tests/ui/words-made.test.ts (4 tests), every one at "is of this tree's data": the stored rides of replays/ carry the data's hash of before DV65 to DV68. They are recorded anew ONCE on the T50 trial by the captures builder (the lead's rule); I build on.
- Two whole chains of mine were STOPPED by me and thrown away, neither a red: 8:54 to 8:56 PM on fb8c7755 (the lead's ruling of 8:56 PM changed the tree), 9:01 to 9:04 PM on e84a95f0 (DV68 arrived). Nothing of them is counted below.

THE LINE on agent/screens-t50 after 90fbf149 (the 034 row, taken 8:44 PM):
1. 2f68a5e2: RED, the stick drawn. MEASURED: tests/app/stick-look.test.ts 11 failed, 1 passed of 12; page `only=stick` 1 FAIL, 2 PASS.
2. 19150ff7: the cure. src/app/stick-look.ts (new: what is drawn, no rule of steering), src/app/game.ts (`stickNow`, `showStick`, `window.game.stick().drawn`), src/app/inputs/touch.ts (`STICK_MODE`, `finger()`).
3. ee000993: RED, the fixed place by the data's `touchStickPlace`. MEASURED: 4 failed, 13 passed of 17.
4. dd209e85: the cure, `stickRest(win, lay)`: ONE value for the steer's middle and the drawing.
5. fb8c7755: the page check holds the ONE place in the three touch windows.
6. 2f529989: RED, half strength at rest (the ruling of 8:56 PM). MEASURED: stick-look 1 failed, 18 passed of 19; page `only=stick` 3 FAIL, 6 PASS.
7. e84a95f0: the cure, `REST_STRENGTH` in src/app/stick-look.ts. 19 of 19; `only=stick` 9 PASS, 0 FAIL.
8. 55df0e72: the merge of DV68 1b148cc3 (agent/data-views).
9. 61d73e8f: the ring's and the knob's look read the data's fourteen values by name (`proseNumber(...)`, the per cents divided by 100 on my side); my stand-ins of them are gone, and the test holds the data's diameter rows too.
10. this report.

WHAT IT HOLDS:
- The stick is drawn on a touch window inside a ride: the ring (its line, its dark line outside, its inside), the knob (its disc, its rim), by the values of BALANCE-feel.md l.274 and l.275 as DV68 names them. FLOATING: nothing with no finger, the plan's strength with one, the ring where the finger landed. FIXED: the ring at the data's `touchStickPlace`, at HALF the plan's strength with no finger, the plan's strength from the step a finger lands, half again from the step it lifts, no easing (the ruling of 8:56 PM (1)).
- THE HALF IS ONE NAMED VALUE IN ONE PLACE: `export const REST_STRENGTH` in src/app/stick-look.ts, held by tests/app/stick-look.test.ts (red first, 6 above) and by the page check's case (fixed, no finger, in the three touch windows). A ROW OWED TO THE DATA: it goes into the stick's addendum with the rest (the ruling (2)); until the data names it, it is my STAND-IN, marked there.
- THE STICK READS DV68 BY A MERGE IN THIS HAND-IN (my pick of the two the lead offered at 9:05 PM): 55df0e72 and 61d73e8f. No value of the look is typed in my folder but `REST_STRENGTH`.
- THE FIXED PLACE, as measured before the cure dd209e85 and TAKEN by the ruling (4): the upright phone's middle stood 33.4 pt higher than the data's (589.5, 2044.8 px against 589.5, 2145); the sideways phone's 264 pt to the right and 48.4 pt lower (1278, 943.2 against 486, 798); the iPad's 399 pt to the right and 25.6 pt higher (1024, 1228.8 against 226, 1280). Cured: steer and drawing read `stickRest`.
- A STORED RIDE OR A PROOF BY FINGER THAT MOVES (the order asked me to name them): READ, not run: a stored ride holds steer inputs, which the look does not touch; tools/playproof.mjs and the page check's `devices` ride the FLOATING stick, whose middle is the finger's landing as before. The fixed place moves the steer of a FIXED stick only; no stored ride I know of is recorded on one. UNKNOWN: a proof by finger of another builder on the fixed mode.

PICKS (all marked in the code; (1) to (6) said YES by the lead at 8:48 PM, the seventh at 8:56 PM (3)):
(1) to (6) as in my mail of 8:36 PM (src/app/stick-look.ts, head of the file; src/app/inputs/touch.ts `chaseRadii`).
(7) A window of a family LR338 names no place for keeps the middle of the zone (src/app/stick-look.ts `stickRest`).

THE SHEET OF THE BUILT THING (the ruling (5); not committed, attached to the mail): stick-fixed-built--t50-e84a95f0-over-main-bb9f84f1.jpg, made by /tmp/t50/built-drive.mjs and built-sheet.py from the page built on e84a95f0 (the look's code of 61d73e8f is the same but for where its fourteen values are read; the values are equal, held by the test). The fixed stick at rest over a foe and with a finger down, in the three touch windows at 100 per cent. THE SCRIPT PROVES THE STILLS DIFFER, MEASURED: differing px in the box, no stick against at rest, at rest against finger down: upright phone 152,278 and 152,282; sideways phone 152,293 and 152,295; iPad 67,586 and 67,627; at rest against after the lift: 0 in all three. Strengths read from the page: at rest inside .05, line .325, outer line .175, disc .375, rim .375; finger down .1, .65, .35, .75, .75. SEEN by me on the sheet: at rest the ring and knob read as a quiet mark over the foe; with a finger the knob stands under the finger. What I did not measure: the still at rest stands a mean 0.44 steps of 255 (largest 31 to 33) from the mean of no stick and finger down; the parts overlap, so half the strength is not half the difference everywhere.

MEASURED ON 61d73e8f (one chain, ALONE, niced, 9:06 PM to 9:50 PM MT; beside it only file writing and reads of under a second):
- `npx tsc --noEmit`: 0 (9:05 PM, before the chain). `npm run build`: 0 (the same).
- `npx vitest run tests/ui tests/app`: 239 files, 2 failed, 237 passed; 3,126 tests, 8 failed, 3,118 passed, 0 skipped; 599.78 s. The 8 are the stored rides' (above); no other red.
- `npm run hostcheck -- --no-build`: "hostcheck: PASS: no outside address, every loaded path relative and in the site, no size line failed."
- THE WHOLE PAGE CHECK, `node tests/app/page-check.mjs`: 681 PASS, 0 FAIL, "page-check: all passed" (9:16 to 9:50 PM; by window: wide 166, ipad 145, phoneUpright 153, phoneSideways 153, live 19, the rest under other names). On c8f36946 it was 670.
NOT MEASURED: the whole `npm test` (tests/sim, tests/data and the rest outside my two folders, but tests/data/touch-stick-look with my three stick files: 47 of 47 at 9:05 PM).
Free disk: 4.7 G of 25 G.

NOT DONE / OWED BY OTHERS: the data's row for the half strength at rest; the Phase 3 look sample's rows (the lead's to write).

