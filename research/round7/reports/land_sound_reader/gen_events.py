#!/usr/bin/env python3
# Builds events.tsv for land_sound_reader (groups A and S).
# Run: python3 gen_events.py   (writes events.tsv beside this file)
# No ElevenLabs call. Every row is a reading of the plan copy under /tmp/lead_cite/tree/.
import os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
COLS = ['row', 'group', 'event', 'plan_ref', 'when', 'how_often', 'plan_says_sound',
        'sounds_like', 'length_s', 'loop', 'variants', 'tier', 'shares_cue_with',
        'members', 'old_cue', 'note']
ROWS = []
KEYS = {}

NV = ' No voice, no music.'
BOSS = 'game-plan/ENEMIES-bosses.md'
LORD = 'game-plan/ENEMIES-lords.md'
BEH = 'game-plan/ENEMIES-behaviours.md'
SYS = 'game-plan/GAME-PLAN-systems.md'
SHE = 'references/SHEETS-PLAN.md'
SPI = 'game-plan/SPINE.md'
EX = 'game-plan/GAME-PLAN-exact-rules.md'
SET = 'game-plan/GAME-PLAN-settings.md'
RUN = 'game-plan/SCREENS-run.md'
OVER_B = 'OVERLAP: the elite_boss_sound_reader may list this too; the writer keeps one row.'
OVER_L = 'OVERLAP: the lord_sound_reader may list this too; the writer keeps one row.'
OVER_E = 'OVERLAP: the enemy_sound_reader may list this too; the writer keeps one row.'
OVER_R = 'OVERLAP: the run_screen_sound_reader may list this too; the writer keeps one row.'
OVER_M = 'OVERLAP: the menu_sound_reader may list this too; the writer keeps one row.'


def R(key, group, event, plan_ref, when, how_often, says, sounds_like, length_s,
      loop, variants, tier, shares=(), members='', old='', note=''):
    assert key not in KEYS, key
    KEYS[key] = len(ROWS) + 1
    ROWS.append(dict(key=key, group=group, event=event, plan_ref=plan_ref, when=when,
                     how_often=how_often, plan_says_sound=says, sounds_like=sounds_like,
                     length_s=length_s, loop=loop, variants=variants, tier=tier,
                     shares=list(shares), members=members, old_cue=old, note=note))


LANDS = [
    dict(k='LA1', name='Borderland Keep', lord='Castellan Vane',
         look=SHE + ' `### Landscapes` line 90; ' + SPI + ' `### Shape` line 63',
         wall='sharpened stakes and torn blue banners', wall_line=688, arena_line=53),
    dict(k='LA2', name='Blackwood Weald', lord='The Horned Warden',
         look=SHE + ' `### Landscapes` line 91',
         wall='a hedge of black thorn', wall_line=703, arena_line=132),
    dict(k='LA3', name='Blighted Mire', lord='The Drowned Baron',
         look=SHE + ' `### Landscapes` line 92',
         wall='rotten pilings in a ring of mist', wall_line=720, arena_line=210),
    dict(k='LA4', name='Scorched Wastes', lord='Pharaoh of Dust',
         look=SHE + ' `### Landscapes` line 93',
         wall='a whirling wall of sand', wall_line=737, arena_line=288),
    dict(k='LA5', name='Frostpeak Pass', lord='The Winter Sovereign',
         look=SHE + ' `### Landscapes` line 94; game-plan/boss-cards/LA5-frostpeak-pass.md line 5',
         wall='jagged ice shards', wall_line=754, arena_line=377),
    dict(k='LA6', name='Ashen Citadel', lord='The Ashen Monarch',
         look=SHE + ' `### Landscapes` line 95; game-plan/boss-cards/LA6-ashen-citadel.md line 5',
         wall='a fence of iron spikes with embers', wall_line=771, arena_line=466),
    dict(k='LA7', name='Gloaming Glade', lord='The Gloaming Queen',
         look=SPI + ' `### Shape` line 69; game-plan/boss-cards/LA7-gloaming-glade.md line 9',
         wall='a fairy ring of glowing toadstools and bluebells', wall_line=788, arena_line=555),
    dict(k='LA8', name='Highdawn Terrace', lord='The Dawn Archon',
         look=SPI + ' `### Shape` line 70; game-plan/boss-cards/LA8-dawnreach-terrace.md line 9',
         wall='the gold floor inlay lifting into a ring of thin light', wall_line=807, arena_line=655),
]
L = {d['k']: d for d in LANDS}

# ---------------------------------------------------------------- group A: beds
BED = {
 'LA1': ('Open air over sunlit stone ruins: a light warm breeze through dry grass and across broken walls, soft and steady, mid-bright, wide and outdoors with a faint slap-back off stone. Even level from start to end so it loops. No birds, no voice, no music.',
         'A01', 'Plan words: `sunlit castle ruins ground, warm stone flagstones, dry grass, stream bridge, sunlit mood`. Time of day STATED: sunlit day. No bird in the bed: crows are enemies of the game (PROPOSAL).'),
 'LA2': ('Forest at night: slow wind high in a heavy canopy, a dark soft wash of leaves while the air near the ground is almost still, low and muffled, closed in by trunks. Even level so it loops. No animal calls, no wood creak, no voice, no music.',
         'A10', 'Plan words: `cursed forest floor, dark timber, moss shrines, shafted moonlight`. Time STATED: night, moonlit. PROPOSAL: no owl, no howl and no creak in the bed, because Night Owlkin and Dire Wolf are enemies here, the lord enters with `A single low answering howl` and Briar Snags owns `a light wood creak`.'),
 'LA3': ('Still marsh under mist: very light air through wet reeds and slow water lapping at mud and soaked timber, dull and low, damp and close, wide but muffled by fog. Even level so it loops. No insects, no frogs, no voice, no music.',
         'A07', 'Plan words: `sunken bog, murky shallows, rotten boardwalks, mist`. Time of day UNKNOWN (the plan gives mist, no hour). PROPOSAL: no insect whine, because Plague Mosquito is an enemy here.'),
 'LA4': ('Dry desert wind at sunset: a steady low crosswind over open dunes with fine sand hissing along the ground, airy and mid-bright, very wide and open with no echo. Even level so it loops. No voice, no music.',
         'A04', 'Plan words: `sun-bleached red-gold dunes, sandstone ruins, sunset shadows`. Time STATED: sunset. PROPOSAL: no single strong gust in the bed, because the lord entrance uses `one low gust`.'),
 'LA5': ('High mountain pass in winter: a thin cold wind, steady with slow swells, whistling faintly past rock and ruined stone arches, bright and airy over a low moan, wide and empty. Even level so it loops. No voice, no music.',
         'A13', 'Plan words: `packed snow, jagged slate crags, pale winter light, frozen banners`. Time STATED: pale winter daylight. PROPOSAL: the bed fades out during the lord warning, because the lord entrance is `a wind breath cut suddenly short` and must be heard as a cut.'),
 'LA6': ('A dark fortress yard above lava: a deep steady rumble of molten rock far below and slow heavy air moving like a great bellows, warm and low, closed in by stone walls. Even level so it loops. No hiss, no bell, no voice, no music.',
         '', 'Plan words: `basalt bridges, glowing lava cracks, blackened iron, ember haze`. Hour UNKNOWN (dark, lit by embers). PROPOSAL: no hiss and no bell in the bed, because Cinder Fall owns `dry low hiss then a single raised crack` and the lord entrance uses `a low furnace bell`. No Nov 27 cue: the old list had no such land.'),
 'LA7': ('A forest glade at twilight: very soft evening air, a small waterfall some way off falling into a still pool, a faint high shimmer of leaves, gentle and clear, sheltered and close. Even level so it loops. No birdsong, no chimes, no voice, no music.',
         '', 'Plan words: `Enchanted glade at twilight` with `a lily pool`; the boss card adds `a small waterfall into a teal glowing lily pool`, fireflies and drifting seeds (no sound). Time STATED: twilight. PROPOSAL: no chime in the bed, because the lord entrance is `two hollow stone chimes`. No Nov 27 cue.'),
 'LA8': ('A high open terrace above the clouds in the morning: thin clean wind, steady and gentle, with a faint rustle of small dry leaves and still water lapping on stone, bright and airy, very wide with no echo. Even level so it loops. No choir, no bells, no birds, no voice, no music.',
         '', 'Plan words: `Marble terrace above the clouds in morning light` with `gold-leaved birches, azure pools, balustrades over cloud`. Time STATED: morning. PROPOSAL: no choir in the bed, because the lord entrance is `one held chord of a low choir` and the Choir Cantor warns `with a clean one-note chant`. No Nov 27 cue.'),
}
for d in LANDS:
    k = d['k']
    s, old, note = BED[k]
    R(k + '_bed', 'A', k + ' ' + d['name'] + ': the air of the land (ambience bed)', d['look'],
      'From level start to level end in every level of the land; kept under the music and all effects',
      'constant', 'no', s, 30, 'loop', 1, 'must', old=old,
      note=note + ' PROPOSAL: one bed for all ten levels and all three map shapes; length 30 s is a PROPOSAL (the longest one ElevenLabs effect can be is UNKNOWN to me).')

