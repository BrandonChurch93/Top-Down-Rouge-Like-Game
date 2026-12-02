# Rows for groups M and X. Part of build_events.py (rider_sound_reader).
# In any text cell, @key@ is replaced by that row's number when the sheet is built.
import io
PLAN = '/tmp/lead_cite/tree/game-plan/'
SYS, XR, FEEL, BUILD, SPINE = ('GAME-PLAN-systems.md', 'GAME-PLAN-exact-rules.md', 'BALANCE-feel.md', 'BALANCE-build.md', 'SPINE.md')
_lines = {}
def L(fname, text):
    """Line number (as text) of the first line of a plan file that holds the text. Fails loudly if absent."""
    if fname not in _lines:
        with io.open(PLAN + fname, encoding='utf-8') as f:
            _lines[fname] = f.read().split('\n')
    for i, line in enumerate(_lines[fname]):
        if text in line:
            return str(i + 1)
    raise SystemExit('not found in %s: %s' % (fname, text))

OWN = '`Each weapon, evolution, mutation stage, chest moment and boss warning needs its own sound; the list covers them.`'
MEAN = '`The cues that carry meaning (boss warning, hurt, a save that failed, Collect) are the same every time and each also has a picture: a banner, an outline pulse, the save banner, the summary.`'
rows = []
def R(key, group, event, ref, when, often, says, like, length, loop, variants, tier, shares='', members='', old='', note=''):
    rows.append(dict(key=key, group=group, event=event, plan_ref=ref, when=when, how_often=often, plan_says_sound=says,
                     sounds_like=like, length_s=length, loop=loop, variants=variants, tier=tier, shares=shares,
                     members=members, old_cue=old, note=note))

NINE = 'Destrier; Giant Boar; War Wolf; Aurochs; Sabre Cat; War Bear; Wingless Drake; White Hart; Gryphon'
S13 = L(SYS, 'needs its own sound')
S13M = L(SYS, 'The cues that carry meaning')
HIT = L(SYS, 'A hit flashes the knight')
DEATH = L(SYS, 'a short death moment')

# ---------------- M: knight and mount ----------------
R('gal_hoof', 'M', 'Gallop, hoofed mounts',
  SYS + ' section 3 Steering and section 8 Mounts (lines ' + L(SYS, '| Destrier') + ' to ' + L(SYS, '| White Hart') + '); ' + FEEL + ' section 5 Speed control (line ' + L(FEEL, 'rider_stop_s') + ')',
  'All the time the knight rides at speed on a hoofed mount; it stops when input stops', 'constant', 'no',
  'A heavy war horse at a steady gallop on packed earth, four-beat iron-shod hoof falls, low and solid, with a light creak of saddle leather and a faint shift of plate armour, dry and close, even from start to end so it can repeat. No neigh, no voice, no music.',
  '2.0', 'loop', 1, 'must', '', 'Destrier; Giant Boar; Aurochs; White Hart', 'M01; M02; M07; M08',
  'PROPOSAL: one shared loop for the four hoofed bodies, pitched down by code for Giant Boar and Aurochs. STATED: the Destrier is the start mount, so this is the loop every player hears first. Start and stop are rows @start@ and @stop@. The loop join must be clean.')
R('gal_paw', 'M', 'Run, pawed mounts', SYS + ' section 8 Mounts (lines ' + L(SYS, '| War Wolf') + ', ' + L(SYS, '| Sabre Cat') + ', ' + L(SYS, '| War Bear') + ')',
  'All the time the knight rides at speed on a pawed mount', 'constant', 'no',
  'A very large beast running on padded paws over packed earth, soft heavy thuds in a rolling four-beat with a scratch of claws on grit, low and muffled, saddle leather creaking, dry and close, even so it can repeat. No growl, no voice, no music.',
  '2.0', 'loop', 1, 'should', '', 'War Wolf; Sabre Cat; War Bear', '',
  'PROPOSAL: one shared loop for the three pawed bodies, pitched down by code for the War Bear. First needed when the War Wolf is won (after the lord of LA2), so it is not in the first hours of play.')
R('gal_claw', 'M', 'Run, clawed mounts', SYS + ' section 8 Mounts (lines ' + L(SYS, '| Wingless Drake') + ', ' + L(SYS, 'wings folded') + ')',
  'All the time the knight rides at speed on a clawed mount', 'constant', 'no',
  'A heavy scaled beast running on taloned feet over packed earth and stone, hard claw clicks under a deep thud in a rolling beat, a dry scrape as each foot pulls free, saddle leather creaking, dry and close, even so it can repeat. No wing beat, no hiss, no voice, no music.',
  '2.0', 'loop', 1, 'should', '', 'Wingless Drake; Gryphon', '',
  'PROPOSAL: one shared loop for the two clawed bodies. STATED: the Gryphon rides on the ground with `wings folded`, so no wing sound. First needed after the lord of LA6.')
