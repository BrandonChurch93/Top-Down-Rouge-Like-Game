"""dk.chrome: the screen itself and the pieces every screen shares: header, dock, modal, prompt, HUD.

    scr = Screen(S, 'Store, Armour tab', 'UI40')
    scr.add(w.backdrop(S))
    head = scr.add(chrome.header(S, K('menu.store.title'), coins=4825))      # head.body is the room under it
    dock = scr.add(chrome.dock(S, head.body, [('menu.store.buy', 'main')]))   # dock.rest is the room above it
    return scr.layout()
"""
import math
from .box import Box, r05, union
from .el import El, K, N, F, words, Words, LayoutError, el, text, group, lint, fits, lines_of, width_of, TOL, CONTROL_ROLES
from . import widgets as w


class Els(list):
    """A few elements made together (a header, a dock, a modal). Screen.add() takes it whole. It remembers boxes:
    .body or .inner (room for content), .rest (room left beside it), .b."""
    b = None; body = None; inner = None; rest = None; panel = None; row = None


class Screen:
    """Collects the elements of one screen on one shape and gives the layout the tool reads.
    add() stops at once when a thing that is not art lies outside the design box (LR-K4)."""
    def __init__(self, S, name, screen_id=None, ref=None):
        self.S, self.name, self.screen_id, self.ref = S, name, screen_id, ref
        self.elements, self.proposals, self._controls = [], [], []

    def add(self, *els):
        for e in els:
            if e is None: continue
            if isinstance(e, (list, tuple)) and not isinstance(e, El):
                for x in e: self.add(x)
                continue
            if hasattr(e, 'element'): e = e.element()
            self._inside(e, 0, 0, bool(e.get('bleed')), top=True)
            self._covers(e)
            self.elements.append(e)
        return els[0] if len(els) == 1 else els

    def _inside(self, e, ox, oy, bleed, top=False):
        S = self.S
        if 'box' in e:
            b = Box(e['box'][0] + ox, e['box'][1] + oy, e['box'][2], e['box'][3])
            ruled = top or e.get('role') or any(k in e for k in ('text', 'text_key', 'name_id'))
            if (not bleed or e.get('role') or 'text_key' in e or 'name_id' in e) and ruled and not S.box.contains(b) \
                    and not (bleed and not e.get('role') and e.get('free')):
                raise LayoutError(f'"{e.get("name")}" at {b.list()} leaves the design box {S.box.list()} of {S.name} (LR-K4). '
                                  f'Only art and decoration may: give them bleed=True.')
            if e.get('clip'): return
            ox, oy = b.x, b.y
        for c in e.get('children', []): self._inside(c, ox, oy, bleed or bool(c.get('bleed')))

    def _covers(self, e):
        """Stop when a thing is laid over a control added before it. A dim layer covers all on purpose (the view
        under a modal); a tooltip floats; art and decoration with bleed=True lie under the controls."""
        if e.get('dim'): self._controls = []; return
        paint, ctl = [], []

        def walk(x, ox, oy, clip):
            if 'box' not in x: return
            b = Box(x['box'][0] + ox, x['box'][1] + oy, x['box'][2], x['box'][3])
            if clip:
                x0, y0, x1, y1 = max(b.x, clip.x), max(b.y, clip.y), min(b.x1, clip.x1), min(b.y1, clip.y1)
                if x1 <= x0 or y1 <= y0: return
                b = Box.ltrb(x0, y0, x1, y1)
            if x.get('role') not in (None, 'read'): ctl.append((x.get('name'), b))
            if any(k in x for k in ('part', 'picture', 'fill', 'text', 'text_key', 'name_id', 'role')): paint.append((x.get('name'), b))
            else:
                for c in x.get('children', []): walk(c, b.x, b.y - (x.get('scroll', 0) if x.get('clip') else 0), b if x.get('clip') else clip)
                return
            for c in x.get('children', []):
                if c.get('role') not in (None, 'read'): walk(c, b.x, b.y, clip)
        walk(e, 0, 0, None)
        if not e.get('bleed') and not getattr(e, 'floats', False):
            for pn, pb in paint:
                for cn, cb in self._controls:
                    if min(pb.x1, cb.x1) - max(pb.x, cb.x) > 0.5 and min(pb.y1, cb.y1) - max(pb.y, cb.y) > 0.5:
                        raise LayoutError(f'"{pn}" at {pb.list()} covers the control "{cn}" at {cb.list()}, added before it. '
                                          f'Lay it in the room that is left (the .body, .rest or .inner of what you added).')
        self._controls += ctl

    def propose(self, sentence):
        """Write down a design choice the plan leaves open: 'What. Why: one line.' It goes into the layout file and
        the tool's measures, so the lead can rule."""
        if sentence not in self.proposals: self.proposals.append(sentence)

    def warnings(self):
        out = []
        def walk(e):
            if getattr(e, 'warn', None): out.append(e.warn)
            for c in e.get('children', []): walk(c)
        for e in self.elements: walk(e)
        for e in self.elements: out += lint(e)
        return out

    def layout(self):
        d = {'screen': self.name}
        if self.screen_id: d['screen_id'] = self.screen_id
        d['shape'] = self.S.name
        if self.ref: d['ref'] = self.ref
        if self.proposals: d['proposals'] = self.proposals
        d['text_scale'] = self.S.text_scale      # always: the boxes are laid for this Text size, and the lint and the tool read it
        d['elements'] = self.elements
        ws = self.warnings()
        if ws: d['_warnings'] = ws          # make.py prints these and takes them out before the file is written
        return d


