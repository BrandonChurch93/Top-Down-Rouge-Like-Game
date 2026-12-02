#!/usr/bin/env python3
"""Builds close/edits.json and close/EDITS.md (the plan record integrator's second list).

Every quotation of Brandon's is copied by this script from a line of
lead/integrate3/BRANDON-WORDS-NOV30-DEC1.md, lead/integrate3/BRANDON-STORES-WORDS.md or
lead/integrate3/BRANDON-WORDS-NOV27-FILENAMES.md and lead/integrate3/BRANDON-WORDS-DEC1-PACK-PAGES.md.
No quotation is typed here: frag() takes a few words where a passage starts and ends
and copies the passage from the stored line. Python 3 standard library only.

  python3 build_edits.py [--root <a copy of the assembled plan>]
"""
import json, pathlib, sys, argparse, re

HERE = pathlib.Path(__file__).resolve().parent
R7 = HERE.parent.parent
LEAD3 = R7 / 'lead' / 'integrate3'
ap = argparse.ArgumentParser()
ap.add_argument('--root', default='/tmp/plan_record2/base')
A = ap.parse_args()
ROOT = pathlib.Path(A.root)

W = (LEAD3 / 'BRANDON-WORDS-NOV30-DEC1.md').read_text(encoding='utf-8').split('\n')
S = (LEAD3 / 'BRANDON-STORES-WORDS.md').read_text(encoding='utf-8').split('\n')
N27 = (LEAD3 / 'BRANDON-WORDS-NOV27-FILENAMES.md').read_text(encoding='utf-8').split('\n')
W4 = (LEAD3 / 'BRANDON-WORDS-DEC1-PACK-PAGES.md').read_text(encoding='utf-8').split('\n')
P184 = (LEAD3 / 'rulings_out' / 'P2C-184.md').read_text(encoding='utf-8')
MAIL186 = (LEAD3.parent / 'mail' / 'p186' / 'plan_record_integrator.md').read_text(encoding='utf-8')
LAST400 = 'the final message will say whether the pack pages came with it or follow shortly after.'
assert MAIL186.count('`' + LAST400 + '`') == 1
P185 = (LEAD3 / 'rulings_out' / 'P2C-185.md').read_text(encoding='utf-8')
W5 = (LEAD3 / 'BRANDON-WORDS-DEC2-PROMPTED.md').read_text(encoding='utf-8').split('\n')
W6 = (LEAD3 / 'BRANDON-WORDS-DEC2-FINISH.md').read_text(encoding='utf-8').split('\n')
RUL = {n: (LEAD3 / 'rulings_out' / ('P2C-%d.md' % n)).read_text(encoding='utf-8') for n in (179, 181, 182, 189, 191, 192)}
SNAP3 = (LEAD3.parent / 'farm' / 'r3' / 'SNAPSHOT.txt').read_text(encoding='utf-8')
LETTERS194 = (LEAD3.parent / 'drafts' / 'P2C-194-LETTERS.md').read_text(encoding='utf-8')
PMAP = (LEAD3 / 'P2C-MAP.tsv').read_text(encoding='utf-8')
HEAD2 = (R7 / 'lead' / 'integrate2' / 'assemble' / 'head2.md').read_text(encoding='utf-8').split('\n')

def after_heading(lines, heading_start):
    i = next(k for k, l in enumerate(lines) if l.startswith(heading_start))
    return i

def unq(s):
    assert s.startswith('"') and s.endswith('"'), s[:60]
    return s[1:-1]

# --- his messages, copied -------------------------------------------------
SRC = {}
i = after_heading(W, '## Message of about 8:28 PM MT, Nov 30, 2026'); SRC['m828'] = unq(W[i + 2])
i = after_heading(W, '## Message of about 8:35 PM MT, Nov 30, 2026'); SRC['m835'] = unq(W[i + 2])
i = after_heading(W, '## Message of about 10:13 AM MT, Dec 1, 2026'); SRC['m1013'] = unq(W[i + 2])

assert N27[0] == "# Brandon's words of Nov 27, 2026, about 12:09 PM MT, on file names", N27[0]
_q = [l for l in N27 if l.startswith('"')]
assert len(_q) == 1 and _q[0].endswith('"') and _q[0].count('"') == 2
SRC['m1209'] = unq(_q[0])
assert 'Saved by Project Planner at 3:46 PM MT, Tue Dec 1, 2026 (clock read). MEASURED: read from this chat' in N27[2]

for _k, _h in (('m53', '## Message 53, Dec 1, 2026, about 3:46 PM'), ('m54', '## Message 54, Dec 1, 2026, about 3:58 PM')):
    i = after_heading(W4, _h)
    assert W4[i + 2].startswith('"') and W4[i + 2].endswith('"') and W4[i + 2].count('"') == 2, _k
    SRC[_k] = unq(W4[i + 2])
_a = next(l for l in W4 if l.startswith('Answered at 3:48 PM MT (clock read): '))
REPLY53 = _a[len('Answered at 3:48 PM MT (clock read): '):]
assert P184.startswith('P2C-184 (4:54 PM).') and P185.startswith('P2C-185 (4:57 PM).')
# --- Dec 2: messages 55 and 56, the reply of 2:38 AM, and the rulings the working list gained ---
assert W5[0] == "# Brandon's words, Wed Dec 2, 2026, 1:28 AM MST (message 55, word for word)", W5[0]
assert W6[0] == "# Brandon's words, Wed Dec 2, 2026, 2:36 AM MST (message 56, word for word)", W6[0]
for _k, _w in (('m55', W5), ('m56', W6)):
    _q = [l for l in _w if l.startswith('"')]
    assert len(_q) == 1 and _q[0].endswith('"') and _q[0].count('"') == 2, _k
    SRC[_k] = unq(_q[0])
assert 'longggg' in SRC['m56'] and 'in my account' in SRC['m56'] and 'to build can' in SRC['m56'] and '\u2019' in SRC['m56']
assert "The reply's own words were not kept in a file." in '\n'.join(W5) and 'its Mail 34 to Project Planner said so' in '\n'.join(W5)
assert '`lead/mail/p193/NOTES.md`' in '\n'.join(W5)
assert "## The lead's reply, sent 2:38 AM MT (as sent)" in W6
def _line6(start):
    c = [l for l in W6 if l.startswith(start)]
    assert len(c) == 1, start
    return c[0][2:] if c[0].startswith('- ') else c[0]
REPLY238 = [_line6('No. The build has not started'), _line6('You are right that planning has run long.'), _line6('- Where it stands (MEASURED):'),
            _line6('- What is left:'), _line6('- When: my estimate is'), _line6('A build start tomorrow, Thursday Dec 3,'), _line6('What I need from you for that,')]
EST238 = 'this afternoon, Wednesday Dec 2, Mountain Time. UNKNOWN to the hour'
assert EST238 in REPLY238[4]
BOTH238 = 'A build start tomorrow, Thursday Dec 3, is realistic, and this evening is possible if the afternoon holds.'
assert REPLY238[5].startswith(BOTH238)
assert 'your go on the kit, the quality clock (12, 24 or 36 hours), the review stops, and the ElevenLabs budget or none' in REPLY238[6]
for _s in ('Round 4 is the last drawing round. No round 5.', 'known item for the build chat, by screen', 'Stamp 24, release 6 and the text tools'):
    assert _s in '\n'.join(W6), _s
for _s in ('49 modules', '1,272', '1,282', '1,287', '3,841'):
    assert _s in SNAP3, _s
assert '| (ab) | A known item: what one is, and the list by screen |' in LETTERS194
for _n, _ss in ((179, ("shows the final form's own icon, no rank pips, and the slot's rim in the gold of `card.frame.evolved` (Take B)", 'Both takes and the base go on his list of looks, with the three pictures.',
                       'Why not the one mark of another colour (Take A)', "Whether the two golds stand too near one another is a look question on Brandon's list",
                       '`references/drafts/round-7/kit/looks/final-forms-in-a-slot/`')),
                (181, ('`icon.achievement.unscathed` carries a red heart on a steel shield', "It is on Brandon's list of kit pieces with the other emblems, his to turn.")),
                (182, ('Version 2 stands on both moments', "The board of the three versions goes on Brandon's list of looks as a small one, his to turn.")),
                (189, ("On the two phones the doors stand in one row of four, each door's icon over its word", 'Seen by me beside two rows of two',
                       'a run in flight keeps what it began with: a thing granted or taken away shows in the menus at once and in a run from the next one')),
                (191, ('Main with four doors',)),
                (192, ('`icon.packs`, my working pick: Take C, the fan of cards.', 'the composed Main keeps its sealed letter'))):
    for _s in _ss:
        assert _s in RUL[_n], (_n, _s)
assert 'Newest first is my pick' in P185 and 'Vampire Survivors lists its packs oldest on top' in P185 and 'The takes go to Brandon with a working pick.' in P185
for _s in ('P2C-179\t4:16 PM\tLR498\tLR492 LR493 LR512 LR491', 'P2C-181\t4:28 PM\tLR491', 'P2C-182\t4:32 PM\tLR470\tLR491', 'P2C-185\t4:57 PM\tLR517\tLR516, LR500',
           'P2C-189\t5:30 PM\tLR500\t', 'P2C-191\t6:01 PM\tLR500', 'P2C-192\t6:26 PM\tLR517', 'P2C-186\t5:11 PM', 'P2C-193\t11:44 PM'):
    assert _s in PMAP, _s
WORDS5 = '`research/round7/lead/integrate3/BRANDON-WORDS-DEC2-PROMPTED.md`'
WORDS6 = '`research/round7/lead/integrate3/BRANDON-WORDS-DEC2-FINISH.md`'
KNOWN_PLACES = ("under the head `## Known items` of each screen's `research/round7/compose/look/<screen>/RULES.md`, and together in `research/round7/compose/KNOWN-ITEMS.md`, beside `STAND-INS.md` (the rule is P2C-194 (ab))")

