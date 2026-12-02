#!/usr/bin/env python3
"""Checks both forms of LR491 (P2C-132): the row whole in rulings/LR491.md, and its table row in rows.md.
Python 3 standard library only. Exit 0 only if every check holds. Prints each miss with the row's number.

The file is checked as the row was: its cells are read back from the file (list marks and line ends taken off),
must equal the cells built from src/LR491.txt word for word, and then pass every check of the one-line row.
The table row is checked for its form (four cells, 1,500 characters, the pointer) and for its names, numbers,
times, row numbers and part numbers against the file.

The later rulings (ROWS-LATE-TASK.md): build_rows.py lays the steps of src/LR491.steps/ over the row as closed;
P2C-145 and P2C-168 (written whole) and the eight rulings other rows write whole are sources here, each must be
named with its time and its row from the map, and the sentences the steps took out (build_rows.REFUSED) may
stand in neither form. A later ruling: its name in LATE_WHOLE, LATE_LETTERS or LATE_ALSO, and its step file.
P2C-175 and P2C-178 came by the lead's mail of 3:38 PM MT (LATE_MAILED): their heads must name LR491.
P2C-179 (g), P2C-180 (f), P2C-181 and P2C-182 came by his mail of 4:34 PM MT: P2C-181 whole (part (23)), P2C-182 by its
letters at P2C-135 (d), the other two in one sentence each; P2C-180's head does not name LR491, the map does (LATE_BY_MAP).
P2C-181 (a) strikes an hour of P2C-175 (a): STRUCK reads P2C-175 with that hour mended, and only if P2C-181 says so.
P2C-186 came by his mail of 5:12 PM MT for its (g) and (h) alone (LATE_SOME): those two letters are checked as a ruling
laid in by its letters, (g) at the end of (17) and (h) at the end of (18). Its (h) corrects the sentence P2C-182 (d)
gives as LR470's: STRUCK reads P2C-182 with LR470's own words, and only if P2C-186 says so.
P2C-183 (f) and (e) came by his mail of 5:23 PM MT and P2C-188 (e): two sentences, each set behind a line that stands;
SAID_BY holds that P2C-188 (e) names both letters and that the row names no other letter of P2C-183.
The kit load 2, the library's twenty-first stamp and the reference chat's final kit report came by his mails of 5:33 PM MT
(kept in src/mail-in/, not among his files) and 5:44 PM MT (mail/p190/TO-marks_kit_rows_writer.md): load2() holds the report's
figures to root's note at its head and refuses the three figures that note corrects, measures the commit, its minute and the
file's length in the repo, and holds each figure of LOAD_FACTS to the file named beside it. A later load: one more sentence
in place of the line of (15) that begins `Landing 16's commit and load 3's minute and md5`, its figures in LOAD_FACTS, its mail in LOAD2.
P2C-190 came by his mail of 5:58 PM MT (mail/p190/LAID-TO-marks_kit_rows_writer.md) for its (h), (i), (j) and (k) alone
(LATE_SOME; the map gives LR491 as its first row): the four letters are checked as a ruling laid in by its letters, (h) to (j)
at the end of (17) and (k) at the end of (23), with commits, md5s and K numbers counted and held to the ruling's order.
Its (k) changes `It is drawn` of P2C-181 (f): STRUCK reads P2C-181 with the mended words, and only if P2C-190 says so.
p190() refuses the sentences P2C-190 took out whatever the steps say, holds the four commits of landings 2 to 5 to the
ruling's order in every line that carries them all, and lets the place line carry no figure; style() holds a run of clock
times under one AM or PM to the files letter for letter.
By the lead's second mail of 7:21 PM MT (kept in src/mail-in/) all fourteen letters of P2C-190 stand whole in LR491: LATE_SOME
names all fourteen, so each must stand as a line `P2C-190 (x)`, (h) to (j) in (17), (k) in (23), the other ten in part (25),
with every number, name, commit and label of the ruling, and under each letter in the ruling's order.
Kit load 3, release 4 and the library's twenty-second stamp came by his mail of 7:31 PM MT (kept in src/mail-in/): the place line
is gone and refused, and LOAD_FACTS holds each figure of the load to that mail, to his mail to the writers of 7:30 PM MT and to
the library builder's two papers, STAMP-22.md and STAND-INS-22.md. The two mails of 7:21 PM MT are read from the lead's folder.
The HUD writer's line (the lead's mail of 7:49 PM MT, kept in src/mail-in/) is one sentence in (17), held the same way.
P2C-192 and P2C-193 (first rows LR517 and LR511) name LR491 under also: ALSO_POINTS holds the points the lead named for it,
also_points() holds one sentence for each, with the ruling's time and first row, and LOAD_FACTS their figures as the rulings
give them; P2C-192 (f) replaces a figure of P2C-190 (n) (STRUCK). The lead's Mails 22 to 24 to the reference chat (MAILS_22_24)
and what they answer (MAILS_IN) are part (26), each mail's points one line each; Mail 31 answers Mail 24.
also_points() holds, too, every number and every pair of numbers of a line that opens with such a sentence or with a mail's
point to the point or the mail the line is written from, and the sentence that leaves open whether release 6 is a further
load (NOT_RULED) until the lead says. A helper's folder cited without reports/ is a miss in paths(), though a mail writes it so.
P2C-194 (first row LR511, Dec 2, 9:36 AM MT) is the last ruling and names LR491 under also: the lead's mail of Dec 2, 9:40 AM MT
(kept in src/mail-in/, with his mend of 9:56 AM MT) names the items of its (f) and (g) for this row. ALSO_ITEMS holds them:
also_points() holds one sentence for each group of items, once, with the ruling's day and time, its first row and the part
of that row where it stands whole (ALSO_PART, read from that row's own file), lets the row give a sentence to no other
group, holds every item the row names to the ruling, and holds the numbers and the pairs of numbers of each sentence to the
items it names and to the other rulings and mails it names. DAY gives a ruling's day where it is not Dec 1.
The lead's Mails 25 to 31 (MAILS_25_31) and the reference chat's Mails 32 to 45 (MAILS_IN2) are part (27), each point of a
mail of the lead's one line; a mail is read by its sender, since both chats number their mails (a line `- Mail n` is the
lead's, `- Its Mail n` the reference chat's), and a mail in parts is named by its first and last part.
mail31() holds what the row says on the lead's Mail 31: the reference chat's Mail 45 (9:53:11 AM MT, saved under mail/p196/)
answers its points 9 and 11, so the row says so, says UNKNOWN for the other points and does not say `not answered`; a mail of
the reference chat's that stands in the lead's folders and is not among the row's sources is a miss.
kfields() reads the repo for the line on the collator's list: the second K record's commit holds 480 files and no
`K-FIELDS-mail29.md`, and main holds none; if either changes, the row's line is a miss. landings() holds each commit of the
landings after 18 to the repo: it exists, and the row gives its second as the repo dates it.
style() takes two strings of Brandon's in quotation marks: the one behind the order and the one P2C-194 (f) (3) gives; a
string of his that P2C-194 quotes stands in the row in quotation marks or not at all.
The sentence that left open whether release 6 is a further load is gone with P2C-194 (f) (1) and is refused (REFUSED)."""
import csv, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build_rows

R7 = os.path.dirname(os.path.dirname(HERE))     # .../dk_decisions/round7
LEAD = os.path.join(R7, 'lead')
REPO = '/home/user/workspace/tdr_r6'            # read only; one path at a time, by name
WANT = [491]
LONG = 12000                                    # P2C-132 (a)
SUMMARY_MAX = 1500                              # P2C-132 (b)
ORDER = 'kit-redraw/KIT-REDRAW-ORDER.md'
RULINGS = [ORDER, 'kit-redraw/LEAD-ADDITIONS.md', 'kit-redraw/THIRD-LIST.md', 'g2/part2/PART2-CORRECTIONS-2.md',
           'mail/TO-REF-CHAT-2357-kit-redraw-order.md',
           'mail/TO-REF-CHAT-0121-answer-to-mail-1.md', 'mail/TO-REF-CHAT-0138-qf-forms.md',
           'mail/TO-REF-CHAT-0208-kit-redraw-additions.md', 'mail/TO-REF-CHAT-0242-kit-redraw-fourth-list.md',
           'mail/TO-REF-CHAT-0342-name-plate-answers.md', 'mail/TO-REF-CHAT-0456-mail2-answers-a.md',
           'mail/TO-REF-CHAT-0456-mail2-answers-b.md', 'mail/TO-REF-CHAT-0655-f1-f9-answers.md',
           'mail/TO-REF-CHAT-0815-h1-h4-picks-hits-icon.md', 'mail/TO-REF-CHAT-0846-mail6-answers.md',
           'mail/TO-REF-CHAT-0847-mail7-frame-page.md', 'mail/TO-REF-CHAT-0937-mail8-answers.md']
# ROWS-LATE-TASK.md (Dec 1, 3:06 PM MT): the rulings after P2C-139, each whole in rulings_out, and the lead's later mail
LATE_WHOLE = ['P2C-145', 'P2C-168', 'P2C-178', 'P2C-181']                      # the map's first column gives them to LR491
LATE_LETTERS = ['P2C-175', 'P2C-182', 'P2C-186', 'P2C-190']    # P2C-182: first row LR470, a closed row; laid in at P2C-135 (d).  P2C-175: first row another's (LR505); its (e) has LR491 lay it in: by its letters, checked as a whole one
LATE_ALSO = ['P2C-140', 'P2C-147', 'P2C-159', 'P2C-161', 'P2C-162', 'P2C-166', 'P2C-169', 'P2C-170',
             'P2C-179', 'P2C-180',   # one sentence each
             'P2C-183', 'P2C-188',   # P2C-183 in two sentences, its (f) and its (e), as P2C-188 (e) says; P2C-188 named in the first
             'P2C-192', 'P2C-193',   # one sentence for each point the lead named for LR491 (ALSO_POINTS)
             'P2C-194']              # one sentence for each group of items of its (f) and (g) that the lead named (ALSO_ITEMS)
LATE_TASK = 'integrate3/ROWS-LATE-TASK.md'
RULINGS += ['integrate3/rulings_out/%s.md' % k for k in LATE_WHOLE + LATE_LETTERS + LATE_ALSO]
RULINGS += ['mail/TO-REF-CHAT-1459-mail13-14-answers-three-asks.md', 'mail/TO-REF-CHAT-335-ask1-withdrawn-two-corrections.md',
            'mail/TO-REF-CHAT-mail15-answer.md', 'mail/TO-REF-CHAT-mail18-answer-asks-4-5.md']    # 3:53 PM MT and 4:33 PM MT
MAILS_22_24 = ['mail/TO-REF-CHAT-mail22-k-rulings-panel-gold.md', 'mail/TO-REF-CHAT-mail23-seam-step-rule-table-fields.md',
               'mail/TO-REF-CHAT-mail24-k-record-take-c-three-pieces.md']      # 8:00 PM MT, 8:24 PM MT, 11:01 PM MT: part (26)
RULINGS += MAILS_22_24
MAILS_25_31 = ['mail/TO-REF-CHAT-mail25-pill-dark-k21-four-lays.md', 'mail/TO-REF-CHAT-mail26-ten-lays-pushed-c10-c9-ruled.md',
               'mail/TO-REF-CHAT-mail27-second-lays-commit.md', 'mail/TO-REF-CHAT-mail28-second-k-record.md',
               'mail/TO-REF-CHAT-mail29-four-layouts-plaque-row0.md', 'mail/TO-REF-CHAT-mail30-mails38-39-answered-round4-last.md',
               'mail/p196/mail31.body.txt']      # Dec 2, 12:52 AM MT to 7:31 AM MT: part (27)
RULINGS += MAILS_25_31
DAY = {'P2C-194': 'Dec 2'}                # a ruling's day where it is not Dec 1
def day(k):
    return DAY.get(k, 'Dec 1')
ITEMS = r'(?: \(\d+\)(?: (?:to|and) \(\d+\))?)?'      # a group of items of a point: ` (1)`, ` (2) to (6)`, ` (7) and (8)`
PART_OF = r'(?: as its part \(\d+\))?'
# P2C-194: the groups of items of its (f) and (g) that the lead's mail of Dec 2, 9:40 AM MT, names for LR491, each with one sentence
ALSO_ITEMS = {'P2C-194': [('f', '(1)'), ('f', '(2) to (6)'), ('f', '(7) and (8)'), ('f', '(9)'), ('f', '(10) and (11)'),
                          ('f', '(12) to (14)'), ('f', '(15) to (20)'),
                          ('g', '(1)'), ('g', '(2)'), ('g', '(3) to (9)'), ('g', '(18) to (24)')]}
ALSO_PART = {'P2C-194': ('18', 'part8_rows_writer/close/rulings/LR511.md')}      # the part of its first row where it stands whole, and that row's file
# the points of a ruling under also that the lead named for LR491: each has one sentence of its own, with the ruling's time and first row
ALSO_POINTS = {'P2C-192': ['e', 'f', 'k'], 'P2C-193': ['b', 'c', 'u', 'v', 'bf', 'bg', 'bh', 'bj', 'bk']}
WITHDRAWN_NOTES = ['LR511']               # P2C-178 (e): LR511's own writer carries P2C-145; no note of this writer for it
LATE_MAILED = ['P2C-175', 'P2C-178',      # named to this writer by the lead's mail of 3:38 PM MT, not by ROWS-LATE-TASK.md
               'P2C-179', 'P2C-181', 'P2C-182',   # and by his mail of 4:34 PM MT
               'P2C-186',                         # and by his mail of 5:12 PM MT
               'P2C-183', 'P2C-188',              # and by his mail of 5:23 PM MT
               'P2C-190']                         # and by his mail of 5:58 PM MT, for its (h), (i), (j) and (k)
