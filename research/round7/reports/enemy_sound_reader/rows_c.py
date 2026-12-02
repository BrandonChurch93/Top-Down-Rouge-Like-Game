# Rows of the enemy sound sheet, part C: the seven land rules, and the cards of elite and giant forms
# that stand in ENEMIES-behaviours.md. ASCII only. Members are roster entry numbers.
BEH = 'ENEMIES-behaviours.md'
ROS = 'ENEMIES-rosters.md'
NV = ' No voice, no music.'
ROWS = []
def R(tag, event, ref, when, often, says, like, length, variants, tier, members, old='', note='', loop='one-shot', shares=(), group='E'):
    ROWS.append(dict(tag=tag, group=group, event=event, ref=ref, when=when, often=often, says=says, like=like,
                     length=str(length), loop=loop, variants=variants, tier=tier, members=members, old=old, note=note, shares=list(shares)))
CAP = ' Frequency: `### Land rule caps and frequency (D36)` (line 521).'

R('briar_tell', 'Briar Snags: a root patch uncurls', BEH + ', `#### Briar Snags, LA2 Swarmer, Skirmisher and Splitter`, Tell (line 540)',
  'After a carrier\'s attack a broken amber root circle 0.90 L across grows for 0.60 s; it slows the rider for 2.00 s and does not hurt',
  'per minute', 'yes `Sound: a light wood creak distinct from the attack.`',
  'Thin roots uncurl across the ground: a light, slow creak of green wood with a soft rustle of fibres. Quiet, close and gentle.' + NV,
  0.6, 2, 'should', [13,16,18], '', 'Family: the three carriers of the LA2 land rule. 4 to 7 starts in a crowd minute.' + CAP)
R('bile_tell', 'Lingering Bile: a pool forms', BEH + ', `#### Lingering Bile, LA3 Flanker, Skirmisher and Sapper`, Tell (line 551)',
  'After a carrier\'s hit a ring 1.00 L across fills inward for 0.60 s',
  'per minute', 'yes `Sound: low sizzle.`',
  'A pool forms on wet ground: a low, soft sizzle that swells over half a second, with a few thick bubbles. Dull and close.' + NV,
  0.6, 2, 'should', [26,28,29], '', 'Family: the three carriers of the LA3 land rule. 3 to 5 starts in a crowd minute.' + CAP)
R('bile_live', 'Lingering Bile: the live pool', BEH + ', `#### Lingering Bile, LA3 Flanker, Skirmisher and Sapper`, Strike (line 553)',
  'The pool is live for 2.50 s and bubbles inside a solid rim',
  'per minute', 'no',
  'A shallow pool bubbles on mud: a steady low sizzle with slow thick bubbles breaking, quiet and close, made to loop.' + NV,
  2.5, 1, 'could', [26,28,29], '', 'Family: the three carriers. At most two live (`LandRule.LingeringBileCap` = 2). The elite reader may hold the same pool for elite carriers; one sound serves both.', loop='loop')
R('ridge_tell', 'Sand Ridges: a ridge gathers and sets', BEH + ', `#### Sand Ridges, LA4 Flanker, Heavy Shieldbearer and Charger`, Tell and Strike (lines 562 and 564)',
  'A broken tan bracket bounds a ridge 1.50 L long for 0.70 s, grains run inward, then it packs into a solid crest for 2.00 s',
  'per minute', 'yes `soft dry rattle, distinct from the parent attack`',
  'Sand grains run together into a line: a soft, dry rattle like sand poured onto paper, rising a little, then a short packed thud as it sets hard. Dry and close.' + NV,
  0.9, 2, 'should', [38,39,42], '', 'Family: the three carriers of the LA4 land rule. 3 to 5 starts in a crowd minute.' + CAP)
R('ridge_crumble', 'Sand Ridges: the ridge crumbles', BEH + ', `#### Sand Ridges, LA4 Flanker, Heavy Shieldbearer and Charger`, Recovery (line 565)',
  'After 2.00 s the crest breaks inward and the grains slump in 0.30 s',
  'per minute', 'no',
  'A low wall of packed sand gives way: a short dry slump and a hiss of grains spreading flat. Quiet and close.' + NV,
  0.3, 1, 'could', [38,39,42], '', 'Family: the three carriers. Tells the rider the way is open again.')
R('shards_tell', 'Shatter Shards: the ice tightens', BEH + ', `#### Shatter Shards, LA5 Flanker, Skirmisher and Sapper`, Tell (line 573)',
  'Three narrow lines sweep out from the end point of a carrier\'s attack for 0.75 s',
  'per minute', 'yes `Sound: pause then a distinct brittle crackle.`',
  'A short silence, then ice tightening: a brittle crackle that runs outward three ways, bright and thin, held at its end. Cold and close.' + NV,
  0.75, 2, 'should', [50,52,53], '', 'Family: the three carriers of the LA5 land rule. 3 to 5 starts in a crowd minute.' + CAP)
