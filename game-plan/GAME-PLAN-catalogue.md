# Dusk Knight: Store, Stable, achievements and Bestiary

This list owns the names and the joins between the Store, Outfitter, Stable, Codex and save. It does not change any rule in Systems, the exact rules, Balance or the enemy plans. Names read from art are in backticks where exact lettering matters. Names without a source name, all IDs and any new assignments are PROPOSAL. A thing that belongs to a pack names its pack in its entry, stands after the base things of its kind, and is never sold for gold; no thing in this list belongs to a pack, since no pack is designed (`PACKS.md` sections 8 and 10, LR516).

## Store and Outfitter

Order (LR7, exact rules I8): Weapons, Armour, Dyes, Banners, Card Frames, Horse Cloth. The tables give the list order inside each tab. Availability means a row can be bought if the wallet can pay; it does not mean owned. Use the same ID and unlock state in Store and Outfitter. A deed item has no gold purchase: show `ACHIEVEMENT` with task and count. Weapon offers use the same purchase and reveal checks in Loadout as in the Store (exact rules E1 to E5 and I8).

All prices are gold. Read values at runtime from `BALANCE.md`: `price_starter_weapon`, `price_found_weapon_base`, `price_found_weapon_step`, `price_armour_sets`, `price_dye`, `price_finish_dye`, `price_banner`, `price_card_frame` and `price_horse_cloth`. The amounts here are the start values, not a second price system. Each tab has an owned default with no Buy action. The five cosmetic defaults are selectable in the Outfitter to undo a look. No cosmetic changes stats, occupies a weapon or relic slot, or changes a warning mark. Card borders carry no meaning: keep rank pips, labelled kind and state badges and partner icons separate (LR8). There are no rarity borders.

### Weapons

Three other starters are buyable from the start. All four starters can appear in the run card pool even before their purchase. The eight found weapons use the first displayed loan hand to reveal their offer, not the first clear or the first selection (LR23). Names are the full card names in Systems section 4. The icon codes are the individual art tiles, not extra unlocks.

| ID | Shown name | Look | Picture | Opened by | Price (gold) |
|---|---|---|---|---|---:|
| greatsword | Greatsword | Broad two-handed blade for alternating front cuts. | WE1-1 | Owned from start, starter | 0 |
| knight_lance | Knight's Lance | Long steel lance with a pennon, lowered at speed. | WE1-2 | Start, starter | 200 |
| spiked_flail | Spiked Flail | Spiked iron ball on a linked chain. | WE1-3 | Start, starter | 200 |
| longbow | Longbow | Tall wooden bow and a cold-tipped arrow. | WE1-4 | Start, starter | 200 |
| pyre_nova | Pyre Nova | An expanding ring of orange fire. | WE3-2 | Reveal in LA1 level 5 | 400 |
| rune_stones | Rune Stones | Chipped stones with bright storm runes. | WE3-4 | Reveal in LA1 level 8 | 400 |
| iron_snares | Iron Snares | Toothed iron traps left in the rider's wake. | WE4-3 | Reveal in LA2 level 3 | 550 |
| plague_mire | Plague Mire | Green-purple pools that stain the ground. | WE5-3 | Reveal in LA3 level 3 | 700 |
| cinder_hatchets | Cinder Hatchets | A fan of iron hatchets with ember edges. | WE4-1 | Reveal in LA4 level 3 | 850 |
| rime_glaive | Rime Glaive | A curved throwing blade rimed with ice. | WE4-2 | Reveal in LA5 level 3 | 1,000 |
| saints_ray | Saint's Ray | A thin gold-white beam that sweeps outward. | WE5-2 | Reveal in LA6 level 3 | 1,150 |
| storm_falcons | Storm Falcons | Spectral storm birds diving on prey. | WE5-1 | Reveal in LA7 level 3 | 1,300 |

### Armour

PROPOSAL: bind each set to the ladder entry with its listed price. The first two land sets use the amounts drawn on UI16-2. The four independent sets allow a rider to buy a look before beating a lord, and the land sets still become more costly as the rider goes on. CO2-4 and CO2-5 are body studies, not inventory. Land armour is not awarded for clearing a land: its offer opens, then costs gold. Knight's Plate, Winged Helm, Crown of Swords and Crowned Marshal are working names (PROPOSAL).

| ID | Shown name | Look | Picture | Opened by | Price (gold) |
|---|---|---|---|---|---:|
| armour_default | Knight's Plate | Base steel plate, plain gold trim, crimson plume and sunburst cloak. | KN1-1 | Owned from start | 0 |
| armour_borderland_keep | Borderland Keep | Battlement crest, square shoulders and plain gold-edged steel. | CO1-1 | First clear LA1 level 10 | 600 |
| armour_blackwood_weald | Blackwood Weald | Dark bronze-green plate under an antler crest and oak-leaf shoulders. | CO1-2 | First clear LA2 level 10 | 900 |
| armour_blighted_mire | Blighted Mire | Pewter kettle brim, reed tuft and trailing oilcloth. | CO1-3 | First clear LA3 level 10 | 1,000 |
| armour_scorched_wastes | Scorched Wastes | Sand-gold lamellar, high wrapped helm and sail-wide cloak. | CO1-4 | First clear LA4 level 10 | 1,100 |
| armour_frostpeak_pass | Frostpeak Pass | Pale steel fins, broad white fur shoulders and a fur-edged cloak. | CO1-5 | First clear LA5 level 10 | 1,200 |
| armour_ashen_citadel | Ashen Citadel | Blackened steel, flame spike and swept dragon-scale shoulders. | CO1-6 | First clear LA6 level 10 | 1,400 |
| armour_fae_court | Fae Court | Seed-shell helm, curled jade petal shoulders and long split cloak. | CO9-6 | First clear LA7 level 10 | 1,500 |
| armour_winged_lancer | Winged Lancer | Low sallet and two banks of horizontal silver shoulder feathers. | CO9-2 | First clear LA8 level 10 | 1,500 |
| armour_tourney_champion | Tourney Champion | Single high half-moon jousting guard with gold-and-ivory edging. | CO9-1 take 2 | Start | 700 |
| armour_lion_knight | Lion Knight | Broad bronze lion mask inside a blunt scalloped mane. | CO9-3 | Start | 1,300 |
| armour_raven_knight | Raven Knight | Beaked blue-black visor, narrow stepped shoulders. | CO9-4 | Start | 1,500 |
| armour_old_legion | Old Legion | Square transverse brush crest and broad overlapping pewter bands. | CO9-5 | Start | 800 |
| armour_winged_helm | Winged Helm | Steel helmet wings, doubled cloak and high crimson pennant. | CO2-1 | achievement_unscathed | None |
| armour_crown_of_swords | Crown of Swords | Sword-blade crown, bladed shoulders and two sheathed swords. | CO2-2 | achievement_forge_master | None |
| armour_crowned_marshal | Crowned Marshal | Raised gold coronet, double plume and trailing three-sun cloak. | CO2-3 | achievement_dawnbringer | None |
| armour_dragonslayer | Dragonslayer | Fossil-ivory dragon jaw with three teeth over a dark shoulder. | CO10-1 | achievement_all_six_ablaze | None |
| armour_sunward_paladin | Sunward Paladin | Broad linked fan of gilded sun rays behind a closed silver helm. | CO10-2 | achievement_bound_in_union | None |
| armour_gravewarden | Gravewarden | Black hood and one box lantern hung from a crooked back pole. | CO10-3 | achievement_rider_of_every_beast | None |

### Dyes

PROPOSAL: ten at the plain price and ten at the finish price preserve Balance's ladder and the twenty drawn looks. The higher tier is eight material finishes and two patterned dyes, matte yellow and black and quartered black and white. The three prize dyes each have two reference tiles, not two items. Show both in preview; wear the crimson-cloak look by default. Brandon picks whether to use the matching cloak after seeing both. Neither changes the plume, horse cloth or armour outline.

| ID | Shown name | Look | Picture | Opened by | Price (gold) |
|---|---|---|---|---|---:|
| dye_default | Original Colours | Keeps the selected armour's original painted materials and trim, including base steel and gold on Knight's Plate. | KN1-1 on base; selected armour otherwise | Owned from start | 0 |
| dye_steel | Steel dye | Mirror silver plate and plain silver edging. | CO3-1 | Start | 250 |
| dye_fire | Fire dye | Burnt orange steel with gold-white edges. | CO3-2 | Start | 250 |
| dye_frost | Frost dye | Ice-white plate shaded and edged in glacier cyan. | CO3-3 | Start | 250 |
| dye_storm | Storm dye | Deep indigo-blue steel with white-blue forked edging. | CO3-4 | Start | 250 |
| dye_holy | Holy dye | Cream enamel with cream-gold rim and amber sunburst rivets. | CO3-5 | Start | 250 |
| dye_blight | Blight dye | Chartreuse plate with bog-violet thorn trim. | CO3-6 | Start | 250 |
| dye_azure_and_gold | Azure and gold | Saturated azure plate and polished warm gold edging. | CO11-1 | Start | 250 |
| dye_forest_green_and_silver | Forest green and silver | Deep evergreen enamel with cold silver borders. | CO11-2 | Start | 250 |
| dye_sand_and_turquoise | Sand and turquoise | Matte sand-beige plate with deep turquoise trim. | CO11-3 | Start | 250 |
| dye_royal_purple_and_silver | Royal purple and silver | Blue-violet plate and pearl-silver edging. | CO11-4 | Start | 250 |
| dye_tarnished | Tarnished finish | Pitted dark pewter, brown rust and green in old brass trim. | CO4-1 | Start | 400 |
| dye_gilded | Gilded finish | Deep yellow gold with engraved scrolls and bronze trim. | CO4-2 | Start | 400 |
| dye_blackened | Blackened finish | Satin blue-black steel with pale worn edges. | CO4-3 | Start | 400 |
| dye_pale_bone | Pale bone finish | Yellowed ivory grain, fine cracks and dark horn trim. | CO4-4 | Start | 400 |
| dye_yellow_and_black | Yellow and black | Matte lemon enamel with a broad black iron rim. | CO11-5 | Start | 400 |
| dye_black_and_white | Black and white dye, quartered | Porcelain and jet-black quarters with reversed trim. | CO11-6 | Start | 400 |
| dye_verdigris_copper | Verdigris copper | Aged copper with large jade oxide patches and rubbed corners. | CO12-1 | Start | 400 |
| dye_damascus_steel | Patterned Damascus steel | Alternating graphite and silver water-grain bands. | CO12-2 | Start | 400 |
| dye_hammered_bronze | Hammered bronze | Dark bronze with broad shallow dents and rubbed orange edges. | CO12-3 | Start | 400 |
| dye_weathered_stone | Weathered stone | Dry pale limestone plates, weathered veins and slate trim. | CO12-4 | Start | 400 |
| dye_galaxy | Galaxy dye | Midnight blue enamel, a turquoise sweep and small white stars. | CO13-1 crimson cloak; CO13-2 matching cloak | achievement_slayer_of_hosts | None |
| dye_many_coloured | Many-coloured dye | Jewel-coloured plate blocks edged in black enamel. | CO13-3 crimson cloak; CO13-4 matching cloak | achievement_keeper_of_the_bestiary | None |
| dye_obsidian_ember | Obsidian Ember dye | Charcoal-obsidian with narrow amber seams. | CO13-5 crimson cloak; CO13-6 matching cloak | achievement_unbroken_oath | None |

