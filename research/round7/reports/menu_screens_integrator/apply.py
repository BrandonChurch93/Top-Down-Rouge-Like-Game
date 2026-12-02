#!/usr/bin/env python3
"""Second integration, /root/menu_screens_integrator.

Brings game-plan/SCREENS-menus.md and game-plan/GAME-PLAN-settings.md (all but the
danger marks) in line with LR378 to LR457 (RULINGS-6.md Part 3) and LR460 (RULINGS-7.md Part A).

  python3 apply.py --root <copy of the repo>            apply
  python3 apply.py --root <copy of the repo> --check-only   test only, write nothing in the copy

Rules of the script (COMMON.md): an edit is applied only if its `old` stands exactly once in
its file; if any edit fails, nothing is changed anywhere, the edit is printed and the exit code
is 1. All edits of a file are checked against the file as it is, then applied; no two `old`
strings of a file overlap. A second run finds every `new` in place and every `old` gone,
changes nothing and exits 0. Stdlib only.

The table of section C is read from table_rows.json, which make_table.py builds from the draft.
On a run that finds the copy unedited the script also writes edits.json and EDITS.md beside itself.
"""
import argparse, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
MENUS = 'game-plan/SCREENS-menus.md'
SETT = 'game-plan/GAME-PLAN-settings.md'
R6 = 'RULINGS-6.md'   # under dk_decisions/round7/lead/
R7 = 'RULINGS-7.md'
DRAFT = '/home/user/workspace/dk_compose/list/answers_menus_draft.md'
DATE = [R7, 3, 3]     # the line that carries `Nov 30, 2026`
A20 = ['integrate2/LEAD-ANSWERS.md', 325, 346]          # the lead's answer A20 to this integrator's READING (c)
NSR = 'integrate2/NEW-SMALL-RULINGS.md'                 # N3 at lines 13 to 15, N15 and N16 at lines 80 to 95

EDITS = []


def E(id, ruling, file, old, new, note, spans):
    EDITS.append({'id': id, 'ruling': ruling, 'file': file, 'old': old, 'new': new, 'note': note, 'spans': spans})


# ---------------------------------------------------------------- SCREENS-menus.md

E('MS01', 'rule FX (RULINGS-6 Part 3 head; used by LR389, LR404, LR409, LR420, LR449)', MENUS,
  'Do not reuse old drawn sample figures.',
  'Do not reuse old drawn sample figures. Rule FX (a fixture no sample holds), a PROPOSAL of Project Planner of Nov 30, 2026, used by LR389, LR404, LR409, LR420 and LR449: a picture that needs a value no checked save holds keeps the nearest checked save\'s values, a dash where a value would state a fact no sample holds, and the tile label `Layout fixture: values not modelled` (LR102).',
  'Task B: rule FX under Which save each proof uses, once, at the end of the paragraph that opens the section, so no line moves.',
  [[R6, 109, 109], [R6, 124, 124], [R6, 143, 143], [R6, 148, 148], [R6, 162, 162], [R6, 200, 200], DATE])

E('MS02', 'LR378', MENUS,
  '`DUSK KNIGHT` in the UI17-1 header lettering over the open sky (never boxed inside a heavy iron modal over the landscape)',
  '`DUSK KNIGHT` over the open sky (never boxed inside a heavy iron modal over the landscape), in a reserved box whose place and size the layout file records: until Brandon picks the lettering (LR459 (4), LR246 (3)) the box holds `menu.title.logo` set by code in the display face, and the tile says `Title lettering: stand-in set by code`; nothing is painted for it (LR378; `in the UI17-1 header lettering` stood here until Nov 30, 2026)',
  'The brief asked for the title in the UI17-1 header lettering; LR378 makes it a stand-in set by code until he picks.',
  [[R6, 113, 113], [R6, 15, 15], DATE])

E('MS03', 'LR412', MENUS,
  'If using a little knight marker keep the crimson rider on the proper bay horse in this example; do not use it as the only current-region indicator.',
  'The little knight marker is drawn, the crimson rider of UI12-2 (LR412; `If using` stood here until Nov 30, 2026): keep the crimson rider on the proper bay horse in this example; do not use it as the only current-region indicator.',
  'The marker was optional; LR412 draws it.',
  [[R6, 154, 154], DATE])

E('MS04', 'LR418', MENUS,
  'never loose on the grass.',
  'never loose on the grass. Once the weapon of a level is revealed, the dark shape on that level\'s seal becomes the weapon\'s own icon and stays, bought or not; in the level panel `menu.land.found_hint` gives way to `Found here: {weapon}` (`menu.land.found_named`; LR418).',
  'The line put a dark shape on every found-weapon seal; in Save B two are revealed.',
  [[R6, 160, 160]])

