# Verdicts for the nine cards of LA2 Blackwood Weald.
# Written by /root/la1_la2_boss_sound_checker, Dec 2, 2026.
# Same entry form as slots_data_la1.py.
# Card lines are lines of boss-cards/LA2-blackwood-weald.md; KB = ENEMIES-bosses.md;
# BEH = ENEMIES-behaviours.md.

F = 'boss-cards/LA2-blackwood-weald.md'
D = 'STATED KB line 231 `after the 0.12 s hitstop the four keys take 0.25 s each of the 1.0 s fall and fade`: the events of the death must fall inside 1.0 s, with a tail to about 1.3 s at most; the sheet has '
GS = 'PROPOSAL: no new sound; the tell take of the regular parent enemy for the same attack, pitched lower in code.'
GT = ' Every attack needs a sound in its warning (reader NOTES.md line 27).'

ROWS = []

def own(card, key, line, verdict, reason, when='', sl='', ln=''):
    ROWS.append(('own', card, key, line, verdict, when, sl, ln, reason))

def fam(card, famkey, member, line, verdict, reason, when='', sl='', ln=''):
    ROWS.append(('fam', card, famkey + '|' + member, line, verdict, when, sl, ln,
                 'member `' + member + '` (' + card + '): ' + reason))

def gap(card, tag, line, when, sl, ln, reason):
    ROWS.append(('gap', card, tag, line, 'gap', when, sl, ln, reason))

# ---------------------------------------------------------------- Hollow Sentinel
C = 'Hollow Sentinel (LA2)'
own(C, 'root tear', '16, 26, 29; KB 260', 'ok',
    'STATED card line 26, B1 tell pose 3 `heels pull loose, claws taper aft`; line 16 `The rear foot pulls out branch by branch`; line 29 (B4) `rear root tears up`. It stands where the kit has the boot rasp (KB line 260). 1.0 s fits the 1.1 s tell.')
own(C, 'claw rake', '26, 29; KB 260', 'ok',
    'STATED card line 26, B1 tell pose 2 `near fingers comb back`; line 29, first tell of B4, `claws rake inward`. It also fits the B1 recovery `fingertips rake for purchase`: PROPOSAL the same take there, no new sound.')
own(C, 'twin timber hit', '27; KB 272', 'reword',
    'STATED card line 27 Impact `both root fists hit together, crown gives`; KB line 272 `the whole ring hurts at once`. One beat. The sheet has two timbers and a `doubled` boom, which reads as two blows; the source is the two living root hands (line 15 `No separate weapon`).',
    sl='Two huge living root fists hit soft forest ground at the same instant, one deep woody boom with a creak of green wood and soil thrown up, short earthy tail. One blow only. No voice, no music.')
fam(C, 'ground_rumble', 'ground rumble', '28; KB 280', 'move+length',
    'STATED KB line 280, the B3 Tell line: `Sound: a low rumble that rises in pitch`; card line 28 tell pose 4 `fingertips hold just above loam`. The rumble is the warning before the claws go in. The sheet has it on the travelling band, 1.4 s, fading. The same finding as for `ogre_quake_rumble`. The strike then has no row: see the gap row.',
    when='tell of B3 Underroot Pulse (1.0 s): the fingertips are held just above the loam; the rumble rises until both claws bore in',
    sl='A low rumble under the ground that swells and rises in pitch for its whole length, loose soil trembling, cut short at its top. No impact, no voice, no music.',
    ln='1.0')
own(C, 'hedge creak', '26, 32', 'move',
    'STATED card line 26, B1 recovery: `Wall Stun: grips hedge, crown rebounds, claws slide down`, and Mark `capped by the first solid hedge`. The hedge is the ring wall of this land, and on this card it is touched only when a rush ends in it. The Crossed Graft runs over the floor (line 32 `creeping over the floor`) and has no hedge. The description (`bends under a heavy body`) already fits the wall. No other row has this body hitting the wall (family wall_crack has no LA2 member). PROPOSAL of the slot; the two creaks of the graft are a gap row.',
    when='B1 Uproot Rush (and either run of B4) ends in the hedge wall: Wall Stun, the body drives into the hedge, grips it and rebounds')
own(C, 'heart hush', '17, 20, 34; KB 142', 'reword',
    'STATED card line 34 `The crossed roots pull against one another, splay both arms and tug open the ember cavity. Hold that split for sentinel.graft.open_s = 1.8 s`; line 20 Opening pose `heart light throbs through the gap`; line 17 `the ember pushes light through the split`. The heart is an ember in an open cavity. The sheet has a trunk that `goes quiet`, with no ember. 1.5 s fits 1.8 s. PROPOSAL: the same take in the plain opening (2.0 s, KB line 142), where line 20 shows the same heart.',
    sl='A hollow trunk is pulled open and the ember inside it is bared, a soft indrawn hush of air over a low glowing coal, a faint dry crackle, sinking and settling to a slow breath. Low, close, no flame roar. No words, no music.')
own(C, 'death (added row)', '22; KB 231', 'length+reword',
    D + '2.0 s. Card line 22: `crown drops, roots loosen, fingers curl, chest dims, dry leaf dust folds in ... No pool or broken parts`. The sheet has a trunk that splits with a long crack and topples; the card breaks nothing and nothing topples.',
    sl='A great tree-bodied thing goes slack where it stands, the crown sagging with one low creak, roots letting go of soil, a soft ember hiss fading out, dry leaves sifting down. No crack, no fall, no voice, no music.',
    ln='1.0')
