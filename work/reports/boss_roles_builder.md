# boss_roles_builder (J2): the bosses' second hand

Branch `agent/boss-2`. Newest on top. Times in Mountain Time by `TZ=America/Boise date`.

## THE SEAMS' LIST (kept at the top; the lead's word of 1:50 AM MT)

A seam is asked of me (J2) in one mail with the card's line; SIGNS A and SIGNS B never edit `role.ts`,
`beat.ts` or a role's file. Every seam is optional; null or no answer is "as the plain kit".

| Interface | File | Seams |
| --- | --- | --- |
| `BeatSeams` (every role's seams extend it) | `src/sim/boss/beat.ts` | `begin`, `tick`, `beat`, `beatTick`, `hit`, `beatLaid` (SEAMS A, below: the role's word on the tick a beat is laid), `groundLaid` (THE DOORS AFTER HOOK 2, below: told of every Ground asked for, its ids and clock, or null); `hit` takes one more word since THE HIT ITSELF, below, 99c49e7e: the `EnemyHit` the frame handed, absent where it hands none) |
| `SkylordSeams` | `src/sim/boss/skylord.ts` | `lane`, `crashed`, `staggers`, `landed` (answers `target?: { radiusL }`: the hot slab's part, `BLOCK_PART`), `struck`, `before`, `laneOf`, `quiet` (since THE THREE ROWS, below, a993e530: while it answers true the role holds every living helper of the fight from beginning an attack, by `Enemy.holdAttackUntil` at the helper's next step; absent or false: the role writes nothing) |
| `WarlordSeams` | `src/sim/boss/warlord.ts` | `standard` (may answer `lieL?` since the wall, O1810: the lying pole's far end from the standard's place, in L; none named: the wall is not asked), `struck`, `raised`, `staggers` (answers `Stagger`), `called`, `clapper`, `rung`, `marksOf` (may answer `ground?` since THE THREE ROWS, below, 16a8116c: the look's word of the trails; the role shows each trail as a ground of `BossFight.grounds` while the word is given), `riders`, `place` (addendum 014: the one place of its standard, asked once in `begin`), `guardAt` (asked by Land 4, O2379: who steps out at an entry mark of a Call to Arms, by the roster's word of a behaviour; null or none named: the kit's rule; THE WARLORD'S SEAM `guardAt` below) |
| `RunnerSeams` | `src/sim/boss/runner.ts` | `stride`, `shies`, `halt`, `spill` (may answer `what?`, the contract's word of the wall, since T50's child 97ef27f6; none named: `bramble`), `patchLifeS`, `cooled`, `holds`, `pace`, `tips`, `landing`, `laid` |
| `MarksmanSeams` | `src/sim/boss/marksman.ts` | `before` (answers `{ at, openS, waitS? }` since DOOR B8, below), `lines`, `locked`, `flown`, `staggers`, `recovers`, `retreatL`, `leaps` (may answer `{ unseen: true }`, DOOR B5), `lays` (DOOR A1, below: asked every tick, answers `Ground[]`), `ended` (A7), `drops` (Q2); the answer of `lines` may hold `pieceOf?: number[]` (THE LURE BOLTS' ARC, below: the bolt each answered line is a piece of; consecutive lines of one number are ONE bolt; the role writes the contract's `Hazard.pieceOf`, the first piece's id, on every further piece it lays: FOR T54, below) |
| `BombardierSeams` | `src/sim/boss/bombardier.ts` | `before` (answers `{ at, openS, waitS? }` since DOOR B8, below; `{ skip: true }`; `{ plain: true }` since THE PLAIN ANSWER, below, f2973803: the Keg Lob takes the attack's place at once, l.144, l.145, the attack not asked again), `rings`, `locked`, `calls` and `called` (THE CALL'S TWO SEAMS, below: asked at a call of helpers for the marks; told each helper born), `catches`, `blasted`, `burst`, `staggers`, `recovers`, `lays` (DOOR A1, below), `ended` (A7), `keeps` (B4), `from` (B2), `staggersInStand` (SIGNS A, Chain Blast), `twin` (B1: the second body, CROSSFIRE'S DOOR below; its answer holds `run?` and `open?` since 2802558e, HOOK 5 below), `blasted`'s blast is a `Caught` (B3: `caught`, the id of the body caught), `raises` (SIGNS A's A1, A1 BY THE CARD'S READING below: the solids a ring's blast is about to raise; `burst`'s blast then holds `shut?: true` where the marks alone leave a counted way out and the solids would take it) |

The ground (ROLES SOLIDS, below), all in `src/sim/boss/role.ts`: `footingOf(state)` gives a `Footing` (the
solids that stand less the map's own walls and gates, AFTER THE WALLS below; the map's walls of
`state.field.bounds`; the plan's feelers); `fleeStep(ring, r, rider,
from, stride, footing?)` takes it as its last word (left out: the bare ring, as before) and its `Flight`
carries `round?` (the turn kept round a prop); `roundSolids`, `rideToward`, `freeSpot`, `toSolid`,
`inBounds`, `holdOnGround`. `freeSpot(g, ring, r, at, from?)` (THE RUNNER AT ITS GATE, below): the place
is found where the push-out runs out, and with `from` it is one the body there can come to; `rideToward`
hands `from`. `roundSolids` and `rideToward` take a last word `hug` (THE WHOLE MEND, below; left out: as
before, bit for bit): round a solid the body keeps to the solid's own edge; the Runner's ride for its gate
asks it, and since AFTER THE TRIAL'S BASE (below) the Warlord's run to its standard and a beat's coming body. A signature that reckons a way by `fleeStep` hands it `footingOf(state)` and
keeps the `round` it answers, so that its reckoning is the body's ride (the Fox's trail does).
`BeatHost.round?(fight)` in `beat.ts`: a ground role hands its bag's turn, and a beat's coming body goes
round the props by it; a flier leaves it out.

Words of a `Beat` beside its marks and times: `helpers { behaviour, count, at?, graceS? }`, `guardsTo`
(the Warlord's guards), `under { toward }` (the body under through the tell), `ground` (the Skylord lands),
`elsePlain` (no way out: the role's plain attack, l.144), `again` (its own end asks its joint once more;
what is laid there stands in the same place). `skip` (2e6d4144: a beat at a joint's own asking, in the place of
what was about to begin, lays and plays nothing, and the loop goes on after what was left out on that
tick). A stand's place (`before`, `staggers`, a BeatEnd's place) is brought to the nearest place inside the
ring's wall (`standAt`, d5cc10ae); the Skylord's (`before`, `staggers`) inside the map's walls too (`inWalls`,
AFTER THE WALLS below). Of a `BeatMark`: `afterS` (the mark locks that long after the
beat's first tick and fills to the tell's end); `lands` (a neutral `also` mark of `lines` or `rings` that
tells ground to come: the lock counts it in its one way-out check). Of a `Ground`: `told` (laid live on
the tick it is answered, only on a place told: HOOK 2, below); `mark` (the footprint's family, one word for
all its marks), `shared` (its `once` marks share one hit), `travels` (its last mark goes along its lane, as
a roll or as a shot; a list of ways: one for each of its last marks, AFTER HOOK 3 below): THE DOORS AFTER HOOK 2, below.

Types of the answers (`Beat`, `BeatMark`, `Joint`, `BeatNow`, `BeatEnd`, `Ground`) are in `beat.ts` and
re-exported from `role.ts`. The joint's words (`joint.next`): Skylord `drop|swoop|call|cross`, `perch`,
`flight`, `rest`, `opening`, `recovery` (SEAMS A, below: the Rookery Call's, asked on the tick its strike
ends); Warlord `call|roar|reave|muster`, `rest`, `opening`; Runner
`caltrop|flick|cart|gore`, `rest`, `opening`; Marksman `fan|burst|wall`, `fallback`, `rest`, `opening`;
Bombardier `lob|roll|ring|barrel`, `rest`, `opening`. The test fixture: `roleFixture(make, name, strong, inLand?)`
and `fightOf(role, strong, inLand?)` in `tests/sim/boss/role-helpers.ts`.

Of the `Frame` (`role.ts`): `wayOut(state, ctx, fight, rider, tellS, marks, raised?)`: the seventh word
`raised?: readonly SolidShape[]` (SIGNS A's A1: solids a card is about to raise, counted in the way-out
check by the boss agent's frame); the test frame records it as `RoleCalls.wayOut[].raised`.

Of a `Role` (`role.ts`): `cardOf?(word)` (SEAMS A, below): the code of the kit card a word of the loop
belongs to, '' for a word of no card. Every role of the kit has it (`stamped`).
`hit?(state, ctx, fight, body, dealt, hit?)` (AFTER BUILD-57, below): the sixth word is the hit as
boss.damage was handed it, `isTick(hit)` true for a tick of a status; a tick is told to no signature's
`struck` (a fallen block), `rung` (the clapper) or `hit` (the body); the standard's `struck` sums it.
`died()` of the Marksman and the Skylord set the body where it is next seen. `rideGoal` (`role.ts`),
`runnerLeaves` and `runnerGatePoints` (`runner.ts`): the place a ride ends on, told beforehand. With no
`from`, `runnerLeaves` reckons from the ring's middle (THE HUNT, below).
`shut?(state, ctx, fight, body)` (THE SECOND SHA, below): true while the plan calls the body invulnerable
(a beat holds it under, `Beat.under`); a reading, it writes nothing; every role of the kit answers it
(`Beats.shut(fight)` in `beat.ts`). `Enemy.pose` (contract 3, E3) is written by the roles since THE SECOND
SHA: the Skylord says 'air' while its bag's `air` is 'air', 'out' while it is 'out', nothing on the ground;
`Beat.under` says 'under' from the tick the body goes under to the tick it comes up, and then what the body
said before. A signature never writes `Enemy.pose`.

`skylordBlink(ctx, fight, body)` (`skylord.ts`; THE SENDERS OF LANDS 3 TO 8, below): the eye-spots' one call, for a
signature's own key (SIGNS B's Lost in the Dust key 3); it says the moment for the stronger form alone and
types the cue at one place of the folder. `Role.entry?(state, ctx, fight, body)` (`role.ts`): a tick of the
entry, optional, called by the frame (the boss builder's one line) on every tick of the entry.

`Hazard.mouth` and `Hazard.flown` (the contract's T49) are written by the roles since J2b's ROW 2, below, of
every travelling shot they make: the Runner's knives (`runner.ts`, `act`), the Marksman's bolts, a signature's
own lines among them (`marksman.ts`, `clocks`), and a mark of a `Ground` sent along its lane `as: 'shot'`
(`beat.ts`, `pre`; `Ground.travels`). A signature never writes either word of a shot the role or the beats
lay; a signature that lays a travelling shot of its own by `addHazard` owes both itself. A mark that rolls
and a keg say neither.

`BossFight.entryMarks` (the contract's T49) is written by a role that tells a call since J2b's ROW 3, below:
the Skylord's Rookery Call today (`skylord.ts`, `startCall`, `move`), the Warlord's Call to Arms when its part
lands, by the two words `tellEntryMarks` and `keepEntryMarks` of `role.ts`. A signature never writes or
deletes the key.

**A BEAT THAT BRINGS HELPERS TELLS THEIR ENTRY MARKS BY ONE WORD: `helpers: { ..., marks: true }`** (J2b's
block of Dec 6, 2:35 AM MT, below; the lead's ruling of 2:19 AM MT: "a helper that enters during a fight
enters on a mark that was told through the beat's tell, unless the land's card says by name that it does
not"). The points are fixed on the beat's first tick (the beat's own `at`, or the role's:
`BeatHost.entryPoints`, the Skylord's alone today), stand as `BossFight.entryMarks` through the tell and the
strike to the tick the helpers step in, and go on the tick a hit, a `BeatEnd`, a stand or a Rise again ends
the beat, with no helper. A beat that leaves the word out tells no mark, as before: its land's card must say
so by name. On a role without `entryPoints` (the Bombardier, the Runner, the Marksman, the Warlord today)
the beat names its places in `at`, or the beat throws on its first tick. The signature writes the one word
and never the key. The Bombardier's own loop-start helpers and land 5's Runner's Cut Loose tell no mark and
write no key (the lead's ruling of 2:37 AM MT).


## J2: O2975 LOT 1, THE RUNNER'S ESCAPE LINE OF EVERY LAND RIDDEN ON THE REAL LOOP (the lead's br186 of 10:39 PM MT, Dec 10, 2026; written 11:08 PM MT, clock read)

ONE commit over 1f66ba3296c8c7d3e2924ec54e4e19583d382179: one new test,
`tests/sim/boss/runner-escape-lands-ride.test.ts`, and this record. Tests alone: no line of `src/` is
changed. Nothing moved: no stored ride, no data. PICKS: none. No fault of the game was found.

MEASURED on this tree, ALONE on my machine (no run beside it by a reading of the processes before; one
reading of a commit's diff by `gh api` was made while it ran), 11:04:55 to 11:07:37 PM MT, Dec 10, 2026:
`tsc --noEmit` 0; vitest 21 files (the twenty of the head before and the new one): 479 passed, 0 failed,
0 skipped, 0 todo; `node tools/skips.mjs --check` exit 0. The new file: 10 tests, 55 s. NOT RUN: the
whole `npm test`, `npm run build`, any file of `tests/` outside those twenty-one. Free disk: 3,569 MB.

### 0. The lines and what stood before

By the count of the head before (213 of the boss cards' 497 lines cited by no test), five of the eight
Escape lines of the Runners were cited by none: `game-plan/boss-cards/LA1-borderland-keep.md` l.182,
`LA4-scorched-wastes.md` l.193, `LA5-frostpeak-pass.md` l.165, `LA6-ashen-citadel.md` l.164,
`LA8-dawnreach-terrace.md` l.205. Read against each land's tests first: the role's law of the escape is
held on a fixture (`runner.test.ts`, `roles.test.ts`), the gems on the real loop on one level of each map
shape (`escape-gems-ride.test.ts`); no test rode a land's own Runner to its escape in each land and read
the line's clauses together. The three lines that were cited (LA2 l.172, LA3 l.173, LA7 l.200) say the
same law and are ridden with the five.

### 1. The test

All 24 fights of a Runner that the data lays (three a land), the real loop with every real module, two
seeds of the bed, three knights (the bed's kiter, the bed's knight who keeps away, a knight of the file
who rides at the boss): 144 rides. Each clause of the line is read by the test's own reading of the
contract's words:

- "the escape bar runs only while the fight is live": `fight.escapeLeft` is whole before the ring locks,
  whole when first said, falls a tick a tick, never on a step on which the world stood, and has run
  `runner.escape_s` when it is out.
- "finishes the attack under way": an attack that stood a tick before the bar's end with ticks of its
  phase to go stands on the bar's last tick; until a gate unbars it is the same attack and goes back in
  no phase; the gate unbars no sooner than the phase's own end; one that stood in its tell is struck
  before the gate unbars.
- "starts no other": from the bar's end no tell of the boss with a class that hurts is said.
- "rides for the gate farthest from the knight": no gate open before the bar's end; exactly one after,
  the same to the end; it is the farthest from the knight as he stood before the step or after it, or (the
  lead's ruling of Dec 4, 10:11 PM MT, and the blind gate of br168) the farthest gives the Runner's whole
  body no free way out, by the real field's `freePlace` along that way; the escape is said within the
  body's radius of that gate's point. The gates' points are read off `ring.gates`, so the test stands
  where the gates lie left and right too (the boss' builder's 43916fad, not on this tree).
- "Its helpers fade with no reward": none stands after, no kill is told, nothing is laid for them.
- "The ring breaks into gems worth `runner.escape_payout_levels`": what the boss's module lays on the tick
  of the escape is `runner.escape_gem_count` gems and nothing else, worth that share of a level-up.
- "No chest and no gold pile": no chest or item event, no new chest on the field.
- "those on the ground stay to be picked up": each coin that lay there lies there still or was taken up
  by the knight on that tick.
- "up to `runner.trail_gold_cap`": the role's count of the gold spilled never passes the cap.

THE WEIGHT, printed and held above nought: "24 fights of 8 lands, 2 seeds, 3 knights: 144 rides, 144
escapes, 0 with a clause broken; the bar ran out with an attack under way in 27 (16 in its tell), with a
land's beat under way in 6; the gate unbarred 86 ticks after at the most and it was through 390 ticks
after that at the most; the other gate in 21; helpers stood at the escape in 126; coins lay on the ground
at it in 10; the most gold a fight spilled, by the role's count: 60 of the cap's 120" (the print of my run
of 11:02 PM MT on the test's code as committed; its head comment was lengthened after, and the measure
above, which prints nothing, ran after that).

### 2. The reds (STATED: my probes, each a change of `src/` made for one run and put back from a kept copy; `git status` read clean after; none committed)

| Probe | The change | The test |
| --- | --- | --- |
| A | runner.ts: the bar's end sends it to the gate from any phase | 8 of 10 red, 27 rides (11:03 PM MT, on the test's code as committed) |
| B | runner.ts: the gate is always the other one | 8 red, 116 rides |
| C | runner.ts: the bar's end stops no new attack | 8 red, 79 rides; 82 of 144 escape |
| D | index.ts (the boss' builder's): the gems' worth doubled | 8 red, 144 rides |
| E | index.ts: the helpers are not removed | 8 red, 126 rides |
| F | runner.ts: the bar falls two ticks a tick | 8 red, 144 rides |

B and C were run on the test before the reading of the tick before the bar's end was added; D, E, F and
A's second run on the code as committed. A's FIRST
run was green but for the weight: the test read the role's words only after the step on which the bar
ran out, when the attack was already dropped. The reading of the tick before was added for it, and A is
red since.

### 3. NOT HELD by this test, and where it is

- The key poses: the scene's.
- "at Run with its usual Sprint bursts" (LA4 l.193): `runner-la4.test.ts`. "leaves the rails" (LA8
  l.205): `runner-la8.test.ts`. Where the gems lie: `escape-gems-ride.test.ts`.
- The cap of the spilled gold AT the cap: no ride nears it (60 of 120 at the most). A coin past the cap
  spills nothing on the fixture (`runner.test.ts`, "a coin event past runner.trail_gold_cap spills
  nothing"; `runner-spill-count.test.ts`).
- A LAND'S BEAT under way at the bar's end (6 rides) is counted and not held to its end. A beat may be
  ended on any tick by its land's own word or by a hit (`beat.ts`, `endWith`), so a beat dropped by the
  bar cannot be told from one that ended of itself by what the state says. Probe A dropped those six
  beats and no fault was said for them. What follows a beat is held as for an attack.
- The 21 rides of the other gate: STATED by my probe before the test (never committed), they are the
  level-5 Bridges of Lands 2 to 7 and two rides of LA2.7 and LA4.7 with a solid on the gate; the test
  holds for each that the farthest gate gave the body no free way out.
- The knights are the measure's, not a player's: no ride says how the escape feels.

### 4. Lent, and next

Lent by name to the boss' builder at 10:43 PM MT: three places of `runner.ts` (`runnerGatePoints`,
`sayGates` with `runnerGates`, the head comment) for the lead's bb59 on row O2683. His one commit is
43916fad046483b621af1c8e319e5868a1af9ef5; its diff of `runner.ts` is READ (the three places, and one new
export `runnerGatesTurned`), not yet ridden by me. NEXT: lot 2 of O2975, the eight Helpers lines of my
roles that no test cites (LA2 l.70, l.97, l.124, l.151; LA3 l.69, l.124, l.152; LA8 l.204), then lot 3,
the Stronger form lines.


## J2: O416 TAKEN IN; THE STILL KNIGHT READ AND CORRECTED; O2935 RIDDEN OVER MY HEAD; THE RAM'S LINE OF LAND 5 READ; THE LIST AT ITS END AND THE COUNT OF THE BOSS CARDS' LINES NO TEST CITES (the lead's br184 of 8:51 PM MT, Dec 10, 2026; written 10:34 PM MT by the machine's clock)

ONE commit over aacaf23613e9bb49f5192c6c1ee5490415dfbaaf: floor reader 8's test of row O416 taken in as
he wrote it (`tests/sim/boss/runner-helpers-map-walls-ride.test.ts`, new here), a comment of
`tests/sim/boss/skylord-perch-ride.test.ts` (its head words on the still knight) and this record. No line
of `src/` is changed. Nothing moved: no stored ride, no data. PICKS: none.

MEASURED on this tree, ALONE on my machine (nothing beside it, by a reading of the processes before),
10:33:58 to 10:36:45 PM MT, Dec 10, 2026: `tsc --noEmit` 0; vitest 20 files (the nineteen of the head
before and the one taken in): 469 passed, 0 failed, 0 skipped, 0 todo; `node tools/skips.mjs --check`
exit 0. NOT RUN: the whole `npm test`, `npm run build`, any file of `tests/` outside those twenty.

### 0. O416: floor reader 8's test taken into my head (the keeper's row: "the taking of floor reader 8's test into his head and its hand-in")

The file is his, bit for bit: git blob 33ca1decd0f12bf457d53e0a8c1ccb7fbcedeaa8, the same on his
113d3fb2a9e8d91cc918a1750fa7016dfca020eb and on his 28962895edc7fa2797ef83eebba07dc3fbaceeb7 (read by gh
api, no fetch; the hash read on my tree by `git hash-object`). No line of it is changed by me. What it
holds (the lead's ruling fr8r177, "(a) stands as built"): the Runner asks its helpers through the ring's
wall, a place that reads no wall of the map; the enemies' `spawn` gives a ground body the field's nearest
free place; so no helper is born or stands across a wall of the map. MEASURED on my tree, the test's own
print, 10:32:56 to 10:33:03 PM MT: LA1.3 fight 1, the bed's first seed, the real loop: 8 rides, 8 locked,
4 rings reach past a wall; 16 helpers asked, 12 where the body would cross a wall, 8 with the middle
beyond it; 12 born at another place than asked, 0 born across a wall; the least room of a helper's body to
a wall on 2,972 steps: 0 L. His figures, and the same. ITS RED, MEASURED by a probe of mine at 10:33 PM MT
(the one line of `spawn` in `src/sim/enemies/index.ts` that asks the field for the free place set to the
asked place; the file put back from a kept copy, `git status` clean of it after): 1 of 2 red, "12 born
across a wall". A first probe of mine changed the wrong line (a child's birth, not `spawn`) and the test
stayed green; said so that the red is not taken for more than it is.

### 1. The still knight: my finding of 9:51 PM MT is CORRECTED

What I mailed at 9:51 PM ("a knight who STANDS still in a Courtyard corner drew the Swoop once in one corner
and never in the next; why NOT READ") was true of that probe and not of a knight who stands. STATED (a probe's figures, held by no test), by a
second probe (10:23:49 to 10:24:06 PM MT, never committed; LA2.6, the bed's first seed, 12,000 ticks of
fight a corner, two corners, the knight kept alive):

| The knight | Moved from his place, at the most | Swoops told | Drops told | Rests | Hits taken |
| --- | --- | --- | --- | --- | --- |
| held on his place every tick, the kiter's hand | 0.14 L | 23, 23 | 23, 24 | 1, 1 | 57, 57 |
| held on his place every tick, no hand | 0.07, 0.08 L | 23, 22 | 23, 23 | 1, 1 | 57, 56 |
| set there once, or until the ring locks, and left, no hand (the first probe's knight) | 0.53, 0.55 L | 1, 0 | 24, 24 | 24, 24 | 25, 24 |

So he IS dived at where he stands on his place. Left with no hand he is moved half an L deeper into the
wedge between the ring's wall and the map's corner, and there a rest in the air stands where each Swoop
would. STATED, by a reading of `skylord.ts` (l.1060 and l.982) and no test: the Swoop's way-out check finds
him no way out, the card's ladder plays the plain attack in its place (ENEMIES-bosses.md l.144) and that
one's own check finds none either, so it rests (l.145). The ladder is the card's own; no fault is named.
What moved him half an L is NOT READ. A PLAYER'S SIDE OF IT, for the lead's eye and no row of mine: a
knight who waits in that wedge meets the Talon Drop at its own step and no Swoop.

### 2. O2935, the bosses' builder's cure in my lent `entryMarks`: my YES

His 85222ae1e1 (on eb66d850; a MOVER by his word): its diff of `src/sim/boss/warlord.ts`, read by gh api
with no fetch, laid over aacaf236; the file then equalled his head's bit for bit. Ridden ALONE, 9:58:22 to
10:07:29 PM MT: `tsc --noEmit` 0; vitest 46 files (every `warlord*.test.ts` of `tests/sim/boss`, `roles-*`,
`footing-ring-elsewhere`): 788 passed, 0 failed, 8 skipped, 1 todo (the marks that stand in the skips'
list). My tree was put back clean; nothing of his is on this branch. A probe of mine (never committed; the
plain kit's first call on the role fixture, both forms, 1,920 layings: his feet every 3 degrees round the
wall and at three quarters of it, the rider at four distances), STATED: with his change four marks in all
1,920 and none nearer his feet than `clearL`; without it 512 of 1,920 held one nearer. My question of a
call of three was answered by him (10:23 PM MT) by reasoning I hold with: the old laying sets the two
nearest marks half a share from the rider's bearing, so the least turn is the kindest to the rider. His
child 67c86f2a (the seam `helpers` of l.947 names his feet and a planted standard's foot; `startCall`'s
comment names O2935) is READ by me in its diff, NOT RIDDEN by me (his measure: 56 files, 1,034 passed).

### 3. The Ram's Recovery cell of Land 5 (floor_reader_5's line to me): not a fault of `runner.ts`, not red on main

MEASURED 10:20:17 to 10:21:28 PM MT on a scratch tree equal to main caf5e0f3 blob for blob (`src`,
`tests/lands/la5`, `tests/sim/integration`, `game-plan`, `config`: 5,460 files compared by their git
hashes; `bots` and `tests/bots` with main's changed files laid over; all by gh api, no fetch; a bare vitest
config, since the repo's own asks git): `tests/lands/la5/boss-cards-ride-1.test.ts` 61 of 61 green. In that
ride (LA5.3, the Sled locked at 28613, escaped at 30739) the last Ram is followed by the land's beat and
the opening, and the bar runs out one tick into the opening. The code: `after()` and `open()` of
`runner.ts` ride for the gate when the bar has run out ("No opening while it is running for the gate",
ENEMIES-bosses.md l.550; l.542); `tests/sim/boss/runner.test.ts` l.808 holds it (tell gore, strike gore,
gate). A move of 0 ticks, not open, straight after the Ram can be nothing else in that code. Whether the
bar had run out at the reader's ticks on his changed views is NOT READ (I do not hold those trees). The
line is the clause's: "what follows it is the Recovery cell's" names no leave for l.550. Its cure is the
owner's of `tests/lands/la5`: told to the keeper and the reader at 10:22 PM MT. The scratch tree is removed.

### 4. The list is at its end

Of the keeper's rows under J2 (OWED rev 275) none is left that I can build without another's word:
O1137, O730 and O416 are done tonight; O2536, O2537, O2538 and O2579 (cured by cccac6c9, which is on
main caf5e0f3 by `git merge-base --is-ancestor`) are stale and said so to the keeper; the others wait on a ruling, a look for
Brandon, or another owner (O113, O114, O120 the enemies' and the contract's; O989, O1644, O1840 the lead's
and the painter's).

### 5. What of the lands' boss cards no test cites: a count by a script

The script (a probe, never committed) reads the 48 boss cards of `game-plan/boss-cards/LA1..LA8-*.md` and
takes of each its attack rows and its lines Signature, Sees, Happens, Can do, Never, Stronger form, Escape
and Helpers: 497 lines. A line is CITED where a file under `tests/` of 9ffe2ffd's tree (the join of the
fifth round and my D6 turn) names its number (`l.N`, `l.A to l.B`) after the card's file or `LA<N>`, or
bare in a file whose path names the land. A cited line is not thereby HELD, and a line a test holds by
reading the cell (Land 5's `boss-cards.ts` reads every row) is not thereby cited: the count is the
script's and no more.

- 284 of 497 cited; 213 not: 156 attack rows (their cells are poses for the painter, with the Mark and
  Overrides cells among them), 27 Signature lines (a name alone), and 30 lines of rule.
- EVERY Sees, Happens, Can do and Never line of the 48 cards is cited by a test.
- The 30 lines of rule no test cites: 17 Stronger form, 8 Helpers, 5 Escape; 23 on the five roles' cards,
  7 on the Breaker's (the bosses' builder's).

| Land | Lines of rule no test cites, the five roles |
| --- | --- |
| LA1 | Runner l.180 Stronger form, l.182 Escape |
| LA2 | Helpers: Bombardier l.70, Skylord l.97, Warlord l.124, Runner l.151 |
| LA3 | Helpers: Bombardier l.69, Warlord l.124, Runner l.152 |
| LA4 | Stronger form: Marksman l.75, Skylord l.133, Warlord l.162, Runner l.191; Runner l.193 Escape |
| LA5 | Runner l.165 Escape |
| LA6 | Runner l.164 Escape |
| LA7 | Stronger form: Warlord l.170, Runner l.201 |
| LA8 | Stronger form: Marksman l.89, Bombardier l.118, Runner l.206; Runner l.204 Helpers, l.205 Escape |

The Breaker's seven, for the bosses' builder: Stronger form LA1 l.43, LA2 l.37, LA3 l.36, LA4 l.46, LA5
l.32, LA6 l.32, LA8 l.61. MY PICK for what comes next, if the lead says go: the five Escape lines of the
Runner first (LA1, LA4, LA5, LA6, LA8), each read against the tests of its land before a test is written,
since a line may be held and not cited.

## J2: THE COUNT OF THE SKYLORD'S PERCHES AT A MAP'S WALL (the keeper's row O730); ONE NEW FILE OF TESTS, NO SRC CHANGED (the lead's br184 of 8:51 PM MT, Dec 10, 2026: "NEXT: the next rows of J2 by your own list, your pick inside your piece, each id told to the keeper before you begin"; written 9:50 PM MT)

ONE head over 8acfec5f084e56a931111a06889a51e01a930814: one new file of tests,
`tests/sim/boss/skylord-perch-ride.test.ts`, and this record. No file of `src/` is changed, so no stored
ride can move by it and none was replayed. The DATA SET did not move. NO FAULT OF THE GAME WAS FOUND.
PICKS: none. WHAT A PLAYER SEES: nothing new; the game is as it was.

**What was owed.** THE ROC BEYOND A MAP'S WALL (below) cured the perch at a map's wall on Dec 3 and left
"How many are left by the ring's reach alone" UNKNOWN: `skylord-map-wall.test.ts` holds the law on a
fixture whose walls the test sets itself, and no test rode the real fights for it.

**What the new file does.** It rides the real loop with every real module through every fight of the
Skylord the data lays on a walled level (17 fights: 11 on the Walled Courtyard, 6 on the Bridge), the
knight kept alive, each ride to 16 perches (a number of the file's own), and holds on every tick that the
body's circle is through no wall of the map, and on every perch taken after a dive on the kit's line that
it stands the kit's length inside the nearer wall along its lane, the ring's or the map's, held inside
both walls by its circle (ENEMIES-bosses.md l.435; the lead's word of Dec 3, 2:49 PM MT; BUILD-55 point
3). Every distance is the test's own reading, written apart from the role's. Two kinds of ride:

| Ride | Rides | The ring reached beyond a wall of the map | Perches | At a wall of the map | Held by its circle at the map's wall | At the ring's | Set by a land's card |
| --- | --- | --- | --- | --- | --- | --- | --- |
| The bed's kiter from the start's own place, both seeds of the bed | 34 | 0 | 544 | 0 | 0 | 56 | 27 |
| The kiter held in a corner of the Courtyard until the ring has locked, four corners, the bed's first seed | 44 | 44 (by 1.287 L at the most) | 704 | 263 | 42 | 11 | 23 |

MEASURED, printed by the file's last test on the tree of this head (9:47:24 to 9:49:43 PM MT, alone; 30
of 30 green). Of these sums the test HOLDS: the law on every one of the 1,248 perches; that the ring of
all 44 corner rides reaches beyond a wall of the map; that the perches at a wall of the map are more than
none. The sums themselves are printed, not held by a line of their own (they would move with any honest
change of the role, and no number of the game is typed).

**What it says.** For the bed's kiter the cure of Dec 3 has nothing to do on main as it stands: the ring's
law lays the ring whole inside the walls in all 34 rides, so no lane's far end lies beyond a wall. A knight
who is in a corner when the ring locks is the case the cure is for: there 263 of 704 perches (37 of 100)
are cut at a wall of the map and the law holds on each. "A lane too short" was met by no ride.

**That the file bites** (MEASURED by a probe, 9:42:36 to 9:43:34 PM MT, never committed, the source put
back, `git status` clean of `src/`): the map's bounds taken from the two perch lines of `skylord.ts`
(l.1260, l.1487): 12 of 30 red, the eleven corner tests and the count.

**A FINDING, not called a fault (CORRECTED in the entry above, 10:30 PM MT: he is dived at where he stands on his place): a knight who STANDS in a corner is seldom dived at** (MEASURED by a probe
of 9:32 PM MT, never committed; LA2.6, 36,000 ticks of fight a corner, the knight never moved): the Swoop
began once in the corner (-1, -1) and never in (1, -1); the rest took its place. Why is NOT READ (the
way-out check of l.144 is my guess, STATED). A still knight is no player's ride, so it is no row of the
first ten minutes; it is named to the lead with this head.

**Other words of this evening, no code of mine:**
- O1137, a READING on 9ffe2ffd's tree, given to the keeper at 9:00 PM MT: none of the four reads of a
  solid in `runner-la2.ts` (l.127, l.214), `skylord-la4.ts` (l.89) and `warlord-la8.ts` (l.509) meant a
  prop alone; the five of the Breaker's files are the bosses' builder's word.
- The landing builder's cut for the fifth round (MEASURED, each file alone, the data made anew): at point
  23 (8c8f5f97) huntsman-snap 17 of 17, keg-ride 19 of 19, elite-cards 56 of 56 green; at point 36
  (ea347a3c) huntsman-snap RED 16 of 17 (l.422), keg-ride RED 18 of 19 (l.542); the bracket was closed by
  the landing builder at line 33.
- br185 (the Muster Line's sides show no entry chevron): YES at 9:08 PM MT, my file does not move.
- `entryMarks` of `warlord.ts` and its one call in `startCall` are LENT by name to the bosses' builder
  (8:59 PM MT; his row O2935, for the sixth round): the rider's `kit.call.clearL` and the free place
  (O2753) stay whole, a land's marks are not turned unless the lead's row says, my mark tests ride over his
  sha when he names it.

**MEASURED on this head's tree, alone, 9:44:15 to 9:47:04 PM MT:** `tsc --noEmit` exit 0; vitest, 19 files
(the 18 of the fifth head and the new one): 467 passed, 0 failed, 0 skipped; `node tools/skips.mjs --check`
exit 0. Free disk 3,596 MB.

**NOT RUN:** the whole `npm test`, `npm run build`, the page check, any replay of a stored ride, the other
files of `tests/sim/boss` (no source moved).

## J2: THE FIFTH HEAD OF THE SWEEP, THE 21 RING SUMS AND THE REST LINES; ONE NEW FILE AND THREE GROWN, NO SRC CHANGED (the lead's br182 of 7:00 PM MT, Dec 10, 2026: "YES to a fifth head: the 21 ring sums and the rest lines, tests alone, after the D6 commit"; written 8:13 PM MT, Dec 10, 2026)

ONE head over 18fecbc03bddafec3b5ad616e32e6080c29061f7: tests alone and this record. No file of `src/` is
changed, so no stored ride can move by it and none was replayed. The DATA SET did not move. NO FAULT OF THE
GAME WAS FOUND: every new test is green on the tree as it stands. PICKS: none.

**What was left by the fourth head** (the entry below): 21 sums of the form `- ring.x`, `- ring.y` that
its file `roles-ring-elsewhere.test.ts` did not reach ("each is a hold at the ring's wall or a search of
the ground with solids on it"), and the lines that end an opening where something else begins (each
role's `if (fight.open) setOpen(state, ctx, fight, false, tick);`), of which the fourth head held one
kind, a beat told in an opening.

**The method** is the sweeps' before, by the same probes, never committed: the sum's minus made a plus
(or the line dropped) in the source, the named tests run, red read, the source put back (`git status`
shows no file of `src/` changed). Each new test was run green on the clean tree first.

**THE 21 RING SUMS: 21 of 21 are held now** (MEASURED, each change RED, 7:27 to 7:44 PM MT; the proofs
ran one after another, the tests' writing beside them, so their seconds are not figures):

| Sums | Where | Held by | What the test asks |
| --- | --- | --- | --- |
| role.ts l.704, l.705 | `freeSpot`, the place brought inside the wall | `footing-ring-elsewhere.test.ts` (new), test 1 of each ground | of every place of a lattice that reaches beyond the ring's wall, the nearest free place and the goal of a ride to it, with and without the place the body comes from, are the same places on a ring laid elsewhere, moved |
| role.ts l.856 (both), l.858 (both) | `roundSolids`, a stride among props | the same file, test 2 of each ground | from every free place of the lattice a stride to eight sides, a body's own radius long, is the same stride, moved |
| role.ts l.1126 (both) | `fleeStep`, the flight held to the ground | the same file, test 3 of each ground | every stride of the Runner's flight before a rider who chases it, each asked from the same place, moved |
| role.ts l.1230, l.1231 | `reachOf`, `outTo`: a long block | the same file, the long block, at two turns | the same answers, moved, with a long block (a capsule) across the ring, turned two ways: one turn reaches each of the two sums |
| runner.ts l.337, l.338 | `runnerGateBlind` | the same file, the Runner's gates | where it leaves by a gate and whether the gate is shut, of gates all round a ring with props; a gate is blind where a prop stands in the reach of its whole body beyond the band and not a hair beyond that reach or beside its way: the same of every gate, here and moved |
| marksman.ts l.1121 (both) | `act`, a stride to a side held inside the wall | `roles-ring-elsewhere.test.ts`, the Marksman circling at the wall, both forms | the same fight, moved, the rider kept across the ring from it, so that it circles along the wall: every tick the same, moved; the test counts the strides of its rest that end on the wall's line and asks that there are some (READ: 480 such strides of 3,600 ticks in the plain form, 576 in the stronger) |
| beat.ts l.626 (both) | `standAt` | the same file, a stand asked beyond the wall | a signature asks a stand at a place beyond the wall of a ring laid elsewhere: the Marksman's stand is on the line from the ring's middle to that place, its own radius inside the wall; it comes there and stands open |
| warlord.ts l.701 (both) | `marksOf`, a land's mark brought to the wall | the same file, a land's entry marks | a signature gives the marks of a Call to Arms, all but one beyond the wall of a ring laid elsewhere: each of those lies on the wall on the line from the ring's middle to the place given; the one inside stays |
| warlord.ts l.1545 | `fallSide`, the floor to the wall | `warlord-standard-wall.test.ts`, a new describe, on the ring as the fixture lays it and laid elsewhere | the standard on the ring's level line, the floor to the near wall a little longer than the lying pole, the rider aside of its line on the other side: it falls away from him, to the wall, and lies there whole; both forms, both walls |
| warlord.ts l.1823 (both) | `keepPlace`, a guard's keep place held inside the wall | `warlord-guards-keep.test.ts`, as it stands (a ride of the real loop, not of the sweep's fast list) | no new test: the two changes are RED on it as it lies (4 tests each), where the ring locks where the rider is |

Of the footing's file, STATED from its writing: the lattice and the props are skewed off each other's
lines, because a body that stands on a prop's own line is pushed to one side or the other by the last
bit of a sum, and a ring laid elsewhere flips that bit: a tie, not a fault. A flight ridden apart on the
two rings grows that last bit stride by stride (the flight turns on it at a wall), so each stride is
asked from the same place, moved, and not from where the other ring's flight has come to.

**THE REST LINES: 7 of 7 are held now** (MEASURED, each line dropped, RED on `roles-waits.test.ts`):
bombardier.ts l.1663, marksman.ts l.1229, skylord.ts l.1725, runner.ts l.1578, warlord.ts l.2193 (a Rise
again while it stands open: lead ruling LR34; ENEMIES-bosses.md l.196); runner.ts l.1165 (its escape
clock runs out while it stands open: l.542, l.550, "No opening while it is running for the gate");
warlord.ts l.1442 (its standard topples while it stands open: LA1-borderland-keep.md l.149). Each test
asks that `fight.open` is false and `fight.openUntil` is that tick, then and on the tick after.

**The tests** (`tests/sim/boss/`; MEASURED on this tree before this record was added, alone, 8:12 PM
MT: `tsc --noEmit` exit 0; 18 files, 437 passed, 0 failed, 0 skipped (the fourth head's 15 files
with the new file, `warlord-standard-wall` and `warlord-guards-keep`); `node tools/skips.mjs --check` exit
0; 23 tests are new; each file names a time limit of its own; none types a number of the
game):

| File | Tests (new) | Its time limit |
| --- | --- | --- |
| `footing-ring-elsewhere.test.ts` (new) | 10 (10) | 120,000 ms |
| `roles-ring-elsewhere.test.ts` | 14 (4) | 120,000 ms |
| `roles-waits.test.ts` | 36 (7) | 120,000 ms |
| `warlord-standard-wall.test.ts` | 9 (2) | 60,000 ms |

**NOT RUN**: the whole `npm test` (the lead's T51) and the build; the bots; the other files of
`tests/sim/boss`; no stored ride was replayed. The sums and lines of the other
owners' files were not swept.

**AFTER THE D6 COMMIT**, as the order has it: the turn of D6 is 9ffe2ffd228fa3bc8cfcad83e2a2b97d27867999
(tests alone, one child of aab567c1 over the join of the fifth round afdbda1a, handed in at 8:12 PM MT;
its record is r9 of work/reports/land-3.md on that line). This head touches no file of it and lies on its
own line over 18fecbc0.

## J2: THE FOURTH HEAD OF THE SWEEP, SEED 2 OF THE BOMBARDIER, THE MARKSMAN AND THE SKYLORD; ONE NEW FILE AND FOUR GROWN, NO SRC CHANGED (the lead's br180 of 5:52 PM MT, Dec 10, 2026: "QUESTION 1: YES, a fourth head, the other three roles, until the contract builders word or a row of the keeper outranks it"; written 6:41 PM MT, Dec 10, 2026)

ONE head over 96c85f3c0acd1f5857472af28b631e1d7a9da976: tests alone and this record. No file of `src/` is
changed, so no stored ride can move by it and none was replayed. The DATA SET did not move. NO FAULT OF THE
GAME WAS FOUND: every new test is green on the tree as it stands.

**The method** is the three sweeps' before (the entries below): the same probe, never committed. The list
of a file: the fast files of `tests/sim/boss` that read the role, with the three heads' files. A survivor
was then tried against the wider list, in the copy. Each new test was run green on the clean tree and then
PROVEN: the change put into the source, the test run, red read, the source put back (the sources of the
copy compared byte for byte with this tree's after the last proof: the same; `git status` shows no file
of `src/` changed).

**MEASURED, what was swept** (a sample of 40 by seed 2 of the places found in the whole file; 6:01 to
6:11 PM MT, alone):

| File | Found in file | Tried | Caught | Survived | Fell to the wider list | Held now by a new test | Not held |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `bombardier.ts` | 723 | 40 | 35 | 5 | 1 | 3 | 1 |
| `marksman.ts` | 725 | 40 | 34 | 6 | 0 | 3 | 3 |
| `skylord.ts` | 903 | 40 | 24 | 16 | 3 | 7 | 6 |

**What the wider list caught** (MEASURED, 6:12 to 6:19 PM MT, in the copy): bombardier.ts 531:53 (the
counted ticks of the Powder Barrel turned about: red in two tests of the lands' moments), skylord.ts
918:84 (the stride of its flight, a quotient made a product: red in two tests of its seams), skylord.ts
941:17 (`min` to `max` in the room left under the helpers' cap: red in three tests of a beat's helpers),
skylord.ts 1798:6 (the blocks of a signature not spent at its end: red in two tests of its seams).

**The tests** (`tests/sim/boss/`; MEASURED on this tree before this record was added, alone, 6:38 to
6:39 PM MT, with the three heads' files: `tsc --noEmit` exit 0; 15 files, 390 passed, 0 failed, 0
skipped; 31 tests are new: 10 of the new file, 10 of the Skylord's, 5 of `roles-waits`, 3 of the
Marksman's, 3 of the Bombardier's; each file names a time limit of its own, 120,000 ms; none types a
number of the game):

| File | Tests (new) | What the new tests hold | The changes they were proven red on |
| --- | --- | --- | --- |
| `roles-ring-elsewhere.test.ts` (new) | 10 (10) | on the five roles, both forms: the fight played twice from one seed, once as the fixture lays it and once with the whole scene (ring, body, rider) laid the test's own length away along both of the world's lines; on every tick of the test's own stretch the role is in the same phase of the same attack, its body, every mark it tells and every entry mark it asks a helper on are where they are in the first fight, moved as the ring is | skylord.ts 1534:40 of the sample; and 19 more sums that take the ring's place away, by hand (the list under THE RING ELSEWHERE below) |
| `skylord-edges.test.ts` | 14 (10) | 3: the drum rolled askew of both of the world's lines, the long block across its way, behind (stops nothing) and ahead (stops it where the two touch); 4: a beat in the place of the loop's last attack is followed by the opening and the next loop; 5: after a stand before an attack the attack after it is asked again, of each of the four attacks; a Block Drop begun from such a stand on the ground is in the air from its tell's first tick; 6: no mark of its kit is a shot, through a loop of the stronger form and of the lane of a drum that rolls | 685:16, 707:48, 848:95, 990:4, 1063:4, 1072:63; by hand the other arm of l.685 and of l.707, both arms of l.708, `once` of l.1003, l.1012, l.1118, l.1128, l.1172, and the line `own.asked = false` dropped at l.985, l.1106, l.1159 |
| `marksman-edges.test.ts` | 12 (3) | 6: a leap longer than the ring holds, with the ring laid elsewhere than about the world's middle: the landing spot is the card's length inside that ring's wall; 7: staggered on the tick its marks go live, the lines, the mark beside them and the Landing rings of a Fall Back are live, none is cleared and the bag holds them | 808:77, 898:40; by hand the other arm and the outer sign of l.808, l.897 and l.899 (`<` to `<=`) |
| `bombardier-edges.test.ts` | 10 (3) | 5: the bag holds a mark a signature answered beside the rings to the tick before its end and not from the tick it ends; 6: a Rise again in the tell spends that mark with the rings and empties the bag; 7: a beat in the place of the loop's first Keg Lob: no keg is thrown through the attack after it | 937:8, 1039:28, 1658:6; by hand `<` to `<=` in the filter of l.937 and the lines l.1656 and l.1657 dropped |
| `roles-waits.test.ts` | 29 (5) | 4: on the five roles, a hit its signature answers with a beat, told in its opening, ends the opening on that tick: the beat's tell begins and nothing stands open | marksman.ts 909:49; by hand the same line of `cut` in bombardier.ts l.1208, skylord.ts l.908, warlord.ts l.852, runner.ts l.910 |

Test 3 of `marksman-edges.test.ts` was rewritten on a helper it shares with test 6 (`longLeap`); it holds
what it held.

**THE RING ELSEWHERE, the finding of this head.** The roles' fixture locks every ring about the world's
middle (`role-helpers.ts`), where a sum that takes the ring's place away and one that adds it are the
same sum. In the game the ring locks where the rider is. So every sum of the form `- ring.x`, `- ring.y`
in my files was tried with a plus against the new file (MEASURED, 6:31 to 6:38 PM MT, in the copy, the
proofs of the other files beside it, so its seconds are not figures): 43 places.
- RED on the new file, 20: marksman.ts l.798, l.799; skylord.ts l.1534 (both); warlord.ts l.1229 (both);
  runner.ts l.272 (both); role.ts l.528, l.529, l.592, l.593, l.608 (both), l.611, l.612, l.655, l.656,
  l.716, l.717.
- GREEN on the new file and held by test 6 of the Marksman's: marksman.ts l.808 (both).
- GREEN on the new file, NOT HELD by it, 21: marksman.ts l.1121 (both); warlord.ts l.701 (both), l.1545,
  l.1823 (both); runner.ts l.337, l.338; beat.ts l.626 (both); role.ts l.704, l.705, l.856 (both), l.858
  (both), l.1126 (both), l.1230, l.1231. STATED by reading: each is a hold at the ring's wall or a search
  of the ground with solids on it; the new test's fight has no solid and its rider stays at a share of
  the ring's reach, so none of them is reached there. They were NOT tried against the wider list: whether
  a test of a land's ring holds them is UNKNOWN. This is what is left for a head after this one.

**NOT HELD, each named** (STATED by reading and by a probe of the data's ticks, never committed; no test
stands for any; none is proven either way):

| Place | The change | Why I read it as no change of what the role does |
| --- | --- | --- |
| bombardier.ts 1410:50 | `c.count - l.thrown` to `+` | by the data all the kegs of a Keg Lob are thrown inside its tell, so where the line is read both sums give the same tick |
| marksman.ts 819:13 | `whole > 0` to `>=` | a leap of no length: the quotients are no number, the cut is not less than nought, nothing is written; a test of it was written, was green both ways and was taken out |
| marksman.ts 1032:108 | a plus to a minus in the burst's last end | the sum is written over on the tick the next line shows, or the burst is cancelled; it differs only where a strike is as long as a tell, and by the data it is not |
| marksman.ts 1225:28 | `own.burst.cancelled = true` to `false` at a signature's rest | the attack is `''` at rest and the next burst lays its bag anew |
| skylord.ts 847:4 | `own.attack = ''` dropped | the rest and the next step both write it themselves |
| skylord.ts 867:10, 907:6 | `own.crashed = false` dropped | the word `crashed` of its bag is written and read by no line of `src/` (tests alone read it); at l.867 the joint is asked only where no crash stands |
| skylord.ts 987:4 | `own.dive = 0` dropped | the dive is nought wherever a drop begins (tried by hand: green) |
| skylord.ts 1229:6 | `own.from = ...` dropped | `from` is not read in the flight to the middle |
| skylord.ts 1348:67 | `!== 'strike'` to `===` | by the data a fall's cue begins inside the tell, before the strike's ticks are reached |

Beside the sample, warlord.ts l.2193 (`setOpen(..., false, ...)` to `true` in its `rest`, a signature's
rest laid in an opening) was tried by hand against `roles-waits.test.ts`: GREEN, not held. Its sisters in
the other four roles' `rest` (bombardier.ts l.1663, marksman.ts l.1229, skylord.ts l.1725, runner.ts
l.1578) and warlord.ts l.1442, runner.ts l.1165 were NOT tried.

**The boss builder's word of 6:30 PM MT, for knowledge** (nothing of this head): his frame's door
`committedOf` asks `role.committed?.(...)` of my roles and answers false through the whole entry itself;
in a walk, a rest, a recovery or an opening of a giant or the Breaker his door answers true while a
hazard of the body's own still stands, where mine answers false in every phase but a tell and a strike.
The lead's br181 of 6:35 PM MT: the entry is committed, by LR67, laid by the boss builder in the frame's
door; nothing of mine changes for it.

**NOT RUN, named.** The whole `npm test` and `npm run build` (rule T51; no src changed). The slow files of
`tests/sim/boss`; every test outside `tests/sim/boss` but the wider list's; every stored ride. So a
survivor here means "no fast test of the boss folder catches it", not "no test of the repo does". Of the
three files 120 places of 2,351 are tried by this seed (the first sweep's sample of them is in its own
entry below); the rest are not swept. `role.ts` and `beat.ts` got the first sweep and the ring's sums
alone.

**ONE SHEET: what a player would have met, had one of the held changes been made by mistake** (nothing a
player sees changes by this head):
- Any of the five, in any fight whose ring is not about the map's middle (every fight): a body sent
  toward the wrong side of the ring, a wall found where none is, a gate or a mark laid off the ring.
- Any of the five, struck in its opening where the land answers the blow with a beat: it would have
  stood open through the beat's tell.
- The Skylord: a drum that rolls askew stopped by a block behind it, or not by one ahead; no opening
  after a beat that took the place of its last attack; a second stand asked of nobody after a stand
  before a Swoop; a block told from the ground; a lane of a dive gone at its first hit.
- The Marksman: a leap that lands outside the ring; marks cleared by a stagger on the very tick they
  go live, so a shot told and never fired.
- The Bombardier: three kegs thrown in the tell of an attack that is no Keg Lob; a mark of the land
  beside its rings kept in its bag after it is over, or after a Rise again.

**PICKS: 0.** `node tools/picks.mjs --check` names no line of the five files. `node tools/skips.mjs
--check` exit 0 (146 places, 146 rows): no test of these is skipped, todo or expected to fail.


## J2: THE THIRD HEAD OF THE SWEEP, SEED 2 OF THE WARLORD AND THE RUNNER; ONE NEW FILE AND TWO GROWN, NO SRC CHANGED (the lead's br179 of 5:43 PM MT, Dec 10, 2026: "YES, a third head, the same way, as you laid it out. A fault of the game stays one line to its owner, the keeper and me, never a cure by your hand"; written 5:47 PM MT, Dec 10, 2026)

ONE head over d0c4dc8a1c374fdb0796a87a0d2bcb7610da74fd: tests alone and this record. No file of `src/` is
changed, so no stored ride can move by it and none was replayed. The DATA SET did not move. NO FAULT OF THE
GAME WAS FOUND: every new test is green on the tree as it stands.

**The method** is the two sweeps' before (the entries below): the same probe, never committed. The list of
a file this time: the second sweep's list and the second head's four files (the Warlord 36 files, the
Runner 30). A survivor was then tried against the wider list of the second sweep, in the copy. Each new
test was run green on the clean tree and then PROVEN: the change put into the source, the test run, red
read, the source put back (the two sources compared byte for byte with the head's after the last proof:
the same; `git status` shows no file of `src/` changed).

**MEASURED, what was swept** (a sample of 40 by seed 2 of the places found in the whole file; 5:21 to
5:33 PM MT; a few short test runs of mine ran beside it, so its seconds are not figures):

| File | Found in file | Tried | Caught | Past the probe's limit | Survived | Tried by seed 1 too | Fell to the wider list | Held now by a new test | Held by a slow file | Not held |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `warlord.ts` | 1044 | 40 | 36 | 0 | 4 | 1 (2045:18) | 0 | 3 | 0 | 1 |
| `runner.ts` | 683 | 40 | 27 | 1 | 12 | 2 (1235:10, 1507:21) | 2 | 7 | 1 | 2 |

The Warlord's 1918:44 fell to the wider list and is held by a new test as well; it is counted once, under
the new test. Of the Runner's, 955:55 is held on the Wheel and Gore alone and 1460:14 by the bag's word
alone (both said under the tests below). THE ONE PAST THE LIMIT is runner.ts 1543:31 (`own.phase ===
'run' && !tips` to `||`): the probe stopped it at its own limit of 150 s. Tried again alone against
`runner.test.ts` in the copy it did not end in 100 s and was stopped; it is read neither red nor green,
so I call it NOT MEASURED and do not count it caught.

Beside the sample, 17 places were tried by hand against the new tests alone, because a survivor showed
the line had sisters: the host's `plain` that refuses a rest and an opening in the four other roles
(bombardier.ts l.1218, marksman.ts l.919, runner.ts l.920, skylord.ts l.928); seven more lines of the
Warlord's placed target (l.1757, l.1765, l.1766, l.1767, l.1768, l.1770, l.1771); the `y` arm of
warlord.ts l.1918; of the Runner the other axis of l.727, the angle behind of l.723, `max` to `min` in
l.830, l.1584 (the other axis of the stilling) and l.773 (the aim of a spill whose rings are not made
neutral). All 17 are red on a new test.

**The tests** (`tests/sim/boss/`; MEASURED on this tree, alone, 5:42 to 5:43 PM MT, together with the two
heads' thirteen files before: `tsc --noEmit` exit 0; 14 files, 359 passed, 0 failed, 0 skipped; the 22 new
tests are 10 of the new file, 10 of the Runner's, 2 of the Warlord's; each file names a time limit of its
own, 120,000 ms; none types a number of the game):

| File | Tests (new) | What the new tests hold | The changes they were proven red on |
| --- | --- | --- | --- |
| `roles-no-plain-at-rest.test.ts` (new) | 10 (10) | on the five roles, a beat of the signature with no way out that asks for the plain attack `elsePlain` in the place of a rest or of an opening: nothing is laid, and the rest or the opening begins on that tick (the Skylord's opening with its flight to the middle) | warlord.ts 866:56; by hand bombardier.ts l.1218, marksman.ts l.919, runner.ts l.920, skylord.ts l.928 |
| `warlord-edges.test.ts` | 9 (2) | 5: the land's placed target (the Keep's clapper) follows its signature tick by tick: its place, its reach, whether it takes a hit; 6: a guard that stands on the knight's own line across the ring in a tell: the place it is sent to follows a knight who rides along that line, across and then down | 1769:4, 1918:44; by hand l.1757, l.1765 to l.1768, l.1770, l.1771, the `y` arm of l.1918 |
| `runner-edges.test.ts` | 12 (10) | 3: the things of one spill lie on its body's rim behind it, their middle straight behind (both forms); a hit that takes more than all its health, with a cap of the test's own that has room, spills every part and no part more (both forms); 4: the Knife Flick's lines end the card's strike time after they go live; 5: a Rise again stills it; 6: a Caltrop Spill faces the way it heads, its rings made neutral or not; 7: the rider on the Runner's own place as its Wheel and Gore begins: it aims straight behind the way it heads; 8: before its first stride the bag says it rode along no wall | 725:27, 727:114, 765:6, 830:24, 955:55, 1460:14, 1585:6, and 1626:25 of the second sweep; by hand l.723, the other axis of l.727, `max` to `min` in l.830, l.1584, l.773 |

**What the wider list caught** (MEASURED, 5:34 to 5:42 PM MT, in the copy): runner.ts 1108:4 (`throat(ctx,
body)` dropped: red in the test of land 3's throat's pulse), runner.ts 1156:40 (the farther gate at a tie:
red in two tests of the gem's place), warlord.ts 1918:44 (red in five tests of the guards). **What a slow
file caught** (MEASURED, 5:40 to 5:42 PM MT, on this tree, the copy's run still going beside it, so its
seconds are not figures): runner.ts 1383:77 (`rideToward(..., true)` to `false`, the hug of a solid on the
way to the gate) is red in 6 tests of `runner-gate-prop.test.ts` and `runner-gap-hunt.test.ts`.

**CORRECTION OF THE SECOND HEAD'S RECORD, runner.ts 1626:25** (`own.spills < parts` to `<=`). I named it
there as no change. It is one: a hit that takes more than all its health (its health at or under one
part's worth below nothing) with a cap that has room would spill one part more than its health has. The
tree as it stands is right; the test of item 3 above now holds the line.

**NOT HELD, each named** (STATED by reading; no test was written, none is proven either way):

| Place | The change | Why I read it as no change of what the role does |
| --- | --- | --- |
| warlord.ts 2045:18 | `away < kit.keepL` to `<=` | as in the second sweep: at the tie the step is nothing |
| runner.ts 1235:10 | `own.until = tick + 1` dropped where the signature holds the rest | as in the second sweep |
| runner.ts 1289:4 | `own.attack = ''` dropped where it shies | it shies only out of its flight or its rest (l.1534 to l.1537), where the attack is `''` already |

And two held less than whole, said plainly: runner.ts 955:55 is held on the Wheel and Gore; the Knife
Flick reads the same line, but its When asks the rider behind it, so it cannot begin with the rider on
its own place through the loop, and no test shows it. runner.ts 1460:14 (`wall: false` to `true` in the
first bag) is held by the bag's word; a first stride of the flight that differs by it (a body laid by
the wall at its start) is not shown by a test.

**NOT RUN, named.** The whole `npm test` and `npm run build` (rule T51; no src changed). The slow files of
`tests/sim/boss` in a sweep (the two of the Runner above were run once, against the one change of
l.1383); every test outside `tests/sim/boss`; every stored ride. So a survivor here means "no fast test
of the boss folder catches it", not "no test of the repo does". Of the two files 157 places of 1,727 are
tried by the two seeds together (80 and 80, three of them twice); the rest are not swept. The Bombardier,
the Marksman and the Skylord got no second sample; `role.ts` and `beat.ts` got the first sweep alone.

**ONE SHEET: what a player would have met, had one of the held changes been made by mistake** (nothing a
player sees changes by this head):
- Any of the five, where a land's beat finds no way out at the loop's rest or opening: the role would
  have skipped its rest or its opening and the loop would have run on with no breath.
- The Warlord of the Keep: the bell's clapper would have hung where it was first laid, with the wrong
  reach, or could not be struck when the land says it can.
- The Warlord's guards in a tell, one of them on the knight's own line: it would have gone on to where
  the knight was, not to where he is.
- The Runner's gold: the coins of a spill thrown ahead of it or far off its body, and one spill too many
  from a blow far greater than its health.
- The Runner's Knife Flick: lines that end before they are live.
- The Runner after a Rise again: it would have slid on for a tick while it rests.
- The Runner in a Caltrop Spill: it would have looked the way of its last attack, not the way it rides.
- The Runner's Wheel and Gore with the knight on top of it: it would have gored ahead, not backward.

**PICKS: 0.** `node tools/picks.mjs --check` names no line of the three files. `node tools/skips.mjs
--check` exit 0 (146 places, 146 rows): no test of these is skipped, todo or expected to fail.


## J2: THE SWEEP GOES ON, THE WARLORD AND THE RUNNER FIRST; FOUR MORE FILES OF TESTS, NO SRC CHANGED (the lead's br178 of 4:46 PM MT, Dec 10, 2026: "go on with the sweep as a second head of tests alone over faaff977, the Warlord and the Runner first; a hole that proves to be a fault of the game comes to me at once in one line with its place"; written 5:19 PM MT, Dec 10, 2026)

ONE head over faaff97766dd709d8cea6fd282b73271c30e0e9c: tests alone and this record. No file of `src/` is
changed, so no stored ride can move by it and none was replayed. The DATA SET did not move. NO FAULT OF THE
GAME WAS FOUND: every new test is green on the tree as it stands.

**The method** is the first sweep's (the entry below): the same probe, never committed. The list of a
file this time: its fast list of the first sweep, the tests of the beats, and the first head's new files
(the Warlord 33 files, the Runner 27). A survivor was then tried against a wider list of 20 files of
`tests/sim/boss` that the fast list did not hold and that run in seconds. Each new test was run green on
the clean tree and then PROVEN: the change put into the source, the test run, red read, the source put
back (`git status` read after each proof: no file of `src/` changed).

**MEASURED, what was swept** (a sample of 40 by seed 1 of the places found in the whole file):

| File | Found in file | Tried | Caught | Survived | Fell to the wider list | Held now by a new test | Not held |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `warlord.ts` | 1044 | 40 | 31 | 9 | 2 | 4 | 3 |
| `runner.ts` | 683 | 40 | 29 | 11 | 0 | 6 | 5 |

Beside the samples, 13 places of the same kinds were tried by hand against the new files alone, because
a survivor showed the line had sisters in the other roles: the nine lines `bt.fresh(fight)` of the five
roles, four more lines of the Warlord's raising after a broken opening (l.1418, l.1419, l.1421, l.1441),
and the word of `cut` in the four roles beside the Runner. 12 are red on a new test; one (warlord.ts
l.1418) is named below. Of the five `fresh` lines at the opening's own end, three stood green against
their role's old fast list before (warlord.ts l.1403, runner.ts l.1248, bombardier.ts l.1240) and two
were caught by it already (skylord.ts l.1520, marksman.ts l.951).

**The four new files** (`tests/sim/boss/`; MEASURED on this tree, alone, 5:18 PM MT, together with the
first head's nine: 13 files, 337 passed, 0 failed, 0 skipped; the four alone 30 tests; each names a time
limit of its own, 120,000 ms; none types a number of the game):

| File | Tests | What it holds | The changes it was proven red on |
| --- | --- | --- | --- |
| `warlord-edges.test.ts` | 7 | a stand that breaks a recovery leaves a planted banner where it stood; a stagger in a tell with the banner up plants it where the Warlord stands; a standard lost with its bar at nothing, toppled by no signature, stands again full; a Rise again gives the guards back the glow a stagger took, stands a toppled standard up and tells its signature `raised` once; the Warlord's own raising tells `raised` once, at its end; a standard toppled in the opening: after the raising the land's rest and then the next loop, nothing played in it | warlord.ts 848:10, 1677:37, 2190:6, 2203:8; by hand l.1419, l.1420, l.1421, l.1441 |
| `runner-edges.test.ts` | 2 | the Cart Fishtail's cone ends the card's strike time after it goes live; the escape bar says nothing while its clock stands on a whole second and the Runner cannot be struck | runner.ts 1049:27, 1049:30, 1520:21 |
| `roles-stand-recovery.test.ts` | 6 | on the five roles, a hit its signature answers with a stand in a recovery: the stand begins at once and after it the loop goes on with what follows that attack, as the recovery's own end leads to; the Runner's bag holds no knife of a Knife Flick whose recovery a stand broke | runner.ts 901:120, 909:6; by hand the word of `cut` in marksman.ts l.893, bombardier.ts l.1189, warlord.ts l.837, skylord.ts l.894 |
| `roles-loop-fresh.test.ts` | 15 | on the five roles, the loop after the first begins with nothing played in it (the first joint it asks at names no attack played last and a count of nought): where the opening ends of itself, where a beat of the signature is played in the opening's place, and where a stand breaks the opening off | runner.ts 891:10; by hand warlord.ts l.826, l.1403; skylord.ts l.883, l.1520; bombardier.ts l.1240; runner.ts l.1248; marksman.ts l.951 |

**What the wider list caught** (MEASURED, 5:02 to 5:13 PM MT, in the copy): warlord.ts 1053:33 (the side's
mark of the Muster Line; red in `warlord-muster-mark.test.ts`) and 1390:10 (`own.walked = 0` at the step
back; red in the test of the Warlord's step back toward the banner). None of the Runner's 11.

**NOT HELD, each named** (STATED by reading; no test was written, none is proven either way):

| Place | The change | Why I read it as no change of what the role does |
| --- | --- | --- |
| warlord.ts 1316:10 | `own.until = tick` dropped at the walk to the standard's place | `toPlace` is one of the three phases whose end the clock does not make (l.2150): the walk ends where the body arrives |
| warlord.ts 2045:18 | `away < kit.keepL` to `<=` | at the tie the step is the lesser of the stride and nothing: no step |
| warlord.ts 2094:22, l.1418 | `brokeOpening` true in the first bag; its `false` dropped after the raising | every topple writes it anew (l.1441) before the raising reads it (l.1417) |
| runner.ts 272:41 | named in the first sweep | as there |
| runner.ts 387:4 | `cache.set` dropped | a cache of a table read from the data: the table is made again each call, the same |
| runner.ts 901:106 | `own.phase === 'run' \|\| own.attack === ''` to `&&` | `cut` is reached in no busy phase (start, tell, strike, gate, gone); in `run` the attack is always `''` (l.1061, l.1063) and in a recovery never, so both arms answer alike |
| runner.ts 1235:10 | `own.until = tick + 1` dropped where the signature holds the rest | the clock left at the rest's end is past already, so the next tick asks again (l.1530) |
| runner.ts 1626:25 | `own.spills < parts` to `<=` | with every part spilt the next would need more health lost than the body has, while its health is not below nothing |

**NOT RUN, named.** The whole `npm test` and `npm run build` (rule T51; no src changed). The slow files of
`tests/sim/boss` in a sweep: `warlord-marks-free` (488 s), `warlord-guards-turns` (347 s),
`warlord-guards-way-out` (61 s), `runner-gate-prop` (49 s), `runner-gap-hunt` (30 s), and the five slow
of the first sweep; every test outside `tests/sim/boss`; every stored ride. So a survivor here means
"no fast test of the boss folder catches it", not "no test of the repo does". In the copy
`runner-wall-what.test.ts` fails 1: the copy holds no stored rides; a copy's, not the tree's. Of the two
files 80 places of 1,727 were tried in this sample; the rest of them are not swept. The other three
roles got no second sample.

**ONE SHEET: what a player would have met, had one of the held changes been made by mistake** (nothing a
player sees changes by this head):
- The Warlord, struck open in a recovery a way off its banner: the banner would have leapt to its feet.
- A Rise again after a stagger: guards would have stayed without their glow after it, and a land's
  signature would not have heard that its standard stands again.
- A standard cut down in the opening: the Warlord would have gone on in the old loop, or begun the new one
  with the old one's count, so a beat a land plays once a loop would have come no more.
- The Runner's Cart Fishtail: a cone that ends before it is live, or a tick after.
- The Runner's escape bar: it would have said the same last second again on every tick its clock stood.
- Any of the five, struck open in a recovery: what follows that attack (the land's rest, the loop's next
  place) would have gone wrong after the stand.
- Any of the five, after a beat or a stand in the opening's place: the next loop would have carried the
  last loop's count of what was played.

**PICKS: 0.** `node tools/picks.mjs --check` names no line of the four files. `node tools/skips.mjs
--check` exit 0 (146 places, 146 rows): no test of these is skipped, todo or expected to fail.


## J2: A SWEEP OF SMALL CHANGES OVER MY OWN SRC; NINE FILES OF TESTS, NO SRC CHANGED (the lead's br176 of 3:28 PM MT, Dec 10, 2026: "a sweep of small changes over your own src against its fast tests: name each change no test catches and write the missing test, tests alone"; written 4:42 PM MT, Dec 10, 2026)

ONE head over c0dbd21757efdd2c5a604a77b83813241d01aea9: tests alone and this record. No file of `src/` is
changed, so no stored ride can move by it and none was replayed. The DATA SET did not move.

**The method.** A probe of my own, never committed (it lies outside the repo): it reads one source file,
finds every place where one sign may be changed for a near one (`+`/`-`, `*`/`/`, `<`/`<=`, `>`/`>=`,
`===`/`!==`, `&&`/`||`, `Math.min`/`Math.max`, an `if` turned, a statement of one line dropped; comments,
strings and type blocks left out), makes one change at a time, runs a list of fast test files, and writes
whether a test went red (CAUGHT) or all stayed green (SURVIVED); then it puts the file back. The fast list of
a file: the tests of `tests/sim/boss` that name it, the slow ones left out. A survivor of a sample was then
tried against a wider list (every test of `tests/sim/boss` that imports the role, but five slow files:
`bolt-line-mark`, `bombardier-run`, `still-knight`, `warlord-stored-rides`, `skylord-block-what`). Each new
test was run green on the clean tree and then PROVEN: the change put back in a copy of the tree, the test
run, red read. All runs niced, one at a time, nothing beside them.

**MEASURED, what was swept** (candidates found in the whole file; tried; caught; survived):

| File | Region | Found in file | Tried | Caught | Survived | Held now | Not held |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `warlord.ts` | `entryMarks`, l.747 to l.789, every change | 1044 | 38 | 26 | 12 | 8 | 4 |
| `role.ts` | `bandOn` to `laneBox`, l.1432 to l.1545, every change | 1089 | 84 | 78 | 6 | 5 | 1 |
| `runner.ts` | the gate and the spill's count, l.255 to l.380, every change | 683 | 55 | 30 | 25 | 11 | 14 |
| `beat.ts` | `keepGround`, `layGround`, l.740 to l.832, every change | 437 | 62 | 59 | 3 | 3 | 0 |
| `breaker.ts` | the whole file | 4 | 4 | 4 | 0 | 0 | 0 |
| `marksman.ts` | a sample of 25 by seed 1 | 725 | 25 | 18, and 1 by the wider list | 6 | 6 | 0 |
| `bombardier.ts` | a sample of 25 by seed 1 | 723 | 25 | 17, and 2 by the wider list | 6 | 4 | 2 |
| `skylord.ts` | a sample of 25 by seed 1 | 903 | 25 | 17, and 2 by the wider list | 6 | 3 | 3 |
| the five roles | the line of a Freeze (`held(...)`), every change | | 52 | 42 | 10 | 10 | 0 |
| the five roles | the line of `busy`, every change | | 37 | 21 | 16 | 16 | 0 |

The sums: 407 trials of 403 places (four places of the samples, marksman.ts 914:34 and 914:58,
bombardier.ts 1213:47 and skylord.ts 1684:132, were tried again in the two lines of the last rows). 95
trials stood green against the fast lists, 91 places; 5 of them fell to the wider list. Of the 86 places
left, 62 are held by a new test that was proven red on the change, and 24 are named below as not held (19
of them read as no change of what the role does, 5 not proven either way). Of the 16 of `busy`, 12
(Marksman 5, Bombardier 7) stood only because the list of that run did not yet hold the two new files of
edges; both files are red on all 12.

**The nine new files** (`tests/sim/boss/`; MEASURED on this tree, alone, 4:41 PM MT: 9 files, 307 passed,
0 failed, 0 skipped; each names a time limit of its own, 120,000 ms; none types a number of the game):

| File | Tests | Holds (file:line:column of the change) |
| --- | --- | --- |
| `warlord-marks-where.test.ts` | 8 | warlord.ts 757:24, 757:50, 760:24, 767:24, 767:30, 767:34, 776:42, 778:28: where the entry marks of a Call to Arms lie round the ring |
| `role-lane-parts-edges.test.ts` | 4 | role.ts 1433:24, 1434:24, 1486:24, 1487:24 (a lane of no length), 1502:15 |
| `runner-gate-off-middle.test.ts` | 241 | runner.ts 337:20, 338:20, 342:59, 342:110: the gate's points where the ring is not at the world's middle |
| `runner-spill-count.test.ts` | 6 | runner.ts 377:24, 377:37, 377:14, 377:6, 378:31, 378:7, 378:23: the parts lost counted past the cap |
| `beat-ground-edges.test.ts` | 4 | beat.ts 766:35 (a way of no length keeps its shape, shot and roll), 810:28 (shared ground that stays: the first travelling mark is of the first mark's group), 828:16 (a tell of no length, not told: the travelling mark live at once, the staying mark told, then live) |
| `marksman-edges.test.ts` | 9 | marksman.ts 609:33 (a Landing ring and an `also` mark are told through the whole tell), 797:17 (a leap longer than the ring holds), 803:81 (near the wall off the level line), 914, every change (a hit's answer waits in a tell and a strike, not in a recovery), 1237:6 (a Rise again in a leap: speed nought) |
| `bombardier-edges.test.ts` | 7 | bombardier.ts 683:55 (the strike lasts to the later burst), 1203:8 (staggered in a tell: the `also` mark spent and out of the bag), 1213, every change (a hit's answer waits in windup, tell and strike, not in recovery), 1676:6 (a Rise again where it rode: speed nought) |
| `skylord-edges.test.ts` | 4 | skylord.ts 714:21 (a drum that rolls away from a long block behind it is not stopped by it; ahead of it, it halts where the two touch), 1521:8 (after its opening, a first Block Drop with no way out: it rests in the air, its body says so) |
| `roles-waits.test.ts` | 24 | on Marksman, Bombardier, Skylord, Warlord, Runner alike: a Freeze that falls in a strike of the kit, in a beat's tell, in a beat's strike holds nothing (marksman.ts 1193:113, 1193:132; bombardier.ts 1614:98, 1614:117; warlord.ts 2136:113, 2136:132; skylord.ts 1684:113, 1684:132; runner.ts 1528:113, 1528:132); a hit's answer told in a strike of the kit waits; on the Runner in its run for the gate (runner.ts 916:84, 916:108); on the Warlord in its run to the toppled standard and while it raises it (warlord.ts 861:111, 861:139) |

**What a player would have met, had one of these changes been made unseen** (none is in the game; these are
the holes the tests now close): a boss frozen in its strike, or in the tell of its land's own attack,
standing still while its mark went live; a Runner on its way out of the gate, or a Warchief running to its
fallen standard, broken off by a hit and standing open; a guard's entry mark laid on the wrong side of the
ring; a drum halting in the open for a block that lay behind it.

**NOT HELD, each named** (the change; why no test):

- warlord.ts 754:83 (`>` to `>=`): a tie of two radii gives the same pick either way. Read as no change.
- warlord.ts 769:27, 776:54, 779:28 (`<` to `<=`, `<=` to `<`, `>=` to `>`): each differs only where two
  computed lengths are equal to the last bit; no fixture of mine lays such a tie. NOT PROVEN either way.
- role.ts 1495:10 (`>=` to `>`): the two arms give the same part at the tie. Read as no change.
- runner.ts 272:20, 272:51, 272:41, 337:30, 342:31, 342:81, 342:36, 342:86, 363:44, 366:24, 366:69,
  366:97, 377:32, 377:7 (14): read one by one as no change of what the Runner does (a term that is nought
  in every ring of the data, a tie that gives the same value, a guard another guard already makes). STATED
  by my reading, not proven by a test.
- bombardier.ts 531:23 (`k < marks` to `k <= marks`): on the tick the tell ends `next` runs before
  `jarsOfTell`, so the phase is no longer the tell there. Read as no change.
- bombardier.ts 1251:6 (`own.attack = ''` dropped at the loop's end): the callers I read clear it before;
  my test of it stayed green under the change and was taken out. NOT PROVEN for every caller.
- skylord.ts 764:15 (`>` to `>=`): the tie writes the same value. Read as no change.
- skylord.ts 867:10 (`own.crashed = false` dropped in `go`): `perch` sets it before the joint is asked.
  STATED by my reading.
- skylord.ts 1222:6 (`own.attack = ''` dropped at the loop's end): as the Bombardier's. NOT PROVEN.

**NOT SWEPT, said plainly.** Of 5,608 places found in my eight files, 403 were tried. Everything outside the four whole regions, the three samples of 25 and the two lines in five
roles is unswept: the rest of `role.ts` (1,005), `beat.ts` (375), `warlord.ts`, `runner.ts`, and nearly all
of `marksman.ts`, `bombardier.ts`, `skylord.ts`. A sample of 25 found 6 holes in each of three roles, so
the unswept part holds more of them; that is a figure of my own probe, STATED, and no test holds it.

**NOT RUN against a survivor:** the five slow files named above, every test outside `tests/sim/boss`, the
real loop, the stored rides. A change I call unheld may be caught there; I did not look. NOT RUN on this
head: the whole `npm test` (the lead's T51: no owner runs it before handing in), `npm run build` (no file
of the build is touched), the replay of the stored rides (no src changed). RUN on this head: `tsc --noEmit`
exit 0; the nine new files; `node tools/skips.mjs --check` exit 0 (146 places, 146 rows; no mark added).
The picks of the tree are the same as before by `node tools/picks.mjs --check` (which writes nothing): the
nine files add none.

**The heads that stand over c0dbd217 as I was told them** (STATED by their owners' mails, read by me in no
part): the boss builder's Form B f9e5be823321e0e0fcbfc0e2aa3bac400aeb0490; Land 8's
f6ac300dbbda9c3092c9112135fbb4a942895dea (one commit in my lent file `bombardier-la8.test.ts`, lent by
name); floor reader 8's O416 head 28962895edc7fa2797ef83eebba07dc3fbaceeb7 (a new file
`tests/sim/boss/runner-helpers-map-walls-ride.test.ts`, lent by name). The lead's br177 of 4:40 PM MT:
c0dbd217 goes into the round; the landing builder merges it.

**THE LOOK OF O2753 on c0dbd217, by floor reader 3's numbers** (his mail of 3:08 PM MT; STATED here,
measured by his probe outside the repo; the lead looked at floor reader 9's sheet at 4:30 PM MT, his br177:
"the cure moves the covered entry mark off the pillar and the guard is born on its mark; nothing else
differs by his measure"). Exactly three calls of two rides differ from main, one mark each:

| Ride | Call | The mark on main | On the head | The guard |
| --- | --- | --- | --- | --- |
| LA1.9, rider all, seed 1 | step 42393 | (-7.212, -8.117), drawn on a broken pillar at the ring's wall | (-7.595, -9.060), about 1.018 L along the wall | hound 7131: main born 0.689 L off its told mark; head born on it |
| LA1.9, rider all, seed 2 | step 45220 | (-13.284, -11.737) | (-13.916, -11.486), about 0.680 L | boar 4977: main 0.236 L off; head on it |
| the same ride | step 45448 | (-13.321, -11.725) | (-13.951, -11.469) | boar 4981: main 0.201 L off; head on it |

The moved mark's nearest neighbour stands about 7.7 L and 8.0 L off (8.49 L unmoved): no crowding. LA1.9
seed 0 and LA1.6 seed 0 differ in no line.

## J2: A CALL TO ARMS TELLS NO ENTRY MARK WHERE A GUARD CANNOT STAND (the keeper's row O2753; EXPECTED FAIL D6 of Land 3; the lead's br172 of 11:56 AM MT, Dec 10, 2026: "then the cure of the Warlords entry marks as ONE head over it, failing test first; it leads the round after, and its mail says whether a stored ride moves"; written 2:33 PM MT)

Two commits and this record over b67c5f04b7a8df1c6271f7502f3c191918eb4a3c (O783, LISTED by the lead's br173 of
1:16 PM MT), no merge of main into it. The head that holds this record is the hand-in. **A MOVER**: two stored
rides more than b67c5f04 moves (below). The data set (src/data, MANIFEST.json) is not touched.

| sha | what |
| --- | --- |
| 135da584 | RED: `tests/sim/boss/warlord-marks-free.test.ts`, new (18 failed, 14 passed of 32) |
| ea3ee94d | GREEN: `src/sim/boss/warlord.ts`, `entryMarks` (32 passed of 32) |

### What was there (READ on b67c5f04, the same on main 57b00891)

- `warlord.ts`, `entryMarks`: the marks of card W1 were laid at equal steps round the ring's wall and only the
  rider's clearance was asked of each. Where a solid of the field stood on such a point the mark was told on
  it, and the guard was born at the field's nearest free place BESIDE the mark that was told
  (`src/sim/enemies/index.ts`, `spawn`; contract 2, `FieldModule.freePlace`).
- THE COUNT, by a script before the cure (the lead's br168: "First a count by a script"). STATED, a probe of my
  own not committed: 32 ridden Warlord fights (8 lands, both forms, the bed's two seeds, 6 or 7 calls each;
  the largest guard's radius by the data's name): about 29 of about 748 marks told lay under a solid (Land 1:
  11 of 112, at LA1.6 and LA1.9; Land 3: 4 of 112; Lands 2, 4, 5, 6, 7: 2 to 4 each; Land 8: 1 of 32), and a
  guard was seen born up to 0.82 L off its mark with the knight 7.5 L away (LA1.9, seed 20261203).
- MEASURED by the failing test on 135da584 (1:06 to 1:13 PM MT, alone, 445.94 s): 18 of 32 red: both forms of
  clauses 1 and 2, and 14 of the 28 ridden games (1 to 5 wrong marks or guards in each of them).

### What stands now

- `entryMarks(state, ctx, fight, kit, aim)`: a mark's own point is laid as it always was (the same words: no
  bit of a ride moves where no mark is covered). A mark nearer the rider than the card's length on its own
  point is left out as before. A mark whose point is no free place for the land's largest guard (the field's
  own word, `freePlace`, asked with the largest radius of the land's guards) is tried round the wall from its
  point, a guard's radius of wall at a step, to the one side and the other by turns, and stands at the first
  point that is free and no nearer the rider than the card's length. It stays inside its own share of the
  wall, one step short of the share's end. With no such point the mark is left out.
- Its two callers hand `ctx`: `startCall`, and the role's `helpers` of a beat before the first call.
- NOT TOUCHED, by name: a call whose marks a land's signature lays itself (`WarlordSeams.marksOf`: Land 4,
  `warlord-la4.ts` l.142; one line to that team's seat, 1:26 PM MT, and the row to the keeper); a beat's own
  points (`Beat.helpers.at`); the frame's `entryOf`, which moves a mark the knight stands too near (the
  bosses' builder's); the giant's warcry marks (`src/sim/boss/index.ts` l.2741 to l.2747, the bosses'
  builder's: READ as laid the same way, not measured; one line to him, 1:26 PM MT).

### PICKS (1; written where it stands)

1. `src/sim/boss/warlord.ts`, `entryMarks`: the walk round the wall inside a mark's own share, and the mark
   left out where the share holds no free point (ENEMIES-bosses.md l.490 "at four points of the ring, at least
   2 L from the rider" and l.108 "Helpers enter ... on an entry mark" name no rule for a solid on such a
   point; ENEMIES-behaviours.md l.29 "Skip blocked or unsafe points"; the frame's own walk for the boss's
   entry, `index.ts`, `entryPlace`). To undo: `stands` answers true.

### What the test holds (`tests/sim/boss/warlord-marks-free.test.ts`; its time limit a named 240,000 ms)

1. On the role's fixture with a field of the test's own (one round post), both forms: with a post on the point
   of a mark, as many marks are told as with none; the others stand where they stood; the mark of the post is
   on the ring's wall, a free place for the largest guard, in its own share, no nearer the rider than the
   card's length; the guards are asked at the points told.
2. With a post over a mark's whole share that mark is left out and the others stand.
3. In a ridden game (the real loop, every real module, the bed's rider and both its seeds), every land and
   form with a Warlord but Land 4 (28 rides): every mark of a call of the role's own is a free place for the
   land's largest guard, and every guard that steps in at such a call, farther from the knight than
   `boss_helper_clearance_L` and its own body, stands on a point the call told.

### MEASURED on ea3ee94d92fbe9ada006983d37766eeab2d4550f (tree clean; one whole run, ALONE, niced, 1:23:46 to 2:32:38 PM MT; beside it only file reads, mails and the writing of this record outside the tree)

| what | result | time |
| --- | --- | --- |
| `tsc --noEmit` | exit 0 | 1:23:46 to 1:24:01 |
| `npm run build` | exit 0 (dist removed after) | 1:24:01 to 1:24:26 |
| `node tools/replay.mjs` | 14 of 23 equal; 9 MOVED: the 7 of b67c5f04 as there, and 2 NEW (below) | 1:24:26 to 1:42:34 |
| vitest: `tests/sim/boss`, `tests/lands` whole, `tests/tools/skips.test.ts`, `tests/scenes/level/stampede`, `lane-ride`, `seam-marks`, `tests/world/marks/ring-fence-wired` | 429 files: 424 passed, 5 skipped (the five measures ridden only when asked); 7,542 tests: 7,400 passed, 0 failed, 2 expected fail, 131 skipped, 9 todo; 3,000.81 s | 1:42:34 to 2:32:37 |
| `node tools/skips.mjs --check` | exit 0 | 2:32:38 |

Against the same run on fbcf1f9e (O783, above): one file and 32 tests more, all of the new file; nothing else
changed in the counts. Free disk 4,782 MB at the run's end, 4,937 MB with dist removed.
Before it, each ALONE: the new file red on 135da584 (1:06 to 1:13 PM MT) and green on the cure's tree (1:15 to
1:23 PM MT, 483.65 s, 32 of 32).

### THE MOVED RIDES (`node tools/replay.mjs` on ea3ee94d; record in /tmp, not committed)

NEW with this head, 2:

| ride | first checkpoint that differs | the end |
| --- | --- | --- |
| judged/la1-8-none-seed-20261204-wide.json | 35 of 37 (world tick 14581) | not said to differ (death at tick 15642, the same end hash) |
| judged/la1-8-none-seed-20261205-phone-sideways.json | 34 of 37 (world tick 13200) | death at tick 14488 as recorded, the same gold, level and kills; the end hash differs |

LA1.8's first fight is a Warlord (the data's levels, read); both rides part inside it. Land 1 is where the
count found the most covered marks. The seven of b67c5f04 (six of la1-5, la7-5-all-seed-0) differ at the same
checkpoints as on fbcf1f9e: this head moves them no further, by the record's own words. The stored rides are
not made anew by me (the lead's: once, on his join).

### NOT RUN

- The whole `npm test` (the lead's T51); `tests/world` beyond the marks' ring-fence-wired, `tests/scenes`
  beyond the three files named, `tests/sim/integration`, `tests/sim/enemies`, the bots; every test that
  decodes pictures (my sparse clone holds none of assets-src).
- The three rides of Land 3 that carry D6 on the join of t64 are green in the run above, but they were green
  on this line before the cure too (the weapons' head of the trial is what moved them onto the fault): whether
  they are green on a tree that holds both is NOT MEASURED. What is measured of Land 3 here is the new file's
  clause 3: LA3.4 seed 20261203 and LA3.8 seed 20261202 red before, green after.
- No measure of Land 4's own marks, of the giant's marks, or of a beat's own points.

### What a player sees (one sheet)

- Before (by the count above, STATED): about one entry mark in twenty-five of a Call to Arms was painted on
  a rock, a pillar or a wall piece of the field, and the guard then stepped out beside the mark, a third of a
  length to most of a length from the grey mark that had told him.
- Now: such a mark is painted a little along the ring's wall, on open floor, and the guard steps out on it.
  Where a mark's whole stretch of wall is blocked the call tells one mark fewer, and no guard steps out there.
- Nothing else of the call changes: its count, its tell, its clearance from the knight, its guards.
- A LOOK (the lead's ld3o) is NOT MADE: no picture of a moved mark was taken. The mark's paint is the same
  mark at another point of the wall; what a look can add is one still of a call at LA1.6, LA1.8 or LA1.9 with
  a mark that was moved. Asked of a floor reader with the hand-in; NOT LOOKED AT until he answers.

### THE MARK OF D6 (R47, R53)

`tests/lands/la3/level.ts` (`HELPERS_OWED`, the `it.fails` of EXPECTED FAIL D6 and the test beside it) and the
row of `tests/tools/skips.list.ts` stand only on b79ec92ff6da0fe4caffa2aacfa098b6840aaa16 (the join of trial
t64), not on this line. They cannot come out in this sha: this head does not hold them. TO FLIP IT where the
two meet: empty `HELPERS_OWED`, take the two tests of the `owed` arm and the row out. My pick, said to the
lead: one commit of tests alone, mine, over the join that holds both, named when he names the join.

## J2: THE LOOK OF O783, READ BY FLOOR READER 3 (his sheet o783_lanes_look.md of 1:57 PM MT, Dec 10, 2026, on b67c5f04 beside main 57b00891, rider all, seed 0, window wide; the lead's ld3o: "A LOOK IS OWED before the piece is called finished"; the lead's ruling br174 of 1:44 PM MT; written 2:33 PM MT)

All of it STATED here, MEASURED by him (stills by `tools/view.mjs`, compared by `cmp`; shapes by a probe of his).

- THE HAUL-BACK of Land 8 (LA8.6), TOLD: the state is the box, 7.0 L by 1.0 L where the capsule stood; the
  picture is byte for byte the same on main and on the head (3 of 3 stills). The paint rounds a box's corners
  as it rounded the capsule's: no square corner is seen. It reads as a lane, by his eye. No chain is drawn on
  either tree.
- THE HAUL-BACK, LIVE: THE ONE CHANGE TO THE EYE. Main draws a small missile with a shadow on the lane's line;
  the head draws a filled pink block, round cornered, as wide as the told lane and as long as it is wide,
  travelling. THE CAUSE, read: `src/scenes/level/footprint.ts`, `isShot`, takes a live hazard spent by its first
  hit, with no mark, for a missile only when its shape is a capsule; the box is laid as ground. By my grep it is
  the one ground of the game that travels as a roll with no mark of its own (`bombardier-la8.ts` l.356 to l.365).
- RULED by the lead (br174): "YOUR PICK STANDS: the block stands for this round as a stand-in, what is painted
  is what hurts; b67c5f04 stays listed as it is. THE LASTING LOOK is Land 8s, a row through the keeper: its haul
  asks the lane mark of the role so the lane is printed, the censers own picture travels back along it over the
  leading band, and the head words of bombardier-la8.ts l.30 to l.35 are mended; the scenes isShot is not
  changed." I build neither.
- S1 SWOOP and Bo2 FUSE ROLL on LA1.5, the stored ride replays/la1-5-all-seed-0.json played on each tree: the
  stills at steps 13470, 13560, 28960, 29380, 29420 are byte for byte equal, 5 of 5. At those steps what moved
  is the state's words, not the picture. The first moved checkpoint (46, world tick 13200) lies in the
  Bombardier's Fuse Roll (told at world 13089), not in the Swoop.
- The rider all made anew on the head rides LA1.5 in 41,997 steps against the stored 41,988; its second Swoop
  takes another lane.
- BESIDE IT, the same on main and not this head's: the lane's fill and the block are 1.42 L across at his 80 px
  per L where the state says 1.0 L; why is UNKNOWN to him and to me (the marks' painter's paint).
- NOT LOOKED AT, by his list: the other five moved rides of la1-5, the ride's end, any window but wide, a
  rider's middle on a corner while a lane is live.

## J2: WHAT A LANE HURTS IS ITS CARD'S RECTANGLE, THE CONTRACT'S BOX (the keeper's row O783, the part left of it; the lead's br170 of 7:54 AM MT, Dec 10, 2026: "YES to your pick: after the three places of the cue, failing test first, named A MOVER if a ride moves"; written 12:51 PM MT)

Five commits over 3ba694ef942487fd1b3a6295e6539b38ed7b7dfb (LISTED by the lead's br171 of 8:47 AM MT), no
merge of main into it. The head that holds this record is the hand-in. **A MOVER**: seven stored rides (below).

| sha | what |
| --- | --- |
| 618a2e17 | RED: `tests/sim/boss/role-band-box.test.ts` |
| 9e1e3621 | GREEN: `role.ts` `bandOn`, `leadingBand`, `laneTold`, `rolledPart` give the contract's BoxShape; `boltOn`, `boltTold`, `flownPart` keep the capsule; the roles' callers and `tests/sim/boss` turned |
| 9926f5a9 | two readers of other folders read a lane's rectangle, each LENT BY NAME: `tests/lands/la5/boss-cards.ts` (the team of Land 5, 10:33 AM MT) and `reach` of `tests/world/marks/ring-fence-wired.test.ts` (the marks' painter, 10:34 AM MT) |
| fd1efbaf | `src/world/effects/dev/dev.ts`, two words, `laneTold` to `boltTold` (the effects' painter, LENT BY NAME, 10:35 AM MT) |
| fbcf1f9e | `tests/scenes/level/lane-read.ts`, `backOf` (the scene's builder, LENT BY NAME, 10:46 AM MT, on his condition: the bosses' builder's bytes of that file, whole, from 0fbaa7767536c2e7239ac8889242047f4563bfd1; blob 511cd83a) |

### What was there (READ on 3ba694ef, the same on main 57b00891)

- `role.ts`, `bandOn` and the three that ask it: a STAND-IN since Dec 3, 2026 (the lead's words of 5:25 and
  5:27 PM MT), a capsule as wide as the lane drawn in at both ends, "until the lead mails that every reader
  takes a box". Its four corners fell short of the card's rectangle. A Bolt line was made by the same function.
- MEASURED before (the table of O790 further down this file, tests/sim/boss/role-corners.measure.test.ts): of
  the five cards whose mark carries the card's rectangle, the corners of the mark's box lay 0.207 to 0.373 L
  from what was told; a rider's middle on the farthest corner was NOT hit by 0.053 L on the two Swoops and
  hit on the other three.

### What stands now

- `bandOn(lane, wide, back, front)`: the box of the part of the lane from `back` to `front`, as wide as the
  lane, cut at the lane's own two ends. `leadingBand`, `laneTold`, `rolledPart` are that box of their numbers.
- `boltOn`, `boltTold`, `flownPart`: the capsule a Bolt line was, round ended and drawn in so that it reaches
  past neither end of the line, byte for byte the shape it had. The Marksman's bolts (`marksman.ts`,
  `marksman-la5.ts`), the Runner's knives (`runner.ts`) and a beat's flown piece (`beat.ts`) ask these.
- What changes in play: a lane's corners hurt and are told. Nothing else: widths, depths, times as they were.

### PICKS (3; each written where it stands)

1. `src/sim/boss/role.ts`, `bandOn`: a part with no depth is the line across the lane, a box of nought half
   length lying across it (src/sim/contract/types.ts, BoxShape, says such a box "has no normal"; the plan names
   no shape for a band of no depth, ENEMIES-bosses.md l.155). To undo: the one branch of `bandOn`.
2. `src/sim/boss/role.ts`, `boltOn`: a Bolt line stays a swept disc, a capsule (GAME-PLAN-settings.md l.146,
   l.154; ENEMIES-bosses.md l.156), though it was made by the lane's function before. To undo: ask `bandOn`.
3. LEFT AS THEY ARE, not mine or ruled: W4 Muster Line's own shape (the lead's ruling of Dec 8); the
   signatures' own capsule lanes (`skylord-la6.ts` l.136, `warlord-la2.ts` l.114, `skylord-la2.ts` l.122,
   `warlord-la5.ts` l.187: their lands' teams'); `src/sim/boss/lane.ts` (the bosses' builder's);
   `src/sim/enemies/hand.ts` LaneCapsule (the enemies' builder's). Both builders told at 10:42 AM MT.

### MEASURED on fbcf1f9e48208d7306d738d428f3f3e956a9e05f (tree clean; one whole run, ALONE, niced, 11:42:10 AM to 12:50:22 PM MT; beside it only file reads and mails)

| what | result | time |
| --- | --- | --- |
| `tsc --noEmit` | exit 0 | 11:42:10 to 11:42:27 |
| `npm run build` | exit 0 (dist removed after) | 11:42:27 to 11:42:56 |
| `node tools/replay.mjs` | 16 of 23 equal; 7 MOVED (below) | 11:42:56 to 12:01:32 |
| vitest: `tests/sim/boss`, `tests/lands` whole, `tests/tools/skips.test.ts`, `tests/scenes/level/stampede`, `lane-ride`, `seam-marks`, `tests/world/marks/ring-fence-wired` | 428 files: 423 passed, 5 skipped (the five measures ridden only when asked); 7,510 tests: 7,368 passed, 0 failed, 2 expected fail, 131 skipped, 9 todo; 2,925.60 s | 12:01:32 to 12:50:20 |
| `node tools/skips.mjs --check` | exit 0 | 12:50:22 |
| the corners' measure (`LANE_CORNERS=1`, alone) | S1, S4, the drum of land 4, R3, Bo2: the corners of the mark's box 0.000 L from what is told, the corners of the band's rectangle 0.000 L from what hurts | 12:50:42 to 12:50:47 |

Free disk 4,787 MB at the run's end, 4,943 MB with dist removed.

Also MEASURED earlier, on heads under this one:
- on 9e1e3621, a wide run ALONE (8:36:12 to 10:15 AM MT, 5,971.59 s; `tests/sim/boss`, `tests/lands`,
  `tests/scenes`, `tests/sim/integration`, `tests/world`; 1,212 files): `tests/sim/boss` and
  `tests/sim/integration` 0 failed; three readers of other folders red on a box (`backOf` of the scene's
  lane-read, `reach` of the marks' ring-fence-wired, `capsule` of Land 5's boss-cards): the three loans above
  cure them; every other red was the clone's (pictures of assets-src and one research file not checked out).
- on 9926f5a9's files of Land 5, whole `tests/lands/la5` ALONE (10:35:54 to 10:41:05 AM MT): 15 files, 380
  passed, 0 failed (asked by the team of Land 5 with their yes).
- 50 test files of other folders that read the roles (bots, data, sim/enemies, sim/rider, sound, tools, ui):
  50 passed; 1,083 tests passed, 3 expected fail, 1 todo (132.25 s).

### THE MOVED RIDES (7 of 23; `node tools/replay.mjs` on fbcf1f9e; record /tmp, not committed)

| ride | first checkpoint that differs | the end |
| --- | --- | --- |
| replays/la1-5-all-seed-0.json | 46 of 143 (world tick 13200) | not said to differ |
| judged/la1-5-none-seed-20261202-phone-upright.json | 42 of 136 (13200) | not said to differ |
| judged/la1-5-none-seed-20261202-wide.json | 41 of 139 (13367) | not said to differ |
| judged/la1-5-none-seed-20261203-ipad.json | 41 of 49 (13200) | not said to differ |
| judged/la1-5-none-seed-20261205-wide.json | 42 of 44 (13897) | not said to differ |
| judged/la1-5-none-seed-20261206-phone-upright.json | 41 of 111 (13200) | not said to differ |
| replays/la7-5-all-seed-0.json | 94 of 129 (31495) | differs (played null) |

la7-5-all-seed-0 moved already on the listed head (by 1852d4a2, at checkpoint 95 of 129: MEASURED on cccac6c9,
22 of 23). The six of la1-5 are new with this head: each differs from the first checkpoint of the level's
boss fight. UNKNOWN whether the play of those six differs to the eye or only the state's words (a box where a
capsule stood): not measured. The stored rides are not made anew by me (the lead's: once, on his join).

### What a player sees (one sheet)

- A lane that a boss or its drum travels (S1 Swoop, S4 Cross Swoop, the drum of land 4, R3 Wheel and Gore,
  Bo2 Fuse Roll) hurts to the four corners of the rectangle its mark shows. Before, the corners of the two
  Swoops were safe ground by 0.053 L though painted; now what is painted is what hurts.
- Bolts and knives: as before, round ended.
- A LOOK IS OWED (the lead's ld3o) for the one lane told with no mark of its own, the haul-back of Land 8's
  Bombardier (`bombardier-la8.ts` l.363): asked of floor reader 3 on this head; NOT LOOKED AT until he answers.

### NOT RUN

- The whole `npm test` (the lead's T51). `tests/world` beyond the marks' ring-fence-wired, `tests/scenes`
  beyond the three files named, and every test that decodes pictures: my sparse clone holds no pictures of
  assets-src (seen red for that cause alone in the wide run on 9e1e3621).
- THROWN AWAY: a whole run on fd1efbaf begun 10:42:07 AM and killed 11:09 AM MT for the red of trial t64 (I
  worked beside it: a commit and a push at 10:47 AM); its tsc, build and replay ended, its vitest did not.

### BESIDE THIS PIECE, the same morning: EXPECTED FAIL D6 of Land 3 (the keeper's row O2753)

On the join of trial t64 (932aadc7) `tests/lands/la3/level-4-ride`, `level-6-ride`, `level-10-ride` went red
in the helpers' clause. MEASURED by a probe not committed: one guard of twelve on each ride is born at the
field's free place beside a told entry mark that a solid of the field covers (0.357 L, 0.326 L, 0.727 L off;
a medium solid, a pillar, a small solid). A FAULT THAT LAY ASLEEP in `src/sim/boss/warlord.ts`, `entryMarks`
(mine): marks are laid on the ring's wall at equal steps with only the rider's clearance asked. The weapons'
head of the trial moved the rides onto it. Carried as an expected fail in ONE commit of tests alone,
b79ec92ff6da0fe4caffa2aacfa098b6840aaa16 (agent/land-3-t64, only parent 932aadc7; taken by the lead's br172
of 11:56 AM MT). THE CURE IS OWED BY ME, one head over this one, failing test first (br172); it takes the mark
of `tests/lands/la3/level.ts` and its row out once the join that holds them is main.

## J2: A CUE'S NUMBERS BY THE DATA'S NAME; THE STALE TODO OF O1988 OUT (the keeper's rows O2536, O2537, O2538, O2579, O1988; written Dec 10, 2026, 8:03 AM MT)

Two commits over 1852d4a26707c8207472e60441534db38d750d82 (listed by the lead's br170 of 7:54 AM MT), no
merge of main into it. The head that holds this record takes its place.

| sha | what |
| --- | --- |
| 78a4e3db | RED: `tests/sim/boss/cue-numbers-by-name.test.ts`, 1 passed, 4 failed of 5 |
| cccac6c9 | GREEN: the three places read by `cueNumber`; the todo of O1988 and its row out; head words of `tests/lands/la3/first-meetings.test.ts` |

### What was there (READ on 1852d4a2, the same on main 57b00891)

- `src/sim/boss/role.ts`, `momentCount(moment, pattern)`: the count word of a cue's NAME by a pattern typed at
  the asker (`runner.ts`: "last (\w+) seconds"), and a nought where the name read no more so.
- `src/sim/boss/role.ts`, `entryKeyOf(cue)`: the entry key out of the words of when a cue plays, by two
  patterns, and a nought where neither read. THE DATA BUILDER'S FINDING (1:32 AM MT): it read none of B219 and
  B262 (the plan writes "Entry pose" and a figure there) and a key of B613, whose row says UNKNOWN. MEASURED
  by my red test: those three and no other. No place of the code asked those three cues, so no player met it.
- `src/sim/boss/skylord-la7.ts`, `keyAfter(phrase)`: the two key poses of Lost in the Dust out of the same
  words, over every row of the sound list, and a nought where none read.

### What stands now

- `entryKeyOf(cue)`: the data's `entryKey` of the cue (views.cueNumbers); none (0) where the row names none.
- `entryKeyBegins(ctx, cue, tick, from)`: `cue` is typed a cue of the view, and a cue whose row names no
  entry key stops aloud (`cueNumber` throws). Both askers (`skylord.ts`, the scream and the eye-spots) name
  cues that hold one.
- `momentCount(moment, name)`: the number the data names by `name` for the cue keyed to the moment of every
  body; it stops aloud where no such cue names it. `runner.ts` asks `lastSeconds`.
- `skylord-la7.ts`: `cueNumber` of the eye-spots' cue and of the fan's cue by `lostInTheDustKey`; `keyAfter`
  is gone. The two patterns and the two word lists of `role.ts` are gone.
- PICK (no line of the plan; the lead's pb13: "the two places that fall back to a typed 0 first"): the two
  readers a role asks of a FIXED cue stop aloud where the data names no number; `entryKeyOf` alone still
  answers none, since it is asked of every cue of the sound list and "this row names no entry key" is the
  data's own word. To undo: the `throw` of `momentCount`, and `cueNumber` for `entryKeyOf` in `entryKeyBegins`.
- The numbers a role asks are the same. MEASURED: the red test names three cues read otherwise before, and
  neither cue a role asks is among them; the folder's tests of the Sky-Lord and of the Runner pass unchanged
  and no stored ride moves by this head (below). STATED, not held by a test of the tree before: that
  `keyAfter` and the old `momentCount` read the numbers the data names (the data's builder's test held the
  second on his head).

### O1988

`tests/sim/boss/warlord.test.ts`: the todo "no guard may cut off the rider's way out" is out; the clause is
held in a ridden game by `tests/sim/boss/warlord-guards-way-out.test.ts` (on main). Its row is out of
`tests/tools/skips.list.ts` in the same sha (R47). The list holds 146 rows (147 before).

### The data's builder's test (his word asked for)

His `tests/data/seam-names-in-play.test.ts` is not on main 57b00891. MEASURED with his form of 6dfddae1 laid
on cccac6c9 and taken off again: 4 passed, 1 failed (its last clause hands `momentCount` a pattern). He
cured his side at 3bc86cfee4fc98cb54fe3616a078d7fd4fb28a6f on `agent/data-views-words` (STATED by him, 7:21 AM
MT: 5 of 5 with my `role.ts`). HIS WARNING, STATED: his OLD form rides under the weapons' helper's 1344fdf2;
joined with this head and without his 3bc86cfe it is red twice (the clause, and tsc). So 3bc86cfe lands with
or before this head.

### MEASURED on cccac6c94dcdc16a6765fb1b15a5e6366e0fa2ec's tree (7:18:50 AM to 8:02:28 AM MT, Dec 10, 2026; niced; one after another)

| what | result |
| --- | --- |
| `npx tsc --noEmit -p .` | exit 0 |
| `npm run build` | exit 0; dist/ 1,013 files, 160,878,974 B (removed after) |
| `node tools/replay.mjs` | 22 of 23 equal; `replays/la7-5-all-seed-0.json` fails at checkpoint 95 of 129, the gate's MOVER of 487a99c2 and no other |
| the same, beside 487a99c2's run | the 23 results of the two records are equal field for field (compared by a script): THIS HEAD MOVES NO RIDE of its own |
| vitest `tests/sim/boss tests/lands/la3 tests/tools/skips.test.ts` | 353 files (348 passed, 5 skipped); 5,945 passed, 0 failed, 131 skipped, 9 todo; 1,421.94 s |
| `node tools/skips.mjs --check` | exit 0, PASS, 146 rows |
| MANIFEST, stored rides | not touched (no file of `src/data/`, `replays/` or `bots/` in the two commits) |

- ALONE, with one thing said: a `git log -S` of mine ran about twelve seconds beside the build's first half
  minute (begun in one call with a read, stopped when seen). No test and no ride ran then; the build has no
  time limit and ended exit 0. Nothing else ran beside the run but reads of files and one mail.
- NOT RUN: the whole `npm test` (the lead's T51); `tests/data/` beyond `seam-names.test.ts` (green among six
  files, 154 passed and 2 todo, on the first green tree before the commit); the two files of other folders that need paths outside my sparse
  checkout (as in the entry below).
- A SLIP OF MINE: my word to the data's builder was stamped "7:20 AM MT" with no clock read; the clock read
  7:19:48 AM just after it.
- Free disk 5,119 MB at 8:02 AM MT.

### NOT DONE, next on this line

- O783, the capsule to box of `bandOn`: the lead's YES of 7:54 AM MT (br170: "after the three places of the
  cue, failing test first, named A MOVER if a ride moves"). The next head over this one.
- Form B (both gates blind): the boss' builder's, a row of its own, not for this round (br170).

## J2: THE GATE THAT OPENS ONTO A WALL (the keeper's row O2653; the lead's br168 of 5:43 AM MT, Dec 10, 2026: "a fault a player meets ... the ring stands against the lower wall of the level, its lower opening unbars, and the Fox Plunder-Rider rides out straight at the stone wall and is gone there"). A MOVER: `replays/la7-5-all-seed-0.json` moves. Written 7:10 AM MT, Dec 10, 2026.

ONE head over main 57b00891ece29f0883179de1aeb3f2093a1a3a6c by ONE merge of main (5c085897; one conflict,
`tests/tools/skips.list.ts`: main's rows stand, my two lifted rows stay out). It takes the place of c780d347
(the lead's br169) and holds it whole.

| sha | what |
| --- | --- |
| 5c085897 | the merge of main 57b00891 under my line |
| 62344d59 | RED: `tests/sim/boss/runner-gate-blind.test.ts`, 49 passed, 80 failed of 129 |
| 9b54f20d | GREEN: `runnerGateBlind`, `RunnerKit.bandL`, `toGate` by three ranks; the hunt's clause turned |
| 382434fd | RED: the lock's own touch (the floors' builder's finding), 242 passed, 32 failed of 274 |
| 487a99c2 | GREEN: the way out is asked from the gate's point, not from the stand |

### The fault, as read

- Found by the floors' builder on the iPad, the riders' ride of LA1.6, rider all, seed 20261202 (his FB16,
  8d228cb8e757bb5b9c1aa88e3aecbd13c5821c40 on `agent/floors_builder-lent`, page 8; looked at by the lead at true size).
- WHY (READ on main 57b00891): rule 5 of kit/addenda/007 locks a ring "whole inside the map's walls, measured
  at the outer edge of its band" (`src/sim/boss/index.ts`, `ringSpot`), so a knight who stands within the
  ring's radius and the band of a wall at the lock gets a ring whose gate on that side has the band's width
  of ground behind it and no more. The fight then runs its escape time; the knight moves; where he stands in
  the half of the ring away from that wall when the time runs out, the gate at the wall is "the gate farthest
  from the knight" (ENEMIES-bosses.md l.542) and unbars. `runnerGateShut` asked only of the Runner's stand
  INSIDE the wall, which is free there. So it is the rule, as the floors' builder read it, and no painter's slip.
- It does not show with the knight where he stood at the lock (he is then in the half toward the wall, and the
  far gate is the other one): my hunt, which rides the knight's own place at the lock, counts 0 on the
  Walled Courtyard for that reason (below).

### The cure (FORM A of the floors' builder's two; the boss' builder's word of 5:47 AM MT: "FORM A: yes, yours ... it crosses nothing of mine")

All in `src/sim/boss/runner.ts`; no word of the plan or of the addendum is changed.

- `runnerGateBlind(g, ring, r, bandL, gate)`, exported: a gate is BLIND to a body of radius `r` where the
  ground behind it holds no room for that whole body beyond the ring's band. Asked from the gate's point on
  (the body's middle on the wall's line), straight out along the line from the ring's middle through the
  gate's point, by `toSolid` (role.ts): a wall of the map or a solid that stops the body before it has gone
  its own radius and the band. Against a wall that is: less than `boss_arena_band_L` + twice
  `enemy_boss_body_radius_L` of ground behind the gate's point. Bare ground: never blind.
- `RunnerKit.bandL`: `proseNumber('boss_arena_band_L')`, by its name.
- `toGate` picks by three ranks: a SHUT gate (2: `runnerGateShut`, as before), a BLIND one (1), neither (0).
  The other gate unbars only where it ranks better than the farthest; alike, the farthest unbars (l.542).
  So: farthest blind, other neither -> the other (the cure); farthest shut, other blind -> the other (as before
  this head: the ruling of Dec 4 stands whole); farthest blind, other shut -> the farthest; both blind -> the
  farthest (form B's ground, the boss' builder's).
- Where a ring locks is not touched: `index.ts` (`shutGates`, `ringSpot`) is the boss' builder's and reads
  `runnerLeaves` as before.

### PICKS (2, both in `src/sim/boss/runner.ts`, each opens a comment's sentence with its plan line and its undo)

1. The room behind a gate (at `runnerGateBlind`; ENEMIES-bosses.md l.543 "it rides through the gate and is
   gone", l.540 "drawn as barred gaps in the wall"; kit/addenda/007 rule 5 and rule 8, which "does not rule" a
   gate that faces a wall; BALANCE-feel.md l.132, the band is the ring's "outer stake/wall band"): "through
   the gate" is read as his whole body beyond that band: the band and his body's own width. Why not less:
   with less than his own width the scene's fade (O2632: "gone one radius past the line") draws him into the
   stone; with less than this he fades inside the wall's band. Asked from the gate's point and not from the
   stand (the second half of the pick, after the floors' builder's finding, below).
   To undo: `toGate`'s word `blind(gate)` read as false.
2. A blind gate gives way as a shut one does, and a shut one stays the worst (at `toGate`; the lead's ruling of
   Dec 4, 2026, 10:11 PM MT on l.542: "a body gone at a wall where no gap is drawn reads as a fault of the
   game, and that weighs more than the longest last chance"; his br168: "a cure that keeps the words of the
   plan and of the addendum is yours to build"). To undo: the same word.

### A FAULT OF MY FIRST WORD, FOUND BY THE FLOORS' BUILDER BEFORE THE HAND-IN (his mail of 6:21 AM MT; MEASURED by him)

9b54f20d asked the way out from the Runner's STAND (the gate's point drawn in by his body). He laid that
blob over his count: the lock slides a ring until the stand is free by a hair, so a prop often touches the
stand from beside; the body's circle ridden out from the stand grazed such a prop by about 0.01 L in its
first 0.15 L and the gate read blind with 3.60 L of clear ground behind it (LA2.5, seed 20261202, the knight
at -10, 8, the ring at -10.838, 1.6). Both gates then ranked alike and the gate at the wall unbarred as
before: 161 gates of his Bridge lattice, 18,464 unbarrings, and one ridden fight of 70 (LA7.5, seed 10).
Cured the same hour, failing test first (382434fd, 32 red; 487a99c2): the way is asked from the gate's
point; a solid that touches the stand from beside is none in the way, one that the body with its middle on
the gate's point lies over is. The bound against a wall is the same to the letter.

### THE COUNT (the lead: "first a count by a script of how often the opened side of a ring meets a wall over the levels")

STATED, the floors' builder's, MEASURED by him (`tests/world/floors/ring-blind-gates.test.ts` and
`ring-blind-gates.measure.txt` at 0b11330f773984f5ea7391ab47213ed7c504bbdc on `agent/floors_builder-lent`,
over main 57b00891; `BLIND_GATES=all`, 3 passed, 182 s; a lattice of the knight's places of 1 L, seed
20261202, the levels' own props; blind = the same bound as my word):

| map (levels with a Runner) | locks | a gate blind | both | unbarrings | the unbarred gate blind (main's rule) | form A cures | a spot of form B | neither |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Walled Courtyard (8) | 9,544 | 6,352 (66.6%) | 0 | 2,261,000 | 737,720 (32.6%) | 737,720 | 461,736 | 0 |
| Bridge (7) | 14,612 | 11,532 (78.9%) | 16 | 3,461,348 | 1,391,039 (40.2%) | 1,387,242 | 881,217 | 3,797 |
| Open Field (9) | 88,711 | 10,294 (11.6%) | 335 | 20,784,490 | 1,241,188 (6.0%) | 1,162,041 | all | 0 |

Bare of props: Courtyard 57.1% of locks and 28.1% of unbarrings, Bridge 95.2% and 47.6%, Open Field none:
"on the walled maps it is the wall, not the props". Ridden (my hand of `runner-ring.test.ts`, seeds 1 to 10,
240 fights, every one got away): by a blind gate in 39 of 80 Courtyard, 34 of 70 Bridge, 4 of 90 Open Field.
His count with 9b54f20d laid over it (6:16 to 6:20 AM MT): the unbarred gate blind, main's rule -> form A:
Courtyard 737,720 -> 0; Bridge 1,391,039 -> 22,261 (18,464 by the fault above, 3,797 with both blind); Open
Field 1,241,188 -> 79,147, every one with both blind. Ridden: 39 -> 0 of 80, 34 -> 1 of 70, 4 -> 1 of 90.
His count with 487a99c2 laid over it (6:27 to 6:31 AM MT, 3 passed, 196 s): my word and his ruler agree at
every gate (blind by the rule alone 0, by the ruler alone 0, of 19,088 gates of the Courtyard, 177,422 of the
Open Field and 29,224 of the Bridge with props, and of 19,600, 183,618 and 29,694 bare). The unbarred gate
blind, main's rule -> 487a99c2: Courtyard 737,720 -> 0; Bridge 1,391,039 -> 4,033 (3,797 with both gates
blind, 236 where the other gate has room and is SHUT, rank 2); Open Field 1,241,188 -> 79,147, every one with
both blind; bare ground none. Ridden: Courtyard 0 of 80, Bridge 0 of 70 (the least ground behind a gate
ridden 1.67 L), Open Field 1 of 90 (LA1.7, seed 9, 1.48 L to a solid). His copy of `toGate` and the rule name
the same gate in 240 of 240 rides.
MINE, MEASURED on this head (`runner-gap-hunt.test.ts`, the knight where he stands AT THE LOCK, seed 1 a
level): the nearer gate unbarred because the farthest was open and blind and the nearer was not: Walled
Courtyard 0 of 952 rides, Open Field 28 of 1,059, Bridge 23 of 537 (of 31 where the nearer unbarred), made
ground 1 of 192, 2 of 192, 4 of 744; a shut gate unbarred with the other open 0; a blind gate unbarred with
the other open and not blind 0; the nearer one with the farthest open and not blind 0.

WHAT FORM A LEAVES (said to the boss' builder at 6:08 AM MT with the levels): both gates blind at 16 Bridge
locks and 335 Open Field locks of the lattice, each with a solid in it. That is form B (the ring keeps more
room on a gated side, `index.ts`), the boss' builder's; his pick: it waits on this head and on the count, it
is a MOVER, he carries it to the lead before a line of it is written. The lead rules it on the count after
form A has landed (the floors' builder's fb21, STATED by him).

### What the tests hold

`tests/sim/boss/runner-gate-blind.test.ts` (new; 274 tests; FILE_MS 240,000), in every land that holds a
Runner and with the knight in either half of the ring:
- the ring at rule 5's limit beside a wall, open ground behind the other gate: the other gate unbars, the
  ring's word of its gates (which the edge marker reads) names it, the Runner is through on that gate's own place;
- the same on maps as wide as `bridge_width_L` and `courtyard_size_L`, read by name;
- THE BOUND: a wall that leaves just the room (band + twice his body's radius) shuts nothing; a hair less does;
- a medium prop in his way out behind the farthest gate: the other; the same prop beside the way, clear of
  his body: the farthest; no room behind either: the farthest;
- A SHUT GATE STAYS THE WORST, both ways round;
- THE LOCK'S OWN TOUCH: a small prop that just touches his stand at the other gate from beside is no solid in
  his way: that gate unbars; `runnerGateShut` says not shut there;
- the word itself on a ring alone: bare ground, a wall on the other side, the bound to a hair either way, a
  solid in the way, beside it, behind the other gate, just beyond the room, at the stand beside and straight ahead.
`tests/sim/boss/runner-gap-hunt.test.ts`: THE ROLE'S OWN CHOICE turned by the same ruling (the nearer gate
with the farthest open is a fault only where the farthest is not blind or both are; a blind gate unbarred
with the other open and not blind is a fault); two counts more in its line. No check taken away: the old
clause stands wherever no gate is blind.

### MEASURED

On the tree of 487a99c2c6a3375205797533d3f00cc42f6800b1, clean (`git status` empty), one run after another
by one script, niced, nothing else of vitest, tsc or a build on the machine; beside it I read files with rg,
sed, git and the contents API, wrote under /tmp and wrote mails. Stamps by the machine's clock.

| what | result | when (MT, Dec 10) |
| --- | --- | --- |
| `npx tsc --noEmit` | exit 0 | before the run, on the same tree's `runner.ts` |
| `npm run build` | exit 0; `dist/` 1,013 files, 160,879,239 B | 6:26:30 to 6:27:45 AM |
| `node tools/replay.mjs` (plain) | exit 1: 22 of 23 equal; `replays/la7-5-all-seed-0.json` moves (below) | 6:27:45 to 6:45:51 AM |
| vitest `tests/sim/boss tests/lands/la3 tests/tools/skips.test.ts` | 352 files (347 passed, 5 skipped), 6,081 tests (5,940 passed, 0 failed, 131 skipped, 10 todo), 1,428.13 s | 6:45:51 to 7:09:42 AM |
| `node tools/skips.mjs --check` | exit 0 (147 rows) | 7:09:42 AM |
| `node tools/plan-values.mjs --check` | exit 0 | 5:57 AM, before the last two commits (no file it reads moved since) |
| six files of other folders that read the gates or that ride: `tests/bots/got-away.test.ts`, `tests/world/floors/ring-gate.test.ts`, `tests/world/marks/boss-row-rides.test.ts`, `status-bar-order.test.ts`, `status-bar-moves.test.ts`, `tests/sim/integration/stored-rides.test.ts` | 6 files, 26 passed, 0 failed | 7:10:08 to 7:10:22 AM |

The five skipped files are the `.measure` files, as before. Of the 131 skipped tests none is of this head (it
adds no skip and no todo); which they are I did not break down. Free disk after it: 4,968 MB.
THE RED FIRST, MEASURED: 62344d59, `runner-gate-blind.test.ts` 49 passed, 80 failed of 129; 382434fd, 242
passed, 32 failed of 274. An earlier run of `tests/sim/boss/runner*` on 9b54f20d's tree before the hunt's
clause was turned: 2 failed (the hunt's old clause, 7 faults in 6,768 rides on made ground and 59 in 15,360
on the levels' fields, each "the nearer one, with the farthest open"): that is the ruling turned, not hidden;
the turned clause counts them (ASIDE, above).

### THE DATA SET AND THE STORED RIDES

`src/data/MANIFEST.json`: not touched. No file of `replays/` or `judged/` is touched.
A MOVER, MEASURED: `node tools/replay.mjs` on this head: 22 of 23 stored rides equal at every checkpoint
and at the end; `replays/la7-5-all-seed-0.json` FAILS at checkpoint 95 of 129: "recorded runnerExit at step
32451 (world tick 31866) hash 8b2867e0d097db69, played runnerExit at step 32310 (world tick 31725) hash
ee5f200afefe05ac; the end differs: played null". The same on 9b54f20d's tree (6:01:01 to 6:19:53 AM MT).
On the tree before the cure (the merge 5c085897's `runner.ts` laid in for the one play, 6:20:07 to 6:21:53 AM
MT, then put back and compared equal): that ride PASS, 129 of 129 checkpoints equal, clear at tick 45610.
So the ride's Runner of LA7.5 (the Bridge) left by a blind gate; with the cure he leaves by the other one,
141 steps sooner, and the recorded inputs no longer fit the rest. The ride is to be made anew (the lead's, on
his join). Readers of that ride by name that I found (rg; none run by me): `tests/world/marks/boss-row-rides.json`
l.958 (the marks' painter's carried figures of it, with the file's sha256) and its three readers
`tests/world/marks/boss-row-rides.test.ts`, `status-bar-order.test.ts`, `status-bar-moves.test.ts`,
`tools/lib/quarters.mjs`; two comments (`src/sim/boss/index.ts` l.1365, `tests/sim/boss/wayout-others.test.ts`
l.554: a figure "measured Dec 7" on that ride). UNKNOWN whether those tests go red before the ride is made anew.
The 22 other stored rides: equal; none of them starts in a level with a Runner (they start in LA1.1, LA1.5, LA1.8 and LA1.10).

### NOT DONE, NOT RUN

- NOT RUN: the whole `npm test` (T51); `npm run replay` with `--twice --all-rates` (the plain replay ran).
- COULD NOT RUN in my sparse clone (each dies on a file that is not checked out, ENOENT, before a clause of
  it is asked): `tests/lands/la7/runner-loop.test.ts` (`research/round8/model/...`) and
  `tests/world/floors/ring-wall.test.ts` (`assets-src/walls-la1/*.png`). Both read the Runner's ring; UNKNOWN
  whether either moves by this head. The floors' builder's own count ran green over this head's `runner.ts`.
- NOT BUILT, not mine: form B (both gates blind), `src/sim/boss/index.ts`, the boss' builder's, the lead's to rule.
- NOT DONE, mine, the next head on this line: the cue's three places and `entryKeyOf` (O2536, O2537, O2538,
  O2579); the stale todo of `tests/sim/boss/warlord.test.ts` l.1026 with its row of the skips' list (O1988,
  met by `warlord-guards-way-out.test.ts`); the capsule to box of `bandOn` (O783); the stale head words of
  `tests/lands/la3/first-meetings.test.ts` l.14 to l.20.
- A SLIP OF MINE: my mail to the lead stamped "5:45 AM" was typed with no clock read (the clock read
  5:43:46 just before it).

### WHAT A PLAYER SEES

- BEFORE: he fights the Runner (the Fox Plunder-Rider on LA1.6) in a ring that locked against the level's
  wall. The time runs out; the gap in the ring's wall on the side of the stone unbars, the edge marker points
  at it, the fox rides into that gap and fades with the stone wall a hand's breadth behind it. It reads as a
  boss lost into a wall. On the Walled Courtyards that was about one leaving in three, on the Bridges two in
  five (the floors' builder's lattice, STATED).
- AFTER: where the gap farthest from the knight has no room behind it for the fox's whole body beyond the
  ring's stakes, the OTHER gap unbars, the marker points at that one and the fox rides through it onto open
  ground. That gate is the nearer one to the knight: his last chance is shorter there (the Runner has less
  far to ride past him), which the ruling of Dec 4 already weighed for a gate beyond a wall.
- UNCHANGED: where both gaps have room the farthest unbars as the plan says; where neither has (a prop behind
  one and the wall or a prop behind the other: 16 of 14,612 Bridge locks and 335 of 88,711 Open Field locks
  of the lattice) the farthest unbars as before and the fault can still be met: form B, the boss' builder's.
- The marker, the bars and the gap are drawn from the same word of the ring's gates as before; no look is
  new, so no look sample is owed for this head.


## J2: ROW O2632, THE RUNNER GONE INSIDE THE RING'S LINE: READ, NOT A FAULT OF THE RULES AS THEY STAND; PASSED TO THE SCENE (written Dec 10, 2026, 4:36 AM MT)

The keeper's row O2632 (his mail of 4:33 AM MT, Dec 10; OWED rev 240): on LA1.6 the Runner is gone while his
middle is still inside the ring's line. Found by the floors' builder, `assets-src/walls-la1/proof/fifty-second-sheet.json`
at dc113642 on `agent/floors_builder-lent` (read by me by the contents API, no fetch): ride A, the wide
window, the Fox Plunder-Rider's fight: "his_middle_inside_the_rings_line_L" 0.604 on the last tick before he
was gone, "the_radius_of_his_body_L" 0.8. STATED by him; no test of his holds it.

WHAT I READ, on c780d347 (no test run, no code moved):
- The rules take the Runner out on the tick his body stands at the ring's wall in his gate: `src/sim/boss/runner.ts`
  l.264 (`gateStand`: the gate's point drawn in by the body's radius), l.1308 to l.1340 (the ride for the
  gate; `through` sets `escaped`), `src/sim/boss/index.ts` l.3707 (`gotAway`, `leave`), which removes the body
  as `faded` and sends `bossEscaped` with `pos`, "where the body left the ring". Held since 11311504 by
  `tests/sim/boss/runner-gate-prop.test.ts` l.285 ("the gate's point drawn in by the body, and the ride ends on it").
- The radius he stands by is the body's, `enemy_boss_body_radius_L` (BALANCE-feel.md l.499), not the hurt
  radius `enemy_boss_hurt_radius_L` (l.500) that the sheet names: so the sheet's figure agrees with the rules
  to a stride: his middle is one body radius inside the line when he is gone. It is the rule, not a slip of it.
- It was my pick, said to the manager with the lock's questions (this file, "May a gate face a prop?": "the
  Runner is gone on the tick it stands in its gate ... the frame takes the body out there, so a prop behind
  the gate stops nothing; the scene fades it in the gate"), and BUILD-57 (c) ruled the lock on it. The reason
  stands: the ground behind a gate may be a map's wall or a prop (the Bridge's gates face its walls, by that
  same record, STATED there), so the rules cannot ride him on beyond the ring's line on every ground.

WHAT A PLAYER SEES: the boar fades with his feet on the inside of the gate; the plan says "it rides through
the gate and is gone" (ENEMIES-bosses.md l.543), and Land 4's card "darts through the gate" (game-plan/boss-cards/LA4-scorched-wastes.md l.193).

PICK (ENEMIES-bosses.md l.543; rule 24): the rules stay; the cure is the look of the leaving, the scene's: a
body removed `faded` on the tick of `bossEscaped` is carried on through the gap as it fades, along the line
from the ring's middle through `bossEscaped.pos` (which is the gate's own line on a ground with no prop
there), not along his last heading, which may lie aslant to the gap. No stored ride moves by it. The other
way, the rules riding him on by his own length where the ground is free, is not built: it moves every stored
ride in which a Runner gets away, gives two rules for one gate (free ground and the Bridge), and a moved
stored ride is the lead's row. To undo the pick: the lead's word.
Passed on: one line to the keeper, one to the scene's builder. If the scene needs a word of the contract for
it (the way out said by the rules in place of reckoned), that is the contract's builder's and the lead's.
NOT DONE by me: no ride of LA1.3 or LA1.6 made; whether LA1.3's Runner shows the same is not measured, but
the rule is one for every Runner.

## J2: THE THREE ROWS AFTER THE HIT: the Queen's helpers keep out of her Feeding Reach (D4 of Land 3, row O2447); the Sand-Khan's trails stand among the fight's grounds (row O2238, asked by the marks' painter); a cluster with no solid says none (row O1987) (the lead's ld3r of 1:48 AM MT, Dec 10, 2026: "NEXT by your own order: D4 (O2447), the trails as grounds (O2238), O1987"; written 2:36 AM MT, Dec 10, 2026)

ONE HEAD, THREE PIECES, each with its red first. The head is `f9012560ffa38d3b6acfb592380f0c7f59423473` over
`62666c8e013d3f7a75a5c0bb9516bf647b91e128` (taken for the round after the third); the commit of this record
stands over it and moves words only. Under the line, as the order of ld3b asks before a boss land file is
edited (skylord-la3.ts, warlord-la4.ts, bombardier-la5.ts): main `817cc4b7e9933ebde92fd85ac76a8306f95982e7`,
which holds round B; it came under with 62666c8e, and nothing is merged anew here.

THE MEASURE OF THE HEAD (MEASURED on f9012560's tree, 2:09:57 to 2:34:13 AM MT; no other run on the machine;
beside it I read files with rg, sed and git diff, wrote /tmp and two mails, nothing more): tsc exit 0; vitest
tests/sim/boss + tests/lands/la3 + tests/lands/la4/sandkhan-outriders.test.ts +
tests/lands/la5/sign-hit-place.test.ts + tests/tools/skips.test.ts: 343 files (338 passed, 5 skipped), 5550
tests (5439 passed, 0 failed, 3 expected fail, 98 skipped, 10 todo), 1396.03 s; `node tools/skips.mjs --check`
exit 0 (159 rows); `npm run build` exit 0; free 5,334 MB. The three expected fails are not of this head: D3
of Land 3 (the enemies' builder's cure) and D4 of Land 4 (the Land 4 team's cure, below).
NOT RUN: the whole `npm test` (T51); tests/lands/la4 and la5 but the files named; `npm run replay`.
THE DATA SET AND THE STORED RIDES: not moved. No file of src/data, replays/ or judged/ is touched;
tests/sim/boss/warlord-stored-rides.test.ts is among the files of the measure and passed. STATED, not
measured by a replay: the new keys (`holdAttackUntil` on a Skylord's helper, `BossFight.grounds` and
`trails.grounds` of a Warlord) are written only where a land's signature gives the seam, which are Land 3
and Land 4, and the stored rides are of Land 1 and LA7.5.

### 1. D4 of Land 3 (O2447): the Queen's helpers keep out of her Feeding Reach

WHAT A PLAYER SEES: the Plague Mosquitoes of a Rookery Call circle and begin no Dive from the moment they
arrive until the Feeding Reach and its opening are over; after that they dive as Fliers do.
THE FAULT (the Land 3 team's D4, LA3-blighted-mire.md l.96, l.116): the Skylord's role held its helpers back
from nothing, so a called helper's Dive was told and struck while the cone was told.
RED FIRST: `1a0d3f1bbb48892db2481e9bca4a64da8b5ddb85`, tests/sim/boss/skylord-quiet.test.ts, 7 holds.
MEASURED on that tree (run again at 2:35 AM MT for this record): 7 tests, 4 failed, 3 passed.
THE CURE: `a993e530cb8cec94c0b5459ecb1e5c7a983588ef`.
- src/sim/boss/skylord.ts: one seam, `SkylordSeams.quiet?(state, ctx, fight, body): boolean`. While it
  answers true the role writes `Enemy.holdAttackUntil` on every living helper of the fight, at the helper's
  next step (in a tick the enemies move before the boss), each tick anew; a longer hold of another's is never
  shortened and never taken off; with no such seam nothing is written. No land's `if` in the role.
- src/sim/boss/skylord-la3.ts: the Mire's signature answers true through the Rookery Call (tell, strike,
  recovery) and through the Feeding Reach with its opening.
- By R47 mark and row go out in the cure's sha: tests/lands/la3/queen-call-ride.test.ts is `it` again, its
  row is out of tests/tools/skips.list.ts (159 rows).
A CHECK OF MINE CHANGED, SAID PLAINLY (no check is taken away, one is put in the place of another): the
ride's first test asked "her helpers made a mark" to show the ride is a case of the fault. With the cure no
helper of this ride makes a mark at all, so that line can no longer hold; in its place the ride now counts,
tick by tick, the askings a living helper stood on while a Feeding Reach was told or live (it must be over
none) and those among them held by no hold (it must be none). The head words of the test say why.
MEASURED on the real loop (tests/lands/la3/queen-call-ride.test.ts, alone, 1:54 to 1:56 AM MT, the tree of
a993e530; and again inside the measure of the head): 4 passed, 119.99 s; LA3.2, 43126 steps, 4 of the
Rookery Call, each followed by a Feeding Reach, 12 helpers, 0 marks of theirs, 606 askings a living helper
stood on under a Feeding Reach, 0 of them held by no hold. BEFORE THE CURE (the same ride, the tree of
62666c8e): 42352 steps, 3 calls, 9 helpers, 8 marks of theirs on ticks of a Feeding Reach.
SEEN ON THAT RIDE, FOR THE LEAD'S EYE, NOT A FAULT BY MY READING: "of 12 helpers seen living in her fight 0
lived a tick free of the hold" (MEASURED). The knight of this ride fells every helper before the hold ends,
so on it a called mosquito never attacks. STATED by a probe that is not in the sha: the hold from a
helper's arrival to the beat's end is 318 ticks where the opening is earned; the longest-lived helper of the
ride lived 209. A helper that outlives the hold dives again: hold 6 of skylord-quiet.test.ts holds the
lapse on a fixture; NOT SHOWN on the real loop. My pick: left as the card says.
PICKS (2), both in src/sim/boss/skylord-la3.ts at `quiet`:
- PICK (LA3-blighted-mire.md l.116 says what may not overlap the beat and names no moment the hold begins):
  the hold begins on the first tick of the Rookery Call, not of the Feeding Reach, since a Dive told during
  the call's strike or recovery would still stand when the cone is told (hold 7 of the test reads the three
  lengths from the data).
- PICK (l.114, l.96): the hold stands through the feeding opening too, the opening being the beat's own end.

### 2. The trails as grounds (O2238): the Sand-Khan's entry trails stand in `BossFight.grounds`

WHAT A PLAYER SEES: nothing yet. The scene lists a ground only where a painter names a line for its look
(src/scenes/level/model.ts, `fightGrounds`, by `lookFor('warning', kind, '')`), and no line names
`forkTrail` today; the marks' painter asked for the word so that he can.
THE FAULT (READ): the Warlord kept the trails of a call in its own bag (`WarlordOwn.trails`) and no scene
could read them.
RED FIRST: `a751a1bb5d8ec4f0c1ed2bf5532dd822c9d7113e`, tests/sim/boss/warlord-trail-grounds.test.ts.
MEASURED on that tree (run again at 2:35 AM MT): 9 tests, 8 failed, 1 passed.
THE CURE: `16a8116cbb8d634e93809b04328dde4b8a0c551c`, and `0ffdc5d6309f792a5ce4e62d49a2bd85f8f5d6d4` (hold
10, the real loop; hold 6 mended: a default parameter of the test had handed the word where it meant none).
- src/sim/boss/warlord.ts: `WarlordSeams.marksOf` may answer `ground?: string`, the look's word. At the
  call's lock each trail of one of the four first shapes joins `BossFight.grounds` as one FightGround: `kind`
  the word, `shape` a copy of the trail's, `since` the lock's tick, `until` the trails' own end, `id` the
  lowest whole number free in the list. They are taken out where the trails are: at `until`, at a new call's
  lock, at a stagger in the tell, at Rise again, and at his death (the last is new: the bag was left as it
  stood before).
- src/sim/boss/warlord-la4.ts: `FORK_TRAIL_KIND = 'forkTrail'`, answered by `marksOf`.
MEASURED (tests/sim/boss/warlord-trail-grounds.test.ts, run again alone at 2:35 AM MT on f9012560): 10
passed; hold 10: "the Sand-Khan on LA4.4, the real loop: 3600 ticks of his fight, 4 grounds of the look
forkTrail seen, 0 faults of the contract's guard".
PICKS (3):
- PICK (LA4-scorched-wastes.md l.157 names the trails and no word of the picture's): 'forkTrail', after the
  data's name of their length, `sandkhan.fork_trail_s`; the land gives the word, the role shows.
  src/sim/boss/warlord-la4.ts, at `FORK_TRAIL_KIND`.
- PICK (FightGround: "no two grounds of one list say the same" id, "a whole number its owner gives"): the
  lowest whole number free in the fight's list, so that a ground of the signature's own keeps its id.
  src/sim/boss/warlord.ts, at `showTrails`.
- PICK (FightGround.shape is one of the four first shapes): a trail of a box or of a holed shape is shown by
  no ground; none is laid today. Same place.

### 3. O1987: a cluster of Ice-Spike Box-In that the field raised no solid for says no solid

WHAT A PLAYER SEES: nothing. STATED: the game's field always has `raise`; the fault stood only where a field
without it is handed in (a test's field).
THE FAULT (READ, then held red): `Spike.solid` took minus one where the field raised none, and `ended`
lowered every spike's id unread. The field's barrier ids lie under zero and minus one is the id of a level's
first barrier (types.ts, Barrier, THE SIGN OF THE ID), so the signature's end would lower a barrier that was
never its own.
RED FIRST: `3b3f48c2603c222e046d558cbddb25cf73661e4f`, tests/sim/boss/bombardier-la5-no-solid.test.ts.
MEASURED on that tree (run again at 2:35 AM MT): 3 tests, 2 failed, 1 passed.
THE CURE: `f9012560ffa38d3b6acfb592380f0c7f59423473`, src/sim/boss/bombardier-la5.ts: the key `solid` is
absent where the field raised none, `ended` lowers only a solid that is there; a cluster with its solid is
written with its keys in the order they stood in.
MEASURED before the measure of the head, not in it: tests/lands/la5/spike-cluster-what.test.ts 1 passed on the real
loop (66 s, alone, about 2:08 AM MT, the cure's tree; the file reads
research/round8/model/balance_model_corrected_output.txt, which my sparse clone does not hold: written by
`git show HEAD:<path>` for the run and taken away after, the tree clean again).
PICK (1): PICK (no line of the plan; the lead's yes of Dec 8, 2026, 2:20 AM MT to "the absent key, as the
five"): the absent key, no number for "none". src/sim/boss/bombardier-la5.ts, at `Spike.solid`.
READ, NOT OF THE ROW'S FAULT, NOT TOUCHED: `NO_LOB = -1`, `gave: -1`, `glint: -1` in the same file are minus
one as none of a count or of a tick, never an id of the field. The row's other places (`lords/frame.ts`
`BODY_AS_SOLID`, `index.ts`) are other owners' files.

NOT DONE, by name: the cue's three places (`cueNumber`) and the finding on `entryKeyOf` wait for the main of
the third round, one head (the lead's ld3r); the doubles of `bossOpen` in the Bombardier and the Runner of
Land 3.
SEEN BESIDE THE WORK, NOT MINE: tests/lands/la4/sandkhan-outriders.test.ts stands as EXPECTED FAIL D4 of Land
4 "once the seam of src/sim/boss/warlord.ts ... names the helpers of a land card". That seam stands:
`WarlordSeams.guardAt` is on main 817cc4b7 (src/sim/boss/warlord.ts l.212; THE WARLORD'S SEAM `guardAt`
below). The cure in warlord-la4.ts is the Land 4 team's; one line sent to it.

## J2: THE HIT ITSELF: a signature's seam `hit` is told the hit the frame handed (the keeper's row O2432; the difference D5 of Land 5; the lead's ld3p of 1:08 AM MT, Dec 10, 2026: "Go on by your own picks"; written 1:44 AM MT, Dec 10, 2026)

ONE PIECE, ONE HEAD. Under the line, said as the order asks: main `817cc4b7e9933ebde92fd85ac76a8306f95982e7`
(round B2; merge `2ddfdbf0`, no conflict) and my own Land 3 r6 `cc5e44c50551683e0087bf9f8d466e6d3210fa6b`
(merge `6a180d3d`, no conflict), so that tests/lands/ stands in this line and a cure can take its mark out.

WHAT A PLAYER SEES: nothing yet. The two signatures of Land 5 (the Crag Wyvern Matriarch's breath, the Rime
Mammoth's crew) still take the rider's place for the blow's until the Land 5 team reads the new word; then a
hatchet that turns back into her from behind counts as a blow from behind.

THE FAULT (READ): the frame hands a role's `hit` the contract's `EnemyHit` (role.ts, `Role.hit`); the beats
told a signature's seam `hit` the damage and the beat under way and dropped the hit, so no signature could
read where a blow came from (`EnemyHit.from`).

RED FIRST: `557b6618fd`, tests/sim/boss/hit-word.test.ts, every role that plays beats (Skylord, Warlord,
Bombardier, Marksman, Runner) with a signature of the test's own. MEASURED on that tree: 15 tests, 5 failed
(hold 1 of each role: six words told, the hit not among them), 10 passed (holds 2 and 3).

THE CURE: `99c49e7ee8e7a775304c0ffa83d32af5d77208b2`, src/sim/boss/beat.ts alone of src: `BeatSeams.hit` takes
one more word after the beat under way, `hit?: EnemyHit`, the very words the frame handed, absent where it
hands none. A status's tick is told to no signature, as before. No role file, no land file.
By R47 mark and row go out in the cure's sha: tests/lands/la5/sign-hit-place.test.ts is `it.each` again
(its head words say so), its row is out of tests/tools/skips.list.ts.

MEASURED on 99c49e7e's tree (1:27:31 to 1:43:49 AM MT; no other run on the machine; beside it I read files
with rg, sed and python and wrote /tmp, nothing more): tsc exit 0; vitest tests/sim/boss +
tests/lands/la5/sign-hit-place.test.ts + tests/tools/skips.test.ts: 325 files (320 passed, 5 skipped), 5365
tests (5257 passed, 0 failed, 98 skipped, 10 todo), 900.87 s; `node tools/skips.mjs --check` exit 0 (160
rows); `npm run build` exit 0; free 5,337 MB.
NOT RUN: the whole `npm test` (T51); tests/lands/la5 but the one file; no ride on the real loop (the seam
moves no play: a signature that reads none of the word rides as before).
THE DATA SET AND THE STORED RIDES: not moved (no file of src/data, replays/ or judged/ is touched; the cure
writes nothing into the state).

PICKS (2):
- PICK (LA5-frostpeak-pass.md l.107, l.133 ask where the blow fell and name no way the role says it): the
  whole `EnemyHit` is handed on as it came, not its place alone, so that a signature reads the weapon and
  the kind by the same word and no second seam is owed for them. src/sim/boss/beat.ts, at `BeatSeams.hit`.
- PICK (no line of the plan): the word stands last, after `now`, so that every signature written before it
  compiles and rides unchanged. Same place.

TWO PICKS OF THIS HOUR THAT BUILD NOTHING (the lead's ld3q of 1:39 AM MT):
- The cue's three places (role.ts `momentCount`, `entryKeyOf`; skylord-la7.ts `keyAfter`): THEY WAIT for the
  main of the third round, where `cueNumber` stands. Not built over the pipeline's d732d089 now: the move is
  a change of reading that no player meets, and a head of mine with his under it is one knot more at the
  landing for no gain.
- The data builder's finding of 1:32 AM MT on `entryKeyOf` (B219 and B262 read nought, B613 reads 3; no place
  of the code asks those three, his measure): NOT cured alone. It goes with the cue's three places, where
  `entryKeyOf` becomes `cueNumber(cue, 'entryKey')` behind `cueNumberHas` and the two patterns leave role.ts.

NOT DONE of the order, next in this line: D4 (O2447), the trails as grounds (O2238), O1987.

## J2: THE LOOK OF THE BOLT LINE'S MARK, READ BY FLOOR READER 7 (his sheet fr7a of 12:28 AM MT, Dec 10, 2026, on b92e5fbb, seed 0; the lead's ld3o: "A LOOK IS OWED before the piece is called finished"; written written 12:51 AM MT)

ONE line over piece 2 (b92e5fbb72e226a2e239e4f14201557dc316a4b2, TAKEN by the lead's ld3o of 11:53 PM MT
for the round after B2). No file of `src/` moves in it: two holds added to the piece's own test, and this
record. No stored ride and no MANIFEST moves by it.

| Commit | What |
| --- | --- |
| 4df2c94cdb | `tests/sim/boss/bolt-line-mark.test.ts`: hold 4 (in its flight a line hurts nowhere outside its mark, read on every live tick of tests 1 and 3) and test 5 (the Sun-Mirror's bent shot is two Bolt lines of one cast, tip to tip); this record |

### What the reader saw that reads right (his words, MEASURED by him by pixel count)

"Marksman lock, flight and end (LA1.4, 13181 / 13247 / 13265) read right: mark there from the lock's own
step, gone the step after the bolt is over." The mark reads as a danger mark; it is round at both ends
from the lock's step; on Land 1 the painted bodies stand over the mark.

### A FALSE WORD OF MINE, TAKEN BACK (his fault 4)

I wrote in the record of piece 2 (below, "NOT TURNED"), in my mail to the lead of 11:47 PM MT, to the
marks' painter and to the reader that a bolt "bent on a mirror of Sun-Mirror Flank" is a bent bolt whose
pieces keep no mark. FALSE, and said without reading the land's file. READ now
(`src/sim/boss/marksman-la4.ts`, `bent` and the seam `lines`): the mirror's shot is TWO LINES, each a line
of its own with no `pieceOf`, laid in the kit's third shot's place; `locked` writes one `group` on both
(one cast, one hit). So since cd57a81340 each half carries its own `boltLine` mark, as the reader MEASURED
in the state on step 13445 (ids 381, 382). The pieces that keep no mark are the Lure Bolts of Land 7 alone
(`src/sim/boss/marksman-la7-lure.ts`, of the Marksman's signatures the one that answers `pieceOf`; the
reader: LA7.5, lock step 13277, eight to nine pieces, `mark` null; `lords/baron.ts` writes the word too,
a lord's, not a role's bolt and not read by me). The sentence below is left as it was written and is
corrected HERE; test 2 of the file never named a land and holds what it held.

### His four faults, each with whose it is

1. THE KNIFE'S POINT 14 px BEYOND ITS MARK'S END (LA1.6, step 14433). NOT OF THE RULES, held now by a
   test: in every land and form, on every tick a Marksman's line or a Runner's knife is live, the shape
   that hurts lies within its mark's capsule, beyond neither end and beside it nowhere (hold 4; the most
   the probe read before the test was written was 4e-15 L, STATED, the probe is deleted). Both fly by one
   rule (`role.ts`, `flownPart`: "nothing of it ... beyond its end"), and the reader's own reading of the
   state says the same (the hurting lines end at 5.90 L and 8.88 L).
   So it is the PICTURE of the missile. READ, not measured by me: the scene puts a shot's item on the far
   end of the capsule's middle line (`src/scenes/level/model.ts`, hazard, "its head lies between the two"),
   and the painter lays the missile's MIDDLE over that place (`src/world/effects/shots.ts`, `drawnAt`), the
   missile `shot_body_max_len_L` long (`QUARREL.len`): its point stands half its length before the place
   that hurts, whatever the shot's breadth; and both lines end at the first wall (`toFirstWall`), whose
   paint lies over the ground's mark and under the shot. WHY the knife stands 14 px out and the bolt 0 to
   1: UNKNOWN to me (the two differ in breadth, so in how far the capsule's middle line stops short of the
   wall). It was so before the mark; the mark only shows it. WHOSE: the effects' painter's (`shots.ts`),
   with the scene's builder for the layer of the wall. One line to each and to the keeper.
2. THE MARK'S DARK EDGE AND PALE LINE OVER THE MARKSMAN'S BLUE DISC (LA4.3, LA7.5). A stand-in's disc and
   the order of the ground's paint: the marks' painter's and the bodies' (no file of mine lists a layer).
   On Land 1, where the body is painted, the body stands over the mark (the reader). One line to the
   marks' painter and the keeper.
3. THE LURE BOLT'S PIECES DRAWN AS BEADS (LA7.5). The pieces carry no mark in the state (the reader
   MEASURED it; test 2 holds it), so nothing of b92e5fbb paints them: it is the paint of a `boltPath`
   (the marks' painter's; he wrote at 6:58 PM MT that his paint "rounds a lane that names no footprint and
   carries a boltPath only"). STATED, not measured: it was so before my head. One line to him and the keeper.
4. THE RING OF EDGE ABOUT THE MIRROR (LA4.3). TRUE, and it follows from what the state says. See the pick.

Also seen by him, no fault of the mark: the fan's lines each drawn whole, so their dark edges cross near
the bow (the same matter as 4: marks of one volley each edged alone); the band 1.19 L broad about a line
that hurts 0.25 L broad (`mark_paint_outset_L`, every danger mark's rule); the knives leave from the marks'
start while the Fox rides on through the tell (the keeper's rows O1644 and O1840, ruled a row of looks, no
build); on the upright phone the far ends lie outside the picture.

### PICKS (inside my piece; each with its plan line and how to undo it)

- PICK (game-plan/boss-cards/LA4-scorched-wastes.md l.70 "a Bolt line ... connects bow to mirror face and
  immediately continues as a reflected Bolt line"; l.73 "both halves show for the full 0.9 s"; LR490 (12) 2
  "The track's ends are round ... at the tip and at the shooter's end" names no joint): EACH HALF KEEPS ITS
  OWN MARK, as b92e5fbb has it. Why: the card names two Bolt lines; without the marks the halves are
  painted as lanes that name no footprint, square-ended in the tell and no ground at all in the flight,
  which is what O2442 cured. In the state the two marks meet tip to tip at the mirror's face and do not
  lap (test 5); the ring the reader saw is the paint's outset about two round ends. How a joint of one
  cast is edged is the paint's, and the word to join by is in the state already: both halves carry one
  `Hazard.group`. To undo: `marksman.ts` lays no mark on a line where `lines` answered more than one.
- The three picks of piece 2 stand (below).

### MEASURED (alone; 12:38:14 to 12:51:02 AM MT, Dec 10, on the tree of 4df2c94cdb, the test file then uncommitted; nothing ran beside it but reads of files)

- `npx tsc --noEmit -p .`: exit 0.
- `npx vitest run tests/sim/boss tests/tools/skips.test.ts`: 314 files (309 passed, 5 skipped), 5204 tests
  (5126 passed, 0 failed, 68 skipped, 10 todo), 752.84 s. The file itself: 5 tests.
- `node tools/skips.mjs --check`: exit 0 (139 rows).
- Free disk after: 6,066 MB.
- Before the test stood (12:35 AM MT, a probe, nothing committed): boss builder's guard, below.

NOT RUN: `npm run build` and every folder but `tests/sim/boss` and `tests/tools/skips.test.ts` (no file of
`src/` moves over cd57a81340, whose measure is below); the three tests that read assets-src PNGs cannot
run in this sparse tree (below).

### SLIPS OF MINE THIS STRETCH

- The false example of the Sun-Mirror (above): a thing said of another land's file without reading it.
- Two mails stamped without a clock read: "10:50 PM" (to the team of Land 5) and "11:55 PM" (to the lead;
  the clock read after it said 11:53:44 PM). The times of this section are of clock reads.

### WAITS (unchanged)

On the lead's word of the main after B2: D4 (O2447), D5 (O2432), the trails as grounds (O2238), the Land 3
record; his ruling on the three places of a cue's number (agent/data-views); the stored rides anew (O2501,
O2508). Boss builder's guard of one stretch of open (his mail of 12:33 AM MT): his six files with the
guard turned to read only a role's fights are green on b92e5fbb (92 passed, a probe, nothing committed);
he drops his line of `kind` when his head and mine stand on one main.

## J2: A BOLT LINE SAYS ITS PRINTED FOOTPRINT: the Marksman's bolt of one line, the Runner's knife (the keeper's row O2442, found by the marks' painter; LR490 (12) 2; piece 2 of the rows that wait on nothing; written 11:46 PM MT)

ONE line over piece 1 (6284d305cd7a741e91edbdf7babbe9c36c630f3e, TAKEN by the lead's ld3n of 11:04 PM MT
for the round after B2). The lead's word on it (ld3n): "YES, your pick: O2442 as its own sha over this one,
taken or left apart. It moves the hash of a stored ride that holds a bolt".

| Commit | What |
| --- | --- |
| 2d56f785b2 | the failing test alone: `tests/sim/boss/bolt-line-mark.test.ts` (3 failed, 1 passed of 4; 11:07:58 to 11:08:01 PM MT) |
| cd57a81340 | the cure: `role.ts` `boltMark`; `marksman.ts` (the bolt of one line); `runner.ts` (each knife of a Knife Flick) |

### Whose the word is (decided inside my piece; the keeper asked "if the word is the scene's to write, say so")

MINE, the maker's. READ:
- The plan names them Bolt lines: `game-plan/ENEMIES-bosses.md` l.315 "five Bolt lines", l.326 "three single
  Bolt lines", l.349 "ten Bolt lines" (the Marksman), l.568 "three Bolt lines in a fan" (the Runner's Knife
  Flick). `game-plan/rulings/LR490.md` (12) 2: "The track's ends are round".
- The contract: the kind of a mark is "a word the MAKER of a hazard writes (Hazard.mark.kind)"
  (`src/sim/contract/types.ts`, DANGER_MARK_KINDS, which holds `boltLine`); with no mark a hazard is "as
  before, the shape itself".
- The scene and the painter already read the word: `src/scenes/level/footprint.ts` lists a hazard of the
  kind `boltLine` as ground AND as a shot (GROUND_AND_SHOT, by the lead's ruling written there), and
  `src/world/marks/paint.ts` rounds a lane whose kind's term of the data has the shape `line`
  (`squareEnded`). The elites' shots (`src/sim/enemies/elites/play.ts`), the shards and the Breaker's Venom
  Spray (`breaker-la4.ts`) say it the same way. So no file of the scene's or the painter's is touched.

### The cure

`boltMark(told, from)` of `role.ts`: `{ kind: 'boltLine', shape: a copy of the told capsule, from: the tick
it locks }`. A copy, because the role writes the hazard's shape anew on each tick of the flight
(`flownPart`); the mark is what was printed and does not move. No `tellAt` is added (not asked; the scene
takes the first tick it saw the hazard, which is the same tick).
NOT TURNED, with the why: a piece of a bent bolt (one bent on a mirror of Sun-Mirror Flank, for one) keeps no mark. Its
picture is the scene's path of the pieces (types.ts, Hazard.pieceOf), which the painter rounds already by
his own word of 6:58 PM MT ("my paint rounds a lane that names no footprint and carries a boltPath only");
a mark on each piece would print each piece's own round ends at the joints. Held by test 2.
The comment of `marksman.ts` that said "It carries no box in a mark" is kept (it is true: the mark is a
capsule) and now names `boltMark`.

### What the test holds (`tests/sim/boss/bolt-line-mark.test.ts`, 4 tests, the roles' fixture, every land and form with the built signatures)

1. The Marksman: every bolt that is one line carries, from the first tick it is seen in its tell, a mark of
   a kind whose term of the data has the shape `line`; the mark's shape equals the told capsule and is not
   the hazard's own object; plain data; `from` no later than that tick; the same mark through tell, flight
   and after its strike, while the shape that hurts moved; no hazard strays (shotStrays, pieceStrays,
   frontStrays, sweepStrays) on any tick.
2. A piece of a bent bolt carries no mark, and bent bolts flew in a land of each form.
3. The Runner: every knife of a Knife Flick, the same as 1 (the rider kept behind it so that it flicks).
The kind is not typed in the test: it is read from the data's terms and the contract's list.
CHANGED BEFORE THE RED COMMIT (so the red and the green are of the same test): the Runner's ride (a still
rider met no flick), the reading of a line the role keeps no more (the clause "read spent" could not be met
by the role's list alone). Test 2 is red in the red commit by the straight lines its ride reads beside the
pieces, not by the pieces.

### MEASURED

Head cd57a81340614ba711e37f40b41fd511ad56a76f (the code; this record's commit adds this section alone),
tree clean before and after, niced (nice -n 15), 11:16:36 to 11:46:04 PM MT; no run of node beside it
(beside it I read files and `git log`, and wrote this record's draft outside the tree):
- `npx tsc --noEmit -p .`: exit 0, no line.
- `npx vitest run tests/sim/boss tests/sim/contract tests/scenes/level tests/sound`, with the 19 files of
  `tests/world/marks` that name a Marksman, a Bolt line, a shot or a square end, six of
  `tests/sim/integration` (stored-rides, run-away, run-every-tick, mirrors-ride, barrier-no-end,
  carry-ride), `tests/app/slots-under.test.ts` and `tests/tools/skips.test.ts`: exit 0; 688 files (683
  passed, 5 skipped); 8986 tests (8892 passed, 0 failed, 84 skipped, 10 todo); 1722.00 s.
- `node tools/skips.mjs --check`: exit 0 (none added, none taken away).
- `npm run build`: exit 0 (dist 1008 files; removed after).
- Free disk after: 6,083 MB.
BEFORE IT, a shorter run of 71 files that name these things (11:08:41 to 11:15:54 PM MT, on the tree of the
cure before its commit): 67 passed, 1 skipped, 3 FAILED, 10 tests, every one "ENOENT ...
assets-src/body-la1-brigand-quarrelmaster/layers/body.png": `tests/world/bodies/big/quarrelmaster.test.ts`,
`crank-wind.test.ts`, `crank-down.test.ts` read painted pictures of `assets-src/`, which my sparse clone
does not hold (it holds the json alone). Not a fault of the tree, and not measured by me: the bodies'
builder's files, left out of the run above and named below.

### What moves, and what I could not measure

- A hazard of these two kinds gains the key `mark`; so a state that holds one hashes otherwise than before
  (STATED: the hash is of the state whole). A stored ride with a Marksman's bolt of one line or a Runner's
  knife standing at a checkpoint moves. UNKNOWN which: every stored ride on this tree is of another data
  set and is skipped by name, so none could be played. The lead's ruling (ld3n): the rides are stored anew
  in the round after B2; this sha rides that round if whole before it is ordered.
- `src/data/MANIFEST.json`: not touched.
- Nothing of what hurts moves: the shape, the ticks, the group, `once`, the raw are as they were (the diff
  adds one key at two `addHazard` calls).

### PICKS (none opens a comment's sentence in src; said here)

- The mark's shape is the told capsule (wall to wall, as wide as the card), not a box: LR490 (12) 2 rounds
  the track's ends, and the contract's capsule is that shape. To undo: `boltMark`.
- `from` is the tick the line locks (the plan: "shown whole from the first frame of the tell"), also for a
  bolt whose flight is delayed by a signature (it is told from the lock).
- No mark on a piece of a bent bolt (above).

### NOT DONE, NOT RUN

- NOT RUN: the whole `npm test` (T51); `tests/world` but the 19 files named (the three of
  `tests/world/bodies/big` above cannot run in my clone; the status files of `tests/world/marks` read
  `assets-src/` too); `tests/app` but one file; `tests/bots`, `tests/capture`; the other real-loop rides of
  `tests/sim/integration`.
- NOT DONE: no picture was made or looked at (the land order: no painting, no generated picture; the look
  is the marks' painter's). `tellAt` is not written on these hazards.
- A slip: the first shape of test 3 rode a still rider and met no Knife Flick, and test 1 asked a spent
  line of the role's own list; both mended before the red commit, which is of the test as it stands.

### WHAT A PLAYER SEES

- A straight bolt of a Marksman (the Fan Volley, the Tracking Burst, the stronger form's fan of ten lines) and
  a knife of the Runner's Knife Flick: the track on the ground has round ends from the first frame of its
  tell, as every other Bolt line of the game has, in the place of the square ends of a lane that names no
  footprint; and the track stays on the ground under the shot while it flies (before, the ground went with
  the tell's end and the shot flew alone), as the elites' shots do. STATED from the scene's and the
  painter's code (READ) and their tests that passed; I looked at no picture.
- A bent bolt: as before.
- Nothing of when a bolt hurts, where, or how much changes.

## J2: THE ROWS THAT WAIT ON NOTHING, PIECE 1 (the lead's ld3l of 10:00 PM MT, Dec 9, 2026; rule 24; written 11:02 PM MT)

Line `agent/boss-2-rows`, one line of commits over ef37a44daa0fd3f93ba1cbafdd466955e397543f (the Warlord's
seam `guardAt`, TAKEN for B2; it sits over the boss builder's round B head fac5da5b, so the two boss land
files touched here, `marksman-la7.ts` and `runner-la2.ts`, are edited with his head merged under). No main
was merged under: none was named.

### What it holds, a line a thing

| Commit | Row | What |
| --- | --- | --- |
| 726ff0a57f | O1979 | the failing test alone: Follow Her Through reads a mark with a hole whole (`tests/sim/boss/marksman-la7.test.ts`) |
| 851c6f65ef | O1979 | `marksman-la7.ts` `marked()` tests the hole by the contract's `isHoled` and `touchesHoled`; the other three readers of `wholeOf` (`skylord.ts`, `runner-la2.ts`, `bombardier.ts`) keep it, each with its why in a comment |
| 88b63c1009 | O1986 | `tests/sim/boss/barrier-id-real-field.test.ts`, 8 tests more on the real field (13 in the file) |
| b84813d274 | O621 | `tests/sim/boss/warlord-la8-place-ride.test.ts`, 2 tests on the real loop |
| 1514d5a341 | O2473 | the failing test alone: `tests/sim/boss/open-stretch-roles.test.ts` |
| 74c98804eb | O2473 | `role.ts`: a role's `bossOpen` is the call's, once a change of a call |

### The twenty rows of OWED rev 227, part 2.1 (each said to the keeper in one line, 10:06 PM MT)

Done before and said so: O415, O426, O734, O1136, O1810, O1973. Decided inside my piece: O417, O1091, O1441
(the two todos stay, each on a thing that is not mine), O1840 (no fault of the rules: the turned mount is the
look of `src/world/bodies/big/fox.ts`, the bodies' builder's; the bars are the scene's). Stale: O703 (for my
roles; what is left of B668 is Land 8's), O790 (what is left is O2045), O1585. Not mine: O519 (the bodies'
builder with the marks' painter), O1644 (a look, the lead's row). Unchanged: O1987. The reasons of each
stand in that mail, which the keeper lays in his rev 231; they are not written again here from memory.
OPEN AND MINE, taken in this order: O1979, O1986, O621, then O2442 (piece 2, below this piece when it is
whole). Found on the way and mine by the boss builder's mail of 10:21 PM MT: O2473's half in the roles.
O2508 (the six skipped stored rides of `runner-wall-what` and `skylord-block-what`): both are
`it.skipIf(!ofThisDataSet(s.file))`, a matter of the stored rides alone, each with its row in
`tests/tools/skips.list.ts`; nothing of mine to build (said to the keeper, 10:44 PM MT).

### O1979: the four readers of `wholeOf` in the roles' files

A shape with a hole (`HazardShape`) is read by a role either as its whole (`wholeOf`: the hole filled) or
by the hole (`isHoled`, `touchesHoled`). Weighed one by one:
- `marksman-la7.ts`, `marked()` (Follow Her Through, the card's "Never": no arch through a mark): TURNED.
  A footprint that lies wholly in the hole of a mark is not in the mark, and the arches stopped there for
  nothing. Failing test first (726ff0a57f: 1 failed, 46 passed, 10:08 PM MT); after the turn 47 passed.
- `skylord.ts` (the second lane's way-out check): KEPT. The hazard is the role's own second lane, read
  back by its id, and nothing lays a lane with a hole: the word narrows the type and fills nothing; were
  one ever laid, the fill is wrong toward the lane's cancelling only.
- `bombardier.ts` (`clearWith`): KEPT. The frame's check takes whole shapes alone and Frame takes no new
  door; filled, the check may answer false where a way stood: wrong toward raising no solid only, never
  toward a solid that boxes the knight in.
- `runner-la2.ts` (the gap's reach): KEPT. The reach is a bound and no touch (each hazard taken as the
  circle that holds it whole), so a hole changes nothing read there; wrong toward no gap only.
  Each of the three carries its why in a comment that opens "WHY".
The one maker of a holed hazard in the game today is the Breaker's Quake with a lee (`index.ts`,
quakeMark; READ), and no fight holds a Breaker beside one of these four, so no ride moves (STATED).
The card lines `marksman-la7.ts` names read one above the card on main today (its "l.85" is l.84; the
strip's "first frame" is l.56): written in the comment, not mended across the file.

### O1986: the real field (13 passed of 13 in the whole measure below; the figures are its prints there)

`ride(role, land, plan, strong)` of the file now takes a fall of the knight (`fallAfter`, a Revive bought,
his health written to nothing once: the test's own hand, no number of the game) and reads what stood at
the fall and at the rise. What the rides printed (the test's own prints, held by its clauses):
- LA2.1 the Huntmistress: fell tick 943 with 2 stakes standing, rose 945 with 0.
- LA3.3 the Colossus: fell 4846, rose 4848 with the disk standing; the lip neither shown nor reached; the
  disk's own time ends tick 5085 and it is first seen gone on 5085.
- LA8.3 the Titan: a drum pushed tick 642 broke on the Titan on 686; staggered (pose `drumStagger`) and
  open 108 ticks, 686 to 793, the card's count read from the data.
- The stronger forms to their death: LA3.7 felled 6578; LA7.7 two stones raised, at most 1 standing,
  felled 11485; LA8.8 felled 2564; LA2.6 felled 327; LA4.7 felled 302; nothing stood at any death.
CONTROLS, by the commit's own message (STATED here: which lines they were is not kept in a file, and I do
not write them from memory): three, each a line of src changed and put back, and each of the three new
kinds of test was seen red by one. No file of src is touched by the commit.

### O621: the Hierarch's own fight with the place of its standard (2 passed of 2 in the whole measure below; the figures are its prints there)

LA8.1: the place kept the same through the fight; the walk to it 180 ticks, its longest stride one Slow
stride, no mark, no opening and no attack on a tick of it; then the tell from the place; 3432 ticks of rest
all on the place; the banner planted 11640 ticks, on the place. LA8.7 (stronger): walk 237, rest 2409,
planted 7521. CONTROLS, by the commit's own message (STATED here, the lines not kept): two, each a line
of src changed and put back, and both tests were seen red. No file of src is touched by the commit.

### O2473: one stretch of open, one `bossOpen` true and one false, in the five roles

THE FINDING (a probe test of mine, deleted after its run; then held by the test): a role's `setOpen` sent
the event at each change, so a close and an opening on one tick said false and true on that tick. Two
shapes: a signature's stand whose opening ends where the loop's own begins (the Bombardier of LA6 in all
five stances, its stronger form in LA3 and LA5, the Marksman of LA8 in both forms), and the Runner's
opening after an opening (LA3, LA6, LA3 stronger, the rider beside it). The Skylord and the Warlord: none
in these rides.
THE CURE, decided inside my piece (`role.ts` is mine; the boss builder cured the frame's half site by site
in `index.ts` at his e90e1f8764): ONE place. `setOpen` writes `fight.open` and `fight.openUntil` and sends
nothing; `stamped`, through which the frame makes every call of a role (begin, move, entry, rest, hit,
died), sends one `bossOpen` as the call ends where `fight.open` is not what it was as the call began. WHY
not site by site: there are 40 calls of `setOpen` in the five roles and `beat.ts`, and a land's signature
makes more through the seams; a cure at each close has to know what the next call will open. No state is
added, so no hash of a state moves; what moves is the place of the event among the events of its tick (it
is now the last word of the role's call) and the two events that are no more sent.
READ before it: the roles call three doors of the frame (`wayOut`, `raw`, `helper`), none of which opens
or closes; the frame's own `setOpen` (`index.ts`: `leave`, `die`, the fight's end) is called outside a
role's call, so nothing is said twice. Every role of the kit is made through `stamped`; no test makes
`beats` bare.
RED FIRST 1514d5a341, MEASURED alone 10:39:16 to 10:39:31 PM MT: 4 failed, 2 passed of 6. AFTER
74c98804eb, 10:41 PM MT: 6 passed. The clause that the reading is not empty was widened in the cure's
commit (a phase begun anew under the same word counts: the Runner's opening after an opening changes no
word); said here as a change of a test after its red.
STATED, not held by a test of mine: the sound asks the open cue once there now (`src/sound/signals.ts`
asks it at each true; READ). The real loop's rides of these fights were not ridden for it by me.

### MEASURED on the code of this piece

THE WHOLE of this piece's code, head 74c98804eba110f362781f3bb0be8310a8c82ae5, tree clean before and
after, niced (nice -n 15), 10:43:24 to 11:01:30 PM MT; no run of node beside it (beside it I read files,
`git log` and `git show` with GIT_NO_LAZY_FETCH=1, and wrote this record's draft outside the tree):
- `npx tsc --noEmit -p .`: exit 0, no line.
- `npx vitest run tests/sim/boss tests/sound tests/sim/integration/stored-rides.test.ts
  tests/sim/integration/run-away.test.ts tests/sim/integration/run-every-tick.test.ts
  tests/tools/skips.test.ts`: exit 0; 339 files (334 passed, 5 skipped); 5685 tests (5594 passed, 0
  failed, 81 skipped, 10 todo); 1032.50 s.
- `node tools/skips.mjs --check`: exit 0 (139 places, 139 rows; none added, none taken away).
- `npm run build`: exit 0 (dist 1008 files; removed after).
- Free disk after: 6,098 MB.
This record's commit adds this file's section alone over that head.

### PICKS (none new of the game)

Of tests alone: the knight's fall is written by the test (his health to nothing once, a Revive bought);
`STONES_STRONG` (the stronger Colossus of LA7 is waited on for two stones: the third never came inside the
guard's steps against the kiter); the knight keeps to the ring's middle where no drum lies (a drum laid at
the wall has no far side); the five stances and three loops of `open-stretch-roles`. No comment of src
opens a sentence with the word; `tools/picks.mjs --check` is red on every branch by its own word (it names
the branch's picks against main's file) and, run on this head at 11:02 PM MT (exit 1), names 12 picks in the code and not in the file:
11 of `src/sim/boss/index.ts` and `warlord.ts` l.203, all of the base ef37a44d and none of this piece.

### Stored rides and MANIFEST

`src/data/MANIFEST.json`: not touched (`git diff --stat ef37a44d..HEAD`: 9 files, none of `src/data`). The
stored rides: no file of `replays/` or `judged/` touched; no state gains or loses a key by this piece
(READ); on this tree every stored ride is of another data set and is skipped by name, so "not moved" is
STATED, not measured by a play.

### NOT DONE, NOT RUN

- O2442 (the Marksman's and the Runner's Bolt lines name no footprint): piece 2, over this one.
- The whole `npm test` (T51: no owner runs it), `tests/scenes`, `tests/world`, `tests/app`, `tests/bots`,
  the real-loop rides of `tests/sim/integration` but the three named above.
- The rows that wait on the main after B2 (D4 O2447, D5 O2432, the trails as grounds O2238, the Land 3
  record): untouched.

### SLIPS

- The drum's stagger was not proven by the first shape of its test: the Smash's own recovery kept the
  Titan open and the test green with the stagger struck out. Caught by the control; the pose is counted now.
- The first measure of this piece (10:21:57 to 10:35:23 PM MT, on b84813d274: tsc 0; 313 files, 5195
  tests, 0 failed; build 0) was begun before the boss builder's mail of 10:21 PM MT was read; the cure of
  O2473 came after it, so it is the measure of that commit alone and the piece was measured again.
- A mail to the team of Land 5 (D5 has no sha of mine: "none") was stamped 10:50 PM MT with no clock read;
  the clock read after it said 10:54:19 PM MT.
- The red commit of O2473 held a clause (the reading is not empty) that could not turn green for the
  Runner as written; mended in the cure's commit and said there.

### WHAT A PLAYER SEES

- Where a boss's stand of its land's signature ends open and the loop's own opening begins on the same
  tick (the Bombardier of Land 6; its stronger form in Lands 3 and 5; the Marksman of Land 8), and where
  the Runner of Lands 3 and 6 stands open twice on end, the opening is told once, not twice: one open cue
  for one stretch. Nothing of what hurts, of what is open or of how long changes.
- Follow Her Through (Land 7's Marksman): nothing changes today; a mark with a hole never stands in that
  fight.
- The other rows are tests: nothing changes.

## J2: THE WARLORD'S SEAM `guardAt`: a land's signature names who steps out at a mark of a Call to Arms (asked by the team of Land 4, 5:21 PM MT, Dec 9, 2026; the keeper's row O2379; written 5:35 PM MT)

Branch `agent/boss-2-warlord-guards`, over my head e48cc4a845ef75b0b3b277e11fb026d4bf3e1970 (the call's two
seams below, taken for B2), which stands over the boss builder's round-B head
fac5da5b155386e23b836b4d04047dfb832df95d (no rebase). Two files: src/sim/boss/warlord.ts and
tests/sim/boss/warlord-guard-at.test.ts, and this report.

WHY. Land 4's card (game-plan/boss-cards/LA4-scorched-wastes.md l.148: "two linked Jackal Outriders and up
to two regular guards"; l.157: "Each arm delivers one named Jackal Outrider ... plus one regular guard")
names who comes by each arm of the Sand-Khan's Summons. His failing test is
tests/lands/la4/sandkhan-outriders.test.ts on his head da4864a22a350973c6735030193c1a0bdda739b9. The role's
call (callGuards) chose every guard by the kit's order alone (ENEMIES-bosses.md l.105): a land could lay
the marks (`marksOf`) and could not say who comes at them. No `if` of a land is taken here: only the seam.

THE SEAM (WarlordSeams, optional):
- `guardAt(state, ctx, fight, body, mark, nth): string | null`: asked at the strike of a Call to Arms, on
  the tick its guards step in, once for each entry mark of the call in the marks' order (the kit's, or the
  land's by `marksOf`, less those left out for the rider's clearance) while the cap leaves room (l.107).
  `mark` is the mark's place as the bag holds it; `nth` its number among those marks, from nought. The
  answer is the roster's word of a behaviour: that body is born at the mark by the frame's own door
  (Frame.helper; no new door of Frame) and stands in the bag as `{ id, kind }` under the word named. Null
  at a mark, or no seam: the kit's rule at that mark, which counts the guards the land named among those
  it has.

THE TEST, red first (329e66cea5; the cure 6d6f83a6df, which adds the sixth case). Red before the cure,
MEASURED alone at 5:34 PM with warlord.ts of e48cc4a8 in the tree's place and then put back: 6 failed, 1
passed (the seventh: the kit alone); with the cure, 7 of 7 at the same minute. STATED: tsc red on the
door's name before the cure (seen at 5:26 PM, not run again). The seven: asked on the tick the guards step in, once a mark in the marks'
order, with the mark and its number; null at every mark leaves the kit's guards at the kit's marks; the
behaviour named steps out at its mark and stands in the bag under that word, and a mark answered null takes
the kit's rule, which counts the named guards; a named kind is not held to the kit's even share, the cap
holds, and with no room the seam is not asked; a named kind the land has no body of leaves its mark empty;
the marks a land lays by `marksOf` are asked in the order laid, and where the cap is short the last of them
go without; a signature that answers no `guardAt` rides as the kit alone (the same asks of the frame on the
same ticks).

MEASURED, alone (`pgrep` 0 before; niced), 5:27:01 to 5:33:36 PM MT, on the tree of 6d6f83a6df (this sha
less this report):
- `npx vitest run` of the 58 test files of tests/sim/boss that name the Warlord (60 files name him; two are
  helpers, not tests): exit 0; 57 files passed, 1 skipped; 1121 tests: 1103 passed, 0 failed, 14 skipped,
  4 todo; 361.44 s. The new file among them: 7 of 7.
- `npx tsc --noEmit -p .`: exit 0, 0 lines.
- `node tools/skips.mjs --check`: exit 0 (139 rows; none added, none taken).
- `npm run build`: exit 0, "dist/ holds 1008 files, 156943376 bytes".
- NOT RUN: the whole `npm test` (T51); the other files of tests/sim/boss; any ride; any test of
  tests/lands/ (Land 4's test stands on his own head and is not on this one).
- STATED, not measured: no stored ride and no MANIFEST moves (no signature of the tree answers `guardAt`,
  and the seventh case holds that such a fight asks the frame as before; no data file is touched).
- Free disk: 6241 MB at 5:33 PM.

PICKS:
1. (LA4-scorched-wastes.md l.157) A kind named that cannot be born at its mark (the land has no body of
   it, or the frame gives none there) leaves the mark empty; the kit's rule does not fill it. Reason: the
   card names who comes by each arm and no other body in his place. To undo: fall through to the rule in
   callGuards.
2. (ENEMIES-bosses.md l.105) A kind the land names is not held to the kit's even share of the cap
   (`perGuard`). Reason: l.105's "two each" is the rule "where a land card does not name a boss's helpers";
   the cap of l.107 still holds. To undo: one test of the count before the birth in callGuards.
3. The branch's name is mine (no line names one).

WHAT A PLAYER SEES: nothing new at this sha (no land answers the seam). With Land 4's cure in
warlord-la4.ts over it, both Outriders of the Sand-Khan's Summons are Jackal Raiders, one by each arm, each
with a regular guard, within the cap.

OWED AFTER: Land 4's cure, his mark D4 and its row (O2379) out in his own sha.

## J2: THE CALL'S TWO SEAMS: a signature may move the marks of a call of helpers and is told each helper born (asked by the team of Land 8, 4:10 PM MT, Dec 9, 2026; written 4:41 PM MT)

Branch `agent/boss-2-helper-seam`, over the boss builder's round-B head
fac5da5b155386e23b836b4d04047dfb832df95d (the lead's guard of 2:01 PM: his head under mine before an edit of
a boss file; no rebase). Two files: src/sim/boss/bombardier.ts and tests/sim/boss/bombardier-calls.test.ts,
and this report.

WHY. Land 8's card (game-plan/boss-cards/LA8-dawnreach-terrace.md l.117) sets the Smoke-Chain Bearer's
called Acolytes on a file; his failing test is tests/lands/la8/helper-files-ride.test.ts on his head
d2d8b6068b78089a37175ae148a73376645eb3e6. The role's call (callHelpers) asked nobody: the marks were the
kit's points of the ring wall and a helper born had no word in its bag. No `if` of a land is taken here:
only the seam.

THE SEAM (BombardierSeams, both optional):
- `calls(state, ctx, fight, body, behaviour, marks, room): Vec[] | null`: asked at each call of helpers (the
  loop's own, ENEMIES-bosses.md l.362, and a beat's own at its places), before any is born and only where
  the cap leaves room (l.107). The answer's marks stand in the place of the kit's, in their order; one
  helper a mark; never more born than the room; null leaves the kit's. The frame still moves a mark the
  rider stands too near (l.108; role.ts, Frame.helper): no new door of Frame.
- `called(state, ctx, fight, body, helper, nth): void`: told each helper born of the call, on the tick of
  its birth, `nth` from 0 among those born of that call (a mark the frame gave no body for takes none). The
  signature may write in the helper's own bag there.

THE TEST, red first (8051ccca30, then 1aedfb2d04 where its third and fifth cases were laid again: the third
had named places of its own that a blast of the loop could empty before the count). Red before the cure,
MEASURED beside other work: 7 of 8 failed, 1 passed (the eighth: the kit alone). The eight: asked before
any is born with the kit's behaviour, marks and room; the answer's marks stand in their order; never more
born than the room, and with the cap full nobody is asked; null leaves the kit's; told each born on its
tick with its number, and the bag written there stands; a mark with no body takes no number; a beat's call
is asked and told the same way; a signature that answers neither rides as the kit alone (the same helpers,
marks, ticks and bag of the fight).

MEASURED, alone (`pgrep` 0 before; niced), 4:36:26 to 4:40:07 PM MT, on the tree of this sha less this
report:
- `npx vitest run` of the 43 files of tests/sim/boss that name the Bombardier: exit 0; 42 files passed, 1
  skipped; 885 tests: 877 passed, 0 failed, 6 skipped, 2 todo; 182.28 s.
- `npx tsc --noEmit -p .`: exit 0, 0 lines.
- `npm run build`: exit 0, "dist/ holds 1008 files, 156943199 bytes".
- `node tools/skips.mjs --check`, 4:40 PM: exit 0 (139 rows; none added, none taken).
- NOT RUN: the whole `npm test` (T51); the other 172 files of tests/sim/boss alone (a run of the whole
  folder beside two other runs of mine was stopped at 20 files with no red and is thrown away); any ride.
- STATED, not measured: no stored ride and no MANIFEST moves (no signature of the tree answers either seam,
  and the eighth case holds that such a fight rides as before; no data file is touched).
- Free disk: 6109 MB at 4:40 PM.

PICKS: (1) the branch's name is mine (no line names one). (2) `calls` is asked only where the cap leaves
room (l.107): a call that can bear nobody is nothing to a signature. (3) `nth` counts the helpers born, not
the marks (l.108: a mark may bear nobody). To undo each: the one line of callHelpers.

## J2b: THE OPEN ROWS OF ROWS 2 AND 3 (kept by name; the lead's word of Dec 6, 2026, 2:12 AM MT; written 2:13 AM MT)

Signed J2b. A row here is open until a sha closes it; the block that closes it names the row.

- **CLOSED (6c71b4e6, the block below): A GROUND LAID LIVE AT ONCE AND SENT AS A SHOT** (row 2's pick 5). A
  travelling mark of ground whose life begins on the tick it is laid is laid there as the first piece of
  its lane, live, a shot with its mouth and nought; a roll the same, its leading band. The pick is gone.
- **CLOSED AS MEASURED (13ed57d0, the block below): GROUND THAT STAYS, LAID WITH A TELL OF NO LENGTH.** No
  built ground is laid so: the six grounds laid with a tell have 54 ticks of it or more without the first
  loop's extra, and the two laid with none are `told`, live at once. The PICK in `layGround` stands, with no
  caller; `tests/sim/boss/beat-ground-tell.test.ts` turns red for the first signature that lays such ground.
- **CLOSED (c2ba9348, the block below): THE MERGE FOR T51** (the lead's order of 2:12 AM MT, his landing mail
  of 3:29 AM MT). Origin main 06f459f6 (T50 landed) is merged into `agent/boss-2b`, clean, no conflict; the
  folder, the quick list, tsc and the build are MEASURED on the merged head.
- **CLOSED (50ed728b, the block below): THE WARLORD'S CALL TO ARMS WRITES `BossFight.entryMarks`** (row 3's
  other part), over J2's row 4 eb0af9a3; red first in `tests/sim/boss/warlord-entry-marks.test.ts` (177d65eb).
  A child for T51's second cut (the lead's mail of 4:58 AM MT); it is T52's if the cut does not take it.
- **CLOSED (8e10a27b, the block below): `entryMarksStray(fight, tick)`** (the contract's c365001c) is asked
  with the tick by `skylord-entry-marks.test.ts` and `beat-helpers-marks.test.ts`, on the merged head.
- **CLOSED ON THE SEAT'S SIDE (d3c43276, the block below): LAND 5's FLIERS COME WITH NO ENTRY MARK TOLD**
  (row 3's pick 2, MEASURED). Ruled by the lead at 2:19 AM MT; the beats have the word. OPEN FOR SIGNS A: the
  one line `marks: true` in `src/sim/boss/skylord-la5.ts` l.118, over the seat's sha, with their test.
- **OPEN: A ROLE WITH NO ENTRY POINTS OF ITS OWN** (`BeatHost.entryPoints`): the Bombardier, the Runner, the
  Marksman and the Warlord (its part, 50ed728b, built none: no red test asks it). A beat of theirs that asks `marks: true` with no `at`
  THROWS on its first tick (MEASURED, clause 6 of `beat-helpers-marks.test.ts`). No signature asks today
  (STATED, by a search of `src/sim/boss` for `helpers:`). The first caller names its places in `at`, or asks
  the seat for the role's `entryPoints`, red first.
- **OPEN, NARROWED BY READING (Dec 6, 2026, 9:07 AM MT, main fe55e8f6): A DEATH IN A BEAT'S TELL ON A ROLE OTHER
  THAN THE SKYLORD.** READ, `src/sim/boss/index.ts`: `die` calls the role's `died` (l.3526) and then
  `clearMade` (l.3532), which deletes `fight.entryMarks`, in the one call, on the tick of the death; `leave`
  (a Runner gone, l.3423) calls `clearMade` too. So by reading no key outlives that tick through the frame.
  TESTED through the frame for a giant's call alone (J's `entry-marks.test.ts`, "the giant's death in the
  call takes the key off on that tick"); NOT TESTED for a role's beat: no signature asks `marks` on these
  roles. What was written before this reading: such a death leaves the beat's key until the frame
  takes it off at the fight's end (`index.ts`, clearMade, J's 948f885c: in the tree since the merge
  c2ba9348, read at l.3380; that it clears a beat's key on these roles is NOT TESTED by the seat). The
  Skylord's `died` deletes it (MEASURED, clause 3); the Warlord's does since 50ed728b (clause 2 of its file); the other three roles
  have no `died` line for it and no caller. NOT TESTED on them. The first caller owes the red test.
- **CLOSED BY THE LEAD'S RULING OF 2:37 AM MT: LAND 5's RUNNER'S CUT LOOSE** (`src/sim/boss/runner-la5.ts`
  l.111, two Snow Stalkers by a beat with `at` and no `marks`): "they stay as they are, no mark: they were in
  sight in the traces and the 0.9 s release ring is their tell." Nothing built; the ruling stands in
  `role.ts` over `tellEntryMarks`.
- **CLOSED BY THE SAME RULING: THE BOMBARDIER'S LOOP-START HELPERS**: "no mark and no key: the plan names
  their way in" (ENEMIES-bosses.md l.362). Ruled in the lead's ledger at 2:21 AM MT, mailed at 2:37 AM MT.
  Nothing built; `role.ts` says the ruling where the pick stood (written 2:47 AM MT).

## J2: THE MUSTER LINE'S ROW HURTS WHERE ITS GUARDS STAND, FROM WALL TO WALL (card W4; ENEMIES-bosses.md l.522, l.524; the lead's ruling of Dec 8, 2026, 6:12 AM MT, (a) and (b) together; written 8:34 AM MT)

Branch `agent/boss-muster-row`. Begun over main `17fae1689f179d3a9914e6574024154ef6e00274` (round T58), as it
stood at 6:13 AM; main `c367cc5158ffb162fb0c11c1d3a884822a9460e4` (round T59, landed 7:23 AM) merged under it
in ONE sha by the lead's notice of 7:28 AM (the merge went of itself). Commits: `de482b79` the RED (the new
test alone), `cc8d523c` the cure and the two turned tests, `ee2af385463c48603b160cc4640c56864a2d4d90` the
merge, then this report alone. `src/data/MANIFEST.json` not moved. No ride stored.

**The fault (the scene builder's finding of that morning, his own measure: on 2,322 of 20,923 marching steps
of a ride of LA1.9 a guard touched no band).** Two picks of mine laid the guards and what hurts apart:
(1) the stand-in capsule was drawn in so that its round end touched the round wall from inside (the lead's
word of Dec 3 under BUILD-36, "cut at the wall"), so on its middle line the row ended short of the wall and
a guard that showed near the wall stood clear of it; (2) in the strike's first steps the row grew out of
the start wall, as deep as its front had gone, while its guards stood before it on the line they had formed
on. A player saw a guard of the row he could ride through unhurt.

**The ruling.** "(b) rowOf: the stand-in capsule's far tip on the wall on the row's middle line, at both
ends. THIS CHANGES MY WORD of 5:25 PM under BUILD-36 ...: as built it was wrong against l.522 ... BUILD-36
(one) stands as I read it: nothing hurts beyond the row where a body can stand, since inside the wall the
capsule lies inside the row's strip; hold that in a clause ... It stays named a STAND-IN; the true shape,
the strip cut by the round wall, is a row for the keeper, owed, not ordered. (a) rowReach: the row whole at
the start wall from the strike's first step, standing while its front would have come there, then marching;
the march's length and every later step as now."

**The red, MEASURED on `de482b79`, the file alone, 6:17:07 to 6:17:13 AM: 2 tests, 2 failed.**
`tests/sim/boss/warlord-muster-row.test.ts` (limits of its own: `FILE_MS` 120,000 for the sweep,
`REAL_RIDE_MS` 240,000 for the ride). Five clauses on every marching step: (1) every guard that shows has its
middle in the band of its side; (2) the guards stand on the band's middle line; (3) the band's far tip lies
on the round wall on its middle line; (4) no place of the band inside the ring lies outside the row's strip
(BUILD-36, one), and the strip is the row's by the test's own reckoning of the march; (5) the card's depth.

| Ride | Marching steps | Guards shown | (1) clear of their band, before / after | (2) off the middle line | (3) bands short of the wall | (4) places outside the strip | (5) short of the depth |
| --- | --- | --- | --- | --- | --- | --- | --- |
| the fixture's sweep, 11 Muster Lines, the aisle at nine places | 2,475 | 12,869 | 1,142 (the farthest 1.763 L) / 0 | 1,254 / 0 | 3,914 of 4,156 / 0 of 4,168 | 396 / 0 of 3,405,035 inside the ring | 302 of 3,723 / 0 of 3,796 |
| the real loop, LA1.9, seed 20261202, 3,588 steps, 4 Muster Lines | 900 | 4,380 | 325 (the farthest 1.763 L) / 0 | 352 / 0 | 1,592 of 1,688 / 0 of 1,695 | 144 / 0 of 1,383,067 | 123 of 1,546 / 0 of 1,582 |

(Before: the red's own print on `de482b79`. After: the same file on `cc8d523c`, alone, 6:19 AM. The 396 and
144 "outside the strip" before the cure are the first steps' band off the standing row's line, by clause 4's
reckoning; no place inside the ring lay outside a strip of the band's own.)

**The cure (`cc8d523c`, `src/sim/boss/warlord.ts`).**
- `rowReach`: the row's front is no nearer the start wall than the card's depth inside it; its back the
  card's depth behind. The mark's `back` is the same number on every step as before (READ: both give the
  start wall until the march's front has gone the card's depth).
- `rowOf`: `end` is the wall on the row's middle line; the capsule runs from the aisle's edge (no nearer than
  the other wall on that line) to `end`, its two round tips ON those lines. Less floor on the line than the
  row is deep: the disc from the aisle's edge to the wall on the line. No floor: a point without size, as
  before. The two PICKS of the function are written anew (the stand-in; the lead's ruling named; the true
  shape owed, not built; "To undo").
- The stale words at the file's head (the touch "waits for the reader of `harmlessAt`"): the reader has
  landed in `src/sim/rider/index.ts` (the cards and chests builder's note of Dec 7, 6:25 PM).
- What a player sees of the stand-in (STATED, my sum of 6:10 AM on the ring of 6 L): near the two walls the
  capsule's round end has corners up to 0.364 L beyond the round wall (MEASURED as the old W4 row's red:
  0.3638 L), where no body stands; the band's picture cut at the wall is the scene builder's, ordered of him.

**TESTS TURNED, none thrown away (named in the green commit).**
- `tests/sim/boss/lane-ends.test.ts`, "W4 Muster Line: ... nothing beyond the wall": red on the cure (0.364 L
  beyond), and it held the word the ruling changes. Now: the band's tips on its middle line lie no farther
  out than the wall on that line, and its two ends' middles lie inside the wall; the aisle, the points
  without size and the depth as before. BUILD-36 (one) is held place by place in the new file, clause 4.
- `tests/sim/boss/warlord.test.ts`, "marches the row from the wall behind the Warlord to the far wall at
  Run": it passed on the cure, but its own reckoning of the first steps was the growing row's. Now the row
  whole at the start wall (a), and one clause more: the row hurts on its middle line wherever that line lies
  inside the wall (b), asked on more steps than the old clause (`reached` above `stood`). Every clause kept.
- NOT turned, green as they stood: `warlord-muster-mark.test.ts`, `warlord-muster-figures.test.ts` (J2b's).

**THE SCENE'S TESTS, MEASURED on a scratch join** (the tree of `cc8d523c` with the scene builder's nine
changed files of `bd056f36609bea436dafcd04d1920efc088ed6c0` brought by `gh api`; nothing of it pushed, the
tree put back clean; 6:26 to 6:28 AM):
- `tests/scenes/level/muster-march.test.ts`: ONE clause red, l.223, "the side N's mark falls back" (first at
  LA1.9 tick 8420, side 59: -5.433419794 against -5.432908005). With that one line turned to a count (a
  probe, thrown away) the rest of the test passes; the count: 29 steps of 20,059 marching ticks (72,000
  steps, 180 sides), each by 0.000513 L, each on the first marching step after the row has stood, each on a
  side whose band is a disc. His fill begins at the back of what hurts; the role's mark does not move. On
  that one step the wall's chord grows faster than the row marches, so the disc's back goes back by that hair.
- His log's NOT HELD line on the join: of 99,022 guards on marching ticks 0 touch no band.
- `muster-band.test.ts` 11 passed, `seen-spent.test.ts` 5 passed, `tests/world/effects/muster.test.ts` 19 passed.
- Told him and the lead at 6:29 AM; my pick for his clause: a hair of one step's march, or the back read
  from the hazard's mark; his to choose. STALE WORDS not mine to turn: `src/world/effects/muster.ts` l.38,
  `src/world/effects/dev/muster.ts` l.21 and his test's head say the round end "touches the wall from inside".

**MEASURED on the merged sha `ee2af385`, one chain 7:32:57 to 8:31:01 AM, each alone, niced 15, nothing beside (the tree
clean; I read and polled alone).**

| What | Result | Times |
| --- | --- | --- |
| tsc (`npx tsc --noEmit -p .`) | exit 0 | 7:32:57 to 7:33:13 AM |
| boss folder (`npx vitest run tests/sim/boss`) | 302 files (297 passed, 5 skipped), 4,993 passed, 40 skipped, 10 todo, 0 failed | 7:33:13 to 7:45:50 AM |
| the readers of the row outside my folder, 15 files (scenes/level 9, world/effects/muster, rider 2, field 1, cards 1, capture/judged-set) | 15 passed, 220 passed, 0 failed | 7:45:50 to 7:46:31 AM |
| quick list (contract, integration, loop, sound, engine-math, no-clock, bots/replays, rider/walls-clip) | 213 files, 2,026 passed, 37 skipped, 4 todo, 0 failed | 7:46:31 to 8:07:30 AM |
| enemies (`npx vitest run tests/sim/enemies`) | 189 files, 5,758 passed, 1 skipped, 1 todo, 0 failed | 8:07:30 to 8:12:50 AM |
| build (`npm run build`) | exit 0; 997 files, 156,282,082 B (`dist` removed after) | 8:12:50 to 8:13:25 AM |
| replay (`node tools/replay.mjs`, plain) | 21 of 21 equal at every checkpoint and at the end | 8:13:25 to 8:31:01 AM |

**THE STORED RIDES: none moves.** MEASURED on `ee2af385` (the replay of the chain): 21 of 21
replays equal at every checkpoint and at the end (15 judged, 6 of the riders'); `judged/la1-10-all-seed-20261203-ipad.json`
191 of 191 checkpoints, end hash `01a5af3b760f5f23`; `judged/la1-5-none-seed-20261202-wide.json` (made anew
in T59) 107 of 107.
THE ONE SET OF FIGURES for that ride's Muster Line, on `ee2af385` (STATED, my probe through
`tools/lib/replay-run.mjs`, alone, 8:31 to 8:33 AM, not committed; a step is `state.run.gateTick` as the
boss's move reads it, a world tick `state.clock.tick`; step = tick + 508 through the whole of it): TOLD on
steps 19,206 to 19,289 (ticks 18,698 to 18,781; 84); it STRIKES (live, the row hurts) on steps 19,290 to
19,514 (ticks 18,782 to 19,006; 225), of which the row STANDS whole at the start wall on steps 19,290 to
19,311 (22) and MARCHES on steps 19,312 to 19,514 (203); spent on step 19,515. The knight's health is 150 on
every one of them: the row strikes him on none. This squares with the capture builder's figure (STATED by
him on main 17fae168: drawn on steps 19,206 to 19,514): his steps are the tell and the strike together; my
ticks of 7:31 AM (18,782 to 19,006) were the strike alone, in world ticks.
On `cc8d523c` (over 17fae168) the same: 21 of 21 equal, `judged/la1-10-all-seed-20261203-ipad.json` 191 of
191 checkpoints, end hash `01a5af3b760f5f23`. WHY the one stored ride with a stronger Warlord does not move
(STATED, a probe of mine through `tools/lib/replay-run.mjs`, not committed; the checkpoints READ in the
file): it shows ONE Muster Line, told on ticks 18,698 to 18,781 and marching on ticks 18,782 to 19,006; its
checkpoints stand at ticks 18,600 and 19,200 (then the boss's death at 19,249), none on a marching tick, and
the knight is struck no otherwise by the row, so the state meets again. So the capture builder has nothing
to make anew for this sha (the mapper's O2046).

**Before the merge, MEASURED on `cc8d523c` (over 17fae168), one chain 6:29:31 to 7:27:26 AM, each alone,
niced 15:** tsc 0; boss folder 301 files (296 passed, 5 skipped), 4,990 passed, 40 skipped, 10 todo; the
readers' list 15 files, 220 passed; quick list 207 files, 1,962 passed, 37 skipped, 4 todo; enemies 187
files, 5,658 passed, 1 skipped, 1 todo; build 996 files, 158,163,873 B; replay 21 of 21.

**PICKS (2, both written anew in place, `src/sim/boss/warlord.ts`, `rowOf`; no new one).** The row's end at
the gap, round and on the aisle's edge (l.524); the STAND-IN capsule, now with its far tip on the wall on the
row's middle line (l.522, l.524; the lead's ruling of 6:12 AM). The PICK of the guards' line in `figuresOf`
has one sentence more (what hurts stands there with them). `work/PICKS.md` not written.

**NOT RUN:** the whole `npm test` (the lead's rule: no owner runs it before handing in); the scene's tests on
the merged sha (the scratch join was on `cc8d523c`); no picture was made or looked at.
**NOT DONE, owed and not ordered:** the row's true shape, its strip cut by the round wall (the keeper's
shape; the mapper's O2045). Waiting on nothing, not in this sha: O1973, O1979, O1986, O1987; O1988 waits on
the boss builder's way-out code.
**Disk:** 1,474 MB free at 8:33 AM (1,718 before the fetch and the merge of main c367cc51, which cost 238 MB together; nothing removed). No new clone or tree.

## J2: THE SIGN OF A BARRIER'S ID: in five signatures none is no number; five tests on the REAL field, red first (the lead's order of Dec 7, 2026, 1:43 PM MT, his words of 1:47 and 2:13 PM; written 3:32 PM MT)

Branch `agent/boss-sign`, over the landed main `d84a114ef638213131950148c2f37b699f84ab89` (round T57).
Commits: `5a37e9ad` the RED (the new test alone, over `e12425d6`), `276ed3db` the cure,
`a6fd265066bb332c71a4b85d9213a3063af254ac` main merged under (no conflict; main differs from `e12425d6` by
`work/PICKS.md` alone, READ by `git diff --name-status`), then this report alone. Nothing of J2's other work
(agent/boss-2) is under it. `src/data/MANIFEST.json` not moved.

**The fault (the contract builder's finding).** The real field's barrier ids fall from minus one
(`src/sim/field/barriers.ts`, `nextId`); the stub of the boss tests counted up from one. Five signatures
held minus one for "none" and read the sign (`solid >= 0`, `solid < 0`), so on the real field every such read
said none.

**The red, MEASURED on `5a37e9ad`, the file alone, 1:57:00 to 1:57:08 PM: 1 file failed, 5 of 5 tests failed.**
`tests/sim/boss/barrier-id-real-field.test.ts`: the real loop, `buildModules()` and no stub, the bed's kiter
kept alive, the boss felled through `BossModule.damage`; the fights found in the data by role and land; seed
`BED_SEEDS[0]`; the file's limit `REAL_RIDE_MS` = 240,000 ms.

| Signature (level) | What a player saw before (the red's own print) | After the cure (MEASURED, the same file) |
| --- | --- | --- |
| LA3 Bellside Sinkhole (LA3.3) | the disk -1 stood at the end of the step the Colossus was felled in | 0 stand |
| LA7 Standing Stone (LA7.2) | three stones stood at once (-1, -2, -3), all three after its death | three planted, the most at once 1, 0 after its death |
| LA8 Loose Drum (LA8.3) | the knight rode into the drum's side and none rolled; seven lay in the ride | the drum -1 rolled on the knight's push; a lying drum is off at the Titan's death |
| LA2 Thorn Stakes (LA2.1) | the two stakes stood at the end of the step the Huntmistress was felled in | 0 stand |
| LA4 Sun-Mirror Flank (LA4.3) | no shot was bent on a mirror in the whole ride | a shot bent (STATED: 46 in a whole ride of 1:56 PM, before the test was made to stop at the first); 0 mirrors after his death |

**The cure (`276ed3db`).** `solid?: number`, the key absent with none, as `skylord.ts` holds it; the state
stays plain data. `breaker-la3.ts` (the type, `none()`, the raise, `over`); `breaker-la7.ts` (the type,
`none()`, `hauled`, the planting, the tell, the lee's shelter, the solids told to the frame);
`breaker-la8.ts` (`Drum.solid`, the push lowers by the barrier's own id, `struck` no longer reads the id's
sign, the lying drums told, `over`); `marksman-la2.ts` (`Stake.solid`, the sprouts, the raise, the end);
`marksman-la4.ts` (`Mirror.solid`, the raise, `bent`, the end).

**Boss tests turned** (each off the stub's sign or the minus one for none and on to "no number"; no check
taken away): `breaker-la7.test.ts` nine lines (four `toBe(-1)` to `toBeUndefined()`, three `solid = -1` to
`delete`, two bags without the key); `breaker-la8.test.ts` four (one `toBe(-1)`, two pushed drums without the
key, one `toBeGreaterThanOrEqual(0)` to `toBeDefined()`); `marksman-la4.test.ts` two (l.211 `id >= 0` to
`id !== undefined`; the mirrors after his end hold no key); `marksman-la2.test.ts` one (the stakes after her
end hold no key).

**Other reads of a sign, or of minus one as none, in `src/sim/boss` (READ; named, NOT cured: not of the five).**
- `bombardier-la5.ts` l.176 holds `-1` where the field has no `raise`, and l.208 lowers every spike's id
  unread. The real field always answers a number, so the minus one is never held there. PICK of mine if
  asked: the absent key, as the five.
- `lords/frame.ts` l.903 `BODY_AS_SOLID = -1`, with the comment "a prop's is 0 or more": the same number as
  the real field's first barrier. READ: nothing in the file reads that id back (the name stands on two lines).
- `index.ts` (J's; he said it to me at 2:04 PM and cures it on his branch): `own.roundOf` holds `-1` for
  none and is compared with a solid's id; `BODY_AS_SOLID`, `RAISED_AS_SOLID`, `KNIGHT_AS_SOLID` are -1, -2, -3
  (l.958 to l.965).
- SOUND by my read: every other `-1` for none and `< 0` read of the folder is of a hazard's id or an enemy's
  id (both count up from 1, `src/sim/contract/state.ts` l.349), of a tick, of a loop or of an index:
  `breaker-la7.ts` `mark`, `breaker-la8.ts` `brokeAt`, `marksman-la4.ts` `offered`, `bombardier.ts` `roll.id`,
  `bombardier-la8.ts` `haul.id`, `warlord.ts` `standard` and `clapper`, `lords/frame.ts` `reserved`,
  `skylord.ts` l.345 (a block's own number) and its `hazard`, `preview`, `stop`, `secondStop`.

**MEASURED on `a6fd2650` (this report's parent; the report adds this file alone), each alone, niced 15, one
after another in one chain, nothing beside it on the machine; I polled the logs and wrote nothing.**

| What | From, to (PM MT, Dec 7) | Result |
| --- | --- | --- |
| `npx tsc --noEmit -p .` | 2:21:48 to 2:22:02 | exit 0 |
| `npx vitest run tests/sim/boss` | 2:22:02 to 2:31:42 | exit 0; 295 files: 290 passed, 5 skipped; 4,891 tests passed, 40 skipped, 12 todo |
| the quick list (contract, integration, loop, sound, engine-math, no-clock, bots/replays, rider/walls-clip) | 2:31:42 to 2:53:21 | exit 0; 205 files passed; 1,954 passed, 37 skipped, 4 todo |
| `npx vitest run tests/sim/enemies` | 2:53:21 to 2:57:40 | exit 0; 185 files passed; 5,634 passed, 1 skipped, 1 todo |
| `npm run build` | 2:57:40 to 2:58:11 | exit 0; 996 files, 158,165,881 B |
| `node tools/replay.mjs` on this tree | 2:58:11 to 3:14:07 | exit 0: 17 of 17 stored rides equal at every checkpoint and at the end |
| the same on main `d84a114e`, detached | 3:14:07 to 3:30:15 | exit 0: 17 of 17 |

**The stored rides: none moves.** The pair, ride by ride, by the end hash: 17 of 17 the same on the cure's
tree and on main, and each equal to its stored recording. By what I know it: no stored ride reaches a fight
of the five signatures (READ of `src/data/levels.json`: the fights of LA1.1, LA1.5 and LA1.10 are of land 1, whose Breaker has
none of the five; LA7.5 holds a Marksman, a Runner and a Bombardier, no Breaker, and the Marksman of land 7
is not of the five), and MEASURED by the two runs above.
The boss builder's note 1 (a ride that reaches such a fight moves at its bossWarning by the dropped key)
stands for any ride recorded later on those lands; none is stored today. No ride was stored by me; the
capture builder was not told, since none moves.

**The other half.** The contract builder's stub (ids falling from minus one): his scratch join of his
`7b1eaa90` (main `d84a114e` under it) and my `276ed3db`, MEASURED by him 2:20:42 to 2:30:54 PM:
`tests/sim/boss` with his `barrier-id-sign.test.ts`, 291 files passed, 5 skipped, 4,893 tests passed; his half
alone turns nine boss files red by the sign (92 tests), all green with mine. My own scratch (his `stubs.ts`
of `90209d80` laid uncommitted over the cure, taken off again), the 13 files of his first red list and my new
one, 1:59:16 to 1:59:44 PM: 14 files, 286 tests passed. The boss builder read the diff `276ed3db` and said
YES at 2:04 PM (read, not run).

**Thrown away or cut off, named.** The first chain, on `276ed3db` over `e12425d6`: tsc 2:00:32 to 2:00:45 PM
exit 0; the folder 2:00:45 to 2:10:32 PM, 295 files (290 passed, 5 skipped), 4,891 passed, 40 skipped, 12
todo; the quick list begun 2:10:32 PM and stopped by me at 2:19:36 PM, unfinished, when main landed: measured
anew above.

**PICKS.** None new of the game. Of the tests: a boss is felled by one hit through the boss module's own
door, of twice its health; the knight is kept alive; the drum is pushed by a steering of the test's own
(to its roll line, then straight into its side).

**NOT DONE.** A Rise again of the Huntmistress with her stakes standing, and of the Colossus with the disk,
on the real field (the stub tests hold both). The
drum's break on the Titan and its stagger on the real field. The strong forms.

**NOT RUN.** The whole `npm test`, `npm run verify`, `npm run bots`, the replay twice or at all rates, the
folders outside the lists above.

**Slips.** My two mails of "2:01 PM" (to the contract builder and to J) were stamped from a clock read at
2:00:32 PM, a minute ahead. Disk: 1,218 MB free at the chain's end with the build's `dist` standing; I took
`dist` off (ignored by git): 1,371 MB free.
## J2: WHAT A BOSS MADE GOES WITH IT: the Skylord's fallen blocks at his death, the Runner's wall at its death and through its gate (the lead's rulings of Dec 7, 2026, 5:01 PM and 5:18 PM MT; written 6:20 PM MT)

Branch `agent/boss-sky-death`, ONE head over the seat's `4dae231aca0b603db4e7bec681e70ae667ad5cce`
(which holds main d84a114e): six commits, a red and its cure three times, and this block. For the round
after the tougher foes. `src/data/MANIFEST.json` NOT moved. No seam added or changed: `died` is Role.died
of role.ts as it stood.

THE FINDING (the contract builder's probe on LA5.4, STATED by him): the Skylord's block -4 stood 120 ticks
after the Skylord was killed. THE RULINGS: ENEMIES-bosses.md l.161 ("When a boss dies, everything it made
is cleared at once") governs at a boss's death; the 6.0 s of l.444 is the block's life while its maker
lives. The Runner's wall (my read, asked with my pick): at its death by l.161; at an escape by the lead's
own ruling, of no line of the plan (l.543 names the helpers, the ring and the coins and no wall): "the wall
goes at the step the ring breaks, as the helpers fade there by line 111; the spilled coins stay".

WHAT WAS THERE: two PICKs of mine. skylord.ts died() faded each block's target and left its barrier to its
own until; runner.ts had no died, and the PICK over raiseWall said "the wall stands to its time, as a
fallen block of the Skylord lies to its own". Both are overturned and gone from the code.

WHAT IS BUILT (two files of src/sim/boss, one new test file):
- `skylord.ts` died(): every block of the bag goes by keepBlocks (the one door a block leaves by): its
  barrier lowered, its target faded, the block written to the bag's `gone`.
  PICK (ENEMIES-bosses.md l.161 names no word of such a block's end): `gone` says it `spent`, as one whose
  time is over, and the field tells its barrier lowered. To undo: a word of its own in BlockEnd.
- `runner.ts`: `lowerWall` (the rest's own lines, now named) takes every raised ring off the field and
  empties the bag's `solids`; a new `died` of the role calls it; `toGate` calls it on the tick the Runner
  is through its gate, the tick the frame breaks the ring on (index.ts, gotAway, the same step).
- `tests/sim/boss/made-goes-with-it.test.ts` (new; limit REAL_RIDE_MS = 240,000 by name): three tests in
  the real loop on the real field (buildModules, no stub), each named by what a player would see.

RED FIRST, each MEASURED on its own tree, the file alone:
| Commit | What | Time (MT) | Result |
| --- | --- | --- | --- |
| 53b8cbb7 | red, the Skylord | 5:13:18 to 5:13:21 PM | 1 failed: LA1.4, the block -1 stood at the end of the step he was felled in |
| 9c585361 | cure | 5:14:23 to 5:17:54 PM | the file and the Skylord's 18 files: 19 files, 378 passed, 1 todo |
| 511c327a | red, the Runner's death | 5:20:50 to 5:20:53 PM | 1 failed, 1 passed: LA2.3, five barriers stood at the end of the step it was felled in |
| dc4ff666 | cure | 5:21:58 to 5:22:04 PM | 1 file, 2 passed |
| b394d7ad | red, the Runner's gate | 5:23:05 to 5:23:12 PM | 1 failed, 2 passed: five barriers stood at the end of the step it got away in |
| 534acf15 | cure | 5:23:46 to 5:23:51 PM, again about 5:24 PM | 1 file, 3 passed: 5 stood the step before, 0 at that step's end |

HOW THE TESTS REACH IT (said so that nobody reads more into them): the knight's health is written full on
every step; the boss is felled through the boss module's own door of a hit, by a hit no weapon dealt, the
step after its barrier rose. The Hart links its brambles only for a knight inside its bend, so the knight
is steered there as in runner-wall-what.test.ts (clause 4). For the gate the Hart's health is written full
and the test writes the role's own escape clock (the bag's `lived`) to the time's length on the step the
wall rose: in a ride left to itself (seed BED_SEEDS[0], MEASURED in the first try of that test, not
committed) three walls rose and none stood on the step before it got away. No number of the game is typed.

THE MEASURES on 534acf154458cff71f82e666dd6a25ff9fb938f7 (tree clean), one chain, each alone, niced 15,
nothing beside it on my machine but polls of a done-file:
| Run | Time (MT) | Result |
| --- | --- | --- |
| tsc --noEmit | 5:25:01 to 5:25:15 PM | exit 0 |
| vitest tests/sim/boss | 5:25:15 to 5:37:20 PM | 299 files: 294 passed, 5 skipped; 4,976 passed, 40 skipped, 10 todo; 0 failed |
| the quick list | 5:37:20 to 5:58:03 PM | 205 files passed; 1,954 passed, 37 skipped, 4 todo; 0 failed |
| vitest tests/sim/enemies | 5:58:03 to 6:02:22 PM | 185 files passed; 5,634 passed, 1 skipped, 1 todo; 0 failed |
| npm run build | 6:02:22 to 6:02:51 PM | exit 0; dist 996 files, 158,166,590 B (taken off after) |
| node tools/replay.mjs | 6:02:51 to 6:19:02 PM | exit 1: 15 of 17 equal |
NOT RUN: the whole npm test (the lead's rule of T51), plan-values --check, the other folders of tests/.
Against the seat's head (the folder on a3d0dbd0: 298 files, 4,973 passed): one file and three tests more.

THE STORED RIDES (nothing stored by me; compared with the seat's own replay of 4:11 to 4:27 PM, 16 of 17):
- THE SKYLORD'S BLOCK MOVES ONE: `judged/la1-5-none-seed-20261202-wide.json`, first at checkpoint 96 of
  107, bossDeath at step 40,578 (world tick 39,856): recorded ed53f88d6a6d39db, played bd71dfa1912e3200.
  It is the level's second boss, the Battlement Gargoyle (warned at tick 32,518 by the file's checkpoint
  82), dead with a block standing. The played end hash cc48f9cca200bea0 is the stored file's last
  checkpoint's: the ride comes back to its stored end. How many of the checkpoints 96 to 107 differ the
  tool does not say (it names the first): UNKNOWN.
- The other four rides of LA1.5 stand equal: `replays/la1-5-all-seed-0.json` (its Skylord dies at tick
  28,680 with no block standing, by the equal hash), and the judged ipad, phone-sideways and phone-upright
  (no second boss's death in them, by their checkpoints).
- THE RUNNER'S WALL MOVES NONE: the one stored ride with a Runner, `replays/la7-5-all-seed-0.json`, is
  equal (130 of 130); a wall is the Hart's alone (land 2) and no stored ride starts there.
- `judged/la1-10-all-seed-20261203-ipad.json` moves as on the seat's head, at the same first checkpoint
  63 of 187 with the same played hash c4a1edb300879ff7: the seat's, not this cure's.

THE READ OF THE OTHER DEATHS (asked in the same order; READ, not run, no sweep): the Warlord fades its
standard, its clapper and its guards; the Bombardier ends its roll and tells its signature the end (the
clusters of land 5 are lowered there); the Marksman tells its signature the end; every mark of a boss is
spent by the frame (index.ts, clearMade). The lords' props (lords/frame.ts) are not this seat's: not read.

PICKS: 1 new (skylord.ts died(), the word `spent`, l.161); 1 gone (runner.ts raiseWall, LA2 l.168).
Free disk at the end of the chain: 1,363 MB. This report file meets the other heads of the seat at one
place (the newest block's line): every block is kept.

## J2: MAIN d84a114e (ROUND T57) MERGED UNDER THE SEAT'S HEAD, all measured anew; the one stored ride the seat moves (the lead's word of Dec 7, 2026, 2:13 PM MT; written 4:28 PM MT)

Branch `agent/boss-2`. `a3d0dbd00e9d324253878082b1f766fb7e4b3e90` = the tidy `686ec311` (over the proof
`ff394cad`, over `9bdcbc22`, taken for the round after T57) with the landed main
`d84a114ef638213131950148c2f37b699f84ab89` merged under it; no conflict, the merge closed by itself, this
file among it. Over main it holds 14 paths (READ by `git diff --name-only`): `src/sim/boss/bombardier.ts`,
`src/sim/boss/warlord.ts`, eleven files of `tests/sim/boss` and this report. `src/data/MANIFEST.json` not
moved. Nothing of the sign cure (agent/boss-sign, `0c9ad377`) is under it: the two touch no file in common
but this report, where each laid its block at the same line under the open rows (as J2b's `60fc5684` did): a
join of them meets that one conflict, in this file alone, and takes every block.

**MEASURED on `a3d0dbd0` (this report's parent; the report adds this file alone), one chain, each alone,
niced 15, nothing beside it on the machine but one `git push` of this branch at the chain's start (with
GIT_NO_LAZY_FETCH=1) and my polls of the logs.**

| What | From, to (PM MT, Dec 7) | Result |
| --- | --- | --- |
| `npx tsc --noEmit -p .` | 3:34:02 to 3:34:15 | exit 0 |
| `npx vitest run tests/sim/boss` | 3:34:15 to 3:46:17 | exit 0; 298 files: 293 passed, 5 skipped; 4,973 tests passed, 40 skipped, 10 todo |
| the quick list | 3:46:17 to 4:06:17 | exit 0; 205 files passed; 1,954 passed, 37 skipped, 4 todo |
| `npx vitest run tests/sim/enemies` | 4:06:17 to 4:10:33 | exit 0; 185 files passed; 5,634 passed, 1 skipped, 1 todo |
| `npm run build` | 4:10:33 to 4:11:11 | exit 0; 996 files, 158,166,593 B |
| `node tools/replay.mjs` (plain, once) | 4:11:12 to 4:27:31 | exit 1: 16 of 17 stored rides equal at every checkpoint and at the end |

**The one ride the seat moves.** `judged/la1-10-all-seed-20261203-ipad.json`: first at checkpoint 63 of 187,
livePlay step 19,272 (world tick 18,743): recorded hash `1f9c05c27cfc5ee1`, played `c4a1edb300879ff7`. Its
end is the stored end: clear at tick 59,721, 61,083 steps, end hash `b478f77f00e69adf`, the same as on main
(MEASURED on main `d84a114e` 3:14:07 to 3:30:15 PM: 17 of 17). The other sixteen are equal at every
checkpoint. LA1.10 holds the Warlord of land 1 (READ of `src/data/levels.json`); the seat's work is in
`warlord.ts` and `bombardier.ts`. It is the same ride and the same first checkpoint J2b names for his
`60fc5684` over the older main. Nothing stored by me: the lead records it once on his join.

**NOT RUN.** The whole `npm test`, `npm run verify`, `npm run bots`, the replay twice or at all rates, the
folders outside the lists above. Free 1,369 MB (the build's `dist` taken off after its measure).

## J2: THE TIDY OF THE STANDARD: a toppled standard is no target from the toppling hit's own tick (LA1 l.148, l.149; the lead's ruling of Dec 7, 2026, 10:10 AM MT, row 4, and word of 11:53 AM MT; written 1:48 PM MT)

Signed J2. Head `3a28b8e23ce8d37ef04650c2be151052f658ceef`, three commits over THE PROOF
`ff394cad32559e7da7dc7a07aa819ca06509b54c` (handed 11:23 AM MT, received by the lead 11:31 AM MT), before this
block's own commit. ONE sha of its own over the proof, for the round after J2's. `src/data/MANIFEST.json`
not moved. No stored ride written. PICKS: none new.

| commit | what |
|---|---|
| `e541701dee700fc5c0293632d97a86a1a5d7e916` | RED FIRST: `tests/sim/boss/warlord-standard-target.test.ts`, three tests; MEASURED alone at 11:27:05 AM MT: 2 failed, 1 passed of 3 |
| `abe8643a2f90adebfd7156218a5813a70ba8b893` | THE CURE: one line (and its comment) in `src/sim/boss/warlord.ts`, `tend`; MEASURED the same file alone: 3 passed of 3 |
| `3a28b8e23ce8d37ef04650c2be151052f658ceef` | the low line of the scene builder's list: `tests/sim/boss/role-corners.measure.test.ts` l.230 gains `it.edges !== true` |

### The fault and the one line

READ: a hit on the standard goes `boss.damage` -> the role's `hit` -> `tend(false)`, which topples the
standard on the hit's own tick (`topple`, `sayStand`). The word `targetable` of the part was written only
by the role's next step (`tend`, `up`). The weapons fire after the role's step, so for the rest of the
toppling hit's tick a standard at no health was still named a target: a second weapon of the same tick
spent its hit on it. THE CURE: `part.targetable = false` inside the fall, on the hit's own tick. What
follows writes the same word every tick it lies, as before. No number of the game typed; no rule added.

### What the test holds (3 tests, `FILE_MS` by name; a fixture, not the real loop)

- the hit that empties the bar topples it, and on that same tick, before any step of the role, it is no
  target: its health is none, and a second hit of the same tick deals nothing (RED before the cure);
- a hit that leaves health in the bar topples nothing and leaves it a target (green before and after);
- while it lies it is no target on any tick, and the tick it stands again it is one, with a full bar
  (RED before the cure: the first tick it lay).

### MEASURED (each run alone on the machine, niced 15; clock read before each stamp, MT, Dec 7, 2026)

| what | tree | when | result |
|---|---|---|---|
| tsc --noEmit | `abe8643a` | 11:27:36 AM | exit 0 |
| tests/sim/boss | `abe8643a` | 11:27:47 to 11:39:56 AM | 298 files (293 passed, 5 skipped); 4,972 passed, 0 failed, 40 skipped, 10 todo |
| the quick list | `abe8643a` | 11:40:06 to 11:50:57 AM | 177 files; 1,739 passed, 0 failed, 37 skipped, 4 todo |
| tests/sim/enemies | `abe8643a` | 11:51:15 to 11:55:41 AM | 185 files; 5,634 passed, 0 failed, 1 skipped, 1 todo |
| npm run build | `abe8643a` | 11:56:11 to 11:56:37 AM | exit 0; 996 files, 157,869,762 B |
| tsc --noEmit | `3a28b8e2` | 11:58:07 AM | exit 0 |
| the corners' measure alone, `LANE_CORNERS=1` | `3a28b8e2` | before 11:59 AM | 6 passed; the printed counts the same before and after the line |
| tests/sim/boss | `3a28b8e2` | 12:01:47 to 12:13:59 PM | 298 files (293 passed, 5 skipped); 4,972 passed, 0 failed, 40 skipped, 10 todo |
| the replay, `--twice --all-rates`, 17 rides | `3a28b8e2` | 12:14:13 to 1:30:56 PM | exit 1; 2 of 17 equal to the stored rides; 17 of 17 the same twice (below) |
| the replay, plain (one play a ride), 17 rides | THE PROOF `ff394cad`, checked out whole, clean | 1:31:31 to 1:46:42 PM | exit 1; 2 of 17 equal to the stored rides; every ride's end as on `3a28b8e2` (below) |

The quick list is `tests/sim/contract tests/sim/integration tests/sim/loop tests/sound
tests/engine-math.test.ts tests/no-clock.test.ts tests/bots/replays.test.ts
tests/sim/rider/walls-clip.test.ts`. BESIDE THE RUNS: nothing of the machine ran beside the folder's runs, the quick list, the enemies, the build
or the second replay. Beside the second folder run: two mails. Beside the first replay (77 minutes): mails
read and answered, this block drafted outside the clone, read-only git calls under `GIT_NO_LAZY_FETCH=1`
(log, diff, grep, show of main's `warlord.ts`), reads of five files of another head by `gh api` raw, one
`git merge-file` of three texts outside the clone, and two short reads of `src/data` by python; no node, no
test, no edit of the tree.

NOT RUN: the whole `npm test` (the lead's rule: no owner runs it before handing in). On `3a28b8e2` the
quick list, the enemies and the build were not run again: MEASURED, `git diff --name-only abe8643a..3a28b8e2`
names `tests/sim/boss/role-corners.measure.test.ts` alone, a file of the folder that is skipped unless
`LANE_CORNERS=1` is set, and the folder and tsc were run again on it. `tools/picks.mjs` not run.

### THE STORED RIDES THIS SHA MOVES (the replay on my own tree; nothing stored)

**THE TIDY MOVES NO STORED RIDE.** MEASURED by two replays on the same joined tree, the tidy's and the
proof's, the repo's own tool both times (`node tools/replay.mjs`), nothing stored, nothing recorded:

- On `3a28b8e2` (`--twice --all-rates`, alone, 12:14:13 to 1:30:56 PM MT, exit 1): 17 rides played; each
  ride's two plays give equal checkpoints and the same end (17 of 17); 2 of 17 equal to the stored rides
  (`replays/la1-1-death-revive.json`, `replays/la1-1-death.json`, at every rate too).
- On THE PROOF `ff394cad32559e7da7dc7a07aa819ca06509b54c`, checked out whole (status clean before and
  after; the branch checked out again after), plain, alone, 1:31:31 to 1:46:42 PM MT, exit 1: 2 of 17 equal,
  the same two.
- THE TWO SIDE BY SIDE: for all 17 rides the played end is the same in both trees (end hash, steps, last
  tick, the end's route, gold, level and kills, read from the two records), and the 34 lines of the two logs
  that name a ride and its first checkpoint off the stored one are the same to the letter, the played
  hashes with them. So the one line of `tend` changes no ride of the seventeen, `judged/la1-10-all-seed-
  20261203-ipad.json` among them (the one stored ride that holds a Warlord).

WHY 15 OF 17 ARE OFF THE STORED RIDES, on both trees alike (not this sha's): the joined head `c7b52d26`
under my work holds no recording of its own yet (the lead, 8:21 AM MT: the boss cure fails 15 of 17 at
`bossWarning`). 14 first differ at `bossWarning` (world tick 18,000 in la1-1 and la1-10, 12,600 in la1-5 and
la7-5); `judged/la1-1-none-seed-20261202-phone-sideways.json` first differs at checkpoint 35 of 115,
`livePlay`, step 14,251, world tick 14,111. Which of the join's movers that last one is: UNKNOWN, not
probed; it is not J2's (on c2046953, main c1274b26 + J2, that ride played equal: the block below).

A checkpoint of a ride between its first one off and its end was not laid side by side (the tool names
the first alone); the end hash is the state's whole hash at the ride's last step.

### The corners' measure (the scene builder's line)

`tests/sim/boss/role-corners.measure.test.ts` l.230 counted the scene's items of a card by id and kind. A
mark listed once more as its edges (`DrawItem.edges`, `src/scenes/level/kinds.ts`) carries the hazard's
own id and kind, so with the edges listed it would be counted twice. The filter gains `it.edges !== true`.
The file prints and asserts nothing of that count and runs only with `LANE_CORNERS=1`. MEASURED with the
switch on, before and after the line: 6 passed, the same printed counts (`MARK_EDGES_LISTED` is off, so no
such item is listed today).

### THE ONE LOCK, a probe (STATED: an uncommitted probe, removed; no test holds a figure of it)

The lead's question 2 (11:53 AM MT): the one pair of reading C where the rider's reader answered none
with the Warlord's tell alone and the mark was not the Muster Line: Scimitar Reave, land 1, the plain form,
seed 20261202, the bed's kiter. The probe ran 11:59:54 AM to 12:01:03 PM MT, alone.

- THE LOCK: tick 11,306; the tell 54 ticks, live 12 (it hurts from tick 11,360). The knight inside the
  sector (gap none), 1.11 L from the Warlord's centre, 5.64 L from the middle of a ring of 6 L: at the
  ring's wall. Eight bodies within 3 L of him: the Warlord, the standard, two ogre knights, two boar
  raiders, two gargoyle hounds, one hound in the tell of a card of its own.
- WHAT `wayOutOf` ANSWERED: a way. READ: the Reave is laid only where `frame.wayOut` answers true
  (`warlord.ts`, `if (!frame.wayOut(...)) return plainInstead(...)`), and the Frame's door stores the answer
  in `bossOwn(fight).way`. At the lock it held `clear` null (he was not over the body) and `place`
  (9.33, 0.76), 2.72 L from him.
- WHETHER A RIDE OUT STOOD: YES. From the state at the lock, by the real loop, standing still and 32
  straight bearings at full tilt until the Reave's end: 15 bearings take no Reave hit (the probe's 79 to
  236 degrees: along the wall and inward), 17 take it, standing still takes it. Of the 15, 8 take no hit at
  all; 7 take a guard's Cut-in on the way (the hound's card that was in its tell at the lock: reading C's
  pair, seen here from the knight's side).
- WHETHER THE HIT LANDED: YES, in the ride of the bed: tick 11,360, Scimitar Reave, Heavy, raw 23, taken 23.
- WHY: the kiter steered away from the bodies into the pocket between the Warlord's body and the ring's
  wall and stood at one place (11.760, -0.691) from tick 11,319 to 11,359, 41 ticks, at full tilt, inside
  the sector. The reader's none of the proof was asked from that wedge at 11,319, 13 ticks after the lock.
- SO: no pin by the attack and no fault of J's check at the lock; the bed's rider wedged himself. UNKNOWN
  whether a player would steer so. A straight bearing is not every ride. Nothing built.

FOR READING C (the lead's word: the check is J's to read first; nothing built by me), said to J and to
the lead at 12:02 PM MT, STATED of the same probe's count over the proof's 16 rides (lands 1 and 3): the
longest a guard's shape hurts is 16 ticks (Cut-in; Shield Shove 9, Hook 6); the shortest tell of a mark of
the Warlord is 54 ticks (Scimitar Reave; Muster Line 72). READ beside it, of
`src/data/enemy-card-measures.json` (Tell and Strike of each card, in the loop's steps, each rounded up as
the probe saw them): a guard's card from its start to the end of its hurt is 60 ticks for the Cut-in (it
hurts from 44 to 60) and for the Shield Shove (from 51 to 60), 48 for the Hook (from 42 to 48). My mail of
12:02 PM MT said 60 and named the first two; the Hook's 48 is said here.

### TWO ANSWERS THE LEAD ASKED FOR THE HAND-IN (his low mail of 12:55 PM MT)

- MY READING OF A STANDING HAZARD THAT STILL HURTS, in one sentence (`hurtsAt` of
  `tests/sim/boss/warlord-guards-way-out.test.ts`): a hazard that deals damage (it has no `effect`), whose
  phase is not `spent` and whose `endAt` is after the tick asked, in its tell or live alike. My measure of
  reading C counts only those of owner `enemies` whose `ownerId` is a guard the fight ever held, and only
  while the fight's stage is `fight`.
- THE DIVE OF ANOTHER BODY AT A BOSS FIGHT'S FIRST STEP (the lords builder's probe, STATED by him): my
  reading C does NOT read it. READ: my 16 rides begin one tick before the fight's start with no wave on
  the field, and the measure reads guards' shapes alone, so no hazard of an ordinary enemy can stand in
  them; at the one lock I probed the only hazard that hurt was the Reave itself (STATED). BY THE PLAN
  (ENEMIES-bosses.md l.60 "At 1.0 s: the field clears", l.71 "Enemy shots and harmful ground marks still on
  screen vanish, and marks not yet released are dropped"): a hazard of an ordinary enemy stands rightly in
  the warning's first second and not after it; a lock of a boss's mark comes after the ring locks at 3.0 s
  (l.60). So ten steps of a Dive at the warning's first ticks are within the plan; if one of an ordinary
  enemy still stood at a lock, the clearing should have spent it, and a reader that counts it there is
  right to count it and shows the clearing's fault. Whether the Dive he saw stood before or after the
  clearing: UNKNOWN to me, not probed.

### NOT DONE, OPEN

- Reading C: no build before the lead's word.
- J2b's guards' row, `60fc5684bc1f7aa833973a4150810302f4b6909e` over main `c1274b26`, handed to me at 1:03
  PM MT: read in part (no fetch), not yet run; by the lead's order of 1:43 PM MT it waits behind the cure
  of the barrier ids' sign (five signatures; a sha of its own over `e12425d6`, nothing of J2 under it).
- The merge of a named main under this head: when the lead names it, on a new head, all anew.

## J2: THE GUARDS' WAY OUT, A PROOF: every card a guard begins asked the way and was answered open (ENEMIES-bosses.md l.485; ENEMIES-behaviours.md l.39; the lead's ruling of Dec 7, 2026, 10:10 AM MT; written 11:22 AM MT)

Signed J2. Head `8d2e8458a27f12fc79465e4cd408f3204f5f2536`, two commits over the handed
`9bdcbc223173d610f9732a163b53acf31306237b` (`07eb8342`, the proof; `8d2e8458`, one bar of its fixture
made to read the answer, below), before this block's own commit. TESTS ALONE: MEASURED,
`git diff --name-only 9bdcbc22..8d2e8458` names `tests/sim/boss/warlord-guards-way-out.test.ts` and no
other path. So no file of `src/`, no stored ride, no input of the replay moved; `src/data/MANIFEST.json`
not moved. The role builds nothing: the row is a proof (the lead's reading A).

### What the file holds (20 tests, each with its own limit by name)

- **THE RIDES (16 tests)**: the Warlord's fights of lands 1 and 3, both forms, the two seeds of the bed,
  the knight who rides (the kiter) and the knight who stands still, each in the real loop to half the
  level's length. The registry's modules are watched and nothing is answered for them: the rider's
  `wayOut` and `tellWayOut` and the boss's `move` are wrapped and pass through. An asking is a guard's
  where its first laid shape starts at that guard's place. BARS a ride: the guards began cards; every
  card a guard began has an asking of its own on its own tick, answered open; none began on an asking
  answered none; nothing of the fight told `begunWithNone`; the held starts add up (begun later +
  given up + still held = delayed).
- **THE LAST GAP (4 tests)**: lands 1 and 3, the stronger form, the still knight. After a hurting mark of
  the Warlord's own was seen in the ride (the Muster Line; its attack, class and raw are copied), on a
  step a guard's card begins, the state before the step is copied twice: the plain copy (the card begins,
  answered open) and the ringed copy, where a hazard of the Warlord's (owner 'boss', the fight's body)
  stands live as a ring about the knight, its hole `EscapeGap`/2 + `ClearancePad` wide in radius, until
  the card's own end. Ground of the fixture: the guard asked, was answered none, and the same asking with
  nothing laid was open (the pocket was the last way out and the guard's shape closed it). BARS: the card
  did not begin, the guard shows no wind-up, laid no shape, its start is held and told `delayed`, nothing
  told `begunWithNone`; while the ring stands no guard's card begins without an open answer and no answer
  is a disk in the ring's band while the ring stands; after the ring a guard's card begins again.
- **READING C (printed by every ride, no bar)**: the Warlord's marks that locked, those beside a guard's
  card under way, and each pair of a mark of its in the tell beside a guard's shape that still hurt, asked
  of the rider's reader, and asked again on a copy with the guards' shapes spent.

### THE RIDES, MEASURED (tests/sim/boss on 8d2e8458, 10:49:50 to 11:01:57 AM MT)

|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | plain | 20261202 | rides | 78 | 78 | 0 | 53 | 0 | 53 | 53 | 0 | 6 | 4 | 4 | 2 | 1 | 1 |
| 1 | plain | 20261202 | stands still | 176 | 176 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 1 | plain | 20261203 | rides | 64 | 64 | 0 | 0 | 0 | 0 | 0 | 0 | 4 | 4 | 4 | 0 | 0 | 0 |
| 1 | plain | 20261203 | stands still | 177 | 177 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 1 | stronger | 20261202 | rides | 65 | 65 | 22 | 19 | 0 | 19 | 19 | 0 | 23 | 12 | 10 | 2 | 0 | 0 |
| 1 | stronger | 20261202 | stands still | 160 | 160 | 57 | 14 | 0 | 14 | 14 | 0 | 20 | 20 | 17 | 15 | 13 | 13 |
| 1 | stronger | 20261203 | rides | 79 | 79 | 28 | 16 | 0 | 16 | 16 | 0 | 25 | 12 | 9 | 2 | 0 | 0 |
| 1 | stronger | 20261203 | stands still | 164 | 164 | 57 | 12 | 0 | 12 | 12 | 0 | 20 | 20 | 17 | 15 | 15 | 15 |
| 3 | plain | 20261202 | rides | 20 | 20 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 3 | plain | 20261202 | stands still | 95 | 95 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 3 | plain | 20261203 | rides | 20 | 20 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 3 | plain | 20261203 | stands still | 95 | 95 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| 3 | stronger | 20261202 | rides | 55 | 55 | 25 | 104 | 0 | 104 | 104 | 0 | 15 | 0 | 0 | 0 | 0 | 0 |
| 3 | stronger | 20261202 | stands still | 89 | 89 | 29 | 0 | 0 | 0 | 0 | 0 | 14 | 13 | 13 | 6 | 6 | 6 |
| 3 | stronger | 20261203 | rides | 56 | 56 | 27 | 68 | 0 | 68 | 68 | 0 | 16 | 0 | 0 | 0 | 0 | 0 |
| 3 | stronger | 20261203 | stands still | 94 | 94 | 27 | 0 | 0 | 0 | 0 | 0 | 14 | 13 | 13 | 7 | 7 | 7 |

("beside a Warlord shape": the cards begun while a shape of the Warlord's hurt and had not ended. The
last six columns are reading C.)

- ALL 16 RIDES: 1,487 cards begun by guards, 1,487 asked on their own tick and answered open, 0 not;
  272 of them began beside a shape of the Warlord's that still hurt, each with an open answer; begun
  with none 0 in every ride.
- The knight who rides: 437 cards, 260 starts delayed. The knight who stands still: 1,050 cards, 26
  starts delayed.
- **FINDING, the held starts**: in every ride delayed = cancelled = the steps held, and begun later = 0.
  A start a guard is refused is given up one step later and never begun later. READ: the Warlord's turn
  (`warlord.ts`, `Enemy.holdAttackUntil` on each guard but the one whose turn it is) passes on at the
  next step, the held guard asks for its place no more (the enemies' `heldBack`, so `mayStart` is
  false) and the enemies' clean-up tells it `cancelled` ("a start held for want of one is given up on
  the first tick its body asks no more", `src/sim/enemies/index.ts`, cleanUp). l.39 allows both: "delay
  the later attack, or cancel it before showing any mark or wind-up". MY PICK: left as built (holding
  the turn for a refused guard would idle the others); nothing built. A QUESTION of the lead's.
- Land 3, the stronger form, the knight who rides: 104 and 68 starts refused beside 55 and 56 cards
  begun. Said for the riders' tables: the guards of that fight are refused more often than they begin.

### THE LAST GAP, MEASURED (the same run)

| land | seed | cut on tick | the guard | the plain copy | the ringed copy | told on the step | while the ring stood on | a card again after the ring |
|---|---|---|---|---|---|---|---|---|
| 1 | 20261202 | 790 | Pack Flanker | began, asked, open | answered none (open with nothing laid); not begun, no wind-up, 0 shapes, held | delayed 1, begun 0, cancelled 0, begun with none 0 | 1 card begun, open; 12 askings none | 44 ticks |
| 1 | 20261203 | 792 | Pack Flanker | began, asked, open | the same | the same | 1 card begun, open; 11 askings none | 42 ticks |
| 3 | 20261202 | 1275 | Heavy Shieldbearer | began, asked, open | the same | the same | 1 card begun, open; 1 asking none | 225 ticks |
| 3 | 20261203 | 1265 | Heavy Shieldbearer | began, asked, open | the same | the same | 1 card begun, open; 0 askings none | 225 ticks |

**THE RED OF 07eb8342, SAID**: the folder's run on `07eb8342` (10:27:31 to 10:39:33 AM MT) was RED: 1
file failed, 2 tests failed (the two fixtures of land 3), 4,967 passed. Not mailed. The failing bar was
mine and wrong: it held that no card begun while the ring stands may have a shape that hurts before the
ring's end. READ and then MEASURED: in land 3 a card began with the ring 56 and 54 ticks from its end,
its shape to hurt from 51 to 60 ticks on; the reader's answer was a disk ridden to on the very tick the
ring ended (56 and 54 ticks on), its middle 0.15 and 0.11 L from where the ring had stood. The reader
counts a shape "not ended as he comes" (`src/sim/rider/way-out.ts`, diskAt), so that answer is a way out
by l.39 and the guard was right to begin. The bar now reads the answer: no card without an open answer,
and no answer a disk in the ring's band while the ring stands. No check of the plan's line was taken
away; a check that asked more than the line was made to ask the line.

### MUTANTS (uncommitted probes on the final file, each restored by git checkout; 10:45 to 10:49 AM MT)

| Mutant | Where | Result |
|---|---|---|
| M1: `wayKept` answers true for a helper before asking | `src/sim/enemies/index.ts` | 20 failed of 20, by assertion, no time-out |
| M2: `gather` skips the hazards of owner 'boss' | `src/sim/rider/way-out.ts` | 4 failed (the fixtures), 16 passed |
| M3: `wayKept` lets a helper begin on 'shut' | `src/sim/enemies/index.ts` | 11 failed, 9 passed |

M2 says why the fixture is in the file: the rides alone do not catch a reader blind to the Warlord's
marks; the last gap does. Logs `/tmp/pk/way-m1-b.log`, `way-m2-b.log`, `way-m3-b.log` (not committed).

### READ: "No formation is a closed ring" (l.39), for the guards as for regulars (STATED, by reading; nothing built)

- The words stand nowhere in `src/sim` (MEASURED: `rg -i "closed ring" src/sim` prints nothing).
- FOR DAMAGE SHAPES the line is held by what Keep a way out refuses: a card takes its place by
  `takePlace` → `wayKept` → `askWay` → the rider's `wayOut`, and a guard (owner 'enemies', form 'helper')
  rides that same path with no branch on its form. So for shapes: YES, the same as for regulars, and
  the rides above measure it.
- The director's Ring event keeps a gap of its own (`ev_ring_gap_L`; `src/sim/director/index.ts`,
  `gapDir`, `gapL`): that is the waves' formation, not the guards'. UNKNOWN whether a Ring event can
  fall inside a Warlord's fight; not measured.
- FOR BODIES there is no such rule in the code, for regulars or for guards. The rider's reader counts
  small bodies (the crowd's slow) and a Heavy or an Elite (the slide) for the probe's pace, and counts
  as solids only a giant's, a boss's or a lord's body (`src/sim/rider/stand.ts`). The guards enter on
  the Call to Arms' marks, set evenly round the ring's WALL, each at least `kit.call.clearL` from the
  knight (`warlord.ts`, `entryMarks`): round the arena, not round him. Nothing in the code keeps the
  guards' bodies from standing all round him later.
- A CORRECTION of my mail of 10:10 AM: "a guard's body blocks nothing" was loose. A small guard slows
  him and a Heavy slides him; neither is a solid for the widths. The lead's B NO stands.

### READING C, MEASURED in the same rides (nothing built; the check is J's)

- READ: J's check (`wayOutOf`, `src/sim/boss/index.ts`) counts the handed mark, the ring, the props,
  the boss's body and raised solids, and reads no hazard of the field. So it does not count a guard's
  shape that still hurts as the Warlord locks a mark.
- MEASURED, all 16 rides: the Warlord's marks locked 157 times, 98 of them beside a guard's card under
  way. A mark of its in the tell stood beside a guard's shape that still hurt in 87 pairs; the rider's
  reader answered none for 49; 42 of those were open with the guards' shapes taken away, and in all 42
  the knight's hurt circle lay over the guard's shape as it was asked (he stood in the card).
- By knight: the one who rides, 27 pairs, 6 none, 1 open without the guards' shapes. The one who stands
  still, 60 pairs, 43 none, 41 open without the guards' shapes. So for a knight who rides it is rare
  (1 pair of 27, 16 rides); for one who stands in a guard's card as the Warlord locks, it is the rule.
- THE OTHER 7 (none with the guards' shapes taken away) are the Warlord's own marks. STATED, of an
  uncommitted probe (`/tmp/pk/way-probeC.log`, `way-probeC2.log`): all 7 stay none with the Warlord's
  tells alone on the field. 6 are the Muster Line (the knight inside one side's capsule in the tell, 29
  to 43 ticks before it hurts; the side's shape is rewritten every tick of the march, `warlord.ts`,
  act, 'muster', and the reader reads a shape as standing where it is until its end, so its none
  beside a marching row is no measure of a closed way). 1 is a Scimitar Reave: land 1, the plain form,
  seed 20261202, tick 11,319, the knight who rides, 0.19 L from the sector's point and 5.64 L from
  the centre of a ring of 6 L, inside the sector 41 ticks before it hurts; his pivot was still inside
  the sector while it hurt. UNKNOWN whether the hit landed and whether a ride out stood (not read);
  UNKNOWN what J's check answered at that lock. MY PICK: I read that one lock after the tidy, as a
  probe, and say it to the lead and to J; nothing built on it.

### MEASURED on 8d2e8458 (each alone, niced 15; the machine's clock)

| Run | When (AM MT, Dec 7) | Result |
|---|---|---|
| `npx tsc --noEmit` | ended 10:45:09 | exit 0 |
| `npx vitest run tests/sim/boss` | 10:49:50 to 11:01:57 | 297 files: 292 passed, 5 skipped; 4,969 tests passed, 40 skipped, 10 todo, 0 failed |
| the quick list | 11:02:09 to 11:12:35 | 177 files passed; 1,739 passed, 37 skipped, 4 todo, 0 failed |
| `npx vitest run tests/sim/enemies` | 11:12:53 to 11:17:16 | 185 files passed; 5,634 passed, 1 skipped, 1 todo, 0 failed |
| `npm run build` | 11:17:54 to 11:18:21 | exit 0; dist 996 files, 157,869,747 B |

Beside the folder's run and the quick list: reads of files by rg and sed, nothing else. Beside the
build: one mail sent. Free disk 1,537 MB before and after the build.

NOT RUN: the whole `npm test` (the lead's rule of T51); the replay (no input of it moved: the diff is
one test file); the scene's and the world's folders; no ride recorded, nothing stored.

PICKS: none new. The two of J2 stand (`src/sim/boss/warlord.ts`, both ENEMIES-bosses.md l.485).

## J2: THE JOINED HEAD c7b52d26 UNDER J2: THE STILL KNIGHT WHOLE, THE SENT GUARD'S TOUCH, THE PLAIN ANSWER, RIDES_WITH, THE CITADEL'S SLAM (written Dec 7, 2026, 10:04 AM MT)

Signed J2. By the lead's orders of 7:18 AM, 8:09 AM and 8:21 AM MT. The tree measured is
`c42861678a714acf64a8030308940784820d9447`; this block is the one commit over it and holds no code.
`src/data/MANIFEST.json`: not moved by this seat. Nothing stored: no stored ride was recorded.

### What the sha holds over the joined head c7b52d2602a17839a6836648be77210ce1a33e25

| Commit | What |
| --- | --- |
| a001a4c3 … 87ac5216 | as handed and received: O297 the writer's part, THE GUARDS' KEEP, THE TURNS OF THE GUARDS (the blocks below), with E's `85ef0b75` (SIGNS A's `stepOf` of `warlord-la7-ride.test.ts`) merged under at 3fb54f8e |
| 0f5cd3e5 | merge of the landed main c1274b26 (round T56), automatic |
| 470eb31b | THE STILL KNIGHT whole and the sent guard's touch: the two todos are tests (tests alone) |
| 3ad36025, f2973803 | THE PLAIN ANSWER: RED (the test alone), then the cure in `src/sim/boss/bombardier.ts` |
| c2046953 | the seams' list names it |
| 0192cd24 | merge of the joined head c7b52d26 (trial/t57-join), automatic, no path closed by hand |
| c4286167 | `RIDES_WITH` at `runner-chase.measure.test.ts`; the Citadel's Slam held (the todo and the `continue` out of `bombardier-ring-wall.test.ts`) |

Code of the game that differs from the joined head (`git diff c7b52d26 c4286167 --stat -- src`): two files,
`src/sim/boss/warlord.ts` (the keep and the turns) and `src/sim/boss/bombardier.ts` (the plain answer).

### MEASURED on c4286167 (each run alone, niced 15; nothing beside it but reads of its own log)

| Run | When (MT) | Result |
| --- | --- | --- |
| `npx tsc --noEmit` | before the folder | exit 0 |
| `npx vitest run tests/sim/boss` | 9:28:40 to 9:40:24 AM | 296 files: 291 passed, 5 skipped; 4,949 passed, 40 skipped, 10 todo; exit 0 |
| the quick list | 9:40:46 to 9:51:14 AM | 177 files passed; 1,739 passed, 37 skipped, 4 todo; exit 0 |
| `npx vitest run tests/sim/enemies` | 9:51:42 to 9:56:10 AM | 185 files passed; 5,634 passed, 1 skipped, 1 todo; exit 0 |
| `npm run build` | 9:56:26 to 9:56:57 AM | exit 0; `dist` 996 files, 157,869,747 B |

The five skipped files of the folder are measures behind a switch of their own
(`giant-no-room`, `role-corners`, `marks-in-window`, `runner-chase`, `lords/live-shape`); none is mine but
`runner-chase`. The ten todo of the folder: none in the keep's file, the sent ride's or the ring's wall any
more (they were three there).

The same four runs on the tip before the join, c2046953 (main c1274b26 + J2), for the record: folder 7:29:50
to 7:41:27 AM, 293 files (289 passed, 4 skipped), 4,887 passed, 37 skipped, 10 todo; quick list 7:41:52 to
7:52:47 AM, 177 files, 1,739 passed; enemies 7:53:12 to 7:57:26 AM, 185 files, 5,634 passed; build 8:03:42
to 8:04:10 AM, 996 files, 157,869,189 B. Beside the first two minutes of that folder run stood one `git log`
and two mails of mine, no run.

NOT RUN: the whole `npm test` (the lead's rule T51); `tests/sim/boss/runner-chase.measure.test.ts` itself
(skipped unless `RUNNER_CHASE` is set: `tsc` alone holds the new line); the replay on the joined tree (next).

### The stored rides this seat moves: ONE, by name

MEASURED by `node tools/replay.mjs --twice --all-rates` on c2046953 (main c1274b26 + J2; alone, 8:04:28 to
9:25:18 AM, exit 1): 16 of 17 replays equal at every checkpoint, at the end, and at 30, 60 and 120 pictures a
second. The one that moves:

| Stored ride | First checkpoint that differs |
| --- | --- |
| `judged/la1-10-all-seed-20261203-ipad.json` | 63 of 187, `livePlay`, step 19,272, world tick 18,743 |

LA1.10's first fight is the stronger Warlord; no other stored ride of the seventeen rides a level that holds a
Warlord (la1-1, la1-5 and la7-5 hold none: the table below). The five rides of la1-5 that my replay on the
old main 82bb6099 showed moved (the block below) are equal on this main, as T56 recorded them: MEASURED.
Why they moved then: UNKNOWN; LA1.5 holds no Warlord by the data, so it was nothing of the keep or the turns.

NOT RUN on the joined tree c4286167, and why: the joined head holds no recording of its own yet (the lead,
8:21 AM: the boss cure fails 15 of 17 at `bossWarning`, the recording "begins now"), and `bossWarning` comes
before any tell of a Warlord, so a replay there cannot tell this seat's rides from the join's. The code that
moves a ride is the same in both trees (`warlord.ts`; `bombardier.ts` is answered by no signature), and the
prints of the 32 rides of `warlord-guards-turns.test.ts` are the same line for line on c2046953 and c4286167
(MEASURED: 0 of 32 differ). The replay is run when the round's main, with its recording, is merged under.

### The levels that hold a Warlord (for the riders' twenties)

Read from `src/data` (`levels`, the fights' `role`) by a probe, not committed: STATED. Thirty-two levels.
`+` is the stronger form.

LA1.6, LA1.8, LA1.9+, LA1.10+; LA2.3, LA2.6, LA2.8+, LA2.10+; LA3.4, LA3.6, LA3.8+, LA3.10+; LA4.4, LA4.6,
LA4.8+, LA4.9+; LA5.2, LA5.5, LA5.7+, LA5.9+; LA6.3, LA6.5, LA6.8+, LA6.9+; LA7.4, LA7.6, LA7.8+, LA7.10+;
LA8.1, LA8.4, LA8.7+, LA8.9+.

### THE STILL KNIGHT, whole (the lead's case 1 of 3:11 AM MT; `tests/sim/boss/warlord-guards-keep.test.ts`)

The reader landed with T56 (`harmlessAt` in `takeHits` of `src/sim/rider/index.ts`). The todo is four tests,
one a ride of the knight who stands still (land 1, both forms, both seeds of the bed; eight tells a ride):
guards that walked when a tell began and stood nearer than `warlord.guard_keep_L` walk out; no guard hurts
him by touch from the tell's first tick to its last; the check is no empty one (guards' bodies stand over his
hurt circle in the tells); after the tell they come on, begin cards, and hit him by touch and by card again.
The first test of all eight rides (the kiter's too) now holds no touch in a tell beside the word.

| Ride (the knight who stands still) | Walked out | Guard-ticks over his hurt circle in the tells | Touches that hurt there | After: came on | cards begun | hits by touch | by card |
| --- | --- | --- | --- | --- | --- | --- | --- |
| plain, seed 20261202 | 26 | 331 | 0 | 32 | 18 | 38 | 2 |
| plain, seed 20261203 | 25 | 350 | 0 | 33 | 14 | 34 | 2 |
| stronger, seed 20261202 | 24 | 354 | 0 | 29 | 23 | 51 | 3 |
| stronger, seed 20261203 | 24 | 356 | 0 | 30 | 22 | 51 | 3 |

MEASURED (the test's prints, in the folder run). Before the reader the same four rides took 8, 9, 8 and 9
touches of guards inside the tells (the folder run on 3fb54f8e, 6:56 AM MT, the print A GUARD'S CARD UNDER WAY).

THE RED, and how: the reader is main's, so no commit of mine could be red without it. With the reader taken
out in my tree (`harmlessAt(e, now)` struck from the one line of `takeHits`; a probe, put back by
`git checkout`, never committed) the two files show 9 failed, 17 passed: the four of THE STILL KNIGHT, the
four standing rides of the first test, and the sent guard's touch. With it: 26 passed.

### The sent guard's touch (LA3-blighted-mire.md l.141 "harmless while moving"; `tests/sim/boss/warlord-sent-ride.test.ts`)

The todo is a test. The bed's kiter keeps away from every body, so with him alone the check was empty (a guard
stood over his hurt circle on 0 guard-ticks of the sendings: MEASURED). The test therefore rides a second
knight, said where it is done: he rides straight to the bank the guards are sent to and stands on it while a
sending names one. His input is a steer of the contract's grid; nothing of the game is written.

| Ride | The knight at the bank: guard-ticks over his hurt circle, of the sendings' guard-ticks | Touches that hurt | The kiter: over his circle | Touches |
| --- | --- | --- | --- | --- |
| plain, seed 20261202 | 490 of 2,534 | 0 | 0 of 3,549 | 0 |
| plain, seed 20261203 | 607 of 3,038 | 0 | 0 of 3,936 | 0 |
| stronger, seed 20261202 | 812 of 2,662 | 0 | 0 of 3,936 | 0 |
| stronger, seed 20261203 | 1,385 of 3,494 | 0 | 0 of 3,936 | 0 |

### THE PLAIN ANSWER (a seam asked by SIGNS B, 7:22 AM MT; ENEMIES-bosses.md l.144, l.145)

`BombardierSeams.before` may answer `{ plain: true }`: the Keg Lob takes the attack's place at once
(`plainInstead`), the kegs come back first as before any attack of the loop, the attack is not asked for
again, and what follows the attack in the loop follows the lob. It is for a signature whose own way to an
attack has failed (the Hammer Warden's walk to a Slam that did not arrive), as the kit's own walk before a
Powder Ring ends. No signature answers it yet: no ride moves by it.
RED 3ad36025 (the test alone): `tests/sim/boss/bombardier.test.ts` 1 failed, 68 passed, and tsc 1.
Cure f2973803: tsc 0; the fifteen files of the Bombardier 336 passed, 1 todo (before the join).

### RIDES_WITH and the Citadel's Slam (c4286167)

`tests/sim/boss/runner-chase.measure.test.ts`: `makeMind({ ...RIDES_WITH, data, seed, ...plan(), ...` with the
reason at the call (the measure asks what the Runner's chase does to the rider the tables ride). `RIDES_WITH`
is empty in this round: no ride of the measure moves by it (STATED; the file was not run).
`tests/sim/boss/bombardier-ring-wall.test.ts`: SIGNS B's cure of OWED O1851 (6597d102) is in the joined head.
The `continue` that left three riders of land 6 out of the kegs' check is gone, `OFF_THE_WALL` with it, and
the todo is a test of that land by name. MEASURED: the file 14 passed; land 6's farthest keg 3.46 L (the
rider in the middle), 5.98 L (at the wall, across), 5.98 L (at the wall, a quarter round), 5.74 L (pressed),
4.58 L (circling) from the middle of a ring of 6 L. No check was taken away: three were added.

### The turns' figures on this tree (the rides moved with T56: every one of the 32 prints differs from e7a0a574's)

After: the prints of `warlord-guards-turns.test.ts` in the folder run on c4286167, MEASURED. Before: the same
file on the same tree with the cure e7a0a574 taken out of `warlord.ts` (a probe, 9:57:25 to 10:02:42 AM,
36 of 36 red as they must be, the file put back by `git checkout`, never committed): STATED.

| The 16 rides of lands 1 and 3 with no horn | Before | After |
| --- | --- | --- |
| ticks with two cards or more, the 8 riding rides | 282 to 2,313 a ride | 0 in every ride |
| the same, the 8 standing rides | 2,967 to 8,705 a ride | 0 in every ride |
| cards begun, riding | 22 to 105 | 20 to 79 |
| cards begun, standing | 160 to 325 | 89 to 177 |
| harm by the guards' cards, riding, the 8 summed | 314.9 | 138.5 (-56%) |
| harm by their touch, riding | 867.0 | 1,216.2 (+40%) |
| both, riding | 1,181.9 | 1,354.7 (+15%) |
| harm by the cards, standing | 6,813.9 | 4,258.6 (-38%) |
| harm by their touch, standing | 26,940.9 | 28,136.1 (+4%) |
| both, standing | 33,754.8 | 32,394.7 (-4%) |

The same shape as on e7a0a574, which the lead ruled on at 8:09 AM (PICK (1) YES, nothing built; PICK (2) YES):
the cards' harm to the riding knight falls by more than half, cards and touch together do not fall for him.
The wait of one ready guard: 5 steps at most in all 16 rides, no wait longer than the guards alive (HELD by
the test). Printed and not held: the longest idle run is 9 steps in one ride (land 3, the stronger form, seed
20261202, riding; it was 10 in seed 20261203 on e7a0a574), 6 in one, 5 in the other fourteen; of 643 guards
that stood ready on a step 99 began no card (10 of 82 riding, 89 of 561 standing).
The 16 rides with the horn (the turn and the ice): two cards at once on 21 and 52 ticks of two riding rides
and 91, 14, 85 and 96 of four standing ones, in 16 stretches, every one from a thaw; the cards' harm riding
696.0 to 359.1 (-48%), the touch 1,495.7 to 2,196.3 (+47%), both +17%; standing -21%, +13%, +5%.

### The standard at no health and still a target for one tick (the lead's question of 9:17 AM MT)

READ in the code of this tree, not measured by a test of mine: STATED.
How it comes about: the hit that empties the planted standard's bar lands in `weapons.fire`; the frame tells
the role on that hit (`hit`, `tend(..., false)`), which topples the standard and says that it lies on the
hit's own tick. `Enemy.targetable` of the standard's body is written only where the role places the body
(`tend(..., true)`), in `boss.move`, which ran BEFORE `weapons.fire` on that tick. So from the hit to the
role's next step the body shows no health and `targetable: true`; on the next tick `boss.move` writes it no
target before any weapon fires.
Can a hit land on it in that tick: no. The frame's `damage` (src/sim/boss/index.ts) answers a body of no
health first of all: `{ dealt: 0, killed: false }`, nothing lowered, no `enemyHit` said, the role not told.
A weapon that picks its target by `targetable` after the toppling hit on that same tick may spend that tick's
shot at it; that shot deals nothing. The standard cannot topple twice (its bar is the one count, and `struck`
lets one fall a loop), and its bar is full again the tick it stands.
MY PICK: no fault of play; a tidy of one line is possible (the role writes `targetable` false on the hit's
own tick, where it already says that the standard lies), red first, for the round after J2, built only on the
lead's word.

### Disk

1,543 MB free at 10:03 AM MT (1,560 before the fetch of c7b52d26; the fetch by full sha and the merge took
13 MB). I stop under 1,200 and say so.

## J2: THE TURNS OF THE GUARDS (ENEMIES-bosses.md l.485 "Only one guard attack is allowed at a time"), built; NOT YET A HAND-IN

Signed J2. Written Dec 7, 2026, 7:07 AM MT (the machine's clock, read). The lead's rulings of Dec 7, 2026, 4:44 AM and 4:50 AM MT.
Shas, over `bb9fbf142668bbecde0c59569c8a322abf87e912` (the keep): `b1f6d54b076a4d3be1e07b42c9a69dd04e68d288` (RED, the tests alone), `e7a0a574849621f55b3a7c5c8d5fd161517b68ff` (the cure, `src/sim/boss/warlord.ts` alone), `3fb54f8e7c4fb7531037bc85493df3c41878bd06` (the merge of SIGNS A's `85ef0b75002470a96ec8e9bd088072472b24b36b`, one test file of theirs; below, THE RED IT SHOWED). Main under them: `82bb60995024b81c7349015be89c2c66b506280a`.
It is not a hand-in: the ONE sha waits for the main of the landing that holds the reader of `Enemy.harmlessUntil` (the keep's touch half, a todo by name until then).

### What is built

- `turnOf` of `src/sim/boss/warlord.ts`, read by `writeGuards` on every tick of the fight: while the card of any guard is under way every guard carries `Enemy.holdAttackUntil` = the tick after its next step; when none is, one guard carries none and every other carries that hold. The turn passes down the bag's order (the ids rising, the order the guards were born in), a guard a step, round to the first. It refuses the BEGINNING of a card only (`mayStart` of the enemies asks the hold where a card begins); a card under way runs out.
- State: one field of the bag, `guardTurn` (the id of the guard that last had the turn, or null), JSON-safe, under the role's one key.
- No switch, no number of the game typed, no file but `warlord.ts` in `src/`.
- PICK (ENEMIES-bosses.md l.485 names no turn for a guard that may not begin a card): a guard a stagger's pause or a beat's grace holds at that step is passed over for the turn, and no turn is given while the hold of a tell or of a beat's walk holds them all. To undo: the two conditions of `turnOf` that read the bag's holds. Marked in the code.
- PICK (l.485 names no order): the bag's order, the ids rising; a guard that falls takes no turn from the one behind it. Ruled by the lead at 4:44 AM ("the turn passing down the order of the bag a guard a step"); said here because the code keeps the id and not a place in the bag.

### Clause (1): what UNDER WAY spans, by `Enemy.act`

Every state of `Enemy.act` but `move`: the tell, the strike and the recovery. The enemies tell no wind-up state. STATED (my probe on the rides below, not held by a test; the lengths are the enemies' data, 60 ticks a second):

| card (kind of guard) | tell | strike | recovery | whole |
|---|---|---|---|---|
| Hook (Swarmer: boar raider, bog drowned) | 42 | 6 | 20 | 68 ticks |
| Cut-in (Pack Flanker: gargoyle hound, marsh leech) | 44 | 16 | 27 | 87 ticks |
| Shield Shove (Heavy Shieldbearer: ogre knight, mire troll) | 51 | 9 | 33 | 93 ticks |

So YES: the recovery of one guard (20, 27 or 33 ticks) holds the next guard's beginning. If the recovery should not count, it is one condition of `turnOf` (`e.act.state !== 'move'` becomes tell or strike); I did not build that: the ruling says the card whole.

### Clause (2): the guard that is stopped in its card, by the code

- KILLED: `gone`; `turnOf` passes it over at once and `tidy` drops it from the bag on the role's next tick. A guard the weapons kill on a tick was still read by the role on that tick (the step order: boss.move before weapons.fire), so for that one step its card still held the others.
- FROZEN or STUNNED: both write `Enemy.stunUntil` (src/sim/weapons/frame.ts l.1141 and l.1174). The enemies' `think` (src/sim/enemies/index.ts l.1598, l.1754) calls `standStill` (l.1338), which moves the card's end a tick later on every tick it stands; `Enemy.act` keeps its state. So the rules keep a frozen card under way (my STOP of 4:50 AM). Ruled: `turnOf` passes a guard over while `next step < Enemy.stunUntil`, as a card under way and for the turn; the card is not touched and runs on at the thaw (BALANCE-build.md l.94, LR80).
- THROWN or PUSHED: the card runs on; nothing of the turn changes.
- ROOTED in a travelling strike: the enemies stop the body and enter the recovery at the stop point (src/sim/enemies/index.ts l.1644 to l.1646); the card stays under way to the recovery's end.

### Clause (3): the 16 rides, before (b1f6d54b, without the cure) and after (e7a0a574)

MEASURED by `tests/sim/boss/warlord-guards-turns.test.ts` (its own prints: before from the RED run of 5:24 to 5:29 AM, after from the folder's run of 5:30 to 5:40 AM). Lands 1 and 3, both forms, both bed seeds (20261202, 20261203), the knight who rides (the bed's rider) and the knight who stands still; his health is filled before every tick. "Ready" is read by a twin of the game (a copy of the state stepped once with the holds taken off): a guard is ready on a step when its owner would begin a card there if it were free.

| ride (18,000 ticks of fight each) | ticks with 2+ cards, before -> after | cards begun | guards that began one | greatest share of one guard | longest run of idle steps with a guard ready (guards living) | longest wait of one ready guard | guards ready on an idle step / began none (idle steps each stood ready) | harm by cards | harm by touch |
|---|---|---|---|---|---|---|---|---|---|
| land 1, plain, seed ..2, rides | 1,477 -> 0 | 99 -> 65 | 18 -> 6 | 31 of 65 (0.48) | 5 (6) | 5 (6) | 7 / 1 (1) | 23.0 -> 5.8 | 40.3 -> 86.3 |
| land 1, plain, seed ..3, rides | 683 -> 0 | 55 -> 68 | 11 -> 9 | 28 of 68 (0.41) | 5 (6) | 5 (6) | 10 / 1 (1) | 0.0 -> 0.0 | 5.8 -> 23.0 |
| land 1, stronger, seed ..2, rides | 872 -> 0 | 61 -> 67 | 11 -> 22 | 8 of 67 (0.12) | 6 (6) | 5 (6) | 23 / 1 (1) | 12.4 -> 12.4 | 93.0 -> 440.2 |
| land 1, stronger, seed ..3, rides | 832 -> 0 | 49 -> 76 | 11 -> 15 | 18 of 76 (0.24) | 5 (6) | 5 (6) | 15 / 0 (none) | 12.4 -> 0.0 | 37.2 -> 210.8 |
| land 3, plain, seed ..2, rides | 391 -> 0 | 26 -> 21 | 10 -> 6 | 11 of 21 (0.52) | 5 (6) | 5 (6) | 9 / 3 (5, 1, 3) | 12.4 -> 6.2 | 31.1 -> 62.1 |
| land 3, plain, seed ..3, rides | 742 -> 0 | 39 -> 22 | 16 -> 5 | 8 of 22 (0.36) | 5 (6) | 5 (6) | 6 / 1 (1) | 49.7 -> 0.0 | 31.1 -> 31.1 |
| land 3, stronger, seed ..2, rides | 2,154 -> 0 | 111 -> 71 | 29 -> 25 | 10 of 71 (0.14) | 5 (6) | 5 (6) | 25 / 0 (none) | 89.7 -> 103.5 | 503.5 -> 572.5 |
| land 3, stronger, seed ..3, rides | 2,225 -> 0 | 96 -> 61 | 33 -> 16 | 9 of 61 (0.15) | 10 (6) | 5 (6) | 19 / 3 (1, 4, 2) | 186.2 -> 41.4 | 503.5 -> 358.6 |
| land 1, plain, seed ..2, still | 8,705 -> 0 | 325 -> 176 | 102 -> 95 | 8 of 176 (0.05) | 5 (6) | 5 (6) | 100 / 9 (1, 1, 2, 1, 2, 1, 1, 1, 9) | 736.0 -> 494.5 | 4571.3 -> 4939.3 |
| land 1, plain, seed ..3, still | 8,682 -> 0 | 321 -> 177 | 110 -> 97 | 7 of 177 (0.04) | 5 (6) | 5 (6) | 97 / 7 (2, 1, 1, 3, 1, 1, 4) | 776.3 -> 356.5 | 4617.3 -> 5008.3 |
| land 1, stronger, seed ..2, still | 6,074 -> 0 | 251 -> 160 | 79 -> 58 | 9 of 160 (0.06) | 5 (6) | 5 (6) | 65 / 9 (1, 2, 2, 2, 2, 2, 1, 1, 4) | 644.8 -> 322.4 | 5146.0 -> 5437.4 |
| land 1, stronger, seed ..3, still | 6,189 -> 0 | 254 -> 164 | 81 -> 62 | 10 of 164 (0.06) | 5 (6) | 5 (6) | 68 / 10 (4, 3, 2, 1, 2, 2, 1, 1, 2, 1) | 626.2 -> 310.0 | 5084.0 -> 5518.0 |
| land 3, plain, seed ..2, still | 4,501 -> 0 | 180 -> 95 | 86 -> 55 | 8 of 95 (0.08) | 5 (6) | 5 (6) | 70 / 15 (1, 3, 1, 6, 1, 1, 1, 3, 1, 3, 1, 3, 1, 2, 3) | 664.8 -> 422.5 | 3789.9 -> 3510.3 |
| land 3, plain, seed ..3, still | 4,414 -> 0 | 179 -> 95 | 84 -> 57 | 7 of 95 (0.07) | 5 (6) | 5 (6) | 73 / 17 (2, 1, 2, 1, 3, 1, 1, 2, 3, 1, 3, 1, 3, 1, 1, 1, 1) | 602.7 -> 397.6 | 3802.4 -> 3466.9 |
| land 3, stronger, seed ..2, still | 3,431 -> 0 | 162 -> 89 | 66 -> 32 | 12 of 89 (0.13) | 5 (6) | 5 (6) | 41 / 10 (2, 1, 1, 1, 1, 1, 2, 1, 1, 1) | 544.9 -> 441.4 | 4158.9 -> 3965.8 |
| land 3, stronger, seed ..3, still | 2,967 -> 0 | 160 -> 94 | 64 -> 37 | 11 of 94 (0.12) | 5 (6) | 5 (6) | 47 / 12 (2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 2, 3) | 496.6 -> 351.7 | 4710.7 -> 4455.5 |
| SUM, the knight who rides | 9,376 -> 0 | 536 -> 451 | | | | | | 385.8 -> 169.3 (-56%) | 1,245.5 -> 1,784.6 (+43%); both 1,631.3 -> 1,953.9 (+20%) |
| SUM, the knight who stands still | 44,963 -> 0 | 1832 -> 1050 | | | | | | 5,092.3 -> 3,096.6 (-39%) | 35,880.5 -> 36,301.5 (+1%); both 40,972.8 -> 39,398.1 (-4%) |

SAID STRAIGHT:

- TWO OR MORE CARDS UNDER WAY: 0 ticks in all 16 rides (before: 391 to 8,705 a ride). No card begun beside another (before: 1,423 in the 16 rides, 661 of them beside two; 4 at most at once). HELD by the test.
- CARDS BEGUN: a riding knight 21 to 76 a ride (before 26 to 111); a still knight 89 to 177 (before 160 to 325).
- THE LONGEST IDLE RUN while a guard stood ready: 5 or 6 steps with 6 guards living in 15 rides; in ONE ride (land 3, the stronger form, seed 20261203, the knight who rides) one run of 10 steps with 6 guards living. That is over your "no more than the guards that live". By my probe (STATED): ticks 9,991 to 10,000, guard 16 stood ready 5 steps and no longer, then guard 15 stood ready 5 steps, each while the turn stood at other guards; neither waited as many steps as guards lived. What the test HOLDS is therefore the wait of ONE guard: no guard that stood ready step after step waited more steps than guards lived (0 in all 16 rides; the longest wait 5 with 6 living). The run of all guards together is printed and not held. I did not tune anything to hide it.
- THE SHARE OF EACH GUARD: your "none at 0 where it lived and stood in reach" is NOT met to the letter. Of 675 guards that stood ready on some idle step, 99 began no card; each of those stood ready on 1 to 9 idle steps in its whole life (the last column), never as many steps running as guards lived. Why (STATED): a guard is ready for a few steps (its reach, its own places and budget are the enemies'), the turn is at another guard on those steps, and when its turn comes it is ready no more or a card has begun. The greatest share of one guard is 0.04 to 0.52 of a ride's cards.
- HARM TO THE KNIGHT BY THE GUARDS, a ride (his health filled every tick, so it is what the hits would take): BY THEIR CARDS it falls by MORE THAN HALF for the knight who rides, in sum 385.8 to 169.3 (minus 56%), and by 39% for the still knight (5,092.3 to 3,096.6). BY THEIR TOUCH it RISES for the knight who rides, 1,245.5 to 1,784.6 (plus 43%): guards that may not begin a card walk on at him. Cards and touch together: a riding knight 1,631.3 to 1,953.9 (plus 20%), a still knight 40,972.8 to 39,398.1 (minus 4%). Single rides in which the cards' harm falls by half or more: land 1 plain ..2 rides 23.0 to 5.8; land 1 stronger ..3 rides 12.4 to 0; land 3 plain ..3 rides 49.7 to 0 (cards and touch 80.8 to 31.1, the one ride whose whole harm falls by more than half); land 3 stronger ..3 rides 186.2 to 41.4; land 1 plain ..3 still 776.3 to 356.5; land 1 stronger ..3 still 626.2 to 310.0. The riding rides are few hits each (hits of cards a ride: 0 to 14 before, 0 to 8 after; the still knight 38 to 69 before, 26 to 44 after), so a riding ride's figure is loose; the sums and the still knight's rides are the firmer ones. Yours to rule on a gap: I built none.

### Clauses (a), (b), (c): the turn and the ice

(c) MEASURED by the same file: the same 16 rides with the Frost Horn's evolved form laid into the build (the weapon that freezes; laid in by the test, no number typed).

| ride with the Frost Horn laid in | ticks with 2+ cards, before -> after | stretches of two after / begun at a thaw | most at once after | begun beside a running card after (beside two) | cards begun | guards' ticks standing still after |
|---|---|---|---|---|---|---|
| land 1, plain, seed ..2, rides | 1,632 -> 0 | 0 / 0 | 1 | 0 (0) | 89 -> 79 | 1,455 |
| land 1, plain, seed ..3, rides | 2,479 -> 69 | 1 / 1 | 2 | 0 (0) | 113 -> 68 | 1,993 |
| land 1, stronger, seed ..2, rides | 549 -> 17 | 1 / 1 | 2 | 0 (0) | 61 -> 60 | 2,042 |
| land 1, stronger, seed ..3, rides | 1,413 -> 87 | 3 / 3 | 2 | 0 (0) | 80 -> 72 | 1,278 |
| land 3, plain, seed ..2, rides | 715 -> 0 | 0 / 0 | 1 | 0 (0) | 44 -> 27 | 660 |
| land 3, plain, seed ..3, rides | 851 -> 0 | 0 / 0 | 1 | 0 (0) | 58 -> 34 | 1,437 |
| land 3, stronger, seed ..2, rides | 1,200 -> 0 | 0 / 0 | 1 | 0 (0) | 78 -> 53 | 841 |
| land 3, stronger, seed ..3, rides | 1,360 -> 0 | 0 / 0 | 1 | 0 (0) | 77 -> 49 | 440 |
| land 1, plain, seed ..2, still | 4,710 -> 91 | 4 / 4 | 2 | 0 (0) | 219 -> 151 | 4,403 |
| land 1, plain, seed ..3, still | 4,391 -> 14 | 1 / 1 | 2 | 0 (0) | 212 -> 153 | 4,416 |
| land 1, stronger, seed ..2, still | 2,763 -> 85 | 4 / 4 | 2 | 0 (0) | 133 -> 127 | 4,279 |
| land 1, stronger, seed ..3, still | 2,798 -> 96 | 4 / 4 | 2 | 0 (0) | 134 -> 128 | 3,818 |
| land 3, plain, seed ..2, still | 2,946 -> 0 | 0 / 0 | 1 | 0 (0) | 119 -> 76 | 2,751 |
| land 3, plain, seed ..3, still | 2,956 -> 0 | 0 / 0 | 1 | 0 (0) | 118 -> 77 | 2,619 |
| land 3, stronger, seed ..2, still | 1,545 -> 0 | 0 / 0 | 1 | 0 (0) | 106 -> 79 | 2,550 |
| land 3, stronger, seed ..3, still | 1,224 -> 0 | 0 / 0 | 1 | 0 (0) | 84 -> 66 | 2,935 |
| SUM | 33,532 -> 459 | 18 / 18 | 2 | 0 (0) | 1725 -> 1299 | 37,917 |

After the cure: 459 ticks with two cards under way, in 18 stretches, ALL 18 begun at a thaw (the tick a still guard's card ran on); 2 at most at once; 0 cards begun beside a running one, 0 beside two; the rides of land 3 show none. Before: 33,532 ticks in 691 stretches, 40 of them from a thaw, 844 cards begun beside another's (169 beside two), 4 at most at once. HELD: every stretch begins at a thaw, none begun beside one or two.

(a) and (b), MEASURED by 4 rides of trials in the same file (lands 1 and 3, the plain form, seed 20261202, the still knight; on a guard in the first step of its tell the test casts the weapons' own Freeze, `modules.weapons.freeze`, or writes a stun as the weapons write it):

| land, how | trials (the guard fell in) | turn passed on at the next step | another guard began a card in the freeze (cards; soonest) | card ran on at the thaw from the same point | struck on its tick | two at once from the thaw (ticks) | stretches of two / from a thaw | begun beside one (beside two) |
|---|---|---|---|---|---|---|---|---|
| land 1, Freeze | 90 (30) | 90 | 82 (115; 2 steps) | 68 | 61 | 43 (1,583) | 43 / 43 | 0 (0) |
| land 1, stun | 90 (30) | 90 | 82 (115; 2 steps) | 68 | 61 | 43 (1,583) | 43 / 43 | 0 (0) |
| land 3, Freeze | 47 (10) | 46 | 43 (51; 2 steps) | 41 | 39 | 20 (588) | 20 / 20 | 0 (0) |
| land 3, stun | 47 (10) | 46 | 43 (51; 2 steps) | 41 | 39 | 20 (588) | 20 / 20 | 0 (0) |

A stun reads the same as a Freeze to the tick. The one trial of land 3 that is not among the 46: the test reads the turn only on a step where no other card is under way, no guard fell on that tick, no hold of the bag's holds them all and another guard may take it; at that trial's next step one of these stood. Which one is UNKNOWN (not counted apart). Of the trials whose card did not run on at the thaw, the guard fell while it stood still (the column in brackets counts those; land 1: 90 = 68 + 22 that fell still, 8 more fell later; land 3: 47 = 41 + 6, 4 later, STATED by the sums); a card that ran on and did not strike is a guard that fell between the thaw and the strike. A third guard stood ready on 296 (land 1) and 239 (land 3) of the steps on which two cards ran, and began none. In the role's fixture (tests/sim/boss/warlord.test.ts) the same is held on written cards: the turn passes a still guard by at the next step and never names it; the role writes nothing on its card; from the step it runs on no guard is free, so no third begins beside two.

### The 13 older tests of the hold's exact tick, worded anew; no check taken away

`t` is the tick the test reads on; the turn's hold is `t + 2` (the tick after the guard's next step).

| # | file, test | old | new |
|---|---|---|---|
| 1 | beat.test.ts, "staggers, what it takes from the guards: the glow of the guards named falls while the stand lasts, the guards named begin no attack for the seconds given, and only the Warlord's own guards are kept" | a guard not named: hold undefined; the named guard after its pause: undefined | a guard not named: undefined or `t + 2`, exactly one of those not named undefined, none with any other tick; after the pause: undefined or `t + 2`, exactly one of all guards undefined, none with any other tick. The named guard's own hold (`at + ticks(short)`) as before |
| 2 | beat.test.ts, "a beat's guardsTo: on every tick the sending stands each living guard carries the place ... and its next step is free (LA3-blighted-mire.md l.141; OWED O297)" | after the beat every guard: no hold past its next step (`left + 1`) | exactly one guard so; every other `left + 2` and no other tick |
| 3 | warlord.test.ts, "guards begin no attack in the Warlord's own tells: each living guard holds to the tell's end, and the hold of the tell is taken off after it: what stands then is the turn's alone (l.485; Enemy.holdAttackUntil)" (the name's end is new) | in a rest and after the tell: every guard undefined | one guard undefined, every other `t + 2`, none with any other tick; after the tell also: no guard carries the tell's end |
| 4 | warlord.test.ts, "in the Warlord's own tells each living guard carries, on every tick, the place warlord.guard_keep_L ... (l.485)" | every tick of the tell: hold = the tell's end `u`; after it: undefined | `u` on every guard on every tick but the tell's last; on its last tick (`t + 1 = u`) `u` on exactly one guard (the one whose turn it is; `u` refuses nothing at its next step) and `u + 1` on every other; after it: no guard carries `u`, one undefined, the others `t + 2` |
| 5 | warlord.test.ts, "a data set that names no warlord.guard_keep_L sends no guard in a tell: ... (l.485; namedOrNull)" | every tick of the tell: `u` | as row 4 |
| 6 to 13 | warlord-guards-keep.test.ts, the eight rides "<form>, seed <seed>, the knight who <rides / stands still>: on every tick of a tell each living guard carries the place ... and the tick the tell ends no guard is sent, held or harmless" | `kept` counted a guard with any hold past `t` on the first tick after the tell: 0 | `kept` counts a hold past `t + 2`: 0; and beside it `freed` (the guards free at their next step) equals `turn` (1 where guards live and no card of a guard is under way, 0 where one is) |

The todo "only one guard attack is allowed at a time" of warlord.test.ts is now four tests of the role's fixture (the turn down the bag's order; a card under way in its tell, strike and recovery frees none; the still guard passed over and no third beside two; a still guard takes no turn and a fallen guard takes none from the one behind). The todo "no guard may cut off the rider's way out" stands: the next row, asked before picked.

### THE RED IT SHOWED (not of the turn), and its cure: tests/sim/boss/warlord-la7-ride.test.ts, SIGNS A's

MEASURED on e7a0a574, the folder alone: 1 failed, "the stronger form, seed 20261202: while the stilts are not planted wide its body stands solid against him ...", l.179 `other.into.neither` 1, wanted 0.
STATED (my probe, removed, not committed): tick 3,988; the Herald ends a Reave and steps back toward its banner (l.513; phase `back`) at Slow, 0.03 L a tick for two ticks, at a knight who stands on its rim and moved 0.00003 L. The test counts the fall of the distance as his step. On the tree without the cure 9 of 120 rides of other seeds count the same (each in phase `back`, the body moved, the knight came no nearer the place the body stood on); with the cure 9 of 120. The turn changed which guard attacks when, so the ride of that seed is another ride.
RULED by the lead at 5:49 AM: E (SIGNS A) mends `ride()` himself (a step is his only where he stands nearer the place the body stood on before the step; the body's strides at him counted beside it and printed; the two checks stand), ONE sha of his over main 82bb6099, which I merge under mine. His sha `85ef0b75002470a96ec8e9bd088072472b24b36b` (one commit, one file; `stepOf`; his mail of 6:10 AM) is merged as `3fb54f8e7c4fb7531037bc85493df3c41878bd06`.
MEASURED on 3fb54f8e in the folder's run (6:56:14 to 7:06:35 AM): `tests/sim/boss/warlord-la7-ride.test.ts` 14 of 14, its own two seeds in both forms and the plain form of seeds 20261207 and 20261252 among them. Its prints on my head: seed 20261207, the body's strides at him 0; seed 20261252, 1 stride, laid over him once, 0.0086 L inside the rim at the deepest, 1 tick (the turn makes those rides other rides than on main, as his file says).

### MEASURED (each run niced 15, one at a time)

| what | on | when (AM MT, Dec 7) | result |
|---|---|---|---|
| the five files of the turns, RED | b1f6d54b | 5:24:04 to 5:29:01 | 4 files failed, 1 passed; 53 failed, 163 passed, 4 todo (220) |
| `npx vitest run tests/sim/boss` | e7a0a574 | 5:30:13 to 5:40:11 | 290 files: 285 passed, 1 FAILED, 4 skipped; 4,789 passed, 1 failed, 37 skipped, 12 todo (the red above) |
| `npx vitest run tests/sim/boss` | 3fb54f8e | 6:56:14 to 7:06:35 | 290 files: 286 passed, 4 skipped; 4,796 passed, 0 failed, 37 skipped, 12 todo |
| tsc --noEmit | b1f6d54b, e7a0a574, 3fb54f8e | | 0 on each |
| the quick list (contract, integration, loop, sound, engine-math, no-clock, bots/replays, rider/walls-clip) | e7a0a574 | 5:44:57 to 5:55:45 | 174 files passed; 1,687 passed, 37 skipped, 4 todo |
| `npx vitest run tests/sim/enemies` | e7a0a574 | 5:56:12 to 6:00:38 | 182 files passed; 5,574 passed, 1 skipped, 1 todo |
| `npm run build` | e7a0a574 | 6:00:56 to 6:01:18 | exit 0; 987 files, 151,859,228 B |
| `node tools/replay.mjs --twice --all-rates` | e7a0a574 | 6:01:34 to 6:54:13 | exit 1; 10 of 16 equal (below) |

BESIDE THE RUNS, said: the folder's runs stood alone. Beside the quick list: one `git push` of e7a0a574 (your order of 5:49 AM) and reads of logs; beside the enemies' run and the build: one read of a file by `gh api` and two mails; beside the replay: the draft of this block in /tmp. No other run, no probe, no edit of the tree beside any of them. The quick list, the enemies' folder, the build and the replay are NOT run on 3fb54f8e (it differs from e7a0a574 by SIGNS A's one test file of tests/sim/boss); all are run anew on the ONE sha.
The folder against the keep's (dfcf63b2: 289 files, 4,750 passed, 37 skipped, 13 todo): one file more (warlord-guards-turns.test.ts, 36 tests), 46 tests more passed (36 of the new file, 4 of the fixture in the todo's place, 6 of SIGNS A's file), one todo fewer.
Free disk 2,210 MB at 7:07 AM.

### The stored rides the turns move

MEASURED by the replay on e7a0a574 against the keep's (dfcf63b2, /tmp/replay13.log); nothing stored, nothing recorded.

- NO stored ride moves that did not move before: the same six files fail and the same ten are equal at every checkpoint and at the end, at 30, 60 and 120 pictures a second, twice.
- `judged/la1-10-all-seed-20261203-ipad.json` MOVES SOONER by the turns: its first differing checkpoint is now 63 of 191 (beforeChest, step 18,634, world tick 18,192); with the keep alone it was 66 of 191 (livePlay, step 19,297, tick 18,793). The turns are a MOVER of this ride by name.
- The five rides of la1-5 first differ where they did with the keep: `replays/la1-5-all-seed-0.json` checkpoint 47 of 140 (step 14,121, tick 13,800); `judged/la1-5-none-seed-20261202-ipad.json` 37 of 43 (14,728; 14,588); `-phone-sideways` 37 of 42 (14,080; 13,920); `-phone-upright` 36 of 43 (14,054; 13,914); `-wide` 36 of 40 (14,052; 13,912). Whether the turns move them too is UNKNOWN from this run: they differ from that checkpoint on already, and a ride of land 1 with guards in it is moved by the turn wherever two guards would have begun together, so I name all six as rides the turns move.
- The ten equal rides (the la1-1 files) are not moved.

### Not run, not built

- The whole `npm test` (no owner runs it before a hand-in; the lead's T51).
- No stored ride recorded.
- The gap you may rule on the harm: not built. The way out (the end of l.485): not built, asked first.
- The touch half of THE STILL KNIGHT stays a todo by name until the landing's main holds the reader.
- A stamp of the block below is late by a minute: it says "written 4:39 AM MT"; the clock read 4:38:16 AM and the commit is of 4:38:52 AM.

## J2: THE GUARDS' KEEP: in the Warlord's own tells each guard is sent to the place `warlord.guard_keep_L` from the knight, harmless on its way (ENEMIES-bosses.md l.485; the lead's words of Dec 7, 2026, 3:08 and 3:11 AM MT; written 4:39 AM MT)

Signed J2. Built over the seat's O297 hand-in `a001a4c30cc51c16e211ed8bd723ea5ca40c0e51`, red first,
`src/sim/boss/warlord.ts` and its tests alone. NOT A HAND-IN YET, by the lead's word of 3:11 AM MT: "when this
round lands (the landing mail names the main; it holds the reader ...), merge that main, turn the todo into
the test of THE STILL KNIGHT whole ..., then ONE sha." Everything below is measured on the tree of
`dfcf63b2c6476b67c9350c916e3eb412c8a9a295` and is measured again on the join.

### What it holds

| Sha | What |
| --- | --- |
| `02c02540c8…` (the commit under the cure) | RED: tests alone (`tests/sim/boss/beat.test.ts`, `tests/sim/boss/warlord.test.ts`, new `tests/sim/boss/warlord-guards-keep.test.ts`) |
| `dfcf63b2c6476b67c9350c916e3eb412c8a9a295` | the cure: `src/sim/boss/warlord.ts` alone |
| this report's commit | the block you read; no code |

The plan's line (l.485, "How the guards behave"): "During the Warlord's own tells, guards keep their
distance (2 L) and do not attack." Until now the second half alone was built (`Enemy.holdAttackUntil`); the
first waited for a word of the contract by which a boss sends a helper, which O297 gave (`Enemy.goTo`).

What the role does now, in `writeGuards` and the new `keepPlace` of `src/sim/boss/warlord.ts`:

- On every tick of a tell of the Warlord's own, where no beat sends the guards (`Beat.guardsTo` stands
  before the keep), each living guard of its own carries as `Enemy.goTo` the place `warlord.guard_keep_L`
  (the data's, read `namedOrNull`) from the KNIGHT on the guard's own side of him, a pair of its own, read
  anew on every tick, so it follows a knight who rides. A guard on the knight's own place takes the side of
  the ring's middle. The place is put clear of a prop and inside the map's walls by `freeSpot` of role.ts.
- With it `Enemy.harmlessUntil`, a tick ahead, as a sending writes it.
- Both are deleted, never nulled, on the tick the tell ends, at a Rise again and at the Warlord's death.
- A data set that names no `warlord.guard_keep_L` sends no guard; the hold stands as before.
- The walk is the enemies' own, on the word, a tick later, as for a sending (their 2f0fc1dc, under a001a4c3).

### The lead's rulings this stands on

- 3:08 AM MT: "YES, and the distance is from the KNIGHT (the sentence before it is about the way out of the
  rider; the line keeps guards off him while he reads a tell of the Warlord)."
- 3:11 AM MT, (a): "YES: the keep writes Enemy.harmlessUntil as a sending does; a guard sent off in a tell of
  the Warlord hurts nobody by touch, the knight who rides into it included."
- 3:11 AM MT, (b): "YES as built today: l.485 is read as BEGIN NO ATTACK; a card of a guard already under way
  at the first step of the tell runs out with its own warning and may strike in the tell; no change, and no
  row to the enemies builder now."

### The tests (red first)

RED, `02c02540`, the three files alone, 3:16:28 to 3:16:36 AM MT: 16 failed, 152 passed, 4 todo. On the cure
the same three, 3:16:58 to 3:17:06 AM MT (the tree of dfcf63b2 less comment lines written after): 168
passed, 4 todo, 0 failed; then the whole folder on dfcf63b2 itself (below).

- `tests/sim/boss/warlord-guards-keep.test.ts` (new; the real loop with every real module; its limit the
  named `REAL_RIDE_MS` of 240,000): land 1, both forms of its Warlord, both seeds of the bed, a knight who
  rides (the bed's kiter) and THE STILL KNIGHT (no input but his answers to a hand or a chest): eight rides,
  each through eight tells with living guards. The hand of the measure is that of
  `warlord-sent-ride.test.ts` (the wave's clock put a tick before the fight, his health filled before every
  tick), said at the file's head.
  - Eight tests, one a ride: on every tick of a tell each living guard carries the place the keep from the
    knight (or the place on the ring's wall, below) and a harmless touch; no step of a walking guard leaves
    the place its step read farther but where a body presses on it; no guard begins a card at a step that
    read the hold; the tick the tell ends no guard is sent, held or harmless.
  - CASE (1), THE STILL KNIGHT, four tests: a guard that walks and stands nearer than the keep when a tell
    begins ends the tell farther off than it began and no farther than the keep; some stand on their place,
    the keep from him to a hair, at a tell's last tick; a walking guard no body presses is never nearer him
    than it began and than the keep; after the tell guards come nearer him than they stood at its last tick
    and begin cards again (no guard stays sent).
  - Its middle, "no guard hurts him to the last step of the tell": for the cards it is the test above (none
    begun); for TOUCH it is an `it.todo` BY NAME, as ordered, until the reader of `harmlessAt` is on the
    join. The word itself (`harmlessAt` true on every guard on every tick of a tell) is held now.
  - CASE (2), one test: a guard whose own card is under way when the tell begins plays it out in its order
    (tell, strike, recovery) and walks only after; every strike of a guard that lands inside a tell is of a
    card under way when the tell began; the counts are printed ride by ride (below).
- `tests/sim/boss/warlord.test.ts`, on the fixture: the todo of l.485 is four tests (the place of each
  guard on every tick, on its side, a pair of its own, harmless a tick ahead, following a knight who rides,
  the guard on his own place, both words off at the tell's end; the ring's wall; a Rise again and the death
  in a tell; a data set that names no `warlord.guard_keep_L`) and two todos by name (below).
- `tests/sim/boss/beat.test.ts`, ONE TEST REWORDED, NO CHECK TAKEN AWAY: "a Warlord that sends no guard and
  pauses none writes none of the three words" through two whole loops is now: no body carries `goTo` or
  `harmlessUntil` on a tick that is no tell of its own, none carries `pausedUntil` ever, and in its tells
  its own living guards alone carry the two. Why: the keep writes the two words in every tell with guards.
  WHAT THIS UNSAYS of the O297 block below: "a ride with no sent and no paused guard hashes as before" is
  true of a001a4c3 and NOT of this tree: every ride with a Warlord's tell among living guards moves (the
  replay, below).

### CASE (2) and the two things to state (MEASURED by the test's own print on dfcf63b2, in the folder's run)

The eight rides, 64 tells with living guards (eight a ride):

- STRIKES OF GUARDS THAT LANDED ON THE KNIGHT INSIDE A TELL: 3, in 3 of the 64 tells, all in the plain form,
  seed 20261202, each of a card under way at the tell's first tick; none of a card begun in a tell.
  - the knight who rides: the roar's tell 1763 to 1816: guard 3, already in its strike, lands Hook on 1763.
  - THE STILL KNIGHT: the call's tell 1393 to 1452: guard 5, in its own tell, lands Shield Shove on 1449.
  - THE STILL KNIGHT: the roar's tell 1537 to 1590: guard 3, in its own tell, lands Hook on 1569.
  In the other six rides: 0. goTo breaks no card off (the enemies' reader: "a card under way runs out").
  This is the lead's reading (b); the count is here so that it can be judged later.
- TOUCHES OF GUARDS INSIDE A TELL, on this tree, which has no reader of `harmlessAt`: THE STILL KNIGHT 10, 9,
  11 and 11 in his four rides (41 in 32 tells); the knight who rides 0 in his four. They are guards that
  stood on him or were pressed on him by the crowd as the tell began and walk out. With the reader (the
  rider and field builder's `65b58c120118d92e9f44601d5adc5f103433a8ef`, not on this tree) they deal
  nothing; that is the todo.
- A KNIGHT WHO RIDES INTO A SENT GUARD IN A TELL: meets a body that is harmless by touch for that tick
  (`harmlessAt`), as ruled in (a); on this tree, with no reader, its touch still hurts (STATED from the code:
  `src/sim/rider/index.ts` asks `e.contact` and `e.gone` alone). The guard does not give way to him beyond
  its walk to its place, which lies the keep from where he stands on that tick.

### NOT BUILT, todo by name in `tests/sim/boss/warlord.test.ts`

- "Only one guard attack is allowed at a time" (l.485): the plan names no order of the guards' turns. Whose
  card is under way a boss can read (`Enemy.act`, E15) and a turn it can give by the hold
  (`Enemy.holdAttackUntil`); asked of the lead as the next row, with my pick.
- "none may cut off the rider's way out" (l.485): the plan names no measure of a way out cut off.

### MEASURED on `dfcf63b2c6476b67c9350c916e3eb412c8a9a295`, each alone, niced 15, one after another

| What | When (AM MT, Dec 7) | Result |
| --- | --- | --- |
| tsc --noEmit | before the commit | exit 0 |
| `tests/sim/boss` | 3:17:54 to 3:26:09 | 289 files (285 passed, 4 skipped); 4,750 passed, 37 skipped, 13 todo, 0 failed |
| the quick list | 3:26:36 to 3:37:22 | 174 files; 1,687 passed, 37 skipped, 4 todo, 0 failed |
| `tests/sim/enemies` | 3:37:48 to 3:42:14 | 182 files; 5,574 passed, 1 skipped, 1 todo, 0 failed |
| `npm run build` | 3:42:29 to 3:42:55 | exit 0; dist 987 files, 151,858,719 B |
| the whole replay, sixteen rides, twice, all rates | 3:43:06 to 4:33:59 | exit 1; 10 of 16 equal; the log is line for line that of the O297 hand-in (c58c1da5 under a001a4c3) but for the name of the record |

Against a001a4c3's folder (288 files, 4,733 passed, 11 todo): one file, 17 tests and 2 todos more. Beside
the folder's run I pushed the two commits (one git push, `GIT_NO_LAZY_FETCH=1`); nothing else ran beside any
of the five.

### THE MOVERS (the replay; nothing stored by me)

THE KEEP MOVES NONE OF THE SIXTEEN STORED RIDES. MEASURED: the replay's log on dfcf63b2 against the log of
the O297 hand-in (the cure c58c1da5 under a001a4c3; 1:59:50 to 2:51:50 AM MT), by `diff`: one line differs, the
last, in the name of the record's file. Every first unequal checkpoint and every played hash is the same.
I expected `judged/la1-10-all-seed-20261203-ipad` to move earlier than its checkpoint 66 and it does not.

WHY, STATED from a probe of mine that is not committed (the ride's file played on this tree's loop, the
fight's bag read after every step, 107 s): LA1.10's Warchief fight stands from world tick 18180 to 19131 and
holds four tells of his own (the call at 18240, the roar at 18500, the muster at 18710, the call at 19115);
at the first tick of each NO guard of his lives (0 of 0 in the bag; four at the most between them): the
rider of that ride (`all`) fells them before the next tell. So no guard carries the keep in it.

So the sha moves what the line under it moves and no more: the SIX of 0c9cf86c, at the same first ticks.

| Ride | First unequal checkpoint | Step | World tick |
| --- | --- | --- | --- |
| `judged/la1-10-all-seed-20261203-ipad` | 66 of 191 | 19297 | 18793 (recorded 698a68b76199b52c, played c92404c10d3af460; two plays equal, end hash 9972a6f037d51de4) |
| `replays/la1-5-all-seed-0` | 47 of 140 | 14121 | 13800 |
| `judged/la1-5-none-seed-20261202-ipad` | 37 of 43 | 14728 | 14588 |
| `judged/la1-5-none-seed-20261202-phone-sideways` | 37 of 42 | 14080 | 13920 |
| `judged/la1-5-none-seed-20261202-phone-upright` | 36 of 43 | 14054 | 13914 |
| `judged/la1-5-none-seed-20261202-wide` | 36 of 40 | 14052 | 13912 |

The ten of la1-1 PASS. A ride made anew with a rider who leaves guards alive into a tell WILL differ from
one made on a001a4c3 (the eight rides of the test above are such). Free disk at the replay's end: 2,217 MB.

### One commit over the measured tree, no code in it

`3d9185c8b9c138e4ecf3869ab29303b630d47e54`: three comment lines of `warlord.ts` and the name of one `it.todo`. They
said "the contract shows no boss which guard's card is under way". That was WRONG and mine: `Enemy.act` (E15)
shows it, and a turn can be given by the hold. What l.485's "only one guard attack is allowed at a time"
lacks is the plan's order of the turns; it is asked of the lead as the next row. On 3d9185c8, 4:37:59 to
4:38:07 AM MT: tsc exit 0; the three files of the keep 168 passed, 4 todo, 0 failed. The folder, the quick
list, the enemies' folder, the build and the replay were NOT run again on it; the join is measured whole.

### PICKS

One new, marked in the code with its undo: `src/sim/boss/warlord.ts` at `keepPlace` (ENEMIES-bosses.md l.485
names no place for a guard whose side of the knight ends at the ring's wall nearer than the keep): the
place on the wall where its body meets it, on the line from the ring's middle through the place asked. Two
that were picks of mine at 3:10 AM MT are the lead's rulings now and stand in the code as such (from the
knight; harmless by touch).

THE COUNT, said straight: my blocks below say 15 for the seat (4 `bombardier.ts`, 1 `warlord-la1.ts`, 10
`warlord.ts`). MEASURED now by `git diff 82bb6099..HEAD`, lines added that open a PICK: 19 (4, 1, 14). One of
the 14 is the new one; the other three over my 10 are among the four of the standard's fall and the heave's
facing (c4c9bd0a, 0626ef28), which are in the diff over this main. UNKNOWN which count the landing's tool
gives; I do not run it.

### NOT RUN

The whole `npm test` (the lead's rule of T51); plan-values --check. No stored ride recorded.

### A STAMP SLIP

My line to the lead stamped 3:04 AM MT said the rider and field builder had his mail at 3:03 AM MT; it had
gone to `/root/riders_builder` (the test riders' builder, who wrote nothing and said so at 3:06 AM MT). Sent
again to `/root/rider_field_builder` at 3:06:19 AM MT, the lead told at 3:07 AM MT.

## J2b: THE GUARDS OF THE MUSTER LINE'S TELL, WAY (B), OVER THE LANDED MAIN d84a114e (round T57): main merged under 60fc5684 in ONE sha, measured anew (the lead's words of Dec 7, 2026, 2:13 and 4:57 PM MT by J2; written 5:10 PM MT)

Signed J2b. The row itself is the block under this one (way (B), its picks, its cases): nothing of it is
changed here. This block says the join alone. A MOVER of ONE stored ride on main c1274b26
(`judged/la1-10-all-seed-20261203-ipad`, first at checkpoint 63 of 187); on THIS tree the whole replay is
NOT RUN at the writing of this block (T57 recorded the rides anew): its result goes by mail to J2.

| Commit | What |
|---|---|
| `60fc5684bc1f7aa833973a4150810302f4b6909e` | the row as handed in over main c1274b26 (the block under this one) |
| `75c59110381c82c4eede7167345e418cd1d8da19` | the merge: main `d84a114ef638213131950148c2f37b699f84ab89` (round T57 landed) under it |
| the commit of this block | `work/reports/boss_roles_builder.md` alone |

- **The merge** (never rebased, never forced; fetched by its full sha with 5,420 MB free and the sparse
  list at 10). ONE conflict, in this report alone: J2's block of O297 and mine stood at the same place;
  both are kept whole. `src/sim/boss/warlord.ts` joined by itself: my hunks are `figuresOf` and the comment
  over it (four hunks, l.954 to l.1031 of the joined file), main's are the header, `writeGuards`,
  `sendGuards` and the rest of O297; `tend` (l.1454) is not mine.
- **Against main d84a114e the head moves** (MEASURED, `git diff --stat`): `src/sim/boss/warlord.ts` (54
  lines of the stat), `tests/sim/boss/warlord-muster-figures.test.ts` (256) and this report.
  `src/data/MANIFEST.json` NOT moved. The lockfile is main's (sha256 beginning b88af435931a0ee8).

### MEASURED on the merge 75c59110 (each alone, niced 15; clocks from the chain's own log)

| Step | Command | Clock (MT) | Exit | Counts |
|---|---|---|---|---|
| types | `npx tsc --noEmit -p .` | 4:58:58 to 4:59:16 PM | 0 | no line |
| the figures test alone | `npx vitest run tests/sim/boss/warlord-muster-figures.test.ts` | 4:59:16 to 4:59:22 PM | 0 | 1 passed of 1 |
| the bosses' folder | `npx vitest run tests/sim/boss` | 4:59:22 to 5:09:10 PM | 0 | 294 files (289 passed, 5 skipped); 4,886 passed, 40 skipped, 12 todo |
| the build | `npm run build` | 5:09:10 to 5:09:40 PM | 0 | dist 996 files, 158,165,978 B; 6 replays in dist |

- **The figures test's counts on the merge are those of 063bbbc9 to the digit**: 12 Muster Lines, 855 ticks
  of tell, 2,475 live, 17,186 figures (4,317 in the tell), 57 joins, 17,117 steps, the farthest 0.612 of the
  body's own radius, 2,020 spread, 2,585 on the chord, 8 waiting, 10 pairs over one another, 1,122 lists
  equal to 0c9cf86c's rule; evenly apart on 999, 1,586 and 1,067 sides.
- **The disk**: 5,237 MB free at 5:09 PM MT (`df -m`).

### NOT RUN (at the writing of this block)

- The whole replay and the quick list on this tree: they run after this commit, on it, and go by mail.
  Which stored rides move over d84a114e, and where first: UNKNOWN until then.
- The whole `npm test`, `npm run verify`, `tests/scenes`, the bots' folder, a browser or a device.
- No ride stored; `node tools/picks.mjs` not run; `work/PICKS.md` not touched.
- No join with J2's own head (his scratch join is his).

## J2b: W4 MUSTER LINE, THE GUARDS IN THE TELL, WAY (B), OVER THE LANDED MAIN c1274b26: a side's guards stand on its floor of the start wall's chord and spread without a jump (the lead's rulings of Dec 7, 2026, 1:23, 1:35 and 2:32 AM MT and his word of 7:18 AM MT; written 1:02 PM MT)

Signed J2b. A MOVER of ONE stored ride: `judged/la1-10-all-seed-20261203-ipad`, first at checkpoint 63 of 187
(livePlay, step 19272, world tick 18743); its end is the stored end. The other sixteen play equal. Before
round T56 recorded the rides anew the same row moved the same ride first at checkpoint 66 of 191 (step 19297,
world tick 18793). Nothing stored by me. `src/data/MANIFEST.json` NOT moved.

The row came by J2 at 1:23 AM MT on the sheet of the row of 7:22 PM MT (two of the six showed in the tell).
The lead's ruling (A) of 1:23 AM MT ("the six stand evenly on the chord the row has at the start wall") was
built, measured and withdrawn; way (B), the pick of J2 of 1:34 AM MT, was ruled at 1:35 AM MT and, with the
heap as built, at 2:32 AM MT: "(B) WITH THE HEAP AS BUILT ... YES as a working rule of mine."

### What moves

| Commit | What |
|---|---|
| `f87334907bfa7bcf065fa4f2175fec58c5e336be` | RED of ruling (A): `tests/sim/boss/warlord-muster-figures.test.ts` (kept under the others, never rewritten) |
| `2d2b172971bab3587619d40ba4efd8b418e6dcbd` | RED amended to way (B), a commit of its own: the same test file |
| `063bbbc921d58eb0920d9679eecf6f286c507a94` | the cure: `src/sim/boss/warlord.ts`, `figuresOf` alone; the test's head with the measured cases |
| `34270add3ee625f2753df4d52341a2f5da99b052` | the test alone: "the same space apart" on every tick (J2's word of 1:44 AM MT); no red of its own |
| `36200023f9cd0cc6d3d7253e60fbfda06e60340f` | the merge: main `c1274b2614aaa9fc2bd97ac4bbefd1bd6f8b57e9` (round T56 landed) under the four; no conflict |
| the commit of this block | `work/reports/boss_roles_builder.md` alone |

Against main c1274b26 the head moves two paths of the game (MEASURED, `git diff --stat`: 2 files changed,
284 insertions, 26 deletions): `src/sim/boss/warlord.ts` (54 lines of the stat) and
`tests/sim/boss/warlord-muster-figures.test.ts` (256), and this report. The merge moved neither of the two.

- **What the rules say now** (`figuresOf`, nothing else of `warlord.ts`; `writeGuards`, `sendGuards`, `tend`
  and the header comment l.31 to l.45 are not touched). The six are shared between the two sides of the gap
  as on 0c9cf86c (as the two floors of the widest row are long). IN THE TELL a side that has floor on the
  chord of the line the row forms on at the start wall (for the middle of the widest guard's body: the body
  whole inside the round wall and whole outside the gap) shows ALL its guards, evenly on that floor from end
  to end, one alone in its middle. A side with no floor there has its guards at their places of the widest
  row, where none shows until the wall lets its whole body in (l.524 "those beyond the wall do not show").
- **IN THE STRIKE** the guards of the chord spread as the row's line grows longer between the walls, to
  their places of the widest row, which they reach at the ring's middle. FROM THE RING'S MIDDLE TO THE FAR
  WALL every list is the list 0c9cf86c's rule gives, figure by figure (held by the test against that rule
  written out again, `ruleBefore`).
- **For the picture alone**: the hurt, the band, the gap and the mark are not moved (the lead's word). No
  number of the game is typed: the chord is reckoned from the ring's radius, the card's depth and gap and
  the looks' own radii.
- **The faint guards at the tell's first step** are the scene builder's row (J2's word of 2:37 AM MT):
  nothing of this block.

### PICKS

1. **NO JUMP has a measure** (the ruling and l.522, l.524 name none): from one tick to the next a figure's
   ground point moves by less than the radius of its own body, the tell's last tick to the strike's first
   among them, and a figure that has shown and gone beyond the wall does not come back (`NO_JUMP`, a
   condition of the test). To undo: another share there.
2. **The chord is read for the widest of the land's guards** (one chord for both sides and all three looks,
   so that the guards of a side stand evenly whatever each wears). To undo: each look's own radius, and the
   spaces of a side then differ.
3. **How far they have spread** is the share by which the row's line has grown from the chord at the start
   wall to the ring's whole width (not the share of the march's time), so the bodies stay inside the wall
   as it opens. To undo: `share` in `figuresOf`.
4. **The heap stands** (the lead's working rule of 2:32 AM MT; said here because the plan gives no count):
   where the gap lies near the chord's middle a side's guards lie over one another in the tell.

### MEASURED

Every figure below is MEASURED by me on the tree named, each run alone, niced 15, the lockfile's sha256
beginning b88af435931a0ee8; the clocks are read from the chain's own log (`TZ=America/Boise date`).

- **The reds, before the cure.** (A) on f8733490: `npx vitest run
  tests/sim/boss/warlord-muster-figures.test.ts`, 1:30:25 to 1:30:29 AM MT, 1 failed of 1: "tick 367 (the
  tell): the six stand, side 1 0, side -1 2: expected 2 to be 6". (B) on 2d2b1729: the same command, 1:40:24
  to 1:40:27 AM MT, 1 failed of 1: "side -1 has 2.8057594168985167 L of floor on the chord at the start
  wall, its guards show: expected 2 to be 5".
- **The test's own counts, the same on 063bbbc9 and on the merge 36200023** (the file alone on the merge,
  1:00:12 to 1:00:16 PM MT, 1 passed of 1): 12 Muster Lines, 855 ticks of tell, 2,475 live, 17,186
  figures (4,317 in the tell), at most 6 at once, all six on 1,614 ticks, 57 joins, 17,117 steps from tick
  to tick, the farthest 0.612 of the body's own radius, 2,020 spread, 2,585 on the chord, 8 waiting, 10
  pairs over one another, 1,122 lists equal to 0c9cf86c's rule; evenly apart on 999 sides of the tell,
  1,586 of the first half, 1,067 of the second.
- **The twelve Muster Lines, how many show in the tell**: 6 of 6 where the gap's middle lies 5.12 and
  -4.98 L aside (0.68 L apart); 5 of 6 at 2.50 and -2.50 (four times, 0.70 L apart) and at 3.89 (0.85); 4
  of 6 at 1.91 and -1.93 (0.74 and 0.75). THE HEAPS: 6 of 6 at -0.12 (three on 0.43 L of floor, three on
  0.18 L) and at 0.27 (three on 0.03 L, three on 0.58 L); 3 of 6 at 0.46 (three on 0.77 L, the other side
  has no floor).
- **Lands 1 to 8, a copy of the test with the land asked (never committed, removed after)**: on 34270add,
  3:53:06 to 3:53:37 AM MT, and again on the merge 36200023, 1:00:16 to 1:00:48 PM MT: 8 of 8 exit 0, 12
  Muster Lines each; pairs over one another 10 in lands 1 and 2, 8 in lands 3 to 8, both times.
- **THE CHAIN ON THE MERGE 36200023** (status clean at the start 11:16:35 AM MT and at the end 12:59:22
  PM MT):

| Step | Command | Clock (MT) | Exit | Counts |
|---|---|---|---|---|
| types | `npx tsc --noEmit -p .` | 11:16:35 to 11:16:56 AM | 0 | no line |
| the bosses' folder | `npx vitest run tests/sim/boss` | 11:16:56 to 11:26:44 AM | 0 | 290 files (286 passed, 4 skipped); 4,805 passed, 37 skipped, 12 todo |
| the quick list | `npx vitest run tests/sim/contract tests/sim/integration tests/sim/loop tests/sound tests/engine-math.test.ts tests/no-clock.test.ts tests/bots/replays.test.ts tests/sim/rider/walls-clip.test.ts` | 11:26:44 to 11:37:43 AM | 0 | 177 files passed; 1,739 passed, 37 skipped, 4 todo |
| the build | `npm run build` | 11:37:43 to 11:38:12 AM | 0 | dist 996 files, 157,868,260 B; 6 replays in dist |
| the replay | `npm run replay` (`node tools/replay.mjs --twice --all-rates`) | 11:38:12 AM to 12:59:21 PM | 1 | 16 of 17 equal |

- **THE ONE MOVER on the merge**: `judged/la1-10-all-seed-20261203-ipad` (61,083 steps, 187 checkpoints):
  "checkpoint 63 of 187: recorded livePlay at step 19272 (world tick 18743) hash 2d853edc43a91df6, played
  livePlay at step 19272 (world tick 18743) hash 2c89f863f61cff3c". Two plays give 187 equal checkpoints.
  The end is the stored end: clear at tick 59721, 2,238 gold banked, level 46, 10,976 kills, and the played
  end hash fdf5d08b2f59bba4 is the hash of the stored ride's last checkpoint. The three rates fail on the
  same checkpoint and end on the same hash. The next stored checkpoint is the Warchief's death at world
  tick 19263. Whether any checkpoint after 63 differs: UNKNOWN (the tool names the first alone; not
  probed).
- **The other sixteen** play equal at every checkpoint, the end, twice and at 30, 60 and 120 pictures a
  second; among them the five rides of LA1.5 that moved before T56 recorded them anew.
- **THE CHAIN BEFORE THE MERGE, on 34270add** (2:38:22 to 3:52:20 AM MT): tsc exit 0; the bosses' folder
  exit 0, 287 files (283 passed, 4 skipped), 4,720 passed, 37 skipped, 12 todo; the quick list exit 0, 171
  files, 1,666 passed, 37 skipped, 4 todo; the build exit 0, 987 files, 151,857,687 B; the replay exit 1,
  10 of 16 equal: the six that 0c9cf86c itself moved, LA1.10's iPad ride first at checkpoint 66 of 191
  (step 19297, world tick 18793, recorded 698a68b76199b52c, played af10159b30dd5bde where 0c9cf86c played
  c92404c10d3af460) and the five of LA1.5 by the Powder Ring's row, not by this one.
- **The sheet of way (B)** (nine panes, 2840 by 3540, 2,780,010 B, made on 063bbbc9, pane 1 at world tick
  52327 of seed 20261202 in LA1.9; not committed) went to J2 at 1:50 AM MT and its script and ticks to the
  scene builder at 2:39 AM MT.
- **Owed from Dec 6**: the sixteen files asked on trial/t54 aa73b7e9 ran with no red (16 files, 279
  tests, 6:59:56 to 7:12:38 PM MT; mailed to the lead at 7:12 PM MT).
- **The disk**: 5,420 MB free at 1:01 PM MT (`df -m`); the sparse list holds 10 lines.

### NOT RUN

- The whole `npm test` (the lead's word of 3:36 AM MT), `npm run verify`, the bots' folder but for
  `tests/bots/replays.test.ts`, `tests/scenes`, the browser, a phone or a tablet.
- No stored ride recorded and none probed past its first differing checkpoint.
- No join with J2's head 9bdcbc22 (no fetch of it; the lead's word of 7:59 AM MT). A probe of
  `warlord.ts` alone by `git merge-file` on three texts is said in the mail to J2, STATED of a probe.
- The heap's other way and way (C) are not built.
- `node tools/picks.mjs` not run; `work/PICKS.md` not touched.
- This head stands over main c1274b26 alone: nothing of T57's first cut d95c206c is in it.

## J2: O297, THE WRITER'S PART: the Warlord writes `Enemy.goTo`, `Enemy.harmlessUntil` and `Enemy.pausedUntil` on its guards; a sent guard is held at its next step (the lead's words of Dec 7, 2026, 1:13 and 1:23 AM MT; written written 2:53 AM MT)

Signed J2. ONE sha for the round after the movers round (T56). It stands over the seat's `0c9cf86c93cd319b3c2eae414397e31423ddc764`
(taken for T56 and not touched by this) with the enemies builder's `2f0fc1dc0790f7fce8cba87a4fd4d74eef52c5df` merged
under it (`19c34f6c66bba8c0462f52aa5fa450ee94a7c635`). WHICH, as the lead asked: 2f0fc1dc IS under, because the tests of
this part ride the real loop and hold what the enemies' reader does with the words (the walk to the place,
the body that stands), and because the contract's words themselves (`src/sim/contract/sent.ts`, the three
fields of `types.ts`, O297 `0e18bf10e0c47550b29a77eb4f448206a6a2100b`) came with it. When the lead names his
join it is merged under by its full sha and everything below is measured again.

### What it holds

| Sha | What |
| --- | --- |
| `19c34f6c66bba8c0462f52aa5fa450ee94a7c635` | the merge of 2f0fc1dc under; no conflict; nothing of mine in it |
| `d068c3d4832eb80a5b053bc793f10649c2aa5c05` | RED: tests alone (`tests/sim/boss/beat.test.ts`, new `tests/sim/boss/warlord-sent-ride.test.ts`) |
| `c58c1da50e131b5e13db9b867f4193758b758d2a` | the cure: `src/sim/boss/warlord.ts` alone |
| this report's commit | the block you read; no code |

The writer, in `writeGuards` of `src/sim/boss/warlord.ts` (the one place the Warlord writes on a guard):

- A SENDING (`Beat.guardsTo`; LA3-blighted-mire.md l.141 "Already risen guards walk to the indicated bank,
  harmless while moving"). On every tick the bag holds a place (`own.guardsTo`) each living guard of the
  Warlord's own carries it as `Enemy.goTo`, a pair of its own (never the bag's pair, never shared between
  two guards), and `Enemy.harmlessUntil`, the tick after this one. On the tick the sending ends, at a Rise
  again and at the Warlord's death both are deleted, never nulled.
- A PAUSE (`Stagger.hold`; LA4-scorched-wastes.md l.158). A guard the bag holds as paused (`own.paused`, an
  `until` later than this tick) carries that `until` as `Enemy.pausedUntil` from the stagger's tick; on the
  tick the bag forgets the pause, at a Rise again and at the death it is deleted. The tick's meaning: the
  body stands where it stood in the states of the ticks from the stagger's to `until` less one, and walks
  on in the state of `until`: the pause's seconds as the state shows them.
- Only the Warlord's own guards are written. A helper of another's and a Warlord that sends and pauses
  nobody carry none of the three words (a test of two whole loops holds it), so a ride with no sent and no
  paused guard hashes as before.
- `AHEAD`: a named order of a step, no number of the game (in a tick `enemies.move` runs before `boss.move`
  and `rider.takeHits` after it, `src/sim/loop/sim.ts`). A word written in `boss.move` is read by the rider's
  hits on the same tick and by the guard's own step on the tick after.

### A fault that stood before and is cured here (it is why two asserts changed their meaning)

The hold of a sending named the tick after the boss's tick and no further (`guardsHeldUntil = tick + 1`).
The enemies ask `tick < holdAttackUntil` at their step of the NEXT tick, where that is false: the hold held
nothing, and a sent guard began its cards on the way to the bank. MEASURED on the real loop by the red
(below): in land 3 a sent guard's tell begun inside a standing sending. The cure names the tick after the
guards' next step (`AHEAD` twice). Two older asserts of `tests/sim/boss/beat.test.ts` said the old figure to
the tick and are worded anew; NO CHECK TAKEN AWAY, each still holds its side and the new tests hold the rest:

| Was | Is | Why |
| --- | --- | --- |
| in the beat: `guardsHeldUntil` `toBe(tick + 1)` | `toBeGreaterThan(tick + 1)` | the hold must reach the guards' next step; the new test beside it holds each guard's own `holdAttackUntil` over `now + 1` on every tick of the sending |
| after the beats: `guardsHeldUntil` `toBe(tick)` | `toBeLessThanOrEqual(tick + 1)` | the hold is written no more on the tick it leaves its beats, so the guards' step after that tick is free; what was written the tick before may name that tick's end |

### The tests (one a card's line; red first)

- `beat.test.ts`: the two todos that waited for the contract's word are tests now, five of them: the pause
  carried from the stagger's tick to its end and by no other body; a Rise again and the death take it off;
  the sending on every tick (a pair of its own, harmless a tick ahead, held at the next step) and its end;
  a Rise again and the death take the sending off; a Warlord that sends and pauses nobody writes nothing.
- `warlord-sent-ride.test.ts`, the real loop (its limit a named `REAL_RIDE_MS` of 240,000): LAND 3, four
  rides of two sendings each: on every tick each living guard carries the bank and a harmless touch; the
  enemies walk it there; no step of its walk leaves the bank farther but where a body presses on it; it
  begins no attack; the tick the sending ends both words are gone. LAND 4, four rides: an Outrider of the
  fork felled in its window, the opposite flank's guards carry the tick their pause ends and stand where
  they stood until it; no other guard is paused; on that tick the word is gone and they walk on.
- THE HAND OF THE LAND 4 TEST, said plainly: the Outrider is felled by the test (`enemies.kill`), because the
  bed's rider fells none in its window (STATED from a probe of mine that is not committed: none in 36,000
  ticks). Everything after the fall is the real loop's.
- ONE TODO, new, by the lead's standing word (an unnamed thing stays off behind a todo): "a sent guard's
  touch lands no hit on the knight in the real loop". The word is written and held on every tick; its
  READER is not there: `harmlessAt` is asked nowhere in `src/sim/rider` (the rider's step that tests a
  body's touch against the knight), which is not my folder. Until it is, a sent guard that walks through
  the knight still hits by touch. See QUESTIONS.

### MEASURED (each alone on this machine, niced 15, one after the other; nothing beside a run but reading)

| What | When (MT, Dec 7) | Result |
| --- | --- | --- |
| RED, the two files on d068c3d4 | 1:32:28 to 1:32:36 AM | 2 files failed; 13 failed, 114 passed, 1 todo |
| the two files on the cure | ended 1:34:52 AM (the log's own time) | 2 files passed; 127 passed, 1 todo; exit 0 |
| `npx tsc --noEmit` on c58c1da5 | 1:35:05 to 1:35:17 AM | exit 0 |
| `tests/sim/boss` | 1:35:17 to 1:43:20 AM | 288 files (284 passed, 4 skipped); 4,733 passed, 0 failed, 37 skipped, 11 todo; exit 0 |
| the quick list (contract, integration, loop, sound, engine-math, no-clock, bots/replays, rider/walls-clip) | 1:43:20 to 1:53:59 AM | 174 files passed; 1,687 passed, 0 failed, 37 skipped, 4 todo; exit 0 |
| `tests/sim/enemies` | 1:53:59 to 1:59:17 AM | 182 files passed; 5,574 passed, 0 failed, 1 skipped, 1 todo; exit 0 |
| `npm run build` | 1:59:17 to 1:59:50 AM | exit 0; `dist` 987 files, 151,858,378 B |
| the sixteen rides (`node tools/replay.mjs --twice --all-rates`, no file named: `replays/` and `judged/`) | 1:59:50 to 2:51:50 AM | exit 1, as on 0c9cf86c: 10 of 16 equal at every checkpoint, at the end and at 30, 60 and 120 pictures a second; the same six differ at the same first checkpoints |

Against 0c9cf86c's own measure: the folder is 1 file and 13 tests more and 1 todo less (five tests for two
todos in `beat.test.ts`; eight tests and one todo in the new file); the quick list is 3 files and 21 tests
more, all of 2f0fc1dc (`tests/sim/contract/enemy-sent-paused.test.ts`, `rider-hit-pos.test.ts`,
`tests/sim/integration/enemy-sent-ride.test.ts`); `dist` is 1,011 B more, the same count of files.

THE RIDES, MEASURED: this sha is NO NEW MOVER. The replay's log on it is, line for line, the log of the same
run on 0c9cf86c's code (12:00:12 to 12:50:29 AM, `diff` of the two logs less their dates: nothing): every
end hash and every first differing hash is the same. So neither the writer nor 2f0fc1dc under it moves a
ride; what moves is what 0c9cf86c moves:

| Ride | First difference | Played end hash |
| --- | --- | --- |
| `replays/la1-5-all-seed-0` | checkpoint 47 of 140, step 14121, world tick 13800 | `adc1a228901cee9c` |
| `judged/la1-5-none-seed-20261202-ipad` | checkpoint 37 of 43, step 14728, world tick 14588 | `d2f73f96eda80def` |
| `judged/la1-5-none-seed-20261202-phone-sideways` | checkpoint 37 of 42, step 14080, world tick 13920 | `d7a8510dc71da29b` |
| `judged/la1-5-none-seed-20261202-phone-upright` | checkpoint 36 of 43, step 14054, world tick 13914 | `8f13d0872986bbe0` |
| `judged/la1-5-none-seed-20261202-wide` | checkpoint 36 of 40, step 14052, world tick 13912 | `62c4d06a071b3d9d` |
| `judged/la1-10-all-seed-20261203-ipad` | checkpoint 66 of 191, step 19297, world tick 18793 | `9972a6f037d51de4` |

Why none: the stored rides are all of land 1, whose Warchief names no `guardsTo` and no `Stagger.hold`; the
test of two whole loops holds that such a Warlord writes none of the three words.

Beside the runs I polled their logs, read git (names of a diff, a grep; no test, no build, no fetch) and
wrote mails; no other run stood beside one.

STATED (prints of my probes, in no test): land 3's sendings stand some hundreds of ticks each and the guards
end on the very place; land 4: felled on tick 338, the pause from 339 to 399.

Free disk: 2,220 MB at 2:52 AM (MEASURED; it was 2,229 MB at 1:33 AM; the lead's floor is 1,200).

### NOT RUN, NOT DONE

- The whole `npm test` and `plan-values --check`: not run (the lead's word, T51: no owner runs the whole).
- No stored ride recorded (the lead's word of 10:24 PM, Dec 6).
- The touch's reader (above): not mine.
- Two comments of SIGNS A's files still say the walk and the pause WAIT for a word of the contract
  (`src/sim/boss/warlord-la3.ts` near l.44, `src/sim/boss/warlord-la4.ts` near l.38). They are stale since
  this sha; I did not edit them (not my files) and told SIGNS A.

### PICKS

None new: 15, as on 0c9cf86c (4 `bombardier.ts`, 1 `warlord-la1.ts`, 10 `warlord.ts`).

### QUESTIONS (each with my pick)

1. WHO READS `harmlessAt`? My pick: the rider's builder, in the step that tests an enemy's touch against
   the knight (`src/sim/rider`), one line and a test of his own; my todo turns into a test on the same day.
   Until then "harmless while moving" (LA3 l.141) holds for the cards (no attack begun) and not for touch.

### THE GUARDS' ROW IN THE MUSTER LINE'S TELL (J2b's; where it stands; nothing of it is in this sha)

- 1:23 AM: the lead ruled "six on the chord in the tell". 1:33 AM: J2b built it (red `f8733490`, cure
  `b1667548`, local) and found the ruling's words cannot all hold (one-sided rows on 11 of 12, heaps on 3 of 12).
- 1:35 AM: the lead WITHDREW that ruling and ruled (B), my pick: in the tell the guards of each side stand
  evenly on that side's floor of the chord, none in the gap, none through the wall, a side with no floor
  shows none, no jump. 1:39 AM: J2b showed that "no jump" and "not a figure of the march moved" cannot both
  hold in the march's first half; as built the guards spread without a jump to the wide places at the
  ring's middle and from there on every figure is 0c9cf86c's. I agreed (1:44 AM).
- 1:50 AM: his ONE sheet of (B) on three Muster Lines; 1:53 AM: I sent it to the lead with my pick ((B)
  with the heap, as built). His shas, local, no chain yet: red `2d2b172971bab3587619d40ba4efd8b418e6dcbd`,
  cure `063bbbc921d58eb0920d9679eecf6f286c507a94`, a check `34270add3ee625f2753df4d52341a2f5da99b052`.
- 2:32 AM: the lead RULED "(B) WITH THE HEAP AS BUILT ... YES as a working rule of mine"; the other way of
  the heap and (C) are not built; the faint guards at the tell's first step are the scene builder's row.
  STATED by J2b: pushed at 2:38 AM, `origin/agent/boss-2b` = `34270add3ee625f2753df4d52341a2f5da99b052`;
  his chain on it began at 2:38:22 AM. When the main of the movers round lands he merges it under and
  hands ONE sha to me, named a MOVER of `judged/la1-10-all-seed-20261203-ipad`; I read and run it before it
  goes to the lead. Not read and not run by me yet.

### Stamps I got wrong (said, not hidden)

- A note of mine to J said "12:55 AM"; it went near 12:54 AM.
- A line of mine to the lead was stamped "1:21 AM"; the clock stood at 1:19:14 AM when it went.
- Two notes of mine (to the scene builder and to J2b) were stamped "2:41 AM"; the clock stood at 2:38:11 AM
  just after they went.

## J2: THE JOIN: T55's second head 657fe240 merged under the seat's three; the sixteen rides on it; the one field of LA1.10 (the lead's words of Dec 6, 2026, 10:31, 11:33 and 11:39 PM MT; written Dec 7, 2026, 12:53 AM MT)

Signed J2. The lead at 10:31 PM: "merge this head under it (never rebase, never force), run your own list,
and mail me ONE sha with: whether the merge touched a file of your piece, your measures with their hours,
and whether a stored ride moves. Make no stored ride anew". At 11:33 PM: the second head in the first's
place. At 11:39 PM: "probe it once on the join and say the one word or field that differs".

THE HEAD is this report's commit (its sha is in the mail). The code and the tests are those of
ab36d3d75229154cdec02d4e24529efba704528f, the merge of trial/t55's second head
657fe2408c68602f7e04ca25c07482bc87446e52 (tree 8af647f6e850fb1dcddfdbb18c733967aac6b264, read back by me)
into f55903f2705796027abfe94169602a4963a2bf32 (the Powder Ring, the wall and the figures over main
6315bbcc). The first head 9909ab68 was never merged by me.
OVER THE LANDED MAIN: T55 landed at 12:50 AM (the lead's notice of 12:53 AM) while the replay ended, as main
82bb60995024b81c7349015be89c2c66b506280a (tree 385a08ac02cf8e47e0c25911898b6382d3db25c3, read back by me).
6e28273596d898ae72410fcee0898503f16e7112 merges it into ab36d3d7: the diff of the two trees is
work/PICKS.md alone (the lead's writing at the landing; git diff --stat, one file), so every figure below,
measured on ab36d3d7's tree, is of this head's code and tests; nothing was run again after it. None of my
lists' files, nor the build's or the replay's tool, names work/PICKS.md (rg). This commit adds this file
alone. Against main 82bb6099 the head differs in the piece's 13 paths and no other.

DID THE MERGE TOUCH A FILE OF THE PIECE: NO. No conflict. The merge brings 865 paths; the piece moves 13
over main (src/sim/boss/bombardier.ts, warlord.ts, warlord-la1.ts, nine files of tests/sim/boss, this
report); the two lists share none. In the seat's folder T55 moves others' files: src/sim/boss/breaker-la2.ts,
grounds.ts, seven of src/sim/boss/lords, and eight of tests/sim/boss (the contract's wholeOf on
marks-seen.ts, marks-window.ts and beat-travel-mouth.test.ts among them, as he told me at 6:48 PM).
src/data/MANIFEST.json is not moved by me.

MEASURED on ab36d3d7's tree, each alone on the machine, niced 15, nothing beside it:
- tsc --noEmit: 0 (Dec 6, 11:40 PM).
- tests/sim/boss: Dec 6, 11:40:57 to 11:49:19 PM, exit 0. 287 files (283 passed, 4 skipped); 4,720 passed,
  37 skipped, 12 todo, 0 failed.
- the quick list (tests/sim/contract, tests/sim/integration, tests/sim/loop, tests/sound,
  tests/engine-math.test.ts, tests/no-clock.test.ts, tests/bots/replays.test.ts,
  tests/sim/rider/walls-clip.test.ts): Dec 6, 11:49:19 to 11:59:39 PM, exit 0. 171 files; 1,666 passed,
  37 skipped, 4 todo, 0 failed.
- npm run build: Dec 6, 11:59:39 PM to Dec 7, 12:00:12 AM, exit 0; dist 987 files, 151,857,367 B.
- npm run replay, all sixteen: Dec 7, 12:00:12 to 12:50:29 AM, exit 1, 10 of 16 equal. Nothing stored.
- Free disk: 2,691 MB before the fetch of 657fe240 (said to the lead first), 2,250 MB after the merge,
  2,235 MB at 12:50 AM. Under 3 GB, said once; no new clone or tree.

WHETHER A STORED RIDE MOVES: SIX, the same six as over main, each twice the same; the ten of la1-1 PASS.
- The five la1-5 (the Powder Ring's): first unequal world ticks replays/la1-5-all-seed-0 13800; judged
  la1-5-none-seed-20261202 ipad 14588, phone-sideways 13920, phone-upright 13914, wide 13912. The same ticks
  and the same recorded and played hashes as on f55903f2's tree: T55's head moves none of the five before
  the Powder Ring does. Their ends differ.
- judged/la1-10-all-seed-20261203-ipad (the figures'), as T55's f169399d recorded it anew: checkpoint 66 of
  191, step 19297, world tick 18793, recorded 698a68b76199b52c, played c92404c10d3af460; two plays give 191
  equal checkpoints; the end the same (clear at tick 59711, end hash 9972a6f037d51de4) at 30, 60 and 120
  pictures a second.

THE ONE FIELD (my probe, /tmp, never committed; run once, Dec 7, 12:50:48 to 12:52:40 AM, exit 0; STATED
until a test holds it): `Hazard.figures`. The probe plays the ride on this tree and at every checkpoint
whose hash is not the recorded one hashes the state again with `figures` taken off its hazards. Of the 191
checkpoints ONE differs, the 66th, and it is the one checkpoint of the ride where a hazard says figures:
land 1, level 10, two hazards in their tell (ids 127 and 128, the two sides of a Muster Line), 127 with one
figure (`enemy_la1_ogre_knight`), 128 with an empty list. With the key taken off both, the state's hash is
698a68b76199b52c, the recorded one; put back, c92404c10d3af460, the played one. So nothing else of the
state differs there, and the ride's course is the same to its end.
SEEN in the same probe, for the lead's look at the row and not ruled by me: on that tell tick one guard of
six shows (J2b's pick 5, the whole body inside the wall; his sheet's count of the tell is 2 of 6).

A SLIP OF MINE: my line to the lead before the fetch of main was stamped "12:54 AM MT (clock read)"; the
clock I had read stood at 12:53:13 AM, and the next read after the mail was 12:53:52 AM. A stamp typed a
minute ahead of its read.

NOT RUN: the whole npm test (the rule of T51; the lead's readers run it on the trial head in quarters); the
built page in a browser; the first head 9909ab68. The quick list's files and tests rose by T55's own (171
files where 167 stood): not looked into file by file.

PICKS: none new in this block; the seat's fifteen stand as said (the Powder Ring 4 in
src/sim/boss/bombardier.ts; the wall 5, one in src/sim/boss/warlord-la1.ts and four in
src/sim/boss/warlord.ts; the figures 6 in src/sim/boss/warlord.ts).

## J2: THE FIGURES OF THE MUSTER LINE'S ROW (J2b's 6961e14e) READ AND RUN, joined over the wall's 3be3d85c; the sixteen rides on the seat's three (the lead's words of Dec 6, 2026, 9:00 and 10:24 PM MT; written 11:38 PM MT)

Signed J2. The lead at 10:24 PM: 3be3d85c (the Powder Ring and the wall) "TAKEN for the round after T55";
"one sha of your seat, the figures over J2, then T55s head merged over it when I name it, measured by you";
"your replay on your own join says which rides your seat moves and at which first ticks, and stores
nothing"; "The other ten rides on your tree: run them with the figures sha, YES." This block is the figures
over main 6315bbcc, before T55's head is merged under; the join is the next block.

THE HEAD is this report's commit (its sha is in the mail). The code and the tests are those of
5e8eb07b5aa4c623a0670a485f265a9dfb2ca56b, the merge of J2b's 6961e14ed9ee65df558f2913a80dc72ba3c2c3d7 into
3be3d85c53f5aa110618cc63ba7dd2a400ef3e3d; this commit adds this file alone. The merge moves
src/sim/boss/warlord.ts, tests/sim/boss/warlord-muster-figures.test.ts (new) and this report (the one
conflict: blocks added at one place, all kept, newest on top). The contract's 700a5c41 that J2b merged is
main's since T54: no file of the contract, of src/data or of another seat is moved by this sha.

READ, by the diff of src/sim/boss/warlord.ts against 3be3d85c: `guardLooks` (the land's regular body of each
of the guards' behaviours and the body radius of its health class, read by name; a cache by data set and
land, no part of the state) and `figuresOf` (the guards of one side that show on a tick); two callers: the
tell's first tick (`startMuster`) and each tick of the march, where the list is written anew beside the
shape and the mark. No rule reads the key, no helper is called, no key of the bag is added, nothing is said
by hand; of Math the new lines use max and round alone (no sin, cos, atan2, hypot). No number of the game
is typed: the halves are of a space and of the card's depth.

THE BITE, MEASURED 10:24:58 to 10:25:02 PM: the test of db96a22c9faf93cbc5e26b893af11d54c9215aa7 (1 test) on
the warlord.ts of 3be3d85c: 1 failed of 1, "tick 367: side 1 says its figures: expected undefined to be
defined", J2b's words. The file put back from the index; then tsc 0 and the figures' and the wall's files
2 files, 8 passed.

MEASURED on 5e8eb07b's tree, each alone on the machine, niced 15, nothing beside it:
- tsc --noEmit: 0 (10:25 PM).
- tests/sim/boss: 10:25:41 to 10:33:18 PM, exit 0. 284 files (280 passed, 4 skipped); 4,702 passed,
  37 skipped, 12 todo, 0 failed. Over the wall's folder: one file and one test more, the figures'.
- the quick list (the eight paths of the block below): 10:33:18 to 10:46:32 PM, exit 0. 167 files;
  1,444 passed, 37 skipped, 4 todo, 0 failed.
- npm run build: 10:46:32 to 10:47:00 PM, exit 0; dist 945 files, 145,717,100 B.
- npm run replay, all sixteen: 10:47:00 to 11:37:13 PM, exit 1, 10 of 16 equal. Nothing stored.
- Free disk 2,692 MB at 11:37 PM.

WHICH RIDES THE SEAT MOVES over main 6315bbcc (the three pieces together), each twice the same:
- THE POWDER RING moves the five la1-5, at the same first unequal world ticks on 339a5205, on the wall's
  ec878c2d and here: replays/la1-5-all-seed-0 13800; judged/la1-5-none-seed-20261202 ipad 14588,
  phone-sideways 13920, phone-upright 13914, wide 13912. Their ends differ.
- THE WALL moves none (the six run on ec878c2d; the other ten pass here with the wall in).
- THE FIGURES move ONE: judged/la1-10-all-seed-20261203-ipad. It PASSED on the wall's ec878c2d (10:07 to
  10:22 PM) and fails here at checkpoint 66 of 191, step 19297, world tick 18793 (recorded d8fea7c44f806ede,
  played 332f5b31b809c759); two plays give 191 equal checkpoints; THE END IS THE SAME, clear at tick 59711,
  end hash ec2eb1d200386294, at 30, 60 and 120 pictures a second. So the ride goes as it went and a
  checkpoint's hash differs. STATED, not probed: the checkpoint falls where a row of a Muster Line stands
  and the contract hashes `Hazard.figures` where it is given (J2b's block: "The hash on a tick where a row
  stands: NOT MEASURED"). UNKNOWN: how many of the 191 checkpoints differ (the tool names the first).
- The ten of la1-1 (four of replays/, six judged): PASS, every checkpoint, the end, twice, the three rates.

NOT RUN on this tree: the whole npm test (the rule of T51); the built page in a browser. The sheet of the
row (J2b's, w4-figures-sheet-scene-869a69d7-maker-6961e14e.jpg, 5,732,827 B, sent by him to the lead and to
me at 7:22 PM) was NOT OPENED by me: 5856 x 4020, over my reader's limit, and nothing is decoded beside a
run. His counts of it are STATED by him: the tell 2 of 6, the middle 6 of 6, near the far wall 4 of 6; his
word "the row reads thin at the start wall". The lead's look and ruling are owed (his word of 8:19 PM).

PICKS, 6, J2b's, all in src/sim/boss/warlord.ts over `figuresOf`, each with its undo: six by `perGuard` of
the three kinds; the six shared between the sides as their floors are long; the kinds in turn along the row
in the order of GUARDS; on the row's middle line; a figure shows where its whole body lies inside the wall;
a spent row keeps its last list. The lead ruled five YES at 7:22 PM by J2b's word (3 and 5 working picks):
STATED by J2b, the lead's mail is his.

MY LINE: the figures are as J2b says them in his block below, and his RED bites as he says. One thing his
block does not say and this measure does: the figures are a MOVER of a stored ride, the LA1.10 iPad judged
ride, by a checkpoint's hash and not by its end.

## J2: THE STANDARD AT THE RING'S WALL (J2b's 4f9d19ee) READ AND RUN, joined over the Powder Ring's 339a5205; the eleven of 1d2f9725 (the lead's word of Dec 6, 2026, 9:00 PM MT; written 10:23 PM MT)

Signed J2. The lead's word of 9:00 PM: "NEXT FOR YOU: J2bs wall 4f9d19ee and the figures 6961e14e, each a sha
of its own, for the round after." This block is the wall; the figures are the next.

THE HEAD is this report's commit (its sha is in the mail). The code and the tests are those of
ec878c2d6569eb36722474813cbc9086345d61a2, the merge of J2b's 4f9d19eeb4ef2a1a5fac14775d6d1f8024a5329d into
339a520584c6712b2b314f153e3fba23bb0495c0 (the Powder Ring over main 6315bbcc97e4cf4e9a13a6d21c09ab17534590d8);
this commit adds this file alone. The merge moves src/sim/boss/warlord.ts, src/sim/boss/warlord-la1.ts,
tests/sim/boss/warlord-standard-wall.test.ts (new) and this report (the one conflict: two blocks added at one
place, both kept). src/data is main's own (git diff of src/data against 6315bbcc: nothing): the data
builder's 615f86da that J2b merged for the row is in main since T54, so src/data/MANIFEST.json is NOT moved by
this sha, where J2b's own block below says his merge moved it on the seat's branch then.

READ, by the diff of the two source files against 339a5205:
- src/sim/boss/warlord.ts: `fallSide` takes the fight and the land's lying pole (`lieOf`: `lieL`, and half its
  width, the standard's radius). Away from the rider as before; with a ring and a `lieL`, where the far end
  on that side would lie beyond the wall and the other side has the longer floor, the other side, unless the
  pole's box lying there touches the rider's body circle (`rider_body_radius_L`, read): then away from him.
  No ring or no `lieL`: as before, bit for bit. `WarlordSeams.standard` may answer `lieL?` (the seams' list
  above is set right). Math.sqrt alone of Math's roots; nothing said by hand; no key of the bag added.
- src/sim/boss/warlord-la1.ts: `lieL` is the body's radius and the row `warchief.standard_lie_reach_L` at
  the body's size, read by `pickNumber` from src/data/index (other files of src/sim read the data's index
  too); no number of the game typed.

THE BITES, MEASURED 9:43 PM on this tree, files put back from the index after each:
- the test of c6d6dc4368298a2dbadf4c79364bb351b1b2a2d1 (6 tests) on the warlord.ts and warlord-la1.ts of
  339a5205: 3 failed, 3 passed. The three that fail are the wall's three; the three that pass are the data's
  row and the two "as before". It is J2b's figure on the data's merge (0ee2f37f: 3 failed, 3 passed); his
  6 failed of 6 was on the older data, with no row to read: STATED by him, not run by me on that tree.
- the test of 8770c92c56ab1c371d53ff74186790c81922e256 (7 tests) on the warlord.ts of
  c0b5e10066b40c22300a61230371893af9abd8de: 2 failed, 5 passed, as he said: "never on the rider (l.151) ..."
  and "where the pole would cross the wall on both sides ... and never on the rider".

MEASURED on ec878c2d's tree, each alone on the machine, niced 15, nothing beside it:
- tsc --noEmit: 0 (10:06 PM).
- tests/sim/boss: 9:44:09 to 9:51:46 PM, exit 0. 283 files (279 passed, 4 skipped); 4,701 passed,
  37 skipped, 12 todo, 0 failed. Over 339a5205's folder: one file and seven tests more, the wall's.
- the quick list (tests/sim/contract, tests/sim/integration, tests/sim/loop, tests/sound,
  tests/engine-math.test.ts, tests/no-clock.test.ts, tests/bots/replays.test.ts,
  tests/sim/rider/walls-clip.test.ts): 9:51:46 to 10:05:12 PM, exit 0. 167 files; 1,444 passed, 37 skipped,
  4 todo, 0 failed.
- npm run build: 10:05:12 to 10:05:44 PM, exit 0; dist 945 files, 145,716,068 B.
- the replay, six files (node tools/replay.mjs --twice --all-rates): 10:07:12 to 10:22:16 PM, exit 1, 1 of 6
  equal. judged/la1-10-all-seed-20261203-ipad (the Warchief's own fight, 60,986 steps, clear at tick 59711):
  PASS at every checkpoint, twice, and at 30, 60 and 120 pictures a second. The five la1-5 move, as on
  339a5205 and at the same first unequal world ticks (la1-5-all-seed-0 13800; the judged ipad 14588,
  phone-sideways 13920, phone-upright 13914, wide 13912): the Powder Ring's move, the wall moves none of them
  sooner.
- Free disk 2,689 MB at 10:05 PM.

NOT RUN on this tree: the whole npm test (the rule of T51); the other ten stored rides (replays/la1-1-all-seed-0,
la1-1-death-revive, la1-1-death, la1-1-none-seed-0 and the six judged la1-1). They ride the figures' head
over this one, or the join of T55's head, whichever is measured first; UNKNOWN until then whether the wall
moves one.

THE ELEVEN ON 1d2f9725 (the Powder Ring's tree, owed from the block below): 8:56:44 to 9:41:01 PM, exit 0,
11 of 11 PASS. Mailed to the lead at 9:42 PM.

PICKS, 5, J2b's, each with its undo in the file: one in src/sim/boss/warlord-la1.ts at `LIE_REACH` (the
stronger form's reach is the row's at its larger size, the body's radius counted before it), four in
src/sim/boss/warlord.ts at `fallSide` (the pole's box is as wide as the standard's body; the far end alone
is asked of the wall; two floors of one length: away from the rider; no side away at the wall: the longer
floor).

MY LINE: the wall is as J2b says it in his block below; both reds bite as he says. STATED and not measured
by me: his figure of the reach (2.62 L); it is the data's row, read here by name.

## J2: THE KEGS OF THE POWDER RING LIE INSIDE A LOCKED RING (O1807; ENEMIES-bosses.md l.397, l.127; over main 6315bbcc; written Dec 6, 2026, 8:56 PM MT)

The lead's row of Dec 6, 2026, 4:52 PM MT (found on the judged ride la1-5, seed 20261202, wide, step 13518)
and his word of 5:56 PM MT ("YOUR PICK YES: the Powder Ring (O1807, red first) on top of bdac28a6").
The plan: game-plan/ENEMIES-bosses.md l.397 (the plus of Bo3, "The middle is the Bombardier's own"), l.127
("No attack lands from outside the ring"), l.395 (the loop's order), l.135 (a rest walks at Walk), l.144 and
l.145 (the plain attack instead). The ruling: the plus stays whole and its middle is drawn in.

THE HEAD is this report's commit (its sha is in the mail: a commit cannot name itself). The code and the
tests are those of 1d2f97259831c0f0977a8fb0ca8a929477203475, the merge of main
6315bbcc97e4cf4e9a13a6d21c09ab17534590d8 (round T54 landed) into e7070d8e4319249e82bcdaec8db82e1565b33b0a;
the figures of the hand-in were measured on 1d2f9725's tree and this commit adds this file alone. Over that
main the branch moves ten files: src/sim/boss/bombardier.ts, src/sim/boss/warlord.ts (J2b's fall c4c9bd0a
and facing 0626ef28, handed in as bdac28a6), eight of tests/sim/boss and this report. src/data is main's
own (git diff of src/data against 6315bbcc: nothing); src/data/MANIFEST.json is not moved by me.

THE COMMITS, oldest first:
- 930619fe8e0faeb1d21791f39c07cc1f095911c3 RED: tests/sim/boss/bombardier-ring-wall.test.ts alone.
  MEASURED 5:56:16 to 5:56:20 PM: 10 failed, 3 passed of 13.
- 21d3cbbd2be8972b1ffa388299cc75d0ded70bb0 the cure, src/sim/boss/bombardier.ts (`walksIn`, `tooFarOut`,
  `walkInTicks`, `ringNow`, the bag's `inward?: { left, asked }`), one count of my new test set right, and six
  tests of my own tests/sim/boss/bombardier.test.ts re-seated (they play the walk in where they staged a
  Bombardier by the wall).
- 33b62900da8661d4d2df9f77f8e65c4f23a0f578 SIGNS B's file alone, tests/sim/boss/bombardier-la6.test.ts, made
  by me on his leave of 6:09 PM and the lead's of 6:12 PM, within his bounds; his word at 6:34 PM: "YES on
  33b62900 ... Within my bounds; no expect loosened. NOT RUN by me". The two tests: "Body: the Cannon Warden
  keeps warden.gunner_keep_L from the knight in a rest ..." (the same rest, read at the last tick of its own
  time) and "Body: he stands through his own attacks ..." (the knight a touch and a half off the middle to
  the side, where he stood in the middle).
- a2e87f10e0592efd6929a0fea3cfa9f01c22ac97 the merge of SIGNS A's
  c2d193553f0b9d5df639d5f84671b8192b2741c3 (one commit over main d76bc4f5, tests/sim/boss/bombardier-la5.test.ts
  alone: a helper `drawnIn` stands the Bombardier where a Powder Ring may be told from, in both runs of her
  two tests; every check kept).
- e7070d8e4319249e82bcdaec8db82e1565b33b0a my ring-wall test rides five riders in each of the eight lands with
  every signature on (it rode two) and holds where the body stood when its ring locked; one test marked todo
  (the Citadel, below).
- 1d2f97259831c0f0977a8fb0ca8a929477203475 the merge of main 6315bbcc (no conflict).

WHAT THE CURE DOES. With the ring locked, when the rest before a Powder Ring is over and the Bombardier stands
farther from the ring's middle than the ring's radius less the card's length to its kegs (both read: the
fight's ring, the kit's `ring.awayL`), the rest goes on: it walks whole strides of Walk toward the middle,
round the props as every ride of the role goes, and tells on the tick it stands near enough. The phase stays
`rest`, the loop's place the one before the ring's, no attack is named, nothing is said by hand. A Freeze
holds it as it holds a rest. Where it stands near enough when the rest ends, nothing is changed, bit for bit.
A walk that has not arrived after the ticks of a walk across the whole ring ends in the plain attack (the Keg
Lob) and the loop goes on. A ring that is not locked draws nothing in.

PICKS, 4, all in src/sim/boss/bombardier.ts at `walksIn`, each with its undo:
1. (l.397, l.127) it walks in before the tell until it stands no farther out than r less the card's length.
2. (l.135) the walk is the rest going on, at Walk: no band is kept on it and nobody is fled.
3. (l.397) the last stride is a whole stride: it stops within a stride inside the length, never short of it.
4. (l.144, l.145) a walk shut in ends in the plain attack after the ticks of a walk across the ring.

MEASURED on 1d2f9725 (over main 6315bbcc), each run alone on the machine, niced 15, one after the other:
- tsc --noEmit: exit 0 (8:27 PM).
- tests/sim/boss: 8:27:58 to 8:35:47 PM, exit 0, 282 files (278 passed, 4 skipped), 4,694 passed, 0 failed,
  37 skipped, 12 todo.
- the quick list (tests/sim/contract, tests/sim/integration, tests/sim/loop, tests/sound, engine-math,
  no-clock, tests/bots/replays.test.ts, tests/sim/rider/walls-clip.test.ts): 8:35:47 to 8:49:01 PM, exit 0,
  167 files, 1,444 passed, 0 failed, 37 skipped, 4 todo.
- npm run build: 8:49:01 to 8:49:30 PM, exit 0; dist 945 files, 145,715,443 B.
- the replay, in two calls of node tools/replay.mjs --twice --all-rates (what npm run replay calls), the
  sixteen stored and judged files split five and eleven so that the rides of level 5 were known first:
  the five of la1-5, 8:49:30 to 8:55:09 PM, exit 1: 0 of 5 equal, all five MOVE (below), each played twice
  the same. The eleven others: begun after this commit; their line goes by mail and into the next block.
The trailer check before the push (the lead's word of 8:19 PM): 17 commits over main, each with the trailer
once, none with an empty field.

MEASURED before, on the old main d76bc4f5 (no figure of the hand-in):
- e7070d8e: tests/sim/boss 6:33:12 to 6:40:08 PM, exit 0, 281 files (277 passed, 4 skipped), 4,691 passed,
  37 skipped, 12 todo; the quick list 6:40:08 to 6:53:23 PM, exit 0, 160 files, 1,400 passed, 37 skipped,
  4 todo.
- 21d3cbbd (before the owners' re-seats): tests/sim/boss 6:05:49 to 6:12:46 PM, 281 files, 2 failed, 4,687
  passed, 4 failed (the four owners' tests named below and no other); the quick list 6:12:46 to 6:26:03 PM,
  160 files, 1,400 passed, 0 failed.
- bdac28a6: tests/sim/boss 5:33:05 to 5:40:19 PM, 280 files, 4,678 passed, 0 failed, 37 skipped, 11 todo;
  the quick list 5:40:19 to 5:53:25 PM, 160 files, 1,400 passed.
THROWN AWAY, both times named: a replay on bdac28a6 stopped by hand 41 s in at 5:54 PM (the lead's order on
T54's head); one on 21d3cbbd stopped 8 s in at 6:26 PM (to make SIGNS B's commit in a quiet tree); one on
e7070d8e begun 6:53:23 PM and stopped at 7:03 PM (the lead's order on T54's landing head); one on e7070d8e
begun 7:58:10 PM and stopped at 8:26:58 PM (main moved; it had shown 8 PASS and replays/la1-5-all-seed-0
moved); the eleven's call on 1d2f9725 begun 8:55:09 PM and stopped at 8:55:52 PM (to commit this file in a
quiet tree; begun anew after the push).

THE OWNERS' FOUR TESTS the cure reddened, and who turned them: bombardier-la5.test.ts, two (SIGNS A, her
c2d19355); bombardier-la6.test.ts, two (SIGNS B's file, my commit 33b62900 on his leave, his yes).

THE RIDES THAT MOVE, MEASURED on 1d2f9725 against the rides main 6315bbcc stores: the five of level 5 and,
of the sixteen, UNKNOWN for the other eleven until their call ends. Each moves in the Powder-Badger's fight
and is the same on two plays:
- replays/la1-5-all-seed-0: first unequal checkpoint 47 of 140, step 14121 (world tick 13800); no end played.
- judged/la1-5-none-seed-20261202-ipad: checkpoint 37 of 43, step 14728 (world tick 14588); death at 16372
  where the record says 18026.
- judged/la1-5-none-seed-20261202-phone-sideways: checkpoint 37 of 42, step 14080 (world tick 13920); death
  at 14471 where the record says 16685.
- judged/la1-5-none-seed-20261202-phone-upright: checkpoint 36 of 43, step 14054 (world tick 13914); death
  at 15275 where the record says 17844.
- judged/la1-5-none-seed-20261202-wide: checkpoint 36 of 40, step 14052 (world tick 13912); death at 14742
  where the record says 15721.
They are the capture builder's to record anew on the head that carries this piece.

THE CITADEL (land 6), NOT HELD, a question to the lead. The Citadel's card lays the Slam's plus round the
Hammer Warden (LA6-ashen-citadel.md l.76, the signature's `rings`), who walks at the knight; the Cannon
Warden's walk in does not draw that plus in. STATED by a probe of mine (not committed): against a knight who
stands at the wall the farthest keg's middle lay 7.17 and 7.24 L from the middle of a ring of 6 L. Not new
with the cure. One test marked todo in bombardier-ring-wall.test.ts says it. SIGNS B (6:34 PM): the file is
his; if the lead makes it a row he takes it red first. My pick: a row of its own, the Hammer Warden drawn in
the same way before the Slam.
A CONSEQUENCE ON THAT LAND, STATED by a probe: a knight who stands in the ring's middle through the rest
before the Slam has the Hammer Warden by him, and the Slam then catches the Cannon Warden, drawn in at 3.48
L: a Crossfire where there was none before the ruling. SIGNS B judges it the card's own (l.82 baits it).

STATED, held by no test: a walk a land's props shut in (the Fastness's clusters) lasts at most the ticks of a
walk across the ring and then ends in the Keg Lob; SIGNS A probed no such walk (her word, 6:16 PM: UNKNOWN).
Contact in a rest is harmless (l.128), so a Bombardier that walks in at a knight in its way hurts nobody.

T54, the replays the lead ordered. On e962ba75c77e4f9792a787d091bdc48c9725fc5b: MEASURED 5:54:47 to 5:54:50
PM, exit 1, 0 of 16, every ride REFUSED by the data set (ReplayDataSetError) and by nothing else. On the
landing head aa73b7e9f403b2664d2dfdc6378907be9469f0f1 (tree 76adb56c): MEASURED 7:03:37 to 7:57:52 PM, alone, exit 0, "PASS
16 of 16 replays equal at every checkpoint and at the end, and at 30, 60, 120 pictures a second" (mailed
7:58 PM). The 41 minutes I had said for it were a guess of mine and wrong: it took 54.

SLIPS of mine: two mails to SIGNS A and SIGNS B went out about 6:05 PM stamped "6:06 PM (clock read)" with no
fresh read of the clock; a line to the lead stamped 6:27 PM went out at 6:26 PM. No figure rests on either.
J2b's wall 4f9d19ee and his figures 6961e14e are NOT in this head: each is read and run by me after it.

NOT RUN: the whole npm test (the lead's word of T51); the built page in a browser; any head over main beyond
6315bbcc. Free disk: 2,694 MB at 8:55 PM (under 3 GB, said to the lead at 5:57 PM: no new clone, no new tree).

## J2b: W4 MUSTER LINE, EACH SIDE SAYS THE FIGURES OF ITS ROW: `Hazard.figures` written by the rules (O1774; Dec 6, 2026, 6:43 PM MT)

Signed J2b. The mapper's row O1774, the lead's yes of 5:41 and 5:56 PM MT ("Your next row O1774 YES, after J2
answers on the merge of the contract 700a5c41"), his word of 4:06 PM MT ("merge the contract's 700a5c41 ... not
72f16450"). THIS BLOCK'S MERGE BRINGS THE CONTRACT'S `700a5c4185c5dd01faf980f7dcf51eff7f3aad3e` ONTO
`agent/boss-2b`, over the wall's pushed `4f9d19ee`: I told J2 at 5:55 PM MT that I merge it locally and drop
it at his word. His answer was not with me when this block was written (his head `e7070d8e`, read at 6:43 PM MT, holds
neither the contract's sha nor the wall): the three commits and this block stand on my clone and are pushed
only at his yes on that merge. For J2's read and run; not a hand-in until he names it.

### What moves

| Commit | What |
|---|---|
| `809ea0c72f23c6c293c89037c3e9f16b9b96c82f` | the merge of the contract's `700a5c4185c5dd01faf980f7dcf51eff7f3aad3e` (`Hazard.figures`, `HazardFigure`, `figureStrays`; none of the seat's paths) |
| `db96a22c9faf93cbc5e26b893af11d54c9215aa7` | RED: `tests/sim/boss/warlord-muster-figures.test.ts` (new, 1 test) |
| `56af7027cabd681a432071acaa0f975346d8d45b` | the cure: `src/sim/boss/warlord.ts` (`figuresOf`, `guardLooks`; two lines of callers) |

- **What the rules say now.** Each of the two hazards of a Muster Line carries `figures` from the first tick
  of its tell (`startMuster`) and has it written anew on each tick of the march (beside its shape and its
  mark): the guards of ITS side that show on that tick, in their order from the aisle outward. A figure is
  `{ body, x, y }`: the catalogue's id of the land's regular body of the guard's behaviour (found as a helper
  of that behaviour is found, `index.ts` `helperOn`), and its ground point. An empty list where none of a
  side shows. No other hazard says the key.
- **For the picture alone** (l.524 "They are a formation effect, not helpers, and they do not count toward
  the cap"): no rule reads the key, no helper is called, nothing is spawned, what hurts is the hazard's shape
  (`rowOf`) as before. `rowOf`'s order is unchanged (x0, y0 the gap's end): the scene builder's band reads it.
- **No new key of the role's bag.** The looks are read once for a data set and a land (`guardLooks`, a cache
  beside the kit's, no part of the state); the places are reckoned on each tick from the bag's `aim` and `gap`.

### PICKS (each said in the code over `figuresOf` with its undo)

1. **Six.** l.522 and l.524 say "six"; the data's view of card W4 holds `Tell.gap_L` and `Tell.step_L` and
   no count. The count is `perGuard` of each of the Warlord's three kinds, six at the helper cap of six
   (l.105, l.477). To undo: a datum of the card's Tell (a row for the data builder), read in `figuresOf`.
2. **How the six are shared between the two sides** (l.524 "evenly spaced outside the gap" names no share).
   The row's line is the ring's whole width less the gap. Each side's floor across the march runs from the
   aisle's edge to its wall; the six are shared as the two floors are long, to the nearest whole guard (the
   left side's count rounded, the right side the rest), and each side's guards stand evenly over their own
   floor, half a space of theirs from the aisle's edge and half a space from the wall. So all six show where
   the row is widest and no guard stands in the aisle; the space differs between the two sides (with the
   aisle 2.5 L left of the ring's middle: one guard on 2.45 L, five on 7.45 L, 1.49 L apart). To undo: one
   space for both sides (the line's length by six) counted outward from each edge of the aisle; then a
   side's last guard may stand in the wall at every place of the march and five show at most.
3. **The kinds in turn along the whole row from the march's left end to its right**, in the order of the
   role's `GUARDS` (Swarmer, Pack Flanker, Heavy Shieldbearer; land 1: Boar Raider, Gargoyle Hound,
   Ogre-Knight), so each stands twice among six (l.524 "in the land's guard looks" names no order).
4. **Where they stand within the row's depth**: on its middle line. Through the tell, and in the strike
   until the row's front has gone the card's depth from the start wall, on the middle line of the row as it
   stands whole at that wall, 0.6 L inside it (l.522 "along the wall behind the Warlord", "1.2 L deep from
   front to back"); the hazard's own shape grows from the wall on those first ticks, the figures do not jump.
5. **Beyond the wall** (l.524 "those beyond the wall do not show" names no measure): a figure shows where
   its WHOLE BODY lies inside the round wall, by the data's body radius of its look's health class
   (`enemy_<class>_body_radius_L`, as `src/sim/enemies/bodies.ts` reads a regular's). So at the start wall
   in the tell only the two or three nearest the march's middle line show, and the row fills as it comes to
   the ring's middle. To undo: the radius is nothing (its ground point inside the wall).
6. **A spent row keeps its last list** until the frame sweeps it (MEASURED by the test's first run: a spent
   hazard of the row with an empty list). The scene builder reads none on a spent hazard (his 869a69d7).

### MEASURED

All on my clone, two cores, `nice -n 15`; clocks by `TZ=America/Boise date`.

| What | Command | Clock (MT) | Result |
|---|---|---|---|
| RED on `db96a22c` (the test, warlord.ts without the cure) | `npx vitest run tests/sim/boss/warlord-muster-figures.test.ts` | 6:05:33 to 6:05:35 PM | exit 1; 1 failed of 1: "tick 367: side 1 says its figures: expected undefined to be defined" |
| The cure, its test and the mark's | the same with `tests/sim/boss/warlord-muster-mark.test.ts` | 6:06:16 to 6:06:52 PM | exit 0; 2 files of 2, 2 tests of 2 |
| Types | `npx tsc --noEmit -p .` | before each commit | exit 0 |
| The boss folder on `56af7027` | `npx vitest run tests/sim/boss` | 6:22:56 to 6:29:35 PM | exit 0; 278 files passed, 4 skipped (282); 4,680 tests passed, 41 skipped, 12 todo (4,733). Beside the wall's `3153611e` (277 files, 4,679 passed): one file and one test more, this block's |
| The quick list on `56af7027` | `work/INTEGRATION.md` l.1059's eight paths | 6:29:35 to 6:42:56 PM | exit 0; 163 files passed (163); 1,413 tests passed, 38 skipped, 4 todo (1,455). Beside the wall's (160 files, 1,394 passed): 3 files and 19 tests more, the contract's merge |
| The build on `56af7027` | `npm run build` | 6:42:56 to 6:43:10 PM | exit 0; 942 files in dist/ |

- **The test's own ride** (the stronger Warchief of land 1, 9,000 ticks, the rider put at nine places of the
  ring loop by loop): 12 Muster Lines, 855 tell ticks and 2,475 live ticks; 12,687 figures listed, 1,587 of
  them in the tell; all six show on 956 ticks; 7,293 places of a tick shown by no figure, each beyond the
  wall with its body; 594 side-ticks with no place of the row; 3,858 ticks of the card with no helper
  called and nothing spawned; `figureStrays` none on every tick.
- **THE SIX RIDES, before and after** (the lead's word of 4:06 PM MT; temp tests of mine, never committed;
  F = `db96a22c` with the contract merged and warlord.ts without the cure, 6:07:20 to 6:15:07 PM MT;
  G = `56af7027`, 6:15:08 to 6:22:55 PM MT; E = the wall's `3153611e`). EVERY RIDE IS THE SAME ON E, F AND G:
  its end, its last tick, its counts and its hash at the last tick.

| Ride | End (E = F = G) | Hash at the last tick (E = F = G) |
|---|---|---|
| still recorder LA1.9 seed 20261202, wide | 56,022 steps, 3 Muster Lines, last tick 55,396 | `877b80aa4849d096` |
| still recorder LA1.9 seed 20261202, phone upright | 55,514 steps, 3 Muster Lines, last tick 54,908 | `2346fd9f356f05e8` |
| warlord-ride short plain LA1.6 seed 20261202 | the knight fell, 625 ticks of fight, last tick 805 | `1df4ccc2f41a78f2` |
| warlord-ride short strong LA1.9 seed 20261202 | the knight fell, 1,165 ticks of fight, last tick 1,345 | `3adfadddfd008bd0` |
| toppling, plain LA1.6 seed 20261202 | the Warchief died, 5,579 ticks of fight, 8 topples, last tick 54,298 | `72860edf617012db` |
| toppling, strong LA1.9 seed 20261202 | the knight fell, 2,374 ticks of fight, 2 topples, last tick 51,905 | `18957e81485983c5` |

- Free disk 7,123 MB at 6:43 PM MT; status clean after the chain; no fetch but the contract's sha by its
  full name (5:55 PM MT, 7,125 MB free before it).

### NOT RUN

- The whole `npm test`, `npm run replay`, the built page: not run. No picture was read: what the scene draws
  of the figures is the scene builder's (his reader `agent/scene-t55` 869a69d7, land 1 alone today).
- The hash on a tick where a row stands: NOT MEASURED (STATED by the contract: hashed where given). The six
  rides end with no row standing.
- The lands 2 to 8: the looks are read by the land's roster; MEASURED for land 1 alone (the test's fixture).
- The stored rides: quiet by skips on this data set (as in the wall's block); none recorded.

## J2b: THE STILL SHEET OF W4 ON MAIN d76bc4f5 (the lead's order of 4:55 PM MT; sent to him 5:54 PM MT; nothing committed)

Signed J2b. Two sheets, the tell and the march, each before (main `d76bc4f5`) and after (main with the
warlord.ts of `9793012e`, the mark's cure), wide and phone upright, sent to the lead as attachments; no file of
the repo moved. MEASURED: the ride recorded anew on main, LA1.9 seed 20261202, before 5:40:31 to 5:44:20 PM MT
and after 5:47:03 to 5:50:47 PM MT, 2 of 2 each, the same ride (hashes wide `86c80ae2e9b55fcf`, phone
`d18a78444e996300`); the stills at ticks 53,716 (tell) and 53,870 (march) wide, 51,920 and 52,074 on the phone;
the ring locked from 53,248 and 51,452. The tell before and after differs in 4,249 of 2,073,600 px (wide) and
149 of 3,013,524 (phone); the march differs plainly (after: the floor ahead marked, clear behind). SEEN: on
the phone about a third of the ring lies beyond the window's right edge. The lead's look is owed (his word of
5:56 PM MT).

## J2: THE STANDARD'S FALL AND THE HEAVE'S FACING (J2b's c4c9bd0a, 0626ef28) READ AND RUN, joined over main d76bc4f5; the measure of e386b3a3 (the lead's words of Dec 6, 2026, 4:46 and 5:29 PM MT; written 5:32 PM MT)

Signed J2. The code head of this block is the merge `93d4835824a91ee97cfadd68ba528937b9d40a79`: the seat's
e386b3a3 (TAKEN for T54, the lead's mail of 5:29 PM MT), J2b's `0626ef2842c6723a30203663c457a277d3886a29`
(merge 79d1f9df; it holds his fall `c4c9bd0a70755682852c63a7fd51c753e99bbccc` and, by his merge 7dbe84ee, the
contract's `3cc9457d85d8375e78762102d192d64d1bea0043`, PartStand.fall), and main
`d76bc4f5fa369c3bba11f42389b0def180772ee1` (round T53 landed). The commit that carries this block differs
from that merge by this file alone. src/data/MANIFEST.json: NOT MOVED against main (MEASURED, `git diff
--stat d76bc4f5 HEAD -- src/data/MANIFEST.json` prints nothing). One conflict in the two merges, this file:
every block kept, newest on top.

### The measure of e386b3a3 (W4's mark with my line), as mailed 5:25 PM MT: MEASURED

Each run alone, nice -n 15; beside them reads of files, gh api reads and mails, nothing run.
- the quick list, 4:31:02 to 4:44:38 PM MT: 158 files, 1,370 passed, 0 failed, 37 skipped, 4 todo; exit 0.
- `npm run replay`, 4:44:38 to 5:24:48 PM MT: PASS 14 of 14, equal at every checkpoint and at the end, at
  30, 60 and 120 pictures a second; exit 0.
- `npm run build`, 5:24:48 to 5:25:15 PM MT: exit 0; dist 3,785 files, 145,967,797 B.
- A SLIP OF MINE in the W4 mail, set right in the mail of 5:25 PM MT: J2b's pick is that l.524 says the
  mark clears behind the row and NOT who clears it.

### My line on J2b's fall c4c9bd0a and facing 0626ef28: READ AND RUN

- READ, by gh api and in the tree: the red c2af13b7 (tests/sim/boss/warlord-standard-fall.test.ts) and the
  cure ce3745f0 (`fallSide`: 1, -1 or no side, counted from the pole's foot on the topple tick; `sayStand`
  writes it once, on the tick `how` becomes 'lie'); the red bc8fc0e9
  (tests/sim/boss/warlord-heave-facing.test.ts) and the cure 10296502 (`sayFacing`: through the phase
  `raise` his body's `facing` is the level way to `stand.fall`, untold again the tick the heave is over).
  tests/sim/boss/warlord-standard-stand.test.ts: four expects WIDENED by the key `fall`, none taken away.
  warlord.ts alone of src/ is written by the two cures; role.ts, roles.ts, beats.ts are not. No number of the
  game typed (the signs 1 and -1 are the contract's sides).
- THE REDS, by me, 5:27:35 to 5:28:14 PM MT, on the merge 79d1f9df: warlord.ts of c2af13b7 (before the
  fall's cure): the fall's file 3 failed, 1 passed ("expected undefined to be -1"). warlord.ts of bc8fc0e9
  (before the facing's cure, the fall's in): the facing's file 4 failed, 1 passed ("expected undefined to
  deeply equal { x: -1, y: +0 }"). The file set back: both files and the stand's, 3 files, 15 passed.
- THREE BITES, by me, 5:28 PM MT, each set back after: the fall's side turned (`from < foot ? -1 : 1`): 7
  failed of 9 in the two files; the heave faces the other side (`x: -fall`): 3 failed of 5; the way kept
  after the heave (the `delete` taken out): 4 failed of 5.
- tsc --noEmit on 93d48358: exit 0 (5:29 PM MT).
- PICKS: 4, all src/sim/boss/warlord.ts, J2b's: two in `fallSide` (the rider on the pole's own line: away
  from the Warlord's body; both on the line: no side named), two in `sayFacing` (no side named: the bag's
  `aim`, his back to the rider; the run to the pole is not told).
- NOT RUN when this block was written: the folder, the quick list, `npm run replay` and `npm run build` on
  this head: they follow, alone, on the commit that carries this block, and their figures go into the mail
  and into the next block. The whole `npm test` is not run (T51).
- NOT IN THIS HEAD: the wall cure of the standard (J2b builds it on the data builder's 615f86da; it moves
  MANIFEST.json and the rides will be REFUSED until they are recorded anew: it comes as a sha of its own).

### The Powder Ring row (O1807, the lead's mail of 4:52 PM MT): where it stands, STATED

Not in this head. A red test and a cure are drafted and were tried once in the tree, 5:29 to 5:31 PM MT, then
taken out again (nothing of them is committed): the test red on the head as it is (the rider who stands
still in the ring's middle: the Bombardier tells 4.00 L from the middle and its farthest keg's middle lies
6.50 L out, ring 6 L), green with the cure (farthest 5.98 L, both forms, the eight lands signed). THE
COST, seen in that one try: 25 tests of 4 of the Bombardier's files turn red with the cure (bombardier.test.ts 20,
bombardier-la5 2, bombardier-la6 2 (one of them the Cannon Warden's band), bombardier-la8 1): their
fixtures lay the Bombardier by the wall, so it now walks in before the ring. Each is to be seated anew with
its check kept; the signature files' tests are their owners' and are asked of them. All of it STATED until
the red and the cure are committed and run.


## J2b: THE STANDARD AT THE RING'S WALL: the other side for the wall, but never onto the rider (LA1 l.151 first; O1810; Dec 6, 2026, 5:37 PM MT)

Signed J2b. THIS BLOCK'S MERGE MOVES `src/data/MANIFEST.json` ON THE SEAT'S BRANCH (and `src/data/views.json`
with it; the data set is `a5efab54` where it was `de035cc1`): the data builder's `615f86da`, merged by J2's
yes of 4:12 PM MT, on top of the facing's pushed `0626ef28`, for the one row the wall reads. The lead's ruling
of 3:56 PM MT, (2) and (3): the side of the fall \"away from the rider first; where the reach of the lying pole
on that side would cross the wall of the ring, the other side; where both cross, the side that keeps more of
it inside\", the reach \"ONE DATUM of the data\". Then his ruling of 4:55 PM MT on my measure (a standard at the
wall, the knight 2.61 L from it on its inner side: it fell to his side and lay over him): \"THE PLAN GOES FIRST
(boss-cards/LA1-borderland-keep.md l.151: a toppled standard never falls on the rider) ... the other side, BUT
ONLY where the lying pole does not cover the rider (your measure: the lying pole's box against his body
circle); where it would cover him, it falls away from the rider and the pole lies out through the wall, which
is the lesser fault and a fault of look alone, listed for the giants painter\". For J2's read and run; not a
hand-in until he names it.

### What moves

| Commit | What |
|---|---|
| `c6d6dc4368298a2dbadf4c79364bb351b1b2a2d1` | RED: `tests/sim/boss/warlord-standard-wall.test.ts` (new, 6 tests) |
| `0ee2f37f3f7bff1c6197f722ccfd21c67ecba3d8` | the merge of the data builder's `615f86da5be76e2cf76dbdf4f6f6c3dcef32fb7f` (54 files: `src/data/` 9, `pipeline/` 28, `tests/data/` 11, `kit/addenda/` 5, his report; none of the seat's) |
| `c0b5e10066b40c22300a61230371893af9abd8de` | the wall's cure: `src/sim/boss/warlord.ts` (`fallSide`, `WarlordSeams.standard` may answer `lieL`), `src/sim/boss/warlord-la1.ts` (`LIE_REACH`) |
| `8770c92c56ab1c371d53ff74186790c81922e256` | RED, the plan first: the same test file, 7 tests, two expects of mine turned (below) |
| `3153611e33652cc10848588b6877d7e2de3fc090` | the cure, the plan first: `src/sim/boss/warlord.ts` (`fallSide`, `lieOf`) |

- **The rule as it stands** (`fallSide`, asked on the tick the standard comes to lie): away from the rider.
  Where the far end of the pole lying on that side would come beyond the ring's wall and the other side has
  the longer floor, the other side, but only where the pole lying THERE would not touch the rider's body
  circle; where it would, away from him as first, and the pole lies out through the wall. With floor enough
  on the side away from him the wall is not asked.
- **The reach is the data's**: `warchief.standard_lie_reach_L`, a pick of the data (2.62 L, the giants
  painter's measure of his picture at the size `warchief.standard_radius_L`), read by `pickNumber` in
  `warlord-la1.ts`; no number of it is typed. The land answers `lieL`, the far end's length from the
  standard's place: the body's radius and the reach at the body's size. Plain 3.12 L, stronger form 3.744 L
  (the giants painter's word of 5:01 PM MT: this count IS what his picture draws; the stronger form is drawn
  with the plain lying key at its scale, its own key in no pack, its reach UNKNOWN if ever packed).
- **A land that names no `lieL`, a fight with no ring**: the wall is not asked; the side is the fall's as it
  was in `ce3745f0`.
- **TWO EXPECTS OF MINE TURNED**, both in `warlord-standard-wall.test.ts`, both written in `c6d6dc43` under
  the ruling of 3:56 PM MT and turned in `8770c92c` under the ruling of 4:55 PM MT: (1) \"where the pole fallen
  away from the rider would cross the wall, it falls to the other side\" had the knight on the line where it
  comes to lie; it now puts him clear of it, and a new test beside it holds him under it and expects the fall
  away from him; (2) \"where the pole would cross the wall on both sides, the side that keeps more of it
  inside\" the same, with a case added for the knight under the pole. No other expect turned, none loosened,
  none removed; no test of another file moved.

### PICKS

1. The pole's box (the ruling names no width, the data holds none of the pole): from the standard's place to
   the pole's far end along the level line, as wide as the standard's body (its radius to either side); a
   circle of `rider_body_radius_L` about the knight's place on the topple tick that touches the box is
   covered. It is wider and longer than the painted pole (whose foot stands on the rim of the body's circle,
   the painter's word): the other side is refused a little sooner than the picture needs. To undo: a width
   and a foot of the pole from a row of the data.
2. \"Would cross the wall\": the pole's far end alone is asked, a point on the level line through the
   standard's place; an end that lies on the wall itself does not cross. To undo: the pole's width counted.
3. Two floors of one length where both cross: away from the rider, as first. To undo: one side named.
4. No side away (the rider and the Warchief both on the pole's line) and a side that would cross: the side
   with the longer floor; floors of one length, or floor enough on both: no side named, as before. To undo:
   no side named on that line at the wall either.
5. The stronger form's reach is the row's at its larger size (`warchief.standard_radius_strong_L` over
   `warchief.standard_radius_L`), the body's radius counted before it. To undo: the row alone, from the
   standard's place, in both forms.

### MEASURED (this machine, alone on it; clocks Mountain Time)

| What | Command | Result | Clock |
|---|---|---|---|
| red on `c6d6dc43` (the facing's data) | `nice -n 15 npx vitest run tests/sim/boss/warlord-standard-wall.test.ts` | 6 failed of 6, each \"the picks hold no value named warchief.standard_lie_reach_L\" | 4:53:08 to 4:53:20 PM |
| red on the merge `0ee2f37f` | the same | 3 failed, 3 passed of 6 (\"expected 1 to be -1\", \"expected undefined to be -1\") | 4:53:47 to 4:53:59 PM |
| the wall's cure `c0b5e100` | `npx tsc --noEmit -p .`; the five standard files | exit 0; 27 of 27 passed | 4:54:36 to 4:54:48 PM |
| red on `8770c92c` (the plan first) | the wall's file | 2 failed, 5 passed of 7 (\"expected -1 to be 1\") | 4:57:42 to 4:57:54 PM |
| the cure `3153611e` | `npx tsc --noEmit -p .`; the five standard files | exit 0; 28 of 28 passed | 4:58:20 to 4:58:31 PM |
| the boss folder on `3153611e` | `nice -n 15 npx vitest run tests/sim/boss` | exit 0; 277 files passed, 4 skipped; 4,679 tests passed, 41 skipped, 12 todo | 5:11:13 to 5:17:50 PM |
| the quick list (`work/INTEGRATION.md` l.1059) | `nice -n 15 npx vitest run tests/sim/contract tests/sim/integration tests/sim/loop tests/sound tests/engine-math.test.ts tests/no-clock.test.ts tests/bots/replays.test.ts tests/sim/rider/walls-clip.test.ts` | exit 0; 160 files; 1,394 passed, 38 skipped, 4 todo | 5:17:50 to 5:31:03 PM |
| the build | `npm run build` | exit 0 | 5:31:03 to 5:31:18 PM |

**THE STORED RIDES ON THE NEW DATA SET** (J2's condition (c) of 4:12 PM MT; by file and test; I cured none
and recorded none). Against the facing's sha: one test fewer passed and one more skipped in the quick list,
four more skipped in the boss folder, no red.
- `tests/sim/integration/stored-rides.test.ts`: \"the shortest stored ride of this tree's data set, played
  anew, meets every checkpoint of its file ...\" is SKIPPED (`it.skipIf(mine.length === 0)`): no stored ride
  is of this tree's data set. Its other test passed.
- `tests/sim/boss/skylord-block-what.test.ts`: 4 of 11 skipped (its test 7, once per stored ride,
  `it.skipIf(!ofThisDataSet(s.file))`); on the facing's sha the folder's count of skips was four lower.
- `tests/bots/replays.test.ts`: 10 of 10 PASSED, not red as J2 expected: it reads each file of
  `replays/` against its line of the README and plays none.
- By reading, not by a run: the 4 files of `replays/` and the 10 of `judged/` all carry the data hash
  `de035cc1`; the tree's is `a5efab54`. 0 of 14 are of this data set. `npm run replay` NOT RUN (it would
  refuse them, STATED by the data builder).

### HOW OFTEN THE LAST CASE COMES (the lead's order of 4:55 PM MT), on my two toppling rides

The two measures of `warlord-ride.test.ts` that run with `WARCHIEF_RIDES=1` (the kiter at the standard, from
the level's start), played by a test of mine that is in no commit on two states of the two files of mine, the
rest of the tree `3153611e`: D the merge alone (`0ee2f37f`: the fall away from the rider, no wall), E the wall
with the plan first (`3153611e`). MEASURED 4:59:39 to 5:07:20 PM MT, 2 of 2 passed on each. The case of each
topple is counted by that test from the state the topple tick left (the knight's place is that tick's, after
his step). In both rides the Warchief plants the standard 0.60 to 0.77 L from the wall on the pole's line, so
EVERY topple of the two rides is a topple at the wall.

| Ride | Topples | The other side taken, the knight clear | THE LAST CASE: away from him, out through the wall | The knight on the standard's own place |
|---|---|---|---|---|
| plain, LA1.6, seed 20261202 | 8 | 3 (ticks 49,112; 53,187; 53,950) | **3 of 8** (ticks 50,471; 51,857; 52,622: he 0.51 to 1.71 L along the line on the long side, 0.33 to 0.72 L off it) | 2 (ticks 49,880; 51,254: he within 0.15 L of it; it falls to the long side, floor enough) |
| strong, LA1.9, seed 20261202 | 2 | 1 (tick 50,343) | **1 of 2** (tick 51,549: he 0.71 L along, 0.10 L off) | 0 |

On D the same topples: plain 6 of 8 lay out through the wall (the 3 and the 3), strong 2 of 2. So the wall's
rule halves the fault of look on these rides and leaves 4 of 10 for the giants painter: the pole's picture
cut at the wall. In the 2 topples with the knight on the standard's own place the box of pick 1 touches him
whichever side it falls to (he stands inside the standard's circle); the painted pole begins at the circle's
rim, 0.5 L out, and his circle is 0.36 L: by the picture it does not lie on him (my reading of the painter's
word, no still made).

### THE RIDES, before and after this writing

D and E as above; C is the facing's `10296502` on the old data set (the block below). The four rides on E
MEASURED 5:07:20 to 5:11:13 PM MT, on D 5:32:01 to 5:35:51 PM MT, 4 of 4 passed on each.

| Ride | End, last tick | Last hash on C | on D (the merge) | on E (the wall) | C to D | D to E |
|---|---|---|---|---|---|---|
| my still recorder, LA1.9, seed 20261202, the wide window | as on C: stopped after its third Muster Line, 56,022 steps; 55,396 | `bb12569190808c52` | `877b80aa4849d096` | `877b80aa4849d096` | MOVED | EQUAL |
| my still recorder, LA1.9, seed 20261202, the upright phone | as on C: 55,514 steps; 54,908 | `c064d7e29eebfa78` | `2346fd9f356f05e8` | `2346fd9f356f05e8` | MOVED | EQUAL |
| `warlord-ride.test.ts`, the short ride, plain (LA1.6) | as on C: the knight fell after 625 ticks of fight, 66 and 99 hits; 805 | `72ac0832a376194b` | `1df4ccc2f41a78f2` | `1df4ccc2f41a78f2` | MOVED | EQUAL |
| `warlord-ride.test.ts`, the short ride, strong (LA1.9) | as on C: the knight fell after 1,165 ticks of fight, 73 and 151 hits; 1,345 | `5f7ea71ce5ccb07d` | `3adfadddfd008bd0` | `3adfadddfd008bd0` | MOVED | EQUAL |
| the toppling ride, plain (LA1.6) | as on C: the Warchief died after 5,579 ticks of fight, 8 topples, 429 and 1,198 hits; 54,298 | `a563572d9ab62547` | `72860edf617012db` | `72860edf617012db` | MOVED | EQUAL |
| the toppling ride, strong (LA1.9) | as on C: the knight fell after 2,374 ticks of fight, 2 topples; 51,905 | `ff67bb2aa5628632` | `18957e81485983c5` | `18957e81485983c5` | MOVED | EQUAL |

Every end, every count of hits, every bar and every last tick is equal on C, D and E. The last hash MOVED
from C to D on all six, by the data merge alone (the two files of mine are not in it; which of the merge's
rows moves the hash is UNKNOWN, not looked for). From D to E, the wall, it is EQUAL on all six. The side
written moved as the rule says: plain, `fall` on the 1,060 lying ticks, D 1 on 773 and -1 on 287, E 1 on 402
and -1 on 658; strong, on the 274, D -1 on all, E 1 on 145 and -1 on 129; `facing` through the heave on 960
and 240 ticks on both. The last hash is equal over the wall because no standard lies on the last tick.

### NOT RUN

`npm run replay`; the whole `npm test` (the lead's order); nothing over main `d76bc4f5` (J2's word of 4:54 PM
MT: the merge of main is his); no still of a standard lying at the wall; the scene's and the painter's sides
of `stand.fall` (`agent/scene-t55`, `agent/world-giants`: STATED by them, not read by me on this head).

## J2b: THE WARCHIEF HEAVES THE STANDARD UP FACING THE SIDE IT FELL TO: the rules write his `facing` through the raise (LA1 l.149; Dec 6, 2026, 4:52 PM MT)

Signed J2b. The lead's ruling of 3:56 PM MT, (1), on the giants painter's still of 3:45 PM MT (with the pole
fallen away from the rider and the Warchief drawn facing the rider, he stood on the pole that lay behind him):
"YES to your pick: the rules write body.facing through the raise in warlord.ts so that he faces the side the
standard fell to (the pole before him, never under him), red first." It stands on the fall's sha below
(`c4c9bd0a`) and needs nothing of the contract beyond that sha's `3cc9457d` (`Enemy.facing` is the contract's
E4, "its owner writes it"). No data row is under it. For J2's read and run; not a hand-in until he names it.
The title of the block below read 4:03 PM MT; the clock's read was 4:02 PM MT, and it now says so.

### What moves

| Commit | What |
|---|---|
| `bc8fc0e975f2fbdc8ad60a931ee4003049c3113b` | RED: `tests/sim/boss/warlord-heave-facing.test.ts` (new, 5 tests) |
| `10296502b7a3b6b57d8fdac28e46c38430f7d305` | the cure: `src/sim/boss/warlord.ts` (`sayFacing`; `move`, `rest`) |

- **The cure**: `sayFacing`, asked in `move` after the role's step and before the standard's body is tended,
  and in `rest` (a Rise again). Through the phase `raise` the Warchief's `body.facing` is the level way to the
  side the standard's part says it fell to (`{ x: stand.fall, y: 0 }`), wherever the rider rides then. The tick
  the heave is over (the step began in the heave and left it; a Rise again broke it off) the way is deleted:
  told no way, as before. On every other tick the role leaves his way as it stands.
- **Why the way is deleted on one tick and not on every tick outside the heave**: my first cure deleted it on
  every tick that is not the heave's. MEASURED 4:06:18 to 4:06:32 PM MT: 1 failed of 21 in the four standard
  files, `warlord-standard-facing.test.ts` l.76 ("where the Warchief is told a way of his own (his `facing`),
  the standard takes that and not the rider's side"): a way another hand told him was wiped. The cure as
  committed keeps such a way; that expect stands as it was. No expect turned, none loosened, none removed.
- **Before the standard is tended**: the standard that stands again on the heave's last tick takes its side as
  before (`tend`: his own `facing` where one is told, else the rider's side), not the way the heave told.
- **The red test** (5): the level way to the fall's side on every tick of the heave while the knight rides
  round the pole, and no way on any tick outside it; the standard standing again takes the rider's side on
  that tick; no side named: his back to the rider; a Freeze in the heave holds the way and a Rise again in the
  heave leaves it untold on that tick; a standard a signature's stagger laid down (no run, no heave) tells no
  way on any tick.

### PICKS

1. The ruling names the side the standard fell to; where NO side is named (the rider and the Warlord both on
   the pole's line on the topple tick, or no body of the standard left) his way through the heave is the bag's
   `aim`, the way from the rider to him on the tick he came to the pole: LA1 l.149 "it stands with its back to
   the rider". To undo: untold there.
2. "Through the raise" (the ruling) and the giants painter's word of 3:48 PM MT ("`toBanner`: leave it
   untold"): the run to the pole is not told. To undo: the run's last ticks told too.
3. A Warlord that dies in the heave keeps the way it faced on its last tick (`died` has no step after it). To
   undo: deleted in `died`.
4. The way is level, of length one: `x` is the fall's side and `y` nothing, whatever the rider's height on the
   floor (the painted pole lies to the left or to the right alone). To undo: the way to the pole's far end.

### MEASURED (this machine, alone on it; clocks Mountain Time)

| What | Command | Result | Clock |
|---|---|---|---|
| red, on `ce3745f0`'s rules | `nice -n 15 npx vitest run tests/sim/boss/warlord-heave-facing.test.ts` | 4 failed, 1 passed of 5 ("expected undefined to deeply equal { x: -1, y: +0 }") | 4:05:41 to 4:05:44 PM |
| types, the cure | `npx tsc --noEmit -p .` | exit 0 | 4:07:04 PM |
| the four standard files, the cure | `nice -n 15 npx vitest run` heave-facing, standard-fall, standard-stand, standard-facing | 21 of 21 passed | 4:07:04 to 4:07:16 PM |
| the boss folder on `10296502` | `nice -n 15 npx vitest run tests/sim/boss` | exit 0; 276 files passed, 4 skipped; 4,676 tests passed, 37 skipped, 12 todo | 4:07:55 to 4:14:50 PM |
| the quick list (`work/INTEGRATION.md` l.1059) | `nice -n 15 npx vitest run tests/sim/contract tests/sim/integration tests/sim/loop tests/sound tests/engine-math.test.ts tests/no-clock.test.ts tests/bots/replays.test.ts tests/sim/rider/walls-clip.test.ts` | exit 0; 160 files; 1,395 passed, 37 skipped, 4 todo | 4:14:50 to 4:28:23 PM |
| the build | `npm run build` | exit 0; dist/ 942 files | 4:28:23 to 4:28:38 PM |

### THE FOUR RIDES, before and after each writing (the lead's order of 3:56 PM MT and his word of 4:06 PM MT)

Played by a test of mine that is in no commit, on three states of `src/sim/boss/warlord.ts` alone, the rest
of the tree `10296502`: A before the fall (`7dbe84ee`), B after the fall (`ce3745f0`), C after the facing
(`10296502`). The figures are not written yet (O1774); they are measured the same way when they are. Each
line: how the ride ended, its last tick, the hash of its last state (`sim.hash()`). MEASURED 4:28:45 to
4:40:10 PM MT, 4 of 4 passed on each state.

| Ride | End | Last tick | Last hash | A to B | B to C |
|---|---|---|---|---|---|
| my still recorder, LA1.9, seed 20261202, the wide window (1920 by 1080, row computer) | stopped after its third Muster Line, 56,022 steps, the run not ended | 55,396 | `bb12569190808c52` | EQUAL | EQUAL |
| my still recorder, LA1.9, seed 20261202, the upright phone (1179 by 2556, row phone) | stopped after its third Muster Line, 55,514 steps, the run not ended | 54,908 | `c064d7e29eebfa78` | EQUAL | EQUAL |
| `warlord-ride.test.ts`, the short ride, plain (LA1.6, seed 20261202) | the knight fell (death) after 625 ticks of fight; 66 hits on the standard, 99 on the Warchief | 805 | `72ac0832a376194b` | EQUAL | EQUAL |
| `warlord-ride.test.ts`, the short ride, strong (LA1.9, seed 20261202) | the knight fell (death) after 1,165 ticks of fight; 73 hits on the standard, 151 on the Warchief | 1,345 | `5f7ea71ce5ccb07d` | EQUAL | EQUAL |

**What those four do not say**: in NONE of the four does the standard topple (MEASURED on each state: 0 ticks
lying, 0 ticks of the heave). They are equal because neither writing is reached in them. So I played two rides
more in which it is struck down, the same way, on the same three states (the measures of
`warlord-ride.test.ts` that run with `WARCHIEF_RIDES=1`: the kiter at the standard while it is a target, from
the level's start, the knight's health kept until the Warchief's warning). MEASURED 4:40:16 to 4:51:25 PM MT,
2 of 2 passed on each state.

| Ride | End | Last tick | Last hash | Ticks lying / of the heave | A | B | C |
|---|---|---|---|---|---|---|---|
| plain, LA1.6, seed 20261202 | the Warchief died after 5,579 ticks of fight; 8 topples | 54,298 | `a563572d9ab62547` EQUAL on A, B, C | 1,060 / 960 | no `fall` on any of the 1,060; `facing` told on 0 ticks | `fall` on all 1,060 (1 on 773, -1 on 287); `facing` on 0 | `fall` as B; `facing` told on 960 ticks, the heave's 960 |
| strong, LA1.9, seed 20261202 | the knight fell (death) after 2,374 ticks of fight; 2 topples | 51,905 | `ff67bb2aa5628632` EQUAL on A, B, C | 274 / 240 | no `fall` on any of the 274; `facing` on 0 | `fall` on all 274 (-1); `facing` on 0 | `fall` as B; `facing` told on 240 ticks, the heave's 240 |

So in a ride that topples it the two writings are made (B, C) and the ride plays the same to its end: same
end, same hits, same bars, same last hash. The last hash is equal there because the standard stands and no
heave is under way on the last tick; a state caught while it lies or is heaved holds the new keys, and whether
its hash moves is the contract's hash (STATED by the contract builder: `fall` is hashed where given), which I
did NOT measure tick by tick.

### NOT RUN

`npm run replay`; the whole `npm test` (the lead's order); nothing over T53's heads or over main `d76bc4f5`
(J2's word of 3:42 PM MT: the join is his); no still or picture of the heave (the painter's side is
`agent/world-giants b231d15a`, STATED by him, not read by me).

## J2: W4's MARK (J2b's 6964392f) READ AND RUN; the join's measure on 4047cadb; the rides of T53's two heads (the lead's words of Dec 6, 2026, 2:41, 3:35 PM MT; written 4:30 PM MT)

Signed J2. The code head of this block is J2b's `6964392f8e6243328f2afc178dc87531d77f4204`, joined to the
seat's branch as it stands (a fast-forward: it holds the seat's 4047cadb); the commit that carries this
block differs from it by this file alone. src/data/MANIFEST.json: NOT MOVED (MEASURED, `git diff --stat
7e5612b0fc7f53c9d56addfdd78797b7e3e184ee HEAD -- src/data/MANIFEST.json` prints nothing).

### My line on J2b's 6964392f (W4 Muster Line, each side's mark for the paint): READ AND RUN

- READ, the diff whole (4047cadb to 6964392f, by gh api): src/sim/boss/warlord.ts (`MUSTER_SIDES`, the two
  signs that stood typed twice; `rowReach`, the row's two ends lifted out of `rowOf` unchanged; `sideMark`;
  the mark and `tellAt` on the two hazards at the tell; the mark drawn anew from the row's back on a
  marching tick); tests/sim/boss/warlord-muster-mark.test.ts (new); the measure's file (it also prints the
  scene's list on a marching tick); his report block. role.ts is read (`laneBox`) and not written. No number
  of the game typed; no expect of another test moved; the told shape and the row that hurts untouched.
- THE RED, by me, 3:33:55 to 3:33:59 PM MT: warlord.ts set back to 4047cadb's, his test alone: 1 failed,
  "tick 367: side 1 carries a mark: expected undefined to be defined". Set back; tree clean.
- GREEN with the cure, 3:34 PM MT: tsc 0; the file 1 passed (12 Muster Lines, 855 ticks of a tell, 2,475
  of a march, 6,066 boxes, 594 sides of no floor, 0 sides holding the whole ring, 5,894,368 places asked).
- TWO BITES OF MINE, by mutation of warlord.ts, each set back, 1 failed each, 3:35 PM MT: the box's back
  held at the start wall on a marching tick ("tick 476: side 1, the box's back -6 at the row's back
  -5.866666666666666"); the kind `stampede` on a side with no floor ("expected 'stampede' to be 'none'").
- `LANE_CORNERS=1`, 3:36:05 to 3:36:07 PM MT: 6 passed of 6; on a marching tick (564 of 451 to 676) the
  scene lists 2 items of mark stampede from the rows' backs, -1.120 L, to 6.000 L along the march.
- tests/sim/boss on 6964392f, alone, nice -n 15, 4:22:23 to 4:29:19 PM MT: exit 0; 278 files (274 passed,
  4 skipped); 4,657 passed, 0 failed, 37 skipped, 12 todo. As he says.
- NOT RUN by me on 6964392f when this was written: the quick list, `npm run replay`, `npm run build` (his
  three, STATED by him, are of the tree before his merge of 4047cadb). They are run on the head that
  carries this block and said in the block above this one.
- HIS TWO PICKS, read against the plan and the scene: (1) the role draws the box in behind the row tick by
  tick. READ: src/scenes/level/footprint.ts lists `stampede` in CUT_BEHIND and `keptLane` cuts from the
  back of what hurts or of the owner's body; the Warlord stands 5.400 L behind the ring's middle on one
  side's floor (the measure's print), so by the scene's cut alone that side would stay marked behind the
  row. His pick gives l.524's "behind the row the mark clears" to every reader; its undo is one line. I
  sign it. (2) a side with no floor says `none`: held by the test (594 sides) and by my bite.
- NOT MET by a test, as he says: a side that holds the whole ring (0 of 6,066 boxes).
- THROWN AWAY: my first folder run on 6964392f, 3:35:16 to 3:36:03 PM MT, stopped by me for the lead's
  order of 3:35 PM MT.

### THE JOIN, the rest of its measure on 4047cadbd736603bd21c1a42092ef0e96e7e0e82 itself (as mailed 3:33 PM MT)

| what | when (PM MT) | result |
|---|---|---|
| tsc --noEmit | 2:22 | exit 0 |
| the quick list (work/INTEGRATION.md) | 2:23:08 to 2:36:38 | exit 0; 158 files; 1,370 passed, 0 failed, 37 skipped, 4 todo |
| npm run replay | 2:50:59 to 3:32:05 | PASS 14 of 14 |
| npm run build | 3:32:05 to 3:32:30 | exit 0; dist 3,785 files, 145,967,352 B |

Each alone. THROWN AWAY: a replay 2:36:47 to 2:41:43 PM, stopped by me for the lead's order of 2:41 PM. The
14 stored rides are of land 1 and say nothing of the Courtier's fight. tests/sim/boss was run on ca0de0f7
(the block below) and not again on 4047cadb. The lead READ it at 3:35 PM MT: it is inside SIGNS B's one head
442b45e28f225ba32156d6ab806bd038f5685411, taken for the round after, the three open conditions standing.

### T53, THE TWO HEADS OF THE TRIAL (run by me, detached in my own clone; nothing built on them)

| head | what | when (PM MT) | result |
|---|---|---|---|
| first, 1d69962390fcda9e4e4d4a4ccc46800800ee3726 (tree 6a9e82bf) | tsc --noEmit | 2:42 | exit 0 |
| | tests/sim/boss | 2:43:08 to 2:49:35 | exit 0; 270 files (267 passed, 3 skipped); 4,528 passed, 0 failed, 36 skipped, 11 todo |
| | npm run replay | 2:49:35 to 2:49:38 | EXIT 1, "FAIL 0 of 15": NO RIDE PLAYED, all 15 REFUSED (ReplayDataSetError: made on the data set de035cc1..., the data set here 133022e5...) |
| second, bb6033471442e706363891b0ad43d649b8ea8364 (tree 4b9d53e4) | npm run replay | 3:36:35 to 4:21:48 | EXIT 0, PASS 15 of 15 (replays/ five, judged/ ten), equal at every checkpoint and at the end, twice, at 30, 60 and 120 pictures a second |

Each alone, nice -n 15. The first head's refusal was as the lead expected (his word of 2:51 PM MT: the rides
recorded anew ride the second head). NOT RUN on the second head: tsc, tests/sim/boss, the quick list, the
build, the whole npm test. Free disk after the two fetches (1,034 and 98 blobs): 3.0 GB.

### The standard's fall (the lead's row of 2:16 PM MT), where it stands

- The one line asked, mailed 2:23 PM MT: the side was the standard part's `facing`, warlord.ts, written only
  on the tick it comes to stand planted and held while it lies; neither door of the topple wrote a side.
- Passed to J2b (warlord.ts is under his hand), red first, through me. The lead's ruling of 3:05 PM MT
  (STATED by J2b, his mail of 4:02 PM MT): "the side the standard falls to is A SIGN OF ITS OWN written by
  the rules on the topple tick, NOT the facing of the part turned on that tick".
- His c4c9bd0a70755682852c63a7fd51c753e99bbccc (the contract's 3cc9457d merged for `PartStand.fall`; red
  c2af13b7; cure ce3745f0): the two diffs READ by me through gh api; NOT RUN by me yet. On top of it, by the
  lead's ruling of 3:56 PM MT, his facing through the raise and the side at the ring's wall are coming.
- A correction of mine: a mail to the lead stamped 2:25 PM MT went out between 2:23 and 2:24 by the clock.
## J2b: A TOPPLED STANDARD FALLS AWAY FROM THE RIDER: the rules write the side, `stand.fall` (LA1 l.151; Dec 6, 2026, 4:02 PM MT)

Signed J2b. The lead's row of 2:16 PM MT (by J2's mail of 2:25 PM MT): "THE TOPPLED STANDARD FALLS TOWARD THE
RIDER AND LIES UNDER HIM", against `game-plan/boss-cards/LA1-borderland-keep.md` l.151 "a toppled standard
never falls on the rider". The lead's ruling of 3:05 PM MT, the sentence the sign stands on: "I rule YES, that
the side the standard falls to is A SIGN OF ITS OWN written by the rules on the topple tick, NOT the facing of
the part turned on that tick". The word is the contract builder's `PartStand.fall?: 1 | -1` (and the same key
on `WorldItem.stand`), his `3cc9457d85d8375e78762102d192d64d1bea0043` on `agent/contract-t55`, HANDED to the
lead by his mail of 3:38 PM MT (STATED) and named standing by the lead at 3:38 PM MT. For J2's read and run;
not a hand-in until he names it.

### What moves

| Commit | What |
|---|---|
| `7dbe84ee19e661d6d87d16cea0b0199acc4997d5` | my merge of the contract's `3cc9457d` (198 commits of his chain, 775 files; it holds main `7e5612b0`, not T53's heads) |
| `c2af13b724d5317703fdfdb035a7c875ccc4e629` | RED: `tests/sim/boss/warlord-standard-fall.test.ts` (new, 4 tests); 4 expects of `tests/sim/boss/warlord-standard-stand.test.ts` TURNED |
| `ce3745f032b654534a98bc5e65951982c5e23fa7` | the cure: `src/sim/boss/warlord.ts` (`sayStand`, `fallSide`) |

- **The cure**: `sayStand` writes `part.stand.fall` on the tick the word becomes `lie`, by either door (`topple`
  through a signature's `struck`; a signature's stagger with `toppled`): `fallSide`, 1 where the rider stands
  to the left of the pole's foot (the banner's place) on that tick, -1 where he stands to its right. The lying
  stand is kept as it is, so the side holds through the lie and the heave wherever he rides; it goes with the
  stand when the standard is planted again (the contract's guard `partStandStrays`). The part's `facing` is not
  turned. No length of the pole is read or typed.
- **The red test**: struck down with the knight at six places by the foot (right, left, off its level line on
  either side, nearer its line than the foot is wide): `fall` is the side away from him on the topple tick and
  on every tick it lies while he rides round the pole, through the heave (`until` set), the `facing` as it was;
  planted again, no `fall`. The rider on the pole's line: away from the Warchief. Both on the line: `lie` and
  no `fall`. The stagger's door (a signature of the test's own over the Keep's): the same.
- **EXPECTS TURNED by this row** (said as the house's rule asks): `warlord-standard-stand.test.ts` (my T51
  file) held the whole lying word, `{ how: 'lie', since }` at l.146, l.151 and l.248 and `{ how, since, until }`
  at l.166. Each now holds `fall` too, the side counted by the test from the knight's place (`away`): exact as
  before, one key more. None loosened, none removed.

### PICKS

1. J2's (2:25 PM MT; l.151 names no side for a rider on the pole's own line): there it falls away from the
   Warlord's own body. To undo: one side named for the line.
2. The rider and the Warlord both on the pole's line: NO side is named (the contract's sentence "absent ... on
   a lying part whose maker names no side"), the painter draws it as it stood. J2's word was "the side it
   had", which was the facing's; with a sign of its own that is the absent key. To undo: a side named there.
3. The side is counted from the pole's foot (`own.banner`), not from the Warchief's body.

### MEASURED (Dec 6, 2026, Mountain Time; one machine, each run alone)

| What | Clock | Result |
|---|---|---|
| RED on `7dbe84ee` + the tests, the three standard files | 3:39:46 to 3:39:50 PM | 5 failed, 11 passed of 16 (fall 3 of 4 red: "expected undefined to be -1"; stand 2 of 6 red; facing 6 of 6 green); tsc exit 0 |
| the cure, tsc and the three standard files | 3:40:21 to 3:40:35 PM | tsc exit 0; 16 of 16 passed |
| `nice -n 15 npx vitest run tests/sim/boss` on `ce3745f0` | 3:41:02 to 3:47:59 PM | exit 0; 275 files passed, 4 skipped; 4,671 tests passed, 37 skipped, 12 todo |
| the quick list (work/INTEGRATION.md l.1059) on `ce3745f0` | 3:47:59 to 4:01:19 PM | exit 0; 160 files passed; 1,395 tests passed, 37 skipped, 4 todo |
| `npm run build` on `ce3745f0` | 4:01:19 to 4:01:39 PM | exit 0 |

- **The stored rides, by READING** (the contract builder's word: the key is hashed where given, so a ride whose
  standard topples moves its hash from the cure): on this tree `replays/` holds 4 files, all LA1.1, and
  `judged/` 10 files, LA1.1 and LA1.5; the Warchief fights on LA1.6, LA1.8, LA1.9 and LA1.10 alone
  (`src/data/levels.json`). None meets him. T53's second head records the stored rides anew: NOT READ there.
- Before the contract's sha, on `6964392f` with the draft: the boss folder 3:13:30 to 3:20:25 PM, 1 file failed
  (the T51 file's two whole-word expects, turned since), 274 passed.

### NOT RUN

- `npm run replay`; the whole `npm test` (the lead's order); anything over T53's heads (J2's word of 3:42 PM
  MT: the join over `bb603347` is his, once, for the seat; I do not merge it).

### OPEN, RULED BY THE LEAD AT 3:56 PM MT, built on top of this sha

1. `body.facing` of the Warchief through the heave (`raise`): he faces the side the standard fell to. Today
   the role writes no `facing` on his body on any tick (MEASURED by rg); red first.
2. The side at the ring's wall: away from the rider first; where the lying pole's reach on that side would
   cross the wall, the other side; where both cross, the side that keeps more of it inside. The reach is one
   row of the data (the giants painter measures it, the data builder writes it; the name agreed first); the
   red test against the row's name, the cure when the row is in.

## J2b: W4 MUSTER LINE, EACH SIDE CARRIES ITS MARK: the floor ahead of the row stays marked, behind it it clears (O790 (C), the cure; Dec 6, 2026, 2:56 PM MT)

Signed J2b. The lead's ruling of 1:23 PM MT, (C): "the floor AHEAD of the row stays marked while the row marches
and clears behind it. That is a cure of yours in warlord.ts, RED FIRST, to J2 for read and run first"; (B), as
corrected at 1:26 PM MT: "you give each side its mark for the paint, the box from wall to wall along the march
and from the edge of the aisle to the wall"; the ring cut is the scene's and nothing is asked of it. (A), the
corners: no cure, closed. For J2's read and run; not a hand-in until he names it.

### What moves

| Commit | What |
|---|---|
| `e9a97571d3101965447e14cbc7edc951672744e8` | RED: `tests/sim/boss/warlord-muster-mark.test.ts` (new, one test) |
| `9793012e299e26a5aa907186f6d1dd58f91a9d7e` | the cure: `src/sim/boss/warlord.ts`; the measure `tests/sim/boss/role-corners.measure.test.ts` reads the scene's list too |
| `59f1c9647ab2ccac0a1ab68be10c00e39ba0d682` | my merge of the seat's head `4047cadbd736603bd21c1a42092ef0e96e7e0e82` (J2's word of 2:25 PM MT) |

- **The cure** (`warlord.ts`, `sideMark`): each of the card's two hazards carries `tellAt` and a `mark`, a
  Stampede band's box (`role.ts`, `laneBox`, read and not written) along the march, from `back` to the far wall,
  across from the aisle's edge to the wall on its side. At the tell `back` is the start wall and `from` the
  tell's tick; on every tick of the march `back` is the row's back (`rowReach`). The told shape (the way-out
  check's, radius 10.6 L) and the row that hurts are as they were: the mark is written for the paint.
- **The red test** holds, over 9,000 ticks with the rider put at nine places loop by loop: the mark on both
  hazards, `tellAt` = `mark.from` < `liveAt`; the box along the march, its front at the far wall, its back at
  the start wall in the tell and at the row's back in the strike (within two ticks' march); across from the
  aisle's edge (no farther than the other wall) to the wall; a side with no floor says `none`; on a grid of
  0.25 L the floor beside the aisle and not behind the row is marked, the floor behind the row and the aisle
  are not.

### MEASURED

| What | Command | Clock (MT) | Count |
|---|---|---|---|
| THE RED, before the cure (on d40a3d1a and the test) | `nice -n 15 npx vitest run tests/sim/boss/warlord-muster-mark.test.ts` | 1:35:51 to 1:35:53 PM | 1 failed: "tick 367: side 1 carries a mark: expected undefined to be defined" |
| the file, after the cure (before the merge) | the same | 1:43:14 to 1:43:49 PM | 1 passed |
| the boss folder (before the merge) | `nice -n 15 npx vitest run tests/sim/boss` | 1:43:49 to 1:50:51 PM | 274 files passed, 4 skipped; 4,654 tests passed, 37 skipped, 12 todo |
| the quick list (before the merge) | work/INTEGRATION.md l.1059 | 1:50:51 to 2:04:32 PM | 158 files passed; 1,370 tests passed, 37 skipped, 4 todo |
| `npm run build` (before the merge) | | 2:04:32 to 2:04:49 PM | exit 0 by its last lines (4 replays in dist, 0 outside addresses) |
| `npm run replay` (before the merge) | | 2:04:49 to 2:45:37 PM | PASS, 14 of 14 replays equal at every checkpoint and at the end |
| `npx tsc --noEmit -p .` on 59f1c964's tree | | 2:48:21 to 2:48:30 PM | exit 0 |
| the boss folder on 59f1c964's tree | as above | 2:48:30 to 2:55:15 PM | 274 files passed, 4 skipped; 4,657 tests passed, 37 skipped, 12 todo |
| the measure on 59f1c964's tree | `LANE_CORNERS=1 nice -n 15 npx vitest run tests/sim/boss/role-corners.measure.test.ts` | 2:55:15 to 2:55:19 PM | 6 of 6 passed |

"Before the merge" is the tree of d40a3d1a with the test and the cure, uncommitted then, the same three files
as e9a97571 and 9793012e hold but for five comment lines of the test folded at 1:42 PM MT (before every run of
the table but the red). Nothing was worked beside a run. The exit of the first chain's runs was not kept by my
script (it printed the clock's): each is read from the run's own last lines.

- The test's own count (MEASURED, both trees alike): 12 Muster Lines, 855 ticks of a tell and 2,475 of a march
  read; 6,066 boxes held and 594 sides with no floor (`none`); 0 sides that hold the whole ring (the aisle
  beyond the other wall did not come up: that branch of `sideMark` is NOT MET by a test); 5,894,368 places
  asked: 3,359,284 marked beside the aisle and not behind the row, 1,404,722 clear behind the row, 1,130,362
  clear in the aisle.
- What the scene lists (MEASURED by the measure, on this tree, which has no T53 scene): at the first tell 2
  items, mark `stampede`, 1.225 and 3.725 L wide, along the march from -6.000 to 6.000 L, their corners
  1.978 and 0.942 L beyond the round wall (before the cure the told sides reached 15.542 to 19.970 L beyond
  it); on a marching tick (564 of 451 to 676) the two items run from the rows' backs, -1.120 L, to 6.000 L.
  `paintCut` none on this tree: the cut at a locked ring is the scene's T53 (STATED by the lead, 1:26 PM MT).
- The stored rides: all 14 equal at every checkpoint. Whether any of them holds a Muster Line is UNKNOWN to
  me (not read).

### TRIAL STILLS, not the lead's sheet

MEASURED and LOOKED AT by me, each at its whole size, on the tree before the merge with the cure (1:38:48 to
1:41:19 PM MT, 0 errors of the page): LA1.9, the stronger Warchief, the first Muster Line, the computer window
1920x1080 (ticks 53155 and 53309) and the upright phone 1179x2556 (ticks 52667 and 52821). In the tell: two
boxes, one on each side of a clear aisle, the fill sweeping from the start wall, their four corners a little
beyond the round wall and nothing over the rest of the window. On the march: the two boxes from the row's
back to the far wall, the floor behind clear. ONE THING SEEN: on a marching tick nothing draws the row itself
apart from the mark ahead of it (before the cure the row's own band was the only thing drawn): where the row
is, is said by the box's back edge alone. The six guards of l.524 are not in these stills; who draws them is
NOT READ by me. The lead's sheet (the tell before and after the cure, both windows) is made on
T53's main once it lands (his word of 1:26 PM MT); these four are kept outside the repo.

### NOT RUN

The whole `npm test` (the house's rule). After the merge: the quick list, the build, `npm run replay` (the
merge brings J2's `marksman-la7.ts` and three tests of his, measured by him). `LANE_CORNERS=1` beside any
other file. No still on T53's scene.

### My picks (both said in `sideMark`'s comment, each with its undo)

1. **Who clears the mark behind the row.** l.524 says that it clears and not who clears it. The dive's lane of
   `skylord.ts` (`laneMark`) stands whole and leaves the clearing to the picture, which keeps a lane from the
   back of what hurts or of the body that owns the hazard, whichever is farther back
   (`src/scenes/level/footprint.ts`, `keptLane`, read and not written). The Warlord runs no row: he stands
   near the start wall on one side's floor (MEASURED: -5.400 L along the march, 0.000 across, radius 0.6), so
   that side would stay marked behind the row. The role draws the box in itself, tick by tick. To undo:
   `back` is the start wall on every tick.
2. **A side with no floor** (the aisle's edge at or beyond the wall on that side): its mark says `none`, a box
   without width on the wall's line. To undo: the kind is a Stampede band's whatever the width.

## J2: THE JOIN OF THE LURE BOLTS on the seat's head, its one red cured; the measure of ab543e55; my line on J2b's three shas (the lead's words of Dec 6, 2026, 1:23 and 2:14 PM MT; written 2:22 PM MT)

Signed J2. The code head of this block is `ca0de0f7cde8bebba12b27c2103414aded4ce812`; the commit that
carries this block differs from it by this file alone.

### What the head holds over ab543e55

| sha | whose | what |
|---|---|---|
| `a3887bcdc28c2e485c54da3a845147b6c6e2e8c7` | J2b | O734: the print of a Warchief's ride that reaches no fight names the fight that holds it (tests/sim/boss/warlord-ride.ts, a test's helper) |
| `dc52ceb3b008bad142cbd642929ca74c734731fd` | J2b | his merge of ab543e55 |
| `d40a3d1ad36706c67e296dfcc9ebf46d9a0c9c9a` | J2b | O790: tests/sim/boss/role-corners.measure.test.ts, run only with LANE_CORNERS=1 |
| `119aa86f9002a0214235d7f15499fb7f73093cc8` | SIGNS B | the join (holds his 7e0136bf, red first): src/sim/boss/marksman-la7.ts `lines: lureLines` |
| `10fe49d1b0bd9a7958dff1216763372b58623b49` | J2 | the merge of 119aa86f |
| `b8ef3d3db6c214f9e801cf089ccb56e4b38e2f2b` | J2 | the cure of the reader: tests/sim/boss/marksman-shot-mouth.test.ts alone |
| `ca0de0f7cde8bebba12b27c2103414aded4ce812` | J2 | the todo made a test: tests/sim/boss/marksman-la7-lure.test.ts alone |

No file of src moved by my hand in this block. src/data/MANIFEST.json: NOT MOVED (MEASURED,
`git diff --stat 7e5612b0fc7f53c9d56addfdd78797b7e3e184ee HEAD -- src/data/MANIFEST.json` prints nothing).

### The red, and its cure

- THE RED, MEASURED 2:11 PM MT on the merge 10fe49d1, three files (marksman-shot-mouth, marksman-la7,
  marksman-la7-lure): 1 failed, 73 passed, 1 todo. The one: marksman-shot-mouth clause 3, "a bolt's flown,
  burst, tick 1 of 2: expected 0.6949599800649666 to be close to 0.5212199850487258", as SIGNS B found it.
- WHY: the reader took every entry of the bag as a straight bolt of its own. A bent bolt is pieces, and by
  the contract's T49 each piece says the BOLT's mouth ("the place it left its maker") and the BOLT's way
  ("from its mouth along the path it flew (not the straight line, where it turns)"). The role was right; the
  reader was the fault, and it is my file.
- THE CURE (b8ef3d3d): the reader puts the lines that locked on a tick together as the contract reads them
  (`thingOf`): the pieces of one thing are one bolt from its first piece's first point; a piece's flown is the
  bolt's way on that tick, held to the piece's own stretch; only the first piece says nought at its release.
  Clause 3 also holds that pieces of bent bolts flew and were read in each form, so the reading is not empty.
  No check taken away: every expect of the straight bolt stands as it stood.
- MEASURED 2:12 to 2:13 PM MT: the file 3 passed of 3 (land 7: 19 bent bolts of 181 pieces; the stronger
  form 12 of 115); tsc 0. It bites, by mutation of src, each set back, 1 failed of 3 each: a piece's flown
  its own way alone; a piece's mouth its own first point; the join's line taken out.
- THE TODO MADE A TEST (ca0de0f7): on the Marksman as the table builds it (`rolesOn`) in her land, both
  forms, the burst locks as bent bolts, as many as the kit's count, each one thing by the contract's word,
  the contract's guard finds no fault on any tick of the showing, and the lines are, piece for piece, those
  the arc alone lays in the same scene. MEASURED 2:14 PM MT: the file 27 passed, 1 todo of 28; tsc 0. It
  bites: with the join's line taken out, 2 failed ("expected 1 to be greater than 1"); set back.
- ONE TODO STAYS, named: the real loop's part, a ride of her fight by the riders.

### MEASURED on ca0de0f7 itself

- tsc --noEmit: exit 0.
- `nice -n 10 npx vitest run tests/sim/boss`, alone (beside it: one push, reads of files, one mail), 2:14:26
  to 2:21:11 PM MT: exit 0; 277 files (273 passed, 4 skipped); 4,656 passed, 0 failed, 37 skipped, 12 todo.
  Beside ab543e55's folder: one file more (J2b's measure, skipped without its word), 3 tests more passed,
  6 more skipped (his measure's six), the todos 12 as before (one made a test, one named anew).
- The quick list, `npm run replay` and `npm run build` on the head that carries this block: in the block
  above this one when they are run; until then NOT RUN on the join.

### What the join still waits for (not mine to give)

- THE SCENE'S ROW: agent/scene-t54 `2533cafeda95cd9b1946114f33879a1d1d53b931` (STATED by the scene builder,
  1:38 PM MT: bolt-pieces.test.ts 6 passed; it reads Hazard.pieceOf by thingOf and piecesOf). Not fetched,
  not run by me. My word to him: the live shape is as he says, with the one edge of `bandOn`'s short
  capsule across the line at the bolt's own two ends.
- THE CONTRACT'S CLAUSE "joints meet": agent/contract-t54 `1a9e8d1228b3ef900d915cc3861203cbecbe1b04`
  (STATED by the contract builder; asked of two pieces both in the phase 'tell', my pick). By a probe of
  mine, never committed, with his three files of 93401743 laid over ab543e55: the lure file 25 passed,
  1 todo; with the role's reach to the joint taken out, 1,935 faults. STATED until his sha is merged here.
- THE RIDERS' RIDE of the Courtier's fight: asked 2:15 PM MT on ca0de0f7; queued behind the lead's two
  orders, to about 3:20 PM MT (STATED by the riders, their mail, stamped 2:21 PM MT by them). How the way-out reader
  weighs ten thin capsules is UNKNOWN until then.
- SIGNS B hands the join in, together with the scene's row (the lead's word of 12:29 PM MT).

### THE MEASURE OF ab543e55 (TAKEN FOR T54 by the lead, 2:14 PM MT; as mailed 2:08 PM MT)

Each run alone, one at a time, on ab543e55ea1def06c9566581097ae6192d1cf4ee itself.

| what | when (PM MT) | result |
|---|---|---|
| tsc --noEmit | before 1:08 | exit 0 |
| tests/sim/boss | 1:08:32 to 1:15:16 | exit 0; 276 files (273 passed, 3 skipped); 4,653 passed, 0 failed, 31 skipped, 12 todo |
| the quick list (work/INTEGRATION.md) | 1:15:53 to 1:27:36 | exit 0; 158 files; 1,370 passed, 0 failed, 37 skipped, 4 todo |
| npm run replay | 1:27:54 to 2:07:31 | PASS 14 of 14 |
| npm run build | 2:07:38 to 2:08:08 | exit 0; dist 3,785 files, 145,965,052 B |

Free disk after them 3.5 GB. NOT RUN: the whole `npm test` (the lead's word of 3:36 AM MT). The three reds
of the marks' list on MARKS 67 (ring-fence-wired 2, sweep-beam-wired 1) are STATED by the marks painter to
wait for the scene's wiring; they are outside the folder and the quick list and were not run by me.
Between the folder and the quick list, in a gap, a probe of 3 s (the contract's clause, above).

### My line on J2b's a3887bcd, dc52ceb3 and d40a3d1a: READ AND RUN

- READ, each diff whole: a test's helper and a measure only; no file of src; no expect moved or taken away.
- RUN by me, alone, on d40a3d1a: tsc 0.
- `LANE_CORNERS=1`, 2:09:31 to 2:09:38 PM MT: 6 passed of 6. His figures as the run printed them: S1 and S4,
  a rider on the farthest corner NOT hit by 0.053 L; W4's told side of radius 10.600 L, 15.542 to 19.970 L
  beyond the wall; 0 hazards of the card told on a tick a row hurts.
- `WARCHIEF_RIDES=1 ... -t "plain, away, straight"`, 2:09:45 to 2:10:56 PM MT: 1 failed, as he says
  ("expected -1 to be greater than 0"; "held in fight 2 of the level (Brigand Quarrelmaster), stage fight,
  named at tick 27362, 1098.97 s before the ride's last tick 93300, its body at 99.1%").
- The same with `WARCHIEF_UNKEPT=1`, 2:10:56 to 2:11:06 PM MT: 1 passed ("the run ended before the fight
  (death) at 117.12 s ...; in no fight").
- NOT RUN by me: his figure over the four files; the other nine rides of the ten.
- The lead's ruling of 1:23 PM MT on O790 (the corners no cure; W4's mark follows the plan, LR105) is J2b's
  next work in warlord.ts, red first, through me. warlord.ts is under his hand from 1:33 PM MT.

## J2b: A MEASURE, NO CURE (O790): W4's told sides beside the ring's wall, and the STAND-IN's four corners beside the paint's box (Dec 6, 2026, 1:18 PM MT)

Signed J2b. The lead's YES of 1:12 PM MT: "a measure first on the code of today, no cure before the numbers are with
me." One new file, `tests/sim/boss/role-corners.measure.test.ts`; it runs only when asked and holds no rule. No file of
`src/` moves. The row's two things NOT DONE since Dec 3 (the LANES block below, "NOT DONE") are measured here on the
code of dc52ceb3 (the seat's ab543e55 merged).

**The command, MEASURED** (1:16:42 to 1:16:45 PM MT, alone): `LANE_CORNERS=1 nice -n 15 npx vitest run
tests/sim/boss/role-corners.measure.test.ts`: 6 passed of 6. Without the word: 6 skipped. Each ride is a role alone on
the roles' fixture for 9,000 ticks, as `lane-ends.test.ts` rides it. The lines open `MEASURE-CORNERS`
(`/home/user/j2b-o790-corners.log`).

### 1. W4 Muster Line, the two told sides (the stronger Warlord; ring 6 L, aisle 2.1 L, row 1.2 L deep; 12 Muster Lines)

| what | MEASURED |
|---|---|
| on the ring's floor, a grid of a place every 0.05 L on the first tell | beside the aisle: 36,103 places, 36,103 told; in the aisle: 9,116 places, 0 told. On the floor the told shape IS the card's mark (ENEMIES-bosses.md l.522) |
| a told side | a capsule of radius 10.6 L (1,752 ticks, every one) |
| beyond the wall along the march | 10.6 L at both walls |
| beyond the wall at its farthest | 15.542 to 19.970 L |
| told ground on the floor / beyond the wall | 90.3 L2 / 1,124.3 L2 (12.5 times the floor's) |
| the rectangle that holds a side, grown by the paint's outset 0.47 L (what the marks' painter lays of a capsule: numbers.ts, SQUARE_LANES) | its corners 11.178 to 24.454 L beyond the wall |
| what the scene lists of a side (`SceneModel.list` on that tick) | 2 items, each `hazard`, size 10.6 L, 12 L from end to end, mark none, cut none, paintCut none: handed to the painter whole |

The plan: "a mark that would pass the ring wall, a map wall or a solid block is drawn only up to it" (l.154). STATED
from reading, not measured: the picture's contract has the word for it (`WorldItem.paintCut.ring`, "a place is painted
if it lies in the grown mark, inside `ring` where one is given"), and the scene gives it to no first listing of a
hazard today (`rg "paintCut =" src/scenes/level`: the line's listing alone, the walls' boxes). NOT LOOKED AT in the
game: no still was made by me; whether the eye sees the paint beyond the wall is UNKNOWN.

### 2. W4 Muster Line, the marching row (5,136 ticks of a row that hurts)

| what | MEASURED |
|---|---|
| ticks that hurt with the told sides' own shape | 0 |
| the row's radius | 0 to 0.6 L |
| the corners of the rectangle that holds a row, against the round wall | at most 0.249 L beyond it (0.913 L with the paint's outset) |
| hazards of the card still told on a tick a row hurts | 0 |

The last line is a thing of the plan: "Behind the row the mark clears as the row passes" (l.524). In the state the two
told sides BECOME the two rows on the strike's first tick, so from that tick no floor ahead of the row is told: the
whole mark goes at once, not behind the row. Whether l.524 asks the floor ahead to stay marked is the lead's to rule.

### 3. The STAND-IN's four corners (the five cards whose mark carries the card's rectangle)

The rider's hurt radius is 0.32 L (`rider_hurt_radius_L`), the paint's outset 0.47 L (`mark_paint_outset_L`); both read
from the data by the file.

| card | wide | told: the box's corners from what is told | live: the band's radius | live: the band's corners from what hurts | a rider's middle on the farthest corner | the paint's round corner from the shape (its long sides: 0.47) |
|---|---|---|---|---|---|---|
| S1 Swoop | 1.8 L | 0.373 L | 0.083 to 0.9 L | 0.035 to 0.373 L | NOT hit, by 0.053 L | 0.843 L |
| S4 Cross Swoop | 1.8 L | 0.373 L | 0.083 to 0.9 L | 0.035 to 0.373 L | NOT hit, by 0.053 L | 0.843 L |
| S2, the drum of land 4 | 1 L | 0.207 L | 0.25 to 0.5 L | 0.104 to 0.207 L | hit | 0.677 L |
| R3 Wheel and Gore | 1.4 L | 0.290 L | 0.069 to 0.5 L | 0.029 to 0.207 L | hit | 0.760 L |
| Bo2 Fuse Roll | 1 L | 0.207 L | 0.027 to 0.5 L | 0.011 to 0.207 L | hit | 0.677 L |

Read: the corner of a card's rectangle lies 0.414 of the STAND-IN's radius from it. With today's widths only the two
Swoops leave a place inside the card's rectangle where a rider's middle is not hit: the last 0.053 L of each of the
band's four corners (the band at its full 1.8 L). On the other three cards a rider whose middle stands anywhere in the
band's rectangle is hit. Beside the paint: the STAND-IN lies inside the painted shape everywhere; along the long sides
the paint stands 0.47 L from it, at the four round corners 0.68 to 0.84 L. Every difference errs in the rider's favour.
NOT LOOKED AT in the game: no still.

### What I did NOT RUN, and my picks

NOT RUN: the boss folder, the quick list, `npm run replay`, the build, the whole `npm test` (a test file that is skipped
without its word; `npx tsc --noEmit -p .` exit 0). PICKS, said to the lead: (1) the file reads the scene's list
(`src/scenes/level/model.ts`, read and not changed) so that "handed to the painter whole" is MEASURED and not read;
(2) the measure is skipped without `LANE_CORNERS=1`, as `runner-chase.measure.test.ts` is without its word.

## J2b: THE WARCHIEF'S RIDES (O734): one ride reaches no fight, and why; the knight who only flees FALLS, he does not stand for ever (Dec 6, 2026, 1:10 PM MT)

Signed J2b. A measure and a print; no file of `src/` moves but one line of comment in `src/sim/boss/skylord.ts` (the lead's
word of 12:49 PM MT on O703's pick 3: both sources of the second lane's lock said in one line). No expect is moved.

**What O734 asked, and what was MEASURED** (`WARCHIEF_RIDES=1 nice -n 15 npx vitest run tests/sim/boss/warlord-ride.test.ts`,
alone, on b2dd399c, 12:43:56 to 12:58:34 PM MT): 9 passed, 1 failed of 10. The net of the nine caught nothing. The one
that fails is "plain, away, straight (AwayRider)", seed 20261202, on LA1.6: `no fight in 93600 steps at 420.00 s of the
level's clock`.

**The cause, MEASURED.** LA1.6 has three fights: at 210 s the Runner (Fox Plunder-Rider), at 420 s the Marksman in its
stronger form (Brigand Quarrelmaster), at 600 s the Warlord. The ride keeps the knight's health full by hand until the
Warchief's warning (`kept`, the ride's own switch). The AwayRider never fights: the Runner got away (bossEscaped, tick
14762) and the Marksman's fight, named at tick 27362 and locked at tick 27542, never ended: at the ride's cap (step
93600, tick 93300) the Marksman stood at 99.1% of its health and the level's clock stood at 420.00 s. The level's clock
does not run in a fight, so the Warchief's hour never came. The fight that never ended is the TEST'S, not the game's: the
hand that fills the knight's health is what kept him alive in it.

**The lead's question of 1:04 PM MT (a fight that never ends), MEASURED:**

| the ride (plain, LA1.6, AwayRider straight, seed 20261202) | the knight | the fight | the Marksman's shots that hit him | the Marksman at the end |
|---|---|---|---|---|
| the file's own, `WARCHIEF_UNKEPT=1` (no hand at all; 1:06:39 to 1:06:49 PM MT) | falls at tick 7027, 117.12 s of the level's clock, at level 4 | in no fight: the horde had him before the first one | none | not come |
| a probe: the hand until the Marksman's fight is named (tick 27362), then no hand (1:04:46 to 1:05:48 PM MT) | falls at tick 30444 | 2,903 ticks, 48.38 s after the ring locked at tick 27542; 2,843 of them on the wall | 9, all Tracking Burst, all 9 on the wall; 103.5 taken; the first at tick 28626 (18.07 s in); Bolt Wall struck 30 times and hit 0 | 5189.8 of 5238.75 (99.1%) |

"On the wall" is the probe's own reading: the knight 0.9 of the ring's reach or more from its middle. The probe was a
file of its own under `tests/sim/boss/`, never committed and removed after the run; its lines stand in
`/home/user/j2b-o734-probe2.log`. PICK (said to the lead): the file's own unkept ride never reaches the Marksman, so the
question was answered by the second ride; a third form of `kept` in the file was NOT built.

**So (a) stands: no cure.** A knight who only flees does not stand unhurt: with no hand on his health he is dead 48.38 s
into the Marksman's fight, pressed on the ring. No stalemate was MEASURED. NOT MEASURED: a rider who flees AND has the
means to outlast the bursts (a healed or shielded knight); no such rider is in the bed.

**(b), built (the lead's YES):** `tests/sim/boss/warlord-ride.ts` gives `RideFacts.held`, and the line of a ride that
reaches no fight of the Warchief's names what held it. MEASURED, the same ride, kept (1:07:02 to 1:08:09 PM MT):

`RIDE plain, LA1.6 fight 3, away, straight (AwayRider), seed 20261202: no fight in 93600 steps at 420.00 s of the level's
clock; held in fight 2 of the level (Brigand Quarrelmaster), stage fight, named at tick 27362, 1098.97 s before the ride's
last tick 93300, its body at 99.1%`

**(c), as ruled:** the failing expect stays (`expected -1 to be greater than 0`); it runs only under `WARCHIEF_RIDES=1`.

**MEASURED beside:** `npx tsc --noEmit -p .` exit 0; the two files that read `warlord-ride.ts`
(`tests/sim/boss/warlord-ride.test.ts`, `tests/sim/field/keg-standard.test.ts`) with no switch: 2 files passed, 6 passed,
8 skipped (1:08:18 to 1:08:21 PM MT). NOT RUN: the boss folder, the quick list, `npm run replay`, the build, the whole
`npm test` (no file of `src/` moves but a line of comment).

## J2: FOR T54: a bent bolt says the contract's word `Hazard.pieceOf`; the head holds the contract's e3661a3b, MARKS 67 and J2b's measure and comment (the lead's order of Dec 6, 2026, 12:49 PM MT; written 1:08 PM MT)

Signed J2. The lead's order: "Your next sha for T54 holds 9de0889c, the measure of J2b (b2dd399c) and
Hazard.pieceOf beside own[PIECE_OF], red first; replay, the quick list and the build run on THAT sha itself,
not stated from a parent." The join of the Lure Bolts (the one line of `marksman-la7.ts`) is NOT in this
head: it is SIGNS B's, on his branch, handed in only together with the scene's row (the lead, 12:29 PM MT).

**WHAT THIS HEAD HOLDS, in the order it was put together** (every sha fetched by its full name, never a branch):

| What | Sha | How |
| --- | --- | --- |
| The seat's head handed in for T54 | `9de0889cf357088b5aef5fd10c9b223d1e2247ca` | the parent |
| J2b's measure of the Runner (LR63) | `b2dd399c7927bbc258bf60fa6abadd9e2538e449` | fast-forward (it held 9de0889c by his merge 9a103409) |
| The contract's `Hazard.pieceOf` (agent/contract-t54, a child of 6b6c6664) | `e3661a3b11a3d98860d8d40b6147f8101d5c400f` | merge `4996361b16aacb6e13ebf263a68ed659042c0c1b`, no conflict |
| RED: the bent bolt's word | `97831f0af1f0980e73889889717aea12d8ebcd53` | tests alone |
| The cure, and the comment of `startCross` | `3c7a852dd562a51b767d98c6e59c1754806cd4fe` | `marksman.ts`, `skylord.ts` (a comment) |
| MARKS 67 (agent/world-marks-t53, TAKEN for T53) | `53f92b12b37a737718528bb884295e61abe4da33` | merge `94240f2b5cba2188fc4df2d362ae1425f4996079`, 77 paths, none of this branch's, no conflict |
| J2b's comment in the doc of `laneLocks` | `8d92ba9074bebccf941505d15d83a528afc2463c` | merge, no conflict |
| The comment of `startCross` shortened | `c09e4c73c4b2fa1d534b5d747c747f6d0a42615d` | a comment alone |

Of J, as before: agent/boss-39 up to `61912407117f861425a55075ef00645635da9afa` (`PIECE_OF`).

**WHY MARKS 67 IS IN IT.** The contract's e3661a3b left `tsc --noEmit` at 1 with ONE line, not of this
seat: `tests/world/marks/footprints.test.ts(44,7)` TS2322, the marks painter's row of the kinds (MEASURED
12:50 PM MT on 4996361b). A red rev is never mailed. The marks painter's word (12:55 PM MT): the cure is
his 7dd7d16c, "no hand-in of its own"; the smallest handed sha that holds it and is taken is MARKS 67.
MEASURED on the merge: tsc 0. STATED by him, NOT RUN by me: on 53f92b12 his own list has 3 reds that wait
the scene's wiring (`tests/world/marks/ring-fence-wired.test.ts` 2, `sweep-beam-wired.test.ts` 1; "green on
a join with the scene's 383f3d58"). They are in no folder this seat measures (not `tests/sim/boss`, not the
quick list); a whole `npm test` on this head would show them, and I did not run one (the lead's T51 word).

**THE WORD.** `src/sim/boss/marksman.ts`, the lock of a bent bolt: every FURTHER piece carries
`hazard.pieceOf`, the id of the piece laid first, beside `own[PIECE_OF]` (which J's `beats.ts` reads for the
one tell, strike and end); the first piece says none. The contract builder's pick, which stands by the
lead (12:49 PM MT): "the first piece may say its own id or none; a reader joins pieces by the number, never
by looking the first piece up". The seam's own `pieceOf` (the answer of `lines`: a bolt's number among the
answered lines) keeps its name; its doc says the two apart. No number of the game typed; no PICK of the plan.

**RED FIRST** (`97831f0a`, MEASURED 12:52 PM MT): three tests more in
`tests/sim/boss/marksman-la7-lure.test.ts`, a describe of their own, "the picture of a bent bolt": 2 failed
("piece 1 of the bolt of hazard 6: expected undefined to be 6"), 23 passed, 1 todo of 26.
- plain and stronger, one test each: every further piece's `pieceOf` is the first piece's id and equals
  `own[PIECE_OF]`; the contract's `thingOf` says the first piece's id of every piece, the first too;
  `piecesOf(state.hazards, id)` gives the bolt's pieces in the order they join; the contract's guard
  `pieceStrays(state.hazards)` is empty on EVERY tick of the tell and of the flight of all the bolts, to the
  tick after the last one's end.
- a straight line of the kit (the bare fixture) says no such word.

**THE CURE** (`3c7a852d`, MEASURED 12:52 PM MT): the eleven marksman files, `beats.test.ts`,
`skylord-swoop-lock.test.ts` and the contract's `tests/sim/contract/hazard-piece.test.ts`: 14 files, 346
passed, 1 todo, 0 failed.

**IT BITES** (MEASURED 1:05 to 1:06 PM MT, by mutation of `marksman.ts`, each set back; the lure file and
`tests/sim/contract` together, 620 tests):
| Mutation | Red |
| --- | --- |
| a further piece says its OWN id | 2 ("piece 1 …: expected 7 to be 6") |
| the first piece says the word too | 2 ("piece 0 …: expected 6 to be undefined") |
| a further piece names the piece BEFORE it | 2 ("piece 2 …: expected 7 to be 6") |
(The word left out is the red commit itself.)

**THE CROSS SWOOP'S SECOND LOCK** (the lead's ruling (2) of 12:49 PM MT: "IT STANDS, YES … one line of
comment in startCross says so with the two sources"). Two comments, no code: J2b's in the doc of
`laneLocks` (8d92ba90, his row's file) and mine at the place in `startCross`: both lanes are laid and locked
there from the first moment (ENEMIES-bosses.md l.465, the Tell); the beat is the moment of the sound, not
of the geometry: the second lane's 'lock' is said when its own fill starts (game-plan/SOUND.md l.720, row
B137; ENEMIES-bosses.md l.465 "Sound: as S1, twice"). I wrote in J2b's row's file for that comment alone
and told him.

**MY LINE ON J2b's b2dd399c AND 8d92ba90** (the lead: "his hand-ins carry your line").
- READ: b2dd399c is `tests/sim/boss/runner-chase.measure.test.ts` (+54/−1) and his block below; a measure,
  run only with `RUNNER_CHASE` set, no new expect, no file of src. 8d92ba90 is one comment line.
- RUN by me, alone, 12:53:29 to 12:57:00 PM MT on 3c7a852d: `RUNNER_CHASE=LA6.7`, 2 passed of 2; four
  rides (seeds 0 and 1, rides and chases), each line `MEASURE-RUNNER-HIT … could not be hit on 0 ticks its
  body stood | the bar ran on 0 of them`. So of his twelve rides, the four of LA6.7 are MEASURED by me too
  and say what he says; the eight of LA7.7 and LA8.7 are STATED by him, not run by me.
- His O734 (the Warchief's measure, 9 of 10; the one held for ever in LA1.6's second fight, the stronger
  Marksman) is with the lead with his pick; `warlord-ride.ts` is not under my hand now.

**FOR THE CONTRACT BUILDER AND THE SCENE BUILDER** (his question of 1:02 PM MT: a clause of `pieceStrays`,
"the joints meet"). My answers, and a probe of mine, not committed, so STATED until his clause's test holds
it (both forms alike; every tick of the tell and the flight of the three bolts; pairs id and id + 1 of one
thing): both in their tell, 1,935 pairs, the gap at most 1.2e-16 L, to the bit on 1,386; one live and the
next in its tell, 39 pairs, up to 0.82 L (a live piece's shape is the part flown on that tick,
`flownPart`); both live, 26 pairs, at most 4.6e-16 L; spent pieces keep the shape of their last tick, up to
0.84 L. MY PICK, said to him: the clause is asked of two pieces both in phase 'tell' alone. Every live
piece already carries `Hazard.mouth` and `Hazard.flown` (the way along the bent path, T49).

**MEASURED on `94240f2b`** (a parent of this block's commit; the two differ by comments of `skylord.ts`
and this file): `nice -n 10 npx vitest run tests/sim/boss`, 12:58:13 to 1:04:54 PM MT: exit 0; 276 files
(273 passed, 3 skipped); 4,696 tests: 4,653 passed, 0 failed, 31 skipped, 12 todo. Beside it on my machine:
reads of files and two mails, no other run.

**THE MEASURE OF THE HANDED SHA ITSELF** (tsc, the folder again, the quick list of work/INTEGRATION.md,
`npm run replay`, `npm run build`) is run on the commit that holds this block, each alone, one after
another, and is said in the hand-in mail; it is written here in the next block, since writing it here
would make another sha.

**NOT RUN**: the whole `npm test` (the lead's T51 word); the 3 reds of the marks painter's list named
above; the Courtier's fight by the riders with the arc joined (the join is not in this head).

**MANIFEST**: `src/data/MANIFEST.json` is not moved by this seat (no diff against main 7e5612b0).

## J2b: THE RUNNER DID NOT GET AWAY WHILE IT COULD NOT BE HIT (LR63); today's twelve rides beside the table (Dec 6, 2026, 12:43 PM MT)

Signed J2b. The lead's word of 11:54 AM MT on the balance question of the block "A MEASURE, NO CURE" below:
"NO NUMBER MOVES on it now … Keep the table in your report with the rides named … If one of the four got
away while it could not be hit (LR63: the bar stops then), that IS a fault: say which, by ride and step."
**MEASURED: none did.** No file of src is touched.

**THE FILE**: `tests/sim/boss/runner-chase.measure.test.ts` (the measure, run only when asked) reads the
body's own word of whether it can be hit, `Enemy.targetable`, before and after every step of the fight,
beside the bar's run on that step (`BossFight.escapeLeft`), and prints a second line a ride,
`MEASURE-RUNNER-HIT`: the ticks its body stood and could not be hit; the ticks the bar ran on such a tick;
the step and the tick the bar ran out and whether the body could be hit then; the ticks it stood after
that and how many of them it could not be hit; its last tick. It holds no new expect: it is a measure.

**MEASURED** (`RUNNER_CHASE=LA6.7,LA7.7,LA8.7`, alone, on 9338cc8b with the file's edit, 12:29:41 to 12:40:44
PM MT, exit 0; 12 rides: the stronger Runner of lands 6 to 8, seeds 0 and 1, both riders):
- **In all 12 rides the body could not be hit on 0 ticks, so the bar ran on 0 such ticks**; on the tick the
  bar ran out the body was to be hit; on its last tick it was to be hit.
- By the data the three are always to be hit: `tithe_rider`, `horsethief` and `chariot`
  `.unreachable_max_s` = 0 (of the eight lands only land 4's `goldthief` has 1.5 s). By the code the bar
  counts a tick only while the body is targetable (`src/sim/boss/runner.ts`, "`own.phase !== 'start' &&
  body.targetable`"). STATED from reading; the measure agrees.
- "To be hit" is the body's flag. Whether a blow was seen to land on each tick is NOT MEASURED.

**THE RIDES THAT GOT AWAY FROM THE CHASER TODAY, by ride and step**

| Ride (`chases`) | Bar out at step (tick) | Ticks it stood after, all to be hit | Health left | Fight |
| --- | --- | --- | --- | --- |
| LA6.7, seed 0 | 29673 (29172) | 394 | 5.4% | 40.9 s |
| LA7.7, seed 0 | 34305 (33823) | 404 | 16.1% | 41.1 s |
| LA8.7, seed 0 | 34587 (34105) | 519 | 17.3% | 43.0 s |

**THE TABLE BELOW HAS MOVED, AND IT STAYS AS IT IS UNDER ITS TREE'S NAME.** It was measured on 79d3c938,
before round T52 landed. Today's twelve, the same rides on 9338cc8b (main 7e5612b0 in it):

| Level | Seed | `rides` then | `rides` today | `chases` then | `chases` today |
| --- | --- | --- | --- | --- | --- |
| LA6.7 | 0 | got away, 64.3% left | got away, 58.3% left | got away, 11.8% left | got away, 5.4% left |
| LA6.7 | 1 | got away, 43.1% left | got away, 43.5% left | killed, fight 31.5 s | killed, fight 36.4 s |
| LA7.7 | 0 | got away, 53.2% left | got away, 60.1% left | got away, 16.3% left | got away, 16.1% left |
| LA7.7 | 1 | got away, 31.6% left | got away, 37.1% left | killed, fight 32.7 s | killed, fight 35.9 s |
| LA8.7 | 0 | got away, 53.7% left | got away, 62.4% left | got away, 12.5% left | got away, 17.3% left |
| LA8.7 | 1 | got away, 40.2% left | got away, 13.3% left | **got away, 6.3% left** | **killed, fight 34.8 s** |

- So of these six chases 3 got away today, where 4 did then. In every one of the twelve the bar ran 30.0 s
  of 30.0 s, the three kills too: each was killed while it left (0.6%, 0.2% and 0.2% of its health stood on
  the last tick it was counted).
- The fights begin at other ticks than then (LA8.7, seed 0: tick 32065 today, 32218 then). **WHY the rides
  moved is UNKNOWN**: which change moved them was not looked for. The replays did not move by O703 (the
  block of O703 below).
- **NOT RUN**: the other 21 levels of the measure on today's tree (84 rides). Their lines in the table
  below are of 79d3c938 and may have moved the same way.
- A PICK: the old table is kept whole and the twelve are set beside it here; the 84 are not ridden again
  unless the lead asks.

## J2: J2b's O703 READ AND RUN, and joined to the seat's head (Dec 6, 2026, 12:39 PM MT)

Signed J2. His sha `9338cc8b6d275ee59f8f960903a9f8636351a48c` (agent/boss-2b; his block is the next below)
is merged into the seat's head `90bbd257` (the Lure Bolts' arc, J's 61912407 in it): the merge is
`8129c7cf9c95bb7f61b9819f89b0fe23f9ca2da2`, clean but for this file, where both blocks are kept. This block
rides one commit over the merge and moves no other file. `src/data/MANIFEST.json` is main's, not moved.

**READ** (his two files of src, every line of the cure, against e0e9ea7c):
- `bombardier.ts`: `rollStands` reads the bag alone (`roll.id`, `roll.liveAt`, a blast of the roll); the three
  places that say the `end` cannot say it twice: `rest()` empties the blasts and unsets the roll after it,
  the foot of `clocks` says it only on the tick the word turns false, and no move follows `died`. A roll
  cut in its tell says none: the stagger's `cut` unsets the roll and clears its unlit ring.
- `skylord.ts`: `laneLocks` is called after the lane's hazard is laid, in `startSwoop`, in `startCross` for
  the first lane, and inside the way-out branch where the second lane's fill starts.
- Both send through J's `sayKeyedBeat` alone; no `ctx.emit`, no body, no number typed (by search).
- ONE THING NOT HELD BY A TEST, STATED by reading: `rollStands` is false for a new roll in its tell while a
  ring of the roll before it still stood; the old roll's `end` would then never be said. It cannot happen
  on the role as it is, by a search of `src/sim/boss/bombardier*.ts` at 12:39 PM MT: one place lays a roll
  (`startRoll`, from the loop's `case 'roll'` alone), and the roll's strike lasts to the last end of its
  rings (`own.until = max(..., lastEnd(own, 'roll'))`), so the loop begins no tell before the burst is over;
  the burst stands one tick (his probe, 618 to 619). No signature lays a roll of its own.

**MEASURED BY J2**

| Head | Command | Clock (MT, Dec 6) | Result |
| --- | --- | --- | --- |
| 9338cc8b, the review tree | `npx tsc --noEmit` | 12:30 PM | exit 0 |
| 9338cc8b | his two new files | 12:30 PM | 2 files, 39 passed, 0 failed |
| 9338cc8b, the two cures set aside by my hand (the two files of e0e9ea7c), restored | the same two files | 12:31 PM | RED AGAIN: 17 failed, 22 passed of 39 (his: 15 and 2) |
| 8129c7cf (the merge) | `npx tsc --noEmit` | 12:31 PM | exit 0 |
| 8129c7cf | `nice -n 10 npx vitest run tests/sim/boss`, alone | 12:31:44 to 12:38:20 PM, 394.04 s | EXIT 0: 269 files, 267 passed, 2 skipped; 4,552 passed, 0 failed, 23 skipped, 12 todo |

NOT RUN BY J2: `npm run replay` (his: 14 of 14 on his sha, STATED by him; not run again on the merge, where
the Lure Bolts' code and J's fold lie beside his, neither handed to any body of a stored ride), the quick
list, `npm run build`, the whole `npm test`. Free disk 3.66 GB.

**HIS PICKS, J2's WORD**: all six TAKEN as built. Pick 4 (the second lane's `lock` on the tick its own fill
starts) bends my bound (b) and I take the bend: the cue's row cuts at "each lane of S4", and two locks on
one tick would be one cut. The lead may turn it; the undo is one line.

**WHAT THE CURE DOES NOT DO, said plainly** (his finding (b), below; STATED from his reading of
`src/sound/loops.ts` and `count.ts`, not heard): the Queen's buzz (B137) is still never cut. The data
starts it at the `tell` and ends it at the `lock` of the same lane, and both fall on one tick, the `lock`
first. The role now says the beat the data asks for; the pairing is the sound's owner's row.

## J2b: FOR T53: the Fuse Roll says its `end`, the Swoop and each lane of the Cross Swoop their `lock`, where the data keys them (O703; Dec 6, 2026, 12:27 PM MT)

Signed J2b. The lead's standing order of 9:29 AM MT (the first open row of the mapper's list), named to him
at 11:02 AM MT; J2's YES and bounds of 11:05 AM MT (`skylord.ts` and `bombardier.ts` mine for this row, one
writer; the send through J's sender, never `ctx.emit` by hand); J's reader of 11:07 AM MT; the lead's rulings
of 11:16 and 11:18 AM MT (no cherry-pick: J's sha is MERGED) and his yes to the Fuse Roll pick "as a working
rule".

**THE ROW** (work/OWED.md rev 147, O703, J's words there): "`lock` (Swoop, Cross Swoop) and `end` (Fuse
Roll) are not said by looking (the contract: sent only by a card whose cue needs them): OWED by the cards'
owner through `sayBeat`". Before this cure nothing of `src/sim/boss/` said either beat (MEASURED by reading
and by the two red tests), so the eight lines the data keys to them under `attackBeat`
(`src/data/sound-ends.json`) ended no loop: the loop of a rolling keg and the Queen's flight loop sounded on
until `lastGone.body` or `runEnded`. **It is cured for the eight lines of the two roles.** The ninth keyed
line (E096, the Marble Acolyte's Geometric Formation, `end`) is no role's and goes to the enemies builder by
the lead's word of 11:18 AM MT.

**WHAT THE HEAD HOLDS BY MERGE** (never a rebase, never a force; each merge commit carries the trailer):
- the landed main of round T52, `7e5612b0fc7f53c9d56addfdd78797b7e3e184ee` (32ee201b);
- `agent/boss-39` (J's) up to `3550731f924838afa6899656b07e78b94c67f356`: his reader `keyedBeat` and sender
  `sayKeyedBeat` in `src/sim/boss/beats.ts`, with his tests and his report; none of it is written by me
  (ed1ad409 merged his 0e018f22 first, fefd37d0 his sha with the landed main in it);
- `agent/boss-2` (the seat's T53 sha) up to `fac728217c9a61518d5c567014f0a34214277f94` (e0e9ea7c), by J2's
  word of 11:27 AM MT.

**WHAT IS BUILT** (four paths of the seat; no file of another seat, no file of `src/data`, `src/sound`,
`tests/sound`; `src/data/MANIFEST.json` is main's, not moved, by `git diff --stat origin/main`):

1. `src/sim/boss/bombardier.ts` (38 lines in, 1 out): `rollStands(own, tick)` is true while something stands of a
   Fuse Roll whose keg has travelled (the keg from the tick its lane is live; then a ring of the roll that
   has not burst out); `rollEnds` says the card's `end` through `sayKeyedBeat` at the keg's last place, with
   the lane's class. It is said in three places: at the foot of `clocks`, on the tick `rollStands` turns
   false; in `rest()` (a Rise again) and in `died()` while it is true. No field is added to the bag: the
   state's hash moves for no body, keyed or not.
2. `src/sim/boss/skylord.ts` (24 lines in, 1 out): `laneLocks` says the card's `lock` through `sayKeyedBeat` at the
   lane's start, with the card's class. It is said in `startSwoop`, in `startCross` for the first lane, and
   where the second lane's fill starts.
3. `tests/sim/boss/bombardier-roll-end.test.ts`, new, 22 tests on the REAL boss module, every Bombardier's
   fight of the data in both forms: the data keys the line for some bodies and for some none (read, none
   typed); a keyed body says one `end` a roll, on the tick the last thing of the roll is over, and no LOOP
   of the roll sounds after it (the test keeps the loops the data starts and ends, by the data's own keys);
   an unkeyed body says none; and the cut cases: a Rise again while the keg travels (once, on that tick), a
   Rise again in the roll's tell (none), the body's death while the keg travels (once, before the kill is
   said), a stagger while the keg travels (the burst is cleared, the keg rolls out: once, at the travel's
   end), a stagger in the tell (none).
4. `tests/sim/boss/skylord-swoop-lock.test.ts`, new, 17 tests on the real module, every Skylord's fight of
   the data in both forms: a keyed body says one `lock` a lane, on the first tick of that lane's tell (the
   Swoop twice, the Cross Swoop's two lanes); an unkeyed body says none.

No body, no card's name and no number of the game is typed in either file or in the cure: the keyed bodies
are read from `soundEnds` and the cards from the kit.

**RED FIRST, MEASURED**
- `bombardier-roll-end.test.ts` before the cure (11:13 AM MT): 15 failed, 7 passed of 22.
- `skylord-swoop-lock.test.ts` with the cure of `skylord.ts` set aside (11:26:39 AM MT; the file was written
  beside its cure, so its red was shown afterwards by taking the cure out once and putting it back by its
  own patch): 2 failed, 15 passed of 17. The two are the Queen's fights, LA3.2 and LA3.5; the 15 that pass
  without the cure are the data's own clause and the 14 fights of bodies with no keyed line.
- The reds were never committed alone: tests and cure are one commit.

**MEASURED ON THE MERGED HEAD** (`e0e9ea7c` with the four paths; every run alone, `nice -n 15`):

| Command | Result | Clock (MT) |
| --- | --- | --- |
| `npx tsc --noEmit -p .` | exit 0 | 11:27 AM |
| `npx vitest run tests/sim/boss` | 266 files passed, 2 skipped; 4,524 tests passed, 0 failed, 23 skipped, 11 todo | 11:27:13 to 11:33:54 AM (6 min 41 s) |
| the quick list (work/INTEGRATION.md l.1059) | 153 files passed; 1,321 tests passed, 0 failed, 37 skipped, 4 todo | 11:34:04 to 11:45:27 AM (11 min 23 s) |
| `npm run replay` | PASS: 14 of 14 replays equal at every checkpoint and at the end, twice, and at 30, 60 and 120 pictures a second | 11:46:20 AM to 12:27:02 PM (40 min 42 s) |
| `npm run build` | exit 0; 0 outside addresses in dist/ that could be loaded | 12:27:12 to 12:27:28 PM (16 s) |

In the quick list `tests/sound` is green as it stands: `tests/sound/owed.json` holds 6 lines (one `tell`
of a giant and five `bossBeat` moments; MEASURED by reading it), none of `lock` or `end`: its lists are of
lines that START a cue. So nothing is lowered and the file is not touched. J's
clause in `beats.test.ts` that no file of the folder but `beats.ts` emits `attackBeat` is green (in the
folder's run).

**THE REPLAYS** (J2's bound (c)): NO RIDE MOVED. `npm run replay` was run alone after the cure: the 4 files of
`replays/` and the 10 of `judged/` (6 of LA1.1, 4 of LA1.5) are met again at every checkpoint with the same
hash and end the same. The cure adds no field to the bag and no hazard; an event is no part of the state's
hash (STATED from the result, not read in the hashing code). Nothing is asked of the capture builder.

**NOT RUN**: the whole `npm test` (the lead's order of 3:36 AM MT); `npm run check`; no browser, no device,
nothing heard by an ear. Whether the loops stop in the sounding game is NOT MEASURED: the tests hold the
events and the data's keys, not `src/sound`.

**MEASURED IN A PROBE** (the real module, LA1.3, the Powder-Badger; a probe file of mine, deleted, never
committed): the Fuse Roll's lane is told at tick 414; its `strike` (class Hit) at 486; the keg's travel is
over at 618, and on that same tick the burst's ring says `strike` under the card's own name (class Heavy),
by the frame's look, AFTER the role's move; the burst is gone at 619. With the cure the `end` is said at 619.

**PICKS** (each said in the code with its line and its undo)
1. **The Fuse Roll's `end` is said once a roll, on the tick the LAST thing of the roll is over**: after the
   burst where the roll bursts; at the travel's end where a stagger cleared the burst (ENEMIES-bosses.md
   l.161); at once at a Rise again (l.196) or the body's death while the keg travels or its burst stands.
   The contract (`events.ts` l.13) names "the attack's travelling or standing thing" and the card has two.
   The lead's yes of 11:16 AM MT "as a working rule". It differs from J2's earlier word in O703 ("on the
   tick the keg's travel ends"): said at the travel's end, the `end` would be followed on the same tick by
   the burst's `strike`, which starts the loop again, and the loop would sound on. Undo: say it where
   `roll.id` is unset in `clocks`.
2. **A roll cut in its tell says no `end`**: nothing travelled and no `strike` was said, so no loop began.
3. **The `end` carries the keg's last place and the lane's class**; hazard -1 is the sender's own.
4. **The second lane of a Cross Swoop says its `lock` on the tick its own fill starts**, not on the tick
   both lanes are outlined. ENEMIES-bosses.md l.152 and l.465 lock both lanes in world space at the first
   moment; l.465 also makes the second lane "a preview until its own fill starts" and l.468 gives it a
   "second tell"; the cue's row (game-plan/sound/cues.tsv) cuts "at the lock of the S1 tell (and of each
   lane of S4)", and J2's bound (b) says "each lane of a Cross Swoop by its own lock". So `lock` is the
   first tick of a lane's own TELL. This is the pick J2 and the lead may turn. Undo: say the second lane's
   with the first's, in `startCross`.
5. **The `lock` carries the lane's start and the card's class.**
6. **No field of the bag is added**: `rollStands` reads what the bag already holds.

**TWO FINDINGS FOR THE OWNER OF THE SOUND PAIRING** (not mine to cure; mailed to the lead at 11:11 AM MT,
who sends them on with pick 1):
- (a) `<body>|Fuse Roll|strike` starts the loop of the keg's travel, and the burst's ring says `strike`
  under the same card's name on the tick the travel ends. With pick 1 the `end` comes after both, so the
  loop is cut; but between the travel's end and the burst's end the loop is asked for again (held if it
  sounds). Whether the burst should start the travel's loop is the pairing's.
- (b) B137 (the Queen's buzz) starts at `Swoop|tell` and `Cross Swoop|tell` and ends at their `lock`. The
  two fall on ONE tick, the `lock` first (the role's move comes before the frame's look, which says the
  `tell`): the `end` finds no loop sounding ("An end of a loop that does not sound is no end",
  `src/sound/loops.ts`) and the `tell` then starts it. As the pairing stands the `lock` stops only a buzz
  left from an EARLIER lane, and the `tell` of the same tick starts it again: the buzz is never cut.
  SOUND.md l.720 says "the flight loop from entry on", which the pairing does not do. STATED from reading
  `src/sound/count.ts` and `loops.ts`; not heard.

**OPEN, HELD AS THEY ARE** (the lead's order of 9:29 AM MT): the two rows with no caller, in the block "THE
OPEN ROWS OF ROWS 2 AND 3" above.
## J2: THE LURE BOLTS' ARC, as the pieces of one bolt (the lead's YES of Dec 6, 2026, 11:42 AM MT; written 12:17 PM MT)

Signed J2. The head measured is `08f3d058753ba4efb1cec70dd56bf89eaf76145a`; this block rides one commit
over it and moves no other file. It holds the T53 hand-in fac72821 (main 7e5612b0 in it) and J's
agent/boss-39 up to `61912407117f861425a55075ef00645635da9afa`, merged (26b880ec), no cherry-pick.
`src/data/MANIFEST.json` is main's, not moved. No number of the game is typed.

**THE CARD** (game-plan/boss-cards/LA7-gloaming-glade.md l.76): the Courtier's Tracking Burst is the Lure
Bolts, "the 0.25 L Bolt line drawn as an arc, each passing through the rider's position at its lock and
bowing `courtier.lure_bulge_L` = 1.0 L to one side at mid-length, left, right, left".

**WHAT IT HOLDS**

| Commit | Paths | What |
| --- | --- | --- |
| fba55dab | `src/sim/boss/marksman-la7-lure.ts` (new), `tests/sim/boss/marksman-la7-lure.test.ts` (new), marksman.ts (two words of type: `pieceOf` in the answer of `lines`, `Shot.bent`) | RED: 15 failed, 5 passed, 2 todo of 22 (11:59 AM MT) |
| 67329579 | marksman.ts (`lock`, `clocks`, `cut`, `pieceLine`), the test | the cure: a bent bolt is carried as the pieces of ONE bolt |
| 26b880ec | merge of J's 61912407 (beats.ts: `PIECE_OF`, the fold of a mark's pieces in `sayMarks`) | by J's order of 12:04 PM MT |
| 08f3d058 | marksman.ts (imports `PIECE_OF`; the header), the test | the todo of the sounds is a test: one tell, one strike, one end a bolt under J's look |

The new file: `lureArc` (the arc as a piece of a circle from the bow's mouth through the rider's place to
the first wall), `lurePieces` (the arc as even straight pieces, their ends on it), `lureLines` (the
Marksman's seam `lines`: only the attack 'burst', only a body whose card names the arc by the data's word,
`cardOverride(body, 'M2', 'marksman.burst.line_shape')` = 'arc'; the even line to the left, the odd to the
right; null for all else). The role: the pieces of a bolt are laid first piece first, in one group to the
bolt's end (one hit: the rider's rule of a spent group, types.ts H2), each further piece naming the first
under `own.pieceOf`; one way-out check of all of them; the card's strike time for the whole way, each piece
live on the ticks the bolt is on it; round joints with no gap and nothing past the mouth or the wall;
`mouth` and `flown` along the bent path; `flown` and `drops` asked once a bolt; a stagger lets a bolt in
flight finish whole. A line answered with no `pieceOf` is laid by the same code as before.

**NOT JOINED YET, so nothing of the game moves on this sha**: `roles.ts` and `marksman-la7.ts` are SIGNS B's;
the one line (`lines: lureLines` in the seams of `followHerThrough()`) was asked of him at 12:10 PM MT and
TAKEN, to come after his whole gate ends (about 1:05 PM, STATED by him). Until then the Courtier's bolts
are straight, as on main.

**MEASURED on 08f3d058** (this machine, nothing beside the folder's run):

| Command | Clock (MT, Dec 6) | Result |
| --- | --- | --- |
| `npx tsc --noEmit` | 12:09 PM | exit 0 |
| the file alone | 12:08 PM | 22 passed, 1 todo of 23 |
| the eleven marksman files, beats.test.ts, beat-travel-mouth.test.ts | 12:09 PM | 13 files, 320 passed, 1 todo, 0 failed |
| `nice -n 10 npx vitest run tests/sim/boss`, alone | 12:09:30 to 12:16:15 PM, 403.68 s | EXIT 0: 267 files, 265 passed, 2 skipped; 4,513 passed, 0 failed, 23 skipped, 12 todo |

The bites, each made by hand and restored (MEASURED): no reach at a joint, 2 red; the stagger's cut by a
piece's own tick, 1 red; no group, 3 red; the flight with no reach, 2 red; no `PIECE_OF` on the pieces, 3 red.
STATED, held by no test as a figure: ten pieces a bolt in the test's scene (the count is counted for each
arc; the test holds that it is the least within the bound, not the figure).

NOT RUN: the whole `npm test`, `npm run build`, `npm run replay`. STATED: no stored ride can move, since
no body is handed `lureLines` on this sha and a line with no `pieceOf` takes the branch that stood before.

**PICKS** (4, all in `src/sim/boss/marksman-la7-lure.ts`; each with LA7-gloaming-glade.md l.76):

1. The arc is a piece of a circle from the bow's mouth to the first wall; the bow is its greatest distance
   from the straight line between its own two ends; of the circles through the mouth and the rider's place
   the gentlest that bows so (the line "names no curve and no line the bow is measured from").
2. A rider at the bow's mouth or behind it: no arc, the kit's straight line.
3. No arc of at most a half turn bows the plan's length before the first wall, or the arc would leave the
   ground before it reaches her: no arc, the kit's straight line (ENEMIES-bosses.md l.145).
4. The count of pieces (the lead's ruling of 11:42 AM MT): even pieces with their ends on the arc, the
   least count whose middle line strays from the arc by no more than a tenth of the half breadth; counted
   for each arc.

**NOT DONE, and whose**

- The join (SIGNS B, above); then my one todo, "the table of roles hands the Courtier the arc with her
  signature", becomes a test on the real table.
- The picture: on a tick the bolt crosses a joint two pieces are live, each with the bolt's `mouth` and its
  own `flown`; to a reader that draws a shot a live hazard these are two shots end to end (the scene's to
  know). The tell's place said in the beat is the first piece's middle (J's rule: under the first piece).
- UNKNOWN: how the rider's reader of a way out weighs ten thin capsules against one; the role asks
  `frame.wayOut` once with all of them, and no ride has met it.

## J2: FOR T53, ONE SHA: the two clauses turned, the one watch, J2b's three rows joined, main 7e5612b0 merged (Dec 6, 2026, 11:25 AM MT)

Signed J2. The head measured is `55b4fab9e2ecc28ad28ed53b6c08e78661a175ac` (the merge of the landed main
7e5612b0, tree 197f8405, into the seat's T53 work); this block rides one commit over it and moves no other
file. Against main the head differs in 7 paths, all tests of `tests/sim/boss/` and this report (by git);
no file of src; `src/data/MANIFEST.json` is main's, not moved.

**WHAT IT HOLDS**

1. `tests/sim/boss/skylord-block-what.test.ts`: T52's cure (5843f180, taken for T52's second head, on main
   now) and, new here, the file asks `word-watch.ts` in the place of its own copy of the watch (ba0ad980).
   Seven clauses as before; none taken away.
2. `tests/sim/boss/runner-wall-what.test.ts`, clause 4 turned as the Skylord's was (the lead's ruling of
   9:25 AM MT, his order of 9:34 AM MT): red first be0f3341, cure cd42ec7a. Clause 4 is now a fight of the
   Hart's ridden on the real loop in both forms under the watch (the rider seeks the inside of the bend, so
   a wall is raised); clause 5 is a ride made in the test, played anew from its file under the watch, and
   every stored ride that starts in a level with a Runner's fight, a test a ride.
3. `tests/sim/boss/word-watch.ts`, new, no test of its own: the watch of a barrier's word in a play on the
   real loop (THERE: each solid the role's bag holds has a barrier; RIGHT: that barrier and its end carry
   the role's word and no other does), the stored rides, and the skip by name for a ride of another data
   set (the lead took that pick at 9:24 AM MT).
4. J2b's three rows, each read and run by J2 before it went to the lead, joined by merge (f711d471):
   `beat-ground-tell.test.ts` (112e0865), `role-walled-way.test.ts` (79d3c938),
   `runner-chase.measure.test.ts` (693c7210, a measure run only with the word `RUNNER_CHASE`). His blocks
   below say them; my lines stand in them word for word.

**MEASURED on 55b4fab9** (my machine, nothing beside the run):

- `npx tsc --noEmit`: exit 0 (11:17 AM MT).
- `nice -n 10 npx vitest run tests/sim/boss`, 11:17:52 to 11:24:33 AM MT: EXIT 0. 266 files: 264 passed, 2
  skipped (`marks-in-window.measure`, `runner-chase.measure`, both run only when asked); 4,473 passed, 0
  failed, 23 skipped, 11 todo; 398.38 s.
- In it `skylord-block-what.test.ts` 11 of 11, 0 skipped: the four judged LA1.5 rides are of main's data
  set now and RUN. `runner-wall-what.test.ts` 6 of 6.
- Free disk 3.7 GB of 25 at 11:24 AM MT.

**MEASURED before the merge, on the heads named** (each alone):

| Head | What | Result |
|---|---|---|
| 797e7172 (T52's first head) | `npm run replay`, 8:56 AM MT | EXIT 1: 0 of 14, each REFUSED by name (the old data set) |
| 5843f180 (the cure, one commit over it) | the folder, 9:16:49 to 9:23:16 AM MT | EXIT 0: 263 files (262 + 1 skipped), 4,462 passed, 0 failed, 26 skipped, 11 todo; tsc 0. THE BITE: `what` out of skylord.ts's raise: "tick 322: the block's barrier -1 carries undefined" |
| ccf2bd12 (T52's second head, tree 538d4cb9 said back) | the Skylord's file, 9:55:36 to 9:56:39 AM MT | EXIT 0: 11 passed, 0 skipped: the four LA1.5 rides ridden |
| be0f3341 (the Runner's red) | the file, 9:36 AM MT | 3 passed, 1 failed: "expected [ 'made here: LA2.3' ] to deeply equal []" |
| cd42ec7a (its cure) | the folder, 9:38:59 to 9:45:22 AM MT | EXIT 0: 263 files (262 + 1 skipped), 4,464 passed, 0 failed, 26 skipped, 11 todo; tsc 0. THE BITE: `what` out of runner.ts's raiseWall: "tick 750: the role's barrier -5 carries undefined" |
| ba0ad980 (the one watch) | the two files, 10:00 AM MT | 13 passed, 4 skipped (the old rides), tsc 0. THE BITE again through word-watch.ts: clauses 1 to 6 red, "tick 322: the role's barrier -1 carries undefined" |

**THE FOUR LA1.5 RIDES, what they hold and what they do not.** Their ends (read from the files on ccf2bd12):
ipad death at tick 18026, phone-sideways 16685, phone-upright 17844, wide 15721. All four die in the
level's fight 0, the Bombardier (Powder-Badger, at 210 s), before the Skylord's fight at 420 s. STATED (my
probe, never committed, 9:56:55 to 9:57:57 AM MT): 0 barriers and 0 ends in each. So clause 7 is green on
them with no block ever raised; the word on a ridden block is held by clause 6 alone (2 blocks, 2 ends in
1,472 ticks). The lead ordered a stored ride that reaches the Skylord's fight of the capture builder for
T53 (9:59 AM MT), and sent the four deaths to the riders' builder as a question.

**STATED, a probe's and no test's**: on 797e7172 the 14 stored rides played with their own data-set word
came EQUAL at every checkpoint and end, and 42 of 42 rate plays to the SAME END (8:57 to 9:14 AM MT): the
head moved no ride. On the Runner: the plain bed rider gets a wall in 1 of 4 rides; the rider who seeks the
inside of the bend gets 13 to 20 discs.

**NOT RUN on 55b4fab9**: the whole `npm test` (the lead's rule of 3:36 AM MT), the quick list, the build,
`npm run replay`, Chromium, any folder but `tests/sim/boss`. J2b's measure with its word on this head (his
96 rides were on 79d3c938's tree; I ran LA1.7 alone on e9445810 and 693c7210, the same four lines).

**UNKNOWN**: whether a knight on the real loop can hold the plain Bombardier of land 1 in its own blasts
(J2b saw it stand blasted at every rest before a fixture's rider who keeps within 1.8 L; ENEMIES-bosses.md
l.362 gives the share and the stun, and the stun in the rest's place is a PICK of bombardier.ts). Whether
the capture's rider or the fight is why all four LA1.5 rides die at the Bombardier.

**PICKS** (none new since the lead took them; said again so the landing has them):

1. `tests/sim/boss/word-watch.ts`: a stored ride of another data set is skipped by name, never passed in
   silence (taken 9:24 AM MT, as `tests/sim/integration/stored-rides.test.ts`).
2. `tests/sim/boss/runner-wall-what.test.ts`: the rider of clause 4 seeks the inside of the bend (no line
   of the plan names a rider for a test; the bed's rider raises a wall in 1 ride of 4, which shows nothing).

**OPEN ROWS OF THE SEAT**

- NOT BUILT: the Courtier's Lure Bolts are straight. LA7-gloaming-glade.md l.76: "Three curved Bolt lines
  ... each passing through the rider's position at its lock and bowing `courtier.lure_bulge_L` = 1.0 L to
  one side at mid-length, left, right, left", `marksman.burst.line_shape` = arc. MEASURED by rg: no file of
  src/sim, src/scenes or src/world reads either name; marksman.ts says it under WAITS. The role's seam
  `lines` can hand several capsules in a line's place. The data builder asked (10:28 AM MT) and has this
  answer. Asked of the lead with my pick in the hand-in.
- O703, two sends that do not stand (J2b's finding of 11:04 AM MT, my rg agrees): no file of
  `src/sim/boss` says an attackBeat `lock` or `end`, and `src/data/sound-ends.json` keys eight loop-ends to
  them (the Mosquito Queen's Swoop and Cross Swoop `lock`; six Bombardiers' Fuse Roll `end`). J2b builds it,
  red first; `skylord.ts` and `bombardier.ts` are his for that row, one writer.
- Clause 7 of the Skylord's file bites on a ridden block only when a stored ride reaches the Skylord's
  fight: the capture builder's row.

**A FAULT OF MINE**: my answer to the data builder was stamped 10:38 AM MT before I read the clock; the
clock read 10:37:03 AM MT a moment after it went.

## J2b: A MEASURE, NO CURE: the all-upgrades rider who chases, and the Runner (O426; Dec 6, 2026, 10:37 AM MT; the file cured 10:58 AM MT)

Signed J2b. The lead's order of 9:29 AM MT (the first open row of the mapper's list) and his YES of 9:58 AM
MT ("NEXT ROW O426, a measure first"). No file of src and no file of another seat is touched.

**THE ROW** (work/OWED.md rev 147, O426, J2's words there): "whether an all-upgrades rider who CHASES
catches the stronger Runner is UNKNOWN and not measured by me". **It is MEASURED now, and the answer is by
land: yes in lands 1 to 5, in half the rides of lands 6 and 7, and in neither ride of land 8.**

**THE FILE**: `tests/sim/boss/runner-chase.measure.test.ts`, new (f92d5e7d; cured in 4ca34511, the block
"J2'S READ" below). It runs only when asked
(`RUNNER_CHASE=all`, `stronger`, or levels' ids with commas between); without the word it is skipped whole
and the folder's count moves by one skipped file and one skipped test. With the word it holds only that
each ride came to the Runner's fight and saw it end; what it prints is the measure.

**WHAT WAS RIDDEN**: all 24 levels whose fights name a Runner (8 of the stronger form, the seventh level
of each land; 16 plain), each from its first step on every real module, cap row `computer`, the fixture's
first view, seeds 0 and 1, two riders a seed: 96 rides. The rider is the plan's rider `all` by the riders'
builder's own start and mind, read and not changed (`bots/riders.ts` riderStart, `bots/policy.ts` makeMind
and decide; `tests/sim/enemies/sapper-boss-wave.test.ts` rides him so already), with the one switch of a
test, `keptAlive`. The two riders are alike to the tick until the Runner can be fought:
- `rides`: his own mind all the way (it knows no chase);
- `chases`: he steers straight at the Runner's body every tick and reads no mark, no prop, no other body.

**MEASURED** (Dec 6, 2026, tree 79d3c938 with the file; "fight" is the seconds from the tick `state.boss`
names the fight to the tick it no longer does; "left" is the Runner's health on the last tick it stood):

| Level | Form | Rider level, seeds 0 and 1 | rides, seed 0 | rides, seed 1 | chases, seed 0 | chases, seed 1 |
|---|---|---|---|---|---|---|
| LA1.7 | stronger | 26, 28 | killed, fight 34.6 s | killed, fight 32.4 s | killed, fight 18.1 s | killed, fight 16.4 s |
| LA2.7 | stronger | 25, 27 | killed, fight 33.5 s | killed, fight 34.5 s | killed, fight 19.5 s | killed, fight 21.8 s |
| LA3.7 | stronger | 23, 27 | GOT AWAY, 10.3% left | GOT AWAY, 28.2% left | killed, fight 23.9 s | killed, fight 22.8 s |
| LA4.7 | stronger | 24, 27 | GOT AWAY, 3.9% left | GOT AWAY, 25.3% left | killed, fight 23.9 s | killed, fight 25.8 s |
| LA5.7 | stronger | 25, 28 | GOT AWAY, 11.0% left | GOT AWAY, 15.4% left | killed, fight 28.4 s | killed, fight 25.4 s |
| LA6.7 | stronger | 20, 26 | GOT AWAY, 64.3% left | GOT AWAY, 43.1% left | GOT AWAY, 11.8% left | killed, fight 31.5 s |
| LA7.7 | stronger | 21, 24 | GOT AWAY, 53.2% left | GOT AWAY, 31.6% left | GOT AWAY, 16.3% left | killed, fight 32.7 s |
| LA8.7 | stronger | 21, 24 | GOT AWAY, 53.7% left | GOT AWAY, 40.2% left | GOT AWAY, 12.5% left | GOT AWAY, 6.3% left |
| LA1.3 | plain | 27, 30 | killed, fight 24.1 s | killed, fight 27.1 s | killed, fight 13.7 s | killed, fight 13.4 s |
| LA1.6 | plain | 15, 17 | GOT AWAY, 33.3% left | killed, fight 32.1 s | killed, fight 23.7 s | killed, fight 18.6 s |
| LA2.3 | plain | 16, 18 | killed, fight 32.7 s | killed, fight 25.9 s | killed, fight 19.5 s | killed, fight 18.1 s |
| LA2.5 | plain | 26, 28 | killed, fight 27.7 s | killed, fight 34.6 s | killed, fight 15.1 s | killed, fight 16.0 s |
| LA3.3 | plain | 27, 29 | killed, fight 33.5 s | killed, fight 31.0 s | killed, fight 16.3 s | killed, fight 16.4 s |
| LA3.5 | plain | 26, 28 | killed, fight 31.6 s | killed, fight 34.0 s | killed, fight 16.4 s | killed, fight 17.6 s |
| LA4.2 | plain | 19, 23 | killed, fight 41.6 s | killed, fight 26.5 s | killed, fight 17.8 s | killed, fight 15.8 s |
| LA4.5 | plain | 14, 17 | GOT AWAY, 28.3% left | GOT AWAY, 15.5% left | killed, fight 27.3 s | killed, fight 21.9 s |
| LA5.3 | plain | 26, 30 | killed, fight 30.8 s | killed, fight 28.4 s | killed, fight 17.1 s | killed, fight 16.7 s |
| LA5.5 | plain | 24, 29 | killed, fight 30.6 s | killed, fight 38.1 s | killed, fight 21.2 s | killed, fight 19.0 s |
| LA6.3 | plain | 26, 30 | GOT AWAY, 10.1% left | GOT AWAY, 21.2% left | killed, fight 20.5 s | killed, fight 21.4 s |
| LA6.5 | plain | 22, 27 | GOT AWAY, 29.4% left | killed, fight 35.9 s | killed, fight 23.5 s | killed, fight 21.1 s |
| LA7.3 | plain | 26, 30 | GOT AWAY, 3.1% left | killed, fight 32.1 s | killed, fight 22.3 s | killed, fight 20.3 s |
| LA7.5 | plain | 23, 27 | GOT AWAY, 24.6% left | GOT AWAY, 4.3% left | killed, fight 24.2 s | killed, fight 24.5 s |
| LA8.3 | plain | 25, 30 | killed, fight 32.7 s | GOT AWAY, 20.7% left | killed, fight 21.9 s | killed, fight 22.7 s |
| LA8.5 | plain | 22, 26 | GOT AWAY, 32.9% left | GOT AWAY, 9.0% left | killed, fight 25.0 s | killed, fight 27.4 s |

- **The stronger Runner, 16 rides a rider.** `rides`: killed in 4 (LA1.7 and LA2.7, both seeds), got away
  in 12 with 3.9% to 64.3% of its health left. `chases`: killed in 12, got away in 4 (LA6.7 seed 0, LA7.7
  seed 0, LA8.7 both seeds) with 6.3% to 16.3% left.
- **The plain Runner, 32 rides a rider.** `rides`: killed in 20, got away in 12 (3.1% to 33.3% left).
  `chases`: killed in 32 of 32.
- **He does reach it.** The middle of the chaser's distance from the Runner's middle, over the ticks of
  the fight, is 0.96 L to 1.01 L in all 48 chasing rides (2.65 L to 7.22 L for `rides`). So the Runner does
  not outrun him: where it got away from the chaser it stood beside him with health left when its bar ran
  out. Why the health is left there (his level at the fight was 20 to 24 in the four rides it got away, 23
  to 28 in the twelve it did not; the land's own numbers) is a READING, not measured apart.
- **What the chase costs.** 6 of the 48 chasing rides stood at the floor of the knight's health in the
  fight (LA6.7 seed 1, LA8.7 seeds 0 and 1, LA6.3 seed 0, LA8.5 seeds 0 and 1): without the switch he
  would have fallen there, the Revive aside. None of the 48 rides of `rides` did. The most the fight's hits
  took: 1.11 of his whole healths (`chases`, LA8.7 seed 0, 6 hits), 0.43 (`rides`).
- **The same to the digit, twice**: LA1.7's four rides alone (2 min 35 s, ended 9:59:52 AM MT by its log's
  stamp) and again beside two more runs of the file print the same four lines but for the machine's seconds.
- The clock: 10:00:15 AM MT the three runs began (the stronger 8; 8 plain; 8 plain), ended 10:27:31,
  10:14:47 and 10:26:06 AM MT, each exit 0 (9 of 9 tests); 4,046 s of the machine by the rides' own count.
- After it: tsc exit 0; `tests/no-clock.test.ts` 2 of 2 (the file reads the machine's clock for the seconds
  it prints, nothing else); the boss folder alone on f92d5e7d, nothing worked beside it, 10:28:36 to
  10:34:51 AM MT, exit 0: 260 files passed and 2 skipped, 4,435 passed, 0 failed, 23 skipped, 11 todo,
  373.40 s.

**BESIDE THE RIDERS' RECORD (STATED, his file `bots/out/levels.md` of Dec 4, tree c4e49921, seed 0, the
wide window, his kept-alive rider who does not chase):** all fights won on LA3.7 and LA4.7 and a fight
short on the other six seventh levels. Here `rides` kills it on LA1.7 and LA2.7 and on no other. The two
are not the same ride (his tree is two days older, his view is the bar's, his window the wide one); I did
not look into why they differ and claim nothing of it.

**J2'S READ OF e9445810, AND THE CURE (4ca34511).**
- THE RED, MEASURED by J2 in his sparse clone at 10:37:45 AM MT and by me after (the file of e9445810 with
  `research/` moved aside, no word given: exit 1, "Failed Suites 1", ENOENT on
  `research/round8/model/balance_model_corrected_output.txt`): the file imported `tests/bots/files.ts`,
  which reads that file on import, before `describe.runIf` is asked. My clone holds it (my tenth sparse
  line), so my folder was green; in a clone without it the boss folder was red by this file alone.
- THE CURE: `tests/bots/files.ts` is not imported. The three files the riders' mind is made of are read by
  `bots/plan.ts`'s own names (MODEL_FILE, SYSTEMS_FILE, BUILD_FILE: all of `game-plan/`), on the first ride
  and never before; `data` is `buildData()`. MEASURED with `research/` moved aside whole and put back after
  (tree clean): no word, exit 0, 1 file skipped; `RUNNER_CHASE=LA1.7`, 10:42:48 to 10:45:19 AM MT, exit 0,
  2 of 2: the four lines of the table to the digit; then LA6.7, LA1.6, LA7.7 and LA8.7 as three runs side
  by side, 10:45:37 to 10:50:11 AM MT, each exit 0: their sixteen lines to the digit.
- NO TEST HOLDS THE RED: it is a fact of a clone, not of the game, and the proof is the run above. A PICK,
  said to J2.
- The ride's cap is a named count now (`CAP_LENGTHS`, J2's small thing (a)).
- THE ESCAPE BAR IS COUNTED (J2's small thing (b)): each ride prints how much of the bar ran in its fight,
  by the role's own word of it (`BossFight.escapeLeft`). **MEASURED on the 20 rides ridden again** (LA1.7,
  LA1.6, LA6.7, LA7.7, LA8.7): in all 11 fights the Runner got away from, **the bar ran 30.0 s of 30.0 s**,
  while the fights stood 35.4 s to 43.8 s. So the seconds over 30 are ticks on which the bar does not run
  (the warning and the entry before it, the ticks its body cannot be hit, the leaving after it): what was
  SEEN, NOT EXPLAINED in the first writing of this block is explained, and it is no row. The other 76 rides
  were NOT ridden again: their bar is not counted.
- **SEEN, no fault claimed**: LA1.7, seed 0, `rides`: the Runner is KILLED in a fight whose bar ran 30.0 s
  of 30.0 s. So a Runner whose bar has run out can still be killed while it leaves (1 of the 9 kills among
  the 20 rides; the other 8 ran 12.1 s to 28.7 s). Whether the plan wants that is J2's to read.
- After the cure: tsc exit 0; the boss folder alone on 4ca34511, nothing worked beside it, 10:50:43 to
  10:56:50 AM MT, exit 0: 260 files passed and 2 skipped, 4,435 passed, 0 failed, 23 skipped, 11 todo,
  365.24 s.
- WHAT J2 RAN ON e9445810 (STATED, his mail of 10:41 AM MT, word for word): "by git two commits over the
  taken 79d3c938, the trailer once each, 2 paths (the new file 198 lines, the report +104), no file of src.
  tsc exit 0. With the one research file put into the tree by hand and taken out after (tree clean):
  RUNNER_CHASE=LA1.7, 10:38:33 to 10:41:10 AM MT, EXIT 0, 2 of 2, 155 s: the four lines equal your table:
  rides killed 34.6 s and 32.4 s, chases killed 18.1 s and 16.4 s, rider level 26 and 28, the chaser's
  middle 1.00 and 1.01 L. NOT RUN by me: the other 23 levels (92 of your 96 rides are STATED to me), the
  folder whole, no-clock, quick list, build, replay, whole npm test."

**NOT RUN**: the quick list, the build, the replays, the whole npm test, Chromium. No third seed, no view
but the fixture's first, no cap row but `computer`. No chaser who minds the marks (he would come less
near). The riders' builder's own chaser (his local branch, not handed in) is not ridden.

**PICKS**:
1. The measure is on the real loop with the riders' builder's start and mind, read only, and not in the
   seat's fixture as my naming of 9:48 AM MT said: the fixture stands the boss module on stubs of the
   others (tests/sim/boss/role-helpers.ts l.167), no weapon of the knight strikes there, so it cannot say
   "catches". The row's own words ask it so ("J2's with H's rides (wait on nothing)"). To undo:
   delete the one file.
2. `chases` is straight at the body, the most a chase can be (the file's header). To undo: `chase`.
3. `keptAlive`, so that every ride sees the fight's end; the floor is counted in its place.
4. Seeds 0 and 1; the fixture's first view; no weapon lent.

**WHAT THE ROW IS NOW**: no fault of a role is claimed and no number is moved. Whether the stronger
Runner of lands 6 to 8 should fall to a full chase is the plan's and the balance's to say, not this
seat's. O1060 (the riders' builder's chaser) is his.

## J2b: FOR T53, TESTS ALONE: the Marksman and the Bombardier come to a wall of the walled way (O415, its third thing; Dec 6, 2026, 9:46 AM MT)

Signed J2b. The lead's order of 9:29 AM MT ("the first open row of the mapper's list in the boss roles'
area"): the mapper's `work/OWED.md` rev 147 on `agent/phase2-map` 2b65831a, section 2.1, names O415 first
of the seat's twelve that wait on nothing. Named to the lead and to J2 at 9:30 AM MT; J2's word at 9:35 AM
MT: not done anywhere by him, a new file of the seat, `role-solids.test.ts` left as it is.

- **FOR THE MAPPER, O415 IS STALE ON TWO OF ITS THREE THINGS** (STATED, by reading main fe55e8f6): the
  Warlord's run to its standard round a prop has tests of its own (`role-solids.test.ts` l.467,
  `walk-wall-prop.test.ts` l.178), and so has a beat's body that comes round a prop by `BeatHost.round`
  (`role-solids.test.ts` l.524, `walk-wall-prop.test.ts` l.258). Its third thing was open: "the Marksman and
  the Bombardier on the walled way do not reach its walls in two loops" (ROLES SOLIDS, below). This block
  closes that third, and with it the row.
- **MEASURED FIRST, 9:30:45 to 9:31:09 AM MT** (a scratch file, not committed; that ride's rider and props
  written again): chased through two loops on the walled way with its two props, the nearest the body's
  edge came to a wall of the way was 1.6310 L (the Marksman), 1.5091 L (its stronger form), 1.6924 L (the
  Bombardier); the stronger Bombardier alone came to it (883 ticks). Through eight loops the same three
  come no nearer than 1.50 L, 1.49 L and 1.69 L. So that ride asks the way's walls of one body of four.
- **710d4a90**: `tests/sim/boss/role-walled-way.test.ts` (new, 4 tests: the two roles, both forms). The
  way and its props as that ride lays them; a rider of the test's own who presses the body at the way's
  nearer wall: beside it on the side away from that wall, a third of the ring's radius off while it attacks
  and at its edge in its rest. On every tick the body is over no prop, inside the ring's wall and through
  no wall of the way; the ride goes on until the body has come to a wall (nearer it than one stride of its
  own Run: `fleeStep`'s rule turns it along the wall inside the last stride), a whole loop after the loop
  it came in is done, and two loops are. No line of the game's code moves.
- **IT BITES, MEASURED 9:36 to 9:39 AM MT** (each a change of `role.ts` by hand, set back, the tree clean
  after, `cmp` with the copy kept): with `footingOf` naming no wall of the map, 4 of 4 red (the Marksman
  through the wall on tick 974, the Bombardier on tick 1711, the stronger forms on ticks 643 and 1292); with
  `inBounds` holding nothing and `fleeStep` reading no wall together, 4 of 4 red.
- **WHAT IT DOES NOT HOLD, MEASURED the same minutes**: any ONE of the three hands that keep a wall set
  back alone leaves it 4 of 4 green (`inBounds` holding nothing; `fleeStep` reading no wall of the map;
  `holdOnGround` holding in the ring alone). The others cover it: this watch tells a body through a wall,
  not which hand kept it in. And it rides land 1's fights alone (the fixture's first of each role and form).
- **TWO THINGS SEEN ON THE WAY, no fault claimed, told to J2**: (1) a rider who stays 1.8 L or nearer the
  plain Bombardier of land 1 all the while has it caught by its own kegs at every joint: it stands open in
  the place of every rest (a stand that names `next: 'blasted'`) and, moving in its rests alone
  (`bombardier.ts`, `act`), does not move (MEASURED: eight loops at its edge, at 1.2 L and at 1.5 L, four
  loops at 1.8 L; its edge never nearer a wall than the 2.4000 L it began at; two loops at its edge, no
  tick on which its place changed). (2) a ride that stops on the tick the body
  comes to the wall stays green for the plain Bombardier on a tree with no wall: hence the whole loop after.
- MEASURED on 710d4a90, alone: `npx tsc --noEmit` exit 0; the file 4 of 4; `nice -n 15 npx vitest run
  tests/sim/boss`, 9:39:24 to 9:45:32 AM MT, exit 0: 260 files passed and 1 skipped (261; the one skipped is
  `marks-in-window.measure.test.ts`, not the seat's), 4,435 passed, 0 failed, 22 skipped, 11 todo, 365.81 s.
- NOT RUN: the quick list, the build, the replay, the whole `npm test`, Chromium. Tests alone: no stored
  ride can move by it (no file of `src` differs from main fe55e8f6).
- PICKS: (1) "comes to the wall" is "nearer it than one stride of its own Run", not a touch: the fleeing
  stride never closes the last part of a stride (undo: ask a touch, and the two Bombardiers go red by the
  role's own rule). (2) The rider's third of the ring's radius is the test's own length, no number of the
  game. (3) The ground's helpers are written again in the new file, as J2 asked: his file has one writer.
- The two rows with no caller are held as they are (the open rows' block above).

## J2b: FOR T53, TESTS ALONE: no built ground is laid 'tell' with its tell already over (Dec 6, 2026, 9:07 AM MT)

Signed J2b. My own open row, named to the lead at 8:56 AM MT; on main fe55e8f6 (T51 landed), merged into
`agent/boss-2b` (a fast-forward: the branch was an ancestor of it). No file of mine rode T52.

- **13ed57d0**: `tests/sim/boss/beat-ground-tell.test.ts` (new, one clause). In every land and form of the
  five roles as built (`rolesOn`), on the tick a mark of the beats' ground comes into the role's bag: laid
  'tell', the tick its tell ends is ahead of the tick the state holds, and its tell without the first
  loop's extra has a length too; laid otherwise, it is 'live' and that tick is its first. And each of the
  eight grounds the signatures answer was laid in a ride, by its name. No line of the game's code moves.
- **MEASURED, 8:59:41 to 8:59:58 AM MT, 1 of 1**, five loops a ride (the Runner's ride plays no loop in the
  fixture and lays no ground: its signatures answer none, STATED by a search of `src/sim/boss` for `lifeS:`):

| Ground | Where | Marks laid | Live at once | Shortest tell without the extra |
| --- | --- | --- | --- | --- |
| Slab Shard | Skylord, land 6 | 40 | 0 | 54 ticks |
| Ember Rift | Warlord, land 6 | 16 | 0 | 54 ticks |
| Wall-Shatter Ricochet | Marksman, land 5 | 260 | 0 | 54 ticks |
| False Moorings | Bombardier, land 3 | 6 | 0 | 60 ticks |
| Snag the Chain | Bombardier, land 8 | 10 | 0 | 54 ticks |
| Chain Blast | Bombardier, land 4, stronger | 1 | 0 | 54 ticks |
| Acid Backwash | Marksman, land 3 | 12 | 12 (`told`) | none |
| Backdraft Bloom | Bombardier, land 2 | 6 | 6 (`told`) | none |

- **IT BITES** (MEASURED, 9:00:09 AM MT): with `layGround`'s tell set to nought after the first loop (a
  change of the test's time alone, set back, the tree clean after) it is red: "Skylord, land 6: Slab Shard
  is laid 'tell' on tick 1104 and its tell ends on tick 1104".
- **NOT HELD BY IT**: a ground a signature answers only where these rides do not go (the rider stands still
  and every way-out check is answered yes). The search for `lifeS:` is the other half, and it is a reading.
- MEASURED on 13ed57d0, alone: `npx tsc --noEmit` exit 0; `npx vitest run tests/sim/boss`, 9:00:26 to 9:06:45
  AM MT, exit 0: 259 files passed and 1 skipped (260; the one skipped is `marks-in-window.measure.test.ts`,
  not the seat's), 4,431 passed, 0 failed, 22 skipped, 11 todo, 377.47 s.
- NOT RUN: the quick list, the build, the replay, the whole `npm test`, Chromium. Tests alone: no stored
  ride can move by it (no file of `src` differs from main fe55e8f6).
- PICKS: none new. The watch asks the eight names; a ninth ground is held by it only where a ride lays it.
- J2's READ (9:26 AM MT): YES after two things, both done in the commit over this block's first: his report
  commits b89910fa merged in (his block below, whole), and the test's header says what it holds of the
  Runner (nothing but its lands counted). The file again 1 of 1 (9:26:22 to 9:26:27 AM MT), tsc exit 0.

## J2: AFTER T51 LANDED: the three heads' replays, the probe, the Warlord's part read, the folder on main fe55e8f6 (Dec 6, 2026, 7:58 AM MT)

Signed J2. Nothing of `src/` or `tests/` moves in this commit: the report alone, over main fe55e8f6 (T51
landed 7:31:10 AM MT; my 5908ff93 and J2b's 63af62e5 are in it; `agent/boss-2` came to it by a fast-forward).
It is NOT a hand-in for T52: it rides with the seat's next sha.

**THE FOUR RED FILES OF THE PAUSED RUN, ALONE** (the lead's ruling of 2:47 AM MT). MEASURED 4:45:20 to
4:47:41 AM MT on eb0af9a3: EXIT 0, 4 files of 4, 29 passed, 0 failed, 4 skipped, 137.62 s. None a fault; no
owner was mailed (the table is in the block of row 4, below).

**THE FIRST HEAD OF T51, trial/t51 586bae19, tree c0162015.** MEASURED 4:58:40 to 4:58:43 AM MT, alone,
`npm run replay`: EXIT 1, 0 of 10, none PLAYED: all ten REFUSED (ReplayDataSetError), made on the data set
dda77d72..., the head's 7cfd53ae... (DV69 to DV74 moved `src/data`; `replays/` and `judged/` were main's).
Mailed at 5:03 AM MT.

**THE PROBE** (the lead's leave of 5:06 AM MT; never committed; the tree set back by git). STATED:
`node bots/run.mjs --record replays` on 586bae19, 5:03:35 to 5:07:06 AM MT, EXIT 0, 4 of 4 recorded. All
four rides moved in play and kept their route:

| Ride | Stored (data dda77d72) | Anew (data 7cfd53ae) |
| --- | --- | --- |
| la1-1-none-seed-0 | clear at tick 41063, 41833 steps, 121 checkpoints | clear at tick 41109, 41859 steps, 120 checkpoints |
| la1-1-death | death at tick 12121, 12422 steps, 43 checkpoints | death at tick 9238, 9458 steps, 34 checkpoints |
| la1-1-all-seed-0 | clear at tick 38239, 39190 steps, 133 checkpoints | clear at tick 38206, 39137 steps, 127 checkpoints |
| la1-1-death-revive | death at tick 12893, 13974 steps, 47 checkpoints | death at tick 10028, 11069 steps, 40 checkpoints |

The riders builder's files of the second cut end on the same ticks and steps (MEASURED, the third head's
replay below). UNKNOWN: whether the no-upgrades rider of seed 3 dying 2,883 ticks sooner is the ride's own
scatter or a weaker knight; one seed shows neither, and I did not chase it (the riders builder's table of
sixty rides is the measure).

**J2b's WARLORD'S PART, 50ed728b, READ AND RUN** (his block above). MEASURED in my review tree at that sha:
`tests/sim/boss/warlord-entry-marks.test.ts` 5 of 5 (5:08:25 AM MT); the red reproduced with `warlord.ts`
of 177d65eb, 5 failed of 5, each for the key absent in a call's tell; with row 4's file, the Skylord's
marks and the beats' helpers' marks 4 files, 22 of 22; tsc exit 0; `node tools/replay.mjs` alone 5:09:21 to
5:16:12 AM MT, EXIT 0, 10 of 10 equal, each ride played ONCE, on main 06f459f6's data. His 63af62e5 over it:
the report alone, CHECKED BY GIT. NOT RUN by J2 on his sha: the folder, the quick list, the build, the full
replay.

**THE SECOND HEAD, trial/t51b f009e439, tree fdac4e90.** THROWN AWAY: the replay begun 6:06:47 AM MT was
stopped at 6:09:40 AM MT at the lead's word (the head moved); no ride had ended.

**THE THIRD HEAD, trial/t51c ebe45feb, tree d01f2a86.** MEASURED 6:09:49 to 6:29:23 AM MT: the ten stored
rides twice at the three rates, 10 passed, 0 failed: equal at every checkpoint and at the end, both plays,
and at each picture rate. Run as TWO commands side by side, each `node tools/replay.mjs --twice --all-rates
<files>`: the four judged of 20261202 (EXIT 0, "4 of 4", ended 6:29:23) and the four of `replays/` with the
two judged of 20261203 (EXIT 0, "6 of 6", ended 6:26:08); nothing else on the machine. A replay has no time
limit and no clock in it. Taken by the lead at 6:30 AM MT.

**THE LANDED MAIN fe55e8f6.** MEASURED 7:50:19 to 7:56:59 AM MT, alone: `npx vitest run tests/sim/boss`,
EXIT 0, 259 files: 258 passed, 0 failed, 1 skipped (`marks-in-window.measure.test.ts`); 4,463 tests: 4,430
passed, 0 failed, 22 skipped, 11 todo; 397.34 s. tsc exit 0 (7:57:15 AM MT). NOT RUN on fe55e8f6: the quick
list, the build, the replay, the whole `npm test`, Chromium, the page check.

**SLIPS OWNED.** None new in this stretch. Free disk 4.1 GB of 25 at 7:49 AM MT.

**THE SEAT'S OPEN ROWS** are J2b's list above, unchanged: a role's `entryPoints` for the Bombardier, the
Runner, the Marksman and the Warlord (no caller); a death in a beat's tell on the roles other than the
Skylord (NOT TESTED); ground that stays, laid with a tell of no length (UNKNOWN whether any is built).

**ON THE ROW "A DEATH IN A BEAT'S TELL ON A ROLE OTHER THAN THE SKYLORD"** (written 7:59 AM MT; mailed to the
lead as a correction of my T52 CUT mail, where I had picked it as the next row). STATED, by reading main
fe55e8f6, not measured on the three roles: the frame takes the key off on the death tick for every role
(`src/sim/boss/index.ts`, `clearMade`, `delete fight.entryMarks`, reached at the death after the role's
`died`, and at the Runner's leave); the boss agent's `tests/sim/boss/entry-marks.test.ts` holds that line on
a giant's death. No key can stand in a beat of the Bombardier, the Runner or the Marksman today: no
signature asks `marks: true` there. I build no test on it: it would need a made-up signature and would hold
the boss agent's line a second time. The row stays as J2b wrote it: the first caller owes the red test.

## J2b: THE WARLORD'S CALL TO ARMS WRITES `BossFight.entryMarks`; a child over the T51 hand-in (Dec 6, 2026, 5:26 AM MT)

Signed J2b. The lead's mail of 4:58 AM MT (the second cut: ONE sha over the hand-in 65f9c996, red first).

- **51f9d5da**: J2's row 4 eb0af9a3 merged into `agent/boss-2b` (clean; `warlord.ts` has one writer at a time:
  his first). **177d65eb, RED**: `tests/sim/boss/warlord-entry-marks.test.ts` (new, five clauses), MEASURED 5
  failed of 5, 5:05:47 to 5:05:49 AM MT ("the key through a call's tell ... expected null not to be null").
  **50ed728b773aee84696289cde85c3afabc532955, CURE**: `src/sim/boss/warlord.ts` alone, 15 lines in, 1 out.
  Then J2's report commit 5908ff93 merged in (the report alone) and this block.
- **WHAT THE CURE IS**: `startCall`, after the tell is set: `tellEntryMarks(fight, own.marks, own.from,
  own.until)`; `move`, last on every tick and outside a beat: `keepEntryMarks` while the bag says a call's tell
  is under way and holds a mark; `rest` (before its early return) and `died` (one line before J2's
  `standLeft`): the key off at once. A call with no mark writes no key; the bag keeps its marks and the
  guards enter at them as before. It is the Skylord's law (db05b3a7) on the Warlord: no new pick.
- **THE FIVE CLAUSES**: the plain kit, both forms, on every tick; a call given up in its tell (a Rise again,
  the death, a stagger, the standard toppled) loses the key at once; a call skipped at the guards' cap
  writes none; the key's marks are a copy; every land and form with the built signatures.
- **THE FIRST HEAD OF T51** (trial/t51 586bae19, tree c0162015), my folder, by the lead's order: `npx vitest
  run tests/sim/boss`, 4:58:43 to 5:05:12 AM MT, exit 0, 257 files passed and 1 skipped (258), 4,425 passed, 0
  failed, 22 skipped, 11 todo. GREEN, mailed 5:05 AM MT.

MEASURED on 50ed728b, each run alone, the clock from `TZ=America/Boise date`:

- The new file 5 of 5 (5:06:34 to 5:06:46 AM); `npx tsc --noEmit` exit 0.
- `npx vitest run tests/sim/boss`, 5:07:17 to 5:13:04 AM, exit 0: 251 of 251 files, 4,388 passed, 0 failed, 21
  skipped, 11 todo (4,420), 345.18 s.
- THE QUICK LIST (work/INTEGRATION.md l.1059), 5:13:09 to 5:25:15 AM, exit 0: 142 of 142 files, 1,206 passed,
  0 failed, 33 skipped, 4 todo (1,243), 724.32 s.
- `tests/scenes/level` shot-flight, entry-mark (two files), role-entry-marks, 5:25:23 to 5:25:26 AM: 4 files,
  9 of 9. `npm run build`, 5:25:26 to 5:25:41 AM, exit 0: dist holds 3,734 files.
- MEASURED BY J2 at 50ed728b, his words of 5:16 AM MT: the new file 5 of 5; the red reproduced with
  `warlord.ts` of 177d65eb, 5 failed of 5; four files 22 of 22; tsc exit 0; `node tools/replay.mjs` alone,
  5:09:21 to 5:16:12 AM, exit 0, 10 of 10 stored rides equal at every checkpoint and at the end, each played
  ONCE, on main 06f459f6's data. His YES is on 50ed728b.

NOT RUN: the whole `npm test`; the full replay (twice, at the three rates) on this sha; any replay on the
first head of T51 (J2's word: its data set moved and the ten stored rides are refused there; the ten are
run on the second head); `plan-values` and `picks` on this sha; Chromium; no picture taken.

IT IS STATE: a fight's bag gains the key through a Warlord's call. NOT BUILT: `BeatHost.entryPoints` for the
Warlord (the open row above stands).

## J2b: FOR T51, THE MERGE OF THE LANDED MAIN 06f459f6; the key's watch asks `entryMarksStray` (Dec 6, 2026, 3:49 AM MT)

Signed J2b. The lead's landing mail of 3:29 AM MT and his rule of 3:36 AM MT (no whole `npm test` by an
owner before the hand-in).

- **c2ba93489ff256707d38ef1987fd68003ae89846**: origin main 06f459f606e86668a4520d2e1f8d8023a53359e4 (T50
  landed, 3:28 AM MT) merged into `agent/boss-2b` (9d7d8858). A merge, clean, no conflict, no hand of mine in
  it; never a rebase, never a force.
- **8e10a27b2076a8c04ee251f752938ecc87fe4ef0**: tests and one comment. `skylord-entry-marks.test.ts` and
  `beat-helpers-marks.test.ts` ask `entryMarksStray(fight, tick)` (closes the open row); the PICK over
  `keepTold` in `beat.ts` names the plan's lines beside the ruling (J2's small thing of 3:10 AM MT). No
  line of the game's code moved by it.
- **WHAT THE HEAD MOVES OVER THE LANDED MAIN** (MEASURED, `git diff --stat origin/main HEAD`, 12 files, all
  the seat's): `src/sim/boss` beat.ts, marksman.ts, role.ts, runner.ts, skylord.ts; `tests/sim/boss`
  barrier-sides, beat-helpers-marks, beat-travel-mouth, marksman-shot-mouth, runner-flick-mouth,
  skylord-entry-marks; this report. Rows 1, 2 and 3 (the Skylord's part), the beats' word, the ground laid
  live at once.
- **THE SCENE** reads the key already: `src/scenes/level/model.ts` l.3596, `entryMarksOf(fight)` (READ on the
  merged head). Nothing is owed by the scenes for the Skylord's marks or the beats'.

MEASURED on 8e10a27b, each run alone, the clock from `TZ=America/Boise date`:

- `npx tsc --noEmit`: exit 0 (3:31 AM, and again 3:48 AM).
- `npx vitest run tests/sim/boss`, 3:31:19 to 3:37:02 AM, exit 0: 249 of 249 files, 4,377 passed, 0 failed,
  21 skipped, 11 todo (4,409), 341.69 s.
- THE QUICK LIST (work/INTEGRATION.md l.1059: `tests/sim/contract tests/sim/integration tests/sim/loop
  tests/sound tests/engine-math.test.ts tests/no-clock.test.ts tests/bots/replays.test.ts
  tests/sim/rider/walls-clip.test.ts`), 3:37:39 to 3:47:48 AM, exit 0: 132 of 132 files, 1,139 passed, 0
  failed, 33 skipped, 4 todo (1,176), 608.10 s. Row 2's three outside files of the contract are in it.
- `tests/scenes/level` shot-flight, entry-mark (two files), role-entry-marks, 3:47:54 to 3:47:58 AM, exit 0:
  4 files, 9 of 9.
- `npm run build`, 3:48:01 to 3:48:14 AM, exit 0: dist holds 3,734 files, 4 replays.
- `node tools/plan-values.mjs --check`: exit 0. `node tools/picks.mjs`: 2,458 picks in 530 files (the file
  set back after; `work/PICKS.md` is the lead's).
- MEASURED BY J2, his words of 3:46 AM MT: the replay on 9d7d8858, 3:07:53 to 3:43:21 AM, exit 0, 10 of 10
  equal at every checkpoint and at the end, at 30, 60, 120; on 8e10a27b six of the seat's files 27 of 27 and
  tsc exit 0; the diff 9d7d8858..8e10a27b read. His yes is on 8e10a27b.

NOT RUN: the whole `npm test` (the lead's rule of 3:36 AM MT); the replay on the merged head, by me or by J2
(it is MEASURED on 9d7d8858 alone; between the two lie main's merge, one comment and two test lines);
Chromium; no picture taken.

PICKS: none new. The picks of the blocks below stand as written.

## J2b: GROUND LAID LIVE AT ONCE; THE SKYLORD'S WATCH OWES A BEAT ITS KEY; TWO RULINGS (Dec 6, 2026, 3:01 AM MT)

Signed J2b. Branch `agent/boss-2b`, over e11ec351; five commits and this block: db202e16 (the lead's two
rulings, comments and report), b62e2f2e and 162894e6 (red tests), c6cb6451 (a test's mend), 6c71b4e6 (cure).

**1. THE LEAD'S RULINGS OF 2:37 AM MT** (db202e16): the Bombardier's loop-start helpers, no mark and no key;
land 5's Runner's Cut Loose, no mark. `role.ts` says the ruling where the pick stood; no code moved.

**2. A TRAVELLING MARK OF GROUND LAID LIVE AT ONCE** (the seat's open row; the lead's word of 2:46 AM MT to
take the next row of my own list). `src/sim/boss/beat.ts`: the lines of `pre` that keep one mark of ground
on a tick are one inner function, `keepGround`, moved whole; `layGround` calls it for a travelling mark
whose life begins on the tick it is laid (`told` ground, or a tell of no length). Before: such a mark stood
as its WHOLE lane on that tick (`told`: live, the whole lane; no tell: 'tell' with its life already
running), the first step of its lane was never laid as a piece, and a shot said its mouth a tick late with
one step flown. Now: live on that tick, the first piece, a shot with its mouth and nought.
`tests/sim/boss/beat-travel-mouth.test.ts`, clause 5, new; `play` takes two more words (`late`, `watch`).

**3. THE SKYLORD'S ENTRY-MARKS WATCH** (c6cb6451, `tests/sim/boss/skylord-entry-marks.test.ts`, the test
alone). SIGNS A's finding, mailed 2:52 AM MT: over their one line in `skylord-la5.ts` (7390520e on
`agent/signs-a-rookery-marks`) clause 5 of my file went red, "no key outside a call's tell, tick 400 (the
bag: beat Interruptible Frost Breath)". A FAULT OF MINE: I built the beats' word and left this file's watch
holding the key to a call's tell alone. `read` now OWES the key while the bag's phase is 'beat' and its beat
has told helpers still to come (its tell or its strike): the bag's points, copies, the beat's ticks; a key
anywhere else is a stray, as before. No check taken out.

**RED FIRST, MEASURED.**

- Ground: b62e2f2e on db202e16, 2:50:30 to 2:50:33 AM MT, the file: 1 failed, 4 passed of 5, "expected
  'tell' to be 'live'". Each of the four cases alone (no tell or told, a shot or a roll), in a scratch copy
  of the file since removed, red: "expected 'tell' to be 'live'" twice; "a shot's mouth, tick 0 of its life:
  expected undefined"; "the piece of its lane, tick 0 of its life".
- A FAULT OF MINE in that red file, found over the cure in the working tree, the cure not committed: it held
  a piece bit for bit against sums of its own and failed at tick 2 by the last bits. Mended to nine places
  (`sameCapsule`), red measured again with the cure stashed, 2:52:31 to 2:52:43 AM MT, the same five and
  four; committed (162894e6) before the cure.
- The watch: in a scratch tree outside the clone (this tree with SIGNS A's two files of 7390520e laid
  over), 2:53:58 to 2:54:04 AM MT: my file as it was, 1 failed, 4 passed of 5, SIGNS A's assertion word for
  word; as mended, with `skylord-la5.test.ts` and `beat-helpers-marks.test.ts`, 37 of 37, land 5 both forms
  "3 beats told their helpers' marks" in 3 loops.

**MEASURED, the code as built (6c71b4e6).**

- Five files in this tree (beat-travel-mouth, skylord-entry-marks, beat-helpers-marks, marksman-la5,
  bombardier-la8), 2:54:25 to 2:54:29 AM MT: 69 of 69. Land 5's Marksman: 66 and 74 shots of ground flew
  their whole life, as before the cure moved the lines.
- `npx tsc --noEmit`: exit 0.
- `nice -n 15 npx vitest run tests/sim/boss`, alone (polls beside it only), 2:55:01 to 3:00:23 AM MT: exit
  0, 243 of 243 files, 4,335 passed, 21 skipped, 11 todo (4,367), 321.36 s: the run before and clause 5.
- Row 2's three outside files and the two entry-mark files (`tests/sim/contract/shot-mouth-flown`,
  `world-shot-flight`, `entry-marks`; `tests/scenes/level/shot-flight`, `entry-mark`), 3:00:29 to 3:00:33
  AM MT: 16 of 16.
- `node tools/picks.mjs`: "2322 picks in 495 files"; `work/PICKS.md` put back.

**NOT RUN.** `npm test` whole, `npm run build`, the replay, the Chromium suites. No mutation run of the
ground's cure beyond the red itself (the cure stashed is the cure taken out). SIGNS A's head 7390520e whole
with this mend: theirs to run. Which stored rides move: none, STATED: no built signature lays a travelling
mark live at once (the two callers of `Ground.travels`, `marksman-la5.ts` l.164 and `bombardier-la8.ts`
l.185, tell `frostbow.shard_tell_s` and `chainbearer.haul_tell_s`, 0.9 s each by the cards' tables), and
the lines of `pre` were moved whole.

**PICKS.**

1. A mark of the same ground that does not travel keeps its tick (the open row above). Undo: in
   `layGround`, every mark whose tell is over on the tick it is laid is laid live.
2. A roll laid live at once is laid as its leading band on that tick, as a shot is its piece: the row named
   the shot alone; the whole lane live for a tick is the same fault. Undo: `travel.shot` in the one line.
3. In clause 5 a tell of no length passes the way-out check by the test's own answer: with no tell the
   knight has no time to leave a lane he stands in, and the check is the laying signature's to pass.

**A SLIP OF MINE, said.** My mail to the lead on beginning this row was stamped 2:50 AM MT without a read of
the clock; the read in the next step said 2:49:30.

## J2b: A BEAT TELLS ITS HELPERS' ENTRY MARKS, `Beat.helpers.marks` (Dec 6, 2026, 2:35 AM MT)

Signed J2b. Branch `agent/boss-2b`, over row 3's db05b3a7; two commits and this block: 9e50e565 (the red
test alone), d3c43276 (the cure). The lead's ruling of 2:19 AM MT on land 5's Skylord, and its general rule.

**What moved.**

- `src/sim/boss/beat.ts`: `Beat.helpers` gains `marks?: true`; `Interlude.helpers` gains `told?: true`
  (written only where a beat asks: the bag of every beat built today is as it was); `BeatHost` gains the
  optional `entryPoints(state, ctx, fight, body, count)`; one inner function `keepTold` keeps the key, called
  where a beat or a stand is laid, the tell ends, the helpers come, the beat is ended early or is over;
  `clear` (a Rise again) takes the key off.
- `src/sim/boss/role.ts`: `tellEntryMarks(fight, marks, from, liveAt, endAt = liveAt)`; the PICK over it
  rewritten (J2's word of 2:21 AM MT: the old one, "a signature's beat that brings helpers ... writes no
  key", is overtaken). What is left of it: the Bombardier's loop-start helpers.
- `src/sim/boss/skylord.ts`: the host's `entryPoints` (round the wall from the way she faces on the beat's
  first tick, `entryMarks(fight, aim, count)`, as her call's); in `move` the role's own keep line runs only
  while the phase is not 'beat' (in a beat the key is the beats').
- `tests/sim/boss/beat-helpers-marks.test.ts`, new, six clauses.

**The rule built.** A beat with `helpers.marks` fixes its points on its first tick, at most `count` of them,
copies. The key: `from` the beat's first tick, `liveAt` the tick its tell ends, `endAt` the tick its strike
ends, on which the helpers step in, each at a point told, in order, as many as the cap leaves room for; the
state of that tick is the first without the key. A hit that cuts the beat, a `BeatEnd`, a stand, a Rise
again: the key is gone on that tick and no helper comes. A beat or a stand laid over a role's call in its
tell takes the call's key off, as the role's line did.

**DOES THE SCENE DRAW IT (the lead's question).** MEASURED by reading, two answers. On this branch's base
(bb9f84f1) NO: `src/scenes/level/model.ts` `wallMarks` (l.2870) reads the role's bag (`phase` 'tell',
`attack` 'call') and the giant's, never the key, so a beat's marks are not drawn there. On tonight's trial
(origin/trial/t50 b3531f06) YES: `wallMarks` (l.3588 to l.3603) reads `entryMarksOf(fight)` first, draws
every point as `ENTRY_TELL` before `liveAt` and `ENTRY_LIVE` from `liveAt`, "for as long as the fight
carries the word". So once T50 has landed the marks painter and the scene builder are owed nothing new: a
beat's marks are drawn as a tell through the tell and as live through the strike. NOT RUN: no scene test
over a beat's key (the scene is not my path, and the base's scene does not read it).

**RED FIRST, MEASURED** (db05b3a7 with the test alone, Dec 6, 2:25:20 to 2:25:22 AM MT, `npx vitest run
tests/sim/boss/beat-helpers-marks.test.ts`): 5 failed, 1 passed of 6 (clause 5, a beat that does not ask,
is green before and after by its nature). First assertion: "the key through the beat's tell, tick 400 (the
beat began at 400; the bag's part from 400 to 466): expected null not to be null".

**MEASURED, the code as built (d3c43276).**

- The file and `skylord-entry-marks.test.ts`, 2:26:30 to 2:26:34 AM MT: 6 of 6 and 5 of 5.
- Mutations of the cure, each put back (2:26:34 to 2:26:57 AM MT; the file restored, `cmp` equal): no
  take-off at a cut, clause 2 red; none at the strike's end, clauses 1, 3, 4, 6 red; none in `clear`,
  clause 6 red; no re-stamp where the tell ends, 6 of 6: it writes the values the tell's stamp wrote, an
  equal mutant under these clauses, NOT CAUGHT by any test.
- `npx tsc --noEmit`: exit 0, nothing printed.
- `nice -n 15 npx vitest run tests/sim/boss`, alone on the machine (reads beside it only), 2:28:02 to
  2:33:24 AM MT: exit 0, 243 of 243 files, 4,334 passed, 21 skipped, 11 todo (4,366), 320.92 s. Row 3's run
  was 242 files and 4,328 passed: the one new file and its six.
- `tests/sim/contract/entry-marks.test.ts` and `tests/scenes/level/entry-mark.test.ts`, 2:33:29 to 2:33:32
  AM MT: 6 of 6.
- `node tools/picks.mjs`: "2323 picks in 495 files" (row 3: 2322); `work/PICKS.md` put back, not committed.

**NOT RUN.** `npm test` whole (the lead's word of 1:37 AM MT), `npm run build`, the replay of the stored
rides, the Chromium suites, any land-5 ride with the word asked (`skylord-la5.ts` is SIGNS A's and does not
ask it yet). Which stored rides move: none, STATED by reading: no built beat asks the word, and a beat that
does not ask writes nothing new into the bag or the fight (clause 5, MEASURED on one beat).

**PICKS.**

1. The marks stand to the tick the helpers step in, the strike's end, not only to the tell's end. The ruling
   names the tell ("STAND through her 1.0 s inhale"); a beat's helpers come at its strike's end, and a mark
   gone before its helper enters tells nothing. As a giant's call's. Undo: `endAt` is `liveAt` in
   `keepTold` and the key goes where the tell ends.
2. Every point of `count` is told whatever room the cap leaves; the helpers that come take the first
   points. Undo: tell only the points the cap leaves room for on the first tick.
3. The word is opt-in: a beat built today tells nothing new until its builder writes `marks: true`. The
   ruling's "unless the land's card says by name" is then the builder's to answer, beat by beat. Undo: the
   word's sense turned, `marks: false` to leave them out.
4. A beat that asks with no points at all throws, it does not come silent. Undo: no mark and the helpers
   as before.
5. The points are the role's as its own call lays them (the Skylord: round the wall from her facing on the
   beat's first tick), fixed there; the helpers then enter at those points and not at ones laid anew at the
   strike's end. Undo: none short of the ruling's.

## J2b: ROW 3, THE SKYLORD'S PART: the Rookery Call writes `BossFight.entryMarks` (Dec 6, 2026, 2:12 AM MT)

Signed J2b, on branch `agent/boss-2b`, three commits over 3bda2e3b907ae41ccd3af162446468b46a14a3dd; this block
rides their child. Row 3 of the handover: the contract's T49 word `BossFight.entryMarks`
(`src/sim/contract/types.ts`, `EntryMarks`), which no role wrote. The Warlord's part is NOT in this: by the
lead's ruling of 1:37 AM MT `warlord.ts` has one writer at a time, and I cut it over J2's row 4 sha when he
mails it. `warlord.ts` is untouched.

**What moved.**

| Commit | Paths | What |
| --- | --- | --- |
| a5ab89240779d5c970cf3c25d95d7eae46a26803 | `tests/sim/boss/skylord-entry-marks.test.ts` (new) | RED: five clauses |
| 7fcdf7da05762af8ade0245540e189ad1c79b362 | the same file | RED still: a mistake of mine in it mended before the cure (below) |
| 47b3335bdcc6cb535df527c0771a8bdef9473274 | `src/sim/boss/role.ts` (`tellEntryMarks`, `keepEntryMarks`, new), `src/sim/boss/skylord.ts` (`startCall`, `move`, the Rise again's rest, `died`) | the cure |

No seam, no data, no shape, no clock, no hit and no file of another seat moves. One key is new on the fight
through the tell of a Skylord's call: a checkpoint taken in such a tell hashes it. The bag's own `marks`,
`from` and `until` stay as they were, so the scene, which reads the bag on this base
(`src/scenes/level/model.ts`, `wallMarks`), shows what it showed.

**The rule built.** On the tick the call's tell starts the role writes the key: the marks a list and points
of its own in the bag's order (the order the Fliers take them), `from` that tick, `liveAt` and `endAt` the
tick the tell ends (the contract: "A call with no strike of its own (a role's ...) has `endAt` equal to
`liveAt`"). Last on every tick of the role, a held tick too, the key is kept or deleted: it stands exactly
while the bag says the tell of a call is under way, and is gone on the tick the tell ends, the tick the
Fliers step in, so `endAt` is always ahead of the tick the state holds. A Rise again, the death and a
stagger out of the tell take it off at once. A call the way-out check refuses writes none.

**A FAULT OF MINE, mended before the cure.** The red file of a5ab8924 asked that at least one Flier step in
at the end of EVERY call. That is not the game: `callFliers` (`skylord.ts` l.1131 to l.1141) calls the lesser
of the call's Fliers and the cap less the live helpers, and nothing kills a helper in the fixture, so a later
call into a full cap brings none (ENEMIES-bosses.md l.455, l.107). I found it by running the file over the
cure in the working tree, took the cure back out, mended the file, measured it red again and committed it
(7fcdf7da) before the cure. The check is moved, not dropped: every Flier that comes, comes at the points the
key told, in their order; clause 1 asks that Fliers came in the ride; clause 4 asks the first call's.

**MEASURED.**

- RED, a5ab8924, 2:02:56 to 2:02:58 AM MT, `npx vitest run tests/sim/boss/skylord-entry-marks.test.ts`, exit
  1: 4 failed, 1 passed of 5. RED, 7fcdf7da, 2:04:22 to 2:04:24 AM MT, the same command, exit 1: 4 failed, 1
  passed of 5; the first line, "the key through a call's tell, tick 400 (the bag's tell from 400 to 466):
  expected null not to be null". Clause 3 (a refused call writes no key) is green before the cure and after.
- GREEN, 47b3335b, 2:05:47 to 2:05:51 AM MT, the same command, exit 0: 5 passed of 5. `npx tsc --noEmit`
  exit 0.
- Clause 5's ride of the built Skylord, three loops, both forms: lands 1 to 4 and 6 to 8, 3 calls told, 3
  ended on the tick told, 4 Fliers came at the points told, 3 points; land 5, 0 calls told (below).
- The seat's folder on 47b3335b, alone on the machine but for reads and five mails:
  `nice -n 15 npx vitest run tests/sim/boss`, 2:06:07 to 2:11:30 AM MT, exit 0: 242 of 242 files, 4,328
  passed, 21 skipped, 11 todo (4,360), 321.66 s. The log: `/home/user/j2b-row3-boss.log` (my machine).
- Two files outside the folder that read the word, `tests/sim/contract/entry-marks.test.ts` and
  `tests/scenes/level/entry-mark.test.ts`: 6 passed of 6, 2:11:47 to 2:11:50 AM MT.
- `node tools/picks.mjs` exit 0 ("2322 picks in 495 files", one more than row 2's 2,321); `work/PICKS.md`
  taken back, not committed.

**NOT RUN.** `npm test`, `npm run build`, the replay of the stored rides, the Chromium suites. STATED by
reading, not measured: no stored ride moves (the ten are LA1.1, a giant and the Breaker; no Skylord).

**PICKS.**

1. The key stands exactly while the bag says tell and call: what the scene read from the bag. Undo: the one
   `keepEntryMarks` line of `move`.
2. Helpers that come with no tell of their own write no key (written as a PICK at `tellEntryMarks`): the
   Bombardier's, at each loop's start (l.362), and a signature's beat that brings helpers at its strike's end.
   MEASURED in clause 5: land 5 tells no call in three loops on either form, because SIGNS A's Interruptible
   Frost Breath plays in place of S3 (`skylord-la5.ts`; LA5-frostpeak-pass.md l.106 to l.109 name the cone as
   its mark and no entry mark) and its Fliers come by `Beat.helpers`. So the Matriarch's Fliers enter with no
   entry mark told, today and before this row. Whether her card owes one is the lead's and SIGNS A's to say;
   the undo is one call of `tellEntryMarks` where that beat's tell begins.
3. The key is deleted by the role, not by the frame: J's 948f885c (index.ts, clearMade, the key off at the
   fight's end) is not in this base; it joins when main is merged in. Until then the death's delete is the
   role's own (`died`), which stays right after the merge.
4. The tests' rides: the fixture kills no helper, the test moves no rider, and the way-out check is answered
   yes (clause 3 answers no). The test asks the base's `entryMarksStray(fight)` on every tick as well.

**OPEN.** `entryMarksStray(fight, tick)` (the contract's c365001c, true where `endAt <= tick`) is not in this
base; the test asks the same by hand (`endAt` ahead of the tick) and can ask the word itself after the merge.
The Warlord's part waits for J2's row 4 sha.

## J2b: ROW 2: the knives, the bolts and a ground's shots say their mouth and the way behind them (Dec 6, 2026, 1:58 AM MT)

Signed J2b, on branch `agent/boss-2b`, four commits over ea22ef444b6dadc4eced256721f02ff1454c8b08; this block
rides their child. Row 2 of the handover: the contract's T49 words `Hazard.mouth` and `Hazard.flown`
(`src/sim/contract/types.ts` l.1121 to l.1133), which no maker of the seat wrote.

**What moved.**

| Commit | Paths | What |
| --- | --- | --- |
| 92d82d48da3b8a951f7b840d10ab0f50123230c0 | `tests/sim/boss/runner-flick-mouth.test.ts`, `tests/sim/boss/marksman-shot-mouth.test.ts` (new) | RED: three clauses each |
| b73a245707e5f774b582a81e49702c62ce8f7377 | `src/sim/boss/runner.ts` (`act`, the flick's strike), `src/sim/boss/marksman.ts` (`clocks`, a live bolt) | the cure |
| 1e183930ac8dbc226b685fecf4841d2aad6ce5c6 | `tests/sim/boss/beat-travel-mouth.test.ts` (new) | RED: four clauses |
| f00cb527c9ad88d0a538b2717b0342499d73605d | `src/sim/boss/beat.ts` (`pre`, a ground's travelling mark) | the cure |

No seam, no data, no shape, no clock, no hit and no file of another seat moves. Two keys are new on a hazard
of a knife, a bolt and a ground's shot while it flies and after: a checkpoint taken while such a hazard
stands hashes them.

**The rule built, the same in all three makers.** On each tick the shot is laid live as the piece of its
line: `mouth` is the line's first point, a point of the hazard's own, written once (`??=`) and never moved;
`flown` is the line's length by the share of the strike behind this tick: nought on the release tick, the
line less the last step on the last tick. Nothing through the tell. A shot a hit has spent is laid no more
and keeps both as they stood; so does one whose strike is over.

**FILE AGAINST HANDOVER (told to J2 and the lead).** The handover named two makers, the knives and the
bolts. The file shows a third in the seat's own path: `beat.ts` lays a mark of a `Ground` sent `as: 'shot'`
(`Ground.travels`) every tick as the piece of its lane, by the same `flownPart`. Its one caller today is
SIGNS A's Wall Shatter Ricochet (`marksman-la5.ts` l.164, the two shards): STATED, by a search of
`src/sim/boss` for `travels` (the one other caller, `bombardier-la8.ts` l.185, sends a roll). I built it red
first, as a pick. MEASURED in clause 4's ride of the built Marksman (three loops, the rider rounding the
ring): land 5, 66 shards flew their whole life on the first form and 74 on the stronger; in no other land
does a ground send a shot (land 3: 3 marks of ground on each form, none sent as a shot).

**RED FIRST, MEASURED.**

| Commit | Command | Clock (MT, Dec 6) | Result |
| --- | --- | --- | --- |
| 92d82d48 | `npx vitest run tests/sim/boss/runner-flick-mouth.test.ts tests/sim/boss/marksman-shot-mouth.test.ts` | 1:42:04 to 1:42:06 AM | exit 1, 2 files failed of 2, 6 tests failed of 6 |
| 1e183930 | `npx vitest run tests/sim/boss/beat-travel-mouth.test.ts` | 1:51:22 to 1:51:24 AM | exit 1, 1 file failed of 1, 4 tests failed of 4 |

Each fails at a shot's release tick, on the first word asked: `a knife's mouth, tick 0 of the strike:
expected undefined to deeply equal { x: 6.8200488941213, …(1) }`; `a bolt's mouth, burst, tick 0 of its
strike: expected undefined to deeply equal { x: 4.6000000000000005, …(1) }`; `a shot's mouth, tick 0 of its
life: expected undefined to deeply equal { x: -0.4161468365471424, …(1) }` (in clause 3 the two rolls before
the shot of no length were read through and held; clause 4 fails at a built land's shard, `x:
-6.000000000000001`). `npx tsc --noEmit` exit 0 on both red commits.

**MEASURED, the code as built.**

| Commit | Command | Clock (MT, Dec 6) | Result |
| --- | --- | --- | --- |
| b73a2457 | the two files of 92d82d48 | 1:43:42 to 1:43:46 AM | exit 0, 2 files, 6 passed (6) |
| b73a2457 | `nice -n 15 npx vitest run tests/sim/boss` | 1:43:58 to 1:49:17 AM, 318.34 s | exit 0, 240 of 240 files; 4,319 passed, 21 skipped, 11 todo (4,351) |
| f00cb527 | the three new files | 1:52:00 to 1:52:04 AM | exit 0, 3 files, 10 passed (10) |
| f00cb527 | `npx tsc --noEmit` | before the commit, ended 1:52:00 AM | exit 0 |
| f00cb527 | `nice -n 15 npx vitest run tests/sim/boss` | 1:52:17 to 1:57:43 AM, 324.20 s | exit 0, 241 of 241 files; 4,323 passed, 21 skipped, 11 todo (4,355) |
| f00cb527 | `npx vitest run tests/sim/contract/shot-mouth-flown.test.ts tests/sim/contract/world-shot-flight.test.ts tests/scenes/level/shot-flight.test.ts` | 1:58:01 to 1:58:03 AM | exit 0, 3 files, 10 passed (10) |
| f00cb527 | `node tools/picks.mjs` | 1:57 AM | exit 0, "2321 picks in 495 files"; `work/PICKS.md` taken back by `git checkout -q` |

Row 1's folder on 7c7feaa8 was 238 files, 4,313 passed: the three new files and their ten tests are the
whole difference, and no test that stood moved. Beside each folder's run the machine did reads alone (`rg`,
`sed`, one small `python3` reading of `src/data/levels.json`); beside the first, the red and green of the
third maker were not yet begun.

**What the rides printed (MEASURED, f00cb527).** Runner, every land and form with the built signatures:
3 flicks, 9 knives flew; flown on the last tick 1.26 to 4.62 L of lines 1.35 to 4.95 L in lands 1 to 7, and
3.91 to 6.67 L of lines 4.19 to 7.15 L in land 8. Marksman, first form: 33 of 34 lines locked flew (burst,
fan) in lands 1, 2, 3, 5, 6, 7, 39 of 40 in land 4, 11 of 11 in land 8; stronger: 63 of 68 to 71 of 76
(burst, fan, wall) in lands 1 to 7, 51 of 51 in land 8; the rest were not released in the ride (still in
their tell at its end, or taken in it: which, NOT MEASURED) and say neither word, held by the watch.

**NOT RUN.** `npm test` whole (the lead's word of 1:37 AM MT: none by me); `npm run build`; `npm run replay`;
the quick list beyond `tests/sim/boss` and the three files above; J2's type probe (row 2 lays no shape and
reads none). No test lays a ground's shot live at once (pick 5).

**Which stored rides may move.** None, STATED by reading: the ten stored rides (`replays/`, `judged/`) are
all LA1.1, whose two fights are a giant and the Breaker (`src/data/levels.json`, read); no knife, bolt or
shard is laid in them. `npm run replay` NOT RUN. UNKNOWN: a hash of a ride of a Runner's or a Marksman's
level pinned in a test outside `tests/sim/boss`; the round's whole run on the readers' machines shows it.

**For the other seats (STATED by searches, not built by me).**

- The scene does not read the two words yet: `src/scenes/level/model.ts` l.2992 and l.2993 fill the item
  from its own memory (`shot-flights.ts`). The scenes' builder's to take up.
- A signature's own travelling shot laid by `addHazard` in a file of lands 2 to 8 owes both words itself;
  which of them lay one is UNKNOWN to me (not my paths). The three makers above cover every shot the roles
  and the beats lay.

**PICKS.**

1. FLOWN IS THE NEAR END: on a tick, the way from the mouth to the near end of that tick's piece, where the
   shot stood as the tick began (types.ts l.1129 to l.1131 does not say whether a tick's own step is behind
   the shot on that tick). The contract's builder, Dec 6, 1:41 AM MT: it stands; he sharpens the contract's
   words on `agent/contract-t51`. To undo: the far end, one name in each maker (`share` for `before` in
   runner.ts, `b` for `a` in marksman.ts, `is` for `was` in beat.ts) and `flownAt` in each test.
2. THE KEGS AND WHAT ROLLS SAY NEITHER: the Bombardier's kegs, the Skylord's drum, a `Ground` mark that
   travels as a roll or with no word of how. The contract's builder, the same mail: "only a hazard laid each
   tick, live and once, as the capsule piece of its line with no ground mark" owes them. To undo for a roll:
   clause 3's first half of `beat-travel-mouth.test.ts` and `shot === true` in beat.ts.
3. THE BEATS' SHOT says both whatever its ground's `once` and `mark` are: the maker does not judge what the
   scene lists as a missile (`src/scenes/level/footprint.ts`, `isShot`). Today's one caller is once and
   carries no mark. To undo: a test of `once` and `mark` beside `shot === true`.
4. `flown` is reckoned whole on each tick (length by ticks over span), not summed step by step: the same
   arithmetic as the piece laid, so the two never drift apart. A line of no length says its mouth and
   flown 0 (held for a ground's shot in clause 3; a knife or a bolt of no length is not made by any ride).
5. GROUND LAID LIVE AT ONCE (`told`, or a tell of no length) and sent as a shot is first laid as a piece
   on the tick after, a step along its lane: its mouth is written then and its flown is that step, so the
   two give the piece's near end. No line of the plan; no signature asks it today (STATED); NOT TESTED. To
   undo: `layGround` writes the mouth and nought on the tick it lays such a shot.
6. The tests' watch retires a shot once it is read spent, and rides three loops with the rider rounding the
   ring at half its radius (the Runner's: kept behind it within half the flick's reach): bounds of the tests
   alone.

## J2b: ROW 1, TESTS ALONE: a fallen block is asked of itself, its own depth and length (Dec 6, 2026, 1:36 AM MT)

Signed J2b, the second roles' builder (`/root/floor_reader_5`), on branch `agent/boss-2b`, cut from
`agent/boss-2` at f59701bc8995b754764bf52790482b3deeb6b72e (the lead's rulings of Dec 6, 1:11 and 1:24 AM MT:
one report file for the seat, each block of mine signed J2b; and of 1:37 AM MT: rows 1 to 3 are mine, J2 is
head of the seat and reads and runs each sha before it goes to the lead).

**What moved.** `tests/sim/boss/barrier-sides.test.ts` alone, in commit
7c7feaa81b3814033db606dc2b50d17e1ee76b56; this block rides its child. No source, no seam, no data, no
checkpoint and no stored ride moves. Clauses 1 to 3 stand word for word.

**Why.** Clause 2 judges the box about a block (`sidesOf`). A capsule turned off the axes keeps a broad box
however thin it is: its spine alone spans the box both ways. The weapons helper's test of the six signatures'
makers (`barrier-sides-six-signatures.test.ts`, `measuresOf`) already asks a solid of itself; the roles' two
makers did not.

**The two clauses.**

- 4, by the ride of clause 2 (every land and form with the built signatures, three loops, the rider rounding
  the ring): every barrier that says `block` has its own depth (twice its radius) and its own length (its
  spine and both round ends, by the core's `hypot`, `src/core/math.ts`) at least the same least,
  `rider_body_radius_L`; and where the kit's `drop.logL` is longer than the block is across, blocks lay,
  each a capsule, and one at least lay turned off the axes.
- 5, the judge's teeth: a thin block turned off the axes whose box clause 2's judge lets by is refused; so
  are a thin block along an axis, a block of no depth, a depth or a length that is no number, a depth without
  end and a depth a hair under the least; a round and a turned block as deep as the least are let through.

**RED FIRST, MEASURED** (Dec 6, 2026, 1:29:16 to 1:29:18 AM MT; `npx vitest run
tests/sim/boss/barrier-sides.test.ts`, exit 1, `Tests  1 failed | 4 passed (5)`), by a hand change that was
never committed (`src/sim/boss/skylord.ts`, `raiseBlock`, the capsule: its spine laid on the diagonal at its
own length, `r` cut to a 4096th; taken back by `git checkout -q src/sim/boss/skylord.ts`): clause 2 stayed
green, printing `land 2: 3 blocks, sides 0.7073509218115475 to 0.7073509218115476 L`; clause 4 failed with
`a block's own depth, land 2: expected 0.000244140625 to be greater than or equal to 0.36`. Both outputs
stand in the commit's message.

**MEASURED on 7c7feaa8, the code as built.**

| Command | Clock (MT, Dec 6) | Result |
| --- | --- | --- |
| `npx vitest run tests/sim/boss/barrier-sides.test.ts` | 1:29:51 AM, 1.18 s | exit 0, 5 passed (5) |
| `npx tsc --noEmit` | before the commit, 1:29 AM | exit 0 |
| `nice -n 15 npx vitest run tests/sim/boss` | 1:30:07 to 1:35:23 AM, 315.01 s | exit 0, 238 of 238 files; 4,313 passed, 21 skipped, 11 todo (4,345) |

The same folder on f59701bc, 1:19:39 to 1:25:13 AM MT: 238 files; 4,311 passed, 21 skipped, 11 todo (4,343).
So the two new tests are the whole difference. Beside the folder's run the machine did reads alone (`rg`,
`sed`). What clause 4 printed: in every land but 2 and 7, `3 blocks, depth 1 to 1 L, length 1 to 1 L, 0 turned
off the axes`; in land 2, on both forms, `3 blocks, depth 1 to 1 L, length 2 to 2 L, 2 turned off the axes`;
in land 7, `0 blocks` (as clause 2 prints it).

**NOT RUN.** `npm test` whole (the lead's word of 1:37 AM MT: none by me), `npm run build`, `npm run replay`,
the quick list beyond `tests/sim/boss`, the probe. `node tools/picks.mjs` ran, exit 0, and `work/PICKS.md` was
taken back by `git checkout -q`.

**PICKS.**

1. TURNED: a block lies turned where the lesser side of its box is more than its own depth by at least the
   lead's side of nothing, 1/1024 L (his row of Dec 5, 8:13 PM MT). No line of the plan says how far off the
   axes a block lies. To undo: another bound of the test; no rule reads it.
2. Clause 4 rides the ride of clause 2 again in its own test, word for word, where it could have shared one
   ride with it: clause 2 stays untouched, so the red above shows the old clause green beside the new one.
   The file's five tests take 0.5 s. To undo: one ride for both.
3. The length is asked beside the depth although a length is never less than its depth: it catches a spine
   that is no number, which the depth alone lets by (clause 5 holds it).

**WHERE THE FILE AND THE HANDOVER DIFFER** (the file is right; said to both): the handover names the core's
`length`; `src/core/math.ts` has no such name, its word is `hypot`, and the clause reads that.

**THE LEAD'S QUESTION OF 10:05 PM MT, Dec 5, FOR THE SEAT'S TESTS** (does any lay a view of 1.00 by a typed
number, or read the side the knight faces to know where a forward weapon strikes). MEASURED by `rg` over the
seat's 52 test files (J2's rule by name, his mail of 1:28 AM MT), on 7c7feaa8: NO to both. `state.view`,
`zoom`, `field_zoom`: 0 hits in the 52. Of the knight the 52 read `pos`, `x`, `y`, `hp`, `maxHp`, `inputs` and
`prev` alone; `.facing` is read in `warlord-standard-facing.test.ts` alone, of the Warlord and of his standard.
Five of the 52 ride the real loop by `createSim` and so take whatever view and facing it lays:
`bombardier-run.test.ts` (it lays `frost_horn` into the build and counts the slows), `warlord-ride.ts`,
`runner-gap-hunt.test.ts`, `runner-lock-sweep.test.ts`, `warlord-stored-rides.test.ts`. Whether their counts
move on a main with a new start view or a new facing is UNKNOWN until they are run on it.

## FOR T50, IN HAND, NOT HANDED IN: the fallen block says `block`, the wall says `bramble`, `shattered` at a crash (Dec 5, 2026, 4:25 PM MT)

Children of 0b531dd7 (taken for T49) on agent/boss-2. NOT a hand-in: by the lead's word of 4:18 PM MT the
one sha comes when T49's main is merged into it, with a whole run alone and `npm run replay`.

**THE FOOT.** 526257b4, a merge of the rides' T49 head a3db69459291116aadddeae0b67a30c84bdf87d4 (it holds the
contract's T49 words; main c2535c66 holds none of them). The lead's yes of 4:18 PM MT. tsc 0 after it.

**THE SKYLORD'S FALLEN BLOCK SAYS `block` (the lead's ask of 4:11 PM MT, on the capture builder's finding at
LA1.4; the pattern of the lords' LORD 47).** The raise is mine: skylord.ts `raiseBlock`.
- MEND 99a5540095f857dd1f1e29170588d9fa9e6088cb: the ask of the raise carries `what: 'block'` (a block laid
  again by `holdBlock` says it again). `keepBlocks` says the contract's `shattered` at field.lower where the
  block shattered (types.ts BARRIER_ENDS names this very case, a dive that ends against the block).
- TWO PICKS, marked in keepBlocks with their plan lines: a block a weapon broke (LA6 l.107) is told as
  shattered too; a block whose time is over or that its signature took is told as `lowered`, since the role
  takes it off in its own step (loop/sim.ts l.375) before the field's step would tell it spent (l.398).
- RED FIRST 03d0d26e, tests/sim/boss/skylord-block-what.test.ts (new, six clauses): MEASURED 5 failed, 1
  passed. After: 6 of 6; tests/sim/boss/skylord*: 16 files, 344 passed, 1 todo, 0 failed; tsc 0.
- A FACT FOR A READER OF barrierEnded, STATED: a block a Swoop's lane ends at is taken off and raised again
  to the dive's end (`holdBlock`: the field alone writes a barrier and has no call that moves an `until`).
  The first barrier's end is told `lowered` with the word while the block still lies, and the new barrier
  has a new id and a new `from`. The block's own tale stands in the bag (SkylordOwn.blocks and `gone`).

**THE RUNNER'S WALL SAYS `bramble` (not asked by the lead's mail; the contract's list names it and "each
maker its what"; built as a pick of small cost).** The raise is mine: runner.ts `raiseWall`.
- MEND 97ef27f65fb36ba355638979c43934f568f433ed: the ask of each disc's raise carries the word.
  `RunnerSeams.spill`'s answer may name it (`what?`, new, optional; the bag's solids keep it). ONE PICK,
  marked at `WALL_WHAT`: a wall whose signature names none is a bramble (the one signature that fills the
  seam today is the Bramble Cutoff, runner-la2.ts, which is SIGNS A's and is not touched).
- RED FIRST 299ff560, tests/sim/boss/runner-wall-what.test.ts (new, four clauses):
  MEASURED 3 failed, 1 passed. After: 4 of 4; tests/sim/boss/runner*: 19 files, 462 passed, 2 todo.

**WHICH STORED RIDES MOVE: NONE, by the tests' last clauses** (the lords' clause 6 pattern): no file of
replays/ or judged/ starts in a level whose fights hold a Skylord or a Runner (all ten start in LA1.1).
The word is state (Barrier.what). MEASURED by the replay at the hand-in, not yet.

**NOT DONE, NOT RUN.** No whole run, no quick list, no build, no replay on these children. Hazard.mouth
and flown for my roles' shots and BossFight.entryMarks for a role's call: not asked, not built.

**SLIPS OF MINE, said.** My mail to the lead on the Great Barrel was stamped 4:21 PM MT without a read of
the clock in that step; the clock stood at 4:17 to 4:18 PM.

## J2: T51 ROW 4, THE STANDARD SAYS HOW IT STANDS (`Enemy.stand`); the paused run on f59701bc; the seat's two hands (Dec 6, 2026, 4:10 AM MT)

WHERE THIS BLOCK STANDS. It is the newest block of J2 and stands below the T50 block and not at the top:
J2b's blocks of the same night are laid at the top on agent/boss-2b, and a block of mine laid in the same
place on this branch would meet his in the lead's merge. Signed J2 throughout.

### 1. Row 4: what was built

The sha: the child of 6cf9121f2e2ee0c48e6678d5c072fec5eacbd374 that holds this block, on agent/boss-2 (the full sha is in the mail; the code is 6cf9121f's). Its base: origin main 06f459f6 (T50 landed, 3:28
AM MT) joined to agent/contract-t51 c0122670 (the contract builder's own merge of that main; it holds
`Enemy.stand`, `PartStand`, `partStandStrays`). agent/boss-2 was moved forward to c0122670 with no merge
commit of mine (a fast-forward), then two commits: 54c13287 the red test alone, 6cf9121f the cure.

Paths: src/sim/boss/warlord.ts; tests/sim/boss/warlord-standard-stand.test.ts (new); this file.

The word, written by the role beside the part's `facing` (warlord.ts, `sayStand`, called in `tend`):

| the bag says | `how` | `since` | `until` |
| --- | --- | --- | --- |
| `toppled` | 'lie' | the tick it toppled (a hit's own tick: `tend` writes it in the hit) | none on the run to it (`toBanner`); through the heave (`raise`) the bag's `until`, the tick the heave ends |
| `planted`, not toppled | 'planted' | the tick it came to stand planted | none |
| neither | 'held' | the tick he took it up (the Roar, the Muster Line) | none |

THE CONTRACT'S PICK FITS MY STEPS, MEASURED (clause 3): the role's step of the tick `until` ends the heave
(`next`, case 'raise', sets `toppled` false) before `tend` writes the word, so the state of the tick
`until` is the first that holds it 'planted', with `since` that tick. No order was mailed to the contract
builder: none was needed.

A FREEZE IN THE HEAVE. role.ts `held` holds the heave (it is no tell and no strike) and moves the bag's
`until` a tick on. `tend` is called on a held tick too (it stands outside `stepBody`), so the word's `until`
moves with it. MEASURED (clause 4): frozen for longer than the heave had left, `until` was ahead of the
state's tick on every tick and `partStandStrays` stayed false.

A BODY THAT LEAVES THE FIELD (the Warlord died; the signature gives the standard up; another module removed
the body): it keeps the word it had and loses its `until` (`standLeft`), so a faded part still in the state
at the old `until` is no stray. MEASURED (clause 5) for the death in the heave. A Rise again while it lies
plants it on that tick (`rest` calls `tend`): MEASURED (clause 5).

PICK (game-plan/boss-cards/LA1-borderland-keep.md l.149 names the heave alone as the time it lies before it
"stands again"; the contract's "Absent while its boss runs to it ... given through the heave"): a standard
a signature's stagger laid down (WarlordSeams.staggers, `toppled`) lies with NO `until`: no heave raises it,
it stands again where the stand ends. To undo: the stand's end is told there. Where a wrong pick costs
little: a reader with no `until` shows it lying, which it is.

No key on a part whose maker says nothing: the clapper (the same file's other part) says no word. A Warlord
with no standard as a body says the word on no body (clause 6).

### 2. Row 4: what was run (MEASURED unless marked)

- Red before the cure, 3:42 AM: tests/sim/boss/warlord-standard-stand.test.ts 6 failed of 6 ("expected
  undefined to deeply equal { how: 'planted', since: 1 }").
- Green after it: 6 of 6. No mutation was run beyond the red.
- The Warlord's files and the contract's two (tests/sim/boss/warlord*, tests/sim/contract/part-stand.test.ts,
  world-part-stand.test.ts), 3:44:40 to 3:44:58 AM: 20 files, 404 passed, 8 skipped, 3 todo.
- The quick list, alone: tests/sim/boss, tests/sim/weapons, tests/engine-math.test.ts, tests/no-clock.test.ts, tests/sound,
  tests/sim/contract/part-stand.test.ts, world-part-stand.test.ts, tests/sim/integration/bed-riders.test.ts, on 6cf9121f,
  3:45:21 to 4:08:58 AM: EXIT 0, 362 files of 362, 7,324 passed, 22 skipped, 11 todo, 1,414.01 s. Nothing ran
  beside it on this machine but a log read each minute and the writing of this block.
- tsc: exit 0, no error line (after the quick list). Build: npm run build EXIT 0 at 4:09:31 AM.
- NOT RUN: npm test whole (the lead's rule of 3:36 AM MT: no owner runs it for T51), the replay on this sha,
  Chromium, the page check.
- THE STORED RIDES DO NOT MOVE, MEASURED after the hand-in: replay on eb0af9a3, 4:10:37 to 4:45:06 AM, alone
  (beside it only log reads, one fetch of agent/boss-2b and a merge-tree at 4:12 AM): EXIT 0, 10 of 10
  replays equal at every checkpoint and at the end, at 30, 60, 120.
  A WRONG LINE OF MINE: this block as handed in (eb0af9a3) and my hand-in mail STATED that the eight rides
  that clear would end on another hash. They do not. MEASURED by reading src/data/levels.json: land 1,
  level 1 fights the Giant Boar Raider and the Siege-Breaker Ogre and no Warlord, so none of the ten rides
  holds a standard's body. Told to the lead at 4:41 and 4:46 AM. A ride that does hold a Warchief's
  standard ends on another hash; which stored rides outside replays/ and judged/ those are is UNKNOWN to me.
- Free disk at the hand-in: 4.7G free of 25G.

### 3. The paused run on f59701bc (the lead's rulings of 1:37 and 2:47 AM MT)

It is NOT the seat's whole run: the machine stood frozen from about 8:54 PM Dec 5 to 1:27 AM Dec 6, and
after the wake my review runs of J2b's shas ran beside it in a second tree. MEASURED, from its log:
started 8:18:51 PM Dec 5, ended 2:09:47 AM Dec 6, EXIT 1, 21,038 s by vitest's count. Test Files 4 failed,
1,451 passed (1,455). Tests 2 failed, 23,484 passed, 8 expected fail, 123 skipped, 15 todo (23,632).

The reds, every one a time limit, none in tests/sim/boss:

| file | what | limit |
| --- | --- | --- |
| tests/capture/rates.test.ts | beforeAll timed out, then afterAll on an undefined `rules` | 10,000 ms |
| tests/sim/integration/run-wide.test.ts | a hook timed out | 600,000 ms |
| tests/sim/weapons/censer.real.test.ts | "the ride" | 240,000 ms |
| tests/sim/weapons/cinder_hatchets.real.test.ts | "its replay" | 240,000 ms |

Build after it: EXIT 0 at 2:10:21 AM. Replay after it, 2:10:21 to 2:45:30 AM: EXIT 0, 10 of 10 equal.
The four red files run again ALONE, MEASURED 4:45:20 to 4:47:41 AM on eb0af9a3 (the landed main with
row 4, not f59701bc itself): EXIT 0, 4 files of 4, 29 passed, 4 skipped (33), 137.62 s. Both times:

| file | in the paused run | alone |
| --- | --- | --- |
| tests/capture/rates.test.ts | beforeAll over 10,000 ms | the file 3,147 ms |
| tests/sim/integration/run-wide.test.ts | a hook over 600,000 ms | the file 135,854 ms |
| tests/sim/weapons/censer.real.test.ts, "the ride" (rank 1) | over 240,000 ms | 23,272 ms |
| tests/sim/weapons/cinder_hatchets.real.test.ts, "its replay" (rank 1) | over 240,000 ms | 23,936 ms |

None is a fault alone: the reds were the paused, shared machine's.

### 4. Slips of mine, said plainly

- THE DISK. The review tree I made at 1:37 AM first checked out assets-src, and the disk stood at 2.2 GB
  free from about 1:39 to 1:43 AM beside the paused run, under the lead's 3 GB. Cured by a sparse tree
  (about 290 MB). No "No space left" line in the run's log (count 0).
- A STAMP. My mail to J2b of this morning says "3:46 AM" over a clock read of 3:45:21.
- Two older stamp slips of Dec 5 (the 4:21 PM mail; a try "at your mail" that was made just before it)
  are STATED from my notes; I cannot show them from a log.
- A replay stopped by my own hand: the one on e11ec351 at 6 of 10 PASS when J2b's head moved; it is no
  result.

### 5. The seat's two hands, and what I read and ran of J2b's

The lead's rulings: 1:11 AM (the rows go to J2b, branch agent/boss-2b from f59701bc), 1:24 AM (one report
file, his blocks signed J2b), 1:37 AM (J2b keeps rows 1 to 3; J2 is head of the seat, reads and runs every
sha of his, and takes row 4; warlord.ts has one writer at a time).

| his sha | what | MEASURED by J2 |
| --- | --- | --- |
| ea22ef44 | row 1, barrier-sides clauses 4 and 5 | 5 of 5; red by my hand change (clause 4, 0.000244140625 against the least side); tsc 0 |
| 3bda2e3b | row 2, mouth and flown | 4 files 14 of 14; red again 10 failed of 10 with the three src files set back; tsc 0 |
| db05b3a7 | row 3, the Skylord's part | 3 files 11 of 11; red again 4 failed, 1 passed of 5; tsc 0 |
| e11ec351 | a beat tells its helpers' entry marks | 2 files 11 of 11; red again 5 failed, 1 passed of 6; tsc 0 |
| 9d7d8858 | ground laid live at once; the watch owes a beat its key | 3 files 16 of 16; clause 5 red with beat.ts set back; tsc 0; replay 3:07:53 to 3:43:21 AM EXIT 0, 10 of 10 equal |
| 8e10a27b | main 06f459f6 merged; a comment; two test lines | 6 files 27 of 27; tsc 0; the diff read |

The replay on 9d7d8858 was not alone from 3:38 AM: a fetch, a checkout and one small test file ran in my
other tree. NOT RUN by me on any sha of his: npm test, the build, the folder, the quick list (he ran the
folder and names his own counts in his blocks).

By reading: `held` holds nothing in a beat's tell or strike, so a beat's key keeps true ticks; no built
signature lays travelling ground live at once (marksman-la5 and bombardier-la8 have a tell read by name;
the two grounds with `told: true` do not travel).

The Warlord's entry marks (the rest of row 3) are J2b's, cut over what lands of row 4: for T52.

## FOR T49, ONE sha: main c2535c66 joined; the gates from the lock; the fuse; the pose word; the whole run as it is (Dec 5, 2026, 3:40 PM MT)

THE HAND-IN is the sha of the commit that carries this section (a report alone over
e1320166dae3f690eb8a0d02748f4e3b85562f73, which every run below was measured on). It holds main
c2535c667522c30a533a7c697ab913909764f26d (T48 landed) by the merge 3574f4d877a938cbeb64dbc0625971351571d276.
The section below this one (11:49 AM MT) is of the same hand-in: the standard's side (a9ea851e) and the
round block's footprint (b0e28ff1).

**THE MERGE.** 3574f4d8, 1:19 PM MT. A first try with GIT_NO_LAZY_FETCH=1 failed for a missing blob and was
made again without the flag, nothing running beside it. No conflict.

**A RUNNER'S TWO GATES STAND IN THE RING FROM THE LOCK ON (the floors builder's row, by the lead, 1:19 PM MT:
no gate through the whole rise of the wall on LA1.6, two at +60 steps).** It was mine.
- CAUSE: `sayFight` (runner.ts) wrote `ring.gates` and was called from `move` alone; the frame plays no loop
  through the entry, so the gates came with the first tick of the loop.
- MEND c574de767cee60f6bf44e2e4667c2e157f04e316: `sayGates(fight, gate)` cut out of `sayFight`; `begin`
  (called by the frame on the lock's tick) calls `sayGates(fight, null)`. `fight.escapeLeft` is NOT moved:
  the lead's word of 2:30 PM MT, the escape bar does not stand full from the lock.
- RED FIRST 21bfe1a8, tests/sim/boss/runner-gates-from-lock.test.ts (new; the boss's own module; the first
  Runner fight of each of the eight lands): MEASURED 8 failed, 1 passed. After: 9 of 9;
  tests/sim/boss/runner*: 18 files, 452 passed, 2 todo.
- State moves from the lock's tick of a Runner's fight. The stored rides are LA1.1 (a Giant, the Breaker):
  none moves, MEASURED by the replay below.

**THE GREAT BARREL'S LANDING RING CARRIES THE PRINTED WORD `fuse` (the lead's ruling of 11:02 AM MT; the word
stands in DANGER_MARK_KINDS on main by the contract's 461e781b).**
- MEND e5a1ca30dd64d587581f2c3a774b9b108b4bd717, bombardier.ts `lock`: a ring laid for the attack `barrel`
  carries `mark: { kind: 'fuse', shape: the ring's circle, from: the lock's tick }` and `tellAt`. One PICK,
  marked in the file with its plan line: the signature's rings of the barrel carry it too.
- RED FIRST be0cc9b4, three tests in tests/sim/boss/bombardier.test.ts (Bo4): MEASURED 2 failed, 66 passed
  of 68. After: tests/sim/boss/bombardier* with tests/scenes/level and tests/world/marks: 166 files, 2,226
  passed, 0 failed. The scene builder was told at 1:37 PM MT.

**THE POSE WORD OF THREE STRETCHES OF A RUNNER (the giants painter's ask; the boss builder's YES of 1:20 PM MT).**
- e1320166, role.ts: `LoopOwn.pose?: string` (in THE SEAMS' LIST's sense, a word of the bag, JSON-safe).
  runner.ts: `gored` through the opening that follows a gore's strike, `shied` through a shy, `spilled`
  through the rest that follows the Caltrop Spill; deleted when its phase ends. One PICK, marked: those very
  stretches and no other.
- RED FIRST c6fd36af, six tests at the end of tests/sim/boss/runner.test.ts: MEASURED 4 failed, 75 passed,
  1 todo of 80. After: runner* with pose.test.ts: 19 files, 468 passed, 2 todo.
- NOT MINE, NOT BUILT: the frame's one line, `fight.pose = bag.pose ?? bag.phase` in showFight
  (src/sim/boss/index.ts), the boss builder's; he writes it red first on this sha. Until then no reader sees
  the word.

**THE KNIFE FLICK (the lead's two questions of 12:27 PM MT; his rulings of 12:39 and 2:30 PM MT).**
- THE BREADTH is as the plan asks, closed: hurt 0.25 L (ENEMIES-bosses.md l.568), painted wider by
  mark_paint_outset_L each side. MEASURED on the lead's still: ring radius 588.6 px, 65.4 px to the L, the
  band 75.7 px, 1.16 L.
- THE BOAR RUNS ON THROUGH THE FLICK: now a PICK of the lead (12:39 PM MT), marked in `startFlick`'s comment
  in e1320166. My cure (the boar holds through tell and strike) was NOT taken and is not built.
- A KNIFE FLIES ITS LANE IN 15 STEPS whatever its length (the strike's time at the engine's rate): the rule
  today by the lead. THE PLAN NAMES NO SPEED FOR A SHOT, only the time: game-plan/ENEMIES-bosses.md l.156,
  "a shot covers its whole line in the card's strike time", and l.570, "Strike, 0.25 s: the knives fly."
- THE LEG FROM THE FOX'S HAND TO THE LOCKED ROOT (2.9 to 3.7 L behind him by the release, STATED from the
  run speed and the card's times; no test holds the figure): drawn by the effects painter, way (a). His
  four questions were answered at about 2:43 PM MT: the lanes in fight.own.runner.knives, root x0,y0, read
  while the attack is `flick`; the release is the hazards' liveAt; the rules hold no word of the hand's
  point and no breadth for the leg.

**MEASURED on e1320166, nothing else on the machine but as said.**
- THE WHOLE `npm test`, niced 15, 1:36:44 to 2:48:40 PM MT, EXIT 1: Test Files 4 failed, 1,372 passed
  (1,376); Tests 4 failed, 22,382 passed, 6 expected fail, 101 skipped, 15 todo (22,508); 4,305.54 s.
  plan-values --check and tsc --noEmit passed before it (0 errors). Beside it by my record: mails, and at
  2:47 PM MT two small reads (a grep of the log, `ps` and `uptime`).
- THE FOUR REDS ARE TIME LIMITS, none in a folder of mine; each file ran again ALONE, niced 15, one at a
  time, 3:28:36 to 3:32:20 PM MT, and each was green:

  | test | limit | in the whole run | alone | the file alone |
  |---|---|---|---|---|
  | tests/app/card-fit.test.ts, "computer at 1.5: every weapon and relic at every rank, in every place of every moment" | 240,000 ms | 249,919 ms | 1,268 ms | 29 of 29 |
  | tests/app/road-walk.test.ts, "phoneUpright, nothing earned: every live control ..." | 120,000 ms | 253,094 ms | 4,716 ms | 16 of 16 |
  | tests/sound/count.test.ts, "the rider who steers every tick: no cue fires ..." | 300,000 ms | 329,316 ms | 74,766 ms | 14 of 14 |
  | tests/app/save/hiding.test.ts, "(e) a taking cut after each of its writes in turn ..." | 240,000 ms | 251,590 ms | 3,375 ms | 40 of 40 |

  Each took between 248 and 255 s more than alone (248.7, 248.4, 254.6, 248.2 s). STATED, my reading: one
  halt of the machine of about 248 s met the four files that were open then. Its cause is UNKNOWN; the load
  read 1.62, 3.06, 5.11 at 2:47 PM MT with nothing of mine beside the run, and the run took 72 minutes
  where the ones before took about 63. NOT RUN: a second whole run (my pick; the lead's to overrule).
- `npm run build`, niced 15, ended 2:49:03 PM MT: EXIT 0.
- `npm run replay`, niced 15, 2:49:04 to 3:28:28 PM MT, EXIT 0: PASS, 10 of 10 replays equal at every
  checkpoint and at the end, and at 30, 60 and 120 pictures a second. No stored ride moved.
- Picks: 2,217 in 469 files by tools/picks.mjs (work/PICKS.md put back); 149 lines of it name my files
  (role.ts 10, beat.ts 4, bombardier.ts 30, marksman.ts 11, runner.ts 30, warlord.ts 22, skylord.ts 23, the
  role files of land 1 19).
- tests/sound/owed.json by the sound's own tool: 4 of 4, the file NOT moved.
- The probe (never committed): 7 errors, none in src/sim/boss.
- Free disk 6.5 G of 25 G at 3:39 PM MT.

**NOT DONE.**
- The frame's one line for the pose (the boss builder's).
- The contract's words of T49 (Barrier.what `block` and `bramble`, `shattered`, Hazard.mouth and flown,
  BossFight.entryMarks): they wait for the contract builder's one sha on main; origin/agent/contract-t49 is
  no hand-in and nothing here is built on it.
- NOT RUN on this sha: the quick list by itself (the whole run holds its files), the played check, any film.

**SLIPS OF MINE, said.** The mail to the effects painter stamped 12:33 PM MT was stamped without a read of
the clock (it stood near 12:31). The mails of 1:37 PM MT said the clock was read; the reading was 1:36:44.
The replay holds 10 rides, where my notes said nine.

## FOR T49, IN HAND, NOT HANDED IN: the standard's way; the round block's footprint; asks that wait (Dec 5, 2026, 11:49 AM MT)

Children of 1b78035d (taken for T48) on agent/boss-2. NOT a hand-in: no whole run yet; the one sha comes after
T48's main is joined, with the fuse of the Great Barrel (the lead's ruling of 11:02 AM MT) and one whole run
and `npm run replay` for all of it.

**THE STANDARD KEEPS THE SIDE IT HAD WHEN IT WAS PLANTED (the giants painter's ask of 11:15 AM MT; the lead's
YES of 11:09 AM MT as the painter says it: I hold no mail of the lead's on it, built as a pick of small cost).**
- src/sim/boss/warlord.ts, `tend`: the standard part's `facing` (Enemy.facing, E4) is written on the tick it
  comes to stand planted: the Warlord's own `facing` where told, else the side the rider stands on from him
  (his aim where the two are one place). Held on every other tick, in his hands and lying toppled too. One
  word in the part's own bag, `stands`. No rule reads either; no number typed.
- ONE PICK beyond the ask's line (it names the tick the body is made; the body lives on through the Roar,
  the Muster Line and a topple): the side is taken EACH time it comes to stand planted (the body made, a
  planting after it was held up, standing again after it lay). Told to the painter, 11:19 AM MT.
- RED FIRST: 225b27a9, tests/sim/boss/warlord-standard-facing.test.ts (new), MEASURED 6
  failed of 6. MEND a9ea851e: 6 of 6; tests/sim/boss/warlord*: 17 files, 384 passed, 0 failed. A fault of the
  test's own mended with it and said in the commit: two sign checks asked a sine at a half turn to be nought.
- MEASURED, the quick list on a9ea851e, 11:19:01 to 11:44:38 AM MT, exit 0: 327 files, 6,633 passed, 0
  failed, 22 skipped, 11 todo.
- It is state (a body's facing and bag): a stored ride that meets a Warlord with a standard moves. The nine
  are LA1.1 (a Giant, the Breaker): none, by reading; MEASURED by the replay at the hand-in.

**THE ROUND BLOCK'S FOOTPRINT (the scene builder's ask of 11:39 AM MT).**
- src/sim/boss/skylord.ts: the bag of a Block Drop's hazard holds `footprint` for every block, the very
  shape of the block that then lies (`blockShape`): the circle for a round one, the capsule for a long one
  as before.
- ONE EXPECTATION CHANGED, by the ask: tests/sim/boss/skylord-log.test.ts asked the bag of a round block's
  ring to be `{}`; it now asks the circle, and that the block that then lies has that very shape.
- RED FIRST: 0440e19f, MEASURED 1 failed, 6 passed of 7. MEND b0e28ff1: tests/sim/boss/
  skylord*, tests/scenes/level, tests/world/marks: 141 files, 2,014 passed, 0 failed, 1 todo.
- It is state (a hazard's bag): a stored ride that meets a Block Drop moves; none of the nine, by reading.
- TOLD: the scene builder, 11:49 AM MT.

**THE LEAD'S QUESTION OF 11:19 AM MT (a hazard of effect none that is live on main today and that the
Warlord of land 8 must still see): I know none; silence was my yes.** By reading main 1fe21cdc, STATED: the
enemies' makers of an `effect: 'none'` hazard (banner.ts l.254, summoner.ts l.165, sapper.ts l.218,
landrule.ts l.214) lay it with `liveAt` equal to `endAt`, and enemies/index.ts l.2175 to l.2176 turns it
live and spent in the same pass, before the boss's step; skirmisher.ts l.79, glamour.ts l.550 and
landrule.ts l.393 lay it with `liveAt` never. The Briar Snag (landrule.ts l.288) is `slow`, which still
holds the side. lords/frame.ts l.354 is a lord's fight.

**ASKS THAT WAIT.**
- The Fox Plunder-Rider's three words (the giants painter, 11:41 AM MT): `gored`, `shied`, `spilled` as the
  word the scene reads (fight.pose). fight.pose is written in the boss builder's file (index.ts showFight
  l.3656, `fight.pose = bag.phase`). MY PICK: LoopOwn gains `pose?: string` (role.ts), runner.ts writes and
  clears it; ONE line of the boss builder's, `bag.pose ?? bag.phase`. Asked of him 11:50 AM MT; NOT built.
- The contract's T49 words (agent/contract-t49 727df096, not a hand-in yet): mine to write when it is on
  main, each red first: Barrier.what 'block' (skylord.ts) and 'bramble' (runner.ts; my word in the place of
  'caltrops', taken), Hazard.mouth and flown of my roles' shots, BossFight.entryMarks of the Warlord's and
  the Skylord's calls.
- The fuse (Hazard.mark.kind 'fuse' on the Great Barrel's Landing ring): after 461e781b is on main.

## THE ROLLING KEG'S TWO FACTS; inLiveMark skips a harmless hazard; the checkpoint reading; ONE sha on T47's main, for T48 (Dec 5, 2026, 11:01 AM MT)

Branch agent/boss-2. THE CODE'S SHA: 9123f012656e98cb8a70bee90eda8abe5e2826a7; the hand-in is the commit of
this report over it (words of work/reports alone). It holds main 1fe21cdc332245c9fd7e1812825e96689e230025
(T47 landed) by the merge 2e3d46d5. Against that main it moves seven files: src/sim/boss/bombardier.ts,
role.ts (words), warlord-la8.ts; tests/sim/boss/bombardier-roll-place.test.ts and
warlord-la8-live-mark.test.ts (new), lands-moments.test.ts; this report.

**MEASURED on 9123f012, the whole run ALONE (nothing beside it on this machine), nice 15.**
- `npm test`, 9:56:00 to 10:59:04 AM MT, exit 0: 1,288 files, 1,288 passed, 0 failed; 21,194 tests: 21,083
  passed, 0 failed, 6 expected fail, 90 skipped, 15 todo. tsc --noEmit inside it and alone before it: 0 errors.
  Against the lead's figure for main (1,286 files, 21,180 tests): two files more (mine), 15 tests more, one
  todo less (below).
- `npm run build`, after it, alone: exit 0, ended 10:59:21 AM MT; dist 3,683 files.
- The disk's two minutes at nought (10:08 to 10:10 AM MT, the lead's mail of 10:14 AM MT) fell inside this
  run: it shows no red, no ENOSPC and no "No space" (rg on the log: none).
- After it: picks 2,111 in 448 files (work/PICKS.md put back); the sound's owed tool (SOUND_OWED_WRITE=1): 4
  passed of 4 and tests/sound/owed.json NOT moved (git status clean: this rev builds no sender); the probe
  (never committed): 7 errors, none in src/sim/boss; the trailer once on each of my seven commits.
- Free disk at the hand-in: 7.6G of 25 G.
- THROWN AWAY: a quick list on 9aa2ac68 (before the merge), begun 9:37:21 AM MT, killed by me at 9:54:30 AM MT
  when main landed (the tree was to move under it); 305 files had passed and none had failed.
- NOT RUN: `npm run replay` on this sha (the nine stored rides are all LA1.1, a Giant and the Breaker: no
  Bombardier, no Hierarch, so by reading none moves; UNKNOWN by a run); the riders' table; the captures; the
  played check; the whole gate. The quick list was not run apart: the whole run holds its files.

**TWO SMALL THINGS MORE in 9123f012.**
- src/sim/boss/role.ts, PART_FORM's comment (words only): a part that is a thing is a hard body for the
  weapons and is NOT big since the lead's ruling of 3:53 AM MT (O1229; src/sim/weapons/frame.ts `isBig`,
  `hardBody`, `thing`, on main since T47). The old words said it was big.
- tests/sim/boss/lands-moments.test.ts: the todo "the frame calls a role's `entry` on every tick of the
  entry" is met on main (the boss builder's 2cd8a1a0; tests/sim/boss/entry-call.test.ts holds it on the real
  loop with a moment of an entry key said through the frame) and is now a comment. No check taken away: a
  todo held nothing. MEASURED: that file 40 passed, 0 failed, 1 todo.

**A CORRECTION of the section below.** The quick list on 7425e608 was still running when that section was
written. It ended green at 7:01:25 AM MT: MEASURED 318 files, 6,470 passed, 0 failed, 11 skipped, 12 todo of
6,493.

**THE REPLAY ON T47's HEAD (the lead's ask of 8:36 and 8:47 AM MT).** MEASURED: `nice -n 15 npm run replay`
on e540cad43e974fe3707873db992d507f640df081 (tree 95ec2ed75f66872c2250c07b6f375c576c431ebf), alone,
8:48:03 to 9:26:52 AM MT: PASS 9 of 9, exit 0.

**THE CHECKPOINT READING (asked before the build, the lead's word of 8:49 AM MT). By reading, STATED.**
- A checkpoint DOES read fight.own. `hashState` (src/sim/contract/hash.ts l.158 to l.167) walks every key of
  the state but the ones left out; src/sim/contract/README.md l.137: "covers the whole state but `log`".
  `state.boss` is the fight (src/sim/contract/types.ts l.1671, `boss: BossFight | null`), and `own` is in it.
  Checkpoints are made by `ctx.checkpoint`: src/sim/loop/sim.ts l.397 ('livePlay', by the clock) and l.128,
  l.213 to l.325 (end, pause, background, before a chest or a hand); src/sim/boss/index.ts l.3691
  ('bossWarning'), l.3311 and l.3331 ('bossDeath'), l.3186 ('runnerExit').
- So: with `heading`, `fx`, `fy` in the bag from the fight's first tick, EVERY checkpoint taken inside a
  Bombardier's fight hashes otherwise than one recorded before this rev, whether a keg rolls or not.
- The recorded rides of the repo (`git ls-tree -r origin/main`, replays/ and judged/): replays/
  la1-1-all-seed-0, la1-1-none-seed-0, la1-1-none-seed-3; judged/ la1-1-none-seed-20261202 (ipad,
  phone-sideways, phone-upright, wide), la1-1-none-seed-20261203-phone-upright, la1-1-none-seed-20261205-wide.
  All nine are LA1.1: its fights are a Giant and the Breaker (ENEMIES-bosses.md l.910 to l.921 and
  src/data/levels.json; the Bombardier's first is L3). NONE meets a Fuse Roll or a Bombardier.
- The riders' table (bots/out/levels.md, bots/out/LA1.1.md): `rg -ci hash` on both is 0. It holds ends,
  ticks and counts and no state hash; no rule reads the three fields, so no count of it moves.
- No test types a state hash of a Bombardier's ride (`rg` for a quoted hex of 16 or more in tests/: none in
  tests/sim). One test holds the whole KIT's roll by toEqual (tests/sim/boss/bombardier.test.ts l.192,
  `k.roll`, the kit and not the bag): it does not move. MEASURED: tests/sim/boss/bombardier*, 13 files, 297
  passed, 0 failed.
- MEASURED by the whole run above: no test outside tests/sim/boss reddens with the three fields in the bag.

**THE ROLLING KEG'S TWO FACTS (the lead's ruling of 8:49 AM MT on the scene builder's ask).**
- src/sim/boss/bombardier.ts, the bag `fight.own.bombardier.roll` gains `heading`, `fx`, `fy` (its words at
  l.363 to l.376). `heading`: the lane's way, an angle, written ONCE at the lock (`startRoll`); it is the
  lane's and not `aim`, the body's facing, where a signature throws from another place. `fx`, `fy`: the point
  of the keg's FRONT edge (ENEMIES-bosses.md l.155): the lane's start while the keg waits, then written on
  each live tick in `clocks` from the same sum that places the band that hurts; the lane's end on the last
  live tick. Once the keg is spent or cleared (`id` -1) the three stand as last written.
- No rule reads them, no rule moved, no number typed. ONE PICK (l.155): the point is the front, the painter
  sets his picture's middle back by his own drawn radius.
- RED FIRST: 09f587dc, tests/sim/boss/bombardier-roll-place.test.ts, MEASURED 7 failed of 7. MEND: 6fde56c8,
  MEASURED 7 passed of 7. The seven: the lock and the tell; each live tick against the front rim of the
  hazard that hurts; a lane the ring wall cuts short; a signature's throwing place; a waiting keg cleared by a
  stagger; a rolling keg that rolls on through a stagger (l.160); a keg a Rise again spends (LR34).
- NOT a case: a keg stopped by a prop. A prop stops no keg (bombardier.ts l.31 to l.32; LR71, role.ts
  toFirstWall): the lane ends at the first wall and at no prop. A stun clears only a waiting keg.
- TOLD: the scene builder, the three names, 9:34 AM MT, at 6fde56c8.

**inLiveMark SKIPS A HAZARD WHOSE EFFECT IS none (the lead's ruling of 9:09 AM MT; LA8-dawnreach-terrace.md
l.173; src/sim/contract/types.ts l.1002 to l.1003).**
- WHAT I CHANGED IN A FILE THAT WAS SIGNS B's (taken for this one child on the lead's word of 9:29 AM MT;
  his YES of 9:31 AM MT; he takes the file back as it now stands): src/sim/boss/warlord-la8.ts, the function
  `inLiveMark`, now at l.225 to l.235: its one line of rule gains `h.effect !== 'none'` (l.234) and its comment says
  why. Nothing else of that file moved. A slow patch and a solid's ground go on holding the side.
- RED FIRST: a67d0041, tests/sim/boss/warlord-la8-live-mark.test.ts (mine, new), MEASURED 2
  failed and 6 passed of 8: the harmless ring held the side at a call and at a chime. MEND: cfbca15d,
  MEASURED tests/sim/boss/warlord-la8*: 3 files, 138 passed, 0 failed.
- It rides T48 only together with ELITES 34 (5da759ce) and the enemies' clearAt (fbc8af8b): neither is in
  this branch; alone it changes no fight of today (no maker lays a live hazard of effect none in that fight
  before ELITES 34: STATED by the lead's and the boss builder's reading, UNKNOWN by a run of mine).

## THE HART'S WALL IS A SOLID; O1407's stale words; the fallen block's two facts; main 5c604899 joined, for T47 (Dec 5, 2026, 6:53 AM MT)

Shas, oldest first, all on `agent/boss-2` over 68eb324e (TAKEN for T47 at 4:14 AM MT):
red bd11d0b6907de266661649880754b6951b3e3b90, mend 1f9224f229db25ed594489aa614273cf6afa6eab (the wall, the time out
of reach, O1407); red 44f2eff6ab8a11606b72173a2a9b164e0328087f, mend 7e76c0122c33e43f1ef266c78b5e9a304a03a4e9 (the
block's two facts); merge of main 5c6048991dc6201c6fff1fdd63265e876e0c529c (T46 landed): 7425e60875157d01a4b9644c7593bdf9e843ec17;
this report's commit over it is the hand-in.

### What it holds

1. THE HART'S BRAMBLE WALL IS A SOLID (found while reading for O1407; not a row of OWED; LA2's Runner, so not a
   fault of the first ten minutes). `game-plan/boss-cards/LA2-blackwood-weald.md` l.168: "they are solid to both
   riders while live, for `hart.bramble.life_s`". Before: the role kept the rings in its bag (`solids`) and raised
   nothing, so the wall stopped nobody. Now `raiseWall` (runner.ts) raises each ring as a barrier of the field
   (`field.raise`, CONTRACT 3, S1; `passUntilClear`, owner the boss) on the first tick at or past the end of its
   tell, to the wall's time; `rest()` lowers them. Everybody reads it through `solidsOf` (the contract's one
   reader), so the Runner's own footing rounds it too. Proof: `tests/sim/boss/runner-wall.test.ts` (6 tests).
   PICK (l.168 names no fate of a wall whose Runner dies or is through its gate): it stands to its time, as a
   fallen block of the Skylord. UNKNOWN: whether the scene draws a barrier of the boss's (not read by me).
   STATED, not mine to edit: `src/sim/boss/runner-la2.ts` l.44 to l.46 (SIGNS A's) still says the wall "stops
   nobody until the role does"; told to SIGNS A.
2. EVERY RUNNER'S TIME OUT OF REACH BY ITS NAME (LR63): `unreachableMaxS` was null for lands 2 and 3 (their cards
   write no setting's name) and is now read for every land as `<runner>.unreachable_max_s`, `<runner>` from the
   data's view `runnerLand`; the data holds all eight. One PICK gone with it. Proof: tests/sim/boss/runner.test.ts,
   "the Runner's time out of reach, land by land (LR63)". STATED: nothing of src reads `kit.unreachableMaxS` yet.
3. O1407, STALE WORDS (comments alone, each read against the code first): warlord.ts (the three names the data
   holds since DV16; what `writeGuards` writes; what stands in the bag alone), runner.ts (the gate beyond a wall
   is RULED, Dec 4, 10:11 PM MT; the weapon point still waits), runner-la1.ts (`runner.burst_s` named since DV15),
   skylord.ts and skylord-la1.ts (the block is a solid, a block has a body where its signature asks a target),
   bombardier.ts (the four names of DV17), role.ts (`namedOrNull`).
   NOT in this sha: role.ts's comment on `isBig` (l.1408), which waits for the weapons' mend on main.
4. THREE READERS WITH NO CALLER REMOVED from role.ts: `cardMeasure`, `cardWords`, `cardCount`. MEASURED by
   `git grep` over src/sim/boss and tests/sim/boss: none on this branch, none on origin's agent/lords-ride,
   agent/signs-b-b319, agent/boss-39, agent/signs-a-b093, agent/signs-a, agent/signs-a-needle, agent/signs-a-guard,
   agent/signs-b, trial/t46 (at 4:53 AM MT); tsc 0 on the merge with main 5c604899.
5. THE FALLEN BLOCK'S TWO FACTS FOR ITS PICTURE (the floors' ask of 5:20 AM MT, by the lead's ruling 4 of 5:15 AM
   MT on WALLS 10). In the Skylord's bag, for the scene alone, no rule reads them:
   - `Block.lanedAt?: Tick`: the first tick a lane locked that ends at the block; absent while none has.
   - the bag's `gone?: GoneBlock[]`: `{ id, x, y, r, hx?, hy?, lanedAt?, at, ended }`, `ended` one of `shattered`
     (a dive ended against it, or a weapon broke it), `spent` (its life ran out), `taken` (its signature took it
     before an attack); absent while none went.
   PICK (l.444 and LA1 l.122 name no time an end is shown): `gone` is kept for the fight's length.
   Proof: `tests/sim/boss/skylord-block-ends.test.ts` (10 tests). One expect of mine moved with it, no check taken
   away: tests/sim/boss/skylord-la1.test.ts, "the block never moves", now holds the block as it fell with
   `lanedAt` of the lock.
   THE HASH: both fields are state, so a fight of a Skylord hashes anew from the first lane that ends at a block
   or the first block that goes. Level 1-1 holds a Giant and the Breaker (src/data/levels.json), so the nine
   stored rides do not meet it (STATED by that read; the rides were not ridden on this sha).

### The seams' list

No seam added or changed. `RunnerSeams.spill`'s answer `{ neutral, solidS }` now makes real barriers.

### MEASURED

- On 7e76c0122c33e43f1ef266c78b5e9a304a03a4e9 (before the merge), ALONE, nothing beside it: `nice -n 15 npm test`
  5:37:30 to 6:27:05 AM MT, EXIT 0: plan-values --check passed, tsc 0, vitest 1,206 files passed of 1,206;
  19,755 passed, 0 failed, 6 expected fail, 80 skipped, 16 todo of 19,857. Then `nice -n 15 npm run build`,
  EXIT 0 at 6:27:19 AM MT: dist 3,671 files, 122,565,906 bytes. Free disk before: 8.2 G.
- On 7e76c012: the probe (never committed) 7 errors, 0 in src/sim/boss less lords/; picks 2,033 in 422 files
  (2,032 before: one PICK gone with the time out of reach, one new at `raiseWall`, one new at `keepBlocks`);
  tests/sound/owed.json by the sound's tool (`SOUND_OWED_WRITE=1`): unmoved (git status empty).
- On the merge 7425e60875157d01a4b9644c7593bdf9e843ec17 (main 5c604899 joined; no conflict; the four files of
  src/sim/boss and tests/sim/boss it moved are none of mine: skylord-la3.ts, skylord-la7.ts,
  tests/sim/boss/lords/ipad-lord-camera.test.ts, tests/sim/boss/skylord-la7.test.ts): `npx tsc --noEmit` 0;
  picks 2,063 in 433 files; the quick list (tests/sim/boss, tests/sim/weapons, tests/engine-math.test.ts,
  tests/no-clock.test.ts, tests/sound; 318 files) begun 6:28:14 AM MT: 317 files passed and none failed when
  this was written at 6:53 AM MT; tests/sound/deaf.test.ts (the sound's) was still running.
- Reds before mends: bd11d0b6 (runner-wall.test.ts 3 failed, 3 passed; runner.test.ts 2 failed; tsc 4 errors);
  44f2eff6 (skylord-block-ends.test.ts 7 failed, 3 passed of 10; tsc 14 errors, all in that file).

### NOT RUN

- A whole `npm test` and `npm run build` on the merge 7425e608 (the whole run stands on 7e76c012, its first parent).
- The end of the quick list on the merge (tests/sound/deaf.test.ts), the probe and the sound's tool on the merge.
- `npm run replay` on any sha of this rev (T47 records every ride anew at the join).
- No scene, no picture, no sound was looked at or heard: the wall and the block's facts are rules alone.

### For the lead, on other shas (mailed at the time)

- The nine stored rides on T46's join 7e959ab6 (tree b7081901): PASS 9 of 9, EXIT 0, 4:15:27 to 4:47:21 AM MT.
- The nine stored rides on T46's child 958ffeb0 (tree d93120f2): PASS 9 of 9, EXIT 0, 4:59:34 to 5:31:07 AM MT.
  Log kept at /tmp/replay-t46child.log on my machine.

## CART_COINS THROUGH THE DATA'S VIEW; with O895 and the real-frame tick, for T47 (Dec 5, 2026, 3:38 AM MT)

On the branch's head, which holds main `739c642a` (T45 landed) by the merge `6db476f4`. The code measured
is `ff2b34e5b1be60b2380acbaae2258fb1ccad1196`; this commit adds the report alone.

1. **The stronger Runner's cart spills what each land's own card names** (red `9bed8103`, mend `ff2b34e5`).
   Card R4, Recovery (ENEMIES-bosses.md l.593 "then thumps down, spilling extra coins"). runner.ts's typed
   table `CART_COINS` (the Keep alone) is gone; `runnerKit`'s cart reads pouches and coins by the names the
   data's view `runnerStrongerSpill` (DV47) gives for the land. What a player now meets, from level 7 of
   land 2 on: lands 4 to 8 spill their own named coins at the thump (before: nothing); lands 2 and 3 spill
   the kit health spill, pouches and coins both ("Shrine Swing recovery uses the same spill",
   LA2-blackwood-weald.md l.172; before: nothing). The Keep is as it was. Each is one coin event, counted
   against `runner.trail_gold_cap` as every spill is, and says the land's coin sound as every spill does.
   The test: tests/sim/boss/runner.test.ts, one case a land (8), the expected counts read from the data by the
   view's names, never from the kit. RED MEASURED 2:44 AM: 7 failed (lands 2 to 8), 58 passed, 1 todo of 66.
2. **The mapper's O895** (red `eb21cf8d`, tsc 1 error; mend `e4ec3c9e`): `WarlordSeams.marksOf`'s `neutral`
   and the bag's `trails.shapes` are `HazardShape`. Types and one comment; no motion.
3. **A tick is no hit, on the real frame** (`73f6773f`, tests alone): the slab and the clapper.

### MEASURED on ff2b34e5

- THE WHOLE RUN, ALONE: 2:49:26 to 3:37:40 AM MT, 2,886.96 s. `npm test` EXIT 0 (plan-values --check, tsc
  --noEmit, vitest): 1,204 files passed of 1,204, 0 failed; 19,731 passed, 0 failed, 6 expected fail, 80 skipped,
  16 todo of 19,833. `npm run build` EXIT 0 (3:37:54 AM). Beside it on my machine: the loop that waited on its
  log and three reads of that log (date, sed, rg); no other run, no edit, no mail.
- Before it: tsc 0; tests/sim/boss/runner* with lands-moments and still-knight, 18 files, 499 passed, 5 todo of
  504 (2:45:20 to 2:47:52 AM); tests/sound/owed.json unmoved by the sound's own tool (4 of 4, `git status`
  empty); THE PROBE (never committed) 7 errors, 0 in src/sim/boss less lords/; `node tools/picks.mjs` 2,032
  picks in 422 files, none new of mine (work/PICKS.md put back).
- Free disk after the whole run: 8.3 G of 25 G (`df -h`, 3:38 AM).
- THE RIDES, after the whole run and alone: `npm run replay` (tools/replay.mjs --twice --all-rates) on
  ff2b34e5's tree, 3:38:57 to 4:10:05 AM MT, EXIT 0: PASS 9 of 9 (replays/ three, judged/ six), each equal at
  every checkpoint and at the end, played twice, and at 30, 60 and 120 pictures a second. Beside it: reads of
  files and of its log, one `git fetch` of the mapper's branch, two mails; no test, no build, no edit of src.
- A YES OF MINE, a PICK on the lead's word of 10:32 PM ("where a wrong pick costs little you build on your pick
  and say so"), 4:01 AM MT to the weapons' builder: it may move ONE expect of tests/sim/boss/warlord-la1.test.ts
  (l.183, `isBig` of the standard, to false) and the words of l.165 to l.168 and the title, in ITS rev, with the
  lead's ruling of 3:53 AM MT on O1229 as the weapons' builder STATED it ("a part that is a THING is NOT big").
  No other line of mine; I leave l.158 to l.196 alone until its sha is on main. MEASURED by rg on ff2b34e5:
  nothing of src/sim/boss less lords/ calls `isBig`; the one hit is the comment at role.ts l.1443, which goes
  stale with that mend and is mine to mend after it lands. To undo: say no, and I move the expect over its sha.
- NOT RUN: the gate; any ride in a browser. No stored ride was made again by me. Every stored and judged ride is
  of LA1.1 (MEASURED by the files' names: replays/ three, judged/ six), where the Keep's cart spills as before
  and no cart of lands 2 to 8 is met.

### NOT DONE

- The todo at tests/sim/boss/lands-moments.test.ts l.365 (the frame calls `entry`): turns when J's `2cd8a1a0`
  (STATED by J, not handed in at 2:28 AM) is main.
- "Faster as the bar empties" (the escape bar's ticks): todo, the plan names no rate.
- SIGNS A's A2 and A3: not built, by my judgement in the section below.
- B051, B052 (the sound's ride), B668 (the scene's), B319 key 3 (SIGNS B's): as they stood.

## FOR T46: main 739c642a (T45 landed) joined to 058b9cc9, ONE sha (Dec 5, 2026, 2:43 AM MT)

By the lead's mail of 2:20 AM MT. No code of mine is new in this sha: it is `058b9cc9` (taken for T46 at 1:43 AM)
with main by a merge, `f26da33b40f0a9851cbfe9ce1d6a3a19f5d0d9a3`, no rebase, no force, no conflict.

- WHAT MOVED: no file of mine. Of src/sim/boss, tests/sim/boss and tests/sound the merge brings
  src/sim/boss/lords/seam.ts, five files of tests/sim/boss/lords/ and tests/sim/boss/giant-heavy-level.test.ts alone
  (MEASURED by `git diff --name-only 058b9cc9 HEAD`). package.json and package-lock.json: unmoved.
- MEASURED on the merge: `npx tsc --noEmit` EXIT 0 (2:21 AM). The quick list (tests/sim/boss, tests/sim/weapons,
  tests/engine-math.test.ts, tests/no-clock.test.ts, tests/sound), 2:21:18 to 2:41:09 AM MT, 1,188.69 s, EXIT 0:
  311 files passed of 311; 6,273 passed, 0 failed, 11 skipped, 13 todo of 6,297. `npm run build` EXIT 0 (2:41:27 AM).
  Beside it on my machine: one mail of mine and reads of files (git show, rg), no other run.
- NOT RUN: the whole `npm test` on this merge. The last whole run of mine is on `23015719` (the code of 058b9cc9),
  alone, green, 12:55:08 to 1:39:12 AM; no line of src of mine moved since. The lead's rule asks one where the rev
  touched src since its owner's last whole run: it did not.
- tests/sound/owed.json: the same file as in 058b9cc9 (the diff of tests/sound is empty), and the sound's own tool
  (`SOUND_OWED_WRITE=1`) on the joined tree leaves it unmoved (4 of 4, `git status` empty).
- THE PROBE (never committed): 7 errors, 0 in src/sim/boss less lords/. `node tools/picks.mjs`: 2,032 picks in 422
  files (work/PICKS.md put back, not committed). Free disk: 8.3 G of 25 G (`df -h`, 2:42 AM).

### ON THE BRANCH, NOT IN THIS SHA (for T47, with a whole run of their own)

- `73f6773f`: the real-frame case of "a tick is no hit" (tests/sim/boss/tick-no-hit-frame.test.ts, the slab and the
  clapper on the real module; tests alone). MEASURED: 10 passed with tick-no-hit.test.ts; a scratch copy with a
  weapon's hit in the tick's place failed 2 of 2 (scratch deleted).
- `eb21cf8d` (red: tsc 1 error TS2322) and `e4ec3c9e` (mend): THE MAPPER'S ROW O895. `WarlordSeams.marksOf`'s
  `neutral` and the bag's `trails.shapes` are `HazardShape`, any shape of the contract; types and one comment,
  no motion (tests/sim/boss/warlord-trails.test.ts: a box and a holed shape ride as handed, plain values, no hazard
  laid of them). MEASURED on e4ec3c9e before the merge: tsc 0; the quick list 1:50:17 to 2:09:32 AM, EXIT 0, 306
  files passed, 5,726 passed, 11 skipped, 12 todo of 5,749. No whole run yet.
- NEXT, red first: runner.ts's `CART_COINS` through the data's `runnerStrongerSpill` (DV47, on main now). What
  it will change, STATED from the view read on the data's 8eec938b: the stronger Runner's Cart recovery spills the
  land's own named coins in lands 4 to 8 (today nothing), and in lands 2 and 3 the kit health spill ("Shrine Swing
  recovery uses the same spill", LA2-blackwood-weald.md l.172; today nothing). Met first at level 7 of land 2.

### CLOSED SINCE 1:40 AM

- Whether a test of mine reads J's order on the killing tick (`82600c95`): CLOSED, MEASURED. The commit is an
  ancestor of 23015719 and the whole run on it was green.
- The pipeline's optional ask of 5:48 PM, Dec 4 (a lawful range for whatever my roles divide by): CLOSED. Read by me
  against pipeline/LAWFUL.tsv of the data's 8eec938b: every such setting is on it; the one kit card's measure (R3,
  Tell, long_L) stands in pipeline/LAWFUL.cards.tsv l.11, STATED by the pipeline at 2:00 AM.
- SIGNS A's A2 and A3 (O857): NOT BUILT, and my judgement is to leave them. A2 costs the Ferryman's pocket warning
  the length of a blast's strike (the role tells `burst` when the strike is over, not at the touch); A3 loses a
  string-mend stagger only when a shard reaches the Draugr inside an opening, a beat or a Fall Back's leap. Neither
  is asked again by its owner; either is one seam, red first, on a word.
- Rows sent to owners, no edit of mine: to SIGNS B, the crack of breaker-la6.ts is laid without the shared clock
  of lingering ground though `lingering_ground_every_s` and role.ts's `lingering` stand (the pipeline's find;
  my pick: one call, red first); to SIGNS B, D's word by J that the todo at warlord-la6.test.ts l.524 can turn.
- J's `2cd8a1a0` (agent/boss-39, not handed in, STATED by J at 2:28 AM) asks `role.entry` on every tick of the
  entry and on the tick of `begin`; my todo at lands-moments.test.ts l.365 turns once that is main.

### FAULTS OF MINE

- My mail to the pipeline stamped "1:58 AM MT (clock read)" was sent at about 1:56 AM: the clock was not read for it.
- The worktree dk-senders and its local branch senders-wip are removed (never pushed; both were in agent/boss-2).

## THE SENDERS OF LANDS 3 TO 8 (17 moments), the Powder Ring's recovery, `skylordBlink` exported (Dec 5, 2026, 1:40 AM MT)

Code 23015719399a61b9f5545c7c4d5248f37c58b850 (agent/boss-2), on f0048930 (main f66c178e and SOUND 30 by merges). Commits: red 864de1e4 (lands-moments:
18 failed, 5 passed, 2 todo of 25; tsc 1 error), merge d8e31918, mend 65d86b17; red d20067cf (17 failed, 23 passed, 2 todo of 42; tsc 1 error) and red
d7f30d64 (the real module: 2 failed, 1 passed of 3), mend 23015719.

### MEASURED on 23015719

- THE WHOLE RUN, ALONE (12:55:08 to 1:39:12 AM MT, 2,636.23 s; nothing ran beside it on my machine: one text file written under /tmp in its first
  minute, three mails, and the wait): `npm test` EXIT 0 (plan-values --check, tsc --noEmit, vitest): 1,157 files passed, 0 failed; 18,554 passed, 0 failed,
  6 expected fail, 77 skipped, 18 todo of 18,655. `npm run build` EXIT 0 (1:39:25 AM). Free disk 8.5 G of 25 G before and after.
- Before it, nothing beside (12:35:46 to 12:54:55 AM): tsc 0; tests/sim/boss, tests/sim/weapons, tests/sound, engine-math, no-clock: 304 files passed,
  0 failed; 5,723 passed, 0 failed, 11 skipped, 13 todo of 5,747. The probe (never committed): 7 errors, 0 in src/sim/boss less lords/.
- tests/sound/owed.json by the sound's own tool, twice, MEASURED by reading the files before and after: 28 lines to 12 (16 removed: B132, B136, B148,
  B150, B153, B182, B201, B233, B319, B320, B321, B324, B368, B429, B559, B660), then 12 to 10 (B031, B306); none added. Of the 10 left, mine by the
  order: B051, B052, B179, B668 (each under NOT DONE); not mine: B114, B247, B347, B611, B613.
- PICKS: 1,983 in 410 files (tools/picks.mjs; work/PICKS.md not committed). New marked picks of this rev: nine (bombardier.ts 3, runner.ts 2,
  warlord.ts 1, skylord.ts 3), each with its plan line.

By the lead's order of 8:58 PM (the 46 senders, red first, a land at a time) and his words of 11:50 PM and 12:15 AM. With land 1 and every body's six (83192418)
this ends my part of the order but for the four lines named under NOT DONE.

### What is said, and on which tick (each cue's id typed once, in one call; no number of the game typed)

| cue | body | file | tick |
|---|---|---|---|
| B132 | LA3 Marsh-Gas Ferryman | bombardier.ts `jar` | each Bo1 throw; in the Bo3 tell the card's count of jars, the first on its first tick, evenly through it (PICK, l.397/l.398); in the Bo4 tell the card's count of marks, each the card's time before the next, the last as the barrel bursts (PICK, l.409) |
| B136 | LA3 Ferryman, stronger | bombardier.ts | first tick of the Great Barrel's tell (PICK: the cue's row names the added attack, no tick) |
| B150 | LA3 Toadback Smuggler | runner.ts `throat` | the tick a rest begins and the tick an opening begins (PICK: the row names no tick of either) |
| B153 | LA3 Smuggler, stronger | runner.ts | first tick of the R4 tell (PICK, as B136) |
| B559, B660 | LA3 Smuggler, LA4 Gold-Thief | runner.ts `spill` | the tick a hit pays a spill |
| B201 | LA4 Gold-Thief | runner.ts | the tick the body is through its gate |
| B233, B320, B324 | LA5 Mammoth Bull, LA7 Hollow Herald | warlord.ts | the tick the Call to Arms calls its guards (W1; LA5-frostpeak-pass.md l.126, LA7-gloaming-glade.md l.159) |
| B321 | LA7 Hollow Herald | warlord.ts | first tick of the W2 strike |
| B148 | LA3 Drowned Bell-Captain, stronger | warlord.ts | first tick of the W4 strike, as the row begins to march (PICK, LA3-blighted-mire.md l.137) |
| B182 | LA4 Great Roc | skylord.ts | the tick the roll along the lane begins |
| B429 | LA6 Ember Wyrm | skylord.ts `chain`, through J's `sayChain` | as each dive's strike begins and as each flight to the ring wall begins (PICK, LA6-ashen-citadel.md l.101); no second sender |
| B319 | LA7 Death's-Head Moth, stronger | skylord.ts `skylordBlink` (exported) | the S3 tell's first tick (PICK, l.133); the S2 tell a cue's length before it ends (PICK, l.132); Entry key 3 through `entry` |
| B179 | LA4 Great Roc | skylord.ts, the role's new word `entry` | first tick of its third entry pose; SAID ONLY ONCE THE FRAME CALLS `entry` (J's one line, agreed) |
| B368 | LA8 Arbiter of Rays | marksman.ts | the tick the Fall Back's patches lie |
| B031, B306 (attackBeat) | LA1 Powder-Badger, LA7 Spore Duchess | bombardier.ts `recover`, through J's `sayBeat` | the tick a Powder Ring's strike ends, once, the card's own class, no hazard (agreed with J 11:59 PM); the Great Barrel says none (l.412) |

### Seams asked (added to the list at the top when they land)

- role.ts, `Role.entry?(state, ctx, fight, body)`: OPTIONAL, "a tick of the entry, before the role's loop is played"; with `entryKeyOf(cue)` and
  `entryKeyBegins(ctx, cue, tick, from)` (a key begins at from + ticks((key - 1) * boss_entry_key_s)). ASKED OF THE FRAME: one line in index.ts runLoop's
  entry branch, J's, answered YES at 11:59 PM, built red first after this sha. Until then B179 and the Moth's entry key are silent in a real fight
  (the role's own test calls `entry` itself; the frame's case is a todo).
- skylord.ts, `skylordBlink(ctx, fight, body)`: exported for SIGNS B's key (Lost in the Dust key 3, skylord-la7.ts). It asks the form of the bag:
  the Moth's two forms are ONE body of the data, so the pairing alone would sound the plain form (MEASURED: the red of it failed for exactly that).

### Corrections and faults of mine

- The senders' first mend 65d86b17 was committed on a narrow measure (lands-moments, beats, moments, tests/sound) and broke tests/sim/boss/bombardier.test.ts
  (the kit's exact expectation: the Great Barrel gained `marks` and `markS`). Found by the next run, mended in 23015719: the expectation GAINS the two
  fields, read by name; nothing taken away. No sha between them was handed in.
- Two commit messages of this stretch (the reds d20067cf and d7f30d64) had their counts typed before the run's line was read; each
  was read after and each matches (17 failed, 23 passed, 2 todo of 42; 2 failed, 1 passed of 3). Said so that the order of things is not misread.
- My mails of 12:56 AM to J and to SIGNS B were written when the clock stood at 12:55 AM (read just before, not at sending).
- The red's call of `skylordBlink` gained the fight between red and mend; what the red expects (once on the stronger form, nothing on the plain) stands.

### NOT DONE

- B179 in a real fight, and the Moth's entry key: wait on J's one line (owed.json keeps B179 for J's sha).
- B051, B052 (LA1 Skull-Banner Warchief): sent since 83192418; their line waits on a ride of the sound's that reaches the standard.
- B668: the scene's (the lead's word of 11:50 PM; row sent 11:52 PM). B319 on Lost in the Dust key 3: SIGNS B's, through `skylordBlink`.
- The pipeline's CART_COINS gap (runner.ts) through `runnerStrongerSpill`, once DV47 is on main. The other rows of the list below stand as they were.

## FOR T45: the main f66c178e (T44) and SOUND 30 fde4f47d joined to fe1d565e, ONE sha (Dec 5, 2026, 12:12 AM MT)

By the lead's mails of 11:50 PM and 11:57 PM. No code of mine is new here: the lands' 17 senders are not in this sha.

- MERGES (no rebase, no force): 3bba5804344cda12cd69013bfb99ea67e414b5f6 = fe1d565e + main f66c178ee9f7fc7c641195aee51167059aedc21a, no conflict;
  a14fd7140a8beef736ad9cab7cae34c9057a8074 = 3bba5804 + SOUND 30 fde4f47d90bfd127dbe8b0de371137c1d2075eaa, ONE conflict.
- WHAT MOVED (MEASURED by `git diff --stat` / `--name-only`). By main: 417 files; of src/sim/boss NONE; of tests/sim/boss and tests/sound six,
  none mine: escape-gems-ride, lords/over-loop, signs-la1-loop (new), skylord-la6-ride (new), sound/count, sound/ends. By SOUND 30: tests/sound/acts.ts,
  arms.ts, deaf.json (new), deaf.test.ts (new), owed.json, and the sound's report. No file of mine moved by either merge.
- THE CONFLICT, tests/sound/owed.json, the block LA4 Jackal Sun-Archer: mine took B428 out, the sound's took B172 out. Both removals stand. The file was
  written by the sound's own tool on the joined tree (`SOUND_OWED_WRITE=1 npx vitest run tests/sound/owed.test.ts`, 4 passed), then read by the plain run
  (6 passed). MEASURED by reading the three files' lines: joined 28, mine (fe1d565e) 31, the sound's 57; none added against either parent; against mine
  B172, B261, B590 go (the sound's own); the joined set is exactly the lines both parents hold.
- MEASURED on a14fd714, nothing beside it (12:03:03 to 12:11:50 AM MT): tsc --noEmit EXIT 0; `vitest run tests/sim/boss tests/sound
  tests/engine-math.test.ts tests/no-clock.test.ts` EXIT 0: 232 files passed, 0 failed; 4,135 passed, 0 failed, 10 skipped, 11 todo of 4,156 (519.23 s).
  No whole run and no build on this sha (the lead's word: none where the merge moves no file of mine); the last whole run alone is the one on 83192418.
- THROWN AWAY: a first run on 3bba5804 (tsc EXIT 0 at 11:51:11 PM; vitest begun 11:51:11 PM, killed at 12:00:59 AM unfinished) when the order of 11:57 PM
  asked for the second merge; nothing is claimed from it but the tsc.
- Free disk 8.6 G of 25 G (12:03 AM).
- CORRECTIONS to the section below. (a) Its Q6 is ruled (11:50 PM): a sender whose tick stands in a signature's file is ONE ROW to that file's owner, no
  edit of mine. (b) My mails of last night to the sound and to the mapper carried "11:50 PM MT" without a fresh read of the clock; the clock stood at 11:49 PM.
- ROWS SENT at 11:52 PM (low): to J (runnerGateShut; the one call `role.entry?.(...)` in runLoop, answered YES at 11:59 PM, built after my sha that holds
  the word; the Powder Ring's 'recovery' through `sayBeat` from bombardier.ts, answered YES with the card's own class and a test of exactly once);
  to the scene (B668 is the scene's); to the mapper (the re-supply, l.370 against the cue B010's row); to SIGNS B (B319 on Lost in the Dust key 3; answered at
  midnight: export `blink` from skylord.ts, they call it).
- NOT DONE, next: the lands' 17 senders (red 864de1e4 on a side branch, 18 failed of 25 with src stashed; the mend unmeasured, in no handed sha), the
  Powder Ring's recovery (B031, B306), the export of `blink`, the pipeline's CART_COINS gap once DV47 is on main.

## THE OTHER GATE UNBARS (the ruling of 10:11 PM) and THE SENDERS, land 1 and every body's six (the order of 8:58 PM) (Dec 4, 2026, 11:48 PM MT)

Code sha `83192418289755c0210532c8cbd805fa721cdefe` (the whole run and the build are of it); the hand-in is the
sha of this report's commit, which moves this file alone. Built on 5efc5370 (handed 10:06 PM, taken for T44);
main is not merged in (T44 had not landed when the whole run began).

### What it holds

1. **THE OTHER GATE UNBARS** (3d18c8df red, 936b73f9 the mend; `src/sim/boss/runner.ts`, `toGate`). Where the
   gate farthest from the knight is shut on the tick the bar empties and the other is not, the other unbars,
   `ring.gates` says it and the Runner rides for it. Where both are shut the farthest unbars as l.542 has it
   (MEASURED 0 such locks in the whole hunt). A marked PICK on ENEMIES-bosses.md l.542 with the ruling's words.
   `runnerGateShut(g, ring, r, gate)` is exported from runner.ts: the word the lock may ask which gate is
   shut (told to the boss builder by a low mail). `samePlace` is new in role.ts.
2. **THE SENDERS** (cb79ff4d red, 83192418 the mend). Every moment goes out through `sayMoment` of beats.ts;
   no file of mine builds an event by hand. By body and tick:
   - The Runner (`runner.ts`): `gate` (B439, U004) on the tick the bar empties and the gate unbars;
     `lastSeconds` (B007) on the tick the bar comes to each whole second left, within the count the cue's own
     name gives ("last five seconds", read by `momentCount`); `sprint` (B008) and the Gold-Thief's hiss (B196)
     on the tick a burst begins; `coins` (B430) on each paid spill; the caltrops (B428) on the tick they land.
   - The Bombardier (`bombardier.ts`): a keg's fall (B437) and the Smoke-Chain Bearer's cast (B669), the
     cue's own length before the keg lands; the re-supply (B010), a clink a keg thrown, spread over the rest
     or the opening.
   - The Skylord (`skylord.ts`): the block's fall (B543, B437), the cue's own length before it lands; the new
     block or log (B544, B642) on the tick the rest after the Block Drop begins; the stronger form's wings
     (B045, B391) once as the fight begins.
   - Land 1's signatures: the Gargoyle's crash (B043, `skylord-la1.ts`); the Warchief's topple (B051,
     `warlord-la1.ts`) and heave (B052, `warlord.ts`, where the phase `raise` begins).
   - The Marksman (`marksman.ts`): the caltrops (B428) on the tick the Fall Back's tell ends and they lie.
   - `role.ts`: `momentCount`, `sayCaltrops`, `cueTicks`, `fallBegins`, `FALL`, `sayFall` (a family's cue is
     named at one place for every role, as J's reading of beats.test.ts wants).
3. **tests/sound/owed.json lowered by the sound's own tool** (`SOUND_OWED_WRITE=1 npx vitest run
   tests/sound/owed.test.ts`), in the sha that builds the senders. MEASURED by the file read as JSON at both
   shas: 57 lines before, 31 after, 26 removed, 0 added (`git diff --numstat`: 5 added, 51 removed; the 5 are
   the last line of a list written again without its comma). The 26: B428 at eight bodies, B437 at four,
   B043, B045, B543, B544, B642, B196, B391, B669, and every body's six (B007, B008, B010, B430, B439, U004).
4. `tests/sim/boss/bombardier-la1.test.ts`: its exact lists of the Badger's moments now leave out the kit's
   own two (the keg's fall, the kegs coming back), whose ticks `bombardier.test.ts` proves. No check taken away.

### MEASURED

- **Whole run, alone**, on 83192418 (`nice -n 15 npm test`, 11:08:43 PM to 11:48:07 PM MT, 2,356 s): EXIT 0;
  plan-values --check passed, tsc --noEmit passed; **1,129 files passed of 1,129, 0 failed; 17,804 tests
  passed, 0 failed, 77 skipped, 7 expected fail, 16 todo, of 17,904**. Beside it on my machine: no test, no
  tsc, no build; only reads and text edits in my other worktree (the next lands' senders, unmeasured, not in
  this sha). One fault of mine: one `git show origin/main:` of one plan file at about 11:15 PM went without
  GIT_NO_LAZY_FETCH=1 (the lead's rule of 8:57 PM); the next carried it.
- **Build**: `nice -n 15 npm run build` after it, alone: EXIT 0, "built in 5.32s", ended 11:48:21 PM MT.
- **Free disk**: 8.7 G of 25 G (`df -h /home/user`, 11:48 PM MT, after the run).
- **tsc** 0 errors (11:08 PM, before the whole run). **The probe** (never committed): 7 errors, 0 in
  `sim/boss` less `lords/`. **Picks**: 1,963 in 406 files (`node tools/picks.mjs`; work/PICKS.md put back).
- **Red first, the senders** (cb79ff4d, tests alone, 10:56 PM): the six files 25 failed, 254 passed, 1 todo of
  280: runner.test.ts 6, bombardier.test.ts 8, skylord.test.ts 6, marksman.test.ts 3, skylord-la1.test.ts 1,
  warlord-la1.test.ts 1. tsc 2 errors there, both the Bombardier's bag field (`kegs`) the tests read.
  After the mend (11:07 PM): those six, bombardier-la1, J's beats.test.ts and moments.test.ts and
  tests/sound/owed.test.ts: 10 files, 334 passed, 1 todo, 0 failed. Both measured in a second worktree
  beside the Runner's hunt in the main clone: a measure, not a whole run.
- **Red first, the other gate** (3d18c8df): runner-other-gate.test.ts 32 failed of 65; the hunt's suite 1
  failed (8 faults in 15,360 rides). After the mend (10:29 to 10:31 PM): runner-other-gate 65 of 65;
  runner.test.ts 50 of 50; runner-gate-prop "the made case" 9 of 9; runner-ring, runner-lock* and
  runner-la*, 12 files, 274 passed, 1 todo.
- **The whole hunt on 936b73f9** (`RUNNER_HUNT=all`, 10:40:56 to 11:06:14 PM, 1,516 s): 3 passed. On the
  levels' own fields: Walled Courtyard 38,504 locks, a gate shut at 1,696; Open Field 22,581, 0; Bridge
  14,737, 77; both gates shut at 0. THE ROLE'S OWN CHOICE with the knight where he stands at the lock: the
  nearer gate unbarred at 0 of the Courtyard's, 0 of the Open Field's, 77 of the Bridge's; a shut gate
  unbarred with the other open at 0; through an open gate a part of the Runner outside the gap at 0.

### THE OWED MEASURE (the ruling's "240 rides ... with the count of escapes by the nearer gate")

- **The 240 rides of the real loop** (tests/sim/boss/runner-ring.test.ts; before on 3d18c8df, after on
  936b73f9 10:38:11 to 10:40:56 PM, 3 passed): 240 escapes both times (Courtyard 80, Open Field 90, Bridge
  70); **0 by the nearer gate**, and 0 far gates shut at the unbarring in these 240, before and after. The
  240 hold no case, so there is no number of theirs to give.
- So I rode **1,200 fights** (the same test, 50 a level by `RUNNER_RING_RIDES`; a measure of mine, the kept
  test stays at its 240). Before (73a7aadd, 10:23:42 to 10:29:31 PM): 1,200 escapes; 37 by a shut gate with
  the other open (Courtyard 35 of 400, Bridge 2 of 350, Open Field 0 of 450). After (936b73f9, 10:31:51 to
  10:37:52 PM): the same 37 rides leave by the nearer gate, 0 shut gates unbarred; the other 1,163 rides are
  the same to the tick.
- **Ticks from the unbarring to the wall, the 37** (60 ticks a second):

  | Shape | Rides | Far gate (before): least, median, most | Nearer gate (after): least, median, most | After less before: least, most |
  | --- | --- | --- | --- | --- |
  | Walled Courtyard | 35 | 45, 149, 314 | 159, 236, 364 | -155, +246 (median +87) |
  | Bridge | 2 | 27, 140 (mean 83.5) | 246, 290 (mean 268) | +106, +263 |

  The rider's last chance is **shorter in 7 of the 37 and longer in 30**. Why longer, STATED from the rides'
  lines, not proved apart: before the mend the Runner rode for a gate it could not reach and was gone at the
  nearest free place to it on the wall, often close by; now it crosses the ring to the open gate. By level:
  LA2.3 5, LA3.3 5, LA5.3 5, LA6.3 5, LA7.3 5, LA8.3 4, LA1.3 3, LA1.6 3, LA2.5 1, LA4.5 1.
- runner-gate-prop.test.ts: one test became two by the ruling (a prop on the far gate's place: the other
  unbars; a prop on both: the far one, as before). No check taken away.

### PICKS of this rev (each marked in the code with its plan line)

- runner.ts `toGate`, `runnerGateShut`: the ruling of 10:11 PM on ENEMIES-bosses.md l.542 (above).
- role.ts `fallBegins`: a falling thing's cue begins its own length (the cue's `length_s`) before the thing
  lands, or on the throw's tick where the fall is shorter; the cues' rows say "between the throw or drop and
  the landing" and name no tick. So a Rise again that takes the thing says nothing.
- skylord.ts: B544 and B642 on the tick the rest after the Block Drop begins (l.425 and the cues' "the rest
  after S2 Block Drop" name no tick of the rest).
- bombardier.ts `kegsBack`: the re-supply plays in the rest or the opening (l.370), against the cue's row "in
  the recovery"; a clink a keg thrown in the loop, spread evenly (l.370 "one at a time" names no spacing).
- runner.ts: the Sprint's moment is silent while a signature's `pace` holds the gait (l.541 names no burst
  there); `lastSeconds` once a whole second left (the cue's "each time the bar's clock steps" names no step);
  `coins` on a paid spill alone (l.545 names no sound of a fifth past the cap).

### NOT DONE

- **B051 and B052 stay on the owed list**: the Warchief's topple and heave have their senders here (proved in
  warlord-la1.test.ts), and no ride of tests/sound strikes the standard. The acted ride is the sound's
  (tests/sound/acts.ts); told to the sound's builder by a low mail. UNKNOWN whether the real module's ride
  can strike the standard today.
- **The other lands' senders, 18 lines**: LA3 B132 B136 B150 B153 B559 B148; LA4 B201 B660 B179 B182; LA5
  B233; LA6 B429 (through `sayChain`, last); LA7 B319 B320 B321 B324; LA8 B668 B368. A land at a time, next.
- `lastSeconds` "faster as the bar empties": the cue's row names no rate; a test marked todo, one tick a
  second stands.
- The pipeline's `runnerStrongerSpill(land)` (DV47 b548b68e) in place of runner.ts's `CART_COINS`: waits
  for DV47 on main.
- As before: the real-frame case of a tick (tick-no-hit.test.ts, todo); O895; SIGNS A's A2 and A3 (O857); the
  pipeline's optional asks of 5:48 PM; whether my tests read J's killing-tick order (82600c95) UNKNOWN.
- A fault of mine, small: my low mails of about 10:06 to 10:07 PM carried "10:08 PM MT" with no clock read.

### QUESTIONS, each with my pick (built on the pick)

1. A falling cue begins its own length before the landing (above). Pick: as built.
2. B544/B642 on the rest's first tick. Pick: as built.
3. The re-supply in the rest or the opening, evenly spread. Pick: as built; the cue's row "in the recovery"
   is the plan's to mend (l.370 names the rest or the opening).
4. B430 is keyed to every body (`*|coins`); B559 (the Smuggler: "two pouches ... no coins") and B660 (the
   Gold-Thief) are keyed to their bodies for the same moment. Pick: when I build those two, each body says
   what the data keys to it, so the Smuggler would sound B430 and B559 together. A row of the plan could
   key B430 off the Smuggler; that is the sound's or Brandon's, not mine.
5. A gate drawn wider than the Runner's body needs the room handed to `runnerGateShut`. Pick: no room, the
   frame's stand-in (half the gap is the body's radius), until the data names the width.
6. Senders whose tick stands in a signature's file of lands 2 to 8 (SIGNS A's and SIGNS B's files; the
   order calls the lines mine). Pick: I say them from my role's file through a seam the signature already
   answers where one fits; where none fits I add the one call to the signature's file and name the file in
   the mail.

### To the mapper (Q2 of 10:11 PM)

One row: `fleeStep` is not held to a start in a room no way leads into; nothing is built for it.

## THE HUNT WITH THE DRAWN GAP: three mends of the ride, the whole hunt at 0; a gate left shut leaves one open and the knight comes to it; no Smite on the standard (Dec 4, 2026, 10:06 PM MT)

The lead's order of 6:52 PM MT (BUILD-57 1 (d), `work/manager/BUILD-57.md` l.11) and his word of 7:34 PM MT
(the hand-in is built on the cut `origin/trial/t43` af162fd867bc8706cc4cddd8f743ac5f4a58e017 and rides t44).
One sha holds the hunt and the no-Smite test (his word of 6:56 PM MT). `src/data/MANIFEST.json` is not moved
by me. The measured code is `f4f5650f117c3d4c009bdef1e6322a55d2aa1708`; above it lie the merge of main
(290742fa9890756e0102aae8f91db946f350641c, main's own files alone) and this report alone.

### What the sha holds, a line a thing

- `tests/sim/boss/runner-gap-hunt.test.ts` (new, kept): THE HUNT, three times (ABOUT THE GATE, ON MADE
  GROUND, ON THE LEVELS' OWN FIELDS). The ring is put where the lock's own law puts it (`ringSpot` with
  `ringGates`, the boss agent's); THE TEST'S HAND puts a Runner in it with its escape time run out, and it
  leaves by each gate from several places. Held: every ride through within the bound and over no prop; to
  an open gate no part of the Runner outside the drawn gap; at a lock where the test's own grid finds a
  spot, 0 rides outside; at a lock with a gate left shut one gate is open and the knight's own body comes
  to its place (the lead's ask of 8:22 PM MT). The suite rides a share (27,744 rides); the whole hunt is
  `RUNNER_HUNT=all npx vitest run tests/sim/boss/runner-gap-hunt.test.ts` (1,281,576 rides; 1,339 s
  alone on f4f5650f). Its limits are named: GATE_MS, MADE_MS, FIELDS_MS, 600,000 each (3,600,000 for the whole hunt).
- `tests/sim/boss/runner-ring.test.ts`, THE RIDES: the whole fights on the real loop read the same thing at
  the wall (the `bossEscaped` event's place against the gate's own): one more printed line a field shape.
- `src/sim/boss/runner.ts`, `runnerLeaves` (mend 1, one PICK): with no `from` the word is of a Runner that
  stands at the ring's middle.
- `src/sim/boss/role.ts`, `rideToward` (mend 2): a ride keeps to the piece of ground it stands on.
- `src/sim/boss/role.ts`, `steer` (mend 3): a way along a solid's own edge is the way's own, not a side
  chosen by a rounding.
- `tests/sim/boss/warlord-la1.test.ts` l.156: the standard takes Rot and Shock as built and no Smite (the
  lead's ruling of 4:28 PM MT), by the weapons' word `smites(state, e)`.
- `tests/sim/boss/runner-ring.test.ts` (8f992be5, 4:47 PM MT, held by the bosses' J 51 already): the
  test's law takes the gates, as the lock does since THE LOCK.

### The shas, in order

| Sha | What | MEASURED |
| --- | --- | --- |
| `9b8610df` | RED: the standard takes no Smite; `smites` is not on that head | warlord-la1.test.ts 1 failed, 24 passed; tsc red by the import alone |
| `6341f770` | merge of the weapons' f0653b33 (`smites`) | the quick list 273 of 273 files, 5,049 passed |
| `f2add01a` | words only: role.ts's note on a part | - |
| `b4a3e251`, `15dc31af` | merges of the bosses' J 51 2f0247b3 and the weapons' cb8f8e73 (6:53 PM MT) | tsc 0 |
| `1b54fd0f` | RED: the hunt; ABOUT THE GATE finds the fault | 1 failed, 2 passed: a long prop, a gate left shut at 32 of 624 locks, all by a room no way leads into, a free spot at all 32; 68 of 96 rides outside the gap, 1.231 L at the most |
| `69cc5f90` | mend 1, runner.ts | 8 locks, 8 rides, 0.170 L at the most left (the hair cases) |
| `706af2a7` | mend 2, role.ts rideToward | the hunt 3 of 3; with the lock's and the gate's tests 52 of 52 |
| `61135352` | RED: THE PLACES THE WHOLE HUNT FOUND, ridden by name in the share | 1 failed, 2 passed: 4 rides not through within the bound |
| `a7c83e22` | mend 3, role.ts steer | 3 of 3; 52 of 52 |
| `f5c2c6b2` | the hunt's line names the locks with both gates shut | - |
| `281a6220` | merge of origin/trial/t43 af162fd8 (7:53 PM MT), 0 conflicts | tsc 0; the whole hunt 3 of 3, 0 faults in 1,281,480 rides; a whole run alone, 8:15:37 to 8:54:58 PM MT: 1,124 files, 3 failed (the cut's expected reds alone), 17,655 passed, 2,353.64 s; build 0 |
| `f4f5650f` | the test alone: one gate open and the knight comes to it, held; the yard's pillars counted; the riders' builder's place; the shut locks inside the walls named | the share 3 of 3 (8:55 PM MT); everything below |

### The three faults and their mends

1. A GATE IN A SHUT ROOM WAS TAKEN FOR OPEN (red 1b54fd0f, mend 69cc5f90). A long prop along the wall
   before a gate, each end nearer the wall than the Runner is wide, leaves a room over its middle. The
   gate's own place lay in that room: it is clear, and the lock (which asks `runnerLeaves` with no place
   the body stands on) took the gate for open; the Runner, on the ring's open ground, cannot come there and
   left beside the prop, up to 1.231 L from the gate's own place. Mend: with no `from`, `runnerLeaves`
   reckons from the ring's middle (the nearest free place to it), so the word is of a Runner on the ring's
   open ground. A PICK at `runnerLeaves` (BUILD-57 l.10 names no place the Runner stands on when the lock
   asks). Nothing of the boss agent's is touched: his lock and his two tests ask the same word and are
   green (runner-lock.test.ts 21 of 21, runner-lock-sweep.test.ts 1 of 1).
2. A RIDE THROUGH A PINCH OF THE BODY'S OWN WIDTH (the 8 locks left; mend 706af2a7). Where the room between
   a long prop's end and the ring's wall is the body's width to within 1e-9, the stride along the prop's
   edge let the Runner through, the reckoning of the ground then held it in the room, and it was through
   0.170 L beside its gate's place. Mend: `rideToward` reckons the ground once a stride (`reachOf`) and
   takes no stride that ends on another piece; it turns to the solid's other side, once for that solid, as
   where a wall holds it.
3. THE WEDGE (red 61135352, mend a7c83e22), found by the whole hunt alone, on the Open Field, at 2 locks of
   22,581 (LA1.7, the knight at (42, -38); LA4.2, the knight at (0, 22)). The lock's slide ends on the edge
   of the spots it may take: there a gate's own place TOUCHES a long prop that lies along the wall just
   inside it (the room between prop and wall is the Runner's width and a hair: 0.004 L more at the narrowest place
   of its way in, MEASURED at LA4.2 (0, 22)). The Runner comes in along the prop's edge; a third of a length from the gate its goal lies on
   the same edge, the straight way IS the edge's way, and `steer` chose the side to round the prop by the
   sign of a sum that is there nothing but rounding (1e-16), anew on each stride: it stepped to and fro and
   was never through (4 rides of 909,768). Mend: within `EDGE` (the file's own rounding measure) the side
   is the way's own, as it already was where the sum was exactly nothing. The same four places stood on
   the bosses' J 51 without my mends (MEASURED in a scratch test, not kept): the fault was in the tree
   before the hunt.

### MEASURED on f4f5650f (the cut merged), the whole measures

The whole hunt, `RUNNER_HUNT=all`, 8:56:24 to 9:18:43 PM MT, nothing beside it (on that commit's tree, before
it was committed): 3 of 3, 0 faults in 1,281,576 rides. With half the drawn gap 0.600 L
(the frame's stand-in, `ringGates`):

| Hunt | Locks | The ring slides | A gate left shut | Rides | To an open gate, outside the gap | To a shut gate, outside | Of them where a spot exists |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ABOUT THE GATE, a small prop | 1,464 | 132 | 0 | 17,568 | 0 | 0 | 0 |
| ABOUT THE GATE, a medium prop | 1,464 | 136 | 0 | 17,568 | 0 | 0 | 0 |
| ABOUT THE GATE, a long prop | 11,712 | 1,944 | 0 | 140,544 | 0 | 0 | 0 |
| ON MADE GROUND, a small prop | 1,680 | 192 | 0 | 20,160 | 0 | 0 | 0 |
| ON MADE GROUND, a medium prop | 1,632 | 288 | 0 | 19,584 | 0 | 0 | 0 |
| ON MADE GROUND, a long prop | 13,024 | 2,592 | 0 | 156,288 | 0 | 0 | 0 |
| THE FIELDS, Walled Courtyard (8 levels) | 38,504 | 34,312 | 1,696 (a pocket left at 360) | 462,048 | 0 of 451,872 | 10,176 of 10,176, 2.251 L at the most | 0 |
| THE FIELDS, Open Field (9 levels) | 22,581 | 15,865 | 0 | 270,972 | 0 of 270,966 | 0 | 0 |
| THE FIELDS, Bridge (7 levels) | 14,737 | 14,070 | 77 (a pocket left at 1,145) | 176,844 | 0 of 176,382 | 462 of 462, 1.705 L at the most | 0 |

Not through within the bound: 0. Over a prop or through a wall on a tick: 0. The longest ride 518 ticks.
On the Open Field 6 more rides began in a room the ring's middle cannot come to (below). The Courtyard's
lattice is 38,496 locks with 1,688 shut; the other 8 are the riders' builder's place, a level each (below).

THE TWO LINES OF BUILD-57 1 (d), by field shape, MEASURED on the lattice (seed 1 a level):
- The locks of a Runner's ring that find no such spot: Walled Courtyard 1,688 of 38,496 (4.4%) on the
  lattice; Open Field 0 of 22,581; Bridge 77 of 14,737 (0.5%). The test's own grid finds no free spot in the slide's reach at any
  of them.
- The rides in which a part of the Runner is outside the gap as it passes the wall: 0 of 899,220 to an open
  gate and 0 wherever a spot exists (0 wanted); 10,638 of 10,638 to the shut gate of the 1,773 locks where
  none exists (the 1,765 above and the 8 of the riders' builder's place).

### THE LEAD'S TWO ASKS OF 8:22 PM MT

(1) MEASURED by the kept test, a fault where it fails (`hunt`, "A GATE LEFT SHUT"), the whole hunt above:
- Bridge: a gate left shut at 77 of 14,737 locks; both gates at 0; the other gate is open at 77 of 77, and
  every ride to an open gate is through within the bound and inside the drawn gap (0 of 176,382 outside).
- Walled Courtyard: 1,696 of 38,504; both at 0; open at 1,696 of 1,696; 0 of 451,872 outside.
- THE KNIGHT: his own body, from where he stands at the lock, comes to the open gate's place at 77 of 77
  and at 1,696 of 1,696 (the test's own search: a grid of an eighth of his body over the ring's ground,
  the free places joined; a way narrower than the grid is not found by it, so "comes" is sure and "comes
  not" would not be).
- THE POCKET AT THE 20: it is made by the very solid that lies on the shut gate's place, at the far wall
  from the knight: its edge is 13.3 L to 16.2 L from his (at one lock, LA5.5 (48, -10.14), a second solid
  6.272 L from him makes another). At 12 of the 20 he stands 0.015 L to 0.100 L inside the wall beside the
  OPEN gate. No solid shuts him in: the solids do not move, so a place he walks to is a place he walks
  back from. A body across a pocket's mouth is rule 1 of addendum 007's (a boss's body blocks the way
  out); the Runner's kit has no rest and no attack that pins (the lead's standing order). No lock leaves
  the knight no gate: no fault of play found.
(2) The 20 locks, named by the whole hunt ("RUNNER GAP HUNT A GATE SHUT INSIDE THE WALLS", a line a lock:
the level, the knight's place which is the lattice place, the ring's middle, the slide, the solid on the
gate's place with its class, id and middle, the pocket's solids) and mailed to the boss builder, a low copy
to the lead, between 9:20:08 and 9:21:36 PM MT by the clock (the two mails' heads say "9:22 PM, clock read":
A FAULT OF MINE, the clock was not read for them):

| Level | The knight | The ring's middle | Slid, L | Gate shut | The solid on its place |
| --- | --- | --- | --- | --- | --- |
| LA2.5 | (22, -10.14) | (22.000, -1.600) | 8.540 | bottom | long, id 10, at (22.158, 6.940) |
| LA3.5 | (-18, 8.36) | (-18.891, 1.600) | 6.818 | top | small, id 6, at (-19.362, -6.950) |
| LA3.5 | (-12, -10.14) | (-11.451, -1.600) | 8.558 | bottom | small, id 1, at (-10.980, 6.950) |
| LA3.5 | (12, -10.14) | (12.000, -1.600) | 8.540 | bottom | long, id 3, at (11.404, 6.717) |
| LA3.5 | (20, 8.36) | (20.000, 1.600) | 6.760 | top | medium, id 10, at (20.822, -6.500) |
| LA4.5 | (-46, -10.14) | (-45.938, -1.600) | 8.540 | bottom | medium, id 28, at (-44.842, 6.500) |
| LA4.5 | (-46, -8.14) | (-45.938, -1.600) | 6.540 | bottom | medium, id 28, at (-44.842, 6.500) |
| LA4.5 | (-44, -10.14) | (-44.000, -1.600) | 8.540 | bottom | medium, id 28, at (-44.842, 6.500) |
| LA4.5 | (-36, 8.36) | (-36.000, 1.600) | 6.760 | top | long, id 15, at (-35.265, -6.491) |
| LA5.5 | (20, -10.14) | (20.723, -1.600) | 8.571 | bottom | long, id 10, at (22.034, 6.604) |
| LA5.5 | (20, -8.14) | (20.723, -1.600) | 6.580 | bottom | long, id 10, at (22.034, 6.604) |
| LA5.5 | (22, -10.14) | (22.000, -1.600) | 8.540 | bottom | long, id 10, at (22.034, 6.604) |
| LA5.5 | (32, -10.14) | (32.000, -1.600) | 8.540 | bottom | long, id 21, at (32.479, 6.866) |
| LA5.5 | (48, -10.14) | (48.000, -1.600) | 8.540 | bottom | medium, id 36, at (47.825, 6.500) |
| LA6.5 | (-32, -10.14) | (-32.838, -1.600) | 8.581 | bottom | small, id 15, at (-32.463, 6.950) |
| LA6.5 | (36, 8.36) | (36.000, 1.600) | 6.760 | top | long, id 21, at (35.075, -6.411) |
| LA6.5 | (38, 6.86) | (35.478, 0.339) | 6.992 | top | long, id 21, at (35.075, -6.411) |
| LA6.5 | (38, 8.36) | (36.627, 1.600) | 6.898 | top | long, id 21, at (35.075, -6.411) |
| LA7.5 | (10, -10.14) | (11.211, -1.600) | 8.625 | bottom | long, id 3, at (9.766, 6.670) |
| LA7.5 | (32, -10.14) | (32.000, -1.600) | 8.540 | bottom | small, id 21, at (32.600, 6.950) |

The solids on the gates' places: long at 11 locks, medium at 5, small at 4. At (38, 6.86) of LA6.5 the
solid makes no pocket by the test's count (its edge is farther from the wall than way_out_clear_L, and
still on the gate's place).

THE RIDERS' BUILDER'S PLACE (its mails of 8:03 PM and 8:29 PM MT, seed 88): ridden by name on every level
of the Walled Courtyard at seed 1 and said by the test. MEASURED, the same on all 8 levels (LA1.3, LA1.6,
LA2.3, LA3.3, LA5.3, LA6.3, LA7.3, LA8.3): the knight at (17.263, -0.763), the ring at (8.623, -0.763), slid
8.640 L (the reach of his body), the ring's outer edge over the map's wall; the bottom gate shut with the
yard's own pillar, id 2 at (7.5, 7.5), on its place; the top gate open and the knight's body comes to it.
So a gate can be shut by a thing of the map that is not its wall. A FAULT OF THE TEST, MENDED in f4f5650f:
its own check of a gate's place read the three prop classes alone and did not count a pillar; it now
counts every solid that is not the map's wall or gate, as `ringSpot` does. On the lattice no gate was shut
by a pillar (the shut locks stand at 1,688 with the pillars counted; the pockets left rise from 0 to 360).

What shuts the gate at those locks (a scratch reading of the lock alone on 281a6220, not kept):
- Walled Courtyard, all 1,688: the ring's outer edge is over a map's wall (rule 5 gave way by the least,
  the slide at the body's reach) and the gate's own place lies beyond that wall: the top gate at 808, the
  bottom at 880, never both.
- Bridge, 57 of 77: the ring's outer edge over a map's wall, a prop on the top gate's place (the riders'
  builder's kind). The other 20: the ring WHOLE INSIDE the walls, its middle on the bridge's line (slide
  6.5 to 8.6 L), a prop on a gate's place and a pocket left as well: rule 4's way. Never both gates.
- This differs from the riders' builder's 5 places (STATED by him, 8:03 PM MT: at all 5 the ring's outer
  edge is over a wall) in the 20 alone; mailed to the lead in one line at 8:16 PM MT.

The real loop, `RUNNER_RING=all npx vitest run tests/sim/boss/runner-ring.test.ts`, 7:53 to 7:56 PM MT: 3 of
3. THE RIDES, 10 seeds a level, 240 fights, all end by the gate: Walled Courtyard 80, Open Field 90, Bridge
70; the gate taken was open at the lock at 240 of 240; a part of the body outside the gap: 0. THE LOCKS, 50
seeds a level, 1,200 locks: `ringSpot` at the knight's place of the lock's tick gives the locked ring's own
spot at 1,200 of 1,200.

STATED by the lead (7:05 PM and 8:00 PM MT, the riders' builder's measures, not mine): on J 51's tree 600
fights, on the cut 2,400, all end by the gate; wherever a spot exists, 0 rides outside the gap. RULED by
the lead: a lock where the map's wall leaves no ring that holds the knight counts as no such spot, rule 5
stands over the gates; at the prop places the same ("No prop moves that spot").

### The two picks of the bosses' J 51, named beside the finding

- `src/sim/boss/index.ts` l.493 (`ringGates`): half the drawn gap is the Runner's own body radius until
  its painter names the width. Every number above is read with that stand-in: "outside the gap" is
  "anywhere but on the gate's own place". A wider gap can only lower the counts at the shut locks; the
  counts to an open gate are 0 at the narrowest gap there is.
- `src/sim/boss/index.ts` l.374 (`ringSpot`): where no spot in reach is free, a pocket counts before a shut
  gate. The Bridge's 20 locks inside the walls are that order at work: a pocket and a shut gate are both
  left, and my grid finds no spot free of both.
- Mine, new: `src/sim/boss/runner.ts` l.187 (`runnerLeaves`, BUILD-57 l.10), above.

### What the hunt does not measure, and what it found beside its question

- A START IN A ROOM. On the Open Field a long prop along the wall, away from any gate, each end nearer the
  wall than the Runner is wide (and farther than way_out_clear_L, so no pocket by rule 2), shuts a room
  off. The test's hand began 6 rides of 270,972 in such a room (5 locks of 22,581): the Runner was through
  where it stood, up to 8.495 L from its gate. Counted and printed apart, NOT held. UNKNOWN whether a
  Runner comes into such a room in play: none of the 240 real-loop rides did, a charge stops at the first
  solid, and since mend 2 its own ride takes no stride off its piece of ground; its flight (`fleeStep`) is
  not held to that. Asked of the lead with my pick (leave it; build nothing).
- The hunt rides the Runner's last ride alone, from places the test chooses; the whole fight is THE RIDES.
- The test's grid (half a body) finds no spot narrower than itself; "the test's grid finds no spot" is not
  "no spot exists". At the 1,765 locks the lock's own search finds none either.
- Seed 1 a level: the field's props at one seed. The riders' builder's measure is the seeds (100 a level).
- The gap's width is a stand-in (above).

### The stored rides

`node tools/replay.mjs` on the nine stored rides, 7:40 to 7:46 PM MT on a7c83e22 (before the cut's merge):
8 of 9 equal; `judged/la1-1-none-seed-20261202-wide.json` differs at checkpoint 102 of 125 (world tick
38,427). NOT by my mends: with role.ts as it stood before mends 2 and 3 the same checkpoint differs with the
same played hash (f8e20933b1d4980d); the ride is equal on the bosses' J 51 2f0247b3 and differs on b4a3e251
(J 51 merged into f2add01a, before the hunt), and those two trees differ in `src` by the weapons'
`frame.ts` and `mutation.ts` (f0653b33, no Smite on a part that is a thing) and by words of role.ts alone
(read by `git diff`). So the ruled change of Smite moves that one ride; the cut holds it (cb8f8e73), and
the lead's mail of 7:34 PM names the nine stored rides as made anew in t43's join. On the cut itself the
replay is expected red (the old data set) and was not run again.

### The whole run

MEASURED, the whole run ALONE on the measured code `f4f5650f117c3d4c009bdef1e6322a55d2aa1708` (nothing
beside it on the machine but reads of files; no test, no write of a tree): 9:20:08 PM to 9:59:14 PM MT,
`nice -n 15 npm test`: plan-values --check and tsc --noEmit 0; vitest 1,124 files, 1,121 passed, 3 failed;
17,759 tests, 17,655 passed, 5 failed, 6 expected fail, 78 skipped, 15 todo; 2,337.02 s. The 5 red are the
cut's own, none of mine, and are green on main (below): `tests/ui/words-made.test.ts` (3, the stored rides
la1-1-all-seed-0, la1-1-none-seed-0, la1-1-none-seed-3 in the window ipad), `tests/world/sheets/held.test.ts`
(1), `tests/world/sheets/passed.test.ts` (1). `npm run build` 0, ended 9:59:28 PM MT.

The whole run before it, on `281a62201355a11c76afb6cb07da63722ab7d76d` (the same src; f4f5650f moves the
hunt's test file alone): 8:15:37 PM to 8:54:58 PM MT, alone, 1,124 files, 3 failed (the same three files),
17,655 passed, 5 failed, 6 expected fail, 78 skipped, 15 todo, 2,353.64 s; build 0 at 8:55:13 PM MT. It
crossed the lead's disk window of 8:42 to 8:43:40 PM MT and ended with the expected reds alone, so it stands
by his word of 8:57 PM.

THE MERGE OF MAIN lies above the measured code: `290742fa9890756e0102aae8f91db946f350641c` holds main
`aad6367d97d430eb96b43568613295a3f8cc0951` (PROGRESS update 27; it holds the main the lead named,
e72159e37b65f10ae78241cfa8d759b338da1fe3, T43 landed) by a merge, no rebase, no force. My rev touched no
file of src since the whole run of f4f5650f: the merge brings main's own files alone (41 paths; of src:
`src/contracts/world.ts`, `src/sim/contract/README.md`, `src/world/sheets/pack.ts`,
`src/world/sheets/packs.json`). MEASURED on the merge, no whole run: tsc --noEmit 0 (10:00 PM MT); 9 files
of 9, 80 tests of 80, 10:00:15 to 10:04:45 PM MT, 267.16 s: runner-gap-hunt (the share), warlord-la1,
runner-lock, engine-math, no-clock, sound/owed, and the three files red on the cut (sheets/held,
sheets/passed, ui/words-made), green here. `tests/sound/owed.json` by the sound's own tool
(`SOUND_OWED_WRITE=1`): 4 of 4, the file unmoved (`git status` empty). THE PROBE (never committed): 7
errors, 0 in `src/sim/boss` less `lords/`. `node tools/picks.mjs`: 1,953 picks in 406 files
(`work/PICKS.md` put back, not committed). Free disk at the hand-in: 9.0 G of 25 G (`df -h`, 9:59 PM MT).

### QUESTIONS, each with my pick

1. THE LEAD'S OF 7:05 PM: does the Runner leaving at the map's wall, short of the ring's gate, read as an
   escape? MY JUDGEMENT: no. It is gone at a wall of the map where no gap is drawn: the gap's own place
   lies beyond that wall, by up to 2.251 L on my lattice (1,688 of 38,496 Courtyard locks, 4.4%; 48 of 400
   real-loop locks at 50 seeds a level, 12%). It reads as a boss that vanishes into a wall. MY PICK, not
   built: where the gate farthest from the knight lies beyond a map's wall, the OTHER gate unbars; MEASURED:
   at all 1,688 the other gate is open (both gates shut at 0). A PICK on ENEMIES-bosses.md l.542 ("the gate
   farthest from the knight unbars"), which names no gate beyond a wall. Its cost: the Runner then rides
   toward the knight's side. The same would serve the Bridge's 77 (both gates shut at 0). Nothing is built
   before the lead's word.
2. A START IN A ROOM (above): my pick is to leave it and build nothing; if the lead wants it shut, the
   lock is the boss agent's (a third count beside the pocket and the shut gate), and the word he would ask
   is mine to give.

### Still NOT DONE

- The real-frame case of a tick (`tests/sim/boss/tick-no-hit.test.ts`, it.todo).
- Whether a test of mine reads the boss agent's order on the killing tick (82600c95): UNKNOWN, not read.
- O895; SIGNS A's A2 and A3 (O857); the pipeline's optional asks of 5:48 PM MT.

## AFTER THE SECOND SHA: taken; the list for the data's check (Dec 4, 2026, 4:00 PM MT)

No line of src or tests moves in this commit: the report alone.

- The lead, 3:53 PM MT: `514490eae011cdcd03edb4c56e9ecd4b98998f99` is TAKEN for the round after, in the
  place of 8bc59882. Q1 YES (the Skylord out of the view says 'out'). Q2 YES (the Marksman's unseen leap
  says no pose). The three new picks stand. STATED by the lead: the pipeline's DV42 (`bd54999a`) lays the
  bounds on the five shares.
- By his word I mailed the pipeline's builder (clock read 4:00:15 PM MT before it; the mail's own
  first line says 4:01, written ahead of the clock) the counts read as a loop's bound and the
  divisors, one line each with its bound (by reading on 514490ea; none run at a bad value): the kit cards'
  counts M1, M2, M3, R1, R2, W1 Tell, S3 Strike, Bo1 (whole, at least 1, finite); boss_helper_cap of each
  role; the Runner cards' `.spill.pouches`, `.spill.coins` and every coins setting handed to its spill
  (whole, at least 0, finite); `pouch`, `coin` above 0; speed_run, knight_ride_speed_L_s,
  skylord.swoop.pace_L_per_s, R3's long_L, the Skylord cards' `.roll_len_L` (above 0, finite); every `_s`
  read through ctx.ticks (at least 0, finite).
- CORRECTION to the section below (THE ORDER OF 2:02 PM): `/ kit.helperCap` (bombardier.ts l.450) and
  `/ kit.call.marks` (warlord.ts l.556) at 0 are NOT a fault: each stands inside a loop that runs no turn at
  a count of 0, so nothing is divided. W1 Strike count (the guards) and Bo3 Tell count are safe at any value
  (held under the cap; a slice of four). Two divisors that section did not name: `runner.ts` l.775
  (R3's long_L) and `warlord.ts` l.846 (the Muster's pace, speed_run by the ride speed).
- The weapons' builder, 3:59 PM MT (STATED): agent/weapons is `a56a07172d90f33886f0141fa74a9a9b7f28e912`
  (8de7f819 + trial/t41 19c2c122 + one new test file); its one red is my l.172, which my sha moves.
- The boss's builder, 3:46 PM MT (STATED): his union 9f79bf0c holds dd02a81e (Role.shut); no line of his
  frame's files writes `Enemy.pose` on a body (the lords' files he did not read).

## THE SECOND SHA: the weapons' mend, the body's pose, the shares held, Role.shut (Dec 4, 2026, 3:44 PM MT)

For the round after, by the lead's mails of 2:01, 2:02, 2:03, 2:39 and 2:56 PM MT. ONE sha: the hand-in
of 1:53 PM (`8bc59882d191a80dcf7a8d40b3dd213f9bf59985`) + the weapons' handed sha by a merge + main by a
merge + the trial's head by a merge + the builds below. THE HAND-IN is the sha of this report's commit, in
my mail; the code under it is `9796127714a357d71df51468a414554d3ce3e30e`. `src/data/MANIFEST.json` does not
move (MEASURED: `git diff origin/trial/t41 HEAD -- src/data` is empty).

**What it holds**, oldest first (each build red first and its own commit; counts MEASURED at the commit):

| Commit | What |
| --- | --- |
| `279bb1952` | Merge of the weapons' `8de7f8192ca703b025298ac110127d48c98a79c7`. |
| `b8b0c1c65` | The standard's case (one topple pays no kill effect by a bar of its own) is green over the mend; `warlord-la1.test.ts` l.172 moved over it (2 files, 30 passed, 1 todo). |
| `5b366762f`, `3e5a33bc4` | The Skylord's body says `Enemy.pose` (red: 1 failed, 26 passed). |
| `f4c50ef4b`, `9685c92b2` | A body a beat takes under says 'under' (red: 3 failed, 103 passed, 2 todo). |
| `23774e68c`, `f227ae9f5` | The Runner's count of spills ends by its own bound (red: 2 failed, 48 passed). |
| `0971d0f1c`, `64503caf3` | Three shares held in the code (red: 7 failed, 101 passed, 2 todo). |
| `ded253888` | Merge of main `a54155291fac91162d53f0ffaf8e611070722d58`. |
| `271f3199b`, `dd02a81e2` | `Role.shut`, the boss's builder's ask of 2:37 PM (red: 8 failed, 106 passed, 2 todo; green: 114 passed, 2 todo). |
| `979612771` | Merge of trial/t41 `19c2c122991fa47588853dd9fd7093ef282a8f51`. No conflict in any of the three merges. |

### MEASURED

- THE WHOLE RUN, alone, niced (`nice -n 15`), on `9796127714a357d71df51468a414554d3ce3e30e` (it holds
  19c2c122 by a merge, so the head is the union), 2:58:13 to 3:35:08 PM MT: `npm test` exit 0;
  plan-values --check passed; `tsc --noEmit` clean; vitest **1,049 of 1,049 files passed; 16,637 passed,
  6 expected fail, 77 skipped, 15 todo, 0 failed**; 2,206.06 s. `npm run build` exit 0 at 3:35:22 PM
  (dist/ 3,655 files). No red file to name.
- TWO RUNS THROWN AWAY, both stopped by my own hand for a new base, neither worked beside: on
  `64503caf` (over 0592589f), 2:22:28 to 2:43:59 PM, stopped at the landing mail (red so far: bar-view's
  five, the trial's own); on a scratch union of `dd02a81e` with trial/t41 `aff077ff`, 2:52:32 to 2:57:39 PM,
  stopped at the mail that named 19c2c122 (red so far: one case of a pack test, "holds what lies in
  public/assets/ui/ ... to the sources as they are now"; the sheets' packs came with 19c2c122, and the
  whole run above holds it green).
- Quick list (tests/sim/boss, engine-math, no-clock, tests/sound): on `64503caf`, 2:17:01 to 2:22:12 PM,
  202 of 202 files, 3,482 passed, 10 skipped, 9 todo; on the scratch union with `aff077ff`, 2:47:07 to
  2:52:12 PM, 206 of 206 files, 3,551 passed, 10 skipped, 9 todo.
- THE NINE STORED RIDES (the capture's `56127fd8`, in 19c2c122), `node tools/replay.mjs` on the three of
  replays/ and the six of judged/, 3:36:41 to 3:42:49 PM: **9 of 9 equal at every checkpoint and at the
  end. None moves** (all nine are LA1.1, the Breaker's; no role of mine is in them). UNKNOWN: a stored ride
  of a land of my roles; there is none.
- The sound's owed tool (`SOUND_OWED_WRITE=1 npx vitest run tests/sound/owed.test.ts`): 4 passed, the tree
  clean after it. THE PROBE (never committed, `git checkout src/sim/contract` after): 7 errors overall, 0
  in src/sim/boss (the seven: contract/modules.ts 1, world/rider/dev/level.ts 1, contract3c.test.ts 1,
  integration/solid-to-be.test.ts 2, integration/solid-to-be.ts 2).

### THE ORDER OF 2:01 PM: the body's pose

`skylord.ts`: one setter `aloft(own, body, air)` writes the bag's `air` and the body's pose together;
seventeen writes go through it or beside it (sixteen calls and the fight's begin). The message of commit
`3e5a33bc` says "sixteen"; seventeen is the count. The test (`skylord.test.ts`, "says where its body is")
rides a whole loop and the Pass's breath and holds, on every tick, pose === 'air' while own.air is 'air',
'out' while 'out', and no pose on the ground.

THE READERS OF `Enemy.pose`, read by `git grep` on 0592589f, on 8de7f819 and on this head:

- Code that reads it: `src/sim/enemies/ridges.ts` l.206 (`overlapped`, the Sand Ridges of LA4);
  `src/sim/enemies/elites/play.ts` l.1430 (the Burrower's crest; l.160 reads 'under' of the Burrower alone);
  the enemies' own writer (`index.ts` setPose, for bodies of owner 'enemies' only);
  `tests/sim/enemies/land-rules-ride.test.ts` l.117.
- Comments only: `contract/hits.ts` l.8, `contract/solids.ts` l.37, `weapons/frame.ts` l.1091 to 1094,
  `rider/index.ts` l.1927. `src/world`, `src/scenes`, `src/app`, `src/ui` read `BossFight.pose`, never
  `Enemy.pose`.

What changes once the pose is said, one line each:

- A HIT on him: nothing. The weapons read `Enemy.targetable`, written as before.
- A PUSH: nothing. No push reads the pose.
- A SOLID: he is held by none today and by none after (the Skylord reads no solid: `holdInRing` and
  `inWalls`). What changes: a ridge (LA4's land rule, the Burrower's crest) whose tell ends under him while
  he is in the air or out of the view now RISES, where today it crumbles; on the ground he is counted as
  today.
- HIS SHADOW and the scene: no reader, nothing drawn moves.
- No STOP case: no hit that lands today is taken from the rider, and he passes no solid that holds him today.

Any other body aloft or under the ground in a role of mine:

- `Beat.under` (`beat.ts`; used by SIGNS A's Sand Strider in `runner-la4.ts`, LA4 being the land of the
  Sand Ridges): writes 'under' from the tick the body goes under to the tick it comes up, and then what the
  body said before (`Interlude.under.pose`). Edge, NAMED and UNKNOWN (not measured in a fight): a ridge may
  now rise over a Strider under the ground, where today it crumbles.
- The Marksman's unseen leap (LA7 "through the arches (unseen ...)"): says NO pose. She is on the ground
  behind arches, neither aloft nor under. QUESTION 2 below.

### THE ORDER OF 2:02 PM: the shares

- `runner.ts`: `partsLost(from, lost, parts, whole)` and `spillPays(kit, own, pouches, coins)`; the loop
  runs under `Number.isFinite(parts)` and ends at the first part that pays nothing or adds no gold. The
  test (`runner.test.ts`, "the Runner's gold on a share the plan does not hold"): 0, 1e-9 and NaN, each
  under a counter of turns; at the plan's own share nothing moves.
- `warlord.ts`: `heldShare` holds `warlord.banner_guard_share` between nothing and the whole (over the
  whole: a guard takes nothing; under nothing or NaN: the whole); the standard with a bar not above nothing
  is no target and has no body (`tend`).
- `bombardier.ts`: a blast of its own takes health only where the loss is above nothing and under the
  body's health; under nothing or NaN it takes none and adds none.
- NAMED, not mine: `boss_kill_proc_every_share` at 0 is `src/sim/weapons/frame.ts` l.555, the weapons'.
- NAMED for the data's bounds, NOT held in the code (a count read as a loop's bound, a pace read as a
  divisor): the Marksman's `c.count`; the Runner's caltrop `c.count`, the spill's pouches and coins; the
  Warlord's `kit.call.marks` and its guards; the Skylord's count of fliers; the Bombardier's
  `kit.helperCap`; `bombardier.ts` l.873 `length / kit.runLs` and `skylord.ts` l.647
  `lane.length / kit.swoop.paceLs` (a pace of 0 gives ticks without end, and is not JSON-safe);
  `/ kit.helperCap` and `/ kit.call.marks` at 0.

### THE ASK OF 2:37 PM: Role.shut

`role.ts`: `shut?(state, ctx, fight, body): boolean`, true while the plan calls the body invulnerable
(LA4-scorched-wastes.md l.187 "invulnerable while submerged"). `beat.ts`: `Beats.shut(fight)` is
`Interlude.under` not null; false with no bag yet. The five roles answer with it. A method: no state and no
stored ride moves by it (MEASURED: the test compares the state's JSON before and after the asking). The
ruling R117 I hold as STATED by the boss's builder; the lead's own mail of it did not come to me. The
frame's side (a status's tick on a body that is no target and is shut deals nothing) is his.

### PICKS (3 new, each a comment that opens with the word and cites its plan line)

1. `src/sim/boss/skylord.ts` l.514: 'out' is written while the bag's `air` is 'out' (ENEMIES-bosses.md
   l.433 "it climbs steeply out of the view; its shadow shrinks to a spot"; E3 names 'out' for a boss that
   climbs out). The order names 'air' alone. QUESTION 1.
2. `src/sim/boss/runner.ts` l.1311: a share that makes no whole count of parts (0, NaN) spills nothing
   (l.545 "each time it loses a fifth of its health").
3. `src/sim/boss/warlord.ts` l.1046: a standard whose bar is not above nothing is no target and has no body
   (LA1 l.148, l.149).

### QUESTIONS, each with my pick (built on the pick)

1. The Skylord out of the view: 'out', or 'air' as the order's words say? PICK 'out' (E3's own word for it).
   No reader tells the two apart today.
2. The Marksman's unseen leap: a pose? PICK none.

### CORRECTIONS to my own words

- Commit `3e5a33bc`: "sixteen" writes; SEVENTEEN.
- Merge commit `279bb1952`: "l.172 red on this merge alone" is STATED (the weapons' builder's run), not
  measured by me.
- The standard's case red (25 kill effects by one topple) was MEASURED on a scratch on `8d7e6e2a`'s tree
  at 1:10 PM; on this sha it is green.

### NOT DONE

- The real-frame case of a tick (`tests/sim/boss/tick-no-hit.test.ts`, `it.todo`): waits for the boss's
  builder's frame handing `hit` at `role.hit` (his 428cfa38) on a head I may build on.
- `tests/sim/boss/still-knight.test.ts`: NOT touched by any commit after 8bc59882; its merge is the boss's
  builder's.
- The boss's builder's mover of 2:52 PM (the killing hit said after `died()`): UNKNOWN whether a test of
  mine reads that order; his union's run tells, and I move the line he names.
- O895; SIGNS A's A2 and A3 (O857): open as before.

## AFTER BUILD-57: a tick is no hit, the two died(), runnerLeaves, the lead's check on the still knight (Dec 4, 2026, 1:53 PM MT)

On the hand-in of 12:52 PM MT (`3f90e40d76b36044ec67809d52f2a053d4043755`, taken by the lead at 12:57 PM
MT for the round after), same base (`origin/trial/t39` `0592589fb65cbc9928d859da74709862bbc6639e`; nothing
merged since). Each build red first and its own commit. THE HAND-IN is the sha of this report's commit,
in my mail.

**NEW IN THE SEAMS' LIST** (all in files of mine; nothing of SIGNS A's or B's moved):
- `Role.hit?(state, ctx, fight, body, dealt, hit?: EnemyHit)` (`role.ts`): the sixth word is the hit as
  boss.damage was handed it; `isTick(hit)` (`role.ts`) is true for a hit of the kind 'status'. Left out:
  a weapon's own hit, as every hit was before. THE FRAME DOES NOT HAND IT YET (the boss agent's three
  calls of role.hit in src/sim/boss/index.ts; agreed with him by mail, 12:56 PM MT: his first rev on a
  head that holds this role.ts). Until then nothing of this section's point 1 is in the game.
- `rideGoal(g, ring, r, to, from?)` (`role.ts`): the place a ride for `to` ends on; `rideToward` heads
  for it and no other.
- `runnerLeaves(g, ring, r, gate, from?): Vec` and `runnerGatePoints(ring): { top, bottom }`
  (`runner.ts`), asked by the boss agent for the ring's lock (12:56 PM MT): where a Runner of radius `r`
  passes the wall at a gate. `gate` is the gate's point on the wall, as the Runner's own state holds it.
- `died()` of the Marksman and of the Skylord set the body where it is next seen (point 2).

**1. A TICK OF A STATUS IS DAMAGE AND NEVER A HIT** (BUILD-57 point 4, F1 to F3).
- RED `0d650cc6dea2c539273057d80ae1a7082397265f`: tests/sim/boss/tick-no-hit.test.ts 2 failed, 1 passed,
  1 todo. The red test found one fault more: the wrapper that stamps a role's card (`stamped`, role.ts)
  dropped the sixth word.
- THE MEND `3a4f171fed843656bd81d561f47b5bd8ef1701c4`: F1, a fallen block's target (skylord.ts hit()): a
  tick refills the part's bar and is told to no signature (`struck`). F2 and F3, the land's placed
  target (warlord.ts hit()): a tick refills the clapper's bar and rings nothing (`rung`), on its own tick
  or in a later window. STANDS: the standard sums a tick as a weapon's (the card sums damage).
- WHETHER F3'S TIMES REACH (the lead's UNKNOWN): UNKNOWN still. I measured no real Bleed on the Bell
  Captain's clapper in the real loop; the role's side is shut whether they reach or not.
- THE SAME RULE ON THE BOSS'S OWN BODY, A PICK (at the line in beat.ts, on point 4's own words "asks for
  a hit made from a place"; the point is headed THE PARTS and rules no body). RED
  `b6bafad38ebf4e071aaf890f3c3a69191620ea86`: 5 failed (the five roles), 3 passed, 1 todo. THE MEND
  `c7c5edc6f239bf2d20239534bf3286ff6ce997b5`: `bt.hit` of beat.ts takes the hit and tells a tick to no
  signature's `hit`; the five roles hand it on. Six signatures answer that seam by where the rider
  stands as the hit lands (runner-la2, runner-la5, skylord-la2, skylord-la5, warlord-la2, warlord-la5):
  none of their files is touched. The health a tick takes is still theirs by `beat`, asked at every
  joint; the Runner's spill goes by its health and counts a tick. If the lead says no: revert that one
  commit and its red.
- NOT DONE: the real-frame case (a real Bleed on the Ember Wyrm's slab and the Bell Captain's clapper
  through boss.damage) is an `it.todo` of tick-no-hit.test.ts until the frame hands the hit.

**2. A BOSS'S DEATH IS SEEN WHOLE** (BUILD-57 point 3 (d); the plan agreed with the boss agent, 12:19 and
12:56 PM MT: the frame's die() calls the role's died() before it lays the pile, the chest or the event,
and reads the body's place after it; that hold of the frame is his, red first).
- THE MARKSMAN. RED `6a12a5ad9f2f40b2f19364430710aa4540b8f6f6` (1 failed: she lay between the leap's two
  ends, no target). THE MEND `b60f0f487fc567af8466e7f27d80da04559a4370`: killed in the strike of a leap
  her signature called unseen she is set at her leap's landing, a target again, before the signature is
  told (`ended`). The landing is the leap's own end, cut at a solid on its way: a place she stands on. In
  the TELL of an unseen leap she is seen and stays (`unseen` stands in the bag from the lock: my first
  mend moved her there too; found by reading, a case added, and it bites: MEASURED red without the
  phase's check). A leap that is seen leaves her where she is.
- THE SKYLORD. RED `02f06a5506cb71412651ad1b571d67f44a5b5446` (1 failed: air 'out', no target). THE MEND
  `8d7e6e2ae8c3f41fba66fe1b4041ce40fb627aa7`: killed out of the view it is set air 'air', a target
  again. Its shadow's place IS the body's own place, held inside the ring's wall and the map's on every
  tick: nothing steps. In the view it dies where it is.
- IN ONE LINE, as the lead asked: the role's died() sets the body where it is next seen (her leap's
  landing; the air over its shadow), a target again, and the frame pays once there.
- THE STORED RIDES THAT MOVE (BUILD-57 3 (e)): UNKNOWN. A ride moves only where a tick kills a boss in
  one of the two states; I ran no replay on this head (`node tools/replay.mjs` not run).

**3. runnerLeaves** `11311504212d889f1c42feae589ceda108326a8c`. No motion changed: the ride and `toGate`
read the same two functions. tests/sim/boss/runner-gate-prop.test.ts, 4 new cases: the gates' points are
the state's own; with no prop it is the gate's point drawn in by the body and the ride ends on it; with
the made case's prop before either gate, told from where the body stands on every tick of the ride from
four starts it is one place, free, and the ride ends on it.

**4. THE STILL KNIGHT, the lead's rulings of 12:57 PM MT** `3345c32c5be30b7260bc1b468eca90d50c969ae5`
(tests/sim/boss/still-knight.test.ts, comments and todos only, no expect moved).
- (a) THE RUNNER: no bound. "BUILD-55 point 3 forbids a place to win from without playing; a knight who
  stands still against a Runner wins nothing: the Runner flees by its cards' When and its fight ends by
  its leaving." The todo stays with this reason beside it.
- (b) THE PLAIN WARLORD: "the kit as the plan writes it, while its guards lay the danger". Its todo is
  ended by the ruling (1 todo in the file, was 2); the expect on its guards' danger tells stands.
- THE CHECK ASKED (scratch, never committed; real loop, seed BED_SEEDS[0], the knight sends nothing, his
  health and the boss's filled every tick; LA1.6 fight 2 and LA1.8 fight 0 plain, LA1.9 fight 2 and
  LA1.10 fight 0 stronger; the middle and (3, 2)). MEASURED 12:58 to 1:00 PM MT on `3a4f171f`:
  - The last guard never stays dead: with his weapons as they are, in 180 s the guards are never all
    dead on LA1.6, LA1.8, LA1.9 (2 to 6 alive at each 5 s mark); on LA1.10 once, for 3.1 s.
  - The made case (from 20 s every guard is held at a thousandth of its health, 120 s): all dead 20
    times (plain), 12 times (stronger); new ones back after 0.1 to 3.4 s (plain), 0.0 to 9.8 s (stronger).
    The longest time with no tell of a danger AND no hit on him: 7.55 s (LA1.6), 5.08 s (LA1.8, middle),
    6.25 s (both stronger). The longest with no tell of a danger alone: 17.78 s, 14.35 s, 13.85 s.
  - With guards at full health he is hurt mostly by TOUCH, which has no tell: 336 to 349 contact hits in
    180 s against 3 to 8 told attacks; the longest with no danger tell 53.50 s (LA1.6), 47.83 s (LA1.8),
    with neither tell nor hit 4.03 s and 4.45 s. A CORRECTION of my word "attacked by its guards' tells".
  - TAKEN by the lead, 1:02 PM MT: no red; the guards' touch is the enemies' kit.

**5. THE STANDARD'S BAR AND THE KILL EFFECTS** (the lead's line asked, BUILD-57 point 4 (d)). MY LINE OF
12:55 PM MT: the weapons' `stepped` counts the form 'part', so the standard pays kill effects by the
steps of its own bar. RULED 1:01 PM MT: "A PART PAYS NO KILL EFFECT BY A BAR OF ITS OWN"; the mend is the
weapons' builder's. MINE, as ordered: one case, red first on a scratch (kept out of the tree): struck
alone through one whole raise, the weapons' `killEffects` on the standard sum to 0. MEASURED RED on this
head: 25 for one topple. Agreed with the weapons' builder (1:07 PM MT): he names me his sha, I merge
it, move tests/sim/boss/warlord-la1.test.ts l.172 (`stepped(part)`) to false and add the case; my
hand-in then carries his under it. NOT IN THIS HAND-IN.

**MISTAKES OF MINE IN THIS STRETCH.** (1) My mail to the boss agent headed 12:58 PM MT was written at
about 12:55 PM: I had not read the clock. (2) My mail to the lead of 1:00 PM MT named a sha "5ea1c..."
that is no sha; corrected in the next mail with the two true ones. (3) The Marksman's first mend moved
her in the tell too; caught before the push. (4) My mail to the weapons' builder headed "1:46 PM MT (clock
not read)" was written at about 1:31 PM: a time guessed from my waits. A read of the clock costs nothing
beside a whole run; I read it from now on, always.

**MEASURED ON THE HAND-IN.** Head of the code `c7c5edc6f239bf2d20239534bf3286ff6ce997b5`; this
report's commit moves nothing but this file.
- WHOLE RUN, ALONE, niced (nothing beside it on the machine but one read of its own log at 1:42 PM MT and
  two mails): 1:17:23 to 1:51:35 PM MT. `npm test`: plan-values --check and tsc --noEmit clean; vitest
  989 files, 988 passed, 1 failed; 14,730 passed, 5 failed, 6 expected fail, 56 skipped, 15 todo;
  2,044.96 s. THE ONE RED FILE is tests/bots/bar-view.test.ts (5 of 17), the trial's own on `0592589f`,
  not mine (the lead's mail of 12:31 PM MT; its mend `eeb09f67` is not merged, as ordered).
- `npm run build`: exit 0, 1:51:48 PM MT.
- QUICK LIST (tests/sim/boss, engine-math, no-clock, tests/sound) before it, 1:12:23 to 1:17:10 PM MT:
  202 of 202 files, 3,465 passed, 10 skipped, 9 todo.
- THE SOUND'S OWED TOOL (`SOUND_OWED_WRITE=1`): wrote nothing. THE PROBE (never committed): 7 errors
  overall, 0 in src/sim/boss less lords/.
- NOT RUN on this head: `node tools/replay.mjs`.
- STATED, not measured: nothing of point 1 or of the two died() is reached in the game until the boss
  agent's frame hands the hit and holds the place after died().

## AFTER THE TRIAL'S BASE: the Skylord held by his circle, three walks that stood for ever, the lattice measure (Dec 4, 2026, 12:52 PM MT)

The lead's three builds of 11:23 AM MT, each red first and each its own commit, on the union with the
base of the next round, `origin/trial/t39` `0592589fb65cbc9928d859da74709862bbc6639e` (the lead's mail of
11:58 AM MT). THE HAND-IN is the sha of this report's commit, in my mail. The merge of the trial's head
(`5f97ca2bc`) changed no file of mine under src/sim/boss (MEASURED: `git diff` of my eight role files over
the merge is empty); src/data/MANIFEST.json moved with the trial's head, not by me.

**1. THE SKYLORD IS HELD BY HIS CIRCLE** (the manager's BUILD-55 point 3; the lead's yes of 11:07 AM MT).
- RED `a2dc3571dbfcf9cfe42c1985d4f404f6c594a507`: tests/sim/boss/skylord-map-wall.test.ts 1 failed, 8
  passed of 9: his circle lay over a map's wall, held by his middle alone.
- THE MEND `c2e61e516f88c2c520a56c8ec512ed96aff74934`: `inWalls(state, at, r)` takes the body's radius at
  every place it holds: the opening's goal, a card's stand (`before`, `staggers`), the tear at the ring's
  wall, the hold on every tick, and the dive's start. A perch or a dive whose lane's own place would lay
  the circle over a wall is at the nearest place inside; the lane's mark and what hurts run the lane as
  the card says. Between two facing walls nearer than the body is wide: the middle. No step in a frame
  (each place is held on the tick it is set, so he lands where he flew), no knight moved, no number typed.
  The PICK at `inWalls` (BALANCE-feel.md l.332) is rewritten, not new.
- EXPECTS MOVED WITH THE RULE, said plainly: the opening and the two stands at a wall are asked at the
  wall less the body's radius (they were asked at the wall's line); a perch and a dive's start whose
  circle stands against a wall are asked at the lane's own place held by the circle; every other perch
  and start is asked as before, word for word. MEASURED: 9 of 9 (64 plays, the circle touches a wall in
  64, 6 perches and starts held against one).
- A CORRECTION OF MY LINE 3 OF 10:51 AM MT (below): I wrote that his perch "needs nothing". Wrong: the
  perch and the dive's start stand `inside_L` ALONG THE LANE, so on a lane that meets a wall aslant the
  circle could lie over the wall. The hold on every tick now holds them.
- A CORRECTION OF MY LINE 4 OF 10:51 AM MT: "the Skylord is aloft" as a reason his body shuts no corner
  was wrong. In its rests he flies at the rider and stops where his body meets the rider's.

**2. THREE WALKS WITH NO CLOCK OF THEIR OWN** (the lead's (2): hug "only if a made case stands"). Made
cases stand, so it is built.
- THE HUNTS, scratch, never committed: `rideToward` alone, with no hug, by a prop at the ring's wall: 515
  of 402,873 rides stood for ever; with hug 0 of 402,873 (the longest 917 ticks of a bound of 2,121). The
  Warlord with its phase set by hand: the ride to its standard 149 of 84,446, the step back 279 of 84,446.
- RED `9f051eba4`: tests/sim/boss/walk-wall-prop.test.ts, three sweeps of 4,377 walks, 3 failed of 3:
  the run to the standard 6 stand; the step back after a Reave 17; a stand's coming body (beat.ts) 12.
- THE MEND `b10a84619`: the run to the standard (warlord.ts, `toBanner`) and a beat's coming body
  (beat.ts) ask `hug`, as the Runner's gate ride does: 0 and 0 stand (the longest 287 ticks of 707, and
  392 of 943). THE STEP BACK DOES NOT: with the hug it was WORSE, 29 of 4,377 (its end is a length along
  a line and may lie in the prop or its pocket, where a hug rides round the prop for ever). It ends with
  the card's step instead: once its strides toward the step's end, whether or not the ground gave way,
  add up to the card's step and one stride more. One PICK (warlord.ts, the phase `back`;
  ENEMIES-bosses.md l.513 "It then steps back 1.5 L toward the banner" names a step and no walk round a
  prop that stands on it). 0 stand, the longest 50 ticks; a step no prop holds ends on the tick it always
  did (warlord.test.ts unchanged and green). The Warlord's walk to a signature's place (`toPlace`) had its
  own end already; the rests' rides (warlord.ts, bombardier.ts) have a clock and never held a fight.
- No rest and no attack pins the knight by it: these are walks of the boss's own body.

**3. THE LATTICE MEASURE** (BUILD-55 point 4; with the boss agent's: J had none pushed when I looked, so
this one stands for my five roles alone). `0efc4912c`, tests/sim/boss/still-knight.test.ts: the real loop,
the 12 fights of my roles in land 1 on its walled levels, a knight who sends no steering, his health and
the boss's filled every tick, 60 s a ride, seed `BED_SEEDS[0]`; a lattice of 1 L, three deep, along the
Courtyard's walls and corners (48 places) and the Bridge's rails (6), and the map's middle beside it.
A tell is the boss's own `attackBeat`; a way out is a new note of the frame on the tick of the tell.
MEASURED 12:05 to 12:08 PM MT: 13 passed, 2 todo.

| Fight | Longest time with no tell, middle | On the lattice (where) | Loops in 60 s | Danger tells of its own / with no way out | Danger tells of other bodies |
| --- | --- | --- | --- | --- | --- |
| LA1.3 Runner | 33.48 s (the whole fight) | 35.85 s (-15.64, 0) | 0 | 15 / 0 | 105 |
| LA1.3 Bombardier | 7.25 s | 7.25 s | 5 | 1,558 / 0 | 767 |
| LA1.5 Bombardier (Bridge) | 7.25 s | 7.25 s | 5 | 218 / 0 | 95 |
| LA1.5 Skylord (Bridge) | 7.65 s | 7.45 s | 3 | 112 / 0 | 119 |
| LA1.6 Runner | 33.48 s (the whole fight) | 35.85 s (-15.64, 0) | 0 | 15 / 0 | 105 |
| LA1.6 Marksman, stronger | 4.00 s | 4.00 s | 4 | 4,418 / 0 | 0 |
| LA1.6 Warlord | 3.80 s | 5.30 s (17.64, 17.64) | 6 | 0 / 0 | 288 |
| LA1.8 Warlord (Bridge) | 4.40 s | 4.60 s (0, 10.64) | 6 | 0 / 0 | 62 |
| LA1.8 Marksman, stronger (Bridge) | 4.00 s | 4.00 s | 4 | 673 / 0 | 0 |
| LA1.9 Bombardier, stronger | 7.70 s | 7.70 s | 4 | 1,372 / 0 | 584 |
| LA1.9 Skylord, stronger | 7.65 s | 7.65 s | 2 | 878 / 0 | 623 |
| LA1.9 Warlord, stronger | 6.75 s | 6.75 s | 3 | 392 / 0 | 321 |

- NO RED OF THE GAME WAS FOUND BY IT, said plainly, though the order was red first. No place of the
  lattice is one where a whole loop passes with no tell, and no danger of a role's own was told without
  its counted way out (0 of 9,651). The first run (11:54 AM MT) was red twice by an expect of my own,
  that every role lays a danger of its own: the plain Warlord lays none on a knight who stands still,
  at a wall or in the open (below). That expect now counts its guards' dangers; the rest is as first written.
- THAT IT BITES, by a scratch never committed: a Marksman made to rest for ever while the knight is by
  the north or south wall reds it at (-17.64, -17.64): 58.00 s with no tell, a loop being 15.00 s.
- WHAT IT DOES NOT MEASURE: one seed; 60 s; land 1 only; places off the lattice; a knight who moves; the
  way out of another body's danger (its own module's). The game moved the knight in the Skylord's
  fights only (5.11 L at the most on LA1.5, 4.02 L on LA1.9): UNKNOWN to me by what; not chased.
- TWO FINDINGS FOR THE LEAD, each a todo in the file and a question in my mail:
  (a) THE RUNNER tells a knight who stands still nothing at the middle in its whole fight (33.47 s; up to
  35.85 s at a place of the lattice); its Caltrop Spill is told at some places only. It flees, by its
  cards' When. No bound is asked of it by the test.
  (b) THE PLAIN WARLORD's own body lays no danger on him anywhere: it tells its Call to Arms and its
  Rallying Roar (no hazard of their own), and its Scimitar Reave wants him within reach while the Warlord
  keeps its length. He is attacked by its guards (288 and 62 tells of a danger). The stronger form lays its
  Muster Line.

MEASURED on the hand-in's code (`5f97ca2bc`, the union; the report's commit adds this file alone):
- tsc 0 (alone, 12:09 PM MT). The quick list (tests/sim/boss, engine-math, no-clock, tests/sound) 12:09:31 to
  12:14:34 PM MT: 201 of 201 files, 3,451 passed, 10 skipped, 9 todo, 300.31 s (I wrote this report's
  draft beside it; it is no whole run).
- THE WHOLE RUN, ALONE (nothing beside it on my machine; niced 15), `npm test` 12:14:49 to 12:50:06 PM MT:
  plan-values --check and tsc passed; vitest 988 files: 987 passed, 1 failed; 14,716 passed, 5 failed, 6
  expected fail, 56 skipped, 15 todo; 2,108.49 s. THE ONE RED FILE is tests/bots/bar-view.test.ts, 5 of
  17: the trial's own red on 0592589f, the riders' (the lead's mails of 11:58 AM and 12:31 PM MT), not
  mine and not touched. tests/world/kit/ui_kit.icon.test.ts did not red.
- `npm run build` after it, alone: exit 0 (12:50:19 PM MT).
- The sound's owed tool (`SOUND_OWED_WRITE=1`): 4 of 4, wrote nothing (`git status` empty).
- THE PROBE (never committed; Hazard.shape and LaidShape.shape as HazardShape): 7 errors overall on this
  head, 0 under src/sim/boss.
- NOT RUN on this head: `node tools/replay.mjs` (the nine stored rides are of the main before it and are
  made anew by the capture's builder; the lead's mail of 11:58 AM MT). On `47aa7c11` the replay was 9 of 9
  PASS, plain, 11:16:14 to 11:22:39 AM MT. No test of mine that reads replays/ or judged/ was red in the
  whole run.

AFTER THE MANAGER'S SEAT (the lead's mail of 12:48 PM MT): lines of mine once asked of the manager, named
again. (a) May a Runner's gate face a prop, a body 1.2 L wide at a gate with 1.16 L of room (THE RUNNER AT
ITS GATE, below): ruled by BUILD-57 question 1 as the lead passed it on (the lock, the boss agent's to
build). (b) May a gate face a map's wall, as on a Bridge both do: my pick stands, the gates stay at the
top and the bottom (LR277). (c) The Fox's trail (far below): UNKNOWN to me whether ruled since; my pick as
built stands. The two findings of the lattice measure above are new.

BUILD-57 (the lead's digest of 12:17 PM MT; the mail itself was not yet under work/manager/ on origin/main
when I looked at 12:51 PM MT, so NOT READ WHOLE and nothing of it is built here): point 4's three faults
F1, F2, F3 (a tick of a Bleed or a Burn counted as a hit by a part), the one line asked of me (what the
standard's own bar pays in kill effects), and the two `died()` of 3 (d) with the boss agent. Next rev.

NOT DONE:
- The mended head of the trial (0592589f plus the riders' mend): one more merge when the lead names it.
- J's line of 9:30 AM MT (LA6.1's Twin Forge-Wardens' health; a Runner's `escapeLeft`): UNKNOWN to me, not
  examined, no work asked.
- O895, SIGNS A's waits A2 and A3 (O857), the Skylord's ticks aloft on the wide ride: as below.

## THE RUNNER AT ITS GATE, THE WHOLE MEND: it keeps to a prop's own edge; J2's final for the larger trial (Dec 4, 2026, 11:16 AM MT)

Two things, one history.

**J2's FINAL FOR THE LARGER TRIAL** (the lead's mail of 10:30 AM MT): `5d7a0701a5472c768217be4c6bc6c42cd713c9fd`,
branch `agent/boss-2-t39`: J2 `7f08d282` with main `c4e49921` (the gates landed) merged in, nothing else;
the Runner's mend is not in it. It is a branch of its own only so that the held-out mend stays out of the
larger trial; it is merged into `agent/boss-2` (`bca05eb2`), so there is one history. MEASURED on it, alone:
tsc 0; the quick list 10:35:06 to 10:38:42 AM MT, 192 of 192 files, 3,336 passed, 10 skipped, 7 todo,
214.71 s; the sound's owed tool 4 of 4, wrote nothing; `node tools/replay.mjs` plain (once each, no
`--twice`, no rates) 10:39:59 to 10:45:55 AM MT: 9 of 9 PASS (3 under replays/, 6 under judged/), so it moves
no stored ride. Mailed 10:46 AM MT.

**THE WHOLE MEND OF THE RUNNER AT ITS GATE.** `515aca56` (below) was handed at 10:08 AM MT and HELD OUT by
my own mail of 10:14 AM MT: it is replaced by this rev.

- HOW IT WAS FOUND: measuring the manager's BUILD-55 point 1 (the farthest place a Runner is through) I
  swept finer than the committed sweep, and a case stood. The committed sweep of `cc0918a9` held a long prop
  along, across and at one slant, at 17 places; it passed by the luck of its grid. MEASURED on `cc0918a9`,
  scratch: 24 of 26,136 rides stood, every one a long prop aslant before the gate; a prop anywhere else in
  the ring, 0 of 41,748.
- THE FAULT (mine, `roundSolids` of role.ts): the walk round a solid goes a feeler's length off its edge.
  On the long prop's OPEN side, where the room to the ring's wall is wider than the body and narrower than
  the body and the feeler, the ring's wall held that walk; the walk took the side for shut, turned about
  (once for that solid, as built), and ended in the dead end across the pinch, where it stood for ever.
- RED FIRST `e737836d`: THE FINE SWEEP among the tests of tests/sim/boss/runner-gate-prop.test.ts (a small
  prop, a medium prop and a long prop at 8 angles of half a turn; 121 places along the wall about the
  gate; 4 rooms from `way_out_clear_L` to a touch over the body's width; 3 starts; a test a gate): 2 failed, 15 passed of 17; 12 of 14,520 rides a gate stood.
- THE MEND `860101a1`: `roundSolids(..., round, hug = false)` and `rideToward(..., round, hug = false)`.
  With `hug`, while a turn is kept round a solid, the stride's end is drawn in to that solid's own edge
  and the stride keeps its length: the body goes along the edge itself, and the wall holds it only where
  the room is less than its own width. Left out, a ride is as it was, bit for bit. ONLY the Runner's ride
  for its gate asks it (runner.ts l.1064). No number tried, none tuned. No new PICK: the PICK at the
  Runner's gate ride (runner.ts, addendum 007 rule 2 and ENEMIES-bosses.md l.542 "it steers round it along
  the wall", read as along the block's own edge) already says the edge; its comment now says what was
  measured.
- A NARROWER MEND TRIED AND THROWN AWAY, MEASURED: hug only where the goal touches a solid: 4 of 14,520
  rides a gate still stood (a free gate place beside a pinch). Hence always, for the gate ride.

MEASURED on the mend:
- tests/sim/boss/runner-gate-prop.test.ts 17 of 17 (10:29 AM MT; again with main c4e49921 merged, 10:47 AM
  MT, 48.07 s); tsc 0.
- Scratch sweeps, never committed (a copy of the test file with wider lists): the measure's 26,136 rides:
  0 stand; a prop anywhere in the ring, 37 starts: 0 of 41,748, the longest ride 489 of 1,061 ticks; THE
  HUNT, 10:22 to 10:27 AM MT: 12 rooms from `way_out_clear_L` to 2.5 L, 65 places (41 about the gate, 24
  round the ring), a small, a medium and a long prop at 8 angles, 25 starts with the pockets at the wall
  beside the gate: 0 of 195,000 a gate stand (390,000 in all), the longest ride 521 (bottom) and 505 (top)
  of 1,061 ticks.
- The quick list on `860101a1` (before this main), alone, 10:29:27 to 10:33:21 AM MT: 193 of 193 files,
  3,353 passed, 10 skipped, 7 todo, 232.42 s.
- THE WHOLE RUN on `bca05eb2edc2823aa957339c4992374224c00d47` (the mend with main c4e49921), ALONE
  (nothing run beside it: no test, no tsc, no build, no replay; this report was written in /tmp, source
  read by rg and sed, and two mails sent while it ran): 10:47:35 to 11:14:19 AM MT, exit 0: 897 of 897 files, 13,449
  passed, 6 expected fail, 51 skipped, 13 todo, 0 failed, 1,597.13 s. `npm run build` exit 0 at 11:14:33 AM MT.
- The sound's owed tool after it: 4 of 4, wrote nothing (11:15 AM MT). The probe (never committed): 525 overall,
  117 in sim/boss, all J's files, mine 0.

LINE (4) OF THE 10:08 SECTION, CORRECTED: `hug` is asked by the Runner's gate ride alone. The Warlord's
walk back (warlord.ts l.1241 `back`) and its ride to its standard (l.1259 `toBanner`) and a beat's coming
body (beat.ts l.758) wait for arrival, keep the walk a feeler's length off, and could stand the same way
beside a long prop aslant at the ring's wall. `toPlace` (l.1253) has its own end; the rest's walk (l.1271)
and the Bombardier's twin and keep-ride (bombardier.ts l.638, l.1236) wait for nothing. NOT DONE; my pick:
`hug` for those three in a next rev, red first with a made case each, since it changes their rides bit
for bit and so needs its own run and its own word on the stored rides.

**BUILD-55, THE LINES ASKED OF ME.**

1. THE FARTHEST PLACE A RUNNER IS THROUGH (MEASURED 10:27 AM MT on the mend's code, scratch, 26,136 rides;
   the worst of each class is the prop on the gate's axis with its edge `way_out_clear_L` from the wall):
   along the wall from the gate's point, a Small prop 0.35 L (its middle 0.69 L from the gate's point, its
   far edge 0.95 L to the side); a Medium 0.42 L (0.73 L; 1.02 L); a Long along the wall 1.32 L (1.41 L;
   1.92 L). THE DRAWN GAP TODAY: none. `ring.gates` (src/sim/contract/types.ts l.1279) has no reader outside
   src/sim/boss on main c4e49921 (read: `rg "\.gates\b" src` finds the contract's README alone); the ring
   is the scene's stand-in, a whole line; the scene's builder would draw it. The gates' landing drew a
   map's escape gate, not a ring's. A gap that held the worst body whole would be twice (the place to the
   side and the body's radius): 1.9 L, 2.04 L, 3.84 L. The still mailed to the lead (not committed) is a
   drawing to scale from the sim's own numbers, no frame of the game.
2. THE BOX-IN ON THE 72 LOBS: SIGNS A's count, his measure of 10:31 AM MT on `aece64e2` (A1's final; it
   holds `7f08d282`): each of four 72-lob runs 0 clusters shut; 5, 5, 2 and 3 box-ins (before the mend: 79
   shut, 0 box-ins); the late dodger's 73 lobs: 0 shut, 7 box-ins (before: 87 shut, 0). STATED to me by
   him; not run by me.
3. THE SKYLORD: his middle is his PIVOT ALONE. `inWalls` (skylord.ts l.492) is `inBounds(bounds, 0, at)`,
   and its PICK says "Its body's edge may lie over the wall's line by its radius or less"
   (`enemy_boss_body_radius_L`). WHAT HIS PERCH NEEDS: nothing where the lane's part inside the map is
   longer than twice `inside_L`: the perch and the dive's start stand `inside_L` (card S1, Recovery)
   inside the wall by the middle (perchAlong l.459, startAlong l.477), more than his radius; on a shorter
   part they stand at its middle. WHAT DOES NEED IT, to hold the circle: the five places held by `inWalls`
   (the opening's goal l.1031, a card's stand l.1045 and l.1413, the tear at the ring's wall l.1159, the
   hold aloft l.1346) would take the body's radius. NOT BUILT; my pick: the circle, red first, in the next
   rev, since the manager's word is that a body is held by its circle.
4. NO CORNER WITHOUT AN ATTACK: UNKNOWN by measure; nothing of it is measured yet. READ: every one of the
   five takes l.144 and l.145's fall (no way out: the plain attack; none of that either: the rest), and the
   frame's check counts the boss's own body as a solid (index.ts, wayOutOf), so wherever the check fails
   for every card of a loop the knight is not attacked. None of the five walks its body up to a knight
   who stands (the Marksman falls back, the Bombardier keeps its range, the Warlord hangs back
   `warlord.keep_L` or stands on its standard's place, the Runner flees, the Skylord is aloft), so the road
   by which a body shuts a corner is not theirs as a rule. The two places to measure first: the Skylord's
   perch, `inside_L` inside the wall at the far end of a lane through the knight, which is beside a knight
   who stands at a wall; and a body that ends a strike beside him (the Runner's dash, a Warlord's card).
   THE MEASURE (the lattice of 1 L over the Walled Courtyard's corners and walls and the Bridge's rails,
   each role of land 1, the longest time with no tell, no tell without its counted way out) is NOT BUILT:
   red first, after the larger trial and before Play review 2, with the boss agent's.
5. UNTARGETABLE STATES: mailed to the weapons' builder (/root/weapons_builder) at 10:49 AM MT (the mail's
   heading says 10:56, a time I wrote without reading the clock; corrected to it at once). Every state is
   `Enemy.targetable = false`: a beat's body under ground (beat.ts l.465, up at l.453; any role, by a
   signature's word); the Marksman's unseen leap (marksman.ts l.913); the Skylord out of the view through
   the Swoop's and the Cross Swoop's wind-up (skylord.ts l.986, a target again at l.1179); parts while
   their role says so (role.ts l.1322, l.1332; warlord.ts l.1086, 1103, 1134; skylord.ts l.1114;
   bombardier.ts l.620). The Runner's kit has none of its own; its escape clock counts only ticks on which
   it is a target (runner.ts l.1178, LR63). A tick today, READ, not my code: the timers run on, a tick
   deals nothing (`enemies.damage`, src/sim/enemies/index.ts l.2039), a push or a root is dropped
   (src/sim/contract/types.ts l.667 to 669). No test of mine plays a Bleed or a Burn on a body under ground.

THE LEAD'S ANSWERS (11:07 AM MT): (1) the still is a DRAWING to scale and is named so wherever it is
shown; the ring's gap is now an ask to the scene for its round after the trial. (3) The Skylord held by
his circle at the five places: YES, my pick, red first, my next rev, after the trial. (4) The lattice
measure as ordered; the two places named first are right. J2 `5d7a0701` rides the larger trial (trial/t39,
from about 11:20 AM MT); the Runner's whole mend comes after it, on the main it leaves.
(This block stood between lines 3 and 4 of the list until the next section's rev; moved here, word for word.)

NOT DONE:
- `hug` for the Warlord's two walks and a beat's coming body (above); the Skylord's circle at a map's wall
  (BUILD-55, 3); the lattice measure (BUILD-55, 4).
- J's line of 9:30 AM MT (LA6.1's Twin Forge-Wardens' health; a Runner's `escapeLeft`): UNKNOWN to me, not
  examined, no work asked.
- O895, SIGNS A's waits A2 and A3 (O857), the Skylord's ticks aloft on the wide ride: as below.

A MISTAKE OF MINE, said plainly: `515aca56` was handed with a sweep too coarse to find what a finer one
found six minutes later. The finer sweep is now a test, and the hunt above was run before this hand-in.
The heading of the section below says 10:08 AM; it was written at 10:07 AM.

## THE RUNNER AT ITS GATE: the place is FOUND, and it is one the body can come to (Dec 4, 2026, 10:08 AM MT)

The lead's order of 9:11 AM MT (a fault of the runner in main, MEASURED by the weapons' builder at 9:09 AM
MT on trial/tg a736b981: LA6.5 seed 3, the Ashen Tithe-Rider, body radius 0.6, leaves for its bottom gate at
tick 29,109 and never comes through; a medium prop stands 1.164 L from the gate's point).

- THE FAULT (mine, `freeSpot` of role.ts): the place a body rides for was taken by eight push-outs of the
  contract. Between a prop and the ring's wall with less room than the body they run out, the place handed
  is not free, `rideToward` never says true, `own.escaped` is never set. MEASURED here in the made case
  (that ring, that prop's room, a Runner of radius 0.6): the body stands beside the prop, phase gate, for
  ever (RED `225c206e`: tests/sim/boss/runner-gate-prop.test.ts 7 failed, 6 passed of 13).
- THE MEND (`cc0918a9`), by the rule built at runner.ts l.41 to 45 (through at the nearest free place to
  its gate): the eight tries stay (a ride that came through changes by no bit: the quick list below is
  green with no expect of another file touched); where they run out, or hand a place the body cannot come
  to, `nearestFree` FINDS the place. The ground's edge for a body of radius r is arcs and lines: the ring
  drawn in by r, the map's walls drawn in by r, each solid grown by r (a circle; a capsule: two end circles
  and two side lines). Every foot of the goal on an edge and every meeting of two edges is asked whether
  it is free; the nearest free one is the place. No number tried, none tuned.
- THE SECOND FIND (MEASURED in the sweep before it was mended): a long prop (the field's `long` class)
  along the ring's wall, each end nearer the wall than the body is wide, leaves free room over its middle
  that is shut on both sides and nearer the gate than any place beside the prop. The nearest free place
  was one the body could never come to; it stood off the ring's middle for ever. `reachOf(g, ring, r,
  from)`: a solid that covers the ground's edge on two stretches or more makes a room; a room the body at
  `from` does not stand in is no goal for it. `rideToward` hands `from` (the body's place).
- PICKS, 2 new in role.ts: at `reachOf` (l.953; ENEMIES-bosses.md l.542 "it steers round it along the
  wall" gives a blocked way a way round and names no rule for room no way leads to) and at `nearestFree`
  (l.1054; l.542, and kit/addenda/007 rules 2 and 8: a prop may stand `way_out_clear_L` from a ring's
  wall, and whether a gate may face a prop is not ruled).
- THE BOUND, named from the plan's lines: the ticks of once round the ring at the kit's Run (l.540 "it runs
  at Run ... curving along the inside of the ring wall", l.542 "it steers round it along the wall"): TAU x
  the ring's radius / `kit.runLs`, 1,061 ticks for the cards' Runner, read by name.
- THE SWEEP (a test, 3,288 cases): every Runner body of the cards (all eight lands, both forms: the data
  hold one radius, 0.6, so the widest and the narrowest are one body, and the test says so by reading
  them); both gates; a medium prop and a long prop (along, across and aslant; "large" read as the field's
  `long` class, no class is named large); the room to the wall clear, between, two body-halves less and
  more a touch, a body and a half; 17 places along the wall about the gate; 3 starts; no map's wall (1,020
  cases a gate, the longest ride 611 ticks), a map's wall behind the gate at the band (318, longest 208),
  a wall across the ring (306, longest 87 and 128). Each case: through within the bound, and no farther
  from its gate than the nearest place the test's own grid joins to the body's start.
- LINE (4), READ: every ride by `rideToward` took its goal from `freeSpot`'s tries: the Runner's gate
  (runner.ts l.1062); the Warlord's walk back to its goal and its ride to its standard (warlord.ts l.1241
  `back`, l.1259 `toBanner`: both wait for true and could stand the same way; l.1253 `toPlace` has its own
  end, the strides of a ring's diameter, and l.1271 waits for nothing); the Bombardier's twin and its
  keep-ride (bombardier.ts l.638, l.1236: neither waits for arrival, so nothing stands); a beat's coming
  body (beat.ts l.758: waits for arrival, could stand the same way). `freeSpot` is asked directly at
  runner.ts l.973 and beat.ts l.784, with no `from`: they take the found place and not the reach. The mend
  is in `freeSpot` and `rideToward`, so every one of these takes it; none has a made case of its own
  beyond the Runner's (NOT DONE, below).
- LINE (5), for the manager: a gap of the plan's. kit/addenda/007 rule 2 lets a prop stand
  `way_out_clear_L` (1.16 L, BALANCE.md l.1085, LR458) from a ring's wall; rule 8 says of the Runner's
  ring "whether one of its two gates may face a prop or a map wall after a slide is not ruled here";
  BALANCE-feel.md l.324's "wider than a Giant's 1.20 L body ... no dead-end pockets" is said of
  `prop_min_gap_L` (two props, a prop and a map wall), not of a ring's wall; ENEMIES-bosses.md l.542
  covers a block on the way, not at the gate. No line I can name covers a body 1.2 L wide at a gate with
  1.16 L of room.

MEASURED:
- RED `225c206e`: runner-gate-prop.test.ts 7 failed, 6 passed of 13.
- `cc0918a9`: tsc 0; runner-gate-prop.test.ts 15 of 15; eight scratch mutants of role.ts, each red, none
  committed: `nearestFree` hands nothing (9 failed of 15), `reachOf` hands nothing (4), `rideToward` hands
  no `from` (4), no meeting of two circles (9), a meeting not asked whether it is free (7), a room needs
  six crossings (4), the farthest free meeting (8), a tried place the body cannot come to is kept (4).
- The quick list on `cc0918a9`, alone, 9:35:42 to 9:39:24 AM MT: 193 of 193 files, 3,351 passed, 10
  skipped, 7 todo, 220.44 s.
- The sound's owed tool at 9:40 AM MT: 4 of 4, wrote nothing. The probe (never committed): 525 overall,
  117 in sim/boss, all J's files, mine 0.
- The whole run on `cc0918a942c19f58f7a54b0c681ed1d4a7bca2b2` (it holds main 5a9039bf), ALONE (nothing
  beside it: the report was written in /tmp while it ran, no test, no tsc, no build), 9:40:48 to 10:07:08
  AM MT, exit 0: 892 of 892 files, 13,398 passed, 6 expected fail, 51 skipped, 12 todo, 1,573.23 s.
  `npm run build` exit 0 at 10:07:19 AM MT.

NOT DONE:
- No made case of the Warlord, the Bombardier's twin or a beat's coming body beside a prop at the wall:
  they take the mend through `freeSpot` and `rideToward`, and are proven only by their own files staying
  green.
- J's line of 9:30 AM MT, passed on from D (STATED, measured by neither of us): LA6.1's Twin Forge-Wardens
  hold their whole health after 600,000 steps with an unsteered knight kept alive, and a Runner's record
  holds no `escapeLeft` through its entry. UNKNOWN to me; not examined, no work asked.
- Why the rider all stops fighting ten seconds into that fight on the trial's tree: not mine (the lead).
- O895, SIGNS A's waits A2 and A3 (O857), the Skylord's ticks aloft on the wide ride: as below.

## A1 BY THE CARD'S READING: a cluster is shut only where it is the cluster that takes the way out (Dec 4, 2026, 9:20 AM MT)

SIGNS A's find of 8:14 AM MT, the lead's ruling of 8:19 AM MT (reading (a), a marked reading that goes to
the manager). The card: game-plan/boss-cards/LA5-frostpeak-pass.md l.80 ("Every blast ... leaves a solid
cluster") and l.83 ("never raises a cluster where it would leave the knight no counted way out (LR29); that
blast then leaves none"). The section below and the comments of b1c21999 named the card's file wrongly
(LA5-frozen-reach.md, no such file); the code's comments now name it rightly.

- THE FAULT (mine, in `clearWith` of b1c21999): one check, with the solids counted as raised. MEASURED by
  SIGNS A on the real frame: at a Keg Lob ring's burst the soonest later ring is 15 ticks off, the frame's
  reach is then nothing, and the check found no way with the cluster or without it: 79 clusters shut in 72
  Lobs, no box-in, the sound's B569 `bossBeat` heard in no ride (on his c8bb86f3, not on a sha of mine: no
  card on my shas answers `raises`).
- THE MEND (`7f08d282`, RED `e08c0400` before it): `clearWith` asks the frame of the marks alone first.
  No way out of them: the solids take none that was there, nothing is shut, and the check with the solids
  is not asked. A way out of them: asked again with `raised`, and `shut` only where that finds none. No
  mark in its tell: nothing asked, as before. The seam `raises` and `Burst.shut` keep their shapes.
- At a burst a card now sees 0, 1 or 2 askings of `Frame.wayOut`.
- The test frame (tests/sim/boss/role-helpers.ts): `answer(marks, raised?)`; the test frame always hands
  `raised` (an empty list where the check named none), so a test answers the two askings apart.
- Tests (tests/sim/boss/bombardier-raises.test.ts, 8): three written anew (two askings, the first with no
  solid, the second with the cluster, the same marks, seconds and place; `shut` only on true then false;
  a neutral `lands` mark is in both askings), one new (no way of the marks alone: asked once, no `shut`,
  the loop goes on).
- PICKS: 1 new at `clearWith` (LA5-frostpeak-pass.md l.83, the lead's ruling named in it); the two of
  b1c21999 stand, their file's name mended.

MEASURED:
- RED `e08c0400`: tsc 0; bombardier-raises.test.ts 4 failed, 4 passed of 8.
- `7f08d282`: tsc 0; bombardier-raises.test.ts 8 of 8; five scratch mutants of `clearWith`, each red, none
  committed: never asks alone (4 failed of 8), shut when the marks alone leave none (1), never asks with
  the solids (3), the first asking handed the solids too (3), the second answer turned about (2).
- The quick list (tests/sim/boss, engine-math, no-clock, tests/sound) on `7f08d282`, alone, 8:20:48 to
  8:24:18 AM MT: 192 of 192 files, 3,336 passed, 10 skipped, 7 todo, 207.78 s.
- Whole run 1 on `7f08d282`, alone, 8:25:33 to 8:51:31 AM MT, exit 1: 890 of 891 files, 13,382 passed, 1
  failed: tests/world/kit/ui_kit.hold.test.ts "gives each picture its word", a time-limit red at vitest's
  own 5,000 ms (no file of mine). Run again alone: 10 of 10, that test 1,001 ms (the file 2.58 s).
- Whole run 2 on `7f08d282`, alone, 8:52:27 to 9:19:49 AM MT, exit 0: 891 of 891 files, 13,383 passed, 6
  expected fail, 51 skipped, 12 todo, 1,634.85 s. `npm run build` exit 0 at 9:20:01 AM MT.
- The sound's owed tool: 4 of 4, wrote nothing. The probe (never committed): 525 overall, mine 0.
- My mail to SIGNS A of this rev was stamped 8:27 AM MT; the clock read about 8:20 AM MT (my fault: the
  time was written before the clock was read).

NOT DONE: SIGNS A's card on this rev is his (he merges 7f08d282, writes his one test anew, runs whole and
hands in A1 with B569 heard again); the rest as the section below.

## AFTER THE WALLS: a ground role held twice (mended), the Skylord inside the walls aloft (BUILD-37 9 (b)), SIGNS A's A1 (Dec 4, 2026, 8:16 AM MT)

Main `878347f4bb55fb5a94ddf38b8c92cb2437a6e703` (the walls landed) was merged at `9d7fcc58`, and main
`5a9039bf100bd8ffb7dadcd70078bfbf69cc238c` (the manager's BUILD-47 to BUILD-52, the addenda 022 and 023) at
`7c0d3a09098cbd6ac01d182c829f8b2c18218a22`, which is the measured tree. `a8811c1b` (HOOK 5, below) is the
sha the lead TOOK for t39 at 6:12 AM MT; everything in this section is newer than it.

The lead's answers to HOOK 5's two questions (6:12 AM MT): both left as picked (the Hammer's share for each
blast that catches him; BUILD-49 puts the up-to-0.18 of the bar from one Lob on Brandon's list).

### 1. A FAULT THE WALLS' LANDING MADE IN MY FILES, mended: a ground role was held by the map's walls twice

- The contract's walls' seam (README, Dec 3, 10:57 PM MT): the field lays each edge of `state.field.bounds`
  as a solid of class `wall` too, and "A reader holds a body by the solid or by the bounds, never by both."
  `footingOf(state)` in `role.ts` read `state.field.bounds` AND `solidsOf(state)`, so from main `878347f4` on
  every ground role's footing held the walls twice: once as its bounds, once as props to go round, to be put
  clear of and to end a lane on.
- MEASURED, red first (`729b7dda`, `tests/sim/boss/role-map-walls.test.ts`, new): 5 failed of 5. With the
  walls laid as the field lays them, each ground role's ride parted from its ride on the bounds alone: the
  Bombardier at tick 1183, the Marksman at 468, the Runner at 122, the Warlord at 108. A scratch reading of
  the same rides (not committed), over 3,000 ticks with the walls half the ring's radius inside its wall:
  the Marksman rode 25.6 L on the bounds alone and 1.2 L with the walls as solids; the Bombardier 10.2 L and
  1.2 L; the Runner 86.5 L and 54.9 L. A body that stands with its edge at a wall barely rides.
- The mend (`d82a119f`): `footingOf` hands `solidsOf(state)` less the classes `wall` and `gate`
  (`standing`); the bounds hold the body as before. The list itself comes back where it holds no edge.
  The test's Warchief rides by the Keep's signature (9 runs to a toppled standard from the walls' corner):
  the kit alone stands where it entered, so the control "the body rode" would have been red for it.
- NOT TOUCHED, said so the owners know: the card files that read `solidsOf(state)` themselves
  (`skylord-la4.ts`, `runner-la2.ts`, `warlord-la8.ts`, the Breaker's) now get the walls in that list. Each
  asks a line (`firstHit`) or a place (`placeFree`) of it, where a wall that ends the line is the plan's
  sense; none holds a body by it. UNKNOWN: whether any of them counts a wall where it meant a prop.

### 2. BUILD-37 9 (b): the Skylord off the ground is inside a map's walls

- The plan: BALANCE-feel.md l.332 ("Flyers (Crows, Bats, Skylord)", "blocked only by outer map walls on
  Walled Courtyard and Bridge and by active arena rings"); the manager's BUILD-37 9 (b), "he does not hang
  beyond a map's wall", which overturned the lead's word of Dec 3, 2:49 PM MT for the air.
- MEASURED before (a scratch reading over the test's own plays, 64 plays of the kit and 64 of the Great
  Roc): its middle beyond a wall of the map on 6,960 of 27,648 ticks of the flight to the ring's wall, on
  11,020 of 82,624 ticks of a dive, on 3,704 of 24,704 of a Block Drop's tell, on 27,564 of 87,552 ticks out
  of the view before a dive; the farthest 2.40 L. On the ground: none (the perch's cure of Dec 3).
- Red first (`5b867d2e`): 3 failed, 2 passed of 5. The mend (`623a9235`), all in `skylord.ts`:
  - `inWalls(state, at)`: its middle inside the walls, by the bounds; the net at the end of `act`, after the
    ring's hold, so where the two cross the map's wall holds.
  - `startAlong`: a dive begins the kit's length inside the nearer wall at its lane's near end, as it ends
    (`perchAlong`); `insidePart` is the lane's part inside the walls, read by both. The lane's mark and
    what hurts still run from ring wall to ring wall.
  - The flight to the ring's wall, the landing for the opening and a stand a signature asks (`before`,
    `staggers`) go to the place inside the walls nearest theirs, so each is come to (unheld, the net would
    have kept the body from a place beyond a wall for ever: the two mutants hang).
- Two PICKs, each at its function with its line: `startAlong` (ENEMIES-bosses.md l.433; BALANCE-feel.md
  l.332) and `inWalls` (l.332).
- THE PICK THAT WANTS A WORD: `inWalls` holds his MIDDLE, the measure his perch has had since Dec 3, so that
  he lands where he flew and nothing steps. His body's edge can lie over a wall's line by his radius (0.6 L
  by the data) or less. The contract says a boss aloft is held "with the same sums as a ground body", which
  is the whole circle. The whole circle moves two expects of the perch's own test (a perch on a lane that
  meets a wall at a shallow angle stands farther in than the kit's length along it; MEASURED today: his edge
  over a wall's line on 1,800 of 86,400 perch ticks of the scratch's plays) and makes the test's narrowest
  walls a place he cannot be in whole. My pick: the middle now, the whole circle as a rev of its own if the
  lead wants it.
- The test (`tests/sim/boss/skylord-map-wall.test.ts`, 8 tests, 4 of them new): off the ground its middle
  inside the walls on every tick (135,952 ticks; 576 dives, 349 of them on a lane that begins beyond a wall
  of the map) and each dive's first place; its flight to the ring's wall straight; a ring whose middle lies
  beyond a wall (it lands at the place inside nearest the middle, the play goes on); a stand asked beyond a
  wall by each of the two doors. Seven scratch mutants (no net, no start, no start in the dive, the three
  goals and the two stands unheld), each red.
- THE 80 COUNTED AGAIN (the manager's ask): NOT DONE. The count of 14 of 80, then 0 of 77, was of
  downdrafts, which are blown from the ground; the perch's cure answered it and this rev does not move a
  place on the ground where no card hands one beyond a wall. A count of his ticks aloft on the wide ride is
  not run.

### 3. SIGNS A's A1: `raises` and `Burst.shut` of the Bombardier (asked 6:16 AM MT, answered 7:27 AM MT)

- The ask: Ice-Spike Box-In raises its cluster in the Bombardier's `burst` (LA5-frozen-reach.md l.83), and
  no role handed the frame's `raised`. The seam: `raises?(state, ctx, fight, body, blast)` answers the solids
  a ring's blast is about to raise, or null; it is asked of a ring whose strike is over, just before `burst`
  of the same ring. `Burst.shut?: true` says the marks that stand have no way out with those solids counted
  (`clearWith`): every boss's hazard still in its tell and every counted told mark whose tell runs, as ONE
  mark, over the time to the soonest of them. No mark standing: nothing is asked. The role raises nothing;
  the card reads `shut` and leaves its cluster down.
- Red first `c4c9ab6e` (6 failed, 1 passed; tsc 9 lines, all the missing seam), mend `b1c21999`: tsc 0,
  `bombardier-raises.test.ts` 7 of 7, the twelve Bombardier test files 263 of 263, four scratch mutants each
  red. Two PICKs at `clearWith` (LA5-frozen-reach.md l.83; ENEMIES-bosses.md l.144).
- KNOWN SINCE 8:14 AM MT (SIGNS A's measure on the real frame, on `agent/signs-a-a1` `c8bb86f3`, not mine):
  this form shuts too much. At a Lob ring's burst the soonest later ring is 15 ticks off, the frame's reach
  is then nothing, and the check fails with or without the cluster: 79 clusters shut in 72 Lobs, no box-in,
  and B569 `bossBeat` silent in the sound's rides (`tests/sound/owed.test.ts` red on SIGNS A's tree). No card
  on THIS sha answers `raises`, so here the form is at rest and the whole run is green. The other reading
  (shut only where the frame finds a way out without the solids and none with them) is my next rev, red
  first; it is not in this sha.

### MEASURED on `7c0d3a09098cbd6ac01d182c829f8b2c18218a22`

- The whole run, ALONE (nothing beside it on this machine), niced, 7:48:15 to 8:15:20 AM MT: `npm test`
  exit 0; 891 of 891 files; 13,382 passed, 0 failed, 6 expected fail, 51 skipped, 12 todo; 1,618.29 s.
  `npm run build` exit 0 (8:15:35 AM MT).
- The quick list on `623a9235` (the same code; `7c0d3a09` adds the manager's nine files of words), alone,
  7:42:50 to 7:46:28 AM MT: 192 of 192 files, 3,335 passed, 10 skipped, 7 todo; 216.16 s. tsc 0 on
  `7c0d3a09`.
- The probe (the flip of `Hazard.shape` and `LaidShape.shape`, never committed): 525 errors overall; under
  `sim/boss` (not `lords/`) 117, all the boss agent's; mine, SIGNS A's and SIGNS B's 0.
- The sound's tool (`SOUND_OWED_WRITE=1`): 4 of 4, wrote nothing.

### NOT DONE

- O895 (`warlord.ts` `marksOf`'s `neutral` and `trails.shapes` opened to any shape): SIGNS A's `010adfbf`
  is not on main (`5a9039bf`).
- SIGNS A's WAITS A2 and A3 (O857).
- The whole circle for the Skylord at a map's wall (above); the count of his ticks aloft on the wide ride.

## HOOK 5: CROSSFIRE IS ON (SIGNS B's card 6), the two words of `twin`, a stun's cut mended, for t39 (Dec 4, 2026, 6:05 AM MT)

The lead's word of 5:09 AM MT: the two words and card 6 ride t39 if handed as one full sha with a whole run
of my own on a union with the main of that hour. The measured tree is
`e62db7a7957aa33e73ba70342e1882c89e7c0253`; it holds main `94be93b7326f39246fff706fff778b841a15136f` (the
main of this hour, read again after the run: not moved). The sha handed in is this section over it: a commit
of this file alone.

**What it holds over 47f01834 (TAKEN for t39), oldest first.**

| Commit | What |
| --- | --- |
| cc6ab469 (red), 2802558e | `twin`'s answer holds two words more, asked by SIGNS B at 4:44 AM MT: `run` (that tick the second body goes at Run: LA6-ashen-citadel.md l.77 "both wardens break into a heavy clanking jog outward at Run speed") and `open` (that tick it stands open and still, no seconds of its own: l.76, l.77 "2.0 s open for both wardens"). MEASURED red: 3 failed, 12 passed. |
| 1e5c257a | merge of main ad9e467e (kit/ and work/ alone) |
| a5b7cd4b (red), c08ad385 | SIGNS B's FINDING of 5:16 AM MT in `bombardier.ts`: a blast that stunned the first body cleared the rings of the same attack that had not yet burst on that tick, so of four that burst together only some burst. Now the stun's cut clears only a ring whose tell is not over (`!b.lit && tick < b.liveAt`); the rings due on the tick of the blast burst. MEASURED red: 1 failed, 48 passed; after: the ten bombardier test files 222 of 222. |
| 2b13a853 | merge of SIGNS B's `7c2b3e5aa79cde4588800d21211c200ebe6f39d2` (card 6, `bombardier-la6.ts` and its test; Follow Her Through reads its four numbers by name). MEASURED red by it, as B said: 6 failed in the two table tests. |
| 28d5aead | HOOK 5 by hand: `roles.ts` hands `crossfire()` to the Bombardier in its land's place; `roles-table.test.ts` and `roles-wired.test.ts` name the file and its maker. Since this hook each of the eight lands of the Marksman and of the Bombardier has its hand. MEASURED after: the two table tests green; RED by one test of the boss agent's: `shared-part.test.ts` (d), "no fight of the data lays a part that shares the bar today", which the card ends by being on. Asked of J at 5:24 AM MT; not touched by me. |
| d61c72c6 | merge of main 94be93b7 (pictures of references/ alone) |
| e62db7a7 | merge of the boss agent's `44122fff7e7ff89512b4dba1d1ef6f811138dea1` (agent/boss-crossfire-d: (d) said anew in `tests/sim/boss/shared-part.test.ts` alone, J's file, J's words). It reads: 120 fights of middle bosses, 2 with a part that shares the bar, "each the Bombardier of land 6 with its hammer". |

**MEASURED on e62db7a7, the whole run, alone** (niced, nothing beside it on the machine but the wait loop;
no commit during it): begun 5:38:48 AM MT, `npm test` exit 0 at 6:03:24 AM: 873 of 873 files; 13,023 tests
passed, 6 expected fail, 51 skipped, 9 todo (13,089), 0 failed; 1,467.92 s. `npm run build` exit 0 at
6:03:36 AM. tsc 0 (inside npm test, and alone before it).
The probe (never committed; `Hazard.shape` and `LaidShape.shape` typed HazardShape, tsc, then put back), on
e62db7a7: 528 errors overall; under sim/boss (not lords/) 117, all in the boss agent's files (the same 16
files and counts as on cbacdd35); mine 0, SIGNS A's 0, SIGNS B's 0, card 6 among them.
The sound's tool (`SOUND_OWED_WRITE=1`), run on 28d5aead and again on e62db7a7: it wrote nothing.

**A run thrown away, no fault.** A whole run on 1e5c257a begun 5:06:47 AM MT was stopped by my hand at
5:20:26 AM MT to take card 6 and the finding in. Nothing is said from it.

**Said plainly.**
- The red commit a5b7cd4b says "5:22 AM MT"; the machine's clock read 5:21:23 after it. The hour of every
  commit since is read off the clock in the commit's own command.
- 28d5aead was pushed red (one test, not mine, named in its subject) so that J could build on it; it was
  mailed to J alone as red, never handed in.
- At 5:36 AM MT git on this machine named no author ("Author identity unknown"): the clone holds no
  user.name and no user.email, and the machine no longer gives them; the merge at 5:28 AM still had them.
  I set the two in this clone's own config (.git/config, nowhere else) to the name and address every commit
  of this branch already carries, read off my own commit d61c72c6 and typed by nobody. STATED so that the
  lead can say otherwise. UNKNOWN: why the machine stopped giving them.

**The two picks of `bombardier.ts` that stand as picks (the lead's word of 5:09 AM MT), each with its line.**
1. One blast takes one share off the one bar, however many of the two bodies it catches. LA6-ashen-citadel.md
   l.81 "it deals `bombardier.self_blast_share` damage to their shared health bar" names one blast and one
   bar, and not a blast that reaches both. To undo: a share a body caught.
2. The second body's open stand cuts nothing of the loop. l.81 names the struck warden's stagger and not what
   becomes of the attack under way; l.160 "its marks not yet live are cleared" is said of the boss's stagger,
   and the loop is the first body's. An attack thrown from the second body while it stands is the
   signature's to hold back.
No pick is new since 47f01834 in a file of mine. Card 6's own picks are SIGNS B's, in B's report.

**SIGNS B's two notes of 5:16 AM MT, and my pick on each.**
- MEASURED by B: the second body is asked before the loop's step, so with the word `open` the Hammer stands
  open one tick after `fight.open`, and as many ticks. MY PICK: left as it is; B's test holds exactly that,
  and no line of the card names a tick. Tick for tick would need the role to ask the second body after the
  loop's step: one move in `bombardier.ts`, if ordered.
- A second and third ring of one Lob take a share again on a Hammer already open (up to three shares a Lob).
  As built: pick 1 above is one share a blast, and each ring is a blast of its own; `bombardier-twin.test.ts`
  says it. UNKNOWN whether the plan wants one share an attack: no line names it.

**NOT DONE.**
- O895 (the mapper, 5:15 AM MT): `warlord.ts` `marksOf`'s `neutral: Shape[]` and `trails.shapes` stay typed
  Shape. They may open to any shape of the contract once SIGNS A's 010adfbf (in A's 8febc6fa, handed in for
  t39, not on main) is main: I build on nothing that is not main. Red first, the trial after.
- O857: SIGNS A's WAITS A2 and A3, not built; neither blocks a hook.
- BUILD-37 9 (b), the Skylord held aloft inside the walls: after the contract's walls' seam is main.

**For the trial's union, from J (5:36 AM MT), STATED by J from a scratch merge of J's agent/boss-39 f94b16d0
with this branch, not measured by me:** `shared-part.test.ts` meets clean; `tests/sim/boss/lane-ends.test.ts`
is my file and conflicts with J's 8825aec7 (the same mend as my 862e84d4 with other comments): my side
whole, J's falls; `tests/sound/owed.json`: both lowered it by the tool, so the tool again after the union,
nothing by hand.

## T39 HAND-IN ON THE LANDED MAIN: the flip mend, hook 4, the Frame's `raised`, CROSSFIRE'S DOOR (the role's half) (Dec 4, 2026, 5:01 AM MT)

**The rev**: `agent/boss-2`, the commit that holds this section; the tree MEASURED is
**cbacdd351db81f3351689e8e7bd81c59532a47a9** (this section is the one file over it). It holds the landed main
(20f1bbd5, through origin/main cdde0066: the manager's BUILD-43 to 45 under work/), SIGNS B's
7434c780d6e5ae5923de8418335551a5a493e131 (its be763d23 with the landed main; named by SIGNS B's mail of
4:40 AM MT) and SIGNS A's dc798e422c1011331848c84221a87fa8b5a99e13 (mailed 2:25 AM MT; it holds 348f78bc).
origin/main moved to ad9e467e after my merge (kit/ and work/ only: addenda 020, 021, BUILD-46): not merged,
not measured.

| Commit | What | Red first |
| --- | --- | --- |
| 8fc06b22, 77a154ef; 38240253, 04610c6e; c4fdb469 | not yet on main, named for t39 before: `Ground.travels` as a list; B643 (the Hart's dry snap on the card's own last key); the hot slab's comment | yes (8fc06b22, 38240253) |
| 862e84d4, 1f2e8962 | THE FLIP MEND and the named time limits (the sections of 2:08 AM and 2:47 AM MT, below) | yes (probe) |
| 939ff992 | merge origin/main cdde0066 (t38 landed) | |
| cf10dc1f, 136f5c50 | `Frame.wayOut`'s seventh word `raised?: readonly SolidShape[]` (SIGNS A's A1; the boss agent's frame takes it on main); the test frame records `RoleCalls.wayOut[].raised` | cf10dc1f: tsc 6 lines, 1 failed 1 passed |
| 94e77ad1 | skylord.ts, the hot slab's comment: PICK becomes RULED (BUILD-43, 6; the lead's mail of 3:36 AM MT: "leave the circle, no new key"); no `Enemy.hurtBox` | |
| b023214f | `vi.setConfig({ testTimeout: FILE_MS })` in my thirty test files of tests/sim/boss (the lead's word of 3:17 AM MT); the slab's `it.todo` of beat.test.ts goes with its ruling | |
| 5aa33304, 49c00c4e | CROSSFIRE'S DOOR, the role's half (below) | 5aa33304: tsc 19 lines, 11 failed 1 passed |
| 69f4ec38, 69a14daf (merges) | SIGNS B's and SIGNS A's revs; the second merge alone is hook 4's red | 12 failed, 80 passed in the two table tests |
| fdc29011, HOOK 4 | roles.ts hands `sunMirrorFlank()`, `wallShatterRicochet()` (Marksman), `chainBlast()`, `iceSpikeBoxIn()` (Bombardier); roles-table.test.ts and roles-wired.test.ts name them. The hook turns nothing on | 92 of 92 after |
| cbacdd35 | tests/sound/owed.json by the sound's own tool: 16 lines fewer (B170, B171, B177, B223, B224, B225, B228, B569, B651, B652) | |

A wrong hour, said here because a pushed message is not rewritten: 49c00c4e's message reads "MEASURED 4:31 AM
MT"; the machine's clock read 4:28:06 AM MT after that commit.

### MEASURED

- THE WHOLE RUN, on cbacdd35, in the clone itself (its own node_modules, a real folder), ALONE (nothing
  beside it on the machine: two mails written, no command run), 4:34:52 to 4:59:30 AM MT: `npm test` exit 0:
  plan-values ok, tsc clean, vitest **872 of 872 files; 12,983 passed, 6 expected fail, 51 skipped, 9 todo**;
  1,469.21 s. `npm run build` exit 0 (4:59:42 AM MT).
- Before the landing, on never-pushed scratch unions (both ALONE): e369af98 (1f2e8962 + trial/t38 aeaaa6a4),
  2:15:58 to 2:39:51 AM MT: 866 of 866 files; 12,871 passed, 6 expected fail, 51 skipped, 10 todo; build exit
  0. f55b3436 (that + SIGNS A's dc798e42 + SIGNS B's be763d23 + hook 4 + FILE_MS + owed by tool), 3:40:40 to
  4:04:30 AM MT: 870 of 870 files; 12,969 passed, 6 expected fail, 51 skipped, 10 todo; build exit 0.
- Quick list (tests/sim/boss, engine-math, no-clock, tests/sound) on 49c00c4e, 4:28:26 to 4:31:46 AM MT:
  185 of 185 files; 3,181 passed, 10 skipped, 7 todo.
- THE PROBE (Hazard.shape and LaidShape.shape typed HazardShape, never committed), on cbacdd35: 528 lines of
  tsc in all; under sim/boss (not lords/) **117, all in the boss agent's files** (breaker.test 25, breaker-la7
  20, giant-flanker 14, giant-charger 14, lanes 11, giant-heavy 10, m9 5, giant 5, twin 3, beats.test 3,
  breaker-la6 2, over 1, over-ride 1, breaker-la5 1, breaker-la4 1, beats.ts 1); **mine 0, SIGNS A's 0,
  SIGNS B's 0**. Without the probe tsc is clean.

### CROSSFIRE'S DOOR, the role's half (SIGNS B's B1, B3; LA6-ashen-citadel.md l.79 to l.85; rows O896, O886)

The frame's half is the boss agent's and is on main (index.ts `damage`: a part with `ai.shared` takes a hit
on the boss's bar, the bonus by the part's own `ai.open`; shared-part.test.ts). Mine, in bombardier.ts:

- `twin?(state, ctx, fight, body): { name, at, radiusL } | null`, asked on every tick the Bombardier is
  moved, a held tick too. The first answer lays the part at `at` (addPart; `ai.shared = true`; targetable; the
  boss's health); then it walks to each tick's `at` at Walk (its own slowMult, round the solids, held on the
  ground) and stands with no answer. The frame alone takes it off, at the death. The bag:
  `BombardierOwn.twin?: { id, laid, openUntil, round }`, left out on the plain kit.
- `light` judges the second body as the first (its hurt circle on the bursting tick). Caught: the share off
  the one bar, and it ALONE stands open (`ai.open`) for the seconds `blasted` answers (null: the kit's stun;
  none named: the share alone), standing still. `blasted`'s blast is a `Caught` (`caught`: the id of the body
  caught; the first body's path is as it was). `burst`'s blast carries `twin: true` where it was caught.
- A Rise again shuts it (it stays). A Freeze on it holds its walk and lengthens its opening by the hold (LR67).
- PICK 1 (l.81 "it deals `bombardier.self_blast_share` damage to their shared health bar"): one blast, one
  share, however many of the two bodies it catches. To undo: a share a body.
- PICK 2 (l.81 against l.160): the second body's stand cuts nothing of the loop (the loop is the first
  body's); an attack thrown from it while it stands is the signature's to hold back (`before`).
- Proof: tests/sim/boss/bombardier-twin.test.ts, 12 tests on the role's fixture (laid once; walks a stride a
  tick; the slow; alone; again while open; both in one blast; the first alone; seconds a body; no seconds;
  Rise again; Freeze). No card answers `twin`: nothing is on; shared-part.test.ts (d) stays green.
- NOT in the door: no event is said for the second body's opening (beats.ts is the boss agent's; row O955's
  question stands until the card is seen); no contact, no shove.
- ASKED AFTER THE RUN BEGAN, NOT BUILT, NOT IN THIS REV (SIGNS B's mail of 4:44 AM MT): two words more in
  `twin`'s answer, `open?: true` (the kit's opening is both wardens': l.76, l.77 "2.0 s open for both
  wardens") and `run?: true` (the Great Barrel's tell, l.77 "both wardens break into a heavy clanking jog
  outward at Run speed"). Next rev, red first.

### PICKS

Two new (bombardier.ts, `twinBlast`, above); one fewer (the slab's became RULED, 94e77ad1).

### THE MAPPER'S ROWS (OWED 52)

- O836: of SEAMS A's NOT DONE what stands is one thing: a beat with a tell of nothing still takes the first
  loop's longer tell (beat.ts, `tellSeconds` at a beat's lock); no card asks otherwise; as it was. A Ground
  told (`Ground.told`) takes none: on main. The comments of card S3 are mended: on main.
- O857: the doors still owed after hook 4: none of SIGNS B's list but the two words above; SIGNS A's WAITS of
  its mail of 2:25 AM MT (A2: a Chain Blast's `hits` at impact and a husk's burst in an opening or a beat; A1:
  a way-out check that counts a solid, which `raised` now carries to the frame; A3: `staggers` is not asked in
  an opening, a beat or a Fall Back): not built, none blocks the hook.
- O896: built, above (49c00c4e).

### NOT DONE

- The two words of `twin` (above). SIGNS A's WAITS A2, A3 (above).
- BUILD-37 9 (b), the Skylord held aloft as a flier is: after the contract's walls' seam is main.
- NOT MINE, SAID ONCE: SIGNS A's card tests (la2 to la5 of the five roles) and the boss agent's test files
  name no time limit of their own (the lead's word of 3:17 AM MT); told to SIGNS A in one line.

## THE T39 CANDIDATE'S WHOLE RUN ON THE UNION WITH trial/t38; TIME LIMITS NAMED; HOOK 4 MADE READY (Dec 4, 2026, 2:47 AM MT)

**The candidate**: `agent/boss-2` **1f2e8962536eed5813fea9c349097410398b74ec** (pushed). Over the flip mend
(862e84d4, report e880000c; the lead took e880000c for t39 by its mail stamped 2:14 AM MT) it holds one commit:

- 1f2e8962, the lead's rule 1 of 1:22 AM MT (a test's time limit is a named number of its own): in five test files of
  mine every limit of a test that rides the real loop is a named constant. One was under the rule: the short ride of
  warlord-ride.test.ts stood at 120,000 and is `SHORT_RIDE_MS` 240,000. The two tests of
  warlord-stored-rides.test.ts that read the stored rides' list stood on vitest's 5,000 and take 60,000 each. The
  rest keep their numbers under names (runner-ring 600,000 / 900,000 / 600,000; bombardier-run 300,000 x 2 and
  900,000 x 2; fox-trail 900,000; warlord-stored-rides 300,000 and 900,000). No expect moved.
  MEASURED, the five files alone, 2:10:30 to 2:11:27 AM MT: 5 of 5 files, 17 passed, 8 skipped; tsc 0.
  STATED, not mine and not touched: tests/sim/boss/warlord-la7-ride.test.ts rides the real loop on `LONG` 120,000.

**MEASURED, the whole run**, on a scratch never pushed (e369af98 = 1f2e8962 merged with origin/trial/t38
aeaaa6a4cc4fa9bafb5ac09426ac0d6d249e050d, no conflict; the owed tool moved nothing there; tsc 0), ALONE on the
machine, nothing beside it, 2:15:58 to 2:39:51 AM MT: `npm test` exit 0, **866 of 866 files; 12,871 passed, 6
expected fail, 51 skipped, 10 todo**; 1,424.40 s. `npm run build` exit 0 after it.

**SIGNS A's shas (mails of 2:16 and 2:25 AM MT)**: 348f78bc (runner-la2.ts, the reach read whole, for the flip) and
agent/signs-a-cards-dv31 **dc798e422c1011331848c84221a87fa8b5a99e13** (the four DV31 cards: Chain Blast, Ice-Spike
Box-In, Sun-Mirror Flank, Wall-Shatter Ricochet; it holds my 862e84d4 and 348f78bc; alone it is red by tsc until
DV31 is on main, STATED by its owner). Neither is on `agent/boss-2` yet: a branch that holds dc798e42 compiles only
with DV31, which is trial/t38's until it lands.

**HOOK 4, made ready and not committed** (on the same scratch, with dc798e42 merged, d112e09d; the scratch is gone,
the hand's diff is kept as a patch off the repo):
- RED, MEASURED on the merge alone: roles-table.test.ts and roles-wired.test.ts 12 failed, 80 passed (the four
  files handed to no role, the makers not named). tsc 0.
- The hand: roles.ts `Marksman: [... acidBackwash(), sunMirrorFlank(), wallShatterRicochet(), slagFusedGroove() ...]`,
  `Bombardier: [... falseMoorings(), chainBlast(), iceSpikeBoxIn(), trampleTheBuds(frame) ...]`; HELD in
  roles-table.test.ts; the four vi.mock lines, WATCHED and MAKER in roles-wired.test.ts.
- GREEN, MEASURED with the hand: the two files 92 of 92; tsc 0; the owed tool takes 16 lines off
  tests/sound/owed.json (B170, B171, B177, B651, B652, B223, B224, B225, B228, B569 and the heads of their
  bodies); the quick list 2:42:17 to 2:45:40 AM MT: 187 of 187 files; 3,260 passed, 10 skipped, 8 todo.
- NOT MEASURED: a whole run with hook 4. It moves tests/sound/owed.json, so by the wait rule it makes its whole
  run on the landed merge, after t38 lands, and is handed in as its own full sha after the candidate's.

## THE FLIP OF Hazard.shape TO HazardShape: my files mended before it (Dec 4, 2026, 2:08 AM MT), for t39

By the contract's order of 1:55 AM MT (its table: work/INTEGRATION.md on agent/contract-flip-probe 3923326e, read, not
merged). Code **862e84d40569c17074dcc8c41bda05fa3c871e55** on `agent/boss-2`, over dabf407b. The flip itself is in no
commit: the probe (the two words in types.ts and modules.ts) was laid in the working tree, read, and taken back
(`git checkout src/sim/contract`) before the commit.

| File | The mend | Tests the hole, or fills |
| --- | --- | --- |
| tests/sim/boss/role-helpers.ts `inside` | takes HazardShape; a holed shape goes through `touchesHoled` | TESTS THE HOLE ("does this place hurt") |
| tests/sim/boss/role-helpers.ts `awayFrom`, `sameCapsule`, `reachAlong` | take HazardShape, open with `wholeOf` | fill (a depth, what the shape is, a reach) |
| tests/sim/boss/lane-ends.test.ts `rim`, `lineUnder` | take HazardShape, open with `wholeOf` | fill (how far a lane reaches, its middle line) |
| tests/sim/boss/warlord.test.ts `hurts` | its list is `{ shape: HazardShape }[]` (pattern B); it asks `inside` | tests the hole, through `inside` |
| src/sim/boss/skylord.ts (the second lane read back) | `ownShape(wholeOf(second.shape))` | fills (the lane's own line; the role laid it whole) |
| src/sim/boss/beat.ts (a ground's print) | `h.mark.shape` copies `ground.marks[nth]`, the shape the hazard was laid with on that tick, not `h.shape` | neither: the signature's own AnyShape, the same values as before |

A new test, tests/sim/boss/role-helpers-holed.test.ts (3 tests): `inside` on a disc with a strip cut out of it (in the
hole: no; beside the hole: yes; off the disc: no), `awayFrom` equal to the whole's, `sameCapsule` and `reachAlong` on
a holed lane equal to the whole lane's.

MEASURED, the probe on the mended tree (2:03 AM MT): `npx tsc --noEmit -p .` 532 lines over the repo; in sim/boss
(not lords/) **122, none in a file of mine**:
- J's, 117: breaker.test 25, breaker-la7.test 20, giant-flanker.test 14, giant-charger.test 14, lanes.test 11,
  giant-heavy.test 10, m9.test 5, giant.test 5, twin.test 3, beats.test 3, breaker-la6.test 2, breaker-la5.test 1,
  breaker-la4.test 1, over.test 1, over-ride.test 1, src/sim/boss/beats.ts 1 (l.181).
- SIGNS B's, 4: bombardier-la8.test.ts l.268, l.738; skylord-la6.test.ts l.138; src/sim/boss/warlord-la8.ts l.219
  (`inLiveMark`, "does this place hurt": the hole is to be tested). Mailed to SIGNS B with the mend, 2:09 AM MT.
- SIGNS A's, 1: src/sim/boss/runner-la2.ts l.129 (`reachOf(hazard.shape)`, a reach: `wholeOf`). Mailed to SIGNS A.
  The contract's table gave these two src lines to J and me; the files are the two card owners' by the table of
  Dec 3, 3:38 PM MT, so I mended neither (I wrote both mends, saw the probe read 0 for them, and took them back).

MEASURED without the probe, on 862e84d4's tree (2:03:54 to 2:07:08 AM MT): tsc 0; the quick list (tests/sim/boss,
engine-math, no-clock, tests/sound) 177 of 177 files; 3,128 passed, 10 skipped, 9 todo; 192.74 s.
NOT MEASURED: a whole run and a build on 862e84d4 (they are made on the scratch union with origin/trial/t38, which
was not pushed at 2:07 AM MT).

## HOOK 3 ON THE LANDED MAIN, AND THE BUILDS OF BUILD-41B (Dec 4, 2026, 1:54 AM MT)

**Rides t38** (the lead's list of 1:53 AM MT, place 10): b3cc67e541ef4c9756445f61dd5510c21be79715 = hook 3
(8ae826ad) merged with the landed main 43ae4af6 (t37). One conflict, tests/sound/owed.json: main's side
taken whole, then the sound's own write; the file differs from main's by sixteen cues gone (hook 2's
fifteen: B024 B033 B034 B540 B086 B087 B094 B134 B556 B254 B302 B303 B376 B377 B378; hook 3's B298).
MEASURED whole run on b3cc67e5, niced, alone (beside it: reads of its log, one git show of a file), 1:22:04
to 1:44:45 AM MT: plan-values ok, tsc clean, vitest 818 files of 818 passed; 12,411 passed, 1 expected fail,
51 skipped, 10 todo; 1,352.97 s; build exit 0.

**For t39**, commits on `agent/boss-2` over the merge of b3cc67e5 (8ef9c29f), beside the two of the section below:

| What | By | Red, mend | What it is |
| --- | --- | --- | --- |
| B643 on the card's own last key | BUILD-41B 1 (b), the lead's YES of 1:52 AM MT | 38240253, 04610c6e | runner-la2.ts `tick`: the share (tell_last_key_share) is of the CARD'S OWN tell ticks (R1, Tell, read by name), in a first loop too: the extra is in the hold (ENEMIES-animation.md l.51; LA2-blackwood-weald.md l.6). MEASURED red: expected [ 53 ] to deeply equal [ 44 ]. |
| The Hot Slab's square | BUILD-41B 1 (e); the contract's word of 1:52 AM MT | c4fdb469 | No box of a body on the contract today (STATED by its owner: a box moves every reader of `radius`/`hurtRadius`, a rev of C's as much as the contract's; it lays none without the lead's order). The target stays the circle of half the slab's side, inside the square: a PICK at skylord.ts lieBlock (LA6-ashen-citadel.md l.106, l.107; BALANCE-feel.md l.373), and a test marked todo names the four corners (beat.test.ts). If ordered, the word would be `hurtBox?: { hx, hy }` on Enemy; not written to until the contract mails a sha. |
| SIGNS A's b426a124 merged | SIGNS A, 1:06 AM MT | the merge | a comment alone in bombardier-la3.ts. |

BUILD-41B, the lines asked (mailed to the lead 1:50 AM MT, STATED by reading main 43ae4af6):
- 1 (b): the picture reaches its last key at tick 44 in a first loop and holds it to 66 (src/world/bodies/big/big.ts,
  attackPose: the keys run on the card's own tell, the extra is spent in the last key).
- 1 (c): O819: nothing sounds twice (skylord-la4.ts names no B183; the data keys B183 to `Rookery Call|recovery`). Closed.
- 2: each role reads its helper cap by name (bossHelperCap) and counts only bodies of form 'helper'. The one
  UNKNOWN, read since: no card file lays a helper beside the role's beat but bombardier-la7.ts (Trample the
  Buds), and it asks `alive(state) < cap` of the same cap before `frame.helper`. No fault found.

MEASURED on c4fdb469 (1:53 to 1:56 AM MT, alone): tests/sim/boss + engine-math + no-clock + tests/sound: 176 files
of 176 passed; 3,125 passed, 10 skipped, 9 todo; 189.13 s; tsc clean; owed.json unmoved by the sound's write.
MEASURED on 8ef9c29f (1:46 to 1:49 AM MT): the same list, 176 of 176; 3,125 passed, 10 skipped, 8 todo.
NOT MEASURED: a whole run with the commits after b3cc67e5 (owed on a scratch union with origin/trial/t38).
The lead's word of 1:58 AM MT: the slab's square is NOT built for t39; the pick stands and goes to the manager.

A stamp I got wrong: my one-line ask to the contract's owner is headed "1:58 AM MT" and left about 1:51 AM MT
(its answer is stamped 1:52 AM MT). That hour was not read off the clock.

## AFTER HOOK 3 (Dec 4, 2026, 12:57 AM MT): for t39

Commits over 8ae826ad (hook 3's frozen lineage); none of this is in hook 3's hand-in.

| What | Asked by | Red, mend | What it is |
| --- | --- | --- | --- |
| `Ground.travels` as a list | SIGNS A, 12:30 AM MT (the Ricochet's two shards, LA5-frostpeak-pass.md l.55) | 8fc06b22, 77a154ef | beat.ts: `travels?: Travel | readonly Travel[]`; a list is one Travel for each of the ground's LAST marks in their order (a Travel more than there are marks is none); the marks before them stay; with `shared` all are the first mark's group. One Travel alone is as before. |
| SIGNS B's c5449a86 merged | SIGNS B, 12:48 AM MT | 1e9f502e (the merge) | bombardier-la8.test.ts: the haul's leading edge is a test (the todo of l.256 turned); bombardier-la8.ts words only. |

MEASURED on 1e9f502e (12:53 to 12:56 AM MT, alone): tests/sim/boss + engine-math + no-clock + tests/sound: 169 files,
168 passed, 1 failed (beats.test.ts, the moment B643 of runner-la2.ts; cured where trial/t37's data is);
3,075 passed, 10 skipped, 9 todo; 193.16 s; tsc clean. NOT MEASURED: a whole run with these.

## HOOK 3 (Dec 4, 2026, 12:52 AM MT): Follow Her Through handed; the doors after hook 2 with their whole run

Handed: `agent/boss-2` 06dc9c08f0994e6ffbb1c02fe9cd64b61d3ce6f8 (this report's commit is over it and holds no code). It
holds hook 2 (cbdd467b) whole, the doors of the section below (all of them: `target` of the hot slab,
`unseen`, `groundLaid`, `ended`, `drops`, `Ground.mark`, `Ground.shared`, `keeps`, `from`, `Ground.travels`,
`staggersInStand`), and two merges of the cards' owners:

- SIGNS B's b2451e1960ee0bfa6021aa253f094c497a8a4165: card 5, Follow Her Through (marksman-la7.ts, land 7,
  key `marksman.la7`), with the rider's own probe for the place he comes out at and on door B5 (`unseen`);
  skylord-la6.ts answers `target` (the hot slab's part).
- SIGNS A's 0b2422acf18c6f98381a683fb26a0c7a193f4958: Thorn Stakes answers `ended` (marksman-la2.ts).

The hook: the merge of b2451e19 was the red (MEASURED: roles-table.test.ts 3 red, roles-wired.test.ts 3 red:
marksman-la7.ts handed to no role); 150ff8cb, the mend, hands `followHerThrough()` to the Marksman in roles.ts and
names it in the two table tests (HELD 'Follow Her Through', MAKER 'followHerThrough', its line of vi.mock).
The Marksman holds six cards now (lands 1, 2, 3, 6, 7, 8), the Bombardier five (1, 2, 3, 7, 8). No card
that is off was turned on. owed.json by the sound's own tool: it falls by exactly one line, B298 (the cue
Follow Her Through plays, `DOUBLE` of marksman-la7.ts), MEASURED by the diff on the branch and again on the
scratch union.

MEASURED, the whole run on the scratch union 712ce7d5 (= scratch 9ec33c34 [cbdd467b + trial/t37 8bfbdb14]
+ 06dc9c08, owed.json by the tool; never pushed), alone, 12:28 to 12:51 AM MT: plan-values ok, tsc clean,
vitest 818 files all passed; 12,411 passed, 1 expected fail, 51 skipped, 10 todo; 1,383.26 s; build exit 0.
NOT MEASURED: 06dc9c08 on the landed main (owed at the landing mail: the merge, a whole run, the full sha).
NOT IN IT: SIGNS B's c5449a86 (the haul's leading edge as a test; mailed 12:48 AM MT, after this run began)
and `Ground.travels` as a list (SIGNS A, 12:30 AM MT): the next hook's.

STATED by SIGNS B, 12:48 AM MT: the haul-back's leading edge alone hurting is what LA8 l.113 asks; the door
stays in the haul.

## THE DOORS AFTER HOOK 2 (Dec 4, 2026, 12:25 AM MT): for hook 3, not for t38 unless handed with a whole run

Branch `agent/boss-2`, commits after cbdd467b (hook 2's frozen lineage, below). Each door red first (the
red test is its own commit before the mend). None of this is in hook 2's hand-in.

| Door | Asked by | Red, mend | What it is |
| --- | --- | --- | --- |
| The hot slab's part | the lead 8:31 PM, SIGNS B | 75a3aeb4, c4a94d6d | skylord.ts: `landed` answers `target?: { radiusL }`; the role lays a part (`BLOCK_PART = 'block'`) by addPart on the fallen block, routes its hit to `struck`, fades it when the block crumbles, breaks, is taken, or the Skylord dies. The count of hits stays the signature's. |
| `leaps` answering `unseen` | B5, Q-B2 | 58326062, 2d76efd8 | marksman.ts: no target from the leap's first tick to the recovery's first (or a Rise again). No `Leap.outAt`: a Freeze would make it false. |
| `groundLaid` | A4, B10 | 291d8589, 95f65de3 | beat.ts: `groundLaid?(state, ctx, fight, body, ground, laid: { ids, liveAt, endAt } | null)`; ids in the order of the marks. Named so because RunnerSeams has a `laid`. |
| `ended` | A7 | 5fd03a28, ceb68fe5 | Marksman, Bombardier: `ended?(..., why: 'rose' | 'died')`, at the end of the role's rest() on a Rise again, and from its died(). |
| `drops` | Q2 | 93bf1b80, d9995b5b | marksman.ts: asked each tick of a line in its tell; true clears that line alone, no `flown`; the strike ends when the lines left have flown. |
| `Ground.mark`, `Ground.shared` | SIGNS B, SIGNS A | ba4b0b65, 024f3997 | beat.ts: `mark?: DangerMarkKind` printed on each mark (`Hazard.mark`, a copy of its shape, from the tick laid); `shared`: `once` marks are one group (H2). |
| `keeps`, `from` | B4, B2 | a492ce9f, 22e3f950 | bombardier.ts: the band of a rest in the kit's place; the place a Fuse Roll's lane starts (aimed from there at the rider; the body faces the rider). |
| `Ground.travels` | B9, SIGNS A | bbc5f6f2, 7a32f8aa | beat.ts: `travels?: { from, to, wideL, as?: 'roll' | 'shot' }`: the ground's LAST mark (the lane as told, the signature's to give, as bombardier-la8.ts already does) goes its lane in the ground's life: a roll's leading band (boss_leading_edge_L) or a shot's flown part, the stand-in capsule of role.ts. No box, no print (bombardier-la8.test.ts l.682 asks none: the lead's rule of 9:02 PM). No lingering clock on it. |
| `staggersInStand` | SIGNS A 12:16 AM | 95cdc76f, 6d372f20 | bombardier.ts: asked while it stands open in a stand; with `blast` the share, and open to the later end; never shorter. A seam of its own: a card that answers `staggers` is asked as before. |

STATED, not measured in a whole run: `Ground.travels` changes what a HANDED card does (Snag the Chain's
haul-back answered `travels` already: before 7a32f8aa its whole lane was live for the haul's life, now only
the censer's leading band hurts). bombardier-la8.test.ts is green on it (its one todo names this door); the
whole run of the rev that carries it will say what m9 reads of it.

MEASURED on 7a32f8aa (12:15 to 12:19 AM MT, alone): tests/sim/boss + engine-math + no-clock + tests/sound:
168 files, 167 passed, 1 failed (beats.test.ts, the moment B643 of runner-la2.ts; cured where trial/t37's
data is); 3,019 passed, 10 skipped, 10 todo; tsc clean. MEASURED on 6d372f20 (12:21 to 12:24 AM MT, alone): the same quick list, 168 files, 167 passed, 1 failed (beats.test.ts B643, the same); 3,020 passed, 10 skipped, 10 todo; 191.21 s; tsc clean. NOT MEASURED: a whole run with any door after cbdd467b.

Hook 2's ONE RUN (the lead's 11:29 PM MT), MEASURED on the scratch union 9ec33c34 (= cbdd467b + trial/t37
8bfbdb14, owed.json by the sound's tool; never pushed), alone 11:31 to 11:53 PM MT: plan-values ok, tsc
clean, vitest 817 files all passed; 12,345 passed, 1 expected fail, 51 skipped, 10 todo; build exit 0.

NOT DONE: `twin`/`blasted` with `caught` (B1, B3: after the boss agent's Crossfire door is main); the word
`raised?` of `Frame.wayOut` (after the boss agent's frame rev is main); `staggersInStand` is not asked in
the kit's opening (a blast of the signature's there takes no share: not asked for); hook 3 (card 5 Follow
Her Through, skylord-la6's `target`, SIGNS A's 0b2422ac and its four cards after DV31); BUILD-37 9 (b).

## HOOK 2: SIGNS A's four cards and SIGNS B's four, with the doors `lays` and `Ground.told` (Dec 3, 2026, 11:30 PM MT), for t38

Branch `agent/boss-2`; the code this section measures is 09d35ac88aba9cdbe96f1c921a26eb2b57c4843d. It holds
hook 1 (4113fba0, below), SIGNS A's cards (agent/signs-a-cards 8b9546f5, then agent/signs-a-told cb15fb01
and 09d35ac8, built on my tree) and SIGNS B's (agent/signs-b-cards 6379f9bc, then agent/signs-b-cards-b8
ef0b98c0, built on my tree). The lead's rulings: 10:33 PM MT (two hook revs) and 11:02 PM MT (three limits).

### What it holds

- THE HAND (roles.ts): the Marksman holds Crank Wind, Thorn Stakes, Acid Backwash, Slag-Fused Groove and
  Fixed Angles; the Bombardier holds Hold Still, Backdraft Bloom, False Moorings, Trample the Buds and Snag
  the Chain. Each red first in roles-wired.test.ts (a file of the folder with no line of vi.mock).
  Limit (a): `roles-table.test.ts` names the ten by their name on the land card (HELD), `roles-wired.test.ts`
  by the maker rolesOn calls (MAKER). MEASURED, a mutant (Snag the Chain not handed): 5 red in the two files.
  Limit (b): the hook turns nothing on; Fixed Angles is off by its own card until the data names its setting.
- DOOR `lays` (SIGNS A's list, A1; LA3-blighted-mire.md, False Moorings), red 2ec3cb3e, mend 964a359f:
  `lays?(state, ctx, fight, body): Ground[] | null` of `MarksmanSeams` and `BombardierSeams`, asked every
  tick after the role's clocks; each ground is laid by the one layer of `beat.ts` (its tell, its check).
- DOOR `Ground.told` (A3; LA2-blackwood-weald.md l.87 the cloud "from impact", LA3-blighted-mire.md l.59 the
  disk that "goes live there on arrival"). First built 25f0bee7 with a test that asked neither thing the
  lead named at 11:02 PM MT; then red first bebf6223, mend 67e0154c; then SIGNS A's fact of 11:09 PM MT
  (the pool's neutral ring was drawn but not in the lock's check), red d644bc5e, mend 2507f548. As it
  stands: told ground is laid live on the tick it is answered, with no tell of its own and no second check,
  ONLY where each of its marks is, word for word (the same kind, the same numbers), an `also` mark the
  signature answered at the lock of `lines` or `rings` that (1) was counted in that lock's one way-out
  check (it hurts, or it says `lands`, or it is one of the attack's own marks), (2) stands yet (the role
  takes its told marks away where it takes its neutral ones), (3) has stood the whole tell of that lock.
  Else none is laid (BUILD-24: no strike with nothing drawn before it). The marks are kept in the role's
  bag under `told` (`ToldMark`: shape, from, liveAt, counted), left out until a signature answers one, so
  the plain kit's bag is bit for bit as it was; `BeatHost.told?(fight)` hands them to the layer.
- The test's lines (the lead's ask, "cite its lines"): `tests/sim/boss/marksman.test.ts` l.1353 to l.1427
  and `tests/sim/boss/bombardier.test.ts` l.1451 to l.1525, six rides each (told, elsewhere, wider, untold,
  uncounted, early). The ground laid is the place told: l.1418 / l.1516 (`laid.shape` equals the disk
  told), live on that tick l.1419-1420 / l.1517-1518. The mark stood there no less than the tell the card
  gives the piece: l.1413-1414 / l.1511-1512 (it stood on every tick from the lock to the laying, and
  that is no less than the kit tell with the first loop's extra, both read by name). Counted at the lock:
  l.1405 / l.1503. Elsewhere, of another size, untold, shown but not counted, before the tell's end: none
  laid, l.1407 / l.1505. Ground not told is as before (the test after it).
- `tests/sound/owed.json`, limit (c): by the sound's own tool only (mine and SIGNS A's runs of it). Fell
  since hook 1, MEASURED by `git diff 6bce425d 09d35ac8 -- tests/sound/owed.json`: B086, B087 (Thorn Stakes),
  B094 (Backdraft Bloom), B134, B556 (False Moorings), B254 (Slag-Fused Groove), B302, B303 (Trample the
  Buds), B376, B377, B378 (Snag the Chain). B437 moved a line within its list, no more.

### MEASURED

- 09d35ac8, the quick list alone (11:23 to 11:26 PM MT): tsc clean; 168 files, 167 passed, 1 failed
  (beats.test.ts, the moment B643, until DV30 78c89596 is main); 3,007 passed, 10 skipped, 10 todo.
- A preliminary whole run on the older 030d306a (11:00 to 11:23 PM MT, quick tests of mine beside it, so
  it is no hand-in run): 787 files, 784 passed, 3 failed; 11,932 passed, 1 expected fail, 51 skipped, 11
  todo; no worker killed. The three: B643; m9-roles.test.ts l.222 (the pool laid as a tell hazard in a
  first loop; cured by `told` on the pool, cb15fb01 and 09d35ac8); marksman-la8.test.ts l.499 (the test's
  own rider was carried with the sidestep; cured by SIGNS B's ef0b98c0).
- NOT MEASURED on 09d35ac8: the whole run and the build. Both follow the landing of t37 (the lead's rule).

### NOT DONE

- Doors still owed: `Ground.mark` (SIGNS B: one mark word for all of a ground's marks is enough), `travels`
  (B9), `ended` (A7), `drops` (Q2), `laid` (A4/B10), `Leap.outAt` and `leaps` answering `{ unseen: true }`
  (B5), `keeps`, `from` (B4, B2), `twin`/`blasted` with `caught` (B1, B3), the word `raised?` of
  `Frame.wayOut` in role.ts; SIGNS A's later asks (`group`, a mark that flies its line, `staggers` in the
  blasted stand).
- BUILD-37 9 (b), the Skylord held aloft as a flier is: after the contract's walls' seam.
- The hot slab (t38, with SIGNS B).

## THE HOOK, LA1, with DOOR B8 (Dec 3, 2026, 10:59 PM MT), for t38

Branch `agent/boss-2`; the code this section measures is 6bce425d6456130515539ec1ec494624baad26d3. It holds
07d9eae9 (B643 and the box readers, in t37), main bced987f (merge 4c4d0822: the lead's records alone over
36e6bd11) and the weapons' helper's SIGNS LA1 rev 2 41ee78f9 (merge 21c08798, no conflict), by the lead's
ruling of 8:39 PM MT ("YOUR hook rev holds that sha").

### What it holds

- DOOR B8 (SIGNS B's list, B8; LA8-dawnreach-terrace.md l.83, Fixed Angles' sidestep), red first 01617a78,
  the mend 3cc195ca. `before` of `MarksmanSeams` and `BombardierSeams` answers `{ at, openS, waitS? }`:
  having come to the place the role stands there `waitS` seconds SHUT, then open for `openS`; with an
  `openS` of nothing the attack's tell begins on the tick the wait ends. In `beat.ts`: `stand(..., waitS = 0)`;
  the bag's `Interlude` has `waitS?` and `shut?` (plain data; a bag laid before these words reads as no
  wait); `arrived` is told once, when it has come there. Tests: marksman.test.ts and bombardier.test.ts,
  "before with `waitS`" (every tick of the wait shut, every tick of the opening open, the full tell after,
  the bag JSON-safe; with and without an opening).
- THE HOOK, LA1, red first 8f0c938e (6 tests red: roles-table.test.ts 3, roles-wired.test.ts 3), the hand
  6bce425d: `roles.ts` hands `marksman(frame, [crankWind()])` and `bombardier(frame, [holdStill()])`;
  roles-table.test.ts keeps what the Marksman's and the Bombardier's makers are called with (ROLE_OF has
  the two words); roles-wired.test.ts watches `marksman-la1.ts` and `bombardier-la1.ts` (a vi.mock line a
  file) and reads the folder for the two roles' files.
- `tests/sound/owed.json` made anew by the sound's own tool (`SOUND_OWED_WRITE=1 npx vitest run
  tests/sound/owed.test.ts`), never by hand: exactly B024, B033, B034 and B540 fall (MEASURED by the diff).

### MEASURED on 6bce425d

- Whole run (fresh worktree of the sha, `nice -n 15 npm test`, 10:29 PM to 10:55 PM MT, 1538.92 s):
  plan-values --check and tsc --noEmit clean; vitest 779 files: 776 passed, 1 failed, 2 NOT FINISHED; tests
  11,685 passed, 1 failed, 1 expected fail, 51 skipped, 9 todo; "Errors 2".
- The one red: tests/sim/boss/beats.test.ts l.577 (B643 is no bossBeat in main's data until DV30; the same
  red as 07d9eae9's, in t37 behind DV30).
- The two not finished: the workers of tests/sim/director/first-minute.test.ts and
  tests/sim/integration/run-wall.test.ts ended by SIGTERM ("Worker exited unexpectedly with signal
  SIGTERM"), both begun in the run's first minutes, while I ran tsc and vitest of my next work beside the
  run in my own clone. UNKNOWN what sent the signal. Run again alone on the same tree (10:55 PM to 10:58 PM
  MT, 158.26 s, nothing beside it): 2 files passed; 98 tests passed, 4 skipped.
- `npm run build` on the same tree: exit 0.
- Quick list on 6bce425d before the run (tests/sim/boss, engine-math, no-clock, tests/sound): 160 files, 159
  passed, 1 failed (the same l.577); 2,806 passed, 10 skipped, 9 todo.

### NOT DONE

- The doors after B8 and the hook of SIGNS A's and SIGNS B's cards: the next rev (hook 2).
- SIGNS B's marksman-la8.test.ts was written before B8 stood; on a tree with B8 its "Never: the Fan and the
  Bearing Shots never fire between bearings" finds no Bearing Shots line in two loops (MEASURED on the hook
  2 work, not on this sha, where the file is not). It is SIGNS B's to read; told by mail.

## BOX READERS, with B643 over the landed t36 (Dec 3, 2026, 10:20 PM MT)

Branch `agent/boss-2`, over main 36e6bd11 (the landed t36; merge 9a6ad38e, no conflict; `runner-la2.ts`
merged by itself with SIGNS A's senders). Red first 1840f4b7, the mend 7a20012f (the code this section
measures). B643 (366d7357) rides in the same sha, unchanged.

### What is opened (the lead's 5:27 PM MT order: the places typed Shape, opened so a box can be laid and checked)

- `role.ts`: `Frame.wayOut(..., marks: AnyShape[])`; `ownShape(shape: AnyShape): AnyShape` gives every shape
  of the contract back as it is, a box among them (before: no shape for a box).
- `beat.ts`: `BeatMark.shape`, `Beat.clearOf`, `Ground.marks`, the beat's bag (`Interlude.neutral`, the
  marks that lock later) take AnyShape.
- `marksman.ts`, `bombardier.ts`: the bag's `neutral` and the marks of a lock take AnyShape (a signature's
  `also` mark may be a box).
- `runner.ts`: `LandingMark.ring`, `LandingMark.neutral` and the bag's `landing.neutral` take AnyShape.
- `skylord.ts`: a comment at the cross's second lane; and O836's first half: five comments of card S3 cite
  their own lines (`game-plan/ENEMIES-bosses.md` l.455 Strike, l.456 Recovery; they stood one too high).
- Tests: `tests/sim/boss/box-marks.test.ts` (new, 15 tests: a box through ownShape, a beat's danger mark,
  a neutral mark, a mark that locks later, `clearOf`, a Ground, each role's bag), `roles.test.ts` (ownShape
  of a box is that box), `role-helpers.ts` (the fixture's `wayOut` takes AnyShape).

### What is NOT opened, and why (the 22 lines that know a lane by `kind === 'capsule'`: mine)

- `runner.ts` l.534 and l.1163, `marksman.ts` l.652: each reads the role's OWN list (the Runner's circles,
  the Marksman's caltrop patches), which the role makes itself as circles: a box never reaches the line.
- `warlord.ts` `marksOf`'s `neutral: Shape[]` and `trails.shapes`: picture only, no hazard and no check;
  opening them breaks SIGNS A's `tests/sim/boss/warlord-la4.test.ts` l.167, l.168, l.216 at tsc (MEASURED
  on the scratch). Left typed Shape; said here so its owner opens its test with the type.
- The roles' own made shapes stay typed Shape and stay the STAND-IN (`bandOn`, `leadingBand`, `laneTold`,
  `flownPart`): no hazard that hurts is laid as a box (the lead's rule until his mail of the table).

### MEASURED

- On 1840f4b7 (the red test alone): `box-marks.test.ts` and `roles.test.ts`, 47 tests, 2 red (ownShape gives
  no box back) and 45 green; `npx tsc --noEmit` 10 errors, all "BoxShape is not assignable to Shape" in
  `box-marks.test.ts`.
- On 7a20012f: those two files with the two of B643, 4 files, 89 tests green; `npx tsc --noEmit` clean.
- The contract's row on 7a20012f (`tests/sim/integration/box-readers.test.ts`, on main since t36):
  "boss ownShape (role.ts l.366): the boxes it gives no shape for": asked 80, same 80, missed 0. Green.
- Whole `npm test` on 7a20012f, a fresh worktree, niced, 9:57 PM to 10:20 PM MT: 777 files, 776 passed,
  1 failed; tests 11,700 passed, 1 failed, 1 expected fail, 51 skipped, 9 todo.
- `npm run build`: exit 0.
- THE ONE RED, not in a file of mine, not loosened: `tests/sim/boss/beats.test.ts` l.577 (the boss agent's):
  "runner-la2.ts names the moment B643, which the data's sound triggers do not hold". The landed main's
  `src/data/sound-triggers.json` l.5222 still pairs B643 as an attackBeat of R1's tell; the data's DV30 pairs
  it as a bossBeat under the Hart's id. The lead lists B643 after SOUND 20 and DV30 for that reason. The
  stampede's hair of the last run is gone with the scene's rev 13 on main.

### PICKS

None new. (The PICK at `skylord.ts` l.940 cites l.455 now, the Strike's own line.)

### NOT DONE

- O836's second half (the first loop's longer tell on a Ground or a beat with a tell of nothing): not
  built; it is the same fact as SIGNS A's A3 and is mended with `Ground.told` in a hook rev.
- The hook rev (t38): the three hands' cards over their merged shas. PROVEN AHEAD on a scratch (never
  pushed) of trial/t36's tip with the weapons' helper's 04ae1f55: the hand in `roles.ts`, the two words and
  keepers in both table tests, `tests/sound/owed.json` by the sound's tool (it drops exactly B024, B033,
  B034, B540): quick list with `tests/sound` 158 files green, 2,785 tests passed; tsc clean.
- The doors of the signs' list (the section below), the hot slab's part (t38, with SIGNS B).

## THE SIGNS' ONE MAIL on the Marksman's and the Bombardier's hook: my answers (Dec 3, 2026, 8:58 PM MT)

Asked by SIGNS B for the three hands (the weapons' helper LA1, SIGNS A LA2 to LA5, SIGNS B LA6 to LA8), mail
of 8:55 PM MT. All of this section is STATED: read by me in `marksman.ts`, `bombardier.ts`, `beat.ts`,
`role.ts` on the scratch of trial/t36's tip 3e2a662d; nothing of it is built or run. Every door below is
built red first, in a hook rev, after the box readers. A door is named once; where two hands ask the same
door both names stand beside it.

### What the code does today (the facts the hands asked for)

- Helper (4a), Q-B4's second half: `rings` answering `{ rings: [] }` (and no danger `also`) is read as a
  throw with no way out. At a LATER throw: that keg and those after it are cancelled, rings already drawn
  burst, the recovery begins when the last of them has burst, and `recovers('lob')` is asked there. At the
  FIRST throw (the wind-up's end) it is the kit's l.145: the rest, no recovery, `recovers` is not asked.
  `staggers` is asked in the wind-up, before the phase moves, so the wind-up's last tick is asked.
- Helper (4b): the Marksman's `staggers` is asked before the rest's Fall Back check of the same tick; a
  stand it answers leaves no rest on that tick, so no Fall Back begins. Not asked in the walk in, an
  opening, a beat or stand under way, and the leap of a Fall Back. No seam forbids the Fall Back by itself.
- Q-B1: a neutral `also` (class null) stands in the bag's `neutral` to the attack's recovery (cleared where
  the recovery begins, at a stagger, at a Rise again). Given at `nth` 0 of a burst it stands until the third
  line has flown. Give it once: a second giving is a second mark.
- Q-B2: the Marksman's body is a target through the leap today (the role never writes `targetable`).
- Q-B3: `staggers` is not asked on the tick the leap ends (it is asked before the phase moves); it is asked
  from the next tick, the recovery's second, unless `recovers('fallback')` answered a stand.
- Q-B4: `before` is asked once an attack (and once more after each stand it answered), never a line.
  `lines` answering `{ lines: [] }`: at a burst's `nth` 0 the burst is not played and the rest is (the burst
  is the plain attack); at a later `nth` that line and those after it are cancelled and the recovery begins
  when the locked lines have flown; at a Fan or a Wall the plain attack is played in its place. A bearing a
  line: change it in `lines('burst', nth)`, which is asked at each line's own lock.
- Q1: a Fuse Roll's lane ends at the first wall, the ring's or the map's, and at no prop and no raised
  barrier (the file's own WAITS, LR71). The Marksman's body rides round what `footingOf` reads, which is
  `solidsOf`: a raised barrier is ridden round.
- Q2: no word clears one line by its `nth`; `staggers` clears every line not yet live.
- A4, B10: `bt.ground`'s answer is not handed back. The bag's `ground` holds `{ id, liveAt, endAt }` of all
  Ground laid, with no name; the hazard carries the Ground's name as `attack` and the body's id. `spend` of
  role.ts ends one early and the ground's clock leaves a spent one spent. A stagger clears no Ground: Ground
  lies on its own clock to its end, a Rise again or the fight's end.
- A3: true, `tellSeconds` adds the first loop's extra to a Ground's `tellS` of nothing, and `bt.ground`
  runs its own way-out check.
- A5: a Ground with `once: false` is lingering ground, its marks of one laying on one clock (role.ts
  `lingering`, l.158): one hit in `lingering_ground_every_s` for all of them. Where the Ground's `lifeS` is
  no longer than that, it is one hit for the pair with today's code.
- A6: of a helper `catches` took, the role does nothing more: it is not killed, not held, not counted in
  the blast's `fell`. `ctx.modules.enemies.kill(state, ctx, id, null)` is the role's own call for a helper
  a blast kills: the same call is right for the husk and for the cloud's Thralls. Making it stand still and
  hurt nobody is the enemies' module's (the enemies' agent), not a role's.
- B7: `liveHelpers` counts `form === 'helper' && !gone`; the cap is `bombardierKit(data, land).helperCap`.
  There is no other door: count as it does.

### The doors I build, with the names the hands may write against

| Door | Asked by | Shape (PROPOSAL until built) |
|---|---|---|
| The frame to a maker | B7, A1 | a signature's maker that needs it takes the frame: `trampleTheBuds(frame)`, handed in `roles.ts`. No seam changes. |
| `lays` | A2 | both roles: `lays?(state, ctx, fight, body): Ground[] | null`, asked once a tick after the role's clocks (after that tick's `flown`, `burst`, `catches`); each is laid as `flown`'s is. |
| `laid` | A4, B10 | both roles: `laid?(state, ctx, fight, body, ground, ids: number[], liveAt: Tick): void`, told of every Ground asked for; `ids` empty where it had no way out. Ending one early is `spend`. |
| `Ground.told`, answer's `ground` | A3 | `lines`/`rings` answer `ground?: AnyShape[]`: places counted in the lock's way-out check, no hazard; `Ground.told: true`: laid live on its tick, no first-loop extra, no second check. |
| `drops` | Q2 | Marksman: `drops?(state, ctx, fight, body, shot: { attack, nth }): boolean`, asked each tick of a line not yet live; true clears that line alone, no `flown`. |
| `ended` | A7 | both roles: `ended?(state, ctx, fight, body, why: 'rose' | 'died'): void`. |
| `Leap.outAt`, `leaps` answering `unseen` | B5, Q-B2 | `Leap` with `outAt: Tick`; `leaps` may answer `{ unseen: true }`: no target and no touch through the leap. |
| `before` with `waitS` | B8 | `{ at, openS, waitS? }`: it stands `waitS` there, not open, then `openS` open. |
| `keeps` | B4 | Bombardier: `keeps?(state, ctx, fight, body): { fromL: number; toL: number } | null` in the kit's band's place. |
| `from` | B2 | Bombardier: `from?(state, ctx, fight, body, attack): Vec | null`, where an attack is made from in the body's place (the Roll's lane's start). With B1. |
| `twin`, `blasted` with `caught` | B1, B3 | the role's half only, AFTER the boss agent rules the frame's half (a part whose hits fall on the boss's bar, with the opening bonus, that ends the fight). |
| A Ground that travels | B9 | `Ground.travels?: { from: Vec; to: Vec; wideL: number }`, played with the STAND-IN (`leadingBand`); no box until the lead's mail. Last of the list. |

### Not mine

- A1, the way-out check with a solid that is not yet raised: the check is the frame's (the boss agent's).
  My half is the line of `Frame` in role.ts once he rules it; my proposal is a last word of `wayOut`,
  `raised?: AnyShape[]`.
- A5 beyond the lingering clock, A6's standing husk, B6, the frame's half of B1, the unnamed numbers: as the
  hands named them (the rider's, the enemies', the contract's, the boss agent's, the data's).

### The hook itself

- By the lead's ruling of 8:39 PM MT no hand's file of the two roles is listed alone and no hand edits
  `roles.ts`, `roles-table.test.ts`, `roles-wired.test.ts` or `tests/sound/owed.json`: so the test edits do
  NOT land first alone (ROLE_OF with a role that has no file is red at `roles-table.test.ts` "every such
  role has some"). Each hand's sha comes to me and to the lead; my hook rev holds it and adds, red first,
  the hand in `roles.ts`, the two words in both tests, the keepers, and the fall of `tests/sound/owed.json`
  by the sound's own tool (`SOUND_OWED_WRITE=1`), never by hand.

### THE HOT SLAB, my three points to SIGNS B

1. The seam: a word of `landed`'s answer, `target?: { radiusL: number }`, in the place of a seam asked each
   tick: `landed` is asked once, when the block lands, of the block itself (where it lies and until when).
   The role lays the part there, keeps its bar whole (the count is the signature's), and fades it when the
   block crumbles, breaks or is taken at a Rise again.
2. `addPart` is a circle. A square target is no reader of mine: a body that is a box is the contract's and
   the weapons'. Until one is ordered the target is the circle the signature names.
3. A weapon's hit on the part comes to the role's `hit` with the part as `body`; the role finds the block by
   the part's id and asks `struck` with that block.

## B643: the dry snap of the Bramble Cutoff's last beat (Dec 3, 2026, 8:31 PM MT)

The lead's order of 7:56 PM MT. Branch `agent/boss-2`, over main 7a5b39ce (merge 94ef3ecd).
Red first 043714ed, the sender 366d7357 (the code this section measures).

- THE PLAN: `game-plan/boss-cards/LA2-blackwood-weald.md` l.167 "husks unwrap on the last beat. The inside
  end shows a pale arrow and a dry snap."; `game-plan/sound/cues.tsv` l.945 (B643) "last beat of the linked R1
  tell"; `game-plan/ENEMIES-animation.md` l.47 "The last key ... is reached at 0.8 T and held to T" (the
  setting `tell_last_key_share`). The lead's ruling: the last beat is the tell's last key.
- WHERE: `src/sim/boss/runner-la2.ts`, a `tick` seam of the signature (the file is SIGNS A's by the table of
  3:38 PM MT; the lead named it for this order; SIGNS A is told, mail of 8:10 PM MT). No state is added.
  The linked tell is known by the role's own bag: phase `tell`, attack `caltrop`, and its end is the tick
  the wall goes live (`cutoffOwn.from`, written by `spill` on the tick the tell is laid). An R1 without a
  legal link, and a tell cut by a Rise again, say nothing.
- THE TICK: the first tick of the tell on which the share of it gone by is the setting's or more, which is
  the share of the tell's ticks rounded up. It is asked as a quotient so that a product a float carries a
  hair past a whole tick cannot move it by one. No number is typed.
- ONE SENDER: the word goes through `sayMoment` of `beats.ts` (the boss agent's); the file emits nothing.
- THE TEST: `tests/sim/boss/runner-la2-snap.test.ts`, 4 tests: a legal link in the first loop (the longer
  tell) and in a later loop (the plain tell), each: one bossBeat of the moment, on that tick, under the
  Hart's own id and body, none after; an R1 without a link (the rider on a disc): told with its danger
  rings, no snap; a linked tell cut a tick before its last key: no snap. THE TEST'S OWN CONDITIONS: where
  the data holds no bossBeat line of the cue for the Hart it lays that one line itself (a mock of
  `src/data/index` for this file alone), and leaves a line the data holds as it is; so it is green before
  and after the data's rev and hopes nothing of the data.

### MEASURED

- On 043714ed (the test alone): 4 tests, 2 red (expected `[53]` and `[44]`, received `[]`), 2 green.
- On 366d7357: the test 4 of 4; `tests/sim/boss/runner-la2.test.ts` 36 of 36; `npx tsc --noEmit` clean.
- Quick list on 366d7357 (`tests/sim/boss`, `tests/engine-math.test.ts`, `tests/no-clock.test.ts`):
  144 files, 143 passed, 1 failed; 2,545 tests passed, 1 failed, 10 skipped, 9 todo.
- Whole `npm test` on 366d7357, a fresh worktree, niced, 8:09 PM to 8:29 PM MT: 749 files, 747 passed,
  2 failed; tests 11,295 passed, 2 failed, 1 expected fail, 50 skipped, 9 todo. `npm run build` exit 0.
- THE TWO REDS, neither in a file of mine, none loosened:
  1. `tests/sim/boss/beats.test.ts` l.577 (the boss agent's): "runner-la2.ts names the moment B643, which
     the data's sound triggers do not hold". RED BY THE ORDER OF LANDING: main's data pairs B643 as an
     attackBeat of R1's tell; the data's rev (DV29 by the lead's mail, DV30 by the mapper's) pairs
     `enemy_la2_reliquary_hart|B643` as a bossBeat. MEASURED on a scratch (never pushed) of 366d7357 with
     SIGNS A's senders 8148904e merged and that one line laid in `src/data/sound-triggers.json`: the quick
     list 144 files green, 2,580 tests passed. The real data rev is UNKNOWN to me until it is pushed.
  2. `tests/scenes/level/stampede.test.ts` l.88 (the scene agent's hair, tick 1073): mended by the scene's
     rev 13, which is in t36 and not on main 7a5b39ce.
- A scratch merge of 366d7357 with SIGNS A's senders 8148904e (in t36): `runner-la2.ts` merges with no
  conflict (the same import line at the same place; B643 in `tick`, B644 in `hit`).

### PICKS

None new.

### NOT DONE

- The box readers: next section to come, cut over the landed t36.
- A stamp I got wrong: my mail to the lead headed "WHEN, 8:27 PM MT" left about 8:19 PM MT, and my mail on
  the slab's body said "clock read 8:33 PM MT" and left about 8:29 PM MT. Neither hour was read off the
  clock. Every hour of this section is read by `TZ=America/Boise date` or from a log's own stamp.
- O734's second half (BUILD-33 point 7, "a test holds the count at nothing over the stored rides"): not
  read, not built in this rev.

## SEAMS A: a joint at the Rookery Call's strike end, `beatLaid`, `Role.cardOf` (Dec 3, 2026, 6:19 PM MT)

Revs on `agent/boss-2`, on LANES 507abdd3 (main fc03d98d): **3b99e2c5** (the red tests alone: 16 of 20 red
on the code of c889fb69, MEASURED before the mend; the 4 green say what was already so), **1e751f2a** (the
mend) and **86e4ebef** (one PICK's comment; no code moved). Asked by the first cards agent (SIGNS A) in its
mail of 5:59 PM MT, asks (a) and (b); the lead's YES to a seams rev before the box readers, 6:12 PM MT.
Files: `src/sim/boss/beat.ts`, `role.ts`, `skylord.ts`; `tests/sim/boss/beat-laid-recovery.test.ts` (new).

### (a) The joint `recovery` of the Skylord (LA4-scorched-wastes.md l.124, l.128)

The Skylord asks a joint on the tick the Rookery Call's strike ends (the shriek's hazard is spent on that
tick), before the kit's recovery: `joint.next === 'recovery'`, `joint.last === 'call'`. `skylord.ts`
`liftNow`.

| The signature's answer | What the role does |
| --- | --- |
| none | The kit's recovery, its own seconds; it takes off; the land's rest. The same phases for the same ticks through a whole loop as with no signature (MEASURED by `phaseLog`, both fixtures). |
| a beat, `instead: true` | Laid on that tick, the Skylord on the ground through it (`air` 'ground'); the kit's recovery is not played; at the beat's end it takes off and the land's rest follows (the joint `rest` is asked with the beat as the last). |
| a beat, `instead: false` | The beat, then the kit's recovery whole (its joint asked again, the beat as the last), then the rest. |
| a beat that skips | The recovery is left out: on that tick it has taken off into the rest. |
| a beat with no way out | Not laid; the kit's recovery. `elsePlain` plays no plain attack in a recovery's place. |

CHANGED FOR EVERY LAND, a PICK (`skylord.ts` l.589; ENEMIES-bosses.md l.457 "hit the Skylord before it
lifts"): a hit's answer that waited through the cry's tell and strike (`BeatSeams.hit`, the Skylord's
`struck`) is taken at the first joint after the strike, as at every joint, and that is now this one. The
stand is on the ground from the tick the shriek ends, and the kit's recovery follows it; it was after the
recovery. The seconds are the same, their order is not. MEASURED: every test of `tests/sim/boss` on main
passes with it (the lands' signatures' own tests among them). UNKNOWN: the tests of branches not on main.

WHAT THE FIRST CARDS AGENT'S TAKEOFF STILL NEEDS, not mine: the boom B183 is keyed to the Rookery Call's
recovery and is said by the boss agent's look (`index.ts` `stoodFor`, `playingOf`). A beat laid `instead`
at this joint is no phase 'recovery' of the bag, and `stoodFor` reads `role.kitOf(...)[inter.next].name`,
which has no `recovery`: B183 would be silent (STATED from reading `index.ts` l.3022 to l.3046 of main
fc03d98d; not run). With `role.cardOf(inter.next)` in that place, a beat laid `instead` at `recovery` is
said as the cry's stand-in and its recovery says B183 on the wingbeats' first tick (STATED, by the reading
of `beats.ts` `sayAct`; not run: `index.ts` is the boss agent's). Mailed to both.

### (b) `BeatSeams.beatLaid(state, ctx, fight, body, now)`

The role's word to the signature on the tick a beat is laid, once a beat: its marks lie, the bag holds it,
no tick of it has been stepped (`beatTick` is first called on the tick after, as before). `now` is the
beat's tell, from this tick to the tick its strike begins. Said from the one place a beat is laid
(`beat.ts` `lay`), so of every way a beat comes: a joint's answer, an answer that waited, a hit's beat, a
hit's beat that takes the place of one under way. Not said: of a stand, of a beat that skips, of a beat
the role refused (no way out). Nothing of `beatTick` or of a beat's ticks is changed. Returns nothing.
The name is not `laid`: the Runner's seams hold a `laid` of their own.

### (c) `Role.cardOf(word)` (the boss agent's ask of 3:19 PM MT)

The code of the kit card a word of the role's loop belongs to: an attack's word gives its card
(`stamped`'s `cards`), a word that names a part of one card gives that card (`stamped`'s new third word,
`parts`: the Skylord's `{ recovery: 'call' }`), every other word ''. Optional on `Role`; every role of the
kit has it. Nothing of mine reads it; it is for the sender's look.

### MEASURED

- Before the mend: `tests/sim/boss/beat-laid-recovery.test.ts` 16 failed, 4 passed (3b99e2c5 on c889fb69's code).
- 1e751f2a: the quick list and `tests/scenes/level` in one run: 176 files, 175 passed, 1 failed; tests
  2730 passed, 1 failed, 10 skipped, 9 todo. The one red is the scene's `stampede.test.ts` l.88, the same
  line as on LANES 507abdd3 (the rounding; the scene's d67ef210 mends it, STATED by the scene's agent).
  `tsc --noEmit` clean.
- 86e4ebef (a comment alone on 1e751f2a): `tsc --noEmit` clean; the three files `beat-laid-recovery`,
  `skylord`, `beat`: 3 files, 147 passed, 2 todo. The whole run in a fresh worktree of 86e4ebef, niced, 6:18 to 6:37 PM MT: `npm test` 711 files, 710
  passed, 1 failed; tests 10,881 passed, 1 failed, 1 expected fail, 46 skipped, 13 todo; plan-values and
  `tsc --noEmit` passed inside it (the run reached vitest). The one red is the same scene's line
  (`tests/scenes/level/stampede.test.ts` l.88, tick 1073, the rounding). `npm run build` exit 0.

### PICKS

1, `src/sim/boss/skylord.ts` l.589 (above).

### NOT DONE

- The older comments of `skylord.ts` name card S3's lines one too high (the plan's Recovery is l.456 and
  "What the rider does" l.457 today; older comments say l.457 for "it takes off again"). Not swept in this
  rev: my new comments carry today's lines.
- The first loop's longer tell is added to every beat, one with no tell of its own too (the takeoff's
  wingbeats begin that much after the ring in a first loop). Not asked in the mail; as it was.
- The box readers (the lead's 5:27 PM table, item 5): the next rev.

## LANES: nothing of a lane hurts beyond its card's rectangle (BUILD-36; Dec 3, 2026, 5:47 PM MT)

Revs on `agent/boss-2`, cut from main fc03d98d: **94843f4d** (the red tests alone, 10 of 10 red on the
code of 910c0fe4: MEASURED before the mend) and **c889fb69** (the mend and the older tests' readings).
The rulings mended by: the lead's mails of 5:25 PM (the three faults), 5:27 PM (the STAND-IN, the box in
the mark) and 5:31 PM MT (YES to my three picks). The table of the faults as they stood is the section
below this one.

### The STAND-IN (named so in the code: `rg STAND-IN src/sim/boss`)

No hazard that hurts is laid as a box. What hurts, what is told and what the way-out asks is a capsule as
wide as the lane, drawn in at both ends so that it reaches past neither end of the card; its four corners
are short of the card's rectangle. It is one function, `bandOn(lane, wide, back, front)` in
`src/sim/boss/role.ts`, and three names on it:

| Name (role.ts) | What it gives | Who calls it |
| --- | --- | --- |
| `laneTold(lane, wide)` | a whole lane as told and checked: rims on the card's two ends | S1, S4, the drum's lane, M1, M2, M4, R2, R3, Bo2 |
| `leadingBand(lane, wide, deep, front)` | a travelling body's band, cut at the lane's start (ruling 1) | S1, S4, R3, Bo2 |
| `flownPart(lane, wide, was, is)` | what flew or rolled in a tick, half a width before and behind, cut at both ends (ruling 2) | M1, M2, M4, R2, the drum |
| `laneBox(lane, wide)` | the card's rectangle, a `BoxShape` for the paint only | the marks below |

Where the part of the lane is at least as long as the lane is wide the capsule lies along the lane with the
lane's half width as its radius; a shorter part (a band on the travel's first ticks, the drum where it
landed) lies across the lane with half its length as its radius. To undo when the lead mails that every
reader takes a box: `bandOn` gives the box of the same four numbers, and the three names follow.

### The card's rectangle in the mark (for the paint; BUILD-36 1 (e))

| Card | Hazard's `mark` | Before |
| --- | --- | --- |
| S1 Swoop, S4 Cross Swoop (both dives; the second's `preview: true` kept) | `{ kind: 'stampede', shape: box, from }` | the same kind, a capsule |
| The drum's lane (land 4, LA4-scorched-wastes.md l.123) | `{ kind: 'lane', shape: box, from }` | no mark |
| R3 Wheel and Gore | `{ kind: 'lane', shape: box, from }` | no mark |
| Bo2 Fuse Roll's lane | `{ kind: 'lane', shape: box, from }` | no mark |
| M1, M2, M4 bolts, R2 knives | no mark (a Bolt's track is painted with round ends: rulings/LR490.md l.45) | no mark |
| W4 Muster Line's two told sides | no mark, shapes as they were (the lead's YES of 5:31 PM MT) | the same |

The scene reads a box in a mark already (`src/scenes/level/footprint.ts` l.67 to l.77, STATED from reading
it; its tests are in the whole run).

### The three faults, each by its ruling

1. **The leading band behind a lane's start** (S1 l.434, S4 l.465, R3 l.578, Bo2 l.386; shared rule
   ENEMIES-bosses.md l.155). `leadingBand` is `bandOn(lane, wide, front - deep, front)`: cut at the lane's
   start, so on the travel's first ticks the band is as deep as the way its front has gone; its depth, its
   width and its place at the front are otherwise untouched. J cuts the frame's Charge the same way (J's
   mail of 5:28 PM MT); no helper is shared.
2. **Round ends beyond both ends of a line** (M1 l.315, M2 l.328, M4 l.349, R2 l.568; the drum,
   LA4-scorched-wastes.md l.123). Told: `laneTold`. In flight: `flownPart`. The Marksman's shot bag gains
   `wideL` (the card's width of its line; JSON-safe), so that the flight is cut from the line and not from
   the hazard's last shape. The drum where it landed is no longer a circle on the ring's middle: it is the
   half of its body that lies on the lane.
3. **The Muster row beyond the ring's wall** (W4 l.522, l.524). `rowOf` in `warlord.ts`: the band is cut
   along the march at both walls, and across the march its far round end touches the wall from inside.
   Where the wall leaves less room beside the aisle than the band is deep it is the largest disc that
   touches the aisle's edge and the wall; where the side has no floor on that tick it is a point without
   size on the aisle's edge at or beyond the wall (a capsule of radius 0). STATED from reading, not
   measured in a fight: the rider's middle is held `rider_body_radius_L` inside the wall
   (src/sim/rider/index.ts l.1160) and what is hit is his circle of `rider_hurt_radius_L`, the lesser of
   the two in today's data, so that point is out of his reach; were the hurt radius the greater, a rider
   at the wall on the aisle's edge could touch it.

### PICKS of this rev (2; `node tools/picks.mjs` lists them)

- `src/sim/boss/role.ts` l.866 (ENEMIES-bosses.md l.155 "a band as wide as the lane" names no shape, and
  no reader of a hazard's shape takes a box yet): the capsule inside the rectangle, along or across as
  above. It replaces the PICK that stood on `leadingBand`.
- `src/sim/boss/warlord.ts` l.763 (ENEMIES-bosses.md l.522, l.524 name no shape of the row's end at a
  round wall): the STAND-IN's round end touching the wall from inside, the disc and the point as in 3.

A standing PICK whose words were brought up to date, not new: `runner.ts` l.696 (the Gore's lane).

### The proof: `tests/sim/boss/lane-ends.test.ts` (10 tests, one a card)

Each rides a role alone for 9000 ticks and, of every hazard of the card, on every tick it is told or
hurts, takes the farthest any point of its shape lies behind its line's start, beyond its end and beside
it; the line is read from the role's bag. Asked: each no more than NEAR (1/1000 L) outside the card, told
and live; some hazard was laid and some tick was live; a lane's mark carries the card's box end to end on
every tick, a track's none. W4: nothing of a row beyond the ring's wall or in the aisle.
MEASURED: 10 red on 94843f4d (the code of 910c0fe4), 10 green on c889fb69.

### The older tests' readings (mended with their reasons at their places; no expect loosened)

30 tests of 10 files went red on the mend because they read the fault as the rule, or read a lane's ends
off the told capsule's middles. New helpers in `tests/sim/boss/role-helpers.ts`: `cardLane(hazard)` (the
card's lane end to end: the box in the mark, else the STAND-IN's two rims), `toldOfLane`, `boxOfLane`,
`sameCapsule`, `reachAlong`.

| File | Tests | What was read wrong | Now |
| --- | --- | --- | --- |
| skylord.test.ts | 7 | the lane's ends as the told capsule's middles; the band's back behind the start on the first ticks | `cardLane`; told is `toldOfLane`, the mark its box; back = max(0, front less leading), and nothing hurts behind the start |
| skylord-la1.test.ts (mine: a2846e8d) | 5 | the same ends; `endOf` added the radius | `cardLane`; the told shape and the check's mark compared as they locked |
| skylord-roll.test.ts | 4 | the drum's lane off the capsule; a circle where it landed | the bag's line; told `toldOfLane`, mark the box; reach along the line |
| skylord-log.test.ts | 1 | the lane's length off the capsule (two of its tests passed by chance of the numbers) | `cardLane` |
| marksman.test.ts | 6 | a line's ends off the capsule | the bag's line; every call in a tell asks that the hazard is `toldOfLane` of it |
| runner.test.ts | 3 | the same; the Gore's band behind its start | `cardLane`, `reachAlong`; back = max(0, front less depth) |
| bombardier.test.ts | 1 | the keg's band behind its start | the same; the lane's mark asked as the box |
| warlord.test.ts | 1 | places of the row beyond the wall asked to hurt | asked to hurt where on the floor half the band's depth inside the wall, asked not to beyond it; the test counts that it asked |
| role-solids.test.ts | 1 | a bolt's end off the capsule | `cardLane` |
| beat.test.ts | 1 | `laneOf`'s lane off the capsule | the mark's box and `toldOfLane` of the answer's lane |

### MEASURED (each on the sha named)

- The quick list (`npx vitest run tests/sim/boss tests/engine-math.test.ts tests/no-clock.test.ts`) on the
  tree of c889fb69: 137 files, 2462 passed, 0 failed, 10 skipped, 9 todo. `npx tsc --noEmit`: clean.
- The whole run (`nice -n 15 npm test`) on c889fb69 in a worktree, 5:46 to 6:04 PM MT: plan-values and
  tsc passed; vitest 710 files, 709 passed, **1 failed**; 10,922 tests: 10,861 passed, **1 failed**, 1
  expected fail, 46 skipped, 13 todo. `npm run build`: exit 0.

### THE ONE RED (not my file; asked of F at 6:07 PM MT)

`tests/scenes/level/stampede.test.ts` l.88, "the cross's second lane: whole as a preview and through its
own tell, then kept from the herd's back to its far end": `expect(start).toBeGreaterThanOrEqual(startBefore)`
fails at "tick 1073: expected 0 to be greater than or equal to 1.1102230246251565e-16" (MEASURED).
The cause is ruling 1: the herd's band is cut at the lane's start, so on the dive's first ticks the back of
what hurts stands at the start where before it moved on every tick. The test's `start` on those ticks is 0
by sum, read through a turned lane, and comes out 0 on one tick and 1.1e-16 on another; the exact `>=`
reads that rounding as a lane that grows back. The picture is not changed by it (the scene's `keptLane`
clamps the same sum at 0 or a hair).
MEASURED by a scratch edit of that one line (`startBefore - 1e-9`), put back: the file 2 of 2 passed.
Not mended from my side: the band's place on those ticks is what the ruling says, and a back set a hair
behind the start to quiet the sum would be a number tuned to hide it. The file is the scene's.

### NOT DONE

- The box readers of my files (the lead's table of 5:27 PM MT, point 5 and the 22 lines): `ownShape`
  role.ts l.366 gives null on a box; `Frame.wayOut` role.ts l.42 and `BeatMark.shape` beat.ts l.24 are
  typed `Shape`; my `kind === 'capsule'` lines in marksman.ts and skylord.ts. The rev after this one, red
  test first, the opening of `Frame.wayOut` agreed with J first (the lead's YES 1 of 5:31 PM MT).
- W4's told sides reach beyond the ring's walls along the march and into no aisle; they stay until the box
  or a form the manager names (the lead's YES 3).
- The STAND-IN's four corners: a place in a corner of a card's rectangle is neither told nor hurt. UNKNOWN
  how it looks beside the box the paint draws; nothing of it was looked at in the game.

## BUILD-36: the lanes of the five roles, measured against their cards (Dec 3, 2026, 5:24 PM MT)

The lead's mail of 5:01 PM MT. MEASURED 5:21 to 5:23 PM MT on my tip 9dc01bf5 (the merge of main fc03d98d
into agent/boss-2; the role files are main's but for the Roc's perch), by a scratch test in my folder,
deleted after its run; no file of the branch changed. The measure: each role alone on the test frame
(`roleFixture`, no signature), plain and stronger, 9,000 ticks each (the Runner with a rider kept 2.5 L from
it, the others with a rider who stands; the Skylord in land 4 too, for its rolling drum). On every tick each
boss hazard whose shape is a capsule is laid against the card's line as the role's own bag holds it (the
line `x0, y0, x1, y1` in `fight.own` that the capsule's axis lies on): "back" is how far the shape reaches
behind the line's start, "front" how far beyond its end, each the largest seen; 0 is "to the end and no
farther". Every shape of these is a capsule today (`kind: 'capsule'`), none a box; none reaches beyond its
card to the SIDES (its radius is half the card's width), and each covers less than the card's rectangle
in its four corners (the round ends).

| Card | The card's lane | The told shape | Told: beyond start / end | What hurts | Hurts: beyond start / end |
| --- | --- | --- | --- | --- | --- |
| S1 Swoop, S4 Cross Swoop (l.432, l.465) | 1.8 L wide, ring wall to ring wall (12 L) | capsule on the whole line, radius 0.9; its mark `stampede` carries the same capsule | 0.9 / 0.9, both beyond the ring's wall | the leading 1.8 L (`leadingBand`), a capsule along the lane | 1.633 / 0: on the dive's first ticks the band's back lies behind the wall it starts at |
| S2 Block Drop's rolling drum, land 4 (LA4-scorched-wastes.md l.123) | 3.0 L long, 1.0 L wide, from where the block lands | capsule on the whole line, radius 0.5 | 0.5 / 0.5 | a capsule over the way rolled in the tick, radius 0.5 | 0.5 / 0.417 |
| M1 Fan Volley, M2 Tracking Burst, M4 Bolt Wall (l.315, l.328, l.349) | 0.25 L wide, from the bow to the ring wall (6.2 to 10.6 L in the rides) | capsule on the whole line, radius 0.125 | 0.125 / 0.125 | a capsule over the part flown in the tick, radius 0.125 | 0.125 / 0.125 |
| R2 Knife Flick (l.568) | 0.25 L wide, from the body's edge to the first wall | capsule on the whole line, radius 0.125 | 0.125 / 0.125 | as the bolts | 0.125 / 0.125 |
| R3 Wheel and Gore (l.578) | 1.4 L wide, 5 L long | capsule drawn in by 0.7 at both ends, radius 0.7 | 0 / 0 | the leading 1 L (`leadingBand`, l.155) | 0.861 / 0: on the charge's first ticks the band's back lies behind the lane's start, over the boar |
| Bo2 Fuse Roll (l.386) | 1.0 L wide, 7 L long | capsule drawn in by 0.5 at both ends, radius 0.5 | 0 / 0 | the leading 1 L (`leadingBand`) | 0.947 / 0: as the Gore, over the Bombardier |
| W4 Muster Line (l.522, l.524) | a row 1.2 L deep, wall to wall, one gap 2.1 L wide | two capsules, one a side of the aisle, radius 10.6 | into the aisle 0; 10.6 beyond the ring's two walls along the march | two capsules across the march, radius 0.6, depth 1.2 | into the aisle 0 (the round end touches its edge); 0.6 beyond the ring's wall at the row's far ends; depth 1.2, the card's |

Not a lane or a line with a length and a width, by their shapes in the same rides: S2 Block Drop (circle),
S3 Rookery Call (ring), R1 the caltrops (circles), R4 Cart Fishtail (sector), Bo1, Bo3, Bo4 (circles), M3
(circles), W1 to W3 (no capsule laid).

WHAT HURTS BEYOND ITS CARD (faults by BUILD-36; mended first in my next rev, a red test first):

1. `leadingBand` (role.ts) at a travel's start: the band is `deep` long behind its front from the first
   tick, so while the front is less than `deep` along the lane its back lies behind the lane's start: R3
   0.861 L (over the boar's own place: a rider beside the boar, within the lane's half width, is hurt
   where no lane is drawn), Bo2 0.947 L, S1 and S4 1.633 L (behind the ring's wall, where no rider stands).
2. The flying shots (M1, M2, M4, R2) and the land 4 drum: the capsule over the part flown in the tick has
   its round ends on the line's own ends, so it hurts half a width (0.125 L; the drum 0.5 L) behind the
   start on the first tick and beyond the end on the last (for the shots beyond a wall; for the drum
   beyond where it halts, on open floor).
3. The Muster Line's row hurts 0.6 L beyond the ring's wall at its far ends, where no rider stands; it
   hurts nothing in the aisle.

WHAT IS TOLD BEYOND ITS CARD (the form is the boss agent's and the contract agent's to settle; nothing
built): S1, S4, the bolts, the knives and the drum by half a width at each end; the Muster Line's two sides
beyond the ring's wall. R3 and Bo2 are told to their ends and no farther, less the four corners.

## BUILD-32B: the manager's three asks, measured (Dec 3, 2026, 4:30 PM MT)

The lead's mail of 4:05 PM MT. Nothing is built for any of it. All three measured on 20d4dc9c (main
f7c9f80a's tree), by scratch tests in my folder, each deleted after its run; no file of the branch changed.

### 1 (b), item 10: what the state holds of the Fox's trail from the tick R3 is told

MEASURED 4:25 PM MT: `npx vitest run tests/sim/boss/runner-la1.test.ts`, 19 passed of 19; among them "a
trail shows only a path it will run: on the tick it plants its feet for the Wheel and Gore the trail is
gone, and it is laid anew when it runs again".

- From the tick R3's tell begins `fight.own['runner.la1'].trail` is EMPTY: on that tick, through the whole
  tell, the charge and the opening after it. On the tick it flees again the trail is laid anew, whole
  (`fox.path_preview_s` of places from where it stands). So the build is the manager's reading: none ahead
  of the Fox until it runs again.
- How: `runner.ts` calls the signature's seam `halt` on every tick the Runner does not flee (its start, an
  opening, the Wheel and Gore from its tell on, the ride for the gate, a beat); `runner-la1.ts` `halt`
  empties the trail. PICK already logged there (LA1 l.178, ENEMIES-bosses.md l.579, l.542).
- What the build does NOT cure, and it is the manager's point: the places the trail showed on the ticks
  BEFORE R3 is told (up to `fox.path_preview_s` of path) are not ridden. Neither lever is built (R3 held
  back while a rider stands on the trail ahead; the trail drawn only as far as it runs before its next
  card).
- STATED by reading `runner.ts` (l.1003), not by a test of its own: through the tells of R1, R2 and R4 it
  runs on and the trail stands.

### 1 (d), item 11: of the flights to a gate, how many met a block

MEASURED 4:27 to 4:28 PM MT: the ride of `tests/sim/boss/runner-ring.test.ts` (`RUNNER_RING=all`, the real loop with
every real module, 10 seeds a level, 24 levels, 240 fights, a rider who never catches it), with a count
laid in by a scratch copy. "Met a block" is counted as: on a tick of its ride for the gate the role's bag
held a turn round a solid (`round.of`), named by the solid's class. The Runner got away in 240 of 240.

| | Open Field (90) | Bridge (70) | Walled Courtyard (80) |
| --- | --- | --- | --- |
| flights that met a block | 4 | 1 | 10 |
| the block | a prop: medium 2, long 2 | a prop: medium | a pillar of the map, each |
| ticks it rode round it | 1, 4, 4, 108 | 10 | 94 to 130 |
| a prop on its straight way from where it left for the gate (by geometry) | 4 | 1 | 0 (a pillar is no prop class) |
| a prop on the gate's own place | 0 | 0 | 0 |
| the gate's place lay beyond a map's wall | none stands | 8 | 0 |
| rings with a prop's edge inside the wall | 80 | 45 | 0 |

So 15 of 240 met a block (5 a prop, 10 a pillar), and all 15 got away. The Bridge's one is a flight whose
gate lay beyond a wall as well (its goal 5.46 L from the gate's place). In 2 of the 80 Courtyard fights no
tick of a ride for the gate was seen after a step (it got away all the same); they are in the 80.
This is the ring's law of main f7c9f80a; the boss agent's 8b35da13 (rule 5) is not in it.
The counts differ from the mail the manager read ("70 of 70 where a gate lay beyond a wall"): that was
before the ring's slide off a map's wall; today a gate's place lies beyond a wall in 8 of 70 Bridge
flights.
NOT MEASURED: a side narrower than the Runner's body (the manager's "no free side"); none was looked for.

### 5 (b) B: the Great Barrel under two Chill stacks for half their time, and under the Phial

MEASURED 4:25 and 4:27 PM MT, the role alone as in BARREL RUN's first table (the stronger Bombardier, the
data's kit, 12 Great Barrels a rider, the five riders of that table), the slow written into
`Enemy.slowMult` by the measure's hand on the ticks named; every number by its name
(`status_chill_slow_per_stack`, `status_chill_s`, `boss_freeze_resistance`, `phial_hard_body_slow`,
`phial_hard_body_slow_s`). Its run is 109 ticks in the first loop (the longer tell) and 97 after. The five
riders give the same count in every row they rode: the run reads nothing of the rider. The row of one
stack and the two "from so many ticks" lines under the table were ridden by the first rider alone.

| The slow | On which ticks | Caught, of 12 | Nearest; the one not caught |
| --- | --- | --- | --- |
| none | | 0 | 0.82 L clear |
| two Chill stacks (0.76 of its speed), half their time (75 ticks) | from the first tick of its run | 11 | the first barrel, 0.50 L clear |
| the same | the last 75 ticks before the burst | 11 | the first, 0.50 L clear |
| two Chill stacks kept up | the whole run | 11 | the first, 0.08 L clear |
| one Chill stack (0.88) | 75 ticks, or the whole run | 0 | 0.34 L and 0.21 L clear |
| the Phial (0.70 of its speed, 120 ticks) | the whole run (120 ticks cover it) | 12 | |

- Two stacks catch a later barrel from 64 ticks under BOTH stacks (of the 75 a stack lasts on a boss), so
  the second stack lands no later than 11 ticks after the first and both within its run. The first barrel
  of a fight is caught by no Chill.
- The Phial catches a later barrel from 52 ticks of its run under it, and all 12 from 91.
- IN THE REAL LOOP (MEASURED before, 8:53 AM MT, on an earlier tree; "The Chill line" below): the Frost
  Horn at rank 1 caught it by 25 of 96, at the rank cap by 80 of 96. STATED by reading
  `src/sim/weapons/frame.ts` (l.904, l.993): the weapons already give a boss a Chill stack for
  `status_chill_s` times `boss_freeze_resistance`, so those counts were with half the time. UNKNOWN: the
  Phial in the real loop; not ridden.

### Faults of mine in the texts of this branch

- The stamp of the section below says 4:27 PM MT; the clock read 4:25 PM. Commit 02b6ed35 says "4:07 PM
  MT"; the clock read 4:05 PM.
- BARREL RUN's line "In a fight no prop stands in the ring" was WRONG; corrected in its place.

## THE ROC BEYOND A MAP'S WALL: on the ground the Skylord stands inside the map's walls (Dec 3, 2026, 4:27 PM MT)

The lead's mails of 2:43, 2:49, 3:38 and 3:40 PM MT. The head's code is 02b6ed35: (a) alone and a mended test of mine, over main f7c9f80a.

| Commit | What |
| --- | --- |
| d220caab | (a) and (b), on 1eff271e |
| b1da2c64 | the merge of main f7c9f80a (t33d landed) |
| 6cc0bc46 | (b) taken out: `src/sim/boss/skylord-la4.ts` and `tests/sim/boss/skylord-la4.test.ts` are main's text again, byte for byte |
| 02b6ed35 | A TEST OF MINE MENDED (point 7's, below): a stored ride made on another data set is played all the same |

MY FAULT, said plainly: part (b) edited `skylord-la4.ts` and its test. They are the first cards agent's
files, not a role's. I called the downdraft's check "a fault of mine" in my mail of 2:48 PM MT; it was not
mine to call or to mend. Its rev 2 (4278b784, on t34) already counts a map's wall there, and by the
manager's ruling of BUILD-31 4 (c) the Roc turns to the nearest bearing with the clear approach; my (b)
built "then there is no downdraft", the pick she had overturned, and clashed with rev 2 on the same lines.
The cards agent found it by its merge (3:37 PM MT); the lead ruled (b) out (3:38 PM MT). The commit message
of 6cc0bc46 says its measure was at "3:40 PM MT"; the clock read 3:38 PM.

### A test of mine was red on trial/t34's tip, and is mended (02b6ed35)

The first whole run on a scratch of trial/t34's tip 5e001e6f and 6cc0bc46, 3:44 to 4:03 PM MT, was RED: 1
failed of 709 files; 2 failed, 10,849 passed. Both in `tests/sim/boss/warlord-stored-rides.test.ts`, the
test of BUILD-33 point 7 I handed at 3:12 PM MT (6bdbc542, 1eff271e): "ReplayDataSetError: This replay was
made on the data set c7e1bc39...; the data set here is 850ac3a4...". The trial carries a data rev (48488ac6)
and main's stored rides were made before it; my test asked that every stored ride be of the tree's own data
set and played each through the loop's refusal. No tree with a data rev can give that until the lead makes
the rides anew on the landed tree. It was green on main only because main's rides are main's. A WRONG
READING OF MINE, in a test already handed; it would have turned the trial after t34 red.

The mend: a stored ride of another data set is named in the test's log and played by its start, its seed
and its inputs on this tree's data. PICK (point 7 says "over the stored rides" and is silent on such a
ride; in the file's head): the loop refuses it as a replay, rightly, for it is no proof of the recorded
ride; the net asks only that a rider's hands went through every real module and nothing took the part off.
A file of another format is refused as before. The test sets both cases itself: a ride given another data
set's name is known as one, a file of another format throws. The count held is still nothing.
MEASURED: on main's tree, 4:05 PM MT, tsc 0, the file 4 passed of 4, "STORED RIDES 7, of them 0 made on
another data set"; on the scratch of t34's tip, in the whole run below, "STORED RIDES 7, of them 7 made on
another data set", the shortest (11,133 steps) played, the standard made again 0 times. The commit message
of 02b6ed35 says "4:07 PM MT"; the clock read 4:05 PM.
NOT PLAYED on either tree: a ride of a level with a Warlord's fight; no stored file is one (as before).

### The finding (the first cards agent's, STATED by the lead)

The kept-alive rider, wide, seeds 0 to 19, the Walled Courtyard: at 14 of 80 downdrafts the Great Roc's
middle stood outside `state.field.bounds` on the beat's first tick (LA4.3 1, seed 17, 1.96 L beyond the
wall; LA4.9 13 in 8 rides, the farthest 1.92 L); the cone was laid from a chest outside the map, inward
across the wall.

### What the plan says

- Silent on a map's wall for the Skylord. ENEMIES-bosses.md l.421: it "flies at Run over the arena,
  ignoring nothing but the ring wall (it stays inside)". The ring's wall is the only wall named.
- Against a Skylord on the GROUND beyond one: l.435, the perch stands "1 L inside the wall at the lane's far
  end, so it can always be reached". Beyond a map's wall it cannot be reached.
- LA4-scorched-wastes.md l.131 (the cards agent's line to build, not mine): "never aims the Sand Downdraft straight into a wall or pillar with less than
  2.0 L of clear approach".
- That a ring reaches beyond a map's wall at all: l.78 and addendum 007, rule 5 (a ring lies whole inside
  the map's walls and gives way only by the least that holds the knight). The ring's lock is the boss
  agent's; its rev 8b35da13 builds rule 5.

### What moved it there: the role's own step, no shove

`skylord.ts` `perch` set the body the kit's length inside the RING's wall at the far end of its lane, a
chord of the ring (l.431, l.435). The cry is played where it perched (l.452 "after the perch"), and the
downdraft follows there. No line of `skylord.ts` or `skylord-la4.ts` read `state.field.bounds` (MEASURED by
rg on 6bdbc542).

MEASURED 2:47 PM MT on 6bdbc542 by a scratch test (deleted), the roles' fixture, in which nothing but the
role moves the body; walls set `cut` L inside the ring's wall on all four sides, the rider at the ring's
middle, three downdrafts each:

| cut | The Roc's middle on the downdraft's first tick | Its chest |
| --- | --- | --- |
| 0 | 1.00 L inside the wall | 1.60 L inside |
| 0.5 L | 0.50 L inside | 1.10 L inside |
| 1 L | on the wall | 0.60 L inside |
| 2 L | 1.00 L beyond | 0.40 L beyond |
| 3 L | 2.00 L beyond | 1.40 L beyond |

So the cards agent's 1.96 L is a ring whose wall reached about 2.96 L past the map's wall.

### The cure (d220caab)

- (a) `skylord.ts`, `perchAlong`. PICK (l.435 names the ring's wall only), with the lead's YES of 2:49 PM
  MT, the manager's to overturn: on the ground the Skylord stands inside the map's walls. Its perch is the
  kit's length inside the wall its lane meets first on the way to its far end, the ring's or the map's. On
  a lane whose part inside the map is too short for that from both ends it is that part's middle, as on a
  short lane before. The diving body is never nearer that wall than its perch, so it lands where the dive
  left it and nothing steps; the bank to a Cross Swoop's second lane starts from there too. In the air it
  flies over a map's wall as before (l.421). With no wall of a map, and where none cuts a lane, the place
  is as before, bit for bit.
- (b) is WITHDRAWN (above). The downdraft's check is the cards agent's, as its rev 2 has it.
- COST, said to the lead and by him to the manager: the lane's mark still runs from ring wall to ring wall
  (l.431), and what hurts runs it whole, beyond a map's wall too. While the leading band runs on beyond the
  wall the body waits at its perch's place, not yet open: at the dive's pace that is a tenth of a second
  for each L of lane beyond the wall.
- NOT CHANGED: a place a signature asks for a stand or a crash is brought inside the ring's wall only
  (`standAt`). UNKNOWN whether any of them can lie beyond a map's wall; none was looked for.

### Tests, each red before the cure

MEASURED with the cure stashed, 3:12 PM MT, on d220caab's tree: 2 failed of the 3 tests the file then held:
"the perch 1 L inside the nearer wall along its lane (the ring's 1, the map's 0.5): expected 0.5 to be
close to 1"; "tell/call: its middle: expected 1 to be less than or equal to 1e-9". (The third red of that
run was (b)'s test, which is gone.)

- `tests/sim/boss/skylord-map-wall.test.ts` (new, 4 tests). The test sets its own walls, a share of the
  kit's lengths inside the ring's wall, on the east or on all four sides; both forms; four places of the
  rider; three loops each. On every tick on the ground its middle is inside the walls. Each perch is on its
  lane and the kit's length inside the nearer wall along it (the distances are the test's own reading). It
  lands where the dive left it. A lane too short gives its middle. Walls clear of the ring give the open
  field's play, place for place. The Roc cries and blows from inside the walls, its middle and its chest.
  It counts what it asked: 480 perches, 303 of them at a wall of the map; 91,200 ticks on the ground.
- Red controls, each taken back (on d220caab's tree): the dive's body not held at its perch, 2 failed ("it lands where the dive
  left it: expected 0.33..."); the short lane's middle left out, 1 failed.

### MEASURED

- On d220caab (with (b)), 3:13 to 3:15 PM MT: tsc 0; the quick list (`tests/sim/boss`,
  `tests/engine-math.test.ts`, `tests/no-clock.test.ts`) 126 files, 2,201 passed, 10 skipped, 10 todo.
- The whole `npm test` of d220caab, 3:15 to 3:34 PM MT, was RED and is not handed: 1 failed of 623 files,
  9,542 passed; `tests/tools/parts.test.ts` "writes the first run's list by --first-run alone, and refuses
  a screen or a way it does not know" took 7,119 ms against vitest's 5,000 ms. Alone on that sha: 17 passed
  of 17, that test in 675 ms. No test of my folder failed in it. Build exit 0.
- On the merge b1da2c64 (main f7c9f80a, still with (b)), 3:35 to 3:36 PM MT: tsc 0; the quick list 126
  files, 2,215 passed, 10 skipped, 10 todo. Its whole run was stopped by me at 3:38 PM MT, a minute in, when
  (b) came out.
- On 6cc0bc46 ((a) alone), 3:38 PM MT: tsc 0; `skylord-map-wall`, `skylord-la4` and
  `skylord` tests, 3 files, 41 passed; "480 perches, 303 of them at a wall of the map, 0 on a lane too
  short; 91200 ticks on the ground".
- A whole run of 6cc0bc46 on main f7c9f80a alone was started at 3:38 PM MT and stopped by me at 3:44 PM MT,
  six minutes in with no red, to make way for the run the lead asked for at 3:40 PM MT (one whole run at a
  time). So there is NO whole run of this head on main alone.
- The whole `nice -n 15 npm test` the lead asked for, on a scratch never pushed, a clean worktree, nothing
  else running: the merge of trial/t34's tip 5e001e6f (first parent) and 02b6ed35 (second parent), merged
  with no conflict (`beat.ts` and `beat.test.ts` merged by git); `skylord-la4.ts` and its test are t34's
  there, the cards agent's rev 2. 4:05 to 4:24 PM MT: EXIT 0; 709 files passed, 0 failed; 10,852 tests passed, 0 failed, 1 expected fail, 46 skipped, 13 todo; 1,103.63 s (`tsc --noEmit` is in it). `npm run build`: exit 0 on the same scratch.
- The first cards agent's 40 rides, STATED by it at 3:37 PM MT (measured by it 3:17 to 3:36 PM MT; the
  kept-alive rider, wide, seeds 0 to 19, LA4.3 and LA4.9; a scratch of its 2:30 PM tree with d220caab
  merged and its own rev 2's two files, so (a) alone was ridden): the Roc outside `state.field.bounds` on
  the beat's first tick at 0 of 77 downdrafts (before: 14 of 80, the farthest 1.96 L beyond). The nearest
  stands 0.14 L inside a wall (LA4.9 seed 11, tick 13,365); 15 of the 77 stand less than 1 L inside,
  measured square to the nearest wall (the kit's length is along the lane, l.435). LA4.3: 20 rides, 20
  cleared, 23 downdrafts (before 23). LA4.9: 20 rides, 19 cleared, 1 threw (seed 8, the riders' open
  fault); 54 downdrafts (before 57). It started its rides twice by mistake and one part was ridden again;
  the counts are of 40 whole rides. With (a) alone over its rev 2, by it: tsc 0; `skylord`, `skylord-la4`
  and `skylord-map-wall` tests, 3 files, 48 passed.

### How many are left by the ring's reach alone

The cure reads `state.field.bounds` and nothing of the ring's lock, so it holds on main's ring law and on
the boss agent's 8b35da13 alike, and neither is built against the other (my line to it, 2:52 PM MT; its
answer: "nothing asked of ringSpot"). With this cure the count of Rocs outside is asked to be 0 on either
law. What 8b35da13 changes is how often the cure has anything to do: a ring whole inside the walls leaves
no perch beyond one; a ring that gives way to hold the knight (rule 5) leaves those lanes whose far end
lies less than the kit's length inside the map's wall. UNKNOWN: that count on 8b35da13; not measured by me.


### NOT DONE

- The boss agent's low ask of 3:19 PM MT: a firm word in `role.ts` for the kit card's code of a loop's
  word (as `stamped` already holds it in `cards`), so its sender need not read the kit's shape. Not
  written; it comes when I next touch `role.ts`. Its cure 9b08f66f reads the role's bag `inter` and
  `role.kitOf(...)[inter.next].name` meanwhile; the Warlord's and the Runner's kits were not ridden that
  way (STATED by it).
- The count of perches at a map's wall on the boss agent's 8b35da13: not measured (above).
- The sends of the beats: nothing of mine calls `sayBeat` or `sayMoment` until the lead says `beats.ts` is
  on main.

## THE HAND-IN OF THE LEAD'S ORDER: a stand's place, `Beat.skip`, BUILD-33 point 7, the two Fall Backs (Dec 3, 2026, 3:11 PM MT)

The lead's order of 2:26 PM MT: "the Thief's 'skip', point 7, the two Fall Backs". One sha, 6bdbc542 (the
code; the head over it is this file alone). It holds main 3717e06c.

| Commit | What | Asked by | Files |
| --- | --- | --- | --- |
| d5cc10ae | STAND'S PLACE: `standAt`, a stand's place brought inside the ring's wall | found by the roles' M9 with the table's 24 handed | `src/sim/boss/beat.ts`, `tests/sim/boss/beat.test.ts` |
| 2e6d4144 | `Beat.skip`: a signature leaves out what a joint was about to begin, on that tick | SIGNS A, its LA4 3 (the Thief), BUILD-31 item 5 | the same two |
| 6bdbc542 | BUILD-33 point 7: `WarlordOwn.standardCaught` | the lead, 1:58 PM MT | `src/sim/boss/warlord.ts`, `tests/sim/boss/warlord-la1.test.ts`, `warlord-ride.ts`, `warlord-ride.test.ts`, `warlord-stored-rides.test.ts` (new) |

### MEASURED

- The whole `nice -n 15 npm test` on 6bdbc542, a clean worktree, nothing else running, 2:48 to 3:07 PM MT: 622 files passed, 0 failed; 9,538 passed, 1 expected fail, 46 skipped, 14 todo; 1,112.63 s
  (`tsc --noEmit` is in it). `npm run build`: exit 0, 3:07 PM MT.
- `tests/sim/boss/beat.test.ts` on 2e6d4144: 102 passed, 2 todo. Red controls of `Beat.skip`: the word
  unread, 12 failed; the word read before an attack, 3 failed. Of `standAt`: without the cure both new tests
  red.
- Point 7, 2:34 to 2:45 PM MT: `warlord-la1.test.ts` 21 passed; `warlord-stored-rides.test.ts` 3 passed;
  `warlord-ride.test.ts` 2 passed, 8 skipped (as `npm test` runs it). Red controls: the count left out, 1
  failed ("flagged gone: expected +0 to be 1"); the first making counted too, 4 failed.

### STAND'S PLACE (d5cc10ae; the same change is 40fd59f9 on `agent/boss-2-wired`, which the boss agent merged)

`beat.ts` `stand` took the place a signature asks as it came. A role holds its body inside the ring's wall by
the body's own radius on every tick (ENEMIES-bosses.md l.84, l.421), and the rider's body is the smaller: a
place where the rider stood at the wall is a place the body is never let. It stepped toward it and was put
back every tick, and the loop stood in the stand's `come` to the fight's end. Found on the Skylord of land 8
(Keep the Head: a head fell at 5.64 L of a ring whose wall lets the Seraph to 5.40 L; no Swoop was ever
told). The cure is the seam's: `standAt` brings the place asked to the nearest place inside the wall, for
every stand with a place. No file of a land changed. The stores' agent's own cure (eb0fc32f) and this one
both stay, each held by its own test (its mail of 2:29 PM MT, STATED).

### `Beat.skip` (2e6d4144)

A word of a `Beat`: `skip: true`. A beat that says it at a joint's own asking, in the place of what was
about to begin (`instead`, or a joint asked again), lays and plays nothing; the role takes its loop up after
what was left out, on that tick. Its name is not counted among the played and no way-out check is run. Of a
beat played before an attack it says nothing. For the Thief's `restart`: `skip: true` with `instead: true`
at the joint `opening`. It is a word of the Beat and not a third answer of the seam, so no caller of a
signature's `beat` in another owner's test has a new answer to tell apart.

### BUILD-33 point 7 (6bdbc542)

`WarlordOwn.standardCaught`: 0 at `begin`; one more each time `tend` finds the standard's body gone while
the standard is not toppled and makes it again. The first making is not counted. JSON-safe; nothing of the
fight reads it.

ONE LINE FOR HIM: in every ride I have of a Warlord's fight (ten today, none stored) the standard's body was
never killed round the frame and the role never had to make it again: 0 times in each.

- The ten rides, `WARCHIEF_RIDES=1 npx vitest run tests/sim/boss/warlord-ride.test.ts`, 2:36 to 2:45 PM MT,
  seed 20261202: every line ends "the standard's body killed round the frame 0 times, made again by the
  role 0 times". 8 passed, 2 failed. The 2 failed are the plain "away, far" and "away, straight" measures:
  "no fight in 93600 steps at 420.00 s of the level's clock", the old check `fightFrom > 0` ("expected -1 to
  be greater than 0"). No expect of the count failed. "Away, far" failed so on 269230f8 (the section of
  10:27 AM MT below: held at the Brigand Quarrelmaster's fight); "away, straight" came to the cap of 180 s
  there and does not reach the fight on this sha. UNKNOWN which merge moved it; not looked for. The check is
  left as it is: it says what is so. Unset, as `npm test` runs it, the eight measures are skipped.

| Ride (LA1.6 plain, LA1.9 stronger; fight 3) | 2:36 to 2:45 PM MT, on 6bdbc542's tree |
| --- | --- |
| short, plain, at the standard | the knight fell after 10.42 s; the Warchief at 98.4%, 100 hits |
| short, stronger, at the standard | the knight fell after 18.50 s; 98.6%, 133 hits |
| plain, the kiter | the cap at 180 s; 64.4%, 391 hits; bars toppled after 80.23, 25.30, 46.62 s |
| plain, away, far | NO FIGHT in 93,600 steps |
| plain, away, straight | NO FIGHT in 93,600 steps |
| plain, the kiter at the standard | the Warchief died after 57.02 s; 910 hits; five topples, 2.57 to 6.35 s |
| stronger, the kiter | the cap at 180 s; 33.9%, 753 hits; bars toppled after 29.38, 43.90, 59.90 s |
| stronger, away, far | the knight fell after 75.67 s; 99.3%, 19 hits; the standard never hit |
| stronger, away, straight | the knight fell after 83.70 s; 97.4%, 44 hits; 20 hits on the standard |
| stronger, the kiter at the standard | the Warchief died after 79.28 s; 1,180 hits; four topples, 5.48 to 12.57 s |

- The stored rides (`tests/sim/boss/warlord-stored-rides.test.ts`): 7 are stored, 3 under `replays/` and 4
  under `judged/`; all are of LA1.1 and none is on a level with a Warlord's fight. The test lists them, plays
  the shortest whole (`replays/la1-1-none-seed-3.json`, 10,244 steps: 0 steps in a Warlord's fight, made
  again 0 times) and plays every stored ride whose level holds a Warlord's fight, so one that is stored
  later is read without a new line.
- PICK (BUILD-33 point 7, "the stored rides"): a stored ride on a level with no Warlord's fight is listed and
  not played to its end, but for the shortest. Cost: six of the seven are not played by this test.

### THE TWO FALL BACKS (the sound agent's question; a measure, no code)

MEASURED 3:08 to 3:11 PM MT by a scratch test (deleted), on 6bdbc542's tree (the Roc's cure lay uncommitted
in it; it touches no file of the Marksman's): the Marksman's plain role in the roles' fixture, 48 runs of
36,000 ticks (8 lands, both forms, three riders: held at half the Fall Back's range of it, circling it at
that range, standing at the ring's middle). Never two Fall Back sets at once: the most sets standing on one
tick is 1 in every run. A rider at the ring's middle draws none (16 runs, 0 sets); the 32 others 38 to 48
sets each. From one set's first tick to the next's: 750 ticks or more in the plain form (land 8; 765 in
land 1), 933 or more in the stronger (land 8; 963 in land 1). From the last tick a set stands to the first
tick of the next: 517 or more plain, 700 or more stronger (60 Hz). UNKNOWN for a signature that restarts
the loop: none was handed to the role in these runs. My mail to the sound agent of about 2:38 PM MT said 516
and 699 (counted to the set's end tick, one less) and wrote its hour as "2:41 PM"; the first measure's test
is deleted, so the numbers here are the ones I stand behind.

The two `bossBeat` keys of the sound agent's list of 2:16 PM MT are the roles' (mine); they are sent with
the other sends, after the lead says `beats.ts` is on main. Nothing of mine calls `sayBeat` or `sayMoment`.

### NOT ON THIS BRANCH (said so that no reader looks for them here)

- ROLES WIRED / the roles' M9 mend: `agent/boss-2-wired` eb1e4f7b (main + the roles-wired test d461ee5b +
  the stand's cure 40fd59f9 + the M9 mend). Three readings of `tests/sim/boss/m9-roles.test.ts` mended, each
  with its reason in the commit, no expect loosened, two added. The boss agent merged it (41e7ec17) and
  handed the table's set as d1bb9a35; its whole run, STATED by it at 2:52 PM MT: 662 files, 10,251 passed, 0
  failed.
- THE RING AT A MAP WALL: `agent/boss-2-ring` 5b75b1c5 = the boss agent's 8b35da13 and one commit, the mend
  of `tests/sim/boss/runner-ring.test.ts` to addendum 007's rule 5. MEASURED on it 2:41 PM MT: 3 passed; 96
  of 96 locks; 36 on a map with no wall, 52 where a spot inside the walls gives the keep-inside, 8 where the
  wall leaves none; the sweep 2,797 places, 418 at such a wall. Red on main's law by design (2 failed, "the
  ring whole inside the map's walls: expected 3.25"). The boss agent merged it (6e92c075); it rides with its
  rev as a set of two, never alone.

### LA4.9 SEED 8 (closed; nothing of a role)

MEASURED 2:30 to 2:37 PM MT on a scratch (signs-a 9e5969e1 + the riders' 9967ae66 + d5cc10ae): the ride
does not end with the stand's cure either (the same throw at 288,000 steps). The Warlord (the Sand-Khan, the
level's last fight) stood 5.40 L from the middle of a ring of 6 L and went through its loop 261 times with
no beat and no place asked; the rider was 6.49 to 10.09 L away from tick 60,000 on (mean 9.3 L) and landed
2,068 hits. The role is as the plan has it (ENEMIES-bosses.md l.477, l.481). The riders' agent found the
cause in `bots/policy.ts` (a horn the rider's steering could not come to; STATED by it and by the lead at
2:43 PM MT: with one line the seed clears at step 43,601). Nothing of `warlord.ts` changed.

### NOT DONE

- THE ROC BEYOND A MAP'S WALL (the lead's mails of 2:43 and 2:49 PM MT): answered; the cure came as a rev
  of its own (the section above; its part on the downdraft was withdrawn there).
- The sends of the beats: nothing of mine calls `sayBeat` or `sayMoment` until the lead says `beats.ts` is on
  main.

## THE HAND-IN FOR THE TRIAL AFTER T33: rule 1 of addendum 012, and the role's part of addendum 014 (Dec 3, 2026, 2:05 PM MT)

The lead's mail of 12:58 PM MT: "Rule 1 and 014's role part: with their hand-ins and counts, the trial after."
Two shas, so that rule 1 can land without the pair of 014:

| What | Sha | Holds | Does not hold |
| --- | --- | --- | --- |
| Rule 1 of addendum 012 | 2a21a346 | main 470a8a74, rule 1 (a7ccd3c8), RIDE NULL WEAPON's one line | anything of addendum 014 |
| The role's part of addendum 014 | this branch's head; its code is 9c8a88a3 | 2a21a346 and STANDARD PLACE (9650960d), main 3717e06c | SIGNS B's part (the pair's other half) |

The head over 9c8a88a3 is the merge of main 3717e06c (one file of `research/`, the composer's; no file of
`src/`, `tests/` or `tools/`) and this file. MEASURED by `git diff --stat 9c8a88a3 HEAD`: that one file of
`research/` and this report, nothing else.

### MEASURED

- On 2a21a346, a clean worktree, niced, nothing else running, the whole `nice -n 15 npm test`, 1:45 to
  2:03 PM MT: 620 files passed, 0 failed; 9,506 passed, 1 expected fail, 46 skipped, 14 todo; 1,093 s
  (`tsc --noEmit` is in it). `npm run build` on it, 1:25 PM MT: exit 0.
- On 9c8a88a3, a clean worktree, niced, nothing else running, the whole `nice -n 15 npm test`, 1:26 to
  1:44 PM MT: 621 files passed, 0 failed; 9,521 passed, 1 expected fail, 46 skipped, 14 todo; 1,093 s
  (`tsc --noEmit` is in it). `npm run build`: exit 0.
- The two runs before the green one of 2a21a346, said because they were red and are not handed:
  - c1fe106b (2a21a346 without the ride's line), ended 1:06 PM MT after 1,154.63 s, while my own tsc and
    vitest ran beside it: 1 failed, 619 passed files; `tests/sim/weapons/censer.real.test.ts` "owned at rank 1 from the start"
    ran into its own 72 s limit. It passed in both later runs.
  - 2a21a346, 1:07 to 1:25 PM MT, nothing of mine beside it: 1 failed, 619 passed files; 9,505 passed;
    `tests/tools/picture-helpers.test.ts` "writes a sheet and a strip of frames that are files, each with
    its record" took 6,685 ms against vitest's 5,000 ms. Alone on the same sha: 29 passed of 29, the file in
    5.15 s. It passed in the head's run. Neither test is of my folder; neither reads a file of mine.
- `node tools/picks.mjs` (its output not committed): `warlord-la1.ts` 1 PICK (was 3), `warlord.ts` 16 (was 12).
- `src/data/MANIFEST.json`: not moved by me.

### RIDE NULL WEAPON (A's and B's mails of 12:52 and 12:54 PM MT)

CONTRACT 3B (3619d19e) makes `enemyHit`'s `weapon` a `DataId | null`. `tests/sim/boss/warlord-ride.ts`
kept the weapons that hit in a `Set<DataId>`: l.182 and l.187 red in tsc with 3619d19e. The cure is one
line, `new Set<DataId | null>()`.

- b3fcda16 on `agent/boss-2-ride-null`: the line alone on main 470a8a74, by the lead's order of 12:58 PM MT,
  for t33.
- 2a21a346: the same line on the line of rule 1; it is in this branch's head.
- MEASURED 12:55 PM to 1:02 PM MT: `npx tsc --noEmit` exit 0 on each; with 3619d19e merged into a scratch
  tree, one error is left, `src/scenes/level/model.ts(1266,31)` (the scene's file); without the line, the
  two errors of l.182 and l.187 beside it.

### THE BEATS (J's seam of 12:56 PM MT; the sound's mail of 1:45 PM MT): nothing built, answers only

`src/sim/boss/beats.ts` (J's, agent/boss 2cbabb62) is the one sender; no file of mine calls `sayBeat` or
`sayMoment` before it is on main (J's order).

- MEASURED about 1:00 PM MT on 9c8a88a3 by a scratch test, not kept (`rolesOn`, the five roles, every land, both
  forms, 240 s a fight): every hazard of the boss carries `attack` = the kit's own name of its card and
  `card` = its code (S1 to S4, W3, W4, R1 to R4, M1 to M4, Bo1 to Bo4); `LoopOwn.card` is never '' in a
  tell, a strike or a recovery; W1 and W2 lay no hazard; W1 has no strike phase (tell, then recovery). So
  no NO to J: every card of mine can be read by the looking.
- OWED by me after beats.ts is on main (J's list of 1:42 PM MT, the sound's of 1:45 PM MT): `Powder
  Ring|recovery` on the opening's first tick; `lock` of Swoop and of each lane of Cross Swoop; `end` of Fuse
  Roll on the tick the keg's travel ends; the hazard-less tells of the signatures in my files; the roles'
  kit moments by `sayMoment`, each at one place.
- Said to the sound at 1:50 PM MT, STATED from the code: the lasting patch of B368 carries `Fall Back`
  (`marksman.ts` l.636; the patches are the card's Landing rings, the same hazards, all of one Fall Back
  ending on one tick). UNKNOWN: whether two Fall Backs' patches ever lie at once in the Arbiter's loop.

### NOT DONE

- The pair's other half (SIGNS B's `warlord-la8.ts`): not mine; my head plays no place until it gives one.
- `src/sim/boss/roles.ts` (J's) builds `warlord(frame, [strikeTheStandard()])` alone, MEASURED again on
  main 470a8a74 by `git grep`: `breakTheSquare` is named nowhere in `src/` outside its own file. Until
  roles.ts hands land 8's signature to `warlord(...)`, the pair of 014 plays nowhere in the game. J knows.
- The beats' sends (above). The owed rows O113, O114 (the enemies' read of `rallyUntil` and
  `holdAttackUntil`) and O297 (CONTRACT 4) wait as before.

## ADDENDUM 012, rule 1: the standard's two target circles are read by their name (Dec 3, 2026, 2:05 PM MT)

The lead's mail of 9:30 AM MT (addendum 012 of the manager, `kit/addenda/012-sizes-and-lengths.md`): rule 1
is mine (`src/sim/boss/warlord-la1.ts`); rule 2 is SIGNS A's (`warlord-la3.ts`; the lead's word of 9:45 AM
MT; my seam `clapper` needs nothing new); rule 10 is J's. Built at 9:50 AM MT on a local branch and kept off
the pushed branch until the data's rev DV22 0012a75e was on main (the lead's rule of 9:45 AM MT).

### The sha for the trial after t33: 2a21a346 (rule 1 alone; it does not hold STANDARD PLACE)

2a21a346 is a7ccd3c8 (rule 1) with main 470a8a74 merged (c1fe106b), and over it the one line of RIDE NULL
WEAPON (above). It is an ancestor of this
branch's head and holds nothing of addendum 014, whose pair rides a later trial (the lead's mail of 11:39 AM
MT). The head, the code sha 9c8a88a3, is 2a21a346 merged with STANDARD PLACE (below).

### What it holds

- `src/sim/boss/warlord-la1.ts`: the planted standard's target circle is
  `ctx.data.number('warchief.standard_radius_L')`, the three-tier standard's of the stronger form is
  `ctx.data.number('warchief.standard_radius_strong_L')`. The two typed PICKs (the manager's ruling BUILD-21)
  and the WAITS line of the two names are gone; no fallback is left.
- `tests/sim/boss/warlord-la1.test.ts`: the test's own typed sizes are gone, every size is read from the
  data by its name; two tests added, one a form, "addendum 012, rule 1: the <standard> has the target circle
  <name>, read by that name, about the pole's foot". Each sets its own conditions: the body's radius is the
  data's number of this form's name; then the data is handed the test's own number under this form's name
  and the planted body's radius is that number; then under the other form's name and the radius does not
  move.

### MEASURED

- On 2a21a346, clean worktree, niced: the whole `nice -n 15 npm test`, 1:45 to 2:03 PM MT: 620 files passed,
  0 failed; 9,506 passed, 1 expected fail, 46 skipped, 14 todo; 1,093 s. `npm run build`: exit 0.
- On the code sha 9c8a88a3 (the head): the whole `nice -n 15 npm test`, 1:26 to 1:44 PM MT: 621 files passed, 0 failed; 9,521 passed,
  1 expected fail, 46 skipped, 14 todo; 1,093 s. `npm run build`: exit 0.
- Red controls of rule 1, MEASURED 9:55 AM MT on a local tree of a7ccd3c8 with DV22, the la1 test file alone:
  the two names swapped in `warlord-la1.ts`, 3 red; the two numbers typed again in place of the reads, 2 red.
- `node tools/picks.mjs` (output not committed): `warlord-la1.ts` 1 PICK (was 3; the two sizes went).
- `src/data/MANIFEST.json`: not moved by me.

### The far rider at the Quarrelmaster, his health his own (the lead's Q1 of 10:31 AM MT; no code)

MEASURED between 10:31 and 10:41 AM MT on 269230f8, LA1.9's road, the rider `away, far` with his health
his own: he falls at LA1.6's Quarrelmaster after 18.57 s of that fight (tick 28,701; the fight from 27,587):
9 hits of "Tracking Burst", class Hit, 103.5 of his 100; 22 hazards seen, 19 hits of his on the boss, the
two 11.02 to 11.04 L apart. So the line "NO FIGHT" of the rides' table below is the rider's: he never comes
to the Warchief. Mailed to the lead, who read it at 10:41 AM MT and sent it to the manager.

### NOT DONE

- Rule 2 (the clapper's circle): SIGNS A's file; nothing of it here.
- The eight `WARCHIEF_RIDES` measures were not rerun over the data's rev: the two sizes' values did not
  change, STATED from the addendum's lines, not measured again.

## STANDARD PLACE: the Warlord's seam `place`, the role's part of addendum 014 (Dec 3, 2026, 12:24 PM MT)

The lead's mail of 11:39 AM MT: rules 5, 7 and 9 of `kit/addenda/014-the-hierarchs-standard.md` in
`src/sim/boss/warlord.ts`, as a named seam of the role, no land typed in the role's file. One half of a
pair: the stores' agent (SIGNS B) builds rules 1 to 4, 8 and 10 in `warlord-la8.ts` and gives the seam its
place. The form was agreed by mail before either built (SIGNS B's yes, 11:43 AM MT).

### The seam

`WarlordSeams.place?(state, ctx, fight, body): Vec | null`. Asked once, in the role's `begin`, right after
the signature's own `begin` (the body stands in the locked ring). The role copies the answer into its bag
(`WarlordOwn.place`, JSON-safe) and never asks again. Null, or no seam: the kit's Warlord, as it was.

### What the role does with a place

| Rule | The addendum's words | The role |
| --- | --- | --- |
| 5 | "the Hierarch walks to the standard's place at Slow ... round a solid that stands in its way ... No attack starts on the walk. Its loop starts on the tick it stands on the place" | a new phase `toPlace` after `start`: a stride at Slow a tick by `rideToward` (the walk of the phase `back`); no card, no mark, no guard, no opening; `beginStep(0)` on the tick it stands on the place |
| 5 | "It can be hit on the walk as in a rest, and its body does not hurt the knight on it" | nothing built: the body is a target and `contact` is false in every phase of a role (index.ts l.437); a Freeze holds the walk and a slow slows it (LR67), as a rest |
| 7 | "`warlord.keep_L` moves it in no rest and in no other state ... it walks back at Slow in its rests, and no tell, strike, recovery or opening waits for that" | in `rest`: with a place, no `keep_L`; off the place, a stride at Slow toward it; no other phase moves it, no phase's clock reads where it stands |
| 9 | "its place is the standard's place: at each Call to Arms, after the Rallying Roar and after the Muster Line" | `plantAt`: the bag's `banner` is the place at every planting; what the kit measures from the banner (the glow, the standard's part, the entry marks' ring) is measured from there |

### PICKS (4, all in `src/sim/boss/warlord.ts`; the file has 16, had 12)

1. Rule 5, "where the Hierarch cannot come to the place, the Builder's pick says when its loop starts,
   logged": the loop starts where it stands once the strides it took toward the place add up to the ring's
   diameter, the longest straight way a ring holds. A Freeze counts no stride. Rule 7 then brings it to the
   place in its rests. No number is typed: the diameter is `ring.r + ring.r`.
2. Rule 5 names no Rise again on the walk: the walk goes on, as the walk in does; no loop has begun that a
   rest could begin again.
3. Rule 5 names no beat and no stand of a land's signature on the walk: none breaks it; no stagger is asked;
   a hit the signature answers waits, as in a tell, and is played on the tick it stands on the place.
4. Rule 9 names three plantings; the role plants a held-up banner at two more (a stagger that cuts a Roar or
   a Muster Line; a Rise again): the place there too, by the rule's first words.

### Tests: `tests/sim/boss/warlord-place.test.ts`, 15, each rule with its red control in the test

- The seam: asked once, kept, copied; null and no signature leave no place.
- Rule 5: plain and stronger form, every tick a stride at Slow on the straight line, nothing of an attack,
  the Call to Arms told on the tick it stands on the place (control: no place, the Call at the wall on the
  first tick); a body that enters on the place; round a prop of `prop_medium_radius_L` (control: the straight
  walk is shorter); a Freeze, a slow, a hit; a Rise again; a stagger and a stand of the signature (control:
  the same in the loop); the pick of the walk that cannot arrive (control: one that can).
- Rule 7: the rider inside `warlord.keep_L` through a whole loop (control: the kit's Warlord steps away);
  moved off the place by the test's hand, it walks back in rests only, and the loop's phases are tick for
  tick those of a twin never moved (control: the kit's Warlord stays where it was put).
- Rule 9: with the body held off the place, every planting on the place, plain and stronger (control: the
  kit's plants where it stands); the guards' glow measured from the place (control: the other way round).
- Every other Warlord: the Warlord of `rolesOn` (the game's wiring) has no place, tells at the wall, keeps
  `warlord.keep_L` (control: a place holds it).

The walk's length, MEASURED in the test: 180 or 181 ticks from the wall to the ring's middle (the way,
`boss_arena_radius_L` less `enemy_boss_body_radius_L`, over Slow); the tick more is where the strides' sum
falls a rounding short of the way, as in every walk of `stepToward`.

### Red controls by the code's own hand, MEASURED (each a one-line change of warlord.ts, then
`npx vitest run tests/sim/boss/warlord-place.test.ts tests/sim/boss/warlord.test.ts`, then put back)

| Change | Red |
| --- | --- |
| no walk: `start` goes to the loop | 7 |
| the walk at Run | 4 |
| the walk straight through a solid | 14 |
| the loop a tick after it stands | 3 |
| the walk moves every other tick | 6 |
| a walk that cannot arrive never ends | 1 |
| the ring's radius, not its diameter | 2 |
| every stride counted twice | 2 |
| a stagger asked on the walk | 1 |
| a stand cuts the walk | 1 |
| a Rise again rests the walk | 1 |
| `keep_L` moves it in a rest | 2 |
| no walk back | 1 |
| the walk back at Run | 1 |
| every planting where the body stands | 2 |
| the Call alone plants where it stands | 2 |
| the Roar alone | 2 |
| the Muster Line alone | 1 |
| the seam asked on every tick | 1 |
| the answer held by reference | 1 |
| a place for every Warlord | 8 (two of them in warlord.test.ts) |

One change stayed green and is no fault: the word `toPlace` in the line that keeps `next` off the clock is
said twice (the line, and `case 'toPlace': return`); either alone holds.

### NOT DONE, and what is not mine

- The place itself, the square, the way through, the knight in the way: SIGNS B's (rules 1 to 4, 8, 10)
  and B's and J's (the shove). Rule 11's measures: the riders'. Nothing of them is built here.
- MEASURED on main d6a3d888 by `git grep`: `src/sim/boss/roles.ts` (J's) builds the Warlord as
  `warlord(frame, [strikeTheStandard()])` alone. `breakTheSquare` and the Warlord signatures of lands 2 to 7
  are named nowhere in `src/` outside their own files. Until roles.ts hands the land's signature to
  `warlord(...)`, the pair of addendum 014 plays nowhere in the game. Said to J at 11:46 AM MT.
- The scene: a new pose word, `toPlace` (`BossFight.pose` is the bag's phase; `Enemy.act.state` is `move`).
  No file of `src/` outside `src/sim/boss` reads a Warlord pose word today (MEASURED by `git grep` on main).
- A fight in the real loop with a place, MEASURED 12:40 PM MT on a scratch tree of ef73a657, never committed
  (`src/sim/boss/roles.ts` changed by the measure's hand so that land 1's signature gives the ring's middle;
  the bed's every-tick rider steered at the Warchief; LA1.6 plain and LA1.9 stronger, the bed's first seed,
  from the fight): the poses were `entry` 60 ticks, `toPlace` 180 ticks, then the tell of the Call to Arms on
  the fight's tick 241 with the body and the banner 0 L from the ring's middle. On the walk: 34 hits on the
  Warchief (29.2275 dealt), the knight hurt on 0 ticks (0.93 L from it at the nearest), `contact` true on 0
  ticks, no target on 0 ticks, 0 hazards of the boss, open on 0 ticks. The control, the same tree with no
  place: the first Call on the fight's tick 61, body and banner 5.4 L from the middle.
- UNKNOWN: the Hierarch's own fight with SIGNS B's place (its part is not built; land 8 is not in `rolesOn`).

### MEASURED on 9650960d (this section's commit over it changes this file alone)

- `npx tsc --noEmit`: exit 0.
- The quick list (`npx vitest run tests/sim/boss tests/engine-math.test.ts tests/no-clock.test.ts`), 11:54 AM
  MT: 122 files passed, 0 failed; 2,137 passed, 10 skipped, 10 todo.
- The whole `nice -n 15 npm test` in a clean worktree, 11:56 AM to 12:13 PM MT: 596 files passed, 0 failed;
  9,151 passed, 46 skipped, 14 todo; 976 s. `npm run build`: exit 0.
- 9650960d holds main 34a176cf, not main d6a3d888 and not DV22: it is pushed for SIGNS B to build over, and
  is no hand-in. The hand-in follows the merge of the main that holds t32.
- On 9c8a88a3 (this code with main 470a8a74, rule 1 and RIDE NULL WEAPON merged), the whole `nice -n 15 npm
  test`, 1:26 to 1:44 PM MT: 621 files passed, 0 failed; 9,521 passed, 1 expected fail, 46 skipped, 14 todo;
  1,093 s. `npm run build`: exit 0. That is the hand-in (the section on top).
- `src/data/MANIFEST.json`: not moved.

## THE RIDES ON THE MERGE; the form's reader named; the keg and the part on one tree (Dec 3, 2026, 10:27 AM MT)

No code: this rev is the report alone, on 269230f8 (the sha listed for t32). It mends two lines of the
section below: its NOT DONE "the eight rides not rerun on the merge" and its UNKNOWN "which reader of the
form moves the two stronger rides".

### The eight rides, MEASURED again on 269230f8 (holds main d2f4fe5b), 10:14 to 10:22 AM MT

`WARCHIEF_RIDES=1 npx vitest run tests/sim/boss/warlord-ride.test.ts`, a scratch worktree, the same seed.
The lines of 8:50 AM MT below were measured on c96595ff, before main d2f4fe5b was merged: they do not hold on
the listed sha. Main's merge moved what the knight carries into the fight (the cards the bed's rider took),
and with it every line but one.

| Ride | 8:50 AM MT, before the merge | 10:14 AM MT, on 269230f8 |
| --- | --- | --- |
| plain, the kiter | the cap at 180 s, the Warchief at 60.4%, 374 hits on it | the cap at 180 s, the Warchief at 45.7%, 635 hits; bars toppled after 20.83, 15.60, 90.37, 18.55 s (65, 65, 78, 72 hits) |
| plain, away, far | the cap at 180 s, 98.8% | NO FIGHT: held at the fight before (see below), 93,600 steps, the level's clock at 420.00 s |
| plain, away, straight | the cap at 180 s, 99.0%, 19 hits | the same line: the cap, 99.0%, 19 hits, the standard never hit |
| plain, the kiter at the standard | the Warchief died after 85.15 s | the Warchief died after 76.35 s; six topples, 5.25 to 6.35 s each, 53 to 60 hits |
| stronger, the kiter | the Warchief died after 94.43 s, 860 hits | the Warchief died after 92.38 s, 1,060 hits; topples after 13.75, 14.13, 16.92, 15.07 s (65, 71, 91, 82 hits) |
| stronger, away, far | the knight fell after 10.28 s | the knight fell after 139.07 s, the Warchief at 99.1%, the standard never hit |
| stronger, away, straight | the knight fell after 154.87 s | the knight fell after 86.13 s, 99.2%, the standard never hit |
| stronger, the kiter at the standard | the knight fell after 46.67 s, the Warchief at 29.9% | the Warchief died after 63.40 s; topples after 2.63, 5.52, 5.63 s (50, 51, 71 hits) |

Carried into the fight on 269230f8: plain kiter greatsword 3, blight_curse 4, longbow 2, fireball 5,
frost_horn 2, iron_bulwark 1; stronger kiter greatsword 5, blight_curse 5 evolved, longbow 3, fireball 5
evolved, frost_horn 4, iron_bulwark 2. The whole lines: `/tmp/ride-merge.lines` on my machine (not kept in
the repo).

With `WARCHIEF_RIDES=1` the file is 9 passed, 1 failed on 269230f8: the failed one is the measure "plain,
away, far", whose check is that a knight with his health kept reaches the fight. Unset (as `npm test` runs
it) the eight measures are skipped and the file is green. I leave the check as it is: it says what is so.

### Why the far rider does not reach the Warchief on LA1.6, MEASURED 10:24 AM MT (a scratch test, not kept)

The fight before the Warchief's on LA1.6 is the Brigand Quarrelmaster's (Marksman, stronger form, at 420 s).
The far rider (the bed's `AwayRider`, 'far') hits it 19 times in its first 4 s (blight_curse 5, longbow 1,
fireball 13; the last at step 28,229) and never again: from step 30,000 to step 93,599 its health stands at
5,186.7 of 5,238.8, and the two are 11.02 to 11.04 L apart at each of six looks from step 30,000 to step
39,999. The
knight carries greatsword 1, blight_curse 4, longbow 2, fireball 4, frost_horn 1, iron_bulwark 1; none of
them reaches. The measure's hand keeps his health full before the Warchief's fight, so nothing ends it.
UNKNOWN: what the Quarrelmaster's shots would do to him with his health his own (not measured); which commit
of main moved it (before the merge this rider got past the Quarrelmaster and reached the Warchief).

### Which reader of the form 'part' moves the stronger rides: `stepped`, MEASURED 10:03 to 10:13 AM MT

Three readers of the form sort a part as the boss's (`src/sim/weapons/frame.ts` l.496 `isBig`, l.552
`stepped`, l.733 `hardBody`). On 269230f8, a scratch worktree, 'part' taken out of one reader at a time, the
two stronger kiter rides run after each:

| The reader without 'part' | stronger, the kiter | stronger, the kiter at the standard |
| --- | --- | --- |
| none (269230f8 as it is) | the Warchief died after 92.38 s, 1,060 hits | the Warchief died after 63.40 s, 1,081 hits |
| `isBig` (Smite, the longbow's big bonus, the falcons' order) | the same line, to the letter | the same line, to the letter |
| `hardBody` (the frame's rules of a hard body) | the same line, to the letter | the same line, to the letter |
| `stepped` | the Warchief died after 116.80 s, 1,201 hits | the knight fell after 70.25 s, the Warchief at 1.2% |

So it is `stepped` alone. Its readers are two: `killEffects` (frame.ts l.561: a kill effect for each step of
`boss_kill_proc_every_share` the body's health went past) and Blight Curse (`blight_curse.ts` l.119, l.124: a
cursed boss bursts once a step). With the standard a part, each step of the standard's own bar is a boss's
step, and the bar is emptied and stands full again a topple: STATED from the two files' lines, the size of it
is the table's. Which of the two readers carries how much: UNKNOWN (one mutation took 'part' from both).

### The keg and the part on one tree, MEASURED 9:49 AM MT (a scratch test on a local tree, never pushed)

269230f8 (PART FORM) with B's KEG PART 0d9bdcfc, the real loop, a keg laid on the rider while the standard
is a target and already hit once:

| Level | Events on the standard | The body | stats.kills | The Warchief lost | The standard after |
| --- | --- | --- | --- | --- | --- |
| LA1.6 | one `enemyHit`, weapon keg, 17.6022 | stays, same id | 0, as before | 293.370 | 325.4418 of 352.044, not toppled |
| LA1.9 | one `enemyHit`, weapon keg, 24.8094 | stays, same id | 0, as before | 300.000 | 462.3786 of 496.188, not toppled |

So on one tree the keg takes its boss hit off the part and kills nothing; B's own test of it is owed on the
main that holds 824e409d (the lead's word of 9:45 AM MT). On d04ec512 alone (form 'event', in t31) the keg
still kills the body and STANDARD KEPT puts it back next tick, as written below.

### MEASURED

No file of code or test moved since 416773f0; its counts stand as they were mailed (whole `npm test` 572
files, 571 passed, 1 failed, the carry test's timeout in this partial clone, green alone; build exit 0).

### NOT DONE

- Addendum 012, rule 1 (the standard's two circles by name): built and measured on a local branch over the
  data's rev DV22 0012a75e (whole `npm test` there 575 files passed, 0 failed; 8,826 passed, 46 skipped,
  13 todo; build exit 0; 9:45 to 10:01 AM MT); pushed after DV22 is on main, for t33 (the lead's rule of
  9:45 AM MT). Rule 2 is SIGNS A's file; rule 10 is J's.
- The eight rides are one seed each; no second seed was ridden.

## WARCHIEF'S TWO SIZES in a played fight of its own level; PART FORM; STANDARD KEPT; the Chill line; O119 (Dec 3, 2026, 9:06 AM MT)

Code rev 416773f0 on `agent/boss-2`: the merge of main d2f4fe5b (T30 landed, the lead's mail of 9:13 AM MT)
over d04ce60f, which holds d04ec512 (listed for t31). This file is the one thing the next commit adds. By the lead's mail of 8:36 AM MT:
"the Warchief's two sizes when a fight of its level is there; until then the roles' rows of the mapper's
owed list, top down", and "measure it when a weapon with Chill can be put in a role ride, one line".

### What it holds, a commit a thing

- 824e409d PART FORM (the mapper's row O111): `role.ts` `PART_FORM` is the contract's `'part'` (it was
  `'event'` until the word existed); the PICK comment there is gone with its reason (one PICK fewer in
  `role.ts`); the stale WAITS words in `warlord.ts` and `warlord-la1.ts` mended. Test in
  `tests/sim/boss/warlord-la1.test.ts`: the standard's form is the literal `'part'`, and the weapons' own
  readers (`isBig`, `stepped` of `src/sim/weapons/frame.ts`) answer for it as for the Warchief.
- 733d09e8 + c96595ff WARCHIEF RIDE (O251): `tests/sim/boss/warlord-ride.ts` rewritten with no host of its
  own: the real loop, every real module, the real frame of the boss module, the Warchief's own level
  (`fightOf('Warlord', strong)`: LA1.6 fight 3 plain, LA1.9 fight 3 stronger, each the level's last fight at
  600 s). `warlord-ride.test.ts`: two short rides in every `npm test`, eight measures with
  `WARCHIEF_RIDES=1`, the same with no hand on his health with `WARCHIEF_UNKEPT=1`.
- 6deb56ef + d04ce60f STANDARD KEPT: `warlord.ts` `tend`: a standard's body that another module removed is
  no longer read as all its health lost; it is made again on the role's next tick with the bar as it stood.
  One PICK, marked (BALANCE-build.md l.124; LA1 l.149). Test in `warlord-la1.test.ts`, both ways (the body
  flagged gone; the body out of the state), in place of the old test "today's frame removes a body".
- b043f600 the Chill line: `tests/sim/boss/bombardier-run.test.ts`, measure 4 (below).
- 73b98264 RUNNER GATE (O119): the todo "it steers round a solid block in its way to the gate" is a test in
  `tests/sim/boss/runner.test.ts`; the block is the test's own, laid on its straight way.

### The Warchief's two sizes, MEASURED (8:50 to 8:59 AM MT, code c96595ff; the lines are below)

A fight of the Warchief's own level plays today (MEASURED 8:39 AM MT: LA1.6 fight 3 and LA1.8 fight 1 plain,
LA1.9 fight 3 and LA1.10 fight 1 stronger; 90 s from each level's start ride with no throw, and at the
fight the real frame plays the role with `warlord` and `warlord.la1` in `fight.own`).

What the measure's hand does, and nothing else: the level is ridden from its first tick, the fights before
the Warchief's held as the game holds them; the knight's health is filled on every tick until the
Warchief's warning begins and is his own from then on; the ride stops at 180 s of fight (`WARCHIEF_RIDE_S`).
The knight starts as a first ride starts (no permanent rank) and carries what the bed's rider took from the
level's cards. The circles are the data's: 0.5 L the standard (0.6 L the stronger form's), 0.8 L the Warchief.

- With no hand on his health no rider reached the fight (MEASURED, `WARCHIEF_UNKEPT=1`, 8 rides): the knight
  fell at 107.47 s of LA1.6's clock and at 49.57 s of LA1.9's. So every line below is of a knight a first
  ride's start does not bring to this fight.
- Time from the planting to the topple, and the hits that reached the standard. Plain (LA1.6): the kiter
  toppled it twice, after 61.80 s (67 hits) and 34.03 s (67 hits), the third bar at 29.5 percent at the cap,
  the Warchief at 60.4 percent; the kiter who rides at the standard while it is a target toppled it seven
  times, 2.55 s to 7.53 s a bar (40 to 76 hits), and the Warchief died after 85.15 s; the two away riders
  dealt it no hit in 180 s (the Warchief at 98.8 and 99.0 percent). Stronger (LA1.9): the kiter toppled it
  five times, 12.98 s to 15.58 s a bar (48 to 61 hits), and the Warchief died after 94.43 s; the kiter at
  the standard toppled it three times, 5.45 s to 5.72 s a bar (50 to 64 hits), and fell after 46.67 s with
  the Warchief at 29.9 percent; away, far: fell after 10.28 s (18 hits, 24.2 percent of the bar); away,
  straight: no hit on it, fell after 154.87 s.
- Whether a weapon reaches the standard apart from the Warchief while the Warchief stands on the standard's
  own point: yes. For the kiter and the away riders the Warchief's circle covered the pole's foot on every
  tick the standard was a target (plain kiter 132.27 s of 132.27 s; stronger 36.38 s of 36.38 s). Of the
  plain kiter's 163 hits on the standard in that state 67 came with no hit of the same weapon on the
  Warchief that tick (longbow 13 of 13, blight_curse 27 of 27, fireball 27 of 123); of the stronger kiter's
  274, 186 (longbow 28 of 38, blight_curse 87 of 91, fireball 71 of 145). The rider at the standard's
  greatsword mostly took both (plain 50 of 147 alone; stronger 11 of 58).
- The short rides of every `npm test` (the clock put at the fight, the knight with what he starts with): plain,
  the knight fell after 12.42 s, 91 hits on the standard, 22.0 percent of the bar; stronger, fell after
  20.52 s, 64 hits, 17.1 percent.
- Against STANDARD r1's lines (the old host on LA1.1, 3:05 AM MT, below): the knight of the real level
  carries six weapons where that one carried three, and topples the standard in every ride that reaches it
  with a weapon; there no plain rider toppled it. STATED: the difference is the build the level's own cards
  give, not a change of the role.

```
RIDE (short) plain, LA1.6 fight 3, at the standard, seed 20261202: the knight fell (death) after 12.42 s of fight; the Warchief at 98.1% (123 hits on it, 0 rises); carried greatsword 1; circles 0.5 L the standard, 0.8 L the Warchief; bars [not toppled in 11.42 s, 91 hits, 22.0% of the bar]; hits on the standard 91 {greatsword 52, 8 of them with no hit of it on the Warchief that tick; mutation_steel 39, 39 of them with no hit of it on the Warchief that tick}; the standard a target for 9.32 s, the Warchief on its point for 6.25 s of them; hits on the standard while the Warchief stood on its point 54, 29 of them with no hit of that weapon on the Warchief that tick; the standard's body killed round the frame 0 times
RIDE (short) strong, LA1.9 fight 3, at the standard, seed 20261202: the knight fell (death) after 20.52 s of fight; the Warchief at 98.4% (157 hits on it, 0 rises); carried greatsword 1; circles 0.6 L the standard, 0.8 L the Warchief; bars [not toppled in 19.52 s, 64 hits, 17.1% of the bar]; hits on the standard 64 {greatsword 46, 3 of them with no hit of it on the Warchief that tick; mutation_steel 18, 11 of them with no hit of it on the Warchief that tick}; the standard a target for 10.37 s, the Warchief on its point for 9.38 s of them; hits on the standard while the Warchief stood on its point 52, 10 of them with no hit of that weapon on the Warchief that tick; the standard's body killed round the frame 0 times
RIDE plain, LA1.6 fight 3, the kiter (EveryTickRider), seed 20261202: the cap of the ride after 180.00 s of fight; the Warchief at 60.4% (374 hits on it, 0 rises); carried greatsword 3 + blight_curse 4 + longbow 3 + fireball 5 + frost_horn 3 + iron_bulwark 1; circles 0.5 L the standard, 0.8 L the Warchief; bars [toppled after 61.80 s, 67 hits; toppled after 34.03 s, 67 hits; not toppled in 72.73 s, 29 hits, 29.5% of the bar]; hits on the standard 163 {longbow 13, 13 of them with no hit of it on the Warchief that tick; blight_curse 27, 27 of them with no hit of it on the Warchief that tick; fireball 123, 27 of them with no hit of it on the Warchief that tick}; the standard a target for 132.27 s, the Warchief on its point for 132.27 s of them; hits on the standard while the Warchief stood on its point 163, 67 of them with no hit of that weapon on the Warchief that tick; the standard's body killed round the frame 0 times
RIDE plain, LA1.6 fight 3, away, far (AwayRider), seed 20261202: the cap of the ride after 180.00 s of fight; the Warchief at 98.8% (14 hits on it, 0 rises); carried greatsword 3 + blight_curse 4 + longbow 3 + fireball 4 + frost_horn 3 + iron_bulwark 1; circles 0.5 L the standard, 0.8 L the Warchief; bars [not toppled in 179.00 s, 0 hits, 0.0% of the bar]; hits on the standard 0 {}; the standard a target for 142.70 s, the Warchief on its point for 142.70 s of them; hits on the standard while the Warchief stood on its point 0, 0 of them with no hit of that weapon on the Warchief that tick; the standard's body killed round the frame 0 times
RIDE plain, LA1.6 fight 3, away, straight (AwayRider), seed 20261202: the cap of the ride after 180.00 s of fight; the Warchief at 99.0% (19 hits on it, 0 rises); carried greatsword 3 + blight_curse 4 + longbow 3 + fireball 4 + frost_horn 2 + iron_bulwark 1; circles 0.5 L the standard, 0.8 L the Warchief; bars [not toppled in 179.00 s, 0 hits, 0.0% of the bar]; hits on the standard 0 {}; the standard a target for 142.70 s, the Warchief on its point for 142.70 s of them; hits on the standard while the Warchief stood on its point 0, 0 of them with no hit of that weapon on the Warchief that tick; the standard's body killed round the frame 0 times
RIDE plain, LA1.6 fight 3, the kiter, at the standard while it is a target, seed 20261202: the Warchief died after 85.15 s of fight; the Warchief at 0.0% (1113 hits on it, 0 rises); carried greatsword 3 + blight_curse 4 + longbow 3 + fireball 5 + frost_horn 3 + iron_bulwark 1; circles 0.5 L the standard, 0.8 L the Warchief; bars [toppled after 2.55 s, 40 hits; toppled after 7.53 s, 53 hits; toppled after 5.90 s, 76 hits; toppled after 6.05 s, 44 hits; toppled after 5.12 s, 47 hits; toppled after 6.25 s, 45 hits; toppled after 5.23 s, 50 hits; not toppled in 4.62 s, 17 hits, 44.0% of the bar]; hits on the standard 372 {longbow 30, 16 of them with no hit of it on the Warchief that tick; blight_curse 36, 36 of them with no hit of it on the Warchief that tick; iron_bulwark 11, 4 of them with no hit of it on the Warchief that tick; fireball 70, 44 of them with no hit of it on the Warchief that tick; greatsword 147, 50 of them with no hit of it on the Warchief that tick; frost_horn 7, 1 of them with no hit of it on the Warchief that tick; mutation_steel 30, 30 of them with no hit of it on the Warchief that tick; mutation_fire 41, 30 of them with no hit of it on the Warchief that tick}; the standard a target for 29.93 s, the Warchief on its point for 27.67 s of them; hits on the standard while the Warchief stood on its point 316, 182 of them with no hit of that weapon on the Warchief that tick; the standard's body killed round the frame 0 times
RIDE strong, LA1.9 fight 3, the kiter (EveryTickRider), seed 20261202: the Warchief died after 94.43 s of fight; the Warchief at 0.0% (860 hits on it, 0 rises); carried greatsword 3 + blight_curse 5 evolved + longbow 3 + fireball 5 + frost_horn 3 + iron_bulwark 3; circles 0.6 L the standard, 0.8 L the Warchief; bars [toppled after 13.37 s, 48 hits; toppled after 13.32 s, 49 hits; toppled after 13.00 s, 52 hits; toppled after 15.58 s, 61 hits; toppled after 12.98 s, 53 hits; not toppled in 4.70 s, 11 hits, 15.9% of the bar]; hits on the standard 274 {longbow 38, 28 of them with no hit of it on the Warchief that tick; blight_curse 91, 87 of them with no hit of it on the Warchief that tick; fireball 145, 71 of them with no hit of it on the Warchief that tick}; the standard a target for 36.38 s, the Warchief on its point for 36.38 s of them; hits on the standard while the Warchief stood on its point 274, 186 of them with no hit of that weapon on the Warchief that tick; the standard's body killed round the frame 0 times
RIDE strong, LA1.9 fight 3, away, far (AwayRider), seed 20261202: the knight fell (death) after 10.28 s of fight; the Warchief at 95.6% (69 hits on it, 0 rises); carried greatsword 3 + blight_curse 4 + longbow 2 + fireball 5 + frost_horn 2 + iron_bulwark 1; circles 0.6 L the standard, 0.8 L the Warchief; bars [not toppled in 9.28 s, 18 hits, 24.2% of the bar]; hits on the standard 18 {longbow 2, 0 of them with no hit of it on the Warchief that tick; blight_curse 4, 4 of them with no hit of it on the Warchief that tick; fireball 12, 9 of them with no hit of it on the Warchief that tick}; the standard a target for 4.00 s, the Warchief on its point for 4.00 s of them; hits on the standard while the Warchief stood on its point 18, 13 of them with no hit of that weapon on the Warchief that tick; the standard's body killed round the frame 0 times
RIDE strong, LA1.9 fight 3, away, straight (AwayRider), seed 20261202: the knight fell (death) after 154.87 s of fight; the Warchief at 98.8% (23 hits on it, 0 rises); carried greatsword 3 + blight_curse 5 evolved + longbow 3 + fireball 5 evolved + frost_horn 2 + iron_bulwark 1; circles 0.6 L the standard, 0.8 L the Warchief; bars [not toppled in 153.87 s, 0 hits, 0.0% of the bar]; hits on the standard 0 {}; the standard a target for 85.20 s, the Warchief on its point for 85.20 s of them; hits on the standard while the Warchief stood on its point 0, 0 of them with no hit of that weapon on the Warchief that tick; the standard's body killed round the frame 0 times
RIDE strong, LA1.9 fight 3, the kiter, at the standard while it is a target, seed 20261202: the knight fell (death) after 46.67 s of fight; the Warchief at 29.9% (683 hits on it, 0 rises); carried greatsword 3 + blight_curse 5 evolved + longbow 3 + fireball 5 + frost_horn 3 + iron_bulwark 3; circles 0.6 L the standard, 0.8 L the Warchief; bars [toppled after 5.70 s, 54 hits; toppled after 5.72 s, 50 hits; toppled after 5.45 s, 64 hits]; hits on the standard 168 {longbow 16, 7 of them with no hit of it on the Warchief that tick; blight_curse 32, 30 of them with no hit of it on the Warchief that tick; fireball 45, 34 of them with no hit of it on the Warchief that tick; iron_bulwark 4, 3 of them with no hit of it on the Warchief that tick; greatsword 58, 11 of them with no hit of it on the Warchief that tick; mutation_steel 7, 6 of them with no hit of it on the Warchief that tick; mutation_fire 5, 5 of them with no hit of it on the Warchief that tick; frost_horn 1, 0 of them with no hit of it on the Warchief that tick}; the standard a target for 10.97 s, the Warchief on its point for 10.65 s of them; hits on the standard while the Warchief stood on its point 164, 95 of them with no hit of that weapon on the Warchief that tick; the standard's body killed round the frame 0 times

```

### PART FORM: what the form changes, MEASURED

- Readers of the form found by `rg`: the weapons' `isBig` (frame.ts l.505), `stepped` (l.562), `hardBody`
  (l.740); the scene's `table.ts` l.262 knows `'part'`; the rider's `standOf` gives `'none'` (hpClass '');
  the frame's `damage` (`src/sim/boss/index.ts`, `isPart`) lowers a part's health and never removes it.
- The same eight measures on d04ec512 with the new ride files (form `'event'`): six of the eight lines and both
  short lines are the same to the letter; the two stronger rides that carry an evolved blight_curse differ
  (the kiter: `'event'` fell after 62.18 s with the Warchief at 37.6 percent, three topples; `'part'` the
  Warchief died after 94.43 s, five topples. The kiter at the standard: `'event'` the Warchief died after
  83.92 s, five topples; `'part'` he fell after 46.67 s, three topples). The head's code with `PART_FORM`
  alone put back to `'event'` gives the `'event'` lines again (MEASURED 9:02 AM MT), so the form alone moves
  them. Which of the three readers does it: UNKNOWN, not isolated.
- Mutation: `PART_FORM` back to `'event'`, 1 test red.

### STANDARD KEPT and the keg, MEASURED in the real loop (8:45 AM MT; again at 9:06 AM MT on d04ce60f by a scratch test, not kept)

A Powder Keg laid on the rider by `field.place` while the standard is a target: `src/sim/field/index.ts`,
`usePickup`, kills every visible body whose form is not elite, giant, boss or lord by `enemies.kill`, and a
part is none of them: `enemyKilled { form: 'part', body: 'enemy_la1_skull_banner_warchief', weapon: null,
credit: true }`, `stats.kills` one more, the body out of the state; the Warchief itself takes the keg's hit
of a boss (293.37 on LA1.6, 300 on LA1.9). Before 6deb56ef my role made a new body with a full bar (the keg
mended the standard); now the new body stands on the next tick with the bar as it stood (343.044 of 352.044
on LA1.6; 487.188 of 496.188 on LA1.9, a keg laid at the first tick the bar had lost anything), and the
standard is not toppled. The kill itself (the event, the
kill counted, the credit) is the field's: mailed to B at 8:49 AM MT with my pick (the keg gives a part the
boss's one hit through `enemies.damage`, or leaves it out); no answer owed to me. READ by me at 9:20 AM MT:
B's KEG PART d24adc35 (in 0d9bdcfc, listed for t31) gives a body of form `'part'` the boss's pair of
`keg_large_hit_by_class` and no kill. It sorts by the form, so it reaches the standard only with PART FORM
(824e409d, this rev): with d04ec512 alone the standard's form is still `'event'` and a keg still kills it,
and STANDARD KEPT holds the bar. With both, a keg's hit is a hit on the standard like any other (my role
reads it off the body's health); that pair on one tree is not measured here. In the eight measures a
standard was killed round the frame 0 times (no keg came up in those rides).
Mutations: the new body always full, 1 red; a gone body read as all health lost, 1 red.

### The Chill line (the lead's UNKNOWN of 8:36 AM MT), MEASURED 8:53 AM MT

`npx vitest run tests/sim/boss/bombardier-run.test.ts`, the real loop, the first stronger Bombardier of each
land (LA1.7, LA2.8, LA3.6, LA4.8, LA5.8, LA6.7, LA7.8, LA8.8), 12 Great Barrels a fight, 96 runs a row; the
Frost Horn laid into `state.build.weapons` and the build made again by `weapons.rebuild`; the rider rides
to its side at its height and turns the horn at it (the cone lies on his facing, left or right):

| The rider's build | A slow lay on it | Least of its speed | Caught by its own blast |
| --- | --- | --- | --- |
| no horn (the same rider) | 0 of 96 runs | none | 0 of 96 |
| the Frost Horn at rank 1 | 96 of 96 | 76.0 percent | 25 of 96 |
| the Frost Horn at the rank cap (5) | 96 of 96 | 76.0 percent | 80 of 96 |

So the build's Chill does reach a running Bombardier and does catch it: 76.0 percent is two stacks
(`status_chill_slow_per_stack`): between the 84.0 percent at and under which the role alone was caught by one
barrel at least of 12 and the 74.6 percent at and under which every one caught it (BARREL RUN, below). Both the Bombardier's health and the rider's are filled every
tick, as in that file's other measures; the rider is the measure's hand, no player's. Its way turned in no run.

### RUNNER GATE (O119)

The todo waited "for a barrier another module lays there"; by the lead's word of 5:03 AM MT ("a test that
asks what a card says sets its own conditions") the test lays its own: a round prop of the data's medium
size with its middle on the Runner's straight way to the gate, half the way along, the same fight ridden
with and without it. Without it the Runner rides straight through that place; with it, it is over the
block on no tick, stands aside of its straight way by the block's reach at the least, is at the gate later,
and is away. Mutation (the gate ride handed a footing with no solids): 1 red. No code of the role moved:
`rideToward` rounded a block already (ROLES SOLIDS).

### The roles' rows of the mapper's owed list (OWED rev 7, "J2 boss_roles_builder (14)"), top down

| Row | State |
| --- | --- |
| O107 | closed by RUNNER RING (on main with T29) |
| O111 | done here: 824e409d |
| O112, O113, O114 | the enemies' read (`takenMult`, `rallyUntil`, `holdAttackUntil`); the role writes all three; the two todos of `warlord.test.ts` stay until the enemies read them |
| O118 | no todo left: the test stands in `runner.test.ts` (MEASURED: one `it.todo` was left in that file, O119's) |
| O119 | done here: 73b98264 |
| O120 | done in bda85a14 (CALTROP CLOCK, listed for t30) |
| O121 | the scene's |
| O122 | SIGNS A's and SIGNS B's |
| O251 | done here: the ride is of the Warchief's own level on the real frame |
| O295 | by design: the eight measures run with `WARCHIEF_RIDES=1` |
| O297 | waits for CONTRACT 4 (`Enemy.goTo?`, `harmlessUntil?`, `pausedUntil?`) |
| O298 | done: the M9 line prints 58 with a mark, 2 with none |

### MEASURED

- Whole `npm test` on 416773f0 in a clean worktree, niced, 9:19 to 9:42 AM MT: plan-values and tsc passed
  (vitest ran); 572 files, 571 passed, 1 failed; 8,817 tests passed, 1 failed, 46 skipped, 13 todo;
  1,342.81 s; exit 1. The one red: `tests/ui/carry.test.ts`, "the carry writes nothing under
  pipeline/compose/, research/, references/, game-plan/ or prompts/", stopped at its 120 s: the test the
  lead's T30 LANDED names red in a partial clone (my clone is partial too). The same file alone in the same
  worktree straight after: 1 file passed, 7 tests passed, 2 skipped, 8.6 s. Nothing of this rev is under
  `tests/ui` or read by it (the rev's files: `src/sim/boss/role.ts`, `warlord.ts`, `warlord-la1.ts`, five
  files of `tests/sim/boss`, this report).
- `npm run build` on 416773f0: exit 0.
- The quick list on 416773f0 (`npx vitest run tests/sim/boss tests/engine-math.test.ts
  tests/no-clock.test.ts`): 119 files passed; 2,075 tests passed, 10 skipped, 10 todo; the M9 line 58 and 2.
- `WARCHIEF_RIDES=1 npx vitest run tests/sim/boss/warlord-ride.test.ts` on c96595ff: 10 passed, exit 0 (the
  lines above); the same on d04ec512 with the new ride files: 10 passed; `WARCHIEF_UNKEPT=1` beside it on
  6deb56ef: 10 passed. Not run again on the merge: the eight measures (the two short rides are in the whole
  run).
- Mutations, each 1 test red: `PART_FORM` back to `'event'`; a new standard's body always full; a gone body
  read as all health lost; the Runner's gate ride handed a footing with no solids.

### PICKS

One fewer in `role.ts` (the form's stand-in), one new in `warlord.ts` (STANDARD KEPT: BALANCE-build.md l.124
and LA1 l.149). Counted by `node tools/picks.mjs` on d04ce60f (its output not committed): `role.ts` 5,
`warlord.ts` 12, `warlord-la1.ts` 3, `runner.ts` 19, `marksman.ts` 11, `bombardier.ts` 17, `skylord.ts` 13,
`beat.ts` 3.

### NOT DONE

- Which reader of the form moves the two stronger rides: UNKNOWN.
- The keg's kill of a part: B's KEG PART d24adc35 (t31) ends it for a body of form `'part'`; B's rev and
  this one on one tree: not measured.
- A measure of the Chill by a player's rider: the measure's rider stands where the horn reaches.

## STAMPEDE MARK: every dive's lane of the Skylord carries the printed footprint, whole through its strike (Dec 3, 2026, 8:20 AM MT)

Asked by the lead at 8:14 AM MT for the scene (SCENE 27, R53's half), answered to the lead and F at 8:16,
ruled by the lead at 8:16 ("Your pick, yes: no new word"), F's reading received at 8:18.

THE PLAN. ENEMIES-animation.md l.113 (section 11, point 6): "A travelling body keeps its speed within 5% from
strike frame 1 to the end of travel; the lane behind it is cleared." ENEMIES-bosses.md l.155: "a travelling
body hurts only with its leading edge ... Its body is harmless behind that"; card S1 l.434: "The body hurts
(the lane's leading 1.8 L)"; card S4 l.465 (the second lane a preview), l.467 ("two dives at S1's pace").

WHAT WAS SO (MEASURED by printing the state a tick in the role's fixture, before this rev). Through the tell
Hazard.shape is the whole lane. On every tick of the strike, the first too, the role rewrites it to the
leading part that hurts (`act`, role.ts `leadingBand`): with the data's numbers (leading 1.8 = wide 1.8) a
capsule of no length, a disc of r 0.9 whose middle is 0.9 L behind the front. The way of the flight is not
in that shape. Only the Cross Swoop's second lane carried `Hazard.mark`; the Swoop's lane and the cross's
first lane were, once the strike began, only in my bag.

WHAT IS BUILT (`src/sim/boss/skylord.ts`). `laneMark(lane, from)`: the footprint of a dive's lane, kind
`stampede`, its own copy of the whole lane (start x0,y0 to far end x1,y1, r half the width; cut where a
land's block stops the dive), from the tick the tell began. Written on the Swoop's hazard and on the Cross
Swoop's first lane; the second lane's is made by the same function with `preview` true, as before. It is
never rewritten: through the strike it stands whole while Hazard.shape travels. No word of the contract is
new (H7). No reader in src/sim reads Hazard.mark of a boss (grep of `.mark` outside the roles): nothing of
the game's rules moves; the state of a fight with a Skylord holds two marks more.

THE ONE LINE THE SCENE READS: the lane and its way = hazard.mark.shape; what hurts = hazard.shape; the
herd's back = that shape's middle along the way less its r. F (8:18 AM MT): while the hazard is `live` and
mark.preview is not true the scene keeps the ground from the back to the mark's far end; a capsule of no
length is read as it is. tellAt: the Swoop's and the first lane's tells begin on the tick they are made
(the test `first.tellAt` holds it), so nothing more is written.

THE TESTS (`tests/sim/boss/skylord.test.ts`, 25, was 24). New: the Swoop's footprint is the whole lane from
the tick its tell began, its own object, whole on every tick of the dive; the back read as the scene reads
it is the front less the card's leading part, moves on with every tick, nothing hurts behind it, and it
ends the leading part short of the far end. Moved: the cross's first lane carries the mark (the test said
it carried none) and keeps it whole through the first dive; the second lane's stands whole through its own
dive. MUTATIONS, each run and undone (MEASURED): no mark on the Swoop, 1 red; none on the cross's first
lane, 3 red; the mark shares the lane's object, 2 red; the mark follows what hurts in the strike, 2 red.
NOT TESTED by me: the scene's drawing (F's tests/scenes/level/stampede.test.ts on agent/scene-27, STATED by
F: 2 tests pass on the second lane, and the first lanes are taken by the same rule once they carry a mark).

## BARREL RUN: the Great Barrel's run by the manager's ruling (BUILD-28, 3a), and 3b's measures (Dec 3, 2026, 8:35 AM MT)

Over main 7fcf9876 (T29 LANDED). Main 717d0290 (addendum 010, kit only) is NOT merged: the lead's word of
8:01 AM MT, "merge main only after I broadcast T30 LANDED".

THE RULING (the manager, BUILD-28, 7:47 AM MT, 3a): "It runs straight from the spot where the barrel is set,
at Run, by the way that stays open longest." The card: ENEMIES-bosses.md l.410 "sets it down and slaps the
lid; then it runs away at Run"; l.412 "If it is still inside the ring when it bursts, it takes its own
blast"; l.414 "leave the ring, and if possible keep the Bombardier inside it".

WHAT IS BUILT (`src/sim/boss/bombardier.ts` alone).

- `barrelWay(footing, ring, body, spot, away)`: the way, chosen once, on the first tick of the run (after the
  wind-up), kept in the bag (`way`, null until then, JSON-safe) to the run's end.
- `straightRun(footing, ring, body, from, way)`: how far its body goes straight along a way before the
  ring's wall, a map's wall or a solid prop stops it (role.ts `toRingWall`, `toSolid`).
- `act`: on each tick of the run a stride of Run (its slow counted, as before) straight along the way, no
  farther than `straightRun` lets it; there it stands. It rounds nothing and turns for nothing.
- Nothing is built for a rider in its way (addendum 008; the lead's word of 1:36 AM MT): the role reads
  nothing of the rider after the barrel is set.
- The run built before (away from where the rider stood, by the fleeing stride, along the wall) is gone
  from the barrel; the fleeing stride still serves its rests (l.362). Pick 15 of the list in BOMBARDIER 2
  below is replaced by the three picks here.

PICKS (3 new, each at `barrelWay` with the ruling and its lines):
1. The measure of "open": as far as its body goes straight from the spot before the ring's wall, a map's
   wall or a solid prop stops it. The rider is no part of the measure.
2. The moment the way is chosen: the first tick of its run, by the props that stand then.
3. Ways equally long: on bare ground the way across the ring's middle (the longest there is); from the
   middle itself, away from where the rider stood when the barrel was set (l.410 "runs away"); where a prop
   or a map's wall cuts the way across, 64 ways round the spot (the code's own fineness, no number of the
   game) are tried from the way away from the rider outward, and a way wins only when it is longer.

A FAULT OF MINE MENDED IN THE SAME REV: every cite of card Bo4 in bombardier.ts and bombardier.test.ts was 4
lines low (I had the card at l.404; it is l.406 to l.415: Wind-up l.410, Strike l.411, Recovery l.412, the
rider's line l.414). 22 cites moved, no code. The cites of Bo1 to Bo3 and of l.362 were read again and stand.

THE TESTS. `tests/sim/boss/bombardier.test.ts`: 40 (was 35). The card's test of the run now expects the way
across the ring's middle, the rider ridden into its way, the strides the same. Five new: from the ring's
middle (away from the rider, to the wall, clear); from a spot by the wall on four sides of the rider (across
the middle, clear); a prop on the way across (a longer way, over the prop on no tick); a prop where its
straight way ends (it stops there and is caught: blasted 1); a walled map (inside the walls on every tick).
MUTATIONS, each run on the file and undone (MEASURED): the old run back, 6 red; the way across taken
whatever cuts it, 2 red; always away from the rider, 3 red; no stop at a solid, 1 red.

3b, THE MEASURES (`tests/sim/boss/bombardier-run.test.ts`, new; a printed line a rider; MEASURED on this rev).

The role alone, the stronger Bombardier with the data's kit, 12 Great Barrels a rider, the riders of the
table in BOMBARDIER 2 (put where the measure says on each tick):

| Rider | Caught on the run before | Caught on the new run |
| --- | --- | --- |
| (a) stands still, in the ring's middle | 12 of 12 | 0 of 12 |
| (b) circles the Bombardier in the middle of its band, at the ride speed | 1 of 12 | 0 of 12 |
| (b') circles the ring's middle at that length, at the ride speed | 8 of 12 | 0 of 12 |
| (c) at the ring's wall, across from where it starts | 0 of 12 | 0 of 12 |
| (c') at the ring's wall, a quarter round from where it starts | 0 of 12 | 0 of 12 |

In every one its hurt circle stood 0.82 L clear of the barrel's ring at the nearest burst. That is its run
(the tell less the wind-up, at Run) less the ring's radius and its hurt radius: on bare ground the wall
never cuts the way it takes, so the clock alone ends its run.

The real loop, every real module, the 16 fights of a stronger Bombardier in the data, 3 seeds a fight, 12
Great Barrels a fight, so 576 a rider (`BOMBARDIER_RUN=all`; without the switch the first such fight of
each land, 1 seed: 96 a rider, the same answers). The rider's and the Bombardier's health are filled on
every tick by the measure.

| Rider | Caught | His body met its body | Its way turned | A stride of its run cut | It stood past him at the burst | The Great Barrel hit him |
| --- | --- | --- | --- | --- | --- | --- |
| stands in the ring's middle (its way across the middle is over his place) | 0 of 576 | 576 runs | 0 | 0 | 0 | 0 |
| rides into its way and stands against its front | 0 of 576 | 576 runs | 0 | 0 | 0 | 0 |
| rides into its way and stands there, half his body off its line | 0 of 576 | 576 runs | 0 | 0 | 576 | 576 |

THE ANSWER TO "does it pass him, turn or stop": it does not turn and it does not stop, in 1,728 runs of
1,728. What happens to him is the rider's module's shove (addendum 008, B's), no rule of the role: a rider
square in its front who gives no steering is carried ahead of its body for the whole run (5.75 L at the
most, out of the barrel's ring: the barrel hit him in 0 of 576); a rider half his body off its line is
pushed aside and it passes him (576 of 576; he stood in the ring and the barrel hit him each time, his own
doing). So the rider's job of l.414 cannot be done by riding in what is built.

What does catch it in what is built (MEASURED in the role alone):
- a slow (Enemy.slowMult, the weapons'), held for the whole fight by the measure's hand: caught by one
  barrel at least of 12 at 84.0% of its speed and under (11 of 12 there), by every one at 74.6% and under
  (the first loop's tell is longer by `boss_first_loop_extra_tell_s`, so its first run is). Whether any
  weapon of the game slows a boss so far, for so long, during a tell is UNKNOWN to me (ENEMIES-bosses.md
  l.164 gives a boss's Freeze, push and root to BALANCE-build.md; not read for this);
- a solid prop or a map's wall where its straight way ends (the role's test, blasted 1). In a fight no prop
  stands in the ring (addendum 007: every ring locks clear of solid props), so this is no rider's doing.
  CORRECTED Dec 3, 2026, 4:30 PM MT (see BUILD-32B at the top): the sentence before this one was WRONG.
  Addendum 007, rule 2, keeps a prop out of a POCKET at the ring's wall; a prop may stand inside a ring
  way_out_clear_L or more from its wall, and does in most (MEASURED for the Runner's rings today). What
  stands: the rider lays no prop, the way is chosen as the one open longest, and in the 1,728 runs of the
  real loop above no stride was cut. UNKNOWN: whether a rider can herd it to set a barrel where every way
  is short.

MEASURED (Dec 3, 2026, on my machine; the trial in a fresh clone stays the judge):
- On 9213fbaa (the barrel alone): tsc --noEmit exit 0; tests/sim/boss/bombardier.test.ts 40 passed; with
  bombardier-run.test.ts 2 files, 43 passed. The four mutations above, each run and undone.
- A whole `npm test` begun on 9f227ad0 at 8:07 AM MT was STOPPED by me at 8:19 unfinished (279 file lines
  in, none red) to make room for the one below; it proves nothing and is named only so that no one counts it.
- On c6620c8d (the barrel, its cites and the STAMPEDE MARK above; the head of the code), in a clean worktree,
  8:19 to 8:34 AM MT: the whole `npm test` (plan-values --check, tsc --noEmit, vitest) EXIT 0: 524 files
  passed, 0 failed; 8,075 tests passed, 0 failed, 45 skipped, 19 todo; 877.90 s. My M9 line reads 58 with a
  mark, 2 without, 60 cards played. `npm run build` exit 0 on the same sha (dist/ 2,536 files).
- The commit after it holds this file alone.

NOT DONE: the Warchief's two sizes (owed when a fight of its own level plays; the data names neither size).
Nothing is built for l.414's job: by 3b that is Brandon's.

## CALTROP CLOCK and the 3B line: lingering ground's one shared clock; my files ready for a Hazard.shape that is an AnyShape (Dec 3, 2026, 7:52 AM MT)

Over main 7fcf9876 (T29 LANDED, merged into the branch: it holds DV18's `lingering_ground_every_s`).

THE PLAN. ENEMIES-bosses.md l.158: "Lingering ground (caltrops, pools, clouds): touching any number of
patches of the same attack is one Graze at most once a second, on one shared clock." The Marksman's card
says it again, l.338: "Each ring touched is a Graze, at most once a second."

WHAT IS BUILT.

- `lingering(ctx, patches)` in `src/sim/boss/role.ts`: the patches of one laying become one group (contract
  3, H2: the number is the first patch's id) and land again at most once in `lingering_ground_every_s`
  (H3: `again = { every }`, the ticks of the data's number, one tick at least). The rider keeps the clock
  (`src/sim/rider/words.ts`); a role writes the words and nothing else. No number of the game is typed.
- Asked in three places, each of patches that stay (`once` false), when they are laid:
  - `runner.ts`, the Caltrop Run's spill (`startCaltrop`): the patches of one spill;
  - `marksman.ts`, Fall Back: the caltrop rings of one leap;
  - `beat.ts`, a signature's `Ground` with `once: false` (the ground laid at a call or a landing): the
    patches of one laying. Ground a hit spends (`once: true`) carries neither word, as before.
- The two WAITS lines of the heads of `runner.ts` and `marksman.ts` ("the rider's own safety after a hit is
  all that spaces their touches yet") are gone; each head now says what is built and cites l.158 (they
  cited l.157, which is the line of rings and cones).

WHAT IT MOVES OUTSIDE MY FILES (no file of another owner is edited).

- SIGNS B's `warlord-la6.ts` lays its rifts by a `Ground` with `once: false`: they now share the one clock
  with no edit of its file. Its comment at l.125 cites "ENEMIES-bosses.md l.157" for lingering ground; the
  line is l.158. Mailed to SIGNS B, theirs to mend.
- Any other signature whose `Ground` stays gets the same words. A signature that wants ground that stays
  WITHOUT the shared clock has no seam for it today: none of the cards I read asks for one (l.158 is a
  shared rule, "A card says so when it differs", l.151).

THE TESTS (two todos of mine are tests now, the Runner's and the Marksman's: 18 todo before, 16 after; the
beat's test is new).

- `tests/sim/boss/role-helpers.ts`: `landings(hazards, from, upTo, touched)` plays the RIDER'S OWN reading
  (`wordsBegin`, `mayLand`, `wordsLanded` of `src/sim/rider/words.ts`, the three its hazard step calls,
  `src/sim/rider/index.ts` l.1551 to l.1571), so the
  test asks what the rider would do with the words and not only that the words are written.
  `sharedClock(f, patches)` throws unless: two patches or more; each stays; each is of the first's group;
  each lands again by the data's clock; and a rider who (a) stands on all of them, (b) stands on one, (c)
  steps from one to the next every tick, is hit at liveAt, liveAt + every, ... and at no other tick. It
  sets its own condition: a clock shorter than two ticks throws (the test could not tell it from none).
  His safety after a hit is NOT played there: only the hazards' own words space the hits.
- `runner.test.ts`: "touching any number of the caltrop patches of one spill is one Graze at most once in
  lingering_ground_every_s, on one shared clock (l.158); another spill has a clock of its own" (a second
  spill's group is not the first's).
- `marksman.test.ts`: "touching any number of the caltrop patches of a Fall Back is one Graze at most once
  in lingering_ground_every_s, on one shared clock (l.158, l.338)".
- `beat.test.ts`: "ground that stays is lingering ground: ...; ground a hit spends carries no such word"
  (a `Ground` of the test's own with `once` false, then the same with `once` true).

MUTATIONS, each run on the three files and undone (MEASURED: 172 passed, 3 todo before; after each, 3
failed, 169 passed):

| Mutation in `lingering` | Red | The words of the failure |
| --- | --- | --- |
| no group written | 3 | "patch 1 is of group undefined, the first of 1" |
| the clock a tick longer | 3 | "patch 1 lands again by {"every":61}, the data's clock is 60 ticks" |
| a group a patch (its own id) | 3 | "patch 2 is of group 2, the first of 1" |

MEASURED on this rev, on my machine (the trial in a fresh clone is the judge):

- Quick list on the clock's commit 4ddd88a8 (`npx vitest run tests/sim/boss tests/engine-math.test.ts
  tests/no-clock.test.ts`): 104 files passed, 1,843 passed, 0 failed, 10 skipped, 16 todo; exit 0. The M9 line still reads 58 with a mark, 2
  without, 60 played.
- `npx tsc --noEmit`: exit 0.
- THE WHOLE `npm test` on the clock's commit 4ddd88a8 (before the 3B line; 7:35 to 7:50 AM MT): exit 0;
  523 files passed; 8,064 passed, 0 failed, 45 skipped, 19 todo. `npm run build` on it: exit 0.
- On the head (the 3B line over it): `npx tsc --noEmit` exit 0; the quick list again: 104 files passed,
  1,845 passed, 0 failed, 10 skipped, 16 todo, exit 0 (two tests more: `ownShape` and the box); `npm run
  build` exit 0, dist/ 2,536 files. The whole `npm test` was NOT run again on the head: the 3B line moves
  one line of `skylord.ts` behind a reading that gives the same shape back, and tests' types.

THE 3B LINE (J's mail of 7:35 AM MT: contract 3B turns `Hazard.shape` into an `AnyShape` after T30 lands;
each cure rides with its owner's next rev). Built so that it compiles on main as it is AND with the
contract's line widened:

- `ownShape(shape: AnyShape): Shape | null` in `role.ts`: a role's reading back of the shape of a hazard it
  laid; a box (contract 3, H1, a weapon's shape) is none of a role's and answers null. It takes an AnyShape,
  so it compiles before the widening and after (a comparison with 'box' typed in a role's file does not
  compile today: TS2367, MEASURED).
- `skylord.ts`, the Cross Dive's second lane (was l.1064): the lane's shape is read by `ownShape` before the
  frame's way-out check. No behaviour moves: the Skylord lays that lane as a capsule.
- `tests/sim/boss/role-helpers.ts`: `awayFrom` and `inside` take an AnyShape, with the box's case (its
  middle, its half length along (hx, hy), its half width across: as J's `helpers.ts`). That cures
  `bombardier.test.ts`, `runner.test.ts`, `skylord.test.ts`, `skylord-la1.test.ts`, `skylord-la8.test.ts`.
  `warlord.test.ts`: its `hurts` takes `{ shape: AnyShape }`.
- `roles.test.ts`, two new tests: `ownShape` gives a role's four shapes back as they are and a box as none;
  the helpers' reading of a box (inside, along, across, off a corner; the lengths are the test's own).
- MEASURED in a worktree of this rev with `src/sim/contract/types.ts` l.728 widened on the side (nothing of
  it committed), `npx tsc --noEmit -p .`: of `src/sim/boss/*.ts` and `tests/sim/boss/*.ts` three lines are
  left, none in a file of mine: `src/sim/boss/runner-la2.ts` l.121 (SIGNS A: its `reachOf` takes a Shape),
  `src/sim/boss/warlord-la8.ts` l.170 (SIGNS B: its `holds` takes a Shape), `tests/sim/boss/skylord-la6.test.ts`
  l.132 (SIGNS B: its `capsules` takes Shape[]). Mailed to each. The lords' folder and the others' lines
  of that run are not mine and not counted here.

NOT DONE.

- A hit of the rider on lingering ground through the WHOLE step (his safety after a hit, his armour) is
  not played in my tests: the rider's folder is B's (`tests/sim/rider/words.test.ts` is its own).
- The Bombardier's way of running: ruled at 7:50 AM MT (the manager's BUILD-28, 3a: build my pick); it is
  the next rev, with 3b's measures.
- The Warchief's two sizes: owed when a fight of its own level plays.
- The Bridge's gates and the wall's edge: when the manager rules.

ANSWERS OWED BY THE LEAD'S MAIL OF 7:50 AM MT (read in the code, not measured by a test of mine: STATED).

- 3d, a helper killed by the Bombardier's blast: `src/sim/boss/bombardier.ts` l.483 asks
  `ctx.modules.enemies.kill(state, ctx, e.id, null)`: a kill with no weapon. By `src/sim/enemies/index.ts`
  l.1105 to l.1131 that is a kill of the run's: `state.stats.kills` and `killsByMinute` rise by one, the
  departure is noted with credit true and weapon null, `enemyKilled` is sent with `credit: true`, `helper:
  true`, `weapon: null`; a helper pays no experience, gold or chest (`paysNothing`). So it IS counted, and
  an on-kill effect that reads the departure's credit plays (Blight Curse's burst reads `left.credit`,
  `src/sim/weapons/blight_curse.ts` l.119); one that asks the killing weapon sees none. The other way is
  the enemies' own (`index.ts` l.785 to l.792: a death that is no kill of the rider's, no count, no event).
- The measure "caught 12 of 12" (BOMBARDIER 2, below, the line of truth): it IS of the run built, the pick
  at the head of `act` in `bombardier.ts` ("away from where the rider stood when the barrel was set, by the
  same fleeing stride, so along the ring wall where the wall is in its way"), in a scratch with DV17's
  names at 5:11 AM MT. Not of another run.
- H's levels (a met fight not won, the level cleared, each the level's Runner): I read it as J does. The
  Runner's two ends are the plan's (ENEMIES-bosses.md l.119 "if it runs out, the Runner leaves and the
  level goes on"; l.543 "If it gets away: it rides through the gate and is gone ... The waves and clock
  resume, and the level goes on"; l.186 "A Runner that escapes pays no chest"). In `runner.ts`
  the escape bar is the ticks left of `runner.escape_s` by the role's own clock (`lived`; `sayFight`): it
  runs on every tick after its start on which the body can be hit (runner.ts l.1173), wherever the rider
  is, as l.119 and l.542 have it, so a rider who does not
  ride it down in that time sees it leave. H's mail and rides did not reach me: whether an all-upgrades
  rider who CHASES catches the stronger Runner is UNKNOWN and not measured by me (FOX TRAIL, below,
  measured a rider on one Runner's trail, not a kill).

## WALL SHOTS: a shot ends at a map's wall; three owed tests; one line of mine corrected (Dec 3, 2026, 7:16 AM MT)

A CORRECTION FIRST. ROLES SOLIDS said, and the lead's word of 6:45 AM MT reads my pick (1) by it: "on a
Bridge the ring is wider than the way, so both gates lie beyond the parapets". WRONG. The Runner's ring is 18.8 L at its outer edge
and the Bridge is 22 L wide (BALANCE-feel.md l.306; MEASURED today: the Runner's ring of the fixture has
r 9, `bridge_width_L` reads 22), as RUNNER RING's own arithmetic below has it. What is true:

- A ring that lies whole on a Bridge has both gates INSIDE the parapets, 0.4 to 3.6 L from them (RUNNER
  RING, arithmetic). No gate lies beyond a wall there.
- A gate lay beyond a wall in my rides (57 of 70 Bridge fights before ROLES SOLIDS) because the ring was
  locked across the wall: no slide off a map's wall held the ring on that tree (the frame's, addendum 007
  rule 5). The walled way of `role-solids.test.ts` is as wide as the ring's radius, narrower than any
  Bridge: its "gate beyond a wall" is the test's own condition, and its comment now says so.
- So pick (1) of 6:45 AM MT ("Bridge gates beyond parapets: through at the nearest place inside the wall")
  is a rule for a ring locked across a wall only, which the frame's slide is to prevent. The question
  that stands for the manager is RUNNER RING's: may a gate FACE a map's wall (on a Bridge both do, at
  every lock)? My pick there is unchanged.
- Changed with it: the comment at the head of `runner.ts` (the WAITS line of the gate) and the comment of
  `walls` in `role-solids.test.ts`. No behaviour changed by the correction.

WHAT IS BUILT.

- `toFirstWall(bounds, ring, from, aim)` in `role.ts`: how far a line goes along an aim before the first
  wall, the ring's or a map's where the field wrote one (`state.field.bounds`, contract 3, S3). The plan:
  ENEMIES-bosses.md l.154 ("a mark that would pass the ring wall, a map wall or a solid block is drawn only
  up to it"), l.156 ("a shot ... stops at the first solid thing"), ENEMIES-behaviours.md l.246 ("stopped at
  first wall"). The solid props end no line (LR71: they "stop no shot, mark or weapon"). With no bounds it
  is `toRingWall`, bit for bit: on main as it stands (the field writes no bounds until B's INSIDE 2 lands)
  nothing moves.
- It is asked by the Marksman's bolts (`toWall`: Fan Volley, Tracking Burst, Bolt Wall), the Runner's
  knives (Knife Flick) and the Bombardier's Fuse Roll (the lane, and so the keg's travel time and the place
  of its end ring).
- NOT changed, STATED: a mark that is no line (a ring, a cone, a lane from wall to wall of the Skylord's or
  the Warlord's) is laid whole; what of it lies beyond a map's wall nobody reaches, and drawing it up to
  the wall is the picture's. The round end of a bolt's capsule reaches half a line's width past the wall,
  as it does at the ring's wall. `toRingWall` stays in: the Runner's charge (already cut by `toSolid`,
  walls and props), the places its Cart's guards enter (runner.ts l.1090), and three signatures of the
  Skylord (skylord-la2.ts l.115, skylord-la4.ts l.117, skylord-la6.ts l.104: the Skylord flies, LR71).

THE TESTS, all in `tests/sim/boss/role-solids.test.ts` (44 tests, was 34):

- the Warlord's run to its toppled standard with a prop between (plain and stronger form): over the prop
  on no tick, off the straight way, longer than the straight run, and it raises the standard on its place;
- a stand's place behind a prop (the Marksman, `before`): the body comes round the prop (`BeatHost.round`)
  and stands on the place, open;
- a beat that takes a body under and names a place inside a prop (the Warlord): it comes up against the
  prop, over it by nothing, a target again;
- `toFirstWall`: with no bounds equal to `toRingWall` at 24 aims, a prop beside the line; on a walled way
  every end inside both walls and on the nearer one; along the way the ring's wall; from the wall outward
  nothing;
- the Fan Volley, the Knife Flick and the Fuse Roll at a rider who stands before a wall of the map: every
  line ends on a wall, the map's where it is the first; the roll's travel is the clipped length at Run.

MEASURED (Dec 3, 2026, 7:15 AM MT, over main 5e88c7a7):

- `npx tsc --noEmit`: 0;
- `tests/sim/boss` with `tests/engine-math.test.ts` and `tests/no-clock.test.ts`: 98 files, 1,716 passed,
  0 failed, 10 skipped, 18 todo; the M9 line as before (58 and 2);
- mutations, each undone (`git checkout` of the file, or the kept copy): the Warlord's run with no solids
  in its footing: its 2 tests red; a stand's ride with no `round`: its test red; the coming up without
  `freeSpot`: its test red; `toFirstWall` answering the ring's wall always: 4 tests red (its own and the
  three cards');
- the whole `npm test` and `npm run build`: NOT RUN (the rule of 6:45 AM MT; none owed).

NOT DONE: DV18's caltrop clock (c56a8316 not on main at 7:14 AM MT). The Bombardier's way of running (with
the manager). The Warchief's two sizes. A place a Cart's guards enter that lies beyond a map's wall on a
ring locked across it (the frame's slide prevents the case).

## M9: the 60 cards of the five roles, each ground mark played (the lead's word of 6:11 AM MT; Dec 3, 2026, 7:06 AM MT)

One new file, `tests/sim/boss/m9-roles.test.ts`; no file of `src/` moved.

THE ROWS (the mapper's word of 7:03 AM MT, its row O298): 60 rows of `pipeline/GROUND-MARKS.tsv`. Of set
kit, M1 to M4, Bo1 to Bo4, S1 to S4, W1 to W4, R1 to R4 (20: 18 with a mark, 2 with none, W1 Call to Arms
and W2 Rallying Roar). Of set boss, the 40 bodies of the Marksman, the Bombardier, the Skylord, the Warlord
and the Runner in lands 1 to 8 (40 with a mark). J's 44 are not counted here.

WHAT A TEST PLAYS. 40 tests, a body each (`M9: the <role> of land <n>, <name>: each attack of its card`).
The body is the land's own (`roleFixture(make, role, strong, land)`: the land's numbers), played by the
role as the frame wires it (`rolesOn(frame)[role]`, roles.ts): the stronger form first, the plain form for
a card the stronger form did not tell. The rider is put on a wheel of places round the boss (6 shares of
the ring's radius by 8 turns, each held 1, 13, 61, then 181 ticks, a pass after another: the test's own
choices, shares and counts of ticks, no number of the game) while no card is under way, and stands while
one is. For each attack of the land's card (`bossAttackCards('LA<n>')`), by its kit code:

- the card was told (`LoopOwn.card` held its code);
- the kit card and the land's card say the same of the mark (`attackCard('kit', code).groundMark.lays`);
- where the line names a mark: at least one hazard of the body's was first seen in phase `tell`, with
  `liveAt` later than that tick, and no neutral cue (`own.effect: 'none'`); every such hazard lay before
  its hit; and the shapes laid are the shapes of the marks the line names and no other (Bolt line, Charge
  lane and Stampede lane a capsule, Landing ring a circle, Shockwave ring a ring, Cone a sector);
- where the line says none (W1, W2): no such hazard.

One test more prints the line and holds the counts: the plan's two counts are counted from the data
(`attackCardsOf('kit')` of the codes played, the land's cards), the build's from what the 40 plays laid,
and the two pairs must be equal; their sum must be the 60 the mapper laid (the one count typed, a count of
a split of the work).

MEASURED (Dec 3, 2026, 7:05 AM MT, on this rev over main 5e88c7a7):

- the file by itself: 41 passed, 0 failed, 1.4 s;
- the printed line: `M9: the roles' cards (Marksman, Bombardier, Skylord, Warlord, Runner): with a ground
  mark 58 (the plan's 58), without 2 (the plan's 2); 60 cards played: of set kit M1 M2 M3 M4 Bo1 Bo2 Bo3
  Bo4 S1 S2 S3 S4 W1 W2 W3 W4 R1 R2 R3 R4 (no mark: W1 W2); of set boss LA1 Brigand Quarrelmaster, ...`
  (the 40 bodies by name);
- the shapes laid, a card: M1, M2, M4 capsule; M3 circle; Bo1, Bo3, Bo4 circle; Bo2 circle and capsule
  (its Charge lane and its Landing ring); S1, S4 capsule; S2 circle; S3 ring; W3 sector; W4 capsule; R1
  circle; R2, R3 capsule; R4 sector; W1, W2 nothing;
- the gate's reading of the line (`countsPrinted`, tools/lib/gate2.mjs of origin/agent/gate e1b513d5, READ,
  not run): the phrase `with a ground mark` is followed by 58 and `without` by 2;
- a mutation, then undone: a hazard of the Runner's laid in phase `live` in place of `tell` (runner.ts
  l.547): 9 of the 41 failed and the line read `with a ground mark 57 (the plan's 58), without 3 (the
  plan's 2)`; the file put back, `git status` clean of it;
- `npx tsc --noEmit`: 0; `tests/sim/boss` with `tests/engine-math.test.ts` and `tests/no-clock.test.ts`:
  98 files, 1,707 passed, 0 failed, 10 skipped, 18 todo. The whole `npm test` and `npm run build`: NOT RUN
  (the lead's rule of 6:45 AM MT and his word of 6:58 AM MT, "No whole test is owed").

WHAT IT DOES NOT PROVE (STATED):

- Lands 2 to 8 are played by the kit with the land 1 signatures, since `rolesOn` (J's roles.ts on main)
  wires only those: the land's body and numbers are its own, the land's own signature seam (SIGNS A's and
  SIGNS B's) is not in the play. A signature that changes how a kit card lays its mark is proved by its
  own test, not by this one.
- Where the mark lies and how large it is are the cards' own tests' (a test a kit card, this folder);
  this file asks only that it lies, in its shape, before the hit.
- The gate itself was not run by me: UNKNOWN whether M9 sums to the list's counts with the other owners'
  lines.

## FOX TRAIL: the rider on the trail ahead of the Fox at R3's place, measured (the lead's word of 2:30 AM MT; Dec 3, 2026, 6:58 AM MT)

On ROLES SOLIDS 6e6a1a49 (main b636686e). No role's rule changed: the rev holds one new test file,
`tests/sim/boss/fox-trail.test.ts`, and one word of `src/sim/boss/runner.ts` (`orderOf` is exported, so the
measure reads the loop's place by name).

THE ANSWER (MEASURED, `FOX_TRAIL=all npx vitest run tests/sim/boss/fox-trail.test.ts`, 6:54 AM MT, 33 s; 4 tests
passed; every line of the run in /tmp/fox-all.log of my sandbox, printed again by the same command):
- The rides: the 3 levels of land 1 that hold a Runner (LA1.3, LA1.6, LA1.7), 10 seeds a level, the real
  loop with every real module, 8 riders, 240 fights. Every fight ended; the Fox got away in all 240 (no
  rider of these kills it; the rider's health is filled on every tick so that each fight is ridden out).
- The bed's three riders (the kiter, `straight`, `far`; 90 fights): the loop never came to R3's place and
  the Fox never shied. They do not ride at a Runner, so they say nothing of the question.
- The measure's five riders, who ride at it (150 fights): the chaser (steers at its body), the header
  (steers at the trail's far end, l.177), the planter (steers at the trail's nearest place and stands on
  it), and the header and the planter who leave the lane of a Wheel and Gore.
  - The loop came to R3's place 486 times (110, 77, 110, 80, 109). The Wheel and Gore was told on the very
    tick the loop came there in 486 of 486: the Fox fled 0 ticks at R3's place waiting for R3's When. A
    rider who rides at it is within 4 L when the rest before R3 ends.
  - THE RIDER STOOD ON THE TRAIL AHEAD OF IT AT R3'S PLACE 4 TIMES OF 486 (header 1, header who leaves 1,
    planter who leaves 2; 2.64, 2.91, 3.32 and 3.55 L along the trail from its middle: each within R3's
    4 L, and none within the Head Off's range as the signature reckons it: it was asked on that tick,
    before the card, and did not shy). HOW IT ENDED: the Wheel and Gore, all 4 times; no shy, no
    coin. The lane hit the one who stood (1 of 1) and missed the three who left the lane (0 of 3).
  - It shied at R3's place 0 times of its 251 shies (21, 113, 7, 105, 5). The shies by the loop's place:
    Knife Flick's 175, a rest 41, Caltrop Spill's 32, Cart Fishtail's 3, Wheel and Gore's 0.
  - The Wheel and Gore's lane, all 486: it hit the three riders who do not leave it 292 times of 297 (110
    of 110, 75 of 77, 107 of 110) and the two who leave it 0 times of 189 (0 of 80, 0 of 109).
  - While it stood open from a shy: 0 hits by its body, 0 by a mark laid after it shied (asserted: the
    test fails on one); 15 hits by caltrops it had laid before it shied (a planted rider standing in them:
    card R1's ground, l.559, lies on for its time); 196 hits by others (its helpers and the wave: `contact`
    and `Cut-in`, none of them the Runner's).

WHY (MEASURED by three tests of the role alone, the loop set at R3's place by the test's hand; the numbers
read from the data by name): R3's When is 4 L from its middle (ENEMIES-bosses.md l.575). The Head Off
reaches 2.66 L along the trail from its middle (its hurt radius 0.8 L, `fox.headoff_range_L` 1.5 L in front
of its body, the rider's body 0.36 L). The trail of `fox.path_preview_s` is 4.80 L long. So:
1. A rider on the trail within the Head Off's range on the tick: it shies (the signature is asked before
   the card), open for `runner.opening_s`, the coins spilled. The loop is taken up at R3's place (note 12
   of RUNNER, below), and a rider who has stayed is within R3's When: the Wheel and Gore's tell begins on
   the tick the opening ends, its lane toward him, live no sooner than `runner.gore.tell_s`. Mutation: with
   the shy not asked at R3's place this test fails.
2. A rider on the trail beyond the Head Off's range and within 4 L: the Wheel and Gore, no shy, no coin; the
   trail is gone on the tick it plants its feet (l.579).
3. A rider planted on the trail beyond 4 L, waiting (l.177 "Plant the horse on the trail and wait"): the
   Runner rides its trail to him and comes into R3's range (3.99 L when it planted its feet) before the
   Head Off's (2.66 L). The Wheel and Gore, never the shy.
So at R3's place the Head Off can happen only on a tick the rider gets from beyond 4 L to within 2.66 L on
the trail at once, which no ride does; in play it happens at the places of the Caltrop Spill and the Knife
Flick (their Whens ask the rider behind it, l.555 and l.565, so a rider ahead starts neither) and in the
rests. At R3's place the rider who heads it off gets the Wheel and Gore: its tell, its lane to leave, and
after it the loop's own opening (l.583), with no spray of coins.

QUESTION FOR THE LEAD, with my pick. LA1 l.178 "the trail is never a lie: the Runner follows it unless it
shies" against l.575 "When: the rider is within 4 L": at R3's place the Fox leaves its trail to plant its
feet, though it has not shied. Built as the cards read, each by its own line (l.136 "a fixed order of
attacks"; the trail is gone on the tick it plants its feet, my pick of note 11 of RUNNER). The other way,
R3 held back while the rider is on the trail ahead so that the shy comes first, changes card R3's When and
is the manager's. Nothing is built for it.

A READING the test rests on, said so that it can be overruled: l.178 "heading it off never hurts the rider"
is asserted of the shy itself (its body does not hurt, and it lays no mark while it stands open). Caltrops
laid before the shy lie on and graze a rider who stands in them.

The measure's hands, said plainly: no rider here is a player's. The header and the planter stand still on
the trail; the two who leave the lane ride square to it, toward the ring's middle, from the tick of the
tell. A first cut of that rider chose his side anew every tick, stood still on the line where the side
flips, and was hit 34 times of 79: the rider's fault, mended in the test, no fault of the lane.

The lines of the run (MEASURED, 6:54 AM MT; the three bed riders' lines are all noughts and are left out):
```
FOX TRAIL (LA1.3, LA1.6, LA1.7; 10 seeds a level; the real loop), the rider chaser: 30 fights; the Fox got
away at 30, was killed at 0, the fight did not end at 0; R3'S PLACE: the loop came to it 110 times and fled
there 0 ticks waiting for R3's When, the rider on the trail ahead of it in 0 of those ticks; a stay there
ended in a Wheel and Gore 110 times, in a shy 0 times, in the ride for the gate 0 times; of the 110 Wheel and
Gores begun, 0 began with the rider on the trail ahead (0.00 L along it from its middle at the median, 0.00 L
at the least) and the lane hit him in 0 of those; the lane hit the rider in 110 of all; SHIES: 21 (by the
loop's place: a rest 7, caltrop 11, flick 3); after a shy at R3's place a Wheel and Gore came next 0 times (0
ticks after the opening's end at the median, 0 at the most; its lane hit the rider 0 times), another shy 0
times, the fight's end 0 times; the rider's hits by attack: Caltrop Spill 1, Cart Fishtail 1, Cut-in 13, Knife
Flick 5, Wheel and Gore 110, contact 143; while it stood open from a shy: hits by its body or a mark laid
after it shied 0, by a mark it laid before 0, by others 42
FOX TRAIL (LA1.3, LA1.6, LA1.7; 10 seeds a level; the real loop), the rider header: 30 fights; the Fox got
away at 30, was killed at 0, the fight did not end at 0; R3'S PLACE: the loop came to it 77 times and fled
there 0 ticks waiting for R3's When, the rider on the trail ahead of it in 0 of those ticks; a stay there
ended in a Wheel and Gore 77 times, in a shy 0 times, in the ride for the gate 0 times; of the 77 Wheel and
Gores begun, 1 began with the rider on the trail ahead (2.91 L along it from its middle at the median, 2.91 L
at the least) and the lane hit him in 1 of those; the lane hit the rider in 75 of all; SHIES: 113 (by the
loop's place: a rest 11, caltrop 21, flick 81); after a shy at R3's place a Wheel and Gore came next 0 times
(0 ticks after the opening's end at the median, 0 at the most; its lane hit the rider 0 times), another shy 0
times, the fight's end 0 times; the rider's hits by attack: Caltrop Spill 1, Cart Fishtail 1, Cut-in 27, Knife
Flick 2, Wheel and Gore 75, contact 138; while it stood open from a shy: hits by its body or a mark laid after
it shied 0, by a mark it laid before 0, by others 88
FOX TRAIL (LA1.3, LA1.6, LA1.7; 10 seeds a level; the real loop), the rider planter: 30 fights; the Fox got
away at 30, was killed at 0, the fight did not end at 0; R3'S PLACE: the loop came to it 110 times and fled
there 0 ticks waiting for R3's When, the rider on the trail ahead of it in 0 of those ticks; a stay there
ended in a Wheel and Gore 110 times, in a shy 0 times, in the ride for the gate 0 times; of the 110 Wheel and
Gores begun, 0 began with the rider on the trail ahead (0.00 L along it from its middle at the median, 0.00 L
at the least) and the lane hit him in 0 of those; the lane hit the rider in 107 of all; SHIES: 7 (by the
loop's place: a rest 5, flick 2); after a shy at R3's place a Wheel and Gore came next 0 times (0 ticks after
the opening's end at the median, 0 at the most; its lane hit the rider 0 times), another shy 0 times, the
fight's end 0 times; the rider's hits by attack: Caltrop Spill 18, Cart Fishtail 1, Cut-in 75, Knife Flick 4,
Wheel and Gore 107, contact 142; while it stood open from a shy: hits by its body or a mark laid after it
shied 0, by a mark it laid before 9, by others 1
FOX TRAIL (LA1.3, LA1.6, LA1.7; 10 seeds a level; the real loop), the rider header who leaves the lane: 30
fights; the Fox got away at 30, was killed at 0, the fight did not end at 0; R3'S PLACE: the loop came to it
80 times and fled there 0 ticks waiting for R3's When, the rider on the trail ahead of it in 0 of those ticks;
a stay there ended in a Wheel and Gore 80 times, in a shy 0 times, in the ride for the gate 0 times; of the 80
Wheel and Gores begun, 1 began with the rider on the trail ahead (2.64 L along it from its middle at the
median, 2.64 L at the least) and the lane hit him in 0 of those; the lane hit the rider in 0 of all; SHIES:
105 (by the loop's place: a rest 14, cart 3, flick 88); after a shy at R3's place a Wheel and Gore came next 0
times (0 ticks after the opening's end at the median, 0 at the most; its lane hit the rider 0 times), another
shy 0 times, the fight's end 0 times; the rider's hits by attack: Caltrop Spill 2, Cart Fishtail 1, Cut-in 28,
Knife Flick 4, contact 92; while it stood open from a shy: hits by its body or a mark laid after it shied 0,
by a mark it laid before 1, by others 65
FOX TRAIL (LA1.3, LA1.6, LA1.7; 10 seeds a level; the real loop), the rider planter who leaves the lane: 30
fights; the Fox got away at 30, was killed at 0, the fight did not end at 0; R3'S PLACE: the loop came to it
109 times and fled there 0 ticks waiting for R3's When, the rider on the trail ahead of it in 0 of those
ticks; a stay there ended in a Wheel and Gore 109 times, in a shy 0 times, in the ride for the gate 0 times;
of the 109 Wheel and Gores begun, 2 began with the rider on the trail ahead (3.55 L along it from its middle
at the median, 3.32 L at the least) and the lane hit him in 0 of those; the lane hit the rider in 0 of all;
SHIES: 5 (by the loop's place: a rest 4, flick 1); after a shy at R3's place a Wheel and Gore came next 0
times (0 ticks after the opening's end at the median, 0 at the most; its lane hit the rider 0 times), another
shy 0 times, the fight's end 0 times; the rider's hits by attack: Caltrop Spill 10, Cart Fishtail 1, Cut-in
11, Knife Flick 3, contact 45; while it stood open from a shy: hits by its body or a mark laid after it shied
0, by a mark it laid before 5, by others 0
FOX TRAIL, R3's place by the numbers of the data: R3's When 4 L from its middle; the Head Off reaches 2.66 L
along the trail from its middle (its hurt radius 0.8 L, fox.headoff_range_L 1.5 L, the rider's body 0.36 L);
the trail of fox.path_preview_s is 4.80 L long; a rider planted 3.99 L ahead when it planted its feet
```

MEASURED on this rev (the lead's rule of 6:45 AM MT: no whole npm test by an agent while a trial runs; t29b
runs): `npx tsc --noEmit` exit 0; `node tools/plan-values.mjs --check` equal;
`npx vitest run tests/sim/boss` 95 files passed, 0 failed; 1,678 tests: 1,650 passed, 0 failed, 10 skipped,
18 todo (61 s, 6:56 AM MT); `npm run build` exit 0, dist 703 files. The whole `npm test`: NOT RUN on this rev
(the rule above); its last whole run is on cdcdefe6 (ROLES SOLIDS, below), and since then one test file is
new and one function of runner.ts is exported. Those runs were on the tree of 6c1e309e; main 5e88c7a7 was
merged after (be6274be: a planning record under research/, nothing of src, tests or tools), and on the
merged tree `npx tsc --noEmit` exit 0 and the three Runner files (fox-trail, runner-la1, runner) 67 passed,
2 todo.

## ROLES SOLIDS: a role's ground body asks the solid props and the walls of a map (Dec 3, 2026, 6:30 AM MT)

THE WHOLE RUN on cdcdefe6 (Dec 3, 2026, 6:29 to 6:39 AM MT), MEASURED: `npm test` exit 0 (plan-values
--check, tsc --noEmit, vitest: 400 files passed, 0 failed; 5,992 tests: 5,878 passed, 0 failed, 93 skipped,
21 todo); `npm run build` exit 0 (dist/ holds 703 files). The commit after it changes this file alone.

The lead's word of 6:11 AM MT (the ring measure's finding is a fault of the build and mine). The tree:
agent/boss-2 with main b636686e (T28) merged. DV17's names ride with it (below).

WHAT WAS WRONG, MEASURED on d725f5f7 (the ring measure's rides): the Runner's body lay over a solid prop in
32 of 90 Open Field fights and 17 of 70 Bridge fights, and its edge was beyond a map wall in 57 of 70 Bridge
fights and 64 of 80 Courtyard fights. No ground role asked a solid; no role knew a wall of a map.

WHAT IS BUILT (`src/sim/boss/role.ts`, the section "The solid props and a role's ground body"):
- `footingOf(state)`: the solids that stand (the contract's `solidsOf`), the walls of the map (contract 3,
  S3: `state.field.bounds`, the field's to write), the plan's feelers by name (`ground_enemy_feeler_ahead_L`,
  `ground_enemy_feeler_rays`).
- `roundSolids`: one stride among the props (ENEMIES-behaviours.md l.25, BALANCE-feel.md l.331): straight
  where nothing is felt, bit for bit the role's own stride; else along the edge of the solid felt first, on
  its nearer free side, the side kept until the goal opens; held inside the ring's wall and the map's; where
  a wall shuts that side it takes the other, once a solid.
- `rideToward`: a stride to a place, round the props; a place that lies in a prop or beyond a map's wall is
  reached at the nearest free place to it (`freeSpot`).
- `toSolid`: how far a travelling body goes before a solid or a map's wall stops it (ENEMIES-bosses.md l.154).
- `fleeStep` with a footing: the props are rounded; a wall of the map is a wall to it as the ring's is, and
  in the corner of two it rides on along the next, the same way round.
- `holdOnGround`: the net under a role's own move (inside the ring's wall and the map's).
THE ROLES: Runner (flight, the ride to its gate, the Gore's lane clipped with its travel time by share), the
Fox's trail (laid by the same reckoning, so the body follows it), Marksman (the rest's flight, the circling,
the Fall Back leap clipped at a prop or a wall in its share of the leap's time), Bombardier (flight, the walk
in), Warlord (the step back after a Reave, the run to the standard, the hanging back), and a beat's body
that comes to a place or comes up from under (`BeatHost.round`). The Skylord flies: it asks nothing.
Not one number of the game is typed; no rest and no attack pins the knight; no role shoves.

PICKS (5; `src/sim/boss/role.ts` 3, `runner.ts` 1, `marksman.ts` 1):
- role.ts `steer` (BALANCE-feel.md l.331 gives the feelers' length and count and no more): as the frame's own
  `wayRound` for a boss that walks. To undo: answer the straight way.
- role.ts `freeSpot` (the plan names no rule for a goal that lies in a solid; l.449 lets no body stand there):
  the nearest free place to it; a goal beyond a map's wall the same way.
- role.ts `toSolid` (ENEMIES-bosses.md l.154 names the front edge and no width of the body behind it): the
  lesser of the front edge's way and the body's own circle's way to the solid.
- runner.ts, the gate ride (l.542 "it steers round it along the wall" names no rule of the steering): round
  the block along the block's own edge, as every ground body does; not along the ring's wall, since a prop
  may stand `way_out_clear_L` from that wall, less than the boar is wide.
- marksman.ts, the Fall Back leap (l.338 names no word on a prop in the leap's way; l.154): the leap is a
  travelling body's and ends where its body meets a solid; it is no flight over the prop.

THE PROOF, `tests/sim/boss/role-solids.test.ts` (35 tests, MEASURED: 35 passed). The test lays its own props
(the data's medium radius, no nearer each other than `prop_min_gap_L`, one edge `way_out_clear_L` from the
ring's wall) and writes its own walls by the ring's measures (a way as wide as the ring's radius, a square
of that side). It asks: the bare stride bit for bit; round a prop and onto the place; a goal in a prop; the
inner side past a prop that stands `way_out_clear_L` from the wall; a flight with a prop on its way; the
three cases of a travelling body and a prop; the footing's walls; a travelling body at a wall; a goal beyond
a wall; a flight from a rider who comes straight at it on both walled grounds (through no wall, never
standing, never caught in a corner); each of Runner, Marksman and Bombardier, both forms, on the three
grounds, chased tick by tick through its loops (over no prop, inside the ring, through no wall, the bag
JSON-safe); the Warlord's hanging back with a prop at its back and its step back onto a prop, both forms.
CHECKED BY BREAKING IT (MEASURED, each undone at once): with the footing's solids emptied 26 of the 35 fail
(both of the Warlord's among them); with its walls taken away 13 fail.
NOT PROVEN BY A TEST OF ITS OWN: the Warlord's run to its standard round a prop (the same call as its step
back); a beat's body that comes or comes up round a prop (`BeatHost.round`); the Marksman and the Bombardier
on the walled way do not reach its walls in two loops (the walled square proves them).

THE RIDES READ AGAIN, MEASURED (`RUNNER_RING=all npx vitest run tests/sim/boss/runner-ring.test.ts -t
"ridden to their end"`, 1 passed, 33 s; 10 seeds a level, 240 fights, the real loop):
| | Open Field (90) | Bridge (70) | Courtyard (80) |
| --- | --- | --- | --- |
| got away | 90 | 70 | 80 |
| fights with its body over a solid prop | 0 (was 32) | 0 (was 17) | 0 (was 0) |
| fights with its edge beyond a map wall | none stands | 0 (was 57) | 0 (was 64) |
| top gate / bottom gate | 59 / 31 | 32 / 38 | 18 / 60 |
| ride to the gate, ticks, median / most | 161 / 219 | 111 / 225 | 109 / 202 |
STATED, not the field's own: the field of this tree (main b636686e) writes no `state.field.bounds`; B's
INSIDE 2 (a153a52c, listed for t29) does. The measure wrote the walls into the state itself in all 150
walled fights, from the field's own `wallsOf`, so the three lower rows of the walled columns are read as
they will be when the field writes them. On main as it stands the roles know no wall and the old numbers
hold. Both rides now assert it: no tick over a prop, and no tick beyond a wall where the state holds walls.
A GATE BEYOND A WALL (the lead's Q2, with the manager). CORRECTED Dec 3, 2026, 7:16 AM MT (see WALL SHOTS
above): this line said "on a Bridge the ring is wider than the way, so both gates lie beyond the parapets".
That was WRONG: the Runner's ring is 18.8 L at its outer edge and the Bridge 22 L (BALANCE-feel.md l.306;
the fixture's ring has r 9, `bridge_width_L` 22, MEASURED). A gate lay beyond a parapet in these rides only
because the ring was locked across the wall (no slide off a map's wall held it, and the test's walled way
is narrower than a Bridge). As built the Runner rides to the nearest place inside the wall to its gate
and is through there (the same rule as a gate a prop stands on): 70 of 70 got away so. Whether a Bridge's
gates go left and right changes only where the gate is; the ride is the same.

DV17's NAMES (main holds d30a6ea3): `marksman.ts` and `bombardier.ts` read the cards' counts and lengths by
`kitNumber` and `marksman.fan.angle_deg` by name; the reading off a card's words (`cardCount`, `cardWords`,
`cardMeasure`, `cardNote`) is gone from both. `npx vitest run tests/sim/boss`, MEASURED: 94 files passed;
1,674 tests: 1,646 passed, 0 failed, 10 skipped, 18 todo (J's files among them since the merge).

NOT DONE: a shot at a map's wall (ENEMIES-behaviours.md l.246, "An enemy's shot ends at the first wall"): the
Marksman's bolts and the Runner's knives are clipped at the ring's wall only. The lingering ground's shared
clock (DV18, `lingering_ground_every_s`, not on main). The Fox's trail riders (owed). M9's line for my
marks (the rows are the mapper's to lay). The Bombardier's way of running (with the manager).

## RUNNER RING: the Runner's ring at its lock, measured (addendum 007, rule 8; Dec 3, 2026, 5:46 AM MT)

THE WHOLE RUN on b2737098 (Dec 3, 2026, 5:55 AM MT), MEASURED: `npm test` exit 0 (plan-values --check, tsc
--noEmit, vitest: 352 files passed; 4,867 tests: 4,766 passed, 0 failed, 91 skipped, 10 todo); `npm run
build` exit 0 (dist/ holds 703 files). The commit after it changes this file alone.

The lead's word of 5:33 AM MT (the mapper's O107). One new file, `tests/sim/boss/runner-ring.test.ts`; no
file of the rules is touched. The tree: agent/boss-2 with main 5228ca74 merged (859fada6). The ring's law is
J's (`lockSpot`, `ringSpot` of src/sim/boss/index.ts), called at the Runner's radius by the frame as for every
role; the fields are B's. Every number below is MEASURED by
`RUNNER_RING=all npx vitest run tests/sim/boss/runner-ring.test.ts` (3 passed, 60 s; the lines it prints
begin RUNNER RING). In the suite the same file rides a small share (4 locks and 1 fight a level, a coarse
lattice; 3 passed, 7 s).

The levels: the 24 of the data that hold a Runner's fight. By the plan's table of map shapes
(GAME-PLAN-systems.md l.437 to l.449) 9 are Open Fields (LA1.7 to LA8.7 and LA4.2), 8 Walled Courtyards
(LA1.3, LA1.6, LA2.3, LA3.3, LA5.3 to LA8.3) and 7 Bridges (LA2.5 to LA8.5).

THE TEST'S HAND: a ride begins one tick before the Runner's mark on the wave clock, the fights before it
written down as done; the rider is put on the field by the seed (within 40 L of the start on an open way,
anywhere inside the walls on a walled one) and rides the warning as the bed's AwayRider does. His places are
the measure's own, not a player's. The sweep rides nothing: a knight's place every 2 L over 100 L by 100 L
on an open way and every 0.5 L across a walled one, seed 1 a level, places inside a prop left out.
The plan names no width of a gate. A gate is measured by the Runner's own body (0.60 L of radius as it stands
in its ring): "behind a gate" is a prop nearer than that to the middle line of the way out, from the wall to
one body beyond the outer edge; "before a gate" is a prop nearer than that to the straight line from the
ring's middle to the gate.

| | Open Field, locks | Open Field, sweep | Bridge, locks | Bridge, sweep | Courtyard, locks | Courtyard, sweep |
|---|---|---|---|---|---|---|
| locks or places | 450 | 22,581 | 350 | 15,094 | 400 | 40,328 |
| the ring slides off a prop | 295 (65.6%) | 15,860 (70.2%) | 129 (36.9%) | 5,186 (34.4%) | 0 | 0 |
| the slide: median, nine in ten, farthest (L) | 0.92, 1.76, 2.85 | 0.96, 1.88, 3.51 | 0.67, 1.64, 2.02 | 0.76, 1.48, 2.68 | none | none |
| a pocket is left (no spot free of pockets) | 0 | 0 | 0 | 0 | 0 | 0 |
| the wall crosses a prop | 0 | 0 | 0 | 0 | 0 | 0 |
| a prop stands whole inside (the most) | 391 (86.9%; 3) | 22,299 (98.8%; 4) | 199 (56.9%; 2) | 9,376 (62.1%; 2) | 0 | 0 |
| a prop behind a gate (behind both) | 61 (13.6%; 3) | 3,154 (14.0%; 133) | 15 (4.3%; 0) | 555 (3.7%; 0) | 0 | 0 |
| a prop before a gate (before both) | 125 (27.8%; 32) | 7,776 (34.4%; 1,702) | 53 (15.1%; 9) | 2,234 (14.8%; 118) | 0 | 0 |
| a prop behind or before a gate | 146 (32.4%) | 8,898 (39.4%) | 62 (17.7%) | 2,543 (16.8%) | 0 | 0 |
| the outer edge passes a map wall | no wall | no wall | 299 (85.4%) | 13,116 (86.9%) | 296 (74.0%) | 31,080 (77.1%) |
| by how far: median, most (L) | | | 5.26, 9.56 | 4.46, 9.92 | 6.61, 9.04 | 5.26, 9.04 |
| a gate lies beyond the map wall | | | 294 (84.0%) | 12,592 (83.4%) | 200 (50.0%) | 19,880 (49.3%) |
| ground between a gate and the wall it faces: least, median, most (L) | | | -9.16, 2.00, 13.16 | -9.52, 2.00, 13.52 | -8.64, 9.06, 26.64 | -8.64, 9.14, 26.64 |

At 1,200 of 1,200 ridden locks `ringSpot`, asked at the knight's place of the lock's tick, gives the locked
ring's own spot: the sweep measures the law the locks obey. Wherever a ring slid the knight stood
boss_arena_slide_keep_inside_L or more inside its wall (asserted on every lock and every place).

THE RIDES, the fight ridden on to its end (10 seeds a level, 240 fights; the rider keeps as far from the
Runner as the ring lets him, never catches it, and no card of its kit is ever in reach: the bag's phases are
start, run, gate):

| | Open Field | Bridge | Courtyard |
|---|---|---|---|
| fights | 90 | 70 | 80 |
| the Runner got away, was killed, the fight did not end | 90, 0, 0 | 70, 0, 0 | 80, 0, 0 |
| it took the top gate, the bottom gate | 58, 32 | 61, 9 | 78, 2 |
| its ride to the gate, ticks: median, most | 149, 149 | 149, 149 | 149, 263 |
| the gate it took had a prop behind it, a prop before it | 8, 17 (19 fights) | 0, 6 | 0, 0 |
| those rides to the gate, ticks: median, most | 149, 149 | 149, 149 | none |
| its body lay over a solid prop | 32 fights (35.6%) | 17 (24.3%) | 0 |
| for how long, ticks: median, most; how deep at the most | 26, 67; 1.10 L | 29, 88; 1.17 L | none |
| its body's edge was beyond a map wall (the most) | no wall | 57 fights (81.4%; 7.29 L) | 64 (80.0%; 7.65 L) |

WHAT THE NUMBERS SAY, each a reading of the table and no more:

- Rules 2 to 4 hold for the Runner's ring as J built them: no lock and no place of the lattice leaves a
  pocket or a prop in the wall, and the farthest slide (3.51 L) is half the reach (7 L, the radius less the
  2 L).
- A prop stands at a gate, behind it or before it, at about a third of the Open Field's locks and a sixth of
  the Bridge's. Behind both gates at once: 3 of 450 locks, 133 of 22,581 places.
- THE RUNNER RIDES THROUGH THE PROPS. MINE, NOT DONE: runner.ts moves its body by its own step and asks no
  solid. Its body lay over a prop in 35.6% of the Open Field's fights, up to 1.10 L deep of its 1.20 L, and
  a prop at its gate costs it no tick (149 with and without). The header of runner.ts said a ring holds no
  prop ("what could stand there is a barrier another module laid; none is laid in a Runner's ring today"):
  that was wrong, a prop stands whole inside most of its rings. l.542 ("If its way to the gate is blocked by
  a solid block, it steers round it along the wall") and GAME-PLAN-systems.md l.449 (the props "stop bodies
  (the knight, ground enemies, bosses)") are not built for the Runner, and by the same cause for no ground
  role of mine (the Warlord, the Marksman, the Bombardier: STATED from their code, they ask no solid either;
  not measured). It is my next rev.
- One width. way_out_clear_L (1.16 L) is the least gap rule 2 leaves between the wall and a prop inside. The
  Runner's body is 1.20 L across. A Runner that runs "curving along the inside of the ring wall" (l.541)
  cannot pass such a slot without 0.04 L of overlap. STATED as arithmetic of the two named numbers. (An
  earlier draft of this line cited a first small ride of the measure; no log of that ride was kept, so it
  is struck: UNKNOWN.)
- The walled maps, as built today. `lockSpot` slides a ring off props only (J's OWED: addendum 007 rule 5
  waits for the contract's walls; `state.field.bounds` is absent on LA1.3 and LA2.5 on this tree, MEASURED).
  So the Runner's ring passes a map wall at three locks in four, a gate lies beyond the wall at half of the
  Courtyard's locks and five in six of the Bridge's, and the Runner, which no map wall holds, runs up to
  7.65 L beyond it.
- The Bridge by the plan's numbers (arithmetic, not measured): bridge_width_L is 22 L and the Runner's ring
  is 18.8 L at its outer edge, so a ring that lies whole on the Bridge has its centre within 1.6 L of the
  middle line. The Bridge's walls are its top and its bottom (`wallsOf`: no wall along x), and so are the
  Runner's gates (LR277). So on a Bridge BOTH gates face a map wall at every lock, with 0.4 to 3.6 L from
  the gate to the wall (0 to 3.2 L of ground beyond the band), and a knight nearer than 2.4 L to a parapet
  has no spot that keeps him 2 L inside (rule 5's case). On the Courtyard (36 L) a whole ring has its centre
  within 8.6 L of the middle each way: the nearer gate has 0.4 to 9 L to its wall.
- The Courtyard holds no solid prop today (0 of 40,328 places): its eight pillars are owed (the field's
  maps.ts: their places are in no setting). The Courtyard's columns above say nothing of pillars.

THE LINE FOR THE MANAGER (addendum 007, rule 8): on the 9 Open Field levels that hold a Runner, 450 ridden
locks and 22,581 places, its ring slides off a prop at 66% and 70% (median 0.92 and 0.96 L, farthest 2.85 and
3.51 L of a 7 L reach), never leaves a pocket or a prop in its wall, keeps a prop whole inside at 87% and
99%, and has a prop behind a gate at 14% (behind both at 0.7% and 0.6%) and before a gate at 28% and 34%; on
the Bridge and the Courtyard no slide off a map wall is built, so the ring passes a wall at 85% and 74% of
locks, and by the plan's own numbers both gates of a ring that fits a Bridge face its walls 0.4 to 3.6 L off
at every lock.

QUESTIONS for the manager's rule, each with my pick:

- May a gate face a prop? PICK: yes, with no second slide. Behind a gate: the Runner is gone on the tick it
  stands in its gate (l.543 "it rides through the gate and is gone"; the frame takes the body out there), so
  a prop behind the gate stops nothing; the scene fades it in the gate. Before a gate: l.542's own words
  answer it, the Runner steers round along the wall; that is my rev to build, not a law of the ring. A slide
  that also kept both gates clear is not measured here.
- May a gate face a map wall? On the Bridge it must, whatever slides (above). PICK: the gates stay at the
  top and the bottom (LR277) and the Runner leaves the game in its gate, as on an Open Field; the choice
  that would not face a wall, gates at the left and the right on a Bridge, is the manager's to make and
  breaks LR277's word.

The Fox's trail, owed here, is measured: FOX TRAIL, at the top.

## ROLES C3 r2: the bag's card, the Runner's gates and bar, the hazards' words (Dec 3, 2026, 5:21 AM MT)

On BOMBARDIER 2 7258ba74 (main 4d7e88cd). The lead's word of 5:17 AM MT: one rev. Built in a scratch tree
beside the whole run of 397a4299 and applied here as one patch; `LoopOwn.card` built here.

What it holds:
- `LoopOwn.card` (J's ask of 5:16 AM MT, for `Enemy.act` of a role's body, R19; the manager's rule
  BUILD-24 point 1 as the lead's mail of 5:17 AM MT gives it): role.ts `sayCard(fight, key, cards)`. The bag
  says the code of the kit card its attack plays while a tell, a strike or a recovery of it runs, '' in
  every other phase (a wind-up with no mark, a run, a perch, a flight, a rest, an opening, a signature's
  beat or stand). Each role hands its attack words: Skylord swoop S1, drop S2, call S3, cross S4; Warlord
  call W1, roar W2, reave W3, muster W4; Runner caltrop R1, flick R2, gore R3, cart R4; Marksman fan M1,
  burst M2, fallback M3, wall M4; Bombardier lob Bo1, roll Bo2, ring Bo3, barrel Bo4. Written after every
  call of the role (`stamped`: begin, move, rest, hit, died), so the frame reads it the same tick.
- The hazards' words (CONTRACT 3 H6, H8): role.ts `stampHazards(state, codes)`. Every hazard of owner
  'boss' that says no `tellAt` gets the tick it was laid; one that says no `card` gets the code of the kit
  card whose name its `attack` is (a signature's hazard is no kit card and gets none). A maker that wrote
  its own words keeps them.
- The Cross Swoop's second lane on `Hazard.mark` (H7; ENEMIES-bosses.md l.465): `mark` = kind 'stampede',
  the lane's shape, `from` the lock, `preview` true until its fill starts at the first dive's end, when
  the role clears the key (the contract's own rule of the key); `tellAt` is that tick from the lock on.
  The bag's `mark_state` stays beside it.
- The Runner on the fight's fields (runner.ts `sayFight`, after the body's step in `move`):
  `fight.ring.gates`, two gates (`runnerGates(open)`: the top one, y least, and the bottom one), both
  barred until the one it rides for unbars; `fight.escapeLeft`, the ticks left of `runner.escape_s` by the
  role's own clock (`lived`), never under 0. `bossEscaped` stays the frame's, from the bag's `escaped`.

Tests: new tests/sim/boss/stamp.test.ts (11: a role a test for the hazards' words and for the bag's card,
and one of a hazard that plays no kit card); runner.test.ts 2 todos made real (the gates, the bar);
skylord.test.ts asserts the preview's `mark` and `tellAt` through the Cross Swoop.

Checked against the askers' files (MEASURED 5:19 AM MT, a scratch on origin/trial/t27 750dc773, read and
never merged, with this rev's files and SIGNS A 62d81f90's six files laid over): tsc 0;
`npx vitest run tests/sim/boss`: 91 files passed; 1,574 tests: 1,535 passed, 10 skipped, 29 todo, 0 failed.

NOT DONE: `Hazard.group` and `again: { every }` on lingering ground (no name of the data for l.157 "once a
second"; asked of the data agent for DV18); `Hazard.mark` for the lanes whose hurting band travels (the
Swoop, the Fuse Roll, the cart); the Runner steering round a block (todo); the Marksman and the Bombardier
on DV17's kitNumber names (not on main).

MEASURED: tsc 0; `npx vitest run tests/sim/boss` (5:18 AM MT): 67 files passed; 989 tests: 972 passed,
10 skipped, 7 todo, 0 failed; mathcheck the same bits. On 31db0ca6 (5:20 to 5:29 AM MT) `npm test` EXIT 0: 351 files passed; 4,864 tests:
4,763 passed, 91 skipped, 10 todo, 0 failed. `npm run build` EXIT 0: dist/ 703 files, 0 paths not
relative, 0 outside addresses. The commit after it moves this file alone.

## BOMBARDIER 2: its test on a tree with DV17's names and on one without (Dec 3, 2026, 5:13 AM MT)

The lead's mail of 5:03 AM MT: trial/t27 (750dc773) red on tests/sim/boss/bombardier.test.ts, 2 failed.

CAUSE (MEASURED, in a scratch of 397a4299 with DV17 d30a6ea3 laid over by `git merge --no-commit`, never
pushed; the two failures reproduced there, 2 failed, 27 passed, 3 todo). The lead's reading holds. DV17
names `bombardier.keep_from_L`, `keep_to_L`, `flee_within_L` and `self_blast_stun_s`; bombardier.ts reads
them `namedOrNull`, so the ride of its rests and the stun turn on with the names. The two tests parked the
rider in the ring's middle and hoped the Bombardier stood by the wall, where the frame lays it. With the
ride on it walks in to the band's far end from him (4 L), sets the Great Barrel 4 L from the middle with
1.4 L of ground between it and the wall, runs from where the rider stood: 1.4 L out, then along the wall,
and stands 3.92 L from the spot at the burst of a first loop (3.45 L on the loops after), inside the
ring's reach of its hurt circle (3.5 + 0.8). Caught, it took the share and stood stunned, open: a `beat`
of 90 ticks where the test asked the strike, and open outside its opening.

THE MEND is the test's alone; src/sim is not moved by this commit.
- `fixture(strong, seams, hand)`: the kit of a test's fixture holds the lengths of the ride and the
  seconds of the stun the test hands it, and none where it hands none (`STILL`), whatever the data names;
  `'data'` leaves the kit as the data made it (the kit test reads that one). The kit is the fixture's own
  (bombardierKit keeps one a data; every fixture builds its data). No check is taken away: the two tests
  ask what they asked, under conditions they set.
- `riding()`: the ride on, by the data's lengths where it names them and by the test's own stand-ins
  where it names none, so the tests of the ride run on both trees.
- The three todos are tests now, and three more beside them (35 tests in the file, none todo):
  the stun with no signature (open for the kit's seconds in the place of what is left of the attack and
  of the rest after it; the seconds are the data's where named); no seconds, no stun (the share alone);
  farther than the band's far end it walks in at Walk in its rests, no nearer than that end, stands there
  a loop more, and walks in no other phase; nearer than the near end and outside the nearer length it backs
  off at Walk, straight from the rider, no farther than that end; inside the nearer length it flees at
  Run and past it backs off at Walk, and no phase but a rest moves it; a rider at its heels drives it to
  the wall and along it, inside the ring always.

MEASURED, 5:11 AM MT:
- On the tip's tree (main 4d7e88cd, no DV17): tsc 0; `npx vitest run tests/sim/boss`: 66 files passed;
  977 tests: 959 passed, 10 skipped, 8 todo, 0 failed.
- In the scratch (397a4299 + DV17 d30a6ea3 + this file): tsc 0; the same run: 66 files passed; 977 tests:
  959 passed, 10 skipped, 8 todo, 0 failed.
- The whole `npm test` and `npm run build` ran on the parent 397a4299 (5:01 AM MT): 350 files passed;
  4,849 tests: 4,744 passed, 91 skipped, 14 todo, 0 failed; build EXIT 0, dist/ 703 files. Not run again
  on this rev (a test file alone moved; the lead's word: no whole test).

THE LINE OF TRUTH (MEASURED in the same scratch, with DV17's names, the stronger Bombardier, 12 loops a
rider; the rider is put where the test says each tick, the way-out check is the fixture's own; "caught" is
the role's measure, the ring's reach of its hurt circle on the tick of the burst):

| Rider | Great Barrels set | Caught by its own barrel |
| --- | --- | --- |
| (a) stands still, in the ring's middle | 12 | 12 |
| (b) circles the Bombardier at 3.5 L, at the ride speed | 12 | 1 |
| (b') circles the ring's middle at 3.5 L, at the ride speed | 12 | 8 |
| (c) at the ring's wall, across from where it starts | 12 | 0 |
| (c') at the ring's wall, a quarter round from where it starts | 12 | 0 |

So it is caught where the card has it run clear ("then it runs away at Run", l.406; "if possible keep the
Bombardier inside it", l.410, is the rider's doing, and a rider who stands still does nothing). No number
is tuned. The cause is not a number of the data but my pick of the way it runs (bombardier.ts `act`:
"away from where the rider stood when the barrel was set, by the fleeing stride, so along the ring wall
where the wall is in its way"): keeping 3 to 4 L from a rider near the middle of a ring of radius 6 puts
it 1.4 to 2.4 L from the wall, the rider's side is the open side, and the pick runs it into the wall. A
run of 1.6 s at Run is 5.12 L; clear asks 4.3 L from the spot; along the wall near the spot it gets 3.45.
QUESTION for the manager, with my pick: it runs straight from the barrel by the way that is open the
longest (of the ways across the ring from the spot, the one whose straight run to the wall is longest;
from a spot near the wall that is toward and past the middle), and the rider "keeps it inside" by
standing in that way (it does not run through him) or by slowing it. Not built: the pick of 1ea6a8e that
the lead read stands until the ruling.

Seam commits: 6ee02593 and the five before it (SEAMS r2, r3) are in this rev, with SKYLORD r4 (754ca600),
r5 (b8a5caf8), the merge of main 4d7e88cd (ed2b691d) and ROLES C3 r1 (397a4299). Paths of mine that moved
since BOMBARDIER 1ea6a8e2: src/sim/boss/{beat,bombardier,marksman,role,runner,skylord,warlord}.ts;
tests/sim/boss/{beat,bombardier,runner,warlord}.test.ts, skylord-{log,roll,solid}.test.ts; this file.
bombardier.ts since 1ea6a8e2 moved by 9 lines, the beat seams' hooks alone (a beat's helpers `at`, and
`plain` for `elsePlain`): no rule of its loop, its ride or its blasts.

## ROLES C3 r1: the roles on CONTRACT 3 and DV16 (main 4d7e88cd, T26; Dec 3, 2026, 4:52 AM MT)

Holds main 4d7e88cd (merge ed2b691d). Built ahead of the landing in a scratch tree on origin/trial/t26, which
was read and never merged or pushed; applied here as one patch after the merge of main.

What it holds:
- kitNumber (DV16). Every length, count and angle the three roles read off a card's words is read by its
  name now: Skylord `S1 Recovery.inside_L`, `S1 Strike.leading_L`, `S2 Strike.across_L`, `S3 Strike.count`;
  Warlord `W1 Tell.count`, `W1 Strike.count`, `W1 Tell.clear_L`, `W3 Tell.cone_deg`, `W3 Recovery.back_L`,
  `W4 Tell.step_L`; Runner `R1 Tell.count`, `R2 Tell.count`, `R2 Tell.fan_deg`, `R4 Tell.cone_deg`.
  One pick is gone with it (the Swoop's leading depth read as the lane's width: the data names it).
  The tests keep their own reading of the card's words (measureOf, countOf, lengthOf): two readings that
  must agree. The Marksman's and the Bombardier's names are DV17's (not on this main): they still read the
  card's words (cardCount, cardWords), and three tests of the Bombardier stay todo.
- The Warlord's guards on the contract's words (warlord.ts `writeGuards`, after `sendGuards` in `move` and
  `rest`, and with `off` in `died`): `Enemy.holdAttackUntil` on each guard to the latest of the role's hold
  (`guardsHeldUntil`), its pause and its grace, taken off when none is ahead; `Enemy.takenMult` =
  1 - `warlord.banner_guard_share` on a guard inside `warlord.banner_radius_L` of a planted, standing banner
  (not in the opening, not a guard of `noGlow`), taken off otherwise. beat.ts `call()` writes
  `holdAttackUntil` on a graced helper. The Warlord's own hang-back by `warlord.keep_L` is live.
- The Skylord's block as a solid (skylord.ts `raiseBlock`, `keepBlocks`, `holdBlock`; `Block.solid`): a
  barrier of the field (`field.raise`) from the tick it lies to its `until`, owner 'boss', the body's id,
  `passUntilClear` true (kit/addenda/008: who it lands on passes it until clear; no role shoves), no
  `stopsShots`; round, or the long block's capsule (SolidShape's middle and half vector, the bag's own
  habit). Taken off (`field.lower`) where a signature shatters or takes it and when it crumbles. A block a
  lane ends at is laid again to the dive's end at the lock; the block's own `until` stands. A rolling drum
  is a solid from its halt. New tests/sim/boss/skylord-solid.test.ts (5 tests).

Tests turned from todo to real: warlord.test.ts 3 (the hang-back, the banner's share, the hold in tells);
beat.test.ts the glow's and the hold's assertions. Still todo, with why: a hasted guard's speed step and a
guard's keep-off and turn (no word of the contract by which a boss lays them; asked for CONTRACT 4); the
Runner's gate, escape and steering round a block (next rev: `ring.gates`, `escapeLeft`, `bossEscaped` are
J's frame's and the role's between them, to be agreed with J); lingering ground's shared clock.

NOT in this rev: `Enemy.pose`, `facing`, `act` on a boss's body (J POSE is J's, R19); the Runner on
`ring.gates` and `escapeLeft`; the Marksman and the Bombardier on DV17's names.

MEASURED on 397a4299 (4:51 to 5:01 AM MT): `npm test` EXIT 0: 350 files passed; 4,849 tests: 4,744 passed,
91 skipped, 14 todo, 0 failed. `npm run build` EXIT 0: dist/ 703 files, 0 paths not relative, 0 outside
addresses. Not mailed alone: BOMBARDIER 2 (above) carried it.

## SKYLORD r5: the land's long block (the Hollowmoon Owl's S2 log; Dec 3, 2026, 4:44 AM MT)

Plan: ENEMIES-bosses.md l.716 "Hollowmoon Owl S2 block 2 L long (`owl.drop.obstacle_length_L` = 2.0)";
LA2-blackwood-weald.md l.108 "`owl.drop.obstacle_length_L` = 2.0; kit life and width stay", "Landing ring
FX6-6 and footprint preview; solid footprint after blast".

What it holds (src/sim/boss/skylord.ts, tests/sim/boss/skylord-log.test.ts, 7 tests):
- kit `drop.logL: number | null`: the land's Skylord card's setting that ends `.drop.obstacle_length_L`, read
  through `bossCards` as the roll is; null in every other land (the block is round, as before).
- `Block` may say `hx`, `hy` (from its middle to the middle of one round end). Exported for the signatures and
  for whoever makes the block a solid: `blockShape(block)` (circle or capsule) and `blockDist(block, place)`.
- The tell: the ground the block will cover stands in the Landing ring's own bag as `footprint` (a Shape), for
  the scene. It is no hazard of its own and is not handed to the way-out check: what hurts is the ring.
- The block lies as told, for the kit's life, with the kit's width. The bag says `lay` (how the block of the
  drop under way lies; null: round).
- A hit on "the block that body stands in" (the `struck` seam) reads the long block's ground.
- A rolling drum (r4) stops at a long block's sides and round ends too (no land has both today; the three
  tests of it put a long block into the bag of a land whose drum rolls).

PICKS (2, both in skylord.ts):
- LA2-blackwood-weald.md l.108 names a length and a width and no corners: round ends, half the width in
  radius, the whole length from end to end the land's (the contract's shapes hold no box).
- LA2-blackwood-weald.md l.108 "owl levels log ... feet pull bark to breast" names no way the log lies: across
  the way the Skylord flies to above the rider at the lock.

WAITS: the block as a solid (CONTRACT 3's field call), as every block. The LA1 signature's cut of a lane at a
block (skylord-la1.ts) reads a block as round: LA1 has no long block, so nothing of it is wrong today; it
reads `blockShape` when a land has both.

MEASURED at this rev (4:43 AM MT): tsc exit 0; `npx vitest run tests/sim/boss`: 31 files passed; 509 tests:
483 passed, 10 skipped, 16 todo, 0 failed; mathcheck same bits. The whole `npm test` and the build were NOT
run on it (the lead's word of 4:17 AM MT: none while the trial runs).

## SKYLORD r4: the land's block that rolls on (the Great Roc's S2; Dec 3, 2026, 4:37 AM MT)

By the lead's word to SIGNS A (4:25 AM MT, LA4 (b); passed to me by SIGNS A at 4:27): the Great Roc's
rolling column drum is the role's, not a signature's. Files: `src/sim/boss/skylord.ts`, new
`tests/sim/boss/skylord-roll.test.ts` (7 tests). Holds main 1f6cef35 (T23).

- The kit by the land's card: `drop.roll { class, lenL, s, wideL }` where the land's Skylord card (the
  data's `bossCards`) names settings that end in `.roll_len_L`, `.roll_s`, `.roll_width_L`; null in every
  other land. No body's name and no land's number is typed. Class `Hit` (LA4-scorched-wastes.md l.123).
- Tell (l.123 "both filling 1.0 s"; l.131 "never rolls ... without showing its full ... lane"): the ring and,
  with it, a capsule lane as wide as `roll_width_L` from the ring's middle along the way of the flight to
  where the drum halts. One way-out check on both; with none it rests (l.145).
- Strike: the block lands Heavy for the card's strike; then the drum rolls on its own clock (a held tick
  too) while the Skylord flies to the wall: the lane's hazard is live, its shape the drum's way in the
  tick. At the roll's end it halts: the kit's block, `skylord.block_life_s` from there; `landed` is asked
  then. The flight's time is the kit's: the roll adds nothing to the loop.
- Stops (l.128 "stopping cleanly at 3.0 L or at the first solid pillar or wall"): the ring wall and the
  Skylord's own fallen blocks that still lie when the block lands.
- A Rise again: in the tell the lane goes with the ring; in the roll the drum halts where it is, a block.
- Bag: `roll { hazard, x0, y0, x1, y1, from, until } | null`.

PICKS (4, all in `skylord.ts`):
1. l.123 "3.0 L long in flight direction" names no flight: the way it flies to above the rider, from where
   it is at the lock to the locked spot; the lane runs from the ring's middle, where the drum lands
   (ENEMIES-bosses.md l.750 "rolls 3 L after landing").
2. l.128 names the stop and no measure of it: the drum halts where its rim, half the kit's block across,
   touches the wall or a fallen block; a drum that lands touching one does not roll (no lane is told).
3. l.123 "over 0.6 s" is the whole lane's time: a drum stopped short rolls at the same pace, for the lesser
   time; one tick at least.
4. l.131 "its full 3.0 L Charge lane" beside l.128's stop: the lane told is the way the drum will roll, cut
   where it will stop (the mark never shows ground the drum does not reach).

WAITS: the drum and the blocks as solids (the field's solids of CONTRACT 3, when it is on main); a solid
pillar that is not a block of the Skylord's own (Addendum 007: a ring locks clear of solid props, so none
stands in it today). The Owl's 2 L log (`owl.drop.obstacle_length_L`, LA2-blackwood-weald.md l.108) is the
same kind of thing (the land's own S2); BUILT since, see SKYLORD r5 above. At this rev it was NOT BUILT: a block is a circle in the bag; my pick is to
build it with the solids.

MEASURED (Dec 3, 2026, 4:37 AM MT): `npx tsc --noEmit` exit 0; `npx vitest run tests/sim/boss`: 30 files passed; 502
tests: 476 passed, 10 skipped, 16 todo, 0 failed. With SIGNS A's 24 added boss files copied in and removed
(their skylord-la4 with it): tsc 0; 12 files, 249 passed, 17 todo. mathcheck: same bits. Whole `npm test`
and `npm run build`: NOT RUN on this rev.

## SEAMS r3: `Beat.again`, `BeatMark.afterS` (SIGNS A's ask of 4:36 AM MT; Dec 3, 2026, 4:32 AM MT)

Files: `src/sim/boss/beat.ts`, `tests/sim/boss/beat.test.ts`. Holds main 1f6cef35 (T23).

- `Beat.again` (LA4-scorched-wastes.md l.186, l.187, l.192): on a beat played `instead`, at its own end
  (its recovery's last tick; not where a BeatEnd or a hit ended it) the same joint is asked once more, the
  beat the joint's `last`. What is laid there is laid `instead`, whatever it says of itself. With no beat
  there (or one with no way out and no `elsePlain`) the loop is taken up as after any beat played `instead`.
  On a beat played before an attack the word does nothing (its joint is asked again anyway). Bag:
  `inter.again`.
- `BeatMark.afterS` (l.187 "1.0 s fill before breach"): the danger mark is a hazard from that long after
  the beat's first tick, in its tell to the beat's tell's end, live and spent with the others. Its shape is
  the one given on the first tick. Until it locks it stands in the bag (`inter.later`); a beat ended before
  that lays none of it. It locks no later than the tick before the tell's end.
- PICK 1 (LR29; LA4-scorched-wastes.md l.187 shows the ring for its fill only): the way-out check of a beat
  with a mark that locks later runs on the first tick, on every danger mark, with the time of the SHORTEST
  fill among them (in whole ticks), not the whole tell. A beat whose late ring cannot be left in its fill
  is not played.
- PICK 2 (ENEMIES-bosses.md l.146 lengthens every tell of a first loop): `afterS` counts from the beat's
  first tick, so a first loop's extra lengthens the fill, not the time before it. For a beat `under`, the
  body is under for the whole tell, the extra with it: said to SIGNS A (`goldthief.unreachable_max_s`).

MEASURED (Dec 3, 2026, 4:32 AM MT): `npx tsc --noEmit` exit 0; `npx vitest run tests/sim/boss`: 29 files passed; 495
tests: 469 passed, 10 skipped, 16 todo, 0 failed. With SIGNS A's added boss files (origin/agent/signs-a, 24
files) copied in and removed: tsc 0; 12 files, 249 passed, 17 todo. With SIGNS B's (19 files): tsc 0; 9
files, 261 passed, 18 todo. Whole `npm test` and `npm run build`: NOT RUN on this rev (the lead's word of
4:17 AM MT: none while the trial runs).

## SEAMS r2: the asks of SIGNS A (LA3, LA4, LA5), SIGNS B (land 8) and J (Dec 3, 2026, 4:19 AM MT)

Revs: cd68579d, a0503367, 66288fa0 and this section's commit. They hold main 1f6cef35 (T23). Files:
`src/sim/boss/beat.ts`, `role.ts`, `runner.ts`, `warlord.ts`, `skylord.ts`, `marksman.ts`, `bombardier.ts`,
`tests/sim/boss/beat.test.ts`, `runner.test.ts`.

### What it holds, a line a seam (the asker, the card's line)

- Runner `landing`, `laid` (SIGNS A; LA3-blighted-mire.md l.169 to l.171): asked at R3's lock after the
  lane's own way-out passed; the ring is a hazard told from the lock, live at the charge's arrival for
  `lifeS`, spent by its first hit. Bag `landing`.
- Caltrop rings across the ring's wall (SIGNS A; HIS RULING, the manager's mail BUILD-22, Dec 3, 2026,
  3:39 AM MT, C.6): a ring is laid while any of it lies inside the wall; danger rings and `spill` rings alike.
- Warlord `Beat.guardsTo` (SIGNS A; LA3 l.141, l.145): the place in the bag, the guards' hold tick for tick.
- Warlord `clapper`, `rung` (SIGNS A; LA3 l.141, l.142): a part named `CLAPPER`, the body handed in by the
  seam (`radiusL`), as the lead's word of 2:30 AM MT has it until the manager names its size.
- Runner `tips` asked before seek (SIGNS B; LA8 l.199, l.200): while it tips, no attack begins.
- `Beat.under` (SIGNS A; LA4-scorched-wastes.md l.187): through the beat's tell the body is no target and
  its touch deals nothing; at the tell's end it stands at the place, inside the wall. On every role.
- Warlord `marksOf` (SIGNS A; LA4 l.157, l.160): the land's entry marks at the lock of W1, neutral trails in
  the bag (`trails`); a mark beyond the wall is brought to it, one too near the rider is left out.
- Warlord `Stagger { noGlow, hold, noHaste }` (SIGNS A; LA4 l.158): bag `noGlow`, `paused`, `noHaste`.
- `Beat.ground` (SIGNS A; LA5-frostpeak-pass.md l.106, l.107): the Skylord is on the ground through the
  beat and a stand it ends in, and takes off when the loop is taken up.
- `Beat.elsePlain` (SIGNS A; LA5 l.106 "with no 360 deg Shockwave ring"; ENEMIES-bosses.md l.144, l.145): a
  beat in an attack's place with no way out is answered by the role's plain attack. Without the word the
  kit's attack is played, as before. On every role (`BeatHost.plain`).
- `Beat.helpers.at`, `.graceS` (SIGNS A; LA5 l.160): the helpers come at the places given; the grace of
  those that came stands in the bag (`graced`).
- A beat's helpers are the Runner's one call (SIGNS A; LA5 l.160, l.162): the bag's `helped` is set.
- Warlord `riders` (SIGNS A; LA5 l.132, l.135): taken off the cap of its guards.
- `RoleName` holds `'Breaker'` (J, 4:09 AM MT).

### PICKS (each marked in the code with its line)

1. `runner.ts`: on a ringed charge the lane is spent by its first hit too, and a lane spent before the
   arrival spends the ring (LA3 l.169 "cannot catch the rider a second time after a lane hit").
2. `runner.ts`: a ring whose charge arrives after the escape began is spent (LA3 l.171).
3. `warlord.ts`: the clapper's bar is the Warlord's `maxHp`, filled again after each hit (LA3 l.142 names
   no health of the clapper; a hit rings it).
4. `warlord.ts`: the call's tell lasts the longer of its own time and the trails' (LA4 l.157, l.159).
5. `warlord.ts`: the glow a stagger took stays down while the stagger's stand lasts (LA4 l.158 names no time).
6. `runner.ts`: a beat's helper call is the Runner's one call (ENEMIES-bosses.md l.546; LA5 l.160, l.162).

### WAITS (each a todo in the tests and a line in the file's head)

- Nothing is written on a guard or a helper: the hold of `guardsTo`, the pause of `Stagger.hold` and the
  grace of `Beat.helpers.graceS` wait for `Enemy.holdAttackUntil`, the fallen glow for `Enemy.takenMult`
  (both CONTRACT 3, in trial t26, not on main).
- The guards' walk to a place, harmless on the way (LA3 l.141), and a guard that stands still (LA4 l.158):
  no word of the contract; asked of the mapper for CONTRACT 4 at 4:13 AM MT.

### Addendum 007 and 008

No rest and no attack of these seams pins the knight; no shove is built. `Beat.under` brings the body up
at a place the signature names: where that place is the knight's own, the shared shove of B and J is what
parts them, and no test of mine asserts a rest for a knight under the body.

### MEASURED

On this section's commit (Dec 3, 2026, 4:19 AM MT): `npx vitest run tests/sim/boss`: 29 files, 29 passed;
480 tests, 454 passed, 10 skipped, 16 todo, 0 failed. `npx tsc --noEmit` exit 0. `npm run mathcheck`: the
same bits. With the boss files of SIGNS A (agent/signs-a 6b4b1d17) copied in and taken out again: tsc exit
0; their 12 test files: 238 passed, 20 todo, 1 failed (runner-la3 "until the role asks at R3's lock nothing
is marked": it asserts that the seam does not exist; theirs to change). With those of SIGNS B copied in and
taken out again: tsc exit 0; their 9 test files: 255 passed, 18 todo, 0 failed.

NOT RUN on these revs: the whole `npm test` and `npm run build` (the lead's word of 4:17 AM MT: no whole
run while trial t26 holds the build machine). They run on the merge of the main that T26 LANDED names.

## BOMBARDIER r1: the Bombardier, Bo1 to Bo4 (Dec 3, 2026, 3:55 AM MT)

Files: `src/sim/boss/bombardier.ts`, `tests/sim/boss/bombardier.test.ts` (32 tests: 29 pass, 3 todo).
Code rev 3d4c6ce (holds main 1f6cef35, T23). Nothing else of the tree is touched. The MEASURED counts of
the whole run are in the section's last block, written when the run ended.

### What it holds

- The loop (ENEMIES-bosses.md l.366): helpers called, Keg Lob, rest, Fuse Roll, rest, Powder Ring, opening
  (it sits on a keg, open for `boss_opening_s`). The stronger form: Powder Ring, rest, Great Barrel, opening
  (l.404). The first loop's tells are longer by `boss_first_loop_extra_tell_s`; the Keg Lob's wind-up is not.
- Helpers (l.362, l.105): the land's Swarmers, at the start of each loop, as many as `bossHelperCap('Bombardier')`
  leaves room for, at as many places evenly round the ring wall, none on the bearing from the rider to the
  Bombardier (none through its own back). The frame's `helper` moves a place the rider stands too near.
- Bo1 Keg Lob, the plain attack (l.145): the card's wind-up with no mark; then the card's count of Landing
  rings (three) of the card's radius, each where the rider is at its throw, the card's seconds apart, each
  with its own tell (`bombardier.lob.tell_s`) and its own way-out check together with the rings that wait;
  each bursts Heavy for the card's time, spent by its first landed hit; the card's recovery. A later ring
  with no way out cancels itself and those after it (l.158); with no way out of the first: the rest.
- Bo2 Fuse Roll: a lane of the card's width and length from the front edge of its body at the rider, no
  farther than the ring wall (l.153, l.154), ending in a Landing ring of the card's radius whose middle is
  the lane's end; lane and ring one way-out check; tell `bombardier.roll.tell_s`; the keg rolls the lane at
  Run (travel = the clipped length at Run) and hurts in its leading band only (`boss_leading_edge_L`, Hit);
  at the lane's end the end ring bursts, Heavy, one tick; the card's recovery. No way out: the Keg Lob.
- Bo3 Powder Ring: the card's count of rings (four) of the card's radius, the card's length ahead of it,
  behind it, left and right (the contract's `leftOf`, `rightOf`), locked together, one check; tell
  `bombardier.ring.tell_s`; all burst together for the card's strike, Heavy; the middle is clear of all
  four (the test measures it against its hurt circle); then straight into the opening (l.400).
- Bo4 Great Barrel (stronger form): one ring of the card's radius around the spot it stands on; it stands
  for the card's wind-up, then runs at Run away from where the rider stood when the barrel was set (role.ts
  `fleeStep`: along the wall where the wall is in its way); tell `bombardier.barrel.tell_s`; the burst for
  the card's strike, Heavy; "Any of its other kegs ... inside the ring go off with it" (a keg that waits and
  whose middle is inside bursts on the barrel's tick); straight into the opening where it has run to.
- "Its blasts hurt its own side" (l.362): on the tick a ring bursts, a helper whose hurt circle the ring
  reaches dies (`enemies.kill`, no weapon), and where the ring reaches the Bombardier's hurt circle it takes
  `bombardier.self_blast_share` of its whole health. A blast of its own never takes its last health.
- Freeze (LR67): holds its rest, its recovery and its opening; no wind-up, no tell, no strike. Rise again
  (LR34): its rings are spent, an opening closes, it rests the seconds given, the loop starts again, its
  helpers called, with plain tells.
- Every ring is a hazard on its own clock (`blasts` of the bag): what the Bombardier does meanwhile does
  not move it (l.161).
- Addenda 007 and 008: the role lays no rest and no attack that pins the knight; it shoves nothing. Every
  mark goes through the frame's shared `wayOut`. No test asserts a rest for a knight who lies under the
  body: the two tests of a rest in an attack's place answer the check themselves (`f.answer`).

### The seams (BombardierSeams), for the eight land signatures

- `before(attack)`: a stand (place, open seconds) before an attack, or `skip`.
- `rings(attack, nth, rings)`: other rings in the kit's place (place, size, more, fewer), `also` marks that
  lock, tell and strike with them (class null: a neutral mark for the picture), `delayS` a ring.
- `locked(attack, nth, rings)`: told what locked.
- `catches(helper, blast)`: true takes a helper a blast caught for the signature's own (it does not die).
- `blasted(blast)`: the stun's seconds, open, in the place of the kit's, when its own blast caught it.
- `burst(blast)`: told when a ring's strike is over (`hit`, `self`, `fell`); the answer is ground beside the loop.
- `staggers()`: breaks off what it does (rings not burst and a keg not rolling are cleared, what strikes
  finishes), open for the seconds; with `blast` it takes the share of a blast of its own first.
- `recovers(attack)`: a stand, open, in a recovery's place (asked for the Powder Ring and the Great Barrel too).

### WAITS (each behind an `it.todo` or written in the file's head)

- How it moves (l.362 "keeps 3 to 4 L away at Walk; ... within 2 L it waddles away at Run"): the data names
  none of the three lengths yet (`bombardier.keep_from_L`, `bombardier.keep_to_L`, `bombardier.flee_within_L`:
  the data agent's names, DV17). The ride is written and reads them by name (`namedOrNull`); until they are
  there it stands in its rests. Two `it.todo`.
- The kit's stun (l.362 "stunned for 1.5 s, open"): `bombardier.self_blast_stun_s`, DV17. Until then a blast
  of its own takes the share and stuns for no time, but where a signature's `blasted` gives the seconds
  (tested through the seam). One `it.todo`.
- Counts and lengths the cards hold in words only (Bo1 "three", "0.4 s apart", "0.6 s before the first
  throw"; Bo3 "four", "2.5 L"): read off the words, WAIT for kitNumber keys (DV17).
- A solid on a Fuse Roll's lane (l.154): the lane is clipped at the ring wall only.
- The frame's hand for a blast of its own that would end its health (asked of J).

### PICKS (15 in bombardier.ts; each with its plan line in the file)

1. The stronger form: the land's rest between the Powder Ring and the Great Barrel (l.404 against l.400, l.134).
2. Helpers' places: evenly round the wall, none on the bearing rider to Bombardier (l.362, l.107).
3. A later ring is checked together with the rings that have locked and not burst (l.158).
4. The share is of its whole health (l.362; BALANCE.md l.1031).
5. A blast of its own never takes its last health (no line names that death; boss.damage asks a weapon).
6. The stun stands in the place of what is left of the attack and of the rest after it; none while it
   stands open already (l.362; l.253, l.263 the Breaker's Wall Stun; LA5's card).
7. Caught: the ring reaches the hurt circle on the tick it bursts (l.362, l.157).
8. A helper caught dies by `enemies.kill` with no weapon (l.362 "die" against l.110 "fade").
9. "Inside the ring" for the barrel's other kegs: the middle of a keg's ring; a keg set off sets off no other (l.407).
10. The Keg Lob's wind-up is no tell: a first loop does not lengthen it (l.376 against l.146).
11. The end ring's middle is the lane's end (l.385).
12. The rolling keg's touch is no blast: it hurts the knight only (l.388 against l.362).
13. It moves in its rests and in the Great Barrel's run only (l.362; l.135, l.152).
14. The band: nearer than its near end it backs off at Walk, farther than its far end it walks in, within
    the nearer length it flees at Run (l.362).
15. The Great Barrel's run: away from where the rider stood when the barrel was set (l.406).

### MEASURED (3:47 to 3:54 AM MT, on 3d4c6ce, which holds main 1f6cef35)

- `npm test` (plan-values --check, tsc --noEmit, vitest), whole, exit 0: 247 files, 246 passed, 0 failed, 1 skipped; 3,502 tests, 3,441 passed, 0 failed, 50 skipped, 11 todo.
- `npm run build`, exit 0: dist/ holds 703 files, 18,233,357 bytes; 0 paths that are not relative; 0 outside addresses.
- `npx vitest run tests/sim/boss` (3:47 AM MT, the same tree): 29 files, 417 passed, 0 failed, 10 skipped, 11 todo.
- `tests/sim/boss/bombardier.test.ts`: 32 tests, 29 passed, 3 todo (two of how it moves, one of the kit's stun: the data's names of DV17).
- `npx tsc --noEmit` exit 0; `npm run mathcheck`: the same bits.
- NOT MEASURED: a ridden fight of the Bombardier under J's frame (roles.ts does not list it yet); the trial tree trial/t24.

## MARKSMAN r1: the Marksman, M1 to M4 (Dec 3, 2026, 3:27 AM MT)

Code rev 7c8ded3 (holds main fa0ae7a1, T22). Files: `src/sim/boss/marksman.ts`,
`tests/sim/boss/marksman.test.ts` (39 tests: 38 pass, 1 todo). Nothing else of the tree is touched.
The rev carries STANDARD r1 too (cd02eaf's code, unchanged), now on fa0ae7a1.

### MEASURED (3:18 to 3:25 AM MT, on 7c8ded3, which holds main fa0ae7a1)

- `npm test` (plan-values --check, tsc --noEmit, vitest), whole, exit 0: 240 files, 239 passed, 0 failed, 1 skipped; 3,399 tests, 3,341 passed, 0 failed, 50 skipped, 8 todo.
- `npm run build`, exit 0: dist/ holds 702 files, 14,877,482 bytes; 0 paths that are not relative; 0 outside addresses.
- `npx vitest run tests/sim/boss` (3:17 AM MT, the same tree): 27 files, 384 passed, 0 failed, 10 skipped, 8 todo.
- `tests/sim/boss/marksman.test.ts`: 39 tests, 38 passed, 1 todo (the Graze clock the Marksman shares with every boss, which the frame owns).
- `npx tsc --noEmit` exit 0; `npm run mathcheck`: the same bits.
- The STANDARD r1 code (cd02eaf) is unchanged in this rev: 7c8ded3 is that code and the Marksman on fa0ae7a1.

### What it holds

- The loop (ENEMIES-bosses.md l.308): Fan Volley, rest, Tracking Burst, rest, Fan Volley, opening (the
  Reload, open for `boss_opening_s`); the stronger form plays the Bolt Wall between the Tracking Burst and
  the second Fan Volley (l.346). The first loop's tells are longer by `boss_first_loop_extra_tell_s`.
- M1 Fan Volley: the card's count of Bolt lines (five) in the card's angle, the fan's middle on the rider,
  from the bow to the ring wall, each a capsule of the card's width, class Hit, spent by its first landed
  hit; locked together, one way-out check on all five (l.320); tell `marksman.fan.tell_s`; strike and
  recovery the card's.
- M2 Tracking Burst, the plain attack (l.145): the card's count of single lines `marksman.burst.gap_s`
  apart, each aimed where the rider is when it shows, each with its own way-out check, each fired
  `marksman.burst.tell_s` after it shows, each on its own clock. A later line with no way out cancels
  itself and those after it, and the recovery starts when the lines that locked have flown (l.158). With no
  way out of its first line: the rest.
- M3 Fall Back, the trigger: asked when a rest would begin and on every tick of a rest, at most once a loop;
  the card's count of Landing rings (four) of the card's radius, the first on its feet, the others the
  card's spacing apart toward the rider, class Graze, lying for the card's `for_s`; it leaps the card's
  length in the card's `in_s` straight away from the rider, the spot moved along the wall to stay the card's
  length inside it; after the card's recovery the loop's next attack follows with no rest (l.339).
- M4 Bolt Wall (stronger form): `marksman.wall.slots` slots across `marksman.wall.fan_deg`, the rider's slot
  (the card's "slot 6") on the rider, the card's two slots empty `marksman.wall.gap_lines_over` lines over;
  the gap to his left as the bow sees him in the fight's first loop and every odd one, to his right in even
  ones (the contract's `CLOCKWISE`); nearer than the card's 4.17 L the lines beyond the gap swing outward
  until the gap is `marksman.wall.gap_L` clear at his distance, no farther than the fit at
  `marksman.wall.gap_fit_min_range_L`; with no way out the gap is tried on the other side, then one line
  over on each side, then the Tracking Burst is played (l.349); open for the card's recovery (l.351).
- A bolt in its strike is the piece of its line it flies through on the tick (l.156 "a shot covers its whole
  line in the card's strike time"), as the Runner's knives.
- How it moves (l.304): in its rests and in the leap only. Nearer than `marksman.keep_L` it backs off at Run
  (role.ts `fleeStep`), no farther than the kept length; else it circles sideways at Walk, along the wall
  where the wall is in its way, turning about when the wall stops it. It never closes in.
- Freeze (LR67): holds its rest, its recovery and its opening, each longer by the hold; no tell, no strike.
  Rise again (LR34): its marks are spent, an opening closes, it rests the seconds given, the loop starts
  again with plain tells. Helpers: none (`bossHelperCap('Marksman')`); a signature's helpers come under it.
- Addenda 007 and 008: the role lays no rest and no attack that pins the knight; it shoves nothing. Every
  mark goes through the frame's shared `wayOut` (lines, rings, a signature's marks with them).

### MarksmanSeams (for the eight signatures; SIGNS A lands 2 to 5, SIGNS B lands 6 to 8)

| Seam | When | Answer |
| --- | --- | --- |
| `before(attack)` | an attack of the loop would begin (`fan`, `burst`, `wall`), and again after a stand it answered | `{ at, openS }`: it walks there and stands, open while `openS` > 0, then the attack is asked for again; `{ skip: true }`: the attack is left out; null |
| `lines(attack, nth, lines)` | lines would lock, before their check (the five, each line of a burst, the ten) | `{ lines, also?, delayS? }`: the lines in the kit's place, marks that lock and strike with them (class null: neutral, no hazard), a delay a line after the tell's end; null |
| `locked(attack, nth, lines)` | lines passed their check and locked | told |
| `flown(bolt)` | a line's strike is over (`hit`: it landed) | `Ground` laid beside the loop (its own tell and life, checked), or null |
| `staggers()` | every tick but the first, an opening, a beat or stand, the leap | `{ openS }`: lines and rings not yet live are cleared, lines in flight finish (l.160), it stands open, what follows the attack follows |
| `recovers(attack)` | an attack's recovery would begin (`fan`, `burst`, `wall`, `fallback`) | `{ openS }`: it stands open in the recovery's place; null |
| `retreatL()` | a Fall Back locks | the leap's length in the card's place |
| `leaps(leap)` | a Fall Back has locked | told `{ from, to, rings, tellS }` |

Which land needs which, as I read the eight cards: LA1 Crank Wind `staggers`; LA2 Thorn Stakes `locked`,
`flown`, `recovers`; LA3 Acid Backwash `flown` (ground), `retreatL`, `leaps`, `recovers`, `lines.delayS`;
LA4 Sun-Mirror `lines`, `staggers`; LA5 Ricochet `flown`, `staggers`; LA6 Slag Groove `lines` (+`also`),
`recovers`; LA7 `leaps`, `staggers`, `lines`; LA8 Fixed Angles `before`, `lines`. STATED from the cards, not
built: no signature of the Marksman is in this rev.

### PICKS (10, all in `src/sim/boss/marksman.ts`, each with its plan line in its comment)

1. l.153: the body card names no weapon point yet; the bolts leave the edge of its body on its line of aim.
2. l.315: "a fan of 40 degrees aimed at the rider": the angle is the whole fan, its middle on the rider.
3. l.349: the two lines beyond the gap swing by one angle and keep their spacing.
4. l.349: "to his left as the bow sees him": the bow's own left hand as it faces the rider; the loops are
   counted from one, so the fight's first loop is an odd one.
5. l.336: the landing spot near the wall is the place the card's length inside the wall that is the leap's
   length from the Marksman, on the side of the spot straight away (the leap keeps its length and time).
6. l.144: a Fall Back with no way out of its rings is not played, the rest is, and it is not tried again in
   that rest.
7. l.314: a Fan Volley whose When does not hold (the rider nearer than 2.5 L) gives way to the Tracking Burst.
8. l.304: it moves in its rests and in the leap only (l.152, l.135, l.316, l.310).
9. l.304: the side of the circling is kept in its bag; along the wall where the wall is in its way.
10. l.308: the trigger is asked when a rest would begin and on every tick of a rest.

### WAITS (marked in the file's head)

- The weapon point of the body card (PICK 1 stands in).
- Lingering ground's one shared clock (l.157, l.338 "at most once a second"): a test marked todo; the
  caltrops are hazards that stay.
- A solid on a bolt's line or on the leap's way (l.154): the role clips at the ring wall only.
- A line that is no straight one (LA7's arc): a line is one or several capsules.
- Names the data does not hold yet, read off the cards' words until then: M1's When (2.5 L), M1's count and
  angle, M2's count, M3's count, spacing (1.4 L), leap (3 L), inside (1 L), M4's rider slot (6) and gap
  slots (two). `marksman.fan.angle_deg` is read by name the moment the data holds it.

### A thing the tests showed: a far rider gets no Fan Volley (MEASURED 3:26 AM MT by a probe, with the test's own way-out check `wayOutByTrying`, not the frame's; the probe is not in the rev)

The probe: the plain Marksman at its first place on the ring's rim, the rider held at a length from it on the line through the ring's middle, in steps of 0.25 L from 3 L to 11 L, two loops played at each length.

- A plain loop (the second): the Fan Volley is played up to 6.00 L; from 6.25 L on its way-out check fails and the Tracking Burst is played in its place (l.144), at both of the loop's Fan Volleys.
- The first loop (its tells longer by `boss_first_loop_extra_tell_s`): the Fan Volley up to 8.50 L, the Tracking Burst from 8.75 L on.
- The Marksman did not walk in at any length: it backs off and circles and never closes (l.304 "It is the one boss the rider has to chase").

Why (STATED, the rule as `wayOutByTrying` and the frame's own comment write it): the rider's reach is (the tell less `boss_reach_margin_s`) at the ride speed plus half `way_out_clear_L`; the fan's lines part with the length from the bow, so far off the gaps between them are wider than the rider but the nearest gap's middle is beyond that reach, and the fan's outer edge is farther still.

What it means for the fight (STATED): a rider who stays across the ring from it sees three Tracking Bursts a loop and no fan; the lesson "close in to stop the shooting" still stands, the lesson "move across a line" is taught by the burst alone. The role's pick: it stands, as the plan's own rule (l.144 the attack with no way out gives place to the plain attack). UNKNOWN: whether the frame's way-out check (B's and J's, with solids and the body) gives the same lengths; no ridden fight of the Marksman exists.

## STANDARD r1: the Warchief's standard is a body of the fight (Dec 3, 2026, 3:05 AM MT)

Code rev cd02eaf (holds main d8ad8b5b); this file is the one thing the next commit adds. By the manager's
ruling BUILD-21 (Dec 3, 2026, 2:27 AM MT), in the lead's mail of 2:30 AM MT.

### What it holds

- `src/sim/boss/role.ts`, "A boss's part": `addPart`, `isPart`, `partName`, `fadePart`, `PART_FORM`. A part is
  a body of the boss's (owner 'boss', `ai.part` its name, `body` the boss's own catalogue id so the scene
  finds a look, hpClass '', no contact, no reward), a target only while its role says so.
- `src/sim/boss/warlord.ts`: the seam `standard(state, ctx, fight, body) -> { radiusL, full, takes } | null`
  (asked every tick); `struck` now gets `(dealt, left)`. The role keeps the body (`tend`): made at the first
  planting, at the pole's foot while planted (the bag's `banner`), in the Warlord's hands while held up, a
  target while planted, standing, and `takes`. It reads the hits off the body's health (so it needs no call
  of the frame to see one), restores a loss taken while it was no target, fills the bar when the standard
  stands again after a topple, and fades the body at the Warlord's death (`died`).
- `src/sim/boss/warlord-la1.ts`: the two sizes of the ruling (0.50 L, the three-tier standard 0.60 L), read
  by name when the data holds `warchief.standard_radius_L` / `warchief.standard_radius_strong_L`; the bar is
  `warchief.standard_topple_share` of the Warchief's health; once a loop.
- `tests/sim/boss/warlord-la1.test.ts` (18 tests): the card's lines struck through the body, in both forms.
- `tests/sim/boss/warlord-ride.ts` + `warlord-ride.test.ts`: the standard struck in a ridden fight (below).
- `src/sim/boss/runner.ts`: (a) DV15 names `runner.burst_s` and `runner.helpers_at_s`: the burst and the
  helpers play, their two todos are tests; (b) `unreachableMaxS` is null where a land's card names no such
  setting (SIGNS A's finding: `runnerKit` threw for lands 2 and 3).

### The ridden fight: what it is and what it is not

No played fight of the Warchief's own level exists today, for two reasons, both MEASURED here:
1. The frame (`src/sim/boss/index.ts`, main d8ad8b5b and origin/agent/boss 851aa70) calls no role: its
   `warning` throws for a fight that is neither the Giant Swarmer's nor the Breaker's.
2. The real enemies do not hold the bodies of LA1.6 or LA1.9: a ride of LA1.6 throws at its first spawn
   (`The card "Back Kick, Plunderer" holds no s measure 0 in its field When`, src/sim/enemies/bodies.ts).

So `warlord-ride.ts` rides LA1.1 (the bed's level) in the real loop with the real weapons, enemies, rider,
field, director, cards and chests, and a boss module of the test's own in the frame's place: the earlier
fight is not held; at the last fight's time the Warchief stands in the Breaker's place, in the form asked
for, with the health of its own level (LA1.6 plain, LA1.9 stronger); the role's `move`; the way-out check
by trying places; a hit on a part as the mapper's B15 words it. The knight's build is what the bed's rider
gathered in LA1.1 from a first ride's start (no permanent rank). Where the frame will differ, the facts will.

Two short rides (the knight rides at the standard from the level's first tick, 40 s of fight at the most)
run with every `npm test`. The measures run with `WARCHIEF_RIDES=1 npx vitest run
tests/sim/boss/warlord-ride.test.ts` (about a minute a ride, 180 s of fight at the most, seed 20261202).

### OWED for the manager (MEASURED, 2:56 to 3:04 AM MT, the rides above; every line of the run is below)

- Time from the planting to the topple, and the hits that reached the standard. Plain form: no rider toppled
  it. The kiter: 31 hits in 180 s of fight (the cap), 69.1% of the bar gone. The two away riders: 1 hit,
  3.4%, the knight fell after 167 s. The kiter who rides at the standard: 77 hits, 65.1%, the knight fell
  after 10.7 s. Stronger form: the kiter 12 hits, 20.6%, fell after 58 s; the away riders 1 hit, 2.4%, fell
  after 43 s; the kiter who rides at the standard toppled it once, 30.18 s after it first was a target,
  with 149 hits, then fell 13 s later with 34 hits (36.4%) on the second bar.
- Whether any weapon reaches the standard apart from the Warchief while the Warchief stands on the
  standard's own point: yes. On every tick the standard was a target the Warchief's circle (0.8 L) covered
  the pole's foot (the Warchief plants where it stands and stays there: `warlord.keep_L` has no name yet,
  so it does not hang back). Every hit on the standard was dealt in that state. Of the kiter's 31 hits in
  the plain form (longbow 15, greatsword 12, blight_curse 4) none came with a hit of the same weapon on the
  Warchief that tick: an aimed weapon takes the one or the other. The swing of the greatsword of the rider
  at the standard mostly took both (47 hits on the standard, 11 of them alone).
- The two away riders give the same ride: the Warchief does not move, so "straight" and "far" steer alike.

```
RIDE (short) plain, at the standard, seed 20261202: the knight fell after 19.08 s of fight; the Warchief at 97.7% (186 hits on it, 0 rises); carried greatsword 1; circles 0.5 L the standard, 0.8 L the Warchief; bars [not toppled in 19.07 s, 115 hits, 31.5% of the bar]; hits on the standard 115 {greatsword 81, 8 of them with no hit of it on the Warchief that tick; mutation_steel 34, 34 of them with no hit of it on the Warchief that tick}; the standard a target for 15.08 s, the Warchief on its point for 15.08 s of them; hits on the standard while the Warchief stood on its point 115, 42 of them with no hit of that weapon on the Warchief that tick
RIDE (short) strong, at the standard, seed 20261202: the knight fell after 37.25 s of fight; the Warchief at 97.8% (276 hits on it, 0 rises); carried greatsword 1; circles 0.6 L the standard, 0.8 L the Warchief; bars [not toppled in 37.23 s, 130 hits, 25.2% of the bar]; hits on the standard 130 {greatsword 88, 13 of them with no hit of it on the Warchief that tick; mutation_steel 42, 25 of them with no hit of it on the Warchief that tick}; the standard a target for 21.25 s, the Warchief on its point for 21.25 s of them; hits on the standard while the Warchief stood on its point 130, 38 of them with no hit of that weapon on the Warchief that tick
RIDE plain, the kiter (EveryTickRider), seed 20261202: the cap of the ride after 180.00 s of fight; the Warchief at 92.1% (46 hits on it, 0 rises); carried greatsword 1 + blight_curse 2 + longbow 1; circles 0.5 L the standard, 0.8 L the Warchief; bars [not toppled in 179.98 s, 31 hits, 69.1% of the bar]; hits on the standard 31 {longbow 15, 15 of them with no hit of it on the Warchief that tick; blight_curse 4, 4 of them with no hit of it on the Warchief that tick; greatsword 12, 12 of them with no hit of it on the Warchief that tick}; the standard a target for 143.40 s, the Warchief on its point for 143.40 s of them; hits on the standard while the Warchief stood on its point 31, 31 of them with no hit of that weapon on the Warchief that tick
RIDE plain, away, far (AwayRider), seed 20261202: the knight fell after 167.05 s of fight; the Warchief at 99.8% (1 hits on it, 0 rises); carried greatsword 1 + blight_curse 2 + longbow 1; circles 0.5 L the standard, 0.8 L the Warchief; bars [not toppled in 167.03 s, 1 hits, 3.4% of the bar]; hits on the standard 1 {longbow 1, 1 of them with no hit of it on the Warchief that tick}; the standard a target for 132.65 s, the Warchief on its point for 132.65 s of them; hits on the standard while the Warchief stood on its point 1, 1 of them with no hit of that weapon on the Warchief that tick
RIDE plain, away, straight (AwayRider), seed 20261202: the knight fell after 167.05 s of fight; the Warchief at 99.8% (1 hits on it, 0 rises); carried greatsword 1 + blight_curse 2 + longbow 1; circles 0.5 L the standard, 0.8 L the Warchief; bars [not toppled in 167.03 s, 1 hits, 3.4% of the bar]; hits on the standard 1 {longbow 1, 1 of them with no hit of it on the Warchief that tick}; the standard a target for 132.65 s, the Warchief on its point for 132.65 s of them; hits on the standard while the Warchief stood on its point 1, 1 of them with no hit of that weapon on the Warchief that tick
RIDE plain, the kiter, at the standard while it is a target, seed 20261202: the knight fell after 10.72 s of fight; the Warchief at 94.4% (116 hits on it, 0 rises); carried greatsword 1 + blight_curse 2 + longbow 1; circles 0.5 L the standard, 0.8 L the Warchief; bars [not toppled in 10.70 s, 77 hits, 65.1% of the bar]; hits on the standard 77 {longbow 8, 6 of them with no hit of it on the Warchief that tick; greatsword 47, 11 of them with no hit of it on the Warchief that tick; blight_curse 8, 8 of them with no hit of it on the Warchief that tick; mutation_steel 14, 14 of them with no hit of it on the Warchief that tick}; the standard a target for 8.62 s, the Warchief on its point for 8.62 s of them; hits on the standard while the Warchief stood on its point 77, 39 of them with no hit of that weapon on the Warchief that tick
RIDE strong, the kiter (EveryTickRider), seed 20261202: the knight fell after 58.27 s of fight; the Warchief at 95.1% (49 hits on it, 0 rises); carried greatsword 1 + blight_curse 2 + longbow 1; circles 0.6 L the standard, 0.8 L the Warchief; bars [not toppled in 58.25 s, 12 hits, 20.6% of the bar]; hits on the standard 12 {longbow 6, 5 of them with no hit of it on the Warchief that tick; blight_curse 6, 6 of them with no hit of it on the Warchief that tick}; the standard a target for 31.20 s, the Warchief on its point for 31.20 s of them; hits on the standard while the Warchief stood on its point 12, 11 of them with no hit of that weapon on the Warchief that tick
RIDE strong, away, far (AwayRider), seed 20261202: the knight fell after 42.95 s of fight; the Warchief at 99.9% (1 hits on it, 0 rises); carried greatsword 1 + blight_curse 2 + longbow 1; circles 0.6 L the standard, 0.8 L the Warchief; bars [not toppled in 42.93 s, 1 hits, 2.4% of the bar]; hits on the standard 1 {longbow 1, 1 of them with no hit of it on the Warchief that tick}; the standard a target for 22.20 s, the Warchief on its point for 22.20 s of them; hits on the standard while the Warchief stood on its point 1, 1 of them with no hit of that weapon on the Warchief that tick
RIDE strong, away, straight (AwayRider), seed 20261202: the knight fell after 42.95 s of fight; the Warchief at 99.9% (1 hits on it, 0 rises); carried greatsword 1 + blight_curse 2 + longbow 1; circles 0.6 L the standard, 0.8 L the Warchief; bars [not toppled in 42.93 s, 1 hits, 2.4% of the bar]; hits on the standard 1 {longbow 1, 1 of them with no hit of it on the Warchief that tick}; the standard a target for 22.20 s, the Warchief on its point for 22.20 s of them; hits on the standard while the Warchief stood on its point 1, 1 of them with no hit of that weapon on the Warchief that tick
RIDE strong, the kiter, at the standard while it is a target, seed 20261202: the knight fell after 47.37 s of fight; the Warchief at 88.0% (375 hits on it, 0 rises); carried greatsword 1 + blight_curse 2 + longbow 1; circles 0.6 L the standard, 0.8 L the Warchief; bars [toppled after 30.18 s, 149 hits; not toppled in 13.15 s, 34 hits, 36.4% of the bar]; hits on the standard 183 {longbow 23, 16 of them with no hit of it on the Warchief that tick; greatsword 104, 9 of them with no hit of it on the Warchief that tick; blight_curse 35, 35 of them with no hit of it on the Warchief that tick; mutation_steel 21, 11 of them with no hit of it on the Warchief that tick}; the standard a target for 22.42 s, the Warchief on its point for 22.42 s of them; hits on the standard while the Warchief stood on its point 183, 71 of them with no hit of that weapon on the Warchief that tick
```

### PICKS (4 new; each marked in the code)

1. `warlord-la1.ts`, `STANDARD_RADIUS_L` 0.50 L (the manager's ruling BUILD-21; LA1 l.148).
2. `warlord-la1.ts`, `STANDARD_RADIUS_STRONG_L` 0.60 L (the manager's ruling BUILD-21; LA1 l.153).
3. `role.ts`, `PART_FORM` = 'event' until CONTRACT 3's 'part' (the mapper's B15): 'boss' and 'giant' are
   solid to the mount and counted by health steps, 'helper' counts in the caps, 'elite' takes the elite's
   push. As 'event' with hpClass '' the aim counts it an ordinary foe (Nearest, Strongest and Densest take
   it; Smite does not act on it) and the mount rides through it.
4. `runner.ts`, `unreachableMaxS` null where a land's card names no setting (LA2 l.172, LA3 l.173).
Standing from before: `warlord-la1.ts`, once a loop: the standard that fell in this loop is no target until
the next (LA1 l.149).

### WAITS

- The frame (J, t22): to call a role at all; for a part, `damage` lowers its health, emits enemyHit, never
  calls enemies.kill, and calls `role.hit`; `role.died` at the death. Today's frame, were a part hit through
  it, would kill the body at health 0 (one kill counted, one kill effect); the role survives that (the
  standard has toppled all the same and a new body is made when it stands again; tested).
- CONTRACT 3: the form 'part' (the scene draws no bar for the form 'event').
- The data: the two names of the sizes; `warlord.keep_L`.

### MEASURED (cd02eaf, 2:56 to 3:05 AM MT)

`npm test`: 231 files passed, 3,214 passed, 0 failed, 41 skipped, 7 todo, exit 0 (the 8 measures of
warlord-ride.test.ts are among the skipped). `npx tsc --noEmit`: exit 0. `npm run build`: exit 0.
`npm run mathcheck`: same bits. `npx vitest run tests/sim/boss`: 23 files, 335 passed, 10 skipped, 7 todo.

## BEATS r1: the seams SIGNS A and SIGNS B asked, on main d3960359 (Dec 3, 2026, 2:21 AM MT)

Asked by SIGNS A (`/root/cards_chests_builder`, lands 2 to 5, 1:56 AM MT) and SIGNS B
(`/root/scaffold_builder`, lands 6 to 8, 2:12 AM MT). One family for the three roles, in a new file.

### What it holds

- **`src/sim/boss/beat.ts`** (new). A signature's three ways into a role's loop, played by the role:
  - a **beat**: an attack of the signature's own (marks, tell, strike, recovery, an opening, helpers), asked
    at every joint of the loop (`beat(state, ctx, fight, body, joint)`), in the place of what was about to
    begin (`instead: true`) or before it. Its tell takes the first loop's extra as a kit card's does. Its
    danger marks go through the frame's wayOut (`clearOf` in their place when given); with no way out it is
    not played and the loop goes on plain (ENEMIES-bosses.md l.144). A mark with class null is neutral: no
    hazard, kept in the bag for the drawing.
  - a **stand**: the role stands open for seconds, at a place when one is given, and goes on (a `BeatEnd`
    from `beatTick` or `hit`; `staggers`, `before`, `struck` on their roles).
  - **ground**: marks laid beside the loop with a tell and a life of their own (`landed`'s lines,
    `called`).
  - `tick` every moved tick, held ticks too; `begin` once when the role has laid its bag; `hit` for every
    hit on the boss's own body through `role.hit`.
- **The three roles ask at the seams** (`skylord.ts`, `warlord.ts`, `runner.ts`): a phase `'beat'`, the bag
  gains `inter`, `last`, `played`, `queued`, `pace`, `ground` (JSON-safe), and the role's own seams of the
  list above.
- **`tests/sim/boss/beat.test.ts`** (new, 43 tests): the beat, the hit and the tick on each of the three
  roles; each role's own seams on its role. The signature in it is the test's own; its seconds and lengths
  are stand-ins of the test, marked so, and every expected number of the game is read from the data.

### PICKS (2; each marked in the code where the word opens a comment's sentence)

1. `beat.ts`, the stand with a place: the land cards name a stand's place and its seconds and no way there.
   The body comes there at the role's pace (the Skylord flies at Run and lands, the Warlord runs) and the
   opening's seconds count from its arrival.
2. `beat.ts`, a `BeatEnd` answered to a hit outside a beat: the land cards' "open ... from that hit" name
   no place the loop is taken up at. What was broken off is over: the loop's next place follows the stand.

### Where I changed an asker's shape

- `BeatMark` gains `once?` (optional).
- `staggers` is not asked in a strike, a start, an opening, a beat or a stand (the Warlord also not on its
  way to the banner or raising it). The Warlord's answer is `{openS, at?, toppled?}`.
- The Skylord's `landed` lines and the Warlord's `called` answer are `Ground`
  `{name, class, tellS, lifeS, once, marks}`: I added `lifeS` and `once`.
- `struck` (Skylord) is asked for a hit on a body that is not the boss's and stands inside a fallen block;
  the block is found by position.
- `patchLifeS` (Runner) is a seam, not a kit number by land.

### WAITS

- **`role.hit` is not called by the frame** (J's `index.ts`; t22). Every seam that rides a hit (`hit`,
  the Skylord's `struck`) is proven by calling `role.hit` in the test.
- **The Hart's solids** (LA2 l.167 to l.170): `spill` leaves the rings in the bag (`own.solids`
  `{x, y, r, from, until}`); a body that blocks the way is contract 3. Nothing blocks today.
- **A block as a part with a bar** (mapper's B15, rev 17: `EnemyForm` gains `'part'`; the Warchief's
  standard's bar is the part's `hp` over `maxHp`): once the part exists my Warlord writes both (hp falls
  with the damage dealt, back to maxHp when the standard stands again). Not built: the form is not in the
  contract on this tree.
- **Land-table kit overrides that are no part of a signature** (LA6 R1's life, LA8 R4; SIGNS B's
  question): not typed by me; they need a view by land from the data agent. LA6's life can ride
  `patchLifeS` until then.
- **The data agent's DV15** (8eb5b56 on `agent/data-views`, not on main): `runner.burst_s` and
  `runner.helpers_at_s` are settings there. My Runner reads both by name (`namedOrNull`), so its two todo
  tests can come alive when DV15 is on main. UNKNOWN until then.

### GROUND-MARKS

STATED (read, not run): `pipeline/GROUND-MARKS.tsv` on `origin/agent/data-views` (not on main) names for my
twelve kit cards S1 lane, S2 Landing ring, S3 Shockwave ring, S4 lane; W1 entry mark (no ground mark), W2
none, W3 cone, W4 lane; R1 Landing ring, R2 Bolt line, R3 Charge lane, R4 cone. My roles lay those marks;
no test of mine reads the table yet (it is not on main).

### MEASURED

- At e540707 (the merge of main d3960359, before `beat.test.ts`): `npm test` 194 files, 2,740 passed, 0
  failed, 34 skipped, 9 todo; tsc 0; `npm run build` exit 0. No conflict in the merge.
- With `beat.test.ts`, before the commit: `npx vitest run tests/sim/boss` 22 files, 327 passed, 0 failed, 2
  skipped, 9 todo; tsc 0; `npm run mathcheck` the same bits in Node and Chromium. The whole `npm test` and
  the build on this rev: in the mail of the rev, not here.

## SIGNATURES r1: the three land-card signatures of LA1 (Dec 3, 2026, 1:45 AM MT)

The lead's word of 12:53 AM MT: the three signatures of LA1 are mine, a file each beside its role, and they
set the pattern for the agents of the other 45. This section says first what a signature's file must hold,
then what the three hold.

### What a signature's file must hold (the pattern for the other 45)

1. **Its place and its name.** `src/sim/boss/<role>-la<land>.ts` (`skylord-la1.ts`, `warlord-la1.ts`,
   `runner-la1.ts`), new, beside its role. Its test is `tests/sim/boss/<role>-la<land>.test.ts`.
2. **A header that is the card.** The land, the boss, the signature's name, the land card's file and lines,
   and its four lines quoted with their line numbers: Sees, Happens, Can do, Never
   (BOSS-CARD-FORMAT.md l.46 to l.47; the stronger form's line and the gold's line where they speak of the
   signature). Then two short parts: what it gives the role (which seams it fills), and WAITS (what of the
   contract or the data it waits for, and what it does until then).
3. **One factory, one key.** It exports one function with no arguments that returns
   `Signature<RoleSeams>` (role.ts): `{ land, role, name, key, seams }`, and the constant of its key,
   `<NAME>_KEY = '<role key>.la<land>'` (`'skylord.la1'`). The frame hands signatures to the role's factory:
   `skylord(frame, [stoneOnStone()])`, `warlord(frame, [strikeTheStandard()])`,
   `runner(frame, [headOff()])`. The role picks the one of its fight's land (`seamsOf(signs, role, land)`):
   with no signature for the land the role plays its plain kit.
4. **It changes the role only through the role's seams.** Each role exports one interface of seams
   (`SkylordSeams`, `WarlordSeams`, `RunnerSeams`), every seam optional. A seam is asked at one point of the
   role's own play and answers in plain data (a length, a place, seconds, coins) or null for "as the plain
   kit". The role does the motion, the hazards, the opening and the gold. A signature never writes the
   role's bag, the body, the fight's `open` or a hazard. A signature that needs a point the role does not
   ask at yet asks the role's owner for a new seam (role files are one owner's); it does not reach round.
5. **Its numbers by name.** Every number is read from src/data by the name the land card writes
   (`gargoyle.block_crash_open_s`, `warchief.standard_topple_share`, `fox.headoff_range_L`). None is typed.
   A number the card writes without a name stays off behind a test marked todo, and the name is asked of
   the data agent.
6. **Its state under its own key.** A signature that keeps state lays it in its `begin` seam with
   `laySignOwn(fight, KEY, {...})` and reads it with `signOwn<T>(fight, KEY)`: plain data, JSON-safe (no
   minus zero, no Infinity, no undefined), and nothing outside that key. It exports the type and a reader
   (`standardOwn(fight)`, `headOffOwn(fight)`) for the tests and the picture. A signature with no state
   lays nothing (`stoneOnStone`).
7. **The plan's four promises of every signature hold** (ENEMIES-bosses.md l.674): it never takes away a
   tell, never hides a mark, never slows or holds the knight without its own mark. Where the card's Never
   line says a thing never hurts, the signature lays no hazard for it.
8. **Every PICK with its line.** A choice the card leaves open is a comment whose sentence opens with PICK
   and cites the land card's line (tools/picks.mjs lists it).
9. **Its tests, one describe a card line.** `Sees`, `Happens`, `Can do` (the play the card names earns the
   opening of the seconds the card names), `Never` (one test a clause of the line), the stronger form's
   line, and "the role with no signature handed in is unchanged". Expected numbers are read from the data
   by name, never from the role's kit or the signature's file. Before it is mailed, a mutation check: each
   number's name swapped or each rule switched off must fail a test (said in the report with the counts).

### What the three hold

- **Stone on Stone** (Gargoyle, LA1 l.120 to l.126): `skylord-la1.ts`, no state. Seams `lane` (a Swoop or
  Cross Swoop lane drawn through a fallen block is cut where the dive's flat front first touches it, and the
  mark is drawn back to there) and `crashed` (the dive ends there, the body lies with its front at the
  lane's end, open for `gargoyle.block_crash_open_s`; the block is taken up). 13 tests.
- **Strike the Standard** (Warchief, LA1 l.147 to l.153): `warlord-la1.ts`, state `{ taken, full, fell }`
  under `warlord.la1`. Seams `begin` (the bar: `warchief.standard_topple_share` of the boss's health),
  `struck` (a hit on a body of the fight that is not the Warlord's own fills the bar while the standard is
  planted and stands; full, it topples, once a loop) and `raised` (a full bar again). The role breaks off
  what it was doing (its marks spent), runs to the standard at Run, raises it with its back to the rider,
  open for `warchief.raise_open_s`, and takes the loop up after the attack it broke off. `toppled` in the
  Warlord's bag is the guards' glow gone out. 14 tests.
- **Head Off** (Fox, LA1 l.174 to l.178, gold l.181): `runner-la1.ts`, state `{ trail }` under
  `runner.la1`: the places the Runner will stand on for the next `fox.path_preview_s`, one a tick at Run.
  Seams `begin`, `stride` (it rides along the trail by the stride's length; the trail grows only at its far
  end, by the role's own rule of flight against where the rider is now), `shies` (the rider's body on the
  trail's line within `fox.headoff_range_L` of its body's front edge: `runner.opening_s` open and
  `fox.headoff.coins` coins, counted in `runner.trail_gold_cap`) and `halt` (a tick on which it does not
  flee: the trail is gone). The role's flight is now the exported `fleeStep` (the same reckoning as before,
  as a plain function of a place), so the trail is reckoned by the very rule the plain role rides by. 19
  tests.
- `role.ts`: `Signature<Seams>`, `seamsOf`, `laySignOwn`, `signOwn`.
- The three role factories take the signatures as an optional second argument; with none the roles play as
  in their mailed revs (their own tests are unchanged and pass).

### PICKS (12 new; each in the code with its line)

Stone on Stone (2 in skylord-la1.ts, 1 in skylord.ts):
1. l.121 "drawn through a fallen block" names no measure of through: any part of the block in the lane's
   width stops the dive, at the first touch of its flat front.
2. l.122, l.123 "lies stunned ... at the block" name no place: the body lies with its front at the cut
   lane's end.
3. l.126 "A block can stop either dive of the cross" names no fate of the second lane when the first dive
   ends against a block: the second lane is cancelled, as when its own check fails (l.465).

Strike the Standard (1 in warlord-la1.ts, 2 in warlord.ts):
4. l.149 "Once per loop" names no fate of a hit after the raising in the same loop: the standard takes no
   damage until the next loop.
5. l.149 "to run and raise it" names no pace: at Run.
6. l.149 "breaks off what it was doing" names no place the loop is taken up at: what was broken off is
   over; the land's rest and the loop's next place follow the raising, the loop's opening if the last
   attack was broken off, and the rest and the next loop if the opening itself was.

Head Off (5 in runner-la1.ts, 1 in runner.ts):
7. l.175 names no gait for "the next `fox.path_preview_s`": the trail is as long as its Run covers in that
   time; a burst or a slow rides the trail faster or slower and does not change it.
8. l.178 "never a lie" names no rule of growth: the trail grows only at its far end, by the role's rule of
   flight from that end against the rider's place on that tick.
9. l.176 names no points for the range: along the trail, from the front edge of its body (hurt radius).
10. l.176 "gets onto that path" names no width: the rider's body (`rider_body_radius_L`) touches the
    trail's line.
11. l.178 with ENEMIES-bosses.md l.579 and l.542: a trail shows only a path it will run. On the tick it
    plants its feet for the Wheel and Gore, stands open, or leaves for the gate, the trail is gone; it is
    laid anew when it flees again. So no Head Off while it rides for the gate (l.550).
12. l.176 names no place of the shy in the loop: a shy is no part of the loop; after it the Runner takes
    the loop up at the place it fled at, or the place after the rest it was in. And (ENEMIES-bosses.md
    l.674 "never takes away a tell") it shies only with no attack under way, in its run or a rest: an
    attack under way is played out first.

### What the play shows (said so that nobody is surprised)

- Head Off at the Wheel and Gore's place of the loop does not happen by the numbers of today: that card's
  When (within 4 L) holds before a rider can come within 1.5 L in front of the Runner, so it wheels and
  charges. The Head Off is there at the Caltrop Spill's and the Knife Flick's places (their When wants the
  rider behind it) and in the rests. That is the plan's numbers, not a pick of mine.
- `warchief.raise_open_s` and `boss_opening_s` hold the same value today (2.0 s), so the mutation that
  swaps one name for the other in warlord-la1.ts fails no test. The test reads `warchief.raise_open_s`.

### WAITS

- **The standard as a body a weapon can hit.** The contract lets the boss add bodies of owner 'boss' and
  brings their damage to `boss.damage`; the frame would add the standard's body where the banner is planted
  and hand its hits to `role.hit` with that body (the Warlord's `hit` routes a body that is not
  `fight.enemyId` to the signature). It needs a catalogue id and a size for the standard, and "The taller
  standard is a larger target" (l.153) names no size either: asked of the data agent. Until then the tests
  hand the role a stand-in body, and no weapon can hit the standard in a played fight.
- The guards' smaller damage near the banner (`warlord.banner_guard_share`, 3 L) is the kit's and waits
  for CONTRACT 3 (`Enemy.takenMult`); `toppled` in the Warlord's bag says when it is off.
- The picture of the trail, the standard's bar and the block's crash reads the bags; nothing of the render
  is mine.
- The burst rides the same trail faster once `runner.burst_s` has a name.

### Corrections to my Runner section below

- The plan's l.541 reads "Every 5.0 s it bursts to Sprint for 1.0 s" and l.546 "let loose at 15 s". My
  Runner section quotes l.546 as "after 10 s": that quote is wrong, the plan's word is 15 s. The plan gives
  both numbers and names neither; the data agent has the lines.

### ADDENDUM 008 (a boss over the knight)

- STATED: no test of mine asserts a rest for a knight who lies under the body and could ride out. My roles
  call the frame's `wayOut` and build nothing of the shove or of J OVER.

### MEASURED

- On the tree of this commit (f2bddd2 plus Head Off, the files unchanged since), 1:41 to 1:44 AM MT:
  `npm test` exit 0, 166 files, 2317 passed, 0 failed, 31 skipped, 9 todo (2357), with its
  plan-values --check and `tsc --noEmit`; `npm run build` exit 0.
- `npx vitest run tests/sim/boss`: 18 files, 249 passed, 9 todo. `npm run mathcheck`: 0 differ.
- The signatures' tests: skylord-la1 13, warlord-la1 14, runner-la1 19, all passed. The roles' own tests are
  as mailed: skylord 24, warlord 26 and 4 todo, runner 32 and 5 todo.
- Mutation checks (a change in the signature's file, then its test file; the file put back after):
  - skylord-la1 (at a2846e8): two mutations, 8 and 4 tests failed.
  - warlord-la1: once-a-loop off, 1 failed; the raised bar not emptied, 4 failed; damage counted double, 3
    failed; `raise_open_s` swapped for `boss_opening_s`, 0 failed (the two hold one value today, above).
  - runner-la1: range doubled, 2 failed; the rider's hurt radius for his body radius, 1; another setting's
    coins, 3; `halt` off, 2; another time for the preview, 6; another setting's opening, 3; the trail laid
    anew every tick (a lie), 6. One mutation I wrote changed nothing (a stride of no length) and failed no
    test; it is no evidence either way.
- First runs: warlord-la1 failed 3 of 14 (all three the test's staging: a body staged outside the ring, an
  opening expected before the raising, the next loop's Call skipped for the guard cap). runner-la1 failed 7
  of 19: five were the test's (a count off by one, a staged rider who bent the trail, the wall's place
  asked too exactly, twice the tick the callback runs on); two were the signature's: the stride against
  the gap of two places differed in the last bits (core/math's unit vector), so the Runner fell a hair
  short of a place and the trail kept it. The mend is SAME (1e-9 L, no measure of the game, as ON_SPINE of
  the contract's solids): two lengths that near are one length.
- UNKNOWN: how the three play in a whole fight through the frame (J wires them after t22); the trial of
  the bed with a signature on.

## ROLE Runner r1 (Dec 3, 2026, 1:17 AM MT, fccf909)

### What it holds

- `src/sim/boss/runner.ts` (new): the Runner's four kit cards, its run, its escape and its gold
  (ENEMIES-bosses.md l.530 to l.595).
  - R1 Caltrop Spill: when the rider is behind it within the card's range; the card's count of Landing
    rings in a line behind it, `runner.caltrop.spacing_L` apart, each of the card's radius, the first ring's
    rim at the back edge of its body; a ring that would lie beyond the ring wall is left out. Graze, lingering
    for the card's time. It runs on through tell and strike (l.540) and the patches outlive the card: they
    stand in `own.patches` and the role spends each at its own end. No recovery: the rest follows at once.
  - R2 Knife Flick (plain attack): the card's count of Bolt lines in a fan of the card's angle backward at
    the rider, the fan's middle on him, each from the body's edge to the ring wall, the card's width; Hit,
    `once`; through the strike each line's hazard is the piece its knife flew on this tick. A plain attack
    that fails its own check rests (l.145).
  - R3 Wheel and Gore: the loop's last card. It stands and wheels in the tell (`runner.gore.tell_s`); the
    lane is the card's width and length from its front edge toward the rider, cut at the ring wall; the charge
    takes `runner.gore.travel_s` for a whole lane and hurts in its leading `boss_leading_edge_L`, Heavy; then
    `runner.opening_s`, open, and the loop's count goes up.
  - R4 Cart Fishtail (stronger form, after the Flick as the loop of l.550 and the land card write it): a cone
    of the card's angle and reach behind the cart, Heavy; at the strike's end the cart thumps down and spills
    the land's coins (LA1: `fox.cart_thump.coins`), counted in the trail's cap.
  - The run (l.540, l.541): at `speed_run` of the knight's ride, always away from the rider, along the inside
    of the ring wall when the wall is in its way. A card is played when its When holds; until then it runs.
  - The escape (l.542): `own.lived` counts the ticks it could be hit; at `runner.escape_s` it is `leaving`:
    it finishes the attack under way, starts no other, takes no opening, and rides at Run for the farther of
    the top and bottom gates from the knight; at the gate `own.escaped` is true and its phase is `gone`.
  - The gold (l.544, l.545): every `runner.spill_every_share` of its health lost it spills the land's
    pouches and coins through `field.place`, in the land-1 values the data names, never past
    `runner.trail_gold_cap`.
  - Rise again (l.161): it spends its marks and patches, rests the land's time and starts the loop from its
    first card; the escape clock keeps its count.
- `tests/sim/boss/runner.test.ts` (new): 32 tests and 5 marked todo. R1 4, R2 3, R3 4, R4 4, the run 4 (+2
  todo), the escape 5 (+3 todo with the shared clock), the gold 2, the loop 6.

### MEASURED

- On fccf909, 1:17 to 1:21 AM MT: `npm test` exit 0, 163 files, 2271 passed, 0 failed, 31 skipped, 9 todo
  (2311); `npx tsc --noEmit` clean; `npm run build` exit 0 (dist 698 files).
- Before the commit, on the same tree: `npx vitest run tests/sim/boss` 15 files, 203 passed, 9 todo;
  `npm run mathcheck` 0 differ.
- The 9 todo are mine (4 of the Warlord, 5 of the Runner). The 31 skipped are not mine.
- The first run of runner.test.ts failed 3 of 32: R2's lines are spent, not gone, at the strike's end (the
  test was wrong); the flight dithered where a rider rode straight at it (the role was wrong: pick 13 below
  is the mend); the escape test's rider let cards be played (the test was wrong).

### WAITS

- For the data agent (no stand-in typed; each behind a test marked todo, the motion off):
  `runner.burst_s` (l.541 "every 5 s it bursts to Sprint for 1 s": the 5 is `runner.burst_every_s`, the 1 has
  no name; until it has one the Runner never bursts), `runner.helpers_at_s` (l.546 "after 10 s": until named
  no Pack Flanker is let loose).
- Read off the card's words until named: R1's and R2's counts, R2's fan and R4's cone in degrees.
- A uniform way to the land's R4 coins: today `CART_COINS` in runner.ts names land 1's setting
  (`fox.cart_thump.coins`) and no other land's; a land without a name spills none at the thump.
- For CONTRACT 3: the gates in the ring wall (`ring.gates`), so the gate unbars and the scene can show it;
  `bossEscaped`, so the director takes the Runner out, fades its helpers and pays the ring at
  `runner.escape_payout_levels` (today the role only says `own.escaped`); steering round a solid block on the
  way to the gate (`field.raise`, `solidsOf`); the one shared clock of lingering ground (l.157: today each
  patch is a hazard of its own).

### For the frame (the boss agent)

- A hazard that outlives its attack (R1's patches) is spent by the role at its `endAt`; nobody else spends
  it. If the frame clears a boss's hazards at an attack's end it must leave these.
- The Runner is never out of reach (land card: `fox.unreachable_max_s` = 0), so `own.lived` runs on every
  tick of the live fight but the ticks of a rest after a revive, which the frame gives through `rest`.
- `own.escaped` is the role's word that it got away. Until `bossEscaped` lands the frame must take the body
  out itself or the Runner stands at the gate, in the phase `gone`, and does nothing.

### PICKS (14 in runner.ts, each in a comment that opens with the word, with its plan line)

1. l.550 and l.587: the land's rest follows the slotted Cart Fishtail as it follows the Flick.
2. l.555 and l.567 "the rider is behind it": behind is the half of the floor at its back.
3. l.545: an event that would carry the trail past the cap spills nothing, not a part.
4. l.545 "a spray of coins behind it": evenly along the back half of its body's rim.
5. l.556 "in a line behind it": the first ring's rim touches the back edge of its body.
6. l.568 "a fan of 30 degrees": the angle is the whole fan, its middle on the rider.
7. l.153: the knives leave from the edge of the body toward the rider (the body card names no hand point in
   the data yet).
8. l.578: the Charge lane is a capsule whose round ends lie inside the card's length.
9. l.589, l.590: the cart is the back edge of the body; the cone opens from there, straight behind it.
10. l.550: between cards, while no card's When holds, it runs; it takes the card of its place as soon as
    that card's When holds.
11. The cards' When: ranges are measured from middle to middle, as the frame's Giant Hook, but for the Cart
    Fishtail, measured from the cart.
12. l.550 "No opening while it is running for the gate": an opening under way when the clock runs out ends
    at once.
13. l.541 "curving along the inside of the ring wall": straight away from the rider; where the wall is in the
    way, along it to the side its way leans; it turns back along the wall only when the rider is more ahead
    of it than beside it.
14. l.546, l.107: the Pack Flankers enter through the ring wall at the two ends of the line through the rider
    at right angles to the line from the Runner to him (off until the data names their time).

## ROLE Warlord r1 (Dec 3, 2026, 1:06 AM MT, 9364533)

### What it holds

- `src/sim/boss/warlord.ts` (new): the Warlord's four kit cards and its loop (ENEMIES-bosses.md l.473 to l.528).
  - W1 Call to Arms (plain attack): the banner is planted where it stands; entry marks at the card's count of
    points of the ring wall, none nearer the rider than the card's length; at the tell's end up to the card's
    count of guards step in through `frame.helper`, one of each kind before a second of any in the order
    Swarmer, Pack Flanker, Heavy (l.105), no kind beyond its share of `bossHelperCap('Warlord')`. Skipped when
    the cap is full (l.489). No hazard: nothing of it hurts.
  - W2 Rallying Roar: nothing on the floor in the wind-up; a gust grows from the banner from the card's
    `from_L` to `to_L` over the strike and hurts nobody; every guard its front passes is written into
    `own.hasted` with the tick `warlord.roar_haste_s` ends (started again, never stacked). The banner is
    planted again in the recovery.
  - W3 Scimitar Reave: in the loop's last place when the rider is within the card's range, else a second Call
    to Arms (l.481). A cone of the card's angle and reach from the front edge of the body, Heavy, live for the
    card's strike; after the recovery it steps back the card's length toward the banner, no farther than it.
  - W4 Muster Line (stronger form, after the Roar): the mark is the ring's floor on both sides of one aisle
    `W4.Tell.wide_L` wide; the aisle's middle `warlord.muster.gap_offset_L` from the rider's place along the
    row, left of the march in odd loops, right in even; if the check fails, the other side, then nearer by the
    card's steps on each side, at the last through his own place (LR471 (5)); the row marches wall to wall at
    Run, Hit, the card's depth deep, the gap free.
  - The loop of l.481 with the land's rest between attacks and `boss_opening_s` at its end; a failed way-out
    plays W1 in the failed attack's place, or the rest when the cap is full (l.145); Rise again; Freeze (LR67).
- `src/sim/boss/role.ts` (changed, mine): `Frame.wayOut(..., marks: Shape[])`, a list of the shapes that lock
  together and are checked as one (the boss agent agreed at 1:01 AM MT: "yes, a list, not a second method").
  New: `cardWords` (a number read off a card's own words), `namedOrNull` (a setting's value, or null while
  the data does not name it).
- `src/sim/boss/skylord.ts`, `tests/sim/boss/skylord.test.ts`, `role-helpers.ts`: follow the list.
- `tests/sim/boss/warlord.test.ts` (new): 26 tests and 4 marked todo. W1 5, W2 3, W3 6, W4 6, the loop 6.

### MEASURED

- On bc63415 (the same tree but for the guards' order, see below), 1:00 to 1:05 AM MT: `npm test` exit 0,
  162 files, 2239 passed, 0 failed, 31 skipped, 4 todo (2274); `npm run build` exit 0 (dist 698 files).
- On 9364533, 1:06 to 1:10 AM MT: `npm test` exit 0, 162 files, 2239 passed, 0 failed, 31 skipped, 4 todo;
  `npx tsc --noEmit` clean; `npm run build` exit 0; `npx vitest run tests/sim/boss` 14 files, 171 passed, 4
  todo; `npm run mathcheck` 0 differ.
- The 4 todo are mine and wait for a name or for CONTRACT 3 (below). The 31 skipped are not mine.

### What changed after bc63415

The guards' order. I had picked the order of l.477 (Heavy first); l.105 names it: "one of each kind comes
before a second of any, in the order Swarmer, Pack Flanker, Heavy". It is no pick now, and the same line
says each land's guards are its regulars of those roles where its land card names none.

### WAITS

- For the data agent (asked 12:40 AM MT; no stand-in typed; each behind a test marked todo):
  `warlord.keep_L` (l.477: until named the Warlord stands where it is between attacks),
  `warlord.banner_radius_L` (l.477), `warlord.guard_keep_L` (l.485).
- Read off the card's words until named: W1's counts of marks and guards and its clear length, W3's angle
  and step back, W4's step.
- For CONTRACT 3 (the mapper's answers of 12:47 AM MT): a mark that is no danger (W1's entry marks, W2's
  gust: they stand in the bag as `marks` and `gust`); the haste on a guard (the rally's link); the guards'
  smaller damage near the banner (`Enemy.takenMult`; the banner's place is `own.banner`); the guards' hold
  in the Warlord's tells (`Enemy.holdAttackUntil`; the tick is `own.guardsHeldUntil`).

### For the frame (the boss agent)

- An aisle exactly `boss_safe_gap_L` wide must count (l.522 "counted part of the aisle"; l.144 "at least").
  The W4 aisle is `W4.Tell.wide_L` = `boss_safe_gap_L` wide, so the centres of the places that count lie on
  one line: a check that asks for more than the gap by a rounding error turns every Muster Line into a Call
  to Arms. My test frame tries places and lets a place count within its own fineness.
- The two sides of the aisle are capsules whose far edges lie beyond the ring wall (drawn up to the wall,
  l.154).

### PICKS (6 in warlord.ts, each in a comment that opens with the word, with its plan line)

1. l.481 and l.519: the land's rest follows the Muster Line as it follows the Roar.
2. l.490: the entry marks stand evenly round the ring wall, the first half a step round from the line to
   the rider (the frame's pick for G1 on l.628).
3. l.524: the row's end at the aisle is round and touches the aisle's edge.
4. l.522: each step nearer is tried on the loop's side first, then on the other.
5. l.522: the march runs along the line from the Warlord to the rider at the tell's first moment.
6. l.513: the step back is walked at Slow before what follows.
Two picks of bc63415 are struck: the guards' order and the later lands' guards (l.105 gives both).

### The lead's rulings of 12:53 AM MT

- The three land-card signatures of LA1 are mine after the twelve kit cards, a file each beside its role;
  this report is to say what a signature's file must hold.
- A motion that needs an unnamed number stays off behind a test marked todo; no stand-in is typed.

### The mapper's answers of 12:47 AM MT and mine of 12:49 AM MT

- Mine stand as H2, H3, H4, H7, E3, E7, S1, B5, B6, B9. E7: the roar is the rally's link (speed only),
  `Enemy.takenMult`, `Enemy.holdAttackUntil?: Tick`. S1: `field.raise(state, ctx, { shape, until, owner,
  ownerId?, passUntilClear? }): id`, read through `solidsOf`. B9: no cut, `field.place` is for any module.
- My word: V3 keep `bossBeat { id, body, moment }` (my moments listed in the mail); V4 fold `runnerBeat` into
  it, `bossEscaped` stays its own event; B6 yes, `ring.gates?: { dir, open }[]` with `dir` in radians and
  the gate's width a named number; V1 `attackBeat` needs a class `none` and a beat `preview`.

## ROLE Skylord r1, ee5e599 (Dec 3, 2026, pushed 12:53 AM MT)

### What it holds

- `src/sim/boss/role.ts` (new, mine): the seam agreed with the boss agent (its mail of 12:33 AM MT).
  - `Role`: one object a role, `{ role, key, kitOf, ringR, bodySize, begin, move, rest, hit?, died? }`.
  - `RoleKit`: what the frame reads of every role's kit: `entryS`, `bodyR`, `hurtR`, `openBonus`.
  - `Frame`: what the frame hands a role: `wayOut(state, ctx, fight, rider, tellS, mark: Shape)`,
    `raw(state, ctx, class)`, `helper(state, ctx, fight, behaviour, mark)`.
  - A role is made by a function that takes the frame: `skylord(frame)`.
  - `LoopOwn`, `ownOf`, `layOwn`: a role's bag under ONE key of `fight.own` (`skylord`, `warlord`, `runner`).
  - Shared, with no number of the game: `setOpen`, `held` (LR67), `tellSeconds` (the first loop's extra),
    `spend`, `strongerForm`, `cardMeasure`, `cardCount`, and geometry (`chord`, `toRingWall`, `holdInRing`,
    `stepToward`, `stepBody`, `leadingBand`).
- `src/sim/boss/skylord.ts` (new): the Skylord's four kit cards and its loop.
  - S2 Block Drop: Landing ring at the rider's place, `skylord.drop.tell_s`, strike of the card's time, Heavy;
    the block lies in the role's bag for `skylord.block_life_s`; the flight to the wall stands for the rest.
  - S1 Swoop: lane wall to wall through the rider on the line from the Skylord, `skylord.swoop.tell_s`; out
    of the view in the wind-up (`targetable` false); dive at `skylord.swoop.pace_L_per_s`; the leading part
    hurts, Heavy; perch inside the far wall, open.
  - S3 Rookery Call: ring from the body, `skylord.call.tell_s`; the band grows over the strike, Graze; the
    land's Fliers at the marks, up to the cap (`bossHelperCap('Skylord')`); recovery, then the land's rest.
  - S4 Cross Swoop (stronger form): two lanes in an X, `skylord.cross.angle_deg`; the second a preview
    (`own.mark_state`) with its own way-out check when its fill starts; cancelled if it fails.
  - The loop of l.425; the opening in the middle of the ring; Rise again; Freeze (LR67).
- `tests/sim/boss/role-helpers.ts` (new): a fixture that lays the fight as the frame will, and a test frame
  written apart from the real one (way out by trying places; the ring wall its only solid).
- `tests/sim/boss/skylord.test.ts` (new): 24 tests, one and more a card.

### MEASURED

Run on the tree of this rev (Dec 3, 2026, 12:44 to 12:53 AM MT by `date`; an earlier wording of this line
said 12:50 to 12:57, typed from memory and wrong), node v20.20.2:

- `npm test` (plan-values --check, tsc --noEmit, vitest): exit 0. 161 files; 2213 tests passed, 0 failed,
  31 skipped (2244). The 31 skipped are not mine: no test of `tests/sim/boss/` is skipped.
- `npx vitest run tests/sim/boss`: 13 files, 145 passed, 0 failed (of them `skylord.test.ts`: 24).
- `npx tsc --noEmit`: clean. `npm run mathcheck`: 0 results differ. `npm run build`: exit 0.
- `node tools/picks.mjs` listed 9 picks in my 2 files of src (257 in 76 files with them); I put
  `work/PICKS.md` back as it was (`git checkout`), since it is not mine to write.
- UNKNOWN: how the role plays in a real fight. `src/sim/boss/index.ts` imports none of these files.
- Seen in the log of `npm test` and not mine: the integration bed prints "a minus zero stood at
  state.enemies[N].vel.x" with "faults: 0". No file of mine is imported by src, so it is main's.

### What waits, and for whom

- WAITS for the boss agent's wiring: `index.ts` still throws for these fights. The role is driven by its
  tests alone; no fight of the game plays it yet.
- WAITS for CONTRACT 3:
  - A boss in the air: `own.air` (`ground`, `air`, `out`) stands in the bag; the body carries `targetable`.
  - The fallen block as a solid: `own.blocks` stands in the bag; it stops nobody and the way-out check
    does not count it. The land card's signature Stone on Stone (a dive that ends at a block) is not built.
  - The preview mark state: the second lane's hazard says `mark_state` in its own bag.
- WAITS for the data agent (mailed 12:42 AM by my mail's stamp; the clock said about 12:33 AM):
  - `insideL`: read as the one length of S1 Recovery (`cardMeasure`).
  - `blockR`: read as the one length of S2 Strike.
  - `fliers`: read off the word in S3 Strike (`cardCount`).
  - `leadingL`: read as the lane's width (PICK, l.434).
  - The damage class of each card: typed beside its plan line, as the frame's kit does.

### PICKS (each stands in the code with its plan line)

1. `role.ts`, `leadingBand`: the leading part is a capsule (l.155).
2. `skylord.ts`, `leadingL`: the depth of what hurts is the lane's width (l.434, l.432).
3. `skylord.ts`, `onLane`: the body's centre stands the card's length inside the wall, at the start as at
   the perch (l.433, l.435).
4. `skylord.ts`, `startCross`: the second lane is the aim plus the angle (l.465).
5. `skylord.ts`, `startCall`: the entry marks stand evenly round the wall (l.453; the frame's pick for G1).
6. `skylord.ts`, `shriek`: the band's outer edge runs to the card's radius, the shared thickness deep
   (l.456, l.157).
7. `skylord.ts`, `beginStep`: it flies to the middle at Run and the opening's whole time starts on landing
   (l.427).
8. `skylord.ts`, `wallNear`: the flight for a new block goes to the nearest place of the wall (l.425).
9. `skylord.ts`, `act`, rest: between attacks it flies at the rider and stops where the bodies meet (l.421).

### Not picked, said here

- A plain attack played in the place of a failed attack is followed by what follows the plain attack on
  its own card (the flight), not by the failed attack's perch. The plan's l.144 says "the loop then goes on
  as written".
- The Swoop's wind-up is the whole tell: the body is out of reach for the tell's length, twice a loop.

### Mail log

- 12:40 AM (stamp; clock about 12:31 AM): to the boss agent, the seam and the file names. Answered 12:33 AM.
- 12:36 AM (stamp; clock about 12:33 AM): to the mapper, the CONTRACT 3 lines; a correction of three plan
  lines after it (W2 haste l.502, the gates l.540, the caltrops' Graze l.559).
- 12:42 AM (stamp; clock about 12:34 AM): to the data agent, the measures by name; a correction of two lines.
- The stamps in my first three mails were typed from memory and ran ahead of the clock. From here on a time
  is the output of `TZ=America/Boise date`.