# ------------------------------------------------- group A: scenery that sounds
PR = SHE + ' prop sheet '
SC = [
 ('LA1', 'banner', 'a leaning cloth banner flaps in a gust', PR + '`PR1` line 188 (`leaning banner`); ' + BOSS + ' line 688 (`torn blue banners`)',
  'A heavy torn cloth banner flaps twice on a wooden pole in a short gust: dull, low-mid, outdoors, dies away with the gust.' + NV, 2.0, 'one-shot', 2, 'should', '',
  'Placed at random gaps by code, or beside the drawn prop. The lord arena says `Blue flags snap once at entrance`: that snap is the lord reader side.'),
 ('LA1', 'grit', 'grit and small stones fall from a ruined wall', PR + '`PR1` line 188 (`broken stone wall`, `fallen tower base`)',
  'A trickle of grit and two small stones drop off an old wall onto flagstone: dry, small, bright ticks, close stone space, ends on one last tick.' + NV, 1.5, 'one-shot', 2, 'could', 'A03', ''),
 ('LA1', 'stream', 'the stream under the stream bridge', SHE + ' `### Landscapes` line 90 (`stream bridge`)',
  'A shallow stream running under a small stone bridge: steady light water over pebbles, bright and soft, close and in open air, even level so it loops.' + NV, 15, 'loop', 1, 'could', '',
  'Heard only near the water. Where the stream stands in a level is UNKNOWN; whether the Bridge map shape of levels 5 and 8 is this bridge is UNKNOWN.'),
 ('LA2', 'gust', 'a gust passes through the canopy', L['LA2']['look'],
  'A gust moves through leaves overhead: a leaf hiss that rises then falls, dark and soft, from above, fades to nothing.' + NV, 3.0, 'one-shot', 2, 'should', '', ''),
 ('LA2', 'twig', 'a twig snaps off among the trees', PR + '`PR2` line 189 (`fallen log`, forest floor decals)',
  'One dry twig snaps somewhere among the trees and a little leaf litter settles: small, sharp, mid-bright, distant and damp, ends at once.' + NV, 1.0, 'one-shot', 2, 'could', 'A11',
  'Old cue A12 (distant owl) is left out on purpose, see NOTES.md.'),
 ('LA3', 'bubble', 'bog bubbles rise and break', PR + '`PR3` line 190 (`bog bubbles`)',
  'One or two large slow bubbles rise through thick mud and break: low, round, wet plops, close, each ends with a soft suck.' + NV, 1.5, 'one-shot', 3, 'should', 'A08',
  'Keep slow and low so it is never taken for Lingering Bile, whose cue is `low sizzle`.'),
 ('LA3', 'reeds', 'a reed clump rustles', PR + '`PR3` line 190 (`reed clump`)',
  'Dry reed stalks brush together in a short breath of air: papery, soft, mid-bright, close, fades out.' + NV, 2.0, 'one-shot', 2, 'could', '', ''),
 ('LA3', 'plank', 'a rotten boardwalk plank shifts in the water', PR + '`PR3` line 190 (`rotten boardwalk`)',
  'An old soaked plank shifts and settles in shallow water: one dull wet wood knock and a small slosh, low, close, ends at once.' + NV, 1.2, 'one-shot', 2, 'could', '', ''),
 ('LA4', 'sandslide', 'fine sand slides off a dune crest', PR + '`PR4` line 191 (`sand drift`)',
  'A sheet of fine sand slides off a dune crest: a soft dry hiss that swells and thins, bright, close to the ground, fades to nothing.' + NV, 2.0, 'one-shot', 2, 'should', 'A05',
  'A hiss, never a rattle: Sand Ridges owns `soft dry rattle`.'),
 ('LA4', 'pebbles', 'pebbles roll off a broken sandstone column', PR + '`PR4` line 191 (`fallen sandstone column`)',
  'A few pebbles roll down a broken sandstone column and stop: small dry stone clicks, mid-bright, close, ends on the last click.' + NV, 1.5, 'one-shot', 2, 'could', 'A06', ''),
 ('LA5', 'banner', 'a frozen banner knocks in the wind', PR + '`PR5` line 192 (`frozen banner`)',
  'A stiff frozen cloth banner swings and slaps once against its pole in the wind: dull hard slap, low-mid, outdoors, ends at once.' + NV, 1.2, 'one-shot', 2, 'should', '', ''),
 ('LA5', 'slough', 'snow slides off a ledge', PR + '`PR5` line 192 (`snowdrift boulder`, `slate crag`)',
  'A small load of snow slides off a rock ledge and lands: soft rushing slide then a muffled thump, low and dull, mid distance, ends on the thump.' + NV, 2.0, 'one-shot', 2, 'could', 'A15',
  'Old cue A14 (ice strain) is left out on purpose: too near to Shatter Shards, `a distinct brittle crackle`.'),
 ('LA6', 'lava', 'lava bubbles in a glowing crack', SHE + ' `### Landscapes` line 95 (`glowing lava cracks`)',
  'Thick lava bubbles and bursts in a crack below: one or two slow heavy glops with a dull pop, very low, a short way off, ends with a soft settle.' + NV, 2.0, 'one-shot', 3, 'should', '', ''),
 ('LA6', 'brazier', 'a blackened iron brazier burns', PR + '`PR6` line 193 (`blackened iron brazier`)',
  'Flame in an iron brazier fluttering in a draft: a soft low fire roar with slow swells, warm, close, even level so it loops. No crackle, no hiss.' + NV, 10, 'loop', 1, 'could', '',
  'Heard only near a brazier prop. Whether the braziers are drawn lit is UNKNOWN.'),
 ('LA6', 'chain', 'an iron chain sways and knocks', 'game-plan/boss-cards/LA6-ashen-citadel.md line 5 (`lined with iron chains`)',
  'A heavy iron chain sways and its links knock twice against stone: dull low clinks, hard, enclosed yard, ends at once.' + NV, 1.5, 'one-shot', 2, 'could', '', ''),
 ('LA7', 'waterfall', 'the small waterfall into the lily pool', 'game-plan/boss-cards/LA7-gloaming-glade.md line 9 (`a small waterfall into a teal glowing lily pool`)',
  'A small waterfall, about the height of a man, dropping into a pool: steady light splashing, bright and soft, close, even level so it loops.' + NV, 15, 'loop', 1, 'should', '',
  'Heard only near the pool; the bed carries it at a distance.'),
 ('LA7', 'drop', 'a drop falls into the still lily pool', SPI + ' `### Shape` line 69 (`a lily pool`)',
  'A single drop falls into a still pool: one soft round plop, mid pitch, close, ends at once.' + NV, 0.8, 'one-shot', 2, 'could', '', ''),
 ('LA7', 'ferns', 'ferns and bluebell stems stir', 'game-plan/boss-cards/LA7-gloaming-glade.md line 9 (ferns); ' + SPI + ' line 69 (`bluebells`)',
  'A light breath of air stirs ferns and flower stems: soft green rustle, mid-bright, close, fades out.' + NV, 2.0, 'one-shot', 2, 'could', '',
  'The plan gives no sound to the fireflies, the glowing toadstools or the drifting seeds, so they have no row.'),
 ('LA8', 'birch', 'a gust stirs the gold-leaved birches', SPI + ' `### Shape` line 70 (`gold-leaved birches`)',
  'A light gust stirs a stand of birch trees: a soft bright papery leaf shimmer that swells and fades, above and near, fades to nothing.' + NV, 3.0, 'one-shot', 2, 'should', '', ''),
 ('LA8', 'channel', 'water in the azure pools and channels', 'game-plan/boss-cards/LA8-dawnreach-terrace.md line 9 (azure water channels and pools); ' + SPI + ' line 70 (`azure pools`)',
  'Water spilling gently along a shallow stone channel: a light even trickle over smooth stone, bright and clear, close, even level so it loops.' + NV, 15, 'loop', 1, 'could', '',
  'Heard only near the water. The drifting feathers and gold leaves have no sound and no row.'),
 ('LA8', 'compass', 'the Dawn Compass inlay brightens when a ring locks', 'game-plan/boss-cards/LA8-dawnreach-terrace.md line 11 (`its inlay brightens into the Dawn Compass`)',
  'A wide stone floor warming in sunlight: one soft low swell of air with a faint ring of struck marble, clear and gentle, wide, fades out. No bell melody, no choir.' + NV, 1.5, 'one-shot', 1, 'could', '',
  'The plan calls the Compass `floor art, neutral, never a mark`, so its sound must stay quiet and must not read as a warning. May share the take of the LA8 ring wall rise.'),
]
for (k, tag, ev, ref, s, ln, loop, var, tier, old, note) in SC:
    R(k + '_sc_' + tag, 'A', k + ' ' + L[k]['name'] + ': ' + ev, ref,
      'At random gaps in a level, or when the rider is near the drawn prop',
      'constant' if loop == 'loop' else 'per minute', 'no', s, ln, loop, var, tier, old=old,
      note=(note + ' ' if note else '') + 'PROPOSAL: scenery sound; stops or drops when a boss ring locks.')