R('start', 'M', 'Push off from a standstill', FEEL + ' section 5 (line ' + L(FEEL, 'rider_stop_s') + ') `rider_accel_s`; ' + SYS + ' section 3 Steering (line ' + L(SYS, 'stands still') + ')',
  'Input begins after the mount stood still; it reaches speed in 0.08 s', 'per minute', 'no',
  'One hard dig of feet into packed earth with a snap of reins and a short push of breath from a large animal, low and quick, dry and close, ends clean into open air. No neigh, no voice, no music.',
  '0.4', 'one-shot', 2, 'should', '', NINE, 'M09',
  'PROPOSAL: one cue for all nine bodies; the loop under it carries the foot type. MEASURED: the push to speed is 0.08 s (5 ticks at 60 Hz), so the attack of the cue must sit in its first 0.05 s. Rate limit by code (not more than one each 0.5 s) for a player who taps.')
R('stop', 'M', 'Stop and settle', FEEL + ' section 5 (line ' + L(FEEL, 'rider_stop_s') + ') `rider_stop_s`; ' + SYS + ' section 3 Steering (line ' + L(SYS, 'stands still') + '); ' + SPINE + ' Shape (line ' + L(SPINE, 'The horse stops when there is no input') + ')',
  'Input ends; the mount stops in 0.06 s and the knight stands still', 'per minute', 'no',
  'A large animal pulls up short on packed earth, two feet skid and plant, saddle leather creaks once and a mail coat settles, low and soft, dry and close, ends in stillness. No snort, no voice, no music.',
  '0.5', 'one-shot', 2, 'should', '', NINE, 'M12',
  'PROPOSAL: one cue for all nine bodies. HIS: the horse stops when there is no input (' + SPINE + ' Shape), so this is heard often. Rate limit by code as row @start@.')
R('walk', 'M', 'Walk at a small stick tilt', FEEL + ' section 5 Speed control (heading at line ' + L(FEEL, '### Speed control, acceleration, and turn feel') + ')',
  'An analog stick held between the walk tilt and full tilt (touch stick or controller only)', 'per minute', 'no',
  'A heavy war horse at an unhurried walk on packed earth, slow separate iron-shod hoof falls with loose tack swaying, low and soft, dry and close, even so it can repeat. No neigh, no voice, no music.',
  '2.4', 'loop', 1, 'could', 'gal_hoof', '', '',
  'PROPOSAL: do not make this at first; slow the loop of the ridden body by code and judge it by ear. Make a true walk loop only if the slowed loop sounds wrong. Keyboard riders never hear it.')
R('turn', 'M', 'Sharp turn or facing flip', FEEL + ' section 5 (line ' + L(FEEL, 'facing_flip_s') + ') `facing_flip_s`',
  'The knight turns to face the other way; the flip takes 0.10 s', 'per second', 'no',
  'A quick twist of saddle leather and a scuff of one foot on grit as a rider wheels a mount round, short, mid pitch, dry and close, cut off at once. No voice, no music.',
  '0.25', 'one-shot', 3, 'could', '', '', 'M10',
  'PROPOSAL: quiet in the mix and rate limited, or left out; turns come every second in a dodge and a loud cue would tire. Listed because the plan has the flip as a timed event.')
R('idle', 'M', 'Standing still', SYS + ' section 3 Steering (line ' + L(SYS, 'stands still') + ')',
  'No input: the mount stands and the knight faces the last direction', 'per minute', 'no',
  'A large animal standing in harness: one slow breath out through the nose, a small shift of weight and a single clink of a bit ring, very quiet, low, dry and close, fades to nothing. No neigh, no voice, no music.',
  '1.5', 'one-shot', 2, 'could', '', '', 'M11',
  'PROPOSAL: played once after about 2 s of standing, then at long uneven gaps, never as a loop. Standing still is a state the plan has; the plan gives it no sound.')
R('crowd', 'M', 'The mount pushes through small enemies', FEEL + ' section 4 Crowd separation, mount push-through, and hit recoil (heading at line ' + L(FEEL, '### Crowd separation, mount push-through') + '); ' + SYS + ' section 3 Health (line ' + L(SYS, 'Small enemies yield to the mount') + ')',
  'The mount rides through a group of small enemies, which yield, and slows a little', 'per second', 'no',
  'A heavy animal shouldering through a press of bodies: dull padded bumps and a scrape of leather on cloth and bone, low and soft, dry and close, short and blunt. No cry, no blade, no voice, no music.',
  '0.3', 'one-shot', 3, 'could', '', '', '',
  'PROPOSAL: one quiet cue, rate limited to about two a second, so the push is felt without covering weapon hits. This is not damage to the rider (a contact hit uses row @hurt@).')
