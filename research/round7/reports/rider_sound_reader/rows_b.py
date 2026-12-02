# Rows for groups P, R and U. Part of build_events.py (rider_sound_reader).
from rows_a import R, L, SYS, XR, FEEL, BUILD, SPINE, OWN, MEAN, S13, S13M

# ---------------- P: pickups ----------------
def PK(sys_text, build_text):
    return SYS + ' section 3 Pickups (line ' + L(SYS, sys_text) + '); ' + BUILD + ' Pickups (line ' + L(BUILD, build_text) + ')'
R('gem', 'P', 'Experience gem taken, small or middle', PK('| Experience gem, small, middle, large', '| Small / middle / large XP gem') + '; ' + FEEL + ' section 4 Knight circles and pickups (line ' + L(FEEL, 'pickup_collect_radius_L') + ')',
  'A gem that flew in from `pickup_reach_L` (1.5 L) reaches the knight (0.40 L)', 'many per second', 'no',
  'A small bright glass bead dropped into a shallow bronze dish, one clean high tick with a very short ring, light, dry and close, gone at once. No chime melody, no voice, no music.',
  '0.12', 'one-shot', 3, 'must', '', 'small gem; middle gem', 'P01',
  'PROPOSAL: the most played sound in the game. Three takes; code raises the pitch a step for the middle gem and climbs a little through a streak, then resets. At most about ten a second; beyond that play row @gem_flood@ once. The gem starting to fly in gets no sound.')
R('gem_large', 'P', 'Experience gem taken, large or merged', PK('| Experience gem, small, middle, large', 'At the XP cap, merge new raw XP'),
  'A large gem, or a gem that holds merged experience, reaches the knight', 'per minute', 'no',
  'A heavy cut-glass stone set down in a bronze dish, a fuller lower clink with a short warm ring, mid-high, dry and close, fades fast. No chime melody, no voice, no music.',
  '0.25', 'one-shot', 2, 'should', '', 'large gem; merged gem', 'P02',
  'PROPOSAL: clearly richer than row @gem@ so a big gem feels worth the detour. The merge itself (a new gem joining a large one at the cap) is silent.')
R('gem_flood', 'P', 'A flood of gems arrives at once', PK('| Rallying Horn', '| Rallying Horn') + '; ' + XR + ' F4 (line ' + L(XR, 'F4. When the last boss dies') + ')',
  'Many gems reach the knight in the same moment: after the Rallying Horn, after a boss ring breaks, at the final fly-in', 'per run', 'no',
  'A double handful of glass beads poured into a bronze bowl, a quick bright rush of ticks that swells and thins out, high and sparkling, dry and close, ends on two or three last ticks. No chime melody, no voice, no music.',
  '1.0', 'one-shot', 2, 'should', '', '', 'P03',
  'PROPOSAL: replaces hundreds of row @gem@ ticks, which would clip. Code picks it when more than about ten gems land in a quarter second.')
R('coin', 'P', 'Gold coin taken', PK('| Gold coin, gold pouch', '| Coin / pouch / purse'), 'A coin (1 gold) reaches the knight', 'per second', 'no',
  'One small gold coin flicked into a leather purse onto other coins, a short bright clink with a soft leather thump under it, high, dry and close, no tail. No coin shower, no voice, no music.',
  '0.15', 'one-shot', 3, 'must', '', '', 'P05',
  'PROPOSAL: three takes with pitch varied by code. It must be easy to tell from the gem tick of row @gem@ with eyes shut: metal and leather, not glass.')
R('pouch', 'P', 'Gold pouch or purse taken', PK('| Gold coin, gold pouch', '| Coin / pouch / purse'), 'A pouch (10 gold) or a purse (50 gold) reaches the knight', 'per minute', 'no',
  'A full leather pouch of coins caught in a gloved hand, a soft heavy chink of many coins shifting at once, mid pitch, dry and close, settles fast. No coin shower, no voice, no music.',
  '0.4', 'one-shot', 2, 'should', '', 'pouch; purse', 'P06', 'PROPOSAL: one cue, played lower and a little louder by code for the purse.')
R('gold_pile', 'P', 'Boss gold pile taken', BUILD + ' Pickups (line ' + L(BUILD, '| Coin / pouch / purse') + ') `boss_gold_pile`; ' + SYS + ' section 10 Where gold comes from (line ' + L(SYS, 'The Plunderer pays') + ')',
  'The gold pile left by a boss or a Plunderer reaches the knight', 'per run', 'no',
  'A small iron-bound coffer tipped out into a sack, a rich rolling spill of many coins ending in one heavy settle, mid pitch and full, dry and close, ends dead. No fanfare, no voice, no music.',
  '0.8', 'one-shot', 1, 'should', '', '', '', 'PROPOSAL: the biggest gold sound on the field; still short, since play goes on.')
