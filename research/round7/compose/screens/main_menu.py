"""Main menu, layout B (list id main_menu; SCREENS-menus.md lines 8, 477, 495, 519, 554, 577, 602; RULINGS-6 Part 3
M4 to M9, rules WL, BN, DR; RULINGS-G2 Part 2: P2-8, P2-19, P2-26, P2-29, P2-45, SHARED S2 and S9,
`part2/menus_a.md` title 3, 8, 9, 10; N15).
The wallet then the gear at the top right; the lettering; the rider; then, top to bottom: the Resume card (or the
receipt of an Abandon, or View victory), LEVEL SELECT with its line, UPGRADES, and the three doors.
Sideways phone (P2C-81 (a)): the three doors are one row at the right foot, under the rider, on every view; the
column keeps the page's height and nothing scrolls at Text size 100%. A locked door's tooltip keeps no room of its
own (P2C-81 (b)); its side by P2C-111 (a) as P2C-147 (g) amends it: above where it covers no control, else below
where it holds in the page and covers no control; where both would cover a control (the upright phone) no tooltip:
the reason stands as a notice plate over the stack of controls, and the tapped door keeps its focus ring.
Where the column does not hold, in this order: the lettering's form; the doors leave the column for a row at its
foot; the Resume card's two rows of build slots, then the land's picture (P2C-153 (b)); only then it scrolls
(P2C-147 (j) at the window's foot). A door's icon is one that reads on its dark plate (P2C-147 (i)).
One control has the gold face, the thing to do next (P2-26): the Resume card; else View victory; else LEVEL SELECT.
Run:  python3 make.py main_menu --text-scale all
"""
import math
from types import SimpleNamespace
from dk import chrome, widgets as w
from dk.box import Box, r05
from dk.chrome import Screen
from dk.el import K, N, LayoutError, el, icon_id, nest, width_of
from screens import _title_parts as P

ID = 'main_menu'
TITLE = 'Main menu'
SHEETS = ['UI68', 'UI33']           # Round 6 UI68-1 to UI68-4; Round 5 UI33-1 to UI33-4

A = P.SAVE_A
# The saves the list names (SCREENS-menus.md lines 456 to 468, 477). A number no save holds is not shown.
VIEWS = {
    'saved':   dict(wallet=A['wallet'], lead='card', level=A['level'], new=True),
    'left':    dict(wallet=A['wallet_after'], lead='receipt', level=A['level'], longest=A['clock'], new=True),
    'early':   dict(wallet=0, lead=None, level=1, locked=('stable', 'codex')),
    'victory': dict(wallet=6533, lead='victory', level=10, new=True),
    'look':    dict(wallet=1297, lead='card', level=A['level'], new=True, look='armour_tourney_champion'),
    'unread':  dict(wallet=A['wallet'], lead='dead', level=A['level'], new=True),      # N15: a saved run this build cannot read
    'gone':    dict(wallet=A['wallet'], lead=None, level=A['level'], new=True),        # N15 (6): after DISCARD, no card and no receipt
}
TRACE = []      # how each view was laid, for the writer's count (read by no screen)
LOCK = {'stable': 'menu.main.stable_lock', 'codex': 'menu.main.codex_lock'}
WIDE = ['computer', 'ipad', 'sideways_phone']
OFF = 'disabled'         # rule DR: the state of a control that cannot be used now (the kit's disabled plate and label)


def moments():
    lab = P.LETTERING_LABEL
    mo = lambda i, entry, note, **st: {'id': i, 'entry': entry, 'state': st, 'note': f'{note} {lab}'}
    out = [
        mo('saved', 'Save A, a run saved', 'Wallet 1,997. The gold Resume card leads (Borderland Keep, Level 4, Saved time '
           '04:30, the build: two rows of six with rank pips); LEVEL SELECT is iron and keeps the land and level; NEW on Store.', view='saved'),
        mo('after_abandon', 'Save A, just after Abandon', 'Wallet 2,263. Run abandoned. 266 gold kept. stands as one plain line in '
           'the room the card left (M8); LEVEL SELECT is gold, leads and adds Longest survived 04:30.', view='left'),
        mo('early_locked', 'The early menu (LR102): first ride ended from Pause before any gold', 'Wallet 0, no saved run, '
           'no Resume card; Stable and Codex show their locks. The lock lines are in the tooltip (locked_row_tooltip).', view='early'),
        mo('locked_row_tooltip', 'The early menu, the locked Stable selected', 'The tooltip opens over Stable with '
           'Trigger your first mutation.', view='early', tip='stable'),
        mo('locked_row_tooltip_codex', 'The early menu, the locked Codex selected', 'PROPOSAL moment (the list names one '
           'tooltip picture; the two locks have two lines): the tooltip over Codex with Defeat your first boss.', view='early', tip='codex'),
        mo('view_victory', 'Save B after the first lord clear, the reveal not yet seen', 'Wallet 6,533. View victory '
           'is the gold control above LEVEL SELECT (P2-26): `main`, in capitals (P2C-88), the seal at its left; LEVEL SELECT is iron.', view='victory'),
        mo('second_look', 'Save A after buying and equipping Tourney Champion (M7)', 'Wallet 1,297. The rider wears '
           'Tourney Champion. Stand-in cut-out: he holds a lance; the Greatsword rider is owed.', view='look'),
        mo('focus_wide', 'Save A, a controller or the keys used last: the gold row', 'The focus ring on the Resume card.',
           view='saved', ring=True, focus='card'),
        mo('focus_wide_iron', 'Save A, a controller or the keys used last: a dark iron row', 'The focus ring on UPGRADES '
           '(the list asks for a gold row and a dark iron row).', view='saved', ring=True, focus='upgrades'),
        mo('saved_unreadable', 'Save A, a saved run this build cannot read (N15, LR390)', 'Wallet 1,997. A dark card in '
           'the Resume card\'s place: RESUME, the warning icon and the reason line, the open mark; no land, level, clock '
           'or build. LEVEL SELECT is gold, leads and holds the focus.', view='unread'),
        mo('after_discard', 'Save A, just after DISCARD of the unreadable run (N15 point 6)', 'PROPOSAL moment (not in '
           'the list): Wallet 1,997, unchanged. The card is gone and no receipt stands in its place; LEVEL SELECT leads.',
           view='gone'),
        mo('second_tab', 'Save A, the game open in another tab (M33, rule BN, rule DR)', 'PROPOSAL moment (not in the '
           'list; the Save notices stand on it): the banner, which is the one reason line (P2C-111 (b)); Resume, LEVEL '
           'SELECT, UPGRADES and STORE dimmed. P2C-111 (c), counted 8:39 AM MT Dec 1 with no plate by the doors, the column '
           'asked in its window: 100%: upright 447.5 in 547.5 (holds, rider left out), sideways 323 in 288, iPad 483.5 in '
           '424, computer 706.5 in 652.5 (the three scroll). 125%: upright 491.5 in 493.5 (holds), 353 in 288, 538.5 in '
           '424, 733.5 in 652.5. 150%: upright 494 in 419.5, 427 in 288, 623.5 in 424, 760.5 in 652.5 (all four scroll). '
           'The sideways rider is back at 0.58, 0.57, 0.56 of his size.', view='saved', banner='other_tab', read_only=True, read_only_line='menu.save.other_tab'),
        # NOT APPROVED (Brandon has not seen them). Laid Dec 3, 2026 by screens_helper_2 (the composer's owner by the lead's
        # mail of 5:22 AM MT) for OWED O88, "the storage banner on Main ... have no composed moment". No code of this
        # module is changed for them: each is a state the module already lays (a view and rule BN's banner).
        mo('cannot_save_not_approved', 'The early menu, storage refuses a write (exact rules H7; OWED O88)', 'NOT APPROVED. '
           'PROPOSAL moment (not in the list): the banner `Progress cannot be saved` with Retry save and Export code at the top '
           'of the page, over the early menu as `early_locked` lays it. Nothing is dimmed: H7 keeps the game playing in memory. '
           'PICK of the view: storage refused from the launch leaves no saved run, so the early menu is the first Main under it.',
           view='early', banner='cannot_save'),
        mo('cannot_save_saved_not_approved', 'Save A, a run saved, then storage refuses a write (exact rules H7; OWED O88)', 'NOT '
           'APPROVED. PROPOSAL moment (not in the list): the same banner over Main as `saved` lays it, the last good save kept '
           '(H7: "retain the last known good save"). Nothing is dimmed.', view='saved', banner='cannot_save'),
    ]
    # P2C-184 (b), (c), P2C-189 (a), (d): Main with packs, the second form. The moments where the doors' state differs;
    # in the other moments of Main the doors stand as in `packs_saved` (PROPOSAL: they are not laid a second time).
    pk = 'WITH PACKS (P2C-184; a build with the setting `packs` on; not the showcase): '
    out += [
        mo('packs_saved', pk + 'Save A, a run saved', 'Main with the fourth door, PACKS, after STORE, STABLE and CODEX; no mark on it. '
           'Else as `saved`.', view='saved', packs=True),
        mo('packs_early_locked', pk + 'the early menu, no saved run', 'PACKS is open beside the locked Stable and Codex. Else as '
           '`early_locked`.', view='early', packs=True),
        mo('packs_locked_row_tooltip', pk + 'the early menu, the locked Stable selected', 'The lock line of Stable with four doors. '
           'Else as `locked_row_tooltip`.', view='early', tip='stable', packs=True),
        mo('packs_locked_row_tooltip_codex', pk + 'the early menu, the locked Codex selected', 'The lock line of Codex, the door before '
           'PACKS. Else as `locked_row_tooltip_codex`.', view='early', tip='codex', packs=True),
        mo('packs_second_tab', pk + 'Save A, the game open in another tab (M33, P2C-189 (d))', 'PACKS is one of the doors that buy and is '
           'shown disabled with STORE; Stable and Codex stay open. Else as `second_tab`.',
           view='saved', banner='other_tab', read_only=True, read_only_line='menu.save.other_tab', packs=True),
        mo('packs_focus_wide_door', pk + 'Save A, a controller or the keys used last: the ring moved to PACKS', 'PROPOSAL moment: the focus '
           'ring on the PACKS door, where the player has moved it; the focus opens on the gold control, as without packs, never on PACKS.',
           view='saved', ring=True, focus='packs', packs=True),
        # the lead's mail of 5:44 PM MT, Dec 1, point 2: each older moment was counted in scratch with `packs` on at the three
        # Text sizes on the four shapes (138 pairs, 6:00 PM MT); a moment where four doors take something that three do not
        # is laid as a `packs_` moment. This one: on the upright phone at 150% the name loses its seal (form `seal` to `word`).
        mo('packs_saved_unreadable', pk + 'Save A, a saved run this build cannot read (N15, LR390)', 'As `saved_unreadable` with four doors. '
           'Laid because the doors take something here: on the upright phone at Text size 150% the name stands without its seal, '
           'which it keeps with three doors.', view='unread', packs=True),
    ]
    refs = {'saved': 'UI68-3_m1_c take 4', 'after_abandon': 'UI68-3_m2_c take 2', 'early_locked': 'UI68-3_m3_c take 2',
            'view_victory': 'UI68-3_m4_c'}
    for m in out:
        if m['id'].startswith(('focus_wide', 'packs_focus_wide')): m['shapes'] = WIDE
        if m['id'] in refs: m['ref'] = P.ref(refs[m['id']])
    return out


