"""Credits (list id credits; SCREENS-menus.md lines 41, 507, 535, 568; RULINGS-6 M78, M79, M80; LR103;
RULINGS-G2 Part 2: P2-18, P2-50, P2-55, SHARED S9 and N8, blocks `campaign_ending 5` to `8`).
One tall panel with a head of the first form, as Settings: the seal on its top edge, `CREDITS` under it, no rule
(the lead, 2:57 AM MT, Dec 2, 2026; see step 3); Back is the arrow box inside the head at its left on the title's line (S9). The well is empty: the names are
Brandon's to give (M78), so none is written here. `WORLD MAP` stands in a foot band inside the panel in the
campaign's finale only (M79); a later viewing, opened from Settings (M80), shows Back alone and the list takes the
band's room. No wallet: a view opened from Settings, or after a reveal (rule WL).
Run:  python3 make.py credits --text-scale all
"""
from dk import chrome, widgets as w
from dk.box import Box
from dk.chrome import Screen
from dk.el import K, LayoutError

ID = 'credits'
TITLE = 'Credits'
SHEETS = ['UI46']                   # Round 5 UI46-1 to UI46-4, moment 5 (the list's `earlier`); from_settings was never drawn

# The panel's width, top and foot and WORLD MAP's width are the library's named values, `S.painted('credits_w')`,
# `('credits_top')`, `('credits_foot')`, `('credits_map_w')`: read by me under a grid on the tiles of Round 5 UI46-3,
# UI46-4, UI46-2, UI46-1, picture m5 (out/credits/look/DIFF.md has the table); 0 is none (the upright phone takes
# the page's width and the band's).
GROUNDS = {      # P2-50: what the Credits stand on
    'painting': 'the Ending painting, in full light (art owed)',
    'menu': 'the menu landscape under black 60% (art owed: the library\'s marked placeholder, as the Title uses)',
    'run': 'the stopped run under black 75%, its whole HUD under the dim too (P2C-62 (e): the panel is as tall as the page and would cut the readouts)',
}


def moments():
    return [{'id': 'first_viewing', 'entry': 'Campaign ending, CONTINUE (the finale)', 'state': {'finale': True, 'ground': 'painting'},
             'note': 'CREDITS over an empty panel, the Back arrow in the head, WORLD MAP in the foot band, in focus. The names '
                     'are owed by Brandon (M78). Ground: the Ending painting in full light, owed: a marked placeholder'},
            {'id': 'from_settings', 'entry': 'Main, the gear, Settings, Save and About, Credits (the ending not seen yet)',
             'state': {'finale': False, 'ground': 'menu'},
             'note': 'A later viewing: Back alone (M79), no foot band; the list takes its room. Ground (P2-50): Settings\' '
                     'ground, the menu landscape under black 60%; the landscape is owed: a marked placeholder'},
            {'id': 'from_settings_paused', 'entry': 'A run, Pause, Settings, Save and About, Credits (the ending not seen yet)',
             'state': {'finale': False, 'ground': 'run'},
             'note': 'Not in the list: P2-50\'s second ground. Back alone; the stopped run under black 75%'},
            {'id': 'from_settings_seen', 'entry': 'Settings, Save and About, Credits (the ending has been seen)',
             'state': {'finale': False, 'ground': 'painting'},
             'note': 'Not in the list: P2-50\'s third ground. Back alone; the Ending painting in full light, owed: a marked placeholder'}]


def panel_w(S): return min(S.painted('credits_w') or S.page.w, S.page.w)


def panel_box(S, over):
    """The panel's box: the painted width, top and foot, kept inside the design box with the seal's lap above it."""
    pw = panel_w(S)
    top = max(S.painted('credits_top'), S.box.y + over)
    foot = min(S.painted('credits_foot'), S.box.y1)
    return Box(S.page.cx - pw / 2, top, pw, foot - top)


