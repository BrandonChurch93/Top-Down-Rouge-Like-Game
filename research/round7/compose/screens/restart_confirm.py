"""Restart confirm (Screen 22 of SCREENS-run.md, State B): RESTART THE LEVEL? with the gold kept, over the dimmed
Pause; its Cancel goes back to Pause (RULINGS-6 R33). After the restart one passing line tells the gold kept as the
level opens again at 00:00 (R34, rule PN).
Rulings: R33, R34; KIT-GAP G7 (Restart is button.warn, Cancel holds the focus).
Part 2: the dim over a run panel is 45% (over='panel'); P2-5 (the kept line stands on the notice plate, its
sentence `body` Bold, cream; the library's w.notice in its flat skin, P2C-4: a notice that passes; the plate is
the kit's `plate.notice` with its studs, landed with the kit switch).
SHARED S8 (Cancel gold `main` at the left, the action `warn`), `pause 6` and P2-44 (the upright phone stacked,
Restart above with its turning arrow, Cancel at the foot with none) and SHARED S7 (the plain prompt's width) are
the library's prompt since its second stamp: kind='warn', stack=, icon=, width='plain'.
Run:  bash <slot.sh> python3 make.py restart_confirm --text-scale all
"""
import math

from dk import chrome, hud, widgets as w
from dk.box import Box, r05
from dk.chrome import Screen
from dk.el import K, num, width_of
from screens.leave_prompt import kept        # my own module: floor(collected x 0.75)

ID = 'UI29'
TITLE = 'Restart confirm'
SHEETS = ['UI29']                  # Round 5 UI29 moment 4 (the confirm); the kept line was never drawn
OPENER = 'RESTART'                 # the name, in the Pause, of the button that opens this prompt (P2C-193 (ah) (2))


def moments():
    # Sample A (seed 20015, Land 1 level 1) at 07:42: gold 624, so 468 is kept.
    return [
        {'id': 'restart_confirm', 'entry': 'Pause, RESTART', 'state': {'gold': 624},
         'note': 'RESTART THE LEVEL? over the dimmed Pause: You keep 468 gold. No survival or clear bonuses. Cancel '
                 'on the left holds the focus; Restart is the muted warning button. No X and no Back arrow.'},
        {'id': 'restart_kept_line', 'entry': 'Restart confirm, Restart: the level opens again',
         'state': {'gold': 624, 'hud': {'fixture': 'first_ride', 'damage_numbers': 'off'}},   # 00:00: no hit has landed yet
         'note': 'The level has opened again: clock 00:00, gold 0, Level 1. One passing line, Kept 468 gold from '
                 'the last run., stands where the Found banner stands (R34); it is not a control and takes no focus.'},
    ]


def build(S, m):
    st = m['state']
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID)
    amount = num(kept(st['gold']))
    if m['id'] == 'restart_kept_line':
        # The live HUD of the level's first second; the notice plate (P2-5) in the Found banner's room (R34, rule
        # PN), as wide as its sentence asks on one line with the largest amount, never wider than the room.
        scr.add(chrome.hud(S, st['hud']))
        room = hud.rooms(S, st['hud'])['caption']
        words = K('run.pause.restart_kept', amount=amount)
        bw = min(room.w, w.notice_w(S, words, skin='notice'))
        # The plate's height is the library's (w.notice_h), laid for the sentence's longest fill; the flat skin of
        # a notice that passes (P2C-4).
        line = w.notice(S, Box(r05(room.cx - bw / 2), room.y, bw, w.notice_h(S, words, bw, skin='notice')), words, skin='notice', name='gold kept line')
        # P2C-141 (e), P2C-151 (c): the line is shown over the live field, so it is pinned, not centred. It stands
        # centred across the HUD's caption room, under what the HUD draws at the top: it hangs from the middle of the
        # top edge, the clock's own anchor (hud.pins(S)['clock'], `top` today). The HUD's pieces carry the HUD's pins.
        line['pin'] = hud.pins(S)['clock']
        scr.add(line)
        scr.propose('The kept line is the notice plate, as wide as its words (with the largest amount) and centred '
                    'in the Found banner\'s room. Why: R34 puts it there under rule PN; a plate no wider than its '
                    'words covers the least of the field in the level\'s first seconds.')
        lay = scr.layout(); lay['over_field'] = True
        lay['notes'] = list(lay.get('notes') or []) + [
            'This layout lies over the live field (`over_field`; P2C-141 (e), P2C-151 (c)): in a real window the kept '
            'line hangs from the middle of the top edge of the real safe box (`top`, the clock\'s anchor); the HUD\'s '
            'pieces carry the HUD\'s own pins.']
        return lay
    # Pause as it stood, whole, under the prompt's dim layer (R33).
    # P2C-193 (ah): the prompt stands over the view that opened it by the library's rule (chrome.over_parent(),
    # stamp 23): seal on seal, and the words of the button that opened it, the Pause's RESTART, covered whole or
    # left whole. Only the opener is held; the other buttons the panel parts under the dim stay as the note
    # `PROMPT CUTS` counts them.
    par = chrome.parent(S, 'pause', 'pause_build', state={'focus': None})
    scr.add(par)
    scr.add(chrome.prompt(S, K('run.pause.restart_title'), K('run.pause.restart_desc', amount=amount),
                          confirm=K('run.pause.restart_btn'), cancel=K('run.pause.leave_cancel'),
                          kind='warn', focus='cancel', over='panel', width='plain', stack=S.is_upright,
                          icon='restart' if S.is_upright else None, under=par, opener=OPENER, name='Restart confirm'))
    return scr.layout()