R('blocked', 'M', 'A heavy enemy blocks the mount', FEEL + ' section 4 (heading at line ' + L(FEEL, '### Crowd separation, mount push-through') + '); ' + SYS + ' section 3 Health (line ' + L(SYS, 'Small enemies yield to the mount') + ')',
  'The mount meets a heavy enemy head on and slides along its flank', 'per minute', 'no',
  'A horse breast-plate meets a braced wooden shield with one deep blunt knock and a short scrape as the two slide apart, low, dry and close, ends dead. No cry, no ring of steel, no voice, no music.',
  '0.4', 'one-shot', 2, 'could', '', '', '',
  'PROPOSAL: tells the player without looking that the way is shut. The plan shows it by the slide; no sound is stated.')
R('surface', 'M', 'Ground under the feet, by land', SPINE + ' Shape, table of lands (lines ' + L(SPINE, '| 1 | LA1') + ' to ' + L(SPINE, '| 8 | LA8') + ')',
  'A thin layer under the gallop loop that changes with the land ridden', 'constant', 'no',
  'A light layer of the ground itself under running feet, one for each land: grass and flagstone, forest litter, wet bog, loose sand, crusted snow, cinder on basalt, deep moss, polished marble; quiet, dry and close, even so it can repeat. No footfall of its own, no voice, no music.',
  '2.0', 'loop', 1, 'could', '', 'LA1 Borderland Keep; LA2 Blackwood Weald; LA3 Blighted Mire; LA4 Scorched Wastes; LA5 Frostpeak Pass; LA6 Ashen Citadel; LA7 Gloaming Glade; LA8 Highdawn Terrace', 'M01; M02; M03; M04; M05; M06',
  'PROPOSAL and a question for the lead (NOTES question 2): this one family row stands for a set of short ground loops laid under the three gallop loops, if the lead wants the floor heard. STATED by land_sound_reader (mail of 11:16 AM, Dec 2, 2026, not checked by me; its NOTES.md section 4 has the plan places): the floors are LA1 flagstones and dry grass, LA2 forest floor, LA3 mud and shallow water, LA4 sand, LA5 packed snow, LA6 basalt, LA7 moss, LA8 marble, and it proposes six families (hard stone, soft earth, wet, sand, snow, wood). So six loops would do for the eight lands. Without this row the gallop loops play the same in every land.')
R('hurt', 'M', 'The knight is hit', SYS + ' section 3 Health, hurt and safety (line ' + HIT + ') and section 13 (line ' + S13M + '); ' + XR + ' G1 (line ' + L(XR, 'G1. A hit takes health') + '); ' + FEEL + ' section 4 (line ' + L(FEEL, 'rider_hit_recoil_L') + ') and section 3 (line ' + L(FEEL, 'camera_shake_max_L') + ')',
  'Any hit that takes health: a strike, a shot, or contact damage on its timer. At most one in each 0.50 s (`safety_after_hit_s`); 0.75 s against a lord', 'per minute', 'yes ' + MEAN,
  'A hard blow lands on plate armour over padded leather: one dull iron clank with a short grunt of breath knocked out of a man, mid-low pitch, not bright, dry and close, over in a moment. No word, no scream, no music.',
  '0.35', 'one-shot', 1, 'must', '', '', 'M13',
  'STATED: a meaning cue, the same every time, so one take only and no pitch change by code. Its picture is the outline pulse. MEASURED timing to match: the recoil is 0.18 L over 0.12 s (8 ticks at 60 Hz), the camera punch is 0.14 L and dies in 0.22 s (14 ticks); the cue must hit on the first tick and be mostly gone by 0.25 s. The plan has no hit pause. The grunt is breath, not a word (BRIEF decision 5). STATED: controller rumble is given on hits.')
R('hurt_heavy', 'M', 'A heavy or crushing hit, added weight', SPINE + ' Words for sizes and strength (line ' + L(SPINE, 'Damage classes') + '); ' + FEEL + ' section 3 The camera (line ' + L(FEEL, 'camera_shake_max_L') + ')',
  'With row @hurt@, when the hit is of class Heavy (20%) or Crushing (35%), such as a boss slam; the shake is 0.20 to 0.28 L', 'per run', 'no',
  'A deep body thud under buckling plate, as if a rider were struck by a falling beam, very low with a short rattle of loose mail after it, dry and close, ends fast. No word, no scream, no music.',
  '0.5', 'one-shot', 1, 'should', '', '', 'M14',
  'PROPOSAL: a low layer played under row @hurt@, never in its place, so the hurt cue stays the same every time as the plan says. It must die within the 0.22 s shake decay plus a short tail. The boss slam itself is the boss reader\'s.')
R('revive_prompt', 'M', 'Zero health with a revive: the fight freezes', SYS + ' section 3 Death and the revive (line ' + L(SYS, 'the fight freezes and the revive prompt shows') + '); ' + XR + ' G1 (line ' + L(XR, 'G1. A hit takes health') + ')',
  'The lethal hit lands while a revive charge remains: play freezes on the last live frame and the prompt shows `Rise again` or `Fall`', 'per run', 'no',
  'One low stroke on a cracked iron bell heard through cloth, the ring choked off at once as if a hand closed on it, leaving a held breath of still air, low and dark, close, ends in silence. No heartbeat, no voice, no music.',
  '1.0', 'one-shot', 1, 'must', '', '', '',
  'PROPOSAL: all field sound stops on this frame (the fight is frozen) and this one cue marks it. The hurt cue of row @hurt@ plays first for the lethal hit. The prompt screen and its buttons are the screens reader\'s.')
