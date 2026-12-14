"""The build's own moments of Main Menu, laid over the planning's module (screens/main_menu.py is not changed).

NOT APPROVED: Brandon has not seen them. Laid Dec 3, 2026 by screens_helper_2 (the composer lent by the lead's
mails of 5:22 and 6:11 AM MT) for OWED O88, "the storage banner on Main ... have no composed moment". Each is a
state the planning's module already lays (a view and rule BN's banner): no code of the module is changed.
`other_tab_not_approved` (asked by G, 7:14 AM MT) is the early menu under the other tab's banner; build() below
gives its LEVEL SELECT the iron face.

Laid Dec 3, 2026, 8 AM MT (the lead's mail of 7:50 AM MT: "the two NOT LAID moments of Main, composed as not
approved"): a lock tip and VIEW VICTORY beside each of the two banners, six moments. Until them the binder showed
one of the two and not the other (three PICKS of an order in src/ui/binders/main_menu.ts `momentOf`).

Laid Dec 3, 2026, 10:45 AM MT (the lead's ruling of 10:41 AM MT, a PICK, told by G at 10:42): `view_victory_not_approved`
is the planning's `view_victory` in the planning's own state, nothing added. The planning's 12 files name the seal
of VIEW VICTORY by a file of the kit (`references/kit/parts/redraw/seal.seal.png`), which the game cannot load; a
file laid by lay.py names the kit's row (`seal`) instead. The planning's 12 stay byte for byte as they are.

Laid Dec 10, 2026 (row O2418; RULE 24, my pick inside the lent composer): the menu with no ride saved and no
presentation owed while the Store holds a new thing, six moments (`*_new_not_approved`): the menu alone and each
lock tip, under no banner and under the storage banner. The planning lays NEW on STORE only in the views of a
kept ride and of VIEW VICTORY (its VIEWS: `new=True` on `saved`, `victory` and their kin, none on `early`), so a
Main at rest had no file with the badge's room: the module keeps that room over the doors' row only where the
view says `new` (screens/main_menu.py, `badge_room`), and a badge laid on a file without it stands on UPGRADES
(computer, iPad). The view here is the module's own `early` told `new`, handed to it for the build and taken
back: no code of the module is changed. Under the other tab's banner the module lays no NEW (its line "a STORE
that cannot be opened carries no NEW"), so no moment is laid there.

Laid Dec 10, 2026 (row O2618; RULE 24, my pick inside the lent composer): the planning's `saved_unreadable` (its
view `unread`, the dark card of N15 and LR390) under each of the two banners, two moments. The planning lays the
dark card under no banner, so a ride the build cannot read had no file of Main under one, and the gold card of
the file's own ride stood for it. Each is the module's own view and rule BN's banner: no code of the module is changed.
"""


