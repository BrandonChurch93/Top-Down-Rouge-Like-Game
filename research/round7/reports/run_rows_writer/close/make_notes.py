#!/usr/bin/env python3
"""Writes notes.json: the notes for old rows (LR1 to LR477) that the rulings of LR478 to LR486, LR490, LR513, LR515 and LR516 change or add to.
The form is the one notes_apply.py of the part 8 rows writer reads: row, by, where, note; with old (the old row's words
that no longer hold as they stand, letter for letter; empty where the row only gains) and from.
The two notes by LR515 are the lead's words of 12:36 PM MT, Dec 1, 2026, with the row's date by P2C-139 (h): the one on LR302
is a closing note, "(Changed by LR515 ...", where "end" (the end of the old Ruling cell); the one on LR311 a head note.
The two notes on LR125 and LR241 are the lead's words of P2C-154 (b), 1:05 PM MT, letter for letter (one note, two rows); they
name no letter of P2C-141, and the script holds them against rulings_out/P2C-154.md.
The note on LR410 (the thirteenth build) is asked for by P2C-189 (d): `PACKS` among the doors that buy, shown disabled in the read-only second tab.
The note on LR381 (the twelfth build) is this writer's proposal by P2C-184 (c): Main's fourth door in a build with the setting `packs` on.
Checks before it writes: the old row exists once; every string of old stands in that row; the note opens "(Read with LR"
(a closing note "(Changed by LR"), ends ".)" and holds no bar; every LR<n> (<k>) the note names from LR478 on is a row and a part that this folder builds.
Exit 1 and nothing written on any miss. Standard library only.

Usage: python3 make_notes.py
"""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build_rows

R7 = '/home/user/workspace/dk_decisions/round7/'
OLD_FILES = ['/tmp/plan_stage1/v0/game-plan/LEAD-RULINGS.md'] + [R7 + w + '/rows.md' for w in (
    'run_rows_writer', 'menu_rows_writer', 'board_rows_writer', 'marks_kit_rows_writer', 'part8_rows_writer')]
N30 = 'of Nov 30, 2026'
P154 = '/home/user/workspace/dk_decisions/round7/lead/integrate3/rulings_out/P2C-154.md'
NOTE_154 = "(Read with LR515 of Dec 1, 2026: the sizes of this row are those of the reference window; in a real window each is multiplied by the window's scale.)"