gap(C, 'B1 run', '26, 29; KB 262', 'release and travel of B1 Uproot Rush and of each run of B4: the run along the lane, at most 1.0 s',
    'A huge tree-bodied thing runs flat out over forest soil, fast heavy rooted footfalls, bark plates knocking, claws dragging furrows in loam, passing, ending as the roots dig in. No voice, no music.', '1.0',
    'STATED card line 26 Strike `travel: shoulder plates rock, trailing claws furrow`, Recovery `leading roots brake`; KB line 262 `8 L/s, so the full 8 L lane takes 1.0 s`. The first attack of every loop; no row, own or family, has its run. PROPOSAL.')
gap(C, 'B3 strike', '28; KB 282', 'strike of B3 Underroot Pulse: both claws bore into the soil and the band travels outward for 1.0 s',
    'Two great root hands drive into soft ground, a deep dull thump, then earth heaving outward in a low rolling rumble with roots creaking under it, fading into settling soil. No voice, no music.', '1.0',
    'STATED card line 28 Strike `both claws bore into soil and sockets jolt; travel: outward ground band buckles`; KB line 282 `Strike, 1.0 s`. With the family rumble moved to the tell, where the kit has it, the strike and the band have no sound. PROPOSAL.')
gap(C, 'graft creaks', '32', 'tell of the signature Crossed Graft (1.4 s, once a loop after B3 recovery): a root shoot creeps over the floor from each hand',
    'Two roots creep over a forest floor at once, two different slow creaks, one low and woody, one thin and higher, moss and soil parting, both rising until they stop together. No voice, no music.', '1.4',
    'STATED card line 32 `Hear two different creaks during sentinel.graft.tell_s = 1.4 s`. The card asks for this sound in plain words and no row has it: `hedge creak` is one creak of a hedge, 1.0 s. The two creaks tell the two shoots apart, so they must differ in pitch.')
gap(C, 'graft snap', '34', 'end of the Crossed Graft opening (after the 1.8 s hold): the crossed roots give and both hands come free',
    'Two taut roots part at once, one short dry woody snap with a small springy recoil. No voice, no music.', '0.3',
    'STATED card line 34 Keys `fingers tremble against the crossing, then both hands free with a snap`. It tells the rider the opening has ended. No row has it. PROPOSAL.')

# ---------------------------------------------------------------- Briar Huntmistress
C = 'Briar Huntmistress (LA2)'
own(C, 'vine pull', '53, 59; KB 315', 'ok',
    "STATED card line 53, M1 tell `vine draws to cheek, feet split; bow limbs bend`; line 59 `Sound: string creak over M1's full 0.9 s tell`. 0.9 s is the tell.")
fam(C, 'bow_release', 'thorns hiss', '53; KB 317', 'ok',
    'STATED card line 53 Strike `draw hand opens and hood snaps back; travel: five red brambles streak out`; KB line 317 `Strike, 0.3 s: the five bolts fly together`. The row names only M1: the single thorn of M2 is a gap row.')
fam(C, 'caltrop', 'burr clatter', '55; KB 338', 'ok',
    'STATED card line 55 Impact `burr nails hit their disks`. The clatter is the landing, as the family row has it. The warning before it has no row: see the gap row.')
own(C, 'stretched stake', '59', 'reword',
    "STATED card line 59 `At lock a pale sprout breaks the floor at each end and the rising stakes pull a visible thin vine between them ... Sound: string creak over M1's full 0.9 s tell`. The stakes grow up out of the floor; nothing is driven in, so the `dull knock into soil` of the sheet is not on the card. It sounds over the same 0.9 s as `vine pull`, so it must sit apart from it in pitch. 1.0 s fits.",
    sl='Two woody shoots push up out of forest soil and grow tall, soil cracking softly, then a thin vine drawn tight between them, a high tight fibre creak that rises and holds. Thin, bright, a little apart. No knock, no voice, no music.')
own(C, 'taut vine snap', '61', 'ok',
    'STATED card line 61 `If that shot intersects the vine, its recoil yanks the upper bow limb down; she drops a knee`. The snap is the M2 shot cutting the tether, the start of the 1.4 s opening.')
own(C, 'double-limb clap', '56, 63; KB 351', 'move+reword',
    'STATED card line 56, M4: Impact `wrist unfurls both strings and ten darts release`, Recovery key 1 `branch tips slap together and eyes blink`; KB line 351 `Strike, 0.4 s: ten bolts fly together`. The sheet names no part of M4. The clap is the first recovery key, just after the release; in the description the clap comes first.',
    when='Dread form, strike of M4 Living Bow Wall into its first recovery key: both strings let go, ten darts leave, then the tips of the two limb sets slap together',
    sl='Two vine bowstrings let go together, a doubled low thrum with a thick hiss of many thorns leaving, then the tips of two green wooden bow limbs slap together, one doubled woody clap. Dry, short. No voice, no music.')
own(C, 'death (added row)', '49; KB 231', 'length',
    D + '2.0 s. The description fits card line 49 (`bow unbends, hand drops, hood falls across eyes, body folds, cut leaves shiver`).',
    ln='1.0')
gap(C, 'M2 tell', '54; KB 326', 'tell of M2 Drawn Thorn Burst, once before each of the three lines',
    'One thorn is set on a vine bowstring, a small dry tick of wood on fibre, then a short tight creak of the draw. Close and dry. No voice, no music.', '0.4',
    'STATED KB line 326, the M2 Tell line: `Sound: one click of the crank before each line`; card line 54 `thumb slides a thorn to string; elbow winds behind hood`. No row has it. PROPOSAL: an own short take, or the first part of `vine pull` cut in code.')
