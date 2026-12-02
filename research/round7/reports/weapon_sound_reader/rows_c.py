# Rows, part C: what a hit does, the six fusions, weapon changes in a run, and the rows of other
# groups that only the catalogue lists by ID. Executed by build_events.py.

# ---------------- What a hit does: body impacts ----------------
r('hit_edge', 'W', 'A blade lands on a body',
  BW + ', Hits and re-hits (`A cut, gust, ring, wave, beam pass, blast, snap or bolt hits each foe at most once`); Weapons 1, 6, 9',
  'A Greatsword cut, a hatchet or a glaive pass hits a foe.',
  'many per second', NO,
  'A heavy edge biting into padded leather and a body behind it: one short dull chop with a faint scrape of steel. Close, dry, not wet, no gore. ' + OUT,
  0.25, 'one-shot', 3, 'must', '',
  'greatsword; evolved_crimson_oath; cinder_hatchets; evolved_wildfire_volley; rime_glaive; evolved_winters_crescent', 'W02; W09',
  'Family: the three weapons with an iron edge share one hit. A crowd takes many hits in one frame. PROPOSAL: at most 3 voices of this row and one play per attack per 0.05 s, the rest dropped; the writer sets one rule for all hit rows.')
r('hit_point', 'W', 'A point lands on a body', BW + ', Weapons 2 and 4; The Wild Hunt (arrows)',
  'A lance jab or couched thrust, or an arrow, hits a foe (an arrow may pierce 1 to 4 foes).',
  'many per second', NO,
  'An iron point driven into leather and a body behind it: one tight short thock, drier and higher than a chop. Close, no gore. ' + OUT,
  0.2, 'one-shot', 3, 'must', '',
  'knight_lance; evolved_sunderlance; longbow; evolved_bow_of_the_long_winter; unbroken_charge; the_wild_hunt', 'W06; W09',
  'Family: the piercing weapons share one hit. Same voice limit as hit_edge.')
r('hit_blunt', 'W', 'The flail ball lands on a body',
  BW + ', Weapon 3 (w_flail_ball_radius_L; weapon_rehit_gate_s 0.50 s); Comet Flail (comet)',
  'A flail ball or the comet passes through a foe (the same foe at most once in 0.50 s).',
  'many per second', NO,
  'A spiked iron ball thudding into a body: one heavy blunt thump with a short crunch and a jolt of chain. Close, dry, no gore. ' + OUT,
  0.25, 'one-shot', 3, 'must', '', 'spiked_flail; evolved_morning_star_of_ruin; comet_flail', 'W18',
  'Family: the orbit weapons share one hit. The Rune Stones have their own hit (stone_bounce). The magic weapons (fire, wind, wave, bolt, smoke, beam, curse, pool) are heard in their own cast and landing rows and in the status rows; they get no separate body impact.')
r('hit_crit', 'W', 'A critical hit',
  BW + ', Which build stats change each weapon, line 1240 (critical hits roll per foe per hit; settings crit_base_chance and crit_damage_mult are in BALANCE-build.md; `Bleed and Burn ticks never crit`)',
  'A weapon hit rolls a critical hit (BALANCE-build.md: 5 percent of direct hits, up to 15 with a relic; +50 percent damage).',
  'many per second', NO,
  'One tight bright tick, like a small hammer tapping an anvil once, very short and clean, made to sit on top of another impact. Dry. ' + OUT,
  0.15, 'one-shot', 2, 'should', '', '; '.join(base_ids + fus_ids), '',
  'A layer over any hit, for all 18 weapons and the 6 fusions. At most 1 voice and one play per 0.1 s. The picture of a crit (a number or a flash) is in the run screens, not in my files.')

# ---------------- What a hit does: the six statuses ----------------
STREF = (BW + ', Kinds and budgets (`Bleed and Burn from its own hits`; `Rot and Shock help every weapon`; `Chill, Freeze, push and root add no budgeted damage`); '
         'the status table itself is GAME-PLAN-systems.md section 4, Status effects')
