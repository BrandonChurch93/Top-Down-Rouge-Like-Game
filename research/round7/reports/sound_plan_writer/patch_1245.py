#!/usr/bin/env python3
"""patch_1245.py: faults 20 to 24 of sound_coverage_checker (12:31 PM) and the one word of line 17
(sound_numbers_checker, 12:26 PM). Run once in the folder of the build; kept for the record."""
def patch(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert a in s, (p, a[:70])
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s)
def add(p, text):
    open(p, 'a', encoding='utf-8').write(text)

# --- build.py: the doubled ending in any case; a space before a comma; things of the writer (src/things.txt)
patch('build.py', [
("        cue['sounds_like'] = re.sub(r'(No voice, no music\\.)\\s+No voice, no music\\.$', r'\\1', cue['sounds_like'].strip())\n",
 "        cue['sounds_like'] = re.sub(r'((?i:no voice, no music)\\.)\\s+No voice, no music\\.$', r'\\1', cue['sounds_like'].strip())\n"
 "        for fld in ('sounds_like', 'plays_when'):\n"
 "            cue[fld] = re.sub(r'\\s+,', ',', cue[fld])\n"),
("    write_tsv(os.path.join(HERE, 'coverage.tsv'),\n",
 "    # things of the plan that no reader row names, put on the map by the writer with no new sound\n"
 "    # (src/things.txt: thing | plan place | the reader row it stands with | rows whose cues it uses | why)\n"
 "    if os.path.exists(os.path.join(SRC, 'things.txt')):\n"
 "        for where, line in read_lines('things.txt'):\n"
 "            a = [x.strip() for x in line.split('|')]\n"
 "            if len(a) != 5 or a[2] not in readers:\n"
 "                lint.append('THINGS  %s: bad line or no such row' % where)\n"
 "                continue\n"
 "            got = []\n"
 "            for t in parse_rows(a[3]):\n"
 "                for c in used.get(t, []):\n"
 "                    if c not in got:\n"
 "                        got.append(c)\n"
 "            if not got:\n"
 "                lint.append('THINGS  %s: the rows named have no cue' % where)\n"
 "            cov.append({'thing': a[0], 'kind': 'member', 'group': readers[a[2]]['group'], 'plan_ref': a[1],\n"
 "                        'reader_row': a[2], 'cue_ids': '; '.join(got), 'note': 'added by the writer, no new sound: ' + a[4]})\n"
 "    write_tsv(os.path.join(HERE, 'coverage.tsv'),\n"),
])
patch('counts.py', [
("    js['coverage_all'] = {", "    js['writer_things'] = len([c for c in cov if c['note'].startswith('added by the writer')])\n    js['coverage_all'] = {"),
])

# --- fault 20: four rows whose own words say a family sound plays
add('src/uses.txt',
 "ELB:669 | ELB:532 | the reader's row makes no new sound: the family bow release, played lighter (the coverage checker, 12:31 PM, fault 20)\n"
 "ELB:672 | ELB:546 | the reader's row makes no new sound: the family roll loop, played soft (the coverage checker, 12:31 PM, fault 20)\n"
 "ELB:682 | ELB:554 | the reader's row makes no new sound: the family swing of a metal weapon (the coverage checker, 12:31 PM, fault 20)\n"
 "ELB:687 | ELB:535 | the reader's row makes no new sound: the family coin spill (the coverage checker, 12:31 PM, fault 20)\n")

