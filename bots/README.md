# The automated riders (`bots/`)

The three riders of `game-plan/BALANCE.md`, section 1 (no upgrades, the expected upgrades, all upgrades), playing the real rules headless through the loop's `createSim` and `step`, by logged inputs only, and the command that prints their numbers beside the model's (`kit/07-QUALITY-BAR.md`, M5; `work/PHASE-1-MAP.md`, section 5).

```
node bots/run.mjs [--level LA1.1 --seeds N] [--rider none|expected|all] [--model-way] [--unlock ITEM] [--out FILE] [--check]
```

- Plays seeds from the model's first seed (`balance_model.py`, `def cell`) for each rider; without `--seeds`, the model's own count for a cell.
- Writes each run's replay file under `out/work/bots/<level>/<rider>/seed-<n>.json` (git ignores `out/work/`), and plays the first seed of each rider again from its file with the loop's `checkReplay`.
- Prints the table of the map's 5.4 and, under it, the gold (ruling O4), the middle boss (ruling O8), the attacks really avoided by kind (ruling O10), the level and the kills by minute, the opening minute, the two highest counts of bodies beside the cap (M6: every body alive, and the director's own, by which the cap is judged) and the count of every event.
- `--model-way` adds the rows of the model's way (`RunStart.modelWay`: the rules waive a hit by a draw), under their own heading. The switch is off unless asked and stands in the replay file's start.
- `--unlock ITEM` (once an item, an id of the armoury such as `iron_snares`) puts the item into the pool of every start (`RunStart.poolUnlocks`), so that a hand can deal a found weapon: `node bots/run.mjs --unlock iron_snares` rides the gate's level and seeds with the Snares in the pool. It is no ride of the gate: the table's head says so, it is refused beside `--check`, and it writes no record for M5 (the lead's mail of Dec 3, 2026, 4:12 PM MT). Without the word every rider starts as a new save's first Ride.
- Two riders whose starts are equal (on a new save the expected rider holds no rank) ride the same runs: each is played once and counted for both, and the table's head says so.
- `--out FILE` also writes the table to a file. The committed table is `bots/out/<level>.md`.
- With neither `--level` nor `--seeds` it rides what the Phase 1 gate names (`GATE_LEVEL`, `GATE_SEEDS` of `bots/command.ts`: LA1.1, 20 seeds, the three riders; the lead's ruling of Dec 2, 2026, 9:34 PM MT). Every run empties `out/work/bots/<level>/` first, writes each ride's replay to `out/work/bots/<level>/<rider>/seed-<n>.json` and the record `out/work/bots/<level>/run.json` (`commit`, `tree`, `dataHash`, `rides` with `rider`, `seed`, `end`, `steps`, `hash`, `error`, and `table`, the committed table's path). `--check` compares the table made with the committed `bots/out/<level>.md`, every line of it with the commits masked (`build 21b770a` and the like; the data set's hash and every reading are compared), and exits 1 on a difference or on a ride that ended in an error. The last line of the output begins `bots: PASS` or `bots: FAIL`.
- `node bots/run.mjs --record replays` plays nothing but the committed replays: it reads the lines of `replays/README.md` (the file, the level, the rider, the seed), plays each run on this tree, plays it again from its file, and writes each file and its line anew (`bots/record.ts`). It is run after every merge that moves the rules or the data, since a committed replay plays equal only on the tree it was recorded on (machine check M4). About a minute for the three replays of LA1.1.
- Exit 1 only when a run did not reach an end without error, or a replay played again is not equal. A row that reads `not met` is no failed check.

| File | What |
|---|---|
| `stats.ts` | The median, the 95% interval of a rate (Wilson) and of a median (order statistics), the three words of LR93 |
| `plan.ts` | The readers of the plan, each value with its line: the bands, the model's output, the levers of "Targets met or not", the model's card score, the recipes |
| `manager.ts` | The manager's addendum 004 (the model corrected): its name and date, and the levers of a giant's time; not settings |
| `policy.ts` | The rider: steering by a plain rule, the hand by the model's score, the chest, the skill draws on his own stream |
| `riders.ts` | The three `RunStart`s |
| `play.ts` | One run played to its end and measured from the state's own counts and the events |
| `table.ts` | The table and the sections under it |
| `command.ts`, `run.mjs` | The command; `run.mjs` is the only file that reads or writes a file or the wall clock |
| `bands.ts` | The band forms of the plan's targets table that the reader of `plan.ts` refuses (`readTargetsMore`), so that every level of the data is read |
| `levels-ride.ts`, `levels.mjs` | The ride of the levels (`npm run levels`): every level once to its own end by a test rider the ride keeps alive, one line a level, the caps (M6) and the sound events (M10) |
| `held.ts` | The second table (`node bots/levels.mjs --holds status`): one ride a level for each weapon that lays a status, by a rider who holds it; what it laid on which state of a body. |

No number of the game is typed here. The rider's own numbers (how many headings he chooses among, how far he looks ahead) are in `OWN` of `policy.ts`, marked PICK.

## The ride of the levels

```
node bots/levels.mjs [--levels A,B | --land N] [--windows a,b] [--rider none|expected|all|kept-alive] [--seeds N] [--out FILE] [--jobs N]
```

- With no word it rides every level of the data in every window of `config/showcase.json` on one seed, by the test rider `kept-alive`, as many commands side by side as the machine has cores, and writes the committed table `bots/out/levels.md` and the record the gate reads, `out/work/bots/levels.json`. A ride of a part writes `levels-part.json` and no committed table.
- The test rider starts and thinks as the all-upgrades rider, and his start says `keptAlive` (the contract's RunStart.keptAlive): the rider module lets no hit take his health under its floor, and the ride writes no health itself. He is no rider of the plan: the command of M5's table (`run.mjs`, `parseArgs`) refuses his name.
- One line a level: the level, the seed, the end (the level's own, another end by name, or `not built` with what throws, its file and line and whose it is), the ticks, the waves, elites, giants, boss and lord met, the throws, the sound events fired.
- Under the lines: the throws by their place, the six caps beside the two highest counts seen (M6, BUILD-41B 2 (b): every body alive, the bodies of owner `boss` among them named, which is printed and not judged; and the director's own count, the bodies of owner `enemies` that are no part, which is the count the cap is judged by: `yes`, `FAIL`, or `not measured` where no ride of the family ran; the record carries it as `caps[].laid` with `laidLevel` and `laidWindow` beside `caps[].highest`), which of the rides are the plan's own sample of the land rules' shares (BUILD-41B 8 (b): the full portrait runs on the levels game-plan/ENEMIES-behaviours.md names; the record's `planSample`), the rides that reached no end within the command's guard by level and window (`NO END` in the head line and the level's cell; the record's `noEnd`), the count of every sound cue with the cues never reached and the cues the list does not name (M10), and the count of every event of the rules.
- Exit 0 only when every level reached its own end in every ride and no cue fired outside the list.
- `npm run bots` (the gate's ride of `run.mjs`) prints M10 under the riders' table from that record. When the record is not of this tree's `src/` (git's name of the tree of `src/`), it rides the levels first. It fails on a cue the list does not name, and when there is no record to read.

## The second table: a rider who holds a weapon

```
node bots/levels.mjs --holds status [--levels A,B] [--windows a,b] [--seeds N] [--out FILE] [--jobs N]
node bots/levels.mjs --holds iron_snares,longbow --levels LA2.5
```

- The first table rides each level with the build the model's score gives, so a status meets a state of a body only where a hand happens to give its weapon. With `--holds` the rider holds one weapon (`bots/policy.ts`, `MindOptions.holds`, a named switch, off everywhere else): the level lends it, so the first hand offers it by the rules' own guarantee, and he takes its card and then the relic of its recipe whenever a hand offers them. Nothing of the rules moves.
- `--holds status` rides every weapon one of whose settings in the plan names a status of root, chill, freeze, burn or rot (`bots/held.ts`, `statusesOf`; eight weapons on today's data), each on one level a land (`heldLevels`: the fifth of lands 1 to 3, the sixth of the others, from the levels the enemies' builder named), in the window `wide`, on one seed, by the test rider `kept-alive`.
- The table (`bots/held.ts`, `printHeld`): one line a ride (the end, when the weapon joined the build, its rank and form, the event `statusLaid` of that weapon by status, and how many of those fell on a body off the ground or in an act of its attack card); the states of the bodies over every ride (role, pose, act: the bodies seen in each, those that showed a status there, what was laid there); each weapon with the statuses of the plan it never laid.
- With `--holds status` and no other word of choice it writes `bots/out/held.md` and the record `out/work/bots/held.json` (`pass`: every ride held its weapon and reached the level's own end; `notWell`, `states`, `rides`); any other choice writes `out/work/bots/held-part.json` and no table unless `--out` names one. It exits 0 on `pass`.

## The model's readings

The table reads the corrected copy of the model's output, `research/round8/model/balance_model_corrected_output.txt` (`kit/addenda/004-the-model-corrected.md`, rule 1), and the plan's own file, `game-plan/model/balance_model_output.txt`. Where a row differs between the two, the plan's reading is printed beside it, marked as the plan's file. The giant's row is printed with its levers (`giant_hp_share`, then `hp_boss` or `boss_slot_mult`); no setting is changed for a row that reads not met.

## How the rider steers

Twenty times a second he chooses among sixteen headings and standing still. Each is the place he would reach after one look ahead (the length of `safety_after_hit_s`), and its cost is:

- the marks and shots he has seen that lie on the way there (a hazard that carries an `effect` never hurts, `src/sim/contract/types.ts`, and is none of them: a mark on the ground, a patch that slows, a wall that stands; he does not flee it and it is no attack met); a strike that flies elsewhere than it was told (a body that swoops down its lane: the state then holds only the bit it sweeps) is judged by the lane it was told by as well, kept in his own memory as it stood in its tell until the strike is spent (the lead's ruling of Dec 4, 2026, 5:24 AM MT; `laneOf`);
- each body in sight, by the nearest it comes to him on the way if it holds its course (one over the gap squared);
- the locked ring of a boss, outside which he does not ride;
- less for each gem or coin the place would draw in (his pickup radius), and for each food, horn, keg or phial the place would touch (`pickup_collect_radius_L`: the rules take those at the touch, game-plan/BALANCE-build.md l.118);
- less for each body that the place would put inside the reach of the weapon he started with, on the side he would face;
- less for every loose thing farther off, by how near the place lies to it (to nothing at eight pickup radii): a pile outweighs one gem;
- less the nearer the place lies to his goal. The goal, in order: a chest; the nearest loose thing in sight that no body stands over; with nothing loose in sight, the nearest thing he left, however far; an elite in sight, at a standing place inside his first weapon's reach of it; round the crowd that stands over the gems in sight, always the same way; round the boss; the nearest body. A thing to take that lies nearer than his look ahead pulls by the share of that distance a heading makes toward it, as hard as a thing one look ahead off: counted in L its pull shrank as he neared it, and gems behind him held him a thought at it and a thought back (LA6.5, seed 3).

Inside a locked ring a chest, as every loose thing, is his goal only where his look ahead can come to it (nearer the wall it waits till the ring falls). Round the boss he rides for the point a quarter turn on; where that point lies past the wall he turns and rides round the other way, and keeps that way till it fails in turn; where both points lie past the wall, for the boss's side toward the ring's middle.

Why he rides back: the ground holds no more than `gem_merge_over` gems, and past it the XP of a kill joins a gem already lying (`src/sim/field/index.ts`, the gem merge). A rider who rides on from 400 gems is given nothing near him any more. The first table (commit c314eb5) was of a rider who did not ride back, did not fight the elite and was pulled by the nearest gem only; `RIDER_NOTE` of `policy.ts` says so in the head of every table.

Skill (ruling O10): for each mark or shot that would land, and each body on a course to touch him, one draw on his own stream (`bots.skill`, no stream of the rules) against the model's share decides whether he reacts; an attack he did not react to is not in his steering. In the rows of the model's way he draws nothing and the rules waive the hit by their own draw.

The solids of the Open Field (`solids.ts`; `game-plan/BALANCE-feel.md` l.316 to l.332): a solid stops his body and nothing that threatens him, so it is no cost of a place. He reads the state's list (`solidsOf(state)`, CONTRACT 2) and reckons with it in two ways. A heading's place is where the slide along the solids would leave him (the step taken in parts of his body's radius, each put straight out of a solid), so a heading straight at a round solid's middle is seen to gain nothing; the putting out is done again while a solid still holds the part's end, and a part whose end no putting out frees is not ridden (a gap between two solids narrower than his body is not passed). And a goal the straight line to which crosses a solid is ridden for over a place beside that solid, his body and half a body's radius off its edge: across the line for a round solid; past an end or beside the middle for a long one, whichever has the fewest legs through the solid and then the shortest way, of the places that lie in no other solid where one does. The place is chosen anew at every thought and aimed for no nearer than one look ahead, so he rides over it and does not stand on it. A state with no list (every tree before the field's solids land) gives the sums of before: no ride moves. The list, the shapes and the geometry are CONTRACT 2's own (`solidsOf`, `Solid`, `solidGap`, `pushOut`, `firstHit`); `solids.ts` holds only what is the riders' (the solids near him, where a look-ahead's step leaves him, the way round one). `tests/bots/solids.test.ts` rides him past round and long solids by the contract's `moveRound`.

Every one of these is a PICK of this folder, written beside its line in `policy.ts`; the plan settles none of them. The table's section "What the riders lose health to, minute by minute" shows what the rule costs him.

## The sections under the table

Gold (O4), the middle boss (O8), the attacks really avoided by kind (O10), level and kills by minute, the opening minute, the two highest counts of bodies beside the cap (M6: every body alive, and the director's own, by which the cap is judged), the events fired (the sound cue table is not on main yet; the events are counted), what takes the riders' health by minute, how the runs ended, and the elites killed and when (the manager's mail of Dec 2, 2026, 10:43 PM MT, part 3): for each rider the elites that came and fell a run, the wave clock of the first one killed, and the runs that killed it, and the defeats, before the clock of the level's first fight. That last section reads only the two lists `eliteCameS` and `eliteKilledS` of a run's record, which no other line reads, and it is printed last, so no line over it moves; `--check` against a committed table made before it leaves it out of the comparison and says so. The head names the main the tree holds and the last commit of each module of the rules. Each median is printed with its 95% interval and the least and the most of its runs.

## The committed replays

`replays/` holds only what a proof or a film needs, one line each in `replays/README.md`; `tests/bots/replays.test.ts` checks each name, its size against the lead's 2 MB and that its line says the level, the rider, the seed, the data set hash and the end the file itself holds.

## The ground by minute

Beside the level and the kills by minute the table prints, for each rider, the gems lying at each whole minute and the share of the kills' XP he had gathered by then (the lead's word of 8:05 PM): the model's level rows are of a rider who gathers every gem, and the ground holds no more than `gem_merge_over` gems.

## The grace after a hit, and the window

- After a hit that landed, for as long as that hit's safety runs, no body slows or turns the knight (`game-plan/BALANCE-feel.md` l.251). The rider module keeps the tick it ends at as `state.rider.own.graceUntil`; `graceLeftS` of `policy.ts` reads it, and while it runs the rider weighs a body only from the moment the grace is over: he rides out through the pack to the clearest place one look ahead on. `OWN.graceUse` is the switch of the trial that measured what the use gains.
- The riders start from the window's view with its top HUD strip (`work/CAMERA.md`): the wide window of `config/showcase.json`, and `hudTop` = the strip's share of the height times the height, through the contract's `viewOf(aspect, data, share)`. `bots/run.mjs` takes the share from the app's own pure function (`src/ui/hud-top.ts`, `hudTopShareOf`, at the first Text size) and hands it to the command; a caller that hands none in (the tests) gets the plan's share of the row of that shape (`game-plan/BALANCE-feel.md`, the table of device shapes). The table's head prints the window, the strip, where it is from and the plan's share beside it.
- A ride holds the view the app tells (the lead's order of Dec 4, 2026, 2:08 AM MT; the manager's reading of BUILD-43, 3; `bots/bar-view.ts`): the strip is one number a window a kind of the boss's bar, the start holds the app's whole view under the level's first bar (the ground, the strip, the HUD's parts over the field, R82), and when a fight is over and the next bar is of another kind the run is sent the input `view` of that kind, at the step the app's own step() sends it. A level whose bars are of one kind is told nothing, the finish too; a lord's level is told the lord's bar once. Neither the rule nor the view is made here: they are `barMemoAtStart`, `barOwedNow`, `viewInputOf` and `windowView` of `src/ui/hud-top.ts`, which `src/app/core.ts` calls; `bots/run.mjs` and `bots/levels.mjs` hand them in, and `playRun` asks the rule once a step before the rider's inputs. `tests/bots/bar-view.test.ts` has the app's own core play each ride it makes: it must tell the same views at the same ticks and add no input. In everybody's run (the lead's order of Dec 4, 2026, 1:28 PM MT: the file under 300 s) it rides whole the first level and, in the window of M5's table, the first level whose bars are of two kinds; in the four windows it rides the level whose bar changes its kind soonest, each ride cut by the test `CUT_SPAN` calls of step() (one second of the rules: the data's stepHz) after the call that told its first view. THE LONG RIDES STAND BEHIND THE FLAG `BAR_VIEW_WHOLE`: `BAR_VIEW_WHOLE=1 npx vitest run tests/bots/bar-view.test.ts` rides the first lord's level of two kinds whole in the four windows (about 20 minutes); the riders' builder runs it alone on each hand-in of its own and on each round's merged sha the lead names, and mails its count. The file holds 18 tests either way.
- The ground by minute prints the XP lying in the gems beside their count.
