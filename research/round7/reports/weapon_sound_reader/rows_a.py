# Rows, part A: weapons 1 to 9 (Greatsword to Rime Glaive). Executed by build_events.py.

# ---------------- Steel: Greatsword ----------------
r('gs_swing', 'W', 'Greatsword: the two side cuts', W(1, 'Greatsword') + AT + 'greatsword; item greatsword',
  'Every cooldown (1.10 to 0.85 s) the knight cuts left then right across his front; cut 1 is live 0.12 to 0.27 s, cut 2 0.40 to 0.55 s, the attack ends at 0.65 s. It fires with or without a foe near.',
  'per second', S13,
  'A heavy two-handed iron blade swung twice through close air: one broad low whoosh, then a second a little higher, each ending in a faint shiver of steel. Dry and close, ends clean. No impact, no clang. ' + OUT,
  0.7, 'one-shot', 3, 'must', '', 'greatsword', 'W37; W01',
  'PROPOSAL: one take holds both cuts (the gap of 0.28 s is fixed unless the attack is scaled by weapon_anim_scale_rule). The free starter: every first run hears it from the first second.')
r('gs_circle', 'W', 'Crimson Oath: the full-circle third cut', W(1, 'Greatsword') + ' (Evolved); item evolved_crimson_oath',
  'Evolved only: after the two side cuts a third cut turns a full circle round the knight, live 0.70 to 0.95 s; the attack ends at 1.05 s.',
  'per second', S13,
  'The same heavy blade swept in one full circle: a longer whoosh that starts low and rises as it comes round, with a hard bright ring of the edge at the end. Dry, close. No impact. ' + OUT,
  0.5, 'one-shot', 2, 'should', '', 'evolved_crimson_oath', 'W60',
  'Plays after gs_swing on the same attack.')

# ---------------- Holy: Knight's Lance ----------------
r('lance_jab', 'W', "Knight's Lance: jab", W(2, "Knight's Lance") + AT + 'lance; item knight_lance',
  'Every cooldown (1.50 to 1.30 s) a straight jab along the facing: wind-up 0.10 s, live 0.10 to 0.22 s, ends 0.35 s. Fires with or without a foe.',
  'per second', S13,
  'A long ash-wood lance thrust forward: a tight creak of a leather grip, then a narrow fast cut of air with the small flutter of a cloth pennon. Dry and quick. No impact. ' + OUT,
  0.4, 'one-shot', 3, 'must', '', 'knight_lance', 'W38; W04; W05', '')
r('lance_couch_ready', 'W', "Knight's Lance: the lance is couched",
  W(2, "Knight's Lance") + ', setting w_lance_couch_s (1.0 to 0.5 s of straight riding)',
  'The knight has ridden straight long enough: the next thrust will be a Couched Thrust.',
  'per minute', NO,
  'A wooden lance shaft dropped level into a leather-lined rest: one firm low knock of wood on padded iron and a short strap creak. Close and dry. ' + OUT,
  0.3, 'one-shot', 1, 'could', '', 'knight_lance; evolved_sunderlance; unbroken_charge', '',
  'PROPOSAL: play only when the couch becomes ready after it was broken (a turn past 25 deg, or slow riding), not after every thrust; otherwise it would sound every 1.2 s. My files give the state but no picture for it: the writer should check SCREENS-run.md for a couch mark.')
r('lance_couched', 'W', "Knight's Lance: couched thrust", W(2, "Knight's Lance") + AT + 'lance (couched thrust)',
  'A couched thrust fires: wind-up 0.08 s, live 0.08 to 0.23 s, ends 0.40 s; the lane is 4.0 to 4.5 L long and hits every foe in it.',
  'per second', S13,
  'A lowered lance driven home at a gallop: a deeper, longer rush of air than a jab, a hard snap of the pennon and a short low ring of the iron point. Weighty, dry. No impact. ' + OUT,
  0.5, 'one-shot', 3, 'must', '', 'knight_lance', 'W38; W05; W06',
  'The reward for riding straight: it must be plainly bigger than the jab.')