R('haunch', 'P', 'Roast Haunch taken: health returns', PK('| Roast Haunch', '| Roast Haunch'), 'The knight touches the Roast Haunch; 30 HP of missing health comes back (`food_heal`)', 'per run', 'no',
  'A long easy breath let out by a tired man as a leather strap is pulled snug, with one soft low warm note like a wooden cup set down on a table, low and round, dry and close, fades gently. No eating noise, no word, no music.',
  '0.6', 'one-shot', 1, 'must', '', '', 'P07; P08',
  'PROPOSAL: the one heal cue of the game; also used by the Heal fallback card (row @card_heal@). One take, the same every time, so a player learns it. No chewing or gulping (tone).')
R('horn', 'P', 'Rallying Horn taken', PK('| Rallying Horn', '| Rallying Horn'), 'The knight touches the Rallying Horn: every gem in view flies to the knight', 'per run', 'no',
  'One short strong blast on a cow-horn war horn, a single rough note that swells and stops, low-mid and brassy, in open air with a faint far echo. One note only, no melody, no voice, no music.',
  '1.2', 'one-shot', 1, 'should', '', '', 'P04',
  'PROPOSAL: the gems then arrive under row @gem_flood@. One note, so it is not taken for music or for a boss warning; the boss reader should check the two are far apart.')
R('keg', 'P', 'Powder Keg taken', PK('| Powder Keg', '| Powder Keg'), 'The knight touches the Powder Keg: ordinary enemies in view die; elites and bosses take a hit', 'per run', 'no',
  'A short fierce fuse hiss, then a keg of black powder goes up: one deep flat boom with splintering oak staves and a patter of grit falling after, low and wide, in open air, ends in falling debris. No scream, no voice, no music.',
  '1.4', 'one-shot', 1, 'should', '', '', 'P10',
  'PROPOSAL: the fuse is about 0.2 s so the boom lands with the screen effect; the keg acts on contact, so cut the fuse if the picture has none. Enemy deaths under it are thinned by code.')
R('phial', 'P', 'Stillwater Phial taken', PK('| Stillwater Phial', '| Stillwater Phial'), 'The knight touches the Stillwater Phial: ordinary enemies in view freeze for 2.0 s; big bodies only slow', 'per run', 'no',
  'A small glass phial breaks and still cold water spreads outward and sets hard, a bright crack of glass then a widening hush of crackling ice, high and clear over a low held breath, open, ends in silence. No explosion, no voice, no music.',
  '1.2', 'one-shot', 1, 'should', '', '', 'P10',
  'PROPOSAL: the hush at the end is meant: the field goes quiet for the 2.0 s freeze. Row @freeze@ is not played for each foe here; this cue covers them.')
R('thaw', 'P', 'The Phial freeze ends', BUILD + ' Pickups (line ' + L(BUILD, '| Stillwater Phial') + ') `phial_freeze_s`', 'The 2.0 s freeze from the Phial ends and the enemies move again', 'per run', 'no',
  'A sheet of thin ice gives way all at once, a quick spread of small cracks and a soft slump of wet shards, bright then dull, open, ends fast. No explosion, no voice, no music.',
  '0.5', 'one-shot', 1, 'could', '', '', '', 'PROPOSAL: a warning that the danger is back; the picture is the ice breaking. It could be left out.')
R('chest_drop', 'P', 'A chest drops', BUILD + ' Pickups (line ' + L(BUILD, '| Chest / war chest') + '); ' + SYS + ' section 6 Where chests come from (heading at line ' + L(SYS, '### Where chests come from') + ')',
  'An elite or a middle boss dies and its chest lands on the field', 'per run', 'no',
  'An iron-bound oak chest dropped a hand\'s height onto packed earth, one solid wooden thud with a rattle of its hasp and a muffled shift of coin inside, low and woody, dry and close, ends dead. No fanfare, no voice, no music.',
  '0.6', 'one-shot', 1, 'should', '', 'chest; war chest', 'P11',
  'PROPOSAL: one cue for the chest and the war chest (STATED: the war chest is a caught Runner\'s chest). Six or seven a level. The off-screen arrow to a chest is silent.')
R('prop_break', 'P', 'A breakable prop breaks', BUILD + ' Pickups (line ' + L(BUILD, '`breakable_every_s` = 25') + '); ' + SYS + ' section 3 Pickups (line ' + L(SYS, 'drop from breakable props') + ')',
  'A weapon breaks a prop, which drops gold and sometimes food, a horn, a keg or a phial', 'per minute', 'no',
  'A wooden barrel stove in by one blow, a short hollow crack of oak staves and a clatter of hoops and splinters on the ground, mid-low and dry, close, ends fast. No voice, no music.',
  '0.5', 'one-shot', 3, 'should', '', '', 'P12',
  'From ground I may share: the props are on the PR sheets, which I did not read, so their materials (wood, clay, stone) are UNKNOWN to me. PROPOSAL: a family by material if the reader of places or the lead knows them; else this one wooden cue with three takes.')
