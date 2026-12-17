"""The build's own moments of Settings, laid over the planning's module (screens/settings.py is not changed).

NOT APPROVED: Brandon has not seen them. Laid Dec 3, 2026 by screens_helper_2 on the lead's two mails of that
afternoon (2:42 PM and 2:45 PM MT as the lead's mails are stamped): the Controls group that holds the row
`REMAP KEYS` on the phones, and the two controller moments of Display with Reduce Motion on. Each is a state the
planning's module already lays: no code of the module is changed (build() below came with sections 3 and 5).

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
   A touch shape with nothing attached needed no file of the build before addendum 064 (section 5): the
   planning's `controls_touch_only` holds the four touch stick rows.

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
   THE FORM STANDS WHERE THE PAGE STANDS AFTER THE PRESS. The page brings a pressed row whole into view by the
   least move (src/ui/compose.ts, a control's `reach`: its foot at the window's foot where it lies under it, no
   move where it is whole in view) and begins a list at its top on a new moment. The module's own place for a
   named row keeps the room of a focus ring under it and so stands further (MEASURED on the sideways phone: 27.5
   against 23.5 at Text size 100%, no ride kept, under the storage banner), and at Text size 125% and 150%
   under the storage banner it brought Export to the window's top, where the tip over it lay on the tabs
   (MEASURED on the four files as first laid: `tab Sound`, `tab Display`, `tab Danger Marks`), against the
   module's own rule at its tooltips: "a tip never lies on a control other than the one it speaks of".
   build() below lays every form of the build's that bears the tip with the list at the page's own place: the
   least move from the list's top at which Export is whole in the window; should the library refuse the tip
   there or the tip lie on another control, the place nearest to it by the library's half point at which Export
   is whole in the window and the tip lies on it alone.
   PICK (rule 24, mine; no plan line gives the place): the page's own place, so the tip points at Export in the
   page as it is and no line of the page is asked for.

4. The Save group over a paused ride after Export (floor reader 3's failing test of Dec 10, 2026,
   tests/app/export-tip-over-pause.test.ts; the lead's s2ap). GAME-PLAN-settings.md l.68: Export is "Allowed from
   Title, Main and Pause"; rulings/LR508.md (g): `Save code copied.` "shows in the `tooltip` part over Export
   after the code is copied"; (h): "From Pause Import and Delete are dim." The planning lays the paused group
   (`save_from_pause`) and the tip (`save_export_done`) each alone, the tip outside a run only, so over a
   paused ride the press copied the code and no file said so. `save_from_pause_export_done_not_approved` is the
   module's own state of the paused group with `export_done` on, nothing wrapped, the list brought to Export as
   in part 3.

5. The rows of touch the data holds and the module's table lacks (the lead's pr512 (2) and pr515 of Dec 16, 2026;
   by the third screens helper: the cure of the two reds of tests/ui/binders/settings.test.ts over the row of
   addendum 064). NOT APPROVED: Brandon has not seen it.
   kit/addenda/064-on-touch-a-second-thumb-aims-the-forward-weapons.md lays ONE setting more into the plan's
   table of the settings as the data carries it (src/data/plan-tables/GAME-PLAN-settings.json, the table L26;
   pipeline/addenda-rows.where.tsv), straight behind the fourth row of the touch control and with the words of
   those rows: "Shown while touch is present, not by the device's shape (LR394)". The planning's module lays
   the Controls group from a table of its own (screens/settings.py, `SETTINGS`), which is not changed and
   holds no such row: no composed form showed it, so a touch player had a setting the game obeys and no row to
   turn it by.
   build() below lays every form of the build's ON A TOUCH SHAPE with the module's table handed, for the call
   alone (_lay), each row of the data's table that says those words and that the module's table lacks: behind
   the row the data's table has before it, as the module writes a switch that shows by touch
   (`(name, 'toggle', None, 'touch')`), at the default the data's table gives. The module's own code lays it:
   the row, its label by the key `menu.settings.<name>.label`, its place in the list and the list's window.
   A row of touch the data gives in a unit other than its flag stops the lay: this file hands no other.
   On the computer nothing is handed and the module's own lay stands, to the byte (the module shows a row of
   touch on no shape without touch, LR-K4 (1)): where touch is not present nothing moves (pr515 (1)(c)).
   So every Controls form of section 1 on a touch shape bears the row from this piece on, behind the fourth
   touch stick row (section 1 names the rows as they stood on Dec 3, 2026), and no other form of this file
   differs by a byte.
   THE PLANNING'S THREE. A touch shape is shown the group by three moments of the planning as well
   (`controls_touch_only`, `group_controls_touch`, and on the iPad `group_controls_computer`), which the
   planning lays without the row and which are not changed. `<moment>_touch_rows_not_approved` is each of the
   three in the planning's own state, laid by build() on the touch shapes the planning lays it for (IN_PLACE
   below), and the game carries each IN PLACE of the planning's name (src/ui/layouts/CARRY.json, `inPlace`;
   the lead's pr515 (1): rule 6 of the addendum asks the row on the Settings screen in the group Controls while
   touch is present, so a touch player meets it under every name). lay.py lays each at the three Text sizes.
   THE WORD. The label's key is no key of game-plan/GAME-PLAN-text.md: the addendum lays it under "## The
   words" and the data reads it there (pipeline/addenda-words.where.tsv). These are the first composed forms
   of the build that bear a key outside the text of the plan, and the reason is that the Builder edits no
   file of the plan (the lead's pr512 (1)). The composer knows a word from the plan's text alone, in the lay
   and in its lint, so it is given the plan's root made by pipeline/compose/plan_root.py (`DK_REPO`): the
   plan's text to the byte with the addenda's tables of words behind it. No word and no room is typed here,
   and the composer's lint measures the word in its box at the three Text sizes.
"""
import json, os