# ------------------------------------------------------- group A: the ring wall
WALL = {
 'LA1': ('A row of sharpened wooden stakes drives up out of packed earth: several fast wood thuds running round in a circle, low and dry, with one snap of cloth at the end. Outdoors, stops dead.',
         'A horse and armour scrape to a stop against rough wooden stakes: short dry wood rasp with a small splinter crackle, mid pitch, close, ends at once.',
         'Wooden stakes split and tumble apart all at once: a dry burst of cracking wood falling to earth, mid-low, fading out.'),
 'LA2': ('A thick hedge of thorn branches grows up fast out of the ground: a rush of rustling stems and dry leaves twisting upward, mid-low and woody, close, ends with a tight settle. No creak.',
         'Armour and horse scrape against stiff thorn branches: short scratchy rasp of thorns on metal with a few snapping twigs, bright and dry, close, ends at once.',
         'A thorn hedge falls apart: brittle branches snapping and dropping in a quick scatter, dry and mid-bright, fading out.'),
 'LA3': ('Thick wooden posts push up through shallow water and mud: a ring of wet thuds and sloshes, low and heavy, close, ends with water running off.',
         'Armour scrapes along a soft rotten wooden post: short dull wet wood rasp with a small splash, low-mid, close, ends at once.',
         'Rotten posts collapse into shallow water: soft wood crumbling and several splashes, low and wet, fading out.'),
 'LA4': ('A wall of sand whips up from the ground: a fast rising rush of wind-driven sand circling round, gritty and bright, wide, settles into a steady whirl.',
         'Armour and horse hit a wall of flying sand: a short harsh blast of grit on metal, bright and dry, close, ends at once.',
         'A whirling wall of sand loses its wind and drops: the rushing hiss falls quickly in pitch and loudness and sand patters to the ground.'),
 'LA5': ('Tall shards of ice thrust up out of packed snow: a fast run of hard glassy cracks circling round, bright and sharp, outdoors, ends with a few falling chips.',
         'Armour grinds against a wall of ice: short hard squealing scrape of metal on ice with chips flying, bright and cold, close, ends at once.',
         'A wall of ice shards shatters and falls: a bright glassy burst and tinkling pieces landing on snow, fading out.'),
 'LA6': ('Iron spikes ram up through stone: a fast ring of heavy metal clangs on rock, low and hard, enclosed, ends with a brief ring-off and a few sparks ticking.',
         'Armour scrapes along hot iron spikes: short metal on metal rasp with a spit of sparks, mid-bright and harsh, close, ends at once.',
         'Iron spikes snap and fall on stone: clattering metal bars and a puff of embers, mid-low, fading out.'),
 'LA7': ('A ring of fat soft mushrooms and flower stems pushes up through moss: a quick run of damp pops and soft earthy squeaks, mid pitch, close, ends with a faint breathy settle. No chime.',
         'Armour and horse bump a wall of springy mushroom caps: short soft squashy rub with a puff of dry spores, dull, close, ends at once.',
         'Mushroom caps burst and stems fall: a quick scatter of soft pops and a puff of spores, light and mid-bright, fading out.'),
 'LA8': ('Thin metal inlay lifts out of a marble floor into a standing ring: a smooth rising ring of struck gold leaf on stone, clear and bright, wide and open, holds one clean tone and settles. No choir.',
         'Armour and horse stop against a taut sheet of light: a short dry buzz like a bow drawn hard across a metal edge, bright, close, ends at once. Made from a bowed metal source, not electronic.',
         'A thin ring of gold inlay drops back flat onto marble: a falling shimmer of light metal on stone and one soft settle, bright, fading out.'),
}
for d in LANDS:
    k = d['k']
    ref = BOSS + ' line %d (`Arena wall: %s`)' % (d['wall_line'], d['wall'])
    if k == 'LA1':
        ref = BOSS + ' line %d (`Arena wall: %s`)' % (d['wall_line'], d['wall'])
    rise, touch, brk = WALL[k]
    R(k + '_wall_rise', 'A', k + ' ' + d['name'] + ': the ring wall rises when the arena locks',
      ref + '; ' + BOSS + ' `### The 3 second warning` (`rises in 0.5 s`)',
      'At 3.0 s of the boss or lord warning, as the ring locks', 'per run', 'no', rise + NV, 1.0,
      'one-shot', 1, 'should',
      note='Plays two or three times in a level (boss times) and once more for the lord in level 10. ' + OVER_B)
    R(k + '_wall_touch', 'A', k + ' ' + d['name'] + ': the rider rides into the ring wall',
      ref + '; ' + BOSS + ' `### The arena ring`',
      'Each time the horse is stopped by the wall of a locked ring', 'per minute',
      'yes `Riding into it stops the horse against it with a short rasp sound and a puff of the wall\'s material`',
      touch + NV, 0.4, 'one-shot', 2, 'should',
      note='The plan says a rasp in the material of the wall, so each land needs its own. ' + OVER_B)
    R(k + '_wall_break', 'A', k + ' ' + d['name'] + ': the ring wall breaks apart when the boss dies',
      ref + '; ' + BOSS + ' `### The arena ring` (`the wall breaks apart into experience gems`, `the band fades in 0.8 s`)',
      'At the death of a boss or a lord, as the ring opens', 'per run', 'no', brk + NV, 0.8,
      'one-shot', 1, 'should', old='B18',
      note='The gems themselves are the pickup sound of another reader. Old cue B18 was one cue for every land. ' + OVER_B)

