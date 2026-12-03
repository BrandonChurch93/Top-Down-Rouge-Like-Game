# cards_chests_builder (agent E): the cards and the chests

Newest on top. Every claim is MEASURED (run: command and number), STATED (read, not run) or UNKNOWN.

## SIGNS A (J3), LA3, the Blighted Mire: three signatures. Dec 3, 2026, 3:31 AM MT
Branch agent/signs-a, rev 1122d96: holds agent/boss-2 09be63f and main fa0ae7a1 (T22).

Files (mine, and nothing else of src/sim/boss/):
- src/sim/boss/skylord-la3.ts, tests/sim/boss/skylord-la3.test.ts: Feeding Reach, the Mosquito Queen (LA3 l.109 to l.114).
- src/sim/boss/warlord-la3.ts, tests/sim/boss/warlord-la3.test.ts: Empty-Bank Clapper, the Drowned Bell-Captain (LA3 l.139 to l.145).
- src/sim/boss/runner-la3.ts, tests/sim/boss/runner-la3.test.ts: Committed Landing, the Toadback Smuggler (LA3 l.167 to l.172).

MEASURED on 1122d96 (the code's rev; the report's own commit changes this file only):
- npm test exit 0: 245 files, 244 passed, 1 skipped; 3,442 tests passed, 0 failed, 51 skipped, 14 todo.
- npm run build exit 0; npm run mathcheck exit 0.
- The three LA3 test files alone (npx vitest run tests/sim/boss/*-la3.test.ts): 3 files, 58 passed, 4 todo.
- Mutation check (point 9; python3 /tmp/mut/run.py, each number's name swapped for another, each rule's
  "return null" or "continue" switched off): skylord-la3 12 of 12 caught; runner-la3 8 of 8 caught (a first
  run: 9, 8 caught, 1 lived: a guard in `shies` that the rule after it already covers; removed); warlord-la3
  11 of 11 caught. The script does not switch off a "return false": the three such rules of `rung`
  (warlord-la3.ts) are each held by a named test instead (the window, the range, the second hit). STATED.

The lead's question on LA2 (2:40 AM MT), which guard lived and why none stands: warlord-la2.ts, in `beat`,
`if (!ring) return null` on `fight.ring`. A boss fight always has its ring (the role lays it before any seam
is asked), so no test can reach the line and its mutation lived. The guard was removed before a3854b5 (the
line reads `const ring = fight.ring!`), so the 41st mutation no longer exists: 40 of 40 stand caught. MEASURED
at a3854b5.

What each gives its role, by the seams (STATED from the files' heads; proved by the tests named above):
- Feeding Reach: a beat at the joint after the Whine, before the rest: a Hit sector from her body's edge
  toward the rider (queen.meal.cone_L, cone_deg), a neutral scent circle (scent_L), clearOf the rim and the
  cone; `beatTick` smells the rider at any strike tick and, with nothing smelt, opens her queen.meal.open_s.
- Empty-Bank Clapper: after W2 a toll's beat (neutral line to the chosen stand, neutral approach circle of
  the empty bank's clapper; tell bellcaptain.bank.tell_s, then the window bellcaptain.clapper.window_s as
  the beat's recovery); on expiry the second toll to the other bank; struck in the window from inside
  bellcaptain.clapper.range_L, `beatTick` ends the toll, opens him bellcaptain.clapper.open_s and no second
  toll shows. Through the role: MEASURED, the parts run tell, recovery, tell, recovery with the data's ticks.
- Committed Landing: at R3's lock the end ring (smuggler.hop.radius_L, a Hit for smuggler.hop.impact_s) and
  the neutral inside tick; `tick` watches the catch zone (smuggler.hop.catch_range_L) in the standard
  opening after the ring stops hurting; `shies` then holds him for the rest of smuggler.hop.open_s from the
  impact. Through the role: MEASURED, open ticks(smuggler.hop.open_s) unbroken from the impact.

PICKS (each a PICK comment with the card's line in its file):
- skylord-la3.ts: the joint is the first after the Whine before the rest (l.110); the cone's point is on her
  body's edge toward the rider (l.112); "inside the rim" is the rider's middle, the rim's line inside (l.113).
- warlord-la3.ts: the stands are the two ends of the ring's level line (l.140); every sequence's first toll
  points to the first stand, the second to the other (l.140, l.135); the neutral line is one line of no
  width from the Captain to the stand (l.140); the window is the first toll's recovery and the circle shows
  from the toll's first tick (l.141); the opposite transfer is held bellcaptain.clapper.window_s too (l.141,
  l.145); "cannot be reached" is the straight line at the build's riding speed (l.142); "from inside its
  circle" is the rider's middle (l.142).
- runner-la3.ts: the ring's middle is the lane's end (l.168); the inside tick is on the ring's rim toward
  the arena's middle (l.168, l.170); the catch zone is a circle of catch_range_L about the tick (l.170);
  "arrives" is his middle in the zone on a tick of the standard opening after impact_s (l.170).

NOT DONE (each behind an it.todo, each named under WAITS in its file's head):
- The Smuggler's end ring as a hazard: the Runner's role does not ask at R3's lock; `landing` is asked of J2
  (mail 3:13 AM MT). Until then no ring is marked in the game and, by l.171, no special opening is held.
- The Bell-Captain's guards (walk to the bank, harmless, held) and the clapper as a target with its hit
  brought to `rung`: asked of J2 in the same mail.
- `bellcaptain.bank.inset_L` is not in src/data on this tree (asked of the data agent, 3:13 AM MT; answered
  3:28 AM MT: it is in DV16 d79eb59, not yet on main): the signature takes the distance by hand-in and is off
  in the game until that rev is on main; then the hand-in goes for the named read. The same rev names the
  three LA2 numbers (hart.bramble.reach_L, hart.bramble.clear_L, hart.unreachable_max_s): runner-la2.ts
  reads them when it lands. STATED from the data agent's mail.
- The clapper's size as a target: no card line gives one (LA3 l.139 to l.142; l.122 and l.125 name the
  bells, no width in L): the manager's to name, by the lead's rule of 2:30 AM MT; handed in by the test.
- The Queen's helpers' hold (CONTRACT 3) and her needle's weapon point (data).
- One merge commit of this branch, a3c61b9 (the merge of agent/boss-2 09be63f), was pushed without the
  trailer line: pushed work is not rewritten, so it stands; every other commit of mine ends with it. MEASURED:
  git log --merges --format='%h %(trailers:only)'.

## O55, the loan under the real rules: one new test file. Dec 3, 2026, 2:42 AM MT
Branch agent/cards-chests, on 1b91a26 (holds main d3960359). Row O55 of work/OWED.md rev 1 (the mapper's mail of 2:40 AM MT).

File: tests/sim/cards/loan.real.test.ts (new; no rule changed, src/ untouched).

What it rides (createSim with buildModules(), the real rider, field and weapons; the hand earned by a gem of a
level's need under the rider; every ride checked by checkReplay):
- A3, E1: each of the eight found weapons, lent, is in the run's pool and a legal pick at Ride, takes no slot, and
  adds nothing else to the pool; not lent and not bought it is not in the pool.
- B2, E2, E3: on every seed the first hand holds the loan first, a new weapon at the first rank that meets the
  guarantee, and the handOpened event of that step names it; with no loan no found weapon shows; with the weapon
  row full the loan is not reserved and no weapon is put out.
- J15, C2, E4: Reroll leaves the loan in its place, spends one Reroll, changes an unprotected card.
- E4: Hold reserves it for the next hand (shown held, still new, not owned); Banish (after its confirm) takes it
  out of this run's legal picks and out of the later hand, its place filled; Skip spends no charge, takes no loan,
  and the loan is then an ordinary card (a later hand shows it on some seeds, not on all).
- E2, the pick: one test a found weapon, skipped while the weapon has no file (the registry throws on a pick of
  it); they start by themselves when the files stand.

MEASURED:
- npx vitest run tests/sim/cards/loan.real.test.ts: 24 passed, 8 skipped (the eight picks: no found weapon has a file on this tree).
- Mutation check on src/sim/cards/hand.ts (each run on a changed copy, the file restored after; git status clean of it):
  5 mutations (the loan not admitted to the pool; not reserved on the first hand; reserved without asking legality;
  reserved on every hand; not kept by a Reroll), 5 caught, 0 lived.
- The whole run on this tree (the commit adds the report's own lines after it): npm test exit 0: 193 files passed,
  2,859 tests passed, 0 failed, 83 skipped, 3 todo (before this file: 192 files, 2,835 passed, 75 skipped).
  npm run build exit 0. npm run mathcheck exit 0.

NOT DONE, and whose:
- STATED (rg of src/ for "loan": src/sim/cards/hand.ts, src/sim/contract/types.ts and state.ts only): nothing in
  src/ reads the reveal schedule (E1) to write RunStart.loan at Ride; createState leaves it null. The tests give
  the loan in the start, as the contract gives it. Who writes it at Ride is not the cards' (the run's start).
- E3 (the reveal flag, the Armoury, the Store and Loadout sale, "Weapon revealed" on Results) and E5 (the buy) are
  the save's and the screens': the sim's part is the handOpened event, held above.
- E2 "the loan remains eligible later if space opens": no ride frees a weapon slot here (a fusion would); held on
  the rig only (tests/sim/cards/weights.test.ts).
- The pick of a loan in a real ride: UNKNOWN until a found weapon has a file (8 tests skipped).
After it, on agent/cards-chests: the merges of main d8ad8b5b (824ae5a) and fa0ae7a1 (2eb1655). MEASURED on 2eb1655,
3:16 to 3:23 AM MT: npm test exit 0: 236 files, 235 passed, 1 skipped; 3,371 tests passed, 0 failed, 91 skipped,
3 todo; npm run build exit 0; npm run mathcheck exit 0. (This section is copied here from that branch's report
so that both branches' reports agree.)

## SIGNS A (J3), LA2, the Blackwood Weald: three signatures behind the beat seams. Dec 3, 2026, 2:38 AM MT
Branch agent/signs-a, cut from origin/agent/boss-2 7e69325, merged with it at 8781c30 (holds main d3960359).

Files (mine, and nothing else of src/sim/boss/):
- src/sim/boss/skylord-la2.ts, tests/sim/boss/skylord-la2.test.ts: Bare-Wing Volley, the Hollowmoon Owl (LA2 l.112 to l.117).
- src/sim/boss/warlord-la2.ts, tests/sim/boss/warlord-la2.test.ts: Broken Hunt Count, the Wolfmother Thane (LA2 l.139 to l.144).
- src/sim/boss/runner-la2.ts, tests/sim/boss/runner-la2.test.ts: Bramble Cutoff, the Reliquary Hart (LA2 l.166 to l.171).

MEASURED on this tree (before the commit; the commit adds this report only):
- npm test, exit 0: 198 files passed, 2,864 tests passed, 0 failed, 35 skipped, 12 todo.
- npm run build, exit 0. npm run mathcheck, exit 0 (the same bits in Node and Chromium on 15 lists).
- npx vitest run of the three LA2 test files: 82 passed, 3 todo. npx tsc --noEmit: exit 0.
- Mutation check (point 9), 41 mutations over the three files (each number's name swapped for another, each
  rule's "return null" or "continue" switched off): 40 caught by a test, 1 lived (a guard on a ring that can
  never be missing in a fight, in warlord-la2.ts); the guard is removed, so no live mutation stands.
  The run before the seams: 47 mutations, 44 caught, 3 lived; each of the three then got a test or a rule change.

What plays through the role (role-driven tests on roleFixture, J2's seams of beat.ts):
- The Owl: the volley is one beat in the place of the second Swoop's perch, six Hit lanes, three a wing; a hit on
  the stripped side in the counter window opens it for owl.feather.open_s.
- The Thane: after the whole Rallying Roar a beat for each counted wolf (at most wolfmother.hunt.max_wolves), the
  wolf's Cut-in lane by the enemy card's own numbers; a hit on her in the first wolf's recovery blanks the count
  and opens her for wolfmother.hunt.open_s.
- The Hart: at R1's lock the rings link into the neutral wall for hart.bramble.life_s (spill seam); a hit on the
  hinge from the inside flank within hart.cutoff.range_L, once a link, opens it for hart.cutoff.open_s.

PICKS (each a PICK comment with the card's line):
- skylord-la2.ts: it faces the ring's centre (l.113); the quills leave the body's edge (l.113); the hit's side is
  the rider's side at the hit (l.115, the role tells no place of a blow); no volley unless every quill can fly (l.116).
- warlord-la2.ts: the count starts at the rest's joint after the whole W2 (l.140); the order is the order she
  called them in (l.140); the bearing is wolf to rider, locked when the lane shows (l.141); the lane starts at the
  wolf's middle (l.141); a wolf whose lane would cross the ring wall is not counted (l.134, l.143); a hit in the
  first wolf's recovery opens her with one wolf as with two (l.142); the wolves are her guards of the Pack Flanker.
- runner-la2.ts: the wall is the rings R1 lays, fewer than five where a ring would fall beyond the ring wall (l.168
  against ENEMIES-bosses.md l.154); the Hart's side and the inside of its bend are the ring-middle side of the
  wall's line (l.168); the range is middle to middle (l.169); "from the side" is nearer the line across its body
  than its heading (l.169); the blow comes from where the rider is (the role tells no place of a blow).

FAULTS of the plan, with my pick:
- LA2 l.168 "a wall 6.0 L long" of five rings against ENEMIES-bosses.md l.154 (no ring beyond the ring wall): by
  the role's flight along the ring wall some of the five fall outside. Pick: the wall is the rings laid.
- LA2 l.168 names no place of the gap, and R1's line points from the Hart at the rider who chases it, so a disc
  lies under or beside him and a link is rarely legal. Pick: a link only for a rider already on the Hart's side.

NOT DONE (3 todo tests in tests/sim/boss/runner-la2.test.ts):
- The reach to the gap, 2.4 L (l.168): no name in src/data; its line is with the data agent.
- "within 0.58 L of his body's edge" (l.168, l.170): no name in src/data; its line is with the data agent.
- The gap's own check (EscapeGap, l.168): waits for the gap's place.
- The Hart is proven on the land-1 fixture with the signature's land swapped: the Runner's kit throws for land 2
  ("names no setting that ends in .unreachable_max_s", LA2 l.172 writes zero with no name). Told to J2 and to the data agent.

WAITS (named in each file's header): the place of a hit (the role's hit tells the damage only); a ring as a real
solid, the wolf's body down its lane and the other guards' hold, the Owl's log as a solid (all CONTRACT 3).


## CARDS P2 (E1), wave 0: new test files only. Dec 3, 2026, 12:59 AM MT

Branch `agent/cards-chests`. Four new test files; no file of `src/` and no older test file is touched
(wave rule 2: new files only until T21 LANDED). `src/data/MANIFEST.json` is not moved.

### What each file holds

**1. `tests/sim/cards/relics.test.ts`: a test a relic (12), its effect whole against the plan's row.**
105 tests: 102 passed, 3 todo (MEASURED: `npx vitest run tests/sim/cards/relics.test.ts`).
Each relic is given through `cards.grant`, rank by rank (the row's columns "Rank 1" to "Rank 5" of the data,
BALANCE-build.md l.9 to l.22); the effect is then measured where it lands, with the real module that owns it
(the weapons' Longbow and Greatsword against a recording enemies module; the real rider; the real field; the
real chests), and the expected number is computed from the row and the stat order (BALANCE-build.md l.28 to l.43).

| Relic | Proved by (test names, a rank each) |
|---|---|
| `relic_whetstone` | "rank N: the Longbow's arrow lands the row's hit times one and the relic's share" |
| `relic_hourglass` | "rank N: the Longbow looses once every row period over the rate, to the tick" (rank 0 to 5); "each rank looses sooner than the rank before it" |
| `relic_grimoire` | "rank N: the Greatsword's cut reaches the radius times one and the relic's share" |
| `relic_fletching` | "rank N: the arrow is there sooner by the row's speed times one and the relic's share, and flies no farther"; "rank by rank the arrow is there no later, and sooner at the cap than at the first rank"; "rank N: one arrow hits one foe, the row's pierce more, and the relic's pierce more again" |
| `relic_quiver` | "rank N: a shot looses the row's arrows and the relic's more, each bonus arrow at its rank's share of the hit"; "rank N: on a lone foe one bonus arrow of a shot hits and the others do not" |
| `relic_reliquary` | "rank N: the stat order holds the duration: one and the relic's share"; "the plan gives a duration to weapons of the armoury alone; each is owed its proof below"; 3 `it.todo`, one a weapon the table marks (see NOT WHOLE) |
| `relic_barding` | "rank N: a Hit, a Heavy hit and a Graze each take so much less of the rider, never under the floor's share"; "rank N: a hit no greater than the armour still takes the floor's share of itself" |
| `relic_gilded_spurs` | "rank N: the knight rides the ride speed times one and the relic's share, under the cap" |
| `relic_trolls_heart` | "rank N: a wounded knight's maximum rises to the row's share and his health by the same"; "rank N: the wound mends by the row's health a second, and no further than the maximum" |
| `relic_lodestone` | "rank N: the real field pulls in every gem and every coin inside the reach times one and the relic's share, and none outside" (rank 0 to 5) |
| `relic_scholars_crown` | "rank N: a gem the real field collects and the fight's payout are credited at one and the relic's share; Skip's credit is not" |
| `relic_gamblers_bones` | "the table's crit column is the row of the data on the base chance, under the cap"; "rank N: each arrow that lands crits exactly when its own roll of the crit stream falls under the table's chance" (rank 0 to 5); "more arrows crit at the cap than with no relic, on the same rolls"; "rank N: the real chests drop a chest from an elite on the table's odds, roll for roll, and keep its gold"; the same "from a later middle boss"; "Bones taken after the drop do not move a chest already on the ground" |
| all | "every relic of the plan's table has its test above" |

**2. `tests/sim/cards/tools.real.test.ts`: the tools, used, under the real loop.** 8 tests, 8 passed (MEASURED).
Rides of `createSim` on the registry of the game; every press is an input of the loop and is in the replay.
- "a Ride is given starting_rerolls, starting_banishes, starting_holds, and extra_reroll_charges and chest_redraw_charges when owned" (C1, D6)
- Reroll (C2): "each Reroll spends one charge on the redraw, gives a different legal set with no item twice, keeps the guarantee, and starts the guard anew; at zero it does nothing"
- Hold and Skip (C3, C5): "Hold spends one charge, badges the card and keeps the hand open; a Reroll leaves it in its place; Skip pays its share of the hand's cost, unmultiplied; the item lands held in the next hand and is not held on"; "picking, in the same hand, the very item just reserved releases the reserve and refunds the charge"
- Banish (C4, C6, A5): "asks first, Cancel does nothing; Confirm spends one charge, flags the item for the run, refills its place once with a fresh item of the old guarantee, keeps the other cards and the hand; no later hand shows it"; "a carried item banished keeps its slot and its rank, and nothing gives it a rank more: no hand, and no place of the chest that follows"
- The whole ride: "Reroll, Hold, Banish and Skip are used in the hands and Redraw in the chest: each event is counted, each charge is spent once, and Collect gives the redrawn places" (toolUsed reroll 1, hold 1, banish 1; handSkipped 1; chestRedrawn 1; the inputs of the replay file in the order pressed; equal on replay); "the same seed gives the same ride with its tools; another seed another"
The chest's Redraw has its own older tests under the real loop in `tests/sim/chests/five.test.ts` (E FIVE).

**3. `tests/sim/chests/fusions.real.test.ts`: a chest fuses each of the six.** 13 tests: 5 passed, 8 skipped (MEASURED).
Two tests a fusion, in the catalogue's order, each `it.skipIf` the fusion or a parent has no file in
`src/sim/weapons/registry.ts`. Today Unbroken Charge and Comet Flail run; Stormward Snares, Frostfire Maelstrom,
The Wild Hunt and Cathedral of Dawn are skipped and go live when their weapons stand.
- "<Fusion>: with <parents> at rank_cap the chest offers it beside Not now; chosen, it takes the first place; Collect fuses, into the earlier parent slot, and both parents close" (D3, D4, D5, D6: the Redraw keeps the fusion; nothing before Collect; both elements at the final stage; the fused weapon fires a second of ticks; equal on replay)
- "<Fusion>: Not now keeps every place for ranks and the recipe for a later chest; an evolved parent still counts; the choices stand in the weapons' list order" (three chests in one ride)
- "the plan names six fusions, each with two parents of the armoury; the two of Phase 1 stand, and each one that stands is fused above"

**4. `tests/sim/cards/armoury.real.test.ts`: every weapon (18) and relic (12) through the hand and the chest.**
141 tests: 109 passed, 32 skipped (MEASURED). The 32 skipped are the eight weapons of Phase 2 (cinder_hatchets,
pyre_nova, rime_glaive, iron_snares, rune_stones, storm_falcons, saints_ray, plague_mire), four tests each;
their fifth, the deal, runs today.
- the pool (A1, A3): "with every unlock bought the pool is the 18 weapons and the 12 relics, in the stable order, and no fusion or evolved form is a card"; "with none bought the pool holds the starter, the weapons open from run 1 and the relics, and no found weapon"
- the hand, an item: "<Item>: in the pool from run 1 | only with its unlock bought; a hand deals its card with the exact rank the pick gives" (all 30 run); "<Item>: picked, it takes a <kind> slot at the card's rank and the world rides on with it"; "<Item>: the one legal pick of a full build, each hand shows it one rank higher; at rank_cap it is dealt no more and the hand is the fallbacks"
- the chest, an item: "<Item>: a chest gives it one rank a place, up to rank_cap, and gold for a place past it"
- the chest, a weapon: "<Weapon>: at rank_cap with <relic> carried the next chest offers <evolved id>; Collect evolves it in its own slot, and it is no card and no rank target after"
- "the catalogue names 18 weapons, each with a relic of the 12 and an evolved form; the ten of Phase 1 stand"

### NOT WHOLE, and what I found

1. **Reliquary has no effect in play today.** MEASURED: `rg durationMult src/sim/weapons` names `stats.ts` alone
   (the writer); no weapon file reads `build.derived.durationMult`. STATED: the plan gives a duration to three
   weapons only (BALANCE-weapons.md l.1218, column "Duration (Reliquary)": Iron Snares' armed life, Rune Stones'
   stone life, Plague Mire's pool life), and none of the three has a weapon file. So the test proves the stat
   order's value a rank and holds three `it.todo`, one a weapon. The proof in play is owed with those three
   weapons (the weapons agent's files; my test file takes the three tests when they stand).
2. **A found weapon without a file cannot be picked.** STATED (src/sim/weapons/registry.ts: `weaponOf` throws on
   an item no file is written for): a run whose `poolUnlocks` names one of the eight is dealt its card (MEASURED:
   the deal tests of all 18 pass) and would throw at the pick. Not reachable from a screen today (UNKNOWN whether
   any screen can buy an unlock yet); closed when the eight stand.
3. The skipped tests (8 of the fusions, 32 of the armoury) were never run: whether they pass with the new
   weapons is UNKNOWN until those stand. They read the registry, so they start by themselves.
4. The Longbow and the Greatsword stand for "a weapon" in the relic tests (one opted-in weapon a stat). That
   every weapon opts in as its own row says is the weapons' own tests, not these.
5. The loan (exact-rules, section E) has no ride of the real rules here; its rules are held on the rig in
   `tests/sim/cards/hand.test.ts`.

### PICKs of this rev

None new: the four files are tests and settle no rule. The standing PICKs of the rules are unchanged (list in
the E REV section of my earlier mails; `work/PICKS.md` is the lead's).

### CONTRACT 3, item 8 (the call of the cards at a Clear)

Mailed to /root/phase1_mapper, Dec 3, 12:40 AM MT: CHANGE. `CardsModule.atClear?(state, ctx): void`, optional;
the field calls it in beginClear after it sets the phase 'settling' (exact-rules l.85, F4). Striking the ask
loses no behaviour: the stand-in (`cards.gainXp(state, ctx, 0, 'clear')` from the chests' payUnopened) is held
by `tests/sim/cards/real.test.ts`, "a hand pending at a Clear that settles no gem is dropped too...".

### Whole run

MEASURED on 96d0e77 (the head under this report's own commit; main 89d4251 merged in), Dec 3, 12:55 to 12:58 AM MT:
- `npm test`: exit 1. The plan-values check passed; `tsc --noEmit` clean; vitest: 168 files, 167 passed, 1 failed;
  2558 tests: 2482 passed, 1 failed, 72 skipped, 3 todo.
- The one red is `tests/sim/boss/ring.test.ts`, "he slides along it: what he rides along the wall stays, what he
  rides into it is lost". It is not of this package: it came into this branch with the rider's solids (ba5868b,
  merged for E SOLIDS) and was red on 580a43f before any file of this wave (164 files, 1 failed, MEASURED then).
  STATED: its cure is on origin/agent/boss (4cd96e2); it goes with T21.
- The 72 skipped: 32 that stood before this wave, 8 of the fusions, 32 of the armoury. The 3 todo: Reliquary.
- `npm run build`: exit 0 (dist/ 698 files, 13.04 MiB; 0 outside addresses).
- The commit of this report adds this file alone; nothing run changed after the measure.