# ------------------------------------------------------------------ the parts only Main has
SEAL = P.kit_file('seal')      # View victory's seal (title 9): the kit's wax seal (`seal`, loaded Dec 1, 11:50 AM MT), as the button's icon
SEAL_NOTE = ('STAND-IN: the seal worn as this button\'s icon is the kit\'s `seal` without the star `seal.star.wax` that the library lays on '
             'every seal it draws: a button\'s icon is one picture.')
# title 10: the doors and their icons. P2C-147 (i): a kit icon is laid only on a ground it reads on: the door's plate is
# dark, so STABLE wears `icon.horse.gold` (`icon.horse_head` is the black horse, painted for a gold or parchment ground).
# SEEN by the writer on the kit's files laid on a dark and on a gold ground (Dec 1, 1:07 PM MT): the coin, the castle, the
# crossed swords, the book and the padlock read on both; the black horse is lost on dark, the gold horse on gold.
DOCKS = (('store', 'coin'), ('stable', 'horse.gold'), ('codex', 'book'))
ICONS = {'level_select': 'castle', 'upgrades': 'crossed_swords'}              # title 10: on the wide shapes; none on the upright phone, as painted

# P2C-184 (b), (c), P2C-185 (e), P2C-189 (a), (d) (PROPOSALS of Project Planner, 4:54, 4:57 and 5:30 PM MT, Dec 1): Main has two forms. Without
# packs (the showcase, and every store version before the first pack) it is as above, three doors, untouched. With packs
# a fourth `dock` door, PACKS, stands after STORE, STABLE and CODEX, which keep their places: the same plate and weight,
# never gold, never the first focus, no NEW mark and no other mark. A moment says which form it is by its state key
# `packs` (True); the moments with packs are named `packs_...` and are files of their own.
# P2C-189 (a): on the computer the four stand in one row in the column and on the iPad in one row past the column, icon
# beside word as with three; on the two phones in one row of four, each door's icon over its word. That arrangement is
# this module's own: the library's `dock` does not change. P2C-189 (d): in the read-only second tab PACKS is one of
# the doors that buy and is shown disabled, as STORE is.
BUY = ('store', 'packs')       # M33, P2C-189 (d): the doors that buy, dimmed in a read-only tab
# The door's icon is a new kit piece, `icon.packs`, asked of the reference chat. STAND-IN until it lands, named by me:
# the kit's sealed letter (`icon.settings_tile.letter`, the picture of a Settings tile): it shows no coin, no chest and
# no gem (P2C-185 (e)) and reads on the dark plate (SEEN by me on the kit's file laid on a dark ground, Dec 1).
PACKS_ICON = 'settings_tile.letter'
PACKS_NOTE = ('STAND-IN: `icon.settings_tile.letter` stands in for `icon.packs`, a new kit piece asked of the reference chat '
              '(P2C-185 (e)); it shows no coin, no chest and no gem.')
DOCKS4 = DOCKS + (('packs', PACKS_ICON),)
OVER_NOTE = ('P2C-189 (a): four doors with their icons beside their words do not hold in one row on this shape, so each door wears its '
             'icon over its word, every icon at one height. The arrangement is this module\'s own, laid with the tool\'s `icon_side`: '
             '`top`; the library\'s `dock` is unchanged.')
_FORM = {'doors': DOCKS, 'four': None}        # set by build() for the moment it lays; read by the doors' helpers


def doors(): return _FORM['doors']


def door_word(d): return K(f'menu.main.{d}')        # `menu.main.packs` is in the text tools (P2C-184 (l))


OVER_ICON = 0.32        # P2C-191 (a): the icon over a door's word, as a share of the door's named height, on the two phones
WORD_AIR = 2            # P2C-191 (b): the pt the longest of the four words leaves at each side inside the door's inset, or more


