# Verdicts for the nine cards of LA1 Borderland Keep.
# Written by /root/la1_la2_boss_sound_checker, Dec 2, 2026.
# Each entry: kind ('own', 'fam', 'gap'), card, key, card_line, verdict,
# right_when, right_sounds_like, right_length_s, reason.
# 'own': key is the cue name after the card name in the reader's event cell.
# 'fam': key is 'family_key|member cue'; the event cell is looked up by the family key.
# 'gap': key is a short tag (kept out of the sheet); event cell is 'GAP: ' + card.
# Card lines are lines of boss-cards/LA1-borderland-keep.md; KB = ENEMIES-bosses.md.

F = 'boss-cards/LA1-borderland-keep.md'
D = 'STATED KB line 231 `after the 0.12 s hitstop the four keys take 0.25 s each of the 1.0 s fall and fade`: the events of the death must fall inside 1.0 s, with a tail to about 1.3 s at most; the sheet has '

ROWS = []

def own(card, key, line, verdict, reason, when='', sl='', ln=''):
    ROWS.append(('own', card, key, line, verdict, when, sl, ln, reason))

def fam(card, famkey, member, line, verdict, reason, when='', sl='', ln=''):
    ROWS.append(('fam', card, famkey + '|' + member, line, verdict, when, sl, ln,
                 'member `' + member + '` (' + card + '): ' + reason))

def gap(card, tag, line, when, sl, ln, reason):
    ROWS.append(('gap', card, tag, line, 'gap', when, sl, ln, reason))

# ---------------------------------------------------------------- Siege-Breaker Ogre
C = 'Siege-Breaker Ogre (LA1)'
own(C, 'ogre_snort', '24, 31; KB 260, 292', 'ok',
    'STATED KB line 260, the B1 Tell line (1.1 s): `Sound: a deep snort, a boot rasping stone twice, the rattle of chain`. It is also Rest key 2 (card line 24 `a snort, steam from the helm\'s nose`) and the second tell of B4 (KB line 292 `then a second, harsher snort`): PROPOSAL the same take, pitched lower in code, no new sound.')
own(C, 'ogre_boot_scrape', '31; KB 260', 'ok',
    'STATED card line 31, B1 tell poses 3 and 4: `back boot scuffs once, dust; boot scuffs again, body coiled low (held as the lane fills)`. Two rasps in 1.0 s fit the 1.1 s tell.')
own(C, 'ogre_timber_creak', '32; KB 270', 'ok',
    'STATED KB line 270, the B2 Tell line (1.0 s): `Sound: the creak of strained timber and a long indrawn grunt`; card line 32 `club rises high overhead`. The prop is a `banded, iron-capped log club` (line 20), as the sheet has it.')
own(C, 'ogre_grunt_inhale', '32; KB 270', 'ok',
    'STATED KB line 270 (as above). 0.9 s fits the 1.0 s tell.')
own(C, 'ogre_dazed_groan', '42; KB 263', 'ok',
    'STATED card line 42, Wall Stun keys 2 and 3: `reeling back, helm askew; 3, dazed sway, eyes unfocused`; KB line 263 `breaker.wall_stun_s` = 1.8. 1.5 s fits.')
own(C, 'ogre_shuffle_step', '37, 38, 41', 'move',
    'STATED card line 37 (the Sees of Wrong Foot): `It turns to face the rider on heavy shuffle steps, one step for every 30 degrees`, `Every step kicks a puff of dust and makes the chains swing, and the third quick step plants a boot across the other`. It is not a walk loop: one play for each turn step (the sheet says loop). The description holds.',
    when='each turn step as the Ogre turns to face the rider, one step for every 30 degrees turned (`ogre.turn_step_deg` = 30), at rest or in a recovery that is not open; these steps are the warning of Wrong Foot, and the third quick step crosses the boots')
own(C, 'ogre_stumble_thud', '38, 41', 'ok',
    'STATED card line 38 `It stumbles to one knee, the club\'s head hits the ground`; line 41 keys 3 and 4.')
own(C, 'ogre_death_fall', '27; KB 231', 'length',
    D + '2.0 s. The description matches the four Death keys of card line 27. Stronger form: the prop is an iron maul (line 43).',
    ln='1.0')
own(C, 'ogre_maul_whirl', '34; KB 292', 'move+reword',
    'STATED card line 34, the second lane of B4: `plants its feet at the end of the first run; wheels round with the maul swinging wide; lowers the maul toward the new lane; coils low (held)`; KB line 292 `breaker.twin.tell_s` = 1.1 for each. The sheet names no part of B4, and its `planted clank` is not on the card: the maul is lowered and held.',
    when='Dread form, the second tell of B4 Twin Charge (1.1 s, between the two runs)',
    sl='A double-headed iron maul bound in chain swings round in one wide half circle, a heavy low whoosh with chain links whipping, then slows and is held low. Dry and close, no ground hit. No voice, no music.')
fam(C, 'chain_body', 'ogre_chain_rattle', '25, 31, 37; KB 260', 'ok',
    'STATED KB line 260 names `the rattle of chain` in the B1 tell, so this take must also be wired to that tell (the row note calls it dressing only). Card: `chains flying back` (line 31), `makes the chains swing` (line 37), `chains clink` (line 25).')
fam(C, 'slam_wood', 'ogre_club_impact', '32; KB 272', 'ok',
    'STATED card line 32 `the downswing lands, the club\'s head buried in the flagstones as the ring\'s damage starts, chips flying`; KB line 272 strike 0.15 s: the first transient on the beat, the tail in the 1.2 s recovery.')
