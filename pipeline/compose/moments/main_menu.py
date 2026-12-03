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
    ]


# The locked doors: (the door, the end of its moment's id, the planning's moment that lays its tooltip without a banner)
TIPS = (('stable', '', 'locked_row_tooltip'), ('codex', '_codex', 'locked_row_tooltip_codex'))
VICTORY = 'VIEW VICTORY'      # the name the module gives the button (screens/main_menu.py l.597)


def build(mod, S, m):
    """mod.build; where the page is read-only, LEVEL SELECT is laid by the module's own level_select with its iron
    face (no planning moment lays the gold face disabled, and the composer's own measure tells it a MISS), and View
    victory by the library's own button in rule DR's state: the module hands that button no state."""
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
    try: return mod.build(S, m)
    finally: mod.level_select = real; mod.w = lib
