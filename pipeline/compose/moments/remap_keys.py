"""The build's own moments of Remap keys, laid over the planning's module (screens/remap_keys.py is not changed).

NOT APPROVED: Brandon has not seen them. Laid Dec 3, 2026 by screens_helper_2, asked by the manager's BUILD-33A
point 6 (c) through the lead and the screens agent (mails of 1:58 and 2:27 PM MT; the lead's yes of 2:42 PM MT).

The planning's module lays the view for the iPad and the computer only (its SHAPES; its head says "a touch-only
phone has no such row (M17)"). The plan shows the row by what is attached, not by the device's shape
(GAME-PLAN-settings.md l.55: "Shown while a keyboard is attached (or a controller, while the controller list of
Section 4 stays), not by the device's shape (LR394)"), so a phone with a keyboard or a controller attached
opens the view and has no layout of it. more() asks for each of the module's own moments on the two phones, in
the module's own state. The form is Settings' form on that phone (rulings/LR489.md N8: "one tall panel with a
head of the first form", S9: Back inside the head "on all four shapes"). As on the iPad, touch is the device
last used unless the moment states another: no ring and no legend on `list`.

The sideways phone: the module's own build, whose row holds there (the name beside its slots in the lined well).
With a controller the module's parts over the list (the two tabs, the read-only row `Button prompts`, the foot)
leave the list less than one row of height (MEASURED on the module's own build: 54 pt at Text size 100%, 17 pt
at 150%, a row 56). build() lays the read-only row on the tabs' line, at its right, so the list has its height
back; nothing else of the module's build is changed there.

The upright phone: upright() below, the build's own, of the library's parts and the module's own slot, caps and
words. The module's row (the name beside two slots as wide as `PageDown`) does not hold in the phone's width
(MEASURED: the name's room is 33 pt at 100% and under zero at 150%). LEAD-RULINGS.md l.392: "the room grows,
stacks or wraps, in that order (LR321 (2))": the row stacks. Settings on that phone keeps a plate per row and no
well (the library's lined_well: "The upright phone keeps a plate per row"), so each action is a row plate: its
name on the first line, each slot on a line of its own under it with its column's word at the left
(`Primary`, `Secondary`), and the column heads over the list are not drawn; where the word and the slot do not
hold one line (Text size 150%) the word stands over its slot. The controller's list has one slot and no column
word: the slot stands beside the name where every name holds, else under it at the row's right end.

BY WHAT IS ATTACHED (laid Dec 10, 2026 by screens_helper_2; the screens app builder's line of 4:06 AM MT: the view
opens on the keyboard's list, which lays no tab, so with both attached the controller's list is not reached).
GAME-PLAN-settings.md l.309: "with one of the two the view holds that one list and no tabs, with both the two
tabs". The planning's module lays the two tabs on the controller's lists only, and no controller's list without
them. more() asks, on the four shapes:
  `list_tabs`: the module's `list` with the two tabs over it, KEYBOARD the chosen one (state `both`);
  `controller_caps[_playstation|_nintendo]_alone`: the module's controller's list with no tabs, and without the
  two caps of the legend that turn a tab (state `alone`).
Each is the module's own build (on the upright phone, upright() below) with that one part more or less: the tabs
are the library's, cut from the top of the room the module's foot leaves, as the module cuts them over the
controller's list. The keyboard's legend stays the module's (Enter, Esc).
"""
PHONES = ['upright_phone', 'sideways_phone']
SHAPES = ['computer', 'ipad'] + PHONES
END = '_not_approved'
PROMPTS = 'menu.settings.gamepad_prompts.label'
TABS = ['menu.remap.tab_keyboard', 'menu.remap.tab_controller']
TURNS = ['menu.remap.previous_tab', 'menu.remap.next_tab']       # the legend's caps that turn a tab
OPENS = 'list'                                                   # the module's moment the view opens on


