"""The build's own moments of the Title, laid over the planning's module (screens/title.py is not changed).

NOT APPROVED: Brandon has not seen them. Laid Dec 3, 2026 by screens_helper_2 (the composer lent by the lead's
mails of 5:22 and 6:11 AM MT) for OWED O88, "the other-tab notice on Title [has] no composed moment". Each is a
state the planning's module already lays (an action and rule BN's banner): no code of the module is changed.
"""


def more(mod):
    lab = mod.P.LETTERING_LABEL
    return [
        {'id': 'returning_other_tab_not_approved', 'entry': 'Launch, returning profile, the game open in another tab (exact rules H6; OWED O88)',
         'state': {'action': 'main', 'banner': 'other_tab'},
         'note': f'NOT APPROVED. PROPOSAL moment (not in the list): the banner `Dusk Knight is open in another tab` with Take over at the '
                 f'top of the design box, over the Title as `returning_main` lays it. MAIN MENU stays live: H6 lets the other tab view the '
                 f'last saved menu read-only. {lab}'},
        {'id': 'returning_cannot_save_not_approved', 'entry': 'Launch, returning profile, the browser refuses storage (exact rules H7)',
         'state': {'action': 'main', 'banner': 'cannot_save'},
         'note': f'NOT APPROVED. PROPOSAL moment (not in the list): the banner `Progress cannot be saved` with Retry save and Export code, '
                 f'over the Title as `returning_main` lays it; as `first_ride_cannot_save`, for a profile that is not fresh. {lab}'},
    ]
