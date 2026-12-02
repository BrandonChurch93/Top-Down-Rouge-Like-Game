# Rulings of the lead on the reader's questions, mails of 11:33 AM and 11:42 AM Mountain Time, Wed Dec 2, 2026.
# Each is a PROPOSAL until Brandon reads SOUND.md. Applied to the rows by build_events.py. ASCII only.
BEH = 'ENEMIES-behaviours.md'
ROS = 'ENEMIES-rosters.md'
NV = ' No voice, no music.'
TAG = ' Lead ruling %d of 11:33 AM, Dec 2 (PROPOSAL).'
# Ruling 9: seven wind-up rows go to must, because the wind-up is the warning of a regular.
MUST = ['cutin_wu_soft', 'cutin_wu_wheel', 'shove_wu_stone', 'bolt_wu_javelin', 'bolt_wu_ember', 'bolt_wu_lantern', 'kick_wu']
# Ruling 8: the plan calls the strike of these two entries silent; the code plays no strike sound for them.
SILENT = {'dive_land': (20, 'lines 212 to 214'), 'cutin_rush': (74, 'line 727')}
MAPNOTE = {20: 'No strike sound: the plan says `silent` (' + ROS + ' lines 212 to 214). The wind-up sound stays; it is the warning. Lead ruling 8 (PROPOSAL).',
           74: 'No strike sound: the plan says `silent` (' + ROS + ' line 727). The wind-up sound stays; it is the warning. Lead ruling 8 (PROPOSAL).'}
# Ruling 5: the travel loop of the burrowers is one recipe in four takes, by the ground of the land.
GROUND = [  # (tag, entry, ground, the words that change in the sentence)
    ('burrow_travel', 21, 'earth and root', 'soil shifting, small stones ticking and roots creaking'),
    ('burrow_travel_mud', 33, 'mud', 'wet mud sucking and slow thick bubbles'),
    ('burrow_travel_sand', 46, 'sand', 'dry sand hissing and sliding'),
    ('burrow_travel_ice', 58, 'ice', 'ice groaning and fine cracks ticking'),
]
# Ruling 3: the crowd bed is movement alone, no voices and no metal, so that it fits all eight lands.
BED = 'Many bodies moving over ground, heard as one restless mass at a middle distance: a low, steady shuffle and tramp with no single step standing out. Made to loop. No voices, no metal, no music.'

# Mail of 11:42 AM, answer 3: the two Erupt rows are four takes of one recipe by ground, as the travel loop is.
TAG2 = ' Lead ruling of 11:42 AM, Dec 2 (PROPOSAL).'
SUF = ['', '_mud', '_sand', '_ice']
GNAME = ['earth and root', 'mud', 'sand', 'ice']
GMEM = [21, 33, 46, 58]
ERUPT = {
 'erupt_wu': ('Erupt, wind-up: ', [
   'Earth strains from below: stones grind and grit trickles, then roots pop one after another as a crack runs along the surface. Low, dry and building.',
   'Mud strains from below: a slow wet stretch with thick bubbles rising, then the skin of the mud splits in soft pops as a crack runs along the surface. Low, wet and building.',
   'Sand strains from below: grains hiss and slide, then the packed crust gives in small dry cracks as a line runs along the surface. Low, dry and building.',
   'Ice strains from below: a low groan, then sharp cracks tick one after another as a split runs along the surface. Low, cold and building.']),
 'erupt_break': ('Erupt, strike: the body breaks out of ', [
   'Something bursts up through earth: a hard break of packed soil, then soil and stones thrown up and raining back down. Low and heavy, short tail.',
   'Something bursts up through mud: a heavy wet break, then mud thrown up and slapping back down. Low and heavy, short tail.',
   'Something bursts up through sand: a dull break of packed sand, then sand thrown up and hissing back down. Low and heavy, short tail.',
   'Something bursts up through ice: a hard break of an ice sheet, then shards thrown up and ticking back down. Low and heavy, short tail.']),
}
# Mail of 11:42 AM, answer 2: the Rally horn keeps the plan's word low and is told apart from the war horn by length and shape.
HORN = {
 'rally_horn': ('Rally, wind-up: a small hand horn',
   'A breath drawn in, then one short note on a small bone hand horn, low for a hand horn, rough at its start and cut off cleanly. Close by, under one second with the breath. No melody, no music.',
   'One body. Line 38: `None reuses the distinctive boss arrival horn`. The amended horn rule: told apart from a war horn by length and shape first (one short, cut note), since a small speaker carries length and rhythm better than low pitch; the plan\'s word `low` stays. `cooldown_s` 5.00 s, one cast at a time.'),
 'el_marching': (None,
   'A breath drawn in, then two short notes on a small bone hand horn, low for a hand horn, the second a step below the first, each rough at its start and cut off cleanly. Close by. No melody beyond the two notes, no music.',
   'A card of the elite form. The plan asks for two notes where the regular has one, so this is one new sound: the same small horn as the regular row in shares_cue_with, in two short notes. It stays apart from the boss arrival horn (line 38) by length and shape. Members blank: the bodies that take the elite form are set outside my three files.'),
}
DOUBLE = 'The ground strains from below and then gives along a new seam, in the material of the land (earth and root, mud, sand or ice). Lower and longer than a common one.' + NV