def over_icon_h(S):
    """The arrangement with the icon over the word: every door's icon at one height (over the word an icon has the
    door's whole width, so the square of P2C-168 (a) is not needed, and one height keeps the four words on one line).
    P2C-191 (a), ruled on sight: 0.32 of the door's named height (18 pt on the upright phone, the door 60 high;
    16.5 on the sideways phone). 0.36 is withdrawn: on the upright phone with a saved run at Text size 125% it left a
    bare band under the name where three doors and 0.32 both show the rider (0.55 and 0.51 of his size), and the
    book and the letter stood against the door's upper rim. 0.4, as first drawn, cost the read-only second tab its
    build slots at 125% (500 of 498.5 pt). MEASURED without render, Dec 1."""
    return r05(S.dock_h * OVER_ICON)


def word_box(b):
    """P2C-191 (b): the four words share one size, the largest step of the library's ladder at which the longest word
    leaves WORD_AIR pt or more at each side inside the door's inset. The library counts a word's step from its plate's
    width, so the door's button is counted in this box, WORD_AIR narrower at each side, and then drawn on the whole
    door (docks()). No size is written here: the step is the library's."""
    return Box(b.x + WORD_AIR, b.y, b.w - 2 * WORD_AIR, b.h)


def over_h(S):
    """The height of a door that wears its icon over its word: the plate's frame at the top and the foot, the icon,
    half of S.pad_s of air, and the word's line at the kind's named size."""
    line = r05(w.button_sizes(S, 'dock')[0] * 1.2 + 0.249)
    return r05(max(S.dock_h, 2 * w.frame_in(S, 'button.dock') + over_icon_h(S) + r05(S.pad_s / 2) + line) + 0.249)


def badge_up(S, dp):
    """How far the NEW badge stands above STORE's top edge: half its height (M5). In the arrangement with the icon over
    the word the icon stands under the top edge, and half a badge lay on the coin (SEEN by me and by the lead on the
    sideways phone at 100% and 150%, Dec 1): there only the plate's frame of the badge's height lies on the plate
    (P2C-189 (a), as ruled)."""
    bh = w.badge_h(S)
    return r05(bh - w.frame_in(S, 'button.dock')) if getattr(dp, 'over', False) else r05(bh / 2)


END_AIR = 1          # pt (px on the computer) between a door's content and the art of its plate's ends, where the door is as wide as its content asks


def end_air(S):
    """What a door's content must leave free at each end beyond the library's count (four_plan() asks it of PACKS in
    a door as wide as each of the three; until the ruling of 7:58 PM MT, Dec 1, the iPad's four doors were each as
    wide as their content asked and added it). The library counts a `dock` plate's
    content from frame_in() of its piece (8 pt; computer 11 px), and the art of the plate's ends stops farther in:
    9.7 pt on the iPad's open door, 10.7 on its disabled one (`button.disabled`, the doors that buy in a read-only
    tab). SEEN in the farm's round 1, Dec 1 (150%, the iPad, six pictures with packs): the tool's `button content
    clear of its rivets` missed by 1.2 to 2.5 pt at each side. So each end takes the larger of the two plates' ends
    (the library's plate_ends(), read on the kit's rows) and END_AIR, less what frame_in() already gives. One width
    for a door in every state, so no door moves when it is dimmed."""
    ends = [c for pid in (w.kit_piece('button.dock'), 'button.disabled') for c in w.plate_ends(pid if isinstance(pid, str) else pid[0], S.dock_h)]
    return max(0.0, max(ends) + END_AIR - w.frame_in(S, w.kit_piece('button.dock')))


def on_grid(S, width, ws):
    """The widths of a row of doors, each on the half point, their sum with the gaps the row's width. The library's
    equal widths may fall between two half points (four doors in the computer's column: 190.75 px each), and the
    doors' boxes, each rounded to the half, then stand 10.5 px apart where 11 is asked (SEEN in the farm's round 1,
    Dec 1: `gap between controls` missed between STABLE and CODEX in the computer's seven pictures with packs). Each
    width is taken down to the half and the halves left over go to the inner doors, so every gap is S.gap."""
    out = [math.floor(x * 2 + 1e-6) / 2 for x in ws]; left = round((width - S.gap * (len(ws) - 1) - sum(out)) * 2)
    order = sorted(range(len(out)), key=lambda i: (abs(i - (len(out) - 1) / 2), i))
    for k in range(max(0, left)): out[order[k % len(out)]] += 0.5
    return out


def four_plan(S, width, free=None):
    """P2C-184 (c), P2C-189 (a), and the lead's ruling of 7:58 PM MT, Dec 1, 2026 (it changes P2C-192 (f) in the size
    of the four doors' words only): the four doors in a row's width.
    The iPad and the computer (`free`, the page's width, is given and the shape is not upright): on one shape the
    doors' words take the size three doors take in the column, with packs and without. The three doors are laid as
    dock_plan lays them without packs (three_plan()), and PACKS stands at their right, as wide as each of them; the
    row may leave the column to the right, from the column's left along the page's foot. The same three doors in both
    states: same widths, same words' size, same icons. PACKS must hold its content in that width with END_AIR to the
    art of the plate's ends (end_air()), and the row must hold on the page: else the layout fails and says so.
    The two phones: one row with their icons where the width holds it (the library's count), else one row of four,
    each door a quarter of the width, its icon over its word, the door as high as over_h(). No word is cut; no door
    is under S.tap either way (the plates are S.dock_h high or more)."""
    acts = dock_acts(); n = len(acts); gaps = S.gap * (n - 1)
    if free is not None and not S.is_upright:
        p = three_plan(S, width, free, acts[:3]); a = acts[3]
        if p.stack: raise LayoutError('the three doors stand one under the other here: no fourth door is ruled for a stack of doors')
        w4 = max(p.widths)
        ask = w.button_w(S, a[0], a[1], False, a[2]['icon'] if p.icons else None, p.i) + 2 * end_air(S)
        if ask > w4 + 0.01: raise LayoutError(f'PACKS asks {ask:g} for its content at the three doors\' step and a door as wide as each of the three is {w4:g}')
        row = p.w + S.gap + w4
        if row > free + 0.01: raise LayoutError(f'the four doors\' row asks {row:g} and the page is {free:g} wide')
        return SimpleNamespace(w=row, widths=list(p.widths) + [w4], icons=p.icons, stack=False, h=S.dock_h, i=p.i, over=False, how='wide', third=False)
    st = w.buttons_step(S, [(width, acts)])
    if st == 'icons':
        return SimpleNamespace(w=width, widths=on_grid(S, width, w.buttons_widths(S, width, acts, icons=True)), icons=True, stack=False, h=S.dock_h, i=st.i,
                               over=False, how='row', third=True)
    if st != 'words': raise LayoutError(f'the four doors\' words do not hold side by side in {width:g} pt (the library\'s count: {st})')
    H = over_h(S); quarter = math.floor((width - gaps) / n * 2) / 2
    ok = all(w.button_step(S, quarter - 2 * WORD_AIR, a[0], a[1], False, None, H) is not None for a in acts)      # P2C-191 (b)
    ws = [quarter] * n if ok else w.buttons_widths(S, width, acts, icons=False)
    return SimpleNamespace(w=sum(ws) + gaps, widths=ws, icons=False, stack=False, h=H, i=st.i, over=True, how='over', third=ok)


