"""The build's own moments of the Victory, laid over the planning's module (screens/victory.py is not changed).

NOT APPROVED: Brandon has not seen them. Laid Dec 11, 2026 by screens_helper_2 for the keeper's rows O3019 and
O3042 (pipeline/compose/banner_room.py, where the fault and the cure are written).

WHERE THE BANNER STANDS: at the top of the design box (rule BN, LR365), the place the game's law holds it in over
a prompt: the results stand on the settled field with no HUD (P2-14), so nothing is above it.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))       # pipeline/compose/, for banner_room.py
import banner_room

WHY = 'the module\'s own order run for that room; the banner at the top of the design box (rule BN, LR365).'


def more(mod): return banner_room.moments(mod, WHY)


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
