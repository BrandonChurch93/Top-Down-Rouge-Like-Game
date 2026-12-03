# boss_roles_builder (J2): the bosses' second hand

Branch `agent/boss-2`. Newest on top. Times in Mountain Time by `TZ=America/Boise date`.

## ROLE Warlord r1 (Dec 3, 2026, 1:07 AM MT)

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
- On this rev, 1:05 to 1:07 AM MT: `npx tsc --noEmit` clean; `npx vitest run tests/sim/boss` 14 files, 171
  passed, 4 todo; `npm run mathcheck` 0 differ. The whole `npm test` and the build on this rev: the numbers
  stand in my mail of the rev, run after this file was written.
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
