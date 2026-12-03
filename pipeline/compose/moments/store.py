"""The build's own moments of the Store, laid over the planning's module (screens/store.py is not changed).

NOT APPROVED: Brandon has not seen them. Laid Dec 3, 2026 by screens_helper_2. The planning's list composes the
forms of a thing gold does not buy now (owned, short of gold, locked by a lord, locked by an achievement) on the
Armour tab alone. On the other five tabs the game's binder (src/ui/binders/store.ts, show) can only stand such a
thing on the tab's own file, which is laid for a thing with a live BUY: the dead plate says nothing of why, an
owned thing shows no OWNED, a dye locked by an achievement shows no goal. The item files are laid apart from the
tab files (the reason lies where the tab file holds the name and its rule), so no line is grafted in the binder.

more() asks the module for those forms on each other tab, with the tab's own composed thing, in the module's own
state: the save is a copy of the planning's Save B with the one field the form needs (the module reads a save by
its name from its SAVES, so the copies are added there under names that say what they are). build() is the
module's, unchanged.
"""
TABS = {0: 'weapons', 2: 'dyes', 3: 'banners', 4: 'card_frames', 5: 'horse_cloth'}       # the tabs but Armour (1), by the module's own index


def more(mod):
    by = {m['id']: m for m in mod.moments()}
    base = mod.SAVES[by['tab_armour']['state']['save']]
    fx = 'NOT APPROVED. PROPOSAL moment (not in the list): layout fixture, values not modelled (rule FX). '
    out = []
    for tab, name in TABS.items():
        item = by[f'tab_{name}']['state']['item']; cost = mod.price(item)
        short, owned = f'{name}_short_not_approved', f'{name}_owned_not_approved'
        mod.SAVES[short] = dict(base, wallet=0)
        mod.SAVES[owned] = dict(base, wallet=base['wallet'] - cost, owned=tuple(base['owned']) + (item,))
        out.append({'id': f'{name}_item_short_gold_not_approved', 'entry': f'Store, {name} tab, an empty wallet, tap the thing of `tab_{name}`',
                    'state': dict(save=short, tab=tab, item=item),
                    'note': fx + f'The form of `item_short_gold` on the {name} tab: Save B with wallet 0, `{item}` picked: the plate keeps its place, '
                                 'dead, under what the wallet is short of (SHARED N11).'})
        out.append({'id': f'{name}_item_owned_not_approved', 'entry': f'Store, {name} tab, after BUY of the thing of `tab_{name}`',
                    'state': dict(save=owned, tab=tab, item=item),
                    'note': fx + f'The form of `item_owned` on the {name} tab: Save B after buying `{item}`: OWNED on the card in the price\'s place; '
                                 'no plate, OWNED in its room (SHARED N11).'})
    # The Weapons tab's two other moments of the list, each in its own state (save, thing, scroll, NEW): the same two forms.
    for mid, told in (('weapons_found_none', 'No weapons revealed yet. under Found weapons'), ('new_badge', 'NEW on the unseen card and on its tab')):
        st = by[mid]['state']; bare = mod.SAVES[st['save']]; item = st['item']
        short, owned = f'{mid}_short_not_approved', f'{mid}_owned_not_approved'
        mod.SAVES[short] = dict(bare, wallet=0)
        mod.SAVES[owned] = dict(bare, wallet=bare['wallet'] - mod.price(item), owned=tuple(bare['owned']) + (item,))
        out.append({'id': f'{mid}_item_short_gold_not_approved', 'entry': f'Store, weapons tab as `{mid}`, an empty wallet',
                    'state': dict(st, save=short),
                    'note': fx + f'`{mid}` with wallet 0: `{item}` picked, the plate dead under what the wallet is short of; {told}.'})
        out.append({'id': f'{mid}_item_owned_not_approved', 'entry': f'Store, weapons tab as `{mid}`, after BUY',
                    'state': dict(st, save=owned),
                    'note': fx + f'`{mid}` after buying `{item}`: OWNED on the card and in the plate\'s room; {told}.'})
    tab = next(t for t, n in TABS.items() if n == 'dyes')
    locked = [(i, s[1]) for i, s in mod.stock(tab, base) if s[0] == 'achievement']
    if locked:
        item, deed = locked[0]; save = 'dyes_deed_not_approved'
        mod.SAVES[save] = dict(base, deeds=dict(base['deeds'], **{deed: 0}))         # the count the save holds: none done, as the list's own `item_achievement_locked` shows its 0 of 9
        out.append({'id': 'dyes_item_achievement_locked_not_approved', 'entry': 'Store, dyes tab, tap a dye an achievement opens',
                    'state': dict(save=save, tab=tab, item=item),
                    'note': fx + f'The form of `item_achievement_locked` on the dyes tab: Save B with `{deed}` at 0, `{item}` picked: ACHIEVEMENT, its goal '
                                 'and count in the action\'s place; no price, no BUY.'})
    return out
