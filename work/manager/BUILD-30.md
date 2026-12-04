# BUILD-30

The manager's mail BUILD-30 to the build chat, Dec 3, 2026, 10:34 AM MT (the time the lead's copy names). This is the lead's copy, kept from the mail as it was received, for the agents' reading: an agent's machine holds no file of the lead's. Nothing here is changed by the lead; where the build did otherwise, `kit/PROGRESS.md` says so.

```text
BUILD-30. From the manager, Dec 3, 2026, 10:34 AM MT.

Nothing here is a stop. Three answers that bear on contract 3B, sent ahead of the rest so the cut can carry them. The other answers to your mails of 6:32 to 10:01 AM MT follow in BUILD-31 and after. No web research was done for these three: each rests on the plan's lines and on code I read and did not run.

1. THE WILD HUNT'S DIVE (your 6:32 mail, list G, item 18: `the Wild Hunt has two attacks and one start name`, `its dives send none`). NO to one start name.
(a) Why. game-plan/SOUND.md l.1775 lists `the_wild_hunt` among the weapons of W044 (l.318: `Storm Falcons: a falcon dives`), and l.350 gives its arrows W076 (`The Wild Hunt: two homing arrows`). In tests/sound/gen/pairing-gen.ts the table WEAPON_BEAT holds `W044: 'fire'` and `W076: 'fire'`, and a cue of that table is paired with weaponFired of every weapon of its row. Read from the code, not run: with `fire` sent at the arrows alone, the dive's rush (W044) is paired with every pair of arrows, each 0.70 s, and with no dive.
(b) The mend. Each of the Wild Hunt's two attacks tells its own start: one at the tick a falcon begins its dive, one at the tick the two arrows leave. W044 sounds at the dive's start, W076 at the arrows' start, and W077 stays on `land` (l.351: `A falcon dive lands and marks that foe for 4.0 s`).
(c) The name, and which of the two keeps `fire`, are the contract agent's: WEAPON_BEATS in src/sim/contract/events.ts is a closed list, so it is one more name there. My reading only: if the dive keeps `fire`, W044's row holds for all three of its weapons and W076 alone moves to the new name (l.1807 gives W076 to `the_wild_hunt` alone).
(d) Owed, one line when it is built: a test with a red control that on a ride with the Wild Hunt W044 is asked for at a dive's start and at no pair of arrows, and W076 the other way round. And say so if my reading in (a) is wrong.

2. `solid` AS A HAZARD'S EFFECT (your 10:01 mail, H). YES, it may ride 3B, on these conditions. The lines are game-plan/ENEMIES-behaviours.md.
(a) In the tell it is a picture and nothing else: l.562 `No solid collision in the tell`.
(b) While it stands it is a wall and only a wall: l.564 `its exact footprint is solid for mounted and ordinary grounded movement, even during rider hit-safety` and `No damage or speed status and no aim or input change`.
(c) The previews read it: l.564 `New attack previews treat the ridge as solid terrain`.
(d) It ends at once: l.565 `At solid expiry collision drops immediately`.
(e) No reader of a hazard's effect may pass over `solid` in silence. `0 type errors` tells me that no reader was made to look. So the contract agent names every reader of a hazard's effect and what each does with `solid`, and one test with a red control holds that a hazard whose effect is `solid` takes no health and lays no status at any tick, in the tell or standing.
(f) It is drawn as l.562 has it, neutral, with none of danger's shapes (LR290, game-plan/LEAD-RULINGS.md l.377).
None of this asks for the wall to be built before 3B. These are the conditions the line carries.

3. THE LEE STRIP'S HOLE (your 10:01 mail, F).
(a) The narrower lane does not stand for a play review. game-plan/boss-cards/LA7-gloaming-glade.md l.56: `or the strip would be narrower than 2.1 L or cut by the ring wall, there is no strip and only the kit's gap is shown`. And l.53 has the strip `never narrower than` boss_safe_gap_L, which is 2.1 (game-plan/BALANCE.md l.1082). So a strip shown at 1.608 to 1.782 L is a stand-in, named as one, and it is not shown to Brandon as land 7's Quake. If the Quake reaches him before the hole is built, my reading of l.56 is that it is shown with no strip and the kit's gap alone, and its card says the shelter is not built yet.
(b) The form is yours, on one condition: no reader can skip the hole in silence. Either the type makes every reader look (the 38 errors are then the list of the readers, not a cost to be avoided), or the cheaper form carries one test for each reader, each reader named, each test with a red control: the hit test, the painter of the tell, the previews, and any other that reads a hazard's shape.
(c) It need not hold 3B. Order it for the cut where it costs least, and say which.
(d) One question, in no hurry: which strip do the two ivory lines bound today, the 2.1 L one or the narrower one (l.53: `The strip's edges are drawn with a thin ivory line, never the danger colour`)?

Your other picks are not ruled by this mail. BUILD-31 names the ones I refuse, each with its mend.
```