LATE_BY_MAP = ['P2C-180', 'P2C-192', 'P2C-193', 'P2C-194']                 # named by the same mail for its (f); its head names LR502 alone, the map names LR491
# a later ruling that strikes words of a ruling this row carries by its letters: (the words, what stands for them, the striking ruling)
# a fourth entry: the words of the striking ruling that prove it, where it does not repeat the struck words
LR470_SAID = "Move the head's median L* to EN18-4's head median and keep its own shading round that median."
LR470_READS = "The head's median L* is moved to EN18-4's head median and its own shading is kept round that median."
STRUCK = {'P2C-175': ('P2C-147 (i), at 11:37 AM MT', 'P2C-147 (i), at 12:57 PM MT', 'P2C-181'),
          'P2C-182': (LR470_SAID, LR470_READS, 'P2C-186',
                      ["P2C-182 (d) gives LR470's sentence not letter for letter", 'LR470 reads `%s` and LR491 quotes it so' % LR470_READS])}
STRUCK['P2C-190'] = ('63.5/16.5/1', '59.5/15/1', 'P2C-192',      # P2C-192 (f) replaces the figure of P2C-190 (n)
                     ['reads 59.5/15/1', 'which replaces the figure 63.5/16.5/1 in P2C-190 (n)'])
STRUCK['P2C-181'] = ('It is drawn (KIT-LOAD-2)', 'It is loaded as a part and is not drawn on a card', 'P2C-190',
                     ["this changes P2C-181 (f)'s `It is drawn`", '`ribbon.card` is loaded as a part and is not drawn on a card'])
SAID_BY = {'P2C-183': ('P2C-188 (e)', 'fe')}      # P2C-188 (e): of P2C-183 the row carries (f) and (e), each in one sentence, and nothing else
LATE_SOME = {'P2C-186': 'gh', 'P2C-190': 'abcdefghijklmn'}             # a ruling of another row of which this row carries these letters alone, each by its letter
# the mails the lead's mails answer, and the lead's digest of mail 9 (landing 6)
DRAFTS = ['mail/REF-CHAT-0435-mail2a.md', 'mail/REF-CHAT-0435-mail2b.md', 'mail/REF-CHAT-0956-mail9-DIGEST.md',
          'mail/REF-CHAT-1101-mail12.md']   # Mail 12: landings 9 and 10 (P2C-139 (f))
# the mail the lead's 2:59 PM MT mail answers, and what has loaded since the close (the library builder's two files)
DRAFTS += ['mail/in/FROM-REF-CHAT-1454-mail14-jr19-idle-helpers.md', 'mail/in/FROM-REF-CHAT-mail15-as-on-main.txt',
           '../layout_library_builder/SWITCH-STEPS-library.md', '../layout_library_builder/SWITCH-PARTS.tsv']
# what the lead's Mails 22 to 24 answer, as he saved it (Mail 25 cut short; 28 and 30 sent again), and Mail 31, which answers Mail 24
MAILS_IN = ['mail/in/REF-CHAT-mail25-dec1-from-history.txt', 'mail/in/REF-CHAT-mail26-dec1-from-history.txt',
            'mail/in/REF-CHAT-mail27-dec1-from-history.txt', 'mail/in/REF-CHAT-mail28-dec1-resent-1102pm.txt',
            'mail/in/REF-CHAT-mail29-dec1-received-805pm.txt', 'mail/in/REF-CHAT-mail30-dec1-resent-1102pm.txt',
            'mail/in/REF-CHAT-mail31-dec1-received-1149pm.txt']
DRAFTS += MAILS_IN
# what the lead's Mails 25 to 31 answer and what answers them: the reference chat's Mails 32 to 44 under mail/in/, and its Mail 45,
# which answers points 9 and 11 of Mail 31 and which the lead saved under mail/p196/ at 9:57 AM MT, after his mails to this writer
def _parts(n, k, stamp):
    return ['mail/in/REF-CHAT-mail%d-part%d-dec2-received-%s.txt' % (n, i, stamp) for i in range(1, k + 1)] if k else [
        'mail/in/REF-CHAT-mail%d-dec2-received-%s.txt' % (n, stamp)]
MAILS_IN2 = (_parts(32, 2, '1259am') + _parts(33, 2, '100am') + _parts(34, 0, '120am') + _parts(35, 5, '130am') + _parts(36, 0, '211am')
             + _parts(37, 2, '223am') + _parts(38, 5, '240am') + _parts(39, 0, '245am') + _parts(40, 0, '346am') + _parts(41, 0, '401am')
             + _parts(42, 0, '409am') + _parts(43, 0, '435am') + _parts(44, 0, '448am') + ['mail/p196/in_ref_mail45_953am.txt'])
DRAFTS += MAILS_IN2
def mail_no(g):
    return re.search(r'mail(\d+)[-._]', os.path.basename(g)).group(1)
REPORTS = 'research/round7/reports/'              # ROWS-COMMON.md: <round7>/<helper>/<file> is research/round7/reports/<helper>/<file>
# the kit load 2, the library's twenty-first stamp and the final kit report: the lead's order, his mail of 5:44 PM MT, the tool's
# README, and his mail of 5:33 PM MT, kept in src/mail-in/ since it is not among his files
LOAD2 = ['integrate3/KIT-LOAD-2.md', 'mail/p190/TO-marks_kit_rows_writer.md', '/home/user/workspace/dk_compose/README.md',
         os.path.join(HERE, 'src/mail-in/LEAD-0533PM-load2-final-report.md'), 'mail/p190/LAID-TO-marks_kit_rows_writer.md',
         'mail/p193/LEAD-0721PM-fourteen-letters.md',      # the lead's two mails of 7:21 PM MT, his file since his mail of 7:31 PM MT
         os.path.join(HERE, 'src/mail-in/LEAD-0731PM-load3.md'), 'farm/TO-WRITERS-load3-round1.md',      # [6], [7]: kit load 3
         os.path.join(R7, 'layout_library_builder/STAMP-22.md'), os.path.join(R7, 'layout_library_builder/STAND-INS-22.md'),
         os.path.join(HERE, 'src/mail-in/LEAD-0749PM-hud-line.md'),
         os.path.join(HERE, 'src/mail-in/LEAD-0940AM-P2C-194.md'),          # [11], [12]: the lead's mails of Dec 2, 9:40 AM MT (P2C-194 for LR491)
         os.path.join(HERE, 'src/mail-in/LEAD-0956AM-P2C-194-mend.md'),
         os.path.join(HERE, 'src/mail-in/LEAD-1043AM-K-FIELDS-ruled.md')]   # [13]: his mail of 10:43 AM MT, Dec 2: the collator's list ruled     # and 9:56 AM MT (the ruling laid again with one mend)      # [10]: the lead's mail of 7:49 PM MT (the HUD writer's line), copied from his notes by his word of 7:55 PM MT      # [8], [9]: the stamp's two papers
