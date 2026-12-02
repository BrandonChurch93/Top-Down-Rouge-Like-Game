# Rows of the enemy sound sheet, part B: attacks, by how the body attacks (the twelve behaviours).
# ASCII only. Members are roster entry numbers.
BEH = 'ENEMIES-behaviours.md'
ROS = 'ENEMIES-rosters.md'
NV = ' No voice, no music.'
ROWS = []
def R(tag, event, ref, when, often, says, like, length, variants, tier, members, old='', note='', loop='one-shot', shares=(), group='E'):
    ROWS.append(dict(tag=tag, group=group, event=event, ref=ref, when=when, often=often, says=says, like=like,
                     length=str(length), loop=loop, variants=variants, tier=tier, members=members, old=old, note=note, shares=list(shares)))
WU = 'The wind-up is the warning: a regular\'s close strike or shot has no ground mark (line 36), so the sound and the pose carry it. '

# ---- Swarmer: Hook
R('hook_wu_blade', 'Hook, wind-up: a body with an iron blade', BEH + ', `#### Hook, Swarmer`, Tell (line 81)',
  'The body halts, lowers its shoulders and loads the swing for 0.70 s; at most two Hooks in progress, three from LA6',
  'per second', 'yes `Sound: short breath, metal rasp.`',
  'A short sharp breath in through the nose, then an iron blade scraped once along a shield rim: a dry metal rasp rising slightly in pitch. Close, quiet, ends held tight. No words, no music.',
  0.7, 3, 'must', [1,25,49,61,73,85], '',
  WU + 'Family by how it attacks: six Swarmers that carry a blade or hook. Raised bodies and split children that use Hook share it.')
R('hook_wu_claw', 'Hook, wind-up: a body with claws or mouthparts', BEH + ', `#### Hook, Swarmer`, Tell (line 81); `### Swarmer` (line 76): `a clawed skin uses the leading arm instead`',
  'The body halts and draws its leading limb back for 0.70 s',
  'per second', 'yes `Sound: short breath, metal rasp.` and, on the giant card (line 104), `or matching skin sound`',
  'A quick dry click of mouthparts, then hard claws scraped once across wood or shell: a rough, woody rasp. Close, quiet, ends held tight.' + NV,
  0.7, 3, 'must', [13,37], '',
  WU + 'Family: the two Swarmers with no metal on them. PROPOSAL: the card\'s rasp made in the body\'s own material.')
R('hook_strike_blade', 'Hook, strike: the blade swings', BEH + ', `#### Hook, Swarmer`, Strike (line 84)',
  'In 0.10 s the weapon snaps across the front in a 55-degree cone',
  'per second', 'no',
  'One fast swing of a short, heavy iron blade through close air: a tight whoosh with a faint ring of the edge at its end. Dry and close, very short. No impact, no voice, no music.',
  0.3, 3, 'should', [1,25,49,61,73,85], 'E02', 'Family: the six Swarmers with a blade. What it does to the rider is the rider reader\'s sound.')
R('hook_strike_claw', 'Hook, strike: the claws swipe', BEH + ', `#### Hook, Swarmer`, Strike (line 84)',
  'In 0.10 s the claws snap across the front in a 55-degree cone',
  'per second', 'no',
  'One fast swipe of a clawed limb through close air: a short, rough whoosh with a dry woody click at its end. Very short. No impact, no voice, no music.',
  0.3, 2, 'should', [13,37], 'E02', 'Family: the two clawed Swarmers.')
# ---- Crow Sweep (event)
R('crow_warn', 'Crow Sweep, warning from the screen edge', BEH + ', `#### Crow Sweep, Carrion Crow-Swarm event only`, Tell (line 115)',
  'A flock forms outside one screen edge; a lane with moving chevrons and an edge marker show where it will cross',
  'per minute', 'yes `Sound: layered caws rising from that edge.`',
  'A flock of crows gathering out of sight: scattered caws that grow in number and loudness and rise in pitch, with a building rush of wings under them. Starts thin, ends full and close. No music.',
  1.5, 1, 'must', [9], '',
  'The only regular attack that may start outside the view (line 37), so the sound comes from the side it enters. Length follows `ev_stampede_warn_s`, STATED 1.5 in BALANCE.md line 972 (not one of my three files). `One sweep per wave block`.')
R('crow_cross', 'Crow Sweep, the flock crosses', BEH + ', `#### Crow Sweep, Carrion Crow-Swarm event only`, Strike (line 117)',
  'The flock crosses the screen in a straight band at 8.00 L per 1.15 s',
  'per minute', 'no',
  'A dense flock of crows passing low and fast from one side to the other: a wide rush of many wings with harsh caws inside it, loudest in the middle, gone quickly. No music.',
  1.4, 1, 'should', [9], '', 'One body in the roster; it is a flock, so one sound for the whole band.')