r('st_bleed', 'W', 'Steel hit: Bleed takes hold', STREF + '; Weapons 1, 10, 11',
  'A hit adds a Bleed stack to a foe that had none (Greatsword and Iron Snares from rank 1, Aegis of the Last Keep).',
  'many per second', NO,
  'A honed edge drawn fast across thick leather: one short rasping slit and a single dull drip after it. Close, dry, no gore, no cry. ' + OUT,
  0.25, 'one-shot', 2, 'could', '',
  'greatsword; evolved_crimson_oath; iron_snares; evolved_maw_of_the_pit; evolved_aegis_of_the_last_keep; stormward_snares', 'W60',
  'PROPOSAL for all the status rows: play only when the status lands on a foe that did not have it, at most 1 voice per status and one play per 0.15 s. No sound for a tick of Bleed or Burn. The same six statuses come from mount mutations (GAME-PLAN-systems.md section 7): the rider reader\'s rows can use these sounds.')
r('st_burn', 'W', 'Fire hit: Burn takes hold', STREF + '; Weapons 5, 6, 7',
  'A hit sets a foe burning (Fireball and Cinder Hatchets from rank 3, Pyre of Kings, Comet Flail, Frostfire Maelstrom).',
  'many per second', NO,
  'Cloth and hair catching fire: one quick flare and a short fluttering crackle of small flame. Close, dry. ' + OUT,
  0.3, 'one-shot', 2, 'should', '',
  'fireball; evolved_hellfire_barrage; cinder_hatchets; evolved_wildfire_volley; evolved_pyre_of_kings; comet_flail; frostfire_maelstrom', 'W55',
  'See st_bleed for the play rule. The Fire death of a burning foe (FX4) is in GAME-PLAN-systems.md section 4, not in my files: no row here.')
r('st_chill', 'W', 'Frost hit: Chill takes hold', STREF + '; Weapons 4, 8, 9',
  'A hit adds a Chill stack and the foe slows (Longbow and Frost Horn from rank 1, Rime Glaive from rank 3, The Wild Hunt arrows).',
  'many per second', NO,
  'Frost creeping over cloth and iron: a tiny dry crackle and a thin cold breath. Very short, close, bright. ' + OUT,
  0.25, 'one-shot', 2, 'should', '', 'longbow; frost_horn; rime_glaive; evolved_winters_crescent; the_wild_hunt', 'W56',
  'See st_bleed for the play rule.')
r('freeze', 'W', 'A foe Freezes',
  STREF + '; Weapon 4 (`Freeze outright (evolved)`), Weapon 8, Frostfire Maelstrom',
  'A foe reaches three Chill stacks, or is hit by Bow of the Long Winter, Horn of the Long Winter or the ice ring of Frostfire Maelstrom: it stops and cannot move or attack.',
  'many per second', NO,
  'Water freezing solid in an instant: a fast rising crackle that ends in one hard glassy clink. Close, bright, dry. ' + OUT,
  0.4, 'one-shot', 3, 'should', '',
  'longbow; frost_horn; rime_glaive; evolved_bow_of_the_long_winter; evolved_horn_of_the_long_winter; evolved_winters_crescent; frostfire_maelstrom; the_wild_hunt', 'W56',
  'A whole front can freeze in one gust: at most 2 voices and one play per 0.1 s. The thaw at the end of status_freeze_s is in BALANCE-build.md, not in my files: no row.')
r('st_shock', 'W', 'Storm hit: Shock is set, then spent on the next hit', STREF + '; Weapons 12, 13, 14',
  'A bolt, a Wyrd Stone or a falcon leaves Shock on a foe; the next hit from any weapon deals extra damage and the Shock ends.',
  'many per second', NO,
  'A sharp little discharge of static: one dry bright snap with a split-second buzz before it. Very short, close. No thunder. ' + OUT,
  0.2, 'one-shot', 3, 'should', '',
  'thunder_bell; evolved_doom_bell; evolved_wyrd_stones; storm_falcons; evolved_storm_eagles; stormward_snares; the_wild_hunt', 'W57',
  'PROPOSAL: play it when the Shock is spent (the hit that takes the bonus), not when it is set; the set is already heard in the bolt. See st_bleed for the limit.')