gap(C, 'M2 release', '54; KB 328', 'strike of M2 Drawn Thorn Burst: each of the three thorns leaves alone, 0.25 s each',
    'PROPOSAL: no new sound; the family take of bow_release played lighter, one shaft.', '0.3',
    'STATED card line 54 `3 impacts: near wrist releases, ribs pop back, eye follows first shaft`; KB line 328 `each bolt 0.25 s, one at a time`. The family row names only M1. One of these three shots is also the one that cuts the tether.')
gap(C, 'M3 tell', '55; KB 336', 'tell of M3 Burr Leap: she takes burrs from behind her leaf belt and fans them',
    'A handful of dry hooked burrs gathered and fanned in one hand, a light dry rustle and prickly rattle, then a short hiss of breath. No words, no music.', '0.6',
    'STATED KB line 336, the M3 Tell line: `Sound: a rattle of iron caltrops in a bag, then a hiss of breath`; card line 55 tell `loose hand dips behind leaf belt ... she fans burrs`. The family row caltrop is the landing; the warning has no row. PROPOSAL.')
gap(C, 'M4 tell', '56; KB 349', 'Dread form, tell of M4 Living Bow Wall (1.2 s)',
    'PROPOSAL: no new sound; the take of `vine pull` played twice, the second pitched lower, as the two vines are pulled apart.', '1.2',
    'STATED card line 56 tell `two vines pull apart ... both limbs quiver under load`; KB line 349 `Sound: the crank wound twice, ten clicks, a deep creak`, tell 1.2 s. The only M4 row is the clap.')

# ---------------------------------------------------------------- Rotcap Sporemother
C = 'Rotcap Sporemother (LA2)'
own(C, 'bulb hiss', '71, 80, 86; KB 375', 'ok',
    'STATED KB line 375, the Bo1 Tell line (1.0 s): `Sound: a fuse hiss, a grunt per throw, the whistle of each falling keg`; card line 71 `bulbs with a breath seam`, line 86 `The bulb mouth peels`. 1.0 s is the tell.')
own(C, 'soft throw', '80; KB 375', 'ok',
    'STATED card line 80, Bo1 tell pose 4 `wrist lets go and tracks the bulb shadow through the last fill`. One for each of the three throws.')
own(C, 'puffball thump', '81, 88; KB 386', 'move',
    'STATED card line 81, Bo2 Puffball Bowl, tell `fingers roll ball out; knees and hand lower to seat it`; KB line 386, the Bo2 Tell line: `Sound: a keg tipped on its side`. The card calls the Bo1 missiles `bulb` (line 80) and the Bo2 missile `ball` (lines 81, 88). In Bo1 the landing is the burst (`first bulb splits`), which is `cap pop`; the sheet has both rows on the same instant. The description (`no crack`) fits a ball set down. PROPOSAL of the slot.',
    when='tell of Bo2 Puffball Bowl: the ball is rolled out of the sack and seated on the ground before it is pitched')
own(C, 'cap pop', '80, 81, 82; KB 377', 'ok',
    'STATED card line 80 `first bulb splits ... second bulb ruptures ... last bulb bursts`; KB line 377 `each keg lands at the end of its fill and bursts`. The row names only Bo1: the pop at the end of Bo2 and the four of Bo3 are gap rows.')
own(C, 'cloud sigh', '86, 87', 'move+reword+length',
    'STATED card line 86 `Hear a two-note sigh at blast`: it sounds once, when the last Bo1 bulb bursts in the ring with the second striped rim. It tells the rider that this burst leaves a cloud. The sheet has a 3.0 s bed `made to loop` with no two notes; 3.0 s is the life of the cloud (line 87), not of the sigh. The card names no sound for the hanging cloud. The length of the sigh is UNKNOWN on the card; 1.0 s is a PROPOSAL.',
    when='strike of the last Bo1 Spore Lob, only when its ring carries the second striped rim of Backdraft Bloom: at the blast, laid over `cap pop`',
    sl='A soft cloud of fine dust is let out in two breaths, a two-note sigh, the first note higher, the second lower and longer, airy and hollow, fading into a faint hiss. Not a loop. No words, no music.',
    ln='1.0')
own(C, 'sack deflate', '74, 81, 88', 'move+reword',
    'STATED card line 88 `pops her sack seam at the existing end blast; she sits, opens empty hands and squints, breathing through sporemother.backdraft_open_s = 1.8 s`; line 81 `Use signature sack-burst opening only on success`. The sack lets go once, when the rider earns the signature. In the plain opening the sack is already slack (line 74 `sits over the slack sack`). 1.5 s fits 1.8 s. The seam pop leads it.',
    when='Backdraft Bloom earned: the rolling ball takes up the cloud and her sack seam pops at the end blast of Bo2; start of the 1.8 s opening',
    sl='A seam pops on a large fungus sack, one small soft pop, then a long sagging wheeze of air through wet skin, sinking in pitch to nothing. No words, no music.')
own(C, 'death (added row)', '76; KB 231', 'length+reword',
    D + '2.0 s. Card line 76: `straps let go, cap folds, knees sink, shelf overlaps flatten, violet spore dust lifts`. The sheet has the body burst; the card has no burst.',
    sl='A large soft fungus body folds down on itself, straps slipping loose, a slow damp fleshy settling of flattening shelves, one last faint puff of dust. No burst, no voice, no music.',
    ln='1.0')
gap(C, 'Bo2 roll', '81; KB 386, 388', 'travel of Bo2 Puffball Bowl: the ball wobbles down the lane',
    'PROPOSAL: no new sound; the Sporemother is added as a member of the family row roll_loop, played soft.', '2.0',
    'STATED card line 81 `travel: ball wobbles down lane as cap peers`; KB line 386 `the rumble of it rolling`. Family roll_loop has six members and none is of LA2 (2.0 s loop, the figure given here); the Spore Duchess of LA7 is in it with `puffball_roll`.')
