"""One-time patch of 11:24 AM: the uses.txt mechanism and the joins of the rider and elite sheets. Kept for the record."""
p = 'build.py'
s = open(p).read()
if 'uses.txt' not in s:
    old = "    # a row whose own words say that it asks for no sound file is a rule row"
    new = """    # rows that make no cue of their own and use the cues of other rows
    uses = {}
    for where, line in read_lines('uses.txt'):
        a = [x.strip() for x in line.split('|')]
        try:
            for key in parse_rows(a[0]):
                uses[key] = (parse_rows(a[1]), a[2] if len(a) > 2 else '')
                rules[key] = 'uses'
                if key not in readers:
                    lint.append('COVER   %s names a row that is not there: %s' % (where, key))
        except (ValueError, IndexError) as e:
            lint.append('SRC     %s: %s' % (where, e))

    # a row whose own words say that it asks for no sound file is a rule row"""
    assert old in s
    s = s.replace(old, new, 1)
    old = """        cids = '; '.join(used.get(key, []))
        note = ''
        if key in dropped:"""
    new = """        cids = '; '.join(used.get(key, []))
        note = ''
        if key in uses:
            got_ids = []
            for t in uses[key][0]:
                for c in used.get(t, []):
                    if c not in got_ids:
                        got_ids.append(c)
            cids = '; '.join(got_ids)
            note = 'uses the cues of other rows: ' + uses[key][1]
            if not cids:
                lint.append('COVER   %s uses rows that have no cue' % key)
        elif key in dropped:"""
    assert old in s
    s = s.replace(old, new, 1)
    old = "            if not mc and key not in dropped and key not in rules:"
    new = "            if not mc and key not in dropped and (key not in rules or key in uses):"
    assert old in s
    s = s.replace(old, new, 1)
    open(p, 'w').write(s)

J = open('src/joins.txt').read().split('\n')


def rep(prefix, newline):
    for i, l in enumerate(J):
        if l.startswith(prefix):
            J[i] = newline
            return
    raise SystemExit('no ' + prefix)