r('sunderlance', 'W', 'Sunderlance: the line across the screen and the light burst',
  W(2, "Knight's Lance") + ' (Evolved); settings w_lance_burst_at_evolved, w_lance_burst_radius_L; item evolved_sunderlance',
  'Evolved only: the couched thrust pierces a 12 L line and ends in a burst of light 1.2 L wide where the line leaves the view.',
  'per second', S13,
  'A thrust that keeps going: the rush of the lance stretches into a long bright tearing streak of air and ends far off in a soft warm burst, like one bronze bell struck inside a cloud. Open air. ' + OUT,
  0.9, 'one-shot', 2, 'should', '', 'evolved_sunderlance', 'W58',
  'Plays over lance_couched. The evolved jab uses lance_jab.')

# ---------------- Blight: Spiked Flail ----------------
r('flail_pass', 'W', 'Spiked Flail: the ball passes', W(3, 'Spiked Flail') + AT + 'flail; item spiked_flail',
  'The ball on its chain circles the knight without stopping, one circle every 1.60 to 1.15 s.',
  'per second', S13,
  'A heavy spiked iron ball on a short chain swinging past once: a low round whoosh with a dry rattle of links pulled taut. Close, gritty. No impact. ' + OUT,
  0.5, 'one-shot', 3, 'must', '', 'spiked_flail', 'W39; W17',
  'PROPOSAL: one play each time the ball crosses the facing (once a circle), so the rhythm follows w_flail_period_s and attack speed. A loop with a fixed rhythm would drift.')
r('flail_chain_bed', 'W', 'Spiked Flail: the chain turns', W(3, 'Spiked Flail') + ' (`it never stops`)',
  'All the time the flail is carried.',
  'constant', NO,
  'An iron chain turning steadily overhead: a soft even run of small link clinks with no beat, low in level. Close and dry. ' + OUT,
  3.0, 'loop', 1, 'could', '', 'spiked_flail; evolved_morning_star_of_ruin; comet_flail', 'W16',
  'A bed under flail_pass. Cut first if the constant loops are too many.')
r('morning_star', 'W', 'Morning Star of Ruin: the two balls pass',
  W(3, 'Spiked Flail') + ' (Evolved: two balls, chain 2.1 L, Rot +0.12); item evolved_morning_star_of_ruin',
  'Evolved only: two balls opposite each other, so a ball passes the front twice a circle (every 0.58 s).',
  'per second', S13,
  'A heavier spiked ball swinging past on a longer chain: a deeper, slower whoosh, a thick link rattle, and a faint dry hiss like spores shaken from a rotten husk. ' + OUT,
  0.5, 'one-shot', 3, 'should', '', 'evolved_morning_star_of_ruin', 'W59',
  'Takes the place of flail_pass once evolved.')

# ---------------- Frost: Longbow ----------------
r('bow_shot', 'W', 'Longbow: draw and loose', W(4, 'Longbow') + AT + 'longbow; item longbow',
  'Every cooldown (0.85 to 0.65 s) while a foe is within 7 L: draw 0.15 s, then the arrow leaves and flies at 14 to 16 L/s. Holds when nothing is in reach.',
  'per second', S13,
  'A tall yew bow: a short taut creak of the draw, the hemp string snaps with a dry thrum, and the arrow leaves with a thin cold hiss. Close and dry, ends at once. No impact. ' + OUT,
  0.5, 'one-shot', 3, 'must', '', 'longbow', 'W40; W07',
  'The fastest starter (0.65 s at rank 4): it needs the full three takes. The flight (at most 0.57 s) is inside this take; no flight loop.')
r('bow_long_winter', 'W', 'Bow of the Long Winter: three arrows',
  W(4, 'Longbow') + ' (Evolved); item evolved_bow_of_the_long_winter',
  'Evolved only: three arrows leave together every 0.80 s, one at each of the three nearest foes; each hit Freezes an ordinary foe outright.',
  'per second', S13,
  'Three bowstrings loosed as one: a fuller triple thrum, three arrows hissing apart, and a brittle crackle of frost trailing them. Dry, close. No impact. ' + OUT,
  0.6, 'one-shot', 3, 'should', '', 'evolved_bow_of_the_long_winter', 'W56; W10',
  'Takes the place of bow_shot once evolved. The freeze on the foe is row freeze.')

# ---------------- Fire: Fireball ----------------
r('fireball_cast', 'W', 'Fireball: cast and lob', W(5, 'Fireball') + AT + 'fireball; item fireball',
  'Every cooldown (1.60 to 1.30 s) while a group is within 6 L: cast 0.20 s, then the ball arcs for 0.50 s to the densest group.',
  'per second', S13,
  'A fist of flame catching alight and thrown: a quick breathy ignition, then a round fluttering rush of fire arcing away, with fine ember grit. Dry. No landing blast. ' + OUT,
  0.7, 'one-shot', 2, 'must', '', 'fireball; evolved_hellfire_barrage; comet_flail', 'W41; W19',
  'Comet Flail hurls the same ball once a circle and uses this row.')