NOTBUILT = 'not so that it is built'
assert '(`' + NOTBUILT + '`)' in P184
FAMILY = "once you turn on Family Sharing for an In-App Purchases in App Store Connect, you can't turn it off."
assert '`' + FAMILY + '`' in P184
for _s in ('the order of (k); version 1.0 without purchases (S7), the pages going on with the first pack; nothing inside the game makes a new pack known',
           'His alone, at the first pack: Family Sharing for a pack', 'the prices; the lawyer', 'no notice at launch, no offer after a run, no prompt inside a run',
           'RevenueCat', 'LR517 is the pack pages as laid out: the list, a pack', 'written by `packs_layout_writer`', 'LR516 is the new row (`run_rows_writer`)',
           'One fixed door, on Main', 'AB 2426'):
    assert _s in P184 + P185, _s

def reply(lines, heading, start, cut):
    i = after_heading(lines, heading)
    l = next(x for x in lines[i:] if x.startswith(start))
    j = l.index(cut) + len(cut)
    return l[j:].strip()
REPLY828 = reply(W, '## Message of about 8:28 PM', 'What Project Planner answered', 'not read again): ')
REPLY835 = reply(W, '## Message of about 8:35 PM', 'What Project Planner answered, whole', 'whole: ')

def block(lines, heading, first_prefix):
    """the quoted block under a heading that starts with first_prefix; returns its paragraphs"""
    i = after_heading(lines, heading)
    j = next(k for k in range(i + 1, len(lines)) if lines[k].startswith(first_prefix))
    out = []
    k = j
    while True:
        out.append(lines[k])
        if lines[k].endswith('"'):
            break
        k += 1
    text = '\n'.join(out)
    text = text[len(first_prefix) - 1:] if first_prefix != '"' else text
    return [p for p in unq(text).split('\n') if p.strip()]

STORED = {}
p = block(S, '## Message 49', '"'); assert len(p) == 1; STORED['m49'] = p[0]
p = block(S, '## Message 49', 'Read once: "'); assert len(p) == 1; SRC['m49'] = p[0]
p = block(S, '## Message 50', '"'); assert len(p) == 2; STORED['m50a'], STORED['m50b'] = p
p = block(S, '## Message 50', 'Read once: "'); assert len(p) == 2; SRC['m50a'], SRC['m50b'] = p
p = block(S, '## Message 51', '"'); assert len(p) == 1; SRC['m51'] = p[0]
p = block(S, '## Message 52', '"'); assert len(p) == 2; STORED['m52a'], STORED['m52b'] = p
p = block(S, '## Message 52', 'Read once: "'); assert len(p) == 2; SRC['m52a'], SRC['m52b'] = p

# read once against stored: the stored paragraph with one run of characters taken out
ONCE_CHECK = []
for k in ('m49', 'm50a', 'm50b', 'm52a', 'm52b'):
    st, ro = STORED[k], SRC[k]
    if st == ro:
        ONCE_CHECK.append((k, 'same as stored', '')); continue
    n = 0
    while n < len(ro) and st[n] == ro[n]:
        n += 1
    tail = ro[n:]
    assert st.endswith(tail) and len(st) > len(ro), k
    ONCE_CHECK.append((k, 'stored less one run of %d characters' % (len(st) - len(ro)), st[n:len(st) - len(tail)]))

i = after_heading(S, '## What I answered')
ANSWER = [l[2:] for l in S[i + 1:i + 8] if l.startswith('- ')]
assert len(ANSWER) == 5

def Q(k):
    return '"' + SRC[k] + '"'

def frag(k, start, end):
    s = SRC[k]
    assert s.count(start) >= 1 and end in s, (k, start, end)
    a = s.index(start)
    b = s.index(end, a) + len(end)
    return '"' + s[a:b] + '"'

def C(s):
    assert '`' not in s, s
    return '`' + s + '`'

WITHDRAWN = 'Buying any pack turns ads off.'
assert WITHDRAWN in ANSWER[2]
FIRSTAD = 'The first store release adds the optional ad.'
assert FIRSTAD in ANSWER[3]

# --- head2: the section's name and its groups, copied ---------------------
HEADNAME = HEAD2[0][3:]
assert HEADNAME == 'Rulings of Nov 30, 2026, 5:33 PM MT, to Dec 2, 2026: the composed screens, the kit painted again, the words, the stores, the window rule and the pack pages'
for _k, _tm, _row in (('P2C-184', '4:54 PM', 'LR516'), ('P2C-185', '4:57 PM', 'LR517'), ('P2C-182', '4:32 PM', 'LR470')):
    assert ('\n%s\t%s\t%s\t' % (_k, _tm, _row)) in PMAP, _k
RECV3 = [l.split('\t') for l in (LEAD3.parent / 'farm' / 'r3' / 'RECEIVED.tsv').read_text(encoding='utf-8').split('\n') if l.strip()]
assert all(len(r) == 7 for r in RECV3)
assert sum(int(r[5]) for r in RECV3 if r[4] == 'layouts') == 3841
assert sum(int(r[5]) for r in RECV3 if r[4] == 'pictures') == 11523
assert sum(int(r[6]) for r in RECV3) == 0
g0 = HEAD2.index('The rows by subject:')
GROUPS = [l for l in HEAD2[g0 + 1:] if l.startswith('- LR')]
assert len(GROUPS) == 9, len(GROUPS)
assert GROUPS[8].startswith('- LR516: ') and ' LR517: ' in GROUPS[8]

WORDS1 = '`research/round7/lead/integrate3/BRANDON-WORDS-NOV30-DEC1.md`'
WORDS2 = '`research/round7/lead/integrate3/BRANDON-STORES-WORDS.md`'
WORDS4 = '`research/round7/lead/integrate3/BRANDON-WORDS-DEC1-PACK-PAGES.md`'

def twice(n_text, label, above='The quotation above gives'):
    return ('The chat stores this message with %s twice, run together with no space between. {ABOVE} the message as read once, '
            'with no word added, dropped or changed. %s Whether his dictation doubled it or the storing did is UNKNOWN. '
            'The stored text is whole in %s.' % (n_text, label, WORDS2)).replace('{ABOVE}', above)

# --- PLAN.md: the new sections ---------------------------------------------
SEC = []
SEC.append("""## Brandon's words of about 8:28 PM MT, Nov 30, 2026

To Project Planner. The message came while a ruling timed 8:27 PM MT was being written, and the reply gave its own time as 8:29 PM MT. His message, whole:

- %s

Settled by these words, read as below:

- Nothing new. He asks which phase the project is in, what has been done, what is being worked on and what is still left before it is finished.

Readings (Project Planner's, not his words):

- %s repeats his words of about 12:30 AM MT that day (the section of that time above).
- The words set no limit.

What Project Planner does with it:

- Answered him at 8:29 PM MT. The opening of the reply as the chat stores it (the rest of the reply was not read again; %s): %s
""" % (Q('m828'), frag('m828', 'please don', 'stop working'), WORDS1, C(REPLY828)))

SEC.append("""## Brandon's words of about 8:35 PM MT, Nov 30, 2026

To Project Planner. The message followed the reply of 8:29 PM MT. The time is the one Project Planner's notes of that evening give it; no clock reading of the minute was kept. His message, whole:

- %s

Settled by these words, read as below:

- Project Planner keeps working until the plan is finished, and tells him when that is.

Readings (Project Planner's, not his words):

- The words are read with his words of about 12:30 AM MT, Nov 30 (the section of that time above): decisions that come up are made on Project Planner's best recommendation and shown to him.
- %s is read as the plan with its references and its store plan, ready for his go. It is not the kit and not a build chat, which his words of Nov 27 hold back until he says.
- The words set no limit.

What Project Planner does with it:

- Answered him. The reply, whole: %s
- Keeps working. The rulings of the section Rulings LR478 to LR517 below stand under these words and under those of about 12:30 AM MT, Nov 30.
""" % (Q('m835'), frag('m835', 'finished', 'finished'), C(REPLY835)))

SEC.append("""## Brandon's words of about 10:13 AM MT, Dec 1, 2026

To Project Planner. The time is the one Project Planner's notes of that morning give it; his next message came at about 10:16 AM MT. His message, whole:

- %s

Settled by these words, read as below:

- Nothing. It is a question.

Readings (Project Planner's, not his words):

- The words set no limit.

What Project Planner does with it:

- Answered him, between about 10:13 and 10:16 AM MT, that planning was still going on and where the plan stood. The reply was not read again; this is as %s records it.
""" % (Q('m1013'), WORDS1))

SEC.append("""## Brandon's words of about 10:16 AM MT, Dec 1, 2026

To Project Planner. His message, as read once:

- %s

%s

Settled by these words, read as below:

- The App Store plan is part of the plan.
- Once the showcase is finished and its video is recorded, the work turns to putting the game on the stores, Google's and Apple's.
- The whole process of that is to be known and written into the plan.

Readings (Project Planner's, not his words):

- %s is read as both stores, the App Store and Google Play (LR513, S1).
- The store release is read as a second stage of this plan, after the showcase. Stage 1 is the showcase, the browser game and its film; stage 2 is the same game on the App Store and on Google Play (LR513, S1).
- The line of this file that left open whether the store release belongs to this project is settled by these words (LR513, S1; the section The road to the stores above).
- The words set no limit.

What Project Planner does with it:

- Rules the road from the finished showcase to the App Store and Google Play (LR513), and has stage 2 written whole in `game-plan/STORES.md`.
- Asked him whether he has paid developer accounts. His message of about 10:21 AM MT, in the next section, answers that.
""" % (Q('m49'),
       twice('a passage', 'MEASURED by Project Planner on Dec 1, 2026, at 12:13 PM MT, in the chat\'s stored text: the doubling is in the stored message.'),
       frag('m49', 'the App Store both Google and Apple', 'the App Store both Google and Apple')))

STATED_NOTE = 'STATED by Project Planner\'s note of 12:13 PM MT, Dec 1, 2026, in that file: the quote there is the text as the chat stores it.'

