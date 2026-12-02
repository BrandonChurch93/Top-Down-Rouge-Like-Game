"""Import save (list id import_save; SCREENS-menus.md lines 12, 527; GAME-PLAN-settings.md lines 67, 247, 260 to 273;
RULINGS-6 M27, M28, M29 and rules WL, FX).
Two steps over Settings, Save group (Title or Main only): the entry view with the paste box, then the preview.

RULINGS-G2 Part 1, G2R-13a and Part 2 (blocks `remap_keys 1` to `7` in part2/prompts.md; P2-4, P2-44; SHARED S7, N3, N5):
  the head is the library's (seal, IMPORT SAVE in `display2`, rule); the sideways phone takes the small head;
  the paste line is the empty box's hint (`remap_keys 7`); a refusal is the note part with no plate, centred under
  the box (`remap_keys 6`); after a refusal the box takes the focus with keys or a controller, nothing on touch
  (P2-44, `remap_keys 3`); the facts are the fact row part, a narrow form on the upright phone and a wide form
  on the other three (P2-4, `remap_keys 4`); the warning is the note part on its plate (`remap_keys 6`) and
  never scrolls (P2C-64 (b)); the sideways preview stacks its four rows, bare and as high as their words (a hair line between them where it holds, P2C-73 (a)), and the
  panel there takes width up to the design box before anything scrolls (P2C-64 (a), (c)); a line of two sentences
  breaks at the sentence end (P2C-64 (d)); CANCEL `second`, the action `main`, one height, one step, equal widths.
No size is typed here but in the places marked STAND-IN (one search finds them): each waits on a name of the library.
Run:  python3 make.py import_save --text-scale all --no-render
"""
import math
from dk import chrome, widgets as w
from dk.box import Box
from dk.chrome import Screen
from dk import strings, shapes
from dk.el import K, N, F, num, width_of, style_for, TOL

ID = 'import_save'
TITLE = 'Import save'
SHEETS = ['UI69', 'UI34']           # Round 6 UI69-3, UI69-4 (m2 preview, m3 invalid); Round 5 UI34-1 m2, m3; UI34-2 m2, m3

R6 = '/home/user/workspace/r6_drafts/references/drafts/round-6/clean/Rouge lite Game - Round 6 '
PARENT = ('settings', 'group_save')          # the view under both steps: Settings, Save group, on Save A
HEAD = 'menu.save.import_title'
BOX_LINES = 4                                # STATED RULINGS-6 M27: the box holds a code on up to four lines

# What the box holds in a picture (rule FX; RULINGS-6 M27: `DK1.`, letters, a dot, eight letters).
CODE_UNREADABLE = 'DK1.eyJ4IjoxfR.bda3d084'  # STATED GAME-PLAN-settings.md line 263: the plan's own code that fails the re-encode check
CODE_STAND_IN = 'DK1.eyJ4IjoxfQ.bda3d084'    # STATED the same line: a code of the right form; a stand-in for a newer or unknown save
FX_LABEL = 'Layout fixture: values not modelled'      # STATED rule FX (LEAD-RULINGS.md line 159)

REFUSALS = ('menu.save.import_invalid', 'menu.save.import_newer', 'menu.save.import_unknown')

# Save B, the save the pasted code holds (SCREENS-menus.md lines 457 and 527; exact rules line 135).
SAVE_B = {'version': 1, 'land': 'LA1', 'cleared': 9, 'gold': 4825, 'mount': 'mount_destrier', 'weapon': 'greatsword'}

