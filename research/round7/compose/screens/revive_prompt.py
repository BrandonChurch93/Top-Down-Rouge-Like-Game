"""Revive prompt (Screen 23 of SCREENS-run.md, moment 1): FALLEN over the frozen lethal frame.
The player picks Rise again or Fall. Back does nothing and there is no X (LR28, exact rules I4).
Rulings: RULINGS-6 R35 (the save: 0 / 150, the rest a dash), R36 (edge vignette, the panel where LR153 puts it,
with its own local dim); RULINGS-G2 Part 2: P2-16 (the side panel's width for FALLEN: 309, 400 pt, 718 px, its
inner edge 1 L clear of the rider's ring), P2-35 (the red ring, 3 L across, by code), N6 and `victory Q10` (the
head: `display` by fit with the head's seal, the rule with its diamond), `victory Q13` (the line in `body` Bold,
broken at the full stop where one line does not hold), point 16 (the two buttons side by side at one height).
P2C-100 (7:35 AM MT, Dec 1): (a) on the iPad the two plates stand one over the other at their full step, and the
panel is as wide as leaves 1 L clear of the ring (no wider than 400) where the head, the line in two lines and
both plates hold at the three Text sizes, else 400; (b) the sideways phone stands side by side at the last step.
Run:  bash ../dk_decisions/round7/lead/g2/slot.sh python3 make.py revive_prompt --text-scale all
"""
import math
from dk import chrome, hud, shapes, widgets as w
from dk.box import Box, r05
from dk.chrome import Screen
from dk.el import K, F, LayoutError, rect, ring, group
from screens import victory as V

ID = 'UI65'
TITLE = 'Revive prompt'
SHEETS = ['UI65', 'UI30']          # Round 6 UI65-1 to -4; Round 5 UI30 moment 1

CLEAR_L = 4.0                      # R36: nothing is tinted within 4 L of the rider's ground pivot
RING_CLEAR_L = 1.0                 # P2-16: the panel's inner edge stands 1 L clear of the ring
AIR_HEAD_LEAST = 2.5               # the least air under the head the lead has ruled (9:12 PM MT, Dec 1), where the panel's air gives
STACKED = ('upright_phone', 'ipad')    # one plate over the other at the full step (the iPad: P2C-100 (a))
INK = {'vignette': 'rgba(58,6,10,.68)',            # PROPOSAL: crimson-dark at the edge; the ground still shows (R36)
       'vignette_mid': 'rgba(74,8,12,.26)',        # PROPOSAL: half way from the clear ring to the edge
       'ring': 'rgba(214,44,40,.92)',              # STAND-IN (P2-35, K): the red ring's line, by code
       'ring_soft': 'rgba(214,44,40,.30)'}         # STAND-IN (P2-35, K): its soft outer line


def moments():
    # R35: Health rank 5 and Revive owned: 0 / 150. Clock, level, gold and kills are a dash (fixture 'dash').
    # No floating damage number stands in the frozen frame (PROPOSAL, said in build()).
    hud_state = {'fixture': 'dash', 'hp': 0, 'max_hp': 150, 'paused': True, 'stick': 'hidden', 'damage_numbers': 'off'}
    return [{'id': 'revive_prompt', 'entry': 'The knight reaches 0 health with an unused Revive',
             'state': {'hud': hud_state, 'pct': 50, 'left': 1,
                       'right_holds': None},       # the frozen frame: no boss and no chest at the rider's right
             'note': 'FALLEN beside the fallen rider (below him on the upright phone); the field frozen under an '
                     'edge vignette; the red ring round the rider; HUD 0 / 150, the other HUD values a dash (R35)',
             'ref': '/tmp/ref/r_up.webp'}]


def pivot_of(rider):
    """The rider's ground pivot: under the mount's hooves."""
    return rider.cx, rider.y1 - rider.h * 0.25


