"""The build's own moments of the Refund confirm, laid over the planning's module (screens/refund_confirm.py is not changed).

NOT APPROVED: Brandon has not seen them. Laid Dec 10, 2026 by screens_helper_2 for the keeper's row O2659 (the
lead's ruling s2ao). In the windows pipeline/compose/lower.py finds (the prompt and the head of Upgrades dimmed
under it are together higher than the design box, so the seal on the prompt's top edge lies on that head's word
and no move of the game clears it), the prompt is laid in the room under that head: the library's own
chrome.prompt(), handed the shape with its design box begun at the head's foot, widens by its own ladder for that
room, and where that ladder holds nothing there its head gives up its rule (the library's own next step for a
head short of height). Nothing here lays a box; no gap goes under the library's own and no word under its Text size.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))       # pipeline/compose/, for lower.py
import lower

WHY = 'the library\'s own prompt (chrome.prompt) widened by its own ladder for the room under the head, not for the whole design box.'


def more(mod): return lower.moments(mod, WHY)


def build(mod, S, m):
    if 'lower' not in m: return mod.build(S, m)
    chrome = mod.chrome
    mod.chrome = view = lower.Under(chrome, m['lower'])
    try: out = lower.held(mod.build(S, m), S)
    finally: mod.chrome = chrome
    if view.bare: out['proposals'] = [lower.RULE_GONE] + list(out.get('proposals', []))
    return out
