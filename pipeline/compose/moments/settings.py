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

3. The device twins on the three touch shapes (the data's builder, Dec 11, 2026, on the lead's mail of 10:27 AM MT:
   row O3150, fault 47 of floor reader 7: on the touch windows Settings draws no cap under a keyboard or a
   controller). The rule is LR402 (game-plan/LEAD-RULINGS.md): "Key caps and controller caps show on menus
   whenever a keyboard or a controller is the device last used, on every shape; with touch last used, none."
   The planning lays a touch shape with a controller in two moments of Display alone (`focus_group_tab`,
   `focus_rail_and_row`) and with a keyboard in none; there the key legend stands at the foot and the list over
   it is another list, laid shorter, so the legend of one moment does not serve another: the whole moment is laid
   per device. For every moment of Settings the game carries on a touch shape (TWINS below; the two of section 1
   and the two of section 2 among them):
     `<moment>_keys_not_approved`   a keyboard used last: the key legend with `cap Q`, `cap E`, `cap Esc`.
     `<moment>_pad_not_approved`    a controller used last: the key legend with `cap LB`, `cap RB`, `cap B`.
   Each is the moment's own state but for the word `device` (the module's build() lays the legend and the focus
   ring by it; the focus starts on the group's tab where the state names none) and, under a keyboard, the keyboard
   named among what is attached (GAME-PLAN-settings.md l.55: a device used last is attached; the module adds the
   controller itself). A moment whose state is that device already has no twin of it (the four controller moments);
   `controls_touch_only` has none (touch alone is attached: neither device can have been used last), and
   `group_controls_touch` has none: it holds no REMAP KEYS, the row "Shown while a keyboard is attached (or a
   controller, while the controller list of Section 4 stays)" (GAME-PLAN-settings.md l.55), so with a device used
   last the group is another form, `group_controls_computer` or section 1's `group_controls_touch_remap_not_approved`,
   each with its twins (tests/ui/binders/settings.test.ts holds that a Controls group the build laid shows the row).
   The computer
   is not laid: its legend stands at one box in every moment of a size (MEASURED by the third screens helper on
   main's files), so the planning's `focus_group_tab` gives the controller's legend for all.
   NOT LAID (NOT_LAID below): `save_read_only` on the upright phone under either device. Under a device the list
   keeps room about its rows (MEASURED at 125%: the Save status block 299 pt wide, 311 pt in the planning's
   `save_read_only`), and at 150% the module stops: "a fact row's value "Dusk Knight is open in another tab" has
   a word wider than its 132 pt at text size 1.5". The game
   carries a moment at every Text size of a shape or at none (tests/ui/carry.test.ts), so the two sizes that lay
   are not written either. OWED to the planning's module; the upright phone shows the read-only tab's Save group
   by the planning's `save_read_only`, with no legend, until then.
   No code of the module is changed and this file has no build().
"""
TOUCH = ['upright_phone', 'sideways_phone', 'ipad']
PHONES = ['upright_phone', 'sideways_phone']
FORCED = ('focus_group_tab', 'focus_rail_and_row')
# section 3: the planning's moments the game carries on a touch shape (src/ui/carry/settings.json), in its order;
# the packs_ moments are no file of every build (PACKS.md section 2) and are not carried
TWINS = ('focus_group_tab', 'focus_rail_and_row', 'group_controls_computer', 'group_danger', 'group_display',
         'group_gameplay', 'group_save', 'group_sound', 'save_browser_scope', 'save_cannot_save', 'save_export_done', 'save_from_pause',
         'save_from_pause_reason', 'save_from_pause_reason_delete', 'save_no_run', 'save_read_only', 'scrolled_list', 'slider_forced_zero',
         'slider_part_full', 'stepper_choice', 'text_size_125', 'text_size_150', 'toggle_off')
# (moment, shape) the module does not lay with the key legend at every Text size; see section 3 of the head
NOT_LAID = (('save_read_only', 'upright_phone'),)
DEVICES = (('keys', 'a keyboard used last', 'the key legend at the foot with the keyboard\'s caps Q, E and Esc'),
           ('pad', 'a controller used last', 'the key legend at the foot with the controller\'s caps LB, RB and B'))


def _with_keyboard(inputs):
    """What is attached, the keyboard among it (a keyboard used last is attached)."""
    if inputs == 'with_keyboard': return inputs
    inp = list(inputs or ['touch'])
    return inp if 'keyboard' in inp else inp + ['keyboard']


def _twins(mod, own):
    """Section 3: the two device twins of each moment of TWINS and of `own` (sections 1 and 2), on the touch shapes it is laid for."""
    by_id = {m['id']: m for m in mod.moments()}
    out = []
    for m in [by_id[i] for i in TWINS] + own:
        base = m['id'][:-len('_not_approved')] if m['id'].endswith('_not_approved') else m['id']
        shapes = [s for s in TOUCH if s in m.get('shapes', TOUCH) and (base, s) not in NOT_LAID]
        for dev, entry, caps in DEVICES:
            st = dict(m['state'])
            if st.get('device') == dev or not shapes: continue
            st['device'] = dev
            if dev == 'keys': st['inputs'] = _with_keyboard(st.get('inputs'))
            t = {'id': f'{base}_{dev}_not_approved', 'entry': f'{m["entry"]}, {entry}', 'state': st, 'shapes': shapes,
                 'note': f'NOT APPROVED. PROPOSAL moment (not in the list): `{m["id"]}` with {entry} (LR402: caps on every shape by the '
                         f'device last used): {caps}. ' + m['note']}
            if 'text_scale' in m: t['text_scale'] = m['text_scale']
            out.append(t)
    return out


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
    by_id = {m['id']: m for m in mod.moments()}
    for mid in FORCED:
        m = by_id[mid]; st = dict(m['state']); st['values'] = dict(st.get('values') or {}, reduce_motion='on')
        out.append({'id': f'{mid}_forced_zero_not_approved', 'entry': m['entry'] + ', Reduce motion On', 'state': st, 'shapes': TOUCH,
                    'note': f'NOT APPROVED. PROPOSAL moment (not in the list): `{mid}` with Reduce motion on: Screen shake is held at 0, '
                            'dimmed, and reads 0 (Reduce Motion) (GAME-PLAN-settings.md l.93). The list over the key legend of a touch '
                            'shape, which `slider_forced_zero` does not hold. ' + m['note']})
    return out + _twins(mod, out)