def more(mod):
    ours = [
        {'id': m['id'] + END, 'entry': m['entry'] + ', on a phone with a keyboard or a controller attached',
         'state': dict(m['state']), 'shapes': PHONES,
         'note': f'NOT APPROVED. PROPOSAL moment (not in the list): `{m["id"]}` on the two phones '
                 '(GAME-PLAN-settings.md l.55: the row is shown by what is attached, not by the shape). ' + m['note']}
        for m in mod.moments()
    ]
    said = 'GAME-PLAN-settings.md l.309: with one of the two the view holds that one list and no tabs, with both the two tabs'
    for m in mod.moments():
        st = m['state']
        if m['id'] == OPENS:
            ours.append({'id': f'{m["id"]}_tabs{END}', 'entry': m['entry'] + ', a keyboard and a controller attached, the Keyboard tab',
                         'state': dict(st, both=True), 'shapes': SHAPES,
                         'note': f'NOT APPROVED. PROPOSAL moment (not in the list): `{m["id"]}` with the KEYBOARD and CONTROLLER tabs '
                                 f'over the list, KEYBOARD the chosen one ({said}). ' + m['note']})
        elif st.get('pad') and not st.get('capture'):
            ours.append({'id': f'{m["id"]}_alone{END}', 'entry': m['entry'] + ', no keyboard attached',
                         'state': dict(st, alone=True), 'shapes': SHAPES,
                         'note': f'NOT APPROVED. PROPOSAL moment (not in the list): `{m["id"]}` with no tabs and no cap of the '
                                 f'legend that turns a tab ({said}). ' + m['note']})
    return ours


def build(mod, S, m):
    st = m['state']
    if st.get('both') or st.get('alone'): lay = by_attached(mod, S, m)
    elif S.name == 'upright_phone': lay = upright(mod, S, m)
    elif S.name == 'sideways_phone' and st.get('pad'): lay = sideways_pad(mod, S, m)
    else: lay = mod.build(S, m)
    return wide_caps(mod, S, lay)


# ------------------------------------------------------------------ by what is attached
def by_attached(mod, S, m):
    """The module's own build (upright() on the upright phone) of a list by what is attached: with both, the two
    tabs over the keyboard's list; with a controller alone, its list with no tabs and no cap that turns one."""
    w, K = mod.w, mod.K; st = m['state']
    tabs = [K(k) for k in TABS]
    real = dict(foot=mod.foot, legend_items=mod.legend_items, tabs_h=w.tabs_h, tabs=w.tabs)

    def foot(S_, room, items, right, **k):
        """The module's foot, and the tabs cut from the top of the room it leaves (as the module cuts them over the
        controller's list): the module adds what the foot returns."""
        out, rest = real['foot'](S_, room, items, right, **k)
        tb, rest = rest.cut_top(real['tabs_h'](S_, tabs, rest.w), S_.gap)
        return list(out) + [real['tabs'](S_, tb, tabs, 0)], rest

    def bare(S_, room, items, right, **k):
        """The module's foot; the room it leaves begins one gap higher, the gap the module's cut of the tabs takes
        under them (cut_top(tabs_h, S.gap)), so with no tabs the list begins where the tabs would."""
        out, rest = real['foot'](S_, room, items, right, **k)
        return out, mod.Box(rest.x, rest.y - S_.gap, rest.w, rest.h + S_.gap)

    def legend_items(S_, family=None):
        return [i for i in real['legend_items'](S_, family) if getattr(i[1], 'ref', None) not in TURNS]

    try:
        if st.get('alone'):
            mod.legend_items = legend_items
            if S.name != 'upright_phone':
                # the module's cut of the tabs takes nothing, and it adds no tabs
                mod.foot = bare
                w.tabs_h = lambda *a, **k: 0
                w.tabs = lambda *a, **k: None
        lay = None
        if st.get('both') and S.name == 'sideways_phone':
            try: lay = sideways_both(mod, S, m, tabs)
            except _OwnLine: lay = None
        if lay is None:
            if st.get('both') and S.name != 'upright_phone': mod.foot = foot
            lay = upright(mod, S, m) if S.name == 'upright_phone' else mod.build(S, m)
    finally:
        mod.foot, mod.legend_items, w.tabs_h, w.tabs = real['foot'], real['legend_items'], real['tabs_h'], real['tabs']
    size = f'on the {S.name} at Text size {S.text_scale * 100:g}%'
    if st.get('both'):
        note = (f'NOT APPROVED, the build\'s own: {size} the tabs `{tabs[0].text}` and `{tabs[1].text}` stand over the keyboard\'s '
                f'list, `{tabs[0].text}` the chosen one: a keyboard and a controller are both attached (GAME-PLAN-settings.md l.309).')
        if lay.pop('_heads_on_line', None):
            cols = ' and '.join(f'`{K(c).text}`' for c in mod.COLS)
            note += (f' The column heads {cols} stand on the tabs\' line at its right, over their columns, not on a line of their '
                     f'own: with a line of their own the list shows one row at Text size 125% and 150% on this shape. The tabs are '
                     f'as wide as on the controller\'s list where the heads leave that room, so a tab pressed moves no tab.')
    else:
        note = (f'NOT APPROVED, the build\'s own: {size} the controller\'s list stands with no tabs, and the legend without the caps '
                f'that turn a tab: a controller alone is attached (GAME-PLAN-settings.md l.309).')
    lay['notes'] = [note] + lay.get('notes', [])
    return lay


