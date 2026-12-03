# The lords of lands 5 to 8 (L2), agent sample_mapper, branch agent/lords-2

Newest on top. Times in Mountain Time. MEASURED means I ran it and read the output; STATED means a line of
the plan or of a mail; UNKNOWN means neither. The frame is the first lords' agent's (work/reports/lords_builder.md).

## LORD 7 rev 1, Dec 3, 2026: the Gloaming Queen (land 7, Gloaming Glade)

### MANAGER

- Addendum 008, rule 7 (one line): the Queen's body is read as l.28 writes it and, where l.28 is silent, as addendum 008 rules 1 to 4: G7 alone moves her body (up to its named reach toward the locked rider), and I stop it at the ring's wall and where her body would meet his, so the step never sets her on him; I build no shove and no wayOut of my own, both are read when t22 lands.
- Addendum 007, rule 8 (one line): her ring is built as l.27 writes it (locked on the rider at the entrance by the frame); nothing of hers moves it.

### What the rev holds

- `src/sim/boss/lords/queen.ts` (new): her eight cards, her helpers and her `tend`; `index.ts`: one import
  and `registerLord(QUEEN_LAND, queen)`. Her copies are props of kind `copy`, never solid, never a hazard, never
  a mark (l.578 "A copy has no collision and no damage"); her `tend` folds a copy when its card is no longer
  under way, at the recovery's end, and G6's on her first hit (l.626).
  - G1 Thorn Courtesy: in its range; a fan from her front foot on the rider; a front of thorns runs out to
    its reach and the ground behind it is spent. Hit.
  - G2 Mirror Court: a line from her front foot through the rider to the rim, two copies to either side of
    the line from the ring's middle to her; a ribbon runs down it at its named pace, so the strike lasts the
    line's length over that pace; what it has trodden stays live, and the whole line is kept live for its
    named time after the strike by the frame's `hold`, under the same one hit. Heavy.
  - G3 Bad Ground for Dancing: a band on a ring round the rider's point with a gap toward the ring's middle
    (toward the gate when he stands on it); it hurts between its two named instants. Hit. The plain
    fallback; open in the last slot of Phase I.
  - G4 Loose the Pale Hunt: the one-time entry of Phase II; two neutral marks at opposite points; two Gloam
    Hounds at most, the helpers' cap and the post-call rest read from her Helpers line.
  - G5 Kindly Lie: a disk on the rider's point that hurts between its two named instants; one copy beside
    her. Crushing once. Open in the last slot of Phase II.
  - G6 Thorn Through Glass: a line from her front foot toward the rider up to its length or the rim; live
    from the strike's first tick to its last; one copy across the line. Heavy once.
  - G7 Silver Footfall: a disk at the stop of her step toward the locked rider; she steps there in the
    tell, between the wind-up's named keys, two copies keeping pace beside her; the disk is live through the
    strike. Heavy once. When G1 follows, the disk is kept live for its named hold by the frame's `hold`.
  - G8 Last Court: two sectors about the ring's middle round a refuge, the first on the rider's bearing; a
    front runs out the first, a gap, a front runs out the second; the narrow seam counts as a way out only
    from its named radius outward (the card's own `refuge` word to the frame). Crushing once. The signature:
    open.
- Tests (mine): `queen-cards.test.ts` (25), `queen-fight.test.ts` (6: the suite every lord is put to),
  `ride-la7-10.test.ts` (9: LA7.10's last ride from the lord's warning to victory, the mount and the next
  land behind the seam). `monarch-cards.test.ts` gains A7's turned fit (26 now), as the lead ordered on
  Dec 3, 2:37 AM MT, and `queen-cards.test.ts` holds the same test of G8: a mark kept by the test's hand
  leaves no room for the pair on the rider's bearing nor for its mirror; the card lays a turned pair, still
  its named angle apart, with room; no pair before it in the card's order had room.
- The loop test's stand (asked of the first agent, made by it in 154e2c2, merged): the table times G2 on a
  reference line (l.764 "except G2 uses an 8 L reference line") and her strike lasts the line's length over
  the ribbon's pace (l.578), so `queen-fight.test.ts` puts the rider, through the loop tests alone, a step
  from her edge on the bearing whose line to the rim is that length (read from l.764). MEASURED before the
  stand: phase I 9.30 s against the table's 8.96 s, with a line of 11.2 L.

### MEASURED

- The whole `npm test` on the tree of this rev before main d8ad8b5b was merged (cf6d7704, the first agent's 154e2c2, the Queen's files), ended 2:55 AM MT: 214 files passed, 2,934 tests passed, 0 failed, 35 skipped, exit 0 (`tsc --noEmit` is its second step); `npm run build` exit 0.
- The whole `npm test` on this rev's tree, which holds main d8ad8b5b (batch 1) and the first agent's 154e2c2, from 2:55 to 3:03 AM MT by this sandbox's clock (470 s): 249 files passed, 3,357 tests passed, 0 failed, 34 skipped, exit 0 (`tsc --noEmit` is its second step; alone before it: exit 0); `npm run build` exit 0 after it. In that run, under the whole suite's load, the three rides' files took 7.1 s (LA5.10, 8 tests), 7.8 s (LA6.10, 8 tests) and 7.8 s (LA7.10, 9 tests). src/data/MANIFEST.json is main's (DV15); I did not move it.
- A ride's own seconds, one test, in the run of the lords' folder alone (115 files, 322 passed, 0 failed): LA5.10 4.02 s and 3.46 s; LA6.10 4.46 s and 3.87 s; LA7.10 4.46 s and 3.49 s; the first agent's LA1.10 to LA4.10 3.12 s to 3.99 s. Vitest's own limit is 5 s.
- Merged since LORD 6 rev 1: the first agent's 9c96201 (the lord's body stands whole in the way-out check) and 154e2c2 (`LordCase.stand`). No card of lands 5 and 6 needed a change for 9c96201 (their tests pass as they were).

