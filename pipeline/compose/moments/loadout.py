"""The build's own moment of the Loadout, laid over the planning's module (screens/loadout.py is not changed).

NOT APPROVED: Brandon has not seen it. Laid Dec 11, 2026 by screens_helper_2 for floor reader 1's red (d) of the
keeper's row of rev 278 (tests/ui/binders/loadout-turn-shown.test.ts): "the Loadout shows no turned figure". The
plan turns the figure on the Loadout as on the Store, the Outfitter and the Stable (game-plan/GAME-PLAN-settings.md
l.249, l.295; game-plan/SCREENS-menus.md l.529); the planning's module lays no turn, and no rider is painted
turned. The Store's own `preview_turned` lays the library's placeholder `TURNED` in the look's place (store.py
look_show: ART OWED, no kit part). build() below lays that placeholder in the figure's own box, where the
preview's turning gives the figure's picture, as moments/stable.py does for the mount in its stall; every other
element of the module's build stands as the module lays it.
"""
OWED = 'TURNED'         # the placeholder the Store's `preview_turned` lays (store.py look_show)
BASE = 'save_a'


def more(mod):
    by = {m['id']: m for m in mod.moments()}
    base = by[BASE]
    return [
        {'id': 'ride_turned_not_approved', 'entry': 'Loadout, the right turn arrow tapped once (rev 278, thing (d))',
         'state': dict(base['state']), 'turned': 1,
         'note': 'NOT APPROVED. PROPOSAL moment (not in the list): the Loadout as `save_a` lays it, the figure turned one step. No '
                 'rider is painted turned: ART OWED, the placeholder `TURNED` (no kit part) in the figure\'s own box, the one the '
                 'Store\'s `preview_turned` lays for a look. The arrows, the plinth, the tiles and the lines stand as in `save_a`.',
         **({'shapes': base['shapes']} if 'shapes' in base else {})},
    ]


def build(mod, S, m):
    """mod.build, the figure's picture on the plinth giving its box to the library's placeholder."""
    if not m.get('turned'): return mod.build(S, m)
    real = mod.w.turning

    def turning(S_, *a, **k):
        t = real(S_, *a, **k)
        if t.art is not None:
            t[0] = mod.w.placeholder(S_, t.art, OWED)
            t[0]['note'] = 'ART OWED: no rider is painted turned; the placeholder stands in the figure\'s own box (not approved)'
        return t
    mod.w.turning = turning
    try: return mod.build(S, m)
    finally: mod.w.turning = real