SEATED = tuple(ICONS.values())      # the two whose painting gives the icon a seat at the plate's left end with a rule after it (title 10)
ICON_NOTE = ('STAND-IN on `{}`: the icon `icon.{}` has no seat at the plate\'s left end with a rule after it, as painted (title 10): the '
             'library sets icon and word as one centred group. The icon itself is the kit\'s (P2C-147 (p)).')


def _mark(e, icon):
    if icon in SEATED: e['note'] = (e.get('note', '') + ' ' + ICON_NOTE.format(e.get('part', 'button'), icon)).strip()
    return e


def el_note(e, note):
    e['note'] = (e.get('note', '') + ' ' + note).strip(); return e


def _unmark(e):
    """P2C-111 (g), the library's fourteenth stamp: at 125% and 150% the screen's group reading leaves a group's icons
    out where they do not hold beside the word at its 100% step. A button that then draws no icon does not carry the
    seat's STAND-IN note. Run over the finished layout."""
    if isinstance(e, dict):
        note = e.get('note')
        if note and 'icon' not in e and not any(isinstance(k, dict) and 'icon' in k for k in e.get('children') or ()):
            for ic in SEATED: note = note.replace(ICON_NOTE.format(e.get('part', 'button'), ic), '')
            note = note.strip()
            if note: e['note'] = note
            else: del e['note']
        for v in list(e.values()): _unmark(v)
    elif isinstance(e, (list, tuple)):
        for v in e: _unmark(v)
    return e


def dock_acts(): return [(door_word(d), 'dock', {'icon': ic}) for d, ic in doors()]


def dock_plan(S, col_w, free=None):
    """The three doors (M4, title 10): `dock` plates side by side, STORE with the coin, STABLE and CODEX with their
    icons' seats. The library's step says what a row holds: icons, then words alone, then the stack (correction
    15). Where the column's width holds them side by side, the row is the column's. Where it does not and `free`
    (the page's width) is given, the row may be wider than the column: as wide as the page on the upright phone;
    on the wide shapes as wide as the doors ask, from the column's left, over the ground under the rider
    (PROPOSAL). .w the row's width, .widths each door's, .icons, .stack, .h its height."""
    if _FORM['four']: return four_plan(S, col_w, free)
    return three_plan(S, col_w, free, dock_acts())


def three_plan(S, col_w, free, acts):
    """dock_plan()'s plan for the three doors `acts`. Asked by four_plan() too, for the iPad and the computer: with
    packs the three doors are the doors that stand without packs."""
    gaps = S.gap * (len(acts) - 1)
    for width in (col_w, free):
        if width is None or (width is free and width <= col_w + 0.01): continue
        st = w.buttons_step(S, [(width, acts)])
        if st == 'stack': continue
        icons = st == 'icons'
        ask = sum(w.button_w(S, a[0], a[1], False, a[2]['icon'] if icons else None, st.i) for a in acts) + gaps
        if ask <= col_w + 0.01 or S.is_upright:
            rw = col_w if ask <= col_w + 0.01 else width
            ws = w.buttons_widths(S, rw, acts, icons=icons)
        else:                                      # past the column: each door as wide as its content asks, no wider
            ws = [math.ceil(w.button_w(S, a[0], a[1], False, a[2]['icon'] if icons else None, st.i)) for a in acts]; rw = sum(ws) + gaps
        return SimpleNamespace(w=rw, widths=ws, icons=icons, stack=False, h=S.dock_h, i=st.i)
    return SimpleNamespace(w=col_w, widths=[col_w] * len(acts), icons=True, stack=True, i=0,
                           h=len(acts) * S.dock_h + gaps)


def side_plan(S, rw):
    """P2C-81 (a): the sideways phone's doors, one row `rw` wide at the right foot under the rider: three `dock`
    plates, each a third of the row, each with its icon's seat. The library's step says what the row holds (icons,
    then words alone: a larger Text size); equal thirds where every door then holds its content, else the
    library's widths."""
    if _FORM['four']: return four_plan(S, rw)
    acts = dock_acts(); n = len(acts); gaps = S.gap * (n - 1)
    st = w.buttons_step(S, [(rw, acts)])
    if st == 'stack': raise LayoutError(f'the three doors do not hold side by side in the {rw:g} pt at the right foot')
    icons = st == 'icons'; third = math.floor((rw - gaps) / n * 2) / 2
    ok = all(w.button_step(S, third, a[0], a[1], False, a[2]['icon'] if icons else None) is not None for a in acts)
    ws = [third] * n if ok else w.buttons_widths(S, rw, acts, icons=icons)
    return SimpleNamespace(w=sum(ws) + gaps, widths=ws, icons=icons, stack=False, h=S.dock_h, i=st.i, third=ok)


def docks(S, box, dp, v, *, ring=lambda what: False, dim=False):
    """The doors' row at `box` (its left end and its top; the plan says how wide). A locked door keeps its place
    and its word and wears the lock (the tool's locked state). NEW is the badge across the top edge of STORE's
    plate at its right (M5: a proposal of record). Returns the elements and the doors' boxes by name."""
    locked = v.get('locked', ()); out = []; cells = {}; locks = []; x, y = box.x, box.y
    over = getattr(dp, 'over', False); dh = dp.h if over else S.dock_h
    for (d, ic), bw in zip(doors(), dp.widths):
        b = Box(x, y, bw, dh); cells[d] = b
        if dp.stack: y += S.dock_h + S.gap
        else: x += bw + S.gap
        off = dim and d in BUY                     # M33, P2C-189 (d): buying is dimmed in a read-only tab; looking stays open
        lk = d in locked and not off
        tab = lk and not lock_in_run(S, dp, bw, d)  # the plate has no room for the padlock beside the word: it rides the top edge
        e = w.button(S, word_box(b) if over else b, door_word(d), 'dock', icon=ic if dp.icons else None, padlock=not (tab or over),
                     state=OFF if off else 'locked' if lk else None, focus=ring(d), name=f'door {d.upper()}')
        if over:                                   # the icon over the word (four_plan, 'over'); a locked door wears the padlock there
            e['box'] = b.list()                    # counted in word_box(), drawn on the whole door (P2C-191 (b))
            if hasattr(e, 'b'): e.b = b
            e.update(icon=icon_id('padlock' if lk else ic), icon_h=over_icon_h(S), icon_side='top', gap=r05(S.pad_s / 2))
            el_note(e, OVER_NOTE)
        if d == 'packs':
            if dp.icons or (over and not lk): el_note(e, PACKS_NOTE)
        if tab:
            e = el(b, f'door {d.upper()} with its lock', children=[e, lock_tab(S, b, d)])
        if d == 'store' and v.get('new') and not dim:          # a STORE that cannot be opened carries no NEW
            bh = w.badge_h(S)
            e = el(b, 'door STORE with its badge', children=[e, w.badge(S, Box(b.x, b.y - badge_up(S, dp), b.w - S.pad_s, bh), K('menu.main.new'),
                                                                      gold='word', align='right', valign='top', name='NEW badge')])
        out.append(e)
        if lk and not tab and e.get('icon_h'): locks.append(e)
    # The padlock of a locked door is drawn in the icon's seat at the door's own icon height, and since P2C-168 (a) each
    # icon stands in the square at its own height (the gold horse 26.5 pt, the book 17 on the upright phone), so two
    # locked doors side by side wore padlocks of two sizes (SEEN at 4:32 PM MT, Dec 1, on `early_locked`). PROPOSAL of
    # mine, until the library draws a padlock at one height: the locked doors of a row take the least of their icon
    # heights, which is never more than the height each was counted with.
    if len(locks) > 1:
        ih = min(e['icon_h'] for e in locks)
        for e in locks: e['icon_h'] = ih
    return out, cells