r('st_smite', 'W', 'Holy hit: Smite on an elite, giant, boss or lord',
  STREF + '; Weapon 2 (w_lance_couch_smite), Weapons 15, 16; Cathedral of Dawn; Unbroken Charge',
  'A couched lance hit, a Censer tick, a Ray pass or a Cathedral hit lands on an elite, giant, boss or lord and deals extra damage; ordinary foes take the plain hit.',
  'per second', NO,
  'A short burst of light on a hard target: one warm bright ping of struck bronze with a quick airy flare round it. Close, clean. One strike, no tune. ' + OUT,
  0.3, 'one-shot', 2, 'should', '',
  'knight_lance; evolved_sunderlance; censer; evolved_thurible_of_judgement; saints_ray; evolved_eye_of_dawn; cathedral_of_dawn; unbroken_charge', 'W58',
  'Heard only on big targets, so it tells the player that the Holy weapon is working on the boss. At most one play per 0.25 s.')
r('st_rot', 'W', 'Blight hit: Rot takes hold', STREF + '; Weapons 3, 17, 18',
  'A flail hit, a curse strike or a mire tick puts Rot on a foe that had none: it takes more damage from every source.',
  'many per second', NO,
  'Rotten wood giving way: a soft damp crunch and a faint hiss of spores. Short, earthy, close. Not wet, no gore. ' + OUT,
  0.3, 'one-shot', 2, 'could', '',
  'spiked_flail; evolved_morning_star_of_ruin; blight_curse; evolved_pestilence; plague_mire; evolved_drowned_fen; comet_flail', 'W59',
  'See st_bleed for the play rule.')

# ---------------- The six fusions ----------------
r('unbroken_wave', 'W', 'Unbroken Charge: the lance lands and the shield answers',
  BW + ', Unbroken Charge row; Unbroken Charge (Knight\'s Lance + Iron Bulwark); ' + GC + ', Armoury and build IDs, unbroken_charge',
  'Each lance attack (every 1.1 s) that hits at least one foe sends one wave 2.6 L round the knight. While couched, the shield also blocks one enemy hit every 1.5 s.',
  'per second', NO,
  'A lance strike answered at once by a shield: a deep plate-backed boom leaving on all sides with a warm ring of bronze inside it, heavier and rounder than a plain shield slam. Close, dry. ' + OUT,
  0.7, 'one-shot', 2, 'should', 'lance_jab,lance_couch_ready,lance_couched,bulwark_block,hit_point,st_smite', 'unbroken_charge', 'W61',
  'The thrusts use lance_jab and lance_couched; the block uses bulwark_block; this row is the fusion\'s own sound.')
r('stormward_bolt', 'W', 'Stormward Snares: a snap calls a bolt',
  BW + ', Stormward Snares row; Stormward Snares (Thunder Bell + Iron Snares); ' + GC + ', Armoury and build IDs, stormward_snares',
  'Each snare that snaps calls one bolt on the snared spot, which then jumps twice to the nearest foes.',
  'per second', NO,
  'Lightning striking an iron trap: one heavy crack straight into metal, a ringing sizzle of charged iron, and a short earthen thud. No rolling thunder. ' + OUT,
  0.6, 'one-shot', 3, 'should', 'snare_drop,snare_snap,snare_fade,chain_jump,st_shock,st_bleed', 'stormward_snares', 'W62',
  'The drop, snap and fade use the Iron Snares rows; the jumps use chain_jump.')