TOUCH = ['upright_phone', 'sideways_phone', 'ipad']
PHONES = ['upright_phone', 'sideways_phone']
COMPUTER = ['computer']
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


MARK = '_not_approved'
PAUSED_TIP = 'save_from_pause_export_done'      # part 4: the paused group with Export's tip
EXPORT = 'menu.settings.export'      # the words of the button the tip speaks of (screens/settings.py, the Save group)
TIP = 'tip over export'              # the name the module gives the tip (screens/settings.py, tip_over())
STEP = 0.5                           # the library's half point: the least move of a list (screens/settings.py, the list's places)
PRESSED = ('tab', 'secondary', 'small', 'primary', 'icon')      # the roles of the controls of this screen

# section 5: the plan's table of the settings as the data carries it, and the module's own words for a row
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
DATA_TABLE = os.path.join(REPO, 'src', 'data', 'plan-tables', 'GAME-PLAN-settings.json')
TABLE = 'L26'                        # the table's id in the data (src/ui/settings-rows.ts reads it by the same)
COLUMN = {'setting': 'Setting name', 'default': 'Default', 'unit': 'Unit', 'changes': 'What it changes'}      # its header's own words
BY_TOUCH = 'Shown while touch is present'      # the plan's words of a row that stands by touch (GAME-PLAN-settings.md, the rows of the touch control)
FLAG_UNIT = 'flag'                   # the unit the plan's table gives a switch (its column Unit)
FLAG = {'on': True, 'off': False}    # the two words the plan's table writes a switch's default in (its column Default), as the module's toggle holds them
GROUP = 'controls'                   # the module's name of the group (screens/settings.py, GROUPS)
SWITCH, BY = 'toggle', 'touch'       # the module's kind of a switch, and its word for a row shown while touch is attached (screens/settings.py, SETTINGS)
IN_PLACE = ('controls_touch_only', 'group_controls_touch', 'group_controls_computer')      # the planning's moments that show the group on a touch shape
ROWS = '_touch_rows'                 # the build's moment that stands in place of one of them: <moment>_touch_rows_not_approved


def _on_page(elements, ox=0, oy=0, out=None, moved=0):
    """Every element with its box in the page, a list's rows where the list's `scroll` shows them."""
    out = [] if out is None else out
    for e in elements:
        b = e.get('box') or [0, 0, 0, 0]; x, y = ox + b[0], oy + b[1] - moved
        out.append((e, (x, y, b[2], b[3])))
        _on_page(e.get('children') or [], x, y, out, (e.get('scroll') or 0) if e.get('clip') == 'y' else 0)
    return out


