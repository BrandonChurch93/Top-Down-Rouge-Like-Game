# Rows of the enemy sound sheet, part A: bodies by what they are made of, falls, movement.
# ASCII only. Members are roster entry numbers (ENEMIES-rosters.md, heading number).
BEH = 'ENEMIES-behaviours.md'
ROS = 'ENEMIES-rosters.md'
NV = ' No voice, no music.'

FAM = {
 'cloth': [1,4,5,6,10,12,19,24,31,34,36,38,40,44,48,49,52,56,60,64,68,72,73,79,80,82,83,84],
 'plate': [3,7,11,51,59,63,66,69,71,75],
 'beast': [9,14,20,22,23,27,35,45,50,54,74],
 'stone': [2,8,39,85,86,87,88,89,90,91,92,93,94,95,96],
 'wood':  [13,15,16,17,18,21,77],
 'wet':   [25,26,28,29,30,33],
 'shell': [32,37,41,42,46,47,57,81],
 'ember': [61,62,65,67,70],
 'ice':   [53,55,58],
 'air':   [43,76,78],
}
FAM_NAME = {
 'cloth': 'leather, cloth and light iron',
 'plate': 'plate and heavy iron',
 'beast': 'fur, feather and hide',
 'stone': 'stone, marble and bronze',
 'wood':  'wood, bark, root and fungus',
 'wet':   'wet and soft matter',
 'shell': 'shell, chitin and scale',
 'ember': 'ash, ember and cooled lava',
 'ice':   'ice and frost',
 'air':   'cloth, sand and light with no weight',
}
STRUCK = {
 'cloth': 'A blow lands on a body in padded cloth and leather: a dull, dry thump with a small rattle of buckles and loose iron. Low-mid pitch, close and dry, stops at once.' + NV,
 'plate': 'A blow lands on thick iron plate: a hard clank with a short low ring, damped quickly as if by padding under the plate. Mid pitch, dry and close.' + NV,
 'beast': 'A blow lands on a thick-furred animal: a dense, muffled thud with one short sharp yelp or squawk on top. Mid pitch, close and dry, stops at once. No human voice, no music.',
 'stone': 'A blow lands on solid stone or cast bronze: a hard, short knock with a chip of grit flying off and a faint low metal hum under it. Dry and close, no long ring.' + NV,
 'wood':  'A blow lands on living wood: a woody knock with a dry splintering creak. Mid-low pitch, close and dry, stops at once.' + NV,
 'wet':   'A blow lands on a soft waterlogged body: a low wet slap with a short squelch after it. Dull and close, no ring.' + NV,
 'shell': 'A blow lands on a hard insect shell: a sharp hollow crack like a thick nutshell, with a dry click of leg joints. Bright, close, very short.' + NV,
 'ember': 'A blow lands on a crust of ash and cooled lava: a brittle crunch with a short spit of sparks and a puff of ash. Dry, close, stops at once.' + NV,
 'ice':   'A blow lands on thick ice bound with iron: a hard glassy knock, a quick crackle running through the ice and a faint iron tick. Bright, cold, very short.' + NV,
 'air':   'A blow passes through a body with no weight: a soft flap of cloth, a hiss of fine sand and a faint glassy shiver. Light, airy, very short.' + NV,
}
FALLS = {
 'cloth': 'A man-sized body in leather and cloth drops onto packed earth: a soft heavy thump, a slide of leather, one small clatter of a dropped iron tool and a short low breath out. Dry and close, over in under a second. No words, no music.',
 'plate': 'A heavy body in iron plate goes down on stone: a deep crash of plates, a second smaller clatter as helm and shield settle, then a low ring that dies fast. Weighty, dry and close.' + NV,
 'beast': 'An animal the size of a wolf drops on earth: one short falling whine through the nose, a soft heavy thump and a scuff of fur or feathers on dirt. Close and dry, over in under a second. No human voice, no music.',
 'stone': 'A figure of stone and bronze breaks apart and falls: a deep crack, blocks tumbling onto a hard floor, one hollow bronze clang among them and grit pattering to rest. Heavy and dry, short tail.' + NV,
 'wood':  'A body of bark, root and dry stalk gives way: a sharp branch crack, a creaking fall and a rustle of twigs and dry leaves settling on a forest floor. Close and dry, under a second.' + NV,
 'wet':   'A soft wet body sinks down into mud: a heavy slop, a bubbling sag and a last small gurgle of air through water. Low and close, over in under a second.' + NV,
 'shell': 'A large hard-shelled creature collapses: the shell caves with a hollow crunch, jointed legs rattle and fold, and a thin dry hiss of air trails off. Close and dry, under a second.' + NV,
 'ember': 'A body of ash and glowing rock crumbles: a brittle collapse of cinders, a soft whoosh of a flame going out and a hiss of settling ash. Dry and close, short tail.' + NV,
 'ice':   'A body of ice breaks up: one sharp crack, then a spill of ice pieces skittering over frozen ground with a few glassy chimes among them. Bright and dry, under a second.' + NV,
 'air':   'A weightless body comes apart: a breath of wind lets go, cloth flutters down, fine sand pours to the ground and a small glass-like chime fades out. Light and airy, under a second.' + NV,
}
OLD_FALL = {'cloth': 'E03; E18; E27', 'plate': 'E12; E15', 'beast': 'E09', }
BIG = ('cloth', 'plate', 'beast', 'stone')