r('fireball_blast', 'W', 'Fireball: the blast', W(5, 'Fireball') + AT + 'fireball (`the blast is live for 0.20 s`)',
  'The ball lands: a blast 1.2 to 1.25 L wide that pushes foes 0.6 to 0.8 L; Burn from rank 3.',
  'per second', S13,
  'A ball of fire bursting on hard ground: one compact low thump, a short dry roar of flame, then a brief patter of falling embers. Open air, ends fast. No rumble tail. ' + OUT,
  0.8, 'one-shot', 3, 'must', '', 'fireball; comet_flail', 'W20; W21',
  'The push is heard in this blast; it has no row of its own.')
r('hellfire', 'W', 'Hellfire Barrage: five blasts at once',
  W(5, 'Fireball') + ' (Evolved); setting w_fireball_child_offset_L; item evolved_hellfire_barrage',
  'Evolved only: five blasts land together, one on the spot and four 0.9 L round it (up to 8 with the Quiver relic).',
  'per second', S13,
  'Five fire bursts landing as one: a wide rolling crump with a hard centre, a broader roar of flame, and a longer rain of embers and grit. Open air. ' + OUT,
  1.1, 'one-shot', 2, 'should', '', 'evolved_hellfire_barrage', 'W55',
  'Takes the place of fireball_blast once evolved: one sound for the cluster, never five.')

# ---------------- Fire: Cinder Hatchets ----------------
r('hatchet_throw', 'W', 'Cinder Hatchets: the fan is thrown', W(6, 'Cinder Hatchets') + AT + 'hatchets; item cinder_hatchets',
  'Every cooldown (1.00 to 0.80 s) 3 to 5 hatchets leave at 0.10 s in a 30 deg fan on the facing and fly 6 L in 0.6 s. Fires with or without a foe.',
  'per second', S13,
  'Several short iron hatchets thrown together: a quick stack of tumbling, chopping spins fanning away, their edges trailing a thin hiss of sparks. Dry. No impact. ' + OUT,
  0.6, 'one-shot', 3, 'must', '', 'cinder_hatchets; evolved_wildfire_volley', 'W42; W10; W11',
  'One sound for the fan, never one per hatchet. The flight is inside this take.')
r('wildfire_burst', 'W', 'Wildfire Volley: a hatchet bursts at its last hit',
  W(6, 'Cinder Hatchets') + ' (Evolved); setting w_hatchets_burst_radius_L_evolved; item evolved_wildfire_volley',
  'Evolved only: each of the 6 hatchets that has hit a foe bursts 0.6 L wide where it ends.',
  'many per second', S13,
  'A small sharp burst of flame, like a knot of pitch popping in a fire: a tight crack and a spit of sparks. Short and dry. ' + OUT,
  0.4, 'one-shot', 3, 'should', '', 'evolved_wildfire_volley', 'W55; W12',
  'Up to 6 at once (9 with Quiver): the code plays at most 2 at a time.')

# ---------------- Fire: Pyre Nova ----------------
r('pyre_ring', 'W', 'Pyre Nova: the ring of flame', W(7, 'Pyre Nova') + AT + 'pyre; item pyre_nova',
  'Every cooldown (3.2 to 2.7 s): wind-up 0.25 s, then a ring grows from the knight to 3.0 to 3.4 L between 0.25 and 0.85 s and pushes foes outward. Fires with or without a foe.',
  'per second', S13,
  'A ring of fire leaving the rider on all sides: a quick indrawn breath of air, then a widening dry roar of flame that thins and dies as it spreads. Open ground. No debris. ' + OUT,
  1.0, 'one-shot', 2, 'must', '', 'pyre_nova; frostfire_maelstrom', 'W43',
  'Frostfire Maelstrom uses this row for its fire ring (0.6 s after its ice ring).')