### Banners

The numbered labels in CO5 and CO6 are art slots, not final product names. The names below are PROPOSAL. Each banner keeps the same shallow swallowtail so the emblem is the first thing the player sees.

| ID | Shown name | Look | Picture | Opened by | Price (gold) |
|---|---|---|---|---|---:|
| banner_default | Crimson Standard | Gold sunburst on crimson; use the base emblem on the same shallow swallowtail. | KN1-1 emblem; stock banner tile to draw | Owned from start | 0 |
| banner_charging_boar | Charging Boar | Black boar on diagonal gold and oxblood. | CO5-1 | Start | 200 |
| banner_white_tower | White Tower | Bone-white tower across slate and charcoal. | CO5-2 | Start | 200 |
| banner_silver_crescent | Silver Crescent | Upturned silver moon on midnight blue and black. | CO5-3 | Start | 200 |
| banner_black_raven | Black Raven | Spread raven over a bone-and-ochre chevron. | CO5-4 | Start | 200 |
| banner_golden_stag | Golden Stag | Gold antlers below a black band on forest green. | CO5-5 | Start | 200 |
| banner_silver_wolf | Silver Wolf | Raised silver wolf above a wavy red-black seam. | CO5-6 | Start | 200 |
| banner_upright_bear | Upright Bear | Black bear rising across ochre and rust. | CO6-1 | Start | 200 |
| banner_gold_key | Gold Key | Slanting gold key over deep teal and black. | CO6-2 | Start | 200 |
| banner_smiths_anvil | Smith's Anvil | Silver anvil over rust-and-charcoal quarters. | CO6-3 | Start | 200 |
| banner_broad_oak | Broad Oak | Dark green oak above pale bone and earth. | CO6-4 | Start | 200 |
| banner_white_horseshoe | White Horseshoe | Bone-white shoe over navy and steel stripes. | CO6-5 | Start | 200 |
| banner_coiled_serpent | Coiled Serpent | Gold snake crossing an olive-black zigzag. | CO6-6 | Start | 200 |

### Card Frames

The CO7 slots are numbered, so these display names are PROPOSAL, including the stock Standard Frame. Adapt the drawn borders to the approved card kit without moving its inner content.

| ID | Shown name | Look | Picture | Opened by | Price (gold) |
|---|---|---|---|---|---:|
| card_frame_default | Standard Frame | Clean dark border and warm gold trim from the main kit. | UI17-1 kit; updated card border to draw | Owned from start | 0 |
| card_frame_riveted_iron | Riveted Iron | Dark plates and heavy square corner brackets. | CO7-1 | Start | 400 |
| card_frame_carved_oak | Carved Oak | Leaf and acorn relief beneath iron corner straps. | CO7-2 | Start | 400 |
| card_frame_gold_filigree | Gold Filigree | Fine gold curls over black enamel, with amber corners. | CO7-3 | Start | 400 |
| card_frame_castle_stone | Castle Stone | Weathered masonry, mossy joints and battlements. | CO7-4 | Start | 400 |
| card_frame_stitched_leather | Stitched Leather | Tooled brown leather with brass studs and caps. | CO7-5 | Start | 400 |
| card_frame_antler_bone | Antler Bone | Pale bone strips and short dark tines above. | CO7-6 | Start | 400 |

### Horse Cloth

The CO8 slots are numbered, so these names are PROPOSAL. The same palette and embroidery choice follows the selected mount's fitted cloth. CO8-1 is stock and never sold, so no rider can buy the default twice.

| ID | Shown name | Look | Picture | Opened by | Price (gold) |
|---|---|---|---|---|---:|
| horse_cloth_crimson_sunbursts | Crimson Sunbursts | Warm crimson with gold sunbursts and a braided scalloped hem. | CO8-1 | Owned from start | 0 |
| horse_cloth_midnight_chevrons | Midnight Chevrons | Midnight blue with a silver band and low silver chevrons. | CO8-2 | Start | 300 |
| horse_cloth_pine_leaves | Pine Leaves | Pine green with a paired-leaf gold stem at the hem. | CO8-3 | Start | 300 |
| horse_cloth_amber_steps | Amber Steps | Amber ochre with a charcoal stepped border. | CO8-4 | Start | 300 |
| horse_cloth_ivory_loops | Ivory Loops | Warm ivory and looped deep-teal stitching. | CO8-5 | Start | 300 |
| horse_cloth_copper_lozenges | Copper Lozenges | Slate-violet folds over a matte copper diamond hem. | CO8-6 | Start | 300 |

## Stable

The first clear is the committed level 10 victory. No mount is sold or changes stats. The Stable order below matches the order earned. Land 7's slot keeps the ID `mount_ninth` so a save or deed does not break if the working name changes. War Wolf is the working name under LR16, not the Look's older Dire Wolf label, and White Hart is the working name under LR111 (low risk as a working name, not cleared).

Every lord level Clear records the mount ridden on its receipt as `mount_used_id`, including the starting Destrier (LR84, exact rules G4, G5 and H5). A first clear may also record a new mount in the separate `mount_awarded_id` field. A mount awarded but not ridden does not advance Rider of Every Beast.