LOAD_FACTS = [
    (LOAD2[2], ['219 ids to 240', '[72, 54] to [216, 162]', 'b94f0f643c20c7ea415878ccffb73159', '5:30:03 PM MT']),
    (LOAD2[1], ['b94f0f643c20c7ea415878ccffb73159', '240 ids', 'still the plate with the band picture',
                '0 px', '31 lines exit 0', '19 lines exit 0', '90 are the same and 32 differ (`settings` 16, `_example_parts` 16)',
                'live since 5:35 PM MT', 'at 5:37 PM MT', '1c970870ea555a7e984ada09f03ba597', '`dk/chrome.py` as at the twentieth',
                '50 modules, 3,774 layouts, 0 stops, 0 MISS lines', '`pack_page` and `packs`', 'the iron badge stays']),
    (LOAD2[3], ['5:23 PM', 'seven MISS lines', '178,839 bytes, 420 lines', '5:15 PM MT']),
    (LOAD2[6], ['ccb7300ff3b87616deca41db7396a1421ff0feb9', '7:26:02 PM MT', 'e54c7411', '95ac3578', '648b68ff', '7:26 PM MT',
                'f8e2d7fc438f54402874336df9826149', '241 ids', '`slice_pt` 52.7', '7:28 PM MT', '8446f283322e096ca43e3b116dc863fc']),
    (LOAD2[7], ['42 pictures, same names, same canvases', '7:30 PM MT', 'since 7:26:02 PM MT', 'live since 7:26 PM MT', 'live since 7:28 PM MT',
                'f8e2d7fc438f54402874336df9826149', '`slice_pt` 52.7', '8446f283322e096ca43e3b116dc863fc']),
    (LOAD2[8], ['8446f283322e096ca43e3b116dc863fc', '7:28 PM MT', 'line 461', 'the ordinary HUD slot is drawn', '14.5 pt higher on the phones, 21.5 pt on the iPad',
                '34.5 px on the computer', '6 to 14.5 farther in at each side and 7 to 17 lower', '15.64 pt where it read 3.26',
                '36 layouts of Evolution and 24 of Fusion', '`slice_pt` 52.7']),
    (LOAD2[10], ['c3d29f99b118908fa65e4a1278c2bc73', '`final=rank is None`', 'its mail of 7:35 PM MT; counted by it at 7:31 PM MT on stamp 22',
                 'has left the live tree as P2C-190 (h) says', 'the first that show `slot.hud.final`', '7:49 PM MT']),
    (LOAD2[8], ['Until that line is in, the ordinary HUD slot is drawn.']),
    # P2C-192 and P2C-193 by the points the lead named for LR491, his Mails 22 to 24 and what they answer: each figure as its file gives it
    ('integrate3/rulings_out/P2C-193.md', ['49ac4d01ed32acf64c3f671e9a49bcfd', 'f8e2d7fc438f54402874336df9826149', '7:53 PM MT', '52 modules, 4,098 layouts, 0 stops, 0 MISS', 'c3d29f99b118908fa65e4a1278c2bc73', 'has left the live tree as P2C-190 (h) says', '`slice_pt` 11 on slices of 273 px', 'on the tree of 7:06 PM MT', '`slice_pt` 52.7', '273 x 11 / 57', 'the band is 57 px in the painting', '`floor_inset_pt` 4.4', '`inner_shadow_pt` 9.9', '7:57 PM MT', '`redraw/bar.escape.track.track.png`', '698 x 44', 'laid the third way of G22', '`slot.hud.final` at 300 px or more', '`tab.selected`, `tab.unselected`, `plate.boss_name`, `chip.unselected`, `chip.selected`', 'until release 5', '17 edge lines on 16 of the 42 mended pictures', "the Dread frame's floor by code", '`icon.gate` faint in four notes', '`icon.boss_skull` and `icon.guide_arrow` as placeholders', '`slot.hud.final`, 220 px, laid at 250 px on the phones at 150%', 'STATED by the Pause writer', 'the pair of turn caps on `key.wide`', 'STATED by the Store writer', 'rgb(35,31,23)', '`key.wide` under a word that a trigger cap cannot hold', 'The centre diamond interrupts the plain run.', 'in the place of the iron badge', 'the dark seam after the `R` of `CONTROLLER` on `tab.selected`', 'ART OWED: forge art', 'which `reveal=` takes out', '`slice_pt` 38', 'stretched once under the well and never tiled', 'ends of 232 px', 'draft takes, not judged', '224b12a0a46a2628e2ea2f03001c6d1cb43ff175', 'parent c34d1c64', 'pushed 9:00 PM MT', '170 files under `research/round7/compose/k-measure/`', '8:10:00 PM MT', 'takes the place of the first wherever the two differ', 'each answer MEASURED or marked UNKNOWN', '195 draws in 177 layout files, 27 sizes', '`unit_run()`', 'lossy WebP at quality 92', 'side pad']),
    ('integrate3/rulings_out/P2C-192.md', ['648b68ffcd19358588fdbe2100327dd262a33bb3', '6:14 PM MT', 'parts data revision 17', 'on 25 of them in part', 'no further reading is ordered', '1585 px', '59.5/15/1', '6:17 PM MT']),
    (MAILS_22_24[0], ['34 of 44 rows', '0.65', '`slice_pt` 52.7', '57 px in the painting', '11.0 pt wide', 'f5e76016dc4a6b17e7aca77c7123584f', 'caps 60 and 60 px', 'plain run 578 px', '13, 7, 13, 7', '1523 x 227', '549 x 717', '8f09e79272b6b52e4814ac8863d23a62', '343 by 243 pt', '1,029 by 729 px', '83.5 pt', '250 px', 'rgb(35,31,23)', '8:10 PM MT', 'Over that is a step; equal or under is grain.', '8:00 PM MT']),
    (MAILS_22_24[1], ['8:10:00 PM MT', 'over 1.000', '8:08 PM MT', '7:59 PM MT', '526 of 1,284', '144 of 321', 'up to 29 in a channel', '6:58 to 7:05 PM MT', 'pick 390', 'pick 391', '8:24 PM MT', '`Over that is a step; equal or under is grain.`', 'K-FIELDS-mail29.md']),
    (MAILS_22_24[2], ['224b12a0a46a2628e2ea2f03001c6d1cb43ff175', '49ac4d01ed32acf64c3f671e9a49bcfd', 'f8e2d7fc438f54402874336df9826149', '11:01 PM MT', '195 draws in 177 layout files, 27 sizes', '`main_menu` 87', '`resume_panel` 54', '`abandon_confirm` 30', '`title` 12', '`save_notices` 12', '1029 by 1022 px', '343 by 340.5 pt', '796 by 221.5 pt', '306 by 103 pt', '918 by 309 px', '#f28501', '#f28602', '8.02', '8.10', '#b9b1a1 on #53483b', '4.18', '141 px', '1,625,889 B', '52163df452dd95d1ba22f85db4f25fb4', '37c61a7a0c4bb4d0fd98398eb7d4920b2219d0176475980d2d6efa20a8ac03d5', '178,605 B', '0461f6199c11756177ce6c52a7b0e10f', '36,113 B', 'a9e49be0dd1a2da0e76f47564073af3b', '761,897 B', '3708212870e7729eecf2298e3e98ea0f', 'ends of 232 px', '363 px', '1186 px', '1083 px', 'picks 391 to 405', 'pick 398', 'pick 402']),
    (MAILS_IN[0], ['6:40 PM MT', '134 of 134', '227 rows', '20 of 20', '14 of 14', '16 of 16']),
    (MAILS_IN[1], ['6:47 PM MT', '1075 x 374', '134 of its 134', '3.14', '34 of its 44 rows', '0.65']),
    (MAILS_IN[2], ['7:06 PM MT', 'ccb7300ff3b87616deca41db7396a1421ff0feb9', '7:05:16 PM MT', '6 passed, 10 fault, 15 not judged', '7:00 PM MT']),
    (MAILS_IN[3], ['c34d1c64d9b91a2f1b6c615724cc0854780b3b8c', '7:41:56 PM MT', '11:02:32 PM MT', 'K04, K05, K09, K19, K28, K31', 'K01, K08, K13, K14, K15, K18, K22, K23, K24, K26', 'K10, K11, K12, K16, K25, K27', 'K02, K03, K06, K07, K17, K20, K21, K29, K30', 'passed 0, fault 15, not judged 121', '142 rows', 'A count is not an approval.']),
    (MAILS_IN[4], ['8:05 PM MT', '8:03 PM MT', 'KBA-REDRAW-50', '698 x 44', '30,785 B', 'f5e76016dc4a6b17e7aca77c7123584f']),
    (MAILS_IN[5], ['8:27 PM MT', 'KBA-REDRAW-51', '8:31 PM MT', '0.240143', '5.901014', '0.040702', '1.000000', '0.156605', '0.424315', '8:32', '8:36 PM MT', '1319 x 818', '1341 x 631', '729 px', '1342 x 962', '1283 x 861', '1246 x 860', '47, 48, 45 and 33 px', '7.428', '7.670', '`fold: look owed`']),
    (MAILS_IN[6], ['11:48 PM MT', '3309ae6afaacc27df5540b71e780d8aef8cc60b0', '9:39:41 PM MT', '10fbe75044f7508af3fc311b3a5f17337112694a', '10:19:17 PM MT', '31,912 B', 'fad3d5bf59b4797c2cbd2d3ac2e690fe50c122d399c6c23a99f52b5bee4436d4', 'KBA-REDRAW-56', '12:45 AM MT', '11:44 PM MT', 'pick 412', 'K21', 'references/kit/parts/redraw/pill.dark.pill.png']),
    (LOAD2[9], ['6:58 PM MT', "`w.KIT_OWED['ribbon.card']` stays `None`", '6:10 PM MT, 84 layouts of Level up', '292 of 292 pt at 100%',
                'asks 457 px where the rim is 422, and holds in the Level up writer\'s block of 1585 px (rim 479)']),
    # P2C-194 by its (f) and (g), the lead's Mails 25 to 31, the reference chat's Mails 35, 38, 40, 42 and 45: each figure as its file gives it
    ('integrate3/rulings_out/P2C-194.md', ['`STAND-INS.md`', '`status`', '`a draft take, not judged`', 'K17', '`cap LB`', '`--caps 232,232`', '1,858', 'fad3d5bf59b4797c2cbd2d3ac2e690fe50c122d399c6c23a99f52b5bee4436d4', '`plate.row`', '`cases[]`', '3,841 layouts', '`card.frame.cosmetic.1`', '3,774 counts', '1,981,533 px']),
    ('mail/TO-REF-CHAT-mail25-pill-dark-k21-four-lays.md', ['`references/kit/parts/redraw/pill.dark.pill.png`', '`pill.dark`', '2c4d45d1eecee9c91b620edaee481346', '`references/kit/parts/redraw/`', '28,110 B', '467 layouts', '126,989 B', '`pill.dark.plain.h160`', '6c8e74252fb38fefc84e1eb9602d99c440fb85848996aa2a995481bffa90d67f', '`card.frame.cosmetic`', '`card.frame.gold`', '`panel.gold`', '1022 px', '232 px']),
    ('mail/TO-REF-CHAT-mail26-ten-lays-pushed-c10-c9-ruled.md', ['7c40ba5901be3d8dbf9de9e0921a4d1c745c410c', '`research/round7/compose/lays-scratch-r6/`', '`README.md`', '`lay.sha256`', '`lay.sha256_of_the_rgba_bytes`', '`source.repo_path`', '`source.sha256`', 'KBA-REDRAW-57', '`panel.gold`', '`remap_keys/key_caps_ipad`', '`at the widest use`', '`plate.row.row`', '`plate.row`', '331 layouts']),
    ('mail/TO-REF-CHAT-mail27-second-lays-commit.md', ['fd26dcc9708ea0d11e865ea0145dc9f0159ac8d1', '`research/round7/compose/lays-scratch-r6/`', 'KBA-REDRAW-57', '`.lay.json`', '`made_from`', '`support`', '`lay.sha256`', '`.lay.webp`', '`FIELDS.md`', '`FILES.tsv`', '17 files', '0507ace357b46c9b2b78c3253cf782e751d920293781f65f29d66f6d7f2e15ff', '`layouts/`', '`README.md`']),
    ('mail/TO-REF-CHAT-mail28-second-k-record.md', ['c48d04576347d6894879f053790d72595a2ba8e2', '480 files', '3,841 layouts', '60 of 396', '`card.frame.evolved.frame.t6`', '`card.frame.cosmetic.2`', '114 of 896', '5,600 of', '006 px', '3,774 counts', '`k_lays.tsv`', '` and have no raster). 96 cuts: the 85 that `', 'KBA-REDRAW-55', '27 lays']),
    ('mail/TO-REF-CHAT-mail29-four-layouts-plaque-row0.md', ['833d94abc24bceee2670463ee26954c5af311a96', '`run.layout.repo_path`', '`run.layout.sha256`', '8,483 B', 'e6efd77762e391872f855e9e291e3edc2830d9e48fd8a647aba9ef05c5a35347', '9,813 B', 'd25a38548147eb625e4583a8d711bf986f9ec06b1ad93b27573eed982a52bccd', '46,068 B', '96cf922745d5621f03b6cfc532454f877c94599994e047fda70e6ff5c3724732', '47,920 B', '309dd51a1033af6a0cb95b848acac5099f1fddc8bee05d585efbe090d22121c5', '`references/kit/parts/redraw/plaque.land.plaque.png`', '681 px', '3753e3b7278de523d41bc53cd42e414482dece6aa625ad11b338d0b22bd09c88']),
    ('mail/TO-REF-CHAT-mail30-mails38-39-answered-round4-last.md', ['4dae2c7efe2bb9baf2f46c0354f7788a1d632b5e', '699,643 B', '304b2183f997a56849025972b7f631aa7bdf83e8ac5d50860e6da7f804d8ea8a', '1,858', '`K-ANSWERS-KBA55.md`', '4 lays', '`exact=True`', '`after_rounding`', '5 px', '2 px', '`.grain.npy`', '`k_lays.tsv`', '14 of 206', '`parts.json`']),
    ('mail/p196/mail31.body.txt', ['519f7bb16442f5ca3a9921bd45dc3d75dbf8eb38', '`parts/parts.json`', '1,306 and', '3,913 in', '`BY-PIECE.md`', '`panel.gold`', '`bar.boss.dread.floor`', '`bar.fill.steel`', '27 of 27', '`lay.py`', '0 of 10', '`cap.trigger.wide__46.5x29pt__k2.lay.json`', '`panel.gold__343x340.5pt__k3.lay.json`', '`CHANGES.tsv`']),
    ('mail/p196/in_ref_mail45_953am.txt', ['9:53:11 AM MT', '07fa5d558ce133ab10c7be8602ca2bc365abc91d', '`redraw/card.frame.gold.frame.png`', '95,471 B', 'e6d2e408d0a3f790a1b515763b91989a0baa53f9', '81 files', '557948d64ac0be3454f7afd755d0516e9eef0a47', '18 pictures', '35 files', '52 files', '20 pictures', '56 px', '11 px', '`bar.groove.track.track`']),
    ('mail/in/REF-CHAT-mail35-part1-dec2-received-130am.txt', ['1:30:33 AM MT', 'KBA-REDRAW-58']),
    ('mail/in/REF-CHAT-mail38-part1-dec2-received-240am.txt', ['2:40:41 AM MT', '89 lays', '12 px', 'K02', '`header.plate`', 'K06', '`panel.parchment.frame`', 'K07', '`card.frame.dark`', '`card.frame.gold`', 'K20', '`card.frame.evolved`', '`exact=True`', '480 files']),
    ('mail/in/REF-CHAT-mail40-dec2-received-346am.txt', ['3:46:36 AM MT', 'KBA-REDRAW-56', '`run.webp`', 'K01', 'K02', 'K03', 'K06', 'K07', 'K17', 'K18', 'K20', 'K21', 'K22', 'K29']),
    ('mail/in/REF-CHAT-mail42-dec2-received-409am.txt', ['4:09:39 AM MT', 'K01', 'K31', 'K02', 'K03', 'K06', 'K07', 'K17', 'K20', 'K21', 'K29', 'K30', '4 lays', '69 px']),
    (LOAD2[11], ['9:40 AM MT']), (LOAD2[12], ['9:56 AM MT']), (LOAD2[13], ['10:43 AM MT', '8:08 PM MT', '7:59 PM MT']),
]
LOAD3_LABELS = [       # (where the stretch begins, where it ends, its labels in order)
    ('Kit load 3 is done. ', "The library's twenty-second stamp is live", ['MEASURED', 'STATED', 'MEASURED']),      # the third: the two sums, P2C-193 (b)
    ("The library's twenty-second stamp is live", "P2C-193 (b) (Dec 1,", ['STATED', 'STATED']),     # the second: the whole count, P2C-193 (b)
    ('What stands in after kit load 3', 'are not built and not ruled, and are not carried here',
     ['MEASURED', 'STATED', 'STAND-IN', 'MEASURED', 'MEASURED', 'STATED', 'PROPOSALS']),      # P2C-193 (b): `dk/hud.py` MEASURED by the lead; (v): the edge lines STATED by the tool builder
]
LOAD3_SAYS = [         # the sentence on the HUD writer's line (the lead's mail of 7:49 PM MT; P2C-193 (b) holds its sentences since): these stretches stand in the row once each
    "was true only for the minutes until the line went in: `dk/hud.py`, md5 c3d29f99b118908fa65e4a1278c2bc73 (MEASURED by the lead, 7:53 PM MT), holds `final=rank is None` (STATED by the HUD writer)",
    "so P2C-193 (b), which holds these sentences of the lead's mail to this row's writer of 7:49 PM MT; what that mail alone gives of the HUD writer (its mail of 7:35 PM MT; counted by it at 7:31 PM MT on stamp 22) stands in this row's copy of it, `research/round7/reports/marks_kit_rows_writer/close/src/mail-in/LEAD-0749PM-hud-line.md`",
    "so the stand-in of P2C-166 (b) has left the live tree as P2C-190 (h) says, and the pictures of the render farm's round 2 are the first that show `slot.hud.final`",
]
LOAD3_COMMITS = ['ccb7300ff3b87616deca41db7396a1421ff0feb9', 'e54c7411', '95ac3578', '648b68ff']
FINAL_COMMIT = 'e8143bf523afc7ed0fc58ad2299a6bd1445caf8b'
FINAL_REPORT = 'references/drafts/round-7/kit/records/Rouge lite Game - Round 7 Kit - Final Report As Of Landing 13 painter_ab.md'
TASK = 'integrate3/ROWS-TASK-2.md'
ENDGAME = 'integrate3/ENDGAME.md'
MAP = 'integrate3/P2C-MAP.tsv'
MY_P2C = ['P2C-41', 'P2C-53', 'P2C-63', 'P2C-77', 'P2C-96', 'P2C-122 (g)', 'P2C-130', 'P2C-131', 'P2C-135', 'P2C-138', 'P2C-139'] + LATE_WHOLE
STANDINS = 'research/round7/compose/STAND-INS.md'
COMPOSE_LIST = '/home/user/workspace/dk_compose/list/STAND-INS.md'
COMPOSE_REPO, COMPOSE_HERE = 'research/round7/compose/', '/home/user/workspace/dk_compose/'
UNKNOWN_LINE = 'Vampire Survivors and Survivor.io: UNKNOWN, not looked for.'
END = 'PROPOSAL of Project Planner.'
POINTER = 'Whole in game-plan/rulings/LR%s.md.'
HIS2 = 'I prompted him. You should be good now.'      # to the lead, Dec 2, 1:28 AM MT: P2C-194 (f) (3)
HIS = 'Then we can regenerate any of these screens that needs to change so we get finalize views of whatever everything is actually going to look like.'
BANNED = re.compile(r'scrap(e|es|ed|ing|er)\b|crawl', re.I)
LINK = re.compile(r'\[([^\]]+)\]\((https?://[^\s]+?)\)(?=[\s.,;:)]|$)')
OPEN = re.compile(r'STATED by Project Planner in [^(]+, (Nov 30|Dec 1), 2026, \d{1,2}:\d\d [AP]M MT[^(]*\(`research/round7/lead/[^`]+`, [^)]+\), on ')
TIME = re.compile(r'(?<![\d:])(\d{1,2}:\d\d(?::\d\d)? [AP]M)(.{0,3})')

def norm(s):
    return re.sub(r'\s+', ' ', s)

def show(path):
    r = subprocess.run(['git', '-C', REPO, 'show', 'origin/main:' + path], capture_output=True, text=True)
    return r.stdout if r.returncode == 0 else ''

def read(g):
    return open(os.path.join(LEAD, g), encoding='utf-8').read()

rulings_raw = ''.join(read(g) + '\n' for g in RULINGS)
drafts_raw = ''.join(read(g) + '\n' for g in DRAFTS + LOAD2)
final_report = subprocess.run(['git', '-C', REPO, 'show', FINAL_COMMIT + ':' + FINAL_REPORT], capture_output=True, text=True).stdout
drafts_raw += final_report + '\n'
corpus = norm(rulings_raw + drafts_raw)
task = norm(read(TASK))
plan = norm(show('PLAN.md'))
p2c_row = {}
for r in csv.reader(open(os.path.join(LEAD, MAP), encoding='utf-8'), delimiter='\t', quoting=csv.QUOTE_NONE):
    if len(r) >= 4 and r[0].startswith('P2C-'):
        p2c_row[r[0]] = (r[2].strip(), r[3].strip())

