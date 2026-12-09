## sa8 (2): WHAT A RESTART KEPT IS A PASSING NOTICE AS THE RESTARTED LEVEL OPENS. (Dec 9, 2026, 8:37 AM MT, clock read)

src/data/MANIFEST.json: NOT MOVED. Over the road's record a1b384538604afa89f9f8ae6285025d574e22bcd (handed in 6:49 AM); main 988badfc under it as before (60945f8e); no merge of main laid.
- ae425346ca07023e4569331f2662fb887733bd8c: RED, tests/app/kept-notice.test.ts alone.
- 5c2001832b3af3dbee73ac5e568c4f24fde4bb45: GREEN (six files of src, one expectation of tests/app/flow.test.ts).
- the top, this report.

### 1. YOUR ORDER AND WHAT STANDS
YOUR ORDER (12:53 AM, sa8 (2)): "Kept {amount} gold from the last run." (run.pause.restart_kept) "is a passing notice at the place of the Found banner as the restarted level opens at 0:00; where the level also has a Found banner the kept line goes first (LR367)". THE PLAN, READ: game-plan/SCREENS-run.md l.1100; rule PN l.89 ("It stays `found_weapon_banner_s` (4.0 s) and fades over 0.4 s ... It never takes focus and never stops the clock. Two that arise together are shown in the order they arose"); game-plan/GAME-PLAN-exact-rules.md l.114 ("show retained amount briefly").
WHAT STANDS:
- src/ui/kept-notice.ts (new, mine): `keptMoment` (the notice stands over the plain HUD of a ride a Restart began, from the level's start for the stay and through the fade, by the world's ticks) and `bindKept`. NO NEW FORM: the screen is `found_banner` with its carried file, the Found banner's own plate at its own place; the kept line lies where the banner's words stand. The stay and the fade are the data's two settings the Found banner reads; no number typed.
- src/ui/run-moments.ts: two facts of the app, `RunFacts.restartKept` and `RunFacts.foundFrom`.
- src/ui/flow.ts: the kept line is asked before the Found banner. src/ui/bound.ts: the notice's binder is chosen while the notice stands (a screen has one binder by its file; the notice has no file of its own).
- src/app/core.ts, `afterEnd(route, banked)`: after `begin` of the restarted ride, `ui.restartKept` is the rules' own `runEnded { bankedGold }` of the ride the Restart ended, and `ui.foundFrom` the tick the notice is gone. The app works out no gold.
- src/ui/binders/found_banner.ts, THE THIRD SCREENS HELPER'S FILE, BY HIS YES of 3:47 AM, quoted: "YES, YOUR EDIT BY MY YES, in your sha, quote this line in your hand-in. SCOPE: src/ui/binders/found_banner.ts, the two lines you name and the import they need: (1) `momentOf` reads the tick as `state.clock.tick - (foundFrom ?? 0)`, null while it is below 0, else as today (`< endsAt()`); (2) `bind` takes `ui` from its context and asks `shareAt` with the same tick. Where the fact is absent both read what they read today; `endsAt`, `shareAt` itself, MOMENT and the words of the file stand; no number and no English typed." That and no more is in the sha. No test of his turned (section 3).

### 2. PICKS, each the reading easiest to undo
- PICK 1 (SCREENS-run.md l.1100 says the place and the words and draws no picture of the notice): the weapon's picture of the banner is not shown and the words stand in the middle of the plate, on the lines the file gives them. Undo: the two lines of the box and the align in `bindKept`.
- PICK 2 (rule PN l.89 names a stay and a fade out, no fade in): the notice stands whole from the first tick.
- PICK 3 (l.1100 names no exception): the notice stands also where the Restart kept nothing, and says "Kept 0 gold from the last run." Undo: one condition in `keptMoment`.
- PICK 4: the notice stands over the ride's lesson at the start, as the Found banner does today (src/ui/flow.ts asks both before the lesson); the lesson stands when the notice is gone.
- SAID PLAINLY: a Found banner after a Restart now begins when the kept line is gone, and stands its whole stay and fade from there (LR367, "the kept line goes first"); before this sha it stood from 0:00.

