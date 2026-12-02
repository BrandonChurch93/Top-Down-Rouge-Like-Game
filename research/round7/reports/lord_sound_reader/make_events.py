#!/usr/bin/env python3
# Builds events.tsv (group D, the eight lords) from attacks.psv and the rows written below.
# Every plan phrase put into plan_says_sound is checked to be an exact substring of the plan file.
import re, sys
SRC = '/tmp/lead_cite/tree/game-plan/ENEMIES-lords.md'
BOSSES = '/tmp/lead_cite/tree/game-plan/ENEMIES-bosses.md'
src = open(SRC, encoding='utf-8').read()
bosses = open(BOSSES, encoding='utf-8').read()
F = '`ENEMIES-lords.md`'
NV = ' No voice, no music.'

LORD = {
 'V': ('Castellan Vane', '## Borderland Keep: Castellan Vane', 'LA1'),
 'W': ('The Horned Warden', '## Blackwood Weald: The Horned Warden', 'LA2'),
 'B': ('The Drowned Baron', '## Blighted Mire: The Drowned Baron', 'LA3'),
 'D': ('Pharaoh of Dust', '## Scorched Wastes: Pharaoh of Dust', 'LA4'),
 'F': ('The Winter Sovereign', '## Frostpeak Pass: The Winter Sovereign', 'LA5'),
 'A': ('The Ashen Monarch', '## Ashen Citadel: The Ashen Monarch', 'LA6'),
 'G': ('The Gloaming Queen', '## Gloaming Glade: The Gloaming Queen', 'LA7'),
 'R': ('The Dawn Archon', '## Highdawn Terrace: The Dawn Archon', 'LA8'),
}
ORDER = 'VWBDFAGR'
for k, (n, h, la) in LORD.items():
    assert h in src, h

rows = []   # dicts
def add(key, group, event, ref, when, often, says, like, length, loop, variants, tier, shares='', members='', old='', note=''):
    if says != 'no':
        for ph in re.findall(r'`([^`]+)`', says):
            assert ph in src or ph in bosses, 'not in plan: ' + ph
    rows.append(dict(key=key, group=group, event=event, plan_ref=ref, when=when, how_often=often, plan_says_sound=says,
                     sounds_like=like, length_s=length, loop=loop, variants=str(variants), tier=tier,
                     shares=shares, members=members, old_cue=old, note=note))

ALL8 = '; '.join(LORD[k][0] for k in ORDER)
RULES = F + ', heading `### Fight, space and warnings`, bullet '
PH = F + ', heading `### Phases, loops, helpers and the wall`, bullet '

# ---------- shared frame of every lord fight ----------
add('arrive', 'D', 'Lord arrives: the waves stop and the clock holds at 15:00', RULES + 'Arrival; setting `lord_arrival_s`',
    'At 900 s the lord appears harmless at the entry gate, the waves are suspended and the level clock freezes; the 3.0 s entry warning starts',
    'per run', 'no',
    'One deep muffled thud like a great wooden gate bar dropping into its iron brackets, and after it the air goes quiet, as if the battle noise were drawn away. Low, wide, dry. No voice, no music.',
    '1.5', 'one-shot', 1, 'must', '', ALL8, 'B02',
    'PROPOSAL: the same cue for all eight lords, played under each lord\'s own entrance sound; it is the signal that carries meaning (plan section 13: the boss warning is the same every time). Ask the elite and boss sheet whether its boss warning is this same cue; my recommendation is one warning cue for bosses and lords, with the lord\'s own entrance sound on top.')
add('clearing', 'D', 'The field clears to ash', RULES + 'Arrival; `ENEMIES-bosses.md`, heading `### The field clearing`',
    'At 1.0 s into the warning every ordinary enemy on screen crumples and fades to grey ash in 0.4 s and leaves its gems and coin',
    'per run', 'no',
    'Many bodies crumble to ash at once: a soft wide dry whisper of falling ash and cloth, like sand poured over paper, short, with no impacts and no cries. No voice, no music.',
    '0.8', 'one-shot', 1, 'should', '', ALL8, '',
    'The same event as before every boss (`ENEMIES-bosses.md`, The field clearing): one cue for both; count it once, in the boss sheet if it has it. It triggers no weapon or kill sound (LR33), so the per-enemy death sounds must not play here.')