misses, notes = [], []
def miss(n, what):
    misses.append('LR%s: %s' % (n, what))

def numbers(cell):
    out = set()
    for mm in re.finditer(r'(?<![\w.#-])(\d[\d,]*(?:\.\d+)?)\s?(L\*|L/s|L|s|px|pt|%|dE|degrees?)(?![\w])', cell):
        out.add((mm.group(1), mm.group(2)))
    for mm in re.finditer(r'(?<![\w.#/-])(\d+\.\d+)(?![\w]|\.\d)', cell):
        out.add((mm.group(1), ''))
    return out

def stands(num, unit, text):
    nn = re.escape(num)
    if unit == '':
        return re.search(r'(?<![\d.])' + nn + r'(?![\d])', text) is not None
    u = re.escape(unit)
    if re.search(r'(?<![\d.])' + nn + r'[\s-]?' + u + r'(?![A-Za-z])', text):
        return True
    # a unit shared by a range or a list: "5 to 6 pt", "72, 52 and 96 pt", "323 x 251.5 pt", "2.5 to 3.5 pt"
    return re.search(r'(?<![\d.])' + nn + r'(?:,| to| and| or| x| by|/| against)(?:[^.;]|\.\d){0,70}?\d\s?' + u + r'(?![A-Za-z])',
                     text) is not None

def cells_of(n, line, what):
    if not line.endswith(' |'):
        miss(n, what + ': line does not end " |"')
    parts = line.split('|')
    if len(parts) != 6 or parts[0] != '' or parts[5] != '':
        miss(n, what + ': splitting on | gives %d cells, not 4' % (len(parts) - 2)); return None
    return [c.strip() for c in parts[1:5]]

def style(n, line, what):
    """What holds for every line of mine, whole or summary."""
    if '\u2014' in line or '\u2013' in line:
        miss(n, what + ': an em dash or en dash')
    b = BANNED.search(line)
    if b:
        miss(n, what + ': banned word: ' + b.group(0))
    if '!' in line or 'UTC' in line or '->' in line or '*' in re.sub(r'`[^`]*`', '', line):     # an asterisk inside code marks is a source's own (`L*`, `a*`, `icon.stat.*`)
        miss(n, what + ': an exclamation mark, UTC, an arrow or an asterisk')
    if re.search(r'/home/|/tmp/', line):
        miss(n, what + ': a machine path')
    for mm in TIME.finditer(line):
        t = mm.group(1)
        if t not in corpus:
            miss(n, what + ': time not in the files: ' + t)
        if not mm.group(2).startswith(' MT'):
            miss(n, what + ': time without MT: ' + t)
    # a run of clock times with one AM or PM behind the last (`6:59, 7:21, 8:11 and 8:49 AM MT`) stands in the files letter for letter
    for run in re.findall(r'(?<![\d:])\d{1,2}:\d\d(?:(?:, | and )\d{1,2}:\d\d)+ [AP]M(?: MT)?', line):
        if run not in corpus or not run.endswith(' MT'):
            miss(n, what + ': a run of times not in the files, or without MT: ' + run)
    # a commit's id (seven or more hex digits, a letter and a digit among them) stands in the files, whole or as the start of one
    for h in sorted(set(re.findall(r'(?<![\w./-])[0-9a-f]{7,40}(?![\w])', line))):
        if re.search(r'\d', h) and re.search(r'[a-f]', h) and not re.search(r'(?<![0-9a-f])' + h, corpus):
            miss(n, what + ': a commit id not in the files: ' + h)
    # double quotation marks hold Brandon's words only, letter for letter, as the order's mail and PLAN.md have them
    if line.count('"') % 2:
        miss(n, what + ': an odd number of quotation marks')
    p194 = norm(read('integrate3/rulings_out/P2C-194.md'))
    for q in re.findall(r'"([^"]+)"', line):
        if norm(q) == HIS2 and ('"%s"' % HIS2) in p194:
            continue
        if norm(q) != HIS or HIS not in norm(read('mail/TO-REF-CHAT-2357-kit-redraw-order.md')) or HIS not in plan:
            miss(n, what + ': quoted words are not Brandon\'s, letter for letter: "%s"' % q[:70])
    for q in re.findall(r'"([^"]+)"', p194):      # the lead's mail of Dec 2, 9:40 AM MT: his strings stay in quotation marks wherever the row gives them
        if line.count(q) != line.count('"%s"' % q):
            miss(n, what + ': words of Brandon\'s that P2C-194 quotes stand in the row outside quotation marks: %s' % q[:50])
    if what == 'file' and sorted(set(norm(q) for q in re.findall(r'"([^"]+)"', line))) != sorted([HIS, HIS2]):
        miss(n, what + ': the row does not hold Brandon\'s two strings and no other in quotation marks')
    if '"' + HIS + '"' not in line:
        miss(n, what + ': Brandon\'s words behind the order are missing')
    for text, url in LINK.findall(line):
        if not re.search(re.escape(url) + r'(?![\w/])', rulings_raw + drafts_raw):
            miss(n, what + ': link address not in the files: ' + url)
    bare = re.sub(r'\]\(https?://[^\s]+?\)(?=[\s.,;:)]|$)', ']', line)
    for u in re.findall(r'https?://\S+', bare):
        miss(n, what + ': bare address: ' + u)

def paths(n, line, what, words_in):
    """Backticks: a repo path must exist; other words must stand in words_in."""
    for bt in re.findall(r'`([^`]+)`', line):
        if re.match(r'(research|game-plan|references)/', bt):
            path = bt.rstrip('/')
            if path == STANDINS:
                # the task, ENDGAME.md and P2C-135 (g) give this repo path to the one list of stand-ins;
                # on this machine the list is COMPOSE_LIST (the push copies it)
                if STANDINS in task and STANDINS in norm(read(ENDGAME)) and STANDINS in corpus and os.path.exists(COMPOSE_LIST):
                    notes.append('LR%s: %s: `%s` is named as the task, ENDGAME.md and P2C-135 (g) name it; the list stands on this machine' % (n, what, STANDINS))
                else:
                    miss(n, what + ': the task, ENDGAME.md or P2C-135 does not name %s, or the list is not on this machine' % STANDINS)
                continue
            helper = re.match(r'research/round7/([^/]+)/', path)      # ROWS-COMMON.md: a helper's file is research/round7/reports/<helper>/<file>,
            if helper and helper.group(1) not in ('lead', 'reports', 'compose', 'slices', 'tools') and os.path.isdir(os.path.join(R7, helper.group(1))):
                miss(n, what + ': a helper\'s folder is cited without reports/, though a mail may write it so: ' + bt)      # as Mail 23 writes the collator's list
                continue
            if path == 'game-plan/rulings/LR%s.md' % n:
                ok = os.path.exists(os.path.join(HERE, 'rulings', 'LR%s.md' % n))
            elif path.startswith('research/round7/lead/'):
                ok = os.path.exists(os.path.join(LEAD, path[len('research/round7/lead/'):]))
            elif path.startswith(REPORTS):
                ok = os.path.exists(os.path.join(R7, path[len(REPORTS):]))
            else:
                ok = subprocess.run(['git', '-C', REPO, 'cat-file', '-e', 'origin/main:' + path],
                                    capture_output=True).returncode == 0
                if not ok and path.startswith(COMPOSE_REPO):      # ROWS-COMMON.md: the compose tool's folder on this machine is research/round7/compose/ in the repo
                    ok = os.path.exists(os.path.join(COMPOSE_HERE, path[len(COMPOSE_REPO):]))
            if not ok and norm(bt) not in corpus:
                miss(n, what + ': path not found: ' + bt)
        elif norm(bt) not in words_in:
            miss(n, what + ': words in backticks not in the files: `%s`' % bt[:70])

def changed_by(n, line, what):
    for mm in re.finditer(r'\(Changed by LR(\d+) \((P2C-\d+)', line):
        want = p2c_row.get(mm.group(2), ('?', ''))
        if 'LR' + mm.group(1) != want[0]:
            miss(n, what + ': Changed by LR%s (%s): the map gives %s' % (mm.group(1), mm.group(2), want[0]))
        else:
            notes.append('LR%s: Changed by LR%s (%s) agrees with the map' % (n, mm.group(1), mm.group(2)))

LATE_TOKEN = re.compile(r'`[^`]+`|(?<![\w.-])\d+(?:,\d{3})*(?:\.\d+)?%?(?![\w])|\bP2C-\d+\b|\b(?:MEASURED|SEEN|STATED|NOTE|MISS)\b'
                        r'|\b(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{7,40}\b|\bK\d\d\b')    # and a commit or an md5, and a K number
# from P2C-190 on a number in letters counts too (`seven MISS lines`); the rulings before it were laid in before this was read
LATE_TOKEN_W = re.compile(LATE_TOKEN.pattern + r'|\b(?:two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b|\bLR\d+\b|\b(?:UNKNOWN|PROPOSAL)\b')    # and a row's number, and the two other labels
WORDS_COUNT = ['P2C-190']
def tokens(k, s_):
    return (LATE_TOKEN_W if k in WORDS_COUNT else LATE_TOKEN).findall(s_)

def body_of(text):
    """A ruling's points, without its head line (the head's mails and rows are checked where they are named)."""
    return ' '.join(l for l in text.split('\n') if l.startswith('- ('))

def own_lines(n, k):
    """The lines of rulings/LR<n>.md that carry the ruling k: from the line that names it with its date to the
    next empty line, and the Why's lines that open `For (<part>)` for it."""
    ls = open(os.path.join(HERE, 'rulings', 'LR%s.md' % n), encoding='utf-8').read().split('\n')
    at = [i for i, l in enumerate(ls) if ('(%s, Dec 1' % k) in l]
    if len(at) != 1:
        return ''
    i = at[0]
    part = re.match(r'\((\d+)\) ', ls[i])
    out, j = [ls[i]], i + 1
    if j < len(ls) and not ls[j].strip():
        j += 1
    def others(l):      # a line where another ruling's block begins: its head line, or a letter line of a ruling laid in by some letters
        m_ = re.match(r'- (P2C-\d+) \(([a-z])\) ', l)       # only a letter this row carries of that ruling: `P2C-186 (e) stands` in P2C-190 (a) is a sentence, not a block
        return bool(re.search(r'\(P2C-\d+, Dec 1', l) and ('(%s, Dec 1' % k) not in l) or bool(
            m_ and m_.group(1) != k and m_.group(2) in LATE_SOME.get(m_.group(1), ''))
    while j < len(ls) and ls[j].strip() and not others(ls[j]):
        out.append(ls[j]); j += 1
    if k in LATE_SOME:      # its other letters stand in other parts: each from the line that opens with its name to the next empty line
        got = set(range(i, j))                  # no line is taken twice (the ten letters of P2C-190 stand one behind the other in (25))
        for i2, l in enumerate(ls):
            if re.match(r'- %s \([%s]\) ' % (re.escape(k), LATE_SOME[k]), l) and i2 not in got:
                while i2 < len(ls) and ls[i2].strip() and not others(ls[i2]) and i2 not in got:
                    out.append(ls[i2]); got.add(i2); i2 += 1
    for l in ls:
        if (part and l.startswith('For (%s) ' % part.group(1))) or re.match(r'For \(\d+\), %s \(' % re.escape(k), l):
            out.append(l)
    return norm(' '.join(out))