fam(C, 'ground_rumble', 'ogre_quake_rumble', '33; KB 280', 'move+length',
    'STATED KB line 280: the B3 Tell line ends `breaker.quake.tell_s = 1.0 ... Sound: a low rumble that rises in pitch`; card line 33 tell `held on one leg, dust lifting from the ground around it`. The rumble is the warning before the stamp. The sheet has it on the travelling band, 1.4 s, fading. The stamp and the band then have no row: see the gap row.',
    when='tell of B3 Quake Stomp (1.0 s): the foot is lifted and held, dust lifts from the ground; the rumble rises until the foot drops',
    sl='A low rumble under a stone floor that swells and rises in pitch for its whole length, loose grit trembling, cut short at its top. No impact, no voice, no music.',
    ln='1.0')
fam(C, 'wall_crack', 'ogre_wall_crack', '42; KB 263', 'reword',
    'STATED card line 42 `the club cracks into the stakes`, key 1 `impact recoil, club bouncing off the stakes and splinters flying`; KB line 263 `the club hits the wall with a crack`. The sheet has a body hitting a wall; here the club hits wood. The moment holds.',
    sl='An iron-capped log club cracks into a wall of sharpened wooden stakes, one hard splitting wooden crack as the club bounces off, splinters flying and pattering down. Short and dry. No voice, no music.')
gap(C, 'B1 run', '31, 34; KB 262', 'release and travel of B1 Breaker Charge and of each run of B4: the run along the lane, at most 1.0 s, ending in the skid',
    'A very heavy armoured body runs flat out over flagstones, fast pounding boot falls gathering speed with chain whipping behind, passing, ending in a gritty skid of heels. No voice, no music.', '1.0',
    'STATED card line 31 Strike `travel pose, a charging run with the club levelled and chains flying back`, Recovery `skid with heels dug in`; KB line 262 `8 L/s, so the full 8 L lane takes 1.0 s`. The Charge is the first attack of every loop and no row, own or family, has its run. PROPOSAL.')
gap(C, 'B3 stamp', '33; KB 282', 'strike of B3 Quake Stomp: the foot drops and the band travels outward for 1.0 s',
    'One enormous boot stamps a stone floor, a deep hard thud, then a low rumble that rolls outward and fades into settling grit. No voice, no music.', '1.0',
    'STATED card line 33 Strike `the foot drops and the band starts at 1 L as the damage starts`; KB line 282 `Strike, 1.0 s: the foot drops; a band 0.6 L thick grows from 1 L to 6 L in 1.0 s`. With the family rumble moved to the tell, where the kit has it, the stamp and the band have no sound. PROPOSAL.')

# ---------------------------------------------------------------- Brigand Quarrelmaster
C = 'Brigand Quarrelmaster (LA1)'
own(C, 'quarrel_click', '51, 60; KB 326', 'ok',
    'STATED KB line 326, the M2 Tell line: `Sound: one click of the crank before each line`; card line 60 `crank click`. The same click is Entry key 4 (line 51 `a quick turn of the crank, a click`).')
own(C, 'quarrel_bow_creak', '59; KB 315', 'ok',
    'STATED KB line 315, the M1 Tell line (0.9 s): `Sound: the crank\'s ratchet, five sharp clicks, and a long creak of the bow`. The prop is `a heavy wooden repeating crossbow` (line 48).')
own(C, 'quarrel_leap', '61; KB 338', 'ok',
    'STATED card line 61 Strike `travel pose, the leap back with cloak streaming`, Recovery `lands in a crouch`; KB line 338 `it leaps back 3 L in 0.4 s`. 0.5 s fits.')
own(C, 'quarrel_crank_clatter', '59, 65, 67; KB 317', 'move+reword',
    'STATED card line 65: `after every Fan Volley the crank handle spins by itself with a fast ratchet clatter and a glint on the gear, for quarrel.crank_wind_s = 1.0 s`; line 67 `arrive inside 2.5 L before the clatter stops`. The clatter is the player\'s clock for the window: it plays after each of the two Fan Volleys of a loop (per minute, not per run) and must last the whole 1.0 s. The sheet has a crank that slips and jams (0.9 s); the jam is the other cue, `quarrel_fumble`.',
    when='recovery of every M1 Fan Volley, the Crank Wind window: the crank spins by itself for `quarrel.crank_wind_s` = 1.0 s (card line 59 `bow lowered with the crank spinning (signature window)`); the sound ends when the window ends',
    sl='A small iron crank handle spins free on a wooden crossbow, a fast even ratchet clatter of a pawl running over gear teeth, bright and dry, steady for its whole length, then stops clean. No jam, no knock, no voice, no music.',
    ln='1.0')
own(C, 'quarrel_fumble', '66, 69', 'ok',
    'STATED card line 66 `it grabs at the spinning crank, the bow tips, and it stands open for quarrel.jam_open_s = 1.5 s`; line 69 keys 2 and 3. It plays only when the rider comes within 2.5 L while the crank spins.')
own(C, 'quarrel_reload_click', '53; KB 142, 310', 'reword',
    'STATED card line 53: `cranking hard as five fresh bolts slide in one by one`, `the crank turns, the shoulders heave, the bolts click in`. The sheet has a slow crank turn. 2.0 s fits `boss_opening_s` = 2.0 (KB line 142).',
    sl='A man cranks a heavy wooden crossbow hard and fast, a hurried iron ratchet, while five bolts slide into their grooves one by one, five wooden clicks evenly spread, ending on the fifth. Close and dry. No voice, no music.')
