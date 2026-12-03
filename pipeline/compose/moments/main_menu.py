"""The build's own moments of Main Menu, laid over the planning's module (screens/main_menu.py is not changed).

NOT APPROVED: Brandon has not seen them. Laid Dec 3, 2026 by screens_helper_2 (the composer lent by the lead's
mails of 5:22 and 6:11 AM MT) for OWED O88, "the storage banner on Main ... have no composed moment". Each is a
state the planning's module already lays (a view and rule BN's banner): no code of the module is changed.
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
    ]