def more(mod):
    return [
        {'id': 'cannot_save_not_approved', 'entry': 'The early menu, storage refuses a write (exact rules H7; OWED O88)',
         'state': {'view': 'early', 'banner': 'cannot_save'},
         'note': 'NOT APPROVED. PROPOSAL moment (not in the list): the banner `Progress cannot be saved` with Retry save and Export code '
                 'at the top of the page, over the early menu as `early_locked` lays it. Nothing is dimmed: H7 keeps the game playing in '
                 'memory. PICK of the view: storage refused from the launch leaves no saved run, so the early menu is the first Main under it.'},
        {'id': 'cannot_save_saved_not_approved', 'entry': 'Save A, a run saved, then storage refuses a write (exact rules H7; OWED O88)',
         'state': {'view': 'saved', 'banner': 'cannot_save'},
         'note': 'NOT APPROVED. PROPOSAL moment (not in the list): the same banner over Main as `saved` lays it, the last good save kept '
                 '(H7: "retain the last known good save"). Nothing is dimmed.'},
        {'id': 'other_tab_not_approved', 'entry': 'The early menu, the game open in another tab (exact rules H6; OWED O88)',
         'state': {'view': 'early', 'banner': 'other_tab', 'read_only': True, 'read_only_line': 'menu.save.other_tab'},
         'note': 'NOT APPROVED. PROPOSAL moment (not in the list): the banner `Dusk Knight is open in another tab` with Take over, over '
                 'the early menu, read-only as `second_tab` lays Save A (rule BN, rule DR; P2C-111 (b): the banner is the one reason '
                 'line). For a profile with no ride saved: `second_tab` shows the saved ride\'s card. PICK: LEVEL SELECT, which cannot be '
                 'used here, wears the iron face and not the gold one (the module\'s gold face has dark ink, unreadable on the disabled '
                 'plate: 1.15 to 1 measured); the one gold control is Take over.'},
        *[{'id': f'cannot_save_tooltip{end}_not_approved',
           'entry': f'The early menu, storage refuses a write, the locked {door.capitalize()} selected (exact rules H7, I3)',
           'state': {'view': 'early', 'banner': 'cannot_save', 'tip': door},
           'note': f'NOT APPROVED. PROPOSAL moment (not in the list): `cannot_save_not_approved` with the lock tooltip of {door.capitalize()} '
                   f'open, as `{twin}` lays it without the banner. The tooltip is placed in the page under the banner (rule BN keeps the '
                   'banner clear) and covers no control; where both sides would cover one, the notice of P2C-147 (g).'}
          for door, end, twin in TIPS],
        *[{'id': f'other_tab_tooltip{end}_not_approved',
           'entry': f'The early menu, the game open in another tab, the locked {door.capitalize()} selected (exact rules H6, I3)',
           'state': {'view': 'early', 'banner': 'other_tab', 'read_only': True, 'read_only_line': 'menu.save.other_tab', 'tip': door},
           'note': f'NOT APPROVED. PROPOSAL moment (not in the list): `other_tab_not_approved` with the lock tooltip of {door.capitalize()} '
                   'open. PICK (H6, "can view the last saved menu and settings read-only"; P2C-189 (d), "looking stays open"): a locked '
                   'door still tells why it is locked in a read-only tab.'}
          for door, end, twin in TIPS],
        *[{'id': f'{under}{what}_new{MARK}',
           'entry': f'{entry}, a thing of the Store not yet seen (LEAD-RULINGS.md LR430; row O2418)',
           'state': {'view': NEW_VIEW, **state},
           'note': f'NOT APPROVED. PROPOSAL moment (not in the list): `{twin}` with the gold NEW across STORE\'s top edge, as `saved` '
                   'and `view_victory` lay it, and the room the module keeps over the doors\' row for it. LR430 (2): the badge '
                   'stands "on Main\'s entry to that screen"; SCREENS-menus.md l.113: "gold `NEW` over Store". Nothing else differs.'}
          for under, what, entry, state, twin in NEW_ON],
        {'id': 'view_victory_not_approved',
         'entry': 'Save B after the first lord clear, the reveal not yet seen (the planning\'s `view_victory`, its seal named by the kit\'s row)',
         'state': {'view': 'victory'},
         'note': 'NOT APPROVED. The planning\'s `view_victory` laid again in its own state: equal to it but for the icon of View '
                 'victory, named by the kit\'s row `seal` and not by the path of the kit\'s file (and for the name of the moment).'},
        {'id': 'cannot_save_view_victory_not_approved',
         'entry': 'Save B after the first lord clear, the reveal not yet seen, then storage refuses a write (exact rules F6, H7)',
         'state': {'view': 'victory', 'banner': 'cannot_save'},
         'note': 'NOT APPROVED. PROPOSAL moment (not in the list): `view_victory` under the banner `Progress cannot be saved`. Nothing is '
                 'dimmed: H7 keeps the game playing in memory, and View victory is the gold control (P2-26).'},
        {'id': 'other_tab_view_victory_not_approved',
         'entry': 'Save B after the first lord clear, the reveal not yet seen, the game open in another tab (exact rules F6, H6)',
         'state': {'view': 'victory', 'banner': 'other_tab', 'read_only': True, 'read_only_line': 'menu.save.other_tab'},
         'note': 'NOT APPROVED. PROPOSAL moment (not in the list): `view_victory` read-only under the other tab\'s banner. PICK (H6 names '
                 '"starting, resuming, buying ..." and not the reveal; F6: its Next "plays the mount reveal, then opens the revealed '
                 'land"): View victory is shown and cannot be used here, as the Resume card of `second_tab` is, for seeing the reveal '
                 'through changes the profile, which this tab cannot write. The banner is its one reason line (P2C-111 (b)); the one '
                 'gold control is Take over.'},
        {'id': 'cannot_save_unreadable_not_approved',
         'entry': 'Save A, a saved run this build cannot read, then storage refuses a write (exact rules H7, H9; row O2618)',
         'state': {'view': 'unread', 'banner': 'cannot_save'},
         'note': 'NOT APPROVED. PROPOSAL moment (not in the list): the planning\'s `saved_unreadable` (the dark card of N15, LR390) '
                 'under the banner `Progress cannot be saved`, as `cannot_save_saved_not_approved` lays the gold card under it. '
                 'Nothing is dimmed (H7). Until it stood, a ride that cannot be read was shown under this banner as the ride of '
                 'the file\'s own composing.'},
        {'id': 'other_tab_unreadable_not_approved',
         'entry': 'Save A, a saved run this build cannot read, the game open in another tab (exact rules H6, H9; row O2618)',
         'state': {'view': 'unread', 'banner': 'other_tab', 'read_only': True, 'read_only_line': 'menu.save.other_tab'},
         'note': 'NOT APPROVED. PROPOSAL moment (not in the list): the planning\'s `saved_unreadable` read-only under the other '
                 'tab\'s banner, as `second_tab` lays the gold card. PICK (rule 24; H6 names \"starting, resuming, buying ...\"; '
                 'the panel the card opens offers DISCARD RUN, a write this tab cannot make): the dark card is shown and cannot '
                 'be used here, in rule DR\'s state, as the Resume card of `second_tab` is. The banner is its one reason line '
                 '(P2C-111 (b)); the one gold control is Take over.'},
    ]