class _OwnLine(Exception):
    """The tabs and the column heads do not hold one line: the tabs keep a line of their own."""


def sideways_both(mod, S, m, tabs):
    """mod.build of the keyboard's list on the sideways phone, the two tabs on the column heads' line at its left:
    the line is the one the controller's list keeps for its tabs (tabs_line), so both lists begin at one height."""
    w, Box = mod.w, mod.Box
    real = dict(foot=mod.foot, head_h=mod.head_h, heads=mod.heads); kept = {}

    def at(S_): return kept.setdefault(S_.text_scale, {})        # by the Text size, as sideways_pad keeps its line

    def foot(S_, room, items, right, **k):
        out, rest = real['foot'](S_, room, items, right, **k); at(S_)['room'] = rest
        return out, rest

    def head_h(S_, cols):
        # the line as the controller's list lays it (its moments are a controller's: S.using(device='pad'))
        p = tabs_line(mod, S_.using(device='pad'), tabs, at(S_)['room'].w)
        if not p: raise _OwnLine()
        at(S_)['line'] = p
        # the module cuts S.pad_s / 2 under the heads' line; the list begins one gap under the tabs, as the controller's
        return p[2] + S_.gap - S_.pad_s / 2

    def heads(S_, box, cols, list_w):
        tw, _, h = at(S_)['line']; hh = real['head_h'](S_, cols); room = at(S_)['room']
        hs = real['heads'](S_, Box(box.x, box.y + (h - hh) / 2, box.w, hh), cols, list_w)
        tw = min(tw, min(e['box'][0] for e in hs) - S_.pad - room.x)
        if tw <= 0 or w.tabs_h(S_, tabs, tw) > h + mod.TOL: raise _OwnLine()
        th = w.tabs_h(S_, tabs, tw)
        return list(hs) + [w.tabs(S_, Box(room.x, box.y + (h - th) / 2, tw, th), tabs, 0)]

    mod.foot, mod.head_h, mod.heads = foot, head_h, heads
    try: lay = mod.build(S, m)
    finally: mod.foot, mod.head_h, mod.heads = real['foot'], real['head_h'], real['heads']
    lay['_heads_on_line'] = True
    return lay


# ------------------------------------------------------------------ the triggers' caps
def wide_caps(mod, S, lay):
    """The caps the library's cap() lays on a painted piece that has a wide plate of its own in the kit (CAP_WIDE:
    the triggers, LT and RT) wear that plate here at every Text size. cap() names the piece where the word holds in
    it (on the phones at Text size 100%; at 125% and 150%, and on the computer and the iPad at every size, it names
    the plate already). The game's register holds no row of the piece: it was never painted, so the cap would be
    drawn by nothing (the screens agent's finding, O844, his mail of Dec 3, 2026, 8:21 PM MT; the lead's yes of
    8:26 PM MT). cap(): "The box is the same on either plate", so no box moves."""
    w = mod.w; turned = []

    def walk(e):
        wide = w.CAP_WIDE.get(e.get('part'))
        if wide and w._kit_row(wide):
            turned.append((e.get('text'), e['part'], wide)); e['part'] = wide
        for c in e.get('children') or []: walk(c)

    for e in lay['elements']: walk(e)
    if turned:
        said = ', '.join(sorted({str(t) for t, _, _ in turned}))
        piece, plate = turned[0][1], turned[0][2]
        lay['notes'] = lay.get('notes', []) + [
            f'NOT APPROVED, the build\'s own: the {len(turned)} caps {said} wear the kit\'s wide plate `{plate}`, as on the computer '
            f'and the iPad, and not the piece `{piece}` the library\'s cap() names where the word holds in the piece (this shape at '
            f'Text size {S.text_scale * 100:g}%): the game holds no painting of the piece, so nothing would draw them. No box moves.']
    return lay


