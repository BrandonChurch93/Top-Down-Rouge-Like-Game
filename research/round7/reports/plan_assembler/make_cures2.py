#!/usr/bin/env python3
"""Writes cures2.json, the data of stage 2 that is not in another helper's file.

    python3 make_cures2.py --root <worktree in the stage 1 state>

The words of every cure are P2C-144's, the clerk's sheet's or a checker's, except where the entry
says "worded": "assembler". The list for item 89 (the barred sound word) is made from the files of
the stage 1 state: each hit outside code marks, with enough words round it to stand once in its file.
"""
import argparse, json, pathlib, re, glob, os
ap = argparse.ArgumentParser(); ap.add_argument('--root', required=True); a = ap.parse_args()
ROOT = pathlib.Path(a.root)
GP = 'game-plan/'
D = {}

# --- P2C-144's cures on plan lines (step 2). line = the line in the stage 1 state, for the report only.
P = []
def c(id, item, file, old, new, line, count=1, worded='P2C-144', note=''):
    P.append(dict(id=id, item=item, file=file, old=old, new=new, line=line, count=count, worded=worded, note=note))
c('C19-1', 19, GP+'SCREENS-run.md', '(LR354; the stacked order is a PROPOSAL of Project Planner, Nov 30, 2026)', '(LR354; the stacked order is LR490 (5))', 1019, worded='sheet item 19')
c('C19-2', 19, GP+'SCREENS-run.md', "LR341; the mouse's part is a PROPOSAL of Project Planner, Nov 30, 2026)", "LR341; the mouse's part is LR490 (6))", 859, worded='sheet item 19')
c('C49', 49, GP+'ENEMIES-lords.md', 'nothing bubbles in the dry pocket. Hear two hollow pulls through iron.', 'nothing bubbles in the dry pocket. Hear two hollow pulls through iron. (LR471 (1) point 4)', 253, worded='P2C-144 (a) 49')
c('C50', 50, 'PLAN.md', "Until the compose tool's next release lands under `research/round7/compose/`, the check stands in the working folder only.", "The text-fit check stands under research/round7/compose/dk/tests/check_text_real.py, in the compose tool's release.", 656, worded='P2C-144 (a) 50')
c('C51', 51, 'PLAN.md', '\n\nThe section Rulings LR231 to LR332 above lists three points as still being worked at 3:30 AM MT.',
  '\n\nHow the rulings LR333 to LR477 were written into the plan: fourteen integrators wrote them in, each checked by a second helper, and the edits were assembled on one copy. Four Bestiary entries of `game-plan/ENEMIES-rosters.md` stand as edited and carry no citation, since they are game text and the check measures the whole line: line 520 (`off their sightline`), line 632 (`off their aim line`), line 746 (`as the aim locks`) and line 860 (`their chime-line`). The ruling behind the four is LR467 (1) point 4.'
  '\n\nThe section Rulings LR231 to LR332 above lists three points as still being worked at 3:30 AM MT.', 757, worded='assembler', note='a new paragraph before the line')