| ID | Shown name | Look | Picture | Opened by |
|---|---|---|---|---|
| mount_destrier | Destrier | Chestnut warhorse in the base tack. | MO1-1 | Start |
| mount_giant_boar | Giant Boar | Thick-set brown boar with broad ivory tusks. | MO7-1 | First clear LA1 level 10, Castellan Vane |
| mount_war_wolf | War Wolf | Broad-chested grey-brown war wolf. | MO4-1 | First clear LA2 level 10, The Horned Warden |
| mount_aurochs | Aurochs | Heavy wild ox with long curved horns. | MO2-2 | First clear LA3 level 10, The Drowned Baron |
| mount_sabre_cat | Sabre Cat | Spotted cat with long pale sabres. | MO9-3 | First clear LA4 level 10, Pharaoh of Dust |
| mount_war_bear | War Bear | Ivory-white bear with heavy shoulders. | MO5-3 | First clear LA5 level 10, The Winter Sovereign |
| mount_wingless_drake | Wingless Drake | Grounded drake in ember red. | MO14-2 | First clear LA6 level 10, The Ashen Monarch |
| mount_ninth | White Hart | Ivory-white hart with wide branching pale antlers. | MO15-1 (the working picture, LR233; the second take is MO16-1 and the pick is Brandon's, LR225 (3)) | First clear LA7 level 10, The Gloaming Queen |
| mount_gryphon | Gryphon | Pale-grey gryphon, riding on the ground with folded wings. | MO12-3 | First clear LA8 level 10, The Dawn Archon |

White Hart (MO15-1) is Land 7's mount, recommended by Project Planner from the six MO15 candidates (LR72) and approved by Brandon with the Round 5 report on Nov 29, 2026 (LR111). Like every mount, it is a cosmetic look with unchanged riding stats. MO15-1 is the working picture (LR233). The second take, MO16-1, is drawn; both takes meet the six-place mutation clearance check in `GAME-PLAN-systems.md` section 7 as now worded (LR225), and which of the two is the picture is Brandon's to pick (LR225 (3)). White Hart is a low-risk working name and has not had trademark clearance. The three rejected mounts do not return.

## Achievements

PROPOSAL names and IDs follow Systems section 10 and terminal settlement in exact rules G4, G5 and H5. Treat an ID set as a distinct count, not the number of events. Add committed run evidence at settlement, once per run receipt. Evidence from committed chest or stage events survives a lost or ended run where the deed has no Clear requirement. Clear-required deeds use only a Clear receipt. Never grant on a preview; grant each prize once outside the gold payout. The achievement row and prize tile show the same progress; cap any displayed count at the target while retaining the underlying tally. The text file owns phrase templates.

| ID | Shown name | Count test | Target and unit | Also show count on | Reward ID |
|---|---|---|---|---|---|
| achievement_forge_master | Forge Master | Count different base weapon IDs evolved through committed chest collections. A fusion alone is not an evolution. | 18 weapon IDs | Armoury header, Results on change | armour_crown_of_swords |
| achievement_bound_in_union | Bound in Union | Count different fusion IDs made through committed chest collections. | 6 fusion IDs | Armoury fusion page, Results on change | armour_sunward_paladin |
| achievement_unscathed | Unscathed | At least one Clear receipt with zero hits taken in that run, per Systems. Iron Bulwark's blocked hit is not a hit. | 1 qualifying clear | Pause shows hits this run, Results on change | armour_winged_helm |
| achievement_all_six_ablaze | All Six Ablaze | Highest number of different element lines at stage 3 together in one settled run. A fusion sets both parent lines to stage 3. | `achievement_all_lines_count`, 6 lines | Stable header, Results on change | armour_dragonslayer |
| achievement_rider_of_every_beast | Rider of Every Beast | Count distinct `mount_used_id` values on committed level 10 Clear receipts across all lands. Include the starting Destrier. Replays work; the same ridden mount never adds twice. Ignore `mount_awarded_id`. | 9 ridden mount IDs from the Stable roster | Stable, Results on change | armour_gravewarden |
| achievement_dawnbringer | Dawnbringer | Count different campaign level IDs with a Clear receipt. | 80 level IDs | World map header | armour_crowned_marshal |
| achievement_slayer_of_hosts | Slayer of Hosts | Lifetime true rider kills under G4 through the terminal tick. Boss helpers, scripted clears and escapes do not add. | `achievement_kill_total`, 250,000 kills | Bestiary header | dye_galaxy |
| achievement_keeper_of_the_bestiary | Keeper of the Bestiary | Count different Bestiary body IDs with a true kill under G4. Tougher, veteran and stronger forms and later phases share the body's ID. | 176 body IDs from the Bestiary roster (LR65) | Bestiary header | dye_many_coloured |
| achievement_unbroken_oath | Unbroken Oath | Count different lord body IDs beaten on a Clear receipt with zero Revive uses in that run. Buying the permanent Revive does not count as use. In the store build from version 1.1, a rise by an ad counts as a use (LR513 S13; `STORES.md` section 11). | 8 lord IDs | World map lord banners, Results on change | dye_obsidian_ember |

For All Six Ablaze the three-fusion route is Unbroken Charge, The Wild Hunt and Comet Flail. It uses six distinct lines. This is a completion route, not an extra condition. Roster targets are not independent tuning knobs: derive the 18 base weapons, six fusion IDs, nine mount IDs, 80 campaign level IDs, eight lord IDs and 176 distinct Bestiary body IDs from their own lists. Unscathed is a yes or no check, shown as zero or one clear.

## Armoury and build IDs

PROPOSAL: use the same base IDs in cards, saves, achievement progress, Armoury and the Store. These IDs are independent of every label and setting. Names and recipes follow Systems section 4, weapon settings follow `BALANCE-weapons.md`, and relic and mutation setting joins follow `BALANCE-build.md`. Here the relic IDs are the exact `relic_*` keys in the rank table, and the 18 mutation IDs use the exact `mutation_<line>_<stage_name>` keys in the stage table. Cosmetic IDs are never combat IDs.

| Base ID | Shown name | Evolved ID | Evolved name |
|---|---|---|---|
| greatsword | Greatsword | evolved_crimson_oath | Crimson Oath |
| knight_lance | Knight's Lance | evolved_sunderlance | Sunderlance |
| spiked_flail | Spiked Flail | evolved_morning_star_of_ruin | Morning Star of Ruin |
| longbow | Longbow | evolved_bow_of_the_long_winter | Bow of the Long Winter |
| fireball | Fireball | evolved_hellfire_barrage | Hellfire Barrage |
| cinder_hatchets | Cinder Hatchets | evolved_wildfire_volley | Wildfire Volley |
| pyre_nova | Pyre Nova | evolved_pyre_of_kings | Pyre of Kings |
| frost_horn | Frost Horn | evolved_horn_of_the_long_winter | Horn of the Long Winter |
| rime_glaive | Rime Glaive | evolved_winters_crescent | Winter's Crescent |
| iron_bulwark | Iron Bulwark | evolved_aegis_of_the_last_keep | Aegis of the Last Keep |
| iron_snares | Iron Snares | evolved_maw_of_the_pit | Maw of the Pit |
| thunder_bell | Thunder Bell | evolved_doom_bell | Doom Bell |
| rune_stones | Rune Stones | evolved_wyrd_stones | Wyrd Stones |
| storm_falcons | Storm Falcons | evolved_storm_eagles | Storm Eagles |
| censer | Censer | evolved_thurible_of_judgement | Thurible of Judgement |
| saints_ray | Saint's Ray | evolved_eye_of_dawn | Eye of Dawn |
| blight_curse | Blight Curse | evolved_pestilence | Pestilence |
| plague_mire | Plague Mire | evolved_drowned_fen | Drowned Fen |

| Fusion ID | Shown name | Parent IDs |
|---|---|---|
| unbroken_charge | Unbroken Charge | knight_lance, iron_bulwark |
| stormward_snares | Stormward Snares | thunder_bell, iron_snares |
| frostfire_maelstrom | Frostfire Maelstrom | pyre_nova, frost_horn |
| the_wild_hunt | The Wild Hunt | storm_falcons, longbow |
| cathedral_of_dawn | Cathedral of Dawn | censer, saints_ray |
| comet_flail | Comet Flail | spiked_flail, fireball |

## Bestiary

One entry per named body (LR65). Stable IDs are scoped to a land and entity, not a form. A more dangerous form, phase or a regular with an elite rim never creates an extra entry. A true kill of any eligible form reveals its body and increments that body's count; it does not unlock another body. Use the body source for its lore and class, Balance for numbers, and the art column for the portrait. Use a dark silhouette until the first true kill. A Runner's escape is not a kill, and boss helpers do not reveal entries (exact rules G4). Projected additional portraits are drawn under the existing body entry.

Source abbreviations: `R` is `ENEMIES-rosters.md`, `E` is `ENEMIES-elites.md`, `B` is `ENEMIES-bosses.md`, `C` is the matching land file in `boss-cards/`, `L` is `ENEMIES-lords.md` and `T` is `GAME-PLAN-text.md`. A number after R or E is its numbered body heading. C cites the exact Shown name heading. L cites the land and Shown name heading. A parent picture is an art reference, not a drawn giant portrait. For lore, use R's Bestiary entry for regulars and named elites, L's opening two sentences for lords, and T's two keyed sentences by body ID for bosses and giants.

[catalogue-generated-start]: #

MEASURED: 80 regulars, 16 named elites, 24 giants, 48 bosses, 8 lords: 176 bodies, 22 per land.

### LA1: Borderland Keep

| ID | Shown name | Land | Kind and role | Source and section | Base picture | Further pictures in the same entry |
|---|---|---|---|---|---|---|
| enemy_la1_boar_raider | Boar Raider | LA1 | Regular: Swarmer | R 1 | EN1-1 take 2 | Tougher: EN7-1; rim form: EN27-1 |
| enemy_la1_gargoyle_hound | Gargoyle Hound | LA1 | Regular: Pack Flanker | R 2 | EN1-2 take 2 | Tougher: EN7-2; rim form: EN27-2 |
| enemy_la1_ogre_knight | Ogre-Knight | LA1 | Regular: Heavy Shieldbearer | R 3 | EN1-3 take 2 | Tougher: EN7-3; rim form: EN11-1 |
| enemy_la1_brigand_crossbowman | Brigand Crossbowman | LA1 | Regular: Skirmisher | R 4 | EN1-4 take 2 | Tougher: EN7-4; rim form: EN11-2 |
| enemy_la1_siege_sapper | Siege Sapper | LA1 | Regular: Sapper | R 5 | EN1-5 take 2 | Tougher: EN7-5; rim form: EN11-3 |
| enemy_la1_warhorn_herald | Warhorn Herald | LA1 | Regular: War Banner | R 6 | EN2-1 | Tougher: EN8-1; rim form: EN27-3 |
| enemy_la1_battering_rammer | Battering Rammer | LA1 | Regular: Telegraphed Charger | R 7 | EN2-2 | Tougher: EN8-2; rim form: EN11-4 |
| enemy_la1_rookery_gargoyle | Rookery Gargoyle | LA1 | Regular: Flier | R 8 | EN2-3 | Tougher: EN8-3; rim form: EN27-4 |
| enemy_la1_carrion_crow_swarm | Carrion Crow-Swarm | LA1 | Regular: Swarmer (event) | R 9 | EN2-4 | Tougher: EN8-4 |
| enemy_la1_camp_looter | Camp Looter | LA1 | Regular: Plunderer | R 10 | EN2-5 | Tougher: EN8-5 |
| enemy_la1_ironclad_captain | Ironclad Captain | LA1 | Named elite | R 11; E 1 | EN3-1 | Veteran: To draw |
| enemy_la1_houndmaster | Houndmaster | LA1 | Named elite | R 12; E 2 | EN3-2 | Veteran: To draw |
| enemy_la1_giant_boar_raider | Giant Boar Raider | LA1 | Giant: Swarmer | B 3; C; T | EN3-3 | Opening pose: To draw |
| enemy_la1_giant_gargoyle_hound | Giant Gargoyle Hound | LA1 | Giant: Pack Flanker | B 3; C; T | EN3-4 | Opening pose: To draw |
| enemy_la1_giant_battering_rammer | Giant Battering Rammer | LA1 | Giant: Telegraphed Charger | B 3; C; T | EN3-5 | Opening pose: To draw |
| enemy_la1_siege_breaker_ogre | Siege-Breaker Ogre | LA1 | Boss: Breaker | B 4.1; C; T | EN4-1 | Stronger: EN9-1 |
| enemy_la1_brigand_quarrelmaster | Brigand Quarrelmaster | LA1 | Boss: Marksman | B 4.1; C; T | EN4-2 | Stronger: EN9-2 |
| enemy_la1_powder_badger | Powder-Badger | LA1 | Boss: Bombardier | B 4.1; C; T | EN4-3 | Stronger: EN9-3 |
| enemy_la1_battlement_gargoyle | Battlement Gargoyle | LA1 | Boss: Skylord | B 4.1; C; T | EN5-1 | Stronger: EN10-1 |
| enemy_la1_skull_banner_warchief | Skull-Banner Warchief | LA1 | Boss: Warlord | B 4.1; C; T | EN5-2 | Stronger: EN10-2 |
| enemy_la1_fox_plunder_rider | Fox Plunder-Rider | LA1 | Boss: Runner | B 4.1; C; T | EN5-3 | Stronger: EN10-3 take 2 |
| enemy_la1_castellan_vane | Castellan Vane | LA1 | Lord | L | EN6 take 2, left (Phase I) | EN6 take 2, middle (Phase II), right (Phase III) |

### LA2: Blackwood Weald

| ID | Shown name | Land | Kind and role | Source and section | Base picture | Further pictures in the same entry |
|---|---|---|---|---|---|---|
| enemy_la2_briar_thrall | Briar Thrall | LA2 | Regular: Swarmer | R 13 | EN12-1 | Tougher: To draw |
| enemy_la2_dire_wolf | Dire Wolf | LA2 | Regular: Pack Flanker | R 14 | EN12-2 | Tougher: To draw |
| enemy_la2_barkskin_treant | Barkskin Treant | LA2 | Regular: Heavy Shieldbearer | R 15 | EN12-3 | Tougher: To draw |
| enemy_la2_thorn_archer | Thorn Archer | LA2 | Regular: Skirmisher | R 16 | EN12-4 | Tougher: To draw |
| enemy_la2_spore_puff | Spore Puff | LA2 | Regular: Sapper | R 17 | EN12-5 | Tougher: To draw |
| enemy_la2_bramble_pod | Bramble Pod | LA2 | Regular: Splitter | R 18 | EN13-1 | Tougher: To draw |
| enemy_la2_coven_hexer | Coven Hexer | LA2 | Regular: Summoner | R 19 | EN13-2 | Tougher: To draw |
| enemy_la2_night_owlkin | Night Owlkin | LA2 | Regular: Flier | R 20 | EN13-3 | Tougher: To draw |
| enemy_la2_root_creeper | Root Creeper | LA2 | Regular: Burrower | R 21 | EN13-4 | Tougher: To draw |
| enemy_la2_relic_stag | Relic Stag | LA2 | Regular: Plunderer | R 22 | EN13-5 | Tougher: EN79-5 |
| enemy_la2_alpha_dire_wolf | Alpha Dire Wolf | LA2 | Named elite | R 23; E 3 | EN22-1 | Veteran: To draw |
| enemy_la2_elder_briar_witch | Elder Briar Witch | LA2 | Named elite | R 24; E 4 | EN22-2 | Veteran: To draw |
| enemy_la2_giant_briar_thrall | Giant Briar Thrall | LA2 | Giant: Swarmer | B 3; C; T | To draw (parent EN12-1) | Opening pose: To draw |
| enemy_la2_giant_dire_wolf | Giant Dire Wolf | LA2 | Giant: Pack Flanker | B 3; C; T | To draw (parent EN12-2) | Opening pose: To draw |
| enemy_la2_giant_barkskin_treant | Giant Barkskin Treant | LA2 | Giant: Heavy Shieldbearer | B 3; C; T | To draw (parent EN12-3) | Opening pose: To draw |
| enemy_la2_hollow_sentinel | Hollow Sentinel | LA2 | Boss: Breaker | B 4.2; C; T | EN22-3 | Stronger: To draw |
| enemy_la2_briar_huntmistress | Briar Huntmistress | LA2 | Boss: Marksman | B 4.2; C; T | To draw | Stronger: To draw |
| enemy_la2_rotcap_sporemother | Rotcap Sporemother | LA2 | Boss: Bombardier | B 4.2; C; T | To draw | Stronger: To draw |
| enemy_la2_hollowmoon_owl | Hollowmoon Owl | LA2 | Boss: Skylord | B 4.2; C; T | To draw | Stronger: To draw |
| enemy_la2_wolfmother_thane | Wolfmother Thane | LA2 | Boss: Warlord | B 4.2; C; T | To draw | Stronger: To draw |
| enemy_la2_reliquary_hart | Reliquary Hart | LA2 | Boss: Runner | B 4.2; C; T | To draw | Stronger: To draw |
| enemy_la2_the_horned_warden | The Horned Warden | LA2 | Lord | L | EN22-4, Phase I | Phases II and III: To draw |

### LA3: Blighted Mire

| ID | Shown name | Land | Kind and role | Source and section | Base picture | Further pictures in the same entry |
|---|---|---|---|---|---|---|
| enemy_la3_bog_drowned | Bog Drowned | LA3 | Regular: Swarmer | R 25 | EN14-1 | Tougher: To draw |
| enemy_la3_marsh_leech | Marsh Leech | LA3 | Regular: Pack Flanker | R 26 | EN14-2 | Tougher: To draw |
| enemy_la3_mire_troll | Mire Troll | LA3 | Regular: Heavy Shieldbearer | R 27 | EN14-3 | Tougher: To draw |
| enemy_la3_venom_toad | Venom Toad | LA3 | Regular: Skirmisher | R 28 | EN14-4 | Tougher: To draw |
| enemy_la3_bloat_corpse | Bloat Corpse | LA3 | Regular: Sapper | R 29 | EN14-5 | Tougher: To draw |
| enemy_la3_leech_broodmother | Leech Broodmother | LA3 | Regular: Splitter | R 30 | EN15-1 | Tougher: To draw |
| enemy_la3_swamp_hag | Swamp Hag | LA3 | Regular: War Banner | R 31 | EN15-2 | Tougher: To draw |
| enemy_la3_plague_mosquito | Plague Mosquito | LA3 | Regular: Flier | R 32 | EN15-3 | Tougher: To draw |
| enemy_la3_mud_lurker | Mud Lurker | LA3 | Regular: Burrower | R 33 | EN15-4 | Tougher: To draw |
| enemy_la3_sunken_peddler | Sunken Peddler | LA3 | Regular: Plunderer | R 34 | EN15-5 | Tougher: To draw |
| enemy_la3_bile_belly_troll | Bile-Belly Troll | LA3 | Named elite | R 35; E 5 | EN23-1 | Veteran: To draw |
| enemy_la3_coven_mire_witch | Coven Mire-Witch | LA3 | Named elite | R 36; E 6 | EN23-2 | Veteran: To draw |
| enemy_la3_giant_bog_drowned | Giant Bog Drowned | LA3 | Giant: Swarmer | B 3; C; T | To draw (parent EN14-1) | Opening pose: To draw |
| enemy_la3_giant_marsh_leech | Giant Marsh Leech | LA3 | Giant: Pack Flanker | B 3; C; T | To draw (parent EN14-2) | Opening pose: To draw |
| enemy_la3_giant_mire_troll | Giant Mire Troll | LA3 | Giant: Heavy Shieldbearer | B 3; C; T | To draw (parent EN14-3) | Opening pose: To draw |
| enemy_la3_drowned_colossus | Drowned Colossus | LA3 | Boss: Breaker | B 4.3; C; T | To draw | Stronger: To draw |
| enemy_la3_fen_hydra_spawn | Fen Hydra-Spawn | LA3 | Boss: Marksman | B 4.3; C; T | EN23-3 | Stronger: To draw |
| enemy_la3_marsh_gas_ferryman | Marsh-Gas Ferryman | LA3 | Boss: Bombardier | B 4.3; C; T | To draw | Stronger: To draw |
| enemy_la3_bloodfen_mosquito_queen | Bloodfen Mosquito Queen | LA3 | Boss: Skylord | B 4.3; C; T | To draw | Stronger: To draw |
| enemy_la3_drowned_bell_captain | Drowned Bell-Captain | LA3 | Boss: Warlord | B 4.3; C; T | To draw | Stronger: To draw |
| enemy_la3_toadback_smuggler | Toadback Smuggler | LA3 | Boss: Runner | B 4.3; C; T | To draw | Stronger: To draw |
| enemy_la3_the_drowned_baron | The Drowned Baron | LA3 | Lord | L | EN23-4, Phase I | Phases II and III: To draw |

### LA4: Scorched Wastes

| ID | Shown name | Land | Kind and role | Source and section | Base picture | Further pictures in the same entry |
|---|---|---|---|---|---|---|
| enemy_la4_sand_skitterer | Sand Skitterer | LA4 | Regular: Swarmer | R 37 | EN16-1 | Tougher: To draw |
| enemy_la4_jackal_raider | Jackal Raider | LA4 | Regular: Pack Flanker | R 38 | EN16-2 | Tougher: To draw |
| enemy_la4_sandstone_golem | Sandstone Golem | LA4 | Regular: Heavy Shieldbearer | R 39 | EN16-3 | Tougher: To draw |
| enemy_la4_sun_cult_archer | Sun-Cult Archer | LA4 | Regular: Skirmisher | R 40 | EN16-4 | Tougher: To draw |
| enemy_la4_cinder_scarab | Cinder Scarab | LA4 | Regular: Sapper | R 41 | EN16-5 | Tougher: To draw |
| enemy_la4_dune_scorpion | Dune Scorpion | LA4 | Regular: Telegraphed Charger | R 42 | EN17-1 | Tougher: To draw |
| enemy_la4_sand_wraith | Sand Wraith | LA4 | Regular: Splitter | R 43 | EN17-2 | Tougher: To draw |
| enemy_la4_mirage_priest | Mirage Priest | LA4 | Regular: Summoner | R 44 | EN17-3 | Tougher: To draw |
| enemy_la4_desert_roc_chick | Desert Roc-Chick | LA4 | Regular: Flier | R 45 | EN17-4 | Tougher: To draw |
| enemy_la4_dune_wyrmling | Dune Wyrmling | LA4 | Regular: Burrower | R 46 | EN17-5 | Tougher: To draw |
| enemy_la4_obsidian_scarab_guard | Obsidian Scarab-Guard | LA4 | Named elite | R 47; E 7 | EN24-1 | Veteran: To draw |
| enemy_la4_sun_priestess | Sun-Priestess | LA4 | Named elite | R 48; E 8 | EN24-2 | Veteran: To draw |
| enemy_la4_giant_sand_skitterer | Giant Sand Skitterer | LA4 | Giant: Swarmer | B 3; C; T | To draw (parent EN16-1) | Opening pose: To draw |
| enemy_la4_giant_jackal_raider | Giant Jackal Raider | LA4 | Giant: Pack Flanker | B 3; C; T | To draw (parent EN16-2) | Opening pose: To draw |
| enemy_la4_giant_sandstone_golem | Giant Sandstone Golem | LA4 | Giant: Heavy Shieldbearer | B 3; C; T | To draw (parent EN16-3) | Opening pose: To draw |
| enemy_la4_giant_dune_scorpion | Giant Dune Scorpion | LA4 | Boss: Breaker | B 4.4; C; T | EN24-3 | Stronger: To draw |
| enemy_la4_jackal_sun_archer | Jackal Sun-Archer | LA4 | Boss: Marksman | B 4.4; C; T | To draw | Stronger: To draw |
| enemy_la4_cinder_dung_roller | Cinder Dung-Roller | LA4 | Boss: Bombardier | B 4.4; C; T | To draw | Stronger: To draw |
| enemy_la4_great_roc | Great Roc | LA4 | Boss: Skylord | B 4.4; C; T | To draw | Stronger: To draw |
| enemy_la4_sand_khan_of_the_jackals | Sand-Khan of the Jackals | LA4 | Boss: Warlord | B 4.4; C; T | To draw | Stronger: To draw |
| enemy_la4_gold_thief_on_a_sand_strider | Gold-Thief on a Sand Strider | LA4 | Boss: Runner | B 4.4; C; T | To draw | Stronger: To draw |
| enemy_la4_pharaoh_of_dust | Pharaoh of Dust | LA4 | Lord | L | EN24-4, Phase I | Phases II and III: To draw |

### LA5: Frostpeak Pass

| ID | Shown name | Land | Kind and role | Source and section | Base picture | Further pictures in the same entry |
|---|---|---|---|---|---|---|
| enemy_la5_frost_draugr | Frost Draugr | LA5 | Regular: Swarmer | R 49 | EN18-1 | Tougher: To draw |
| enemy_la5_snow_stalker | Snow Stalker | LA5 | Regular: Pack Flanker | R 50 | EN18-2 | Tougher: To draw |
| enemy_la5_icebound_huskarl | Icebound Huskarl | LA5 | Regular: Heavy Shieldbearer | R 51 | EN18-3 | Tougher: To draw |
| enemy_la5_rime_javelineer | Rime Javelineer | LA5 | Regular: Skirmisher | R 52 | EN18-4 | Tougher: To draw |
| enemy_la5_shatter_wisp | Shatter Wisp | LA5 | Regular: Sapper | R 53 | EN18-5 | Tougher: To draw |
| enemy_la5_glacial_ram | Glacial Ram | LA5 | Regular: Telegraphed Charger | R 54 | EN19-1 | Tougher: To draw |
| enemy_la5_frost_revenant | Frost Revenant | LA5 | Regular: Splitter | R 55 | EN19-2 | Tougher: To draw |
| enemy_la5_runecarver | Runecarver | LA5 | Regular: War Banner | R 56 | EN19-3 | Tougher: To draw |
| enemy_la5_crag_wyvern | Crag Wyvern | LA5 | Regular: Flier | R 57 | EN19-4 | Tougher: To draw |
| enemy_la5_ice_burrower | Ice Burrower | LA5 | Regular: Burrower | R 58 | EN19-5 | Tougher: To draw |
| enemy_la5_frost_giant_jarl | Frost Giant Jarl | LA5 | Named elite | R 59; E 9 | EN25-1 | Veteran: To draw |
| enemy_la5_blizzard_caller | Blizzard Caller | LA5 | Named elite | R 60; E 10 | EN25-2 | Veteran: To draw |
| enemy_la5_giant_frost_draugr | Giant Frost Draugr | LA5 | Giant: Swarmer | B 3; C; T | To draw (parent EN18-1) | Opening pose: To draw |
| enemy_la5_giant_snow_stalker | Giant Snow Stalker | LA5 | Giant: Pack Flanker | B 3; C; T | To draw (parent EN18-2) | Opening pose: To draw |
| enemy_la5_giant_glacial_ram | Giant Glacial Ram | LA5 | Giant: Telegraphed Charger | B 3; C; T | To draw (parent EN19-1) | Opening pose: To draw |
| enemy_la5_avalanche_ettin | Avalanche Ettin | LA5 | Boss: Breaker | B 4.5; C; T | To draw | Stronger: To draw |
| enemy_la5_frostbow_draugr | Frostbow Draugr | LA5 | Boss: Marksman | B 4.5; C; T | To draw | Stronger: To draw |
| enemy_la5_icebound_mortarman | Icebound Mortarman | LA5 | Boss: Bombardier | B 4.5; C; T | To draw | Stronger: To draw |
| enemy_la5_crag_wyvern_matriarch | Crag Wyvern Matriarch | LA5 | Boss: Skylord | B 4.5; C; T | To draw | Stronger: To draw |
| enemy_la5_mammoth_bull | Mammoth Bull | LA5 | Boss: Warlord | B 4.5; C; T | EN25-3 | Stronger: To draw |
| enemy_la5_draugr_sled_robber | Draugr Sled-Robber | LA5 | Boss: Runner | B 4.5; C; T | To draw | Stronger: To draw |
| enemy_la5_the_winter_sovereign | The Winter Sovereign | LA5 | Lord | L | EN25-4, Phase I | Phases II and III: To draw |

### LA6: Ashen Citadel

| ID | Shown name | Land | Kind and role | Source and section | Base picture | Further pictures in the same entry |
|---|---|---|---|---|---|---|
| enemy_la6_ash_thrall | Ash Thrall | LA6 | Regular: Swarmer | R 61 | EN20-1 | Tougher: To draw |
| enemy_la6_hellhound | Hellhound | LA6 | Regular: Pack Flanker | R 62 | EN20-2 | Tougher: To draw |
| enemy_la6_obsidian_knight | Obsidian Knight | LA6 | Regular: Heavy Shieldbearer | R 63 | EN20-3 | Tougher: To draw |
| enemy_la6_cinder_acolyte | Cinder Acolyte | LA6 | Regular: Skirmisher | R 64 | EN20-4 | Tougher: To draw |
| enemy_la6_magma_imp | Magma Imp | LA6 | Regular: Sapper | R 65 | EN20-5 | Tougher: To draw |
| enemy_la6_iron_juggernaut | Iron Juggernaut | LA6 | Regular: Telegraphed Charger | R 66 | EN21-1 | Tougher: To draw |
| enemy_la6_ember_husk | Ember Husk | LA6 | Regular: Splitter | R 67 | EN21-2 | Tougher: To draw |
| enemy_la6_dread_herald | Dread Herald | LA6 | Regular: Summoner | R 68 | EN21-3 | Tougher: To draw |
| enemy_la6_banner_of_ruin | Banner of Ruin | LA6 | Regular: War Banner | R 69 | EN21-4 | Tougher: To draw |
| enemy_la6_ash_drake | Ash Drake | LA6 | Regular: Flier | R 70 | EN21-5 | Tougher: To draw |
| enemy_la6_dread_champion | Dread Champion | LA6 | Named elite | R 71; E 11 | EN26-1 take 2 | Veteran: To draw |
| enemy_la6_brimstone_warlock | Brimstone Warlock | LA6 | Named elite | R 72; E 12 | EN26-2 take 2 | Veteran: To draw |
| enemy_la6_giant_ash_thrall | Giant Ash Thrall | LA6 | Giant: Swarmer | B 3; C; T | To draw (parent EN20-1) | Opening pose: To draw |
| enemy_la6_giant_hellhound | Giant Hellhound | LA6 | Giant: Pack Flanker | B 3; C; T | To draw (parent EN20-2) | Opening pose: To draw |
| enemy_la6_giant_iron_juggernaut | Giant Iron Juggernaut | LA6 | Giant: Telegraphed Charger | B 3; C; T | To draw (parent EN21-1) | Opening pose: To draw |
| enemy_la6_basalt_behemoth | Basalt Behemoth | LA6 | Boss: Breaker | B 4.6; C; T | To draw | Stronger: To draw |
| enemy_la6_ruin_arbalester | Ruin Arbalester | LA6 | Boss: Marksman | B 4.6; C; T | To draw | Stronger: To draw |
| enemy_la6_twin_forge_wardens | Twin Forge-Wardens | LA6 | Boss: Bombardier | B 4.6; C; T | EN26-3 take 2 | Stronger: To draw |
| enemy_la6_ember_wyrm | Ember Wyrm | LA6 | Boss: Skylord | B 4.6; C; T | To draw | Stronger: To draw |
| enemy_la6_marshal_of_ruin | Marshal of Ruin | LA6 | Boss: Warlord | B 4.6; C; T | To draw | Stronger: To draw |
| enemy_la6_ashen_tithe_rider | Ashen Tithe-Rider | LA6 | Boss: Runner | B 4.6; C; T | To draw | Stronger: To draw |
| enemy_la6_the_ashen_monarch | The Ashen Monarch | LA6 | Lord | L | EN26-4 take 2, Phase I | Phases II and III: To draw |

### LA7: Gloaming Glade

| ID | Shown name | Land | Kind and role | Source and section | Base picture | Further pictures in the same entry |
|---|---|---|---|---|---|---|
| enemy_la7_redcap_cutthroat | Redcap Cutthroat | LA7 | Regular: Swarmer | R 73 | To draw | Tougher: To draw |
| enemy_la7_gloam_hound | Gloam Hound | LA7 | Regular: Pack Flanker | R 74 | To draw | Tougher: To draw |
| enemy_la7_blackthorn_knight | Blackthorn Knight | LA7 | Regular: Heavy Shieldbearer | R 75 | To draw | Tougher: To draw |
| enemy_la7_will_o_wisp | Will-o'-Wisp | LA7 | Regular: Skirmisher | R 76 | To draw | Tougher: To draw |
| enemy_la7_cap_blight_toadstool | Cap-Blight Toadstool | LA7 | Regular: Sapper | R 77 | To draw | Tougher: To draw |
| enemy_la7_glamour_changeling | Glamour Changeling | LA7 | Regular: Splitter | R 78 | To draw | Tougher: To draw |
| enemy_la7_ring_weaver | Ring-Weaver | LA7 | Regular: Summoner | R 79 | To draw | Tougher: To draw |
| enemy_la7_gloom_piper | Gloom Piper | LA7 | Regular: War Banner | R 80 | To draw | Tougher: To draw |
| enemy_la7_gorget_moth | Gorget Moth | LA7 | Regular: Flier | R 81 | To draw | Tougher: To draw |
| enemy_la7_gilded_hob | Gilded Hob | LA7 | Regular: Plunderer | R 82 | To draw | Tougher: To draw |
| enemy_la7_huntsman_of_the_glade | Huntsman of the Glade | LA7 | Named elite | R 83; E 13 | To draw | Veteran: To draw |
| enemy_la7_armillary_countess | Armillary Countess | LA7 | Named elite | R 84; E 14 | To draw | Veteran: To draw |
| enemy_la7_giant_redcap_cutthroat | Giant Redcap Cutthroat | LA7 | Giant: Swarmer | B 3; C; T | To draw | Opening pose: To draw |
| enemy_la7_giant_gloam_hound | Giant Gloam Hound | LA7 | Giant: Pack Flanker | B 3; C; T | To draw | Opening pose: To draw |
| enemy_la7_giant_blackthorn_knight | Giant Blackthorn Knight | LA7 | Giant: Heavy Shieldbearer | B 3; C; T | To draw | Opening pose: To draw |
| enemy_la7_briar_boggart | Briar Boggart | LA7 | Boss: Breaker | B 4.7; C; T | To draw | Stronger: To draw |
| enemy_la7_lantern_courtier | Lantern Courtier | LA7 | Boss: Marksman | B 4.7; C; T | To draw | Stronger: To draw |
| enemy_la7_spore_duchess | Spore Duchess | LA7 | Boss: Bombardier | B 4.7; C; T | To draw | Stronger: To draw |
| enemy_la7_deaths_head_moth | Death's-Head Moth | LA7 | Boss: Skylord | B 4.7; C; T | To draw | Stronger: To draw |
| enemy_la7_hollow_herald | Hollow Herald | LA7 | Boss: Warlord | B 4.7; C; T | To draw | Stronger: To draw |
| enemy_la7_hob_horse_thief | Hob Horse-Thief | LA7 | Boss: Runner | B 4.7; C; T | To draw | Stronger: To draw |
| enemy_la7_the_gloaming_queen | The Gloaming Queen | LA7 | Lord | L | To draw | Phases II and III: To draw |

### LA8: Highdawn Terrace

| ID | Shown name | Land | Kind and role | Source and section | Base picture | Further pictures in the same entry |
|---|---|---|---|---|---|---|
| enemy_la8_marble_acolyte | Marble Acolyte | LA8 | Regular: Swarmer | R 85 | To draw | Tougher: To draw |
| enemy_la8_brazen_eye_wheel | Brazen Eye-Wheel | LA8 | Regular: Pack Flanker | R 86 | To draw | Tougher: To draw |
| enemy_la8_marble_praetor | Marble Praetor | LA8 | Regular: Heavy Shieldbearer | R 87 | To draw | Tougher: To draw |
| enemy_la8_choir_cantor | Choir Cantor | LA8 | Regular: Skirmisher | R 88 | To draw | Tougher: To draw |
| enemy_la8_votive_censer | Votive Censer | LA8 | Regular: Sapper | R 89 | To draw | Tougher: To draw |
| enemy_la8_dawn_lancer | Dawn Lancer | LA8 | Regular: Telegraphed Charger | R 90 | To draw | Tougher: To draw |
| enemy_la8_shattered_idol | Shattered Idol | LA8 | Regular: Splitter | R 91 | To draw | Tougher: To draw |
| enemy_la8_gate_prelate | Gate Prelate | LA8 | Regular: Summoner | R 92 | To draw | Tougher: To draw |
| enemy_la8_standard_of_dawn | Standard of Dawn | LA8 | Regular: War Banner | R 93 | To draw | Tougher: To draw |
| enemy_la8_winged_sentinel | Winged Sentinel | LA8 | Regular: Flier | R 94 | To draw | Tougher: To draw |
| enemy_la8_judicator_of_the_gate | Judicator of the Gate | LA8 | Named elite | R 95; E 15 | To draw | Veteran: To draw |
| enemy_la8_chime_caller | Chime Caller | LA8 | Named elite | R 96; E 16 | To draw | Veteran: To draw |
| enemy_la8_giant_marble_acolyte | Giant Marble Acolyte | LA8 | Giant: Swarmer | B 3; C; T | To draw | Opening pose: To draw |
| enemy_la8_giant_brazen_eye_wheel | Giant Brazen Eye-Wheel | LA8 | Giant: Pack Flanker | B 3; C; T | To draw | Opening pose: To draw |
| enemy_la8_giant_dawn_lancer | Giant Dawn Lancer | LA8 | Giant: Telegraphed Charger | B 3; C; T | To draw | Opening pose: To draw |
| enemy_la8_gold_seam_titan | Gold-Seam Titan | LA8 | Boss: Breaker | B 4.8; C; T | To draw | Stronger: To draw |
| enemy_la8_arbiter_of_rays | Arbiter of Rays | LA8 | Boss: Marksman | B 4.8; C; T | To draw | Stronger: To draw |
| enemy_la8_smoke_chain_bearer | Smoke-Chain Bearer | LA8 | Boss: Bombardier | B 4.8; C; T | To draw | Stronger: To draw |
| enemy_la8_seraph_of_the_long_watch | Seraph of the Long Watch | LA8 | Boss: Skylord | B 4.8; C; T | To draw | Stronger: To draw |
| enemy_la8_hierarch_of_the_host | Hierarch of the Host | LA8 | Boss: Warlord | B 4.8; C; T | To draw | Stronger: To draw |
| enemy_la8_treasury_chariot | Treasury Chariot | LA8 | Boss: Runner | B 4.8; C; T | To draw | Stronger: To draw |
| enemy_la8_the_dawn_archon | The Dawn Archon | LA8 | Lord | L | To draw | Phases II and III: To draw |

[catalogue-generated-end]: #

### Attacks

An attack's shown name is a named thing: it is held here under the attack's ID, as the enemy files write it (LR512 P2C-43 (d)). `GAME-PLAN-text.md` reads it into `{attack}` on the line `menu.codex.attack_name`. Only the attacks a Bestiary entry names are here, those of the named elites and of the lords (`SCREENS-menus.md`, the Bestiary: a lord's entry shows each phase with a new attack, and a named elite's entry uses the names, attack and look in `ENEMIES-elites.md`). Which card a lord's entry names on each phase is ruled in LR512 P2C-61 (d). The ID is `attack_`, the body's ID without `enemy_`, then the shown name in small letters with `_` between words (LR512 P2C-61 (a); PROPOSAL of the text tools builder, accepted there). `Card` is the lord's card letter in `ENEMIES-lords.md`. The name's home is the head of the attack's card in the file named: `#### Name, Elite` in `ENEMIES-elites.md`, `### V1. Name, Lord` in `ENEMIES-lords.md`. This table stands outside the marked section, so `check_catalogue.py --update` leaves it; it is made from those heads by `research/round7/compose/dk/tests/attack_names.py`.

MEASURED by that script on the plan with this list's edits in it, 10:26 PM MT, Dec 1, 2026: 87 names, 32 of the 16 named elites and 55 of the 8 lords.

| ID | Shown name | Body ID | Body | Card | File |
|---|---|---|---|---|---|
| attack_la1_ironclad_captain_shield_wall_rally | Shield-Wall Rally | enemy_la1_ironclad_captain | Ironclad Captain |  | `ENEMIES-elites.md` |
| attack_la1_ironclad_captain_heavy_cleave | Heavy Cleave | enemy_la1_ironclad_captain | Ironclad Captain |  | `ENEMIES-elites.md` |
| attack_la1_houndmaster_kennel_call | Kennel Call | enemy_la1_houndmaster | Houndmaster |  | `ENEMIES-elites.md` |
| attack_la1_houndmaster_chain_collar_lash | Chain-Collar Lash | enemy_la1_houndmaster | Houndmaster |  | `ENEMIES-elites.md` |
| attack_la2_alpha_dire_wolf_triple_briar_lunge | Triple Briar Lunge | enemy_la2_alpha_dire_wolf | Alpha Dire Wolf |  | `ENEMIES-elites.md` |
| attack_la2_alpha_dire_wolf_pack_snarl | Pack Snarl | enemy_la2_alpha_dire_wolf | Alpha Dire Wolf |  | `ENEMIES-elites.md` |
| attack_la2_elder_briar_witch_crossed_hex_wands | Crossed Hex-Wands | enemy_la2_elder_briar_witch | Elder Briar Witch |  | `ENEMIES-elites.md` |
| attack_la2_elder_briar_witch_briar_ring_call | Briar Ring Call | enemy_la2_elder_briar_witch | Elder Briar Witch |  | `ENEMIES-elites.md` |
| attack_la3_bile_belly_troll_acid_stampede | Acid Stampede | enemy_la3_bile_belly_troll | Bile-Belly Troll |  | `ENEMIES-elites.md` |
| attack_la3_bile_belly_troll_belly_belch | Belly Belch | enemy_la3_bile_belly_troll | Bile-Belly Troll |  | `ENEMIES-elites.md` |
| attack_la3_coven_mire_witch_drowned_toll | Drowned Toll | enemy_la3_coven_mire_witch | Coven Mire-Witch |  | `ENEMIES-elites.md` |
| attack_la3_coven_mire_witch_mire_grasp | Mire Grasp | enemy_la3_coven_mire_witch | Coven Mire-Witch |  | `ENEMIES-elites.md` |
| attack_la4_obsidian_scarab_guard_obsidian_lance_charge | Obsidian Lance-Charge | enemy_la4_obsidian_scarab_guard | Obsidian Scarab-Guard |  | `ENEMIES-elites.md` |
| attack_la4_obsidian_scarab_guard_horn_toss_fissure | Horn-Toss Fissure | enemy_la4_obsidian_scarab_guard | Obsidian Scarab-Guard |  | `ENEMIES-elites.md` |
| attack_la4_sun_priestess_solar_standard | Solar Standard | enemy_la4_sun_priestess | Sun-Priestess |  | `ENEMIES-elites.md` |
| attack_la4_sun_priestess_sunburst_split_orb | Sunburst Split-Orb | enemy_la4_sun_priestess | Sun-Priestess |  | `ENEMIES-elites.md` |
| attack_la5_frost_giant_jarl_glacial_cleave | Glacial Cleave | enemy_la5_frost_giant_jarl | Frost Giant Jarl |  | `ENEMIES-elites.md` |
| attack_la5_frost_giant_jarl_frost_wake_drag | Frost-Wake Drag | enemy_la5_frost_giant_jarl | Frost Giant Jarl |  | `ENEMIES-elites.md` |
| attack_la5_blizzard_caller_crystal_hail_fan | Crystal Hail Fan | enemy_la5_blizzard_caller | Blizzard Caller |  | `ENEMIES-elites.md` |
| attack_la5_blizzard_caller_drift_summon | Drift Summon | enemy_la5_blizzard_caller | Blizzard Caller |  | `ENEMIES-elites.md` |
| attack_la6_dread_champion_twin_blade_rush | Twin-Blade Rush | enemy_la6_dread_champion | Dread Champion |  | `ENEMIES-elites.md` |
| attack_la6_dread_champion_x_cleave_finish | X-Cleave Finish | enemy_la6_dread_champion | Dread Champion |  | `ENEMIES-elites.md` |
| attack_la6_brimstone_warlock_tri_orb_barrage | Tri-Orb Barrage | enemy_la6_brimstone_warlock | Brimstone Warlock |  | `ENEMIES-elites.md` |
| attack_la6_brimstone_warlock_cinder_muster | Cinder Muster | enemy_la6_brimstone_warlock | Brimstone Warlock |  | `ENEMIES-elites.md` |
| attack_la7_huntsman_of_the_glade_glamour_spear_vault | Glamour Spear-Vault | enemy_la7_huntsman_of_the_glade | Huntsman of the Glade |  | `ENEMIES-elites.md` |
| attack_la7_huntsman_of_the_glade_chain_snare_orbit | Chain-Snare Orbit | enemy_la7_huntsman_of_the_glade | Huntsman of the Glade |  | `ENEMIES-elites.md` |
| attack_la7_armillary_countess_fairy_ring_snare | Fairy Ring Snare | enemy_la7_armillary_countess | Armillary Countess |  | `ENEMIES-elites.md` |
| attack_la7_armillary_countess_armillary_ring_volley | Armillary Ring-Volley | enemy_la7_armillary_countess | Armillary Countess |  | `ENEMIES-elites.md` |
| attack_la8_judicator_of_the_gate_cardinal_bastion_march | Cardinal Bastion March | enemy_la8_judicator_of_the_gate | Judicator of the Gate |  | `ENEMIES-elites.md` |
| attack_la8_judicator_of_the_gate_judgement_halberd_cross | Judgement Halberd-Cross | enemy_la8_judicator_of_the_gate | Judicator of the Gate |  | `ENEMIES-elites.md` |
| attack_la8_chime_caller_resonant_chime_staff | Resonant Chime-Staff | enemy_la8_chime_caller | Chime Caller |  | `ENEMIES-elites.md` |
| attack_la8_chime_caller_harmonic_cadence | Harmonic Cadence | enemy_la8_chime_caller | Chime Caller |  | `ENEMIES-elites.md` |
| attack_la1_castellan_vane_gate_sweep | Gate Sweep | enemy_la1_castellan_vane | Castellan Vane | V1 | `ENEMIES-lords.md` |
| attack_la1_castellan_vane_gate_thrust | Gate Thrust | enemy_la1_castellan_vane | Castellan Vane | V2 | `ENEMIES-lords.md` |
| attack_la1_castellan_vane_pike_wall | Pike Wall | enemy_la1_castellan_vane | Castellan Vane | V3 | `ENEMIES-lords.md` |
| attack_la1_castellan_vane_last_gate | Last Gate | enemy_la1_castellan_vane | Castellan Vane | V4 | `ENEMIES-lords.md` |
| attack_la1_castellan_vane_banner_reversal | Banner Reversal | enemy_la1_castellan_vane | Castellan Vane | V5 | `ENEMIES-lords.md` |
| attack_la1_castellan_vane_to_the_gate | To the Gate | enemy_la1_castellan_vane | Castellan Vane | V6 | `ENEMIES-lords.md` |
| attack_la2_the_horned_warden_antler_rush | Antler Rush | enemy_la2_the_horned_warden | The Horned Warden | W1 | `ENEMIES-lords.md` |
| attack_la2_the_horned_warden_crooked_axe | Crooked Axe | enemy_la2_the_horned_warden | The Horned Warden | W2 | `ENEMIES-lords.md` |
| attack_la2_the_horned_warden_root_snare | Root Snare | enemy_la2_the_horned_warden | The Horned Warden | W3 | `ENEMIES-lords.md` |
| attack_la2_the_horned_warden_call_the_hunt | Call the Hunt | enemy_la2_the_horned_warden | The Horned Warden | W4 | `ENEMIES-lords.md` |
| attack_la2_the_horned_warden_cut_down_the_trail | Cut Down the Trail | enemy_la2_the_horned_warden | The Horned Warden | W5 | `ENEMIES-lords.md` |
| attack_la2_the_horned_warden_crown_in_the_oak | Crown in the Oak | enemy_la2_the_horned_warden | The Horned Warden | W6 | `ENEMIES-lords.md` |
| attack_la3_the_drowned_baron_anchor_fall | Anchor Fall | enemy_la3_the_drowned_baron | The Drowned Baron | B1 | `ENEMIES-lords.md` |
| attack_la3_the_drowned_baron_bog_gates | Bog Gates | enemy_la3_the_drowned_baron | The Drowned Baron | B2 | `ENEMIES-lords.md` |
| attack_la3_the_drowned_baron_mire_breath | Mire Breath | enemy_la3_the_drowned_baron | The Drowned Baron | B3 | `ENEMIES-lords.md` |
| attack_la3_the_drowned_baron_undertow_mooring | Undertow Mooring | enemy_la3_the_drowned_baron | The Drowned Baron | B4 | `ENEMIES-lords.md` |
| attack_la3_the_drowned_baron_the_toll_returns | The Toll Returns | enemy_la3_the_drowned_baron | The Drowned Baron | B5 | `ENEMIES-lords.md` |
| attack_la3_the_drowned_baron_empty_basin | Empty Basin | enemy_la3_the_drowned_baron | The Drowned Baron | B6 | `ENEMIES-lords.md` |
| attack_la4_pharaoh_of_dust_twin_pillar_sight | Twin Pillar Sight | enemy_la4_pharaoh_of_dust | Pharaoh of Dust | D1 | `ENEMIES-lords.md` |
| attack_la4_pharaoh_of_dust_sandstorm_wall | Sandstorm Wall | enemy_la4_pharaoh_of_dust | Pharaoh of Dust | D2 | `ENEMIES-lords.md` |
| attack_la4_pharaoh_of_dust_beneath_the_crown | Beneath the Crown | enemy_la4_pharaoh_of_dust | Pharaoh of Dust | D3 | `ENEMIES-lords.md` |
| attack_la4_pharaoh_of_dust_sarcophagus_mouth | Sarcophagus Mouth | enemy_la4_pharaoh_of_dust | Pharaoh of Dust | D4 | `ENEMIES-lords.md` |
| attack_la4_pharaoh_of_dust_crossed_horizons | Crossed Horizons | enemy_la4_pharaoh_of_dust | Pharaoh of Dust | D5 | `ENEMIES-lords.md` |
| attack_la4_pharaoh_of_dust_the_two_sand_glasses | The Two Sand Glasses | enemy_la4_pharaoh_of_dust | Pharaoh of Dust | D6 | `ENEMIES-lords.md` |
| attack_la4_pharaoh_of_dust_pillars_of_the_last_door | Pillars of the Last Door | enemy_la4_pharaoh_of_dust | Pharaoh of Dust | D7 | `ENEMIES-lords.md` |
| attack_la5_the_winter_sovereign_boreal_sweep | Boreal Sweep | enemy_la5_the_winter_sovereign | The Winter Sovereign | F1 | `ENEMIES-lords.md` |
| attack_la5_the_winter_sovereign_needles_in_the_snow | Needles in the Snow | enemy_la5_the_winter_sovereign | The Winter Sovereign | F2 | `ENEMIES-lords.md` |
| attack_la5_the_winter_sovereign_glacier_draws_in | Glacier Draws In | enemy_la5_the_winter_sovereign | The Winter Sovereign | F3 | `ENEMIES-lords.md` |
| attack_la5_the_winter_sovereign_low_diamonds | Low Diamonds | enemy_la5_the_winter_sovereign | The Winter Sovereign | F4 | `ENEMIES-lords.md` |
| attack_la5_the_winter_sovereign_glass_faults | Glass Faults | enemy_la5_the_winter_sovereign | The Winter Sovereign | F5 | `ENEMIES-lords.md` |
| attack_la5_the_winter_sovereign_avalanche_gate | Avalanche Gate | enemy_la5_the_winter_sovereign | The Winter Sovereign | F6 | `ENEMIES-lords.md` |
| attack_la5_the_winter_sovereign_crown_of_rime | Crown of Rime | enemy_la5_the_winter_sovereign | The Winter Sovereign | F7 | `ENEMIES-lords.md` |
| attack_la6_the_ashen_monarch_furnace_lance | Furnace Lance | enemy_la6_the_ashen_monarch | The Ashen Monarch | A1 | `ENEMIES-lords.md` |
| attack_la6_the_ashen_monarch_iron_thurible | Iron Thurible | enemy_la6_the_ashen_monarch | The Ashen Monarch | A2 | `ENEMIES-lords.md` |
| attack_la6_the_ashen_monarch_bellows_close | Bellows Close | enemy_la6_the_ashen_monarch | The Ashen Monarch | A3 | `ENEMIES-lords.md` |
| attack_la6_the_ashen_monarch_rake_the_furnace | Rake the Furnace | enemy_la6_the_ashen_monarch | The Ashen Monarch | A4 | `ENEMIES-lords.md` |
| attack_la6_the_ashen_monarch_ember_litany | Ember Litany | enemy_la6_the_ashen_monarch | The Ashen Monarch | A5 | `ENEMIES-lords.md` |
| attack_la6_the_ashen_monarch_hung_chain | Hung Chain | enemy_la6_the_ashen_monarch | The Ashen Monarch | A6 | `ENEMIES-lords.md` |
| attack_la6_the_ashen_monarch_last_draught | Last Draught | enemy_la6_the_ashen_monarch | The Ashen Monarch | A7 | `ENEMIES-lords.md` |
| attack_la7_the_gloaming_queen_thorn_courtesy | Thorn Courtesy | enemy_la7_the_gloaming_queen | The Gloaming Queen | G1 | `ENEMIES-lords.md` |
| attack_la7_the_gloaming_queen_mirror_court | Mirror Court | enemy_la7_the_gloaming_queen | The Gloaming Queen | G2 | `ENEMIES-lords.md` |
| attack_la7_the_gloaming_queen_bad_ground_for_dancing | Bad Ground for Dancing | enemy_la7_the_gloaming_queen | The Gloaming Queen | G3 | `ENEMIES-lords.md` |
| attack_la7_the_gloaming_queen_loose_the_pale_hunt | Loose the Pale Hunt | enemy_la7_the_gloaming_queen | The Gloaming Queen | G4 | `ENEMIES-lords.md` |
| attack_la7_the_gloaming_queen_kindly_lie | Kindly Lie | enemy_la7_the_gloaming_queen | The Gloaming Queen | G5 | `ENEMIES-lords.md` |
| attack_la7_the_gloaming_queen_thorn_through_glass | Thorn Through Glass | enemy_la7_the_gloaming_queen | The Gloaming Queen | G6 | `ENEMIES-lords.md` |
| attack_la7_the_gloaming_queen_silver_footfall | Silver Footfall | enemy_la7_the_gloaming_queen | The Gloaming Queen | G7 | `ENEMIES-lords.md` |
| attack_la7_the_gloaming_queen_last_court | Last Court | enemy_la7_the_gloaming_queen | The Gloaming Queen | G8 | `ENEMIES-lords.md` |
| attack_la8_the_dawn_archon_justiciar_point | Justiciar Point | enemy_la8_the_dawn_archon | The Dawn Archon | R1 | `ENEMIES-lords.md` |
| attack_la8_the_dawn_archon_divide_the_terrace | Divide the Terrace | enemy_la8_the_dawn_archon | The Dawn Archon | R2 | `ENEMIES-lords.md` |
| attack_la8_the_dawn_archon_procession_of_blades | Procession of Blades | enemy_la8_the_dawn_archon | The Dawn Archon | R3 | `ENEMIES-lords.md` |
| attack_la8_the_dawn_archon_marble_sentence | Marble Sentence | enemy_la8_the_dawn_archon | The Dawn Archon | R4 | `ENEMIES-lords.md` |
| attack_la8_the_dawn_archon_the_three_edicts | The Three Edicts | enemy_la8_the_dawn_archon | The Dawn Archon | R5 | `ENEMIES-lords.md` |
| attack_la8_the_dawn_archon_first_light | First Light | enemy_la8_the_dawn_archon | The Dawn Archon | R6 | `ENEMIES-lords.md` |
| attack_la8_the_dawn_archon_hinge_line | Hinge Line | enemy_la8_the_dawn_archon | The Dawn Archon | R7 | `ENEMIES-lords.md` |
| attack_la8_the_dawn_archon_a_terrace_apart | A Terrace Apart | enemy_la8_the_dawn_archon | The Dawn Archon | R8 | `ENEMIES-lords.md` |

## How to verify

From the Round 5 folder run `python3 game-plan/model/check_catalogue.py`; use `--save-report` to refresh the report and add `--update` to regenerate the marked Bestiary section. The checker reads the Store, Stable, achievement and Armoury tables here, the Balance price and deed settings, the enemy rosters and cards, and the Systems and Spine names and recipes. It computes the Store counts and gold totals from the rows, builds the Bestiary from the enemy files and scans the plan Markdown for a defined set of name conflicts. Expected tab counts and totals, the expected enemy mix per land, selected art mappings and name exceptions are typed into the script. A failed check stops the run. The art tally counts labels, not existing pictures; the checker does not prove that every body can be killed or that the game writes and counts receipts correctly. The separate `--lore-ids` command only exports IDs and names for the text checker.

## Competitor checks

### Store and looks

- Vampire Survivors, STATED: the [Merchant](https://vampire.survivors.wiki/w/Merchant) sells named rare weapons for gold during a run. Its [Mindbender](https://vampire.survivors.wiki/w/Skins) opens alternate character skins in character selection.
- Survivor.io, STATED: the [One Chilled Gamer equipment guide](https://onechilledgamer.com/survivor-io-equipment-guide/) lists equipment by slot and says the Daily Shop sells gear for gems and designs for gold. [Phasecast's outfit walkthrough](https://www.youtube.com/watch?v=t1wNlvMJ820) shows outfits bought with gems, while awakening outfits must be earned through awakening.
- Dusk Knight, PROPOSAL: one earned currency, one clear price per item, no look stats and no random purchase. The paid path and the deed prizes are visible together, but neither can buy the other. The same starter and found weapons can be bought from Store or Loadout, so seeing a weapon out of context does not force a trip back through menus.

### Mounts

- Vampire Survivors, STATED: [Character selection](https://vampire.survivors.wiki/w/Characters) lists characters with different starting weapons and mechanics. A separate rider mount catalogue is UNKNOWN from that page.
- Survivor.io, STATED: the [MTurboGamer mount guide](https://mturbogamer.com/2026/07/survivor-io-mount-guide/) lists four primary mounts, the Chapter 80 menu gate and mount shards available from the Regular Challenge exchange for medals.
- Dusk Knight, PROPOSAL: one earned animal per first lord clear, with no cost or stat edge. A new silhouette marks the end of each land while a player who prefers the first horse can keep it without playing at a disadvantage.

### Achievements

- Vampire Survivors, STATED: its in-game [Unlocks](https://vampire.survivors.wiki/w/Unlocks) list deeds that unlock items, characters or stages. Defeating 3,000 Skeletons opens Mortaccio.
- Survivor.io, STATED: the [Talk Android guide](https://www.talkandroid.com/24372-survivor-io-ultimate-game-guide-with-tips-2023/) describes a Mission Center that lists achievements alongside daily and weekly quests. It reports keys as chapter mission rewards; the guide does not list each achievement's prize.
- Dusk Knight, PROPOSAL: use a short deed with a visible count and a named prize. The same counter on both the task and the prize makes the path clear, and the prizes never hold back combat power.

### Bestiary and Armoury

- Vampire Survivors, STATED: [Ars Gouda](https://vampire.survivors.wiki/w/Bestiary) unlocks the Bestiary, which counts different slain enemies and defeats per entry. The [Collection](https://vampire.survivors.wiki/w/Collection) separately lists weapons, passives, pickups and other items used in the save.
- Survivor.io, STATED: the [AppGamer Wild Streets guide](https://www.appgamer.com/survivorio/chapter-1-wild-streets) describes distinct bosses and names them separately, and the [One Chilled Gamer guide](https://onechilledgamer.com/survivor-io-equipment-guide/) lists weapons and gear by slot. Whether the current game has an in-game Bestiary and per-enemy lifetime counts is UNKNOWN from these guides.
- Dusk Knight, PROPOSAL: separate Armoury and Bestiary, like the two books above. Give more than just the picture: a true-kill count, lore, class, location and extra portraits without adding recolours to the completion count. A rider can find both a recipe and the creature behind a silhouette without needing a wiki.

## Review notes

- UNKNOWN: trademark clearance for the working name White Hart (`mount_ninth`) and which take is its picture, the first (`MO15-1`, the working picture, LR233) or the second (`MO16-1`), which is Brandon's to pick (LR225 (3)); standalone reveal paintings beyond the `UI46` Giant Boar and Gryphon proofs remain to draw.
- UNKNOWN: whether Brandon will use the matching-cloak versions of the three earned dyes. Store them as art alternatives to the same items, not six separate deeds.
- UNKNOWN: whether Survivor.io has a full in-game Bestiary with lifetime per-body kills, or Vampire Survivors has a rider mount catalogue separate from character selection. The opened pages do not establish either.
- PROPOSAL for the art review: verify the stock sunburst banner and clean stock card border read separately from every paid option at upright phone size.
- PROPOSAL for play review: check that an early rider can tell a lord-gated armour set from an achievement prize, and that the darker Bestiary silhouettes remain distinct on the upright phone.
