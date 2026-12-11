# Floor reader 1: the riders' table of Level 5 of Land 1 (LA1.5) on main and on the fifth round's join

Written Dec 10, 2026, 9:42 PM MT, on the lead's order fr1s181 (8:51 PM MT) and fr1s182 (9:41 PM MT). Every figure
here is MEASURED by me on my own seat unless it is marked STATED.

## The question and the answer

The capture's builder read one judged ride of the level (`la1-5-none-seed-20261202-wide`) ending by death at step
19,321 on the join where it was a clear at step 44,514 (STATED by the lead). Asked: did Level 5 grow harder, and by
how much.

BY THIS TABLE THE LEVEL DID NOT GROW HARDER BY ANY AMOUNT THE TABLE CAN TELL. The rider `none` clears 10 of 20 on
main and 9 of 20 on the join: one ride of twenty, 5 points of clear rate, well inside the 95% interval of about 20
points either way; twenty rides a side cannot tell a move smaller than about 30 points. The rider `all` clears 20
of 20 on both. What the join does do is move the rides: 13 of 20 rides of the rider `none` end at another step, and
3 of 20 turn to the other end, 2 from a clear to a death and 1 from a death to a clear. One ride turning, as the
capture's builder's did, is of that kind.

## What was ridden

- The command, on both sides: `nice -n 10 node bots/run.mjs --level LA1.5 --seeds 20 --rider none`, then the same
  with `--rider all`. No `--out`: the tables were read from the command's own print; `bots/out/` is untouched.