R('item_drop', 'P', 'A tactical item or food drops to the ground', BUILD + ' Pickups (line ' + L(BUILD, 'Roll and reserve tactical items') + ')',
  'A prop breaks or a marked carrier dies and leaves a Roast Haunch, Rallying Horn, Powder Keg or Stillwater Phial', 'per minute', 'no',
  'A small weighty object lands on turf and rocks once to rest, a soft low thump with a short wooden knock, quiet, dry and close, ends dead. No sparkle, no voice, no music.',
  '0.3', 'one-shot', 1, 'could', '', 'Roast Haunch; Rallying Horn; Powder Keg; Stillwater Phial', '',
  'PROPOSAL: tells a player something worth fetching fell; pickups never time out, so it is not urgent and can be left out.')

# ---------------- R: cards, chests, rewards, milestones ----------------
CARDS = L(SYS, '### The card screen (UI3-1)')
R('levelup', 'R', 'Level up: the card screen opens', SYS + ' section 5 (heading at line ' + L(SYS, '## 5. Experience and level-up cards') + '); ' + XR + ' B5 (line ' + L(XR, 'card_input_delay_s') + ')',
  'The experience bar fills, the fight freezes and three cards appear (UI3-1)', 'per minute', 'no',
  'Three stiff parchment cards are laid down on oak one after another, a quick rising rustle that lands on one soft warm tap of bronze, mid pitch, dry and close, ends clean. No fanfare, no word, no music.',
  '1.0', 'one-shot', 1, 'must', '', '', 'R03',
  'MEASURED timing to match: input opens after `card_input_delay_s` = 0.35 s (21 ticks at 60 Hz), so the three card sounds fall inside 0.35 s and the bronze tap lands as input opens. PROPOSAL: one take; it is heard many times a run and should be learned. Field sound stops on the same frame.')
R('chain', 'R', 'The next hand in a chain', SYS + ' section 5 The card screen (line ' + L(SYS, '1 of 3') + ')', 'Several levels were gained at once: after a pick the next hand shows with its count, such as `1 of 3`', 'per run', 'no',
  'Three parchment cards swept aside and three more laid down, a short dry double rustle on oak, mid pitch, dry and close, ends clean. No bronze tap, no voice, no music.',
  '0.5', 'one-shot', 1, 'could', '', '', '', 'PROPOSAL: a lighter cue than row @levelup@ so a chain does not repeat the full rise three times. It could share row @levelup@.')
R('card_pick', 'R', 'A card is picked', SYS + ' section 5 The card screen (heading at line ' + CARDS + ') and section 3 (line ' + L(SYS, 'overlay_safety_s') + ')', 'The player picks one of the three cards and play starts again', 'per minute', 'no',
  'A seal pressed into warm wax on parchment, one firm soft thunk with a tiny creak of the press lifting, low-mid, dry and close, ends dead. No sparkle, no voice, no music.',
  '0.4', 'one-shot', 1, 'must', '', '', 'R04',
  'PROPOSAL: one take for every card of every kind; the new weapon then speaks for itself in play. STATED: after a hand closes the knight cannot be hurt for `overlay_safety_s`; field sound fades back in over that time. Focus moves between cards are the screens reader\'s.')
R('reroll', 'R', 'Reroll', SYS + ' section 5 The four buttons (line ' + L(SYS, '| Reroll | 1 per run') + ')', 'The player uses Reroll: new cards are drawn for the places not held', 'per run', 'no',
  'A hand of parchment cards gathered, riffled once and dealt out again on oak, a quick dry flutter and three small pats, mid-high, dry and close, ends clean. No dice, no voice, no music.',
  '0.6', 'one-shot', 1, 'should', '', '', 'R05', 'PROPOSAL: one take; one use a run (two with Extra Reroll). A tool with no uses left is dimmed; its press is the denied sound of the screens reader.')
R('banish', 'R', 'Banish confirmed', SYS + ' section 5 The four buttons (line ' + L(SYS, '| Banish | 1 per run') + ')', 'The player confirms Banish: the item leaves this run\'s cards and a new card fills the place', 'per run', 'no',
  'A parchment card torn across once and dropped, then an iron stamp brought down on wood, a short dry rip and one dull knock, low-mid, dry and close, ends dead. No fire, no voice, no music.',
  '0.6', 'one-shot', 1, 'should', '', '', '', 'PROPOSAL: it sounds final, since the item is gone for the run. The confirm step before it is a screen button (screens reader).')
