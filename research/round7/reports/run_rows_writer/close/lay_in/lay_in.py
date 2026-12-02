#!/usr/bin/env python3
"""Lays the lead's corrections 2 to 5 (P2C-146, P2C-148, P2C-149, P2C-150), the answers of P2C-152 and, at the ninth build,
the corrections 6 (P2C-157) with the lead's mail of 1:22 PM MT into the source of row LR513. Reads lay_in/40_stores.sixth_build.txt (the source as it stood at the sixth build) and the five ruling
files; writes src/40_stores.txt. The words of the corrections are cut out of the ruling files by this script, not typed
again, so that they stand letter for letter; what is reworded ("I", "my", a short path) is listed below, one pair each.
Run again any time: the result is the same file. Standard library only.

Usage: python3 lay_in/lay_in.py
"""
import os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
CLOSE = os.path.dirname(HERE)
OUT = '/home/user/workspace/dk_decisions/round7/lead/integrate3/rulings_out/'
BASE = os.path.join(HERE, '40_stores.sixth_build.txt')

def letter(n, x):
    """The words of letter (x) of P2C-<n>, without the list mark and the letter."""
    for l in open(OUT + 'P2C-%d.md' % n, encoding='utf-8').read().split('\n'):
        if l.startswith('- (%s) ' % x):
            return l[len('- (%s) ' % x):].strip()
    raise SystemExit('no letter (%s) in P2C-%d' % (x, n))

def cut(text, start, end):
    """From the first start through the first end after it, both included."""
    a = text.find(start)
    if a == -1:
        raise SystemExit('not found: %s' % start)
    b = text.find(end, a)
    if b == -1:
        raise SystemExit('not found after its start: %s' % end)
    return text[a:b + len(end)]

def rw(text, old, new):
    if text.count(old) != 1:
        raise SystemExit('stands %d times, not once: %s' % (text.count(old), old))
    return text.replace(old, new)

# ---- the letters, with the rewordings
A = letter(146, 'a'); B = letter(146, 'b'); C = letter(146, 'c'); D = letter(146, 'd'); E = letter(146, 'e')
F = letter(146, 'f'); G = letter(146, 'g'); H = letter(146, 'h'); I = letter(146, 'i')
G = rw(G, 'what I told Brandon at about 10:29 AM MT', 'what the lead told Brandon at about 10:29 AM MT')
G = rw(G, "on `SCREENS-run.md` line 1090", "on `game-plan/SCREENS-run.md` line 1090")
H = rw(H, 'C11 is taken as mine:', "C11 is taken as the lead's:")
H = rw(H, 'as my starting line of this morning', "as the lead's starting line of this morning")
A8 = letter(148, 'a'); B8 = letter(148, 'b'); C8 = letter(148, 'c')
B8 = rw(B8, 'The time of my sentence', "The time of the lead's sentence")
C8 = rw(C8, 'stood on my word.', "stood on the lead's word.")
A9 = letter(149, 'a'); B9 = letter(149, 'b'); C9 = letter(149, 'c'); D9 = letter(149, 'd')
B9 = rw(B9, 'by my arithmetic:', "by the lead's arithmetic:")
A0 = letter(150, 'a'); B0 = letter(150, 'b')
A0 = rw(A0, "S4's words were mine and wrong:", "S4's words were the lead's and wrong:")

a_first = cut(A, 'All seven faults', "cures.")
a_A1 = cut(A, 'A1 changes', 'Dec 1, 2026).')
a_A3 = cut(A, 'A3 changes', 'version 1.1.')
a_A7 = cut(A, 'A7: ', 'on the day.')
assert ' '.join([a_first, a_A1, a_A3, a_A7]) == A
f_first = cut(F, 'B5, B6', 'are taken.')
f_B5 = cut(F, 'B5: ', 'tax forms.')
f_B6 = cut(F, 'B6: ', 'else UNKNOWN.')
f_B7 = cut(F, 'B7: ', 'not personalised).')
f_B8 = cut(F, 'B8: ', 'asks for one.')
f_B11 = cut(F, 'B11: ', 'in phases).')
f_B12 = cut(F, 'B12: ', 'two tries.')
f_B13 = cut(F, 'B13: ', 'wide hold.')
f_B14 = cut(F, 'B14: ', 'are added.')
assert ' '.join([f_first, f_B5, f_B6, f_B7, f_B8, f_B11, f_B12, f_B13, f_B14]) == F
g_C2 = cut(G, 'C2: ', 'first build.')
g_C5 = cut(G, 'C5: ', 'could not open).')
g_C6 = cut(G, 'C6: ', 'optional ad").')
g_C78 = cut(G, 'C7 and C8', 'carried.')
g_C9 = cut(G, 'C9: ', 'what it states.')
g_C10 = cut(G, 'C10: ', 'section 16)."')
assert ' '.join(['The differences.', g_C2, g_C5, g_C6, g_C78, g_C9, g_C10]) == G
h_head = cut(H, 'What the writer', 'the ruling.')
h_C11 = cut(H, 'C11 is', 'start again.')
h_rest = cut(H, 'C12: ', 'of S24.')
assert ' '.join([h_head, h_C11, h_rest]) == H

# ---- the source as it stood, and the changes to it
lines = open(BASE, encoding='utf-8').read().split('\n')

def find(prefix):
    hits = [i for i, l in enumerate(lines) if l.startswith(prefix)]
    if len(hits) != 1:
        raise SystemExit('%d lines open with: %s' % (len(hits), prefix))
    return hits[0]

def mend(prefix, old, new):
    i = find(prefix)
    if lines[i].count(old) != 1:
        raise SystemExit('stands %d times in its line: %s' % (lines[i].count(old), old))
    lines[i] = lines[i].replace(old, new)

def after(prefix, new):
    """Puts the paragraphs of new after the line that opens with prefix."""
    i = find(prefix)
    lines[i + 1:i + 1] = new

# the head of the Ruling
after("The lead's ruling on the stores part of the plan, S1 to S24", [
    "The lead's corrections 2 to 5, of Dec 1, 2026, are laid in the same way, each under the point it mends and named by its number and letter (P2C-152 (h), 12:47 PM MT): P2C-146 (a) to (i), of 12:20 PM MT; P2C-148 (a) to (c), of 12:37 PM MT; P2C-149 (a) to (d), of 12:43 PM MT; P2C-150 (a) and (b), of 12:44 PM MT. In them the file is `game-plan/STORES.md`, a section or a step with a number is a section or a step of that file, the writer is the store plan writer, who wrote it, and the checker is the store plan checker, who read it; A1 to A7, B1 to B14, C1 to C14 and D1 to D9 are the checker's findings, by their names in `research/round7/reports/store_plan_checker/CHECK.md`.",
    "Where they stand. P2C-146: (a) under S7 (its first sentence and A3) and S21 (A1 and A7); (b) and (c) under S24, with a pointer under S14; (d) and (e) under S2; (f) under S7 (its first sentence, B11 and B12), S12 (B7), S14 (B5, B6 and B14), S21 (B13) and S22 (B8); (g) under S5 (C5), S7 (C6), S12 (C7 and C8), S18 (C2), S23 (C10) and, in the Why cell, S9 (C9); (h) under S8 (C11) and S23 (C12, C13 and C14, with pointers under S14 and S24); (i) whole under S15, where its D3 falls. P2C-148: (a) under S22, (b) under S7, (c) under S2. P2C-149: (a) under S24, (b) under S21, (c) under S2, (d) under S22. P2C-150: (a) under S4, (b) under S18.",
    "Where two of them speak of one thing, the later one is given as what stands and the earlier as what it changed (P2C-152 (h)): the pages' host under S22 (GitHub Pages first, as a decision he can turn), the measured cap under S4 (the event cap), and the time of the lead's sentence on the ad under S7. The lead's answers to the run rows writer's points on P2C-142 are laid in too: (a) and (d) under S23, (c) under S6 and S23, (e) under S21 and (f) under S24, each named there; by P2C-152 (b) every plan file is named by its path in the repo, which mends the short names that stood under S2, S5, S13 and S18.",
    "`game-plan/STORES.md` is the plan's text for stage 2; where this row and that file differ in a detail, the file is the later (P2C-152 (h)).",
])

