"""The build's own moments of Settings, laid over the planning's module (screens/settings.py is not changed).

NOT APPROVED: Brandon has not seen them. Laid Dec 3, 2026 by screens_helper_2 on the lead's two mails of that
afternoon (2:42 PM and 2:45 PM MT as the lead's mails are stamped): the Controls group that holds the row
`REMAP KEYS` on the phones, and the two controller moments of Display with Reduce Motion on. Each is a state the
planning's module already lays: no code of the module is changed and this file has no build().

1. Controls with the row REMAP KEYS (GAME-PLAN-settings.md l.55: the row is "Shown while a keyboard is attached
   (or a controller, while the controller list of Section 4 stays), not by the device's shape (LR394)").
   The planning lays the row on the computer and on the iPad with a keyboard (`group_controls_computer`), and no
   phone has it; its touch moment with a controller (`group_controls_touch`) has the four controller rows and not
   the row.
   `group_controls_computer_not_approved`: the two phones with a keyboard attached: the four touch stick rows,
   then REMAP KEYS.
   `group_controls_touch_remap_not_approved`: the three touch shapes with a controller attached, the row shown
   (the module's rows for touch, controller and keyboard: the four touch stick rows, the four controller rows,
   REMAP KEYS). It is the list a touch device shows with a controller and with or without a keyboard.

2. Display with Reduce Motion on, under a controller, on the three touch shapes (GAME-PLAN-settings.md l.93:
   Screen shake is forced to 0 and the "Slider shows `0 (Reduce Motion)`"). The planning's forced row stands in
   `slider_forced_zero`, whose list is the list of `group_display`; on a touch shape the list of the two
   controller moments stands over the key legend and is another list, so the game had no composed forced row for
   it. `focus_group_tab_forced_zero_not_approved` and `focus_rail_and_row_forced_zero_not_approved` are those two
   moments, each in its own state, with `reduce_motion` on and nothing else changed.

3. The Save group for a profile with no ride kept, in the states the planning lays only with a ride kept (the
   keeper's row O2812, Dec 10, 2026). The planning's `save_no_run` holds the line `No saved run.` on the plain
   Save group alone; its `save_export_done` (Export's tip), `save_cannot_save` (the storage banner) and
   `save_read_only` (the other tab's banner) are laid on Save A with its ride kept. A profile with no ride kept
   that presses Export, or stands under a banner, had no composed file that held the line. Each form below is
   the module's own state with `saved_run` off, nothing wrapped:
   `save_no_run_export_done_not_approved`, `save_no_run_cannot_save_not_approved`,
   `save_no_run_read_only_not_approved`.
   And the tip under the storage banner, whose button `Export code` and the row `EXPORT SAVE CODE` both work
   there (exact rules H7), with a ride kept and with none: `save_cannot_save_export_done_not_approved`,
   `save_no_run_cannot_save_export_done_not_approved`. Under the other tab's banner Export is dimmed and the
   module lays no tip, so no form of it is laid.
   Each form with the tip is laid with the list brought to the row of Export (the module's own `scroll`, the
   shortest move at which the row is whole in view; none where it is in view already): the row was pressed, so
   it is in view. Found on the sideways phone at Text size 150%, no ride kept, under the storage banner: with
   the list at its first place the row lies under the window's foot and the library refuses the tip.
"""
TOUCH = ['upright_phone', 'sideways_phone', 'ipad']
PHONES = ['upright_phone', 'sideways_phone']
FORCED = ('focus_group_tab', 'focus_rail_and_row')
NO_RUN = 'the line No saved run. of `save_no_run` (a profile with no ride kept)'
# The Save group's forms the planning lays with a ride kept only: (id, the entry after Save, the state, the note).
SAVE_FORMS = [
    ('save_no_run_export_done', ', no ride kept, Export save code', {'saved_run': False, 'export_done': True, 'scroll': 'export'},
     NO_RUN + ' together with the tip of `save_export_done` over Export save code.'),
    ('save_no_run_cannot_save', ', no ride kept, storage failing', {'saved_run': False, 'banner': 'cannot_save'},
     NO_RUN + ' under the storage banner of `save_cannot_save`.'),
    ('save_no_run_read_only', ', no ride kept, a second tab', {'saved_run': False, 'read_only': True, 'banner': 'other_tab'},
     NO_RUN + ' under the other tab\'s banner of `save_read_only`: Export, Import and Delete dimmed.'),
    ('save_cannot_save_export_done', ', storage failing, Export save code', {'banner': 'cannot_save', 'export_done': True, 'scroll': 'export'},
     'the tip of `save_export_done` over Export save code under the storage banner of `save_cannot_save` (exact rules H7: Export works there).'),
    ('save_no_run_cannot_save_export_done', ', no ride kept, storage failing, Export save code',
     {'saved_run': False, 'banner': 'cannot_save', 'export_done': True, 'scroll': 'export'},
     NO_RUN + ' with the tip of `save_export_done` under the storage banner of `save_cannot_save`.'),
]


def more(mod):
    main = 'Main menu, the gear'
    out = [
        {'id': 'group_controls_computer_not_approved', 'entry': main + ', Controls, a keyboard attached to a phone',
         'state': {'group': 'controls', 'inputs': 'with_keyboard'}, 'shapes': PHONES,
         'note': 'NOT APPROVED. PROPOSAL moment (not in the list): `group_controls_computer` on the two phones, touch and a keyboard: '
                 'the four touch stick rows, then Remap keys (GAME-PLAN-settings.md l.55: shown by what is attached, not by the shape).'},
        {'id': 'group_controls_touch_remap_not_approved', 'entry': main + ', Controls, a controller attached',
         'state': {'group': 'controls', 'inputs': ['touch', 'controller', 'keyboard']}, 'shapes': TOUCH,
         'note': 'NOT APPROVED. PROPOSAL moment (not in the list): `group_controls_touch` with the row Remap keys under the four '
                 'controller rows (GAME-PLAN-settings.md l.55: "or a controller, while the controller list of Section 4 stays"). '
                 'Laid as the module lays touch, a controller and a keyboard: the same rows.'},
    ]
    save = main + ', Save'
    for mid, entry, state, says in SAVE_FORMS:
        out.append({'id': f'{mid}_not_approved', 'entry': save + entry, 'state': dict({'group': 'save'}, **state),
                    'note': 'NOT APPROVED. PROPOSAL moment (not in the list; the row O2812): ' + says})
    by_id = {m['id']: m for m in mod.moments()}
    for mid in FORCED:
        m = by_id[mid]; st = dict(m['state']); st['values'] = dict(st.get('values') or {}, reduce_motion='on')
        out.append({'id': f'{mid}_forced_zero_not_approved', 'entry': m['entry'] + ', Reduce motion On', 'state': st, 'shapes': TOUCH,
                    'note': f'NOT APPROVED. PROPOSAL moment (not in the list): `{mid}` with Reduce motion on: Screen shake is held at 0, '
                            'dimmed, and reads 0 (Reduce Motion) (GAME-PLAN-settings.md l.93). The list over the key legend of a touch '
                            'shape, which `slider_forced_zero` does not hold. ' + m['note']})
    return out