### PICKS (14: 13 in `src/sim/boss/lords/queen.ts`, each with its plan line in the code; 1 in `tests/sim/boss/lords/ride-la5-10.test.ts`, `ride-la6-10.test.ts` and `ride-la7-10.test.ts`)

1. G2 (l.575): legal floor for a copy is where her body would stand inside the wall.
2. G1 (l.564): the range is measured from the middle of her body.
3. G1 (l.565): the fan is drawn from her front foot.
4. G2 (l.576): the line is drawn from her front foot.
5. G3 (l.586): the ring is centred on the rider's own point (it is legal floor).
6. G5 (l.608): the copy stands to the left or the right of the screen, the farther from the rider, the left on a tie; turned about her by 32nds of a turn to legal floor.
7. G6 (l.619): the line is drawn from her front foot.
8. G6 (l.619): the copy stands its named offset from her body, square to the line, the side of the state's growing angle first.
9. G7 (l.632): the wind-up's keys stand evenly through the tell; her step between its two named keys is at an even pace.
10. G7 (l.630): what stops her is the ring's wall and the place where her body would meet the rider's.
11. G8 (l.641): the first sector lies on the rider's bearing, the second its named angle on; then the other side; then the pair turned by 32nds of a turn.
12. G8 (l.641): a copy stands on the middle bearing of each seam, at the sectors' reach.
13. G4 (l.597): the two marks stand square to the line from her to the rider, at the named radius from the ring's middle, her left first.
14. The limit of one ride on the machine's clock is raised from vitest's 5 s to 120 s in the three ride files of lands 5, 6 and 7 (no line of the plan; the lead's word of 2:37 AM MT). A number of the test, none of the game.

### NOT DONE

- G8's narrow seam (l.641) has no test of its own: inside its named radius the seam is already narrower than the room the frame asks (2 x 3.5 L x sin 17.5 degrees is 2.1 L, the safe gap), so no fixture of mine tells the rule from the clearance. STATED from the arithmetic, not MEASURED.
- G2's copies "inert for the first 0.30 s" and every copy's pose (hollow crown, torso, late bow) are the picture's; the rules hold a copy's place and its time.
- The copies wait for the contract's figures (B14) and her moments for V3 (CONTRACT 3 asks, rev 19); a lane's ends are round (H1).
- The soft shove of her body (l.28; addendum 008): built by others with t22.
- Addendum 009 (the lead's mail of 3:06 AM MT: a lord's ring clears the solid props inside its outer edge at the lock): the test on LA5.10 to LA7.10 that no part of a solid prop lies inside the outer edge after the lock waits for the first agent's rev LORD 009 (the frame's lock) and for main 83c5599a, which this rev does not hold.
- Land 8.

### QUESTIONS (each with my pick, built)

1. G5, "left or right ... whichever side is farthest from the rider" when she faces him: pick 6.
2. G7, when in the tell she steps and what stops her: picks 9 and 10.
3. G8, where the two sectors' axes point and where the torsos stand: picks 11 and 12.

## LORD 6 rev 1, Dec 3, 2026: the Ashen Monarch (land 6, Ashen Citadel)

