"""Controller lost (Screen 24 of SCREENS-run.md): the controller in use drops out during a run; the run waits
until a fresh press on any device. One compact panel: the icon, CONTROLLER LOST, what to do, RESUME.
Rulings: RULINGS-6 R36 (no vignette here; the panel stands where LR153 puts it, with its own local dim), R37 (over
a hand, a chest or Pause it is the same panel in the same place, and what is under it is dimmed as a whole),
KIT-GAP (the controller lost icon was owed by the kit order; it landed with the kit switch, `icon.controller_lost`).
Run:  bash <slot.sh> python3 make.py controller_lost --text-scale all

Part 2: SHARED S7 and P2-16 (the side panel's named widths, S.side_lost_w), N3 and `pause 11` (no ring on RESUME),
`pause 10` and P2-31 (what gives way at a larger Text size, and the wider named value), G2R-13a point 7 (the
lines are `body` Bold), G2R-13 point 20 (the one head part: seal, word in `display2`, rule).

The panel, its place, its head and its dim are the library's chrome.side_panel; this module plans what the panel
holds and how high that is.
"""
from dk import chrome, hud, widgets as w
from dk.box import r05
from dk.chrome import Screen
from dk.el import K, LayoutError, el

ID = 'UI65'
TITLE = 'Controller lost'
SHEETS = ['UI65', 'UI30']          # Round 6 UI65-1 to UI65-4 moment 3; Round 5 UI30
ICON = 'controller_lost'           # landed with the kit switch (`icon.controller_lost`, 253 by 165 px); it was owed by KIT-GAP-RULINGS, "six more icons join the order"


def moments():
    # Sample A (seed 20015, Land 1 level 1) at 07:42, frozen. The controller was the device last used.
    run = {'fixture': 'A', 'paused': True, 'stick': 'hidden', 'device': 'controller'}
    return [
        {'id': 'ctrl_lost_live', 'entry': 'The controller in use drops out during live play',
         'state': {'hud': run, 'over': None},
         'note': 'CONTROLLER LOST beside the rider (below him on the upright phone) over the frozen field: its own '
                 'local dim, no vignette and no full dim (R36); the HUD, the rider and the ground near him stay clear.'},
        {'id': 'ctrl_lost_over_overlay', 'entry': 'The controller drops out while Pause is open',
         'state': {'hud': {'paused': True}, 'over': ('pause', 'pause_focus_tab')},
         'note': 'The same panel in the same place over Pause (R37): Pause keeps its tab, its focus outline and its '
                 'layout and is dimmed as a whole, as any screen under a prompt.'},
    ]


# ------------------------------------------------------------------ parts only this panel uses
def _plan(S, pw, tight, rule, icon):
    """The panel at that width: what it holds and the height it needs at this Text size. tight: the spare padding
    down to S.pad_min (RULINGS-3 T1 point 3). The head is the library's (seal, CONTROLLER LOST in `display2` by its
    steps, the rule where rule is True); the lines are `body` Bold; RESUME is the one `main` button."""
    iw = pw - 2 * S.panel_in
    title = K('run.ctrl.lost_title')
    small = S.name == 'sideways_phone'
    H = w.head_h(S, iw, title, small=small, rule=rule, word2=True)
    body = w.L(K('run.ctrl.lost_body'), 'body', tone='bold', lines=8)
    if not body.word_fits(S, iw): raise LayoutError(f'a word of the Controller lost line is wider than {iw:g} pt')
    g, G = (S.pad_min, S.pad_min) if tight else (S.pad_s, S.pad)
    ih = S.icon if icon else 0
    h = r05(max(H.h + g, S.panel_in) + (ih + g if icon else 0) + body.h(S, iw) + G + S.main_h + S.panel_in + 0.249)
    return dict(pw=pw, iw=iw, title=title, small=small, rule=rule, body=body, bh=body.h(S, iw), ih=ih, g=g, G=G, h=h, over=H.over)


