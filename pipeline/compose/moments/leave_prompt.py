"""The build's own moments of the Leave prompt, laid over the planning's module (screens/leave_prompt.py is not changed).

NOT APPROVED: Brandon has not seen them. Laid Dec 10, 2026 by screens_helper_2 for the keeper's row O2659 (the
lead's ruling s2ao). In the windows pipeline/compose/lower.py finds (the prompt and the head of the Pause dimmed
under it are together higher than the design box, so the seal on the prompt's top edge lies on that head's word
or rule and no move of the game clears it), the module's own leave_panel() is handed the shape with its design
box begun at that head's foot, and that foot as the top it never stands above: its own order (the spare padding,
then the width, then the head's rule) then runs for the room under the head. Where no form of that order holds there (the sideways phone at the largest
Text size), the prompt stands where the module lays it and the Pause, told the box of the prompt's seal, leaves out
whole the word of its head that the seal would cut and the word's rule with it: the Pause's own rule for a notice
over it (the lead's word of Dec 1, 9:12 PM MT, point 2), so no word is cut. Nothing here lays a box; no gap goes
under the library's own and no word under its Text size.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))       # pipeline/compose/, for lower.py
import legend, lower

WHY = ('the module\'s own order (the spare padding, then the width, then the head\'s rule) run for the room under the head, not for the '
       'room under the banner\'s place.')


# UNDER A BANNER OF THE SAVE (rows O3019, O3033, O2870 (b); pipeline/compose/banner_room.py `over_pause`), laid Dec 11,
# 2026: the prompt over the Pause as the Pause stands in the room under that banner, so nothing hops when the prompt
# opens or shuts. The module's own state `banner` lays the prompt in the room under the banner's place (its own rule: "sized
# and placed for the room under the banner"); its own banner is taken out and the one the Pause holds is laid last,
# in the same place (P2C-193 (d)). Where the prompt's seal then lies on the Pause's head longer than the design box
# leaves room (lower.read), the module's leave_panel() is handed the room under that head, as above.
BANNER_WHY = ('the Pause under the prompt as it stands under that banner, the prompt by the module\'s own order in the room under the '
              'banner\'s place; the banner where the Pause holds it (P2C-193 (d)).')


# THE KEY LEGEND UNDER THE PROMPT (the keeper's row O3076; pipeline/compose/legend.py, where the fault and the cure are
# written), laid Dec 11, 2026: every moment of this file is laid with the Pause's legend naming the prompt's own Cancel
# beside the key that cancels it; where the planning's own file changes by that (the computer, a keyboard's caps), a
# moment of the build's stands in its place for that window alone.
LEGEND_WHY = ('the Pause under the prompt as its own module lays it, its legend\'s rows its own, the word beside the key that cancels '
              'the prompt the word of the prompt\'s Cancel (the lead\'s word fr8r209).')


def more(mod):
    import banner_room
    low = lower.moments(mod, WHY)
    # The carry pairs ONE moment of the build's with a planning's (CARRY.json `inPlace`), so the windows of the legend
    # take the name the windows laid lower have, each file saying in its note which it is.
    told = legend.moments(mod, LEGEND_WHY, mark=lower.MARK, taken={(m['of'], m['shapes'][0], m['text_scale']) for m in low})
    return low + told + [dict(m, state=dict(m['state'], banner=m['banner'])) for m in banner_room.moments(mod, BANNER_WHY)]


def under_banner(mod, S, m):
    """The module's layout over the Pause as it stands under the banner, the module's own banner taken out (the
    Pause's is laid last by banner_room.over_pause, in the same place)."""
    import banner_room
    def own(s, mm):
        lay = build(mod, s, mm) if 'lower' in mm else mod.build(s, mm)
        lay['elements'] = [e for e in lay['elements'] if e.get('part') != banner_room.BANNER]
        return lay
    lay = banner_room.over_pause(mod, S, m, own)
    got = lower.read(lay, S.box)
    if got is None or got[0] <= got[1] + lower.HAIR or got[2] is None: return lay
    return banner_room.over_pause(mod, S, dict(m, lower=got[2]), own)


def build(mod, S, m):
    return legend.told(S, _build(mod, S, m))


def _build(mod, S, m):
    if 'banner' in m and 'under' not in m: return under_banner(mod, S, dict(m, under=True))
    if 'lower' not in m: return mod.build(S, m)
    from dk.el import LayoutError
    panel = mod.leave_panel
    mod.leave_panel = lambda s, scr, st, top, **k: panel(lower.under(s, m['lower']), scr, st, max(top, m['lower']), **k)
    try: return lower.held(mod.build(S, m), S)
    except LayoutError: pass
    finally: mod.leave_panel = panel
    # No form of the module's order holds in the room under the head. The prompt stands as the module lays it and
    # the Pause is told the box of its seal: its own rule for a notice over it leaves the head's word out whole.
    chrome = mod.chrome
    mod.chrome = lower.Cover(chrome, lower.seal_box(mod.build(S, m)))
    try: out = lower.held(mod.build(S, m), S)
    finally: mod.chrome = chrome
    out['proposals'] = [lower.HEAD_OUT] + list(out.get('proposals', []))
    return out
