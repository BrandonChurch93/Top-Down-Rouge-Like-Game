#!/usr/bin/env python3
"""Check of close/rows.md (LR478 to LR486, LR490, LR513 and LR515) and of close/rulings/LR<n>.md. Python 3 standard library only.
Exit 0 only if every check holds. Prints each miss with the row's number.

Usage: python3 rows_check.py [-v]      (the output is kept in rows_check.txt; -v lists what was checked)

A row (ROWS-COMMON): the line starts "| LR" and ends " |"; splitting on the bar gives exactly four cells; the numbers
are the range, complete and in order; the Why cell opens "STATED by Project Planner in" with the ruling's own date and
ends "PROPOSAL of Project Planner."; the Why cell holds a Markdown link, or the sentence "Vampire Survivors and
Survivor.io: UNKNOWN, not looked for.", or names one of the two games; no em dash, no banned word, no path on this
machine; every link's address stands letter for letter in the ruling files; every number with a unit in the Ruling
cell (L, s, px, pt, %, degrees) and every bare decimal stands in the ruling files. Beyond the task's list: every clock
time, every passage in double quotes and every name in backticks of a row stands in the ruling files (or, for a name,
is a repo path or stands in the plan's text file).

A row over 12,000 characters (P2C-132) stands in rows.md as a summary and whole in rulings/LR<n>.md.
The file is checked as the row was: its head, its one sentence, "## Ruling" and "## Why"; joined again it must be, word
for word, the row as build_rows.py builds it from src/, and every check of a row is run on it.
The summary row: four cells; the Ruling cell at most 1,500 characters, ending "Whole in game-plan/rulings/LR<n>.md.";
the Why cell opens as a row's does and ends "PROPOSAL of Project Planner." and then the same pointer; every name in
backticks, every number with a unit, every bare decimal, every row number (LR<n>) and every ruling's name (N<n>,
P2C-<n>, G2R-<n>) of the summary stands in the file; the summary names every numbered part of the file, in the file's
order. A row of 12,000 characters or less must stand whole in rows.md, and rulings/ holds no other file.

LR513 is written from one ruling file, RULING-STORES.md, so one more check is run on it, from the file to the row:
every link address, every passage in double quotes, every name in backticks and every number of the ruling file
stands in the row as built (a name of this machine is held by the repo path the row gives in its place), and the
row names S1 to S24. The corrections P2C-142 are a second source and are held in the same way (their own file, and
the same words where the ruling file repeats them). Where P2C-142 (a) and (f) mend words in place, the mended words
must stand in the Ruling, the old ones must not stand in the row, and the Why cell opens as the lead gave it.
The corrections 2 to 5 (P2C-146, P2C-148, P2C-149, P2C-150) are four more sources, held in the same way, but for
the letters that P2C-152 (h) does not list (P2C-146 (j), P2C-148 (d), P2C-149 (e), P2C-150 (c)), which are not in the
row. Besides: every letter that is laid in is named in the row, and stands under the point where STORES_AT puts it;
where two rulings speak of one thing the later stands before the earlier (the host, the time of the lead's sentence);
S4 no longer gives 150 as the measured cap; by P2C-152 (b) no plan file stands under a short name, by (c) the one
wording `not on offer` stands in S6 and S23 and the two old wordings are gone, by (e) P2C-146 (a) follows P2C-142 (h)
under S21, by (f) P2C-146 (b) and P2C-149 (a) stand under S24, by (h) the head says that the file is the later and
the summary row names the four corrections. And sentence by sentence: every sentence of the ruling file stands in the row letter for letter,
but for the ones listed in stores_reworded.txt (the file's head, "I" and "my", and clauses that were parted when a
ground went to the Why cell); a sentence of that list that does stand in the row is a miss too, so the list is exact.

LR515 is written from P2C-141.md (the window rule) with its errata P2C-151.md laid in. Both are held as LR513's
sources are, with window_reworded.txt as the list, and besides: the Ruling holds (a) to (l), once each and in order;
a sentence the ruling holds more than once (a label before a colon) stands in the row as often; the Point is the
ruling's title with LR302, LR311 and LR513 and no other row; the Why cell opens with the ruling's name, date, time
and file; every link stands in the window rule researcher's FINDINGS.md under the same name; back from the row,
every number of the row stands in the ruling or its errata (the row adds none); the numbers and words that P2C-151
withdrew do not stand in the row, the moved ones do, and P2C-151 (a) to (d) are each named.

P2C-154 (the lead's answers to the nine points on LR515) is a third source of LR515, its letters (b) to (g), held as
the others are; (a) and (h) are not laid in and are named once each, in the Why. Besides: the Point names LR302, LR311,
LR513, LR125 and LR241 in that order and no other row; each letter is named and stands at its place ((b) in the head of
the Why with the note in the lead's words, (c) under (i) of the Why, (d) in (j) of the Ruling, (e) in (e) of the Ruling
and of the Why, (f) under (g) of the Why, (g) in (f) of the Ruling and of the Why); the two places of P2C-151 (c) are
mended as P2C-154 (e) writes them and the old wordings are gone; the mock maker's sentence of P2C-154 (f) stands in
double quotes, letter for letter as in lay_in/mock_maker_mail_p2c154f.txt (its mail of 1:06 PM MT as this writer received
it); (g)'s three words on the iPhone SE 3 still stand in the Ruling; the summary row names P2C-154. Back from the row,
every number of the row stands in P2C-141, P2C-151, P2C-154 or that mail.
"""
import os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build_rows

VERBOSE = '-v' in sys.argv[1:]
ROWS = os.path.join(HERE, 'rows.md')
RDIR = os.path.join(HERE, 'rulings')
LEAD = '/home/user/workspace/dk_decisions/round7/lead/'
G2 = LEAD + 'g2/RULINGS-G2.md'            # G2R-3 to G2R-11, and the later rulings that changed them
NS = LEAD + 'integrate2/NEW-SMALL-RULINGS.md'
C1 = LEAD + 'g2/part2/PART2-CORRECTIONS-1.md'
C2 = LEAD + 'g2/part2/PART2-CORRECTIONS-2.md'
TEXT = '/tmp/plan_stage1/v0/game-plan/GAME-PLAN-text.md'   # the plan's text file, for the words of a key only
ST = LEAD + 'integrate3/RULING-STORES.md'  # S1 to S24, the one source of LR513
SW = LEAD + 'integrate3/BRANDON-STORES-WORDS.md'
P142 = LEAD + 'integrate3/rulings_out/P2C-142.md'  # the corrections to S1 to S24, the second source of LR513
P141 = LEAD + 'integrate3/rulings_out/P2C-141.md'  # the window rule, the one source of LR515
P151 = LEAD + 'integrate3/rulings_out/P2C-151.md'  # the errata of the window rule, the second source of LR515
WF = '/home/user/workspace/dk_decisions/round7/window_rule_researcher/FINDINGS.md'  # where the links of LR515 come from
P146 = LEAD + 'integrate3/rulings_out/P2C-146.md'  # the stores, corrections 2
P148 = LEAD + 'integrate3/rulings_out/P2C-148.md'  # corrections 3
P149 = LEAD + 'integrate3/rulings_out/P2C-149.md'  # corrections 4
P150 = LEAD + 'integrate3/rulings_out/P2C-150.md'  # corrections 5
P157 = LEAD + 'integrate3/rulings_out/P2C-157.md'  # corrections 6, laid in at the ninth build (the lead's mail of 1:22 PM MT)
P158 = LEAD + 'integrate3/rulings_out/P2C-158.md'  # corrections 7, laid in with P2C-157 (the lead's mail of 1:34 PM MT)
CHECK_FILE = '/home/user/workspace/dk_decisions/round7/store_plan_checker/CHECK.md'  # the checker's file; only its line B14 is a source
P152 = LEAD + 'integrate3/rulings_out/P2C-152.md'  # the lead's answers on the row LR513; not a source of sentences
P154 = LEAD + 'integrate3/rulings_out/P2C-154.md'  # the lead's answers to the nine points on LR515, the third source of LR515
MAIL154 = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lay_in', 'mock_maker_mail_p2c154f.txt')  # the mock maker's mail for P2C-154 (f)
# the tenth build (the lead's mail of 3:07 PM MT, ROWS-LATE-TASK.md): what was ruled after the rows closed, to P2C-171
P161 = LEAD + 'integrate3/rulings_out/P2C-161.md'  # three completions of the window rule, whole in LR515
P170 = LEAD + 'integrate3/rulings_out/P2C-170.md'  # the compose tool, whole in LR515
P171 = LEAD + 'integrate3/rulings_out/P2C-171.md'  # the lead's answers on LR513, whole in LR513
P167 = LEAD + 'integrate3/rulings_out/P2C-167.md'  # the text asks, LR512's; one sentence in LR478
# the eleventh build (the lead's mail of 3:37 PM MT, lay_in/lead_mail_1537.txt): the rulings of the afternoon
P172 = LEAD + 'integrate3/rulings_out/P2C-172.md'  # a light's reach, whole in LR515
P177 = LEAD + 'integrate3/rulings_out/P2C-177.md'  # the lead's answers on the tenth build: (a) to (f) in LR515, (g) in LR513
P175 = LEAD + 'integrate3/rulings_out/P2C-175.md'  # the Upgrades' three icons, LR505's and LR491's; one sentence in LR515
P174 = LEAD + 'integrate3/rulings_out/P2C-174.md'  # the quotation rule; (a) and (e) in one sentence of LR513
P176 = LEAD + 'integrate3/rulings_out/P2C-176.md'  # its completions; (b) and (e) in two sentences of LR513
MAIL1537 = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'lay_in', 'lead_mail_1537.txt')  # the lead's mail of 3:37 PM MT
HIS_STORES = LEAD + 'integrate3/BRANDON-STORES-WORDS.md'  # Brandon's words on the stores, the lead's file
RULING_FILES = [G2, NS, C1, C2, ST, SW, P142, P141, P151, P146, P148, P149, P150, P152, P154, MAIL154, P157, P158, P161, P170, P171, P167,
                P172, P177, P175, P174, P176, MAIL1537]
# lines of other files that the lead told the row to write out: (file, the words that open the line)
EXTRA_LINES = [(CHECK_FILE, 'B14. ')]
# the corrections 2 to 5: the file, the letters the row takes (P2C-152 (h)), the letter it does not take
# P2C-148 (d) is taken since the lead's mail of 1:22 PM MT; P2C-157 came with that mail
ST_LATER = ((P146, 'P2C-146', 'abcdefghi', 'j'), (P148, 'P2C-148', 'abcd', ''), (P149, 'P2C-149', 'abcd', 'e'), (P150, 'P2C-150', 'ab', 'c'),
            (P157, 'P2C-157', 'abcdefg', 'hi'), (P158, 'P2C-158', 'bcdefghi', 'aj'),
            # the tenth build: P2C-171, whole; by its (c) the eighth letter of P2C-157 is out of the Ruling and named once in the Why
            (P171, 'P2C-171', 'abcde', ''))
EXPECTED = list(range(478, 487)) + [490, 513, 515]
DATES = {n: 'Nov 30, 2026' for n in EXPECTED}
DATES[513] = 'Dec 1, 2026'
DATES[515] = 'Dec 1, 2026'
# LR515: the short names of P2C-141 and what the row gives in their place; the opening of its Why cell; its points
WIN_PLACES = {'reports/window_rule_researcher/FINDINGS.md': '`research/round7/reports/window_rule_researcher/FINDINGS.md`',
              'reports/window_mock_maker/TABLE.md': '`research/round7/reports/window_mock_maker/TABLE.md`',
              'reports/window_mock_maker/ERRATUM_P2C-141.md': '`research/round7/reports/window_mock_maker/ERRATUM_P2C-141.md`',
              'reports/window_mock_maker/touch_p2c141.py --check': '`research/round7/reports/window_mock_maker/touch_p2c141.py --check`',
              'BALANCE-feel.md': '`game-plan/BALANCE-feel.md`',
              'BALANCE.md': '`game-plan/BALANCE.md`'}
