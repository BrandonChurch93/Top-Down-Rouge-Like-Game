"""Codex: Achievements (list id `codex_achievements`; SCREENS-menus.md lines 33 to 34, 269 to 281, 484, 505;
RULINGS-6 Part 3: WL, FX, M72, M73; RULINGS-G2 G2R-13 Part 1 and Part 2: SHARED N3, N9, S11, `codex_achievements Q6`).
The nine tasks, how far each has got and what it gives. Nothing is claimed here: a finished task shows its bar
full, a tick, `{count} of {count}` and DONE.
Count:  python3 make.py codex_achievements --text-scale all --no-render

STAND-IN after the kit switch of Dec 1 (P2C-147 (p); each names its part; the list is look/RULES.md, Stand-ins):
- the nine emblems' size on the sideways phone, the iPad and the computer: the icon box until the library names
  a value (`codex_emblem` is 56 pt on the upright phone, P2-31). The emblems themselves are the kit's since kit
  load 2 (`icon.achievement.<id>`, P2C-131 (a)); the placeholder and its ART OWED name left.
- the chosen row's rim on the sideways phone: a gold line and glow by the library's code on `plate.row`.
- the tick of a finished task inside the full bar on the iPad and the computer: the kit's `icon.tick` is gold and
  is faint on the gold fill (P2C-147 (i)); it waits for a tick in dark ink for a gold ground.
Ended by the switch: the bar (`bar.groove.track`), the padlock in a laurel (`icon.laurel_padlock`), the prize's
tile (`well.art`, `well.art.locked`, `icon.padlock`). The words of the Reward line with no gold plate are accepted
as drawn (P2C-143 (c), item 78): not a stand-in.
"""
import re

from dk import art, strings, widgets as w
from dk.box import Box, r05
from dk.el import K, N, el, num, picture, text

from . import _codex as cx

ID = 'codex_achievements'
TITLE = 'Codex: Achievements'
SHEETS = ['UI79', 'UI44']           # Round 6 UI79-1 to UI79-4, which follow Round 5 UI44-1 to UI44-4

# PROPOSAL: the order of the painted Round 6 list (UI79), not the catalogue's. Why: the tasks a new save moves first
# (levels cleared, lords beaten) stand first; the catalogue's order opens on four tasks an early save has not touched.
ORDER = ['achievement_dawnbringer', 'achievement_rider_of_every_beast', 'achievement_unbroken_oath',
         'achievement_forge_master', 'achievement_bound_in_union', 'achievement_unscathed',
         'achievement_all_six_ablaze', 'achievement_slayer_of_hosts', 'achievement_keeper_of_the_bestiary']
PROGRESS_MIN = 64                   # PROPOSAL: the least length of a progress bar beside its count; under it the count stands under the bar
PANE = (0.30, 0.46)                 # sideways: the pane's share of the width beside two columns of rows (MEASURED on UI79-4_m1 take 2: about 0.27) and beside one (PROPOSAL)
REFS = {'list_save_a': cx.R6 % ('UI79-3_m1 take 2', '934x1684')}          # the boards' painted pictures
INSIDE = {'ipad': (True, False), 'computer': (True, False)}          # P2C-97 (b): the count inside the bar on the iPad and the computer; the phones as built
OUTLINE = 'hud_clock_outline'       # P2C-97 (b): the cream outlined numerals of the HUD's health bar (P2C-58; treatment `outline`, P2C-23 (e))
TRACK = 'bar.groove.track'          # the task's bar: the kit's pale-rimmed track with a point at each end, as painted (kit order 3.23; landed with the kit switch of Dec 1, P2C-147 (p)); before it `bar.xp.track`
LAUREL_LOCK = 42 / 77                # MEASURED by the writer on the kit's icon.laurel_padlock.png (210 by 77 px), Dec 1: its padlock stands on rows 15 to 56 of the 77
DONE_ONE = 'achievement_unscathed'  # rule FX: the one task shown finished (its count is 1, the least of the nine)