c('C57-1', 57, GP+'BALANCE-feel.md', "for a regular's close strike or shot, which has no ground mark (LR467 (2))", "for a regular's close strike or shot, which has no ground mark (LR467 (1) points 3 and 4)", 123, worded='sheet item 57 (F02)')
c('C57-2', 57, GP+'BALANCE-build.md', 'but not from a closed lane or a marked reach attack.', 'but not from a closed lane or a reach attack.', 39, worded='P2C-144 (a) 57')
c('C79', 79, GP+'ENEMIES-elites.md', 'into a diagonal quadrant, where', 'into a diagonal quadrant, 1.95 L or more from his boots (LR471 (13) point 4), where', '501 and 605', count=2, worded='P2C-144 (k) 79')
c('C84', 84, GP+'GAME-PLAN-systems.md', 'naming the lord who gives it (LR441).', 'naming the lord who gives it (LR243, LR441).', 397, worded='sheet item 84 (SY04)')
c('C85-1', 85, GP+'GAME-PLAN-settings.md', 'The sizes are start values, judged before the build', 'The sizes are start values, to be judged before the build', 173, worded='sheet item 85')
c('C85-2', 85, GP+'GAME-PLAN-settings.md', 'and never under 2 px, and the game draws the true width. Why (MEASURED by the builder on Board C5', 'and never under 2 px, and the moving preview and the game draw the true width. Why (MEASURED by the builder on Board C5', 154, worded='sheet item 85')
c('C86-1', 86, GP+'SCREENS-menus.md', 'not a disabled Resume on Title or Main.', 'not a disabled Resume on Title or Main (an unreadable run shows the dark card of LR490 (15)).', 524, worded='assembler', note='P2C-144 (k) 86 orders the pointer; the words in the brackets are mine')
c('C86-2', 86, GP+'SCREENS-menus.md', '`BUY {item}?` (`menu.upgrades.buy_title`), keeping the exact name case, plus coin,', '`BUY {item}?` (`menu.upgrades.buy_title`), plus coin,', 532, worded='P2C-144 (k) 86')
c('C87', 87, GP+'GAME-PLAN-exact-rules.md', 'overflow count and gold and a total.', 'overflow count and gold and a total (how they are laid: LR356).', 59, worded='assembler', note='P2C-144 (k) 87 orders the pointer; the words in the brackets are mine')
c('C88-1', 88, 'README.md', 'and on Nov 30, 2026, after rulings LR222 to LR477:', 'and on Nov 30, 2026, after rulings LR222 to LR477, and on Dec 1, 2026, after rulings LR478 to LR517:', 30, worded='P2C-144 (m) 88; LR517 by P2C-186 (i)')
c('C88-2', 88, 'PLAN.md', 'the credits stay the title `CREDITS` over an empty panel with `BACK` and `WORLD MAP`;', 'the credits stay the title `CREDITS` over an empty panel;', 782, worded='P2C-144 (m) 88')
c('C88-3', 88, GP+'GAME-PLAN-systems.md', ' with `BACK` and `WORLD MAP`', '', 628, count=0, worded='P2C-144 (m) 88', note='S04: the half sentence is looked for and not found')
c('C90', 90, GP+'SCREENS-run.md', '`0.75 s` three narrow Bolt warning lines (center plus 35 degrees each side)', '`0.75 s` three Bolt warning lines (width by LR333 (6); center plus 35 degrees each side)', 977, worded='assembler', note='P2C-144 (k) 90: narrow is struck and LR333 (6) is cited; where the citation stands is mine')
c('C92-1', 92, GP+'SCREENS-run.md', '(`run.card.tool_dim_reroll`) there (rule DR, LR350).', '(`run.card.tool_dim_reroll`) there (rule DR, LR350). If the lines do not fit on a shape at a text size, the writer reports the miss; they are not hidden.', 1009, worded='P2C-144 (k) 92, the sentence is LR350\'s')
c('C92-2', 92, GP+'SCREENS-run.md', 'Option B, `324 L^2` (LR339); the sheet stands as the record of what he chose from.', 'Option B, `324 L^2` (LR339).', 1166, worded='P2C-144 (k) 92')
c('C92-3', 92, GP+'SCREENS-run.md', 'Each `UI54` tile is labelled by code `Layout fixture: values not modelled` (`LR102`).', "Each `UI54` tile is labelled by code `Layout fixture: values not modelled` (`LR102`). The pictures carry the Borderland Keep sample's values, with the label (LR102, LR343).", 987, worded='assembler', note='P2C-144 (k) 92 orders one sentence after the line; its words are mine')
c('C93-1', 93, 'references/SHEETS-PLAN.md', '`FX6-1` stays as the painted first picture of the shot in flight (the missile', '`FX6-1` stays as the painted first picture of the family (the missile', 2822, worded='sheet item 93')
c('C93-2', 93, 'references/SHEETS-PLAN.md', 'as it already is on `AT1-1` and `AT1-3`.', 'as it already is on `AT1-1`, `AT1-3` and the two tell-key clips.', 3060, worded='sheet item 93')
c('C82-1', 82, 'references/SHEETS-PLAN.md', "(The form of the lead's answer A18, point 2, and its small ruling N7.)", '(LR490 (7).)', 3121, worded='P2C-144 (l) 82')
c('C82-2', 82, 'references/SHEETS-PLAN.md', 'after the lead confirms the start values (N8).', 'after the lead confirms the start values (LR490 (8)).', 3128, worded='P2C-144 (l) 82')
HAND = 'The makers of Round 6 are closed. From Dec 1, 2026 this file is edited by hand (LR514).'
c('C83-1', 83, 'references/ROUND6-marks.md', '0 pictures to draw (MEASURED by code from the list).\n\nHow to read it:', '0 pictures to draw (MEASURED by code from the list).\n\n' + HAND + '\n\nHow to read it:', 3, worded='assembler')
c('C83-2', 83, 'references/ROUND6-plates.md', '23 entries, no picture to draw (MEASURED by code from the list).\n\nHow to read it:', '23 entries, no picture to draw (MEASURED by code from the list).\n\n' + HAND + '\n\nHow to read it:', 3, worded='assembler')
STRIP = 'across the whole panel, directly under the stat plates, over both boxes'
c('C94-1', 94, GP+'SCREENS-run.md', 'above the gold lines on the upright phone, at the head of the left column on the two-column shapes.', 'above the gold lines on the upright phone, ' + STRIP + ' on the two-column shapes (LR499 changes LR371).', 796, worded='P2C-144 (n), the clause; where it stands is mine')
c('C94-2', 94, GP+'SCREENS-run.md', "plus, in one strip at the head of this column, directly under the title and the header's values (LR371),", 'plus, in one strip ' + STRIP + ' (LR499 changes LR371),', 1305, worded='P2C-144 (n), the clause; where it stands is mine')
D['plan_cures'] = P