### MANAGER

- Addendum 008, rule 7 (one line): the Monarch's body is read as l.28 writes it and, where l.28 is silent, as addendum 008 rules 1 to 4: A1 alone moves his body (down its lane, behind his lance's front, held inside the wall as the frame's run is), so it can come over a knight who stays in the lane, where the lance's front has already hurt him; I build no shove and no wayOut of my own, both are read when t22 lands.
- Addendum 007, rule 8 (one line): his ring is built as l.27 writes it (locked on the rider at the entrance by the frame); nothing of his moves it.

### What the rev holds

- `src/sim/boss/lords/monarch.ts` (new): his seven cards; `index.ts`: one import and
  `registerLord(MONARCH_LAND, monarch)`; `late.ts`: two line numbers in the comment of
  `crossing` mended (the wedge that crosses a fan, which A2 and A6 use; it was in LORD 5 rev 1). He calls no helpers and has no entry card; his section names no reset, so
  he stands through a break where the gate caught him.
  - A1 Furnace Lance: a lane from his front foot to its end or the wall's stop, and a fan behind the stop;
    he runs the lane behind the lance's front, which alone hurts; at the stop the lane is spent and the
    sparks' fan hurts for its time. Heavy once.
  - A2 Iron Thurible: in its range only; a fan from his front foot on the rider; a wedge as wide at the rim
    as the ball crosses it from his left edge to his right. Heavy. Out of range: the swing in reach after
    the approach, or the fallback.
  - A3 Bellows Close: two rings about the ring's middle round a clear belt; the outer front closes, a
    harmless gap, the inner front closes. Heavy once for both. Open in the last slot of Phase I.
  - A4 Rake the Furnace: a gash centred on the rider, along the line he steers (square to the line from the
    lord when he is still); a head is dragged down it; the wall clips it. Hit. The plain fallback; open in
    the last slot of Phase II.
  - A5 Ember Litany: four rings in two groups (on the rider and along his line; then to either side); the
    first pair hurts, a gap, the second pair; a point outside the wall is dropped. Crushing once. When A4
    follows, the dotted ring is kept live for its hold by the frame's `hold`, under the same one hit.
  - A6 Hung Chain: a disk on the rider and a fan behind the lord; the disk hurts and clears, a gap, then a
    wedge crosses the fan to its far edge. Heavy once for both.
  - A7 Last Draught: two tapered funnels from the rim to the hub, the first on the rider's bearing; a front
    runs down the first, a gap, a front runs down the second; the hub and the bend never fill. Crushing
    once. The signature: open.
- Tests (mine): `monarch-cards.test.ts` (25), `monarch-fight.test.ts` (6: the suite every lord is put to),
  `ride-la6-10.test.ts` (8: LA6.10's last ride from the lord's warning to victory, the mount and the next
  land behind the seam). `ride-la5-10.test.ts` and `ride-la6-10.test.ts` set the test's limit on the
  machine's clock to 120 s (a ride took 4.5 s of vitest's 5 s under the whole run; no number of the game).

### MEASURED