def moments():
    return [
        {'id': 'paste_empty', 'entry': 'Title or Main, gear, Save group, Import save code', 'state': {'view': 'entry'},
         'note': 'The entry view on Save A: the empty box with its line inside it, CANCEL, and CONTINUE dimmed while the box is empty'},
        {'id': 'preview_valid', 'entry': 'Entry view, paste the code of Save B, CONTINUE', 'state': {'view': 'preview'},
         'ref': R6 + 'UI69-3_m2_c take 2 - Clean - 794x1741.webp',
         'note': 'Save B in the code: Save version 1, Borderland Keep 9/10, Gold 4,825, Destrier, Greatsword; the warning; CANCEL, IMPORT'},
        {'id': 'invalid', 'entry': 'Entry view, paste a code that fails the check, CONTINUE',
         'state': {'view': 'entry', 'code': CODE_UNREADABLE, 'refusal': 'menu.save.import_invalid'},
         'ref': R6 + 'UI69-3_m3_c take 2 - Clean - 794x1741.webp',
         'note': 'The code stays in the box, its line under it; no preview; Save A unchanged'},
        {'id': 'rejected_newer', 'entry': 'Entry view, paste a code with a save version above 1, CONTINUE',
         'state': {'view': 'entry', 'code': CODE_STAND_IN, 'refusal': 'menu.save.import_newer', 'fixture': True},
         'note': f'The newer-version line under the box. {FX_LABEL}: the code in the box is a stand-in of the right form'},
        {'id': 'rejected_unknown', 'entry': 'Entry view, paste a code with an unknown key or id, CONTINUE',
         'state': {'view': 'entry', 'code': CODE_STAND_IN, 'refusal': 'menu.save.import_unknown', 'fixture': True},
         'note': f'The unknown-item line under the box. {FX_LABEL}: the code in the box is a stand-in of the right form'},
        {'id': 'focus_cancel', 'entry': 'Preview, a keyboard or a controller last used', 'state': {'view': 'preview', 'device': 'keys'},
         'note': 'As preview_valid with keys last used on every shape: the ring is on CANCEL; only CANCEL and IMPORT can take it'},
    ]


# ------------------------------------------------------------------ the panel
LINES = REFUSALS + ('menu.save.import_warning',)


def _base_w(S):
    """SHARED S7: as wide as the longest line asks on one line at `body` Bold, up to the shape's cap; the upright
    phone keeps the full column. Never under the width the head asks (chrome.panel_width). Import's longest line
    is the newer-version refusal, which asks more than every cap, so both steps start at the cap."""
    if S.name == 'upright_phone': return S.box.w
    ask = max(width_of(S, K(k), 'body', style_for('body', 'dark', 'bold')) for k in LINES) + 2 * S.panel_in + 2
    return min(S.box.w - 2 * S.pad, S.prompt_plain_w, max(ask, chrome.panel_width(S, K(HEAD))))


def _ladder(S):
    """P2C-64 (c): on the sideways phone a prompt takes width up to the design box before any of its lines scroll or
    a fact takes two lines. The widths it may take: its S7 width, then the library's own ladder for a prompt, then
    the design box (what chrome.prompt walks: chrome.PROMPT_W). The other shapes keep their S7 width."""
    base = _base_w(S)
    if S.name != 'sideways_phone': return [base]
    return [base] + [v for v in [S.pt(x) for x in chrome.PROMPT_W] + [S.box.w] if v > base + TOL]


_PW = {}


def _clear(S, pw, ob):
    """The opener's words in width (the lead, Dec 1, 9:12 and 10:02 PM MT): a panel pw wide, in the middle of the
    design box, covers them whole or leaves them whole."""
    if ob is None: return True
    x0 = S.box.x + (S.box.w - pw) / 2; x1 = x0 + pw
    return (x0 <= ob.x + TOL and x1 >= ob.x1 - TOL) or x1 <= ob.x + TOL or x0 >= ob.x1 - TOL


def _panel_w(S, par=None):
    """Both steps stand at one width: the least width of the ladder at which each step stands at its best (the entry
    view: the most lines of the paste box in view; the preview: nothing scrolls, then no fact on two lines, then the
    warning on the fewest lines), and the wider of the two."""
    # par: the view under the prompt. On the sideways phone the ladder's widths that would cut the opener's words in
    # width give way to the next that covers them whole; the library moves a prompt up and down only.
    ob = chrome.words_box(S, par, OPENER) if par is not None else None
    k = (S.name, S.text_scale, None if ob is None else (ob.x, ob.x1))
    if k not in _PW:
        lad = _ladder(S)
        if len(lad) > 1: lad = [pw for pw in lad if _clear(S, pw, ob)] or lad
        if len(lad) == 1: _PW[k] = lad[0]
        else:
            e = min(lad, key=lambda pw: (-_entry_plan(S, pw)['lines'], pw))
            v = min(lad, key=lambda pw: (_preview_plan(S, pw)['score'], pw))
            _PW[k] = max(e, v)
    return _PW[k]


def _head(S, iw, rule=True, seal=True, step=0):
    """The head as the library's prompt asks it: the title in `display2` (word2), the small head on the sideways
    phone. step: the head that many steps down (SHARED N5, P2C-27)."""
    return w.head_h(S, iw, K(HEAD), small=S.name == 'sideways_phone', rule=rule, seal=seal, word2=True, step=step)


