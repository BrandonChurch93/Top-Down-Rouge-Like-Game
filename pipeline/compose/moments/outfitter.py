"""The build's own moments of the Outfitter, laid over the planning's module (screens/outfitter.py is not changed).

NOT APPROVED: Brandon has not seen it. Laid Dec 3, 2026 by screens_helper_2 for OWED O76, "the Outfitter and the
Stable have no composed moment of a turn". The planning's module lays no turn, and no look is painted turned. The
library's own on_plinth takes `owed='TURNED'` (dk/widgets.py: "a word for what is owed: the placeholder at the
box's size"), the form the Store's `preview_turned` lays for a look. build() below gives that word to the
preview's figure; every other element of the module's build stands as the module lays it.

`locked_look_lord_not_approved`, the same day: the planning's list lays `locked_look_lord` (a look under a lord
not beaten: the lord's line and the place's line in the foot bar, M50) for the upright phone only. In the other
three windows the game's binder (src/ui/binders/outfitter.ts) has only `locked_look`, whose foot bar holds one
line: the lord is named and the place is not. more() asks the module for the state of `locked_look_lord` in
those three windows; build() is the module's own there.
"""
OWED = 'TURNED'         # the word on_plinth takes for a figure not painted turned (dk/widgets.py on_plinth)
BASE = 'owned_equip'
LORD = 'locked_look_lord'


def more(mod):
    base = next(m for m in mod.moments() if m['id'] == BASE)
    lord = next(m for m in mod.moments() if m['id'] == LORD)
    return [
        {'id': 'look_turned_not_approved', 'entry': 'Outfitter, the right turn arrow tapped once (OWED O76)',
         'state': dict(base['state']), 'turned': 1,
         'note': 'NOT APPROVED. PROPOSAL moment (not in the list): the Outfitter as `owned_equip` lays it, the look turned one step. No '
                 'look is painted turned: ART OWED, the placeholder `TURNED` (no kit part) at the figure\'s box on the plinth, the form the '
                 'Store\'s `preview_turned` lays. The frame, the arrows, the name plate, the tabs, the tiles and the foot bar stand as in '
                 '`owned_equip`.'},
        {'id': f'{LORD}_not_approved', 'entry': lord['entry'], 'state': dict(lord['state']),
         'shapes': [n for n in mod.shapes.NAMES if n not in lord.get('shapes', ())],
         'note': f'NOT APPROVED. PROPOSAL moment (not in the list): the state of `{LORD}` in the windows the list does not lay it for: '
                 'the look in focus under a lord not beaten, the lock lines in the foot bar (M50).'},
    ]


def build(mod, S, m):
    """mod.build, the preview's figure asked of the library as owed (the placeholder at the figure's box)."""
    if not m.get('turned'): return mod.build(S, m)
    real = mod.w.on_plinth

    def on_plinth(S_, rooms, pid, **k):
        if str(k.get('name', '')).startswith('preview art '): k['owed'] = OWED
        return real(S_, rooms, pid, **k)
    mod.w.on_plinth = on_plinth
    try: return mod.build(S, m)
    finally: mod.w.on_plinth = real