def apply(rows):
    out = []
    seen = set()
    for r in rows:
        r = dict(r)
        t = r['tag']
        if t in MUST:
            assert r['tier'] == 'should', t
            r['tier'] = 'must'
            r['note'] = r['note'].rstrip() + ' Tier must: it is a warning, and a warning in another body\'s material would read wrong.' + TAG % 9
            seen.add(t)
        if t in SILENT:
            n, where = SILENT[t]
            assert n in r['members'], t
            r['members'] = [m for m in r['members'] if m != n]
            r['note'] = r['note'].rstrip() + (' Entry %d is not in members: the plan calls its strike `silent` (' + ROS + ' %s), so the code plays no strike sound for it. Its wind-up sound stays, and a hit on the rider has its own cue.') % (n, where) + TAG % 8
            seen.add(t)
        if t == 'crowd_bed':
            r['like'] = BED
            r['note'] = r['note'].rstrip() + ' Movement alone, so that one bed fits all eight lands.' + TAG % 3
            seen.add(t)
        if t in HORN:
            ev, like, note = HORN[t]
            assert 'war horn' in r['like'], t
            if ev: r['event'] = ev
            r['like'] = like
            r['note'] = note + TAG2
            seen.add(t)
        if t == 'el_doublebreak':
            r['like'] = DOUBLE
            r['note'] = r['note'].rstrip() + ' The sound is that of the land\'s own ground: one of the four takes in shares_cue_with.' + TAG2
            seen.add(t)
        if 'erupt_wu' in r.get('shares', []):
            r['shares'] = [x for x in r['shares'] if x != 'erupt_wu'] + ['erupt_wu' + sfx for sfx in SUF]
        if t in ERUPT:
            head, likes = ERUPT[t]
            assert sorted(r['members']) == GMEM, t
            for i in range(4):
                x = dict(r)
                x['tag'] = t + SUF[i]
                x['event'] = head + GNAME[i]
                x['like'] = likes[i] + NV
                x['members'] = [GMEM[i]]
                x['shares'] = []
                if t == 'erupt_wu' and i > 0:
                    x['says'] = r['says'] + ' (the card has one sound; this ground has no roots)'
                x['note'] = ('Take %d of 4 of one recipe, by the ground of the land (earth and root; mud; sand; ice): the same shape (the ground strains, then gives) and the same length, so that the warning means the same in every land. A sound of its own each.' % (i + 1)) + TAG2
                out.append(x)
            seen.add(t)
            continue
        if t == 'burrow_travel':
            assert sorted(r['members']) == sorted(g[1] for g in GROUND)
            for i, (tag, n, ground, words) in enumerate(GROUND):
                x = dict(r)
                x['tag'] = tag
                x['event'] = 'A burrower travels under the ground: ' + ground
                x['like'] = 'Something large moves under ' + ground + ': a low muffled rumble with ' + words + ', passing from one side to the other. Made to loop.' + NV
                x['members'] = [n]
                x['shares'] = []
                x['note'] = ('Take %d of 4 of one recipe, by the ground of the land (earth and root; mud; sand; ice): the same shape and length, a sound of its own each. ' % (i + 1)
                             + 'The plan names `dirt ripple, cracked ice or moving roots`; mud and sand follow the land. Stops when the Erupt warning starts.' + TAG % 5)
                out.append(x)
            seen.add(t)
            continue
        out.append(r)
    want = set(MUST) | set(SILENT) | {'crowd_bed', 'burrow_travel', 'el_doublebreak'} | set(HORN) | set(ERUPT)
    assert seen == want, sorted(want - seen)
    return out
