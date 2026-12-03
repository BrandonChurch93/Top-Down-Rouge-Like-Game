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
    return out
