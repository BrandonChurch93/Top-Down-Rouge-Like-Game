"""Leave prompt (Screen 22 of SCREENS-run.md, State A; LR59): LEAVE THE RUN? over the dimmed Pause. The player
picks Save and leave, End the run (which opens its own confirm, screens/end_run_confirm.py) or Cancel.
Rulings: RULINGS-6 R32 (a failed save: the prompt stays, Save and leave is not dimmed, the `Progress cannot be
saved` banner never takes focus; P2C-193 (d): it stands under the HUD's row of level, health and gold where the
HUD is drawn, at the page's top on the sideways phone), R33 (the dimmed Pause is under it),
KIT-GAP G7 (End the run is button.warn, not the loud red).
Part 2: `pause 8` and P2-44 (the sideways phone, both moments: Save and leave at the left, End the run at the
right, each with its line under it, Cancel centred under both at its word's width; the other shapes stacked,
Cancel at the foot); G2R-13 point 20 (the one head part); G2R-13a point 7 (the lines are `body` Bold); the dim
over a run panel is 45%; SHARED S7 (no width is named for this prompt: it takes the plain prompt's rule).
Run:  bash <slot.sh> python3 make.py leave_prompt --text-scale all
"""
import math

from dk import chrome, hud, widgets as w
from dk.box import Box, r05
from dk.chrome import Screen
from dk.el import K, num, LayoutError

ID = 'UI26'
TITLE = 'Leave prompt'
SHEETS = ['UI26']                  # Round 5 UI26 moment 2 (four shapes)
KEPT_SHARE = 0.75                  # BALANCE.md gold_kept_on_death


def kept(gold):
    """The gold a run keeps when it is ended or restarted: floor(collected x 0.75), no bonus (Screen 22)."""
    return math.floor(gold * KEPT_SHARE)


def moments():
    # Sample A (seed 20015, Land 1 level 1) at 07:42: gold 624, so 468 is kept.
    a = {'gold': 624, 'focus': 'save', 'banner': None}
    return [
        {'id': 'leave_prompt', 'entry': 'Pause, LEAVE', 'state': a,
         'note': 'LEAVE THE RUN? over the dimmed Pause: Save and leave (gold) with what it does under it, End the '
                 'run (muted warning) with the gold kept, 468 of 624, and Cancel. No X and no Back arrow.'},
        {'id': 'leave_save_failed', 'entry': 'Leave prompt, Save and leave, the write fails',
         'state': dict(a, banner='cannot_save'),
         'note': 'The save failed (R32): the run stays frozen on the prompt, Save and leave is not dimmed, the '
                 'banner Progress cannot be saved stands at the top of the design box with Retry save; the focus '
                 'stays on Save and leave; Cancel is the way back to Pause.'},
    ]


# ------------------------------------------------------------------ parts only this prompt uses
SAVE = ('run.pause.leave_save_btn', 'main')
END = ('run.pause.leave_end_btn', 'warn')
CANCEL = ('run.pause.leave_cancel', 'second')
OPENER = 'LEAVE'                   # the name, in the Pause, of the button that opens this prompt (P2C-193 (ah) (2))


def _act(a): return (K(a[0]), a[1], {})


def _plan(S, pw, side, descs, tight, rule):
    """The prompt at that width: side=True, the two choices side by side, each with its line under it, Cancel
    centred under both; else one under the other, each with its line, Cancel at the foot. tight: the spare padding
    down to S.pad_min (RULINGS-3 T1 point 3). None where a button's word or a line's word does not stand."""
    iw = pw - 2 * S.panel_in
    title = K('run.pause.leave_title')
    small = S.name == 'sideways_phone'
    H = w.head_h(S, iw, title, small=small, rule=rule, word2=True)
    g, G = (S.pad_min, S.pad_min) if tight else (S.pad_s, S.pad)
    pair = [_act(SAVE), _act(END)]
    if side:
        if w.buttons_step(S, [(iw, pair)]) == 'stack': return None
        cols = w.buttons_widths(S, iw, pair)
        bh = [w.row_h(S, pair)] * 2
        gi = max(w.button_step(S, cw, a[0], a[1], h=bh[0]) for a, cw in zip(pair, cols))
    else:
        if any(w.button_w(S, a[0], a[1], i=len(w.shapes.BTN_LADDER) - 1) > iw + w.TOL for a in pair): return None
        cols = [iw, iw]
        bh = [S.kind_h(SAVE[1]), S.kind_h(END[1])]
        gi = max(w.button_step(S, iw, a[0], a[1]) for a in pair + [_act(CANCEL)])
    if any(not d.word_fits(S, cw) or d.need(S, cw) > d.cap(S) for d, cw in zip(descs, cols)): return None
    dh = [d.h(S, cw) for d, cw in zip(descs, cols)]
    ch = S.kind_h(CANCEL[1])
    if side: body = bh[0] + g + max(dh)
    else: body = bh[0] + g + dh[0] + G + bh[1] + g + dh[1]
    ph = r05(max(H.h + g, S.panel_in) + body + G + ch + S.panel_in + 0.249)
    return dict(pw=pw, iw=iw, side=side, title=title, small=small, rule=rule, tight=tight, cols=cols, bh=bh, dh=dh, ch=ch, g=g, G=G,
                ph=ph, over=H.over, gi=gi, top=max(H.h + g, S.panel_in), one=H.lines == 1 and all(d.need(S, cw) == 1 for d, cw in zip(descs, cols)))