OPENER = 'IMPORT SAVE CODE'       # the button of Settings' Save group that opens the entry view; the preview stands in its place


def _air(mo, parts):
    """Where the panel took its parent's foot too it is higher than its content asks (.over_parent.grew, at most the
    frame's corner): its parts share that air, as the library's prompt shares it: one share over the first part and
    one under each part, in half points; what the rounding leaves stands over the buttons."""
    op = getattr(mo, 'over_parent', None)
    return math.floor((op.grew if op else 0) / (parts + 1) * 2) / 2


def _modal(S, scr, pw, H, content, rule, seal, name, step=0):
    """The panel, laid. Where the content asks more than the design box holds, the miss is written in the layout's
    notes and told to the lead: it is not cured by smaller type (correction 11, `remap_keys 5`)."""
    ask = _panel_h(S, H, content) + H.over
    if ask > S.box.h + TOL:
        scr.told.append(f'MISS: {name} on the {S.name} at Text size {S.text_scale * 100:g}% asks {ask:g} pt of height and the design box '
                          f'has {S.box.h:g} (over by {ask - S.box.h:g}).')
    return scr.add(chrome.modal(S, pw, _panel_h(S, H, content), head=K(HEAD), rule=rule, seal=seal, word2=True, close_x=False, step=step, name=name, under=scr.par, opener=OPENER))


def _panel_h(S, H, content_h):
    """A panel's height round content of that height under the head H (w.panel(head=): .inner starts S.pad_s under the head)."""
    return max(H.h + S.pad_s, S.panel_in) + content_h + S.panel_in


def _holds(S, H, content_h): return _panel_h(S, H, content_h) + H.over <= S.box.h + TOL


# ------------------------------------------------------------------ the buttons
CANCEL = 'menu.common.cancel'
CONFIRMS = ('menu.common.continue', 'menu.save.import_btn')      # step one's and step two's main button


def _acts(confirm): return [(K(CANCEL), 'second'), (K(confirm), 'main')]


def _side(S, iw):
    """True where CANCEL and the action stand side by side (G2R-5 (4)). Both steps are asked as one group, so the
    buttons stand the same way in the entry view and in the preview."""
    return w.buttons_step(S, [(iw, _acts(k)) for k in CONFIRMS]) != 'stack'


def _buttons_h(S, iw):
    acts = _acts(CONFIRMS[0])
    return w.row_h(S, acts) if _side(S, iw) else S.main_h + S.gap + S.second_h


def _buttons(S, strip, confirm, *, confirm_state=None, focus=None):
    """Cancel on the left, the action on the right (RULINGS-5 L6), one height, the taller kind's (point 16); the
    widths are the library's (equal where that costs one step or less), asked for the step with the longer word and
    kept in both steps. Stacked where the pair does not hold: the action above, Cancel at the foot (P2-44)."""
    if _side(S, strip.w):
        wide = max(CONFIRMS, key=lambda k: w.button_w(S, K(k), 'main'))
        acts = _acts(wide); cw, mw = w.buttons_widths(S, strip.w, acts); h = w.row_h(S, acts)
        cb, mb = strip.left(cw).centre(h=h), strip.right(mw).centre(h=h)
    else:
        mb, cb = strip.top(S.main_h), strip.bottom(S.second_h)
    return [w.button(S, cb, K(CANCEL), 'second', focus=focus == 'cancel'),
            w.button(S, mb, K(confirm), 'main', state=confirm_state, focus=focus == 'confirm')]


# ------------------------------------------------------------------ the note part (`remap_keys 6`): the library's w.note
LINE_GIVE = 6                     # P2C-186 (b), P2C-183 (b): a window's edge gives a line of words 6 pt or less from the gap beside it
NOTE_LINES = 4                    # the most lines a note takes at Text size 100% (the newer-version refusal on the upright phone)


# ------------------------------------------------------------------ step one: the entry view
def _entry_plan(S, pw):
    iw = pw - 2 * S.panel_in
    msg_h = max(w.note_h(S, K(k), iw, plate=False, lines=NOTE_LINES) for k in REFUSALS)                     # the room of the longest refusal, so nothing moves
    bh = _buttons_h(S, iw)
    # The give-way order where the height is short: the padding to 8 pt; the head's rule (SHARED N5: "the rule where
    # the height holds it"); then the box shows fewer lines (M27: "up to four"; it scrolls inside itself).
    plans = [(S.pad, True, BOX_LINES), (S.pad_min, True, BOX_LINES), (S.pad_min, False, BOX_LINES)]
    plans += [(S.pad_min, False, n) for n in range(BOX_LINES - 1, 0, -1)]
    for pad, rule, lines in plans:
        H = _head(S, iw, rule); box_h = w.text_box_h(S, lines)
        content = box_h + S.pad_s + msg_h + pad + bh
        if _holds(S, H, content): break
    return dict(iw=iw, msg_h=msg_h, bh=bh, pad=pad, rule=rule, lines=lines, H=H, box_h=box_h, content=content)