def _laps(a, b):
    return min(a[0] + a[2], b[0] + b[2]) > max(a[0], b[0]) + 0.01 and min(a[1] + a[3], b[1] + b[3]) > max(a[1], b[1]) + 0.01


def _tip_faults(lay):
    """(the names of the controls other than Export that the tip lies on, whether Export is whole in its window,
    the list's place) of a laid form with the tip; None where it holds no tip."""
    page = _on_page(lay['elements'])
    tips = [b for e, b in page if (e.get('name') or '').startswith(TIP)]
    if not tips: return None
    on = sorted({e.get('name') for e, b in page for t in tips
                 if e.get('text_key') != EXPORT and (e.get('role') in PRESSED or str(e.get('part') or '').startswith('button')) and _laps(t, b)})
    win = [(e, b) for e, b in page if e.get('clip') == 'y'][0]
    ex = [b for e, b in page if e.get('text_key') == EXPORT][0]
    whole = ex[1] >= win[1][1] - 0.01 and ex[1] + ex[3] <= win[1][1] + win[1][3] + 0.01
    return on, whole, win[0].get('scroll') or 0


def _reach(lay):
    """How far the page moves the list of a laid form from its top to bring Export whole into its window
    (src/ui/compose.ts, `reach`): Export's foot at the window's foot where it lies under it, else no move."""
    page = _on_page(lay['elements'])
    win = [(e, b) for e, b in page if e.get('clip') == 'y'][0]
    ex = [b for e, b in page if e.get('text_key') == EXPORT][0]
    return max(0, ex[1] + ex[3] + (win[0].get('scroll') or 0) - (win[1][1] + win[1][3]))


def _touch_rows(mod):
    """Section 5: (the module's rows of the Controls group with each row of touch the data's table holds and the
    module's lacks, behind the row the data's table has before it; the default of each such row)."""
    with open(DATA_TABLE, encoding='utf-8') as f: table = [t for t in json.load(f)['tables'] if t['id'] == TABLE][0]
    at = {k: table['header'].index(v) for k, v in COLUMN.items()}
    rows = list(mod.SETTINGS[GROUP]); defaults = {}; before = None
    for cells in table['rows']:
        name = cells[at['setting']].strip('`')
        if name in [r[0] for r in rows]: before = name; continue
        if BY_TOUCH not in cells[at['changes']]: continue
        if cells[at['unit']] != FLAG_UNIT or cells[at['default']] not in FLAG or before is None:
            raise SystemExit(f"{name}: a row of touch of the data's table ({os.path.relpath(DATA_TABLE, REPO)}) that this file does not hand the module: "
                             f"unit {cells[at['unit']]!r}, default {cells[at['default']]!r}, behind {before!r}")
        rows.insert([r[0] for r in rows].index(before) + 1, (name, SWITCH, None, BY)); defaults[name] = FLAG[cells[at['default']]]; before = name
    return rows, defaults


def _lay(mod, S, m):
    """mod.build. On a touch shape the module's table holds, for the call alone, the rows of touch the data holds
    and it lacks (section 5); on the computer nothing is handed."""
    if not S.is_touch: return mod.build(S, m)
    rows, defaults = _touch_rows(mod)
    own = mod.SETTINGS[GROUP]
    mod.SETTINGS[GROUP] = rows; mod.DEFAULTS.update(defaults)
    try: return mod.build(S, m)
    finally:
        mod.SETTINGS[GROUP] = own
        for name in defaults: del mod.DEFAULTS[name]


def _at(mod, S, m, at):
    """(the form laid with its list at `at`, its faults, the page's own place of it); None where the library
    refuses the place or the tip there."""
    try: lay = _lay(mod, S, dict(m, state=dict(m['state'], scroll=at)))
    except Exception: return None
    found = _tip_faults(lay)
    if found is None or abs(found[2] - at) > 0.01: return None
    return lay, found, _reach(lay)


def _stands(found, at, reach):
    return not found[0] and found[1] and abs(reach - at) < 0.01


