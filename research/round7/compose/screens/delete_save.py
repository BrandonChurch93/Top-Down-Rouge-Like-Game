"""Delete save, two steps (list id delete_save; SCREENS-menus.md lines 13, 528, 529; RULINGS-6 M30).
Two prompts over Settings, Save group, opened from the Title or Main on Save A. Cancel left, no X, CANCEL in focus.
RULINGS-G2 Part 1 and Part 2: the library's prompt lays the head (seal, title in `display2`, rule), the lines in
`body` Bold and the pair at one height and one step; nothing is sized here.
  SHARED N3 and S8: CANCEL is iron `second` and wears the ring at rest on every shape in both steps (M30).
  SHARED S7 (block remap_keys 1): the prompt's width is a named value of the library, S.prompt_plain_w; the module
  passes it (chrome.prompt takes it by itself at the library's next stamp).
Run:  python3 make.py delete_save --text-scale all
"""
from dk import chrome
from dk.chrome import Screen
from dk.el import K, width_of
from dk.widgets import style_for

ID = 'delete_save'
TITLE = 'Delete save, two steps'
SHEETS = ['UI69', 'UI34']           # Round 6 UI69-1 to UI69-4 (m4 step one, m5 step two); Round 5 UI34-1 m4, UI34-2 m4

R6 = '/home/user/workspace/r6_drafts/references/drafts/round-6/clean/Rouge lite Game - Round 6 '

# The view under both prompts: Settings, Save group, on Save A, opened from the Title or Main (the list's modal_parent).
PARENT = ('settings', 'group_save')

STEPS = {
 # step: title, body, confirm words, confirm kind (M30: step one is button.warn, step two the destructive red).
 # P2C-135 (b): `warn` is the landed `button.iron/normal` with its face tinted by code to #5D2B28, a cream word (the
 # painted orange plate loads as `button.warn.painted` and is drawn by nothing). P2C-135 (c): `danger` is the painted
 # plate of order entry 3.1 (the library picks the take: `button.danger.c.t1` on a long plate, `button.danger` on the
 # upright phone's), its face set by code to #CC2C16, a white word. Neither is a stand-in.
 1: ('menu.save.delete1_title', 'menu.save.delete1_body', 'menu.common.continue', 'warn'),
 2: ('menu.save.delete2_title', 'menu.save.delete2_body', 'menu.save.delete_btn', 'danger'),
}
TITLES = tuple(K(v[0]) for v in STEPS.values())      # both steps' titles take one size (point 16 of the head part)


def _width(S):
    """SHARED S7 (block remap_keys 1): as wide as the longest line of the two steps asks on one line at `body` Bold,
    up to the library's S.prompt_plain_w (530 pt, 770 pt, 1,016 px), so both steps stand at one width; the upright phone keeps the full column (the library's
    least there). Never past the design box less 2 times S.pad."""
    if S.name == 'upright_phone': return None
    ask = max(width_of(S, K(v[1]), 'body', style_for('body', 'dark', 'bold')) for v in STEPS.values()) + 2 * S.panel_in + 2
    return min(S.box.w - 2 * S.pad, S.prompt_plain_w, max(ask, max(chrome.panel_width(S, t, word2=True) for t in TITLES)))


def moments():
    return [{'id': 'step1', 'entry': 'Title or Main, gear, Save group, Delete save', 'state': {'step': 1},
             'ref': R6 + 'UI69-3_m4_c take 2 - Clean - 794x1741.webp',
             'note': 'DELETE LOCAL SAVE? with CANCEL (in focus) and CONTINUE (button.warn), over Settings Save group on Save A'},
            {'id': 'step2', 'entry': 'Delete save, step one, CONTINUE', 'state': {'step': 2},
             'ref': R6 + 'UI69-3_m5_c take 2 - Clean - 794x1741.webp',
             'note': 'DELETE THIS SAVE FOR GOOD? with CANCEL (in focus) and DELETE SAVE in the destructive red #CC2C16'}]


OPENER = 'DELETE SAVE'            # the button of Settings' Save group that opens step one; step two stands in step one's place

def build(S, m):
    title, body, confirm, kind = STEPS[m['state']['step']]
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID, ref=m.get('ref'))
    # Settings, Save group, whole, under the prompt's dim layer; it shows no ring while the prompt holds the focus.
    # The lead, Dec 1, 9:12 PM and 10:04 PM MT (PROPOSALS of Project Planner; the library's stamp 23): a prompt's seal
    # never lies in part on its parent's seal, and a prompt never cuts the words of the button that opened it. The
    # parent is Settings brought to DELETE SAVE, which the player has just pressed (reveal=); the prompt is given the
    # view under it and the opener's name, and the library does the rest.
    par = chrome.parent(S, *PARENT, state={'focus': None}, reveal=OPENER); scr.add(par)
    # SHARED S8 names step two only (Cancel iron). PROPOSAL (the library's too): step one keeps the same iron Cancel
    # with the ring at rest (N3, M30), so Cancel does not change between the two steps.
    # P2C-64 (d): the library's body lines carry `"break": "sentence"`: step two is `This cannot be undone.` then
    # `Exports and saves on other devices are not affected.` where each sentence holds a line.
    scr.add(chrome.prompt(S, K(title), K(body), K(confirm), K('menu.common.cancel'), kind=kind, focus='cancel', ring=True,
                          cancel_kind='second', among=TITLES, width=_width(S), name=f'delete step {m["state"]["step"]}', under=par, opener=OPENER))
    return scr.layout()
