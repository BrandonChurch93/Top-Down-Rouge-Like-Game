#!/usr/bin/env python3
"""Second integration, text_file_integrator: the text file, the exact rules, the Fae Glamour moment.

    python3 apply.py --root <copy of the repo>               apply
    python3 apply.py --root <copy of the repo> --check-only  change nothing, print what it would do
    python3 apply.py --root <base copy> --docs               also write EDITS.md beside this script
                                                             (the root must be a copy with no edit applied)

Rules it keeps (COMMON.md of the second integration):
  - An edit is applied only if its `old` stands exactly once in its file. If any `old` stands 0 times or
    more than once, nothing is changed in any file, the edit is printed and the exit code is 1.
  - All edits of all files are checked against the files as they are, then applied. No two `old`s overlap.
  - Run again, it sees every `new` in place and every `old` gone, changes nothing, says so, exit code 0.
    An insert repeats its `old` inside its `new`; there `gone` means: `old` stands only inside `new`.
  - A copy with some edits in place and others not is refused: nothing changed, exit code 1.
  - One line per file: edits applied, lines before and after.
It writes edits.json (this list) beside itself on every run. Python 3 standard library only.
"""
import argparse
import json
import os
import sys

EDITS = [{'id': 'A01',
  'ruling': 'LR356',
  'file': 'game-plan/GAME-PLAN-text.md',
  'old': '| `run.chest.gold` | `+{amount}` | MEASURED UI13-2 (`+60`), UI13-3 (`+150`), UI13-4 (`+250`) | 100/16/1 | `chest_gold` plus '
         '`chest_overflow_gold` |\n',
  'new': '| `run.chest.gold` | `+{amount}` | MEASURED UI13-2 (`+60`), UI13-3 (`+150`), UI13-4 (`+250`) | 100/16/1 | The sum of every source: '
         '`chest_gold`, `chest_overflow_gold` and, in a war chest, `war_chest_gold` (LR356) |\n'
         "| `run.chest.war_gold` | `War chest: +{amount}` | PROPOSAL (LR356) | 300/12/1 | One line under the chest summary's gold number, only for a "
         'war chest; room 300 pt, `fine`, 1 line |\n',
  'note': 'Insert 1 row after the row of `run.chest.gold`. LR356: a war chest is told by one line under the number, new key `run.chest.war_gold`, '
          "300 pt, `fine`, 1 line (RULINGS-6.md line 62). Also the fills cell of `run.chest.gold` itself, words of the lead's answer A4 "
          '(integrate2/LEAD-ANSWERS.md) point 5'},
 {'id': 'A02',
  'ruling': 'LR355',
  'file': 'game-plan/GAME-PLAN-text.md',
  'old': '| `run.chest.redraw` | `Redraw ({n})` | PROPOSAL (Systems section 6, `Redraw (1)`) | 140/14/1 | `chest_redraw_charges` left |\n',
  'new': '| `run.chest.redraw` | `Redraw ({n})` | PROPOSAL (Systems section 6, `Redraw (1)`) | 140/14/1 | `chest_redraw_charges` left |\n'
         '| `run.chest.redraw_dim_used` | `Used this run` | PROPOSAL (LR355) | 300/12/2 | Reason line under a dimmed Redraw with no charge left; '
         'room 300 pt, `fine`, 2 lines |\n'
         '| `run.chest.redraw_dim_none` | `Nothing to redraw in this chest` | PROPOSAL (LR355) | 300/12/2 | Reason line under a dimmed Redraw with a '
         'charge left and no other way to give the ranks |\n',
  'note': 'Insert 2 rows after the row of `run.chest.redraw`. LR355: a dimmed Redraw carries one reason line under it, two new keys, both rooms 300 '
          'pt, `fine`, 2 lines (RULINGS-6.md line 61)'},
 {'id': 'A03',
  'ruling': 'LR374',
  'file': 'game-plan/GAME-PLAN-text.md',
  'old': '| `run.victory.next` | `NEXT LEVEL` | PROPOSAL (Systems section 11; drawn `CONTINUE` is MEASURED, retired) | 150/13/1 | |\n',
  'new': "| `run.victory.next` | `NEXT LEVEL` | PROPOSAL (Systems section 11; the drawn `CONTINUE` is MEASURED and stands on a lord's level as "
         '`run.victory.continue`, LR374) | 150/13/1 | |\n'
         "| `run.victory.continue` | `CONTINUE` | PROPOSAL (LR374) | 150/13/1 | The main button on every lord's level, in the place and room of "
         '`run.victory.next` |\n',
  'note': "Insert 1 row after the row of `run.victory.next`. LR374: `CONTINUE` (new key `run.victory.continue`, same room) on every lord's level "
          "(RULINGS-6.md line 86). Also the status cell of `run.victory.next` itself, words of the lead's answer A4 (integrate2/LEAD-ANSWERS.md) "
          'point 5'},
 {'id': 'A04',
  'ruling': 'LR390',
  'file': 'game-plan/GAME-PLAN-text.md',
  'old': '| `menu.resume.abandon` | `ABANDON` | PROPOSAL (SCREENS-menus) | 132/16/1 | |\n',
  'new': '| `menu.resume.abandon` | `ABANDON` | PROPOSAL (SCREENS-menus) | 132/16/1 | |\n'
         '| `menu.resume.incompatible` | `This run is from an older version of the game and cannot be resumed.` | PROPOSAL (LR390) | 312/16/3 | '
         'Reason line under the dimmed `RESUME` for a saved run this build cannot read |\n'
         '| `menu.resume.discard` | `DISCARD RUN` | PROPOSAL (LR390) | 132/16/1 | Stands in the place of `ABANDON` for such a run |\n'
         '| `menu.resume.discard_title` | `DISCARD THIS RUN?` | PROPOSAL (LR390) | 312/22/1 | Title of the discard prompt |\n'
         '| `menu.resume.discard_body` | `It cannot be resumed. Your gold and unlocks stay as they are.` | PROPOSAL (LR390) | 312/16/3 | Body of the '
         'discard prompt |\n'
         '| `menu.resume.discard_btn` | `DISCARD` | PROPOSAL (LR390) | 132/16/1 | Confirm button of the discard prompt |\n',
  'note': 'Insert 5 rows after the row of `menu.resume.abandon`. LR390: the five new keys of a saved run this build cannot read, with their rooms '
          '(RULINGS-6.md line 125)'},
 {'id': 'A05',
  'ruling': 'LR409',
  'file': 'game-plan/GAME-PLAN-text.md',
  'old': '| `menu.save.incompatible` | `This save is from a newer version. Update the game, or export the code to keep it.` | PROPOSAL (exact rules '
         'H9) | 312/16/4 | Recovery for data the build cannot read |\n',
  'new': '| `menu.save.incompatible` | `This save is from a newer version. Update the game, or export the code to keep it.` | PROPOSAL (exact rules '
         'H9) | 312/16/4 | Recovery for data the build cannot read. Shown when the save is from a newer version (LR409) |\n'
         '| `menu.save.unreadable` | `This save is damaged and cannot be read. Export the code to keep what is left, or play without saving.` | '
         'PROPOSAL of Project Planner, Nov 30, 2026 (read with LR409) | 312/16/4 | Shown in the place of `menu.save.incompatible` when the save is '
         'broken and not from a newer version |\n'
         '| `menu.save.play_unsaved` | `Play without saving` | PROPOSAL (LR409) | 132/16/2 | Second button on the view for a save this build cannot '
         'read |\n',
  'note': 'Insert 1 row after the row of `menu.save.incompatible`. LR409: second button `Play without saving`, new key `menu.save.play_unsaved`, '
          '132/16/2 (RULINGS-6.md line 148). Before it, straight after `menu.save.incompatible`, the row of the new key `menu.save.unreadable`, room '
          "312/16/4 as its sibling, and the fills cell of `menu.save.incompatible` gains its sentence; words of the lead's small ruling N3 "
          "(integrate2/NEW-SMALL-RULINGS.md) and the lead's mail"},
 {'id': 'A06',
  'ruling': 'LR460 (5)',
  'file': 'game-plan/GAME-PLAN-text.md',
  'old': '| `menu.map.lock_place` | `{land} • Level 10` | PROPOSAL (SCREENS-menus wrote a middle dot; the drawn separator on UI10-3 is a bullet) | '
         '312/16/1 | Second line of a lord lock |\n',
  'new': '| `menu.map.lock_place` | `{land} • Level 10` | PROPOSAL (SCREENS-menus wrote a middle dot; the drawn separator on UI10-3 is a bullet) | '
         '312/16/1 | Second line of a lord lock |\n'
         "| `menu.map.enter` | `ENTER` | PROPOSAL (LR460 (5)) | 132/16/1 | The land's action in the World Map's land tip (LR414); opens the Land "
         'view; room as `menu.land.start` |\n',
  'note': "Insert 1 row after the row of `menu.map.lock_place`. LR460 (5): the land's action in the World Map's land tip is `menu.map.enter` "
          '`ENTER`, room 132/16/1 as `menu.land.start` (RULINGS-7.md line 11). In the fills cell the short name of the ruling is written `(LR414)`, '
          "the lead's answer A4 (integrate2/LEAD-ANSWERS.md) point 2"},
 {'id': 'A07',
  'ruling': 'LR418',
  'file': 'game-plan/GAME-PLAN-text.md',
  'old': '| `menu.land.found_hint` | `A weapon can be found on this level` | PROPOSAL (SCREENS-menus wrote ride) | 312/16/2 | Dark found-weapon '
         'shape |\n',
  'new': '| `menu.land.found_hint` | `A weapon can be found on this level` | PROPOSAL (SCREENS-menus wrote ride) | 312/16/2 | Dark found-weapon '
         'shape |\n'
         '| `menu.land.found_named` | `Found here: {weapon}` | PROPOSAL (LR418) | 312/16/2 | Takes the place of `menu.land.found_hint` once the '
         "level's weapon is revealed |\n",
  'note': 'Insert 1 row after the row of `menu.land.found_hint`. LR418: `menu.land.found_hint` gives way to `Found here: {weapon}`, new key '
          '`menu.land.found_named`, 312/16/2 (RULINGS-6.md line 160)'},
 {'id': 'A08',
  'ruling': 'LR441',
  'file': 'game-plan/GAME-PLAN-text.md',
  'old': '| `menu.stable.equipped` | `Equipped` | PROPOSAL (SCREENS-menus) | 90/16/1 | |\n',
  'new': '| `menu.stable.equipped` | `Equipped` | PROPOSAL (SCREENS-menus) | 90/16/1 | |\n'
         '| `menu.stable.equip` | `EQUIP` | PROPOSAL (LR441) | 132/16/1 | Action of an owned mount that is not equipped |\n',
  'note': 'Insert 1 row after the row of `menu.stable.equipped`. LR441: an owned mount that is not equipped shows `EQUIP`, new key '
          '`menu.stable.equip`, 132/16/1 (RULINGS-6.md line 192)'},
 {'id': 'A09',
  'ruling': 'LR399',
  'file': 'game-plan/GAME-PLAN-text.md',
  'old': '| `menu.settings.mouse_steer_hold_required.label` | `Hold click to steer` | PROPOSAL (settings writer) | 200/16/1 | |\n',
  'new': '| `menu.settings.mouse_steer_hold_required.label` | `Hold click to steer` | PROPOSAL (settings writer) | 200/16/1 | |\n'
         '| `menu.settings.needs_steer` | `Needs Mouse control set to Steer` | PROPOSAL (LR399) | 312/14/1 | Reason line under the dimmed `Hold '
         'click to steer` |\n',
  'note': 'Insert 1 row after the row of `menu.settings.mouse_steer_hold_required.label`. LR399: dimmed with `Needs Mouse control set to Steer`, new '
          'key `menu.settings.needs_steer`, 312/14/1 (RULINGS-6.md line 137)'},
 {'id': 'A10',
  'ruling': 'LR396',
  'file': 'game-plan/GAME-PLAN-text.md',
  'old': '| `menu.settings.save_ok` | `Saved on this device` | PROPOSAL | 312/16/1 | Save status value |\n',
  'new': '| `menu.settings.save_ok` | `Saved on this device` | PROPOSAL | 312/16/1 | Save status value |\n'
         '| `menu.settings.save_scope` | `This save stays on this device. Importing a code replaces it.` | PROPOSAL (LR396) | 312/14/2 | In the Save '
         'group |\n'
         '| `menu.settings.not_in_run` | `Not during a run. Open Settings from the main menu.` | PROPOSAL (LR396) | 312/14/2 | Reason line under '
         'Import and Delete when Settings is opened from Pause |\n',
  'note': 'Insert 2 rows after the row of `menu.settings.save_ok`. LR396: new words `menu.settings.save_scope` and `menu.settings.not_in_run`, '
          '312/14/2 each (RULINGS-6.md line 134)'},
 {'id': 'A11',
  'ruling': 'LR349 (5)',
  'file': 'game-plan/GAME-PLAN-text.md',
  'old': '| `run.card.badge_held` | `Held` | PROPOSAL | 80/11/1 | Card kept by Hold from the last hand |',
  'new': '| `run.card.badge_held` | `Held` | PROPOSAL | 80/11/1 | The card picked by Hold in this hand, and the card kept by Hold from the last hand '
         '(LR349 (5)) |',
  'note': 'Fills cell of `run.card.badge_held`: the picked card takes the badge in this hand too (RULINGS-6.md line 52, point (5)); words of the '
          "lead's answer A4 (integrate2/LEAD-ANSWERS.md) point 5"},
 {'id': 'B01',
  'ruling': 'LR349 (5)',
  'file': 'game-plan/GAME-PLAN-exact-rules.md',
  'old': 'Confirming spends one use, puts a Held for next hand badge on it and keeps it available as a pick now.',
  'new': 'Picking it spends one use, puts the badge `Held` (`run.card.badge_held`) on it and ends the pick step with no confirm (LR349 (5)), and '
         'keeps it available as a pick now.',
  'note': "C3: the picked card takes the badge `Held` and Hold has no confirm (RULINGS-6.md line 52, point (5)); the sentence is the lead's, the "
          "lead's answer A4 (integrate2/LEAD-ANSWERS.md) point 3; the draft's row 16 found `Held for next hand` here"},
 {'id': 'B02',
  'ruling': 'LR355',
  'file': 'game-plan/GAME-PLAN-exact-rules.md',
  'old': 'dim at zero or when no other allocation exists; hide it if not owned.',
  'new': 'dim at zero or when no other allocation exists; hide it if not owned. A dimmed Redraw keeps its count and carries one reason line under '
         'it: `Used this run` (`run.chest.redraw_dim_used`) with no charge left, `Nothing to redraw in this chest` (`run.chest.redraw_dim_none`) '
         'with a charge left and no other way to give the ranks (LR355).',
  'note': 'D6: the ruling adds the reason line under a dimmed Redraw and cites exact rules D6 for the second case (RULINGS-6.md line 61)'},
 {'id': 'B03',
  'ruling': 'LR358',
  'file': 'game-plan/GAME-PLAN-exact-rules.md',
  'old': 'It never picks a transformation, redraws, or collects.',
  'new': 'It never picks a transformation, redraws, or collects. The plated Skip button is drawn on every reveal and holds focus; a tap anywhere on '
         'the reveal also skips, as do `Space`, `Enter`, a click and controller `A`. On a choice and on the summary only the buttons act; a tap '
         'elsewhere does nothing. The press that skips is used up (LR358).',
  'note': "D7: the plated Skip button stands and a tap anywhere on a reveal also skips; the ruling says D7's last sentence is about platform Back "
          "and stays (RULINGS-6.md line 64); the draft's row 25"},
 {'id': 'B04',
  'ruling': 'LR374',
  'file': 'game-plan/GAME-PLAN-exact-rules.md',
  'old': "F6. Ordinary Victory Next opens the next level's Loadout.",
  'new': "F6. Ordinary Victory Next opens the next level's Loadout. The main button reads `NEXT LEVEL` (`run.victory.next`) on levels 1 to 9 and "
         "`CONTINUE` (`run.victory.continue`) on every lord's level, where it never opens a level; Next in this rule names that button under either "
         'word (LR374).',
  'note': "F6: the ruling leaves what the press does and changes the word on the button on a lord's level (RULINGS-6.md line 86, which cites exact "
          'rules F6)'},
 {'id': 'B05',
  'ruling': 'LR408',
  'file': 'game-plan/GAME-PLAN-exact-rules.md',
  'old': 'retain the last known good save and avoid a saved check mark.',
  'new': 'retain the last known good save and avoid a saved check mark. The banner has no X: it stays while the condition holds and goes when a save '
         'succeeds. Over a prompt it stands outside the prompt, and it is not drawn over live play (LR408).',
  'note': 'H7: rule BN, the standing banner (RULINGS-6.md line 108, used by LR380 and LR408, lines 115 and 147), says where the persistent banner of '
          'H7 is not drawn'},
 {'id': 'B06',
  'ruling': 'LR349 (4)',
  'file': 'game-plan/GAME-PLAN-exact-rules.md',
  'old': '| Level-up cards | Frozen ride | Does nothing; use explicit pick/tool and Cancel on tool selector |',
  'new': '| Level-up cards | Frozen ride | Does nothing; use explicit pick/tool and Cancel on tool selector. Inside the pick step of Hold or Banish, '
         "Back does what the step's `Cancel` does and nothing else; it never closes the hand (LR349 (4)) |",
  'note': 'Back table: the ruling amends this one cell for the pick step alone (RULINGS-6.md line 52, point (4))'},
 {'id': 'B07',
  'ruling': 'LR349 (5)',
  'file': 'game-plan/GAME-PLAN-exact-rules.md',
  'old': 'Tool targets and their confirm use explicit buttons, with Cancel returning to the same hand.',
  'new': "Tool targets and Banish's confirm use explicit buttons, with Cancel returning to the same hand; Hold has no confirm, the pick ends its "
         'step (LR349 (5)).',
  'note': "C6: only Banish keeps a confirm (RULINGS-6.md line 52, point (5)); words of the lead's answer A4 (integrate2/LEAD-ANSWERS.md) point 3"},
 {'id': 'B08',
  'ruling': 'LR359',
  'file': 'game-plan/GAME-PLAN-exact-rules.md',
  'old': 'on opening or advancing a chest decision.',
  'new': 'on opening or advancing a chest decision. On the evolve or fuse choice only, a press that lands inside `card_input_delay_s` is ignored and '
         'starts the delay again, so that choice arms only after the whole delay has passed without a press; the summary keeps the plain delay '
         '(LR359).',
  'note': "D7: the delay starts again on the evolve or fuse choice only (RULINGS-6.md line 65); words of the lead's answer A4 "
          '(integrate2/LEAD-ANSWERS.md) point 3'},
 {'id': 'B09',
  'ruling': 'LR418',
  'file': 'game-plan/GAME-PLAN-exact-rules.md',
  'old': 'The map marks the appropriate dark silhouette with a find hint.',
  'new': "The map marks the appropriate dark silhouette with a find hint; once the weapon of a level is revealed, the dark shape on that level's "
         "seal becomes the weapon's own icon and stays, bought or not (LR418).",
  'note': "E1: the seal shows the weapon's own icon once revealed (RULINGS-6.md line 160); words of the lead's answer A4 "
          '(integrate2/LEAD-ANSWERS.md) point 3'},
 {'id': 'B10',
  'ruling': 'LR409',
  'file': 'game-plan/GAME-PLAN-exact-rules.md',
  'old': 'allow playing in memory or an explicit reset after exporting what can be read.',
  'new': 'offer an export of what can be read, playing in memory, or an explicit reset, the export first and in focus; the reset does not wait for '
         'an export (LR409).',
  'note': "H9: three ways on, the export first and in focus (RULINGS-6.md line 148); words of the lead's answer A4 (integrate2/LEAD-ANSWERS.md) "
          'point 3'},
 {'id': 'B11',
  'ruling': 'LR390',
  'file': 'game-plan/GAME-PLAN-exact-rules.md',
  'old': "| Abandon or Abandon-and-ride confirm | Resume panel or requested ride's caller | Cancels and preserves the saved ride |\n",
  'new': "| Abandon or Abandon-and-ride confirm | Resume panel or requested ride's caller | Cancels and preserves the saved ride |\n"
         '| Discard run confirm | Resume panel of a run this build cannot read | Cancels and keeps the run where it was (LR390) |\n',
  'note': "Back table, new row after the row of the Abandon confirm (RULINGS-6.md line 125); words of the lead's answer A4 "
          '(integrate2/LEAD-ANSWERS.md) point 4'},
 {'id': 'B12',
  'ruling': 'LR404',
  'file': 'game-plan/GAME-PLAN-exact-rules.md',
  'old': '| Import preview | Settings | Cancels without replacing anything |\n',
  'new': '| Import preview | Settings | Cancels without replacing anything |\n'
         '| Import entry view | Settings | Returns to Settings without replacing anything (LR404) |\n',
  'note': "Back table, new row after the row of Import preview (RULINGS-6.md line 143); words of the lead's answer A4 (integrate2/LEAD-ANSWERS.md) "
          'point 4'},
 {'id': 'B13',
  'ruling': 'LR400',
  'file': 'game-plan/GAME-PLAN-exact-rules.md',
  'old': '| Delete save confirm | Previous confirm step, then Settings | Backs out of one confirmation without deleting |\n',
  'new': '| Remap keys | Settings | Returns to Settings with the bindings as set; while the key prompt is open Back closes the prompt only (LR400) '
         '|\n'
         '| Delete save confirm | Previous confirm step, then Settings | Backs out of one confirmation without deleting |\n',
  'note': 'Back table, new row after the row of the Import entry view, which B12 adds; so it is anchored before the row of Delete save confirm '
          "(RULINGS-6.md line 138); words of the lead's answer A4 (integrate2/LEAD-ANSWERS.md) point 4"},
 {'id': 'B14',
  'ruling': 'LR409',
  'file': 'game-plan/GAME-PLAN-exact-rules.md',
  'old': "| Progress cannot be saved | Visible screen behind the banner | Uses that screen's Back route; never dismisses the warning while storage "
         'fails |\n',
  'new': '| Save cannot be read | Nothing; it opens before the Title | Does nothing; `Export code`, `Play without saving` and `DELETE SAVE` are the '
         'only ways on, and Back defaults to none of them (LR409; PROPOSAL of Project Planner, Nov 30, 2026) |\n'
         "| Progress cannot be saved | Visible screen behind the banner | Uses that screen's Back route; never dismisses the warning while storage "
         'fails |\n',
  'note': "Back table, new row before the row of Progress cannot be saved (RULINGS-6.md line 148); that Back does nothing here is the lead's "
          "PROPOSAL of Nov 30, 2026, words of the lead's answer A4 (integrate2/LEAD-ANSWERS.md) point 4"},
 {'id': 'B15',
  'ruling': 'LR457',
  'file': 'game-plan/GAME-PLAN-exact-rules.md',
  'old': '| Credits | Campaign ending, otherwise Settings or Main caller |',
  'new': '| Credits | Campaign ending, otherwise Settings (LR457) |',
  'note': "Back table, Credits row, second cell: Credits open from Settings only (RULINGS-6.md line 211); words of the lead's answer A4 "
          '(integrate2/LEAD-ANSWERS.md) point 3'},
 {'id': 'B16',
  'ruling': 'LR456',
  'file': 'game-plan/GAME-PLAN-exact-rules.md',
  'old': "the credits' Continue opens the fully open World Map",
  'new': "the credits' `WORLD MAP` button opens the fully open World Map (LR456)",
  'note': "Back table, Credits row, third cell: the button of the finale is `WORLD MAP` (RULINGS-6.md line 210); words of the lead's mail after A4 "
          'and of integrate2/LEAD-ANSWERS.md block A5 point 6'},
 {'id': 'C01',
  'ruling': 'LR474 (1)',
  'file': 'references/ROUND6-screens-run.md',
  'old': '- Pass in: (1) UI54-1 m6 clean land-floor, rider and single ribbon zone crop; (2) AT23-4 m1-m3 individual copy, physical step and lane '
         'crops; EN30-2 Gloam Hound body cut-out;',
  'new': '- Pass in: (1) UI54-1 m6 clean land-floor, rider and single ribbon zone crop; (2) AT23-4 m1-m3 individual copy, physical step and wind-up '
         'crops; EN30-2 Gloam Hound body cut-out;',
  'note': 'Page, UI86-1, follows UI54-1 m6, computer, Pass in: `lane` becomes `wind-up` (RULING-PART8.md line 46, third bullet of P8-B1)'},
 {'id': 'C02',
  'ruling': 'LR474 (1)',
  'file': 'references/ROUND6-screens-run.md',
  'old': '- Test: The picture stands for the computer (1920 by 1080): the shape test of LR125 covers the two phone shapes only, and the px sizes '
         'below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144 px on phones, 96 px on iPad; a picture '
         'drawn at another size scales from the width of its own shape), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap '
         'height), or larger where called out. For visible wave field check 80.0 px/L from the flat reference ruler, not the image edge. Compare all '
         'seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause '
         'or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Check three timed frames: copy without mark/shadow, '
         'physical step with moving real shadow and no mark, then copy absent and lane starts at real feet. Step 0.22 s; 1.50×0.52 L lane and full '
         '0.72 s warning.\n',
  'new': '- Test: The picture stands for the computer (1920 by 1080): the shape test of LR125 covers the two phone shapes only, and the px sizes '
         'below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144 px on phones, 96 px on iPad; a picture '
         'drawn at another size scales from the width of its own shape), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap '
         'height), or larger where called out. For visible wave field check 80.0 px/L from the flat reference ruler, not the image edge. Compare all '
         'seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause '
         'or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Check three timed frames: copy without mark/shadow, '
         'physical step with moving real shadow and no mark, then copy absent and full wind-up at new feet, shadow under the real body, no lane '
         '(LR474 (1)). Step 0.22 s; full 0.72 s wind-up.\n',
  'note': 'Page, UI86-1, follows UI54-1 m6, computer, Test: the lane beat becomes `full wind-up at new feet, shadow under the real body, no lane` '
          '(RULING-PART8.md line 46)'},
 {'id': 'C03',
  'ruling': 'LR474 (1)',
  'file': 'references/ROUND6-screens-run.md',
  'old': '- Pass in: (1) UI54-2 m6 clean land-floor, rider and single ribbon zone crop; (2) AT23-4 m1-m3 individual copy, physical step and lane '
         'crops; EN30-2 Gloam Hound body cut-out;',
  'new': '- Pass in: (1) UI54-2 m6 clean land-floor, rider and single ribbon zone crop; (2) AT23-4 m1-m3 individual copy, physical step and wind-up '
         'crops; EN30-2 Gloam Hound body cut-out;',
  'note': 'Page, UI86-2, follows UI54-2 m6, iPad, Pass in: `lane` becomes `wind-up` (RULING-PART8.md line 46, third bullet of P8-B1)'},
 {'id': 'C04',
  'ruling': 'LR474 (1)',
  'file': 'references/ROUND6-screens-run.md',
  'old': '- Test: The picture stands for the iPad (2048 by 1536): the shape test of LR125 covers the two phone shapes only, and the px sizes below '
         'are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (96×96 px at 2048 wide), with no overlaps; check '
         'style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 98.5 px/L from the '
         'flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, '
         'x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. '
         'Check three timed frames: copy without mark/shadow, physical step with moving real shadow and no mark, then copy absent and lane starts at '
         'real feet. Step 0.22 s; 1.50×0.52 L lane and full 0.72 s warning.\n',
  'new': '- Test: The picture stands for the iPad (2048 by 1536): the shape test of LR125 covers the two phone shapes only, and the px sizes below '
         'are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (96×96 px at 2048 wide), with no overlaps; check '
         'style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 98.5 px/L from the '
         'flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, '
         'x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. '
         'Check three timed frames: copy without mark/shadow, physical step with moving real shadow and no mark, then copy absent and full wind-up '
         'at new feet, shadow under the real body, no lane (LR474 (1)). Step 0.22 s; full 0.72 s wind-up.\n',
  'note': 'Page, UI86-2, follows UI54-2 m6, iPad, Test: the lane beat becomes `full wind-up at new feet, shadow under the real body, no lane` '
          '(RULING-PART8.md line 46)'},
 {'id': 'C05',
  'ruling': 'LR474 (1)',
  'file': 'references/ROUND6-screens-run.md',
  'old': '- Pass in: (1) UI54-3 m6 clean land-floor, rider and single ribbon zone crop; (2) AT23-4 m1-m3 individual copy, physical step and lane '
         'crops; EN30-2 Gloam Hound body cut-out;',
  'new': '- Pass in: (1) UI54-3 m6 clean land-floor, rider and single ribbon zone crop; (2) AT23-4 m1-m3 individual copy, physical step and wind-up '
         'crops; EN30-2 Gloam Hound body cut-out;',
  'note': 'Page, UI86-3, follows UI54-3 m6, upright phone, Pass in: `lane` becomes `wind-up` (RULING-PART8.md line 46, third bullet of P8-B1)'},
 {'id': 'C06',
  'ruling': 'LR474 (1)',
  'file': 'references/ROUND6-screens-run.md',
  'old': '- Test: By code: the picture stands for the upright phone (1179 by 2556), so its width over height is 0.461 within 0.005, and the px sizes '
         'below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 1179 wide), with no overlaps; '
         'check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from '
         'the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 '
         'pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still '
         'live. Check three timed frames: copy without mark/shadow, physical step with moving real shadow and no mark, then copy absent and lane '
         'starts at real feet. Step 0.22 s; 1.50×0.52 L lane and full 0.72 s warning.\n',
  'new': '- Test: By code: the picture stands for the upright phone (1179 by 2556), so its width over height is 0.461 within 0.005, and the px sizes '
         'below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 1179 wide), with no overlaps; '
         'check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from '
         'the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 '
         'pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still '
         'live. Check three timed frames: copy without mark/shadow, physical step with moving real shadow and no mark, then copy absent and full '
         'wind-up at new feet, shadow under the real body, no lane (LR474 (1)). Step 0.22 s; full 0.72 s wind-up.\n',
  'note': 'Page, UI86-3, follows UI54-3 m6, upright phone, Test: the lane beat becomes `full wind-up at new feet, shadow under the real body, no '
          'lane` (RULING-PART8.md line 46)'},
 {'id': 'C07',
  'ruling': 'LR474 (1)',
  'file': 'references/ROUND6-screens-run.md',
  'old': '- Pass in: (1) UI54-4 m6 clean land-floor, rider and single ribbon zone crop; (2) AT23-4 m1-m3 individual copy, physical step and lane '
         'crops; EN30-2 Gloam Hound body cut-out;',
  'new': '- Pass in: (1) UI54-4 m6 clean land-floor, rider and single ribbon zone crop; (2) AT23-4 m1-m3 individual copy, physical step and wind-up '
         'crops; EN30-2 Gloam Hound body cut-out;',
  'note': 'Page, UI86-4, follows UI54-4 m6, sideways phone, Pass in: `lane` becomes `wind-up` (RULING-PART8.md line 46, third bullet of P8-B1)'},
 {'id': 'C08',
  'ruling': 'LR474 (1)',
  'file': 'references/ROUND6-screens-run.md',
  'old': '- Test: By code: the picture stands for the sideways phone (2556 by 1179), so its width over height is between 2.146 and 2.193, and the px '
         'sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 2556 wide), with no '
         'overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 '
         'px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; '
         'type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering '
         'still live. Check three timed frames: copy without mark/shadow, physical step with moving real shadow and no mark, then copy absent and '
         'lane starts at real feet. Step 0.22 s; 1.50×0.52 L lane and full 0.72 s warning.\n',
  'new': '- Test: By code: the picture stands for the sideways phone (2556 by 1179), so its width over height is between 2.146 and 2.193, and the px '
         'sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 2556 wide), with no '
         'overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 '
         'px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; '
         'type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering '
         'still live. Check three timed frames: copy without mark/shadow, physical step with moving real shadow and no mark, then copy absent and '
         'full wind-up at new feet, shadow under the real body, no lane (LR474 (1)). Step 0.22 s; full 0.72 s wind-up.\n',
  'note': 'Page, UI86-4, follows UI54-4 m6, sideways phone, Test: the lane beat becomes `full wind-up at new feet, shadow under the real body, no '
          'lane` (RULING-PART8.md line 46)'},
 {'id': 'C09',
  'ruling': 'LR474 (1)',
  'file': 'references/ROUND6-ENTRIES.json',
  'old': '   "UI54-1 m6 clean land-floor, rider and single ribbon zone crop",\n'
         '   "AT23-4 m1-m3 individual copy, physical step and lane crops; EN30-2 Gloam Hound body cut-out",\n',
  'new': '   "UI54-1 m6 clean land-floor, rider and single ribbon zone crop",\n'
         '   "AT23-4 m1-m3 individual copy, physical step and wind-up crops; EN30-2 Gloam Hound body cut-out",\n',
  'note': 'List, UI86-1, follows UI54-1 m6, computer, pass_in: the same change as on the page'},
 {'id': 'C10',
  'ruling': 'LR474 (1)',
  'file': 'references/ROUND6-ENTRIES.json',
  'old': '  "test": "The picture stands for the computer (1920 by 1080): the shape test of LR125 covers the two phone shapes only, and the px sizes '
         'below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144 px on phones, 96 px on iPad; a picture '
         'drawn at another size scales from the width of its own shape), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap '
         'height), or larger where called out. For visible wave field check 80.0 px/L from the flat reference ruler, not the image edge. Compare all '
         'seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause '
         'or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Check three timed frames: copy without mark/shadow, '
         'physical step with moving real shadow and no mark, then copy absent and lane starts at real feet. Step 0.22 s; 1.50×0.52 L lane and full '
         '0.72 s warning.",\n',
  'new': '  "test": "The picture stands for the computer (1920 by 1080): the shape test of LR125 covers the two phone shapes only, and the px sizes '
         'below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144 px on phones, 96 px on iPad; a picture '
         'drawn at another size scales from the width of its own shape), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap '
         'height), or larger where called out. For visible wave field check 80.0 px/L from the flat reference ruler, not the image edge. Compare all '
         'seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause '
         'or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Check three timed frames: copy without mark/shadow, '
         'physical step with moving real shadow and no mark, then copy absent and full wind-up at new feet, shadow under the real body, no lane '
         '(LR474 (1)). Step 0.22 s; full 0.72 s wind-up.",\n',
  'note': 'List, UI86-1, follows UI54-1 m6, computer, test: the same change as on the page'},
 {'id': 'C11',
  'ruling': 'LR474 (1)',
  'file': 'references/ROUND6-ENTRIES.json',
  'old': '   "UI54-2 m6 clean land-floor, rider and single ribbon zone crop",\n'
         '   "AT23-4 m1-m3 individual copy, physical step and lane crops; EN30-2 Gloam Hound body cut-out",\n',
  'new': '   "UI54-2 m6 clean land-floor, rider and single ribbon zone crop",\n'
         '   "AT23-4 m1-m3 individual copy, physical step and wind-up crops; EN30-2 Gloam Hound body cut-out",\n',
  'note': 'List, UI86-2, follows UI54-2 m6, iPad, pass_in: the same change as on the page'},
 {'id': 'C12',
  'ruling': 'LR474 (1)',
  'file': 'references/ROUND6-ENTRIES.json',
  'old': '  "test": "The picture stands for the iPad (2048 by 1536): the shape test of LR125 covers the two phone shapes only, and the px sizes '
         'below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (96×96 px at 2048 wide), with no overlaps; '
         'check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 98.5 px/L from '
         'the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 '
         'pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still '
         'live. Check three timed frames: copy without mark/shadow, physical step with moving real shadow and no mark, then copy absent and lane '
         'starts at real feet. Step 0.22 s; 1.50×0.52 L lane and full 0.72 s warning.",\n',
  'new': '  "test": "The picture stands for the iPad (2048 by 1536): the shape test of LR125 covers the two phone shapes only, and the px sizes '
         'below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (96×96 px at 2048 wide), with no overlaps; '
         'check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 98.5 px/L from '
         'the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 '
         'pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still '
         'live. Check three timed frames: copy without mark/shadow, physical step with moving real shadow and no mark, then copy absent and full '
         'wind-up at new feet, shadow under the real body, no lane (LR474 (1)). Step 0.22 s; full 0.72 s wind-up.",\n',
  'note': 'List, UI86-2, follows UI54-2 m6, iPad, test: the same change as on the page'},
 {'id': 'C13',
  'ruling': 'LR474 (1)',
  'file': 'references/ROUND6-ENTRIES.json',
  'old': '   "UI54-3 m6 clean land-floor, rider and single ribbon zone crop",\n'
         '   "AT23-4 m1-m3 individual copy, physical step and lane crops; EN30-2 Gloam Hound body cut-out",\n',
  'new': '   "UI54-3 m6 clean land-floor, rider and single ribbon zone crop",\n'
         '   "AT23-4 m1-m3 individual copy, physical step and wind-up crops; EN30-2 Gloam Hound body cut-out",\n',
  'note': 'List, UI86-3, follows UI54-3 m6, upright phone, pass_in: the same change as on the page'},
 {'id': 'C14',
  'ruling': 'LR474 (1)',
  'file': 'references/ROUND6-ENTRIES.json',
  'old': '  "test": "By code: the picture stands for the upright phone (1179 by 2556), so its width over height is 0.461 within 0.005, and the px '
         'sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 1179 wide), with no '
         'overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 '
         'px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; '
         'type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering '
         'still live. Check three timed frames: copy without mark/shadow, physical step with moving real shadow and no mark, then copy absent and '
         'lane starts at real feet. Step 0.22 s; 1.50×0.52 L lane and full 0.72 s warning.",\n',
  'new': '  "test": "By code: the picture stands for the upright phone (1179 by 2556), so its width over height is 0.461 within 0.005, and the px '
         'sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 1179 wide), with no '
         'overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 '
         'px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; '
         'type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering '
         'still live. Check three timed frames: copy without mark/shadow, physical step with moving real shadow and no mark, then copy absent and '
         'full wind-up at new feet, shadow under the real body, no lane (LR474 (1)). Step 0.22 s; full 0.72 s wind-up.",\n',
  'note': 'List, UI86-3, follows UI54-3 m6, upright phone, test: the same change as on the page'},
 {'id': 'C15',
  'ruling': 'LR474 (1)',
  'file': 'references/ROUND6-ENTRIES.json',
  'old': '   "UI54-4 m6 clean land-floor, rider and single ribbon zone crop",\n'
         '   "AT23-4 m1-m3 individual copy, physical step and lane crops; EN30-2 Gloam Hound body cut-out",\n',
  'new': '   "UI54-4 m6 clean land-floor, rider and single ribbon zone crop",\n'
         '   "AT23-4 m1-m3 individual copy, physical step and wind-up crops; EN30-2 Gloam Hound body cut-out",\n',
  'note': 'List, UI86-4, follows UI54-4 m6, sideways phone, pass_in: the same change as on the page'},
 {'id': 'C16',
  'ruling': 'LR474 (1)',
  'file': 'references/ROUND6-ENTRIES.json',
  'old': '  "test": "By code: the picture stands for the sideways phone (2556 by 1179), so its width over height is between 2.146 and 2.193, and the '
         'px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 2556 wide), with no '
         'overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 '
         'px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; '
         'type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering '
         'still live. Check three timed frames: copy without mark/shadow, physical step with moving real shadow and no mark, then copy absent and '
         'lane starts at real feet. Step 0.22 s; 1.50×0.52 L lane and full 0.72 s warning.",\n',
  'new': '  "test": "By code: the picture stands for the sideways phone (2556 by 1179), so its width over height is between 2.146 and 2.193, and the '
         'px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 2556 wide), with no '
         'overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 '
         'px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; '
         'type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering '
         'still live. Check three timed frames: copy without mark/shadow, physical step with moving real shadow and no mark, then copy absent and '
         'full wind-up at new feet, shadow under the real body, no lane (LR474 (1)). Step 0.22 s; full 0.72 s wind-up.",\n',
  'note': 'List, UI86-4, follows UI54-4 m6, sideways phone, test: the same change as on the page'}]

