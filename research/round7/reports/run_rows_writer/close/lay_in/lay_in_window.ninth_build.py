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

    if '\u2014' in s:
        sys.exit('an em dash')
    open(os.path.join(CLOSE, 'src', '50_window.txt'), 'w', encoding='utf-8').write(s)
    print('src/50_window.txt written: %d lines (%d before)' % (s.count('\n'), open(os.path.join(HERE, '50_window.sixth_build.txt'), encoding='utf-8').read().count('\n')))

if __name__ == '__main__':
    main()