gap(C, 'Bo2 pop', '81; KB 388', 'strike of Bo2 Puffball Bowl, second beat: the end ring pops',
    'PROPOSAL: no new sound; the take of `cap pop` is played here.', '0.7',
    'STATED card line 81 `Beat 2 impact: end ring pops`. The row `cap pop` names only Bo1, so this burst is wired to nothing. It is also the blast at which the signature is earned (line 88).')
gap(C, 'Bo3 tell', '82; KB 397, 398', 'tell of Bo3 Four-Cap Plot (2.0 s, the last 0.8 s the wind-up): four bulbs are planted around her',
    'Four soft bulbs set down one after another, four small damp pats, each starting its own thin hiss, the hisses stacking and rising together. No voice, no music.', '2.0',
    'STATED KB line 397, the Bo3 Tell line: `Sound: four fuses lit, one after another, and a rising hiss`; card line 82 `fingers plant rear bulbs as eyes check front`. The longest warning on the card has no row. PROPOSAL: an own take, or four plays of `bulb hiss` staggered in code.')
gap(C, 'Bo3 burst', '82; KB 399', 'strike of Bo3 Four-Cap Plot: four bulbs split on one beat around her',
    'Four fungus bulbs burst at the same instant on all sides, one wide hollow pop, thicker and lower than a single bulb, a broad puff of dust. No voice, no music.', '1.0',
    'STATED card line 82 Impact `four bulbs split on one beat`; KB line 399 `Strike, 0.15 s: all four burst together`. The last attack of every loop; no row has it. PROPOSAL: an own take, or four plays of `cap pop` stacked in code.')
gap(C, 'Bo4 tell', '83; KB 409, 410', 'Dread form, tell of Bo4 Bellows Sack (2.4 s): the gold bulb is set down and its seam peels at three rim ticks',
    'A very large taut fungus bulb is set down with a low wet slosh, then three separate short hisses a beat apart, each higher, the skin creaking as it swells. No voice, no music.', '2.4',
    'STATED KB line 409, the Bo4 Tell line: `Sound: three separate fuse hisses and a deep slosh of powder`; card line 83 `seam peels at first rim tick; she cranes back at second tick ... bulb swells at last tick`. No row of this card names Bo4. PROPOSAL.')
gap(C, 'Bo4 burst', '83; KB 411', 'Dread form, strike of Bo4 Bellows Sack: the gold bulb breaks outward',
    'One very large fungus bulb bursts, a deep hollow whump, far bigger than a small bulb, with a long rush of dust blown outward. No fire, no voice, no music.', '1.5',
    'STATED card line 83 Impact `bulb breaks outward; cap shuts low`; KB line 411 `Strike, 0.2 s: the barrel bursts. Heavy`. No row has it. PROPOSAL.')

# ---------------------------------------------------------------- Hollowmoon Owl
C = 'Hollowmoon Owl (LA2)'
own(C, 'disappearing wingbeats', '107; KB 432', 'ok',
    'STATED KB line 432, the S1 Tell line (1.2 s): `Sound: the wingbeats stop; a rising whistle of air`; card line 107 tell `body rises and shadow shrinks`. The beats that stop need a flight loop to stop: see the gap row.')
fam(C, 'dive_pass', 'air knife', '107; KB 432, 434', 'ok',
    'STATED card line 107 Strike `travel: face flattens between swept wings`; KB line 434 `it dives along the lane`. CONFLICT to settle: the kit puts `a rising whistle of air` on the Tell line (KB 432), and the last tell pose is `tips knife backward above the start`. PROPOSAL: start this take on the fourth tell pose so that it rises into the dive.')
own(C, 'riven log', '108; KB 444', 'ok',
    'STATED card line 108 Impact `shadow meets log and bark splits`; KB line 444 `Strike, 0.15 s: the block lands`. The log stays whole as a solid 2.0 L obstacle; only its bark splits.')
own(C, 'owl shriek', '109; KB 453, 455', 'ok',
    'STATED KB line 453, the S3 Tell line: `Sound: a cracked shriek that echoes`; card line 109 tell `beak parts ... beak yawns in a wide frame`. CONFLICT to settle: the pose table has the band at the strike (`beak snaps wide ... shriek band runs out`). The beak is open in the tell, so the slot holds. 1.2 s spans the 0.9 s tell and the start of the 0.6 s band.')
own(C, 'quill rattle', '113', 'ok',
    'STATED card line 113 `Hear a feather rattle for owl.feather.tell_s = 0.9 s`. 0.8 s fits.')
own(C, 'claws settling', '95, 101, 107, 109; KB 427', 'reword',
    'STATED card line 107, S1 recovery (the perch): `tail opens and claws spread ... claws hook in, wing tips fold unevenly`; line 109 `feet grip earth`; line 101 `tail fans on the floor`. The Owl lands on the floor of the ring. The bark is on its feet (line 95 `strapped dark-bark talon guards`), not under them. The sheet has talons settling on bark. The slot holds.',
    sl='A very large bird lands on forest soil, bark-shod talons knocking down one after another, dull woody taps, then claws hooking into earth with a short gritty crunch and a soft settling of feathers. No words, no music.')
own(C, 'Bare-Wing Volley, the quills fly (added row)', '114', 'ok',
    'STATED card line 114 `owl.feather.travel_s = 0.3 s. One hit beat ... as wings snap out and a travel key shows quills streaking down the lines`. A release on a 0.3 s beat; the 0.5 s take is not flagged.')