R('LA4_wall_loop', 'A', 'LA4 Scorched Wastes: the whirling wall of sand while a ring stands',
  BOSS + ' line 737 (`Arena wall: a whirling wall of sand`)',
  'From ring lock to boss death, heard more when the rider is near the wall', 'constant', 'no',
  'A ring of sand whirling fast in a circle: steady gritty rushing hiss with a slow turning motion, mid-bright, all around at a distance, even level so it loops.' + NV,
  10, 'loop', 1, 'could',
  note='The only wall the plan describes as moving (`whirling`). The other seven walls stand still and get no loop (PROPOSAL). ' + OVER_B)

# -------------------------------------------- group A: land rule hazards (D36)
HZ = [
 ('LA2', 'snag_tell', 'Briar Snags: a snag starts (0.60 s warning)', BEH + ' `#### Briar Snags, LA2 Swarmer, Skirmisher and Splitter` line 537',
  'yes `Sound: a light wood creak distinct from the attack.`',
  'A thin woody stem bends and tightens: one light short wood creak, dry and mid-high, close to the ground, ends cleanly.' + NV, 0.6, 3, 'must', ''),
 ('LA3', 'bile_tell', 'Lingering Bile: a pool starts (0.60 s warning)', BEH + ' `#### Lingering Bile, LA3 Flanker, Skirmisher and Sapper` line 548',
  'yes `Sound: low sizzle.`',
  'Sour liquid spatters onto wet ground and starts to fizz: a low soft sizzle that rises a little, dull and wet, close, ends as the pool forms.' + NV, 0.6, 3, 'must', ''),
 ('LA3', 'bile_pool', 'Lingering Bile: the pool bubbles while live (2.50 s), then fades', BEH + ' `#### Lingering Bile, LA3 Flanker, Skirmisher and Sapper` line 548 (`bubbles rise`; `Bubbles break, surface drops, wet stain fades`)',
  'no',
  'A shallow pool of thick liquid bubbling: small quick wet bubbles over a faint low fizz, dull, close, thins out and stops at the end.' + NV, 2.5, 1, 'could',
  'The plan draws the bubbling and gives it no sound word. PROPOSAL: quiet, so the 0.60 s sizzle stays the cue.'),
 ('LA4', 'ridge_tell', 'Sand Ridges: a ridge starts (0.70 s warning)', BEH + ' `#### Sand Ridges, LA4 Flanker, Heavy Shieldbearer and Charger` line 559',
  'yes `soft dry rattle, distinct from the parent attack`',
  'Grains of sand and grit running fast along the ground toward one line: a soft dry rattle, mid-bright, close, ends as the ridge sets.' + NV, 0.7, 3, 'must', ''),
 ('LA4', 'ridge_crumble', 'Sand Ridges: the ridge crumbles after 2.00 s', BEH + ' `#### Sand Ridges, LA4 Flanker, Heavy Shieldbearer and Charger` line 559 (`harmless crumble`)',
  'no',
  'A low ridge of packed sand slumps flat: one soft dry slump and a short trickle, low-mid, close, ends fast.' + NV, 0.5, 2, 'could', ''),
 ('LA5', 'shard_tell', 'Shatter Shards: shard lines start (0.75 s warning)', BEH + ' `#### Shatter Shards, LA5 Flanker, Skirmisher and Sapper` line 570',
  'yes `Sound: pause then a distinct brittle crackle.`',
  'Thin ice creeping outward along the ground in lines: a beat of quiet, then a quick brittle crackle, bright and dry, close, ends sharply.' + NV, 0.75, 3, 'must',
  'The ring wall of this land is also ice: keep the wall sounds lower and heavier than this crackle.'),
 ('LA6', 'cinder_tell', 'Cinder Fall: cinders start to fall (0.85 s warning)', BEH + ' `#### Cinder Fall, LA6 Flanker, Heavy Shieldbearer and Charger` line 581',
  'yes `Sound: dry low hiss then a single raised crack.`',
  'Hot cinders dropping through air onto stone: a dry low hiss, then one single sharp crack of splitting hot rock, mid-bright, close, ends at the crack.' + NV, 0.85, 3, 'must', ''),
 ('LA7', 'glamour_appear', 'Fae Glamour: a false copy threads in (0.25 s)', BEH + ' `#### Fae Glamour, LA7 Flanker, Skirmisher and Splitter` line 592 (`GlamourAppear` 0.25 s)',
  'no',
  'A quick breath of air drawn through tall grass: one soft thin whisper of wind that rises slightly, bright, close, ends at once. No chime.' + NV, 0.25, 2, 'could',
  'QUESTION 4 in NOTES.md: I recommend no sound at all here, so the trick stays in the eye; the row is kept so the lead can rule.'),
 ('LA7', 'glamour_pop', 'Fae Glamour: a false copy pops', BEH + ' `#### Fae Glamour, LA7 Flanker, Skirmisher and Splitter` line 592 (`a rider or weapon touch pops it`)',
  'no',
  'A film of water bursting in air: one tiny soft airy pop with a puff of breath, bright, close, ends at once. No chime.' + NV, 0.2, 3, 'should',
  'The plan draws the pop and gives it no sound word. It tells the rider the copy was false, and the outline drop shows it too.'),
]
for (k, tag, ev, ref, says, s, ln, var, tier, note) in HZ:
    R(k + '_hz_' + tag, 'A', k + ' ' + L[k]['name'] + ' land rule, ' + ev, ref,
      'Each time an enemy of the land starts the land rule (caps and rates in ' + BEH + ' `### Land rule caps and frequency (D36)`)',
      'per minute', says, s, ln, 'one-shot', var, tier,
      note=(note + ' ' if note else '') + 'The plan gives a few starts per minute for each land rule. ' + OVER_E)