def lost_panel(S, scr, st, dim):
    """The panel beside the rider of the frame under it (below him on the upright phone): chrome.side_panel puts it
    at the side of the page, under the Pause box. Its width is the library's named value (S7, P2-16); on the
    upright phone the panel stands at the foot, as wide as the box gives.
    What gives way where the panel does not stand in its room (`pause 10`), in this order: (1) the spare padding
    down to S.pad_min; (2) the panel's wider named value (P2-31; a shape with none keeps its width); (3) the rule
    of the head; (4) the controller icon. Seal, title, words and RESUME stay; no word shrinks; nothing scrolls."""
    rider = hud.rooms(S, st['hud'])['rider']
    under_pause = S.page.y1 - S.pause_box.y1 - S.gap
    if S.is_upright: base, room_h = S.page.w, min(under_pause, S.page.y1 - rider.y1 - S.gap)
    else: base, room_h = S.side_lost_w, under_pause
    wide = S.painted('lost_w_large') or base
    #        width  tight  rule   icon
    tries = ((base, False, True,  True), (base, True, True, True), (wide, True, True, True), (wide, True, False, True),
             (wide, True, False, False))
    for pw, tight, rule, icon in tries:
        p = _plan(S, pw, tight, rule, icon)
        if p['h'] + p['over'] <= room_h + w.TOL: break
    else:
        raise LayoutError(f'the CONTROLLER LOST panel needs {p["h"] + p["over"]:g} pt of height at {p["pw"]:g} pt wide with '
                          f'neither rule nor icon, and its room is {room_h:g} pt: report it to the lead with this measure (`pause 10`)')
    sp = chrome.side_panel(S, p['pw'], p['h'], rider=rider, dim=dim, head=p['title'], small=p['small'], rule=p['rule'],
                           word2=True, name='Controller lost panel')
    if sp.b.h < p['h'] - w.TOL: raise LayoutError(f'the side panel was cut to {sp.b.h:g} pt and its content needs {p["h"]:g}')
    if not S.is_upright and min(sp.b.x1, rider.x1) - max(sp.b.x, rider.x) > 0:
        raise LayoutError(f'the CONTROLLER LOST panel at {p["pw"]:g} pt lies over the rider (LR153)')
    scr.add(sp)
    inner = sp.inner
    rb = inner.bottom(S.main_h)                                  # RESUME at the foot, across the panel
    y = max(inner.y, sp.b.y + max(sp.head.h + p['g'], S.panel_in)) if getattr(sp.head, 'h', None) else inner.y
    if p['ih']:
        ib = type(inner)(inner.x, y, inner.w, p['ih']); y += p['ih'] + p['g']
        # the landed picture at its own shape (253 by 165 px), as high as the icon's room: the tool draws an icon by its height
        scr.add(el(ib.centre(r05(w.part_size(f'icon.{ICON}', h=p['ih'])[0]), p['ih']), 'controller lost icon', icon=f'icon.{ICON}', icon_h=p['ih']))
    scr.add(p['body'].make(S, type(inner)(inner.x, y, inner.w, p['bh']), align='center', name='what to do'))
    # N3, `pause 11`: no ring on RESUME: the controller that held the focus is the one that dropped out.
    scr.add(w.button(S, rb, K('run.ctrl.lost_resume'), 'main', focus=False))
    return sp.b


# ------------------------------------------------------------------ the screen
def build(S, m):
    st = m['state']
    S = S.using(device='pad')                    # the device last used is the controller that dropped out
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID)
    if st['over']:
        # R37: what is under keeps its choices, its focus and its layout, and is dimmed as a whole.
        scr.add(chrome.parent(S, st['over'][0], st['over'][1]))
        lost_panel(S, scr, st, dim='full')
    else:
        # R36: the frozen frame at full strength; only the panel's own shade darkens the field.
        scr.add(chrome.hud(S, st['hud']))
        lost_panel(S, scr, st, dim='local')

    scr.propose('The panel is the library\'s side panel: at the right side of the page under the Pause box on the '
                'wide shapes, at the foot on the upright phone. Why: LR153 asks a clear area beside the rider; at the '
                'side the field round him stays whole, as Round 6 UI65-1 drew it.')
    scr.propose('Over Pause the panel keeps its place and Pause is dimmed whole under it (R37); the panel then lies '
                'partly over the Pause panel. Why: the same prompt in the same place on every screen is learned once.')
    scr.propose('The wider value of the sideways phone at Text size 125% and 150% is 309 pt, the painted width of '
                'FALLEN, the same part (S.painted lost_w_large). Why: the panel stands at the page\'s edge, so it can '
                'only grow toward the rider; 309 is a width the paintings already show beside him.')
    scr.propose('RESUME stands across the panel on every shape. Why: one button in a narrow panel; the widest target.')
    lay = scr.layout()
    if not st['over']:
        # P2C-141 (e), P2C-151 (c): during live play the panel is drawn over the frozen field with the HUD under it,
        # so the layout says `over_field` and the HUD keeps its own pins. The panel is one block (P2C-141 (e): a
        # panel is one block): each of its pieces, its local dim with them (P2C-170 (b) (2)), takes `centre`, the
        # block's own place, the design box times s centred in the real safe box, so the panel keeps its distance
        # from the rider (LR153). PROPOSAL of the writer, said to the lead in READING.md (b).
        lay['over_field'] = True
        for e in lay['elements']:
            if 'pin' not in e and not (e.get('bleed') and e.get('name') != 'local dim'): e['pin'] = 'centre'
        lay['notes'] = list(lay.get('notes') or []) + [
            'This layout lies over the live field (`over_field`; P2C-141 (e), P2C-151 (c)): in a real window the '
            'panel, its words, its icon, its button and its local dim are one block (`centre`: the design box times '
            'the scale, centred in the real safe box); the HUD\'s pieces carry the HUD\'s own pins.']
    return lay