# ---- Pack Flanker: Cut-in
R('cutin_wu_hound', 'Cut-in, wind-up: a hound or wolf body', BEH + ', `#### Cut-in, Pack Flanker`, Tell (line 130)',
  'The body crouches on its side of the rider\'s line for 0.72 s before it springs',
  'per second', 'yes `Sound: claws rasp, clipped bark.`',
  'Claws scrape once on hard ground as a wolf-sized animal crouches, then one clipped, low bark cut off short. Dry, close and tense. No howl, no music.',
  0.72, 3, 'must', [2,14,38,50,62,74], '',
  WU + 'Family by how it attacks: six Pack Flankers that run on claws and bark. Entry 38 carries blades in place of claws; PROPOSAL: it keeps this sound.')
R('cutin_wu_soft', 'Cut-in, wind-up: a soft wet body', BEH + ', `#### Cut-in, Pack Flanker`, Tell (line 130); ' + ROS + ', entry 26',
  'The body gathers itself for 0.72 s before it springs',
  'per second', 'yes `Sound: claws rasp, clipped bark.` (the card has one sound; this body has neither claws nor a bark)',
  'A soft wet body draws itself tight: a short sucking squelch, then a thin hiss of air. Low, close and tense.' + NV,
  0.72, 2, 'should', [26], '', WU + 'PROPOSAL: the card\'s warning made in this body\'s own material. The land\'s first flanker, met on Level 1.')
R('cutin_wu_wheel', 'Cut-in, wind-up: a bladed bronze wheel', BEH + ', `#### Cut-in, Pack Flanker`, Tell (line 130); ' + ROS + ', entry 86',
  'The wheel spins up for 0.72 s before it cuts in',
  'per second', 'yes `Sound: claws rasp, clipped bark.` (the card has one sound; this body has neither claws nor a bark)',
  'A bladed bronze wheel spins up: a rising metallic buzz of spokes with one sharp scrape of bronze on stone, cut off at its top. Bright, close and tense.' + NV,
  0.72, 2, 'should', [86], '', WU + 'PROPOSAL: the card\'s warning made in this body\'s own material. The body is `PROPOSAL, to be drawn`.')
R('cutin_rush', 'Cut-in, strike: the rush and the skid', BEH + ', `#### Cut-in, Pack Flanker`, Strike and Recovery (lines 133 and 134)',
  'The body crosses 1.50 L in 0.26 s and its front feet skid apart on landing',
  'per second', 'no',
  'A fast body launches low across the ground: a quick push-off scuff, a short rush of air, then a skidding landing on dirt. Half a second from start to skid. No bark, no voice, no music.',
  0.7, 3, 'should', [2,14,26,38,50,62,74,86], 'E04; E05; E06', 'Family: all eight Pack Flankers; the rush is air and ground, the same for each.')
# ---- Heavy Shieldbearer: Shield Shove and guard
R('shove_wu_metal', 'Shield Shove, wind-up: a metal shield', BEH + ', `#### Shield Shove, Heavy Shieldbearer`, Tell (line 168)',
  'The body stops turning and draws its shield back for 0.85 s',
  'per second', 'yes `Sound: plate rasp, low grunt.`',
  'Heavy iron plates grind against each other as a big shield is drawn back, with one low grunt of effort from a deep chest. Slow, weighty and close. No words, no music.',
  0.85, 3, 'must', [3,51,63,75,87], 'E10', WU + 'Family: five Heavy Shieldbearers with a shield of iron or bronze.')
R('shove_wu_wood', 'Shield Shove, wind-up: a shield of bark or wood', BEH + ', `#### Shield Shove, Heavy Shieldbearer`, Tell (line 168); `#### Giant Shield Shove` (line 191)',
  'The body stops turning and draws its slab back for 0.85 s',
  'per second', 'yes `Sound: plate rasp, low grunt.` and, on the giant card (line 191), `heavy plate or bark rasp and low grunt`',
  'Thick bark and wood creak and rasp as a slab-like wooden shield is hauled back, with one low grunt from a very large chest. Slow, weighty and close. No words, no music.',
  0.85, 2, 'must', [15,27], 'E10', WU + 'Family: two Heavy Shieldbearers of wood and hide.')
R('shove_wu_stone', 'Shield Shove, wind-up: a body of stone', BEH + ', `#### Shield Shove, Heavy Shieldbearer`, Tell (line 168); ' + ROS + ', entry 39',
  'The body stops turning and draws its slab back for 0.85 s',
  'per second', 'yes `Sound: plate rasp, low grunt.` (the card has one sound; this body is stone)',
  'Stone grinds on stone as a heavy slab is drawn back: a slow gritty rasp with a low hollow groan inside the rock. Weighty and close.' + NV,
  0.85, 2, 'should', [39], 'E10', WU + 'PROPOSAL: the card\'s warning made in stone.')
