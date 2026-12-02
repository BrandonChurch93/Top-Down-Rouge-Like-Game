#!/usr/bin/env python3
"""patch_1140.py: the rulings of Project Planner of 11:33 AM carried into src/, budget.py and
SOUND.frame.md. Run once; kept for the record."""
import re
A = lambda p, t: open(p, 'a', encoding='utf-8').write(t)

A('src/joins.txt', "LRD:7 + ELB:97 | the opening begins: one cue of meaning for bosses, giants and lords, with the lord row's words (lead, 11:33 AM)\n")
A('src/uses.txt', "ELB:96 | ADD:flinch_hide,flinch_wood,flinch_stone | lead, 11:33 AM: three shared flinch sounds by what the body is made of, three takes each\n")
A('src/added.txt', "\n".join([
 "flinch_hide | Boss or giant flinches: a body of hide, fur and flesh | group=B | ref=`ENEMIES-bosses.md` line 228 (`boss_flinch_s` = 0.18 s); ruling of Project Planner, 11:33 AM | when=A boss or giant of hide, fur or flesh takes a hit and flinches; it never cuts or restarts a tell sound | sl=A blow lands on a very large body of hide and flesh: a short dull padded thump with a small slap of thick skin, dry and close. No cry, no words, no music. | len=0.2 | loop=one-shot | takes=3 | tier=should",
 "flinch_wood | Boss or giant flinches: a body of wood, bark and bone | group=B | ref=`ENEMIES-bosses.md` line 228 (`boss_flinch_s` = 0.18 s); ruling of Project Planner, 11:33 AM | when=A boss or giant of wood, bark or bone takes a hit and flinches; it never cuts or restarts a tell sound | sl=A blow lands on a very large body of wood and bone: a short hollow knock with a small dry crack, close. No cry, no words, no music. | len=0.2 | loop=one-shot | takes=3 | tier=should",
 "flinch_stone | Boss or giant flinches: a body of stone and metal | group=B | ref=`ENEMIES-bosses.md` line 228 (`boss_flinch_s` = 0.18 s); ruling of Project Planner, 11:33 AM | when=A boss or giant of stone, plate or bronze takes a hit and flinches; it never cuts or restarts a tell sound | sl=A blow lands on a very large body of stone and metal: a short hard clack with a small chip of grit and a dull ring that stops at once, close. No cry, no words, no music. | len=0.2 | loop=one-shot | takes=3 | tier=should",
 ""]))
A('src/edits.txt', "\n".join([
 "LRD:7 | name=The opening begins: strike now (bosses, giants and lords) | tier=must | takes=1 | why=lead, 11:33 AM: one cue of meaning, must, one take; the body's own winded sound plays over it at should",
 "ELB:105 | when=The Runner's escape bar runs low: one tick each time the bar's clock steps, faster as the bar empties | sl=One dry tick of a wooden ratchet: a single short click of a pawl dropping on a wooden tooth, close. No voice, no music. | len=0.2 | takes=2 | tier=should | why=lead, 11:33 AM: one ratchet tick, two takes, should, played by the bar's clock",
 "ELB:104 | sl=A second war horn, lower than the war horn of the land: one long slow heavy note, made as a layer that plays under that horn in the warning and never alone. No voice, no music. | tier=could | why=lead, 11:33 AM: a layer, could",
 "ELB:10 | sl=One low soft note of a small bell, made as a layer that plays under the elite arrival sound and never alone. No voice, no music. | tier=could | why=lead, 11:33 AM: a layer, could",
 "ELB:153 | sl=Six quick beats on a small hide marching drum, tight and mid pitch, even, each with a short dry skin slap. No voice, no music. | why=the drum rule (lead, 11:33 AM): a drum of an attack is smaller, higher and fast",
 "ELB:203 | sl=Six quick muffled beats on a small procession drum under cloth, soft and mid pitch, each a dull hide tap. No voice, no music. | why=the drum rule (lead, 11:33 AM): a drum of an attack is smaller, higher and fast",
 "ELB:292 | sl=Six quick beats on small hide hand drums, dry and mid pitch, even, like a line advancing. No voice, no music. | why=the drum rule (lead, 11:33 AM): a drum of an attack is smaller, higher and fast",
 "ELB:427 | sl=Six quick soft pulses like a small drum heard through earth, round and mid pitch, even, each with a faint flutter of silk. No voice, no music. | why=the drum rule (lead, 11:33 AM): a drum of an attack is smaller, higher and fast",
 "ELB:244 | sl=A small cracked bronze hand bell tolls from the bank: one slow stroke, the highest bell of this land, wet and dull with a buzz from the crack; three takes at different pitches for three banks. No voice, no music. | why=the bell order of land 3 (lead, 11:33 AM): the smallest and highest",
 "ELB:77 | sl=One soft toll of a ship's bell of middle size heard as if under water, dull and wavering, at mid pitch, with a faint lap of water. No voice, no music. | why=the bell order of land 3: the witch rings the same middle bell on arrival as in her tell",
 "ELB:31 | sl=Three slow tolls of a ship's bell of middle size heard as if under water, dull and wavering, at mid pitch, evenly spaced. No voice, no music. | why=the bell order of land 3: the middle bell",
 "ELB:225 | sl=A great drowned bell strikes mud: one very deep dull bronze boom, the largest and lowest bell of this land, choked by water, with a heavy splash. No voice, no music. | why=the bell order of land 3: the largest and lowest",
 "ELB:69 | sl=A bronze halberd rings high as it is raised upright, then one slow toll of a large dark iron bell, low, flat and short, as it tips down. No voice, no music. | why=the bell order of land 8: the fourth of five, iron and not bronze",
 "ELB:486 | sl=One toll of a clear silver-toned bell of middle size, mid-high, bright and long, ringing out over an open terrace. No voice, no music. | why=the bell order of land 8: the middle bell, the only one with a long ring",
 "ELB:495 | sl=One struck note of a very large bronze bell, the deepest of this land, swelling a little, then damped by a hand. No voice, no music. | why=the bell order of land 8: the largest and lowest, always damped",
 "ELB:499 | sl=Six strokes of a very large bronze bell, the deepest of this land, slow and even, each damped before the next. No voice, no music. | why=the bell order of land 8: the largest and lowest, always damped",
 ""]))