# ------------------------------------------------------ group S: land run tracks
NOHORN = ' No war horn in any run track: the plan keeps the horn for the boss warning (`The horn is the boss cue; no attack uses it.`).'
TR = {
 'LA1': ('Steady and resolute, a knight riding out: a walking march at about 100 beats a minute. Low bowed strings hold the ground, a plucked lute carries a plain tune, a hand drum keeps the step and one worn bell marks the turn of the phrase. Warm, open, not sad. No singing.',
         'First land, `where every kit is first learned plain` (' + BOSS + ' line 688), so the plainest track.'),
 'LA2': ('Hushed and uneasy, something watching from the trees: slow, about 85 beats a minute. A low wooden flute and a held note on bowed strings, a soft deep drum like a heartbeat, long gaps. Dark and close. No singing.',
         'Theme `roots, thorns, moonlight` (' + BOSS + ' line 703).'),
 'LA3': ('Heavy, sour and slow, wading through a drowned place: about 75 beats a minute. A low reed pipe, an airy drone, a muffled drum that drags behind the beat, a bowed low string that sags in pitch. Damp and dull. No singing.',
         'Theme `black water, acid, mud and drowning` (' + BOSS + ' line 720).'),
 'LA4': ('Hot, proud and driving, riding hard across open sand: about 110 beats a minute. A frame drum and hand claps of wood on wood drive it, a plucked short-necked lute plays a winding tune, a reed pipe answers. Dry and bright. No singing.',
         'Theme `sun, sand and old stone` (' + BOSS + ' line 737).'),
 'LA5': ('Bleak, wide and hard, a long climb in the cold: about 90 beats a minute. A thin high fiddle over a deep skin drum, a low bowed drone, a few struck notes on iron. Much empty space. No singing.',
         'Theme `ice, wind and frozen dead` (' + BOSS + ' line 754).'),
 'LA6': ('Grim and pounding, a forge at war: about 105 beats a minute. Heavy drums and hammer blows on iron keep a hard beat, low bowed strings grind a short figure under them. Dark, hot, relentless. No bell tune, no singing.',
         'Theme `iron, basalt, fire` (' + BOSS + ' line 771). No bell lead here: the lord enters on `a low furnace bell`.'),
 'LA7': ('Lovely and wrong, a dance that will not let you leave: a lilting three-beat dance at about 90 beats a minute. Harp and wooden flute carry a sweet tune, a fiddle shadows it slightly sour, a soft hand drum underneath. Clear and close. No chimes, no singing.',
         'Theme `a fae court turned cruel, beautiful and wrong` (' + BOSS + ' line 788). No chimes: the lord enters on `two hollow stone chimes`.'),
 'LA8': ('Solemn, bright and ordered, a guard that never stands down: a slow procession at about 95 beats a minute. High bowed strings in plain long chords, harp in even steps, a measured drum, small bright hand bells on the strong beats. Clean and very still. No choir, no singing.',
         'Theme `a heavenly host that has stood guard too long` with `choirs` (' + BOSS + ' line 807). QUESTION 5 in NOTES.md: the plan names choirs for this land, yet the lord entrance is `one held chord of a low choir`; I keep the choir out of the run track so that chord stays the lord\'s.'),
}
for d in LANDS:
    k = d['k']
    s, note = TR[k]
    R(k + '_track', 'S', k + ' ' + d['name'] + ': the music of a run in this land (land track)',
      d['look'] + '; ' + SET + ' line 29 (`audio_music_pct`)',
      'Fades in at level start and plays through the level, except in a boss or lord fight and on the results screens',
      'constant', 'no', s, 120, 'loop', 1, 'must',
      note=note + NOHORN + ' PROPOSAL: one track for all ten levels of the land; length 120 s is a PROPOSAL. Priced two ways by the writer (ElevenLabs, or supplied by Brandon at zero credits); HIS words in PLAN.md line 119: "I can use royalty, free music".')

# ------------------------------------------------------ group S: boss and lord
ALL_LANDS = '; '.join(d['k'] + ' ' + d['name'] for d in LANDS)
ALL_LORDS = '; '.join(d['lord'] for d in LANDS)

