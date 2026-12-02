# Rows, part B: weapons 10 to 18 (Iron Bulwark to Plague Mire). Executed by build_events.py.

# ---------------- Steel: Iron Bulwark ----------------
r('bulwark_wave', 'W', 'Iron Bulwark: the shockwave', W(10, 'Iron Bulwark') + AT + 'bulwark; item iron_bulwark',
  'Every pulse (3.0 to 2.6 s), and at once after a block: a wave grows from the knight to 2.2 to 2.35 L between 0.10 and 0.40 s and pushes foes 1.0 to 1.4 L.',
  'per second', S13,
  'A heavy iron-bound shield slammed outward: one deep dull boom with a short ring of plate and a blunt push of air leaving on all sides. Close, dry, ends fast. ' + OUT,
  0.6, 'one-shot', 2, 'must', '', 'iron_bulwark; unbroken_charge', 'W46; W35',
  'Unbroken Charge sends a wave after each lance attack that hits: see unbroken_wave.')
r('bulwark_block', 'W', 'Iron Bulwark: the shield blocks a hit',
  W(10, 'Iron Bulwark') + ', setting w_bulwark_block_rule; ' + GC + ', Achievements, achievement_unscathed (`Iron Bulwark\'s blocked hit is not a hit`)',
  'A charged shield turns the next enemy hit into 0 damage; the wave then fires at once and the recharge clock (8 to 5 s) starts.',
  'per minute', NO,
  'An enemy blow stopped dead on a shield: one hard bright clang of iron on iron, clipped short, with a low wooden thud behind it. Close and dry. ' + OUT,
  0.4, 'one-shot', 2, 'must', '', 'iron_bulwark; evolved_aegis_of_the_last_keep; unbroken_charge', 'W35',
  'Carries meaning: no health was lost. It must not be mistaken for the knight\'s hurt sound (the rider reader\'s row). It needs a picture too (a shield flash): the writer should check SCREENS-run.md.')
r('bulwark_recharged', 'W', 'Iron Bulwark: the shield is ready again',
  W(10, 'Iron Bulwark') + ', setting w_bulwark_recharge_s',
  'The recharge clock ends and a shield charge is back.',
  'per minute', NO,
  'A shield strap pulled tight and the shield settling on the arm: a short rising creak of leather that ends on one small firm tick of iron. Close and dry. ' + OUT,
  0.4, 'one-shot', 1, 'should', '', 'iron_bulwark; evolved_aegis_of_the_last_keep', 'W34', '')
r('aegis', 'W', 'Aegis of the Last Keep: the bleeding wave',
  W(10, 'Iron Bulwark') + ' (Evolved: two charges, wave 2.6 L, Bleed); item evolved_aegis_of_the_last_keep',
  'Evolved only: every pulse (2.2 s) and after each of two blocks, a wider wave that leaves Bleed.',
  'per second', S13,
  'A great tower shield slammed outward: a heavier, lower boom, a doubled ring of thick plate, and a short harsh rasp like a jagged iron rim dragged across stone. Dry. ' + OUT,
  0.7, 'one-shot', 2, 'should', '', 'evolved_aegis_of_the_last_keep', 'W60',
  'Takes the place of bulwark_wave once evolved.')

# ---------------- Steel: Iron Snares ----------------
r('snare_drop', 'W', 'Iron Snares: a snare is dropped and arms', W(11, 'Iron Snares') + AT + 'snares; item iron_snares',
  'Every drop cooldown (2.0 to 3.5 s) 1 to 3 toothed traps fall in a line behind the knight at 0.10 s and arm 0.30 s after landing. Drops with or without a foe.',
  'per second', S13,
  'A toothed iron trap dropped on packed earth: a flat heavy clank, a short slither of chain, then two quick dry clicks as its spring locks. Close. ' + OUT,
  0.6, 'one-shot', 2, 'should', '', 'iron_snares; evolved_maw_of_the_pit; stormward_snares', 'W31',
  'One sound for a drop of 1 to 4 snares. It happens behind the knight, so it is quieter than the snap.')
