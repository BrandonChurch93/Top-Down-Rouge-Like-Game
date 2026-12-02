#!/usr/bin/env python3
"""Lays P2C-154 (b) to (g), the lead's answers to the nine points on row LR515, into the source of LR515.

Reads lay_in/50_window.sixth_build.txt (the source as it stood in the sixth build) and writes src/50_window.txt.
The lead's words are cut out of rulings_out/P2C-154.md and the mock maker's sentence out of
lay_in/mock_maker_mail_p2c154f.txt (its mail of 1:06 PM MT as the rows writer received it), so that neither is typed again.
Every replacement must find its place exactly once, or the script stops and writes nothing.
Standard library only. Usage: python3 lay_in/lay_in_window.py
"""
import os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
CLOSE = os.path.dirname(HERE)
P154 = '/home/user/workspace/dk_decisions/round7/lead/integrate3/rulings_out/P2C-154.md'
MAIL = os.path.join(HERE, 'mock_maker_mail_p2c154f.txt')
P161 = '/home/user/workspace/dk_decisions/round7/lead/integrate3/rulings_out/P2C-161.md'
P170 = '/home/user/workspace/dk_decisions/round7/lead/integrate3/rulings_out/P2C-170.md'
P172 = '/home/user/workspace/dk_decisions/round7/lead/integrate3/rulings_out/P2C-172.md'
P177 = '/home/user/workspace/dk_decisions/round7/lead/integrate3/rulings_out/P2C-177.md'
MAIL1537 = os.path.join(HERE, 'lead_mail_1537.txt')   # the lead's mail of 3:37 PM MT, as the rows writer received it

def letter(src, x):
    for l in src.split('\n'):
        if l.startswith('- (%s) ' % x):
            return l[len('- (%s) ' % x):].strip()
    sys.exit('P2C-154 has no letter (%s)' % x)

def cut(text, a, b):
    """The words of text from a to b, both inside; each must stand once."""
    if text.count(a) != 1 or text.count(b) != 1:
        sys.exit('not once in the source: %r or %r' % (a[:50], b[:50]))
    i, j = text.index(a), text.index(b) + len(b)
    if j <= i:
        sys.exit('out of order: %r' % a[:50])
    return text[i:j]

def once(s, old, new):
    if s.count(old) != 1:
        sys.exit('stands %d times, not once: %r' % (s.count(old), old[:70]))
    return s.replace(old, new)

def para_end(s, opens, add):
    """Adds words at the end of the one paragraph (a line of the source) that opens with `opens`."""
    lines = s.split('\n')
    hits = [i for i, l in enumerate(lines) if l.startswith(opens)]
    if len(hits) != 1:
        sys.exit('%d paragraphs open with %r, not one' % (len(hits), opens[:60]))
    lines[hits[0]] += ' ' + add
    return '\n'.join(lines)

def no_first_person(t, what):
    if re.search(r"\b(me|my|My|mine|I)\b", t):
        sys.exit('the lead speaks of itself in %s: %s' % (what, re.search(r".{30}\b(?:me|my|My|mine|I)\b.{10}", t).group(0)))
    return t

