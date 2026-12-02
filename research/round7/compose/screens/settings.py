"""Settings (SCREENS-menus.md lines 496 and 520 to 524; GAME-PLAN-settings.md lines 28 to 69; RULINGS-6 Part 3, rows
M16 to M22, M25, M33, rules WL, BN, DR, FX; RULINGS-G2 G2R-13 Part 1 with its lists, G2R-13a, Part 2 and the blocks
`settings 1` to `settings 10` of part2/menus_a.md).
One framed panel for every group, whoever opens it (M21, settings 1): the head part (seal on the top edge, SETTINGS,
the rule), Back in the head at its left on the title's line (settings 2), a standing banner under the head (rule BN),
the six groups as tabs (two rows of three on the upright phone, one row of six on the sideways phone, a rail on the
iPad and the computer: P2-23, settings 3 and 4), and the group's rows in a list that scrolls. From a menu it stands
on the menu landscape under black 60%; from Pause on the frozen run under black 75%, Pause not drawn (settings 10).
STAND-IN, read against the kit as loaded for the seventeenth stamp (P2C-147 (p)) and again on the twenty-first (kit
load 2, Dec 1, 5:30 PM MT), which ended one: the off switch `toggle.track.off` is a painted piece of the kit since
that load. This module writes one: the menu
landscape (art owed, no kit part; see build(), part 1). The others are the library's and the tool's, named by part
in look/RULES.md section 5: the field under Pause (no part), the lined well's colours (`WELL_INK`, no part) and the
scroll bar (drawn by the tool by code; `scroll.thumb` is in the kit and not laid). The kit's own pieces now draw the
tabs, the crest and its seal, the rows, the banner and its buttons, the iron and the dead buttons, the Back box and
its arrow, the warning sign, the stepper's arrow heads, both switches, their knob and the slider's track.
A list's edges (P2C-147 (j), P2C-161 (d), P2C-186 (b)): rest_fill() for the foot at rest, edge_clean() for the top and
the foot of a list that is scrolled.
The form with packs (P2C-184 (b), (g), (l); P2C-187 (a) for the word's capitals; P2C-189 (b) for its place and for
Pause; the stores ruling S22): in a build made with the build setting `packs` on, the Save group gains one iron
button, Restore purchases (`menu.settings.restore`), after Delete save and before Credits; its answer stands on a row
of its own directly over it (the lead's mail of Dec 1, 7:53 PM MT); while it runs it is dimmed; from Pause it is
dimmed with Import and Delete and the reason line stands under it. The moments `packs_*` show it, state `packs=True`. With the
setting off no line of this module draws it and every other moment is as it was.
Run:  python3 make.py settings
"""
import math
from dk import art, chrome, strings, widgets as w
from dk.box import Box
from dk.chrome import Screen
from dk.el import K, F, LayoutError, el, lines_of, width_of

ID = 'settings'
TITLE = 'Settings'
SHEETS = ['UI69', 'UI34']           # the Round 6 sheet this module replaces, and the Round 5 one it followed

REF = '/home/user/workspace/r6_drafts/references/drafts/round-6/clean/Rouge lite Game - Round 6 UI69-3_%s - Clean - 794x1741.webp'   # the boards' reference pictures (upright phone)

# The module's own numbers, named with their source (it has no other bare number).
LAND_PX = {'upright_phone': '1179 x 2556', 'sideways_phone': '2556 x 1179', 'ipad': '2048 x 1536', 'computer': '1920 x 1080'}
SAVE_VERSION = 1                    # STATED GAME-PLAN-settings.md line 65: account_schema_version

GROUPS = ['sound', 'display', 'danger', 'controls', 'gameplay', 'save']
TABS = ['menu.settings.group_' + g for g in GROUPS]

# The settings, in the plan's order (GAME-PLAN-settings.md lines 28 to 58). kind: toggle; pct (a slider shown in
# per cent, its least and most); range (a slider shown as a number, its least, most and places); choice (a stepper).
# The last part of a Controls row is what must be attached for it to show (RULINGS-6 M17).
SETTINGS = {
    'sound': [('audio_master_pct', 'pct', (0, 100)), ('audio_music_pct', 'pct', (0, 100)), ('audio_sfx_pct', 'pct', (0, 100)),
              ('audio_mute_background', 'toggle')],
    'display': [('show_mount_health_bar', 'toggle'), ('blood_effects', 'toggle'), ('vfx_brightness_pct', 'pct', (25, 100)),
                ('screen_shake_pct', 'pct', (0, 100)), ('flashing', 'choice', ('on', 'reduced', 'off')),
                ('reduce_motion', 'choice', ('auto', 'on', 'off')), ('damage_numbers', 'choice', ('off', 'big_hits', 'all')),
                ('offscreen_arrows', 'toggle'), ('text_size_pct', 'choice', ('text_100', 'text_125', 'text_150')),
                ('graphics_quality', 'choice', ('low', 'medium', 'high')), ('frame_cap', 'choice', ('fps_30', 'fps_60', 'fps_120', 'unlimited'))],
    'danger': [('danger_mark_palette', 'choice', ('palette_default', 'palette_red_green', 'palette_blue_yellow')),
               ('highlight_enemy_attacks', 'toggle')],
    'controls': [('touch_stick_mode', 'choice', ('floating', 'fixed'), 'touch'), ('touch_stick_size', 'choice', ('small', 'medium', 'large'), 'touch'),
                 ('touch_stick_deadzone', 'range', (0.05, 0.30, 2), 'touch'), ('touch_stick_sensitivity', 'range', (0.6, 1.6, 1), 'touch'),
                 ('mouse_control_mode', 'choice', ('off', 'steer', 'face'), 'pointer'), ('mouse_steer_hold_required', 'toggle', None, 'pointer'),
                 ('right_stick_facing', 'toggle', None, 'controller'), ('gamepad_deadzone', 'range', (0.05, 0.35, 2), 'controller'),
                 ('gamepad_vibration', 'toggle', None, 'controller'), ('gamepad_prompts', 'choice', ('auto', 'xbox', 'playstation', 'nintendo'), 'controller'),
                 ('key_bindings', 'open', None, 'keyboard')],
    'gameplay': [('pause_on_focus_loss', 'toggle'), ('quick_chests', 'toggle'), ('card_input_delay_s', 'choice', ('delay_0', '0.20', '0.35', '0.50'))],
}
DEFAULTS = {                        # STATED GAME-PLAN-settings.md lines 28 to 58, the Default column
    'audio_master_pct': 100, 'audio_music_pct': 80, 'audio_sfx_pct': 100, 'audio_mute_background': True,
    'show_mount_health_bar': True, 'blood_effects': True, 'vfx_brightness_pct': 100, 'screen_shake_pct': 100, 'flashing': 'on',
    'reduce_motion': 'auto', 'damage_numbers': 'big_hits', 'offscreen_arrows': True, 'text_size_pct': 'text_100',
    'graphics_quality': 'high', 'frame_cap': 'fps_60', 'danger_mark_palette': 'palette_default', 'highlight_enemy_attacks': False,
    'touch_stick_mode': 'floating', 'touch_stick_size': 'medium', 'touch_stick_deadzone': 0.14, 'touch_stick_sensitivity': 1.0,
    'mouse_control_mode': 'off', 'mouse_steer_hold_required': False, 'right_stick_facing': False, 'gamepad_deadzone': 0.15,
    'gamepad_vibration': True, 'gamepad_prompts': 'auto', 'pause_on_focus_loss': True, 'quick_chests': False, 'card_input_delay_s': '0.35',
}
HELP = {'offscreen_arrows': 'menu.settings.offscreen_arrows.help'}

TOUCH_SHAPES = ['upright_phone', 'sideways_phone', 'ipad']