def ls_lines(S, v):
    """LEVEL SELECT's lines under its word (title 8): the land and the level; after an Abandon, Longest survived."""
    out = [(w.L(K('menu.main.land_line', land=N(A['land']), level=v['level']), 'fine'), 'menu.main.land_line')]
    if v.get('longest'): out.append((w.L(K('menu.main.longest', clock=v['longest']), 'fine'), 'menu.main.longest'))
    return out


def ls_h(S, width, v, gold=False):
    """LEVEL SELECT's height: `second2`'s (72, 60, 84, 118), plus one line where Longest survived stands (title
    8, correction 8), and never less than its word and its lines need at this Text size (the plate grows; no word
    is set smaller). The lines are counted in the room the library gives them on a plate this wide and this high
    (w.button_room: the run between the rivets), as the library counts them when it draws; a higher plate's ends
    take more of the row, so the height is tried again until the lines hold in it. (Round 2, by sight: the room
    was reckoned as the width less twice the plate's height, far under the library's, so at 125% and 150% the
    plate was cut for a second line that the library then drew on one.)"""
    lines = ls_lines(S, v); word = r05(w.button_sizes(S, 'second2')[0] * 1.2 + 0.249)
    h = S.second2_h
    for _ in range(6):
        room = w.button_room(S, 'second2', width, gold, h)
        hs = [P._line_h(S, ln, key, room) for ln, key in lines]
        need = r05(max(S.second2_h + sum(hs[1:]), word + sum(hs) + S.pad_s) + 0.249)
        if need <= h + 0.01: break
        h = need
    return h


def level_select(S, box, v, *, gold, icon=None, focus=False, state=None):
    """LEVEL SELECT (M4, P2-26, title 8): the `second2` plate, its word and the land's line; the gold face and dark
    ink where it is the thing to do next, iron with a cream word under a card or View victory.
    STAND-IN (two things the library's `second2` does not do yet, both mailed): it holds one helper line, so the
    line Longest survived is laid here under the first; and its word and line are given in the screen's space, so
    they are moved into the plate here."""
    lines = ls_lines(S, v)
    make = P.gold_button if gold else w.button
    e = make(S, box, K('menu.main.level_select'), 'second2', icon=icon, helper=lines[0][0], focus=focus, state=state, name='LEVEL SELECT')
    word, first = e.kids if isinstance(e.kids, list) else e['children']
    more = [(ln, ln.h(S, first.b.w)) for ln, _ in lines[1:]]
    up = r05(sum(h for _, h in more) / 2)
    kids = [word, first]; y = first.b.y1 - up
    for k in (word, first):
        k.b = Box(k.b.x, k.b.y - up, k.b.w, k.b.h); k['box'] = [r05(k.b.x - box.x), r05(k.b.y - box.y), k.b.w, k.b.h]
    for ln, h in more:
        if gold and not ln.style: ln.style = 'ink_text'
        k = ln.make(S, Box(first.b.x, y, first.b.w, h), align='center', name='LEVEL SELECT second line'); y += h
        if state == OFF: P.off_words(k)
        k['box'] = [r05(k.b.x - box.x), r05(k.b.y - box.y), k.b.w, k.b.h]; kids.append(k)
    e['children'] = kids; e.kids = kids
    return _mark(e, icon) if icon else e


def lock_in_run(S, dp, bw, d):
    """True where a locked door `bw` wide holds the padlock in its run: in the icon's seat where the row wears
    icons, else beside the word between the rivets (the check `button content clear of its rivets`)."""
    return dp.icons or dp.stack or getattr(dp, 'over', False) or w.button_holds(S, bw, door_word(d), 'dock', False, 'padlock', dp.i)


def lock_tab(S, b, d):
    """The lock of a door that wears words only and has no room for the padlock beside its word (the upright
    phone and the iPad since the kit switch; lock_in_run() asks the library): the library's badge that carries the padlock
    alone (third stamp, 3:23 AM MT, Dec 1), across the centre of the plate's top edge, as NEW rides STORE's; the
    word keeps its place and its size."""
    bh = w.badge_h(S)
    return w.badge(S, Box(b.x, b.y - r05(bh / 2), b.w, bh), None, icon='padlock', align='center', valign='top', name=f'lock tab {d.upper()}')


def lock_lap(S, dp, v):
    """What rides over the top edge of the doors' row: half a badge where NEW or a lock tab stands."""
    tab = any(not lock_in_run(S, dp, bw, d) for (d, _), bw in zip(doors(), dp.widths) if d in v.get('locked', ()))
    return r05(w.badge_h(S) / 2) if tab else 0


CONTROLS = ('card', 'victory', 'level_select', 'upgrades')        # the column's rows that are pressed


def lock_tip(S, door, words, lap=0, over=(), page=None):
    """LR-K6 (3), P2C-81 (b), P2C-111 (a) as P2C-147 (g) amends it: the lock tooltip of a locked door, the library's
    `tooltip`. It keeps no room of its own, and any tap (on it too: it presses nothing under it) or a move of the
    focus puts it away. Its side: above the door where it covers no control (the sideways phone: over the rider);
    else below, where it holds whole in the page and covers no control (iPad and computer: the floor under the
    doors). None where both sides cover a control or leave the page (the upright phone): the reason is then not
    drawn by the door (lock_notice()). lap: what rides over the door's top edge (the lock tab): the pointer stands
    on it. over: the boxes of the controls."""
    def plate(t):
        c = t['children'][0]['box']; return Box(t.b.x + c[0], t.b.y + c[1], c[2], c[3])
    def hits(t):
        p = plate(t); return [o for o in over if min(p.x1, o.x1) > max(p.x, o.x) + 0.01 and min(p.y1, o.y1) > max(p.y, o.y) + 0.01]
    pg = page or S.box
    for side, anchor in (('above', Box(door.x, door.y - lap, door.w, door.h + lap)), ('below', door)):
        try: tip = w.tooltip(S, anchor, words, side=side, within=pg)       # the library refuses a side on which it leaves the page
        except LayoutError: continue
        if plate(tip).y >= pg.y - 0.01 and max(tip.b.y1, plate(tip).y1) <= pg.y1 + 0.01 and not hits(tip): return tip
    return None


def lock_notice(S, words, col, page, over, name):
    """P2C-147 (g): where a tooltip above and below the locked door would both cover a control, the reason stands
    as a notice plate (the library's w.notice, the flat skin `plate.notice`: sheet item 109) in the nearest free
    field above the stack of controls: its foot S.gap over the stack's top, centred on the column, as wide as
    its words ask and never wider than the column. It covers art or lettering and never a control; it has no
    pointer; any tap puts it away and does what that tap would do (it is read, not pressed, and takes no press).
    col: the column's box; its .y the stack's top. A plate that would lie on a control stops the build."""
    width = min(col.w, w.notice_w(S, words, most=col.w, skin='notice'))
    h = w.notice_h(S, words, width, skin='notice')
    y = max(page.y, col.y - S.gap - h)
    b = Box(r05(col.cx - width / 2), r05(y), width, h)
    hit = [o for o in over if min(b.x1, o.x1) > max(b.x, o.x) + 0.01 and min(b.y1, o.y1) > max(b.y, o.y) + 0.01]
    if hit: raise LayoutError(f'{name}: the notice plate {b.list()} over the stack of controls would lie on a control {hit[0].list()} (P2C-147 (g): never a control)')
    return w.notice(S, b, words, skin='notice', name=name)