E('MS05', 'LR450', MENUS,
  'In Achievements keep the five rows as a layout study; use the nine Systems D43 tasks in place of the draft text, with names, progress and granted state.',
  'In Achievements the nine tasks of Systems D43 are a list that scrolls in a fixed frame; how many rows show follows from the row height; five is not a rule (LR450; `keep the five rows as a layout study` stood here until Nov 30, 2026). Use the nine Systems D43 tasks in place of the draft text, with names, progress and granted state. A finished row shows its bar full, the tick, and `{count} of {count}`; its look is granted at settlement with no claim button (LR450).',
  'Draft row 73, the stale side.',
  [[R6, 201, 201], DATE])

E('MS06', 'LR427', MENUS,
  '(`menu.outfitter.get_in_store`: `Buy this look in the Store.`, or `ACHIEVEMENT` with its task and count). Set the focused',
  '(`menu.outfitter.get_in_store`: `Buy this look in the Store.`, or `ACHIEVEMENT` with its task and count; a land armour locked behind a lord shows `Beat {lord}` while that lord stands, and `Buy this look in the Store.` once the set can be bought, LR427). Set the focused',
  'Draft row 50: the line gave an unowned look two lines only.',
  [[R6, 172, 172]])

E('MS07', 'LR425', MENUS,
  'Show no prices, wallet or Store button in Outfitter; buying looks is in Store.',
  'Show no prices or Store button in Outfitter, and nothing is bought there; the wallet stands in its header by rule WL (LR425, which took `wallet` out of this list on Nov 30, 2026); buying looks is in Store.',
  'Line 486, the one word the ruling names.',
  [[R6, 170, 170], DATE])

E('MS08', 'rule WL, rule BN (RULINGS-6 Part 3 head; WL used by LR415, LR424, LR425; BN by LR380, LR408, LR409)', MENUS,
  'Moving a control into a scrollable panel must not hide it, or change the selected item.',
  'Moving a control into a scrollable panel must not hide it, or change the selected item. '
  'Rule WL (the wallet), a PROPOSAL of Project Planner of Nov 30, 2026, used by LR415, LR424 and LR425: the coin pill stands at the right end of the header bar on every menu view that has a header bar: World Map, Land view, Loadout, Outfitter, Store, Upgrades, Stable and every Codex view. On Main, which has no bar, it stands at the top right before the gear (the row `Main menu, approved B` above). It is not drawn on the Title, on Settings or any view opened from Settings (Remap, Import, Credits), on a reveal (Mount won, Ending), or on a prompt or panel, which lie over a view that has it. Why not on Settings: one Settings layout serves Title, Main and Pause (LR398), and inside a run the only gold number is the run\'s (LR356). '
  'Rule BN (a standing banner), a PROPOSAL of Project Planner of Nov 30, 2026, used by LR380, LR408 and LR409: `Progress cannot be saved` with `Retry save` and `Export code` (Exact Rules H7) and `Dusk Knight is open in another tab` with `Take over` (Exact Rules H6) are one part (`plate.row`, the `warning` icon, two `button.small`; the words above the buttons on the upright phone). It stands at the top of the design box, across its width: directly under the header bar where the view has one, over the sky on the Title and on Main. What is under it moves down by its height and a scrolling frame gives the room; a fixed dock does not move. It never takes focus (Exact Rules I7) and has no X: it stays while the condition holds (Exact Rules H7) and goes when a save succeeds or the tab is taken over. Over a prompt it stands outside the prompt (LR365). It is not drawn over live play. On first launch the banner stands over the sky and `RIDE` keeps focus (LR380). `build check`: its height on the upright phone in a whole session without storage.',
  'Task B: rules WL and BN under Layouts by device, each once, at the end of the paragraph that opens the section, so no line moves.',
  [[R6, 107, 108], [R6, 115, 115], [R6, 136, 136], [R6, 147, 148], [R6, 157, 157], [R6, 169, 170], [R6, 62, 62], [R6, 74, 74], DATE, A20])

E('MS09', 'LR422', MENUS,
  'A proof opens one picker: one moment for the mounts, one for the weapons (LR315).',
  'The weapon picker is open first; a tap on a closed row opens it and closes the other; the picker that was open is open again on return from the Outfitter or a Buy prompt (LR422). A proof opens one picker: one moment for the mounts, one for the weapons (LR315).',
  'Loadout row, upright phone.',
  [[R6, 167, 167]])

E('MS10', 'LR442', MENUS,
  'Stack stall, mount strip and mutation details; pin selected mount name.',
  'Stack stall, mount strip and mutation details; pin selected mount name. The pinned name line is the Stable\'s detail area on the upright phone; a locked mount\'s lock line stands there on two lines: `Beat {lord}`, then `{land} \u2022 Level 10` (LR442).',
  'Stable row, upright phone.',
  [[R6, 193, 193]])