def moments():
    # Save A (SCREENS-menus.md line 456): wallet 1,997, Keep Levels 1 to 3 cleared, a run paused on Keep Level 4.
    # Settings shows no wallet (rule WL); of the save it shows only its status, its version and whether a run is saved.
    def mo(mid, entry, note, ref=None, only=None, own=None, **state):
        d = {'id': mid, 'entry': entry, 'state': state, 'note': note}
        if ref: d['ref'] = ref
        if only: d['shapes'] = only
        if own: d['text_scale'] = own                       # a moment that states its own Text size: built and drawn in that size's run only (make.py)
        return d
    main = 'Main menu, the gear'
    return [
        mo('group_sound', main, 'Sound: three volume sliders and Mute in background, at the defaults', group='sound'),
        mo('group_display', main + ', Display', 'Display: eleven rows from Health bar under mount to Frame cap, with the Guide arrows help line',
           ref=REF % 'm6_c take 2', group='display'),
        mo('group_danger', main + ', Danger Marks', 'Danger Marks: Danger mark colour and Highlight enemy attacks (off)', group='danger'),
        mo('group_controls_touch', main + ', Controls, a controller attached', 'Controls with touch and a controller attached: the '
           'four touch stick rows, then the four controller rows (M17)', only=TOUCH_SHAPES, group='controls', inputs=['touch', 'controller']),
        mo('group_controls_computer', main + ', Controls, a keyboard attached', 'Controls on the computer with mouse, keyboard and controller: '
           'no touch stick rows; Hold click to steer dimmed with its reason (M22); Remap keys, a button. On the iPad: touch and a keyboard, so '
           'Remap keys shows (M17)', only=['computer', 'ipad'], group='controls', inputs='with_keyboard'),
        mo('controls_touch_only', main + ', Controls, nothing attached', 'Not in the list; asked by M17: Controls with touch only, '
           'the four touch stick rows and nothing else', only=TOUCH_SHAPES, group='controls', inputs=['touch']),
        mo('group_gameplay', main + ', Gameplay', 'Gameplay: Pause on focus loss, Quick chests (off), Card input delay', group='gameplay'),
        mo('group_save', main + ', Save', 'Save on Save A, opened from Title or Main: status, version, the scope notice; Export, Import, '
           'Delete and Credits all work', ref=REF % 'm1_c take 2', group='save'),
        mo('save_from_pause', 'Pause, SETTINGS, Save', 'Opened from Pause, over the frozen run under black 75%: Import and Delete dimmed with one reason '
           'line under the second (M19, M21); Export and Credits work', ref=REF % 'm8_c take 2', group='save', opener='pause'),
        mo('save_no_run', main + ', Save, after Abandon', 'Save A after Abandon: the line No saved run.', group='save', saved_run=False),
        mo('save_export_done', main + ', Save, Export save code', 'After Export: Save code copied. shows in the tooltip over Export save code '
           '(P2C-82 (a)); no room is kept for it', group='save', export_done=True),
        mo('save_from_pause_reason', 'Pause, SETTINGS, Save, a tap on Import save code', 'Not in the list; asked by P2C-82 (b): on the sideways '
           'phone the reason of the dead buttons is not drawn as a line. A tap on Import save code shows it in the tooltip over '
           'it, where it lies on the status lines, words only (the lead\'s mail of 7:53 PM MT, Dec 1)',
           only=['sideways_phone'], group='save', opener='pause', reason_tip='import'),
        mo('save_from_pause_reason_delete', 'Pause, SETTINGS, Save, a tap on Delete save', 'Not in the list; asked by the lead\'s '
           'mail of 7:55 PM MT, Dec 1: on the sideways phone a tip over Delete save would lie on Export save code, so its reason '
           'stands on a row of its own over the second pair, over Delete save, and leaves when the tip would leave',
           only=['sideways_phone'], group='save', opener='pause', reason_tip='delete', scroll='delete'),
        mo('save_browser_scope', main + ', Save, the browser build', 'Save status reads Saved in this browser', group='save', storage='browser'),
        mo('save_read_only', 'A second tab, Main, the gear, Save', 'Not in the list; asked by M33: the read-only second tab. The banner '
           'under the head; Save status reads the other-tab notice; Export, Import and Delete dimmed', group='save', read_only=True,
           banner='other_tab'),
        mo('save_cannot_save', main + ', Save, storage failing', 'Not in the list; exact rules H7: storage fails. The banner with Retry save '
           'and Export code; Save status reads Progress cannot be saved', group='save', banner='cannot_save'),
        mo('toggle_off', main + ', Gameplay', 'A toggle off beside a toggle on: Quick chests off, Pause on focus loss on (the defaults)',
           group='gameplay'),
        mo('slider_part_full', main + ', Sound', 'A slider part full with its number at the row end: Music volume 80%', group='sound'),
        mo('slider_forced_zero', main + ', Display, Reduce motion On', 'Reduce motion on: Screen shake is held at 0, dimmed, and reads '
           '0 (Reduce Motion); Flashing shows Reduced. Scrolled so that both rows show where the window at rest holds neither '
           '(the sideways phone)', group='display', values={'reduce_motion': 'on'}, scroll='flashing'),
        mo('stepper_choice', main + ', Display', 'Steppers at a first value (Flashing On, Damage numbers Off), a middle one and a last one '
           '(Frame cap No limit)', group='display', values={'damage_numbers': 'off', 'frame_cap': 'unlimited'}, scroll='end'),
        mo('text_size_125', main + ', Display, Text size 125%', 'Text size 125%: laid at that size, scrolled so the Text size row shows',
           own=1.25, group='display', values={'text_size_pct': 'text_125'}, scroll='text_size_pct'),
        mo('text_size_150', main + ', Display, Text size 150%', 'Text size 150%: laid at that size, scrolled so the Text size row shows (M20; '
           'the Display group from the top at 150% is group_display at --text-scale 1.5)',
           own=1.5, group='display', values={'text_size_pct': 'text_150'}, scroll='text_size_pct'),
        mo('focus_group_tab', 'Controller: Main, Settings, RB', 'Not in the list; the first half of focus_rail_and_row: the ring on the '
           'group tab, the controller legend at the foot', group='display', device='pad', focus=('tab', 1)),
        mo('focus_rail_and_row', 'Controller: Display, D-pad down to Screen shake', 'The ring on a row; LB and RB in the legend switch groups',
           group='display', device='pad', focus=('row', 'screen_shake_pct')),
        mo('scrolled_list', main + ', Display, scrolled to the end', 'Display scrolled to Frame cap, with the scroll bar', only=TOUCH_SHAPES,
           group='display', scroll='end'),
        # The form with packs (P2C-184 (b), (g)): only in a build made with the build setting `packs` on. The three
        # moments are named packs_* so that none is taken for a moment of the game without packs.
        mo('packs_save', main + ', Save, a build with packs', 'A build with packs: Save on Save A with the button Restore purchases '
           'after Delete save and before Credits (P2C-184 (g))', group='save', packs=True),
        mo('packs_restore_running', main + ', Save, a build with packs, a press on Restore purchases', 'A build with packs: while '
           'the restore runs the button is dimmed and takes no second press (P2C-184, the lead\'s mail of 5:01 PM MT, Dec 1)',
           group='save', packs=True, restore='running', scroll='restore'),
        mo('packs_restore_answer', main + ', Save, a build with packs, the restore has answered', 'A build with packs: the '
           'restore\'s answer on a row of its own directly over Restore purchases, the rows under it moved down (the lead\'s '
           'mail of 7:53 PM MT, Dec 1: an answer never covers a control), here the longest of the three, Could not restore. '
           'Try again. (the others: Purchases restored. and Nothing to restore.)', group='save', packs=True, restore='failed', scroll='restore'),
        mo('packs_from_pause', 'Pause, SETTINGS, Save, a build with packs', 'A build with packs, opened from Pause: Import, Delete '
           'and Restore purchases dimmed, with the one reason line under the last of them, Restore purchases (P2C-189 (b)); on '
           'the sideways phone no line', group='save', opener='pause', packs=True),
        mo('packs_from_pause_reason', 'Pause, SETTINGS, Save, a build with packs, a tap on Restore purchases', 'A build with '
           'packs, opened from Pause on the sideways phone: a tap on the dimmed Restore purchases shows the reason on a row of '
           'its own over the pair, over the button tapped (the lead\'s mail of 7:55 PM MT, Dec 1; P2C-189 (b), P2C-82 (b))',
           only=['sideways_phone'], group='save', opener='pause', packs=True, reason_tip='restore', scroll='restore'),
    ]