D['new_files'] = [dict(id='C91', item=91, file='references/ROUND6-ENTRIES.NOTE.md', worded='assembler', text=
 '# Dusk Knight - Round 6 entries as data: the record note\n\n'
 '`references/ROUND6-ENTRIES.json` is the record of what Round 6 ordered. It is not edited (the lead\'s answers A2 point 6 and A16 point 8, `research/round7/lead/integrate2/LEAD-ANSWERS.md`).\n\n'
 'One exception stands: the Change 6 lines of `UI86`, which the text file integrator\'s eight edits C09 to C16 changed by the lead\'s answer A18 in the same file. They stay (LR514, P2C-144 (l)).\n\n'
 'This note stands beside the file because a file of data carries no line of words at its head.\n')]

# --- The checkers' row cures: the verdicts of the sheet as P2C-144 took them.
V = {}
for i in ('RC-LR449-1 RC-LR460-1 RC-LR462-1 RC-LR468-1 RC-LR468-2 RC-LR468-3 RC-LR469-1 RC-LR470-1 RC-LR408-1 RC-LR415-1 RC-LR417-1 RC-LR428-1 RC-LR429-1 '
          'RC-LR379-1 RC-LR385-1 RC-LR385-2 RC-LR386-1 RC-LR396-1 RC-LR396-2 RC-LR400-1 RC-LR393-1 RC-LR362-1 RC-LR365-1 RC-LR371-1 RC-LR465-1 RC-LR466-1 RC-LR471-1 '
          'RC-LR474-1 RC-LR474-2 RC-LR355-1 RC-LR350-1 RC-LR345-1 CB-LR335-1').split():
    V[i] = dict(fate='take')