ROWS = []
def R(**k):
    ROWS.append(k)

FAMREF = ROS + ', the numbered entries named in members (lines `Land` and `Look`); ' + BEH + ', `### Falls and elemental finish` (line 57)'
for f in ['cloth','plate','beast','stone','wood','wet','shell','ember','ice','air']:
    R(tag='struck_'+f, group='E', event='A body of ' + FAM_NAME[f] + ' is struck',
      ref=ROS + ', the numbered entries named in members (lines `Land` and `Look`); ' + BEH + ', `## The animation set` (line 628, recoil and stagger); ENEMIES-animation.md, `## 7. At impact`',
      when='A weapon of the knight lands on the body; the body flashes for 0.05 s and recoils',
      often='many per second', says='no',
      like=STRUCK[f], length='0.25', loop='one-shot', variants=3 if f in BIG else 2, tier='should',
      members=FAM[f], old='',
      note='Family by what the body is made of (lead decision 3). PROPOSAL: a short layer under the weapon landing sound of the weapon reader; the writer may fold the two. The named elites in members are listed for their body alone.')
    R(tag='falls_'+f, group='E', event='A body of ' + FAM_NAME[f] + ' falls',
      ref=FAMREF,
      when='Health reaches zero; the body twists away from the blow, folds and drops whole (the plain finish, element Steel)',
      often='many per second', says='no',
      like=FALLS[f], length='0.8', loop='one-shot', variants=3, tier='must',
      members=FAM[f], old=OLD_FALL.get(f, ''),
      note='Family by what the body is made of. The most frequent enemy sound of a run, so 3 takes. Split children and raised bodies use the family of their parent land. The named elites in members are listed for their body alone; the sound of an elite defeat is the elite reader\'s.')

FIN = BEH + ', `### Falls and elemental finish`, table row %s (line %d)'
def fin(tag, el, line, when, like, tier='should', variants=3):
    R(tag=tag, group='E', event='Finish of a fall: ' + el, ref=FIN % (el, line), when=when,
      often='many per second', says='no', like=like, length='0.6', loop='one-shot', variants=variants, tier=tier,
      members=None, old='',
      note='Plays over the family fall when the last hit carried this element (`Use the killing hit\'s element`). One sound for every body. PROPOSAL: the code limits how many play at once.')
fin('fin_steel', 'Steel', 63, 'A thin silver cut of light and a small fan of sparks at the fall',
    'A fine steel edge rings once: a short, bright ring with a small spit of sparks, fading fast. Thin, high and dry.' + NV, tier='could', variants=2)