own(C, 'quarrel_death', '55; KB 231', 'length',
    D + '1.8 s. The description matches card line 55 (`the crossbow drops from its hands` comes first).',
    ln='1.0')
own(C, 'quarrel_double_release', '62; KB 351', 'move',
    'STATED card line 62 Strike `both rows fire together, the recoil rocking it`; KB line 351 `Strike, 0.4 s: ten bolts fly together`. The sheet names no part of M4.',
    when='Dread form, strike of M4 Bolt Wall (0.4 s): both rows fire together')
fam(C, 'crank', 'quarrel_crank_ratchet', '59; KB 315', 'ok',
    'STATED card line 59 tell pose 2 `left hand winds the crank one turn`; KB line 315.')
fam(C, 'bow_release', 'quarrel_release', '59; KB 317', 'ok',
    'STATED card line 59 Strike `release kick, the bow jumping up as the five bolts leave`; KB line 317 `Strike, 0.3 s: the five bolts fly together`.')
fam(C, 'caltrop', 'quarrel_caltrop_bag', '61; KB 336', 'move+reword',
    'STATED KB line 336, the M3 Tell line (0.9 s): `Sound: a rattle of iron caltrops in a bag, then a hiss of breath`; card line 61 tell pose 1 `left hand flings a bag at its own feet`, Strike `the caltrops hit the ground as the patch\'s damage starts`. This cue is the bag at the start of the tell. One 0.8 s sound cannot hold the bag and the landing 0.9 s later; the landing keeps the family patter.',
    when='tell of M3 Fall Back, first pose: the bag is flung at its own feet, 0.9 s before the caltrops land',
    sl='A small cloth bag full of iron caltrops is shaken and flung down, a muffled dense iron rattle inside cloth, then one soft thump. Close and dry. No voice, no music.',
    ln='0.5')
gap(C, 'M2 release', '60; KB 328', 'strike of M2 Tracking Burst: each of the three bolts leaves alone, 0.25 s each',
    'A crossbow string snaps and one bolt leaves, a short flat crack with a single thin hiss of a shaft. Dry. No voice, no music.', '0.3',
    'STATED card line 60 Strike `1 per bolt: a small release kick`; KB line 328 `each bolt 0.25 s, one at a time`. The family row bow_release names only M1, the five together. Three shots a loop have no row. PROPOSAL: an own short take, or the family take played lighter.')
gap(C, 'M4 tell', '62; KB 349', 'Dread form, tell of M4 Bolt Wall (1.2 s)',
    'A heavy double crossbow is wound, two full turns of an iron crank with a run of ten pawl clicks, then a deep creak of two bow staves under load, held. Close and dry. No voice, no music.', '1.2',
    'STATED KB line 349, the M4 Tell line: `marksman.wall.tell_s = 1.2 ... Sound: the crank wound twice, ten clicks, a deep creak`; card line 62 `crank wound once; crank wound twice; back foot braced (held)`. The only M4 row is the release. PROPOSAL: no new sound if the family crank take is played twice with `quarrel_bow_creak` pitched lower.')

# ---------------------------------------------------------------- Powder-Badger
C = 'Powder-Badger (LA1)'
own(C, 'badger_throw_grunt', '87; KB 375', 'ok',
    'STATED KB line 375, the Bo1 Tell line: `Sound: a fuse hiss, a grunt per throw, the whistle of each falling keg`. The throw is at the start of each ring\'s 1.0 s fill.')
own(C, 'keg_burst', '87; KB 377', 'ok',
    'STATED card line 87 Strike `1 per keg: the keg bursts in its ring as the damage starts`; KB line 377 `Black smoke and splinters, no fire left behind`. The bursts of Bo2 and Bo3 are not in this row: see the gap rows.')
own(C, 'badger_four_fuses', '89; KB 397, 398', 'reword',
    'STATED KB line 397 `Sound: four fuses lit, one after another, and a rising hiss` (tell 2.0 s) and line 398 `Wind-up, 0.8 s inside the tell: it drops the ground keg and the three kegs`; card line 89: four drops, then `crouches between them, paws over its ears (held)`. The four spits belong to the first 0.8 s, not a beat apart; the rising hiss fills the rest. Moment and length hold.',
    sl='Four fuses are lit quickly one after another, four small spits about a fifth of a second apart, their hisses stacking into one hiss that rises steadily to the end and is cut there. Close and dry. No voice, no music.')
own(C, 'badger_cough', '89, 98', 'move',
    'STATED card line 89, Recovery of Powder Ring: `straight into the opening pose, first a cough, then soot shaken off, then the sit`; line 98 self-blast key 3 `coughing a puff of smoke`. The sheet has it on every opening; the card has it after the four-keg blast and after its own blast.',
    when='recovery of Bo3 Powder Ring, first key (the cough, before the soot is shaken off and it sits); also the self-blast stun, key 3')
own(C, 'badger_match_strike', '75, 79, 81, 97', 'reword',
    'STATED card line 81 Opening pose: `lights a new match from the old`; line 75 `a lit match cord with a flame`. No match is struck on a surface: a cord takes flame from a burning cord. The same sound serves Hold Still key 5 (line 97 `it relights the match`) and Entry key 3 (line 79 `blows on the match until the flame flares`).',
    sl='A length of slow-match cord takes flame from another burning cord, a soft small flare of fire catching and a brief crackle of smouldering hemp, settling to a faint hiss. Close and dry. No scratch, no voice, no music.')