SEC.append("""## Brandon's words of about 10:21 AM MT, Dec 1, 2026

To Project Planner, in answer to Project Planner's question whether he has paid developer accounts. His message, as read once:

- %s
- %s

%s

Settled by these words, read as below, with his message of about 10:25 AM MT (the next section), which makes this one plain:

- He has no paid developer account, and would have to buy one.
- The game itself is free.
- He asks whether an ad makes sense when the player dies, for an extra try.
- The content come up with up to this point is free and included; in his words it %s.
- Paid content is planned later, if that road is taken: %s.

Readings (Project Planner's, not his words):

- %s is read with his message of about 10:25 AM MT: nobody has to pay to play, and cosmetic content or packs that can be bought are fine with him (LR513).
- %s is read as everything planned up to that message. Store version 1.0 is ruled as the whole game, free, with no ad code and no purchases (LR513, S7). Whether these words also say what the first build contains is a reading he is asked to confirm (Open, for Brandon, below).
- The words name no sum and set no limit.

What Project Planner does with it:

- Answered after his next message came (the next section).
""" % (Q('m50a'), Q('m50b'),
       twice('two passages', STATED_NOTE, 'The two quotations above give'),
       frag('m50b', 'should probably be free and included', 'should probably be free and included'),
       frag('m50b', 'That we can plan later', 'go that route'),
       frag('m50a', 'I hate the idea', 'various other things'),
       frag('m50b', 'all the content', 'up to this point')))

SEC.append("""## Brandon's words of about 10:25 AM MT, Dec 1, 2026

To Project Planner. He makes his message of about 10:21 AM MT plain. His message, whole:

- %s

Settled by these words, read as below:

- Nobody has to pay to play the game.
- Ads in the game to make money are fine with him, and so is cosmetic content or packs that can be bought.
- An ad is optional: a player who dies does not have to watch it.
- He asks what Project Planner thinks of this.

Readings (Project Planner's, not his words):

- The words set no limit.

What Project Planner answered, between about 10:25 and 10:29 AM MT (a PROPOSAL of Project Planner; no clock reading of the reply was kept, P2C-142 (f)), as %s holds it:

%s

What Project Planner does with it:

- Two sentences of that answer did not stand. %s was withdrawn on his words of about 10:29 AM MT (the next section). %s is changed by LR513, S7: the optional ad comes with version 1.1, and version 1.0 has no ad code. LR513 (S7) says of that change `He is told.`, and it is on the list Open, for Brandon, below. A third point was changed later that day: the answer left room for packs in the Store screen and had them planned when he says. By his words of about 3:58 PM MT (the section of that time below) the pages where packs are bought are planned now, so that they are built and ready. That they are built with the game, and that their door stands on Main and not in the Store, is not in his words: it is a PROPOSAL of Project Planner (LR516).
""" % (Q('m51'), WORDS2, '\n'.join('- ' + C(a) for a in ANSWER), C(WITHDRAWN), C(FIRSTAD)))

SEC.append("""## Brandon's words of about 10:29 AM MT, Dec 1, 2026

To Project Planner, in answer to Project Planner's proposal that buying a pack turns ads off. His message, as read once:

- %s
- %s

%s

Settled by these words, read as below:

- Buying a pack does not turn ads off. An ad never plays by itself: it is a choice the player makes, and there is no reason to turn that off.
- At death the player gets the choice to use an item to continue the run, %s, or to watch an ad.
- Packs are thought up after V one is finished and the showcase video has been approved in the Slack channel. Then, in his words, %s.

Readings (Project Planner's, not his words):

- %s is read as version 1, the showcase: the browser game and its film (LR513, S1).
- %s is read as the Revive, which is planned. MEASURED in the plan by Project Planner: the Revive is a single purchase in Upgrades, bought once with gold and kept, one revive in every run (LR6, LR21, LR87). So the death prompt offers the Revive if it is unspent that run, the ad, or to fall.
- %s is his own statement. What Survivor.io shows is STATED by players' pages only and was not seen in the game (LR513, S10).
- %s is not named. Which channel he means, and who approves there, is UNKNOWN and is asked (`game-plan/STORES.md` section 15).
- Nothing about a pack's content is planned before that (LR513, S2).
- The words set no limit.

What Project Planner does with it:

- Withdraws its proposal %s
- Rules the stores on these four messages (LR513). Everything in LR513 and in `game-plan/STORES.md` beyond his words is a PROPOSAL of Project Planner and his to change. Among it: version 1.0 is the whole game, free, with no ad code and no purchases, and the extra try by an ad comes with version 1.1 (LR513, S7).
- Still open, asked between about 10:25 and 10:29 AM MT and not answered: whether he publishes under his own name or under a registered company.
""" % (Q('m52a'), Q('m52b'),
       twice('a passage', STATED_NOTE, 'The two quotations above give'),
       frag('m52a', 'if that', 'planned'),
       frag('m52b', 'idea and brainstorm', 'cool things to add'),
       frag('m52b', 'V one', 'V one'),
       frag('m52a', 'an item to continue the run', 'an item to continue the run'),
       frag('m52a', 'I know Survivor io has that', 'I know Survivor io has that'),
       frag('m52b', 'the Slack channel', 'the Slack channel'),
       C(WITHDRAWN)))

SEC.append("## Brandon's words of about 3:46 PM MT, Dec 1, 2026\n\n"
           "To Project Planner. His message, whole:\n\n"
           "- " + Q('m53') + "\n\n"
           "Settled by these words, read as below:\n\n"
           "- Nothing new. He asks how much of the build plan is left, what is done and what is still left to do.\n\n"
           "Readings (Project Planner's, not his words):\n\n"
           "- " + frag('m53', 'No rush and please', 'or anything') + " is read with his words of about 8:28 PM MT, Nov 30 (the section of that time above): the work goes on as it was planned.\n"
           "- " + frag('m53', 'a ETA', 'a ETA') + " asks for an estimate and sets no date. The words set no limit.\n\n"
           "What Project Planner does with it:\n\n"
           "- Answered him at 3:48 PM MT (clock read). What the reply held, as " + WORDS4 + " records it: " + C(REPLY53) + " The estimate is Project Planner's own and is not a limit of his.\n")

SEC.append("## Brandon's words of about 3:58 PM MT, Dec 1, 2026\n\n"
           "To Project Planner, in answer to the reply of 3:48 PM MT. His message, whole:\n\n"
           "- " + Q('m54') + "\n\n"
           "Settled by these words, read as below:\n\n"
           "- The pages where packs are bought are planned now, so that they are built and ready.\n"
           "- They are not in the showcase.\n"
           "- They are needed as soon as the showcase is approved, so that content can be made and added.\n\n"
           "Readings (Project Planner's, not his words):\n\n"
           "- " + frag('m54', 'those purchasable pages', 'buy packs') + " is read as the pages of the game on which a pack is shown and bought (LR516).\n"
           "- " + frag('m54', 'already built and ready', 'already built and ready') + " is read so: the pages, their words and every state of a purchase exist in the code and are shown in a proof build, and adding a pack later changes no page (LR516).\n"
           "- " + frag('m54', 'We won', 'in the showcase') + " is read so: in the showcase build the pages are switched off, and no door to them is drawn (LR516).\n"
           "- What a pack holds, its name, its picture and its price still wait for the brainstorm of his words of about 10:29 AM MT (the section of that time above).\n"
           "- The words set no limit: they state no time limit, no budget and no count.\n\n"
           "What Project Planner does with it:\n\n"
           "- Answered him at about 4:00 PM MT (STATED by Project Planner; the reply is not in " + WORDS4 + " and was not read again for this section). The last sentence of the reply, STATED by Project Planner from the record of the chat: " + C(LAST400) + "\n"
           "- Rules the pack pages on these words (LR516) and has them laid out on the four shapes (LR517). The plan of the pages is `game-plan/PACKS.md`. "
           "Everything in LR516, in LR517 and in that file beyond his words is a PROPOSAL of Project Planner and his to change. Among it: the pages are built with the game and are switched off in the showcase build "
           "and in every store version before the first pack; they are switched on in the store version that carries the first pack; and version 1.0 takes no money (LR513, S7, which stands).\n"
           "- LR516 changes point 7 of S2 of LR513, which had what the stores ask on the day he starts charging written so that it is known, " + C(NOTBUILT) + ": the pages and the machinery of a purchase are planned now and built with the game.\n"
           "- He sees the pictures of the pages before the pages are built (LR516).\n")

SEC.append("## Brandon's words of 1:28 AM MT, Dec 2, 2026\n\n"
           "To Project Planner. The time is the message's own (STATED by " + WORDS5 + "). His message, whole:\n\n"
           "- " + Q('m55') + "\n\n"
           "Settled by these words, read as below:\n\n"
           "- He gave the reference chat the word it waited for, and told Project Planner so.\n\n"
           "Readings (Project Planner's, not his words):\n\n"
           "- " + frag('m55', 'I prompted him', 'I prompted him') + " is read as said of the reference chat, the chat that paints the reference pictures and the kit pieces. "
           "That chat had stopped and waited for a word of his, and its Mail 34 to Project Planner said so (STATED by the words file).\n"
           "- The words set no limit.\n\n"
           "What Project Planner does with it:\n\n"
           "- Answered him in one line at 1:28 AM MT, as Project Planner's note of that minute has it (`research/round7/lead/mail/p193/NOTES.md`): the reference chat can go on, "
           "Project Planner takes its held notes when it sends them, and round 3 of the drawing goes on. The reply's own words were not kept in a file (STATED by the words file).\n")