WIN_OPENS = ('STATED by Project Planner in the window rule, P2C-141, Dec 1, 2026, 12:35 PM MT '
             '(`research/round7/lead/integrate3/rulings_out/P2C-141.md`, points (a) to (l);')
WIN_LETTERS = 'abcdefghijkl'
# P2C-151: numbers of P2C-141 that it withdrew (and the clock time and the count of (f)'s first sentence, which it replaced);
# none of them stands in the row. 0.836 was withdrawn in (g) only; it stands in (f)'s new sentence as a scale that was tried.
# Since P2C-154, 0.821 and 20 stand in the row again in other sentences ((g): from 0.75 to 0.821; (d): insets of 32 and 20 pt),
# so they are held as words: 'from 0.821 up' and '12:20' may not stand.
WIN_GONE = ('44.5', '50.8', '865', '46.0')
WIN_GONE_WORDS = ('0.836 upright', '0.836, not', 'grown evenly alone', 'its caps keep their size', 'or `span` (', 'not 44.5', 'not 50.8',
                  'from 0.821 up', '12:20')
# P2C-154: what it mended away, what must stand, and where each letter stands (R the Ruling, W the Why; the paragraph's letter)
WIN_154_ONCE_OK = "P2C-141 (e)'s `its caps keep their size` meant the second half"   # the one place where the old words are named
WIN_154_GONE = ('eleven values, not ten', 'times the scale and its run lengthens', "The ruling gives Android's line no label",
                "rests on the mock maker's third run", '44.1')
WIN_154_AT = (('W', 'head', 'By P2C-154 (b), of the rows the Point names: P2C-141\'s head governs:'),
              ('W', 'i', 'By P2C-154 (c), of Android\'s line: The label is STATED:'),
              ('R', 'j', 'By P2C-154 (d), of the 400 by 820 pt: The figure is the mock maker\'s, MEASURED in its erratum:'),
              ('R', 'j', 'It stands in `research/round7/reports/window_mock_maker/ERRATUM_P2C-141.md`, the line on (j).'),
              ('R', 'e', 'in full but for two places that P2C-154 (e) mends'),
              ('R', 'e', 'The field `pin` of (e) has eleven values: the nine anchors, `span_top` and `span_bottom`.'),
              ('R', 'e', 'its height and its caps are times the scale, its caps are not stretched, and its run lengthens; its top'),
              ('R', 'e', 'By P2C-154 (e): A span\'s caps scale with s like every other part,'),
              ('W', 'e', '(e) By P2C-154 (e), of a span\'s caps: One meaning, two wordings.'),
              ('W', 'g', 'By P2C-154 (f), of (g)\'s three words on the iPhone SE 3 and iPhone 8, `hit sides still 44`,'),
              ('W', 'g', 'No side is under 44 pt in it, so the three words stand.'),
              ('R', 'f', 'By P2C-154 (g), of a list\'s window: a list\'s window is not a stop for the hit rectangle of a row that is whole in view.'),
              ('W', 'f', 'By P2C-154 (g), of the mock maker\'s file: `TOUCH.md` carries a stricter reading'))
# the tenth build: P2C-161 and P2C-170, each a source of its own, every letter laid in. A later ruling is one more entry of
# WIN_LATER, its openings in WIN_LATE_AT, and what it changed where it stood in WIN_LATE_GONE.
LR478_167 = "Read with LR512, by P2C-167 (c), which is that row's: the text list carries no break marks,"
WIN_LATER = ((P161, 'P2C-161', 'abcdefgh'), (P170, 'P2C-170', 'abcdefg'),
             # the eleventh build: P2C-172 whole; P2C-177 (a) to (f), its (g) being LR513's and its (h) on a word of P2C-167
             (P172, 'P2C-172', 'abcdef'), (P177, 'P2C-177', 'abcdef'))
WIN_LATE_DROP = {'P2C-177': 'gh'}
# sources of single sentences of LR515: P2C-175 (one sentence at P2C-170 (a)) and the lead's mail of 3:37 PM MT (the four figures)
WIN_ALSO = (P175, MAIL1537)
LR515_175 = ("This amends P2C-147 (i). The sentence that stood before that one, on the Upgrades' two rows, fell by P2C-175 (c), of 3:32 PM MT, "
             "which amends P2C-147 (i) and P2C-170 (a): the Upgrades' three single purchases wear the landed pieces, `REVIVE` `icon.single.winged_heart`, "
             "`EXTRA REROLL` `icon.single.card_pair` and `CHEST REDRAW` `icon.single.chest`, so the three stand-ins end (the lettered disc on `REVIVE`, "
             "and `icon.reroll.light` on the two rows), and the ask for `icon.stat.revive`, `icon.stat.reroll` and `icon.stat.redraw` is withdrawn (P2C-175 (d)). "
             "By P2C-177 (d): ")
LR515_MAIL = ("By the lead's mail of 3:37 PM MT: The four figures of the whole window (39.9, 65.7, 48.2, 60.5) are MEASURED by the lead at 3:37 PM MT "
              "by running the mock maker's own script (`research/round7/reports/window_mock_maker/bestfit_p2c141.py`): 39.938, 65.673, 48.170, 60.491.")
WIN_LATE_PLACES = {'close/READING.md': '`research/round7/reports/store_layout_writer/close/READING.md`',
                   '/tmp/lead_view/lv/tool_icons_light.jpg': "in a picture of the lead's own that is no file of the repo",
                   # the eleventh build: the short names of P2C-177
                   'TABLE.md': '`research/round7/reports/window_mock_maker/TABLE.md` line 269',
                   'window_mock_maker/TABLE.md': '`research/round7/reports/window_mock_maker/TABLE.md` line 269',
                   'BF.tsv': '`research/round7/reports/window_mock_maker/BF.tsv` lines 49, 55, 64 and 77',
                   'rulings/LR515.md': '`game-plan/rulings/LR515.md` lines 13 and 49',
                   'rulings/LR513.md': '`game-plan/rulings/LR513.md` line 153'}
# old sentences and the lead's first person, none of which may stand: P2C-141 (e)'s sentence before P2C-161 (a); the 72.9% before
# P2C-170 (c); the last sentence of P2C-161 (b), which P2C-170 (d) changed
WIN_LATE_GONE = ('outside its design box but that ground.', 'over 72.9% at s 0.832', 'is for those two only', 'until I say',
                 'MEASURED by me:', 'MEASURED by me on', 'My arithmetic', 'My ask', 'comes to me', 'opened by me', 'what I opened', 'my own arithmetic',
                 # the eleventh build. What P2C-172 amends, as it stood: the 7 pt for every light, the two sentences on the mark;
                 # the tenth build's words on them; the sentence of P2C-170 (a) that P2C-175 ended; the 72.9% and the 44.3% as they stood
                 # before P2C-177 (b); the summary's words that left it; the lead's first person
                 "a part's light within 7 pt", '`w.ring_reach`, 7 pt, at most', 'a light within 7 pt.', 'is for ground alone', 'reaches 7 pt or less',
                 'which P2C-170 (d) changes', 'which is the later: `bleed`', 'gives the mark to ground alone', 'is not laid in: P2C-170 (d)',
                 'stays a STAND-IN until', '72.9% of the window less its insets (P2C-170 (c)) at', '44.3% of the window, best fit',
                 "the lead's answers P2C-154 (b) to (g) and P2C-161", 'MEASURED by me in', 'MEASURED by me at', 'what I saw', 'my arithmetic on')
WIN_LATE_AT = (("R", "e", "but that ground and, by P2C-161 (a) and (b) with their number as P2C-172 (b) amends it, a part's light within its own reach: 7 pt for a focus ring, 10 pt for the gold glow."),
               ('R', 'e', 'By P2C-170 (g), of that stop: `pin_missing_stops` stays false until the lead says;'),
               ('R', 'e', "By P2C-161 (a), its number as P2C-172 (b) amends it: A part's light. Every part that is read or pressed lies whole inside the design box."),
               ('R', 'e', 'may reach outside the box by its own reach and no further: a focus ring by `w.ring_reach`, 7 pt, the gold glow by 10 pt. P2C-83 stands.'),
               ('R', 'e', 'By P2C-161 (b), its number and its last sentence, on the mark, as P2C-172 (b) and (d) amend them: What may stand outside the box, said once.'),
               ('R', 'e', 'and a light within its own reach. Every other part outside the box is a fault and moves in. The mark `bleed` is for those two as P2C-172 (d) reads them: ground, and the one box of a light.'),
               ('R', 'e', 'By P2C-170 (d), its sentence on the mark and its number as P2C-172 (d) and (b) amend them: `bleed` and lights. The mark `bleed` is for ground and, by P2C-172 (d), for the one box of a light.'),
               ('R', 'e', "A part's light that reaches its own reach or less outside its box (7 pt a focus ring, 10 pt the gold glow) needs no mark (P2C-161 (a)); the tool counts it as the part's."),
               ('R', 'e', 'By P2C-172 (b), which amends that number: The glow governs.'),
               ('R', 'e', 'By P2C-172 (d), which settles the mark: The mark. The window of a sideways row'),
               ('R', 'e', 'By P2C-177 (a): `bleed`. P2C-172 (d) settles'),
               ('R', 'e', 'By P2C-161 (c): The page frame is ground'),
               ('R', 'e', "By P2C-170 (b): The window view, the builder's five proposals."),
               ('R', 'e', 'By P2C-170 (e): No key for a marker.'),
               ('R', 'e', "By P2C-161 (d), where (j) is P2C-147 (j), a rule of LR511: A scroll window's last row"),
               ('R', 'd', "750 by 832 pt, the rounded name of the device's own window of 749.71 by 832 pt (P2C-177 (c)), s_ipad 0.732"),
               ('R', 'l', "By P2C-161 (f), where (b) is P2C-161 (b): The tool's list of 2:09 PM MT"),
               ('R', 'l', 'By P2C-170 (f), which is the later on the loose files and names all five: Loose files.'),
               ('R', 'l', 'By P2C-161 (g): The same list, words that cross:'),
               ('R', 'l', "By P2C-161 (h), where the letters are that ruling's own: Who."),
               ('R', 'l', "By P2C-172 (e), where the letters are that ruling's own: Who. The library builds nothing"),
               ('R', 'l', 'By P2C-172 (f): `pin` is an element key'),
               ('R', 'l', 'By P2C-170 (a), of three icons of the compose tool: `icon.hold.light`'),
               ('R', 'l', LR515_175 + 'P2C-170 (a) stands at the end of (l)'),
               ('W', 'd', 'over 44.3% of the window less its insets, best fit the iPad page over 72.9% of the same at s 0.832 (the base by P2C-170 (c) and P2C-177 (b));'),
               ('W', 'd', "By P2C-170 (c): The builder's find on the percentages."),
               ('W', 'd', 'By P2C-177 (b): The base of every share.'),
               ('W', 'd', LR515_MAIL),
               ('W', 'd', 'By P2C-177 (c): 48.7% stands.'),
               ('W', 'e', "By P2C-161 (a). Why: Back's focus ring"),
               ('W', 'e', 'By P2C-161 (e), which gives the reasons of P2C-161 (d), laid at (e) of the rule: Why (d).'),
               ('W', 'e', 'By P2C-172 (a): The find.'),
               ('W', 'e', 'By P2C-172 (c): Why. P2C-128 (c) rests'),
               ('W', 'head', 'Three completions of the window rule, P2C-161, 2:12 PM MT, Dec 1, 2026'),
               ('W', 'head', "The lead's ruling on the compose tool, P2C-170, 3:00 PM MT, Dec 1, 2026"),
               ('W', 'head', "A light's reach, P2C-172, 3:11 PM MT, Dec 1, 2026"),
               ('W', 'head', "The lead's answers on this row as it stood at its tenth build, P2C-177, 3:37 PM MT, Dec 1, 2026"),
               ('W', 'head', 'By P2C-177 (e), of the note that the closing list carries on old row LR432 for P2C-161 (d): The note on old row LR432'),
               ('W', 'head', 'By P2C-177 (f), of the summary row: The summary of LR515 holds P2C-172 too'))