R('shove_strike_metal', 'Shield Shove, strike: the metal shield punches out', BEH + ', `#### Shield Shove, Heavy Shieldbearer`, Strike (line 171)',
  'In 0.14 s the body stamps and punches the whole shield face out',
  'per second', 'no',
  'A big iron shield is punched forward and stops dead: one hard, flat boom of plate with the stamp of a heavy boot under it. Short and dry, no long ring.' + NV,
  0.4, 2, 'should', [3,51,63,75,87], 'E11', 'Family: the five metal shields.')
R('shove_strike_slab', 'Shield Shove, strike: a slab of wood or stone punches out', BEH + ', `#### Shield Shove, Heavy Shieldbearer`, Strike (line 171)',
  'In 0.14 s the body stamps and punches its slab out',
  'per second', 'no',
  'A slab of thick wood or stone is punched forward and stops dead: one dull, heavy knock with a stamp on the ground under it. Short and dry.' + NV,
  0.4, 2, 'should', [15,27,39], 'E11', 'Family: the three shields that are not metal.')
R('guard_metal', 'A blow is turned by a raised metal shield', BEH + ', `### Heavy Shieldbearer` (line 163): `GuardArc` 100 degrees; a guard in motion or wind-up halves frontal damage',
  'A weapon of the knight lands inside the guard arc of a body with its shield up',
  'per second', 'no',
  'A blade glances off a raised iron shield: a bright clang that is cut short, with a small scrape as the edge slides away. Close and dry.' + NV,
  0.3, 3, 'should', [3,51,63,75,87], '', 'Family: the five metal shields. Tells the rider by ear to attack from the side; the picture shows it too.')
R('guard_slab', 'A blow is turned by a raised slab of wood or stone', BEH + ', `### Heavy Shieldbearer` (line 163): `GuardArc` 100 degrees',
  'A weapon of the knight lands inside the guard arc of a body with its slab up',
  'per second', 'no',
  'A blade glances off thick bark or stone: a hard, dull knock and a short scrape, with a chip flying off. Close and dry.' + NV,
  0.3, 2, 'should', [15,27,39], '', 'Family: the three shields that are not metal.')
# ---- Telegraphed Charger: Ram
R('ram_wu_iron', 'Ram, wind-up: an armoured body', BEH + ', `#### Ram, Telegraphed Charger`, Tell (line 206)',
  'A lane fills along the floor for 0.90 s while the body sets its feet',
  'per minute', 'yes `Sound: hoof rasp or iron grind, then one snort.`',
  'Iron grinds on stone as a heavy armoured body sets its feet: a slow harsh scrape, then one hard snort of breath through a helm. Low and close, held tight at the end. No words, no music.',
  0.9, 2, 'must', [7,66,90], 'E13', 'Family: three Chargers in iron or bronze. `One active through LA5, two thereafter`.')
R('ram_wu_hoof', 'Ram, wind-up: a body on hooves or hard claws', BEH + ', `#### Ram, Telegraphed Charger`, Tell (line 206)',
  'A lane fills along the floor for 0.90 s while the body rakes the ground',
  'per minute', 'yes `Sound: hoof rasp or iron grind, then one snort.`',
  'A hoof or hard claw rakes the ground twice, a dry scraping rasp that throws grit, then one sharp snort of breath. Low and close, held tight at the end.' + NV,
  0.9, 2, 'must', [42,54], 'E13', 'Family: two Chargers with no armour to grind. Entry 42 is a shelled body; PROPOSAL: it keeps this sound.')
R('ram_charge', 'Ram, strike: the charge and the skid', BEH + ', `#### Ram, Telegraphed Charger`, Strike and Recovery (lines 208 and 209)',
  'The body runs 3.20 L in a straight line in 0.55 s, then its feet split and skid for 0.72 s',
  'per minute', 'no',
  'A heavy body charges in a straight line: a fast drumming of feet that builds for half a second, a rush of air, then a long skid over grit as it brakes. Low and weighty. No impact, no voice, no music.',
  1.2, 2, 'should', [7,42,54,66,90], 'E14', 'Family: all five Chargers.')
# ---- Skirmisher: Single Bolt, Acid Glob
R('bolt_wu_string', 'Single Bolt, wind-up: bow or crossbow', BEH + ', `#### Single Bolt, Skirmisher`, Tell (line 243)',
  'The shooter stands in its firing band and aims once for 0.75 s',
  'per second', 'yes `Sound: click, string tension.`',
  'A ratchet click, then a bowstring drawn tight: a short rising creak of cord and wood under strain, held at the top. Quiet, close and dry. No release, no voice, no music.',
  0.75, 3, 'must', [4,16,40], 'E16', WU + 'Family by how it attacks: three Skirmishers with a string. `StartGap` 0.25 s keeps many from starting together (line 38).')