r('frostfire_ice', 'W', 'Frostfire Maelstrom: the ice ring',
  BW + ', Frostfire Maelstrom row; Frostfire Maelstrom (Pyre Nova + Frost Horn); ' + GC + ', Armoury and build IDs, frostfire_maelstrom',
  'Every 2.4 s a ring of ice grows from the knight to 2.9 L in 0.6 s and Freezes ordinary foes outright; the fire ring follows 0.6 s later.',
  'per second', NO,
  'A ring of freezing air leaving the rider on all sides: a hollow cold whoosh, like breath through a great horn with no note, and a wave of fine ice crackling as it spreads. Open ground. ' + OUT,
  0.8, 'one-shot', 2, 'should', 'pyre_ring,freeze,st_burn', 'frostfire_maelstrom', 'W63',
  'The fire ring uses pyre_ring; frozen foes use freeze; the shatter is the next row.')
r('frostfire_shatter', 'W', 'Frostfire Maelstrom: a Frozen foe shatters',
  BW + ', Frostfire Maelstrom row, setting f_frostfire_shatter_mult (1.5 x)',
  'The fire ring hits a foe that is still Frozen: that hit deals 1.5 x damage.',
  'many per second', NO,
  'A block of ice bursting in sudden heat: one sharp crack, a scatter of hard shards, and a quick hiss of steam. Bright, close. ' + OUT,
  0.4, 'one-shot', 3, 'should', '', 'frostfire_maelstrom', 'W63',
  'Many foes can shatter in one ring: at most 2 voices.')
r('wildhunt_volley', 'W', 'The Wild Hunt: two homing arrows',
  BW + ', The Wild Hunt row; The Wild Hunt (Storm Falcons + Longbow); ' + GC + ', Armoury and build IDs, the_wild_hunt',
  'Every 0.70 s two arrows leave and curve toward foes the falcons have marked, else the nearest.',
  'per second', NO,
  'Two bowstrings loosed as one beside a beating wing: a doubled dry thrum, two arrows hissing away on a curve, and a faint crackle of sparks riding with them. Open air. No cry. ' + OUT,
  0.5, 'one-shot', 3, 'should', 'falcon_call,falcon_circle,falcon_dive,falcon_strike,hit_point,st_chill,st_shock', 'the_wild_hunt', 'W64',
  'The falcons use the Storm Falcons rows; arrow hits use hit_point.')
r('wildhunt_mark', 'W', 'The Wild Hunt: a dive marks its target',
  BW + ', The Wild Hunt row, setting f_wildhunt_mark_s (4.0 s)',
  'A falcon dive lands and marks that foe for 4.0 s; the arrows home on it.',
  'per second', NO,
  'A hunting horn heard far off: one short low note, cut off, with a soft snap of a pennon. Distant, dry. One note only, no tune. ' + OUT,
  0.4, 'one-shot', 1, 'could', '', 'the_wild_hunt', '',
  'PROPOSAL, polish only. At most one play per 2 s. My files name the mark but draw none: it needs its picture before it gets a sound.')
r('cathedral_star', 'W', 'Cathedral of Dawn: the star of six beams flashes',
  BW + ', Cathedral of Dawn row; Cathedral of Dawn (Censer + Saint\'s Ray); ' + GC + ', Armoury and build IDs, cathedral_of_dawn',
  'Every 1.0 s six beams 4.5 L long flash out from the knight, one on the facing and one every 60 deg, with Smite on every hit; the smoke circle ticks every 0.25 s.',
  'per second', NO,
  'Six rays of light flashing out at once: one short bright airy burst with the round ring of a struck bronze bowl, cut off quickly, and a shimmer of heat after it. One strike, no tune, no choir. ' + OUT,
  0.5, 'one-shot', 3, 'should', 'censer_bed,st_smite', 'cathedral_of_dawn', 'W65',
  'The smoke uses censer_bed with no tick sound (4 ticks a second).')