own(C, 'death (added row)', '103; KB 231', 'length+reword',
    D + '2.0 s. Card line 103: `claws release log harmlessly, tail fans, head and eyes drop, wings settle, loose feathers lift`. The sheet has a cry and a drop from the air; the card has neither. The largest thing let go is the log.',
    sl='A very large owl lets go of a heavy dead log, which thuds dully on moss, then the wide wings settle with a long soft rustle of feathers. No cry, no words, no music.',
    ln='1.0')
gap(C, 'flight loop', '96; KB 432', 'while the Owl flies at role pace, outside a dive',
    'Slow soft heavy wingbeats of a very large owl, muffled downy thumps of air with a faint feather hush, steady, made to loop. No voice, no music.', '2.0',
    'STATED card line 96 `flies at role pace. Wingtip stays wide for ordinary flight`; KB line 432 `the wingbeats stop`. The warning of S1 is a sound that stops, and no row has the sound that runs before it. PROPOSAL: a quiet loop; the family row dive_pass says each body keeps its own wing loop.')
gap(C, 'S2 tell', '108; KB 442', 'tell of S2 Deadfall Drop (1.0 s): the log is levelled, tipped and let go',
    'Great talons shift their grip on a heavy dead log, bark creaking and flaking, then the log is let go and turns end over end, a low falling whoosh cut off before it lands. No voice, no music.', '1.0',
    'STATED KB line 442, the S2 Tell line: `Sound: stone grinding in claws, then a falling whoosh`; card line 108 `one wrist tips log`, `travel: log rolls end over end`. No row has the warning; `riven log` is the landing. PROPOSAL: the fall can be the family take falling_whistle, which has no LA2 member.')
gap(C, 'S2 new log', '108; KB 425', 'the rest after S2 Deadfall Drop (1.2 s, every loop): it strips a new log free',
    'Great talons strip a dead log out of a thicket, branches cracking, bark tearing, a short heavy drag as it comes free. No voice, no music.', '1.0',
    'STATED card line 108 Recovery `3 in role rest: toes reach toward loose timber; eyes turn as talons strip it; wings cup its weight`; KB line 425 `1.2 s, in place of the usual 0.8 s rest`. No row has it. PROPOSAL.')
gap(C, 'S4', '110; KB 465', 'Dread form, S4 Four-Eye Cross Dive: two tells and two dives',
    'PROPOSAL: no new sound; `disappearing wingbeats` and the family take `air knife`, each played twice.', '1.2',
    'STATED KB line 465, the S4 Tell line: `Sound: as S1, twice`. No row of this card names S4, so nothing is wired to it.')

# ---------------------------------------------------------------- Wolfmother Thane
C = 'Wolfmother Thane (LA2)'
own(C, 'skull clack', '122, 140, 141', 'reword',
    'STATED card line 140 `Tap then bark; the first wolf shows its full Cut-in Charge lane, 0.9 s`, and `The successive cue starts only after the previous lane is clear`; line 141 `wolfmother.hunt.max_wolves = 2`. One tap opens the warning of one wolf. The sheet has two knocks in one take, which would count two wolves on the first cue. The plain form carries one skull (line 122). The slot holds.',
    sl='One wolf skull on a wooden staff is knocked once, a single hollow dry bone clack with a short woody ring. Close and sharp. One knock only. No voice, no music.')
own(C, 'hunting howl', '135; KB 500, 501', 'move',
    'STATED card line 135, W2 Counting Howl: tell `pelt spreads as throat fills; muzzle goes vertical`, Release `jaw extends and skull rattles`; KB line 500 `the body\'s keys and the cry carry the 0.9 s wind-up`, `Sound: a long, ragged war cry`. The howl is the whole warning of W2, an attack that draws nothing on the floor. The sheet has it on W1, whose release is a bark (line 134 `throat barks`), . The length holds: 1.6 s spans the 0.9 s wind-up and the gust that follows, as `warchief_war_cry` does in LA1.',
    when='tell of W2 Counting Howl: it starts with the 0.9 s wind-up and peaks as the gust of dead leaves is released')
own(C, 'ordered barks', '134, 140; KB 490', 'move+reword',
    'STATED card line 134, W1 Gather the Pack: tell `pelt fans as jaw opens`, Release `throat barks, skull swings, guard shoulders come through marks`; KB line 490, the W1 Tell line: `Sound: three short horn blasts`. The barks are her call for helpers, where the kit has three short blasts. The sheet has four barks on the signature, where the card has one bark for each wolf and at most two wolves (line 140 `Tap then bark`).',
    when='tell of W1 Gather the Pack (1.0 s), into the release as the helpers come through their marks. PROPOSAL: one bark of the same take, cut in code, after each `skull clack` of Broken Hunt Count',
    sl='A big wolf-headed throat gives three short barks like orders, clipped, harsh and even, dry and near, each one cut off clean. Three only. No words, no music.')
own(C, 'hook rasp', '136; KB 510', 'ok',
    'STATED KB line 510, the W3 Tell line: `Sound: a blade rasping out of a notch, a snarl`; card line 136 tell `hook folds across ribs ... blade rests under loose pelt`. 0.6 s sits inside the 0.9 s tell. The snarl has no row: PROPOSAL one bark of `ordered barks`, no new sound.')
own(C, 'muffled procession beats', '137; KB 522', 'move+length+reword',
    'STATED KB line 522, the W4 Tell line: `warlord.muster.tell_s = 1.2. Sound: a marching drum, six beats`. Six beats in 1.2 s is a brisk march, one beat each 0.2 s. The sheet has 1.8 s and the word `slow`, and names no part of W4.',
    when='Dread form, tell of W4 Old Hunt Procession (1.2 s): the pole rises two-handed and the spectral row forms along the wall',
    sl='Six muffled beats of a hide drum under cloth, even and brisk as a march step, each a dull soft thud, the last a little harder. Distant, with a short hollow air. No voice, no music.',
    ln='1.2')