def _entry(S, scr, st):
    pw = _panel_w(S, scr.par); P = _entry_plan(S, pw)
    iw, msg_h, bh, pad, rule, lines, H, box_h, content = (P[k] for k in ('iw', 'msg_h', 'bh', 'pad', 'rule', 'lines', 'H', 'box_h', 'content'))
    mo = _modal(S, scr, pw, H, content, rule, True, 'import entry')
    air = _air(mo, 2); room = mo.inner.inset(0, air, 0, 0)
    bb, room = room.cut_top(box_h, S.pad_s + air)
    code = st.get('code'); bad = st.get('refusal')
    # P2-44 (`remap_keys 3`, pick c): with keys or a controller focus returns to the box after a refusal and its text
    # is selected; on touch nothing takes focus and no ring is drawn. PROPOSAL: the view opens the same way.
    tb = w.text_box(S, bb, F(code, 'save code in the paste box') if code else None, lines=lines,
                    hint=K('menu.save.import_paste'), state='error' if bad else None, focus=S.shows_focus, name='paste box')
    # `remap_keys 7`: the same words are the box's name for a screen reader (the layout file has no key for it: a note)
    tb['note'] = 'screen-reader name: menu.save.import_paste' + (
        '; the text in the box is selected, so a new paste replaces it (P2-44, remap_keys 3)' if bad and S.shows_focus else '')
    scr.add(tb)
    mb, room = room.cut_top(msg_h, pad)
    if bad: scr.add(w.note(S, mb, K(bad), plate=False, lines=NOTE_LINES, name='refusal line'))
    scr.add(_buttons(S, room.bottom(bh), 'menu.common.continue', confirm_state=None if code else 'disabled'))
    scr.propose('Import is two panels over the dimmed Settings Save group, with CANCEL and no X, not two pages with a header. '
                'Why: GAME-PLAN-settings.md line 247 names the Import preview a modal that traps focus, and Round 6 painted it so.')
    scr.propose('The room of the longest refusal line is kept under the box in every entry picture. '
                'Why: the buttons do not jump when a code is refused.')
    scr.propose('With keys or a controller the entry view opens with the box in focus, as it stands after a refusal (P2-44). '
                'Why: a paste lands in the box at once, and the ring is in one place in every entry picture.')
    if lines < BOX_LINES:
        scr.propose(f'The paste box shows {lines} line(s), not four, on the {S.name} at Text size {S.text_scale * 100:g}%. Why: four lines, '
                    f'the refusal line and the buttons do not hold in its height with the padding at 8 pt and no rule; the box scrolls inside itself (M27).')


# ------------------------------------------------------------------ step two: the preview
class Pair(w.L):
    """A fact's value of two words, a name and its count (`Borderland Keep` `9/10`): side by side where the cell
    holds both, else the count under the name (painted so on the upright phone). It is a line of the library's
    fact row (w.fact_rows takes w.L lines), so the row, its plate and its label are the library's.
    STAND-IN (waits on the library: a fact row's value of two words). No kit part is in it (P2C-147 (p)): it is a
    class of this module that stands in for a name of `dk/widgets.py`; MEASURED Dec 1 on the seventeenth stamp: the
    library's `fact_rows` still has no such value."""
    def __init__(self, a, b, tone=None):
        super().__init__(a, 'value', tone=tone, lines=2); self.a, self.b = w.L(a, 'value', tone=tone, lines=2), w.L(b, 'value', tone=tone)

    def _gap(self, S): return S.pad_s / 2
    def width(self, S): return self.a.width(S) + self._gap(S) + self.b.width(S)
    def cap(self, S): return math.ceil(2 * S.text_scale)          # as a line of two (T1 (2): a line wraps at a larger Text size)
    def need(self, S, width): return 1 if self.width(S) <= width + TOL else self.a.need(S, width) + 1
    def n(self, S, width): return self.need(S, width)
    def word_fits(self, S, width): return self.a.word_fits(S, width) and self.b.width(S) <= width + TOL
    def h(self, S, width): return S.line_h('value', self.n(S, width), self.pitch or 1.2)

    def make(self, S, box, on='dark', align='left', name=None, valign='center'):
        lh = S.line_h('value', 1, self.pitch or 1.2); aw, bw = self.a.width(S), self.b.width(S)
        if self.n(S, box.w) == 1:
            wd = self.width(S); x = box.x1 - wd if align == 'right' else box.cx - wd / 2 if align == 'center' else box.x
            row = Box(x, box.cy - lh / 2, wd, lh)
            kids = [self.a.make(S, row.left(aw), on=on, name=f'{name} name'), self.b.make(S, row.right(bw), on=on, align='right', name=f'{name} count')]
        else:
            ah = self.a.h(S, box.w); y = box.cy - (ah + lh) / 2
            kids = [self.a.make(S, Box(box.x, y, box.w, ah), on=on, align=align, name=f'{name} name'),
                    self.b.make(S, Box(box.x, y + ah, box.w, lh), on=on, align=align, name=f'{name} count')]
        return w.group(box, kids, name)