# S2: the road
after('7. Packs: thought up with him', [
    "Changed by P2C-146 (d), which orders anew what steps 3 and 4 hold. " + D,
    "Added by P2C-146 (e). " + E,
    "Added to P2C-146 (d) and (e) by P2C-148 (c). " + C8,
    "Added to P2C-146 (d) by P2C-149 (c). " + C9,
])

mend('7. Packs: thought up with him', 'is written in `STORES.md` so that', 'is written in `game-plan/STORES.md` so that')

# S4: the measured cap
mend('What runs: the densest scene', 'the phone crowd cap of 150 (`BALANCE.md`), every effect, the sound on.',
     'the event cap, every effect, the sound on (the cap as corrected by P2C-150 (a), which stands below).')
after('Which phones: UNKNOWN until Brandon says', [
    "Corrected by P2C-150 (a), which is what stands; what it changed is the cap that S4 named, the phone's ordinary crowd cap. " + A0,
])

# S5: the path, and "both baselines"
mend('(5) S5.', '`BALANCE.md` lines 299 to 301', '`game-plan/BALANCE.md` lines 299 to 301')
after('(5) S5.', [
    "Added by P2C-146 (g), the differences. " + g_C5,
])

# S6: one answer, one wording
mend('One doorway for the phone:', 'In the browser each does nothing or answers no.',
     'In the browser each answers `not on offer`, as the one implementation behind the doorway does in version 1.0 (one answer, one wording: mended by P2C-152 (c)).')

# S7
after('Added by P2C-142 (b). Why a seam is not', [
    "The time of that sentence, by P2C-148 (b), which is what stands. " + B8 + " What it corrected, in P2C-146 (g): " + g_C6,
    "Added by P2C-146 (a). " + a_first + " " + a_A3,
    "Added by P2C-146 (f). " + f_first + " " + f_B11 + " " + f_B12,
])

# S8
after('(8) S8.', [
    "Added by P2C-146 (h). " + h_C11,
])

# S12
after('(12) S12.', [
    "Added by P2C-146 (f). " + f_B7,
    "Added by P2C-146 (g). " + g_C78 + " In the checker's file C7 is S12's sentence on the cost of the first press and C8 is S20's sentence on the rating that is expected; carried says that `game-plan/STORES.md` now holds both.",
])

# S13: the path
mend('(13) S13.', '(`GAME-PLAN-catalogue.md` line 168)', '(`game-plan/GAME-PLAN-catalogue.md` line 168)')

# S14
after('Added by P2C-142 (h), which takes the store plan writer', [
    "Added by P2C-146 (f). " + f_B5 + " " + f_B6 + " " + f_B14,
    "The third way of P2C-146 (b) and his address on a personal Google account of P2C-149 (a) stand under S24, as P2C-152 (f) has it; the company's form of P2C-146 (h) C14 stands under S23.",
])

# S15
after('(15) S15.', [
    "Added by P2C-146 (i). " + I,
])

# S18
mend("Android's Back on the Title hands to the system", '(`GAME-PLAN-exact-rules.md` line 149', '(`game-plan/GAME-PLAN-exact-rules.md` line 149')
after('Added by P2C-142 (h) and (i). Google', [
    "Added by P2C-146 (g). " + g_C2,
    "Added by P2C-150 (b). " + B0,
])

# S21
after('Added by P2C-142 (h). The iPhone', [
    "Changed by P2C-146 (a), which changes P2C-142 (h) above and S21; S21's sentence on 1179 by 2556 px stands (P2C-152 (e)). " + a_A1 + " " + a_A7,
    "Added by P2C-146 (f). " + f_B13,
    "Added by P2C-149 (b). " + B9,
])

# S22: the pages' host, the later first
after('(22) S22.', [
    "The pages' host, by three rulings; the last is what stands. By P2C-149 (d): " + D9,
    "What P2C-149 (d) changed, P2C-148 (a): " + A8,
    "What P2C-148 (a) changed in its host, and what stands in its other words, P2C-146 (f): " + f_B8,
])

# S23
after('The plan\'s words that say the game is a browser game only', [
    "By P2C-152 (a), `PLAN.md` lines 90 to 101 stands as the span: four lines inside it are edited (ST-001, ST-002, ST-003 and ST-025 of the store plan writer's list) and the others stay as the record they are; S1's sentence names line 101 alone, as P2C-142 (a) has it. By P2C-152 (d), the notes on LR5 and LR61 are the store plan writer's edits ST-023 and ST-024, which were checked with `game-plan/STORES.md`.",
])
after('Added by P2C-142 (g). What the ruling leaves unruled', [
    "Added by P2C-146 (g). " + g_C10,
    "Added by P2C-146 (h). " + h_head + " " + h_rest,
])
mend("The showcase's screens do not change:", 'with the seam behind it answering no.',
     'with the seam behind it answering `not on offer` (the wording as mended by P2C-152 (c)).')

# S24
after('Added by P2C-142 (d). S24', [
    "Added to the trader question of S24's clause by two rulings, given here after S24 as P2C-152 (f) has it. By P2C-146 (b): " + B,
    "By P2C-149 (a): " + A9,
    "Added by P2C-146 (c). " + C,
    "ST-003 gains the lawyer question of S24 by P2C-146 (h) C14, which stands under S23.",
])

