# The committed replays

Only the replays a proof or a film needs (the lead's ruling of Dec 2, 2026, 6:42 PM MT). Each is the whole file `sim.replay()` gives of one rider's run of `bots/`, and plays equal, checkpoint by checkpoint, only on the rules and the data it was recorded on.

After a merge that moves the rules or the data, record them again with the one command below, then run the two checks (machine check M4, kit/07-QUALITY-BAR.md l.36):

    node bots/run.mjs --record replays
    node tools/replay.mjs --all-rates
    node tools/determinism.mjs --replays-only

The command reads the lines below (the file, the level, the rider, the seed), plays each run on the tree it stands in, plays it again from its file, and writes each file and its line anew (bots/record.ts). It fails when a run now ends another way than its line says: then the words of what the replay proves are read again, or another seed is put in the line by hand. To add a replay, add a line of the same form with the words up to the seed and the words after "It proves:", and run the command. `tests/bots/replays.test.ts` reads every line against its file.

- `la1-1-none-seed-0.json`: level LA1.1, rider none, seed 0, data 63ca746001f29ce1a71deec1fefe7defdf72454078c999e9a38c86ba6762ca97, build 29b53669a, 41279 steps, 113 checkpoints, ends in clear at tick 40633, 279963 characters. It proves: M4 on a whole Ride of the first level by the no-upgrades rider, the first seed of the riders' table (bots/out/LA1.1.md), and it is the run a film or a page proof of that level can play.
- `la1-1-none-seed-1.json`: level LA1.1, rider none, seed 1, data 63ca746001f29ce1a71deec1fefe7defdf72454078c999e9a38c86ba6762ca97, build 29b53669a, 11433 steps, 37 checkpoints, ends in death at tick 11172, 84216 characters. It proves: M4 on a Ride that ends in a defeat before the first boss, so the replay of a death is proved as well as that of a clear.
- `la1-1-all-seed-0.json`: level LA1.1, rider all, seed 0, data 63ca746001f29ce1a71deec1fefe7defdf72454078c999e9a38c86ba6762ca97, build 29b53669a, 39170 steps, 130 checkpoints, ends in clear at tick 38220, 291388 characters. It proves: M4 on a start that holds every permanent rank, the all-upgrades rider's first seed of the riders' table.

Last recorded: build 29b53669a, data 63ca746001f29ce1a71deec1fefe7defdf72454078c999e9a38c86ba6762ca97, the window's top HUD strip 0.19212962962962962 of its height. The tree holds main b636686e; the last commit of each module: rider 178c0b730, field 287e55f06, weapons ade637fe8, enemies b43e9106a, director 2bc7639af, boss abe0379e6, cards b3469868c, chests b3469868c.