- THE STARTING NUMBERS: seeds 0 to 19 on both sides and for both riders (the tables' own line: "20 seeds a rider
  (seeds 0 to 19)"). Cap row computer, the wide window.
- Main: caf5e0f39584da7758476ae93e2bed3e05424660, tree 0336aaa91b9a951dab0d1a3ea51152c7bdf6f23d, data
  5193a76820d3de4eff927e26b1342ac57d4bf5a96b0f26e7de2899bcc130f1a7.
- The join: afdbda1a85a53b47ba82e147de19854bdfb04c4f (`trial/t65-join`), tree
  013580a84d8c88e2839e40885d88d71bd92f7e7b, data
  d04f2961e7e40aa4a0978afd1472ee28d16babdd415e2adb2b30d1a6ea17c6a2.
- Every run: exit 0, "bots: PASS 20 of 20 rides reached an end without error".

| Run | Where it was ridden | Began (MT) | Ended (MT) |
| --- | --- | --- | --- |
| main, rider none | my clone, checked out at the sha | 20:52:32 | 21:10:00 |
| the join, rider none | my clone, checked out at the sha | 21:10:36 | 21:26:29 |
| the join, rider none, a second time | a copy of the tree, no git | 21:01:13 | 21:17:13 |
| main, rider all | a copy of the tree, no git | 21:05:41 | 21:28:11 |
| the join, rider all | a copy of the tree, no git | 21:01:13 | 21:23:41 |

## The rows of the tables, side by side

The reading in brackets is the table's own (LR93).

### The rider `none`

| Row (BALANCE.md line) | Band | Model, corrected copy | Main | The join |
| --- | --- | --- | --- | --- |
| Clear rate, levels 5 to 9 (l.47) | 30 to 70% | 53% (300 seeds, l.27) | 50% (20 seeds, 95% 29.9 to 70.1) [met] | 45% (20 seeds, 95% 25.8 to 65.8) [met] |
| Health lost per minute (median, before healing, share of maximum) (l.51) | 25 to 40% | 27.8 (300 seeds, l.27) | 26.6% (20 seeds, 95% 12.7 to 33.6; least 6.7, most 40.9) [met] | 28.8% (20 seeds, 95% 11.2 to 37.2; least 7.8, most 40.9) [met] |
| Worst single minute (median) (l.52) | 60 to 90% | 61.2 (300 seeds, l.27) | 44.8% (20 seeds, 95% 43.1 to 61.6; least 25.5, most 89.6) [at the edge] | 47.6% (20 seeds, 95% 40.7 to 61.1; least 30.5, most 89.6) [at the edge] |
| Minute of first evolution, 10 minute level (l.53) | - | 6.5 (63%) (300 seeds, l.27) | 3.5 min (12 runs with an evolution of 20 seeds, 95% 3.2 to 5.2; least 3.2, most 7.0) [no band for this rider] | 3.5 min (11 runs with an evolution of 20 seeds, 95% 3.2 to 3.6; least 3.2, most 5.2) [no band for this rider] |
| Cards per 10 minute clear (l.54) | - | 27 (300 seeds, l.27) | 29.5 (10 clears of 20 seeds, 95% 23 to 32; least 23, most 32) [no band for this rider] | 30 (9 clears of 20 seeds, 95% 26 to 32; least 26, most 32) [no band for this rider] |
| Chests per clear (l.55) | - | 7 (300 seeds, l.27) | 7 (10 clears of 20 seeds, 95% 5 to 7; least 5, most 7) [no band for this rider] | 7 (9 clears of 20 seeds, 95% 5 to 7; least 5, most 7) [no band for this rider] |
| Boss kill time, middle boss (l.56) | - | 53 s (300 seeds, l.27) | 44.0 s (13 runs that won it of 20 seeds, 95% 25.4 to 52.5; least 22.9, most 75.8) [no band for this rider] | 44.0 s (13 runs that won it of 20 seeds, 95% 26.0 to 52.5; least 22.9, most 75.8) [no band for this rider] |
| Boss kill time, last boss of a level (l.57) | - | 38 s (300 seeds, l.27) | 27.0 s (10 runs that won it of 20 seeds, 95% 13.8 to 37.6; least 13.8, most 37.6) [no band for this rider] | 26.7 s (9 runs that won it of 20 seeds, 95% 18.4 to 33.6; least 18.4, most 33.6) [no band for this rider] |
| First level-up card (l.59) | - | not printed (- seeds, l.27) | 31.5 s (20 seeds, 95% 19.5 to 44.7; least 16.4, most 71.7) [no band for this rider] | 31.5 s (20 seeds, 95% 19.5 to 44.7; least 16.4, most 71.7) [no band for this rider] |
| First chest of the first run (l.60) | - | not printed (- seeds, l.27) | 184.2 s (15 runs with a chest of 20 seeds, 95% 147.1 to 194.4; least 128.3, most 210.2) [no band for this rider] | 184.2 s (15 runs with a chest of 20 seeds, 95% 147.1 to 194.4; least 128.3, most 214.9) [no band for this rider] |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | - | 36 rank points of the build (median) (300 seeds, l.27) | 0 of 20 runs (95% 0 to 16.1% of the runs) [no band for this rider] | 0 of 20 runs (95% 0 to 16.1% of the runs) [no band for this rider] |

### The rider `all`

| Row (BALANCE.md line) | Band | Model, corrected copy | Main | The join |
| --- | --- | --- | --- | --- |
| Clear rate, levels 5 to 9 (l.47) | 95% or more | 100% (300 seeds, l.29) | 100% (20 seeds, 95% 83.9 to 100) [met] | 100% (20 seeds, 95% 83.9 to 100) [met] |
| Health lost per minute (median, before healing, share of maximum) (l.51) | 5 to 30% | 7.7 (300 seeds, l.29) | 1.6% (20 seeds, 95% 0.7 to 2.3; least 0, most 3.8) [not met] | 1.3% (20 seeds, 95% 0.4 to 2.1; least 0, most 3.1) [not met] |
| Worst single minute (median) (l.52) | under 90% | 21.1 (300 seeds, l.29) | 11.8% (20 seeds, 95% 4.1 to 12.9; least 0, most 24.3) [met] | 11.2% (20 seeds, 95% 2.8 to 12.9; least 0, most 24.3) [met] |
| Minute of first evolution, 10 minute level (l.53) | median 4:00 to 6:00 | 5.2 (100%) (300 seeds, l.29) | 3.1 min (20 seeds, 95% 2.0 to 3.2; least 1.7, most 3.5) [not met] | 3.1 min (20 seeds, 95% 2.0 to 3.2; least 1.7, most 3.5) [not met] |
| Cards per 10 minute clear (l.54) | 28 to 34 | 35 (300 seeds, l.29) | 37 (20 seeds, 95% 36 to 37; least 36, most 37) [not met] | 37 (20 seeds, 95% 36 to 37; least 35, most 38) [not met] |
| Chests per clear (l.55) | 6 (two-boss level) or 7 (three-boss level) | 7 (300 seeds, l.29) | 7 (20 seeds, 95% 7 to 7; least 7, most 7) [met] | 7 (20 seeds, 95% 7 to 7; least 7, most 7) [met] |
| Boss kill time, middle boss (l.56) | 20 to 60 s | 30 s (300 seeds, l.29) | 20.6 s (20 seeds, 95% 15.7 to 24.9; least 8.5, most 38.5) [met] | 20.6 s (20 seeds, 95% 15.7 to 24.9; least 8.5, most 38.5) [met] |
| Boss kill time, last boss of a level (l.57) | 15 to 45 s | 21 s (300 seeds, l.29) | 13.3 s (20 seeds, 95% 11.4 to 16.1; least 9.2, most 18.8) [at the edge] | 14.1 s (20 seeds, 95% 10.6 to 17.0; least 8.6, most 18.6) [at the edge] |
| First level-up card (l.59) | 8 to 17 s into a run (LR88) | not printed (- seeds, l.29) | 7.6 s (20 seeds, 95% 6 to 8.9; least 4.5, most 12.8) [at the edge] | 7.6 s (20 seeds, 95% 6 to 8.9; least 4.5, most 12.8) [at the edge] |
| First chest of the first run (l.60) | about two minutes (LR88); the first elite stays at 1:30 | not printed (- seeds, l.29) | 110.9 s (20 seeds, 95% 106.8 to 119.2; least 103.1, most 141.1) [not judged: the plan gives no edge] | 110.9 s (20 seeds, 95% 106.8 to 119.2; least 103.1, most 141.1) [not judged: the plan gives no edge] |
| Full 6 + 6 build at rank 5 inside one 10 minute level (l.61) | never | 43 rank points of the build (median) (300 seeds, l.29) | 0 of 20 runs (95% 0 to 16.1% of the runs) [met] | 0 of 20 runs (95% 0 to 16.1% of the runs) [met] |

## Ride by ride: the end and the step it came at

| Seed | none, main | none, the join | all, main | all, the join |
| --- | --- | --- | --- | --- |
| 0 | clear at 49,339 | death at 27,045 **turned** | clear at 41,988 | clear at 41,995 |
| 1 | clear at 43,102 | clear at 42,916 | clear at 40,002 | clear at 40,192 |
| 2 | clear at 43,726 | clear at 43,707 | clear at 41,068 | clear at 41,072 |
| 3 | death at 14,864 | death at 14,864 | clear at 40,226 | clear at 40,109 |
| 4 | death at 14,528 | death at 14,528 | clear at 40,635 | clear at 40,529 |
| 5 | clear at 42,939 | clear at 43,122 | clear at 40,689 | clear at 40,578 |
| 6 | death at 9,002 | death at 9,002 | clear at 40,831 | clear at 40,869 |
| 7 | clear at 43,521 | clear at 43,556 | clear at 40,239 | clear at 40,192 |
| 8 | death at 22,309 | clear at 41,169 **turned** | clear at 39,435 | clear at 39,473 |
| 9 | death at 16,715 | death at 16,715 | clear at 41,043 | clear at 41,189 |
| 10 | clear at 44,981 | clear at 44,769 | clear at 41,081 | clear at 41,198 |
| 11 | clear at 41,357 | death at 15,106 **turned** | clear at 39,820 | clear at 39,723 |
| 12 | clear at 43,875 | clear at 43,880 | clear at 40,584 | clear at 40,610 |
| 13 | death at 17,590 | death at 16,588 | clear at 40,729 | clear at 40,648 |
| 14 | death at 14,011 | death at 14,011 | clear at 41,191 | clear at 41,093 |
| 15 | clear at 41,576 | clear at 41,482 | clear at 39,491 | clear at 39,416 |
| 16 | death at 16,114 | death at 15,303 | clear at 41,151 | clear at 41,209 |
| 17 | clear at 44,387 | clear at 44,490 | clear at 41,156 | clear at 41,156 |
| 18 | death at 24,667 | death at 24,667 | clear at 41,284 | clear at 41,343 |
| 19 | death at 15,993 | death at 15,993 | clear at 40,171 | clear at 40,306 |

The rider `none`: clears 10 of 20 on main, 9 of 20 on the join; a clear on both 8, a death on both 9, from a
clear to a death 2 (seeds 0, 11), from a death to a clear 1 (seed 8); the same end at the same
step 7 of 20. A sign test on the three that turned: two-sided p = 1.00. The rider `all`: clears 20 of 20 and 20
of 20; the same end at the same step 1 of 20.

## How it was made, to be weighed

The pair of the rider `none` was ridden in my clone, checked out at each sha, `git status` 0 lines before and
after. So that four processors rode at once, the rider `all` (both sides) and a second ride of the join's `none`
were ridden in two copies of the trees written out of git beside the clone: every folder but `assets-src`,
`references`, `research` and `prompts`, with `research/round8/model/balance_model_corrected_output.txt` added (the
one file of those folders the riders read, STATED by the landing builder, `bots/plan.ts` l.187).

THE PROOF OF THE COPIES: the join's rider `none` in the copy and in the clone: 20 of 20 the same end at the same
step. Main's seeds 0 and 1 of the rider `none` in the copy: a clear at 49,339 and at 43,102, as in the clone. A
copy holds no git, so its table says "build not known" and a ride's hash differs from the clone's; ends and steps
do not. In the copies one line of stderr, "WebSocket server error: Port 24678 is already in use", from four
loaders at once; the rides ended without error.

My seat holds `assets-src` as its `.json` files alone (the prober's cut of 7:52 PM MT); the riders read no file
of that folder (STATED by the landing builder; no ride named a missing file).

## What was not run

- The capture's builder's own ride, seed 20261202: the command takes a count of seeds from the data's first and
  no starting number, so that seed cannot be ridden by it. A word such as `--seed-from` would be needed; it is
  the riders' builder's.
- The rider `expected`: the order named `none` and `all`.
- More than 20 rides a side. Twenty of the rider `none` took 16 to 17 minutes, twenty of the rider `all` 22
  minutes, four runs at once.
- `--check`, `--model-way`, the gate's ride, any test, `tsc`, the build, any page check.
- Nothing of `src`, `bots` or `tests` is changed by this record; no table of `bots/out/` is made or changed.