add('elites_out', 'D', 'Living elites withdraw', RULES + 'Arrival (LR4); `ENEMIES-bosses.md`, heading `### The field clearing`',
    'Every living elite withdraws off the screen with an edge cue and does not return in this fight',
    'per run', 'no',
    'A heavy body turns and moves off quickly, a few receding armoured steps with a short whoosh of cloak, fading out to one side. No voice, no music.',
    '0.8', 'one-shot', 1, 'could', '', ALL8, '',
    'Same event as at a boss: one cue for both, owned by the boss sheet if it has it.')
add('ring_close', 'D', 'The Arena ring closes', RULES + 'Arrival and Arena',
    'At 3.0 s the faint ring locks at the rider\'s point and its solid wall stands; the first move\'s full warning follows',
    'per run', 'no',
    'A heavy ring wall locks shut around a yard: a low circular grinding that runs all the way round and completes with one deep boom, like a great stone door seating. No voice, no music.',
    '1.4', 'one-shot', 1, 'must', '', ALL8, 'B03',
    'Same event as at a boss (`ENEMIES-bosses.md` section 1 names eight arena walls, one a land). PROPOSAL: one shared lock for bosses and lords; a version in each land\'s wall material is polish.')
add('rim_bump', 'D', 'The rider rides against the arena rim', RULES + 'Arena',
    'The rim is solid and harmless; the mount is stopped by it',
    'per minute', 'no',
    'A soft dull bump of a large animal\'s shoulder against a solid wall with a brush of tack leather, light and harmless. No voice, no music.',
    '0.4', 'one-shot', 2, 'could', '', ALL8, '',
    'Same as the boss arena; may already be the rider sheet\'s wall bump. Must not sound like damage.')
add('gate_hit', 'D', 'A phase gate is reached', PH + 'Phases; settings `lord_three_phase_gate_first_share`, `lord_three_phase_gate_second_share`, `lord_phase_break_s`',
    'The lord\'s health reaches a notch (two thirds, then one third): damage stops, every tell, strike, pool and helper is cancelled, the bar is hatched and `Guarded` shows for 2.0 s',
    'per run', 'no',
    'One deep hit on an iron-bound war drum with a heavy chain dropping slack after it, then a short low rumble that settles. Big, dry, final for the moment. No voice, no music.',
    '1.2', 'one-shot', 1, 'must', '', 'first gate and second gate of: ' + ALL8, 'B15',
    'PROPOSAL: the same cue at all 16 gates, so it always means the same thing (safe, guarded, next phase). The lord\'s own change plays over it (the 16 gate rows). Its picture is the hatched bar and the `Guarded` caption.')
# open recovery members by script
opens = []
for m in re.finditer(r'^### ([VWBDFAGR]\d)\. (.+?), .+?\n(.*?)(?=^### |^## )', src, re.S | re.M):
    rec = re.search(r'^- \*\*Recovery\*\*: (.*)$', m.group(3), re.M).group(1)
    if re.search(r'\d s open', rec):
        opens.append(m.group(1) + ' ' + m.group(2))
add('open', 'D', 'The lord is open', PH + 'Loops (`open_bonus_lord`, LR44)',
    'After a spent attack the lord holds a planted, exposed pose for the card\'s open time and takes bonus damage',
    'per minute', 'no',
    'A low soft double thump like a great weight set down, then a long slow release of air, calm and spent, not a hit. Close and dry. No voice, no music.',
    '0.8', 'one-shot', 1, 'should', '', '; '.join(opens), 'B16',
    'PROPOSAL: one cue for every open recovery of every lord (and of the bosses, if the boss sheet agrees), so the player learns that this sound means strike now. Members are the cards whose Recovery bullet has an open time, found by script.')
add('hit_plate', 'D', 'A weapon hits a lord in plate', F + ', `Look and phases` of each lord; ' + RULES + 'Damage and resets',
    'Any of the rider\'s weapons damages the lord', 'many per second', 'no',
    'A weapon strikes thick plate armour: a short hard clank with a dull body thud under it and no ring-out. Dry and close. No voice, no music.',
    '0.4', 'one-shot', 3, 'should', '', 'Castellan Vane; The Drowned Baron; The Winter Sovereign; The Ashen Monarch', '',
    'Family by what the body is made of: four lords are armoured (steel, corroded bronze, mail under fur, blackened plate). Heard many times a second under the weapon\'s own sound, so it is shared and quiet. Use the boss or enemy sheet\'s plate family if it has one.')