R('bolt_rel_string', 'Single Bolt, release: bow or crossbow', BEH + ', `#### Single Bolt, Skirmisher`, Strike (line 246)',
  'The string is let go and a bolt flies up to 5.00 L in up to 0.65 s',
  'per second', 'no',
  'A taut string snaps forward and a bolt leaves: a short hard twang, then a thin hiss of the shaft through air fading away. Dry and close. No impact, no voice, no music.',
  0.5, 3, 'should', [4,16,40], 'E17', 'Family: the three string shooters. The flight is inside this sound; it is too short for a loop.')
R('bolt_wu_javelin', 'Single Bolt, wind-up: a thrown javelin', BEH + ', `#### Single Bolt, Skirmisher`, Tell (line 243); ' + ROS + ', entry 52',
  'The thrower levels the shaft past its ear for 0.75 s',
  'per second', 'yes `Sound: click, string tension.` (the card has one sound; this body throws by hand)',
  'A leather glove tightens on a wooden shaft and an arm draws back: a short creak of leather and a quick breath in. Quiet and close. No words, no music.',
  0.75, 2, 'should', [52], 'E16', WU + 'PROPOSAL: the card\'s warning made for a thrown weapon.')
R('bolt_rel_javelin', 'Single Bolt, release: a thrown javelin', BEH + ', `#### Single Bolt, Skirmisher`, Strike (line 246); ' + ROS + ', entry 52',
  'The javelin is whipped straight along the aimed line',
  'per second', 'no',
  'A javelin is thrown hard: a quick snap of cloth at the arm, a low whoosh of a long shaft and a faint icy whistle from its tip fading away. No impact, no voice, no music.',
  0.5, 2, 'should', [52], 'E17', '')
R('bolt_wu_ember', 'Single Bolt, wind-up: embers in an iron cage', BEH + ', `#### Single Bolt, Skirmisher`, Tell (line 243); ' + ROS + ', entry 64',
  'The caster raises a staff with a cage of embers and holds it for 0.75 s',
  'per second', 'yes `Sound: click, string tension.` (the card has one sound; this body casts fire)',
  'Embers in an iron cage flare up: a short rising crackle of coals with a low roar of drawn air, held at the top. Warm and close.' + NV,
  0.75, 2, 'should', [64], 'E19', WU + 'PROPOSAL: the card\'s warning made in fire.')
R('bolt_rel_ember', 'Single Bolt, release: a bolt of fire', BEH + ', `#### Single Bolt, Skirmisher`, Strike (line 246); ' + ROS + ', entry 64',
  'A bolt of ember leaves the staff along the aimed line',
  'per second', 'no',
  'A small ball of fire is thrown from an iron cage: a soft whoomph and a fluttering hiss of flame flying away. No impact, no voice, no music.',
  0.5, 2, 'should', [64], 'E20', '')
R('bolt_wu_lantern', 'Single Bolt, wind-up: a lantern light', BEH + ', `#### Single Bolt, Skirmisher`, Tell (line 243); ' + ROS + ', entry 76',
  'The light gathers for 0.75 s before it fires',
  'per second', 'yes `Sound: click, string tension.` (the card has one sound; this body is a light in cloth)',
  'A lantern light gathers itself: a soft airy hum that rises like breath across the mouth of a glass bottle, with a faint flutter of cloth, held at the top. Quiet and cool, natural not electronic.' + NV,
  0.75, 2, 'should', [76], 'E19', WU + 'PROPOSAL: the card\'s warning made in light. The body is `PROPOSAL, to be drawn`.')
R('bolt_wu_chant', 'Single Bolt, wind-up: one sung note and a chime', BEH + ', `#### Geometric Formation, LA8 Swarmer, Skirmisher and Charger`, Tell (line 606); ' + ROS + ', entry 88',
  'The singer holds its place on the grid for 0.75 s before its bolt leaves along a cardinal line',
  'per second', 'yes `the wind-up is the warning, 0.75 s, with a clean one-note chant` and, in the roster, `its notched halo chimes once`',
  'One clean sung note held steady by a single clear voice with no words, with one soft strike of a small bronze chime at its start. Calm and bright, ends cleanly. No melody, no music.',
  0.75, 2, 'must', [88], 'E19', WU + 'A wordless voice, no line of text; see NOTES.md, spoken text. The body is `PROPOSAL, to be drawn`.')