- The whole `npm test` on the tree of this rev (734b5d08 with the Monarch's files), ended 2:34 AM MT: 211 files passed, 2,891 tests passed, 0 failed, 35 skipped, exit 0 (`tsc --noEmit` is its second step); `npm run build` exit 0. It holds main d3960359 and the first agent's 8bffc41.
- CONTRACT 3 asks: B13 (the ring that shrinks) and V3 (a lord's own moments) are both in rev 18 (`work/CONTRACT-3-ASKS.md` on agent/phase2-map at 62a8224, l.80 and l.142, both CONFIRMED). Rev 19 (the mapper's mail of 2:41 AM MT by its clock): the lords' march rides the moment `step`; I keep that word.

### PICKS (13, all in `src/sim/boss/lords/monarch.ts`, each with its plan line in the code)

1. A1 (l.475): the rear cone is drawn from the middle of his body at the stop.
2. A2 (l.486): the range is measured from the middle of his body.
3. A2: the fan is drawn from his front foot.
4. A2 (l.489): what hurts is a wedge as wide at the fan's rim as the ball, crossing edge to edge.
5. A2 (l.491): it crosses from his left to his right.
6. A3 (l.497): two whole rings; the gate axis is the picture's.
7. A4 (l.508): for a still rider the gash lies square to the line from the lord to him.
8. A5 (l.519): for a still rider the line is the gate line, toward the gate.
9. A5 (l.519): an illegal point is a point outside the wall.
10. A5 (l.520): the dotted ring is the side against the state's growing angle first.
11. A6 (l.530, l.29): the cone is drawn from the middle of his body, straight behind the locked aim.
12. A6 (l.533): the lance crosses with the state's growing angle.
13. A7 (l.541): the first funnel lies on the rider's bearing, the second 125 degrees on; then the other side; then the pair turned by 32nds of a turn.

### NOT DONE

- A7's turned fit has no test of its own (the first pair fitted in every test).
- A lane, a gash and a funnel's edge are capsules or sectors: the contract has no rectangle (H1), so their ends are round.
- His own moments (V3) and the hazards' group that outlives its card (H2) wait for the cut of CONTRACT 3.
- The soft shove of his body (l.28; addendum 008): built by others with t22.
- Lands 7 and 8.

### QUESTIONS (each with my pick, built)

1. A1, the point the rear cone is drawn from: pick 1.
2. A2, how the ball crosses the fan and what of it hurts: picks 4 and 5.
3. A7, where the two funnels' axes point: pick 13.

## LORD 5 rev 1, Dec 3, 2026: the Winter Sovereign (land 5, Frostpeak Pass)

### MANAGER

- Addendum 008, rule 7 (one line): the Sovereign's body is read as l.28 writes it and, where l.28 is silent, as addendum 008 rules 1 to 4: he never leaves his stand and no card of his moves his body onto the knight, so the only meeting is the knight riding into him; the lords' way-out check counts his body as it does every lord's (frame.ts, the first agent's), and I build no shove and no wayOut of my own: both are read from B's shove and J's wayOut when t22 lands.
- Addendum 007, rule 8 (one line): his ring is built as l.27 writes it (8 L, locked on the rider at the entrance by the frame), and F3 draws its wall in once to 6.25 L (l.406 to l.413); nothing else of his moves the ring.

### What the rev holds