r('comet_pass', 'W', 'Comet Flail: the burning comet passes',
  BW + ', Comet Flail row; Comet Flail (Spiked Flail + Fireball); ' + GC + ', Armoury and build IDs, comet_flail',
  'A burning ball 0.5 L wide circles the knight once a second on a 2.1 L chain; each full circle it hurls one fireball at the densest group.',
  'per second', NO,
  'A heavy iron ball wrapped in flame swinging past on a chain: a low whoosh with a roaring flutter of fire and a rattle of hot links. Close, dry. No impact. ' + OUT,
  0.5, 'one-shot', 3, 'should', 'flail_chain_bed,fireball_cast,fireball_blast,hit_blunt,st_burn,st_rot', 'comet_flail', 'W66',
  'The fireball uses fireball_cast and fireball_blast; hits use hit_blunt.')

# ---------------- Weapon changes in a run ----------------
r('weapon_taken', 'W', 'A new weapon is taken into a slot',
  BW + ', top (`6 weapon and 6 relic slots; five ranks`); ' + GC + ', Armoury and build IDs; GAME-PLAN-systems.md section 4 (`Rank 1 is the card that gives the weapon`)',
  'The player picks a weapon card at rank 1 (or starts the run with the starter): the weapon appears and begins to fire.',
  'per run', NO,
  'A weapon lifted from a wooden rack: one knock of wood, a pull of a leather strap, and a short clean ring of iron. Close and dry. ' + OUT,
  0.6, 'one-shot', 1, 'should', '', '; '.join(base_ids), 'W01',
  'Up to 6 times a run. The card screen and its pick sound are the cards reader\'s (group R); this row is the weapon layer on top. PROPOSAL: the writer may fold it into the card-taken sound.')
r('weapon_rank', 'W', 'A weapon gains a rank',
  BW + ', How to read a weapon section (`The Rank adds list`), and each weapon\'s Rank adds (ranks 2 to 5)',
  'A card or a chest place gives a carried weapon its next rank (2 to 5): the changes in its Rank adds list take effect.',
  'per minute', NO,
  'A whetstone drawn once along a blade, then one firm tap of a hammer setting a rivet. Close, dry, bright at the end. ' + OUT,
  0.5, 'one-shot', 1, 'should', '', '; '.join(base_ids), '',
  'At most 24 times a run (6 slots, 4 ranks each). Same note as weapon_taken: it may be the card-taken sound of group R. In a chest several ranks land together: one play.')

# ---------------- Reward rows that only the catalogue lists by ID ----------------
r('evolution', 'R', 'A weapon evolves',
  GC + ', Armoury and build IDs (18 evolved IDs); ' + BW + ', each weapon\'s Evolved line (`needs` a relic); the screen is GAME-PLAN-systems.md section 6, Evolution and fusion (UI14)',
  'At a chest, a rank 5 weapon with its relic owned is evolved: `the weapon and relic are pulled together, a flash, the new card springs out` (systems section 6).',
  'per run', S13,
  'Iron and a relic drawn together and struck into one: a short rising rush, one deep clean hammer blow on an anvil, and a warm ring that opens out and fades. A stone hall, not dry. No fanfare, no tune. ' + OUT,
  1.8, 'one-shot', 1, 'must', '', '; '.join(evo_ids), 'R09',
  'NOT only mine: the chest reader will hold the UI14 screen. The row is here so that all 18 evolved IDs stand in a members cell. It counts toward achievement_forge_master. PROPOSAL (could): six short element tails, one per element, so that the reveal tells Fire from Frost, in place of 18 separate reveals.')
r('fusion', 'R', 'Two weapons are fused',
  GC + ', Armoury and build IDs (6 fusion IDs and their parents); ' + BW + ', The six fusions (`two weapons at rank 5 (an evolved one counts) plus a chest`); the screen is GAME-PLAN-systems.md section 6 (UI14)',
  'At a chest, two rank 5 weapons are fused: both are used up, the fused weapon takes one slot and the freed slot shows empty.',
  'per run', NO,
  'Two weapons struck into one: two hammer blows close together on an anvil, different in pitch, that melt into a single long warm ring with a low boom under it. A stone hall. No fanfare, no tune. ' + OUT,
  2.0, 'one-shot', 1, 'must', '', '; '.join(fus_ids), 'R10',
  'NOT only mine: see the evolution row. It counts toward achievement_bound_in_union.')