# ------------------------------------------------------------------ words of a value
def shown_number(text_, what):
    """A number with no key by nature. Where the text file holds the same words under a key (100% is a Text size
    choice) the library asks for that key, so it is used."""
    try:
        return F(text_, what)
    except LayoutError:
        return K(strings.find(text_)[0])


def choice_words(name, v):
    if name == 'card_input_delay_s' and v != 'delay_0': return K('menu.settings.choice.delay_s', s=v)
    return K('menu.settings.choice.' + v)


# ------------------------------------------------------------------ private parts (built from dk.box, dk.el, dk.widgets)
def even(v):
    """Up to the next even point. A row that starts and ends on even points, and the control centred in it, lie on
    whole pixels on every shape (a half point is a pixel and a half on the phones, and the tool then draws a row
    a pixel short)."""
    return 2 * math.ceil(v / 2 - 1e-6)


def panel_box(S, over):
    """The panel's box (settings 1): the library's tall panel (w.tall_panel_box). Kept by name for the modules that
    read it from here. over: what the seal takes above the panel's top edge."""
    return w.tall_panel_box(S, over)


def status_lines(S, st):
    """The Save status block's words (GAME-PLAN-settings.md line 65; RULINGS-6 M19; exact rules H6, H7, I7; P2-4)."""
    if st.get('read_only'): value = K('menu.save.other_tab')
    elif S.banner == 'cannot_save': value = K('menu.save.cannot_save')
    elif st.get('storage') == 'browser': value = K('menu.settings.save_browser')
    else: value = K('menu.settings.save_ok')
    under = [w.L(K('menu.settings.save_version', version=SAVE_VERSION), 'small', tone='bold'),
             w.L(K('menu.settings.save_scope'), 'small', tone='bold', lines=2)]
    if not st.get('saved_run', True): under.append(w.L(K('menu.settings.no_saved_run'), 'body', tone='bold'))
    return [(K('menu.settings.save_status'), value)], under


def status_plan(S, width, st):
    """Save status: the library's fact row (P2-4) in its form with a label cell, an upright gold line and the value
    (painted so on UI69-3_m1_c and UI69-2_m8), the value in cream as painted. Under the plate, at the list's width
    as a help line stands: the save's version, the scope notice, and `No saved run.` where there is none. Where the
    version and the notice hold on one line side by side (the wide shapes) they share it."""
    fact, under = status_lines(S, st)
    top = w.fact_rows_h(S, width, fact, form='cells', gold=False)
    pair = len(under) >= 2 and under[0].width(S) + S.pad + under[1].width(S) <= width
    rows = []                       # (line or pair of lines, height, gap over it)
    if pair: rows.append(((under[0], under[1]), max(under[0].h(S, width), under[1].h(S, width)), S.pad_s / 2)); rest = under[2:]
    else: rest = under
    for ln in rest: rows.append((ln, ln.h(S, width), S.pad_s / 2 if (ln.role == 'body' or len(rows) == 0) else 0))
    return dict(fact=fact, top=top, rows=rows, h=top + sum(hh + g for _, hh, g in rows))


def status_plate(S, box, st):
    p = status_plan(S, box.w, st)
    kids = [w.fact_rows(S, box.top(p['top']), p['fact'], form='cells', gold=False, name='Save status')]
    y = box.y + p['top']
    for i, (ln, hh, g) in enumerate(p['rows']):
        y += g; b = Box(box.x, y, box.w, hh)
        if isinstance(ln, tuple):
            kids.append(ln[0].make(S, b.left(ln[0].width(S)), name='Save status version'))
            kids.append(ln[1].make(S, b.right(ln[1].width(S)), align='right', name='Save status scope'))
        else: kids.append(ln.make(S, b, name=f'Save status line {i + 1}'))
        y += hh
    return w.group(box, kids, 'Save status block')


def slider_plan(S, width, r):
    """The upright phone's slider row (settings 8): the label and the number on the first line, the slider under them
    at the row's width, S.slider_touch_h high."""
    iw = width - 2 * w.row_side(S)
    num = w.L(r['shown'], 'value'); nw = max(num.width(S), w.L(K('menu.settings.choice.text_100'), 'value').width(S))
    lab = w.L(r['label'], 'label', lines=2); lw = iw - nw - S.pad
    # the number beside the label while the label then holds on its lines; else the number on a line of its own under
    # the label, at the right (a larger Text size: `0 (Reduce Motion)` beside `Screen shake`)
    beside = lw > 0 and lab.word_fits(S, lw) and lines_of(S, lab.w, 'label', lw) <= lab.cap(S)
    if not beside: lw = iw; nw = min(nw, iw)
    top = max(lab.h(S, lw), num.h(S, nw)) if beside else lab.h(S, lw) + num.h(S, nw)
    return dict(lab=lab, num=num, nw=nw, lw=lw, top=top, beside=beside, h=w.row_in(S) + top + S.pad_s / 2 + S.slider_touch_h + w.row_in(S))


def slider_stack(S, box, r, p):
    inner = box.inset(w.row_side(S), w.row_in(S)); name = r['label'].text
    row = inner.top(p['top'])
    lb = row.left(p['lw']) if p['beside'] else row.top(p['lab'].h(S, p['lw']))
    nb = row.right(p['nw']) if p['beside'] else row.bottom(p['num'].h(S, p['nw'])).right(p['nw'])
    kids = [p['lab'].make(S, lb, name=f'{name} label'),
            p['num'].make(S, nb, align='right', name=f'{name} value'),
            el(Box(inner.x, round(inner.y1 - S.slider_touch_h), inner.w, S.slider_touch_h), f'{name} slider', role='slider',
               value=max(0.0, min(1.0, float(r['value']))), state=r.get('state'))]
    return el(box, f'row {name}', role='read', part='plate.row', state=r.get('state'), focus=bool(r.get('focus')), children=kids)


def note_line(S, words_, role, lines):
    """A line that stands under its row, outside the plate, at the list's width (settings 5, P2-10): `small` Bold."""
    return w.L(words_, role, tone='bold', lines=lines)


def foot_legend(S, room):
    """The caps legend of M25: at the foot of the panel's room at the left, when keys or a controller were used last.
    Returns (elements, the room above). The keys are the fixed bindings of GAME-PLAN-settings.md lines 228 and 239."""
    lg = chrome.legend(S, [({'keys': 'Q', 'pad': ('LB', 'cap.bumper')}, K('menu.remap.previous_tab')),
                           ({'keys': 'E', 'pad': ('RB', 'cap.bumper')}, K('menu.remap.next_tab')),
                           ({'keys': 'Esc', 'pad': ('B', 'cap.round')}, K('menu.common.back'))], room)
    return lg, lg.rest


# P2C-184 (g): the restore's answer, one of three
ANSWER = {'restored': 'menu.packs.restored', 'none': 'menu.packs.restore_none', 'failed': 'menu.packs.restore_failed'}