def _width(S, side, descs):
    """SHARED S7, the plain prompt's rule (no width is named for this prompt): as wide as its longest line asks on
    one line, up to the library's named value; the upright phone keeps the full column."""
    if S.is_upright: return S.box.w
    most = min(S.prompt_plain_w, S.box.w - 2 * S.pad)
    pair = [_act(SAVE), _act(END)]
    # the least: the buttons at the first step of their ladder (side by side at one height, point 16)
    least = (sum(w.button_w(S, a[0], a[1], i=0, h=w.row_h(S, pair)) for a in pair) + S.gap if side
             else max(w.button_w(S, a[0], a[1], i=0) for a in pair))
    pw = min(most, r05(least + 2 * S.panel_in + 0.249))
    while pw < most:
        p = _plan(S, pw, side, descs, False, True)
        if p and p['one']: break
        pw = min(most, pw + 4)
    return pw


def leave_panel(S, scr, st, top, under=None, keep=None):
    """The prompt's panel, centred in the design box and never above `top` (the foot of the standing banner's place).
    Sideways phone (`pause 8`): the painted stack where it stands under the banner, else the two choices side by
    side, the same in both moments. What gives way where the height misses (a larger Text size): the spare padding,
    then the width (past the named value, never past the design box less 2 times S.pad), then the head's rule.
    under, keep (P2C-193 (ah)): the view that opened the prompt (what chrome.parent() gave) and the banner's place.
    The panel stands over that view by the library's rule (chrome.over_parent(), stamp 23): seal on seal, and the
    words of the button that opened it, the Pause's LEAVE, covered whole or left whole, by the least move inside the
    design box that keeps S.pad_s clear of the banner's place (the rule's `wallet=`: a box the panel stays clear
    of). Only the opener is held; where the rule finds no room the panel stands as counted and its note says
    `OPENER CUT`.
    The computer (the lead's ruling of Dec 2, 2:57 AM MT on the round 3 read, a PROPOSAL of Project Planner: `The
    panel 880 px wide and 25 px lower on the computer, so that LEAVE is covered whole`): where the rule says
    `OPENER CUT` because the word reaches past the panel's side, the panel takes the least centred width that
    covers the word in width (read from chrome.words_box(), never past the design box less 2 times S.pad), and
    the library's rule is asked again and moves it down. At 100% that is 880 px and 25 px; no figure stands here.
    No other rule of this module's own moves the panel."""
    descs = [w.L(K('run.pause.leave_save_desc'), 'body', tone='bold', lines=4),
             w.L(K('run.pause.leave_end_desc', amount=num(kept(st['gold']))), 'body', tone='bold', lines=4)]
    room = S.box.y1 - top
    sides = (False, True) if S.name == 'sideways_phone' else (False,)

    def tries():
        # (1) as laid; (2) the spare padding down to S.pad_min; (3) wider than the named value, up to the design
        # box less 2 times S.pad (S7's outer bound), the least width that stands; (4) the head's rule.
        for tight, rule in ((False, True), (True, True)):
            for side in sides: yield _plan(S, _width(S, side, descs), side, descs, tight, rule)
        for rule in (True, False):
            for side in sides[::-1]:
                pw = _width(S, side, descs)
                while pw < S.box.w - 2 * S.pad:
                    pw = min(S.box.w - 2 * S.pad, pw + 4); yield _plan(S, pw, side, descs, True, rule)
            for side in sides: yield _plan(S, _width(S, side, descs), side, descs, True, rule)
    p = last = None
    for p in tries():
        if p: last = p
        if p and p['ph'] + p['over'] <= room + w.TOL: break
    else:
        need = f'{last["ph"] + last["over"]:g} pt of height' if last else 'more width than the shape has'
        raise LayoutError(f'the Leave prompt needs {need} and has {room:g} pt under the banner: its words are too '
                          f'many for this shape at this Text size; report it to the lead')
    def stand(p):
        b = S.box.centre(p['pw'], p['ph'] + p['over']); b = Box(b.x, max(b.y, top) + p['over'], p['pw'], p['ph'])
        return b, (chrome.over_parent(S, b, under, rise=p['over'], opener=OPENER, wallet=keep) if under is not None else None)
    b, fit = stand(p)
    if S.name == 'computer' and fit and not fit.seals and 'OPENER CUT' in (fit.note or ''):
        ob = chrome.words_box(S, under, OPENER)
        pw = r05(2 * max(S.box.cx - ob.x, ob.x1 - S.box.cx) + 0.249) if ob is not None else 0
        q = _plan(S, pw, p['side'], descs, p['tight'], p['rule']) if p['pw'] < pw <= S.box.w - 2 * S.pad + w.TOL else None
        if q and q['ph'] + q['over'] <= room + w.TOL:
            b2, fit2 = stand(q)
            if 'OPENER CUT' not in (fit2.note or ''): p, b, fit = q, b2, fit2
    if fit: b = fit.b                                         # where the seals rule makes it higher (.grew) the air stands over Cancel, the way back
    panel = chrome.over_note(w.panel(S, b, head=p['title'], small=p['small'], rule=p['rule'], word2=True, name='Leave prompt'), fit)
    scr.add(w.dim(S, 'panel'), panel)                         # a prompt over a run panel: 45%
    inner = Box(b.x + S.panel_in, b.y + p['top'], p['iw'], b.h - p['top'] - S.panel_in)
    cancel, inner = inner.cut_bottom(p['ch'], p['G'])
    ring = S.shows_focus and st.get('focus') == 'save'
    if p['side']:
        sbx = Box(inner.x, inner.y, p['cols'][0], inner.h); ebx = Box(inner.x1 - p['cols'][1], inner.y, p['cols'][1], inner.h)
        sb, sd = sbx.cut_top(p['bh'][0], p['g']); eb, ed = ebx.cut_top(p['bh'][1], p['g'])
        sd, ed = sd.top(p['dh'][0]), ed.top(p['dh'][1])
    else:
        sb, inner = inner.cut_top(p['bh'][0], p['g'])
        sd, inner = inner.cut_top(p['dh'][0], p['G'])
        eb, inner = inner.cut_top(p['bh'][1], p['g'])
        ed = inner.top(p['dh'][1])
    scr.add(w.button(S, sb, K(SAVE[0]), SAVE[1], focus=ring),
            descs[0].make(S, sd, align='center', valign='top', name='what Save and leave does'),
            w.button(S, eb, K(END[0]), END[1]),
            descs[1].make(S, ed, align='center', valign='top', name='what End the run keeps'))
    # Cancel: the full width under the thumb on the upright phone; as wide as its word asks, centred, on the rest
    # (`pause 8`, as painted), so it reads as the way back and not as a third way to leave.
    # Its word stands at the step of the other two (point 16: one group, one step).
    cb = cancel if S.is_upright else cancel.centre(w=min(cancel.w, r05(w.button_w(S, K(CANCEL[0]), CANCEL[1], i=p['gi']) + 0.249)))
    scr.add(w.button(S, cb, K(CANCEL[0]), CANCEL[1]))
    return b