# ---- the Why cell
after('The corrections, P2C-142, 11:57 AM MT', [
    "The corrections 2, P2C-146, 12:20 PM MT, Dec 1, 2026 (`research/round7/lead/integrate3/rulings_out/P2C-146.md`), are on the checker's findings on `game-plan/STORES.md`: the store plan checker's `research/round7/reports/store_plan_checker/CHECK.md`, sections A to E read whole by Project Planner, the table of links not; the writer's `research/round7/reports/store_plan_writer/READING.md` (d) and (e) read by Project Planner; `game-plan/STORES.md` section 3 read by Project Planner.",
    "The corrections 3, P2C-148, 12:37 PM MT, Dec 1, 2026 (`research/round7/lead/integrate3/rulings_out/P2C-148.md`), are on where the three pages live, a time, and two things that stood on the lead's word: the store plan writer's mail on P2C-146, which reached the lead between 12:35 and 12:37 PM MT (after P2C-141 was laid and before this ruling was), read by Project Planner; `game-plan/STORES.md` lines 70, 71, 116 and 428 to 433 as mended, read by Project Planner; no page opened by Project Planner.",
    "The corrections 4, P2C-149, 12:43 PM MT, Dec 1, 2026 (`research/round7/lead/integrate3/rulings_out/P2C-149.md`), are on the checker's second read, and the host after the writer's look: the store plan checker's mail on its `research/round7/reports/store_plan_checker/CHECK2.md` and the store plan writer's mail on P2C-148, both of which reached the lead after P2C-148 was laid; that file of the checker not opened by Project Planner; no page opened by Project Planner.",
    "The corrections 5, P2C-150, 12:44 PM MT, Dec 1, 2026 (`research/round7/lead/integrate3/rulings_out/P2C-150.md`), are that the measurement runs the event cap, and two small things: the store plan checker's second mail on its `research/round7/reports/store_plan_checker/CHECK2.md`, findings 4 and 5, which reached the lead after P2C-149 was laid; `game-plan/STORES.md` section 5 as mended and `game-plan/BALANCE.md` lines 297 to 301 read by Project Planner.",
    "The lead's answers to the run rows writer's eight points on P2C-142, with what the row takes of the later corrections, are P2C-152, 12:47 PM MT, Dec 1, 2026 (`research/round7/lead/integrate3/rulings_out/P2C-152.md`). All five are the lead's PROPOSAL, as the ruling is. The row takes the letters that P2C-152 (h) lists and no others: P2C-146 (j), P2C-148 (d), P2C-149 (e) and P2C-150 (c) are not in it.",
])
mend('S5. A port to a game engine is what both baselines did.', 'S5. A port to a game engine is what both baselines did.',
     'S5. A port to a game engine is what both baselines did. (Withdrawn by P2C-146 (g) C5, which stands in the Ruling cell under S5.)')
mend('STATED: Apple\'s guideline 2.5.19, new on Oct 16, 2026:', 'So the ad cannot sit switched off in 1.0 and be turned on from afar.',
     'So the ad cannot sit switched off in 1.0 and be turned on from afar. (The words "new on" are changed by P2C-146 (a) A3, which stands in the Ruling cell under S7; the decision is not.)')
after('S9. Baseline, STATED: Vampire Survivors on phones', [
    "S9, by P2C-146 (g). " + g_C9,
])

# ---- the summary row
mend('A summary; it rules nothing by itself.', 'The corrections P2C-142 (a) to (i) are laid in under the points they mend.',
     'The corrections P2C-142 (a) to (i) are laid in under the points they mend, and so are corrections 2 to 5 (P2C-146, P2C-148, P2C-149 and P2C-150).')
mend('A summary; it rules nothing by itself.', 'S4: measured early on real phones.', 'S4: measured early on real phones, at the event cap.')


# ==== the ninth build: the lead's mail of 1:22 PM MT, Dec 1, 2026 (lay_in/lead_mail_1322.txt)
# P2C-157 (corrections 6), P2C-148 (d), the two lines of B14 written out, the Point.
def pieces(n, x):
    """The letter cut as the check cuts it: after . : ; ? ! and a space. Bold marks taken off."""
    t = letter(n, x).replace('**', '')
    p = re.split(r'(?<=[.:;?!])\s+', t)
    assert ' '.join(p) == t
    return p

def run(p, a, b):
    """Pieces a to b of a letter, counted from 1."""
    return ' '.join(p[a - 1:b])

def link_out(piece, old, new):
    """Takes a link out of a piece that stands in the Ruling; gives the piece and the link."""
    m = re.search(r'\[[^\]]+\]\(https?://[^)\s]+\)', old)
    return rw(piece, old, new), m.group(0)

pa, pb, pe, pg = pieces(157, 'a'), pieces(157, 'b'), pieces(157, 'e'), pieces(157, 'g')
assert (len(pa), len(pb), len(pe), len(pg)) == (13, 23, 7, 15)
C7 = letter(157, 'c'); D7 = letter(157, 'd'); F7 = letter(157, 'f'); H7 = letter(157, 'h')
D8 = letter(148, 'd')

a05, a05_link = link_out(pa[4], '(STATED, read by me, [Android Developers, Sign your app](https://developer.android.com/studio/publish/app-signing)).',
                         '(STATED, read by the lead: Android Developers, Sign your app; the link stands in the Why cell under S2).')
a_why = rw(run(pa, 11, 13), 'read by me:', 'read by the lead:')
b16, b16_link = link_out(pb[15], '(STATED, read by me, [Android Developers, Alternative distribution options](https://developer.android.com/distribute/marketing-tools/alternative-distribution)).',
                         '(STATED, read by the lead: Android Developers, Alternative distribution options; the link stands in the Why cell under S2).')
b_adb = rw(run(pb, 3, 7), 'STATED, read by me:', 'STATED, read by the lead:')
e02 = rw(pe[1], '`STORES.md` gives', '`game-plan/STORES.md` gives')
e04, e04_link = link_out(pe[3], '(STATED, [Apple, Screenshot specifications](https://developer.apple.com/help/app-store-connect/reference/screenshot-specifications), read by me at about 1:18 PM MT through a page fetch, not a stored copy)',
                         '(STATED: Apple, Screenshot specifications, read by the lead at about 1:18 PM MT through a page fetch, not a stored copy; the link stands in the Why cell under S21)')
pf = pieces(157, 'f')
assert len(pf) == 8 and pf[2].startswith('The inner display is a window of the iPad family') and pg[10].startswith('Before 1.1 the store chat asks')
f08 = rw(pf[7], "`STORES.md`'s sentence", "`game-plan/STORES.md`'s sentence")

# P2C-158 (corrections 7), by the lead's mail of 1:34 PM MT (lay_in/lead_mail_1334.txt): it amends P2C-157 (g) and mends the letter of P2C-157 (f).
# The row no longer carries P2C-157 (g)'s sentence "Before 1.1 the store chat asks ..." (pg[10]) nor P2C-157 (f)'s sentence on the inner display (pf[2]).
qb, qc, qf = pieces(158, 'b'), pieces(158, 'c'), pieces(158, 'f')
assert (len(qb), len(qc), len(qf)) == (6, 5, 5)
D58 = letter(158, 'd'); E58 = letter(158, 'e'); G58 = letter(158, 'g'); H58 = letter(158, 'h')
I58 = rw(rw(letter(158, 'i'), '`STORES.md` line 438', '`game-plan/STORES.md` line 438'), 'by me at about 1:18 PM MT', 'by the lead at about 1:18 PM MT')
c05_58, c05_58_link = link_out(qc[4], '([Required information to create a Play Console developer account](https://support.google.com/googleplay/android-developer/answer/13628312?hl=en), read by me).',
                               '(Required information to create a Play Console developer account, read by the lead; the link stands in the Why cell under S24).')
b_why_58 = rw(rw(rw(run(qb, 2, 6), 'not by me).', 'not by the lead).'), 'read by me:', 'read by the lead:'), '`STORES.md` row A25', '`game-plan/STORES.md` row A25')
f_why_58 = rw(run(qf, 1, 5), 'That is my inference;', "That is the lead's inference;")
g15 = rw(pg[14], 'softened `FINDINGS.md` and row A17', 'softened `research/round7/reports/google_play_researcher/FINDINGS.md` and row A17')

# the two lines of B14, cut out of the checker's file
CHECK = '/home/user/workspace/dk_decisions/round7/store_plan_checker/CHECK.md'
b14 = [l for l in open(CHECK, encoding='utf-8').read().split('\n') if l.startswith('B14. ')]
assert len(b14) == 1
b14 = b14[0]
b14_1 = cut(b14, 'Apple asks for "an Apple Account', 'to enrol')
b14_2 = cut(b14, 'Apple on the D-U-N-S number: "', 'this waiting period."')
b14_3 = cut(b14, 'which stands against paying', 'for speed')
b14_l1 = cut(b14, '[Apple, enrol page](', ')')
b14_l2 = cut(b14, '[Apple, D-U-N-S Number](', ')')