# budget.py: read the snap copy; the reader's second cut, named and priced, not applied
p = 'budget.py'; s = open(p).read()
a = "elb = read_tsv(os.path.join(HERE, '..', 'elite_boss_sound_reader', 'events.tsv'))"
assert a in s
s = s.replace(a, "elb = read_tsv(reader_path('elite_boss_sound_reader'))", 1)
a = "    w('3b. Group B beside its other reading"
b = '''    # the second cut of the elite and boss reader: priced here, not applied
    giants = set()
    for g in read_tsv(os.path.join(HERE, '..', 'lord_sound_reader', 'boss_cards_sounds_needed.tsv')):
        if g.get('boss_or_giant', '').strip() == 'giant':
            giants.add(g['card_name'].strip())
    cutg, cutd, dread_seen = set(), set(), {}
    for e in elb:
        if e['group'] != 'B' or not e['note'].startswith('kind own'):
            continue
        c = cuerow.get('ELB:' + e['row'])
        if c is None:
            continue
        card = e['event'].split(' (LA')[0].strip()
        if 'Dread form only' in e['note']:
            dread_seen[card] = dread_seen.get(card, 0) + 1
            if dread_seen[card] > 1:
                cutd.add(c['id'])
        elif card in giants and 'giant-only move' not in e['note']:
            cutg.add(c['id'])
    cutall = cutg | cutd
    cutrows = [r for r in sfx if r['id'] in cutall]
    second_cut = {'giant_cards': len(giants), 'giant_cues': len(cutg), 'dread_cues': len(cutd),
                  'cues': len(cutall), 'takes': sum(r['takes_n'] for r in cutrows),
                  'credits': cr(sum(r['one'] * r['takes_n'] for r in cutrows)),
                  'credits_must': cr(sum(r['one'] * r['takes_n'] for r in cutrows if r['tier'] == 'must'))}
    groupb['second_cut'] = second_cut
'''
assert a in s
s = s.replace(a, b + a, 1)
a = "    rs = P['reserve_share']\n    w('4. The reserve"
b = '''    w('3c. The first thing to drop if the number must be smaller than the list (named, not applied:')
    w('   ruling of Project Planner, 11:33 AM, no cut of giants or Dread forms is made in the list)')
    w('   The second cut of the elite and boss reader (its NOTES.md, section 9, question 3): a giant uses the')
    w('   family sounds of the regular enemy it is made from, lower in code, and keeps a sound of its own only for')
    w('   its giant-only move; a Dread form adds one sound only.')
    w('   MEASURED by this script: %d giant cards; %d cues of giants outside their giant-only move, %d cues of' % (
        second_cut['giant_cards'], second_cut['giant_cues'], second_cut['dread_cues']))
    w('   Dread forms beyond the first: %d cues, %d takes, %d credits before the reserve (%d of them in tier must).' % (
        second_cut['cues'], second_cut['takes'], second_cut['credits'], second_cut['credits_must']))
    w('')
'''
assert a in s
s = s.replace(a, b + a, 1)
open(p, 'w').write(s)

# SOUND.frame.md
p = 'SOUND.frame.md'; s = open(p).read()
def sub(a, b):
    global s
    assert a in s, a[:60]
    s = s.replace(a, b, 1)