own(C, 'badger_sniff', '94, 97', 'ok',
    'STATED card line 94 `It holds the lit keg, sniffing, until the fuse burns its paw`; line 97 key 2 `sniffing left and right, the fuse burning short`. Also Rest key 3 (line 80 `it sniffs the air`).')
own(C, 'badger_yelp', '94, 97', 'ok',
    'STATED card line 94 `it yelps, drops the keg`; line 97 key 3 `the yelp, paw flung open, the keg falling`.')
own(C, 'badger_death', '83; KB 231', 'length+reword',
    D + '1.8 s. Card line 83: `drops the match; 2, it sits down hard; 3, it slumps over its keg; 4, a short dark-red spray and a puff of black powder`. The sheet has empty kegs that roll; the card has neither.',
    sl='A stout furry animal with wooden kegs strapped to its back sits down hard and slumps forward over a keg, a soft heavy thump, one knock of wood on wood, a short last wheeze and a small dry puff of powder. No words, no music.',
    ln='1.0')
own(C, 'barrel_slosh', '90; KB 409, 410', 'move',
    'STATED KB line 410 `Wind-up, 0.8 s: it unshoulders the great barrel with both arms, sets it down and slaps the lid`; line 409 `Sound: three separate fuse hisses and a deep slosh of powder`; card line 90 tell poses 1 to 3. The sheet names no part of Bo4. The description and 0.9 s hold.',
    when='Dread form, tell of Bo4 Great Barrel, its first 0.8 s: the barrel is unshouldered, set down and slapped on the lid')
own(C, 'barrel_burst', '90; KB 409, 411', 'move',
    'STATED card line 90 Strike `the barrel bursts as the damage starts`; KB line 411 `Strike, 0.2 s`, after the 2.4 s tell of three fuses. The sheet names no part of Bo4.',
    when='Dread form, strike of Bo4 Great Barrel, when the third fuse mark has burned down')
fam(C, 'fuse_hiss', 'badger_fuse_hiss', '87; KB 375', 'ok',
    'STATED card line 87 tell pose 2 `touches the match to its fuse`; KB line 375. 1.0 s is the lob\'s fill.')
fam(C, 'fuse_hiss', 'fuse_sputter', '94, 96, 97', 'move+reword',
    'STATED card line 94 (Hold Still): `it yelps, drops the keg, and the fuse sputters out with a puff of smoke and no blast`; line 96 `a dropped keg never bursts`. This sound tells the player the play worked, so it must not be the family\'s fuse that rises to a burst. It sits on the Sounds needed line (100) after `badger_yelp`. (KB line 386 also names `a sputtering fuse` in the Bo2 tell; the family take can stay there.)',
    when='signature Hold Still, after the yelp (key 3): the dropped keg lands and its fuse goes out',
    sl='A dropped wooden keg knocks once on flagstones and its burning fuse dies, a few weak uneven spits getting slower and fainter, ending in one soft puff of smoke. No rising hiss, no blast, no voice, no music.',
    ln='0.8')
fam(C, 'falling_whistle', 'keg_whistle', '87; KB 375', 'ok',
    'STATED KB line 375 `the whistle of each falling keg`; the fill of each ring is 1.0 s and the row is 0.8 s.')
fam(C, 'roll_loop', 'keg_roll', '88; KB 386', 'ok',
    'STATED card line 88 Strike `travel pose, the rolling keg`; KB line 386 `the rumble of it rolling`.')
gap(C, 'Bo2 burst', '88; KB 388', 'strike of Bo2 Fuse Roll, second beat: the keg bursts in the end ring',
    'PROPOSAL: no new sound; the take of `keg_burst` is played here.', '1.2',
    'STATED card line 88 Strike `impact pose, the burst in the end ring as the damage starts`; KB line 388 `bursts at the end of the lane`. The row `keg_burst` names only Bo1, so this burst is wired to nothing.')
gap(C, 'Bo3 burst', '89; KB 399', 'strike of Bo3 Powder Ring: four kegs burst on one beat around the Badger',
    'Four powder kegs burst at the same instant on all sides, one wide hard boom, thicker and lower than a single keg, staves splintering, a short smoky tail. No fire, no voice, no music.', '1.5',
    'STATED card line 89 Strike `all four burst together as the damage starts`; KB line 399 `Strike, 0.15 s: all four burst together`. It is the last attack of every loop and no row has it. PROPOSAL: an own take, or four plays of `keg_burst` stacked in code.')

# ---------------------------------------------------------------- Battlement Gargoyle
C = 'Battlement Gargoyle (LA1)'
own(C, 'gargoyle_wingbeat', '104, 106, 108; KB 432', 'reword',
    'STATED card line 104 `a moss-covered winged stone gargoyle`; line 106 `At rest the wings beat slowly and grit falls from the block`. The card has no feathers and no leather. The moment holds; the loop stops at the S1 tell (KB line 432 `the wingbeats stop`).',
    sl='Heavy stone wings of a large winged statue beat slowly overhead, low thumps of pushed air with a gritty scrape of stone joints and a little falling grit, steady, made to loop. No voice, no music.')
own(C, 'gargoyle_climb_whistle', '115; KB 432', 'ok',
    'STATED KB line 432, the S1 Tell line (1.2 s): `Sound: the wingbeats stop; a rising whistle of air`; card line 115 tell pose 4 `shadow small and still, a whistle rising (held)`.')
own(C, 'gargoyle_dive', '115; KB 434', 'ok',
    'STATED card line 115 Strike `travel pose, the dive with wings swept back, talons forward`; KB line 434 `a lane of 12 L ... takes 1.2 s and a shorter lane less`.')