# --- fault 21: four moments of boss attacks with no reader row
open('src/things.txt', 'w', encoding='utf-8').write(
 "# thing | plan place | the reader row it stands with | rows whose cues it uses | why\n"
 "Crag Wyvern Matriarch (LA5): tell of S4 Twin Crag Cross, her S1 tell once for each lane | boss-cards/LA5-frostpeak-pass.md line 103; ENEMIES-bosses.md line 465 (`as S1, twice`) | ELB:735 | ELB:735 | the kit gives S4 the tell of S1 twice and the reader's sheet has no row for it (the coverage checker, 12:31 PM, fault 21)\n"
 "Ember Wyrm (LA6): tell of S4 Twin Cinder Cross, its S1 tell once for each lane | boss-cards/LA6-ashen-citadel.md line 103; ENEMIES-bosses.md line 465 (`as S1, twice`) | ELB:759 | ELB:759 | the kit gives S4 the tell of S1 twice and the reader's sheet has no row for it (the coverage checker, 12:31 PM, fault 21)\n"
 "Bloodfen Mosquito Queen (LA3): strike of S4 Double-Whine Cross, her S1 dive sound once for each lane | boss-cards/LA3-blighted-mire.md line 109 | ELB:699 | ELB:699 | the moment of the reader's row names both dives of S4 and its event cell does not (the coverage checker, 12:31 PM, fault 21)\n"
 "Great Roc (LA4): strike of S3 Desert Eyrie Cry, the scream of the tell carried over the start of the band | boss-cards/LA4-scorched-wastes.md line 124 | ELB:289 | ELB:289 | the card has the scream pose as the 3 L band starts; the scream starts at the tell (0.9 s) and is 1.2 s long, so it sounds over the band start; PROPOSAL (the coverage checker, 12:31 PM, fault 21)\n")

# --- faults 22 to 24: words
add('src/words.txt',
 "B185 | when | * | warning (tell) of S3; the scream carries on over the start of the 3 L band, the strike | the coverage checker, 12:31 PM, fault 21: the card has the scream pose as the band starts\n"
 "S001 | sl | one worn bell marks | one soft wooden block marks | the coverage checker, 12:31 PM, fault 22: a bell outside the order of 4.1 rule 6\n"
 "S022 | sl | with lute, harp and one clear struck bell | with lute and harp | the coverage checker, 12:31 PM, fault 22: a bell outside the order of 4.1 rule 6\n"
 "S030 | sl | low strings and one soft bell stroke | low strings and one soft harp note | the coverage checker, 12:31 PM, fault 22: a bell outside the order of 4.1 rule 6\n"
 "L068 | sl | then a bell tone swells and rises steadily to one clear chime | then one struck metal bar rings high, pure and thin, and swells steadily | the coverage checker, 12:31 PM, fault 22: the table of 4.1 rule 6 gives this body a struck bar\n"
 "B660 | sl | and three coins drop | and five coins drop | the coverage checker, 12:31 PM, fault 23: the moment says five coins\n"
 "A014 | sl | One or two large slow bubbles rise through thick mud and break: low, round, wet plops, close, each ends with a soft suck. | Two large slow bubbles rise through thick mud and break one after the other: two low, round, wet plops, close, each ending with a soft suck. | the coverage checker, 12:31 PM, fault 23: an open count\n"
 "P007 | sl | A long easy breath let out by a tired man as a leather strap is pulled snug, with one soft low warm note like a wooden cup set down on a table | A leather strap is pulled snug, then one soft low warm knock of a wooden cup set down on a table | the coverage checker, 12:31 PM, fault 24: a man's breath is a voice to a generator\n"
 "L016 | sl | one sharper bark marks each turn of the chain of lunges | three sharper barks, evenly spaced, one for each lunge | the coverage checker, 12:31 PM, fault 24: an open count; the attack is a triple lunge\n"
 "A060 | sl | a beat of quiet, then a quick brittle crackle | a quick brittle crackle that starts at once | the coverage checker, 12:31 PM, fault 24: the sound must start with the warning\n"
 "S011 | sl | ends by sagging in pitch | ends by dying away | the coverage checker, 12:31 PM, fault 24: 4.1 rule 4, one steady note\n"
 "S015 | sl | ends by bending slightly upward | ends softly | the coverage checker, 12:31 PM, fault 24: 4.1 rule 4, one steady note\n"
 "L069 | sl | one bright bell stroke with a short hard edge | one bright stroke on a metal bar with a short hard edge | the writer, 12:36 PM, with fault 22: the table of 4.1 rule 6 gives this body a struck bar\n"
 "L071 | sl | A soft bell pulse spreads | A soft ringing pulse of a struck metal bar spreads | the writer, 12:36 PM, with fault 22: the table of 4.1 rule 6 gives this body a struck bar\n"
 "D002 | when | the lord holds | the body holds | the coverage checker, 12:31 PM, fault 24: the sound is for bosses, giants and lords\n")

