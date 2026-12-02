# Dusk Knight: balance, difficulty, scaling, spawning, experience and gold

Project Planner's balance part, Nov 28, 2026, Mountain Time.

Read this first. Everything in this file that is not Brandon's own words is Project Planner's recommendation (PROPOSAL). His own lines are marked HIS, with the exact quote and its date. Facts about other games are STATED, with a link opened in this job or a pointer to a repo file that cites one. Results of the model are MEASURED from the model, not from play. Things nobody knows yet are UNKNOWN, and no decision leans on them.

Every number in this file is a starting value for a play review. Each one is a named setting (in `code` form) that the build can change in one place. Section 11 lists them all.

Choices a player would notice each have a decision record (D1 to D46) in the table headed Decision records at the end of this file. The text points to them by number.

To rerun the model (about 4 minutes 30 seconds, standard library only, fixed seeds so the output repeats exactly):

```
cd game-plan/model
python3 balance_model.py > balance_model_output.txt
```

Other parts this file works with:

- `game-plan/ENEMIES-behaviours.md` owns which behaviours appear when, and why (the first-meet table and the minute plan). This file owns how many enemies, the on-screen caps, formations and events as numbers, and the final clock times. Both files point to each other.
- `game-plan/ENEMIES-bosses.md` and `game-plan/ENEMIES-lords.md` own the attack cards. This file owns the health and damage numbers behind the class words, and the shared settings those files hand to it.
- `game-plan/GAME-PLAN-systems.md` owns the rules of a run and the store. This file owns their numbers, under the names that file uses (section 8 and section 11).
- `LEAD-RULINGS.md`: LR1 (boss helpers pay nothing; the fight pays once), LR6 (the three single purchases), LR10 (the HUD kill count), LR19 (gold in hundreds and thousands), LR21 revised (the three single purchases bought once and kept; Chest redraw is one charge a run), LR22 (a share of gold lost on defeat is Brandon's word; the size is a setting), LR23 (the eight found weapons and where each is found), LR24 (hands with too few cards), LR32 (a Runner that escapes), LR38 (Banish), LR40 and LR41 (lord tempo and three phases), LR42 and LR46 (one land rule per land from land 2), LR43 (class words), LR44 (the opening bonus), LR45 (what a Plunderer pays), LR47 (the wall with a Revive owned), LR48 (healing from helper kills), LR49 (quotation marks only for Brandon's words) and LR50 (no tell trims by land) are folded in below.
- `game-plan/boss-cards/LA1` to `LA8`: each card owns the meaning of its per-boss settings; this file owns their start values, listed by land in the appendix at the end of section 11.
- The model: `game-plan/model/balance_model.py` (plain Python 3, standard library only), with its printed output in `game-plan/model/balance_model_output.txt`.

What Brandon said that this file serves:

- HIS (Nov 27, about 4:43 PM MT): "The balancing has to be right. The player actually has to have fun at this. The game can't feel super easy but it also can't feel like brutally hard. We need to do a lot of test testing to really dial that in while we're developing."
- HIS (Nov 27, about 6:13 PM MT): "some levels you just can't beat, but you're still making progress even though you die because you get points or currency or whatever to buy upgrades to your character small, but over time they stack up and really make a difference. so some of it's luck are in G and the other part is strategically upgrading your character"
- HIS (Nov 27, about 6:23 PM MT), answering Project Planner's 6:15 PM proposal (about 10 kinds of upgrade with 5 ranks plus 2 single purchases, a full set worth about 40 to 50% more damage and health, a death pays gold, each land's lord is the wall, test riders with no, expected and all upgrades, free refunds, settings judged at play review): "I agree with your recommendations. Sounds great"
- HIS (Nov 27, about 4:30 PM MT): "8 to 10 minutes is probably good for each level with 15 minutes being for the final level"
- HIS (Nov 27, about 7:20 PM MT): "I think gold is collected as you play the game similar to our competitors. You can also get it out of chest and then you're awarded bonuses at the end of various things? And if you die, you lose a portion of your gold." and "I'll go with your recommendations on pretty much everything here"
- HIS (message 37, Nov 28, about 5:20 PM MT): "this goes into balancing, the fun level, how difficult the game is, how it scales, also we should figure out how enemies progress"
- HIS (message 38, Nov 28, about 5:42 PM MT): "Make sure if you have to make a decision you really think about it. You do research and do what our competitors do. I think I explained the bar last time that I wasn't looking to take the easy way out, but I was looking to build something really awesome that's a great user experience in his great visually."

## 1. What balanced means

Balanced means every target below is met by the model first and then by play tests. The three test riders are the ones Brandon agreed on Nov 27: no upgrades, the expected upgrades, all upgrades. All three ride with the same skill (the same dodge shares). Only their permanent ranks differ. The expected rider is not guessed: the model plays the 80 levels in order and, before every attempt, spends 75% of all gold earned so far on upgrades (`upgrade_spend_share`). Its ranks are whatever that gold buys (D7). The Revive is bought once and kept (LR21): the expected rider owns it from the first attempt at which the other 25% of its gold reaches the Revive's 15,000 (D31). The all-upgrades rider owns it from the start.

The rider bands come from `research/round2/balance_and_testing_plan.md` (level 1 middle-skill 55 to 75%, middle of the game 45 to 65%, a lord 30 to 50% for the middle band and 60 to 80% for the strong band). The model's riders are all middle skill, so the targets below map those bands onto upgrades rather than skill.

| Target | No upgrades | Expected | All upgrades | Why |
|---|---|---|---|---|
| Clear rate, first attempt, level 1 of a land | Land 1: 85% or more. Later lands: may be near 0 (the gap to grow into) | 90% or more | 95% or more | A new land opens with a breather (section 5). |
| Clear rate, levels 2 to 4 | Land 1: 60% or more | 80 to 100% | 95% or more | Learning the land's new roles. |
| Clear rate, levels 5 to 9 | Land 1: 30 to 70%; later lands near 0 | 55 to 85% for the land mean of levels 5 to 9 (LR88); single levels are reported beside it, and level 9 of lands 6 to 8 is a play-test item | 95% or more | "can't feel super easy but it also can't feel like brutally hard" (HIS, above). |
| Clear rate, lord, first attempt | Land 1: 20% or less; later lands 0 to 5% | 25 to 50%, with the Revive owned from land 4 (LR47); lands 4 to 8 are tuned for its owner (LR87) | 85% or more while the all-upgrades rider is well ahead of the expected one (lands 1 to 4); from land 5, at least the expected rider's rate (D43) | The lord is the wall (HIS, Nov 27 6:23 PM, agreeing to the planner's proposal). |
| Clear rate, lord, first attempt, a rider who skips the Revive and puts its 15,000 into ranks | | reported, no target: LR87 withdraws the second half of LR47 | | The Revive stays a whole second life, also in lord fights (LR87). Both riders are still reported (section 10, D33). What a rider who skips it faces, MEASURED at 600 seeds: 19.7 to 28.2% of first attempts at the lords of lands 4 to 8, about half the rate of the rider who owns it, so about twice the attempts at each of those lords. |
| Defeats before a lord falls, expected rider | Many or never | 1 to 3 (1.8 to 4 attempts) | 0 | "some levels you just can't beat, but you're still making progress" (HIS, Nov 27 6:13 PM). |
| Health lost per minute (median, before healing, share of maximum) | 25 to 40% | 15 to 30% | 5 to 30% | Pressure is felt every minute; food and Healing put most of it back. |
| Worst single minute (median) | 60 to 90% | 50 to 100% (lord levels may go over) | under 90% | The worst minute is a scare, not a death, for an expected rider. |
| Minute of first evolution, 10 minute level | | median 4:00 to 7:00 (40 to 70% of the clock, from the balance plan) | median 4:00 to 6:00 | The evolution lands in the middle of the run, then pays off against the last boss. |
| Cards per 10 minute clear | | 24 to 32 | 28 to 34 | See section 7 and D5. |
| Chests per clear | | 6 (two-boss level) or 7 (three-boss level) | same | The spine's count: 5 elites plus middle bosses. |
| Boss kill time, middle boss | | 30 to 70 s | 20 to 60 s | Long enough to read its loop, short enough not to drag (D16). |
| Boss kill time, last boss of a level | | 25 to 60 s | 15 to 45 s | |
| Lord kill time | | each land's kill target in `game-plan/ENEMIES-lords.md`, from the entrance: 130, 135, 130, 155, 145, 160, 150, 180 s, within 15 s | 70 to 160 s | Three phases (LR41), each at least one loop. |
| First level-up card | | 8 to 17 s into a run (LR88) | same | Survivor.io's first level-up is at 8 to 17 s ([Dumb Game Lab](https://dumbgamelab.com/ref/en/survivor-io/)). |
| First chest of the first run | | about two minutes (LR88); the first elite stays at 1:30 | same | The first chest follows the first elite's kill (D45). |
| Full 6 + 6 build at rank 5 inside one 10 minute level | | never | never | Section 7. |

Section 10 shows where the model meets these and where it does not.

## 2. The knight's starting numbers