own(C, 'stone_grind_claws', '116; KB 442', 'ok',
    'STATED KB line 442, the S2 Tell line (1.0 s): `Sound: stone grinding in claws, then a falling whoosh`; card line 116 tell pose 3 `lifts the block in both claws (held)`.')
own(C, 'gargoyle_shriek', '107, 117; KB 453, 455', 'ok',
    'STATED KB line 453, the S3 Tell line (0.9 s): `Sound: a cracked shriek that echoes`; the card\'s tell ends `beak open (held)`. CONFLICT for the lead: card line 117 Strike is `the shriek as the band\'s damage starts` (KB line 455, 0.6 s). PROPOSAL: start it on the third tell pose so that it peaks as the band starts; 1.2 s then spans both. Also Entry key 4 (line 107 `it screeches, beak open`).')
own(C, 'gargoyle_crash', '122, 125', 'ok',
    'STATED card line 122 `It crashes into it, the block shatters`; line 125 keys 1 and 2 `the block bursting into chunks; 2, the gargoyle tumbling over the rubble`.')
own(C, 'gargoyle_death_crumble', '111; KB 231', 'length',
    D + '2.0 s. The description matches card line 111.',
    ln='1.0')
own(C, 'gargoyle_second_wings', '126; KB 465', 'move',
    'STATED card line 126 `a second, smaller pair of wings below the first`: it is the wing sound of the stronger body, heard all fight. KB line 465, the S4 Tell line: `Sound: as S1, twice`, so S4 reuses the climb whistle and the dive. The row\'s own words say `made to loop` while the row is a one-shot on S4.',
    when='Dread form, the whole fight: the flight and hover loop of the four-winged body, in place of `gargoyle_wingbeat`; not a sound of the S4 attack (a loop)')
fam(C, 'block_impact', 'block_impact', '116; KB 444', 'ok',
    'STATED card line 116 Strike `release, the block landing in the ring as the damage starts`; KB line 444 `Strike, 0.15 s: the block lands`.')
fam(C, 'falling_whistle', 'block_fall_whoosh', '104, 116; KB 442, 444', 'reword',
    'STATED KB line 442 `stone grinding in claws, then a falling whoosh`; card line 104 `a block of masonry`, KB line 444 `1 L across`. The family words are a small object and a thin whistle; this is a large block and a whoosh. The card releases the block at the strike (line 116), so the fall is short: its time is UNKNOWN on the card, 0.5 s is a PROPOSAL.',
    sl='A large block of masonry drops through the air, a short low heavy whoosh that deepens as it nears, with a little falling grit, cut just before it lands. No whistle, no voice, no music.',
    ln='0.5')
gap(C, 'S2 new block', '116; KB 425', 'the rest after S2 Block Drop (1.2 s, every loop): it flies to the ring wall and tears a new block free',
    'Stone claws dig into a wall and wrench a block loose, a gritty crunch, a strained grinding pull and a crack as it comes free, rubble pattering down. No voice, no music.', '1.0',
    'STATED card line 116 Recovery `flies to the ring wall; claws into the stakes; tears a new block free`; KB line 425 `it flies to the ring wall and tears a new block from it, 1.2 s`. No row has it. PROPOSAL: an own take, or `stone_grind_claws` played here with a crack layer.')

# ---------------------------------------------------------------- Skull-Banner Warchief
C = 'Skull-Banner Warchief (LA1)'
own(C, 'warchief_horn_blast', '131, 142; KB 59, 490', 'move+reword',
    'STATED card line 142 tell pose 3 `mouth open on the first horn blast (held)`; KB line 490 `for 1.0 s. Sound: three short horn blasts`. STATED KB line 59: `one war horn of the land, low and long ... The horn is the boss cue; no attack uses it`. The sheet\'s `low and brassy` horn would read as the boss warning, so it must be clearly higher and shorter. The picture (line 131) shows no horn in its hands: who blows it is UNKNOWN.',
    when='tell of W1 Call to Arms (1.0 s): the first blast on the third tell pose, the third as the first guard steps in',
    sl='Three short blasts on a rough animal horn, mid pitched and cracked, each under a third of a second, evenly spaced, heard from just beyond a wooden wall. Clearly higher and shorter than a long low war horn. No voice, no music.')
own(C, 'warchief_stamp', '134, 142, 143, 152', 'ok',
    'STATED card line 142 tell pose 1 `plants the standard\'s foot with a stamp`. The same stamp is Entry key 3 (line 134), the W2 recovery (line 143 `slams the standard down`) and the end of the signature (line 152 key 4).')
own(C, 'warchief_war_cry', '143; KB 500, 501', 'ok',
    'STATED KB line 500 `the body\'s keys and the cry carry the 0.9 s wind-up ... Sound: a long, ragged war cry`; card line 143 Strike `the roar as the gust starts`. It starts with the tell and peaks at 0.9 s as the gust leaves; 1.4 s spans both.')
own(C, 'warchief_blade_scrape', '144; KB 510', 'ok',
    'STATED KB line 510, the W3 Tell line (0.9 s): `Sound: a blade rasping out of a notch, a snarl`; card line 144 tell pose 1 `draws the scimitar back across its body to the far hip`.')
own(C, 'warchief_snarl', '134, 144; KB 510', 'ok',
    'STATED KB line 510 (as above). Also Entry key 4 (line 134 `it raises the scimitar and snarls`).')