def moments():
    A = 'Save A: wallet 1,997, Keep Levels 1 to 3 cleared'; B = 'Save B: wallet 4,825, Keep Levels 1 to 9 cleared'

    def mo(mid, entry, note, **state):
        return {'id': mid, 'entry': entry, 'state': dict({'save': 'A'}, **state), 'note': note}
    return cx.with_refs([
        mo('list_save_a', 'Codex, Achievements tab',
           f'{A}. Dawnbringer 3 of 80, Rider of Every Beast 0 of 9, Unbroken Oath 0 of 8; none done, 0 of 9. '
           f'{cx.FX} (a dash for each count the save does not state)'),
        mo('one_done', 'Codex, Achievements tab, after a level won without a hit',
           f'{cx.FX}. Save B with Unscathed finished: bar full, tick, 1 of 1, DONE, the Winged Helm no longer locked; 1 of 9',
           save='B', done=(DONE_ONE,), select=DONE_ONE),
        mo('list_save_b', 'Codex, Achievements tab', f'{B}. Dawnbringer 9 of 80, Unbroken Oath 0 of 8, Rider of Every Beast 0 of 9. '
           f'{cx.FX} (a dash for each count the save does not state)', save='B'),
        dict(mo('list_scrolled', 'Codex, Achievements tab, the list scrolled to its end',
                f'{A}. The ninth task, Keeper of the Bestiary, in view; the header, the tabs and the count have not moved. '
                f'Where the top of the window at the end stop would cut through letters, the list ends with a tail of '
                f'bare ground under the last row, the least that sets the cut between two rows or in a plate\'s padding (P2C-186 (b); '
                f'the rulings on the list\'s end of Dec 1, for P2C-193). '
                f'{cx.FX} (a dash for each count the save does not state)', scroll='end', select=ORDER[-1]),
             shapes=['upright_phone', 'sideways_phone']),
    ], REFS)


# ------------------------------------------------------------------ the nine tasks, read from the catalogue
def target(deed):
    """A task's target, the number in the catalogue's `Target and unit` (`80 level IDs`)."""
    return int(re.search(r'(?<![\w`])(\d[\d,]*)(?![\w`])', cx.row(deed)['target and unit']).group(1).replace(',', ''))


def prize(deed): return cx.row(deed)['reward id']


def standing(deed, st):
    """(count done or None where no save states it, target, finished)."""
    t = target(deed)
    if deed in (st.get('done') or ()): return t, t, True
    return cx.SAVES[st['save']]['deeds'].get(deed), t, False


def _done(deed, st):
    done = standing(deed, st)[0]
    return cx.dash('an achievement count') if done is None else num(done)


def _count(deed, st):
    return K('menu.achievements.progress', done=_done(deed, st), count=num(target(deed)))


TICK_DARK = True                    # True when the piece `icon.tick.dark` is in parts/parts.json (asked of the compose tool builder 10:10 PM MT, Dec 1; STATED by him 10:21 PM MT: it comes with release 5). Until then the kit's gold tick stands inside the bar too

def _count_line(deed, st, lines=1, style=None, dark=False, own=False):
    """The count in `value`; a finished task has a tick before it (M73). style: OUTLINE where it stands inside its
    bar. dark: the count stands inside its bar; a finished task's bar is full in gold and the kit's gold tick is
    lost on it, so the tick is then in the bar's dark ink (the lead's ruling of 10:02 PM MT, Dec 1, PROPOSAL of
    Project Planner; `#0c0906`, the base of the outline treatments, my PROPOSAL for the ink). The two ticks are one
    picture in two inks: the same box, so no measure moves."""
    return cx.LL(_count(deed, st), 'value', icon=('tick.dark' if dark and TICK_DARK else 'tick') if standing(deed, st)[2] else None, lines=lines, style=style,
                 **(dict(own_words=True, note=cx.OWN, far=_full(deed)) if own else {}))


def _count_w(S, st, style=None):
    """One width for every row's count, so the bars end on one line: the widest count there can be (the blanks at
    their longest values, as Slayer of Hosts reaches them), its tick included."""
    return max(cx.LL(_count(d, st), 'value', icon='tick', style=style).width(S) for d in ORDER) + (_tick_gap(S) - r05(S.pad_s / 2) if style == OUTLINE else 0)


def _tick_gap(S):
    """The air between the tick and the count inside a bar (PROPOSAL): S.pad_s, twice the library's gap of a line's
    icon. The outlined numerals carry their rim outside their letters, and at the library's gap the dark tick
    touched the `1` of `1 of 1` (seen on round 3: `one_done_computer.webp` at the three Text sizes, `one_done_ipad.webp`
    at 100% and 125%). The count's width (_count_w) and the bar's test (_holds_inside) count it."""
    return S.pad_s


def _task(deed):
    key = f'achievement.{deed}.task'
    return K(key, count=num(target(deed))) if '{count}' in strings.text(key) else K(key)


def _name(deed): return w.L(N(deed), 'name', lines=2)