def late(n, line, what):
    """ROWS-LATE-TASK.md: each later ruling is a source and is named; a ruling another row writes whole is named in a
    sentence with that row; a sentence a later ruling took out stands nowhere."""
    corrections = norm(read('g2/part2/PART2-CORRECTIONS-2.md'))
    late_task = norm(read(LATE_TASK))
    for k in LATE_WHOLE + LATE_LETTERS + LATE_ALSO:
        first, also = p2c_row.get(k, ('?', ''))
        text = read('integrate3/rulings_out/%s.md' % k)
        if norm(text)[:200] not in corrections:
            miss(n, '%s: rulings_out/%s.md does not open as the corrections list has it' % (what, k))
        if k in STRUCK:
            old, new, by = STRUCK[k][:3]
            by_text = norm(read('integrate3/rulings_out/%s.md' % by))
            proof = STRUCK[k][3] if len(STRUCK[k]) > 3 else ['`%s`' % old, new]
            if by not in LATE_WHOLE + LATE_LETTERS + LATE_ALSO:
                miss(n, '%s: %s strikes words of %s and is not among the later rulings of this row' % (what, by, k))
            if all(p_ in by_text for p_ in proof) and text.count(old) == 1:
                text = text.replace(old, new)
            else:
                miss(n, '%s: %s does not strike `%s` of %s as the check reads it' % (what, by, old, k))
            if old in own_lines(n, k) or new not in own_lines(n, k):
                miss(n, '%s: %s: the struck words still stand where the row carries it, or the mended ones do not' % (what, k))
        if k in LATE_SOME:      # the head and the letters this row carries; the other letters are the other rows'
            file_ = open(os.path.join(HERE, 'rulings', 'LR%s.md' % n), encoding='utf-8').read()
            for letter in LATE_SOME[k]:
                if not re.search(r'(?m)^- \(%s\) ' % letter, text):
                    miss(n, '%s: %s has no (%s)' % (what, k, letter))
                opens = len(re.findall(r'(?m)^- %s \(%s\) ' % (re.escape(k), letter), file_))     # each letter opens one line of the file, under its name
                if opens != 1:
                    miss(n, '%s: %s (%s) opens %d lines of the file, not one' % (what, k, letter, opens))
            text = '\n'.join(l for i_, l in enumerate(text.split('\n')) if i_ == 0 or re.match(r'- \([%s]\) ' % LATE_SOME[k], l))
        if k in LATE_MAILED:
            if 'LR%s' % n not in text.split('\n')[0]:
                miss(n, '%s: the head of %s does not name LR%s' % (what, k, n))
        elif k in LATE_BY_MAP:
            if 'LR%s' % n not in p2c_row.get(k, ('', ''))[1].replace(',', ' ').split():      # the map sets commas between the rows
                miss(n, '%s: the map does not name LR%s for %s' % (what, n, k))
        elif k not in late_task:
            miss(n, '%s: ROWS-LATE-TASK.md does not name %s' % (what, k))
        mt = re.match(r'%s \((\d{1,2}:\d\d [AP]M)\)' % re.escape(k), text)
        if not mt or not re.search(re.escape(k) + r'(?: \([a-z]+\))?' + ITEMS + r',? \(?%s, %s MT' % (day(k), re.escape(mt.group(1))), line):
            miss(n, '%s: %s is not named with its time, %s, %s MT' % (what, k, day(k), mt.group(1) if mt else '?'))
        if k in LATE_WHOLE + LATE_LETTERS:
            if k in LATE_WHOLE and (first != 'LR%s' % n or 'this row writes it whole' not in line):
                miss(n, '%s: the map does not give %s to LR%s' % (what, k, n))
            if k in LATE_LETTERS:
                if first != 'LR%s' % n and 'LR%s' % n not in also.replace(',', ' ').split():   # P2C-190: the map's first row is this row, which carries four of its letters
                    miss(n, '%s: the map does not name LR%s under also for %s' % (what, n, k))
                sent = re.search(r'\(%s, Dec 1, [^)]*its first row is (LR\d+)[^)]*by its letters' % re.escape(k), line)
                if not sent or sent.group(1) != first:
                    miss(n, '%s: the head line of %s does not name its first row %s and that it is laid in by its letters' % (what, k, first))
            # written whole: every point's letter stands under the ruling's name or in its own part
            for letter in re.findall(r'(?m)^- \(([a-z])\) ', text):
                if ('%s (%s) ' % (k, letter)) not in line and not re.search(r'\(%s[^)]*\)\. .*? \(%s\) ' % (re.escape(k + ','), letter), line):
                    miss(n, '%s: %s (%s) is not in the row' % (what, k, letter))
            # written whole: no number and no name of the ruling's points is dropped or changed where the row carries it
            own = own_lines(n, k).replace('`research/round7/lead/', '`')     # a path of the lead's folder is cited as a repo path
            text = text.replace('`lead/', '`')
            for tok in sorted(set(tokens(k, body_of(text)))):
                if norm(body_of(text)).count(tok) > own.count(tok):
                    miss(n, '%s: %s: %s stands %d times in the ruling and %d times where the row carries it' % (
                        what, k, tok, norm(body_of(text)).count(tok), own.count(tok)))
            # and under each letter the names and numbers come in the ruling's order (a swap of two names is a miss)
            own_seq = tokens(k, own)
            for letter, part in re.findall(r'(?m)^- \(([a-z])\) (.*)$', text):
                at = 0
                for tok in tokens(k, part):
                    try:
                        at = own_seq.index(tok, at) + 1
                    except ValueError:
                        miss(n, '%s: %s (%s): %s does not stand in the ruling\'s order where the row carries it' % (what, k, letter, tok))
                        break
            if own.count('MEASURED') > norm(body_of(text)).count('MEASURED'):
                miss(n, '%s: %s: the row says MEASURED more often than the ruling does' % (what, k))
        else:
            if 'LR%s' % n not in also.replace(',', ' ').split():
                miss(n, '%s: the map does not name LR%s under also for %s' % (what, n, k))
            sents = re.findall(re.escape(k) + r'(?: \([a-z]+\))?' + ITEMS + r' \(%s, ([^)]*), written whole in (LR\d+)' % day(k) + PART_OF + r'\)', line)
            if not sents or any(row_ != first for t_, row_ in sents):      # every sentence on it, not the first alone
                miss(n, '%s: the sentence on %s does not name its first row %s' % (what, k, first))
            if mt and any(t_ != mt.group(1) + ' MT' for t_, row_ in sents):
                miss(n, '%s: a sentence on %s does not give its time, %s, %s MT' % (what, k, day(k), mt.group(1)))
            # one sentence: a number with a unit in the line that carries it stands in that ruling, or in another ruling
            # or one of the lead's afternoon mails the same line names (a number that only stands elsewhere is a miss)
            for l in open(os.path.join(HERE, 'rulings', 'LR%s.md' % n), encoding='utf-8').read().split('\n'):
                at_ = re.search(r'(?:^- |[.)] )' + re.escape(k) + r'(?: \([a-z]+\))?' + ITEMS + r' \(%s, ' % day(k), l)   # at a line's head, or set behind a line
                if at_:
                    l = l[at_.start():]
                    src = norm(text)
                    for other in sorted(set(re.findall(r'P2C-\d+', l))):
                        f_ = os.path.join(LEAD, 'integrate3/rulings_out/%s.md' % other)
                        if other != k and os.path.exists(f_):
                            src += ' ' + norm(open(f_, encoding='utf-8').read())
                    if 'mail of' in l or k in ALSO_ITEMS:      # P2C-194: the mails of both chats, too; also_points() holds its sentences to the items they name
                        src += ' ' + norm(''.join(read(g) for g in RULINGS if g.startswith('mail/TO-REF-CHAT-') and g[17:21] in ('1459', '335-', 'mail')))
                    if k in ALSO_ITEMS:
                        src += ' ' + norm(''.join(read(g) for g in MAILS_25_31 + MAILS_IN + MAILS_IN2))
                    for num, unit in sorted(numbers(l)):
                        if not stands(num, unit, src):
                            miss(n, '%s: the sentence on %s: %s %s stands in none of the rulings and mails the sentence names' % (what, k, num, unit))
    for k, (by, letters) in SAID_BY.items():      # a ruling that says which letters of another this row carries
        by_text = norm(read('integrate3/rulings_out/%s.md' % by.split(' ')[0]))
        got_ = set(re.findall(re.escape(k) + r' \(([a-z])\)', line))
        for letter in letters:
            if '%s (%s)' % (k, letter) not in by_text:
                miss(n, '%s: %s does not name %s (%s)' % (what, by, k, letter))
            if not re.search(re.escape(k) + r' \(%s\) \(Dec 1, [^)]*, written whole in LR\d+\)' % letter, line):
                miss(n, '%s: %s (%s) has no sentence of its own with its time and its row' % (what, k, letter))
        if got_ - set(letters):
            miss(n, '%s: the row names %s (%s), which %s does not give to it' % (what, k, ', '.join(sorted(got_ - set(letters))), by))
        if by not in line:
            miss(n, '%s: %s is not named where the row carries %s' % (what, by, k))
    for s_ in build_rows.REFUSED.get(int(n), []):
        if s_ in line:
            miss(n, '%s: a sentence a later ruling took out still stands: %s' % (what, s_[:80]))
    notes.append('LR%s: %s: %d later rulings named with their times and rows; %d refused sentences stand nowhere' % (
        n, what, len(LATE_WHOLE + LATE_LETTERS + LATE_ALSO), len(build_rows.REFUSED.get(int(n), []))))

def load2(n, line, what):
    """The kit load 2 and the reference chat's final kit report (the lead's mail of Dec 1, 5:33 PM MT): the report's
    figures stand as root's note at its head corrects them and the uncorrected ones stand nowhere; the commit, the
    file's length and the commit's minute are measured in the repo; the place for the library's stamp is counted."""
    raw = subprocess.run(['git', '-C', REPO, 'show', FINAL_COMMIT + ':' + FINAL_REPORT], capture_output=True).stdout
    if not raw:
        miss(n, '%s: the final kit report is not in the repo at %s' % (what, FINAL_COMMIT[:8]))
        return
    note = norm(final_report.split('\n# ', 1)[0])        # root's note, above the text's own title
    for bad in ('landed 110', 'not landed 25', '16 entry rows'):
        if bad not in final_report:
            miss(n, '%s: the check names an uncorrected figure the report does not hold: %s' % (what, bad))
        if bad in line:
            miss(n, '%s: a figure of the final kit report that root\'s note corrects stands: %s' % (what, bad))
    for good in ('passed 6, fault 10, not judged 15', '135 entries', 'fault 15, not judged 120', 'landed 111', 'not landed 24',
                 '25 entry rows and 6 K rows', 'K10, K11, K12, K16, K25', '4:08:18 PM MT', '4:13:10 PM MT', '55 files', '26 files'):
        if good not in note:
            miss(n, '%s: root\'s note does not hold: %s' % (what, good))
        if good not in line:
            miss(n, '%s: the row does not carry root\'s figure: %s' % (what, good))
    for want in (FINAL_COMMIT, FINAL_REPORT.rsplit('/', 1)[1], '%s bytes, %d lines' % (format(len(raw), ','), raw.count(b'\n'))):
        if want not in line:
            miss(n, '%s: the final kit report as measured in the repo is not in the row: %s' % (what, want))
    when = subprocess.run(['git', '-C', REPO, 'log', '-1', '--format=%cd', '--date=format-local:%-I:%M %p', FINAL_COMMIT],
                          capture_output=True, text=True, env=dict(os.environ, TZ='America/Boise')).stdout.strip()
    if not when or ('commit %s, %s MT' % (FINAL_COMMIT, when)) not in line:
        miss(n, '%s: the repo dates the report\'s commit %s MT and the row does not' % (what, when))
    # kit load 3: the labels of its lines are the mail's and the papers', in their order, and its commits stand in the repo
    for start, end, want in LOAD3_LABELS:
        seg = line.split(start, 1)[1].split(end, 1)[0] if start in line and end in line.split(start, 1)[1] else None
        got = re.findall(r'MEASURED|STATED|SEEN|STAND-IN(?![A-Za-z])|PROPOSALS?|UNKNOWN', seg) if seg is not None else None
        if got != want:
            miss(n, '%s: the labels from "%s" on are %s; the mail and the papers give %s' % (what, start[:40], got, want))
    for say in LOAD3_SAYS:
        if line.count(say) != 1:
            miss(n, '%s: the sentence on the HUD writer\'s line does not stand once as the lead\'s mail of 7:49 PM MT orders it: %s' % (what, say[:70]))
    for c in LOAD3_COMMITS:
        if c not in line or subprocess.run(['git', '-C', REPO, 'cat-file', '-e', c + '^{commit}'], capture_output=True).returncode:
            miss(n, '%s: a commit of kit load 3 is not in the row or not in the repo: %s' % (what, c))
    # the load's and the stamp's figures: each stands in the row as the file named gives it
    for src, facts in LOAD_FACTS:
        text = norm(read(src))
        for f in facts:
            if norm(f) not in text:
                miss(n, '%s: %s does not hold: %s' % (what, os.path.basename(src), f))
            if norm(f) not in norm(line):
                miss(n, '%s: the row does not carry, as %s gives it: %s' % (what, os.path.basename(src), f))
    place = line.count(PLACE_190)       # the line that kept the place for landing 16 and load 3: gone since the lead's mail of 7:31 PM MT
    if place or 'Kit load 3 is done' not in line:
        miss(n, '%s: the line that kept the place for load 3 still stands, or the load is not in the row' % what)
    notes.append('LR%s: %s: the final kit report at %s (%s MT, %d bytes, %d lines) with root\'s corrected figures; %d figures of the load and the stamp '
                 'as their files give them; kit load 3 with its labels and its four commits; the old place line for it stands %d time(s)' % (n, what, FINAL_COMMIT[:8], when, len(raw), raw.count(b'\n'), sum(len(f) for _, f in LOAD_FACTS), place))

PLACE_190 = "Landing 16's commit and load 3's minute and md5: not in the files this row is written from"
TOOK_OUT_190 = ["Landings 2 to 5 stay UNKNOWN in the row where no mail gives a commit.",
                "A scan of the four edge lines of each of the folder's 161 pictures finds no other.",
                "The commits of landings 2 to 5 stand in none of the mails",
                "It is drawn (KIT-LOAD-2)",
                "A later kit load (load 3) gets one more sentence here",
                "Four points of P2C-190 are laid into this row",              # the two that said the row carried four letters only (the lead's second mail of 7:21 PM MT)
                "of which this row keeps this one sentence",
                PLACE_190,                                                    # kit load 3 is in (the lead's mail of 7:31 PM MT)
                "until the library's twenty-second stamp the ordinary slot",  # the stamp's paper: until the HUD writer's line is in
                "src/mail-in/LEAD-0721PM-fourteen-letters.md",                # the two mails of 7:21 PM MT are a file of the lead's
                "Whether a module's own line is in is not in the files",      # the HUD writer's line is in (the lead's mail of 7:49 PM MT)
                "leaves with that line and not with the stamp alone",
                "until the HUD module's own line is in, the ordinary slot",
                "the ordinary HUD slot is drawn until the HUD writer's line is in",
                "mail/p193/NOTES.md"]                                         # the lead's working file: a row does not hang on it (his mail of 7:55 PM MT)
FOUR_COMMITS = ['dbde5eaf', '27fe086d', '5ed368d', '7f90a1e']        # landings 2 to 5, in P2C-190 (k)'s order

def p190(n, what):
    """P2C-190 (h) to (k): the sentences it took out stand nowhere, whatever the steps say; the four commits of landings
    2 to 5 stand in the ruling's order in every line that carries them all; and the line that keeps the place for
    landing 16 and load 3 carries no commit, no md5 and no time but the two of the lead's mail."""
    ruling = norm(read('integrate3/rulings_out/P2C-190.md'))
    if ', '.join(FOUR_COMMITS[:3]) + ' and ' + FOUR_COMMITS[3] not in ruling:
        miss(n, '%s: P2C-190 does not hold the four commits in the order the check names' % what)
    ls = open(os.path.join(HERE, 'rulings', 'LR%s.md' % n), encoding='utf-8').read().split('\n')
    for i, l in enumerate(ls, 1):
        for s_ in TOOK_OUT_190:
            if s_ in l:
                miss(n, '%s: line %d: a sentence that P2C-190 or the mail of 7:31 PM MT took out stands again: %s' % (what, i, s_[:70]))
        at = [l.find(c) for c in FOUR_COMMITS]
        if min(at) >= 0 and at != sorted(at):
            miss(n, '%s: line %d: the commits of landings 2 to 5 do not stand in P2C-190 (k)\'s order' % (what, i))

