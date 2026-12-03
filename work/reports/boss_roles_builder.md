# boss_roles_builder (J2): the bosses' second hand

Branch `agent/boss-2`. Newest on top. Times in Mountain Time by `TZ=America/Boise date`.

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