E('MS11', 'LR446, LR448', MENUS,
  'sits above the grid on every device.',
  'sits above the grid on every device. An entry is a full view on the phones and stands beside the grid on the iPad and the computer (LR446). On a phone\'s entry view the header stays the Codex\'s own (Back, `BESTIARY`, the wallet); the entry\'s name stands at the head of the content in `head`, with room to wrap; the met count and the land jump row stay with the grid. On the wide shapes the grid stays, so both stay (LR448).',
  'Bestiary row; the cell that already speaks for every device.',
  [[R6, 197, 197], [R6, 199, 199]])

E('MS12', 'LR379', MENUS,
  'a name is never shortened (LR305).',
  'a name is never shortened (LR305). On the returning Title\'s Resume card, if the upright Title has not the height for weapons and relics both, the card drops the names first (icons with rank pips, one row of six for each kind); the names are in the Resume panel, one tap away (LR379).',
  'The line gave the strip one form; LR379 gives the Title\'s card a second.',
  [[R6, 114, 114]])

E('MS13', 'LR405', MENUS,
  'For invalid input, stay on the entry view and use',
  'Two steps (LR405). The entry view: the box, `Paste your save code here.`, and `CONTINUE`, dimmed while the box is empty. `CONTINUE` checks the code: a bad code stays on the entry view with its line under the box and changes nothing; a good one opens the preview with `CANCEL` and `IMPORT`. For invalid input, stay on the entry view and use',
  'Import copy row: the entry view had no words.',
  [[R6, 144, 144]])

E('MS14', 'LR406', MENUS,
  'wrong version and unknown ID; none reaches preview',
  'wrong version and unknown ID, in three pictures of the entry view, one for each of `menu.save.import_invalid`, `import_newer`, `import_unknown` (LR406); none reaches preview',
  'The row named one key for three rejected codes.',
  [[R6, 145, 145]])

E('MS15', 'LR409', MENUS,
  '`Progress cannot be saved`, `Retry save`, `Export code`; `Dusk Knight is open in another tab`, `Take over`.',
  '`Progress cannot be saved`, `Retry save`, `Export code`; `Dusk Knight is open in another tab`, `Take over`. A save this build cannot read (too new, or broken) opens a full view before the Title: `menu.save.incompatible` for a save from a newer version, or `menu.save.unreadable` for a broken one (PROPOSAL of Project Planner, Nov 30, 2026), then three worded buttons: `Export code` (main, in focus), `Play without saving` (second; `menu.save.play_unsaved`), `DELETE SAVE` (`button.warn`, which opens the two-step Delete). Playing on puts the banner of rule BN on every menu. Fixture by rule FX (LR409).',
  'Notices copy row: recovery for a save the build cannot read had no words. The second key is N3 of NEW-SMALL-RULINGS.md, by the lead\'s answer A20.',
  [[R6, 148, 148], A20, [NSR, 13, 15], DATE])

E('MS16', 'LR432', MENUS,
  'Larger text may wrap and take room from preview or stock, never from touch targets.',
  'Larger text may wrap and take room from the stock, never from touch targets: at Text size 125% and 150% on the upright Store the stock gives the room, since it scrolls. The preview keeps its height. The stock frame never shows less than one whole row of cards and one cut row; if that misses, the writer reports the miss (LR432; `from preview or stock` stood here until Nov 30, 2026).',
  'The fixture let larger text take room from the preview.',
  [[R6, 180, 180], DATE])

E('MS17', 'LR383', MENUS,
  'On touch shapes no Back arrow is drawn (LR124).',
  'On touch shapes no Back arrow is drawn (LR124); on the computer\'s Main the Back arrow is an icon box at the top left of the page, in the row of the wallet and gear, with no bar (LR383).',
  'Draft row 6: the paragraph above this table puts every Back arrow in a header bar, and Main has none.',
  [[R6, 118, 118]])