R('rise', 'M', 'Rise again', SYS + ' section 3 Death and the revive (line ' + L(SYS, 'Rise again restores a share of health') + '); ' + XR + ' G2 (line ' + L(XR, 'G2. Rise again spends') + ')',
  'The player picks `Rise again`: health comes back, every enemy shot and mark is removed, near enemies are pushed back, a safety window starts', 'per run', 'no',
  'A deep breath drawn in, then a round burst of air rolling outward over the ground like a great door thrown open, with iron plate ringing once as a man stands; starts low and opens brighter, wide, ends in a short warm tail. No word, no choir, no music.',
  '1.5', 'one-shot', 1, 'must', '', '', '',
  'PROPOSAL: the burst must peak on the frame the enemies are pushed (radius `revive_push_radius_l`). STATED in BALANCE.md lines 1021, 1051, 1052 (outside my five files, read by grep only): revive health 0.50, safety 2.0 s, push radius 3.0 L, boss rest 2.0 s. The mount voice (rows @v_destrier@ to @v_gryphon@) may follow, quietly.')
R('rise_extra', 'M', 'Rise by the extra try (store build 1.1)', SYS + ' section 3 Death and the revive (line ' + L(SYS, 'extra_try_used') + '); ' + XR + ' line ' + L(XR, 'extra_try_used'),
  'The knight is raised by the second source, which exists only in the store build from version 1.1', 'rare', 'no',
  'Same sound as row @rise@. No voice, no music.',
  '1.5', 'one-shot', 1, 'could', 'rise', '', '',
  'STATED: `the knight is raised by one routine that takes its source`, so the same cue serves. No new sound. The offer at death and anything about the ad are in STORES.md section 11, which is the store reader\'s ground, not mine.')
R('death', 'M', 'Death moment', SYS + ' section 3 Death and the revive (line ' + DEATH + '); ' + XR + ' G1 (line ' + L(XR, 'G1. A hit takes health') + ')',
  'The lethal hit with no revive left, or the player picks `Fall`: `a short death moment (the knight falls, the mount rears), then the defeat screen`', 'per run', 'no',
  'An armoured man falls from a saddle: feet scrabble as a heavy animal rears, then a full suit of plate hits packed earth in one flat crash and a helmet rolls a little way and stops; low and heavy, dry and open, ends in stillness. No scream, no word, no music.',
  '1.8', 'one-shot', 1, 'must', '', '', 'M16',
  'UNKNOWN: my five files give the death moment no length; 1.8 s is my start value and must be cut to the animation. The mount voice (rows @v_destrier@ to @v_gryphon@) is laid over the rear. The Defeat screen cue is row @defeat@. Tone: no gore (' + SPINE + ' line ' + L(SPINE, 'Deaths look good without gore') + ').')
VWHEN = 'The rear in the death moment; the Mount won reveal; the pick in the Stable'
def voice(key, name, like, note):
    R(key, 'M', 'Voice of the ' + name, SYS + ' section 8 Mounts (line ' + L(SYS, '| ' + name) + '); section 3 (line ' + DEATH + '); section 11 Mount won (line ' + L(SYS, '| Mount won |') + ')',
      VWHEN, 'per run', 'no', like, '1.0', 'one-shot', 1, 'should', '', '', '', note)
voice('v_destrier', 'Destrier', 'A big war horse gives one sharp snort and a short rough whinny of alarm, chest deep, not shrill, dry and close, cut short. No human voice, no music.',
  'PROPOSAL: each of the nine bodies gets its own short voice (NOTES question 1). The Nov 27 list asked for `no horse scream` at defeat (M16); this is a snort and a short whinny, not a scream. The Destrier is heard at every defeat, so it is the first to make.')