r('snare_snap', 'W', 'Iron Snares: a snare snaps shut',
  W(11, 'Iron Snares') + ', settings w_snares_trigger_radius_L, w_snares_snap_radius_L, w_snares_root_s',
  'A foe steps on an armed snare: the snap is live 0.10 s, 1.2 L wide, roots what it catches for 0.8 to 1.2 s and leaves Bleed.',
  'per second', S13,
  'Iron jaws slamming shut: one hard toothed clack with a short twang of a strong spring and a rattle of the anchor chain. Close and dry. ' + OUT,
  0.4, 'one-shot', 3, 'must', '', 'iron_snares; stormward_snares', 'W47; W32',
  'The root is heard in the snap; it has no row of its own.')
r('snare_fade', 'W', 'Iron Snares: an unsprung snare goes',
  W(11, 'Iron Snares') + ', settings w_snares_armed_s (6.0 s), w_snares_max_alive (12)',
  'A snare that was not sprung vanishes after 6 s, or when a 13th would be placed.',
  'per minute', NO,
  'An iron trap easing shut by itself: a soft rusty creak and one dull click. Low and short. ' + OUT,
  0.3, 'one-shot', 1, 'could', '', 'iron_snares; evolved_maw_of_the_pit; stormward_snares', 'W33',
  'Easily left silent.')
r('maw_pull', 'W', 'Maw of the Pit: the jaws pull foes in',
  W(11, 'Iron Snares') + ' (Evolved); settings w_snares_pull_radius_L_evolved, w_snares_pull_L_evolved; item evolved_maw_of_the_pit',
  'Evolved only: a sprung jaw drags foes within 1.5 L toward it by 1.0 L over 0.40 s.',
  'per second', S13,
  'Chains dragged hard across grit toward a pit: a short low scraping haul that tightens and stops dead. Ground level, dry. ' + OUT,
  0.5, 'one-shot', 2, 'should', '', 'evolved_maw_of_the_pit', 'W60', '')
r('maw_bite', 'W', 'Maw of the Pit: a bite',
  W(11, 'Iron Snares') + ' (Evolved); settings w_snares_bite_gap_s_evolved (0.30 s), w_snares_bites (3)',
  'Evolved only: each catch bites three times, 0.30 s apart.',
  'many per second', S13,
  'Great iron jaws biting shut: a heavier, lower clack than a small trap, with a crunch of teeth meeting and a deep spring groan. Close, dry. ' + OUT,
  0.4, 'one-shot', 3, 'should', '', 'evolved_maw_of_the_pit', 'W60; W32',
  'Takes the place of snare_snap once evolved. Four jaws can bite at once: at most 2 voices.')

# ---------------- Storm: Thunder Bell ----------------
r('bell_toll', 'W', 'Thunder Bell: the bell tolls', W(12, 'Thunder Bell') + AT + 'bell; item thunder_bell',
  'Every cooldown (1.3 to 1.6 s) while a foe is within 7 L: a bell tolls over the knight for 0.25 s before the bolts land.',
  'per second',
  'yes `The bell tolls over the knight for 0.25 s, then every bolt lands at once and is live 0.10 s` (' + BW + ', Attack timing, key bell); also systems section 13 as in the other weapon rows',
  'A bronze hand bell struck once, hard: a bright, slightly cracked clang with a short dry ring that is cut off. Close above the listener. One strike, no tune. ' + OUT,
  0.4, 'one-shot', 2, 'must', '', 'thunder_bell', 'W48',
  'The toll is the first beat of the weapon; the strike follows 0.25 s later. PROPOSAL: the writer may ask for one take that holds both (toll at 0 s, crack at 0.25 s).')
r('bell_bolts', 'W', 'Thunder Bell: the bolts land',
  W(12, 'Thunder Bell') + ', settings w_bell_count (2 to 4), w_bell_strike_radius_L',
  '2 to 4 bolts (5 evolved, 8 with Quiver) land at once on the nearest foes, one each, live 0.10 s; Shock from rank 3.',
  'per second', S13,
  'Lightning striking the ground close by, several bolts as one: a single tight dry crack, a split-second sizzle and a short earthen thud. No rolling thunder, no rain. ' + OUT,
  0.6, 'one-shot', 3, 'must', '', 'thunder_bell; evolved_doom_bell', 'W48; W25',
  'One sound for the peal, never one per bolt.')
r('doom_bell', 'W', 'Doom Bell: the great bell tolls', W(12, 'Thunder Bell') + ' (Evolved); item evolved_doom_bell',
  'Evolved only: every 1.3 s the toll before five bolts, each of which chains once.',
  'per second', S13,
  'A large dark bronze bell struck once: a low, rough, heavy clang with a grinding edge and a short damped ring. Close above the listener. One strike, no tune. ' + OUT,
  0.5, 'one-shot', 2, 'should', '', 'evolved_doom_bell', 'W57',
  'Takes the place of bell_toll once evolved.')