def _rows():
    """The four facts of the preview (SCREENS-menus.md line 527) as the library's fact rows take them (P2-4): the
    label, then the value in cream."""
    b = SAVE_B
    return [(K('menu.save.import_cleared'), Pair(N(b['land']), K('menu.map.land_count', n=b['cleared']))),
            (K('menu.save.import_gold'), F(num(b['gold']), 'gold in the pasted save')),
            (K('menu.save.import_mounts'), N(b['mount'])),
            (K('menu.save.import_weapons'), N(b['weapon']))]


WARN = 'menu.save.import_warning'


def _fkw(S):
    """P2-4, `remap_keys 4`: the library's fact row. Its narrow form on the upright phone (label cell, upright gold
    line, value centred); its wide form on the iPad and the computer (riveted plate, label left, value at the right
    end). P2C-64 (a): on the sideways phone the rows are bare, as high as their words (nothing is pressed, so no
    plate and no touch floor), the label left and the value at the right end, one under the other as painted.
    P2C-73 (a): a hair line between them where the panel holds it (_preview_plan)."""
    return dict(form={'upright_phone': 'cells', 'sideways_phone': None}.get(S.name, 'plate'), gold=False)


def _warn_h(S, width): return w.note_h(S, K(WARN), width, lines=NOTE_LINES)


