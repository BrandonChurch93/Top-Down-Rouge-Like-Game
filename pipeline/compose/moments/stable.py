"""The build's own moments of the Stable, laid over the planning's module (screens/stable.py is not changed).

NOT APPROVED: Brandon has not seen it. Laid Dec 3, 2026 by screens_helper_2 for OWED O76, "the Outfitter and the
Stable have no composed moment of a turn". The planning's module lays no turn, and no mount is painted turned. The
Store's own `preview_turned` lays the library's placeholder `TURNED` in the look's place (store.py look_show: ART
OWED, no kit part). build() below lays that placeholder in the mount's own box, where the stall's turning gives
the mount's picture; every other element of the module's build stands as the module lays it.

The three `*_stepper_not_approved`, the same day: the horse cloth's row is a stepper once two cloths are owned
(M64), and the planning's module lays it from the state's `cloths`; its own fixture `horse_cloth_stepper` shows
it beside the mount ridden with no line previewed, and no other moment has it. With two cloths owned and a
mount under its lord in the stall, a mount won and not ridden, or a line previewed, the game's binder
(src/ui/binders/stable.ts) has only files whose row is the fact row: the cloth worn is told and cannot be
changed there. The stepper's row is taller than the fact row, so every part under it stands elsewhere and no
arrow is grafted. more() asks the module for those three moments of the list with the `cloths` of its own
fixture; build() is the module's own there.
"""
OWED = 'TURNED'         # the placeholder the Store's `preview_turned` lays (store.py look_show)
BASE = 'stall_save_a'
STEPPER = 'horse_cloth_stepper'                                   # the module's own fixture of two cloths owned
BESIDE = ('locked_mount', 'earned_mount', 'mutation_preview')    # the list's moments the binder shows a view on beside the mount ridden at rest


def more(mod):
    by = {m['id']: m for m in mod.moments()}
    base = by[BASE]; cloths = by[STEPPER]['state']['cloths']
    fx = 'NOT APPROVED. PROPOSAL moment (not in the list): layout fixture, values not modelled (rule FX): no checked save owns two cloths. '
    return [
        {'id': 'stall_turned_not_approved', 'entry': 'Stable, the right turn arrow tapped once (OWED O76)',
         'state': dict(base['state']), 'turned': 1,
         'note': 'NOT APPROVED. PROPOSAL moment (not in the list): the stall as `stall_save_a` lays it, the mount turned one step. No '
                 'mount is painted turned: ART OWED, the placeholder `TURNED` (no kit part) in the mount\'s own box, the one the Store\'s '
                 '`preview_turned` lays for a look. The arrows, the name plate, the tiles and the lines stand as in `stall_save_a`.'},
    ] + [
        {'id': f'{mid}_stepper_not_approved', 'entry': by[mid]['entry'] + ', with a second cloth owned',
         'state': dict(by[mid]['state'], cloths=cloths),
         'note': fx + f'The state of `{mid}` with the cloths of `{STEPPER}`: the cloth strip is a stepper among the cloths owned (M64), '
                      'at its first value; all else as the list\'s moment states it.',
         **({'shapes': by[mid]['shapes']} if 'shapes' in by[mid] else {})}
        for mid in BESIDE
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