def _find(things, name):
    """The element of that name in a tree of elements and lists (None: not there)."""
    for t in things:
        if isinstance(t, dict):
            if t.get('name') == name: return t
            got = _find(t.get('children') or (), name)
            if got is None and isinstance(getattr(t, 'kids', None), list): got = _find(t.kids, name)
        elif isinstance(t, (list, tuple)): got = _find(t, name)
        else: got = None
        if got is not None: return got
    return None


def reason(S, box, key):
    """Rule DR: the one reason line under dimmed things, on a plate so it reads over the painting."""
    ln = w.L(K(key), 'small', icon='warning', lines=3)
    return el(box, 'reason line plate', role='read', part='plate.row',
              children=w.lines(S, box.inset(w.row_in(S)), [ln], name='reason line'))


def reason_h(S, width, key):
    return r05(w.L(K(key), 'small', icon='warning', lines=3).h(S, width - 2 * w.row_in(S)) + 2 * w.row_in(S) + 0.249)


def receipt_line(S): return w.L(K('menu.abandon.receipt', amount=A['kept']), 'label', lines=2)


# ------------------------------------------------------------------ the view
def build(S, m):
    # The library lays the moment a second time at Text size 100% from inside this call (its record of what a larger
    # size moved), so the form is put back as it was found, not to three doors. SEEN in the farm's round 1, Dec 1: on
    # the computer at 150% (and at 125%) the inner call left three doors behind it and PACKS was not drawn.
    four = m['state'].get('packs'); was = dict(_FORM)
    _FORM.update(doors=DOCKS4 if four else DOCKS, four=four)
    try: return _build(S, m)
    finally: _FORM.update(was)