def _task_line(deed):
    """The task's line in its row. Own words (the lead's ruling C of 2:57 AM MT, Dec 2): the line states the task's
    own target, which never changes in place, so its room is that of its own words. Since the text tools' round 4
    pair the key's longest value is the task's own target (strings.key_longest(), the lead's mail of 3:05 AM MT,
    Dec 2, point 8), so the line needs no mark of its own and the lint reads it (before: the room of `250,000` for
    every task left an empty line under a shorter one)."""
    t = _task(deed)
    return cx.LL(t, 'small', tone='bold', lines=4, pitch=1.1)


def _full(deed):
    """The task's count when it is done: the longest value its count reaches in place (the room of an own-words count)."""
    return K('menu.achievements.progress', done=num(target(deed)), count=num(target(deed)))


class _Reward:
    """The reward's words (P2C-43 (b)): `Reward:` in `small`, gold (`menu.achievements.reward_label`), over the prize's
    name from the catalogue in `small` Bold, cream, as painted. one_line: the two on one line where the widest of
    the nine names holds beside the label in that width (one answer for a shape and a Text size, never by the case)."""
    def __init__(self, deed, one_line=False):
        self.label = cx.LL(K('menu.achievements.reward_label'), 'small', tone='gold')
        self.name = w.L(N(prize(deed)), 'small', tone='bold', lines=3, pitch=1.1); self.one_line = one_line

    def _gap(self, S): return S.pad_s / 2

    def _beside(self, S, width):
        return self.one_line and self.label.width(S) + self._gap(S) + max(w.L(N(prize(d)), 'small', tone='bold').width(S) for d in ORDER) <= width

    def word_fits(self, S, width): return self.label.word_fits(S, width) and self.name.word_fits(S, width)

    def h(self, S, width):
        return self.label.h(S, width) if self._beside(S, width) else self.label.h(S, width) + self.name.h(S, width)

    def make(self, S, box, align='left', name=None):
        if self._beside(S, box.w):
            lw, nw = self.label.width(S), self.name.width(S); x = box.x + ((box.w - lw - self._gap(S) - nw) / 2 if align == 'center' else 0)
            return [self.label.make(S, Box(x, box.y, lw, box.h), name=f'{name} label'), self.name.make(S, Box(x + lw + self._gap(S), box.y, nw, box.h), name=name)]
        lb, nb = box.cut_top(self.label.h(S, box.w), 0)
        return [self.label.make(S, lb, align=align, name=f'{name} label'), self.name.make(S, nb.top(self.name.h(S, box.w)), align=align, name=name)]


def _reward(deed, one_line=False): return _Reward(deed, one_line)


def emblem_side(S): return S.painted('codex_emblem') or S.iconbox       # P2-31: the painted medallion, 56 pt on the upright phone (UI79-3_m1 take 2); no other shape is named yet: the icon box STAND-IN there, a value the library names (no part)


def tile_h(S): return S.card_well           # the prize's picture tile, as high as a card's well (64, 56, 88, 104)


def tile_w(S): return w.well_w(S, tile_h(S))


def hair_w(S): return 2 * S.pad_s           # the room of an upright hairline between two columns of a row


def _bar_h(S): return S.pip + S.pad_s / 2


def _emblem(S, box, deed):
    """The task's emblem, the kit's `icon.achievement.<id>` (P2C-131 (a); kit load 2, the library's twenty-first
    stamp)."""
    return cx.icon(S, box, 'achievement.' + deed[len('achievement_'):], f'emblem {deed}')


def _badge_w(S): return w._badge_w(S, K('menu.achievements.done'), gold=True)        # the library's own badge width


def _prize(S, box, deed, st, name):
    """The prize in a picture tile (point 29): the knight in that armour or that dye, in full colour (point 30: a
    thing the player may know), the padlock at the centre of its foot until the task is done; then the gold DONE
    badge stands where the padlock stood, astride the tile's foot (M73). Every tile keeps the lower half of the
    badge's room under it, so nothing moves when a task is done (G2R-9 (2)). A dye has a swatch chip at the tile's
    top right corner (ART OWED: no swatch is painted; a marked box stands for it)."""
    p = prize(deed); fin = standing(deed, st)[2]
    tb = Box(box.cx - tile_w(S) / 2, box.y, tile_w(S), tile_h(S))
    t = w.tile(S, tb, cx.art_path(p, S=S, box=tb), locked=None if fin else 'known', tapped=False, label=f'{name} prize {p}')
    out = [t]
    if p.startswith('dye_'):
        side = S.badge_h; sb = Box(t.b.x1 - side - S.pad_s / 2, t.b.y + S.pad_s / 2, side, side)
        chip = w.placeholder(S, sb, 'ART', words=False); chip['name'] = f'PLACEHOLDER ART OWED: swatch {p}'
        out.append(chip)
    if fin:
        bw, bh = _badge_w(S), w.badge_h(S)
        out.append(w.badge(S, Box(t.b.cx - bw / 2, t.b.y1 - bh / 2, bw, bh), K('menu.achievements.done'), gold=True,
                           align='center', valign='center', name=f'{name} done'))
    return out