own(C, 'death (added row)', '122, 130; KB 231', 'length+reword',
    D + '2.0 s. Card line 130: `muzzle drops, standard tilts, hands empty, knees fold, pelt drapes`. The sheet has `wolf skulls` and a last howl; the plain form carries one skull (line 122; three are the stronger form, line 144) and the card has no howl.',
    sl='A big fur-cloaked body lets go of a tall wooden standard, which tilts and falls with one bone skull knocking on the shaft, knees folding, a heavy pelt settling over it. A short breath out, no howl. No words, no music.',
    ln='1.0')
gap(C, 'W3 sweep', '136; KB 512', 'strike of W3 Hook Across the Moss (0.2 s): the hook rakes the cone',
    'PROPOSAL: no new sound; the Thane is added as a member of the family row swing_metal, whose own `when` cell already names a Warlord W3 sweep.', '0.5',
    'STATED card line 136 Impact `shoulder uncorks and hook rakes cone`; KB line 512 `Strike, 0.2 s: the blade sweeps across the cone. Heavy`. No row of this card has the blow.')

# ---------------------------------------------------------------- Reliquary Hart
C = 'Reliquary Hart (LA2)'
own(C, 'hoofbeats', '150, 154', 'ok',
    'STATED card line 150 `Run and Sprint with weighted nods`; line 154 Rest `keeps cantering`. A loop, as the sheet has it.')
own(C, 'dry pods', '161, 167; KB 557', 'move+reword',
    'STATED card line 161, R1 Scatter Briar Seeds, tell pose 2 `crown nods and shakes pods loose`, Impact `pods touch five marked disks`; KB line 557, the R1 Tell line (0.9 s): `Sound: a sack torn open, iron pattering`. The pods are the warning of every R1, not only of the signature (line 167 `Same 0.9 s kit tell`). The sheet has only pods on the ground; the shake on the antlers comes first. 0.8 s fits.',
    when='tell of R1 Scatter Briar Seeds (0.9 s), every loop; the same take when the R1 is a Bramble Cutoff link',
    sl='Dry seed pods hanging on antlers are shaken loose, a brittle papery rattle up high, then the pods dropping and pattering lightly on forest floor behind. No voice, no music.')
own(C, 'flint tick', '162; KB 568', 'reword',
    'STATED card line 162, R2 tell `one rear hoof scoops gravel, crown tilts; lifted hoof cups three stones`. The flints are stones gathered by a hoof, three of them for the three lines. The sheet has a flint ticked on bone, twice. The slot holds; 0.4 s sits inside the 0.9 s tell.',
    sl='A hoof scoops flint gravel, a short gritty scrape, then three small hard clicks of stone on hoof, the last with a faint spark tick. Close and dry. No voice, no music.')
own(C, 'antler strain', '163; KB 578', 'ok',
    'STATED card line 163, R3 tell `body rocks round chest, antlers cross tall ... chest strap taut and eyes fix lane`. 0.8 s fits the 0.9 s tell.')
own(C, 'shrine straps', '164, 171; KB 590', 'move',
    'STATED card line 164, R4 tell `front legs pivot as shrine strap pulls; crown tips out and golden shrine slews aft; neck and candles hold in a wide fork`; KB line 590 tell 0.9 s. The sheet names no part of R4. The description holds (line 171 `a gold and bone shrine with short candles`).',
    when='Dread form, tell of R4 Shrine Swing (0.9 s): the strap pulls and the shrine slews aft')
own(C, 'chest thump', '149, 152, 157, 171; KB 231', 'length+reword',
    D + '1.6 s. The slot is tenable: card line 157 Death `chest settles as loot`. The description is not: the plain form carries `a flat hammered-gold reliquary chest` that is `lashed squarely between the antlers` (line 152); bone belongs to the shrine of the stronger form (line 171), and the chest does not drop from the crown, it comes down with the body. UNKNOWN whether the author meant the death: the chest also `knocks` in the Flinch (line 156) and pulls the head low in the Opening (line 155). The lead can rule.',
    sl='A stag folds down onto forest floor and a flat hammered-gold chest lashed to its antlers settles with it, one dull heavy metal thump with a short rattle of coins inside, then a soft drift of moss. No voice, no music.',
    ln='1.0')
gap(C, 'dry snap', '167', 'Bramble Cutoff, last beat of the linked R1 tell: the husks unwrap and the inside end shows its pale arrow',
    'One dry husk snaps open, a single small sharp crack, papery and bright. No voice, no music.', '0.3',
    'STATED card line 167 `husks unwrap on the last beat. The inside end shows a pale arrow and a dry snap`. The card asks for this sound in plain words; it marks the side the rider must take. No row has it (the reader note on `dry pods` names it too).')
gap(C, 'hinge and lid', '169', 'Bramble Cutoff earned: the rider hits the exposed hinge and the lid swings open; start of the 1.5 s opening',
    'A small gold chest lid is knocked open on its hinge, one bright metal clank, a short hinge squeak and a rattle of coins inside. No voice, no music.', '0.6',
    'STATED card line 169 `hit the exposed hinge ... The lid swings open, the Hart kneels to slip the strap back`. The moment the rider wins the signature has no sound. PROPOSAL. No coins fall here (`No signature spill`, line 172).')