R('bolt_rel_light', 'Single Bolt, release: a bolt of light', BEH + ', `#### Single Bolt, Skirmisher`, Strike (line 246); ' + ROS + ', entries 76 and 88',
  'A bolt of light leaves along the aimed line',
  'per second', 'no',
  'A bolt of light is let go: a short bright ping like a struck glass rim, with a quick airy whoosh fading away. Clean and small, natural not electronic. No impact, no voice, no music.',
  0.5, 2, 'should', [76,88], 'E20', 'Family: the two Skirmishers that shoot light.')
R('glob_wu', 'Acid Glob, wind-up', BEH + ', `#### Acid Glob and Puddle, LA3 Venom Toad`, Tell (line 266)',
  'The body swells its sac for 0.75 s before it spits',
  'per second', 'yes `The wind-up is the warning, 0.75 s, with throat rattle and a hiss.`',
  'A very large toad fills its sac: a low wet rattle deep in the body, then a rising hiss of air, held at the top. Close and tense. No words, no music.',
  0.75, 2, 'must', [28], 'E16', WU + 'One body; the card is its own.')
R('glob_rel', 'Acid Glob, release', BEH + ', `#### Acid Glob and Puddle, LA3 Venom Toad`, Strike (line 268)',
  'The jaw snaps and a glob flies up to 5.00 L in 0.65 s',
  'per second', 'no',
  'A thick wet glob is spat out: a sharp wet pop of the mouth and a short low whistle of something heavy and wet flying away. No impact, no voice, no music.',
  0.5, 2, 'should', [28], 'E17', 'The pool it may leave is the land rule Lingering Bile, rows named there.')
R('bolt_lands', 'A shot stops on the ground or a wall', BEH + ', `#### Single Bolt, Skirmisher`, Strike (line 246): `stopped at first wall or rider impact`',
  'A bolt, javelin, glob or bolt of light that missed ends at a wall or at its longest reach',
  'per second', 'no',
  'A small missile strikes the ground or a wall and stops: one short dry tick with a puff of grit. Very short and quiet.' + NV,
  0.2, 3, 'could', [4,16,28,40,52,64,76,88], '', 'Family: all eight Skirmishers. A hit on the rider is the rider reader\'s sound.')
# ---- Sapper: Lit Fuse, Dead Fuse
R('fuse_wu_fire', 'Lit Fuse, wind-up: powder or fire in a vessel', BEH + ', `#### Lit Fuse, Sapper`, Tell (line 281)',
  'The body roots itself; a ring closes round it for 1.05 s',
  'per minute', 'yes `Sound: fuse hiss, short rising crackle.`',
  'A fuse burns down: a steady bright hiss of sparks that speeds up into a short rising crackle, cut off at its highest point. Dry, close and urgent. No bang, no voice, no music.',
  1.05, 2, 'must', [5,41,65,89], 'E22', 'Family by how it attacks: four Sappers that carry fire or powder. `One live fuse through LA5, two from LA6`.')
R('fuse_wu_gas', 'Lit Fuse, wind-up: a sac of spores or gas', BEH + ', `#### Lit Fuse, Sapper`, Tell (line 281); `### Sapper` (line 276): a living skin uses its own body as the vessel',
  'The body roots itself and swells; a ring closes round it for 1.05 s',
  'per minute', 'yes `Sound: fuse hiss, short rising crackle.` (the card has one sound; this body has no fuse)',
  'A sac swells toward bursting: a rising wheeze of air forced into a tight skin, with small creaks and a quickening patter of bubbles, cut off at its highest point. Close and urgent. No bang, no voice, no music.',
  1.05, 2, 'must', [17,29,77], 'E22', 'Family: three Sappers that are a living sac. PROPOSAL: the card\'s rising shape, made in the body\'s own material.')
R('fuse_wu_ice', 'Lit Fuse, wind-up: ice under strain', BEH + ', `#### Lit Fuse, Sapper`, Tell (line 281); ' + ROS + ', entry 53',
  'The body spins faster in the air; a ring closes under it for 1.05 s',
  'per minute', 'yes `Sound: fuse hiss, short rising crackle.` (the card has one sound; this body is ice and iron)',
  'Ice under growing strain: a spinning whir that speeds up, with a rising run of small sharp cracks, cut off at its highest point. Cold, bright and urgent. No bang, no voice, no music.',
  1.05, 2, 'must', [53], 'E22', 'One body. PROPOSAL: the card\'s rising shape, made in ice.')
R('blast_fire', 'Lit Fuse, blast: powder or fire', BEH + ', `#### Lit Fuse, Sapper`, Strike and Recovery (lines 283 and 284)',
  'The vessel opens in 0.12 s inside a radius of 1.35 L; rings and shards fall inward after',
  'per minute', 'no',
  'A keg of black powder goes off close by: one hard, deep bang with a short roar of flame, then bits of wood and iron hoop rattling down. Dry and big, short tail.' + NV,
  1.0, 2, 'must', [5,41,65,89], 'E23; E24', 'Family: the four fire Sappers. Hurts the rider and other enemies alike, so it is heard often in a crowd.')
