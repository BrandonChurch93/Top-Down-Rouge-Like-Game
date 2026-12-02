# BALANCE-weapons: every number for the 18 weapons, 18 evolved forms and 6 fusions

Written Nov 28, 2026 (Mountain Time) by the weapon numbers writer for the round 5 plan. Every number here is a PROPOSAL unless it is labelled otherwise. MEASURED numbers come from `game-plan/model/check_weapons.py`; its full output is `game-plan/model/check_weapons_output.txt`. STATED facts about other games link to a page I opened myself on Nov 28, 2026. UNKNOWN marks what I could not find. A figure that rests on an assumed input (how often a cast lands, how many bodies a crowd holds, a block rate, a share of couched attacks) is a model assumption, UNKNOWN until play (LR90).

How to verify: run `python3 game-plan/model/check_weapons.py`. It reads nothing from this file: the rows (`R`), the fusion rows (`F`), the return shares (`LONE`), the kind budgets and rank multipliers (`KINDS`, `RANK_MULT`), the status values and the minute-ten relic rates are typed into the script by hand and must match the tables here. It checks one target, crowd and boss in reach for every row and fusion against 10 percent and exits with an error when one fails. It also prints the first-minute fixture, the minute-ten kind-model comparison and the screen-load estimates. It does not test animation timing, collision shapes, aim, enemy spacing, the boss in the model column, screen load, or whether a Markdown change was copied into the script.

Fixed and carried in unchanged (STATED in `BALANCE.md` and `research/round5/briefs/NUMBERS-BRIEF.md`): knight 100 health and 4.0 L/s; damage classes Graze 5, Hit 10, Heavy 20, Crushing 35; health Fodder 8, Light 20, Medium 45, Heavy 110, Elite 650, Boss 2,200, Lord 20,000; 6 weapon and 6 relic slots; five ranks; the kind budgets of `BALANCE.md` section 3 with rank multipliers 1.00, 1.35, 1.75, 2.20, 2.70 (`weapon_rank_mult`) and evolved 4.5 x with 1.3 x targets (`weapon_evolved_mult`, `weapon_evolved_targets`).

Owned elsewhere and used here as written: status values, relic and stat formulas, crit and mutation numbers are in `BALANCE-build.md` (build numbers writer); body sizes, screen size and steering in `BALANCE-feel.md` (feel numbers writer); D14 boss numbers in `BALANCE.md` (`boss_kill_proc_every_share` 0.04, `boss_crowd_count` 5); the lone-target rule for chains and bounces is lead ruling LR78 in `LEAD-RULINGS.md`, set out below.

## How to read a weapon section

- Every damage number is HP per hit at rider level 1 before rider, relic and upgrade bonuses. A build agent multiplies it only by the formulas in `BALANCE-build.md` (stat order and limits); never by the rank or evolved multipliers again.
- Cooldowns are start to start in seconds. `period = max(cooldown_min_s, row cooldown / (1 + attack speed))` as `BALANCE-build.md` gives it.
- Settings are named `w_<key>_<stat>`: a list of five values, one per rank, and `w_<key>_<stat>_evolved` for the evolved form. Fusions use `f_<key>_<stat>`, one value each. The word none in a row means the setting does not apply to that row.
- The Rank adds list under each table says exactly which settings change at that rank, so the card text for the rank can be written from it.
- Each section ends with its DPS check: one target alone in reach, the kind's typical crowd, and a boss in reach (checked against the one-target budget, LR82), plus the boss in the model as an unchecked assumption. A row more than 10 percent off is named and its reason given.

Item IDs (STATED by the catalogue writer by message, Nov 28, 2026) and setting keys:

| Weapon | Item ID | Setting key | Fusion | Item ID | Setting key |
|---|---|---|---|---|---|
| Greatsword | `greatsword` | greatsword | Unbroken Charge | `unbroken_charge` | unbroken |
| Knight's Lance | `knight_lance` | lance | Stormward Snares | `stormward_snares` | stormward |
| Spiked Flail | `spiked_flail` | flail | Frostfire Maelstrom | `frostfire_maelstrom` | frostfire |
| Longbow | `longbow` | longbow | The Wild Hunt | `the_wild_hunt` | wildhunt |
| Fireball | `fireball` | fireball | Cathedral of Dawn | `cathedral_of_dawn` | cathedral |
| Cinder Hatchets | `cinder_hatchets` | hatchets | Comet Flail | `comet_flail` | comet |
| Pyre Nova | `pyre_nova` | pyre | | | |
| Frost Horn | `frost_horn` | horn | | | |
| Rime Glaive | `rime_glaive` | glaive | | | |
| Iron Bulwark | `iron_bulwark` | bulwark | | | |
| Iron Snares | `iron_snares` | snares | | | |
| Thunder Bell | `thunder_bell` | bell | | | |
| Rune Stones | `rune_stones` | runestones | | | |
| Storm Falcons | `storm_falcons` | falcons | | | |
| Censer | `censer` | censer | | | |
| Saint's Ray | `saints_ray` | ray | | | |
| Blight Curse | `blight_curse` | curse | | | |
| Plague Mire | `plague_mire` | mire | | | |

## Rules shared by every weapon

### Kinds and budgets

The 18 kind assignments were agreed with the balance modeller by message on Nov 28, 2026; two changed after that and were sent back to them (Thunder Bell single, Saint's Ray half sweep and half field).

| Weapon | Kind | Weapon | Kind |
|---|---|---|---|
| Greatsword | sweep | Iron Bulwark | burst |
| Knight's Lance | line | Iron Snares | burst |
| Spiked Flail | orbit | Thunder Bell | single |
| Longbow | single | Rune Stones | chain |
| Fireball | burst | Storm Falcons | single |
| Cinder Hatchets | line | Censer | field |
| Pyre Nova | burst 50 %, field 50 % | Saint's Ray | sweep 50 %, field 50 % |
| Frost Horn | sweep | Blight Curse | chain |
| Rime Glaive | line | Plague Mire | field |

- A blended weapon's budget is the share-weighted sum of its kinds' budgets (arithmetic in the script, function `budget`).
- What counts inside a weapon's DPS (agreed with the build numbers writer and the balance modeller): Bleed and Burn from its own hits; Smite inside its boss DPS as a named bonus. Rot and Shock help every weapon and are shown as a separate amplifier line in the last minute check. Chill, Freeze, push and root add no budgeted damage.
- Rule for a miss: one target, crowd and boss in reach must be within 10 percent. The one-target figure may be under by more only where the section says what the weapon gives back; none does.
- Boss columns (LR82): Boss in reach is arithmetic from the rows, every cast landing on a boss that stays in reach, LR78 returns counted, and is checked within 10 percent of the kind's one-target budget, raised only by a named bonus with its reason (Smite, which acts only on elites, giants, bosses and lords; the evolved Longbow's big-target bonus; for the Lance and Unbroken Charge the bonus is Smite on the couched share only). Boss in the model is that figure times the kind's boss share from `BALANCE.md` section 3 (single 1.0, line 1.0, sweep 0.9, burst 0.8, orbit 0.6, field 1.0, chain 0.7): how much of a fight the model assumes the weapon reaches the boss. It is a model assumption, UNKNOWN until play, and nothing is checked against it. No rule lowers a weapon's damage on a boss because of its kind.
- Every row passes (MEASURED: the script prints no row outside 10 percent and exits with an error if one is).

### Aim in numbers