SEC.append("## Brandon's words of 2:36 AM MT, Dec 2, 2026\n\n"
           "To Project Planner. His message, whole, with his spelling as " + WORDS6 + " has it:\n\n"
           "- " + Q('m56') + "\n\n"
           "Settled by these words, read as below:\n\n"
           "- He asks whether the build has started.\n"
           "- He says that Project Planner has been planning for a long time.\n"
           "- Planning is to be finished.\n"
           "- It is not to be rushed on his account.\n"
           "- He hopes the build can start tomorrow.\n\n"
           "Readings (Project Planner's, not his words):\n\n"
           "- " + frag('m56', 'Finish.', 'Finish.') + " is read as said of the planning.\n"
           "- " + frag('m56', 'Don', 'in my account') + " is read as: do not rush on his account.\n"
           "- " + frag('m56', 'hoping to build can actually start tomorrow?', 'hoping to build can actually start tomorrow?') + " is read as: he hopes that the build can start tomorrow. "
           "It is a hope. It is not a limit, a deadline or a clock of his, and nothing in the plan writes it as one.\n"
           "- " + frag('m56', 'tomorrow', 'tomorrow') + " is read as Thursday, Dec 3, 2026. The message came at 2:36 AM MT on Wednesday, Dec 2, so he may have meant Wednesday. The reply names both: " + C(BOTH238) + "\n"
           "- The words set no limit: they state no time limit, no round limit and no budget.\n\n"
           "What Project Planner answered at 2:38 AM MT (as sent, STATED by the words file; these are lines of the reply, each whole):\n\n"
           + "".join("- " + C(l) + "\n" for l in REPLY238) +
           "\nThe estimate in that reply (" + C(EST238) + ") is Project Planner's own and is not a limit of his.\n\n"
           "What Project Planner does with it (each a PROPOSAL of Project Planner):\n\n"
           "- The fourth drawing of the screens is the last. There is no fifth.\n"
           "- What a writer still sees after the fourth drawing goes into the plan as a known item for the build chat, by screen, with its cure in words.\n"
           "- The library's stamp 24, the compose tool's release 6 and the text tools' pair for round 4 close on a clock of Project Planner's own, not his. What is not in by then is a known item.\n"
           "- No kit is written and no build chat is started. His words of about 6:13 PM MT, Nov 27, 2026 (the section of that time above) hold both until he says so.\n"
           "- What the reply named as needed for the kit, whenever he gives it: his go on the kit, the quality clock (12, 24 or 36 hours), the review stops, and the ElevenLabs budget or none. {KIT-ANSWER}\n")

SEC.append("""## Rulings LR478 to LR517, Nov 30, 2026, 5:33 PM MT, to Dec 2, 2026

Two of these rulings rest on words of Brandon's: LR513, on his four messages of Dec 1, 2026, of about 10:16, 10:21, 10:25 and 10:29 AM MT (the stores and money), and LR516, on his message of about 3:58 PM MT that day (the pack pages), each given in its own section above. What LR513 and LR516 hold beyond those words is a PROPOSAL of Project Planner. Every other row is a PROPOSAL of Project Planner, and all of them stand under his words of about 12:30 AM MT and of about 8:35 PM MT, Nov 30 (the sections of those times above).

What he has seen: on Dec 1, 2026, between about 10:13 and 10:29 AM MT, he was answered on where the plan stood and on the outline of the road to the stores, and he was answered again on where the plan stood at 3:48 PM MT and at about 4:00 PM MT, Dec 1, and at 2:38 AM MT, Dec 2. He has seen none of the rows and chose none, and each is his to change. None is a limit of his. Project Planner sends him the composed screens as pictures with the final message; that is not done yet. One row changes what he was told that morning: the optional ad comes with version 1.1 and not with the first store release (LR513, S7).

What was written: 40 rulings, in `game-plan/LEAD-RULINGS.md`. They stand under %s, in nine groups; the ninth, LR516 and LR517, followed his message of about 3:58 PM MT, Dec 1. A row whose line is over 12,000 characters is written whole as a file, `game-plan/rulings/LR<n>.md`, and the table keeps a summary that ends with the pointer (LR514).

%s

The last rows to come were LR516, with P2C-184 at 4:54 PM MT, and LR517, with P2C-185 at 4:57 PM MT, Dec 1, 2026. The rulings after them, P2C-186 to P2C-194, of Dec 1 and Dec 2, 2026, bring no new row number: each is written into the rows it names, and `research/round7/lead/integrate3/P2C-MAP.tsv` says which. One ruling before them, P2C-182 of 4:32 PM MT, Dec 1, is written into LR470, a row of the section before. P2C-194, the last, was laid at {P2C-LAST-TIME} MT, Dec 2, 2026.

How the screens were drawn (MEASURED by Project Planner unless marked): every moment of every composed screen was drawn on the four shapes at the three Text sizes by four render helpers on other machines, four times, in rounds 1 to 4, from the evening of Dec 1 to the morning of Dec 2, 2026. The third drawing was 3,841 pictures of 49 modules: `research/round7/lead/farm/r3/SNAPSHOT.txt` gives the count expected, 3,841 layouts (1,272 at 100%%, 1,282 at 125%% and 1,287 at 150%%), and `research/round7/lead/farm/r3/RECEIVED.tsv` gives what came, 3,841 layouts, 11,523 files written and 0 held back. Every picture was opened by the writer of its screen (STATED by the twenty writers in their mails of 2:14 to 2:33 AM MT, Dec 2). The fourth and last drawing was {R4-PICTURES} pictures of {R4-MODULES} modules, from the snapshot of {R4-TIME} MT, Dec 2{R4-READ}. What the fourth drawing still showed as a fault stands as a known item with its cure in words, {KNOWN-COUNT} in all: by screen under the head `## Known items` of each screen's `research/round7/compose/look/<screen>/RULES.md`, and together in `research/round7/compose/KNOWN-ITEMS.md`, beside `STAND-INS.md` (the rule is P2C-194 (ab)). That the fourth drawing is the last is Project Planner's own decision and not his (the section of 2:36 AM MT, Dec 2, above).

How the rulings LR478 to LR515 were written into the plan (STATED by Project Planner's closing file, `research/round7/lead/integrate3/ENDGAME.md`, by LR514 and by the assembler's report, `research/round7/reports/plan_assembler/REPORT-2.md`): the nineteen helpers that composed the screens each wrote the row of their own screens (LR492 to LR510) and the edits that row brings to the plan files. Five rows writers wrote LR478 to LR491, LR511 to LR513 and LR515. `game-plan/STORES.md` and the store edits were written by the store plan writer and read by a checker who opens every link. The assembler wrote LR514 and laid everything on one copy: the rows, the notes on older rows, the cures of the seven checkers who read the rows, and every list of edits. In all {EDITS-COUNT} edits were laid. LR516 and LR517 came after that (STATED by Project Planner's rulings of 4:54 PM and 4:57 PM MT, Dec 1, 2026, `research/round7/lead/integrate3/rulings_out/P2C-184.md` and `P2C-185.md`): LR516 is written by the writer of the run's rows and LR517 by the helper that lays the pack pages out, and `game-plan/PACKS.md` is written from the ruling by the store plan writer and read by the checker.

The composed screens are in `research/round7/compose/`, {LAYOUTS-COUNT} layouts in all. Each screen section of `game-plan/SCREENS-run.md` and `game-plan/SCREENS-menus.md` says that the composed layouts govern arrangement. What on them is still a stand-in, and what ends it, is one list: `research/round7/compose/STAND-INS.md`.
""" % (C(HEADNAME), '\n'.join(GROUPS)))

NEW_SECTIONS = '\n'.join(SEC)

# --- the lines of the lists -------------------------------------------------
TYPEFACE_ADD = ("Changed since by LR487, point 6: every word is Vollkorn, Bold or Medium by its use, and Noto Sans stays only for a character Vollkorn lacks. "
                "The typeface is still his to choose.")
TABS_ADD = ("both changed since: the selected tab keeps its rivets, as the Codex paints it (LR491 (18)(a)), and the upright Codex's three tabs stand in one row at 15 pt, "
            "as wide as their words ask (LR487, correction 9)")

STORE_DECISIONS = ("the optional ad comes with version 1.1 and not with the first store release, which changes what he was told on Dec 1, 2026, between about 10:25 and 10:29 AM MT (LR513, S7); "
                   "no build with an ad goes to Google Play before Google's answer on an ad alone is in the record and he has read it; "
                   "no contact with the ad network before the player's first press, and ads are not personalised; no ad for gold; English, and the United States and Canada first; "
                   "both store builds are signed on his Mac, where the keys stay; the shell is measured on his own phones before any account is bought, from a signed test build put on by adb; "
                   "a phone's store pictures are upright and a tablet's sideways; and the three pages stand on GitHub Pages first, with Cloudflare Pages as the other way")

P_DECIDED = ("- Things decided for him on Nov 30 and Dec 1 that wait for his look (each a PROPOSAL of Project Planner, LR478 to LR517): "
             "the buttons on iron and gold plates keep four rivets each (LR480, LR491 (19)(a)); "
             "the word on a command plate and on a tab stands in capitals, which changes `COLLECT`, `CONTINUE`, `NOT NOW`, `BANISH`, `CANCEL`, `RISE AGAIN` and `FALL` on the run's prompts, "
             "the Pause prompts' buttons, `VIEW VICTORY` and the buttons of Settings against the paintings he has seen (LR512 (4)); "
             "on a reveal, Skip stands only while something plays, and at rest only `CONTINUE` stands (LR495 (3)(a)); "
             "on the Level up, no helper lines under the tools on the two phones, where the other way is captions under the tools on every hand, with the strip giving way on every hand that is not light (LR493 (11)); "
             "on the Level up, one choice open at a time on both phones at Text size 125% and 150% and on the iPad at 150%, a new rule of play (LR493 (2) and (11)); "
             "the chest's list of five on the phones, a new form that was never painted, which he sees composed (LR494 (5)); "
             "the window rule, which says which of the four layouts a real window gets and at what scale, and what it cuts: no fifth layout for near-square windows and none for an upright tablet (LR515, points (a) to (l)); "
             "and from the stores, each named in `game-plan/STORES.md` section 15 under Decisions made for him that he can turn (LR513): " + STORE_DECISIONS + "; "
             "and from the pack pages (LR516): version 1.0 has no purchases, and the pack pages are switched on with the store version that carries the first pack (LR513, S7); "
             "nothing inside the game makes a new pack known, and nothing about packs opens unasked: no notice at launch, no offer after a run and no prompt inside a run; "
             "the plugin that carries a purchase is chosen by a proof in stage 2, first the one that talks to the two stores directly, with RevenueCat's as the stand-in; "
             "the list of packs shows the newest first, where Vampire Survivors lists its oldest on top (P2C-185 (d); LR516, LR517); "
             "and a run in flight keeps what it began with: a thing granted or taken away shows in the menus at once and in a run from the next one (P2C-189 (c); LR516); "
             "and, ruled on the afternoon and evening of Dec 1: Main with four doors stands on the two phones in one row of four, each door's icon over its word, where the other way is two rows of two (P2C-189 (a), P2C-191; LR500); "
             "a slot that holds a final form shows the final form's own icon, no rank pips and a gold rim (Take B), not the one mark of another colour (Take A), and he is shown both takes and the base (P2C-179 (a), (b); LR492, LR493, LR498, LR491); "
             "the javelin's head stands as version 2, and he is shown the board of the three versions (P2C-182 (a), (e); LR470, LR491); "
             "and the emblem of Unscathed, `icon.achievement.unscathed`, keeps its red heart on a steel shield (P2C-181 (h); LR491).")

