"""The build's own moments of the Land view, laid over the planning's module (screens/land_view.py is not changed).

NOT APPROVED: Brandon has not seen them. Laid Dec 8, 2026 by screens_helper_2 for O2011 (the found weapon's row
of the level panel), by the lead's ruling of Dec 8, 2026, 5:56 AM MT: "you compose the two moments
level_open_found_not_approved and level_cleared_found_not_approved by the builds own way".

game-plan/GAME-PLAN-text.md l.430 (`menu.land.found_hint`): "A found weapon is told by this row with the seal's
badge, then by `menu.land.found_named` once revealed, on every level that holds one". The planning's module lays
the row on any level that holds a weapon (panel_rows), and its list composes it under a lock only
(`level_locked`: save A, Level 5) and on a save that has revealed its weapons (`found_mark_revealed`, the
weapon's own picture on the seals and the row). So the game's binder (src/ui/binders/land_view.ts) has the row
on a locked level and on no other: a level that holds a weapon says nothing of it once it is open or cleared.

more() below asks the module for the panel of the first level of save A's land that holds a weapon, once as
an open level and once as a cleared one, the weapon not revealed: the row with the find hint and the dark shape.
THE LANE IS SAVE A'S OWN, as in the three files carried (Level 4 the level to win, the ring on the level picked,
as `level_locked` lays it): the binder lays the save's own lane over a file's (bindLane), and a file whose lane
was composed for another level to win would show another fog when the player picks another seal. So build()
gives the module's level panel, and nothing else, a save A that stands one level or two further on; every
element is the module's own. No checked save shows such a panel over such a lane: a fixture of the layout.
The row once the weapon is revealed (`menu.land.found_named`, the weapon's own icon, LR418) is not laid here:
the lead's ruling of the same mail, "found_hint ONLY NOW".
"""
BASE = 'A'                                   # the save of the three moments carried (level_open, level_cleared, level_locked)


def _level(mod):
    """The first level of the base save's land that holds a weapon (the module's own table)."""
    return min(mod.LANDS[mod.SAVES[BASE]['land']]['found'])


def more(mod):
    n = _level(mod)
    fx = ('NOT APPROVED. PROPOSAL moment (not in the list): layout fixture, values not modelled (rule FX): the lane is save '
          f"A's as the list lays it, the panel is of a save A that stands on Level {n}. ")
    return [
        {'id': 'level_open_found_not_approved', 'entry': f'Save A further on, Level {n} open, tap its seal',
         'state': {'save': BASE, 'level': n}, 'panel_open': n,
         'note': fx + f'The panel of Level {n} open, its weapon not revealed: the found row with the find hint and the dark shape '
                      'over FEATURED EVENT (GAME-PLAN-text.md l.430), START.'},
        {'id': 'level_cleared_found_not_approved', 'entry': f'Save A further on, Level {n} cleared, tap its seal',
         'state': {'save': BASE, 'level': n}, 'panel_open': n + 1,
         'note': fx + f'The panel of Level {n} cleared, its weapon not revealed: Cleared, then the found row with the find hint and '
                      'the dark shape (GAME-PLAN-text.md l.430), START.'},
    ]


def build(mod, S, m):
    """mod.build, its level panel given a save whose level to win is the moment's `panel_open`; the lane keeps the save's own."""
    real = mod.level_panel

    def level_panel(S_, scr, P, land, sv, n, st):
        return real(S_, scr, P, land, dict(sv, open=m['panel_open']), n, st)
    mod.level_panel = level_panel
    try: return mod.build(S, m)
    finally: mod.level_panel = real