# --- the frame
patch('SOUND.frame.md', [
("stands straight here (`isn't`, `what's`, `You're`).", "stands straight here (`isn't` and `what's`, in the passage of Nov 30)."),
("Land 3 and land 8 each have several bodies that ring a bell. Inside a land the bells differ in size and pitch, and the two lands differ in kind: every bell of land 3 is wet, dull and choked; every bell of land 8 is clear and rings in open air.",
 "Land 3 and land 8 each have several bodies that ring a bell; land 6 has one, its lord, and land 7 has three. Inside a land the bells differ in size and pitch, and the lands differ in kind: every bell of land 3 is wet, dull and choked; every bell of land 8 is clear and rings in open air; the bell of land 6 is black iron inside a furnace hall, dull, with a hot rumble; every bell of land 7 is tiny and thin, a jingle, a shiver or a few small notes, never a toll."),
("No other sound of the list is a bell: the elite arrival is a mailed fist on a shield boss, and the music of land 8 holds no bell",
 "No other sound of the list is a bell, and no music track or stinger holds one: the elite arrival is a mailed fist on a shield boss, and the music of land 8 holds no bell"),
("| 8 | Arbiter of Rays (boss) |",
 "| 6 | The Ashen Monarch (lord) | a huge soot-black iron furnace bell; in one tell a small iron bell before it | largest of the game in iron, a dull heavy clang with a hot rumbling tail; the small one high and dull |\n"
 "| 7 | Giant Redcap Cutthroat (boss) | small crude bells on its belt and cap (STATED, the card's sound `belt_bells_rattle`) | tiny, dull, uneven jingles |\n"
 "| 7 | Armillary Countess (elite) | four small silver bell notes in two pairs | small, clear, dry |\n"
 "| 7 | The Gloaming Queen (lord) | several tiny bells on a wire | tiniest, thin and a little sour, a shiver |\n"
 "| 8 | Arbiter of Rays (boss) |"),
("| all | an evolution, and the Storm Crown's flash |", "| all | an evolution, and the flash of Radiant Glory |"),
])

# --- section 11.2, point 13: the four moments of fault 21
_L = open('SOUND.frame.md', encoding='utf-8').read().split('\n')
_i = [k for k, x in enumerate(_L) if x.startswith('12. A tell sound that is shorter than its tell')][0]
_L.insert(_i + 1, "13. Moments of boss attacks that no reader row names. MEASURED by the coverage checker (12:31 PM, fault 21): {{= C['writer_things'] }} moments of boss attacks had no row on the readers' sheets: the S4 tell of the Crag Wyvern Matriarch and of the Ember Wyrm, the S4 strike of the Bloodfen Mosquito Queen and the S3 strike of the Great Roc. PROPOSAL of the writer: each is on the map (`coverage.tsv`, note `added by the writer, no new sound`; the lines are in `src/things.txt`) and uses a sound its body already has: the S1 tell or the S1 dive, once for each lane, as the kit says for S4 (STATED, `ENEMIES-bosses.md`, line 465: `as S1, twice`), and for the Great Roc the scream of the S3 tell, which is longer than the tell and so sounds over the start of the band. No sound is added and no credit. UNKNOWN whether the Great Roc's band should have a sound of its own; the card (`boss-cards/LA4-scorched-wastes.md`, line 124) names none.")
open('SOUND.frame.md', 'w', encoding='utf-8').write('\n'.join(_L))