voice('v_boar', 'Giant Boar', 'A huge boar gives one deep chesty grunt that breaks into a short harsh squeal, low and wet, dry and close, cut short. No human voice, no music.', 'PROPOSAL: own voice. Won from Castellan Vane (LA1), the first reveal a player sees.')
voice('v_wolf', 'War Wolf', 'A wolf the size of a horse gives one low rolling growl that ends in a single short bark, deep and dry, close, cut short. No howl, no human voice, no music.', 'PROPOSAL: own voice. No howl, so it is not mistaken for an enemy pack.')
voice('v_aurochs', 'Aurochs', 'A giant wild bull gives one long low bellow from deep in the chest, breathy at the end, very low, dry and open, fades fast. No human voice, no music.', 'PROPOSAL: own voice.')
voice('v_sabre', 'Sabre Cat', 'A great cat gives one rasping snarl that rises and snaps shut, mid pitch with a rough edge, dry and close, cut short. No human voice, no music.', 'PROPOSAL: own voice.')
voice('v_bear', 'War Bear', 'A very large bear gives one short heavy roar, more breath and chest than teeth, very low, dry and close, ends in a huff. No human voice, no music.', 'PROPOSAL: own voice.')
voice('v_drake', 'Wingless Drake', 'A large scaled beast gives one dry hiss that opens into a short cracked roar like stone grinding, low with a hot airy edge, dry and close, cut short. No fire blast, no human voice, no music.', 'PROPOSAL: own voice. It must not sound like any land 6 enemy; the enemy reader should check.')
voice('v_hart', 'White Hart', 'A great stag gives one hoarse roaring call, a low groan that lifts at the end, hollow and breathy, in open air with a faint far echo, fades. No human voice, no music.', 'PROPOSAL: own voice.')
voice('v_gryphon', 'Gryphon', 'A giant eagle-headed beast gives one hard high scream of a bird of prey with a low cat growl under it, bright on top and deep below, in open air, cut short. No wing beat, no human voice, no music.', 'PROPOSAL: own voice. The last mount of the game.')

# ---------------- X: mutations, relics, effects on the rider ----------------
GLOW = L(SYS, 'A new stage shows with a short glow')
def glow(key, el, first, stages, like):
    R(key, 'X', el + ' line: a new stage shows on the mount',
      SYS + ' section 7 When a stage shows (line ' + GLOW + '), The six lines (line ' + L(SYS, first) + ') and section 13 (line ' + S13 + ')',
      'A stage of the ' + el + ' line is gained (stage 1 a weapon of the element is carried, stage 2 it reaches rank 3, stage 3 it evolves): `A new stage shows with a short glow on the mount and a line on the card.`',
      'per run', 'yes ' + OWN, like, '0.9', 'one-shot', 1, 'should', '', stages, 'M17',
      'PROPOSAL: one cue for the three stages of this line, played a little lower and fuller by code at each stage, on the frame the glow starts. UNKNOWN: whether the glow plays on the card screen or on return to play; my files do not say. The plan words `needs its own sound` may mean each stage needs its own take here; if the lead reads it so, this row becomes three.')
glow('g_fire', 'Fire', 'Ember Hooves', 'Ember Hooves; Blazing Hooves; Scorched Earth', 'Four iron-shod hooves catch light at once: a soft whump of flame taking hold in dry straw and a quick hiss of sparks on stone, warm and low, close, dies to a faint crackle. No explosion, no voice, no music.')
glow('g_storm', 'Storm', 'Static Charge', 'Static Charge; Stormcrest; Living Lightning', 'A dry crackle runs along coarse hair from end to end, like wool rubbed in cold air, rising in pitch and ending in one small sharp snap, bright and thin, close. No thunder roll, no voice, no music.')
glow('g_steel', 'Steel', 'Forged Plate', 'Forged Plate; War Barding; Ironclad', 'Heavy iron plates slide over one another and lock down on leather with three quick dull clanks and a last tight buckle pull, low and solid, dry and close, ends dead. No ringing sword, no voice, no music.')
glow('g_blight', 'Blight', 'Blight Veins', 'Blight Veins; Plague Hide; Blightborn', 'Thick roots creep and tighten under bark with a slow dry creak, then a small soft pop like a seed pod splitting, low and dull, close, ends damp and quiet. No wet gore, no voice, no music.')
glow('g_frost', 'Frost', 'Frost Breath', 'Frost Breath; Rime Horns; Winter Crown', 'Ice forms fast over stone with a rising fine crackle and ends in one clean brittle tick, with a short cold breath of air under it, bright and thin, close, fades at once. No wind howl, no voice, no music.')
glow('g_holy', 'Holy', 'Halo', 'Halo; Wings of Light; Radiant Glory', 'One small bronze bowl struck softly with a felt beater, a warm round tone with a breath of air opening above it, mid pitch, not sharp, in a little stone room, rings for a moment and fades. No choir, no melody, no voice, no music.')

def MB(tag, first_stage_name):
    return (BUILD + ' Mount mutations (line ' + L(BUILD, '| ' + tag) + '); ' + SYS + ' section 7 The six lines (line ' + L(SYS, first_stage_name) + ') and section 13 (line ' + S13 + ')')
REPL = L(BUILD, 'a new stage replaces rather than adds')
R('fire1', 'X', 'Ember Hooves: flame trail behind the mount', MB('Fire 1: Ember Hooves', 'Ember Hooves'), 'While the mount travels: a thin trail of fire is laid under the rear hooves and lasts 1.0 s', 'constant', 'yes ' + OWN,
  'A thin line of small flames licking along dry ground just behind running hooves, a light steady crackle with stray spark ticks, mid-high and soft, dry and close, even so it can repeat. No roar, no hoof falls, no voice, no music.',
  '2.0', 'loop', 1, 'should', '', '', 'M19', 'PROPOSAL: a quiet loop that starts and stops with travel, faded in over about 0.1 s. Burn ticks on enemies get no sound of their own. It sits under the gallop loop.')
