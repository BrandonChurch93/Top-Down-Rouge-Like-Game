# Open items inside a run (play auditor)

Written Nov 27, 2026, Mountain Time, by the play auditor. Area: everything that happens inside a run. This is a list of what is missing or undecided. It proposes nothing new.

## How to read this

Status labels (from the brief):

- SETTLED (his words): Brandon has said it. His words are quoted from PLAN.md, all dated Nov 27, 2026.
- PROPOSED (file): a document proposes it; Brandon has not said yes or no.
- NOTHING WRITTEN: no document covers it.
- CONFLICT: documents disagree.
- THIN: a proposal exists but is too thin to build from (a name with no description, a count with no list, numbers missing).

When labels: BASE (needed to build the base game: the knight on the horse, one landscape through its lord, five starting weapons), FULL (needed for the full game after the base), KIT (needed only when the build kit is written).

Short names for files (all in the repo clone at /home/user/workspace/tdr):

| Short name | File |
|---|---|
| PLAN | PLAN.md |
| BASE | research/base/BASE-PLAN.md |
| R1 | research/Top-Down Roguelike - Systems research and proposals.md (round 1 summary) |
| R2 | research/round2/SUMMARY.md |
| WRM | research/round2/weapons_relics_mutations_v2.md |
| BAL | research/round2/balance_and_testing_plan.md |
| VIS | research/round2/visual_and_interface_bar.md |
| UNL | research/round2/unlocks_and_replay.md |
| ES | research/systems/enemy_spawn_researcher.md |
| WS | research/systems/weapon_system_researcher.md |
| PE | research/systems/progression_economy_researcher.md |
| UI | research/systems/ui_ux_menu_researcher.md |
| GT | research/systems/genre_tone_researcher.md |
| FG | research/systems/feature_gap_researcher.md |
| CHK | research/systems/CHECK.md (round 1 source check) |
| MT | research/motion-test/ (README.md and src/game.js) |
| REF | references/REFERENCE-PLAN.md and references/drafts/ READMEs and prompts |

Terms used: a run is one attempt at one level. A level-up card is the choice of three offered when the knight gains enough experience. A relic is the round 2 name for a passive (a card that raises one stat and unlocks an evolution). An evolution is a weapon's stronger form. A fusion is two weapons merged into one. A mutation is a change to the mount's look plus a small effect. An elite is a stronger enemy that appears inside a wave. A lesser boss is a mid-landscape boss. A lord is the boss at the end of a landscape. A telegraph is the warning shown before an enemy attack lands. Hitstop is a tiny freeze on a heavy hit.

## Counts checked by hand (MEASURED)