# ------------------------------------------------------------------ the sideways phone with a controller
def tabs_line(mod, S, items, width, tabs_h=None, setting_row_h=None):
    """(the tabs' width, the row's width, the line's height): the read-only row `Button prompts` as narrow as holds
    its words on one line for the widest of the three families, the tabs the rest; None where the tabs then take a
    second row. tabs_h, setting_row_h: the library's own, where the caller stands in their place."""
    w = mod.w; tabs_h = tabs_h or w.tabs_h; setting_row_h = setting_row_h or w.setting_row_h
    label = mod.K(PROMPTS); shown = [mod.K('menu.settings.choice.' + f) for f in mod.FAMILY]
    one = max(setting_row_h(S, label, width, 'value', shown=v) for v in shown); got = None
    vw = 2 * w.row_side(S) + S.pad
    while vw <= width:
        if max(setting_row_h(S, label, vw, 'value', shown=v) for v in shown) <= one + mod.TOL: break
        vw += 1
    tw = width - S.gap - vw
    if tw > 0 and tabs_h(S, items, tw) <= tabs_h(S, items, width) + mod.TOL:
        got = (tw, vw, max(one, tabs_h(S, items, tw)))
    return got


def sideways_pad(mod, S, m):
    """mod.build, the read-only row `Button prompts` standing on the tabs' line at its right."""
    w, Box, K = mod.w, mod.Box, mod.K
    real = {n: getattr(w, n) for n in ('tabs_h', 'tabs', 'setting_row_h', 'value_row')}
    label = K(PROMPTS); shown = [K('menu.settings.choice.' + f) for f in mod.FAMILY]
    line = {}

    def at(S_): return line.setdefault(S_.text_scale, {})

    def plan(S_, items, width):
        """The line's plan at that Text size. The library lays the screen once more at Text size 100% inside a build
        at 125% or 150% (dk.widgets _seen100: what a row or a group took at 100%), through these same parts: what is
        kept is kept by the Text size, so the plan of the screen at 100% is never read at another size."""
        if 'plan' not in at(S_): at(S_)['plan'] = tabs_line(mod, S_, items, width, real['tabs_h'], real['setting_row_h'])
        return at(S_)['plan']

    def tabs_h(S_, items, width, *a, **k):
        p = plan(S_, items, width)
        # the row's own cut (cut_top(0, S.gap)) takes the gap under the line; the tabs' cut gives it back
        return p[2] - S_.gap if p else real['tabs_h'](S_, items, width, *a, **k)

    def tabs(S_, box, items, selected=0, **k):
        p = plan(S_, items, box.w)
        if not p: return real['tabs'](S_, box, items, selected, **k)
        th = real['tabs_h'](S_, items, p[0]); at(S_)['box'] = Box(box.x, box.y, box.w, p[2])
        return real['tabs'](S_, Box(box.x, box.y + (p[2] - th) / 2, p[0], th), items, selected, **k)

    def setting_row_h(S_, label_, width, kind='toggle', **k):
        return 0 if at(S_).get('plan') else real['setting_row_h'](S_, label_, width, kind, **k)

    def value_row(S_, box, label_, shown_=None, **k):
        p = at(S_).get('plan')
        if not p: return real['value_row'](S_, box, label_, shown_, **k)
        b = at(S_)['box']; vh = real['setting_row_h'](S_, label_, p[1], 'value', shown=shown_)
        return real['value_row'](S_, Box(b.x1 - p[1], b.y + (b.h - vh) / 2, p[1], vh), label_, shown_, **k)

    w.tabs_h, w.tabs, w.setting_row_h, w.value_row = tabs_h, tabs, setting_row_h, value_row
    try: lay = mod.build(S, m)
    finally:
        for n, f in real.items(): setattr(w, n, f)
    if at(S).get('plan'):
        tw, vw, h = at(S)['plan']
        lay['notes'] = [f'NOT APPROVED, the build\'s own: on the {S.name} at Text size {S.text_scale * 100:g}% the read-only row '
                        f'`{label.text}` stands on the tabs\' line at its right ({vw:g} wide, the tabs {tw:g}), not on a line of its own '
                        f'over the list: with a line of its own the list keeps less than one row of height on this shape.'] + lay.get('notes', [])
    return lay