def build(mod, S, m):
    """mod.build with the rows of touch (_lay, section 5); a form of the build's that bears Export's tip is laid with its list where the page brings it on
    the press (_reach): the module's own lay where it stands there already, else the lay at the page's place
    (the window is settled anew at each place, so the place is asked again until it holds), else the place
    nearest to the page's own at which Export is whole in the window and the tip lies on it alone."""
    lay = _lay(mod, S, m)
    st = m['state']
    if not (m['id'].endswith(MARK) and st.get('group') == 'save' and st.get('export_done')): return lay
    own = _tip_faults(lay)
    if own is None or _stands(own, own[2], _reach(lay)): return lay
    at, asked = _reach(lay), set()
    while at not in asked:
        asked.add(at)
        got = _at(mod, S, m, at)
        if got is None: break
        if _stands(got[1], at, got[2]): return got[0]
        at = got[2]
    win = [e for e, b in _on_page(lay['elements']) if e.get('clip') == 'y'][0]
    best, at = None, 0
    while at <= (win.get('content_h') or 0):
        got = _at(mod, S, m, at)
        if got is not None and not got[1][0] and got[1][1] and (best is None or abs(got[2] - at) < best[0] - 0.01): best = (abs(got[2] - at), got[0])
        at += STEP
    if best is None: raise SystemExit(f"{m['id']} on {S.name}: no place of the list at which Export is whole in view and the tip lies on it alone")
    return best[1]


def _in_place(mod):
    """Section 5: each of the planning's three moments that show the Controls group on a touch shape, in its own
    state, on the touch shapes the planning lays it for; build() lays it with the rows of touch."""
    by_id = {m['id']: m for m in mod.moments()}
    out = []
    for mid in IN_PLACE:
        m = by_id[mid]
        t = {'id': f'{mid}{ROWS}{MARK}', 'entry': m['entry'], 'state': dict(m['state']), 'shapes': [s for s in TOUCH if s in m.get('shapes', TOUCH)],
             'note': f'NOT APPROVED. PROPOSAL moment (not in the list; addendum 064, the lead\'s pr515 of Dec 16, 2026): `{mid}` with every row '
                     'the plan\'s table of the settings, as the data carries it, shows while touch is present, each behind the row that table has '
                     f'before it; it stands in place of `{mid}` on a touch shape. ' + m['note']}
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
        {'id': 'group_controls_keys_only_not_approved', 'entry': main + ', Controls, no controller attached',
         'state': {'group': 'controls', 'inputs': ['pointer', 'keyboard']}, 'shapes': COMPUTER,
         'note': 'NOT APPROVED. PROPOSAL moment (not in the list): `group_controls_computer` with no controller attached: Mouse control, '
                 'Hold click to steer and Remap keys, and none of the four controller rows (GAME-PLAN-settings.md l.51 to l.54: '
                 '"Shown while a controller is attached (LR394)"). Laid as the module lays a pointer and a keyboard.'},
    ]
    save = main + ', Save'
    for mid, entry, state, says in SAVE_FORMS:
        out.append({'id': f'{mid}_not_approved', 'entry': save + entry, 'state': dict({'group': 'save'}, **state),
                    'note': 'NOT APPROVED. PROPOSAL moment (not in the list; the row O2812): ' + says})
    out.append({'id': f'{PAUSED_TIP}{MARK}', 'entry': 'Pause, SETTINGS, Save, Export save code',
                'state': {'group': 'save', 'opener': 'pause', 'export_done': True, 'scroll': 'export'},
                'note': 'NOT APPROVED. PROPOSAL moment (not in the list; floor reader 3\'s finding): the tip of `save_export_done` over '
                        'Export save code on the paused group of `save_from_pause` (Import and Delete dimmed with their reason).'})
    by_id = {m['id']: m for m in mod.moments()}
    for mid in FORCED:
        m = by_id[mid]; st = dict(m['state']); st['values'] = dict(st.get('values') or {}, reduce_motion='on')
        out.append({'id': f'{mid}_forced_zero_not_approved', 'entry': m['entry'] + ', Reduce motion On', 'state': st, 'shapes': TOUCH,
                    'note': f'NOT APPROVED. PROPOSAL moment (not in the list): `{mid}` with Reduce motion on: Screen shake is held at 0, '
                            'dimmed, and reads 0 (Reduce Motion) (GAME-PLAN-settings.md l.93). The list over the key legend of a touch '
                            'shape, which `slider_forced_zero` does not hold. ' + m['note']})
    return out + _in_place(mod)