### 3. RED FIRST, THEN GREEN, MEASURED
- RED, ae425346, `npx vitest run tests/app/kept-notice.test.ts` with no file of src changed: 6 failed, 1 passed (the one that passes: "a ride begun from the Title holds no such notice"); tsc 0. SAID PLAINLY: the red was first committed as 5f6744a3 and not pushed; its test "it stops no clock and takes no focus" read the world's tick before the Pause stood and so asked one tick too few; I corrected that expectation and amended the commit before any push (the sha was never on the remote). The count of the red is the same before and after the correction.
- GREEN, 5c200183: the same file, 7 passed.
- ONE EXPECTATION OF MINE TURNED, in the green sha: tests/app/flow.test.ts, "Restart asks, and on its confirm ...": the restarted ride stood on the HUD or the lesson; it stands under the notice now (`KEPT_SCREEN`).
- THE THIRD SCREENS HELPER'S TESTS AND THE NEIGHBOURS, `nice -n 15 npx vitest run tests/ui/binders tests/app/kept-notice.test.ts tests/app/loan.test.ts tests/app/flow.test.ts tests/app/kept-prompt.test.ts tests/app/restart-begins.test.ts tests/app/teach-flow.test.ts tests/no-clock.test.ts tests/ui/hand-switch.test.ts`: 116 files, 115 passed, 1 failed (the expectation of flow named above, before I turned it); 941 passed, 1 failed, 5 expected fail, 1 skipped. After the turn: flow and kept-notice, 2 files, 32 passed. No file of tests/ui/binders turned.
- THE CHAIN on 5c200183 (the tree clean; alone on my machine; I wrote drafts in /tmp and read single files), 6:58:55 AM to 8:36:55 AM:
  - 6:59:07 AM `npx tsc --noEmit` exit 0.
  - 6:59:25 AM `nice -n 15 npm run build` exit 0; the identity of dist 5ed911edc18776b7527db2b26b19e4ae0a3bcbe41599eb1aee361f39ba0f2801.
  - 6:59:27 AM `npm run hostcheck -- --no-build` exit 0, PASS.
  - 6:59:35 AM `npx vitest run tests/doorways` exit 0 in 8 s: 23 files passed; 165 tests passed, 3 expected fail.
  - 7:58:53 AM the quick list exit 0 in 3,558 s: 711 files passed, 1 skipped; 7,102 tests passed, 5 expected fail, 44 skipped, 5 todo.
  - 8:36:54 AM THE WHOLE PAGE CHECK, `nice -n 15 node tests/app/page-check.mjs`, exit 0 in 2,281 s: 822 PASS, 0 FAIL, "page-check: all passed".
- FREE SPACE: 551 MB at the end of the chain (703 MB at its start); the whole page check built its play copy (out/work/dist-review, 151 MB), which I cleared after it: 702 MB now.
- THE TRAILER CHECK before the push: 0 lines with an empty field.

### 4. SEEN: THE STILLS (on my machine, in no commit; the page's true door `window.showcase.gamePng()`, the build of 5c200183, capture mode)
The road in the page: RIDE, 900 steps, Pause, Restart, its confirm. In each of the four windows the still at the restarted ride's tick 0 (screen `found_banner`, the line "Kept 0 gold from the last run." on the banner's plate under the slots) and the still after the notice is gone (tick 264, screen `hud`). The two stills of each window differ (sha256 below); no page fault in any window. The ride of the stills banked 0 gold: a still with a figure above 0 was NOT taken (the Node test reads the figure of a ride with gold).
- ipad--kept--after.png 95798312753e1dcf52f92f6de121befe7e87798d24f79742f66fadd83e6612c6
- ipad--kept--stands.png f558007b7d3173bb72553ac8eed31d66c089bf452fd30c4c2f5e4fa4d24be330
- phoneSideways--kept--after.png 6ac52753e89a5b35fa7a2d8a9aacc3b280eaea185e30b448e853cffdaee8820e
- phoneSideways--kept--stands.png 5797eb7bec258bb62ec28488433bb8159032d91611a85ed31230dc6c468b1f1f
- phoneUpright--kept--after.png 0b98a6fb035c79240bdabf274a1aaecb2831c8c9b2613c34c304a5f0488ef833
- phoneUpright--kept--stands.png 1c4822c30a24074226f8f81b2551cbe568f584133c0ca175ed9645f1b7f3fc66
- wide--kept--after.png f8dec2ae174d1e0249d9db7ca9e96b4ffb2ed2989a42b2d3f5e7bf71f990be54
- wide--kept--stands.png bba6050a88f266bc10ed769c1069697bdeb5b7fa472f8ee9b74c1291601c64d3