# ---- the Point and the summary row: the notes on LR5 and LR61 are not this row's
mend('The stores: the road from the finished showcase', 'LR5 and LR61 take notes (S23).',
     "The notes on LR5 and LR61 are the store plan writer's edits ST-023 and ST-024, not notes of this row (S23; P2C-152 (d)).")
mend('A summary; it rules nothing by itself.', '`ST-001` on; LR5 and LR61 take notes; what waits',
     "`ST-001` on, the notes on LR5 and LR61 among them as ST-023 and ST-024; what waits")
mend('A summary; it rules nothing by itself.', 'corrections 2 to 5 (P2C-146, P2C-148, P2C-149 and P2C-150)',
     'corrections 2 to 7 (P2C-146, P2C-148, P2C-149, P2C-150, P2C-157 and P2C-158)')

# ---- the head of the Ruling
mend("Where they stand. P2C-146: (a) under S7", 'P2C-148: (a) under S22, (b) under S7, (c) under S2.',
     "P2C-148: (a) under S22, (b) under S7, (c) under S2; its (d) is laid in too, under S2, by the lead's mail of 1:22 PM MT.")
after("Where two of them speak of one thing", [
    "The lead's corrections 6, P2C-157 (a) to (h), of 1:22 PM MT, Dec 1, 2026, correct P2C-149 (b) and (c) and are laid in the same way: (a) and (b) under S2; (c), (h), (e) and (f) under S21; (g) under S24; (d), which gives the reasons of (c), in the Why cell under S21. Where a sentence of theirs gives a page's words with its link, the sentence stands in the Why cell under the same point, or the Ruling names the page in words and the Why cell holds the link. What they correct is changed where it stood and does not stand beside them: the words on the test build in P2C-149 (c) and in P2C-146 (e), the sideways pictures for phones in P2C-149 (b), the iPad's size in S21, and in the Why cell under S14 the words on a game that earns from ads. In their words a letter without a number is a letter of P2C-157; the researcher is the Google Play researcher on Google's and Android's pages and the Apple researcher on Apple's; the questions page is Android's page of frequently asked questions on developer verification, linked in the Why cell under S2.",
    "The lead's corrections 7, P2C-158 (b) to (i), of 1:34 PM MT, Dec 1, 2026, amend P2C-157 (g) and mend the letter of P2C-157 (f): (b) to (e) and (g) under S24, where they stand in the place of P2C-157 (g)'s sentence on a letter to Google before 1.1, which this row no longer carries; (h) under S21, where it stands for P2C-157 (f)'s sentence on the inner display, which this row no longer carries either; (i) under S21; P2C-158 (f), a reading aid, in the Why cell under S24, with the pages of (b). What (b) corrects is changed where it stood: the words on the account's type in P2C-146 (b) and in the Why cell under S14. In their words a letter without a number is a letter of P2C-158, but the (i) in P2C-158 (h) is P2C-141 (i).",
])

# ---- S2: P2C-148 (d), then P2C-157 (a) and (b); the mends of what they correct
mend('Added by P2C-146 (e).', 'A cloud machine makes only unsigned test builds;',
     'A cloud machine makes only test builds, each signed with a key made for the measurement alone (the words on the test build are as corrected by P2C-157 (a), which stands below);')
mend('Added to P2C-146 (d) by P2C-149 (c).',
     'from an unsigned test build made on a cloud machine (`PLAN.md` line 95 records that such a build was made there on Nov 27, 2026) and put on his Android phone;',
     'from a signed test build made on a cloud machine and put on his Android phone by adb (`PLAN.md` line 95 records that a signed store bundle was built there on Nov 27, 2026, and nothing was put on a phone; the words on the build are as corrected by P2C-157 (a) and (b), which stand below);')
after('Added to P2C-146 (d) and (e) by P2C-148 (c).', [
    "Added by P2C-148 (d), by the lead's mail of 1:22 PM MT. " + D8,
])
after('Added to P2C-146 (d) by P2C-149 (c).', [
    "Corrected by P2C-157 (a), which corrects P2C-149 (c) above. " + run(pa, 1, 4) + " " + a05 + " " + run(pa, 6, 10)
    + " The same page's words on the debug key, and how such a build is made, stand in the Why cell under S2.",
    "Added by P2C-157 (b). " + run(pb, 1, 2) + " " + run(pb, 8, 9)
    + " When the rule reaches a phone in the United States is UNKNOWN; the pages' words on adb and on the rule stand in the Why cell under S2, with their links. "
    + pb[14] + " " + b16 + " " + run(pb, 17, 23),
])

# ---- S14: the two lines of B14, written out from the checker's file
mend('Added by P2C-146 (f). B5:', 'B14: both lines are added.',
     "B14: both lines are added. The two lines, as the checker's file gives them under B14: " + b14_1 + "; and " + b14_2
     + ", " + b14_3 + " (both STATED there; the two links stand in the Why cell under S14).")

# ---- S21: the mends, then P2C-157 (c), (h), (e) and (f)
mend('(21) S21.', 'iPhone 1179 by 2556 px, iPad 2064 by 2752 or 2048 by 2732 px: `apple_store_researcher`;',
     "iPhone 1179 by 2556 px: `apple_store_researcher`; iPad 2752 by 2064 px, sideways: Apple's page as the lead read it, by P2C-157 (e), which stands below and changes the upright iPad sizes that stood here;")
mend('Added by P2C-149 (b).',
     ', and reads on the same page whether sideways pictures have a like line (16:9, 1920 by 1080 px); if so one sideways capture plan stands beside it, else nothing.',
     ' (what followed here, on a sideways set for phones, is withdrawn by P2C-157 (c), which stands below).')
after('Added by P2C-149 (b).', [
    "Corrected by P2C-157 (c), which corrects P2C-149 (b) above. " + C7 + " Its reasons, P2C-157 (d), stand in the Why cell under S21.",
    "Added by P2C-157 (h). " + H7,
    "Added by P2C-157 (e), which corrects the iPad's size in S21 above. " + pe[0] + " " + e02 + " " + pe[2] + " " + e04 + " " + run(pe, 5, 7),
    "Added by P2C-158 (i). " + I58,
    "Added by P2C-157 (f), its sentence on the inner display as mended by P2C-158 (h). " + run(pf, 1, 2)
    + " (What stood here on the inner display is mended by P2C-158 (h), which stands below: its picture is sideways only where the store's form takes a sideways picture beside the upright outer ones.) "
    + run(pf, 4, 7) + " " + f08,
    "Mended by P2C-158 (h), which stands for the sentence of P2C-157 (f) on the inner display. " + H58,
])