R('fire2', 'X', 'Blazing Hooves: wider flame trail', MB('Fire 2: Blazing Hooves', 'Ember Hooves'), 'While the mount travels: a wider trail that lasts 1.5 s', 'constant', 'yes ' + OWN,
  'A hand-wide strip of flame running along dry ground behind hooves, a fuller crackle with a soft steady rush of burning air, mid pitch, warm, dry and close, even so it can repeat. No explosion, no hoof falls, no voice, no music.',
  '2.0', 'loop', 1, 'should', '', '', '', 'PROPOSAL: replaces row @fire1@ at stage 2 (STATED: `a new stage replaces rather than adds the old version of the same component`, ' + BUILD + ' line ' + REPL + '). If credits are short, use row @fire1@ louder and lower by code and share the cue.')
R('fire3', 'X', 'Scorched Earth: broad lasting flame trail', MB('Fire 3: Scorched Earth', 'Ember Hooves'), 'While the mount travels: a broad trail that lasts 3.0 s', 'constant', 'yes ' + OWN,
  'A broad band of ground burning behind a rider, a low steady roar of flame over deep crackle and the tick of scorched stones, low and full, dry and open, even so it can repeat. No explosion, no hoof falls, no voice, no music.',
  '2.5', 'loop', 1, 'should', '', '', '', 'PROPOSAL: replaces row @fire2@ at stage 3. The trail outlives the rider\'s passing by 3.0 s, so fade the loop out over the trail life after the mount stops.')
R('storm1', 'X', 'Static Charge: sparks jump to near foes', MB('Storm 1: Static Charge', 'Static Charge'), 'While galloping at 3.2 L/s or more for 0.35 s: each 0.25 s scan, Shock is put on near foes (each foe again after 2.0 s)', 'many per second', 'yes ' + OWN,
  'A tiny hard static snap, like a spark jumping from a finger to an iron latch, very short, bright and dry, close, no tail. No thunder, no hum, no voice, no music.',
  '0.15', 'one-shot', 3, 'should', '', '', 'M20', 'PROPOSAL: at most one cue for each 0.25 s scan however many foes are shocked, three takes with pitch varied by code. The Shock mark on the foe is the weapon reader\'s if weapons share it.')
R('storm2', 'X', 'Stormcrest: an arc strikes the nearest foe', MB('Storm 2: Stormcrest', 'Static Charge'), 'Every 5.0 s, if a foe is within 3.25 L', 'per minute', 'yes ' + OWN,
  'One short crooked crack of lightning leaping a few paces from a mane to a body, a sharp tearing snap with a brief sizzle after it, bright with a hard middle, close and dry, ends fast. No thunder roll, no rain, no voice, no music.',
  '0.5', 'one-shot', 2, 'should', '', '', 'M20', 'PROPOSAL: two takes, as it is heard about twelve times a minute. Row @storm1@ stays beside it (STATED: `Retain gallop Shock`).')
R('storm3', 'X', 'Living Lightning: the arc chains to two more foes', MB('Storm 3: Living Lightning', 'Static Charge'), 'Every 5.0 s: the arc of row @storm2@ jumps on to up to 2 more foes', 'per minute', 'yes ' + OWN,
  'One sharp crack of lightning followed at once by two smaller snaps skipping away, each a little higher and further off, with a brief sizzle at the end, bright, close then moving off, ends fast. No thunder roll, no rain, no voice, no music.',
  '0.7', 'one-shot', 2, 'should', '', '', '', 'PROPOSAL: replaces row @storm2@ at stage 3. If code can time it, build it from row @storm2@ plus two short jump snaps so each snap lands on its jump; then this row is only the jump snap (0.2 s).')
R('steel1', 'X', 'Forged Plate: the ram draws blood', MB('Steel 1: Forged Plate', 'Forged Plate'), 'The mount at 3.2 L/s or more touches a foe: Bleed is applied (the same foe again after 1.0 s)', 'many per second', 'yes ' + OWN,
  'The edge of a forged iron chest-plate clips a body in passing, a short hard knock with a quick scrape of metal, mid-low, dry and close, no ring. No blade swing, no cry, no voice, no music.',
  '0.2', 'one-shot', 3, 'should', '', '', 'M20', 'PROPOSAL: three takes, pitch varied by code, at most four a second in a crowd. It takes the place of row @crowd@ while it plays.')
