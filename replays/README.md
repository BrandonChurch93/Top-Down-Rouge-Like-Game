# The committed replays

Only the replays a proof or a film needs (the lead's ruling of Dec 2, 2026, 6:42 PM MT). Each is the whole file `sim.replay()` gives of one rider's run of `bots/`, and plays equal, checkpoint by checkpoint, only on the rules and the data it was recorded on.

After a merge that moves the rules or the data, record them again with the one command below, then run the two checks (machine check M4, kit/07-QUALITY-BAR.md l.36):

    node bots/run.mjs --record replays
    node tools/replay.mjs --all-rates
    node tools/determinism.mjs --replays-only

The command reads the lines below (the file, the level, the rider, the seed), plays each run on the tree it stands in, plays it again from its file, and writes each file and its line anew (bots/record.ts). It fails when a run now ends another way than its line says: then the words of what the replay proves are read again, or another seed is put in the line by hand. To add a replay, add a line of the same form with the words up to the seed and the words after "It proves:", and run the command. `tests/bots/replays.test.ts` reads every line against its file.

- `la1-1-none-seed-0.json`: level LA1.1, rider none, seed 0, data 850ac3a4f170e9b4bd8e73bedb85cc22447df74d179d658750e03bb2f0265e71, build 5e001e6fa, 41603 steps, 119 checkpoints, ends in clear at tick 40896, 282537 characters. It proves: M4 on a whole Ride of the first level by the no-upgrades rider, the first seed of the riders' table (bots/out/LA1.1.md), and it is the run a film or a page proof of that level can play.
- `la1-1-none-seed-3.json`: level LA1.1, rider none, seed 3, data 850ac3a4f170e9b4bd8e73bedb85cc22447df74d179d658750e03bb2f0265e71, build 5e001e6fa, 11133 steps, 35 checkpoints, ends in death at tick 10913, 76637 characters. It proves: M4 on a Ride that ends in a defeat before the first boss, so the replay of a death is proved as well as that of a clear.
- `la1-1-all-seed-0.json`: level LA1.1, rider all, seed 0, data 850ac3a4f170e9b4bd8e73bedb85cc22447df74d179d658750e03bb2f0265e71, build 5e001e6fa, 39003 steps, 130 checkpoints, ends in clear at tick 38072, 280653 characters. It proves: M4 on a start that holds every permanent rank, the all-upgrades rider's first seed of the riders' table.

Last recorded: build 5e001e6fa, data 850ac3a4f170e9b4bd8e73bedb85cc22447df74d179d658750e03bb2f0265e71, the window's top HUD strip 0.19212962962962962 of its height. The tree holds main f7c9f80a; the last commit of each module: rider b28eab516, field 2c48a7f62, weapons 3748fd458, enemies 9bc258957, director d154ab8dd, boss d2b65b289, cards ef955ec23, chests 4f5caaaf3.