own(C, 'standard_topple', '149, 152', 'reword',
    'STATED card line 152 key 1 `the standard topples, the skull bouncing`; line 149 `Then the standard stands again with a full bar`. It is raised whole, so nothing cracks at the base. The moment holds.',
    sl='A tall wooden pole topped with a heavy ox skull and a cloth banner tips over and falls flat, a slow wooden creak, a rush of cloth, then a heavy thud on flagstones with the skull knocking and bouncing once. Nothing breaks. No voice, no music.')
own(C, 'warchief_heave', '149, 152, 154', 'move+reword',
    'STATED card line 149 `While it heaves the pole upright it stands with its back to the rider for warchief.raise_open_s = 2.0 s, open`; line 152 key 3 `heaving the pole up with both arms`. The Sounds needed line (154) lists it between `standard_topple` and `warchief_death`. The sheet has tired breathing in the plain opening pose; the card has the effort of raising the pole.',
    when='signature Strike the Standard, keys 2 and 3: the Warchief heaves the fallen pole upright with its back to the rider, open for 2.0 s',
    sl='A heavy tusked brute strains to lift a tall wooden pole upright, two long effort grunts through the teeth with the pole creaking, cloth dragging and a bone rattle, ending as the pole comes vertical. No words, no music.',
    ln='2.0')
own(C, 'warchief_death', '138; KB 231', 'length+reword',
    D + '2.0 s. Card line 138: `scimitar drops; 2, it clutches the pole; 3, the standard tilts and falls with it ... the banner settling last`. The sheet leaves out the standard, the largest thing that falls.',
    sl='A heavy brute in scale mail drops a curved blade that rings once on stone, then falls together with a tall wooden pole, mail rattling down, the pole thudding flat, cloth settling last. No voice, no music.',
    ln='1.0')
own(C, 'muster_drum', '145; KB 522', 'move+length+reword',
    'STATED KB line 522, the W4 Tell line: `warlord.muster.tell_s = 1.2. Sound: a marching drum, six beats`; card line 145 tell pose 4 `held pointing, six drum beats`. Six beats in 1.2 s are a quick march, five a second. The sheet has six slow beats in 1.8 s and names no part of W4.',
    when='Dread form, tell of W4 Muster Line (1.2 s): six beats under the sweeping fill, the last as the row starts to march',
    sl='Six even beats on a deep hide marching drum at a quick march, about five beats a second, each a heavy dry skin thud, the last the hardest. No voice, no music.',
    ln='1.2')
gap(C, 'W3 sweep', '144; KB 512', 'strike of W3 Scimitar Reave (0.2 s): the blade sweeps across the cone',
    'PROPOSAL: no new sound; the Warchief is added as a member of the family row swing_metal, whose own `when` cell already names a Warlord W3 sweep.', '0.5',
    'STATED card line 144 Strike `the sweep across the cone as the damage starts`; KB line 512 `Strike, 0.2 s: the blade sweeps across the cone. Heavy`. No row, own or family, names this card for the sweep.')
gap(C, 'W4 march', '145; KB 524', 'Dread form, strike of W4 Muster Line: the spectral row marches across the ring',
    'PROPOSAL: no new sound; the beat of `muster_drum` goes on at the same pace while the row marches, and stops as it fades at the far wall.', 'UNKNOWN',
    'STATED card line 145 Strike `the point as the spectral row starts to march`; KB line 524 `marches broadside across the whole ring at Run and fades at the far wall`. The march itself has no row. The time of the march is UNKNOWN on the card.')

# ---------------------------------------------------------------- Fox Plunder-Rider
C = 'Fox Plunder-Rider (LA1)'
own(C, 'fox_yip', '170; KB 568', 'ok',
    'STATED KB line 568, the R2 Tell line (0.9 s): `Sound: three knives drawn, a sharp yip`.')
own(C, 'boar_squeal', '164, 171, 176; KB 578', 'move',
    'STATED KB line 578, the R3 Tell line: `runner.gore.tell_s = 0.9. Sound: the boar\'s squeal, hooves skidding`. The sheet has it only on Head Off (per run); its main place is the tell of Wheel and Gore, every loop. The card also has it at Head Off (line 176 `It rears, squeals and turns`) and at Flinch key 2 (line 164). The description holds.',
    when='tell of R3 Wheel and Gore (0.9 s), with `boar_hoof_skid`, every loop; also the Head Off shy (the boar rears and squeals)')
own(C, 'boar_hoof_skid', '171; KB 578', 'ok',
    'STATED card line 171 tell `the boar plants its forefeet; wheels round 180 degrees`; KB line 578. Also the Opening pose (line 163 `the boar skids to a halt`).')
own(C, 'sack_tear', '169; KB 557, 558', 'move',
    'STATED card line 169: the tell ends `holds the knife at the sack (held as the rings fill)` and the Strike is `the sack slit and caltrops pouring as the patch\'s damage starts`. The tear cannot sound before the cut is seen. CONFLICT for the lead: KB line 557 has `Sound: a sack torn open, iron pattering` on the Tell line and line 558 slits the sack in the wind-up. PROPOSAL: the tell takes the knife draw (card tell pose 2 `draws its hooked knife`; the family take small_blade_draw), the strike takes the tear and then the patter.',
    when='strike of R1 Caltrop Spill: the sack is slit as the patch\'s damage starts, just before the caltrops patter down')
own(C, 'boar_charge', '171; KB 580', 'ok',
    'STATED card line 171 Strike `travel pose, the charge`; KB line 580 `runner.gore.travel_s = 0.6`. 0.8 s is a third over, at the limit.')