# ---- S24: P2C-157 (g)
after('By P2C-149 (a):', [
    "Added to them by P2C-157 (g), as amended by P2C-158. " + run(pg, 1, 2) + " Google's two sentences on the address and its trader declaration stand in the Why cell under S24. " + run(pg, 9, 10)
    + " (The sentence that stood here, on a letter to Google before 1.1, is amended by P2C-158, which stands below in its place.) " + run(pg, 12, 14),
    "Amended by P2C-158 (b) to (e) and (g), which stand in the place of P2C-157 (g)'s sentence on a letter to Google before 1.1: the account is opened before 1.0 (`game-plan/STORES.md` section 3, step 16), so the kind is chosen before a letter of that time could be answered. By P2C-158 (b): "
    + qb[0] + " The pages on that stand in the Why cell under S24.",
    "By P2C-158 (c): " + run(qc, 1, 4) + " " + c05_58,
    "By P2C-158 (d): " + D58,
    "By P2C-158 (e): " + E58,
    "By P2C-158 (g): " + G58,
])
mend('Added to the trader question of S24', "(12 testers for 14 days; the account's type never changes)",
     "(12 testers for 14 days; on the account's type the words are as corrected by P2C-158 (b), which stands below: whether it can be changed later is UNKNOWN for an account made today)")

# ---- the Why cell
mend("The lead's answers to the run rows writer's eight points on P2C-142, with what",
     'The row takes the letters that P2C-152 (h) lists and no others: P2C-146 (j), P2C-148 (d), P2C-149 (e) and P2C-150 (c) are not in it.',
     "The row takes the letters that P2C-152 (h) lists, and P2C-148 (d) by the lead's mail of 1:22 PM MT; P2C-146 (j), P2C-149 (e) and P2C-150 (c) are not in it.")
after("The lead's answers to the run rows writer's eight points on P2C-142, with what", [
    "The corrections 6, P2C-157, 1:22 PM MT, Dec 1, 2026 (`research/round7/lead/integrate3/rulings_out/P2C-157.md`), are on the test build's kind and how it reaches his phone, which way up the store pictures are, and whether an ad alone shows his address: the Google Play researcher's `research/round7/reports/google_play_researcher/LOOKUP-6.md`, parts A to D, and the Apple researcher's `research/round7/reports/apple_store_researcher/LOOKUP-6.md`, both read whole by Project Planner; read by Project Planner: `PLAN.md` line 95, `game-plan/STORES.md` lines 400 to 446, Android's pages named in (a) and (b), and Apple's screenshot page for the iPad's sizes. They are the lead's PROPOSAL, as the ruling is, and they correct P2C-149 (b) and (c). The row takes its letters (a) to (h); P2C-157 (i), which says who mends the plan's file, reads the mend and lays the ruling into this row, is not in it.",
    "The corrections 7, P2C-158, 1:34 PM MT, Dec 1, 2026 (`research/round7/lead/integrate3/rulings_out/P2C-158.md`), are that the account's kind is chosen before 1.0, so the letter to Google goes out first and the ad waits for its answer, and on the folding phone's family: the store plan checker's `research/round7/reports/store_plan_checker/CHECK4.md` of 1:31 PM MT and the store plan writer's mail of 1:28 PM MT; Google's two pages opened by Project Planner between 1:32 and 1:33 PM MT; P2C-141 (c), (d) and (k) read again. They are the lead's PROPOSAL, as the ruling is. It amends P2C-157 (g) and mends the letter of P2C-157 (f). The row takes its letters (b) to (i). P2C-158 (a), which tells what was wrong and quotes the sentence of P2C-157 (g) that this row no longer carries, is not laid in as a letter: its reason stands in the Ruling cell under S24. P2C-158 (j), which says who mends the plan's file and who reads the mend, is not in it.",
])
after('S1 (P2C-142 (a)).', [
    "S2, by P2C-157 (a). The page of Android's sentence on signing, read by the lead: " + a05_link + ". " + a_why,
    "S2, by P2C-157 (b). On adb. " + b_adb + " On Google's developer verification. " + run(pb, 10, 14)
    + " The page of the second way, read by the lead: " + b16_link + ".",
])
mend('Google Play, a personal account: a closed test with 12 testers',
     'a game that earns from ads makes him a trader, whose address and phone are shown in public, worldwide from March 1, 2027 ([Google](https://support.google.com/googleplay/android-developer/answer/17594752?hl=en)).',
     'a trader\'s address and phone are shown in public, worldwide from March 1, 2027, and the trader declaration names "ad-sponsored apps" as an example of being paid and leaves the judgment to the developer ([Google](https://support.google.com/googleplay/android-developer/answer/17594752?hl=en)); the words on ads are as softened by P2C-157 (g), which stands under S24.')
after('Apple, as a person: the store shows his legal name', [
    "S14, B14 of P2C-146 (f). The two lines are written out in the Ruling cell from `research/round7/reports/store_plan_checker/CHECK.md`, B14, where each is STATED with its page: " + b14_l1 + " and " + b14_l2 + ".",
])
after('S21. STATED: Google asks for three pictures of a folding phone', [
    "S21, by P2C-157 (d), which gives the reasons of P2C-157 (c). " + D7,
    "S21, by P2C-157 (e). The page of the iPad's size, read by the lead: " + e04_link + ".",
])
after("S24. S24's Mac (P2C-142 (c)):", [
    "S24, by P2C-157 (g). " + run(pg, 3, 8) + " " + g15,
    "S24, by P2C-158 (b). " + b_why_58,
    "S24, by P2C-158 (f), where the same page is the one that P2C-158 (c) quotes in the Ruling cell (Required information to create a Play Console developer account) and the second page is the second that P2C-157 (g) quotes above. " + f_why_58,
])
mend('Google Play, a personal account: a closed test with 12 testers',
     "the account's type cannot be changed later ([Google](https://support.google.com/googleplay/android-developer/answer/14177239?hl=en));",
     "the account's type \"cannot be changed later\" by a page for accounts created before September, 2023 ([Google](https://support.google.com/googleplay/android-developer/answer/14177239?hl=en)), and whether that holds for an account made today is UNKNOWN (as corrected by P2C-158 (b), which stands under S24);")


# ==== the tenth build: the lead's mail of 3:07 PM MT, Dec 1, 2026, and integrate3/ROWS-LATE-TASK.md
# P2C-171 (a) to (e), whole: the lead's answers to this writer's four points on the ninth build. A later ruling is one more block like this.
def drop(prefix):
    """Takes out the one paragraph that opens with prefix."""
    del lines[find(prefix)]

A71 = letter(171, 'a'); B71 = letter(171, 'b'); C71 = letter(171, 'c'); E71 = letter(171, 'e')
D71 = rw(letter(171, 'd'), 'MEASURED by me in `store_plan_writer/edits.json` at 3:04 PM MT:',
         'MEASURED by the lead in `research/round7/reports/store_plan_writer/edits.json` at 3:04 PM MT:')
for t in (A71, B71, C71, D71, E71):
    assert not re.search(r'\b(me|my|My|I)\b', t), t

# (c): the eighth letter of the corrections 6 leaves the Ruling; it is named once, in the Why cell, by P2C-171 (c)
drop('Added by P2C-157 (h).')
mend("The lead's corrections 6, P2C-157 (a) to (h), of 1:22 PM MT", 'P2C-157 (a) to (h), of 1:22 PM MT', 'P2C-157 (a) to (g), of 1:22 PM MT')
mend("The lead's corrections 6, P2C-157 (a) to (g), of 1:22 PM MT", '(c), (h), (e) and (f) under S21;', '(c), (e) and (f) under S21;')
mend('The corrections 6, P2C-157, 1:22 PM MT',
     "The row takes its letters (a) to (h); P2C-157 (i), which says who mends the plan's file, reads the mend and lays the ruling into this row, is not in it.",
     "The row takes its letters (a) to (g). Its eighth letter is not in the Ruling cell and is named once, below under S21, by P2C-171 (c). "
     "P2C-157 (i), which says who mends the plan's file, reads the mend and lays the ruling into this row, is not laid in; the Ruling cell names it under S2 only as the mend under which ST-025 stands (P2C-171 (d)).")