E('MS18', 'LR390', MENUS,
  'No Resume card unless the saved run is valid.',
  'No Resume card unless the saved run is valid, with one exception (LR390): a saved run this build cannot read (Exact Rules H9) keeps its Resume card where it was, drawn dark (PROPOSAL of Project Planner, Nov 30, 2026): the heading `RESUME` (`menu.title.resume`), the `warning` icon and the reason line (`menu.resume.incompatible`); no land, level, clock or build strip; not gold and no glow; as high as its words need; it can be pressed and can take the focus. `MAIN MENU` on the Title and `LEVEL SELECT` on Main lead and hold the focus, as when no run is saved. Opening it shows the panel with `RESUME` dimmed and one reason line under it: `This run is from an older version of the game and cannot be resumed.` In `ABANDON`\'s place stands `DISCARD RUN` (iron), which opens a prompt: `DISCARD THIS RUN?` / `It cannot be resumed. Your gold and unlocks stay as they are.` / `DISCARD` (`button.warn`) and `CANCEL`, focus on `CANCEL`. After `DISCARD` the card is gone and no receipt stands in its place. No gold amount is shown anywhere. Keys, in the ruling\'s order: `menu.resume.incompatible`, `menu.resume.discard`, `menu.resume.discard_title`, `menu.resume.discard_body`, `menu.resume.discard_btn`.',
  'Resume row of Parent and Back. What the card holds is N15 of NEW-SMALL-RULINGS.md, by the lead\'s answer A20 point 2.',
  [[R6, 125, 125], A20, [NSR, 80, 91], DATE])

E('MS19', 'LR423', MENUS,
  'Choose starter, mount and look, open Outfitter or a permitted Buy, or `RIDE OUT`.',
  'Choose starter, mount and look, open Outfitter or a permitted Buy, or `RIDE OUT`. The Loadout\'s detail area is one strip between the pickers and the dock: the focused thing\'s name and its state (`Equipped`, `Owned`, coin and price, or the lock line in their place, LR243). `RIDE OUT` stays in the dock whatever is focused: it is the screen\'s action, not the focused thing\'s. Choosing an owned thing equips it at once; the large preview always shows what rides out, and changes when a thing is equipped, not when it is focused. A locked mount is named and explained in the strip and seen large in the Stable (LR423).',
  'Loadout row of Parent and Back.',
  [[R6, 168, 168]])

E('MS20', 'LR441', MENUS,
  'Stable opens previews; a locked mount shows its lord lock line in the detail area, in place of the action (LR243); mounts are not sold.',
  'Stable opens previews and equips (LR441): an owned mount that is not equipped shows `EQUIP` in the detail area\'s action place (`menu.stable.equip`); the equipped one shows `Equipped`; a locked mount shows its lord lock line in the detail area, in place of the action (LR243). The horse cloth row is a stepper among the cloths owned, and shows its value with no arrows while one is owned. A change applies from the next ride started (LR441); mounts are not sold.',
  'Stable row of Parent and Back: the Stable only opened previews.',
  [[R6, 192, 192]])

E('MS21', 'LR456, LR457', MENUS,
  'on later viewing, Back returns to the Settings or Main caller.',
  'on later viewing, Back returns to the Settings caller: Credits open from Settings only, wherever Settings was opened (LR457). A later viewing of the Credits shows Back alone; `WORLD MAP` shows only in the campaign\'s finale (LR456).',
  'Line 568: `Settings or Main` becomes `Settings`.',
  [[R6, 210, 211]])

E('MS22', 'LR412', MENUS,
  'The knight marker on the realm is allowed and not required: where it is drawn it is the crimson rider of UI12-2, and it is never the only sign of the current land',
  'The knight marker on the realm is drawn (LR412; `allowed and not required` stood here until Nov 30, 2026): it is the crimson rider of UI12-2, and it is never the only sign of the current land',
  'Line 603, which the ruling cites.',
  [[R6, 154, 154], DATE])


def table_edit():
    rows = json.load(open(os.path.join(HERE, 'table_rows.json'), encoding='utf-8'))['rows']
    head = ('## Rulings of Nov 30, 2026 on these views (LR378 to LR457)\n\n'
            'These 80 rows (LR378 to LR457) answer the questions the plan left open when every view and state was listed. '
            'Each is a PROPOSAL of Project Planner made under Brandon\'s words of about 12:30 AM MT, Nov 30, 2026 (`PLAN.md`); '
            'he has not seen them, and the row in `LEAD-RULINGS.md` holds the ruling and its reasons.\n\n'
            '| View | Row | What it settles |\n|---|---|---|\n')
    body = ''.join('| %s | %s | %s |\n' % (r['view'], r['lr'], r['question']) for r in rows)
    foot = ('\nSix looks are kept for Brandon\'s eye, each a working pick of Project Planner\'s that he is shown: '
            'LR382 (the NEW mark and the equipped rider in the title art), LR413 (the eight working emblems of the lord flags), '
            'LR443 (the mutation names), LR453 (the ending\'s words), LR455 (the names in the credits) and '
            'LR403 (a) (a second list for a controller in the Remap view, an addition he can cut).\n\n')
    E('MS23', 'LR378 to LR457 (the table of pointers)', MENUS,
      '## Decision records\n',
      head + body + foot + '## Decision records\n',
      'Task C: new section directly before Decision records; the questions are copied by make_table.py from the draft.',
      [[R6, 101, 221], [DRAFT, 1, 93], [MENUS, 1, 47], DATE])