r('chain_jump', 'W', 'Lightning jumps from one foe to the next (and returns on a lone target)',
  BW + ', Chains and bounces with nowhere to go (LR78, LR82); Weapon 12 (w_bell_chain_range_L_evolved); Stormward Snares (f_stormward_jumps)',
  'Doom Bell: 0.08 s after a bolt lands it jumps once to the nearest unstruck foe within 2.5 L. Stormward Snares: each bolt jumps twice. With no other foe in reach the jumps return to the same body.',
  'many per second',
  'yes `A return is drawn and heard, so the weapon never looks quiet on a lone boss, giant, elite or lord` (' + BW + ', Chains and bounces with nowhere to go)',
  'A thin arc of lightning leaping sideways between two bodies: a quick zipping crackle and a small sharp snap at the end. Dry and close. No thunder. ' + OUT,
  0.25, 'one-shot', 3, 'should', '', 'evolved_doom_bell; stormward_snares', 'W26; W27',
  'RULE in the plan: a return must be heard. Five bolts jump at once: at most 2 voices.')

# ---------------- Storm: Rune Stones ----------------
r('stones_cast', 'W', 'Rune Stones: the stones are thrown', W(13, 'Rune Stones') + AT + 'runestones; item rune_stones',
  'Every cooldown (1.30 to 2.00 s) 1 or 2 stones leave at 0.12 s in a tight fan on the facing at 7 to 7.5 L/s. Fires with or without a foe.',
  'per second', S13,
  'Fist-sized carved stones flung from the hand: a short gritty scrape, a low whoosh, and a faint prickle of static riding on them. Dry. ' + OUT,
  0.4, 'one-shot', 2, 'must', '', 'rune_stones', 'W49; W07', '')
r('stone_bounce', 'W', 'Rune Stones: a stone strikes a foe or the box edge and bounces (and returns on a lone target)',
  W(13, 'Rune Stones') + ', settings w_runestones_bounce_rule, w_runestones_box_L; Chains and bounces with nowhere to go',
  'A stone hits a foe and turns to the next (3 to 5 bounces), or turns at the edge of the 10 L box round the knight; on a lone target the bounces left return to it.',
  'many per second',
  'yes `A return is drawn and heard` (' + BW + ', Chains and bounces with nowhere to go); the bounce itself: no',
  'Two river stones knocked together hard: one bright dry clack with a tiny spark snap on top. Very short, close. ' + OUT,
  0.2, 'one-shot', 3, 'must', '', 'rune_stones; evolved_wyrd_stones', 'W49; W09',
  'This is the weapon\'s hit sound. Up to 12 stones are alive: at most 3 voices, the rest dropped.')
r('stone_end', 'W', 'Rune Stones: a stone is spent',
  W(13, 'Rune Stones') + ', settings w_runestones_life_s (3.0 s), w_runestones_max_alive (12)',
  'A stone vanishes after its last hit, after 3.0 s, or when a 13th would be thrown.',
  'per second', NO,
  'A small stone crumbling to grit: a soft dry crunch and a short sift of sand. Low and brief. ' + OUT,
  0.3, 'one-shot', 1, 'could', '', 'rune_stones; evolved_wyrd_stones', '',
  'Easily left silent.')
r('wyrd_stones', 'W', 'Wyrd Stones: three charged stones are thrown',
  W(13, 'Rune Stones') + ' (Evolved: three stones, 5 bounces, Shock); item evolved_wyrd_stones',
  'Evolved only: every 1.55 s three stones leave in a fan and leave Shock on what they hit.',
  'per second', S13,
  'Three carved stones flung together, alive with static: a low whoosh under a rising buzz and crackle, like a swarm of sparks let loose. Dry. ' + OUT,
  0.5, 'one-shot', 2, 'should', '', 'evolved_wyrd_stones', 'W57',
  'Takes the place of stones_cast once evolved. The Shock on the foe is row st_shock.')