fin('fin_fire', 'Fire', 64, 'The shape blackens from the point of impact and collapses to ash under short climbing flames',
    'A short burst of climbing flame: a quick whoomph, a crackle of fire catching and a soft settling of ash, ending in a faint ember hiss. Warm, mid pitch.' + NV)
fin('fin_frost', 'Frost', 65, 'The shape freezes, then its shell cracks into small ice glints',
    'Ice forms and breaks: a fast rising creak of freezing, one sharp crack, then small bright pieces tinkling to the ground. Cold, bright and dry.' + NV)
fin('fin_storm', 'Storm', 66, 'The body locks upright for a beat, one crooked arc outlines it, then it buckles in blue-white forks',
    'One crooked arc of lightning snaps around a standing shape: a sharp electric crack, a short buzz and a scatter of small sparks spitting out. Bright and dry, no rolling thunder.' + NV)
fin('fin_holy', 'Holy', 67, 'Light cracks open on the shape, a narrow shaft lifts the colour out and it becomes rising gold sparks',
    'A narrow shaft of light lifts upward: one clear, soft rising tone like a struck glass bowl, with a fine sparkle of dust rising and fading. Bright and gentle, natural not electronic.' + NV)
fin('fin_blight', 'Blight', 68, 'The shape folds inward and low, hollow bubbles pop and it sinks into wisps',
    'A shape folds low and sinks: a few hollow bubbles pop in thick mud, then a soft sagging hiss and a breath of marsh gas drifting off. Low, dull and close.' + NV)
R(tag='arena_clear', group='E', event='The field is cleared: every regular falls at once',
  ref=BEH + ', `### Falls and elemental finish` (line 59): `Arena clears use the Steel dust finish`',
  when='An arena clear removes all regulars in one beat, each with the dust finish',
  often='per run', says='no',
  like='A whole crowd goes down in dust at once: a wide low rush like a gust through a yard, with many small thumps and clatters inside it rolling from near to far, then quiet. One broad sound, not many separate ones.' + NV,
  length='1.8', loop='one-shot', variants=1, tier='should', members=None, old='',
  note='PROPOSAL: one massed sound in place of up to 200 fall sounds. When the clear happens (boss warning) is in ENEMIES-bosses.md, not my file.')

# Movement
R(tag='crowd_bed', group='E', event='The horde on the move, heard as one mass',
  ref=BEH + ', `### Swarmer` (line 76) and `### Ground, feet and screen` (line 29); ENEMIES-animation.md, `## 9. A crowd of two hundred`',
  when='Regulars walk in from the screen edge and close on the rider; up to about 200 bodies at once',
  often='constant', says='no',
  like='Many feet shuffling and tramping on packed earth, heard as one restless mass at a middle distance, with small rattles of gear and no single step standing out. Low and steady, made to loop. No voices, no music.',
  length='6', loop='loop', variants=1, tier='should', members=None, old='E01',
  note='PROPOSAL: one bed for all walking regulars; its loudness follows the number of bodies on screen. No sound for a single arrival: bodies enter off screen. The floor of each land is the land reader\'s.')
R(tag='heavy_step', group='E', event='Step of a heavy shield body',
  ref=BEH + ', `### Heavy Shieldbearer` (line 163): `Heavy, Slow`; `## The animation set` (line 632)',
  when='A body 1.4 times the common size walks at Slow speed toward the rider',
  often='per second', says='no',
  like='One slow, heavy footfall of a very large armoured body on packed ground: a deep thud with a short creak of weight and a little grit. Low, close and short.' + NV,
  length='0.5', loop='one-shot', variants=3, tier='could', members=[3,15,27,39,51,63,75,87], old='',
  note='Family by how it moves: the eight Heavy Shieldbearers. Lets the rider hear the slow blocker inside a crowd.')
