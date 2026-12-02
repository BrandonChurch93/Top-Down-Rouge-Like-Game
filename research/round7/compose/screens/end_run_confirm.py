"""End the run confirm (Screen 22 of SCREENS-run.md; exact rules G6): END THE RUN? with the gold kept. It takes the
Leave prompt's place over the dimmed Pause, and its Cancel goes back to Leave (RULINGS-6 R33). Cancel holds the
focus as it opens (Screen 22); End the run is button.warn (KIT-GAP G7).
Part 2: the dim over a run panel is 45% (over='panel'); the lines are `body` Bold and the head is the one head
part (both the library's prompt).
SHARED S8 (Cancel gold `main` at the left, the action `warn`), `pause 6` and P2-44 (the upright phone stacked,
End the run above, Cancel at the foot) and SHARED S7 (the plain prompt's width) are the library's prompt since its
second stamp: kind='warn', stack=, width='plain'.
Run:  bash <slot.sh> python3 make.py end_run_confirm --text-scale all
"""
from dk import chrome
from dk.chrome import Screen
from dk.el import K, num
from screens.leave_prompt import kept        # my own module: floor(collected x 0.75)

ID = 'UI26'
TITLE = 'End the run confirm'
SHEETS = ['UI26']                  # Round 5 UI26 moment 3
OPENER = 'LEAVE'                   # the Pause's button this prompt holds whole (the lead, Dec 2, 2:57 AM MT)


def moments():
    # Sample A (seed 20015, Land 1 level 1) at 07:42: gold 624, so 468 is kept.
    return [{'id': 'end_run_confirm', 'entry': 'Leave prompt, End the run', 'state': {'gold': 624},
             'note': 'END THE RUN? over the dimmed Pause, in the Leave prompt\'s place (R33): You keep 468 gold. No '
                     'survival or clear bonuses. Cancel on the left holds the focus; End the run is the muted '
                     'warning button. No X and no Back arrow.'}]


def build(S, m):
    st = m['state']
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID)
    # Pause as it stood, whole, under the prompt's dim layer (R33): not the Leave prompt, which this one replaces.
    # P2C-193 (ah): the prompt stands over that view by the library's rule (chrome.over_parent(), stamp 23): seal
    # on seal, and the opener's words covered whole or left whole. The button that opened it is the Leave prompt's
    # END THE RUN, which is gone with that prompt; the lead's ruling of Dec 2, 2:57 AM MT (a PROPOSAL of Project
    # Planner): `End run passes LEAVE as its opener`, the Pause's button that the Leave prompt was opened from.
    par = chrome.parent(S, 'pause', 'pause_build', state={'focus': None})
    scr.add(par)
    scr.add(chrome.prompt(S, K('run.pause.end_title'),
                          K('run.pause.leave_end_desc', amount=num(kept(st['gold']))),
                          confirm=K('run.pause.leave_end_btn'), cancel=K('run.pause.leave_cancel'),
                          kind='warn', focus='cancel', over='panel', width='plain', stack=S.is_upright,
                          under=par, opener=OPENER, name='End the run confirm'))
    return scr.layout()