REPLACED_22 = 'Over that is a step; equal or under is grain.'      # Mail 23, 1 (e), takes it out of Mail 22, point 2
NOT_RULED = 'Whether that is a further load is not ruled.'      # P2C-194 (f) (1) rules it: load 3 stays the last load; the sentence is refused
NOT_ANSWERED = 'Mail 24 is not yet answered'                  # the lead's mail said so; Mail 31 (11:48 PM MT) answers it, and the paper stands

def items_of(k, x):
    """The numbered items of a point of a ruling: (1), (2), ... in their order, each from its number to the next."""
    m_ = re.search(r'(?m)^- \(%s\) (.*)$' % x, read('integrate3/rulings_out/%s.md' % k))
    if not m_:
        return {}
    body, marks, at, i = m_.group(1), [], 0, 1
    while True:
        mm = re.compile(r'(?:^|(?<=[.)] ))\(%d\) (?=[A-Z`])' % i).search(body, at)
        if not mm:
            break
        marks.append((i, mm.start())); at = mm.end(); i += 1
    return {i_: body[s_:marks[j_ + 1][1] if j_ + 1 < len(marks) else len(body)] for j_, (i_, s_) in enumerate(marks)}

M31_ANSWERED = "is answered in its points 9 and 11 by the reference chat's Mail 45"
M31_OTHERS = 'what the reference chat says to its other points is UNKNOWN'
M45_SAYS = 'answers to points 9 and 11 of your mail of 7:31 AM MT'
def mail31(n, line, what):
    """The lead's Mail 31 (Dec 2, 7:31 AM MT) and what answers it. His mail of 9:40 AM MT gave it as not answered; the reference
    chat's Mail 45 came at 9:53:11 AM MT and answers its points 9 and 11: the paper stands. Every mail of the reference chat's in
    the lead's folders from its Mail 25 on is one of the row's sources; one that is not is a miss, since it may answer more."""
    import glob
    have = set(os.path.basename(g) for g in MAILS_IN + MAILS_IN2)
    for f in sorted(glob.glob(os.path.join(LEAD, 'mail/in/REF-CHAT-mail*')) + glob.glob(os.path.join(LEAD, 'mail/p19*/in_ref_mail*'))):
        no_ = re.search(r'mail(\d+)', os.path.basename(f))
        if no_ and int(no_.group(1)) >= 25 and os.path.basename(f) not in have:
            miss(n, '%s: a mail of the reference chat\'s stands in the lead\'s folders and is not among the row\'s sources: %s' % (what, os.path.basename(f)))
    m45 = norm(read(MAILS_IN2[-1]))
    if 'Mail 31 is not answered as I write: UNKNOWN' not in norm(read(LOAD2[11])):
        miss(n, '%s: the lead\'s mail of 9:40 AM MT does not give Mail 31 as not answered, as the check reads it' % what)
    if M45_SAYS not in m45 or 'Mail 45, clock read 9:53:11 AM MT' not in m45:
        miss(n, '%s: Mail 45 does not answer points 9 and 11 of the lead\'s mail of 7:31 AM MT as the check reads it' % what)
    elif line.count(M31_ANSWERED) != 1 or line.count(M31_OTHERS) < 1 or re.search(r'Mail 31 (?:\([^)]*\) )?is not answered', line):
        miss(n, '%s: Mail 45 answers points 9 and 11 of the lead\'s Mail 31, and the row does not say so once, or says it is not answered, or does not say UNKNOWN for the other points' % what)
    notes.append('LR%s: %s: the lead\'s Mail 31 is answered in its points 9 and 11 by the reference chat\'s Mail 45 (9:53:11 AM MT), and the row says so; every mail of the reference chat\'s in the lead\'s folders from Mail 25 on is a source' % (n, what))

K2_COMMIT = 'c48d04576347d6894879f053790d72595a2ba8e2'       # the second K record, P2C-194 (g) (2)
K_FIELDS = 'research/round7/compose/k-measure/K-FIELDS-mail29.md'
K_LINE = 'holds no `K-FIELDS-mail29.md`, and neither does main as the clone has it'
# the lead's ruling of Dec 2, 10:43 AM MT, on this row's pull-apart: the last sentence of the line, in his words, the file name in code marks
K_RULED = ("The list goes to `research/round7/compose/k-measure/K-FIELDS-mail29.md` with the plan's final push, the push that carries "
           "the third K record (ruled by the lead, Dec 2, 2026, 10:43 AM MT); it goes as the collator wrote it at 8:08 PM MT, Dec 1, "
           "on the build of 7:59 PM MT of that day, and is no word on a later record.")
K_OPEN = "Whether the list goes with the plan's final push is not ruled."      # the sentence it takes the place of
def kfields(n, line, what):
    """The collator's list: P2C-194 (g) (1) lands it beside the table with the second K record, (g) (2) has that record on main.
    The repo is read: the commit, its 480 files under the folder, and whether the list is there. The row's line says what is read.
    The lead ruled at 10:43 AM MT, Dec 2, that the list goes with the plan's final push: the line ends with his sentence. The row is
    closed before that push, so the file is not asked for on main, and main is not asked to be without it; what main holds is noted."""
    def git(*a):
        return subprocess.run(['git', '-C', REPO] + list(a), capture_output=True, text=True)
    if git('cat-file', '-e', K2_COMMIT + '^{commit}').returncode:
        miss(n, '%s: the second K record\'s commit is not in the repo: %s' % (what, K2_COMMIT)); return
    files = [f for f in git('ls-tree', '-r', '--name-only', K2_COMMIT, 'research/round7/compose/k-measure/').stdout.split('\n') if f]
    if len(files) != 480 or 'folder `research/round7/compose/k-measure/`, 480 files' not in line:
        miss(n, '%s: the second K record holds %d files at %s, and the row says 480 or does not say it' % (what, len(files), K2_COMMIT[:8]))
    if git('merge-base', '--is-ancestor', K2_COMMIT, 'origin/main').returncode:
        miss(n, '%s: the second K record\'s commit is not on main' % what)
    there = [w for w, r_ in (('the commit', K2_COMMIT),) if git('cat-file', '-e', r_ + ':' + K_FIELDS).returncode == 0]
    on_main = git('cat-file', '-e', 'origin/main:' + K_FIELDS).returncode == 0
    if there or K_LINE not in line or K_FIELDS not in line:
        miss(n, '%s: the collator\'s list stands in %s, or the row\'s line on it is gone: the line and the repo do not agree' % (what, ' and '.join(there) or 'neither'))
    ruled = norm(read(LOAD2[13])).replace('`', '')
    if K_RULED.replace('`', '') not in ruled or 'Your point 2 is ruled, and your recommendation is taken.' not in ruled:
        miss(n, '%s: the lead\'s mail of 10:43 AM MT does not rule on the collator\'s list as the check reads it' % what)
    if line.count(K_RULED) != 1 or K_OPEN in line or (K_LINE + ' (') not in line or not re.search(re.escape(K_LINE) + r'[^\n]*' + re.escape(K_RULED), line):
        miss(n, '%s: the line on the collator\'s list does not end, once, with the lead\'s ruling of 10:43 AM MT, or still says it is not ruled' % what)
    own = os.path.join(R7, 'look_diff_collator/K-FIELDS-mail29.md')
    if os.path.exists(own):
        head_ = norm(open(own, encoding='utf-8').read())
        if 'at 8:08 PM MT, Tue Dec 1, 2026' not in head_ or 'the one of 7:59 PM MT' not in head_:
            miss(n, '%s: the collator\'s list does not give 8:08 PM MT and the build of 7:59 PM MT as the lead\'s ruling and the row do' % what)
    if not os.path.exists(os.path.join(R7, 'look_diff_collator/K-FIELDS-mail29.md')):
        miss(n, '%s: the collator\'s own copy of the list is not where the row names it' % what)
    for bad in ('not yet on main, and the list', 'The second record is not yet on main'):
        if bad in line:
            miss(n, '%s: the row still says the second K record is not on main: %s' % (what, bad))
    notes.append('LR%s: %s: the second K record at %s, 480 files, on main; `K-FIELDS-mail29.md` not in that commit, as the row says; on main as the clone has it now: %s (not asked: the lead lays it with the plan\'s final push, ruled 10:43 AM MT, and the line ends with that ruling)' % (n, what, K2_COMMIT[:8], 'yes' if on_main else 'no'))

LANDINGS = ['4dae2c7efe2bb9baf2f46c0354f7788a1d632b5e', 'c672ecd2beece7fd2edb0c391d01dc02f809797a', 'd82c422af8f4ccaeae3025e36fedefcea50b448a',
            'cd42249ac064e5ebfae475a32db2662ae1201a0f', '94b6834ecfa74d20007649b260696de0e3173fe8', '519f7bb16442f5ca3a9921bd45dc3d75dbf8eb38',
            '07fa5d558ce133ab10c7be8602ca2bc365abc91d', 'e6d2e408d0a3f790a1b515763b91989a0baa53f9', '557948d64ac0be3454f7afd755d0516e9eef0a47',
            '8514252fe0ce8543da7299366419db09bc7fed97']      # Redraw Mend 3 and landings 19 to 22b (Mails 39 to 44), landings 23 to 26 (Mail 45)
def landings(n, line, what):
    """The landings after landing 18: each commit is in the repo, each the parent of the next, and the row gives, behind the
    commit, the second the repo dates it (Mountain Time), which is the second the reference chat's mail gives."""
    ok = 0
    for i_, c in enumerate(LANDINGS):
        r_ = subprocess.run(['git', '-C', REPO, 'log', '-1', '--format=%cd %P', '--date=format-local:%-I:%M:%S %p', c],
                            capture_output=True, text=True, env=dict(os.environ, TZ='America/Boise'))
        when = ' '.join(r_.stdout.split()[:2])
        if r_.returncode or not when:
            miss(n, '%s: a landing\'s commit is not in the repo: %s' % (what, c)); continue
        if not any((', %s MT' % when) in line[m_.end():m_.end() + 40] for m_ in re.finditer(c, line)):
            miss(n, '%s: the repo dates %s at %s MT and the row does not give that behind the commit' % (what, c[:8], when)); continue
        if i_ and LANDINGS[i_ - 1] not in r_.stdout:
            miss(n, '%s: %s does not stand on the landing before it' % (what, c[:8])); continue
        ok += 1
    notes.append('LR%s: %s: %d of %d commits of the landings after 18 are in the repo, each on the one before, each at the second the row gives' % (n, what, ok, len(LANDINGS)))

