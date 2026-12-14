"""The build's own moments of the hand (level-up cards), laid over the planning's module (screens/level_up.py is
not changed).

NOT APPROVED: Brandon has not seen them. Laid Dec 11, 2026 by the data's builder on the lead's mail of 10:27 AM MT
(row O3150, fault 47 of floor reader 7: on the touch windows the hand draws no cap under a keyboard or a
controller, and on the computer it draws the keyboard's caps under a controller).

The rule: LR402 (game-plan/LEAD-RULINGS.md), "Key caps and controller caps show on menus whenever a keyboard or
a controller is the device last used, on every shape; with touch last used, none." The keys and the controller's
buttons of the hand: game-plan/GAME-PLAN-settings.md, the bindings table (quick-pick 1, 2, 3; Reroll R or X,
Hold H or LB, Banish B or Y, Skip S or RB), as the planning's module holds them (KEY, PAD).

What the planning laid: each of its hands for the device a shape most likely holds (touch on the three touch
shapes, keys on the computer), and two moments of the hand `A` alone for the other devices (`hand_focus_first_card`,
a controller on the four shapes; `hand_key_caps`, keys on the computer and the iPad). The eight hands the game
carries (src/ui/layouts/CARRY.json, `screens.level_up`) therefore hold the keyboard's caps on the computer and no
cap on a touch shape, and no file of them holds the controller's.

Laid here, each a state the planning's module already lays by the one word `device` (its _shape()): no code of the
module is changed and this file has no build().
  `<hand>_keys_not_approved`   the hand with a keyboard used last, on the four shapes. On the computer its elements
                               are the planning's `<hand>` (the computer's device is keys): it is laid all the same,
                               so that one name gives the keyboard's hand on every shape and the carry, which takes
                               a moment at every family, finds its files.
  `<hand>_pad_not_approved`    the hand with a controller used last, on the four shapes.
The caps keep the planning's names: `key cap 1|2|3` on the cards (keys alone), `tool <tool> cap <letters>` on the
four tools. The focus ring stands on the first card, as the module lays a hand under keys or a controller.
"""
CARRIED = ('hand_standard', 'hand_fallback_only', 'hand_short_two_items_heal', 'hand_short_one_item_heal_gold',
           'hand_pick_hold', 'hand_held_card', 'hand_pick_banish', 'hand_tools_used_up')
ALL = ['upright_phone', 'sideways_phone', 'ipad', 'computer']
DEVICES = (('keys', ALL, 'a keyboard used last', 'the keyboard\'s caps: 1, 2, 3 on the cards a key can pick; R, H, B, S on the tools'),
           ('pad', ALL, 'a controller used last', 'the controller\'s caps X, LB, Y, RB on the tools; no cap on a card'))


def more(mod):
    by_id = {m['id']: m for m in mod.moments()}
    out = []
    for mid in CARRIED:
        m = by_id[mid]
        for dev, shapes, entry, caps in DEVICES:
            out.append({'id': f'{mid}_{dev}_not_approved', 'entry': f'{m["entry"]}, {entry}', 'state': dict(m['state'], device=dev),
                        'shapes': shapes,
                        'note': f'NOT APPROVED. PROPOSAL moment (not in the list): `{mid}` with {entry} (LR402: caps on every shape '
                                f'by the device last used): {caps}. The state is the planning\'s but for the one word `device`. ' + m['note']})
    return out