- `aim_reach_nearest_L` = 7.0 (L): reach for Nearest and for the first target of Nearest-then-chain weapons, measured centre to centre.
- `aim_reach_strongest_L` = 7.0 (L): reach for Strongest (Storm Falcons, The Wild Hunt's marks).
- `aim_reach_densest_L` = 6.0 (L): the densest-group search reaches spots whose centre is within this distance.
- `aim_view_margin_L` = 1.0 (L): a foe is a target only while its centre is inside the view plus this margin, on every device shape (agreed with the feel numbers writer).
- `aim_densest_grid_L` = 0.5 (L): the densest-group search tests spots on this grid round the knight and picks the spot whose attack radius holds the most foe centres; ties go to the nearer spot, then the older foe at it (systems section 3).
- `aim_strongest_rule` = elites, giants, bosses and lords first, then most health left (rule): ties nearer, then older.
- Facing, Around the knight and Fixed pattern weapons fire on every cooldown even with no foe near, as the Whip does in Vampire Survivors ([Whip](https://vampire.survivors.wiki/w/Whip) cuts on its timer).
- `aim_hold_when_empty` = yes (yes/no): a Nearest, Densest or Strongest weapon with nothing in reach keeps its cooldown full and fires on the first frame a foe enters reach. It never fires at nothing, so no attack is wasted on an empty screen.

### Attack speed and animation

- `weapon_anim_scale_rule` = scale only when short (rule): the attack animation (wind-up, hit span, end) keeps its authored length unless the period is shorter than the end time; then every timing of that attack is multiplied by period divided by the end time.
- Attack speed shortens cooldowns, pulses, peals, dives, drops, the Censer's tick and the Flail's circle. It does not change Plague Mire's 0.50 s tick, lob time, glaive flight, couch time, status timers or roots.

### Hits and re-hits

- `weapon_rehit_gate_s` = 0.50 (s): a weapon shape that stays live (Flail ball, glaive, stone) cannot hit the same foe twice inside this time; the glaive's out and back legs count as separate passes.
- A cut, gust, ring, wave, beam pass, blast, snap or bolt hits each foe at most once.
- Hits are tested against the foe's hurt radius from `BALANCE-feel.md`.

### Elites, giants, bosses and lords

- Damage: every weapon deals its full damage to elites, giants, bosses and lords unless its section names a bonus.
- Push: every weapon push and pull on a Heavy regular, elite, giant, boss or lord follows the recipient table in `BALANCE-build.md` (status section, LR67 and LR80), which sets the share by class and pose, including no movement during a planted tell or strike. No weapon here pushes past that table.
- Root: kept apart from push. Regulars take the full root; elites take half in any state (`elite_push_root_share` 0.50 of root duration); giants, bosses and lords follow the same recipient table in `BALANCE-build.md`.
- Chill and Freeze on them follow the same recipient table in `BALANCE-build.md` (`boss_freeze_resistance`).
- Aim: Strongest picks them first; Nearest and Densest treat them as ordinary bodies, except that a boss counts as `boss_crowd_count` 5 foes for an effect that grows with the number of foes near (no weapon here grows that way, so the count only matters to the densest-group search, where a boss counts as 5 foe centres).

### Chains and bounces with nowhere to go (LR78, LR82)

This rule holds for every chain and bounce weapon: Thunder Bell's evolved chain, Rune Stones, Blight Curse and Stormward Snares.

- Unit: one first strike and what follows from it, each with its own list of bodies hit: one stone and its bounces, one bolt and its chain, one curse cast and its jumps. Two stones of one cast, or five bolts of one peal, are five separate strikes with five lists.
- A jump or bounce goes to the nearest body in its reach that this strike has not hit. Reach: Doom Bell 2.5 L (`w_bell_chain_range_L_evolved`), Blight Curse 2.5 L (`w_curse_jump_range_L`), Stormward Snares 2.5 L (`f_stormward_jump_range_L`), Rune Stones 2.5 L (`w_runestones_bounce_reach_L`), measured from the body last hit, centre to centre. Ties: nearest first, then the lowest spawn id.
- When there is no unhit body in reach, the unused jumps return at once to the body last hit (for a chain that went A then B and ran out, the returns land on B). Each return is drawn leaving and coming back, one per jump gap of the weapon (`w_curse_jump_gap_s`, 0.08 s for the Bell chain and Stormward bolts; a Rune Stone uses 0.08 s too), then the chain ends. A return is drawn and heard, so the weapon never looks quiet on a lone boss, giant, elite or lord.
- Damage of the returns: all returns of one strike together deal exactly the weapon's `lone_return_total_share` of the damage this strike's first hit dealt to the body they land on, after that hit's own critical roll and bonuses, split evenly across the returns. A return rolls nothing of its own, adds no status (no Bleed, Shock, Rot or Chill), sets off no effect that acts on a hit, and takes no further bonus (no Shock, Smite, Rot or opening bonus on top).
- The chain stays alive until its returns are drawn; if the body dies or is gone first, the returns left are dropped.
- A bouncing stone that passes through the same body again counts as a return. `weapon_rehit_gate_s` does not apply to returns.
- `boss_chain_rehit_share` is removed (LR78). `lone_return_total_share` is the name the rulings and `ENEMIES-bosses.md` use for the family; each weapon carries its own value below.
- `w_bell_lone_return_total_share` = 0.10 (share): Doom Bell, per bolt: the returns of one bolt's chain; ranks 1 to 5 have no chain.
- `w_runestones_lone_return_total_share` = 0.03 (share): Rune Stones, per stone, every rank and evolved.
- `w_curse_lone_return_total_share` = 0.05 (share): Blight Curse, per cast, every rank and evolved; a Pestilence burst born on a lone target counts as a return of the cast that cursed it.
- `f_stormward_lone_return_total_share` = 0.10 (share): Stormward Snares, per bolt: the returns of one bolt's two jumps.

Why the values are small: a boss in reach already takes every first strike at the full one-target rate, so the returns can add little before the one-target budget is passed (MEASURED from the rows: the boss in reach column of each section). D14's other two rules stand: a kill effect on a boss goes off once for every 4 percent of its health taken (`boss_kill_proc_every_share`), and a boss counts as `boss_crowd_count` 5 foes.

### Time in ticks (LR86)

A length of T seconds lasts ceil(T x 60) ticks, never shorter than written, and a timer counts ticks from the tick it starts. Tick counts are worked in whole thousandths of a second, so 0.05 s is 3 ticks, never 4 by a rounding slip: 0.08 s is 5 ticks, 0.10 s 6, 0.12 s 8, 0.15 s 9, 0.22 s 14, 0.25 s 15, 0.30 s 18, 0.50 s 30.

### Attack timing, all weapons

The table gives wind-up, hit span and end for one attack at its authored length. Angles are measured from the facing, positive to the knight's left.

| Weapon key | Wind-up (s) `w_<key>_windup_s` | Hit span (s) `w_<key>_hit_s` | Attack ends (s) `w_<key>_anim_s` | Angles and path | Follows the knight |
|---|---|---|---|---|---|
| greatsword | 0.12 | 0.15 | 0.65 | Cut 1 (left side) sweeps from (arc minus 10) deg left of facing to 10 deg right, hit from 0.12 to 0.27 s; cut 2 (right side) mirrors it, hit from 0.40 to 0.55 s. Evolved: the third cut is a full circle starting on the facing and turning clockwise, hit from 0.70 to 0.95 s, end 1.05 s. | Yes, both cuts are centred on the knight every frame |
| lance | 0.1 | 0.12 | 0.35 | Jab: a straight lane on the facing, hit from 0.10 to 0.22 s. Couched thrust: wind-up 0.08 s, hit from 0.08 to 0.23 s, end 0.40 s. | Yes, the lane is fixed to the knight while it is live |
| flail | 0 | see path | continuous | Continuous: the ball starts on the facing when the weapon is taken and turns clockwise one full circle per `w_flail_period_s`; it never stops. | Yes |
| longbow | 0.15 | see path | 0.3 | Draw 0.15 s, the arrow leaves at 0.15 s straight at the target's position at release (no lead), and hits on contact. | No, the arrow flies on its own |
| fireball | 0.2 | 0.2 | 0.3 | Cast 0.20 s, then a lob that always takes 0.50 s to land on the chosen spot (speed is distance over 0.50 s), then the blast is live for 0.20 s. | No, the blast stays where it lands |
| hatchets | 0.1 | see path | 0.25 | All hatchets leave at 0.10 s, spread evenly across the fan centred on the facing (3 in 30 deg: minus 15, 0, plus 15). | No |
| pyre | 0.25 | 0.6 | 0.95 | The ring grows from 0.5 L to its last radius between 0.25 and 0.85 s; the ring band is 0.5 L thick; each foe is hit once per ring. Evolved: the second ring starts 0.50 s after the first. | Yes, the ring's centre moves with the knight |
| horn | 0.2 | 0.25 | 0.55 | The cone opens on the facing, half its angle each side, live from 0.20 to 0.45 s; each foe in it once per gust. | Yes |
| glaive | 0.1 | see path | 0.25 | Thrown at 0.10 s toward the target's position, flies straight out its throw distance, then flies back toward the knight's current position at the same speed. | The return leg homes on the knight |
| bulwark | 0.1 | 0.3 | 0.4 | The wave grows from 0.3 L to its radius between 0.10 and 0.40 s; each foe once per wave. | Yes |
| snares | 0.1 | 0.1 | 0.2 | Dropped at 0.10 s, armed 0.30 s after landing; a snap is live for 0.10 s. Ranks: a line straight behind the knight, first snare 0.8 L behind, then every 0.9 L. Evolved: four snares at 2.2 L round the knight at 45, 135, 225 and 315 deg from the facing. | No, snares stay on the ground |
| bell | 0.25 | 0.1 | 0.4 | The bell tolls over the knight for 0.25 s, then every bolt lands at once and is live 0.10 s. Evolved chain jumps land 0.08 s later. | No |
| runestones | 0.12 | see path | 0.25 | Stones leave at 0.12 s on the facing: 1 stone at 0 deg; 2 at plus and minus 6 deg; 3 at 0 and plus and minus 10 deg. | No |
| falcons | 0.3 | 0.08 | 0.9 | Each falcon circles 1.2 L from the knight; a dive rises for 0.30 s, flies to the target at 12 L/s, strikes for 0.08 s, then returns. Dives of different falcons are spread evenly across the dive cooldown. | Falcons circle the knight; a dive leaves him |
| censer | 0 | see path | continuous | Continuous circle; a tick every `w_censer_tick_s` hits each foe inside once. | Yes |
| ray | 0.15 | see path | continuous | The beam appears on the facing at 0.15 s and turns one full circle clockwise in `w_ray_sweep_s`, then rests until the cooldown ends; the start angle is fixed when it appears and the beam does not re-aim. Evolved: two beams 180 deg apart, each turning a full circle. | Yes, the beam's root moves with the knight |
| curse | 0.2 | see path | 0.3 | Cast 0.20 s, strikes the first foe at 0.20 s, then one jump every 0.08 s. | No |
| mire | 0.3 | see path | 0.25 | A pool bubbles for 0.30 s (weapon colour, never enemy danger colour), then ticks every 0.50 s for its life. | No |


## Weapon 1. Greatsword

Kind: sweep 100 %. Budget at rank 1: 9.00 DPS on one target, 27.0 on the kind's typical crowd (3.00 targets), 8.10 on a boss in the model (kind share, assumption); evolved: 40.5 / 158.0 / 36.5 (arithmetic from `BALANCE.md` section 3: rank multipliers 1.00, 1.35, 1.75, 2.20, 2.70, evolved 4.5 x and 1.3 x targets).

Each attack is two cuts, left side then right side, each crossing the front; a foe takes at most one side cut in one attack (the first that reaches it), LR82. Crimson Oath adds a full circle as the third cut, a hit of its own, so every third cut is a full circle as the systems file says.

| Row | Damage per cut (HP) `w_greatsword_damage` | Cooldown (s) `w_greatsword_cooldown_s` | Arc of each side cut (deg) `w_greatsword_arc_deg` | Radius (L) `w_greatsword_radius_L` | Bleed timer per stack (s) `w_greatsword_bleed_s` | Third cut a full circle (yes/no) `w_greatsword_circle_cut` |
|---|---|---|---|---|---|---|
| Rank 1 | 9 | 1.1 | 110 | 2 | 3 | none |
| Rank 2 | 12 | 1.1 | 110 | 2 | 3 | none |
| Rank 3 | 14 | 1.05 | 120 | 2 | 3.5 | none |
| Rank 4 | 16 | 0.9 | 120 | 2 | 3.5 | none |
| Rank 5 | 18 | 0.85 | 125 | 2 | 4 | none |
| Evolved | 21 | 1.15 | 125 | 2 | 4 | yes |

- `w_greatsword_cuts` = 2 (count): side cuts per attack at every rank; the evolved form adds the circle as cut 3.
- `w_greatsword_overlap_deg` = 20 (deg): the two side cuts overlap across the front by this much so the front has no gap; a foe takes at most one side cut in one attack (the first that reaches it), LR82.
- `w_greatsword_bleed_stacks_per_hit` = 1 (stacks): every cut that lands adds one Bleed stack, from rank 1 (Bleed values in `BALANCE-build.md`: 3 stacks, 0.04 of the hit per second per stack).
- Most bodies alive: 2 cut arcs (3 evolved), never more than one attack at once.

Rank adds:

- Rank 2: damage 9 to 12.
- Rank 3: damage 12 to 14, cooldown 1.10 to 1.05 s, arc 110 to 120 deg, Bleed 3.0 to 3.5 s.
- Rank 4: damage 14 to 16, cooldown 1.05 to 0.90 s.
- Rank 5: damage 16 to 18, cooldown 0.90 to 0.85 s, arc 120 to 125 deg, Bleed 3.5 to 4.0 s.
- Evolved (Crimson Oath, needs Whetstone): damage 21 per cut, third cut a full circle of 2.0 L, cooldown 1.15 s (three cuts take 1.05 s).

Aim: Facing. Fires on every cooldown. Stats: Damage yes; Attack speed yes; Area scales the radius, not the arc; Projectile count, Duration, Projectile speed and pierce do nothing; Critical hits roll per cut per foe. Big targets: full damage; a boss takes one side cut per attack, and the evolved circle as its own hit.

Evolved play change: the knight no longer has to keep foes in front; riding through a ring of foes now clears all round him once a second.

Research and choice: STATED, the Whip deals 10 every 1.35 s, gains a second lash behind at level 2, then 5 damage on most levels and 10 percent area at levels 4 and 6, and ignores Speed and Duration ([Whip](https://vampire.survivors.wiki/w/Whip)); Bloody Tear deals 40 with 2 lashes and 130 percent area ([Bloody Tear](https://vampire.survivors.wiki/w/Bloody_Tear)). I give both sides from rank 1 and spend the ranks on damage, speed and a wider arc. The player feels a sword that covers his front from the first second, where the Whip leaves one side open until level 2.

| Row | One target | Budget | Off (percent) | Crowd | Budget | Off (percent) | Boss in reach | Limit | Off (percent) | Named bonus | Boss in the model (assumption) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Rank 1 | 9.2 | 9.0 | +2 | 27.5 | 27.0 | +2 | 9.2 | 9.0 | +2 | none | 8.2 |
| Rank 2 | 12.2 | 12.2 | +1 | 36.7 | 36.5 | +1 | 12.2 | 12.2 | +1 | none | 11.0 |
| Rank 3 | 15.0 | 15.8 | -5 | 49.2 | 47.2 | +4 | 15.0 | 15.8 | -5 | none | 13.5 |
| Rank 4 | 19.7 | 19.8 | -1 | 64.5 | 59.4 | +9 | 19.7 | 19.8 | -1 | none | 17.7 |
| Rank 5 | 23.3 | 24.3 | -4 | 79.6 | 72.9 | +9 | 23.3 | 24.3 | -4 | none | 21.0 |
| Evolved | 39.0 | 40.5 | -4 | 165.5 | 158.0 | +5 | 39.0 | 40.5 | -4 | none | 35.1 |

Check: all rows within 10 percent. The evolved crowd figure counts the circle as extra hits on foes the side cuts already reached.

## Weapon 2. Knight's Lance

Kind: line 100 %. Budget at rank 1: 9.00 DPS on one target, 22.5 on the kind's typical crowd (2.50 targets), 9.00 on a boss in the model (kind share, assumption); evolved: 40.5 / 131.6 / 40.5 (arithmetic from `BALANCE.md` section 3: rank multipliers 1.00, 1.35, 1.75, 2.20, 2.70, evolved 4.5 x and 1.3 x targets).

Each attack is a Jab or, if the knight has ridden straight long enough, a Couched Thrust. Riding straight means moving at 50 percent of riding speed or more with the heading inside 25 deg of the heading when the couch began. When a couched thrust fires, the couch clock starts again.

| Row | Jab damage (HP) `w_lance_jab_damage` | Couched damage (HP) `w_lance_couch_damage` | Cooldown (s) `w_lance_cooldown_s` | Straight riding to couch (s) `w_lance_couch_s` | Jab lane length (L) `w_lance_jab_length_L` | Couched lane length (L) `w_lance_couch_length_L` | Smite on couched hits (yes/no) `w_lance_couch_smite` | End burst damage (share of couched damage) `w_lance_burst_share` | End burst radius (L) `w_lance_burst_radius_L` |
|---|---|---|---|---|---|---|---|---|---|
| Rank 1 | 10 | 17 | 1.5 | 1 | 2.2 | 4 | no | none | none |
| Rank 2 | 13 | 23 | 1.5 | 1 | 2.2 | 4 | no | none | none |
| Rank 3 | 15 | 26 | 1.4 | 0.8 | 2.2 | 4 | yes | none | none |
| Rank 4 | 18 | 31 | 1.35 | 0.8 | 2.4 | 4.5 | yes | none | none |
| Rank 5 | 24 | 34 | 1.3 | 0.6 | 2.4 | 4.5 | yes | none | none |
| Evolved | 30 | 50 | 1.2 | 0.5 | 2.6 | 12 | yes | 0.5 | 1.2 |

- `w_lance_lane_width_L` = 0.6 (L): width of the jab lane and the couched lane.
- `w_lance_jab_pierce` = 1 (count): a jab hits the first foe in its lane and one more behind it.
- `w_lance_couch_pierce` = all (count): a couched thrust hits every foe in its lane.
- `w_lance_couch_turn_deg` = 25 (deg): heading change that breaks the couch.
- `w_lance_couch_min_speed_share` = 0.50 (share of riding speed): slower than this breaks the couch.
- `w_lance_far_share_evolved` = 0.50 (share): Sunderlance's line past 4.5 L from the knight deals this share of couched damage.
- `w_lance_burst_at_evolved` = where the line leaves the view, or 12.0 L (rule): the light burst sits at the far end of the line, clipped to the view edge.
- Most bodies alive: 1 lane (lane plus 1 burst evolved).

Rank adds:

- Rank 2: jab damage 10 to 13, couched damage 17 to 23.
- Rank 3: jab 13 to 15, couched 23 to 26, cooldown 1.50 to 1.40 s, couch time 1.0 to 0.8 s, Smite on couched hits.
- Rank 4: jab 15 to 18, couched 26 to 31, cooldown 1.40 to 1.35 s, jab lane 2.2 to 2.4 L, couched lane 4.0 to 4.5 L.
- Rank 5: jab 18 to 24, couched 31 to 34, cooldown 1.35 to 1.30 s, couch time 0.8 to 0.6 s.
- Evolved (Sunderlance, needs Gilded Spurs): jab 30, couched 50, cooldown 1.20 s, couch 0.5 s, jab lane 2.6 L; the couched thrust pierces a 12.0 L line (half damage past 4.5 L) and ends in a light burst of 1.2 L radius for half the couched damage.

Aim: Facing. Fires on every cooldown. Stats: Damage yes; Attack speed shortens the cooldown, not the couch time; Area scales jab and couched lane length and width, not Sunderlance's 12.0 L line; Projectile count, Duration, Projectile speed and pierce do nothing; Critical hits per foe. Big targets: full damage plus Smite on couched hits from rank 3 (named bonus). The script takes the couched share as exp(minus couch time / 2.0 s), the same in waves and on a boss; this share is a model assumption, UNKNOWN until play.

Evolved play change: one straight ride clears a whole lane across the screen, so the player lines foes up instead of circling them.

Research and choice: STATED, the Knife deals 6.5 every 1.0 s in the faced direction and grows by more knives and pierce at levels 5 and 8, and ignores Duration ([Knife](https://vampire.survivors.wiki/w/Knife)). The lance trades the Knife's count for a reward for riding straight: the same cooldown hits 1.7 times harder when couched. The player feels the charge, which no Vampire Survivors weapon asks of him.

| Row | One target | Budget | Off (percent) | Crowd | Budget | Off (percent) | Boss in reach | Limit | Off (percent) | Named bonus | Boss in the model (assumption) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Rank 1 | 9.5 | 9.0 | +6 | 20.7 | 22.5 | -8 | 9.5 | 9.0 | +6 | none | 9.5 |
| Rank 2 | 12.7 | 12.2 | +5 | 27.8 | 30.4 | -9 | 12.7 | 12.2 | +5 | none | 12.7 |
| Rank 3 | 16.0 | 15.8 | +1 | 35.5 | 39.4 | -10 | 17.5 | 17.2 | +1 | Smite | 17.5 |
| Rank 4 | 19.8 | 19.8 | -0 | 48.6 | 49.5 | -2 | 21.6 | 21.6 | -0 | Smite | 21.6 |
| Rank 5 | 24.2 | 24.3 | -1 | 60.0 | 60.8 | -1 | 26.5 | 26.6 | -1 | Smite | 26.5 |
| Evolved | 38.0 | 40.5 | -6 | 129.4 | 131.6 | -2 | 41.9 | 44.7 | -6 | Smite | 41.9 |

Check: all rows within 10 percent; rank 3 crowd is at the edge (minus 10 percent) because the couch lane is still 4.0 L.

## Weapon 3. Spiked Flail

Kind: orbit 100 %. Budget at rank 1: 5.00 DPS on one target, 20.0 on the kind's typical crowd (4.00 targets), 3.00 on a boss in the model (kind share, assumption); evolved: 22.5 / 117.0 / 13.5 (arithmetic from `BALANCE.md` section 3: rank multipliers 1.00, 1.35, 1.75, 2.20, 2.70, evolved 4.5 x and 1.3 x targets).

A ball on a chain circles the knight without stopping. Morning Star of Ruin has two balls opposite each other (the systems file rules two, and the icon is redrawn to two).

| Row | Damage per ball hit (HP) `w_flail_damage` | One full circle (s) `w_flail_period_s` | Chain (ball centre from knight) (L) `w_flail_chain_L` | Balls (count) `w_flail_balls` | Rot timer (s) `w_flail_rot_s` |
|---|---|---|---|---|---|
| Rank 1 | 8 | 1.6 | 1.6 | 1 | 3 |
| Rank 2 | 9 | 1.35 | 1.6 | 1 | 3 |
| Rank 3 | 11 | 1.35 | 1.8 | 1 | 3.5 |
| Rank 4 | 12 | 1.15 | 1.8 | 1 | 3.5 |
| Rank 5 | 15 | 1.15 | 1.8 | 1 | 4 |
| Evolved | 13 | 1.15 | 2.1 | 2 | 4 |

- `w_flail_ball_radius_L` = 0.35 (L): ball hit radius; Area scales it.
- `w_flail_rot_stacks_per_hit` = 1 (stacks): every hit renews Rot from rank 1 (Rot +0.08 damage taken, in `BALANCE-build.md`).
- `w_flail_rot_bonus_evolved` = 0.12 (share): Morning Star's heavier Rot replaces the ordinary +0.08 on foes it hits (agreed with the build numbers writer).
- Most bodies alive: 1 ball (2 evolved).

Rank adds:

- Rank 2: damage 8 to 9, one circle 1.60 to 1.35 s.
- Rank 3: damage 9 to 11, chain 1.6 to 1.8 L, Rot 3.0 to 3.5 s.
- Rank 4: damage 11 to 12, one circle 1.35 to 1.15 s.
- Rank 5: damage 12 to 15, Rot 3.5 to 4.0 s.
- Evolved (Morning Star of Ruin, needs Whetstone): two balls, damage 13 each, chain 2.1 L, Rot +0.12.

Aim: Around the knight. Stats: Damage yes; Attack speed shortens the circle; Area scales chain and ball; Projectile count does nothing (two balls stay two); Duration, Projectile speed and pierce do nothing; Critical hits per hit. Big targets: a boss in reach takes one hit per ball pass, the one-target rate; the orbit kind's boss share 0.6 is the model's assumption of how much of a fight the ball reaches it (Boss in the model column).

Evolved play change: the gap behind the ball closes, so foes can no longer slip in between passes.

Research and choice: STATED, the King Bible orbits for 3.0 s of every 3.0 s cooldown, adds a book at levels 2, 5 and 8, and gets 25 percent area and 30 percent speed at levels 3 and 6 ([King Bible](https://vampire.survivors.wiki/w/King_Bible)); Survivor.io's Guardian goes from ATK x0.5 with 2 guards to ATK x0.9 with 6 ([One Chilled Gamer](https://onechilledgamer.com/survivor-io-skill-guide/)). The flail never switches off, unlike the Bible, and stays one ball until evolved. The player feels a weapon he can lean on at all times, with less damage than a Bible full of books.

| Row | One target | Budget | Off (percent) | Crowd | Budget | Off (percent) | Boss in reach | Limit | Off (percent) | Named bonus | Boss in the model (assumption) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Rank 1 | 5.0 | 5.0 | +0 | 20.0 | 20.0 | +0 | 5.0 | 5.0 | +0 | none | 3.0 |
| Rank 2 | 6.7 | 6.8 | -1 | 26.7 | 27.0 | -1 | 6.7 | 6.8 | -1 | none | 4.0 |
| Rank 3 | 8.1 | 8.8 | -7 | 36.7 | 35.0 | +5 | 8.1 | 8.8 | -7 | none | 4.9 |
| Rank 4 | 10.4 | 11.0 | -5 | 47.0 | 44.0 | +7 | 10.4 | 11.0 | -5 | none | 6.3 |
| Rank 5 | 13.0 | 13.5 | -3 | 58.7 | 54.0 | +9 | 13.0 | 13.5 | -3 | none | 7.8 |
| Evolved | 22.6 | 22.5 | +0 | 118.7 | 117.0 | +1 | 22.6 | 22.5 | +0 | none | 13.6 |

Check: all rows within 10 percent.

## Weapon 4. Longbow

Kind: single 100 %. Budget at rank 1: 14.00 DPS on one target, 16.8 on the kind's typical crowd (1.20 targets), 14.00 on a boss in the model (kind share, assumption); evolved: 63.0 / 98.3 / 63.0 (arithmetic from `BALANCE.md` section 3: rank multipliers 1.00, 1.35, 1.75, 2.20, 2.70, evolved 4.5 x and 1.3 x targets).

One arrow at the nearest foe, pierce, Chill. Bow of the Long Winter shoots three arrows, one at each of the three nearest.

| Row | Damage per arrow (HP) `w_longbow_damage` | Cooldown (s) `w_longbow_cooldown_s` | Arrows per shot (count) `w_longbow_count` | Pierce (count) `w_longbow_pierce` | Arrow speed (L/s) `w_longbow_speed_L_s` | Chill stacks per hit (stacks) `w_longbow_chill_stacks` | Freezes ordinary foes outright (yes/no) `w_longbow_freeze` | Extra damage on elites, giants, bosses, lords (share) `w_longbow_big_bonus` |
|---|---|---|---|---|---|---|---|---|
| Rank 1 | 12 | 0.85 | 1 | 1 | 14 | 1 | none | none |
| Rank 2 | 15 | 0.85 | 1 | 2 | 14 | 1 | none | none |
| Rank 3 | 20 | 0.85 | 1 | 2 | 15 | 1 | none | none |
| Rank 4 | 20 | 0.65 | 1 | 2 | 15 | 1 | none | none |
| Rank 5 | 24 | 0.65 | 1 | 2 | 16 | 2 | none | none |
| Evolved | 16 | 0.8 | 3 | 4 | 18 | 0 | yes | 0.15 |

- `w_longbow_range_L` = 8.0 (L): an arrow flies this far, then ends.
- `w_longbow_arrow_radius_L` = 0.12 (L): arrow hit radius; Area scales it.
- `w_longbow_spare_rule` = nearest again (rule): with fewer foes than arrows, spare arrows go to the nearest foe again.
- Freeze outright (evolved): an ordinary foe hit is Frozen for `status_freeze_s`; elites get half; giants, bosses and lords follow `boss_freeze_resistance`.
- Most bodies alive: 1 arrow (3 evolved, 6 with Quiver +3).

Rank adds:

- Rank 2: damage 12 to 15, pierce 1 to 2.
- Rank 3: damage 15 to 20, arrow speed 14 to 15 L/s.
- Rank 4: cooldown 0.85 to 0.65 s.
- Rank 5: damage 20 to 24, Chill 1 to 2 stacks per hit, speed 15 to 16 L/s.
- Evolved (Bow of the Long Winter, needs Fletching): 3 arrows at the 3 nearest, damage 16, cooldown 0.80 s, pierce 4, +15 percent on elites, giants, bosses and lords, hits Freeze ordinary foes outright.

Aim: Nearest within 7.0 L; holds when nothing is in reach. Stats: everything counts: Damage, Attack speed, Area (arrow size only, not range), Projectile count (Quiver), Projectile speed and pierce (Fletching), Critical hits; Duration does nothing. Big targets: full damage plus the evolved bonus.

Evolved play change: the bow stops being one-at-a-time and starts holding three foes still at once.

Research and choice: STATED, the Magic Wand fires at the nearest for 10 every 1.2 s, adds a projectile at levels 2, 4 and 6, cuts 0.2 s at level 3 and adds pierce at level 7 ([Magic Wand](https://vampire.survivors.wiki/w/Magic_Wand)); Survivor.io's Kunai goes from ATK x1.5 to x5.5 with one more kunai each level ([Survivor.io wiki, Kunai](https://survivorio.fandom.com/wiki/Kunai)). I keep one arrow to rank 5 and grow damage and pierce, so its single-target rate is the highest of the starters. The player feels the bow as the boss tool.

| Row | One target | Budget | Off (percent) | Crowd | Budget | Off (percent) | Boss in reach | Limit | Off (percent) | Named bonus | Boss in the model (assumption) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Rank 1 | 14.1 | 14.0 | +1 | 16.2 | 16.8 | -3 | 14.1 | 14.0 | +1 | none | 14.1 |
| Rank 2 | 17.6 | 18.9 | -7 | 22.9 | 22.7 | +1 | 17.6 | 18.9 | -7 | none | 17.6 |
| Rank 3 | 23.5 | 24.5 | -4 | 30.6 | 29.4 | +4 | 23.5 | 24.5 | -4 | none | 23.5 |
| Rank 4 | 30.8 | 30.8 | -0 | 40.0 | 37.0 | +8 | 30.8 | 30.8 | -0 | none | 30.8 |
| Rank 5 | 36.9 | 37.8 | -2 | 48.0 | 45.4 | +6 | 36.9 | 37.8 | -2 | none | 36.9 |
| Evolved | 60.0 | 63.0 | -5 | 96.0 | 98.3 | -2 | 69.0 | 72.4 | -5 | big-target bonus | 69.0 |

Check: all rows within 10 percent.

## Weapon 5. Fireball

Kind: burst 100 %. Budget at rank 1: 6.00 DPS on one target, 27.0 on the kind's typical crowd (4.50 targets), 4.80 on a boss in the model (kind share, assumption); evolved: 27.0 / 158.0 / 21.6 (arithmetic from `BALANCE.md` section 3: rank multipliers 1.00, 1.35, 1.75, 2.20, 2.70, evolved 4.5 x and 1.3 x targets).

A lobbed ball that bursts at the densest group and pushes. Hellfire Barrage lands five blasts at once: one on the spot and four 0.9 L from it.

| Row | Damage per blast (HP) `w_fireball_damage` | Cooldown (s) `w_fireball_cooldown_s` | Blast radius (L) `w_fireball_radius_L` | Push (L) `w_fireball_push_L` | Burn (yes/no) `w_fireball_burn` | Blasts per cast (count) `w_fireball_blasts` |
|---|---|---|---|---|---|---|
| Rank 1 | 10 | 1.6 | 1.2 | 0.6 | no | none |
| Rank 2 | 12 | 1.55 | 1.25 | 0.6 | no | none |
| Rank 3 | 15 | 1.55 | 1.25 | 0.7 | yes | none |
| Rank 4 | 15 | 1.3 | 1.25 | 0.7 | yes | none |
| Rank 5 | 19 | 1.3 | 1.25 | 0.8 | yes | none |
| Evolved | 7 | 1.35 | 1.3 | 0.8 | yes | 5 |

- `w_fireball_lob_s` = 0.50 (s): the lob always takes this long; Projectile speed shortens it (fixed endpoint).
- `w_fireball_child_offset_L` = 0.9 (L): Hellfire Barrage's four outer blasts sit this far from the spot, in a plus turned to the facing.
- `w_fireball_quiver_rule` = one child blast per extra (rule): before evolving, each Quiver extra throws one more ball at the next densest spot at `quiver_extra_hit_share`; after evolving, each extra adds one child blast on a diagonal (agreed with the build numbers writer).
- Burn from rank 3: one stack renewed by each hit (`status_burn_s`).
- Most bodies alive: 1 ball in flight and 1 blast (5 blasts evolved, 8 with Quiver +3).

Rank adds:

- Rank 2: damage 10 to 12, cooldown 1.60 to 1.55 s, radius 1.20 to 1.25 L.
- Rank 3: damage 12 to 15, Burn, push 0.6 to 0.7 L.
- Rank 4: cooldown 1.55 to 1.30 s.
- Rank 5: damage 15 to 19, push 0.7 to 0.8 L.
- Evolved (Hellfire Barrage, needs Grimoire): five blasts of 1.3 L, damage 7 each, cooldown 1.35 s; a foe on the spot is inside all five.

Aim: Densest group within 6.0 L, using the blast radius; holds when empty. Stats: Damage; Attack speed; Area scales blast radius and child offset; Projectile count as above; Projectile speed shortens the lob; pierce and Duration do nothing; Critical hits per blast per foe. Big targets: no push on giants, bosses, lords; a boss counts as 5 foe centres in the search, so the Fireball goes to the boss when one is near.

Evolved play change: one cast covers a 4.4 L wide patch, so groups vanish instead of thinning.

Research and choice: STATED, the Fire Wand fires 3 shots of 20 every 3.0 s and gains 10 damage every level ([Fire Wand](https://vampire.survivors.wiki/w/Fire_Wand)) but aims at a random enemy (systems file D8); Survivor.io's RPG goes from ATK x2 with 1 rocket to x6 with 3, and its evolution x20 with Area+ ([One Chilled Gamer](https://onechilledgamer.com/survivor-io-skill-guide/)). I aim at the densest group so the player can steer the crowd into it.

| Row | One target | Budget | Off (percent) | Crowd | Budget | Off (percent) | Boss in reach | Limit | Off (percent) | Named bonus | Boss in the model (assumption) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Rank 1 | 6.2 | 6.0 | +4 | 28.1 | 27.0 | +4 | 6.2 | 6.0 | +4 | none | 5.0 |
| Rank 2 | 7.7 | 8.1 | -4 | 37.8 | 36.5 | +4 | 7.7 | 8.1 | -4 | none | 6.2 |
| Rank 3 | 10.6 | 10.5 | +1 | 51.6 | 47.2 | +9 | 10.6 | 10.5 | +1 | none | 8.5 |
| Rank 4 | 12.4 | 13.2 | -6 | 60.7 | 59.4 | +2 | 12.4 | 13.2 | -6 | none | 10.0 |
| Rank 5 | 15.8 | 16.2 | -3 | 76.9 | 72.9 | +6 | 15.8 | 16.2 | -3 | none | 12.6 |
| Evolved | 26.3 | 27.0 | -2 | 143.3 | 158.0 | -9 | 26.3 | 27.0 | -2 | none | 21.1 |

Check: all rows within 10 percent.

## Weapon 6. Cinder Hatchets

Kind: line 100 %. Budget at rank 1: 9.00 DPS on one target, 22.5 on the kind's typical crowd (2.50 targets), 9.00 on a boss in the model (kind share, assumption); evolved: 40.5 / 131.6 / 40.5 (arithmetic from `BALANCE.md` section 3: rank multipliers 1.00, 1.35, 1.75, 2.20, 2.70, evolved 4.5 x and 1.3 x targets).

A fixed fan of hatchets thrown on the facing. Wildfire Volley widens the fan and each hatchet bursts at its last hit.

| Row | Damage per hatchet (HP) `w_hatchets_damage` | Cooldown (s) `w_hatchets_cooldown_s` | Hatchets (count) `w_hatchets_count` | Fan width (deg) `w_hatchets_fan_deg` | Pierce (count) `w_hatchets_pierce` | Burn (yes/no) `w_hatchets_burn` | Last-hit burst (share of hatchet damage) `w_hatchets_burst_share` |
|---|---|---|---|---|---|---|---|
| Rank 1 | 9 | 1 | 3 | 30 | 1 | no | none |
| Rank 2 | 9 | 1 | 4 | 30 | 1 | no | none |
| Rank 3 | 11 | 1 | 4 | 30 | 1 | yes | none |
| Rank 4 | 11 | 0.8 | 4 | 30 | 1 | yes | none |
| Rank 5 | 12 | 0.82 | 5 | 32 | 1 | yes | none |
| Evolved | 14 | 0.8 | 6 | 40 | 1 | yes | 0.4 |

- `w_hatchets_speed_L_s` = 10.0 (L/s): hatchet speed.
- `w_hatchets_range_L` = 6.0 (L): a hatchet flies this far, then ends.
- `w_hatchets_radius_L` = 0.25 (L): hatchet hit radius; Area scales it.
- `w_hatchets_burst_radius_L_evolved` = 0.6 (L): Wildfire Volley's burst radius, at the point where the hatchet ends after it has hit at least one foe.
- Burn from rank 3.
- Most bodies alive: 3 to 5 hatchets (6 evolved, 9 with Quiver +3, plus up to 3 bursts).

Rank adds:

- Rank 2: hatchets 3 to 4.
- Rank 3: damage 9 to 11, Burn.
- Rank 4: cooldown 1.00 to 0.80 s.
- Rank 5: hatchets 4 to 5, damage 11 to 12, fan 30 to 32 deg, cooldown 0.80 to 0.82 s.
- Evolved (Wildfire Volley, needs Quiver): 6 hatchets in 40 deg, damage 14, burst of 0.4 x damage.

Aim: Facing, fixed fan; fires on every cooldown. A lone foe 3 L ahead is met by count x 15 / (fan + 15) hatchets, at least 1. Stats: Damage; Attack speed; Area (hatchet and burst size only); Projectile count (Quiver); Projectile speed and pierce (Fletching); Critical hits; Duration does nothing. Big targets: full damage.

Evolved play change: the fan becomes a wall of fire across the front at 3 L.

Research and choice: STATED, the Axe deals 20 every 4.0 s with pierce 3 and gains projectiles at levels 2 and 5, 20 damage at 3, 6 and 8, and 2 pierce at 4 and 7 ([Axe](https://vampire.survivors.wiki/w/Axe)). Hatchets fly flat on the facing instead of arcing up, so the player aims them by steering; they are faster and lighter than the Axe.

| Row | One target | Budget | Off (percent) | Crowd | Budget | Off (percent) | Boss in reach | Limit | Off (percent) | Named bonus | Boss in the model (assumption) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Rank 1 | 9.0 | 9.0 | +0 | 23.3 | 22.5 | +3 | 9.0 | 9.0 | +0 | none | 9.0 |
| Rank 2 | 12.0 | 12.2 | -1 | 31.0 | 30.4 | +2 | 12.0 | 12.2 | -1 | none | 12.0 |
| Rank 3 | 15.3 | 15.8 | -3 | 39.9 | 39.4 | +1 | 15.3 | 15.8 | -3 | none | 15.3 |
| Rank 4 | 19.0 | 19.8 | -4 | 49.4 | 49.5 | -0 | 19.0 | 19.8 | -4 | none | 19.0 |
| Rank 5 | 24.1 | 24.3 | -1 | 65.3 | 60.8 | +7 | 24.1 | 24.3 | -1 | none | 24.1 |
| Evolved | 40.9 | 40.5 | +1 | 132.7 | 131.6 | +1 | 40.9 | 40.5 | +1 | none | 40.9 |

Check: all rows within 10 percent.

## Weapon 7. Pyre Nova

Kind: burst 50 %, field 50 %. Budget at rank 1: 4.50 DPS on one target, 24.0 on the kind's typical crowd (5.33 targets), 3.90 on a boss in the model (kind share, assumption); evolved: 20.2 / 140.4 / 17.6 (arithmetic from `BALANCE.md` section 3: rank multipliers 1.00, 1.35, 1.75, 2.20, 2.70, evolved 4.5 x and 1.3 x targets).

A ring of flame grows from the knight and pushes. Pyre of Kings sends two rings and the second leaves Burn.

| Row | Damage per ring (HP) `w_pyre_damage` | Cooldown (s) `w_pyre_cooldown_s` | Ring's last radius (L) `w_pyre_radius_L` | Push (L) `w_pyre_push_L` | Rings (count) `w_pyre_rings` |
|---|---|---|---|---|---|
| Rank 1 | 14 | 3.2 | 3 | 0.8 | none |
| Rank 2 | 18 | 3.2 | 3.2 | 0.8 | none |
| Rank 3 | 24 | 3.2 | 3.2 | 0.9 | none |
| Rank 4 | 25 | 2.7 | 3.2 | 1 | none |
| Rank 5 | 31 | 2.7 | 3.2 | 1.1 | none |
| Evolved | 26 | 2.7 | 3.4 | 1.1 | 2 |

- `w_pyre_ring_band_L` = 0.5 (L): ring thickness.
- `w_pyre_radius_cap_L` = 5.0 (L): the ring's last radius never passes this, whatever Area gives (agreed with the feel numbers writer: fits every device).
- Push: outward from the knight, the listed distance.
- Most bodies alive: 1 ring (2 evolved).

Rank adds:

- Rank 2: damage 14 to 18, radius 3.0 to 3.2 L.
- Rank 3: damage 18 to 24, push 0.8 to 0.9 L.
- Rank 4: damage 24 to 25, cooldown 3.2 to 2.7 s, push 0.9 to 1.0 L.
- Rank 5: damage 25 to 31, push 1.0 to 1.1 L.
- Evolved (Pyre of Kings, needs Hourglass): two rings 0.5 s apart, damage 26 each, radius 3.4 L; the second leaves Burn.

Aim: Around the knight; fires on every cooldown. Stats: Damage; Attack speed; Area scales the ring radius up to 5.0 L; Projectile count, Duration, Projectile speed, pierce do nothing; Critical hits per ring per foe. Big targets: no push on giants, bosses, lords.

Evolved play change: the second ring catches what the first pushed out, so the knight stands inside a clear circle.

Research and choice: STATED, the Death Spiral, the Axe's evolution, throws 9 blades outward every 4.0 s and ignores Duration ([Death Spiral](https://vampire.survivors.wiki/w/Death_Spiral)); Survivor.io's Durian goes from ATK x2 to x12 with Size+ ([One Chilled Gamer](https://onechilledgamer.com/survivor-io-skill-guide/)). I keep the ring slow (2.7 to 3.2 s) and heavy, and push, so the player feels it as a breather, not a constant aura.

| Row | One target | Budget | Off (percent) | Crowd | Budget | Off (percent) | Boss in reach | Limit | Off (percent) | Named bonus | Boss in the model (assumption) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Rank 1 | 4.4 | 4.5 | -3 | 23.3 | 24.0 | -3 | 4.4 | 4.5 | -3 | none | 3.8 |
| Rank 2 | 5.6 | 6.1 | -7 | 34.1 | 32.4 | +5 | 5.6 | 6.1 | -7 | none | 4.9 |
| Rank 3 | 7.5 | 7.9 | -5 | 45.5 | 42.0 | +8 | 7.5 | 7.9 | -5 | none | 6.5 |
| Rank 4 | 9.3 | 9.9 | -6 | 56.2 | 52.8 | +6 | 9.3 | 9.9 | -6 | none | 8.0 |
| Rank 5 | 11.5 | 12.2 | -6 | 69.7 | 64.8 | +8 | 11.5 | 12.2 | -6 | none | 10.0 |
| Evolved | 20.8 | 20.2 | +3 | 142.6 | 140.4 | +2 | 20.8 | 20.2 | +3 | none | 18.0 |

Check: all rows within 10 percent.

## Weapon 8. Frost Horn

Kind: sweep 100 %. Budget at rank 1: 9.00 DPS on one target, 27.0 on the kind's typical crowd (3.00 targets), 8.10 on a boss in the model (kind share, assumption); evolved: 40.5 / 158.0 / 36.5 (arithmetic from `BALANCE.md` section 3: rank multipliers 1.00, 1.35, 1.75, 2.20, 2.70, evolved 4.5 x and 1.3 x targets).

A cone of freezing wind on the facing, Chill. Horn of the Long Winter widens it and Freezes outright.

| Row | Damage per gust (HP) `w_horn_damage` | Cooldown (s) `w_horn_cooldown_s` | Cone length (L) `w_horn_length_L` | Cone angle (deg) `w_horn_angle_deg` | Chill stacks per hit (stacks) `w_horn_chill_stacks` | Freezes ordinary foes outright (yes/no) `w_horn_freeze` |
|---|---|---|---|---|---|---|
| Rank 1 | 18 | 2 | 3 | 60 | 1 | none |
| Rank 2 | 23 | 2 | 3.2 | 60 | 1 | none |
| Rank 3 | 30 | 2 | 3.2 | 60 | 1 | none |
| Rank 4 | 30 | 1.6 | 3.2 | 60 | 2 | none |
| Rank 5 | 37 | 1.6 | 3.2 | 60 | 2 | none |
| Evolved | 45 | 1.2 | 3.2 | 80 | 0 | yes |

- Chill stacks per hit as listed; three stacks Freeze (`status_chill_stacks_to_freeze` in `BALANCE-build.md`).
- Evolved Freeze outright follows the same class rules as the Longbow's.
- Most bodies alive: 1 cone.

Rank adds:

- Rank 2: damage 18 to 23, cone 3.0 to 3.2 L.
- Rank 3: damage 23 to 30.
- Rank 4: cooldown 2.0 to 1.6 s, Chill 1 to 2 stacks per hit.
- Rank 5: damage 30 to 37.
- Evolved (Horn of the Long Winter, needs Grimoire): cone 80 deg, damage 45, cooldown 1.2 s, Freezes ordinary foes outright.

Aim: Facing; fires on every cooldown. Stats: Damage; Attack speed; Area scales the cone length, not its angle; Projectile count, Duration, Projectile speed, pierce do nothing; Critical hits per foe. Big targets: full damage; Chill halved on elites.

Evolved play change: one gust stops a whole front for 0.75 s, so the player turns into a crowd instead of away.

Research and choice: no Vampire Survivors base weapon is a cone; the nearest is the Whip's front area that grows 10 percent at levels 4 and 6 ([Whip](https://vampire.survivors.wiki/w/Whip)); Survivor.io's Forcefield grows Area+ every level ([One Chilled Gamer](https://onechilledgamer.com/survivor-io-skill-guide/)). I grow the horn by damage and Chill, not angle, so the cone the player learns at rank 1 stays the same shape until it evolves.

| Row | One target | Budget | Off (percent) | Crowd | Budget | Off (percent) | Boss in reach | Limit | Off (percent) | Named bonus | Boss in the model (assumption) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Rank 1 | 9.0 | 9.0 | +0 | 27.0 | 27.0 | +0 | 9.0 | 9.0 | +0 | none | 8.1 |
| Rank 2 | 11.5 | 12.2 | -5 | 39.3 | 36.5 | +8 | 11.5 | 12.2 | -5 | none | 10.4 |
| Rank 3 | 15.0 | 15.8 | -5 | 51.2 | 47.2 | +8 | 15.0 | 15.8 | -5 | none | 13.5 |
| Rank 4 | 18.8 | 19.8 | -5 | 64.0 | 59.4 | +8 | 18.8 | 19.8 | -5 | none | 16.9 |
| Rank 5 | 23.1 | 24.3 | -5 | 78.9 | 72.9 | +8 | 23.1 | 24.3 | -5 | none | 20.8 |
| Evolved | 37.5 | 40.5 | -7 | 170.7 | 158.0 | +8 | 37.5 | 40.5 | -7 | none | 33.8 |

Check: all rows within 10 percent.

## Weapon 9. Rime Glaive

Kind: line 100 %. Budget at rank 1: 9.00 DPS on one target, 22.5 on the kind's typical crowd (2.50 targets), 9.00 on a boss in the model (kind share, assumption); evolved: 40.5 / 131.6 / 40.5 (arithmetic from `BALANCE.md` section 3: rank multipliers 1.00, 1.35, 1.75, 2.20, 2.70, evolved 4.5 x and 1.3 x targets).

A boomerang thrown toward the nearest foe, out and back. Winter's Crescent throws two, one at the nearest and one the opposite way.

| Row | Damage per pass (HP) `w_glaive_damage` | Cooldown (s) `w_glaive_cooldown_s` | Throw distance (L) `w_glaive_throw_L` | Glaive speed (L/s) `w_glaive_speed_L_s` | Chill 1 stack per hit (yes/no) `w_glaive_chill` | Glaives (count) `w_glaive_count` | Second glaive's throw (L) `w_glaive_second_throw_L` |
|---|---|---|---|---|---|---|---|
| Rank 1 | 8 | 1.8 | 3.8 | 8 | no | 1 | none |
| Rank 2 | 10 | 1.7 | 4.2 | 8 | no | 1 | none |
| Rank 3 | 13 | 1.7 | 4.2 | 8.5 | yes | 1 | none |
| Rank 4 | 13 | 1.35 | 4.2 | 9 | yes | 1 | none |
| Rank 5 | 16 | 1.35 | 4.2 | 9 | yes | 1 | none |
| Evolved | 25 | 1.3 | 4.2 | 9.5 | yes | 2 | 3 |

- `w_glaive_radius_L` = 0.35 (L): glaive hit radius; Area scales it.
- `w_glaive_pierce` = all (count): the glaive hits every foe it passes, once per leg.
- Chill from rank 3: 1 stack per hit.
- Most bodies alive: 1 glaive (2 evolved, 5 with Quiver +3); flight is about 1.0 s, under the cooldown.

Rank adds:

- Rank 2: damage 8 to 10, throw 3.8 to 4.2 L, cooldown 1.80 to 1.70 s.
- Rank 3: damage 10 to 13, Chill, speed 8.0 to 8.5 L/s.
- Rank 4: cooldown 1.70 to 1.35 s, speed 8.5 to 9.0 L/s.
- Rank 5: damage 13 to 16.
- Evolved (Winter's Crescent, needs Lodestone): two glaives, damage 25, cooldown 1.30 s; the second flies the opposite way 3.0 L.

Aim: Nearest within 7.0 L; holds when empty. Stats: Damage; Attack speed; Area (glaive size only, not throw); Projectile count (Quiver: extra glaives at the next nearest); Projectile speed (Fletching speed, fixed throw); pierce does nothing (infinite); Duration does nothing; Critical hits per pass. Big targets: a lone boss takes the out and the back pass.

Evolved play change: the back of the knight is covered too.

Research and choice: STATED, the Cross deals 5 every 2.0 s aimed at the nearest with a boomerang path, gains 10 damage at levels 2, 5, 8 and a projectile at 4 and 7, and ignores Duration ([Cross](https://vampire.survivors.wiki/w/Cross)). The glaive comes back to the knight rather than flying off, so the player can make it hit twice by riding away from the target.

| Row | One target | Budget | Off (percent) | Crowd | Budget | Off (percent) | Boss in reach | Limit | Off (percent) | Named bonus | Boss in the model (assumption) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Rank 1 | 8.9 | 9.0 | -1 | 22.2 | 22.5 | -1 | 8.9 | 9.0 | -1 | none | 8.9 |
| Rank 2 | 11.8 | 12.2 | -3 | 32.5 | 30.4 | +7 | 11.8 | 12.2 | -3 | none | 11.8 |
| Rank 3 | 15.3 | 15.8 | -3 | 42.3 | 39.4 | +7 | 15.3 | 15.8 | -3 | none | 15.3 |
| Rank 4 | 19.3 | 19.8 | -3 | 53.2 | 49.5 | +8 | 19.3 | 19.8 | -3 | none | 19.3 |
| Rank 5 | 23.7 | 24.3 | -2 | 65.5 | 60.8 | +8 | 23.7 | 24.3 | -2 | none | 23.7 |
| Evolved | 38.5 | 40.5 | -5 | 144.2 | 131.6 | +10 | 38.5 | 40.5 | -5 | none | 38.5 |

Check: all rows within 10 percent; evolved crowd is at plus 10.


## Weapon 10. Iron Bulwark

Kind: burst 100 %. Budget at rank 1: 6.00 DPS on one target, 27.0 on the kind's typical crowd (4.50 targets), 4.80 on a boss in the model (kind share, assumption); evolved: 27.0 / 158.0 / 21.6 (arithmetic from `BALANCE.md` section 3: rank multipliers 1.00, 1.35, 1.75, 2.20, 2.70, evolved 4.5 x and 1.3 x targets).

A shield that blocks one enemy hit, then lets out a shockwave that pushes. The wave also goes out on its own every pulse, so the weapon still works when nothing hits the knight. Aegis of the Last Keep holds two charges and its wave Bleeds.

| Row | Wave damage (HP) `w_bulwark_damage` | Pulse (wave without a block) (s) `w_bulwark_pulse_s` | Wave radius (L) `w_bulwark_radius_L` | Push (L) `w_bulwark_push_L` | Shield recharge after a block (s) `w_bulwark_recharge_s` | Shield charges (count) `w_bulwark_charges` | Wave Bleeds (yes/no) `w_bulwark_bleed` |
|---|---|---|---|---|---|---|---|
| Rank 1 | 15 | 3 | 2.2 | 1 | 8 | 1 | no |
| Rank 2 | 19 | 3 | 2.2 | 1.2 | 8 | 1 | no |
| Rank 3 | 21 | 2.6 | 2.2 | 1.2 | 6 | 1 | no |
| Rank 4 | 26 | 2.6 | 2.35 | 1.2 | 6 | 1 | no |
| Rank 5 | 31 | 2.6 | 2.35 | 1.4 | 5 | 1 | no |
| Evolved | 34 | 2.2 | 2.6 | 1.4 | 5 | 2 | yes |

- `w_bulwark_block_rule` = any one enemy hit, any class (rule): a charged shield turns the next hit that would remove rider health into 0, then fires the wave at once and restarts the pulse clock; the recharge clock starts.
- `w_bulwark_block_gap_s` = 0.50 (s): with two charges, the second cannot block inside this time of the first.
- `w_bulwark_block_expected_share` = 0.5 (share): the script assumes, under pressure, that a charge is used half way through each recharge on average (expected waves per second x (1 + pulse x charges / (2 x recharge))).
- Evolved Bleed: 1 stack per wave hit.
- Most bodies alive: 1 wave (2 evolved when a block lands inside a pulse).

Rank adds:

- Rank 2: damage 15 to 19, push 1.0 to 1.2 L.
- Rank 3: damage 19 to 21, pulse 3.0 to 2.6 s, recharge 8.0 to 6.0 s.
- Rank 4: damage 21 to 26, wave 2.20 to 2.35 L.
- Rank 5: damage 26 to 31, push 1.2 to 1.4 L, recharge 6.0 to 5.0 s.
- Evolved (Aegis of the Last Keep, needs Barding): two charges, damage 34, pulse 2.2 s, wave 2.6 L, Bleed.

Aim: Around the knight; fires on every pulse. Stats: Damage; Attack speed shortens pulse and recharge; Area scales the wave; Projectile count, Duration, Projectile speed, pierce do nothing; Critical hits on wave hits; the block itself is not damage. Big targets: the shield blocks a boss or lord hit too (systems: one hit); the wave never pushes them.

Evolved play change: two blocks in a row let the knight ride through a Heavy's strike and answer it.

Research and choice: STATED, the Laurel only benefits from Cooldown, starts at 10 s, drops 0.5 s at levels 2, 3, 5, 6 and gains a charge at levels 4 and 7 ([Laurel](https://vampire.survivors.wiki/w/Laurel)). I add a wave so the shield is a weapon, and give it a pulse so its damage does not depend on being hit; the player feels the block as the strong moment.

| Row | One target | Budget | Off (percent) | Crowd | Budget | Off (percent) | Boss in reach | Limit | Off (percent) | Named bonus | Boss in the model (assumption) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Rank 1 | 5.9 | 6.0 | -1 | 26.7 | 27.0 | -1 | 5.9 | 6.0 | -1 | none | 4.8 |
| Rank 2 | 7.5 | 8.1 | -7 | 33.8 | 36.5 | -7 | 7.5 | 8.1 | -7 | none | 6.0 |
| Rank 3 | 9.8 | 10.5 | -6 | 44.2 | 47.2 | -6 | 9.8 | 10.5 | -6 | none | 7.9 |
| Rank 4 | 12.2 | 13.2 | -8 | 62.5 | 59.4 | +5 | 12.2 | 13.2 | -8 | none | 9.7 |
| Rank 5 | 15.0 | 16.2 | -7 | 77.1 | 72.9 | +6 | 15.0 | 16.2 | -7 | none | 12.0 |
| Evolved | 24.9 | 27.0 | -8 | 156.7 | 158.0 | -1 | 24.9 | 27.0 | -8 | none | 19.9 |

Check: all rows within 10 percent. With no block at all (the pulse alone) the one-target DPS is lower by 16, 16, 18, 18, 21 and 31 percent for ranks 1 to 5 and evolved (arithmetic from 1 minus 1 / (1 + pulse x charges / (2 x recharge)), not printed by the script; the block rate itself is a model assumption, UNKNOWN until play).

## Weapon 11. Iron Snares

Kind: burst 100 %. Budget at rank 1: 6.00 DPS on one target, 27.0 on the kind's typical crowd (4.50 targets), 4.80 on a boss in the model (kind share, assumption); evolved: 27.0 / 158.0 / 21.6 (arithmetic from `BALANCE.md` section 3: rank multipliers 1.00, 1.35, 1.75, 2.20, 2.70, evolved 4.5 x and 1.3 x targets).

Traps dropped behind the knight root and Bleed what steps in. Maw of the Pit places four snares in a ring round the knight that pull foes in and bite three times.

| Row | Damage per snap or bite (HP) `w_snares_damage` | Drop cooldown (s) `w_snares_cooldown_s` | Snares per drop (count) `w_snares_count` | Snap radius (L) `w_snares_snap_radius_L` | Root (s) `w_snares_root_s` | Bleed timer per stack (s) `w_snares_bleed_s` | Bites per catch (count) `w_snares_bites` |
|---|---|---|---|---|---|---|---|
| Rank 1 | 11 | 2 | 1 | 1.2 | 0.8 | 3 | none |
| Rank 2 | 14 | 2 | 1 | 1.2 | 1 | 3 | none |
| Rank 3 | 14 | 2.9 | 2 | 1.2 | 1 | 3 | none |
| Rank 4 | 17 | 2.9 | 2 | 1.2 | 1 | 3.5 | none |
| Rank 5 | 17 | 3.5 | 3 | 1.2 | 1.2 | 3.5 | none |
| Evolved | 24 | 3 | 4 | 0.6 | 1.2 | 4 | 3 |

- `w_snares_trigger_radius_L` = 0.4 (L): a foe whose hurt circle touches this circle springs the snare.
- `w_snares_armed_s` = 6.0 (s): a snare that is not sprung vanishes after this; Duration lengthens it.
- `w_snares_max_alive` = 12 (count): the oldest unsprung snare vanishes when a new one would pass this.
- `w_snares_bleed_stacks_per_hit` = 1 (stacks): per snap or bite.
- `w_snares_pull_radius_L_evolved` = 1.5 (L): the Maw pulls foes within this of a jaw.
- `w_snares_pull_L_evolved` = 1.0 (L): pull distance over 0.40 s toward the jaw; elites, giants, bosses and lords by the push column of the recipient table in `BALANCE-build.md`.
- `w_snares_bite_gap_s_evolved` = 0.30 (s): time between the three bites.
- Root: `snare_root_s` in `BALANCE-build.md` is 0.80 s at base (LR80); this row overrides it by rank.
- Quiver does nothing (agreed with the build numbers writer).
- Most bodies alive: 3 to 5 snares at rank 5; 12 evolved at the cap.

Rank adds:

- Rank 2: damage 11 to 14, root 0.8 to 1.0 s.
- Rank 3: two snares per drop, drop cooldown 2.0 to 2.9 s.
- Rank 4: damage 14 to 17, Bleed 3.0 to 3.5 s.
- Rank 5: three snares per drop, drop cooldown 2.9 to 3.5 s, root 1.0 to 1.2 s.
- Evolved (Maw of the Pit, needs Reliquary): four snares in a ring at 2.2 L, damage 24 per bite, three bites, jaws 0.6 L, pull, drop cooldown 3.0 s, Bleed 4.0 s.

Aim: Fixed pattern behind the knight; drops on every cooldown. A foe following the knight's track walks over every snare of a drop. Stats: Damage; Attack speed; Area scales snap radius and the Maw's ring and jaws; Duration lengthens armed life; Projectile count, Projectile speed, pierce do nothing; Critical hits per snap per foe. Big targets: a boss springs a snare like any foe and takes full damage; root becomes a short slow.

Evolved play change: the trap moves from behind to all round; standing still in a crowd becomes a choice.

Research and choice: STATED, Santa Water drops 1 zone of 10 damage every 4.5 s lasting 2.0 s and adds a zone at levels 2, 4, 6 ([Santa Water](https://vampire.survivors.wiki/w/Santa_Water)); Survivor.io's Molotov goes from ATK x0.6 with 2 bottles to x1.2 with 6 ([One Chilled Gamer](https://onechilledgamer.com/survivor-io-skill-guide/)). My snares are triggered, not timed, and placed where the knight has ridden, so the player feels he is leading the crowd into them.

| Row | One target | Budget | Off (percent) | Crowd | Budget | Off (percent) | Boss in reach | Limit | Off (percent) | Named bonus | Boss in the model (assumption) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Rank 1 | 6.2 | 6.0 | +3 | 27.7 | 27.0 | +3 | 6.2 | 6.0 | +3 | none | 4.9 |
| Rank 2 | 7.8 | 8.1 | -3 | 35.3 | 36.5 | -3 | 7.8 | 8.1 | -3 | none | 6.3 |
| Rank 3 | 10.8 | 10.5 | +3 | 48.7 | 47.2 | +3 | 10.8 | 10.5 | +3 | none | 8.7 |
| Rank 4 | 13.4 | 13.2 | +1 | 60.1 | 59.4 | +1 | 13.4 | 13.2 | +1 | none | 10.7 |
| Rank 5 | 16.6 | 16.2 | +3 | 74.8 | 72.9 | +3 | 16.6 | 16.2 | +3 | none | 13.3 |
| Evolved | 26.9 | 27.0 | -0 | 150.5 | 158.0 | -5 | 26.9 | 27.0 | -0 | none | 21.5 |

Check: all rows within 10 percent.

## Weapon 12. Thunder Bell

Kind: single 100 %. Budget at rank 1: 14.00 DPS on one target, 16.8 on the kind's typical crowd (1.20 targets), 14.00 on a boss in the model (kind share, assumption); evolved: 63.0 / 98.3 / 63.0 (arithmetic from `BALANCE.md` section 3: rank multipliers 1.00, 1.35, 1.75, 2.20, 2.70, evolved 4.5 x and 1.3 x targets).

Each peal drops its bolts on the nearest foes, one bolt per foe, working outward from the knight; spare bolts strike the nearest again (systems file wording). Doom Bell's bolts each chain once.

| Row | Damage per bolt (HP) `w_bell_damage` | Cooldown (s) `w_bell_cooldown_s` | Bolts per peal (count) `w_bell_count` | Shock (yes/no) `w_bell_shock` | Chain jump damage (share of bolt damage) `w_bell_chain_share` |
|---|---|---|---|---|---|
| Rank 1 | 10 | 1.4 | 2 | no | none |
| Rank 2 | 10 | 1.6 | 3 | no | none |
| Rank 3 | 13 | 1.6 | 3 | yes | none |
| Rank 4 | 13 | 1.3 | 3 | yes | none |
| Rank 5 | 13 | 1.4 | 4 | yes | none |
| Evolved | 15 | 1.3 | 5 | yes | 0.4 |

- `w_bell_strike_radius_L` = 0.35 (L): a bolt hits its target and any foe inside this circle; Area scales it.
- `w_bell_chain_range_L_evolved` = 2.5 (L): Doom Bell's jump finds the nearest foe this bolt has not struck within this distance of the bolt's target (ties by lowest spawn id).
- Shock from rank 3: one charge per bolt hit (`status_shock_bonus`).
- Most bodies alive: 2 to 4 bolts (5 evolved, 8 with Quiver +3).

Rank adds:

- Rank 2: bolts 2 to 3, cooldown 1.4 to 1.6 s.
- Rank 3: damage 10 to 13, Shock.
- Rank 4: cooldown 1.6 to 1.3 s.
- Rank 5: bolts 3 to 4, cooldown 1.3 to 1.4 s.
- Evolved (Doom Bell, needs Hourglass): five bolts, damage 15, cooldown 1.3 s, each bolt chains once for 0.4 x damage.

Aim: Nearest, one bolt each, within 7.0 L; holds when empty. Stats: Damage; Attack speed; Area (strike radius only); Projectile count (Quiver: more bolts); Duration, Projectile speed, pierce do nothing; Critical hits per bolt per foe. Big targets: a lone boss takes every bolt; Doom Bell's chain on a lone boss returns to it under LR78, per bolt, for `w_bell_lone_return_total_share` 0.10 of that bolt's first hit; boss in reach plus 1 percent.

Evolved play change: the peal reaches the second ring of foes.

Research and choice: STATED, the Lightning Ring strikes random enemies for 15 every 4.5 s with 2 bolts, adds a bolt at levels 2, 4, 6, 8 and ignores Speed and Duration ([Lightning Ring](https://vampire.survivors.wiki/w/Lightning_Ring)); Survivor.io's Lightning Emitter goes from ATK x1.8 with 1 to x3.6 with 5 ([One Chilled Gamer](https://onechilledgamer.com/survivor-io-skill-guide/)). Mine strikes the nearest, so a boss next to the knight takes every bolt; that is why it is a single-target weapon and its crowd share is low.

| Row | One target | Budget | Off (percent) | Crowd | Budget | Off (percent) | Boss in reach | Limit | Off (percent) | Named bonus | Boss in the model (assumption) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Rank 1 | 14.3 | 14.0 | +2 | 16.4 | 16.8 | -2 | 14.3 | 14.0 | +2 | none | 14.3 |
| Rank 2 | 18.8 | 18.9 | -1 | 21.6 | 22.7 | -5 | 18.8 | 18.9 | -1 | none | 18.8 |
| Rank 3 | 24.4 | 24.5 | -1 | 28.0 | 29.4 | -5 | 24.4 | 24.5 | -1 | none | 24.4 |
| Rank 4 | 30.0 | 30.8 | -3 | 34.5 | 37.0 | -7 | 30.0 | 30.8 | -3 | none | 30.0 |
| Rank 5 | 37.1 | 37.8 | -2 | 42.7 | 45.4 | -6 | 37.1 | 37.8 | -2 | none | 37.1 |
| Evolved | 57.7 | 63.0 | -8 | 89.4 | 98.3 | -9 | 63.5 | 63.0 | +1 | none | 63.5 |

Check: all rows within 10 percent.

## Weapon 13. Rune Stones

Kind: chain 100 %. Budget at rank 1: 6.00 DPS on one target, 24.0 on the kind's typical crowd (4.00 targets), 4.20 on a boss in the model (kind share, assumption); evolved: 27.0 / 140.4 / 18.9 (arithmetic from `BALANCE.md` section 3: rank multipliers 1.00, 1.35, 1.75, 2.20, 2.70, evolved 4.5 x and 1.3 x targets).

Stones launch along the facing in a tight fan, then bounce off foes and off the edges of a fixed 10.0 x 10.0 L box centred on the knight (agreed with the feel numbers writer). Wyrd Stones has three stones and Shock.

| Row | Damage per hit (HP) `w_runestones_damage` | Cooldown (s) `w_runestones_cooldown_s` | Stones per cast (count) `w_runestones_count` | Foe bounces per stone (count) `w_runestones_bounces` | Stone speed (L/s) `w_runestones_speed_L_s` | Shock (yes/no) `w_runestones_shock` |
|---|---|---|---|---|---|---|
| Rank 1 | 8 | 1.3 | 1 | 3 | 7 | no |
| Rank 2 | 8 | 1.95 | 2 | 3 | 7 | no |
| Rank 3 | 11 | 2 | 2 | 3 | 7 | no |
| Rank 4 | 11 | 1.6 | 2 | 3 | 7.5 | no |
| Rank 5 | 12 | 1.55 | 2 | 4 | 7.5 | no |
| Evolved | 14 | 1.55 | 3 | 5 | 8 | yes |

- `w_runestones_box_L` = 10.0 (L): side of the bounce box; edge bounces are free and unlimited.
- `w_runestones_life_s` = 3.0 (s): a stone vanishes after this; Duration lengthens it.
- `w_runestones_radius_L` = 0.25 (L): stone hit radius; Area scales it.
- `w_runestones_fan_deg` = (0, 6, 10) (deg): fan half-angle for 1, 2 and 3 stones; a lone foe 3 L ahead meets every stone of a cast.
- `w_runestones_bounce_rule` = turn to the nearest unhit foe (rule): after a hit the stone turns to the nearest foe within `w_runestones_bounce_reach_L` that this stone has not hit (ties by lowest spawn id) and uses one bounce; the hit after the last bounce ends the stone, so b bounces give b + 1 hits. With no unhit foe in reach after a hit, the bounces left are returns (shared rules) and the stone ends when they are drawn. The box edges turn a stone only while it flies: before its first hit, and on its way from one hit to the next. They do not turn a return.
- `w_runestones_bounce_reach_L` = 2.5 (L): reach of a bounce from the body last hit.
- Crowd numbers assume about 90 percent of bounces land on a foe (script: 0.9 x (1 + b) hits per stone); this is a model assumption, UNKNOWN until play.
- `w_runestones_max_alive` = 12 (count): the oldest stone in flight vanishes when a new one would pass this. A stone whose returns are being drawn is past its last hit: it is not counted and is not removed, and its returns finish under the shared rules.
- Fletching pierce converts to bounces, one for one (agreed with the build numbers writer).
- On a lone target the bounces left return to it under LR78: all of them together deal `w_runestones_lone_return_total_share` 0.03 of the stone's first hit.
- Most bodies alive: 2 to 4 stones at rank 5; 12 at the cap evolved.

Rank adds:

- Rank 2: two stones, cooldown 1.30 to 1.95 s.
- Rank 3: damage 8 to 11, cooldown 1.95 to 2.00 s.
- Rank 4: cooldown 2.00 to 1.60 s, speed 7.0 to 7.5 L/s.
- Rank 5: damage 11 to 12, bounces 3 to 4.
- Evolved (Wyrd Stones, needs Fletching): three stones, damage 14, bounces 5, speed 8.0 L/s, Shock on hit.

Aim: Facing, then bounce; fires on every cooldown. Stats: Damage; Attack speed; Area (stone size only, not the box); Projectile count (Quiver: more stones); Duration (life); Projectile speed; Fletching pierce becomes bounces; Critical hits per hit. Big targets: a boss in reach takes every stone; each stone's unused bounces return (shared rules), 0.03 of that stone's first hit.

Evolved play change: stones fill the box round the knight, so the crowd anywhere on screen gets hit.

Research and choice: STATED, Runetracer deals 10 every 3.0 s, bounces with infinite pierce for 2.25 s, gains 5 damage and 20 percent speed on early levels, projectiles at levels 4 and 7, and scales with all stats ([Runetracer](https://vampire.survivors.wiki/w/Runetracer)); Survivor.io's Drill Shot goes from 1 to 5 drills at ATK x1 to x1.3 and evolves to x13 ([One Chilled Gamer](https://onechilledgamer.com/survivor-io-skill-guide/)). My stones bounce off foes a set number of times, so the count the card shows is the count that lands.

| Row | One target | Budget | Off (percent) | Crowd | Budget | Off (percent) | Boss in reach | Limit | Off (percent) | Named bonus | Boss in the model (assumption) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Rank 1 | 6.2 | 6.0 | +3 | 22.2 | 24.0 | -8 | 6.3 | 6.0 | +6 | none | 4.4 |
| Rank 2 | 8.2 | 8.1 | +1 | 29.5 | 32.4 | -9 | 8.5 | 8.1 | +4 | none | 5.9 |
| Rank 3 | 11.0 | 10.5 | +5 | 39.6 | 42.0 | -6 | 11.3 | 10.5 | +8 | none | 7.9 |
| Rank 4 | 13.8 | 13.2 | +4 | 49.5 | 52.8 | -6 | 14.2 | 13.2 | +7 | none | 9.9 |
| Rank 5 | 15.5 | 16.2 | -4 | 69.7 | 64.8 | +8 | 15.9 | 16.2 | -2 | none | 11.2 |
| Evolved | 27.1 | 27.0 | +0 | 146.3 | 140.4 | +4 | 27.9 | 27.0 | +3 | none | 19.5 |

Check: one target, crowd and boss in reach within 10 percent at every rank. Rank 3's cooldown rises by 0.05 s so its boss in reach figure stays inside the limit with the returns.

## Weapon 14. Storm Falcons

Kind: single 100 %. Budget at rank 1: 14.00 DPS on one target, 16.8 on the kind's typical crowd (1.20 targets), 14.00 on a boss in the model (kind share, assumption); evolved: 63.0 / 98.3 / 63.0 (arithmetic from `BALANCE.md` section 3: rank multipliers 1.00, 1.35, 1.75, 2.20, 2.70, evolved 4.5 x and 1.3 x targets).

Summoned falcons dive at elites first, then at the foe with the most health left. Storm Eagles' dives each call lightning.

| Row | Damage per dive (HP) `w_falcons_damage` | Each falcon's dive cooldown (s) `w_falcons_dive_s` | Falcons (count) `w_falcons_count` | Shock (yes/no) `w_falcons_shock` | Lightning per dive (share of dive damage) `w_falcons_bolt_share` |
|---|---|---|---|---|---|
| Rank 1 | 20 | 1.4 | 1 | no | none |
| Rank 2 | 20 | 2.1 | 2 | no | none |
| Rank 3 | 20 | 1.65 | 2 | yes | none |
| Rank 4 | 25 | 1.65 | 2 | yes | none |
| Rank 5 | 25 | 2 | 3 | yes | none |
| Evolved | 24 | 2 | 4 | yes | 0.33 |

- `w_falcons_orbit_L` = 1.2 (L): falcons circle the knight at this distance.
- `w_falcons_dive_speed_L_s` = 12.0 (L/s): dive flight speed.
- `w_falcons_strike_radius_L` = 0.4 (L): a dive hits its target and any foe inside this circle; Area scales it.
- `w_falcons_max_per_target` = 2 (count): an ordinary foe takes at most two falcons per round of dives, unless it is the only target.
- `w_falcons_bolt_radius_L_evolved` = 1.0 (L): Storm Eagles' lightning circle round the target.
- Shock from rank 3.
- Most bodies alive: 1 to 3 falcons (4 eagles evolved, 7 with Quiver +3, plus bolts).

Rank adds:

- Rank 2: falcons 1 to 2, dive cooldown 1.40 to 2.10 s.
- Rank 3: Shock, dive cooldown 2.10 to 1.65 s.
- Rank 4: damage 20 to 25.
- Rank 5: falcons 2 to 3, dive cooldown 1.65 to 2.00 s.
- Evolved (Storm Eagles, needs Quiver): four eagles, damage 24, each dive calls lightning for 0.33 x damage on 1.0 L round the target.

Aim: Strongest within 7.0 L; holds circling when empty. Stats: Damage; Attack speed (dive cooldown); Area (strike and bolt radius); Projectile count (Quiver: more falcons); Duration, Projectile speed, pierce do nothing; Critical hits per dive per foe. Big targets: always chosen first; full damage.

Evolved play change: an elite dies in its own small storm, and the crowd round it with it.

Research and choice: STATED, Peachone bombards a circling zone with 4 projectiles of 10 a second, adds a projectile every level and scales with all stats ([Peachone](https://vampire.survivors.wiki/w/Peachone)); Survivor.io's Drone A goes from ATK x1 to x5 ([One Chilled Gamer](https://onechilledgamer.com/survivor-io-skill-guide/)). The falcons pick the strongest, so they kill elites without the player aiming; their crowd damage is kept low to pay for it.

| Row | One target | Budget | Off (percent) | Crowd | Budget | Off (percent) | Boss in reach | Limit | Off (percent) | Named bonus | Boss in the model (assumption) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Rank 1 | 14.3 | 14.0 | +2 | 17.1 | 16.8 | +2 | 14.3 | 14.0 | +2 | none | 14.3 |
| Rank 2 | 19.0 | 18.9 | +1 | 22.9 | 22.7 | +1 | 19.0 | 18.9 | +1 | none | 19.0 |
| Rank 3 | 24.2 | 24.5 | -1 | 29.1 | 29.4 | -1 | 24.2 | 24.5 | -1 | none | 24.2 |
| Rank 4 | 30.3 | 30.8 | -2 | 36.4 | 37.0 | -2 | 30.3 | 30.8 | -2 | none | 30.3 |
| Rank 5 | 37.5 | 37.8 | -1 | 45.0 | 45.4 | -1 | 37.5 | 37.8 | -1 | none | 37.5 |
| Evolved | 63.8 | 63.0 | +1 | 95.5 | 98.3 | -3 | 63.8 | 63.0 | +1 | none | 63.8 |

Check: all rows within 10 percent.

## Weapon 15. Censer

Kind: field 100 %. Budget at rank 1: 3.00 DPS on one target, 21.0 on the kind's typical crowd (7.00 targets), 3.00 on a boss in the model (kind share, assumption); evolved: 13.5 / 122.9 / 13.5 (arithmetic from `BALANCE.md` section 3: rank multipliers 1.00, 1.35, 1.75, 2.20, 2.70, evolved 4.5 x and 1.3 x targets).

A circle of holy smoke close round the knight. Thurible of Judgement is wider and heals a little per kill.

| Row | Damage per tick (HP) `w_censer_damage` | Tick (s) `w_censer_tick_s` | Smoke radius (L) `w_censer_radius_L` | Smite (yes/no) `w_censer_smite` | Heal per kill (HP per kill) `w_censer_heal_per_kill` |
|---|---|---|---|---|---|
| Rank 1 | 3 | 1 | 1.4 | no | none |
| Rank 2 | 4 | 1 | 1.45 | no | none |
| Rank 3 | 4 | 0.8 | 1.45 | yes | none |
| Rank 4 | 5 | 0.8 | 1.45 | yes | none |
| Rank 5 | 6 | 0.8 | 1.5 | yes | none |
| Evolved | 7 | 0.55 | 1.7 | yes | 0.5 |

- Smite from rank 3 on every tick (`status_smite_bonus`).
- Thurible heal: 0.50 HP per kill by a tick, under `kill_heal_cap_per_s` 0.15 HP a second (`BALANCE.md`); on a boss a kill effect goes off every 4 percent of its health (D14), still under the same cap.
- Most bodies alive: 1 circle.

Rank adds:

- Rank 2: damage 3 to 4, radius 1.40 to 1.45 L.
- Rank 3: tick 1.00 to 0.80 s, Smite.
- Rank 4: damage 4 to 5.
- Rank 5: damage 5 to 6, radius 1.45 to 1.50 L.
- Evolved (Thurible of Judgement, needs Troll's Heart): damage 7, tick 0.55 s, radius 1.7 L, heals 0.50 HP per kill.

Aim: Around the knight; always on. Stats: Damage; Attack speed shortens the tick; Area scales the radius; Projectile count, Duration, Projectile speed, pierce do nothing; Critical hits per tick per foe. Big targets: a boss inside takes full ticks.

Evolved play change: the knight can sit in a crowd a little longer because kills feed health back, inside the cap.

Research and choice: STATED, Garlic deals 5 every 1.3 s round the player, gains 40 percent area at level 2 and 0.1 s off its cooldown at levels 3, 5, 7, and ignores Amount, Duration and Speed ([Garlic](https://vampire.survivors.wiki/w/Garlic)); Soul Eater deals 20 with 300 percent area and heals through Little Hearts ([Soul Eater](https://vampire.survivors.wiki/w/Soul_Eater)). Mine heals per kill at a fixed small amount under a cap, so healing stays readable and small.

| Row | One target | Budget | Off (percent) | Crowd | Budget | Off (percent) | Boss in reach | Limit | Off (percent) | Named bonus | Boss in the model (assumption) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Rank 1 | 3.0 | 3.0 | +0 | 21.0 | 21.0 | +0 | 3.0 | 3.0 | +0 | none | 3.0 |
| Rank 2 | 4.0 | 4.1 | -1 | 30.0 | 28.4 | +6 | 4.0 | 4.1 | -1 | none | 4.0 |
| Rank 3 | 5.0 | 5.2 | -5 | 37.5 | 36.8 | +2 | 5.6 | 5.9 | -5 | Smite | 5.6 |
| Rank 4 | 6.2 | 6.6 | -5 | 46.9 | 46.2 | +2 | 7.0 | 7.4 | -5 | Smite | 7.0 |
| Rank 5 | 7.5 | 8.1 | -7 | 60.3 | 56.7 | +6 | 8.4 | 9.1 | -7 | Smite | 8.4 |
| Evolved | 12.7 | 13.5 | -6 | 131.4 | 122.9 | +7 | 14.3 | 15.1 | -6 | Smite | 14.3 |

Check: all rows within 10 percent.

## Weapon 16. Saint's Ray

Kind: sweep 50 %, field 50 %. Budget at rank 1: 6.00 DPS on one target, 24.0 on the kind's typical crowd (4.00 targets), 5.55 on a boss in the model (kind share, assumption); evolved: 27.0 / 140.4 / 25.0 (arithmetic from `BALANCE.md` section 3: rank multipliers 1.00, 1.35, 1.75, 2.20, 2.70, evolved 4.5 x and 1.3 x targets).

A beam that starts on the facing and sweeps a full circle clockwise round the rider, then rests. Eye of Dawn has two beams opposite each other, each turning a full circle.

| Row | Damage per pass (HP) `w_ray_damage` | Cooldown (s) `w_ray_cooldown_s` | Full circle takes (s) `w_ray_sweep_s` | Beam length (L) `w_ray_length_L` | Smite (yes/no) `w_ray_smite` | Beams (count) `w_ray_beams` |
|---|---|---|---|---|---|---|
| Rank 1 | 17 | 2.8 | 1.6 | 4 | no | 1 |
| Rank 2 | 22 | 2.8 | 1.6 | 4.2 | no | 1 |
| Rank 3 | 28 | 2.8 | 1.6 | 4.2 | yes | 1 |
| Rank 4 | 30 | 2.4 | 1.2 | 4.2 | yes | 1 |
| Rank 5 | 38 | 2.4 | 1.2 | 4.2 | yes | 1 |
| Evolved | 28 | 2.2 | 1.2 | 4.7 | yes | 2 |

- `w_ray_width_L` = 0.5 (L): beam width; Area scales it and the length.
- `w_ray_length_cap_L` = 5.87 (L): Area never takes the beam past `area_local_short_side_share` x the phone's short side (`BALANCE-build.md`).
- Smite from rank 3.
- Most bodies alive: 1 beam (2 evolved).

Rank adds:

- Rank 2: damage 17 to 22, beam 4.0 to 4.2 L.
- Rank 3: damage 22 to 28, Smite.
- Rank 4: damage 28 to 30, cooldown 2.8 to 2.4 s, full circle 1.6 to 1.2 s.
- Rank 5: damage 30 to 38.
- Evolved (Eye of Dawn, needs Scholar's Crown): two beams, damage 28, cooldown 2.2 s, beam 4.7 L.

Aim: Fixed pattern, sweep; fires on every cooldown. Stats: Damage; Attack speed (cooldown, and the sweep scales only when the cooldown is shorter than it); Area (length and width up to 5.87 L); Projectile count, Duration, Projectile speed, pierce do nothing; Critical hits per pass per foe. Big targets: full damage; Smite on a boss.

Evolved play change: every foe near is hit twice a cooldown, from two sides.

Research and choice: STATED, the King Bible's Speed sets how fast it turns and its Area how far it reaches ([King Bible](https://vampire.survivors.wiki/w/King_Bible)); Unholy Vespers scales with all stat bonuses ([Unholy Vespers](https://vampire.survivors.wiki/w/Unholy_Vespers)). The Ray is one long arm instead of several short ones, so it reaches the second ring of foes once per turn and rests; the player feels a sweep he can time.

| Row | One target | Budget | Off (percent) | Crowd | Budget | Off (percent) | Boss in reach | Limit | Off (percent) | Named bonus | Boss in the model (assumption) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Rank 1 | 6.1 | 6.0 | +1 | 24.3 | 24.0 | +1 | 6.1 | 6.0 | +1 | none | 5.6 |
| Rank 2 | 7.9 | 8.1 | -3 | 34.7 | 32.4 | +7 | 7.9 | 8.1 | -3 | none | 7.3 |
| Rank 3 | 10.0 | 10.5 | -5 | 44.1 | 42.0 | +5 | 11.2 | 11.8 | -5 | Smite | 10.4 |
| Rank 4 | 12.5 | 13.2 | -5 | 55.1 | 52.8 | +4 | 14.0 | 14.8 | -5 | Smite | 13.0 |
| Rank 5 | 15.8 | 16.2 | -2 | 69.8 | 64.8 | +8 | 17.7 | 18.1 | -2 | Smite | 16.4 |
| Evolved | 25.5 | 27.0 | -6 | 140.6 | 140.4 | +0 | 28.5 | 30.2 | -6 | Smite | 26.4 |

Check: all rows within 10 percent.

## Weapon 17. Blight Curse

Kind: chain 100 %. Budget at rank 1: 6.00 DPS on one target, 24.0 on the kind's typical crowd (4.00 targets), 4.20 on a boss in the model (kind share, assumption); evolved: 27.0 / 140.4 / 18.9 (arithmetic from `BALANCE.md` section 3: rank multipliers 1.00, 1.35, 1.75, 2.20, 2.70, evolved 4.5 x and 1.3 x targets).

A curse that strikes the nearest foe and jumps to the next nearest, Rot. Pestilence: a cursed foe that dies bursts into a new curse.

| Row | Damage per strike (HP) `w_curse_damage` | Cooldown (s) `w_curse_cooldown_s` | Jumps (count) `w_curse_jumps` | Rot timer (s) `w_curse_rot_s` | Pestilence burst damage (share of curse damage) `w_curse_pestilence_share` |
|---|---|---|---|---|---|
| Rank 1 | 10 | 1.65 | 3 | 3 | none |
| Rank 2 | 13 | 1.6 | 3 | 3 | none |
| Rank 3 | 16 | 1.6 | 4 | 3.5 | none |
| Rank 4 | 16 | 1.25 | 4 | 3.5 | none |
| Rank 5 | 19 | 1.25 | 4 | 4 | none |
| Evolved | 32 | 1.2 | 4 | 4 | 0.4 |

- `w_curse_jump_range_L` = 2.5 (L): each jump finds the nearest foe this cast has not struck within this of the last (ties by lowest spawn id).
- `w_curse_jump_gap_s` = 0.08 (s): time between jumps.
- `w_curse_pest_jumps_evolved` = 2 (count): a Pestilence curse strikes the nearest foe within 2.5 L of the dead foe and jumps twice.
- `w_curse_pest_window_s` = the Rot timer (s): the dead foe must have been struck by this weapon within its Rot time.
- `w_curse_pest_cascade` = no (yes/no): a foe killed by a Pestilence curse does not burst again.
- `w_curse_max_threads` = 6 (count): at most 6 curses (cast plus bursts) are live at once; extra bursts are dropped.
- Rot from rank 1, renewed by each strike.
- Most bodies alive: 1 curse thread (up to 6 evolved).

Rank adds:

- Rank 2: damage 10 to 13, cooldown 1.65 to 1.60 s.
- Rank 3: damage 13 to 16, jumps 3 to 4, Rot 3.0 to 3.5 s.
- Rank 4: cooldown 1.60 to 1.25 s.
- Rank 5: damage 16 to 19, Rot 3.5 to 4.0 s.
- Evolved (Pestilence, needs Gambler's Bones): damage 32, cooldown 1.20 s, 4 jumps, bursts of 0.4 x damage.

Aim: Nearest within 7.0 L, then chain; holds when empty. Stats: Damage; Attack speed; Area does nothing (jump range is fixed); Projectile count does nothing; Duration, Projectile speed, pierce do nothing; Critical hits per strike. Big targets: the first strike lands on a boss in reach; the cast's unused jumps return (shared rules), 0.05 of the first strike, Pestilence included.

Evolved play change: kills spread the curse through a packed crowd.

Research and choice: STATED, the Bone bounces off enemies, scales with all stats and adds projectiles at levels 3 and 5 ([Bone](https://vampire.survivors.wiki/w/Bone)); Survivor.io's Lightning Emitter adds one strike each level ([One Chilled Gamer](https://onechilledgamer.com/survivor-io-skill-guide/)). The curse jumps from the nearest outward, so the player sees where it goes.

| Row | One target | Budget | Off (percent) | Crowd | Budget | Off (percent) | Boss in reach | Limit | Off (percent) | Named bonus | Boss in the model (assumption) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Rank 1 | 6.1 | 6.0 | +1 | 22.5 | 24.0 | -6 | 6.4 | 6.0 | +6 | none | 4.5 |
| Rank 2 | 8.1 | 8.1 | +0 | 30.1 | 32.4 | -7 | 8.5 | 8.1 | +5 | none | 6.0 |
| Rank 3 | 10.0 | 10.5 | -5 | 45.2 | 42.0 | +8 | 10.5 | 10.5 | +0 | none | 7.3 |
| Rank 4 | 12.8 | 13.2 | -3 | 57.9 | 52.8 | +10 | 13.4 | 13.2 | +2 | none | 9.4 |
| Rank 5 | 15.2 | 16.2 | -6 | 68.8 | 64.8 | +6 | 16.0 | 16.2 | -1 | none | 11.2 |
| Evolved | 26.7 | 27.0 | -1 | 151.1 | 140.4 | +8 | 28.0 | 27.0 | +4 | none | 19.6 |

Check: one target, crowd and boss in reach within 10 percent at every rank.

## Weapon 18. Plague Mire

Kind: field 100 %. Budget at rank 1: 3.00 DPS on one target, 21.0 on the kind's typical crowd (7.00 targets), 3.00 on a boss in the model (kind share, assumption); evolved: 13.5 / 122.9 / 13.5 (arithmetic from `BALANCE.md` section 3: rank multipliers 1.00, 1.35, 1.75, 2.20, 2.70, evolved 4.5 x and 1.3 x targets).

Rot pools open on the ground under the densest group. Drowned Fen's pools spread and join.

| Row | Damage per tick (HP) `w_mire_damage` | Cooldown (s) `w_mire_cooldown_s` | Pools per cast (count) `w_mire_count` | Pool radius (L) `w_mire_radius_L` | Pool life (s) `w_mire_life_s` | Growth over its life (L) `w_mire_spread_L` |
|---|---|---|---|---|---|---|
| Rank 1 | 1.5 | 3 | 1 | 1.2 | 3 | none |
| Rank 2 | 2 | 3 | 1 | 1.2 | 3 | none |
| Rank 3 | 1.4 | 3 | 2 | 1.2 | 3 | none |
| Rank 4 | 1.6 | 3 | 2 | 1.25 | 3.5 | none |
| Rank 5 | 1.4 | 3 | 3 | 1.25 | 3.5 | none |
| Evolved | 1.6 | 3 | 4 | 1.4 | 4 | 0.4 |

- `w_mire_tick_s` = 0.50 (s): each pool ticks every foe inside; Attack speed does not change it.
- `w_mire_place_rule` = next densest spot at least 1.5 x radius from the others; if none, the densest again (rule): pools that land on the same spot overlap, and a foe inside k pools takes k ticks.
- `w_mire_max_pools` = 8 (count): the oldest pool closes when a new one would pass this.
- `w_mire_join_evolved` = touching pools draw one outline (rule): joining is a look only; ticks stay per pool.
- Rot from rank 1 on every tick.
- Quiver does nothing (agreed with the build numbers writer).
- Most bodies alive: 1 to 3 pools (8 at the cap evolved).

Rank adds:

- Rank 2: damage 1.5 to 2.0.
- Rank 3: two pools, damage 2.0 to 1.4.
- Rank 4: damage 1.4 to 1.6, radius 1.20 to 1.25 L, life 3.0 to 3.5 s.
- Rank 5: three pools, damage 1.6 to 1.4.
- Evolved (Drowned Fen, needs Reliquary): four pools, damage 1.6, radius 1.40 L growing 0.4 L over a 4.0 s life.

Aim: Densest group within 6.0 L using the pool radius; holds when empty. Stats: Damage; Attack speed shortens the cast cooldown only; Area scales the radius and growth; Duration lengthens life; Projectile count, Projectile speed, pierce do nothing; Critical hits per tick per foe. Big targets: full ticks on a boss; a boss counts as 5 foe centres, so pools open under it.

Evolved play change: the ground under a crowd stays poisoned for most of the fight.

Research and choice: STATED, Santa Water's zone gains damage, 20 percent area and a zone on alternate levels, and lasts 2.0 s ([Santa Water](https://vampire.survivors.wiki/w/Santa_Water)); Survivor.io's Molotov evolves to 12 bottles ([One Chilled Gamer](https://onechilledgamer.com/survivor-io-skill-guide/)). Damage per tick falls when a pool is added, so the card for ranks 3 and 5 says one more pool; the DPS on one foe still rises.

| Row | One target | Budget | Off (percent) | Crowd | Budget | Off (percent) | Boss in reach | Limit | Off (percent) | Named bonus | Boss in the model (assumption) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Rank 1 | 3.0 | 3.0 | +0 | 21.0 | 21.0 | +0 | 3.0 | 3.0 | +0 | none | 3.0 |
| Rank 2 | 4.0 | 4.1 | -1 | 28.0 | 28.4 | -1 | 4.0 | 4.1 | -1 | none | 4.0 |
| Rank 3 | 5.6 | 5.2 | +7 | 35.3 | 36.8 | -4 | 5.6 | 5.2 | +7 | none | 5.6 |
| Rank 4 | 6.4 | 6.6 | -3 | 43.8 | 46.2 | -5 | 6.4 | 6.6 | -3 | none | 6.4 |
| Rank 5 | 8.4 | 8.1 | +4 | 52.1 | 56.7 | -8 | 8.4 | 8.1 | +4 | none | 8.4 |
| Evolved | 12.8 | 13.5 | -5 | 119.5 | 122.9 | -3 | 12.8 | 13.5 | -5 | none | 12.8 |

Check: all rows within 10 percent.


## The six fusions

Rule (systems file section 4): two weapons at rank 5 (an evolved one counts) plus a chest; the fused weapon takes one slot, does not rank and does not evolve. A fusion counts as stage 3 of both parents' elements for mutations (systems file), so a fusion whose parents share an element gives that element stage 3 once.

- `fusion_budget_share` = 0.75 (share): a fusion's budget is this share of the sum of both parents' evolved budgets, on one target, crowd and boss (agreed with the balance modeller). It is less than two evolved weapons because it frees a slot.

### Unbroken Charge row

Parents: Knight's Lance and Iron Bulwark.

| Setting | Value | Unit | What it sets |
|---|---|---|---|
| `f_unbroken_jab_damage` | 30 | HP | jab damage |
| `f_unbroken_couch_damage` | 42 | HP | couched thrust damage |
| `f_unbroken_cooldown_s` | 1.1 | s | lance cooldown, start to start |
| `f_unbroken_couch_s` | 0.5 | s | straight riding before the next thrust is couched |
| `f_unbroken_couch_length_L` | 6 | L | couched lane length, pierce all, 0.6 L wide |
| `f_unbroken_wave_damage` | 18 | HP | wave damage, once per lance attack that hits |
| `f_unbroken_wave_radius_L` | 2.6 | L | wave radius |
| `f_unbroken_wave_push_L` | 1.2 | L | wave push |
| `f_unbroken_block_every_s` | 1.5 | s | while couched, the shield blocks one enemy hit at most this often |
| `f_unbroken_far_share` | 0.5 | share | damage share past 4.5 L along the couched lane |

### Stormward Snares row

Parents: Thunder Bell and Iron Snares.

| Setting | Value | Unit | What it sets |
|---|---|---|---|
| `f_stormward_snap_damage` | 14 | HP | snap damage |
| `f_stormward_bolt_damage` | 34 | HP | bolt damage on the snared spot, strike radius 0.35 L |
| `f_stormward_cooldown_s` | 2.4 | s | drop cooldown |
| `f_stormward_count` | 3 | count | snares per drop, in a line behind the knight 0.8 L then every 0.9 L |
| `f_stormward_snap_radius_L` | 1.2 | L | snap radius |
| `f_stormward_root_s` | 1.2 | s | root on a snap |
| `f_stormward_jumps` | 2 | count | bolt jumps after the first strike |
| `f_stormward_jump_share` | 0.7 | share | jump damage as a share of bolt damage |
| `f_stormward_jump_range_L` | 2.5 | L | each jump's reach from the last foe |

### Frostfire Maelstrom row

Parents: Pyre Nova and Frost Horn.

| Setting | Value | Unit | What it sets |
|---|---|---|---|
| `f_frostfire_damage` | 48 | HP | damage per ring, ice and fire alike |
| `f_frostfire_cooldown_s` | 2.4 | s | cooldown, start of ice ring to the next |
| `f_frostfire_radius_L` | 2.9 | L | rings' last radius, grown in 0.6 s |
| `f_frostfire_fire_delay_s` | 0.6 | s | fire ring starts this long after the ice ring |
| `f_frostfire_shatter_mult` | 1.5 | x | fire ring damage on a foe still Frozen |
| `f_frostfire_push_L` | 0.8 | L | fire ring push |

### The Wild Hunt row

Parents: Storm Falcons and Longbow.

| Setting | Value | Unit | What it sets |
|---|---|---|---|
| `f_wildhunt_falcons` | 3 | count | falcons |
| `f_wildhunt_falcon_damage` | 26 | HP | damage per dive |
| `f_wildhunt_dive_s` | 2 | s | each falcon's dive cooldown |
| `f_wildhunt_arrows` | 2 | count | arrows per volley |
| `f_wildhunt_arrow_damage` | 22 | HP | damage per arrow |
| `f_wildhunt_arrow_cooldown_s` | 0.7 | s | volley cooldown |
| `f_wildhunt_pierce` | 3 | count | arrow pierce |
| `f_wildhunt_mark_s` | 4 | s | a dive marks its target this long |
| `f_wildhunt_arrow_speed_L_s` | 16 | L/s | arrow speed |
| `f_wildhunt_chill_stacks` | 1 | stacks | Chill stacks per arrow hit |
| `f_wildhunt_turn_deg_s` | 360 | deg/s | arrow homing turn rate |

### Cathedral of Dawn row

Parents: Censer and Saint's Ray.

| Setting | Value | Unit | What it sets |
|---|---|---|---|
| `f_cathedral_smoke_damage` | 6 | HP | smoke damage per tick |
| `f_cathedral_tick_s` | 0.25 | s | smoke tick |
| `f_cathedral_smoke_radius_L` | 1.2 | L | smoke radius |
| `f_cathedral_beams` | 6 | count | beams in the star |
| `f_cathedral_beam_length_L` | 4.5 | L | beam length |
| `f_cathedral_beam_damage` | 12 | HP | beam damage per flash on each foe crossed |
| `f_cathedral_beam_cooldown_s` | 1 | s | star flash cooldown |
| `f_cathedral_beam_width_L` | 0.5 | L | beam width |
| `f_cathedral_beam_step_deg` | 60 | deg | angle between beams, first on the facing |

### Comet Flail row

Parents: Spiked Flail and Fireball.

| Setting | Value | Unit | What it sets |
|---|---|---|---|
| `f_comet_comet_damage` | 16 | HP | comet damage per hit, with Burn and Rot |
| `f_comet_blast_damage` | 18 | HP | fireball blast damage, once per full circle |
| `f_comet_period_s` | 1 | s | one full circle |
| `f_comet_chain_L` | 2.1 | L | chain, comet centre from the knight |
| `f_comet_blast_radius_L` | 1.3 | L | fireball blast radius |
| `f_comet_push_L` | 0.8 | L | fireball push |
| `f_comet_comet_radius_L` | 0.5 | L | comet radius |

Fusion DPS against budget (MEASURED from the rows typed into the script, function `ev_fusion`; boss columns as LR82, see the shared rules):

| Fusion | One target | Budget | Off (percent) | Crowd | Budget | Off (percent) | Boss in reach | Limit | Off (percent) | Named bonus | Boss in the model (assumption) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Unbroken Charge | 47.0 | 50.6 | -7 | 195.5 | 217.2 | -10 | 50.6 | 54.5 | -7 | Smite | 46.6 |
| Stormward Snares | 61.7 | 67.5 | -9 | 190.3 | 192.2 | -1 | 65.9 | 67.5 | -2 | none | 62.0 |
| Frostfire Maelstrom | 46.9 | 45.6 | +3 | 233.6 | 223.8 | +4 | 42.9 | 45.6 | -6 | none | 38.1 |
| The Wild Hunt | 101.9 | 94.5 | +8 | 137.9 | 147.4 | -6 | 101.9 | 94.5 | +8 | none | 101.9 |
| Cathedral of Dawn | 27.6 | 30.4 | -9 | 209.8 | 197.4 | +6 | 30.9 | 34.0 | -9 | Smite | 29.4 |
| Comet Flail | 35.1 | 37.1 | -6 | 208.7 | 206.2 | +1 | 35.1 | 37.1 | -6 | none | 24.9 |

### Unbroken Charge (Knight's Lance + Iron Bulwark)

- Keeps from the Lance: jab and couched thrust on the facing, couch after 0.5 s straight, Smite on couched hits. From the Bulwark: the shockwave and the block.
- Each lance attack that hits at least one foe sends one wave round the knight (one per attack, not per foe). While couched, the shield blocks one enemy hit every `f_unbroken_block_every_s` (Shielded while galloping); not couched, it does not block.
- Aim: Facing for the lance; around the knight for the wave. Couched lane 6.0 L, half damage past 4.5 L, pierce all.
- Mutation stage: Holy 3 and Steel 3.

### Stormward Snares (Thunder Bell + Iron Snares)

- Keeps from the Snares: three snares in a line behind the knight, snap of 1.2 L, root 1.2 s, Bleed. From the Bell: a bolt and Shock.
- Each snap calls a bolt on the snared spot, which then jumps to the nearest foes twice, each jump within 2.5 L of the last, for 0.7 x bolt damage. Snares arm, last and cap as Iron Snares (`w_snares_armed_s`, `w_snares_max_alive`).
- Aim: Fixed pattern behind the knight, then nearest.
- Mutation stage: Storm 3 and Steel 3.
- Lone target: the jumps return under LR78, per bolt, all together `f_stormward_lone_return_total_share` 0.10 of that bolt's first hit; boss in reach minus 2 percent.

### Frostfire Maelstrom (Pyre Nova + Frost Horn)

- Keeps from the Pyre: the ring round the knight, push and Burn. From the Horn: Freeze outright.
- Each cooldown sends an ice ring, then a fire ring 0.6 s later, both growing to 2.9 L in 0.6 s. The ice ring Freezes ordinary foes outright (elites half; giants, bosses, lords by `boss_freeze_resistance`). The fire ring pushes 0.8 L, leaves Burn, and a foe still Frozen when it is hit shatters: that hit deals 1.5 x damage.
- Aim: Around the knight. The script counts a shatter on 40 percent of fire hits on ordinary foes (Freeze immunity of 4.0 s stops every second pair) and none on bosses.
- Mutation stage: Fire 3 and Frost 3.

### The Wild Hunt (Storm Falcons + Longbow)

- Keeps from the Falcons: three falcons diving at the strongest, Shock. From the Longbow: arrows, pierce, Chill.
- A falcon dive marks its target for 4.0 s. Each volley shoots two arrows that home on marked foes (turning up to 360 deg a second), else on the nearest. Arrows: damage 22, cooldown 0.70 s, pierce 3, speed 16 L/s, Chill 1 stack. Falcons: damage 26, dive cooldown 2.0 s.
- Aim: Strongest within 7.0 L, then nearest within 7.0 L.
- Mutation stage: Storm 3 and Frost 3.

### Cathedral of Dawn (Censer + Saint's Ray)

- Keeps from the Censer: the smoke circle, tighter and hotter. From the Ray: beams and Smite.
- Smoke: radius 1.2 L, 6 damage every 0.25 s. Star: six beams 4.5 L long and 0.5 L wide, one on the facing and then every 60 deg, flash every 1.0 s for 12 damage on each foe they cross. Smite on every hit.
- Aim: Fixed pattern, star, turned with the facing.
- Gives back: on a lone foe outside the smoke, beams find it about 30 percent of flashes, so one-target DPS is 9 percent under its budget.
- Mutation stage: Holy 3 (both parents are Holy).

### Comet Flail (Spiked Flail + Fireball)

- Keeps from the Flail: one ball on a 2.1 L chain, one circle a second, Rot. From the Fireball: a blast at the densest group, push, Burn.
- The ball is a burning comet, radius 0.5 L, 16 damage per hit, Burn and Rot. Each full circle hurls one fireball at the densest group within 6.0 L: blast 1.3 L, 18 damage, push 0.8 L, Burn.
- Aim: Around the knight, then densest group.
- Mutation stage: Blight 3 and Fire 3.

The fusion rows above set these values; each is a setting named `f_<key>_<stat>` in the settings table.

## The first minute

Fixture (script function `first_minute`): land 1 level 1, one foe standing in reach, each starter at rank 1 alone, no upgrades, one landed hit per cooldown. The clock starts at first contact, so the first hit is at 0.00 s. Time runs in whole thousandths of a second; Bleed ticks every 0.25 s from the first stack, each stack with its own expiry, at most 3; Rot lasts 3.0 s from the last hit. The kill times are MEASURED from that fixture; how often a real foe stays in reach is not tested.

| Starter | Fodder 8 | Light 20 | Medium 45 |
|---|---|---|---|
| Greatsword r1 | 1 hit, 0.00 s | 3 hits, 2.20 s | 5 hits, 4.40 s |
| Knight's Lance r1 jab | 1 hit, 0.00 s | 2 hits, 1.50 s | 5 hits, 6.00 s |
| Knight's Lance r1 couched | 1 hit, 0.00 s | 2 hits, 1.50 s | 3 hits, 3.00 s |
| Spiked Flail r1 | 1 hit, 0.00 s | 3 hits, 3.20 s | 6 hits, 8.00 s |
| Longbow r1 | 1 hit, 0.00 s | 2 hits, 0.85 s | 4 hits, 2.55 s |

- Opening crowd: with `alive_min_start` 15 enemies alive, the model's reach rule gives max(1, 15 x 0.05) = 1 foe per attack. When the first group closes inside 2.0 L, one Greatsword attack is assumed to reach the kind's typical 3 foes, 1.5 per side. Both are model assumptions about enemy spacing, UNKNOWN until play.
- Fodder dies to one hit of every starter, so each Greatsword attack can kill one Fodder on each side in its first second.
- The Lance's couched thrust kills a Medium in 3 hits (3.00 s) against the jab's 5 (6.00 s): riding straight is worth 3 seconds per Medium from the first minute.

What the other games do (STATED): Antonio's Whip deals 10 every 1.35 s on one side until level 2 adds the other ([Whip](https://vampire.survivors.wiki/w/Whip)), and the first bats of Mad Forest from 0:00 have a health range of 1 to 15 on their page ([Pipistrello](https://vampire.survivors.wiki/w/Pipistrello), [Mad Forest](https://vampire.survivors.wiki/w/Mad_Forest)), so one lash kills a bat at the low end. Survivor.io's Kunai at one star hits the closest enemy at ATK x1.5 ([Survivor.io wiki, Kunai](https://survivorio.fandom.com/wiki/Kunai)); Survivor.io's enemy health is UNKNOWN (not on the pages I opened).

Why ours feel as good or better: the Fodder kill is one hit like the bat, the Greatsword reaches both sides from second 1 where the Whip needs level 2, and each starter has its own clock to a Medium (Longbow 2.55 s, Greatsword 4.40 s, Flail 8.00 s), so the starters feel different from the first wave.

## The last minute

Kind-model comparison at minute 10, not a build simulation (script function `minute_ten`): this file's rows times relic and mutation rates typed into the script by hand, against `BALANCE.md`'s 1,677 and 335, also typed in. The build is the model's six weapons in its pool order (Greatsword and Lance evolved; Flail, Longbow, Fireball, Rune Stones at rank 5), relics at rank 5 (damage plus 0.40, attack speed plus 0.30, area plus 0.40 on targets with the model's 7.5 target cap at 150 alive), mutation share at its 0.25 cap, no upgrades.

| Weapon | Rank | Crowd DPS | Boss DPS in the model |
|---|---|---|---|
| Greatsword | evolved | 527 | 80 |
| Knight's Lance | evolved | 412 | 95 |
| Spiked Flail | r5 | 187 | 18 |
| Longbow | r5 | 153 | 84 |
| Fireball | r5 | 245 | 29 |
| Rune Stones | r5 | 222 | 25 |

Totals (arithmetic from those inputs): crowd 1,746 against 1,677 (plus 4.1 percent); boss 331 against 335 (minus 1.2 percent). Rot and Shock are a separate amplifier, not in the budgets: at most x1.08 x 1.12 = x1.21 on a struck foe.

- Difference reported to the balance modeller and to Project Planner by message on Nov 28, 2026: crowd plus 4.1 percent, boss minus 1.2 percent, both inside 10 percent.

## Screen load

ESTIMATES, typed into the script by hand (table `SCREEN`), not computed from the rows: each weapon at its largest, evolved, Quiver plus 3 where it counts, Area at `area_mult_cap` 1.65, Duration at `weapon_duration_mult_cap` 1.50. Maximum haste and fusion streams are not tested.

| Weapon | What counts | Most bodies | Cap setting | Largest size |
|---|---|---|---|---|
| Greatsword | cut arcs (live 0.15 s, 0.15 s, then the circle 0.25 s) | 3 | none needed | radius 3.30 L |
| Knight's Lance | lance lane + end burst | 2 | none needed | lane 12.0 L, burst 1.98 L |
| Spiked Flail | balls (Quiver ignored) | 2 | none needed | chain 3.47 L |
| Longbow | arrows in flight (6 per volley, up to 0.44 s flight to 8 L at 18 L/s) | 6 | none needed | arrow 0.6 L |
| Fireball | blasts per cast (5 + 3 child blasts) + 1 ball in flight | 9 | none needed | blast 2.15 L |
| Cinder Hatchets | hatchets in flight (9, 0.6 s) + bursts | 12 | none needed | hatchet 0.40 L |
| Pyre Nova | rings | 2 | none needed | ring 5.0 L (Area capped at 5.0 L) |
| Frost Horn | cone gust | 1 | none needed | cone 5.28 L |
| Rime Glaive | glaives (2 + 3) | 5 | none needed | glaive 0.58 L |
| Iron Bulwark | waves | 2 | none needed | wave 4.29 L |
| Iron Snares | armed Maw snares (4 per drop, 9.0 s life, 3.0 s drops) | 12 | `w_snares_max_alive` | snare 0.99 L |
| Thunder Bell | bolts (5 + 3, live 0.10 s) and their chain jumps 0.08 s later, which overlap the bolts | 16 | none needed | strike 0.58 L |
| Rune Stones | stones (6 per cast x 4.5 s life / 1.55 s = 18) | 12 | `w_runestones_max_alive` | stone 0.41 L |
| Storm Falcons | eagles (4 + 3) + bolts | 10 | none needed | bolt 1.65 L |
| Censer | smoke circle | 1 | none needed | circle 2.81 L |
| Saint's Ray | beams | 2 | none needed | beam 5.87 L (radial cap) |
| Blight Curse | curse threads and bursts | 6 | `w_curse_max_threads` | thread 2.5 L jumps |
| Plague Mire | pools (4 per cast x 6.0 s / 3.0 s = 8) | 8 | `w_mire_max_pools` | pool 2.97 L |

Sum of the six largest estimates: 16 + 12 + 12 + 12 + 10 + 9 = 71 weapon bodies (estimate). `BALANCE-feel.md` names no effect budget in bodies, so no comparison is made.

- Caps added: `w_snares_max_alive` 12, `w_runestones_max_alive` 12, `w_curse_max_threads` 6, `w_mire_max_pools` 8; Cinder Hatchets reach 12 and Doom Bell 16 for 0.18 s without a cap (estimates); every other weapon stays under 12.
- Enemy danger marks must stay readable over every weapon effect. These weapons draw large or bright shapes and must hold their brightness down inside a mark: Greatsword (Crimson Oath circle), Knight's Lance (Sunderlance line and burst), Fireball, Pyre Nova, Frost Horn, Iron Bulwark, Thunder Bell, Storm Falcons (Storm Eagles' bolts), Censer, Saint's Ray, Plague Mire, and all six fusions.
- Brightness: every weapon effect's opacity is multiplied by the player's slider `vfx_brightness_pct` (owner `GAME-PLAN-settings.md`, LR86), then inside a mark by `effect_in_mark_alpha`.
- `effect_in_mark_alpha` = 0.40 (share): inside an enemy danger mark, the listed weapons draw at this share of their opacity (after `vfx_brightness_pct`); the mark itself is never dimmed. Within `shot_clear_radius_L` (`BALANCE-feel.md`) of a drawn enemy missile the listed weapons draw at this share too, as they do inside a mark (LR474 (8) point 7).
- `weapon_ground_alpha_max` = 0.35 (share): ground effects (Censer smoke, Plague Mire pools, snares, Fireball scorch) never draw above this opacity anywhere, so a ground danger mark under them reads.
- `weapon_mark_colour_rule` = never the danger colour (rule): no weapon effect uses the enemy danger mark colour or its dark outer border (`BALANCE-feel.md`, `danger_border_min_pt`).

## Which build stats change each weapon

Yes means the stat changes the weapon as `BALANCE-build.md` gives it; no means it does nothing to that weapon. Vampire Survivors lists the same per weapon (for example Garlic ignores Amount, Duration and Speed, [Garlic](https://vampire.survivors.wiki/w/Garlic); Laurel gains only from Cooldown, [Laurel](https://vampire.survivors.wiki/w/Laurel)).

| Weapon | Damage | Attack speed | Area | Projectile count (Quiver) | Duration (Reliquary) | Projectile speed (Fletching) | Pierce (Fletching) | Critical hits |
|---|---|---|---|---|---|---|---|---|
| Greatsword | yes | yes | radius | no | no | no | no | yes |
| Knight's Lance | yes | cooldown only | lane length and width (not the 12 L line) | no | no | no | no | yes |
| Spiked Flail | yes | circle time | chain and ball | no | no | no | no | yes |
| Longbow | yes | yes | arrow size | yes | no | yes | yes | yes |
| Fireball | yes | yes | blast and offset | yes (ball or child blast) | no | lob time | no | yes |
| Cinder Hatchets | yes | yes | hatchet and burst size | yes | no | yes | yes | yes |
| Pyre Nova | yes | yes | ring, up to 5.0 L | no | no | no | no | yes |
| Frost Horn | yes | yes | cone length | no | no | no | no | yes |
| Rime Glaive | yes | yes | glaive size | yes | no | yes | no (infinite) | yes |
| Iron Bulwark | yes | pulse and recharge | wave | no | no | no | no | yes (wave) |
| Iron Snares | yes | drop cooldown | snap, ring, jaws | no | armed life | no | no | yes |
| Thunder Bell | yes | yes | strike circle | yes | no | no | no | yes |
| Rune Stones | yes | yes | stone size | yes | stone life | yes | becomes bounces | yes |
| Storm Falcons | yes | dive cooldown | strike and bolt circle | yes | no | no | no | yes |
| Censer | yes | tick | radius | no | no | no | no | yes |
| Saint's Ray | yes | yes | length and width, up to 5.87 L | no | no | no | no | yes |
| Blight Curse | yes | yes | no | no | no | no | no | yes |
| Plague Mire | yes | cast cooldown only | radius and growth | no | pool life | no | no | yes |

- Fusions take the stats of the parent part they come from: Unbroken Charge as Lance and Bulwark; Stormward Snares as Snares (bolts as Bell, Quiver no); Frostfire Maelstrom as Pyre Nova; The Wild Hunt as Longbow for arrows and Falcons for falcons; Cathedral of Dawn as Censer for smoke and Saint's Ray for beams (Area up to 5.87 L); Comet Flail as Flail for the comet and Fireball for the blast.
- Critical hits roll per foe per hit (`crit_base_chance`, `crit_damage_mult` in `BALANCE-build.md`); Bleed and Burn ticks never crit.

## Open items, least sure, unknown

- Closed by LR78: chains and bounces on a lone target return under `lone_return_total_share`; `boss_chain_rehit_share` is removed, told to the balance modeller and the boss designer.
- Least sure 1: the Lance's couched share (exp(minus couch time / 2.0 s), in waves and on a boss) is a guess at how often a player rides straight; a play test should log it.
- Least sure 2: crowd target counts per shape (for example 0.6 foes per L of lane, 4.5 foes in a 1.2 L blast) are taken from the kind budgets, not from a simulation of enemy spacing.
- Least sure 3: the boss in the model column rests on the kind boss shares from `BALANCE.md` section 3 (for example 0.6 for an orbit); these are assumptions about how much of a fight each shape reaches a boss, UNKNOWN until play.
- UNKNOWN: Survivor.io's enemy health and its weapons' cooldowns in seconds (not on the pages I opened); Vampire Survivors' exact first-minute bat health inside the stated range 1 to 15.

## Settings introduced in this file

378 settings.

| Setting | Start value | Unit | What it changes |
|---|---|---|---|
| `aim_reach_nearest_L` | 7.0 | L | reach for Nearest and for the first target of Nearest-then-chain weapons, measured centre to centre. |
| `aim_reach_strongest_L` | 7.0 | L | reach for Strongest (Storm Falcons, The Wild Hunt's marks). |
| `aim_reach_densest_L` | 6.0 | L | the densest-group search reaches spots whose centre is within this distance. |
| `aim_view_margin_L` | 1.0 | L | a foe is a target only while its centre is inside the view plus this margin, on every device shape (agreed with the feel numbers writer). |
| `aim_densest_grid_L` | 0.5 | L | the densest-group search tests spots on this grid round the knight and picks the spot whose attack radius holds the most foe centres; ties go to the nearer spot, then the older foe at it (systems section 3). |
| `aim_strongest_rule` | elites, giants, bosses and lords first, then most health left | rule | ties nearer, then older. |
| `aim_hold_when_empty` | yes | yes/no | a Nearest, Densest or Strongest weapon with nothing in reach keeps its cooldown full and fires on the first frame a foe enters reach. It never fires at nothing, so no attack is wasted on an empty screen. |
| `weapon_anim_scale_rule` | scale only when short | rule | the attack animation (wind-up, hit span, end) keeps its authored length unless the period is shorter than the end time; then every timing of that attack is multiplied by period divided by the end time. |
| `weapon_rehit_gate_s` | 0.50 | s | a weapon shape that stays live (Flail ball, glaive, stone) cannot hit the same foe twice inside this time; the glaive's out and back legs count as separate passes. |
| `w_bell_lone_return_total_share` | 0.10 | share | Doom Bell, all returns of one peal's chains on one target; ranks 1 to 5 have no chain. |
| `w_runestones_lone_return_total_share` | 0.03 | share | Rune Stones, every rank and evolved. |
| `w_curse_lone_return_total_share` | 0.05 | share | Blight Curse, every rank and evolved; a Pestilence burst born on a lone target counts as a return of the cast that cursed it. |
| `f_stormward_lone_return_total_share` | 0.10 | share | Stormward Snares, per bolt: the returns of one bolt's two jumps. |
| `w_greatsword_cuts` | 2 | count | side cuts per attack at every rank; the evolved form adds the circle as cut 3. |
| `w_greatsword_overlap_deg` | 20 | deg | the two side cuts overlap across the front so it has no gap; a foe takes at most one side cut in one attack (LR82). |
| `w_greatsword_bleed_stacks_per_hit` | 1 | stacks | every cut that lands adds one Bleed stack, from rank 1 (Bleed values in `BALANCE-build.md`: 3 stacks, 0.04 of the hit per second per stack). |
| `w_lance_lane_width_L` | 0.6 | L | width of the jab lane and the couched lane. |
| `w_lance_jab_pierce` | 1 | count | a jab hits the first foe in its lane and one more behind it. |
| `w_lance_couch_pierce` | all | count | a couched thrust hits every foe in its lane. |
| `w_lance_couch_turn_deg` | 25 | deg | heading change that breaks the couch. |
| `w_lance_couch_min_speed_share` | 0.50 | share of riding speed | slower than this breaks the couch. |
| `w_lance_far_share_evolved` | 0.50 | share | Sunderlance's line past 4.5 L from the knight deals this share of couched damage. |
| `w_lance_burst_at_evolved` | where the line leaves the view, or 12.0 L | rule | the light burst sits at the far end of the line, clipped to the view edge. |
| `w_flail_ball_radius_L` | 0.35 | L | ball hit radius; Area scales it. |
| `w_flail_rot_stacks_per_hit` | 1 | stacks | every hit renews Rot from rank 1 (Rot +0.08 damage taken, in `BALANCE-build.md`). |
| `w_flail_rot_bonus_evolved` | 0.12 | share | Morning Star's heavier Rot replaces the ordinary +0.08 on foes it hits (agreed with the build numbers writer). |
| `w_longbow_range_L` | 8.0 | L | an arrow flies this far, then ends. |
| `w_longbow_arrow_radius_L` | 0.12 | L | arrow hit radius; Area scales it. |
| `w_longbow_spare_rule` | nearest again | rule | with fewer foes than arrows, spare arrows go to the nearest foe again. |
| `w_fireball_lob_s` | 0.50 | s | the lob always takes this long; Projectile speed shortens it (fixed endpoint). |
| `w_fireball_child_offset_L` | 0.9 | L | Hellfire Barrage's four outer blasts sit this far from the spot, in a plus turned to the facing. |
| `w_fireball_quiver_rule` | one child blast per extra | rule | before evolving, each Quiver extra throws one more ball at the next densest spot at `quiver_extra_hit_share`; after evolving, each extra adds one child blast on a diagonal (agreed with the build numbers writer). |
| `w_hatchets_speed_L_s` | 10.0 | L/s | hatchet speed. |
| `w_hatchets_range_L` | 6.0 | L | a hatchet flies this far, then ends. |
| `w_hatchets_radius_L` | 0.25 | L | hatchet hit radius; Area scales it. |
| `w_hatchets_burst_radius_L_evolved` | 0.6 | L | Wildfire Volley's burst radius, at the point where the hatchet ends after it has hit at least one foe. |
| `w_pyre_ring_band_L` | 0.5 | L | ring thickness. |
| `w_pyre_radius_cap_L` | 5.0 | L | the ring's last radius never passes this, whatever Area gives (agreed with the feel numbers writer: fits every device). |
| `w_glaive_radius_L` | 0.35 | L | glaive hit radius; Area scales it. |
| `w_glaive_pierce` | all | count | the glaive hits every foe it passes, once per leg. |
| `w_bulwark_block_rule` | any one enemy hit, any class | rule | a charged shield turns the next hit that would remove rider health into 0, then fires the wave at once and restarts the pulse clock; the recharge clock starts. |
| `w_bulwark_block_gap_s` | 0.50 | s | with two charges, the second cannot block inside this time of the first. |
| `w_bulwark_block_expected_share` | 0.5 | share | the script assumes, under pressure, that a charge is used half way through each recharge on average (expected waves per second x (1 + pulse x charges / (2 x recharge))). |
| `w_snares_trigger_radius_L` | 0.4 | L | a foe whose hurt circle touches this circle springs the snare. |
| `w_snares_armed_s` | 6.0 | s | a snare that is not sprung vanishes after this; Duration lengthens it. |
| `w_snares_max_alive` | 12 | count | the oldest unsprung snare vanishes when a new one would pass this. |
| `w_snares_bleed_stacks_per_hit` | 1 | stacks | per snap or bite. |
| `w_snares_pull_radius_L_evolved` | 1.5 | L | the Maw pulls foes within this of a jaw. |
| `w_snares_pull_L_evolved` | 1.0 | L | pull distance over 0.40 s toward the jaw; elites, giants, bosses and lords by the push column of the recipient table in `BALANCE-build.md`. |
| `w_snares_bite_gap_s_evolved` | 0.30 | s | time between the three bites. |
| `w_bell_strike_radius_L` | 0.35 | L | a bolt hits its target and any foe inside this circle; Area scales it. |
| `w_bell_chain_range_L_evolved` | 2.5 | L | Doom Bell's jump finds the nearest foe this bolt has not struck within this distance of the bolt's target (ties by lowest spawn id). |
| `w_runestones_box_L` | 10.0 | L | side of the bounce box; edge bounces are free and unlimited. |
| `w_runestones_life_s` | 3.0 | s | a stone vanishes after this; Duration lengthens it. |
| `w_runestones_radius_L` | 0.25 | L | stone hit radius; Area scales it. |
| `w_runestones_fan_deg` | (0, 6, 10) | deg | fan half-angle for 1, 2 and 3 stones; a lone foe 3 L ahead meets every stone of a cast. |
| `w_runestones_bounce_rule` | turn to the nearest unhit foe | rule | after a hit the stone turns to the nearest foe within `w_runestones_bounce_reach_L` this stone has not hit (ties by lowest spawn id); b bounces give b + 1 hits; with none in reach the bounces left are returns and the stone ends when they are drawn; the box edges turn a stone only while it flies, never a return. |
| `w_runestones_bounce_reach_L` | 2.5 | L | reach of a bounce from the body last hit. |
| `w_runestones_max_alive` | 12 | count | the oldest stone in flight vanishes when a new one would pass this; a stone whose returns are being drawn is not counted and is not removed. |
| `w_falcons_orbit_L` | 1.2 | L | falcons circle the knight at this distance. |
| `w_falcons_dive_speed_L_s` | 12.0 | L/s | dive flight speed. |
| `w_falcons_strike_radius_L` | 0.4 | L | a dive hits its target and any foe inside this circle; Area scales it. |
| `w_falcons_max_per_target` | 2 | count | an ordinary foe takes at most two falcons per round of dives, unless it is the only target. |
| `w_falcons_bolt_radius_L_evolved` | 1.0 | L | Storm Eagles' lightning circle round the target. |
| `w_ray_width_L` | 0.5 | L | beam width; Area scales it and the length. |
| `w_ray_length_cap_L` | 5.87 | L | Area never takes the beam past `area_local_short_side_share` x the phone's short side (`BALANCE-build.md`). |
| `w_curse_jump_range_L` | 2.5 | L | each jump finds the nearest foe this cast has not struck within this of the last (ties by lowest spawn id). |
| `w_curse_jump_gap_s` | 0.08 | s | time between jumps. |
| `w_curse_pest_jumps_evolved` | 2 | count | a Pestilence curse strikes the nearest foe within 2.5 L of the dead foe and jumps twice. |
| `w_curse_pest_window_s` | the Rot timer | s | the dead foe must have been struck by this weapon within its Rot time. |
| `w_curse_pest_cascade` | no | yes/no | a foe killed by a Pestilence curse does not burst again. |
| `w_curse_max_threads` | 6 | count | at most 6 curses (cast plus bursts) are live at once; extra bursts are dropped. |
| `w_mire_tick_s` | 0.50 | s | each pool ticks every foe inside; Attack speed does not change it. |
| `w_mire_place_rule` | next densest spot at least 1.5 x radius from the others; if none, the densest again | rule | pools that land on the same spot overlap, and a foe inside k pools takes k ticks. |
| `w_mire_max_pools` | 8 | count | the oldest pool closes when a new one would pass this. |
| `w_mire_join_evolved` | touching pools draw one outline | rule | joining is a look only; ticks stay per pool. |
| `fusion_budget_share` | 0.75 | share | a fusion's budget is this share of the sum of both parents' evolved budgets, on one target, crowd and boss (agreed with the balance modeller). It is less than two evolved weapons because it frees a slot. |
| `effect_in_mark_alpha` | 0.40 | share | inside an enemy danger mark, the listed weapons draw at this share of their opacity (after `vfx_brightness_pct`); the mark itself is never dimmed. Within `shot_clear_radius_L` (`BALANCE-feel.md`) of a drawn enemy missile the listed weapons draw at this share too, as they do inside a mark (LR474 (8) point 7). |
| `weapon_ground_alpha_max` | 0.35 | share | ground effects (Censer smoke, Plague Mire pools, snares, Fireball scorch) never draw above this opacity anywhere, so a ground danger mark under them reads. |
| `weapon_mark_colour_rule` | never the danger colour | rule | no weapon effect uses the enemy danger mark colour or its dark outer border (`BALANCE-feel.md`, `danger_border_min_pt`). |
| `w_greatsword_windup_s` | 0.12 | s | greatsword: time from attack start to the first live frame |
| `w_greatsword_hit_s` | 0.15 | s | greatsword: how long one hit shape is live |
| `w_greatsword_anim_s` | 0.65 | s | greatsword: attack animation end; scales down only when the period is shorter |
| `w_lance_windup_s` | 0.1 | s | lance: time from attack start to the first live frame |
| `w_lance_hit_s` | 0.12 | s | lance: how long one hit shape is live |
| `w_lance_anim_s` | 0.35 | s | lance: attack animation end; scales down only when the period is shorter |
| `w_longbow_windup_s` | 0.15 | s | longbow: time from attack start to the first live frame |
| `w_longbow_anim_s` | 0.3 | s | longbow: attack animation end; scales down only when the period is shorter |
| `w_fireball_windup_s` | 0.2 | s | fireball: time from attack start to the first live frame |
| `w_fireball_hit_s` | 0.2 | s | fireball: how long one hit shape is live |
| `w_fireball_anim_s` | 0.3 | s | fireball: attack animation end; scales down only when the period is shorter |
| `w_hatchets_windup_s` | 0.1 | s | hatchets: time from attack start to the first live frame |
| `w_hatchets_anim_s` | 0.25 | s | hatchets: attack animation end; scales down only when the period is shorter |
| `w_pyre_windup_s` | 0.25 | s | pyre: time from attack start to the first live frame |
| `w_pyre_hit_s` | 0.6 | s | pyre: how long one hit shape is live |
| `w_pyre_anim_s` | 0.95 | s | pyre: attack animation end; scales down only when the period is shorter |
| `w_horn_windup_s` | 0.2 | s | horn: time from attack start to the first live frame |
| `w_horn_hit_s` | 0.25 | s | horn: how long one hit shape is live |
| `w_horn_anim_s` | 0.55 | s | horn: attack animation end; scales down only when the period is shorter |
| `w_glaive_windup_s` | 0.1 | s | glaive: time from attack start to the first live frame |
| `w_glaive_anim_s` | 0.25 | s | glaive: attack animation end; scales down only when the period is shorter |
| `w_bulwark_windup_s` | 0.1 | s | bulwark: time from attack start to the first live frame |
| `w_bulwark_hit_s` | 0.3 | s | bulwark: how long one hit shape is live |
| `w_bulwark_anim_s` | 0.4 | s | bulwark: attack animation end; scales down only when the period is shorter |
| `w_snares_windup_s` | 0.1 | s | snares: time from attack start to the first live frame |
| `w_snares_hit_s` | 0.1 | s | snares: how long one hit shape is live |
| `w_snares_anim_s` | 0.2 | s | snares: attack animation end; scales down only when the period is shorter |
| `w_bell_windup_s` | 0.25 | s | bell: time from attack start to the first live frame |
| `w_bell_hit_s` | 0.1 | s | bell: how long one hit shape is live |
| `w_bell_anim_s` | 0.4 | s | bell: attack animation end; scales down only when the period is shorter |
| `w_runestones_windup_s` | 0.12 | s | runestones: time from attack start to the first live frame |
| `w_runestones_anim_s` | 0.25 | s | runestones: attack animation end; scales down only when the period is shorter |
| `w_falcons_windup_s` | 0.3 | s | falcons: time from attack start to the first live frame |
| `w_falcons_hit_s` | 0.08 | s | falcons: how long one hit shape is live |
| `w_falcons_anim_s` | 0.9 | s | falcons: attack animation end; scales down only when the period is shorter |
| `w_ray_windup_s` | 0.15 | s | ray: time from attack start to the first live frame |
| `w_curse_windup_s` | 0.2 | s | curse: time from attack start to the first live frame |
| `w_curse_anim_s` | 0.3 | s | curse: attack animation end; scales down only when the period is shorter |
| `w_mire_windup_s` | 0.3 | s | mire: time from attack start to the first live frame |
| `w_mire_anim_s` | 0.25 | s | mire: attack animation end; scales down only when the period is shorter |
| `w_greatsword_damage` | (9, 12, 14, 16, 18) | HP | Greatsword: damage per cut, ranks 1 to 5 |
| `w_greatsword_damage_evolved` | 21 | HP | Greatsword: damage per cut, evolved form |
| `w_greatsword_cooldown_s` | (1.1, 1.1, 1.05, 0.9, 0.85) | s | Greatsword: cooldown, ranks 1 to 5 |
| `w_greatsword_cooldown_s_evolved` | 1.15 | s | Greatsword: cooldown, evolved form |
| `w_greatsword_arc_deg` | (110, 110, 120, 120, 125) | deg | Greatsword: arc of each side cut, ranks 1 to 5 |
| `w_greatsword_arc_deg_evolved` | 125 | deg | Greatsword: arc of each side cut, evolved form |
| `w_greatsword_radius_L` | (2, 2, 2, 2, 2) | L | Greatsword: radius, ranks 1 to 5 |
| `w_greatsword_radius_L_evolved` | 2 | L | Greatsword: radius, evolved form |
| `w_greatsword_bleed_s` | (3, 3, 3.5, 3.5, 4) | s | Greatsword: bleed timer per stack, ranks 1 to 5 |
| `w_greatsword_bleed_s_evolved` | 4 | s | Greatsword: bleed timer per stack, evolved form |
| `w_greatsword_circle_cut_evolved` | yes | yes/no | Greatsword: third cut a full circle, evolved form |
| `w_lance_jab_damage` | (10, 13, 15, 18, 24) | HP | Knight's Lance: jab damage, ranks 1 to 5 |
| `w_lance_jab_damage_evolved` | 30 | HP | Knight's Lance: jab damage, evolved form |
| `w_lance_couch_damage` | (17, 23, 26, 31, 34) | HP | Knight's Lance: couched damage, ranks 1 to 5 |
| `w_lance_couch_damage_evolved` | 50 | HP | Knight's Lance: couched damage, evolved form |
| `w_lance_cooldown_s` | (1.5, 1.5, 1.4, 1.35, 1.3) | s | Knight's Lance: cooldown, ranks 1 to 5 |
| `w_lance_cooldown_s_evolved` | 1.2 | s | Knight's Lance: cooldown, evolved form |
| `w_lance_couch_s` | (1, 1, 0.8, 0.8, 0.6) | s | Knight's Lance: straight riding to couch, ranks 1 to 5 |
| `w_lance_couch_s_evolved` | 0.5 | s | Knight's Lance: straight riding to couch, evolved form |
| `w_lance_jab_length_L` | (2.2, 2.2, 2.2, 2.4, 2.4) | L | Knight's Lance: jab lane length, ranks 1 to 5 |
| `w_lance_jab_length_L_evolved` | 2.6 | L | Knight's Lance: jab lane length, evolved form |
| `w_lance_couch_length_L` | (4, 4, 4, 4.5, 4.5) | L | Knight's Lance: couched lane length, ranks 1 to 5 |
| `w_lance_couch_length_L_evolved` | 12 | L | Knight's Lance: couched lane length, evolved form |
| `w_lance_couch_smite` | (no, no, yes, yes, yes) | yes/no | Knight's Lance: smite on couched hits, ranks 1 to 5 |
| `w_lance_couch_smite_evolved` | yes | yes/no | Knight's Lance: smite on couched hits, evolved form |
| `w_lance_burst_share_evolved` | 0.5 | share of couched damage | Knight's Lance: end burst damage, evolved form |
| `w_lance_burst_radius_L_evolved` | 1.2 | L | Knight's Lance: end burst radius, evolved form |
| `w_flail_damage` | (8, 9, 11, 12, 15) | HP | Spiked Flail: damage per ball hit, ranks 1 to 5 |
| `w_flail_damage_evolved` | 13 | HP | Spiked Flail: damage per ball hit, evolved form |
| `w_flail_period_s` | (1.6, 1.35, 1.35, 1.15, 1.15) | s | Spiked Flail: one full circle, ranks 1 to 5 |
| `w_flail_period_s_evolved` | 1.15 | s | Spiked Flail: one full circle, evolved form |
| `w_flail_chain_L` | (1.6, 1.6, 1.8, 1.8, 1.8) | L | Spiked Flail: chain (ball centre from knight), ranks 1 to 5 |
| `w_flail_chain_L_evolved` | 2.1 | L | Spiked Flail: chain (ball centre from knight), evolved form |
| `w_flail_balls` | (1, 1, 1, 1, 1) | count | Spiked Flail: balls, ranks 1 to 5 |
| `w_flail_balls_evolved` | 2 | count | Spiked Flail: balls, evolved form |
| `w_flail_rot_s` | (3, 3, 3.5, 3.5, 4) | s | Spiked Flail: rot timer, ranks 1 to 5 |
| `w_flail_rot_s_evolved` | 4 | s | Spiked Flail: rot timer, evolved form |
| `w_longbow_damage` | (12, 15, 20, 20, 24) | HP | Longbow: damage per arrow, ranks 1 to 5 |
| `w_longbow_damage_evolved` | 16 | HP | Longbow: damage per arrow, evolved form |
| `w_longbow_cooldown_s` | (0.85, 0.85, 0.85, 0.65, 0.65) | s | Longbow: cooldown, ranks 1 to 5 |
| `w_longbow_cooldown_s_evolved` | 0.8 | s | Longbow: cooldown, evolved form |
| `w_longbow_count` | (1, 1, 1, 1, 1) | count | Longbow: arrows per shot, ranks 1 to 5 |
| `w_longbow_count_evolved` | 3 | count | Longbow: arrows per shot, evolved form |
| `w_longbow_pierce` | (1, 2, 2, 2, 2) | count | Longbow: pierce, ranks 1 to 5 |
| `w_longbow_pierce_evolved` | 4 | count | Longbow: pierce, evolved form |
| `w_longbow_speed_L_s` | (14, 14, 15, 15, 16) | L/s | Longbow: arrow speed, ranks 1 to 5 |
| `w_longbow_speed_L_s_evolved` | 18 | L/s | Longbow: arrow speed, evolved form |
| `w_longbow_chill_stacks` | (1, 1, 1, 1, 2) | stacks | Longbow: chill stacks per hit, ranks 1 to 5 |
| `w_longbow_chill_stacks_evolved` | 0 | stacks | Longbow: chill stacks per hit, evolved form |
| `w_longbow_freeze_evolved` | yes | yes/no | Longbow: freezes ordinary foes outright, evolved form |
| `w_longbow_big_bonus_evolved` | 0.15 | share | Longbow: extra damage on elites, giants, bosses, lords, evolved form |
| `w_fireball_damage` | (10, 12, 15, 15, 19) | HP | Fireball: damage per blast, ranks 1 to 5 |
| `w_fireball_damage_evolved` | 7 | HP | Fireball: damage per blast, evolved form |
| `w_fireball_cooldown_s` | (1.6, 1.55, 1.55, 1.3, 1.3) | s | Fireball: cooldown, ranks 1 to 5 |
| `w_fireball_cooldown_s_evolved` | 1.35 | s | Fireball: cooldown, evolved form |
| `w_fireball_radius_L` | (1.2, 1.25, 1.25, 1.25, 1.25) | L | Fireball: blast radius, ranks 1 to 5 |
| `w_fireball_radius_L_evolved` | 1.3 | L | Fireball: blast radius, evolved form |
| `w_fireball_push_L` | (0.6, 0.6, 0.7, 0.7, 0.8) | L | Fireball: push, ranks 1 to 5 |
| `w_fireball_push_L_evolved` | 0.8 | L | Fireball: push, evolved form |
| `w_fireball_burn` | (no, no, yes, yes, yes) | yes/no | Fireball: burn, ranks 1 to 5 |
| `w_fireball_burn_evolved` | yes | yes/no | Fireball: burn, evolved form |
| `w_fireball_blasts_evolved` | 5 | count | Fireball: blasts per cast, evolved form |
| `w_hatchets_damage` | (9, 9, 11, 11, 12) | HP | Cinder Hatchets: damage per hatchet, ranks 1 to 5 |
| `w_hatchets_damage_evolved` | 14 | HP | Cinder Hatchets: damage per hatchet, evolved form |
| `w_hatchets_cooldown_s` | (1, 1, 1, 0.8, 0.82) | s | Cinder Hatchets: cooldown, ranks 1 to 5 |
| `w_hatchets_cooldown_s_evolved` | 0.8 | s | Cinder Hatchets: cooldown, evolved form |
| `w_hatchets_count` | (3, 4, 4, 4, 5) | count | Cinder Hatchets: hatchets, ranks 1 to 5 |
| `w_hatchets_count_evolved` | 6 | count | Cinder Hatchets: hatchets, evolved form |
| `w_hatchets_fan_deg` | (30, 30, 30, 30, 32) | deg | Cinder Hatchets: fan width, ranks 1 to 5 |
| `w_hatchets_fan_deg_evolved` | 40 | deg | Cinder Hatchets: fan width, evolved form |
| `w_hatchets_pierce` | (1, 1, 1, 1, 1) | count | Cinder Hatchets: pierce, ranks 1 to 5 |
| `w_hatchets_pierce_evolved` | 1 | count | Cinder Hatchets: pierce, evolved form |
| `w_hatchets_burn` | (no, no, yes, yes, yes) | yes/no | Cinder Hatchets: burn, ranks 1 to 5 |
| `w_hatchets_burn_evolved` | yes | yes/no | Cinder Hatchets: burn, evolved form |
| `w_hatchets_burst_share_evolved` | 0.4 | share of hatchet damage | Cinder Hatchets: last-hit burst, evolved form |
| `w_pyre_damage` | (14, 18, 24, 25, 31) | HP | Pyre Nova: damage per ring, ranks 1 to 5 |
| `w_pyre_damage_evolved` | 26 | HP | Pyre Nova: damage per ring, evolved form |
| `w_pyre_cooldown_s` | (3.2, 3.2, 3.2, 2.7, 2.7) | s | Pyre Nova: cooldown, ranks 1 to 5 |
| `w_pyre_cooldown_s_evolved` | 2.7 | s | Pyre Nova: cooldown, evolved form |
| `w_pyre_radius_L` | (3, 3.2, 3.2, 3.2, 3.2) | L | Pyre Nova: ring's last radius, ranks 1 to 5 |
| `w_pyre_radius_L_evolved` | 3.4 | L | Pyre Nova: ring's last radius, evolved form |
| `w_pyre_push_L` | (0.8, 0.8, 0.9, 1, 1.1) | L | Pyre Nova: push, ranks 1 to 5 |
| `w_pyre_push_L_evolved` | 1.1 | L | Pyre Nova: push, evolved form |
| `w_pyre_rings_evolved` | 2 | count | Pyre Nova: rings, evolved form |
| `w_horn_damage` | (18, 23, 30, 30, 37) | HP | Frost Horn: damage per gust, ranks 1 to 5 |
| `w_horn_damage_evolved` | 45 | HP | Frost Horn: damage per gust, evolved form |
| `w_horn_cooldown_s` | (2, 2, 2, 1.6, 1.6) | s | Frost Horn: cooldown, ranks 1 to 5 |
| `w_horn_cooldown_s_evolved` | 1.2 | s | Frost Horn: cooldown, evolved form |
| `w_horn_length_L` | (3, 3.2, 3.2, 3.2, 3.2) | L | Frost Horn: cone length, ranks 1 to 5 |
| `w_horn_length_L_evolved` | 3.2 | L | Frost Horn: cone length, evolved form |
| `w_horn_angle_deg` | (60, 60, 60, 60, 60) | deg | Frost Horn: cone angle, ranks 1 to 5 |
| `w_horn_angle_deg_evolved` | 80 | deg | Frost Horn: cone angle, evolved form |
| `w_horn_chill_stacks` | (1, 1, 1, 2, 2) | stacks | Frost Horn: chill stacks per hit, ranks 1 to 5 |
| `w_horn_chill_stacks_evolved` | 0 | stacks | Frost Horn: chill stacks per hit, evolved form |
| `w_horn_freeze_evolved` | yes | yes/no | Frost Horn: freezes ordinary foes outright, evolved form |
| `w_glaive_damage` | (8, 10, 13, 13, 16) | HP | Rime Glaive: damage per pass, ranks 1 to 5 |
| `w_glaive_damage_evolved` | 25 | HP | Rime Glaive: damage per pass, evolved form |
| `w_glaive_cooldown_s` | (1.8, 1.7, 1.7, 1.35, 1.35) | s | Rime Glaive: cooldown, ranks 1 to 5 |
| `w_glaive_cooldown_s_evolved` | 1.3 | s | Rime Glaive: cooldown, evolved form |
| `w_glaive_throw_L` | (3.8, 4.2, 4.2, 4.2, 4.2) | L | Rime Glaive: throw distance, ranks 1 to 5 |
| `w_glaive_throw_L_evolved` | 4.2 | L | Rime Glaive: throw distance, evolved form |
| `w_glaive_speed_L_s` | (8, 8, 8.5, 9, 9) | L/s | Rime Glaive: glaive speed, ranks 1 to 5 |
| `w_glaive_speed_L_s_evolved` | 9.5 | L/s | Rime Glaive: glaive speed, evolved form |
| `w_glaive_chill` | (no, no, yes, yes, yes) | yes/no | Rime Glaive: chill 1 stack per hit, ranks 1 to 5 |
| `w_glaive_chill_evolved` | yes | yes/no | Rime Glaive: chill 1 stack per hit, evolved form |
| `w_glaive_count` | (1, 1, 1, 1, 1) | count | Rime Glaive: glaives, ranks 1 to 5 |
| `w_glaive_count_evolved` | 2 | count | Rime Glaive: glaives, evolved form |
| `w_glaive_second_throw_L_evolved` | 3 | L | Rime Glaive: second glaive's throw, evolved form |
| `w_bulwark_damage` | (15, 19, 21, 26, 31) | HP | Iron Bulwark: wave damage, ranks 1 to 5 |
| `w_bulwark_damage_evolved` | 34 | HP | Iron Bulwark: wave damage, evolved form |
| `w_bulwark_pulse_s` | (3, 3, 2.6, 2.6, 2.6) | s | Iron Bulwark: pulse (wave without a block), ranks 1 to 5 |
| `w_bulwark_pulse_s_evolved` | 2.2 | s | Iron Bulwark: pulse (wave without a block), evolved form |
| `w_bulwark_radius_L` | (2.2, 2.2, 2.2, 2.35, 2.35) | L | Iron Bulwark: wave radius, ranks 1 to 5 |
| `w_bulwark_radius_L_evolved` | 2.6 | L | Iron Bulwark: wave radius, evolved form |
| `w_bulwark_push_L` | (1, 1.2, 1.2, 1.2, 1.4) | L | Iron Bulwark: push, ranks 1 to 5 |
| `w_bulwark_push_L_evolved` | 1.4 | L | Iron Bulwark: push, evolved form |
| `w_bulwark_recharge_s` | (8, 8, 6, 6, 5) | s | Iron Bulwark: shield recharge after a block, ranks 1 to 5 |
| `w_bulwark_recharge_s_evolved` | 5 | s | Iron Bulwark: shield recharge after a block, evolved form |
| `w_bulwark_charges` | (1, 1, 1, 1, 1) | count | Iron Bulwark: shield charges, ranks 1 to 5 |
| `w_bulwark_charges_evolved` | 2 | count | Iron Bulwark: shield charges, evolved form |
| `w_bulwark_bleed` | (no, no, no, no, no) | yes/no | Iron Bulwark: wave bleeds, ranks 1 to 5 |
| `w_bulwark_bleed_evolved` | yes | yes/no | Iron Bulwark: wave bleeds, evolved form |
| `w_snares_damage` | (11, 14, 14, 17, 17) | HP | Iron Snares: damage per snap or bite, ranks 1 to 5 |
| `w_snares_damage_evolved` | 24 | HP | Iron Snares: damage per snap or bite, evolved form |
| `w_snares_cooldown_s` | (2, 2, 2.9, 2.9, 3.5) | s | Iron Snares: drop cooldown, ranks 1 to 5 |
| `w_snares_cooldown_s_evolved` | 3 | s | Iron Snares: drop cooldown, evolved form |
| `w_snares_count` | (1, 1, 2, 2, 3) | count | Iron Snares: snares per drop, ranks 1 to 5 |
| `w_snares_count_evolved` | 4 | count | Iron Snares: snares per drop, evolved form |
| `w_snares_snap_radius_L` | (1.2, 1.2, 1.2, 1.2, 1.2) | L | Iron Snares: snap radius, ranks 1 to 5 |
| `w_snares_snap_radius_L_evolved` | 0.6 | L | Iron Snares: snap radius, evolved form |
| `w_snares_root_s` | (0.8, 1, 1, 1, 1.2) | s | Iron Snares: root, ranks 1 to 5 |
| `w_snares_root_s_evolved` | 1.2 | s | Iron Snares: root, evolved form |
| `w_snares_bleed_s` | (3, 3, 3, 3.5, 3.5) | s | Iron Snares: bleed timer per stack, ranks 1 to 5 |
| `w_snares_bleed_s_evolved` | 4 | s | Iron Snares: bleed timer per stack, evolved form |
| `w_snares_bites_evolved` | 3 | count | Iron Snares: bites per catch, evolved form |
| `w_bell_damage` | (10, 10, 13, 13, 13) | HP | Thunder Bell: damage per bolt, ranks 1 to 5 |
| `w_bell_damage_evolved` | 15 | HP | Thunder Bell: damage per bolt, evolved form |
| `w_bell_cooldown_s` | (1.4, 1.6, 1.6, 1.3, 1.4) | s | Thunder Bell: cooldown, ranks 1 to 5 |
| `w_bell_cooldown_s_evolved` | 1.3 | s | Thunder Bell: cooldown, evolved form |
| `w_bell_count` | (2, 3, 3, 3, 4) | count | Thunder Bell: bolts per peal, ranks 1 to 5 |
| `w_bell_count_evolved` | 5 | count | Thunder Bell: bolts per peal, evolved form |
| `w_bell_shock` | (no, no, yes, yes, yes) | yes/no | Thunder Bell: shock, ranks 1 to 5 |
| `w_bell_shock_evolved` | yes | yes/no | Thunder Bell: shock, evolved form |
| `w_bell_chain_share_evolved` | 0.4 | share of bolt damage | Thunder Bell: chain jump damage, evolved form |
| `w_runestones_damage` | (8, 8, 11, 11, 12) | HP | Rune Stones: damage per hit, ranks 1 to 5 |
| `w_runestones_damage_evolved` | 14 | HP | Rune Stones: damage per hit, evolved form |
| `w_runestones_cooldown_s` | (1.3, 1.95, 2, 1.6, 1.55) | s | Rune Stones: cooldown, ranks 1 to 5 |
| `w_runestones_cooldown_s_evolved` | 1.55 | s | Rune Stones: cooldown, evolved form |
| `w_runestones_count` | (1, 2, 2, 2, 2) | count | Rune Stones: stones per cast, ranks 1 to 5 |
| `w_runestones_count_evolved` | 3 | count | Rune Stones: stones per cast, evolved form |
| `w_runestones_bounces` | (3, 3, 3, 3, 4) | count | Rune Stones: foe bounces per stone, ranks 1 to 5 |
| `w_runestones_bounces_evolved` | 5 | count | Rune Stones: foe bounces per stone, evolved form |
| `w_runestones_speed_L_s` | (7, 7, 7, 7.5, 7.5) | L/s | Rune Stones: stone speed, ranks 1 to 5 |
| `w_runestones_speed_L_s_evolved` | 8 | L/s | Rune Stones: stone speed, evolved form |
| `w_runestones_shock` | (no, no, no, no, no) | yes/no | Rune Stones: shock, ranks 1 to 5 |
| `w_runestones_shock_evolved` | yes | yes/no | Rune Stones: shock, evolved form |
| `w_falcons_damage` | (20, 20, 20, 25, 25) | HP | Storm Falcons: damage per dive, ranks 1 to 5 |
| `w_falcons_damage_evolved` | 24 | HP | Storm Falcons: damage per dive, evolved form |
| `w_falcons_dive_s` | (1.4, 2.1, 1.65, 1.65, 2) | s | Storm Falcons: each falcon's dive cooldown, ranks 1 to 5 |
| `w_falcons_dive_s_evolved` | 2 | s | Storm Falcons: each falcon's dive cooldown, evolved form |
| `w_falcons_count` | (1, 2, 2, 2, 3) | count | Storm Falcons: falcons, ranks 1 to 5 |
| `w_falcons_count_evolved` | 4 | count | Storm Falcons: falcons, evolved form |
| `w_falcons_shock` | (no, no, yes, yes, yes) | yes/no | Storm Falcons: shock, ranks 1 to 5 |
| `w_falcons_shock_evolved` | yes | yes/no | Storm Falcons: shock, evolved form |
| `w_falcons_bolt_share_evolved` | 0.33 | share of dive damage | Storm Falcons: lightning per dive, evolved form |
| `w_censer_damage` | (3, 4, 4, 5, 6) | HP | Censer: damage per tick, ranks 1 to 5 |
| `w_censer_damage_evolved` | 7 | HP | Censer: damage per tick, evolved form |
| `w_censer_tick_s` | (1, 1, 0.8, 0.8, 0.8) | s | Censer: tick, ranks 1 to 5 |
| `w_censer_tick_s_evolved` | 0.55 | s | Censer: tick, evolved form |
| `w_censer_radius_L` | (1.4, 1.45, 1.45, 1.45, 1.5) | L | Censer: smoke radius, ranks 1 to 5 |
| `w_censer_radius_L_evolved` | 1.7 | L | Censer: smoke radius, evolved form |
| `w_censer_smite` | (no, no, yes, yes, yes) | yes/no | Censer: smite, ranks 1 to 5 |
| `w_censer_smite_evolved` | yes | yes/no | Censer: smite, evolved form |
| `w_censer_heal_per_kill_evolved` | 0.5 | HP per kill | Censer: heal per kill, evolved form |
| `w_ray_damage` | (17, 22, 28, 30, 38) | HP | Saint's Ray: damage per pass, ranks 1 to 5 |
| `w_ray_damage_evolved` | 28 | HP | Saint's Ray: damage per pass, evolved form |
| `w_ray_cooldown_s` | (2.8, 2.8, 2.8, 2.4, 2.4) | s | Saint's Ray: cooldown, ranks 1 to 5 |
| `w_ray_cooldown_s_evolved` | 2.2 | s | Saint's Ray: cooldown, evolved form |
| `w_ray_sweep_s` | (1.6, 1.6, 1.6, 1.2, 1.2) | s | Saint's Ray: full circle takes, ranks 1 to 5 |
| `w_ray_sweep_s_evolved` | 1.2 | s | Saint's Ray: full circle takes, evolved form |
| `w_ray_length_L` | (4, 4.2, 4.2, 4.2, 4.2) | L | Saint's Ray: beam length, ranks 1 to 5 |
| `w_ray_length_L_evolved` | 4.7 | L | Saint's Ray: beam length, evolved form |
| `w_ray_smite` | (no, no, yes, yes, yes) | yes/no | Saint's Ray: smite, ranks 1 to 5 |
| `w_ray_smite_evolved` | yes | yes/no | Saint's Ray: smite, evolved form |
| `w_ray_beams` | (1, 1, 1, 1, 1) | count | Saint's Ray: beams, ranks 1 to 5 |
| `w_ray_beams_evolved` | 2 | count | Saint's Ray: beams, evolved form |
| `w_curse_damage` | (10, 13, 16, 16, 19) | HP | Blight Curse: damage per strike, ranks 1 to 5 |
| `w_curse_damage_evolved` | 32 | HP | Blight Curse: damage per strike, evolved form |
| `w_curse_cooldown_s` | (1.65, 1.6, 1.6, 1.25, 1.25) | s | Blight Curse: cooldown, ranks 1 to 5 |
| `w_curse_cooldown_s_evolved` | 1.2 | s | Blight Curse: cooldown, evolved form |
| `w_curse_jumps` | (3, 3, 4, 4, 4) | count | Blight Curse: jumps, ranks 1 to 5 |
| `w_curse_jumps_evolved` | 4 | count | Blight Curse: jumps, evolved form |
| `w_curse_rot_s` | (3, 3, 3.5, 3.5, 4) | s | Blight Curse: rot timer, ranks 1 to 5 |
| `w_curse_rot_s_evolved` | 4 | s | Blight Curse: rot timer, evolved form |
| `w_curse_pestilence_share_evolved` | 0.4 | share of curse damage | Blight Curse: pestilence burst damage, evolved form |
| `w_mire_damage` | (1.5, 2, 1.4, 1.6, 1.4) | HP | Plague Mire: damage per tick, ranks 1 to 5 |
| `w_mire_damage_evolved` | 1.6 | HP | Plague Mire: damage per tick, evolved form |
| `w_mire_cooldown_s` | (3, 3, 3, 3, 3) | s | Plague Mire: cooldown, ranks 1 to 5 |
| `w_mire_cooldown_s_evolved` | 3 | s | Plague Mire: cooldown, evolved form |
| `w_mire_count` | (1, 1, 2, 2, 3) | count | Plague Mire: pools per cast, ranks 1 to 5 |
| `w_mire_count_evolved` | 4 | count | Plague Mire: pools per cast, evolved form |
| `w_mire_radius_L` | (1.2, 1.2, 1.2, 1.25, 1.25) | L | Plague Mire: pool radius, ranks 1 to 5 |
| `w_mire_radius_L_evolved` | 1.4 | L | Plague Mire: pool radius, evolved form |
| `w_mire_life_s` | (3, 3, 3, 3.5, 3.5) | s | Plague Mire: pool life, ranks 1 to 5 |
| `w_mire_life_s_evolved` | 4 | s | Plague Mire: pool life, evolved form |
| `w_mire_spread_L_evolved` | 0.4 | L | Plague Mire: growth over its life, evolved form |
| `f_unbroken_jab_damage` | 30 | HP | Unbroken Charge: jab damage |
| `f_unbroken_couch_damage` | 42 | HP | Unbroken Charge: couched thrust damage |
| `f_unbroken_cooldown_s` | 1.1 | s | Unbroken Charge: lance cooldown, start to start |
| `f_unbroken_couch_s` | 0.5 | s | Unbroken Charge: straight riding before the next thrust is couched |
| `f_unbroken_couch_length_L` | 6 | L | Unbroken Charge: couched lane length, pierce all, 0.6 L wide |
| `f_unbroken_wave_damage` | 18 | HP | Unbroken Charge: wave damage, once per lance attack that hits |
| `f_unbroken_wave_radius_L` | 2.6 | L | Unbroken Charge: wave radius |
| `f_unbroken_wave_push_L` | 1.2 | L | Unbroken Charge: wave push |
| `f_unbroken_block_every_s` | 1.5 | s | Unbroken Charge: while couched, the shield blocks one enemy hit at most this often |
| `f_unbroken_far_share` | 0.5 | share | Unbroken Charge: damage share past 4.5 L along the couched lane |
| `f_stormward_snap_damage` | 14 | HP | Stormward Snares: snap damage |
| `f_stormward_bolt_damage` | 34 | HP | Stormward Snares: bolt damage on the snared spot, strike radius 0.35 L |
| `f_stormward_cooldown_s` | 2.4 | s | Stormward Snares: drop cooldown |
| `f_stormward_count` | 3 | count | Stormward Snares: snares per drop, in a line behind the knight 0.8 L then every 0.9 L |
| `f_stormward_snap_radius_L` | 1.2 | L | Stormward Snares: snap radius |
| `f_stormward_root_s` | 1.2 | s | Stormward Snares: root on a snap |
| `f_stormward_jumps` | 2 | count | Stormward Snares: bolt jumps after the first strike |
| `f_stormward_jump_share` | 0.7 | share | Stormward Snares: jump damage as a share of bolt damage |
| `f_stormward_jump_range_L` | 2.5 | L | Stormward Snares: each jump's reach from the last foe |
| `f_frostfire_damage` | 48 | HP | Frostfire Maelstrom: damage per ring, ice and fire alike |
| `f_frostfire_cooldown_s` | 2.4 | s | Frostfire Maelstrom: cooldown, start of ice ring to the next |
| `f_frostfire_radius_L` | 2.9 | L | Frostfire Maelstrom: rings' last radius, grown in 0.6 s |
| `f_frostfire_fire_delay_s` | 0.6 | s | Frostfire Maelstrom: fire ring starts this long after the ice ring |
| `f_frostfire_shatter_mult` | 1.5 | x | Frostfire Maelstrom: fire ring damage on a foe still Frozen |
| `f_frostfire_push_L` | 0.8 | L | Frostfire Maelstrom: fire ring push |
| `f_wildhunt_falcons` | 3 | count | The Wild Hunt: falcons |
| `f_wildhunt_falcon_damage` | 26 | HP | The Wild Hunt: damage per dive |
| `f_wildhunt_dive_s` | 2 | s | The Wild Hunt: each falcon's dive cooldown |
| `f_wildhunt_arrows` | 2 | count | The Wild Hunt: arrows per volley |
| `f_wildhunt_arrow_damage` | 22 | HP | The Wild Hunt: damage per arrow |
| `f_wildhunt_arrow_cooldown_s` | 0.7 | s | The Wild Hunt: volley cooldown |
| `f_wildhunt_pierce` | 3 | count | The Wild Hunt: arrow pierce |
| `f_wildhunt_mark_s` | 4 | s | The Wild Hunt: a dive marks its target this long |
| `f_wildhunt_arrow_speed_L_s` | 16 | L/s | The Wild Hunt: arrow speed |
| `f_wildhunt_chill_stacks` | 1 | stacks | The Wild Hunt: Chill stacks per arrow hit |
| `f_wildhunt_turn_deg_s` | 360 | deg/s | The Wild Hunt: arrow homing turn rate |
| `f_cathedral_smoke_damage` | 6 | HP | Cathedral of Dawn: smoke damage per tick |
| `f_cathedral_tick_s` | 0.25 | s | Cathedral of Dawn: smoke tick |
| `f_cathedral_smoke_radius_L` | 1.2 | L | Cathedral of Dawn: smoke radius |
| `f_cathedral_beams` | 6 | count | Cathedral of Dawn: beams in the star |
| `f_cathedral_beam_length_L` | 4.5 | L | Cathedral of Dawn: beam length |
| `f_cathedral_beam_damage` | 12 | HP | Cathedral of Dawn: beam damage per flash on each foe crossed |
| `f_cathedral_beam_cooldown_s` | 1 | s | Cathedral of Dawn: star flash cooldown |
| `f_cathedral_beam_width_L` | 0.5 | L | Cathedral of Dawn: beam width |
| `f_cathedral_beam_step_deg` | 60 | deg | Cathedral of Dawn: angle between beams, first on the facing |
| `f_comet_comet_damage` | 16 | HP | Comet Flail: comet damage per hit, with Burn and Rot |
| `f_comet_blast_damage` | 18 | HP | Comet Flail: fireball blast damage, once per full circle |
| `f_comet_period_s` | 1 | s | Comet Flail: one full circle |
| `f_comet_chain_L` | 2.1 | L | Comet Flail: chain, comet centre from the knight |
| `f_comet_blast_radius_L` | 1.3 | L | Comet Flail: fireball blast radius |
| `f_comet_push_L` | 0.8 | L | Comet Flail: fireball push |
| `f_comet_comet_radius_L` | 0.5 | L | Comet Flail: comet radius |