# ---------------- Storm: Storm Falcons ----------------
r('falcon_call', 'W', 'Storm Falcons: a falcon is summoned',
  W(14, 'Storm Falcons') + ' (`Summoned falcons`; falcons 1 to 3, 4 eagles evolved); item storm_falcons',
  'The weapon is taken, or a rank adds a falcon (ranks 2 and 5, the evolved form, the Quiver relic): a new bird joins the circle 1.2 L round the knight.',
  'per run', NO,
  'One hawk arriving overhead: a single short clear cry, then two strong wingbeats settling into a glide. Open air. One cry only. ' + OUT,
  0.9, 'one-shot', 1, 'could', '', 'storm_falcons; evolved_storm_eagles; the_wild_hunt', 'W50',
  'The only place a bird cries. PROPOSAL: no cry on the dives, which come every 0.5 to 1.4 s.')
r('falcon_circle', 'W', 'Storm Falcons: the birds circle',
  W(14, 'Storm Falcons') + ', setting w_falcons_orbit_L; Attack timing, key falcons',
  'All the time the weapon is carried; with no foe in reach the plan says it `holds circling when empty`.',
  'constant', NO,
  'Hawks wheeling close overhead: slow soft wingbeats and the hush of air over feathers, with no beat that stands out. Open air, low in level. No cry. ' + OUT,
  4.0, 'loop', 1, 'could', '', 'storm_falcons; evolved_storm_eagles; the_wild_hunt', 'W16',
  'A quiet bed. Cut first if the constant loops are too many.')
r('falcon_dive', 'W', 'Storm Falcons: a falcon dives', W(14, 'Storm Falcons') + AT + 'falcons',
  'Each falcon in turn (dive cooldown 1.4 to 2.1 s, spread evenly): it rises 0.30 s, then flies at the strongest foe within 7 L at 12 L/s.',
  'per second', S13,
  'A hawk folding its wings and stooping: a fast thin rush of air through feathers that rises in pitch and stops short. Open air. No cry, no impact. ' + OUT,
  0.6, 'one-shot', 3, 'must', '', 'storm_falcons; evolved_storm_eagles; the_wild_hunt', 'W50', '')
r('falcon_strike', 'W', 'Storm Falcons: the strike',
  W(14, 'Storm Falcons') + ', setting w_falcons_strike_radius_L (`strikes for 0.08 s`)',
  'The dive lands on its target (0.4 L circle); Shock from rank 3; the falcon then returns.',
  'per second', NO,
  'Talons hitting home at speed: one short hard thump muffled by feathers, with a small bright snap of static. Close and dry. ' + OUT,
  0.3, 'one-shot', 3, 'must', '', 'storm_falcons; the_wild_hunt', 'W09', '')
r('storm_eagles', 'W', 'Storm Eagles: the dive calls lightning',
  W(14, 'Storm Falcons') + ' (Evolved); settings w_falcons_bolt_share, w_falcons_bolt_radius_L_evolved; item evolved_storm_eagles',
  'Evolved only: each dive of the four eagles lands with a lightning bolt 1.0 L wide round the target.',
  'per second', S13,
  'A heavy bird striking and lightning answering at the same spot: a deeper feathered thump, then at once a compact crack of lightning with a short sizzle. No rolling thunder. ' + OUT,
  0.6, 'one-shot', 3, 'should', '', 'evolved_storm_eagles', 'W57',
  'Takes the place of falcon_strike once evolved.')

# ---------------- Holy: Censer ----------------
r('censer_bed', 'W', 'Censer: the smoke round the knight', W(15, 'Censer') + AT + 'censer (`Continuous circle`); item censer',
  'All the time the weapon is carried: a circle of holy smoke 1.4 to 1.7 L round the knight.',
  'constant', S13,
  'A bronze censer swinging slowly on its chain: a soft regular clink of fine chain far back and a steady low breath of smoke passing through pierced metal. Warm, close, low in level. ' + OUT,
  4.0, 'loop', 1, 'should', '', 'censer; evolved_thurible_of_judgement; cathedral_of_dawn', 'W51; W23',
  'The identity of the weapon: it has no cast. Cathedral of Dawn keeps the smoke and uses this bed.')
r('censer_tick', 'W', 'Censer: a tick of the smoke burns the foes inside',
  W(15, 'Censer') + ', setting w_censer_tick_s (1.00 to 0.55 s)',
  'Every tick each foe inside the circle is hit once; Smite from rank 3.',
  'per second', NO,
  'A puff of hot incense smoke: a soft short hiss with one small warm ting of bronze inside it. Close, gentle. ' + OUT,
  0.3, 'one-shot', 3, 'must', '', 'censer; evolved_thurible_of_judgement', 'W51',
  'PROPOSAL: play only on a tick that hits at least one foe. Cathedral of Dawn ticks every 0.25 s: there the bed alone sounds, with no tick.')