add('hit_wood', 'D', 'A weapon hits a lord of bone, bark and cloth', F + ', `Look and phases` of each lord',
    'Any of the rider\'s weapons damages the lord', 'many per second', 'no',
    'A weapon strikes bark, bone and heavy cloth: a short woody knock with a dry crack and a soft cloth thud. Dry and close. No voice, no music.',
    '0.4', 'one-shot', 3, 'should', '', 'The Horned Warden; The Gloaming Queen', '',
    'Family by material (stag skull, moss and hide; birch bark ribs, veil). Use the boss or enemy sheet\'s wood or bone family if it has one.')
add('hit_stone', 'D', 'A weapon hits a lord of stone', F + ', `Look and phases` of each lord',
    'Any of the rider\'s weapons damages the lord', 'many per second', 'no',
    'A weapon strikes solid stone: a short hard chip and knock with a little falling grit. Dry and close. No voice, no music.',
    '0.4', 'one-shot', 3, 'should', '', 'Pharaoh of Dust; The Dawn Archon', '',
    'Family by material (floating stone pillars and mask; living marble statue). Use the boss or enemy sheet\'s stone family if it has one.')
add('helper_gone', 'D', 'A called helper is removed', PH + 'Helpers; setting `lord_helper_lifetime_s`',
    'A helper reaches 9.0 s after it emerged, or a gate or revive resets the fight: it disappears, which is not a kill',
    'per minute', 'no',
    'A body fades away: one soft short puff of dust and air, with no impact and no cry. No voice, no music.',
    '0.5', 'one-shot', 1, 'could', '', 'Battering Rammer (helper of Castellan Vane); Dire Wolf (helper of The Horned Warden); Gloam Hound (helper of The Gloaming Queen)', '',
    'Must differ from a death, since a disappearance pays nothing and is no kill. The helpers\' own steps, tells and strikes are the regular cards in `ENEMIES-behaviours.md`: the enemy sheet has them.')
add('final_blow', 'D', 'The final blow lands', PH + 'End states; heading `### Live lord overlays (UI51)`, bullet Level clear',
    'The lord reaches zero in the final phase: victory locks, all hazards and helpers are cleared, damage stops, the caption `Level clear` shows',
    'per run', 'no',
    'One huge final impact: a deep booming strike on iron and stone together with a long falling rumble, all other sound dropping away under it. No voice, no music.',
    '2.0', 'one-shot', 1, 'must', '', ALL8, 'B18',
    'PROPOSAL: one cue for all eight lords; each lord\'s own 3.0 s death follows it. Combat sounds and the fight music stop here (see NOTES.md, music).')
add('ring_break', 'D', 'The ring breaks into gems', PH + 'End states; setting `lord_death_s`',
    'At the end of the 3.0 s death the arena ring breaks into experience gems; the fight pays its experience once',
    'per run', 'no',
    'A great ring wall cracks all the way round and bursts into a bright scatter of small crystals: one deep crack, then a wide sparkling shower falling on stone. No voice, no music.',
    '1.5', 'one-shot', 1, 'must', '', ALL8, 'B18',
    'One cue for all lords. If a boss ring also breaks into gems, share it with the boss sheet.')
add('gems_in', 'D', 'The gems sweep inward to the rider', PH + 'End states; heading `### Live lord overlays (UI51)` (`victory_settle_s`)',
    'The gems fly inward to the rider before Results; with Reduce Motion a still settlement cue of the same length replaces the fly-in',
    'per run', 'no',
    'Many small crystals are drawn inward from all sides in one rising glittering rush that gathers to a single soft bright clink at the end. No voice, no music.',
    '1.5', 'one-shot', 1, 'should', '', ALL8, '',
    'Probably the same cue as the end-of-level pull (LR26) in the pickup or run-screen sheet: share it. With Reduce Motion the same sound still plays for the still cue.')