def late(s):
    """The tenth build (the lead's mail of 3:07 PM MT and ROWS-LATE-TASK.md): P2C-161 (a) to (h) and P2C-170 (a) to (g), whole.
    A later ruling is one more block of this function: cut its letters, put each at the end of its paragraph."""
    p161 = open(P161, encoding='utf-8').read()
    p170 = open(P170, encoding='utf-8').read()
    L1 = {x: letter(p161, x) for x in 'abcdefgh'}
    L7 = {x: letter(p170, x) for x in 'abcdefg'}

    # ---- sentences the row already carries, changed where they stand
    # P2C-161 amends P2C-141 (e): a part's light may reach outside the design box
    s = once(s, 'A layout draws nothing outside its design box but that ground.',
             'A layout draws nothing outside its design box but that ground and, by P2C-161 (a) and (b), a part\'s light within 7 pt.')
    # P2C-170 (g): the tool does not yet stop where a pin is missing
    g7 = once(L7['g'], 'until I say;', 'until the lead says;')
    stops = 'the compose tool takes it as the field `pin` and stops where one is missing.'
    s = once(s, stops, stops + ' By P2C-170 (g), of that stop: ' + no_first_person(g7, 'P2C-170 (g)'))
    # P2C-170 (c): P2C-141 (d)'s 72.9% is of the window less its insets
    s = once(s, 'best fit the iPad page over 72.9% at s 0.832;',
             'best fit the iPad page over 72.9% of the window less its insets (P2C-170 (c)) at s 0.832;')

    # ---- (e) of the rule: P2C-161 (a) to (d), P2C-170 (d), (b) and (e)
    a_rule = cut(L1['a'], "A part's light.", 'P2C-83 stands.') + ' ' + cut(L1['a'], 'The tool does not list such lights.', 'The tool does not list such lights.')
    a_why = cut(L1['a'], 'Why:', 'for a light.')
    assert L1['a'] == cut(L1['a'], "A part's light.", 'P2C-83 stands.') + ' ' + a_why + ' The tool does not list such lights.'
    # P2C-161 (b): its last sentence gave the mark to the light too; P2C-170 (d), the later, gives it to ground alone
    b_kept = cut(L1['b'], 'What may stand outside the box, said once.', 'is a fault and moves in.')
    assert L1['b'] == b_kept + ' The mark `bleed` is for those two only.'
    e7 = once(L7['e'], 'My ask of 2:29 PM is withdrawn.', "The lead's ask of 2:29 PM is withdrawn.")
    b7 = once(L7['b'], 'one line comes to me when it stands.', 'one line comes to the lead when it stands.')
    add_e = ('By P2C-161 (a): ' + a_rule
             + ' By P2C-161 (b), but for its last sentence, on the mark, which P2C-170 (d) changes: ' + b_kept
             + ' By P2C-170 (d), which is the later: ' + L7['d']
             + ' By P2C-161 (c): ' + L1['c']
             + ' By P2C-170 (b): ' + no_first_person(b7, 'P2C-170 (b)')
             + ' By P2C-170 (e): ' + no_first_person(e7, 'P2C-170 (e)')
             + ' By P2C-161 (d), where (j) is P2C-147 (j), a rule of LR511: ' + L1['d'])
    s = para_end(s, '(e) Where things lie.', add_e)

    # ---- (l) of the rule: P2C-161 (f), P2C-170 (f), P2C-161 (g) and (h), P2C-170 (a)
    a7 = once(L7['a'], "MEASURED by me on the kit's files:", "MEASURED by the lead on the kit's files:")
    add_l = ('By P2C-161 (f), where (b) is P2C-161 (b): ' + L1['f']
             + ' By P2C-170 (f), which is the later on the loose files and names all five: ' + L7['f']
             + ' By P2C-161 (g): ' + L1['g']
             + ' By P2C-161 (h), where the letters are that ruling\'s own: ' + L1['h']
             + ' By P2C-170 (a), of three icons of the compose tool: ' + no_first_person(a7, 'P2C-170 (a)'))
    s = para_end(s, '(l) Who does what.', add_l)

    # ---- the Why: the reasons under (d) and (e), the two heads after the head of P2C-154
    c7 = once(L7['c'], 'MEASURED by me:', 'MEASURED by the lead:')
    s = para_end(s, '(d) Why 0.75:', 'By P2C-170 (c): ' + no_first_person(c7, 'P2C-170 (c)'))
    e1 = once(L1['e'], 'My arithmetic:', "The lead's arithmetic:")
    s = para_end(s, '(e) By P2C-154 (e), of a span\'s caps:',
                 'By P2C-161 (a). ' + a_why + ' By P2C-161 (e), which gives the reasons of P2C-161 (d), laid at (e) of the rule: ' + no_first_person(e1, 'P2C-161 (e)'))
    amends = cut(p161, 'It amends P2C-141 (e) and completes P2C-147 (j) and (o).', 'It amends P2C-141 (e) and completes P2C-147 (j) and (o).')
    read1 = cut(p161, 'the composed Store on the four shapes,', "the World map's row with Back's ring")
    head161 = ('Three completions of the window rule, P2C-161, 2:12 PM MT, Dec 1, 2026 '
               '(`research/round7/lead/integrate3/rulings_out/P2C-161.md`, points (a) to (h)), are laid in whole at their places and named there: '
               'P2C-161 (a) to (d) at (e) of the rule; the reason of P2C-161 (a) and P2C-161 (e) at (e) of the Why; P2C-161 (f), (g) and (h) at (l) of the rule. '
               + amends + ' The sentence of (e) on what a layout draws outside its design box is changed where it stands, and now names the light. '
               'One sentence of P2C-161 (b), on the mark `bleed`, is not laid in: P2C-170 (d), the later, gives the mark to ground alone. '
               "For the ruling, by its head: the Store writer's `research/round7/reports/store_layout_writer/close/READING.md` (b) 1 and 2, the Ending writer's (b) 14, "
               "the tool builder's mail of 2:09 PM MT with `out/proof/P2C-147_lists/`; opened by Project Planner: " + read1 + '. '
               "Its head names the rows LR515 and LR511. It is the lead's PROPOSAL.")
    icons = cut(p170, 'the three tool icons on a dark plate', 'the three tool icons on a dark plate')
    head170 = ("The lead's ruling on the compose tool, P2C-170, 3:00 PM MT, Dec 1, 2026 "
               '(`research/round7/lead/integrate3/rulings_out/P2C-170.md`, points (a) to (g)), is laid in whole at its places and named there: '
               'P2C-170 (b), (d), (e) and (g) at (e) of the rule; P2C-170 (c) at (d) of the Why, where the percentage it speaks of stands and is changed where it stands; '
               'P2C-170 (a) and (f) at (l) of the rule. '
               "For the ruling, by its head: the compose tool builder's mails on release 2 and on its find; opened by Project Planner: " + icons
               + ", in a picture of the lead's own that is no file of the repo; the lead's own arithmetic on the window sizes; `layouts/` as it stands. "
               "Its head names the rows LR515 and LR491, and also LR511. It is the lead's PROPOSAL. "
               'The names `layouts/`, `rules.json` and `out/proof/` of the two rulings are of the compose tool\'s folder, `research/round7/compose/`.')
    anchor = "LR515's Point names them after LR311 and LR513.\n"
    s = once(s, anchor, anchor + head161 + '\n' + head170 + '\n')

    # ---- the summary row
    s = once(s, "are laid in at their places, and so are the lead's answers P2C-154 (b) to (g).",
             "are laid in at their places, as are the lead's answers P2C-154 (b) to (g) and P2C-161 and P2C-170.")
    s = once(s, "The errata, P2C-151, 12:46 PM MT, are laid in, and the lead's answers on the row, P2C-154, 1:05 PM MT.",
             "The errata, P2C-151, 12:46 PM MT, are laid in, and the lead's answers on the row, P2C-154, 1:05 PM MT; "
             "then the completions P2C-161, 2:12 PM MT (a part's light, a scroll window's last row, the page frame), and P2C-170, 3:00 PM MT (the compose tool).")
    return s