R('shards_fly', 'Shatter Shards: three shards fly', BEH + ', `#### Shatter Shards, LA5 Flanker, Skirmisher and Sapper`, Strike and Recovery (lines 575 and 576)',
  'Three shards fly up to 2.30 L in 0.50 s along their lines and leave ice dust where they stop',
  'per minute', 'no',
  'Three ice splinters shoot out at once: a tight triple whistle and three small glassy ticks as they stop and break. Bright and quick.' + NV,
  0.6, 2, 'should', [50,52,53], '', 'Family: the three carriers.')
R('cinder_tell', 'Cinder Fall: the ash gathers heat', BEH + ', `#### Cinder Fall, LA6 Flanker, Heavy Shieldbearer and Charger`, Tell (line 584)',
  'Where a carrier fell a ring 0.70 L in radius fills outward through ember points for 0.85 s',
  'per minute', 'yes `Sound: dry low hiss then a single raised crack.`',
  'Hot ash settles after a fall: a dry, low hiss for most of a second, then one raised crack like a hot stone splitting. Close and dry.' + NV,
  0.85, 2, 'should', [62,63,66], '', 'Family: the three carriers of the LA6 land rule. 3 to 6 starts in a crowd minute.' + CAP)
R('cinder_pulse', 'Cinder Fall: the heat spills', BEH + ', `#### Cinder Fall, LA6 Flanker, Heavy Shieldbearer and Charger`, Strike (line 586)',
  'One pulse of 0.12 s inside the ring, then sparks collapse and ash drops',
  'per minute', 'yes `One low impact key as heat spills`',
  'Heat spills out in one pulse: a low, soft thump with a short rush of hot air and a few sparks ticking out. Dull, close and quick.' + NV,
  0.4, 2, 'should', [62,63,66], '', 'Family: the three carriers. The plan\'s `impact key` is read as a sound and a picture beat; if it is a picture alone, the row still stands as the landing of the pulse.')
R('glamour_appear', 'Fae Glamour: a false copy threads in', BEH + ', `#### Fae Glamour, LA7 Flanker, Skirmisher and Splitter`, Tell (line 595): `GlamourAppear` 0.25 s',
  'A thin teal-white outline of the carrier draws itself in 0.25 s, with no shadow and no danger mark',
  'per minute', 'no',
  'A false image draws itself in the air: a faint, quick shimmer like fine threads pulled through silk, rising slightly. Very quiet and airy, natural not electronic.' + NV,
  0.3, 2, 'could', [74,76,78], '', 'Family: the three carriers of the LA7 land rule. 4 to 8 copy starts in a crowd minute.' + CAP + ' The bodies are `PROPOSAL, to be drawn`.')
R('glamour_step', 'Fae Glamour: the carrier steps to its copy', BEH + ', `#### Fae Glamour, LA7 Flanker, Skirmisher and Splitter`, Tell (line 595): `GlamourStep` 0.22 s',
  'Taut teal ribbons join the real body to the outline and it steps across in 0.22 s',
  'per minute', 'yes `On the first step key, a quiet dry thread-snap` and `No danger fill, arrow or impact sound.`',
  'One quiet, dry snap of a taut thread, with a faint flutter of ribbon after it. Small and close.' + NV,
  0.25, 2, 'should', [74,76,78], '', 'Family: the three carriers. The plan forbids an impact sound here; keep it small. 3 to 5 shifted releases in a crowd minute.')
R('glamour_pop', 'Fae Glamour: the copy is popped', BEH + ', `#### Fae Glamour, LA7 Flanker, Skirmisher and Splitter`, Strike and Recovery (lines 597 and 598): `GlamourDissolve` 0.20 s',
  'A weapon or the rider\'s body touches the copy; its threads break outward and fade in 0.20 s',
  'per minute', 'no',
  'A false image comes apart: a soft puff of air and a few fine threads breaking, gone in a fifth of a second. Very light.' + NV,
  0.2, 2, 'should', [74,76,78], '', 'Family: the three carriers. Rewards the sweep the land asks for (' + ROS + ' line 710).')