own(C, 'fox_escape_laugh', '182', 'ok',
    'STATED card line 182 Escape key 3 `through the gate, the fox waving its tail`.')
own(C, 'fox_death', '165; KB 231', 'length',
    D + '2.0 s. The description matches card line 165 (`boar stumbles; 2, the fox tumbles off; 3, the chest bursts open; ... a ring of coins`).',
    ln='1.0')
own(C, 'cart_wheel_grind', '172; KB 590', 'move',
    'STATED KB line 590, the R4 Tell line (0.9 s): `Sound: a wheel\'s iron rim grinding, a crate creaking`; card line 172 tell `the cart begins to slew outward`. The sheet names no part of R4. Description and length hold.',
    when='Dread form, tell of R4 Cart Fishtail (0.9 s): the boar swerves and the cart slews outward')
own(C, 'cart_thump', '172, 181; KB 593', 'move',
    'STATED card line 172 Recovery `the cart rights itself on two wheels; it thumps down, coins spilling; the boar runs on`; KB line 593 `Recovery, 0.5 s`. The sheet names no part of R4. The five coins are the family coin_spill (line 181 `fox.cart_thump.coins` = 5).',
    when='Dread form, recovery of R4 Cart Fishtail, second key: the cart thumps down and coins spill')
fam(C, 'caltrop', 'caltrop_patter', '169; KB 557', 'ok',
    'STATED card line 169 Strike `caltrops pouring as the patch\'s damage starts`; KB line 557 `iron pattering`.')
fam(C, 'coin_spill', 'coin_spill', '176, 181', 'ok',
    'STATED card line 181 `Each kit health spill (every fifth of its health ... drops one pouch and five coins`; also the Head Off spray (line 176) and the cart thump.')
fam(C, 'gate_unbar', 'gate_unbar', '182; KB 542', 'ok',
    'STATED card line 182 `At runner.escape_s the Runner ... rides for the gate farthest from the knight`; KB line 542 `When it runs out ... The gate farthest from the knight unbars`. The bar runs out, it does not fill: a word in the `when` cell only.')
fam(C, 'small_blade_draw', 'knife_draw', '169, 170; KB 568', 'ok',
    'STATED card line 170 tell `three knives fanned between its fingers`; KB line 568. The same take fits the R1 tell (line 169 `draws its hooked knife`).')
fam(C, 'thrown_small_blade', 'knife_flick', '170; KB 570', 'ok',
    'STATED card line 170 Strike `the throw as the knives fly`; KB line 570 `Strike, 0.25 s`.')
gap(C, 'R4 swing', '172; KB 592', 'Dread form, strike of R4 Cart Fishtail (0.3 s): the cart swings through the cone',
    'A loaded wooden cart whips sideways on its wheels, a heavy low whoosh with rattling boards, sacks and loose coin, passing fast. No voice, no music.', '0.4',
    'STATED card line 172 Strike `the cart swings through the cone as the damage starts`; KB line 592 `Strike, 0.3 s ... Heavy`. The two R4 rows are the tell and the recovery; the hit has none. PROPOSAL.')
gap(C, 'boar run', '159, 162; KB 541', 'while the Fox runs (the whole fight): the boar at Run, faster in each Sprint burst',
    'A heavy boar gallops over packed earth and stone, quick thudding hoofbeats with a faint jingle of coin and harness, steady, made to loop. No voice, no music.', '2.0',
    'STATED card line 159 `a boar at Run with Sprint bursts, the fox riding`; line 162 `Rest (while running): 1, the run cycle`; KB line 541. The chase is the whole fight and no row has the boar\'s hooves (the Hart of land 2 has `hoofbeats`). PROPOSAL, a loop.')

# ---------------------------------------------------------------- Giant Boar Raider
C = 'Giant Boar Raider (LA1)'
own(C, 'giant_boar_snort', '189, 190, 195; KB 139', 'move+length',
    'STATED card line 190 Rest key 3 `it snorts`; line 189 Entry key 3 `it snorts, tusks up`; line 195 Recovery of Warcry Rally `lowers the shield; snorts; lumbers on`. The sheet calls it a tell; the card never has it in a tell. A rest in land 1 is 0.800 s over three keys (KB line 139), so 0.8 s runs into the next tell: PROPOSAL 0.5 s.',
    when='Rest, third key; also Entry key 3 and the recovery of Warcry Rally, second key',
    ln='0.5')
own(C, 'cleaver_on_shield', '189, 195; KB 629', 'ok',
    'STATED card line 195 tell `bangs the cleaver against the shield; bangs again; throws back its head (held)`; KB line 629 `Wind-up, 0.9 s: it bangs its cleaver against its shield twice`. Also Entry key 2 (line 189, one bang). The shield is `a round wooden shield with an iron boss` (line 187).')
own(C, 'giant_boar_warcry', '195; KB 628, 630', 'move',
    'STATED card line 195 `Strike 1: the bellow as the band starts`; the 0.9 s tell is filled by the two bangs and the head thrown back. CONFLICT for the lead: KB line 628 lists `Sound: a bellowed war cry answered by distant squeals` on the Tell line. 1.2 s spans the 0.5 s strike and the 0.6 s recovery.',
    when='strike of G1 Warcry Rally: the bellow starts as the band starts (the two shield bangs are the tell)')
own(C, 'distant_squeals', '195; KB 628, 630', 'ok',
    'STATED KB line 628 `answered by distant squeals`; line 630 `Six regulars enter at the marks`.')
