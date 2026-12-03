"""The build's own moments of Upgrades, laid over the planning's module (screens/upgrades.py is not changed).

NOT APPROVED: Brandon has not seen them. Laid Dec 3, 2026 by screens_helper_2. The planning's module lays every
form of the detail card and of REFUND from a state (wallet, ranks, owned, selected), and its list composes each
form once. Three states an account stands in have no file, so the game's binder can only show them on a file of
another form (src/ui/binders/upgrades.ts):
  a single purchase owned and picked: the module lays no plate, `Owned` in BUY's place (N11); the list shows an
    owned single only in its row (`maxed_and_owned`), never picked;
  nothing bought and a single purchase picked: the dead REFUND under `No upgrades to refund.` beside a single's
    card; the list lays that reason only beside a rank the wallet pays (`refund_none`, `first_defeat_buy`);
  nothing bought and a rank the wallet cannot pay: both reasons at once, the forge as a new profile first opens
    it (exact rules H1: a new profile holds nothing).
more() below asks the module for the three in its own state; build() is the module's, unchanged.
"""


def more(mod):
    by = {m['id']: m for m in mod.moments()}
    story, first = by['maxed_and_owned']['state'], by['refund_none']['state']
    single = story['owned'][0]
    fx = 'NOT APPROVED. PROPOSAL moment (not in the list): layout fixture, values not modelled (rule FX). '
    return [
        {'id': 'single_owned_not_approved', 'entry': 'Save B after refund, Pickup range bought to rank 5, Chest redraw bought, tap CHEST REDRAW',
         'state': dict(story, selected=single, scroll='end'),
         'note': fx + f'The state of `maxed_and_owned` with its owned single, `{single}`, picked: its line, the note on single purchases, '
                      'no plate, Owned in BUY\'s place (N11); REFUND alive.'},
        {'id': 'single_none_bought_not_approved', 'entry': 'First defeat, Upgrades, nothing bought, tap REVIVE',
         'state': dict(first, selected=by['single_selected']['state']['selected'], scroll='end'),
         'note': fx + 'The state of `refund_none` with the single of `single_selected` picked: the wallet short of its price, BUY dead '
                      'under its reason, and REFUND dead under No upgrades to refund.'},
        {'id': 'short_none_bought_not_approved', 'entry': 'A new profile, Main menu, Upgrades',
         'state': dict(first, wallet=0, selected=mod.KINDS[0], scroll='top'),
         'note': fx + 'A new profile (exact rules H1): wallet 0, every kind at rank 0, the first kind picked: BUY dead under what it is '
                      'short of, and REFUND dead under No upgrades to refund.'},
    ]