P_KIT = ("- Kit pieces that wait for his look (LR491): `card.frame.evolved`, where `frame_t5` is the shown take with its fault on its row, the step at the joins, and `frame_t6` is a take that nothing draws; "
         "`plinth.turning_t3`, the star look, a take that nothing draws while `plinth/turning_t1` stays the drawn piece; "
         "`toggle.track.off`, a piece made with no reference picture of its own; "
         "`icon.crown`, a plain crown for a locked seal, a new mark that no clean picture paints, which he sees on the composed Land view; "
         "the bought frames 3 to 5, where a frame on which a reader still names studs lands with the reading on its row and goes to him with the composed screens; "
         "the two takes and the base of a final form in a slot (`references/drafts/round-7/kit/looks/final-forms-in-a-slot/`), where the gold rim is the working pick, and with them whether the gold of that rim stands too near the gold of READY (P2C-179 (a), (d)); "
         "and the door's icon `icon.packs`, three takes, where the working pick is Take C, the fan of cards, and the composed Main keeps its sealed letter until he has seen the three (P2C-185 (e), P2C-192 (i); LR500). {KIT-COUNT}")

REMAP_ADD = ("The row and the view's title keep the words `Remap keys` until he keeps or cuts it; if he keeps it, the proposal of Project Planner is `Remap controls` (LR490 (16), LR509 (9)).")

P_WORLD = ("- The World map: the direction of its second row on the iPad and the computer. It is built right to left, to `UI70-1`, where the picture he chose (Idea A, `UI12-1`) runs it left to right. "
           "It goes to him with both pictures and is his to turn back (LR501 (5), LR489).")

P_STOREQ = ("- The store questions, which `game-plan/STORES.md` section 15 holds whole: under what name he publishes (his own name, his own name with no release in the European Economic Area or the United Kingdom, or a registered company); "
            "what his employer answers on whether the game is his to publish and to earn from; whose ElevenLabs account makes the sound, and on which plan; whether a trademark is filed and whether a lawyer is asked; "
            "whether he has a Mac that runs macOS Tahoe 26.6 and Xcode 27; which phones he owns and, with no Mac, which computer he has for adb; which password manager keeps the keys; "
            "under whose account the repository of the three pages stands; and which Slack channel approves the film and who approves there.")

P_FIRSTPACK = ("- At the first pack, three points that are his alone (LR516): whether Family Sharing is turned on for a pack, of which Apple's page says (STATED) " + C(FAMILY) + "; the prices; "
               "and the lawyer's answer on the words of the price button, which is whether a pack falls under California's AB 2426.")

SETTLED_DEC1_HEAD = "Settled by his words of Dec 1, 2026, of about 10:16, 10:21, 10:25 and 10:29 AM MT and of about 3:58 PM MT:"
SETTLED_DEC1 = [
    "- The stores are part of the plan, after the showcase and its film (about 10:16 AM MT). The store release is stage 2 of this plan (LR513, S1), written whole in `game-plan/STORES.md`.",
    "- He has no paid developer account (about 10:21 AM MT).",
    "- Nobody has to pay to play the game (about 10:21 and 10:25 AM MT).",
    "- An ad is a choice the player makes at death, and nothing turns it off: buying a pack does not (about 10:21, 10:25 and 10:29 AM MT).",
    "- What was planned up to then is free and included; in his words it %s (about 10:21 AM MT)." % frag('m50b', 'should probably be free and included', 'should probably be free and included'),
    "- Paid content comes later, if that road is taken: the packs are thought up after V one is finished and the showcase video has been approved in the Slack channel (about 10:21 and 10:29 AM MT). V one is read by Project Planner as version 1, the showcase (LR513, S1).",
    "- The pages where packs are bought are planned now, so that they are built and ready. They are not in the showcase, and they are needed as soon as the showcase is approved, so that content can be made and added (about 3:58 PM MT).",
]
SETTLED_DEC1_TAIL = ("How Project Planner reads these words, and what in LR513, in LR516, in `game-plan/STORES.md` and in `game-plan/PACKS.md` goes beyond them and is a PROPOSAL of Project Planner, is in the sections of those times above.")

FIRST_BUILD_ADD = ("His words of about 10:21 AM MT, Dec 1, 2026: %s Reading of Project Planner, which he is asked to confirm: these words speak of what is free, and they are read as also saying what the game holds, "
                   "everything the plan describes up to that message. Store version 1.0 is ruled as the whole game, free, with no ad code and no purchases (LR513, S7). "
                   "Whether the first build, the showcase, holds all of it stays his to say." % frag('m50b', 'I think pretty much all the content', 'free and included.'))

NOT_DECIDED_ADD = ("It holds after his messages of about 8:28 PM and 8:35 PM MT, Nov 30, 2026, and of about 10:13, 10:16, 10:21, 10:25 and 10:29 AM and 3:46 PM and 3:58 PM MT, Dec 1, 2026: "
                   "they state no time limit, no round limit and no budget, and nothing in rulings LR478 to LR517 is a limit of his. "
                   "His words of about 10:21 AM MT, Dec 1, that he has no paid developer account and would have to buy one, name no sum. "
                   "His words of about 3:46 PM MT, Dec 1, ask for an estimate and set no date; the estimate given him at 3:48 PM MT is Project Planner's own. "
                   "His words of about 3:58 PM MT, Dec 1, on the pack pages state no time limit, no budget and no count. "
                   "It holds after his messages of 1:28 AM and 2:36 AM MT, Dec 2, 2026: they state no time limit, no round limit and no budget. "
                   "His words of 2:36 AM MT say that he hopes the build can start tomorrow; that is a hope, and it is written nowhere as a limit. "
                   "The end of the drawing rounds after the fourth is Project Planner's own decision and not his.")

HIS_MSGS = "his messages of about 8:28 PM and 8:35 PM MT, Nov 30, of about 10:13, 10:16, 10:21, 10:25 and 10:29 AM and 3:46 PM and 3:58 PM MT, Dec 1, and of 1:28 AM and 2:36 AM MT, Dec 2"
KNOWN_BLOCK = ("Known items for the build chat. What the last drawing of the screens still shows as a fault is not asked of him. It is listed by screen with its cure in words, {KNOWN-COUNT} in all, "
               + KNOWN_PLACES + ", and the build chat cures it while it builds the screen. Each is a PROPOSAL of Project Planner.")
KIT_GO = ("- His go on the kit. His words of about 6:13 PM MT, Nov 27, 2026 (the section of that time above) hold the kit and the build chat until he says so.")
KIT_NAMED = ("Four of these were named to him at 2:38 AM MT, Dec 2, 2026, as what the kit needs whenever he gives them: his go on the kit, the quality clock, the review stops and the ElevenLabs budget or none (the section of that time above). {KIT-ANSWER}")

WORDS3 = '`research/round7/lead/integrate3/BRANDON-WORDS-NOV27-FILENAMES.md`'
SEC1209 = ("## Brandon's words of about 12:09 PM MT, Nov 27, 2026\n\n"
           "To Project Planner, in Project Planner's chat, with one attached screenshot. He said it about the reference rounds of another project (the RPG weapon pack), not about this one. "
           "MEASURED by Project Planner: read in the chat's stored text, and saved on Dec 1, 2026, at 3:46 PM MT, in %s. "
           "`references/REFERENCE-PLAN.md` quotes two parts of it. No reading of Project Planner's goes with it. His message, whole:\n\n"
           "- %s\n\n" % (WORDS3, Q('m1209')))

E = []
def add(id_, ruling, file, old, new, note):
    E.append(dict(id=id_, ruling=ruling, file=file, old=old, new=new, note=note))

F = 'PLAN.md'
add('P13', 'P2C-174 (f)', F,
    "Written by Project Planner on Nov 27, 2026, and added to on Nov 28 and Nov 29, 2026 (Mountain Time).",
    "Written by Project Planner on Nov 27, 2026, and added to on Nov 28, Nov 29, Nov 30, Dec 1 and Dec 2, 2026 (Mountain Time).",
    "The head: the days the file was added to.")
add('P14', 'P2C-174 (a) and (f)', F,
    "Text in quotation marks is Brandon's own, from his messages of Nov 27, Nov 28 and Nov 29, 2026; each section heading gives the day and time. Nothing else is put in quotation marks.",
    "Text in quotation marks is Brandon's own, from his messages of Nov 27 to Dec 2, 2026; each section heading gives the day and time. Nothing else is put in quotation marks; any other string given word for word stands in code marks. "
    "Where the chat stores a message of his with a passage twice, the quote gives the message as read once, and its section says so.",
    "The head: the days of his messages, the rule of P2C-174 (a) for other strings, and how a message stored with a passage twice is given.")