R('file_march', 'Geometric Formation: a file marches in step', BEH + ', `#### Geometric Formation, LA8 Swarmer, Skirmisher and Charger`, When, Wind-up and Strike (lines 605, 607 and 608)',
  'Up to three bodies in a straight file, 0.80 L apart, march at Walk inside a broken ivory bracket',
  'per minute', 'no',
  'A file of stone figures marching in step on marble: slow, even, hard footfalls falling together, each a clipped knock with a faint bronze ring. Steady, made to loop.' + NV,
  2, 1, 'could', [85], '', 'One body marches in files; the other two carriers of the LA8 land rule use their own attack rows on the grid. 4 to 8 starts in a crowd minute.' + CAP + ' The body is `PROPOSAL, to be drawn`.', loop='loop')

# ---- Cards of the elite form of each behaviour (group L) and of the giant form (group B).
EL = 'A card of the elite form of a regular behaviour; it stands in my file, so it is listed here. The bodies that take the elite form are set outside my three files, so members is blank. PROPOSAL: no new sound; the regular\'s sound played lower and a little slower by the code.'
def L(tag, event, line, when, says, like, length, shares, tier='could', note=EL):
    R(tag, event, BEH + ', `#### ' + event + '`, Tell (line %d)' % line, when, 'per minute', says, like, length, 1, tier, None, '', note, shares=shares, group='L')
L('el_raking', 'Raking Pair, elite Swarmer', 93, 'Two cones of 0.76 s one after the other, the second turned 35 degrees',
  'yes `same Hook crescent and breath/rasp each time`',
  'A sharp breath in, then an iron blade scraped once along a shield rim: a dry metal rasp, deeper and fuller than a common soldier\'s. Close, ends held tight. No words, no music.', 0.76, ['hook_wu_blade', 'hook_wu_claw'])
L('el_crossing', 'Crossing Pair, elite Pack Flanker', 142, 'Two charge lanes of 0.85 s, the second from where the first landed',
  'yes `claws rasp and clipped bark each time`',
  'Claws scrape once on hard ground as a large hound crouches, then one clipped bark, lower and heavier than a common hound\'s. Dry and tense. No howl, no music.', 0.85, ['cutin_wu_hound', 'cutin_wu_soft', 'cutin_wu_wheel'])
L('el_braced', 'Braced Shove, elite Heavy Shieldbearer', 180, 'A 90-degree cone shown for 1.00 s',
  'yes `Sound: deeper version of the plate rasp and low grunt.`',
  'Very heavy iron plates grind as a great shield is drawn back, with one deep grunt from a huge chest. Slower and lower than a common soldier\'s. No words, no music.', 1.0, ['shove_wu_metal', 'shove_wu_wood', 'shove_wu_stone'])
L('el_turnback', 'Turnback Ram, elite Telegraphed Charger', 217, 'A lane out for 1.00 s, then a lane back for 0.90 s, each locked apart',
  'yes `First uses rasp or grind and snort; the fresh snort in the return tells the rider it is not just a skid.`',
  'One hard, wet snort of breath forced through the nose of a very large animal, short and forceful, on its own. Close and dry. No words, no music.', 0.4, ['ram_wu_iron', 'ram_wu_hoof'], tier='should',
  note='A card of the elite form. The first lane uses the regular Ram wind-up (rows in shares_cue_with). The return needs the snort alone, which the regular sound does not hold apart: one new short sound. Members blank: the bodies that take the elite form are set outside my three files.')
L('el_fan', 'Fan Shot, elite Skirmisher', 255, 'Three bolt lines rise together for 0.92 s',
  'yes `ratchet click, tense string, forked glint`',
  'A ratchet click, then a heavy bowstring drawn tight: a rising creak of cord and wood under strain, lower and longer than a common bow\'s, held at the top. No release, no voice, no music.', 0.92, ['bolt_wu_string'])
L('el_deepfuse', 'Deep Fuse, elite Sapper', 292, 'A ring of 1.80 L radius closes for 1.25 s',
  'yes `Rising fuse hiss and a short deep crackle`',
  'A thick fuse burns down: a steady hiss of sparks that rises, then a short deep crackle, cut off at its highest point. Lower and longer than a common fuse. No bang, no voice, no music.', 1.25, ['fuse_wu_fire', 'fuse_wu_gas', 'fuse_wu_ice'])
L('el_snap', 'Elite Shell Snap, elite Splitter', 330, 'A clamp box shown for 0.90 s',
  'yes `Sound: dry crack and deeper short rattle.`',
  'A big hard shell is pulled open against its spring: one dry crack, then a deeper, short rattle of the two halves. Close, dry and tense.' + NV, 0.9, ['snap_wu'])
L('el_brood', 'Backlog Brood, elite Splitter on death', 352, 'Birth circles for 0.60 s, then a second set for 0.75 s at a new point',
  'yes `Two separate split or chitter cues, the second quieter from beneath the crust.`',
  'A hollow shell splits along its seams with a branch-like crack and a scuttle of small feet; the same again a moment later, quieter, as if from under a crust.' + NV, 0.8, ['split_shell', 'split_brood'],
  note=EL + ' The second play is the same sound made quieter by the code.')
