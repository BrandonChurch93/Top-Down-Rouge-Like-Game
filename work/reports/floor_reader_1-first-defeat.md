# Floor reader 1: what a new save's first defeat on Level 1 pays, over 100 rides of the riders (row O2964)

Written Dec 10, 2026, 11:00 PM MT, on the keeper's order of 10:20 PM MT and the lead's of 10:39 PM MT (fr1s184:
"go on with the 80; when the lot is in, the record comes to me at once"). Every figure here is MEASURED by me on
my own seat unless it is marked STATED, RECKONED or UNKNOWN. A record alone: no file of `src`, `bots` or `tests`
is touched, and nothing of floor reader 3's file (`tests/app/first-defeat-hint.test.ts`, 030bcc16).

## The question and the answer

Asked: over the riders' own rides of a new save's Level 1, for each ride that ends in a Defeat, the time of the
death, the gold the save's wallet holds after it, and whether that wallet covers the cheapest thing the Upgrades
or the Store sell; so that it is known in how many of a new player's first defeats the plan's hint has a thing to
name.

THE ANSWER, 100 rides of the rider `none` on LA1.1 (starting numbers 0 to 99): 88 clears, 12 defeats.

- 10 of the 12 defeats fall BEFORE the first boss time (05:00). The plan shows no hint there
  (`game-plan/SCREENS-run.md` l.1358: "on a player's first defeat on Borderland Keep level 1 at or after the
  first boss time"). Their wallets hold 18 to 173; 9 of the 10 cover nothing that is sold (the cheapest rank is
  160, the cheapest thing of the Store 200), and one (173) covers one rank alone, Pickup at 160.
- 2 of the 12 fall AT OR AFTER the first boss time, both after the first boss had fallen (06:19 and 09:54 by the
  wave clock). Their wallets hold 337 and 555: both cover a rank of every kind and a starter weapon. THE HINT HAS
  A THING TO NAME IN 2 OF 2 of the defeats on which the plan shows it, and in 2 of 12 of all first defeats (3 of
  12 if a defeat before 05:00 were counted, which the plan does not).
- NO RIDE OF THE 100 DIES WHILE THE FIRST BOSS STANDS. So the defeats above do not say what a defeat AT the first
  boss time pays, which is the case LR58 and the model's table are written for. That is measured apart, below,
  and it is the finding of this record.

## The finding beside the answer: at the first boss time most rides have gathered too little

LR58 (`game-plan/LEAD-RULINGS.md` l.84): "After a first defeat on land 1 level 1 at or after the first boss time,
the rider can afford a rank that makes the next run stronger: `BALANCE.md` prices rank 1 of two or more upgrade
kinds under what that defeat pays". `game-plan/BALANCE.md` l.113: "a defeat on land 1 level 1 at 5:00 pays at
least 280 in the model"; its table (l.742 to l.753), 200 seeds, at 05:00: least 280, median 328, most 537.

On the 90 rides of the 100 that were alive when the wave clock first stood at the first boss time (step 18,000
of the wave clock in every one), I read the gold gathered and the quarters at that step and RECKONED what a
death at that step would bank by the rules' own sum (`src/sim/field/index.ts`, settleRun: the gold gathered
times `gold_kept_on_death` 0.75, rounded down, and `quarter_bonus` 25 a quarter, and `defeat_floor` 10; the same
sum gives the banked gold of all 12 real defeats to the coin, 12 of 12). No ride was ended by hand: these are
reckoned, not banked.

