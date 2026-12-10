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
        {'id': 'returning_resume_cannot_save_not_approved', 'entry': 'Launch, returning profile, Save A with a saved run, the browser refuses storage (exact rules H7, I1; OWED O2617)',
         'state': {'action': 'resume', 'banner': 'cannot_save'},
         'note': f'NOT APPROVED. PROPOSAL moment (not in the list; the pick of screens_helper_2, Dec 10, 2026, 9:03 AM MT, laid by '
                 f'floor reader 7): the banner `Progress cannot be saved` with Retry save and Export code, over the Title as '
                 f'`returning_resume` lays it: the Resume card first and MAIN MENU under it. H7 takes the saving alone; the ride '
                 f'kept is still what the Title points to first (I1). {lab}'},
        {'id': 'first_ride_other_tab_not_approved', 'entry': 'First launch, the game open in another tab (exact rules H6, I7; OWED O88)',
         'state': {'action': 'ride', 'banner': 'other_tab'}, 'off': True,
         'note': f'NOT APPROVED. PROPOSAL moment (not in the list; asked by G, 7:18 AM MT: a first launch opened in two tabs reaches '
                 f'it): the banner `Dusk Knight is open in another tab` with Take over, over the Title as `first_ride` lays it. RIDE is '
                 f'disabled (H6: "starting ... is disabled there"; rule DR, the kit\'s disabled plate) and keeps the focus (I7: a banner '
                 f'never steals focus); the banner is its reason line, as on Main\'s `second_tab` (P2C-111 (b)). {lab}'},
    ]


OFF = 'disabled'        # rule DR: the state of a control that cannot be used now (screens/main_menu.py OFF)


def build(mod, S, m):
    """mod.build; for a moment with `off`, the hero is laid by the module's own P.hero in the disabled state."""
    if not m.get('off'): return mod.build(S, m)
    real = mod.P.hero

    def hero(S_, box, words, **k):
        return real(S_, box, words, state=OFF, **k)
    mod.P.hero = hero
    try: return mod.build(S, m)
    finally: mod.P.hero = real
