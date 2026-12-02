# Attack names: a draft table for `GAME-PLAN-catalogue.md` (RULINGS-G2 P2C-43 (d), P2C-61 (a), (b), (d))

Written by `python3 -B -m dk.tests.attack_names` (text tools builder), 1:30 PM MT, Tue Dec 1, 2026. The plan is not written by this tool: the lead carries the table into the plan at integration.

STATED `RULINGS-G2.md` P2C-43 (d): an attack's shown name is a named thing; it lives in the catalogue under the attack's ID, as the `ENEMIES-*.md` files write it; the text file takes the placeholder `{attack}` and the line `menu.codex.attack_name`.

MEASURED by this script on the plan as it stands: 87 attack names, 32 of the 16 named elites (the head `#### Name, Elite` of each attack card in `ENEMIES-elites.md`) and 55 of the 8 lords (the head `### V1. Name, Lord` in `ENEMIES-lords.md`). No name is written here that the plan does not write. Names the plan lacks: 0.

MEASURED (dk.measure, `item_name` at 16, the room of `menu.codex.attack_name`, 312/16/2): the widest is `Judgement Halberd-Cross`, 195.5 pt (the value of `{attack}`); the one with the most letters is `Pillars of the Last Door`, 173.5 pt; 0 of 87 take more than one line.

PROPOSAL of the text tools builder; the first two stand by RULINGS-G2 P2C-61 (a):

