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
   `group_controls_keys_only_not_approved` (row O2919, Dec 11, 2026, the data's builder; the name is the app's
   builder's yes of 7:51 PM MT, asked by `settingsMoment` of src/app/core.ts as the end `_keys_only`): the
   computer with a pointer and a keyboard and NO controller attached. The planning's `group_controls_computer`
   lays the computer with a controller (its six rows hold the controller's four), and no file of the computer
   lacked them, so a player with no controller was shown four rows of a device he does not have
   (GAME-PLAN-settings.md l.51 to l.54: "Shown while a controller is attached (LR394)"). The rows left are
   the module's own for a pointer and a keyboard: Mouse control, Hold click to steer, REMAP KEYS.
   A touch shape with nothing attached needs no file of the build: the planning's `controls_touch_only` holds it.

2. Display with Reduce Motion on, under a controller, on the three touch shapes (GAME-PLAN-settings.md l.93:
   Screen shake is forced to 0 and the "Slider shows `0 (Reduce Motion)`"). The planning's forced row stands in
   `slider_forced_zero`, whose list is the list of `group_display`; on a touch shape the list of the two
   controller moments stands over the key legend and is another list, so the game had no composed forced row for
   it. `focus_group_tab_forced_zero_not_approved` and `focus_rail_and_row_forced_zero_not_approved` are those two
   moments, each in its own state, with `reduce_motion` on and nothing else changed.
"""
TOUCH = ['upright_phone', 'sideways_phone', 'ipad']
PHONES = ['upright_phone', 'sideways_phone']
COMPUTER = ['computer']
FORCED = ('focus_group_tab', 'focus_rail_and_row')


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
        {'id': 'group_controls_keys_only_not_approved', 'entry': main + ', Controls, no controller attached',
         'state': {'group': 'controls', 'inputs': ['pointer', 'keyboard']}, 'shapes': COMPUTER,
         'note': 'NOT APPROVED. PROPOSAL moment (not in the list): `group_controls_computer` with no controller attached: Mouse control, '
                 'Hold click to steer and Remap keys, and none of the four controller rows (GAME-PLAN-settings.md l.51 to l.54: '
                 '"Shown while a controller is attached (LR394)"). Laid as the module lays a pointer and a keyboard.'},
    ]
    by_id = {m['id']: m for m in mod.moments()}
    for mid in FORCED:
        m = by_id[mid]; st = dict(m['state']); st['values'] = dict(st.get('values') or {}, reduce_motion='on')
        out.append({'id': f'{mid}_forced_zero_not_approved', 'entry': m['entry'] + ', Reduce motion On', 'state': st, 'shapes': TOUCH,
                    'note': f'NOT APPROVED. PROPOSAL moment (not in the list): `{mid}` with Reduce motion on: Screen shake is held at 0, '
                            'dimmed, and reads 0 (Reduce Motion) (GAME-PLAN-settings.md l.93). The list over the key legend of a touch '
                            'shape, which `slider_forced_zero` does not hold. ' + m['note']})
    return out
