# The committed replays

Only the replays a proof or a film needs (the lead's ruling of Dec 2, 2026, 6:42 PM MT). Each is the whole file `sim.replay()` gives of one rider's run of `bots/`, and plays equal, checkpoint by checkpoint, only on the rules and the data it was recorded on.

After a merge that moves the rules or the data, record them again with the one command below, then run the two checks (machine check M4, kit/07-QUALITY-BAR.md l.36):

    node bots/run.mjs --record replays
    node tools/replay.mjs --all-rates
    node tools/determinism.mjs --replays-only

The command reads the lines below (the file, the level, the rider, the seed), plays each run on the tree it stands in, plays it again from its file, and writes each file and its line anew (bots/record.ts). It fails when a run now ends another way than its line says: then the words of what the replay proves are read again, or another seed is put in the line by hand. To add a replay, add a line of the same form with the words up to the seed and the words after "It proves:", and run the command. `tests/bots/replays.test.ts` reads every line against its file.

- `la1-1-none-seed-0.json`: level LA1.1, rider none, seed 0, data eaac330b8a2ded0d26824c09d7083e4152a250d3490a742b972fc90282d85327, build bd6b5034d, 41067 steps, 105 checkpoints, ends in clear at tick 40521, 295780 characters. It proves: M4 on a whole Ride of the first level by the no-upgrades rider, the first seed of the riders' table (bots/out/LA1.1.md), and it is the run a film or a page proof of that level can play.
- `la1-1-none-seed-1.json`: level LA1.1, rider none, seed 1, data eaac330b8a2ded0d26824c09d7083e4152a250d3490a742b972fc90282d85327, build bd6b5034d, 11964 steps, 37 checkpoints, ends in death at tick 11744, 84270 characters. It proves: M4 on a Ride that ends in a defeat before the first boss, so the replay of a death is proved as well as that of a clear.
- `la1-1-all-seed-0.json`: level LA1.1, rider all, seed 0, data eaac330b8a2ded0d26824c09d7083e4152a250d3490a742b972fc90282d85327, build bd6b5034d, 39077 steps, 124 checkpoints, ends in clear at tick 38146, 287916 characters. It proves: M4 on a start that holds every permanent rank, the all-upgrades rider's first seed of the riders' table.

Last recorded: build bd6b5034d, data eaac330b8a2ded0d26824c09d7083e4152a250d3490a742b972fc90282d85327, the window's top HUD strip 0.19212962962962962 of its height. The tree holds main fa0ae7a1; the last commit of each module: rider 5759c04e0, field ba5868bb6, weapons ade637fe8, enemies 81e9eb03b, director e1c8a8044, boss 02ac19596, cards d9fec88e8, chests 2dfc96edf.