# ------------------------------------------------------------------ the rows of a group
def attached(S, st):
    """What is attached while the game runs (M17), not the device's shape."""
    inp = st.get('inputs')
    if inp == 'with_keyboard': inp = ['touch', 'keyboard'] if S.is_touch else ['pointer', 'keyboard', 'controller']
    if not inp: inp = ['touch'] if S.is_touch else ['pointer', 'keyboard']
    inp = [i for i in inp if i != 'touch' or S.is_touch]            # the computer has no touch (LR-K4 (1))
    if S.device == 'pad' and 'controller' not in inp: inp.append('controller')
    return inp or ['pointer', 'keyboard']


def group_rows(S, st):
    """The rows of the selected group, top to bottom: dicts with kind, name and what the kind needs."""
    g = st.get('group', 'sound'); val = dict(DEFAULTS, **(st.get('values') or {})); focus = st.get('focus')
    ring = lambda name: bool(focus and focus[0] == 'row' and focus[1] == name and S.shows_focus)
    out = []
    if g == 'save':
        from_pause = st.get('opener') == 'pause'; ro = bool(st.get('read_only'))
        out.append(dict(kind='status', name='save_status'))
        # group='save' (the library's eleventh stamp): the four are one group in "one size in a group" however far
        # apart; from Pause the reason line stands between Delete save and Credits (P2C-107 (a))
        opens = lambda name, **kw: dict(dict(kind='button', name=name, label=K('menu.settings.' + name), focus=ring(name), group='save'), **kw)
        off = 'disabled' if (from_pause or ro) else None
        out.append(opens('export', state='disabled' if ro else None))
        # P2C-82 (a): `Save code copied.` keeps no room of its own; it shows in the library's tooltip over Export
        # (build(), part 7), so the four buttons stand at one pitch.
        out.append(opens('import', state=off))
        packs = bool(st.get('packs')); two = S.name == 'sideways_phone'
        # The lead's rule of Dec 1, 7:53 and 7:55 PM MT: a tip never lies on a control other than the one it speaks of.
        # On the sideways phone the buttons stand two by two, and over the second pair stands the first, so the reason
        # of a dead button of the second pair (Delete save; with packs Restore purchases too) is no tip: it stands on
        # a row of its own over that pair, over the button that was tapped or holds the focus, and leaves when the
        # tip would leave. Import save code, in the first pair, keeps its tip: it lies on the status lines, words only.
        dead = st.get('reason_tip') or (focus[1] if (focus and focus[0] == 'row') else None)
        over = lambda name, col, key: dict(kind='line', name=name, role='small', lines=2, words=K(key), shown=True, over=True, col=col if two else None)
        if from_pause and not ro and two and dead in ('delete', 'restore') and (packs or dead == 'delete'):
            out.append(over('not_in_run_over', 0 if dead == 'delete' else 1, 'menu.settings.not_in_run'))
        # The same rule, 7:53 PM MT: the restore's answer is no tip. It stands on a row of its own directly over
        # Restore purchases at every Text size, the rows under it move down, and it leaves when the Packs page's
        # answer would leave. On the sideways phone the row stands over the pair, its words over Restore purchases.
        answer = packs and not ro and st.get('restore') in ANSWER
        if answer and two: out.append(over('restore_answer', 1, ANSWER[st['restore']]))
        out.append(opens('delete', state=off))
        # M19, settings 6 (b), P2C-82 (b): one reason for the dimmed buttons, once, under the last of them, on the
        # upright phone, the iPad and the computer. On the sideways phone it is not drawn: a tap on a dead button, or
        # the focus on it, shows it (Import: in the tooltip, build(), part 7; P2-42; the second pair: on a row over it).
        reason = lambda under: dict(kind='line', name='not_in_run', role='small', lines=2, under=under, words=K('menu.settings.not_in_run'), shown=True)
        if from_pause and not ro and S.name != 'sideways_phone' and not packs: out.append(reason('delete'))
        # P2C-184 (b), (g), P2C-189 (b): with the build setting `packs` on, Restore purchases. It acts, so it stands
        # last of the buttons that act and before Credits, which opens a page. While it runs it is dimmed and takes no
        # press. Opened from Pause it is dimmed with Import and Delete, and the one reason line stands under the last
        # of the dimmed, which is then this one (P2C-189 (b): a run in flight keeps what it began with). In the
        # read-only second tab it is dimmed with the other three that act.
        if packs:
            if answer and not two: out.append(over('restore_answer', None, ANSWER[st['restore']]))
            out.append(opens('restore', state='disabled' if (off or st.get('restore') == 'running') else None))
            if from_pause and not ro and S.name != 'sideways_phone': out.append(reason('restore'))
        out.append(opens('credits'))
        return out
    have = attached(S, st)
    reduced = val['reduce_motion'] == 'on'
    for row in SETTINGS[g]:
        name, kind = row[0], row[1]
        if len(row) > 3 and row[3] not in have: continue
        label = K(f'menu.settings.{name}.label'); d = dict(kind=kind, name=name, label=label, focus=ring(name), state=None)
        if kind == 'open': d.update(kind='button')                      # Remap keys: a `second` iron button, last in Controls (settings 9, M23)
        if kind == 'toggle':
            d.update(on=bool(val[name]), help=K(HELP[name]) if name in HELP else None)
            if name == 'mouse_steer_hold_required' and val['mouse_control_mode'] != 'steer':      # M22: shown, dimmed, with its reason
                d.update(state='disabled', reason=K('menu.settings.needs_steer'))
        elif kind == 'pct':
            lo, hi = row[2]; v = val[name]
            if name == 'screen_shake_pct' and reduced:           # GAME-PLAN-settings.md line 93: forced to 0 and says why
                d.update(kind='slider', value=0, shown=K('menu.settings.shake_reduced'), state='disabled')
            else:
                d.update(kind='slider', value=(v - lo) / (hi - lo), shown=shown_number(f'{v}%', label.text))
        elif kind == 'range':
            lo, hi, places = row[2]; v = val[name]
            d.update(kind='slider', value=(v - lo) / (hi - lo), shown=shown_number(f'{v:.{places}f}', label.text))
        elif kind == 'choice':
            v = val[name]
            if name == 'flashing' and reduced and v == 'on': v = 'reduced'       # line 94: Reduce Motion shows Flashing as Reduced
            d.update(kind='stepper', shown=choice_words(name, v), values=[choice_words(name, c) for c in row[2]],
                     at_start=row[2].index(v) == 0, at_end=row[2].index(v) == len(row[2]) - 1)
        out.append(d)
        # the help line and the reason stand under their row, outside the plate, at the list's width (settings 5)
        if d.get('help') is not None:
            out.append(dict(kind='line', name=name + '_help', role='small', lines=3, under=name, words=d.pop('help'), shown=True))
        if d.get('reason') is not None:
            out.append(dict(kind='line', name=name + '_reason', role='small', lines=2, under=name, words=d.pop('reason'), shown=True))
    # the steppers of one group are equally wide: each is given every value listed by any of them, so their plates and
    # their arrows stand in one column down the page
    listed = [v for d in out if d['kind'] == 'stepper' for v in d['values']]
    for d in out:
        if d['kind'] == 'stepper': d['values'] = listed
    return out


