# road-land2: does a player's own save reach a run's start in Land 2 by his own road (row O456, its last open thing)

Written 11:33 AM MT, Dec 10, 2026 (clock read). By the lords' builder (the team of Land 5), a free seat by the
keeper's word of 9:01 AM MT, on loan from the capture's builder (his mail of 9:05 AM MT, his yes: "NEW files of
yours under tests/capture/ named road-land2* (a page check .mjs and a .test.ts), on a line of your own over
main ... import from my files, edit none of them"). Branch agent/road-land2, cut from his
agent/capture-road8 566892e53925a3c78f77b36d34fdfc4080752c01 (one commit over main 57b00891).

## A FAULT OF MINE IN THE FIRST HEAD c6ff1059, CURED (written 12:18 PM MT, Dec 10, 2026, clock read)

c6ff1059 (my mail of 11:34 AM MT) was RED in tests/capture/time-limits.test.ts, the folder's own rule, which I
had not run: "tests/capture/road-land2.test.ts gives hookTimeout the name ROAD_LIMIT_MS, which it does not
declare as a plain whole number" (mine was a product of the ride's limit, the road's length and TRIES). The
capture's builder told me at 11:38 AM MT; his road.test.ts had the same line, cured on his e30b3ae5.
- 8aaa57c5: ONE MERGE of his agent/capture-road8 e30b3ae5195b71829ddf37f86f22e8688429b486 (fetched by its full
  sha; no conflict; two files of his, tests/capture/road-page-check.mjs and road.test.ts).
- the commit over it: ROAD_LIMIT_MS written out as a plain whole number, and ONE new test of the door that
  holds it to the product of the data's road. Nothing else of the two files moves, so the two whole roads
  below, measured on c6ff1059, are of this code.
MEASURED on the cure, alone, 11:52:28 AM to 12:17:35 PM MT: THE WHOLE OF tests/capture: 42 files passed; 737
tests, 729 passed, 8 skipped (the switched road), 0 failed; 1504.19 s. In it tests/capture/players-ride.test.ts,
35 of 35: NO STORED RIDE MOVES on this head, PLAYED. Before it, time-limits, road-land2, his road.test.ts and
tests/tools/skips.test.ts together: 4 files, 35 passed, 8 skipped. tsc clean outside tests/world/effects;
`node tools/skips.mjs --check` exit 0.
The line below "NOT PLAYED" is of c6ff1059 and is lifted by this run.

## THE ANSWER

YES, MEASURED twice, by two roads of the same shape:
- ON THE BUILT PAGE (the machine's Chromium 159.0.8154.6, software drawing, the wide window, a device's presses
  and keys, the page's own save): from a first launch to the Victory of LA1.8 by the page's own road; the
  storage of that page given to a FRESH page; that page stands on the Title of a returning player, and by Main,
  LEVEL SELECT, the World Map, ENTER, the Land view (on LA1.9, open), START, the Loadout, RIDE OUT it rides
  LA1.9 and LA1.10; the lord (Castellan Vane) falls; his Victory shows CONTINUE and no NEXT LEVEL; CONTINUE,
  the mount won (mount_giant_boar), CONTINUE, the World Map with the fog lifting over land 2, the plaque of
  LA2, ENTER, the Land view on LA2.1 (open), START, the Loadout, RIDE OUT: a ride of LA2.1 begun with the ranks
  last bought, and the page takes its steps.
- ON THE APP'S CORE (no browser; every press the app's own press of a control by its id): the same road.

NOTHING RED WAS MET: the door into Land 2 is open after the lord's Victory, and the lord falls to the ranks
the road's gold buys (on the page at the second try, on the core at the first).

## WHAT IS IN THIS HEAD

- tests/capture/road-land2.test.ts: (A) always, on a quiet field with the lord's fall laid (the way of
  tests/app/mount-road.test.ts): the door into the land after the first, press by press, to a ride of its
  first level begun and stepping; (B) only with ROAD_LAND2=ride: the whole real road on the core.
- tests/capture/road-land2-page-check.mjs: the built page's half, run by hand:
  `node tests/capture/road-land2-page-check.mjs [--window wide] [--save FILE] [--saved-after LA1.8] [--tries N] [--out DIR]`.
  It writes the page's storage after every ride (`<out>/save-after-ride-NN-<level>.json`), so a later road can
  begin at any of them by --save. Its last line is `road-land2 page-check: ALL PASS` or `FAIL`.
- tests/tools/skips.list.ts: ONE row, mine by rule R47 (the switch `describe.runIf` of (B)); the file is
  outside the two the loan names. `node tools/skips.mjs --check` exit 0, 150 rows.
- this report.

## MEASURED (each run alone on the machine; times by the clock)