# ------------------------------------------------------------------ header
def header(S, title, *, coins=None, back=True, bar=True):
    """The header of a view that fills the screen (LR-K5 (1)): the Back arrow box at the left end, inside the design
    box; the title; the coin pill at the right end. back=False: Title and the Main menu on touch shapes.
    .body is the room under the header; .row the header's own row."""
    row = S.page.top(S.header_h); out = Els(); out.row = row; out.b = row
    if bar: out.append(w.part(Box(0, 0, S.W, row.y1 + S.pad_s / 2), 'header.bar', name='header bar', bleed=True))
    room = row
    if back:
        bb, room = room.cut_left(S.iconbox, S.pad)
        out.append(w.back(S, bb.centre(S.iconbox, S.iconbox)))
    if coins is not None:
        cp = w.coin_pill(S, room, coins, align='right'); out.append(cp)
        room = Box(room.x, room.y, cp.b.x - S.pad - room.x, room.h)
    out.append(text(S, room, title, ('title', 'head', 'name'), align='left', name='screen title'))
    out.title = room
    out.body = Box(S.page.x, row.y1 + S.gap, S.page.w, S.page.y1 - row.y1 - S.gap)
    return out


# ------------------------------------------------------------------ dock
def dock(S, within, actions, *, name='dock'):
    """The bar of actions at the bottom of a view. actions: a list of (words, kind) or (words, kind, options), kind as
    in widgets.button; options: icon, state, focus. They are laid in the order given, left to right.
    within: the room the dock stands at the foot of: the header's .body on the upright phone, the pane the actions
    belong to on the other shapes (the detail side: SCREENS-menus.md, Layouts by device). One action fills the width; two or
    three share it side by side when their words fit, else they are stacked, the main one on top. Where the pane
    has no height for a stack, the icons are left out so the words fit side by side.
    .rest is the room above the dock; .b the dock's box. For a view whose action is hidden in some states (an owned
    thing shows no Buy) use dock_room() in those states, so nothing above it moves."""
    pane = within
    acts = []
    for a in actions:
        ww, kind = words(a[0]), a[1]; opt = a[2] if len(a) > 2 else {}
        acts.append((ww, kind, opt))
    hs = [S.main_h if k == 'main' else w.tap_h(S, S.small_h) if k == 'small' else S.second_h for _, k, _ in acts]
    pad_b = S.dock_pad if within.y1 >= S.page.y1 - TOL else 0
    out = Els()
    if not acts:
        out.b = pane.bottom(S.main_h + pad_b); out.rest = pane.cut_bottom(S.main_h + pad_b, S.gap)[1]; return out
    n = len(acts); cw = (pane.w - S.gap * (n - 1)) / n

    def fit_side(icons=True):
        for (ww, kind, opt) in acts:
            trole, style = w._BTN[kind][3], w._BTN[kind][2]
            ih = w.icon_w(opt['icon'], hs[0] / 2) + S.pad_s if icons and opt.get('icon') else 0
            if not fits(S, ww, trole, style, cw - 2 * S.pad_s - ih, S.second_h): return False
        return cw >= S.main_min_w
    total = sum(hs) + S.gap * (n - 1)
    side = n == 1 or (n <= 3 and fit_side())
    if not side and total + pad_b > pane.h + TOL and n <= 3 and fit_side(icons=False):
        side = True                              # no height to stack them: the icons give way to the words
        acts = [(ww, kind, {k: v for k, v in opt.items() if k != 'icon'}) for ww, kind, opt in acts]
    if side:
        h = max(hs); strip = Box(pane.x, pane.y1 - pad_b - h, pane.w, h)
        cells = [c.centre(h=hh) for c, hh in zip(strip.across(n, S.gap), hs)]
    else:
        order = sorted(range(n), key=lambda i: 0 if acts[i][1] == 'main' else 1)
        strip = Box(pane.x, pane.y1 - pad_b - total, pane.w, total)
        cells = [None] * n; y = strip.y
        for i in order: cells[i] = Box(strip.x, y, strip.w, hs[i]); y += hs[i] + S.gap
    if strip.y < pane.y - TOL:
        raise LayoutError(f'the dock\'s {n} actions need {strip.h:g} pt and the pane given is {pane.h:g} pt high '
                          f'({pane.w:g} wide: too narrow to set them side by side)')
    for (ww, kind, opt), c in zip(acts, cells):
        out.append(w.button(S, c, ww, kind, icon=opt.get('icon'), state=opt.get('state'), focus=opt.get('focus', False), gold=opt.get('gold', False)))
    out.b = strip; out.cells = cells
    out.rest = Box(pane.x, pane.y, pane.w, max(0, strip.y - S.gap - pane.y))
    return out