L('el_rankraise', 'Rank Raise, elite Summoner', 378, 'Broken neutral circles turn for 1.20 s',
  'yes `Low call and one answering tap per spot, each distinct from a damaging ritual chime.`',
  'One low, rough call from deep in a chest with no words, longer and lower than a common caster\'s, ended by a staff set down on the ground. Close and dry. No music.', 1.2, ['raise_call', 'raise_tap'])
L('el_ringrank', 'Fairy-ring Rank Raise, LA7 elite Summoner', 400, 'A ring of 1.40 L radius closes for 1.20 s',
  'yes `High rising chime and decisive sharp snap.`',
  'A ring of small glass chimes rising high and fast for one second, ended by one hard, sharp snap. Bright, cold and close. No melody, no voice, no music.', 1.3, ['ring_chime'])
L('el_marching', 'Marching Rally, elite War Banner', 426, 'A broken outline 3.00 L in reach unfolds for 0.92 s',
  'yes `Drawn breath and low two-note horn or chant.`',
  'A deep breath drawn in, then two low notes blown on a bone war horn, the second a step below the first, rough and steady. Outdoors, ends cleanly. No melody beyond the two notes, no music.', 1.1, ['rally_horn', 'rally_chant'], tier='should',
  note='A card of the elite form. The plan asks for two notes where the regular has one, so this is one new sound; it must stay apart from the boss arrival horn (line 38). Members blank: the bodies that take the elite form are set outside my three files.')
L('el_echodive', 'Echo Dive, elite Flier', 452, 'A ring for 1.12 s, then a new ring for 1.00 s',
  'yes `Wing hiss and claw click each time`',
  'Large wings fold for a stoop: one hiss of air over wing edges rising in pitch, then a sharp click of claws. Lower and fuller than a common flier\'s. No screech, no music.', 1.12, ['dive_wu'])
L('el_doublebreak', 'Double Break, elite Burrower', 478, 'A strip for 1.10 s, then a second strip for 0.90 s turned 90 degrees',
  'yes `Sound: grit and root pop; the second starts a new grit cue from the new seam, never silently repeats.`',
  'The ground strains from below: stones grind, grit trickles and roots pop as a crack runs along the surface. Lower and longer than a common one.' + NV, 1.1, ['erupt_wu'],
  note=EL + ' The plan wants the sound started afresh at the second seam.')
GI = 'A move a giant inherits from a regular behaviour; it stands in my file, so it is listed here. Which giants use it is in ENEMIES-bosses.md (the elite and boss reader), so members is blank. PROPOSAL: the regular\'s sound played lower by the code unless the lead\'s ruling for group B gives it a sound of its own.'
def G(tag, event, line, when, says, like, length, shares):
    R(tag, event, BEH + ', `#### ' + event + '`, Tell (line %d)' % line, when, 'per minute', says, like, length, 1, 'should', None, '', GI, shares=shares, group='B')
G('gi_hook', 'Giant Hook, inherited giant Swarmer move', 104, 'A cone shown for 0.90 s',
  'yes `short breath and deep cleaver rasp or matching skin sound`',
  'A short breath from a huge chest, then a very large iron blade scraped along stone: a deep, slow metal rasp. Close and heavy, ends held tight. No words, no music.', 0.9, ['hook_wu_blade', 'hook_wu_claw'])
G('gi_cutin', 'Giant Cut-in, inherited giant Pack Flanker move', 153, 'A charge lane shown for 0.90 s',
  'yes `Low rasp and one short bark or hound snarl.`',
  'Great claws drag once across hard ground, a low heavy rasp, then one short snarl from a very large hound. Close and tense. No howl, no music.', 0.9, ['cutin_wu_hound'])
G('gi_shove', 'Giant Shield Shove, inherited giant Heavy Shieldbearer move', 191, 'A fixed cone shown for 0.90 s',
  'yes `Sound: heavy plate or bark rasp and low grunt.`',
  'A giant shield of thick plate is hauled back: a long, heavy grind of iron on iron with one very low grunt. Slow and close. No words, no music.', 0.9, ['shove_wu_metal', 'shove_wu_wood'])
G('gi_ram', 'Giant Ram, inherited giant Telegraphed Charger move', 228, 'A charge lane shown for 1.00 s',
  'yes `Sound: big rasp, then one low snort or growl.`',
  'A huge body rakes the ground: one long, heavy scrape that throws stones, then a single low snort like a bellows. Close and weighty, held at the end. No words, no music.', 1.0, ['ram_wu_iron', 'ram_wu_hoof'])
