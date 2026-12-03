# The replays of the judged list

The replay each fixed view of the judged list comes from (kit/07-QUALITY-BAR.md l.97; the list: `npm run view -- --list`). Each is one ride of a rider of `bots/` in the window its views are judged in, with that window's camera rectangle and cap row. This file and the replays are written by one command and by nothing else:

    node tools/judged.mjs --set <unit>[,<unit>]

It rides, finds each view's moment in the ride by its rule (tools/lib/judged-find.mjs), and writes the views into `units.<id>.views` of config/showcase.json. After a merge that moves the rules or the data the replays are refused: run the command again; the seconds are found again by the same rules. `node tools/judged.mjs --check` holds the config against the replays without a ride. A replay no view names any longer is taken out of the folder by the same command.

- `la1-1-none-seed-20261202-ipad.json`: level LA1.1, rider none, seed 20261202, window ipad, cap row ipad, data 941f3be467fffa9ff29a32a19674b9ed57cdc92f6e0510121d56ef31c1e8ba75, 43445 steps (724.1 s), 116 checkpoints, ends in clear at tick 42777, on the screen Victory. Its views: sample still3 at second 461.35 (step 27681; crowdedHand: hand 14 of 20, over 97 enemies in the view); game still4 at second 724.083 (step 43445; results: the end of the ride: the screen Victory).
  - Keep a way out: not read (src/sim/rider/way-out.ts gives no wayOutCounts on the tree this ride was recorded on).
- `la1-1-none-seed-20261202-phone-upright.json`: level LA1.1, rider none, seed 20261202, window phoneUpright, cap row phone, data 941f3be467fffa9ff29a32a19674b9ed57cdc92f6e0510121d56ef31c1e8ba75, 41862 steps (697.7 s), 114 checkpoints, ends in clear at tick 41215, on the screen Victory. Its views: sample still1 at second 624.183 (step 37451; densestCrowd: 107 enemies in the view, the most of the ride); sample still4 at second 355.083 (step 21305; chestOpening: the middle of the first chest's reveal (steps 21295 to 21315)); sample clip at second 0 (step 0; opening: the start of the ride); game still2 at second 9.783 (step 587; firstHand: the first hand of the ride (steps 567 to 587)); game clip at second 0 (step 0; opening: the start of the ride).
  - Keep a way out: not read (src/sim/rider/way-out.ts gives no wayOutCounts on the tree this ride was recorded on).
- `la1-1-none-seed-20261202-wide.json`: level LA1.1, rider none, seed 20261202, window wide, cap row computer, data 941f3be467fffa9ff29a32a19674b9ed57cdc92f6e0510121d56ef31c1e8ba75, 44046 steps (734.1 s), 121 checkpoints, ends in clear at tick 43337, on the screen Victory. Its views: sample still2 at second 706.283 (step 42377; lastBossMarks: the level's last boss (fight 2) with 1 of its marks on the ground, the most of the fight); game still3 at second 310.383 (step 18623; firstBossMarks: the first boss (fight 1) with 1 of its marks on the ground, the most of the fight).
  - Keep a way out: not read (src/sim/rider/way-out.ts gives no wayOutCounts on the tree this ride was recorded on).

Last recorded: Dec 3, 2026, 7:37 AM MT, build 7e10e0a7, data 941f3be467fffa9ff29a32a19674b9ed57cdc92f6e0510121d56ef31c1e8ba75.