| A death at the first boss time would bank | Rides of 90 |
| --- | --- |
| under 160, the cheapest rank 1 (nothing can be bought) | 70 |
| 160 to 180 (one kind, Pickup) | 1 |
| over 180 (rank 1 of two or more kinds, LR58's measure) | 19 |
| of those, 200 or more (a starter weapon too) | 15 |
| of those, 280 or more (the model's least) | 3 |

Least 68, median 89.5, most 301. Gold gathered by then: least 11, median 39.5, most 322; the quarters are 2 in
every ride, as in the model.

WHY: the chest. 35 of the 90 rides had opened a chest before the first boss time and would bank 128 to 301; the
55 that had not would bank 68 to 98. The riders' own committed table says the same of the rider `none`
(`bots/out/LA1.1.md`, STATED there: his first chest at 300.4 s at the median against the model's 126 s; the
first elite killed at 5:09 at the median, 9 of 20 before 5:00).

WHAT IS NOT KNOWN: what a death DURING the first boss's fight would bank (the wave clock stands at the boss time
through the fight, and gold is gathered in it; the first boss's fight takes 32 s at the median of the 90 rides
that won it): UNKNOWN, not read. Whether a player gathers as the rider `none` does: UNKNOWN; these are the riders'
rides, not a player's.

WHAT THIS MEANS FOR THE HINT: on a first defeat at 05:00 as these rides stand, the plan's line would have nothing
to name in 70 of 90, and the binder then shows no line (`src/ui/binders/results.ts`, firstBuyName: null where the
wallet covers nothing). No row of the keeper's list (rev 277, searched by the words "first defeat", "first
chest", "first elite" and "LR58", not read whole) speaks of it, and no test on main holds LR58 on a ride of the
rules.

## Each defeat

Time is the wave clock's (the plan's times are the wave clock's). The wallet after is what the rules bank
(`end.bankedGold`, added to a new save's 0: `src/app/settle.ts`, `src/app/saves.ts`).

| Starting number | Death at | Gathered | Quarters | Wallet after | At or after 05:00 | Covers a rank (160) | Covers a Store thing (200) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 03:43 (223.0 s) | 38 | 1 | 63 | no | no | no |
| 3 | 02:27 (147.5 s) | 11 | 0 | 18 | no | no | no |
| 18 | 04:57 (297.7 s) | 45 | 1 | 68 | no | no | no |
| 20 | 06:19 (379.3 s) | 370 | 2 | 337 | yes | yes | yes |
| 51 | 03:40 (220.7 s) | 184 | 1 | 173 | no | yes, Pickup alone | no |
| 56 | 03:27 (207.1 s) | 22 | 1 | 51 | no | no | no |
| 57 | 03:39 (219.6 s) | 33 | 1 | 59 | no | no | no |
| 61 | 09:54 (594.5 s) | 627 | 3 | 555 | yes | yes | yes |
| 69 | 02:49 (169.3 s) | 6 | 1 | 39 | no | no | no |
| 81 | 03:14 (194.5 s) | 21 | 1 | 50 | no | no | no |
| 83 | 03:34 (214.4 s) | 33 | 1 | 59 | no | no | no |
| 88 | 04:22 (262.2 s) | 13 | 1 | 44 | no | no | no |

The two late ones by their lines: starting number 20 banks 337 (coins 38, breakables 2, pouches 20, chest gold
270, the boss's gold pile 40, of which three quarters are kept; quarters 50; floor 10), the first boss killed in
23.5 s; starting number 61 banks 555 (coins 48, breakables 9, pouches 40, chest gold 390, chest overflow 100, the
boss's pile 40; quarters 75; floor 10). The 88 clears bank 700 to 1,512, median 1,166.

Starting numbers 0 to 19 alone: 17 clears and 3 defeats, as the committed `bots/out/LA1.1.md` has it.

## The prices, read by name

Read through the game's own readers on main (`src/ui/binders/upgrades.ts`: KINDS, rankPrice, SINGLES,
singlePrice; `src/ui/binders/store.ts`: ITEMS, stateOf, newSaveView), over `src/data`:

- Rank 1 of the ten kinds of upgrade (`up_price_base_<kind>` times the first weight 0.2): pickup 160, gold 180,
  mount_speed 180, xp 200, healing 220, area 240, health 240, armour 280, attack_speed 280, damage 280. The same
  ten as `game-plan/BALANCE.md` l.744.
- The three single purchases: 15,000, 6,000 and 6,000.
- The Store on a new save: 50 things stand priced (9 wait on a deed, 8 on a lord, 6 are owned); the cheapest is
  200: the three starter weapons knight_lance, spiked_flail and longbow, and twelve banners.
- The first level's boss times: 300 s and 600 s. `gold_kept_on_death` 0.75, `quarter_bonus` 25, `defeat_floor`
  10.

## How it was made

- Main caf5e0f39584da7758476ae93e2bed3e05424660, tree 0336aaa91b9a951dab0d1a3ea51152c7bdf6f23d, data
  5193a76820d3de4eff927e26b1342ac57d4bf5a96b0f26e7de2899bcc130f1a7, my clone checked out at the sha.
- The rides are made as `bots/command.ts` (runCommand) makes them for `--level LA1.1 --rider none`: the rider's
  own start of a new save (first run, no rank, no single purchase, greatsword and destrier), the mind with the
  command's options and none added, the bar's view, `playRun`. They are NOT the command's own run: a driver of
  mine outside the tree (kept on my seat, not committed) calls the same parts so that each ride's own end can be
  read, which the command's table does not print. Proved against the command on LA1.5, starting number 0: the
  same hash 04d66bed3eb08a3f and 49,339 steps as the command's own ride.
- Starting numbers 0 to 19: 10:26 PM to 10:32 PM MT, four hands. Starting numbers 20 to 99: 10:32 PM to 10:53 PM
  MT, four hands, with a watch that only reads the state at the first step the wave clock stands at the boss
  time. Starting numbers 0 to 19 a second time with the watch, 10:53 PM to 10:59 PM MT, for the reading at the
  boss time: the same hash, steps and banked gold as the first time in 20 of 20, so the watch moves no ride and
  a ride made twice is the same ride. 100 of 100 rides reached an end without error.
- The riders' builder's word (10:39 PM MT, STATED): my reading of his rides is allowed; "a ride made with other
  options than the command's is not the command's ride". None was added.

## What was not done

- No rider but `none` was ridden (the rider `all` holds ranks a new save has not).
- ADDED 11:05 PM MT, with the commit over this record's first: the failing test of LR58's line,
  `tests/bots/first-defeat-pays.test.ts` (tests alone). It rides the rider `none` as the command does and lays
  his health at nothing, with no Revive, from the step the wave clock first stands at the first boss time (as
  `tests/app/helpers.ts`, toDefeat, ends a ride), so that the rules themselves settle the defeat; held: the
  banked gold stands over rank 1 of two or more kinds. Run once, 5 tests: 3 pass, 2 RED at the line that is
  l.118 of the file as it now stands (its name says since, by the lead's word of 11:05 PM MT, that it measures
  the riders' ride and not a player's; the titles and the head alone were changed after the run), of the kind of
  a real fault and not of a stored ride or a time limit: starting number 0 banks 71 and starting number 2 banks
  76, the very figures reckoned above for them; starting number 4 banks over 180 and passes, and the guard
  (starting number 20 left to itself, dead at 06:19) passes. So the reckoning above is what the rules bank.
- The whole test list was not run; no stored ride was moved; `bots/out/` is untouched.