# The locked doors: (the door, the end of its moment's id, the planning's moment that lays its tooltip without a banner)
TIPS = (('stable', '', 'locked_row_tooltip'), ('codex', '_codex', 'locked_row_tooltip_codex'))
VICTORY = 'VIEW VICTORY'      # the name the module gives the button (screens/main_menu.py l.597)
MARK = '_not_approved'
DEAD = 'Resume card, unreadable run'      # the name the module gives the dark card (screens/_title_parts.py, dead_card())
# The early menu with a thing of the Store not yet seen: the module's view `early`, told `new` (its own key, read at
# `doors()` for the badge and at `badge_room` for the room over the doors' row). Handed to the module in build().
NEW_VIEW = 'early_new'
BADGE = 'NEW badge'           # the name the module gives the badge (screens/main_menu.py, docks())
STORE_DOOR, STABLE_DOOR = 'store', 'stable'       # the doors' own names in the module (doors(); docks() returns their boxes by them)
# (the banner's part of the id, the tip's, the entry, the state beside the view, the twin that lays it without NEW)
NEW_ON = (
    ('early', '', 'The early menu', {}, 'early_locked'),
    *[('', f'tooltip{end}', f'The early menu, the locked {door.capitalize()} selected', {'tip': door}, twin) for door, end, twin in TIPS],
    ('cannot_save', '', 'The early menu, storage refuses a write', {'banner': 'cannot_save'}, 'cannot_save_not_approved'),
    *[('cannot_save_', f'tooltip{end}', f'The early menu, storage refuses a write, the locked {door.capitalize()} selected',
       {'banner': 'cannot_save', 'tip': door}, f'cannot_save_tooltip{end}_not_approved') for door, end, _ in TIPS],
)


def _plate(mod, tip):
    """The plate of a tooltip, as the module's lock_tip() reads it: the first child's box, in the page."""
    c = tip['children'][0]['box']; return mod.Box(tip.b.x + c[0], tip.b.y + c[1], c[2], c[3])


def _laps(a, b):
    """Whether two boxes lie on one another, by the module's own measure (lock_tip(), `hits`)."""
    return min(a.x1, b.x1) > max(a.x, b.x) + 0.01 and min(a.y1, b.y1) > max(a.y, b.y) + 0.01