def also_points(n, line, what):
    """A ruling under also of which the lead named points for LR491 (ALSO_POINTS): each point stands in the ruling and has
    one sentence of its own in the row, `P2C-n (x) (Dec 1, <time> MT, written whole in LR<first>)`, once; the row gives no
    such sentence to another point, and a point named in passing is a point of the ruling. Part (26): the three mails are
    named with their files and each numbered point of a mail opens one line; the sentence Mail 23 took out of Mail 22 stands
    only as Mail 23 quotes it; Mail 24's answer is named if the lead's files hold it, and what the lead says to it is UNKNOWN."""
    ls = open(os.path.join(HERE, 'rulings', 'LR%s.md' % n), encoding='utf-8').read().split('\n')
    for k, points in ALSO_POINTS.items():
        text = read('integrate3/rulings_out/%s.md' % k)
        first = p2c_row.get(k, ('?', ''))[0]
        mt = re.match(r'%s \((\d{1,2}:\d\d [AP]M)\)' % re.escape(k), text)
        for x in points:
            if not re.search(r'(?m)^- \(%s\) ' % x, text):
                miss(n, '%s: %s has no (%s)' % (what, k, x))
            sent = '%s (%s) (Dec 1, %s MT, written whole in %s)' % (k, x, mt.group(1) if mt else '?', first)
            if line.count(sent) != 1:
                miss(n, '%s: the sentence on %s (%s) stands %d times, not once: %s' % (what, k, x, line.count(sent), sent))
        got = set(re.findall(re.escape(k) + r' \(([a-z]+)\) \(Dec 1, ', line))
        if got - set(points):
            miss(n, '%s: the row gives a sentence to %s (%s), which the lead did not name for it' % (what, k, ', '.join(sorted(got - set(points)))))
        for x in sorted(set(re.findall(re.escape(k) + r' \(([a-z]+)\)', line))):
            if not re.search(r'(?m)^- \(%s\) ' % x, text):
                miss(n, '%s: the row names %s (%s), which the ruling does not have' % (what, k, x))
    for k, groups in ALSO_ITEMS.items():
        text = read('integrate3/rulings_out/%s.md' % k)
        first = p2c_row.get(k, ('?', ''))[0]
        mt = re.match(r'%s \((\d{1,2}:\d\d [AP]M)\)' % re.escape(k), text)
        part_, file_ = ALSO_PART[k]
        row_file = os.path.join(R7, file_)
        head_ = '(%s) %s (%s). ' % (part_, k, mt.group(1) if mt else '?')
        if os.path.basename(file_) != first + '.md' or not os.path.exists(row_file) or not any(
                l.startswith(head_) for l in open(row_file, encoding='utf-8').read().split('\n')):
            miss(n, '%s: %s does not stand whole as part (%s) of %s in that row\'s own file' % (what, k, part_, first))
        if ('where the ruling stands whole as (%s)' % part_) not in norm(read(LOAD2[11])):
            miss(n, '%s: the lead\'s mail of 9:40 AM MT does not give part (%s) for %s' % (what, part_, k))
        tail = ' (%s, %s MT, written whole in %s as its part (%s))' % (day(k), mt.group(1) if mt else '?', first, part_)
        for x, grp in groups:
            if line.count('%s (%s) %s%s' % (k, x, grp, tail)) != 1:
                miss(n, '%s: the sentence on %s (%s) %s stands %d times, not once' % (what, k, x, grp, line.count('%s (%s) %s%s' % (k, x, grp, tail))))
            if ('(%s)' % grp.replace(' and ', ', ')) not in norm(read(LOAD2[11])):
                miss(n, '%s: the lead\'s mail of 9:40 AM MT does not name the items %s' % (what, grp))
        got = set(re.findall(re.escape(k) + r' \(([a-z]+)\) (\(\d+\)(?: (?:to|and) \(\d+\))?) \(%s, ' % day(k), line))
        if got != set(groups):
            miss(n, '%s: the row gives sentences to %s by other groups of items than the lead named: %s' % (what, k, sorted(got ^ set(groups))))
        if re.search(re.escape(k) + r' \([a-z]+\) \(%s, ' % day(k), line):
            miss(n, '%s: a sentence on %s names a point without its items' % (what, k))
        for x, a_, b_ in sorted(set(re.findall(re.escape(k) + r' \(([a-z]+)\)(?: \((\d+)\)(?: (?:to|and) \((\d+)\))?)?', line))):
            its = items_of(k, x)
            if not its or any(v_ and int(v_) not in its for v_ in (a_, b_)):
                miss(n, '%s: the row names %s (%s) (%s) (%s), which the ruling does not have' % (what, k, x, a_, b_))
    for g in MAILS_22_24 + MAILS_25_31:
        m_ = re.search(r'Mail (\d+), clock read (\d{1,2}:\d\d [AP]M) MT', read(g))
        no_, when = (m_.group(1), m_.group(2)) if m_ else ('?', '?')
        if len([l for l in ls if l.startswith('- Mail %s, %s MT (`research/round7/lead/%s`)' % (no_, when, g))]) != 1:
            miss(n, '%s: Mail %s is not named once with its time and its file: %s' % (what, no_, g))
        p_ = None
        for num_, let_ in re.findall(r'(?m)^(?:(\d+)\. |\(([a-z])\) )', read(g)):      # each numbered point, and each lettered one under it, opens one line
            p_ = num_ or p_
            head = '- Mail %s, %s. ' % (no_, p_) if num_ else '- Mail %s, %s (%s). ' % (no_, p_, let_)
            if len([l for l in ls if l.startswith(head)]) != 1:
                miss(n, '%s: a point of Mail %s does not open one line of the file: %s' % (what, no_, head.strip()))
    # every number of a line that opens with one of these sentences, or with a point of a mail, stands in what the line is written from:
    # the ruling's point and the other points, rulings and mails the line names; the mail itself; for a mail of the reference chat, its file
    def figures(s):
        return set(re.findall(r'(?<![\w.#/-])\d[\d,]*(?:\.\d+)?(?![\w])', bare(s)))
    def bare(s):        # a row's number, a ruling's, a part's, a date, a time, a mail's or a point's number is no figure
        return re.sub(r'LR\d+|P2C-\d+|\(\d+\)|Dec \d+, 2026|Dec \d+|\d{1,2}:\d\d(?::\d\d)? [AP]M|[Mm]ails? \d+(?:,? (?:to|and) \d+)*|points? \d+', ' ; ', s)
    def has(tok, src):
        return re.search(r'(?<![\w.#/-])' + re.escape(tok.rstrip(',')) + r'(?![\w])', src) is not None
    labelled = [0]
    lead_mails = {mail_no(g): read(g) for g in MAILS_22_24 + MAILS_25_31}      # both chats number their mails: a mail is read by its sender
    ref_mails = {}
    for g in MAILS_IN + MAILS_IN2:
        ref_mails[mail_no(g)] = ref_mails.get(mail_no(g), '') + ' ' + read(g)       # a mail in parts: its parts joined
    def named(l):       # the mails a line names by number, of either chat: `Mail 31`, `Mails 27 and 28`, `Mails 40 to 44`
        nos = set()
        for run in re.findall(r'Mails? ((?:\d+(?:,| and| to) )*\d+)', l):
            ns_ = [int(v_) for v_ in re.findall(r'\d+', run)]
            nos |= set(ns_)
            for a_, b_ in re.findall(r'(\d+) to (\d+)', run):
                nos |= set(range(int(a_), int(b_) + 1))
        return ' '.join(lead_mails.get(str(v_), '') + ' ' + ref_mails.get(str(v_), '') for v_ in sorted(nos))
    held, at26 = 0, min([i_ for i_, l in enumerate(ls) if l.startswith('(26) ')] or [len(ls)])
    for i_, l in enumerate(ls):
        src = None
        m_ = re.match(r'- (P2C-\d+) \(([a-z]+)\) \(Dec 1, ', l)
        if m_ and m_.group(1) in ALSO_POINTS:
            text = read('integrate3/rulings_out/%s.md' % m_.group(1))
            src = ' '.join(pt for x, pt in re.findall(r'(?m)^- \(([a-z]+)\) (.*)$', text) if re.search(r'\(%s\)' % x, l))
            for other in set(re.findall(r'P2C-\d+', l)) - {m_.group(1)}:
                f_ = os.path.join(LEAD, 'integrate3/rulings_out/%s.md' % other)
                src += ' ' + (open(f_, encoding='utf-8').read() if os.path.exists(f_) else '')
            src += ' ' + named(l)
        m_ = re.match(r'- Mail (\d+)[ ,]', l)                                           # a mail of the lead's
        if m_ and m_.group(1) in lead_mails and i_ > at26:
            src = lead_mails[m_.group(1)] + ' ' + named(l[m_.end():])       # the head's number is the lead's mail, not the reference chat's of that number
        m_ = re.match(r'- (?:Its |The reference chat\'s |What )Mail (\d+)[ ,]', l)      # a mail of the reference chat's
        if m_ and m_.group(1) in ref_mails and i_ > at26:
            src = ref_mails[m_.group(1)] + ' ' + named(l[m_.end():])
        # a sentence on a group of items of P2C-194, at a line's head or set behind a line: held to those items, to the other
        # items, rulings and mails it names, from where it begins to the line's end
        m_ = re.search(r'(?:^- |[.)] )(P2C-\d+) \(([a-z]+)\) \((\d+)\)(?: (?:to|and) \((\d+)\))? \(%s, ' % 'Dec 2', l)
        if m_ and m_.group(1) in ALSO_ITEMS:
            k = m_.group(1)
            l = l[m_.start():]
            src = its_ = ''
            for x, a_, b_ in re.findall(re.escape(k) + r' \(([a-z]+)\) \((\d+)\)(?: (?:to|and) \((\d+)\))?', l) + re.findall(
                    r'\bits \(([a-z]+)\) \((\d+)\)(?: (?:to|and) \((\d+)\))?', l):
                its = items_of(k, x)
                its_ += ' ' + ' '.join(its.get(v_, '') for v_ in range(int(a_), int(b_ or a_) + 1))
            src = its_
            for other in set(re.findall(r'P2C-\d+', l)) - {k}:
                f_ = os.path.join(LEAD, 'integrate3/rulings_out/%s.md' % other)
                src += ' ' + (open(f_, encoding='utf-8').read() if os.path.exists(f_) else '')
            src += ' ' + named(l)
            # MEASURED and STATED: behind each of the two words in the sentence, the first number or backticked word that the items
            # hold exactly once is found in the items; the label nearest before it there, or the first within 250 characters
            # behind it, is the same word. A STATED of the ruling cannot become a MEASURED of the row.
            def blank(s_):
                return re.sub(r'LR\d+|P2C-\d+|\(\d+\)|Dec \d+, 2026|Dec \d+|\d{1,2}:\d\d(?::\d\d)? [AP]M|[Mm]ails? \d+(?:,? (?:to|and) \d+)*|points? \d+', lambda q: ' ' * len(q.group(0)), s_)
            bl_, bi_ = blank(l), blank(its_)
            labs = [(q.start(), q.group(0)) for q in re.finditer(r'MEASURED|STATED', l)]
            for j_, (p_, w_) in enumerate(labs):
                for q in re.finditer(r'(?<![\w.#/-])\d[\d,]*(?:\.\d+)?(?![\w])|`[^`]+`', bl_[p_:labs[j_ + 1][0] if j_ + 1 < len(labs) else len(l)]):
                    at_ = [o for o in re.finditer(r'(?<![\w.#/-])' + re.escape(q.group(0).rstrip(',')) + r'(?![\w])', bi_)]
                    if len(at_) != 1:
                        continue
                    near = re.findall(r'MEASURED|STATED', its_[:at_[0].start()])[-1:] + re.findall(r'MEASURED|STATED', its_[at_[0].end():at_[0].end() + 250])[:1]
                    if w_ not in near:
                        miss(n, '%s: a sentence on %s says %s where the ruling\'s items say otherwise of: %s in: %s' % (what, k, w_, q.group(0), l[:50]))
                    labelled[0] += 1
                    break
        if src is None:
            continue
        held += 1
        for tok in sorted(figures(l)):
            if not has(tok, norm(src)):
                miss(n, '%s: a number stands in none of what its line is written from: %s in: %s' % (what, tok, l[:60]))
        for pair in sorted(set(re.findall(r'(?<![\w.#/-])\d+(?:,\d{3})*(?:\.\d+)? (?:[a-z]+ ){0,2}(?:of|on|in|x|by) (?:its |the )?\d+(?:,\d{3})*(?:\.\d+)?(?![\w])', bare(l)))):
            if pair not in norm(src):       # two numbers that stand together stand together in the source, in that order
                miss(n, '%s: two numbers stand together otherwise than in what their line is written from: %s in: %s' % (what, pair, l[:60]))
    for pair in sorted(set(re.findall(r'\d+ edge lines on \d+ of the \d+', line))):       # the key's line of (17) and P2C-193 (v) say it alike
        if pair not in norm(read('integrate3/rulings_out/P2C-193.md')):
            miss(n, '%s: the count of edge lines is not as P2C-193 (v) gives it: %s' % (what, pair))
    for g in MAILS_IN:
        if ('`research/round7/lead/%s`' % g) not in line:
            miss(n, '%s: a mail the lead\'s Mails 22 to 24 answer, or that answers them, is not named: %s' % (what, g))
    by_no = {}
    for g in MAILS_IN2:
        by_no.setdefault(mail_no(g), []).append(g)
    for no_, gs in sorted(by_no.items()):         # a mail in parts is named by its first and its last part
        for g in (gs[0], gs[-1]):
            if ('`research/round7/lead/%s`' % g) not in line:
                miss(n, '%s: a mail the lead\'s Mails 25 to 31 answer, or that answers them, is not named: %s' % (what, g))
        own = [l for l in ls if re.match(r'- (?:Its|The reference chat\'s) Mail %s \(' % no_, l)]
        if len(own) != 1:
            miss(n, '%s: the reference chat\'s Mail %s does not open one line of the file' % (what, no_))
        elif any(('`research/round7/lead/%s`' % g) not in own[0] for g in (gs[0], gs[-1])):
            miss(n, '%s: the line of the reference chat\'s Mail %s does not name its file, or its first and last part' % (what, no_))
    if line.count(REPLACED_22) != line.count('`%s`' % REPLACED_22) or line.count(REPLACED_22) != 1:
        miss(n, '%s: the sentence Mail 23 took out of Mail 22 stands other than once, as Mail 23 quotes it' % what)
    answered = 'Mail 24' in read(MAILS_IN[6])
    if NOT_ANSWERED in line or (answered and 'Mail 24 is answered by the reference chat\'s Mail 31' not in line):
        miss(n, '%s: Mail 31 answers Mail 24 and the row does not say so, or says it is not answered' % what)
    if NOT_RULED in line or 'load 3 stays the last load' not in norm(read('integrate3/rulings_out/P2C-194.md')) or 'P2C-193 (bf): load 3 stays the last load' not in line:
        miss(n, '%s: P2C-194 (f) (1) rules that load 3 stays the last load, and the row leaves it open or does not say it' % what)
    notes.append('LR%s: %s: %d points of %s, one sentence each with time and first row; %d groups of items of %s, one sentence each with day, time, first row and its part; the lead\'s Mails 22 to 31 by their points; the numbers of %d lines held to what each is written from; %d labels MEASURED or STATED of those sentences held to the items; Mail 31 answers Mail 24: %s' % (
        n, what, sum(len(v) for v in ALSO_POINTS.values()), ' and '.join(ALSO_POINTS), sum(len(v) for v in ALSO_ITEMS.values()), ' and '.join(ALSO_ITEMS), held, labelled[0], answered))