def _preview_plan(S, pw):
    """How the preview stands at that width. Nothing scrolls where it holds: the padding goes to 8 pt, then the
    head's rule goes (SHARED N5), then on the sideways phone at Text size 100% the head takes its steps down
    (P2C-27). Else, on the sideways phone at a larger Text size (P2C-27, P2C-64 (b)): the head, the warning and
    the buttons never move; the version line and the facts stand in one well that scrolls, clipped at its top and
    foot only (P2-52). The warning is never in the well. score: lower is better (P2C-64 (c))."""
    iw = pw - 2 * S.panel_in; rows = _rows(); fkw = _fkw(S); bh = _buttons_h(S, iw)
    ver = w.L(K('menu.save.import_version', version=SAVE_B['version']), 'body', tone='bold')
    sideways = S.name == 'sideways_phone'
    one = w.fact_rows_h(S, 4 * S.box.w, rows, **fkw) if sideways else 0           # the facts with every row on one line

    def flat(pad, rule, step=0, lined=False):
        fk = dict(fkw, lined=True) if lined else fkw
        H = _head(S, iw, rule, True, step); fh = w.fact_rows_h(S, iw, rows, **fk); wh = _warn_h(S, iw)
        bare = w.fact_rows_h(S, iw, rows, **fkw) if lined else fh
        content = ver.h(S, iw) + S.pad_s + fh + S.pad_s + wh + pad + bh
        return dict(kind='flat', iw=iw, ver=ver, rows=rows, fkw=fk, bh=bh, pad=pad, rule=rule, step=step, H=H, fh=fh, wh=wh, content=content,
                    lined=lined, ask=_panel_h(S, H, content) + H.over, score=(0, int(sideways and bare > one + TOL), wh))

    tries = [(S.pad, True), (S.pad_min, True), (S.pad_min, False)]
    # P2C-73 (a): on the sideways phone a hair line stands between the bare rows (the label and its value stand far
    # apart on lines close together). The hair lines are the first thing to give way: they stand only where the
    # panel holds whole with its full padding and its head's rule; else the rows are bare (Text size 125%, 150%).
    if sideways: tries = [(S.pad, True, 0, True)] + tries
    if sideways and S.text_scale == 1: tries += [(S.pad_min, False, k) for k in range(1, len(S.steps('display2', shapes.DISPLAY2_STEPS)))]
    for t in tries:
        p = flat(*t)
        if _holds(S, p['H'], p['content']): return p
    if not (sideways and S.text_scale > 1):
        p['score'] = (2,) + p['score'][1:]; return p             # a miss: _modal tells it
    pad = S.pad_min; wh = _warn_h(S, iw)
    for rule in (True, False):
        # the head keeps its rule where two whole rows then still stand in the well, else the rule goes (SHARED N5)
        H = _head(S, iw, rule)
        between = S.box.h - H.over - max(H.h + S.pad_s, S.panel_in) - S.panel_in - pad - bh
        win = between - S.pad_s - wh
        # PROPOSAL of the Saves writer (round 3 read, Dec 2; seen on `out/import_save/preview_valid_sideways_phone_t150.webp`:
        # the value `9/10` about 4 pt from the scroll bar): the bare facts end S.pad_s short of the content's right
        # edge, so a value at the right end keeps S.scroll_w + S.pad_s from the bar. A plate may stand at the bar's
        # room (the library's S.scroll_w); a figure on no plate reads as touching it. The version line is centred on
        # the content's whole width (vw).
        vw = w.Scroll(S, Box(0, 0, iw, max(win, 1)), name='facts well').content.w; cw = vw - S.pad_s
        hs = [w.fact_row_h(S, cw, *r, **fkw) for r in rows]
        two = max(hs[i] + hs[i + 1] for i in range(len(hs) - 1))
        if win + TOL >= two: break
    fh = w.fact_rows_h(S, cw, rows, **fkw); fh0 = fh             # fh0: the facts as they fall at this width, before any line grows
    vh = ver.h(S, vw); vy = 0; gap = S.pad_s; rest = None; under = S.pad_s
    # P2C-186 (b): the version line and the bare facts are lines of words, not plates. At rest the line at the
    # well's foot shows whole or not at all. Where 6 pt or less of it lack, the well's foot takes them from the gap
    # under it (P2C-183 (b): whole points, 2 pt of the gap left). Where more lacks, the lines grow as P2C-161 (d) (2)
    # lets them, their height first (the facts by their pitch, the version line by the same points) and then the gap
    # between the version line and the facts up to twice itself, until whole lines fill the well.
    tops = [vh + gap + sum(hs[:i]) for i in range(len(hs))]
    cut = [i for i, t in enumerate(tops) if t < win - TOL and t + hs[i] > win + TOL]
    if cut:
        i = cut[0]; lack = tops[i] + hs[i] - win; shows = win - tops[i]
        if lack <= LINE_GIVE + TOL and S.pad_s - math.ceil(lack - TOL) >= 2 - TOL:
            give = math.ceil(lack - TOL); win += give; under = S.pad_s - give
            rest = f'the well\'s foot takes {give:g} pt from the gap under it, so the line it cut ({shows:g} of {hs[i]:g} pt) shows whole'
        elif i == 0:
            rest = None                                          # the well shows less than one fact: _preview tells the miss
        else:
            d = math.floor(2 * shows / (i + 1) + TOL) / 2; pt = None     # each part's share, on half points
            for k in range(0, 400):
                q = 1.2 + k * 0.0025; r2 = _rows(); h2 = [w.fact_row_h(S, cw, *r, **dict(fkw, pitch=q)) for r in r2]
                if sum(h2[:i]) + TOL >= sum(hs[:i]) + i * d - 0.5: pt = q; break
            if pt:
                rows = _rows(); fkw = dict(fkw, pitch=pt); h2 = [w.fact_row_h(S, cw, *r, **fkw) for r in rows]
                grown = sum(h2[:i]) - sum(hs[:i]); left = shows - grown                 # what the version line and the gap take
                vy = min(left, d) / 2; gap2 = S.pad_s + left - min(left, d)
                if -TOL <= left and gap2 <= 2 * S.pad_s + TOL:
                    rest = (f'the line the well\'s foot cut showed {shows:g} of {hs[i]:g} pt, so the lines grow: the facts from {hs[0]:g} to '
                            f'{h2[0]:g} pt (pitch {pt:g}), the version line by {min(left, d):g} pt, the gap between them from {S.pad_s:g} to '
                            f'{gap2:g} pt; {i + 1} whole lines fill the well and the scroll bar alone says there is more')
                    vh = vh + min(left, d); gap = gap2; hs = h2; fh = w.fact_rows_h(S, cw, rows, **fkw)
                else: rows = _rows(); fkw = {k: v for k, v in fkw.items() if k != 'pitch'}
    # P2C-186 (b) at the well's top: at the end stop, the one rest position where the top cuts, the top's edge falls
    # between two lines, never through one: the content ends with a tail as high as what the cut line would show.
    content_h = vh + gap + fh; tail, end = _end_stop(win, vh, gap, hs)       # counted again from the settled window in _preview
    return dict(kind='well', iw=iw, ver=ver, rows=rows, fkw=fkw, bh=bh, pad=pad, rule=rule, step=0, H=H, fh=fh, wh=wh, between=between, win=win, cw=cw, vw=vw,
                one_row=max(hs), content_h=content_h + tail, body_h=content_h, hs=hs, content=between + pad + bh, ask=S.box.h, vh=vh, vy=vy, gap=gap, rest=rest, under=under, end=end,
                flat_ask=p['ask'], score=(1, round(fh0 * 2) / 2, wh))                 # the fewest facts on two lines first: the facts' own height, not the grown one