R('hold', 'R', 'Hold', SYS + ' section 5 The four buttons (line ' + L(SYS, '| Hold | 1 per run') + ')', 'The player uses Hold on a card: it is kept for the next hand', 'per run', 'no',
  'A small iron clasp snapped shut over the edge of a parchment card, one tight click with a faint chain link settling, mid-high, dry and close, no tail. No voice, no music.',
  '0.3', 'one-shot', 1, 'should', '', '', '', 'PROPOSAL: the clasp matches the interface materials (iron, chain).')
R('skip', 'R', 'Skip', SYS + ' section 5 The four buttons (line ' + L(SYS, '| Skip | Free') + ')', 'The player uses Skip: no pick; a share of the level\'s experience comes back (`skip_xp_share`)', 'per run', 'no',
  'Three parchment cards slid off an oak table edge in one soft sweep, a short dry hush, low-mid, dry and close, ends clean. No voice, no music.',
  '0.4', 'one-shot', 1, 'could', '', '', '', 'PROPOSAL: follow it with the gem cue of row @gem_large@ for the experience given back. It could share row @chain@.')
R('card_heal', 'R', 'Fallback card: Heal picked', SYS + ' section 5 When the build is full (line ' + L(SYS, 'full_build_heal') + ') `full_build_heal`', 'With a full build the heal card is picked', 'per run', 'no',
  'Same sound as row @haunch@ (the heal cue), after the card pick of row @card_pick@. No voice, no music.',
  '0.6', 'one-shot', 1, 'should', 'haunch', '', '', 'PROPOSAL: shares the heal cue so health coming back always sounds the same. No new sound.')
R('card_gold', 'R', 'Fallback card: Gold picked', SYS + ' section 5 When the build is full (line ' + L(SYS, 'full_build_heal') + ') `full_build_gold`', 'With a full build the gold card is picked', 'per run', 'no',
  'Same sound as row @pouch@ (the pouch), after the card pick of row @card_pick@. No voice, no music.',
  '0.4', 'one-shot', 1, 'should', 'pouch', '', '', 'PROPOSAL: shares the pouch cue. No new sound.')
R('found', 'R', 'Weapon revealed banner', SYS + ' section 11 (line ' + L(SYS, '| Weapon revealed (a banner)') + ')', 'A level opens that lends a found weapon not yet bought: the banner shows the weapon\'s name and fades', 'per run', 'no',
  'A length of red cloth unrolled down a wall with a soft snap, and a wooden toggle knocking once on stone, low-mid, a small stone room, ends soft. No trumpet, no voice, no music.',
  '0.8', 'one-shot', 1, 'should', '', '', 'R01',
  'PROPOSAL: a banner cue, not a fanfare. The start of a run itself (its sting or music) is the music or screens reader\'s.')
R('ready', 'R', 'A weapon becomes ready to evolve', SYS + ' section 11 HUD (line ' + L(SYS, 'a Ready mark on a weapon ready to evolve') + ')', 'A weapon becomes ready to evolve: the Ready mark shows on its HUD slot', 'per run', 'no',
  'A small iron latch lifted and left open with one neat click and a faint ring, mid-high, dry and close, no tail. No sparkle, no voice, no music.',
  '0.3', 'one-shot', 1, 'could', '', '', '',
  'PROPOSAL: the mark tells the player the next chest matters (STATED in decision record D at line ' + L(SYS, 'the Ready mark tell the player when the next chest matters') + '). It happens on a card pick, so play it just after row @card_pick@. It could be left out.')
def CH(sys_text, xr_key_text, xr_label):
    return SYS + ' section 6 The chest screen (line ' + L(SYS, sys_text) + ') and section 13 (line ' + S13 + '); ' + XR + ' ' + xr_label + ' (line ' + L(XR, xr_key_text) + ')'
R('chest_open', 'R', 'Chest moment 1: the chest opens', CH('Touching the chest opens it at once', 'D1. ', 'D1'), 'The knight touches a chest: it opens at once and the fight freezes', 'per run', 'yes ' + OWN,
  'A heavy iron hasp thrown back and an oak lid heaved open on stiff hinges, one hard clack then a long low creak that ends in a thump as the lid rests, low and woody, a small stone room, ends dead. No coins, no sparkle, no voice, no music.',
  '0.9', 'one-shot', 1, 'must', '', '', 'R06',
  'STATED: each chest moment needs its own sound. Field sound stops on this frame. STATED: controller rumble is given on chests (' + FEEL + ' line ' + L(FEEL, 'Enables controller rumble on hits, chests, and boss slams') + '), so the clack is the rumble frame.')
R('chest_spin', 'R', 'Chest moment 2: light bursts and items spin past', CH('Light bursts and items spin past', 'D1. ', 'D1'), '`Light bursts and items spin past` until the items lock', 'per run', 'yes ' + OWN,
  'A wooden prize wheel with iron pegs spinning fast and slowing, a quick run of dry ticks under a rising rush of warm air, mid pitch climbing, a small stone room, made to repeat until cut. No slot machine, no bells, no voice, no music.',
  '2.0', 'loop', 1, 'must', '', '', '',
  'UNKNOWN: my files give no length for the spin, so it is a loop that code cuts when the first item locks. STATED: with reduce motion or flashing Off the strobe and the wheel of rays are left out; PROPOSAL: the sound stays.')