def dock_room(S, within):
    """The dock's place with no action in it (an owned or locked thing shows no Buy; the room is kept so nothing
    moves: SCREENS-menus.md line 543). Returns (the dock's box, the room above it)."""
    d = dock(S, within, [])
    return d.b, d.rest


def lock_line(S, within, line, *, name='lock line'):
    """A locked thing's lock line in its detail area, in place of the action (LR-K6 (2), RULINGS-3 F3): the padlock
    and the words where the dock's button would stand, so the selected thing has one place, locked or not.
    within: as for dock(). The room is the dock's, or higher when the words need it. .rest is the room above."""
    line = line if isinstance(line, w.L) else w.L(line, 'small', tone='dim', icon='padlock', lines=3)
    pad_b = S.dock_pad if within.y1 >= S.page.y1 - TOL else 0
    h = max(S.main_h, line.h(S, within.w))
    b = Box(within.x, within.y1 - pad_b - h, within.w, h)
    if b.y < within.y - TOL: raise LayoutError(f'the lock line needs {h:g} pt and the pane given is {within.h:g} pt high')
    out = Els([w.lines(S, b, [line], name=name)])        # left, under the name, as the price is
    out.b = b; out.rest = Box(within.x, within.y, within.w, max(0, b.y - S.gap - within.y))
    return out


# ------------------------------------------------------------------ modal and prompt
def modal(S, width=None, height=None, title=None, *, box=None, close_x=True, title_role='head', tone=None, crest=False, name='panel'):
    """A panel centred over the dim layer. It asks no question, so it closes with the X at its top right (LR-K5 (2));
    a prompt (below) has close_x=False. width, height: in pt, cut to the design box; or box=, the panel's own box.
    .inner is the room for content; .panel the panel's element."""
    b = box or S.box.centre(min(width, S.box.w), min(height, S.box.h))
    p = w.panel(S, b, title, close_x=close_x, title_role=title_role, tone=tone, crest=crest, name=name)
    out = Els([w.dim(S), p]); out.panel = p; out.inner = p.inner; out.b = b
    return out