add('P15', 'P2C-174 (f); LR478 to LR517; P2C-184, P2C-185; P2C-186 to P2C-194', F,
    "The composing of every screen and state, and the second pass on the Round 6 pictures still at fault, go on.\n\n## Open, for Brandon\n",
    "The composing of every screen and state, and the second pass on the Round 6 pictures still at fault, go on.\n\n" + NEW_SECTIONS + "\n## Open, for Brandon\n",
    "Twelve new sections between Rulings LR333 to LR477 and Open, for Brandon: his messages of about 8:28 PM and 8:35 PM MT, Nov 30, of about 10:13, 10:16, 10:21, 10:25 and 10:29 AM and 3:46 PM and 3:58 PM MT, Dec 1, and of 1:28 AM and 2:36 AM MT, Dec 2, 2026, each whole, and Rulings LR478 to LR517. One edit, because all twelve stand at one seam. Markers: {EDITS-COUNT}, {LAYOUTS-COUNT}, {KIT-ANSWER}, {P2C-LAST-TIME}, {R4-PICTURES}, {R4-MODULES}, {R4-TIME}, {KNOWN-COUNT}.")
add('P16', 'P2C-174 (f)', F,
    "Brought up to date on Nov 30, 2026, at 6:04 PM MT, after his messages of about 10:10 AM, 10:24 AM and 2:15 PM MT that day",
    "Brought up to date on Dec 2, 2026, at {OPEN-TIME} MT, after " + HIS_MSGS + ", and rulings LR478 to LR517 (the sections above). "
    "Before that it was brought up to date on Nov 30, 2026, at 6:04 PM MT, after his messages of about 10:10 AM, 10:24 AM and 2:15 PM MT that day",
    "Open, for Brandon: the opening paragraph. Marker: {OPEN-TIME}.")
add('P17', 'LR487 point 6 (amends LR232)', F,
    "Vollkorn with Noto Sans (LR232). The boards go to him, and it is his to change.",
    "Vollkorn with Noto Sans (LR232). " + TYPEFACE_ADD + " The boards go to him, and it is his to change.",
    "Open, only his: the typeface line gains what LR487 point 6 changed in the working pick (the note on row LR232).")
add('P18', 'LR491 (18)(a); LR487 correction 9 (change LR332 and LR444)', F,
    "the selected tab painted without rivets and the Codex's three tabs at 13 pt (LR332);",
    "the selected tab painted without rivets and the Codex's three tabs at 13 pt (LR332), " + TABS_ADD + ";",
    "Open, decided for him (LR231 to LR332): two of its points were changed by the new rows, and the line says so.")
add('P19', 'LR478 to LR517; the lead\'s working list, sections B and C; P2C-184 (n); P2C-179, P2C-181 (h), P2C-182, P2C-185 (d) and (e), P2C-189 (a) and (c), P2C-191, P2C-192 (i)', F,
    "He has not been sent them yet; they go to him with the summary.\n- The mounts, two older points.",
    "He has not been sent them yet; they go to him with the summary.\n" + P_DECIDED + "\n" + P_KIT + "\n- The mounts, two older points.",
    "Open, decided for him and waiting for his look: one line for the rows LR478 to LR517 and one for the kit pieces. Each point names its row. The three points of P2C-184 (n) that were decided for him stand at its end.")
add('P20', 'LR490 (16), LR509 (9); LR501 (5), LR489; LR513, STORES.md section 15; the working list, section A; P2C-184 (n); P2C-194 (ab)', F,
    "It is shown to him as an addition, and no layout depends on it: without it the view has no tabs.\n\nNot asked again:",
    "It is shown to him as an addition, and no layout depends on it: without it the view has no tabs. " + REMAP_ADD + "\n" + P_WORLD + "\n" + P_STOREQ + "\n" + P_FIRSTPACK + "\n\n" + KNOWN_BLOCK + "\n\nNot asked again:",
    "Open, only his: the words Remap keys, the World map's second row, one line that points to the store questions and names them, and one line for what is his alone at the first pack (P2C-184 (n)). After the list, a paragraph on the known items for the build chat. Marker: {KNOWN-COUNT}.")
add('P21', 'P2C-174 (f); LR513; LR516', F,
    "are in the section of that time above and in LR467.\n\nSettings he judges at the play review",
    "are in the section of that time above and in LR467.\n\n" + SETTLED_DEC1_HEAD + "\n\n" + "\n".join(SETTLED_DEC1) + "\n\n" + SETTLED_DEC1_TAIL + "\n\nSettings he judges at the play review",
    "Open: a new block, what his four messages of the morning of Dec 1 and his message of about 3:58 PM MT settle.")
add('P22', 'P2C-174 (f); LR513 S1 and S7', F,
    "- What is cut.\n- Whether the store release is in this project.\n- What the first build contains. The game plan describes the whole game. What the base game contains was already open, and it is his to say.\n",
    "- What is cut.\n- What the first build contains. The game plan describes the whole game. What the base game contains was already open, and it is his to say. " + FIRST_BUILD_ADD + "\n\n" + KIT_NAMED + "\n",
    "Needed before the build kit is written: after the list, a sentence on what was named to him at 2:38 AM MT, Dec 2, with the marker {KIT-ANSWER}; the line on the store release leaves (settled by his words of about 10:16 AM MT, Dec 1); the line on the first build gains his words of about 10:21 AM MT and a reading he confirms.")
add('P23', 'P2C-174 (f)', F,
    "they state none, and nothing in rulings LR333 to LR477 is a limit of his.\n",
    "they state none, and nothing in rulings LR333 to LR477 is a limit of his. " + NOT_DECIDED_ADD + "\n",
    "Not decided here: it holds after his messages of the evening of Nov 30, of Dec 1 and of Dec 2; his hope of 2:36 AM MT, Dec 2, is written as a hope.")

# --- game-plan/GAME-PLAN-systems.md, section 14 ----------------------------
F = 'game-plan/GAME-PLAN-systems.md'
S_PARA = ("Brought up to date on Dec 2, 2026, after rulings LR478 to LR517. HIS (Nov 30, about 8:35 PM MT, to Project Planner): %s So Project Planner keeps working until the plan is finished and tells him when that is. "
          "The rulings LR478 to LR517 stand under these words and under those of about 12:30 AM MT, Nov 30; each is a PROPOSAL of Project Planner and his to change, and he has seen none of the rows. "
          "LR513 rests on his four messages of Dec 1, 2026, of about 10:16, 10:21, 10:25 and 10:29 AM MT, on the stores and on money. HIS (Dec 1, about 10:16 AM MT, read once): %s "
          "HIS (Dec 1, about 10:25 AM MT): %s HIS (Dec 1, about 10:29 AM MT): %s "
          "LR516 rests on his message of about 3:58 PM MT, Dec 1, on the pack pages. HIS (Dec 1, about 3:58 PM MT): %s "
          "What LR513, LR516, `STORES.md` and `PACKS.md` hold beyond his words is a PROPOSAL of Project Planner. On Dec 2, 2026, at 2:36 AM MT, he asked whether the build had started, said that Project Planner has been planning for a long time, and said that planning is to be finished and not rushed on his account. He hopes the build can start tomorrow: that is a hope and no limit of his. On that message Project Planner made the fourth drawing of the screens the last, and what it still shows as a fault is a known item for the build chat, with its cure in words (PROPOSAL of Project Planner). His words of the evening of Nov 30, of Dec 1 and of Dec 2 are whole in `PLAN.md`, under the headings of those times."
          % (Q('m835'), Q('m49'), frag('m51', 'I don', 'pay to play the game'), frag('m52a', 'I don', 'randomly happen.'), frag('m54', 'Let', 'adding that content')))

add('S11', 'P2C-174 (f); LR478 to LR517', F,
    "His words of Nov 30 are whole in `PLAN.md`, under the four headings of that date.\n\nWhat only he can decide:",
    "His words of Nov 30 up to about 2:15 PM MT are whole in `PLAN.md`, under the four headings of those times.\n\n" + S_PARA + "\n\nWhat only he can decide:",
    "Section 14: a paragraph for Dec 1, as the paragraphs before it; the sentence before it now names which four headings it means, since `PLAN.md` gains two more of Nov 30.")
add('S12', 'LR487 point 6 (amends LR232)', F,
    "with Noto Sans for small text (LR232). He has not seen the boards; they go to him.",
    "with Noto Sans for small text (LR232). " + TYPEFACE_ADD + " He has not seen the boards; they go to him.",
    "Section 14, only his: the typeface line, as P17.")
add('S13', 'LR491 (18)(a); LR487 correction 9', F,
    "the selected tab painted without rivets and the Codex's three tabs at 13 pt (LR332);",
    "the selected tab painted without rivets and the Codex's three tabs at 13 pt (LR332), " + TABS_ADD + ";",
    "Section 14, decided for him (LR231 to LR332): as P18.")
S_DECIDED = ("- Things decided for him on Nov 30 and Dec 1 that wait for his look, LR478 to LR517. PROPOSAL: four rivets on every iron and gold button (LR480, LR491 (19)(a)); capitals on command plates and tabs, which differ from paintings he has seen (LR512 (4)); "
             "Skip on a reveal only while something plays (LR495 (3)(a)); no helper lines under the Level up's tools on the two phones, and one choice open at a time at the larger Text sizes (LR493 (11)); "
             "the chest's list of five on the phones (LR494 (5)); the window rule and what it cuts (LR515); and the store decisions of `STORES.md` section 15, first among them that the optional ad comes with version 1.1 and not with the first store release (LR513, S7); "
             "and from the pack pages, version 1.0 without purchases with the pages going on with the first pack, nothing inside the game making a new pack known, and the order in which the purchase plugins are tried (LR516). "
             "Ruled since: the packs listed newest first (LR516, LR517), a run in flight keeping what it began with (LR516), Main's four doors in one row on the two phones (LR500), "
             "the gold rim of a final form in a slot (LR491), version 2 of the javelin's head (LR470) and the red heart on the emblem of Unscathed (LR491). "
             "`PLAN.md`, under Open, for Brandon, names each point with its ruling.")