gap(C, 'R2 release', '162; KB 570', 'strike of R2 Flint-Kick Fan (0.25 s): the rear hoof flicks and three flints fly',
    'A hoof kicks back and three small stones fly, one sharp scuff and three thin whirring hisses fanning out. No voice, no music.', '0.4',
    'STATED card line 162 Impact `rear hoof flicks, antlers bow; travel: three flints spin through locked lines`; KB line 570 `Strike, 0.25 s`. No row has it; family thrown_small_blade has no LA2 member. PROPOSAL.')
gap(C, 'R4 swing', '164; KB 592, 593', 'Dread form, strike of R4 Shrine Swing (0.3 s) into the recovery, where the shrine swings forward',
    'A heavy strapped box swings round in a wide arc, a low whoosh with leather creaking and small metal holders knocking, ending in one dull thump as it swings back. No voice, no music.', '0.8',
    'STATED card line 164 Impact `haunch and low crown sweep aft under the swinging shrine`, Recovery `loss of weight swings shrine forward`; KB line 592 `Strike, 0.3 s`. The only R4 row is the strap of the tell. PROPOSAL.')
gap(C, 'coin spill', '172', 'the Hart loses a fifth of its health, and the recovery of Shrine Swing: fifteen coins spill',
    'PROPOSAL: no new sound; the Hart is added as a member of the family row coin_spill.', '1.0',
    'STATED card line 172 `Each kit health spill drops fifteen coins and no pouches ... Shrine Swing recovery uses the same spill`. Family coin_spill (1.0 s, the figure given here) has four members (LA1, LA5, LA7, LA8) and not the Hart. Family gate_unbar (three members) also lacks it: line 172 `run for the far gate`.')

# ---------------------------------------------------------------- Giant Briar Thrall
C = 'Giant Briar Thrall (LA2)'
fam(C, 'swing_wood', 'root claw rake', '189; KB 607', 'ok',
    'STATED card line 189, Giant Hook, Impact `paired claws snap across the fan on one beat`. A 0.10 s blow; the family take fits.')
own(C, 'dry rib grate', '191; KB 629', 'move+reword',
    'STATED card line 191, G1 Warcry Rally, tell poses 1 and 2 `wrists cross ribs; hooks rake ribs`; tell 0.90 s. The sheet has `warning (tell) of rest`, which is no moment of the card, and ribs grating on each other. The claws rake the ribs, where the kit has the weapon beaten on the shield twice (KB line 629). The body is a `skeletal root husk` (line 186): root, no bone. 0.8 s fits.',
    when='tell of G1 Warcry Rally (0.90 s): the wrists cross and the hooked claws rake down its own ribs',
    sl='Hooked root claws rake down a cage of dry root ribs, two hollow rattling scrapes like a stick dragged along dry staves, close and woody. No voice, no music.')
own(C, 'answering root groans', '191; KB 628', 'ok',
    'STATED KB line 628, the G1 Tell line: `Sound: a bellowed war cry answered by distant squeals`; card line 191 `Up to six Briar Thrall helpers enter`. The answer follows the groan of the strike, which has no row: see the gap row.')
own(C, 'sap hiss', '188, 191', 'move',
    'STATED card line 191: the four tell poses of G1 have ribs, crown, sockets and fingers, and no sap. The only sap on this card is in the Death keys, line 188 `apart-painted leaves and brief sap spray fade`. PROPOSAL of the slot: the hiss is the sap of the death, laid in the death row or in its place. UNKNOWN what the author meant; the lead can rule.',
    when='the body dies: the brief sap spray of the Death keys')
own(C, 'light snag creak', '190; BEH 539', 'move+reword',
    'STATED card line 190 `A completed Giant Hook can leave the regular\'s snag at the giant fan tip ... Shows broken amber rim and uncurling root keys`; ENEMIES-behaviours.md line 539 `0.60 s broken amber root circle ... Fibrous strands uncurl toward the edge. Sound: a light wood creak distinct from the attack`. The sheet has an opening of the body and a branch pulling free. 0.5 s fits 0.60 s. PROPOSAL: the take of the regular Briar Thrall for the same rule, if the enemy sheet has one.',
    when='tell of a Briar Snag (0.60 s): after a completed Giant Hook, a root patch uncurls on the floor at the tip of the fan',
    sl='Thin roots uncurl out of moss on the ground, one light dry wood creak that opens outward, small and a little apart, unlike a blow. No voice, no music.')
own(C, 'death (added row)', '188; KB 223, 231', 'length+reword',
    D + '2.0 s. Card line 188 Death: `crown drops, claws flatten, apart-painted leaves and brief sap spray fade`. The sheet has the body come apart with snaps; KB line 223 `no dismemberment`.',
    sl='A tall husk of dry roots sinks down whole, the twig crown dropping with a dry rustle, claws flattening on soil, leaves sifting down and one brief thin hiss of sap. No snapping, no voice, no music.',
    ln='1.0')
gap(C, 'G1 groan', '191; KB 628, 630', 'strike of G1 Warcry Rally: the cry itself, as the band starts and grows for 0.50 s',
    'A tall hollow trunk groans from inside, one long low rattling groan that swells and breaks off, dry and woody, no animal in it. No words, no music.', '0.8',
    'STATED card line 191 Impact `hollow trunk groans, head stretches and band starts`; KB line 628 `a bellowed war cry`. `answering root groans` is the answer; the groan it answers has no row. PROPOSAL.')
gap(C, 'Hook tell', '189; KB 607', 'tell of the inherited Giant Hook (0.90 s)', GS, '0.9',
    'STATED card line 189 `tell 0.90 s ... Tell 4: toe roots spread, sockets lower; fingers hook sideways; elbows fan, eyes set; claws form a wide notch`. No row has a sound in this warning.' + GT)