HERE = os.path.dirname(os.path.abspath(__file__))


def read(path):
    with open(path, encoding='utf-8', newline='') as f:
        return f.read()


def lines(t):
    return t.count('\n') + (0 if t.endswith('\n') or not t else 1)


def show(e, why):
    print('REFUSED %s (%s) in %s: %s' % (e['id'], e['ruling'], e['file'], why))
    print('  note: ' + e['note'])
    print('  old:  ' + repr(e['old']))
    print('  new:  ' + repr(e['new']))


def state(t, e):
    """'todo', 'done', or a sentence saying what is wrong."""
    n_old, n_new = t.count(e['old']), t.count(e['new'])
    inside = e['new'].count(e['old'])
    if n_new == 1 and n_old == inside:
        return 'done'
    if n_new == 0 and n_old == 1:
        return 'todo'
    if n_new == 0:
        return 'old stands %d times, not once' % n_old
    return 'new stands %d times and old %d times (old stands %d times inside new)' % (n_new, n_old, inside)


def cut(s, n):
    s = s.replace('\n', ' [newline] ').replace('|', '\\|')
    return s if len(s) <= n else s[:n] + ' ...'


def docs(root, texts):
    out = ['# The edits of text_file_integrator', '',
           'Written by `apply.py --docs` from its own list, against the base copy. Lines are lines of the base copy '
           '(origin/main as the lead gave it). `old` shows its first 160 letters and `new` its first 240. Where the two '
           'begin alike over more than 40 letters, the common beginning is cut and marked `[same N letters]`, so that what '
           'is shown is what differs; an insert repeats its `old`, so its `new` shows the added rows. `[newline]` '
           'stands for a line end. The whole strings are in `edits.json`.', '',
           'The ids of the first pass are kept. A11 and B07 to B16 came with the lead\'s answers (integrate2/LEAD-ANSWERS.md, '
           'block A4, and block A5 point 6), so the B ids do not run in the order of the file; the base line of each row tells where it stands. '
           'A01, A03, A06 and B01 changed with the same answers. A05 changed with the lead\'s small ruling N3 (integrate2/NEW-SMALL-RULINGS.md): '
           'it now also adds the row of `menu.save.unreadable` and changes the fills cell of `menu.save.incompatible`.', '',
           '| id | ruling | file and base line | old | new |', '|---|---|---|---|---|']
    for e in EDITS:
        t = texts[e['file']]
        line = t[:t.index(e['old'])].count('\n') + 1
        k = 0
        while k < len(e['old']) and k < len(e['new']) and e['old'][k] == e['new'][k]:
            k += 1
        if k > 40:
            k = max(e['old'].rfind(' ', 0, k - 12), 0) if k < len(e['old']) else k
            o = '[same %d letters] ' % k + cut(e['old'][k:], 160) if k < len(e['old']) else '[the whole of it stays, %d letters]' % k
            n = '[same %d letters] ' % k + cut(e['new'][k:], 240)
        else:
            o, n = cut(e['old'], 160), cut(e['new'], 240)
        out.append('| %s | %s | `%s` line %d | %s | %s |' % (e['id'], e['ruling'], e['file'], line, o, n))
    with open(os.path.join(HERE, 'EDITS.md'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(out) + '\n')
    print('EDITS.md written, %d rows' % len(EDITS))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', required=True)
    ap.add_argument('--check-only', action='store_true')
    ap.add_argument('--docs', action='store_true')
    a = ap.parse_args()
    try:
        with open(os.path.join(HERE, 'edits.json'), 'w', encoding='utf-8') as f:
            json.dump(EDITS, f, indent=1, ensure_ascii=False)
            f.write('\n')
    except OSError as err:
        print('edits.json not written (%s); going on' % err)

    ids = [e['id'] for e in EDITS]
    if len(set(ids)) != len(ids):
        print('REFUSED: an id is used twice')
        return 1
    files = []
    for e in EDITS:
        if e['file'] not in files:
            files.append(e['file'])
    texts, bad, states = {}, 0, {}
    for f in files:
        p = os.path.join(a.root, f)
        if not os.path.isfile(p):
            print('REFUSED: no file %s' % p)
            return 1
        texts[f] = read(p)
    for e in EDITS:
        s = state(texts[e['file']], e)
        states[e['id']] = s
        if s not in ('todo', 'done'):
            show(e, s)
            bad += 1
    todo = [e for e in EDITS if states[e['id']] == 'todo']
    done = [e for e in EDITS if states[e['id']] == 'done']
    if not bad and todo and done:
        print('REFUSED: the copy is half done. In place: %s. Not in place: %s.'
              % (', '.join(e['id'] for e in done), ', '.join(e['id'] for e in todo)))
        bad += 1
    # no old may overlap another, in the file as it is
    spans = {}
    if not bad and todo:
        for e in todo:
            i = texts[e['file']].index(e['old'])
            spans.setdefault(e['file'], []).append((i, i + len(e['old']), e))
        for f in spans:
            spans[f].sort(key=lambda s: s[0])
            for x, y in zip(spans[f], spans[f][1:]):
                if x[1] > y[0]:
                    show(y[2], 'its old overlaps the old of %s' % x[2]['id'])
                    bad += 1
    if bad:
        print('Nothing was changed in any file. %d edit(s) refused of %d.' % (bad, len(EDITS)))
        return 1
    if not todo:
        for f in files:
            k = sum(1 for e in EDITS if e['file'] == f)
            print('%s: 0 edits applied (%d already in place), lines %d before and %d after'
                  % (f, k, lines(texts[f]), lines(texts[f])))
        print('Nothing to do: every new is in place and every old is gone, %d edits in %d files. Nothing was changed.'
              % (len(EDITS), len(files)))
        return 0
    if a.docs:
        docs(a.root, texts)
    # build the new texts in memory, check them, then write
    news = {}
    for f in files:
        t = texts[f]
        for i, j, e in sorted(spans[f], key=lambda s: -s[0]):
            t = t[:i] + e['new'] + t[j:]
        for i, j, e in spans[f]:
            if state(t, e) != 'done':
                show(e, 'after the edits of this file it would not stand as it should (%s)' % state(t, e))
                bad += 1
        news[f] = t
    if bad:
        print('Nothing was changed in any file.')
        return 1
    for f in files:
        if not a.check_only:
            with open(os.path.join(a.root, f), 'w', encoding='utf-8', newline='') as h:
                h.write(news[f])
        print('%s: %d edits %s, lines %d before and %d after'
              % (f, len(spans[f]), 'would be applied' if a.check_only else 'applied', lines(texts[f]), lines(news[f])))
    print(('Check only: nothing was changed. %d edits in %d files would be applied.' if a.check_only
           else 'Done: %d edits applied in %d files.') % (len(EDITS), len(files)))
    return 0


if __name__ == '__main__':
    sys.exit(main())
