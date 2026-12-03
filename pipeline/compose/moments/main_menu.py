"""The build's own moments of Main Menu, laid over the planning's module (screens/main_menu.py is not changed).

NOT APPROVED: Brandon has not seen them. Laid Dec 3, 2026 by screens_helper_2 (the composer lent by the lead's
mails of 5:22 and 6:11 AM MT) for OWED O88, "the storage banner on Main ... have no composed moment". Each is a
state the planning's module already lays (a view and rule BN's banner): no code of the module is changed.
`other_tab_not_approved` (asked by G, 7:14 AM MT) is the early menu under the other tab's banner; build() below
gives its LEVEL SELECT the iron face.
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
    ]


def build(mod, S, m):
    """mod.build; where the page is read-only, LEVEL SELECT is laid by the module's own level_select with its iron
    face: no planning moment lays the gold face disabled, and the composer's own measure tells it a MISS."""
    if not m['state'].get('read_only'): return mod.build(S, m)
    real = mod.level_select

    def level_select(S_, box, v, *, gold, **k):
        return real(S_, box, v, gold=gold and k.get('state') != mod.OFF, **k)
    mod.level_select = level_select
    try: return mod.build(S, m)
    finally: mod.level_select = real