table_edit()

E('MS24', 'LR414', MENUS,
  'Full painted realm with locks beside landmarks. A locked land\'s lock line is shown in the land tip, in place of the land\'s action; no hanging plaque (LR243).',
  'Full painted realm with locks beside landmarks. A locked land\'s lock line is shown in the land tip, a side panel on the computer (LR414), in place of the land\'s action; no hanging plaque (LR243).',
  'World Map row, computer cell: the one shape whose cell did not say where the tip stands.',
  [[R6, 156, 156]])

E('MS25', 'LR419', MENUS,
  'Tall route and bottom details panel like UI12-2; details can scroll.',
  'Tall route and bottom details panel like UI12-2; details can scroll, and `START` is fixed outside the scrolling panel (LR419).',
  'Land row, upright phone: the sideways cell said Start stays fixed, this one did not.',
  [[R6, 161, 161]])

E('MS26', 'LR451', MENUS,
  'Back returns to that Victory without clearing the pending reveal.',
  'Back returns to that Victory without clearing the pending reveal. Mount won draws no arrow: `CONTINUE` is the one thing to press; Escape, `B` and the device\'s Back take this route (LR451).',
  'Line 566, which the ruling cites.',
  [[R6, 205, 205]])

# ---- the lead's answer A20 (integrate2/LEAD-ANSWERS.md, from the line `## A20.`), SCREENS-menus.md

E('MS27', 'LR390 (the lead\'s answer A20 point 2, N15)', MENUS,
  'only with a valid active ride.',
  'only with a valid active ride. One exception (LR390): a saved run this build cannot read keeps its card, drawn dark, with the heading `RESUME`, the `warning` icon and the reason line, and no run details; `MAIN MENU` leads and holds the focus (PROPOSAL of Project Planner, Nov 30, 2026; the row `Resume card and Resume panel`).',
  'Row Title, Settings and save states: the words are A20\'s.',
  [A20, [NSR, 80, 91], DATE])

E('MS28', 'LR390 (the lead\'s answer A20 point 2, N15)', MENUS,
  'an in-progress boss warning on Resume,',
  'an in-progress boss warning on Resume, a run this build cannot read (the dark card; on its panel `RESUME` dimmed, `DISCARD RUN` and its prompt; LR390),',
  'Row Title, Settings and save states, its Prove list: the words are A20\'s.',
  [A20, [NSR, 80, 91]])

E('MS29', 'LR390 (the lead\'s answer A20 point 2, N15)', MENUS,
  '`RESUME` only with a valid ride.',
  '`RESUME` only with a valid ride, or as the heading of the dark card of a run this build cannot read (LR390).',
  'Row Title and Main of the words table: the words are A20\'s.',
  [A20, [NSR, 80, 91]])

E('MS30', 'LR390 (the lead\'s answer A20 point 2, N15)', MENUS,
  'only with a valid active ride, primary Resume.',
  'only with a valid active ride, primary Resume. A run this build cannot read keeps a dark card that opens its panel (LR390; the row `Resume card and Resume panel`).',
  'Row Title of the Back table: the words are A20\'s.',
  [A20, [NSR, 80, 91]])

E('MS31', 'rule WL (the lead\'s answer A20 point 7)', MENUS,
  'Remove the button-shaped wallet from this preview so it cannot read as a mount purchase. Mounts are earned only under the current plan.',
  'Remove the button-shaped wallet from this preview so it cannot read as a mount purchase. Mounts are earned only under the current plan. (Read with rule WL of Nov 30, 2026: the wallet shows on the Stable as the coin pill in the header bar; this line judges the gold plaque at the lower right, which stays out.)',
  'Row Lower right of the old Stable picture: the words are A20\'s.',
  [A20, [R6, 107, 107], DATE])

E('MS32', 'LR378 (the lead\'s answer A20 point 8)', MENUS,
  'Set `DUSK KNIGHT` in the gold title.',
  'Set `DUSK KNIGHT` in the gold title (the same lettering box as the Title\'s, LR378: a stand-in set by code until Brandon picks the lettering).',
  'Row Main menu, approved B: the words are A20\'s.',
  [A20, [R6, 113, 113]])

# ---------------------------------------------------------------- GAME-PLAN-settings.md

E('ST01', 'LR394', SETT,
  'Hidden on touch-only phones. |',
  'Shown while a pointer is attached, not by the device\'s shape (LR394). |',
  'Mouse control row: the row was hidden by shape.',
  [[R6, 132, 132]])