def _end_stop(win, vh, gap, hs):
    """The tail the well's content ends with and the line that tells it, for a window win pt high (P2C-186 (b) at
    the well's top). The window's height is read from the settled window (lst.settle(); the library's stamp 23)."""
    tail = 0; end = None; content_h = vh + gap + sum(hs)
    if content_h > win + TOL:
        y0 = content_h - win                                     # the window's top at the end stop, in the content
        for t, h in [(0, vh)] + [(vh + gap + sum(hs[:i]), hs[i]) for i in range(len(hs))]:
            if t + TOL < y0 < t + h - TOL:
                tail = t + h - y0
                end = (f'at the well\'s end stop its top would hide {y0 - t:g} of a line\'s {h:g} pt: the content ends with a tail of '
                       f'{tail:g} pt, so the top falls between two lines there')
    return tail, end


def _preview(S, scr, st):
    pw = _panel_w(S, scr.par); p = _preview_plan(S, pw)
    iw, ver, rows, fkw, bh, pad = (p[k] for k in ('iw', 'ver', 'rows', 'fkw', 'bh', 'pad'))
    focus = 'cancel' if S.shows_focus else None                  # SHARED N3: no ring at rest on touch
    scr.propose('The preview opens with CANCEL in focus. Why: IMPORT replaces the profile and any saved run and cannot be undone (as M15, M30, R21).')
    mo = _modal(S, scr, pw, p['H'], p['content'], p['rule'], True, 'import preview', step=p['step'])
    air = _air(mo, 2 if p['kind'] == 'well' else 3); room = mo.inner.inset(0, air, 0, 0)
    if p['kind'] == 'well':
        win, cw = p['win'], p['cw']
        if win + TOL < p['one_row']:
            scr.told.append(f'MISS: the preview\'s well on the {S.name} at Text size {S.text_scale * 100:g}% is {win:g} pt high and one whole '
                            f'fact row asks {p["one_row"]:g}.')
        wb_, room = room.cut_top(win, p['under'] + air)
        lst = w.Scroll(S, wb_, content_h=max(p['body_h'], win), name='facts well')
        lst.add(ver.make(S, Box(0, p['vy'], p['vw'], ver.h(S, p['vw'])), align='center', name='save version'))
        lst.add(w.fact_rows(S, Box(0, p['vh'] + p['gap'], cw, p['fh']), rows, name='fact', **fkw))
        # P2C-193 (the library's stamp 23): the sliver rule is the window's. The window fixes its foot, and the end
        # stop and the tail are read from the settled window, not from the plan's count.
        wn = lst.settle(); tail, end = _end_stop(wn.h, p['vh'], p['gap'], p['hs'])
        if tail: lst.tail(tail)
        if p['rest']: scr.told.append(f'P2C-186 (b), P2C-161 (d) (2): on the {S.name} at Text size {S.text_scale * 100:g}% {p["rest"]}.')
        if lst.rise > TOL:
            scr.told.append(f'P2C-193: on the {S.name} at Text size {S.text_scale * 100:g}% the well\'s foot rose by {lst.rise:g} pt past the '
                            f'whole lines counted for it: the sliver rule governs, and the well shows {wn.h:g} of its {win:g} pt.')
        if end: scr.told.append(f'P2C-186 (b): on the {S.name} at Text size {S.text_scale * 100:g}% {end}.')
        scr.add(lst)                             # the library's list is clipped at its top and foot only (P2-52)
        scr.told.append(f'P2C-27, P2C-64 (b): on the {S.name} at Text size {S.text_scale * 100:g}% the version line and the facts stand in a '
                        f'well {win:g} pt high that scrolls ({p["body_h"] + tail:g} pt of content); the head, the warning and the buttons do '
                        f'not move. Without the well the panel asks {p["flat_ask"]:g} pt of {S.box.h:g}.')
    else:
        vb, room = room.cut_top(ver.h(S, iw), S.pad_s + air)
        scr.add(ver.make(S, vb, align='center', name='save version'))
        fb, room = room.cut_top(p['fh'], S.pad_s + air)
        scr.add(w.fact_rows(S, fb, rows, name='fact', **fkw))
    # P2C-64 (b): the warning never scrolls: on every shape and at every Text size it stands fixed over the buttons
    nb, room = room.cut_top(p['wh'], pad)
    scr.add(w.note(S, nb, K(WARN), lines=NOTE_LINES, name='replace warning'))    # P2C-64 (d): the note breaks at the sentence end
    scr.add(_buttons(S, room.bottom(bh) if air else room.top(bh), 'menu.save.import_btn', focus=focus))
    if p['step']:
        scr.told.append(f'P2C-27: the head stands {p["step"]} step(s) down ({p["H"].size:g} pt) on the {S.name} at Text size 100%.')
    if S.name == 'sideways_phone':
        base = _base_w(S)
        lined = bool(p.get('lined'))
        scr.told.append(f'P2C-64 (a), (c), P2C-73 (a): on the {S.name} at Text size {S.text_scale * 100:g}% the panel is {pw:g} pt wide (its S7 '
                        f'width is {base:g}; the design box is {S.box.w:g}); the four facts stand one under the other as bare rows as '
                        f'high as their words, ' + ('a hair line between them' if lined else 'no hair line between them (the lines gave way first)')
                        + f'; the panel asks {p["ask"]:g} pt of {S.box.h:g}.')
        # P2C-73 (a), ruled: bare rows (no plate), since on the kit's row plate a one-line row is 40.5 pt (the plate's
        # band over and under the words) and four of them do not hold the design box.


