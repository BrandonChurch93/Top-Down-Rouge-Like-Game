# check_text.py against check_text_real.py: every row whose verdict differs

Written by `python3 -m dk.tests.check_text_real` on Dec 1, 2026, 10:10 AM MT. Do not edit by hand; run it again.

- MEASURED by this script on `game-plan/GAME-PLAN-text.md` as it stands in `/home/user/workspace/tdr_r6`: 886 fits judged twice in one run (710 strings, 72 rank card bodies, 104 existing Bestiary entries).
- Old: the length model of `game-plan/model/check_text.py`, its function `fits` carried over unchanged as `fits_old` (characters per line = floor(0.95 x width / (size x k)), k 0.52 or 0.66; Python `textwrap`).
- New: `dk.measure` in the real typefaces; the face by `dk.measure.style_for`; a rank card body as whole tags three spaces apart. Both fill a placeholder with the value of section 2, so a difference comes from the width alone.
- Same verdict: 885 of 886 (179 of them with another count of lines). Verdict differs: 1.

## Old says it fits, the real measure says it does not: 0

None.

## Old says it does not fit, the real measure says it does: 1

| where | key | room | words, longest values of section 2 | old: lines at characters a line (longest line) | new: lines, widest line in pt, style |
|---|---|---|---|---|---|
| line 528 | `menu.codex.tab_bestiary` | 68/13/1 | `BESTIARY` | 1 at 7 (8) | 1, 64.9, tab_selected |

STATED, the plan's own stored report `game-plan/model/check_text_output.txt`: `ERRORS: none`. The old model in this run finds 1 strings that do not fit among the rows listed above and none among the rest, which agrees.

## Same verdict, another count of lines: 179

Both say the string fits its room; they wrap it into a different number of lines. Listed because a layout sized by the old count has the wrong height.