| Setting | Start value | Meaning | Record |
|---|---|---|---|
| `knight_health` | 100 | Maximum health at no upgrades. | D2 |
| `knight_ride_speed_L_s` | 4.0 L per second | Riding speed at no upgrades (1 L is the mounted knight's length). | D3 |
| `pickup_reach_L` | 1.5 L | Gems and gold inside this distance fly to the knight. | D4 |
| `safety_after_hit_s` | 0.50 s | After any hit the knight cannot be hurt again for this long, from any source. The lord fights use their own `lord_hit_grace_s` 0.75 s. | D2 |
| `knight_regen_per_s` | 0 | No healing over time without the Healing upgrade or a relic. | D2 |
| `armour_floor_share` | 0.50 | Armour takes a flat amount off each hit, but a hit never does less than half its size. | D2 |
| `crushing_cap_share` | 0.60 | No single hit takes more than 60% of the knight's maximum health (the lords file: Crushing cannot kill from full health). | |
| `food_every_s` | 70 | One food pickup (from a breakable prop) appears about this often. | D21 |
| `food_heal` | 30 | Health it gives back. | D21 |

The class words, with their numbers:

| Word | Number | Notes |
|---|---|---|
| Slow | 0.45 of riding speed = 1.8 L/s | Spine shares. |
| Walk | 0.60 = 2.4 L/s | |
| Run | 0.80 = 3.2 L/s | |
| Sprint | 1.10 = 4.4 L/s, bursts only | Faster than the knight; never longer than a burst. |
| Graze | 5 health (5% of starting health) | Body contact of ordinary enemies. |
| Hit | 10 | Aimed shots, a Flier's dive, a Burrower's eruption, contact of a Heavy Shieldbearer or an elite. |
| Heavy | 20 | Charges, a Sapper's blast, boss strikes. |
| Crushing | 35 | Boss and lord largest strikes. |
| Health classes | see section 4 | Fodder, Light, Medium, Heavy, Elite, Boss, Lord. |

The damage classes are the spine's shares of starting health in land 1, level 1. Later levels and lands multiply them (section 5). They never grow by upgrades on the knight's side; the knight's Health and Armour grow instead.

### Permanent upgrades

Ten kinds with five ranks each, plus three single purchases, as Brandon agreed on Nov 27 (HIS, 6:23 PM, quoted at the top) and as the systems part lists them (`game-plan/GAME-PLAN-systems.md` section 10). Every rank is open from the start. Refunds are free and total (D7). Each single purchase is bought once and kept for good (LR21, D31).

| Kind | Per rank | Full (rank 5) | Base price | Rank 1 to 5 prices | All 5 ranks |
|---|---|---|---|---|---|
| Damage (`up_damage`) | +8% damage | +40% | 1,400 | 280 / 2,800 / 4,200 / 5,880 / 7,840 | 21,000 |
| Health (`up_health`) | +10% maximum health | +50% (150) | 1,200 | 240 / 2,400 / 3,600 / 5,040 / 6,720 | 18,000 |
| Armour (`up_armour`) | 0.6 off each hit | 3.0 | 1,400 | 280 / 2,800 / 4,200 / 5,880 / 7,840 | 21,000 |
| Healing (`up_healing`) | +0.1 health per second | +0.5 per second | 1,100 | 220 / 2,200 / 3,300 / 4,620 / 6,160 | 16,500 |
| Attack speed (`up_attack_speed`) | +3% | +15% | 1,400 | 280 / 2,800 / 4,200 / 5,880 / 7,840 | 21,000 |
| Area (`up_area`) | +5% | +25% | 1,200 | 240 / 2,400 / 3,600 / 5,040 / 6,720 | 18,000 |
| Mount speed (`up_mount_speed`) | +3% | +15% | 900 | 180 / 1,800 / 2,700 / 3,780 / 5,040 | 13,500 |
| Pickup range (`up_pickup`) | +10% | +50% | 800 | 160 / 1,600 / 2,400 / 3,360 / 4,480 | 12,000 |
| Experience gain (`up_xp`) | +4% | +20% | 1,000 | 200 / 2,000 / 3,000 / 4,200 / 5,600 | 15,000 |
| Gold gain (`up_gold`) | +6% | +30% | 900 | 180 / 1,800 / 2,700 / 3,780 / 5,040 | 13,500 |
| All 50 ranks | | | | | 169,500 |

Price of rank r of a kind is its base times the weight of rank r (`up_price_base_<kind>`, `price_per_rank`): weights 0.2, 2.0, 3.0, 4.2 and 5.6, which add up to 15, as base x rank did (1 + 2 + 3 + 4 + 5), so all 50 ranks still cost 169,500 (LR58, D46). Rank 1 is cheap so that a first defeat at or after the first boss buys something: a defeat on land 1 level 1 at 5:00 pays at least 280 in the model, enough for rank 1 of any one kind if the player spends the whole wallet (seven cost less, three cost exactly 280); from 6:00 the least is above every rank 1 price (section 10, first-defeat table). A defeat before 5:00 is not in that table. The cost moves to ranks 4 and 5.

| Single purchase | Price | What it does |
|---|---|---|
| Revive (`single_revive`) | 15,000, once | Bought once and kept for good (LR21): one revive in every run, back on the field at 50% health (`revive_health`) with 2.0 s of safety (`revive_safety_s`). Never used up, never bought again. The store build's extra try by an ad (`STORES.md` section 11) is left out of every number in this file: the game is balanced as if it did not exist (LR513 S13). |
| Extra Reroll (`single_extra_reroll`) | 6,000, once | Bought once and kept for good (LR21): one more Reroll in every run. |
| Chest redraw (`single_chest_redraw`) | 6,000, once | Bought once and kept for good (LR21 revised, LR6): one redraw charge in every run (`chest_redraw_charges` = 1), like a Reroll, shown as Redraw (1) on the chest summary. Not one per chest. 6,000, the same as Extra Reroll, because both are now one charge a run; 8,000 was priced for a redraw on every chest (D31). |

What a full set adds up to (MEASURED from the model's arithmetic): about +40% damage, +15% attack speed and +25% area, which is about 1.9 times the damage of a crowd build; +50% health, 3 armour and +0.5 health a second. That is somewhat over the roughly 40 to 50% more damage and health in the planner's proposal that Brandon agreed to (PLAN.md; HIS agreement quoted at the top), on purpose: health and damage each sit at +40 to +50%, and the extra comes from the smaller kinds (attack speed, area) stacking with them. What the full set buys, MEASURED at 150 seeds (section 10): 87 to 100% at the lords of lands 1 to 4, then 81, 70, 51 and 46% in lands 5 to 8. In land 8 that is the same as the expected rider (45.8% at 600 seeds), because he owns all 50 ranks and the Revive there too (D43). It is the play review's to judge.

## 3. Weapons and relics as damage budgets

The weapons part owns each weapon. This file gives each kind of weapon a budget: how much damage per second (DPS) it may deal to one target, to how many targets at once, and how much of that still reaches a boss. A weapon whose design goes over its kind's budget must give something back (range, cooldown, aim).

| Kind (`wk_<kind>`) | Per target DPS, rank 1 | Rank 2 | Rank 3 | Rank 4 | Rank 5 | Evolved | Typical targets | Crowd DPS r1 | Crowd DPS evolved | Share on a boss |
|---|---|---|---|---|---|---|---|---|---|---|
| single (Longbow) | 14.0 | 18.9 | 24.5 | 30.8 | 37.8 | 63.0 | 1.2 | 17 | 98 | 1.0 |
| line (Knight's Lance) | 9.0 | 12.2 | 15.8 | 19.8 | 24.3 | 40.5 | 2.5 | 22.5 | 132 | 1.0 |
| sweep (Greatsword) | 9.0 | 12.2 | 15.8 | 19.8 | 24.3 | 40.5 | 3.0 | 27 | 158 | 0.9 |
| burst | 6.0 | 8.1 | 10.5 | 13.2 | 16.2 | 27.0 | 4.5 | 27 | 158 | 0.8 |
| orbit (Spiked Flail) | 5.0 | 6.8 | 8.8 | 11.0 | 13.5 | 22.5 | 4.0 | 20 | 117 | 0.6 |
| field (aura, ground) | 3.0 | 4.1 | 5.25 | 6.6 | 8.1 | 13.5 | 7.0 | 21 | 123 | 1.0 |
| chain | 6.0 | 8.1 | 10.5 | 13.2 | 16.2 | 27.0 | 4.0 | 24 | 140 | 0.7 |

- Two cells are written exactly, 22.5 and 5.25; the other cells are rounded to one decimal or a whole number. The model's printout in section 10 shows those two as 22 and 5.2.
- Rank multipliers (`weapon_rank_mult`): 1.00, 1.35, 1.75, 2.20, 2.70. Evolved (`weapon_evolved_mult`): 4.5 times rank 1, and 1.3 times the targets (`weapon_evolved_targets`).
- The Whip in Vampire Survivors deals 10 per hit every 1.35 s at level 1 and gains 5 damage on several of its levels ([Whip](https://vampire.survivors.wiki/w/Whip)), so about 7.4 DPS on one target and a little over three times that by its last level. The ranks above follow the same shape: rank 5 is 2.7 times rank 1 (D24).
- Every kind is balanced on crowd DPS at rank 1 (17 to 27). A single-target kind gives up crowd damage for boss damage. Orbit gives up boss damage for safety (it hits whatever comes close).
- Damage per hit is a weapon's business; the budget is per second.

The twelve relics, per rank, five ranks each (PROPOSAL, agreed with the build numbers file). Rank 1 opens the relic's recipe and gives its first step. Vampire Survivors' passive items are the anchors, STATED from [Passive items](https://vampire.survivors.wiki/w/Passive_items): Spinach +10% Might a level, Wings +10% Move Speed, Armor +1, Hollow Heart +20% Max Health, Pummarola +0.2 Recovery, Empty Tome -8% Cooldown, Candelabrador +10% Area, Bracer +10% projectile Speed, Spellbinder +10% Duration, Duplicator +1 Amount (2 levels), Clover +10% Luck, Crown +8% Growth.

| Relic (`relic_<name>`) | Per rank | Rank 5 | VS anchor | Model name |
|---|---|---|---|---|
| Whetstone (`relic_whetstone`) | +8% damage | +40% | Spinach +10% | `RELIC_DAMAGE` |
| Hourglass (`relic_hourglass`) | +6% attack rate | +30% | Empty Tome -8% cooldown | `RELIC_HASTE` |
| Grimoire (`relic_grimoire`) | +8% area (linear extent) | +40% | Candelabrador +10% | `RELIC_AREA` |
| Barding (`relic_barding`) | +1 armour | +5 | Armor +1 | `RELIC_ARMOUR` |
| Troll's Heart (`relic_trolls_heart`) | +10% maximum health and +0.1 health a second | +50%, +0.5 a second | Hollow Heart +20%, Pummarola +0.2 | `RELIC_HEALTH`, `RELIC_MEND` |
| Lodestone (`relic_lodestone`) | +20% pickup reach | +100% | Attractorb | `RELIC_MAGNET` (the model's +3% gems collected a rank is an approximation only) |
| Scholar's Crown (`relic_scholars_crown`) | +5% experience | +25% | Crown +8% | `RELIC_GROWTH` |
| Gilded Spurs (`relic_gilded_spurs`) | +2.5% riding speed, never over 4.8 L/s | +12.5% | Wings +10% | not modelled |
| Quiver (`relic_quiver`) | extra projectiles on eligible weapons: +1, +1, +2, +2, +3 at ranks 1 to 5; each extra deals `quiver_extra_hit_share` 50%, 55%, 55%, 60%, 60% of the primary's hit (owner `BALANCE-build.md`), so every rank gains | +3 | Duplicator +1 | not modelled |
| Reliquary (`relic_reliquary`) | +10% life of a weapon's zones and traps | +50% | Spellbinder +10% | not modelled |
| Fletching (`relic_fletching`) | +12% projectile speed; +1 pierce at ranks 1, 3 and 5 | +60%, +3 pierce | Bracer +10% | not modelled |
| Gambler's Bones (`relic_gamblers_bones`) | +2 points of crit chance; an ordinary chest moves 3 points from 1 item to 3 items and 1 point to 5 items (`gamblers_bones_chest_shift`); a later middle boss's chest the same; a Runner's chest never | +10 points; ordinary chest 60/32/8 | Clover +10% | not modelled |

A relic rank is worth about a weapon rank to the build when the build carries the weapons it helps: at six weapons, Whetstone rank 1 adds 8% of the whole crowd DPS, about what one weapon gains from rank 1 to rank 2. The five relics the model does not run are utility; the model's relic picks stand in for them with the seven it does run.

A full 6 + 6 build at minute 10, MEASURED from the model's arithmetic (six weapons at rank 5 of which two evolved, six relics at rank 5, 150 enemies near): 1,677 crowd DPS and 335 boss DPS with no upgrades; 2,835 crowd and 480 boss DPS with all upgrades. The ceiling, all six evolved with all upgrades, is 3,960 crowd and 633 boss DPS. A start of a run (Greatsword rank 1, no upgrades, 15 enemies about) is about 9 crowd DPS and 8 boss DPS. Crowd damage therefore grows about 180 times inside a run, and boss damage about 40 times: that growth is the feeling both games sell, and the director in section 6 keeps pace with it.

Mutations (`mutation_stage_share`, LR56): each line shown is worth 3%, 6% and 10% of the build's damage at stages 1, 2 and 3. `BALANCE-build.md` defines the build's damage D (the nominal crowd DPS of the carried weapons, computed by the game) and every effect's numbers from it; this file gives only the shares and the caps. When the shares of the lines shown add up to more than `mutation_damage_cap` = 0.25, every shown line is scaled by the same f = min(1, 0.25 / sum of shown shares). The model plays exactly that total: the build's damage times 1 + the capped sum, so no rank 1 proxy is used. The 17 DPS rank 1 slot of the older rule is now only the build file's calibration point for effect coefficients; the older rule that a stage 3 line stays under half a rank 1 weapon, and `mutation_line_dps_cap`, are dropped (LR56). The shares are a gross proxy: Steel, Fire and Storm deal damage; pure Frost and early Holy are utility, not damage, and Blight's Rot is conditional (the build file has each effect). The other caps, under the systems part's names: `mutation_heal_cap_per_s` = 0.25 health a second (all mutation healing), `mutation_cc_cap` as the build file defines it (a set of three: 0.30 slow share, 0.75 L of push per rolling 1.0 s, 0.75 s of hard Freeze at most), and `kill_heal_cap_per_s` = 0.15 health a second (healing from weapons that act on a kill, such as Thurible of Judgement). The two heal caps are separate rolling one-second sums of the healing actually applied, so no minute can give more than 15 + 9 = 24 health (LR48; the check is in section 10).

## 4. Enemy numbers

Land 1, level 1, at the start of the clock. The behaviours file owns what each behaviour does; this table gives its numbers. XP is the gem's experience; gold is what it drops.

| Class | Health | XP | Typical speed | Contact |
|---|---|---|---|---|
| Fodder (`hp_fodder`) | 8 | 1 | Walk | Graze |
| Light (`hp_light`) | 20 | 2 | Run | Graze |
| Medium (`hp_medium`) | 45 | 4 | Walk | Graze |
| Heavy (`hp_heavy`) | 110 | 8 | Slow | Hit |
| Elite (`hp_elite`) | 650 | 30, plus a chest and a 10 gold pouch | by behaviour | Hit |
| Boss (`hp_boss`) | 2,200 first boss, x1.5 second, x2.1 last (`boss_slot_mult`); in a two-boss level (levels 1 and 2) the last boss is the second, x1.5 and then x1.35 (`last_boss_hp_mult_l12`, LR88); x1.25 for the stronger form from level 5 (`strong_boss_mult`) | one payment when it dies (section 7, LR1) | by card | no damage: a soft shove, outside its carded strikes |
| Lord (`hp_lord`) | 20,000, times its land's `lord_hp_land_mult` | one payment when it dies (section 7) | by card | no damage: a soft shove, outside its carded strikes |

Vampire Survivors' first stage opens with enemies of 1 to 10 health (Pipistrello 1, Zombie 10) that deal 5 to 10 per touch against 100 health ([Pipeestrello](https://vampire.survivors.wiki/w/Pipeestrello), [Zombie](https://vampire.survivors.wiki/w/Zombie), [Stats](https://vampire.survivors.wiki/w/Stats)). The Fodder and Graze numbers sit there on purpose (D10).

The twelve behaviours. Which class word each role has is the behaviours file's (the roster's for a named body), as LR43 rules; this file gives the number behind each word. The attack names are that file's cards.

| Behaviour | Class | Health | Speed | Contact | Attack | XP | Gold |
|---|---|---|---|---|---|---|---|
| Swarmer | Fodder | 8 | Walk 2.4 | Graze 5 | Hook, Graze 5 | 1 | carrier share only |
| Pack Flanker | Light | 20 | Run 3.2 | Graze 5 | Cut-in, Hit 10 (circles to the sides first) | 2 | carrier share |
| Heavy Shieldbearer | Heavy | 110 | Slow 1.8 | Hit 10 | shield push, Hit | 8 | carrier share |
| Telegraphed Charger | Medium | 45 | Walk 2.4; Ram travel per its card (3.20 L in 0.55 s), not a gait | Graze 5 | Ram, Heavy 20 | 4 | carrier share |
| Skirmisher | Light | 20 | Walk 2.4 | Graze 5 | bolt, Hit 10 | 2 | carrier share |
| Sapper | Light | 20 | Run 3.2 | Graze 5 | blast, Heavy 20 (killed before its fuse, it hurts enemies only) | 2 | carrier share |
| Splitter | Medium | 45 | Walk 2.4 | Graze 5 | Shell Snap, Graze 5; on death splits into 2 Fodder children (8 each, Walk, Graze touch only), 3 where the roster names it (`splitter_children`); children drop no experience and no gold | 4 | carrier share |
| Summoner | Light | 20 | Walk 2.4 | Graze 5 | Raise: up to 2 Fodder every 6 s, 3 where the roster names it, at most 4 of its own alive (`summoner_raise_count`, `summoner_raise_every_s`, `summoner_live_adds`); raised Fodder drop no experience and no gold | 2 | carrier share |
| War Banner | Medium (Heavy 110 in its tougher form) | 45 | Slow 1.8 | Graze 5 | Rally, no direct harm: up to 4 walking regulars inside 2.40 L go one speed class up for 3.00 s (Slow 1.8 to Walk 2.4, Walk 2.4 to Run 3.2; Run stays Run), and their next Graze strike becomes Hit 10; contact and other strikes never change; the behaviours file's card holds radius, targets, cooldown 5.00 s and duration | 4 | carrier share |
| Flier | Light | 20 | Run 3.2 | none outside its dive | dive, Hit 10 | 2 | carrier share |
| Burrower | Medium | 45 | Run 3.2 underground | Graze 5 | Erupt, Hit 10 | 4 | carrier share |
| Plunderer | Light | 20 | Run 3.2, bursts Sprint 4.4 for 0.70 s | Graze 5 | Back Kick, Graze 5, once only; flees, escapes after 20 s off screen: it leaves the camera on Open Field, or goes out by a gate on a walled field (LR71) | 2 (its class's ordinary Light gem, LR45) | its gem plus a purse of 50 gold x the land's gold factor if killed, no chest (LR45: gold only meant no chest); nothing if it escapes (`gold_runner_escape_s` = 20) |

The model does not run roles. It uses a stand-in mix by class over the clock (at the end of a level about 55% Fodder, 25% Light, 14% Medium and 6% Heavy), so the LR43 changes to this table (Summoner and Plunderer to Light, War Banner to Medium, two children and two raises by default) need no rerun of any sample in section 10. They make the real mix a little lighter, and summons and children add kills on the HUD but pay no experience; both are for the play review to check against the kills and level tables.

### Arrivals by role in mixed waves

This file owns the shares (it owns the spawn rate); the behaviours file owns which roles are eligible and their order, and its filter never lets in a role the level has not taught. The profiles below are the behaviours designer's proposal, accepted as PROPOSAL; the shares go to the wave's ordered regular positions after that filter. Vampire Survivors opens the same way, one enemy type at a time while the field is thin ([Game Design Lab](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/)). Not modelled: the model keeps its class mix stand-in, so what these shares do to the numbers in section 10 is UNKNOWN until play or a role model.

| Profile (`wave_profile_*`) | Shares of arrivals, in the wave's role order (%) |
|---|---|
| Solo | 100 |
| Lesson, Pursuit | 60, 40 |
| Rebuild | 75, 25 |
| PeakPair | 55, 45 |
| Mix3 | 55, 25, 20 |
| Peak3 | 45, 30, 25 |
| Cap4 | 40, 25, 20, 15 |

| Level length | Profile at each minute of the wave clock (`wave_profile_by_minute`) |
|---|---|
| 10 minutes (0:00 to 9:00) | Solo, Lesson, Pursuit, Lesson, Mix3 or Pursuit, Rebuild, Peak3 or PeakPair, Rebuild, Mix3 or Pursuit, PeakPair |
| 15 minutes (0:00 to 14:00) | Solo, Lesson, Pursuit, Lesson, Peak3, Rebuild, PeakPair, Pursuit, Pursuit, Peak3, Rebuild, PeakPair, Pursuit, Mix3, Cap4 |

- Where a row gives two profiles joined by or, the one whose number of roles matches the roles left after the eligibility filter is chosen first, before any event suppression; then empty slots are zeroed and the rest scaled back to 100.
- A slot the filter leaves empty is set to 0 and the rest scaled back to 100, in the same order.
- A formation or a Plunderer that takes a slot suppresses that slot; it takes no steady share. Scripted clocks (bosses, elites, events, runners) are separate from these shares.

Gold carriers: one ordinary enemy in 50 (`gold_carrier_share`) carries a coin and shows a glint, as the systems part asks (coins from props and gold-carrying enemies, not from every kill). The elite version and the boss also drop gold piles (section 8).

Variants, as multipliers on the base row:

| Variant | Health | Damage | XP | Gold | From |
|---|---|---|---|---|---|
| Tougher tier (`tier2_*`) | one health class up per behaviour card (Fodder to Light, Light to Medium, Medium to Heavy); the model's x1.6 is a stand-in | x1.25 | x1.5 | same | level 6 of each land |
| Elite version (`elite_version_hp_by_class`) | Elite class x0.7 (Fodder, Light), x1.0 (Medium), x1.3 (Heavy) | contact Hit; its attacks keep their base class (the elites file's cards) | 30 | pouch 10 | whenever an elite is due |
| Giant (`giant_*`) | Boss class x0.8 | the classes on its own card (the Giant Pack Flanker's G2 is Hit); contact a soft shove, no damage | through the shared boss payout (section 7); the model's 60 is a model-only stand-in | boss pile | as an early boss |

## 5. Scaling

Every enemy's health is the base number times three factors:

- By the clock inside a level: `1 + hp_clock_growth x (time / level length)`, with `hp_clock_growth` = 0.70. Enemies end any level, 10 or 15 minutes, 70% tougher than they start.
- By level inside a land: `1 + level_hp_step x (level - 1)`, with `level_hp_step` = 0.09. Level 10 is x1.81.
- By land: `1 + land_hp_step x (land - 1)`, with `land_hp_step` = 0.15. Land 8 is x2.05.

Damage grows the same way but more slowly: `level_dmg_step` = 0.03 (level 10 x1.27) and `land_dmg_step` = 0.07 (land 8 x1.49). Numbers grow too: `level_count_step` = 0.02 and `land_count_step` = 0.03 on the director's minimum and flow. Bosses, giants and lords take 60% of the level and land health growth (`boss_scaling_share`), so a land 8 boss does not take two minutes to kill (D16).

| | Health | Damage | Count |
|---|---|---|---|
| Land 1 level 1 | x1.00 | x1.00 | x1.00 |
| Land 1 level 10 | x1.81 | x1.27 | x1.18 |
| Land 4 level 5 | x1.36 x 1.45 = x1.97 | x1.12 x 1.21 = x1.36 | x1.08 x 1.09 |
| Land 8 level 1 | x2.05 | x1.49 | x1.21 |
| Land 8 level 10 | x3.71 | x1.89 | x1.43 |

What a new land resets, and why: level 1 of land k+1 is easier than level 9 or 10 of land k (land 2 level 1 is x1.15, land 1 level 9 is x1.72). The rider's power inside a run starts from one rank 1 weapon every run; between lands the only growth is the permanent ranks bought (and the found weapons in the pool). Without the reset, the first level of each land would be a second wall straight after the lord. The new land's first levels teach its new roles (the behaviours file's first-meet table) against light numbers; the numbers then climb toward its lord. This is the shape of Survivor.io's chapters, where the early waves of a new chapter are mild and the wall is a later chapter or boss ([mTurboGamer, chapter 20](https://mturbogamer.com/2026/08/survivor-io-level-20-guide/)), and of Vampire Survivors, whose stage minimums start low on every stage ([Mad Forest](https://vampire.survivors.wiki/w/Mad_Forest)) (D17, D18).

From land 4 the Revive is owned by the expected rider (LR21, LR47), so lands 4 to 8 carry one extra factor each, tuned so that the expected rider with the Revive sits inside the bands of section 1 (D35). Lands 1 to 3 are 1 in every row. Each is a named per-land tuple the build can change in one place:

| Setting | Land 4 | Land 5 | Land 6 | Land 7 | Land 8 | What it multiplies |
|---|---|---|---|---|---|---|
| `wave_dmg_land_mult` | 1.15 | 1.18 | 1.18 | 1.20 | 1.18 | Damage of wave enemies, levels 1 to 9 |
| `crowd_land_mult` | 1.08 | 1.09 | 1.09 | 1.10 | 1.09 | Director minimum and flow, levels 1 to 9 |
| `boss_hit_land_mult` | 1.50 | 1.55 | 1.55 | 1.60 | 1.50 | Strikes of middle and last bosses, levels 1 to 9 |
| `lord_wave_dmg_land_mult` | 1.05 | 1.06 | 1.08 | 1.08 | 1.08 | Damage of wave enemies in the lord level |
| `lord_crowd_land_mult` | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | Director minimum and flow in the lord level (kept as a lever) |
| `lord_hit_land_mult` | 1.30 | 1.22 | 1.17 | 1.30 | 1.04 | Strikes of the lord and of the lord level's two middle bosses (land 1: 1.08, LR58) |

The boss rows rise more than the wave rows on purpose: the model shows that the Revive is spent in a boss or lord fight in 65 to 76% of first attempts at the lord levels of lands 4 to 8 (section 10), so the fights are where the second life must be earned.

The land rule (LR42) adds damage too. `land_rule_damage_share` is the share of a level's wave damage that the land's rule adds on top, by land: 0, 0.03, 0.06, 0.03, 0.06, 0.06, 0.03, 0.04 (land 1 has no rule). Half of it on levels 1 to 3, where the rule is taught one live instance at a time (LR46). Assumptions, all PROPOSAL: the rule deals damage only through its carrier roles' attacks, in the waves. That is the model's scope, not a rule of play: a fight's carrier (such as the Giant Gloam Hound) may carry the land's rule, and its cost sits inside the fight factors, not in this share; the shares follow the behaviours file's caps (two live instances in lands 2 to 6, three in lands 7 and 8, `LandRule.*Cap`) and its target shares for carrier attacks; rules that deal no damage of their own (the Sand Ridges of land 4 slow or block only) count at the low end, 0.03. What a rule costs a real rider who ignores it is UNKNOWN until play.

Lords: each lord's health is `hp_lord` times the shared scaling times `lord_hp_land_mult` = 1.096, 1.108, 1.000, 1.068, 1.102, 1.142, 1.023, 1.191 by land, calibrated so the expected rider's median kill time from the entrance meets the lords file's kill target (D44). The lords keep three phases (`lord_phases` = 3, LR41) and quicken from land to land (LR40): in the model a lord attack can land every 3.2 s in land 1 down to every 2.85 s in land 8, in even steps (`lord_attack_every_s`, `lord_attack_every_s_land8`). The 3 s entrance and the two 2 s phase breaks deal and take no damage (`lord_no_damage_s` = 7, inside the kill time).

Boss health is fixed by land, level and slot (section 4). It does not multiply by the rider's level, as many Vampire Survivors bosses do ([Game Design Lab](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/)), because that punishes a rider for playing well and makes the fight's length impossible to tune (D16).

## 6. The spawn director

This file owns how many enemies come; `game-plan/ENEMIES-behaviours.md` owns which behaviours (its first-meet table and minute plan, accepted as they stand).

### Budget per minute

The director works like Vampire Survivors': it keeps at least a minimum number of enemies alive, and adds a steady flow on top ([Game Design Lab](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/); D10).

| Setting | Start value | Meaning |
|---|---|---|
| `alive_min_start` | 15 | Minimum alive at 0:00. Mad Forest's opening minimum is 15 ([Mad Forest](https://vampire.survivors.wiki/w/Mad_Forest)). |
| `alive_min_end` | 130 | Minimum alive at the end of a 10 minute clock, rising evenly with the clock. |
| `lord_alive_min_end` | 140 | The same at 15:00 in a lord level. |
| `flow_start_per_min` | 40 | Enemies added per minute on top of the minimum at 0:00. |
| `flow_end_per_min` | 200 | At the end of a 10 minute clock. |
| `lord_flow_end_per_min` | 210 | At 15:00 in a lord level. |
| `topup_share_per_s` | 0.25 | Each second the director fills this share of any shortfall below the minimum. |
| `pre_boss_ramp_s`, `pre_boss_ramp` | 45 s, x1.2 | The flow rises before each boss. |
| `post_boss_dip_s`, `post_boss_dip` | 30 s, x0.6 | Minimum and flow drop after each boss, a breath to read the chest. |

Both numbers are multiplied by the count factors in section 5. The minute plan of the behaviours file sits on top: at 0:00 Swarmers only, a new role alone with Swarmers at its lesson minute, and so on.

### On-screen caps

| Device | Cap, ordinary (`cap_phone`, `cap_ipad`, `cap_computer`) | Cap during an event (`cap_event_*`) |
|---|---|---|
| Phone | 150 | 220 |
| iPad | 220 | 300 |
| Computer | 300 | 450 |

Which row a window takes is chosen at the run's start and kept to its end (LR515): no touch, Computer; a touch window whose shorter side is 600 pt or more, iPad; any other, Phone.

Vampire Survivors has a soft cap of 300 and a hard cap of 500 ([Game Design Lab](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/)). STATED: Survivor.io's store text advertises 1000+ monsters at once ([App Store](https://apps.apple.com/us/app/survivor-io/id1528941310)), but its counted screens show 25 at 0:30 and 60 to 80 at 1:30 to 2:00 ([Dumb Game Lab](https://dumbgamelab.com/ref/en/survivor-io/)). The repo's plan puts peaks at 120 to 220 with 300 as the stress test (`research/round2/balance_and_testing_plan.md`).

With the feel file's equal visible area of 324 L^2 on every screen shape (`game-plan/BALANCE-feel.md`), the caps are about 0.46, 0.68 and 0.93 enemies per L^2.

When a device's cap stops the director, the budget it could not spawn is turned into toughness: every alive enemy gets health in proportion (`cap_toughness_convert` = on), so the same level is equally hard on a phone and a computer. Only the count on screen differs (D12).

### Bosses and elites (final clock times)

| Level kind | Bosses (`boss_times_s`) | Elites (`elite_times_s`) | Chests |
|---|---|---|---|
| Levels 1 and 2 (two bosses) | 5:00, 10:00 | 1:30, 3:00, 6:15, 7:30, 8:45 | 6 |
| Levels 3 to 9 (three bosses) | 3:30, 7:00, 10:00 | 1:30, 2:45, 5:00, 6:15, 8:30 | 7 |
| Level 10 (lord) | 5:00, 10:00, lord 15:00 | 2:00, 4:00, 7:30, 12:00, 13:30 | 7 |

These keep the team lead's rule: no elite in the 30 s before a boss or the 15 s after one. They give an elite every 75 to 105 s around the bosses, close to Survivor.io's rhythm of five elites around three bosses ([Phasecast video](https://www.youtube.com/watch?v=CLXNNX_Vkys)). I keep them as the team lead set them (D20). The agreed rules hold: a boss takes priority over a due elite, which enters shortly after the fight (`elite_resume_delay_s` = 0.50, the behaviours file's); an elite alive at a boss warning withdraws and returns after with the same health, never a free chest; elites arrive on schedule whether or not the last one is dead.

### Formations and events

| Event | First at | Then every | Warning | Size | Setting names |
|---|---|---|---|---|---|
| Stampede lane (a group or Crow Sweep crosses the screen) | 2:00 | about 90 s | 1.50 s stampede lane mark | 12 to 20 Fodder or Light, lane 2 L wide | `ev_stampede_*` |
| Ring or wall (closes around the knight, or a wall that sweeps across) | 4:00 | 150 s | 2.0 s, with a 2 L gap always open | 30 to 48 Fodder | `ev_ring_*` |
| Ambush (a group lands near the knight) | 5:00 | 120 s | 1.0 s landing rings | 6 to 10 Light or Medium | `ev_ambush_*` |
| Gold runner (Plunderer or loot runner) | 2:15 and 8:00 in 10 minute levels; 3:00, 8:30 and 11:15 in the lord level | | an edge glint, gold not danger red | 1 | `ev_gold_runner_times_s`, `gold_runner_escape_s` = 20 |

- No two events within 20 s of each other (`ev_min_gap_s`). No event in the 20 s before a boss warning (`ev_boss_clear_s`).
- Events use one separate event warning place, outside the behaviours file's `WarningBudget` (2, 2, 2, 3, 3, 3, 3, 4 by land). All active marks still count in its safe-path check. So does the hit shape of an unmarked authored strike (LR467 (3)).
- Event-only lessons (Crow Sweep in land 1 level 5, Plunderer on its first level) use the first eligible event time above, as the behaviours file asks.
- Mad Forest's Flower Wall ring at 5:00 and 10:00 is the model for the ring ([Mad Forest](https://vampire.survivors.wiki/w/Mad_Forest)); HoloCure's formations and Brotato's 1 s red-cross spawn warning are the models for the other events (`research/systems/enemy_spawn_researcher.md`) (D19).

### Where enemies appear

- Just outside the screen edge, in a ring, as Vampire Survivors does ([Game Design Lab](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/)). The margin is `BALANCE-feel.md`'s (LR71).
- Half of each spawn lands in the 120 degree arc ahead of where the knight is riding (`spawn_ahead_share` = 0.5, `spawn_ahead_arc_deg` = 120), so riding away from a crowd never empties the screen (D13).
- Where bodies appear, the camera, the spawn margin and when far bodies are brought back belong to `game-plan/BALANCE-feel.md`, one name each (LR71). This file uses them and does not set them. Elites and bosses are never removed; they are brought back to the edge, as Vampire Survivors teleports bosses back (D14).
- Nothing spawns inside the screen except event landings, which always show their 1.0 s landing ring first.

### Adaptive or not

Not adaptive. The director never reads the rider's health, ranks or wealth. Vampire Survivors has no dynamic difficulty ([Game Design Lab](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/)); whether Survivor.io adapts is UNKNOWN. The lords file asks for the same (D15).

## 7. Experience

| Setting | Start value |
|---|---|
| Gem values (`xp_<class>`) | Fodder 1, Light 2, Medium 4, Heavy 8, elite 30; bosses and lords pay once (below) |
| Gem colours (`gem_tier_breaks`) | blue up to 2, green up to 9, red 10 or more, as Vampire Survivors ([Experience Gem](https://vampire.survivors.wiki/w/Experience_Gem)) |
| Gem edge (`gem_edge_px`, `gem_edge_rgb`) | every gem is drawn with a dark outer edge 3 device px wide on the upright phone (1 pt at 3x; 2 px at computer size), colour #141018 (relative luminance under 0.01), one gem sprite for every land; the edge ring must reach at least 3:1 luminance contrast against the floor ring just outside it on every land floor, as WCAG 2.1 asks of graphical objects ([Non-text Contrast](https://www.w3.org/WAI/WCAG21/Understanding/non-text-contrast.html)). Required by Highdawn Terrace: its gems as drawn reach only 1.39:1 on its pale floor, 3.39:1 at the worst with the edge (`research/round6/tools/gem_edge_check.py`, `research/round6/gem_edge_LA8_proof.jpg`). The edge is never the danger colour. PROPOSAL (the Terrace bodies reviewer, Round 6) |
| Merge (`gem_merge_over`) | over 400 gems on the ground, new ones merge into one red gem, as Vampire Survivors |
| Experience curve (`experience_curve`) | XP for the next level from level n: `xp_first + xp_step x (n - 1) + floor(xp_curve x (n - 1)^2)`, with 8, 10 and 0.6 (`xp_first` 8, LR88) |
| Base pickup share (model only) | 85% of gems collected at no upgrades |

The curve keeps the step of Vampire Survivors' (5 for level 2, then 10 more each level) ([Level up](https://vampire.survivors.wiki/w/Level_up)) but asks 8 for level 2 (LR88), so the first card comes at 11 s, inside Survivor.io's first level-up at 8 to 17 s ([Dumb Game Lab](https://dumbgamelab.com/ref/en/survivor-io/)). It bends upward with the square term, so the cards come every few seconds at the start and about every 30 s late in a level (D5).

| To reach level | 5 | 10 | 15 | 20 | 25 | 30 | 35 | 40 |
|---|---|---|---|---|---|---|---|---|
| Total XP | 99 | 551 | 1,508 | 3,120 | 5,537 | 8,909 | 13,386 | 19,118 |

### What a boss fight pays (LR1)

During a boss or lord fight the clock and the waves stop, and helpers called by a boss or lord give no experience, no gold and no chest (LR1). Kills of helpers still count for weapons that act on a kill, healing included, under two caps (LR48; section 11 and the helper-heal check in section 10). So the fight pays once, when the ring breaks into gems:

| Fight | Payment (`boss_payout_levels`, `last_boss_payout_levels`, `lord_payout_levels`) | How it was sized |
|---|---|---|
| Middle boss (any boss that is not the last of its level) | 1.5 of the rider's current level-ups: 1.5 x the experience the rider needs for his next level, paid as one shower of gems that all fly to him | MEASURED from the model: an expected rider gains about 2 to 3 levels a minute early and about 2 late (section 10, level by minute), and a middle boss takes about 20 to 75 s (section 10). The clock stood still for that time, so the waves he missed would have paid about 1 to 2.5 levels. 1.5 levels covers the low end; the gems of the ordinary enemies cleared at the warning (they die and leave their experience, the spine's rule) make up the rest. |
| Last boss of a 10 minute level | 1.0 level | The level ends; the payment shows as the shower and the final rider level on the results screen. |
| Lord | 1.0 level | The same. The lord level's two middle bosses pay as middle bosses. |

A fight that drags never pays more: the payment is fixed when the boss dies, so leaving a boss alive gains nothing (LR1's reason). The Experience gain upgrade and the Scholar's Crown relic apply to it.

Level by minute, cards and chests per run, MEASURED from the model, are in section 10. In short, an expected rider clears a 10 minute level at about rider level 28 to 35 with 27 to 34 cards and 6 or 7 chests, and a lord level with 36 cards and 7 chests (medians of the sampled cells).

Check against the build: six weapons and six relics at rank 5 make 60 rank points. A card is one rank point; a chest is 1, 3 or 5 (80%, 17%, 3%, `chest_odds`), about 1.5 on average, so 7 chests are about 10 rank points. By that arithmetic a 10 minute clear gives about 36 to 42 of the 60, and the 15 minute lord level about 52 to 56 for a strong rider. MEASURED, the final run's cells print lower medians for clearing runs: 35 to 43 rank points in the sampled 10 minute levels (all three riders) and 43 to 50 in the sampled lord levels (expected and all-upgrades riders; 38 for the no-upgrades rider in land 1). In the 10 minute cells the expected rider's clears have a median of 3 to 5 weapons at rank 5 and 2 or 3 evolved. The model prints medians only, so how often a single run fills the build is UNKNOWN. That is intended. A full build every run would make the cards empty choices by minute 8, which is where Vampire Survivors ends up only on its 30 minute stages ([Stages](https://vampire.survivors.wiki/w/Stages)) (D6). When everything is full, cards offer a 10% heal or a gold pouch (the systems part's fallback).

This deliberately runs above the repo's earlier pacing band of 16 to 24 picks by the end of a level (`research/round2/balance_and_testing_plan.md`). With 6 + 6 slots and five ranks each, 16 to 24 picks fill under half the build, so most weapons would never reach rank 5 and evolutions would be rare. The play review should judge this one first.

## 8. Gold

### The scale, and why

One scale: the drawn one. A coin is 1 gold, a pouch 10, a purse 50; chests pay 60, 150 or 250 as drawn; clears pay in the hundreds; prices are in the hundreds and thousands. The HUD's 1,284 in a run, the main menu's 1,240, armour at 600 and 900, starter weapons at 200, chests +60, +150, +250 and the defeat screen's 54 all fit this scale (D1).

Why: both games pay gold in this range. Vampire Survivors' coin is 1, bag 10, rich bag 100, its chests 100 to 1,000 and its stage clear 500 ([Pickups](https://vampire.survivors.wiki/w/Pickups), [Treasure Chest](https://vampire.survivors.wiki/w/Treasure_Chest), [Stages](https://vampire.survivors.wiki/w/Stages)). Survivor.io's coin is 10, cluster 30, bag 100 ([Pocket Gamer](https://pocketgamer.io/best-ways-to-get-gold-all-methods-and-tips/)), and a lost run still paid 2,500 gold ([Dumb Game Lab](https://dumbgamelab.com/ref/en/survivor-io/)). Numbers in the hundreds and thousands feel like a reward when they count up on the results screen; a clear bonus of 10 does not.

What this makes wrong: `research/round3/rules.md`'s small scale (coin 1, pouch 5, clear bonus 10) is replaced. Pouch becomes 10, the clear bonus 150. The drawn gold samples stay right: 1,284 is a good land 1 run (MEASURED: the land 1 level 1 cell's clear banks a median of 1,260), 1,240 is a balance after shopping, and 54 is a land 1 defeat at about minute 2. One drawn sample is wrong, and it is a kill count, not gold: the drawn Victory screen (UI11-2) reads KILLS 1,284 at TIME 9:12. MEASURED, an expected rider has a median of 3,645 kills at 9:00 and 4,374 at 10:00 of land 1 level 1, so at 9:12 it should read about 3,790. The HUD's kill count (LR10) and every kill sample should take their numbers from the kills table and the checked samples in section 10: the medians of clearing runs are about 4,192 to 5,464 kills in a 10 minute level and 5,844 to 7,505 in a lord level. Single runs vary: the checked land 1 level 1 clear (seed 20015) has 3,846 kills and banks 1,250.

### Where gold comes from, land 1

| Source | Gold (land 1) | Setting |
|---|---|---|
| Coin from a gold carrier (1 in 50 regulars) | 1 | `coin`, `gold_carrier_share` |
| Breakable prop | about 3 on average, one every 25 s | `breakable_every_s`, `breakable_avg_gold` |
| Elite's pouch | 10 | `pouch` |
| Gold runner's purse, if caught | 50 | `purse` |
| Boss's pile at death | 40 | `boss_gold_pile` |
| Chest | 60 (1 item), 150 (3), 250 (5) | `chest_gold` |
| Each quarter of the clock survived | 25 | `quarter_bonus` |
| Clear | 150; lord 300 | `clear_bonus`, `lord_clear_bonus` |
| First clear | +200; lord +400 | `first_clear_bonus`, `lord_first_clear_bonus` |
| Defeat | keeps 75% of the run's gold (whole gold, rounded down, as the exact rules' G3 says), plus the quarters survived, plus 10. That a share is lost is HIS (Nov 27, 2026, about 7:20 PM MT: "if you die, you lose a portion of your gold"), as LR22 records; the 75% is a setting for the play review (D8). | `gold_kept_on_death`, `defeat_floor` |
| Leave or Restart from pause | the same 75%, no bonuses | `gold_kept_on_death` |
| Caught Runner boss's war chest | the middle boss's chest as usual, plus 300 gold (`war_chest_gold`); it holds 3 items 85% of the time and 5 items 15% (`war_chest_odds`); in the land 8 lord level the Runner's chest is a dread chest of 5 (`runner.dread_chest` = 5) | `war_chest_gold`, `war_chest_odds` |
| Runner that escapes (LR32) | after 30 s of live fight (`runner.escape_s`) it leaves; the ring breaks into gems worth 0.75 of a level (`runner.escape_payout_levels`, half a middle boss's 1.5); no chest and no gold pile. Coins it spilled are ordinary coins: those picked up count, those on the ground stay to be picked up. A fight spills at most 120 gold times the land's gold factor (`runner.trail_gold_cap`) | `runner.escape_s`, `runner.escape_payout_levels`, `runner.trail_gold_cap` |
| Chest when the build is full | 25 gold times the land factor for each item that has no legal rank (`chest_overflow_gold`) | `chest_overflow_gold` |
| Skip on a hand | pays 10% of the experience the level that earned the hand cost (`skip_xp_share`); no gold | `skip_xp_share` |
| Full-build card (everything at rank 5) | a 10% heal, or 25 gold | `full_build_heal`, `full_build_gold` |

Every amount is multiplied by the land's gold factor `1 + 0.25 x (land - 1)` (`land_gold_step`): land 8 pays 2.75 times land 1. Gold gain multiplies everything collected in the run.

Typical banked gold, MEASURED from the model: medians of the asked cells in section 10 (300 seeds, expected rider). A replay is the clear less the first-clear bonus (200) times the land's gold factor:

| Land | Regular level, first clear | Regular level, replay | Lord level, first clear | Defeat |
|---|---|---|---|---|
| 1 | 1,260 (level 1) to 1,434 (level 5) | 1,060 to 1,234 | 1,959 | 214 to 857 (level 5 214, level 1 591, lord level 857) |
| 4 | 2,570 (level 5) | 2,220 (less 200 x 1.75) | not in the cells | 1,222 (level 5) |
| 8 | 4,239 (level 1) | 3,689 (less 200 x 2.75) | 5,891 | 758 (level 1), 2,840 (lord level) |

### Prices

| Item | Count | Price each | Total | Notes |
|---|---|---|---|---|
| Permanent upgrades | 10 kinds x 5 ranks | base x weight of the rank (section 2, LR58) | 169,500 | |
| Single purchases | 3 | Extra Reroll 6,000, Chest redraw 6,000, Revive 15,000 | 27,000 | Each bought once and kept for good (LR21 revised). |
| Starter weapons (Knight's Lance, Spiked Flail, Longbow) | 3 | 200 | 600 | The Greatsword is owned. |
| Found weapons, once revealed in a run | 8 | 400 + 150 x (land of the reveal - 1) (D32) | 6,350 | LR23's schedule: Pyre Nova 400 and Rune Stones 400 (land 1), Iron Snares 550 (land 2), Plague Mire 700 (land 3), Cinder Hatchets 850 (land 4), Rime Glaive 1,000 (land 5), Saint's Ray 1,150 (land 6), Storm Falcons 1,300 (land 7); none in land 8. 400 x 8 + 150 x 21 = 6,350. |
| Armour sets, for gold | 12 | 600, 700, 800 ... 1,500 (three at 1,500) | 13,500 | The six others of the 18 are prestige sets, earned by deeds only. |
| Dyes | 10 plain, 10 at the higher price | 250, 400 | 6,500 | The ten at 400 are 8 finishes and 2 two-colour treatments (`GAME-PLAN-catalogue.md`). |
| Special dyes | 3 | none (achievements) | 0 | As the systems part says. |
| Banners | 12 | 200 | 2,400 | |
| Card frames | 6 | 400 | 2,400 | |
| Horse cloths | 5 sold (6 in all) | 300 | 1,500 | The first cloth (CO8-1) is stock, owned from the start and not sold (`GAME-PLAN-catalogue.md`). |
| Everything | | | 229,750 | Every price is paid once. The model's price sheet counts the weapons as 6,950 (the eight found plus the three starters). The whole Store (weapons 6,950 and looks 26,300) is 33,250, as `GAME-PLAN-catalogue.md` measures; the stock cloth is a free default. |

### Is it enough

MEASURED from the model: the expected rider, clearing all 80 levels once and dying along the way at the model's rates, banks 274,363 gold in 107 attempts and about 21.9 hours of play (section 10). Everything costs 229,750, so the campaign pays for everything with 44,613 to spare (274,363 less 229,750). Every price is paid once: upgrades, the three single purchases (LR21) and every store item. The expected rider owns 14, 20, 25, 31, 37, 43, 49 and 50 ranks at the end of lands 1 to 8.

The hours are the model's clock, not elapsed play: a clear counts the level clock (10 or 15 minutes, so a lord clear that runs past 15:00 still counts 15) plus 2 menu minutes, and a defeat counts the cell's median death minute plus 1. The campaign is a forecast for a cohort of expected riders on median payouts: after each attempt the share still stuck tries again with the gold it now has, until under 2% is left or 12 attempts are spent. So the hours, and the land in which each purchase falls, are estimates for this modelled rider, not a forecast for a player. The campaign's gold also floors each attempt's total, while a checked screen rounds down each line (the exact rules' G3), so the two can differ by one gold; the build follows G3, not the model.

The spare is about what it was before LR58 (43,000): the cheap first ranks move ranks earlier, not gold. I keep the gold where it is (D23): the spare comes from the defeats Brandon asked to pay, and it buys the last ranks before land 8's lord rather than after it.

Time to buy, read from the gold table in section 10 (hours of play counted from the start; the expected rider puts 75% into ranks and buys the rest in this order: Revive, Extra Reroll, Chest redraw, then weapons and looks). The script tracks only the Revive's purchase point; the other rows are read off the land-end gold and hours in between. The hours and lands are estimates for this modelled rider, not a forecast for a player (the model's clock, above).

| Goal | Gold earned by then | When (expected rider) | About hours played |
|---|---|---|---|
| Revive (15,000, once) | 60,000 (its 25% share reaches 15,000) | land 3 level 10, attempt 6: beaten 5 times by the land 3 lord, he buys it between attempts and comes back with a second life (model: 60,009 earned; in the cohort forecast, attempt 6 is when the riders still retrying there have the gold, not a count every player goes through) | 7.7 |
| Extra Reroll (6,000, once) | 84,000 | late land 4 | 9.8 |
| Chest redraw (6,000, once) | 108,000 | middle of land 5 | 11.7 |
| All three singles, the three starters and the six weapons found in lands 1 to 5 (27,000 + 600 + 3,900 = 31,500) | 126,000 | the end of land 5 | about 13.1 (land 5 ends at 13.2) |
| All 50 ranks (169,500) | about 226,000 | early land 8 | 19.3 |
| Everything (229,750) | about 230,000 | early land 8 | 19.6 |

The last two found weapons, Saint's Ray (1,150, revealed at land 6 level 3) and Storm Falcons (1,300, land 7 level 3), are bought as they are revealed: a found weapon cannot be bought before its reveal, and gold is not what holds them back.

A player who buys looks early buys upgrades later and loses a little more often; that is his choice to make, and the reason the expected rider spends 75% and not 100%.

Replay: a player who wants everything needs no replay beyond the campaign's own defeats. A player who wants all 50 ranks before land 7 needs to replay. Both games make replay the way to grow when stuck; Vampire Survivors' full PowerUp set costs 42,965,380 gold with its surcharge ([PowerUps](https://vampire.survivors.wiki/w/PowerUps)), which only very long play reaches. I chose a total that the campaign pays for, so no one has to grind once the story is done (D23).

## 9. The difficulty curve over 80 levels

Expected ranks on arrival in each land, and the walls, MEASURED from the model's campaign (40 seeds an attempt; section 10 has the table):

| Land | Ranks on arrival (expected) | Lord, first attempt (campaign) | Attempts at the lord | Where it gets hard |
|---|---|---|---|---|
| 1 | 0 | 42% | 2.3 | levels 8 and 9 (75 and 80%) and the lord |
| 2 | 14 | 48% | 1.9 | levels 8 and 9 (82 and 78%) and the lord |
| 3 | 20 | 32% | 2.6 | levels 8 and 9 (68 and 72%) and the lord |
| 4 | 25 | 45% | 2.3 | levels 8 and 9 (70 and 57%) and the lord |
| 5 | 31 | 42% | 2.4 | levels 7 to 9 (50 to 70%) and the lord |
| 6 | 37 | 40% | 2.1 | levels 7 to 9 (30 to 65%) and the lord |
| 7 | 43 | 38% | 2.5 | levels 7 to 9 (55 to 62%) and the lord |
| 8 | 49 | 42% | 2.3 | levels 7 to 9 (45 to 60%) and the lord |

- Inside a land: levels 1 to 4 are a ramp in for an expected rider; levels 5 to 9 are the land's real test; level 10's lord is its wall.
- Across lands: at 600 seeds the expected rider's lords sit at 42.8 to 52.2% on the first attempt, with the Revive owned from land 4 (LR47): met (inside 25 to 50%) in six lands; lands 5 and 6 read 52.2 and 51.7%, at the edge (their 95% intervals, 48.2 to 56.2 and 47.7 to 55.7, reach the band). The campaign's 40-seed figures (32 to 48%) carry about 15 points either way.
- Where runs end: on a lord level, 39 to 51% of first attempts die in the lord fight itself and only 1 to 4% in its waves (section 10). The lords' three phases and quicker tempo (LR40, LR41) keep the wall in the fight, where it belongs.
- The Revive is a second life spent mostly in fights: in 65 to 76% of first attempts at the lord levels of lands 4 to 8 it is spent in a boss or lord fight, in 3 to 16% in the waves.
- The no-upgrades rider beats land 1 levels 1 to 5 often, its lord rarely (5%), and almost nothing after land 2. That is the "some levels you just can't beat" Brandon described (HIS, Nov 27, about 6:13 PM MT); the cure is gold, which every defeat pays.
- The all-upgrades rider beats almost every regular level, and every lord of lands 1 to 4 most of the time (87 to 100%). From land 5 the expected rider owns nearly every rank, so the all-upgrades rider's lord rate falls toward the expected rider's (81, 70, 51 and 46% at 150 seeds against 52, 52, 48 and 46% at 600 seeds; D43).
- A real rider gets better at dodging as he plays; the model's riders do not. So real clear rates in later lands are likely higher than the model's. How much is UNKNOWN until play.

## 10. The model

What it is: `game-plan/model/balance_model.py` simulates one rider in one level, one second at a time, many times with different random seeds. Each second the director adds enemies; the rider's build deals damage to them (crowd DPS limited by how many are near, single-target DPS on elites and bosses); enemies try to touch or hit the rider and he dodges a fixed share (contact 80%, attacks with a tell 85%, whether a ground mark or a regular's wind-up alone gives the warning (LR467 (2)), boss attacks 86%, lord attacks 88%); kills drop experience that gives cards; chests give ranks and gold; food heals. Cards are chosen by a simple rule (new weapons first, then ranks of weapons with their relic, then relics). Weapons are modelled by kind; the names the script prints are stand-ins, not the authored weapons. The campaign plays the 80 levels in order as the expected rider, spending 75% of gold earned before each attempt.

What it is not: a game. It knows nothing about attack shapes, the ground, how a crowd moves, how readable a mark is, or how a person learns. A model is not play: what only real play can tell is UNKNOWN. That includes whether the game is fun, whether the dodge shares are right, how much better a real rider gets from land 1 to land 8, how a phone's smaller screen changes dodging, and whether a lord's fight feels fair. Every number here is a start for the play tests Brandon asked for.

### What the model assumes (LR90)

- What the script reads: no file. Every setting is typed into the script's settings block by hand and printed back at the end of the output under Settings used. Section 11 lists the same values; the script does not read BALANCE.md, so a change in one must be typed into the other.
- Model assumptions, typed in by hand and UNKNOWN until play, in one place: the dodge shares (contact 80% `dodge_contact`, attacks with a tell 85% `dodge_tell` (marked, or for a regular's close strike or shot warned by the wind-up alone, LR467 (2)), boss attacks 86% `dodge_boss`, lord attacks 88% `dodge_lord`); each kind's share on a boss (single 1.0, line 1.0, sweep 0.9, burst 0.8, orbit 0.6, field 1.0, chain 0.7; section 3, LR82); the share of a fight a boss or lord is open (`open_time_share_boss` 0.18 and the lord shares by land); the land rule damage shares (section 5); the efficiencies (`crowd_eff` 0.7, `boss_eff` 0.8, `elite_eff` 0.55); the share of loot runners caught (`loot_catch_share` 0.7); the card choice rule and the 75% spend rule.
- Per-caller damage is not in the model at all: every boss fight of a land is one pooled fight and every lord fight is its land's pooled lord fight, so any per-caller figure is UNKNOWN (LR89).
- MEASURED in this file means a figure the script computes from those rows, nothing more (LR90).
- What the model does not test: attack shapes, the ground, how a crowd moves, how readable a mark is, how a person learns, per-caller fight damage, Runner spill gold (section 11) and Runner escapes, and whether it is fun.
- The model checks no row: it prints its tables and never ends with an error when a figure sits outside its band. The bands are compared in Targets met or not below, by hand from the printed output, and every place outside its band is named there.

Final results after tuning are below; every table is the model's printed output for the settings in section 11. Earlier passes (cards 54 per level and a full build every run; land 8 lords near 0%; lords dying to the 15:00 crowd; lords 60 to 80% once the Revive was kept) were fixed by changing the settings; the final run is the one shown.

### The campaign

Campaign, expected rider, 40 seeds per attempt. First-attempt clear rate by level (%). 95% interval: about 15 points either way near 50% for one level at 40 seeds, about 6 to 7 for a land mean of five levels.

| Land | Ranks on arrival | L1 | L2 | L3 | L4 | L5 | L6 | L7 | L8 | L9 | Lord | Attempts at lord | Attempts, whole land | Gold banked by land end | Play hours in land |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 100 | 100 | 98 | 100 | 88 | 95 | 92 | 75 | 80 | 42 | 2.3 | 12.2 | 16,029 | 2.6 |
| 2 | 14 | 100 | 100 | 98 | 100 | 98 | 88 | 95 | 82 | 78 | 48 | 1.9 | 11.6 | 35,288 | 2.4 |
| 3 | 20 | 100 | 98 | 100 | 95 | 90 | 92 | 90 | 68 | 72 | 32 | 2.6 | 12.7 | 60,251 | 2.7 |
| 4 | 25 | 100 | 100 | 95 | 100 | 85 | 88 | 72 | 70 | 57 | 45 | 2.3 | 13.1 | 91,048 | 2.7 |
| 5 | 31 | 100 | 98 | 100 | 95 | 75 | 82 | 70 | 70 | 50 | 42 | 2.4 | 13.5 | 127,414 | 2.8 |
| 6 | 37 | 100 | 100 | 95 | 95 | 92 | 75 | 65 | 65 | 30 | 40 | 2.1 | 14.6 | 171,550 | 2.9 |
| 7 | 43 | 100 | 100 | 98 | 98 | 78 | 75 | 62 | 57 | 55 | 38 | 2.5 | 14.2 | 219,810 | 2.9 |
| 8 | 49 | 100 | 100 | 100 | 92 | 78 | 65 | 60 | 57 | 45 | 42 | 2.3 | 14.8 | 274,363 | 2.9 |

Whole campaign: 274,363 gold banked, 107 attempts, 21.9 hours of play (2 minutes of menus counted per cleared attempt, 1 per defeat).

### The asked cells, and land 1 level 5 and land 8 level 1

Results by cell, 300 seeds each (clear rate 95% interval about 6 points either way near 50%, less near 0 or 100%).

| Land | Level | Rider | Ranks | Clear rate | Median death min | Health lost per min (% of max) | Worst minute (%) | Cards | Chests | First evolution min (share of runs) | Boss kill s (1st, 2nd, last) | Gold on clear | Gold on defeat | Rank points of 60 | Weapons maxed / evolved |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 1 | none | 0 | 99% | 10.8 | 15.5 | 40.0 | 27 | 6 | 6.5 (96%) | 31, 28, - | 1260 | 591 | 35 | 3 / 2 |
| 1 | 1 | expected | 0 | 99% | 10.8 | 15.5 | 40.0 | 27 | 6 | 6.5 (96%) | 31, 28, - | 1260 | 591 | 35 | 3 / 2 |
| 1 | 1 | all | 50 | 100% | - | 4.6 | 14.0 | 34 | 6 | 5.0 (100%) | 17, 15, - | 1547 | - | 41 | 5 / 3 |
| 1 | 5 | none | 0 | 53% | 4.6 | 27.8 | 61.2 | 27 | 7 | 6.5 (63%) | 53, 43, 38 | 1386 | 270 | 36 | 3 / 2 |
| 1 | 5 | expected | 10 | 92% | 4.4 | 21.3 | 49.0 | 29 | 7 | 6.5 (93%) | 51, 38, 35 | 1434 | 214 | 38 | 4 / 2 |
| 1 | 5 | all | 50 | 100% | - | 7.7 | 21.1 | 35 | 7 | 5.2 (100%) | 30, 23, 21 | 1683 | - | 43 | 5 / 3 |
| 1 | 10 | none | 0 | 7% | 10.9 | 29.3 | 75.4 | 31 | 7 | 8.2 (58%) | 64, 52, 160 | 1855 | 541 | 38 | 4 / 3 |
| 1 | 10 | expected | 13 | 45% | 15.8 | 23.9 | 83.0 | 36 | 7 | 7.9 (91%) | 51, 40, 116 | 1959 | 857 | 43 | 5 / 4 |
| 1 | 10 | all | 50 | 100% | 15.5 | 12.3 | 56.0 | 43 | 7 | 7.7 (100%) | 34, 28, 91 | 2246 | 979 | 50 | 6 / 4 |
| 4 | 5 | none | 0 | 0% | 4.0 | 37.6 | 72.2 | 25 | 7 | 5.5 (5%) | 77, 50, 35 | 2495 | 261 | 35 | 2 / 2 |
| 4 | 5 | expected | 27 | 92% | 10.2 | 32.1 | 75.4 | 31 | 7 | 5.6 (98%) | 53, 42, 37 | 2570 | 1222 | 39 | 4 / 2 |
| 4 | 5 | all | 50 | 100% | - | 19.4 | 50.2 | 35 | 7 | 5.3 (100%) | 41, 31, 28 | 2930 | - | 43 | 5 / 3 |
| 8 | 1 | none | 0 | 0% | 5.2 | 39.2 | 77.9 | 11 | - | 5.0 (7%) | 47, -, - | - | 584 | - | - / - |
| 8 | 1 | expected | 49 | 100% | 5.8 | 19.5 | 48.7 | 34 | 6 | 5.0 (100%) | 28, 25, - | 4239 | 758 | 41 | 5 / 3 |
| 8 | 1 | all | 50 | 100% | 5.8 | 19.5 | 49.8 | 34 | 6 | 5.0 (99%) | 28, 24, - | 4253 | 758 | 41 | 5 / 3 |
| 8 | 10 | none | 0 | 0% | 4.1 | 42.9 | 85.0 | 6 | - | - (0%) | -, -, - | - | 270 | - | - / - |
| 8 | 10 | expected | 50 | 48% | 16.4 | 39.3 | 147.6 | 36 | 7 | 8.1 (99%) | 69, 56, 181 | 5891 | 2840 | 44 | 5 / 3 |
| 8 | 10 | all | 50 | 48% | 16.4 | 39.3 | 147.6 | 36 | 7 | 8.1 (99%) | 69, 56, 181 | 5891 | 2840 | 44 | 5 / 3 |

### Rider level by minute

Rider level by minute (median of all runs; a run that has ended counts as 0), expected rider:

| Cell | 0:00 | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 | 11:00 | 12:00 | 13:00 | 14:00 | 15:00 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L1 level 1 | 1 | 4 | 7 | 10 | 13 | 17 | 18 | 21 | 23 | 25 | 28 | 0 | 0 | 0 | 0 | 0 |
| L1 level 5 | 1 | 4 | 7 | 10 | 14 | 16 | 18 | 22 | 24 | 26 | 30 | 0 | 0 | 0 | 0 | 0 |
| L1 level 10 | 1 | 4 | 6 | 9 | 11 | 15 | 17 | 18 | 20 | 22 | 26 | 27 | 29 | 31 | 32 | 35 |
| L4 level 5 | 1 | 4 | 7 | 10 | 15 | 17 | 19 | 24 | 26 | 28 | 31 | 0 | 0 | 0 | 0 | 0 |
| L8 level 1 | 1 | 5 | 9 | 12 | 15 | 20 | 22 | 25 | 28 | 31 | 35 | 0 | 0 | 0 | 0 | 0 |
| L8 level 10 | 1 | 4 | 6 | 9 | 11 | 16 | 17 | 19 | 21 | 23 | 26 | 28 | 30 | 31 | 33 | 36 |

### Kills on the HUD (LR10)

Kills counted on the HUD by minute (median of clearing runs), expected rider:

| Cell | 1:00 | 2:00 | 3:00 | 4:00 | 5:00 | 6:00 | 7:00 | 8:00 | 9:00 | 10:00 | 11:00 | 12:00 | 13:00 | 14:00 | 15:00 | Kills at clear |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| L1 level 1 | 99 | 291 | 567 | 922 | 1,335 | 1,756 | 2,341 | 2,973 | 3,645 | 4,374 | - | - | - | - | - | 4,374 |
| L1 level 5 | 80 | 248 | 500 | 780 | 1,195 | 1,686 | 2,246 | 2,826 | 3,545 | 4,285 | - | - | - | - | - | 4,285 |
| L1 level 10 | 66 | 208 | 414 | 696 | 1,035 | 1,418 | 1,890 | 2,392 | 2,970 | 3,560 | 4,168 | 4,900 | 5,756 | 6,581 | 7,505 | 7,505 |
| L4 level 5 | 83 | 260 | 515 | 796 | 1,218 | 1,689 | 2,211 | 2,780 | 3,457 | 4,192 | - | - | - | - | - | 4,192 |
| L8 level 1 | 111 | 341 | 681 | 1,098 | 1,590 | 2,102 | 2,801 | 3,587 | 4,470 | 5,464 | - | - | - | - | - | 5,464 |
| L8 level 10 | 59 | 179 | 348 | 577 | 843 | 1,145 | 1,531 | 1,917 | 2,360 | 2,812 | 3,325 | 3,865 | 4,509 | 5,164 | 5,844 | 5,844 |

Cards per level, expected rider (same cells): 27 at land 1 level 1, 29 at land 1 level 5, 36 at land 1 level 10, 31 at land 4 level 5, 34 at land 8 level 1, 36 at land 8 level 10. Kills at a clear run from 4,192 to 5,464 in a 10 minute level and from 5,844 to 7,505 in a lord level. Chests: 6 in a two-boss level, 7 in every other.

### Lords

Lords (level 10 of each land): clear rate of one attempt. Expected and No Revive 600 seeds (95% interval about 4 points either way near 50%); No upgrades and All upgrades 150 seeds (about 8 points near 50%, less near 0 or 100%).
No Revive = the expected rider's gold, but the 15,000 of the Revive goes into ranks instead (reported only, LR87).
Ranks and Revive owned are read from the campaign: the expected rider's state at his first attempt at each lord.

| Land | No upgrades | Expected (ranks, Revive owned) | Expected, 95% interval | No Revive (ranks) | All upgrades | Attempts at lord, campaign | Lord kill s, expected (target) |
|---|---|---|---|---|---|---|---|
| 1 | 5% | 44.7% (13, no) | 40.7 to 48.6% | 44.7% (13) | 100% | 2.3 | 126 (130) |
| 2 | 2% | 46.0% (19, no) | 42.0 to 50.0% | 46.0% (19) | 100% | 1.9 | 145 (135) |
| 3 | 1% | 44.3% (24, no) | 40.4 to 48.3% | 44.3% (24) | 100% | 2.6 | 130 (130) |
| 4 | 0% | 42.8% (30, yes) | 38.9 to 46.8% | 27.8% (34) | 87% | 2.3 | 155 (155) |
| 5 | 0% | 52.2% (36, yes) | 48.2 to 56.2% | 28.2% (39) | 81% | 2.4 | 154 (145) |
| 6 | 0% | 51.7% (42, yes) | 47.7 to 55.7% | 23.8% (44) | 70% | 2.1 | 154 (160) |
| 7 | 0% | 48.0% (47, yes) | 44.0 to 52.0% | 19.7% (50) | 51% | 2.5 | 149 (150) |
| 8 | 0% | 45.8% (50, yes) | 41.8 to 49.8% | 20.8% (50) | 46% | 2.3 | 185 (180) |

### The no-Revive check (LR47)

LR47 asked that a rider who skips the Revive and puts the same 15,000 into ranks lands near the same band. LR87 withdraws that second half of LR47: the Revive stays a whole second life, also in lord fights, and lands 4 to 8 are tuned for its owner. This file keeps reporting both riders. The lords table above shows the gap at 600 seeds: 27.8% against 42.8% in land 4, 28.2% against 52.2% in land 5 and 19.7 to 23.8% in lands 6 to 8, against 42.8 to 52.2% for the expected rider with the Revive (D33). What a rider who skips the Revive faces: from land 4 he wins about one lord attempt in four or five instead of about one in two, so he needs about twice the attempts at each lord, and ranks cannot close the gap from land 6 (the table below). The levels show the same gap:

No-Revive check on the levels, lands 4 to 8, 80 seeds a cell: first-attempt clear rate, expected rider / no Revive (95% interval about 11 points either way near 50% for one cell, about 5 for a mean of five).

| Land | L5 | L6 | L7 | L8 | L9 | Mean L5 to L9 |
|---|---|---|---|---|---|---|
| 4 | 91 / 78 | 81 / 54 | 72 / 62 | 62 / 49 | 50 / 36 | 72 / 56 |
| 5 | 81 / 74 | 79 / 57 | 70 / 48 | 61 / 39 | 46 / 42 | 68 / 52 |
| 6 | 90 / 66 | 78 / 54 | 60 / 40 | 66 / 32 | 59 / 29 | 70 / 44 |
| 7 | 70 / 65 | 76 / 56 | 76 / 32 | 61 / 32 | 48 / 19 | 66 / 41 |
| 8 | 85 / 57 | 74 / 41 | 60 / 30 | 52 / 26 | 38 / 10 | 62 / 33 |

What the Revive is worth in ranks: the no-Revive rider's lord clear rate if he had this much more gold in ranks instead (150 seeds; 95% interval about 8 points either way near 50%).

| Land | +15,000 (the price) | +45,000 | +90,000 | Ranks at +15,000 / +45,000 / +90,000 | Expected, Revive owned |
|---|---|---|---|---|---|
| 4 | 30% | 45% | 59% | 34 / 40 / 47 | 43% |
| 5 | 26% | 32% | 51% | 39 / 44 / 50 | 52% |
| 6 | 20% | 32% | 32% | 44 / 49 / 50 | 52% |
| 7 | 17% | 17% | 17% | 50 / 50 / 50 | 48% |
| 8 | 21% | 21% | 21% | 50 / 50 / 50 | 46% |

This table is at 150 seeds (about 8 points either way); the lords table's no-Revive figures are at 600. In land 4 the Revive is worth about 45,000 gold of ranks (45% at +45,000, against 43% with the Revive), three times its price. In land 5 it is worth about 90,000 gold of ranks (51% at +90,000), six times its price. In land 6 no gold closes the gap (32% at +90,000, with all 50 ranks), and in lands 7 and 8 the no-Revive rider already owns all 50 ranks. The Revive is the expected rider's first single purchase (D31), so the bands are kept for its owner (LR87, D33).

### Where runs end

Where first attempts end, expected rider, 150 seeds: share of runs that die in the waves, a boss fight or the lord fight; Revive spent where (95% interval about 8 points either way near 50%).

| Land | Lord level: waves / boss / lord / clear | Revive spent in waves / fights | Level 7: waves / boss / clear |
|---|---|---|---|
| 1 | 1% / 7% / 47% / 44% | 0% / 0% | 0% / 11% / 89% |
| 2 | 3% / 4% / 39% / 54% | 0% / 0% | 0% / 9% / 91% |
| 3 | 4% / 9% / 48% / 39% | 0% / 0% | 1% / 17% / 83% |
| 4 | 1% / 3% / 49% / 48% | 6% / 71% | 0% / 13% / 87% |
| 5 | 1% / 3% / 39% / 57% | 3% / 71% | 1% / 29% / 70% |
| 6 | 1% / 1% / 49% / 50% | 7% / 74% | 1% / 23% / 76% |
| 7 | 3% / 4% / 48% / 45% | 7% / 76% | 1% / 30% / 69% |
| 8 | 3% / 1% / 51% / 45% | 16% / 65% | 5% / 31% / 64% |

### The opening bonus (LR44)

LR44 opening bonus: median fight seconds, expected rider, 80 seeds, with the start values (0.50) and with none (0) (clear rate 95% interval about 11 points either way near 50%).
Boss = the first middle boss of level 5; lord = the lord of the land (from the entrance).

| Land | Boss, bonus 0.50 | Boss, none | Lord, bonus 0.50 | Lord, none | Lord clear rate 0.50 / none |
|---|---|---|---|---|---|
| 1 | 49 | 54 | 125 | 144 | 40% / 49% |
| 2 | 53 | 58 | 140 | 144 | 52% / 48% |
| 3 | 49 | 54 | 122 | 133 | 34% / 44% |
| 4 | 50 | 54 | 159 | 151 | 56% / 46% |
| 5 | 53 | 58 | 167 | 166 | 61% / 56% |
| 6 | 56 | 61 | 149 | 165 | 54% / 56% |
| 7 | 57 | 62 | 137 | 145 | 41% / 46% |
| 8 | 60 | 66 | 182 | 197 | 55% / 49% |

With the bonus at 0.50, boss fights are 4 to 6 s shorter than with none (49 to 60 s against 54 to 66 s, about 8 to 10%). The lord fight medians are 4 to 19 s shorter with the bonus in six lands and 1 to 8 s longer in lands 4 and 5; the model prints no spread for these medians, so whether that difference is real is UNKNOWN. Clear rates move by up to 10 points with no common sign (land 1 40% against 49%, land 3 34% against 44%, land 4 56% against 46%) and each is inside the 95% interval of 80 seeds (about 11 points either way), so no change in clear rate is read from them. Setting all three to 0 turns the bonus off (D34).

### Helper healing (LR48)

LR48 helper heal check. Most health a rider can regain from helper kills at the caps: 60 x (0.25 + 0.15) = 24 health a minute.
Damage a fight deals per minute, 80 seeds (median of runs that spend 20 s or more in such fights):

| Land | Rider | Boss fights, levels 1 to 4 | Boss fights, levels 5 to 9 | Lord fight | Smallest, as a multiple of the cap |
|---|---|---|---|---|---|
| 1 | expected | 43 | 47 | 80 | 1.80 |
| 1 | all | 30 | 36 | 53 | 1.26 |
| 2 | expected | 39 | 45 | 74 | 1.62 |
| 2 | all | 29 | 39 | 58 | 1.19 |
| 3 | expected | 40 | 54 | 68 | 1.65 |
| 3 | all | 38 | 47 | 65 | 1.58 |
| 4 | expected | 72 | 86 | 111 | 3.02 |
| 4 | all | 74 | 77 | 87 | 3.06 |
| 5 | expected | 78 | 95 | 107 | 3.25 |
| 5 | all | 80 | 90 | 97 | 3.32 |
| 6 | expected | 90 | 107 | 88 | 3.65 |
| 6 | all | 85 | 93 | 94 | 3.54 |
| 7 | expected | 87 | 116 | 117 | 3.62 |
| 7 | all | 91 | 110 | 109 | 3.77 |
| 8 | expected | 87 | 110 | 98 | 3.62 |
| 8 | all | 88 | 110 | 98 | 3.65 |

How to read this (LR89):

- The rule is the cap: at most 24 health a minute from helper kills, `mutation_heal_cap_per_s` 0.25 plus `kill_heal_cap_per_s` 0.15, times 60. That figure is MEASURED as arithmetic.
- The comparison with fight damage is MEASURED only pooled by land: every boss fight of a land is one pooled fight, and every lord fight is its land's pooled lord fight. The smallest pooled ratio is 1.19, boss fights of land 2 levels 1 to 4 for the all-upgrades rider (29 a minute).
- Per caller it is UNKNOWN. A pooled median is not a floor: a role or lord whose own loop deals less than its land's pooled rate could sit under 24, and the model has no boss roles or lord card loops of its own to show it.
- It is a play-test item. The lever is to lower the two caps (`kill_heal_cap_per_s` 0.10 gives 21 a minute with the mutation cap; 0.05 gives 18), not to remove the heal.

The callers and the pooled number each one is met with. Every boss role is met in every land, so each boss row takes the lowest pooled boss rate of any land and rider; each lord row takes its own land's lowest lord rate. Only the pooled column is MEASURED.

| Caller | Cap: most health a minute from helper kills (the rule) | Pooled fight damage a minute (MEASURED, pooled, not per caller) | Multiple of the cap | Per caller |
|---|---|---|---|---|
| Bombardier (boss role, up to 3 helpers a loop) | 24 | 29 (boss fights pooled, land 2 levels 1 to 4, all-upgrades rider) | 1.19 | UNKNOWN, play-test item |
| Skylord (boss role, up to 4 a loop) | 24 | 29 (same pooled number) | 1.19 | UNKNOWN, play-test item |
| Warlord (boss role, up to 6 a loop) | 24 | 29 (same pooled number) | 1.19 | UNKNOWN, play-test item |
| Runner (boss role, 2 let loose at 15 s) | 24 | 29 (same pooled number) | 1.19 | UNKNOWN, play-test item |
| Giant Swarmer (boss role, up to 6 a loop) | 24 | 29 (same pooled number) | 1.19 | UNKNOWN, play-test item |
| Castellan Vane (lord, land 1) | 24 | 53 (land 1 lord fight, all-upgrades rider) | 2.21 | UNKNOWN, play-test item |
| Horned Warden (lord, land 2) | 24 | 58 (land 2 lord fight, all-upgrades rider) | 2.42 | UNKNOWN, play-test item |
| Gloaming Queen (lord, land 7) | 24 | 109 (land 7 lord fight, all-upgrades rider) | 4.54 | UNKNOWN, play-test item |

The 24 a minute is an upper bound that a fight with few helpers cannot reach: healing from helper kills is at most the helpers killed times the heal per kill. It is the healing from helper kills alone. The build numbers writer measures a rider with all five Recovery ranks and the Troll's Heart at 60 health a minute from all healing together (`BALANCE-build.md`); that rider's total is above the pooled boss rate of 29 and of the same size as the land 1 and 2 lord rates (53 and 58), so for him healing of every kind can outpace a fight. That is a matter of the build file's healing caps, not of helper kills, and whether it lets him stall a real fight is UNKNOWN until play.

### Checked samples for the screens

Values for `game-plan/SCREENS-run.md` and `game-plan/SCREENS-menus.md`, each from one fixed seed, so a rerun gives the same numbers. Gold is in whole gold, rounded down per line.

Checked samples for the screens (fixed seeds; Borderland Keep; gold rounded down per line as the exact rules' G3 says):

The weapon names in these samples are model stand-ins by kind, not tests of those weapons' authored numbers: for example the model's slot 5 is a chain kind printed as Thunder Bell, and slot 7 a burst kind printed as Frost Horn (the weapons part owns their real kinds and numbers).

- Borderland Keep level 1 clear: seed 20015, rider none (0 ranks), time 10:00, kills 3,846, level reached 27, chests 6, boss kill s 29, 23
- Collected 825; kept 825; not kept 0; survival bonuses 3 x 25 = 75; clear bonus 150; first-clear bonus 200; defeat floor 0; total banked 1,250
- At 07:42: health 79 / 100, kills 2,504, gold collected 624, level 21, chests 5
- Build at the end: Greatsword rank 5, Longbow evolved, Fireball rank 4, Frost Horn rank 2, Blight Curse rank 4, Censer rank 1
- Damage by weapon over the run: Longbow 38,077 (65 DPS); Greatsword 22,095 (37 DPS); Fireball 18,059 (31 DPS); Blight Curse 13,277 (31 DPS); Frost Horn 11,007 (20 DPS); Censer 4,066 (14 DPS)
- Borderland Keep level 1 defeat near 06:40: seed 21329, rider none (0 ranks), time 06:39, kills 2,014, level reached 19, chests 4, boss kill s 41
- Collected 535; kept 401; not kept 134; survival bonuses 2 x 25 = 50; clear bonus 0; first-clear bonus 0; defeat floor 10; total banked 461
- Build at the end: Greatsword rank 4, Spiked Flail evolved, Knight's Lance rank 3, Censer rank 1, Frost Horn rank 1, Iron Bulwark rank 1
- Damage by weapon over the run: Greatsword 13,913 (35 DPS); Knight's Lance 9,004 (24 DPS); Spiked Flail 8,404 (22 DPS); Frost Horn 4,483 (17 DPS); Iron Bulwark 3,306 (19 DPS); Censer 2,609 (8 DPS)
- Borderland Keep level 10 (Castellan Vane) clear: seed 20069, rider expected (13 ranks), time 16:59, kills 7,989, level reached 38, chests 7, boss kill s 56, 43, 119
- Collected 1,160; kept 1,160; not kept 0; survival bonuses 3 x 25 = 75; clear bonus 300; first-clear bonus 400; defeat floor 0; total banked 1,935
- At 07:42: health 91 / 120, kills 2,234, gold collected 560, level 21, chests 3
- At 15:00: health 112 / 120, kills 7,989, gold collected 1,118, level 36, chests 7
- Build at the end: Greatsword evolved, Thunder Bell rank 5, Fireball evolved, Blight Curse evolved, Frost Horn evolved, Spiked Flail rank 5
- Damage by weapon over the run: Greatsword 100,025 (98 DPS); Fireball 91,590 (93 DPS); Blight Curse 84,510 (90 DPS); Frost Horn 66,132 (74 DPS); Thunder Bell 50,796 (51 DPS); Spiked Flail 35,001 (43 DPS)
- Borderland Keep level 10 (Castellan Vane) defeat in the lord fight: seed 20072, rider expected (13 ranks), time 15:55, kills 7,021, level reached 36, chests 7, boss kill s 53, 52
- Collected 991; kept 743; not kept 248; survival bonuses 3 x 25 = 75; clear bonus 0; first-clear bonus 0; defeat floor 10; total banked 828
- At 07:42: health 92 / 120, kills 1,977, gold collected 353, level 19, chests 3
- At 15:00: health 16 / 120, kills 7,021, gold collected 991, level 35, chests 7
- Defeat inside the lord's ring (LR68): its health left 62% of the bar, phase 2 of 3 (marks at two thirds and one third)
- Build at the end: Greatsword evolved, Spiked Flail evolved, Frost Horn evolved, Thunder Bell evolved, Longbow rank 5, Iron Bulwark rank 5
- Damage by weapon over the run: Greatsword 98,708 (103 DPS); Spiked Flail 71,354 (76 DPS); Frost Horn 65,693 (72 DPS); Thunder Bell 59,291 (66 DPS); Longbow 33,175 (43 DPS); Iron Bulwark 33,048 (45 DPS)

### The opening minute (LR52)

Opening minute, land 1 level 1, no upgrades, 200 seeds: first card at 11 s median (11 to 11 s); bodies alive (least, median, most): 00:15 13 / 15 / 15; 00:30 11 / 16 / 19; 01:00 14 / 20 / 23; 01:30 18 / 23 / 28.

First chest, same runs (D45): earliest 01:49, median 02:06, latest 02:47; opened by 2:00 in 32% of runs (95% interval about 7 points either way near 50% at 200 seeds); no chest in 0 runs.

The target is about two minutes (LR88); the first elite stays at 1:30. The model's median, 2:06, is about two minutes; 32% of runs open the chest by 2:00 and the latest at 2:47. In the model the first chest time is the first elite's kill, with the chest credited at once, 19 to 77 s after the elite arrives (median 36 s); the ride to pick it up is not modelled. Whether a real rider is quicker is UNKNOWN until play.

Beside Vampire Survivors:

- First card. VS needs 5 experience for level 2, then 10 more for each level after ([Level up](https://vampire.survivors.wiki/w/Level_up)). How much a VS gem is worth at the start, and so the second of its first level, is not on the pages opened: UNKNOWN. Survivor.io's first level-up comes at 8 to 17 s ([Dumb Game Lab](https://dumbgamelab.com/ref/en/survivor-io/)), and that is the target (LR88). With `xp_first` 8 (LR88), Dusk Knight's first card comes at 11 s in every run, inside the target, which the systems file also uses (8 to 17 s, its D48). Whether 11 s feels quick or slow is UNKNOWN until play.
- Bodies alive. VS holds a minimum of 15 to 40 alive from 0:00 to 4:00, one enemy type at a time ([Game Design Lab](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/)). Dusk Knight's median is 15 at 0:15, 16 at 0:30, 20 at 1:00 and 23 at 1:30, so it starts at the low end of that range and rises into it within the first minute.
- Survivor.io's opening minute is not on the pages opened: UNKNOWN.

### The first defeat (LR58)

First defeat on land 1 level 1 at or after the first boss (5:00), no upgrades, 200 seeds (LR58): gold banked by a defeat at that second.

Rank 1 prices: pickup 160, gold 180, mount_speed 180, xp 200, healing 220, area 240, health 240, armour 280, attack_speed 280, damage 280

| Defeat at | Runs alive then | Least | Median | Most | Kinds whose rank 1 costs less than the least |
|---|---|---|---|---|---|
| 05:00 | 200 | 280 | 328 | 537 | 7 |
| 06:00 | 199 | 289 | 340 | 550 | 10 |
| 07:00 | 199 | 353 | 458 | 684 | 10 |
| 08:00 | 199 | 447 | 591 | 816 | 10 |
| 09:00 | 199 | 461 | 658 | 914 | 10 |
| 09:59 | 198 | 531 | 679 | 933 | 10 |

What this shows, in three parts.

- A player may spend the whole wallet. The poorest defeat at 5:00 banks 280, which pays for rank 1 of any one kind: seven cost less than 280 and three cost exactly 280. From 6:00 the least (289) is above every rank 1 price.
- The model's own rider puts 75% into ranks in a fixed order. 75% of 280 is 210, under damage rank 1 (280), which he tries first, so the model's poorest 5:00 defeat buys no rank. That is the model's buying rule, not a limit on the player. The checked defeat at 06:39 (seed 21329, above) banks 461; 75% is 345, and the rule buys damage rank 1 (280) and leaves 181.
- The table measures defeats from 5:00 only. A defeat before the first boss banks less (the drawn 54 at about minute 2 is under the cheapest rank 1, 160) and can buy nothing; LR58 is about a defeat at or after the first boss time. How much an earlier defeat pays in the model is not printed.

### Checked menu snapshots

Checked menu snapshots, one player's lands 1 and 2 on fixed seeds (30000 onward, one seed per attempt; 75% of banked gold into ranks before each attempt, the rest kept; ranks bought in the buy order):

- Land 1 level 1, seed 30000, 0 ranks: clear at 10:00, banked 1,363, total banked 1,363
- Land 1 level 2, seed 30001, 4 ranks: clear at 10:00, banked 1,631, total banked 2,994
- Land 1 level 3, seed 30002, 9 ranks: clear at 10:00, banked 1,263, total banked 4,257
- Land 1 level 4, seed 30003, 10 ranks: clear at 10:00, banked 1,408, total banked 5,665
- Land 1 level 5, seed 30004, 10 ranks: defeat at 03:57, banked 288, total banked 5,953
- Land 1 level 5, seed 30005, 10 ranks: defeat at 07:48, banked 427, total banked 6,380
- Land 1 level 5, seed 30006, 10 ranks: defeat at 08:43, banked 597, total banked 6,977
- Land 1 level 5, seed 30007, 11 ranks: clear at 10:00, banked 1,438, total banked 8,415
- Land 1 level 6, seed 30008, 11 ranks: clear at 10:00, banked 1,350, total banked 9,765
- Land 1 level 7, seed 30009, 11 ranks: clear at 10:00, banked 1,506, total banked 11,271
- Land 1 level 8, seed 30010, 12 ranks: clear at 10:00, banked 1,304, total banked 12,575
- Land 1 level 9, seed 30011, 13 ranks: clear at 10:00, banked 1,310, total banked 13,885
- Land 1 level 10, seed 30012, 13 ranks: clear at 17:06, banked 1,708, total banked 15,593
- Land 2 level 1, seed 30013, 14 ranks: clear at 10:00, banked 1,578, total banked 17,171
- Land 2 level 2, seed 30014, 14 ranks: clear at 10:00, banked 1,570, total banked 18,741
- Land 2 level 3, seed 30015, 15 ranks: clear at 10:00, banked 1,956, total banked 20,697
- Land 2 level 4, seed 30016, 15 ranks: clear at 10:00, banked 1,922, total banked 22,619
- Land 2 level 5, seed 30017, 16 ranks: clear at 10:00, banked 1,993, total banked 24,612
- Land 2 level 6, seed 30018, 16 ranks: clear at 10:00, banked 1,626, total banked 26,238
- Land 2 level 7, seed 30019, 17 ranks: clear at 10:00, banked 1,605, total banked 27,843
- Land 2 level 8, seed 30020, 17 ranks: clear at 10:00, banked 1,629, total banked 29,472
- Land 2 level 9, seed 30021, 18 ranks: clear at 10:00, banked 1,549, total banked 31,021
- Land 2 level 10, seed 30022, 19 ranks: defeat at 16:04, banked 1,183, total banked 32,204
- Land 2 level 10, seed 30023, 19 ranks: defeat at 16:48, banked 1,375, total banked 33,579
- Land 2 level 10, seed 30024, 20 ranks: clear at 17:15, banked 2,225, total banked 35,804
Snapshot A (levels 1 to 3 cleared, level 4 open and uncleared, ride saved at 04:30, seed 30003): total banked 4,257; ranks 10 (2,260 spent); wallet 1,997; level 4 longest survived before this ride none (first attempt); ride: health 74 / 110, kills 787, gold collected 355 (End the run keeps 266), rider level 14, chests 3; build Greatsword rank 3, Spiked Flail rank 2, Fireball rank 3, Longbow rank 1, Frost Horn rank 1, Thunder Bell rank 1; relics: Fletching rank 2, Barding rank 1, Grimoire rank 2, Whetstone rank 1
Snapshot B (levels 1 to 9 cleared, level 10 open): total banked 13,885; ranks 13 (9,060 spent); wallet 4,825; revealed and not bought: Pyre Nova (400), Rune Stones (400)
Snapshot C (lands 1 and 2 cleared, land 3 level 1 open): total banked 35,804; ranks 20 (24,860 spent); wallet 10,944; revealed and not bought: Pyre Nova (400), Rune Stones (400), Iron Snares (550)
Lord defeats inside the ring in the checked story, every land (LR68): 2
- Land 2 lord, seed 30022: 19 ranks (23,060 spent), 31,021 banked before it, wallet 7,961 before it; the defeat banks 1,183 (32,204 banked after it, wallet 9,144 before the next buy); lord health left 55% of the bar, phase 2 of 3
- Land 2 lord, seed 30023: 19 ranks (23,060 spent), 32,204 banked before it, wallet 9,144 before it; the defeat banks 1,375 (33,579 banked after it, wallet 10,519 before the next buy); lord health left 34% of the bar, phase 2 of 3
- Land 2 lord, best bar on the level card after these defeats: 34% left
- Ranks held, in the buy order (rank of each kind): A damage 1, health 1, armour 1, healing 1, attack_speed 1, area 1, mount_speed 1, pickup 1, xp 1, gold 1; B damage 2, health 2, armour 1, healing 1, attack_speed 1, area 1, mount_speed 1, pickup 2, xp 1, gold 1; C damage 2, health 2, armour 2, healing 2, attack_speed 2, area 2, mount_speed 2, pickup 2, xp 2, gold 2

The three snapshots for `game-plan/SCREENS-menus.md`:

- A new player after one defeat: the checked defeat at 06:39 above (seed 21329), 461 banked, 0 ranks, no single owned. Ranks are bought from the menu by the player; the model's 75% rule would buy damage 280 and leave 181.
- Snapshot A: a level 4 ride saved at 04:30 on Pause (LR59), with 10 ranks (rank 1 of each kind) and 1,997 in the wallet; End the run would keep 266 of the 355 collected.
- Snapshot B: before any lord attempt, 13,885 banked, 13 ranks (9,060 spent), wallet 4,825. In this run the land 1 lord falls at the first attempt (seed 30012, 1,708 banked), so land 1 has no defeat inside the ring and its level card shows no best bar. The checked story's lord defeats come from land 2 (LR93): seed 30022 (19 ranks, 23,060 spent, 31,021 banked before it, wallet 7,961; lord 55% left, phase 2 of 3; banks 1,183) and seed 30023 (wallet 9,144 before it; lord 34% left, phase 2 of 3; banks 1,375; 33,579 banked and wallet 10,519 after it). The land 2 level card then shows a best bar of 34% left. This land 2 fixture replaces the old 4,853 wallet for the screens. A defeat in Castellan Vane's own ring is the checked sample above (seed 20072: 828 banked, 62% of the bar left, phase 2 of 3, LR68).
- Snapshot C: land 3 open, 20 ranks (rank 2 of each kind), 10,944 in the wallet, three weapons revealed and not bought.

### Economy

- Price sheet (gold): upgrades 169,500, singles 27,000, weapons 6,950, armour 13,500, dyes 6,500, special_dyes 0, banners 2,400, frames 2,400, horse_cloths 1,500, total 229,750
- Upgrade rank prices (LR58): rank r of a kind costs base x weight r; weights 0.2, 2.0, 3.0, 4.2, 5.6 (they add up to 15). Ranks 1 to 5 by kind: damage 280, 2,800, 4,200, 5,880, 7,840; health 240, 2,400, 3,600, 5,040, 6,720; armour 280, 2,800, 4,200, 5,880, 7,840; healing 220, 2,200, 3,300, 4,620, 6,160; attack_speed 280, 2,800, 4,200, 5,880, 7,840; area 240, 2,400, 3,600, 5,040, 6,720; mount_speed 180, 1,800, 2,700, 3,780, 5,040; pickup 160, 1,600, 2,400, 3,360, 4,480; xp 200, 2,000, 3,000, 4,200, 5,600; gold 180, 1,800, 2,700, 3,780, 5,040
- Bases: damage 1,400, health 1,200, armour 1,400, healing 1,100, attack_speed 1,400, area 1,200, mount_speed 900, pickup 800, xp 1,000, gold 900
- All 50 ranks: 169,500 | Singles: extra_reroll 6,000, revive 15,000, chest_redraw 6,000
- Gold banked by the expected rider over the whole campaign: 274,363
- Everything in the store plus every upgrade and single: 229,750
- Same total if the eight weapons were revealed one per land in lands 1 to 8: 230,800
- Revive (bought once, LR21): the expected rider owns it from land 3 level 10, attempt 6 (gold earned so far 60,009).
- He is beaten 5 times at land 3 level 10 (the land 3 lord), buys the Revive between attempts with the gold those defeats paid, and comes back with a second life at attempt 6. The lords table reads the first attempt of each lord, so it shows land 3's lord without it.
- A replay of land 8 level 5 with all upgrades (no first-clear bonus) pays 4,192 gold in about 12 minutes
The campaign alone pays for everything.

### Where the gold goes

Where the expected rider's gold goes (75% to upgrades before anything else):

| Land end | Gold banked so far | Spent on upgrades | Ranks owned | Left for singles, weapons and looks |
|---|---|---|---|---|
| 1 | 16,029 | 11,060 | 14 | 4,969 |
| 2 | 35,288 | 24,860 | 20 | 10,428 |
| 3 | 60,251 | 42,260 | 25 | 17,991 |
| 4 | 91,048 | 64,640 | 31 | 26,408 |
| 5 | 127,414 | 93,620 | 37 | 33,794 |
| 6 | 171,550 | 125,260 | 43 | 46,290 |
| 7 | 219,810 | 164,460 | 49 | 55,350 |
| 8 | 274,363 | 169,500 | 50 | 104,863 |

The last column is gold banked less gold spent on ranks, as the script prints it. From land 3 it still holds the 15,000 already spent on the Revive, and later the other singles and store items bought, so it is not a wallet. The true spare at the end is 274,363 less 229,750 = 44,613.

### Weapon budgets

Weapon budgets: damage per second at ranks 1 to 5 and evolved, before any upgrade or relic
| Kind | Per target r1 | r2 | r3 | r4 | r5 | Evolved | Typical targets | Crowd DPS r1 | Crowd DPS evolved | Boss DPS r1 | Boss DPS evolved |
|---|---|---|---|---|---|---|---|---|---|---|---|
| single | 14.0 | 18.9 | 24.5 | 30.8 | 37.8 | 63.0 | 1.2 | 17 | 98 | 14.0 | 63 |
| line | 9.0 | 12.2 | 15.8 | 19.8 | 24.3 | 40.5 | 2.5 | 22 | 132 | 9.0 | 40 |
| sweep | 9.0 | 12.2 | 15.8 | 19.8 | 24.3 | 40.5 | 3.0 | 27 | 158 | 8.1 | 36 |
| burst | 6.0 | 8.1 | 10.5 | 13.2 | 16.2 | 27.0 | 4.5 | 27 | 158 | 4.8 | 22 |
| orbit | 5.0 | 6.8 | 8.8 | 11.0 | 13.5 | 22.5 | 4.0 | 20 | 117 | 3.0 | 14 |
| field | 3.0 | 4.1 | 5.2 | 6.6 | 8.1 | 13.5 | 7.0 | 21 | 123 | 3.0 | 14 |
| chain | 6.0 | 8.1 | 10.5 | 13.2 | 16.2 | 27.0 | 4.0 | 24 | 140 | 4.2 | 19 |
Full build at minute 10 (6 weapons rank 5 with 2 evolved, 6 relics rank 5), no upgrades: crowd 1,677 DPS, boss 335 DPS
Full build at minute 10 (6 weapons rank 5 with 2 evolved, 6 relics rank 5), all upgrades: crowd 2,835 DPS, boss 480 DPS
Ceiling (all six evolved, all upgrades): crowd 3,960 DPS, boss 633 DPS
Start of a run (Greatsword rank 1, no upgrades, 15 enemies alive): crowd 9.3 DPS, boss 8.3 DPS

### Targets met or not

MEASURED against the targets in section 1, read with the three words of LR93, fixed before the final run. Met: the reading is inside the band. At the edge: the reading is outside, but its 95% interval reaches the band. Not met: the whole interval is outside. Each row says its seed count. The cells table samples six levels; levels and riders it does not sample are UNKNOWN. Where the model prints no spread (fight times, health lost, cards), there is no interval, and a reading outside its band is not met as it reads. Every place at the edge or not met is listed, not tuned (LR93), and carries the setting that moves it. They are gathered in Known limits below. The no-upgrades and all-upgrades targets were read after the expected rider's, and none was tuned for: the settings were tuned for the expected rider only (LR93). In land 8's lord level the all-upgrades rider is the same rider as the expected one (50 ranks and the Revive), so his tighter bands there cannot hold together with the expected rider's (D43).

| Target | Result | Met or not (LR93) |
|---|---|---|
| Level 1 of a land, expected 90% or more | 100% in every land (40 seeds a level); land 1 level 1 99% at 300 seeds | met |
| Land 1 level 1, no upgrades 85% or more | 99% at 300 seeds | met |
| Levels 2 to 4, expected 80 to 100% | 92 to 100% (40 seeds a level) | met |
| Levels 5 to 9, expected 55 to 85%, for the land mean (LR88) | land means in the campaign (40 seeds a level, about 6 to 7 points either way for a mean of five): 86, 88, 82, 74, 69, 65, 65, 61; at 80 seeds (lands 4 to 8, about 5 points either way): 72, 68, 70, 66, 62. Single levels beside them: level 5 runs 75 to 98%, level 9 runs 30 to 80% | lands 3 to 8 met; lands 1 and 2 at the edge (86 and 88; their intervals reach 85); lever `level_hp_step` or the land's row in the per-land factors. Level 9 of lands 6 to 8 (30, 55 and 45% in the campaign; 59, 48 and 38% at 80 seeds) is a play-test item (LR88) |
| Lord, expected, first attempt 25 to 50% (Revive owned from land 4) | 600 seeds (about 4 points either way): 44.7, 46.0, 44.3, 42.8, 52.2, 51.7, 48.0, 45.8%; 32 to 48% in the campaign (40 seeds, about 15 points either way) | lands 1 to 4, 7 and 8 met; lands 5 and 6 at the edge (intervals 48.2 to 56.2 and 47.7 to 55.7); no lord is not met, so no lord setting changed (LR93); lever `lord_hp_land_mult` |
| Lord, a rider who skips the Revive (reported only: LR87 withdraws the second half of LR47) | 600 seeds: land 4 27.8%; land 5 28.2%; lands 6 to 8 23.8, 19.7, 20.8% | reported, no target (D33) |
| Attempts at a lord, 1.8 to 4 | 1.9 to 2.6 (campaign, 40 seeds an attempt) | met |
| Lord, no upgrades | 150 seeds: land 1 5%; land 2 2%; land 3 1%; later lands 0% | met |
| Lord, all upgrades (D43) | 150 seeds (about 8 points either way): lands 1 to 4: 87 to 100%; lands 5 to 8: 81, 70, 51, 46%, against the expected rider's 52.2, 51.7, 48.0, 45.8% at 600 seeds | met under D43 |
| Cards per 10 minute clear 24 to 32 (expected) | 27 to 34 (300 seeds a cell, median) | land 8 level 1 (34) not met as it reads; lever `xp_step` or `xp_curve`; the rest met |
| Chests 6 or 7 | 6 and 7 | met |
| First chest of the first run, about two minutes (LR88, D45) | median 2:06 (1:49 to 2:47), by 2:00 in 32% of runs (200 seeds) | met |
| First card, 8 to 17 s (LR88, D5) | 11 s in every run (200 seeds, `xp_first` 8) | met |
| First evolution, median 4:00 to 7:00 | 5.0 to 6.5 min in 10 minute levels; 7.9 to 8.1 min in lord levels (53% of the clock) | met |
| Middle boss 30 to 70 s (expected) | 28 to 69 s (300 seeds a cell, median) | land 8 level 1 (28 s, 2 s under) not met as it reads (no spread printed); lever `hp_boss` or `boss_slot_mult`; the rest met |
| Last boss 25 to 60 s (expected) | 35 and 37 s in three-boss levels; 28 and 25 s in two-boss levels (land 1 and land 8 level 1) with `last_boss_hp_mult_l12` 1.35 (LR88) | met |
| Last boss 15 to 45 s (all upgrades) | 15 to 28 s | met |
| Lord kill time, each land's target within 15 s | 600 seeds, median: 126 to 185 s against 130 to 180 s; the furthest are land 2 (145 against 135) and land 5 (154 against 145) | met |
| Full build inside a 10 minute level never | median 35 to 43 rank points of 60 for clearing runs in the sampled 10 minute cells (300 seeds a cell) | met as a median; how often a single run fills the build is UNKNOWN (no maximum is printed) |
| Health lost per minute, expected 15 to 30% | 15.5 to 23.9% in most cells (300 seeds a cell); land 4 level 5 32.1%, land 8 lord level 39.3% | land 4 level 5 not met as it reads, lever `wave_dmg_land_mult`; land 8 lord level not met as it reads, lever `lord_wave_dmg_land_mult` or `lord_hit_land_mult`; the rest met |
| Worst minute, expected 50 to 100% | 75.4 to 83.0% in the other cells; land 1 level 1 40.0%, land 1 level 5 49.0%, land 8 level 1 48.7%; land 8 lord level 147.6% (it is caught by the Revive) | land 1 levels 1 and 5 and land 8 level 1 not met as they read (under, easier), levers `level_dmg_step` (land 1, whose per-land row is 1) and `wave_dmg_land_mult` (land 8); land 8 lord level met by section 1's line that lord levels may go over 100%, and kept in Known limits as a named play-test item because it is the highest in the file (lever `lord_hit_land_mult`); the rest met |
| No-upgrades rider, clear rates (land 1 level 1 85% or more; land 1 levels 5 to 9 30 to 70%; later lands near 0) | 300 seeds a cell: land 1 level 1 99%; land 1 level 5 53%; land 4 level 5 and land 8 level 1 0% | met |
| No-upgrades rider, health lost 25 to 40% a minute | 300 seeds a cell: land 1 level 1 15.5%; land 8 lord level 42.9%; the other cells 27.8 to 39.2% | land 1 level 1 not met as it reads (under, easier), levers the base damage classes `graze`, `hit`, `heavy`, `crushing` (they move every level); land 8 lord level not met as it reads (over), lever `lord_wave_dmg_land_mult` (land 8); the rest met |
| No-upgrades rider, worst minute 60 to 90% | land 1 level 1 40.0%; the other cells 61.2 to 85.0% | land 1 level 1 not met as it reads (under, easier), levers the base damage classes; the rest met |
| All-upgrades rider, clear rate 95% or more on levels 1 to 9; first evolution 4:00 to 6:00; chests 6 or 7 | 100% in the four sampled 10 minute cells; first evolution 5.0 to 5.3 min; 6 and 7 chests | met |
| All-upgrades rider, health lost 5 to 30% a minute | land 1 level 1 4.6%; land 8 lord level 39.3%; the other cells 7.7 to 19.5% | land 1 level 1 not met as it reads (under), levers the base damage classes; land 8 lord level not met as it reads (over), levers `lord_wave_dmg_land_mult` and `lord_hit_land_mult` (land 8); the rest met |
| All-upgrades rider, worst minute under 90% | land 8 lord level 147.6%; the other cells 14.0 to 56.0% | land 8 lord level not met as it reads, lever `lord_hit_land_mult` (land 8); the rest met |
| All-upgrades rider, cards 28 to 34 a 10 minute clear | land 1 level 1 34; land 1 level 5 35; land 4 level 5 35; land 8 level 1 34 | land 1 level 5 and land 4 level 5 not met as they read (over), lever `xp_step` or `xp_curve`; the rest met |
| All-upgrades rider, middle boss 20 to 60 s | 17 s (land 1 level 1); 23 to 41 s in the other sampled levels; 69 and 56 s in land 8's lord level | land 1 level 1 (17 s) not met as it reads, lever `hp_boss` or `boss_slot_mult`; land 8 lord level's first middle boss (69 s) not met as it reads, lever `hp_boss` or `strong_boss_mult`; the rest met |
| All-upgrades rider, lord kill 70 to 160 s | 300 seed cells: land 1 91 s; land 8 181 s | land 8 not met as it reads, lever `lord_hp_land_mult` (land 8); land 1 met |
| Helper heal (LR89) | the cap, 24 a minute, is the rule (MEASURED as arithmetic); pooled comparison: smallest ratio 1.19 (80 seeds) | the cap holds by rule; pooled met; per caller UNKNOWN, a play-test item (lever: lower the two caps) |

### Known limits

What the final run left at the edge or not met (LR93). Each is listed, not tuned, with the setting that moves it, for the play tests. A model is not play: what only real play can tell is UNKNOWN.

- Lords of lands 5 and 6, expected rider: 52.2 and 51.7% at 600 seeds, at the edge of 25 to 50%. Lever: `lord_hp_land_mult` (lands 5 and 6).
- Levels 5 to 9 land means of lands 1 and 2: 86 and 88% at 40 seeds a level, at the edge of 55 to 85%. Lever: `level_hp_step`, or the land's row in the per-land factors.
- Land 8 level 1 middle boss: 28 s against the 30 s floor, not met as it reads. Lever: `hp_boss` or `boss_slot_mult`.
- Land 8 level 1 cards: 34 against 24 to 32, not met as it reads. Lever: `xp_step` or `xp_curve`.
- Land 4 level 5 health lost: 32.1% a minute against 15 to 30%, not met as it reads. Lever: `wave_dmg_land_mult` (land 4).
- Land 8 lord level, expected rider: 39.3% health lost a minute against 15 to 30%, not met as it reads. Levers: `lord_wave_dmg_land_mult` and `lord_hit_land_mult` (land 8).
- Land 8 lord level, expected rider: a worst minute of 147.6%. Section 1 lets lord levels go over 100%, so it is not a miss by that line; it is a named play-test item because it is the highest in the file. Lever: `lord_hit_land_mult` (land 8).
- Worst minute under 50% (easier than the band) in land 1 levels 1 and 5 and land 8 level 1: 40.0, 49.0 and 48.7%. Levers: `level_dmg_step` for land 1 (its per-land rows are 1) and `wave_dmg_land_mult` for land 8.
- No-upgrades rider, land 1 level 1: 15.5% health lost a minute against 25 to 40%, and a worst minute of 40.0% against 60 to 90%, not met as they read (easier). Levers: the base damage classes `graze`, `hit`, `heavy`, `crushing`, which move every level.
- No-upgrades rider, land 8 lord level: 42.9% health lost a minute against 25 to 40%, not met as it reads. Lever: `lord_wave_dmg_land_mult` (land 8).
- All-upgrades rider, land 1 level 1: 4.6% health lost a minute against 5 to 30%, and the middle boss in 17 s against 20 to 60 s, not met as they read. Levers: the base damage classes; `hp_boss` or `boss_slot_mult`.
- All-upgrades rider, land 1 level 5 and land 4 level 5: 35 cards against 28 to 34, not met as they read. Lever: `xp_step` or `xp_curve`.
- All-upgrades rider, land 8 lord level (the same rider as the expected one there): 39.3% health lost a minute against 5 to 30%, a worst minute of 147.6% against under 90%, the lord in 181 s against 70 to 160 s and the first middle boss in 69 s against 20 to 60 s, not met as they read. Levers: `lord_wave_dmg_land_mult`, `lord_hit_land_mult`, `lord_hp_land_mult` (land 8); `hp_boss` or `strong_boss_mult`.
- Level 9 of lands 6 to 8: a play-test item (LR88).
- Helper heal per caller: UNKNOWN, a play-test item (LR89). Lever: the two helper heal caps.

What I tried for the level 5 to 9 spread, MEASURED at 30 seeds a cell (not adopted): a flatter step inside a land (`level_hp_step` 0.06 or 0.065 with `level_dmg_step` 0.02) narrows level 5 to level 9 to about 10 points, but lifts every land by 10 to 20 points and lords to 53 to 80%, so it needs a full retune of the per-land rows before it could be used. LR88 rules that the band is for the land mean, with single levels reported beside it, so this pass is not needed.

Kills: the HUD's kill count (LR10) should use the kills table above. About 4,192 to 5,464 kills in a 10 minute level, 5,844 to 7,505 in a lord level, at a clear.

To run it again: `cd game-plan/model && python3 balance_model.py > balance_model_output.txt` (standard library only, about 4 minutes 30 seconds, the same numbers every time because the seeds are fixed).

## 11. Every setting

The model uses the same names in capitals (for example `hp_fodder` is `HP_FODDER`). Settings marked (not modelled) are rules for the build that the model does not simulate.

| Setting | Start value | What it changes |
|---|---|---|
| `level_length_s` | 600 | Length of levels 1 to 9. |
| `lord_level_length_s` | 900 | Length of level 10. |
| `boss_times_s` | 300, 600 (levels 1 and 2); 210, 420, 600 (levels 3 to 9); 300, 600, lord 900 (level 10) | When bosses come. |
| `elite_times_s` | 90, 180, 375, 450, 525 (two-boss); 90, 165, 300, 375, 510 (three-boss); 120, 240, 450, 720, 810 (level 10) | When elites come. |
| `elite_clear_before_boss_s`, `elite_clear_after_boss_s` | 30, 15 | No elite scheduled this close to a boss. |
| `knight_health` | 100 | Starting maximum health. |
| `knight_ride_speed_L_s` | 4.0 | Riding speed; all class speeds are shares of it. |
| `speed_slow`, `speed_walk`, `speed_run`, `speed_sprint` | 0.45, 0.60, 0.80, 1.10 | Enemy speeds as shares of riding speed. |
| `pickup_reach_L` | 1.5 | Gem and gold pickup distance. |
| `safety_after_hit_s` | 0.50 | Safety after a hit: time the knight cannot be hurt after a hit, rider-wide. |
| `contact_damage_interval_s` | 0.50 | Contact damage interval. |
| `knight_regen_per_s` | 0 | Healing over time at no upgrades. |
| `graze`, `hit`, `heavy`, `crushing` | 5, 10, 20, 35 | Damage classes in land 1 level 1. |
| `armour_floor_share` | 0.50 | Least share of a hit that armour lets through. |
| `crushing_cap_share` | 0.60 | Most of the knight's maximum health one hit can take (not modelled). |
| `hp_fodder`, `hp_light`, `hp_medium`, `hp_heavy` | 8, 20, 45, 110 | Regular health classes. |
| `hp_elite` | 650 | Elite health class. |
| `hp_boss` | 2,200 | Boss health class (first boss of a level). |
| `boss_slot_mult` | 1.0, 1.5, 2.1 | First, second and last boss of a level. |
| `last_boss_hp_mult_l12` | 1.35 | Extra health of the last boss of levels 1 and 2 (the two-boss levels), on top of its x1.5: 2,200 x 1.5 x 1.35 = 4,455 before land scaling. Raised from 1.0 until the expected rider's kill takes 25 s or more (LR88): MEASURED 28 s on land 1 level 1 and 25 s on land 8 level 1. |
| `strong_boss_mult` | 1.25 | Stronger boss form from level 5. |
| `hp_lord` | 20,000 | Lord health class. |
| `boss_scaling_share` | 0.60 | Share of level and land health growth that bosses, giants and lords take. |
| `xp_fodder`, `xp_light`, `xp_medium`, `xp_heavy`, `xp_elite` | 1, 2, 4, 8, 30 | Experience per kill. |
| `boss_payout_levels`, `last_boss_payout_levels`, `lord_payout_levels` | 1.5, 1.0, 1.0 | A fight's one payment, in the rider's current level-ups (LR1). Helpers pay nothing. |
| `skip_xp_share` | 0.10 | Skip pays this share of the experience that the level which earned the shown hand cost (the exact-rules file's C5 wording). Replaces `skip_experience`. |
| `experience_curve`: `xp_first`, `xp_step`, `xp_curve` | 8, 10, 0.6 | Experience curve; `xp_first` 8 puts the first card at 11 s, inside the 8 to 17 s target (LR88). |
| `gem_tier_breaks` | 2, 9 | Blue up to 2, green up to 9, red above (not modelled). |
| `gem_edge_px`, `gem_edge_rgb` | 3, #141018 | The gem's dark outer edge in upright-phone device px, and its colour; the edge ring reaches 3:1 against every land floor (art only, not modelled). |
| `gem_merge_over` | 400 | The gem merge count: gems on the ground before new ones merge into one red gem (not modelled). |
| `hp_clock_growth` | 0.70 | How much tougher enemies are at the end of the clock than at its start. |
| `level_hp_step`, `land_hp_step` | 0.09, 0.15 | Enemy health growth per level and per land. |
| `level_dmg_step`, `land_dmg_step` | 0.03, 0.07 | Enemy damage growth per level and per land. |
| `level_count_step`, `land_count_step` | 0.02, 0.03 | Enemy number growth per level and per land. |
| `tier2_hp`, `tier2_dmg`, `tier2_xp`, `tier2_from_level` | one health class up per behaviour card (model stand-in 1.6), 1.25, 1.5, 6 | Tougher tier (not modelled separately; inside the level step). |
| `elite_version_hp_by_class` | 0.7, 0.7, 1.0, 1.3 | Elite version health as share of `hp_elite`, by Fodder, Light, Medium, Heavy base. |
| `giant_hp_share` | 0.8 | Giant health as a share of the boss class. Its damage classes are its card's; its experience comes through the shared boss payout (the model's 60 XP is model-only). |
| `alive_min_start`, `alive_min_end`, `lord_alive_min_end` | 15, 130, 140 | Director's minimum alive. |
| `flow_start_per_min`, `flow_end_per_min`, `lord_flow_end_per_min` | 40, 200, 210 | Director's added flow. |
| `topup_share_per_s` | 0.25 | Share of a shortfall refilled each second. |
| `reach_share_per_s` | 0.20 | Model only: share of alive enemies that reach the rider's weapons each second. |
| `pre_boss_ramp_s`, `pre_boss_ramp` | 45, 1.2 | Rise before a boss. |
| `post_boss_dip_s`, `post_boss_dip` | 30, 0.6 | Breath after a boss. |
| `cap_phone`, `cap_ipad`, `cap_computer` | 150, 220, 300 | On-screen caps. |
| `cap_event_phone`, `cap_event_ipad`, `cap_event_computer` | 220, 300, 450 | Caps during events. |
| `cap_toughness_convert` | on | Budget stopped by a cap becomes health on alive enemies (not modelled; the model uses the computer cap). |
| `spawn_ahead_share`, `spawn_ahead_arc_deg` | 0.5, 120 | Share of spawns ahead of the knight's travel (not modelled). |
| Camera, spawn margin, far recycle | `game-plan/BALANCE-feel.md` | Owner the feel file (LR71); not set here and not modelled. |
| `ev_stampede_first_s`, `ev_stampede_every_s`, `ev_stampede_warn_s`, `ev_stampede_size` | 120, 90, 1.5, 12 to 20 | Stampede lane (not modelled). |
| `ev_ring_first_s`, `ev_ring_every_s`, `ev_ring_warn_s`, `ev_ring_gap_L`, `ev_ring_size` | 240, 150, 2.0, 2, 30 to 48 | Ring or wall (not modelled). |
| `ev_ambush_first_s`, `ev_ambush_every_s`, `ev_ambush_warn_s`, `ev_ambush_size` | 300, 120, 1.0, 6 to 10 | Ambush (not modelled). |
| `ev_gold_runner_times_s` | 135, 480 (10 minute); 180, 510, 675 (15 minute) | Gold runner times. |
| `gold_runner_escape_s` | 20 | Time to catch a gold runner. |
| `loot_catch_share` | 0.7 | Model only: share of gold runners caught. |
| `ev_min_gap_s`, `ev_boss_clear_s` | 20, 20 | Spacing of events from each other and from a boss warning. |
| `contact_rate`, `crowd_ref` | 0.0016, 180 | Model only: touch attempts per alive enemy per second, rising with crowding. |
| `special_rate` | 0.0030 | Model only: attacks with a tell per special enemy per second. A regular's close strike or shot has no ground mark and its wind-up is the warning, with the same tell length, so the rate does not move and the model needs no new run (LR467 (2), LR467 (3)). |
| `boss_attack_every_s`, `lord_attack_every_s`, `lord_attack_every_s_land8` | 3.0, 3.2, 2.85 | Model only: how often a boss or lord attack can land; lords quicken in even steps from land 1 to land 8 (LR40). |
| `dodge_contact`, `dodge_tell`, `dodge_boss`, `dodge_lord` | 0.80, 0.85, 0.86, 0.88 | Model only: the test rider's skill. |
| `food_every_s`, `food_heal` | 70, 30 | Food pickups. |
| `weapon_rank_mult` | 1.00, 1.35, 1.75, 2.20, 2.70 | Weapon ranks 1 to 5. |
| `weapon_evolved_mult`, `weapon_evolved_targets` | 4.5, 1.3 | Evolved weapon. |
| `wk_single`, `wk_line`, `wk_sweep`, `wk_burst`, `wk_orbit`, `wk_field`, `wk_chain` | section 3 table | Weapon kind budgets: per target DPS, targets, boss share. |
| `density_per_enemy` | 0.05 | Model only: targets in reach per alive enemy. |
| `crowd_eff`, `boss_eff`, `elite_eff` | 0.70, 0.80, 0.55 | Model only: share of a build's damage that lands. |
| `mutation_stage_share` | 0.03, 0.06, 0.10 | Mutation strength by stage, as shares of the build's damage D (`BALANCE-build.md`); shown lines scaled together at the cap (LR56). Mirror: the owner is `BALANCE-build.md` (LR56), and the value matches it. |
| `mutation_damage_cap` | 0.25 | All mutation damage together, share of the build's damage; each shown line times min(1, 0.25 / sum of shown shares). Replaces `mutation_strength_cap`. Mirror: the owner is `BALANCE-build.md` (LR56), and the value matches it. |
| `mutation_heal_cap_per_s` | 0.25 | All mutation healing, health a second, a rolling one-second sum (LR48). This file owns it (D39, LR48); `BALANCE-build.md` lists the same value. |
| `mutation_cc_cap` | 0.30, 0.75, 0.75 | Owner `BALANCE-build.md`: slow share, push in L per rolling 1.0 s, longest hard Freeze in s (not modelled). Mirror: the owner is `BALANCE-build.md` (LR56), and the value matches it. |
| `kill_heal_cap_per_s` | 0.15 | Healing from weapons that act on a kill, helpers included, health a second, a rolling one-second sum (LR48). This file owns it (D39, LR48); `BALANCE-build.md` lists the same value. |
| `relic_whetstone`, `relic_hourglass`, `relic_grimoire`, `relic_barding`, `relic_trolls_heart`, `relic_lodestone`, `relic_scholars_crown` | +8% damage, +6% rate, +8% area, +1 armour, +10% health and +0.1/s, +20% reach, +5% experience | Relic worth per rank (section 3). The model's names are `RELIC_DAMAGE`, `RELIC_HASTE`, `RELIC_AREA`, `RELIC_ARMOUR`, `RELIC_HEALTH` with `RELIC_MEND`, `RELIC_MAGNET` (0.03 more gems a rank, an approximation), `RELIC_GROWTH`. Mirror: the owner is `BALANCE-build.md` (its relic table, rank 1 shown), and the value matches it. |
| `relic_gilded_spurs`, `relic_quiver`, `relic_reliquary`, `relic_fletching`, `relic_gamblers_bones` | +2.5% riding speed (at most 4.8 L/s); +1, +1, +2, +2, +3 extras at `quiver_extra_hit_share` 50%, 55%, 55%, 60%, 60% of the primary's hit; +10% zone and trap life; +12% projectile speed and +1 pierce at ranks 1, 3, 5; +2 points crit | Relic worth per rank, not modelled (section 3). Mirror: the owner is `BALANCE-build.md` (its relic table, rank 1 shown), and the value matches it. |
| `gamblers_bones_chest_shift` | per rank, 3 points from 1 item to 3 items and 1 point to 5 items (rank 5: 60/32/8) | Gambler's Bones on an ordinary chest and a later middle boss's chest; never a Runner's (not modelled). Mirror: the owner is `BALANCE-build.md` (its Bones table), and the value matches it. |
| `chest_odds` | 1: 80%, 3: 17%, 5: 3% | Items per chest. This file owns it; `BALANCE-build.md` lists the same base row (Bones rank 0). |
| Pickup drops, summary | food about every 70 s, a prop every 25 s, 1 in 50 regulars a coin | A plain summary of `food_every_s`, `breakable_every_s` and `gold_carrier_share` (rows above). The name `drop_chances` belongs to `BALANCE-build.md`, where it is the tactical item chances; this file does not set it. |
| `card_weights` | owned weapon rank 3, new weapon 2 (first two hands 3), recipe relic 2, other relic 1 | How likely each kind of card is in a hand. |
| `boss_freeze_resistance` | 0.5 | Owner `BALANCE-build.md` (LR67): the one push, root and Freeze table by class and pose. Giants, bosses and lords are Frozen only while they walk, rest or recover, for half the time; elites take Chill and Freeze for half the time. Mirror: the owner is `BALANCE-build.md`, and the value matches it. |
| `slot_counts` | 6 weapons, 6 relics | Slots. |
| `boss_chest_odds_from_level5` | 1: 60%, 3: 30%, 5: 10% | A middle boss's chest from level 5 (the bosses file's ask; not modelled). This file owns it; `BALANCE-build.md` lists the same base row (Bones rank 0). |
| `coin`, `pouch`, `purse` | 1, 10, 50 | Gold pickups, land 1. |
| `gold_carrier_share` | 0.02 | Share of regulars that carry a coin. |
| `breakable_every_s`, `breakable_avg_gold` | 25, 3 | Breakable props. |
| `boss_gold_pile` | 40 | Gold a boss or lord drops at death, land 1. |
| `chest_gold` | 60, 150, 250 | Gold in a chest of 1, 3, 5. |
| `quarter_bonus` | 25 | Paid for each mark of `quarter_bonus_marks` reached on the wave clock. |
| `quarter_bonus_marks` | a quarter, a half and three quarters of the level's length: 2:30, 5:00, 7:30 (10 minute levels); 3:45, 7:30, 11:15 (lord levels) | Wave clock marks, not real time and not stopped boss time (the exact rules' G3). A clear also pays the three it has passed. |
| `clear_bonus`, `first_clear_bonus` | 150, 200 | Clear and first-clear bonus. |
| `lord_clear_bonus`, `lord_first_clear_bonus` | 300, 400 | The same for a lord. |
| `gold_kept_on_death`, `defeat_floor` | 0.75, 10 | Gold kept on defeat or on leaving a run. |
| `war_chest_gold` | 300 | Extra gold in a caught Runner boss's war chest, land 1. |
| `full_build_heal`, `full_build_gold` | 0.10, 25 | The card offered when everything is at rank 5 (25 gold times the land factor). |
| `land_gold_step` | 0.25 | Gold factor per land. |
| `up_damage`, `up_health`, `up_armour`, `up_healing`, `up_attack_speed`, `up_area`, `up_mount_speed`, `up_pickup`, `up_xp`, `up_gold` | 0.08, 0.10, 0.6, 0.1, 0.03, 0.05, 0.03, 0.10, 0.04, 0.06 | Worth of each permanent rank. |
| `up_price_base_<kind>` | 1,400, 1,200, 1,400, 1,100, 1,400, 1,200, 900, 800, 1,000, 900 | Base price, same order. |
| `price_per_rank` | base x weight of the rank; weights 0.2, 2.0, 3.0, 4.2, 5.6 (they add up to 15, as base x rank did) | Rank price (LR58, D46). Rank 1: pickup 160, gold 180, mount speed 180, experience 200, healing 220, area 240, health 240, armour 280, attack speed 280, damage 280. |
| `test_upgrade_set` | off, quarter (13 ranks), half (25 ranks), full (50) | Test switch for play tests (the systems part's). |
| `single_revive`, `single_extra_reroll`, `single_chest_redraw` | 15,000, 6,000, 6,000 | Single purchases, each bought once and kept for good (LR21). The expected rider buys the Revive when the gold it does not put into ranks reaches 15,000. |
| `revive_health`, `revive_safety_s` | 0.50, 2.0 | Health and safety time after a revive. |
| `lord_land_step` | 0.0 | Extra lord health per land on top of the shared scaling; off, kept as a lever (section 10). |
| `upgrade_spend_share` | 0.75 | Model only: the expected rider's spending. |
| `price_starter_weapon` | 200 | Knight's Lance, Spiked Flail, Longbow. |
| `price_found_weapon_base`, `price_found_weapon_step` | 400, 150 | Price = base + step x (land of the reveal - 1), for any reveal schedule (`reveal_lands` in the model). |
| `price_armour_sets` | 600 to 1,500 by 100, last three 1,500 | 12 gold sets. |
| `price_dye`, `price_finish_dye` | 250, 400 | Dyes. |
| `price_banner`, `price_card_frame`, `price_horse_cloth` | 200, 400, 300 | Other looks; five cloths are sold, the first is stock. |
| `open_bonus_boss`, `open_bonus_giant`, `open_bonus_lord` | 0.50, 0.50, 0.50 | Extra damage an open boss, giant or lord takes, as a share (0.50 = x1.5) (LR44). Set to 0 for no bonus. Replaces `boss_open_damage_rule` and `lord_open_damage_rule`. |
| `open_time_share_boss`, `open_time_share_lord` | 0.18; 0.133, 0.110, 0.109, 0.088, 0.089, 0.078, 0.087, 0.074 by land | Model only: share of a fight the boss or lord is open. The lord shares are the lords file's averages over its three phases; the boss share is a model assumption (UNKNOWN until the bosses file reports it). |
| `bombardier.self_blast_share` | 0.06 | Share of its health a Bombardier loses to its own blast (not modelled). |
| `warlord.banner_guard_share` | 0.35 | Damage guards near the Warlord's banner do not take (not modelled). |
| `warlord.muster.gap_offset_L` | 2.5 | Bosses file: how far along the Muster Line's row the centre of its gap lies from the rider's ground point at lock; 0 gives the card as it stood (LR471 (5)). Not modelled. Mirror: the owner is `ENEMIES-bosses.md`, and the value matches it. |
| `boss_kill_proc_every_share`, `boss_crowd_count` | 0.04, 5 | The bosses file's other two D14 rules, as numbers (not modelled). A chain or bounce weapon on a lone target follows each weapon's `lone_return_total_share` in `BALANCE-weapons.md` (LR78); `boss_chain_rehit_share` is removed. |
| `lord_hit_grace_s` | 0.75 | The lords file's own hit grace. Mirror: the owner is `ENEMIES-lords.md`, and the value matches it. |
| `lord_phases` | 3 | Lord phases (LR41); the gates are the lords file's `lord_three_phase_gate_first_share` and `lord_three_phase_gate_second_share`. |
| `lord_kill_target_s` | 130, 135, 130, 155, 145, 160, 150, 180 by land | The lords file's kill targets, from the entrance; the model calibrates lord health to them. |
| `lord_hp_land_mult` | 1.096, 1.108, 1.000, 1.068, 1.102, 1.142, 1.023, 1.191 by land | Lord health per land on top of the shared scaling (D44). Land 1 raised from 0.961 with LR58's cheaper first ranks, which bring 13 ranks to its lord instead of 8. |
| `lord_no_damage_s` | 7 | Model only: the 3 s entrance and two 2 s phase breaks, counted in the kill time. |
| `land_rule_damage_share` | 0, 0.03, 0.06, 0.03, 0.06, 0.06, 0.03, 0.04 by land; half on levels 1 to 3 | Wave damage the land's rule adds (section 5, D36). |
| `wave_dmg_land_mult`, `crowd_land_mult`, `boss_hit_land_mult` | lands 4 to 8: 1.15, 1.18, 1.18, 1.20, 1.18; 1.08, 1.09, 1.09, 1.10, 1.09; 1.50, 1.55, 1.55, 1.60, 1.50 (lands 1 to 3: 1) | Revive-era factors, levels 1 to 9 (section 5, D35). |
| `lord_wave_dmg_land_mult`, `lord_crowd_land_mult`, `lord_hit_land_mult` | lands 4 to 8: 1.05, 1.06, 1.08, 1.08, 1.08; 1.00 each; 1.30, 1.22, 1.17, 1.30, 1.04 (lands 1 to 3: 1, except `lord_hit_land_mult` 1.08 in land 1, LR58) | Revive-era factors, lord level (section 5, D35). |
| `skip_revive_gold` | 15,000 | Model only: the gold the no-Revive rider puts into ranks instead; that rider is reported only (LR87 withdraws the second half of LR47). |
| `rank_cap` | 5 | Highest rank of a weapon or relic in a run. |
| `hand_size` | 3 | Cards in a hand (LR24 fills short hands with the heal and gold cards). |
| `early_new_weapon_hands` | 2 | The first hands that weigh new weapons up (`card_weights`). |
| `starting_rerolls`, `extra_reroll_charges` | 1, 1 | Rerolls every run has; one more with the Extra Reroll single. |
| `starting_holds`, `starting_banishes` | 1, 1 | Holds and Banishes every run has (LR38 for Banish). |
| `chest_redraw_charges` | 1 | Redraws a run has with the Chest redraw single (LR21 revised). |
| `revive_charges` | 1 | Revives a run has with the Revive single. |
| `revive_boss_rest_s` | 2.0 | A boss or lord rests harmlessly this long after a revive. The one name for both files (the bosses file called it `boss_revive_rest_s`). Mirror: the owner is `ENEMIES-bosses.md`, and the value matches it. |
| `revive_push_radius_l`, `revive_push_distance_l` | 3.0, 2.0 | Enemies inside this radius are pushed this far on a revive. |
| `run_checkpoint_s` | 10 | How often a run saves (LR27). |
| `card_input_delay_s` | 0.35 | A hand ignores taps this long after it opens. Mirror: the owner is `BALANCE-feel.md` (LR91), and the value matches it. |
| `first_chest_rank_count` | 3 | The first chest opened in the player's first run ever gives this many items instead of its roll (the exact rules' D2); later runs and later chests roll as usual. |
| `chest_overflow_gold` | 25 | Gold for each chest item with no legal rank, times the land factor. |
| `boss_warning_s` | 3.0 | The bosses file's warning before a boss; listed here so the screens have one source. Mirror: the owner is `ENEMIES-bosses.md`, and the value matches it. |
| `elite_resume_delay_s` | 0.50 | The behaviours file's delay before a held-back elite enters after a fight. Mirror: the owner is `ENEMIES-elites.md`, and the value matches it. |
| `overlay_safety_s` | 0.4 | After a hand or a chest closes and play starts again, the knight cannot be hurt this long; not after Pause (LR60). |
| `victory_settle_s` | 1.2 | The fly-in of the last gems and coins before Victory shows (the exact rules' F4). |
| `export_code_format` | `DK1.<payload>.<check>` | Not a number: the exact rules' H8 owns it (base64url UTF-8 JSON without padding, CRC32C check); listed so every file has one name. Mirror: the owner is `GAME-PLAN-settings.md` and the exact rules' H8, and the value matches it. |
| `show_mount_health_bar` | on | The thin health bar under the mount, on by default, with a switch (LR10). Mirror: the owner is `GAME-PLAN-settings.md`, and the value matches it. |
| `mark_state` | `live` or `preview` | Not a number: the painter's name for how a danger mark is drawn. A preview is the later mark's outline alone, at the footprint it will have when live, drawn in separate dashes, with no wash, no solid edge and no front; a mark shown only as a preview does not close floor on an earlier beat (LR471 (2)). Listed so every file has one name (LR471 (14) point 4). Mirror: the owner is `GAME-PLAN-settings.md` (Danger marks in colour), and the value matches it. |
| Keeper of the Bestiary (roster count, no setting key) | 176 body IDs | Not a setting: the catalogue derives the count from the roster (80 regulars, 16 named elites, 24 giants, 48 bosses, 8 lords; LR65). Mirror: the owner is `GAME-PLAN-catalogue.md`, and the count matches it. |
| `boss_rest_by_land_s` | 0.80, 0.764, 0.729, 0.693, 0.657, 0.621, 0.586, 0.55 by land | Owner the bosses file (LR64): the rest between a boss's attacks, even steps. The model shortens its boss attack cycle (3.0 s in land 1) by the same amount. Mirror: the owner is `ENEMIES-bosses.md`, and the value matches it. |
| `coin`, `pouch`, `purse` (coin sizes) | 1, 10, 50 | The only coin sizes, times the land factor; there is no 5 gold coin. There is no default Runner spill (LR91): each Runner card sets its own spill with `<runner>.spill.pouches` and `<runner>.spill.coins`, dropped each time the Runner loses a fifth of its health (`runner.spill_every_share`, owned by `ENEMIES-bosses.md`). The cards' values are in the appendix below. A card may change the mix, never `runner.trail_gold_cap` (LR63). The model does not count spilled Runner gold: it pays every boss, a Runner too, the same boss gold pile (`boss_gold_pile` 40 times the land factor), and adds 0 for spill, so the campaign gold totals leave out up to 120 gold times the land factor per Runner fight. |
| `<runner>.unreachable_max_s` | 0 unless the card says | The longest time a Runner can be out of reach in one go; the escape clock stops then (LR63). Each Runner card gives it. Mirror: the owner is `ENEMIES-bosses.md` and each Runner card, and the value matches it. |
| `runner.escape_s` | 30 | Live fight seconds before a Runner leaves (LR32). Mirror: the owner is `ENEMIES-bosses.md`, and the value matches it. |
| `runner.escape_payout_levels` | 0.75 | Gems when a Runner escapes, in level-ups: half a middle boss's 1.5 (LR32). |
| `runner_chest_min` | 3 | Items in a caught Runner's chest at least. Mirror: the owner is `ENEMIES-bosses.md`, and the value matches it. |
| `war_chest_odds` | 3 items 85%, 5 items 15% | A caught Runner's war chest: 3 or 5 items, never 1, plus `war_chest_gold` (LR66). |
| `runner.dread_chest` | 5 | Items in the stronger Runner's chest, always 5 (LR66). Mirror: the owner is `ENEMIES-bosses.md`, and the value matches it. |
| `runner.trail_gold_cap` | 120 | Most gold a Runner fight can spill as coins, times the land factor. |
| `runner.caltrop.spacing_L` | 1.2 | Bosses file: centre to centre between the five Landing rings of the Runner's Caltrop Spill, which touch rim to rim, a line 6.0 L long (LR471 (7) point 3). Not modelled. Mirror: the owner is `ENEMIES-bosses.md`, and the value matches it. |
| `status_bleed_*`, `status_burn_*`, `status_chill_*`, `status_freeze_*`, `status_shock_*`, `status_smite_bonus`, `status_rot_*`, `snare_root_s` | no value here | Owner `BALANCE-build.md` (its status table and LR80): every status time, stack count, slow, bonus and root time is set there and only there (LR81). Per-rank root overrides are `w_snares_root_s` in `BALANCE-weapons.md`. The balance model does not use any of them: status damage sits inside each weapon's DPS budget. |
| Status and crowd control on elites | no value here | Pointer only: how long Chill, Freeze, push and root last on a named elite is the named elite row of the LR67 table in `BALANCE-build.md` (0.50 x duration there, under `boss_freeze_resistance`). This file sets no key of its own for it; the name `elite_cc_share` is retired here (LR81). The model does not use it. |
| `achievement_all_lines_count` | 6 | Lines at stage 3 in one run for All Six Ablaze (D42). This file owns it; `BALANCE-build.md` lists the same value. |
| `achievement_kill_total` | 250,000 | Lifetime true kills for Slayer of Hosts (D42). This file owns it; `BALANCE-build.md` lists the same value. |
| `bridge_width_L`, `courtyard_size_L` | 22.0, 36.0 | Owner `game-plan/BALANCE-feel.md`; mirrored here for the systems file. |
| `touch_stick_deadzone`, `gamepad_deadzone`, comfort defaults | `game-plan/BALANCE-feel.md` | Owner the feel file (and `GAME-PLAN-settings.md` for the switches); no value here. |
| `boss_entry_min_L`, `boss_reach_margin_s`, `boss_arena_slide_keep_inside_L` | 4, 0.3, 2 | Bosses file: entry distance, reach margin, arena slide (not modelled). Mirror: the owner is `ENEMIES-bosses.md`, and the value matches it. |
| `boss_safe_gap_L` | 2.1 | Bosses file: the least width of a way out between two danger marks, measured between the cards' shapes (LR458, LR471 (10)). Not modelled. Mirror: the owner is `ENEMIES-bosses.md`, and the value matches it. |
| `EscapeGap` | 2.1 | The regulars' file's name for the same width, between two damage shapes (LR458, LR471 (10)). Not modelled. Mirror: the owner is `ENEMIES-behaviours.md`, and the value matches it. |
| `way_out_solid_L` | 1.63 | The least width of a way out between a damage shape and a solid (a wall, a pillar, a ring wall, a body that blocks): 1.16 plus one 0.47 L paint outset (LR458, named by LR471 (10)). Not modelled. Mirror: `ENEMIES-bosses.md` and `ENEMIES-behaviours.md` state it, and the value matches them. |
| `way_out_clear_L` | 1.16 | The least width of a way out between two solids, and the floor neither painted nor solid that each of the other widths leaves: wider than the rider's own picture (LR458, LR471 (10)). Not modelled. Mirror: `ENEMIES-bosses.md` and `ENEMIES-behaviours.md` state it, and the value matches them. |
| `boss_tell_pose_every_s`, `boss_tell_pose_min`, `boss_max_still_s`, `boss_leading_edge_L` | 0.35, 3, 0.25, 1 | Bosses file: poses per tell, longest still hold, leading edge (LR39). Mirror: the owner is `ENEMIES-bosses.md`, and the value matches it (`boss_leading_edge_L` is also listed in `BALANCE-feel.md`). |
| `boss_entry_key_s`, `boss_flinch_s` | 0.25, 0.18 | Bosses file: seconds per entry key and the flinch (LR108). Mirror: the owner is `ENEMIES-bosses.md`, and the value matches it. |
| `marksman.wall.fan_deg`, `marksman.wall.slots`, `marksman.wall.gap_L`, `marksman.wall.gap_lines_over`, `marksman.wall.gap_fit_min_range_L` | 120, 12, 2.1, 2, 2.5 | Bosses file: the Marksman's wall. The one gap is at least 2.1 L clear at the rider's distance and lies two lines over from the rider; the two lines beyond it swing outward no farther than the fit for a rider at 2.5 L (LR471 (4)). Mirror: the owner is `ENEMIES-bosses.md`, and the value matches it. |
| `breaker.quake.gap_offset_deg`, `skylord.cross.angle_deg` | 90, 90 | Bosses file. Mirror: the owner is `ENEMIES-bosses.md`, and the value matches it. |
| `warchief.standard_topple_share` | 0.06 | Share of the Skull-Banner Warchief's health the standard must take before it topples. This file owns it; the Keep card reads it from here. Not modelled. |
| `wolfmother.hunt.tell_s`, `breaker.wall_stun_s`, `runner.opening_s`, `skylord.block_life_s` | 0.9, 1.8, 1.5, 6.0 | Boss kit and card settings (not modelled). Mirror: the owners are `ENEMIES-bosses.md` and `boss-cards/LA2-blackwood-weald.md` (the hunt tell), and the values match them. |
| `summoner_raise_count`, `summoner_raise_every_s`, `summoner_live_adds` | 2 (3 where the roster names it), 6, 4 | Summoner's Raise (LR43). |
| `splitter_children` | 2 (3 where the roster names it) | Splitter's children on death (LR43). |
| `rally_speed_classes_up`, `rally_strike_class` | 1, Hit | War Banner's Rally (LR43): one speed class up, the next Graze strike becomes Hit; contact never changes. Radius, targets, cooldown and duration are the behaviours file's card. |

### Appendix: per-boss card settings by land

Each card file in `game-plan/boss-cards/` owns the meaning of its settings; this file mirrors the start values exactly as the cards write them (PROPOSAL), and a card that changes a value wins (LR81). One row per setting, 194 in all, read from the eight current card files (LR51, LR63, LR73). The table is regenerated by script from `game-plan/boss-cards/LA*.md` (R3): 194 land and setting pairs in the cards, 194 rows here. Read with LR471 of Nov 30, 2026: four of the rows are sizes LR471 gave where a card had none (`owl.feather.bank_step_deg`, LR471 (7) point 1; `ferryman.pocket_ring_L`, LR471 (8) point 3; `ettin.chunk.dist_L`, LR471 (8) point 4; `hierarch.post_offset_L`, LR471 (9) point 4), and `boggart.lee_width_L` is 2.1 L (LR471 (9) point 1). The role kit values shared across lands (`runner.escape_s` and the other `runner.*` rows, `bombardier.self_blast_share`, `warlord.banner_guard_share`, `warlord.muster.gap_offset_L` (LR471 (5)), `breaker.wall_stun_s`, `breaker.quake.gap_offset_deg`, `skylord.block_life_s`, `skylord.cross.angle_deg`, `marksman.wall.*`) and `warchief.standard_topple_share` are in the table above, not repeated here.

| Land | Setting | Start value |
|---|---|---|
| 1 Borderland Keep | `ogre.turn_step_deg` | 30 |
| 1 Borderland Keep | `ogre.wrongfoot_turn_deg` | 90 deg |
| 1 Borderland Keep | `ogre.wrongfoot_window_s` | 1.0 s |
| 1 Borderland Keep | `ogre.wrongfoot_open_s` | 1.8 s |
| 1 Borderland Keep | `quarrel.crank_wind_s` | 1.0 s |
| 1 Borderland Keep | `quarrel.jam_open_s` | 1.5 s |
| 1 Borderland Keep | `badger.still_s` | 0.6 s |
| 1 Borderland Keep | `badger.singed_paw_open_s` | 1.5 s |
| 1 Borderland Keep | `gargoyle.block_crash_open_s` | 2.0 s |
| 1 Borderland Keep | `warchief.raise_open_s` | 2.0 s |
| 1 Borderland Keep | `fox.path_preview_s` | 1.5 s |
| 1 Borderland Keep | `fox.headoff_range_L` | 1.5 L |
| 1 Borderland Keep | `fox.unreachable_max_s` | 0 |
| 1 Borderland Keep | `fox.spill.pouches` | 1 |
| 1 Borderland Keep | `fox.spill.coins` | 5 |
| 1 Borderland Keep | `fox.headoff.coins` | 5 |
| 1 Borderland Keep | `fox.cart_thump.coins` | 5 |
| 2 Blackwood Weald | `sentinel.graft.seam_L` | 1.6 L |
| 2 Blackwood Weald | `sentinel.graft.tell_s` | 1.4 s |
| 2 Blackwood Weald | `sentinel.graft.reach_L` | 1.5 L |
| 2 Blackwood Weald | `sentinel.graft.open_s` | 1.8 s |
| 2 Blackwood Weald | `huntmistress.stake_count` | 2 |
| 2 Blackwood Weald | `huntmistress.stake_diameter_L` | 0.35 L |
| 2 Blackwood Weald | `huntmistress.stake_life_s` | 4.0 s |
| 2 Blackwood Weald | `huntmistress.stake_open_s` | 1.4 s |
| 2 Blackwood Weald | `sporemother.cloud_life_s` | 3.0 s |
| 2 Blackwood Weald | `sporemother.backdraft_open_s` | 1.8 s |
| 2 Blackwood Weald | `owl.drop.obstacle_length_L` | 2.0 |
| 2 Blackwood Weald | `owl.feather.tell_s` | 0.9 s |
| 2 Blackwood Weald | `owl.feather.count` | 6 |
| 2 Blackwood Weald | `owl.feather.width_L` | 0.25 L |
| 2 Blackwood Weald | `owl.feather.travel_s` | 0.3 s |
| 2 Blackwood Weald | `owl.feather.counter_s` | 0.60 s |
| 2 Blackwood Weald | `owl.feather.open_s` | 1.6 s |
| 2 Blackwood Weald | `owl.feather.bank_step_deg` | 23 |
| 2 Blackwood Weald | `wolfmother.hunt.tell_s` | 0.9 s |
| 2 Blackwood Weald | `wolfmother.hunt.max_wolves` | 2 |
| 2 Blackwood Weald | `wolfmother.hunt.open_s` | 1.6 s |
| 2 Blackwood Weald | `hart.bramble.life_s` | 6.0 s |
| 2 Blackwood Weald | `hart.cutoff.range_L` | 2.0 L |
| 2 Blackwood Weald | `hart.cutoff.open_s` | 1.5 s |
| 2 Blackwood Weald | `hart.spill.pouches` | 0 |
| 2 Blackwood Weald | `hart.spill.coins` | 15 |
| 3 Blighted Mire | `colossus.sinkhole.life_s` | 4.0 s |
| 3 Blighted Mire | `colossus.sinkhole.lip_width_L` | 1.5 L |
| 3 Blighted Mire | `colossus.sinkhole.open_s` | 2.2 s |
| 3 Blighted Mire | `hydra.fallback.retreat_L` | 4.0 |
| 3 Blighted Mire | `hydra.wall.first_globs` | 4 |
| 3 Blighted Mire | `hydra.wall.second_globs` | 6 |
| 3 Blighted Mire | `hydra.wall.second_volley_s` | 0.2 |
| 3 Blighted Mire | `hydra.acid.radius_L` | 0.60 L |
| 3 Blighted Mire | `hydra.acid.life_s` | 3.0 s |
| 3 Blighted Mire | `hydra.acid.open_s` | 1.8 s |
| 3 Blighted Mire | `ferryman.pocket_count` | 3 |
| 3 Blighted Mire | `ferryman.pocket_tell_s` | 1.0 s |
| 3 Blighted Mire | `ferryman.pocket_radius_L` | 1.4 L |
| 3 Blighted Mire | `ferryman.pocket_ring_L` | 2.9 L |
| 3 Blighted Mire | `ferryman.pocket_beat_s` | 0.15 s |
| 3 Blighted Mire | `ferryman.pocket_open_s` | 1.8 s |
| 3 Blighted Mire | `queen.meal.cone_L` | 2.4 L |
| 3 Blighted Mire | `queen.meal.cone_deg` | 70 |
| 3 Blighted Mire | `queen.meal.tell_s` | 1.4 s |
| 3 Blighted Mire | `queen.meal.scent_L` | 3.2 L |
| 3 Blighted Mire | `queen.meal.strike_s` | 0.50 s |
| 3 Blighted Mire | `queen.meal.plain_recovery_s` | 0.60 s |
| 3 Blighted Mire | `queen.meal.open_s` | 2.0 s |
| 3 Blighted Mire | `bellcaptain.bank.inset_L` | 1.5 L |
| 3 Blighted Mire | `bellcaptain.bank.tell_s` | 1.2 s |
| 3 Blighted Mire | `bellcaptain.clapper.range_L` | 1.2 L |
| 3 Blighted Mire | `bellcaptain.clapper.window_s` | 2.0 s |
| 3 Blighted Mire | `bellcaptain.clapper.open_s` | 2.0 s |
| 3 Blighted Mire | `smuggler.hop.radius_L` | 1.2 L |
| 3 Blighted Mire | `smuggler.hop.impact_s` | 0.15 s |
| 3 Blighted Mire | `smuggler.hop.catch_range_L` | 1.5 L |
| 3 Blighted Mire | `smuggler.hop.open_s` | 2.2 s |
| 3 Blighted Mire | `smuggler.spill.pouches` | 2 |
| 3 Blighted Mire | `smuggler.spill.coins` | 0 |
| 4 Scorched Wastes | `scorpion.spray_tell_s` | 0.9 |
| 4 Scorched Wastes | `scorpion.spray_open_s` | 2.0 |
| 4 Scorched Wastes | `sunarcher.flank_range_L` | 2.5 |
| 4 Scorched Wastes | `sunarcher.mirror_open_s` | 2.0 |
| 4 Scorched Wastes | `dungroller.chain_tell_s` | 0.9 s |
| 4 Scorched Wastes | `dungroller.overturn_open_s` | 2.0 s |
| 4 Scorched Wastes | `greatroc.roll_len_L` | 3.0 |
| 4 Scorched Wastes | `greatroc.roll_width_L` | 1.0 |
| 4 Scorched Wastes | `greatroc.roll_s` | 0.6 |
| 4 Scorched Wastes | `greatroc.gust_s` | 1.2 s |
| 4 Scorched Wastes | `greatroc.gust_len_L` | 4.0 |
| 4 Scorched Wastes | `greatroc.gust_close_L` | 1.8 |
| 4 Scorched Wastes | `greatroc.stall_open_s` | 2.0 |
| 4 Scorched Wastes | `sandkhan.fork_trail_s` | 1.6 |
| 4 Scorched Wastes | `sandkhan.fork_window_s` | 4.0 |
| 4 Scorched Wastes | `sandkhan.fork_open_s` | 2.0 |
| 4 Scorched Wastes | `goldthief.collapse_open_s` | 1.8 s |
| 4 Scorched Wastes | `goldthief.burrow_ring_L` | 1.5 L |
| 4 Scorched Wastes | `goldthief.plunge_tell_s` | 1.0 s |
| 4 Scorched Wastes | `goldthief.dive_s` | 1.5 s |
| 4 Scorched Wastes | `goldthief.breach_strike_s` | 0.2 s |
| 4 Scorched Wastes | `goldthief.breach_recovery_s` | 0.5 s |
| 4 Scorched Wastes | `goldthief.collapse.coins` | 5 |
| 4 Scorched Wastes | `goldthief.unreachable_max_s` | 1.5 s |
| 4 Scorched Wastes | `goldthief.spill.pouches` | 1 |
| 4 Scorched Wastes | `goldthief.spill.coins` | 5 |
| 4 Scorched Wastes | `goldthief.sledge_thump.coins` | 5 |
| 5 Frostpeak Pass | `ettin.blind_hold_s` | 1.5 |
| 5 Frostpeak Pass | `ettin.quarrel_open_s` | 1.8 |
| 5 Frostpeak Pass | `ettin.chunk.dist_L` | 3.5 L |
| 5 Frostpeak Pass | `marksman.keep_L` | 4.5 |
| 5 Frostpeak Pass | `frostbow.shard_tell_s` | 0.90 s |
| 5 Frostpeak Pass | `frostbow.rebound_stun_s` | 1.6 |
| 5 Frostpeak Pass | `mortarman.spike_life_s` | 4.0 |
| 5 Frostpeak Pass | `mortarman.box_radius_L` | 3.0 |
| 5 Frostpeak Pass | `mortarman.boxed_open_s` | 1.8 |
| 5 Frostpeak Pass | `matriarch.s3_tell_s` | 1.0 |
| 5 Frostpeak Pass | `matriarch.breath_interrupt_open_s` | 1.8 |
| 5 Frostpeak Pass | `mammoth.crew_window_s` | 1.5 |
| 5 Frostpeak Pass | `mammoth.platform_stagger_s` | 1.5 |
| 5 Frostpeak Pass | `sled.cut_loose_share` | 0.50 |
| 5 Frostpeak Pass | `sled.cut_loose_open_s` | 1.8 |
| 5 Frostpeak Pass | `sled.unreachable_max_s` | 0 |
| 5 Frostpeak Pass | `sled.spill.pouches` | 1 |
| 5 Frostpeak Pass | `sled.spill.coins` | 5 |
| 5 Frostpeak Pass | `sled.fishtail.coins` | 5 |
| 6 Ashen Citadel | `behemoth.crack_hot_s` | 2.0 |
| 6 Ashen Citadel | `behemoth.plate_cool_s` | 2.0 |
| 6 Ashen Citadel | `behemoth.armour_break_open_s` | 2.0 |
| 6 Ashen Citadel | `marksman.keep_L` | 4.5 |
| 6 Ashen Citadel | `arbalester.overheat_arc_deg` | 20 |
| 6 Ashen Citadel | `arbalester.slag_jam_open_s` | 1.8 |
| 6 Ashen Citadel | `warden.gunner_keep_L` | 4.0 |
| 6 Ashen Citadel | `warden.crossfire_open_s` | 1.5 |
| 6 Ashen Citadel | `ember_wyrm.slab_vent_open_s` | 2.0 |
| 6 Ashen Citadel | `marshal.rift_tell_s` | 0.90 |
| 6 Ashen Citadel | `marshal.rift_life_s` | 3.0 |
| 6 Ashen Citadel | `marshal.aura_radius_L` | 3.0 |
| 6 Ashen Citadel | `marshal.isolate_s` | 1.0 s |
| 6 Ashen Citadel | `marshal.isolate_open_s` | 1.8 |
| 6 Ashen Citadel | `tithe_rider.r1_patch_life_s` | 3.0 |
| 6 Ashen Citadel | `tithe_rider.greed_stagger_s` | 1.5 |
| 6 Ashen Citadel | `tithe_rider.unreachable_max_s` | 0 |
| 6 Ashen Citadel | `tithe_rider.spill.pouches` | 1 |
| 6 Ashen Citadel | `tithe_rider.spill.coins` | 5 |
| 6 Ashen Citadel | `tithe_rider.trail_puddle.coins` | 1 |
| 6 Ashen Citadel | `tithe_rider.whip.coins` | 5 |
| 7 Gloaming Glade | `boggart.lee_width_L` | 2.1 L |
| 7 Gloaming Glade | `boggart.tantrum_open_s` | 1.5 s |
| 7 Gloaming Glade | `courtier.lure_bulge_L` | 1.0 L |
| 7 Gloaming Glade | `marksman.burst.line_shape` | arc |
| 7 Gloaming Glade | `marksman.fallback.travel` | through the arches (unseen, same 3 L in 0.4 s) |
| 7 Gloaming Glade | `courtier.arch_open_s` | 1.5 s |
| 7 Gloaming Glade | `courtier.caught_open_s` | 2.0 s |
| 7 Gloaming Glade | `courtier.arch_arrival_grace_s` | 0.4 s |
| 7 Gloaming Glade | `duchess.trample_L` | 0.6 L |
| 7 Gloaming Glade | `duchess.bud_grow_s` | 2.0 s |
| 7 Gloaming Glade | `duchess.wilt_open_s` | 2.0 s |
| 7 Gloaming Glade | `deathshead.cloud_life_s` | 3.0 |
| 7 Gloaming Glade | `deathshead.lost_open_s` | 2.0 s |
| 7 Gloaming Glade | `herald.stilt_gap_L` | 1.2 L |
| 7 Gloaming Glade | `herald.topple_open_s` | 2.0 s |
| 7 Gloaming Glade | `horsethief.shadow_length_L` | 3.0 L |
| 7 Gloaming Glade | `horsethief.shadow_s` | 3.0 s |
| 7 Gloaming Glade | `horsethief.pinned_open_s` | 2.0 s |
| 7 Gloaming Glade | `horsethief.unreachable_max_s` | 0 |
| 7 Gloaming Glade | `horsethief.spill.pouches` | 1 |
| 7 Gloaming Glade | `horsethief.spill.coins` | 5 |
| 7 Gloaming Glade | `horsethief.coffer_thump.coins` | 5 |
| 8 Highdawn Terrace | `breaker.quake.gaps` | four, 40 deg each, on the compass points |
| 8 Highdawn Terrace | `titan.drum_life_s` | 8.0 s |
| 8 Highdawn Terrace | `titan.drum_roll_speed_L_s` | 3.2 |
| 8 Highdawn Terrace | `titan.drum_stagger_open_s` | 1.8 s |
| 8 Highdawn Terrace | `marksman.fan.angle_deg` | 180 |
| 8 Highdawn Terrace | `marksman.burst.aim` | nearest compass bearing |
| 8 Highdawn Terrace | `arbiter.bearing_tolerance_L` | 0.45 L |
| 8 Highdawn Terrace | `arbiter.realign_s` | 0.9 s |
| 8 Highdawn Terrace | `arbiter.jam_open_s` | 2.0 s |
| 8 Highdawn Terrace | `bombardier.fuse_roll.return_leg` | haul-back |
| 8 Highdawn Terrace | `chainbearer.haul_tell_s` | 0.9 s |
| 8 Highdawn Terrace | `bombardier.powder_ring.orientation` | compass (north, east, south, west) |
| 8 Highdawn Terrace | `chainbearer.snag_open_s` | 2.0 s |
| 8 Highdawn Terrace | `skylord.swoop.aim` | the next clockwise diameter |
| 8 Highdawn Terrace | `seraph.dive_step_deg` | 45 |
| 8 Highdawn Terrace | `skylord.cross.aim` | the next clockwise diameter and the one 90 deg on |
| 8 Highdawn Terrace | `seraph.guard_range_L` | 1.2 L |
| 8 Highdawn Terrace | `seraph.reach_open_s` | 2.0 s |
| 8 Highdawn Terrace | `hierarch.square_L` | 3.0 L |
| 8 Highdawn Terrace | `hierarch.post_offset_L` | 0.75 L |
| 8 Highdawn Terrace | `hierarch.align_every_s` | 5.0 s |
| 8 Highdawn Terrace | `hierarch.inside_L` | 1.5 L |
| 8 Highdawn Terrace | `hierarch.broken_open_s` | 2.0 s |
| 8 Highdawn Terrace | `chariot.tilt_open_s` | 2.0 s |
| 8 Highdawn Terrace | `chariot.unreachable_max_s` | 0 |
| 8 Highdawn Terrace | `chariot.spill.pouches` | 1 |
| 8 Highdawn Terrace | `chariot.spill.coins` | 5 |
| 8 Highdawn Terrace | `chariot.lid_slam.coins` | 5 |

## Decision records

| ID | Decision | Vampire Survivors | Survivor.io | Dusk Knight | Why, for the player |
|---|---|---|---|---|---|
| D1 | Gold scale | STATED: coin 1, bag 10, rich bag 100 ([Pickups](https://vampire.survivors.wiki/w/Pickups)); chests 100 to 200, 300 to 600, 500 to 1,000 ([Treasure Chest](https://vampire.survivors.wiki/w/Treasure_Chest)); 500 for completing a stage ([Stages](https://vampire.survivors.wiki/w/Stages)) | STATED: coin 10, cluster 30, bag 100 ([Pocket Gamer](https://pocketgamer.io/best-ways-to-get-gold-all-methods-and-tips/)); 2,500 gold for a lost run ([Dumb Game Lab](https://dumbgamelab.com/ref/en/survivor-io/)) | The drawn scale: coin 1, pouch 10, purse 50, chests 60, 150, 250, clear 150, prices in the hundreds and thousands | Both games pay in hundreds; a results screen counting up to 1,200 feels like a reward, and every drawn sample stays right. |
| D2 | Knight health 100, 0.50 s safety after a hit, armour flat with a floor | STATED: 100 health, 240 ms invulnerability after a hit, armour flat, up to 50 ([Stats](https://vampire.survivors.wiki/w/Stats)) | UNKNOWN | 100 health, 0.50 s rider-wide, armour 0.6 a rank (3 at most), a hit never under half | 100 makes the class shares easy to read. A longer grace than VS, because a dense crowd on a phone should not shred the rider in a quarter second; agreed with the behaviours part. Armour is capped low so it never removes contact damage, which in the model made late lands trivial. |
| D3 | Riding speed 4.0 L/s and the class speeds | STATED: speeds are relative to the player's (move 100%) ([Stats](https://vampire.survivors.wiki/w/Stats)); a Pipistrello moves at 140 and a Zombie at 100 ([Pipeestrello](https://vampire.survivors.wiki/w/Pipeestrello), [Zombie](https://vampire.survivors.wiki/w/Zombie)) | UNKNOWN | Spine shares 0.45 to 1.10 of 4.0 L/s | Only Sprint is faster than the knight and only in bursts, so riding away always works and charges are a dodge, not a chase. |
| D4 | Pickup reach 1.5 L | STATED: base magnet 30 ([Stats](https://vampire.survivors.wiki/w/Stats)); Magnet PowerUp +25% a rank ([PowerUps](https://vampire.survivors.wiki/w/PowerUps)) | UNKNOWN | 1.5 L, +10% a rank | A small reach makes riding over the field worth doing; the upgrade is a comfort, not a must. |
| D5 | Experience curve | STATED: 5 for level 2, then +10 a level to 20, +13 to 40, +16 after, with extra jumps at 20 and 40 ([Level up](https://vampire.survivors.wiki/w/Level_up)) | STATED: first level-up at 8 to 17 s, level 3 at 1:10, level 4 at 1:56 ([Dumb Game Lab](https://dumbgamelab.com/ref/en/survivor-io/)) | 8 + 10 (n - 1) + floor(0.6 (n - 1)^2) (`xp_first` 8, LR88); target first card 8 to 17 s, from Survivor.io; MEASURED first card at 11 s on land 1 level 1 in every run, inside the target, the same 8 to 17 s band the systems file uses; 27 to 34 cards per 10 minute clear | Starts close to VS so the first minute is full of choices, with the first card where Survivor.io puts its first level-up (LR88), then slows smoothly with no sudden jump. Above the repo's older band of 16 to 24 picks because 6 + 6 slots need more picks to reach evolutions. |
| D6 | No full build inside one 10 minute level | STATED: 30 minute stages ([Stages](https://vampire.survivors.wiki/w/Stages)) give room for a full build late | STATED: 15 minute chapters, chests at 5, 10 and completion ([Pocket Gamer](https://pocketgamer.io/best-ways-to-get-gold-all-methods-and-tips/)) | About 36 to 42 of 60 rank points at a 10 minute clear; full build rare in a 15 minute lord level | Every card stays a real choice to the end of the level. |
| D7 | Permanent upgrades: 10 kinds, 5 ranks, price base x rank weight, free refunds, expected rider derived from gold | STATED: 16 PowerUps with costs Initial x (1 + Bought) + floor(20 x 1.1^TotalBought); full set 42,965,380 gold ([PowerUps](https://vampire.survivors.wiki/w/PowerUps)) | UNKNOWN for its talent costs | HIS agreed shape; prices without the global surcharge; rank weights 0.2, 2.0, 3.0, 4.2, 5.6 (D46); refunds free | A price that rises only with its own rank is easy to plan; free refunds let a player try a different plan without fear. Deriving the expected rider from gold keeps the economy and the difficulty honest with each other. |
| D8 | Defeat keeps 75% of run gold | STATED: completing a stage pays 500 gold plus 100 per unused revival ([Stages](https://vampire.survivors.wiki/w/Stages)); what a death keeps is UNKNOWN from the pages opened | STATED: a lost run paid 2,500 gold and 1,000 EXP ([Dumb Game Lab](https://dumbgamelab.com/ref/en/survivor-io/)) | 75% plus survival quarters plus 10; HIS: "if you die, you lose a portion of your gold" (Nov 27, about 7:20 PM MT) | A defeat always pays, so dying is progress, as Brandon asked. The 25% loss keeps a clear worth more. |
| D9 | Chest items 1, 3 or 5 at 80%, 17%, 3% | STATED: Silver Bat odds of 3% and 10% for bigger chests, rising ([Treasure Chest](https://vampire.survivors.wiki/w/Treasure_Chest)) | UNKNOWN | `chest_odds` from `research/round3/rules.md`; boss chests from level 5 better | Rare 5 chests stay exciting; the evolution rides on the chest either way. |
| D10 | Director: minimum alive plus flow | STATED: Mad Forest holds a minimum of 15 at 0:00 rising to about 100 by minute 8, spawn checks every 1.0 to 0.5 s ([Mad Forest](https://vampire.survivors.wiki/w/Mad_Forest), [Game Design Lab](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/)) | STATED: about 25 on screen at 0:30, 60 to 80 at 1:30 to 2:00 ([Dumb Game Lab](https://dumbgamelab.com/ref/en/survivor-io/)) | 15 rising to 130 (lord level 140), plus 40 to 200 a minute | The screen is never empty, and a strong build sees more enemies to cut through, which is the fun of the kind. |
| D11 | On-screen caps 150, 220, 300 | STATED: soft cap 300, hard 500 ([Game Design Lab](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/)) | STATED: its store text advertises 1000+ monsters at once ([App Store](https://apps.apple.com/us/app/survivor-io/id1528941310)) | Phone 150, iPad 220, computer 300; events higher | The marks must stay readable on a phone; the repo's plan put 120 to 220 as peaks with 300 as the stress test (`research/round2/balance_and_testing_plan.md`). Brotato caps near 100 (`research/systems/enemy_spawn_researcher.md`). |
| D12 | Caps turn into toughness, not easier levels | UNKNOWN | UNKNOWN | Budget stopped by a cap becomes health on alive enemies | A player on a phone gets the same level as one on a computer; a clear means the same everywhere. Neither game was found to say. |
| D13 | Spawn in a ring just off screen, half ahead of travel | STATED: a ring just outside the screen ([Game Design Lab](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/)) | UNKNOWN | Ring 0.75 L past the edge, half in the 120 degree arc ahead | Riding away never leaves the screen empty, and nothing pops in on top of the knight without a landing ring. |
| D14 | Far-behind enemies move ahead; bosses come back | STATED: far enemies despawn, bosses are teleported back ([Game Design Lab](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/)) | UNKNOWN | Removed past 4.00 L outside the screen for 4.00 s and spawned again ahead; elites and bosses brought back to the edge | No lost budget, no boss left behind. |
| D15 | Not adaptive | STATED: no dynamic difficulty ([Game Design Lab](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/)) | UNKNOWN | Never reads health, ranks or wealth | A clear is earned and an upgrade is felt; the lords file asks for the same. |
| D16 | Boss health fixed by land, level and slot; bosses take 60% of the growth | STATED: many bosses use health x player level, locked at spawn ([Game Design Lab](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/)); the Glowing Bat has 50 health x level ([Pipeestrello](https://vampire.survivors.wiki/w/Pipeestrello)) | UNKNOWN | Fixed health; middle boss about 30 to 70 s, lord about 130 to 180 s | Leveling up never makes a boss longer, and every boss can be tuned to a fight length. |
| D17 | Scaling by clock, level and land, with damage growing slower than health | STATED: Mad Forest adds new, tougher enemy types minute by minute and its enemies move at 1.1 times speed ([Mad Forest](https://vampire.survivors.wiki/w/Mad_Forest)) | STATED: the guide says chapter 20's monster damage and health practically double against chapter 19 ([mTurboGamer](https://mturbogamer.com/2026/08/survivor-io-level-20-guide/)) | Health +70% over the clock, +9% a level, +15% a land; damage +3% and +7% | Smooth steps, no surprise doubling. Damage grows slower than health so late lands are about reading more enemies, not dying to two touches. |
| D18 | A new land resets toward easy | STATED: every VS stage opens with a low minimum ([Mad Forest](https://vampire.survivors.wiki/w/Mad_Forest)) | See D17: walls are later chapters, not the first waves | Land k+1 level 1 is easier than land k level 9 | A breather and a lesson after each lord, instead of a second wall. |
| D19 | Events: stampede, ring or wall, ambush, gold runner | STATED: Flower Wall rings at 5:00 and 10:00 ([Mad Forest](https://vampire.survivors.wiki/w/Mad_Forest)) | UNKNOWN beyond elites and bosses | Four events on a clock, each with its warning; HoloCure formations and Brotato's 1 s spawn warning as models (`research/systems/enemy_spawn_researcher.md`) | Moments that change how the player rides, never a hit without a mark. |
| D20 | Elite times | UNKNOWN (VS uses bosses on the minute) | STATED: 15 minute chapters put elites at 2, 9, 11, 12, 13 minutes and bosses at 5, 10, 15 ([Phasecast video](https://www.youtube.com/watch?v=CLXNNX_Vkys)) | The team lead's times, kept: no elite 30 s before or 15 s after a boss | Survivor.io bunches elites late; ours are spread so a chest comes every 75 to 105 s, and each boss has its own space. |
| D21 | Food heals 30 about every 70 s | STATED: Floor Chicken restores 30 health, from light sources ([Floor Chicken](https://vampire.survivors.wiki/w/Floor_Chicken)) | UNKNOWN | 30, from breakable props, about every 70 s | Health comes back by playing, so a bad minute is not the end. |
| D22 | The lord is the wall: 25 to 50% first attempt for the expected rider, with the Revive owned from land 4 (LR47) | STATED: Revival revives once with 50% health ([PowerUps](https://vampire.survivors.wiki/w/PowerUps)); a stage's difficulty with a revive owned is not stated | STATED: chapter 20 is a known wall ([mTurboGamer](https://mturbogamer.com/2026/08/survivor-io-level-20-guide/)) | MEASURED at 600 seeds (95% interval about 4 points either way): 42.8 to 52.2% first attempt; met in six lands, at the edge in lands 5 and 6 (52.2 and 51.7%; intervals 48.2 to 56.2 and 47.7 to 55.7 reach the band, so no trim under LR93); 1.9 to 2.6 attempts in the campaign. The planner's proposal that each land's lord is the wall is one Brandon agreed to: "I agree with your recommendations. Sounds great" (HIS, Nov 27, about 6:23 PM MT) | A lord is a goal worth a few tries; never so hard that the gold of a defeat cannot close the gap. Tuned for the rider who owns the Revive (LR87), because the expected rider buys it before land 4 (in the campaign, at land 3's lord: beaten 5 times, he buys it before attempt 6). |
| D23 | Store total a little under what the campaign pays | STATED: PowerUps total 42,965,380 gold ([PowerUps](https://vampire.survivors.wiki/w/PowerUps)) | UNKNOWN | 229,750 gold for everything; MEASURED 274,363 earned in the campaign (107 attempts, 21.9 hours), so 44,613 to spare and everything bought in early land 8 (an estimate for the modelled rider) | Nobody has to grind after the story; the spare comes from the defeats of the harder lands 4 to 8, which Brandon asked to pay, and it lets the last ranks arrive before land 8's lord rather than after it. Lowering gold to remove it would make the lords of lands 7 and 8 harder for the same rider. |
| D24 | Weapon rank 5 is 2.7 times rank 1; evolved 4.5 times | STATED: the Whip deals 10 every 1.35 s and gains +5 on several levels ([Whip](https://vampire.survivors.wiki/w/Whip)) | UNKNOWN | Rank multipliers 1.00 to 2.70, evolved 4.5, more targets | Every rank is felt; the evolution is a clear jump. |
| D25 | First evolution in the middle of the clock | UNKNOWN | UNKNOWN | Median 4:00 to 7:00 for an expected rider, from `research/round2/balance_and_testing_plan.md` | The payoff comes early enough to enjoy against the last boss. |
| D26 | Three test riders with the same skill | UNKNOWN | UNKNOWN | No, expected and all upgrades, as Brandon agreed; Death Must Die's Act III hotfix (-30% health, -20% damage) shows what happens when this is not checked (`research/round2/balance_and_testing_plan.md`) | It shows what the upgrades are worth on their own. |
| D27 | Gold carriers instead of gold from every kill | STATED: coin 1, bag 10, rich bag 100 ([Pickups](https://vampire.survivors.wiki/w/Pickups)); which enemies drop them is UNKNOWN from the pages opened | STATED: coins drop on the field ([Pocket Gamer](https://pocketgamer.io/best-ways-to-get-gold-all-methods-and-tips/)) | 1 regular in 50 carries a coin, marked by a glint; the systems part's rule | The glint makes gold a choice to ride for. |
| D28 | Gold factor per land 1 + 0.25 per land | UNKNOWN | UNKNOWN | Land 8 pays 2.75 times land 1 | Upgrade prices rise rank by rank; later lands must pay more or the late ranks would take too long. |
| D29 | Mutations capped at 25% of the build | UNKNOWN | UNKNOWN | 3, 6, 10% a line, 25% all together | Mutations are a look and a lift, never the build. |
| D30 | Boss and lord damage stays inside the classes | UNKNOWN | UNKNOWN | Crushing (35) is the largest; no hit takes more than 60% of maximum health | The lords file's rule: no one-shot from full health, so every death is a series of mistakes the player can see. |
| D31 | Single purchases bought once and kept for good (LR21) | STATED: Revival revives once with 50% health, 1 rank, 10,000 gold; Reroll 5 ranks from 1,000 ([PowerUps](https://vampire.survivors.wiki/w/PowerUps)) | UNKNOWN | Revive 15,000, Extra Reroll 6,000, Chest redraw 6,000 (one charge a run, LR21 revised), each paid once; one revive in every run at 50% health with 2.0 s of safety; the expected rider buys the Revive when the gold it keeps out of ranks reaches 15,000, which MEASURED is land 3 level 10 at attempt 6: beaten 5 times by the land 3 lord, he buys it between attempts and comes back with a second life (60,009 earned); it is the expected rider's first single purchase (LR87) | A revive bought again after every use would be a toll on losing; bought once, it is a goal that makes every later run safer. |
| D32 | Found-weapon price from the land of the reveal | UNKNOWN from the pages opened | UNKNOWN | 400 + 150 x (land of the reveal - 1); with LR23's schedule 400, 400, 550, 700, 850, 1,000, 1,150, 1,300 = 6,350 | A weapon found later costs more because later lands pay more (D28); each is a few levels' gold, so it is bought soon after it is found and the find feels like a reward, not a bill. |
| D33 | The Revive stays a whole second life, also in lord fights (LR21, LR87); lands 4 to 8 are tuned for the rider who owns it; LR87 withdraws the second half of LR47, and both riders are still reported | STATED: Revival revives once with 50% health for 10,000 gold ([PowerUps](https://vampire.survivors.wiki/w/PowerUps)) | UNKNOWN from the pages opened | MEASURED at 600 seeds: with the Revive, lords 42.8 to 52.2% (lands 4 to 8); without it and with its 15,000 in ranks, 27.8% in land 4, 28.2% in land 5 and 19.7 to 23.8% in lands 6 to 8, so a rider who skips it needs about twice the attempts at each of those lords; the Revive is worth about 45,000 gold of ranks in land 4, about 90,000 in land 5, and more than any ranks can buy in lands 6 to 8. Lowering its health to 30% or 20% hardly moved it (an earlier round's test) | A revive that gives a whole second life cannot also leave a rider who skips it in the same band. The lead keeps the whole second life (LR87), so the bands are kept for the rider most players will be: the Revive is the first single the expected rider buys (D31). The no-Revive rider is reported, not tuned, so the cost of skipping it stays visible for the play review. |
| D34 | Opening bonus 0.50 for an open boss, giant or lord (LR44) | UNKNOWN (no carded openings) | UNKNOWN | `open_bonus_boss`, `open_bonus_giant`, `open_bonus_lord` = 0.50 each; 0 turns them off. MEASURED at 80 seeds in the sampled fights: boss medians 4 to 6 s shorter (about 8 to 10%); lord medians 4 to 19 s shorter in six lands but 8 s and 1 s longer in lands 4 and 5; clear rate changes inside their 95% interval (about 11 points). The live effect is UNKNOWN until play | An opening must be worth riding in for, or the rider ignores the cards' openings and just kites. At x1.5 a 1.5 to 2.0 s opening gives about one extra second of damage: a reward that is felt but does not decide the fight. |
| D35 | Revive-era per-land factors from land 4, with boss and lord strikes rising most | STATED: stages scale health, speed and mix by time and stage ([Stages](https://vampire.survivors.wiki/w/Stages)) | STATED: chapter 20's monster damage and health practically double against chapter 19 ([mTurboGamer](https://mturbogamer.com/2026/08/survivor-io-level-20-guide/)) | Six named per-land tuples (section 5); waves x1.15 to 1.20, crowd x1.08 to 1.10, boss strikes x1.50 to 1.60, lord strikes x1.04 to 1.30 | MEASURED at 150 seeds: in lands 4 to 8 the Revive is spent in a boss or lord fight in 65 to 76% of first attempts at the lord level, so the second life is earned or lost in the fights. Raising the fights more than the waves keeps the waves readable and the wall at the lord. Each land has its own row because each lord's own card tempo differs. |
| D36 | Land rule damage share 0.03 to 0.06 of wave damage, half on lessons | UNKNOWN (no land rules) | UNKNOWN | 0, 0.03, 0.06, 0.03, 0.06, 0.06, 0.03, 0.04 by land; waves only; a rule with no damage of its own (the Sand Ridges) at 0.03 | LR46: a rule that costs nothing teaches nothing. A few percent of a level's damage is enough to punish ignoring it; more would make the rule the wall instead of the lord. |
| D37 | Chest redraw 6,000, one charge a run (LR21 revised) | STATED: Reroll from 1,000 a rank, a count per run ([PowerUps](https://vampire.survivors.wiki/w/PowerUps)) | UNKNOWN | 6,000, the same as Extra Reroll | Both are now one charge a run of about the same worth; 8,000 was priced for a redraw on every chest. |
| D38 | Skip pays 10% of the experience of the level that earned the hand | STATED: Skip lets the player skip a level-up choice and get experience instead; Reroll and Banish, where they give experience, give 20% of the next level ([Skip](https://vampire.survivors.wiki/w/Skip)); the exact Skip amount is not stated on that page | UNKNOWN | `skip_xp_share` = 0.10 | A skip must never be a trap (it pays something) nor a better choice than a card (it pays little), so a full build is not rushed by skipping. |
| D39 | Helper heal caps 0.25 and 0.15 health a second (LR48) | STATED: Pummarola gives +0.2 Recovery a level ([Passive items](https://vampire.survivors.wiki/w/Passive_items)) | UNKNOWN | `mutation_heal_cap_per_s` 0.25, `kill_heal_cap_per_s` 0.15: the cap, at most 24 health a minute together, is the rule (LR89), MEASURED as arithmetic; MEASURED pooled by land for the expected and all-upgrades riders only, the lowest fight damage is 29 a minute (ratio 1.19); per caller UNKNOWN, since a pooled median is not a floor; a play-test item, lever: lower the two caps | Healing from kills must work in every fight, or the Holy line reads as broken exactly where sustain matters; it should stay under what the fight deals, so that stalling a fight does not pay. 24 stays under every pooled fight the model measures, for the expected and all-upgrades riders, the only two the check runs; whether it stays under each caller's own fight is UNKNOWN until play, and if a caller sits under it, the two caps come down. |
| D40 | Runner payments: escape pays 0.75 of a level; a caught Runner's war chest pays 300 gold and 3 or 5 items; spilled coins at most 120 a fight | STATED: Treasure Chests hold 1, 3 or 5 items ([Treasure Chest](https://vampire.survivors.wiki/w/Treasure_Chest)) | UNKNOWN | `runner.escape_payout_levels` 0.75, `war_chest_gold` 300, `war_chest_odds` 85/15, `runner.trail_gold_cap` 120 x the land factor | LR32: the lost war chest is the price, and half a middle boss's experience keeps one miss from spoiling the run. The cap stops a long chase from paying more than the catch. |
| D41 | Fallbacks when nothing is left: a 10% heal or 25 gold; a chest item with no legal rank pays 25 gold | STATED: Vampire Survivors offers a coin bag or a Floor Chicken when nothing is left (LR24's record; [Pickups](https://vampire.survivors.wiki/w/Pickups)) | UNKNOWN | `full_build_heal` 0.10, `full_build_gold` 25, `chest_overflow_gold` 25, times the land factor | A full build still feels a pick; the gold is small so a full build is never farmed for gold. |
| D42 | Deed thresholds: All Six Ablaze at 6 lines, Slayer of Hosts at 250,000 kills | UNKNOWN from the pages opened | UNKNOWN | `achievement_all_lines_count` 6: the route is three fusions on six distinct parents (Unbroken Charge, The Wild Hunt, Comet Flail): 6 x 5 = 30 weapon ranks, three chests for the three fusions, no evolution and no relic needed (`BALANCE-build.md`, `GAME-PLAN-catalogue.md`). MEASURED, a lord level gives a median of 43 to 50 rank points for the expected and all-upgrades riders, more than the 30 ranks the route needs; the model does not play the route, so how often it happens is UNKNOWN. `achievement_kill_total` 250,000: the campaign's 80 clears at 4,192 or more kills each (printed medians) pass 250,000 inside the campaign; when it is earned is UNKNOWN, since the model keeps no running kill total | A deed should be hard and never out of reach. If the play review finds six lines out of reach, the count goes to 5, as the systems file says. |
| D43 | The all-upgrades rider's lord target becomes 85% in lands 1 to 4 and at least the expected rider's rate from land 5 | UNKNOWN | UNKNOWN | MEASURED: the expected rider owns 36 to 50 ranks at the lords of lands 5 to 8, so the two riders are nearly the same rider there (all-upgrades 81, 70, 51, 46% at 150 seeds against expected 52.2, 51.7, 48.0, 45.8% at 600 seeds) | Two targets that cannot both hold: 25 to 50% for an expected rider with 50 ranks and the Revive, and 70% or more for an all-upgrades rider with the same 50 ranks and the Revive. The lord is the wall for the rider most players will be (LR47), so the all-upgrades target gives way. |
| D44 | Lord health calibrated per land to the lords file's kill targets | STATED: many bosses use health times player level, locked at spawn ([Game Design Lab](https://teemo.dev/game-design/vampire-survivors/systems/spawn-director/)) | UNKNOWN | `lord_hp_land_mult` 1.096, then 1.000 to 1.191; MEASURED at 600 seeds, kill times 126 to 185 s against targets 130 to 180 s, each within 15 s | The lords file sizes each fight from its card loops (three phases, four loops each); health follows that length. The model plays no loops, so whether a kill time of 126 to 185 s gives each phase its loops is UNKNOWN until play. Land 1 rose from 0.961 because LR58's cheap first ranks bring 13 ranks to its lord instead of 8. |
| D45 | The first chest of the player's first run ever gives 3 items (`first_chest_rank_count`); its target time is about two minutes (LR88), and the first elite stays at 1:30 | UNKNOWN from the pages opened | UNKNOWN from the pages opened | 3 items once; MEASURED on land 1 level 1 with no upgrades, 200 seeds: first chest earliest 1:49, median 2:06, latest 2:47, by 2:00 in 32% of runs (section 10, the opening minute), so about two minutes | The first chest is where a new player first sees a build grow by more than one step; three items at once makes that plain. The time follows from the first elite at 1:30 and how fast a new rider kills it; it is not forced, because a chest that comes on a timer rather than from a kill would teach the wrong thing. How fast a real rider kills the first elite is UNKNOWN until play. |
| D46 | Rank prices weighted 0.2, 2.0, 3.0, 4.2, 5.6 of the base (LR58), all 50 ranks still 169,500 | STATED: the stat PowerUps start at 200 to 900 gold (Might, Max Health, Recovery and Greed 200; Area, Speed, Duration and Magnet 300; Armor, Move Speed and Luck 600; Cooldown and Growth 900), and each next rank costs more: Initial x (1 + Bought) plus a surcharge that grows with every PowerUp bought ([PowerUps](https://vampire.survivors.wiki/w/PowerUps)) | UNKNOWN from the pages opened | Rank 1 costs 160 to 280; MEASURED: a defeat on land 1 level 1 at 5:00 banks 280 to 537 (median 328), enough for rank 1 of any one kind if the player spends the whole wallet (seven cost less, three exactly 280); from 6:00 more than rank 1 of any kind. The model's own 75% rule buys no rank from a 280 defeat (210 is under damage's 280); defeats before 5:00 are not measured | LR58 asks that a first defeat at or after the first boss buys something. A cheap first rank, as in VS, turns the first loss into the first upgrade; the cost moves to ranks 4 and 5, where the player already knows what he wants. The sum stays the same so the campaign's length and the spare (D23) hold. |