E('ST02', 'LR399', SETT,
  'Active only when `mouse_control_mode` is `steer`; requires',
  'Always shown under `Mouse control`; while Mouse control is not Steer it is dimmed with `Needs Mouse control set to Steer` (`menu.settings.needs_steer`), and nothing in the list moves when the mode changes (LR399). Active only when `mouse_control_mode` is `steer`; requires',
  'Hold click to steer row.',
  [[R6, 137, 137]])

E('ST03', 'LR403', SETT,
  'Sub-panel (Section 4)',
  'A tapped row that opens its view: a full view, not a panel with an X (Section 4; LR403)',
  'Line 55, draft row 26.',
  [[R6, 141, 141]])

E('ST04', 'LR394', SETT,
  'Hidden on touch-only phones without a keyboard.',
  'Shown while a keyboard is attached (or a controller, while the controller list of Section 4 stays), not by the device\'s shape (LR394).',
  'Remap keys row: the row was hidden by shape. The words in brackets are the lead\'s answer A20 point 5 (N16).',
  [[R6, 132, 132], A20, [NSR, 93, 95]])

E('ST05', 'LR396, LR460 (1)', SETT,
  '`Saved in this browser`, `Progress cannot be saved` with `Retry save`',
  '`Saved in this browser` (`menu.settings.save_browser`; LR396, LR460 (1)), `Progress cannot be saved` with `Retry save`',
  'Save status row: the key of the words, as LR460 (1) corrected it.',
  [[R6, 134, 134], [R7, 7, 7]])

E('ST06', 'LR396', SETT,
  '`account_schema_version`, and the device-scope overwrite notice (Exact Rules H6, H7, I7).',
  '`account_schema_version` as `Save version {version}` (`menu.settings.save_version`), and the device-scope overwrite notice `This save stays on this device. Importing a code replaces it.` (`menu.settings.save_scope`; LR396; Exact Rules H6, H7, I7).',
  'Save status row: the version line and the notice get their words.',
  [[R6, 134, 134]])

E('ST07', 'LR396', SETT,
  'Title and Main (disabled from Pause with helper note to return to Title or Main first)',
  'Title and Main (dimmed from Pause; its reason line stands under `Delete save`, the last of the two dimmed rows, LR396)',
  'Import row: the helper note had no words.',
  [[R6, 134, 134], [R6, 136, 136]])

E('ST08', 'LR396', SETT,
  'Title and Main (disabled from Pause)',
  'Title and Main (dimmed from Pause with one reason line under it, which serves `Import save code` too: `Not during a run. Open Settings from the main menu.`, `menu.settings.not_in_run`; LR396)',
  'Delete row.',
  [[R6, 134, 134], [R6, 136, 136]])

E('ST09', 'LR456, LR457', SETT,
  'When opened from Settings or Main, Back returns to that caller;',
  'When opened from Settings, Back returns to that caller: Credits open from Settings only, wherever Settings was opened (LR457); a later viewing of the Credits shows Back alone, and `WORLD MAP` shows only in the campaign\'s finale (LR456);',
  'Line 69: `Settings or Main` becomes `Settings`.',
  [[R6, 210, 211]])

E('ST10', 'LR396', SETT,
  'Slider shows `0 (Reduce Motion)` while active.',
  'Slider shows `0 (Reduce Motion)` (`menu.settings.shake_reduced`, LR396) while active.',
  'Line 93: the words get their key.',
  [[R6, 134, 134]])

E('ST11', 'LR403', SETT,
  '`Enter` always confirms inside the remap dialog;',
  '`Enter` always confirms inside the Remap view (a full view, not a panel with an X, LR403);',
  'Line 240, draft row 26.',
  [[R6, 141, 141]])

E('ST12', 'LR403 (a)', SETT,
  '(platform-level OS remapping still works).',
  '(platform-level OS remapping still works). PROPOSAL of Project Planner, a working pick that Brandon is shown as an addition he can cut (LR403 (a)): the same view holds a second list for a controller when one is attached, under two tabs `Keyboard` and `Controller`: the same actions less the four Move rows, one slot each; the sticks, the D-pad, `A` and `B` stay fixed; its capture line is `Press a button, or B to cancel`. No layout depends on it: without it the view has no tabs. While this addition stays, the row `Remap keys` shows while a keyboard or a controller is attached; with one of the two the view holds that one list and no tabs, with both the two tabs (PROPOSAL of Project Planner, Nov 30, 2026). If Brandon keeps the addition, the proposed label for the row and the view is `Remap controls`; until then the words stay `Remap keys`.',
  'The controller list, written as the lead\'s working pick. The last two sentences are N16 of NEW-SMALL-RULINGS.md, by the lead\'s answer A20 point 5.',
  [[R6, 141, 142], A20, [NSR, 93, 95], DATE])


