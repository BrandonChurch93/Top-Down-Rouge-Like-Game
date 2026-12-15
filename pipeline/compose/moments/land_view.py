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

THE RECORDS OF A LEVEL (O2012, the binder's half; laid Dec 10, 2026 by screens_helper_2; NOT APPROVED):
game-plan/GAME-PLAN-text.md l.424 (`menu.land.longest`: "left off until a run on that level has ended"), l.428
(`menu.land.best_lord`); SCREENS-menus.md l.188 (LR14), l.18 (LR68). The planning's list composes the line
`Longest survived` on save A after an Abandon (`level_after_abandon`: the lane is save A's own, so it is carried
as it is) and the best lord bar on the Weald's lord level alone (`lord_level_best_bar`: its lane is another
save's, of another land won to its ninth level, so it is NOT carried: see THE LANE above). The build composes
the two panels the game needs beside it, each over save A's lane, each a fixture of the layout:
  - `level_open_found_longest_not_approved`: the first level of the land that holds a weapon, open, with the
    found row and the line `Longest survived` (the clock is the planning's own of its save after an Abandon);
  - `level_open_lord_best_not_approved`: the land's lord level, open, with `Longest survived`, `Best lord
    fight` and its bar (the clock and the share are the planning's own of its save of two lord defeats).
The game's binder lays the save's own clock and share over them and closes a row the save has no record for.
STAND-IN (K): the planning's module lays the lord's bar on the kit's `bar.bestlord.track` (its BEST_TRACK, entry
3.27: pointed steel ends); the build's register (public/assets/ui/kit/register.json) holds no row of that name,
so a file that named it would paint no track. Until the kit holds the row the build's bar is laid on the track
the lord wears in his fight, `bar.boss.track` (LORD_TRACK), whose marks the module already borrows
(`bar.boss.notch`). Asked of the kit's builder Dec 10, 2026; when the row stands, LORD_TRACK goes and the 12
files are laid again.
"""
LORD_TRACK = 'bar.boss.track'                # STAND-IN (K) for the module's BEST_TRACK, see above
BASE = 'A'                                   # the save of the three moments carried (level_open, level_cleared, level_locked)


def _level(mod):
    """The first level of the base save's land that holds a weapon (the module's own table)."""
    return min(mod.LANDS[mod.SAVES[BASE]['land']]['found'])


LEFT_SAVE = 'A_left'                         # the planning's save after an Abandon: its one Longest survived
LORD_SAVE = 'B_weald'                        # the planning's save of two lord defeats: its lord level, its clock, its share


def _left_clock(mod):
    """The clock of the planning's own line `Longest survived` (its save after an Abandon holds one)."""
    (clock,) = mod.SAVES[LEFT_SAVE]['longest'].values()
    return clock


def _lord_level(mod):
    """The lord's level, as the planning's save of the lord defeats names it (the one level it holds a record of)."""
    (level,) = mod.SAVES[LORD_SAVE]['longest']
    return level


def more(mod):
    n = _level(mod)
    lord = _lord_level(mod)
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
        {'id': 'level_open_found_longest_not_approved', 'entry': f'Save A further on, Level {n} open and ridden, tap its seal',
         'state': {'save': BASE, 'level': n}, 'panel_open': n, 'panel_save': {'longest': {n: _left_clock(mod)}},
         'note': fx + f'The panel of Level {n} open, its weapon not revealed, a ride of it ended and not won: the found row, '
                      'FEATURED EVENT, the bosses, LENGTH and under it Longest survived (GAME-PLAN-text.md l.424, LR14), START.'},
        {'id': 'level_open_lord_best_not_approved', 'entry': f'Save A further on, Level {lord} open, the knight fell in the lord\'s ring, tap its seal',
         'state': {'save': BASE, 'level': lord}, 'panel_open': lord,
         'panel_save': {'longest': {lord: mod.SAVES[LORD_SAVE]['longest'][lord]}, 'best_lord': mod.SAVES[LORD_SAVE]['best_lord']},
         'note': fx.replace(f'Level {n}', f'Level {lord}') + f'The panel of the lord\'s Level {lord} open: FEATURED EVENT, the bosses, LENGTH, '
                 'Longest survived, Best lord fight and its bar (GAME-PLAN-text.md l.424, l.428; LR14, LR68), START.'},
    ]


def build(mod, S, m):
    """mod.build, its level panel given a save whose level to win is the moment's `panel_open`, with the records the
    moment names (`panel_save`); the lane keeps the save's own."""
    real = mod.level_panel

    def level_panel(S_, scr, P, land, sv, n, st):
        return real(S_, scr, P, land, dict(sv, open=m['panel_open'], **m.get('panel_save', {})), n, st)
    track = mod.BEST_TRACK
    mod.level_panel = level_panel; mod.BEST_TRACK = LORD_TRACK
    try: return mod.build(S, m)
    finally: mod.level_panel = real; mod.BEST_TRACK = track