r('thurible_heal', 'W', 'Thurible of Judgement: a kill gives health back',
  W(15, 'Censer') + ' (Evolved); setting w_censer_heal_per_kill (0.50 HP, under kill_heal_cap_per_s 0.15 HP a second); item evolved_thurible_of_judgement',
  'Evolved only: a foe killed by a tick heals the knight 0.50 HP, under the cap.',
  'per second', S13,
  'A small warm ring from a struck bronze cup with a soft indrawn breath of air, rising and gone. Close, gentle, bright but not sharp. One strike, no tune. ' + OUT,
  0.4, 'one-shot', 2, 'should', '', 'evolved_thurible_of_judgement', 'W58',
  'PROPOSAL: at most one play every 3 s (the cap lets through one heal in about 3.3 s). The rider reader may hold a heal sound: if so, the writer picks one of the two.')

# ---------------- Holy: Saint's Ray ----------------
r('ray_start', 'W', "Saint's Ray: the beam appears", W(16, "Saint's Ray") + AT + 'ray; item saints_ray',
  'Every cooldown (2.8 to 2.4 s) a thin gold-white beam 4.0 to 4.2 L long appears on the facing at 0.15 s. Fires with or without a foe.',
  'per second', S13,
  'A narrow beam of light kindling: a soft airy swell, like breath across the rim of warm glass, rising fast into a clear steady tone. Bright but not sharp. No tune. ' + OUT,
  0.3, 'one-shot', 2, 'must', '', 'saints_ray', 'W52; W28', '')
r('ray_sweep', 'W', "Saint's Ray: the beam sweeps round the rider",
  W(16, "Saint's Ray") + ', setting w_ray_sweep_s (1.6 to 1.2 s)',
  'The beam turns one full circle clockwise in 1.6 to 1.2 s, hitting each foe it passes once, then rests until the cooldown ends.',
  'per second', NO,
  'A steady thin beam of hot light: a fine, even, shimmering hum with a faint sizzle of air in it, smooth so that it can repeat. Bright, close. No tune. ' + OUT,
  1.5, 'loop', 1, 'must', '', 'saints_ray; evolved_eye_of_dawn', 'W29',
  'Loop for as long as a beam is alive; one voice for both beams of Eye of Dawn.')
r('ray_end', 'W', "Saint's Ray: the beam goes out",
  W(16, "Saint's Ray") + ' (`then rests until the cooldown ends`)',
  'The full circle is done and the beam ends.',
  'per second', NO,
  'A beam of light closing: the hum falls away in a short soft breath and is gone. No click. ' + OUT,
  0.3, 'one-shot', 1, 'could', '', 'saints_ray; evolved_eye_of_dawn', 'W30',
  'PROPOSAL: a fade of the loop by the code may do in place of a take.')
r('eye_of_dawn', 'W', 'Eye of Dawn: two beams appear',
  W(16, "Saint's Ray") + ' (Evolved: two beams 180 deg apart, 4.7 L); item evolved_eye_of_dawn',
  'Evolved only: every 2.2 s two beams appear opposite each other and each turns a full circle.',
  'per second', S13,
  'Two beams of light opening together: a broader, brighter airy swell with a low warm bronze undertone, like a great door opening on morning sun. No tune. ' + OUT,
  0.5, 'one-shot', 2, 'should', '', 'evolved_eye_of_dawn', 'W58',
  'Takes the place of ray_start once evolved.')

# ---------------- Blight: Blight Curse ----------------
r('curse_cast', 'W', 'Blight Curse: the curse is cast and strikes', W(17, 'Blight Curse') + AT + 'curse; item blight_curse',
  'Every cooldown (1.65 to 1.25 s) while a foe is within 7 L: cast 0.20 s, then the curse strikes the nearest foe.',
  'per second', S13,
  'A curse thrown like a handful of dead leaves and dry husks: a quick papery rush that lands in a damp woody crack. Close, earthy. No whisper, no words. ' + OUT,
  0.4, 'one-shot', 3, 'must', '', 'blight_curse; evolved_pestilence', 'W53; W25', '')