### 5. NOT RUN, UNKNOWN, OPEN
- NOT RUN: the whole `npm test`; the four browser roads of other owners named in the road's record; tests/app/pointer-ride-check.mjs.
- UNKNOWN: how the line reads in a language other than English (the words are the data's one line; the fit is measured with the figure of every count of digits up to the most a wallet keeps, in every carried file of the banner).
- OPEN, named again: O2091 not ruled; the three offers (TakesFlashing, TakesGuideArrows, NamesCued) and the STALLS line with you; O2183 and O2184 with no cure ordered; `begin` sets `relay = null` (NOT PROVEN, for the keeper); O2258 (the cost of O2207), last in my list; O2251.
- ASKED OF YOU, it holds no work: O2285 (the mapper's rev 209, laid by your line of 6:47 AM, "the page's word of rest waits for the four buttons too"): which word of the page and which four buttons is in no mail I hold; UNKNOWN to the mapper too. I build nothing of it before your line.
- NEXT, in your order: (4) no stall pressed under a standing Pause, O2202, then (3) small, then O2258 (one line to you first), O2251.

## THE ROAD TO DEFEAT IS A REAL DEATH: TESTS ALONE, BEFORE END THE RUN GOES TO MAIN. (Dec 9, 2026, 6:49 AM MT, clock read)

src/data/MANIFEST.json: NOT MOVED. NO FILE OF src IN MY COMMIT. OVER O2207's record 157d1b91c194311f8c03da144465f820a991fcaa, with TWO SHAS OF OTHERS LAID UNDER IT FIRST, each by a plain merge, no rebase, as you ordered:
- e360f912: the merge of the second screens helper's 7e5f7176c8224810fd1585a9086b7a11cf4962f2 (your order of 4:11 AM). It brings his 12 paths, one of src (src/ui/binders/upgrades.ts, his).
- da0e3367: the merge of the capture builder's a4863472c209fb12a3cc6e9a6d0c98f1479dba0d (tests/app/page-check.mjs, the part `fault`), under my change of that file, as ruled.
- 400cce01a7143a1a210d3304e35aa4a122cc5c46: THE ROAD (33 files of tests, 106 lines in, 100 out).
- b104e1078a6a8adf97dcd9a49095d15013886169: the merge of the second screens helper's 25b71e479d88e2945434d5126018345263fa930c, your order (4) of 5:46 AM. SAID PLAINLY: you ordered it UNDER the road's sha in the place of 7e5f7176; the road's sha 400cce01 was committed and pushed at 5:41 AM, before your mail, with 7e5f7176 under it, and pushed work is not rebased: 25b71e47 (which holds 7e5f7176) lies OVER the road's commit by a plain merge, and the sha handed in holds all three. It brings his src/ui/binders/refund_confirm.ts, src/ui/binders/g2/prompt-clear.ts, tests/ui/binders/g2-view.test.ts and prompt-over-head.test.ts; none of the 15 files of the road is in it and the merge met no line of mine.
- the top, this report.
Main 988badfc is under it as before (60945f8e); no merge of main laid.

### 1. YOUR RULING AND WHAT STANDS
YOUR RULING (3:57 AM, (B)): "(i) YES: ONE helper in tests/app/helpers.ts, a real death by the tests hand as tests/app/death-moment.test.ts does it, Defeat by the route death. (ii) NOT IN THE SHA OF (3): THE ROAD MOVES FIRST, IN A SHA OF ITS OWN, TESTS ALONE, while End the run still goes to Defeat ... Every moved file is green before and after, MEASURED by you; no file of src in it. (iii) THE OTHER OWNERS 21 FILES: BY MY WORD, THIS ONCE, YOU MOVE THE ONE LINE IN EACH IN THE SAME SHA, where the file only wants a Defeat to stand on".
THE HELPER, tests/app/helpers.ts `toDefeat(core)`: a Pause that stands is resumed first (under it the field takes no step and no hit lands); `state.rider.reviveLeft = 0; state.rider.hp = 0`; the ride is stepped to its end; the death moment is stepped out (`pastDeathMoment`). It takes a core at any step of a ride (the stored ride of results-line-row in the middle of its way too, as the second helper asked). Its limit is the hand's own (`handLimit`); no number of the game is typed.
THE SEAMS (your question): READ, no test forbids a test of those places from reading tests/app/helpers.ts; all 17 Node files of the three other owners imported from it already. The helper lies there.

### 2. EVERY MOVED FILE, WITH ITS OWNER (37 places, 32 files, and the helper)
MINE, tests/app (15 files and the helper): away, self-pause, stall-under-hand, item-binding, loan, no-dead-control, field-halted, defeat-art, doors (2 places), results, land-gate (2), trouble (its expectation of the route reads `death` now: the test wants an ended ride that cannot Retry, not End the run), flow (2: the test "Defeat by a death: kept and lost apart, no bonus; Retry opens the Loadout", renamed; the Defeat's lines are read from the receipt), reveal-flag (`endAfterHand`: the route read is `death`), page-check.mjs (the still of Defeat of the live walk, section 4).
THE SECOND SCREENS HELPER'S, tests/ui/binders (15), the road's line and the name in the import: results-amounts, results-figures, results-first-buy (its `END`, left with no reader, goes: tsc's noUnusedLocals refuses it), results-knight-edge, results-line-row (2), results-mount-row, results-own-rows, results-rate-low, results-ring-rows, results-ring-wide, results-rise, results-short-total, results-sum-in-view, results-time (its `END` STAYS: the second test presses END[0] as the Pause alone, as he named), results_rows.
THE SANDBOX PROBER'S: tests/packs/wired-door.test.ts (2 places; its `END` goes with them).
THE KIT BUILDER'S: tests/world/kit/ui_kit.defeat_look.test.ts (its `END` goes).
THEIR WORDS NOT TOUCHED, now stale, for each owner to turn: the comment "ended by End the run" at results-amounts l.26, results-line-row l.121 and l.219, results-ring-rows l.64, results_rows l.16, results-own-rows l.70, results-first-buy l.105, results-ring-wide l.58, results-figures l.33 (the second helper's); ui_kit.defeat_look.test.ts l.41 (the kit builder's).

### 3. NOT TOUCHED, LISTED TO YOU BY OWNER (your word: "A file whose expectations name the route endRun or its receipt you do NOT touch: list those to me by owner, and I order them")
THE BROWSER ROADS THAT WALK THE PLAYER'S PRESSES End the run, Defeat, Main menu. They are tests of that road, not of a Defeat to stand on; a death by a hand in the page is no player's press; when End the run goes to Main their road loses the step of Defeat:
- the sandbox prober's: tests/doorways/stand-in-check.mjs (END l.82, BACK l.84: `['defeat', 'run.result.main_menu']`). WHAT RUNS IT, READ: tools/store-seams.tsv, row 8, the command `node tests/doorways/stand-in-check.mjs` (the seams' ledger: `npm run seams` and the gate's commands of M12); src/app/doorways/seams.json names it.
- the sandbox prober's: tests/doorways/ride-first-measure.mjs (END l.141; l.142 RESULT `defeat`, WAY_BACK). WHAT RUNS IT, READ: no list: neither package.json nor tools/store-seams.tsv names it; a measure run by hand (`node tests/doorways/ride-first-measure.mjs`).
- the sandbox prober's: tests/doorways/heavy-ride.mjs (l.29 its `road` to the end of the ride; it measures Defeat as one of the heavy screens: this one DOES want a Defeat, but by presses in the page, and a real death there is more than one line: his to write, or his YES). WHAT RUNS IT, READ: tests/doorways/picture-memory-check.mjs l.470 (`heavyRide` in the page), itself a command of tools/store-seams.tsv (`node tests/doorways/picture-memory-check.mjs`); under Node tests/doorways/heavy-ride.test.ts reads its lists (in `npx vitest run tests/doorways`, green in this chain: it holds no press of the road).
- the sheets builder's: tests/world/sheets/bitmaps-check.mjs (END l.77; l.78 RESULT `defeat`, WAY_BACK). WHAT RUNS IT, READ: no list: neither package.json nor tools/store-seams.tsv names it; run by hand (`node tests/world/sheets/bitmaps-check.mjs`).
- mine, turned in (3) as its failing test: tests/app/pointer-ride-check.mjs (END l.51, its last step `['defeat', 'run.result.main_menu']`). WHAT RUNS IT: no list; by hand.
MINE THAT NAME THE ROUTE endRun OR ITS RECEIPT, turned in (3) with the route: tests/app/flow.test.ts l.272-284; death-moment.test.ts ("no moment for an end that is no death"); since-end.test.ts ("an end that is no death counts alike"); save-wiring.test.ts (`endByPause`, the receipts `['endRun', 'restart']`); teach-flow.test.ts (out by Pause's own prompts in the lesson's time); kept-prompt.test.ts (the bank of End the run); page-check.mjs l.390-398 (the fresh save's receipt of the route endRun). NOT A ROAD, stays: controller-lost-freeze.test.ts (the control named among those that take no press); review-plate.test.ts takes Defeat's way back only where Defeat stands, and holds either way.

### 4. THE STILLS OF DEFEAT BY THAT ROAD (your (v): "say in your record which doors and checks of yours take such a still")
ONE check of mine took a still of Defeat by End the run: tests/app/page-check.mjs, the live walk (`stills only=live`), label `defeat`, the file <window>--live--defeat.png in out/work/screens. It is of a real death now: the confirm is left, the Pause resumed, the rider struck by the check's hand in the page (`g.state()`), the ride stepped until Defeat stands. No door of the app takes such a still: `openLive('defeat', <moment>)` opens a moment and presses no road; the label `results` of the same walk rides to the end the ride itself comes to.
MEASURED, `nice -n 15 node tests/app/page-check.mjs stills only=live` on the build of this tree: BEFORE (da0e3367) exit 0 in 157 s, 112 PASS, 0 FAIL; AFTER exit 0 in 162 s, 112 PASS, 0 FAIL; in the four windows "live defeat: {"id":"defeat","moment":"defeat_standard"}". SEEN by me, wide: the knight lies fallen on the field under the plate, Base pay 10 (by End the run he stood and the base pay was 0). The four stills after, sha256 (kept on my machine, in no commit): wide 698fff73858b980b060b57f28fa69b6878b40fff8474380d3f61572a50dab09c; ipad 3e86deb0c2518a156363fd71e1f30683ab0c02e9c9da784dcc10d35985f09622; phoneSideways 3f43729787411f587f1bb232b664792efd87c793a9ea3574e83fec46e790380f; phoneUpright 4ade68f7a31a1bcb14e21b396401532218ca7a1840589276817f16e87f05efc0.

### 5. GREEN BEFORE AND AFTER, MEASURED
- The 29 Node files of the first walk (12 mine, 15 of tests/ui/binders, wired-door, ui_kit.defeat_look), `nice -n 15 npx vitest run <the 29>`: BEFORE (da0e3367, 0 changed) 29 files passed, 171 tests passed, 2 expected fail, 75 s; AFTER 29 files passed, 171 passed, 2 expected fail, 75 s. tsc 0 both times.
- tests/app/flow.test.ts and reveal-flag.test.ts: BEFORE 2 files, 32 passed; AFTER 2 files, 32 passed.
- THE CHAIN on b104e107 (the tree clean; alone on my machine; I wrote drafts in /tmp and read single files), 5:48:54 AM to 6:49:00 AM. TWO STARTS THROWN AWAY, both named: the first on 400cce01, 5:41:31 to 5:47:15 AM, stopped by me when your order (4) came (the tree under it changed); the second on b104e107, 5:47:43 to 5:48:53 AM, stopped by me because I ran a wide search of the tree beside it. The third stands: `npx tsc --noEmit` exit 0; `nice -n 15 npm run build` exit 0, identity of dist 1a4feffa1dca47f8cf40dafc308c8c94c8194fb8e19f2f5c621a2d27bd55e9e0 (it moved from 796009e3...: the second helper's files of src came in by the two merges; my commit holds no src); hostcheck exit 0, "hostcheck: PASS: no outside address, every loaded path relative and in the site, no size line failed."; tests/doorways exit 0: 23 files passed, 165 tests passed, 3 expected fail; THE QUICK LIST whole, exit 0: 710 files passed, 1 skipped (711); 7,095 tests passed, 5 expected fail, 44 skipped, 5 todo (7,149); 3,559 s. NO RED FILE. (Two files and seven tests more than on c56116f9: the second helper's upgrades-stack and prompt-over-head came in by the merges.)
- FREE SPACE: 754 MB (before the chain I cleared out/work/screens, the stills of the live walk, 185 MB, and the stills before the move; 755 MB at its start) at the end of the chain.
- THE TRAILER CHECK before the push: 0 lines with an empty field, the two merges closed by hand included.

### 6. NOT RUN, UNKNOWN, OPEN
- NOT RUN: the whole `npm test`; THE WHOLE PAGE CHECK (my change of it is the one still of the live walk, run above with `stills`; the capture builder's part `fault` came in by the merge and was not run by me on this tree); the four browser roads of section 3 (not touched); tests/app/pointer-ride-check.mjs.
- UNKNOWN: whether any proof sheet or film of another owner shows a Defeat taken by End the run; I searched the tests, not the stored pictures.
- OPEN, named again: O2091 not ruled; the three offers (TakesFlashing, TakesGuideArrows, NamesCued) and the STALLS line with you; O2183 and O2184 with no cure ordered; `begin` sets `relay = null` (NOT PROVEN, for the keeper); O2207's cost (the choice stands nowhere on the upright phone in a private window or with a ride kept).
- NEXT, in your order: (2) the notice after a Restart, (4) no stall pressed under a standing Pause, O2202, then (3) small; O2258 (the choice on the upright phone where no room holds it: one line to you with the place and its cost before I build) LAST; O2251 (a door of the page that names its lists and their boxes, for the capture builder) after it, no hurry by your word.