def vignette(S, pivot):
    """R36: crimson-dark at the screen's edges only. An ellipse centred on the rider's ground pivot that reaches the
    screen's far sides: clear inside 4 L on the short axis (more on the long one), strongest at the edge."""
    rx, ry = max(pivot[0], S.W - pivot[0]), max(pivot[1], S.H - pivot[1])
    clear = min(0.9, CLEAR_L * V.named(S, 'knight_l') / min(rx, ry))
    fill = (f'radial-gradient(ellipse {rx:g}px {ry:g}px at {pivot[0]:g}px {pivot[1]:g}px, rgba(74,8,12,0) {clear * 100:.1f}%, '
            f'{INK["vignette_mid"]} {(clear + 1) * 50:.1f}%, {INK["vignette"]} 100%)')
    return rect(S.screen, fill, name='edge vignette (R36)', bleed=True)


def ring_box(S, pivot):
    d = r05(V.named(S, 'fallen_ring_l') * V.named(S, 'knight_l'))
    return Box(r05(pivot[0] - d / 2), r05(pivot[1] - d / 2), d, d)


def fallen_ring(S, pivot):
    """STAND-IN (P2-35, `victory Q11`): the red ring round the fallen rider, 3 L across, drawn by code: an outline
    with its four points, the ground inside it left as it is (never a filled disc)."""
    b = ring_box(S, pivot); l = V.named(S, 'knight_l'); lw = max(1.5, r05(l * 0.05)); d = r05(l * 0.22)
    kids = [ring(b.outset(lw), INK['ring_soft'], lw * 2, name='FALLEN ring, soft line', bleed=True),
            ring(b, INK['ring'], lw, name='FALLEN ring', bleed=True)]
    for nm, (x, y) in (('top', (b.cx, b.y)), ('right', (b.x1, b.cy)), ('foot', (b.cx, b.y1)), ('left', (b.x, b.cy))):
        kids.append(rect(Box(r05(x - d / 2), r05(y - d / 2), d, d), INK['ring'], rotate=45, name=f'FALLEN ring point, {nm}', bleed=True))
    return group(b.outset(d), kids, 'red ring round the fallen rider, 3 L across (STAND-IN: by code; Art owed, no kit piece: P2-35, sheet item 61)', bleed=True)


class Line:
    """The line under the title (`victory Q13`): `body` Bold. One line where the panel holds it; else two lines
    broken at the full stop, laid in a box as wide as its longer half so the break falls there; else it wraps."""
    def __init__(self, S, words, iw):
        self.words = words; self.iw = iw
        whole = w.L(words, 'body', tone='bold')
        if whole.width(S) <= iw + 0.01: self.l = whole; self.bw = iw; self.how = 'one line'; return
        halves = []
        for t in {words.text, self._longest(S, whole)}:
            a, _, b = t.partition('. ')
            halves += [w.L(F(a + '.', 'measure only: the first sentence'), 'body', tone='bold').width(S),
                       w.L(F(b, 'measure only: the second sentence'), 'body', tone='bold').width(S)]
        bw = max(halves)
        if bw <= iw + 0.01: self.l = w.L(words, 'body', tone='bold', lines=2); self.bw = bw; self.how = 'two lines, broken at the full stop'
        else: self.l = w.L(words, 'body', tone='bold', lines=3); self.bw = iw; self.how = 'wrapped'
        if self.l.need(S, self.bw) > self.l.cap(S):
            raise LayoutError(f'FALLEN: the line needs {self.l.need(S, self.bw)} lines in {self.bw:g} pt')

    def _longest(self, S, line):
        far = [x.text for st in line._sts() for x in line._far(S, st)]
        return max(far, key=len)

    def h(self, S): return self.l.h(S, self.bw)

    def make(self, S, box):
        return self.l.make(S, box.centre(w=self.bw), align='center', name='revive subline')


