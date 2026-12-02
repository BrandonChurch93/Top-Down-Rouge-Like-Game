"""Abandon confirm (list id abandon_confirm; SCREENS-menus.md lines 35, 463, 526, 557; exact rules G6;
RULINGS-6 Part 3 M14, M15; RULINGS-5 L6; RULINGS-G2 Part 2: SHARED S8, `part2/prompts.md` title 13, P2-44).
A prompt that asks one question: the title, the gold kept, CANCEL and the action. A run is lost, nothing for good
(S8): CANCEL is the gold `main`, the action the `warn` plate (not the destructive red), and the prompt opens with
CANCEL in focus (M15). Side by side CANCEL is at the left; in a stack the action is above and CANCEL at the foot
(P2-44). The prompt is the library's (its second stamp, 2:29 AM MT, Dec 1): this module names the kind, the
focus and the width's family (S7: a plain confirm) and lays nothing of its own.
The action reads ABANDON on both titles (PART2-CORRECTIONS-1 P2C-26: the key menu.abandon.action, live 2:25 AM MT).
Run:  python3 make.py abandon_confirm --text-scale all
"""
from dk import chrome
from dk.chrome import Screen
from dk.el import K


from screens import _title_parts as P

ID = 'abandon_confirm'
TITLE = 'Abandon confirm'
SHEETS = ['UI80', 'UI45']           # Round 6 UI80-3 (the upright crop); Round 5 UI45-1 to UI45-4
KEPT = P.SAVE_A['kept']             # Save A: 266 gold kept (SCREENS-menus.md line 463)


def moments():
    return [
        {'id': 'abandon', 'entry': 'Resume panel, Save A, ABANDON pressed', 'state': {'over': 'resume'},
         'note': 'ABANDON THIS RUN? You keep 266 gold. No survival or clear bonuses. CANCEL and CONFIRM (warn). '
                 'The Resume panel over Main lies under the dim layer. CANCEL holds the focus where a ring is drawn.',
         'ref': P.R6 + 'UI80-3_m1 - Clean - 794x1722.webp'},
        {'id': 'abandon_and_ride', 'entry': 'Loadout, Save A, Keep Level 4, RIDE OUT pressed with a run saved (M14)',
         'state': {'over': 'loadout', 'ride': True},
         'note': 'ABANDON AND RIDE? over the Loadout of Keep Level 4, wallet 1,997 (M14). The same body: 266 gold kept.'},
        {'id': 'focus_cancel', 'entry': 'Resume panel, Save A, ABANDON pressed with a controller or the keys',
         'state': {'over': 'resume', 'ring': True},
         'note': 'M15: the focus ring starts on CANCEL (on a touch shape, a controller used last).'},
    ]


def build(S, m):
    st = m['state']
    if st.get('ring') and S.is_touch: S = S.using(device='pad')
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID)

    # 1. The screen the prompt lies over, built whole by its own module: never a flat colour.
    if st['over'] == 'loadout': par = chrome.parent(S, 'loadout', 'save_a'); opener = 'RIDE OUT'
    else: par = chrome.parent(S, 'resume_panel', 'panel', state={'focus': None}); opener = 'ABANDON'
    scr.add(par)

    # 2. The prompt (the library's; as tall as its words need).
    title = K('menu.abandon.title_ride') if st.get('ride') else K('menu.abandon.title')
    scr.add(chrome.prompt(S, title, K('menu.abandon.body', amount=KEPT), K('menu.abandon.action'), K('menu.common.cancel'),
                          kind='warn', focus='cancel', width='plain', under=par, opener=opener))      # stamp 23: seal on seal, and the words of the button that opened it

    if st.get('ride'):
        scr.propose('ABANDON AND RIDE? is drawn over the Loadout, where RIDE OUT is pressed (M14). Why: that is the last '
                    'press before a ride starts, so it is where a new ride would replace the saved run.')
    return scr.layout()