# ------------------------------------------------------------------ the upright phone
def agreed_tabs(mod, S, box, items):
    """(the tabs' box, a sentence or None). The tab widget and the composer's test read `equal widths` by two rooms
    beside a label: the widget by the rivets' reach on the plate (tab_reach), the test by S.tab_pad. In a box where
    the widest label holds an equal width by the test's room and not by the widget's, the widget lays each tab as
    wide as its word and the test asks equal ones. This build changes neither: it takes the box in, the same at
    both sides, until both read the row the same way (each tab as wide as its word asks)."""
    from dk import measure
    from dk.el import LayoutError
    w, Box, TOL = mod.w, mod.Box, mod.TOL
    size = w.tabs(S, Box(box.x, box.y, box.w, box.h), items).size
    widest = max(measure.width(i.text, st, size) for i in items for st in ('tab_selected', 'tab_unselected'))
    n = len(items); b = box; took = 0
    while True:
        g = w.tabs(S, Box(b.x, b.y, b.w, b.h), items)
        eq = (b.w - (n - 1) * S.gap) / n
        if g.mode == 'equal' or widest + 2 * S.tab_pad > eq + 0.5 + TOL: break
        took += 1; b = Box(box.x + took, box.y, box.w - 2 * took, box.h)
        if b.w < box.w / 2: raise LayoutError('the tabs find no width the widget and the test read alike')
    if not took: return box, None
    return b, (f'the two tabs stand {took:g} in at each side of the list ({b.w:g} wide, the list {box.w:g}): in {box.w:g} the widest '
               f'label ({widest:.1f}) holds an equal width by the test\'s room beside it ({S.tab_pad:g}) and not by the tab '
               f'widget\'s (the rivets\' reach), so the widget lays each tab as wide as its word and the test asks equal ones; '
               f'this build changes neither (FINDING for the composer\'s owner).')


