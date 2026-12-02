"""Banish confirm (list id banish_confirm; Screen 20 State B of SCREENS-run.md, lines 995 to 1012; exact rules C4;
RULINGS-6 R16 (5) and R21; RULINGS-G2 G2R-13 points 20, 34, 36, 40, correction 15 (7), G2R-13a (7)). A two-button
prompt over the level-up hand in its Banish pick step: BANISH?, one line that says what the banish does to this
item, Cancel on the left holding the focus, Banish on the right in gold. The prompt lies on a layer of its own
(black 45%) over the hand, centred on the cards' block; on the upright phone it is as wide as the cards.
Run:  bash ../dk_decisions/round7/lead/g2/slot.sh python3 make.py banish_confirm --text-scale all
"""
from dk import art, chrome
from dk.chrome import Screen
from dk.el import K, N
from screens import level_up

ID = 'banish_confirm'
TITLE = 'Banish confirm'
SHEETS = ['UI58', 'UI21']          # Round 6 UI58-1 to UI58-4 moment 5; Round 5 UI21 moment 5

_REF = '/home/user/workspace/r6_drafts/references/drafts/round-6/clean/Rouge lite Game - Round 6 %s - Clean - %s.webp'

# The hand under the prompt: the standard hand of sample A in its Banish pick step (level_up's own moment), with no
# focus ring while the prompt holds the focus.
PARENT = ('level_up', 'hand_pick_banish')

# moment: the body's key, the item (both are cards of the standard hand: Greatsword is carried, Whetstone is New)
CASES = {
 'banish_carried': ('run.card.banish_carried', 'greatsword'),
 'banish_new': ('run.card.banish_new', 'relic_whetstone'),
}


def moments():
    A = 'Run, sample A at 07:42, level-up hand, Banish, then '
    return [{'id': 'banish_carried', 'entry': A + 'the Greatsword card', 'state': {'case': 'banish_carried'},
             'ref': _REF % ('UI58-3_m5 take 2', '852x1846'),
             'note': 'BANISH? Keep Greatsword, but it cannot gain more ranks from cards or chests this run. Cancel on the '
                     'left holds the focus (R21); Banish on the right, gold. No X and no Back arrow.'},
            {'id': 'banish_new', 'entry': A + 'the Whetstone card (not carried)', 'state': {'case': 'banish_new'},
             'note': 'BANISH? Remove Whetstone from choices for this run. Cancel on the left holds the focus (R21). '
                     'Never drawn before.'}]


def _parent_state(m):
    found = [x for x in level_up.moments() if x['id'] == PARENT[1]]
    return dict(found[0].get('state') or {}, focus=None)


def build(S, m):
    key, item = CASES[m['state']['case']]
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID, ref=m.get('ref'))
    under = chrome.parent(S, *PARENT, state={'focus': None})
    scr.add(under)
    block = level_up.cards_block(S, _parent_state(m))
    scr.add(chrome.prompt(S, K('run.card.banish_title'), K(key, item=N(item)), K('run.card.banish_confirm'),
                          K('run.card.cancel'), kind='main', focus='cancel', art=art.path(item),      # the item's picture, as painted: the prompt covers its card
                          over='panel', within=block, width=block.w if S.name == 'upright_phone' else None,
                          under=under, opener='tool banish',        # stamp 23: the prompt never cuts the words of the tool that opened it
                          name=m['id'].replace('_', ' ')))
    scr.propose('The Banish button is the gold main button, as painted (G2R-13 points 2 and 36: on this panel gold means '
                '"this spends a charge"); Cancel is on the left and holds the focus (R21), where the painting has Banish on '
                'the left. My earlier PROPOSAL 13 (button.warn) falls.')
    scr.propose('The seal stands on the prompt on every shape (G2R-13 point 20); the painting shows none on the two phones.')
    return scr.layout()
