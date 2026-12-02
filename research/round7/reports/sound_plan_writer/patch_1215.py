#!/usr/bin/env python3
"""patch_1215.py: faults 2 to 12 of sound_coverage_checker (12:10 PM) and the reader's sheet of 12:12 PM.
Run once; kept for the record."""
import csv, re
def patch(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert a in s, (p, a[:70])
        s = s.replace(a, b, 1)
    open(p, 'w', encoding='utf-8').write(s)

patch('build.py', [
# words.txt: a small change of words in a finished cue, by its id
("        L = fnum(cue['length_s'])\n        if L is None or L <= 0:\n",
 "        for wf, wold, wnew, wwhy, wwhere in WORDS.get(cid, []):\n            fld = {'sl': 'sounds_like', 'when': 'plays_when', 'name': 'name'}[wf]\n            if wold == '*':\n                cue[fld] = wnew\n            elif wold in cue[fld]:\n                cue[fld] = cue[fld].replace(wold, wnew, 1)\n            else:\n                lint.append('WORDS   %s: the words to change are not in %s: %r' % (wwhere, cid, wold[:50]))\n            WORDS_USED.add(cid)\n            mergelog.append({'id': cid, 'rows': cue['from_rows'], 'changed': fld, 'why': wwhy})\n        cue['sounds_like'] = re.sub(r'(No voice, no music\\.)\\s+No voice, no music\\.$', r'\\1', cue['sounds_like'].strip())\n        L = fnum(cue['length_s'])\n        if L is None or L <= 0:\n"),
("    write_tsv(os.path.join(HERE, 'cues.tsv'), CUE_COLS, cues)\n",
 "    for wid in WORDS:\n        if wid not in WORDS_USED:\n            lint.append('WORDS   words.txt names a cue that is not in the list: %s' % wid)\n    # sets.txt: a row that is a set of surfaces has its own words for each take\n    sets, byid = [], {c['id']: c for c in cues}\n    for where, line in read_lines('sets.txt'):\n        a = [x.strip() for x in line.split('|')]\n        sets.append({'id': a[0], 'take': a[1], 'where': a[2], 'sounds_like': a[3]})\n        if a[0] not in byid:\n            lint.append('SETS    %s names a cue that is not in the list: %s' % (where, a[0]))\n        if re.search(r'`', a[3]) or not re.search(r'\\bNo [a-z]', a[3]):\n            lint.append('SETS    %s: code mark or no leave-out sentence' % where)\n    for c in cues:\n        k = len([x for x in sets if x['id'] == c['id']])\n        if (k and k != int(c['takes'])) or (not k and int(c['takes']) > 5):\n            lint.append('SETS    %s has %s takes and %d lines in sets.txt' % (c['id'], c['takes'], k))\n    write_tsv(os.path.join(HERE, 'SETS.tsv'), ['id', 'take', 'where', 'sounds_like'], sets)\n    write_tsv(os.path.join(HERE, 'cues.tsv'), CUE_COLS, cues)\n"),
("def parse_rows(", "WORDS, WORDS_USED = {}, set()\n\n\ndef parse_rows("),
])
s = open('build.py', encoding='utf-8').read()
a = "    # rows that use a cue of the writer beside their own"
assert a in s
s = s.replace(a, "    for where, line in read_lines('words.txt'):\n        w = [x.strip() for x in line.split('|')]\n        if len(w) < 5 or w[1] not in ('sl', 'when', 'name'):\n            lint.append('SRC     %s: words.txt wants ID | sl, when or name | old | new | why' % where)\n            continue\n        WORDS.setdefault(w[0], []).append((w[1], w[2], w[3], w[4], where))\n\n" + a, 1)
open('build.py', 'w', encoding='utf-8').write(s)

CK = 'the coverage checker, 12:10 PM'
W = []
def w(i, f, old, new, why): W.append(' | '.join([i, f, old, new, why]))
b = CK + ', fault 5: a bell outside the order of 4.1 rule 6'
w('S008', 'sl', 'small bright hand bells on the strong beats', 'a plucked psaltery on the strong beats', b + '; the land 8 bodies ring bells over this music')
w('S008', 'sl', 'No choir, no singing.', 'No bells, no choir, no singing.', b)
w('L003', 'sl', '*', 'A mailed fist raps twice on the iron boss of a shield, two hard ringing knocks, the second higher, with a rustle of mail, bright but soft, dry and close. No bell, no voice, no music.', b + '; PROPOSAL of the writer: the elite arrival is a warning and must not sound like the Thunder Bell')
w('L004', 'sl', '*', 'A mailed fist knocks twice on the iron boss of a shield, two dull knocks, the second lower, with retreating steps in mail, soft and dry. No bell, no voice, no music.', b + '; fault 6 and 12: it leaned on the arrival call and on the war horn')
w('L081', 'sl', '*', 'One low dull knock of a spear butt on packed earth, soft and close. No bell, no voice, no music.', b)
w('L081', 'when', 'a named elite arrives in veteran trim', 'a named elite arrives in veteran trim; a layer under the elite arrival sound, never alone', 'the use of the layer stands in the moment, not in the description')
w('W006', 'sl', 'ends far off in a soft warm burst, like one bronze bell struck inside a cloud.', 'ends far off in a soft warm burst of air.', b)
w('R027', 'sl', 'with a low bronze bell note under it and grit', 'with the low hum of a rubbed bronze bowl under it and grit', b)
h = CK + ', fault 6: the horn rule'
w('S032', 'sl', 'a low horn', 'a low bowed viol', h + '; 5.6: no music track holds a horn')
w('S030', 'sl', 'A short rising call on a hunting horn answered by', 'A short rising figure on a lute answered by', h + '; 5.6: no music track holds a horn')
w('P008', 'sl', 'mid pitch and reedy, higher and much shorter than a war horn,', 'mid pitch and reedy, thin and small,', h)
w('B188', 'sl', ', pitched well above a war horn,', ', high in pitch,', h)
w('B320', 'sl', ', pitched well above a war horn.', ', high in pitch.', h)
d = CK + ', fault 7: the drum rule; one slow low beat of a large drum is the warning drum alone'
w('U006', 'sl', 'one slow low strike on a slack war drum with', 'one great oak door falling shut far off, a single low dull boom, with', d)
w('D001', 'sl', 'One deep hit on an iron-bound war drum with', 'One deep blow of a great iron gate bar dropping into its brackets with', d)
w('B193', 'sl', ', far smaller and higher than a war drum.', '.', d)
l = CK + ', fault 8: a loop holds no single event that comes round'
w('M001', 'sl', ', with a light creak of saddle leather and a faint shift of plate armour,', ', with a faint even shift of plate armour,', l)
w('M002', 'sl', ', saddle leather creaking', '', l)
w('M003', 'sl', ', saddle leather creaking', '', l)
w('X007', 'sl', ' with stray spark ticks,', ',', l)
w('X009', 'sl', ' and the tick of scorched stones,', ',', l)
w('W058', 'sl', ', with a soft pop now and then.', '.', l)
w('A063', 'sl', ' and a cloth banner fluttering slowly now and then,', ' and a cloth banner fluttering evenly,', l)
w('A064', 'sl', ' and a slow leather bellows breath now and then,', ',', l)
m = CK + ', fault 9: a loop plays while the rider is near'
for i in ('A011', 'A022', 'A024', 'A028'):
    w(i, 'when', '*', 'While the rider is near the drawn prop; it fades with the distance', m)
w('A029', 'when', '*', 'When a boss ring locks in land 8 and the drawn Dawn Compass inlay brightens', CK + ', fault 9: the moment is the one in the name')
w('B570', 'when', '*', 'strike of S2: the boulder lands in the ring', CK + ', fault 9: one file for two moments; the crack at the tell has its own cue now')
w('B570', 'name', 'ice-wall crack and boulder thud', 'boulder thud', CK + ', fault 9')
w('B150', 'when', '; if it is kept as the tell of a plain R3 it must be one swell', '', CK + ', fault 9: a note to the reader, not a moment')
w('W051', 'sl', '*', 'A bronze bowl rubbed round its rim sings one soft even note with a slow waver and a faint hiss of warm air, smooth so that it can repeat. Warm, mid pitch, close. No tune, no voice, no music.', CK + ', fault 10: rule 3 of 4.1, nothing bright and steady; the holy line is a struck bell or bowl (4.1)')
w('E005', 'sl', 'with one short sharp yelp or squawk on top.', 'with a soft ruffle of fur.', CK + ', fault 11: a cry on every hit, the fault 4.2 quotes')
n = CK + ', fault 12: the generator has these words alone'
for i, old, new in [
 ('W002', 'The same heavy blade swept', 'A heavy two-handed blade swept'),
 ('W005', 'a deeper, longer rush of air than a jab,', 'a deep rush of air,'),
 ('W033', 'a heavier, lower clack than a small trap,', 'a heavy, low clack,'),
 ('W062', 'drier and higher than a chop.', 'dry and high.'),
 ('W072', 'heavier and rounder than a plain shield slam.', 'heavy and round.'),
 ('B568', ', lower and longer than a single shell.', ', low and rolling.'),
 ('B568', ' and a few ice chips', ' and ice chips'),
 ('B573', ', rougher and longer than a trumpet call.', ', rough and drawn out.'),
 ('B542', 'thicker and lower than a single keg,', 'thick and low,'),
 ('D133', 'lower than a bronze bowl,', 'very low,'),
 ('U013', 'The same small iron lever dropped down out of its catch: one short dull clack a little lower than the on sound,', 'A small iron lever dropped down out of its catch: one short dull clack, low,'),
 ('U015', 'lower and softer than the button press,', 'low and soft,'),
 ('R019', 'fuller and lower than the plain opening,', 'full and low,'),
 ('S021', 'The lord music made broader for the end of the campaign: about 120 beats a minute. The same deep drums', 'Broad music for the last lord of the campaign: about 120 beats a minute. Deep drums'),
 ('S027', 'no drums louder than a soft frame drum', 'no drum but a soft frame drum'),
 ('S027', 'motif of a few notes', 'motif of four notes'),
 ('W057', 'two or three heavy bubbles', 'three heavy bubbles'),
 ('X011', 'a few paces', 'three paces'),
 ('E018', 'a few glassy chimes', 'three glassy chimes'),
 ('E026', 'a few hollow bubbles', 'three hollow bubbles'),
 ('E095', 'a few sparks', 'three sparks'),
 ('L007', 'a few light footfalls', 'four light footfalls'),
 ('B435', 'a few crumbs falling', 'crumbs falling'),
 ('B453', 'two or three thin quick whips', 'three thin quick whips'),
 ('B540', 'a few weak uneven spits', 'four weak uneven spits'),
 ('D019', 'a few settling ticks', 'three settling ticks'),
 ('P003', 'two or three last ticks', 'three last ticks'),
 ('U021', 'three or four bright short clinks', 'four bright short clinks'),
 ('A021', 'one or two slow heavy glops', 'two slow heavy glops'),
 ('A034', 'a few snapping twigs', 'three snapping twigs'),
 ('A042', 'a few falling chips', 'falling chips'),
 ('A045', 'a few sparks ticking', 'three sparks ticking'),
 ('S005', 'a few struck notes on iron', 'sparse struck notes on iron'),
 ('S026', 'a few plucked lute notes', 'sparse plucked lute notes'),
]:
    w(i, 'sl', old, new, n)
open('src/words.txt', 'w', encoding='utf-8').write('# ID | sl, when or name | old words (* for all) | new words | why   (written by patch_1215.py)\n' + '\n'.join(W) + '\n')

# lengths against the plan's tell time (fault 4)
c = {r['id']: r for r in csv.DictReader(open('cues.tsv', encoding='utf-8'), delimiter='\t')}
E = open('src/edits.txt', encoding='utf-8').read().rstrip('\n').split('\n')
E = [x for x in E if not x.startswith('ELB:94 |')]
for i in ('E082', 'E083', 'E084', 'E085'):
    E.append('%s | len=0.7 | why=%s, fault 4: the tell is 0.70 s (`ENEMIES-behaviours.md` line 784)' % (c[i]['from_rows'].split(';')[0].strip(), CK))
E.append('%s | len=1.15 | why=%s, fault 4: the ring closes for 1.15 s (the row\'s own moment)' % (c['E081']['from_rows'].split(';')[0].strip(), CK))
E.append("ELB:94 | takes=7 | name=Boss or giant enters through the ring wall of its land (seven takes, one a wall) | when=at 3.0 s, the entry keys (1.0 s; giants 0.75 s), for a body that comes through the wall and names no entry sound. The seven takes in order: lands 1, 2, 3, 5, 6, 7, 8 | sl=A very large body pushes through a ring wall and plants itself, a burst of what the wall is made of and one heavy footfall, one take for each of seven walls in this order: wooden stakes; thorn hedge; posts in water and mud; ice shards; iron spikes; mushrooms and flower stems; gold inlay in marble. No voice, no music. | why=lead, 11:33 AM ruling 6 and 11:51 AM ruling 5: one take for each wall outside land 4; the reader's note on the row says 7 takes; each take has its own words in SETS.tsv (the coverage checker, 12:10 PM, fault 3)")
open('src/edits.txt', 'w', encoding='utf-8').write('\n'.join(E) + '\n')

S = ['# ID | take | where | words of this take   (written by patch_1215.py; PROPOSAL of the writer)']
walls = [('land 1', 'shoulders through a row of sharpened wooden stakes', 'splintering wood', 'packed earth'),
 ('land 2', 'tears through a thick hedge of thorn branches', 'snapping stems and dry leaves', 'forest earth'),
 ('land 3', 'pushes between thick wooden posts that stand in shallow water and mud', 'sloshing water and creaking wet wood', 'mud'),
 ('land 5', 'breaks through tall shards of ice', 'hard glassy cracks and falling chips', 'packed snow'),
 ('land 6', 'forces its way through a row of iron spikes set in stone', 'bent metal clangs', 'rock'),
 ('land 7', 'pushes through a ring of fat soft mushrooms and flower stems', 'damp pops and soft tearing stems', 'moss'),
 ('land 8', 'steps through a standing ring of thin gold inlay on a marble floor', 'bright ringing metal', 'marble')]
for k, (land, verb, burst, floor) in enumerate(walls, 1):
    S.append('B001 | %d | %s | A very large body %s and plants itself, a burst of %s and one heavy footfall on %s. No voice, no music.' % (k, land, verb, burst, floor))
grounds = [('land 1', 'grass and worn flagstone', 'a soft dry brush of grass with a faint scuff of stone'),
 ('lands 2 and 7', 'forest litter and moss', 'a soft rustle of dead leaves over a muffled damp give'),
 ('land 3', 'wet bog', 'a soft low squelch and suck of mud and water'),
 ('land 4', 'loose sand', 'a dry hiss of sliding grains'),
 ('land 5', 'crusted snow', 'a dry crunch of breaking crust'),
 ('lands 6 and 8', 'bare hard stone', 'a hard dry scuff with fine grit')]
for k, (land, ground, snd) in enumerate(grounds, 1):
    S.append('M010 | %d | %s | A light layer of %s under running feet, %s, quiet and close, even so it can repeat. No footfall of its own, no voice, no music.' % (k, land, ground, snd))
open('src/sets.txt', 'w', encoding='utf-8').write('\n'.join(S) + '\n')

U = open('src/uses.txt', encoding='utf-8').read().rstrip('\n').split('\n')
U += ["ELB:830 | ELB:821 | the reader's row makes no new sound: the B1 strike of the member, its own or the shared charge row, once for each lane (the elite and boss reader, 12:12 PM)",
      "ELB:831 | ELB:828 | the reader's row makes no new sound: the S1 strike of the member, its own or the shared swoop row, once for each lane (the elite and boss reader, 12:12 PM)"]
open('src/uses.txt', 'w', encoding='utf-8').write('\n'.join(U) + '\n')
open('src/rules.txt', 'a', encoding='utf-8').write("ELB:832 | a rule of play: an attack that only calls helpers (W1, W4, S3) has no strike sound; the bodies that come make their own sounds (lead, 12:08 PM, point 1)\n")
ref = [r for r in csv.DictReader(open('snap/ELB.tsv', encoding='utf-8'), delimiter='\t') if r['event'].startswith('Crag Wyvern Matriarch (LA5): ice-wall crack')][0]
open('src/added.txt', 'a', encoding='utf-8').write("wyvern_ice_crack | Crag Wyvern Matriarch (LA5): ice-wall crack | group=B | ref=%s; split from the reader's row of two moments (the coverage checker, 12:10 PM, fault 9) | when=tell of S2 (pose 1): she rips the boulder out of the ice wall | sl=A boulder is torn out of a wall of ice, one hard splitting crack with a grinding wrench and loose ice falling. Cold and dry. No voice, no music. | len=0.8 | loop=one-shot | takes=1 | tier=must\n" % ref['plan_ref'].replace('|', ','))
open('src/also.txt', 'a', encoding='utf-8').write("ELB:%s | ADD:wyvern_ice_crack | the crack at the tell of S2 is its own cue; this row keeps the thud at the strike (the coverage checker, 12:10 PM, fault 9)\n" % ref['row'])
print('patched', len(W), 'words lines')