def upright(mod, S, m):
    """Remap keys on the upright phone: Settings' form there (one tall panel, a plate per row, no well), the row
    stacked. The parts are the library's and the module's own (slot, caps, legend items, the capture prompt)."""
    import math
    from dk import measure
    from dk.el import lines_of, _role_style, _measure_style
    w, chrome, Box, K, text, el, width_of, TOL, r05 = mod.w, mod.chrome, mod.Box, mod.K, mod.text, mod.el, mod.width_of, mod.TOL, mod.r05
    st = m['state']
    if st.get('device'): S = S.using(device=st['device'])
    scr = mod.Screen(S, f'{mod.TITLE}, {m["id"]}', mod.ID); scr.told = []
    fam = st.get('pad'); capture = st.get('capture')
    ring = S.shows_focus and not capture               # under a prompt the view shows no ring
    size = f'on the {S.name} at Text size {S.text_scale * 100:g}%'

    # 1. The ground, the tall panel and its head, as the module lays them (SHARED N8, S9).
    scr.add(w.placeholder(S, S.screen, 'ART OWED: the kept menu landscape', words=False), w.dim(S, 'menu'))
    title = K('menu.remap.title')
    pb = w.tall_panel_box(S, w.head_h(S, w.panel_head_w(S, w.tall_panel_box(S).w, back=True), title).over)
    P = scr.add(w.panel(S, pb, head=title, back=True, name='Remap panel'))
    body = P.inner
    focus = st.get('focus', None if fam else (mod.ACTIONS[0], 0)) if ring else None

    # 2. The foot, outside the scroll (M23): the caps legend on the panel's last lines, as many as its width asks
    #    (chrome.legend, as Settings lays its own), and RESET TO DEFAULTS over it under the list's right edge.
    items = mod.legend_items(S, fam)
    lg = chrome.legend(S, items, body) if items else None
    room = lg.rest if lg is not None else body
    reset = K('menu.remap.reset'); bw = w.button_w(S, reset, 'second')
    strip, room = room.cut_bottom(S.second_h, S.gap)
    scr.add(w.button(S, Box(body.x1 - bw, strip.y, bw, strip.h), reset, 'second', focus=focus == 'reset'))
    if lg is not None: scr.add(lg)

    if (fam and not st.get('alone')) or st.get('both'):  # M26a: two tabs; with both attached over the keyboard's list too, with a controller alone none (l.309)
        tabs = [K(k) for k in TABS]
        tb, room = room.cut_top(w.tabs_h(S, tabs, room.w), S.gap)
        tb, shy = agreed_tabs(mod, S, tb, tabs)
        scr.add(w.tabs(S, tb, tabs, 1 if fam else 0, focus=1 if ring and fam else None))
        if shy: scr.told.append(shy)
    if fam:                                            # the read-only row, the controller's list
        shown = K('menu.settings.choice.' + fam); label = K(PROMPTS)
        # one form for the three families: the row is cut and tried for the widest of their names
        wide = max((K('menu.settings.choice.' + f) for f in mod.FAMILY), key=lambda k: width_of(S, k, 'label'))
        vb, room0 = room.cut_top(w.setting_row_h(S, label, room.w, 'value', shown=wide), S.gap)
        row = w.value_row(S, vb, label, shown)
        widest = width_of(S, wide, 'label'); given = w.value_row(S, vb, label, wide).inner.w
        if widest > given + TOL:
            # The library's row gives the value half of the row at the most, and the widest family's name is one
            # word wider than that at this Text size: the room stacks (LR321 (2)): the label on the row's first
            # line, the family under it at the row's right end. One form for the three families.
            iw = room.w - 2 * w.row_side(S); lh = w.L(label, 'label', lines=2).h(S, iw); vh = w.L(shown, 'label').h(S, iw)
            vb, room0 = room.cut_top(r05(lh + S.pad_s / 2 + vh + 2 * w.row_in(S) + 0.249), S.gap); inner = vb.inset(w.row_side(S), w.row_in(S))
            row = el(vb, f'row {label.text}', role='read', part=mod.ROW_PART, children=[
                text(S, inner.top(lh), label, 'label', align='left', lines=2, name=f'{label.text} label'),
                text(S, inner.bottom(vh), shown, 'label', align='right', name=f'{label.text} value')])
            scr.told.append(f'{size} the family\'s name at its widest asks {widest:.1f} and the library\'s value row gives a value '
                            f'{given:g}: the row stacks, the label over the family (LR321 (2)).')
        room = room0; scr.add(row)
        actions = mod.PAD_ACTIONS; cols = []
    else:
        actions = mod.ACTIONS; cols = mod.COLS

    # 3. The row's form. One form whichever device was last used: it is counted in the width a list keeps with the
    #    ring's room, so no part moves to another line when a ring comes.
    keys = dict(mod.DEFAULT_KEYS); keys.update(st.get('keys') or {})
    marked = st.get('marked') or []
    n = len(actions); rings = bool(S.shows_focus); r = w.ring_reach(S) if rings else 0
    side, R, sw, sh, ph = w.row_side(S), w.row_in(S), mod.slot_w(S), mod.slot_h(S), S.small_h
    narrow = w.Scroll(S, room, ring=True).content.w - 2 * side
    names = {a: K('menu.remap.' + a) for a in actions}
    style = _measure_style(_role_style('label'))

    def holds(width):
        """Every action's name stands in that width on two lines at the most, no word wider than it."""
        return all(lines_of(S, k, 'label', width) <= 2 and max(measure.width(x, style, S.drawn('label')) for x in k.text.split()) <= width - TOL
                   for k in names.values())

    def name_h(width): return max(w.L(k, 'label', lines=2).h(S, width) for k in names.values())
    word_w = max([math.ceil(width_of(S, K(c), 'section')) + 2 for c in cols] or [0])
    word_h = max([w.L(K(c), 'section').h(S, narrow) for c in cols] or [0])
    # between two slots' plates, one under the other: the rings' room, as side by side, and the rule's least gap between their touch spaces
    vgap = max(mod.slot_gap(S), S.gap + sh - ph)
    if fam: form = 'beside' if holds(narrow - sw - S.pad) else 'under'
    else: form = 'worded' if word_w + S.pad + sw <= narrow + TOL else 'over'
    if form == 'beside': nh = name_h(narrow - sw - S.pad); need = max(nh, ph)
    else:
        nh = name_h(narrow)
        need = nh + {'under': S.pad_s + ph, 'worded': S.pad_s + 2 * ph + vgap,
                     'over': 2 * (S.pad_s + word_h + S.pad_s / 2 + ph)}[form]
    rh0 = r05(max(S.row_h, need + 2 * R) + 0.249)
    if not holds(narrow if form != 'beside' else narrow - sw - S.pad):
        scr.told.append(f'NAME: {size} an action\'s name does not hold its room of {narrow:g} on two lines; to cure.')

    def action_row(box, a, slots):
        """One action on its plate. slots: (glyph, kind, state, focus) each."""
        name = names[a]; inner = box.inset(side, 0); y = box.y + (box.h - need) / 2; kids = []
        def put(i, plate_y, x1=inner.x1):
            g, kind, state, foc = slots[i]
            kids.append(mod.slot(S, Box(x1 - sw, plate_y + ph / 2 - sh / 2, sw, sh), g, kind=kind, state=state, focus=foc,
                                 name=f'{name.text} slot {i + 1}'))
        if form == 'beside':
            kids.append(text(S, Box(inner.x, box.y, inner.w - sw - S.pad, box.h), name, 'label', align='left', lines=2, name=f'{name.text} name'))
            put(0, box.y + (box.h - ph) / 2)
        else:
            kids.append(text(S, Box(inner.x, y, inner.w, nh), name, 'label', align='left', lines=2, name=f'{name.text} name'))
            y += nh
            if form == 'under': put(0, y + S.pad_s)
            for i, c in enumerate(cols):
                if form == 'worded':
                    py = y + S.pad_s + i * (ph + vgap)
                    kids.append(text(S, Box(inner.x, py, inner.w - sw - S.pad, ph), K(c), 'section', align='left', name=f'{name.text} {K(c).text}'))
                    put(i, py)
                else:
                    wy = y + S.pad_s
                    kids.append(text(S, Box(inner.x, wy, inner.w, word_h), K(c), 'section', align='left', name=f'{name.text} {K(c).text}'))
                    put(i, wy + word_h + S.pad_s / 2, inner.x + sw)
                    y = wy + word_h + S.pad_s / 2 + ph
        return el(box, f'row {name.text}', role='read', part=mod.ROW_PART, state='selected' if a in marked else None, children=kids)

    def lay_list(pane, rh):
        lst = w.Scroll(S, pane, ring=rings, name='action list'); boxes = {}; made = {}
        for a, b in zip(actions, lst.rows(n, rh, gap=S.gap)):
            if fam:
                btn = mod.DEFAULT_PAD.get(a)
                slots = [(mod.FAMILY[fam][btn] if btn else None, mod.PAD_KIND[btn] if btn else 'key.square',
                          'listening' if capture == (a, 0) else None, False)]
            else:
                slots = [(g, None, 'listening' if capture == (a, i) else None, bool(ring and focus == (a, i))) for i, g in enumerate(keys[a])]
            boxes[a] = b; made[a] = lst.add(action_row(b, a, slots))
        return lst, lst.settle(), boxes, made

    # 4. The list at rest (P2C-161 (d), P2C-186 (b), P2C-193): the row cut by the window's foot shows a third of its
    #    height or more with no line of words cut (the library's own test, lst.settle()), or nothing of it; else
    #    whole rows fill the window: the rows grow by what is left, and the window's foot rises by under half a
    #    point a row.
    g = S.gap; pane = room; rh = rh0
    lst, wn, boxes, made = lay_list(pane, rh)
    if lst.height() > pane.h + TOL:
        win = pane.h - r; whole = int((win + g + TOL) // (rh + g)); cut = win - whole * (rh + g)
        if whole and (lst.rise > TOL or TOL < cut < rh / 3 - TOL):
            grown = math.floor(2 * (win - (whole - 1) * g) / whole) / 2; left = win - whole * grown - (whole - 1) * g
            scr.told.append(f'P2C-161 (d) (2): {size} the row cut by the list\'s foot at rest would show {max(cut, 0):g} of {rh:g}'
                            + (f', and the window\'s foot would rise by {lst.rise:g} off a line of words' if lst.rise > TOL else ', under a third')
                            + f': every row grows to {grown:g} and {whole} whole rows fill the window'
                            + (f'; the window\'s foot rises by the {left:g} left.' if left > TOL else '.'))
            rh = grown; pane = Box(room.x, room.y, room.w, room.h - left)
            lst, wn, boxes, made = lay_list(pane, rh)
        if lst.rise > TOL: scr.told.append(f'P2C-193: {size} the window\'s foot rose by {lst.rise:g}: the sliver rule governs.')
        # The end stop (P2C-186 (b)): the window's top there falls in a plate's padding or between two rows, never
        # through letters; where it would hide more of a row than the padding over its name, the content ends with
        # a tail and the top stands at the next row's top.
        hid = (lst.height() - wn.h - r) % (rh + g)
        if (rh - need) / 2 + TOL < hid < rh - TOL:
            tail = r05(rh + g - hid); lst.tail(tail)
            scr.told.append(f'P2C-186 (b): {size} the window\'s top at the list\'s end stop would hide {hid:g} of a row\'s {rh:g}, more than '
                            f'the {(rh - need) / 2:g} of padding over its name: the content ends with a tail of {tail:g}.')
    most = max(0, lst.height() - wn.h)
    lst.offset = most if st.get('scroll') == 'end' else 0
    hand = capture[0] if capture else focus[0] if isinstance(focus, tuple) else None
    if hand in boxes:                                   # P2C-193 (ad): the row in hand whole in view, by the shortest move
        at = lst.offset; lst.place(boxes[hand])
        if abs(lst.offset - at) > TOL:
            scr.told.append(f'P2C-193 (ad): {size} the row in hand (`{names[hand].text}`) did not stand whole in view: the list stands '
                            f'at {lst.offset:g} (lst.place()).')
    got = [a for a in actions if a in marked and a in boxes]
    if len(got) > 1:                                    # after a swap the two rows it changed are both whole in view where one window holds them
        top, end = min(boxes[a].y for a in got), max(boxes[a].y1 for a in got)
        if end - top <= wn.h + TOL:
            lst.place(Box(boxes[got[0]].x, top, boxes[got[0]].w, end - top), reach=max(w.drawn_reach(S, made[a]) for a in got), keep=[])
        else:
            scr.told.append(f'Swap: {size} the two rows the swap changed take {end - top:g} and the window is {wn.h:g} high: the row in '
                            f'hand stands whole, the other where it falls.')
    scr.add(lst)

    if capture:                                         # the capture prompt, as the module lays it (P2C-61 (e))
        a, i = capture
        lines = [K('menu.remap.capture_pad')] if fam else [K(mod.COLS[i]), K('menu.remap.capture')]
        among = [K('menu.remap.' + x) for x in mod.ACTIONS]
        over = dict(under=list(scr.elements), opener=f'{names[a].text} slot {i + 1}')
        scr.add(chrome.prompt(S, names[a], lines, None, K('menu.common.cancel'), ring=False, among=among, name='capture prompt', **over))

    scr.propose('NOT APPROVED, the build\'s own form of Remap keys on the upright phone: one row plate an action, as Settings keeps a '
                'plate per row on this shape; the action\'s name on the row\'s first line and '
                + {'beside': 'its one slot beside it at the row\'s right end',
                   'under': 'its one slot under it at the row\'s right end (the name does not hold the room beside the slot at this Text size)',
                   'worded': 'each slot on a line of its own under it, at the row\'s right end, with its column\'s word at the left',
                   'over': 'each slot under its column\'s word, one pair under the other (the word and the slot do not hold one line at this Text size)'}[form]
                + '. Why: the module\'s row, the name beside two slots as wide as `PageDown`, does not hold in the phone\'s width; the '
                'room stacks before it wraps (LR321 (2)).')
    if cols: scr.propose('The column heads `Primary` and `Secondary` are not drawn over the list on this shape; each slot carries its '
                         'column\'s word in its own row. Why: the slots stand one under the other, so no column is left to head.')
    scr.propose('`RESET TO DEFAULTS` stands at the foot under the list\'s right edge, outside the scroll (M23); the caps legend, when keys '
                'or a controller were used last, stands under it on the panel\'s last lines, as Settings lays its own.')
    lay = scr.layout()
    notes = [mod.FX_LABEL + ' (rule FX): the second keys are a player\'s own, not a checked save\'s.'] if st.get('fixture') else []
    notes += scr.told
    if notes: lay['notes'] = notes
    return lay