def lay_rows(S, rows, wd, st, lined=False):
    """The group's rows as a flow in a width: a list of (name, box in the list's own space, make(box) -> elements),
    and the flow's height. lined: the rows are lines in the library's well (settings 5): no plate of their own, no
    gap between them (each keeps the least gap of two tapped rows inside its own room: the library's), a thin gold
    line under each but the last; a help line stands between its row and that line.
    The status plate and the buttons stand in the well as they stand in a list."""
    stack = S.name == 'upright_phone'           # the upright phone's slider row: label and number over the slider
    two = S.name == 'sideways_phone'            # the sideways phone's buttons stand two by two (settings 6)
    def own_h(r):
        k = r['kind']
        if k == 'status': return status_plan(S, wd, st)['h']
        if k == 'button': return S.second_h
        if k == 'rule': return 1
        if k == 'line': return note_line(S, r['words'], r['role'], r['lines']).h(S, r.get('w', wd))
        if k == 'slider' and stack: return slider_plan(S, wd, r)['h']
        return w.setting_row_h(S, r['label'], wd, k, shown=r.get('shown'), values=r.get('values'), **({'lined': True} if lined else {}))
    def make(r, b):
        k = r['kind']; kw = dict(state=r.get('state'), focus=r.get('focus'))
        if k == 'status': return status_plate(S, b, st)
        if k == 'button': return w.button(S, b, r['label'], 'second', state=r.get('state'), focus=bool(r.get('focus')), group=r.get('group'))
        if k == 'line':
            if not r['shown']: return None
            return note_line(S, r['words'], r['role'], r['lines']).make(S, b, align='center' if r.get('centre') else 'left', name=f'line {r["name"]}')
        if k == 'rule': return w.rule(S, b, name=f'line under {r["name"]}')
        if lined: kw['lined'] = r['lined']
        if k == 'toggle': return w.toggle_row(S, b, r['label'], r['on'], **kw)
        if k == 'slider' and stack: return slider_stack(S, b, r, slider_plan(S, wd, r))
        if k == 'slider': return w.slider_row(S, b, r['label'], r['value'], r['shown'], **kw)
        return w.stepper_row(S, b, r['label'], r['shown'], values=r['values'], at_start=r['at_start'], at_end=r['at_end'], **kw)
    # one height for the rows of a list (the painted rows are one height); on the upright phone the slider rows, with
    # their slider under the words, share a height of their own (settings 8)
    # In the well each line is as high as the library cuts it (a switch 60, a stepper or a slider 56 on the phones):
    # the lines have no plates to compare, and the sideways Gameplay group then holds whole in its well.
    # PROPOSAL: at Text size 125% and 150% each row is as high as its own words need (a label on three lines beside a
    # label on one), so a list of eleven rows is not eleven times its tallest row.
    high = {}; cls = lambda k: 'slider' if (k == 'slider' and stack) else 'row'
    for r in rows:
        if S.text_scale <= 1 and not lined and r['kind'] in ('toggle', 'slider', 'stepper'):
            high[cls(r['kind'])] = max(high.get(cls(r['kind']), 0), even(own_h(r)))
    side = w.row_side(S) if not stack else 0   # in the well a button stands inside its row's sides (the wide shapes)
    out = []; y = 0; i = 0
    def put(r, b):
        out.append((r['name'], b, (lambda bb, r=r: make(r, bb)), r['kind']))
    SET = ('toggle', 'slider', 'stepper'); prev = None       # prev: the kind of the row laid last
    while i < len(rows):
        r = rows[i]; k = r['kind']; nxt = rows[i + 1]['kind'] if i + 1 < len(rows) else None
        if k == 'line' and r.get('over'):
            # a line that belongs to the button under it: the list's gap over it, the small gap under it; on the
            # sideways phone its words stand over the one button of the pair it speaks of, in that button's column
            y += S.gap; bw = (wd - 2 * side - S.gap) / 2
            b = Box(side + r['col'] * (bw + S.gap), y, bw, 0) if r.get('col') is not None else Box(side, y, wd - 2 * side, 0)
            r = dict(r, w=b.w, centre=True); h = even(own_h(r)); put(r, Box(b.x, y, b.w, h)); y += h
            prev = 'over'; i += 1; continue
        if k == 'line':
            y += S.pad_s / 2
            if r['name'] == 'not_in_run': r = dict(r, centre=True)      # the one reason line, under the last dimmed button
            inset = side if (lined and prev in SET) else 0     # in the well a help line stands inside its row's sides
            r = dict(r, w=wd - 2 * inset)
            h = even(own_h(r)); put(r, Box(inset, y, wd - 2 * inset, h))
            y += h
            if lined and prev in SET and nxt is not None:      # the thin line under a row with a help line, under the help
                y += S.pad_s / 2; put(dict(kind='rule', name=r['name']), Box(side, y, wd - 2 * side, 1)); y += 1; prev = 'rule'
            else: prev = 'line'
            i += 1; continue
        joined = lined and k in SET and prev in SET + ('rule',)
        # PROPOSAL (proposed at the foot): on the sideways phone the air between the Save status block and the first
        # pair of buttons is `S.pad_s / 2`, not `S.gap`, so the Save group holds whole in its window at 100% (P2C-82 (a)).
        if out and not joined: y += S.pad_s / 2 if ((two and k == 'button' and prev == 'status') or prev == 'over') else S.gap
        if k == 'button':
            if two and st.get('group') == 'save':
                # two by two: Export and Import, then Delete and Credits; the line under Export between the pairs.
                # With packs: Export and Import, Delete and Restore purchases, then Credits alone at the left.
                grp = [x for x in rows[i:] if x['kind'] == 'button'][:2]
                bw = (wd - 2 * side - S.gap) / 2
                for j, x in enumerate(grp): put(x, Box(side + j * (bw + S.gap), y, bw, S.second_h))
                y += S.second_h
                rest = [x for x in rows[i:] if x not in grp]
                # the lines that stood between the pair's two buttons follow the pair
                rows = rows[:i] + grp + rest; i += len(grp); prev = k; continue
            put(r, Box(side, y, wd - 2 * side, S.second_h)); y += S.second_h; i += 1; prev = k; continue
        if lined and k in SET: r = dict(r, lined=True if nxt in SET else 'last')
        h = high.get(cls(k)) or even(own_h(r))
        put(r, Box(0, y, wd, h)); y += h; i += 1; prev = k
    return out, y