R('chest_lock', 'R', 'Chest moment 3: an item locks in', CH('Each item locks in with a flash', 'D5. ', 'D5'), '`Each item locks in with a flash while gold counts up`: once for each of 1, 3 or 5 items', 'per run', 'yes ' + OWN,
  'An iron die stamped down into a bronze plate, one hard bright strike with a short ring, mid-high and firm, a small stone room, the ring dies fast. No coins, no voice, no music.',
  '0.4', 'one-shot', 1, 'must', '', '', '',
  'PROPOSAL: one take, stepped up in pitch by code for each item so three or five locks climb. A place that pays overflow gold (`chest_overflow_gold`) uses row @pouch@ in its place.')
R('chest_gold', 'R', 'Chest moment 3: gold counts up', CH('Each item locks in with a flash', 'D9. ', 'D9'), 'Gold counts up beside the item locks', 'per run', 'yes ' + OWN,
  'Gold coins dropping one after another in a fast even stream onto a growing heap, bright small clinks, high, dry and close, made to repeat until cut. No jackpot bells, no voice, no music.',
  '1.0', 'loop', 1, 'should', '', '', '',
  'PROPOSAL: a loop cut when the count stops, ended by one coin of row @coin@. It also serves the gold lines on the results screens (row @tally@).')
R('chest_sum', 'R', 'Chest moment 4: summary and Collect', CH('Summary, with Collect', 'D7. ', 'D7') + '; ' + SYS + ' section 13 (line ' + S13M + ')', 'The summary shows; the player presses Collect and the items take effect', 'per run', 'yes ' + MEAN,
  'A leather satchel flap closed over its load and buckled with one firm pull, a soft heavy pat then a single clean brass click, low-mid, dry and close, ends dead. No fanfare, no voice, no music.',
  '0.5', 'one-shot', 1, 'must', '', '', '',
  'STATED: Collect is a meaning cue, the same every time, with the summary as its picture: one take, no pitch change. PROPOSAL: the cue is on the Collect press (the reward is taken), and the summary appearing is silent after the last lock. If the lead wants a sound as the summary appears, that is one more row.')
PEAK = L(SYS, 'Peaks: one item, a single light column')
R('peak1', 'R', 'Chest peak: one item', SYS + ' section 6 The chest screen (line ' + PEAK + ')', 'A chest that pays one item: `a single light column` (UI13-2)', 'per run', 'no',
  'One low bronze bell note struck softly with a rush of warm air rising up a stone shaft, round and plain, mid-low, a hall, fades in a moment. No choir, no coins, no voice, no music.',
  '1.0', 'one-shot', 1, 'must', '', '', 'R07',
  'PROPOSAL: the peak plays at the height of the spin, before the locks. It is the plainest of the three so the richer chests can be heard as richer. With flashing Off the picture softens and the sound stays.')
R('peak3', 'R', 'Chest peak: three items', SYS + ' section 6 The chest screen (line ' + PEAK + ')', 'A chest that pays three items: `three beams` (UI13-3)', 'per run', 'no',
  'Three bronze bell notes struck in quick rising order with a fuller rush of warm air behind them, bright and open, a hall, the last note rings a little and fades. No tune beyond the three strokes, no choir, no voice, no music.',
  '1.4', 'one-shot', 1, 'should', '', '', 'R08', 'PROPOSAL: three strokes for three beams, so the count is heard.')
R('peak5', 'R', 'Chest peak: five items', SYS + ' section 6 The chest screen (line ' + PEAK + ')', 'A chest that pays five items: `a pillar, a wheel of rays and raining coins` (UI13-4)', 'per run', 'no',
  'A great bronze bell struck once in a tall stone hall, its bloom swelling as a wide rush of air rises, then gold coins rain down on flagstones all around, deep and bright together, a large hall, ends in the last coins settling. No choir, no trumpet tune, no voice, no music.',
  '2.2', 'one-shot', 1, 'should', '', '', '', 'PROPOSAL: the rarest and biggest reward sound of a run. A music stinger over it, if any, is the music reader\'s.')
R('chest_skip', 'R', 'The chest show is skipped', SYS + ' section 6 The chest screen (line ' + L(SYS, 'Skippable from the first chest') + '); ' + XR + ' D7 (line ' + L(XR, 'D7. ') + ')', 'The player presses Skip, or Quick Chests is on: the show jumps to the summary', 'per run', 'no',
  'A quick soft rush of air and a single dull knock of wood as a lid is dropped shut, low-mid, dry and close, ends dead. No voice, no music.',
  '0.3', 'one-shot', 1, 'could', '', '', '',
  'PROPOSAL: code stops rows @chest_spin@ and @chest_gold@ and the peak at once and plays this. With Quick Chests on, only rows @chest_open@ and @chest_sum@ are heard. It could be left out (a plain cut).')