after('S21, by P2C-157 (e).', [
    "S21, by P2C-171 (c), which says why the Ruling cell carries nothing of the eighth letter of the corrections 6. " + C71,
])

# (a) and (e): the head of the Ruling, after the corrections 7
after("The lead's corrections 7, P2C-158 (b) to (i)", [
    "The lead's answers on this row as it stood at its ninth build, P2C-171 (a) to (e), of 3:05 PM MT, Dec 1, 2026, are laid in whole: P2C-171 (a) and P2C-171 (e) here; "
    "P2C-171 (b) under S24; P2C-171 (d) under S2; P2C-171 (c) in the Why cell under S21, since it is on a letter that the Ruling does not carry. "
    "In P2C-171 the writer is the run rows writer and its points are the four of its report on that build; everywhere else in this row the writer is the store plan writer. "
    "By P2C-171 (a): " + A71 + " By P2C-171 (e): " + E71,
])

# (d): ST-025 as mended, where the row gives P2C-148 (d)
mend('Added by P2C-148 (d), by the lead\'s mail of 1:22 PM MT.', 'ST-025 on `PLAN.md` line 95,', 'ST-025 as mended under P2C-157 (i), on `PLAN.md` line 95 (P2C-171 (d), which stands below),')
after('Added by P2C-148 (d), by the lead\'s mail of 1:22 PM MT.', [
    "By P2C-171 (d), on the ST-025 that P2C-148 (d) names above. " + D71,
])

# (b): the four sentences, where the row gives the question
mend('Added to them by P2C-157 (g), as amended by P2C-158.', "The question to Brandon on the account's kind carries these three sentences.",
     "The question to Brandon on the account's kind carries these three sentences. (Which three they are, and the fourth beside them, P2C-171 (b) says; it stands below.)")
after('By P2C-158 (g):', [
    "By P2C-171 (b), which says which sentences the question carries. " + B71,
])

# the Why cell's head and the summary row
after('The corrections 7, P2C-158, 1:34 PM MT', [
    "The lead's answers on this row as it stood at its ninth build, P2C-171, 3:05 PM MT, Dec 1, 2026 (`research/round7/lead/integrate3/rulings_out/P2C-171.md`, points (a) to (e)), "
    "answer the run rows writer's four points on that build and say of the changes it made unasked that they stay: the run rows writer's "
    "`research/round7/reports/run_rows_writer/close/READING.md`, \"Corrections 6 and 7 laid in\", points 1 to 4; read by Project Planner: "
    "`research/round7/reports/store_plan_writer/STORES.md` section 15 as it stands, and the edit ST-025 in `research/round7/reports/store_plan_writer/edits.json`. "
    "They are the lead's PROPOSAL, as the ruling is. The row takes all five letters: (a) and (e) at the head of the Ruling cell, (b) under S24, (d) under S2, (c) below under S21.",
])
mend('A summary; it rules nothing by itself.', 'corrections 2 to 7 (P2C-146, P2C-148, P2C-149, P2C-150, P2C-157 and P2C-158).',
     "corrections 2 to 7 (P2C-146, P2C-148, P2C-149, P2C-150, P2C-157 and P2C-158) and the lead's answers P2C-171.")


# ==== the eleventh build: the lead's mail of 3:37 PM MT, Dec 1, 2026 (lay_in/lead_mail_1537.txt)
# P2C-177 (g), with P2C-174 (l): Brandon's words under S10 stood as one passage with words left out; they become two passages,
# each exact, checked here against the lead's file of his words
def flat(path):
    return re.sub(r'\s+', ' ', open(path, encoding='utf-8').read())

HIS_WORDS = flat(os.path.join(os.path.dirname(os.path.dirname(OUT)), 'BRANDON-STORES-WORDS.md'))
HIS_1, HIS_2 = 'the choice to potentially use an item to continue the run', 'or you could watch an ad'
assert HIS_1 + " if that's planned and I know Survivor io has that " + HIS_2 + ", there's no reason to turn that off." in HIS_WORDS
G77 = letter(177, 'g')
assert HIS_1.endswith('continue the run') and '`continue the run`' in G77 and '`%s`' % HIS_2 in G77
assert not re.search(r'\b(me|my|My|I)\b', G77), G77
mend('Both ways are shown together when both are on offer (HIS:',
     '(HIS: "the choice to potentially use an item to continue the run ... or you could watch an ad")',
     '(HIS: "%s" and "%s")' % (HIS_1, HIS_2))
after('S10. Both ways together: Survivor.io shows both.', [
    "S10, by P2C-177 (g), of 3:37 PM MT, Dec 1, 2026 (`research/round7/lead/integrate3/rulings_out/P2C-177.md`), "
    "where line 153 is the line of this row's file, as it stood at its tenth build, that holds the sentence of the Ruling cell on both ways. " + G77
    + " Both passages are of his message of about 10:29 AM MT, Dec 1, 2026, whose sentence stands unbroken in the Ruling cell under A; "
    "the words that lie between them there are left out between the two pairs of marks and not inside one.",
])

# P2C-174 (a) and (e), P2C-176 (b) and (e): how `game-plan/STORES.md` gives another's words, two sentences in the Why cell under S24,
# after the paragraph that says what its row A25 does and that links the transfer page. Google's two sentences are cut out of P2C-176.
P174, P176 = flat(OUT + 'P2C-174.md'), flat(OUT + 'P2C-176.md')
for words in ("quotation marks hold Brandon's own words and nothing else", "a page's own words", 'stands in code marks, with its source named beside it',
              "a page's own words stand in code marks"):
    assert words in P174, words
for words in ('a string that holds a code mark stands in a code span of two backticks on each side', 'the refund is for an original account that is closed',
              'two of Google\'s sentences were cut and are given whole', '(STATED, read by me on the page at 3:35 PM MT)'):
    assert words in P176, words
GOOGLE_1 = cut(P176, '`After the transfer is complete,', 'for the original account.`')
GOOGLE_2 = cut(P176, '`After approval, support reviews', 'within two business days.`')
after('S24, by P2C-158 (b).', [
    "S24, by P2C-174 (a) and (e), of 3:25 PM MT, and P2C-176 (b), of 3:36 PM MT, Dec 1, 2026 (`research/round7/lead/integrate3/rulings_out/P2C-174.md` and "
    "`research/round7/lead/integrate3/rulings_out/P2C-176.md`), on how `game-plan/STORES.md` gives another's words: "
    "in that file, as in every file of the plan, quotation marks hold Brandon's own words and nothing else, and a page's own words stand in code marks "
    "with the source named beside them, in a code span of two backticks on each side where the words hold a code mark. "
    "By P2C-176 (e), two of Google's sentences on the transfer page linked above were cut in that file and are given whole there, "
    + GOOGLE_1 + " and " + GOOGLE_2 + " (STATED, read by the lead on the page at 3:35 PM MT); the refund is for an original account that is closed, not for every transfer.",
])