def _prize_h(S): return tile_h(S) + w.badge_h(S) / 2


def _prize_w(S): return max(tile_w(S), _badge_w(S))


def _count_room(deed, st):
    """The count as its room is kept: with the tick, done or not, on up to two lines where it stands under its bar.
    Own words (cx.OWN, the lead's ruling C of 2:57 AM MT, Dec 2): the room is that of the task's own count at its
    longest, the task done (`80 of 80`; `250,000 of 250,000` for Slayer of Hosts alone), not the key's longest for
    every task, which left an empty line under eight counts of nine (seen on round 3, the iPad at 150%)."""
    return cx.LL(_count(deed, st), 'value', icon='tick', lines=2, own_words=True, note=cx.OWN, far=_full(deed))


def _progress_h(S, width, cw, inside, deed, st):
    """The height of the progress block in that width. inside (the iPad and the computer, as painted): the count
    stands inside a bar as high as its line. Else the bar with the count at its right end where the bar keeps
    PROGRESS_MIN, or the bar with the count under it (the upright phone, as painted; a narrow column), the count
    on two lines where its longest value asks."""
    one = S.line_h('value')
    if inside: return one + S.pad_s / 2
    if width - cw - S.pad_s >= S.pt(PROGRESS_MIN): return one
    return _bar_h(S) + S.pad_s / 2 + _count_room(deed, st).h(S, width)


def _holds_inside(S, width, st):
    """P2C-97 (b): a bar that wide holds the count inside it where its well (the track between its caps) holds the
    longest count there can be, tick and all. PROPOSAL: the well's own width is the test, no air added: the longest
    count is the last task's when it is done (250,000 of 250,000), and every other count stands with far more air."""
    one = S.line_h('value') + S.pad_s / 2
    return w.bar_well(S, Box(0, 0, width, one), TRACK).w >= _count_w(S, st, OUTLINE)


def _progress(S, box, deed, st, cw, inside, name):
    """The bar and the count; a finished task has the bar full in gold and a tick before the count. Bar and count
    stand in the same place done or not."""
    done, t, fin = standing(deed, st); value = 1 if fin else (done or 0) / t; one = S.line_h('value')
    if inside:
        cwi = _count_w(S, st, OUTLINE)
        count = _count_line(deed, st, style=OUTLINE, dark=True).make(S, box.centre(w=min(cwi, box.w)), align='center', name=f'{name} count')
        if count.get('icon'): count['gap'] = _tick_gap(S)
        return [w.bar(S, box, value, track=TRACK, fill='bar.fill.gold', name=f'{name} bar'), count]
    if box.h > one + 0.01:
        bar, line = box.cut_top(_bar_h(S), S.pad_s / 2)
        return [w.bar(S, bar, value, track=TRACK, fill='bar.fill.gold', name=f'{name} bar'),
                _count_line(deed, st, lines=2, own=True).make(S, line, name=f'{name} count')]
    line, bar = box.cut_right(cw, S.pad_s)
    return [w.bar(S, bar.centre(h=_bar_h(S)), value, track=TRACK, fill='bar.fill.gold', name=f'{name} bar'),
            _count_line(deed, st).make(S, line, align='right', name=f'{name} count')]


def _plate(S, box, name, kids, *, selected=False):
    """A row on the kit's row plate (point 39). A row opens nothing (M73): it is read, except on the sideways phone,
    where a tap chooses the row whose prize the pane shows; the chosen row wears the selected rim (SHARED N3)."""
    tapped = selected is not None
    return el(box, f'row {name}', role='row' if tapped else 'read', part='plate.row', state='selected' if selected else None, children=kids)


def _words_fit(S, width, lines): return width > 0 and all(x.word_fits(S, width) for x in lines)


# The row of the upright phone, the iPad and the computer, in the painted order (UI79-1, UI79-2, UI79-3):
#   emblem | name                  prize tile | Reward:        form 'right' (upright phone and computer, as painted)
#          | task                             | {look}
#          | bar, count
#   emblem | name                  prize tile                  form 'under' (the iPad, as painted)
#          | task                  Reward: {look}
#          | bar, count
#   emblem | name, task                                        form 'stack' (a larger Text size: the words keep the
#   prize tile | bar, count, Reward: {look}                    row's width; the last step of the give-way order)
FORMS = {'upright_phone': ('right', 'under', 'stack'), 'ipad': ('under', 'stack'), 'computer': ('right', 'under', 'stack')}


