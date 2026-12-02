"""Refund confirm (list id `refund_confirm`; SCREENS-menus.md lines 36, 457, 464, 532, 545, 563, 565; exact rules
I8; RULINGS-6 Part 3: M59, rule WL; RULINGS-G2 Part 2: P2-44 (5.18, 5.20), SHARED S7, S8, N2, part2/prompts.md
`upgrades RQ1` to `RQ4`). The prompt over Upgrades that gives back all the gold spent there: the title, what comes
back, the paragraph on a saved run where the save holds one, CANCEL (iron, in focus) and REFUND (gold). No X. The
wallet stays bright above the dim layer; Back lies under it (N2).
Run:  nice python3 make.py refund_confirm --text-scale all --no-render
"""
from dk import chrome
from dk.chrome import Screen
from dk.el import K, num
from screens import upgrades          # the forge's own module: prices, fixtures and the refund's sum are read in one place

ID = 'refund_confirm'
TITLE = 'Refund confirm'
SHEETS = ['UI72-2', 'UI72-3', 'UI72-4', 'UI80-3', 'UI37-1', 'UI45-1', 'UI45-2', 'UI45-4']   # the list's entries, then its earlier sheets

# Save B before its refund (STATED SCREENS-menus.md line 457): Damage, Health and Pickup range at rank 2, the seven
# other kinds at rank 1, no single purchase. The sum back is worked from BALANCE.md's prices, not typed: 9,060.
SAVE_B = {'wallet': upgrades.WALLET_B, 'owned': [], 'selected': 'up_damage', 'scroll': 'top',
          'ranks': upgrades._ranks(1, up_damage=2, up_health=2, up_pickup=2)}

def moments():
    return [
        {'id': 'refund', 'entry': 'Upgrades (Save B), REFUND', 'state': {'parent': {'id': 'save_b', 'state': SAVE_B}, 'saved_run': False},
         'note': 'Save B, no saved run (M59): wallet 4,825, 9,060 comes back. One paragraph. CANCEL holds the focus'},
        {'id': 'refund_with_saved_run', 'entry': 'Upgrades (Save A), REFUND', 'state': {'parent': 'forge_save_a', 'saved_run': True},
         'note': 'Save A holds a saved run (M59): 2,260 comes back, and the paragraph that the saved run keeps its upgrades'},
    ]


def parent_state(st):
    """The state of Upgrades under the prompt: the dict given, or the named moment's own."""
    p = st['parent']
    return p['state'] if isinstance(p, dict) else next(m['state'] for m in upgrades.moments() if m['id'] == p)


def build(S, m):
    st = m['state']
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID)
    under = chrome.parent(S, 'upgrades', st['parent'])           # Upgrades, whole, under the prompt's dim layer
    scr.add(under)

    back = upgrades.refund_total(parent_state(st))               # every rank's price and every owned single (exact rules I8)
    # S8: nothing is lost, so REFUND is gold `main` at the right and CANCEL iron `second` at the left; stacked, the
    # action stands above Cancel (P2-44, 5.18). The focus opens on CANCEL (P2-44, 5.20). S7: the prompt's width is
    # the family's by name (467 pt on the iPad, 1,000 px on the computer; the phones take the library's own).
    # RQ3: the saved-run paragraph stands in the note part, without the icon. N2: the wallet is drawn again above
    # the dim layer; Back stays under it.
    scr.add(chrome.prompt(S, K('menu.upgrades.refund_title'), K('menu.upgrades.refund_body', amount=num(back)),
                          K('menu.upgrades.refund'), K('menu.common.cancel'), kind='main', focus='cancel', width='refund',
                          note=K('menu.upgrades.refund_saved') if st['saved_run'] else None, note_icon=False,
                          coins=under, name='refund prompt'))
    return scr.layout()