# the order in which the later ruling follows the earlier one it changes
WIN_LATE_ORDER = (('By P2C-161 (a), its number', 'By P2C-161 (b), its number and its last sentence', 'By P2C-170 (d), its sentence on the mark',
                   'By P2C-172 (b), which amends that number:', 'By P2C-172 (d), which settles the mark:', 'By P2C-177 (a):', 'By P2C-161 (c):'),
                  ('By P2C-161 (f), where (b) is P2C-161 (b):', 'By P2C-170 (f), which is the later on the loose files'),
                  # P2C-170 (a) stays the last ruling of (l) (P2C-177 (d)), with the one sentence for P2C-175 and P2C-177 (d) after it
                  ("By P2C-161 (h), where the letters are that ruling's own:", "By P2C-172 (e), where the letters are that ruling's own:", 'By P2C-172 (f):',
                   'By P2C-170 (a), of three icons of the compose tool:', "The sentence that stood before that one, on the Upgrades' two rows,", 'By P2C-177 (d):'))
WIN_154_PLACES = {'reports/run_rows_writer/close/READING.md': '`research/round7/reports/run_rows_writer/close/READING.md`',
                  'reports/window_mock_maker/TOUCH.md': '`research/round7/reports/window_mock_maker/TOUCH.md`'}
# the heads of its letters name the points of this writer's list by number; those numbers are no numbers of the rule
WIN_154_HEADS = ('(point 1)', '(point 2)', '(point 3)', '(points 4 and 5)', '(point 6)', '(point 9)')
WIN_POINT_ROWS = ['LR302', 'LR311', 'LR513', 'LR125', 'LR241']
WIN_MOVED = ('(0.835 upright, by P2C-151 (a), 0.871 sideways: text 10.0 pt, hit sides still 44)',
             'the upright phone\'s column over 44.3% of the window', 'two thirds window 50.7% against 63.7%',
             'or, by P2C-151 (c), `span_top` or `span_bottom` (')
WIN_POINT = ('The window rule: which of the four layouts a real window gets, how the interface scales, what a touch thing\'s '
             'hit rectangle is, and what a change of the window does in a run')
# names of this machine in RULING-STORES.md, and what the row gives in their place
ST_PLACES = {'/tmp/plan_stage1/v0/game-plan/': "the lines are of the plan with the integrators' edits, the copy the endgame's edit lists are written against",
             'dk_decisions/round7/<name>/FINDINGS.md': 'each in its folder under `research/round7/reports/`',
             'lead/integrate3/BRANDON-STORES-WORDS.md': '`research/round7/lead/integrate3/BRANDON-STORES-WORDS.md`',
             'store_route_researcher/FINDINGS.md': '`research/round7/reports/store_route_researcher/FINDINGS.md`',
             'store_fit_reader/FINDINGS.md': '`research/round7/reports/store_fit_reader/FINDINGS.md`',
             'lead/integrate3/RULING-STORES.md': '`research/round7/lead/integrate3/RULING-STORES.md`',
             'run_rows_writer/close/READING.md': '`research/round7/reports/run_rows_writer/close/READING.md`',
             'apple_store_researcher/FINDINGS.md': '`research/round7/reports/apple_store_researcher/FINDINGS.md`',
             'ads_and_purchases_researcher/FINDINGS.md': '`research/round7/reports/ads_and_purchases_researcher/FINDINGS.md`',
             'google_play_researcher/FINDINGS.md': '`research/round7/reports/google_play_researcher/FINDINGS.md`'}
# P2C-142 (a) and (f): the words that were mended in place, and the opening of the Why cell
ST_OPENS = ('STATED by Project Planner in the ruling on the stores, Dec 1, 2026, started 11:35 AM MT '
            '(`research/round7/lead/integrate3/RULING-STORES.md`), on Brandon\'s words of Dec 1, 2026 and on six research files of that morning.')
ST_MENDED_AWAY = ('which put a store release outside the plan, change', 'told Brandon at about 10:29 AM')
ST_MENDED_TO = ('the two lines, which leave open whether a store release belongs to this project, are settled by his words; the store release is stage 2 of this plan.',
                'told Brandon between about 10:25 and 10:29 AM MT ("The first store release adds the optional ad"')
# P2C-142 (a): where S23 names lines it names each file by its own path; these stand in game-plan/
# P2C-152 (b): every plan file is named by its path in the repo, so the three that the fifth build left short are here too
ST_PLAN_FILES = ('SPINE.md', 'README.md', 'GAME-PLAN-systems.md', 'SCREENS-menus.md', 'SCREENS-run.md', 'GAME-PLAN-text.md', 'GAME-PLAN-settings.md',
                 'BALANCE.md', 'GAME-PLAN-catalogue.md', 'GAME-PLAN-exact-rules.md', 'STORES.md')
for _f in ST_PLAN_FILES:
    ST_PLACES[_f] = '`game-plan/%s`' % _f
# short names in the heads of the corrections 2 to 5
ST_PLACES['reports/store_plan_checker/CHECK.md'] = '`research/round7/reports/store_plan_checker/CHECK.md`'
ST_PLACES['CHECK2.md'] = '`research/round7/reports/store_plan_checker/CHECK2.md`'
ST_PLACES_LATER = dict(ST_PLACES)
ST_PLACES_LATER['READING.md'] = '`research/round7/reports/store_plan_writer/READING.md`'   # in P2C-146 the writer is the store plan writer
ST_PLACES_LATER['reports/google_play_researcher/LOOKUP-6.md'] = '`research/round7/reports/google_play_researcher/LOOKUP-6.md`'
ST_PLACES_LATER['reports/apple_store_researcher/LOOKUP-6.md'] = '`research/round7/reports/apple_store_researcher/LOOKUP-6.md`'
ST_PLACES_LATER['close/READING.md'] = '`research/round7/reports/run_rows_writer/close/READING.md`'   # in P2C-171 the writer is the run rows writer
ST_PLACES_LATER['store_plan_writer/STORES.md'] = '`research/round7/reports/store_plan_writer/STORES.md`'
ST_PLACES_LATER['store_plan_writer/edits.json'] = '`research/round7/reports/store_plan_writer/edits.json`'
ST_PLACES_LATER['FINDINGS.md'] = '`research/round7/reports/google_play_researcher/FINDINGS.md`'   # in P2C-157 (g) the researcher is the Google Play researcher
# under which point each letter (or part of a letter) stands: the words that open it in the Ruling, and the point's number
STORES_AT = (
    ('Changed by P2C-146 (d), which orders anew', 2), ('Added by P2C-146 (e). Where the signed builds are made', 2),
    ('Added to P2C-146 (d) and (e) by P2C-148 (c). Two things', 2), ('Added to P2C-146 (d) by P2C-149 (c). The Mac before', 2),
    ('Corrected by P2C-150 (a), which is what stands', 4), ('Added by P2C-146 (g), the differences. C5:', 5),
    ('(one answer, one wording: mended by P2C-152 (c)).', 6),
    ('by P2C-148 (b), which is what stands. The time of', 7), ('What it corrected, in P2C-146 (g): C6:', 7),
    ('Added by P2C-146 (a). All seven faults A1 to A7 are taken with the checker\'s cures. A3 changes', 7),
    ('Added by P2C-146 (f). B5, B6, B7, B8, B11, B12, B13, B14 are taken. B11:', 7), ('B12:', 7),
    ('Added by P2C-146 (h). C11 is taken', 8), ('Added by P2C-146 (f). B7:', 12), ('Added by P2C-146 (g). C7 and C8 are carried.', 12),
    ('Added by P2C-146 (f). B5:', 14), ('B6:', 14), ('B14:', 14), ('Added by P2C-146 (i). The small things D1 to D9', 15),
    ('Added by P2C-146 (g). C2:', 18), ('Added by P2C-150 (b). Section 12 gains', 18),
    ('Changed by P2C-146 (a), which changes P2C-142 (h) above and S21', 21), ('A1 changes', 21), ('A7:', 21),
    ('Added by P2C-146 (f). B13:', 21), ('Added by P2C-149 (b). Google Play\'s pictures.', 21),
    ('By P2C-149 (d): The pages\' host, after P2C-148 (a).', 22), ('What P2C-149 (d) changed, P2C-148 (a): Where the pages live.', 22),
    ('P2C-146 (f): B8:', 22),
    ('By P2C-152 (a), `PLAN.md` lines 90 to 101 stands as the span', 23), ('By P2C-152 (d), the notes on LR5 and LR61', 23),
    ('Added by P2C-146 (g). C10:', 23), ('Added by P2C-146 (h). What the writer added beyond the ruling. C12:', 23), ('C13:', 23), ('C14:', 23),
    ('(the wording as mended by P2C-152 (c)).', 23),
    ('By P2C-146 (b): A2, the third way', 24), ('By P2C-149 (a): The third way and his address.', 24), ('Added by P2C-146 (c). A4 and A5.', 24),
    # the ninth build: P2C-148 (d), P2C-157 (a) to (h) but (d), the two lines of B14, and what P2C-157 changed where it stood
    ("Added by P2C-148 (d), by the lead's mail of 1:22 PM MT. Taken as the writer reports them:", 2),
    ('Corrected by P2C-157 (a), which corrects P2C-149 (c) above. Erratum of P2C-149 (c): the test build is signed.', 2),
    ('Added by P2C-157 (b). How it reaches his phone: by adb from a computer.', 2),
    ('each signed with a key made for the measurement alone (the words on the test build are as corrected by P2C-157 (a), which stands below)', 2),
    ('from a signed test build made on a cloud machine and put on his Android phone by adb', 2),
    ('The two lines, as the checker\'s file gives them under B14: Apple asks for "an Apple Account with two-factor authentication turned on" to enrol', 14),
    ('Apple on the D-U-N-S number: "Expediting your D-U-N-S Number creation process will not shorten this waiting period.", which stands against paying D&B for speed', 14),
    ('iPad 2752 by 2064 px, sideways: Apple\'s page as the lead read it, by P2C-157 (e)', 21),
    ('(what followed here, on a sideways set for phones, is withdrawn by P2C-157 (c), which stands below).', 21),
    ('Corrected by P2C-157 (c), which corrects P2C-149 (b) above. Which way up.', 21), ('Its reasons, P2C-157 (d), stand in the Why cell under S21.', 21),
    ('Added by P2C-157 (e), which corrects the iPad\'s size in S21 above. The iPad\'s size.', 21),
    ('Added by P2C-157 (f), its sentence on the inner display as mended by P2C-158 (h). The folding phone\'s pictures, from April 2027.', 21),
    ('Added to them by P2C-157 (g), as amended by P2C-158. An ad alone.', 24),
    # P2C-158 (b) to (e) and (g) to (i), and what they changed where it stood
    ('(The sentence that stood here, on a letter to Google before 1.1, is amended by P2C-158, which stands below in its place.)', 24),
    ('By P2C-158 (b): Whether the kind can be changed later is UNKNOWN for an account made today.', 24), ('By P2C-158 (c): What the plan does.', 24),
    ('By P2C-158 (d): The letter.', 24), ('By P2C-158 (e): The ad waits for the answer.', 24),
    ('By P2C-158 (g): The question to Brandon on the account\'s kind now carries four sentences:', 24),
    ('on the account\'s type the words are as corrected by P2C-158 (b), which stands below', 24),
    ('(What stood here on the inner display is mended by P2C-158 (h), which stands below:', 21),
    ('Mended by P2C-158 (h), which stands for the sentence of P2C-157 (f) on the inner display. The folding phone, P2C-157 (f)\'s letter.', 21),
    ('Added by P2C-158 (i). A label.', 21),
    # the tenth build, P2C-171 (d) and (b)
    ('ST-025 as mended under P2C-157 (i), on `PLAN.md` line 95 (P2C-171 (d), which stands below),', 2),
    ('By P2C-171 (d), on the ST-025 that P2C-148 (d) names above. Its point 3. MEASURED by the lead in', 2),
    ('(Which three they are, and the fourth beside them, P2C-171 (b) says; it stands below.)', 24),
    ('By P2C-171 (b), which says which sentences the question carries. Its point 1,', 24),
    ('The row says the four where it gives the question.', 24),
)
# the ninth build: what stands in the Why cell, once each (the sentences of P2C-157 that give a page with its link, and the links of B14)
STORES_WHY_AT = ('S2, by P2C-157 (a). ', 'S2, by P2C-157 (b). On adb. ', 'S14, B14 of P2C-146 (f). ', 'S21, by P2C-157 (d), which gives the reasons of P2C-157 (c). Why (c). ',
                 'S21, by P2C-157 (e). ',
                 'S21, by P2C-171 (c), which says why the Ruling cell carries nothing of the eighth letter of the corrections 6. Its point 2. P2C-157 (h) speaks of a note',
                 'S24, by P2C-157 (g). STATED by Google as the researcher read it:',
                 'the words on ads are as softened by P2C-157 (g), which stands under S24.',
                 'S24, by P2C-158 (b). The sentence "This selection determines', 'S24, by P2C-158 (f), where the same page is',
                 'whether that holds for an account made today is UNKNOWN (as corrected by P2C-158 (b), which stands under S24)')