MOUNTS = 'Giant Boar (MO7-1), from Castellan Vane; War Wolf (MO4-1), from The Horned Warden; Aurochs (MO2-2), from The Drowned Baron; Sabre Cat (MO9-3), from Pharaoh of Dust; War Bear, ivory white (MO5-3), from The Winter Sovereign; Wingless Drake in ember red (MO14-2), from The Ashen Monarch; White Hart, ivory white (MO15-1), from The Gloaming Queen; Gryphon, pale grey (MO12-3), from The Dawn Archon'
add('mount_won', 'R', 'First clear: a mount is earned', F + ', bullet `Death and reward` of each lord; ' + PH + 'End states',
    'On the first win over a lord the results show the listed cosmetic mount as unlocked',
    'rare', 'no',
    'A stable door bar lifts, a heavy leather harness with small buckles is laid over a broad back, and one proud snort of a large animal answers, warm and close. No voice, no music.',
    '1.8', 'one-shot', 1, 'should', '', MOUNTS, 'U14',
    'One reveal for the eight mounts (heard eight times in the whole game). PROPOSAL: layer each mount\'s own call from the rider sheet over it (boar grunt, wolf, aurochs bellow, cat, bear, drake, hart, gryphon) and make no new call here. The screen that shows it is the Results screen: the run-screen sheet may hold the same event; count it once.')
add('land_won', 'R', 'First clear: the next land opens', F + ', bullet `Death and reward` of each lord',
    'On the first win over lords 1 to 7 the next land is unlocked (Blackwood Weald, Blighted Mire, Scorched Wastes, Frostpeak Pass, Ashen Citadel, Gloaming Glade, Highdawn Terrace)',
    'rare', 'no',
    'A heavy iron key turns in a great lock, a bar slides back, and a tall wooden gate swings open with a long low creak onto open air. No voice, no music.',
    '2.0', 'one-shot', 1, 'should', '', 'Blackwood Weald; Blighted Mire; Scorched Wastes; Frostpeak Pass; Ashen Citadel; Gloaming Glade; Highdawn Terrace', 'U14',
    'The world map or results sheet may hold the same event; count it once.')
add('game_won', 'R', 'The Dawn Archon falls: the game is completed', F + ', `## Highdawn Terrace: The Dawn Archon`, bullet `Death and reward`; ' + PH + 'End states',
    'The first win over the Archon unlocks completion, not a ninth land',
    'rare', 'no',
    'A wide slow swell of morning air over a high stone terrace, a distant single low bell stroke, and small birds beginning. Calm, open, final. No voice, no music.',
    '4.0', 'one-shot', 1, 'should', '', 'The Dawn Archon', '',
    'The ending screen belongs to another sheet; this row only marks that the eighth lord\'s win is a different moment from the other seven. It may be better as music (see NOTES.md).')