def check_whole(n, line):
    """The checks of the one-line row, run on the cells read back from rulings/LR<n>.md."""
    what = 'file'
    c = cells_of(n, line, what)
    if c is None:
        return
    no, point, ruling, why = c
    for name, cell in (('Point', point), ('Ruling', ruling), ('Why', why)):
        if not cell:
            miss(n, name + ' cell is empty')
    if not why.endswith(END):
        miss(n, 'file: Why does not end "%s"' % END)
    if not OPEN.match(why):
        miss(n, 'file: Why does not open "STATED by Project Planner in <file of rulings>, <date>, <time> MT (`research/round7/lead/<file>`, <part>), on ..."')
    if not why.endswith(UNKNOWN_LINE + ' ' + END):
        miss(n, 'file: Why does not close with the UNKNOWN line and the PROPOSAL line')
    style(n, line, what)
    for name, cell in (('Ruling', ruling), ('Why', why)):
        for num, unit in sorted(numbers(cell)):
            if not stands(num, unit, corpus):
                miss(n, 'file: %s: number not in the files: %s %s' % (name, num, unit))
    paths(n, line, what, corpus)
    # what the task and the lead's mail of 10:56 AM MT ask of LR491
    if STANDINS not in line:
        miss(n, 'file: does not name ' + STANDINS)
    for must in MY_P2C:
        if must not in line:
            miss(n, 'file: does not name ' + must)
        if p2c_row.get(must.split(' ')[0], ('', ''))[0] != 'LR491':
            miss(n, 'the map does not give %s to LR491' % must)
    mine = sorted(k for k, v in p2c_row.items() if v[0] == 'LR491')
    for k in mine:
        if k not in line:
            miss(n, 'file: the map gives %s to LR491 and the row does not name it' % k)
    notes.append('LR%s: the map gives LR491: %s' % (n, ', '.join(mine)))
    for url in re.findall(r'https://github\.com/\S+?/commit/[0-9a-f]+', drafts_raw):
        if url not in line:
            miss(n, 'file: a landing\'s commit link of the mails is missing: ' + url)
    changed_by(n, line, what)
    late(n, line, what)
    load2(n, line, what)
    p190(n, what)
    also_points(n, line, what)
    mail31(n, line, what)
    kfields(n, line, what)
    landings(n, line, what)
    # the parts run (1), (2), ... with no gap, and the row says how many
    heads = [int(x) for x in re.findall(r'(?m)^\((\d+)\) ', open(os.path.join(HERE, 'rulings', 'LR%s.md' % n), encoding='utf-8').read())]
    if heads != list(range(1, len(heads) + 1)):
        miss(n, 'file: the parts do not run 1 to %d: %s' % (len(heads), heads))
    words = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen',
             'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty']
    words += ['Twenty-' + x.lower() for x in words[1:10]] + ['Thirty']
    if len(heads) >= len(words) or (words[len(heads)] + ' parts.') not in ruling:
        miss(n, 'file: the row does not say "%s parts."' % (words[len(heads)] if len(heads) < len(words) else len(heads)))
    else:
        notes.append('LR%s: file: %d parts, and the row says so' % (n, len(heads)))
    # the counts of the order, counted here from the order file
    o = read(ORDER)
    c1 = len(re.findall(r'(?m)^### 1\.\d+ ', o)); c2 = len(re.findall(r'(?m)^### 2\.\d+ ', o))
    c3 = len(re.findall(r'(?m)^\| 3\.\d+ \|', o))
    icons = o[o.index('### Icons'):o.index('### Pieces with no clean crop')]
    ci = len([l for l in icons.split('\n') if l.startswith('|')]) - 2
    nl = len(o.rstrip('\n').split('\n'))
    for phrase, val, want in (('Priority 1, 14 entries', c1, 14), ('Priority 2, 13 entries', c2, 13),
                              ('a table of 35 rows', c3, 35), ('a table of 27 rows of icons', ci, 27),
                              ('(343 lines', nl, 343)):
        if val != want or phrase not in line:
            miss(n, 'count: "%s" is not in the row, or the order file gives %d' % (phrase, val))
        else:
            notes.append('LR%s: counted in the order file: %s' % (n, phrase))
    return heads

def read_file(n):
    """rulings/LR<n>.md back into (point, ruling, why): list marks and line ends taken off, nothing else."""
    p = os.path.join(HERE, 'rulings', 'LR%s.md' % n)
    if not os.path.exists(p):
        miss(n, 'rulings/LR%s.md is missing' % n); return None
    t = open(p, encoding='utf-8').read().split('\n')
    m = re.match(r'# LR%s\. (.+)$' % n, t[0])
    if not m:
        miss(n, 'file: first line is not "# LR%s. <title>"' % n); return None
    try:
        r, w = t.index('## Ruling'), t.index('## Why')
    except ValueError:
        miss(n, 'file: `## Ruling` or `## Why` is missing'); return None
    between = [l for l in t[1:r] if l.strip()]
    if between != [build_rows.SENTENCE % int(n)]:
        miss(n, 'file: between the title and `## Ruling` stands something other than the one sentence')
    if t.count('## Ruling') != 1 or t.count('## Why') != 1 or any(l.startswith('#') for l in t[1:r] + t[r + 1:w] + t[w + 1:]):
        miss(n, 'file: a head other than the title, `## Ruling` and `## Why`')
    def back(lines):
        return ' '.join((l[2:] if l.startswith('- ') else l).strip() for l in lines if l.strip())
    # every numbered part is a block of its own: a blank line before and after its head
    for i, l in enumerate(t):
        if re.match(r'\(\d+\) ', l) and r < i < w and not (t[i - 1] == '' and t[i + 1] == ''):
            miss(n, 'file: part %s is not a block of its own' % l[:5])
    return m.group(1), back(t[r + 1:w]), back(t[w + 1:])

def check_summary(n, line, whole_line, heads):
    what = 'table row'
    c = cells_of(n, line, what)
    if c is None:
        return
    no, point, summary, why = c
    wc = cells_of(n, whole_line, 'file')
    if point != wc[1]:
        miss(n, 'table row: the Point cell is not the file\'s title')
    if len(summary) > SUMMARY_MAX:
        miss(n, 'table row: the summary is %d characters, over %d' % (len(summary), SUMMARY_MAX))
    else:
        notes.append('LR%s: table row: summary %d characters; the line %d' % (n, len(summary), len(line)))
    if len(line) > LONG:
        miss(n, 'table row: the line is %d characters, over %d' % (len(line), LONG))
    ptr = POINTER % n
    if not summary.endswith(ptr):
        miss(n, 'table row: the summary does not end "%s"' % ptr)
    if not why.endswith(UNKNOWN_LINE + ' ' + END + ' ' + ptr):
        miss(n, 'table row: Why does not end with the UNKNOWN line, the PROPOSAL line and the pointer')
    if not OPEN.match(why):
        miss(n, 'table row: Why does not open "STATED by Project Planner in ..."')
    style(n, line, what)
    paths(n, line, what, whole_line)
    # every part of the file, in the file's order
    got = [int(x) for x in re.findall(r'(?<![\w)] )\((\d+)\)(?=[ ,])', summary) if int(x) in (heads or [])]
    seen = []
    for x in got:
        if x not in seen:
            seen.append(x)
    if seen != (heads or []):
        miss(n, 'table row: the summary does not name every part in the file\'s order: %s' % seen)
    else:
        notes.append('LR%s: table row: the summary names parts 1 to %d in order' % (n, len(seen)))
    # names, numbers, times and row numbers of the table row all stand in the file
    for name, cell in (('summary', summary), ('Why', why)):
        for num, unit in sorted(numbers(cell)):
            if not stands(num, unit, whole_line):
                miss(n, 'table row: %s: number not in the file: %s %s' % (name, num, unit))
        for tok in sorted(set(re.findall(r'LR\d+|P2C-\d+(?: \([a-z]+\))?|\b\d+ (?:entries|rows|parts)\b', cell))):
            if tok not in whole_line and tok != 'LR%s' % n:
                miss(n, 'table row: %s: not in the file: %s' % (name, tok))
        for mm in TIME.finditer(cell):
            if mm.group(1) not in whole_line:
                miss(n, 'table row: %s: time not in the file: %s' % (name, mm.group(1)))
    for must in MY_P2C:
        if must not in line:
            miss(n, 'table row: does not name ' + must)
    if STANDINS not in summary:
        miss(n, 'table row: the summary does not name ' + STANDINS)
    for s_ in build_rows.REFUSED.get(int(n), []):
        if s_ in line:
            miss(n, 'table row: a sentence a later ruling took out still stands: %s' % s_[:80])
    for k in LATE_ALSO + LATE_LETTERS + LATE_WHOLE:
        if k not in line:
            miss(n, 'table row: does not name ' + k)

# ---- run
lines = open(os.path.join(HERE, 'rows.md'), encoding='utf-8').read().split('\n')
if lines and lines[-1] == '':
    lines = lines[:-1]
got = []
for line in lines:
    m = re.match(r'\| LR(\d+) \|', line)
    n = m.group(1) if m else '?'
    if not m:
        miss(n, 'line does not start "| LR<n> |": ' + line[:60]); continue
    got.append(int(n))
    src = build_rows.source(int(n))
    built = '| LR%s | %s | %s | %s |' % (n, build_rows.cell(src['POINT']), build_rows.cell(src['RULING']), build_rows.cell(src['WHY']))
    back = read_file(n)
    if back is None:
        continue
    whole_line = '| LR%s | %s | %s | %s |' % ((n,) + back)
    if whole_line != built:
        miss(n, 'file: its words are not the words of the row as built from src/LR%s.txt' % n)
    else:
        notes.append('LR%s: file: %d characters as one line, word for word the row as built' % (n, len(whole_line)))
    if len(built) <= LONG:
        miss(n, 'the row is %d characters, not over %d: it does not take the file form' % (len(built), LONG))
    heads = check_whole(n, whole_line)
    if line != '| LR%s | %s | %s | %s |' % (n, build_rows.cell(src['POINT']), build_rows.cell(src['SUMMARY']), build_rows.cell(src['WHYSUM'])):
        miss(n, 'table row: not the row build_rows.py writes from src/LR%s.txt' % n)
    check_summary(n, line, whole_line, heads)

# ---- notes.json: the notes this row puts on old rows (P2C-135 names some; the others are the writer's)
import glob, json
def note_check():
    p = os.path.join(HERE, 'notes.json')
    if not os.path.exists(p):
        return 0
    old_rows = {}
    for l in show('game-plan/LEAD-RULINGS.md').split('\n'):
        mm = re.match(r'\| (LR\d+) \|', l)
        if mm and len(l.split('|')) == 6:
            old_rows[mm.group(1)] = l
    for f in sorted(glob.glob(os.path.join(R7, '*', 'rows.md'))):      # the first set, LR333 to LR477
        for l in open(f, encoding='utf-8').read().split('\n'):
            mm = re.match(r'\| (LR\d+) \|', l)
            if mm and mm.group(1) not in old_rows:
                old_rows[mm.group(1)] = l
    # the rows of this round as their writers closed them (LR478 on): a table row, or the row whole in a file
    for f in sorted(glob.glob(os.path.join(R7, '*', 'close', 'rulings', 'LR*.md'))):
        k = os.path.basename(f)[:-3]
        if k != 'LR491' and k not in old_rows:
            old_rows[k] = ' '.join((l[2:] if l.startswith('- ') else l).strip() for l in open(f, encoding='utf-8').read().split('\n') if l.strip())
    whole = ' '.join(l[2:] if l.startswith('- ') else l for l in
                     open(os.path.join(HERE, 'rulings', 'LR491.md'), encoding='utf-8').read().split('\n') if l.strip())
    seen = set()
    ns = json.load(open(p, encoding='utf-8'))
    for k, x in enumerate(ns, 1):
        tag = 'notes.json %d (%s)' % (k, x.get('row'))
        if sorted(x) != ['by', 'from', 'note', 'old', 'row', 'where']:
            miss(491, tag + ': fields are not row, by, where, note, old, from'); continue
        row, note = x['row'], x['note']
        if row in seen:
            miss(491, tag + ': a second note for the same old row')
        seen.add(row)
        if row in WITHDRAWN_NOTES:
            miss(491, tag + ': a note for this row was withdrawn (P2C-178 (e))'); continue
        if row not in old_rows or not (95 <= int(row[2:]) <= 515) or row == 'LR491':
            miss(491, tag + ': the row is not one of LR95 to LR515 that I can read'); continue
        if x['where'] != 'head' or not x['by'].startswith('LR491'):
            miss(491, tag + ': where is not head, or by is not LR491')
        if not re.match(r'\((Read with|Changed by) LR491[^:]* of Dec 1, 2026[^:]*: ', note) or not note.endswith('.)'):
            miss(491, tag + ': the note does not open "(Read with LR491 ... of Dec 1, 2026 ...: " or "(Changed by LR491 ...", or does not end ".)"')
        if note.count('(') != note.count(')') or note.count('`') % 2:
            miss(491, tag + ': brackets or code marks do not pair')
        for ch in '|"\n\t\u2014\u2013!*':
            if ch in note:
                miss(491, tag + ': a character the rows do not take: %r' % ch)
        if BANNED.search(note) or 'UTC' in note or '->' in note:
            miss(491, tag + ': a banned word, UTC or an arrow')
        if not x['old']:
            miss(491, tag + ': no words of the old row')
        for o in x['old']:
            if o not in old_rows[row]:
                miss(491, tag + ': words the note answers are not in the old row: ' + o[:70])
        # what the note says stands in the row whole: its part numbers, numbers, times, names and row numbers
        for part in re.findall(r'\((\d+)\)(?:\(([a-z])\))?', x['by']):
            if not re.search(r'(?:^| )\(%s\) ' % part[0], whole):
                miss(491, tag + ': LR491 has no part (%s)' % part[0])
        for num, unit in sorted(numbers(note)):
            if not stands(num, unit, whole) and not any(stands(num, unit, o) for o in x['old']):
                miss(491, tag + ': number not in the file: %s %s' % (num, unit))
        for mm in TIME.finditer(note):
            if mm.group(1) not in whole or not mm.group(2).startswith(' MT'):
                miss(491, tag + ': time not in the file, or without MT: ' + mm.group(1))
        for bt in re.findall(r'`([^`]+)`', note):
            if bt not in whole:
                miss(491, tag + ': words in code marks not in the file: ' + bt)
        for tok in sorted(set(re.findall(r'LR\d+|P2C-\d+(?: \([a-z]+\))?|\d+, \d+, \d+', note))):
            # the row writes a ruling's points (a), (b) under the ruling's name in part (18): the name must stand,
            # and the letter must be a point of that part
            base = re.match(r'(P2C-\d+) \(([a-z]+)\)$', tok)
            if base and base.group(1) in whole and re.search(r'(?:^| )\(%s\) ' % base.group(2), whole):
                continue
            if tok not in whole and tok != row:
                miss(491, tag + ': not in the file: ' + tok)
        notes.append('%s: old words found in %s; names, numbers, times and row numbers stand in rulings/LR491.md' % (tag, row))
    return len(ns)
n_notes = note_check()

if got != WANT:
    miss('?', 'row numbers are %s, wanted %s' % (got, WANT))
if sorted(os.listdir(os.path.join(HERE, 'rulings'))) != ['LR%d.md' % x for x in WANT]:
    miss('?', 'rulings/ holds something other than %s' % ['LR%d.md' % x for x in WANT])
for x in notes:
    print('NOTE ' + x)
for x in misses:
    print('MISS ' + x)
print('%d rows, %d files, %d notes for old rows, %d misses, %d notes of the check' % (len(got), len(os.listdir(os.path.join(HERE, 'rulings'))), n_notes, len(misses), len(notes)))
sys.exit(1 if misses else 0)