| where | key | room | old: lines at characters a line | new: lines, widest line in pt, style |
|---|---|---|---|---|
| line 109 | `run.teach.first_boss` | 361/11/2 | 2 at 59 | 1, 330.1, small |
| line 110 | `run.teach.first_boss_alt` | 361/11/2 | 2 at 59 | 1, 329.7, small |
| line 111 | `run.found.banner` | 361/12/2 | 2 at 54 | 1, 344.5, small |
| line 206 | `run.chest.choice_closes_both` | 300/14/3 | 3 at 39 | 2, 295.8, small |
| line 210 | `run.chest.not_now_helper` | 340/11/2 | 2 at 56 | 1, 306.7, small |
| line 254 | `run.pause.leave_end_desc` | 313/11/2 | 2 at 51 | 1, 266.4, small |
| line 257 | `run.pause.restart_desc` | 313/11/2 | 2 at 51 | 1, 266.4, small |
| line 343 | `menu.save.import_cleared` | 200/16/2 | 2 at 22 | 1, 182.4, item_name |
| line 347 | `menu.save.import_warning` | 312/16/3 | 3 at 35 | 2, 295.5, small |
| line 351 | `menu.save.import_unknown` | 312/16/3 | 3 at 35 | 2, 307.3, small |
| line 357 | `menu.save.delete2_body` | 312/16/3 | 3 at 35 | 2, 289.6, small |
| line 364 | `menu.save.incompatible` | 312/16/4 | 3 at 35 | 2, 309.6, small |
| line 435 | `menu.upgrades.up_pickup_desc` | 312/14/2 | 2 at 40 | 1, 303.0, small |
| line 437 | `menu.upgrades.up_gold_desc` | 312/14/2 | 2 at 40 | 1, 293.6, small |
| line 453 | `menu.upgrades.single_note` | 312/14/2 | 2 at 40 | 1, 294.1, small |
| line 459 | `menu.upgrades.refund_body` | 312/16/4 | 4 at 35 | 3, 285.5, small |
| line 463 | `menu.upgrades.buy_final` | 312/16/2 | 2 at 35 | 1, 298.5, small |
| line 481 | `menu.store.achievement_task` | 312/14/2 | 2 at 40 | 1, 273.6, item_name |
| line 539 | `menu.codex.found_where` | 312/16/2 | 2 at 35 | 1, 284.3, item_name |
| line 540 | `menu.codex.found_on_sale` | 312/16/2 | 2 at 35 | 1, 298.9, small |
| line 594 | `menu.settings.highlight_enemy_attacks.label` | 200/16/2 | 2 at 22 | 1, 183.6, item_name |
| line 598 | `menu.settings.touch_stick_sensitivity.label` | 200/16/2 | 2 at 22 | 1, 167.9, item_name |
| line 719 | `card.weapon.spiked_flail.desc` | 250/13/2 | 2 at 35 | 1, 223.8, small |
| line 731 | `card.weapon.censer.desc` | 250/13/2 | 2 at 35 | 1, 237.2, small |
| line 741 | `card.evolved.evolved_sunderlance.desc` | 250/13/3 | 3 at 35 | 2, 248.8, small |
| line 742 | `card.evolved.evolved_morning_star_of_ruin.desc` | 250/13/3 | 2 at 35 | 1, 247.7, small |
| line 747 | `card.evolved.evolved_horn_of_the_long_winter.desc` | 250/13/3 | 2 at 35 | 1, 243.4, small |
| line 749 | `card.evolved.evolved_aegis_of_the_last_keep.desc` | 250/13/3 | 2 at 35 | 1, 236.1, small |
| line 754 | `card.evolved.evolved_thurible_of_judgement.desc` | 250/13/3 | 2 at 35 | 1, 245.7, small |
| line 869 | `card.relic.reliquary.desc` | 250/13/2 | 2 at 35 | 1, 205.5, small |
| line 879 | `card.relic.gamblers_bones.desc` | 250/13/2 | 2 at 35 | 1, 221.1, small |
| line 895 | `card.mutation.mutation_fire_blazing_hooves.line` | 250/13/2 | 2 at 35 | 1, 227.1, small |
| line 919 | `card.mutation.mutation_frost_rime_horns.line` | 250/13/2 | 2 at 35 | 1, 218.2, small |
| line 944 | `achievement.achievement_unbroken_oath.task` | 300/13/2 | 2 at 42 | 1, 285.0, small |
| line 959 | `bestiary.enemy_la1_giant_boar_raider.lore` | 312/15/8 | 6 at 37 | 5, 308.1, small |
| line 960 | `bestiary.enemy_la1_giant_gargoyle_hound.lore` | 312/15/8 | 6 at 37 | 5, 303.8, small |
| line 961 | `bestiary.enemy_la1_giant_battering_rammer.lore` | 312/15/8 | 6 at 37 | 5, 311.0, small |
| line 962 | `bestiary.enemy_la1_siege_breaker_ogre.lore` | 312/15/8 | 5 at 37 | 4, 308.6, small |
| line 964 | `bestiary.enemy_la1_powder_badger.lore` | 312/15/8 | 5 at 37 | 4, 306.0, small |
| line 966 | `bestiary.enemy_la1_skull_banner_warchief.lore` | 312/15/8 | 4 at 37 | 3, 291.6, small |
| line 967 | `bestiary.enemy_la1_fox_plunder_rider.lore` | 312/15/8 | 4 at 37 | 3, 304.0, small |
| line 968 | `bestiary.enemy_la2_giant_briar_thrall.lore` | 312/15/8 | 6 at 37 | 5, 302.4, small |
| line 969 | `bestiary.enemy_la2_giant_dire_wolf.lore` | 312/15/8 | 6 at 37 | 5, 303.0, small |
| line 970 | `bestiary.enemy_la2_giant_barkskin_treant.lore` | 312/15/8 | 5 at 37 | 4, 304.5, small |
| line 972 | `bestiary.enemy_la2_briar_huntmistress.lore` | 312/15/8 | 5 at 37 | 4, 282.1, small |
| line 973 | `bestiary.enemy_la2_rotcap_sporemother.lore` | 312/15/8 | 5 at 37 | 4, 312.0, small |
| line 974 | `bestiary.enemy_la2_hollowmoon_owl.lore` | 312/15/8 | 5 at 37 | 4, 290.4, small |
| line 975 | `bestiary.enemy_la2_wolfmother_thane.lore` | 312/15/8 | 4 at 37 | 3, 308.4, small |
| line 976 | `bestiary.enemy_la2_reliquary_hart.lore` | 312/15/8 | 4 at 37 | 3, 308.9, small |
| line 977 | `bestiary.enemy_la3_giant_bog_drowned.lore` | 312/15/8 | 6 at 37 | 5, 299.9, small |
| line 978 | `bestiary.enemy_la3_giant_marsh_leech.lore` | 312/15/8 | 5 at 37 | 4, 306.6, small |
| line 979 | `bestiary.enemy_la3_giant_mire_troll.lore` | 312/15/8 | 5 at 37 | 4, 299.3, small |
| line 981 | `bestiary.enemy_la3_fen_hydra_spawn.lore` | 312/15/8 | 4 at 37 | 3, 300.9, small |
| line 986 | `bestiary.enemy_la4_giant_sand_skitterer.lore` | 312/15/8 | 6 at 37 | 5, 282.7, small |
| line 987 | `bestiary.enemy_la4_giant_jackal_raider.lore` | 312/15/8 | 5 at 37 | 4, 306.3, small |
| line 989 | `bestiary.enemy_la4_giant_dune_scorpion.lore` | 312/15/8 | 5 at 37 | 4, 303.3, small |
| line 992 | `bestiary.enemy_la4_great_roc.lore` | 312/15/8 | 5 at 37 | 4, 305.5, small |
| line 993 | `bestiary.enemy_la4_sand_khan_of_the_jackals.lore` | 312/15/8 | 5 at 37 | 4, 299.9, small |
| line 994 | `bestiary.enemy_la4_gold_thief_on_a_sand_strider.lore` | 312/15/8 | 4 at 37 | 3, 296.8, small |
| line 995 | `bestiary.enemy_la5_giant_frost_draugr.lore` | 312/15/8 | 6 at 37 | 5, 310.5, small |
| line 996 | `bestiary.enemy_la5_giant_snow_stalker.lore` | 312/15/8 | 5 at 37 | 4, 302.9, small |
| line 999 | `bestiary.enemy_la5_frostbow_draugr.lore` | 312/15/8 | 5 at 37 | 4, 305.5, small |
| line 1000 | `bestiary.enemy_la5_icebound_mortarman.lore` | 312/15/8 | 4 at 37 | 3, 307.8, small |
| line 1003 | `bestiary.enemy_la5_draugr_sled_robber.lore` | 312/15/8 | 4 at 37 | 3, 311.8, small |
| line 1004 | `bestiary.enemy_la6_giant_ash_thrall.lore` | 312/15/8 | 6 at 37 | 5, 311.7, small |
| line 1005 | `bestiary.enemy_la6_giant_hellhound.lore` | 312/15/8 | 5 at 37 | 4, 306.3, small |
| line 1006 | `bestiary.enemy_la6_giant_iron_juggernaut.lore` | 312/15/8 | 6 at 37 | 5, 311.0, small |
| line 1008 | `bestiary.enemy_la6_ruin_arbalester.lore` | 312/15/8 | 6 at 37 | 5, 307.9, small |
| line 1009 | `bestiary.enemy_la6_twin_forge_wardens.lore` | 312/15/8 | 5 at 37 | 4, 310.1, small |
| line 1013 | `bestiary.enemy_la7_giant_redcap_cutthroat.lore` | 312/15/8 | 6 at 37 | 5, 305.4, small |
| line 1015 | `bestiary.enemy_la7_giant_blackthorn_knight.lore` | 312/15/8 | 5 at 37 | 4, 299.9, small |
| line 1016 | `bestiary.enemy_la7_briar_boggart.lore` | 312/15/8 | 5 at 37 | 4, 310.2, small |
| line 1021 | `bestiary.enemy_la7_hob_horse_thief.lore` | 312/15/8 | 5 at 37 | 4, 310.4, small |
| line 1022 | `bestiary.enemy_la8_giant_marble_acolyte.lore` | 312/15/8 | 6 at 37 | 5, 290.0, small |
| line 1023 | `bestiary.enemy_la8_giant_brazen_eye_wheel.lore` | 312/15/8 | 5 at 37 | 4, 308.6, small |
| line 1024 | `bestiary.enemy_la8_giant_dawn_lancer.lore` | 312/15/8 | 6 at 37 | 5, 306.7, small |
| line 1025 | `bestiary.enemy_la8_gold_seam_titan.lore` | 312/15/8 | 4 at 37 | 3, 311.9, small |
| line 1027 | `bestiary.enemy_la8_smoke_chain_bearer.lore` | 312/15/8 | 4 at 37 | 3, 294.3, small |
| line 1028 | `bestiary.enemy_la8_seraph_of_the_long_watch.lore` | 312/15/8 | 5 at 37 | 4, 279.1, small |
| line 1030 | `bestiary.enemy_la8_treasury_chariot.lore` | 312/15/8 | 5 at 37 | 4, 309.0, small |
| line 802 | `card.weapon.pyre_nova.rank4` | 250/11/3 | 2 at 41 | 1, 95.3, small |
| line 808 | `card.weapon.rime_glaive.rank2` | 250/11/3 | 2 at 41 | 1, 89.2, small |
| line 815 | `card.weapon.iron_bulwark.rank5` | 250/11/3 | 2 at 41 | 1, 112.8, small |
| line 819 | `card.weapon.iron_snares.rank5` | 250/11/3 | 2 at 41 | 1, 93.7, small |
| existing Bestiary entry | `Carved to guard the keep's gutters from ` | 312/15/8 | 6 at 37 | 5, 304.5, small |
| existing Bestiary entry | `Some brigand lord once bolted stolen sie` | 312/15/8 | 7 at 37 | 6, 299.9, small |
| existing Bestiary entry | `Deserters from three rival baronies who ` | 312/15/8 | 8 at 37 | 7, 302.5, small |
| existing Bestiary entry | `Every rout begins when a herald loses hi` | 312/15/8 | 7 at 37 | 6, 289.8, small |
| existing Bestiary entry | `Built for smashing postern gates when ti` | 312/15/8 | 7 at 37 | 6, 308.3, small |
| existing Bestiary entry | `Perched motionless along every ruined pa` | 312/15/8 | 6 at 37 | 5, 300.4, small |
| existing Bestiary entry | `After three siege winters without a prop` | 312/15/8 | 7 at 37 | 6, 298.6, small |
| existing Bestiary entry | `No battle ends before the Camp Looters f` | 312/15/8 | 5 at 37 | 4, 312.0, small |
| existing Bestiary entry | `Once sergeant-at-arms to Castellan Vane,` | 312/15/8 | 7 at 37 | 5, 310.0, small |
| existing Bestiary entry | `He wears the hide of the last beast that` | 312/15/8 | 7 at 37 | 6, 302.2, small |
| existing Bestiary entry | `Bigger than a warhound and twice as pati` | 312/15/8 | 7 at 37 | 6, 282.7, small |
| existing Bestiary entry | `Centuries of woodcutters' axes chipped a` | 312/15/8 | 7 at 37 | 5, 309.8, small |
| existing Bestiary entry | `They grow their own bowstrings from sine` | 312/15/8 | 6 at 37 | 5, 309.9, small |
| existing Bestiary entry | `Hunters call them widow's caps because o` | 312/15/8 | 6 at 37 | 5, 307.3, small |
| existing Bestiary entry | `Each swollen husk rattles like a basket ` | 312/15/8 | 6 at 37 | 5, 303.5, small |
| existing Bestiary entry | `Exiled hedge-witches who traded bread an` | 312/15/8 | 6 at 37 | 5, 306.6, small |
| existing Bestiary entry | `You never hear the wingbeat of a Blackwo` | 312/15/8 | 6 at 37 | 5, 311.0, small |
| existing Bestiary entry | `Farmers near the forest edge swear the e` | 312/15/8 | 7 at 37 | 6, 309.4, small |
| existing Bestiary entry | `Pilgrims who vanish in Blackwood Weald l` | 312/15/8 | 7 at 37 | 6, 302.4, small |
| existing Bestiary entry | `The iron chain still dangling from its f` | 312/15/8 | 6 at 37 | 5, 310.6, small |
| existing Bestiary entry | `Oldest of the Weald's coven, she stopped` | 312/15/8 | 7 at 37 | 6, 292.9, small |
| existing Bestiary entry | `Pole-men who missed the rotten boardwalk` | 312/15/8 | 6 at 37 | 5, 307.1, small |
| existing Bestiary entry | `Fen-dwellers smear tallow on their boots` | 312/15/8 | 6 at 37 | 5, 304.5, small |
| existing Bestiary entry | `Whenever a section of the Mire's old cau` | 312/15/8 | 6 at 37 | 5, 291.4, small |
| existing Bestiary entry | `No bird in the Mire dares peck a Venom T` | 312/15/8 | 6 at 37 | 5, 299.6, small |
| existing Bestiary entry | `Swamp gas turns a drowned dockhand into ` | 312/15/8 | 6 at 37 | 5, 302.9, small |
| existing Bestiary entry | `A single Broodmother weighs more than a ` | 312/15/8 | 6 at 37 | 5, 309.4, small |
| existing Bestiary entry | `Travellers mistake her swinging lantern ` | 312/15/8 | 6 at 37 | 5, 307.7, small |
| existing Bestiary entry | `Whatever fever lives in the Blighted Mir` | 312/15/8 | 6 at 37 | 5, 293.1, small |
| existing Bestiary entry | `Half-catfish, half-nightmare, and entire` | 312/15/8 | 7 at 37 | 6, 308.0, small |
| existing Bestiary entry | `Nobody knows who buys rugs and brassware` | 312/15/8 | 8 at 37 | 6, 311.6, small |
| existing Bestiary entry | `Too stubborn to die from drinking bog po` | 312/15/8 | 6 at 37 | 5, 310.2, small |
| existing Bestiary entry | `Her salvaged ship's bell tolls for every` | 312/15/8 | 6 at 37 | 5, 308.7, small |
| existing Bestiary entry | `Caravans hang copper bells under their w` | 312/15/8 | 7 at 37 | 6, 307.0, small |
| existing Bestiary entry | `Desert outriders who run faster on bare ` | 312/15/8 | 6 at 37 | 5, 307.4, small |
| existing Bestiary entry | `They stare straight into the desert noon` | 312/15/8 | 7 at 37 | 6, 294.8, small |
| existing Bestiary entry | `Bred inside sunken braziers beneath the ` | 312/15/8 | 6 at 37 | 5, 308.3, small |
| existing Bestiary entry | `Old desert guides say you can outrun a s` | 312/15/8 | 7 at 37 | 6, 305.6, small |
| existing Bestiary entry | `Cut a desert wind in two and you only ha` | 312/15/8 | 6 at 37 | 5, 309.9, small |
| existing Bestiary entry | `Sun-bleached priests who forgot the name` | 312/15/8 | 6 at 37 | 5, 304.7, small |
| existing Bestiary entry | `Even barely fledged from the cliff eyrie` | 312/15/8 | 7 at 37 | 5, 309.2, small |
| existing Bestiary entry | `When a ridge of smooth sand begins racin` | 312/15/8 | 6 at 37 | 5, 304.4, small |
| existing Bestiary entry | `Forged from volcanic glass and temple br` | 312/15/8 | 7 at 37 | 6, 304.6, small |
| existing Bestiary entry | `High cantor of the scorched shrines, she` | 312/15/8 | 7 at 37 | 6, 308.9, small |
| existing Bestiary entry | `Soldiers who marched over Frostpeak Pass` | 312/15/8 | 7 at 37 | 6, 299.2, small |
| existing Bestiary entry | `Grey as winter scree and twice as silent` | 312/15/8 | 7 at 37 | 6, 298.9, small |
| existing Bestiary entry | `Sworn bodyguards of long-dead jarls who ` | 312/15/8 | 6 at 37 | 5, 294.9, small |
| existing Bestiary entry | `Slatted iron visors save them from snow-` | 312/15/8 | 6 at 37 | 5, 307.1, small |
| existing Bestiary entry | `Mountain shepherds stopped trying to pen` | 312/15/8 | 7 at 37 | 6, 301.8, small |
| existing Bestiary entry | `Every mallet blow against his rune-pilla` | 312/15/8 | 6 at 37 | 5, 305.2, small |
| existing Bestiary entry | `Smaller than true dragons yet meaner by ` | 312/15/8 | 6 at 37 | 5, 306.8, small |
| existing Bestiary entry | `When frost cracks like pistol shot benea` | 312/15/8 | 6 at 37 | 5, 304.0, small |
| existing Bestiary entry | `He ruled three valleys before the endles` | 312/15/8 | 7 at 37 | 6, 307.9, small |
| existing Bestiary entry | `Mountaineers tell stories of a pale woma` | 312/15/8 | 7 at 37 | 6, 304.1, small |
| existing Bestiary entry | `When the citadel's outer wall burned, it` | 312/15/8 | 6 at 37 | 5, 306.3, small |
| existing Bestiary entry | `Forged inside the citadel's inner kilns ` | 312/15/8 | 6 at 37 | 5, 305.2, small |
| existing Bestiary entry | `They weld iron grates over their own fac` | 312/15/8 | 6 at 37 | 5, 303.4, small |
| existing Bestiary entry | `Half forge-gremlin, half walking furnace` | 312/15/8 | 6 at 37 | 5, 305.4, small |
| existing Bestiary entry | `Built like a walking siege engine with a` | 312/15/8 | 7 at 37 | 6, 302.3, small |
| existing Bestiary entry | `When the citadel ran short of siege shel` | 312/15/8 | 7 at 37 | 6, 299.0, small |
| existing Bestiary entry | `He carries a whole hearthfire behind his` | 312/15/8 | 6 at 37 | 5, 303.1, small |
| existing Bestiary entry | `Citadel discipline is simple: as long as` | 312/15/8 | 5 at 37 | 4, 305.0, small |
| existing Bestiary entry | `He threw away his shield the day he real` | 312/15/8 | 6 at 37 | 5, 308.2, small |
| existing Bestiary entry | `Once court astrologer to the Ashen Monar` | 312/15/8 | 7 at 37 | 6, 308.4, small |
| existing Bestiary entry | `Old border ballads warn never to shelter` | 312/15/8 | 6 at 37 | 5, 295.7, small |
| existing Bestiary entry | `Hounds of the moonlit glade bark only af` | 312/15/8 | 6 at 37 | 5, 309.8, small |
| existing Bestiary entry | `Lost riders follow its soft lantern glow` | 312/15/8 | 6 at 37 | 5, 309.1, small |
| existing Bestiary entry | `The low blue mushrooms beside the lily p` | 312/15/8 | 8 at 37 | 7, 302.0, small |
| existing Bestiary entry | `Fae courts never send one spy when a cra` | 312/15/8 | 6 at 37 | 5, 309.4, small |
| existing Bestiary entry | `Every village elder knows you never step` | 312/15/8 | 8 at 37 | 7, 311.3, small |
| existing Bestiary entry | `Those who dance to the glade's pipes do ` | 312/15/8 | 6 at 37 | 5, 306.7, small |
| existing Bestiary entry | `Drawn not to hearth-candles but to the g` | 312/15/8 | 6 at 37 | 5, 309.1, small |
| existing Bestiary entry | `Hobs collect every lost horseshoe nail, ` | 312/15/8 | 7 at 37 | 6, 303.0, small |
| existing Bestiary entry | `Master of the moonlit chase, he hunts mo` | 312/15/8 | 8 at 37 | 7, 310.9, small |
| existing Bestiary entry | `Her porcelain smile never cracks, whethe` | 312/15/8 | 8 at 37 | 7, 311.2, small |
| existing Bestiary entry | `Carved as silent witness statues along t` | 312/15/8 | 7 at 37 | 6, 306.0, small |
| existing Bestiary entry | `No axle holds them and no hand pushes th` | 312/15/8 | 6 at 37 | 5, 310.1, small |
| existing Bestiary entry | `Built to hold the high archway against a` | 312/15/8 | 6 at 37 | 5, 310.9, small |
| existing Bestiary entry | `They need no eyes behind their bronze sl` | 312/15/8 | 6 at 37 | 5, 306.5, small |
| existing Bestiary entry | `Meant to swing peacefully above marble a` | 312/15/8 | 6 at 37 | 5, 297.5, small |
| existing Bestiary entry | `They joust without horses, crossing twen` | 312/15/8 | 7 at 37 | 6, 299.3, small |
| existing Bestiary entry | `Priests mended the terrace's broken idol` | 312/15/8 | 6 at 37 | 5, 291.9, small |
| existing Bestiary entry | `He carries a doorway on his back so rein` | 312/15/8 | 6 at 37 | 5, 305.7, small |
| existing Bestiary entry | `While its astrolabe rings spin in step, ` | 312/15/8 | 6 at 37 | 5, 310.6, small |
| existing Bestiary entry | `Forged from temple iron to keep trespass` | 312/15/8 | 7 at 37 | 6, 311.7, small |
| existing Bestiary entry | `First guardian of the high gate and last` | 312/15/8 | 6 at 37 | 5, 297.9, small |
| existing Bestiary entry | `Its three notched halos hum in cool marb` | 312/15/8 | 8 at 37 | 6, 301.8, small |
| existing Bestiary entry | `The last castellan still defends a court` | 312/15/8 | 5 at 37 | 4, 296.3, small |
| existing Bestiary entry | `A stag-skull keeper who wears what the f` | 312/15/8 | 5 at 37 | 4, 299.2, small |
| existing Bestiary entry | `A drowned noble still hauling the iron t` | 312/15/8 | 5 at 37 | 4, 300.6, small |
| existing Bestiary entry | `A ruler held upright by wind and carried` | 312/15/8 | 5 at 37 | 4, 300.8, small |
| existing Bestiary entry | `A crowned figure who keeps a pass long a` | 312/15/8 | 5 at 37 | 4, 288.1, small |
| existing Bestiary entry | `The citadel's war king is now a furnace ` | 312/15/8 | 5 at 37 | 4, 304.9, small |
| existing Bestiary entry | `A fae queen who treats the glade as a co` | 312/15/8 | 5 at 37 | 4, 306.0, small |
| existing Bestiary entry | `The last lord commands a host that has k` | 312/15/8 | 6 at 37 | 5, 309.0, small |

## Errors of the new check on the file as it stands

None.