def _cols(S, width, form, rw=None):
    """The columns of a row that wide, by form: dict of widths (the words' column `mid`, the prize's `pw`, the
    reward's `rw`). rw: the reward's width in the forms 'right' and 'under'; left out, the least that holds its
    widest word."""
    c = width - 2 * w.row_side(S); e = emblem_side(S) + hair_w(S)
    if form == 'right':
        rw = rw or _reward_word(S)
        return dict(c=c, pw=_prize_w(S), rw=rw, mid=c - e - _prize_w(S) - S.pad_s - hair_w(S) - rw)
    if form == 'under':
        pw = max(_prize_w(S), rw or _reward_word(S))
        return dict(c=c, pw=pw, rw=pw, mid=c - e - S.pad_s - pw)
    return dict(c=c, pw=_prize_w(S), rw=c - _prize_w(S) - S.pad, mid=c - e)


_rw = {}
_grid = {}                                                               # (shape, Text size, a row's width) -> the list's columns, written by build()'s plan() before a row is planned


def _reward_w(S, width, st, cw, form, inside):
    """The reward column's width in the forms 'right' and 'under': between the least that holds its widest word and
    what the words' column can give, the width at which the nine rows are lowest together (more rows in view).
    PROPOSAL: the painting's columns are kept; their widths are counted, not read off the painting, because the
    painted task lines are under the 12 pt floor."""
    key = (S.name, S.text_scale, round(width, 1), form, inside, st['save'], tuple(st.get('done') or ()))
    if key not in _rw:
        best = None; rw = _reward_word(S); cols = _grid.get((S.name, S.text_scale, round(width, 1)), 1); per = -(-len(ORDER) // cols)
        while True:
            ps = [_row_plan(S, width, d, st, cw, form, inside, rw=rw) for d in ORDER]
            if not all(ps): break
            hs = [p['h'] for p in ps]                                    # the list's height as _lay() lays it: in two columns the pair shares the higher (round 3: the sum of the nine chose a reward column that left the computer's rows at 125% higher, `list_save_a_computer_t125.webp`)
            total = sum(max(hs[k * per + r] for k in range(cols) if k * per + r < len(hs)) for r in range(per))
            if best is None or total < best[0] - 0.01: best = (total, rw)
            rw += S.pad_s
        _rw[key] = best[1] if best else None
    return _rw[key]


_lw = {}


def _reward_word(S):
    """The widest single word of the nine reward lines, their blanks at their longest values too."""
    k = (S.name, S.text_scale)
    if k not in _lw: _lw[k] = max(_longest_word(S, _reward(d)) for d in ORDER)
    return _lw[k]


def _longest_word(S, line):
    """The least width in which every word of a line stands whole (to the pt)."""
    lo, hi = 0, 4096
    while hi - lo > 1:
        mid = (lo + hi) // 2
        if line.word_fits(S, mid): hi = mid
        else: lo = mid
    return float(hi)


def _row_plan(S, width, deed, st, cw, form, inside, rw=None):
    if rw is None and form != 'stack': rw = _reward_w(S, width, st, cw, form, inside)
    k = _cols(S, width, form, rw)
    nm, tk, rw = _name(deed), _task_line(deed), _reward(deed)
    if not _words_fit(S, k['mid'], [nm, tk]) or not _words_fit(S, k['rw'], [rw]): return None
    pin = k['rw'] if form == 'stack' else k['mid']                      # the progress block's width
    if inside and not _holds_inside(S, pin, st): return None
    if not inside and not _count_room(deed, st).word_fits(S, pin): return None
    prog = _progress_h(S, pin, cw, inside, deed, st)
    words = nm.h(S, k['mid']) + tk.h(S, k['mid']); rh = rw.h(S, k['rw'])
    if form == 'right': body = max(emblem_side(S), words + S.pad_s / 2 + prog, _prize_h(S), rh)
    elif form == 'under': body = max(emblem_side(S), words + S.pad_s / 2 + prog, _prize_h(S) + S.pad_s / 2 + rh)
    else: body = max(emblem_side(S), words) + S.pad_s + max(_prize_h(S), prog + S.pad_s / 2 + rh)
    return dict(k, form=form, words=words, prog=prog, rh=rh, body=body, h=2 * w.row_in(S) + body)


def row(S, box, deed, st, cw, form, inside):
    p = _row_plan(S, box.w, deed, st, cw, form, inside); name = N(deed).text
    c = box.inset(w.row_side(S), w.row_in(S)); nm, tk, rw = _name(deed), _task_line(deed), _reward(deed)
    es = emblem_side(S); kids = []
    if form == 'stack':
        top, foot = c.cut_top(max(es, p['words']), S.pad_s)
        eb, rest = top.cut_left(es, 0); hb, wb = rest.cut_left(hair_w(S), 0)
        pb, fb = foot.cut_left(p['pw'], S.pad)
        prog, rb = fb.top(p['prog'] + S.pad_s / 2 + p['rh']).cut_top(p['prog'], S.pad_s / 2)
        kids += [_emblem(S, eb.top(es), deed), w.rule(S, hb, across=False, name=f'{name} hairline'),
                 w.lines(S, wb.top(p['words']), [nm, tk], valign='top', name=f'{name} words'),
                 _prize(S, pb.top(_prize_h(S)), deed, st, name), _progress(S, prog, deed, st, cw, inside, name),
                 *rw.make(S, rb.top(p['rh']), name=f'{name} reward')]
        return _plate(S, box, name, kids, selected=None)
    eb, rest = c.cut_left(es, 0); hb, rest = rest.cut_left(hair_w(S), 0)
    wb = rest.left(p['mid']); col = wb.centre(h=p['words'] + S.pad_s / 2 + p['prog'])
    words, prog = col.cut_top(p['words'], S.pad_s / 2)
    kids += [_emblem(S, eb.centre(h=es), deed), w.rule(S, hb, across=False, name=f'{name} hairline'),
             w.lines(S, words, [nm, tk], valign='top', name=f'{name} words'), _progress(S, prog, deed, st, cw, inside, name)]
    if form == 'right':
        rb = c.right(p['rw']); hb2 = Box(rb.x - hair_w(S), c.y, hair_w(S), c.h); pb = Box(hb2.x - p['pw'], c.y, p['pw'], c.h)
        kids += [_prize(S, pb.centre(h=_prize_h(S)), deed, st, name), w.rule(S, hb2, across=False, name=f'{name} hairline 2'),
                 *rw.make(S, rb.centre(h=p['rh']), name=f'{name} reward')]
    else:
        pb = c.right(p['pw']).centre(h=_prize_h(S) + S.pad_s / 2 + p['rh'])
        tb, rb = pb.cut_top(_prize_h(S), S.pad_s / 2)
        kids += [_prize(S, tb, deed, st, name), *rw.make(S, rb, align='center', name=f'{name} reward')]
    return _plate(S, box, name, kids, selected=None)


# The sideways row (line 505: a short task list beside the selected prize, progress visible on the list):
#   emblem | name
#          | bar ...... count          (the count under the bar where the bar would be under PROGRESS_MIN)
def _short_plan(S, width, deed, st, cw):
    ww = width - 2 * w.row_side(S) - emblem_side(S) - hair_w(S)
    nm = _name(deed)
    if not _words_fit(S, ww, [nm, _count_room(deed, st)]): return None
    prog = _progress_h(S, ww, cw, False, deed, st)
    words = nm.h(S, ww) + S.pad_s / 2 + prog
    return dict(ww=ww, nm=nm, name_h=nm.h(S, ww), prog=prog, words=words, h=2 * w.row_in(S) + max(emblem_side(S), words))


def row_short(S, box, deed, st, cw, selected):
    p = _short_plan(S, box.w, deed, st, cw); name = N(deed).text
    c = box.inset(w.row_side(S), w.row_in(S)); es = emblem_side(S)
    eb, rest = c.cut_left(es, 0); hb, wb = rest.cut_left(hair_w(S), 0)
    nb, pb = wb.centre(h=p['words']).cut_top(p['name_h'], S.pad_s / 2)
    kids = [_emblem(S, eb.centre(h=es), deed), w.rule(S, hb, across=False, name=f'{name} hairline'),
            p['nm'].make(S, nb, name=f'{name} name'), _progress(S, pb.top(p['prog']), deed, st, cw, False, name)]
    return _plate(S, box, name, kids, selected=selected)


def _pane_task(deed, st):
    """SHARED S11 (P2-54): under the name, the goal and the count on one key."""
    return cx.LL(K('menu.store.achievement_task', goal=strings.goal(deed), done=_done(deed, st), count=num(target(deed))),
                 'body', tone='bold', lines=8, own_words=True, note=cx.OWN)           # own words (the lead's ruling C of 2:57 AM MT, Dec 2): the pane is filled anew with the chosen task and takes the lines of its words as they stand; where they do not hold, the pane scrolls


def pane(S, box, deed, st):
    """Sideways: the chosen task in a panel beside the list (UI79-4_m1 take 2): its prize large and free on the
    panel, the padlock at the picture's foot (DONE in its place when the task is done), the name, under it the goal
    and the count (SHARED S11), a rule with a diamond, the bar, a rule, the reward's line. The picture takes what
    the words leave and is never under S.art_min high; where the words then do not hold (a larger Text size), the
    pane scrolls, the last step of the give-way order.
    The padlock of a prize not yet granted is the kit's padlock in a laurel (`icon.laurel_padlock`, landed with
    the kit switch of Dec 1; P2C-147 (p)), astride the picture's foot as painted, its padlock as high as the plain
    padlock was (the tag's height). The gold plate of the painted Reward line is not in the kit and is accepted
    as words on the panel (P2C-143 (c), item 78)."""
    fin = standing(deed, st)[2]; p = prize(deed); done, t, _ = standing(deed, st)
    frame = w.panel(S, box, name='chosen task')

    def fill(lst):
        width = lst.content.w
        nm = w.L(N(deed), 'name_l', lines=2); tk = _pane_task(deed, st); rw = _reward(deed, one_line=True)
        if not _words_fit(S, width, [nm]): nm = _name(deed)
        hs = [nm.h(S, width), tk.h(S, width), S.pad_s, _bar_h(S), S.pad_s, rw.h(S, width)]
        lock = w.badge_h(S); lh = lock if fin else 2 * r05(S.badge_h / LAUREL_LOCK / 2)   # what stands astride the picture's foot: the tag, whose word grows with the Text size, or the laurel, a picture that does not
        pic_h = max(S.art_min, cx.lay_h(lst) - sum(hs) - S.pad_s - lh / 2 - (lst.b.h - lst.content.h))
        pb = Box(0, 0, width, pic_h); y = pb.y1 + lh / 2 + S.pad_s
        lst.add(picture(pb, cx.art_path(p, S=S, box=pb), name=f'chosen prize {p}', fit='contain'))
        if fin:
            bw = _badge_w(S)
            lst.add(w.badge(S, Box(pb.cx - bw / 2, pb.y1 - lock / 2, bw, lock), K('menu.achievements.done'), gold=True,
                            align='center', valign='center', name='chosen done'))
        else:
            lw = min(width, w.icon_w('icon.laurel_padlock', lh))
            lst.add(cx.icon(S, Box(pb.cx - lw / 2, pb.y1 - lh / 2, lw, lh), 'laurel_padlock', 'chosen prize locked'))
        boxes = []
        for h in hs: boxes.append(Box(0, y, width, h)); y += h
        lst.add(nm.make(S, boxes[0], align='center', name='chosen name'), tk.make(S, boxes[1], align='center', name='chosen goal and count'),
                w.rule_diamond(S, boxes[2], name='chosen rule 1'),
                w.bar(S, boxes[3], 1 if fin else (done or 0) / t, track=TRACK, fill='bar.fill.gold', name='chosen bar'),
                w.rule_diamond(S, boxes[4], name='chosen rule 2'), *rw.make(S, boxes[5], align='center', name='chosen reward'))
    return [frame, cx.at_rest(S, frame.inner, fill, name='chosen task words')]


# ------------------------------------------------------------------ the screen
def _lay(S, lst, cols, heights, make, sel, st):
    """Rows of one column are as high as their own words need; in two columns the pair shares the higher."""
    width = lst.content.w; per = -(-len(ORDER) // cols); cwid = (width - S.pad * (cols - 1)) / cols; at = {}
    for c in range(cols):
        y = 0
        for r, d in enumerate(ORDER[c * per:(c + 1) * per]):
            h = max(heights[k * per + r] for k in range(cols) if k * per + r < len(ORDER)) if cols > 1 else heights[c * per + r]
            h = cx.rise(lst, h)                                         # P2C-161 (d) (2): the rows grow where whole rows then fill the window
            b = Box(c * (cwid + S.pad), y, cwid, h); at[d] = b
            lst.add(make(b, d)); y += h + cx.gap(lst, S.gap)
    most = max(0, lst.height() - lst.b.h)
    if sel in at: lst.keep = (at[sel].y, at[sel].y1)                    # the chosen task: never out of view at rest (the lead's ruling B of 2:57 AM MT, Dec 2)
    if st.get('scroll') == 'end': lst.offset = most; lst.at_end = True  # the end stop: at_rest() sets it with the tail its top asks (the ruling on the list's end, for P2C-193); where it hides the chosen task, the task's brought place


def build(S, m):
    st = m['state']; save = cx.SAVES[st['save']]
    granted = sum(1 for d in ORDER if standing(d, st)[2])
    count = K('menu.achievements.count', granted=num(granted), total=num(len(ORDER)))
    scr, room = cx.shell(S, f'{TITLE}, {m["id"]}', ID, cx.ACHIEVEMENTS, save['wallet'])
    cw = _count_w(S, st); sideways = S.is_phone and not S.is_upright
    sel = (st.get('select') or ORDER[0]) if sideways else st.get('select')

    if sideways:                                            # the list left, the chosen task's pane right
        def rows_in(width, cols):
            cwid = (width - 2 * S.panel_in - S.scroll_w - S.pad_s - 2 * w.ring_reach(S) - S.pad * (cols - 1)) / cols
            return all(_short_plan(S, cwid, d, st, cw) for d in ORDER)
        cols = 2 if rows_in(room.w * (1 - PANE[0]) - S.pad, 2) else 1
        lb, pb = room.across([None, S.pt(round(room.w * PANE[0 if cols == 2 else 1]))], S.pad)
        lb, pill = cx.rail(S, lb, count); pb = Box(pb.x, lb.y, pb.w, lb.h)
        scr.add(pane(S, pb, sel, st))
        panel = scr.add(w.panel(S, lb, name='tasks panel'))

        def fill(lst):
            cwid = (lst.content.w - S.pad * (cols - 1)) / cols
            _lay(S, lst, cols, [_short_plan(S, cwid, d, st, cw)['h'] for d in ORDER], lambda b, d: row_short(S, b, d, st, cw, d == sel), sel, st)
        scr.add(cx.at_rest(S, cx.inner(panel, pill), fill, ring=True, name='tasks', grow=True))
    else:
        pb, pill = cx.rail(S, room, count)
        panel = scr.add(w.panel(S, pb, name='tasks panel'))

        def plan(width):
            """(columns, form, inside): two columns on the iPad and the computer where every row's words hold, else
            one; the first of the shape's forms that holds every row; on the iPad and the computer the count inside
            the bar, as painted, where the bar holds the longest count, else under it."""
            for cols in ((2, 1) if not S.is_upright else (1,)):
                cwid = (width - S.pad * (cols - 1)) / cols; _grid[(S.name, S.text_scale, round(cwid, 1))] = cols
                # P2C-97 (b): on the iPad and the computer the count stands inside the bar, in the HUD's cream
                # outlined numerals (P2C-58), so it reads on the track and on the gold fill alike. PROPOSAL (the
                # give-way order): the columns first (two show the most rows), then the count inside, then the
                # painted order of the row's columns; where no form's bar holds the longest count, the count stands
                # at the bar's end or under it, as on the phones.
                for inside in INSIDE.get(S.name, (False,)):
                    for form in FORMS[S.name]:
                        if all(_row_plan(S, cwid, d, st, cw, form, inside) for d in ORDER): return cols, form, inside
            raise cx.LayoutError(f'no form of the achievement row holds its words in {width:g} pt')

        def fill(lst):
            cols, form, inside = plan(lst.content.w); cwid = (lst.content.w - S.pad * (cols - 1)) / cols
            _lay(S, lst, cols, [_row_plan(S, cwid, d, st, cw, form, inside)['h'] for d in ORDER],
                 lambda b, d: row(S, b, d, st, cw, form, inside), sel, st)
            lst.said = (cols, form, inside)
        scr.add(cx.at_rest(S, cx.inner(panel, pill), fill, name='tasks', grow=True))
    scr.add(pill)

    scr.propose('The nine tasks stand in the order of the painted Round 6 list (Dawnbringer first), not the catalogue\'s. '
                'Why: the tasks a new save moves first stand first.')
    scr.propose('A finished task: the bar full in gold, a tick before the count, and the gold DONE badge astride the foot of the '
                'prize\'s tile, where the padlock stood. Every tile keeps the badge\'s room, so no word moves when a task is done '
                '(G2R-9 (2)). Why: one look tells done from not done without a claim button (M73).')
    scr.propose('A count no checked save states is a dash and an empty bar (rule FX); the painted Round 6 rows wrote 0.')
    scr.propose('The row keeps the painted order of its columns where every word holds whole: the reward at the right on the '
                'upright phone and the computer, under the tile on the iPad. Where a word does not hold, the next form: the '
                'reward under the tile, then the tile and the reward under the words. Why: the type does not give way (RULINGS-3 T1).')
    return scr.layout()