class Plan:
    """What the FALLEN panel holds at a width, measured before it is placed."""
    def __init__(self, S, st, pw, give=0):
        self.pw = pw; iw = pw - 2 * S.panel_in
        # give: the points the panel's air gives up where a Text size does not hold the panel clear of the ring
        # (the lead's rulings, 8:55 PM and 9:12 PM MT, Dec 1; the upright phone at 150% on stamp 23): first the air
        # over the plates, from S.pad down to S.pad_s, then the air under the head, down to AIR_HEAD_LEAST (the line's
        # own air over its capitals still shows a gap under the rule's diamond). The ring, the words' sizes, the two
        # plates' heights and the gap between the two plates stand. Past that the build stops and says so.
        self.give = give
        self.air_plates = max(S.pad_s, S.pad - give)
        self.lift = give - (S.pad - self.air_plates)
        if S.pad_s - self.lift < AIR_HEAD_LEAST - 0.01:
            raise LayoutError(f'the FALLEN panel lies over the ring round the rider by {give:g} pt: the air over the plates gives '
                              f'{S.pad - S.pad_s:g}, the air under the head {S.pad_s - AIR_HEAD_LEAST:g} at most')
        self.air_head = S.pad_s - self.lift
        self.acts = [(K('run.revive.rise'), 'main'), (K('run.revive.fall'), 'second')]
        self.line = Line(S, K('run.revive.subline', pct=st['pct'], n=st['left']), iw)
        self.stacked = S.name in STACKED or w.buttons_step(S, [(iw, self.acts)]) == 'stack'
        self.btn_h = S.main_h + S.gap + S.second_h if self.stacked else w.row_h(S, self.acts)
        self.head = w.head_h(S, iw, K('run.revive.title'), small=S.name == 'sideways_phone', rule=True)
        self.h = r05(self.head.h + self.air_head + self.line.h(S) + self.air_plates + self.btn_h + S.panel_in + 0.249)

    def fill(self, S, scr, inner):
        if self.lift: inner = Box(inner.x, inner.y - self.lift, inner.w, inner.h + self.lift)     # the air under the head gave this
        line, inner = inner.cut_top(self.line.h(S), self.air_plates)
        scr.add(self.line.make(S, line))
        acts = inner.bottom(self.btn_h); (rise, _), (fall, _) = self.acts
        if self.stacked:                                    # the action above, Fall at the foot (G2R-5 point 5)
            a, b = acts.down([S.main_h, S.second_h], S.gap)
        else:                                               # gold at the left, one height (point 16)
            a, b = acts.across(w.buttons_widths(S, acts.w, self.acts), S.gap)
        scr.add(w.button(S, a, rise, 'main', focus=S.shows_focus), w.button(S, b, fall, 'second'))


def ring_room(S, st):
    """The width between the page's edge and a line 1 L clear of the ring, at the rider's side that has less."""
    R = hud.rooms(S, st['hud']); rb = ring_box(S, pivot_of(R['rider'])); l = V.named(S, 'knight_l')
    return min(S.page.x1 - (rb.x1 + RING_CLEAR_L * l), rb.x - RING_CLEAR_L * l - S.page.x)


def holds(S, st, pw):
    """P2C-100 (a): at this width the head stands as it does at the ruled width, the line holds in two lines, both
    plates hold their words at the full step, and the open field holds the panel's height."""
    try:
        plan = Plan(S, st, pw); ruled = Plan(S, st, S.side_fallen_w); iw = pw - 2 * S.panel_in
    except LayoutError:
        return False
    field = hud.rooms(S, st['hud'])['field']
    return (plan.line.how != 'wrapped' and plan.head.size >= ruled.head.size - 0.01 and plan.head.seal == ruled.head.seal
            and all(w.button_w(S, words, kind, False, None, 0, None, None) <= iw + 0.01 for words, kind in plan.acts)
            and plan.h + plan.head.over <= S.page.y1 - (field.y + S.pad) + 0.01)