# ---------- per lord: entrance, march, voice, gates, death ----------
ENT = {
 'V': ('Blue flags snap once at entrance.', 'Several heavy cloth flags snap once together in a gust over a stone courtyard, one sharp crack of canvas with a faint rattle of pole rings, then still. Sunlit open yard. No voice, no music.', '1.2', 'B19'),
 'W': ('A single low answering howl enters with him.', 'One long low wolf howl from deep in a dark forest, as if answering a call, hollow and cold, fading among the trees. Night air, some distance. No music.', '2.0', 'B22'),
 'B': ('The entrance is a gulp of water followed by iron hitting a stone.', 'A deep gulp of bog water swallowing air, then heavy iron striking a submerged stone with a dull wet clang. Dark, close, wet. No voice, no music.', '1.6', 'B21'),
 'D': ('Entrance uses grinding stone and one low gust.', 'Great stone blocks grind slowly against each other, heavy and dry, then one low gust of desert wind passes and drops away. Open ruined court. No voice, no music.', '2.0', 'B20'),
 'F': ('Entrance sound is a wind breath cut suddenly short.', 'A cold mountain wind rises as one long breath and is cut off suddenly into dead silence. High open pass. No voice, no music.', '1.5', 'B23'),
 'A': ('Entrance uses a low furnace bell.', 'One low stroke of a huge soot-blackened iron bell inside a furnace hall, a dull heavy clang with a long hot rumbling tail. No melody, no voice.', '2.5', ''),
 'G': ('Use two hollow stone chimes for entrance.', 'Two hollow chimes of struck standing stone, soft and glassy, the second lower, ringing out in a still twilight glade. No melody, no voice.', '2.0', ''),
 'R': ('Entrance sound: one held chord of a low choir that cuts to stone footfalls.', 'One low wordless choir chord held in a marble hall, cut off sharply, leaving slow heavy stone footfalls coming down steps. No words, no instruments.', '3.0', ''),
}
MARCH = {
 'V': ('One heavy armoured footstep on flagstone: an iron-shod boot with plate shifting and a faint swish of cloak. Dry yard, a single step. No voice, no music.', '0.5', 'one-shot', 2, 'per second', 'no'),
 'W': ('One heavy cloven hoof step on leaf litter and soft loam, with a creak of hide cloak and a faint rattle of bone. A single step. No voice, no music.', '0.5', 'one-shot', 2, 'per second', 'no'),
 'B': ('One slow wading step through shin-deep muddy water, a heavy slosh with a dull scrape of dragged iron. A single step. No voice, no music.', '0.7', 'one-shot', 2, 'per second', 'no'),
 'D': ('A steady low whirl of sand turning in a small funnel, a soft dry hiss with a faint hum of stone, even and seamless. No gusts, no voice, no music.', '4.0', 'loop', 1, 'constant', 'no'),
 'F': ('One heavy boot step crunching into packed snow, with a staff heel tapping ice and fur brushing mail. A single step. No voice, no music.', '0.6', 'one-shot', 2, 'per second', 'no'),
 'A': ('One massive iron-greaved footstep on basalt, a dull clanging thud with a drag of chain and a breath of furnace air. A single step. No voice, no music.', '0.7', 'one-shot', 2, 'per second', 'no'),
 'G': ('A long heavy train of cloth and dry briars drawn one pace over moss, a soft rustle with tiny thorn clicks and no footfall. No voice, no music.', '0.7', 'one-shot', 2, 'per second', 'no'),
 'R': ('One slow heavy footfall of solid stone on polished marble, a deep knock with a short hall echo. A single step. No voice, no music.', '0.7', 'one-shot', 2, 'per second', 'yes: `stone footfalls` (in the Archon\'s entrance)'),
}
VOICE = {
 'V': 'A short tired grunt of effort from a man inside steel armour, breathy and low, muffled by a helm. No words, no music.',
 'W': 'A short deep stag-like snort and grunt through a hollow skull, breathy and rough. No words, no music.',
 'B': 'A short wet gurgling groan through a flooded iron grille, bubbling and low. No words, no music.',
 'D': 'A short dry rasping exhale like wind forced through a cracked clay mask, hollow and sandy. No words, no music.',
 'F': 'A short cold breath huffed through a frozen beard, crackling faintly with frost, low and old. No words, no music.',
 'A': 'A short furnace huff through an iron grille, a burst of hot air with a metallic growl under it. No words, no music.',
 'G': 'A short sharp indrawn hiss behind a veil with one faint tick of glass, cold and restrained. No words, no music.',
 'R': 'A short deep groan of stressed stone, like a statue shifting its weight, with a faint metallic ring. No voice, no music.',
}
GATE = {
 'V': ('A cloak clasp unhooks and heavy cloth slides off plate, then a steel face guard is pushed up with a hinge squeak and a click. Dry yard. No voice, no music.',
       'A steel helm drops and rolls on flagstone, a banner pole and its cloth fall, then a thick wooden haft is snapped with one sharp crack. Dry yard. No voice, no music.'),
 'W': ('Roots creak taut, then a heavy moss and hide cloak is torn free of them with ripping fibres and a shake of dry leaves. Night clearing. No voice, no music.',
       'An axe edge rips a hide coat away in one long tear, bare plate knocks, and heavy antlers lower with a woody creak. Night clearing. No voice, no music.'),
 'B': ('A heavy iron anchor slips and plunges, a body sinks to its hips with a deep slosh, then rises streaming water and drags iron across stone. No voice, no music.',
       'Iron flukes smash a stone seal with a cracking boom, and water drains away fast down gutters with a long falling gurgle. No voice, no music.'),
 'D': ('Two stone pillars knock together at the top with a deep clack and tilt, grinding, while a whirl of sand tightens to a higher hiss. No voice, no music.',
       'Two great stones turn level in the air with a slow grinding rumble and stop with a double knock, then a thin bright ring as lines of light catch on the floor. No voice, no music.'),
 'F': ('A staff is slanted and set down in snow with a crunch, floating pieces of ice settle with small clear ticks, and the wind drops colder and quieter. No voice, no music.',
       'A sharp crack splits a crown of ice, and its separate blades lift apart with thin glassy rings and a cold shimmer. No voice, no music.'),
 'A': ('A heavy chain is hauled taut link by link, an iron censer swings up with a hot whoosh, and a scorched cloak drops behind. Iron yard. No voice, no music.',
       'A lance is driven into basalt with a ringing crack, fire runs up through seams of armour in a rising roar, and a furnace door bursts open with a blast of heat. No voice, no music.'),
 'G': ('A fine veil tears slowly down the middle, and briars lift a heavy cloth train with creaking stems and small thorn clicks. Still twilight glade. No voice, no music.',
       'The last veil peels away in a long silk whisper, uncovering glass that rings once, low and cold, as a heavy train spreads over moss. No voice, no music.'),
 'R': ('Two great stone wings unfold with heavy grinding scrapes and lock square, while two metal rings slide apart with a smooth ringing hum. Marble hall. No voice, no music.',
       'A stone knee and wing come down on marble with a deep knock, and a metal halo cracks into three pieces that ring apart and drift. Marble hall. No voice, no music.'),
}
DEATH = {
 'V': ('no', 'A steel halberd scrapes low across flagstones, an armoured knee drops to stone with a heavy clank, a gauntlet lets go and the shaft clatters down, cloth settles, and a last small tick of plate sounds in a quiet sunlit yard. No voice, no music.'),
 'W': ('no', 'A bronze axe sinks into soft earth, roots creak and wind round metal, a slow shower of dry leaves falls, and a last low woody groan fades in a forest clearing. No voice, no music.'),
 'B': ('no', 'A heavy iron anchor drops into shallow water with a dull clang and a splash, armour sinks with a long gurgle, wet cloth spreads, one last ring of bubbles pops, then the water is still. No voice, no music.'),
 'D': ('no', 'A great stone thuds into sand, a body dissolves into pouring grit with a long dry hiss, a second stone settles softly, and one last breath of wind sweeps the ground clear. No voice, no music.'),
 'F': ('yes: `K6 one crystal rings when the figure breaks to frost`', 'A staff strikes into packed snow and stands, floating ice stops with small ticks, a cloak collapses into powder with a soft hiss, and one single crystal rings clear and high as the rest breaks to frost. No voice, no music.'),
 'A': ('no', 'A furnace roar dies down, a heavy chain falls slack onto basalt, a long last breath of ash blows out through an iron grille, plate armour sinks to its knees with a dull clank, and one ember ticks. No voice, no music.'),
 'G': ('no', 'A thin wand falls on moss, layers of veil peel away with soft silky tearing, glass gives one faint crack, cloth drifts down empty like moth wings, and one tiny bell-like flower note ends it. No voice, no music.'),
 'R': ('yes: `K1 Set the spear butt quietly on the inlay`; `No flare or fall into clouds`', 'A spear butt is set down quietly on marble, great stone wings lower with slow heavy scrapes, three soft metal rings settle, and stone flakes to fine dust that sifts away into a still morning. Quiet, no blast. No voice, no music.'),
}
GATEREF = F + ', heading `### Gate pose keys`, row '