rep('LND:72 + RUN:18', '')
rep('LND:80 + RUN:19', 'LND:80 + RUN:19 + LRD:1 + ELB:89 | the two warning drum beats; before a lord they sound without a horn (lead, 11:18 AM)')
rep('RUN:20 + LRD:2', 'RUN:20 + LRD:2 + ELB:91 | the field clears to ash before a boss and before a lord: one sound')
rep('RUN:21 + LRD:4', '')
rep('MNU:15 + RUN:59', "MNU:15 + RUN:59 + RID:102 | one save-failed sound, a meaning cue; the menu reader's wording (lead, 11:18 AM)")
rep('MNU:22 + RUN:10', 'MNU:22 + RUN:10 + RID:105 | one sound for a confirm that gives up a run or a save')
rep('MNU:38 + LRD:15', "MNU:38 + LRD:15 + WPN:85 + RID:100 | one shared reveal for a mount earned; the mount's own call follows from the rider sheet (lead, 11:18 AM)")
rep('MNU:39 + LRD:16', 'MNU:39 + LRD:16 + RID:101 | one sound for the next land opening and the fog lifting')
rep('RUN:43 + WPN:82', "RUN:43 + WPN:82 + RID:89 | the evolution moment; the weapon reader's members kept")
rep('RUN:46 + WPN:83', "RUN:46 + WPN:83 + RID:91 | the fusion moment; the weapon reader's members kept")
rep('RUN:27 + WPN:80,81', 'RUN:27 + WPN:80,81 + RID:70 | one card-taken sound; weapon taken and rank gained fold into it (lead, 11:18 AM)')
rep('RUN:54 + WPN:84,88', 'RUN:54 + WPN:84,88 + RID:99 | one sound for a thing won, named on the results')
rep('RUN:16 + STO:11', 'RUN:16 + STO:11 + RID:104 | one plain notice sound, never the unlock sound (lead, 11:15 AM)')
rep('RUN:48 + STO:16', 'RUN:48 + STO:16 + RID:14 | the Fallen prompt opens on the lethal frame: one cue in every state')
rep('RUN:49 + STO:22', 'RUN:49 + STO:22 + LND:102 + RID:15 + ELB:108 | one rise sound, the same before and after an ad')
rep('LND:99 + RUN:53', 'LND:99 + RUN:53 + RID:95 + ELB:103 | Victory: the screen sound and the stinger are one cue, in group S (lead, 11:18 AM)')
rep('LND:103 + RUN:56', 'LND:103 + RUN:56 + RID:96 | Defeat: the screen sound and the stinger are one cue, in group S (lead, 11:18 AM)')
rep('RUN:52 + LRD:14', 'RUN:52 + LRD:14 + RID:94 | the gems and coins sweep in at the end of a level')
rep('RUN:33 + LND:106', 'RUN:33 + LND:106 + RID:79,84 | the chest opens: the lid, its fanfare and the one-item peak are one sound')
rep('LND:58 + RUN:17', 'LND:58 + RUN:17 + ELB:80 | Sand Ridges, the plan sound word; the elite uses the land rule cue')
J += [
    'RUN:26 + RID:68 | the level-up hand opens: one sound, a meaning cue',
    'RUN:28 + RID:71,88 | Reroll and chest Redraw share one sound',
    'RUN:30 + RID:72 | a card is banished',
    'RUN:29 + RID:73 | a card is held',
    'RUN:31 + RID:74 | a hand is skipped',
    'RUN:15 + RID:78 | a weapon becomes ready to evolve: the ready mark',
    'RUN:34 + RID:80 | the chest light bursts and the items rise',
    'RUN:35 + RID:81 | a chest item locks in',
    'RUN:36 + RID:82 | gold counts up; Victory and Defeat lines use it too (lead, 11:18 AM)',
    'RUN:41 + RID:83 | Collect, a meaning cue',
    'RUN:38 + RID:85 | the three-item chest peak',
    'RUN:39 + RID:86 | the five-item chest peak; the picture of Screen 8 holds (lead, 11:18 AM)',
    'RUN:57 + RID:98 | gold lost is shown',
    'MNU:19 + RID:103 | a small task done; the save works again',
    'WPN:68 + RID:51 | a foe freezes: one sound whatever froze it',
    'WPN:64 + RID:52 | a critical hit: one layer over any hit',
    'RID:65 + ELB:102,6 | a chest drops in the field, from a kill, a middle boss or an elite',
    'LRD:7 + ELB:97 | a lord or a boss stands open: one sound for the recovery',
    'ELB:2 + LRD:3 | an elite withdraws at a warning',
    'LND:57 + ELB:79,525 | a pool of bile or acid on Mire mud: one quiet sound',
    'LND:63 + ELB:84 | a false copy pops',
]
open('src/joins.txt', 'w').write('\n'.join(l for l in J if l) + '\n')
open('src/uses.txt', 'w').write('''# ROWS | rows whose cues they use | why
RUN:18; ELB:88,90 | LND:72,73,74,75,76,77,78,79 | the boss warning is heard as the war horn of the land (plan words); one warning for bosses and giants, the same every time in a land
RUN:21; LRD:4; ELB:92 | LND:30,33,36,39,42,45,48,51 | the ring locks with the wall of the land rising; the land reader's rows hold for the ring wall (lead, 11:18 AM)
LRD:13; RID:93; ELB:100 | LND:32,35,38,41,44,47,50,53 | the ring breaks in the wall material of the land; the land reader's rows hold (lead, 11:18 AM)
LRD:5; ELB:93 | LND:31,34,37,40,43,46,49,52 | the rasp on the ring wall is in the wall material of the land; the land reader's rows hold (lead, 11:18 AM)
LRD:35,49,147 | ELB:95 | the plan says `Reuse the regular entrance`: the helpers' entrance sound plays
''')
D = [l for l in open('src/dropped.txt').read().split('\n') if l and not l.startswith('LRD:5')]
D.append('RID:90 | the readers propose silence: a loop under a resting card tires quickly and would sit under the button sound')
open('src/dropped.txt', 'w').write('\n'.join(D) + '\n')
R = [l for l in open('src/rules.txt').read().split('\n') if l and not l.startswith('LRD:35')]
open('src/rules.txt', 'w').write('\n'.join(R) + '\n')
E = open('src/edits.txt').read().split('\n')
E = [l for l in E if l and not l.startswith(('LND:73,74', 'LND:72 |', 'RUN:21 |', 'LRD:13 |'))]
E += [
    'LND:72,73,74,75,76,77,78,79 | tier=must | takes=1 | why=the plan names the horn (`one war horn of the land`) and two readers read it as one horn a land',
    'LND:30,33,36,39,42,45,48,51 | tier=must | why=the ring locking is must on the lord and boss sheets; the wall of the land is its sound',
    'LND:32,35,38,41,44,47,50,53 | tier=must | why=the ring breaking into gems is must on the lord and boss sheets; the wall of the land is its sound',
    'RID:11 | takes=6 | tier=could | name=Ground under the feet, by land (six thin loops, one a surface, made last) | why=lead, 11:22 AM: counted as six loops',
    'RID:65 | tier=must',
]
open('src/edits.txt', 'w').write('\n'.join(E) + '\n')
print('patched')