def panel_w(S, st):
    """The side panel's width. Side by side: the ruled width (P2-16). One plate over the other on a wide shape
    (the iPad, P2C-100 (a)): as wide as leaves 1 L clear of the ring, no wider than the ruled width, where
    everything holds at the three Text sizes; else the ruled width. One width on a shape, whatever the Text size."""
    if S.name not in STACKED or S.is_upright: return S.side_fallen_w, 'ruled'
    pw = min(S.side_fallen_w, math.floor(2 * ring_room(S, st)) / 2)
    if pw < S.side_fallen_w and all(holds(shapes.get(S.name, sc), st, pw) for sc in shapes.TEXT_SCALES):
        return pw, 'clear'
    return S.side_fallen_w, 'ruled, the narrower width does not hold'


def build(S, m):
    st = m['state']
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID)
    # The last live frame, where it stood (LR153): the HUD lays the field and the rider. The vignette and the ring
    # go on the field and under the HUD's own parts, so the health readout and the Pause box keep their contrast.
    run = list(chrome.hud(S, st['hud']))
    under = [e for e in run if str(e.get('name', '')).startswith('the field')]
    if not under: raise LayoutError('dk/hud.py gave no element named "the field ..."; ask the HUD writer')
    R = hud.rooms(S, st['hud']); rider = R['rider']; field = R['field']; pivot = pivot_of(rider)
    l = V.named(S, 'knight_l'); rb = ring_box(S, pivot)
    # The ring stands on the field, round the fallen rider: it is laid inside the field's own group, so it is
    # ground with the field and keeps its place on the rider in any window (P2C-161 (b), P2C-170 (b) (2)).
    scr.add(V.on_field(under, fallen_ring(S, pivot)))
    scr.add(vignette(S, pivot))
    scr.add([e for e in run if e not in under])          # the HUD's pieces come with the HUD writer's pins (P2C-151 (c))

    top = field.y + S.pad                                    # a pad under the HUD's lowest edge
    open_field = Box(S.page.x, top, S.page.w, S.page.y1 - top)
    if S.is_upright:
        plan = Plan(S, st, S.page.w); side = 'bottom'; within = open_field
    else:
        pw, why_w = panel_w(S, st); plan = Plan(S, st, pw)
        # The side: at the rider's right, as painted; at his left only where a boss or a chest stands at his right
        # in the frozen frame (LR153, PROPOSAL). The inner edge stands 1 L clear of the ring where the page holds
        # the panel there; else the panel keeps its width and stands at the page's edge.
        side = 'left' if st['right_holds'] else 'right'
        edge = rb.x - RING_CLEAR_L * l if side == 'left' else rb.x1 + RING_CLEAR_L * l
        x0, x1 = (open_field.x, max(edge, open_field.x + plan.pw)) if side == 'left' else (min(edge, open_field.x1 - plan.pw), open_field.x1)
        # beside the rider: at his height where the open field has the room above and below him, else centred in it
        half = min(rider.cy - open_field.y, open_field.y1 - rider.cy); need = plan.h + plan.head.over
        y0, y1 = (rider.cy - half, rider.cy + half) if 2 * half >= need else (open_field.y, open_field.y1)
        within = Box(x0, y0, x1 - x0, y1 - y0)
        side = 'right' if side == 'left' else 'left'         # the panel hugs the edge of `within` nearest the rider
    def lay_panel(plan):
        return chrome.side_panel(S, plan.pw, plan.h, side=side, rider=rider, within=within, head=K('run.revive.title'),
                                 rule=True, name='FALLEN panel')
    sp = lay_panel(plan)
    if S.is_upright:
        # Where a Text size does not hold the panel clear of the ring, the panel's air gives the points (Plan).
        # The seal's top stands clear of the ring's foot point, which reaches half its diagonal under the ring's line.
        tip = math.ceil(2 * r05(V.named(S, 'knight_l') * 0.22) * 0.7071 - 0.01) / 2
        over = rb.y1 + tip - (sp.b.y - sp.head.over)
        if over > 0.01:
            plan = Plan(S, st, plan.pw, give=math.ceil(2 * over - 0.01) / 2); sp = lay_panel(plan)
    b = sp.b
    if b.w < plan.pw - 0.01 or b.h < plan.h - 0.01:
        raise LayoutError(f'the FALLEN panel needs {plan.pw:g} by {plan.h:g} and the open field gives it {b.w:g} by {b.h:g}')
    clear = (b.y - sp.head.over - rb.y1) if S.is_upright else (rb.x - b.x1 if b.cx < rb.cx else b.x - rb.x1)
    if clear < 0: raise LayoutError(f'the FALLEN panel lies {-clear:g} over the ring round the rider')
    scr.add(sp)                                              # the local dim and the panel with its head (R36)
    plan.fill(S, scr, sp.inner)
    FACTS[(S.name, S.text_scale)] = dict(panel=[round(x, 1) for x in b.list()], clear_l=round(clear / l, 2), clear=round(clear, 1),
                                         line=plan.line.how, stacked=plan.stacked, h=round(b.h, 1), head=round(sp.head.h, 1), head_over=round(sp.head.over, 1),
                                         air_head=plan.air_head, air_plates=plan.air_plates, give=plan.give, ring_foot=round(rb.y1, 1), step=0 if plan.stacked else w.buttons_step(S, [(b.w - 2 * S.panel_in, plan.acts)]).i, width=b.w)

    if clear < RING_CLEAR_L * l - 0.5:
        scr.propose(f'The panel keeps its ruled width and stands at the page\'s edge; its inner edge is {clear / l:.2f} L '
                    'clear of the ring, not 1 L. Why: the page does not hold the ruled width and 1 L both (P2-16); '
                    + ('the narrower width that leaves 1 L does not hold the head, the line in two lines and both plates '
                       'at the three Text sizes (P2C-100 (a)), and the ring and the rider stay uncovered.' if plan.stacked else
                       'the width keeps the two buttons side by side, and the ring and the rider stay uncovered.'))
    scr.propose('The edge vignette is drawn by code: an oval gradient centred on the rider, clear to 4 L on the short axis, crimson-dark '
                '68% at the edge. Why: R36 gives the rule and leaves the strength to a build check; a gradient '
                'keeps the rider and every mark near him untinted on all four shapes.')
    scr.propose('On wide shapes the panel stands at the rider\'s right, as painted, and at his left only where a boss '
                'or a chest stands at his right in the frozen frame; under the HUD, at the rider\'s height where the '
                'field has the room, else centred in the field. Why: LR153 says side placement that leaves the rider '
                'and nearby marks uncovered; one known place is found faster than a panel that changes sides, and the '
                'two things a player must still see after a death are the boss and an unopened chest.')
    scr.propose('Floating damage numbers are cleared on the frame that freezes for FALLEN. Why: a number frozen in '
                'mid-flight is noise beside the panel, and under the edge vignette it measured 2.0 to 2.9 to 1, under '
                'the 3 to 1 floor for large words.')
    # The prompt is drawn over the frozen field with the HUD under it, so the layout says `over_field` and the HUD
    # keeps its own pins (P2C-151 (c)). The prompt's own pieces are one block (P2C-141 (e)): each takes `centre`,
    # which is the block's own place, the design box times s centred in the real safe box. PROPOSAL, said to the
    # lead in READING.md (b) 5.
    lay = scr.layout(); lay['over_field'] = True
    if plan.give:
        lay['notes'] = list(lay.get('notes', [])) + [
            f'At this Text size the FALLEN panel does not hold clear of the ring round the rider with its full air. The '
            f'panel\'s air gives {plan.give:g} pt: the air over the plates is {plan.air_plates:g} pt (not {S.pad:g}) and the air '
            + (f'under the head {plan.air_head:g} pt (not {S.pad_s:g}). ' if plan.air_head < S.pad_s - 0.01 else
               f'under the head keeps its {S.pad_s:g} pt. ') +
            f'The ring, the words\' sizes, the two plates\' heights '
            f'and the gap between the two plates stand. The other Text sizes keep their air.']
    for e in lay['elements']:
        if 'pin' not in e and not ((e.get('bleed') or e.get('dim')) and V.whole_window(S, e)): e['pin'] = 'centre'
    return lay


FACTS = {}      # what each build measured, for the writer's count (read by no screen)