def prompt(S, title, body, confirm, cancel, *, kind='main', more=(), width=None, name='prompt'):
    """A prompt that asks a question (LR-K5 (3)): title, body, two worded buttons, no arrow and no X.
    confirm, cancel: the buttons' words; cancel is on the left, confirm on the right. kind: the confirm button:
    'main' (gold), 'warn' (End the run, Restart) or 'danger' (Delete save, step two): kit_parts.json, the prompt.
    more: lines under the body (w.L(...) or words). The panel is as tall as its words need."""
    if kind not in ('main', 'warn', 'danger'): raise LayoutError(f'prompt kind must be main, warn or danger, not {kind!r}')
    danger = kind != 'main'
    title, body, confirm, cancel = words(title), words(body), words(confirm), words(cancel)
    pw = min(S.box.w, width or S.pt(361)); iw = pw - 2 * S.panel_in
    bl = w.L(body, 'body', lines=6); extra = [w._line(x, 'small', tone='dim') for x in more]
    for x in extra: x.lines = max(x.lines, 3)
    tl = min(2, lines_of(S, title, 'head', iw)); th = S.line_h('head', tl)
    half = (iw - S.gap) / 2
    side = all(fits(S, x, r, st, half - 2 * S.pad_s, S.second_h) for x, r, st in
               ((confirm, 'button' if kind == 'main' else 'button2', 'button_on_gold'), (cancel, 'button2', 'button_on_iron'))) and half >= S.main_min_w
    bh = S.main_h if side else S.main_h + S.gap + S.second_h
    heights = [th, bl.h(S, iw)] + [x.h(S, iw) for x in extra]
    ph = 2 * S.panel_in + sum(heights) + S.pad_s * len(heights) + S.pad + bh
    b = S.box.centre(pw, min(ph, S.box.h)); inner = b.inset(S.panel_in)
    p = w.panel(S, b, name=name); kids = []; y = inner.y
    kids.append(text(S, Box(inner.x, y, inner.w, th), title, 'head', lines=tl, name=f'{name} title')); y += th + S.pad_s
    for i, ln in enumerate([bl] + extra):
        h = ln.h(S, iw); kids.append(ln.make(S, Box(inner.x, y, inner.w, h), align='center', name=f'{name} line {i + 1}')); y += h + S.pad_s
    strip = inner.bottom(bh)
    ck = kind
    if side:
        l, r = strip.across(2, S.gap)
        btns = [w.button(S, l.centre(h=S.second_h), cancel, 'second'), w.button(S, r.centre(h=S.main_h if not danger else S.second_h), confirm, ck)]
    else:
        btns = [w.button(S, strip.top(S.main_h if not danger else S.second_h), confirm, ck), w.button(S, strip.bottom(S.second_h), cancel, 'second')]
    out = Els([w.dim(S), p] + kids + btns); out.panel = p; out.inner = inner; out.b = b
    return out


# ------------------------------------------------------------------ HUD
def hud(S, state=None):
    """The run's HUD under a panel or a card. Until dk/hud.py exists this draws nothing but a marked placeholder
    and the Pause box; afterwards it calls dk.hud.hud(S, state)."""
    try:
        from . import hud as H
    except ImportError:
        H = None
    if H is not None and hasattr(H, 'hud'): return H.hud(S, state)
    out = Els([w.placeholder(S, S.box.top(S.pt(48)).left(S.box.w - S.pause_box.w - S.gap) if S.is_touch else Box(S.pt(14), S.pt(14), S.pt(400), S.pt(48)),
                             'HUD: dk/hud.py not built yet'), w.pause_box(S, dimmed=bool(state and state.get('paused')))])
    return out
