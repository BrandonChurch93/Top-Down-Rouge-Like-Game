"""The build's own moments of the Defeat, laid over the planning's module (screens/defeat.py is not changed).

NOT APPROVED: Brandon has not seen them. Laid Dec 11, 2026 by screens_helper_2 for the keeper's rows O3019 and
O3042 (pipeline/compose/banner_room.py, where the fault and the cure are written).

WHERE THE BANNER STANDS: at the top of the design box (rule BN, LR365), the place the game's law holds it in over
a prompt: the results stand on the settled field with no HUD (P2-14), so nothing is above it.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))       # pipeline/compose/, for banner_room.py
import banner_room

WHY = 'the module\'s own order run for that room; the banner at the top of the design box (rule BN, LR365).'


# ---- THE DEEDS' LINES AND THE LOOK WON ON A DEFEAT (the keeper's row O1789; floor reader 3's red 7d13bbf2)
# game-plan/GAME-PLAN-systems.md l.531: a deed's count shows "as a line on Results when it moves"; game-plan/
# SCREENS-run.md l.861: the Defeat's strip of things won stands "as on Victory, with any `Look won: {look}` line
# (LR371)"; l.822: the deeds' lines "are detail: all of them, no cap, in `small`, after the gold lines, in the rows
# that scroll". The planning's module lays both (its states `detail` and `won`, screens/victory.py) and holds no
# moment of the Defeat with either. PICK (rule 24 (1)): the planning's own moment `defeat_standard` with the sample
# of its own moment `victory_achievement_lines` (its two deeds, its look), by the module's own order, no line of
# it changed. The binder (src/ui/binders/results.ts) takes the row of a deed's line from the first and the strip
# with a look from the second. Undo: the two names here and in src/ui/layouts/CARRY.json.
SAID = 'defeat_standard'                       # the planning's moment the two are laid over
SAMPLE = 'victory_achievement_lines'           # the planning's moment whose deeds and look they show
DEEDS = 'defeat_deed_lines' + banner_room.MARK
LOOK = 'defeat_look_won' + banner_room.MARK


def settled(mod):
    """The two moments of a Defeat that settled a deed: its count's lines; the look it paid."""
    from screens import victory
    base = next(m for m in mod.moments() if m['id'] == SAID)
    sample = next(m for m in victory.moments() if m['id'] == SAMPLE)['state']
    told = lambda what: f'NOT APPROVED. The planning\'s moment `{SAID}` with {what} of the planning\'s moment `{SAMPLE}` (row O1789), by the module\'s own order.'
    return [dict(base, id=DEEDS, of=SAID, state=dict(base['state'], detail=sample['detail']), note=told('the deeds\' lines')),
            dict(base, id=LOOK, of=SAID, state=dict(base['state'], won=sample['won']), note=told('the look won'))]


# ---- THE STRIP ON EVERY MOMENT THE ROAD NAMES, AND IN THE ROOM UNDER THE SAVE'S BANNER (the keeper's row O3331)
# game-plan/SCREENS-run.md l.822: the things won "stand in one strip directly under the title and the header's
# values ... They are never in the scrolling rows"; l.861: on the Defeat "as on Victory, with any `Look won:
# {look}` line (LR371)". The road names three moments more of a Defeat (src/ui/flow.ts; src/ui/binders/results.ts
# `ringMoment`): inside a boss's ring, inside a lord's, with a weapon revealed. A deed is made whole on any of them
# (a count's deed, in the fight itself), and its look had no strip there: the binder said it in the rows that
# scroll. Nor had any strip's form a file in the room under the save's banner.
# PICK (rule 24 (1)): each of those three moments, as the planning lays it, with the look of `SAMPLE` in its strip
# (`<moment>_won_1`; beside the weapon revealed, whose strip holds two lines of its own), by the module's own
# order, no line of it changed; and every strip's form of the Defeat once under each banner, the module handed the
# lower room as for the road's moments. ONE thing more and no further: a Defeat wins no mount and no land, and the
# look of one deed is what the planning's own sample shows. Undo: `RINGS`, `strips` and their names in
# src/ui/layouts/CARRY.json.
RINGS = ('defeat_boss_ring', 'defeat_lord_ring', 'defeat_weapon_revealed')       # the road's moments beside `SAID`
WON = lambda over, n: f'{over}_won_{n}' + banner_room.MARK


def strips(mod):
    """The strips' forms of a Defeat: the look won over `SAID` (`LOOK`, row O1789) and over each of `RINGS`."""
    from screens import victory
    of = lambda mid: next(m for m in mod.moments() if m['id'] == mid)
    sample = next(m for m in victory.moments() if m['id'] == SAMPLE)['state']
    told = lambda over: f'NOT APPROVED. The planning\'s moment `{over}` with the look won of the planning\'s moment `{SAMPLE}` (row O3331), by the module\'s own order.'
    first = [m for m in settled(mod) if m['id'] == LOOK]
    return first + [dict(of(over), id=WON(over, 1), of=over, state=dict(of(over)['state'], won=of(over)['state'].get('won', []) + sample['won']), note=told(over)) for over in RINGS]


def more(mod):
    forms = strips(mod)
    return banner_room.moments(mod, WHY) + [m for m in settled(mod) if m['id'] != LOOK] + forms + banner_room.under(forms, WHY)


STATS = 'stat plate '                          # how the files begin the names of the three stats
BOXES = 'gold box '                            # and the name of the gold's box, where the two boxes stand side by side
STEP = ('PICK (rule 24 (1); row O3042): HERE the module does lay the panel in that room, by its last step: the three stats go into '
        'the one list of the two boxes, and scroll away. The head pays first, in the library\'s own order (the rule, then the seal); '
        'where the stats are in that list whatever the head gives, the head stays given up and the room is the list\'s. '
        'Undo: the two words `holds` and `short` in pipeline/compose/moments/ of this screen.')


def holds(lay):
    """False where a window of the layout holds the three stats with the two boxes: the module's last step."""
    names = [[k.get('name', '') for k in e.get('children', [])] for e in lay['elements'] if e.get('clip')]
    return not any(any(n.startswith(STATS) for n in ks) and any(n.startswith(BOXES) for n in ks) for ks in names)


def build(mod, S, m): return banner_room.build(mod, S, m, holds=holds, short=STEP) if 'banner' in m else mod.build(S, m)