V['RC-LR409-1'] = dict(fate='changed', new='LR490 (3) of 6:17 PM MT, Nov 30, 2026', why='P2C-144 (a) 20: one form for a point of the small rulings, LR490 (3)')
V['RC-LR414-1'] = dict(fate='changed', new='(Read with LR460 (5):', why='P2C-144 (c) 70: Read with LR460 (5)')
V['RC-LR472-1'] = dict(fate='changed', append_inside=' The focus glow and the ring are drawn on a locked tile as on any tile.', why="P2C-144 (e) 66: the cure with that sentence at its end; the board rows writer's note on LR472 is left out, since the cure says the same in fuller words")
V['RC-LR360-1'] = dict(fate='changed', swap=['Nothing scrolls.', 'One or two ready changes never scroll; three or more keep the scroll of this ruling.'], why="P2C-144 (e) 65: the cure's last sentence reworded, in the words of the sheet's item 65 (its carry-out)")
V['RC-LR401-1'] = dict(fate='changed', cut_from=' (Changed by LR512 (P2C-88 (c)):', why="P2C-144 (c) 71: the first half; the second half is part 8's note")
V['RC-LR356-1'] = dict(fate='changed', new_tail="(Changed by LR494 (P2C-21 (a) and P2C-60 (e), the chest's summary): ", keep_from='`run.chest.overflow` is told once', why="P2C-144 (e) 64: the second half of the cure for the overflow; the war chest is the menu rows writer's note")
for i, w in (('RC-LR435-1', "sheet item 62: the menu rows writer's note stands, with LR506 added to its opening"), ('RC-LR439-1', "sheet item 17: the menu rows writer's note"),
             ('RC-LR441-1', "sheet item 9: the menu rows writer's note"), ('RC-LR442-1', "sheet item 8: the menu rows writer's note (P2C-136 (b))"),
             ('RC-LR444-1', "sheet item 16: the board rows writer's note"), ('RC-LR379-2', "sheet item 63 and P2C-144 (c): the menu rows writer's note with the cure's sentence on the panel"),
             ('RC-LR400-2', "sheet item 15: part 8's note"), ('RC-LR403-1', 'P2C-144 (f) 72: the note in the ruling\'s words is laid in its place'),
             ('RC-LR361-1', "sheet item 14: part 8's note"), ('CB-LR345-1', "sheet item 59: the menu rows writer's note with LR489"),
             ('CB-LR346-1', "sheet item 18: the menu rows writer's note"), ('CB-LR350-1', "sheet item 60 and P2C-144 (d): the menu rows writer's note with the state of today")):
    V[i] = dict(fate='drop', why=w)
D['row_cure_verdicts'] = V

# --- P2C-144's own cures inside rows of LEAD-RULINGS.md (step 2).
D['row_cures_own'] = [
 dict(id='C75', item=75, row='LR409', old='at 6:17 PM MT the same day, on the button kinds:', new='at 6:17 PM MT the same day, on the button kinds (`research/round7/lead/integrate2/LEAD-ANSWERS.md`, A11 point 3):', worded='P2C-144 (i) 75'),
 dict(id='C77-1', item=77, row='LR468', old='R3 is not carried forward (KP3).', new='R3, the edges laid by way 3, is not carried forward (KP3).', worded='P2C-144 (i) 77'),
 dict(id='C77-2', item=77, row='LR468', old='(6) KG6 (R1 by data).', new='(6) KG6 (R1, the corners cut at the outer step, by data).', worded='P2C-144 (i) 77'),
 dict(id='C77-3', item=77, row='LR468', old=' PROPOSAL of Project Planner. |', new=" The bare names R1, R3 and R4 are those of the reference chat's mail of 7:19 AM MT, Nov 30, 2026 (`research/round7/lead/mail/REF-CHAT-0719.md`, lines 60 to 63). PROPOSAL of Project Planner. |", worded='assembler', note='the source of the bare names, in the Why cell'),
]

# --- P2C-144's own notes on older rows (step 3), after the writers' notes.
D['notes_own'] = [
 dict(row='LR410', by='LR500', where='head', note="(Changed by LR500 (P2C-111) for M33's draft.)", old=[], src='P2C-144 (c) 76'),
 dict(row='LR29', by='LR471 (1)', where='head', note='(Read with LR471 (1) point 2, which says what the reached place must be.)', old=[], src='P2C-144 (c) 81'),
 dict(row='LR353', by='LR487', where='head', note='(Read with LR487 (points 14 (h), 20 (e), 20 (f) and 22 (b)), LR489 (P2-39) and LR493 (P2C-6): these add steps to the order of what gives way; the order in this row is no longer the whole order.)', old=[], src='P2C-144 (g) 73'),
 dict(row='LR403', by='LR511', where='head', note="(Read with LR511 (P2C-67 (e)): the three keys stand in the text file while (a) stays; whether (a) stays is still Brandon's to give.)", old=[], src='P2C-144 (f) 72'),
 dict(row='LR371', by='LR499', where='head', note='(Changed by LR499: on the two-column shapes the strip stands across the whole panel, directly under the stat plates, over both boxes, not at the head of the left column.)', old=[], src='P2C-144 (n) 94'),
 dict(row='LR341', by='LR497', where='head', note='(Read with LR497 (P2C-3).)', old=[], src='P2C-144 (g) 73', worded='assembler', skip_if_row_has='LR497 (P2C-3)'),
]