- THE PAGE, `node tests/capture/road-land2-page-check.mjs --window wide`, 10:19:17 to 10:58:30 AM MT:
  ALL PASS, exit 0; 227 lines: 204 PASS, 19 NOTE, 0 FAIL. 19 rides, 9 lost: LA1.3 three times, LA1.6 five
  times, LA1.10 once (ride 18); the lord fell in ride 19 (seed 1714501184, clear at step 67868). The recording
  of that ride played by the rules alone: equal at 192 of 192 checkpoints and the end. The page said no fault
  and asked 0 times for something outside the machine. The record: out/work/road-land2/wide/road-land2.json
  (19 rides, 30 stills, 21 saves; working pictures, not committed).
- THE CORE, `ROAD_LAND2=ride npx vitest run tests/capture/road-land2.test.ts`, 11:06:49 to 11:31:55 AM MT:
  1 file, 12 passed, 0 failed, 0 skipped; 1503.73 s. 20 rides, 10 lost: LA1.6 five times, LA1.8 twice, LA1.9
  three times; the lord fell at the first try (ride 20, seed 2712415391, clear at step 64345).
- Without the switch, with tests/tools/skips.test.ts: 2 files passed; 18 passed, 8 skipped, 0 failed; 9.52 s. (On c6ff1059;
  the cure adds one test to the door: 5 of the door's pass without the switch.)
- tsc --noEmit: no error outside tests/world/effects (this clone is sparse and holds no assets-src, which
  those types read). `node --check` of the .mjs: clean.
- A TRIAL of the page check from a save LAID by hand (--save; LA1.1 to LA1.9 laid cleared, every rank at its
  cap; for trying the code, no measure of the game), 10:04:52 to 10:11:34 AM MT: 1 ride, the lord fell at the
  first try; one FAIL, a fault of the check and not of the game (it asked the field's screen after the first
  steps of LA2.1 where a level's hand of cards stood); the check now asks no end and no results there. The
  road above ran after that turn.

## NOT RUN

- The whole npm test; tools/build.mjs whole. The dist the page check read was made by the build's own steps
  less its tsc (plan values, vite build with the build's own env, the replays copied), because the whole tsc
  of this sparse clone stops on tests/world/effects. So "the built page" here is vite's build of this head's
  src, which is main 57b00891's src (this head moves no file of src).
- Any window but the wide one; --saved-after other than the row's LA1.8.
- tests/capture/players-ride.test.ts: NOT PLAYED. No file of src, no stored ride and no MANIFEST moves here.

## WHAT I READ ON THE WAY (STATED by reading, held by the tests above where they touch it)

- A ride's seed is the config's seed mixed with the count of rides begun (src/app/core.ts), so a road is the
  same road each time on one machine and one door (the core's two runs of today were the same twenty rides).
  The page's road and the core's are not one ride for ride: the first ride, of one seed, clears at step 47520
  on the page and at 47407 on the core, and ride 3 (seed 2068265591, LA1.3) is lost on the page and won on the
  core. Why is UNKNOWN, not looked for (the page's rider answers by a device, the core's by the app's press).
- After a lord's Victory the World Map's pick stays on the land last ridden, so ENTER opens Land 1's view; the
  player takes Land 2 by its plaque first. Both roads press the plaque.
- A save a core wrote over a memory door has the names `account.a`, `account.b`; the page's storage has them
  after the project's slug and a point (src/app/main.ts). A save file for --save is the page's own storage.

## PICKS (the row names none of these; each with its reason and how to undo it)

1. (O456, "by his own road") The purchases: down the list of Upgrades from its top until a whole pass lights
   no BUY, after every ride: the pick of road-page-check.mjs, so the two roads of the capture are one way of
   buying. To undo: `buys`.
2. (O456) The patience: a level lost TRIES times running ends the road as red (8, a patience of the check and
   no number of the game; the longest run of losses met was five). To undo: `TRIES`, `--tries`.
3. (O456, "from a save that has cleared LA1.8") The save is taken at the Victory of the level the row names and
   met again by a fresh page (a second core over a copy of the door); SAVED_AFTER is the row's own word, held
   to be a level of the first ride's land before its last. To undo: `SAVED_AFTER`, `--saved-after`.
4. (rule: real loops name their limit) The whole road rides only when asked (ROAD_LAND2=ride): twenty whole
   rides, 25 minutes, are no part of every run. Its row stands in tests/tools/skips.list.ts.
5. (the loan: "import from my files, edit none") The hands (press, ride, forge, buys) are carried in my two
   files after his, because road.test.ts and road-page-check.mjs export none; asked of him as a module at
   9:34 AM MT, to swap when he exports them.
6. (O456) Of the recordings, the ride the lord fell in is played again by the rules alone; the others are of
   the same making as road-page-check.mjs's, which plays every ride of its road. To undo: `checked`.
7. This report is a new file of my own rather than a section of work/reports/lords_builder.md, whose newest
   sections stand on heads not yet on main (a section here would meet them at the join).