for d in LANDS:
    k = d['k']
    HORN = {
     'LA1': 'A large brass-bound war horn blown from a castle wall: one low long note, steady and full, warm, carrying across open ground, ends with a short natural fall.',
     'LA2': 'A big hollow wooden horn blown from deep among trees: one low long note, breathy and dark, muffled by forest, ends by fading into the trees.',
     'LA3': 'A waterlogged ox horn blown across a marsh: one low long note, dull and slightly flat with a wet rattle in it, wide and damp, ends by sagging in pitch.',
     'LA4': 'A long straight bronze horn blown across open desert: one low long note with a hard dry buzz, bright edged, very wide with no echo, ends cleanly.',
     'LA5': 'A great curved horn blown down a mountain pass: one low long note, cold and hollow, with a long slap-back off far rock, ends by ringing away.',
     'LA6': 'A black iron horn blown inside a stone fortress: one low long note, harsh and metallic, closed in by walls, ends with a short growl.',
     'LA7': 'A slender horn of carved wood blown softly in a glade: one low long note, smooth and too sweet, close and sheltered, ends by bending slightly upward.',
     'LA8': 'A long gold ceremonial horn blown from a high terrace: one low long note, pure and clear, very wide and open, ends cleanly with no fall.',
    }[k]
    R(k + '_horn', 'S', k + ' ' + d['name'] + ': boss warning, the war horn of the land',
      BOSS + ' `### The 3 second warning`',
      'At 0.0 s of the 3.0 s warning before a boss, Giant, Runner or Dread boss enters (and before the lord, see note)',
      'per run',
      'yes `one war horn of the land, low and long, then two drum beats at 1.0 s and 2.0 s. The horn is the boss cue; no attack uses it.`',
      HORN + ' One player only. No voice, no other music.', 2.5, 'one-shot', 1, 'must', old='B02',
      note='The same take every time (' + SYS + ' `## 13. Sound in brief`: the boss warning is `the same every time` and `needs its own sound`). The banner and the edge marker show it too. Old cue B02 was one cue for every land. QUESTION 2 in NOTES.md: whether the horn also sounds before a lord is UNKNOWN. ' + OVER_B)

R('warn_drums', 'S', 'Boss warning: the two drum beats at 1.0 s and 2.0 s',
  BOSS + ' `### The 3 second warning`',
  'At 1.0 s and 2.0 s of every boss warning, after the horn; the field clears at 1.0 s and the ring locks at 3.0 s',
  'per run',
  'yes `then two drum beats at 1.0 s and 2.0 s`',
  'One very large war drum struck once with a heavy beater: deep, dry thud with a short low boom, close, dies in under a second. One beat per file; code plays it twice.' + NV,
  1.0, 'one-shot', 1, 'must', members=ALL_LANDS, old='B02',
  note='One drum for all eight lands (PROPOSAL): the horn carries the land, the drum carries the count. ' + OVER_B)

R('music_to_boss', 'S', 'Music change: the land track gives way at a boss warning',
  BOSS + ' `### The 3 second warning`; ' + SET + ' line 29 (`starts below 100 so boss tells and hits stay clear`)',
  'From 0.0 s to 3.0 s of the warning: the land track drops under the horn and is gone by ring lock', 'per run', 'no',
  'No new sound. Code fades the land track down over the 3 seconds of the warning so the horn and the two drum beats stand alone; the boss track starts on the ring lock.',
  3.0, 'one-shot', 1, 'must', members=ALL_LANDS,
  note='PROPOSAL, made in code: 0 credits. The ambience bed drops with it.')

R('boss_track', 'S', 'Boss fight music (one track for every boss of every land)',
  BOSS + ' `## 1. The rules of a boss fight`; `### The arena ring`',
  'From ring lock to the death of a boss, Giant, Runner or Dread boss', 'constant', 'no',
  'Urgent and tight, a duel in a closed ring: fast, about 130 beats a minute. Low war drums in a driving pattern, short hard strokes on low bowed strings, a rough bowed fiddle figure on top. Dark and dry, no long tune. No horn, no singing.',
  90, 'loop', 1, 'must', members=ALL_LANDS,
  note='PROPOSAL: one shared boss track, because bosses come two or three times a level in all 80 levels and a boss fight is short. A track per land would be eight more (tier could). A Dread boss uses the same track (PROPOSAL).' + NOHORN)

R('boss_down', 'S', 'Stinger: a boss is beaten and the ring opens',
  BOSS + ' `### The arena ring` (`the wall breaks apart into experience gems`)',
  'At the death of a boss, as the wall breaks', 'per run', 'no',
  'A short rising flourish: three quick strokes on low bowed strings up to one bright struck chord on lute and drum, warm, ends on the chord with a short tail. No horn, no singing.',
  2.0, 'one-shot', 1, 'should', members=ALL_LANDS, old='B18',
  note='Played over the wall break of the land. One stinger for all lands (PROPOSAL). ' + OVER_B)

R('music_from_boss', 'S', 'Music change: the land track returns after a boss',
  BOSS + ' `### The arena ring` (`the band fades in 0.8 s`)',
  'After the boss-down stinger: the boss track is cut at the death and the land track fades back in', 'per run', 'no',
  'No new sound. Code stops the boss track at the kill, lets the stinger play, then fades the land track and the ambience bed back in over about 2 seconds from where the track was, not from its start.',
  2.0, 'one-shot', 1, 'must', members=ALL_LANDS,
  note='PROPOSAL, made in code: 0 credits.')

LORD_ENT = {
 'LA1': ('`Blue flags snap once at entrance.`',
         'Several large cloth flags snapping taut together in one gust: a single hard crack of heavy fabric, dry and mid-low, open courtyard, ends at once.', 1.0, 'B19',
         'The plan gives the Keep no other entrance sound; the flag snap is what it names.'),
 'LA2': ('`A single low answering howl enters with him.`',
         'One large wolf howling once from far off among trees: low, long and falling, dark, distant and damp, fades into the forest. One animal only.', 3.0, 'B22',
         'An animal voice, not a spoken word.'),
 'LA3': ('`The entrance is a gulp of water followed by iron hitting a stone.`',
         'A large body rising through deep water: one heavy wet gulp, then a single blow of iron on wet stone, low and dull, close, ends on the ring of the iron.', 2.0, 'B21', ''),
 'LA4': ('`Entrance uses grinding stone and one low gust.`',
         'A great stone slab dragging across stone, then one low gust of wind through a ruin: deep dry grind, then a hollow moan, wide and dry, fades away.', 3.0, 'B20', ''),
 'LA5': ('`Entrance sound is a wind breath cut suddenly short.`',
         'A hard cold gust swelling for a second and cut off dead: airy and bright, wide, then sudden full silence with no tail.', 1.5, 'B23',
         'The ambience bed must be out before this plays, or the cut is not heard.'),
 'LA6': ('`Entrance uses a low furnace bell.`',
         'One huge cracked iron bell struck once in a stone furnace hall: very low, dull and long, closed in, rings down slowly.', 4.0, '', ''),
 'LA7': ('`Use two hollow stone chimes for entrance.`',
         'Two hollow stone tubes struck one after the other, the second a little lower: soft clear knocks with a short hollow ring, close and still, each fades fast.', 2.0, '', ''),
 'LA8': ('`Entrance sound: one held chord of a low choir that cuts to stone footfalls.`',
         'A low choir of men holding one chord on an open vowel, no words, for about three seconds, cut off dead; then three slow heavy footfalls of stone on marble, wide and open. No melody, no words.', 5.0, '',
         'The choir sings no word (no spoken line). This is the one place my rows use a voice.'),
}
for d in LANDS:
    k = d['k']
    says, s, ln, old, note = LORD_ENT[k]
    R(k + '_lord_enter', 'S', k + ' ' + d['name'] + ': the lord ' + d['lord'] + ' enters (entrance sound)',
      LORD + ' Arena line %d; `### Fight, space and warnings` (`lord_entry_warning_s` = 3.0)' % d['arena_line'],
      'In the 3.0 s lord warning at 15:00 of level 10, once per lord fight', 'rare',
      'yes ' + says + ' and `Show the title and a distinct entrance sound`',
      s + ('' if k == 'LA8' else NV), ln, 'one-shot', 1, 'must', old=old,
      note=(note + ' ' if note else '') + 'Plan rule: `Do not use the entrance sound as an attack cue.` The title banner shows the arrival too. ' + OVER_L)