# the head of the Ruling and the summary row
after("The lead's answers on this row as it stood at its ninth build, P2C-171 (a) to (e)", [
    "Of the rulings of the afternoon three touch this row, each in a sentence or two (the lead's mail of 3:37 PM MT, Dec 1, 2026): "
    "by P2C-177 (g), Brandon's words under S10 on the two ways stand as two passages, each exact, where one passage with words left out stood; "
    "P2C-174 (a) and (e) and P2C-176 (b) and (e), on how `game-plan/STORES.md` gives another's words, stand in the Why cell under S24.",
])
mend('A summary; it rules nothing by itself.', "and the lead's answers P2C-171.", "and the lead's answers P2C-171 and P2C-177 (g).")

# ==== the twelfth build: the lead's mail of 5:01 PM MT, Dec 1, 2026 (lay_in/lead_mail_1701.txt)
# Row LR516, the pack pages (P2C-184), changes this row at three places; each is marked where it stands, after the words as they were ruled,
# which stay. The words of the marks that are the ruling's are checked here against P2C-184.
P184 = flat(OUT + 'P2C-184.md')
for words in ('This changes point 7 of S2 of the stores ruling (`not so that it is built`) and P2C-142 (g): the pages and the machinery of a purchase are planned now and built with the game.',
              'What a pack holds, its name, its picture and its price still wait for his brainstorm',
              'S7 stands: version 1.0 takes no money.',
              'The price button carries the price alone; neither `BUY` nor `PURCHASE` stands on a button of the pack pages.',
              "The Store's `BUY` and the Upgrades' `Refund` speak of gold and stay as they are: that settles the two points P2C-142 (g) left open.",
              "`RESTORE PURCHASES` at the list's foot and the row `Restore purchases` in Settings (S22), both drawn only with the setting on.",
              "It runs only on the player's press", 'One build setting, `packs`', 'whether a pack falls under it is a lawyer\'s question and joins S24\'s list'):
    assert words in P184, words

def at_end(prefix, ends, add):
    """Adds words at the end of the one paragraph that opens with prefix; it must end with ends."""
    i = find(prefix)
    if not lines[i].endswith(ends):
        raise SystemExit('does not end as read: %s' % prefix)
    lines[i] += add

at_end('7. Packs: thought up with him', 'so that it is known, not so that it is built.',
       " (Changed by LR516 (P2C-184 (a)): the words `not so that it is built` no longer hold. The pages and the machinery of a purchase are planned now "
       "and built with the game, behind one build setting, `packs`, that is off in the showcase build; what a pack holds, its name, its picture and its price "
       "still wait for his brainstorm, and no pack is designed before it.)")
at_end('Added by P2C-142 (g).', 'and the notes on LR5 and LR61 say that and no more.',
       " (Changed by LR516 (P2C-184 (a) and (l)): the two points left open here are settled. The Store's `BUY` and the Upgrades' `Refund` speak of gold "
       "and stay as they are; on the pack pages the price button carries the price alone, and neither `BUY` nor `PURCHASE` stands on a button there. "
       "The pack pages themselves no longer wait for the brainstorm; what a pack holds does.)")
# the lead's mail of 5:48 PM MT (lay_in/lead_mail_1748.txt): the mark names both rows, LR516 and LR508, which carries (b) whole
# the lead's mail of 5:30 PM MT (lay_in/lead_mail_1730.txt): by P2C-189 (b) the mark after S22 becomes a `Changed by` for the row's place and carries
# the place, the tooltip and where the row is dimmed; by (e) one sentence says that S22's other names are names. The sentences are cut from the ruling.
P189 = flat(OUT + 'P2C-189.md')
def cut189(a, z):
    i = P189.index(a); j = P189.index(z, i) + len(z)
    assert P189.count(a) == 1, a
    return P189[i:j]
B189 = [cut189('`RESTORE PURCHASES` stands in the Save group after `DELETE SAVE`', 'as S22 placed it.'),
        cut189('The other rows S22 adds follow `CREDITS` unbroken.', 'unbroken.'),
        cut189('Its answer stands in the tooltip over the button', "that is P2C-184 (g)'s notice on this screen."),
        cut189('While it runs it is dimmed', 'takes no second press.'),
        cut189('Opened from Pause it is dimmed with', 'serves nobody.'),
        cut189('In the read-only second tab it is dimmed', 'with the others that act.')]
assert B189[4].count('by (c) nothing a restore brings changes the run') == 1
B189[4] = B189[4].replace('by (c) nothing a restore brings changes the run', 'by P2C-189 (c), which stands in row LR516 at (f), nothing a restore brings changes the run')
E189 = cut189("`Version`, `Licences`, `Privacy policy`, `Support`, `Privacy choices` and `Report an ad` are the rows' names, not their words.", 'its word follows P2C-88 (c).')
assert E189.count("not their words. Their words, keys and rooms") == 1
E189 = E189.replace("not their words. Their words, keys and rooms", "not their words; their words, keys and rooms").replace('builds them; where a row is a button', 'builds them, and where a row is a button')
assert E189.count('. ') == 0 and 'builds them, and where' in E189, E189
assert 'Why: it acts, and it belongs with what a player does about the game\'s records;' in P189 and '(LR508; changes S22 for this one row)' in P189

at_end('(22) S22. Privacy and the Settings rows.', '`Restore purchases` with the first pack.',
       # the fifteenth build (P2C-192 (j), the lead's mail of 6:28 PM MT): the letter beside LR516 is (c), not (e) as the mail of 5:48 PM MT gave it
       " (Changed by LR516 (P2C-184 (g), with P2C-187 (a) and P2C-189 (c)) and by LR508 (P2C-189 (b)), for this one row: the words `after Credits` no longer hold for `Restore purchases`. "
       "By P2C-189 (b), of 5:30 PM MT: " + ' '.join(B189) +
       " The rest of the clause holds and gains this by P2C-184 (g): the row is drawn only with the build setting `packs` on, the restore runs only on "
       "the player's press, and `RESTORE PURCHASES` stands at the foot of the pack list too; by P2C-187 (a), of 5:16 PM MT, the row's own words are `RESTORE PURCHASES` as well, "
       "in capitals as its neighbours in Settings. By P2C-189 (e), " + E189 +
       " By P2C-190 (f), which stands at the head of this Ruling, the rows `PRIVACY CHOICES` and `REPORT AN AD` stand in the plan as PROPOSAL of the file.)")
assert '`menu.settings.restore` reads `RESTORE PURCHASES`' in flat(OUT + 'P2C-187.md') and 'set its neighbours in capitals' in flat(OUT + 'P2C-187.md')