# --- What P2C-144 changes in the writers' notes, if the writer has not done it (detected by words).
D['note_changes'] = [
 dict(writer='board', row='LR444', kind='opener', old='(Read with LR487', new='(Changed by LR487', src='P2C-144 (b): Changed by where the later row re-rules'),
 dict(writer='board', row='LR243', kind='opener', old='(Read with LR487', new='(Changed by LR487', src='P2C-144 (b): Changed by where the later row re-rules'),
 dict(writer='board', row='LR472', kind='leave_out', src="P2C-144 (e) 66: RC-LR472-1 carries it in fuller words"),
 dict(writer='menu', row='LR435', kind='swap', have='and LR506', old='(P2-44 (b), P2-11):', new='(P2-44 (b), P2-11) and LR506:', src='P2C-144 (c) 62: LR489 (P2-44) and LR506'),
 dict(writer='menu', row='LR379', kind='swap', have='draws no name under a tile', old=' LR500 changes the panel on the sideways phone.)', new=' LR500 (P2C-81 (d)) changes the panel: on the sideways phone only, the Resume panel draws no name under a tile; a tap on a tile, or the focus on it, shows its name in the `tooltip` part.)', src="P2C-144 (c) 63: the cure's sentence on the panel (RC-LR379-2)"),
 dict(writer='menu', row='LR350', kind='swap', have='and nowhere else', old='wherever helper lines are not drawn.)', new='wherever helper lines are not drawn. As it stands on Dec 1, 2026: the tool captions are drawn on the iPad at 100% and on the computer at 100% and 125%, and nowhere else; on the two phones they are never drawn.)', src='P2C-144 (d) 60; the five words before the colon are mine'),
]

# --- What P2C-144 and the sheet ask of the new rows; laid only if the words are absent.
D['row_gains'] = [
 dict(id='G-LR499', row='LR499', have='across the whole panel', where='ruling_end', text="By LR514 (P2C-144 (n)), as built: on the two-column shapes the things won strip stands across the whole panel, directly under the stat plates, over both boxes; P2C-80 (d)'s bracket is read for the achievement lines. This changes LR371 for the strip's place.", src='P2C-144 (n) 94', worded='assembler (the sentence is the ruling\'s, the first and last words are mine)'),
 dict(id='G-LR487', row='LR487', have='focus glow and the ring', where='file_note', text='(Read with LR514 (P2C-144 (e)): for point 30, the focus glow and the ring are drawn on a locked tile as on any tile.)', src='P2C-144 (e) 66', worded='assembler (the sentence is the ruling\'s, the opening is mine)'),
]
D['row_says'] = [  # reported only
 dict(row='LR492', want='LR335', what='that it changes LR335 (the count on the seal, CB-LR335-1)'),
 dict(row='LR504', want='LR442', what='that it changes LR442 (the lock lines in the foot bar)'),
 dict(row='LR495', want='LR360', what='that three or more ready changes keep the scroll of LR360 (P2C-144 (e) 65)'),
]

# --- Step 6: the pointers and the sentence of P2C-144 (o).
D['pointers'] = [
 dict(id='O-1', file=GP+'SCREENS-run.md', after_edit='LR499-10', add=' Store build from version 1.1: the ad way is added to this prompt (`game-plan/STORES.md` section 11); its picture is shown to Brandon first.', src='P2C-146 (g) by P2C-144 (o)'),
 dict(id='O-2', file=GP+'GAME-PLAN-text.md', after_edit='TX-049', add=' Showcase wording; not shown in the store build (`game-plan/STORES.md` section 16).', before_end=' |', src='P2C-146 (g) by P2C-144 (o)'),
 dict(id='O-3', file=GP+'BALANCE.md', table_after='caps', add='Which row a window takes is chosen at the run\'s start and kept to its end (LR515): no touch, Computer; a touch window whose shorter side is 600 pt or more, iPad; any other, Phone.', src='P2C-144 (o)'),
]