R('redraw', 'R', 'Chest Redraw', SYS + ' section 6 The chest redraw (heading at line ' + L(SYS, '### The chest redraw') + '); ' + XR + ' D6 (line ' + L(XR, 'D6. ') + ')', 'The player uses the Redraw charge on the summary: the items are drawn again', 'rare', 'no',
  'A wooden prize wheel given one hard fresh pull, a single iron pawl clack and the pegs ticking up to speed, mid pitch, a small stone room, runs into the spin. No voice, no music.',
  '0.5', 'one-shot', 1, 'could', '', '', '', 'PROPOSAL: a short start cue, then rows @chest_spin@ to @chest_sum@ play again. Only for a player who owns the Redraw.')
EVO = L(SYS, 'Evolution: the weapon and relic are pulled together')
R('evo', 'R', 'Evolution reveal', SYS + ' section 6 Evolution and fusion (line ' + EVO + ') and section 13 (line ' + S13 + ')', 'At a chest, an evolution is chosen: `the weapon and relic are pulled together, a flash, the new card springs out, then rests in a moving frame`', 'per run', 'yes ' + OWN,
  'Two heavy things dragged together across stone with a rising hum of strain, a single hammer blow on a hot anvil as they meet, then a stiff parchment card snapping upright; starts low, peaks bright, a hall, rings briefly and settles. No choir, no word, no music.',
  '1.8', 'one-shot', 1, 'must', '', '', 'R09',
  'STATED: the plan asks for an own sound for each evolution. PROPOSAL: I read that as the evolved weapon\'s sound in play, which is the weapon reader\'s; this row is the one reveal on the screen, shared by every evolution. UNKNOWN: the lengths of the pull, flash and spring; cut to the animation. The hammer blow is the flash frame.')
R('evo_rest', 'R', 'The evolved card rests in its moving frame', SYS + ' section 6 Evolution and fusion (line ' + EVO + ')', 'After the reveal, until Continue: `a bead of light runs round the border`', 'per run', 'no',
  'A faint steady shimmer like a fine chain drawn slowly round the rim of a bronze bowl, soft and high, close, even so it can repeat. No melody, no voice, no music.',
  '3.0', 'loop', 1, 'could', '', '', '', 'PROPOSAL: very quiet, or left out; the screen may sit under music.')
R('fusion', 'R', 'Fusion reveal', SYS + ' section 6 Evolution and fusion (line ' + L(SYS, 'Fusion: the same, with two weapons') + ')', 'At a chest, a fusion is chosen: the same show with two weapons, both used up', 'rare', 'no',
  'Two blades laid across each other on an anvil and struck together twice, the second blow deeper and ringing as one, then a stiff parchment card snapping upright; low to bright, a hall, the joined ring fades slowly. No choir, no word, no music.',
  '2.0', 'one-shot', 1, 'should', '', '', 'R10', 'PROPOSAL: two blows for two weapons, so it is told from row @evo@ by ear. Each fusion\'s sound in play is the weapon reader\'s.')
R('choice', 'R', 'A ready change is offered at a chest', SYS + ' section 6 What a chest pays (line ' + L(SYS, 'the chest shows each ready change as a choice') + ')', 'The chest opens while an evolution or fusion is ready: each is shown as a choice, with Not now', 'per run', 'no',
  'A wide parchment sheet unrolled on oak and pinned with one iron weight, a dry rustle and a small firm knock, mid pitch, dry and close, ends dead. No voice, no music.',
  '0.5', 'one-shot', 1, 'could', '', '', '', 'PROPOSAL: marks that this chest asks a question. The buttons, Not now among them, are the screens reader\'s. It could share row @chain@.')
R('ring_break', 'R', 'A boss ring breaks into gems', SYS + ' section 9 Win, defeat, replay (line ' + L(SYS, 'when the boss dies and the ring breaks into gems') + ')', 'A boss dies: the ring breaks into gems, the one experience reward of the fight', 'per run', 'no',
  'A great hoop of iron cracks through and falls apart into bright fragments that skitter outward over stone, one hard split then a spreading glassy scatter, low to high, open, thins out. No explosion, no voice, no music.',
  '1.0', 'one-shot', 1, 'should', '', '', '',
  'From another reader\'s ground: the ring and the boss death are the boss reader\'s; keep one row. Listed because the gems are a reward. The gems then arrive under row @gem_flood@.')