r('achievement', 'R', 'A deed is done and its prize is granted', GC + ', Achievements (9 deeds, each with a Reward ID)',
  'A deed reaches its target at settlement: the prize (an armour set or a dye) is granted once, and the count shows on Results on change or on the header named in the table.',
  'rare', NO,
  'A wax seal pressed onto parchment, then a small bronze medal set down on oak: a soft stamp, and one bright warm ring that fades. Close, dry. No fanfare, no tune. ' + OUT,
  1.2, 'one-shot', 1, 'should', '', '; '.join(deeds), '',
  'The catalogue alone holds the nine IDs; when a deed is granted is GAME-PLAN-systems.md section 10 and exact rules G4, G5 and H5, so the rewards reader may hold the same event. Nine times in the life of a save.')
r('mount_awarded', 'R', 'A new mount is earned',
  GC + ', Stable (`First clear LA1 level 10` and so on; field mount_awarded_id)',
  'The first clear of a land\'s level 10 records a new mount: one of eight animals after the starting Destrier.',
  'rare', NO,
  'A stable door unbarred and swung open: a wooden bar lifted, a heavy door creaking wide, and one stamp of a large animal\'s foot on straw. A stone stable with a short echo. No animal cry. ' + OUT,
  1.5, 'one-shot', 1, 'should', '', '; '.join(m for m in mounts if m != 'mount_destrier'), '',
  'The catalogue holds the nine mount IDs; the reveal screen and the animals\' own sounds are the rider reader\'s and the screens readers\'. Eight times in the life of a save.')
r('bestiary_entry', 'R', 'A Bestiary entry is revealed',
  GC + ', Bestiary (`Use a dark silhouette until the first true kill`; 176 bodies)',
  'The first true kill of a body turns its silhouette into its portrait in the Bestiary.',
  'rare', NO,
  'A page of heavy parchment turned and a quill scratching one short line: a dry leafing sound, then four quick strokes of a nib. Close, quiet. ' + OUT,
  0.8, 'one-shot', 1, 'could', '', '; '.join(bodies), '',
  'The catalogue\'s roster of 176 bodies is built by script from the enemy files; the bodies\' own sounds are the enemy readers\'. This row is only the reveal in the book. Where the player sees it (Results or the Codex) is in the screens files, not here. The 87 attack names in the catalogue are text for the Codex and make no sound.')

# ---------------- Store and Outfitter: what the catalogue lists ----------------
r('weapon_bought', 'U', 'A weapon is bought (Store or Loadout)',
  GC + ', Store and Outfitter, Weapons (11 priced weapons; `Weapon offers use the same purchase and reveal checks in Loadout as in the Store`)',
  'The player pays gold (200 to 1,300) for a starter or a found weapon.',
  'rare', NO,
  'A small stack of gold coins set down on an oak counter, then a weapon lifted from an iron rack with a short ring. Close, dry. ' + OUT,
  1.0, 'one-shot', 1, 'should', '', '; '.join(priced('### Weapons')), '',
  'The buy button and the refusal when gold is short are the interface readers\' (STORES.md and SCREENS-menus.md). This row lists the 11 weapon keys so that the map can name each. greatsword is owned from the start and is never bought.')
r('weapon_offer', 'U', 'A found weapon\'s offer opens',
  GC + ', Store and Outfitter, Weapons (`The eight found weapons use the first displayed loan hand to reveal their offer` (LR23); column Opened by)',
  'The first card hand that shows a found weapon as a loan makes it buyable in the Store and in Loadout from then on.',
  'rare', NO,
  'An iron padlock opened and a small chain falling away: one click, then a short run of links on wood. Close, dry. ' + OUT,
  0.7, 'one-shot', 1, 'could', '', '; '.join(found_weapons), '',
  'Eight times in the life of a save. Where the player is told (in the run, on Results or in the Store) is not in my files: UNKNOWN here; the screens readers hold it.')