i = s.index('4. STATED (`ENEMIES-bosses.md`, `### The 3 second warning`, line 59)')
j = s.index('### 4.2 What the competitors do')
rule = '''4. The horn rule. STATED (`ENEMIES-bosses.md`, `### The 3 second warning`, line 59): `The horn is the boss cue; no attack uses it.` STATED (`ENEMIES-behaviours.md`, line 38): `None reuses the distinctive boss arrival horn`. STATED (`ENEMIES-bosses.md`, line 490, the Warlord's tell): `Sound: three short horn blasts.` PROPOSAL, a reading of Project Planner that joins line 59 and line 490: the war horn of the land, low and long, is the boss warning's alone. A horn that a body carries (the Warlord's blasts, the Sand-Khan's entry, the Herald's two calls, the War Banner's rally and Marching Rally of the regular enemies, the Rallying Horn pickup, the Frost Horn weapon) is a small horn, pitched well above the war horn, thin, reedy or cracked, in short blasts. No sound but the eight war horns is a low horn note held longer than half a second. One layer is made to sit under the war horn in the warning of a Dread form and never plays alone.
5. The drum rule (PROPOSAL of Project Planner): the warning drum is one very large low drum in two slow beats. A drum of an attack is smaller, higher and fast.
6. The bells (PROPOSAL; the order is tried at the first listening stop). Land 3 and land 8 each have several bodies that ring a bell. Inside a land the bells differ in size and pitch, and the two lands differ in kind: every bell of land 3 is wet, dull and choked; every bell of land 8 is clear and rings in open air.

| Land | Body | Its bell | Size and pitch |
|---|---|---|---|
| 3 | Drowned Bell-Captain (boss) | a small cracked bronze hand bell | smallest, highest, with a buzz |
| 3 | Coven Mire-Witch (elite) | a ship's bell heard under water | middle, wavering |
| 3 | Drowned Colossus (boss) | a great bronze bell, choked | largest, lowest, a boom |
| 8 | Arbiter of Rays (boss) | a handful of very small bells and a click | smallest, highest |
| 8 | Chime Caller (elite) | a chime staff, a struck bar | high, pure, thin |
| 8 | Seraph of the Long Watch (boss) | a clear silver-toned bell | middle, the only long ring |
| 8 | Judicator of the Gate (elite) | a dark iron bell | large, low, flat and short |
| 8 | Hierarch of the Host (boss) | a very large bronze bell | largest, lowest, always damped |

'''
s = s[:i] + rule + s[j:]
sub("- PROPOSAL: the bells of lands 3 and 8 (two elites and five bosses ring one) are set in an order of size and pitch at the first listening stop, so that no two can be confused. The order is UNKNOWN until they are heard.",
    "- PROPOSAL: the bells of lands 3 and 8 follow the order of size and pitch in section 4.1, rule 6. Whether the order holds by ear is UNKNOWN until the first listening stop.\\n- PROPOSAL (ruling of Project Planner, Dec 2): the elite form of a regular enemy's move plays the regular's sound one fixed step lower, set once here: a playback rate of 0.89, about two semitones down (the number is a PROPOSAL of the writer). MEASURED: 15 of the 17 elite and giant cards of the behaviours file do this and 2 add a short sound of their own.".replace('\\n', '\n'))
sub("- PROPOSAL: the gem tick is held to about ten a second",
    "- PROPOSAL (ruling of Project Planner, Dec 2): a tell sound whose attack is cleared fades out in about 80 ms and is not cut. STATED (`ENEMIES-bosses.md`, line 228): `A flinch never moves the body and never restarts, retargets or delays a tell, a strike or a recovery.` So a flinch sound never cuts or restarts a tell sound.\n- PROPOSAL: the escape bar's tick is played by the bar's clock, one tick a step.\n- PROPOSAL: the gem tick is held to about ten a second")
sub("- No touch feedback of the phone in this list (5.8).\n",
    "- No touch feedback of the phone in this list (5.8).\n- No strike sound for two regular enemies: the Night Owlkin (entry 20) and the Gloam Hound (entry 74). STATED (`ENEMIES-rosters.md`, lines 213 and 727): their strike is `silent`. Their wind-up sounds still play.\n")
sub("5. The horn: line 59 of `ENEMIES-bosses.md` keeps the horn for the warning, yet the Warlord kit and four card items are horns. The list keeps them and makes them short and high (section 4.1, rule 4).",
    "5. The horn: line 59 of `ENEMIES-bosses.md` keeps the horn for the warning, yet line 490 gives the Warlord three short horn blasts, and four card items are horns. The list reads the two lines together (section 4.1, rule 4): the low, long war horn is the warning's alone, and a horn that a body carries is small, high and short.")
sub("6. One horn for each land (the list: eight, all `must`) or one horn for the game. The plan's words are `one war horn of the land`.",
    "6. One horn for each land (the list: eight of one recipe, all `must`, one take each) or one horn for the game. The plan's words are `one war horn of the land`.\n7. The 24 regular enemies of lands 7 and 8 are not drawn yet (`PROPOSAL, to be drawn` in `ENEMIES-rosters.md`). Their families are checked again when they are drawn.")
sub("Rounded up means to the next",
    "The first thing to drop if the number must be smaller than the list (named and priced, not applied; a PROPOSAL of the elite and boss reader): a giant uses the family sounds of the regular enemy it is made from, lower in code, and keeps its own sound only for its giant-only move, and a Dread form adds one sound only. MEASURED (computed by `budget.py`): {{= n(B['group_b']['second_cut']['cues']) }} sounds, {{= n(B['group_b']['second_cut']['takes']) }} takes, {{= n(B['group_b']['second_cut']['credits']) }} credits before the reserve.\n\nRounded up means to the next")
open(p, 'w').write(s)
print('patched')