NOTES = [
 ('LR321', 'LR481 (3)', 'changes', ['spare padding down to 8 pt'],
  "(Read with LR481 (3) %s: spare padding down to the frame's band plus 2 pt, never under 8 pt.)" % N30),
 ('LR314', 'LR481 (4)', 'changes', ['at least 36 pt high', 'The ribbon grows to keep 8 pt above and below its words',
                                    'one line of 12 pt stands in the 36 pt ribbon'],
  "(Read with LR481 (4) %s: the ribbon keeps its band plus 2 pt (13 pt) on all four sides of what it holds, a picture included, and one line of 12 pt stands in a ribbon 40.5 pt high; since the notices moved to a notice plate these numbers bind nothing drawn today and stand for a later use of the piece.)" % N30),
 ('LR240', 'LR481 (4)', 'changes', ['`ribbon.caption` is at least 36 pt high and grows to keep 8 pt above and below its words'],
  "(Read with LR481 (4) %s: the ribbon keeps its band plus 2 pt (13 pt) on all four sides of what it holds, a picture included, and one line of 12 pt stands in a ribbon 40.5 pt high; since the notices moved to a notice plate these numbers bind nothing drawn today and stand for a later use of the piece.)" % N30),
 ('LR351', 'LR485', 'changes', ['The cap never takes room from the word or the count.'],
  "(Read with LR485 %s: by its closing note, which is of LR487, the cap stands at the plate's trailing end, inside the frame's band; where icon, word and cap do not hold together the icon is not drawn while a cap is shown, and where the word and the cap still do not hold the word takes its next step in that state only; the plate's size and place never change with the device.)" % N30),
 ('LR473', 'LR490 (7)', 'changes', ['Who gets one is in RULING-MARKS-WHO MW1:'],
  "(Read with LR490 (7) %s: the line of words names the row and not the lead's file: Who gets one is in LR467.)" % N30),
 ('LR477', 'LR490 (10)', 'changes', ['`cone_arc_surround_L` = 0.031 L'],
  "(Read with LR490 (10) %s: it is one setting for every front, `front_surround_L` = 0.031 L, never under 2 px; `cone_arc_surround_L` is the same setting under its first name, and the plan uses `front_surround_L`.)" % N30),
 ('LR354', 'LR490 (5)', 'changes', ['cancel left and confirm right'],
  "(Read with LR490 (5) %s: where the two words do not stand whole side by side the buttons are stacked, the confirm above and the cancel at the bottom; the focus rule does not change.)" % N30),
 ('LR407', 'LR490 (5)', 'changes', ['cancel on the left'],
  "(Read with LR490 (5) %s: where the two words do not stand whole side by side the buttons are stacked, the confirm above and the cancel at the bottom; the focus rule does not change.)" % N30),
 ('LR341', 'LR490 (6)', 'adds', [],
  "(Read with LR490 (6) %s: the mouse is the keyboard's device; and, by its closing note of LR491, on the computer, while `Mouse control` is `Steer`, the `Hold to ride` lesson shows the painted mouse in place of the W A S D caps, a movement key turns it to the caps and a mouse press turns it back; with `Hold click to steer` off the mouse is unlit and the words are `Point to ride`; for touch the ring and knob stay.)" % N30),
 ('LR394', 'LR490 (16)', 'adds', [],
  "(Read with LR490 (16) %s: while LR403 (a) stays, the row shows while a keyboard or a controller is attached; with one of the two the view holds that one list and no tabs.)" % N30),
 ('LR403', 'LR490 (16)', 'adds', [],
  "(Read with LR490 (16) %s: with a controller and no keyboard the row still shows and the view holds the controller's list alone, no tabs; if (a) is kept, the lead's proposal for the row and the view's title is `Remap controls`.)" % N30),
 ('LR409', 'LR490 (1) and (3)', 'changes', ['the sentence `menu.save.incompatible`'],
  "(Read with LR490 (1) and (3) %s: Back does nothing on this view; a save that is broken and not of a newer version shows the sentence `menu.save.unreadable` in the place of `menu.save.incompatible`, and the three buttons are the same in both cases.)" % N30),
 ('LR408', 'LR490 (2)', 'adds', [],
  "(Read with LR490 (2) %s: a save that fails in live play gives no cue at that moment; the cue, sound and banner together, is given on the first screen after it where the banner stands.)" % N30),
 ('LR390', 'LR490 (15)', 'adds', [],
  "(Read with LR490 (15) %s: in the Resume card's place stands a dark card with the heading `RESUME` and the warning line, not gold and without a glow, which can be pressed and opens this panel; after `DISCARD` it is gone and no receipt stands in its place.)" % N30),
 ('LR465', 'LR490 (8) and (11)', 'adds', [],
  "(Read with LR490 (8) and (11) %s: `FX11-1` is laid again with its missile drawn by the shot's values once the lead has confirmed them; and what a front is painted in, with the one way to move a fixture onto the painted footprint.)" % N30),
 ('LR474', 'LR490 (8) and (14)', 'adds', [],
  "(Read with LR490 (8) and (14) %s: `FX11-1` is laid again with the game's shot once the shot's start values are confirmed; and what Highlight enemy attacks widens and what keeps its width.)" % N30),
 ('LR464', 'LR490 (9), (10), (11) and (14)', 'adds', [],
  "(Read with LR490 (9), (10), (11) and (14) %s: `bolt_track_ghost_strength` is an opacity from 0 to 1 in the blend the boards were painted with; the surround of a front's pale line is one setting for every front, `front_surround_L`; what a front is painted in and where the three built fronts stand; and what Highlight enemy attacks widens.)" % N30),
 ('LR333', 'LR490 (12)', 'adds', [],
  "(Read with LR490 (12) %s: where growing by 0.47 L closes a hole or a safe wedge, any place narrower than 0.94 L, the footprint is painted closed there; the hit rule does not change; the Bolt's track has round ends.)" % N30),
 ('LR458', 'LR490 (12)', 'adds', [],
  "(Read with LR490 (12) %s: where growing by 0.47 L closes a hole or a safe wedge, any place narrower than 0.94 L, the footprint is painted closed there and nothing is drawn to mark where the opening was; the hit rule does not change.)" % N30),
 ('LR471', 'LR490 (13)', 'adds', [],
  "(Read with LR490 (13) %s: how the preview's dashes are fitted to the outline, where a preview stands in the order, and how it closes in the first 0.15 s of the later mark's own tell.)" % N30),
 # LR5 and LR61: no note from this folder. By P2C-152 (d) their notes are the store plan writer's edits ST-023 and ST-024,
 # so that one row has one note from one hand; the two notes that stood here until the sixth build are taken out.
 ('LR302', 'LR515', 'changes', ['Room that a larger phone gives goes to the play field and to flexible gaps, never to scaling a control.'],
  "(Changed by LR515 of Dec 1, 2026 (P2C-141 (g)): the last sentence of point (2) falls; the floors are measured on the reference window and scale with the window.)"),
 ('LR311', 'LR515', 'adds', [],
  "(Read with LR515 of Dec 1, 2026 (P2C-141 (e)): a piece shown over the live field names its anchor.)"),
 # the tenth build: P2C-161 (d) completes P2C-147 (j) for every window that scrolls and names M55, LR432, whose sentence asks for a cut row always
 # the eleventh build: by P2C-177 (e) this note stays the only one on LR432 and gains LR506 (P2C-163 (c)), where the Store's numbers stand
 ('LR432', 'LR515', 'changes', ['The stock frame never shows less than one whole row of cards and one cut row'],
  "(Read with LR515 of Dec 1, 2026 (P2C-161 (d)) and LR506 (P2C-163 (c)): where the cut row cannot show a third of its height with the rows 6% lower or less, whole rows fill the window and the scroll bar alone says there is more; there is never a bare band under the last whole row.)"),
 # the twelfth build: P2C-184 (c) gives Main a fourth door in a build with the setting `packs` on; LR381 (M4) words the footer as three doors.
 # With the setting off, as in the showcase build, the old row holds as it stands, so the note is read with the row and does not close it.
 ('LR381', 'LR516', 'changes', ['a full three-door footer'],
  "(Read with LR516 of Dec 1, 2026 (P2C-184 (c)): in a build with the setting `packs` on, Main has a fourth door, `PACKS`, after `STORE`, `STABLE` and `CODEX`, which keep their places; with the setting off, as in the showcase build, the three doors stand as here.)"),
 # the thirteenth build: P2C-189 (d), of 5:30 PM MT, laid at the end of (c) of LR516: `PACKS` is one of the doors that buy in the read-only second tab,
 # and the rows writer lays a `Read with` note on LR410 (M33), whose Ruling has the doors that buy shown disabled. The old words hold; the note adds.
 ('LR410', 'LR516', 'adds', [],
  "(Read with LR516 of Dec 1, 2026 (P2C-184 (c), with P2C-189 (d)): in a build with the setting `packs` on, `PACKS` is one of the doors that buy on Main and is shown disabled in the read-only second tab with the others.)"),
 ('LR125', 'LR515', 'adds', [], NOTE_154),
 ('LR241', 'LR515', 'adds', [], NOTE_154),
]
P154_ROWS = ('LR125', 'LR241')   # the rows whose note is P2C-154 (b)'s