# what must stand in this order in the Ruling: the later ruling before the earlier one it changed (P2C-152 (h)), and P2C-152 (e)
STORES_ORDER = (
    ('By P2C-149 (d): The pages\' host', 'What P2C-149 (d) changed, P2C-148 (a):', 'P2C-146 (f): B8:'),
    ('by P2C-148 (b), which is what stands.', 'What it corrected, in P2C-146 (g): C6:'),
    ('Added by P2C-142 (h). The iPhone\'s store pictures', 'Changed by P2C-146 (a), which changes P2C-142 (h) above and S21'),
    ('(24) S24. ', 'Added by P2C-142 (d).', 'By P2C-146 (b):', 'By P2C-149 (a):', 'Added to them by P2C-157 (g)', 'By P2C-158 (b):', 'By P2C-158 (c):', 'By P2C-158 (d):', 'By P2C-158 (e):', 'By P2C-158 (g):', 'By P2C-171 (b),'),
    ('Added by P2C-146 (e).', 'Added to P2C-146 (d) and (e) by P2C-148 (c).', 'Added by P2C-148 (d)', 'By P2C-171 (d),', 'Added to P2C-146 (d) by P2C-149 (c).', 'Corrected by P2C-157 (a)', 'Added by P2C-157 (b).'),
    ('Added by P2C-149 (b).', 'Corrected by P2C-157 (c)', 'Added by P2C-157 (e)', 'Added by P2C-158 (i).', 'Added by P2C-157 (f)', 'Mended by P2C-158 (h)'),
)
ST_C6 = 'C6: section 10 says that the ad in 1.1 changes what the lead told Brandon at about 10:29 AM MT ("The first store release adds the optional ad").'
ST_GONE_LATER = ('the phone crowd cap of 150', 'does nothing or answers no', 'answering no.', 'answering no ',
                 # the ninth build: what P2C-157 corrects is changed where it stood, and the Point's words on LR5 and LR61
                 'unsigned test build', 'that such a build was made there', 'whether sideways pictures have a like line', 'one sideways capture plan',
                 'iPad 2064 by 2752 or 2048', 'earns from ads makes him a trader', 'LR5 and LR61 take notes (S23)', 'LR5 and LR61 take notes;',
                 # P2C-158: the two sentences of P2C-157 that the row no longer carries, and the words on the account's type
                 'Before 1.1 the store chat asks', 'The inner display is a window of the iPad family', "the account's type never changes",
                 "the account's type cannot be changed later (",
                 # the tenth build, P2C-171: the paragraph of P2C-157 (h) and its sentence, the old counts of the letters,
                 # ST-025 without its mend, the lead's first person (2048 by 2732 px stands twice: in P2C-171 (a), as gone from S21, and in P2C-157 (e), as Survivor.io's picture)
                 'Added by P2C-157 (h).', 'falls with the sideways phone set', 'P2C-157 (a) to (h)', '(c), (h), (e) and (f)',
                 'its letters (a) to (h)', 'ST-025 on `PLAN.md` line 95', 'MEASURED by me in')
# the tenth build, P2C-171. The exact words of that ruling in which a letter the row does not take, or words that an earlier ruling
# mended away, may stand: each stands as often as given here and nowhere else.
ST_171_OK = (('P2C-158 (a) ended it.', 1), ('ST-025 as mended under P2C-157 (i)', 2),
             ('its note says the words "unsigned test builds" of its first version are gone', 1),
             ('the second upright size of the iPad (2048 by 2732 px) is gone from S21', 1))
ST_171_HEAD = ('P2C-171 (a) and P2C-171 (e) here; P2C-171 (b) under S24; P2C-171 (d) under S2; P2C-171 (c) in the Why cell under S21',
               'In P2C-171 the writer is the run rows writer', 'By P2C-171 (a): The changes the writer made where no ruling named the place stay, all of them:',
               'By P2C-171 (e): Its point 4. Its reading is right:', 'P2C-157 (a) to (g), of 1:22 PM MT', '(c), (e) and (f) under S21;')
# the eleventh build (the lead's mail of 3:37 PM MT): P2C-177 (g), Brandon's words under S10 as two passages, each exact;
# P2C-174 (a) and (e) and P2C-176 (b) and (e) in two sentences of the Why cell under S24; the head of the Ruling and the summary name them
ST_HIS_TWO = '(HIS: "the choice to potentially use an item to continue the run" and "or you could watch an ad")'
ST_HIS_WHOLE = ("You get the choice to potentially use an item to continue the run if that's planned and I know Survivor io has that "
                "or you could watch an ad, there's no reason to turn that off.")
# a passage in double quotes of a ruling file that a later ruling mended, and how the row gives it
QUOTES_MENDED = {'the choice to potentially use an item to continue the run ... or you could watch an ad': ST_HIS_TWO}
ST_11_GONE = ('continue the run ... or', '... or you could watch an ad')
ST_11_HEAD = ("Of the rulings of the afternoon three touch this row, each in a sentence or two (the lead's mail of 3:37 PM MT, Dec 1, 2026): by P2C-177 (g), "
              "Brandon's words under S10 on the two ways stand as two passages, each exact, where one passage with words left out stood; "
              "P2C-174 (a) and (e) and P2C-176 (b) and (e), on how `game-plan/STORES.md` gives another's words, stand in the Why cell under S24.")
ST_11_WHY = ('S10, by P2C-177 (g), of 3:37 PM MT, Dec 1, 2026 (`research/round7/lead/integrate3/rulings_out/P2C-177.md`), where line 153 is',
             'the first ends at `continue the run`, the second begins at `or you could watch an ad`.',
             'S24, by P2C-174 (a) and (e), of 3:25 PM MT, and P2C-176 (b), of 3:36 PM MT, Dec 1, 2026 '
             '(`research/round7/lead/integrate3/rulings_out/P2C-174.md` and `research/round7/lead/integrate3/rulings_out/P2C-176.md`), '
             "on how `game-plan/STORES.md` gives another's words: in that file, as in every file of the plan, "
             "quotation marks hold Brandon's own words and nothing else, and a page's own words stand in code marks with the source named beside them, "
             'in a code span of two backticks on each side where the words hold a code mark.',
             "By P2C-176 (e), two of Google's sentences on the transfer page linked above were cut in that file and are given whole there,",
             '(STATED, read by the lead on the page at 3:35 PM MT); the refund is for an original account that is closed, not for every transfer.')
# words of the two rulings that the two sentences rest on, and Google's two sentences, which stand in code marks as P2C-176 (e) gives them
ST_11_SRC = ((P174, "quotation marks hold Brandon's own words and nothing else"), (P174, "a page's own words stand in code marks"),
             (P174, 'with its source named beside it'), (P176, 'a code span of two backticks on each side'),
             (P176, 'the refund is for an original account that is closed'), (P176, 'read by me on the page at 3:35 PM MT'))
ST_11_GOOGLE = ('`After the transfer is complete, if you want to close your original account, support can refund the registration fee for the original account.`',
                '`After approval, support reviews and responds to transfer requests within two business days.`')
# strings in quotation marks near which the row names Brandon and which are not his words: each read by this writer, with what it is.
# The assembler's quote pass (P2C-174 (c)) lists the same seven and turns them to code marks. Any other such string is a miss.
NOT_HIS_READ = {
    ('rulings/LR490.md', 'when one is attached'): "words of LR403 (a); the words before it say that he can cut the addition",
    ('rulings/LR513.md', 'The first store release adds the optional ad'): "the lead's sentence, what Brandon was told (it stands twice)",
    ('rulings/LR513.md', "Which direction is the game's primary one is not ruled"): 'a sentence of game-plan/STORES.md',
    ('rulings/LR513.md', 'For the pack brainstorm'): 'the name of a list in game-plan/STORES.md; his words stand before it',
    ('rulings/LR513.md', 'Showcase wording; not shown in the store build (`game-plan/STORES.md` section 16).'): "the words of a note in the text file (TX-049)",
    ('rulings/LR513.md', 'Whether the store release belongs to this project or to a later one is open.'): 'PLAN.md line 101; his words follow it',
    ('rulings/LR513.md', 'Survivor.io shows ad and paid choices together'): "a line of the ads researcher's file; his words follow it",
}
ST_LATER_HEAD = '`game-plan/STORES.md` is the plan\'s text for stage 2; where this row and that file differ in a detail, the file is the later (P2C-152 (h)).'
SHORT_PLAN = re.compile(r'`((?:BALANCE|GAME-PLAN|SCREENS|SPINE|README|STORES|LEAD-RULINGS)[^`/ ]*\.md)`')

TOKEN_RE = re.compile(r'(?<![\w.])\d[\d,]*(?:\.\d+)?(?!\w)')

END = 'PROPOSAL of Project Planner.'
UNKNOWN = 'Vampire Survivors and Survivor.io: UNKNOWN, not looked for.'
GAMES = ('Vampire Survivors', 'Survivor.io')
BANNED = re.compile(r'scrap(e|es|ed|er|ing)\b|crawl', re.I)
EM_DASH = '\u2014'
PATH_OK = ('research/', 'game-plan/', 'references/')

_cache = {}
def text_of(path):
    if path not in _cache:
        _cache[path] = open(path, encoding='utf-8').read() if os.path.exists(path) else ''
    return _cache[path]

NUM = r'\d+(?:,\d{3})*(?:\.\d+)?'
UNIT_RE = re.compile(r'(?<![\w.,])(' + NUM + r')(\s?)(L/s|L|s|px|pt|%|degrees)(?![A-Za-z0-9])')
LIST_RE = re.compile(r'(?<![\w.,])((?:' + NUM + r'(?:, | and | to | or |, and ))+)' + NUM + r'\s?(L/s|L|s|px|pt|%|degrees)(?![A-Za-z0-9])')
DEC_RE = re.compile(r'(?<![\w.,])(\d+\.\d+)(?![\w]|\.\d)')
NAME_RE = re.compile(r'\b(LR\d+|N\d+|P2C-\d+|G2R-\d+)\b')

def sentences_of(src):
    """The sentences of a ruling file: bold marks, list marks and heading marks taken off; cut after . : ; ? !"""
    out = []
    for line in src.replace('**', '').split('\n'):
        line = re.sub(r'^(- |\d+\. |#+ )', '', line.strip())
        line = re.sub(r'^\([a-z]\) ', '', line)   # the letter of a correction
        for s in re.split(r'(?<=[.:;?!])\s+', line):
            if len(s.strip()) >= 4:
                out.append(s.strip())
    return out

def stands(num, text):
    return re.search(r'(?<![\d.,])' + re.escape(num) + r'(?!\d|[.,]\d)', text) is not None

def stands_with_unit(num, unit, text):
    if unit == '%':
        pat = r'(?<![\d.,])' + re.escape(num) + r'\s?%'
    else:
        pat = r'(?<![\d.,])' + re.escape(num) + r'\s?' + re.escape(unit) + r'(?![A-Za-z0-9])'
    return re.search(pat, text) is not None