def eleventh(s):
    """The eleventh build (the lead's mail of 3:37 PM MT, lay_in/lead_mail_1537.txt): P2C-172 (a) to (f), whole; P2C-177 (a) to (f),
    the lead's answers on this row; one sentence for P2C-175 at P2C-170 (a). What P2C-172 amends is changed where it stands."""
    p172 = open(P172, encoding='utf-8').read()
    p177 = open(P177, encoding='utf-8').read()
    mail = open(MAIL1537, encoding='utf-8').read()
    L2 = {x: letter(p172, x) for x in 'abcdef'}
    L7 = {x: letter(p177, x) for x in 'abcdef'}
    L2['a'] = once(L2['a'], 'MEASURED by me in the layouts as they stand:', 'MEASURED by the lead in the layouts as they stand:')
    L2['c'] = once(L2['c'], 'what I saw composed', 'what the lead saw composed')
    L7['b'] = once(L7['b'], "(my arithmetic on the table's lines)", "(the lead's arithmetic on the table's lines)")
    L7['b'] = once(L7['b'], '(`TABLE.md` line 269)', '(`research/round7/reports/window_mock_maker/TABLE.md` line 269)')
    for x in L2:
        no_first_person(L2[x], 'P2C-172 (%s)' % x)
    for x in L7:
        no_first_person(L7[x], 'P2C-177 (%s)' % x)

    # ---- (e) of the rule: what P2C-172 (b) and (d) amend, changed where it stands; then P2C-172 (b) and (d) and P2C-177 (a)
    s = once(s, "but that ground and, by P2C-161 (a) and (b), a part's light within 7 pt.",
             "but that ground and, by P2C-161 (a) and (b) with their number as P2C-172 (b) amends it, a part's light within its own reach: "
             "7 pt for a focus ring, 10 pt for the gold glow.")
    s = once(s, "By P2C-161 (a): A part's light.", "By P2C-161 (a), its number as P2C-172 (b) amends it: A part's light.")
    s = once(s, 'may reach outside the box by `w.ring_reach`, 7 pt, at most.',
             'may reach outside the box by its own reach and no further: a focus ring by `w.ring_reach`, 7 pt, the gold glow by 10 pt.')
    s = once(s, 'By P2C-161 (b), but for its last sentence, on the mark, which P2C-170 (d) changes: What may stand',
             'By P2C-161 (b), its number and its last sentence, on the mark, as P2C-172 (b) and (d) amend them: What may stand')
    s = once(s, 'marked as ground by the layout; and a light within 7 pt. Every other part outside the box is a fault and moves in.',
             'marked as ground by the layout; and a light within its own reach. Every other part outside the box is a fault and moves in. '
             'The mark `bleed` is for those two as P2C-172 (d) reads them: ground, and the one box of a light.')
    s = once(s, "By P2C-170 (d), which is the later: `bleed` and lights. The mark `bleed` is for ground alone. "
                "A part's light that reaches 7 pt or less outside its box needs no mark (P2C-161 (a)); the tool counts it as the part's.",
             "By P2C-170 (d), its sentence on the mark and its number as P2C-172 (d) and (b) amend them: `bleed` and lights. "
             "The mark `bleed` is for ground and, by P2C-172 (d), for the one box of a light. "
             "A part's light that reaches its own reach or less outside its box (7 pt a focus ring, 10 pt the gold glow) needs no mark (P2C-161 (a)); "
             "the tool counts it as the part's."
             " By P2C-172 (b), which amends that number: " + L2['b']
             + " By P2C-172 (d), which settles the mark: " + L2['d']
             + " By P2C-177 (a): " + L7['a'])

    # ---- (d) of the rule: the device's own window, named once beside its rounded name (P2C-177 (c))
    s = once(s, '(Galaxy Z Fold7 inner, 750 by 832 pt, s_ipad 0.732)',
             "(Galaxy Z Fold7 inner, 750 by 832 pt, the rounded name of the device's own window of 749.71 by 832 pt (P2C-177 (c)), s_ipad 0.732)")

    # ---- (l) of the rule: P2C-172 (e) and (f) before P2C-170 (a), which stays at the end; the sentence for P2C-175; P2C-177 (d)
    at = 'By P2C-170 (a), of three icons of the compose tool:'
    s = once(s, at, "By P2C-172 (e), where the letters are that ruling's own: " + L2['e'] + ' By P2C-172 (f): ' + L2['f'] + ' ' + at)
    s175 = ("The sentence that stood before that one, on the Upgrades' two rows, fell by P2C-175 (c), of 3:32 PM MT, which amends P2C-147 (i) and P2C-170 (a): "
            "the Upgrades' three single purchases wear the landed pieces, `REVIVE` `icon.single.winged_heart`, `EXTRA REROLL` `icon.single.card_pair` "
            "and `CHEST REDRAW` `icon.single.chest`, so the three stand-ins end (the lettered disc on `REVIVE`, and `icon.reroll.light` on the two rows), "
            "and the ask for `icon.stat.revive`, `icon.stat.reroll` and `icon.stat.redraw` is withdrawn (P2C-175 (d)).")
    p175 = open(P172.replace('P2C-172', 'P2C-175'), encoding='utf-8').read()
    for name in re.findall(r'`([^`]+)`', s175):
        if '`%s`' % name not in p175:
            sys.exit('the sentence for P2C-175 names `%s`, which that ruling does not' % name)
    s = once(s, " On the Upgrades' two rows `icon.reroll.light` stays a STAND-IN until `icon.stat.reroll` and `icon.stat.redraw` land. This amends P2C-147 (i).",
             ' This amends P2C-147 (i). ' + s175 + ' By P2C-177 (d): ' + L7['d'])

    # ---- (d) of the Why: the base of every share, said once; the figures of the whole window; 48.7%
    s = once(s, 'over 44.3% of the window, best fit the iPad page over 72.9% of the window less its insets (P2C-170 (c)) at s 0.832;',
             'over 44.3% of the window less its insets, best fit the iPad page over 72.9% of the same at s 0.832 (the base by P2C-170 (c) and P2C-177 (b));')
    m = cut(mail, 'The four figures of the whole window', '60.491.')
    m = once(m, 'MEASURED by me at 3:37 PM MT', 'MEASURED by the lead at 3:37 PM MT')
    m = once(m, '(window_mock_maker/bestfit_p2c141.py)', '(`research/round7/reports/window_mock_maker/bestfit_p2c141.py`)')
    s = para_end(s, '(d) Why 0.75:', 'By P2C-177 (b): ' + L7['b'] + " By the lead's mail of 3:37 PM MT: " + no_first_person(m, 'the mail of 3:37 PM MT')
                 + ' By P2C-177 (c): ' + L7['c'])

    # ---- (e) of the Why: the find and the reasons of P2C-172
    s = para_end(s, "(e) By P2C-154 (e), of a span's caps:", 'By P2C-172 (a): ' + L2['a'] + ' By P2C-172 (c): ' + L2['c'])

    # ---- the heads of the Why
    s = once(s, 'One sentence of P2C-161 (b), on the mark `bleed`, is not laid in: P2C-170 (d), the later, gives the mark to ground alone. ',
             'The number of P2C-161 (a) and (b) and the last sentence of P2C-161 (b), on the mark `bleed`, stand as P2C-172 (b) and (d) amend them. ')
    amends = cut(p172, 'It amends the number of P2C-161 (a) and P2C-170 (d).', 'It amends the number of P2C-161 (a) and P2C-170 (d).')
    mail2 = cut(p172, "the library builder's mail of 3:08 PM MT, on the Codex writer's find and the Boss writer's", "the Boss writer's")
    read2 = cut(p172, '`dk/widgets.py` lines 3371 to 3381, P2C-128 (c), P2C-161 (a) and (b), P2C-170 (d)', '`dk/widgets.py` lines 3371 to 3381, P2C-128 (c), P2C-161 (a) and (b), P2C-170 (d)')
    meas2 = cut(p172, '`glow_reach()` 10, `ring_reach()` 7, the four design boxes', '`glow_reach()` 10, `ring_reach()` 7, the four design boxes')
    head172 = ("A light's reach, P2C-172, 3:11 PM MT, Dec 1, 2026 "
               '(`research/round7/lead/integrate3/rulings_out/P2C-172.md`, points (a) to (f)), is laid in whole at its places and named there: '
               'P2C-172 (b) and (d) at (e) of the rule; P2C-172 (e) and (f) at (l) of the rule; P2C-172 (a) and (c), the find and the reasons, at (e) of the Why. '
               + amends + ' What it amends is changed where it stands: the 7 pt of P2C-161 (a) and (b) and of P2C-170 (d), and the two sentences on the mark `bleed`, '
               'the last one of P2C-161 (b), which the row did not carry before, and the one of P2C-170 (d). '
               'For the ruling, by its head: ' + mail2 + '; read by Project Planner: ' + read2 + '; MEASURED by the lead at 3:10 PM MT: ' + meas2 + '. '
               "Its head names the rows LR515 and LR511, and also LR507. It is the lead's PROPOSAL. "
               "The names `dk/widgets.py` and `dk/el.py` are of the compose tool's folder too.")
    read7 = cut(p177, 'line 269, `BF.tsv` lines 49, 55, 64 and 77, `rulings/LR515.md` lines 13 and 49, `rulings/LR513.md` line 153', '`rulings/LR513.md` line 153')
    read7 = once(read7, '`BF.tsv`', '`research/round7/reports/window_mock_maker/BF.tsv`')
    read7 = once(read7, '`rulings/LR515.md`', '`game-plan/rulings/LR515.md`')
    read7 = once(read7, '`rulings/LR513.md`', '`game-plan/rulings/LR513.md`')
    head177 = ("The lead's answers on this row as it stood at its tenth build, P2C-177, 3:37 PM MT, Dec 1, 2026 "
               "(`research/round7/lead/integrate3/rulings_out/P2C-177.md`, points (a) to (h)), answer the run rows writer's eight points and are laid in at their places: "
               'P2C-177 (a) at (e) of the rule; P2C-177 (b) and (c) at (d) of the Why, with the size of the device\'s own window named once at (d) of the rule; '
               'P2C-177 (d) at (l) of the rule, after the sentence it asks for; P2C-177 (e) and (f) in this paragraph. '
               'P2C-177 (g) is on row LR513 and is laid in there; P2C-177 (h), which says who a word of P2C-167 (c) names, is not laid in. '
               "For the ruling, by its head: the run rows writer's report of 3:26 PM MT and its `research/round7/reports/run_rows_writer/close/READING.md`, tenth build; "
               'read by Project Planner: `research/round7/reports/window_mock_maker/TABLE.md` ' + read7 + ", the Store writer's edit for P2C-163 (c). "
               "Its head names the row LR515, and also LR513 and LR432. It is the lead's PROPOSAL. "
               'By P2C-177 (e), of the note that the closing list carries on old row LR432 for P2C-161 (d): ' + L7['e']
               + ' By P2C-177 (f), of the summary row: ' + L7['f'])
    anchor = "are of the compose tool's folder, `research/round7/compose/`.\n"
    s = once(s, anchor, anchor + head172 + '\n' + head177 + '\n')

    # ---- the summary row: P2C-172 and P2C-177 named, within 1,500 characters; "the lead's answers" left it
    s = once(s, "as are the lead's answers P2C-154 (b) to (g) and P2C-161 and P2C-170.",
             'as are P2C-154 (b) to (g), P2C-161, P2C-170, P2C-172 and P2C-177.')
    s = once(s, 'and P2C-170, 3:00 PM MT (the compose tool).',
             "and P2C-170, 3:00 PM MT (the compose tool); then P2C-172, 3:11 PM MT (a light's reach: 7 pt for a focus ring, 10 pt for the gold glow), "
             "and the lead's answers on the row as it stood at its tenth build, P2C-177, 3:37 PM MT.")
    return s