def main():
    old_rows = {}
    for f in OLD_FILES:
        for l in open(f, encoding='utf-8').read().split('\n'):
            m = re.match(r'\| (LR\d+) \|', l)
            if m:
                old_rows.setdefault(m.group(1), []).append(l)
    mine = {it['name']: it for it in build_rows.build()}
    bad, out = [], []
    for row, by, kind, old, note in NOTES:
        if len(old_rows.get(row, [])) != 1:
            bad.append('%s: the old row stands %d times' % (row, len(old_rows.get(row, []))))
            continue
        n = int(row[2:])
        if not 1 <= n <= 477:
            bad.append('%s: not a row from LR1 to LR477' % row)
        for o in old:
            if o not in old_rows[row][0]:
                bad.append('%s: these words are not in the old row: %s' % (row, o))
        base = re.match(r'LR\d+', by).group(0)
        closing = note.startswith('(Changed by LR')      # a closing note: it stands at the end of the old Ruling cell
        where = 'end' if closing else 'head'
        if '|' in note or not (note.startswith('(Read with LR') or closing) or not note.endswith('.)') or '\u2014' in note:
            bad.append('%s: the note\'s form' % row)
        opens = '(Changed by ' if closing else '(Read with '
        tail = r' \((?:P2C-141 \([a-l]\)|P2C-161 \([a-h]\))\): ' if base == 'LR515' and row not in P154_ROWS else ': '
        if base == 'LR516':   # a note by LR516 names the letter of P2C-184, which is the letter of the row
            tail = r' \(P2C-184 \([a-o]\)(?:, with P2C-189 \(d\))?\): '
            if ('P2C-189' in note) != (row == 'LR410'):
                bad.append('%s: P2C-189 (d) is named by the note on LR410 and by no other' % row)
            if row == 'LR410':   # P2C-189 (d): the ruling asks for the note, the old row has the doors, and LR516 carries (d) under (c)
                p189 = re.sub(r'\s+', ' ', open(os.path.join(os.path.dirname(P154), 'P2C-189.md'), encoding='utf-8').read())
                if '`PACKS` is one of the doors that buy and is shown disabled there. The rows writer lays a `Read with` note on LR410.' not in p189:
                    bad.append('LR410: P2C-189 (d) does not ask for the note in the words read')
                if 'the doors that buy shown disabled' not in old_rows[row][0]:
                    bad.append('LR410: the old row does not have the doors that buy shown disabled')
                if base in mine and not any(p.startswith('(c) ') and 'By P2C-189 (d): ' in p for p in build_rows.paras(build_rows.read_sources()[base]['R'])):
                    bad.append('LR410: (c) of LR516 does not carry P2C-189 (d)')
                if 'one of the doors that buy' not in note or 'shown disabled in the read-only second tab' not in note:
                    bad.append('LR410: the note does not say what P2C-189 (d) rules')
            if not note.startswith(opens + 'LR516 of Dec 1, 2026 (P2C-184 ('):
                bad.append('%s: a note by LR516 names it with the date of its ruling, Dec 1, 2026, and the letter of P2C-184' % row)
            for k in re.findall(r'P2C-184 \(([a-o])\)', note):
                if base in mine and not any(p.startswith('(%s) ' % k) for p in build_rows.paras(build_rows.read_sources()[base]['R'])):
                    bad.append('%s: LR516 has no paragraph (%s)' % (row, k))
        if row == 'LR432':   # P2C-177 (e): the one note on LR432 names LR506 too, where the Store's numbers stand (P2C-163 (c))
            tail = r' \(P2C-161 \(d\)\) and LR506 \(P2C-163 \(c\)\): '
            p163 = open(os.path.join(os.path.dirname(P154), 'P2C-163.md'), encoding='utf-8').read()
            p177 = open(os.path.join(os.path.dirname(P154), 'P2C-177.md'), encoding='utf-8').read()
            if 'row LR506' not in p163 or "(c) LR432's sentence" not in p163 or '`and LR506 (P2C-163 (c))`' not in p177:
                bad.append('LR432: P2C-163 does not name LR506 and LR432 at (c), or P2C-177 (e) does not give the words the note gains')
            if sum(1 for x in NOTES if x[0] == 'LR432') != 1:
                bad.append('LR432: more than one note; P2C-177 (e) keeps one')
        if not re.match(re.escape(opens + by + ' of ') + r'(Nov 30|Dec 1), 2026' + tail, note):
            bad.append('%s: the note does not open "%s%s of <the date>%s"' % (row, opens, by, ' (P2C-161 (d)) and LR506 (P2C-163 (c)): ' if row == 'LR432' else ' (P2C-184 (<letter>)): ' if base == 'LR516' else ' (P2C-141 (<letter>)): ' if base == 'LR515' and row not in P154_ROWS else ': '))
        if closing and (base != 'LR515' or kind != 'changes'):
            bad.append('%s: a closing note is for a row that LR515 changes' % row)
        if base == 'LR515':
            if row in P154_ROWS:
                if '`%s`' % note not in open(P154, encoding='utf-8').read():
                    bad.append('%s: the note is not the one P2C-154 (b) gives, letter for letter' % row)
                if base in mine and row not in mine[base]['whole'][1]:
                    bad.append('%s: the Point of LR515 does not name it' % row)
            elif not note.startswith((opens + 'LR515 of Dec 1, 2026 (P2C-141 (', opens + 'LR515 of Dec 1, 2026 (P2C-161 (')):
                bad.append('%s: a note by LR515 names it with the date of its ruling, Dec 1, 2026' % row)
            for k in re.findall(r'P2C-141 \(([a-l])\)', note):
                if base in mine and '(%s) ' % k not in mine[base]['whole'][2]:
                    bad.append('%s: LR515 has no point (%s)' % (row, k))
            for k in re.findall(r'P2C-161 \(([a-h])\)', note):
                if base in mine and 'By P2C-161 (%s)' % k not in mine[base]['whole'][2]:
                    bad.append('%s: the Ruling of LR515 does not carry P2C-161 (%s)' % (row, k))
            if closing and old and not old_rows[row][0].split(' | ')[2].count(old[0]) == 1:
                bad.append('%s: the sentence that falls does not stand once in the old Ruling cell' % row)
        if base == 'LR513' and not note.startswith('(Read with LR513 of Dec 1, 2026: '):
            bad.append('%s: a note by LR513 names it with the date of its ruling, Dec 1, 2026' % row)
        if base not in mine:
            bad.append('%s: %s is not a row of this folder' % (row, base))
        else:
            ruling = mine[base]['whole'][2]
            for k in re.findall(r'\((\d+)\)', by):
                if '(%s) ' % k not in ruling:
                    bad.append('%s: %s has no part (%s)' % (row, base, k))
        if (kind == 'changes') != bool(old):
            bad.append('%s: said to %s, but old holds %d passages' % (row, kind[:-1], len(old)))
        for name in re.findall(r'`([^`]+)`', note):
            if '`%s`' % name not in mine[base]['whole'][2]:
                bad.append('%s: the name `%s` is not in the Ruling of %s' % (row, name, base))
        out.append({'row': row, 'by': by, 'where': where, 'note': note, 'old': old, 'from': 'run_rows_writer'})
    # notes that a ruling asks for by name must stand: LR410 (P2C-189 (d)), LR432 (P2C-177 (e)), LR381 (P2C-189 (h) keeps it)
    for row in ('LR410', 'LR432', 'LR381'):
        if not any(x[0] == row for x in NOTES):
            bad.append('%s: the note that a ruling asks for or keeps is not in the list' % row)
    if len(set(x['row'] for x in out)) != len(out):
        bad.append('a row is named twice')
    for b in bad:
        print('MISS', b)
    if bad:
        return 1
    json.dump(out, open(os.path.join(HERE, 'notes.json'), 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    print('%d notes written to notes.json: %d change words of the old row, %d add to it; every quoted word found in its old row; '
          '%d at the head of the old Ruling cell, %d at its end'
          % (len(out), sum(bool(x['old']) for x in out), sum(not x['old'] for x in out),
             sum(x['where'] == 'head' for x in out), sum(x['where'] == 'end' for x in out)))
    return 0

if __name__ == '__main__':
    sys.exit(main())