def rest_fill(S, placed, pane_h, reach, lined=False, hide=False):
    """P2C-147 (j) as P2C-161 (d) completes it: the list at rest. `placed` is lay_rows()'s list in the content's own
    space, `pane_h` the window's height, `reach` the ring's room kept over the first row. -> (placed, the content's
    height, the window's height).
    Nothing changes where the list holds, or where the thing cut by the window's foot is a plate (a row, a button)
    and shows a third of its height or more. A line of words that is no row is never left cut (P2C-186 (b)). Else whole rows fill the window (P2C-161 (d) (2)): the setting rows over the cut grow, their height first,
    then the gaps between whole things up to twice the gap, and the cut thing leaves the window; the scroll bar alone
    says there is more. The window's foot moves up only by what is left after that.
    (d) (1), rows lowered by 6% or less, is not open here: a setting row is cut at the least its words and its tapped
    control ask (`w.setting_row_h`), and the library stops a row laid lower; a button's height is its kind's and the
    status row's is its words'. Every setting row of the list takes the growth, so the list keeps one rhythm when it
    is scrolled; where the points do not divide, the first rows take one step more (2 pt, 2 px on
    the computer: a row then keeps its control on whole points. At 1 pt on the iPad a switch stood on a half point
    and was drawn 33 pt high where 34 is asked, a MISS of the render, Dec 1, 3:49 PM MT).
    hide: the thing cut by the foot leaves the window though it shows a third or more (the label rule at a resting
    foot, stamp 24: the foot would part its label between its lines, so the rows over it share the room)."""
    TOL = 0.01; SET = ('toggle', 'slider', 'stepper')
    total = lambda pl: max(b.y + b.h for _, b, _, _ in pl)
    if not placed or total(placed) + 2 * reach <= pane_h + TOL: return placed, total(placed) if placed else 0, pane_h
    # bands: the things that share a top (a pair of buttons is one band), top to bottom; a thin line is no band
    tops = sorted({b.y for _, b, _, k in placed if k != 'rule'})
    band = {t: [i for i, (_, b, _, k) in enumerate(placed) if k != 'rule' and b.y == t] for t in tops}
    foot = lambda t: max(placed[i][1].y + placed[i][1].h for i in band[t])
    cut = [t for t in tops if t + reach < pane_h - TOL and foot(t) + reach > pane_h + TOL]
    if not cut: return placed, total(placed), pane_h
    c = tops.index(cut[0])
    # what is seen of a thing: a line in the well keeps the least gap inside its own room (half over, half under), so
    # its third is read on the row's own box, the box that is tapped and wears the plate in focus
    air = lambda i: S.gap / 2 if (lined and placed[i][3] in SET) else 0
    # P2C-186 (b): a line of words that is no row (a help line, a reason line) shows whole or not at all, so the
    # third does not save it: it leaves the window by the same growth. The 6 pt the window's edge may give from the gap
    # beside it are not open here: the window's foot is the well's inner edge (the panel's room's foot on the upright
    # phone) and no gap stands under it.
    words = any(placed[i][3] == 'line' for i in band[cut[0]])
    third = all(pane_h - (placed[i][1].y + air(i) + reach) >= (placed[i][1].h - 2 * air(i)) / 3 - TOL for i in band[cut[0]])
    if c == 0 or (third and not words and not hide): return placed, total(placed), pane_h
    spare = pane_h - (cut[0] + reach)                       # what the cut thing shows: it moves down by this
    u = 2                                                   # 2 pt, 2 px: a row's control stays on whole points
    grow = {}                                               # index in placed -> points added to its height
    rows_over = [band[t][0] for t in tops[:c] if placed[band[t][0]][3] in SET]
    if rows_over:
        units = int((spare + TOL) // u); base, more = divmod(units, len(rows_over))
        for n, i in enumerate(rows_over): grow[i] = u * (base + (1 if n < more else 0))
        for i, (_, _, _, k) in enumerate(placed):
            if k in SET and i not in grow: grow[i] = u * base
        spare -= u * units
    # the gaps between whole things over the cut, each up to twice itself; a help line keeps its place under its row,
    # and the gap over the cut thing stays (grown, it would be a bare band at the window's foot)
    wide = {}                                               # a band's top -> points added to the gap over it
    gaps = [(t, t - foot(tops[n])) for n, t in enumerate(tops[1:c]) if placed[band[t][0]][3] != 'line' and t - foot(tops[n]) > TOL]
    while spare >= u - TOL and any(wide.get(t, 0) + u <= g + TOL for t, g in gaps):
        for t, g in gaps:
            if spare >= u - TOL and wide.get(t, 0) + u <= g + TOL: wide[t] = wide.get(t, 0) + u; spare -= u
    if not grow and not wide: return placed, total(placed), pane_h - spare
    # lay again: everything keeps its order and its own gap, moved down by what grew over it
    out = []
    for i, (name, b, mk, k) in enumerate(placed):
        down = sum(v for t, v in wide.items() if t <= b.y + TOL)
        down += sum(v for j, v in grow.items() if placed[j][1].y + placed[j][1].h <= b.y + TOL)
        out.append((name, Box(b.x, b.y + down, b.w, b.h + grow.get(i, 0)), mk, k))
    return out, total(out), pane_h - max(0, spare)


def edge_clean(S, made, kinds, reach, lined=False):
    """P2C-186 (b), for a list that is scrolled: `At a window's top the cut falls in a plate's padding or between two
    rows, never through letters`, and a line of words that is no row `shows whole or not at all, at the window's foot
    and at its top`. -> clean(offset, h): True where a window `h` high (the window's own settled height), scrolled by `offset`, cuts no letters at its
    top and no such line at either edge. The plate cut by the foot is left as it falls (the lead, Dec 1, 10:02 PM MT,
    PROPOSAL of Project Planner for P2C-193: at a place brought to a row `The foot falls where it falls there: the
    third of P2C-147 (j), the head rule and the sliver test are for the first place`). A line of letters is taken in the middle of its line, from 0.52 of its type size over
    the middle to 0.58 under it and never past the line's own box. MEASURED on the pictures at 150%, Dec 1, between
    7:34 and 7:38 PM MT: the letters reach 0.49 of the type size over the middle of their line and 0.53 under it; at half the type
    size each way the feet of `p`, `g` and `y` showed as specks at a window's top. A block of two lines or more is one
    band from its first line's top to its last line's foot. A toggle, a slider or a stepper is taken at its whole box: the top's cut `falls in a plate's padding or between two rows`."""
    ink, lines = [], []                                     # (top, foot) in the content's space, the ring's room in it
    SET = ('toggle', 'slider', 'stepper')
    def walk(e, oy):
        if isinstance(e, (list, tuple)):
            for c in e: walk(c, oy)
            return
        if not isinstance(e, dict) or 'box' not in e: return
        y0 = oy + e['box'][1]
        if 'style' in e and e.get('size'):
            fs = e['size'] * (S.text_scale if e.get('scales') else 1)
            n = max(1, min(e.get('lines') or 1, int(e['box'][3] / fs + 0.01))); lh = e['box'][3] / n    # `lines` is the most it may take
            # seen at 150%: the foot of a `p` or a `y` hangs under the type size. A block of two lines or more is one
            # band, so no top falls between two lines of one label (seen by the Saves writer under `controller_lost_menu`)
            ink.append((max(y0, y0 + lh / 2 - 0.52 * fs), min(y0 + lh * n, y0 + lh * (n - .5) + 0.58 * fs)))
        if e.get('role') in SET: ink.append((y0, y0 + e['box'][3]))     # a control is cut by no top (seen at 150%: a stepper's foot rim alone at a window's top)
        for c in e.get('children', []): walk(c, y0)
    row_top = None                                          # the top of the letters of the row laid last, while a line may follow it
    for (name, b, e), k in zip(made, kinds):
        if k == 'line':                                     # the words' own box: it may stand lower than the room laid for it
            for d in (e if isinstance(e, (list, tuple)) else [e]):
                if isinstance(d, dict) and 'box' in d:
                    lines.append((reach + d['box'][1], reach + d['box'][1] + d['box'][3]))
                    # P2C-193 (ac): `A heading and the note under it are one part: no rest stop of a list lets the
                    # window's top fall between them`. A row and the line that stands under it (its help, its reason)
                    # are one band from the row's letters to the line's foot (seen on round 3's pictures, upright
                    # phone at 150%, the list's end: the help of `Guide arrows` at the window's top with no name).
                    if row_top is not None: ink.append((row_top, reach + d['box'][1] + d['box'][3]))
            row_top = None
        elif k != 'rule':
            n0 = len(ink); walk(e, reach)
            row_top = min((a for a, _ in ink[n0:]), default=None) if k in SET else None
            if k in SET and len(ink) - n0 > 1:              # a row is one band from its label's top to its control's foot: no top
                band = (min(a for a, _ in ink[n0:]), max(z for _, z in ink[n0:]))   # falls between a label and the control under it
                del ink[n0:]; ink.append(band)              # (seen on the upright phone at 125%: a stepper at the top, its label hidden)
    inside = lambda y, bands: any(a + 0.01 < y < z - 0.01 for a, z in bands)
    return lambda o, h: not inside(o, ink) and not inside(o, lines) and not inside(o + h, lines)


# ------------------------------------------------------------------ the screen
def build(S, m):
    st = m['state']; g = st.get('group', 'sound')
    device = st.get('device') if (st.get('device') != 'touch' or S.is_touch) else None
    if st.get('banner') or device: S = S.using(banner=st.get('banner'), device=device)
    focus = st.get('focus', ('tab', GROUPS.index(g))) if S.shows_focus else None        # focus starts on the group's tab (settings line 245)
    title = K('menu.settings.title'); small = S.name == 'sideways_phone'                # N5: every panel on the sideways phone takes the small head

    scr = Screen(S, f'{TITLE}, {m["id"]}', ID)
    # 1. The ground (settings 1 (c), settings 10). From Pause: the frozen run under black 75%, Pause not drawn. From a
    #    menu: the kept menu landscape under black 60%. STAND-IN, ART OWED: the landscape is not in the art library, so the
    #    library's marked placeholder stands at the whole picture with no words (the panel covers the design box). It
    #    names no kit part because none exists: it is a backdrop (KIT-REDRAW-ORDER.md, "Art owed, not kit", Backdrops).
    #    From Pause the whole HUD lies under the dim, its readouts too (P2C-62 (e), ruled 4:14 AM on my PROPOSAL and
    #    the Ending writer's): Settings is a page-tall panel, and it cuts the level row on every shape
    #    (MEASURED on the render of 3:41 AM: 8 contrast misses, all on cut HUD readouts), and `settings 10` measured
    #    "one darkened, sharp field round the panel" on UI69-1_m8. On the sideways phone, where the panel takes the
    #    design box whole, nothing of the HUD is drawn, as under Pause there (P2C-52 (b)).
    if st.get('opener') == 'pause':
        hs = {'fixture': 'A', 'paused': True}
        if S.name == 'sideways_phone': hs['run_panel'] = 'level_up'
        scr.add(chrome.hud(S, hs), w.dim(S, 'play'))
    else:
        scr.add(w.placeholder(S, S.screen, f'ART OWED: the kept menu landscape, {LAND_PX[S.name]} px', words=False), w.dim(S, 'menu'))

    # 2. The panel and its head (settings 1 to 3, S9, N5, P2-9): the library's tall panel, its head with Back inside
    #    it at the left on the word's line; the word is centred on the panel in the room between Back's box and its like.
    hkw = dict(small=small, rule=not small)
    over = w.head_h(S, w.panel_head_w(S, S.box.w, back=True), title, form='panel', **hkw).over
    P = scr.add(w.panel(S, panel_box(S, over), head=title, back=True, name='Settings panel', **hkw))
    for c in P.get('children', []):       # P2C-170 (b) (2): a small piece marked `bleed` in a layout of blocks goes with
        if c.get('bleed') and not c.get('note'):                                    # its block, and the file says so
            c['note'] = ('bleed: the head\'s crest laps the panel\'s top edge (13a point 18) and goes with its block, the panel '
                         '(P2C-170 (b) (2)); it lies inside the design box, and Settings is one block with no pin')
    room = P.inner

    # 3. The caps legend at the foot of the panel's room, at the left, when keys or a controller were used last (M25).
    legend, room = foot_legend(S, room) if st.get('legend', True) else ([], room)
    scr.add(legend)

    # 4. A standing banner (rule BN, settings 7, S3): at the top inside the panel, under the head; the library's.
    bn = scr.add(chrome.banner(S, within=room)); room = bn.rest

    # 5. The six groups, every one in view (M16, LR-K7, correction 13, P2-23): two rows of three on the upright phone,
    #    one row of six on the sideways phone, a rail from the rail's top on the iPad and the computer, as wide as its
    #    widest word asks.
    sel = GROUPS.index(g); tab_focus = focus[1] if focus and focus[0] == 'tab' else None
    if S.is_phone:
        rows_ = 2 if S.name == 'upright_phone' else None
        # a stepper's arrows are tapped a little past its drawn height; a row scrolled to the window's top edge may bring
        # that rim to the edge, so the window stands that much further under the tabs and the two never come within S.gap
        # (not in the well: its rim and each line's own air already keep the rows clear of the tabs)
        rim = (w.tap_h(S, w.stepper_h(S)) - w.stepper_h(S)) / 2 if S.name == 'upright_phone' else 0
        tabs_box, pane = room.cut_top(w.tabs_h(S, TABS, room.w, rows=rows_), S.gap + rim)
        scr.add(w.tabs(S, tabs_box, TABS, selected=sel, focus=tab_focus, rows=rows_))
    else:
        rail_w = max(S.tab_min_w, math.ceil(max(width_of(S, K(t), 'tab') for t in TABS)) + 2 * S.tab_pad)
        while w.tab_plan(S, rail_w, TABS, 'rail').step != 'a' and rail_w < room.w / 2: rail_w += S.pad_s
        rail, pane = room.across([rail_w, None], S.pad)
        scr.add(w.tabs(S, rail.top(w.tabs_h(S, TABS, rail.w, 'rail')), TABS, selected=sel, layout='rail', focus=tab_focus))

    # 6. The group's rows in a list that scrolls (settings 5, P2-55). Upright phone: a plate per row, as painted. The
    #    sideways phone, the iPad and the computer: the rows are lines in the library's well, a thin gold line between
    #    them, the scroll bar inside the well; the row in focus still wears its plate.
    #    A ring's room is kept round the rows only where rings are drawn (keys or a controller used last).
    ring = bool(S.shows_focus); lined = S.name != 'upright_phone'
    if lined:
        well = scr.add(w.lined_well(S, pane, name=f'{g} well')); pane = well.inner
    wd = w.Scroll(S, pane, ring=ring).content.w
    placed, y = lay_rows(S, group_rows(S, dict(st, focus=focus)), wd, st, lined)
    r2 = 2 * w.ring_reach(S) if ring else 0
    # The window's foot and the list at rest, in the order ruled Dec 1, 10:57 PM MT (PROPOSAL of Project Planner for
    # P2C-193; dk/README.md, stamp 23): the sliver first, then the third. (1) The window fixes its own foot: of a line
    # of words it shows none or at least half of the letters' height (`w.Scroll.settle()`; no foot is cured by hand
    # here). (2) In the room that remains rest_fill() keeps P2C-147 (j) and P2C-161 (d): the thing cut by the foot
    # shows a third of its height or more, or whole rows fill the window. (3) The window is asked once more; if its
    # foot rises again rest_fill() counts once more in the lower room. (4) Where both still do not hold the sliver
    # rule governs and the layout says so. The well keeps its box (one height for every group, settings 1).
    # The label rule at the resting foot (stamp 24, B; the lead, Dec 2, 5:00 AM MT, PROPOSAL of Project Planner for
    # P2C-194): where the window's own foot would rise by it, the rows over the cut row share the room instead
    # (`where the label's rise leaves the same whole rows in view, the rows share the room and nothing is given up`),
    # and the window that stands says `LABEL ROSE` from the trial.
    def rise_of(rows, h):
        t = w.Scroll(S, pane.top(h), ring=ring, name=f'{g} rows')
        for _, b, mk, _ in rows: t.add(mk(b))
        t.settle(); return t.rise, tuple(getattr(t, 'label_rise', (0, 0)))
    laid = placed; full = pane.h; governs = False; shared = None
    rise, lab = rise_of(laid, full)                                                     # (1)
    left = full - rise
    if lab[0]:                                                                          # the label's part of the rise: the rows take it
        got = rest_fill(S, laid, full - (rise - lab[0]), r2 / 2, lined, hide=True)
        if got[0] is not laid and not rise_of(got[0], got[2])[0]: shared = lab; placed, y, rest_h = got
    if shared is None:
        placed, y, rest_h = rest_fill(S, laid, left, r2 / 2, lined)                     # (2)
        if placed is laid and rest_h > left - 0.01: rest_h = full                       # nothing for the module to do: the library's rise is the whole of it
        else:
            again = rise_of(placed, rest_h)[0]                                          # (3)
            if again:
                placed, y, rest_h = rest_fill(S, laid, rest_h - again, r2 / 2, lined)
                governs = bool(rise_of(placed, rest_h)[0])                              # (4)
    if rest_h < pane.h: pane = pane.top(rest_h)
    made = [(name, b, mk(b)) for name, b, mk, _ in placed]
    want = st.get('scroll', 0)
    at = {name: b for name, b, e in made}
    # P2C-186 (b): the window's top never falls through letters, and a line of words that is no row is never cut, at
    # the top or at the foot: edge_clean(). The list's end is the first clean place at or under the last thing's foot
    # (`tail`: the points under the last thing when the list is scrolled to its end; the same in every state of a list).
    # The window's height is read from the window when its foot is settled, never from the room given.
    edge = edge_clean(S, made, [k for _, _, _, k in placed], r2 / 2, lined)
    lst = w.Scroll(S, pane, ring=ring, name=f'{g} rows')
    for name, b, e in made: lst.add(e)
    win = lst.settle(); clean = lambda o: edge(o, win.h)
    over_h = max(0, lst.height() - win.h)
    tail = 0
    while over_h and tail < win.h and not clean(over_h + tail): tail += 0.5
    lst.tail(tail)
    most = over_h + tail
    if focus and focus[0] == 'row' and focus[1] in at: want = focus[1]          # a focused row is always in view
    if want == 'end': o = most
    elif want in at:
        b = at[want]
        # a line that stands over the row asked for is in view with it (the restore's answer, the reason over a pair)
        ov = [bb for name, bb, _, kk in placed if kk == 'line' and name in ('restore_answer', 'not_in_run_over') and bb.y < b.y
              and not any(k2 == 'button' and bb.y + bb.h <= b2.y < b.y for _, b2, _, k2 in placed)]
        if ov: b = Box(b.x, ov[0].y, b.w, b.y + b.h - ov[0].y)
        # The rule for a place brought to a row (the lead, Dec 1, 10:02 PM MT, PROPOSAL of Project Planner for P2C-193;
        # the library's `lst.place()`): the shortest move from the list's first place to a place at which the row is
        # whole in view, its ring with it, and the window's top cuts in a plate's padding or between two rows, never
        # through letters. Since stamp 24 the foot there takes the foot's test too.
        o = lst.place(b, reach=r2 / 2)
        # This screen's own top (edge_clean()): no top through a toggle, a slider or a stepper, nor between a label and
        # the control under it. It is taken only where the library's own place() stands at it unmoved, with its top and
        # its foot passing (stamp 24, C): the foot's test is never given up for it.
        lo, hi = max(0, b.y + b.h + r2 - win.h), min(most, b.y)
        if o > 0 and lo <= hi and not clean(o):
            flags = (lst.foot_cut, lst.top_cut); base = o
            for c in sorted({round(base / st) * st + sg * n * st for st in (1, 0.5) for n in range(int(win.h / st) + 1) for sg in (1, -1)}, key=lambda c: (abs(c - base), c % 1 != 0)):
                if not (lo - 0.01 <= c <= hi + 0.01 and clean(c)): continue
                lst.offset = c
                if abs(lst.place(b, reach=r2 / 2) - c) < 0.01 and (lst.foot_cut, lst.top_cut) <= flags: o = c; break
            else:
                lst.offset = 0; o = lst.place(b, reach=r2 / 2)
    else: o = min(most, want or 0)
    # Stamp 23's window takes a place up to its room's end stop only and moves that one to the window's own end
    # stop itself (`an offset given at the old end stop is moved to the new one`), so the end is given so.
    old_end = max(0, lst.height() - lst.b.h)
    lst.offset = old_end if (o > old_end + 0.01 and abs(o - most) <= 0.01) else o
    L = lst.element(); scr.add(L)                           # the made window: its box is the settled window, its `scroll` the place drawn
    if shared and w.LABEL_ROSE not in (L.get('note') or ''):
        L['note'] = ((L['note'] + ' | ') if L.get('note') else '') + (f'{w.LABEL_ROSE} {shared[0]:g} BY {shared[1]}: read from a trial window: at the list\'s '
                     f'first place the label rule would raise this window\'s foot by {shared[0]:g} ({shared[1]} more line(s) of words out of view); the rows '
                     'over the cut row share that room instead, the cut row is out of view whole and the window keeps its height (the lead, Dec 2, 5:00 AM MT)')
    if governs:
        L['note'] = ((L['note'] + ' | ') if L.get('note') else '') + ('NOT BOTH: the sliver rule governs here: after two turns the thing cut by this '
                     'window\'s foot still shows under a third of its height (P2C-147 (j)) and no whole rows fill the window (P2C-161 (d)); '
                     'the foot shows no sliver of a line of words (the order ruled Dec 1, 10:57 PM MT)')

    # 7. The tooltips of the Save group (P2C-82 (a), (b); P2-42): the library's `tooltip`, its pointer on the button,
    #    inside the panel's room. `Save code copied.` over Export after the code is copied (a tap or three seconds put
    #    it away: the game's, not a layout's). On the sideways phone from Pause the reason over the dead button that
    #    was tapped or holds the focus.
    def tip_over(name, words):
        b = at[name]; anchor = Box(L.window.x + lst.ring + b.x, L.window.y + lst.ring + b.y - (L.get('scroll') or 0), b.w, b.h)     # read from the window as made
        scr.add(w.tooltip(S, anchor, words, within=room, name=f'tip over {name}'))
    if g == 'save' and st.get('export_done') and not st.get('read_only'): tip_over('export', K('menu.save.export_done'))
    # The restore's answer and the reason of a dead button of the second pair are rows of the list (group_rows()):
    # a tip never lies on a control other than the one it speaks of. The reason of Import save code stays a tip.
    dead = st.get('reason_tip') or (focus[1] if (focus and focus[0] == 'row') else None)
    if g == 'save' and st.get('opener') == 'pause' and not st.get('read_only') and S.name == 'sideways_phone' and dead == 'import':
        tip_over(dead, K('menu.settings.not_in_run'))

    if st.get('opener') == 'pause':
        if S.name == 'sideways_phone':
            scr.propose('Opened from Pause on the sideways phone nothing of the HUD is drawn, as under Pause there (P2C-52 (b)); '
                        'the other shapes lay the whole HUD under the dim (P2C-62 (e)). Why: the panel takes the design box '
                        'whole, so only slivers of the HUD would show at its edge, and Pause, which opened it, shows none.')
    if g == 'save' and S.name == 'sideways_phone':
        scr.propose('On the sideways phone the air between the Save status block and the first pair of buttons is half the '
                    'small padding (4 pt), not the common gap (8). Why: with the common gap the group is 182 pt in a window '
                    'of 178 at Text size 100% and the list scrolls 4 pt; the two pairs keep the common gap between them.')
    scr.propose('The key legend stands inside the panel, at the foot of its room at the left. Why: the panel of settings 1 '
                'reaches the design box\'s foot on the sideways phone and the iPad and leaves 22 px under it on the computer, so '
                'a legend at the page\'s foot would lie on the panel\'s frame; Part 2 names no place for it.')
    scr.propose('On the wide shapes a button of the list (Export, Import, Delete, Credits, Remap keys) stands inside its row\'s '
                'sides. Why: painted so on UI69-1_m8 (the buttons narrower than the lines between them); no number of its own.')
    scr.propose('Where the save\'s version and its scope notice hold on one line they share it, the version at the left. Why: '
                'on the sideways phone the Save group then needs one line less of a window about 190 pt high.')
    scr.propose('At Text size 125% and 150% each row is as high as its own words need; at 100% the rows of a list share '
                'one height. Why: at 150% on the upright phone one label on three lines would make all eleven Display rows '
                '142 pt high.')
    scr.propose('In the read-only second tab the three dimmed buttons carry no reason line of their own. Why: the banner and the '
                'Save status directly above them already say Dusk Knight is open in another tab; a third copy adds nothing.')
    scr.propose('Screen shake is dimmed while Reduce Motion holds it at 0. Why: its value says the reason (0 (Reduce Motion)) and '
                'a live-looking slider that does nothing misleads.')
    scr.propose('The legend names the group keys with the Remap view\'s action names: Previous Tab, Next Tab, and BACK. Why: they '
                'are the words the player meets when remapping; the plan gives the legend no words of its own.')
    scr.propose('The room for a focus ring round the rows is kept only when keys or a controller were used last; on touch the '
                'rows start at the top of their window. Why: no ring is drawn on touch.')
    return scr.layout()
