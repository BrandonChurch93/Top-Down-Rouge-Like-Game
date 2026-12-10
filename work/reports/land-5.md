# Land 5, Frostpeak Pass: the land team's report (agent lords_builder, branch agent/land-5)

Newest on top. Times in Mountain Time, each read from the clock (TZ=America/Boise date) before it was
written. MEASURED means I ran it and read the output; STATED means a line of the plan, of a mail, or a figure
of my own probe that no test holds; UNKNOWN means neither. No look is judged here: no painted look of Land 5
is called finished (the lead's guard of Dec 9).

## The two elites' four cards, clause by clause on rides (written 7:47 PM MT, Dec 9, 2026)

- THE TEST: tests/lands/la5/elite-cards.test.ts, 48 tests over two rides of the real loop, each ridden once and whole (the land's second level for the plain trim, the level of `elite_veteran_from_level` for the veteran), every number read from the data by name. MEASURED on the head under this line, 7:43:52 to 7:46:47 PM MT: tests/lands/la5 and tests/tools/skips.test.ts, 8 files passed, 76 passed, 2 expected fail (D5, twice); node tools/skips.mjs --check exit 0.
- NO DIFFERENCE FOUND in the four cards, the two bodies (l.19, l.20: Elite health, Hit contact, the arrival's grace), the Jarl's Slow stride, the Caller's band (l.331, by the lead's ruled reading of Dec 3), the kill's reward (l.21), the boss withdrawal and the return (l.19).
- THREE FAULTS OF MY OWN TEST, set right before its first green: a step of the loop under a chest or a hand is no tick of the world (it read as a stand beyond the band); a minus zero of a rounded bearing; and a child that falls within the step of its birth.
- FOUND, no difference: on the veteran ride a Drift Summon of three circles left one Draugr standing at the step's end. Three were born (three enemySpawned in the three circles); two fell on that step under the Dead Fuse of a Shatter Wisp the rider killed beside them, and a fall under another body's blast is told by no enemyKilled (src/sim/enemies/index.ts, Host.hurt: "no kill is told"). MEASURED by a probe of the step's events (STATED: no test holds the two falls; the test counts the births by the events).
- NOT HELD, said in the file's head: a hit of any of the four cards on the rider (the kept-alive rider took none), the push and root shares of l.20, the WarningBudget place, the cooldown's remainder over a withdrawal, and every look. Two returns from one withdrawal (their order, `elite_return_gap_s` apart) are held only where a ride shows them: the veteran ride of this head withdrew one at each of its two warnings, so that clause is held by nothing here (on 9ff8423d the ride showed a pair and it passed: STATED, the ride moved with the head).
- THREE NOTES OF THE LOOK for the keeper, not differences now (STATED: read in my probe of the two rides before 9ff8423d, held by no test): the Jarl's splinters print the mark `boltLine` where the card asks double-notched lanes; the Drag's and the Cleave's hazards carry `mark: null`; the hazards carry the kit's attack names.

## What each part of unit land-5 needs to be built (written 3:36 PM MT, Dec 9, 2026)

The parts are the 36 lines of unit `land-5` in parts/PARTS.json on main 988badfc (22 bodies, 11 attacks, the
land's ground, the scene's stand-in, the music line). The state in brackets is that file's word. "Rode" means
my probe of one kept-alive ride a level on the real loop saw the body born and its attacks told and struck
(STATED: no test holds a probe's figure). "Picture later" is the lead's word for every look.

### The ten regular bodies (behaviour: src/sim/enemies, the enemies builder's; data: src/data/rosters.json, enemy-cards.json, catalogue.json)

1. `enemy_la5_frost_draugr` [stand-in]: Swarmer, Hook; rode from LA5.1. Behaviour and data stand. Needs: its picture later (EN18-1 is the plan's source), the tougher tier's picture from level 6.
2. `enemy_la5_snow_stalker` [stand-in]: Pack Flanker, Cut-in; carries Shatter Shards from LA5.1; rode. Behaviour and data stand. Needs: picture later; the shard lanes' paint later.
3. `enemy_la5_icebound_huskarl` [stand-in]: Heavy Shieldbearer, Shield Shove; rode from LA5.2. Stands. Needs: picture later.
4. `enemy_la5_rime_javelineer` [stand-in]: Skirmisher, Single Bolt; carries Shatter Shards from LA5.2; rode. Stands. Needs: picture later.
5. `enemy_la5_shatter_wisp` [stand-in]: Sapper, Lit Fuse and Dead Fuse; carries Shatter Shards from LA5.3 at the Lit Fuse centre; rode from LA5.3. Stands. My probe could not name the caster of a wisp's shards (the wisp is gone when the cast is read): UNKNOWN by the probe, held by tests/sim/enemies/shards tests. Needs: picture later.
6. `enemy_la5_glacial_ram` [stand-in]: Telegraphed Charger, Ram; rode from LA5.3. Stands. Needs: picture later.
7. `enemy_la5_frost_revenant` [stand-in]: Splitter, Shell Snap and its brood; rode from LA5.5. Stands. Needs: picture later.
8. `enemy_la5_runecarver` [stand-in]: War Banner, Rally; rode on LA5.4 and LA5.10 only (plan question Q1 below). Stands. Needs: picture later; the lead's ruling on Q1.
9. `enemy_la5_crag_wyvern` [stand-in]: Flier, Dive; rode on LA5.4 and LA5.10 only (Q1). Stands. Needs: picture later; Q1.
10. `enemy_la5_ice_burrower` [stand-in]: Burrower, Erupt; rode on LA5.6 only, one minute of the land (Q1). Stands. Needs: picture later; Q1, or the land's own ask (ENEMIES-rosters.md l.484, "crossing Ice Burrower fissures") is met on one level alone.

### The two named elites (behaviour: src/sim/enemies/elites, the elites builder's; data: catalogue.json, attack-cards.json)

11. `enemy_la5_frost_giant_jarl` [stand-in]: rode from LA5.1 (first met as the roster says). Stands. Needs: picture later (EN25-1), the veteran trim's added part from level 6 (ENEMIES-elites.md, PROPOSAL).
12. `enemy_la5_blizzard_caller` [stand-in]: rode from LA5.2. Stands. Needs: picture later (EN25-2), the veteran's staff head.
13. `attack_la5_frost_giant_jarl_glacial_cleave` [stand-in]: READ CLAUSE BY CLAUSE on two rides, no difference (MEASURED green, tests/lands/la5/elite-cards.test.ts, see the section below): When, the core and the ring as one Heavy group, the lengths, the Jarl Frost-Splinters after the ring as a Graze group of their own (three plain, five veteran, or none where the elites' route check fails), Recovery and Cooldown. Needs: the ring band and the double-notched splinter keys, later.
14. `attack_la5_frost_giant_jarl_frost_wake_drag` [stand-in]: READ CLAUSE BY CLAUSE, no difference (MEASURED green, same file): When (in range in front, the Cleave on its cooldown), one Heavy cone of the card's reach and angle, the lengths, Recovery and Cooldown. Needs: the frost fan overlay, later.
15. `attack_la5_blizzard_caller_crystal_hail_fan` [stand-in]: READ CLAUSE BY CLAUSE, no difference (MEASURED green, same file): When, five lines at once at equal steps, Hit, one group, flight and Cooldown; the veteran's Staggered Twin-Wave (Wave 1's three rays, Wave 2's two gap rays on a fresh tell, a group of their own, the trim's times). Needs: the shard sprite, later.
16. `attack_la5_blizzard_caller_drift_summon` [stand-in]: READ CLAUSE BY CLAUSE, no difference (MEASURED green, same file): When, one to batch neutral circles never live, the lengths, a Frost Draugr of Fodder born for each circle on the Strike's first step, the child's grace, LiveAdds. Needs: the neutral snow-swirl circle, later.

### The three giants (behaviour: src/sim/boss/index.ts, the boss builder's; cards: boss-cards/LA5-frostpeak-pass.md l.170 to l.211)

17. `enemy_la5_giant_frost_draugr` [built]: LA5.1 at 5:00; rode: Giant Hook, G1 Warcry Rally, up to 6 Frost Draugr helpers, no shards (MEASURED green: tests/lands/la5/giant-shards.test.ts). Needs: nothing of behaviour I found.
18. `enemy_la5_giant_snow_stalker` [built]: LA5.2 at 5:00; rode: Giant Cut-in. DIFFERENCE D1, CURED: it cast no Shatter Shards (MEASURED red at b9dffb18); the rule's file now names the giant that carries it (`SHARD_GIANTS`) and casts at the end the boss says for its inherited Giant Cut-in (MEASURED green: tests/lands/la5/giant-shards.test.ts, a plain test again; tests/sim/enemies/shards.giant.test.ts). Needs: a picture later. CORRECTED (my probe of 3:56 to 3:59 PM MT, one ride a giant, STATED): my earlier line that the events name every lunge Giant Cut-in was wrong; a hazard of a giant carries its card's own name, and in that ride the Giant Snow Stalker told five Giant Cut-ins and no Pounce Chain (G2), the Giant Glacial Ram nine Giant Rams and no Wall Breaker (G3), the Giant Frost Draugr seven Giant Hooks and three Warcry Rallies (G1). Why the two added attacks never came to their When against the rider all is UNKNOWN to me: said to the boss builder, whose the giants are.
19. `enemy_la5_giant_glacial_ram` [built]: LA5.4 at 3:30; rode: Giant Ram, no shards (MEASURED green). Whether G3 Wall Breaker played is UNKNOWN by the events' names.

### The six bosses (behaviour: src/sim/boss/<role>-la5.ts, the land team's, on the roles of the boss roles builder; data: boss-cards.json, kit-cards.json, BALANCE.md l.1206 to l.1224)

20. `enemy_la5_avalanche_ettin` [stand-in]: Breaker, Two-Head Quarrel (breaker-la5.ts); rode on LA5.3, 5, 6, 8, 10; Dread form's Twin Charge seen. Needs: picture (to be drawn) and the Dread add-ons, later.
21. `enemy_la5_frostbow_draugr` [stand-in]: Marksman, Wall-Shatter Ricochet (marksman-la5.ts); rode on LA5.1, 4, 7, 9; Dread form's Bolt Wall seen. WAITS in the file (l.37): the role asks `staggers` on no tick of an opening, a beat or a Fall Back leap. Needs: that asking from the role's owner; picture later.
22. `enemy_la5_icebound_mortarman` [stand-in]: Bombardier, Ice-Spike Box-In (bombardier-la5.ts); rode on LA5.3, 6, 8, 9; Dread form's Great Barrel seen. Needs: picture later.
23. `enemy_la5_crag_wyvern_matriarch` [stand-in]: Skylord, Interruptible Frost Breath (skylord-la5.ts); rode on LA5.4, 6, 8, 10; Dread form's Cross Swoop seen. WAITS (l.29, l.138): the role's `hit` tells no place of the blow: DIFFERENCE D5, an expected fail (below). Needs: that word from the role's owner, then my read of it; picture later.
24. `enemy_la5_mammoth_bull` [stand-in]: Warlord, Platform Crew (warlord-la5.ts); rode on LA5.2, 5, 7, 9; Dread form's Muster Line seen. WAITS (l.43, l.217): the two platform Javelineers are no bodies; `hit` tells no place of the blow (D5, below). Needs: those two; picture later (EN25-3 is drawn).
25. `enemy_la5_draugr_sled_robber` [stand-in]: Runner, Cut Loose (runner-la5.ts); rode on LA5.3, 5, 7; it rode out on LA5.7 (`bossEscaped`), fell on LA5.3 and LA5.5; Dread form's Cart Fishtail seen. WAITS (l.28). Needs: picture later.

### The lord and his seven attacks (behaviour: src/sim/boss/lords/sovereign.ts on the lords' frame, mine; data: ENEMIES-lords.md cards by name, views.lordNumbers when the pipeline's a1cc1611 is on main)

26. `enemy_la5_the_winter_sovereign` [stand-in]: rode on LA5.10; ring locks after the two middle bosses; `lordPhase`, `ringChanged`, `lordKilled` with `mount_war_bear` seen; the rider all clears the level in 5 of 5 seeds (MEASURED, tests/lands/la5/rides/LA5.10-all.md). Needs: picture later; the calls of sovereign.ts moved to the data's names when they land.
27. `attack_la5_the_winter_sovereign_boreal_sweep` (F1) [stand-in]: rode, Heavy. Needs: the beam's paint, later.
28. `attack_la5_the_winter_sovereign_needles_in_the_snow` (F2) [stand-in]: rode, Hit. Needs: paint later.
29. `attack_la5_the_winter_sovereign_glacier_draws_in` (F3) [stand-in]: rode once, no harm, the ring changes. Needs: paint later.
30. `attack_la5_the_winter_sovereign_low_diamonds` (F4) [stand-in]: rode, Hit. DIFFERENCE D3: its two lanes print `lane`, not `chevrons` (MEASURED red: tests/lands/la5/low-diamonds-chevrons.test.ts). Needs: the cure in sovereign.ts (mine, after round B is merged under my line) and the contract's list of the word's writers.
31. `attack_la5_the_winter_sovereign_glass_faults` (F5) [stand-in]: rode, Crushing. Needs: paint later.
32. `attack_la5_the_winter_sovereign_avalanche_gate` (F6) [stand-in]: rode, Heavy. Needs: paint later.
33. `attack_la5_the_winter_sovereign_crown_of_rime` (F7) [stand-in]: rode, Crushing. Needs: paint later.

### The ground, the scene, the music

34. `LA5` (land_ground) [stand-in]: the floor and props of the Glacial ridge (SPINE.md l.67). The ten levels load and ride to their ends on the stand-in (MEASURED, levels-la5.md). Needs: the floor and props, later; the ring's wall of the land's own material, later.
35. `level.ground.LA5` (scene_stand_in) [stand-in]: the scene's stand-in ground. Not looked at by me (UNKNOWN beyond the rides above ending with no throw). Needs: the floor's picture, later.
36. `S005` (music_line) [stand-in, and PARTS.json says `gone: true`]: the land track (SOUND.md l.1685). The levels ride fired no sound cue the list does not name (MEASURED). Why the parts list calls it gone is UNKNOWN to me. Needs: the track, later; a word of the parts' owner on `gone`.

## The rule of the land and its finds

- Shatter Shards (src/sim/enemies/shards.ts, mine). STATED by the probe: one cast live at most on LA5.1 to LA5.3, two from LA5.4; three rays a cast; none from a helper, none in a boss's ring; `landRuleMet` fires once a level. D1 above was its one difference and is cured: the Giant Snow Stalker casts the regular's own cast (the same three rays, cap, site, place and way out) at the stop of a Giant Cut-in; the Giant Frost Draugr and the Giant Glacial Ram cast none (MEASURED).
- The find: Rime Glaive on LA5.3 (GAME-PLAN-systems.md l.152, l.188). The reveal schedule lends it there (MEASURED green: tests/lands/la5/find.test.ts). DIFFERENCE D2, CURED by the riders' builder (his 6b83ebfc, merged under this line): the riders of the tables started with no loan (MEASURED red at b9dffb18, three riders); they start with it now (MEASURED green, a plain test again), and the two tables of LA5.3 are ridden anew over his sha (4:01 to 4:08 PM MT, both EXIT 0: rider all 5 clears of 5, rider none 0 of 5).
- The mount: the War Bear on the lord's fall (GAME-PLAN-systems.md l.387): `lordKilled` named `mount_war_bear` in my ride (STATED).

## Questions of the plan, each with my pick (rows R4 and R5 to the keeper of the list, 3:35 PM MT)

- Q1. By the slot rule (ENEMIES-behaviours.md l.645) and the rows of l.653 to l.668, the waves of LA5.7 to LA5.10 send no Ice Burrower, and those of LA5.5 to LA5.9 no Runecarver and no Crag Wyvern (STATED: my probe of the director's resolved rows and one ride a level). The build does what the rule says. PICK: no failing test until the lead rules.
- Q2. Field casts of Shatter Shards run to 22 in a minute on LA5.1 and 50 on LA5.10 (STATED, one ride a level) against the land rule table's "3 to 5 starts a minute"; l.535 calls the row a play-review target. PICK: this line for the play review, no test. THE PLAN NUMBERS THAT GIVE THE RATE (the lead's ld5a, 3:42 PM MT; read from game-plan/ENEMIES-behaviours.md on main 988badfc): l.530, the row itself, "`LandRule.ShatterShardsCap` = 2 | 40 to 60% of completed carrier attack sequences | 3 to 5"; l.523, "Levels 1 to 3 use a cap of one across the land" and "`LandRule.SiteRest` 1.50 s from the end of the live phase before the same footprint may host another instance"; l.573, the tell "0.75 s"; l.575, the flight "over 0.50 s"; l.572, "Parent range/cooldown unchanged" and the three parents (a Cut-in's stop, a javelin's terminal point, a Lit Fuse's centre); l.535, "not measured frequencies or per-source RNG". How they give it: the build rolls nothing, so every completed attack of a carrier casts unless the cap, the site's rest, the land's place or the way out refuses it; a cast holds its place of the cap for its tell and flight, so the cap alone lets through sixty seconds over that length for each place of the cap, far above the row's figure; the rate a ride shows is then the carriers' completed attacks a minute (their own cooldowns and how many the waves send), which the row's two figures (a share of 40 to 60% and 3 to 5 starts) do not bound by any number the build can read. The arithmetic of this line is mine and STATED.

## The differences as they are carried (the lead's rule R47, ld5a)

- D1: cured in this piece; its mark and its row of tests/tools/skips.list.ts are out.
- D2 (the riders' loan of the find): cured by the riders' builder in bots/ (6b83ebfc on agent/riders-t62, merged under this line); its mark in tests/lands/la5/find.test.ts and its row of the kept list are out, lifted here because the mark stands in this team's folder, which his line does not hold.
- D3 (the chevrons of F4 Low Diamonds, the keeper's row O2260): an expected fail, tests/lands/la5/low-diamonds-chevrons.test.ts, held red at b9dffb18; CURED over the merge of round B (the boss builder's fac5da5b under this line): the two cuts of F4 are laid with the word 'chevrons'; its mark and its row are out. Such a piece lands after round B. The contract's line of the word's writers (src/sim/contract/types.ts) does not yet name sovereign.ts: asked of the contract's builder; no test reds for it (tests/sim/contract/writers-named.test.ts MEASURED green). My own test of the lanes of the lords of lands 5 to 8 (tests/sim/boss/lords/lane-marks-late.test.ts) asked the word 'lane' of every Charge lane and went red on the cure (MEASURED, 4:24 to 4:28 PM MT: 1 failed of 2,312, this one); it now asks 'chevrons' of a Charge lane in whose Tell the plan names chevrons, and one clause more holds that of its eleven lanes the plan does so in the Low Diamonds' alone; with the cure taken out both it and the Land 5 test are red (MEASURED).
- D4 (the spike cluster of Ice-Spike Box-In says no `what`; the contract's T49 names 'cluster' for bombardier-la5; found by the elites' builder's line of 4:00 PM MT, READ by him, MEASURED red by me on a ride of the Mortarman's first level: 11 solids raised in his ring, none with the word): an expected fail, tests/lands/la5/spike-cluster-what.test.ts, held red at 09fcddef; CURED over the merge of round B (the boss builder's fac5da5b under this line, by the lead's ld5b): the raise says `what: 'cluster'`; its mark and its row are out. Such a piece lands after round B.
- D5 (the keeper's row O2432; a signature is not told where a blow came from; LA5-frostpeak-pass.md l.107 "strikes her exposed flanks or back", l.133 "lands a hit on the Mammoth's flank or rump"; the contract's EnemyHit.from): an EXPECTED FAIL, tests/lands/la5/sign-hit-place.test.ts, one place of two roles, with its row (owner boss_roles_builder). MEASURED red for its own reason (run as a plain test: the seam `hit` of the Matriarch's and of the Mammoth's signature is told no hit with a place). The cure of the seam is the boss roles' builder's (his yes of 4:25 PM MT: he hands the EnemyHit on as one more word of the seam in src/sim/boss/beat.ts); the read of it in skylord-la5.ts and warlord-la5.ts is mine, in a sha after his. Until then the two signatures' PICK stands: the blow comes from where the rider is.
- The other WAITS, by the boss roles' builder's answer of 4:25 PM MT (READ by him on main 988badfc, nothing run): the Javelineers as bodies are "not a seam of the role; the frame's and the enemies'": no test sent, the file's PICK stands (they are no bodies; their places are kept out of the cap). The Sled Robber's helpers (runner-la5.ts l.28) are the enemies' module's, as the file says. The Frostbow's `staggers`: he cuts nothing without a line of the plan; see the pick below.

## Picks that stand by rule 24 (the keeper's rev 219, rows O126, O1773, O2260: "build on it and write it with its reason in your record")

- O126, a lord's call is said once off the body though its marks are hazards now. PICK: left so. Reason, as I gave it with the pick (the keeper's row quotes it: "leave it so in this rev, a small rev on the lead's word with a note to scene and sound first"): where a call is said is heard by the scene and the sound, so it moves only with a word to both first; no line of the plan I hold asks the move. Whether the scene or the sound would break is not tried by me: UNKNOWN.
- O1773, the word `sweep.against.head` has no writer. PICK: the row is closed for `sweep.head` by what stands on main (src/sim/boss/lords/monarch.ts writes it on A6 Hung Chain); `sweep.against.head` stays a word of the contract with no writer owed. Reason: the card (ENEMIES-lords.md l.533) words one way of the swing, "he swings the lance from the hip ... the opposite elbow catches the shaft at the far edge", and names no side by the rider's place, so no rule of the card turns the head the other way.
- O2260, the lanes that carry the word chevrons. PICK: F4 Low Diamonds (l.420) is built in Land 5's turn, this piece, as D3 (cured, above); W1 Antler Rush (l.142) is of another land and waits on that land's team (the lead's ld5b: a land's team writes its own lord's file). Reason: the lead's ruling on the row, "each waits on its lands turn".
- The Frostbow Draugr's own shard in an opening, a beat or a Fall Back's leap (marksman-la5.ts l.37). The card (LA5-frostpeak-pass.md l.55) says "If either reflected shard hits the Frostbow Draugr itself ..., the shard snaps its frozen bowstring and forces a 1.6 s open string-mend stagger" and names no state of his; the role asks the signature on no tick of those three (src/sim/boss/marksman.ts: "the leap of a Fall Back is never broken"; an opening is open already). PICK: left as built, no test sent: a shard that reaches him then staggers him only if it still flies when he is next asked. Reason: l.55 names no state, the role's own rule names the leap as never broken, and in an opening he already stands open; which of the two lines wins in a leap is a question of the plan, a row to the keeper, not a cut of mine in another's file.

## The giants' added moves (the lead's ld5c of 4:26 PM MT; Land 8's mail of 4:39 PM MT)

- FOUND: in the kept-alive rides the Giant Snow Stalker told no Pounce Chain (card G2, ENEMIES-bosses.md l.637 "the rider is 2 to 6 L away") and the Giant Glacial Ram no Wall Breaker (card G3, l.648 "the rider is 3 L or more away"). Land 8's cause to try: the kept-alive rider stands nearer than the move's range at the slot (its figures, not mine).
- TRIED, MEASURED 4:56:17 to 4:57:56 PM MT, tests/lands/la5/giants-added-move.test.ts, 5 passed: LA5.2 and LA5.4 ridden from their first step on every real module by the bed's every-tick rider (a kiter), two seeds each, to the first mark of the added move. Each ride came to the fight, the giant told its added move, and on that step the rider stood in the range of the card's When, middle to middle. The distances and ticks are printed by the test, not typed here.
- SO: the two moves are built and are told at a rider who stands in range; the kept-alive rides show them never asked in range. By the manager's addendum 010, rule 4, as src/sim/boss/index.ts quotes it, a giant too near for its added move tells its inherited move in that place: the kept-alive rides agree with that (READ, not held by a test of mine). No cure is owed. Lines 18 and 19 above are answered by this: G2 and G3 play.
- NOT MEASURED: the rider's distance at the slot in my own kept-alive rides (I did not read it); a ride of the kept-alive rider that stands in range.

## Rides (MEASURED; the tables are in tests/lands/la5/rides/)

- node bots/levels.mjs --land 5, main 988badfc, 1:53:55 to 2:23:20 PM MT, EXIT 0: 40 rides, 10 of 10 levels to their own end, 0 threw.
- node bots/run.mjs --level LA5.<n> --seeds 5 --rider none|all, 20 runs, 20 EXIT 0, 2:24:40 to 3:30:32 PM MT: rider all clears 100% on nine levels and 80% on LA5.8; rider none 20% on LA5.1 and 0% after.
- My faults: a second copy of the levels ride ran beside the first until about 2:12 PM, and my probes ran beside the 20 runs; no wall time is clean.

## Not done

- The six boss cards are read by their signatures and attack tables, not clause by clause against the rides (the two elites' four cards are: see the section on top).
- The rider expected is not ridden (the riders' word: past a land's first level he and none are the same runs).
- kit/shared/HOUSE-RULES.md and quality-bar.md are not read through.
- NOT RUN: the whole npm test, the build, tests/capture/players-ride.test.ts (NOT PLAYED).
- The cure of D1 moves what a ride of LA5.2 lays in the giant's ring: the twenty tables of tests/lands/la5/rides/ were ridden before it and are not ridden anew. No stored ride starts in Land 5 (the six files of replays/ start on LA1.1, LA1.5 and LA7.5, read by me).