own(C, 'giant_boar_death', '193; KB 231', 'length',
    D + '2.0 s. Card line 193: `drops the cleaver; 2, sinks to its knees; 3, falls forward on its shield`.',
    ln='1.0')
fam(C, 'swing_metal', 'cleaver_hook', '194', 'ok',
    'STATED card line 194 `S1, the impact pose, the hooking cut, exactly as the damage starts`; the blade is `a broad cleaver` (line 187).')
gap(C, 'Hook tell', '194; KB 607', 'tell of the inherited Hook (0.9 s, twice a loop): cleaver drawn back, shield tucked, weight on the back foot',
    'PROPOSAL: no new sound; a short play of `giant_boar_snort` as the cleaver is drawn back.', '0.5',
    'STATED card line 194 `Tell 3: cleaver drawn back; shield tucked; weight on the back foot (held)`; KB line 607 tell 0.9 s. No row, own or family, gives the Hook a tell sound; the reader\'s own rule (NOTES.md line 27) is that every attack needs one.')

# ---------------------------------------------------------------- Giant Gargoyle Hound
C = 'Giant Gargoyle Hound (LA1)'
own(C, 'hound_snarl', '202, 208; KB 638', 'ok',
    'STATED KB line 638, the G2 Tell line: `Sound: a snarl, then three panting breaths`. Also Entry key 3 (line 202 `it snarls with its wings up`).')
own(C, 'hound_lunge', '207, 208; KB 640', 'ok',
    'STATED card line 208 `Strike 2 per lunge: travel; impact`; KB line 640 `each 2.25 L in 0.30 s`. 0.4 s is a third over, at the limit. The same take fits the inherited Cut-in (line 207).')
own(C, 'hound_land', '208; KB 641', 'ok',
    'STATED card line 208 `Between lunges, the 0.15 s land crouch`; KB line 641 `Between lunges it lands and crouches for 0.15 s`. The first thud on the landing; the tail may run into the next lunge.')
own(C, 'hound_death_crumble', '206; KB 231', 'length',
    D + '1.8 s. The description matches card line 206 (`legs buckle; 2, rolls on its side; 3, cracks into stones; 4, dust and moss`).',
    ln='1.0')
fam(C, 'pant3', 'hound_pant', '203, 208; KB 638', 'ok',
    'STATED KB line 638 `a snarl, then three panting breaths`, three lanes shown 0.45 s apart. Also Rest key 2 (line 203 `panting`).')
fam(C, 'chain_body', 'chain_clatter', '200, 202, 208', 'ok',
    'STATED card line 202 Entry key 2 `lands low, chain clattering`; line 208 tell `chain collar swinging (held)`. The chain is `a broken chain trailing` (line 200) that drags on the floor, so on each landing it strikes stone: a layer for the reader to weigh, not a wrong moment.')
gap(C, 'Cut-in tell', '207; KB 608', 'tell of the inherited Cut-in (0.9 s, twice a loop): drops low, hind legs bunch',
    'PROPOSAL: no new sound; a short play of `hound_snarl`.', '0.9',
    'STATED card line 207 `Tell 3: drops low; hind legs bunch; eyes locked on the lane\'s end (held)`; KB line 608 tell 0.9 s. Every row of this card names G2 only; the inherited move has no tell sound.')

# ---------------------------------------------------------------- Giant Battering Rammer
C = 'Giant Battering Rammer (LA1)'
own(C, 'rammer_growl', '216, 221; KB 649', 'ok',
    'STATED KB line 649, the G3 Tell line (1.1 s): `Sound: a growl, a foot stamped three times, the ram\'s iron cap rasped on stone`.')
own(C, 'rammer_stamp', '221; KB 649, 650', 'ok',
    'STATED card line 221 tell `stamps once; stamps a third time (held)`; KB line 650 `stamps three times`. 1.0 s fits the 1.1 s tell.')
own(C, 'ram_iron_scrape', '213, 221; KB 649', 'ok',
    'STATED KB line 649 `the ram\'s iron cap rasped on stone`; card line 221 tell `swings the log ram off its back; levels it`. The ram is `a log ram bound with iron straps` (line 213).')
own(C, 'ram_run', '220, 221; KB 651', 'ok',
    'STATED card line 221 Strike `travel pose, the run`; KB line 651 `it runs the 4.8 L lane in 0.7 s`. The same take fits the inherited Ram (line 220, 0.70 s).')
own(C, 'ram_ground_impact', '221; KB 651', 'ok',
    'STATED card line 221 Strike `impact pose, the ram driven into the ground at the lane\'s end as the end ring\'s damage starts`.')
own(C, 'rammer_heave', '221; KB 652', 'ok',
    'STATED card line 221 Recovery `the ram stuck upright; it heaves at it; it pulls it free, open`; KB line 652 `Recovery, 1.2 s`. 1.2 s fits.')
own(C, 'rammer_death', '219; KB 231', 'length',
    D + '2.0 s. Card line 219: `drops the ram; 2, staggers; 3, falls across the ram`. The ram does not roll on the card; a small word.',
    ln='1.0')
gap(C, 'Ram tell', '220; KB 609', 'tell of the inherited Ram (1.0 s, twice a loop): log swung forward under the arm, head lowered, a foot scuffed',
    'PROPOSAL: no new sound; `rammer_growl` and one play of `rammer_stamp` cut to a single scuff.', '1.0',
    'STATED card line 220 `Tell 3: swings the log forward under the arm; lowers the head; scuffs a foot (held)`; KB line 609 tell 1.0 s. Every tell row of this card names G3 only; the inherited move has no tell sound.')