S_KIT = ("- Kit pieces that wait for his look (LR491): `card.frame.evolved` (`frame_t5` shown with its fault, `frame_t6` drawn by nothing), `plinth.turning_t3`, `toggle.track.off`, `icon.crown`, a bought frame 3 to 5 that lands with a reading on its row, the two takes and the base of a final form in a slot, and `icon.packs` in three takes with a working pick.")
add('S14', 'LR478 to LR517; the working list, sections B and C', F,
    "he has not been sent them yet.\n- The mounts, two older points:",
    "he has not been sent them yet.\n" + S_DECIDED + "\n" + S_KIT + "\n- The mounts, two older points:",
    "Section 14, decided for him: the lines for LR478 to LR517 and for the kit pieces, shorter than in `PLAN.md`.")
S_WORLD = "- The World map: the direction of its second row on the iPad and the computer, built right to left, to `UI70-1`. It goes to him with both pictures and is his to turn back (LR501 (5), LR489)."
S_STOREQ = ("- The store questions (`STORES.md` section 15): the name he publishes under, his employer's answer, the sound account, a trademark and a lawyer, a Mac, his phones, the password manager for the keys, "
            "the account that holds the three pages, and which Slack channel approves the film and who approves there.")
S_FIRSTPACK = "- At the first pack (LR516): whether Family Sharing is turned on for a pack, which cannot be turned off once it is on; the prices; and the lawyer's answer on the words of the price button."
add('S15', 'LR490 (16), LR509 (9); LR501 (5); LR513, STORES.md section 15; LR516 (P2C-184 (n))', F,
    "an addition he can cut, and no layout depends on it (LR403 (a)).\n\nSettled by his own words on Nov 29:",
    "an addition he can cut, and no layout depends on it (LR403 (a)). The words `Remap keys` stay until he keeps or cuts it (LR490 (16), LR509 (9)).\n" + S_WORLD + "\n" + S_STOREQ + "\n" + S_FIRSTPACK + "\n\nNot asked of him: the known items for the build chat. What the last drawing of the screens still shows as a fault is listed by screen with its cure in words, in one list (`research/round7/compose/KNOWN-ITEMS.md`), and the build chat cures it while it builds the screen (PROPOSAL of Project Planner; `PLAN.md`, under Open, for Brandon).\n\nSettled by his own words on Nov 29:",
    "Section 14, only his: as P20.")
S_SETTLED = ["Settled by his own words on Dec 1 (his messages of about 10:16, 10:21, 10:25 and 10:29 AM MT and of about 3:58 PM MT, whole in `PLAN.md` under the headings of those times):", ""] + [
    "- The stores are part of the plan, after the showcase and its film. The store release is stage 2 (LR513, S1; `STORES.md`).",
    "- He has no paid developer account.",
    "- Nobody has to pay to play the game.",
    "- An ad is a choice the player makes at death, and nothing turns it off: buying a pack does not.",
    "- What was planned up to then is free and included.",
    "- Paid content comes later, if that road is taken: the packs are thought up after V one is finished and the showcase video has been approved in the Slack channel. V one is read by Project Planner as version 1, the showcase (LR513, S1).",
    "- The pages where packs are bought are planned now, so that they are built and ready; they are not in the showcase, and they are needed as soon as the showcase is approved (LR516; `PACKS.md`).",
]
add('S16', 'P2C-174 (f); LR513; LR516', F,
    "and in LR467.\n\nNo longer open choices. Each is a PROPOSAL",
    "and in LR467.\n\n" + "\n".join(S_SETTLED) + "\n\nNo longer open choices. Each is a PROPOSAL",
    "Section 14: a new block, as P21.")
add('S17', 'P2C-174 (f); LR513 S1 and S7', F,
    "- What is cut.\n- The store release.\n- The first build's scope.\n",
    "- What is cut.\n- The first build's scope. His words of about 10:21 AM MT, Dec 1, 2026, on what is free and included are read by Project Planner as speaking to it; he is asked to confirm the reading (`PLAN.md`, under Open, for Brandon).\n- His go on the kit. His words of Nov 27, 2026 hold the kit and the build chat until he says so (`PLAN.md`, under the heading of about 6:13 PM MT of that day).\n",
    "Section 14, before a kit is built: as P22.")
add('S18', 'LR487 point 6 (amends LR232)', F,
    "- The typeface: Vollkorn Bold for titles, button labels, names and numerals, and Noto Sans for small text and help lines (LR232).",
    "- The typeface: every word in Vollkorn, Bold or Medium by its use, with Noto Sans only for a character Vollkorn lacks (LR232, as amended by LR487, point 6).",
    "Section 14, working picks: the typeface pick as it stands after LR487 point 6.")

# --- game-plan/README.md ----------------------------------------------------
F = 'game-plan/README.md'
G_PARA = ("Brought up to date on Dec 2, 2026. Rulings LR478 to LR517 were made from 5:33 PM MT, Nov 30, 2026, through Dec 2, 2026, on the composed screens, the kit painted again, the words, the stores, the window rule and the pack pages. "
          "They stand under his words of about 12:30 AM MT, Nov 30, and of about 8:35 PM MT, Nov 30: %s Two of them rest on words of his: LR513, on his four messages of Dec 1, 2026, of about 10:16, 10:21, 10:25 and 10:29 AM MT, on the stores and on money, and LR516, on his message of about 3:58 PM MT that day, on the pack pages. "
          "Every other row, and what LR513 and LR516 hold beyond his words, is a PROPOSAL of Project Planner: he has seen none of the rows and chose none, and each is his to change. "
          "On Dec 2, 2026, at 2:36 AM MT, he asked whether the build had started, said that Project Planner has been planning for a long time, and said that planning is to be finished and not rushed on his account. He hopes the build can start tomorrow: that is a hope and no limit of his. On that message Project Planner made the fourth drawing of the screens the last, and what it still shows as a fault is a known item for the build chat, with its cure in words (PROPOSAL of Project Planner). His words of the evening of Nov 30, of Dec 1 and of Dec 2 are whole in `PLAN.md`, under the headings of those times." % Q('m835'))
add('G13', 'P2C-174 (f); LR478 to LR517', F,
    "His words of Nov 30 are whole in `PLAN.md`, under the four headings of that date.\n\nWhose it is.",
    "His words of Nov 30 up to about 2:15 PM MT are whole in `PLAN.md`, under the four headings of those times.\n\n" + G_PARA + "\n\nWhose it is.",
    "The opening: a paragraph for Dec 1, as the paragraphs before it.")
add('G14', 'LR478 to LR517', F,
    "| `LEAD-RULINGS.md` | Project Planner's rulings, LR1 to LR477, made where",
    "| `LEAD-RULINGS.md` | Project Planner's rulings, LR1 to LR517, made where",
    "The files table: the rulings now run to LR517.")
add('G15', 'LR478 to LR517; LR514; LR513', F,
    "the title word and the interface kit. A ruling wins over a file. They are Project Planner's decisions, not Brandon's; LR339, LR459 and LR467 rest on words of his, which `PLAN.md` holds whole |",
    "the title word and the interface kit. LR478 to LR517, of Nov 30, 2026, 5:33 PM MT, to Dec 2, 2026, are on the composed screens, the kit painted again, the words, the stores, the window rule and the pack pages; a long row stands whole as a file in `rulings/` (LR514). "
    "A ruling wins over a file. They are Project Planner's decisions, not Brandon's; LR339, LR459, LR467, LR513 and LR516 rest on words of his, which `PLAN.md` holds whole |",
    "The files table: what LR478 to LR517 are on, where the long rows stand, and the fourth and fifth rulings that rest on his words.")
add('G16', 'LR478 to LR515', F,
    "- `research/round7/`: the work of Nov 30, 2026: Project Planner's ruling files under `lead/`, the helpers' reports under `reports/`, and the lists of every screen and state under `compose/list/`.",
    "- `research/round7/`: the work of Nov 30 to Dec 2, 2026: Project Planner's ruling files under `lead/`, the helpers' reports under `reports/`, and under `compose/` the composed screens, the lists of every screen and state (`compose/list/`) "
    "and the two lists beside them: what on the screens is still a stand-in (`compose/STAND-INS.md`) and the known items for the build chat (`compose/KNOWN-ITEMS.md`).",
    "Outside this folder: the work of Dec 1 and Dec 2 and the composed screens with the list of stand-ins and the list of known items.")
add('G17', 'LR487 point 6 (amends LR232)', F,
    "- The typeface; the working pick is Vollkorn with Noto Sans (LR232).",
    "- The typeface; the working pick is Vollkorn for every word, with Noto Sans only for a character Vollkorn lacks (LR232, as amended by LR487, point 6).",
    "Still Brandon's to decide: the typeface pick as it stands.")
G_NEW = ["- The World map: the direction of its second row on the iPad and the computer (LR501 (5)).",
         "- The store questions, which `STORES.md` section 15 holds whole: the name he publishes under, his employer's answer, the sound account, a trademark and a lawyer, a Mac, his phones, the password manager for the keys, the account that holds the three pages, and which Slack channel approves the film and who approves there.",
         "- At the first pack: Family Sharing for a pack, the prices, and the lawyer's answer on the words of the price button (LR516).",
         "- His go on the kit: his words of Nov 27, 2026 hold the kit and the build chat until he says so (`PLAN.md`).",
         "- What was decided for him on Nov 30 and Dec 1 and waits for his look: rulings LR478 to LR517, each a PROPOSAL of Project Planner. `PLAN.md` names the points, the kit pieces and the pack pages among them, and `STORES.md` section 15 names the store decisions he can turn."]
add('G18', 'LR478 to LR517; the working list', F,
    "`PLAN.md` names the points and the three pictures made for his look.\n\nNo longer on that list:",
    "`PLAN.md` names the points and the three pictures made for his look.\n" + "\n".join(G_NEW) + "\n\nNo longer on that list:",
    "Still Brandon's to decide: five lines, as P19, P20 and P25 in brief.")