E('ST13', 'LR400', SETT,
  'Rebinding shows a clear prompt (`Press any key, or Esc to cancel`) so mouse or keyboard users can always exit capture mode.',
  'Selecting a slot opens a small prompt over the view, `Press any key, or Esc to cancel`, with one `CANCEL` button so a pointer or a finger can leave it too (LR400).',
  'Line 237, which the ruling cites: the prompt gets its button.',
  [[R6, 138, 138]])

E('ST14', 'LR433', SETT,
  'default focus to `Cancel`; reward screens',
  'default focus to `Cancel`; the Buy prompt opens with `BUY` in focus for an upgrade, which can be refunded, and with `CANCEL` in focus for a weapon or a look, which cannot (LR433); reward screens',
  'Line 247 gave the safe defaults of every modal but the Buy prompt.',
  [[R6, 181, 181]])


E('ST15', 'LR456', SETT,
  'while Continue/World Map opens the World Map (Exact Rules I4).',
  'while `WORLD MAP` opens the World Map (LR456; Exact Rules I4).',
  'Line 69. The lead\'s answer A5 point 6 (integrate2/LEAD-ANSWERS.md line 71) gives these words and sends them to this integrator.',
  [[R6, 210, 210], ['integrate2/LEAD-ANSWERS.md', 71, 71], A20])


# ---- the lead's answer A20, GAME-PLAN-settings.md

E('ST16', 'LR474 (8) point 7 (the lead\'s answer A20 point 1)', SETT,
  'danger marks and silhouettes stay full quality at every tier',
  'danger marks, enemy shots in flight (LR474 (8) point 7) and silhouettes stay full quality at every tier',
  'Row Graphics quality: asked by /root/mark_settings_integrator, ruled by A20 point 1.',
  [A20])

TOUCH = 'Shown while touch is present, not by the device\'s shape (LR394).'
for _id, _lead, _row in (
        ('ST17', 'zone and chase numbers in `BALANCE-feel.md`. ', 'Touch stick placement'),
        ('ST18', 'mm/pt/px sizes in `BALANCE-feel.md`. ', 'Touch stick size'),
        ('ST19', 'Inner neutral zone as share of touch stick radius (`BALANCE-feel.md`). ', 'Touch stick dead zone'),
        ('ST20', 'full riding speed (`BALANCE-feel.md`). ', 'Touch stick sensitivity')):
    E(_id, 'LR394 (the lead\'s answer A20 point 4)', SETT,
      _lead + 'Hidden on non-touch desktop.',
      _lead + TOUCH,
      'Row %s: the words are A20\'s.' % _row,
      [A20, [R6, 132, 132]])

PAD = ' Shown while a controller is attached (LR394).'
for _id, _end, _row in (
        ('ST21', 'releasing returns facing to riding direction (Systems section 3, D4).', 'Right-stick facing'),
        ('ST22', 'Radial dead zone on both controller sticks (`BALANCE-feel.md`).', 'Controller dead zone'),
        ('ST23', 'inactive when hardware has no haptics.', 'Controller vibration'),
        ('ST24', 'falls back to `xbox`.', 'Button prompts')):
    E(_id, 'LR394 (the lead\'s answer A20 point 4)', SETT,
      _end,
      _end + PAD,
      'Row %s: the words are A20\'s.' % _row,
      [A20, [R6, 132, 132]])

E('ST25', 'LR451 (the lead\'s answer A20 point 6)', SETT,
  '`Esc` returns on Credits (Exact Rules I4)',
  '`Esc` returns on Credits (Exact Rules I4), and from the Mount reveal to its Victory with the reveal still pending (LR451)',
  'Row Victory, Defeat, Mount reveal, Ending, Credits, keyboard cell: the words are A20\'s.',
  [A20, [R6, 205, 205]])

E('ST26', 'LR451 (the lead\'s answer A20 point 6)', SETT,
  '`B` returns on Credits (Exact Rules I4)',
  '`B` returns on Credits (Exact Rules I4), and from the Mount reveal to its Victory with the reveal still pending (LR451)',
  'Row Victory, Defeat, Mount reveal, Ending, Credits, controller cell: the words are A20\'s.',
  [A20, [R6, 205, 205]])


# ---------------------------------------------------------------- the machine

def state(text, e):
    """fresh: old stands once and new is not there. done: new stands once and old is gone outside it."""
    old, new = e['old'], e['new']
    n_new = text.count(new)
    if n_new == 1 and text.replace(new, '').count(old) == 0:
        return 'done'
    if n_new == 0 and text.count(old) == 1:
        return 'fresh'
    return 'bad (old found %d times, new found %d times)' % (text.count(old), n_new)