def build(mod, S, m):
    """mod.build; where the page is read-only, LEVEL SELECT is laid by the module's own level_select with its iron
    face (no planning moment lays the gold face disabled, and the composer's own measure tells it a MISS), and View
    victory by the library's own button in rule DR's state: the module hands that button no state.
    The view of NEW_VIEW: the module's lock tooltip is told the NEW badge with the controls it may not cover (the
    module lays no tooltip beside a NEW, so its lock_tip() knows the column's pressed rows alone, and on the
    sideways phone the tooltip over Stable lay on the badge: MEASURED by tests/ui/binders/main_menu.test.ts, the
    lock notice's case). Where the module's own tooltip lies on no badge it stands as the module lays it. PICK
    (rule 24) where it lies on one: the tooltip is asked for in the page's room beside the badge, S.gap clear of
    it, so that it stays by its door; where the library holds none there, the module's own answer follows: the
    other side, else the notice of P2C-147 (g)."""
    if m['state']['view'] == NEW_VIEW and NEW_VIEW not in mod.VIEWS:      # the module's own `early`, told `new`, for this build alone
        mod.VIEWS[NEW_VIEW] = dict(mod.VIEWS['early'], new=True)
        docks, lock_tip = mod.docks, mod.lock_tip; badge = []; place = []

        def docks_(*a, **k):
            made, dc = docks(*a, **k); found = mod._find(made, BADGE)
            badge[:] = [found.b] if found is not None else []
            # PICK O3742-1 (game-plan/SCREENS-menus.md l.576 speaks of a control under the tooltip, LEAD-RULINGS.md LR430
            # (2) of where a badge stands; of a badge the binder lays under a tooltip laid here neither says a word):
            # the tooltip is kept clear also of the place STABLE's badge takes when the Stable holds a new mount: the
            # file's own badge carried from STORE's door to STABLE's, as far in from the door's right side and as high
            # over it (src/ui/binders/main_menu.ts `layStableBadge`, its PICK O2722-1). Not for STABLE's own tooltip
            # (a Stable that is locked holds no new mount: the place lies on that door). To undo: `place` stays empty.
            here, there = dc.get(STORE_DOOR), dc.get(STABLE_DOOR)
            place[:] = [mod.Box(found.b.x + there.x1 - here.x1, found.b.y + there.y - here.y, found.b.w, found.b.h)] if all(x is not None for x in (found, here, there)) else []
            return made, dc

        def lock_tip_(S_, door, words, lap=0, over=(), page=None):
            spots = badge + [p for p in place if not _laps(p, door)]
            pg = page or S_.box; kept = list(over) + spots
            tip = lock_tip(S_, door, words, lap, over=over, page=page)       # the module's own, where it lies on no badge
            if tip is None or not any(_laps(_plate(mod, tip), b) for b in spots): return tip
            for b in spots:           # else beside the badge: the page's room from the badge's far side, S.gap clear of it
                side = mod.Box(b.x1 + S_.gap, pg.y, pg.x1 - b.x1 - S_.gap, pg.h) if b.cx < door.cx else mod.Box(pg.x, pg.y, b.x - S_.gap - pg.x, pg.h)
                tip = lock_tip(S_, door, words, lap, over=kept, page=side)
                if tip is not None: return tip
            return lock_tip(S_, door, words, lap, over=kept, page=pg)
        mod.docks, mod.lock_tip = docks_, lock_tip_
        try: return build(mod, S, m)
        finally:
            del mod.VIEWS[NEW_VIEW]; mod.docks, mod.lock_tip = docks, lock_tip
    if not m['state'].get('read_only'): return mod.build(S, m)
    real = mod.level_select; lib = mod.w; button = lib.button

    def level_select(S_, box, v, *, gold, **k):
        return real(S_, box, v, gold=gold and k.get('state') != mod.OFF, **k)

    class Lib:
        """The module's library, its button told the state of View victory; every other name is the library's own."""
        def __getattr__(self, name): return getattr(lib, name)

        @staticmethod
        def button(S_, box, words, kind, *a, **k):
            if k.get('name') == VICTORY: k['state'] = mod.OFF
            return button(S_, box, words, kind, *a, **k)
    mod.level_select = level_select; mod.w = Lib()
    try: lay = mod.build(S, m)
    finally: mod.level_select = real; mod.w = lib
    # The dark card of a run that cannot be read (the module's `dead_card`, which is handed no state): in a tab that
    # reads only it is shut as the gold card of `second_tab` is, the card and its two lines in rule DR's state.
    def shut(elements):          # the card stands on the page, or in the column that scrolls (the sideways phone at the wider texts)
        for card in elements:
            if card.get('name') != DEAD: shut(card.get('children', [])); continue
            card['state'] = mod.OFF
            for kid in card.get('children', []):
                if 'text_key' in kid: kid['state'] = mod.OFF
    shut(lay['elements'])
    return lay
