#!/usr/bin/env python3
"""patch_1220.py: the frame, card_check.py and render.py after the reader's sheet of 12:12 PM.
Run once; kept for the record."""
def patch(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert a in s, (p, a[:70])
        s = s.replace(a, b, 1)
    open(p, 'w', encoding='utf-8').write(s)
def line(p, prefix, new, after=False):
    L = open(p, encoding='utf-8').read().split('\n')
    hit = [i for i, x in enumerate(L) if x.startswith(prefix)]
    assert len(hit) == 1, (prefix, len(hit))
    if after:
        L[hit[0]:hit[0] + 1] = [L[hit[0]]] + new
    else:
        L[hit[0]:hit[0] + 1] = new
    open(p, 'w', encoding='utf-8').write('\n'.join(L))
F = 'SOUND.frame.md'
BY = "'; '.join(c['id'] + ', ' + c['takes'] + ' takes, ' + c['name'] for c in cues if c['id'] not in music and int(c['takes']) > 5)"
line(F, '- A row with more than 5 takes in the list is a set', [
 "- A row with more than 5 takes in the list is a set of different surfaces under one name, not a sound heard more often; its name says so. MEASURED: {{= len([c for c in cues if c['id'] not in music and int(c['takes']) > 5]) }} such: {{= " + BY + " }}. PROPOSAL of the writer: a set is sent once a take, each take with its own words, which name its surface; the words of every take stand in `SETS.tsv` beside the list (MEASURED: {{= len(open('SETS.tsv').read().strip().split(chr(10))) - 1 }} lines).",
 "- PROPOSAL of Project Planner (`CHECK-TASK.md`, point 7): every loop is generated at {{= R['proposals']['loop_min_s'] }} s or longer, so that it is not heard as a rhythm; a loop that plays for a shorter time is cut by code, and a single step that code repeats is a one-shot. A loop holds no single event that comes round (a creak, a pop, a spark tick). MEASURED: {{= len([c for c in cues if c['id'] not in music and c['loop'] == 'loop']) }} loops among the effects, the shortest {{= s(min(float(c['length_s']) for c in cues if c['id'] not in music and c['loop'] == 'loop')) }} s.",
 "- No length in the list is under 0.1 s. A sound shorter than the generator's shortest length (0.5 s, section 5.1) is generated at that length and trimmed."])
ec = "len(rep['entry_classes']['%s'])"
line(F, '- PROPOSAL (rulings of Project Planner, Dec 2), the entry of a boss or giant:', [
 "- PROPOSAL (rulings of Project Planner, Dec 2), the entry of a boss or giant. The elite and boss reader read each of the {{= sum(len(v) for v in rep['entry_classes'].values()) }} Entry lines and classed it (MEASURED, its `build_report.json`, key `entry_classes`): {{= " + ec % 'wall' + " }} come through the ring wall, {{= " + ec % 'above' + " }} from above, {{= " + ec % 'ground' + " }} out of the ground, {{= " + ec % 'own' + " }} in a way of their own. Through the wall: one shared sound of {{= [c for c in cues if c['id'] == 'B001'][0]['takes'] }} takes (B001), one for each wall outside land 4, each take with its wall named (`SETS.tsv`); the land 4 cards have a family sound of their own. From above: one sound. Out of the ground: one sound, and a second for land 3, where the ground is mud and water. A body that steps in over the ring, or through a thing it grew, plays no shared sound; two such bodies whose cards draw no prop at entry have a short entry sound of their own (Hollow Sentinel, Giant Snow Stalker). A prop that a card's Entry line draws sounds at entry, with its key pose, whether or not the same sound is a tell later; no new cue is made for it. STATED for the reason (`ENEMIES-bosses.md`, line 99): `the marks and sounds say it`; at entry there is no mark."])
st = "rep['strikes']"
line(F, '- PROPOSAL (ruling of Project Planner, Dec 2): an attack that a card inherits from its kit', [
 "- PROPOSAL (ruling of Project Planner, Dec 2): an attack that a card inherits from its kit sounds as the kit says where the card names no sound for it, with one family row for the kit. The burrowers' travel loop, and the wind-up and the strike of their Erupt, are each made in four takes by ground from one recipe.",
 "- PROPOSAL (ruling of Project Planner, 12:08 PM): the strike of a boss attack that has no strike sound of its own takes the shared strike sound of its kind of blow. MEASURED by the reader (`build_report.json`, key `strikes`): of the 192 attacks of the 48 boss cards, {{= " + st + "['attack rows with no strike row before'] }} had no strike sound; {{= " + st + "['kind rows added'] }} shared strike rows were added (`should`, 2 takes each), which serve {{= " + st + "['served by a kind row'] }} of them; {{= " + st + "['served by the B1 or S1 strike (B4, S4)'] }} play the strike of the same card's first attack once for each lane; {{= " + st + "['helper calls (W1, W4, S3)'] }} only call helpers and have no strike sound (a rule of play, section 8). The words of the strike rows are the reader's: the kit names no strike sound."],)
line(F, '6. The bells (PROPOSAL; the order is tried at the first listening stop).', [
 "6. The bells (PROPOSAL; the order is tried at the first listening stop). Land 3 and land 8 each have several bodies that ring a bell. Inside a land the bells differ in size and pitch, and the two lands differ in kind: every bell of land 3 is wet, dull and choked; every bell of land 8 is clear and rings in open air. The knight's own bells play in every land: they are bronze, dry and close, and each is cut short or damped by the hand. No other sound of the list is a bell: the elite arrival is a mailed fist on a shield boss, and the music of land 8 holds no bell (PROPOSAL of the writer after the coverage checker's reading, 12:10 PM)."])
line(F, '| 8 | Hierarch of the Host (boss) |', [
 "| all | the menu's new-thing sound and the sound of a weapon that can evolve | a small bronze hand bell, struck with wood or a wrapped mallet | small, soft and warm, damped at once |",
 "| all | Thunder Bell (weapon) | a bronze hand bell struck hard | small, bright, cracked, cut off |",
 "| all | Doom Bell (the evolved weapon) | a large dark bronze bell | large, low and rough, damped |",
 "| all | an evolution, and the Storm Crown's flash | one large bronze bell in a hall | large and warm, the only bell that swells |"], after=True)
line(F, '- PROPOSAL: `the same every time` is kept by giving every cue that carries meaning one take', [
 "- PROPOSAL: `the same every time` is kept by giving every cue that carries meaning one take and no change of pitch or loudness in code. In the list these are the cues with one take in the groups of warnings, hurt, rewards and saves. A purchase is among them: the sound of money spent has one take (PROPOSAL of the writer after the numbers checker's reading, 12:05 PM; his to overrule)."])
line(F, '10. The 24 regular enemies of lands 7 and 8 are not drawn yet', [
 "11. Known limits of the boss and giant rows (STATED by the elite and boss reader, its `NOTES.md`, section 10, point 8; none holds the list). (a) STATED (`ENEMIES-bosses.md`, line 524 and line 455): the row of guards of W4 does hurt along the row, and the band of S3 gives a Graze, so W4 and S3 are more than calls for helpers; as ruled they have no strike sound, and what is heard is the W4 tell and the S3 shriek. MEASURED by the reader: 9 of the 15 helper-call attacks are W4 or S3. (b) The kit attack M3 stands in two shared strike rows (leap and spill), 3 attacks. (c) The match of a strike to its row is by the words of the moment and by kit code, not by a read of every card: UNKNOWN whether a card's own Strike pose asks for a sound unlike its kind's. The 24 giants are outside the measured 192 attacks. (d) The words of the shared strike rows are the reader's; no checker has read the strike rows, the entry classes, the flinch reads or the kit tell rows. (e) A length that is not from a checker's row, a death or a kit time is the reader's estimate.",
 "12. A tell sound that is shorter than its tell. MEASURED by the coverage checker (12:10 PM, its `flags.tsv`): 12 tell sounds are under 0.6 of the tell time their own moment gives. UNKNOWN whether a tell sound must fill its tell or may be a short mark at its start; put to Project Planner. The list keeps the readers' lengths until it is ruled."], after=True)
patch(F, [("{{= chk }}", "{{= chk }}")])

open('card_check.py', 'w', encoding='utf-8').write('''#!/usr/bin/env python3
"""card_check.py: writes src/card_check.txt, the one line of SOUND.md section 3 on the check of the
list against the 72 boss and giant cards, from the elite and boss reader's build_report.json
(ruling of Project Planner, 11:51 AM, point 9: all eight lands, after the reader's last rebuild).
Run after the reader's last rebuild, then render.py."""
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
P = '/home/user/workspace/dk_decisions/round7/elite_boss_sound_reader/build_report.json'
d = json.load(open(P, encoding='utf-8'))
t = d['checkers_total']
n = lambda x: '{:,}'.format(int(x))
names = sorted(set(v['checker'] for v in d['checkers_by_land'].values()))
assert t['reader rows checked'] == t['ok'] + t['not ok'] and t['slots rows'] == t['reader rows checked'] + t['gap']
line = ('The check against the cards (MEASURED by the script of the elite and boss reader, its `build_report.json`, keys `checkers_total` and `checkers_by_land`): '
        '%d checkers read the %s boss and giant cards of all %d lands whole and wrote %s rows of findings. '
        '%s of the reader\\'s rows were checked: %s stood as written and %s did not (%s moved to another moment, %s reworded, %s given another length; a row can have more than one). '
        '%s moments that the cards call for and the first reading had missed were added. '
        'All %s sounds that the cards name are in the list (%s of %s).'
        % (len(names), n(t['cards read whole']), len(d['checkers_by_land']), n(t['slots rows']),
           n(t['reader rows checked']), n(t['ok']), n(t['not ok']), n(t['move']), n(t['reword']), n(t['length']),
           n(t['gap']), n(d['items_done']), n(d['items_done']), n(d['items_total'])))
open(os.path.join(HERE, 'src', 'card_check.txt'), 'w', encoding='utf-8').write(line + '\\n')
print(line)
''')
patch('render.py', [("    env = {'chk': chk,", "    import json as _j\n    rep = _j.load(open('/home/user/workspace/dk_decisions/round7/elite_boss_sound_reader/build_report.json', encoding='utf-8'))\n    env = {'rep': rep, 'open': open, 'chr': chr, 'chk': chk,")])
print('ok')