def build(S, m):
    st = m['state']
    if st.get('device'): S = S.using(device=st['device'])
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID, ref=m.get('ref')); scr.told = []
    # Settings, Save group, whole, under the dim layer. The lead, Dec 1, 9:12 PM and 10:04 PM MT (PROPOSALS of Project
    # Planner; the library's stamp 23): the parent is brought to IMPORT SAVE CODE, which the player has just pressed
    # (reveal=); the panel is given the view under it and the opener's name (_modal), so its seal never lies in part
    # on the parent's seal and it never cuts the opener's words.
    scr.par = chrome.parent(S, *PARENT, state={'focus': None}, reveal=OPENER); scr.add(scr.par)
    (_entry if st['view'] == 'entry' else _preview)(S, scr, st)
    iw = _panel_w(S, scr.par) - 2 * S.panel_in
    if _panel_w(S, scr.par) > _panel_w(S) + TOL:
        scr.told.append(f'The opener\'s words (the lead, Dec 1, 9:12 and 10:02 PM MT): on the {S.name} at Text size {S.text_scale * 100:g}% the '
                        f'panel at {_panel_w(S):g} pt would cut the words of {OPENER} in width: it takes {_panel_w(S, scr.par):g} pt, the '
                        f'next width of its ladder, and covers them whole.')
    if not _side(S, iw):
        scr.propose(f'The action stands over CANCEL, each the panel\'s width, in both steps on the {S.name} at Text size {S.text_scale * 100:g}%. '
                    f'Why: the two words do not stand side by side between their rivets (G2R-5 (4c)), and the two steps keep one arrangement (P2-44: the action above).')
    lay = scr.layout()
    notes = []
    if st.get('fixture'): notes.append(FX_LABEL + ' (rule FX): the code in the box is a stand-in of the right form.')
    notes += scr.told
    if notes: lay['notes'] = notes
    return lay
