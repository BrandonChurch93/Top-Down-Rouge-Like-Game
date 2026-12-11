"""The build's own moments of Buy confirm, laid over the planning's module (screens/buy_confirm.py is not changed).

NOT APPROVED: Brandon has not seen them. Laid Dec 3, 2026 by screens_helper_2. The planning's list composes the
prompt over the Store twice: a found weapon over the Weapons tab, and a look over the Armour tab (`look`). A look
of another tab (a dye, a banner, a card frame, a horse cloth) has no file, so the game's binder
(src/ui/binders/buy_confirm.ts) can only show it on `look`: the right tab picked in the row of tabs, and the
Armour tab's stock and preview under the dim.

more() asks the module for `look` over each other tab of looks: the state of `look` (Save A, CANCEL in focus, the
one line that a look cannot be refunded) with the parent that tab's own moment of the Store and the thing that
moment has picked. build() is the module's, unchanged.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))       # pipeline/compose/, for lower.py
import lower

TABS = ('dyes', 'banners', 'card_frames', 'horse_cloth')      # the Store's tabs of looks but Armour, by the names of its moments `tab_<name>`


def more(mod):
    look = next(m for m in mod.moments() if m['id'] == 'look')['state']
    tabs = {m['id']: m for m in mod.store.moments()}
    fx = 'NOT APPROVED. PROPOSAL moment (not in the list): layout fixture, values not modelled (rule FX). '
    out = []
    for name in TABS:
        tab = f'tab_{name}'; item = tabs[tab]['state']['item']
        out.append({'id': f'look_{name}_not_approved', 'entry': f'Store, {name} tab, the thing of `{tab}`, BUY',
                    'state': dict(look, parent=('store', tab), item=item),
                    'note': fx + f'The state of `look` over the Store\'s `{tab}`: the save of `look`, `{item}` picked there and asked for here, '
                                 'cannot be refunded; CANCEL holds the focus.'})
    return out + lower.moments(mod, WHY)


WHY = ('the module\'s own give-way order (the panel wider, the picture tile lower, the two columns) run for the room under the head, '
       'not for the whole design box.')


def build(mod, S, m):
    """The module's own build. A moment laid lower (pipeline/compose/lower.py; row O2659): the module's `ladder`
    is handed the shape with its design box begun at the foot of the dimmed head, so its order fits and places the
    prompt in the room under that head; every other line of the module runs as it stands. Where that order holds
    nothing in that room, the prompt's head gives up its rule (lower.Bare: the library's own next step) and the
    order runs again; the layout says so in its proposals."""
    if 'lower' not in m: return mod.build(S, m)
    from dk.el import LayoutError
    ladder, w = mod.ladder, mod.w
    mod.ladder = lambda s, st, par, wallet: ladder(lower.under(s, m['lower']), st, par, wallet)
    try:
        try: return lower.held(mod.build(S, m), S)
        except LayoutError:
            mod.w = lower.Bare(w)
            out = lower.held(mod.build(S, m), S); out['proposals'] = [lower.RULE_GONE] + list(out.get('proposals', []))
            return out
    finally: mod.ladder, mod.w = ladder, w