R('blast_gas', 'Lit Fuse, blast: spores or gas', BEH + ', `#### Lit Fuse, Sapper`, Strike and Recovery (lines 283 and 284)',
  'The sac opens in 0.12 s inside a radius of 1.35 L',
  'per minute', 'no',
  'A swollen sac bursts: a deep, soft boom like a big leather bag splitting, a rush of gas and a fine patter of spores and droplets settling. Dull and wide, short tail.' + NV,
  1.0, 2, 'must', [17,29,77], 'E23; E24', 'Family: the three living sacs.')
R('blast_ice', 'Lit Fuse, blast: ice', BEH + ', `#### Lit Fuse, Sapper`, Strike and Recovery (lines 283 and 284); ' + ROS + ', entry 53',
  'The ball of ice bursts in 0.12 s inside a radius of 1.35 L',
  'per minute', 'no',
  'A ball of ice bursts outward: a sharp, glassy bang and a spray of ice pieces whistling out and skittering over hard ground. Bright and cold, short tail.' + NV,
  1.0, 2, 'must', [53], 'E23; E24', 'One body.')
R('dead_fuse', 'Dead Fuse: a sapper is felled before its blast', BEH + ', `#### Dead Fuse, Sapper killed by the player or by another Sapper before a live blast`, Tell (line 303)',
  'A neutral spark at the point of the fall and a small blast that hurts enemies only; chain links follow 0.10 s apart',
  'per second', 'yes `play a short muffled pop, not the hiss`',
  'A charge goes off under a cover: one short, muffled pop with a small puff of smoke and grit. Dull and small, no ring, no hiss before it.' + NV,
  0.4, 3, 'should', [5,17,29,41,53,65,77,89], '', 'Family: all eight Sappers; the plan gives one sound and sets it apart from the fuse. Chains play it in quick runs, so 3 takes.')
# ---- Splitter: Shell Snap, Split
R('snap_wu', 'Shell Snap, wind-up', BEH + ', `#### Shell Snap, Splitter`, Tell (line 318)',
  'The body opens its two edges for 0.75 s with the rider close in front',
  'per second', 'yes `Sound: dry crack, rattle.`',
  'A hard shell is pulled open against its own spring: one dry crack, then a short loose rattle of the two halves trembling. Close, dry and tense.' + NV,
  0.75, 3, 'must', [18,30,43,55,67,78,91], '', WU + 'Family by how it attacks: all seven Splitters; the plan gives one sound for the card.')
R('snap_strike', 'Shell Snap, strike: the halves clap shut', BEH + ', `#### Shell Snap, Splitter`, Strike (line 321)',
  'In 0.12 s both body edges close like a spring on a short box in front',
  'per second', 'no',
  'Two hard halves clap shut: a single sharp, woody clack with a short hollow knock behind it. Dry and close, very short.' + NV,
  0.3, 2, 'should', [18,30,43,55,67,78,91], '', 'Family: all seven Splitters.')
R('split_shell', 'Split on a fall: a hard shell breaks open', BEH + ', `#### Split, Splitter on death`, Tell and Strike (lines 341 and 343)',
  'Broken neutral circles for 0.60 s, then two or three small bodies rise in 0.20 s',
  'per minute', 'yes `Sound: branch split or hollow chitter.`',
  'A hollow shell splits along its seams: a sharp branch-like crack, the halves falling apart, then a quick scuttle of small feet climbing out. Dry and close.' + NV,
  0.8, 2, 'must', [18,43,55,67,78,91], '', 'Family: six Splitters with a hard or brittle body (the plan\'s `branch split`). Plays in place of the family fall for these bodies.')
R('split_brood', 'Split on a fall: a brood comes out', BEH + ', `#### Split, Splitter on death`, Tell and Strike (lines 341 and 343); `### Splitter` (line 313)',
  'Broken neutral circles for 0.60 s, then the young come out from beneath the body',
  'per minute', 'yes `Sound: branch split or hollow chitter.`',
  'Several small creatures come out from under a larger one: a hollow, quick chitter of tiny mouths with a soft patter of small bodies landing on mud. Close and short. No words, no music.',
  0.8, 2, 'should', [30], '', 'One body: the brood creature of the plan\'s `hollow chitter`.')
# ---- Summoner: Raise, Fairy-ring Raise
R('raise_call', 'Raise, wind-up: the call', BEH + ', `#### Raise, Summoner`, Tell (line 367)',
  'The caster lifts staff or hand for 1.00 s while broken circles turn at the spots where bodies will rise',
  'per minute', 'yes `Sound: guttural call, an answering tap per spot.`',
  'One low, rough call from deep in a chest, a single drawn-out sound with no words, ended by the butt of a staff set down on the ground. Close, dry and commanding. No music.',
  1.0, 2, 'must', [19,44,68,92], 'E25', 'Family by how it attacks: four Summoners. A wordless voice; see NOTES.md, spoken text. `cooldown_s` 6.00 s, one casting at a time.')