# --- Item 89: the barred sound word. S = a sound is meant, M = a visible mark or movement is meant.
files = sorted(glob.glob(str(ROOT / 'game-plan' / '*.md')) + glob.glob(str(ROOT / 'game-plan' / 'boss-cards' / '*.md'))) + [str(ROOT / 'PLAN.md'), str(ROOT / 'README.md')]
pat = re.compile(r'([Ss])crap(e|es|ed|ing)\b')
SOUND = re.compile(r'Sounds? needed:|Sound:|Hear ')
OVER = {('ENEMIES-behaviours.md', 93): 'S', ('ENEMIES-behaviours.md', 104): 'S', ('ENEMIES-behaviours.md', 170): 'M', ('ENEMIES-behaviours.md', 217): 'S', ('ENEMIES-behaviours.md', 606): 'S',
        ('ENEMIES-bosses.md', 84): 'S', ('ENEMIES-bosses.md', 1251): 'S', ('ENEMIES-lords.md', 64): 'S', ('ENEMIES-lords.md', 75): 'S',
        ('LA8-dawnreach-terrace.md', 246): 'S'}
END = {'e': '', 'es': 's', 'ed': 'ed', 'ing': 'ing'}
W, left = [], []
for f in files:
    rel = os.path.relpath(f, ROOT); base = os.path.basename(f)
    text = open(f, encoding='utf-8').read()
    lines = text.split('\n'); off = 0
    hits = []
    for i, l in enumerate(lines):
        for m in pat.finditer(l):
            if l[:m.start()].count('`') % 2 == 1:
                a0 = l.rfind('`', 0, m.start()); left.append(dict(file=rel, line=i + 1, name=l[a0:l.find('`', m.end()) + 1]))
                continue
            seg = l[:m.start()]
            kind = OVER.get((base, i + 1)) or ('S' if SOUND.search(seg[max(seg.rfind('. ', 0, max(0, len(seg) - 1)), 0):]) or SOUND.search(seg[-200:]) and '. ' not in seg[seg.rfind('Sound'):] else 'M')
            hits.append((off + m.start(), off + m.end(), i + 1, m, kind))
        off += len(l) + 1
    for k, (s, e, ln, m, kind) in enumerate(hits):
        lo = hits[k - 1][1] if k else 0
        hi = hits[k + 1][0] if k + 1 < len(hits) else len(text)
        stem = ('r' if kind == 'S' else 'sc') ; word = ('Rasp' if m.group(1) == 'S' else 'rasp') if kind == 'S' else ('Scuff' if m.group(1) == 'S' else 'scuff')
        new_word = word + END[m.group(2)]
        for pad in range(8, 400, 4):
            a0, b0 = max(lo, s - pad), min(hi, e + pad)
            while a0 > lo and text[a0 - 1] != '\n' and False: a0 -= 1
            old = text[a0:b0]
            if '\n' in old:
                # keep inside the line
                ls = text.rfind('\n', 0, s) + 1; le = text.find('\n', e); le = len(text) if le < 0 else le
                a0, b0 = max(a0, ls), min(b0, le); old = text[a0:b0]
            if text.count(old) == 1:
                break
        else:
            raise SystemExit('no words round the hit stand once: %s line %d' % (rel, ln))
        W.append(dict(id='W89-%02d' % (len(W) + 1), file=rel, line=ln, kind='sound' if kind == 'S' else 'mark', word=m.group(0), to=new_word, old=old, new=old[:s - a0] + new_word + old[e - a0:]))
D['w89'] = W
D['w89_left'] = left
out = pathlib.Path(__file__).resolve().parent / 'cures2.json'
out.write_text(json.dumps(D, indent=1, ensure_ascii=False) + '\n', encoding='utf-8')
print('cures2.json: %d plan cures, %d row cure verdicts, %d row cures of P2C-144, %d notes of P2C-144, %d hits of item 89 (%d sound, %d mark), %d names in code marks left'
      % (len(P), len(V), len(D['row_cures_own']), len(D['notes_own']), len(W), sum(w['kind'] == 'sound' for w in W), sum(w['kind'] == 'mark' for w in W), len(left)))