# ------------------------------------------------------------------ the screen
def build(S, m):
    st = m['state']
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID)
    # Pause as it stood, whole, under the prompt's dim layer (R33). Its focus outline is off: the focus is in the prompt.
    # P2C-193 (d) (the lead's mail of Dec 1, 7:39 PM MT; P2C-188 (b)): the banner is a notice and keeps clear of the
    # HUD's row of level, health and gold on every shape where the HUD is drawn: it stands under that row and under
    # the Pause box beside it, S.gap lower. It may cover the kills (the upright phone, where they stand under the
    # gold): the library's `hide` then leaves them out, as for any overlay. On the sideways phone no HUD is drawn
    # under the Pause and the banner stays at the page's top.
    room = S.page
    if S.name != 'sideways_phone':
        R = hud.rooms(S)
        room = Box.ltrb(S.page.x, max(R['level_row'].y1, R['pause'].y1) + S.gap, S.page.x1, S.page.y1)
    # The lead's word of Dec 1, 9:12 PM MT, point 2 (a PROPOSAL of Project Planner): on the sideways phone, while the
    # banner stands, what it would cut of the Pause's head row is left out whole (the health plate, and the head's
    # word where the banner cuts it): the Pause is told the banner's box (state 'cover') and leaves them out itself.
    ban = chrome.banner(S, st['banner'], room) if st['banner'] else None
    over = {}
    if ban and S.is_upright: over['hud_hide'] = ('kills',)
    if ban and S.name == 'sideways_phone': over['cover'] = (ban.b.x, ban.b.y, ban.b.w, ban.b.h)
    par = chrome.parent(S, 'pause', 'pause_build', state=dict({'focus': None}, **over))
    scr.add(par)
    # The prompt is planned and placed for the room under the banner whether the banner is up or not, so nothing
    # moves under the thumb when a save fails.
    top = room.y + chrome.banner_h(S, 'cannot_save') + S.gap
    leave_panel(S, scr, st, top, under=par, keep=Box(room.x, room.y, room.w, top - S.pad_s - room.y))
    if ban: scr.add(ban)                                                # after the prompt, over the dim layer (R32)

    scr.propose('The focus opens on Save and leave. Why: it is the choice that loses nothing, so a press made by '
                'habit is safe; the plan names no default for this prompt (the End the run confirm opens on Cancel).')
    scr.propose('The prompt is as wide as its longest line asks on one line, up to the plain prompt\'s named value '
                '(SHARED S7 names no width for the Leave prompt). Why: one rule for every prompt that is words and '
                'buttons; each choice\'s line then stands on one line under its button where the shape allows.')
    scr.propose('The prompt is sized and placed for the room under the Progress cannot be saved banner whether the '
                'banner is up or not. Why: when a save fails the banner appears and no button moves under the thumb.')
    return scr.layout()
