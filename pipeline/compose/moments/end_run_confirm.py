"""The build's own moments of the End the run confirm, laid over the planning's module (screens/end_run_confirm.py is not changed).

NOT APPROVED: Brandon has not seen them. Laid Dec 11, 2026 by screens_helper_2 for the keeper's rows O3019, O3033
and O2870 (b) (pipeline/compose/banner_room.py `over_pause`, where the fault and the cure are written): the prompt
over the Pause as the Pause stands under each banner of the save, so nothing hops when the prompt opens or shuts.

The module asks the library for its prompt in one call (chrome.prompt), in the middle of the design box. Under the
banner it is handed the library's chrome whose prompt() is laid in the room under the banner (lower.Under: the
design box begun at the banner's foot and S.gap, the library's own ladder of widths, then the head's rule given
up), and that room begun at the foot of the Pause's head where the prompt's seal would else lie on that head's word
longer than the design box leaves room (lower.read, row O2659's measure). Nothing here lays a box.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))       # pipeline/compose/, for banner_room.py
import banner_room, lower

WHY = ('the Pause under the prompt as it stands under that banner, the prompt by the library\'s own rule over it, in the room under '
       'the banner; the banner where the Pause holds it (P2C-193 (d)).')


def more(mod): return banner_room.moments(mod, WHY)


def build(mod, S, m):
    if 'banner' not in m: return mod.build(S, m)
    return prompt_under(mod, S, m)


def prompt_under(mod, S, m):
    """The module's layout with its prompt in the room under the banner, over the Pause as it stands there."""
    chrome = mod.chrome
    top = banner_room.top_under(S, m['banner'])

    def at(foot):
        view = lower.Under(chrome, foot); mod.chrome = view
        try: lay = banner_room.over_pause(mod, S, m)
        finally: mod.chrome = chrome
        if view.bare: lay['proposals'] = [lower.RULE_GONE] + list(lay.get('proposals', []))
        return lay

    lay = at(top)
    got = lower.read(lay, S.box)
    if got is None or got[0] <= got[1] + lower.HAIR or got[2] is None or got[2] <= top: return lay
    return lower.held(at(got[2]), S)