R('flyin', 'R', 'Final clear: every gem and coin flies to the knight', XR + ' F4 (line ' + L(XR, 'F4. When the last boss dies') + ') `victory_settle_s`', 'The last boss of the level dies: the rider is safe at once and the gems and coins on the field fly in for `victory_settle_s`; with Reduce motion a still cue gives the same award', 'per run', 'no',
  'A long sweeping inrush like a tide of glass beads and coins drawn over stone toward one point, rising in pitch and closing with a single soft full thump as all of it lands, bright over a low push, open, ends dead. No fanfare, no voice, no music.',
  '1.2', 'one-shot', 1, 'should', '', '', '',
  'STATED in BALANCE.md line 1060 (outside my five files, read by grep only): `victory_settle_s` = 1.2 s; the cue is cut to it. STATED: `Reduce motion substitutes a still settlement cue for the same award`; PROPOSAL: with Reduce motion play only the closing thump, about 0.3 s.')
R('victory', 'R', 'Victory screen', SYS + ' section 11 Victory (line ' + L(SYS, '| Victory | Time, kills') + ') and section 9 Win, defeat, replay (line ' + L(SYS, 'Win: gold kept in full') + ')', 'After the fly-in the Victory screen shows', 'per run', 'no',
  'One broad low bronze bell stroke in a stone hall, rising into a warm open overtone and settling like a weight set down on oak, full and resolved, a hall, fades over a second. No tune, no cheer, no voice, no music.',
  '1.8', 'one-shot', 1, 'must', '', '', 'R11',
  'PROPOSAL: a sound effect, not music. If the music reader gives Victory its own stinger, the two must be made to sit together or this row is dropped; the lead decides (NOTES question 6).')
R('defeat', 'R', 'Defeat screen', SYS + ' section 11 Defeat (line ' + L(SYS, '| Defeat | Same as victory') + ')', 'After the death moment the Defeat screen shows', 'per run', 'no',
  'A worn iron ring falls onto thick dull cloth, its ring dropping in pitch and smothered, leaving a short hollow breath of air in a stone room, low and spare, ends in quiet. No cry, no thunder, no voice, no music.',
  '1.6', 'one-shot', 1, 'should', '', '', 'R12', 'PROPOSAL: follows row @death@ with a short gap. Plain, without mockery; a player will hear it often. The same note on a music stinger as row @victory@.')
R('tally', 'R', 'Result lines: gold counts', SYS + ' section 10 Where gold comes from (line ' + L(SYS, 'The results screen shows each line apart') + ')', 'On Victory and Defeat each gold line is shown apart: collected, bonuses, chest gold paid at the end', 'per run', 'no',
  'Same sound as row @chest_gold@ (gold counting up), one short run for each line, each ended by one coin. No voice, no music.',
  '1.0', 'loop', 1, 'should', 'chest_gold', '', '', 'PROPOSAL: shares the count loop. No new sound. UNKNOWN: whether the lines count up or appear whole; if whole, one coin of row @coin@ a line.')
R('gold_lost', 'R', 'Gold lost at death is shown', SYS + ' section 9 Win, defeat, replay (line ' + L(SYS, 'Defeat: part of the run') + ') and section 11 Defeat (line ' + L(SYS, '| Defeat | Same as victory') + ')', 'On Defeat the line for the gold not kept shows (the run keeps the share set by `gold_kept_on_death`)', 'per run', 'no',
  'A handful of coins slipping through a slack leather purse and scattering away over stone, a short falling run of clinks growing fainter, mid-high dropping, a stone room, ends in quiet. No jeer, no voice, no music.',
  '0.9', 'one-shot', 1, 'should', '', '', '',
  'HIS (Nov 27, about 7:20 PM; quoted in ' + SYS + ' line ' + L(SYS, 'Defeat: part of the run') + '): "if you die, you lose a portion of your gold". PROPOSAL: the one sound of loss in the tally; short and plain. It can also serve the confirm of End the run or Restart, which shows the gold kept, if the screens reader wants it.')
R('unlock', 'R', 'An unlock or reveal line on results', SYS + ' section 11 Victory (line ' + L(SYS, '| Victory | Time, kills') + ')', 'On results a new unlock or reveal is listed', 'per run', 'no',
  'An iron key turned once in a well-oiled lock and the bolt drawn back, one smooth click and a short slide, mid pitch, dry and close, ends dead. No sparkle, no voice, no music.',
  '0.5', 'one-shot', 1, 'should', '', 'next level opens; weapon unlocked; weapon revealed; Codex opens; Stable opens; achievement earned', 'U14',
  'PROPOSAL: one cue for every kind of unlock line, played once a line. UNKNOWN: which of the members the Results screen truly lists one by one; the screens reader\'s files say. An achievement picture or its page is the screens reader\'s.')