def build(S, m):
    st = m['state']; finale = st['finale']; ground = st['ground']
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID)
    title = K('menu.credits.title'); small = S.is_wide and S.is_phone        # P2-18: N5's small head on the sideways phone

    # 1. The ground (P2-50). The painting stands under the Credits only once the ending has been seen.
    if ground == 'painting': scr.add(w.backdrop(S, owed='the Ending painting'))
    elif ground == 'menu': scr.add(w.backdrop(S, owed='the menu landscape'), w.dim(S, 'menu'))
    else:
        # The whole HUD lies under the dim, its readouts too (P2C-62 (e), which amends SHARED N2 for the page-tall
        # panels opened from Pause): the panel cuts the level row, the clock and the slots on every shape (MEASURED
        # on the first render: 10 contrast misses on the cut readouts).
        scr.add(chrome.hud(S, {'fixture': 'A', 'paused': True}), w.dim(S, 'play'))

    # 2. The key legend (M25), when keys or a controller were used last: at the foot's left, beside the panel. Where
    #    the side does not hold its longest line (Text size 150% on the computer) it takes a row under the panel and
    #    the panel's foot gives way to it: the well is the part that gives, and it scrolls.
    keys = [({'keys': 'Esc', 'pad': ('B', 'cap.round')}, K('menu.common.back'))]
    if finale: keys.insert(0, ({'keys': 'Enter', 'pad': ('A', 'cap.round')}, K('menu.credits.to_map')))
    over = w.head_h(S, w.panel_head_w(S, panel_w(S), back=True), title, small=small, rule=False).over
    box = panel_box(S, over)
    # P2C-183 (d), and the lead's mail of 11:43 PM MT, Dec 1, 2026: "the Credits' legend takes the library's dark
    # ground on all three grounds, the painting, the menu's dim and the run's dim". A legend over a painting takes
    # it dimmed or not; the word of 7:45 PM MT that the two dimmed moments keep the plain legend has fallen.
    og = True
    if S.shows_focus:
        try:
            leg = chrome.legend(S, keys, Box.ltrb(S.page.x, S.page.y, box.x - S.pad, S.page.y1), ground=og)
        except LayoutError:
            leg = chrome.legend(S, keys, S.page, ground=og); box = Box.ltrb(box.x, box.y, box.x1, min(box.y1, leg.rest.y1))
        scr.add(leg)

    # 3. The panel and its head (N8, block 5), Back inside the head at its left on the title's line (S9, block 6),
    #    and in the finale only the foot band (M79, block 7; P2-55): WORLD MAP alone, gold `main`, centred.
    #    The head goes without its diamond rule: the well's top flourish stood 11 px under it and the two read as a
    #    doubled rule (round 3, by sight). The lead's mail of 2:57 AM MT, Dec 2, 2026: "The Credits head drops its
    #    rule (`rule=False`) and the well keeps both flourishes: a well with one flourish reads as cut, and the
    #    crest already marks the head."
    pan = scr.add(w.panel(S, box, head=title, small=small, rule=False, back=True, foot=S.main_h if finale else None,
                          name='credits panel'))
    if S.shows_focus and not finale: pan.back['focus'] = True          # a later viewing: Back is the one control
    inner = pan.inner
    if finale:
        bw = min(S.painted('credits_map_w') or pan.foot_in.w, pan.foot_in.w)
        scr.add(w.button(S, pan.foot_in.centre(w=bw), K('menu.credits.to_map'), 'main', focus=S.shows_focus))

    # 5. The well: empty until the names are given (M78); no scroll bar over nothing (the plan corrects the painting).
    #    The painted flourish rule (the kit's `flourish.rule`: P2C-131 (a) 7, O5; KIT-LOAD-2) at the well's top and
    #    foot, a whole piece in its own proportions. The faint sun emblem is art owed, has no part in
    #    the kit, and is not drawn.
    rw = min(inner.w, S.head_rule_w)
    fw, fh = w.part_size('flourish.rule', w=rw)          # a whole piece, in its own proportions
    if fh > S.divider_h: fw, fh = w.part_size('flourish.rule', h=S.divider_h)
    scr.add(w.part(inner.top(S.divider_h).centre(w=fw, h=fh), 'flourish.rule', name='well rule, top'))
    scr.add(w.part(inner.bottom(S.divider_h).centre(w=fw, h=fh), 'flourish.rule', name='well rule, foot'))
    names = Box.ltrb(inner.x, inner.y + S.divider_h + S.pad_s, inner.x1, inner.y1 - S.divider_h - S.pad_s)
    scr.add(w.Scroll(S, names, name='credit names'))          # the names, when given: Vollkorn Medium, `body`

    scr.propose(f'Ground (P2-50): {GROUNDS[ground]}.' + ('' if m['id'] in ('first_viewing', 'from_settings') else
                ' This moment is not in the list: P2-50 gives the later viewing three grounds and the list has one moment (P2C-62 (f): it stands).'))
    scr.propose('P2C-62 (d): the box is the painted one on every ground; SHARED N8 gives the head\'s form only.')
    scr.propose('The well\'s two rules are the kit\'s `flourish.rule` (P2C-131 (a) 7, O5; KIT-LOAD-2). STAND-IN: the faint sun '
                'emblem is not drawn; it is art owed and has no part in the kit.')
    return scr.layout()