def show(e, why):
    print('FAILED %s (%s) in %s: %s' % (e['id'], e['ruling'], e['file'], why))
    print('  old: ' + e['old'][:400].replace('\n', '\\n'))
    print('  new: ' + e['new'][:400].replace('\n', '\\n'))


def cut(s, n):
    s = s.replace('\n', ' / ').replace('|', '\\|')
    return s if len(s) <= n else s[:n] + ' [...]'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', required=True)
    ap.add_argument('--check-only', action='store_true')
    a = ap.parse_args()

    ids = [e['id'] for e in EDITS]
    assert len(ids) == len(set(ids)), 'two edits share an id'
    files = []
    for e in EDITS:
        if e['file'] not in files:
            files.append(e['file'])
    texts, states, fail = {}, {}, False
    for f in files:
        with open(os.path.join(a.root, f), encoding='utf-8', newline='') as fh:
            texts[f] = fh.read()
    for e in EDITS:
        st = state(texts[e['file']], e)
        states[e['id']] = st
        if st not in ('fresh', 'done'):
            show(e, st)
            fail = True
    kinds = set(states.values())
    if not fail and kinds == {'fresh', 'done'}:
        for e in EDITS:
            if states[e['id']] == 'fresh':
                show(e, 'the copy is half edited: this edit is not applied while others are')
        fail = True
    # no two old strings of a file may overlap (tested on an unedited file)
    spans = {}
    if not fail and kinds == {'fresh'}:
        for e in EDITS:
            t = texts[e['file']]
            p = t.index(e['old'])
            spans.setdefault(e['file'], []).append((p, p + len(e['old']), e))
        for f in files:
            s = sorted(spans[f], key=lambda x: x[0])
            for (p1, q1, e1), (p2, q2, e2) in zip(s, s[1:]):
                if p2 < q1:
                    show(e2, 'its old overlaps the old of ' + e1['id'])
                    fail = True
    if fail:
        print('Nothing was changed.')
        return 1

    if kinds == {'done'}:
        for f in files:
            n = texts[f].count('\n')
            print('%s: 0 edits applied (all %d already in place), lines %d -> %d' % (
                f, sum(1 for e in EDITS if e['file'] == f), n, n))
        return 0

    # every edit is fresh: record, then apply from the end of each file backwards
    record = []
    out = {}
    for f in files:
        t = texts[f]
        for p, q, e in spans[f]:
            r = dict(e)
            r['base_line'] = t.count('\n', 0, p) + 1
            record.append(r)
        new_t = t
        for p, q, e in sorted(spans[f], key=lambda x: -x[0]):
            new_t = new_t[:p] + e['new'] + new_t[q:]
        out[f] = new_t
    order = {e['id']: i for i, e in enumerate(EDITS)}
    record.sort(key=lambda r: order[r['id']])
    for f in files:
        # the result must read as done to a second run
        for e in EDITS:
            if e['file'] == f and state(out[f], e) != 'done':
                show(e, 'after applying, a second run would not find it done: ' + state(out[f], e))
                print('Nothing was changed.')
                return 1
    with open(os.path.join(HERE, 'edits.json'), 'w', encoding='utf-8') as fh:
        json.dump(record, fh, indent=1, ensure_ascii=False)
    with open(os.path.join(HERE, 'EDITS.md'), 'w', encoding='utf-8') as fh:
        fh.write('# Edits of /root/menu_screens_integrator\n\n')
        fh.write('Written by `apply.py`. %d edits in %d files. `base line` is the line of the unedited file where `old` begins. ' % (len(record), len(files)))
        fh.write('`old` is cut at 160 letters and `new` at 240; `edits.json` holds both whole.\n\n')
        fh.write('| id | ruling | file and base line | old (first 160 letters) | new (first 240 letters) |\n|---|---|---|---|---|\n')
        for r in record:
            fh.write('| %s | %s | `%s`:%d | %s | %s |\n' % (r['id'], r['ruling'], r['file'], r['base_line'], cut(r['old'], 160), cut(r['new'], 240)))
    for f in files:
        k = sum(1 for e in EDITS if e['file'] == f)
        if a.check_only:
            print('%s: %d edits would apply, lines %d -> %d (check only, nothing written in the copy)' % (
                f, k, texts[f].count('\n'), out[f].count('\n')))
        else:
            with open(os.path.join(a.root, f), 'w', encoding='utf-8', newline='') as fh:
                fh.write(out[f])
            print('%s: %d edits applied, lines %d -> %d' % (f, k, texts[f].count('\n'), out[f].count('\n')))
    return 0


if __name__ == '__main__':
    sys.exit(main())