class Run:
    def __init__(self):
        self.misses = []
        self.c = dict(links=0, units=0, nounit=0, listed=0, dec=0, times=0, quotes=0, ticks=0, tick_path=0,
                      tick_text=0, s_names=0, s_ticks=0, s_nums=0, s_parts=0, w_links=0, w_quotes=0, w_ticks=0, w_nums=0, w_sent=0, w_listed=0)
        for p in RULING_FILES:
            if not text_of(p):
                self.miss('file', 'a ruling file is missing: %s' % p)
        self.text = '\n'.join(text_of(p) for p in RULING_FILES)
        for path, opens in EXTRA_LINES:
            got = [l for l in text_of(path).split('\n') if l.startswith(opens)]
            if len(got) != 1:
                self.miss('file', '%d lines open with "%s" in %s, not one' % (len(got), opens, path))
            self.text += '\n' + '\n'.join(got)
        # bold marks are no words: P2C-157 (b) quotes a page with two of them inside the quote
        self.flat = re.sub(r'\s+', ' ', self.text.replace('**', ''))
        self.key_text = text_of(TEXT)

    def miss(self, row, what):
        self.misses.append('MISS %s: %s' % (row, what))

    # ---- what holds for every line of rows.md and for a file joined again
    def common(self, tag, line):
        if EM_DASH in line:
            self.miss(tag, 'an em dash')
        b = BANNED.search(line)
        if b:
            self.miss(tag, 'a banned word: %r' % b.group(0))
        if '/home/' in line or '/tmp/' in line or '/root' in line or 'dk_decisions' in line or 'dk_compose' in line:
            self.miss(tag, 'a path or a name of this machine')

    def cells_sane(self, tag, point, ruling, why):
        for name, cl in (('Point', point), ('Ruling', ruling), ('Why', why)):
            if not cl:
                self.miss(tag, 'the %s cell is empty' % name)
            if '|' in cl:
                self.miss(tag, 'a bar in the %s cell' % name)
            if cl.count('`') % 2:
                self.miss(tag, 'the %s cell has an odd number of backticks' % name)
            if cl.count('"') % 2:
                self.miss(tag, 'the %s cell has an odd number of double quotes' % name)
            if '  ' in cl:
                self.miss(tag, 'the %s cell has a double space' % name)

    def why_opening(self, tag, n, why):
        if not why.startswith('STATED by Project Planner in '):
            self.miss(tag, 'the Why cell does not open with "STATED by Project Planner in"')
        head = why[:260]
        if DATES[n] not in head or not re.search(r'\d{1,2}:\d\d [AP]M MT', head) or '`research/round7/lead/' not in head:
            self.miss(tag, 'the opening of the Why cell lacks the ruling\'s date, its time or its file')

    def times(self, tag, line):
        for mm in re.finditer(r'(?<![\d:])(\d{1,2}:\d\d)(?= (?:to \d{1,2}:\d\d )?[AP]M)|(?<=\d to )(\d{1,2}:\d\d)(?= [AP]M)', line):
            t = mm.group(1) or mm.group(2)
            self.c['times'] += 1
            if not re.search(r'(?<![\d:])' + re.escape(t) + r'(?!\d)', self.text):
                self.miss(tag, 'the time %s is not in the ruling files' % t)

    # ---- every check of a row, on its four cells
    def row(self, tag, n, point, ruling, why):
        c, text, flat = self.c, self.text, self.flat
        line = build_rows.line_of(['LR%d' % n, point, ruling, why])
        self.common(tag, line)
        self.cells_sane(tag, point, ruling, why)
        if not why.endswith(END):
            self.miss(tag, 'the Why cell does not end with "%s"' % END)
        if why.count(END) != 1:
            self.miss(tag, 'the closing words stand %d times in the Why cell' % why.count(END))
        self.why_opening(tag, n, why)
        links = re.findall(r'\[([^\]]+)\]\((https?://[^)\s]+)\)', line)
        if not (re.search(r'\]\(https?://', why) or UNKNOWN in why or any(g in why for g in GAMES)):
            self.miss(tag, 'the Why cell holds no link, not the UNKNOWN sentence, and neither game')
        # "not looked for": the exact sentence, or the ruling file's own line on the two games, letter for letter
        for mm in re.finditer(r'not looked for', line):
            start = line.rfind('Vampire Survivors', 0, mm.start())
            span = line[start:mm.end() + 1] if start != -1 else ''
            if span == UNKNOWN:
                continue
            longer = line[start:mm.end() + 25] if start != -1 else ''
            if not longer or longer not in flat:
                self.miss(tag, 'a "not looked for" line that is neither the exact sentence nor the ruling file\'s own: %r' % longer)
        # links: the address letter for letter in the ruling files; a name as words; no bare address
        ltext = text_of(WF) if n == 515 else text
        for words, url in links:
            c['links'] += 1
            if n == 515 and '[%s](%s)' % (words, url) not in ltext:
                self.miss(tag, 'the link does not stand in the researcher\'s file under that name: [%s]' % words)
            k = ltext.find(url)
            ok = False
            while k != -1:
                nxt = ltext[k + len(url):k + len(url) + 1]
                if nxt == '' or nxt in ' \n)>"\'`,;' or (nxt == '.' and ltext[k + len(url) + 1:k + len(url) + 2] in ('', ' ', '\n')):
                    ok = True
                    break
                k = ltext.find(url, k + 1)
            if not ok:
                self.miss(tag, 'the link address does not stand letter for letter in the ruling files: %s' % url)
            if words.strip().lower() in ('source', 'link', 'here') or words.startswith('http'):
                self.miss(tag, 'a link without a name as its words: [%s]' % words)
        stripped = re.sub(r'\]\(https?://[^)\s]+\)', ']', line)
        if re.search(r'https?://', stripped):
            self.miss(tag, 'a bare address outside a Markdown link')
        # every number with a unit in the Ruling cell, and every bare decimal, stands in the ruling files
        done = set()
        for mm in UNIT_RE.finditer(ruling):
            num, unit = mm.group(1), mm.group(3)
            c['units'] += 1
            done.add(mm.start(1))
            if VERBOSE:
                print('  %s: %s %s' % (tag, num, unit))
            if stands_with_unit(num, unit, text):
                continue
            if stands(num, text):
                c['nounit'] += 1
                if VERBOSE:
                    print('    (stands in the files without the unit beside it)')
                continue
            self.miss(tag, 'the number %s %s of the Ruling cell is not in the ruling files' % (num, unit))
        for mm in LIST_RE.finditer(ruling):
            for nm in re.finditer(NUM, mm.group(1)):
                c['listed'] += 1
                done.add(mm.start(1) + nm.start())
                if VERBOSE:
                    print('  %s: %s (in a list or range ending in %s)' % (tag, nm.group(0), mm.group(2)))
                if not stands(nm.group(0), text):
                    self.miss(tag, 'the number %s (of a list or range in %s) of the Ruling cell is not in the ruling files' % (nm.group(0), mm.group(2)))
        for mm in DEC_RE.finditer(ruling):
            if mm.start(1) in done:
                continue
            c['dec'] += 1
            if VERBOSE:
                print('  %s: %s (bare decimal)' % (tag, mm.group(1)))
            if not stands(mm.group(1), text):
                self.miss(tag, 'the bare decimal %s of the Ruling cell is not in the ruling files' % mm.group(1))
        self.times(tag, line)
        # every passage in double quotes stands in the ruling files, letter for letter
        for q in re.findall(r'"([^"]+)"', line):
            c['quotes'] += 1
            if q not in flat and q.rstrip('.,;') not in flat:
                self.miss(tag, 'a passage in double quotes is not in the ruling files: "%s"' % q[:70])
        # every name in backticks stands in the ruling files, is a repo path, or is the words of a key in the text file
        for tk in re.findall(r'`([^`]+)`', line):
            c['ticks'] += 1
            if tk in flat:
                continue
            if tk.startswith(PATH_OK):
                c['tick_path'] += 1
                continue
            if tk in self.key_text:
                c['tick_text'] += 1
                continue
            self.miss(tag, 'a name in backticks is not in the ruling files: `%s`' % tk[:70])

    # ---- from the ruling file to the row: nothing of the ruling file is missing in the row as built
    def carried(self, tag, path, cells, places, heads, listfile, gone=(), counted=False, drop=''):
        """drop: letters of the ruling file that the row does not take; their lines are left out of the source."""
        whole_src = '\n'.join(l for l in text_of(path).split('\n') if not any(l.startswith('- (%s) ' % x) for x in drop))
        src = re.sub(r'\s+', ' ', whole_src.replace('**', ''))
        row = ' '.join(cells)
        for url in re.findall(r'\]\((https?://[^)\s]+)\)', src):
            self.c['w_links'] += 1
            if '(' + url + ')' not in row:
                self.miss(tag, 'a link of the ruling file is not in the row: %s' % url)
        if src.count('"') % 2:
            self.miss(tag, 'the ruling file has an odd number of double quotes; its passages cannot be paired')
        for q in re.findall(r'"([^"]+)"', src):
            self.c['w_quotes'] += 1
            if q in QUOTES_MENDED:
                if QUOTES_MENDED[q] not in row or '"' + q + '"' in row:
                    self.miss(tag, 'a passage that a later ruling mended does not stand as mended: %s' % QUOTES_MENDED[q][:70])
            elif '"' + q + '"' not in row:
                self.miss(tag, 'a passage in double quotes of the ruling file is not in the row: "%s"' % q[:70])
        for tk in sorted(set(re.findall(r'`([^`]+)`', src))):
            self.c['w_ticks'] += 1
            if tk in places:
                if places[tk] not in row:
                    self.miss(tag, 'the row does not give, for `%s` of the ruling file: %s' % (tk, places[tk]))
            elif '`' + tk + '`' not in row:
                self.miss(tag, 'a name in backticks of the ruling file is not in the row: `%s`' % tk[:70])
        bare = re.sub(r'https?://[^)\s]+', '', src)
        for tk in places:
            bare = bare.replace(tk, '')
        have = set(x.rstrip(',') for x in TOKEN_RE.findall(re.sub(r'https?://[^)\s]+', '', row)))
        for x in sorted(set(x.rstrip(',') for x in TOKEN_RE.findall(bare))):
            self.c['w_nums'] += 1
            if x in gone:
                if x in have:
                    self.miss(tag, 'the number %s, which a later ruling withdrew, stands in the row' % x)
            elif x not in have:
                self.miss(tag, 'the number %s of the ruling file is not in the row' % x)
        listed = [l for l in open(os.path.join(HERE, listfile), encoding='utf-8').read().split('\n') if l]
        for s in sentences_of(whole_src):
            self.c['w_sent'] += 1
            if s in row:
                if s in listed:
                    self.miss(tag, '%s lists a sentence that stands in the row: %s' % (listfile, s[:70]))
            elif s not in listed:
                self.miss(tag, 'a sentence of the ruling file is not in the row, and not listed as reworded: %s' % s[:90])
            else:
                self.c['w_listed'] += 1
        # a sentence that the ruling file holds more than once (a label before a colon) stands in the row as often
        seen = {}
        for s in sentences_of(whole_src):
            seen[s] = seen.get(s, 0) + 1
        for s, k in sorted(seen.items()):
            if counted and k > 1 and s not in listed and 0 < row.count(s) < k:
                self.miss(tag, 'a sentence stands %d times in the ruling file and %d times in the row: %s' % (k, row.count(s), s[:70]))
        at = 0
        for h in heads:
            k = cells[2].find(h, at)
            if k == -1:
                self.miss(tag, 'the Ruling does not hold "%s", or not in the ruling\'s order' % h)
            else:
                at = k + len(h)

    # ---- the file of a long row: its form, and its cells joined again
    def read_file(self, tag, name, point):
        path = os.path.join(RDIR, name + '.md')
        if not os.path.exists(path):
            self.miss(tag, 'no file rulings/%s.md' % name)
            return None
        raw = open(path, encoding='utf-8').read()
        lines = raw.split('\n')
        if lines[0] != '# %s. %s' % (name, point):
            self.miss(tag, 'the file\'s first line is not "# %s. <the row\'s Point cell>"' % name)
        body = [l for l in lines[1:] if l.strip()]
        if not body or body[0] != build_rows.sentence(name):
            self.miss(tag, 'the file\'s second paragraph is not the one sentence that says what the file is')
        if lines.count('## Ruling') != 1 or lines.count('## Why') != 1 or lines.index('## Ruling') > lines.index('## Why'):
            self.miss(tag, 'the file does not hold "## Ruling" and then "## Why", once each')
            return None
        for i, l in enumerate(lines, 1):
            if l != l.strip():
                self.miss(tag, 'line %d of the file opens or ends with a space' % i)
            if l.startswith('#') and l not in ('## Ruling', '## Why') and i != 1:
                self.miss(tag, 'line %d of the file is a heading the form does not have' % i)
        a, b = lines.index('## Ruling'), lines.index('## Why')
        r_paras = [l for l in lines[a + 1:b] if l.strip()]
        w_paras = [l for l in lines[b + 1:] if l.strip()]
        # every paragraph stands alone: an empty line before and after each
        for i in range(a + 1, len(lines) - 1):
            if lines[i].strip() and lines[i + 1].strip():
                self.miss(tag, 'lines %d and %d of the file are not parted by an empty line' % (i + 1, i + 2))
        return ' '.join(r_paras), ' '.join(w_paras), r_paras, w_paras

    def summary_row(self, tag, n, point, ruling, why, built):
        name = 'LR%d' % n
        ptr = build_rows.pointer(name)
        line = build_rows.line_of([name, point, ruling, why])
        self.common(tag, line)
        self.cells_sane(tag, point, ruling, why)
        if len(ruling) > build_rows.SUMMARY_MAX:
            self.miss(tag, 'the summary is %d characters, over %d' % (len(ruling), build_rows.SUMMARY_MAX))
        if not ruling.endswith(' ' + ptr) or ruling.count(ptr) != 1:
            self.miss(tag, 'the summary does not end with "%s", once' % ptr)
        if not why.endswith(END + ' ' + ptr) or why.count(ptr) != 1 or why.count(END) != 1:
            self.miss(tag, 'the Why cell of the summary row does not end "%s %s"' % (END, ptr))
        self.why_opening(tag, n, why)
        if not any(g in why for g in GAMES):
            self.miss(tag, 'the Why cell of the summary row does not say where the lines on the two games are')
        if re.search(r'https?://', line):
            self.miss(tag, 'an address in the summary row (the links are the file\'s)')
        self.times(tag, line)
        got = self.read_file(tag, name, point)
        if got is None:
            return
        f_ruling, f_why, r_paras, w_paras = got
        ftag = '%s (file)' % name
        # the file joined again is the row as built from src/, word for word
        if built is None:
            self.miss(ftag, 'build_rows.py builds no such row from src/')
        else:
            if built['whole'][1] != point:
                self.miss(tag, 'the Point cell is not the one build_rows.py builds')
            if built['whole'][2] != f_ruling:
                self.miss(ftag, 'the file\'s Ruling, joined again, is not the Ruling cell as built')
            if built['whole'][3] != f_why:
                self.miss(ftag, 'the file\'s Why, joined again, is not the Why cell as built')
            if len(build_rows.line_of(built['whole'])) <= build_rows.LIMIT:
                self.miss(tag, 'the row as built is not over %d characters and must stand whole in rows.md' % build_rows.LIMIT)
        # the file is checked as the row was
        self.row(ftag, n, point, f_ruling, f_why)
        # the summary against the file
        ftext = point + ' ' + f_ruling + ' ' + f_why
        summ = ruling[:-len(ptr)] + ' ' + why[:-len(ptr)]
        for tk in re.findall(r'`([^`]+)`', summ):
            self.c['s_ticks'] += 1
            if tk not in ftext:
                self.miss(tag, 'a name in backticks of the summary is not in the file: `%s`' % tk[:70])
        for nm in NAME_RE.findall(summ):
            self.c['s_names'] += 1
            if not re.search(r'\b' + re.escape(nm) + r'\b', ftext):
                self.miss(tag, 'the summary names %s, which the file does not' % nm)
        for mm in UNIT_RE.finditer(summ):
            self.c['s_nums'] += 1
            if not stands_with_unit(mm.group(1), mm.group(3), ftext):
                self.miss(tag, 'the number %s %s of the summary is not in the file' % (mm.group(1), mm.group(3)))
        for mm in DEC_RE.finditer(summ):
            self.c['s_nums'] += 1
            if not stands(mm.group(1), ftext):
                self.miss(tag, 'the decimal %s of the summary is not in the file' % mm.group(1))
        # the summary names every numbered part of the file, in the file's order
        parts = []
        lettered = all(re.match(r'\([a-z]\) ', p) for p in r_paras)
        for p in r_paras:
            m = re.match(r'\((\d+)\) ([A-Za-z0-9-]+)\. ', p)
            if m and not lettered:
                parts.append((int(m.group(1)), m.group(2)))
            elif lettered:
                parts.append((ord(p[1]) - 96, p[:3]))
        if [k for k, _ in parts] != list(range(1, len(parts) + 1)) or not parts:
            self.miss(ftag, 'the parts of the file\'s Ruling are not (1) to (%d), each with its short name, or (a) on, a letter to a paragraph' % len(parts))
        at = -1
        for _, nm in parts:
            self.c['s_parts'] += 1
            m = re.search((re.escape(nm) + ' ') if lettered else (r'\b' + re.escape(nm) + r': '), ruling[at + 1:])
            if not m:
                self.miss(tag, 'the summary does not name the part %s, or not in the file\'s order' % nm)
                break
            at += 1 + m.start()