def _build(S, m):
    st = m['state']; v = VIEWS[st['view']]; four = st.get('packs')
    if st.get('banner'): S = S.using(banner=st['banner'])
    if st.get('ring') and S.is_touch: S = S.using(device='pad')
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID)
    ro = bool(st.get('read_only')); lead = v['lead']; tip = st.get('tip')
    gold_ls = lead not in ('card', 'victory')      # P2-26: one gold control: the card; else View victory; else LEVEL SELECT
    first = 'stable' if ro else 'card' if lead == 'card' else 'victory' if lead == 'victory' else 'level_select'      # P2-26: focus opens on the gold control
    held = st.get('focus', tip or first)
    ring = lambda what: bool(S.shows_focus and held == what)
    dim = OFF if ro else None
    # P2C-111 (b): where the banner of rule BN stands it is rule DR's one reason line for all its condition dims: the
    # sentence is not drawn a second time on a plate by the doors, and the plate's height goes to the rider and the column
    key = None if S.banner else st.get('read_only_line')

    # 1. Rule BN, then the rooms. P2-45: on the sideways phone with a Resume card the lettering is the word alone
    #    in the band between the column and the wallet.
    bn = chrome.banner(S); page = bn.rest
    band = lead == 'card' and S.is_phone and not S.is_upright
    wal = P.wallet_w(S, v['wallet']) + S.gap + w.icon_box_side(S, 'gear')

    # 2. The doors. Sideways phone (P2C-81 (a)): one row at the right foot, under the rider, from the column's right
    #    (the region the rider stands in) to the page's right, on every view, so no control moves when a run is saved
    #    or abandoned; the column keeps the page's height. The other shapes: in the column, under UPGRADES, where
    #    the column holds them side by side and does not scroll; else their row is fixed outside the column and the
    #    column ends over it (across the page's foot on the upright phone, from the column's left on iPad and computer).
    side = S.is_phone and not S.is_upright
    side_x = bn.rest.x + min(bn.rest.w, S.action_col_w) + S.pad          # the left of the rider's region (P.rooms)
    dp = side_plan(S, bn.rest.x1 - side_x) if side else dock_plan(S, S.action_col_w, bn.rest.w)
    lap = lock_lap(S, dp, v)
    badge_room = max(badge_up(S, dp) if v.get('new') and not ro else 0, lap)
    over_doors = S.gap + badge_room            # P2C-81 (b): the lock tooltip keeps no room of its own
    rsw = dp.w if side else S.action_col_w     # the reason line: over the doors, as wide as their row at the right foot
    rsh = reason_h(S, rsw, key) if ro and key else 0

    def split(foot):
        """The page the column is laid in, the doors' box and the reason line's box where the doors are fixed."""
        pg = bn.rest
        if not foot: return pg, None, None
        x = side_x if side else r05(pg.cx - dp.w / 2) if S.is_upright else pg.x
        fb = Box(x, pg.y1 - S.dock_pad - dp.h, dp.w, dp.h); y = fb.y - over_doors
        rsb = None
        if rsh: rsb = Box(x if side else r05(pg.cx - rsw / 2) if S.is_upright else pg.x, y - rsh, rsw, rsh); y = rsb.y - S.gap
        if side: return pg, fb, rsb            # the column keeps the page's height: the doors are not under it
        return Box(pg.x, pg.y, pg.w, y + S.dock_pad - pg.y), fb, rsb

    # 3. The rows of the column, top to bottom.
    form = {}; foot = side or ((not S.is_upright) and dp.w > S.action_col_w + 0.01)
    def plan(width, give=0):
        rows = []; d = dp
        acts = [(K('menu.main.level_select'), 'second2', {'icon': ICONS['level_select'], 'gold': gold_ls}),
                (K('menu.main.upgrades'), 'second', {'icon': ICONS['upgrades']})]
        lh = ls_h(S, width, v, gold_ls)
        step = w.buttons_step(S, [(width, [a]) for a in acts])
        # title 10: none on the upright phone. P2C-91 (b): a plate that wears an icon on a shape wears it there in every
        # state: where a second helper line makes LEVEL SELECT taller its rivets take more of the row (MEASURED on the
        # sideways phone: 73.6 pt at 74.5 high where 61.6 at 60), and the word takes the library's next step beside
        # the icon; the icon leaves only where no step of the word holds beside it (correction 15)
        icons = ((not S.is_upright) and step == 'icons'
                 and w.button_step(S, width, acts[0][0], 'second2', gold_ls, ICONS['level_select'], lh) is not None)
        form['icons'] = icons
        if lead == 'card':
            cp = P.card_plan(S, width, A, give); form['card'] = cp      # P2C-153 (b): give, the card's step
            rows.append(('card', cp.h, 0, lambda b: P.resume_card(S, b, A, cp, focus=ring('card'), state=dim)))
        elif lead == 'dead':                       # N15: dark, as high as its words need; it opens the panel of LR390
            rows.append(('card', P.dead_card_h(S, width), 0, lambda b: P.dead_card(S, b, focus=ring('card'))))
        elif lead == 'receipt':                    # M8: one plain line, no plate and no coin, in the room the card left
            rl = receipt_line(S); rh = rl.h(S, width)
            rows.append(('receipt', rh, 0, lambda b: rl.make(S, b, align='center', name='receipt line')))
        elif lead == 'victory':                    # P2-26, title 9, P2C-88: `main`, the gold face, capitals by its key, the seal at its left
            vw = width                             # Project Planner, 2:57 AM MT, Dec 2 (round 3's M1): the column's whole width on every shape, as RIDE and the card: the column's controls share their two edges
            rows.append(('victory', S.main_h, 0, lambda b: el_note(w.button(S, b.centre(w=vw), K('menu.main.view_victory'), 'main', icon=SEAL,
                                                                             focus=ring('victory'), name='VIEW VICTORY'), SEAL_NOTE)))
        rows.append(('level_select', lh, S.gap, lambda b: level_select(S, b, v, gold=gold_ls, icon=ICONS['level_select'] if icons else None,
                                                                       focus=ring('level_select'), state=dim)))
        rows.append(('upgrades', S.second_h, S.gap, lambda b: _mark(w.button(S, b, K('menu.main.upgrades'), 'second', state=dim,
                     icon=ICONS['upgrades'] if icons else None, focus=ring('upgrades'), name='UPGRADES'), ICONS['upgrades'] if icons else None)))
        if not foot:
            def make_docks(b, d=d):
                x = r05(page.cx - d.w / 2) if (S.is_upright and d.w > b.w + 0.01) else b.x     # the upright row wider than the column is centred on the page
                return docks(S, Box(x, b.y, d.w, d.h), d, v, ring=ring, dim=ro)
            rows.append(('doors', d.h, over_doors, make_docks))
        if ro and key and not foot:
            rows.append(('reason', reason_h(S, width, key), S.gap, lambda b: reason(S, b, key)))
        rows[0] = (rows[0][0], rows[0][1], 0, rows[0][3])
        return rows

    # What gives way where the column does not hold, in this order (P.arrange): the lettering's form; then the doors
    # leave the column for a fixed row at its foot (they stay in view, whole); then, P2C-153 (b), the Resume card's
    # two rows of build slots and the land's picture; only then the column scrolls (P2C-147 (j) at its foot).
    carded = lead == 'card'
    page, fb, rsb = split(foot)
    R = P.arrange(S, 'main', page, plan, band=band, wallet=wal)
    if R.scrolls and not foot:                     # the doors leave the column before it scrolls: they stay in view, whole
        foot = True; page, fb, rsb = split(foot)
        R = P.arrange(S, 'main', page, plan, band=band, wallet=wal)
    if R.scrolls and carded:                       # P2C-153 (b): the card gives way before anything scrolls
        forced = foot and not (side or ((not S.is_upright) and dp.w > S.action_col_w + 0.01))
        R = P.arrange(S, 'main', page, plan, band=band, wallet=wal, card=True)
        if forced and not R.scrolls:
            # Round 2, by sight (the computer at 150%): the doors left the column only because it scrolled; once the
            # card has given way they are tried in the column again, and they come back where the column then holds
            # them with the same form of the lettering and the same step of the card (nothing else gives for them)
            foot = False; pg2, fb2, rsb2 = split(foot)
            R2 = P.arrange(S, 'main', pg2, plan, band=band, wallet=wal, card=True)
            if (not R2.scrolls) and R2.give == R.give and R2.form == R.form: page, fb, rsb, R = pg2, fb2, rsb2, R2
            else: foot = True
    if lead == 'receipt' and not R.scrolls:
        # M8: the receipt stands in the room the card left, so LEVEL SELECT does not move where the column gives that room
        cp = P.card_plan(S, R.col.w, A); spare = R.col.h - R.total      # the whole card's height: the room it left
        grow = max(0, min(cp.h - R.rows[0][1], spare))
        if grow and R.hang:
            rl = receipt_line(S); rh = R.rows[0][1]
            R.rows[0] = ('receipt', rh + grow, 0, lambda b: rl.make(S, b.bottom(rh), align='center', name='receipt line'))
            R.total += grow
    show = [held] if held in ('upgrades', 'level_select') else []
    col = P.stack(S, R, plan, show=show)
    cells = dict(col.cells)

    # 4. The painting (owed), the rider in the look that is equipped (M5, M7), the lettering, the top row, the column.
    top = P.top_row(S, R.top, wallet=v['wallet'], back=S.name == 'computer')      # M6, S9: the computer draws Back
    room = P.rider_room(S, R, [col.els, fb, rsb])
    if side:                                   # P2C-81 (a): he stands whole over the doors' row (and what rides its top edge)
        # the room of a badge on the doors' top edge is kept in every state, so he is one size on every sideways view
        room = Box(room.x, room.y, room.w, max(0, (rsb.y if rsb else fb.y - r05(w.badge_h(S) / 2)) - S.pad_s - room.y))
    rid = P.rider(S, room, look=v.get('look'), top=S.is_upright, whole=side)
    form['rider'] = (rid[0].b.w / P.rider_w(S, room)) if rid else 0
    let = P.lettering(S, R.letter, R.lw, R.form)
    owed = P.owed_room(S, R, taken=R.top.x1 - top.wallet_x, avoid=P.boxes(rid, let.b, fb, rsb, col.els))
    scr.add(P.painting(S, owed), *rid)          # rid is empty where the rider has no room (P.rider)
    scr.add(let, top, *col.els)
    if foot:
        made, dc = docks(S, fb, dp, v, ring=ring, dim=ro); cells.update(dc); scr.add(*made)
        if ro and key: scr.add(reason(S, rsb, key))
    if tip:
        pressed = [c for n, c in col.cells.items() if n in CONTROLS]
        tp = lock_tip(S, cells[tip], K(LOCK[tip]), lap, over=pressed, page=bn.rest)
        if tp is None:                             # P2C-147 (g): both sides would cover a control: a notice over the stack
            stack_top = max(R.col.y if col.scrolls else bn.rest.y, min([c.y for c in pressed] + ([fb.y] if fb else [])))
            cb = Box(R.col.x, stack_top, R.col.w, 0)
            tp = lock_notice(S, K(LOCK[tip]), cb, bn.rest, pressed + [c for n, c in cells.items() if n in dict(doors())] + [top.gear]
                             + ([top.back] if top.back else []) + [Box(top.wallet_x, top.gear.y, top.gear.x - top.wallet_x, top.gear.h)],
                             f'lock notice {tip.upper()}')
            door = _find(list(col.els) + (made if foot else []), f'door {tip.upper()}')
            if door is not None: door['focus'] = True          # the tapped door keeps its focus ring while the notice shows
            form['tip'] = ('notice', tp.b.list(), cells[tip].list())
        else:
            form['tip'] = ('below' if tp.b.y > cells[tip].y else 'above', tp.b.list(), cells[tip].list())
        scr.add(tp)
    scr.add(bn)

    TRACE.append((m['id'], S.name, S.text_scale, dict(col=(r05(R.total), r05(R.col.h)), scrolls=col.scrolls, form=R.form, foot=foot, give=R.give,
                  cut=col.cut, foot_up=col.foot_up, rest=col.rest, lw=R.lw, named=getattr(R, 'named', None),
                  doors=[r05(x) for x in dp.widths], row=r05(dp.w), row_h=r05(dp.h), packs=four and getattr(dp, 'how', None), icons=dp.icons, step=dp.i, rider=round(form['rider'], 2),
                  rider_box=rid[0].b.list() if rid else None, fb=fb and fb.list(), tip=form.get('tip'), upg=col.cells['upgrades'].list())))

    # ---- what is proposed (WRITER.md: say it, do not decide in silence)
    d = dp
    scr.propose('The Title\'s painting is a marked placeholder and the rider is a layer of his own, whole in the room '
                'the lettering and the actions leave him: made smaller where a card stands, as painted (UI68-3_m2), never cut '
                f'by a card, and not under {P.RIDER_LEAST:g} of his size on the shape. Why: no clean painting exists, and Main '
                'shows the look that is equipped (M5, M7).')
    if (not S.is_upright) and not form['icons']:
        scr.propose('LEVEL SELECT and UPGRADES stand without their castle and swords in this state at this Text size (P2C-91 (b) '
                    'keeps them in every state). Why: no step of LEVEL SELECT\'s word holds beside its icon between the rivets of '
                    'the plate at the height its lines ask here (correction 15); the pair loses them together; no word is cut.')
    if foot and not side and d.w <= S.action_col_w + 0.01:
        scr.propose('The doors\' row is fixed at the column\'s foot here' + (' and the rows over it scroll' if col.scrolls else '') + '. Why: the column does not '
                    'hold ' + ('' if col.scrolls else 'with the doors in it ') + 'at this Text size; the three doors stay in view, whole, and nothing is set smaller.')
    if four:
        scr.propose('P2C-184 (b), (c), P2C-189 (a), as ruled: this is Main with packs, the second form: a fourth `dock` door, PACKS, after '
                    'STORE, STABLE and CODEX, which keep their places; the same plate and weight, never gold, never the first focus, no NEW '
                    'mark. Without packs Main is as its other moments show it. '
                    + {'row': f'The four doors hold in one row with their icons here ({d.w:g} wide, the library\'s count).',
                       'wide': f'The four doors stand in one row with their icons, {d.w:g} wide: the three as they stand without packs '
                               f'({d.widths[0]:g} each, their words at the size three doors take in the column) and PACKS at their right, as wide as '
                               f'each of them; the row is wider than the column ({S.action_col_w:g}) and runs from the column\'s left along the '
                               'page\'s foot, over the ground under the rider (ruled by the lead, 7:58 PM MT, Dec 1; it changes P2C-192 (f) in the '
                               'size of the four doors\' words only). Why: on one shape the doors\' words are one size with three doors and with '
                               'four, and the doors stay quieter than the buttons over them.',
                       'over': f'The four doors stand in one row, each with its icon over its word: with their icons beside their words they do not hold in one row; '
                               f'each door is {d.widths[0]:g} by {d.h:g}, every icon {over_icon_h(S):g} high, and the row is '
                               f'{d.h:g} high where three doors\' is {S.dock_h:g}.'}[d.how])
    elif side:
        scr.propose(f'P2C-81 (a), as ruled: the three doors are one row at the right foot, {d.w:g} pt from the rider\'s region\'s left '
                    f'to the page\'s right, each {d.widths[0]:g} pt; the rider stands whole over them at {form["rider"]:.2f} of his size on the shape. '
                    + ('With their icons\' seats the three do not hold in the row at any step the icons may keep (the library\'s count), '
                       'so they wear their words alone, the library\'s next step (correction 15).' if not d.icons else ''))
    if four: pass
    elif d.stack:
        scr.propose('The three doors stand one under the other here. Why: side by side they do not hold in this width at any '
                    'step of their words (the library\'s count, correction 15).')
    elif side:
        if not (d.icons and d.third):
            scr.propose(f'At this Text size the doors at the right foot stand {"with their icons, each as wide as its word asks" if d.icons else "without their icons"} '
                        f'(P2C-81 (a) asks a third of the row each, with the icon\'s seat). Why: the row is {d.w:g} pt and the '
                        'three words with their seats do not hold in thirds at any step of the library\'s count; no word is cut.')
    elif d.w > S.action_col_w + 0.01:
        scr.propose(f'The doors\' row is {d.w:g} pt wide, wider than the column ({S.action_col_w:g}): '
                    + ('the page\'s width, words alone, one step down. ' if S.is_upright else
                       'from the column\'s left along the page\'s foot, over the ground under the rider. ')
                    + 'Why: three `dock` plates side by side do not hold in the column (the library\'s count), and three stacked '
                      'doors cost two more rows of height; the doors keep one row and their full touch size.')
    elif not d.icons:
        scr.propose('The doors stand in the column without their icons on this shape. Why: with the icons the row does not '
                    'hold in the column at any step the icons may keep (correction 15); no door alone keeps a picture.')
    if R.form != P.forms(S, 'main')[0] and not band:
        scr.propose(f'On this shape and Text size the lettering stands {P.FORM_WORDS[R.form]}: '
                    f'in the form before it the column does not hold{", or the rider would fall under " + format(P.RIDER_KEEP, "g") + " of his size" if S.is_upright else ""}. '
                    f'Why: the lettering is the one thing on the page that is not pressed (P2-45\'s reasoning); no control '
                    f'changes its size, and the rider stands whole. P2C-147 (e): nothing of the crest lies behind a letter.')
    if getattr(R, 'named', None):
        scr.propose(f'P2C-147 (f), as ruled: the word\'s line stands beside the wallet, so the lettering\'s box ends S.pad_s before it and the '
                    f'word is laid {R.lw:g} pt wide (its named width is {R.named:g}). The wallet and the gear do not move.')
    if R.give:
        scr.propose(P.GIVE_WORDS[R.give])
    if not rid:
        scr.propose(f'The rider is left out on this view: the lettering and the actions leave him less than {P.RIDER_LEAST:g} of '
                    f'his size. Why: a rider cut at the chest by a card reads as a fault; the painting alone carries the view.')
    if col.scrolls:
        scr.propose('The action column scrolls on this shape and Text size; the rows keep their full sizes. Why: the plan '
                    'gives the sideways phone a "shorter scrolling action column" (SCREENS-menus.md line 495), and a row '
                    'squeezed under its touch size is worse than a short scroll.'
                    + (' P2C-153 (b): the Resume card has given way first and the column still does not hold.' if R.give else ''))
        if col.cut: scr.propose(P.cut_words(col))
    if lead == 'dead': scr.propose(P.DEAD_WHY)
    if st['view'] == 'gone':
        scr.propose('After DISCARD of a run this build cannot read, Main is the view of a profile with no saved run: no '
                    'card, no receipt, the wallet as it was (N15 point 6). Why: a receipt names an amount, and no '
                    'amount is shown anywhere for that run (LR390).')
    if v.get('locked'):
        scr.propose('A locked door keeps its place and its word and wears the lock; its lock line is in the tooltip '
                    'that opens when it is selected (LR243), one at a time. The tooltip keeps no room of its own (P2C-81 (b)). '
                    'Its side (P2C-111 (a), as P2C-147 (g) amends it): above the door where it covers no control; else below, where '
                    'it holds whole in the page; where both sides would cover a control the reason is not drawn by the door. Any tap, '
                    'on the tooltip too, or a move of the focus puts it away; a tap on it presses nothing under it.')
        if form.get('tip', ('',))[0] == 'notice':
            scr.propose('P2C-147 (g), as ruled: on this shape a tooltip above and below the locked door would both cover a control, so '
                        'the reason stands as a notice plate (`plate.notice`, sheet item 109) over the stack of controls, its foot S.gap '
                        'above the stack\'s top, centred on the column, over the rider: it covers art and never a control, has no pointer, '
                        'and the tapped door keeps its focus ring while it shows. Any tap puts it away and does what that tap would do. '
                        'The words are the door\'s lock line, unchanged.')
        if lap:
            scr.propose('On this shape a locked door wears words only and has no room for the padlock beside its word '
                        '(the library\'s w.button_holds says so), so the padlock rides the centre of the plate\'s top edge on '
                        'the library\'s badge, as NEW rides STORE\'s. Why: the word keeps its size and the door its width.')
    if ro:
        scr.propose('In a read-only second tab the Resume card, LEVEL SELECT, UPGRADES and STORE are dimmed; STABLE and CODEX '
                    'stay open and the focus goes to the first open entry (M33 dims starting, resuming and buying; looking is '
                    'harmless). ' + ('P2C-111 (b), as ruled: the banner of rule BN is the one reason line of rule DR here; the '
                    'sentence is not drawn a second time by the doors. P2C-111 (c): with a banner the column may scroll at 100%; '
                    'what goes under the fold is dimmed and cannot be pressed.' if S.banner else
                    'One reason line stands by the doors, on a plate (rule DR).'))
    return _unmark(scr.layout())