R('music_to_lord', 'S', 'Music change: silence under the lord entrance, then the lord track',
  LORD + ' `### Fight, space and warnings`',
  'In the 3.0 s lord warning: the land track and the bed fade out fast, the entrance sound plays alone, the lord track starts at ring lock',
  'rare', 'no',
  'No new sound. Code fades the land track and the ambience bed to silence in about half a second, holds the silence under the entrance sound, and starts the lord track when the ring locks.',
  3.0, 'one-shot', 1, 'must', members=ALL_LORDS,
  note='PROPOSAL, made in code: 0 credits.')

R('lord_track', 'S', 'Lord fight music (one track for the eight lords)',
  LORD + ' `### Fight, space and warnings` (three phases)',
  'From ring lock to the last hit on a lord, level 10 of each land', 'constant', 'no',
  'Grave and heavy, the last fight of a land: about 120 beats a minute. Led by deep drums in a slow strong pattern, with fast short strokes on low bowed strings and a long low bowed drone under them. Everything sits low; the middle and high range is left empty. Wide and dark, builds and never resolves. No bells, no chimes, no choir, no horn, no howl, no singing.',
  120, 'loop', 1, 'must', members=ALL_LORDS,
  note='PROPOSAL: one shared lord track; a rider hears it once per land. The plan clocks the scripted lord fights at 132.3 s to 179.8 s (' + LORD + ' `## Fight tempo` line 763), so the loop comes round at least once. From the lord_sound_reader (its NOTES.md section 6): 21 lord tell rows are pitched (chime, bell, chord, choir), so this track stays low and led by drums. PROPOSAL of both of us: the drive steps up at each of the two phase gates, by loudness in code (0 credits) or by three loops of 120 s (2 more tracks, tier could, not rowed).' + NOHORN)

R('last_lord_track', 'S', 'LA8 Highdawn Terrace: music of the last lord, the Dawn Archon',
  LORD + ' Arena line 655; ' + SYS + ' `## 9. Lands and levels` (`Beating the Dawn Archon plays the campaign ending and credits`)',
  'From ring lock to the last hit on the Dawn Archon', 'constant', 'no',
  'The lord music made broader for the end of the campaign: about 120 beats a minute. The same deep drums and fast low strings, with a second larger drum on the strong beats and the low bowed drone moved to a bright open chord. Everything still sits low. Wide and clear. No choir, no bells, no chimes, no horn, no singing.',
  120, 'loop', 1, 'could', members='The Dawn Archon',
  note='PROPOSAL, optional: without it the Dawn Archon uses the shared lord track. No choir: the Archon tells are sung chords (lord_sound_reader NOTES.md section 6), and the entrance is a choir chord.')

R('lord_phase', 'S', 'Stinger: a lord phase breaks (`Guarded`, 2.0 s)',
  LORD + ' `### Fight, space and warnings` (`lord_phase_break_s`); ' + RUN + ' line 983',
  'At two thirds and at one third of a lord health bar, twice per lord fight', 'rare', 'no',
  'One deep drum stroke with a low bowed string swell that rises for two seconds and stops: dark, wide, ends dead with no tail. No horn, no singing.',
  2.0, 'one-shot', 1, 'should', members=ALL_LORDS,
  note='The lord track holds or drops under it for the 2.0 s (code). The badge and the `Guarded` caption show the break too. ' + OVER_L)

R('lord_death_music', 'S', 'Music change: the music stops at the last hit on a lord',
  LORD + ' line 43 (`lord_death_s` = 3.0 s, six death keys)',
  'At the final lord hit: the lord track cuts, the 3.0 s death plays with effects only', 'rare', 'no',
  'No new sound. Code cuts the lord track on the last hit and leaves the three seconds of the death to the lord\'s own sounds.',
  3.0, 'one-shot', 1, 'must', members=ALL_LORDS,
  note='PROPOSAL, made in code: 0 credits. For the Dawn Archon the plan says `No flare or fall into clouds` and `the morning floor is still`, so silence fits best there. The six death keys are the lord reader side.')

R('land_cleared', 'S', 'Stinger: the land is cleared (`Level clear` after a lord)',
  LORD + ' line 847 (`run.boss.stage_clear`, `Level clear`); line 43',
  'When the `Level clear` caption shows after a lord dies, as the gems sweep in', 'rare', 'no',
  'A full, slow victory flourish: low strings and drums rise through three chords to a bright held chord with lute, harp and one clear struck bell, warm and wide, the last chord rings out. No horn, no singing.',
  5.0, 'one-shot', 1, 'must', members=ALL_LORDS, old='R11',
  note='The biggest reward stinger of a land. The mount reveal and the map fog that follow are the menu reader side. ' + OVER_R)

R('level_cleared', 'S', 'Stinger: a level is cleared (levels 1 to 9, last kill)',
  EX + ' section F (last kill, gem fly-in `victory_settle_s`, then Victory); ' + SYS + ' `## 2. One run, start to finish`',
  'At the last kill of levels 1 to 9, as the gems sweep in before Victory', 'per run', 'no',
  'A short bright flourish: two rising chords on lute and low strings with a drum roll into one struck chord, warm, ends with a short tail. No horn, no singing.',
  3.0, 'one-shot', 1, 'must', old='R11',
  note='PROPOSAL: a shorter kin of the land-cleared stinger, same tune, so the lord clear feels larger. ' + OVER_R)

R('victory_bed', 'S', 'Victory screen music',
  RUN + ' `## Screen 13: Victory (`UI11-2`)` line 777; ' + EX + ' section F',
  'While the Victory screen is up, after the clear stinger', 'per run', 'no',
  'Calm and content, the ride home at dusk: slow, about 70 beats a minute. A plucked lute plays a plain warm tune over soft low strings, no drums. Close and quiet. No singing.',
  60, 'loop', 1, 'should',
  note='PROPOSAL. ' + OVER_R)

R('death_music', 'S', 'Music change: the knight falls (death moment and `FALLEN` prompt)',
  EX + ' G1 line 93, G2 line 95; ' + RUN + ' `## Screen 23 (New): Revive prompt and post-revive safety window` line 1121 (`FALLEN`, `Rise again`, `Fall`)',
  'At a lethal hit: the track drops; it stays low while the `FALLEN` prompt waits', 'per run', 'no',
  'No new sound. Code drops the music to a low, muffled level at the lethal hit and holds it there while the prompt is up.',
  1.0, 'one-shot', 1, 'must',
  note='PROPOSAL, made in code: 0 credits. The hurt and fall sounds of the knight are the rider reader side.')