r('curse_jump', 'W', 'Blight Curse: the curse jumps to the next foe (and returns on a lone target)',
  W(17, 'Blight Curse') + ', settings w_curse_jumps (3 to 4), w_curse_jump_gap_s (0.08 s); Chains and bounces with nowhere to go',
  'The curse jumps to the next nearest unstruck foe within 2.5 L every 0.08 s; with no other foe in reach the jumps return to the same body.',
  'many per second',
  'yes `A return is drawn and heard` (' + BW + ', Chains and bounces with nowhere to go); the jump itself: no',
  'A green twig snapping under bark: one quick dull tick with a tiny hiss of dust. Very short, close. ' + OUT,
  0.2, 'one-shot', 3, 'must', '', 'blight_curse; evolved_pestilence', 'W53; W26',
  'Jumps come 0.08 s apart: let the takes overlap, at most 3 voices. PROPOSAL: the code raises the pitch a little on each jump of one cast.')
r('pestilence', 'W', 'Pestilence: a cursed foe dies and bursts into a new curse',
  W(17, 'Blight Curse') + ' (Evolved); settings w_curse_pestilence_share, w_curse_pest_jumps_evolved, w_curse_max_threads (6); item evolved_pestilence',
  'Evolved only: a foe that dies within its Rot time bursts; the burst strikes the nearest foe within 2.5 L and jumps twice.',
  'per second', S13,
  'A ripe puffball bursting: a muffled soft pop and a spray of dry spores hissing outward. Earthy, close, not wet. ' + OUT,
  0.4, 'one-shot', 3, 'should', '', 'evolved_pestilence', 'W59',
  'Up to 6 threads live: at most 2 voices.')

# ---------------- Blight: Plague Mire ----------------
r('mire_open', 'W', 'Plague Mire: a pool opens',
  W(18, 'Plague Mire') + AT + 'mire (`A pool bubbles for 0.30 s`); item plague_mire',
  'Every 3.0 s while a group is within 6 L: 1 to 3 pools open under the densest groups, bubbling for 0.30 s before the first tick.',
  'per second', S13,
  'Bog water welling up through mud: a low thick glug and two or three heavy bubbles breaking. Wet, dark, close to the ground. ' + OUT,
  0.6, 'one-shot', 2, 'must', '', 'plague_mire', 'W54; W22',
  'One sound for a cast of 1 to 3 pools.')
r('mire_bed', 'W', 'Plague Mire: the pools seethe',
  W(18, 'Plague Mire') + ', settings w_mire_life_s (3.0 to 4.0 s), w_mire_tick_s (0.50 s), w_mire_max_pools (8)',
  'While any pool is open it ticks every foe inside every 0.50 s and leaves Rot.',
  'constant', NO,
  'A stagnant bog pool seething: slow thick bubbling, low and even, with a soft pop now and then. Wet, close to the ground, low in level. ' + OUT,
  3.0, 'loop', 1, 'should', '', 'plague_mire; evolved_drowned_fen', 'W23',
  'One voice for all pools; no sound per tick (up to 8 pools tick twice a second).')
r('mire_close', 'W', 'Plague Mire: a pool closes',
  W(18, 'Plague Mire') + ', settings w_mire_life_s, w_mire_max_pools (`the oldest pool closes`)',
  'A pool reaches the end of its life, or a 9th pool closes the oldest.',
  'per second', NO,
  'Bog water sucked back into the ground: one short wet gulp and a soft settling of mud. Low. ' + OUT,
  0.4, 'one-shot', 1, 'could', '', 'plague_mire; evolved_drowned_fen', 'W24',
  'Easily left silent, or a fade of the bed.')
r('drowned_fen', 'W', 'Drowned Fen: the pools spread and join',
  W(18, 'Plague Mire') + ' (Evolved); settings w_mire_spread_L, w_mire_join_evolved; item evolved_drowned_fen',
  'Evolved only: every 3.0 s four pools open, each growing 0.4 L over a 4.0 s life; touching pools draw as one.',
  'per second', S13,
  'Marsh water creeping wide over the ground: a slow, broad wash and slosh with deeper glugs under it and a hiss of wet reeds. Dark, close to the ground. ' + OUT,
  0.9, 'one-shot', 2, 'should', '', 'evolved_drowned_fen', 'W59',
  'Takes the place of mire_open once evolved.')