- The ID: `attack_`, the body's ID without `enemy_`, then the name in small letters with `_` between words. Why: it is unique without a counter, it sorts by land and body, and it reads as the name does. The lords' card letters (V1 to R8) stay in their own column, since the lords' file names its cards so.
- The table stands in the catalogue's Bestiary section, after the eight land tables, under a head `### Attacks`. Why: an attack belongs to a body, and the bodies are named there.
- Only the attacks of named elites and lords are in it. Why: `SCREENS-menus.md` line 236 gives attack names to those entries only (the 16 named elites; a lord's three phases, each with a new attack). A boss's signature (`ENEMIES-bosses.md` section 4.9) is not on its entry today.

## The table

| ID | Shown name | Body ID | Body | Card | Source |
|---|---|---|---|---|---|
| attack_la1_ironclad_captain_shield_wall_rally | Shield-Wall Rally | enemy_la1_ironclad_captain | Ironclad Captain |  | `ENEMIES-elites.md` line 40 |
| attack_la1_ironclad_captain_heavy_cleave | Heavy Cleave | enemy_la1_ironclad_captain | Ironclad Captain |  | `ENEMIES-elites.md` line 51 |
| attack_la1_houndmaster_kennel_call | Kennel Call | enemy_la1_houndmaster | Houndmaster |  | `ENEMIES-elites.md` line 72 |
| attack_la1_houndmaster_chain_collar_lash | Chain-Collar Lash | enemy_la1_houndmaster | Houndmaster |  | `ENEMIES-elites.md` line 83 |
| attack_la2_alpha_dire_wolf_triple_briar_lunge | Triple Briar Lunge | enemy_la2_alpha_dire_wolf | Alpha Dire Wolf |  | `ENEMIES-elites.md` line 106 |
| attack_la2_alpha_dire_wolf_pack_snarl | Pack Snarl | enemy_la2_alpha_dire_wolf | Alpha Dire Wolf |  | `ENEMIES-elites.md` line 117 |
| attack_la2_elder_briar_witch_crossed_hex_wands | Crossed Hex-Wands | enemy_la2_elder_briar_witch | Elder Briar Witch |  | `ENEMIES-elites.md` line 138 |
| attack_la2_elder_briar_witch_briar_ring_call | Briar Ring Call | enemy_la2_elder_briar_witch | Elder Briar Witch |  | `ENEMIES-elites.md` line 149 |
| attack_la3_bile_belly_troll_acid_stampede | Acid Stampede | enemy_la3_bile_belly_troll | Bile-Belly Troll |  | `ENEMIES-elites.md` line 172 |
| attack_la3_bile_belly_troll_belly_belch | Belly Belch | enemy_la3_bile_belly_troll | Bile-Belly Troll |  | `ENEMIES-elites.md` line 183 |
| attack_la3_coven_mire_witch_drowned_toll | Drowned Toll | enemy_la3_coven_mire_witch | Coven Mire-Witch |  | `ENEMIES-elites.md` line 204 |
| attack_la3_coven_mire_witch_mire_grasp | Mire Grasp | enemy_la3_coven_mire_witch | Coven Mire-Witch |  | `ENEMIES-elites.md` line 215 |
| attack_la4_obsidian_scarab_guard_obsidian_lance_charge | Obsidian Lance-Charge | enemy_la4_obsidian_scarab_guard | Obsidian Scarab-Guard |  | `ENEMIES-elites.md` line 238 |
| attack_la4_obsidian_scarab_guard_horn_toss_fissure | Horn-Toss Fissure | enemy_la4_obsidian_scarab_guard | Obsidian Scarab-Guard |  | `ENEMIES-elites.md` line 249 |
| attack_la4_sun_priestess_solar_standard | Solar Standard | enemy_la4_sun_priestess | Sun-Priestess |  | `ENEMIES-elites.md` line 270 |
| attack_la4_sun_priestess_sunburst_split_orb | Sunburst Split-Orb | enemy_la4_sun_priestess | Sun-Priestess |  | `ENEMIES-elites.md` line 281 |
| attack_la5_frost_giant_jarl_glacial_cleave | Glacial Cleave | enemy_la5_frost_giant_jarl | Frost Giant Jarl |  | `ENEMIES-elites.md` line 304 |
| attack_la5_frost_giant_jarl_frost_wake_drag | Frost-Wake Drag | enemy_la5_frost_giant_jarl | Frost Giant Jarl |  | `ENEMIES-elites.md` line 315 |
| attack_la5_blizzard_caller_crystal_hail_fan | Crystal Hail Fan | enemy_la5_blizzard_caller | Blizzard Caller |  | `ENEMIES-elites.md` line 336 |
| attack_la5_blizzard_caller_drift_summon | Drift Summon | enemy_la5_blizzard_caller | Blizzard Caller |  | `ENEMIES-elites.md` line 347 |
| attack_la6_dread_champion_twin_blade_rush | Twin-Blade Rush | enemy_la6_dread_champion | Dread Champion |  | `ENEMIES-elites.md` line 370 |
| attack_la6_dread_champion_x_cleave_finish | X-Cleave Finish | enemy_la6_dread_champion | Dread Champion |  | `ENEMIES-elites.md` line 381 |
| attack_la6_brimstone_warlock_tri_orb_barrage | Tri-Orb Barrage | enemy_la6_brimstone_warlock | Brimstone Warlock |  | `ENEMIES-elites.md` line 402 |
| attack_la6_brimstone_warlock_cinder_muster | Cinder Muster | enemy_la6_brimstone_warlock | Brimstone Warlock |  | `ENEMIES-elites.md` line 413 |
| attack_la7_huntsman_of_the_glade_glamour_spear_vault | Glamour Spear-Vault | enemy_la7_huntsman_of_the_glade | Huntsman of the Glade |  | `ENEMIES-elites.md` line 437 |
| attack_la7_huntsman_of_the_glade_chain_snare_orbit | Chain-Snare Orbit | enemy_la7_huntsman_of_the_glade | Huntsman of the Glade |  | `ENEMIES-elites.md` line 448 |
| attack_la7_armillary_countess_fairy_ring_snare | Fairy Ring Snare | enemy_la7_armillary_countess | Armillary Countess |  | `ENEMIES-elites.md` line 470 |
| attack_la7_armillary_countess_armillary_ring_volley | Armillary Ring-Volley | enemy_la7_armillary_countess | Armillary Countess |  | `ENEMIES-elites.md` line 481 |
| attack_la8_judicator_of_the_gate_cardinal_bastion_march | Cardinal Bastion March | enemy_la8_judicator_of_the_gate | Judicator of the Gate |  | `ENEMIES-elites.md` line 505 |
| attack_la8_judicator_of_the_gate_judgement_halberd_cross | Judgement Halberd-Cross | enemy_la8_judicator_of_the_gate | Judicator of the Gate |  | `ENEMIES-elites.md` line 516 (the plan writes `Judgment Halberd-Cross`; ruled P2C-61 (b)) |
| attack_la8_chime_caller_resonant_chime_staff | Resonant Chime-Staff | enemy_la8_chime_caller | Chime Caller |  | `ENEMIES-elites.md` line 538 |
| attack_la8_chime_caller_harmonic_cadence | Harmonic Cadence | enemy_la8_chime_caller | Chime Caller |  | `ENEMIES-elites.md` line 549 |
| attack_la1_castellan_vane_gate_sweep | Gate Sweep | enemy_la1_castellan_vane | Castellan Vane | V1 | `ENEMIES-lords.md` line 61 |
| attack_la1_castellan_vane_gate_thrust | Gate Thrust | enemy_la1_castellan_vane | Castellan Vane | V2 | `ENEMIES-lords.md` line 72 |
| attack_la1_castellan_vane_pike_wall | Pike Wall | enemy_la1_castellan_vane | Castellan Vane | V3 | `ENEMIES-lords.md` line 83 |
| attack_la1_castellan_vane_last_gate | Last Gate | enemy_la1_castellan_vane | Castellan Vane | V4 | `ENEMIES-lords.md` line 94 |
| attack_la1_castellan_vane_banner_reversal | Banner Reversal | enemy_la1_castellan_vane | Castellan Vane | V5 | `ENEMIES-lords.md` line 105 |
| attack_la1_castellan_vane_to_the_gate | To the Gate | enemy_la1_castellan_vane | Castellan Vane | V6 | `ENEMIES-lords.md` line 116 |
| attack_la2_the_horned_warden_antler_rush | Antler Rush | enemy_la2_the_horned_warden | The Horned Warden | W1 | `ENEMIES-lords.md` line 139 |
| attack_la2_the_horned_warden_crooked_axe | Crooked Axe | enemy_la2_the_horned_warden | The Horned Warden | W2 | `ENEMIES-lords.md` line 150 |
| attack_la2_the_horned_warden_root_snare | Root Snare | enemy_la2_the_horned_warden | The Horned Warden | W3 | `ENEMIES-lords.md` line 161 |
| attack_la2_the_horned_warden_call_the_hunt | Call the Hunt | enemy_la2_the_horned_warden | The Horned Warden | W4 | `ENEMIES-lords.md` line 172 |
| attack_la2_the_horned_warden_cut_down_the_trail | Cut Down the Trail | enemy_la2_the_horned_warden | The Horned Warden | W5 | `ENEMIES-lords.md` line 183 |
| attack_la2_the_horned_warden_crown_in_the_oak | Crown in the Oak | enemy_la2_the_horned_warden | The Horned Warden | W6 | `ENEMIES-lords.md` line 194 |
| attack_la3_the_drowned_baron_anchor_fall | Anchor Fall | enemy_la3_the_drowned_baron | The Drowned Baron | B1 | `ENEMIES-lords.md` line 217 |
| attack_la3_the_drowned_baron_bog_gates | Bog Gates | enemy_la3_the_drowned_baron | The Drowned Baron | B2 | `ENEMIES-lords.md` line 228 |
| attack_la3_the_drowned_baron_mire_breath | Mire Breath | enemy_la3_the_drowned_baron | The Drowned Baron | B3 | `ENEMIES-lords.md` line 239 |
| attack_la3_the_drowned_baron_undertow_mooring | Undertow Mooring | enemy_la3_the_drowned_baron | The Drowned Baron | B4 | `ENEMIES-lords.md` line 250 |
| attack_la3_the_drowned_baron_the_toll_returns | The Toll Returns | enemy_la3_the_drowned_baron | The Drowned Baron | B5 | `ENEMIES-lords.md` line 261 |
| attack_la3_the_drowned_baron_empty_basin | Empty Basin | enemy_la3_the_drowned_baron | The Drowned Baron | B6 | `ENEMIES-lords.md` line 272 |
| attack_la4_pharaoh_of_dust_twin_pillar_sight | Twin Pillar Sight | enemy_la4_pharaoh_of_dust | Pharaoh of Dust | D1 | `ENEMIES-lords.md` line 295 |
| attack_la4_pharaoh_of_dust_sandstorm_wall | Sandstorm Wall | enemy_la4_pharaoh_of_dust | Pharaoh of Dust | D2 | `ENEMIES-lords.md` line 306 |
| attack_la4_pharaoh_of_dust_beneath_the_crown | Beneath the Crown | enemy_la4_pharaoh_of_dust | Pharaoh of Dust | D3 | `ENEMIES-lords.md` line 317 |
| attack_la4_pharaoh_of_dust_sarcophagus_mouth | Sarcophagus Mouth | enemy_la4_pharaoh_of_dust | Pharaoh of Dust | D4 | `ENEMIES-lords.md` line 328 |
| attack_la4_pharaoh_of_dust_crossed_horizons | Crossed Horizons | enemy_la4_pharaoh_of_dust | Pharaoh of Dust | D5 | `ENEMIES-lords.md` line 339 |
| attack_la4_pharaoh_of_dust_the_two_sand_glasses | The Two Sand Glasses | enemy_la4_pharaoh_of_dust | Pharaoh of Dust | D6 | `ENEMIES-lords.md` line 350 |
| attack_la4_pharaoh_of_dust_pillars_of_the_last_door | Pillars of the Last Door | enemy_la4_pharaoh_of_dust | Pharaoh of Dust | D7 | `ENEMIES-lords.md` line 361 |
| attack_la5_the_winter_sovereign_boreal_sweep | Boreal Sweep | enemy_la5_the_winter_sovereign | The Winter Sovereign | F1 | `ENEMIES-lords.md` line 384 |
| attack_la5_the_winter_sovereign_needles_in_the_snow | Needles in the Snow | enemy_la5_the_winter_sovereign | The Winter Sovereign | F2 | `ENEMIES-lords.md` line 395 |
| attack_la5_the_winter_sovereign_glacier_draws_in | Glacier Draws In | enemy_la5_the_winter_sovereign | The Winter Sovereign | F3 | `ENEMIES-lords.md` line 406 |
| attack_la5_the_winter_sovereign_low_diamonds | Low Diamonds | enemy_la5_the_winter_sovereign | The Winter Sovereign | F4 | `ENEMIES-lords.md` line 417 |
| attack_la5_the_winter_sovereign_glass_faults | Glass Faults | enemy_la5_the_winter_sovereign | The Winter Sovereign | F5 | `ENEMIES-lords.md` line 428 |
| attack_la5_the_winter_sovereign_avalanche_gate | Avalanche Gate | enemy_la5_the_winter_sovereign | The Winter Sovereign | F6 | `ENEMIES-lords.md` line 439 |
| attack_la5_the_winter_sovereign_crown_of_rime | Crown of Rime | enemy_la5_the_winter_sovereign | The Winter Sovereign | F7 | `ENEMIES-lords.md` line 450 |
| attack_la6_the_ashen_monarch_furnace_lance | Furnace Lance | enemy_la6_the_ashen_monarch | The Ashen Monarch | A1 | `ENEMIES-lords.md` line 473 |
| attack_la6_the_ashen_monarch_iron_thurible | Iron Thurible | enemy_la6_the_ashen_monarch | The Ashen Monarch | A2 | `ENEMIES-lords.md` line 484 |
| attack_la6_the_ashen_monarch_bellows_close | Bellows Close | enemy_la6_the_ashen_monarch | The Ashen Monarch | A3 | `ENEMIES-lords.md` line 495 |
| attack_la6_the_ashen_monarch_rake_the_furnace | Rake the Furnace | enemy_la6_the_ashen_monarch | The Ashen Monarch | A4 | `ENEMIES-lords.md` line 506 |
| attack_la6_the_ashen_monarch_ember_litany | Ember Litany | enemy_la6_the_ashen_monarch | The Ashen Monarch | A5 | `ENEMIES-lords.md` line 517 |
| attack_la6_the_ashen_monarch_hung_chain | Hung Chain | enemy_la6_the_ashen_monarch | The Ashen Monarch | A6 | `ENEMIES-lords.md` line 528 |
| attack_la6_the_ashen_monarch_last_draught | Last Draught | enemy_la6_the_ashen_monarch | The Ashen Monarch | A7 | `ENEMIES-lords.md` line 539 |
| attack_la7_the_gloaming_queen_thorn_courtesy | Thorn Courtesy | enemy_la7_the_gloaming_queen | The Gloaming Queen | G1 | `ENEMIES-lords.md` line 562 |
| attack_la7_the_gloaming_queen_mirror_court | Mirror Court | enemy_la7_the_gloaming_queen | The Gloaming Queen | G2 | `ENEMIES-lords.md` line 573 |
| attack_la7_the_gloaming_queen_bad_ground_for_dancing | Bad Ground for Dancing | enemy_la7_the_gloaming_queen | The Gloaming Queen | G3 | `ENEMIES-lords.md` line 584 |
| attack_la7_the_gloaming_queen_loose_the_pale_hunt | Loose the Pale Hunt | enemy_la7_the_gloaming_queen | The Gloaming Queen | G4 | `ENEMIES-lords.md` line 595 |
| attack_la7_the_gloaming_queen_kindly_lie | Kindly Lie | enemy_la7_the_gloaming_queen | The Gloaming Queen | G5 | `ENEMIES-lords.md` line 606 |
| attack_la7_the_gloaming_queen_thorn_through_glass | Thorn Through Glass | enemy_la7_the_gloaming_queen | The Gloaming Queen | G6 | `ENEMIES-lords.md` line 617 |
| attack_la7_the_gloaming_queen_silver_footfall | Silver Footfall | enemy_la7_the_gloaming_queen | The Gloaming Queen | G7 | `ENEMIES-lords.md` line 628 |
| attack_la7_the_gloaming_queen_last_court | Last Court | enemy_la7_the_gloaming_queen | The Gloaming Queen | G8 | `ENEMIES-lords.md` line 639 |
| attack_la8_the_dawn_archon_justiciar_point | Justiciar Point | enemy_la8_the_dawn_archon | The Dawn Archon | R1 | `ENEMIES-lords.md` line 662 |
| attack_la8_the_dawn_archon_divide_the_terrace | Divide the Terrace | enemy_la8_the_dawn_archon | The Dawn Archon | R2 | `ENEMIES-lords.md` line 673 |
| attack_la8_the_dawn_archon_procession_of_blades | Procession of Blades | enemy_la8_the_dawn_archon | The Dawn Archon | R3 | `ENEMIES-lords.md` line 684 |
| attack_la8_the_dawn_archon_marble_sentence | Marble Sentence | enemy_la8_the_dawn_archon | The Dawn Archon | R4 | `ENEMIES-lords.md` line 695 |
| attack_la8_the_dawn_archon_the_three_edicts | The Three Edicts | enemy_la8_the_dawn_archon | The Dawn Archon | R5 | `ENEMIES-lords.md` line 706 |
| attack_la8_the_dawn_archon_first_light | First Light | enemy_la8_the_dawn_archon | The Dawn Archon | R6 | `ENEMIES-lords.md` line 717 |
| attack_la8_the_dawn_archon_hinge_line | Hinge Line | enemy_la8_the_dawn_archon | The Dawn Archon | R7 | `ENEMIES-lords.md` line 728 |
| attack_la8_the_dawn_archon_a_terrace_apart | A Terrace Apart | enemy_la8_the_dawn_archon | The Dawn Archon | R8 | `ENEMIES-lords.md` line 739 |

## Names the plan lacks

None: every named elite has two named attack cards and every lord has named cards.

## The attack named on each phase of a lord's entry (RULINGS-G2 P2C-61 (d))

STATED `lead/g2/part2/PART2-CORRECTIONS-2.md` P2C-61 (d): each phase names the first card of its order that no earlier phase used; Phase III names the signature as well where that is another card. MEASURED by this script: the rule, run on the eight `Fight order` lines of `ENEMIES-lords.md`, gives the lines below; they are the ruling's own eight lines, name for name. A layout reads them from `strings.lord_phases()`.

| Lord | Phase I | Phase II | Phase III | Fight order |
|---|---|---|---|---|
| Castellan Vane | Gate Sweep (V1) | Pike Wall (V3) | Banner Reversal (V5) and Last Gate (V4) | `ENEMIES-lords.md` line 54 |
| The Horned Warden | Antler Rush (W1) | Call the Hunt (W4) | Crown in the Oak (W6) | `ENEMIES-lords.md` line 133 |
| The Drowned Baron | Anchor Fall (B1) | Undertow Mooring (B4) | Empty Basin (B6) and The Toll Returns (B5) | `ENEMIES-lords.md` line 211 |
| Pharaoh of Dust | Twin Pillar Sight (D1) | Beneath the Crown (D3) | Crossed Horizons (D5) and Pillars of the Last Door (D7) | `ENEMIES-lords.md` line 289 |
| The Winter Sovereign | Boreal Sweep (F1) | Glacier Draws In (F3) | Glass Faults (F5) and Crown of Rime (F7) | `ENEMIES-lords.md` line 378 |
| The Ashen Monarch | Furnace Lance (A1) | Hung Chain (A6) | Ember Litany (A5) and Last Draught (A7) | `ENEMIES-lords.md` line 467 |
| The Gloaming Queen | Thorn Courtesy (G1) | Loose the Pale Hunt (G4) | Silver Footfall (G7) and Last Court (G8) | `ENEMIES-lords.md` line 556 |
| The Dawn Archon | Justiciar Point (R1) | Marble Sentence (R4) | A Terrace Apart (R8) and First Light (R6) | `ENEMIES-lords.md` line 656 |

## A spelling ruled and not yet in the plan (RULINGS-G2 P2C-61 (b))

- `Judgment Halberd-Cross` (`ENEMIES-elites.md` line 516) is shown as `Judgement Halberd-Cross`: RULINGS-G2 P2C-61 (b): spelled as the weapon `Thurible of Judgement` is; the shown words are British. The table above and `{attack}` carry the ruled word; the ID follows it.
- A row for the plan: every `Judgment` becomes `Judgement`. MEASURED by this script, the word stands 7 times on 7 lines: `ENEMIES-elites.md` line 500, `ENEMIES-elites.md` line 503, `ENEMIES-elites.md` line 516, `ENEMIES-elites.md` line 582, `ENEMIES-elites.md` line 612, `ENEMIES-elites.md` line 615, `ENEMIES-rosters.md` line 917.