r('pyre_kings', 'W', 'Pyre of Kings: the second ring',
  W(7, 'Pyre Nova') + ' (Evolved: `two rings 0.5 s apart`); item evolved_pyre_of_kings',
  'Evolved only: a second ring starts 0.50 s after the first and leaves Burn on what it hits.',
  'per second', S13,
  'A second, deeper wave of flame rolling out over ground already hot: a lower, fuller roar that ends in a short crackle of things left burning. Open ground. ' + OUT,
  1.0, 'one-shot', 2, 'should', '', 'evolved_pyre_of_kings', 'W55',
  'Plays 0.5 s after pyre_ring.')

# ---------------- Frost: Frost Horn ----------------
r('horn_gust', 'W', 'Frost Horn: the horn and the gust', W(8, 'Frost Horn') + AT + 'horn; item frost_horn',
  'Every cooldown (2.0 to 1.6 s): wind-up 0.20 s, then a 60 deg cone of freezing wind 3.0 to 3.2 L long on the facing, live 0.20 to 0.45 s. Fires with or without a foe.',
  'per second', S13,
  'An ox-horn war horn blown once: a short hoarse low note that breaks into a hard gust of freezing wind, with fine ice grit hissing forward. Open air, one note only, no tune. ' + OUT,
  0.7, 'one-shot', 2, 'must', '', 'frost_horn', 'W44',
  'One note is a signal, not music. Keep the note short so that it does not fight the music track.')
r('horn_long_winter', 'W', 'Horn of the Long Winter: the wide freezing blast',
  W(8, 'Frost Horn') + ' (Evolved); item evolved_horn_of_the_long_winter',
  'Evolved only: every 1.2 s an 80 deg cone that Freezes ordinary foes outright.',
  'per second', S13,
  'A larger, older horn blown once: a deeper, fuller note, a heavier gust of winter wind, and a wide crackle of ice forming all at once at the end. Open air, one note, no tune. ' + OUT,
  0.8, 'one-shot', 2, 'should', '', 'evolved_horn_of_the_long_winter', 'W56',
  'Takes the place of horn_gust once evolved.')

# ---------------- Frost: Rime Glaive ----------------
r('glaive_throw', 'W', 'Rime Glaive: the throw', W(9, 'Rime Glaive') + AT + 'glaive; item rime_glaive',
  'Every cooldown (1.80 to 1.35 s) while a foe is within 7 L: thrown at 0.10 s toward the nearest foe.',
  'per second', S13,
  'A curved throwing blade flung flat from the hand: one sharp, short swish and the first turn of a spinning edge with a cold glassy ring. Dry. ' + OUT,
  0.3, 'one-shot', 2, 'must', '', 'rime_glaive', 'W45; W13', '')
r('glaive_flight', 'W', 'Rime Glaive: the blade spins out and back',
  W(9, 'Rime Glaive') + ' (`flies straight out its throw distance, then flies back`; `flight is about 1.0 s`)',
  'The glaive flies out 3.8 to 4.2 L at 8 to 9.5 L/s, turns and homes back on the knight, hitting every foe it passes on each leg.',
  'per second', NO,
  'A flat blade spinning fast through cold air: a quick steady whirr with a thin icy ring in it, even and smooth so that it can repeat. ' + OUT,
  0.6, 'loop', 1, 'should', '', 'rime_glaive; evolved_winters_crescent', 'W14',
  'Loop while a glaive is alive (about 1 s); one voice for all glaives. PROPOSAL: the code raises the pitch a little at the turn.')
r('glaive_catch', 'W', 'Rime Glaive: the catch', W(9, 'Rime Glaive') + ' (`The return leg homes on the knight`)',
  'The glaive reaches the knight again and its flight ends.',
  'per second', NO,
  'A spinning blade caught in a leather gauntlet: a short slap of leather and a small clipped ring of steel. Close and dry. ' + OUT,
  0.3, 'one-shot', 2, 'could', '', 'rime_glaive; evolved_winters_crescent', 'W15', '')
r('winters_crescent', 'W', "Winter's Crescent: two glaives, front and back",
  W(9, 'Rime Glaive') + ' (Evolved); setting w_glaive_second_throw_L; item evolved_winters_crescent',
  'Evolved only: every 1.30 s two glaives leave together, one at the nearest foe and one the opposite way.',
  'per second', S13,
  'Two curved blades thrown at once in opposite directions: a doubled, wider swish with a brittle ring like thin ice struck. Dry, close. ' + OUT,
  0.4, 'one-shot', 2, 'should', '', 'evolved_winters_crescent', 'W56',
  'Takes the place of glaive_throw once evolved.')
