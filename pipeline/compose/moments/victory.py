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


# ---- WHAT A VICTORY'S SETTLEMENT WON AND MOVED (the keeper's row O1789; floor reader 3's red dfc6322f)
# game-plan/SCREENS-run.md l.822: "`Mount won: {mount}`, `{land} is open.`, `Weapon revealed: {weapon}` with its
# price line, and `Look won: {look}` stand in one strip directly under the title and the header's values ... They
# are never in the scrolling rows. ... No cap on their number (LR371). `{achievement}: {done} of {count}` lines are
# detail: all of them, no cap, in `small`, after the gold lines, in the rows that scroll; a look that an
# achievement pays is a thing won and stands in the strip (LR372)"; game-plan/GAME-PLAN-systems.md l.531: a deed's
# count shows "as a line on Results when it moves".
# The planning's module lays each (its states `won` and `detail`, screens/victory.py) in moments of their own
# samples: `victory_lord_unlocks` (sample C, the mount and the land), `victory_achievement_lines` (a look, two
# deeds, the rows scrolled). The road names three moments of a level won (src/ui/flow.ts: `victory_first_clear`,
# `victory_unopened_chests`, `victory_weapon_revealed`), and any of them may be a lord's first fall or make a deed
# whole: a strip of the mount, the land and a look at once, or of a look beside the weapon revealed, is in no
# moment of the planning.
# PICK (rule 24 (1)): each of the road's three moments, as the planning lays it, with one, two, three and four
# things more in its strip, by the module's own order, no line of it changed (`<moment>_won_<n>`; three at the most
# beside a weapon revealed, whose strip holds two lines of its own), and the first with the deeds' lines
# (`victory_deed_lines`). The things are the planning's own samples: the look of `victory_achievement_lines`; the
# mount and the land of `victory_lord_unlocks`; then the look again. The binder (src/ui/binders/results.ts) takes
# the row of a deed's line from the one and, for a ride that won things, the strip of as many lines from the
# others, and writes the ride's own words in them. Undo: the names here and in src/ui/layouts/CARRY.json.
# The module's own order is seen in them (MEASURED on these files, Dec 12, 2026): the strip stands on the page
# until the room is spent, then the gold's lines and the damage's rows scroll under it, then the two boxes are one
# list, and at the last (the sideways phone from four things, both phones at the largest Text size from two) the
# strip itself lies in the list that scrolls.
SAID = 'victory_first_clear'                   # the planning's moment the deeds' lines are laid over
LORD = 'victory_lord_unlocks'                  # the planning's moment whose mount and land they show
SAMPLE = 'victory_achievement_lines'           # the planning's moment whose deeds and look they show
OVER = {SAID: 4, 'victory_unopened_chests': 4, 'victory_weapon_revealed': 3}       # the road's moments, each with the most things more in its strip
DEEDS = 'victory_deed_lines' + banner_room.MARK
WON = lambda over, n: f'{over}_won_{n}' + banner_room.MARK


def settled(mod):
    """The moments of a Victory that settled a thing: its deeds' lines; the strips of one thing more and of more."""
    of = lambda mid: next(m for m in mod.moments() if m['id'] == mid)
    lord, sample = of(LORD)['state'], of(SAMPLE)['state']
    told = lambda over, what, whose: f'NOT APPROVED. The planning\'s moment `{over}` with {what} of the planning\'s moment `{whose}` (row O1789), by the module\'s own order.'
    things = lambda n: sample['won'] if n == 1 else (lord['won'] + sample['won'] * n)[:n]
    what = lambda n: 'the look won' if n == 1 else f'the mount won and the land open, and {n - 2} time(s) the look won of `{SAMPLE}`,'
    base = of(SAID)
    return [dict(base, id=DEEDS, of=SAID, state=dict(base['state'], detail=sample['detail']), note=told(SAID, 'the deeds\' lines', SAMPLE))] + \
           [dict(of(over), id=WON(over, n), of=over, state=dict(of(over)['state'], won=of(over)['state'].get('won', []) + things(n)),
                 note=told(over, what(n), SAMPLE if n == 1 else LORD)) for over, most in OVER.items() for n in range(1, most + 1)]


# ---- THE STRIPS IN THE ROOM UNDER THE SAVE'S BANNER (the keeper's row O3331)
# A Victory under the save's banner is the road's moment in the lower room (`banner_room.moments`), and no strip's
# form stood in that room: the binder said its things won in the rows that scroll (SCREENS-run.md l.822: "They are
# never in the scrolling rows"). PICK (rule 24 (1)): every strip's form above, once under each banner, the module
# handed the lower room as for the road's moments. Undo: `banner_room.under` below and the names in
# src/ui/layouts/CARRY.json.
def more(mod):
    forms = settled(mod)
    return banner_room.moments(mod, WHY) + forms + banner_room.under([m for m in forms if m['id'] != DEEDS], WHY)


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