r('look_bought', 'U', 'A look is bought (armour, dye, banner, card frame, horse cloth)',
  GC + ', Store and Outfitter, Armour, Dyes, Banners, Card Frames, Horse Cloth (the priced rows)',
  'The player pays gold (200 to 1,500) for a cosmetic item.',
  'rare', NO,
  'A purse of coins set down on oak and a wax seal pressed on a receipt: a soft heavy clink of coin and one dull stamp. Close, dry. ' + OUT,
  0.9, 'one-shot', 1, 'should', 'weapon_bought',
  '; '.join(priced('### Armour') + priced('### Dyes') + priced('### Banners') + priced('### Card Frames') + priced('### Horse Cloth')), '',
  'PROPOSAL: one purchase sound for every tab; it can be the weapon_bought take without the weapon ring. The interface readers hold the Store screens.')
r('equip_armour', 'U', 'An armour set is put on (Outfitter)',
  GC + ', Store and Outfitter, Armour (19 sets, 6 of them deed prizes)',
  'The player selects an owned armour set; the knight in the preview changes.',
  'rare', NO,
  'Plate armour buckled on: two quick strap pulls, a shift of steel plates settling, and one firm buckle click. Close, dry. ' + OUT,
  0.7, 'one-shot', 1, 'should', '', '; '.join(armour), '',
  'One sound for all 19 sets: `No cosmetic changes stats`. The five equip rows are a PROPOSAL of one material per tab; the Outfitter screen itself is the interface readers\'.')
r('equip_dye', 'U', 'A dye is applied (Outfitter)', GC + ', Store and Outfitter, Dyes (24 dyes, 3 of them deed prizes)',
  'The player selects an owned dye; the armour in the preview changes colour.',
  'rare', NO,
  'A cloth dipped in a dye pot and wiped once over metal: a short slosh, a drip, and one soft wet stroke. Close. ' + OUT,
  0.6, 'one-shot', 1, 'could', '', '; '.join(dyes), '', '')
r('equip_banner', 'U', 'A banner is raised (Outfitter)', GC + ', Store and Outfitter, Banners (13 banners)',
  'The player selects an owned banner.',
  'rare', NO,
  'A heavy cloth banner unfurled on its pole: one snap of cloth and a short flutter, with a knock of the wooden pole. Close, dry. ' + OUT,
  0.7, 'one-shot', 1, 'could', '', '; '.join(banners), '', '')
r('equip_frame', 'U', 'A card frame is chosen (Outfitter)', GC + ', Store and Outfitter, Card Frames (7 frames)',
  'The player selects an owned card frame for the level-up cards.',
  'rare', NO,
  'A stiff parchment card slid into a wooden frame with iron corners: a short dry slide and one small click. Close. ' + OUT,
  0.5, 'one-shot', 1, 'could', '', '; '.join(frames), '', '')
r('equip_cloth', 'U', 'A horse cloth is put on (Outfitter)', GC + ', Store and Outfitter, Horse Cloth (6 cloths)',
  'The player selects an owned horse cloth; it follows the selected mount.',
  'rare', NO,
  'A heavy embroidered cloth thrown over a horse\'s back: a broad soft whump of thick cloth and a faint jingle of small brass fittings. Close, dry. No animal sound. ' + OUT,
  0.7, 'one-shot', 1, 'could', '', '; '.join(cloths), '', '')
r('mount_selected', 'U', 'A mount is chosen in the Stable', GC + ', Stable (9 mounts; `No mount is sold or changes stats`)',
  'The player selects an earned mount to ride.',
  'rare', NO,
  'A saddle girth pulled tight and tack settling: a creak of leather, a jingle of bit and buckles, and one stamp of a foot on straw. A stone stable. No animal cry. ' + OUT,
  0.8, 'one-shot', 1, 'should', '', '; '.join(mounts), '',
  'The catalogue holds only the nine IDs. If the rider reader gives each animal a call of its own, that call can play here in place of this sound.')
