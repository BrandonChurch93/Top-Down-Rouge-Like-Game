# Dusk Knight: the work map of Phase 1 (the first playable run)

Written by the build agent `phase1_mapper` for the lead (`/root`), Dec 2, 2026 (Mountain Time), on the branch `agent/phase1-map`, from the plan at `origin/main` commit `2de6e72`. It builds no code. It lets each build agent start on its own folder without reading the whole plan.

## How to read this map

- Every statement about the game names its plan file and line. Short names of the files:

| Short | File |
|---|---|
| SYS | `game-plan/GAME-PLAN-systems.md` |
| XR | `game-plan/GAME-PLAN-exact-rules.md` |
| BAL | `game-plan/BALANCE.md` |
| FEEL | `game-plan/BALANCE-feel.md` |
| BLD | `game-plan/BALANCE-build.md` |
| WPN | `game-plan/BALANCE-weapons.md` |
| BEH | `game-plan/ENEMIES-behaviours.md` |
| ROS | `game-plan/ENEMIES-rosters.md` |
| BOS | `game-plan/ENEMIES-bosses.md` |
| ELI | `game-plan/ENEMIES-elites.md` |
| CARD | `game-plan/boss-cards/LA1-borderland-keep.md` |
| SET | `game-plan/GAME-PLAN-settings.md` |
| TXT | `game-plan/GAME-PLAN-text.md` |
| SCR | `game-plan/SCREENS-run.md` |
| LR | `game-plan/LEAD-RULINGS.md` (a ruling's whole text: `game-plan/rulings/LR<n>.md`) |
| MODEL | `game-plan/model/balance_model.py` |
| MOUT | `game-plan/model/balance_model_output.txt` |
| K05, K07, K08 | `kit/05-ARCHITECTURE.md`, `kit/07-QUALITY-BAR.md`, `kit/08-BUILD-ORDER.md` |
| LISTR, LISTM | `research/round7/compose/list/screens_run.json`, `.../screens_menus.json` |

- `SYS l.21` means line 21 of that file at the commit above. A setting is written as its name in backticks; a value shown beside it is a quotation of the plan at the line given, for a reader, and is never to be typed into code: code reads `src/data/`, which `npm run data` makes from the plan (K08 Phase 0, step 15; K07 M3).
- PICK marks a choice of this map where the plan and the kit fix nothing. Each PICK is repeated in section 8 with its reason, and is the lead's to overrule.
- STATED means a file says it. MEASURED means this agent ran it. UNKNOWN means not tested. This map is a reading: nearly all of it is STATED. What was MEASURED is said in the last section.
- `work/check_map.py` (beside this file) checks the settings table of section 4 against the plan: each setting name stands on the line this map gives.

## 1. The scope, exactly

### 1.1 The level

- The first playable run is one level of Borderland Keep on stand-in art with the real rules (K08 l.86). Which level is the plan's (K08 l.88): Borderland Keep, level 1, the level a first Ride starts (SYS l.21, SYS l.63, XR I2 l.143). The plan writes it `LA1 level 1` (SYS l.63) and once `LA1.1` (XR J12 l.218).
- The plan gives a level no name of its own. What the player reads is the land's name and the level's number: `menu.main.land_line` (TXT l.345), `menu.land.level` (TXT l.418). PICK: the level's id in data is `LA1.1`; its shown name is made from those two text keys. See open point O1.
- Map shape: Open Field, no edge in any direction (SYS l.439, SYS l.450, LR71 at LR l.97). Featured event on the level panel: the land's first new role (SYS l.439).
- Length: `level_length_s` (600, BAL l.924). The wave clock stops during a boss warning and a boss fight (XR F2 l.81; BOS l.57, BOS `### The clock` l.113), so a run lasts longer in real time than the wave clock: 10:00 of wave clock plus two fights plus two warnings of `boss_warning_s` (3.0, BAL l.1057). Time under a hand, a chest, Pause or a prompt is no tick at all (XR F1 l.79).

### 1.2 The minute plan, the waves

All from BEH l.651 to l.663 (the 600 s column), with the shares of BAL l.205 to l.222 (`wave_profile_*`, `wave_profile_by_minute`).

| Wave clock | Role slots (BEH) | Profile (BAL l.217) | What LA1.1 really gets (roles taught: Swarmer, Pack Flanker, BEH l.707) |
|---|---|---|---|
| 0:00 | Swarmer (BEH l.653) | Solo | Boar Raider only |
| 1:00 | Lesson A + Swarmer (BEH l.654). Lesson A on level 1 is Pack Flanker (BEH l.646), alone for `lesson_beat_s` (BEH l.517) | Lesson | Gargoyle Hound lesson, then Hound + Boar |
| 2:00 | Swarmer + Pack Flanker (BEH l.655) | Pursuit | Boar + Hound |
| 3:00 | Lesson B or Skirmisher or Sapper + Swarmer (BEH l.656) | Lesson | No Lesson B on level 1 (the first-meeting entry holds two roles and minute 0 taught Swarmer, BEH l.646, l.707). The required slot falls back to an unused Pack Flanker, then Swarmer (BEH l.645). See O3 |
| 4:00 | Swarmer + Pack Flanker + optional third; first peak in a two-boss level (BEH l.657) | Mix3 or Pursuit: two roles left, so Pursuit (BAL l.220) | Boar + Hound, first peak |
| 5:00 | First boss, then Swarmer + known Heavy or Flanker rebuild (BEH l.658) | Rebuild | Giant Boar Raider, then Boar + Hound |
| 6:00 | Swarmer + Charger or Flier or Burrower + optional Pack Flanker (BEH l.659) | Peak3 or PeakPair | Slot 2 untaught: fallback Pack Flanker (BEH l.645); PeakPair |
| 7:00 | No second middle boss: the pair as the trough before the final surge (BEH l.660) | Rebuild | Boar + Hound |
| 8:00 | Swarmer + Splitter or Summoner or War Banner + optional (BEH l.661) | Mix3 or Pursuit | Fallback Pack Flanker; Pursuit |
| 9:00 | Swarmer + one of the listed roles, Pack Flanker among them, no third slot (BEH l.662) | PeakPair | Boar + Hound |
| 10:00 | Closing fight only (BEH l.663) | none | Siege-Breaker Ogre |

- Each ordinary arrival goes to the slot with the greatest owed count; ties by slot order; counts reset at a minute change (BEH l.647). This is arithmetic, not a random draw.
- Scripted clocks. Bosses: `boss_times_s` 5:00 and 10:00; elites: `elite_times_s` 1:30, 3:00, 6:15, 7:30, 8:45; at most 6 chests (BAL l.313 to l.315; BOS l.912). `elite_clear_before_boss_s` and `elite_clear_after_boss_s` (BAL l.928; BEH l.674). An elite alive at a warning withdraws with its health and returns after a middle boss, one every `elite_return_gap_s` (BEH l.697; LR4 at LR l.30); a spawn held by a clash waits `elite_resume_delay_s` (BAL l.319, l.1058). In the final fight no elite returns and no unpaid chest drops (BEH l.697).
- Events (BAL l.323 to l.332): stampede lane first at 2:00 then about every 90 s (`ev_stampede_*`), ring or wall first at 4:00 then every 150 s (`ev_ring_*`), ambush first at 5:00 then every 120 s (`ev_ambush_*`), gold runner at 2:15 and 8:00 (`ev_gold_runner_times_s`); `ev_min_gap_s`, `ev_boss_clear_s` (BAL l.330). Every event kind can run on any level (SYS l.452). Which of them run on LA1.1 is open: O4.
- The director's budget: `alive_min_start`, `alive_min_end`, `flow_start_per_min`, `flow_end_per_min`, `topup_share_per_s`, `pre_boss_ramp_s`, `pre_boss_ramp`, `post_boss_dip_s`, `post_boss_dip` (BAL l.283 to l.291). Caps `cap_phone`, `cap_ipad`, `cap_computer`, `cap_event_*` (BAL l.297 to l.301), the row chosen at the run's start (BAL l.303; LR515 (i)); `cap_toughness_convert` (BAL l.309). Where enemies appear: `spawn_ahead_share`, `spawn_ahead_arc_deg` (BAL l.338); `spawn_ring_margin_L`, `arrival_grace_s`, `despawn_far_margin_L`, `despawn_far_delay_s` and the definition of off screen (FEEL l.398 to l.404). Growth: `hp_clock_growth` (BAL l.238); `level_hp_step`, `land_hp_step`, `level_dmg_step`, `land_dmg_step`, `level_count_step`, `land_count_step` (BAL l.239 to l.242) are all at factor 1 on land 1, level 1, by their own formulas. `gold_carrier_share` (BAL l.224).

### 1.3 The enemies and the bosses

| Body | Role, class | Attack | Where |
|---|---|---|---|
| Boar Raider | Swarmer, Fodder, Walk | Hook | ROS l.42; BEH l.74, l.78 |
| Gargoyle Hound | Pack Flanker, Light, Run | Cut-in | ROS l.50; BEH l.123, l.127 |
| Ironclad Captain | named elite E1, slot 1 (1:30) | Shield-Wall Rally and its card | BEH l.680, l.688; ELI l.32, l.40 |
| Elite Boar Raider | slots 2 and 4 (3:00, 7:30) | Raking Pair | BEH l.680, l.688, l.90 |
| Elite Gargoyle Hound | slots 3 and 5 (6:15, 8:45) | Crossing Pair | BEH l.680, l.688, l.139 |
| Giant Boar Raider | first boss, 5:00, "Giant S" | Giant Hook (inherited) and Warcry Rally, card G1 | BOS l.912; CARD l.185 to l.196; BEH l.101; BOS `## 3. The giants` l.597 |
| Siege-Breaker Ogre | last boss, 10:00, Breaker | Breaker Charge B1, Overhead Smash B2, Quake Stomp B3; Wrong Foot; Wall Stun | BOS l.912; CARD l.18 to l.44; BOS `### 2.1 Breaker` l.243 |

- Class numbers: `hp_fodder`, `hp_light`, `hp_medium`, `hp_heavy`, `hp_elite`, `hp_boss` with `boss_slot_mult` and `last_boss_hp_mult_l12` (BAL l.172 to l.177); speeds and damage classes Walk, Run, Graze, Hit, Heavy, Crushing (BAL l.83 to l.90); elite version `elite_version_hp_by_class`, giant `giant_hp_share` (BAL l.231, l.232, l.960); `boss_scaling_share` (BAL l.242, l.946); `open_bonus_boss`, `open_bonus_giant` (BAL l.1029; LR44).
- A boss fight: the warning (BOS l.53 to l.61), the field clearing (BOS l.63; XR F2 l.81; LR33, LR62), the arena ring (BOS l.74), helpers (BOS l.101; LR1), the pattern of a fight (BOS l.130), what a boss drops (BOS l.180), if the knight dies (BOS l.190).

### 1.4 The knight's start

- Run level 1, the starter weapon at rank 1 (SYS l.66); on a first Ride the Greatsword and the horse (SYS l.21; XR I2 l.143); facing right (SYS l.92).
- `knight_health`, `knight_ride_speed_L_s`, `pickup_reach_L`, `safety_after_hit_s`, `knight_regen_per_s`, `armour_floor_share`, `crushing_cap_share`, `food_every_s`, `food_heal` (BAL l.69 to l.77); `contact_damage_interval_s` (BAL l.934; SYS l.104).
- Greatsword rows: WPN l.144 to l.160 (`w_greatsword_*`).
- A new save owns no permanent rank and none of the three single purchases (LR21 at LR l.47), so: no Extra Reroll, no Chest redraw, no Revive.
- Charges at Ride: `starting_rerolls`, `starting_banishes`, `starting_holds` (XR C1 l.33; BAL l.1047, l.1048).

### 1.5 What can come up in the Level up hand

- The card pool is fixed at Ride (XR A3 l.13). In it from the first run: the four starters (Greatsword, Knight's Lance, Spiked Flail, Longbow) and Fireball, Thunder Bell, Frost Horn, Censer, Blight Curse, Iron Bulwark: ten weapons (SYS l.186, l.187; table SYS l.142 to l.161). All twelve relics are open from the first run (SYS l.199 to l.214).
- No found-weapon loan on this level: the land's two are found on levels 5 and 8 (SYS l.188). So no FOUND badge and no banner here.
- Carried from the start: Greatsword. So a first hand's legal picks are nine new weapons, twelve new relics and the Greatsword's next rank (XR A3 l.13).
- Reachable inside this level by the rules: the evolved form of each of the ten weapons (a chest can evolve from the first minute, SYS l.287; the model's first evolution on this level is at 6.5 min in 96% of runs, BAL l.526); two fusions whose parents are both in this pool, Unbroken Charge (Knight's Lance + Iron Bulwark, WPN l.1097) and Comet Flail (Spiked Flail + Fireball, WPN l.1134); the mount's mutation stages of the elements carried (SYS l.315 to l.321; BLD l.138). How much of this Phase 1 must build is open: O5.
- Hand rules: `hand_size`, `early_new_weapon_hands`, `card_weights` (XR B2 l.23; BAL l.1045, l.1046; SYS l.251), short and fallback hands with `full_build_heal`, `full_build_gold` (XR B3 l.25; LR24), `rank_cap` (BAL l.1044), `slot_counts` (BAL l.1001; SYS l.271), `card_input_delay_s` (BAL l.1054; XR B5 l.29).

### 1.6 Reroll, Banish, Hold, Skip

| Tool | A run has | What it does | Where |
|---|---|---|---|
| Reroll | `starting_rerolls` (1), plus `extra_reroll_charges` if owned (not on a new save) | Draws new cards for the places not protected; a guarantee place gets another item that meets it; fallbacks and a Hold stay | SYS l.257; XR C1 l.33, C2 l.35 |
| Banish | `starting_banishes` (1) | Removes an item from this run's cards; for a carried item, no more ranks from cards or chests this run; confirm first; the place refills once | SYS l.258; XR C4 l.39; LR38 |
| Hold | `starting_holds` (1) | Keeps one shown item for the next hand; if the held item is picked now, the charge returns | SYS l.259; XR C3 l.37; LR349 |
| Skip | free, no counter | No pick; pays the hand's own level cost times `skip_xp_share`, rounded down, never under 1, without the XP gain upgrade | SYS l.260; XR C5 l.41; LR234 |

### 1.7 A chest

- Each killed elite and each middle boss drops one; the last boss drops none (XR D1 l.47; SYS l.278). On LA1.1 that is five elites and the Giant: six at most (SYS l.279).
- It opens when touched, and waits on the ground until then (SYS l.281). Count by `chest_odds` (XR D1 l.47; BAL l.377); the first chest opened in the first run uses `first_chest_rank_count` (XR D2 l.49; BAL l.1055); gold by `chest_gold` (BAL l.400).
- On touch: read the ready recipes; show each as a choice with Not now; a chosen change takes the first place; the other places are ranks for carried items, drawn with equal weight among legal targets; a place with no legal rank pays `chest_overflow_gold`; nothing takes effect until Collect (XR D3 to D5, D8, l.51 to l.61; SYS l.288, l.289).
- A chest never opened pays its stored base gold at the final clear, and nothing on a defeat (XR D9 l.63).

### 1.8 Experience and levels

- Gem values `xp_<class>` (BAL l.350); tiers `gem_tier_breaks` (BAL l.351); `gem_merge_over` (BAL l.353).
- `experience_curve` with `xp_first`, `xp_step`, `xp_curve` (BAL l.354; LR88). Totals to reach levels 5 to 40: BAL l.359 to l.361.
- XP is applied when collected; each threshold crossed advances the HUD level and queues a hand; hands open oldest first with no live frame between (XR B1 l.21).
- A middle boss pays `boss_payout_levels`, the last boss `last_boss_payout_levels`, of the experience the rider needs for his next level, fixed at the boss's death (BAL l.367 to l.373; LR1).

### 1.9 Gold and the results

- Sources on land 1 (BAL l.393 to l.410): `coin` by `gold_carrier_share`; `breakable_every_s`, `breakable_avg_gold`; `pouch` (an elite); `purse` (a caught gold runner); `boss_gold_pile`; `chest_gold`; `quarter_bonus` at `quarter_bonus_marks` on the wave clock (BAL l.1008, l.1009; XR G3 l.97); `clear_bonus`; `first_clear_bonus`. `land_gold_step` gives factor 1 on land 1 (BAL l.412).
- Settlement (XR G3 l.97; table XR l.107 to l.115): Clear banks collected gold, earned quarters, the clear bonus and the first-clear bonus. Death banks `gold_kept_on_death` of collected gold rounded down, earned quarters and `defeat_floor`. End the run and Restart bank the death share only.
- End of the level (XR F4 l.85, F5 l.87): Clear, rider safe, spawning stops, every dropped gem and coin settled, the fly-in for `victory_settle_s` (BAL l.1060), bank before Victory shows.
- The results show: time, kills, run level, damage per weapon, each gold line apart (collected, lost, bonuses, chest gold paid at the end), unlocks (SYS l.563, l.566, l.478; XR F5 l.87). Victory: Next Level, Upgrades, Retry, Main Menu. Defeat: Retry, Upgrades, Main Menu, and inside a ring the boss's name and health bar as it stood (SYS l.566; XR G7 l.105; LR68).

## 2. The order of a tick

The plan fixes part of it, in XR F1 (l.79), XR B1 (l.21), XR F2 (l.81), XR F4 (l.85), BLD l.40 and BLD l.47. The rest is PICK, marked so. One tick is `1 / sim_step_hz` (FEEL l.411).

| # | Step | Fixed by | Reads | Writes |
|---|---|---|---|---|
| 0 | Gate. If a hand, a chest, Pause, a prompt or a window freeze is open, take this tick's overlay inputs only and run no world step | XR F1 l.79 (`No new world ticks run while a reward overlay is open`); LR515 (h) | overlay, inputs | overlay, build, charges, draws, checkpoint |
| 1 | Take the tick's steering and pause inputs | K05 l.62 | input log | `rider.steer`, overlay |
| 2 | Clocks: tick + 1; wave clock + 1 unless a warning or a fight holds it; timers count down | XR F2 l.81; BOS l.57; FEEL l.411 | fight state | `clock.*`, timers |
| 3 | Schedule: note what falls due on the wave clock: boss warning, elite slot, event, quarter mark, minute change, checkpoint (PICK: the order in this cell) | BAL l.313 to l.330; XR H2 l.121 | `clock.wave`, data | `due.*`, `gold.quarters` |
| 4 | Director: ordinary arrivals by budget, cap, minute plan and owed counts; elite and event arrivals that are due (PICK: place) | BAL l.283 to l.309; BEH l.645 to l.647 | `clock.wave`, alive counts, `capRow`, camera | enemies; stream `spawn` |
| 5 | Rider moves: steering to speed and facing | FEEL `## 5. Steering` l.256; BLD l.39 | `rider.steer`, build stats | `rider.pos`, `rider.facing` |
| 6 | Enemies and their attacks move: pursuit, tells, strikes made into pending hit shapes, shots advanced by the swept test (PICK: place) | FEEL l.412; FEEL l.399 | rider, enemies | enemies, `hazards` |
| 7 | Rider's weapons fire and hit; kills and their effects: gems, coins, chests, the kill count, on-kill effects | XR F1 l.79 (first in a combat tick) | build, enemies, `rider.facing` | enemies, `field`, `stats`, events |
| 8 | If the last boss died in step 7: Clear. The rider is safe; steps 10 to 14 do not run; go to the end of the level | XR F1 l.79; XR F4 l.85; XR J7 l.213 | boss | `run.phase` |
| 9 | Pickups in reach are collected; XP applied; thresholds crossed queue hands; a touched chest is noted (PICK: before step 10, so that F1's `pickups already collected before that fatal hit` holds) | XR B1 l.21; XR F1 l.79; BLD l.42, l.43 | `field`, `rider.pos`, build stats | `xp`, `level`, `handQueue`, `gold`, `touchedChests` |
| 10 | Enemy damage to the rider: contact and pending hit shapes, through the safety windows, armour and the Crushing cap | XR F1 l.79 (before rewards open); BLD l.41; BAL l.72, l.74, l.75 | `hazards`, enemies, rider | `rider.hp`, safety timers, `stats.hits` |
| 11 | Healing and regeneration | BLD l.40 (`Regen adds after damage and healing events for the tick`) | build stats | `rider.hp` |
| 12 | Death: at zero health, the revive prompt if a charge is left, else the death moment and Defeat. No new pickup and no reward after it | XR F1 l.79; XR G1 l.93; XR J9 l.215 | `rider.hp`, charges | overlay or `run.phase` |
| 13 | Rewards open: a touched chest first, then the oldest queued hand. Checkpoint before a drawn hand or chest shows | XR F1 l.79; XR H2 l.121 | `touchedChests`, `handQueue` | overlay, draws, checkpoint |
| 14 | A boss warning due on this tick starts, after the reward pause of step 13 | XR F1 l.79; XR F2 l.81 | `due.boss` | fight state, enemies (field clearing), elites withdrawn |
| 15 | Clean-up: left-far-behind removal, gem merge, the periodic checkpoint and its state hash (PICK: place) | FEEL l.400; BAL l.353; XR H2 l.121; K05 l.63 | all | enemies, `field`, checkpoints |

Notes for whoever builds it:

- A length of time is whole ticks by LR86: `(T_ms * 60 + 999) // 1000`; each timer counts from the tick it starts with no carry between timers (FEEL l.411). Health, XP, lengths and gold stay fractional in the rules; counts are whole numbers (BLD l.47).
- Reward order after a death decision: resolve a revive, then a touched chest, then the card queue (XR F1 l.79). After Collect: a queued touched chest, then a queued hand, else live play with `overlay_safety_s` (XR D8 l.61; XR J24 l.230; LR60). Pause adds no fresh safety (SYS l.107).
- The field clearing at a warning adds no kill and sets off no on-kill effect; on-screen bodies leave their gems and coins, off-screen ones leave nothing (XR F2 l.81; BEH l.697).

## 3. A split of `src/sim/` into modules

K05 l.52 gives `src/sim/` one owner at a time. To let several agents build at once, this map splits it into sub-folders, one owner each, under one frozen contract. That is a change of the kit's ownership line and is the lead's to allow: O6.

### 3.1 The modules, and which blocks which

| # | Folder | Holds | Waits for | Blocks |
|---|---|---|---|---|
| S0 | `src/sim/contract/` | The types of 3.2 to 3.6, the tick helper of LR86, the step list of section 2 as an ordered table, the data reader's types | `src/data/` shape from the pipeline agent; the generator in `src/core/` (K05 l.61) | every other module |
| S1 | `src/sim/loop/` | The step function, the clocks, the schedule, overlays' gate, the streams, the state hash, checkpoints, the replay record and its check | S0 | bots, replay, app |
| S2 | `src/sim/rider/` | Steering to motion, facing, health, hurt, safety windows, armour, healing, death and the revive routine | S0 | S5, S6 fixtures |
| S3 | `src/sim/weapons/` | Timers, aim rules, hit shapes, hits and re-hits, statuses, the build's stat order, evolved forms, fusions, mutation stages, damage per weapon. One file per weapon, so sub-owners can take weapons at once | S0 | bots' measures |
| S4 | `src/sim/enemies/` | The two regulars, their elite forms, the named elite, motion classes, attack cards as state machines, contact, arrival grace, far removal | S0 | S5, S6 |
| S5 | `src/sim/director/` | The budget, the minute plan, profiles and owed counts, caps and the toughness conversion, spawn places, elite slots, events | S0; S4's body list (ids only) | bots' measures |
| S6 | `src/sim/boss/` | Warning, field clearing, withdrawal, the ring, the two bosses' loops, openings, helpers, the payout, the pile, the middle boss's chest, Clear | S0; S4's attack machine | results |
| S7 | `src/sim/cards/` | XP, levels, the hand queue, building a hand, the four tools, fallbacks | S0 | UI's Level up screen |
| S8 | `src/sim/chests/` | Chest count, recipes, the choice, the rank preview, Collect, the unopened chest at Clear | S0; S7's legality functions | UI's chest screen |
| S9 | `src/sim/field/` | Things on the ground: gems, coins, pouch, food, the other pickups, breakable props, gem merge, collection; gold credit, settlement and the results receipt | S0 | results screens |

S0 is written first by one agent and frozen; S1 to S9 then run at once against it, each with stubs of the others taken from the contract. A change to S0 after the freeze goes through the lead (`kit/REQUESTS.md`, K05 l.20).

### 3.2 The state's shape (S0; PICK, the names are code names and no word of the game)

```
State {
  meta:     { dataHash, buildCommit, seed, capRow, start: RunStart }
  clock:    { tick, wave, held: none | warning | fight | cleared, minute }
  run:      { phase: live | overlay | settling | victory | defeat | ended, overlay: Overlay | null }
  rider:    { pos, vel, facing, steer, hp, maxHp, safetyUntil, contactUntil, reviveLeft }
  build:    { weapons: Slot[], relics: Slot[], banished: Id[], closed: Id[], mutation: {element: stage}, derived: Stats }
  charges:  { reroll, banish, hold, redraw }
  xp:       { current, level, handQueue: {level, cost}[], handsShown, held: Id | null }
  enemies:  Enemy[]            // stable ids in spawn order; {id, body, role, form, pos, hp, state, timers}
  hazards:  Hazard[]           // pending hit shapes and shots, with owner and class
  field:    { gems, coins, pickups, chests: {id, source, baseGold, opened}[], props }
  director: { owed: per slot, alive, held elites, elite slot index, event clocks }
  boss:     { id, hp, maxHp, ring, loop state, open } | null
  gold:     { collected, quarters, chestGoldAtEnd, lines }
  stats:    { kills, hitsTaken, damageByWeapon, lostByMinute, firstCardTick, firstChestTick, firstEvolutionTick, bossKillTicks }
  draws:    { levelUp, chestDrop, rankAssign, redraw }   // operation indices and stored outcomes, XR H3
  log:      { checkpoints: {tick, hash}[] }
}
```

- Everything the screens draw is a function of the save, this state, the open screen, the window and `text_size_pct` (K05 `## The state` l.87). Nothing the screens hold feeds back but as an input event.
- The hash covers the whole state but `log`; lists hash in id order (PICK).
- `stats` holds exactly what the riders' table needs (section 5), so that `bots/` reads and never recomputes.

### 3.3 The run's start (S0; part of the replay file)

K05 l.63 names the start as `the save's ranks, the loadout, the land and the level`. The rules read more of the save than that. PICK, `RunStart` holds: the ten permanent ranks; the three single purchases (XR C1 l.33, D6 l.57, G1 l.93); the bought card-pool unlocks and the level's loan, if any (XR A3 l.13); the loadout (starter, mount); the land and the level; whether this is the first run, for the first chest (XR D2 l.49) and the teaching captions; whether the level was cleared before, for `first_clear_bonus` (XR G3 l.97). See O7.

### 3.4 The events (S0; out of the rules, for the screens, the sound counts and the riders)

Each event carries its tick. PICK list:

`enemySpawned`, `enemyHit`, `enemyKilled {credit}`, `riderHit {class, raw, taken}`, `riderHealed`, `pickupCollected {kind}`, `xpGained`, `levelEarned`, `handOpened {handNo, cards}`, `toolUsed {tool}`, `handPicked`, `handSkipped {xp}`, `chestDropped`, `chestOpened {count}`, `chestChoice`, `chestRedrawn`, `chestCollected`, `evolved`, `fused`, `mutationStage`, `eliteArrived`, `eliteWithdrawn`, `eliteReturned`, `eventStarted {kind}`, `bossWarning`, `fieldCleared`, `ringLocked`, `bossOpen`, `bossKilled`, `quarterReached`, `checkpoint {hash}`, `revivePrompt`, `revived`, `runEnded {route}`.

The sound events of `game-plan/sound/cues.tsv` are mapped from these outside the rules (K05 l.58: no sound in `src/sim/`); `npm run bots` counts them (K05 `## Tests` l.244).

### 3.5 The named random streams (S0)

- The plan names four, and fixes how they are drawn: from the run seed, a stable object id and its operation index, with the outcomes and the indices stored; a hand or a chest closed and opened again draws nothing new (XR H3 l.123; K05 l.61, l.234). They are `levelUp` (per hand number), `chestDrop` (per chest id: the count), `rankAssign` (per chest id and position), `redraw` (per chest id and redraw index).
- The others are the Builder's to name and log (K05 l.61). PICK: `spawn.place`, `spawn.event`, `gold.carrier`, `prop.drop`, `crit`, `enemy.pick` (any choice an attack card leaves to chance), `boss.loop` (any choice a boss kit leaves to chance). One stream each; a draw in one never moves another (K05 l.61).
- `draw.fx` is for drawing only and is never read by the rules (K05 l.61). The riders' own skill draws (`dodge_*`) live in `bots/`, outside the rules: a rider's run reaches the rules as inputs only.

### 3.6 The input events, each with its tick (S0)

K05 l.62: steering, a card picked, Reroll, Banish, Hold, Skip, pause, a prompt answered. Nothing else enters. PICK of the shapes:

| Input | Fields | Notes |
|---|---|---|
| `steer` | `x`, `y` as whole numbers on a fixed grid, logged when changed | PICK: the device layer in `src/app/` applies only the device's own settings (`touch_stick_deadzone`, `touch_stick_sensitivity`, `gamepad_deadzone`, `keyboard_socd_mode`, FEEL l.521 to l.528) and hands a tilt and direction; the rules apply `steer_min_speed_ratio`, `steer_full_tilt`, `steer_analog_curve`, `rider_accel_s`, `rider_stop_s`, `facing_flip_deadzone` (FEEL l.513 to l.519). So a replay does not depend on the device |
| `pick` | visible position | Keyboard number keys pick visible positions only (XR B5 l.29); refused inside `card_input_delay_s` |
| `reroll`, `skip` | none | XR C2, C5 |
| `hold`, `banish` | target position; for Banish then `confirm` or `cancel` | XR C3, C4; LR349 |
| `pause`, `resume` | none | A checkpoint is written at Pause (XR H2 l.121) |
| `prompt` | prompt kind and answer: chest choice (a recipe or Not now), `redraw`, `collect`, revive (Rise again or Fall), Leave, End the run, Restart, with their confirms | XR D3 to D8; XR G1, G6 |
| `freeze`, `thaw` | none | The window rule's freeze (LR515 (h)). PICK: logged like Pause, so that a replay shows where it stood |

Skipping a chest's reveal is drawing only and is no input of the rules (XR D7 l.59; XR H3: `skipping animation ... advances no draw`).

### 3.7 The replay file's fields (K05 l.63)

| Field | From |
|---|---|
| `seed` | K05 l.63 |
| `dataHash` (hash of `src/data/`), `buildCommit` | K05 l.63; a replay on an older `src/data/` is refused by name |
| `start` | K05 l.63, widened as 3.3 |
| `capRow` | K05 l.63; LR515 (i); BAL l.303 |
| `inputs[]`, each with its tick | K05 l.62, l.63 |
| `checkpoints[]`, each a tick and a state hash | K05 l.63; `npm run replay` passes only when every one is equal |
| `format` (a version of this file) and `end` (route, tick, banked gold, run level, kills) | PICK: `end` lets `the same run at each picture rate ends the same` (K05 l.64) be read without a diff of states |

### 3.8 Acceptance tests, module by module

The first source is the arithmetic of the check scripts and of the model (K05 l.65; K07 M3 names `check_settings.py`, `check_build.py`, `check_catalogue.py`, `check_feel.py`, `check_weapons.py` in `game-plan/model/`). Each test reads its expected numbers from the plan or from the script's output through the pipeline, never typed.

| Module | Test | Source |
|---|---|---|
| S0 | Every row of the tick table gives its tick count by the LR86 rule (15 rows, from the 0.05 s tell step to the lords' rests) | FEEL l.417 to l.433; `check_feel.py` |
| S0 | The step list equals the table of section 2 in order; a step out of order fails | XR F1 l.79 |
| S1 | A recorded run played again is equal at every checkpoint; the same run at each picture rate (30, 60 and 120 pictures a second) ends the same | K05 l.63, l.64, l.233; `game-plan/STORES.md` l.173; K07 M4 |
| S1 | The accumulator: a frame longer than `sim_max_frame_dt_s` runs at most the six ticks the plan states; a stall over the plan's 0.50 s pauses by `pause_on_focus_loss` | FEEL l.412, l.554 |
| S1 | A draw added to one named stream moves no other; a hand or a chest opened, closed and opened again draws nothing new | K05 l.234; XR H3 l.123 |
| S1 | Checkpoints fall where XR H2 lists them, and every `run_checkpoint_s` of live play | XR H2 l.121; BAL l.1053 |
| S1 | A replay made on another `src/data/` is refused by name | K05 l.63 |
| S2 | Keyboard: eight directions at one speed; `rider_accel_s` and `rider_stop_s` take the ticks the tick table gives; a run starts facing right | FEEL l.420, l.421; SYS l.92 |
| S2 | Incoming damage: the worked example of `check_build.py` (a Hit less the armour of its fixture; the floor of `armour_floor_share`; the Crushing cap of `crushing_cap_share`) | BLD l.41, l.49; `check_build_output.txt` |
| S2 | No second hit inside `safety_after_hit_s`; contact once per `contact_damage_interval_s`; one new `overlay_safety_s` after a chained chest and hand, none after Pause | BAL l.72, l.934; XR J24 l.230 |
| S2 | The swept test stops the fastest shot the data holds against `rider_hurt_radius_L` | FEEL l.412; K05 l.233 |
| S3 | Each weapon on a still target and on its kind's crowd reads the `One target` and `Crowd` columns of `check_weapons.py` for ranks 1 to 5 and the evolved row | `check_weapons_output.txt`; WPN l.44 to l.64 |
| S3 | The stat order: the six-relic worked test of BLD l.49 gives its printed hit, period, radius, shots, flight and life; rows are not multiplied by `weapon_rank_mult` again | BLD l.30 to l.49; `check_build.py` |
| S3 | Aim ties: the nearer foe first, then the older | SYS l.99 |
| S3 | Greatsword: a foe takes at most one side cut in one attack | WPN l.148, l.160; LR82 |
| S4 | Each attack card: tell, strike and recovery last the card's times in ticks; no tell starts inside `arrival_grace_s` of coming on screen | BEH l.78, l.127, l.90, l.139; FEEL l.399 |
| S4 | A non-attacking ordinary enemy `despawn_far_margin_L` past the edge for `despawn_far_delay_s` is removed with no reward | FEEL l.400 |
| S5 | The minimum alive and the flow at 0:00 and at the clock's end are the settings; between, they rise evenly; the ramp and the dip apply in their windows | BAL l.283 to l.291; MODEL l.366 on |
| S5 | The resolved slots and profile of every minute equal the table of 1.2; arrivals over a minute match the shares within one body by the owed-count rule | BEH l.645 to l.663; BAL l.205 to l.222 |
| S5 | Elites arrive at `elite_times_s`, bosses at `boss_times_s`; no elite inside the clear windows; five slots hold the bodies of BEH l.680 and l.688 | BAL l.313 to l.319 |
| S5 | With the cap of each row, the count on screen never passes it and the budget not spawned becomes health (`cap_toughness_convert`) | BAL l.297 to l.309 |
| S5 | Opening minute, no upgrades: bodies alive at 0:15, 0:30, 1:00 and 1:30 read beside the model's least, median and most | BAL l.728; MODEL `opening_minute` l.736 |
| S6 | Field clearing: no kill added, no on-kill effect, gems and coins left by on-screen bodies only; an elite withdraws with its health and returns after the middle boss | XR F2 l.81; BEH l.697; LR33, LR4 |
| S6 | Health of both bosses by the settings of BAL l.177, l.232, l.946 (see O8 on the Giant) | BAL; MODEL l.493 |
| S6 | The Ogre: Wrong Foot by `ogre.wrongfoot_turn_deg`, `ogre.wrongfoot_window_s`, `ogre.wrongfoot_open_s`; Wall Stun by `breaker.wall_stun_s`; an open boss takes `open_bonus_boss` | CARD l.37 to l.42; BAL l.1029 |
| S6 | The last kill wins before pending enemy damage; no hand opens; a ground chest pays its base gold only | XR F1 l.79; XR J7 l.213 |
| S7 | XP needed for each level-up, levels 1 to 30, equals the model's printed list; the totals to reach levels 5 to 40 equal the plan's row | MOUT l.5, l.6; BAL l.354 to l.361; MODEL `xp_need` l.194 |
| S7 | Worked examples J1, J2, J3, J13, J14 | XR l.207 to l.209, l.219, l.220 |
| S7 | The first `early_new_weapon_hands` hands hold a new weapon while a slot is free; from the next, a carried rank if one exists; never the same item twice | XR B2 l.23; SYS l.242, l.266 |
| S7 | Skip pays the floor of cost times `skip_xp_share`, never under 1; its credit can cross a threshold and queues at the tail | XR C5 l.41; LR234 |
| S8 | Worked examples J4, J5, J6, J8, J17 | XR l.210 to l.214, l.223 |
| S8 | Over many seeds the chest counts fall by `chest_odds`; the first chest opened in a first run holds `first_chest_rank_count` | BAL l.377, l.1055; XR D2 l.49 |
| S9 | Settlement: J9 and J18 (the death share rounded down, one quarter, `defeat_floor`; End the run pays the share only) | XR l.215, l.224; XR G3 l.97 |
| S9 | A full clear with no pickup but the scripted ones banks the three quarters, `clear_bonus` and `first_clear_bonus` on top of collected gold | XR l.109; MODEL l.622 |
| S9 | Over `gem_merge_over` gems a new gem joins the nearest large one and no XP is lost | BAL l.353; SYS l.133 |
| all | The riders' table of section 5 | K07 M5 |

## 4. The data each module needs

The pipeline agent's output (`src/data/`, each value with its plan file and line, K05 l.232) can be checked against this list. `work/check_map.py` checks every row of the first table against the plan.

### 4.1 Settings by name

<!-- settings-table-start -->
| Setting | Value the plan shows | File | Line | Module |
|---|---|---|---|---|
| `sim_step_hz` | 60 | FEEL | 553 | S0 |
| `sim_max_frame_dt_s` | 0.10 | FEEL | 554 | S1 |
| `frame_cap` | 60 | FEEL | 555 | app |
| `pause_on_focus_loss` | on | FEEL | 536 | app |
| `run_checkpoint_s` | 10 | BAL | 1053 | S1 |
| `level_length_s` | 600 | BAL | 924 | S1 |
| `boss_times_s` | 5:00, 10:00 | BAL | 313 | S1 |
| `elite_times_s` | 1:30, 3:00, 6:15, 7:30, 8:45 | BAL | 313 | S5 |
| `elite_clear_before_boss_s` | | BAL | 928 | S5 |
| `elite_clear_after_boss_s` | | BAL | 928 | S5 |
| `elite_resume_delay_s` | 0.50 | BAL | 1058 | S5 |
| `elite_return_gap_s` | | BEH | 697 | S5 |
| `lesson_beat_s` | | BEH | 517 | S5 |
| `boss_warning_s` | 3.0 | BAL | 1057 | S6 |
| `wave_profile_by_minute` | | BAL | 215 | S5 |
| `alive_min_start` | 15 | BAL | 283 | S5 |
| `alive_min_end` | 130 | BAL | 284 | S5 |
| `flow_start_per_min` | 40 | BAL | 286 | S5 |
| `flow_end_per_min` | 200 | BAL | 287 | S5 |
| `topup_share_per_s` | 0.25 | BAL | 289 | S5 |
| `pre_boss_ramp_s` | 45 | BAL | 290 | S5 |
| `pre_boss_ramp` | 1.2 | BAL | 290 | S5 |
| `post_boss_dip_s` | 30 | BAL | 291 | S5 |
| `post_boss_dip` | 0.6 | BAL | 291 | S5 |
| `cap_phone` | 150 | BAL | 297 | S5 |
| `cap_ipad` | 220 | BAL | 297 | S5 |
| `cap_computer` | 300 | BAL | 297 | S5 |
| `cap_toughness_convert` | on | BAL | 309 | S5 |
| `spawn_ahead_share` | 0.5 | BAL | 338 | S5 |
| `spawn_ahead_arc_deg` | 120 | BAL | 338 | S5 |
| `spawn_ring_margin_L` | 0.75 | FEEL | 549 | S5 |
| `arrival_grace_s` | 0.40 | FEEL | 550 | S4 |
| `despawn_far_margin_L` | 4.00 | FEEL | 551 | S4 |
| `despawn_far_delay_s` | 4.00 | FEEL | 552 | S4 |
| `ev_min_gap_s` | 20 | BAL | 330 | S5 |
| `ev_boss_clear_s` | 20 | BAL | 330 | S5 |
| `hp_clock_growth` | 0.70 | BAL | 238 | S4 |
| `level_hp_step` | 0.09 | BAL | 239 | S4 |
| `land_hp_step` | 0.15 | BAL | 240 | S4 |
| `level_dmg_step` | 0.03 | BAL | 242 | S4 |
| `boss_scaling_share` | 0.60 | BAL | 946 | S6 |
| `gold_carrier_share` | 1 in 50 | BAL | 224 | S9 |
| `hp_fodder` | 8 | BAL | 172 | S4 |
| `hp_light` | 20 | BAL | 173 | S4 |
| `hp_medium` | 45 | BAL | 174 | S4 |
| `hp_heavy` | 110 | BAL | 175 | S4 |
| `hp_elite` | 650 | BAL | 176 | S4 |
| `hp_boss` | 2,200 | BAL | 177 | S6 |
| `boss_slot_mult` | | BAL | 177 | S6 |
| `last_boss_hp_mult_l12` | 1.35 | BAL | 177 | S6 |
| `elite_version_hp_by_class` | | BAL | 231 | S4 |
| `giant_hp_share` | 0.8 | BAL | 960 | S6 |
| `open_bonus_boss` | 0.50 | BAL | 1029 | S6 |
| `open_bonus_giant` | 0.50 | BAL | 1029 | S6 |
| `knight_health` | 100 | BAL | 69 | S2 |
| `knight_ride_speed_L_s` | 4.0 | BAL | 70 | S2 |
| `pickup_reach_L` | 1.5 | BAL | 71 | S9 |
| `safety_after_hit_s` | 0.50 | BAL | 72 | S2 |
| `knight_regen_per_s` | 0 | BAL | 73 | S2 |
| `armour_floor_share` | 0.50 | BAL | 74 | S2 |
| `crushing_cap_share` | 0.60 | BAL | 75 | S2 |
| `food_every_s` | 70 | BAL | 76 | S9 |
| `food_heal` | 30 | BAL | 77 | S9 |
| `contact_damage_interval_s` | 0.50 | BAL | 934 | S2 |
| `overlay_safety_s` | | BAL | 1059 | S2 |
| `rider_hurt_radius_L` | 0.32 | FEEL | 468 | S2 |
| `steer_min_speed_ratio` | | FEEL | 513 | S2 |
| `steer_full_tilt` | | FEEL | 514 | S2 |
| `steer_analog_curve` | | FEEL | 515 | S2 |
| `rider_accel_s` | | FEEL | 516 | S2 |
| `rider_stop_s` | | FEEL | 517 | S2 |
| `facing_flip_deadzone` | | FEEL | 519 | S2 |
| `touch_stick_mode` | | FEEL | 521 | app |
| `touch_stick_size` | | FEEL | 522 | app |
| `touch_stick_deadzone` | | FEEL | 523 | app |
| `touch_stick_sensitivity` | | FEEL | 524 | app |
| `touch_stick_zone_pct` | | FEEL | 525 | app |
| `keyboard_socd_mode` | | FEEL | 526 | app |
| `key_bindings` | | FEEL | 527 | app |
| `gamepad_deadzone` | | FEEL | 528 | app |
| `right_stick_facing` | | FEEL | 529 | app |
| `gamepad_vibration` | | FEEL | 530 | app |
| `gamepad_prompts` | | FEEL | 531 | app |
| `mouse_control_mode` | | FEEL | 532 | app |
| `text_size_pct` | | SET | 40 | ui |
| `damage_mult_cap` | | BLD | 34 | S3 |
| `cooldown_min_s` | | BLD | 35 | S3 |
| `mount_speed_cap_L_s` | | BLD | 39 | S2 |
| `crit_damage_mult` | | BLD | 45 | S3 |
| `weapon_rank_mult` | | BAL | 138 | tests |
| `weapon_evolved_mult` | | BAL | 138 | tests |
| `rank_cap` | | BAL | 1044 | S7 |
| `hand_size` | | BAL | 1045 | S7 |
| `early_new_weapon_hands` | | BAL | 1046 | S7 |
| `card_weights` | | BAL | 1046 | S7 |
| `slot_counts` | | BAL | 1001 | S7 |
| `starting_rerolls` | | BAL | 1047 | S7 |
| `extra_reroll_charges` | | BAL | 1047 | S7 |
| `starting_holds` | | BAL | 1048 | S7 |
| `starting_banishes` | | BAL | 1048 | S7 |
| `skip_xp_share` | | BAL | 409 | S7 |
| `card_input_delay_s` | | BAL | 1054 | S7 |
| `full_build_heal` | | BAL | 410 | S7 |
| `full_build_gold` | | BAL | 410 | S7 |
| `chest_odds` | | BAL | 377 | S8 |
| `chest_gold` | | BAL | 400 | S8 |
| `first_chest_rank_count` | | BAL | 1055 | S8 |
| `chest_overflow_gold` | | BAL | 408 | S8 |
| `chest_redraw_charges` | | BAL | 1049 | S8 |
| `gem_tier_breaks` | | BAL | 351 | S9 |
| `gem_merge_over` | 400 | BAL | 353 | S9 |
| `experience_curve` | | BAL | 354 | S7 |
| `xp_first` | 8 | BAL | 354 | S7 |
| `boss_payout_levels` | | BAL | 367 | S6 |
| `last_boss_payout_levels` | | BAL | 367 | S6 |
| `coin` | 1 | BAL | 395 | S9 |
| `breakable_every_s` | | BAL | 396 | S9 |
| `breakable_avg_gold` | | BAL | 396 | S9 |
| `pouch` | 10 | BAL | 397 | S9 |
| `purse` | 50 | BAL | 398 | S9 |
| `boss_gold_pile` | 40 | BAL | 399 | S6 |
| `quarter_bonus` | 25 | BAL | 401 | S9 |
| `quarter_bonus_marks` | | BAL | 1008 | S9 |
| `clear_bonus` | 150 | BAL | 402 | S9 |
| `first_clear_bonus` | | BAL | 403 | S9 |
| `gold_kept_on_death` | | BAL | 404 | S9 |
| `defeat_floor` | | BAL | 404 | S9 |
| `land_gold_step` | | BAL | 412 | S9 |
| `victory_settle_s` | 1.2 | BAL | 1060 | S9 |
| `upgrade_spend_share` | | BAL | 39 | bots |
| `dodge_contact` | | BAL | 495 | bots |
| `dodge_tell` | | BAL | 495 | bots |
| `dodge_boss` | | BAL | 495 | bots |
| `dodge_lord` | | BAL | 495 | bots |
<!-- settings-table-end -->

`sim_max_steps_per_frame` has no row in a settings table: it stands only in the prose of FEEL l.412. See O9.

### 4.2 Tables by file and section

| Module | Table or section | Where |
|---|---|---|
| S0, S1 | The clock of the simulation; the tick table | FEEL `## 7.` l.409 to l.433 |
| S2 | The knight's starting numbers; class words | BAL `## 2.` l.65 to l.90 |
| S2 | Steering; every steering setting | FEEL `## 5.` l.256 to l.286; FEEL `## 8.` l.513 to l.532 |
| S2, S3 | Stat order and limits; crits and Luck; statuses; pickups; mount mutations | BLD l.28 to l.51, l.53, l.77, l.116, l.138 |
| S3 | Rules shared by every weapon; attack timing | WPN l.42 to l.143 |
| S3 | The ten weapons of the pool: Greatsword l.144, Knight's Lance l.189, Spiked Flail l.238, Longbow l.283, Fireball l.329, Frost Horn l.467, Iron Bulwark l.557, Thunder Bell l.654, Censer l.799, Blight Curse l.888; the two fusions l.1097, l.1134; settings of the file l.1250 | WPN |
| S3 | The weapon table with its aim rules; the twelve relics; relic steps per rank | SYS l.142 to l.163, l.199 to l.214; BAL l.145 to l.158; BLD `## Relics` l.5 |
| S4 | Enemy classes; variants | BAL `## 4.` l.170 to l.178, l.228 to l.232 |
| S4 | Swarmer and Pack Flanker cards, with their elite and giant moves | BEH l.74 to l.150 |
| S4 | Boar Raider, Gargoyle Hound | ROS l.42, l.50 |
| S4 | Ironclad Captain | ELI l.32 to l.44 |
| S5 | Arrivals by role; profiles | BAL l.201 to l.222 |
| S5 | The minute plan; slot rules; elite slots; first meetings | BEH l.643 to l.663, l.674 to l.697, l.705 to l.707 |
| S5 | The spawn director; caps; clocks; events; where enemies appear | BAL `## 6.` l.273 to l.342 |
| S5 | Spawning, arrival grace, far removal, off screen | FEEL l.394 to l.405 |
| S6 | The rules of a boss fight | BOS `## 1.` l.51 to l.210 |
| S6 | The Breaker kit; the giants; LA1's bosses; the order on LA1 | BOS l.243, l.597, l.686, l.906 to l.912 |
| S6 | The two body cards | CARD l.18 to l.44, l.185 to l.196 |
| S6 | Per-boss card settings by land | BAL l.1096 |
| S7 | Words and legal choices; hands; tools | XR `## A.` to `## C.` l.7 to l.43 |
| S7 | Experience; what a boss fight pays | BAL `## 7.` l.346 to l.373 |
| S8 | Chests and transformations | XR `## D.` l.45 to l.63; SYS `## 6.` l.274 to l.311 |
| S9 | Gold; where it comes from | BAL `## 8.` l.381 to l.412 |
| S9 | Death, revive and exits; the end of a level | XR `## G.` l.91 to l.115; XR F4 to F6 l.85 to l.89 |
| S9 | Pickups | SYS l.118 to l.134; BLD l.116 |
| all | Worked examples J1 to J30 | XR `## J.` l.201 to l.236 |
| all | Every setting of the balance file | BAL `## 11.` l.918 on |

## 5. The automated riders

### 5.1 The three riders

BAL l.39: no upgrades, the expected upgrades, all upgrades; all three ride with the same skill; only their permanent ranks differ. The expected rider spends `upgrade_spend_share` of what the campaign banked (BAL l.39, l.1023). The all-upgrades rider holds every rank of the ten kinds and the Revive (MOUT l.3; MODEL `rider` l.182).

On a new save at land 1, level 1 the expected rider has 0 ranks, so it is the no-upgrades rider and the model prints the same row for both (BAL l.526, l.527). The table still prints three riders (K07 M5).

Skill: `dodge_contact`, `dodge_tell`, `dodge_boss`, `dodge_lord` (BAL l.495; K07 M5). In the model a dodge is a share of attempts that do no harm (MODEL l.589 to l.596). A rider in `bots/` plays the real rules through inputs, so the share must be turned into riding: O10 gives the pick.

### 5.2 How the model plays a level (MODEL `run_level`, l.366 to l.636)

- One rider, one level, one second at a time, on fixed seeds; `cell` plays 300 seeds from seed 0 (MODEL l.639); the opening minute 200 seeds from 40000 (MODEL l.736); the first defeat 200 seeds from 41000 (MODEL l.752).
- It reads no file: every setting is typed into its settings block and printed back under Settings used (BAL l.494).
- The schedule for levels 1 and 2: one middle boss at 300 s, the last at 600 s, elites at 90, 180, 375, 450, 525 s (MODEL `schedule` l.216 to l.222).
- Each second: the director's minimum and flow rise evenly with the clock, with the ramp, the dip and the top-up, held under the computer's cap; a class mix that drifts from Fodder toward tougher classes with the clock; crowd damage against the average health; elites take part of the single-target damage first; contact attempts and special attacks are dodged by the shares; healing, food and props; quarters counted (MODEL l.540 to l.613).
- A boss fight is an inner loop a second at a time: the field is cleared and its experience collected, the boss takes single-target damage with the opening gain, attacks come at a fixed interval and are dodged by `dodge_boss` (MODEL l.479 to l.540).
- The build: a starter at rank 1; each hand is three shuffled offers, the first two hands forced to hold a new weapon; the rider takes the best by a fixed score (new weapons first up to three, then ranks, recipe relics before other relics) (MODEL `Build` l.225 to l.288).
- Banked gold: on a clear, collected gold plus three quarters, the clear bonus and the first-clear bonus; on a defeat, the kept share plus quarters plus the floor (MODEL l.619 to l.624).
- What it is not: it knows no attack shape, no ground, no crowd motion, no role (BAL l.490, l.498). Every boss fight of a land is one pooled fight (BAL l.496). So the riders are compared with it by its measures and their spread, never tick by tick (K05 l.65).

### 5.3 The target rows that hold for land 1, level 1

Targets: BAL l.43 to l.61. Model readings: BAL l.526 to l.528 (300 seeds a cell), BAL l.728 and l.730 (200 seeds), with the plan's own verdicts at BAL l.860 to l.888.

| Target row (BAL) | No upgrades: band, model | Expected: band, model | All upgrades: band, model |
|---|---|---|---|
| Clear rate, level 1 of a land (l.45) | 85% or more; 99%; met (l.861) | 90% or more; 99%; met (l.860) | 95% or more; 100%; met (l.884) |
| Health lost per minute (l.51) | 25 to 40%; 15.5; not met, levers `graze`, `hit`, `heavy`, `crushing` (l.882) | 15 to 30%; 15.5; met (l.879) | 5 to 30%; 4.6; not met (l.885) |
| Worst single minute (l.52) | 60 to 90%; 40.0; not met (l.883) | 50 to 100%; 40.0; not met, lever `level_dmg_step` (l.880) | under 90%; 14.0; met (l.886) |
| Minute of first evolution (l.53) | no band | 4:00 to 7:00; 6.5 in 96% of runs; met (l.873) | 4:00 to 6:00; 5.0; met (l.884) |
| Cards per 10 minute clear (l.54) | no band | 24 to 32; 27; met (l.869) | 28 to 34; 34; met (l.887) |
| Chests per clear (l.55) | no band | 6; 6; met (l.870) | 6; 6; met (l.884) |
| Boss kill time, middle boss (l.56) | no band | 30 to 70 s; 31 s; met (l.874) | 20 to 60 s; 17 s; not met, lever `hp_boss` or `boss_slot_mult` (l.888) |
| Boss kill time, last boss (l.57) | no band | 25 to 60 s; 28 s; met with `last_boss_hp_mult_l12` (l.875) | 15 to 45 s; 15 s; met (l.876) |
| First level-up card (l.59) | no band | 8 to 17 s; 11 s; met (l.872) | same |
| First chest of the first run (l.60) | no band | about two minutes; median 2:06, 1:49 to 2:47; met (l.871) | same |
| Full build at rank 5 inside one level (l.61) | no band | never; median 35 rank points of 60; met as a median (l.878) | never; 41 |

Rows of BAL l.46 to l.50 and l.58 are about other levels and the lords and do not hold here; the table prints them as `not this level`.

Beside the rows, the model prints for this level: gold on a clear 1260 and on a defeat 591 (none, expected), 1547 on a clear (all) (BAL l.526 to l.528); the rider's level by minute 1, 4, 7, 10, 13, 17, 18, 21, 23, 25, 28 (MOUT l.46; BAL `### Rider level by minute` l.545); kills by minute ending at 4,374 (MOUT l.56; BAL l.558); bodies alive in the opening minute (BAL l.728).

### 5.4 What `npm run bots` prints

K07 M5 (l.37): every target row of section 1 for each rider beside the model's reading in MOUT, read with the words of LR93. PICK of the layout:

```
Dusk Knight riders, LA1 level 1, <N> seeds a rider, data <hash>, build <commit>, cap row Computer
| Target row (BALANCE.md line) | Rider | Band | Model (seeds) | Riders (seeds, 95% interval) | Reading (LR93) | Lever if not met |
```

- One line per target row and rider. The band and the model's reading are read by a script from BAL and MOUT with their lines, never typed (rule 4 of the brief).
- LR93 (LR l.119): met when the reading is inside the band; at the edge when it is outside but its 95% interval reaches the band; not met when the whole interval is outside. Every rate is given with its seed count and the width of its interval at that count.
- LR88 (LR l.114) set four of the rows: the first card at 8 to 17 s by `xp_first`; the first chest at about two minutes with the first elite at 1:30; the last boss of levels 1 and 2 by `last_boss_hp_mult_l12`; the mean of levels 5 to 9 (not this level).
- A row that reads not met is not a failed check: it is logged with the plan's lever (BAL l.856 to l.890) and shown at the next play review (K07 M5). The check fails only when a level was not played to an end without error, the table was not printed and committed, or a replay of a run does not pass M4 (K07 M5).
- Under the table: gold banked on a clear and on a defeat, level by minute, kills by minute, bodies alive in the opening minute, each beside the model's line; and the count of every sound event fired (K05 l.134, l.244).
- PICK: 300 seeds a rider, the model's own count for a cell (MODEL l.639), on the Computer cap row, which is the row the model holds (MODEL l.553). Each run writes its replay file; `npm run bots` replays a sample of them through `npm run replay`.

## 6. The screens, the inputs, the windows

### 6.1 The screens of Phase 1, from the Title to the results

The list of screens is SYS l.541 to l.578. The composed lists are `research/round7/compose/list/screens_run.json` (21 screens) and `screens_menus.json` (26 screens), with the layouts in `research/round7/compose/layouts/` and the schema in `research/round7/compose/SCHEMA.md` (K08 l.101). `id` below is the screen's id in the list. Text keys are in TXT at the lines given.

| Screen | List, id (moments) | Text keys (TXT lines) | Phase 1 |
|---|---|---|---|
| Title | LISTM `title` (5) | `menu.title.*` l.332 to l.335 | Real route: Ride, and on a first launch straight into the level (SYS l.63). Stand-in art |
| Main menu | LISTM `main_menu` (7) | `menu.main.*` l.337 to l.348 | Needed by the gate (K08 l.91: `from Main to its results`). Rows that lead outside Phase 1 (Upgrades, Store, Stable, Codex) may be stand-ins that do nothing. See O2 |
| Land view and Level Panel | LISTM `land_view` (11) | `menu.land.*` l.418 to l.446 | May be a stand-in: PICK, Level Select opens the level panel of LA1 level 1 directly |
| Loadout | LISTM `loadout` (6) | `menu.loadout.*` l.544 to l.553 | May be a stand-in with the Greatsword, the horse and Ride (SYS l.65) |
| Run HUD | LISTR `hud` (13) | `run.hud.*` l.107 to l.129 | Real layout and words in the three windows; stand-in art |
| First-run teaching | LISTR `teach_captions` (6) | `run.teach.*` l.114 to l.121 | Real: `Hold to ride`, the first hand, the first chest, the first boss (XR I2 l.143) |
| Level-up cards | LISTR `level_up` (15) | `run.card.*` l.137 to l.178 | Real, with the four tools |
| Banish confirm | LISTR `banish_confirm` (2) | `run.card.banish_*`, `run.card.cancel` | Real (XR C4) |
| Boss warning | LISTR `boss_warning` (5) | `run.boss.*` l.186 to l.199 | Real; moments `warning_giant`, `warning_boss` |
| Boss bar | LISTR `boss_bar` (11) | `run.boss.bar_name`, `run.boss.stage_clear` | Real; moments `bar_giant`, `bar_level_clear` |
| Chest | LISTR `chest` (15) | `run.chest.*` l.205 to l.229 | Real decisions and summary; the reveal's moments may be a stand-in (skippable from the first chest, XR D7) |
| Evolve or Fuse choice | LISTR `evolve_fuse_choice` (5) | `run.chest.choice_*`, `run.chest.not_now` | Real if O5 keeps evolutions in Phase 1 |
| Evolution, Fusion | LISTR `evolution` (5), `fusion` | `run.evolve.*`, `run.fuse.*` l.230 to l.235 | The joining may be a stand-in still with Continue |
| Pause | LISTR `pause` (5) | `run.pause.*` l.243 to l.283 | Real: Resume, Settings, Restart, Leave (XR G6 l.103). Settings from Pause may be a stand-in |
| Leave, End the run, Restart | LISTR `leave_prompt` (2), `end_run_confirm` (1), `restart_confirm` (2) | `run.pause.leave_*`, `run.pause.end_title`, `run.pause.restart_*` | Real but for Save and leave: saving is Phase 2 (K08 l.102). PICK: the button shows and is dim |
| Controller lost | LISTR `controller_lost` (2) | `run.ctrl.*` l.288 to l.290 | Real: the controller is one of the three inputs (XR I5 l.193) |
| Victory | LISTR `victory` (7) | `run.victory.*`, `run.result.*` l.296 to l.323 | Real lines and numbers; Next Level and Upgrades may lead to a stand-in |
| Defeat | LISTR `defeat` (6) | `run.defeat.*`, `run.result.*` l.297 to l.326 | Real, with the ring heading inside a ring (LR68) |
| Revive prompt | LISTR `revive_prompt` (1) | `run.revive.*` l.284 to l.287 | Not reached: no Revive on a new save (LR21). Not built in Phase 1 |
| Found-weapon banner, land rules | LISTR `found_banner`, `land_rules` | | Not reached on this level (SYS l.188) |
| Settings | LISTM `settings` (19) | `menu.settings.*` l.634 to l.718 | Stand-in: the gear may open a short page of the control settings of 6.2 only |

The same list, one row per moment, is in `research/round7/compose/list/SCREENS-run.md` and `SCREENS-menus.md`; the lint of a layout's words is `research/round7/compose/list/FIT-LAYOUT.md`.

What may be a stand-in at all: the art, by `research/round7/compose/STAND-INS.md` and K05 `## Placeholders` (l.104 to l.108: every stand-in is a line of `parts/PARTS.json` in the state `stand-in` and flags itself in code); a screen's layout, words and rules are real from the start (K08 l.96 says so of Phase 2; Phase 1's gate asks for the three windows and the three inputs, K08 l.91). Words come from TXT through `src/data/`, never typed.

### 6.2 The three inputs

The bindings of every screen: SET `### Bindings for every screen` l.270 to l.297. Which keys can be remapped: SET l.299. Focus rules: SET l.311.

| Input | Riding | The hand | Chest | Pause and prompts | Settings that govern it |
|---|---|---|---|---|---|
| Keyboard | `W` `A` `S` `D` or the arrows (SET l.278) | arrows, `Tab`, `Enter` or `Space`, `1` `2` `3`; `R` Reroll, `B` Banish, `H` Hold, `S` Skip; `Esc` does nothing (SET l.281 to l.286) | `Space` or `Enter` skips the reveal; `R` Redraw (SET l.287) | `Esc` or `P` (SET l.280, l.288) | `keyboard_socd_mode` (FEEL l.526), `key_remap_enabled`, `key_bindings` (FEEL l.527; SET l.55), `mouse_control_mode` off by default (FEEL l.532; SET l.274) |
| Touch | A virtual stick in the lower part of the screen (SET l.278) | tap a card or a tool (SET l.281 to l.285) | tap anywhere on the reveal; tap Collect (SET l.287) | the Pause button, top right (SET l.280) | `touch_stick_mode`, `touch_stick_size`, `touch_stick_deadzone`, `touch_stick_sensitivity`, `touch_stick_zone_pct` (FEEL l.521 to l.525; SET l.45 to l.48, l.244) |
| Controller | Left stick or D-pad (SET l.278) | D-pad or stick and `A`; `X` Reroll, `Y` Banish, `LB` Hold, `RB` Skip; `B` does nothing (SET l.281 to l.286) | `A`; `X` Redraw (SET l.287) | `Menu` or `B` (SET l.280) | `gamepad_deadzone`, `right_stick_facing`, `gamepad_vibration`, `gamepad_prompts` (FEEL l.528 to l.531; SET l.51 to l.54, l.252); controller lost (SET l.320) |

All three: `card_input_delay_s` and a fresh press for each new hand (SYS l.249; XR B5 l.29); steering settings of FEEL l.513 to l.519.

### 6.3 The three windows and the window rule

Phase 1 runs on the wide screen, the iPad and the upright phone (K08 l.86). Their sizes are `windows.wide`, `windows.ipad`, `windows.phoneUpright` in `config/showcase.json`. The sideways phone is the fourth judged window (K05 l.193) and is not in Phase 1's gate.

What LR515 (`game-plan/rulings/LR515.md`) gives each:

| Window | Family (d) | Design window and box (b) | Scale s (c) | Cap row (i) | Hit rectangles (f) |
|---|---|---|---|---|---|
| Wide screen, no touch | computer | 1920 by 1080 px; the box is the whole window | 1.000 on the reference window | Computer | none grown: no touch |
| iPad, touch | iPad family, on offer where its s is 0.75 or more | 1024 by 768 pt; box 1004 by 711 pt | 1.000 on the reference window | iPad (shorter side 600 pt or more) | the drawn box times s, grown to 48 real pt where less |
| Upright phone, touch | upright phone | 393 by 852 pt; box 361 by 758 pt; margins 16 pt | 1.000 on the reference window; the top inset counts 1 pt more | Phone | the same |

- The family comes from the window and never from the device's name; a window with no touch is the computer (LR515 (d)).
- A page is one block, the design box times s, centred in the safe box; the ground fills the window; no black bar (LR515 (e)).
- A change of the window during a run freezes it at once; when the size has rested for 200 ms the layout is made again; if the family changed or a side changed by more than 15%, Pause shows; nothing is lost on an open hand or prompt (LR515 (h)).
- The cap row is chosen at the run's start and kept to its end (LR515 (i); BAL l.303), and stands in the replay file (K05 l.63).
- Tests (K05 l.238): for a table of windows the family and the scale equal what LR515 gives; a resize in a run freezes it and loses nothing; no hit rectangle is under the size LR515 promises. The numbers the compose tool used are `window_rule` in `research/round7/compose/rules.json` (K05 l.194). The diagnostic view `windows` draws the family, the scale and every hit rectangle (K05 l.114).
- The scale of the window and `text_size_pct` multiply (K05 l.196; LR515 (c)).

## 7. A proposed split of Phase 1 into agents

One owner per folder (K05 l.20, l.52). Nine agents, A to I, and the lead.

| Agent | Owns | Builds | Waits for |
|---|---|---|---|
| A, the contract | `src/sim/contract/`, then `src/sim/loop/` | S0, frozen first; then S1 | `src/data/` shape (the lead's pipeline), the generator in `src/core/` |
| B, the rider and the field | `src/sim/rider/`, `src/sim/field/` | S2, S9 | S0 |
| C, the weapons | `src/sim/weapons/` | S3 (may split by weapon file among helpers) | S0 |
| D, the enemies and the director | `src/sim/enemies/`, `src/sim/director/`, `src/sim/boss/` | S4, S5, S6 | S0 |
| E, the cards and the chests | `src/sim/cards/`, `src/sim/chests/` | S7, S8 | S0 |
| F, the scene | `src/scenes/` (the unit of LA1 level 1) | The field, the bodies and the marks drawn from the state on stand-in art; the camera; interpolation between two states (FEEL l.413) | S0 (the state's shape) |
| G, the screens and the app | `src/ui/`, `src/app/` | The screens of 6.1 from the composed lists; the window rule; the three inputs to input events; the loop of the page with the accumulator (FEEL l.412) | S0 (events and inputs) |
| H, the riders | `bots/` | The three riders, the table of 5.4 | S0; runs for real when S1 to S9 are merged |
| I, capture and replay | `src/capture/` and the `replay` and `determinism` commands | The frame interface (K05 l.112): load a replay, go to a tick, set the window, text size, open a screen by key, state hash, sound event counts; the proof by the headless browser in three windows with three inputs, stills kept | S0, S1; `tools/` is the lead's, so the commands' entries in `tools/` and `package.json` are asked of the lead |

What can run at once: after S0 is frozen, B, C, D, E, F, G, H and I all start at once, each against the contract with stubs. What waits: S0 waits for the data's shape; H's real numbers and I's proof wait for the merge of the rules.

Order of merging into the lead's branch:

1. `src/data/` and the generator (the lead's; before anything).
2. A: `src/sim/contract/`, then frozen.
3. A: `src/sim/loop/` with stub modules, so that `npm test` and an empty replay pass.
4. B, E (no dependency on each other), then D, then C. After each merge the lead runs `npm test`.
5. H: the riders, as soon as 4 is in: they find what cannot be finished before any screen exists (K08 l.46).
6. F, then G.
7. I: capture, replay, determinism; then the gate of K08 l.91 (M1, M3, M4, M5; the three windows and inputs; stills).

Each agent works on its own branch and merges, never rebases pushed work (rule 1 of the brief).

## 8. Open points

Each with file and line, what it is, and the pick this map recommends.

| # | Where | What | Pick |
|---|---|---|---|
| O1 | SYS l.64 (`level name`); TXT l.345, l.418 | A level has no name of its own in the plan, only the land's name and a number; the plan writes the id both `LA1 level 1` (SYS l.63) and `LA1.1` (XR l.218) | Id `LA1.1` in data; the shown name from `menu.main.land_line` and `menu.land.level` |
| O2 | K08 l.91 against SYS l.21, l.63, XR I2 l.143 | The gate says the level plays `from Main to its results`; a first launch never shows Main: Ride goes straight into the level | Prove both: the first-launch route (Title, Ride, level, results) and the returning route (Title, Main, Level Select, Loadout, level, results). Main, the level panel and Loadout as thin real screens on stand-in art |
| O3 | BEH l.656 to l.662 against BEH l.645, l.646, l.707; BAL l.217, l.220 | From 3:00 on the minute rows name roles LA1.1 has not taught. The fallback leaves Swarmer and Pack Flanker in every minute. At 3:00 there is no `Lesson B` on level 1; the row then reads Swarmer + fallback Pack Flanker under the profile `Lesson`, a lesson with nothing new | Play 3:00 as the pair with the Lesson shares and no isolated `lesson_beat_s` (nothing new is taught). Where a row offers two profiles, take the two-role one (BAL l.220). Table of 1.2 |
| O4 | SYS l.452 against BAL l.323 to l.332, BEH l.648, l.707 | `every event kind can still run on any level`, yet the gold runner (Plunderer) is first taught on level 6 and the Crow Sweep on level 5, both as event-only lessons; whether the stampede, the ring, the ambush and the gold runner run on LA1.1 is not said | Run the stampede, the ring and the ambush with the two taught bodies at the times of BAL l.325 to l.327; hold the gold runner back on LA1.1 (untaught role, BEH l.645: `roles not yet taught` are excluded). The model counts a caught runner's `purse` on every 10 minute level (MODEL l.603, with the times and the catch share of MODEL l.108), so the riders' gold will read a little under the model's: say so under the table. The lead may ask the manager one line (AGENTS.md l.209; `kit/addenda/001-the-manager.md`: the chat the kit calls Project Planner is now the manager) |
| O5 | K08 l.86 against SYS l.187, l.199, l.287, WPN l.1097, l.1134, SYS l.315 | Phase 1 names `the weapons`, `the Level up hand`, `a chest`. With the real rules the hand of LA1.1 draws from ten weapons and twelve relics, a chest can evolve, two fusions are reachable and mutation stages show. The kit does not say how much of that Phase 1 holds | Build all ten weapons at ranks 1 to 5, the twelve relics and the ten evolved forms: the riders' rows on cards, first evolution and boss kill times cannot be read without them (BAL l.53, l.54, l.56). If the clock is short, cut in this order and log each cut as a stand-in of the rules: mutation stage effects, then the two fusions. Never cut the pool itself: a smaller pool changes every hand |
| O6 | K05 l.52 | `src/sim/` has one owner at a time; this map splits it into sub-folders with one owner each | The lead allows the sub-folder split for Phase 1 and logs it, with `src/sim/contract/` frozen and changed only through the lead |
| O7 | K05 l.63 | The replay's start is named as ranks, loadout, land, level. The rules also read: the three single purchases, bought pool unlocks, first run or not (XR D2 l.49), cleared before or not (XR G3 l.97) | `start` holds all of them (3.3) |
| O8 | BAL l.232, l.960 against MODEL l.493 | The first boss of LA1.1 is a giant, whose health is the Boss class times `giant_hp_share`. The model plays the 5:00 boss at the full Boss class with no giant share. Its 31 s for the middle boss, 1 s inside the band of 30 to 70 s, is read on a boss a quarter larger than the plan's Giant. Also `the model's 60 is a model-only stand-in` for a giant's experience (BAL l.232) | Build the plan's Giant (with `giant_hp_share`). Expect the riders' middle-boss time to read under the model's and near or under the band's floor; print the row with this note and the lever `hp_boss` or `boss_slot_mult` (BAL l.874), or a lever on `giant_hp_share`. A fault of the model to report to the manager (the chat the kit calls Project Planner) |
| O9 | FEEL l.412 against FEEL l.553 to l.555 | `sim_max_steps_per_frame` is named in the prose only and has no row in the settings table of FEEL section 8; `sim_max_frame_dt_s` has one | The pipeline reads it from l.412, or derives it from `sim_max_frame_dt_s` times `sim_step_hz`; log which |
| O10 | BAL l.495, l.490; K07 M5 | The riders ride `with the model's own skill`, a share of attacks dodged. In the model that is a coin per attempt. In the real rules a rider dodges by steering; no file says how a share becomes steering | The rider steers by a plain rule (away from the nearest mark or body, toward gems when safe); for each attack that would land, a draw on the rider's own stream against the share decides whether the rider reacts in time. If the share cannot be reached by steering alone, fall back to the model's way (the hit is waived by the draw) behind a named switch of `bots/`, and print which way was used. The dodge shares themselves are UNKNOWN until play (BAL l.495) |
| O11 | XR F1 l.79 | The order of a tick is fixed only for damage, the last kill, death, rewards and the warning. Movement, spawning, pickups and clean-up have no fixed place | The table of section 2, its PICK cells |
| O12 | K05 l.61; XR H3 l.123 | The plan names four draws; every other stream is the Builder's | The names of 3.5, logged in `kit/PROGRESS.md` by the lead |
| O13 | SYS l.104 against BAL l.72, l.934 | `contact_damage_interval_s` and `safety_after_hit_s` show the same value; after any hit the knight cannot be hurt `from any source` for the second, so the first never acts alone while they are equal | Build both timers apart, as two settings; a test for each |
| O14 | MODEL l.481 against XR F2 l.81, BEH l.697 | At a warning the model collects the experience of every body alive; the rules leave gems only from on-screen bodies, on the ground, with no pull (LR62) | Build the rules. The riders' level by minute may read under the model's around 5:00 |
| O15 | BAL l.526, l.527 | On a new save the expected rider equals the no-upgrades rider on this level; yet the no-upgrades bands (l.51, l.52) and the expected bands differ, so one reading is judged twice | Print both rows as the plan does |
| O16 | K08 l.102; XR H2 l.121; SYS l.560 | Saving is Phase 2, but Leave offers Save and leave, and the rules checkpoint from Phase 1 | Checkpoints are made in memory from Phase 1 (the replay needs their hashes); Save and leave shows dim in Phase 1 |
| O17 | K05 l.24, l.61 | The generator lives in `src/core/`, a folder of the quality team with one owner at a time; no `src/` exists on `main` at the commit this map read | The lead builds the generator before S0 is frozen, or lets agent A own that one file |

## What was measured for this map

- MEASURED: every row of the table in 4.1 was checked by `work/check_map.py` against the plan at the commit above: the setting's name stands, in backticks, on the line given.
- MEASURED: every citation of the form `SHORT l.N` in this map (465 of them) names a line that exists and is not empty in that file, by the same script. This is a weak check: it does not prove the line says what the map says.
- MEASURED: a sample of 40 citations outside the settings table, drawn by a seeded script, was read beside its plan line by this agent, with the verdict lines BAL l.858 to l.890 and the model lines named in sections 5 and 8; one was off by a line and was corrected. The citations not in the sample were written from a reading of the file and are STATED.
- MEASURED: the composed lists hold 21 run screens and 26 menu screens; 116 and 155 moments; the ids and the counts of moments in 6.1 were read from the two JSON files by a script.
- MEASURED: `research/round7/compose/layouts/` holds 50 entries at `origin/main` (by `git ls-tree`).
- MEASURED: `main` moved from `2de6e72` to `c86e91d` while this map was written. No file under `game-plan/`, `config/` or `research/round7/compose/`, and none of `kit/05-ARCHITECTURE.md`, `kit/07-QUALITY-BAR.md`, `kit/08-BUILD-ORDER.md`, `AGENTS.md`, differs between the two (`git diff --name-only`: 0 files), so every line number here holds at `c86e91d` too. What did change: `kit/CLOCK.json`, `kit/PROGRESS.md`, `kit/addenda/` (001 and 002, on who decides: nothing of Phase 1's scope), one file under `out/phase0/` and one mail record.
- STATED: all else, at the lines given. UNKNOWN: whether any PICK holds in play; nothing here was built or run as a game.