R('steel2', 'X', 'War Barding: contact strikes the foe', MB('Steel 2: War Barding', 'Forged Plate'), 'The mount touches a foe at any speed: a hit is dealt (it shares the contact timer of row @steel1@)', 'many per second', 'yes ' + OWN,
  'A full coat of horse armour slams into a body, a deep flat iron thud with a rattle of plates settling, low and heavy, dry and close, ends dead. No blade ring, no cry, no voice, no music.',
  '0.25', 'one-shot', 3, 'should', '', '', '', 'PROPOSAL: replaces row @steel1@ once stage 2 is held (STATED: `at riding speed one event both hits and Bleeds`). Same rate limit.')
R('steel3', 'X', 'Ironclad: a push pulse when the knight is hit', MB('Steel 3: Ironclad', 'Forged Plate'), 'A hit that takes rider health releases a pulse 1.75 L wide that pushes foes back; ready again after 8.0 s', 'per minute', 'yes ' + OWN,
  'A great iron shield struck from inside like a gong with the ring stopped short, throwing a blunt ring of air outward, low and broad with a hard start, dry and open, ends in a short dull hum. No explosion, no voice, no music.',
  '0.6', 'one-shot', 1, 'should', '', '', '', 'PROPOSAL: fires on the same frame as the hurt cue (row @hurt@), so it must start a few hundredths of a second later or sit lower, never covering it: hurt is a meaning cue.')
R('blight1', 'X', 'Blight Veins: contact rots the foe', MB('Blight 1: Blight Veins', 'Blight Veins'), 'The mount touches a foe: Rot is applied', 'many per second', 'yes ' + OWN,
  'A soft damp brush of something spoiled against cloth, a short dull rasp with one tiny bubble, low and muffled, close, no tail. No splash, no gore, no voice, no music.',
  '0.2', 'one-shot', 2, 'could', '', '', 'M20', 'PROPOSAL: very quiet and rate limited to about two a second; with a Steel stage also held, play only the Steel contact cue and leave this out.')
R('blight2', 'X', 'Plague Hide: a rot puff when the knight is hit', MB('Blight 2: Plague Hide', 'Blight Veins'), 'A hit on the rider releases a puff 1.70 L wide that rots foes; ready again after 4.0 s', 'per minute', 'yes ' + OWN,
  'A dry puffball bursts: one soft hollow pop and a spreading hiss of fine dust, low and dull, close, the hiss thins out and is gone. No wet splash, no cough, no voice, no music.',
  '0.6', 'one-shot', 1, 'should', '', '', '', 'PROPOSAL: fires with the hurt cue (row @hurt@); keep it under that cue as row @steel3@.')
R('blight3', 'X', 'Blightborn: a rotted foe bursts as it dies', MB('Blight 3: Blightborn', 'Blight Veins'), 'A foe with Rot dies: it bursts and spreads Rot to near foes (ready again after 0.50 s)', 'per second', 'yes ' + OWN,
  'A swollen seed pod splits open with a short dull thump and scatters a dry patter of spores, low with a soft middle, close, ends in a faint hiss. No wet gore, no cry, no voice, no music.',
  '0.4', 'one-shot', 3, 'should', '', '', '', 'PROPOSAL: three takes with pitch varied by code; the 0.50 s rearm already limits it to two a second. Enemy death sounds are the enemy reader\'s; this is laid over them.')
R('frost1', 'X', 'Frost Breath: a cone of cold from the mount', MB('Frost 1: Frost Breath', 'Frost Breath'), 'Every 4.0 s: a cone 1.6 L long puts Chill on foes in it', 'per minute', 'yes ' + OWN,
  'A large animal blows one hard breath of freezing air, a short airy rush with fine ice grit in it, mid-high and soft edged, close, thins to nothing. No roar, no wind howl, no voice, no music.',
  '0.6', 'one-shot', 2, 'should', '', '', 'M20', 'PROPOSAL: two takes; heard fifteen times a minute, so keep it soft.')
R('frost2', 'X', 'Rime Horns: a longer cone of cold', MB('Frost 2: Rime Horns', 'Frost Breath'), 'Every 4.0 s: a cone 2.5 L long puts two Chill stacks on foes', 'per minute', 'yes ' + OWN,
  'A longer colder breath driven through a rack of ice-crusted horn, an airy rush with a faint glassy rattle along it, mid pitch, close then reaching out, thins to nothing. No roar, no wind howl, no voice, no music.',
  '0.8', 'one-shot', 2, 'should', '', '', '', 'PROPOSAL: replaces row @frost1@ at stage 2. If credits are short, share row @frost1@ and stretch it by code.')
R('frost3', 'X', 'Winter Crown: the breath that freezes', MB('Frost 3: Winter Crown', 'Frost Breath'), 'Every 4.0 s: a cone 3.6 L long; small foes in it are frozen, others take two Chill stacks', 'per minute', 'yes ' + OWN,
  'A wide blast of winter air rolls out and the ground it crosses crackles white, an airy rush ending in a spread of fine brittle ticks, bright on top with a low push under it, open, fades. No roar, no wind howl, no voice, no music.',
  '1.0', 'one-shot', 2, 'should', '', '', '', 'PROPOSAL: replaces row @frost2@ at stage 3. The foes that freeze use row @freeze@ on the same frame.')
