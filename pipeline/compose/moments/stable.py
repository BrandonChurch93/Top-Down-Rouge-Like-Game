"""The build's own moment of the Stable, laid over the planning's module (screens/stable.py is not changed).

NOT APPROVED: Brandon has not seen it. Laid Dec 3, 2026 by screens_helper_2 for OWED O76, "the Outfitter and the
Stable have no composed moment of a turn". The planning's module lays no turn, and no mount is painted turned. The
Store's own `preview_turned` lays the library's placeholder `TURNED` in the look's place (store.py look_show: ART
OWED, no kit part). build() below lays that placeholder in the mount's own box, where the stall's turning gives
the mount's picture; every other element of the module's build stands as the module lays it.
"""
OWED = 'TURNED'         # the placeholder the Store's `preview_turned` lays (store.py look_show)
BASE = 'stall_save_a'


def more(mod):
    base = next(m for m in mod.moments() if m['id'] == BASE)
    return [
        {'id': 'stall_turned_not_approved', 'entry': 'Stable, the right turn arrow tapped once (OWED O76)',
         'state': dict(base['state']), 'turned': 1,
         'note': 'NOT APPROVED. PROPOSAL moment (not in the list): the stall as `stall_save_a` lays it, the mount turned one step. No '
                 'mount is painted turned: ART OWED, the placeholder `TURNED` (no kit part) in the mount\'s own box, the one the Store\'s '
                 '`preview_turned` lays for a look. The arrows, the name plate, the tiles and the lines stand as in `stall_save_a`.'},
    ]


def build(mod, S, m):
    """mod.build, the mount's picture in the stall giving its box to the library's placeholder."""
    if not m.get('turned'): return mod.build(S, m)
    real = mod.w.turning

    def turning(S_, *a, **k):
        t = real(S_, *a, **k)
        if t.art is not None:
            t[0] = mod.w.placeholder(S_, t.art, OWED)
            t[0]['note'] = 'ART OWED: no mount is painted turned; the placeholder stands in the mount\'s own box (not approved)'
        return t
    mod.w.turning = turning
    try: return mod.build(S, m)
    finally: mod.w.turning = real
