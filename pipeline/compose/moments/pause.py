"""The build's own moments of the Pause, laid over the planning's module (screens/pause.py is not changed).

NOT APPROVED: Brandon has not seen them. Laid Dec 11, 2026 by screens_helper_2 for the keeper's rows O3019, O3033
and O2870 (b) (pipeline/compose/banner_room.py, where the fault and the cure are written).

WHERE THE BANNER STANDS, as on the planning's Leave prompt, which opens from this Pause (screens/leave_prompt.py,
P2C-193 (d); P2C-188 (b)): under the HUD's row of level, health and gold and the Pause box beside it, S.gap lower;
on the sideways phone, where the Pause takes the HUD's place whole, at the page's top. It may cover the kills (the
upright phone): they are left out, as under that prompt.
THE UPRIGHT PHONE: the module lays its panel under the Pause box. Under the banner the Pause box is above the banner,
so the module is handed a design box begun higher by what it cuts for that box (S.pause_box.h and S.pad, its own
names) and its panel begins where the room under the banner does; banner_room.held proves it.
THE PLATE OF THE RIDE SO FAR STANDS ON THE SAME PART OF A UNIT AS IN THE CALM FILE. The page lays the block of that
plate's words by whole units from where the file lays them (src/ui/strip-words.ts, "THE CELLS OF A STAT'S PLATE";
src/ui/binders/g2/row-lines.ts `layCells`), and the module lays them by its own rounding in the window. Where
the room under the banner sets the plate half a unit off the part of a unit it stands on in the planning's file, the
block ends half a unit off where it ends there: MEASURED on the sideways phone at Text 150, the words 2.91 px high of
the middle of the plate's face against 1.41 px on the calm Pause, over the rule of 2 px
(tests/ui/binders/pause-stat-lines.test.ts). So the room begins lower by that part of a unit (never a whole one):
the plate stands as in the calm file to the page's rounding, and its words in one place on the Pause, on its other
tab and under each prompt, with the banner and without. Read from the two layouts; no place is typed.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))       # pipeline/compose/, for banner_room.py
import banner_room, lower

WHY = ('the module\'s own order run for that room; the banner where the planning\'s Leave prompt holds it (P2C-193 (d)): under the '
       'HUD\'s row of level, health and gold, at the page\'s top on the sideways phone.')


def more(mod): return banner_room.moments(mod, WHY)


def room(S):
    from dk import hud
    from dk.box import Box
    if S.name == 'sideways_phone': return S.page
    R = hud.rooms(S)
    return Box.ltrb(S.page.x, max(R['level_row'].y1, R['pause'].y1) + S.gap, S.page.x1, S.page.y1)


def shape(S, top): return lower.under(S, top - S.pause_box.h - S.pad)


STAT = 'plate.stat'                         # the kit's part of the plate of the ride so far (screens/pause.py)
WHOLE = 1                                   # a unit of the layout
HAIR = 1e-6


def plate_top(lay):
    """Where the top of the plate of the ride so far stands in the window (a child's box is told from its parent's); None: no such plate."""
    def under(els, y):
        for e in els:
            at = y + e['box'][1] if e.get('box') else y
            if e.get('part') == STAT and e.get('box'): return at
            got = under(e.get('children', []), at)
            if got is not None: return got
        return None
    return under(lay['elements'], 0)


def build(mod, S, m):
    if 'banner' not in m: return mod.build(S, m)
    st = m['state']
    def laid(drop):
        if not S.is_upright: return banner_room.build(mod, S, m, room=room, drop=drop)
        return banner_room.build(mod, S, dict(m, state=dict(st, hud_hide=tuple(st.get('hud_hide', ())) + ('kills',))), room=room, shape=shape, drop=drop)
    lay = laid(0)
    calm = plate_top(mod.build(S, {k: v for k, v in m.items() if k != 'banner'}))       # the same moment on a calm page
    here = plate_top(lay)
    if calm is None or here is None: return lay
    off = (calm - here) % WHOLE
    if off < HAIR or WHOLE - off < HAIR: return lay
    from dk.el import LayoutError
    try: lower_lay = laid(off)
    except LayoutError: return lay
    there = plate_top(lower_lay)
    if there is None: return lay
    left = (calm - there) % WHOLE
    return lower_lay if left < HAIR or WHOLE - left < HAIR else lay
