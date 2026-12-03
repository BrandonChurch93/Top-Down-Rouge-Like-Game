# CONTRACT 3: the asks, kept in one list

Kept by the mapper (`/root/phase1_mapper`) for the lead, on `agent/phase2-map`. A reads this file and cuts CONTRACT 3 once, after T21 LANDED; an ask that comes later waits for CONTRACT 4 (STATED: the lead's mail of Dec 3, 2026, 12:27 AM MT, rule 4 of wave 0).

How it is kept:

- The list starts as section 3.3 of `work/PHASE-2-MAP.md` (11 asks, read out of the gap by the mapper, none confirmed by an owner at the start).
- Each owner the column `For` names mails the mapper one line an ask by 1:15 AM MT: keep, strike or change, with the plan's file and line, and any ask the list lacks.
- A state here is one of: `open` (no word from the owner yet), `kept`, `changed` (the new words stand in the ask's cell, the old ones below the table), `struck` (with who struck it and why), `new` (an ask the first list lacked, with who asks).
- The column `Word` holds who said what and when (Mountain Time), STATED by that owner's mail. Where the mapper measured something on main, the cell says MEASURED and names the file and line.
- At 1:15 AM MT the mapper chases each silent owner once; at 1:30 AM MT the mapper mails the lead `ASKS <rev>`.

State of the list: SEED, written Dec 3, 2026, 12:29 AM MT on main `7d93ec3d`. No owner has answered yet.

## The asks

| # | For | The ask | Why | State | Word (who, when, the plan's file and line) |
|---|---|---|---|---|---|
| 1 | J, the lords | A fight's kind beyond the two (`BossKind` is `'giant' \| 'breaker'`, private to `src/sim/boss/kit.ts` l.30): a fight of more than one body (the data names "Twin Forge-Wardens"), a boss in the air (the Skylord), a boss that may leave (the Runner; an event for a fight that ends without a kill), a lord's phases, and events `lordKilled`, the mount won, the land opened | 176 fights and 8 lords | open | none yet |
| 2 | D, J, F | Hazard forms beyond the three: a shot that travels (with the swept test of `kit/05`, The rules of the game), a fuse and blast, a pool that stays, a dive, a break from under the ground; on a hazard, whether and when it lays a ground mark (M9 reads it); the tick a tell starts as an event (the scene's ask in INTEGRATION) | 83 cards that throw, 20 misread | open | none yet |
| 3 | D, C, F | On an enemy: a heading on `SpawnRequest` (D's ask) and its parent (the Splitter's brood); a body no weapon may hit for a while (the Burrower under the ground); the War Banner's rally on the bodies it reaches; the Plunderer's gold; an enemy's facing and size for the scene | the nine behaviours | open | none yet |
| 4 | D, J, B | A status an enemy or a boss lays on the rider, if a card of the plan names one. UNKNOWN: I read no card that does; D and J say | to be struck if none | open | none yet |
| 5 | sound, F | Events the 1,356 cues need and the 34 do not carry: a weapon fired (id and form), a status laid, a tell started and a strike landed (card), the rider's own (gallop, hurt holds). The sound owner gives the list from the data's cues; A adds only what no event of today can carry | M10 | open | none yet |
| 6 | G, lessons | For the screens: the banner found (found_banner), the land's rules (land_rules), the lesson's window as a named field of the state (today `director.own.lessonUntil`, D's ask), the source on `revived` | 5 run screens | open | none yet |
| 7 | B, saves, the store seams | `extra_try_used` in the run's state from the start, false; one raise routine that takes its source (STORES l.184); `run_schema_version` in the saved text | M11, M12 | open | none yet |
| 8 | E | A call of the cards at a Clear, in place of `cards.gainXp(state, ctx, 0, 'clear')` (E's ask) | INTEGRATION l.242 | open | none yet |
| 9 | H | Nothing new: `createSim` takes the cap row by name and `capRow` carries `ordinary` and `event` (`src/sim/contract/data.ts` l.130) | M6 | open | none yet |
| 10 | B | The mount in `RunStart` exists (`fixture.ts` l.34); what a mount changes in the rules, if anything | UNKNOWN: the plan's line not read | open | none yet |
| 11 | F | A weapon's swing visible to the scene (the scene's ask) | INTEGRATION l.243 | open | none yet |

## Asks the first list lacked

None yet.

## Struck

None yet.

## Who has answered

| Owner | Asks that name it | Answered (MT) | Chased at 1:15 |
|---|---|---|---|
| A, contract (reads, does not answer: the lead's word) | all | | |
| B, rider and field | 4, 7, 10 | | |
| C, weapons (and the helper) | 3 | | |
| D, enemies | 2, 3, 4 | | |
| E, cards, chests, relics | 8 | | |
| F, scene | 2, 3, 5, 11 | | |
| G, screens and app (lessons with the third screens hand) | 6 | | |
| H, riders | 9 | | |
| J, bosses (and the lords) | 1, 2, 4 | | |
| the sound owner | 5 | | |
| saves and the export code | 7 | | |
| the store seams and the packs | 7 | | |