# the head of the Ruling, the Why and the summary row
after('Of the rulings of the afternoon three touch this row', [
    "Row LR516, the pack pages (P2C-184, of 4:54 PM MT, Dec 1, 2026, on Brandon's message of about 3:58 PM MT), changes this row at three places, "
    "each marked where it stands (the lead's mails of 5:01 PM MT and 5:30 PM MT): point 7 of S2; P2C-142 (g), which stands under S23; S22, for the one row `Restore purchases`, "
    "whose place in Settings P2C-189 (b), of 5:30 PM MT, changes, the rest of the clause holding. "
    "The words stay as they were ruled and the mark follows them. S7 stands: version 1.0 takes no money.",
])
after("The lead's answers on this row as it stood at its ninth build, P2C-171, 3:05 PM MT", [
    "The pack pages ruling, P2C-184, 4:54 PM MT, Dec 1, 2026 (`research/round7/lead/integrate3/rulings_out/P2C-184.md`), is on Brandon's message of about 3:58 PM MT "
    "the same day (`research/round7/lead/integrate3/BRANDON-WORDS-DEC1-PACK-PAGES.md`, message 54) and stands whole in row LR516 with its sources. This row carries none "
    "of its letters; it carries three marks, at point 7 of S2, at P2C-142 (g) and at S22, by its points (a), (g) and (l); the mark at S22 names P2C-187 (a), 5:16 PM MT (`research/round7/lead/integrate3/rulings_out/P2C-187.md`), which puts the row's words in capitals, and P2C-189 (b) and (e), "
    "5:30 PM MT (`research/round7/lead/integrate3/rulings_out/P2C-189.md`): (b), which row LR508, the row of Settings, carries whole (the lead's mail of 5:48 PM MT), changes S22 for the one row `Restore purchases` and puts it in the Save group, "
    "because it acts and belongs with what a player does about the game's records (the page behind that is in the Why cell of LR516, at (g)); (e) says that the other names of S22 are the rows' names, "
    "not their words. It is the lead's PROPOSAL under his words.",
])
mend('A summary; it rules nothing by itself.', "and the lead's answers P2C-171 and P2C-177 (g).",
     "and the lead's answers P2C-171 and P2C-177 (g). LR516 changes S2's point 7, P2C-142 (g) and S22's restore row.")
mend('A summary; it rules nothing by itself.', 'are laid in under the points they mend, and so are', 'are laid in under their points, and so are')
mend('A summary; it rules nothing by itself.', 'S1: the stores are stage 2 of the plan, after the showcase.', 'S1: the stores are stage 2, after the showcase.')

# ==== the fourteenth build: the lead's mail of 5:58 PM MT, Dec 1, 2026 (lay_in/lead_mail_1758.txt): P2C-190 (f) and (g)
# (f), the store plan's two rows and its nine mends, stands whole where the head of the Ruling says what `game-plan/STORES.md` is,
# with a pointer in the mark after S22 (above); (g) in the head paragraph on LR516. The other letters are other rows'.
F190 = letter(190, 'f'); G190 = letter(190, 'g')
assert F190.startswith('The store plan (LR513; `game-plan/STORES.md`, `game-plan/PACKS.md`). The rows `PRIVACY CHOICES` and `REPORT AN AD` stand in the plan as PROPOSAL of the file:')
assert G190 == "LR513's mark after S22 names both rows that carry P2C-189: LR516 for its (c) and LR508 for its (b)."
for a, z in (('three lines changed in `STORES.md`;', 'three lines changed in `game-plan/STORES.md`;'),
             ('one in and one out in `PACKS.md`;', 'one in and one out in `game-plan/PACKS.md`;'),
             ('Opened by me at about 5:44 PM MT:', 'Opened by the lead at about 5:44 PM MT:'),
             ('line 188 of `PACKS.md` gives', 'line 188 of `game-plan/PACKS.md` gives')):
    F190 = rw(F190, a, z)
assert not re.search(r'\b(me|my|My|I)\b', F190), F190
after("`game-plan/STORES.md` is the plan's text for stage 2;", [
    "By P2C-190 (f), of 5:58 PM MT, Dec 1, 2026, on the store plan as it stands after its checker's ninth check: " + F190,
])
at_end('Row LR516, the pack pages (P2C-184, of 4:54 PM MT', 'S7 stands: version 1.0 takes no money.', ' By P2C-190 (g), of 5:58 PM MT, in its words: ' + G190)
after('The pack pages ruling, P2C-184, 4:54 PM MT', [
    "The store plan's two rows and its nine mends, P2C-190 (f) and (g), 5:58 PM MT, Dec 1, 2026 (`research/round7/lead/integrate3/rulings_out/P2C-190.md`, which stands "
    "also at the foot of `research/round7/lead/g2/RULINGS-G2.md`; the lead's mail of 5:58 PM MT): (f) stands whole at the head of the Ruling cell, where the row says what "
    "`game-plan/STORES.md` is, with a pointer in the mark after S22; (g) stands in the head paragraph on LR516. The other letters of P2C-190 are on other rows and are not laid in. "
    "For (f), by the ruling's head: opened by Project Planner, three pages the store plan quotes. The checker's ninth check, written at 5:47 PM MT, is "
    "`research/round7/reports/store_plan_checker/CHECK9.md`. It is the lead's PROPOSAL.",
])
mend('A summary; it rules nothing by itself.', "and the lead's answers P2C-171 and P2C-177 (g).", "and the lead's answers P2C-171, P2C-177 (g) and P2C-190 (f).")
mend('A summary; it rules nothing by itself.', 'the notes on LR5 and LR61 among them as ST-023 and ST-024;', 'with the notes on LR5 and LR61 as ST-023 and ST-024;')
mend('A summary; it rules nothing by itself.', 'only what is true is said.', 'only the truth is said.')

# ==== the fifteenth build: the lead's mail of 6:28 PM MT, Dec 1, 2026 (lay_in/lead_mail_1828.txt): P2C-192 (j)
# the letter in the mark's opening (above, where the mark is laid); the last sentence of P2C-190 (f) written with the mend of line 188;
# the pointer stays; (j) in its words in the Why. The other letters are other rows'; (g), (h) and (i) are LR516's and wait for the lead's next mail.
J192 = letter(192, 'j')
assert J192 == ("LR513 (the run rows writer's mail of 6:07 PM MT). In the mark after S22 the letter beside LR516 is (c): P2C-189 (e) is LR513's own and is said there "
                "in its own sentence. The sentence on line 188 of `PACKS.md` says that the line gave 5:37 PM MT and reads 5:28 PM MT since the mend of 5:59 PM MT. "
                "The writer's pointer to P2C-190 (f) at the mark's end stays."), J192
J192 = rw(J192, "LR513 (the run rows writer's mail of 6:07 PM MT). ", '')
J192 = rw(J192, 'on line 188 of `PACKS.md` says', 'on line 188 of `game-plan/PACKS.md` says')
mend('By P2C-190 (f), of 5:58 PM MT, Dec 1, 2026', 'line 188 of `game-plan/PACKS.md` gives 5:37 PM MT for a find whose fetch is logged at 5:28 PM MT.',
     'line 188 of `game-plan/PACKS.md` gave 5:37 PM MT for a find whose fetch is logged at 5:28 PM MT, and reads 5:28 PM MT since the mend of 5:59 PM MT (P2C-192 (j), of 6:26 PM MT).')
after("The store plan's two rows and its nine mends, P2C-190 (f) and (g)", [
    "The letter in the mark after S22 and the sentence on line 188, P2C-192 (j), 6:26 PM MT, Dec 1, 2026 (`research/round7/lead/integrate3/rulings_out/P2C-192.md`; the lead's mail of "
    "6:28 PM MT), on the run rows writer's mail of 6:07 PM MT, in its words: " + J192 + " So the mark's opening names P2C-189 (c), which row LR516 carries at the end of its (f), "
    "and not (e), which the lead's mail of 5:48 PM MT gave and that of 6:28 PM MT calls wrong; and the last sentence of P2C-190 (f), at the head of the Ruling, is written with the mend "
    "and names this ruling. The other letters of P2C-192 are on other rows and are not laid in. It is the lead's PROPOSAL.",
])

open(os.path.join(CLOSE, 'src', '40_stores.txt'), 'w', encoding='utf-8').write('\n'.join(lines))
print('src/40_stores.txt written: %d lines (%d before)' % (len(lines), len(open(BASE, encoding="utf-8").read().split(chr(10)))))
