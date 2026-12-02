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

    if '\u2014' in s:
        sys.exit('an em dash')
    open(os.path.join(CLOSE, 'src', '50_window.txt'), 'w', encoding='utf-8').write(s)
    print('src/50_window.txt written: %d lines (%d before)' % (s.count('\n'), open(os.path.join(HERE, '50_window.sixth_build.txt'), encoding='utf-8').read().count('\n')))

if __name__ == '__main__':
    main()