R('mount_won', 'R', 'Mount won reveal', SYS + ' section 11 Mount won (line ' + L(SYS, '| Mount won |') + ') and section 8 Mounts (heading at line ' + L(SYS, '## 8. Mounts') + '); ' + XR + ' F6 (line ' + L(XR, 'F6. ') + ')', 'After a lord\'s first defeat, Victory leads to the mount reveal and the new mount is shown', 'rare', 'no',
  'A heavy stable door drawn open on iron runners, a long low rumble of oak ending in a solid stop, and straw stirring as something large steps forward, low and wide, a stone stable, ends in a held quiet. No fanfare, no voice, no music.',
  '1.6', 'one-shot', 1, 'should', '', '', '',
  'PROPOSAL: the quiet at the end is where the new mount\'s own voice (rows @v_boar@ to @v_gryphon@) is played, so each reveal sounds like its animal. Eight times in the whole game. STATED: the screen has `no picture yet`, so the cut points are UNKNOWN.')
R('fog', 'R', 'The fog lifts from a newly opened level', SYS + ' section 9 The world map (heading at line ' + L(SYS, '### The world map (UI12-1') + ')', 'On the world map, a newly opened level comes out of the fog', 'per run', 'no',
  'A slow soft sweep of air like a heavy cloth drawn off a table map, with a faint crackle of parchment uncurling, low and gentle, dry and close, fades. No wind howl, no voice, no music.',
  '1.0', 'one-shot', 1, 'could', '', '', '',
  'From another reader\'s ground: the world map is a screen (screens reader); keep one row. Listed because the unlock is a reward and my files hold it. UNKNOWN: whether the fog lifts as a shown moment or is simply gone on the next visit.')

# ---------------- U: saving (given to this reader by the lead's mail) ----------------
BANNER = L(SYS, '| Progress cannot be saved |')
H7 = L(XR, 'H7. A storage failure') if False else str(next(i + 1 for i, l in enumerate(open('/tmp/lead_cite/tree/game-plan/' + XR, encoding='utf-8').read().split('\n')) if l.startswith('H7.')))
R('save_fail', 'U', 'A save failed', SYS + ' section 13 (line ' + S13M + ') and section 11 (line ' + BANNER + '); ' + XR + ' H7 (line ' + H7 + ')',
  'Storage fails: the banner `Progress cannot be saved` shows. If it fails during live play, the cue waits for the first screen after it where the banner stands', 'rare',
  'yes `A save that fails while the ride is live gives its cue, the sound and the banner together, on the first screen after it where the banner stands (LR408: the banner is not drawn over live play), so the sound is never heard without its picture`',
  'Two flat knocks of a wooden mallet on a locked iron-bound door, the second lower than the first, dull and plain, mid-low, dry and close, ends dead. No alarm, no buzzer, no voice, no music.',
  '0.6', 'one-shot', 1, 'must', '', '', '',
  'STATED: a meaning cue, the same every time, with the save banner as its picture: one take, no pitch change, never played in live play. PROPOSAL: it also plays when Save and leave cannot write and the player stays on Leave, and when Retry save fails again. Group U because it is interface; the lead\'s mail gave saving to me.')
R('save_ok', 'U', 'The save works again', SYS + ' section 11 (line ' + BANNER + '); ' + XR + ' H7 (line ' + H7 + ')', 'A save succeeds after a failure and the banner goes', 'rare', 'no',
  'An iron bolt slid home in a wooden door with one smooth short slide and a soft click, mid pitch, dry and close, ends dead. No sparkle, no voice, no music.',
  '0.4', 'one-shot', 1, 'should', '', '', '', 'PROPOSAL: the answer to row @save_fail@, so a worried player hears that it is mended. Ordinary checkpoints (every `run_checkpoint_s`) get no sound.')
R('store_notice', 'U', 'A storage notice shows', XR + ' H6 (line ' + L(XR, 'H6. ') + '); ' + SYS + ' section 11 (line ' + L(SYS, '| Open in another tab |') + ')', 'The notice that the game is open in another tab, or the screen for a save that cannot be read', 'rare', 'no',
  'One soft knock of a knuckle on a wooden shutter, single and plain, mid-low, dry and close, ends dead. No alarm, no voice, no music.',
  '0.3', 'one-shot', 1, 'could', '', 'open in another tab; save cannot be read', '',
  'From another reader\'s ground: both are screens (screens reader); keep one row. PROPOSAL: not the save-failed cue of row @save_fail@, because that cue must keep its one meaning. It could use the screens reader\'s general notice sound.')
R('save_delete', 'U', 'The save is deleted', SYS + ' section 11 Delete save confirm (line ' + L(SYS, '| Delete save confirm |') + ')', 'The second of the two confirms is given and the save is erased', 'rare', 'no',
  'A sheet of parchment torn in two slowly and the halves dropped, a long dry rip and a soft fall, mid pitch, dry and close, ends in quiet. No fire, no voice, no music.',
  '0.8', 'one-shot', 1, 'could', '', '', '', 'From another reader\'s ground: a Settings screen (screens reader); keep one row. PROPOSAL: it could share the Banish rip of row @banish@.')