atk = {}
for line in open('attacks.psv', encoding='utf-8'):
    p = line.rstrip('\n').split('|')
    assert len(p) == 13, line[:40]
    atk.setdefault(p[0][0], []).append(p)
MARKNAME = {'L': 'Charge lane', 'R': 'Landing ring or patch', 'S': 'Shockwave or Stampede front', 'B': 'Bolt line or fissure', 'C': 'Cone', 'H': 'neutral spawn marks (helper call)', 'N': 'neutral arena bracket'}
OLD_T = {'L': 'B04', 'R': 'B07', 'S': 'B07', 'B': 'B10', 'C': '', 'H': 'B13', 'N': 'B03'}
OLD_S = {'L': 'B05', 'R': 'B08', 'S': 'B09', 'B': 'B11', 'C': '', 'H': 'B14', 'N': 'B03'}
STRIKE_SHARE = {'V5': 'V1', 'D5': 'D1', 'R5': 'R2'}
HELPER_FAMILY = {'V6': 'Battering Rammer', 'W4': 'Dire Wolf', 'G4': 'Gloam Hound'}

for k in ORDER:
    name, head, la = LORD[k]
    sec = F + ', heading `' + head + '`, bullet '
    words, like, ln, old = ENT[k]
    assert words in src, words
    add('ent_' + k, 'D', name + ': entrance', sec + 'Arena; ' + RULES + 'Arrival',
        'During the 3.0 s entry warning the lord\'s title shows and its own entrance sound plays; there is no entry hit',
        'per run', 'yes: `' + words + '`', like, ln, 'one-shot', 1, 'must', '', name, old,
        'The lord\'s own sound: share with no other lord. Rule: `Do not use the entrance sound as an attack cue.`'
        + (' The old list had a cracked bronze bell here (B19); the plan now says flags.' if k == 'V' else '')
        + (' The walk down the steps is part of the warning, so the footfalls belong inside this sound.' if k == 'R' else '')
        + (' The Monarch\'s attack tells A3 and A5 are bell notes too: this one must be a single far lower stroke.' if k == 'A' else '')
        + (' W4 is howls too: this one is a single near howl, W4 is two far ones.' if k == 'W' else ''))
    ml, mlen, mloop, mvar, moften, msays = MARCH[k]
    add('march_' + k, 'D', name + ': march between attacks' + (' (it floats on a sand vortex)' if k == 'D' else ''),
        F + ', heading `### March and stop`' + ('; ' + sec + 'March keys (AT87)' if k == 'V' else ''),
        'The lord walks at Walk or Slow between marks' + (': the vortex turns for as long as the Pharaoh lives' if k == 'D' else ': one sound on each weight transfer (0.50 s at Walk, 0.67 s at Slow)'),
        moften, msays, ml, mlen, mloop, mvar, 'should', '', name, '',
        'The lord\'s own tread, kept quiet under the tells. March has no danger mark and adds no warning, so it must never sound like a tell.'
        + (' The plan: `Floating bodies shift weight through their vortex, cloth or wings instead of borrowing boot contact`.' if k in 'DG' else ''))
    add('voice_' + k, 'D', name + ': effort and flinch', PH + 'Loops (`A small flinch inside a hold`)',
        'A wordless breath or grunt on a small flinch or at the start of an open recovery; not on every hit',
        'per minute', 'no', VOICE[k], '0.6', 'one-shot', 2, 'could', '', name, '',
        'Polish. The plan gives no lord a spoken line; this is a wordless breath, never a word.')
    for gi, gl in enumerate(GATE[k]):
        gname = ('first gate, Phase I to II', 'second gate, Phase II to III')[gi]
        add('gate%d_%s' % (gi + 1, k), 'D', name + ': ' + gname, GATEREF + '`' + name + '`; ' + sec + 'Fight order',
            'In the 2.0 s phase break (keys at 0.00, 0.85 and 1.70 s) the lord changes its look, unhittable and harmless',
            'per run', 'no', gl, '1.8', 'one-shot', 1, 'should', '', name, 'B15',
            'The lord\'s own change, over the shared gate cue. Harmless: it must not sound like a tell.'
            + (' F3 (the rim shrinks) follows this break as its own card.' if (k == 'F' and gi == 0) else ''))
    for p in atk[k]:
        aid, aname, phases, mark, tell_s, words, tlike, tlen, swhen, slike, slen, svar, note = p
        ahead = '### %s. %s, %s' % (aid, aname, name)
        assert ahead in src, ahead
        assert words in src, words
        aref = F + ', heading `' + ahead + '`, bullet '
        tnote = 'Meaning cue: one take, the same every time, with no pitch change by the code (plan section 13). It starts with the mark; in the first pass through Phase I the tell is 0.20 s longer, as a silent hold.'
        if mark in ('H', 'N'):
            tnote = 'Harmless: it must not sound like a danger tell. One take, the same every time.'
        add('tell_' + aid, 'D', '%s %s: tell' % (aid, aname), aref + 'Tell',
            'Phase %s. %s shown for %s s while %s winds up' % (phases, MARKNAME[mark], tell_s, name),
            'per minute', 'yes: `' + words + '`', tlike, tlen, 'one-shot', 1, 'must', '', aid + ' ' + aname, OLD_T[mark], tnote)
        stier = 'should' if mark == 'H' else 'must'
        add('strike_' + aid, 'D', '%s %s: %s' % (aid, aname, 'the helpers enter' if mark == 'H' else ('the rim closes' if mark == 'N' else 'strike')), aref + 'Strike',
            swhen, 'per minute', 'no', slike, slen, 'one-shot', svar, stier,
            ('strike_' + STRIKE_SHARE[aid]) if aid in STRIKE_SHARE else '',
            aid + ' ' + aname + (('; ' + HELPER_FAMILY[aid] + ' (helper)') if aid in HELPER_FAMILY else ''), OLD_S[mark], note)
        if aid == 'V3':
            add('v3_sink', 'D', 'V3 Pike Wall: the pikes sink', aref + 'Recovery',
                'In the 0.96 s recovery Vane lifts the butt and the pike row sinks back into the paving',
                'per minute', 'no', 'Iron shafts slide back down into stone with a falling scrape and a few settling ticks of grit. No voice, no music.',
                '0.7', 'one-shot', 1, 'could', '', 'V3 Pike Wall', '', 'Polish; the upright pikes block but do not hurt.')
        if aid == 'D7':
            add('d7_pivot', 'D', 'D7 Pillars of the Last Door: the pillars pivot', aref + 'Strike',
                'From 0.45 to 1.10 s the two horizontal pillars turn 90 degrees above the crossing; no damage',
                'per minute', 'no', 'Two great stone pillars grind through a quarter turn in the air, a slow heavy rumble of stone on stone that ends in a locking knock. No voice, no music.',
                '0.7', 'one-shot', 1, 'should', '', 'D7 Pillars of the Last Door', '', 'It tells the ear that the second pair is coming; the picture is the pivot itself.')
    dsays, dlike = DEATH[k]
    add('death_' + k, 'D', name + ': death', sec + 'Death and reward; ' + PH + 'End states (`lord_death_s`)',
        'Six death keys at 0.00, 0.50, 1.00, 1.50, 2.00 and 2.50 s over 3.0 s; no gore', 'per run', dsays, dlike, '3.0', 'one-shot', 1, 'must', '', name, 'B18',
        'The lord\'s own ending: share with no other lord. It follows the shared final blow and ends as the ring breaks.'
        + (' Its last second also carries the melt of the F3 ice wall (see the next row).' if k == 'F' else ''))
    if k == 'F':
        add('f3_melt', 'D', 'F3 ice wall melts after the fight', F + ', heading `### F3. Glacier Draws In, The Winter Sovereign`, bullet Keys',
            'After the Sovereign falls the inner ice wall melts away', 'per run', 'no',
            'A wall of ice sags and melts quickly, cracking, slumping and running off as water and slush. No voice, no music.', '1.5', 'one-shot', 1, 'could', '', 'F3 Glacier Draws In', '',
            'The plan: `ice-wall boundary rise, hold and melt after the fight`. Polish; the ring break may cover it.')