R('revive_sting', 'S', 'Stinger: `Rise again` (revive)',
  EX + ' G2 line 95; ' + RUN + ' line 1130',
  'When the player presses `Rise again`; the music comes back up from where it was', 'rare', 'no',
  'One strong rising stroke on low bowed strings into a single drum hit: warm and firm, close, ends on the hit. No horn, no singing.',
  1.5, 'one-shot', 1, 'should',
  note='The track never restarts on a revive (PROPOSAL, from the Nov 27 research). ' + OVER_R)

R('defeat_sting', 'S', 'Stinger: defeat (the run is lost)',
  EX + ' G1 line 93 (`the death moment and Defeat`); ' + RUN + ' `## Screen 14: Defeat (`UI11-4`)` line 831',
  'At the death moment with no revive left, or after `Fall`, as Defeat opens', 'per run', 'no',
  'A slow falling phrase: low bowed strings step down three notes to a dark held note, with one soft drum stroke under the last, wide and dull, fades out. No horn, no singing.',
  4.0, 'one-shot', 1, 'must', old='R12',
  note='A death pays gold in this game, so sad but not harsh (PROPOSAL).')

R('defeat_bed', 'S', 'Defeat screen music',
  RUN + ' `## Screen 14: Defeat (`UI11-4`)` line 831',
  'While the Defeat screen is up, after the defeat stinger', 'per run', 'no',
  'Quiet and tired, embers after a lost fight: very slow, about 60 beats a minute. One low bowed string holds long notes under a few plucked lute notes, no drums. Close and dark. No singing.',
  60, 'loop', 1, 'could',
  note='PROPOSAL: may be left out, with the Victory music played lower and slower instead. ' + OVER_R)

R('music_cards', 'S', 'Music change: the level-up card screen',
  RUN + ' `## Screen 4: Level-up cards (`UI3-1`)` line 373; ' + SYS + ' `## 2. One run, start to finish`',
  'Each time the card screen opens and closes', 'per minute', 'no',
  'No new sound. Code lowers the music a little and dulls it while the cards are up, and brings it back when a card is taken. The track keeps running; it never restarts.',
  0.5, 'one-shot', 1, 'must',
  note='PROPOSAL, made in code: 0 credits. The level-up rise and the card sounds are the run screen reader side.')

R('chest_fanfare', 'S', 'Stinger: the chest item fanfare',
  SET + ' line 98 (`Five-moment animated reveal with spin, glow rise and item fanfare`); ' + SYS + ' line 298 (one, three or five items)',
  'At the peak of a chest reveal, once per chest', 'per run',
  'yes `item fanfare`',
  'A bright short fanfare without horns: a quick run up on lute and harp to one ringing struck chord with a small bell, warm and close, ends with a short tail. No horn, no singing.',
  2.5, 'one-shot', 1, 'must', old='R07',
  note='The plan has three sizes of peak (one, three and five items); whether each gets its own fanfare is the run screen reader side. Old cues R07 and R08. ' + OVER_R)

R('music_chest', 'S', 'Music change: the chest, evolution and fusion screens',
  SET + ' line 98; ' + RUN + ' `## Screen 5: Chest opening as five moments (`UI13-1`)` line 433; ' + SYS + ' `## 2. One run, start to finish`',
  'While a chest reveal, an evolution or a fusion screen is up', 'per run', 'no',
  'No new sound. Code drops the music low for the reveal so the fanfare has room, and brings it back when the screen closes. The track keeps running.',
  0.5, 'one-shot', 1, 'must', shares=['music_cards'],
  note='PROPOSAL, made in code: 0 credits.')

R('music_pause', 'S', 'Music change: Pause, and the app in the background',
  SET + ' lines 28 to 31 (`audio_mute_background`); ' + EX + ' I4',
  'While Pause is open; and when the app loses focus', 'per run', 'no',
  'No new sound. Code lowers and dulls the music on Pause; with `audio_mute_background` on, all sound stops while the app is in the background.',
  0.5, 'one-shot', 1, 'must', shares=['music_cards'],
  note='PROPOSAL for Pause, made in code. The background mute is STATED in the plan.')

R('run_start', 'S', 'Stinger: a level begins',
  SYS + ' `## 2. One run, start to finish`',
  'At level start, before the land track fades in', 'per run', 'no',
  'Two firm strokes on a deep drum and one rising chord on low strings: warm, close, ends as the track begins. No horn, no singing.',
  2.0, 'one-shot', 1, 'could', old='R01',
  note='The plan names no sound here. PROPOSAL: could be dropped; the land track fading in may be enough.')

R('ending_track', 'S', 'Campaign ending music (after the Dawn Archon, first clear)',
  SYS + ' `## 9. Lands and levels` (`Beating the Dawn Archon plays the campaign ending and credits (to be drawn)`); game-plan/SCREENS-menus.md line 40',
  'On the Campaign ending screen, once per save', 'rare', 'no',
  'Peace after a long war, dawn over a quiet land: slow, about 65 beats a minute. Harp and high bowed strings carry a broad warm tune, low strings join, a soft drum only at the end. Wide and clear. No singing.',
  90, 'one-shot', 1, 'should',
  note='QUESTION 6 in NOTES.md: this screen is outside a run, so it may be the menu reader\'s. ' + OVER_M)

R('credits_track', 'S', 'Credits music',
  'game-plan/SCREENS-menus.md line 41 (Credits)',
  'On the Credits screen, after the ending and from Settings', 'rare', 'no',
  'The tune of the first land returned, fuller and at ease: about 90 beats a minute. Lute, low strings, hand drum and one worn bell, warm and open. No singing.',
  120, 'loop', 1, 'could', shares=['LA1_track'],
  note='PROPOSAL: reuse the LA1 land track, 0 new credits. ' + OVER_M)


# ---------------------------------------------------------------- write out
def main():
    out = os.path.join(HERE, 'events.tsv')
    lines = ['\t'.join(COLS)]
    for i, r in enumerate(ROWS, 1):
        shares = ', '.join(str(KEYS[s]) for s in r['shares'])
        cells = [str(i), r['group'], r['event'], r['plan_ref'], r['when'], r['how_often'],
                 r['plan_says_sound'], r['sounds_like'], ('%g' % r['length_s']), r['loop'],
                 str(r['variants']), r['tier'], shares, r['members'], r['old_cue'], r['note'].strip()]
        for c in cells:
            assert '\t' not in c and '\n' not in c, (i, c)
            assert '"' not in c or 'I can use royalty, free music' in c, (i, c)
            assert all(ord(ch) < 128 for ch in c), (i, c)
        lines.append('\t'.join(cells))
    with open(out, 'w', encoding='utf-8', newline='\n') as f:
        f.write('\n'.join(lines) + '\n')
    print('wrote', out, 'rows', len(ROWS))


if __name__ == '__main__':
    main()