R('raise_tap', 'Raise, wind-up: the answering tap at each spot', BEH + ', `#### Raise, Summoner`, Tell (line 367)',
  'One tap answers from each spot where a body will rise',
  'per minute', 'yes `Sound: guttural call, an answering tap per spot.`',
  'One dull knock from under the ground, like a knuckle on the underside of a floorboard, with a little soil shifting. Short, low and dry.' + NV,
  0.3, 3, 'should', [19,44,68,92], 'E26', 'Family: four Summoners. Played once for each spot (two or three), so 3 takes.')
R('raise_rise', 'Raise, strike: the raised bodies break ground', BEH + ', `#### Raise, Summoner`, Strike (line 369)',
  'In 0.18 s the shoulders of the raised bodies break the ground and their feet settle',
  'per minute', 'no',
  'Small bodies push up out of the ground: soil breaks and crumbles, loose earth pours off and feet settle. Short, dry and close.' + NV,
  0.5, 2, 'should', [19,44,68,79,92], 'E26', 'Family: all five Summoners. The raised bodies then use the Swarmer rows.')
R('ring_chime', 'Fairy-ring Raise, wind-up and snap', BEH + ', `#### Fairy-ring Raise, LA7 Ring-Weaver`, Tell and Strike (lines 389 and 391)',
  'A warned ring 1.20 L in radius closes for 1.15 s; the hands snap shut and the ring hurts once',
  'per minute', 'yes `Rising chime ending in a snap.`',
  'A ring of small glass chimes rising quickly in pitch for one second, ended by one sharp snap like two hands clapped shut. Bright, cold and close. No melody, no voice, no music.',
  1.3, 2, 'must', [79], '', 'One body; the only Raise that hurts, so its sound is set apart from the call (line 378: `each distinct from a damaging ritual chime`). The body is `PROPOSAL, to be drawn`.')
# ---- War Banner: Rally
R('rally_horn', 'Rally, wind-up: a war horn', BEH + ', `#### Rally, War Banner`, Tell (line 415); ' + ROS + ', entry 6',
  'A broken warm outline unfolds from the bearer\'s feet for 0.70 s; no danger mark',
  'per minute', 'yes `Sound: drawn breath, low horn or chant.`',
  'A deep breath drawn in, then one low, long note blown on a bone war horn, rough at its start and steady after. Outdoors, at a middle distance, ends cleanly. No melody, no music.',
  0.9, 2, 'must', [6], '', 'One body. Line 38: `None reuses the distinctive boss arrival horn`, so this horn must stay lower and shorter than that one. `cooldown_s` 5.00 s, one cast at a time.')
R('rally_chant', 'Rally, wind-up: a low chant', BEH + ', `#### Rally, War Banner`, Tell (line 415); ' + ROS + ', entries 31 and 69',
  'A broken warm outline unfolds from the bearer\'s feet for 0.70 s while a lantern or a standard is raised',
  'per minute', 'yes `Sound: drawn breath, low horn or chant.`',
  'A deep breath drawn in, then one low chanted note from a rough voice with no words, steady and droning. Close and dry, ends cleanly. No melody, no music.',
  0.9, 2, 'must', [31,69], '', 'Family: two War Banners with no horn. A wordless voice; see NOTES.md, spoken text.')
R('rally_chime', 'Rally, wind-up: a struck chime of stone or bronze', BEH + ', `#### Rally, War Banner`, Tell (line 415); ' + ROS + ', entries 56 and 93',
  'A broken outline unfolds from the bearer\'s feet for 0.70 s as a rune stone is struck or bronze rings align',
  'per minute', 'yes `Sound: drawn breath, low horn or chant.` and, in the roster for entry 56, `rings out a resonant mountain chime`',
  'A deep breath drawn in, then one low resonant chime struck on stone or bronze, a single full note that hums and fades. Cold and clear, ends cleanly. No melody, no music.',
  0.9, 2, 'must', [56,93], '', 'Family: two War Banners that ring. For entry 93 the chime is a PROPOSAL from its bronze rings; that body is `PROPOSAL, to be drawn`.')
R('rally_pipes', 'Rally, wind-up: bone pipes', BEH + ', `#### Rally, War Banner`, Tell (line 415); ' + ROS + ', entry 80',
  'A broken outline unfolds from the bearer\'s feet for 0.70 s as the piper lifts its chin',
  'per minute', 'yes `Sound: drawn breath, low horn or chant.` and, in the roster for entry 80, `blow a shrill trill across the bone pipes`',
  'A quick breath, then a shrill trill blown across a set of small bone pipes: high, reedy and fluttering, cut off sharply. Close and dry. No melody, no music.',
  0.9, 2, 'must', [80], '', 'One body. The land asks the rider to `silence Gloom Pipers early` (' + ROS + ' line 710), so the pipes must be easy to pick out. The body is `PROPOSAL, to be drawn`.')