def main():
    R = Run()
    built = {it['name']: it for it in build_rows.build()}
    for it in built.values():
        for b in it['bad']:
            R.miss(it['name'], 'build_rows.py: %s' % b)
    raw = open(ROWS, encoding='utf-8').read()
    if not raw.endswith('\n'):
        R.miss('file', 'no newline at the end of rows.md')
    lines = raw.split('\n')
    if lines and lines[-1] == '':
        lines = lines[:-1]
    seen, files = [], set()
    for i, line in enumerate(lines, 1):
        m = re.match(r'\| LR(\d+) \|', line)
        tag = 'LR' + m.group(1) if m else 'line %d' % i
        if not line.startswith('| LR'):
            R.miss(tag, 'the line does not start with "| LR"')
        if not line.endswith(' |'):
            R.miss(tag, 'the line does not end with " |"')
        parts = line.split('|')
        if len(parts) != 6 or parts[0] != '' or parts[-1] != '':
            R.miss(tag, 'splitting on the bar gives %d cells, not four' % (len(parts) - 2))
            continue
        no, point, ruling, why = [p.strip() for p in parts[1:5]]
        if not re.fullmatch(r'LR\d+', no):
            R.miss(tag, 'the first cell is not LR<n>: %r' % no)
            continue
        n = int(no[2:])
        seen.append(n)
        if n not in EXPECTED:
            R.miss(tag, 'the number is not in this writer\'s range')
            continue
        b = built.get(no)
        if b is None or b['line'] != line:
            R.miss(tag, 'the line of rows.md is not the one build_rows.py builds from src/ (build again)')
        if n == 513 and b is not None:
            ST_HEADS = ['(%d) S%d. ' % (k, k) for k in range(1, 25)]
            R.carried('LR513 (ruling file to row)', ST, b['whole'], ST_PLACES, ST_HEADS, 'stores_reworded.txt')
            W_KEYS = ('w_links', 'w_quotes', 'w_ticks', 'w_nums', 'w_sent', 'w_listed')
            first = tuple(R.c[k] for k in W_KEYS)
            R.carried('LR513 (P2C-142 to row)', P142, b['whole'], ST_PLACES, ST_HEADS, 'stores_reworded.txt')
            R.second = tuple(R.c[k] - f for k, f in zip(W_KEYS, first))
            for k, f in zip(W_KEYS, first):
                R.c[k] = f
            # the corrections 2 to 5, each a source of its own, without the letter the row does not take
            R.later = []
            for path, name, letters, dropped in ST_LATER:
                R.carried('LR513 (%s to row)' % name, path, b['whole'], ST_PLACES_LATER, [], 'stores_reworded.txt', drop=dropped)
                R.later.append((name, letters, tuple(R.c[k] - f for k, f in zip(W_KEYS, first))))
                for k, f in zip(W_KEYS, first):
                    R.c[k] = f
            whole = ' | '.join(b['whole'])
            for cell in (b['whole'][3], why):
                if not cell.startswith(ST_OPENS):
                    R.miss(tag, 'the Why cell does not open as the lead gave it, with P2C-142 (f): %s' % ST_OPENS[:80])
            # P2C-146 (g) C6 gave the one minute again; P2C-148 (b) corrected it, and the row gives C6 as what was corrected
            if whole.count(ST_C6) != 1:
                R.miss(tag, 'the sentence C6 of P2C-146 (g) stands %d times in the row, not once' % whole.count(ST_C6))
            for gone in ST_MENDED_AWAY:
                if gone in whole.replace(ST_C6, ''):
                    R.miss(tag, 'words that P2C-142 mended away stand in the row: %s' % gone)
            # the words of P2C-171 in which a dropped letter or mended-away words are named: as often as given, and taken out of the probe
            probe_513, probe_ruling = whole, b['whole'][2]
            for words, k in ST_171_OK:
                if whole.count(words) != k:
                    R.miss(tag, 'these words of P2C-171 stand %d times in the row, not %d: %s' % (whole.count(words), k, words[:70]))
                probe_513, probe_ruling = probe_513.replace(words, ''), probe_ruling.replace(words, '')
            for words in ST_171_HEAD:
                if words not in b['whole'][2][:max(b['whole'][2].find('(1) S1. '), 0)]:
                    R.miss(tag, 'these words do not stand in the head of the Ruling, before S1: %s' % words[:70])
            for gone in ST_GONE_LATER:
                if gone in probe_513:
                    R.miss(tag, 'words that a later ruling or the lead\'s mail of 1:22 PM MT mended away stand in the row: %s' % gone)
            mm = SHORT_PLAN.search(whole)
            if mm:
                R.miss(tag, 'a plan file under a short name, against P2C-152 (b): `%s`' % mm.group(1))
            ruling_513 = b['whole'][2]
            # every letter the row takes is named in it; the letter it does not take is named once, in the Why, as not in it
            for path, name, letters, dropped in ST_LATER:
                for x in letters:
                    if '%s (%s)' % (name, x) not in ruling_513 and not (name == 'P2C-146' and x == 'g' and '%s (%s)' % (name, x) in whole):
                        R.miss(tag, 'the Ruling does not name %s (%s)' % (name, x))
                for x in dropped:
                    if probe_513.count('%s (%s)' % (name, x)) != 1 or '%s (%s)' % (name, x) in probe_ruling:
                        R.miss(tag, '%s (%s), which the row does not take, is not named once, in the Why cell' % (name, x))
            for x in 'abcdefh':
                if 'P2C-152 (%s)' % x not in ruling_513:
                    R.miss(tag, 'the Ruling does not name P2C-152 (%s)' % x)
            # each letter under its point: the Ruling cut at the heads (1) S1. to (24) S24.
            cuts = [ruling_513.find('(%d) S%d. ' % (k, k)) for k in range(1, 25)] + [len(ruling_513)]
            R.placed = 0
            if -1 not in cuts and cuts == sorted(cuts):
                for words, k in STORES_AT:
                    R.placed += 1
                    block = ruling_513[cuts[k - 1]:cuts[k]]
                    if words not in block:
                        R.miss(tag, 'these words do not stand under S%d: %s' % (k, words[:70]))
                    elif ruling_513.count(words) != 1 and len(words) > 6:
                        R.miss(tag, 'these words stand %d times in the Ruling, not once: %s' % (ruling_513.count(words), words[:70]))
            for chain in STORES_ORDER:
                at = -1
                for words in chain:
                    k = ruling_513.find(words, at + 1)
                    if k == -1:
                        R.miss(tag, 'not in the Ruling, or not in its order (the later ruling first): %s' % words[:70])
                        break
                    at = k
            if ST_LATER_HEAD not in ruling_513[:cuts[0] if cuts[0] != -1 else 0]:
                R.miss(tag, 'the head of the Ruling does not say that `game-plan/STORES.md` is the later (P2C-152 (h))')
            if ruling_513.count('`not on offer`') < 2:
                R.miss(tag, 'the one wording of P2C-152 (c) does not stand in S6 and in S23')
            # the eleventh build: his words under S10 as two passages, each in his message as the lead's file holds it; the old passage gone;
            # the two sentences under S24 in the Why cell; the head of the Ruling names the three rulings
            his_stores = re.sub(r'\s+', ' ', text_of(HIS_STORES))
            if ST_HIS_WHOLE not in his_stores:
                R.miss(tag, 'the lead\'s file of Brandon\'s words does not hold his sentence on the two ways')
            s10 = ruling_513[cuts[9]:cuts[10]] if -1 not in cuts else ''
            if ST_HIS_TWO not in s10 or whole.count(ST_HIS_TWO) != 1:
                R.miss(tag, 'Brandon\'s words on the two ways do not stand once, under S10, as two passages (P2C-177 (g))')
            for q in re.findall(r'"([^"]+)"', ST_HIS_TWO):
                if q not in ST_HIS_WHOLE:
                    R.miss(tag, 'a passage given as Brandon\'s under S10 is not in his sentence: %s' % q)
            for g in ST_11_GONE:
                if g in whole:
                    R.miss(tag, 'the passage with words left out stands in the row: %s' % g)
            if ST_11_HEAD not in ruling_513[:cuts[0] if cuts[0] != -1 else 0] or whole.count(ST_11_HEAD) != 1:
                R.miss(tag, 'the head of the Ruling does not name, once, the three rulings of the afternoon that touch this row')
            for words in ST_11_WHY + ST_11_GOOGLE:
                if b['whole'][3].count(words) != 1 or words in ruling_513:
                    R.miss(tag, 'these words of the eleventh build stand %d times in the Why cell, not once: %s' % (b['whole'][3].count(words), words[:70]))
            for path, words in ST_11_SRC:
                if words not in re.sub(r'\s+', ' ', text_of(path)):
                    R.miss(tag, 'words that a sentence of the eleventh build rests on are not in %s: %s' % (os.path.basename(path), words))
            for words in ST_11_GOOGLE:
                if words not in re.sub(r'\s+', ' ', text_of(P176)):
                    R.miss(tag, 'a sentence of Google\'s is not as P2C-176 (e) gives it: %s' % words[:60])
            for words, cell, what in (('P2C-177 (g)', ruling_513, 'the Ruling'), ('P2C-174 (a) and (e) and P2C-176 (b) and (e)', ruling_513, 'the Ruling'),
                                      ('P2C-177 (g)', b['whole'][3], 'the Why cell'), ('P2C-174 (a) and (e)', b['whole'][3], 'the Why cell'),
                                      ('P2C-176 (b)', b['whole'][3], 'the Why cell'), ('P2C-176 (e)', b['whole'][3], 'the Why cell')):
                if words not in cell:
                    R.miss(tag, '%s does not name %s' % (what, words))
            if 'P2C-177 (g)' not in ruling:
                R.miss(tag, 'the summary row does not name P2C-177 (g)')
            for name in ('P2C-146', 'P2C-148', 'P2C-149', 'P2C-150', 'P2C-157', 'P2C-158', 'P2C-171'):
                if name not in ruling:
                    R.miss(tag, 'the summary row does not name %s (P2C-152 (h))' % name)
            # the ninth build: the Point and the summary row no longer say that LR5 and LR61 take notes of this row
            for cell, what in ((point, 'the Point of the summary row'), (ruling, 'the summary row'), (b['whole'][1], 'the Point of the file')):
                if 'LR5 and LR61 take notes' in cell:
                    R.miss(tag, '%s still says that LR5 and LR61 take notes' % what)
            for cell, what in ((point, 'the Point of the summary row'), (b['whole'][1], 'the Point of the file')):
                if 'ST-023 and ST-024' not in cell or 'P2C-152 (d)' not in cell:
                    R.miss(tag, '%s does not say that the notes on LR5 and LR61 are ST-023 and ST-024 (P2C-152 (d))' % what)
            # the ninth build: the Ruling holds no link; what P2C-157 gives with a link stands in the Why cell, once, under its point
            if re.search(r'\]\(https?://', ruling_513):
                R.miss(tag, 'the Ruling of the file holds a link; the links stand in the Why cell')
            R.why_placed = 0
            for words in STORES_WHY_AT:
                R.why_placed += 1
                if b['whole'][3].count(words) != 1 or words in ruling_513:
                    R.miss(tag, 'these words stand %d times in the Why cell, not once: %s' % (b['whole'][3].count(words), words[:70]))
            if "P2C-148 (d) by the lead's mail of 1:22 PM MT" not in b['whole'][3]:
                R.miss(tag, 'the Why cell does not say by what the row takes P2C-148 (d)')
            for now in ST_MENDED_TO:
                if now not in b['whole'][2]:
                    R.miss(tag, 'the mended words of P2C-142 are not in the Ruling: %s' % now[:80])
        if n == 478:
            # the tenth build: one sentence for P2C-167, LR512's ruling, naming that row; its file named in the Why
            if ruling.count(LR478_167) != 1 or not ruling.endswith('no key in the text file changes for it.'):
                R.miss(tag, 'the Ruling does not close with the one sentence on P2C-167 (c), naming LR512')
            if ruling.count('P2C-167') != 1 or '`research/round7/lead/integrate3/rulings_out/P2C-167.md`' not in why or 'LR512' not in why:
                R.miss(tag, 'P2C-167 is not named once in the Ruling, or the Why does not give its file and its row')
            for words in ("the library's `brk='sentence'`, P2C-64 (d)", 'no key in the text file changes for it.'):
                if words not in ruling or words not in re.sub(r'\s+', ' ', text_of(P167)):
                    R.miss(tag, 'these words of P2C-167 (c) do not stand in the Ruling as in the ruling file: %s' % words)
        if n == 515 and b is not None:
            W_KEYS = ('w_links', 'w_quotes', 'w_ticks', 'w_nums', 'w_sent', 'w_listed')
            first = tuple(R.c[k] for k in W_KEYS)
            R.carried('LR515 (P2C-141 to row)', P141, b['whole'], WIN_PLACES, ['(%s) ' % x for x in WIN_LETTERS], 'window_reworded.txt', WIN_GONE, True)
            R.third = tuple(R.c[k] - f for k, f in zip(W_KEYS, first))
            R.carried('LR515 (P2C-151 to row)', P151, b['whole'], WIN_PLACES, [], 'window_reworded.txt', WIN_GONE, True)
            R.fourth = tuple(R.c[k] - f - t for k, f, t in zip(W_KEYS, first, R.third))
            places_154 = dict(WIN_PLACES)
            places_154.update(WIN_154_PLACES)
            nums_154 = dict(places_154)
            nums_154.update({h: '' for h in WIN_154_HEADS})
            before = tuple(R.c[k] for k in W_KEYS)
            R.carried('LR515 (P2C-154 to row)', P154, b['whole'], nums_154, [], 'window_reworded.txt', WIN_GONE + ('44.1',), True, drop='ah')
            R.fifth = tuple(R.c[k] - f for k, f in zip(W_KEYS, before))
            whole = ' | '.join(b['whole'])
            # P2C-154: each letter named and at its place; the Ruling and the Why cut at their lettered paragraphs
            for x in 'bcdefg':
                if 'P2C-154 (%s)' % x not in whole:
                    R.miss(tag, 'the row does not name P2C-154 (%s)' % x)
            for x in 'ah':
                if whole.count('P2C-154 (%s)' % x) != 1 or 'P2C-154 (%s)' % x in b['whole'][2]:
                    R.miss(tag, 'P2C-154 (%s), which the row does not take, is not named once, in the Why cell' % x)
            fpath = os.path.join(RDIR, 'LR515.md')
            flines = open(fpath, encoding='utf-8').read().split('\n') if os.path.exists(fpath) else []
            paras = {'R': {}, 'W': {'head': ''}}
            if '## Ruling' in flines and '## Why' in flines:
                a_, b_ = flines.index('## Ruling'), flines.index('## Why')
                for side, chunk in (('R', flines[a_ + 1:b_]), ('W', flines[b_ + 1:])):
                    for l in chunk:
                        m2 = re.match(r'\(([a-l])\) ', l)
                        if m2:
                            paras[side][m2.group(1)] = paras[side].get(m2.group(1), '') + ' ' + l
                        elif side == 'W' and l.strip():
                            paras['W']['head'] += ' ' + l
            R.placed_154 = 0
            for side, x, words in WIN_154_AT:
                R.placed_154 += 1
                if words not in paras[side].get(x, ''):
                    R.miss(tag, 'these words do not stand in the %s under %s: %s' % ('Ruling' if side == 'R' else 'Why', x if x == 'head' else '(%s)' % x, words[:80]))
            m154 = re.search(r'`(\(Read with LR515 of Dec 1, 2026: [^`]+\))`', text_of(P154))
            if not m154 or '`' + m154.group(1) + '`' not in paras['W']['head']:
                R.miss(tag, 'the note of P2C-154 (b) for LR125 and LR241 does not stand in the head of the Why, in the lead\'s words')
            mail = text_of(MAIL154)
            if mail.count('MEASURED by me (') != 1 or mail.count('on 2 layouts.') != 1:
                R.miss(tag, 'the mock maker\'s mail for P2C-154 (f) is not as it was')
            else:
                msent = mail[mail.index('MEASURED by me ('):mail.index('on 2 layouts.') + len('on 2 layouts.')]
                if '"' + msent + '"' not in paras['W'].get('g', ''):
                    R.miss(tag, 'the mock maker\'s sentence of P2C-154 (f) does not stand in double quotes, letter for letter, in the Why under (g)')
                if whole.count(msent) != 1:
                    R.miss(tag, 'the mock maker\'s sentence of P2C-154 (f) does not stand once')
            # the tenth build: P2C-161 and P2C-170, every letter named, each opening once and in its paragraph, the old words gone
            places_late = dict(WIN_PLACES)
            places_late.update(WIN_LATE_PLACES)
            R.win_later = []
            for path, name, letters in WIN_LATER:
                before = tuple(R.c[k] for k in W_KEYS)
                R.carried('LR515 (%s to row)' % name, path, b['whole'], places_late, [], 'window_reworded.txt', WIN_GONE, True, drop=WIN_LATE_DROP.get(name, ''))
                R.win_later.append((name, letters, tuple(R.c[k] - f for k, f in zip(W_KEYS, before))))
                for x in letters:
                    if '%s (%s)' % (name, x) not in whole:
                        R.miss(tag, 'the row does not name %s (%s)' % (name, x))
                if name not in ruling or name not in why:
                    R.miss(tag, 'the summary row does not name %s in its Ruling and in its Why' % name)
            R.placed_late = 0
            for side, x, words in WIN_LATE_AT:
                R.placed_late += 1
                if words not in paras[side].get(x, ''):
                    R.miss(tag, 'these words do not stand in the %s under %s: %s' % ('Ruling' if side == 'R' else 'Why', x if x == 'head' else '(%s)' % x, words[:80]))
                elif whole.count(words) != 1:
                    R.miss(tag, 'these words stand %d times in the row, not once: %s' % (whole.count(words), words[:80]))
            for chain in WIN_LATE_ORDER:
                at = -1
                for words in chain:
                    k = b['whole'][2].find(words, at + 1)
                    if k == -1:
                        R.miss(tag, 'not in the Ruling, or not in its order (the earlier ruling, then the later one that changes it): %s' % words[:70])
                        break
                    at = k
            for g in WIN_LATE_GONE:
                if g in whole:
                    R.miss(tag, 'words that a later ruling changed, or the lead\'s first person, stand in the row: %s' % g)
            # the eleventh build: P2C-177 (d), P2C-170 (a) is the last ruling of (l); the sentence for P2C-175 names nothing that ruling does not;
            # the four figures of the lead's mail stand as the mail has them; the letters of P2C-177 that are not this row's
            if not paras['R'].get('l', '').rstrip().endswith('the row says so in one sentence there.'):
                R.miss(tag, '(l) of the Ruling does not end with P2C-177 (d), after P2C-170 (a) and the sentence for P2C-175')
            for tk in re.findall(r'`([^`]+)`', LR515_175):
                if '`%s`' % tk not in text_of(P175):
                    R.miss(tag, 'the sentence for P2C-175 names `%s`, which that ruling does not' % tk)
            mail_1537 = re.sub(r'\s+', ' ', text_of(MAIL1537))
            for words in ('The four figures of the whole window (39.9, 65.7, 48.2, 60.5) are MEASURED by', 'at 3:37 PM MT by running the mock maker\'s own script (',
                          'bestfit_p2c141.py): 39.938, 65.673, 48.170, 60.491.'):
                if words not in mail_1537 or words.replace('bestfit_p2c141.py)', 'bestfit_p2c141.py`)') not in whole:
                    R.miss(tag, 'words of the lead\'s mail of 3:37 PM MT are not in the mail or not in the row: %s' % words[:60])
            for x in WIN_LATE_DROP['P2C-177']:
                if whole.count('P2C-177 (%s)' % x) != 1 or 'P2C-177 (%s)' % x not in paras['W'].get('head', ''):
                    R.miss(tag, 'P2C-177 (%s), which is not this row\'s, is not named once, in the head of the Why' % x)
            probe = whole.replace(WIN_154_ONCE_OK, '')
            if whole.count(WIN_154_ONCE_OK) != 1:
                R.miss(tag, 'the old words on a span\'s caps are not named once, as what P2C-154 (e) explains')
            for g in WIN_154_GONE:
                if g in whole:
                    R.miss(tag, 'words or a number that P2C-154 mended away stand in the row: %s' % g)
            if 'P2C-154' not in ruling or 'P2C-154' not in why:
                R.miss(tag, 'the summary row does not name P2C-154 in its Ruling and in its Why')
            for x in 'abcd':
                if 'P2C-151 (%s)' % x not in whole:
                    R.miss(tag, 'the row does not name P2C-151 (%s) at its place' % x)
            for g in WIN_GONE_WORDS:
                if g in probe:
                    R.miss(tag, 'words that P2C-151 withdrew stand in the row: %s' % g)
            for g in WIN_MOVED:
                if g not in whole:
                    R.miss(tag, 'the words as P2C-151 moved them are not in the row: %s' % g[:70])
            for k, f in zip(W_KEYS, first):
                R.c[k] = f
            for cell in (b['whole'][3], why):
                if not cell.startswith(WIN_OPENS):
                    R.miss(tag, 'the Why cell does not open with the ruling\'s name, date, time and file: %s' % WIN_OPENS[:80])
            if not point.startswith(WIN_POINT + ' (') or NAME_RE.findall(point) != WIN_POINT_ROWS:
                R.miss(tag, 'the Point is not the ruling\'s title with LR302, LR311, LR513 and then LR125 and LR241 (P2C-154 (b)), and no other row')
            # the row adds no number: every number of the row as built stands in the ruling
            src = text_of(P141) + ' ' + text_of(P151) + ' ' + text_of(P154) + ' ' + text_of(MAIL154) + ' ' + ' '.join(text_of(p_) for p_, _, _ in WIN_LATER) + ' ' + ' '.join(text_of(p_) for p_ in WIN_ALSO)
            for tk in list(nums_154) + list(WIN_LATE_PLACES):
                src = src.replace(tk, '')
            BACK_RE = re.compile(r'(?<![\w.,])\d[\d,]*(?:\.\d+)?')   # a number, whatever follows it (600dp is a number too)
            have = set(x.rstrip(',') for x in BACK_RE.findall(src)) - set(WIN_GONE)
            body = re.sub(r'https?://[^)\s]+', '', ' '.join(b['whole']))
            body = re.sub(r'`(research|game-plan)/[^`]+`', '', body)
            R.back = 0
            for x in sorted(set(x.rstrip(',') for x in BACK_RE.findall(body))):
                R.back += 1
                if x not in have:
                    R.miss(tag, 'the row holds the number %s, which the ruling does not' % x)
            # every paragraph of the file's Ruling and every lettered one of its Why opens with a letter of the ruling, in order
            r_let = [m.group(1) for m in re.finditer(r'(?:^| )\(([a-l])\) (?=[A-Z])', b['whole'][2])]
            if ''.join(r_let) != WIN_LETTERS:
                R.miss(tag, 'the points of the Ruling are not (a) to (l), once each and in order: %s' % ''.join(r_let))
        if 'Whole in game-plan/rulings/' in ruling:
            files.add(no + '.md')
            R.summary_row(tag, n, point, ruling, why, b)
        else:
            if len(line) > build_rows.LIMIT:
                R.miss(tag, 'the row is %d characters, over %d, and is not written as a file' % (len(line), build_rows.LIMIT))
            R.row(tag, n, point, ruling, why)
    # the eleventh build, P2C-174 (a): every string in quotation marks, read as the assembler's quote pass reads it (lay_in/his_words.py).
    # A string near which the row names Brandon and which is not found in his words is a miss, unless it is one this writer has read
    # and listed in NOT_HIS_READ; a line with an odd number of marks is a miss; a listed string that is no longer met is a miss.
    R.his = {}
    try:
        sys.path.insert(0, os.path.join(HERE, 'lay_in'))
        import his_words
        met = set()
        for rel, no_, kind, q, before in his_words.read():
            R.his[kind] = R.his.get(kind, 0) + 1
            if kind == 'odd':
                R.miss(rel, 'line %d has an odd number of quotation marks outside code' % no_)
            elif kind == 'named his, not found':
                if (rel, q) in NOT_HIS_READ:
                    met.add((rel, q))
                else:
                    R.miss(rel, 'line %d gives a string as Brandon\'s that is not found in his words: "%s"' % (no_, q[:80]))
        for key in NOT_HIS_READ:
            if key not in met:
                R.miss(key[0], 'a string listed as read and not his is no longer met: "%s"' % key[1][:80])
    except Exception as e:   # the pass or his words could not be read
        R.miss('his words', 'the quote pass or the files of his words could not be read: %s' % e)
    # a list of reworded sentences holds nothing but sentences of its own ruling files
    for listfile, paths in (('stores_reworded.txt', (ST, P142, P146, P148, P149, P150, P157, P158, P171)), ('window_reworded.txt', (P141, P151, P154, P161, P170, P172, P177))):
        sents = set(x for p in paths for x in sentences_of(text_of(p)))
        for l in open(os.path.join(HERE, listfile), encoding='utf-8').read().split('\n'):
            if l and l not in sents:
                R.miss('file', '%s lists a line that is no sentence of its ruling file: %s' % (listfile, l[:70]))
    if seen != EXPECTED:
        missing = [x for x in EXPECTED if x not in seen]
        extra = [x for x in seen if x not in EXPECTED]
        R.miss('file', 'the numbers are not the range, complete and in order (missing %s, extra %s, order %s)'
               % (missing, extra, 'ok' if seen == sorted(seen) else 'wrong'))
    have = set(os.listdir(RDIR)) if os.path.isdir(RDIR) else set()
    if have != files:
        R.miss('file', 'rulings/ holds %s; the summary rows ask for %s' % (sorted(have), sorted(files)))

    c = R.c
    for mline in R.misses:
        print(mline)
    print('rows in rows.md: %d (expected %d: LR478 to LR486, LR490, LR513 and LR515)' % (len(lines), len(EXPECTED)))
    print('rows written whole as files in rulings/: %d (%s); each checked as a row, and against its summary' % (len(files), ', '.join(sorted(files)) or 'none'))
    print('links checked: %d' % c['links'])
    print('numbers with a unit checked in Ruling cells: %d (of these %d stand in the files without the unit beside them)' % (c['units'], c['nounit']))
    print('numbers of a list or range that share one unit, checked in Ruling cells: %d' % c['listed'])
    print('bare decimals checked in Ruling cells: %d' % c['dec'])
    print('clock times checked: %d' % c['times'])
    print('passages in double quotes checked: %d' % c['quotes'])
    print('names in backticks checked: %d (repo paths not in the ruling files as written: %d; words of a key read in the text file: %d)' % (c['ticks'], c['tick_path'], c['tick_text']))
    print('summary rows against their files: %d names in backticks, %d row numbers and rulings\' names, %d numbers, %d numbered parts in order' % (c['s_ticks'], c['s_names'], c['s_nums'], c['s_parts']))
    W = '%d links, %d passages in double quotes, %d names in backticks, %d numbers; %d sentences, of which %d are listed as reworded and the others stand letter for letter'
    print('LR513, from the ruling file (with its Corrections 1) to the row as built: ' + W % (c['w_links'], c['w_quotes'], c['w_ticks'], c['w_nums'], c['w_sent'], c['w_listed']))
    print('LR513, from rulings_out/P2C-142.md to the row as built: ' + W % getattr(R, 'second', (0,) * 6))
    for name, letters, counts in getattr(R, 'later', []):
        print('LR513, from rulings_out/%s.md, (%s) to (%s), to the row as built: ' % (name, letters[0], letters[-1]) + W % counts)
    print('LR513, the corrections 2 to 7 and P2C-171: %d openings of a letter or of a part of one, each under its point; %d orders of a later ruling before the earlier one; %d openings in the Why cell, once each; the Ruling holds no link' % (getattr(R, 'placed', 0), len(STORES_ORDER), getattr(R, 'why_placed', 0)))
    print('LR515, from rulings_out/P2C-141.md to the row as built: ' + W % getattr(R, 'third', (0,) * 6))
    print('LR515, from rulings_out/P2C-151.md (the errata) to the row as built: ' + W % getattr(R, 'fourth', (0,) * 6))
    print('LR515, from rulings_out/P2C-154.md, (b) to (g), to the row as built: ' + W % getattr(R, 'fifth', (0,) * 6))
    print('LR515, P2C-154: %d openings and mended wordings, each in its paragraph of the Ruling or the Why; the mock maker\'s sentence of (f) letter for letter as in its mail' % getattr(R, 'placed_154', 0))
    for name, letters, counts in getattr(R, 'win_later', []):
        print('LR515, from rulings_out/%s.md, (%s) to (%s), to the row as built: ' % (name, letters[0], letters[-1]) + W % counts)
    print('LR515, P2C-161, P2C-170, P2C-172 and P2C-177 (with one sentence for P2C-175 and the lead\'s mail of 3:37 PM MT): %d openings and changed sentences, each once and in its paragraph of the Ruling or the Why; %d orders of an earlier ruling before the later one that changes it; %d old wordings refused' % (getattr(R, 'placed_late', 0), len(WIN_LATE_ORDER), len(WIN_LATE_GONE)))
    print('LR515, from the row as built back to P2C-141.md, P2C-151.md, P2C-154.md, P2C-161.md, P2C-170.md, P2C-172.md, P2C-177.md, P2C-175.md, the mock maker\'s mail and the lead\'s mail of 3:37 PM MT: %d different numbers of the row, each in one of them and none withdrawn; its links, each in the researcher\'s FINDINGS.md under the same name' % getattr(R, 'back', 0))
    print('LR513, the eleventh build: Brandon\'s words under S10 as two passages, each in his sentence as the lead\'s file holds it; %d openings and sentences in the Why cell, once each; Google\'s two sentences as P2C-176 (e) gives them' % (len(ST_11_WHY) + len(ST_11_GOOGLE)))
    h = getattr(R, 'his', {})
    print('his words (P2C-174 (a)), every pair of quotation marks of the rows as the quote pass reads it: %d found in his words, %d of one or two words found (the lead reads those), %d near his name and not found, each of them read and listed as not his (%d listed), %d others' % (h.get('his', 0), h.get('short, found', 0), h.get('named his, not found', 0), len(NOT_HIS_READ), h.get('not his', 0)))
    print('misses: %d' % len(R.misses))
    print('RESULT: %s' % ('PASS' if not R.misses else 'FAIL'))
    return 0 if not R.misses else 1

if __name__ == '__main__':
    sys.exit(main())