# ---------------------------------------------------------------- Giant Dire Wolf
C = 'Giant Dire Wolf (LA2)'
own(C, 'claw rasp', '200', 'ok',
    'STATED card line 200, G2 tell pose 2 `one paw presses, hind feet bunch`. 0.6 s sits inside the 0.90 s tell.')
own(C, 'one compressed howl', '200; KB 638', 'ok',
    'STATED KB line 638, the G2 Tell line: `Sound: a snarl, then three panting breaths`; card line 200 tell `ruff fans, eyes narrow`. This is the snarl, in this beast a short howl.')
fam(C, 'pant3', 'three huffs', '200; KB 638', 'ok',
    'STATED KB line 638 `then three panting breaths`; card line 200: three lanes show at 0, 0.45 and 0.90 s. The breaths count the three lunges.')
own(C, 'dirt skid', '199, 200; KB 642', 'move',
    'STATED card line 200 `Recovery 1.0 s open, keys: paw slide, rump sits, flank pumps`; KB line 642 `Recovery, 1.0 s: it skids`; line 199, Cut-in, Recovery `front paws skid`. On each landing between lunges it `plants one paw, compresses` and does not skid. The description holds.',
    when='recovery of G2 Pounce Chain, after the third lunge (1.0 s, open): the paws slide; the same take in the recovery of the inherited Cut-in')
own(C, 'death (added row)', '198; KB 231', 'length+reword',
    D + '2.0 s. Card line 198 Death: `legs fold carefully, chin drops, eye shuts`. The sheet has a heavy body dropping; the card lowers it.',
    sl='A very large wolf lowers itself to the ground, legs folding, a soft settling of a big furred body on dirt, one short failing whine through the nose. No thud, no words, no music.',
    ln='1.0')
gap(C, 'G2 lunges', '200; KB 640', 'strike of G2 Pounce Chain: each of the three lunges, 0.30 s, and its landing',
    'A very large wolf springs low and fast and lands, a short rush of air and fur, claws biting into dirt, one heavy paw planted. No voice, no music.', '0.5',
    'STATED card line 200 `each with 0.90 s tell and 0.30 s travel, Hit each ... on each landing it plants one paw, compresses`. Three times a loop and no row of this card has it. PROPOSAL: an own take, or the lunge take of the giant hound of LA1 if the lead lets the two share.')
gap(C, 'Cut-in tell', '199; KB 608', 'tell of the inherited Giant Cut-in (0.90 s)', GS, '0.9',
    'STATED card line 199 `0.90 s Charge lane ... Tell 4: eyes across muzzle, forepaw spreads; tail tips inward; hips tuck and ears flatten; teeth level along line`. No row has a sound in this warning.' + GT)

# ---------------------------------------------------------------- Giant Barkskin Treant
C = 'Giant Barkskin Treant (LA2)'
own(C, 'bark grind', '209; KB 659, 660', 'move+reword+length',
    'STATED KB line 659, the G4 Tell line (1.0 s): `Sound: a shield or bark plate grinding, a deep grunt`; card line 209 tell `club hand grips shield corner ... slab tilts up past caps`. The grind is the bark slab lifted for the slam, once a loop. The sheet has a walk loop of the whole body, 2.0 s.',
    when='tell of G4 Bulwark Slam (1.0 s warning): the bark slab is gripped by its corner and tilted up past the shoulder caps',
    sl='A tall thick slab of bark is dragged up out of the ground and lifted, a slow heavy woody grind with small cracks, rising a little, held at the top. Low and close. Not a loop. No words, no music.',
    ln='1.0')
own(C, 'orange caps rustle', '206, 209', 'ok',
    'STATED card line 209 tell `slab tilts up past caps`; travel `shelf caps bob as warned band grows for 0.80 s`. The caps move in the tell and again in the band; the slot holds. 0.7 s fits.')
own(C, 'root backhand', '208; KB 610', 'ok',
    'STATED card line 208, Shield Shove, Impact `club rakes in a backhand, slab stays planted`; 0.16 s Hit. The blow is the root club arm, as the sheet has it.')
own(C, 'buried slab thud', '205, 209; KB 661', 'reword',
    'STATED card line 209 Impact `slab edge gouges the ground`; line 205 `tall bark shield`; KB line 661 `it slams the edge into the ground`. The slab is the bark shield and it is the thing that goes into the ground. The sheet has a stone slab that lies buried and is struck from above. The slot holds; a blow on a damage beat, 1.2 s not flagged.',
    sl='The edge of a tall heavy bark slab is slammed down into soil, a deep woody thud that bites into the ground, soil thrown up, a short low earthy rumble after. No stone, no voice, no music.')
own(C, 'death (added row)', '207; KB 231', 'length+reword',
    D + '2.0 s. Card line 207 Death: `knees give, slab drops flat, cap fringe sags`. The sheet has the body topple with bark splitting; on the card the knees give and the slab is the thing that falls flat.',
    sl='A blocky tree-bodied giant sinks as its knees give and its tall bark slab drops flat on the ground, one broad woody slap with a low thud, small caps rustling as they sag. No splitting, no words, no music.',
    ln='1.0')
gap(C, 'Shove tell', '208; KB 610', 'tell of the inherited Giant Shield Shove (0.90 s)', GS, '0.9',
    'STATED card line 208 `0.90 s frontal Cone ... Tell 4: slab squares, eyes over rim; club roots fan out; torso turns over anchored foot, gaze narrows; root club holds wide and eyes fix`. No row has a sound in this warning.' + GT)