- Enemies named across the six landscapes: 84 (60 regular, 12 elites, 6 lesser bosses, 6 lords). Same list in R1 and ES, except two names in landscape 2 (see Enemies).
- Enemies with a written role: 84 of 84 have a behaviour label and a one-line note (ES). 0 of 84 have health, speed, damage, size in pixels or attack timing as numbers. The only numbers in any enemy behaviour are the charger's 0.8 second red line, the shieldbearer's 50 percent frontal block and the splitter's 2 or 3 pieces (ES Proposal 1).
- Enemies with a picture: 3 of 84 have sprite frames (Boar Raider, Gargoyle Hound, Ogre-Knight, 4 walk frames each, in MT, made for a throwaway test and not approved). 0 of 84 have a coded enemy study (the EN set in REF has not been run). Round 2 scene pictures show enemy kinds that only partly match the roster (giant scorpions, sand-wraiths, scarabs, a swamp troll, toad-warriors) and some that are not on it at all (hooded cultist archers, tomb guards, will-o'-wisps) (REF, round 2 prompts A1 to A3).
- Lords: 6 of 6 have one line of three attack ideas. 0 of 6 have phases, health, timings or arena rules written.
- Behaviour coverage per landscape (ES tables): landscape 1 uses 9 of the 12 behaviours (no Splitter, Summoner or Burrower; Swarmer twice). Landscapes 2 to 6 use 10 each. The Plunderer (loot carrier) appears only in landscapes 1, 2 and 3.
- Weapons: 18 base, 18 evolved and 6 fused forms each have one line of description (WRM). 0 of 18 have damage, cooldown, area or a per-level change written. Timings written anywhere: lance jab every 2 seconds, Pyre Nova every 4 seconds (WRM).
- Relics: 12 named with one stat each (WRM). 0 of 12 have a value per rank.
- Mutations: 6 elements times 3 steps = 18 steps described in one line each (WRM); the base table has 15 (5 elements). BASE counts 15 attached parts and 90 overlay pictures if painted.
- Enemy health growth, ES Proposal 5 and R1: about 12 to 15 percent per level within a landscape. Arithmetic: level 10 has about 2.8 to 3.5 times the health of level 1 on the same landscape. Read as compounding across all 60 levels with no reset, it would be about 800 to 3,800 times. The "step between landscapes" has no number.

## Enemies

| Question | Status | What exists and where | Answer needed | When |
|---|---|---|---|---|
| How many regular enemies and elites or bosses per landscape? | SETTLED (his words), with a stale line in PLAN | PLAN, 4:30 PM entry: on the short list that included 12 behaviours with 10 regular enemies and 4 elites or bosses per landscape he said "I liked everything you mentioned above the decisions that shaped the most". PLAN's Counts table still says 8 to 12 is a working range and that he has not named a number. CHK says ten and four is not approved | Confirm the count is 10 and 4, and update the Counts table to match | BASE |
| Are the 12 behaviours (Swarmer, Pack Flanker, Heavy Shieldbearer, Telegraphed Charger, Skirmisher, Sapper, Splitter, Summoner, War Banner, Flier, Burrower, Plunderer) the set? | SETTLED in outline (same 4:30 PM sentence) | R1 Enemies; ES Proposal 1 | Nothing more than the confirmation above | BASE |
| What are the base landscape's 14 enemies called and what do they look like? | PROPOSED (R1, ES Landscape 1, BASE) | Ten regulars, two elites, lesser boss Siege-Breaker Ogre, lord Castellan Vane. All are working names, not picks. One-line notes only. 3 have throwaway sprites | Brandon's yes or changes to the names; a coded enemy picture round (EN set in REF) for the 14 | BASE |
| What does each base enemy do in numbers: health, speed, damage on touch, attack range, attack timing, knockback resistance, size? | NOTHING WRITTEN | Only the throwaway numbers in MT (raider 3 hp, hound 2 hp, ogre 46 hp, knight speed 110, hounds faster than the knight), which are not a design | A starting number sheet per enemy, then tuning by test riders | BASE |
| Do enemies have variants: stronger tiers of the same enemy, coloured or elemental versions, armoured versions, or later landscapes reusing earlier enemies? | NOTHING WRITTEN | Research only notes that competitors count colour and tier variants (Planning research, Enemy pool; ES Section 1). No document proposes variants for this game. The only growth written is health rising per level | A yes or no from Brandon, then a list in his words or a pick between options someone writes up | BASE (yes or no); FULL (the list) |
| Are elites a separate design or a bigger version of a regular enemy? | THIN | ES: Ironclad Captain is "Heavy Shieldbearer + Aura; larger, red-trimmed"; Siege-Breaker Ogre echoes the Ogre-Knight. VIS: elites 1.8x size with a rim. Nobody says whether elites reuse regular art | Pick: own art, or a scaled and trimmed regular | BASE |
| Do enemies carry an element, and do they resist any of the six elements (for example frost enemies against Frost)? | NOTHING WRITTEN | WS and R1 say bosses partly resist slow and freeze. Nothing on enemy elements | Yes or no, and a rule if yes | FULL (BASE if yes, since base weapons cover five elements) |
| What is a "marked elite" and which elites are marked? | THIN | R1, PE: only marked elites and bosses carry chests. No document says how an elite is marked or which ones are | A definition and the list for the base | BASE |
| What are the elites' attacks and warnings? | THIN | ES gives one combined label each (for example Houndmaster "Summoner + Flanker; calls packs of Gargoyle Hounds") | Attack list with telegraph shape and timing | BASE for 2; FULL for 10 |
| What does the lesser boss do, in phases and numbers? | THIN | ES: Siege-Breaker Ogre "Charger + Shockwave; telegraphed ground slam and charge". Five other lesser bosses one line each | Move list, health rule, telegraph timings | BASE for 1; FULL for 5 |
| How does each lord fight: phases, attacks, warnings, arena, adds, health? | THIN | R1: Castellan Vane "halberd arcs, pike walls, dash lunge". ES: "Multi-phase Boss". VIS lists boss animations (march, cleave, telegraph, enrage, defeat). Nothing on how many phases or what changes | A written fight per lord, then a play test | BASE for Castellan Vane; FULL for 5 |
| How strong is the lord meant to be? | SETTLED in intent | PLAN 6:13 PM: "some levels you just can't beat, but you're still making progress even though you die"; 6:23 PM he agreed to "each landscape's lord is the wall". BAL proposes clear-rate bands for lords | Numbers come from test riders; the intent needs nothing more | BASE |
| Landscape 2 wolf names | CONFLICT | R1: Blackwood Wolf and Alpha Wolf (renamed so as not to clash with the Dire Wolf mount). ES: Dire Wolf and Alpha Dire Wolf. Dire Wolf is still on the mount shortlist (WRM section 6) | Pick one set of names | FULL |
| Enemy names and attacks for landscapes 2 to 6 | PROPOSED (R1 table, ES Landscapes 2 to 6) | 70 names with one-line notes | Brandon's yes or changes; picture rounds per landscape | FULL |
| Do Sapper blasts hurt other enemies? | PROPOSED (R1 decision 16) | R1 and ES recommend yes; Siege Sapper note already assumes it | Yes or no | BASE |
| What colour and shape mark an enemy attack, given the crimson knight? | CONFLICT | ES Proposal 6: bright crimson-red. VIS 2.3: magenta-crimson outline with a pale inner ring. GT idea 5: pale sickly gold or bright violet. R1: choose against the crimson knight and mark by shape and motion too. CHK flags it | A picture round (VIS proposes FX-DANGER) and a pick | BASE |
| How big is each enemy on screen? | THIN | ES and R1: four size tiers (1x, 1.4x, 1.8x, 2.5x to 3x). No base size in pixels or share of screen for the 1x tier on a phone | A base size per device, tested on a real phone | BASE |
| Does an ordinary enemy scale in damage and speed across the 60 levels, not only health? | NOTHING WRITTEN | Only health growth (12 to 15 percent per level) and boss health tied to the rider's level (R1, ES Proposal 5) | A rule and numbers | BASE for levels 1 to 10; FULL for the rest |
| What is the "step between landscapes" in enemy strength, and does the per-level growth reset each landscape? | THIN | R1 and ES say "a step" with no number. See the arithmetic in Counts | A number and a plain rule | FULL |
| How is boss health set? | THIN | R1, ES: partly from the rider's level when it spawns, "like Vampire Survivors". No formula or target kill time | A formula or target time to kill, then tuning | BASE |
| Should there be a Plunderer (loot carrier) in landscapes 4 to 6? | THIN | MEASURED: only landscapes 1 to 3 have one (ES) | Keep the gap or fill it | FULL |

## Spawning and waves

| Question | Status | What exists and where | Answer needed | When |
|---|---|---|---|---|
| How enemies arrive over a run, minute by minute | PROPOSED (R1 Spawning table; ES Proposal 3) | Phases with alive counts and spawn intervals for 8, 10 and 15 minute levels; 2 to 4 enemy types active at once, changing every 1 to 2 minutes | Brandon's yes; then the actual wave list for each base level | BASE |
| Which enemies appear on each of the base landscape's 10 levels, and when? | NOTHING WRITTEN | ES Proposal 4 gives the rule (early levels use 4 to 5 of the 10, middle add trickier roles, late use all) but no per-level list | A wave sheet per level | BASE |
| What makes level 3 differ from level 7? | THIN | ES Proposal 4: five levers (map shape, length, enemy subset, one featured event, boss lineup) with generic examples ("Level 3 features frequent Stampedes; Level 6 features closing Rings; Level 8 features Airdrop Ambushes"). FG gives four ruins examples (open court, broken causeway, flooded chapel, gatehouse defense), not ten | A one-line sheet per base level: shape, length, enemy mix, event, boss, lesson | BASE |
| Do normal waves stop during a lesser boss and during a lord? | CONFLICT | R1 decision 12: pause only for lords; lesser boss and elites arrive inside a thinned wave. ES Proposal 3: waves pause for every mid-boss and for the lord. Brandon has not answered | Pick one | BASE |
| How many bosses appear in one level, and on which levels? | CONFLICT | R1 and BASE: lesser boss once per landscape on level 5, lord on level 10. ES Proposal 3: two mid-bosses in every level (at 5:00 and 10:00 of 15). ES Proposal 4: levels 1 to 4 end with upgraded elites, 5 to 9 with the mid-boss or paired elites. CHK flags it | Pick one | BASE |
| What are the named formations and events (Stampede, Horde rush, Ring, Wall, Wave, Airdrop, Ambush)? | THIN | Names come from HoloCure research (R1, ES Section 1). Only the Ring has a rule ("closes with a gap"). No size, speed, warning or shape for any | A short rule per event used in the base | BASE |
| How many enemies can be alive at once? | CONFLICT | R1, ES: soft cap 250 to 300, hard cap 400; the spawn table climbs to 280 to 300. BAL: check a peak of 120 to 220 on short levels, with 300 as a separate stress case. Phone performance UNKNOWN | A cap set after a phone test | BASE |
| What happens to enemies left far behind when the horse outruns them? | NOTHING WRITTEN | R1 notes Vampire Survivors despawns far enemies and teleports bosses back; no rule chosen here | A rule (despawn, recycle, or teleport) | BASE |
| Where do enemies spawn on a walled map that fits on one screen? | NOTHING WRITTEN | All proposals spawn off screen in a ring. ES proposes Walled Courtyard maps; ES Section 1 notes Brotato spawns inside the arena after a ground marker | A spawn rule for closed maps, if closed maps are kept | BASE (if courtyard maps are in the base) |
| Never trap the rider with no exit | PROPOSED (R1, ES) | Every formation shows a warning and leaves a gap | Brandon's yes; a test in BAL | BASE |
| Field trials (short optional tasks inside a level) | PROPOSED (R1 decision 17; GT idea 2) | 1 to 3 tasks per level, examples only | Yes or no | BASE (yes or no); FULL (list) |
| Ride the safe line or take a risk near the end of a level | PROPOSED (R1 gap section; FG) | Idea only, no design | Yes or no | FULL |
| War horn to call the boss early | PROPOSED (R1 idea 6; GT idea 6) | Idea only | Yes or no | FULL |

## Levels and landscapes

| Question | Status | What exists and where | Answer needed | When |
|---|---|---|---|---|
| 60 levels, 6 landscapes of 10 | SETTLED (his words) | PLAN Counts: "I like everything that you propose to your except for the name" | Nothing | BASE |
| Which six landscapes, in what order? | PROPOSED (R1 decision 11), CONFLICT on order | R1, ES: Borderland Keep, Blackwood Weald, Blighted Mire, Scorched Wastes, Frostpeak Pass, Ashen Citadel. PE's unlock table orders them ruins, swamp, desert, then two unnamed. Ground art exists only for the castle ruins (MT); desert and swamp appear in round 2 scenes; forest, frost and volcano exist only in round 1 pictures of other styles (REF) | Brandon's pick of six and their order | BASE (the first is agreed); FULL (the rest) |
| The base landscape is the sunlit castle ruins | PROPOSED, agreed in outline | BASE "Agreed proposal"; PLAN 6:23 PM "I agree with your recommendations. Sounds great" | Nothing | BASE |
| All ten base levels, or only levels 1, 5 and 10? | PROPOSED (BASE, What this leaves open, item 2) | BASE offers the leaner three | A pick | BASE |
| How long is a run? | CONFLICT, reopened by Brandon | PLAN 4:30 PM: "I think 8 to 10 minutes is probably good for each level with 15 minutes being for the final level that unlocks the next portion of the game". PLAN 6:05 PM: "we don't necessarily have to make the runs 8 to 10 minutes. What's the difference between that and 15 to 30 minutes each?". R1: 8 to 10, lords 12 to 15. ES: alternate 8 and 15 by level. PE: 8, 10, 12, 14. BASE: a switch with 8 to 10, 15 and 20 | His pick after feeling the switch at a play review | BASE |
| How is a level won? | CONFLICT | R1 table: at the end a closing elite arrives; kill it to clear. ES: the lord arrives at the end and the kill is the win. PE: the clock summons a final boss and its kill clears; the clock stops when it enters. Nothing says what wins a non-boss level if the closing elite is not killed | One rule for ordinary levels and one for lord levels | BASE |
| Does the timer count up or down, and does it stop during the lord, cards and chests? | THIN | PE: cards pause the fight clock; clock stops when the final boss enters. UI: a large timer. Nothing on count direction | A plain rule | BASE |
| Map shape and size | THIN | ES Proposal 4: Open Field (endless tiling), Walled Courtyard (closed square with pillars), Bridge or Causeway. No sizes, no list of which level uses which | Shapes used in the base, sizes, which level gets which | BASE |
| What happens at the edge of the map? | THIN | Open Field is "infinite tiling" (ES). Nothing for the courtyard or bridge edges, or whether the horse can leave a lord's arena. GT: a temporary arena edge for bosses | A rule per shape | BASE |
| Obstacles: which block the horse, which it smashes, which enemies cross? | THIN | R1, GT: the horse smashes small props, no snagging. VIS: tall ruins depth-sort or fade. Fliers cross walls (ES). No list of props for the ruins | A prop list for the base ground with block or break for each | BASE |
| Hazards on the ground (water, fire, pits) | NOTHING WRITTEN for this game | FG mentions a "flooded chapel" example only; boss attacks (pike walls) are the only hazards named | Yes or no; a list if yes | BASE (yes or no) |
| Breakable objects that drop pickups | NOTHING WRITTEN | The sound plan has a cue for "breakable or cache cracks" (systems/sound_plan_researcher.md, P09 to P12) but no design has breakables | Yes or no | BASE |
| Landscape-specific rules (for example the frost lord's shrinking arena) | THIN | ES lord lines only; PE: "one terrain rule" per landscape, none named | A rule per landscape | FULL |
| What lies after level 60 inside a run (Oaths, daily ride, endless) | PROPOSED (UNL, PE, GT idea 10) | Names and one-line rules | Picks; belongs mostly to the meta auditor | FULL |

## The knight and the mount in play

| Question | Status | What exists and where | Answer needed | When |
|---|---|---|---|---|
| The horse is the first mount; mounts are six animals with the same stats, unlocked by beating lords | SETTLED (his words) | PLAN 6:05 PM: "the horse is definitely the way to go"; 4:43 PM: "six different animals by a lot beating the Lords all have the same stats purely cosmetic." | Nothing for the base. Which six animals is open (FULL) | BASE |
| Is the knight the only playable character? | PROPOSED (R1 decision 14) | PLAN lists it as open; Brandon: "playable characters I don't really have many in mind" | Yes or no | FULL |
| How fast is the horse, and how fast are enemies against it? | NOTHING WRITTEN | Only MT throwaway: knight 110, hounds faster than the knight. Upgrades and Gilded Spurs raise mount speed with no base value | A starting speed and the rule (are any regular enemies faster?) | BASE |
| How does the horse turn and accelerate? | PROPOSED (R1 mount; GT idea 4) | "Crisp, no turning lag"; weight from animation, dust and hoofbeats; tight circular hitbox on the rider | Brandon's yes, then a feel test | BASE |
| Is there a gallop charge or dash, and how is it fired? | CONFLICT | R1 decision 13: own timer with optional tap button. GT idea 1: a button that must be pressed. UI: nothing to press in combat but Pause. VIS: an optional gallop-charge button and a charge animation. BASE does not mention a charge at all. The round 1 per-form charges were dropped when mounts became cosmetic. CHK: decide input and charge together | Yes or no first, then how it fires | BASE |
| Does the horse stop when there is no input, or always keep moving? | NOTHING WRITTEN | R1 first run caption "Hold to ride". MT has an autopilot. BAL's Still rider "does not move" implies it can stop. The lance couches after straight riding (WRM) | A rule | BASE |
| What happens when the horse touches an enemy: does it push through, stop, or take damage? | NOTHING WRITTEN | Steel mutation step 1 says "small foes the horse runs into bleed" (BASE), which assumes contact. Nothing on body blocking or contact damage | A rule | BASE |
| How much health does the knight have, and is it one pool for knight and horse? | NOTHING WRITTEN | Barding "Armour for knight and mount" (WRM) and mutations triggered "when the horse is hit" suggest one pool; never stated. Permanent upgrades give +10 percent health per rank with no base value | A base number and the one-pool rule | BASE |
| What happens when the knight is hit: flash, knockback, a moment of safety after the hit? | THIN | VIS: 2-frame hurt recoil. Sound: hurt always heard. Nothing on a safe window after a hit or how damage numbers relate to armour (Armour upgrade is "1 point off each hit" with no hit scale) | A rule and numbers | BASE |
| How does the knight heal during a run? | THIN | Sources: Troll's Heart regeneration, Censer evolution heal per kill, Holy mutation step 2, permanent Healing upgrade ("a little health back each second"), PE emergency heal. No healing pickup is designed | A list of heal sources and amounts | BASE |
| What happens on death, and what does the revive do? | THIN | BASE: one revive per run is a single purchase; results screen after a loss; a death pays gold. Nothing on what the revive restores or clears. No knight defeat animation is in VIS's animation list (only hurt) | A rule for the revive and a death moment | BASE |
| Touch controls | PROPOSED, orientation SETTLED | Orientation: PLAN 4:30 PM "I agree with your phone orientation" (upright by default, sideways available). iPad: "It should be addressed as a custom experience from the start." Floating stick, size, dead zone in R1 and UI settings | Brandon's yes on the floating stick; iPad control placement drawn | BASE |
| Keyboard and mouse controls | THIN | R1 settings: WASD, remapping. UI: keys 1 to 4 for cards, R, B, H, S. MT: drag or WASD. Nothing on whether the mouse steers | A control sheet for computer | BASE |
| Controller support | THIN | R1 gap table: "Take"; UI: D-pad and A on cards; FG: test the whole loop on each input. BASE's device list does not say whether a controller is in the base | Yes or no for the base | BASE |
| Weapons fire on their own; is there manual aim? | PROPOSED (R1 decision 18; GT idea 9) | Automatic by default, optional manual toggle. Every document assumes automatic fire; Brandon has not said | Yes or no on the toggle | BASE |
| Do mount animals of different shapes need the same footprint? | PROPOSED (WRM section 6) | Same stats means same collision size; war bear flagged as reading larger than it is | Brandon's pick of six animals, then a footprint check | FULL |

## Weapons, relics, evolutions, fusions, mutations

| Question | Status | What exists and where | Answer needed | When |
|---|---|---|---|---|
| The five starting weapons | SETTLED for four, open for the fifth | PLAN 4:43 PM: "a sword like a giant sword, a lance, a flail with like a ball and chain on it with spikes, a bow and arrow, and maybe something involving spells?" WRM proposes Fireball, with Chain Lightning as the other option | A pick of the spell | BASE |
| Each starter in a different element | PROPOSED (WRM section 1; R2 decision 2) | Greatsword Steel, Lance Holy, Flail Blight, Longbow Frost, Fireball Fire | Yes, or keep sword, lance and bow all Steel | BASE |
| The full list of 18 weapons, 12 relics, 6 fusions | PROPOSED (WRM); planned later | PLAN 6:05 PM: "we can figure out like the weapons, the cosmetics, the different mounts, and so on. Once we have a base understanding of what the base actually looks like". Counts of 18, 12 and 6 are settled | Planned after the base | FULL |
| How much damage does each weapon do, how often, how far, how big? | NOTHING WRITTEN | 0 of 18 have numbers (Counts). Only the lance's 2 second jab and Pyre Nova's 4 seconds | A starting number sheet for the five starters | BASE |
| How many levels does a weapon have? | CONFLICT | R1, WRM slot arithmetic: 5. WS 2.2: 7 | Pick | BASE |
| What does each weapon level add? | NOTHING WRITTEN | R1: "the weapon art grows visibly at levels 3 and 5". No level-by-level list for any weapon | A level table per starter | BASE |
| How many levels does a relic have? | CONFLICT | R1: "5 levels or fewer, to be tuned". PE: 3. WRM arithmetic counts 5 | Pick | BASE |
| What does each relic give per level? | NOTHING WRITTEN | 0 of 12 have values (WRM section 3) | A value table | BASE |
| Which relics are in the base? | PROPOSED (BASE, Catch 2) | The five starters need only four relics (Whetstone serves two); BASE proposes all 12 so 4 against 6 relic slots is a real test | Yes or no | BASE |
| How many weapons and relics can be carried at once? | CONFLICT, Brandon torn | PLAN 6:05 PM: "I'm torn between six and four and six and six." R2: 6 and 4. R1, UI, WS: 6 and 6. PE: 4 weapons and 3 relics. BASE: switch (weapons 4 or 5, relics 4 or 6); 6 weapon slots cannot be tested with five weapons | His pick after the switch test | BASE (test), FULL (final) |
| How does a weapon evolve? | PROPOSED, with older versions conflicting | WRM, R1: max level plus its relic at any level, then the next boss or marked-elite chest. WS 2.6: level 7 plus passive. PE: one rank-5 weapon and its rank-1 relic | Brandon's yes on one rule | BASE |
| Are evolved forms specified enough to build? | THIN | One line each (WRM table), no numbers | A numbers sheet for the five starter evolutions | BASE |
| How do fusions work? | CONFLICT | R1, WRM: two max-level weapons plus a chest from a marked elite or lesser boss. WS: two evolved weapons plus a Forge Chest from the main boss. PE: two rank-5 weapons plus the recipe's chapter introduction; the two bases leave the deck. CHK flags it. Fused weapon level and numbers: nothing written | Pick a rule | FULL (no fusions in the base, BASE proposal) |
| Mutation rule: count weapons per element, or a weapon's own level? | PROPOSED (BASE Catch 1), CONFLICT with WRM | WRM: one, two, three weapons of an element give steps 1, 2, 3. MEASURED in BASE: with five weapons in five elements only step 1 can show, so BASE proposes level 1, level 3 and evolved form instead. Whether this holds for 18 weapons is open | Pick for the base; pick or combine for the full game | BASE |
| How strong is a mutation effect? | THIN | WRM: target "a step-3 effect deals under half of a level-1 weapon's damage per second", UNKNOWN until tested. No numbers per step; three cooldowns written (Steel 8 s, Storm 5 s, Holy 10 s) | Numbers, then a play test | BASE |
| Show at most three mutation lines at once? | PROPOSED (WRM section 5, question 5) | Cap of three; with five weapons in the base the cap can bind if five lines show | Yes or no | BASE |
| Mutations start as effects and simple overlays in the base | PROPOSED (BASE, art section) | 90 overlay pictures if painted (MEASURED in BASE) | Yes or no | BASE |
| Five elements in the base against six in the full game | THIN | MEASURED: Storm has no starter, so its mutation and death are not seen in the base (BASE). The Storm death was not in what Brandon liked (CHK_B note on VIS) | Accept the gap or change the spell to Chain Lightning | BASE |
| What the six status effects do in numbers (Bleed, Burn, Chill to Freeze, Shock, Smite, Rot) | THIN | WRM terms: one line each. No stack rules, durations or amounts | Numbers and stack rules | BASE for five; FULL for Shock |
| Do two or three weapons of one element still give a set bonus? | CONFLICT | R1: "Two weapons of one element give a small bonus, three a larger one". WRM replaces this with mutations and does not mention a bonus | Keep, drop or merge | FULL |
| Deaths shown by element | SETTLED (his words) | PLAN 4:43 PM: "I like your proposal on the death scary show by element". Timings proposed in WRM section 7 | Timings by test | BASE |
| Is a starter bought or free? | PROPOSED (R2 decision 3; UNL) | Two free, three bought, or all five free. BASE: all five choosable for testing | Pick; mostly the meta auditor's | FULL |
| The word "relic" means two things | CONFLICT | WRM: relic is the stat card. R1 gap table and FG: "relics" found on map routes; ES Plunderer carries "a sack or relic". Brandon asked: "I think we should differentiate the naming conventions of them so we don't get confused." | A naming pick (shared with the meta auditor) | BASE |

## Level-up cards, rerolls, banishes, chests, pickups, events, difficulty and balance

| Question | Status | What exists and where | Answer needed | When |
|---|---|---|---|---|
| Three cards per level-up | PROPOSED | R1, UI, PE all propose 3. PLAN says it is not settled | Yes or no | BASE |
| How much experience each pick costs | PROPOSED (R1, PE) | Formula 8 + 3n + whole part of n squared over 12; MEASURED totals 8 by pick 1, 236 by pick 10, 1,374 by pick 24 | Brandon's yes, then tuning | BASE |
| Experience gem values and merging | PROPOSED (R1, PE) | Gems worth 1, 3, 10; crowds merge into richer gems. No base pickup radius | Yes, and a base pickup radius | BASE |
| When the first card should come | CONFLICT (small) | R1: 10 to 15 seconds. PE: 10 to 20. BAL: 10 to 25 | One target | BASE |
| Which cards can be offered (guarantees) | PROPOSED (R1, PE) | No repeats in a hand; a new weapon in the first two offers; from the third on at least one owned upgrade | Yes or no | BASE |
| Card rarity: what is it and what does it change? | THIN | UI 2.4: one rarity roll per level-up, shown by frame shape. VIS: rarity metals on cards. No document says what a rarer card gives | A rule or drop it | BASE |
| How many rerolls, banishes, holds and skips? | CONFLICT | R1: 1 reroll at start, more bought with gold; skip free for a little gold; banish and hold later. UI: 2 rerolls, 1 banish, 1 hold, skip always free. PE: 1 reroll, no skip, banish later. BASE: one extra reroll as a single purchase | One set of rules | BASE |
| What cards offer when every slot is full and maxed | CONFLICT | UI: health, gold or a reroll charge. PE: a small heal or experience magnet | Pick | BASE |
| What is in a chest? | CONFLICT | R1: 1, 3 or 5 upgrades, as in both games. PE: reveals up to three upgrades, choose one; a "forge seal" if opened too early | Pick | BASE |
| When chests appear in a run | PROPOSED (R1, PE) | Chest moments per run length (for example 2:00, 4:30, 6:15 on 8 minutes); only marked elites and bosses carry them; the lord gives none | Brandon's yes | BASE |
| Chest ceremony | PROPOSED (R1 decision 21) | Quick ordinary chests, a flourish for evolutions, skippable | Yes or no | BASE |
| Is gold picked up during a run? | CONFLICT | REF scenes and MT show coins on the ground; UI shows a gold counter during the run; the Gold gain upgrade exists (BASE). PE: route combat rewards through the results screen so coins do not crowd the rider | Pick | BASE |
| Health, magnet and bomb pickups | THIN | R1 gap table: "Adapt" with no list. UI: a ring shows while a magnet is active, with no source. Oaths idea: "no healing drops" (GT) | A list of pickups, what drops them and how often | BASE |
| Plunderer chase rewards | THIN | ES: drops a chest or gold if run down in time; no time or value | Numbers | BASE (Camp Looter) |
| Difficulty settings | PROPOSED (PE) | Standard plus Assist settings that lower enemy speed or damage; not in BASE's list | Yes or no, and whether in the base | BASE (yes or no) |
| How hard the game should feel | SETTLED in intent | PLAN 4:43 PM: "The game can't feel super easy but it also can't feel like brutally hard. We need to do a lot of test testing to really dial that in while we're developing." | Targets come from BAL bands and play reviews | BASE |
| Clear-rate targets for test riders | PROPOSED (BAL) | For example middle rider 55 to 75 percent on level 1, 30 to 50 percent on a lord. R2 quotes 60 to 80 percent for a strong rider on a lord | Brandon's yes | BASE |
| Should the first run favour a clear or a readable defeat? | PROPOSED as a question (BAL, Questions) | No answer | Pick | BASE |
| Permanent upgrade sizes | PROPOSED, agreed as starting points | BASE table (Damage 8 percent per rank and so on); PLAN 6:23 PM "I agree with your recommendations. Sounds great". Prices UNKNOWN; Healing has no number | Prices and the Healing value (meta auditor for prices) | BASE |
| Picks a winning run should reach | PROPOSED (R1, PE, BAL) | 17 to 20 at 8 minutes, 20 to 24 at 10; BAL 16 to 24 by the end | Tuning | BASE |
| What counts as a pick that "completes" a build or is mandatory | THIN | BAL outlier rules (pick rate under 10 or over 65 percent) | Accept as test rule | BASE |

## Camera, readability and hit feedback

| Question | Status | What exists and where | Answer needed | When |
|---|---|---|---|---|
| How far out is the camera (how much of the field shows) on each device? | NOTHING WRITTEN as a number | VIS 2.5 and R2: on iPad show the same width as a sideways phone with more above and below; knight slightly above centre on an upright phone; lower 40 percent is the thumb zone. No zoom value, no field size in game units | A view size per device, tested | BASE |
| Does the camera lead ahead of the horse, lag, or lock on it? | NOTHING WRITTEN | MT has a simple follow; nothing designed | A rule, felt in a test | BASE |
| Does the camera change for a lord fight? | THIN | GT: a temporary arena edge so the boss cannot be pulled off screen; no camera rule | A rule | BASE |
| Which way can figures face? | PROPOSED (VIS 2.4) | Left and right mirrored for crowds; 4 or 8 directions for the knight and lords only if memory allows. MT has left and right flips only | A pick after a phone memory test | BASE |
| Damage numbers | PROPOSED (R1, UI) | Off, Big hits only (default), All. "Big hit" is "crits and hits over a set share of the enemy's health" with no share given | Brandon's yes and the threshold | BASE |
| Screen shake | PROPOSED (R1 settings) | Slider 0 to 100 percent, default 50; heavier on elite slams (VIS). No list of what shakes and how much | A list of triggers | BASE |
| Hitstop and hit flash | PROPOSED (VIS, BAL) | 50 to 100 ms pause on heavy hits; 80 ms on a boss break; enemy hit flash 50 ms (VIS) against 60 ms in MT; BAL: test with hitstop off as well | Values after a feel test | BASE |
| Effect brightness budgets | PROPOSED (VIS 2.3) | Auras and trails at 45 to 65 percent opacity; dim 15 to 25 percent when more than four weapons overlap; player ground effects under enemies and pickups; flashes under 3 per second | Brandon's yes | BASE |
| Effect opacity setting | PROPOSED (R1 settings, ES, GT) | 20 to 100 percent slider (R1); 100, 60, 30 (ES) | Pick | BASE |
| Off-screen arrows, boss warning banner, boss bar | PROPOSED (R1, UI) | Arrows on by default; banner and sound 3 seconds before a boss; bar only while a boss lives | Brandon's yes | BASE |
| Knight low-health warning on screen | NOTHING WRITTEN | Sound plan has a "critical health" priority; nothing visual | Yes or no | BASE |
| Death leftovers capped so pickups stay visible | PROPOSED (WRM section 7, VIS) | Oldest fades first; no cap number | A cap | BASE |
| Can a crowded screen be read by a fresh player? | PROPOSED test (BAL, FG) | Effect coverage and threat-outline checks with thresholds (25 percent coverage, 20 percent of a warning hidden) | Accept as test rule; run on a real phone | BASE |

## Testing items in my area

| Question | Status | What exists and where | Answer needed | When |
|---|---|---|---|---|
| Which device and controls are Brandon's own feel check? | PROPOSED as a question (BAL) | Brandon: "I only play mobile games on iPad". BAL asks whether he can play the first touch build on his iPad | His answer | KIT |
| Which play review stops include in-run feel checks? | PROPOSED (R2, BAL) | Four candidate stops with a seven-question sheet | His list (review stops are a kit item) | KIT |
| The named machine and frame-time targets for tests | PROPOSED (BAL) | 16.7 ms for 95 percent of steady play on "the named desktop test machine"; machine not named | Name the machine and phones | KIT |

## Belongs to another auditor

Meta-game and interface:

- Reroll, revive and banish as purchases in the upgrades screen; prices UNKNOWN (BASE, PE, UI).
- Gold paid per run conflicts: R1 and PE pay 10 to 20 gold per clear; UNL assumes 90 gold per landscape 6 replay.
- The naming of starting weapons against in-run picks, which Brandon asked for: "I think we should differentiate the naming conventions of them so we don't get confused." The word relic is also used for two things (see Weapons).
- Where players learn enemy names and recipes (Codex, Bestiary, Field Journal in R1, FG).
- Level select contents per seal (boss, length, rewards), results screen damage per weapon, pause build tab.
- Resume a run after the phone closes the game (R1 decision 23).
- Unlock order of the 13 later weapons by level, and Oaths and daily ride rules (UNL, PE).
- The unclear line on mounts: "the ones that you will lock from the bosses can be purchased".

Production, art, sound, technology and release:

- No enemy picture round (EN set) has been run; 81 of 84 enemies have no picture of any kind tied to their name.
- Round 2 scenes show enemies not on the roster (cultist archers, tomb guards, will-o'-wisps); someone should decide whether those pictures guide anything.
- The danger look must be chosen against the locked art; VIS also asks whether ACE2 is the locked look for all six landscapes, while PLAN records "I'm happy where it is" on the look and the brief says nothing is formally approved.
- Sound: 9 enemy sound families against 12 behaviours, mapping not agreed (R1 Sound, CHK).
- Storm death and Storm mutation art are not in the base and the Storm death was not in what Brandon liked.
- Phone frame rate, heat and memory are UNKNOWN, and they set the enemy cap, facing directions and effect budgets.
- Mutation parts: 90 painted overlays or a Blender route (BASE, BLENDER-ANSWER.md).
