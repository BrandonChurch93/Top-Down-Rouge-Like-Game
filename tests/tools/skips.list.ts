// THE KEPT LIST of every place under tests/ where a test is not ridden or is expected to fail (the lead's order
// by mail, Dec 6, 2026, 5:12 PM MT). tools/skips.mjs finds the places; tests/tools/skips.test.ts and
// `node tools/skips.mjs --check` are red where a place has no row here, and where a row here has no place.
//
// A ROW: `file`, `how` and `name` are the place as the tool says it (`node tools/skips.mjs --rows` prints each
// ready to paste; the name is the test's or group's title, or the line of code where the call has none);
// `owner` is the builder who answers for it; `lifts` is the row (of kit/REQUESTS.md, of the mappers' list, of a
// plan file) whose landing takes the skip out, or `none: ...` with the reason where nothing is to lift it.
// UNKNOWN is allowed in `owner` and in `lifts`, and the check counts both.
// TO ADD A SKIP: add its row here in the same hand-in. TO LIFT ONE: take its row out in the same hand-in.
// The same place twice in a file (the same title under two groups) is two rows.
//
// OWNERS ANSWERED (Dec 11, 2026, the tools' builder, over main c8fa7029, row O1932 of work/OWED.md, by the
// keeper's word of 8:27 AM MT): each builder this list named was asked in one LOW mail (2:38 PM MT) whether
// his rows are his, to take the mark and the row out in the sha of the cure, and each has answered. From here
// the `owner` of a row is that builder's OWN WORD by mail, but for a row written UNKNOWN; where a
// paragraph below says of an owner "READ", "not confirmed" or "confirmed by no owner yet", this paragraph is
// the answer. The times are each mail's own, Mountain Time. tests/tools/skips.test.ts holds every "not mine".
// YES TO EVERY ROW ASKED: boss roles (2:39 PM), marks painter (2:47 PM), contract (2:39 PM), weapons
// (2:40 PM), weapons helper (2:43 PM), capture and replay (2:40 PM), effects painter (2:42 PM), scene
// (2:41 PM), screens helper 3 (2:42 PM), knight painter (2:43 PM), the app's builder (2:56 PM), scaffold
// (2:43 PM); the tools' builder's rows are his, who writes this.
// YES BUT FOR THE ROWS HANDED ON: boss (2:39 PM), enemies (2:50 PM), kit (2:39 PM), lords (2:40 PM), bodies
// (2:42 PM), rider and field (2:46 PM), screens helper 2 (2:42 PM), cards and chests (2:59 PM).
// HANDED ON, each by the NO of the builder the list named and the YES of the builder it names now:
//   tests/sim/boss/still-knight.test.ts, the Runner's todo: boss, now boss roles (2:40 PM);
//   tests/sim/enemies/elites/glamour-pair.test.ts, two: enemies, now elites (2:43 PM);
//   tests/sim/integration/events-held.test.ts, two: enemies, now contract (2:40 PM);
//   tests/sim/integration/gates.test.ts and walls.test.ts, a todo each: rider and field, now contract (3:00 PM);
//   tests/lands/look/land-badges-larger-than-cut.test.ts and level-up-card-pieces.test.ts: kit, now the sample
//     mapper (2:44 PM), who answers for the two marks; the kit builder says the CURE they name is his
//     (pipeline/art/ui_kit.trim.mjs, row O2051);
//   tests/world/floors/ipad-lord-ring-plan.test.ts: lords, now floors (2:43 PM);
//   tests/world/bodies/big/top.test.ts, three: bodies, now the giants' painter (2:58 PM);
//   tests/app/banner-grounds.test.ts, two: floor reader 6, now scaffold (2:43 PM); the file stays floor reader
//     6's, who wrote it, and the cure itself is ordered of no one yet (the scaffold builder's word);
//   tests/ui/binders/hud-figures.test.ts: screens helper 2, now the app's builder (2:59 PM), the cure being in
//     src/ui/bind.ts (bindHud); the test itself is the second helper's;
//   tests/ui/binders/wallet-room-others.test.ts: floor reader 9, now screens helper 3 (2:59 PM); the pill's
//     growth stays the second helper's (src/ui/binders/wallet.ts), who called the row shared, helper 3 first;
//   tests/app/hand-moment/stage.test.ts, the todo: cards and chests, now the app's builder (3:01 PM); it waits
//     on the layouts of addendum 037 rule 8, on no cure of code.
// UNKNOWN, none: tests/tools/skips-owners.test.ts holds this line to the rows. One row stood so on Dec 11,
// tests/lands/la4/sandkhan-outriders.test.ts (row O2379): the prober, whom the list named, said it is the Land
// 4 team's (2:39 PM); no line named a seat for that team (the keeper, 2:40 PM), who named it to the lead with
// his pick, the bosses' builder. The lead gave its cure to the boss roles' builder (his br202 (4), 3:50 PM),
// who lifted the mark in the sha of the cure, and the row is out: LIFTED, Dec 11, below.
// THE OWNERS' NOTES, as they said them, none of them run by the tools' builder: of
// tests/sim/integration/stored-rides.test.ts the contract builder answers for the mark it.skipIf of the
// shortest stored ride, and the line under it is the lead's; THE CONTROL of
// tests/world/effects/mutations.test.ts is a standing control and is never taken out (the effects painter);
// the weapons helper answers for the mark of tests/app/export-notice-list-moved.test.ts, and the owner of its
// cure (src/app, src/ui) is still not named; tests/app/banner-over-victory-frame.test.ts (row O3042) is the
// app's builder's by its kin, row O3033, and was not under his tip when he answered; of
// tests/world/floors/runner-gate-under-bar.test.ts (row O2652) he names the scene's builder as the other
// side. The boss roles' builder read his rows on his own tree, not on main; the weapons' builder answered by
// the folder, the marks not opened.
//
// AS FIRST FILLED (Dec 6, 2026, on main d76bc4f5 with tools/pre-push.mjs): the owner is READ, not confirmed by
// any owner: from the folder where the folder's name is a builder's (tests/world/kit the kit builder, and so
// on), else from work/reports/ where one report alone names the file, else UNKNOWN. `lifts` is UNKNOWN but for
// the tests whose own title says the host could not ride them and for the tool's own fixture.
//
// REFILLED (Dec 6, 2026, on main 6315bbcc, round T54 landed): 4 places new (a skip of tests/capture/clip-held,
// the measure tests/sim/boss/role-corners.measure, and a todo of marksman-la7-lure and a fails of way-out-door
// under new titles), 6 gone (those two under their old titles, a second fails of way-out-door, and the three
// fails of tests/world/marks/sweep-beam-wired, lifted). The 44 owners that stood UNKNOWN are carried in (the
// lead's yes by mail, 5:41 PM MT): each is the builder whose commit wrote the place, read from the history;
// 15 of them are read and confirmed by no owner yet, and are named in work/reports/tools_builder.md.
//
// REFILLED (Dec 7, 2026, on the join of round T56 over main 82bb6099, by the lead): 3 places new (a todo of
// tests/sim/boss/bombardier-ring-wall, and a fails each of tests/world/bodies/boss-flash and ice-phial, both
// owed anew after the rides of the join are recorded), 1 under a new title (the runIf of
// tests/scenes/level/ring-spot, whose ring is now held on the shown spot of the boss).
//
// LIFTED (Dec 7, 2026, the bodies builder, by the lead's order of 4:18 AM MT): the two fails of
// tests/world/bodies/boss-flash and ice-phial are gone: their records are made anew over the rides of the join
// 86ef8dca, and their rows are out of this list.
//
// REFILLED (Dec 7, 2026, on the last cut of round T57, d7f73127, by the lead's order of 12:02 PM MT): 5 places
// new and 3 gone. New, with the movers' joined head c7b52d26: a todo of tests/sim/boss/giant-last-resort, the
// measure tests/sim/boss/giant-no-room.measure (its group and its tests, ridden only when asked) and a todo of
// tests/sim/boss/warlord-sent-ride; new with the piece of screens helper 3: a fails of tests/ui/bar-in-strip.
// Gone, with the joined head: two todos of tests/sim/boss/beat and one of tests/sim/boss/run-stop. The owners
// of the five are READ from the commits that wrote the places and confirmed by no owner yet.
//
// LIFTED (Dec 7, 2026, screens helper 3, with the cure of the words in their boxes, the lead's order of
// 1:00 PM MT): the fails of tests/ui/ink-middle ("up and down") is gone: the clause holds, and its row is out
// of this list.
// REFILLED (Dec 7, 2026, on the first cut of round T58, 4b557790, by the lead's order of 5:27 PM MT): 1 place
// new and 3 gone, all of the boss roles' piece. New: a todo of tests/sim/boss/warlord (no guard may cut off the
// rider's way out), its owner READ from the commits that wrote the place and confirmed by no owner yet. Gone,
// by the commits of that piece (c4286167, 470eb31b and b1f6d54b, READ by their titles): the todo of
// tests/sim/boss/bombardier-ring-wall, the todo of tests/sim/boss/warlord-sent-ride and the todo of
// tests/sim/boss/warlord on the guards' turn.
//
// REFILLED (Dec 8, 2026, on the cut of round T59, 7393743e, over main 17fae168, by the lead): 2 places new, 0
// gone. New, both in tests/ui/binders/chest-show under the same word as the two rows kept there (LOCK_WAITS):
// the locked tile that wears the lock's own cut of its well, and the held proof that the page of the lock
// never lays the large picture of the well. Their owner is READ from the commits that wrote the places
// (c03d26d4, aeb08e57, 69042cf9, de7a4605, by their titles) and confirmed by no owner yet; what lifts them
// is UNKNOWN.
//
// ADDED (Dec 8, 2026, the boss builder, with J 95 over main 17fae168, by the rule above, TO ADD A SKIP): 1 place
// new, the measure of tests/sim/boss/ring-locks-rides (addendum 007, rule 9: the locks of real rides of land 1),
// ridden only when asked.
//
// ADDED (Dec 9, 2026, the boss builder, with J 100 over main 988badfc, by the rule above, TO ADD A SKIP): 2 places
// new, both of tests/sim/boss/six-rides (addendum 007, rule 9: the six rides with rule 1 alone and with rules 1
// and 2; work/OWED.md row O2005): the measure and its scout of seeds, each ridden only when asked.
//
// ADDED (Dec 9, 2026, the boss builder, with J 101 over main 988badfc, TO ADD A SKIP): 2 places new, both of
// tests/sim/boss/land-rule-stored (R89 in a whole ride; work/OWED.md row O1512): a stored ride that starts in a
// level whose giant carries its land's rule, of another data set than the tree's (none starts in one today, so
// the place makes no test yet), and the measure of a made ride of every such level, ridden only when asked.
//
// ADDED (Dec 9, 2026, the team of Land 8, by the lead's rule R47 by mail of 4:26 PM MT: "each red test an
// expected fail (it.fails) named EXPECTED FAIL Dn ...; each place has its row in tests/tools/skips.list.ts in
// the same sha (owner: the owner of the cure; lifts: the keepers row)"): 11 places new, all `it.fails` of
// tests/lands/la8, each a difference of the plan and the game that the land's rides found (D1 to D6,
// work/reports/land-8.md): D1 one, D2 three, D3 two, D4 two, D5 one, D6 two. The owner is the owner of the
// cure, who takes the mark and the row out in the sha of the cure.
//
// LIFTED (Dec 9, 2026, the team of Land 8, in the sha of the two cures): 3 of those 11, the two of D3 (the
// Chariot's Rails among pillars, src/sim/boss/runner-la8.ts) and the one of D5 (the Bearer's Lattice on the
// compass, src/sim/boss/bombardier-la8.ts). 8 stand: D1 one, D2 three, D4 two, D6 two.
// LIFTED (Dec 9, 2026, the team of Land 8, in the sha of the cure): 1 of those 8, the Bearer's of D6 (its
// called Acolytes come as a file, src/sim/boss/bombardier-la8.ts and src/sim/enemies/formation.ts, on the
// seam of the boss roles builder's e48cc4a8). 7 stand: D1 one, D2 three, D4 two, D6 one (the giant's).
// LIFTED (Dec 9, 2026, the team of Land 8, at the join over the enemies builder's 2e38a8a5, by the lead's
// rulings R53 and R60): the three of D2. Two (the Star-Turn's tell that stood on no step, its strike never
// said) are cured by the elites builder's 1fafb65b (src/sim/enemies/elites/cards.ts), which that line brings;
// the third (the Cross's strike marks gone at the step's end) was no difference: a hit that lands spends its
// group on that tick (the contract's H2), and the test is mended to read it so. 4 stand: D1 one, D4 two, D6
// one (the giant's).
// ADDED (Dec 9, 2026, the team of Land 8, by R47 and the lead's ruling of 5:14 PM MT on the keeper's row
// O2428): 1 place new, D7 of tests/lands/la8/hierarch-guards.test.ts (a guard with a post walks through the
// Hierarch's body). The owner is the owner of the cure: the walk is the enemies' module's
// (src/sim/enemies/index.ts, toPost).
// LIFTED (Dec 9, 2026, the team of Land 8, at the join over the boss builder's J 104 9a6d0eed, by R53): the
// two of D4 (the Titan's Quake of four gaps, tests/lands/la8/card-overrides-ride.test.ts), cured by that sha
// (src/sim/boss/breaker.ts, the seam `gaps`; src/sim/boss/breaker-la8.ts, its answer). 3 stand: D1 one, D6
// one (the giant's), D7 one.
// LIFTED (Dec 9, 2026, the team of Land 8, at the join over the enemies builder's 807f9be3 and its record
// 28978bd8, by the lead's order ld8i and R53): the one of D1 (level 4's two lessons in the cell's order,
// tests/lands/la8/first-meetings.test.ts), cured by that sha (the director). 2 stand: D6 one (the giant's),
// D7 one.
// LIFTED (Dec 10, 2026, the team of Land 8, in the sha of the cure, by R47): the one of D6 that stood, the
// giant's (the keeper's row O2391: the Acolytes the Giant Marble Acolyte calls come in files,
// tests/lands/la8/helper-files-ride.test.ts), cured by the door's fifth word `landRuleCalled` in the
// enemies' module (lent by the enemies' builder by name) and the rule's answer in
// src/sim/enemies/formation.ts (`called`). None of Land 8 stands: D7's mark and row went out with its
// cure at 26e86115 (the line above still counts it).
// ADDED (Dec 10, 2026, the team of Land 8, by the lead's ruling ld8y of 7:54 AM MT on pick (2) of
// src/sim/enemies/formation.ts): 1 place new, D8 of tests/lands/la8/called-marks-ride.test.ts (on the step
// the Giant Marble Acolyte's called Acolytes are born the fight still tells marks no body stands on, through
// the call's strike; the frame's key, src/sim/boss/index.ts). 1 of Land 8 stands.
// LIFTED (Dec 10, 2026, the team of Land 8, on the join of the fifth round over aab567c1, by the landing
// builder's word of 8:56 PM MT on the lead's lb115 (vi)): that one, D8 of
// tests/lands/la8/called-marks-ride.test.ts, met by the boss builder's J 122
// (4176472c59fa67e519b810aa3cff6af57e049a0e): its mark and its row go out together. None of Land 8 stands.
// ADDED (Dec 9, 2026, the team of Land 3, by the lead's rule R47 of 3:41 PM MT: "a land head rides a round only
// green ... each place has its row in tests/tools/skips.list.ts in the same sha (owner: the owner of the cure;
// lifts: the row of the keeper)"): 4 places new, the expected fails of Land 3's differences D1 (the Giant Marsh
// Leech lays no Lingering Bile; tests/lands/la3/giant-leech-bile.test.ts, 2) and D3 (level 4's two lessons in
// the roster's order; tests/lands/la3/first-meetings.test.ts, 2). The owner of the cure takes mark and row out
// in the sha of the cure.
// ADDED (Dec 9, 2026, the team of Land 2, by the lead's rule R47 of 3:41 PM MT: "each place has its row in
// tests/tools/skips.list.ts in the same sha (owner: the owner of the cure; lifts: the row of the keeper)"):
// 13 places new, all `it.fails` of tests/lands/la2, each a difference of the plan and the game that the
// land's rides found (D1 to D5, work/reports/land-2.md): D1 one, D2 one, D3 two, D4 eight, D5 one. The owner
// is the owner of the cure, who takes the mark and the row out in the sha of the cure.
// ADDED (Dec 9, 2026, the Land 6 team, by the lead's rule R47 of 3:41 PM MT: "each place has its row in
// tests/tools/skips.list.ts in the same sha (owner: the owner of the cure; lifts: the row of the keeper)"): 2
// places new, both of tests/lands/la6/: the expected fails D1 (the giants of the land tell no Cinder Fall) and
// D2 (level 4 meets its two new roles in the roster's order). The owner of the cure takes each row out in the
// sha of the cure.
// ADDED (Dec 9, 2026, the Land 7 team, core_math_builder, with its piece 2 on agent/land-7; the lead's rule R47
// of 3:41 PM MT: a difference of a land is an expected fail with its row here, the owner the owner of the cure):
// 1 place new, the fails EXPECTED FAIL D1 of tests/lands/la7/first-meetings.test.ts (the order of level 4's two
// lessons). The enemies builder takes the mark and this row out in the sha of the cure.
// THE KEEPER'S ROWS (phase1_mapper, by mail, 4:03 PM MT, STATED): D1 is O2358, D2 is O2359, D3 is O2384, D4 is
// O2385, D5 is O2386. The rows of D1 to D4 below still say "its O number UNKNOWN": they are left as they
// were handed to the owner of their cure, who takes them out, so that his sha and this list do not clash.
// ADDED (Dec 9, 2026, the boss builder, with J 102 over the contract's 25420c13, TO ADD A SKIP): 1 place new, of
// tests/sim/boss/quake-ticks (the lead's order bb11: the word ticks on the mark of the Quake Stomp): the measure
// of the stored rides that hold a Quake, ridden only when asked.
//
// ADDED (Dec 9, 2026, the boss builder, with J 104 over the contract's 25420c13, TO ADD A SKIP): 1 place new, of
// tests/sim/boss/giant-added-in-range (work/OWED.md row O2430: a giant's added move is told at a rider in its
// range): the measure of every giant's fight whose added move has a range, on each seed of the bed, ridden only
// when asked.
// TAKEN OUT (Dec 9, 2026, the team of Land 2, in the sha of D5's cure, src/sim/boss/marksman-la2.ts): the row of
// D5, its mark gone from tests/lands/la2/level-1-kiter.test.ts.
// TAKEN OUT (Dec 9, 2026, the team of Land 2, the elites' builder, in the sha of D6's cure,
// src/sim/enemies/elites/play.ts): the row of tests/sim/enemies/elites/glyph-site-rest.test.ts, its mark gone.
// ADDED (Dec 9, 2026, the team of Land 2, by the lead's rule R47, on the way of the keeper's row O2397): 2 places
// new, D8 (a killed gold runner leaves no purse; tests/lands/la2/relic-stag-purse.test.ts, the field's) and D9
// (on the Open Field the far removal takes a gold runner whose escape clock runs;
// tests/lands/la2/relic-stag-left-behind.test.ts, the enemies'). The owner of the cure takes mark and row out.
// ADDED (Dec 9, 2026, 11:22 PM MT, the cards and chests builder, by the lead's order of 10:32 PM MT to prove
// the chest's states on the built page, in the form of his rule R47: a difference is an expected fail with its
// row): 2 places new, both `it.fails` of tests/app/chest-show, each a difference of the plan and the game that
// the page's ride found (tests/app/chest-show/states-check.mjs; work/reports/land-8.md): CP1 (a war chest of
// fewer places than the most shows no line of the war chest; war-line.test.ts; the cure in
// src/ui/binders/chest.ts, screens_helper_2's by its report, READ and not confirmed) and CP2 (two Evolutions
// wear one badge word on plates of two widths; choice-badge.test.ts; the owner was UNKNOWN to me and asked of
// the lead, who NAMED screens_helper_2 the owner of src/ui/binders/evolve_fuse_choice.ts for this row, his mail
// ld8n of 11:44 PM MT, STATED). The owner of the cure takes mark and row out in its sha.
// LIFTED (Dec 10, 2026, 1:10 AM MT, the cards and chests builder, by the lead's order of 1:08 AM MT: "your
// EXPECTED FAIL CP1, its row of the skips list and WAR_LINE_OWED come out on your side over that sha, ONE
// head"): CP1 and CP2 are both cured by screens helper 2's 5293cdbed7e9a6d037231dff05575458553f1762, merged
// under this line; over it both marks failed to fail (MEASURED), so both `it.fails` of tests/app/chest-show are
// plain tests now and their two rows are out of this list (the keeper's rows O2534 and O2535).
// LIFTED (Dec 9, 2026, screens helper 2, by the lead's word of 5:05 PM MT: "Whether the four places go now is
// yours: with your next sha if they do, the rows out in the same sha"): the four skipIf of
// tests/ui/binders/chest-show (LOCK_WAITS) are gone: the lock's moment is in the carry, its cases ride as every
// other does, and their rows are out of this list.
//
// ADDED (Dec 8, 2026, the boss builder, with J 95 over main 17fae168, by the rule above, TO ADD A SKIP): 1 place
// new, the measure of tests/sim/boss/ring-locks-rides (addendum 007, rule 9: the locks of real rides of land 1),
// ridden only when asked.
//
// ADDED (Dec 9, 2026, the boss builder, with J 100 over main 988badfc, by the rule above, TO ADD A SKIP): 2 places
// new, both of tests/sim/boss/six-rides (addendum 007, rule 9: the six rides with rule 1 alone and with rules 1
// and 2; work/OWED.md row O2005): the measure and its scout of seeds, each ridden only when asked.
//
// ADDED (Dec 9, 2026, the boss builder, with J 101 over main 988badfc, TO ADD A SKIP): 2 places new, both of
// tests/sim/boss/land-rule-stored (R89 in a whole ride; work/OWED.md row O1512): a stored ride that starts in a
// level whose giant carries its land's rule, of another data set than the tree's (none starts in one today, so
// the place makes no test yet), and the measure of a made ride of every such level, ridden only when asked.
//
// ADDED (Dec 9, 2026, the boss builder, with J 102 over the contract's 25420c13, TO ADD A SKIP): 1 place new, of
// tests/sim/boss/quake-ticks (the lead's order bb11: the word ticks on the mark of the Quake Stomp): the measure
// of the stored rides that hold a Quake, ridden only when asked.
// ADDED (Dec 9, 2026, the team of Land 4, by the lead's rule R47 of 3:41 PM MT: "a land head rides a round only
// green. Each difference is an expected fail ... each place has its row in tests/tools/skips.list.ts in the same
// sha (owner: the owner of the cure; lifts: the row of the keeper)"): 4 places new, the differences D1, D3, D4
// and D5 of Land 4 in tests/lands/la4/ (D2 is cured by the riders builder's 6b83ebfc, merged under the land's line:
// a plain test, no row). The owner of the cure takes mark and row out in the sha of the cure.
// TAKEN OUT (Dec 9, 2026, the team of Land 4): the place of D3 (tests/lands/la4/giants-ridges.test.ts), cured in
// src/sim/enemies/ridges.ts by the lords builder's loan: the mark is a plain test and the row is gone in the sha
// of the cure (R47). Three places of Land 4 stand: D1, D4, D5.
// THE LIFTS OF THE CHEST SHOW'S FOUR ROWS FILLED (Dec 9, 2026, by the lead's order of 4:55 PM MT; no place new,
// none gone): the two rows of the refill above, by the lead's word, and the two rows kept there before them, READ
// from the same switch of the test. What lifts them is no longer UNKNOWN: LOCK_WAITS is false from the day
// src/ui/layouts/CARRY.json names the moment chest_lock_in and the carry lays its files.
// ADDED (Dec 9, 2026, the team of Land 8, by the lead's rule R47 by mail of 4:26 PM MT: "each red test an
// expected fail (it.fails) named EXPECTED FAIL Dn ...; each place has its row in tests/tools/skips.list.ts in
// the same sha (owner: the owner of the cure; lifts: the keepers row)"): 11 places new, all `it.fails` of
// tests/lands/la8, each a difference of the plan and the game that the land's rides found (D1 to D6,
// work/reports/land-8.md): D1 one, D2 three, D3 two, D4 two, D5 one, D6 two. The owner is the owner of the
// cure, who takes the mark and the row out in the sha of the cure.
//
// LIFTED (Dec 9, 2026, the team of Land 8, in the sha of the two cures): 3 of those 11, the two of D3 (the
// Chariot's Rails among pillars, src/sim/boss/runner-la8.ts) and the one of D5 (the Bearer's Lattice on the
// compass, src/sim/boss/bombardier-la8.ts). 8 stand: D1 one, D2 three, D4 two, D6 two.
// LIFTED (Dec 9, 2026, the team of Land 8, in the sha of the cure): 1 of those 8, the Bearer's of D6 (its
// called Acolytes come as a file, src/sim/boss/bombardier-la8.ts and src/sim/enemies/formation.ts, on the
// seam of the boss roles builder's e48cc4a8). 7 stand: D1 one, D2 three, D4 two, D6 one (the giant's).
// LIFTED (Dec 9, 2026, the team of Land 8, at the join over the enemies builder's 2e38a8a5, by the lead's
// rulings R53 and R60): the three of D2. Two (the Star-Turn's tell that stood on no step, its strike never
// said) are cured by the elites builder's 1fafb65b (src/sim/enemies/elites/cards.ts), which that line brings;
// the third (the Cross's strike marks gone at the step's end) was no difference: a hit that lands spends its
// group on that tick (the contract's H2), and the test is mended to read it so. 4 stand: D1 one, D4 two, D6
// one (the giant's).
// TAKEN OUT (Dec 9, 2026, the team of Land 4): the place of D5 (tests/lands/la4/sunarcher-mirrors.test.ts), cured
// in src/sim/boss/marksman-la4.ts over the boss builder's fac5da5b: mark and row gone in the sha of the cure. Two
// places of Land 4 stand: D1, D4.
// ADDED (Dec 9, 2026, the team of Land 3, by the lead's rule R47 of 3:41 PM MT: "a land head rides a round only
// green ... each place has its row in tests/tools/skips.list.ts in the same sha (owner: the owner of the cure;
// lifts: the row of the keeper)"): 4 places new, the expected fails of Land 3's differences D1 (the Giant Marsh
// Leech lays no Lingering Bile; tests/lands/la3/giant-leech-bile.test.ts, 2) and D3 (level 4's two lessons in
// the roster's order; tests/lands/la3/first-meetings.test.ts, 2). The owner of the cure takes mark and row out
// in the sha of the cure.
// ADDED (Dec 9, 2026, the team of Land 2, by the lead's rule R47 of 3:41 PM MT: "each place has its row in
// tests/tools/skips.list.ts in the same sha (owner: the owner of the cure; lifts: the row of the keeper)"):
// 13 places new, all `it.fails` of tests/lands/la2, each a difference of the plan and the game that the
// land's rides found (D1 to D5, work/reports/land-2.md): D1 one, D2 one, D3 two, D4 eight, D5 one. The owner
// is the owner of the cure, who takes the mark and the row out in the sha of the cure.
// ADDED (Dec 9, 2026, the Land 6 team, by the lead's rule R47 of 3:41 PM MT: "each place has its row in
// tests/tools/skips.list.ts in the same sha (owner: the owner of the cure; lifts: the row of the keeper)"): 2
// places new, both of tests/lands/la6/: the expected fails D1 (the giants of the land tell no Cinder Fall) and
// D2 (level 4 meets its two new roles in the roster's order). The owner of the cure takes each row out in the
// sha of the cure.
// ADDED (Dec 9, 2026, the Land 7 team, core_math_builder, with its piece 2 on agent/land-7; the lead's rule R47
// of 3:41 PM MT: a difference of a land is an expected fail with its row here, the owner the owner of the cure):
// 1 place new, the fails EXPECTED FAIL D1 of tests/lands/la7/first-meetings.test.ts (the order of level 4's two
// lessons). The enemies builder takes the mark and this row out in the sha of the cure.
// THE KEEPER'S ROWS (phase1_mapper, by mail, 4:03 PM MT, STATED): D1 is O2358, D2 is O2359, D3 is O2384, D4 is
// O2385, D5 is O2386. The rows of D1 to D4 below still say "its O number UNKNOWN": they are left as they
// were handed to the owner of their cure, who takes them out, so that his sha and this list do not clash.
// TAKEN OUT (Dec 9, 2026, the team of Land 2, in the sha of D5's cure, src/sim/boss/marksman-la2.ts): the row of
// D5, its mark gone from tests/lands/la2/level-1-kiter.test.ts.
// TAKEN OUT (Dec 9, 2026, the team of Land 2, the elites' builder, in the sha of D6's cure,
// src/sim/enemies/elites/play.ts): the row of tests/sim/enemies/elites/glyph-site-rest.test.ts, its mark gone.
// ADDED (Dec 9, 2026, the team of Land 2, by the lead's rule R47, on the way of the keeper's row O2397): 2 places
// new, D8 (a killed gold runner leaves no purse; tests/lands/la2/relic-stag-purse.test.ts, the field's) and D9
// (on the Open Field the far removal takes a gold runner whose escape clock runs;
// tests/lands/la2/relic-stag-left-behind.test.ts, the enemies'). The owner of the cure takes mark and row out.
//
// ADDED (Dec 9, 2026, the Land 7 team, core_math_builder, with its piece 5 on agent/land-7; rule R47): 1 place
// new, the fails EXPECTED FAIL D2 of tests/lands/la7/queen-helpers.test.ts (a lord's helper that is not let go
// stands still, where the plan says it paces). The lords builder takes the mark and this row out in the sha of
// the cure.
// ADDED (Dec 9, 2026, the Land 5 team, by the lead's rule R47 in his mail ld5a of 3:42 PM MT: "each difference
// is an expected fail (it.fails) named EXPECTED FAIL Dn ...; each place has its row in tests/tools/skips.list.ts
// in the same sha (owner: the owner of the cure; lifts: the row of the keeper)"): 3 places new, 0 gone, the
// three differences of tests/lands/la5 (D1 the giant's shards, D2 the riders' loan of the find, one place of
// three riders, D3 the chevrons of F4). The owner of each cure takes mark and row out in the sha of the cure.
//
// LIFTED (Dec 9, 2026, the Land 5 team, with the cure of D1 in src/sim/enemies/shards.ts): the fails of
// tests/lands/la5/giant-shards is gone: the Giant Snow Stalker casts the shards, and its row is out of this list.
//
// ADDED (Dec 9, 2026, the Land 5 team, the lead's R47): 1 place new, D4 of tests/lands/la5, the spike cluster
// of Ice-Spike Box-In that says no `what` (tests/lands/la5/spike-cluster-what); the cure is that team's own.
//
// LIFTED (Dec 9, 2026, the Land 5 team, with the cure of D3 in src/sim/boss/lords/sovereign.ts over the boss
// builder's head of round B; the keeper's row O2260, its half of Land 5): the fails of
// tests/lands/la5/low-diamonds-chevrons is gone, and its row is out. No place of tests/lands/la5 is left here.
//
// LIFTED (Dec 9, 2026, the Land 5 team, with the cure of D4 in src/sim/boss/bombardier-la5.ts over the boss
// builder's head of round B): the fails of tests/lands/la5/spike-cluster-what is gone, and its row is out.
//
// LIFTED (Dec 9, 2026, the Land 5 team, over the riders' builder's cure of D2, 6b83ebfc, merged under its line):
// the fails of tests/lands/la5/find is gone: a rider of the tables starts the level of the find with its loan.
//
// ADDED (Dec 9, 2026, the Land 5 team, the lead's R47): 1 place new, D5 of tests/lands/la5, one place of two
// roles: a signature's seam `hit` is not told the place a blow comes from (tests/lands/la5/sign-hit-place);
// the cure is the boss roles' builder's (his yes of 4:25 PM MT), who takes mark and row out in its sha.
// The keeper's number for it: O2432 (his mail of 5:09 PM MT), written into the row.
// TAKEN OUT (Dec 9, 2026, the team of Land 4, by the lead's order of 8:59 PM MT and his rule R53: "The join
// never holds a mark beside its cure ... merge it under your line and take mark and row out in the same sha"):
// the place of D1 (tests/lands/la4/lessons-order.test.ts), cured in the director by the enemies builder's
// 807f9be3, merged with its record 28978bd8 under the land's line in this sha: the mark is a plain test and the
// row is gone. One place of Land 4 stands: D4.
// LIFTED (Dec 11, 2026, the boss roles' builder, in the sha of D4's cure, src/sim/boss/warlord-la4.ts, which
// answers the role's seam `guardAt`; the lead's ruling br202 (4) of 3:50 PM MT gave him the cure; the keeper's
// row O2379): the fails of tests/lands/la4/sandkhan-outriders is gone, and its row is out. No place of
// tests/lands/la4 is left here.
//
// ADDED (Dec 9, 2026, the Land 7 team, core_math_builder, with its piece 5 on agent/land-7; rule R47): 1 place
// new, the fails EXPECTED FAIL D2 of tests/lands/la7/queen-helpers.test.ts (a lord's helper that is not let go
// stands still, where the plan says it paces). The lords builder takes the mark and this row out in the sha of
// the cure.
// TAKEN OUT (Dec 9, 2026, the Land 7 team, core_math_builder, by the lead's word ld7n of 10:00 PM MT and rule
// R53, over the lords builder's cure of D2, agent/land-5 d7090934, src/sim/boss/lords/frame.ts holdHelper, merged
// under its line): the fails of tests/lands/la7/queen-helpers.test.ts is gone, a plain test since, and its row
// is out. No place of tests/lands/la7 is left here.
//
// LIFTED (Dec 10, 2026, the boss roles' builder, in the sha of D5's cure, src/sim/boss/beat.ts, the seam `hit`
// of BeatSeams told the hit itself as its last word; the keeper's row O2432): the fails of
// tests/lands/la5/sign-hit-place is gone, and its row is out. The read of the hit's place in the two
// signatures of Land 5 is the Land 5 team's, in a sha after this one.
//
// ADDED (Dec 9, 2026, the team of Land 3, by the same rule R47): 1 place new, the expected fail of Land 3's
// difference D4 (the Mosquito Queen's called Plague Mosquitoes attack in her Feeding Reach;
// tests/lands/la3/queen-call-ride.test.ts, 1; the keeper's row O2447). The owner of the cure takes mark and row
// out in the sha of the cure.
//
// LIFTED (Dec 10, 2026, the boss roles' builder, in the sha of D4's cure, src/sim/boss/skylord.ts,
// SkylordSeams.quiet, answered by src/sim/boss/skylord-la3.ts; the keeper's row O2447): the fails of
// tests/lands/la3/queen-call-ride is gone, and its row is out.
//
// ADDED (Dec 10, 2026, the tools' builder, lent to the knight's painter by the keeper's pairing of 11:33 AM MT,
// the lead's pm186; by the rule above, TO ADD A SKIP; written here, over the note below and not under it, so
// that it meets no other hand's note of today at a join): 1 place new, the fails EXPECTED FAIL O2758 of
// tests/tools/keys-laid.test.ts. The one place stands for 7 tests, a key each of Castellan Vane's part that no
// ride of the kept record tools/keys-laid/body-la1-castellan-vane.json lays, named in the file's `OWED`.
//
// ADDED (Dec 10, 2026, the land rules' builder, sample_mapper, at the join of round C, trial/t63-join 01ed7086,
// by the landing builder's ask of 2:57 AM MT and the lead's rule R47): 3 places new, all `it.fails` of
// tests/sim/enemies/land-rule-measures-by-name.test.ts, EXPECTED FAIL O2597 (the keeper's row, his mail of
// 3:05 AM MT): the data names `lessonCap`, `fileMost` and `parallelLancers` since the data hand's 0cae80560,
// and the hands of the two land rules still read them off the cards' raw words (src/sim/enemies/glamour.ts,
// src/sim/enemies/formation.ts). Nothing of src/ moves while the rides of the join are stored; the owner of
// the cure takes the three marks and the three rows out in the sha of the cure.
// TAKEN OUT (the land rules' builder, sample_mapper, in the sha of the cure of O2597: `lessonCap` of
// src/sim/enemies/glamour.ts, `fileMost` and `parallelLancers` of src/sim/enemies/formation.ts ask the data by
// name): the three marks are plain tests and the three rows are out. No place of that file is left here.
//
// ADDED (Dec 10, 2026, screens helper 3, with the measure of the keeper's row O1992, by the lead's ruling of
// Dec 7, 9:56 AM MT: "where the main of today already breaks it, the test names those cases as expected to
// fail, with the figure"): 1 place new, a fails of tests/ui/clear-in-strip: `Level clear` under the bar of a
// boss that is no lord hangs under the strip the rules and the camera hold (known: src/ui/hud-top.ts at
// `barKindOf`, "on Brandon's list, not the build's to mend").
// TAKEN OUT (Dec 10, 2026, screens helper 3, in the sha of O1992's cure, by the lead's ruling of 12:29 PM MT:
// "its expected fail goes out with the cure"): that place and its row; the clause stands as a test, green.
//
// ADDED (Dec 10, 2026, the floors' builder, on agent/floors_builder-lent over main 57b00891, by the rule above, TO
// ADD A SKIP, and the lead's rule R47; both were owed with the places and are added late, found by
// `node tools/skips.mjs --check`): 2 places new, both `it.fails`, each a fault whose cure is another's, held by
// a test of the floors' builder with the owner's yes. tests/scenes/level/gate-leaving-game.test.ts (the
// keeper's row O1082: the boss's Runner is not listed going off at the step he gets away; the cure is the
// scene builder's, src/scenes/level/model.ts) and tests/world/floors/runner-gate-under-bar.test.ts (the keeper's
// row O2652: a piece of the boss's block lies over the Runner's body or the open gate's point,
// game-plan/SCREENS-run.md l.993; the cure is the app builder's with the scene builder's, by the lead's fb24 of
// 7:54 AM MT). The owner of the cure takes the mark and the row out in the sha of the cure.
//
// ADDED (Dec 10, 2026, the floors' builder, on agent/floors_builder-lent over main 57b00891, by the rule above, TO
// ADD A SKIP, with the tools builder's yes of 8:20 AM MT and in the sha of its test): 1 place new, an `it.fails`
// of tests/world/floors/ipad-lord-ring-plan.test.ts (the keeper's row O1374: under the block the app tells the
// rules for a lord's fight on the iPad the whole outer ring does not fit at the zoom of the plan's row,
// game-plan/BALANCE-feel.md l.144 and l.176, work/CAMERA.md l.76). It measures and changes no value. The cure
// is the lords' builder's; WHICH lever is Brandon's to pick, asked by the lead, so THIS MARK HAS NO DATE. The
// owner of the cure takes the mark and the row out in the sha of the cure.
//
// ADDED (Dec 10, 2026, the floors' builder, on agent/floors_builder-lent over main 57b00891, by the rule above, TO
// ADD A SKIP, with the tools builder's yes of 8:36 AM MT and in the sha of its test): 1 place new, an `it.fails`
// of tests/world/floors/playback-weapon-revealed.test.ts (the keeper's row O2690: the first revealing run
// played back from its own file ends on the plain results and does not say the weapon revealed,
// game-plan/GAME-PLAN-exact-rules.md l.71, E3; found by the capture's builder). The cure is the app builder's
// (src/app/core.ts, revealLoan). The owner of the cure takes the mark and the row out in the sha of the cure.
//
// ADDED (Dec 10, 2026, the floors' builder, on agent/floors_builder-lent over main 57b00891, by the rule above, TO
// ADD A SKIP, under the tools builder's standing yes of 8:36 AM MT and in the sha of its test): 1 place new, an
// `it.fails` of tests/world/floors/giant-chest-after-fall.test.ts (the lead's fb27 of 8:47 AM MT, ROW A, a fault
// of the first ten minutes found by the giants' painter, the keeper's row O2702: on the stored ride of land 1's first level the first
// giant's chest is in the picture from the step of his death, while his body is still drawn whole). The cure is
// the scene builder's (src/scenes/level/model.ts). The owner of the cure takes the mark and the row out in the
// sha of the cure.
//
// LIFTED (Dec 10, 2026, the floors' builder, by the rule above, TO LIFT ONE): the `it.fails` of
// tests/world/floors/giant-chest-after-fall.test.ts added above (the keeper's row O2702) is a plain test and its
// row is out: the scene builder cured it in 13f722a8ab357d244c30cb9fa0377fd4e7768699 (agent/scene-dead) and asked
// at 9:29 AM MT that the mark be turned in a sha of the floors' builder, whose line alone carries the file.
//
// LIFTED (Dec 10, 2026, the floors' builder, by the lead's fb28 of 9:50 AM MT and the rule above, TO LIFT ONE): the
// `it.fails` of tests/scenes/level/gate-leaving-game.test.ts (O1082, the boss's Runner still listed at the step he
// gets away) is a plain test and its row is out: the scene builder lifted it with its cure (src/scenes/level/
// gate-leaving.ts) in his line, and the file stands here in his bytes of 13f722a8ab357d244c30cb9fa0377fd4e7768699
// (blob 31400c035cce11b4211a8fc09f36471bb776a259), so that the two lines merge clean.
//
// ADDED (Dec 10, 2026, the team of Land 3, on the join of trial t64, 932aadc7, by the lead's ruling lb66 and his
// rule R47): 1 place new, an `it.fails` of tests/lands/la3/level.ts, EXPECTED FAIL D6 (the helpers of a fight:
// a Warlord's call tells an entry mark under a solid of the field on the ring's wall and the guard is born at
// the free place beside it; a fault that lay asleep, met by the rides of levels 4, 6 and 10 once the weapons'
// head of that trial moved them). One place, three tests: the name is made for each level it stands on. The
// cure is the boss roles builder's (src/sim/boss/warlord.ts, entryMarks), who takes the mark and the row out in
// the sha of the cure.
//
// ROUND T64 (Dec 10, 2026, by the bodies' builder on the lead's order of 12:15 PM MT, lb69 (5)): 1 place new, an
// `it.fails` of tests/world/bodies/big/tops-every-part.test.ts, the Fox Plunder-Rider's clause (the keeper's row
// O2764): src/world/bodies/big/tops.json stands on older frames in two values no player sees. The cure, the file
// as its tool writes it, leads the round after and takes the mark and the row out.
// ADDED (Dec 10, 2026, the keeper of the look sample, sample_mapper, by the lead's word of 10:13 AM MT, sm29:
// "make it an expected fail with a row in the list of skips under the kit builder"): 1 place new, the expected
// fail of tests/lands/look/land-badges-larger-than-cut.test.ts (the keeper's row O2051: the land badges are
// drawn larger than they are cut on the iPad and both phones). The cure is the kit's builder's, not ordered;
// its owner takes mark and row out in the sha of the cure.
//
// ADDED (Dec 10, 2026, the keeper of the look sample, sample_mapper, on the lead's order of 10:21 AM MT, sm30:
// "measure the next part of the look sample that has no measure yet, a failing test first where a rule is
// owed"; the form is that of sm29, "a plain red cannot ride in a round"): 1 place new, the expected fail of
// tests/lands/look/pause-icons-are-the-kits.test.ts (the look sample's line settings.174: the Save group of the
// Settings opened from Pause lays the HUD under the dim with the readings its file was composed with, not the
// run's own). The cure is the screens' second helper's (src/ui/binders/settings.ts), not ordered; its owner
// takes mark and row out in the sha of the cure. The keeper's row of it is O2729 (his rev 252), RULED by the
// lead at 10:44 AM MT (sm31: "no figure of a file is ever shown to a player as his own").
// TAKEN OUT AGAIN (Dec 10, 2026, the keeper of the look sample): the place and its row, in a sha that rides only
// where the cure lies (the screens' second helper's, src/ui/binders/settings.ts, `bindHud` where the page holds
// a ride; his test tests/ui/binders/settings-hud.test.ts): the clause is a plain test there.
//
// ADDED (Dec 10, 2026, the keeper of the look sample, on the lead's word of 11:56 AM MT, sm32: "the next row the
// keeper names you", the keeper's of 11:59 AM MT, "the failing test alone, a new file under tests, no file of
// src", and the owner's yes of 12:03 PM MT): 1 place new, the expected fail of
// tests/lands/look/hand-name-on-two-lines.test.ts (the keeper's row O2754: on the first hand of a first ride a
// card's name told on two lines in a room one line tall stands on its own tags and on its own rank words, on
// the upright phone at two Text sizes and on the sideways phone at the largest). The cure is the screens' second
// helper's, not ordered; its owner takes mark and row out in the sha of the cure.
//
// ADDED (Dec 10, 2026, the keeper of the look sample, on the keeper's word of 12:13 PM MT by the lead's pm173 (4):
// "what your test of O2754 does not hold, under the same row, a failing test beside your file", and the owner's
// yes of 12:13 PM MT): 2 places new, the expected fails of tests/lands/look/hand-names-of-the-data.test.ts (the
// same row O2754: every card of the data laid in every place of the hand; a name told on two lines in a room
// one line tall stands on its tags and on its rank words, and on its pips where its second line reaches them).
// The cure is the screens' second helper's, not ordered; its owner takes marks and rows out in the sha of the cure.
// TAKEN OUT (Dec 10, 2026, the keeper of the look sample, by the lead's word of 5:43 PM MT, sm52: "his plain blobs
// f2b04b8a and 32f3a0d5 taken for the two files of tests/lands/look and your three rows of
// tests/tools/skips.list.ts out in the same commit"): the three places of row O2754 and their three rows, in the
// merge that lays the scaffold's builder's 137d0104 under this line, where the cure of O2754 (d) lies. The two
// files are his blobs there, plain tests.
//
// ADDED (Dec 10, 2026, the keeper of the look sample, on the lead's word of 10:44 AM MT, sm31: "Go on with the
// sample lines"): 1 place new, the expected fail of tests/lands/look/level-up-card-pieces.test.ts (the look
// sample's line level_up.136: the frame of a card of the hand, card.frame.default, is drawn larger than it is
// cut on the iPad and both phones). No new finding: the kit's own table (assets-src/ui-kit/BASE-TABLE.md)
// lists the file as drawn over its cut in a judged window, and the kit's row O1401 is that list. The cure is
// the kit's builder's, not ordered; its owner takes mark and row out in the sha of the cure.
//
// ADDED (Dec 10, 2026, the keeper of the look sample, on the same word of the lead): 1 place new, the expected
// fail of tests/lands/look/level-up-spent-tool-icons.test.ts (the look sample's line level_up.133: the light
// icons of the hand's spent tools are drawn larger than the tools' pictures are cut on both phones). No new
// finding: the kit's own table lists the three files, and the kit's row O1401 is that list. The cure is the
// kit's builder's, not ordered; its owner takes mark and row out in the sha of the cure.
// TAKEN OUT AGAIN (Dec 10, 2026, the keeper of the look sample): the place and its row, in a sha that rides only
// where the cure lies (the kit's builder's, the three icons and their light copies made larger by code of the
// record's own picture; his word of 12:05 PM MT): the clause is a plain test there.
//
// ADDED (Dec 10, 2026, the keeper of the look sample, on the lead's word of 10:44 AM MT, sm31: "Go on with the
// sample lines"): 1 place new, the expected fail of tests/lands/look/resume-card-land-picture.test.ts (the look
// sample's line title.102: the land's picture on the Resume card of Main is a plain plate, the painter told no
// picture for it). No new finding: the keeper's rows O1598 and O2620 hold it, laid under the app's builder
// beside row O2591 (the lead's ruling there: a rule of the composer that gives a land's painting an address).
// The cure is the app's builder's, not ordered; its owner takes mark and row out in the sha of the cure.
// TAKEN OUT AGAIN (Dec 10, 2026, the keeper of the look sample): the place and its row, in a sha that rides only
// where the cure lies (the app's builder's line, where floor reader 7 laid the file with the mark out and no row;
// the app's builder's word of 1:08 PM MT): the file here is that line's, byte for byte, and the clause a plain test.
//
// ADDED (Dec 10, 2026, the keeper of the look sample, on the keeper's row O2800 of rev 258, the lead's pm200 (j)):
// 1 place new, the expected fail of tests/lands/look/land-rows-found-by-reader.test.ts (whether the page's reader
// finds a row and a shipped file for the picture of every land on the saved run's card). Red on main by two
// halves that are on two lines: the reader src/ui/menu-pictures.ts on the app's builder's, the rows
// `picture.<land>` of lands 2 to 8 on the kit's. Whoever joins the two over main takes mark and row out.
// TAKEN OUT (Dec 10, 2026, the keeper of the look sample, on the lead's word of 7:17 PM MT, sm55: "lift the mark
// and its row from the kept list, and say MET with the joins sha to the keeper"): the place and its row, over
// the join of the fifth round (trial/t65-join), where the two lines lie in one tree and the clause passes: a
// plain test, and O2800 MET by it.
//
// ADDED (Dec 10, 2026, floor reader 9, lent to the screens app builder, by the rule above, TO ADD A SKIP): 1
// place new, a todo of tests/app/remap-pad-alone: with one of the two devices attached the Remap view bears no
// tabs, with both the two (GAME-PLAN-settings.md l.309). The tabs are the binder's (src/ui/binders/remap_keys.ts)
// and the carried files' (src/ui/layouts/remap_keys), in neither of which this hand writes (the screens app
// builder's word of 4:06 AM MT: "touch neither"). The todo of tests/app/remap-pad-played that stood without a
// row since 4da65418 (this hand's slip: the check was not run on that hand-in) is lifted into remap-pad-alone,
// which holds it as a test; it never had a row, so none goes out.
//
// ADDED (Dec 10, 2026, screens helper 3, with the measure of the keeper's row O1992, by the lead's ruling of
// Dec 7, 9:56 AM MT: "where the main of today already breaks it, the test names those cases as expected to
// fail, with the figure"): 1 place new, a fails of tests/ui/clear-in-strip: `Level clear` under the bar of a
// boss that is no lord hangs under the strip the rules and the camera hold (known: src/ui/hud-top.ts at
// `barKindOf`, "on Brandon's list, not the build's to mend").
//
// LIFTED (Dec 10, 2026, floor reader 9, by the rule above, TO LIFT ONE): the todo of tests/app/remap-pad-alone
// is gone and its row with it: it is written as tests of its own, tests/app/remap-tabs-attached (the keeper's
// O2640), red until the binder and the carried files show the tabs by what is attached.
//
// ADDED (Dec 10, 2026, floor reader 1, lent to the screens app builder for row O2673, by the rule above, TO ADD
// A SKIP; the lead's ruling of 11:08 AM MT: "The cells where the line cannot hold by the shift ..., each with
// its shortfall in points, stay in your test as expected fails under ONE row at the keeper that names them"):
// 1 place new, the fails EXPECTED FAIL O2673 of tests/app/first-hand-lesson-windows.test.ts. The one place
// stands for 15 tests, each named in the file's `OWED` with what it is short of: the first card's plate not
// laid (4 cells), laid nearer the cards than at Text 100 (2 cells), the tools' plate on neither hand (9 cells).
//
// ADDED (Dec 10, 2026, floor reader 2, lent to the screens app builder for row O571, by the rule above, TO ADD
// A SKIP; the screens app builder's order of 5:45 PM MT: "the six cells that only the composing can cure are
// turned to expected fails"; the tools builder's yes of 5:46 PM MT): 1 place new, the fails EXPECTED FAIL O571
// of tests/ui/hand-card-foot.test.ts. The one place stands for 6 tests, each named in the file's `OWED` with
// what it is short of: the four windows as carried, and the two phones on the first hand of a first ride.
//
// ADDED (Dec 10, 2026, floor reader 7, lent to the screens app builder for fault 11 of Remap keys, by the rule
// above, TO ADD A SKIP; the screens app builder's word of 7:56 PM MT: "what only a carried file can cure is NOT
// yours and not mine: name me the file and the row and mark those cells expected fails with a row of the kept
// list"): 1 place new, the fails EXPECTED FAIL fault 11 of tests/app/remap-tabs-by-attached.test.ts. The one
// place stands for 7 tests, each named in the file's `OWED` with what it is short of: a keyboard and a
// controller on each of the four windows, and a controller alone on the three with touch.
// CHANGED (Dec 10, 2026, floor reader 7, the second head of fault 11; the screens app builder's yes of 8:13 PM
// MT): the three cells of a controller alone are lifted (the view is told what is attached; the binder takes
// the tabs out where they are not due). The one place now stands for 4 tests: a keyboard and a controller on
// each of the four windows. No place new, none gone.
// LIFTED (Dec 11, 2026, the screens app builder, in the merge of main 567ee9a4 under agent/screens-t64-slot):
// the four cells hold on main's binder (row O2640: the lists by what is attached), the place is out of the
// file and its row out of this list. In the same merge the row of the todo of tests/app/remap-pad-alone.test.ts
// that this line still carried is out: main had lifted that place.
// ADDED (Dec 10, 2026, the bosses' builder, on agent/boss_builder-keg-open over main caf5e0f3, by the lead's
// ruling bb47 of 4:40 PM MT): 1 place new, an `it.fails` of tests/sim/boss/keg-open.test.ts, EXPECTED FAIL O2855
// (the lord): the Powder Keg's hit on an open lord takes the opening's bonus, over the listed cap
// (BALANCE-build.md l.124, "No crit, opening, Shock or Smite"). The same fault on a boss, a giant and a part
// that shares the bar is cured in that head (src/sim/boss/index.ts); the lord's line is the lords' builder's
// (src/sim/boss/lords/frame.ts, damageLord), who takes the mark and the row out in the sha of the cure.
//
// LIFTED (Dec 10, 2026, the lords' builder, by the lead's ld181 of 6:35 PM MT and the bosses' builder's yes of
// 5:21 PM MT): that one place is gone. The lords' cure (28de32b6) and the test met in one head; the `it.fails`
// is a plain test and its row is out of this list.
// LIFTED (Dec 10, 2026, the giants' painter, by the lead's order of 6:00 PM MT, in the head that holds the Fox's
// line of tops.json as its tool writes it): that 1 place; its row is out.
//
// LIFTED (Dec 10, 2026, the Land 7 team, core_math_builder, the keeper's row O2382, after round B landed, the
// test file and this row lent by name by their owner, the boss' roles builder, 11:04 AM MT): the todo of
// tests/sim/boss/marksman-la7-lure.test.ts (on the real loop her burst is bent bolts) is out with its row:
// tests/lands/la7/fights-ride.test.ts holds it by a ride of her fight on LA7.5.
//
// LIFTED (Dec 10, 2026, the Land 7 team, core_math_builder, the test file and this row lent by name by their
// owner, the scaffold builder, 11:28 AM MT): the todo of tests/sim/boss/runner-la7.test.ts (its hounds' copies
// cannot be pinned) is out with its row: tests/lands/la7/runner-copies.test.ts holds the clause on the real
// loop, and says in its head what it does not hold.
//
// ADDED (Dec 10, 2026, screens helper 2, by the lead's rule R47): 1 place new, the expected fail of
// tests/ui/binders/prompt-and-head-in-box.test.ts (floor reader 3's red of the keeper's row O2659, merged under
// his 292d4e79): twelve carried prompts stand with the head dimmed under them higher than the design box; the
// cure is a lower composed prompt in files of the planning's own, asked of the lead. The owner of the cure takes
// the mark and the row out in the sha of the cure.
// TAKEN OUT (Dec 10, 2026, screens helper 2, in the sha of the cure of O2659): that mark and its row. ADDED in the
// same hand-in: 1 place new, a clause of tests/ui/carry.test.ts skipped where research/ is not checked out (the
// planning's file under a copy that stands in place).
//
// ADDED (Dec 10, 2026, the floors' builder, on agent/floors_builder-lent over main 57b00891, by the rule above, TO
// ADD A SKIP, and the lead's rule R47; both were owed with the places and are added late, found by
// `node tools/skips.mjs --check`): 2 places new, both `it.fails`, each a fault whose cure is another's, held by
// a test of the floors' builder with the owner's yes. tests/scenes/level/gate-leaving-game.test.ts (the
// keeper's row O1082: the boss's Runner is not listed going off at the step he gets away; the cure is the
// scene builder's, src/scenes/level/model.ts) and tests/world/floors/runner-gate-under-bar.test.ts (the keeper's
// row O2652: a piece of the boss's block lies over the Runner's body or the open gate's point,
// game-plan/SCREENS-run.md l.993; the cure is the app builder's with the scene builder's, by the lead's fb24 of
// 7:54 AM MT). The owner of the cure takes the mark and the row out in the sha of the cure.
//
// ADDED (Dec 10, 2026, the floors' builder, on agent/floors_builder-lent over main 57b00891, by the rule above, TO
// ADD A SKIP, with the tools builder's yes of 8:20 AM MT and in the sha of its test): 1 place new, an `it.fails`
// of tests/world/floors/ipad-lord-ring-plan.test.ts (the keeper's row O1374: under the block the app tells the
// rules for a lord's fight on the iPad the whole outer ring does not fit at the zoom of the plan's row,
// game-plan/BALANCE-feel.md l.144 and l.176, work/CAMERA.md l.76). It measures and changes no value. The cure
// is the lords' builder's; WHICH lever is Brandon's to pick, asked by the lead, so THIS MARK HAS NO DATE. The
// owner of the cure takes the mark and the row out in the sha of the cure.
//
// ADDED (Dec 10, 2026, the floors' builder, on agent/floors_builder-lent over main 57b00891, by the rule above, TO
// ADD A SKIP, with the tools builder's yes of 8:36 AM MT and in the sha of its test): 1 place new, an `it.fails`
// of tests/world/floors/playback-weapon-revealed.test.ts (the keeper's row O2690: the first revealing run
// played back from its own file ends on the plain results and does not say the weapon revealed,
// game-plan/GAME-PLAN-exact-rules.md l.71, E3; found by the capture's builder). The cure is the app builder's
// (src/app/core.ts, revealLoan). The owner of the cure takes the mark and the row out in the sha of the cure.
//
// ADDED (Dec 10, 2026, the floors' builder, on agent/floors_builder-lent over main 57b00891, by the rule above, TO
// ADD A SKIP, under the tools builder's standing yes of 8:36 AM MT and in the sha of its test): 1 place new, an
// `it.fails` of tests/world/floors/giant-chest-after-fall.test.ts (the lead's fb27 of 8:47 AM MT, ROW A, a fault
// of the first ten minutes found by the giants' painter, the keeper's row O2702: on the stored ride of land 1's first level the first
// giant's chest is in the picture from the step of his death, while his body is still drawn whole). The cure is
// the scene builder's (src/scenes/level/model.ts). The owner of the cure takes the mark and the row out in the
// sha of the cure.
//
// ADDED (Dec 10, 2026, the team of Land 3, on the join of trial t64, 932aadc7, by the lead's ruling lb66 and his
// rule R47): 1 place new, an `it.fails` of tests/lands/la3/level.ts, EXPECTED FAIL D6 (the helpers of a fight:
// a Warlord's call tells an entry mark under a solid of the field on the ring's wall and the guard is born at
// the free place beside it; a fault that lay asleep, met by the rides of levels 4, 6 and 10 once the weapons'
// head of that trial moved them). One place, three tests: the name is made for each level it stands on. The
// cure is the boss roles builder's (src/sim/boss/warlord.ts, entryMarks), who takes the mark and the row out in
// the sha of the cure.
//
// ROUND T64 (Dec 10, 2026, by the bodies' builder on the lead's order of 12:15 PM MT, lb69 (5)): 1 place new, an
// `it.fails` of tests/world/bodies/big/tops-every-part.test.ts, the Fox Plunder-Rider's clause (the keeper's row
// O2764): src/world/bodies/big/tops.json stands on older frames in two values no player sees. The cure, the file
// as its tool writes it, leads the round after and takes the mark and the row out.
//
// ADDED (Dec 10, 2026, the boss builder, with form B of the lock of a Runner's ring, work/OWED.md row O2683, by
// the lead's rule R47 and his bb46 of 3:38 PM MT): 1 place new, an `it.fails` of
// tests/sim/boss/runner-both-gates-blind (floor reader 3's file, lent by name), written once in a loop over the
// two Bridge places of the floors' builder (LA2.5 and LA3.5): the knight stands by the Bridge's wall, so one
// gate is blind at every spot in reach, and the other is free only at a spot with a pocket more for the knight,
// which addendum 007's order does not buy. The mark and the row go out in the sha of a cure the lead rules.
// GONE (Dec 10, 2026, the boss builder, by the lead's bb59 of 10:39 PM MT, his working pick on O2683: there
// the two gates lie left and right): the mark and the row are out, and the two places are plain tests.
//
// ADDED (Dec 10, 2026, the contract builder, on agent/contract-committed over 469b0d2d, by the rule above, TO ADD
// A SKIP): 2 places new, two `it.fails` of tests/sim/integration/fuse-ride.test.ts, both a fault of the Siege
// Sapper's hand on the real loop, mailed to the lead and to the enemies' builder; their row of work/OWED.md is
// the keeper's to write, so `lifts` is UNKNOWN until it has a number. FAIL_APART: a push moves a Sapper in its
// fuse off its ring, and at the blast the wave is hit about the body's place while the beat and the ring that
// hurts the knight lie where the fuse was lit (src/sim/enemies/sapper.ts l.203 to l.207). FAIL_FIRST: a Sapper
// the knight felled on a step a blast's hit did not fell it waits a link's delay (the same file, `died`,
// l.259). Whoever cures one takes its mark and its row out in the sha of the cure.
// (Dec 10, 2026, 11:57 PM MT, the keeper's mail: their rows are O2991, FAIL_APART, and O2992, FAIL_FIRST, the
// owner of both the enemies' builder by the lead's pm238 (g); `lifts` is set to them.)
// TAKEN OUT (Dec 11, 2026, the enemies' builder, in the sha of the cure of both, src/sim/enemies/sapper.ts, by the
// lead's ruling en54 of Dec 10, 11:56 PM MT, "turning his two rows of the skips list as you go"): the two rows
// of tests/sim/integration/fuse-ride.test.ts, FAIL_APART (O2991; `planted`: no push moves a Sapper in its fuse) and
// FAIL_FIRST (O2992; `blastBodies`: a blast that does not fell a Sapper leaves it no tick). Both clauses are plain now.
// TAKEN OUT (Dec 11, 2026, the enemies' builder, by R47 and R53, on the join of the contract builder's line with
// b00cf515, the head that holds the cures): the three rows of tests/sim/integration/freeze-hold-ride.test.ts ((a),
// `separate`; (b), the strike of a card; the body of an event, `holdGap`; the lead's ct65 and ct69) and the row of
// tests/sim/integration/shield-shove-ride.test.ts (O2718, the Shield Shove's cap). Each mark reported "Expect test
// to fail" on that join; the four clauses are plain now.
//
// ADDED (Dec 11, 2026, the contract builder, on agent/contract-rides-b00cf over e508bb28, by the rule above, TO ADD
// A SKIP): 2 places new, two `it.fails` of tests/sim/integration/crow-sweep-ride.test.ts, both a fault of the
// Carrion Crow-Swarm's hand on the real loop against the contract's E15 of a body's act ("`until` the tick it
// ends", src/sim/contract/types.ts, EnemyAct), mailed to the lead and to the enemies' builder; their row of
// work/OWED.md is the keeper's to write, so `lifts` is UNKNOWN until it has a number. FAIL_TELL: a crow's tell
// names the step its band goes live as its end and its strike begins on the band's launch, steps before
// (src/sim/enemies/crow.ts, `think`, the tell's `k.until = band.liveAt`). FAIL_PAST: after its band's last step
// a crow's recovery goes on naming that step as its end, a step already past (the same hand: no `until` is
// written where the recovery begins). Whoever cures one takes its mark and its row out in the sha of the cure.
// (Dec 11, 2026, 2:36 AM MT, the keeper's mail: their rows are O3046, FAIL_TELL, and O3047, FAIL_PAST, the
// owner of both the enemies' builder; `lifts` is set to them.)
// TAKEN OUT (Dec 11, 2026, the contract builder, by the rule above, TO LIFT ONE, on the join of
// agent/contract-rides-b00cf with the enemies' builder's agent/enemies-sapper f47b09c7, the head that holds the
// cure of both, b8134773, src/sim/enemies/crow.ts): those two marks and their two rows. The two clauses are
// plain now (TELL_ENDS, NONE_PAST) and pass on that join.
//
// ADDED (Dec 11, 2026, floor reader 8, on agent/floor_reader_8-o3029 over main caf5e0f3, by the keeper's row
// O3029 and the lead's bb64): 3 places new in tests/sim/boss/middle-boss-fall-no-hand.test.ts: two `it.fails`
// (no hand opens on a tick of a middle boss's fall; a level earned in it opens its hand on the tick the fall
// ends) and the `describe.skipIf` that bounds them to the stored rides of this tree's data set. Three places,
// twelve tests: each stands once for each of the four rides. The cure is the bosses' builder's with the loop's
// one line by the contract's builder; it turns the two marks to `it` and takes their rows out.
//
// CURED (Dec 11, 2026, the bosses' builder, on agent/boss_builder-o2979, rows O2979 and O3029): 3 places out,
// each an `it.fails` turned to `it` with its cure in the same head: the one of
// tests/sim/boss/middle-boss-payment-flies.test.ts and the two of tests/sim/boss/middle-boss-fall-no-hand.test.ts.
// The two `describe.skipIf` rows of those files stay.
//
// ADDED (Dec 11, 2026, floor reader 8, on agent/floor_reader_8-o2870 over the scaffold builder's 249cff96, by the
// lead's fr8r191 and fr8r192 and the keeper's rows O2870 and O3033): 2 places new. (1) The `it.fails` of
// tests/app/old-tab-pause.test.ts, row O2870, the Pause of a page that lost the profile to another page: LEAVE
// opens the Leave prompt and End the run before it reaches Main; the cure is the scaffold builder's. (2) The
// `it.fails` of tests/app/banner-over-frame.test.ts, row O3033: the save banner's plate meets the frame of the
// Pause's panel, under the storage that refuses and on the page that lost the profile; the cure is the app
// builder's, with row O3019 (the room under the banner is owed by the composer of the panel, the lead's sb43).
// Two places, twelve tests: each name is made for the four windows, the second for the two troubles too. Each
// owner takes his mark and its row out in the sha of his cure.
// (3) By the keeper's row O3034 and the scaffold builder's pick (the lead's fr8r192 (2)): 1 place more, the
// `it.fails` (d) of tests/app/old-tab-pause.test.ts: the key legend still draws the pair of the key that resumes
// under a RESUME that takes no press. One test: the name is made for the windows that have their own keyboard,
// and the computer is the one. The cure is the scaffold builder's.
// (4) By the keeper's row O3042 (a find of row O3033): 1 place more, the `it.fails` of
// tests/app/banner-over-victory-frame.test.ts: the save banner's plate meets the frame of the Victory's panel,
// under the same two troubles. Eight tests: the name is made for the four windows and the two troubles. The
// cure is the app builder's, beside row O3033.
//
// ADDED (Dec 11, 2026, the boss roles builder, with lot 3 of the keeper's row O2975, by the lead's rule R47):
// 1 place new, an `it.fails` of tests/sim/boss/stronger-form-lands-ride.test.ts, EXPECTED FAIL D7: in Land 7
// the stronger Horse-Thief's shadow stretches twice in one loop where its added attack gives way to its
// plain one (LA7-gloaming-glade.md l.193, l.194; src/sim/boss/runner-la7.ts, the scaffold builder's). Nothing
// of src/ moves in this head; the owner of the cure takes the mark and the row out in the sha of the cure.
// TAKEN OUT (Dec 11, 2026, the boss roles builder, by the lead's order br191 of 1:37 AM MT): the cure is the
// scaffold builder's b5dfa70a7, held by his 249cff96, merged under this head; the mark is turned to a plain
// test and the row is gone in the one commit over that merge. 1 place and 1 row fewer.
//
// ADDED (Dec 11, 2026, the boss roles builder, by the lead's order br189 of 12:27 AM MT and the keeper's row
// O3010): 1 place new, an `it.fails` of tests/sim/boss/warlord-la2-guards-face.test.ts, EXPECTED FAIL D8: no
// file writes the facing of the Wolfmother Thane's guards at their entry (LA2-blackwood-weald.md l.124). The
// owner of the cure takes the mark and the row out in the sha of the cure.
// LIFTED (Dec 11, 2026, the cards' and chests' builder, as the signature's owner, in the sha of the cure of
// src/sim/boss/warlord-la2.ts): that 1, the mark and the row both.
//
//
// LIFTED (Dec 11, 2026, 1:51 AM MT, the scaffold builder, in the sha of the cure of O2870 (c), src/app/core.ts
// `leftAtOnce`): the `it.fails` of (c) 2 of tests/app/old-tab-pause.test.ts is a plain test and its row is out:
// LEAVE on the Pause of the page that lost the profile leaves at once to the read-only Main. One place, four
// tests. The place of (b) stays, the app builder's.
//
// LIFTED (Dec 11, 2026, 2:10 AM MT, the scaffold builder, in the sha of the cure of O3034, src/ui/compose.ts
// `shutPairs`, lines lent by the screens and app builder): the `it.fails` of (d) of
// tests/app/old-tab-pause.test.ts is a plain test and its row is out: the key legend's pair of a control the
// app refuses is not drawn. One place, one test.
//
// ADDED (Dec 11, 2026, floor reader 8, on agent/floor_reader_8-o3019 over the scaffold builder's 42bdfe3a, by
// the keeper's row O3019 and the app builder's yes of 12:42 AM MT): 2 places new, the two `it.fails` of
// tests/app/banner-over-head.test.ts (the save's banner lies over the head word of the Victory on both phones
// and of the Pause on the sideways phone, and over the prompt's crest in every window; the banner's law is
// ruled to stay, the lead's sb43). The first place is three tests, the second eight: the name is made for each
// screen and window it stands on. THE OWNER, by screens helper 2's own word (Dec 11, 2026, 12:46 AM MT): the
// tests of the Pause are his (the binders of the Pause and of the prompts' lines); for the Victory "G2 or G3,
// to be read on the red" (screens helper 2 or 3). The room under the banner takes the marks and the rows out.
//
// LIFTED (Dec 11, 2026, 5:43 AM MT, screens helper 2, in the sha of the cure of rows O3033 and O2870 (b) and of the
// Pause's half of O3019: the Pause under a trouble is laid from a file composed with the room under the banner,
// src/ui/binders/g2/banner-room.ts and pipeline/compose/banner_room.py; by floor reader 8's yes of 4:56 AM MT):
// the `it.fails` of tests/app/banner-over-frame.test.ts is a plain test and its row is out. One place, eight
// tests. Of tests/app/banner-over-head.test.ts the two places STAY, each for the Victory alone now (the first two
// tests, the second four): on the Pause both clauses are plain tests. The Victory's (and the place of
// tests/app/banner-over-victory-frame.test.ts, row O3042) are screens helper 2's next piece.
//
// LIFTED (Dec 11, 2026, screens helper 2, in the sha of the cure of row O3042 and of the Victory's half of O3019:
// the Victory and the Defeat under a trouble are laid from files composed with the room under the banner,
// src/ui/binders/g2/banner-room.ts `ROOMED`, pipeline/compose/moments/victory.py and defeat.py; by floor reader
// 8's yes of 12:20 PM MT): the two `it.fails` of tests/app/banner-over-head.test.ts and the one of
// tests/app/banner-over-victory-frame.test.ts are plain tests and their three rows are out. Three places,
// fourteen tests (two, four and eight).
//
// ADDED (Dec 11, 2026, the kit's builder, KIT 170, with the tools builder's yes of 8:51 PM MT): 3 places new, of
// tests/world/kit/ui_kit.lot_O1615.test.ts (the keeper's row O1615, a fault of the first ten minutes: the Title's
// rider hangs clear of the ground on the Main menu of both phones and the iPad). The expected fail is the row
// itself, on the painted still; its cure is a rule of the app's or the composer's, not the kit's, and takes the
// it.fails row out in its own commit. The two it.skip stand only where no browser is found on the host.
//
// TAKEN OUT (Dec 11, 2026, the enemies' builder, by R47 and R53 and the lead's en75 (1), on the join of the
// contract builder's 8cec5c74 with the head that holds the cure of row O2253, 7f986ea2, src/sim/enemies/index.ts,
// a pack's sides by the count of its own arrivals): the row of tests/sim/integration/flanker-sides-ride.test.ts
// (l.125, "alternating members by arrival order"). Both marks reported "Expect test to fail" on that join; the
// clause is plain now, its words the contract builder's.
// (Dec 12, 2026, the contract builder, on the enemies' builder's yes of 5:48 PM MT: laid here word for word from
// his 92312eb6, in the join of 2dbc0ff6 with main 02dfdff0, where his cure meets the mark and the row main held.)
//
// TAKEN OUT (Dec 11, 2026, the kit's builder, KIT 171, with the tools builder's yes of 9:37 PM MT): the `it.fails`
// of tests/world/kit/ui_kit.lot_O1615.test.ts is a plain test and its row is out. Main holds the pin of the rider
// to the painting (d550e7fd), and the test's rule now tells a rider covered on his pin from a hanging one (the
// lead's kt82): no cell hangs. The file's two it.skip stay, the second under its new name; they stand only where
// no browser is found on the host. One place less, one test more that is ridden.
//
// This file is the runner's TypeScript and plain JavaScript at once, because the tool reads it as the second:
// one `export const KEPT = [...]`, no import and no type.
//
// ADDED (Dec 10, 2026, the capture's builder, with the clip's cap 377a3213 over main 57b00891, by the rule above, TO ADD
// A SKIP; the rows were left out of that hand-in and found by the landing builder at his dry cut, 4:06 PM MT): 3
// places new, the three tests of the cap in tests/capture/clip-encode (under a limit, far above it, as large as
// it), each ridden wherever the encoder is found, as the six beside them.
// ADDED (Dec 10, 2026, the bosses' builder, on agent/boss_builder-sixth over the fifth round's join aab567c1, by
// the rule above, TO ADD A SKIP, and the lead's ruling bb54 of 9:05 PM MT): 1 place new, the fails EXPECTED FAIL
// O2941 of tests/app/muster-line-chevron.test.ts: the two sides of the stronger Warlord's Muster Line show no
// entry chevron where their mark begins off the screen (BALANCE-feel.md l.105). The cure is the app's builder's,
// in src/ui/lane-entry.ts; lifted with it.
//
// ADDED (Dec 10, 2026, the capture's builder, with row O2013 over main caf5e0f3, by the rule above, TO ADD A SKIP): 1
// place new, the one of tests/capture/not-judged.setup.ts: every case of a test file that reads a stored ride is
// skipped with the words NOT JUDGED and its reason where a file of the data set is other bytes on disk than the
// MANIFEST names (the lead's cap59; never on the MANIFEST's own data).
//
// TAKEN OUT (Dec 10, 2026, the boss roles builder as the team of Land 3, over the join of the fifth round,
// afdbda1a with aab567c1, by R47, R53 and the lead's br175 and br182): the place of Land 3's D6 (tests/lands/la3/level.ts, the
// helpers of a fight), its mark and its row. The cure is ea3ee94d (src/sim/boss/warlord.ts, entryMarks), which
// that join holds; on it the expected fail was red on the three levels it stood on.
//
// ADDED (Dec 12, 2026, the knight's painter, with the keeper's LOT RU on agent/fx-outrider over 8e139a87, by the
// rule above, TO ADD A SKIP): 4 places new, all of tests/world/rider/plinth-owed.test.ts and all marked to fail:
// what the knight on the Loadout's plinth lacks until Brandon's word on the look sample (work/OWED.md rows O1568
// and O1570: the shade under each hoof in no pack, his left side not painted and in no pack, the turn's other
// stops without a picture). Written by hand in the tool's form; the owner is the painter himself.
// ADDED (Dec 12, 2026, the knight's painter, on agent/fx-outrider over 337c6ebc, by the same rule): 1 place new
// of the same file, marked to fail: row O1569, on the plinth he holds the lance whatever starter is chosen.
// ADDED (Dec 12, 2026, the knight's painter, on agent/fx-outrider over 16608a14, by the same rule): 1 place new,
// of tests/world/rider/vane-keys-owed.test.ts, marked to fail: row O1565 (2), the keys Castellan Vane's cards name
// and his part does not hold.
// ADDED (Dec 12, 2026, the knight's painter, on agent/fx-outrider over 605baeea, by the same rule): 1 place new,
// of the same file, marked to fail: row O1565 (5), the tells of Castellan Vane whose keys are of more than one sheet.
//
// LIFTED (Dec 12, 2026, 12:32 AM MT, the screens' app builder, the owner of the cure, on agent/screens-join-8 over
// 8fcf9460, by the list's own word "the owner of the cure takes the mark and the row out" and the keeper's word
// of 12:28 AM MT): the `it.fails` of tests/world/floors/playback-weapon-revealed.test.ts (row O2690) and its
// row. The cure is c9024708 (src/app/core.ts), which that head holds beside main e6621f0f; on it the expected
// fail was red ("Expect test to fail"), MEASURED. The mark should have gone in the sha of the cure and did not.
//
// ADDED (Dec 12, 2026, the lords' builder, on agent/lords-o3326-flags over the cut of the eighth 13e37adf, by the
// rule above, TO ADD A SKIP, and the lead's ruling ld203 of 4:04 AM MT): 3 places new, the fails EXPECTED FAIL
// O3326 of tests/lands/la5/boss-cards-ride-1.test.ts (one) and boss-cards-ride-2.test.ts (two). On this landing
// the test rider stands on a food the field leaves lying to a knight who misses no health (row O1949) and chases
// no sled: the ride takes no fifth of the Draugr Sled-Robber's health in either form, and the stronger sled plays
// no Runner Fishtail. The cure is the riders' builder's (bots/policy.ts), ordered for the landing after this
// one; no clause is bent, and each flag turns red by itself on that mend. Each place stands for one test.
// LIFTED (Dec 12, 2026, the lords' builder, by the lead's words ld208 and ld209, on his one head over the boss
// roles' builder's joined head 3182a8bf): those 3. The riders' builder's mend (5403845b, bots/policy.ts) is under
// this head, the test rider stands on the food no more, and the three clauses are plain tests again: their marks
// are out of boss-cards-ride-1.test.ts and boss-cards-ride-2.test.ts and their rows are out of this list.
//
// ADDED (Dec 12, 2026, 4:28 AM MT, the boss roles builder, on agent/boss-2-rows over f9abfc1c, by the keeper's
// row O3332 and the lead's rule R47, by the rule above, TO ADD A SKIP): 1 place new, the `it.fails` EXPECTED
// FAIL O3332 of tests/sim/boss/entry-key-sounds-ride.test.ts. The one place stands for 15 tests, a sound a
// test: the sounds the plan's map writes at an entry key of a role's card (game-plan/sound/coverage.tsv;
// SOUND.md l.150) that the real loop asks at another moment than the key or not in the entry at all. They are
// named in the file's list OWED; the owner of a cure takes the sound's name out of OWED in the sha of the cure,
// and the mark and this row go with the last of them.
//
// LIFTED (Dec 12, 2026, the rider and field's builder, the owner of the row, on agent/riders-haunch over the join
// 47e0590e of the eighth's main 02dfdff0, by the lead's rb36 of Dec 12, 2026, "the mark and the row are yours to
// take out with the table made anew", and the row's own word): the `it.fails` EXPECTED FAIL O1370 of
// tests/bots/table-data.test.ts and its row. The cure is the table itself: bots/out/LA1.1.md is made anew in this
// sha and its head names the data set of the tree it is committed in. The test file is laid back to the bytes the
// cut of the eighth 13e37adf held (blob b44f9392), one test of two expects as before the lead's ct118; no expect
// is touched.
//
// LIFTED (Dec 12, 2026, the rider and field's builder, in the same sha, by the lead's rb40 of 12:41 PM MT and the
// sample mapper's yes of 12:42 PM MT, the owner of the mark): the `it.fails` EXPECTED FAIL O3326 of
// tests/lands/look/weapon-shapes-under-the-knight-in-ten-minutes.test.ts, its helper and its row. The cure is
// the mend of the test rider (bots/policy.ts, 5403845b), which this head holds: on the join 47e0590e the expected
// fail was red ("Expect test to fail", 1 failed and 19 passed of 20), MEASURED at 12:53 PM MT, the fusion being
// met. The test file is laid back to the bytes the cut of the eighth 13e37adf held (blob 8ec114c5); no expect is
// touched. The three flags of O3326 of tests/lands/la5 are the lords' builder's and go out in his own head.
//
// HELD TO THE LIST OF ROWS (Dec 12, 2026, the tools' builder, over main 02dfdff0, the keeper's pick 1333 of
// 10:30 AM MT; the rows are those of work/OWED.md at its rev 311, 62ec0e2a on agent/phase2-map, each read at its
// own words and not at its number alone). 12 rows name now the row they lift on:
//   tests/sim/integration/freeze-hold-ride.test.ts, two: O2778 (the lead's ct65, a frozen body parted by the
//     crowd) and O2816 (his ct69, holdGap), which this list called "not yet numbered"; O2791, the third row of
//     those rulings, is a clause of that file that is a plain test and has no row here;
//   tests/ui/binders/wallet-room.test.ts and wallet-room-others.test.ts: O3360, the grown pill of the wallet
//     (O69, which the second names, is closed); tests/ui/binders/words-with-gold.test.ts: O2284;
//   tests/sim/boss/giant-last-resort.test.ts: O1980; runner.test.ts, the escape bar's ticks: O1441;
//     skylord-la7.test.ts: O338; warlord.test.ts, the hasted guard: O113;
//   tests/sim/rider/way-out-door.test.ts: O447; tests/ui/binders/hud-figures.test.ts: O2283;
//     results-figures.test.ts: O1688.
// A row is written only where ONE open row is plainly the cause of the place; every other UNKNOWN stays, and its
// line went to the keeper for a row or for the lead. `owner` is moved in no row.
// ADDED, 1 place new, which the tool did not see and sees now: `now.ctx.skip(why);` of
// tests/capture/not-judged.setup.ts, the second skip of that file, called on a name reached through another
// (tools/skips.mjs, the second search of skipsIn; tests/tools/skips.test.ts was red on it first). It is the
// capture's builder's as its sibling is, by the folder: READ, not asked of him.
//
// ADDED (Dec 12, 2026, the riders' builder, over 94079a64, by the lead's mp234 (6) of 11:05 PM MT, "a test in
// tests/bots that asks the committed table for yes on every row", and his ruling mp236 of 11:26 PM MT): the
// `it.fails` EXPECTED FAIL O3521 of tests/bots/levels-caps-yes.test.ts, one place for one test of seven: the line
// cap_phone of bots/out/levels.md says FAIL. The ruling: as built stands, the fault is of the table's own question;
// the riders' builder writes the question anew and the table is made anew at the one renewal, where the flag
// turns red by itself.
//
// ADDED (Dec 13, 2026, the boss builder, over the tip of the cut of the tenth b4e866c4, by the lead's rulings
// lb246 (3) of 9:39 AM MT and lb247 (3) of 9:44 AM MT, and by the rule above, TO ADD A SKIP): 2 places new, two
// clauses (C) written red on purpose with no cure in the cut, marked and not skipped, no expect weakened:
// the `it.fails` EXPECTED FAIL O3344 of tests/sim/boss/gargoyle-hound-chain-at-entry-key.test.ts, one test (the
// Giant Gargoyle Hound's chain at its entry key: the cure is owed after the tenth, the data's line and then the
// frame's); and the `it.fails` EXPECTED FAIL O3477 of tests/sim/boss/entry-prop-sounds-of-three.test.ts, one
// place for one test, THE RELIQUARY HART'S CARD ALONE of the three (its plain form: the lead's pick, the straps
// sound at entry key 2 in both forms; the sender of row O3543 says them for the stronger form alone). The
// Quarrelmaster's and the Arbiter's cards of that file carry NO mark and no row: they are plain tests, red until
// the three senders of O3543 are laid in the round.
//
// ADDED (Dec 14, 2026, the capture's builder, over the walls head 6ef85d3c of the renewal of the stored rides, by
// the lead's ruling lb286 (3) of 4:11 AM MT, FLAGGED, NOT BENT, and by the rule above, TO ADD A SKIP): 3 places
// new, the three `it.fails` EXPECTED FAIL O3877 of tests/world/rider/tell-after.test.ts, three cases of twenty,
// no expect weakened and no clause taken out: the regular form's "each ride the record names is held by its
// sha256" (its one ride was stored anew and has other bytes under the name it had), and the tougher form's
// "every stored ride of the picks lies in the tree" and the same case of the sha256 (of its five rides one is
// gone for good and four have other bytes). The cure is the knight painter's and not on the road of the tenth:
// both sheets and both records made anew on the landed main; each flag turns red by itself that day. The rows
// name him as the owner by that ruling: READ from it, not asked of him.
//
// ADDED (Dec 14, 2026, the capture's builder, over the list head 445f6058 of the renewal of the stored rides, by
// the lead's rulings lb287 (2) and (3) of 4:42 AM MT and lb288 of 4:47 AM MT, FLAGGED, NOT BENT, and by the rule
// above, TO ADD A SKIP): 1 place new, the `it.fails` EXPECTED FAIL O3885 of tests/scenes/level/bar-eases.test.ts,
// one case of five, no expect weakened and no clause taken out: the case of the stored ride
// replays/la1-1-all-seed-0.json, whose ask "the ride holds a hit that landed inside a pose of the count or more"
// finds none on the ride stored anew. The same case is green on the ride of the old bytes at the tip of the cut,
// one src on both (the control of lb287 (1), the sandbox prober's, on the landing builder's seat). THE LOSS
// (lb288 (2)): until the cure no stored ride holds that ask; what else holds the bar at such a hit is not read
// and is claimed by no one. The cure is not on the road of the tenth: the pick of the ride for that ask made
// anew on the landed main; the flag turns red by itself the day its body passes again. The row names the scene
// builder as the owner by the keeper's line of 4:43 AM MT and lb287 (3): READ from them, not asked of him.
export const KEPT = [
  { file: 'tests/app/banner-grounds.test.ts', how: 'it.fails', name: '${window}: on Main "${words(SAYS.storage!)}" stands with its two offers (kept), and on every screen Main opens', owner: 'scaffold_builder', lifts: 'the lead\'s ruling of the fork of save fault 2b (game-plan/LEAD-RULINGS.md l.447, rule BN): the cure that follows it turns the test and takes this row out' },
  { file: 'tests/app/banner-grounds.test.ts', how: 'it.fails', name: '${window}: on Main "${words(SAYS.other_tab!)}" stands with "${words(TAKE_OVER)}" (kept), and on every screen Main opens there', owner: 'scaffold_builder', lifts: 'the lead\'s ruling of the fork of save fault 2b (game-plan/LEAD-RULINGS.md l.447, rule BN): the cure that follows it turns the test and takes this row out' },
  { file: 'tests/app/first-hand-lesson-windows.test.ts', how: 'it.fails', name: 'EXPECTED FAIL O2673 (${no}. ${cell}: ${owed}): ${title}', owner: 'screens_app_builder', lifts: 'O2747 of the mappers\' list (KNOWN-ITEMS l.89 cannot hold by the shift alone: the cells the shift of O2673 cannot hold; the lead\'s ruling of Dec 10, 2026, 11:08 AM MT): a cell is lifted when the hand\'s composing gives the room (the composing of level_up.py carried into the build, not ordered) or when the planning carries a file that holds the plate (teach_second_hand_* with a tools\' plate); its name then goes out of OWED in the test, and this row with the last of them' },
  { file: 'tests/app/hand-moment/stage.test.ts', how: 'it.todo', name: 'the words\\\' own box of the built screen, read off the layouts of addendum 037 rule 8 in the four windows at Text 100 and 150: they do not exist yet (the cards\\\' face waits for Brandon\\\'s letter)', owner: 'screens_app_builder', lifts: 'UNKNOWN' },
  { file: 'tests/app/locked-seal-focus.test.ts', how: 'it.fails', name: 'OWED 3 (row O3099), ${window}: a pointer\'s press of a locked seal, the pointer having led all the way or the keys having led to the Land view: the focus the keys take up stands on that seal', owner: 'screens_app_builder', lifts: 'O3099 (the pointer: a press by a pointer does not move the focus; src/app/inputs/intents.ts `Focus.press` or src/app/game.ts, the owner\'s to choose)' },
  { file: 'tests/app/muster-line-chevron.test.ts', how: 'it.fails', name: 'EXPECTED FAIL O2941 (the lead\'s ruling bb54 of Dec 10, 2026, 9:05 PM MT; the cure is the app\'s builder\'s, in src/ui/lane-entry.ts): BALANCE-feel.md l.105, "every off-screen attack MUST paint an always-on HUD-safe attack-entry chevron ... for the full tell duration": on every tick of its tell on which such a lane\'s rectangle begins off the screen, the chevron stands where that rectangle\'s line comes in, and is laid', owner: 'boss_builder', lifts: 'O2941 of the mappers\' list: the cure is the app\'s builder\'s, in src/ui/lane-entry.ts (the lead\'s ruling bb54)' },
  { file: 'tests/bots/levels-caps-yes.test.ts', how: 'it.fails', name: 'EXPECTED FAIL O3521 (the rest of the field stands over the ordinary cap after the last body of an event dies; the lead\'s ruling mp236 of Dec 12, 2026: as built stands, and the table\'s question is the riders\' builder\'s to write anew): ${title}', owner: 'riders_builder', lifts: 'O3521 of the mappers\' list (the lead\'s ruling mp236 of Dec 12, 2026, 11:26 PM MT: the question of bots/levels-ride.ts is written anew by the riders\' builder and bots/out/levels.md is made anew at the one renewal): the flag turns red by itself on that table, and the mark and this row go out in that sha' },
  { file: 'tests/capture/clip-encode.test.ts', how: 'it.skipIf', name: 'is the clip the encoder makes of the same pictures from a folder, byte for byte, with even sides and with odd', owner: 'capture_replay_builder', lifts: 'UNKNOWN' },
  { file: 'tests/capture/clip-encode.test.ts', how: 'it.skipIf', name: 'keeps no picture on the disk unless a folder is named, and then each as it was given, under the names the folder had before', owner: 'capture_replay_builder', lifts: 'UNKNOWN' },
  { file: 'tests/capture/clip-encode.test.ts', how: 'it.skipIf', name: 'asks for one picture at a time, the next only when the one before is with the encoder', owner: 'capture_replay_builder', lifts: 'UNKNOWN' },
  { file: 'tests/capture/clip-encode.test.ts', how: 'it.skipIf', name: 'leaves no half clip when a picture cannot be drawn, and says what the drawing said', owner: 'capture_replay_builder', lifts: 'UNKNOWN' },
  { file: 'tests/capture/clip-encode.test.ts', how: 'it.skipIf', name: 'leaves no half clip when the encoder refuses the pictures, and says so with the encoder\\\'s words', owner: 'capture_replay_builder', lifts: 'UNKNOWN' },
  { file: 'tests/capture/clip-encode.test.ts', how: 'it.skipIf', name: 'refuses a clip of no picture before the encoder is started', owner: 'capture_replay_builder', lifts: 'UNKNOWN' },
  { file: 'tests/capture/clip-encode.test.ts', how: 'it.skipIf', name: 'stays under a limit of a half and of a quarter of what the quality word alone gives, with every picture in it', owner: 'capture_replay_builder', lifts: 'none: a host with no encoder (ffmpeg, tools/views.mjs, encoderFound) cannot make a clip; it is ridden wherever the encoder is found' },
  { file: 'tests/capture/clip-encode.test.ts', how: 'it.skipIf', name: 'shows the pictures of before, picture for picture, where the limit lies far above it', owner: 'capture_replay_builder', lifts: 'none: a host with no encoder (ffmpeg, tools/views.mjs, encoderFound) cannot make a clip; it is ridden wherever the encoder is found' },
  { file: 'tests/capture/clip-encode.test.ts', how: 'it.skipIf', name: 'refuses by name a clip that is as large as its limit all the same, and leaves no file', owner: 'capture_replay_builder', lifts: 'none: a host with no encoder (ffmpeg, tools/views.mjs, encoderFound) cannot make a clip; it is ridden wherever the encoder is found' },
  { file: 'tests/capture/clip-encode.test.ts', how: 'it.skipIf', name: 'is one file, byte for byte, under a limit that bites', owner: 'capture_replay_builder', lifts: 'none: a host with no encoder (ffmpeg, tools/views.mjs, encoderFound) cannot make a clip; it is ridden wherever the encoder is found' },
  { file: 'tests/capture/clip-held.test.ts', how: 'it.skipIf', name: 'holds as many pictures as the source gave before its end, the held ones with them, and plays as long', owner: 'capture_replay_builder', lifts: 'UNKNOWN' },
  { file: 'tests/capture/not-judged.setup.ts', how: 'ctx.skip', name: 'ctx.skip(reason);', owner: 'capture_replay_builder', lifts: 'none: it skips only where a file of the data set (src/data) is other bytes on disk than its MANIFEST names; it is ridden on the MANIFEST\\\'s own data, which is every hand-in\\\'s' },
  { file: 'tests/capture/not-judged.setup.ts', how: 'now.ctx.skip', name: 'now.ctx.skip(why);', owner: 'capture_replay_builder', lifts: 'none: the same skip as the row above, at the reading of a stored ride: it skips only where a file of the data set (src/data) is other bytes on disk than its MANIFEST names; it is ridden on the MANIFEST\'s own data, which is every hand-in\'s' },
  { file: 'tests/capture/road-land2.test.ts', how: 'describe.runIf', name: 'a player\\\'s own save reaches a run\\\'s start in the land after the first by his own road', owner: 'lords_builder', lifts: 'none: the whole road of a land by the rider with what the gold buys, a measure of twenty and more whole rides; it rides only when asked, by ROAD_LAND2=ride (the head of the file says so); the door into the land after is ridden always by the same file' },
  { file: 'tests/scenes/level/bar-eases.test.ts', how: 'it.fails', name: 'EXPECTED FAIL (lb287 of the lead, Dec 14, 2026, 4:42 AM MT, row O3885: at the renewal of the rides on the road of the tenth this ride was stored anew under the name it had, and the ride stored anew holds no hit on an elite inside a pose of the count or more; the pick of the ride for that ask is made anew on the landed main): on the stored ride replays/la1-1-all-seed-0.json of land 1, to its end: an elite\\\'s bar leaves its rest for no spell shorter than the ruling\\\'s count, never moves more in a step than the ease allows, and stands clear of a pose that reaches it for the count or more (a hit lands inside such a pose: true)', owner: 'scene_builder', lifts: 'O3885 of the mappers\' list (the keeper\'s line of Dec 14, 2026, 4:43 AM MT): the lead\'s lb287 of Dec 14, 2026, 4:42 AM MT (flagged, not bent): the pick of the ride for that ask made anew on the landed main, by the rule of its picks, so that the ride holds such a hit, for the round after the tenth; the flag and its row go out in that sha' },
  { file: 'tests/scenes/level/bar-eases.test.ts', how: 'it.skipIf', name: 'a measure: the poses at the bar\\\'s rest and the held steps of every elite on every stored ride', owner: 'scene_builder', lifts: 'UNKNOWN' },
  { file: 'tests/scenes/level/parts.test.ts', how: 'it.skipIf', name: 'finds every key the wired scene carries in the register', owner: 'scene_builder', lifts: 'UNKNOWN' },
  { file: 'tests/scenes/level/prop-sounds.test.ts', how: 'it.skipIf', name: 'leaves none of the sound\\\'s lines of the scene unsent', owner: 'scene_builder', lifts: 'UNKNOWN' },
  { file: 'tests/scenes/level/ring-spot.test.ts', how: 'it.runIf', name: 'in a warning in which the would-be spot jumps at a prop, the drawn ring moves between two ticks by no more than the knight\\\'s own move and the glide\\\'s step, lies on the boss\\\'s shown spot on every tick, and does not step at the lock', owner: 'scene_builder', lifts: 'UNKNOWN' },
  { file: 'tests/scenes/level/warning-seen.test.ts', how: 'it.runIf', name: 'MEASURED, written out: the four windows at the views asked, every card, four sides, four ways of riding', owner: 'scene_builder', lifts: 'UNKNOWN' },
  { file: 'tests/scenes/level/warning-seen.test.ts', how: 'it.runIf', name: 'MET ON THE STORED RIDES, written out: every mark of an elite, a named elite or a boss at the step it begins to hurt, as the ride was recorded', owner: 'scene_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/boss/entry-key-sounds-ride.test.ts', how: 'it.fails', name: 'EXPECTED FAIL O3332 (C) $card (land $land), `$sound`: $cue is asked once in the entry, on the first tick of entry key $key', owner: 'boss_roles_builder', lifts: 'row O3332 of the mappers\' list, the roles\' share (and row O3345 for the Hollow Herald\'s stilt step): the sounds of the file\'s list OWED (the file lists them), each asked on the first tick of the entry key the plan\'s map writes (the data\'s line of the cue with its key, then the role\'s sender); a name leaves OWED in the sha of its cure, the mark and this row with the last' },
  { file: 'tests/sim/boss/entry-prop-sounds-of-three.test.ts', how: 'it.fails', name: 'EXPECTED FAIL O3477, the plain form of the Reliquary Hart (lb247 (2) and (3) of the lead, Dec 13, 2026, 9:44 AM MT: the straps sound at entry key 2 in both forms; the sender of row O3543 says them for the stronger form alone, and the plain form waits for a second head of the roles builder after the tenth): (C) $cue, $head: its entry prop is asked once in the entry, on the first tick of Entry key $key', owner: 'boss_builder', lifts: 'row O3477 of the mappers\' list, for the plain form of the Reliquary Hart (the lead\'s lb247 (2), (3) and (6)): the sender of the straps says them at entry key 2 in the plain form too (a second head of the roles\' builder over his senders of row O3543, a failing test first, after the tenth); in that sha the mark and this row go out' },
  { file: 'tests/sim/boss/gargoyle-hound-chain-at-entry-key.test.ts', how: 'it.fails', name: 'EXPECTED FAIL O3344 (lb246 (3) and lb247 (3) of the lead, Dec 13, 2026: the cure waits for the round after the tenth, the key under the cue by its body in the data first, then one line of sayEntryKeys): (C) the chain: in every entry of the Hound the family\\\'s cue is asked once, on the first tick of the key the map writes, and on no other tick of the entry', owner: 'boss_builder', lifts: 'row O3344 of the mappers\' list (the lead\'s lb246 (3) and (6)): the data\'s line of the key under the family\'s cue by its body (the data\'s builder\'s), then the line of sayEntryKeys that says the chain on that key (the boss builder\'s), after the tenth; in the sha of that line the mark and this row go out' },
  { file: 'tests/sim/boss/giant-added-in-range.test.ts', how: 'describe.runIf', name: 'MEASURE (GIANT_RANGE_RIDES=1): every fight of the data whose added move has a range, each seed of the bed, on the real loop', owner: 'boss_builder', lifts: 'none: a measure and no rule; it rides only when asked, by GIANT_RANGE_RIDES=1 (the head of the file says so)' },
  { file: 'tests/sim/boss/giant-last-resort.test.ts', how: 'it.todo', name: 'pinned with a lane shorter than one tick of the lunge, it still attacks the knight who stands still', owner: 'boss_builder', lifts: 'O1980 of work/OWED.md: a giant pinned with a lane shorter than one tick of its lunge and a knight who stands still (not owed for Land 1, by the lead\'s ruling the row names)' },
  { file: 'tests/sim/boss/giant-no-room.measure.test.ts', how: 'describe.skipIf', name: 'MEASURE: the places of knight and giant that leave a refused giant no room to back off, land 1', owner: 'boss_builder', lifts: 'none: a measure and no rule; it rides only when asked, by GIANT_NO_ROOM=1 (the head of the file says so)' },
  { file: 'tests/sim/boss/giant-no-room.measure.test.ts', how: 'it.skipIf', name: '${w.what} of ${w.level} fight ${w.fight} (${w.shape})', owner: 'boss_builder', lifts: 'none: under the measure above; a fight whose giant has no plain attack that is a lunge is not measured' },
  { file: 'tests/sim/boss/land-rule-stored.test.ts', how: 'describe.skipIf', name: 'MEASURE: a made ride of every level whose giant carries its land\\\'s rule at the door, and what the door was asked and answered', owner: 'boss_builder', lifts: 'none: a measure and no rule; it rides only when asked, by LAND_RULE_RIDES=1 (the head of the file says so)' },
  { file: 'tests/sim/boss/land-rule-stored.test.ts', how: 'it.skipIf', name: '${s.name}, which starts in a level with such a giant, played anew: nothing of the watch is broken, and where the giant\'s fight stood the door was asked in it', owner: 'boss_builder', lifts: 'none: a stored ride of another data set than the tree\\\'s is skipped by name until the capture builder records it anew (tests/sim/boss/word-watch.ts, ofThisDataSet)' },
  { file: 'tests/sim/boss/lords/live-shape.measure.test.ts', how: 'describe.runIf', name: 'a measure: what every lord\\\'s danger hazard is told with, hurts with and prints', owner: 'lords_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/boss/lords/lord-ride-by-play.test.ts', how: 'it.runIf', name: 'the figures of LORD 39\'s mail for ${MAILED.window}: the block ${MAILED.blockPct} per cent, clear ${MAILED.clearL} L, need ${MAILED.need} against the cap boss_camera_max_zoom_out, the ring fitting only under a strip of ${MAILED.fitsUnderL} L or less', owner: 'lords_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/boss/lords/lord-ride-by-play.test.ts', how: 'it.runIf', name: 'clause (2), THE UPRIGHT PHONE\\\'S PHASE I (the probe\\\'s ticks 1202 and 1473 of LORD 39): his body in the band above the strip\\\'s foot, behind the clock and the block, in the window: the marker is laid at the top border at every such step, and there are such steps', owner: 'lords_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/boss/lords/lord-ride-by-play.test.ts', how: 'it.runIf', name: 'the strips, by play: the level begins under the strip of its first bar, the lord\\\'s is told by the app after the fight before his is off hand and the camera\\\'s way back (boss_camera_ease_s) is over, before his warning, and stands to the end', owner: 'lords_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/boss/lords/lord-ride-by-play.test.ts', how: 'it.runIf', name: 'clause (3), by play: the lord writes warning, fight, then for each gate a break of lord_phase_break_s at the gate\\\'s health into the next phase, and at the last phase\\\'s end a dying of lord_death_s at no health, then dead; the level is cleared', owner: 'lords_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/boss/lords/ride-suite.ts', how: 'it.skipIf', name: 'the helpers of the ride are the real ${helpers?.name ?? \'helpers\'} (waits for the body\'s behaviour, package D1)', owner: 'lords_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/boss/lords/section.test.ts', how: 'it.skipIf', name: 'land ${land}, ${section.name}: the built lord\'s helpers are the section\'s', owner: 'lords_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/boss/marks-in-window.measure.test.ts', how: 'describe.runIf', name: 'a measure: the warning marks of the bosses of the first land in the window under the top strip', owner: 'boss_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/boss/middle-boss-fall-no-hand.test.ts', how: 'describe.skipIf', name: 'row O3029 on ${RIDE}, played anew on the real loop', owner: 'floor_reader_8', lifts: 'none: a bound of the tree (each group rides where its stored ride of replays/ stands in the tree and is of this tree\'s data set; the lead\'s ruling of Dec 6, 2026, 9:24 AM MT: a ride of another data set is skipped by name)' },
  { file: 'tests/sim/boss/middle-boss-payment-flies.test.ts', how: 'describe.skipIf', name: 'row O2979 on ${RIDE}, played anew on the real loop', owner: 'floor_reader_8', lifts: 'none: a bound of the tree (the group rides where the row\'s stored ride replays/la1-1-all-seed-0.json stands in the tree and is of this tree\'s data set; the lead\'s ruling of Dec 6, 2026, 9:24 AM MT: a ride of another data set is skipped by name)' },
  { file: 'tests/sim/boss/quake-ticks.test.ts', how: 'describe.runIf', name: 'MEASURE (QUAKE_RIDES=1): the stored rides that hold a Quake', owner: 'boss_builder', lifts: 'none: a measure and no rule; it rides only when asked, by QUAKE_RIDES=1 (the head of the file says so)' },
  { file: 'tests/sim/boss/ring-locks-rides.test.ts', how: 'describe.skipIf', name: 'MEASURE: addendum 007, rule 9, the locks of real rides of land 1, every fight that is no lord\\\'s', owner: 'boss_builder', lifts: 'none: a measure and no rule; it rides only when asked, by RING_LOCK_RIDES=1 (the head of the file says so)' },
  { file: 'tests/sim/boss/ringshown.test.ts', how: 'it.runIf', name: 'const slides = it.runIf(RING_SLIDES_OFF_PROPS);', owner: 'boss_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/boss/ringshown.test.ts', how: 'it.runIf', name: 'const stays = it.runIf(!RING_SLIDES_OFF_PROPS);', owner: 'boss_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/boss/ringspot.test.ts', how: 'it.runIf', name: 'const slides = it.runIf(RING_SLIDES_OFF_PROPS);', owner: 'boss_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/boss/ringspot.test.ts', how: 'it.runIf', name: 'const stays = it.runIf(!RING_SLIDES_OFF_PROPS);', owner: 'boss_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/boss/role-corners.measure.test.ts', how: 'describe.skipIf', name: 'O790, a measure: the corners of a card\\\'s rectangle beside the STAND-IN, and W4\\\'s told sides beside the ring\\\'s wall', owner: 'boss_roles_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/boss/runner-chase.measure.test.ts', how: 'describe.runIf', name: 'a measure: the Runner before the plan\\\'s all-upgrades rider, as he rides and as he chases', owner: 'boss_roles_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/boss/runner-la6.test.ts', how: 'it.todo', name: 'by the plan\\\'s own numbers: tithe_rider.greed_coins (l.159 "at least three") and tithe_rider.greed_window_s (l.159 "within 2.0 s"), asked of the data agent; the tests above run on them from the data set that names them', owner: 'scaffold_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/boss/runner-wall-what.test.ts', how: 'it.skipIf', name: '5. ${s.name}, which starts in a level with a Runner\'s fight, played anew: every disc the role holds lies as a barrier with the word, no other barrier carries it, and each end of such a barrier is told with it', owner: 'boss_roles_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/boss/runner.test.ts', how: 'it.todo', name: 'the escape bar ticks "faster as the bar empties" (game-plan/sound/cues.tsv, the Runner\\\'s escape bar): the plan names no rate', owner: 'boss_roles_builder', lifts: 'O1441 of work/OWED.md: a rate for the escape bar\'s ticks, a number of the plan, Brandon\'s' },
  { file: 'tests/sim/boss/signs-b-helpers.ts', how: 'it.todo', name: 'if (unnamed(name)) it.todo(title);', owner: 'scaffold_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/boss/six-rides.test.ts', how: 'describe.skipIf', name: 'MEASURE: the seeds on from the bed\\\'s first whose giant\\\'s ring rule 2 slides (the scout of the six rides)', owner: 'boss_builder', lifts: 'none: a measure and no rule; it rides only when asked, by SIX_RIDES_SCOUT=n (the head of the file says so)' },
  { file: 'tests/sim/boss/six-rides.test.ts', how: 'describe.skipIf', name: 'MEASURE: addendum 007, rule 9, the six rides with rule 1 alone and with rules 1 and 2', owner: 'boss_builder', lifts: 'none: a measure and no rule; it rides only when asked, by SIX_RIDES=1 (the head of the file says so)' },
  { file: 'tests/sim/boss/skylord-block-what.test.ts', how: 'it.skipIf', name: '7. ${s.name}, which starts in a level with a Skylord\'s fight, played anew: every block the role holds lies as a barrier with the word, no other barrier carries it, and each end of such a barrier is told with it', owner: 'boss_roles_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/boss/skylord-la7.test.ts', how: 'it.todo', name: 'any mark inside the cloud is drawn on top of the haze (l.140): the picture\\\'s', owner: 'scaffold_builder', lifts: 'O338 of work/OWED.md: the order of the picture, a mark inside the cloud drawn on top of the haze, the scene\'s' },
  { file: 'tests/sim/boss/still-knight.test.ts', how: 'it.todo', name: 'the Runner and a knight who stands still: no bound on its time with no tell (ruled: he wins nothing by standing, the Runner leaves)', owner: 'boss_roles_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/boss/warlord-ride.test.ts', how: 'it.skipIf', name: 'the measure: ${form}, ${name}, from the level\'s start to its last fight', owner: 'boss_roles_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/boss/warlord.test.ts', how: 'it.todo', name: 'a hasted guard moves one speed step faster (l.502): the rally\\\'s link is the enemies\\\' own bag; the contract has no word by which a boss lays it (CONTRACT 3, E7 (a), words only)', owner: 'boss_roles_builder', lifts: 'O113 of work/OWED.md: a hasted guard moves one speed step faster; the rally\'s link is the enemies\' to read' },
  { file: 'tests/sim/cards/armoury.real.test.ts', how: 'it.skipIf', name: '${shown(id)}: picked, it takes a ${kind} slot at the card\'s rank and the world rides on with it', owner: 'cards_chests_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/cards/armoury.real.test.ts', how: 'it.skipIf', name: '${shown(id)}: the one legal pick of a full build, each hand shows it one rank higher; at rank_cap it is dealt no more and the hand is the fallbacks', owner: 'cards_chests_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/cards/armoury.real.test.ts', how: 'it.skipIf', name: '${shown(id)}: a chest gives it one rank a place, up to rank_cap, and gold for a place past it', owner: 'cards_chests_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/cards/armoury.real.test.ts', how: 'it.skipIf', name: '${shown(id)}: at rank_cap with ${relic} carried the next chest offers ${evolved}; Collect evolves it in its own slot, and it is no card and no rank target after', owner: 'cards_chests_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/cards/loan.real.test.ts', how: 'it.skipIf', name: '${shown(loan)}: picked from the first hand, it takes a weapon slot at the first rank in its base form, and the world rides on with it', owner: 'cards_chests_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/cards/told.test.ts', how: 'it.skipIf', name: 'a second weapon of an element already shown shows none; of an element at its ranked stage, none', owner: 'cards_chests_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/chests/fusions.real.test.ts', how: 'it.skipIf', name: '${name}: with ${parents.join(\' and \')} at rank_cap the chest offers it beside Not now; chosen, it takes the first place; Collect fuses, into the earlier parent slot, and both parents close', owner: 'cards_chests_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/chests/fusions.real.test.ts', how: 'it.skipIf', name: '${name}: Not now keeps every place for ranks and the recipe for a later chest; an evolved parent still counts; the choices stand in the weapons\' list order', owner: 'cards_chests_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/enemies/elites/glamour-pair.test.ts', how: 'describe.runIf', name: 'the pair: the Huntsman carries the land\\\'s Fae Glamour (ENEMIES-elites.md l.437 to l.441)', owner: 'elites_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/enemies/elites/glamour-pair.test.ts', how: 'describe.runIf', name: 'until the rule names him (src/sim/enemies/glamour.ts, its owner\\\'s list): the Spear-Vault is the plain rush', owner: 'elites_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/enemies/glamour-reservation.test.ts', how: 'it.fails', name: 'O559 OWED: through a Glamour step that a Freeze holds past StartGap no other body of the card begins a tell, and the true tell starts when the step ends (l.595, l.597)', owner: 'enemies_builder', lifts: 'O559' },
  { file: 'tests/sim/enemies/mark-none.test.ts', how: 'it.todo', name: 'ENEMIES-behaviours.md l.169: a body of the form giant with the Shield Shove lays the cone of l.169 as its mark, if a giant ever comes through bodyDef', owner: 'enemies_builder', lifts: 'none: no open row and no event of the contract lifts it; it turns into a test on a lead\'s order that gives a body of the form giant to the enemies\' module, spawned through enemies.spawn (the enemies builder\'s word by mail, Dec 6, 2026, 10:09 PM MT; today every giant is added and played by the boss\'s own kit)' },
  { file: 'tests/sim/integration/bed-every-level.test.ts', how: 'describe.runIf', name: 'O2, the bed over every level: one ride a level on the real loop, the contract held every tick, replay equal', owner: 'contract_builder', lifts: 'none: the rides of row O2 lie behind a switch by the lead\'s ruling ct108 (1) of Dec 11, 2026 (a level is ridden twice, minutes each); they ride only when asked, by BED_SWEEP=all, a list of lands or of levels (the head of the file says so)' },
  { file: 'tests/sim/integration/fight.ts', how: 'it.runIf', name: 'addendum 005: the rider reaches the fight and meets more than one opening', owner: 'contract_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/integration/fight.ts', how: 'it.runIf', name: 'addendum 005: never more helpers stand at once than the cap of card G1', owner: 'contract_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/integration/fight.ts', how: 'it.runIf', name: 'addendum 005, rule 7: the giant cries, and every cry that strikes with room under the cap brings helpers in', owner: 'contract_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/integration/run-wall.test.ts', how: 'it.runIf', name: 'in the ride\\\'s own fight a push meets the ring\\\'s wall: bodies stood near it and pushed from the ring\\\'s middle stop on it', owner: 'contract_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/integration/stored-rides.test.ts', how: 'it.skipIf', name: 'the shortest stored ride of this tree\\\'s data set, played anew, meets every checkpoint of its file with the same hash, and its end, and ends with the tray\\\'s key and the told side exactly where its file gives them', owner: 'contract_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/integration/suite.ts', how: 'it.runIf', name: 'under the other order of module construction it gives the same hash, stepped by turns with another run on the same modules', owner: 'contract_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/integration/suite.ts', how: 'describe.runIf', name: 'a save at a checkpoint, written as text, read back and resumed by resumeSim, ends equal', owner: 'contract_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/integration/suite.ts', how: 'it.runIf', name: 'the rider rides', owner: 'contract_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/integration/suite.ts', how: 'it.runIf', name: 'the director sends bodies and the enemies stand on the field', owner: 'contract_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/integration/suite.ts', how: 'it.runIf', name: 'the weapons hit and kill, and every landed hit is an event enemyHit', owner: 'contract_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/integration/suite.ts', how: 'it.runIf', name: 'the field gives what the dead leave, and the cards count it', owner: 'contract_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/integration/suite.ts', how: 'it.runIf', name: 'the boss is warned of when the wave clock reaches the first fight', owner: 'contract_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/integration/suite.ts', how: 'it.runIf', name: 'a boss that was warned of stands on the field', owner: 'contract_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/rider/way-out-door.test.ts', how: 'it.fails', name: 'WANTED, NOT SO TODAY, A NAMED LIMIT: every door wider than his padded body is found at every place', owner: 'rider_field_builder', lifts: 'O447 of work/OWED.md: the named limit of the rider\'s way out, a door less than half a step wider than his padded body (ruled no cure by the lead; the row waits on Brandon)' },
  { file: 'tests/sim/weapons/blight_curse.real.test.ts', how: 'it.runIf', name: 'Pestilence in the real loop: cursed bodies that die burst, and the cursed bodies the field clearing takes do not', owner: 'weapons_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/weapons/blight_curse.real.test.ts', how: 'it.runIf', name: 'OWED: the real enemies note no departure yet, so Pestilence reads no death in the real loop and bursts into nothing', owner: 'weapons_builder', lifts: 'UNKNOWN' },
  { file: 'tests/sim/weapons/blight_curse.real.test.ts', how: 'describe.runIf', name: 'the Blight Curse and the real enemies\\\' removals (a boss warning, the far removal, a withdrawal, a helper fading)', owner: 'weapons_builder', lifts: 'UNKNOWN' },
  { file: 'tests/tools/keys-laid.test.ts', how: 'it.fails', name: 'EXPECTED FAIL O2758 (no ride of the kept record lays it: ${OWED[key]}): the key ${key} is laid by some ride', owner: 'tools_builder', lifts: 'O2758 of the mappers\' list: 7 keys of Castellan Vane\'s part that no ride of the kept record lays (the knight\'s painter\'s, the lords\' builder beside); lifted a key at a time, when a ride of tools/keys-laid.mjs lays it or the key leaves his part' },
  { file: 'tests/tools/pre-push-fixture/ride.test.ts', how: 'it.skip', name: 'rides on every host (skipped where the fixture is asked to play an unfit host)', owner: 'tools_builder', lifts: 'none: the fixture of tools/pre-push.mjs, skipped only where tests/tools/pre-push.test.ts asks it to play an unfit host' },
  { file: 'tests/tools/pre-push-marked/ride.test.ts', how: 'it.fails', name: 'passes, and fails as marked where the fixture is asked for a test marked to fail', owner: 'tools_builder', lifts: 'none: the fixture of tools/pre-push.mjs, marked to fail only where tests/tools/pre-push.test.ts asks it for a test failed as marked' },
  { file: 'tests/tools/review.test.ts', how: 'it.skipIf', name: 'reads the cut of the repo\'s own kit pieces (needs ${lib.KIT_PARTS}/ in the clone; skipped without it)', owner: 'tools_builder', lifts: 'none: a bound of the host, said in the test\'s own title; it rides where the clone holds what it reads' },
  { file: 'tests/ui/binders/chest-lesson.test.ts', how: 'it.skip', name: 'THE RECORD equals its source: the plates as the planning composed them, by src/ui/carry-first-chest-lesson.mjs --check (skipped where the source is not on hand)', owner: 'screens_helper_2', lifts: 'none: a bound of the host, said in the test\'s own title; it rides where the clone holds what it reads' },
  { file: 'tests/ui/binders/g2-hand-names-made.test.ts', how: 'it.skipIf', name: 'is what the planning\\\'s type scale gives now: the maker\\\'s own --check, where python3 answers with the planning\\\'s composer', owner: 'screens_helper_2', lifts: 'none: a bound of the host, said in the test\'s own title (python3 with the planning\'s composer checked out and Pillow, uharfbuzz and fontTools)' },
  { file: 'tests/ui/binders/hud-figures.test.ts', how: 'it.fails', name: 'OWED: a level of three digits, gold and kills of six are never wider than their boxes', owner: 'screens_app_builder', lifts: 'O2283 of work/OWED.md: a figure of the HUD one digit longer than the carried files hold' },
  { file: 'tests/ui/binders/land_view-panel.test.ts', how: 'it.skipIf', name: 'the made table of the rules\\\' figures is what the planning\\\'s module gives now: the maker\\\'s own --check, where python3 answers with the planning\\\'s composer', owner: 'screens_helper_2', lifts: 'none: a bound of the host, said in the test\'s own title (python3 with the planning\'s composer checked out and Pillow, uharfbuzz and fontTools)' },
  { file: 'tests/ui/binders/results-figures.test.ts', how: 'it.fails', name: 'OWED: KILLS of five digits is never wider than its box at the largest Text size', owner: 'screens_helper_2', lifts: 'O1688 of work/OWED.md: a count of kills of many digits has no room on one line at a larger Text size' },
  { file: 'tests/ui/binders/results-short-total.test.ts', how: 'it.fails', name: 'NOTHING SCROLLS AT TEXT 100 at seven digits in the iPad\\\'s window (RULED Dec 6, 2026, 8:25 AM MT: left as it is, no total of a won level reaches seven digits by the plan\\\'s model)', owner: 'screens_helper_2', lifts: 'UNKNOWN' },
  { file: 'tests/ui/binders/wallet-room-others.test.ts', how: 'it.fails', name: 'OWED: on the Abandon prompt and the Resume panel the grown pill meets no word and no control at all', owner: 'screens_helper_3', lifts: 'O3360 of work/OWED.md: the grown pill of the wallet (the two places wallet-room.test.ts holds as owed: the header\'s title on the upright phone, Main\'s lettering on the sideways phone)' },
  { file: 'tests/ui/binders/wallet-room.test.ts', how: 'it.fails', name: 'OWED: the grown pill meets no word and no control at all', owner: 'screens_helper_2', lifts: 'O3360 of work/OWED.md: the grown pill of the wallet' },
  { file: 'tests/ui/binders/words-with-gold.test.ts', how: 'it.fails', name: 'OWED: with a figure as long as the most a wallet keeps, the same', owner: 'screens_helper_2', lifts: 'O2284 of work/OWED.md: the words that wrap and hold gold, with a figure of gold as long as the most a wallet keeps' },
  { file: 'tests/ui/boxed-plates.test.ts', how: 'describe.skipIf', name: 'a plate laid by its word\\\'s box holds the stems and a tail\\\'s room in the middle of its lit flat face', owner: 'screens_helper_3', lifts: 'UNKNOWN' },
  { file: 'tests/ui/caps-on-plates.test.ts', how: 'it.skipIf', name: 'THE BOUND OF A PLATE THAT FADES (the lead\\\'s D1 of 8:08 AM MT): the carried table of the faces\\\' rows is what the script reads from the kit\\\'s own pictures, a row of the face while its light is within 4 levels of the face\\\'s light beside the word', owner: 'screens_helper_3', lifts: 'UNKNOWN' },
  { file: 'tests/ui/carried-blanks.test.ts', how: 'it.skip', name: 'changes nothing else: the copy is its source with the value laid, the source left the blank open, and every other line is the source\\\'s (skipped where there is no commit to read the source from)', owner: 'screens_app_builder', lifts: 'none: a bound of the host, said in the test\'s own title; it rides where the clone holds what it reads' },
  { file: 'tests/ui/carry-screen.test.ts', how: 'it.skip', name: 'every copy equals its source (skipped where neither research/ nor the commit is on hand)', owner: 'screens_app_builder', lifts: 'none: a bound of the host, said in the test\'s own title; it rides where the clone holds what it reads' },
  { file: 'tests/ui/carry.test.ts', how: 'it.skip', name: 'every copy equals its source: the planning\\\'s in research/round7/compose/layouts, a copy named not approved in pipeline/compose/layouts (skipped where research/ is not checked out)', owner: 'screens_app_builder', lifts: 'none: a bound of the host, said in the test\'s own title; it rides where the clone holds what it reads' },
  { file: 'tests/ui/carry.test.ts', how: 'it.skip', name: 'where both sources hold a file of one name the planning\\\'s is the copy (skipped where research/ is not checked out)', owner: 'screens_app_builder', lifts: 'none: a bound of the host, said in the test\'s own title; it rides where the clone holds what it reads' },
  { file: 'tests/ui/carry.test.ts', how: 'it.skip', name: 'under a copy that stands in place the planning\\\'s file is in its source, and its bytes are not the copy\\\'s: the carry lays the copy and changes no file of the planning (skipped where research/ is not checked out)', owner: 'screens_helper_2', lifts: 'none: a bound of the host, said in the test\'s own title; it rides where the clone holds what it reads' },
  { file: 'tests/ui/carry.test.ts', how: 'it.skip', name: 'the carry writes nothing under pipeline/compose/, research/, references/, game-plan/ or prompts/: a whole carry into a folder aside leaves them as they were (skipped where there is no commit to compare with)', owner: 'screens_app_builder', lifts: 'none: a bound of the host, said in the test\'s own title; it rides where the clone holds what it reads' },
  { file: 'tests/ui/frame-faces.test.ts', how: 'it.skipIf', name: 'the carried table is what the script reads from the kit\\\'s own pictures', owner: 'screens_helper_3', lifts: 'none: a bound of the host (the test rides where python3 with Pillow answers; tests/ui/frame-faces.py reads the pictures of the kit; the row was owed by the hand-in that brought the test and is laid by the lead over the second cut of T61, Dec 8, 2026)' },
  { file: 'tests/ui/hand-card-foot.test.ts', how: 'it.fails', name: 'EXPECTED FAIL O571 (${name}: ${owed}): ${title}', owner: 'screens_app_builder', lifts: 'row O571 of the mappers\' list (LEAD-RULINGS.md l.640, LR481 (1), LR487: the lowest words of a card stand over its foot by the band as drawn and a quarter of S.pad_s): a cell is lifted when the composing of the hand gives the room at a card\'s foot (the carried files of src/ui/layouts keep 8 pt on the phones, 10 pt on the iPad and 15 px on the computer; the rule asks 9.25, 11.66 and 17.29); its name then goes out of OWED in the test, and this row with the last of them' },
  { file: 'tests/ui/kit-register/strips-readers.test.ts', how: 'describe.skipIf', name: 'the readers of the kit\\\'s pictures on a copy of the kit with rows written as strips (R210)', owner: 'screens_helper_3', lifts: 'none: a bound of the host (the tests ride where python3 with Pillow answers; tests/ui/fit/part-edges.py and tests/ui/frame-faces.py read a copy of the kit with rows packed by tests/ui/kit-register/packed-kit.py)' },
  { file: 'tests/ui/kit-register/strips.test.ts', how: 'it.skipIf', name: 'THE SCRIPT THAT WRITES A PACK AND `stripBoxes` TELL ONE SHAPE: the same boxes; a made picture packed and read again is the picture px for px; a side strip lies turned with the clock (its top end at the right of the pack, its left side at the top); the px beside a strip stands in its apron, and beyond the picture\\\'s edge the edge\\\'s own px again (what a picture drawn whole reads beyond its edge); a middle that is not clear is refused', owner: 'screens_helper_3', lifts: 'none: a bound of the host (the test rides where python3 with Pillow answers; tests/ui/kit-register/strips.py writes and reads a pack of a made picture)' },
  { file: 'tests/ui/tall-kinds.test.ts', how: 'describe.skipIf', name: 'a plate the table names a tall kind for is drawn as the tall kind', owner: 'screens_helper_3', lifts: 'UNKNOWN' },
  { file: 'tests/world/bodies/big/top.test.ts', how: 'it.skipIf', name: 'holds every frame of the committed sheet, and the sheet reaches it', owner: 'giants_painter', lifts: 'UNKNOWN' },
  { file: 'tests/world/bodies/big/top.test.ts', how: 'it.skipIf', name: 'is the frames\\\' reach with the code\\\'s stretch and lean, key by key, and no pose of the painter draws above it', owner: 'giants_painter', lifts: 'UNKNOWN' },
  { file: 'tests/world/bodies/big/top.test.ts', how: 'it.skipIf', name: 'answers by look and form, read at the asking, and grows with a body the rules made larger', owner: 'giants_painter', lifts: 'UNKNOWN' },
  { file: 'tests/world/bodies/crest-stays.test.ts', how: 'it.skipIf', name: 'names a place for the leg in each key where a foreleg passes under the jaw (O421)', owner: 'bodies_builder', lifts: 'UNKNOWN' },
  { file: 'tests/world/bodies/keys.test.ts', how: 'it.skipIf', name: 'holds, as an elite, the head of every key as a layer of its own, cut by code from that key (ENEMIES-animation.md l.32)', owner: 'bodies_builder', lifts: 'UNKNOWN' },
  { file: 'tests/world/bodies/keys.test.ts', how: 'it.skipIf', name: 'sets the head\\\'s oval of a key cut to another\\\'s height on the box that key is cut to (crest.json, setOn; ROW O3336)', owner: 'bodies_builder', lifts: 'none: a body that is no tougher kind holds no crest.json and no head\'s oval; a tougher kind whose head is still owed (HEAD_OWED, empty now) rides it when its head is cut' },
  { file: 'tests/world/bodies/keys.test.ts', how: 'it.skipIf', name: 'holds, as an elite, its regular\\\'s keys and the tool\\\'s files byte for byte, but for the clips of its own', owner: 'bodies_builder', lifts: 'UNKNOWN' },
  { file: 'tests/world/bodies/keys.test.ts', how: 'it.skipIf', name: 'THE ELITE OGRE-KNIGHT RISES FROM HIS BLOW IN THE ORDER 2, 1, 3 of his regular\\\'s recovery (ruling E): the head only rises', owner: 'bodies_builder', lifts: 'UNKNOWN' },
  { file: 'tests/world/bodies/keys.test.ts', how: 'it.skipIf', name: 'is toned at the cut where the list TONED names it, every key by the recipe\\\'s one step, and nowhere else', owner: 'bodies_builder', lifts: 'UNKNOWN' },
  { file: 'tests/world/bodies/lord.test.ts', how: 'it.skipIf', name: 'the sets this test plays him on are his part\\\'s own, every key with its outline frame, at the Lord\\\'s drawn length', owner: 'bodies_builder', lifts: 'UNKNOWN' },
  { file: 'tests/world/bodies/outline-guard.test.ts', how: 'it.skipIf', name: '(a) at the strength 0 no laid pixel of any outline frame of a pack is pale; (b) a part of cut keys in a pack has its outline frames there, or the pack says its outline is in its keys and it has none', owner: 'bodies_builder', lifts: 'UNKNOWN' },
  { file: 'tests/world/bodies/top.test.ts', how: 'describe.skipIf', name: 'the one number of a painted body\\\'s highest drawn top', owner: 'bodies_builder', lifts: 'UNKNOWN' },
  { file: 'tests/world/bodies/top.test.ts', how: 'it.skipIf', name: '${name}: in each of the four windows the number and its lines hold everything the painter lays, a veteran\'s ring too, and the lines add what the painter lays them out by', owner: 'bodies_builder', lifts: 'UNKNOWN' },
  { file: 'tests/world/bodies/top.test.ts', how: 'it.skipIf', name: '${name}: the number and the item\'s own are one for a body with no line', owner: 'bodies_builder', lifts: 'UNKNOWN' },
  { file: 'tests/world/effects/bell-file-size.test.ts', how: 'it.fails', name: 'EXPECTED FAIL until fx-bell carries the word of the closer cut (the lead\\\'s ruling of the pack\\\'s bytes): the bolt is never drawn larger than the frame the pack makes of it, at the game\\\'s own start of the view (field_zoom_start) in the sharpest window, with the Area a knight starts with', owner: 'effects_painter', lifts: 'the word of the closer cut in assets-src/fx-bell/part.json, on the lead\'s ruling of the pack\'s bytes (known since Dec 10, 2026; my pick: after the look sample)' },
  { file: 'tests/world/effects/glaive.test.ts', how: 'it.fails', name: 'EXPECTED FAIL until Brandon picks a start under field_zoom_start: is never drawn larger than the frame the pack makes of it at the least of field_zoom_start_choices in the sharpest window, with the Area a knight starts with', owner: 'effects_painter', lifts: 'UNKNOWN' },
  { file: 'tests/world/effects/great-order.test.ts', how: 'it.fails', name: 'the scene lists the standing barrel on a tick of the tell (EXPECTED FAIL until the scene hands the item: then `it`)', owner: 'effects_painter', lifts: 'UNKNOWN' },
  { file: 'tests/world/effects/hatchets.test.ts', how: 'it.fails', name: 'EXPECTED FAIL until Brandon picks a start under field_zoom_start: is never drawn larger than the frame the pack makes of it at the least of field_zoom_start_choices in the sharpest window, with the Area a knight starts with', owner: 'effects_painter', lifts: 'UNKNOWN' },
  { file: 'tests/world/effects/mutations.test.ts', how: 'it.fails', name: 'THE CONTROL: with every stamp laid whole the same reading at the same place is over the cap, and the same assertion is red', owner: 'effects_painter', lifts: 'UNKNOWN' },
  { file: 'tests/world/effects/seen-on-strips.test.ts', how: 'it.fails', name: 'O2876, the scene\\\'s builder\\\'s: the stone moves in the picture from its first picture on, as it does in the rules (today its first two pictures show it at one place)', owner: 'effects_painter', lifts: 'row O2876 of the keeper\'s list: the scene\'s builder\'s cure (the stone\'s first two pictures at one place); then `it`' },
  { file: 'tests/world/effects/seen-on-strips.test.ts', how: 'it.fails', name: 'O2877, the scene\\\'s builder\\\'s: in no picture of its first flight is the stone drawn over the knight\\\'s facing blade (today it crosses the blade, drawn over it)', owner: 'effects_painter', lifts: 'row O2877 of the keeper\'s list: the scene\'s builder\'s cure (the stone drawn over the knight\'s facing blade); then `it`' },
  { file: 'tests/world/effects/seen-on-strips.test.ts', how: 'it.fails', name: 'O2878, the scene\\\'s builder\\\'s: the hit figure of its own hit is listed before the bolt and lies under it (today it lies over the bolt)', owner: 'effects_painter', lifts: 'row O2878 of the keeper\'s list: the scene\'s builder\'s cure (the hit figure listed after the bolt); then `it`' },
  { file: 'tests/world/effects/strays-order.test.ts', how: 'it.fails', name: 'EXPECTED FAIL UNTIL THE SCENE HANDS IT (kit/REQUESTS.md, the burst look coin_stray): while a Camp Looter sprints in his burst a list of the scene holds a stray coin', owner: 'effects_painter', lifts: 'UNKNOWN' },
  { file: 'tests/world/floors/ipad-lord-ring-plan.test.ts', how: 'it.fails', name: 'O1374, the plan (BALANCE-feel.md l.144, the iPad\\\'s lord: 1.21x, fits, no markers; l.176): under the block the app tells the rules for a lord\\\'s fight on the iPad the whole outer ring fits, at the zoom of the plan\\\'s row, and no marker is owed', owner: 'floors_builder', lifts: 'O1374' },
  { file: 'tests/world/floors/runner-gate-under-bar.test.ts', how: 'it.fails', name: 'O2652, the plan (SCREENS-run.md l.993, "never covers ... arena floor"): on no tick of his ride for the gate does a piece of the boss\\\'s block lie over the Runner\\\'s body or over the open gate\\\'s point, in any window', owner: 'screens_app_builder', lifts: 'O2652' },
  { file: 'tests/world/kit/ui_kit.bare.test.ts', how: 'it.skipIf', name: 'the kit\\\'s own script finds the picture what the tall ribbon gives now, with no free stud, where python3 with Pillow answers', owner: 'kit_builder', lifts: 'UNKNOWN' },
  { file: 'tests/world/kit/ui_kit.grounds.test.ts', how: 'it.fails', name: 'ships the World Map\\\'s copy of each land as a row `map.<code>` held with the menus: WAITS on the rule of picture memory for the menus\\\' side (the seven lift the ledger over its danger line)', owner: 'kit_builder', lifts: 'the ledger\'s rule for the menus\' side (the prober\'s mail of Dec 10, 2:30 PM MT; the lead\'s to rule)' },
  { file: 'tests/world/kit/ui_kit.grounds.test.ts', how: 'it.fails', name: 'ships the whole of each land as a row `ground.<code>` that carries its land\\\'s word, loaded one land at a time: WAITS on the word `land` of a pack\\\'s row (kit/REQUESTS.md)', owner: 'kit_builder', lifts: 'kit/REQUESTS.md: a word `land` on a pack\'s row (asked Dec 10, 2:16 PM MT)' },
  { file: 'tests/world/kit/ui_kit.hands.test.ts', how: 'it.skipIf', name: 'each hand\\\'s own script that reads the kit\\\'s files alone finds his picture what it makes now, where python3 with Pillow answers', owner: 'kit_builder', lifts: 'UNKNOWN' },
  { file: 'tests/world/kit/ui_kit.hands.test.ts', how: 'it.skipIf', name: 'each hand\\\'s own script that reads an approved picture finds his picture what it makes now, where python3 with Pillow answers and the tree holds that picture', owner: 'kit_builder', lifts: 'none: the two scripts read an approved picture of references/approved/, which a sparse tree holds only where it was told to; it rides in the kit builder\'s tree, which holds the two, before every hand-in of his' },
  { file: 'tests/world/kit/ui_kit.lay.test.ts', how: 'it.skip', name: '(${row.row}) is measured in its ${row.cells.length} cells: ${row.what}', owner: 'kit_builder', lifts: 'UNKNOWN' },
  { file: 'tests/world/kit/ui_kit.lay.test.ts', how: 'it.fails', name: '(${row.row}) ${row.rule}: holds in every cell. ${held ? \'CURED; before the rule\' : \'TODAY\'}: ${TODAY[row.row]}', owner: 'kit_builder', lifts: 'UNKNOWN' },
  { file: 'tests/world/kit/ui_kit.lay.test.ts', how: 'it.skip', name: '(${row.row}) ${row.rule}: holds in every cell. ${held ? \'CURED; before the rule\' : \'TODAY\'}: ${TODAY[row.row]}', owner: 'kit_builder', lifts: 'UNKNOWN' },
  { file: 'tests/world/kit/ui_kit.lot_O1794.test.ts', how: 'it.skip', name: '${row.row} is measured in its ${row.cells.length} cells: ${row.what}', owner: 'kit_builder', lifts: 'none: skipped only where no browser is found on the host (tools/browser.mjs); ridden wherever one is' },
  { file: 'tests/world/kit/ui_kit.lot_O1794.test.ts', how: 'it.fails', name: '${row.row} ${row.rule}: holds in every cell. ${open ? `TODAY: ${OPEN[row.row]}` : \'MET\'}', owner: 'kit_builder', lifts: 'the mappers\' list, row O1794: a rule of the composer that gives the two lines of "Skip" two clear rows of the face on the computer (C24); the row\'s name then comes out of OPEN in the file' },
  { file: 'tests/world/kit/ui_kit.lot_O1794.test.ts', how: 'it.skip', name: '${row.row} ${row.rule}: holds in every cell. ${open ? `TODAY: ${OPEN[row.row]}` : \'MET\'}', owner: 'kit_builder', lifts: 'none: skipped only where no browser is found on the host (tools/browser.mjs); ridden wherever one is' },
  { file: 'tests/world/kit/ui_kit.lot_O1615.test.ts', how: 'it.skip', name: 'O1615 is measured in the ${ASKED.length} cells that hold his layer: his paint is found on the Title in each window, and every cell is either read or shows none of it', owner: 'kit_builder', lifts: 'none: skipped only where no browser is found on the host (tools/browser.mjs); ridden wherever one is' },
  { file: 'tests/world/kit/ui_kit.lot_O1615.test.ts', how: 'it.skip', name: 'O1615 holds: in no cell his hooves are seen more than ${WITHIN} px over the place his row gives them unless he stands on his pin with something drawn over them', owner: 'kit_builder', lifts: 'none: skipped only where no browser is found on the host (tools/browser.mjs); ridden wherever one is' },
  { file: 'tests/world/kit/ui_kit.lot_O1921.test.ts', how: 'it.skip', name: 'O1921 is measured at Text ${TEXT} in its ${CELLS.length} cells: ${row.what}', owner: 'kit_builder', lifts: 'none: skipped only where no browser is found on the host (tools/browser.mjs); ridden wherever one is' },
  { file: 'tests/world/kit/ui_kit.lot_O1921.test.ts', how: 'it.fails', name: 'O1921 holds at Text ${TEXT}: ${row.rule.split(\';\')[0]}: in every cell. ${OPEN ? `TODAY: ${TODAY}` : \'MET\'}', owner: 'kit_builder', lifts: 'the mappers\' list, row O1921: a rule of the composer that holds the tall ribbon\'s words at Text 125; OPEN then turns false in the file' },
  { file: 'tests/world/kit/ui_kit.lot_O1921.test.ts', how: 'it.skip', name: 'O1921 holds at Text ${TEXT}: ${row.rule.split(\';\')[0]}: in every cell. ${OPEN ? `TODAY: ${TODAY}` : \'MET\'}', owner: 'kit_builder', lifts: 'none: skipped only where no browser is found on the host (tools/browser.mjs); ridden wherever one is' },
  { file: 'tests/world/kit/ui_kit.lot_O1922.test.ts', how: 'it.skip', name: 'O1922 is measured: the lines of the name of a boss are found in every cell', owner: 'kit_builder', lifts: 'none: skipped only where no browser is found on the host (tools/browser.mjs); ridden wherever one is' },
  { file: 'tests/world/kit/ui_kit.lot_O1922.test.ts', how: 'it.skip', name: 'O1922 holds: the name of a boss stands on one line in every carried moment, in the four windows, at Text 100 and at the largest', owner: 'kit_builder', lifts: 'none: skipped only where no browser is found on the host (tools/browser.mjs); ridden wherever one is' },
  { file: 'tests/world/kit/ui_kit.proof.test.ts', how: 'it.runIf', name: 'cut out of a made page, a part holds every pixel of its box and not one of the page beside it', owner: 'kit_builder', lifts: 'UNKNOWN' },
  { file: 'tests/world/kit/ui_kit.redrawn.test.ts', how: 'it.skipIf', name: 'the kit\\\'s own script finds every made picture and mask whole, pixel for pixel, where python3 with Pillow answers', owner: 'kit_builder', lifts: 'UNKNOWN' },
  { file: 'tests/world/kit/ui_kit.rims.test.ts', how: 'it.skipIf', name: 'the kit\\\'s own script finds every rim and shape whole, pixel for pixel, where python3 with Pillow answers', owner: 'kit_builder', lifts: 'UNKNOWN' },
  { file: 'tests/world/kit/ui_kit.side.test.ts', how: 'it.skipIf', name: 'the kit\\\'s own script finds every narrowed file whole (the WebPs too: ends pixel for pixel, the run squeezed again and equal), where python3 with Pillow answers', owner: 'kit_builder', lifts: 'UNKNOWN' },
  { file: 'tests/world/kit/ui_kit.test.ts', how: 'it.fails', name: 'it.fails([...OWN_LIMIT.keys()][0]!, () => {', owner: 'kit_builder', lifts: 'UNKNOWN' },
  { file: 'tests/world/kit/ui_kit.title.test.ts', how: 'it.skipIf', name: 'the kit\\\'s own scripts find every cut and every guide what the takes give now, where python3 with Pillow answers', owner: 'kit_builder', lifts: 'UNKNOWN' },
  { file: 'tests/world/kit/ui_kit.trim.test.ts', how: 'it.skipIf', name: 'the kit\\\'s own script finds every trimmed file whole, pixel for pixel, where python3 with Pillow answers', owner: 'kit_builder', lifts: 'UNKNOWN' },
  { file: 'tests/world/marks/differ.test.ts', how: 'describe.skipIf', name: 'the proof sheets refuse two pictures that are one and the same', owner: 'marks_painter', lifts: 'UNKNOWN' },
  { file: 'tests/world/marks/field.test.ts', how: 'it.skipIf', name: 'the shares are field.json\\\'s', owner: 'marks_painter', lifts: 'UNKNOWN' },
  { file: 'tests/world/marks/field.test.ts', how: 'it.skipIf', name: 'the part and its unit are part.json\\\'s', owner: 'marks_painter', lifts: 'UNKNOWN' },
  { file: 'tests/world/marks/field.test.ts', how: 'it.skipIf', name: 'the pack `common` holds every frame, and its part\\\'s unit is the setting\\\'s', owner: 'marks_painter', lifts: 'UNKNOWN' },
  { file: 'tests/world/marks/ice-judge.test.ts', how: 'describe.skipIf', name: 'test (a), held against free: the held pack hides no patch of the mark that the free pack shows', owner: 'marks_painter', lifts: 'UNKNOWN' },
  { file: 'tests/world/rider/plinth-owed.test.ts', how: 'it.fails', name: 'WANTED, NOT SO TODAY (O1570 (4); waits on the look sample): the pack of the menus holds the knight with the shade under each hoof', owner: 'knight_painter', lifts: 'O1570 (4) of the mappers\' list: lifted when the pack of the menus holds assets-src/rider/plinth/knight-plinth-hooves.png (the sheets\' builder\'s recipe), after Brandon\'s word on the look sample' },
  { file: 'tests/world/rider/plinth-owed.test.ts', how: 'it.fails', name: 'WANTED, NOT SO TODAY (O1570 (5); waits on the look sample): his left side is a painted picture of its own, as large as his right side', owner: 'knight_painter', lifts: 'O1570 (5) of the mappers\' list: lifted when the knight\'s second painted side stands (assets-src/rider/plinth/owed.json, secondSide) and the pack of the menus holds it, after Brandon\'s word on the look sample' },
  { file: 'tests/world/rider/plinth-owed.test.ts', how: 'it.fails', name: 'WANTED, NOT SO TODAY (O1570 (5); waits on the look sample): the pack of the menus holds his left side', owner: 'knight_painter', lifts: 'O1570 (5) of the mappers\' list: lifted when the knight\'s second painted side stands (assets-src/rider/plinth/owed.json, secondSide) and the pack of the menus holds it, after Brandon\'s word on the look sample' },
  { file: 'tests/world/rider/plinth-owed.test.ts', how: 'it.fails', name: 'WANTED, NOT SO TODAY (O1568; waits on the look sample): every stop of the turn has a picture of its own', owner: 'knight_painter', lifts: 'O1568 of the mappers\' list: lifted when every stop of the plinth\'s turn has a picture (assets-src/rider/plinth/owed.json, stops), after Brandon\'s word on the look sample' },
  { file: 'tests/world/rider/plinth-owed.test.ts', how: 'it.fails', name: 'WANTED, NOT SO TODAY (O1569; waits on the look sample): he has a picture with every starter that is not the lance', owner: 'knight_painter', lifts: 'O1569 of the mappers\' list: lifted when the knight on the plinth has a picture with every starter that is not the lance (assets-src/rider/plinth/owed.json, weapons), after the lead\'s word for a take and Brandon\'s word on the look sample' },
  { file: 'tests/world/rider/tell-after.test.ts', how: 'it.fails', name: 'EXPECTED FAIL (lb286 of the lead, Dec 14, 2026, 4:11 AM MT, row O3877: at the renewal of the rides on the road of the tenth one of the five rides the picks of the tougher form ask for is gone; the sheet and the record are made anew on the landed main, the picks by the rule of their note): every stored ride of the picks lies in the tree', owner: 'knight_painter', lifts: 'O3877 of the mappers\' list (the keeper\'s line of Dec 14, 2026, 4:12 AM MT): the lead\'s lb286 of Dec 14, 2026, 4:11 AM MT (flagged, not bent): both sheets and both records of the Crossbowman\'s tell made anew on the landed main by their tool, by their owner, the picks of the tougher form by the rule of their note, and the list of removed rides written anew by its tool in that same head; the three flags and their three rows go out in that sha' },
  { file: 'tests/world/rider/tell-after.test.ts', how: 'it.fails', name: 'EXPECTED FAIL (lb286 of the lead, Dec 14, 2026, 4:11 AM MT, row O3877: at the renewal of the rides on the road of the tenth the one ride of the regular form was stored anew and has other bytes under the name it had; the sheet and the record are made anew on the landed main): each ride the record names is held by its sha256, and is the ride of that name in the tree', owner: 'knight_painter', lifts: 'O3877 of the mappers\' list (the keeper\'s line of Dec 14, 2026, 4:12 AM MT): the lead\'s lb286 of Dec 14, 2026, 4:11 AM MT (flagged, not bent): both sheets and both records of the Crossbowman\'s tell made anew on the landed main by their tool, by their owner, the picks of the tougher form by the rule of their note, and the list of removed rides written anew by its tool in that same head; the three flags and their three rows go out in that sha' },
  { file: 'tests/world/rider/tell-after.test.ts', how: 'it.fails', name: 'EXPECTED FAIL (lb286 of the lead, Dec 14, 2026, 4:11 AM MT, row O3877: at the renewal of the rides on the road of the tenth the rides of the tougher form were stored anew, one is gone and the others have other bytes under the names they had; the sheet and the record are made anew on the landed main): each ride the record names is held by its sha256, and is the ride of that name in the tree', owner: 'knight_painter', lifts: 'O3877 of the mappers\' list (the keeper\'s line of Dec 14, 2026, 4:12 AM MT): the lead\'s lb286 of Dec 14, 2026, 4:11 AM MT (flagged, not bent): both sheets and both records of the Crossbowman\'s tell made anew on the landed main by their tool, by their owner, the picks of the tougher form by the rule of their note, and the list of removed rides written anew by its tool in that same head; the three flags and their three rows go out in that sha' },
  { file: 'tests/world/rider/vane-keys-owed.test.ts', how: 'it.fails', name: 'WANTED, NOT SO TODAY (O1565 (2); waits on the look sample): every set of an attack holds as many keys as its card names', owner: 'knight_painter', lifts: 'O1565 (2) of the mappers\' list: lifted when every set of an attack of Castellan Vane holds the keys its card names (assets-src/body-la1-castellan-vane/keys-owed.json), by takes after Brandon\'s word on the look sample' },
  { file: 'tests/world/rider/vane-keys-owed.test.ts', how: 'it.fails', name: 'WANTED, NOT SO TODAY (O1565 (5); waits on the look sample): the keys of every tell were cut from one sheet', owner: 'knight_painter', lifts: 'O1565 (5) of the mappers\' list: lifted when the keys of every tell of Castellan Vane are cut from one sheet (assets-src/body-la1-castellan-vane/keys-owed.json, `ofMoreThanOneSheet`), by a retake of each tell as one sheet after Brandon\'s word on the look sample' },
  { file: 'tests/world/sheets/danger.test.ts', how: 'it.skipIf', name: 'where python3 with numpy and PIL stands: the script itself, asked now, gives the stored record', owner: 'sheets_builder', lifts: 'none: the script of the plan is python (research/round6/tools/danger_check.py) and no seat is owed python3 with numpy and PIL; where they are missing the stored record tests/world/sheets/danger.record.json, made by that script, judges the same lib in the tests beside it' },
  { file: 'tests/world/sheets/danger.test.ts', how: 'it.skipIf', name: 'where python3 with numpy and PIL stands: on the frames of a body of the game as the packer cuts them, with and without a box, the script and the lib give the same counts and the same bytes', owner: 'sheets_builder', lifts: 'none: the script of the plan is python (research/round6/tools/danger_check.py) and no seat is owed python3 with numpy and PIL; where they are missing the stored record tests/world/sheets/danger.record.json, made by that script, judges the same lib in the tests beside it' },
];