# ---------- write ----------
idx = {r['key']: i + 1 for i, r in enumerate(rows)}
# reverse shares too
rev = {}
for r in rows:
    if r['shares']:
        rev.setdefault(r['shares'], []).append(r['key'])
COLS = ['row', 'group', 'event', 'plan_ref', 'when', 'how_often', 'plan_says_sound', 'sounds_like', 'length_s', 'loop', 'variants', 'tier', 'shares_cue_with', 'members', 'old_cue', 'note']
with open('events.tsv', 'w', encoding='utf-8') as f:
    f.write('\t'.join(COLS) + '\n')
    for i, r in enumerate(rows, 1):
        sh = []
        if r['shares']: sh.append(idx[r['shares']])
        sh += [idx[x] for x in rev.get(r['key'], [])]
        cells = [str(i), r['group'], r['event'], r['plan_ref'], r['when'], r['how_often'], r['plan_says_sound'], r['sounds_like'],
                 r['length_s'], r['loop'], r['variants'], r['tier'], '; '.join(str(x) for x in sorted(sh)), r['members'], r['old_cue'], r['note']]
        for c in cells:
            assert '\t' not in c and '\n' not in c and '"' not in c, c[:60]
            assert all(ord(ch) < 128 for ch in c), c[:60]
        f.write('\t'.join(cells) + '\n')
print('rows written', len(rows))