R(tag='wings_flap', group='E', event='Wings of a circling flier, feather or membrane',
  ref=BEH + ', `### Flier` (line 436): circles the rider at `flier_orbit_L` 3.00 L; ENEMIES-animation.md, `## 3. Layers by body class`, row Flier',
  when='The flier circles the rider above the ground with its shadow on the floor',
  often='constant', says='no',
  like='Large wings beating slowly overhead, leathery or feathered, each beat a soft whump of air with a faint creak. Mid-low and airy, made to loop. No screech, no music.',
  length='3', loop='loop', variants=1, tier='should', members=[8,20,45,57,70,94], old='E07',
  note='Family by how it moves: six fliers with beating wings. One loop however many are in the air.')
R(tag='wings_insect', group='E', event='Wings of a circling flier, insect',
  ref=BEH + ', `### Flier` (line 436); ' + ROS + ', entries 32 and 81',
  when='The flier circles the rider above the ground with its shadow on the floor',
  often='constant', says='no',
  like='The wings of an insect as big as a hound: a low, uneven drone that wavers as it circles, with a dry papery flutter on top. Made to loop.' + NV,
  length='3', loop='loop', variants=1, tier='should', members=[32,81], old='E07',
  note='Family by how it moves: the two insect fliers. Apart from the beating wings because a drone and a flap are different sources.')
R(tag='burrow_dig', group='E', event='A burrower digs under',
  ref=BEH + ', `### Burrower` (line 462): `it starts a 0.24 s dig`',
  when='The burrower digs for 0.24 s and goes under the ground; `burrower_dig_cooldown_s` 4.30 s',
  often='per minute', says='no',
  like='Claws tear quickly into loose ground: a fast scrabble of soil and small stones, then a muffled thump as the earth closes over. Dry, close and short.' + NV,
  length='0.4', loop='one-shot', variants=2, tier='should', members=[21,33,46,58], old='',
  note='Family by how it attacks: the four Burrowers. The ground differs by land (roots, mud, sand, ice); see question 5 in NOTES.md.')
R(tag='burrow_travel', group='E', event='A burrower travels under the ground',
  ref=BEH + ', `### Burrower` (line 462): `a visible dirt ripple, cracked ice or moving roots lead to the emergence point`; `burrower_soil_travel_s` at most 1.20 s',
  when='For up to 1.20 s a ripple in the ground runs toward the point where it will come up',
  often='per minute', says='no',
  like='Something large moves under the ground: a low muffled rumble with soil shifting and small stones ticking, passing from one side to the other. Made to loop.' + NV,
  length='1.2', loop='loop', variants=1, tier='should', members=[21,33,46,58], old='',
  note='Family: the four Burrowers. Stops when the Erupt warning starts.')
R(tag='plunder_run', group='E', event='A plunderer runs with its loot',
  ref=BEH + ', `### Plunderer` (line 488): `A wavering gold glint comes from the sack or relic`',
  when='From its first visible entry until it falls or escapes; one live at a time in a level',
  often='per run', says='no',
  like='A sack of coins and small metal goods bouncing on the back of a runner: a bright, uneven jingle with a soft thud of the sack on each stride. Light and close, made to loop.' + NV,
  length='2', loop='loop', variants=1, tier='should', members=[10,22,34,82], old='',
  note='Family by what it does: the four Plunderers. PROPOSAL: the jingle tells the rider a gold chase is on; the glint stays the picture. The gold pile and gem it drops are pickups (rider reader).')
R(tag='plunder_escape', group='E', event='A plunderer gets away',
  ref=BEH + ', `### Plunderer` (line 488): `Show the departure through the threshold if the gate is visible`; `Escape pays nothing`',
  when='The plunderer crosses an escape gate or leaves the camera after `gold_runner_escape_s`',
  often='per run', says='no',
  like='A bright jingle of coins hurries away and fades to nothing in about a second, ending on one last faint clink. Light, dry.' + NV,
  length='1.0', loop='one-shot', variants=1, tier='could', members=[10,22,34,82], old='',
  note='Family: the four Plunderers.')