- `src/sim/boss/lords/sovereign.ts` (new): his seven cards and his `tend`; `index.ts`: one import and
  `registerLord(SOVEREIGN_LAND, sovereign)`; `late.ts` (new, my kinds file): what the lords of lands 5 to 8
  share (a card's times, the rider's steer, the first placement that leaves a way out with the kept marks). He calls no helpers (l.380) and never walks (every card is "Any range").
  - F1 Boreal Sweep: one mark, the fan of the whole sweep; in the strike a 0.75 L beam of fixed length turns
    from 40 degrees to his left to 40 degrees to his right at a steady pace, and only the beam hurts. Heavy.
  - F2 Needles in the Snow: three rings, on the rider and 2.2 L to either side of the line he steers (the
    line from the lord to him when he is still); a point outside the wall is dropped; they hurt from 0.22 s
    to 0.76 s of the strike. Hit. The plain fallback.
  - F3 Glacier Draws In: the one-time entry of Phase II (the frame's `entry`, slot -1). No danger mark; the
    future rim is a prop of kind `rim` (seam.ts shows it). In the strike the wall stands at the rider's outer
    edge or at 6.25 L, whichever is farther out, and only ever comes in; while he is outside the strike is
    held and no tell follows. Its own plain recovery, never open.
  - F4 Low Diamonds: two cuts from two diamonds 1.8 L apart, the first straight down the locked aim on the
    side the rider steers to, the second turned 35 degrees away; a 0.5 L head glides down each at 5.5 L per
    0.82 s; each is cut off where the wall stops it. Hit. Open (0.90 s) in the last slot of Phase I.
  - F5 Glass Faults: two ridges at a right angle from a corner on the rider, one toward the gate (or its
    nearest quarter-turn that leaves a way out), the other toward the ring's middle; live from 0.12 s.
    Crushing once. When F2 follows (Phase III), both ridges are kept live 1.30 s after the strike's end by the
    frame's `hold`, under the same one hit, and F2 drops a side ring that would shut the way out with them.
  - F6 Avalanche Gate: two banks of a 120-degree arc about the ring's middle, radius 6 L to 3.2 L, on the
    rider's bearing, a 36-degree gate between them; a 0.70 L front rolls from 6 L to 3.2 L in the strike.
    Heavy. Open (0.92 s) in the last slot of Phase II.
  - F7 Crown of Rime: two bands round a 1.8 L refuge, split at 4.05 L, out to the wall, one 75-degree wedge
    clear; the outer band hurts 0.00 to 0.45 s, the inner 0.90 to 1.50 s; Crushing once for both. The
    signature: open (1.10 s).
  - `tend`: when F3 was cut short before the wall stood (a Rise again in it, or the second gate reached in
    it), the wall still comes in, harmless, with no card.
- Tests (mine): `sovereign-cards.test.ts` (23: each card from tell to strike to recovery, the hold, the hits),
  `sovereign-fight.test.ts` (6: the suite every lord is put to, with a rider who rides at his plain speed to
  the nearest place the plan counts as safe), `ride-la5-10.test.ts` (8: LA5.10's last ride from the lord's
  warning to victory, the mount and the next land behind the seam).

### MEASURED

- `npx vitest run tests/sim/boss/lords/sovereign`: 2 files, 29 passed, 0 failed (after the merge of the frame at fed6072).
- ON T21 (main d3960359 merged at dffc23c, no conflict; the first agent's 8bffc41 merged at 1ae8474, index.ts mended: the Pharaoh's two lines, then the Sovereign's). The whole `npm test` on 1ae8474, ended 2:25 AM MT: 208 files passed, 2,852 tests passed, 0 failed, 35 skipped, exit 0 (`tsc --noEmit` is its second step); `npm run build` exit 0. The rev that is mailed differs from 1ae8474 by this report alone.
- Before T21: the whole `npm test` on c57f16d (the frame at fed6072), ended 2:07 AM MT: 182 files, 2,413 passed, 0 failed, 33 skipped; build exit 0. On dffc23c alone (T21 without 8bffc41) the first agent's ride of LA1.10 failed one test (his strikes no longer landed on the circling rider); 8bffc41 mends it in ride-suite.ts.
- From the data, by a probe: `lordKit(5)` ring 8 L, stand 4 L, rest 0.507 s; the three loops run 9.37, 10.07
  and 13.74 s, the table's (lord-suite, green); with the frame's reading the section gives entry F3 for
  Phase II, the War Bear (MO5-3) and land 6.
- Faults of the frame's reader that I found and the first agent mended (its BARON and FRAME revs): the Fight
  order of lands 5 and 7 threw on a one-time entry card; the reward line of lands 5 to 8 threw or gave no mount.

### STATED, not measured

- F7's wedge has 0.09 L to spare and F6's gate counts from radius 3.40 L (l.450, l.441; the checker's report). I did not run the checker again.

### PICKS (13, all in `src/sim/boss/lords/sovereign.ts`, each with its plan line in the code)

1. F1 (l.385): the cone is drawn from his front foot.
2. F1 (l.384, l.32): the mark is the cone of the whole sweep, its edges half a beam's width outside the beam's first and last middle lines.
3. F2 (l.395): an illegal point is a point outside the wall.
4. F2 after F5 (l.436, l.395): while the ridges are kept, a side ring that shuts the way out is dropped, one side, then the other, then both.
5. F3 (l.411): the wall has no pace of its own; it stands at the rider's outer edge and comes in with him.
6. F3 (l.411): no end of the wait; he waits as long as the rider stays outside.
7. F4 (l.417): the diamonds hang either side of his front foot, square to the aim; the first cut runs straight down the aim on the side the rider steers to, the second turns away from it.
8. F4: a still rider has no lateral direction; the lord's own right.
9. F5 (l.428): the corner is the rider's locked point.
10. F5 (l.428): the second ridge turns to the side the ring's middle is on, the other side next.
11. F6 (l.439, l.447, l.40): the gate lies beside the rider's bearing on the lord's side, its near edge on the rider's bearing at the most; the other side next, then on the rider.
12. F7 (l.450, l.960): the wedge is on the lord's bearing from the ring's middle, then turned by 32nds of a turn to the nearest that leaves a way out.
13. `tend` (l.411, l.43, l.376): the harmless rim reset when F3 was cut short.

### NOT DONE

- The events of the rim (the contract has none for a ring that changes; asks B13 and V3 are with the mapper). The rules move `ring.r`; nothing tells the screen but the state.
- F1, F6 and F7 are sectors and F4, F5 capsules: the contract has no rectangle, so a beam's or a ridge's end is round.
- The soft shove of his body (l.28; addendum 008): built by others with t22.
- Lands 6, 7 and 8.

### QUESTIONS (each with my pick, built)

1. F4, "the rider's locked lateral direction" and where the diamonds hang: pick 7.
2. F5, where the corner stands: pick 9 (the other reading, a corner beside him, puts him inside the elbow).
3. F6, where the gate lies in the arc: pick 11.
4. F7, "nearest legal bearing", nearest to what: pick 12 (the lord's, by l.960).
5. F3 has no end for a rider who stays outside, and the lord can be hit meanwhile: pick 6; a cap is the plan's to name.