def main():
    p = open(P154, encoding='utf-8').read()
    mail = open(MAIL, encoding='utf-8').read().strip()
    s = open(os.path.join(HERE, '50_window.sixth_build.txt'), encoding='utf-8').read()
    b, c, d, e, f, g = (letter(p, x) for x in 'bcdefg')
    sentence = cut(mail, 'MEASURED by me (', 'on 2 layouts.')
    note = cut(b, '`(Read with LR515 of Dec 1, 2026:', "window's scale.)`")

    # (b) the Point names LR125 and LR241 after LR311 and LR513
    s = once(s, '(changes LR302 (2); read with LR311 and LR513)', '(changes LR302 (2); read with LR311, LR513, LR125 and LR241)')

    # the head of P2C-154 and (b), a paragraph of the Why after the one on the errata
    b_words = cut(b, "P2C-141's head governs:", "LR515's Point names them after LR311 and LR513.").replace('My mail of 11:58 AM MT', "The lead's mail of 11:58 AM MT")
    head = ("The lead's answers to the rows writer's nine points on this row, P2C-154, 1:05 PM MT, Dec 1, 2026 "
            "(`research/round7/lead/integrate3/rulings_out/P2C-154.md`, points (b) to (g)), are laid in at their places and named there: "
            "P2C-154 (b) in the Point and in this paragraph; P2C-154 (c) at (i) of the Why; P2C-154 (d) at (j) of the rule; "
            "P2C-154 (e) at (e), in the rule and in the Why; P2C-154 (f) at (g) of the Why; P2C-154 (g) at (f), in the rule and in the Why. "
            "For them, by the ruling's head: the rows writer's `research/round7/reports/run_rows_writer/close/READING.md`, its last section read whole by Project Planner; "
            "`research/round7/reports/window_mock_maker/TOUCH.md` lines 11 and 30 to 60 and the erratum's line on (j) read by Project Planner; "
            "the old rows LR125, LR241, LR302 and LR311 read by their heads. The answers complete P2C-141 and P2C-151 and are the lead's PROPOSAL. "
            "P2C-154 (a), which accepts the row as built, and P2C-154 (h), which says that two of the nine points need nothing, are not laid in. "
            "By P2C-154 (b), of the rows the Point names: " + b_words)
    assert note in head
    anchor = 'The errata too are the lead\'s PROPOSAL.\n'
    s = once(s, anchor, anchor + head + '\n')

    # (c) the label of 600, in the Why under (i)
    c_words = cut(c, 'The label is STATED:', 'as the researcher read it.')
    s = once(s, "The ruling gives Android's line no label and no page; the researcher's file has the page "
                "[Android, Use window size classes](https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes).",
             'By P2C-154 (c), of Android\'s line: ' + c_words)

    # (d) where 400 by 820 pt stands, at the end of (j) of the rule
    d_words = cut(d, "The figure is the mock maker's,", 'prints as 1.01.')
    j_end = 'the iPhone pictures of P2C-146 (a) are real runs laid by this rule.'
    s = once(s, j_end, j_end + ' By P2C-154 (d), of the 400 by 820 pt: ' + d_words +
             ' It stands in `research/round7/reports/window_mock_maker/ERRATUM_P2C-141.md`, the line on (j).')

    # (e) a span's caps: the two places of P2C-151 (c) mended in the rule, the one meaning after them, the rest in the Why
    wording = cut(e, '`its height and its caps are times the scale, its caps are not stretched, and its run lengthens`', 'lengthens`').strip('`')
    s = once(s, 'P2C-151 (c), in full: The field `pin` of (e) has eleven values, not ten: the nine anchors',
             'P2C-151 (c), in full but for two places that P2C-154 (e) mends (the count of the values, and the words on a span\'s caps): '
             'The field `pin` of (e) has eleven values: the nine anchors')
    s = once(s, 'its height and its caps are times the scale and its run lengthens;', wording + ';')
    e_rule = cut(e, "A span's caps scale with s like every other part,", 'only the run between them grows.')
    tool = "The form is the tool builder's PROPOSAL, taken."
    s = once(s, tool, tool + ' By P2C-154 (e): ' + e_rule)
    e_why = cut(e, 'One meaning, two wordings.', 'One meaning, two wordings.') + ' ' + cut(e, "P2C-141 (e)'s `its caps keep their size`", 'nine anchors and `span`.')
    f_why_at = '(f) By P2C-151 (b),'
    s = once(s, f_why_at, '(e) By P2C-154 (e), of a span\'s caps: ' + e_why + '\n' + f_why_at)

    # (g) a list's window: the rule's words at the end of (f) of the rule, the stricter reading and the reason in the Why under (f)
    g_rule = cut(g, "a list's window is not a stop", "ends at the window's edge.")
    f_end = 'A control inside a control does not stop it, and the inner one wins where both lie.'
    s = once(s, f_end, f_end + " By P2C-154 (g), of a list's window: " + g_rule)
    g_first = cut(g, '`TOUCH.md` carries a stricter reading', '(MEASURED by the mock maker).')
    g_why = cut(g, 'Why: the hit rectangles are made by the build', 'stands on the main column.')
    f_why_end = 'The squares at a block\'s edge (Pause, Back, Settings) are the ones the free side saves.'
    s = once(s, f_why_end, f_why_end + " By P2C-154 (g), of the mock maker's file: " + g_first +
             ' The rule is the main column, and it is now said in words: the words stand at the end of (f) of the rule. ' + g_why)

    # (f) the hit sides of the iPhone SE 3 and iPhone 8: the mock maker's sentence, in the Why under (g)
    f_mid = cut(f, '0.835 itself was not run.', 'three words fall and I am told.')
    f_mid = (f_mid.replace('to the run rows writer and to me;', 'to the run rows writer and to the lead;')
                  .replace('in place of mine.', "in place of the lead's.").replace('fall and I am told.', 'fall and the lead is told.'))
    assert ' me;' not in f_mid and 'mine' not in f_mid and ' I ' not in f_mid
    g_why_at = '(g) The labels of (g) stand in the Ruling.'
    s = once(s, g_why_at, g_why_at + " By P2C-154 (f), of (g)'s three words on the iPhone SE 3 and iPhone 8, `hit sides still 44`, which rested on the third run of (f): "
             + f_mid + ' The sentence, in the mock maker\'s words, from its mail with the clock read 1:06 PM MT: "' + sentence
             + '" No side is under 44 pt in it, so the three words stand.')

    # a sentence of the rows writer on the errata, which P2C-154 (g) made too wide: 0.821 stands again, for another thing
    s = once(s, 'A number that P2C-151 withdrew is not printed.',
             'A number that P2C-151 withdrew is not printed for the thing it was withdrawn from; one of them, 0.821, stands again under (f) of the Why, '
             'where P2C-154 (g) gives it for another thing.')

    # the summary row
    s = once(s, 'A summary; it rules nothing by itself. The errata P2C-151 (a) to (d) are laid in at their places.',
             "A summary; it rules nothing by itself. The errata P2C-151 (a) to (d) are laid in at their places, and so are the lead's answers P2C-154 (b) to (g).")
    s = once(s, 'The errata, P2C-151, 12:46 PM MT, are laid in.',
             "The errata, P2C-151, 12:46 PM MT, are laid in, and the lead's answers on the row, P2C-154, 1:05 PM MT.")

    s = late(s)
    s = eleventh(s)

    if '\u2014' in s:
        sys.exit('an em dash')
    open(os.path.join(CLOSE, 'src', '50_window.txt'), 'w', encoding='utf-8').write(s)
    print('src/50_window.txt written: %d lines (%d before)' % (s.count('\n'), open(os.path.join(HERE, '50_window.sixth_build.txt'), encoding='utf-8').read().count('\n')))

if __name__ == '__main__':
    main()