G_SETTLED = ("- Whether the store release is in this project. His four messages of Dec 1, 2026, of about 10:16, 10:21, 10:25 and 10:29 AM MT, and his message of about 3:58 PM MT that day are whole in `PLAN.md`. The stores are part of the plan, after the showcase and its film: the store release is stage 2 (LR513, S1). "
             "Nobody has to pay to play. An ad is a choice the player makes at death, and nothing turns it off: buying a pack does not. What was planned up to then is free and included. "
             "Paid content comes later, if that road is taken: the packs are thought up after V one is finished and the showcase video has been approved in the Slack channel, where V one is read by Project Planner as version 1, the showcase. The pages where packs are bought are planned now, so that they are built and ready, and they are not in the showcase (LR516; `PACKS.md`). What LR513, LR516, `STORES.md` and `PACKS.md` hold beyond these words is a PROPOSAL of Project Planner.")
add('G19', 'P2C-174 (f); LR513; LR516', F,
    "each a PROPOSAL of Project Planner's that waits for his look.\n\nBefore a build kit is written:",
    "each a PROPOSAL of Project Planner's that waits for his look.\n" + G_SETTLED + "\n\nBefore a build kit is written:",
    "No longer on that list: what his words of Dec 1 settle. The line Before a build kit is written is the store plan writer's (ST-004) and is not changed; only its first words serve as the place.")

# --- README.md ---------------------------------------------------------------
F = 'README.md'
add('R06', 'LR478 to LR517', F,
    "The rulings now run LR1 to LR477:",
    "The rulings now run LR1 to LR517:",
    "The rulings' range.")
add('R07', 'LR478 to LR517; LR513', F,
    "the open questions of the screens, the title word and the kit. They are PROPOSALS of Project Planner's that Brandon has not seen, but for three that rest on words of his (`PLAN.md`, under Rulings LR333 to LR477).",
    "the open questions of the screens, the title word and the kit, and LR478 to LR517, of Nov 30, 2026, 5:33 PM MT, to Dec 2, 2026, are on the composed screens, the kit painted again, the words, the stores, the window rule and the pack pages. "
    "They are PROPOSALS of Project Planner's that Brandon has not seen, but for five that rest on words of his (`PLAN.md`, under Rulings LR333 to LR477 and under Rulings LR478 to LR517).",
    "What the new rulings are on, and the fourth and fifth that rest on his words (LR513, LR516).")
R_STORES = ("- On Dec 1, 2026, at about 10:16 AM MT, Brandon said that the App Store plan is part of the plan: once the showcase is finished and its video is recorded, the game goes to the stores, Google's and Apple's. "
            "The store release is stage 2 of this plan (LR513) and is written whole in `game-plan/STORES.md`. By his words of that morning nobody has to pay to play, an ad is a choice the player makes at death, and what was planned up to then is free and included. "
            "At about 3:58 PM MT that day he said that the pages where packs are bought are planned now, so that they are built and ready, and that they are not in the showcase (LR516; `game-plan/PACKS.md`). "
            "His words are whole in `PLAN.md`; everything else in the store plan and in the plan of the pack pages is a PROPOSAL of Project Planner.")
R_DEC2 = ("- On Dec 2, 2026, at 2:36 AM MT, Brandon asked whether the build had started, said that Project Planner has been planning for a long time, and said that planning is to be finished and not rushed on his account. He hopes the build can start tomorrow; that is a hope and not a limit of his. "
          "No kit is written and no build chat is started until he says so (his words of Nov 27, 2026). His words are whole in `PLAN.md`.")
add('R08', 'P2C-174 (f); LR513; LR516', F,
    "Brandon's words of Nov 30, 2026 are whole in `PLAN.md`, and what was decided for him that day waits for his look (`PLAN.md`, under Open, for Brandon).\n",
    "Brandon's words of Nov 30, Dec 1 and Dec 2, 2026 are whole in `PLAN.md`, and what was decided for him on those days waits for his look (`PLAN.md`, under Open, for Brandon).\n" + R_STORES + "\n" + R_DEC2 + "\n",
    "The Round 7 line names Dec 1, and one new line says that the stores are stage 2, on his words.")
add('R09', 'LR478 to LR515', F,
    "and the compose tool with the lists of every screen and state (`compose/`, `compose/list/`). The work goes on |",
    "and the compose tool with the composed screens, the lists of every screen and state, the one list of stand-ins and the one list of known items for the build chat (`compose/`, `compose/list/`, `compose/STAND-INS.md`, `compose/KNOWN-ITEMS.md`). The work goes on |",
    "Folders: what `research/round7/compose/` holds now.")

F = 'PLAN.md'
add('P24', 'P2C-174 (a); Project Planner\'s mail of 3:50 PM MT, Dec 1, 2026, point 2', F,
    "hard to see.\n\n## Brandon's words of about 4:07 PM MT, Nov 27, 2026\n",
    "hard to see.\n\n" + SEC1209 + "## Brandon's words of about 4:07 PM MT, Nov 27, 2026\n",
    "A new section before the first of his sections: his message of about 12:09 PM MT, Nov 27, 2026, whole, one line, one pair of marks, said about another project's reference rounds. No reading goes with it.")

add('P25', 'Project Planner\'s third task, point 3; his words of about 6:13 PM MT, Nov 27, 2026', F,
    "Needed before the build kit is written:\n\n- The quality clock: 12, 24 or 36 hours.\n",
    "Needed before the build kit is written:\n\n" + KIT_GO + "\n- The quality clock: 12, 24 or 36 hours.\n",
    "Needed before the build kit is written: a new first line, his go on the kit, which points to the section of his words of Nov 27 that hold the kit and the build chat.")

# --- checks of this script's own ---------------------------------------------
bad = 0
for e in E:
    t = (ROOT / e['file']).read_text(encoding='utf-8')
    c = t.count(e['old'])
    if c != 1:
        print('MISS %s: old stands %d times' % (e['id'], c)); bad += 1
    if e['old'] in e['new']:
        print('MISS %s: old survives in new' % e['id']); bad += 1
    for ch in ('\u2014', '\u2013'):
        if ch in e['new']:
            print('MISS %s: long dash' % e['id']); bad += 1
    for w in ('scrape', 'crawl'):
        if w in e['new'].lower() and w not in e['old'].lower():
            print('MISS %s: %s' % (e['id'], w)); bad += 1
if bad:
    sys.exit(1)

(HERE / 'edits.json').write_text(json.dumps(E, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')

# --- EDITS.md ------------------------------------------------------------------
names = {'PLAN.md': 'PLAN.md', 'game-plan/GAME-PLAN-systems.md': 'game-plan/GAME-PLAN-systems.md', 'game-plan/README.md': 'game-plan/README.md', 'README.md': 'README.md'}
LAID = []
out = ['# The plan record, second list: the edits', '',
       'Built by `build_edits.py` beside this file. %d edits. Each old string stands exactly once in the assembled copy.' % len(E), '',
       '| File | Edits |', '|---|---|']
for f in names:
    out.append('| `%s` | %d |' % (f, sum(1 for e in E if e['file'] == f)))
out += ['', 'Markers left for Project Planner (in braces, each in `PLAN.md` and in no other file): `{OPEN-TIME}` (P16); `{EDITS-COUNT}`, `{LAYOUTS-COUNT}`, `{P2C-LAST-TIME}`, `{R4-PICTURES}`, `{R4-MODULES}`, `{R4-TIME}` and `{R4-READ}` (P15, once each); `{KIT-COUNT}` (P19); `{KIT-ANSWER}` (P15 and P22); `{KNOWN-COUNT}` (P15 and P20).', '']
for f in names:
    out += ['## `%s`' % f, '', '| Id | Ruling | What it does | Characters, old to new |', '|---|---|---|---|']
    for e in E:
        if e['file'] == f:
            out.append('| %s | %s | %s | %d to %d |' % (e['id'], e['ruling'], e['note'].replace('|', '/'), len(e['old']), len(e['new'])))
    out.append('')
out += ['## The sections of P15, in order', '']
out += ['- ' + l[3:] for l in NEW_SECTIONS.split('\n') if l.startswith('## ')]
out += ['', '## Read once against the stored text (MEASURED by this script)', '',
        'Each paragraph that `PLAN.md` gives as read once is the stored paragraph less one run of characters. The run taken out:', '']
for k, what, run in ONCE_CHECK:
    out.append('- %s: %s%s' % (k, what, ('. Taken out: `%s`' % run) if run else ''))
out += ['', '## Lines that hold his words after the edits (MEASURED by this script on its copy)', '',
        'The line numbers are those of the four files with these %d edits laid on the copy this script read, and of nothing else. Each line that is new or changed and holds a quotation is listed with the quotations it holds; a quotation never runs over a line.' % len(E), '']
for f in names:
    t0 = (ROOT / f).read_text(encoding='utf-8'); t1 = t0
    for e in E:
        if e['file'] == f:
            assert t1.count(e['old']) == 1; t1 = t1.replace(e['old'], e['new'])
    base_lines = set(t0.split('\n'))
    for n, l in enumerate(t1.split('\n'), 1):
        if l in base_lines: continue
        l2 = re.sub(r'`[^`]*`', '', l)
        qs = re.findall(r'"([^"]+)"', l2)
        if qs:
            LAID.append((f, n, qs))
            out.append('- `%s` line %d: %s' % (f, n, '; '.join('%d characters, beginning `%s`' % (len(q), q[:28].replace('`', '').replace('!', '')) for q in qs)))
(HERE / 'EDITS.md').write_text('\n'.join(out) + '\n', encoding='utf-8')
print('OK: %d edits written' % len(E))
for f, n, qs in LAID:
    print('  laid', f, n, [len(q) for q in qs])
for f in names:
    print(' ', f, sum(1 for e in E if e['file'] == f))