R('rally_takes', 'Rally, strike: the boon takes hold on the pack', BEH + ', `#### Rally, War Banner`, Strike (line 417)',
  'Over 0.18 s up to four nearby regulars are linked; they speed up and their next strike is stronger',
  'per minute', 'no',
  'A boon passes to several bodies at once: a soft, low whump of air with a faint ring of small metal links pulling tight. Short and warm, not a threat sound.' + NV,
  0.4, 1, 'should', [6,31,56,69,80,93], '', 'Family: all six War Banners.')
R('rally_break', 'A banner bearer falls and its links snap', BEH + ', `#### Rally, War Banner`, Recovery (line 418): `A Banner death snaps every link before its fall`',
  'Every link from the bearer to its pack breaks, then the bearer falls',
  'per minute', 'no',
  'Several taut cords part at once: a quick run of small dry snaps with a short falling sigh of air after them. Light and close.' + NV,
  0.5, 1, 'should', [6,31,56,69,80,93], '', 'Family: all six War Banners. Tells the rider the pack has lost its boon; the family fall plays after it.')
# ---- Flier: Dive
R('dive_wu', 'Dive, wind-up', BEH + ', `#### Dive, Flier`, Tell (line 441)',
  'A ring with two turning ticks lies on the floor for 0.95 s while the flier\'s shadow drifts to its centre',
  'per minute', 'yes `Sound: single rising wing hiss, claws click.`',
  'Wings fold for a stoop: a single hiss of air over wing edges rising in pitch for one second, then a small sharp click of claws. From overhead, thin and tense. No screech, no music.',
  0.95, 3, 'must', [8,20,32,45,57,70,81,94], 'E08', 'Family by how it attacks: all eight Fliers; the plan gives one sound for the card. `One dive through LA3, two from LA4`.')
R('dive_land', 'Dive, strike: the landing', BEH + ', `#### Dive, Flier`, Strike (line 443)',
  'The flier drops for 0.18 s and its feet touch inside a radius of 0.90 L, kicking one flat dust flash',
  'per minute', 'no',
  'A winged body hits the ground feet first: a short rush of air, a firm thump on dirt with a puff of dust, and one flap as it steadies. Close and dry.' + NV,
  0.5, 3, 'should', [8,20,32,45,57,70,81,94], 'E08', 'Family: all eight Fliers.')
# ---- Burrower: Erupt
R('erupt_wu', 'Erupt, wind-up', BEH + ', `#### Erupt, Burrower`, Tell (line 467)',
  'A strip with a bright fault runs along the ground for 0.95 s from the visible seam',
  'per minute', 'yes `Sound: stone grit, popping root.`',
  'The ground strains from below: stones grind and grit trickles, then roots pop one after another as a crack runs along the surface. Low, dry and building.' + NV,
  0.95, 2, 'must', [21,33,46,58], '', 'Family by how it attacks: all four Burrowers; the plan gives one sound for the card.')
R('erupt_break', 'Erupt, strike: the body breaks out', BEH + ', `#### Erupt, Burrower`, Strike (line 469)',
  'In 0.18 s the body breaks out upward and a low spout of soil follows the strip',
  'per minute', 'no',
  'Something bursts up through the ground: a hard break of packed earth, a spout of soil and stones thrown up and raining back down. Low and heavy, short tail.' + NV,
  0.6, 2, 'should', [21,33,46,58], '', 'Family: all four Burrowers.')
# ---- Plunderer: Back Kick
R('kick_wu', 'Back Kick, wind-up', BEH + ', `#### Back Kick, Plunderer`, Tell (line 493)',
  'With the rider close behind, the runner loads a kick for 0.70 s; once in its life',
  'per run', 'yes `Sound: sack strap snap, short growl.`',
  'A leather sack strap is yanked tight with a sharp snap, then one short, low growl. Close, dry and quick. No words, no music.',
  0.7, 1, 'should', [10,22,34,82], '', WU + 'Family: all four Plunderers.')
R('kick_strike', 'Back Kick, strike', BEH + ', `#### Back Kick, Plunderer`, Strike (line 496)',
  'In 0.12 s the back foot or the bag sweeps the cone behind the runner',
  'per run', 'no',
  'A quick backward kick through the air: a short whoosh with a jolt of coins in a sack. Close and dry. No impact, no voice, no music.',
  0.3, 1, 'could', [10,22,34,82], '', 'Family: all four Plunderers.')