R('holy1', 'X', 'Halo: a kill heals the knight', MB('Holy 1: Halo', 'Halo'), 'A credited kill heals 0.40 HP, held to `mutation_heal_cap_per_s`', 'many per second', 'yes ' + OWN,
  'A single soft warm note like a fingertip on the rim of a small bronze bowl, round, mid-high, very gentle, in a small stone room, fades in a moment. No choir, no melody, no voice, no music.',
  '0.3', 'one-shot', 2, 'could', '', '', 'M20', 'PROPOSAL: kills come many a second, so play it at most once each 2 s and only when health was truly gained. It could be left silent; the plan words `needs its own sound` are why it has a row.')
R('holy2', 'X', 'Wings of Light: a wing sweep pushes small foes', MB('Holy 2: Wings of Light', 'Halo'), 'Every 6.0 s: a sweep on each flank pushes near small foes outward', 'per minute', 'yes ' + OWN,
  'Two great wings open once, a broad soft beat of air like a heavy banner snapped out, with a faint warm shimmer riding on it, low and wide, open, ends in moving air. No bird cry, no choir, no voice, no music.',
  '0.7', 'one-shot', 2, 'should', '', '', '', 'PROPOSAL: two takes; ten a minute.')
R('holy3', 'X', 'Radiant Glory: a flash smites the strongest foes', MB('Holy 3: Radiant Glory', 'Halo'), 'Every 10.0 s: a flash strikes up to 3 of the strongest foes in view with Smite', 'per minute', 'yes ' + OWN,
  'One large bronze bell struck once in a stone hall, a bright warm bloom that swells for a moment and falls away, with three faint hard taps inside the swell, full and round, a hall, rings out briefly. No choir, no melody, no voice, no music.',
  '0.9', 'one-shot', 1, 'should', '', '', '', 'STATED: `with flashing Off no cue is a bright flash` (' + SYS + ' line ' + S13M + '), so the picture softens while this sound stays. STATED: `Keep Halo and the wing sweep`, so rows @holy1@ and @holy2@ go on beside it.')
R('freeze', 'X', 'A foe freezes into ice', SYS + ' section 4 Status effects (line ' + L(SYS, 'Winter Crown (small foes), Stillwater Phial') + '); ' + BUILD + ' Statuses and crowd control (line ' + L(BUILD, 'status_freeze_s') + ') and Pickups (line ' + L(BUILD, '| Stillwater Phial') + ')',
  'Winter Crown or the Stillwater Phial freezes foes (a weapon can too)', 'per second', 'no',
  'Water snaps to ice around a body: one fast rising crackle that ends in a hard glassy clack, bright and brittle, dry and close, no tail. No shatter, no wind, no voice, no music.',
  '0.3', 'one-shot', 3, 'should', '', '', '', 'From another reader\'s ground: Freeze also comes from weapons, so weapon_sound_reader may hold this row; keep one. Listed here because two of my events (rows @frost3@ and @phial@) cause it. PROPOSAL: one cue a frame however many foes freeze.')
R('crit', 'X', 'Critical hit', BUILD + ' Critical hits and Luck (heading at line ' + L(BUILD, '## Critical hits and Luck') + '); ' + SYS + ' The 12 relics (line ' + L(SYS, "| Gambler's Bones") + ')',
  "A weapon hit rolls a critical hit (the chance is raised by Gambler's Bones); damage is multiplied by `crit_damage_mult`", 'many per second', 'no',
  'A short sharp crack like a hammer splitting a dry bone, with a tiny bright ring of steel on top, mid-high, dry and close, no tail. No voice, no music.',
  '0.15', 'one-shot', 2, 'could', '', '', '', 'From another reader\'s ground: a layer on a weapon hit, so weapon_sound_reader may hold it; keep one. Listed because the rule is in ' + BUILD + '. PROPOSAL: rate limit to about four a second.')
R('relics', 'X', 'A relic is taken or ranked up', SYS + ' The 12 relics (heading at line ' + L(SYS, '### The 12 relics') + '); ' + BUILD + ' Relics (heading at line ' + L(BUILD, '## Relics') + ')',
  'A relic card is picked at a level-up, or a chest gives a relic rank', 'per run', 'no',
  'Same sound as row @card_pick@ (a card is picked) or row @chest_lock@ (a chest item locks in). No voice, no music.',
  '0.4', 'one-shot', 1, 'could', 'card_pick; chest_lock', "Whetstone; Barding; Gilded Spurs; Quiver; Hourglass; Grimoire; Reliquary; Fletching; Troll's Heart; Lodestone; Gambler's Bones; Scholar's Crown", '',
  'STATED: the plan line on own sounds names weapons, evolutions, mutation stages, chest moments and boss warnings, not relics. MEASURED by my reading: all twelve relics are passive changes and none has a moment of its own in play. So no new sound: this family row only records that the twelve were checked.')
