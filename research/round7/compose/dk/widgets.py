"""dk.widgets: every control and plate of the kit as a function that returns an element.

Each function takes the shape S and a Box, and returns one El (dk.el) to hand to Screen.add(). Rules that hold for
all of them:

- Words are K(key), N(name id) or F(text, what). A plain string is read as a key.
- Sizes are the named values of S. A box under the named size stops with a LayoutError.
- For a control drawn smaller than its touch space (small button, chip, Close) the box you give IS the touch
  space (S.tap high or more); the plate is drawn centred in it. So two of them can never be laid too close.
- For a plate as wide as its words (pill, badge, chip) the box is the room; the plate is set in it by `align`.
- The El remembers boxes for you, in the space of the box you gave: .b (what was drawn), .inner (room inside).

Part ids are the kit's (kit/kit_parts.json). Colours of the few shapes drawn by code are in INK (PROPOSAL).
"""
import math
from types import SimpleNamespace
from .box import Box, r05, union, _cells
from . import measure, strings, shapes
from .el import _measure_style as _ms, _role_style as _rs
from .el import (icon_w, El, K, N, F, num, words, Words, LayoutError, el, nest, text, part, picture, rect, ellipse, ring, line,
                 group, icon_id, need, tap_h, fits, width_of, lines_of, style_for, TOL)

INK = {  # PROPOSAL: the colours of shapes drawn by code. Rules: MEASURED by the pilot on the painted Pause.
 'rule_v': 'linear-gradient(#0000,#b58a2e,#0000)',
 'rule_h': 'linear-gradient(90deg,#0000,#8b6a25 15%,#8b6a25 85%,#0000)',
 'stick_dark': 'rgba(12,9,6,.35)', 'stick_cream': 'rgba(244,236,216,.65)', 'stick_in': 'rgba(0,0,0,.10)',     # LR-K8 (1)
 'knob': 'rgba(34,30,26,.75)', 'knob_rim': 'rgba(244,236,216,.9)',                                              # LR-K8 (2)
 'placeholder': 'rgba(120,40,160,.35)',
}


_FAR = {}          # (key, style, role, size): the key's widest fill


ICON_FILTERS = (None, 'dim')          # the named treatments of an icon the tool knows (styles.json `icon_filters`)


class L:
    """One line of words inside a card or a row: L(K('menu.store.owned'), role='small', tone='gold', icon='coin')."""
    def __init__(self, w, role='small', tone=None, icon=None, lines=1, style=None, pitch=None, brk=None, icon_filter=None, own_words=None, note=None):
        self.own = dict(own_words=own_words, note=note) if own_words is not None else (dict(note=note) if note else {})      # P2C-71: text(own_words=True, note='<ruling>: why')
        self.w, self.role, self.tone, self.icon, self.lines, self.style = words(w), role, tone, icon, lines, style
        if icon_filter not in ICON_FILTERS: raise LayoutError(f'icon_filter: one of {ICON_FILTERS[1:]} (styles.json `icon_filters`), not {icon_filter!r}')
        if icon_filter and not icon: raise LayoutError('icon_filter= is a treatment of the line\'s icon: give icon= too')
        self.icon_filter = icon_filter          # the tool's "icon_filter": 'dim', the grey coin stack before a dim line (P2C-47 (d), P2C-55 (b))
        self.brk = brk              # the tool's "break" for words on two lines or more: 'sentence' (P2C-64 (d): a prompt's or a note's body), 'hl', 'dot'
        self.pitch = pitch          # the line's pitch as a share of its size: None is 1.2; shapes.LIST_PITCH (1.1) in a list of stat lines (G2R-13 point 10)

    def _sts(self):
        """The styles its words may be drawn in: its own; else what its role and tone give on a dark floor and on
        parchment (make() learns which only later). They are measured in each and the widest counts, so a bold,
        gold or tag line is never laid in the room of a plain one."""
        if self.style: return [self.style]
        out = []
        for on in ('dark', 'parchment'):
            try: st = style_for(self.role, on, self.tone)
            except LayoutError: continue
            if st not in out: out.append(st)
        return out or [None]

    def _far(self, S, st):
        """Its words, and the same key with every blank at its widest value (measure.widest_fill, the lint's own
        reading with --longest): a line is laid for both, so the row that holds `Horse` holds `Wingless Drake` too."""
        if self.w.kind != 'key' or not self.w.vars: return [self.w]
        k = (self.w.ref, st, self.role, S.drawn(self.role))
        if k not in _FAR:
            try: _FAR[k] = measure.widest_fill(self.w.ref, _ms(st or _rs(self.role)), S.drawn(self.role))[0]
            except Exception: _FAR[k] = None
        return [self.w] if not _FAR[k] or _FAR[k] == self.w.text else [self.w, Words('free', _FAR[k], what='the longest value of ' + self.w.ref)]

    def width(self, S):
        return math.ceil(max(width_of(S, x, self.role, st) for st in self._sts() for x in self._far(S, st))) + (icon_w(self.icon, self.icon_h(S)) + S.pad_s / 2 if self.icon else 0) + 2

    def icon_h(self, S): return r05(S.drawn(self.role) * 0.95)

    def cap(self, S):
        """The most lines it may take: `lines`, and more at a larger text size (T1 (2): a line wraps; no ellipsis)."""
        return math.ceil(self.lines * S.text_scale) if S.scales(self.role) else self.lines

    def room(self, S, width): return width - (icon_w(self.icon, self.icon_h(S)) + S.pad_s / 2 if self.icon else 0)

    def n(self, S, width):
        return max(1, min(self.cap(S), max(lines_of(S, x, self.role, self.room(S, width), st) for st in self._sts() for x in self._far(S, st))))

    def need(self, S, width):
        """The lines its words need at this width, with no cap: its widest fill, in the styles it may be drawn
        in. More than cap(S) means the room is too narrow for it; ask before a row is laid too small."""
        return max(1, max(lines_of(S, x, self.role, self.room(S, width), st) for st in self._sts() for x in self._far(S, st)))

    def word_fits(self, S, width):
        """False when one word alone is wider than the room: wrapping cannot help, the box must be wider."""
        return max(measure.widest(x.text, _ms(st or _rs(self.role)), S.drawn(self.role), 1) for st in self._sts() for x in self._far(S, st)) <= self.room(S, width) + 1 / 64

    def h(self, S, width): return S.line_h(self.role, self.n(S, width), self.pitch or 1.2)

    def make(self, S, box, on='dark', align='left', name=None, valign='center'):
        """The line, drawn. It keeps the whole box it is given, so the longest value of its key has the same room
        as the words drawn. An icon with centred or right-set words: icon and words are placed as one group by the tool
        (SCHEMA.md, L17: where `lines` is 2 or more), so such a line is given two lines to say so; it still stands
        on one where its words fit."""
        n = self.n(S, box.w); lines = max(self.lines, n)
        if self.icon and align in ('center', 'right'): lines = max(lines, 2)
        return text(S, box, self.w, self.role, on=on, tone=self.tone, style=self.style, align=align, valign=valign, lines=lines,
                    icon=icon_id(self.icon), icon_h=self.icon_h(S) if self.icon else None, gap=r05(S.pad_s / 2) if self.icon else None, name=name,
                    line_height=self.pitch, icon_filter=self.icon_filter, **self.own, **({'break': self.brk} if (self.brk and n >= 2) else {}))


def _line(x, default_role='small', **kw):
    if x is None: return None
    return x if isinstance(x, L) else L(x, default_role, **kw)


def lines(S, box, items, *, align='left', valign='center', on='dark', name='lines'):
    """Lines of words one under the other as one block in a box: a name with its status under it, a heading with a
    note. items: L(...) or words (a plain one is `small`). Each line takes the height its words need."""
    ls = [_line(x) for x in items if x is not None]
    rows = [(ln.h(S, box.w), lambda b, ln=ln, i=i: ln.make(S, b, on=on, align=align, name=f'{name} {i + 1}')) for i, ln in enumerate(ls)]
    if sum(h for h, _ in rows) > box.h + 0.5:
        raise LayoutError(f'{name}: the lines need {sum(h for h, _ in rows):g} pt and the box is {box.h:g} pt high')
    return _stack(S, box, rows, valign=valign)


def _states(*xs):
    out = []
    for x in xs:
        if not x: continue
        out += list(x) if isinstance(x, (list, tuple)) else [x]
    return None if not out else out[0] if len(out) == 1 else out


def _lit(e):
    """A thing that is selected and locked (or dimmed) still shows it is the one selected. styles.json takes the
    glow off a locked, disabled or empty thing (`glow: false`), so the selection's own glow is set on the element
    (PROPOSAL; the Round 6 Stable shows a gold frame on the selected locked tile, STATED by the Stable's writer)."""
    st = e.get('state'); st = [st] if isinstance(st, str) else list(st or [])
    if 'selected' in st and any(x in st for x in ('locked', 'disabled', 'empty')): e['effect'] = 'glow_gold_soft'
    return e


def _stack(S, box, rows, valign='center', gap=0):
    """Lay (height, maker) rows down a box as one block; maker(box) -> El."""
    rows = [r for r in rows if r]
    total = sum(h for h, _ in rows) + gap * (len(rows) - 1)
    y = box.y + (0 if valign == 'top' else (box.h - total) if valign == 'bottom' else (box.h - total) / 2)
    out = []
    for h, mk in rows:
        out.append(mk(Box(box.x, y, box.w, h))); y += h + gap
    return out


# ------------------------------------------------------------------ backdrop and layers
SHEET_GROUND = '#150f0f'      # PROPOSAL: a proof sheet's plain ground. MEASURED by me on the boards (Dec 1, 3:35 AM MT): Round 5 `UI47-1` (the swatch) #150f0f, Round 6 `UI55-1_c` (the icon) #29282d; the swatch's is taken, the nearer to the game's floor


def backdrop(S, art=None, floor='floor.iron', darken=None, owed=None, plain=False):
    """What lies behind everything, to the picture's edge. art: a picture path (the field under a run's panels);
    else a floor part (menus). plain=True: a proof sheet's plain dark ground (the kit swatch, the icon sheet: no
    screen of the game), drawn by code in SHEET_GROUND; it goes with nothing else. owed: what painted backdrop is owed here, in a few words: the floor is laid with the
    placeholder's wash over it and no words (words cannot stand under a panel that covers the design box); the
    element's name carries what is owed, and the module's report says it."""
    if plain:
        if art or owed or darken is not None or floor != 'floor.iron': raise LayoutError('backdrop: plain=True goes with nothing else (a proof sheet\'s ground)')
        return el(S.screen, 'backdrop (a proof sheet\'s plain ground)', fill=SHEET_GROUND, bleed=True)
    if owed:
        return [part(S.screen, floor, name='backdrop', bleed=True),
                el(S.screen, f'PLACEHOLDER backdrop owed: {owed}', fill=INK['placeholder'], bleed=True)]
    if art: return picture(S.screen, art, name='backdrop (painted art)', bleed=True, darken=darken)
    return part(S.screen, floor, name='backdrop', bleed=True)


DIMS = {'menu': True, 'play': 'play', 'panel': 'panel', 'victory': 'victory'}      # 'victory' (P2-14, black 50%): the tool's layer since 1:27 AM MT, Dec 1
DIM_NOTE = {}      # the tool's values of `dim` (strengths: styles.json, the tool builder's)


def dim(S, over='menu', box=None, name='dim layer'):
    """The dim layer: black over all drawn before it, with no blur (RULINGS-G2 G2R-13 points 34, 35, correction 16).
    over: what it lies over. 'menu': behind a prompt or a panel over a menu (black 60%). 'play': over live play,
    under a run panel (Level up, Chest, Evolve, Pause; black 75%): the HUD's readouts stand above it (chrome.hud(S,
    state, dim='play') lays the three in order). 'panel': a prompt's own layer over a run panel (the Banish
    prompt; black 45%: the card is still read). box: the part of the screen it covers (the whole screen if not
    given)."""
    if over not in DIMS: raise LayoutError(f"a dim layer lies over one of {tuple(DIMS)}")
    live = shapes.TOOL_G13
    return el(box or S.screen, name, dim=DIMS[over] if live else True, bleed=True,
              note=DIM_NOTE.get(over) if (live or over == 'menu') else f'STAND-IN: the dim over {over} drawn as the menu dim until the tool holds "dim": "{DIMS[over]}"')


# ------------------------------------------------------------------ buttons
_BTN = {  # kind: role, part, label style, type role (a writer's own plate; not the button's size), named height, named least width
 'hero':       ('primary', 'button.gold', 'button_on_gold', 'button', 'hero_h', 'hero_min_w'),       # the one action a view exists for; only where Part 2 names it
 'hero_title': ('primary', 'button.gold', 'button_on_gold', 'button', 'hero_title_h', 'hero_title_min_w'),   # the Title's own
 'main':       ('primary', 'button.gold', 'button_on_gold', 'button', 'main_h', 'main_min_w'),
 'second':     ('secondary', 'button.iron', 'button_on_iron', 'button2', 'second_h', None),
 'danger':     ('secondary', 'button.danger', 'button_on_danger', 'button2', 'second_h', None),
 'warn':       ('secondary', 'button.warn', 'button_on_warn', 'button2', 'second_h', None),     # kit order 2: Restart, End the run
 'second2':    ('secondary', 'button.iron', 'button_on_iron', 'button2', 'second2_h', None),    # a word and a helper line under it: helper=
 'dock':       ('secondary', 'button.iron', 'button_on_iron', 'button_s', 'dock_h', None),      # icon at the left: STORE, STABLE, CODEX
 'tool':       ('secondary', 'button.small', 'button_on_iron', 'tool', 'tool_h', None),         # a Level up tool: the kit's plate with no rivets (fourth corrections list, 23 (a)); gold=True while a charge is left
 'small':      ('small', 'button.small', 'button_on_iron', 'button_s', 'small_h', 'small_min_w'),
}
GOLD_KINDS = ('hero', 'hero_title', 'main')


_RIVETS = {}
RIVET_ROWS = (0.4, 0.6)         # G2R-5 (3): the rows of a plate a one-line word stands in
RIVET_OFF = 45                  # a column is marked where its colour is this far from the plain run's (three channels summed)


def _rivets(pid, whole=False):
    """(left, right) as shares of the piece's height: where a plate's rivets or points end in the rows a word stands
    in (RULINGS-G2 G2R-5 (3): the middle rows, not the slice numbers `caps`, which say where the end's art stops
    over the whole height). Read on the kit's piece the first time it is asked: the columns of the rows from 40% to
    60% of the height, a column marked where its mean colour differs from the plain run's median by more than 45
    over the three channels; the end is the last marked column within 1.2 heights of the piece's end. The field
    `clear_from` of parts/parts.json (px in from the left end and from the right, STATED by the compose tool builder,
    7:35 PM MT, not in the file yet) is taken first when the tool writes it. None: not a kit plate."""
    key = (pid, 'whole') if whole else pid
    if key in _RIVETS: return _RIVETS[key]
    _floor_on(pid, None); e = _KIT.get(pid); seen = set()
    while isinstance(e, dict) and not e.get('file') and e.get('copy_of') and e['copy_of'] not in seen:
        seen.add(e['copy_of']); e = _KIT.get(e['copy_of'])
    out = None
    if isinstance(e, dict) and (e.get('size') or [0, 0])[1]:
        ht = e['size'][1]
        given = e.get('clear_from')
        if isinstance(given, (list, tuple)) and len(given) >= 2 and not whole:
            out = (given[0] / ht, given[1] / ht)
        elif e.get('file'):
            try:
                from PIL import Image
                im = Image.open(e['file']).convert('RGB'); wd, ht = im.size; px = im.load()
                rows = (0.12, 0.88) if whole else RIVET_ROWS       # whole=True: every row inside the rim (a title on a row of its own stands beside the corner rivets)
                ys = range(int(ht * rows[0]), int(ht * rows[1]) + 1)
                col = lambda x: [sum(px[x, y][c] for y in ys) / len(ys) for c in range(3)]
                mid = [col(x) for x in range(wd // 3, 2 * wd // 3, 4)]
                med = [sorted(m[c] for m in mid)[len(mid) // 2] for c in range(3)]
                marked = lambda x: sum(abs(a - b) for a, b in zip(col(x), med)) > RIVET_OFF
                if whole:      # a corner rivet fills few of a column's rows: marked where 3% of the rows differ from the floor by twice RIVET_OFF
                    marked = lambda x: sum(1 for y in ys if sum(abs(px[x, y][c] - med[c]) for c in range(3)) > 2 * RIVET_OFF) > 0.03 * len(ys)
                zone = min(int(1.2 * ht), wd // 3)
                l = max([i + 1 for i in range(zone) if marked(i)] or [0])
                r = max([i + 1 for i in range(zone) if marked(wd - 1 - i)] or [0])
                out = (l / ht, r / ht)
            except Exception:
                out = None
        if out is None and e.get('caps'): out = tuple(c / ht for c in e['caps'][:2])
    _RIVETS[key] = out
    return out


def part_size(pid, *, w=None, h=None):
    """(width, height) of a kit piece in its own proportions (read from the kit's table), at that height or that
    width: the ride lesson's spark is w.part_size('timer.flourish', h=...)."""
    if pid not in _KIT or not _KIT[pid].get('size'): raise LayoutError(f'part_size: the kit has no piece "{pid}" with a size')
    if (w is None) == (h is None): raise LayoutError('part_size: give w= or h=, one of them')
    pw, ph = _KIT[pid]['size']
    return (r05(h * pw / ph), h) if w is None else (w, r05(w * ph / pw))


def plate_ends(pid, h, state=None, whole=False):
    """(left, right) in pt: how far a plate's rivets or points reach in from its two ends, in the rows a one-line
    word stands in, when the plate is h pt high (RULINGS-G2 G2R-5 (3); read on the kit's piece, see _rivets()).
    A main button 56 pt high: 23.3 and 23.0 pt; a second button 52 pt high: 22.1 and 21.5; a small button 4 pt.
    The library keeps words clear of them on the buttons, the section strip and the title plate. A pill, a chip
    and a badge keep their own padding (S.pad, S.pad_s).
    state: a part with states ('section.strip' with 'gold', 'button.small' with 'iron'). (0, 0): no ends known.
    whole=True: over every row inside the rim, not the word's rows alone (header.plate: its four corner rivets
    reach 0.32 of its height in; its middle rows 0.12): for words that stand off the plate's middle line."""
    for k in ([f'{pid}.{s}' for s in ([state] if isinstance(state, str) else list(state or []))] + [pid]):
        r = _rivets(k, whole)
        if r: return (r[0] * h, r[1] * h)
    return (0.0, 0.0)


_SEATS = {}
SEAT_GAP = 0.03                 # marked columns nearer than this share of the height are one run (a band's two lines)


def _rivet_runs(pid):
    """((outer, inner), (outer, inner)) as shares of the piece's height, for the leading and the trailing end: where
    the rivet itself begins and ends, counted in from that end of the plate, in the rows a word stands in. An end
    without a rivet of its own (a small button: its band is all there is) gives None. Read on the kit's piece like
    _rivets(): the same rows, the same mark; the rivet is the last run of marked columns, where a plain gap parts it
    from the frame's band. Where parts/parts.json gives the part `seat` (px in from the trailing end to the
    rivet's outer and inner edge, then its top and bottom rows; STATED by the compose tool builder, Nov 30, 8:19 PM
    MT, not in the file yet), the trailing rivet is taken from there, so the tool's lint and the library agree."""
    if pid in _SEATS: return _SEATS[pid]
    _floor_on(pid, None); e = _KIT.get(pid); seen = set()
    while isinstance(e, dict) and not e.get('file') and e.get('copy_of') and e['copy_of'] not in seen:
        seen.add(e['copy_of']); e = _KIT.get(e['copy_of'])
    out = (None, None)
    if isinstance(e, dict) and e.get('file'):
        try:
            from PIL import Image
            im = Image.open(e['file']).convert('RGB'); wd, ht = im.size; px = im.load()
            ys = range(int(ht * RIVET_ROWS[0]), int(ht * RIVET_ROWS[1]) + 1)
            col = lambda x: [sum(px[x, y][c] for y in ys) / len(ys) for c in range(3)]
            mid = [col(x) for x in range(wd // 3, 2 * wd // 3, 4)]
            med = [sorted(m[c] for m in mid)[len(mid) // 2] for c in range(3)]
            marked = lambda x: sum(abs(a - b) for a, b in zip(col(x), med)) > RIVET_OFF
            zone = min(int(1.2 * ht), wd // 3)

            def end(at):
                runs = []
                for i in range(zone):
                    if not marked(at(i)): continue
                    if runs and i - runs[-1][1] <= max(1, SEAT_GAP * ht): runs[-1][1] = i
                    else: runs.append([i, i])
                return (runs[-1][0] / ht, (runs[-1][1] + 1) / ht) if len(runs) > 1 else None
            out = (end(lambda i: i), end(lambda i: wd - 1 - i))
        except Exception:
            out = (None, None)
    given = e.get('seat') if isinstance(e, dict) else None        # the tool's own numbers for the trailing rivet
    if isinstance(given, (list, tuple)) and len(given) >= 2 and (e.get('size') or [0, 0])[1]:
        out = (out[0], (given[0] / e['size'][1], given[1] / e['size'][1]))
    _SEATS[pid] = out
    return out


def plate_rivets(pid, h, state=None):
    """((outer, inner), (outer, inner)) in pt for the leading and the trailing rivet of a plate h pt high: how far in
    from that end of the plate the rivet begins and ends (read on the kit's piece, see _rivet_runs()). None in the
    place of an end that has no rivet of its own. A second button 52 pt high: (11.3, 22.1) and (10.7, 21.5)."""
    for k in ([f'{pid}.{s}' for s in ([state] if isinstance(state, str) else list(state or []))] + [pid]):
        r = _rivet_runs(k)
        if r and (r[0] or r[1]): return tuple(None if e is None else (e[0] * h, e[1] * h) for e in r)
    return (None, None)


def plate_seat(pid, h, state=None):
    """Where the trailing rivet's outer edge stands on a plate h pt high: pt in from the plate's trailing end.
    RULINGS-G2 G2R-10 (3) (ii), (5): the seat a level up tool's cap takes when the tool cannot hold the cap
    between its rivets; the cap's trailing edge stands here. It is that screen's exception alone: no other button
    lays anything in the seat, and button() takes no cap. None: the plate has no trailing rivet.
    The plate itself is asked with seat=True (w.part(box, 'button.iron', seat=True, ...)): the tool then draws it
    without its trailing rivet (STATED by the compose tool builder; only button.iron may take it).
    A second button 52 pt high: 10.7 pt."""
    r = plate_rivets(pid, h, state)[1]
    return None if r is None else round(r[0], 2)


def plate_seat_boxes(S, box, pid, cap_w, cap_h, state=None):
    """(room, cap): the two boxes of G2R-10 (3) (ii) on a plate at `box`. cap: cap_w by cap_h, its trailing edge
    where the trailing rivet's outer edge stood (plate_seat()), centred on the plate's height. room: where the icon
    and the word are centred, from the leading rivet and its S.pad_s of air to S.pad_s before the cap; None where
    the plate is too narrow to leave any (ask plate_seat_w() first). The whole answer is None where the plate has no
    trailing rivet.
    For a level up tool only (G2R-10 (5))."""
    seat = plate_seat(pid, box.h, state)
    if seat is None: return None
    cap = Box(math.floor((box.x1 - seat - cap_w) * 2 + 1e-6) / 2, box.y + (box.h - cap_h) / 2, cap_w, cap_h)
    x0 = box.x + math.ceil((plate_ends(pid, box.h, state)[0] + S.pad_s) * 2 - 1e-6) / 2
    x1 = math.floor((cap.x - S.pad_s) * 2 + 1e-6) / 2
    return (Box(x0, box.y, x1 - x0, box.h) if x1 > x0 else None), cap


def plate_seat_w(S, pid, h, content_w, cap_w, state=None):
    """The width a plate h pt high needs at G2R-10 (3) (ii): the leading rivet and its S.pad_s of air, the content
    (icon, gap and word: content_w), S.pad_s, the cap (cap_w) and the seat (plate_seat()). On the half pt grid,
    rounded up. With content_w and cap_w nought: what the two ends and the air take. None: no trailing rivet."""
    seat = plate_seat(pid, h, state)
    if seat is None: return None
    lead = math.ceil((plate_ends(pid, h, state)[0] + S.pad_s) * 2 - 1e-6) / 2
    return math.ceil((lead + content_w + S.pad_s + cap_w + seat) * 2 - 1e-6) / 2


_LINES = {}
LINE_OFF = 200                  # a row is part of a plate's gold line where its colour is this far from the floor's


def plate_lines(pid, h):
    """(top, bottom) in pt, down from the plate's top edge, when the plate is h pt high: where its upper inner
    line ends and where its lower inner line begins, so the plate's own floor lies between them. Read on the kit's
    piece the first time it is asked: the rows over the middle third of its length, a row marked where its mean
    colour differs from the floor's median (the rows from 40% to 60%) by more than LINE_OFF over the three
    channels; the lines are the innermost marked rows of the upper and the lower third. header.plate 56 pt high:
    5.5 and 50.0 (MEASURED on a picture of the tool too: the lines at 4.7 to 5.0 and 50.0 to 50.7 pt).
    (0, h): the piece cannot be read."""
    if pid not in _LINES:
        _floor_on(pid, None); e = _KIT.get(pid); seen = set(); out = None
        while isinstance(e, dict) and not e.get('file') and e.get('copy_of') and e['copy_of'] not in seen:
            seen.add(e['copy_of']); e = _KIT.get(e['copy_of'])
        if isinstance(e, dict) and e.get('file'):
            try:
                from PIL import Image
                im = Image.open(e['file']).convert('RGB'); wd, ht = im.size; px = im.load()
                xs = range(wd // 3, 2 * wd // 3, max(1, wd // 240))
                rows = [[sum(px[x, y][c] for x in xs) / len(xs) for c in range(3)] for y in range(ht)]
                mid = rows[int(ht * 0.4):int(ht * 0.6) + 1]
                med = [sorted(m[c] for m in mid)[len(mid) // 2] for c in range(3)]
                on = [sum(abs(a - b) for a, b in zip(r, med)) > LINE_OFF for r in rows]
                top = max([y + 1 for y in range(ht // 3) if on[y]] or [0])
                bot = min([y for y in range(ht - ht // 3, ht) if on[y]] or [ht])
                out = (top / ht, bot / ht)
            except Exception:
                out = None
        _LINES[pid] = out
    r = _LINES[pid]
    return (0.0, float(h)) if not r else (r[0] * h, r[1] * h)


_LOWS = {}


def piece_low(pid, span=0.2):
    """The lowest painted point of a kit piece in the middle of its width (span: that share of it), as a share of
    the piece's height from its top: where the seal of panel.crest ends (1.0: at the piece's foot). Read on the
    piece's own picture. 1.0 where it cannot be read."""
    if (pid, span) not in _LOWS:
        _floor_on(pid, None); e = _KIT.get(pid) or {}; out = 1.0
        if e.get('file'):
            try:
                from PIL import Image
                a = Image.open(e['file']).convert('RGBA').getchannel('A'); wd, ht = a.size; px = a.load()
                xs = range(int(wd * (0.5 - span / 2)), int(wd * (0.5 + span / 2)) + 1)
                out = (max([y for y in range(ht) if any(px[x, y] > 40 for x in xs)] or [ht - 1]) + 1) / ht
            except Exception:
                out = 1.0
        _LOWS[(pid, span)] = out
    return _LOWS[(pid, span)]


_VERT = {}


def cap_lift(style, size):
    """How far the middle of a face's capitals stands over the middle of its line box, in pt, at that size: half of
    (capital height less ascent plus descent), read from the font file the style names (styles.json). A browser
    centres the line box, not the capitals: Vollkorn's capitals stand 8.2% of the size high (4 pt at 48 pt), Noto
    Sans's 3.1% low. A word that must read centred on a plate at a large size is laid this much lower
    (RULINGS-G2 G2R-12 (b)). The line's height does not change it."""
    if style not in _VERT:
        import os, json
        from fontTools.ttLib import TTFont
        root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        st = json.load(open(os.path.join(root, 'styles.json'), encoding='utf-8'))
        t = TTFont(os.path.join(root, st['fonts'][st['styles'][style]['font']]['file']))
        u = t['head'].unitsPerEm; hh = t['hhea']
        _VERT[style] = (t['OS/2'].sCapHeight - (hh.ascent + hh.descent)) / 2 / u       # hhea.descent is under zero
    return _VERT[style] * size


def edge_lift(style, size):
    """How far a style's drawn edge stands over its letters' own tops, in pt (styles.json: the treatment's
    `edge_dy_em`, the pale line the gold and the red words carry on their upper side). 0 for a plain style."""
    import os, json
    if '?' not in _VERT:
        root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        _VERT['?'] = json.load(open(os.path.join(root, 'styles.json'), encoding='utf-8'))
    st = _VERT['?']; tr = st['treatments'].get(st['styles'][style].get('treatment'), {})
    return max(0.0, -float(tr.get('edge_dy_em') or 0)) * size


def plate_pad(S, pid, h, least, state=None):
    """The room from a plate's end to what stands on it: the plate's longer rivet end and S.pad_s of air (G2R-5 (2):
    a rivet, an icon and a word stand evenly), or `least` where that is more. For a part with two states of unlike
    ends (a chip), give both: state=('selected', 'unselected')."""
    sts = [state] if isinstance(state, str) or state is None else list(state)
    return r05(max([least] + [c + S.pad_s for st in sts for c in plate_ends(pid, h, st)]) + 0.249)


def _btn_plate(S, kind, gold=False):
    """(part id, state, plate height, the least room at each side) of a button kind."""
    role, pid, style, trole, hn, wn = _BTN[kind]
    if kind == 'second2' and gold: pid = 'button.gold'          # G2R-13 Part 2, P2-26: table 13's gold face for second2
    return pid, (('gold' if gold else 'iron') if kind in ('small', 'tool') else None), getattr(S, hn), (S.pad if kind == 'small' else S.pad_s / 2)


def _btn_style(kind, gold=False):
    return 'button_on_gold' if gold and kind in ('small', 'tool', 'second2') else _BTN[kind][2]


def _btn_ends(S, kind, gold=False, h=None, icon=None):
    """What a button's two ends take of its width, in pt: each rivet and its air, or the kind's least room. A word
    stands half of S.pad_s clear of a rivet (RULINGS-G2 G2R-13 point 15); an icon, at the left, the whole S.pad_s."""
    pid, st, bh, least = _btn_plate(S, kind, gold)
    if kind == 'tool': return 2 * frame_in(S, pid)          # 23 (a): no rivets; the run is read from band to band
    c0, c1 = plate_ends(pid, h or bh, st)
    return max(least, c0 + (S.pad_s if icon else S.pad_s / 2)) + max(least, c1 + S.pad_s / 2)


def button_room(S, kind, width, gold=False, h=None, icon=None):
    """The room of a button's content (its word, and its icon with the gap) when its plate is `width` wide: the
    run between the rivets less half of S.pad_s of air at each for a word, S.pad_s for an icon (RULINGS-G2 G2R-5
    (2), (3), amended by G2R-13 point 15). A tool has no rivets (fourth corrections list, 23 (a)): its room is the
    plate less frame_in(S, 'button.small') at each end (8 pt; computer 11 px), with or without an icon.
    Ask it before buttons go side by side."""
    return round(width - _btn_ends(S, kind, gold, h, icon), 3)       # not to a tenth: w.button_w() cuts a plate to the hundredth of this


def button_sizes(S, kind, h=None):
    """The sizes the word of a button of this kind may take, largest first (RULINGS-G2 G2R-13 points 13, 14): the
    kind's size, scaled with the plate where its height is not the kind's own, then the steps of
    shapes.BTN_LADDER, none under S.label_floor. h: the plate's height where it is not the kind's named one."""
    return S.button_ladder(kind, h)


PRICE_KINDS = ('hero', 'main', 'second', 'dock', 'small')        # the kinds that may carry a price (SHARED N11)
PRICE_GAP, PRICE_COIN, PRICE_AIR = 0.30, 0.95, 0.20               # PROPOSAL, shares of the word's size: word to coin, the coin's height, coin to figure


def _price_words(price):
    return price if isinstance(price, Words) else K('menu.store.price', price=num(price))


def _price_parts(S, w, kind, gold, size, price):
    """The group `BUY (coin) 400` at one size: (word's width, gap, coin's height, coin's width, air, figure's width)."""
    st = _ms(_btn_style(kind, gold)); ih = r05(size * PRICE_COIN)
    return (_btn_word_w(w, _btn_style(kind, gold), size), r05(size * PRICE_GAP), ih, icon_w('icon.coin', ih), r05(size * PRICE_AIR),
            _btn_word_w(_price_words(price), _btn_style(kind, gold), size))


def _btn_word_w(w, style, size):
    """A button word's width on one line: its words, or its key with every blank at its widest value where that
    is wider (G2R-1; the lint's own reading with --longest), so `Redraw (99)` holds where `Redraw (3)` is drawn."""
    w = words(w); out = measure.width(w.text, _ms(style), size)
    if w.kind == 'key' and w.vars:
        k = (w.ref, style, 'button', size)
        if k not in _FAR:
            try: _FAR[k] = measure.widest_fill(w.ref, _ms(style), size)[0]
            except Exception: _FAR[k] = None
        if _FAR[k]: out = max(out, measure.width(_FAR[k], _ms(style), size))
    return out


def _btn_content(S, w, kind, gold=False, icon=None, i=-1, h=None, price=None):
    """The width of a button's content on one line: its word at step i of its ladder (-1: the least size), and its
    icon with the gap where it has one; with price=, the word, the coin and the figure as one group (N11)."""
    role, pid, style, trole, hn, wn = _BTN[kind]
    style = _btn_style(kind, gold)
    ih = r05((h or getattr(S, hn)) / 2)
    size = button_sizes(S, kind, h)[i]
    if price is not None:
        ww, g1, _, cw, g2, fw = _price_parts(S, w, kind, gold, size, price)
        return ww + g1 + cw + g2 + fw
    return _btn_word_w(w, style, size) + ((icon_w(icon_id(icon), ih) + S.pad_s) if icon else 0)


def _lock_icon(icon, state, price=None):
    """The icon a button's content is counted with: its own, or the padlock the tool draws before the word of a
    locked button (MEASURED by the Ending writer's render, Dec 1, 2:16 AM MT: CODEX locked, 187.5 px of content
    in 165.6 between the rivets). A priced button's padlock stands at its corner, not in the line."""
    if icon or price is not None or not state: return icon
    return 'padlock' if 'locked' in (state.split() if isinstance(state, str) else [t for s_ in state for t in str(s_).split()]) else icon


def button_w(S, w, kind='small', gold=False, icon=None, i=None, h=None, price=None, state=None):
    """The width a button needs for its content on one line: the word (and the icon with its gap), the rivets and
    their air, and never less than the kind's least width. i: the step of the word's size ladder (0: the plate's
    share; -1: the least size). Left out: a small button's full size (a small plate is cut to its word, so every
    small button of a list wears one size), the least size for the other kinds (the narrowest plate that holds
    the word at all, as before G2R-13: a plate that is given more draws its word larger). h: the plate's height
    where it is not the kind's own (a pair side by side stands at the taller kind's: point 16; ask w.row_h()).
    price=: the amount that stands on the plate with the word (SHARED N11): the group's width is asked for.
    state='locked': the padlock the tool draws before the word is counted."""
    wn = _BTN[kind][5]; icon = _lock_icon(icon, state, price)
    if i is None: i = 0 if kind == 'small' else -1
    return max(getattr(S, wn) if wn else 0, math.ceil(_btn_content(S, w, kind, gold, icon, i, h, price) + _btn_ends(S, kind, gold, h, icon) - 0.01))


def button_holds(S, width, w, kind='main', gold=False, icon=None, i=-1, price=None, state=None):
    """True where a button that wide holds its content on one line between its rivets (G2R-5), the word at step i
    of its ladder (-1: the least size). state='locked': the padlock is counted."""
    icon = _lock_icon(icon, state, price)
    return _btn_content(S, w, kind, gold, icon, i, None, price) <= button_room(S, kind, width, gold, None, icon) + TOL


def button_step(S, width, w, kind='main', gold=False, icon=None, h=None, price=None):
    """The first step of the ladder at which a plate that wide holds the button's content; None: at no size."""
    room = button_room(S, kind, width, gold, h, icon)
    for i in range(len(button_sizes(S, kind, h))):
        if _btn_content(S, w, kind, gold, icon, i, h, price) <= room + TOL: return i
    return None


BUTTON_STEPS = ('icons', 'words', 'stack')
ICON_STEPS = 3          # RULINGS-G2 G2R-13 correction 15: a group keeps its icons while its words step down to the third step (0.72)
EQUAL_COST = 1          # point 16: equal widths come first where that costs this many steps or fewer


class Step(str):
    """A group's step ('icons', 'words', 'stack') with .i, the step of the size ladder the whole group stands at."""
    i = 0


def _opt(a): return a[2] if len(a) > 2 else {}


def row_h(S, acts):
    """The height of a row of buttons that stand side by side: the taller kind's (RULINGS-G2 G2R-13 point 16). A
    pair's plates are both that high; in a row of more than two each plate keeps its own kind's height in the row
    (Part 2, P2-6: Victory's `main` beside three `second`), and buttons_step() and buttons_widths() count each
    word at its own plate. A small button keeps its own plate (its box is its touch space).
    acts: [(words, kind, ...), ...]. None: no button but small ones."""
    hs = [getattr(S, _BTN[a[1]][4]) for a in acts if a[1] != 'small']
    return max(hs) if hs else None


def _act_h(S, acts, a):
    """The plate height a button's word is counted at in its row: a pair takes the taller kind's (point 16); a row
    of more than two keeps each kind's own height (RULINGS-G2 Part 2, P2-6), as a lone button and a small one do."""
    return row_h(S, acts) if (a[1] != 'small' and len(acts) == 2) else None


def buttons_step(S, rows, steps=BUTTON_STEPS):
    """The first cure of RULINGS-G2 G2R-5 (4) that holds for every button of a group, the same one for all:
    'icons' (side by side as given, each button the width its content needs where its row has it), 'words' (the
    same without the icons), 'stack' (one under the other at the group's full width, the main action first; with
    the icons where every button then holds its own, see buttons_stack_icons()).
    Before a cure is taken the words of the whole group step down as one along their size ladder (G2R-13): the
    answer's .i is the step they stand at (0: the plate's share; the last: the type role's size).
    rows: [(width, [(words, kind) or (words, kind, {'icon': ..., 'gold': ..., 'price': ...}), ...]), ...]: each row of buttons that
    stand side by side and the width the row has. A group of one row is a dock; Pause's two rows of two are one group."""
    n = len(shapes.BTN_LADDER)
    def side(icons, i):
        for width, acts in rows:
            need = sum(button_w(S, a[0], a[1], _opt(a).get('gold', False), _opt(a).get('icon') if icons else None, i, _act_h(S, acts, a), _opt(a).get('price')) for a in acts)
            if need + S.gap * (len(acts) - 1) > width + TOL: return False
        return True
    def out(name, i):
        st = Step(name); st.i = i; return st
    any_icon = any(_opt(a).get('icon') for _, acts in rows for a in acts)
    for st in steps:
        for i in range(n):
            # correction 15: the words step down to ICON_STEPS (0.72) with the icons on; the icons go only after
            if st == 'icons' and (i < ICON_STEPS or not any_icon) and side(True, i): return out('icons' if any_icon else 'words', i)
            if st == 'words' and side(False, i): return out('words', i)
    return out('stack', 0)


def buttons_stack_icons(S, width, acts):
    """Stacked at the group's width: True where every button holds its word with its icon (G2R-5 (4c))."""
    return all(button_holds(S, width, a[0], a[1], _opt(a).get('gold', False), _opt(a).get('icon'), -1, _opt(a).get('price')) for a in acts)


def buttons_widths(S, width, acts, icons=True):
    """The widths of buttons side by side in a row `width` wide (RULINGS-G2 G2R-5 (4a), G2R-13 point 16): equal
    where every button then holds its content at a step no more than EQUAL_COST under the step the row could
    stand at with each button as wide as its word asks; else each the width its content needs and the spare
    shared out evenly."""
    n = len(acts); eq = (width - S.gap * (n - 1)) / n; N = len(shapes.BTN_LADDER)
    def need(i): return [button_w(S, a[0], a[1], _opt(a).get('gold', False), _opt(a).get('icon') if icons else None, i, _act_h(S, acts, a), _opt(a).get('price')) for a in acts]
    by_word = next((i for i in range(N) if sum(need(i)) + S.gap * (n - 1) <= width + TOL), N - 1)
    equal = next((i for i in range(N) if all(nd <= eq + TOL for nd in need(i))), None)
    if equal is not None and equal - by_word <= EQUAL_COST: return [eq] * n
    nd = need(by_word); spare = max(0.0, width - S.gap * (n - 1) - sum(nd))
    return [x + spare / n for x in nd]


_TOOL_KINDS = ('hero', 'hero_title', 'second2', 'dock', 'tool')     # the kinds the tool tests by the key "kind" (rules.json; the others by their role)


def _tool_kind(kind):
    return kind if (shapes.TOOL_G13 and kind in _TOOL_KINDS) else None


def button(S, box, w, kind='main', *, icon=None, state=None, focus=False, gold=False, helper=None, price=None, name=None, source=None, padlock=True):
    """A worded button. state='locked': the tool draws a padlock before the word and it is counted in the
    line (ask w.button_w(..., state='locked')); padlock=False: no padlock is drawn there, the screen places the lock.
    kind (RULINGS-G2 G2R-13 point 13): main (gold, one per view), second (iron), danger, warn,
    small (iron, or gold=True), hero and hero_title (gold; only where Part 2 names them), second2 (iron, with
    helper=: a line under the word; gold=True: the gold face and dark ink, for the one control on Main that is the
    thing to do next, G2R-13 Part 2 P2-26), dock (iron, icon at the left), tool (the kit's `button.small` at S.tool_h, no
    rivets: iron, gold=True while a charge is left; state='spent': no charge left. Fourth corrections list, 23 (a)).
    The box is the plate; for small it is the touch space, S.tap high or more. No size is passed: the word is set
    at its kind's size, scaled with the plate, and steps down as one with its group (points 14, 16).
    price= (SHARED N11; kinds PRICE_KINDS): the amount stands on the plate with the word, `BUY (coin) 400`, one
    centred group at the word's size that steps down together. A whole number, or words. state='disabled' (short
    of gold): the plate is dead and still reads its price (its word and figure carry the tool's `as_label`, so
    they are drawn as the dead label is; the coin keeps the grey: P2C-47, P2C-55 (a)). Ask button_w(..., price=) for its width; in
    buttons_step() and buttons_widths() give {'price': ...} with the act. .word is the word, .figure the amount."""
    if kind not in _BTN: raise LayoutError(f'button kind must be one of {list(_BTN)}, not {kind!r}')
    if gold and kind not in ('small', 'tool', 'second2'): raise LayoutError(f'gold=True is for a small button, a tool and a second2 (P2-26: the one gold control on Main); a {kind} button has its own plate')
    if (helper is not None) != (kind == 'second2'): raise LayoutError('helper= goes with kind="second2", and second2 needs it (a word and a helper line under it)')
    if price is not None and (kind not in PRICE_KINDS or icon):
        raise LayoutError(f'price= is for a button of kind {PRICE_KINDS} with no icon of its own (SHARED N11: word, coin, figure), not a {kind}{" with an icon" if icon else ""}')
    w = words(w); role, pid, style, trole, hn, wn = _BTN[kind]
    pid = _btn_plate(S, kind, gold)[0]; style = _btn_style(kind, gold)
    if kind == 'second2' and gold: role = 'primary'                 # P2-26: the thing to do next wears the gold face and dark ink
    plate = box; stand_in = None
    if kind == 'small':
        need(S, box, f'small button "{w.text}" (the box is its touch space)', h=tap_h(S, S.small_h), w=S.small_min_w)
        plate = box.centre(h=S.small_h); state = _states('gold' if gold else 'iron', state)
    else:
        need(S, box, f'{kind} button "{w.text}"', h=getattr(S, hn), w=getattr(S, wn) if wn else None)
    if kind == 'tool':
        spent = state == 'spent'
        if spent:
            # point 36: a tool with no charge left is the dashed dark plate. K: the kit has no such piece; the tool's own
            # plate in iron, disabled, stands in (PROPOSAL: the same plate as the live tool, so no rivet comes with the last charge)
            style = 'button_on_iron'; stand_in = 'the dashed dark plate of a spent tool (G2R-13 point 36): button.small in iron, disabled, stands in'
        state = _states('iron' if (spent or not gold) else 'gold', 'disabled' if spent else state)
    ih = r05(plate.h / 2) if icon else None
    # G2R-13: the word is set at its kind's size, the largest step of its ladder that the plate holds; the screen then
    # sets every button of a group at the group's smallest step (chrome.Screen: one size in a group)
    sizes = button_sizes(S, kind, plate.h); i = button_step(S, plate.w, w, kind, gold, icon, plate.h, price)
    lock_warn = None
    if padlock and _lock_icon(icon, state, price) != icon:
        # a locked plate's padlock (the tool draws it before the word) is counted; where it does not hold in the line
        # the word keeps its step and the element says so (a screen that hangs the lock elsewhere gives padlock=False)
        il = button_step(S, plate.w, w, kind, gold, 'padlock', plate.h, price)
        if il is not None: i = il
        elif i is not None:
            lock_warn = (f'locked button "{w.text}": the padlock the tool draws before the word does not hold between the rivets of its {kind} plate '
                         f'{plate.w:g} pt wide (the word alone does): ask w.button_w(..., state=\'locked\') for its width, or give padlock=False and place the lock yourself')
    size = sizes[-1 if i is None else i]
    if kind == 'second2':
        hl = _line(helper, 'fine'); lh = r05(size * 1.2 + 0.249)
        if gold and not hl.style: hl.style = 'ink_text'             # on the gold face the helper line is the one ink
        hh = hl.h(S, plate.w - _btn_ends(S, kind, gold, plate.h))
        top = plate.centre(h=lh + hh)
        e = el(plate, name or w.text, role=role, part=pid, state=_states(state), focus=focus, source=source, kind=_tool_kind(kind))
        wt = el(top.top(lh), f'{name or w.text} word', style=style, size=size, scales=False, icon=icon_id(icon), icon_h=r05(lh * 0.8) if icon else None)
        w.put(wt); e.kids = [wt, hl.make(S, top.bottom(hh).inset(_btn_ends(S, kind, gold, plate.h) / 2, 0), align='center', name=f'{name or w.text} helper')]
        e['children'] = e.kids; e.word = wt
    elif price is not None:
        nm = name or w.text
        e = el(plate, nm, role=role, part=pid, state=_states(state), focus=focus, source=source, kind=_tool_kind(kind))
        # as_label (the tool's key, P2C-47): the word and the figure are the plate's label, so on a dead plate they
        # are drawn as its dead label is (3.0 to 1 or more), not as live ink under the grey; the coin keeps the grey
        wt = el(Box(0, 0, 1, plate.h), f'{nm} word', style=style, size=size, scales=False, as_label=True); w.put(wt)
        ft = el(Box(0, 0, 1, plate.h), f'{nm} price', style=style, size=size, scales=False, icon='icon.coin', align='left', pad=0, as_label=True); _price_words(price).put(ft)
        def relay(j, e=e, wt=wt, ft=ft, w=w):
            """The group laid again at step j of the ladder: the screen calls it when the button's group steps down."""
            sz = sizes[j]; wfar, g1, ih, cw, g2, ffar = _price_parts(S, w, kind, gold, sz, price)
            ww = measure.width(w.text, _ms(style), sz); fw = measure.width(_price_words(price).text, _ms(style), sz)
            # the group is centred as drawn; the figure's box runs on to the right as far as the longest price asks
            # (G2R-1: `99,999` holds where `400` is drawn), and the group moves left where that would pass the rivet
            ends = _btn_ends(S, kind, gold, plate.h) / 2
            x = (plate.w - (ww + g1 + cw + g2 + fw)) / 2
            x = r05(max(min(x, plate.w - ends - (ww + g1 + cw + g2 + ffar)), min(x, ends)))
            wt['box'] = [r05(x - 1), 0, math.ceil(ww) + 2, plate.h]; wt['size'] = sz
            ft['box'] = [r05(x + ww + g1), 0, math.ceil(cw + g2 + max(fw, ffar)) + 2, plate.h]; ft.update(size=sz, icon_h=ih, gap=g2)
        e['children'] = [wt, ft]; e.kids = [wt, ft]; e.word = wt; e.figure = ft; e.relay = relay
        relay(len(sizes) - 1 if i is None else i)
    else:
        e = el(plate, name or w.text, role=role, part=pid, state=_states(state), focus=focus, style=style,
               size=size, scales=False, icon=icon_id(icon), icon_h=ih, source=source, kind=_tool_kind(kind))
        w.put(e); e.word = e
    e.btn = (sizes, len(sizes) - 1 if i is None else i); e.kind = kind
    if not padlock: e['padlock'] = False              # the tool draws no padlock on this locked plate: the screen places the lock
    if lock_warn: e.warn = lock_warn
    if stand_in: e['note'] = 'STAND-IN: ' + stand_in
    dead = kit_piece('button.disabled')          # P2C-67 (f): the laid dead plate of either kind, the day it lands; until then the state by code
    if dead and 'disabled' in (e.get('state') if isinstance(e.get('state'), (list, tuple)) else [e.get('state')]): e['part'] = dead
    # G2R-5, G2R-13 point 15: the word and the icon stand on one line in the run between the rivets; a button
    # that does not hold them so is a MISS (make.py: exit 1), not a warning
    if i is None:
        room = button_room(S, kind, plate.w, gold, plate.h, icon); has = _btn_content(S, w, kind, gold, icon, -1, plate.h, price)
        e.miss = (f'button "{w.text}"{" with its icon" if icon else ""} needs {has:.1f} pt and its {kind} plate {plate.w:g} pt wide holds '
                  f'{room:g} pt between its rivets (RULINGS-G2 G2R-5, G2R-13 point 15): give it w.button_w() or more, leave the icons out for '
                  f'the whole group, or stack the group (w.buttons_step() says which)')
    return e


def icon_box_side(S, icon='back'):
    """The side of an icon box: S.gearbox for the gear, S.iconbox for the others (RULINGS-G2 G2R-13a)."""
    return S.gearbox if icon_id(icon) == icon_id('gear') else S.iconbox


def icon_box(S, box, icon, *, state=None, focus=False, name=None):
    """An icon box: Back, gear. Drawn S.iconbox square (LR-K3 (5); G2R-13a: 48, 48, 56, 76); the gear's box is
    S.gearbox square (48, 48, 64, 76): ask icon_box_side(S, icon) and cut the box with it."""
    need(S, box, f'icon box "{icon}"', square=icon_box_side(S, icon))
    return el(box, name or icon, role='iconbox', part='button.iconbox', icon=icon_id(icon), icon_h=r05(box.h / 2),
              state=_states(state), focus=focus)


def back(S, box): return icon_box(S, box, 'back', name='Back')          # LR-K5 (1): an arrow, no word


# Kit pieces named for the redraw (P2C-67 (f), RULINGS-G2.md): the hook's name, and the piece drawn until the
# named piece lands (None: nothing of its own is drawn yet; the state or the mark stays by code). When a piece
# lands its kit id goes here in one place, the count is taken again, and no screen changes its call.
KIT_OWED = {
    'slot.hud': 'slot',                  # the HUD's slot: a thin pale-bronze rim, about 0.05 of the side; `slot` stays the panels'
    'seal.star.pale': None,              # the cream star on the HUD's level seal; the red wax star stays on the heads' seal
    'pause.box': 'button.iconbox',       # the HUD's Pause box as a piece of its own; its kit id is the reference chat's to give (this is the hook's name only)
    'button.disabled': None,             # a dead button of either kind, laid; until it lands the state by code, with `as_label` on a priced button's words
}


def kit_piece(hook):
    """The kit part a hook of KIT_OWED draws today (None: none yet). A screen or the HUD asks by the hook's
    name, so the day the piece lands one line of the library changes and no call does."""
    if hook not in KIT_OWED: raise LayoutError(f'kit_piece: one of {sorted(KIT_OWED)}, not {hook!r}')
    return KIT_OWED[hook]


def pause_box(S, dimmed=False):
    """The Pause box, at the one place its shape gives it (LR-K4). Its piece: kit_piece('pause.box')."""
    return el(S.pause_box, 'Pause', role='pause', part=kit_piece('pause.box'), icon='icon.pause', icon_h=r05(S.pause_box.h / 2),
              state='dimmed' if dimmed else None)


def icon_control(S, box, icon, *, state=None, focus=False, name=None):
    """A small icon control: Close, info. Drawn S.icon square; the box is its touch space (S.tap square or more)."""
    need(S, box, f'icon control "{icon}" (the box is its touch space)', square=tap_h(S, S.icon))
    plate = box.centre(S.icon, S.icon)
    return el(plate, name or icon, role='icon', part='button.iconbox', icon=icon_id(icon), icon_h=r05(plate.h / 2),
              state=_states(state), focus=focus)


def close(S, box): return icon_control(S, box, 'close', name='Close')   # LR-K5 (2): an X, no word


# ------------------------------------------------------------------ tabs and chips
TAB_SELECTED = ('tab', 'selected')      # the selected tab's part and state. RULINGS-5 L15 (2): its plate has no rivets; the
                                        # tool draws it so (a stand-in until the kit's piece lands). One place for the name.
TAB_SMALLER = (14, 13)                  # RULINGS-5 L15 (3)(c): the sizes a whole row's labels may step down to, in pt
_TAB_STYLES = ('tab_selected', 'tab_unselected')


def _tab_size(S, pt=None):
    """A tab label's size on this shape: the role's (15 pt), or a step of TAB_SMALLER as this shape draws it."""
    return S.type_size('tab') if pt is None else round(S.type_size('tab') * pt / 15, 2)     # 14 of 15, 13 of 15: on the computer 19.6 and 18.2 px, as the tool tests them


def _tab_w(S, w, size):
    """A tab label's width on one line: the wider of its two states, so that selecting a tab never changes its
    width or moves its label (RULINGS-5 L15 (4))."""
    return max(measure.width(w.text, st, size) for st in _TAB_STYLES)


def _tab_word(S, w, size):
    return max(measure.widest(w.text, st, size, 1) for st in _TAB_STYLES)


def _tab_fits(S, w, inner, size, lines=2):
    return all(measure.lines(w.text, st, size, inner) <= lines for st in _TAB_STYLES) and _tab_word(S, w, size) <= inner + TOL


def _tab_need(S, w, lines, size):
    """The least inner width a tab's label needs on that many lines."""
    one = _tab_w(S, w, size)
    if lines == 1: return one
    lo = _tab_word(S, w, size)
    if _tab_fits(S, w, lo + 0.01, size, lines): return lo
    hi = one
    for _ in range(12):
        mid = (lo + hi) / 2
        if _tab_fits(S, w, mid, size, lines): hi = mid
        else: lo = mid
    return hi


def _tab_padded(S, box, items, size):
    """Each tab its label plus the same padding (S.tab_pad or more), none under S.tab_min_w, the row filling its
    box. Returns (cells, padding) or None."""
    n = len(items); room = box.w - S.gap * (n - 1)
    for lines in (1, 2):
        needs = [_tab_need(S, w, lines, size) for w in items]
        width = lambda p: sum(max(S.tab_min_w, nd + 2 * p) for nd in needs)
        if width(S.tab_pad) > room + TOL: continue
        lo, hi = S.tab_pad, room
        for _ in range(40):
            mid = (lo + hi) / 2
            if width(mid) > room: hi = mid
            else: lo = mid
        ws = [max(S.tab_min_w, nd + 2 * lo) for nd in needs]
        cells = []; x = box.x
        for i, cw in enumerate(ws):
            x1 = box.x1 if i == n - 1 else r05(x + cw)
            cells.append(Box(x, box.y, x1 - x, S.tab_h)); x = x1 + S.gap
        return cells, lo
    return None


def _tab_plan(S, box, items, layout):
    """RULINGS-5 L15 (3), in its order; the first that gives every label S.tab_pad (16 pt) at each side wins:
    (a) one row, equal widths, 15 pt; (b) one row, each tab its label plus the same padding, 15 pt, none under
    S.tab_min_w, the row filling its box; (c) as (b) with every label of the row at 14 pt, then 13 pt; (d) rows of
    fewer tabs at 15 pt, each row filling the width with equal tabs (five are three over two).
    layout='rail': one under the other. Returns (cells, size, step, sentence)."""
    n = len(items); s15 = _tab_size(S)
    if layout not in ('auto', 'rail'):
        raise LayoutError(f'tab layout is "auto" or "rail", not {layout!r}: the order of RULINGS-5 L15 (3) picks row or grid, not the module')
    if layout == 'rail':
        if box.w < S.tab_min_w - TOL or not all(_tab_fits(S, w, box.w - 2 * S.tab_pad, s15) for w in items):
            raise LayoutError(f'a rail of {box.w:g} pt does not hold its labels with {S.tab_pad:g} pt at each side: give the rail more width')
        return box.grid(1, cell_h=S.tab_h, gap=S.gap, n=n), s15, 'rail', 'a rail: one tab under the other'
    room = box.w - S.gap * (n - 1); eq = room / n
    if eq >= S.tab_min_w - TOL:
        if all(_tab_fits(S, w, eq - 2 * S.tab_pad, s15) for w in items):
            return [Box(c.x, c.y, c.w, S.tab_h) for c in box.across(n, S.gap)], s15, 'a', f'step (a): one row, equal widths, {eq:.1f} each'
        for pt in (None,) + TAB_SMALLER:
            size = _tab_size(S, pt); got = _tab_padded(S, box, items, size)
            if got:
                step = 'b' if pt is None else 'c'
                return got[0], size, step, (f'step ({step}): one row, each tab its label plus {got[1]:.1f} at each side'
                                            + (f', every label at {pt} pt' if pt else ''))
    for rows in range(2, n + 1):                    # (d) fewer across: the first rows take the odd tab (three over two)
        per = [n // rows + (1 if r < n % rows else 0) for r in range(rows)]
        cells = []; ok = True; y = box.y
        for k in per:
            cw = (box.w - S.gap * (k - 1)) / k
            row_items = items[len(cells):len(cells) + k]
            ok = ok and cw >= S.tab_min_w - TOL and all(_tab_fits(S, w, cw - 2 * S.tab_pad, s15) for w in row_items)
            cells += [Box(c.x, y, c.w, S.tab_h) for c in Box(box.x, y, box.w, S.tab_h).across(k, S.gap)]; y += S.tab_h + S.gap
        if ok: return cells, s15, 'd', f'step (d): {rows} rows of ' + ', '.join(str(k) for k in per) + ' tabs, each row filling the width'
    raise LayoutError(f'{n} tabs cannot be laid in {box.w:g} pt with {S.tab_pad:g} pt at each side of each label, by any step of '
                      f'RULINGS-5 L15 (3): give the tabs a wider box, and report the labels to the lead')


def _tab_rise(S, new):
    """How far a NEW badge stands above its tab's top edge: its height less half the small room, which lies on the plate."""
    return r05(badge_h(S) - S.pad_s / 2) if new else 0


def _tab_rows(S, cells, new):
    """The tabs' cells with room above each row for a NEW badge, when the group carries one."""
    rise = _tab_rise(S, new)
    if not rise: return cells
    ys = sorted({c.y for c in cells})
    return [Box(c.x, c.y + rise * (ys.index(c.y) + 1), c.w, c.h) for c in cells]


def tabs_h(S, items, width, layout='auto', new=()):
    """The height a tab group needs in that width: S.tab_h for each row of tabs; with new=, the room a NEW badge
    takes above each row as well. Give it what tabs() is given."""
    return max(c.y1 for c in _tab_rows(S, _tab_plan(S, Box(0, 0, width, 0), [words(i) for i in items], layout)[0], new))


def tabs(S, box, items, selected=0, *, layout='auto', focus=None, locked=(), new=(), name='tabs'):
    """A tab group (LR-K7). items: the tabs' words. Every tab is in view and S.tab_h high; no row of tabs scrolls
    sideways. A label stands S.tab_pad (16 pt) or more from its plate's left and right edges in both states, on one
    or two lines, and does not grow with the Text size setting. The widget lays the tabs itself, by the first step
    of RULINGS-5 L15 (3) that gives every label that room; a module does not pick:
      (a) one row, equal widths, 15 pt;
      (b) one row, each tab its label plus the same padding, none under S.tab_min_w, the row filling its box;
      (c) as (b) with every label of the row at 14 pt, then 13 pt (the Codex on the upright phone: 13 pt);
      (d) rows of fewer tabs at 15 pt, each row filling the width (six are three by two; five are three over two).
    layout='rail' is the one choice left to a module: one tab under the other, where the plan gives a shape a rail.
    new: the indexes of the tabs that hold a NEW thing (RULINGS-6 M53): the gold badge `NEW` stands at the tab's
    top right corner, above its label, never over it; the group is that much higher (tabs_h(..., new=) says).
    Selecting a tab never changes its width or moves its label. Cut the box with tabs_h(). .cells are the tabs'
    boxes; .step is the step taken, and it is written into the measures file."""
    items = [words(i) for i in items]; new = tuple(new)
    cells, size, step, said = _tab_plan(S, box, items, layout)
    cells = _tab_rows(S, cells, new)
    if max(c.y1 for c in cells) > box.y1 + TOL:
        raise LayoutError(f'the tab group needs {max(c.y1 for c in cells) - box.y:g} pt of height and its box has {box.h:g}: cut the box with tabs_h()')
    kids = []
    for i, (w, c) in enumerate(zip(items, cells)):
        sel = i == selected
        e = el(c, f'tab {w.text}', role='tab', part=TAB_SELECTED[0] if sel else 'tab',
               state=_states(TAB_SELECTED[1] if sel else 'unselected', 'locked' if i in locked else None),
               focus=(focus == i), style='tab_selected' if sel else 'tab_unselected', lines=2, pad=S.tab_pad, size=size, scales=False)
        w.put(e); kids.append(e)
    kids[0]['note'] = f'tabs laid by RULINGS-5 L15 (3), {said}; labels {size:g} {"px" if S.name == "computer" else "pt"}'
    marks = [badge(S, Box(cells[i].x, cells[i].y - _tab_rise(S, new), cells[i].w - S.pad_s / 2, badge_h(S)), K('menu.main.new'),
                   gold=True, align='right', name=f'tab {items[i].text} NEW') for i in new]
    g = group(union(cells + [m.b for m in marks]), kids + marks, name); g.cells = cells; g.step = step; g.size = size
    return g


def chip_w(S, w): return max(S.chip_min_w, math.ceil(width_of(S, w, 'chip')) + 2 * S.pad)


def _chip_cells(S, items, width):
    """Chips flow left to right and onto a new row when the row is full (T1 (2): a line wraps; nothing scrolls sideways)."""
    ch = S.grown(S.chip_h, 'chip'); rh = tap_h(S, ch)
    x = 0; y = 0; cells = []
    for w in items:
        cw = chip_w(S, w)
        if cw > width + TOL: raise LayoutError(f'chip "{w.text}" is {cw:g} pt wide and its row {width:g}')
        if x and x + cw > width + TOL: x = 0; y += rh + S.gap          # S.gap between the rows' touch rectangles
        cells.append(Box(x, y + (rh - ch) / 2, cw, ch)); x += cw + S.gap
    return cells, y + rh


def chips_h(S, items, width, wrap=True):
    """The height a group of chips needs in that width: one row of touch space (S.tap), or more rows when they wrap.
    wrap=False: one row, whatever the width."""
    if not wrap: return tap_h(S, S.grown(S.chip_h, 'chip'))
    return _chip_cells(S, [words(i) for i in items], width)[1]


def chips(S, box, items, selected=0, *, focus=None, wrap=True, name='chips'):
    """Chips (filters, sub-tabs), each as wide as its word. The box is the group's touch space: cut it with
    chips_h(). They start at the left and take a new row when the row is full; a chip's word grows with the
    Text size (PROPOSAL: it is set in mixed case).
    wrap=False: one row that scrolls sideways where the chips do not fit (KIT-GAP-RULINGS G19: the Bestiary's land
    row), the chosen chip brought into view and the next one showing cut at the edge. .cells are the chips' boxes
    on the screen (one that is scrolled out lies outside the box)."""
    items = [words(i) for i in items]
    if not wrap:
        ch = S.grown(S.chip_h, 'chip'); rh = tap_h(S, ch); x = 0; cells = []
        need(S, box, 'chips (the box is their touch space: cut it with chips_h(..., wrap=False))', h=rh)
        for it in items: cells.append(Box(x, (rh - ch) / 2, chip_w(S, it), ch)); x = cells[-1].x1 + S.gap
        row = Scroll(S, box.top(rh), across=True, content_w=max(box.w, x - S.gap), name=name)
        for i, (it, c) in enumerate(zip(items, cells)):
            sel = i == selected
            e = el(c, f'chip {it.text}', role='chip', part='chip', state='selected' if sel else 'unselected', focus=(focus == i),
                   style='tab_selected' if sel else 'tab_unselected', **S.type('chip'))
            it.put(e); row.add(e)
        if selected is not None and 0 <= selected < len(cells): row.reveal(cells[selected])
        g = row.element(); g.cells = [Box(box.x + c.x - row.offset, box.y + c.y, c.w, c.h) for c in cells]
        return g
    cells, h = _chip_cells(S, items, box.w)
    need(S, box, 'chips (the box is their touch space: cut it with chips_h())', h=h)
    cells = [Box(box.x + c.x, box.y + c.y, c.w, c.h) for c in cells]; kids = []
    for i, (w, c) in enumerate(zip(items, cells)):
        sel = i == selected
        e = el(c, f'chip {w.text}', role='chip', part='chip', state='selected' if sel else 'unselected', focus=(focus == i),
               style='tab_selected' if sel else 'tab_unselected', **S.type('chip'))
        w.put(e); kids.append(e)
    g = group(union(cells), kids, name); g.cells = cells
    return g


# ------------------------------------------------------------------ setting rows
# RULINGS-3 F8: which control a setting takes. On and off: toggle_row. A range with a step: slider_row. A choice
# among listed values: stepper_row. A row that opens its own view (Remap keys), or a value with no control
# (Language while there is one language): value_row.
SETTING_KINDS = ('toggle', 'slider', 'stepper', 'value')


SLIDER_MIN = 120        # PROPOSAL: the least length of a slider's groove in pt, beside its number; shorter, the number goes over it


def _slider_plan(S, width, shown=None):
    """How a slider and its number share a row that wide: (groove length, number width, number over the groove,
    control width, control height). Side by side at the groove's own length while both fit the row's inner width;
    else the groove is shortened to what is left beside the number, down to SLIDER_MIN; else the number stands on
    its own line over the groove, at the right (over it, so the finger on the knob does not cover it)."""
    iw = width - 2 * row_side(S); sh = S.slider_touch_h if S.is_touch else S.knob
    nw = math.ceil(max(width_of(S, shown, 'count') if shown is not None else 0, width_of(S, Words('free', '100%'), 'count'))) + 2
    length = r05(min(S.pt(240), width * 0.42)); least = min(length, S.pt(SLIDER_MIN))
    if length + S.pad + nw <= iw + TOL: return length, nw, False, length + S.pad + nw, sh
    left = math.floor(iw - S.pad - nw)
    if left >= least: return left, nw, False, left + S.pad + nw, sh
    length = min(length, math.floor(iw)); nw = min(nw, math.floor(iw))       # the groove at its own length, the number over it
    n = max(1, lines_of(S, shown, 'count', nw)) if shown is not None else 1
    return length, nw, True, max(length, nw), S.line_h('count', n) + r05(S.pad_s / 2) + sh


def _ctl_w(S, kind, width, shown=None):
    """The width a setting's control takes at the row's right end."""
    if kind == 'toggle':
        ww = math.ceil(max(width_of(S, K('menu.settings.choice.on'), 'label'), width_of(S, K('menu.settings.choice.off'), 'label'))) + 2
        return toggle_w(S) + S.pad_s + ww
    if kind == 'slider':
        return _slider_plan(S, width, shown)[3]
    if kind == 'stepper':
        # as wide as its widest value needs between the arrows at this Text size (RULINGS-6 M20), the row's width at most
        vals = [words(v) for v in (shown if isinstance(shown, (list, tuple)) else [shown]) if v is not None]
        need_w = max([math.ceil(width_of(S, v, 'value', 'number')) + 2 for v in vals] + [0]) + 2 * stepper_h(S) + 2 * S.pad_s
        return r05(min(width - 2 * row_side(S), max(S.stepper_min_w, min(S.stepper_max_w, width * 0.5), need_w)))
    if kind == 'value':
        return 0 if shown is None else min(math.ceil(width_of(S, shown, 'label')) + 2, r05((width - 2 * row_side(S)) * 0.5))
    raise LayoutError(f'a setting row is one of {SETTING_KINDS}, not {kind!r}')


def stepper_h(S):
    """The height a stepper is drawn at: S.stepper_h, or its value's line where that is higher (a larger Text
    size on the computer: `value` 34 px grows to 51 and its line is 61 px in a plate ruled 56). The arrows at its
    ends are squares of this side."""
    return max(S.stepper_h, r05(S.line_h('value') + 0.249))


def _ctl_h(S, kind, shown=None, cw=None, width=None):
    """The height a setting's control takes; a value in words is as high as its lines in its room (cw); a slider
    whose number stands over its groove (width: the row's) is that much higher."""
    if kind == 'slider' and width is not None: return _slider_plan(S, width, shown)[4]
    if kind == 'value':
        n = 1 if (shown is None or not cw) else max(1, lines_of(S, shown, 'label', cw))
        return S.line_h('label', n)
    return {'toggle': max(S.toggle_h, S.touch), 'slider': S.slider_touch_h if S.is_touch else S.knob,
            'stepper': tap_h(S, stepper_h(S))}[kind]


def _row_notes(help, reason):
    """The lines under a setting's label: its help line in `fine`, then the reason it is dimmed in `small`."""
    return [x for x in (L(help, 'fine', tone='dim', lines=3) if help is not None else None,
                        L(reason, 'small', tone='dim', lines=3) if reason is not None else None) if x]


def _row_plan(S, width, label, help, kind, shown=None, reason=None, lined=False):
    """How a setting row is laid in that width (RULINGS-3 T1 (2)): label and control side by side while the label
    takes two lines or fewer; else stacked, the label over the control; the row is as high as that needs.
    Returns (stacked, control width, label lines, help height, row height)."""
    label = words(label); iw = width - 2 * row_side(S); cw = _ctl_w(S, kind, width, shown)
    room = iw - cw - (S.pad if cw else 0)
    n = lines_of(S, label, 'label', room) if room > 0 else 99
    # stacked when the label would take three lines, or when one of its words is wider than the room beside the control
    stacked = cw > 0 and (n > 2 or not L(label, 'label').word_fits(S, room))
    if stacked: room = iw; n = min(3, lines_of(S, label, 'label', room))
    hh = sum(x.h(S, room) for x in _row_notes(help, reason))
    words_h = S.line_h('label', min(n, 3)) + hh
    ch = _ctl_h(S, kind, shown, cw, width)
    ri = row_in(S) if not lined else r05(S.gap / 2)                        # words and controls keep inside the plate's band; a lined row has no plate: half of the rule's least gap over and under
    h = words_h + 2 * ri + ((S.pad_s / 2 + ch) if stacked else 0)
    over = kind == 'slider' and _slider_plan(S, width, shown)[2]          # the number over the groove: air above and below
    drawn = stepper_h(S) + 2 * ri if kind == 'stepper' else 0             # a stepper is drawn stepper_h(S) high: clear of the band
    rh = max(S.row_h, drawn, ch + (2 * ri if (kind == 'value' or over) else 0 if S.is_touch else S.pad_s), r05(h + 0.249))
    if lined:
        # lined rows stand with no gap between them, so each row keeps the rule's least gap (S.gap) itself: a row
        # that is tapped (a toggle's, a value's) is the rule's least tapped row and the gap; a stepper's or a
        # slider's row is its control's touch height and the gap (MEASURED by the Saves writer's render, Dec 1,
        # 2:59 AM MT: two lined rows that are whole-row controls touched, gap 0 of 8 pt)
        rh = max(rh, (S.toggle_row_min if kind in ('toggle', 'value') else ch) + S.gap)
    return stacked, cw, min(n, 3), hh, rh


def setting_row_h(S, label, width, kind='toggle', *, shown=None, values=None, help=None, reason=None, lined=False):
    """The height a setting row needs in that width: S.row_h, or more when its words need more (a help line, a
    reason line, a larger text size, a label that goes over its control). Cut the row's box with it. Give it what
    the row is given: shown, values (a stepper's listed values), help, reason, lined (a row in a lined well has
    no plate, so no band to keep clear of, and no gap to the next row, so it keeps the rule's least gap itself:
    its control's touch height and S.gap; a tapped row, the rule's least tapped row and S.gap)."""
    return _row_plan(S, width, label, help, kind, _shown(shown, values), reason, bool(lined))[4]


def _shown(shown, values=None):
    if values: return [words(v) for v in values] + ([words(shown)] if shown is not None else [])
    return None if shown is None else words(shown)


def _row(S, box, label, help, tapped, kind, shown, state, focus, name, reason=None, lined=False):
    label = words(label)
    if lined not in (False, True, 'last'): raise LayoutError("a row's lined=: True (a line in a well, a thin gold line along its foot) or 'last' (the well's last row: no line)")
    stacked, cw, n, hh, h = _row_plan(S, box.w, label, help, kind, shown, reason, bool(lined))
    # a lined row cut before Dec 1, 3:10 AM MT (setting_row_h() without lined=True) still holds: it is drawn as it
    # was, with a warning where it is shorter than a lined row asks
    h0 = min(h, _row_plan(S, box.w, label, help, kind, shown, reason)[4]) if lined else h
    need(S, box, f'row "{label.text}" (cut its box with setting_row_h())', h=h0)
    short = bool(lined) and box.h < h - TOL
    inner = box.inset(row_side(S), 0)
    if stacked:
        top = S.line_h('label', n) + hh; ch = _ctl_h(S, kind, shown, cw, box.w)
        blk = inner.centre(h=top + S.pad_s / 2 + ch)
        wbox = blk.top(top); ctl = blk.bottom(ch).right(cw)
    else:
        wbox = inner.left(inner.w - cw - (S.pad if cw else 0)); ctl = inner.right(cw)
    rows = [(S.line_h('label', n), lambda b: text(S, b, label, 'label', align='left', lines=n, name=f'{label.text} label'))]
    for i, hl in enumerate(_row_notes(help, reason)):
        rows.append((hl.h(S, wbox.w), lambda b, hl=hl: hl.make(S, b, name=f'{label.text} {"help" if hl.role == "fine" else "reason"}')))
    # `settings 5`: a line in a well has no plate of its own; the row in focus still wears it (third list, 17 (a))
    # two lined rows stand with no gap, so the row's own box (what is tapped, what wears the plate in focus) is
    # half of S.pad_s short of the row's room over and under: the rule's least gap lies between two tapped rows
    # (MEASURED by the Saves writer's render, Dec 1, 2:59 AM MT: two whole-row controls touched, gap 0 of 8 pt)
    rb = box.inset(0, r05(S.gap / 2)) if (lined and not short) else box
    r = el(rb, name or f'row {label.text}', role='row' if tapped else 'read', part=None if (lined and not focus) else 'plate.row',
           state=_states(state), focus=focus, children=_stack(S, wbox, rows))
    if lined is True: nest(r, [rect(Box(inner.x, box.y1 - 1, inner.w, 1), INK['rule_h'], name=f'{label.text} line')])
    r.inner = ctl; r.stacked = stacked
    if short: r.warn = (f'lined row "{label.text}" is {box.h:g} pt high and asks {h:g}: under that, two lined rows\' controls stand closer '
                        f'than {S.gap:g} (the rule\'s least gap). Cut its box with setting_row_h(..., lined=True)')
    return r


WELL_INK = {'face': 'rgba(12,9,6,.55)', 'rim': 'rgba(181,138,46,.45)'}      # PROPOSAL: the well of a lined list, drawn by code (dark face, thin dim gold rim)


def lined_well(S, box, *, name='well'):
    """The well of a list whose rows are lines (`settings 5`: Settings and Remap keys on the sideways phone, the
    iPad and the computer): one dark well with a thin rim; the rows stand in it with no plate of their own, a thin
    gold line between them, and the scroll bar inside the well. Make the rows with lined=True (the last with
    lined='last') and no gap between them; lay them in w.Scroll(S, well.inner) where the list scrolls.
    .inner is the rows' room (S.pad_s / 2 inside the rim). The upright phone keeps a plate per row."""
    e = el(box, name, fill=WELL_INK['face'], stroke=WELL_INK['rim'], stroke_w=1, radius=S.pt(4))
    e.inner = box.inset(r05(S.pad_s / 2))
    return e


def toggle_row(S, box, label, on, *, help=None, reason=None, state=None, focus=False, lined=False, name=None):
    """A setting that is on or off: label, the word On or Off, the pill (LR-K3 (1), LR-K2 (5)). The whole row is tapped."""
    r = _row(S, box, label, help, True, 'toggle', None, state, focus, name, reason, lined)
    tw = toggle_w(S); c = r.inner; ww = c.w - tw - S.pad_s
    pill = Box(c.x1 - tw, c.cy - S.toggle_h / 2, tw, S.toggle_h)
    nest(r, [text(S, Box(c.x, c.y, ww, c.h), K('menu.settings.choice.on') if on else K('menu.settings.choice.off'), 'label', align='right',
                  name=f'{words(label).text} word'),
             el(pill, f'{words(label).text} toggle', role='toggle', on=bool(on), state=_states(state))])
    return r


def slider_row(S, box, label, value, shown, *, help=None, reason=None, state=None, focus=False, lined=False, name=None):
    """A setting on a range with a step: label, groove with knob, the value in numbers at the end (LR-K3 (2)).
    value: 0 to 1. shown: the number's words, e.g. F('70%', 'Music volume'). The slider is the control; the row is not tapped."""
    shown = words(shown)
    r = _row(S, box, label, help, False, 'slider', shown, state, focus, name, reason, lined)
    c = r.inner; length, nw, over, cw, ch = _slider_plan(S, box.w, shown)
    sh = S.slider_touch_h if S.is_touch else S.knob
    if over:        # the number on its own line over the groove, both at the row's right end
        blk = c.centre(h=min(ch, c.h)); nh = ch - sh - r05(S.pad_s / 2)
        sb = Box(c.x1 - length, round(blk.y1 - sh), length, sh)
        nb = Box(c.x1 - nw, blk.y, nw, nh); nl = max(1, lines_of(S, shown, 'count', nw))
    else:
        sb = Box(c.x, round(c.cy - sh / 2), length, sh); nb = Box(c.x1 - nw, c.y, nw, c.h); nl = 1
    nest(r, [el(sb, f'{words(label).text} slider', role='slider', value=max(0.0, min(1.0, float(value))), state=_states(state)),
             text(S, nb, shown, 'count', align='right', lines=nl, name=f'{words(label).text} value')])
    r.over = over
    return r


def stepper_row(S, box, label, shown, *, values=None, at_start=False, at_end=False, help=None, reason=None, state=None, focus=False, lined=False, name=None):
    """A setting that is a choice among listed values: label, then a plate with an arrow at each end and the value
    between (LR-K3 (3)). shown: the value's words. values: every value the setting lists, so the stepper is as wide
    as its widest and does not change width when the value does (RULINGS-6 M20); give setting_row_h() the same.
    Every setting row takes help= (a line in `fine`), reason= (why it is dimmed, a line in `small`: M19, M22) and
    state='disabled'."""
    shown = words(shown)
    r = _row(S, box, label, help, False, 'stepper', _shown(shown, values), state, focus, name, reason, lined)
    c = r.inner
    sh = stepper_h(S)
    e = el(Box(c.x, c.cy - sh / 2, c.w, sh), f'{words(label).text} stepper', role='stepper', style='number',
           at_start=at_start or None, at_end=at_end or None, state=_states(state), **S.type('value'))
    shown.put(e); nest(r, [e])
    room = c.w - 2 * sh - 2 * S.pad_s
    if not fits(S, shown, 'value', 'number', room, sh):
        e.warn = f'value "{shown.text}" at {S.drawn("value"):g} pt does not fit its stepper ({room:g} pt between the arrows)'
    return r


def value_row(S, box, label, shown=None, *, tapped=False, help=None, reason=None, state=None, focus=False, lined=False, name=None):
    """A row with a label and, at its right end, a value in words; no control. tapped=True: the row opens its own
    view (Remap keys). tapped=False: a value that is only read (Language while there is one language)."""
    shown = None if shown is None else words(shown)
    r = _row(S, box, label, help, tapped, 'value', shown, state, focus, name, reason, lined)
    if shown is not None:
        c = r.inner
        nest(r, [text(S, c, shown, 'label', align='right', lines=max(1, lines_of(S, shown, 'label', c.w)), name=f'{words(label).text} value')])
    return r


def text_box_h(S, lines=1):
    """The height of a text box that shows that many lines: S.field_h, or more when the lines need more."""
    return max(S.field_h, r05(S.line_h('body', lines) + 2 * S.pad_s + 0.249))


HINT_STYLE = 'small_dim'  # P2C-42: a hint is the dim ink at `body` size, so it is not read as text already entered (MEASURED by me: #d9d0bd on the box's floor #0d0b09 is 12.8 to 1; cream is 16.7)


def text_box(S, box, w=None, *, lines=1, hint=None, state=None, focus=False, name=None):
    """A text box (LR-K3 (7)): S.field_h high or more. w: what it holds, usually F(text, what).
    lines: how many lines it shows (a pasted save code); cut its box with text_box_h(S, lines).
    hint: the words it shows while it holds nothing (a key of the text file): at `body` size in the dim ink
    (P2C-42: not read as text already entered; 12.8 to 1 on the box's floor), and they are the box's name for a screen reader, so they are not lost once a code is
    in (prompts.md line 180; the element is named by them)."""
    need(S, box, 'text box (cut its box with text_box_h())', h=text_box_h(S, lines))
    e = el(box, name or (words(hint).text if hint is not None else 'text box'), role='field', part='field.text', state=_states(state), focus=focus)
    shown = w if w is not None else hint
    if shown is not None:
        shown = words(shown)
        st = 'small' if w is not None else HINT_STYLE
        if lines > 1:
            # several lines: the words stand in a box of their own inside the frame's band, from the top (the
            # schema's `pad` is left and right only, so words laid on the box itself began on its top edge: Saves writer)
            top = frame_in(S, 'field.text')
            nest(e, [el(box.inset(S.pad, top), f'{e["name"]} words', style=st, align='left', valign='top', lines=lines, pad=0, **S.type('body'))])
            shown.put(e['children'][-1])
        else:
            e.update(style=st, align='left', pad=S.pad, **S.type('body'))
            shown.put(e)
    return e


# ------------------------------------------------------------------ readouts: pills, badges, strips, pips, bars
def _sized(S, box, pw, ph, align, valign='center'):
    x = box.x if align == 'left' else box.x1 - pw if align == 'right' else box.cx - pw / 2
    y = box.y if valign == 'top' else box.y1 - ph if valign == 'bottom' else box.cy - ph / 2
    if pw > box.w + TOL: raise LayoutError(f'a plate {pw:g} pt wide does not fit its room of {box.w:g} pt')
    return Box(x, y, pw, ph)


def pill(S, box, w, *, icon=None, tone=None, align='left', valign='center', name=None):
    """A dark pill with a number or a short count. It is as wide as its words; the box is its room."""
    w = words(w); ph = S.grown(S.pill_h, 'count'); ih = r05(S.drawn('count') * 1.0)
    pw = math.ceil(width_of(S, w, 'count')) + (icon_w(icon, ih) + S.pad_s / 2 if icon else 0) + 2 * S.pad
    b = _sized(S, box, pw, ph, align, valign)
    e = el(b, name or w.label(), role='read', part='pill.dark', icon=icon_id(icon), icon_h=ih if icon else None,
           gap=r05(S.pad_s / 2) if icon else None, style=style_for('number', tone=tone), **S.type('count'))
    return w.put(e)


def coin_pill(S, box, amount, *, align='right', valign='center'):
    """The wallet: a coin and the gold, with thousands commas (GAME-PLAN-text.md line 42). amount: a whole number,
    or words where the wallet is not a number yet: F('–', 'wallet: not modelled (rule FX)')."""
    amount = amount if isinstance(amount, Words) else Words('free', num(amount), what='gold in the wallet')
    return pill(S, box, amount, icon='coin', tone='gold', align=align, valign=valign)


def wallet_h(S):
    """The height of the wallet's plate: S.wallet_h, and as much more as its figure grows with the Text size."""
    return S.grown(S.wallet_h, 'wallet')


def wallet(S, box, amount, *, align='right', valign='center', name='wallet'):
    """The wallet on a header: a small riveted plate with the coin and the gold, with thousands commas (rule WL;
    RULINGS-G2 G2R-13 point 23, G2R-13a point 19). The plate is wallet_h(S) high and as wide as its figure asks;
    the figure stands in the role `wallet`. The box is its room. amount: a whole number, or words where the
    wallet is not a number yet: F('–', 'wallet: not modelled (rule FX)')."""
    amount = amount if isinstance(amount, Words) else Words('free', num(amount), what='gold in the wallet')
    ph = wallet_h(S); ih = r05(S.drawn('wallet') * 1.0); ends = plate_pad(S, 'plate.stat', ph, S.pad_s)
    pw = math.ceil(width_of(S, amount, 'wallet')) + icon_w('coin', ih) + S.pad_s / 2 + 2 * ends
    b = _sized(S, box, r05(pw + 0.249), ph, align, valign)
    e = el(b, name, role='read', part='plate.stat', icon=icon_id('coin'), icon_h=ih, gap=r05(S.pad_s / 2), pad=[ends, ends],
           style=style_for('wallet'), **S.type('wallet'))
    return amount.put(e)


def badge_h(S):
    """A badge's height: S.badge_h, and as much more as its word grows with the Text size (RULINGS-5 L2)."""
    return r05(S.badge_h * S.text_scale + 0.249)


from .el import STYLES as _STYLES
_BADGE_LOOKS = {False: ('iron', 'small_bold'), True: ('gold', 'ink_tag'),
                'word': ('iron', 'badge_gold' if 'badge_gold' in _STYLES else 'small_gold')}      # `badge_gold`: the tool's style for the painted gold of a state badge's word (24 (b)); `small_gold` until styles.json holds it


def _badge_look(gold):
    if gold is None: gold = False
    if gold not in _BADGE_LOOKS: raise LayoutError("a badge's gold=: False (the dark plate, a cream word), True (the gold face) or 'word' (the dark plate, the word in gold)")
    return _BADGE_LOOKS[gold]


def _badge_icon_h(S): return r05(S.drawn('badge'))


def tick_badge(S, cell, name='worn tick badge'):
    """The mark of the thing worn or ridden on a tile with no words (P2C-28; P2C-45 (b); P2C-65 (a)): a gold tick
    badge at the tile's upper right, inside its rim (S.badge_h square, half of S.pad_s in from the two edges).
    STAND-IN (K): the badge plate, gold face, with `icon.tick` and no word; the kit has no tick badge.
    Lifted from the Loadout's module, where three screens took it (the Loadout, the Outfitter, the Stable)."""
    d = S.badge_h; inset = r05(S.pad_s / 2)
    need(S, cell, 'tick badge', w=d + 2 * inset, h=d + 2 * inset)
    return el(Box(cell.x1 - inset - d, cell.y + inset, d, d), name, part='badge', state='gold',
              icon=icon_id('tick'), icon_h=_badge_icon_h(S))


def badge(S, box, w, *, gold=False, icon=None, align='left', valign='top', name=None):
    """A small label tab on a card (New, Owned, Weapon). As wide as its word; the box is its room.
    gold: False: the dark plate with a cream word (a kind: Weapon, Relic). 'word': the dark plate with the word in
    gold (a state on parchment: Mutation, Evolve Ready, New; fourth corrections list, 24 (b)). True: the gold face
    with a dark word (`Evolution`; a mark on a dark ground). icon: an icon before the word (the Mutation's horseshoe).
    w=None with icon=: the icon alone on the plate (w.badge(S, box, None, icon='padlock'): a locked door's tab)."""
    bh = badge_h(S); state, st = _badge_look(gold)                    # RULINGS-5 L2: the word grows, and the plate with it
    if w is None:
        # an icon alone (a padlock riding a locked door's top edge): as wide as the icon and S.pad_s at each side
        if not icon: raise LayoutError('a badge carries a word, an icon before its word, or an icon alone: give w or icon=')
        ih = _badge_icon_h(S); bw = max(bh, math.ceil(icon_w(icon_id(icon), ih) + 2 * S.pad_s))
        return el(_sized(S, box, bw, bh, align, valign), name or f'badge {icon}', part='badge', state=state, icon=icon_id(icon), icon_h=ih)
    w = words(w); bw = _badge_w(S, w, gold, icon)
    e = el(_sized(S, box, bw, bh, align, valign), name or f'badge {w.text}', part='badge', state=state, style=st, **S.type('badge'))
    if icon: e.update(icon=icon_id(icon), icon_h=_badge_icon_h(S), gap=r05(S.pad_s / 2))
    return w.put(e)


def strip_h(S, gold=False):
    """The height of a section head's row (a section strip, a section head of either form): S.strip_h, and as much
    more as its words grow with the Text size. gold=True: the gold strip, S.gold_strip_h (its word is `head`,
    which does not grow)."""
    if gold: return S.gold_strip_h
    return r05(S.grown(S.strip_h, 'section') + 0.249)


def section_strip(S, box, w, *, gold=False, name=None):
    """A heading strip. It takes the box's top. gold=False: the iron strip, strip_h(S) high, its words in
    `section`. gold=True: the gold strip with dark ink, kept for the one strongest head of a screen (`GOLD` on
    Victory): strip_h(S, gold=True) high, its word in `head` (RULINGS-G2 G2R-13 point 33, G2R-13a point 8)."""
    w = words(w); role = 'head' if gold else 'section'; hh = strip_h(S, gold)
    need(S, box, f'strip "{w.text}"', h=hh); b = box.top(hh); st = 'button_on_gold' if gold else 'heading'
    # the words start clear of the left rivet, and end clear of the right one where they fit so on one line; a
    # heading too long for that keeps S.pad at the right end (the strip cannot grow: its box is cut before its words)
    lp = plate_pad(S, 'section.strip', b.h, S.pad, ('iron', 'gold'))      # one room in both states (G2R-9 (2))
    rp = lp if width_of(S, w, role, st) <= b.w - 2 * lp else S.pad
    e = el(b, name or f'strip {w.text}', part='section.strip', state='gold' if gold else 'iron',
           style=st, align='left', pad=[lp, rp], **S.type(role))
    return w.put(e)


def section_pill_h(S):
    """The height of a section head's pill: S.section_pill_h, and as much more as its word grows."""
    return r05(S.grown(S.section_pill_h, 'section_pill') + 0.249)


def section_head_h(S, form='rules', *, row=None, w=None, width=None):
    """The height a section head takes from its box's top: 'rules' and 'pill' strip_h(S); 'lead' its line and
    S.pad_s / 2 of air; 'side' nothing (it stands beside the content).
    row='line' (the rules form, P2C-72 (c)): a row as high as the word's own line in place of the strip; give w=
    and width= (the head's words and its box's width) and it is as many lines as the words ask there at this
    Text size."""
    if form not in ('rules', 'pill', 'lead', 'side'): raise LayoutError("section_head form: 'rules', 'pill', 'lead' or 'side'")
    if row not in (None, 'line'): raise LayoutError("section_head row: None (the strip's height) or 'line' (the word's own line, P2C-72 (c))")
    if row == 'line':
        if form != 'rules': raise LayoutError("section_head row='line' is the rules form's (P2C-72 (c))")
        if (w is None) != (width is None): raise LayoutError("section_head_h(row='line'): give w= and width= together, or neither (one line)")
        return S.line_h('section', 1 if w is None else L(w, 'section').need(S, width))
    return 0 if form == 'side' else (S.line_h('section') + r05(S.pad_s / 2)) if form == 'lead' else strip_h(S)


def section_head_w(S, ws):
    """The width of a head's word in `section` (form 'lead' or 'side'); for a list of heads, the widest: give it
    as width= to each side head, so the groups' contents start on one line."""
    ws = ws if isinstance(ws, (list, tuple)) else [ws]
    return max(math.ceil(max(width_of(S, y, 'section', 'item_name') for y in _far_words(S, words(x), 'section', 'item_name'))) + 2 for x in ws)


def section_head(S, box, w, *, form='rules', rail=False, tone=None, width=None, row=None, name=None):
    """A section's heading, as the references draw it (RULINGS-G2 G2R-13 point 33; P2C-45 (j)). Four forms:
    form='lead': gold capitals in `section` at the box's leading edge, one rule with its diamond from the word
      to the box's right end: the head of a framed group, at its top left (`UI73-3_m1 take 2`: MOUNT, STARTER).
      It takes the box's top, one line of `section` high; .foot is S.pad_s / 2 under it (section_head_h(S, 'lead')
      is the whole: MEASURED by me on the painting, 934 px wide: from the frame's top to the tiles about 50 px, 21 pt).
    form='side': the word alone at the box's left side, centred on the box's height: the head of a group one
      row high (Round 5 `UI38-4`: RIDER, MOUNT, STARTER). The box is the group's row. width=: the word's
      column (section_head_w() of all the heads, so every group's content starts on one line). .rest is the
      row right of the head (S.pad after it); .foot is the box's top (nothing is taken from the height).
    form='rules': gold capitals in `section`, centred between two short pointed rules: a head inside a panel's
      flow (FEATURED EVENT, RIDER, MUTATION PREVIEW). tone='plain': the word in cream (P2-33: the boss warning's
      kind word between its two rules). row='line' (P2C-72 (c): the Level Panel's heads): the head is as high as
      its word's own line, not the strip; where the words ask two lines in the box at a larger Text size they
      stand alone on those lines. section_head_h(S, 'rules', row='line', w=, width=) is that height.
    form='pill': a cream word in mixed case, in `section_pill`, on an iron pill S.section_pill_h high: the head
      of a box of its own (Found weapons, Evolved Forms, Weapons, Damage by weapon).
    It takes the box's top and is strip_h(S) high, as a section strip is, so one may stand where the other stood;
    the pill stands centred on one hairline across that row.
    rail=True (pill only): the box is the framed box the head belongs to, and the pill sits astride its top rail,
    half above it: section_pill_h(S) / 2 over the box's top (.over) and as much inside (.foot is where the
    box's content may start). No rule is drawn: the rail is the box's own.
    K: the kit has no iron pill with two rivets; `pill.dark` stands in (noted on the element)."""
    if form not in ('rules', 'pill', 'lead', 'side'): raise LayoutError("section_head form: 'rules', 'pill', 'lead' or 'side'")
    w = words(w); nm = name or f'head {w.text}'
    if width is not None and form != 'side': raise LayoutError("section_head width=: the side form's (the word's column)")
    if row not in (None, 'line'): raise LayoutError("section_head row: None (the strip's height) or 'line' (the word's own line, P2C-72 (c))")
    if row == 'line' and form != 'rules': raise LayoutError("section_head row='line' is the rules form's (P2C-72 (c))")
    if form in ('lead', 'side'):
        if rail: raise LayoutError("section_head: rail=True is the pill's")
        if tone not in (None, 'plain'): raise LayoutError("section_head tone: None (gold) or 'plain' (cream)")
        tw = section_head_w(S, w)
        if form == 'side':
            cw = max(tw, width or 0)
            if cw > box.w + TOL: raise LayoutError(f'section_head: the side head "{w.text}" needs {cw:g} pt and the row is {box.w:g} wide')
            out = Els_([text(S, Box(box.x, box.y, cw, box.h), w, 'section', tone=tone, align='left', name=nm)])
            out.over = 0; out.foot = box.y; out.w = cw
            out.rest = Box(box.x + cw + S.pad, box.y, max(0, box.w - cw - S.pad), box.h)
            return out
        b = box.top(S.line_h('section'))
        if tw > b.w + TOL: raise LayoutError(f'section_head: the head "{w.text}" needs {tw:g} pt and the box is {b.w:g} wide')
        out = Els_([text(S, Box(b.x, b.y, tw, b.h), w, 'section', tone=tone, align='left', name=nm)])
        rb = Box(b.x + tw + S.pad_s, b.y, b.w - tw - S.pad_s, b.h)
        if rb.w >= 4 * S.pad_s + S.pip: out.append(rule_diamond(S, rb, name=f'{nm} rule'))        # no rule where there is no room for one
        out.over = 0; out.foot = b.y1 + r05(S.pad_s / 2); out.w = tw
        return out
    if form == 'rules':
        if rail: raise LayoutError("section_head: rail=True is the pill's (a rules head stands in a panel's flow)")
        if tone not in (None, 'plain'): raise LayoutError("section_head tone: None (gold) or 'plain' (cream)")
        n = L(w, 'section', tone=tone).need(S, box.w) if row == 'line' else 1
        b = box.top(S.line_h('section', n) if row == 'line' else strip_h(S))
        tw = math.ceil(width_of(S, w, 'section', 'item_name')) + 2
        if n > 1 or tw + 2 * (S.pad_s + S.pad) > b.w + TOL:     # no room for a rule at each side: the words alone
            out = Els_([text(S, b, w, 'section', tone=tone, name=nm, lines=n)])
        else:
            tb = b.centre(w=tw); e = text(S, tb, w, 'section', tone=tone, name=nm)
            rw = min(tb.x - S.pad_s - b.x, b.x1 - tb.x1 - S.pad_s, 3 * S.pad_s + tw / 2)        # short rules, not out to the box's ends
            rw = math.floor(rw * 2 + 1e-6) / 2                          # and never half a point past a box of no whole width (the Upgrades writer, Dec 1)
            out = Els_([rule(S, Box(tb.x - S.pad_s - rw, b.y, rw, b.h), name=f'{nm} rule 1'), e,
                        rule(S, Box(tb.x1 + S.pad_s, b.y, rw, b.h), name=f'{nm} rule 2')])
        out.over = 0; out.foot = b.y1
        return out
    ph = section_pill_h(S); ends = plate_pad(S, 'pill.dark', ph, S.pad)
    pw = min(box.w, math.ceil(width_of(S, w, 'section_pill', 'heading')) + 2 * ends)
    if rail:
        pb = Box(r05(box.cx - pw / 2), box.y - ph / 2, pw, ph)
    else:
        b = box.top(strip_h(S)); pb = b.centre(w=pw, h=min(ph, b.h))
    e = el(pb, nm, part='pill.dark', style='heading', note='STAND-IN: pill.dark for the iron pill with two rivets (kit list)', **S.type('section_pill')); w.put(e)
    out = Els_([e] if rail else [rule(S, b, name=f'{nm} rule'), e])
    out.over = ph / 2 if rail else 0; out.foot = pb.y1 if rail else b.y1
    return out


def divider(S, box, name='divider'):
    """The gold rule with a diamond, centred in the box."""
    return part(box.centre(h=S.divider_h), 'divider', name=name)


def rule(S, box, across=True, name='rule'):
    """A hair line drawn by code: across the box's middle, or down it."""
    if across: return rect(Box(box.x, box.cy - 0.5, box.w, 1), INK['rule_h'], name=name)
    return rect(Box(box.cx - 0.5, box.y, 1, box.h), INK['rule_v'], name=name)


def pips_w(S, total, large=False, row=False):
    """The width `total` pips take; large=True for pips drawn at S.pip_l, row=True for row pips (S.pip_row)."""
    if large: return S.pip_l + (total - 1) * S.pip_pitch
    if row: return S.pip_row + (total - 1) * S.pip_row_pitch
    p = S.pip
    return total * p + (total - 1) * r05(p / 4)


def pips(S, box, filled, total=None, *, kind='diamond', large=False, row=False, align='left', valign='center', size=None, name='pips'):
    """Marks that count: `filled` of `total`. The box is their room.
    kind: 'diamond' (an item's ranks in a run), 'square' (ranks bought with gold: Upgrades; KIT-RULINGS-2 K15,
    RULINGS-6 M60), 'star', 'dot' (stages). large=True draws them at S.pip_l, where the rank is the thing read
    (a detail area); row=True at S.pip_row and a pitch of S.pip_row_pitch, the rank pips on a row between its name
    and its price (G2R-13 Part 2, `upgrades UQ2`: 10, 10, 14, 20 at 14, 14, 20, 28); S.pip everywhere else."""
    if large and row: raise LayoutError('pips: large or row, not both')
    if kind not in ('diamond', 'square', 'star', 'dot'): raise LayoutError('pips kind: diamond, square, star or dot')
    total = filled if total is None else total
    if not 0 <= filled <= total: raise LayoutError(f'pips: {filled} of {total}')
    p = size or (S.pip_l if large else S.pip_row if row else S.pip)
    step = S.pip_pitch if (large and not size) else S.pip_row_pitch if (row and not size) else p + r05(p / 4)          # large pips: S.pip_l at a pitch of S.pip_pitch (G2R-13 point 31)
    b = _sized(S, box, p + (total - 1) * step, p, align, valign)
    kids = [part(Box(b.x + i * step, b.y, p, p), 'pips', state=f'{kind} {"filled" if i < filled else "empty"}', name=f'pip {i + 1}')
            for i in range(total)]
    return group(b, kids, name)


# The well of a bar's track: the band over and under it, as shares of the track's height. MEASURED by the library
# builder (Nov 30, 6:05 PM MT) on the kit's track pieces named in parts/parts.json, down the middle column: where
# the band's last line ends and the well's dark floor begins. A track not listed here: BAR_BAND_ELSE (PROPOSAL).
BAR_BAND = {'bar.health.track': (0.09, 0.11), 'bar.xp.track': (0.105, 0.115), 'bar.boss.track': (0.12, 0.13),
            'bar.escape.track': (0.30, 0.30), 'bar.groove.track': (0.095, 0.10)}
BAR_BAND_ELSE = (0.15, 0.15)
BAR_CAP_AIR = 0.02              # PROPOSAL: the fill keeps this share of the height clear of a cap's inner end


def _well_px(track):
    """The well of a bar's track as parts/parts.json gives it: `well`, px in from the left, the top, the right and
    the bottom of the track's picture to the well's own bounds, tip to tip (STATED by the compose tool builder,
    Nov 30, 7:48 PM MT), with the picture's height. None where the part has no such field (a stand-in part)."""
    _floor_on(track, None); e = _KIT.get(track) or {}
    wl, sz = e.get('well'), e.get('size')
    if isinstance(wl, (list, tuple)) and len(wl) == 4 and sz and sz[1]: return tuple(float(v) for v in wl), float(sz[1])
    return None


def bar_well(S, box, track='bar.health.track'):
    """The well of a bar's track, in pt: where its fill may lie.
    Where parts/parts.json gives the track's `well`: the well's own bounds from tip to tip, scaled by the box's
    height over the picture's height (the tool's own sum; it holds for a track shorter than its two caps too).
    The fill is then cut to the well's shape by the tool (bar()), so a full bar is full to its points.
    Where it does not (a stand-in part): a rectangle inside the caps (`caps`, scaled to the box's height) and the
    band over and under it (BAR_BAND); a full bar then leaves the two points dark."""
    wp = _well_px(track)
    if wp:
        (l, t, r, b), ph = wp; s = box.h / ph
        return Box(box.x + l * s, box.y + t * s, max(0.0, box.w - (l + r) * s), max(0.0, box.h - (t + b) * s))
    e = _KIT.get(track) or {}
    caps, sz = e.get('caps'), e.get('size')
    if caps and sz and sz[1]:
        cl, cr = (c / sz[1] + BAR_CAP_AIR for c in caps[:2])
        if (cl + cr) * box.h > box.w * 0.5:                     # a short bar: the rectangle keeps half the width
            k = box.w * 0.5 / ((cl + cr) * box.h); cl, cr = cl * k, cr * k
    else:
        cl = cr = BAR_BAND_ELSE[0]
    t, b = BAR_BAND.get(track, BAR_BAND_ELSE)
    return Box(r05(box.x + cl * box.h), r05(box.y + t * box.h), r05(box.w - (cl + cr) * box.h), r05(box.h * (1 - t - b)))


def bar(S, box, value, *, track='bar.health.track', fill='bar.fill.red', marks=(), name='bar', inset=None):
    """A bar: the track part at the box, the fill up to `value` (0 to 1), marks at shares of its length.
    RULINGS-G2 G2R-8: the fill is cut to the well's shape. Where parts/parts.json gives the track's `well`, the
    fill is laid over the track's whole box with "well": true and the tool cuts it: 0 is the well's left tip, 1 its
    right tip, the leading edge upright. A mark at m stands at that share of the well from tip to tip, so it stands
    where a fill of m ends. Where the track has no `well` (a stand-in part): the fill is a rectangle inside the
    caps and the band (bar_well()). inset=<pt>: a rectangle with one room on all four sides in its place (a track
    with square ends that is not in the kit)."""
    v = max(0.0, min(1.0, float(value)))
    if inset is None and _well_px(track):
        well = bar_well(S, box, track)
        kids = [part(box, fill, name=f'{name} fill', well=True, amount=v)]
    else:
        well = bar_well(S, box, track) if inset is None else box.inset(inset)
        kids = [part(well, fill, name=f'{name} fill', amount=v)]
    kids += [rect(Box(well.x + well.w * m - 0.5, well.y, 1, well.h), 'rgba(12,9,6,.8)', name=f'{name} mark {m:g}') for m in marks]
    return el(box, name, role='read', part=track, children=kids)


def _stat_rows(S, width, stats):
    """The plate's numbers as rows of (cell width, label, value). One row where every number fits side by side; each
    cell is as wide as its words need plus an equal share of the spare room, and a label may take a second line.
    Where the numbers do not fit one row (a larger text size, a narrow column) they take two rows or more (T1 (2))."""
    ls = [(L(lab, 'fine', lines=2), L(val, 'number', icon=ic)) for lab, val, ic in stats]
    per = len(ls)
    while True:
        rows = [ls[i:i + per] for i in range(0, len(ls), per)]; out = []
        for row in rows:
            for needs in ([max(v.width(S), lab.width(S)) + S.pad_s for lab, v in row], [v.width(S) + S.pad_s for lab, v in row]):
                spare = (width - 2 * S.pad_s - sum(needs)) / len(row)
                if spare >= 0: break
            out.append((spare, [(max(S.pad, n + spare), lab, v) for n, (lab, v) in zip(needs, row)]))
        if all(sp >= 0 for sp, _ in out) or per == 1: return [r for _, r in out]
        per = math.ceil(per / 2)


def _stat_row_h(S, row):
    return max(lab.h(S, cw - S.pad_s) + v.h(S, cw - S.pad_s) for cw, lab, v in row)


def stat_plate_h(S, stats, width):
    """The height a stat plate needs: S.stat_h, or more when a label takes two lines or the numbers take two rows
    (a larger text size)."""
    rows = _stat_rows(S, width, stats)
    return r05(max(S.stat_h, sum(_stat_row_h(S, r) for r in rows) + S.pad_s * (len(rows) + (1 if len(rows) > 1 else 0))))


def stat_plate(S, box, stats, *, name='stat plate'):
    """A plate of numbers: stats is a list of (label words, value words, icon or None), side by side with a rule
    between. Each number gets the width its words need. Cut its box with stat_plate_h()."""
    inner = box.inset(S.pad_s, 0); kids = []; rows = _stat_rows(S, box.w, stats)
    if stat_plate_h(S, stats, box.w) > box.h + 0.5:
        raise LayoutError(f'{name} needs {stat_plate_h(S, stats, box.w):g} pt and its box is {box.h:g} pt high: cut its box with w.stat_plate_h()')
    hs = [_stat_row_h(S, r) for r in rows]; edge = S.pad_s / 2 if len(rows) > 1 else 0     # clear of the frame's band
    spare = (box.h - 2 * edge - sum(hs)) / len(rows); y = box.y + edge
    for row, h in zip(rows, hs):
        band = Box(inner.x, y, inner.w, h + spare); y += h + spare
        for i, (c, (cw, lab, v)) in enumerate(zip(band.across([cw for cw, _, _ in row], 0), row)):
            tb = c.inset(S.pad_s / 2, 0)
            kids += _stack(S, tb, [(lab.h(S, tb.w), lambda b, lab=lab: lab.make(S, b, align='center', name=f'stat {lab.w.text} label')),
                                   (v.h(S, tb.w), lambda b, v=v, lab=lab: v.make(S, b, align='center', name=f'stat {lab.w.text} value'))])
            if i: kids.append(rule(S, Box(c.x - 0.5, band.y + band.h * 0.2, 1, band.h * 0.6), across=False, name=f'stat rule {lab.w.text}'))
    return el(box, name, role='read', part='plate.stat', children=kids)


# ------------------------------------------------------------------ results: gold rows, damage rows, things won, the chest's gold
class R:
    """One row of results (RULINGS-6 R38 to R40, R44): R(label, amount=None, kind='line', tone=None).
    kind 'line': a gold line, the fact row of P2-4: the coin, then the label in `body` Bold at the left, the amount
                  in `value` Bold at the right, at a pitch of 1.1 (G2R-13 Part 2, `victory Q5`).
          'total': a rule above; the label in `head` (gold), the amount in `number_l` (gold) behind the coin.
          'head': a heading over rows (`Collected`, `Damage by weapon`), `fine`, dim.
          'note': a line in `small`, dim (`Already in your purse`).
          'detail': a line in `small` that wraps and has no amount (R39: an achievement's count).
    amount: words (F(num(60), 'gold')), or a whole number, which is written as the game writes one.
    tone: for the label ('dim', 'gold', 'good', 'danger'). The amount is gold on a gold line and the plain number
    on every other: styles.json holds a number in two styles only, plain and gold, so a 'dim' line has a dim
    label, a grey coin (the tool's `"icon_filter": "dim"`, P2C-47 (d), P2C-55 (b)) and a plain amount."""
    KINDS = ('line', 'total', 'head', 'note', 'detail')

    def __init__(self, label, amount=None, kind='line', tone=None):
        if kind not in self.KINDS: raise LayoutError(f'result row kind must be one of {self.KINDS}, not {kind!r}')
        if kind in ('head', 'detail') and amount is not None: raise LayoutError(f'a {kind} row has no amount')
        self.label = words(label); self.kind, self.tone = kind, tone
        self.amount = None if amount is None else Words('free', num(amount), what=f'{self.label.text} amount') if isinstance(amount, int) else words(amount)

    def parts(self):
        k, t = self.kind, self.tone
        # G2R-13 Part 2, P2-4 and `victory Q5`: a gold line is a fact row (label `body` Bold, amount `value` Bold, the coin on
        # every line, pitch 1.1); the total in `head` with its figure in `number_l`; the note in `small`
        P = shapes.LIST_PITCH
        if k == 'total': return L(self.label, 'head', tone='gold', lines=2), L(self.amount, 'number_l', tone='gold', icon='coin') if self.amount else None
        if k == 'head': return L(self.label, 'fine', tone=t or 'dim', lines=2), None
        if k == 'note': return L(self.label, 'small', tone=t or 'dim', lines=2), L(self.amount, 'small', tone=t or 'dim') if self.amount else None
        if k == 'detail': return L(self.label, 'small', tone=t, lines=3), None
        # a dim gold line (`Gold lost`): its coin is the grey stack (P2C-47 (d), P2C-55 (b): the tool's "icon_filter")
        return (L(self.label, 'body', tone=t, lines=2, pitch=P, icon='coin' if self.amount else None, icon_filter='dim' if (t == 'dim' and self.amount) else None),
                L(self.amount, 'value', tone='gold' if t == 'gold' else None, pitch=P) if self.amount else None)


def _rr_plan(S, width, rows):
    rs = [(r, *r.parts()) for r in rows if r is not None]
    aw = max([a.width(S) for _, _, a in rs if a] + [0]); gap = r05(S.pad_s / 2); out = []; y = 0
    # where one label's longest word does not stand beside the amounts, every row sets its amount on a line of its
    # own under its label, at the right (one form for the rows, as the damage rows do)
    stack = any(a and (width - aw - S.pad < S.pt(60) or not lab.word_fits(S, width - aw - S.pad)) for _, lab, a in rs)
    for i, (r, lab, a) in enumerate(rs):
        lw = width if stack else width - (aw + S.pad if a else 0)
        if not lab.word_fits(S, lw): raise LayoutError(f'result rows: {width:g} pt is too narrow for "{lab.w.text}"')
        top = (S.pad_s if r.kind == 'total' else S.pad_s if (r.kind == 'head' and i) else 0)
        lh = lab.h(S, lw); ah = a.h(S, aw) if a else 0
        h = lh + ah if stack else max(lh, ah)
        out.append((r, lab, a, lw, y + top, h, top, lh if stack else None)); y += top + h + gap
    return aw, out, (y - gap if out else 0)


def result_rows_h(S, width, rows):
    """The height these result rows take at this width, shape and Text size."""
    return r05(_rr_plan(S, width, rows)[2] + 0.249)


def result_rows(S, box, rows, *, name='result rows'):
    """The rows of Victory and Defeat, one style for every screen that settles gold: a list of w.R(...). Labels at
    the left, amounts in one column at the right. Cut the box with result_rows_h(); it may be laid in a w.Scroll
    (pass lst.content, or a box inside it)."""
    aw, plan, total = _rr_plan(S, box.w, rows)
    if total > box.h + 0.5: raise LayoutError(f'{name} need {total:g} pt and the box is {box.h:g} pt high: cut it with w.result_rows_h()')
    kids = []
    for r, lab, a, lw, y, h, top, lh in plan:
        rb = Box(box.x, box.y + y, box.w, h); n = lab.w.text
        if r.kind == 'total': kids.append(rule(S, Box(box.x, rb.y - top, box.w, top), name=f'rule above {n}'))
        kids.append(lab.make(S, Box(rb.x, rb.y, lw, h if lh is None else lh), name=f'{r.kind} {n}'))
        ab = Box(rb.x1 - aw, rb.y, aw, h) if lh is None else Box(rb.x1 - aw, rb.y + lh, aw, h - lh)
        if a: kids.append(a.make(S, _right(S, a, ab), align='right', name=f'{r.kind} {n} amount'))
    return group(Box(box.x, box.y, box.w, max(total, 1)), kids, name, role='read')


def _right(S, ln, box):
    """The box of a line set at the right of its room: as wide as its widest fill (and its icon), no wider than
    the room. The line is made with align='right' in it, so the words drawn end at the room's right edge."""
    wd = min(box.w, ln.width(S))
    return Box(box.x1 - wd, box.y, wd, box.h)


def _dmg_plan(S, width, rows):
    """Each row: (art, name, damage, dps, y, h, under). under: the damage stands under the name, not at its right
    (the name's longest word does not stand beside the numbers at this Text size: G2R-5's cure, the same for
    every row of the list)."""
    out = []; side = S.slot_s
    rs = [(art, L(nm, 'name', lines=2), L(dmg, 'count'), L(dps, 'fine', tone='dim') if dps is not None else None) for art, nm, dmg, dps in rows]
    rw = max([max(d.width(S), p.width(S) if p else 0) for _, _, d, p in rs] + [0])
    nw = width - side - S.pad_s - rw - S.pad_s
    under = any(nw < S.pt(60) or not nm.word_fits(S, nw) for _, nm, _, _ in rs)
    if under:
        nw = width - side - S.pad_s; rw = nw
        for _, nm, d, p in rs:
            if not nm.word_fits(S, nw): raise LayoutError(f'damage rows: {width:g} pt is too narrow for "{nm.w.text}"')
            if d.width(S) + (p.width(S) + S.pad_s if p else 0) > nw + TOL: raise LayoutError(f'damage rows: {width:g} pt is too narrow for the numbers of "{nm.w.text}"')
    y = 0; gap = r05(S.pad_s / 2)
    for art, nm, d, p in rs:
        if under: h = max(side, nm.h(S, nw) + max(d.h(S, rw), p.h(S, rw) if p else 0))
        else: h = max(side, nm.h(S, nw), d.h(S, rw) + (p.h(S, rw) if p else 0))
        out.append((art, nm, d, p, y, h)); y += h + gap
    return rw, nw, out, (y - gap if out else 0), under


def damage_rows_h(S, width, rows):
    """The height the damage rows take at this width."""
    return r05(_dmg_plan(S, width, rows)[3] + 0.249)


def damage_rows(S, box, rows, *, top=0, name='damage rows'):
    """Damage by weapon on Victory and Defeat: rows of (art path or None, name, damage words, DPS words or None),
    in the order given. Each row: the weapon in a small slot (S.slot_s), its name in `name` on up to two lines,
    its damage at the right in `count` with the DPS under it in `fine`. Where a name's longest word does not stand
    beside the numbers (a narrow column at a larger Text size) every row sets its numbers on one line under its
    name. top: the index of the row that dealt the most; its damage is gold (None: no row is marked). Cut the box
    with damage_rows_h()."""
    rw, nw, plan, total, under = _dmg_plan(S, box.w, rows)
    if total > box.h + 0.5: raise LayoutError(f'{name} need {total:g} pt and the box is {box.h:g} pt high: cut it with w.damage_rows_h()')
    kids = []; side = S.slot_s
    for i, (art, nm, d, p, y, h) in enumerate(plan):
        rb = Box(box.x, box.y + y, box.w, h); n = nm.w.text
        if i == top: d.tone = 'gold'
        ks = [slot(S, Box(rb.x, rb.cy - side / 2, side, side), art, name=f'damage slot {n}')]
        if under:
            nh = nm.h(S, nw); lh = max(d.h(S, rw), p.h(S, rw) if p else 0)
            blk = Box(rb.x + side + S.pad_s, rb.y, nw, h).centre(h=nh + lh)
            ks.append(nm.make(S, blk.top(nh), name=f'damage name {n}'))
            ln = blk.bottom(lh); dw = d.width(S)
            ks.append(d.make(S, Box(ln.x, ln.y1 - d.h(S, rw), dw, d.h(S, rw)), name=f'damage {n}'))
            if p: ks.append(p.make(S, _right(S, p, Box(ln.x + dw + S.pad_s, ln.y1 - p.h(S, rw), ln.w - dw - S.pad_s, p.h(S, rw))), align='right', name=f'damage per second {n}'))
        else:
            ks.append(nm.make(S, Box(rb.x + side + S.pad_s, rb.y, nw, h), name=f'damage name {n}'))
            rc = Box(rb.x1 - rw, rb.y, rw, h)
            ks += _stack(S, rc, [(d.h(S, rw), lambda b, d=d, n=n: d.make(S, _right(S, d, b), align='right', name=f'damage {n}')),
                                 (p.h(S, rw), lambda b, p=p, n=n: p.make(S, _right(S, p, b), align='right', name=f'damage per second {n}')) if p else None])
        kids.append(group(rb, ks, f'damage row {n}'))
    return group(Box(box.x, box.y, box.w, max(total, 1)), kids, name, role='read')


def _won_plan(S, width, items):
    inner = width - 2 * row_side(S); out = []
    for it in items:
        line, price = (it, None) if not isinstance(it, (list, tuple)) else (it[0], it[1] if len(it) > 1 else None)
        out.append(L(line, 'name', lines=3))             # at its longest fill a line may take three on a narrow shape
        if price is not None: out.append(L(price, 'small', lines=2))
    for ln in out:
        if not ln.word_fits(S, inner): raise LayoutError(f'things-won strip: {width:g} pt is too narrow for "{ln.w.text}"')
    return inner, out, sum(ln.h(S, inner) for ln in out) + 2 * row_in(S)


def won_strip_h(S, width, items):
    """The height the things-won strip takes at this width (0 when nothing was won)."""
    return r05(_won_plan(S, width, items)[2] + 0.249) if items else 0


def won_strip(S, box, items, *, align='center', name='things won'):
    """The things won on Victory and Defeat (RULINGS-6 R38): one gold-lined plate directly under the title, never
    in the rows that scroll. items: a list of words, or of (words, price line or None): `Mount won: {mount}`,
    `{land} is open.`, `Weapon revealed: {weapon}` with its price line, `Look won: {look}`. Each is one line in
    `name` (gold); a price line is in `small` under its line. No cap on their number. Nothing won: do not call it
    (won_strip_h() is 0). Cut the box with won_strip_h()."""
    if not items: raise LayoutError('things-won strip: nothing won, so no strip is drawn; leave the call out')
    inner, ls, total = _won_plan(S, box.w, items)
    if total > box.h + 0.5: raise LayoutError(f'{name} needs {total:g} pt and the box is {box.h:g} pt high: cut it with w.won_strip_h()')
    b = box.top(max(total, 0)) if box.h > total + 0.5 else box
    kids = _stack(S, b.inset(row_side(S), row_in(S)), [(ln.h(S, inner), lambda bb, ln=ln, i=i: ln.make(S, bb, align=align, name=f'won {i + 1} {ln.w.text}'))
                                                 for i, ln in enumerate(ls)])
    return el(b, name, role='read', part='plate.row', children=kids)


GOLD_KEY = 'run.chest.gold'           # `+{amount}`: gold won
PRICE_KEY = 'menu.store.price'        # `{price}`: gold asked (the Buy prompt's pill: a price never reads as gold won)


def _gold_lines(S, amount, war, key=GOLD_KEY):
    if isinstance(amount, Words): g = L(amount, 'number_l', tone='gold')        # a total that is not a number (Defeat's dash): drawn as it is
    else: g = L(K(key, **{'price' if key == PRICE_KEY else 'amount': num(amount)}), 'number_l', tone='gold')
    wl = None if war is None else L(K('run.chest.war_gold', amount=num(war)), 'small')
    return g, wl


def _gold_coin_h(S): return r05(S.gold_block_h * 0.5)


WAR_PILL = {'face': 'rgba(12,9,6,.86)', 'rim': 'rgba(181,138,46,.45)'}      # PROPOSAL: the war chest line's dark pill, drawn by code (K)


def gold_block_h(S, war=False):
    """The height of the gold block: S.gold_block_h (48, 45, 69, 88: 0.86 of the `main` beside it); war=True with
    the war chest's line on its dark pill just over the block, in `small` Bold (P2C-10: the pair is 69, 66, 95,
    125 high)."""
    return S.gold_block_h + ((r05(S.pad_s / 2) + S.line_h('small')) if war else 0)


def gold_block_w(S, amount, war=None, key=GOLD_KEY):
    """The width of the gold block: as wide as the longest value of its keys needs (the text file's placeholder
    table), so the plate has one width whatever was paid and an amount can never outgrow it."""
    g, wl = _gold_lines(S, amount, war, key)
    far = lambda key, ln: L(Words('free', strings.longest(key), what='the longest value of ' + key), ln.role, tone=ln.tone, icon=ln.icon).width(S)
    plate = max(g.width(S), far(key, g)) + icon_w('icon.coin', _gold_coin_h(S)) + 2 * S.pad_s + 1 + 2 * S.pad
    return r05(max(plate, (max(wl.width(S), far('run.chest.war_gold', wl)) + 2 * S.pad) if wl else 0) + 0.249)


def price_pill_w(S, price):
    """The width of the price pill: as wide as the longest price needs, one width whatever is asked."""
    return gold_block_w(S, price, None, PRICE_KEY)


def price_pill(S, box, price, *, align='center', valign='center', name='price'):
    """The price on its pill (the Buy prompt, `store 8`): the gold block's plate, S.gold_block_h high, with the
    coin, the upright line and the figure `{price}` in `number_l`, gold: no plus sign, so a price never reads as
    gold won. Cut the room with gold_block_h(S) and price_pill_w(S, price). .plate is the pill."""
    return gold_block(S, box, price, None, align=align, valign=valign, name=name, key=PRICE_KEY)


def gold_block(S, box, amount, war=None, *, align='center', valign='center', name='chest gold', key=GOLD_KEY):
    """The gold block (G2R-13 Part 2, P2-55, `chest 9`): one block for the chest, Victory and Defeat. A dark pill
    S.gold_block_h high: the coin, an upright gold line, the figure `+{amount}` in `number_l`, gold, nothing
    else (P2C-10). war: the war chest's amount, `War chest: +{amount}` on one line in `small` Bold on a dark pill
    centred just over the block (R23's `fine` is amended). It is read, not pressed. .war is that pill.
    The box is its room: the block is set in it by align and valign. Cut the room with gold_block_h() and
    gold_block_w(). amount 0 is drawn as +0; amount may be words (F('—', ...): a total with nothing to count),
    drawn as they are. .plate is the pill.
    K: the kit has no coin stack and no pill with a gold and iron rim; `icon.coin` and `pill.dark` stand in."""
    if key not in (GOLD_KEY, PRICE_KEY): raise LayoutError(f'gold_block key: {GOLD_KEY!r} or {PRICE_KEY!r} (w.price_pill)')
    g, wl = _gold_lines(S, amount, war, key)
    bw = gold_block_w(S, amount, war, key); bh = gold_block_h(S, war is not None)
    if bh > box.h + TOL: raise LayoutError(f'{name} needs {bh:g} pt and its room is {box.h:g} pt high: cut it with w.gold_block_h()')
    b = _sized(S, box, bw, bh, align, valign); ph = S.gold_block_h; ch = _gold_coin_h(S); cw = icon_w('icon.coin', ch)
    pb = b.bottom(ph); inner = pb.inset(S.pad, 0)
    cb = inner.left(cw).centre(h=ch); lx = cb.x1 + S.pad_s
    kids = [el(cb, f'{name} coin', icon='icon.coin', icon_h=ch),
            rule(S, Box(lx, pb.y + r05(ph / 4), 1, ph - 2 * r05(ph / 4)), across=False, name=f'{name} line'),
            g.make(S, Box(lx + 1 + S.pad_s, pb.y, inner.x1 - lx - 1 - S.pad_s, ph), align='center', name=f'{name} amount')]
    plate = el(pb, f'{name} plate', role='read', part='pill.dark', children=kids,
               note='STAND-IN: pill.dark and icon.coin stand in for the gold block\'s pill (gold and iron rim) and its coin stack (P2-55, `chest 9`)')
    out = [plate]; wp = None
    if wl:
        wh = S.line_h('small'); ww_ = min(b.w, r05(max(wl.width(S), L(Words('free', strings.longest('run.chest.war_gold'), what='the longest value of run.chest.war_gold'), wl.role, tone=wl.tone).width(S)) + 2 * S.pad + 0.249))
        wb = Box(r05(b.cx - ww_ / 2), b.y, ww_, wh)
        wp = el(wb, f'{name} war chest pill', role='read', fill=WAR_PILL['face'], stroke=WAR_PILL['rim'], stroke_w=1, radius=r05(wh / 2),
                children=[wl.make(S, wb.inset(S.pad, 0), align='center', name=f'{name} war chest')],
                note='STAND-IN: a dark pill drawn by code for the war chest line over the gold block (P2C-10; K)')
        out.insert(0, wp)
    e = group(b, out, name); e.plate = plate; e.war = wp
    return e


# ------------------------------------------------------------------ slots, cards, rows
EMPTY_SLOT = 0.35       # PROPOSAL: the opacity of an empty slot (KIT-GAP-RULINGS G14: "the slot part at low opacity"; no number is ruled)
RANKS = 5               # SPINE.md line 141: five ranks for weapons and for relics


def slot_ranks(S, box, rank, *, name='rank'):
    """The rank marks of a thing carried, in its slot (P2C-57: one drawing everywhere: the HUD, the Level up's
    strip, the Pause, the Resume card, a summary): five places along the slot's foot, the held ranks filled gold
    diamonds, the rest empty, each a quarter of the slot wide, set closer where five do not stand side by side in
    the slot (as dk/hud.py drew them: the same arithmetic). No star. box: the
    slot's (or the tile's) square. A list of elements; w.slot(rank=) lays them in the slot itself."""
    if isinstance(rank, bool) or not isinstance(rank, int) or not 0 <= rank <= RANKS: raise LayoutError(f'slot_ranks: a rank of 0 to {RANKS}, not {rank!r}')
    p = r05(box.w / 4)
    step = min(p * 1.25, (box.w - p - 2) / 4); x0 = box.cx - (4 * step + p) / 2; y = box.y1 - p - 1
    return [part(Box(r05(x0 + i * step), r05(y), p, p), 'pips', state=f'diamond {"filled" if i < rank else "empty"}',
                 name=f'{name} pip {i + 1}') for i in range(RANKS)]


def slot(S, box, art=None, *, rank=None, state=None, empty=False, name='slot', hud=False):
    """An item slot, empty or holding painted art (a path from art/art_index.json). empty=True: a slot nothing is
    carried in, at low opacity (KIT-GAP-RULINGS G14). rank=: the ranks held by the thing carried (0 to 5): the
    five rank marks along the slot's foot (P2C-57, w.slot_ranks). hud=True: the HUD's slot, kit_piece('slot.hud')
    (P2C-67 (f): the panels' `slot` stands in until `slot.hud` lands)."""
    if rank is not None and (empty or not art): raise LayoutError('slot rank=: the rank of a thing carried (give its art); an empty slot has none')
    kids = [picture(box.inset(r05(box.w * 0.08)), art, name=f'{name} art', fit='contain')] if art else None
    if rank is not None: kids += slot_ranks(S, box, rank, name=f'{name} rank')
    return _lit(el(box, name, part=kit_piece('slot.hud') if hud else 'slot', state=_states(state), children=kids, opacity=EMPTY_SLOT if empty else None))


def strip_fit(S, width, cols=6, split=None):
    """The slot and the gap of a build strip in the painted form (G2R-13 point 32), `cols` across a room `width`
    wide: .slot (S.slot_l where it holds, else smaller by half points down to S.slot_min), .gap (S.gap; given up to
    half and then a quarter of S.pad_s before the slot is made smaller), .w the strip's width, .ok False where
    even the least slot does not hold (fewer across then). split: a rule after that many slots (twelve in a row:
    split=6, weapons | relics); it takes S.pad_s more."""
    extra = (S.pad_s + 1) if split else 0; best = None
    for gap in (S.gap, S.pad_s / 2, S.pad_s / 4):
        sl = min(S.slot_l, math.floor((width - extra - gap * (cols - 1)) / cols * 2) / 2)
        best = SimpleNamespace(slot=sl, gap=gap, w=cols * sl + gap * (cols - 1) + extra, ok=sl >= S.slot_min - TOL, cols=cols, split=split)
        if sl >= S.slot_l - TOL: break
    return best


def _strip_plan(S, width, items, cols, names, of, large=False, fit=None):
    from . import art as _art
    if large and fit is None: fit = strip_fit(S, width, cols)
    large = fit is not None
    if large and not fit.ok: raise LayoutError(f'a build strip of {cols} across needs {cols * S.slot_min + (S.pad_s / 4) * (cols - 1):g} pt at its least slot and its room is {width:g} pt wide: fewer across')
    ss = fit.slot if large else S.slot_s
    its = []
    for it in items:
        if it is None: its.append(None); continue
        it = (it,) if isinstance(it, str) else tuple(it)
        its.append((it[0], it[1] if len(it) > 1 else None))
    ranked = any(it and it[1] is not None for it in its)
    least = ss                              # P2C-57: the rank marks stand inside the slot; they ask no width of their own
    gap = fit.gap if large else S.gap
    cw = ss if large else (width - gap * (cols - 1)) / cols
    if cw < least - TOL:
        raise LayoutError(f'a build strip of {cols} across needs {build_strip_w(S, cols, of if ranked else None):g} pt and its room is {width:g} pt wide: fewer across')
    ls = [L(N(it[0]), 'fine', lines=2) if (names and it) else None for it in its]
    for ln in ls:
        if ln and not ln.word_fits(S, cw): raise LayoutError(f'the name "{ln.w.text}" has a word wider than its {cw:g} pt cell: fewer across, or names=False')
    nh = max([ln.h(S, cw) for ln in ls if ln] + [0])
    ch = ss + ((S.pad_s / 2 + nh) if names else 0)
    rows = -(-len(its) // cols)
    return its, ls, cw, r05(ch + 0.249), rows, ranked, _art, gap, fit


def build_strip_w(S, cols=6, of=RANKS, large=False):
    """The least width a build strip of that many across needs. of: not read since P2C-57 (the rank marks stand
    inside the slot). large=True: the painted form at its full slot (strip_fit() says what a narrower room gets)."""
    if large: return cols * S.slot_l + S.gap * (cols - 1)
    return cols * S.slot_s + S.gap * (cols - 1)


def build_strip_h(S, width, items, cols=6, names=False, of=RANKS, large=False, fit=None, ready=()):
    """The height a build strip takes in that width. Give it what build_strip() is given. With ready slots on iPad
    and computer the word READY stands over the first row: the strip is that much higher (.over of the strip)."""
    _, _, _, ch, rows, _, _, gap, fit = _strip_plan(S, width, items, cols, names, of, large, fit)
    return rows * ch + (rows - 1) * gap + (_ready_over(S) if (fit is not None and ready) else 0)


def _ready_over(S):
    """What the word READY takes over a ready slot on iPad and computer (LR142); a phone shows a star, no word."""
    return 0 if S.is_phone else r05(math.ceil(S.drawn('hud_tag') * 1.25) * 0.6 + 0.249)


def build_strip(S, box, items, cols=6, *, names=False, of=RANKS, ready=(), large=False, fit=None, name='build strip'):
    """The things carried, as a strip of small slots (the Resume card of Title, the level-up hand, a summary).
    items: a catalogue id, or (id, rank), or None for a slot nothing is carried in (drawn at low opacity, G14).
    ready: the indexes of the slots that carry the ready frame (a weapon that can evolve).
    With a rank, the slot carries the five rank marks along its foot (P2C-57: one drawing, w.slot(rank=), the
    HUD's; the empty places are drawn; no star; they take no height of their own). of=None: no rank marks.
    The plain form: one slot S.slot_s square for each item, `cols` across, as many rows as that takes, the cells
    sharing the box's width; names=True: the thing's name under it in `fine`, on up to two lines (RULINGS-6 M2).
    The painted form (G2R-13 point 32): large=True, or fit=w.strip_fit(S, width, cols, split=) for a row the room
    cannot hold at the full slot (twelve in one row: cols=12, split=6). The slots are S.slot_l square, or as
    strip_fit() found; the strip is as wide as its slots and stands centred in the box; a ready slot carries the ready frame
    and, as on the HUD (LR142), a star on a phone and the word READY over it on iPad and computer.
    It has no panel of its own (on the Level up it stands on the Level up panel); strip_panel() gives it one.
    Two kinds side by side (weapons | relics) are two strips with a w.rule between them, or one with split=.
    Cut the box with build_strip_h(); build_strip_w() is the least width. .cells are the cells' boxes, .slots the
    slots', .fit what strip_fit() found (the painted form)."""
    its, ls, cw, ch, rows, ranked, _art, gap, fit = _strip_plan(S, box.w, items, cols, names, of, large, fit)
    large = fit is not None
    ss = fit.slot if large else S.slot_s
    top = _ready_over(S) if (large and ready) else 0
    h = rows * ch + (rows - 1) * gap + top
    if h > box.h + TOL: raise LayoutError(f'{name} needs {h:g} pt and its box is {box.h:g} pt high: cut it with w.build_strip_h()')
    x0 = r05(box.cx - fit.w / 2) if large else box.x
    kids = []; cells = []; slots = []
    if large and fit.split and len(its) > fit.split:
        rx = r05(x0 + fit.split * (ss + gap) - gap + (gap + S.pad_s + 1) / 2 - 0.5)
        kids.append(rule(S, Box(rx, box.y + top, 1, h - top), across=False, name=f'{name} rule'))
    for i, it in enumerate(its):
        col = i % cols
        x = x0 + col * (cw + gap) + (S.pad_s + 1 if (large and fit.split and col >= fit.split) else 0)
        c = Box(x, box.y + top + (i // cols) * (ch + gap), cw, ch); cells.append(c)
        sb = Box(c.cx - ss / 2, c.y, ss, ss); slots.append(sb)
        if it is None:
            kids.append(slot(S, sb, empty=True, name=f'{name} slot {i + 1}, empty')); continue
        pid, rank = it; nm = N(pid).text
        kids.append(slot(S, sb, _art.path(pid), rank=rank if of is not None else None, state='ready' if i in ready else 'filled', name=f'{name} slot {i + 1}, {nm}'))
        if i in ready:
            kids.append(part(sb.inset(-1) if large else sb, 'frame.ready', name=f'{name} slot {i + 1} ready frame'))
            if large and S.is_phone:
                st = S.pip + 1; kids.append(part(Box(sb.x1 - st + 2, sb.y - 2, st, st), 'pips', state='star filled', name=f'{name} slot {i + 1} ready star'))
            elif large:
                wd = K('run.hud.ready'); tw = math.ceil(width_of(S, wd, 'hud_tag')) + S.pad_s; th = math.ceil(S.drawn('hud_tag') * 1.25)
                tb = Box(r05(sb.cx - tw / 2), r05(sb.y - th * 0.6), tw, th)
                kids.append(part(tb, 'pill.dark', name=f'{name} slot {i + 1} ready plate'))
                kids.append(text(S, tb, wd, 'hud_tag', name=f'{name} slot {i + 1} ready word'))
        y = sb.y1 + S.pad_s / 2
        if ls[i]: kids.append(ls[i].make(S, Box(c.x, y, c.w, ls[i].h(S, cw)), align='center', name=f'{name} {nm} name'))
    g = group(Box(box.x, box.y, box.w, h), kids, name, role='read'); g.cells = cells; g.slots = slots; g.fit = fit; g.over = top
    return g


def strip_panel_h(S, width, items, cols=6, **kw):
    """The height strip_panel() takes in that width."""
    return build_strip_h(S, width - 2 * S.panel_in, items, cols, large=True, **kw) + 2 * S.panel_in


def strip_panel(S, box, items, cols=6, *, ready=(), name='build strip', **kw):
    """The build in the painted form in an iron panel of its own (a screen where it stands on no other panel).
    It takes the box's top; ask strip_panel_h(). .inner is the strip's box."""
    h = strip_panel_h(S, box.w, items, cols, ready=ready, **kw); b = box.top(h)
    if h > box.h + TOL: raise LayoutError(f'{name} panel needs {h:g} pt and its box is {box.h:g} pt high: ask w.strip_panel_h()')
    inner = b.inset(S.panel_in)
    e = el(b, f'{name} panel', part='panel.frame', children=[build_strip(S, Box(0, 0, inner.w, inner.h), items, cols, ready=ready, large=True, name=name, **kw)])
    e['children'][0]['box'] = [S.panel_in, S.panel_in, inner.w, inner.h]
    e.inner = inner
    return e


CARD_SIDE = 0.45        # WORKING (G2R-13): the share of a row card's words' room its value column takes (painted Level up: 0.45, +-0.03)


_FRAMES = {'dark': ('card.frame.dark', 'dark'), 'default': ('card.frame.default', 'parchment'),
           'gold': ('card.frame.gold', 'dark'), 'evolved': ('card.frame.evolved', 'parchment')}


_KIT = {}


def _floor_on(pid, default):
    """'dark' or 'parchment': the floor the kit lays behind a frame (parts/parts.json `floor`), so the words on a
    card are set for the floor it really has (card.frame.evolved: floor.iron, dark)."""
    if not _KIT:
        import os, json
        try: _KIT.update(json.load(open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'parts', 'parts.json'), encoding='utf-8')))
        except (OSError, ValueError): _KIT['?'] = {}
    fl = (_KIT.get(pid) or {}).get('floor')
    return 'parchment' if fl == 'floor.parchment' else 'dark' if isinstance(fl, str) else default


_BANDS = {}


def band_pt(pid):
    """How far a frame's band reaches in from its edge, in pt: read on the kit's piece itself the first time it is
    asked (from the middle of each edge inward to where the piece is clear, the widest of the four; on the scale
    its `slice` in px and its `slice_pt` give). What a frame holds must start inside it. A piece that cannot be
    read: its `slice_pt` (the corner block, never less than the band); a part that is no frame: 0."""
    if pid in _BANDS: return _BANDS[pid]
    _floor_on(pid, None); e = _KIT.get(pid) or {}
    out = float(e.get('slice_pt') or 0) if e.get('kind') == 'frame' else 0.0
    sl = e.get('slice')
    if e.get('kind') == 'frame' and e.get('file') and isinstance(sl, dict) and e.get('slice_pt'):
        try:
            from PIL import Image
            a = Image.open(e['file']).convert('RGBA').getchannel('A'); wd, ht = a.size; px = a.load()
            def reach(line):
                seen = False
                for i in range(len(line) // 2):
                    if line[i] >= 40: seen = True
                    elif seen and all(v < 40 for v in line[i:i + 6]): return i
                return None
            row = [px[x, ht // 2] for x in range(wd)]; col = [px[wd // 2, y] for y in range(ht)]
            got = [reach(row), reach(row[::-1]), reach(col), reach(col[::-1])]
            if all(g is not None for g in got):
                k = sum(sl[q] for q in ('left', 'top', 'right', 'bottom')) / 4 / e['slice_pt']        # px of the piece per pt as drawn
                out = min(out, max(got) / k) if out else max(got) / k
        except Exception:
            pass
    _BANDS[pid] = out
    return out


CARD_PAIR = ('dark', 'gold')        # a dark card can turn gold (finished, chosen): the two keep one room


def _frame_ids(frame, among=None):
    """The kit part ids of the frames a card, or the cards of its set, can wear."""
    fr = [frame] if isinstance(frame, str) else list(frame)
    if among is None: among = CARD_PAIR if any(f in CARD_PAIR for f in fr) else ()
    fr += [among] if isinstance(among, str) else list(among)
    return [_FRAMES[f][0] if f in _FRAMES else f for f in fr]


def card_in(S, frame='dark', among=None):
    """From a card's edge to what it holds: the band of its frame and its air (frame_in), and never less than the
    inset the shape had before the real pieces (S.card_floor; RULINGS-G2 G2R-6 and G2R-9 (1)).
    One room in all its states and for all the cards of one set (G2R-9 (2)): the room is that of the broadest
    frame among `frame` and `among`, so no word moves or wraps again when a card changes its frame.
    frame: a name card() takes ('dark', 'gold', 'default', 'evolved'), a kit part id (a cosmetic frame), or a list
    of them (the frames of a hand, a grid, a list). among: the other frames this card can wear in another state,
    or that the cards beside it wear. Left out, dark and gold are one pair: a dark card keeps the gold card's room
    (12 pt; default 14, evolved 24.5; computer 14, 14, 14.5, 25). A dark card that is never gold and stands in no
    set with a gold one: among='dark' (11 pt). S.card_in is card_in(S)."""
    return max(max(S.card_floor, frame_in(S, pid)) for pid in _frame_ids(frame, among))


def frame_in(S, pid, least=None):
    """From the edge of a framed piece to what it holds: the piece's band (band_pt) and FRAME_AIR of S.pad_s (2 pt
    on the phones), to the half point, and never less than `least` (left out: S.pad_s, 8 pt or more). RULINGS-G2
    G2R-6: the one rule for every framed piece (cards, the row plate, the ribbon, the tooltip, the text field, the
    parchment), so nothing starts on a frame's inner line."""
    return max(S.pad_s if least is None else least, r05(band_pt(pid) + FRAME_AIR * S.pad_s + 0.23))    # up to the half point


def row_in(S):
    """From the edge of a row plate (plate.row) to what it holds, over and under: 10.5 pt (computer 11.5) on the
    kit's piece. Every part of the library on plate.row keeps it; a module that lays its own plate.row asks it too.
    At the plate's two sides ask row_side(S)."""
    return frame_in(S, 'plate.row') if _ROW_BAND else S.pad_s


def row_side(S):
    """From the left and the right edge of a row plate (plate.row) to what it holds: S.pad, or row_in(S) where
    that is more (RULINGS-G2 G2R-12 (a): one side inset for every row of the kit): 12, 10.5, 14 and 20 pt. Every
    part of the library on plate.row keeps it (the setting rows, row_plate, the things-won strip, the chest's gold
    block, the banner); a module that lays its own plate.row asks it too."""
    return max(S.pad, row_in(S))


_ROW_BAND = True               # the row band of the kit's real piece is kept (Nov 30); False gives the stand-ins' rooms back


FRAME_AIR = 0.25                # PROPOSAL: a frame's content keeps this share of S.pad_s (2 pt; computer 2.75) inside the band


def _badge_w(S, w, gold=False, icon=None):
    lead = icon_w(icon_id(icon), _badge_icon_h(S)) + r05(S.pad_s / 2) if icon else 0
    return max(S.pt(44), math.ceil(width_of(S, words(w), 'badge', _badge_look(gold)[1]) + lead) + 2 * S.pad_s)


def _bt(b):
    """A badge of a list: (words, gold) or (words, gold, icon) -> (words, gold, icon)."""
    return (b[0], b[1] if len(b) > 1 else False, b[2] if len(b) > 2 else None)


def _card_badges(badges):
    """The badges of a choice card as badge() draws them: on parchment a state (True) is the dark plate with the
    word in gold, and 'face' the gold face (fourth corrections list, 24 (b))."""
    out = []
    for b in badges or ():
        bw, g, ic = _bt(b)
        if g not in (None, False, True, 'face', 'word'): raise LayoutError("a choice card's badge: (words, state) or (words, state, icon); state False (a kind), True (a state: the word in gold) or 'face' (the gold face: Evolution)")
        out.append((bw, 'word' if g in (True, 'word') else True if g == 'face' else False, ic))
    return out


def _badge_flow(S, badges, width):
    """Badges in a row from the left, onto a new row when the row is full. Returns ([(x, y)], height)."""
    x = y = 0; at = []; g = S.pad_s / 2
    for bw, gold, ic in map(_bt, badges):
        wd = _badge_w(S, bw, gold, ic)
        if x and x + wd > width + TOL: x = 0; y += badge_h(S) + g
        at.append((x, y)); x += wd + g
    return at, (y + badge_h(S) if badges else 0)


def _badges(S, box, badges, title):
    at, _ = _badge_flow(S, badges, box.w)
    return [badge(S, Box(box.x + x, box.y + y, box.w - x, badge_h(S)), bw, gold=g, icon=ic) for (x, y), (bw, g, ic) in zip(at, map(_bt, badges))]


def card(S, box, *, frame='dark', art=None, name=None, lines=(), badges=(), state=None, focus=False, tapped=True,
         wide=None, well=False, label=None, art_size=None, words_h=None, among=None,
         ride=False, material=None, rank=None, side=None, foot=None):
    """A card: frame, art, name, lines of words, badges. frame: dark (stock cards, tiles), default (the parchment
    level-up card), gold (the one card that leads a screen), evolved. wide=True is the row card (art left, words
    right); else the art is on top. name: words; lines: a list of L(...) or words; badges: a list of (words, gold):
    on a row card they stand in a row over the name, on a tall card over the top of the picture (PROPOSAL).
    A tapped card has the role `row` (S.row_min high or more: the floor of rules.json; a list's row is S.row_h). .inner is the room inside the frame.
    art_size: the picture's size (its side when wide, its height when on top), as choice_fit() gives it; left out,
    the picture takes the room the words leave.
    words_h (a tall card): the height kept for the words, the same for every card of a row or a grid
    (w.card_words_h(S, cards, width, cols)): the pictures of cards whose words differ in lines are then one size
    and stand at one height; the words stand at the foot, as they do without it.
    The painted face (G2R-13; the Level up card of Round 6): well=True sets the picture in the art well;
    ride=True lays the badges on the card's top edge, half above it (.over, in pt: leave that much over the card);
    material: words on a small plate under the name (Steel); rank=(held, of): large pips under that;
    side (a row card): lines in a column of their own at the right, a hairline between the columns, the name's
    column then centred; foot: one line across the card's foot under a hairline.
    among: the other frames this card can wear in another state, or that the cards of its set wear (a hand, a
    grid, a list): the card holds its content at the broadest one's room, so nothing moves when it changes its
    frame (card_in(); G2R-9 (2)). Left out, dark and gold are one pair. Cards of one size on one screen that hold
    their content at unlike rooms are a MISS of make.py."""
    pid, on = _FRAMES[frame]; on = _floor_on(pid, on)
    if tapped: need(S, box, 'tapped card', h=S.row_min)
    room = card_in(S, frame, among)
    inner = box.inset(room); wide = box.w >= 1.6 * box.h if wide is None else wide      # clear of the frame's band
    nm = L(name, 'name', lines=2) if name is not None and not isinstance(name, L) else name
    ls = [_line(x) for x in lines]; kids = []

    col = 'center' if (side or not wide) else 'left'

    def rows(width):
        r = []
        if wide and badges and not ride:    # a row card: the badges stand over the name, in the words' column, clear of the picture
            bh = _badge_flow(S, badges, width)[1]
            r.append((bh + S.pad_s / 2, lambda b: group(b.top(bh), _badges(S, b.top(bh), badges, title), f'{title} badges')))
        # a tall card's words are stacked at its foot: a name drawn on fewer lines than its box was laid for stands
        # at the foot of that box, on the line under it, not in the middle with a gap under it (Loadout writer)
        if nm: r.append((nm.h(S, width), lambda b: nm.make(S, b, on=on, align=col, name=f'{title} name',
                                                         valign='center' if wide else 'bottom')))
        if material is not None:
            r.append((badge_h(S) + S.pad_s / 2, lambda b: badge(S, b, material, align=col, valign='center', name=f'{title} material')))
        if rank is not None:
            r.append((S.pip_l + S.pad_s / 2, lambda b: pips(S, b, rank[0], rank[1], large=True, align=col, name=f'{title} rank')))
        for i, ln in enumerate(ls):
            r.append((ln.h(S, width), lambda b, ln=ln, i=i: ln.make(S, b, on=on, align=col, name=f'{title} line {i + 1}')))
        return r
    title = label or (nm.w.text if nm else 'card')
    if foot is not None:                    # one line across the card's foot, a hairline over it
        fl = _line(foot, 'fine'); fh = fl.h(S, inner.w)
        fb, inner_w = inner.cut_bottom(fh, S.pad_s)
        kids.append(rule(S, Box(inner.x, inner_w.y1 + S.pad_s / 2 - 0.5, inner.w, 1), name=f'{title} foot rule'))
        kids.append(fl.make(S, fb, on=on, align='center', name=f'{title} foot'))
    else: inner_w = inner
    if wide:
        tb = inner_w
        if art:
            a, tb = inner_w.cut_left(art_size or inner_w.h, S.pad_s)
            a = a.centre(h=min(a.h, a.w))
            if well: a = _own_shape('well.art', a); kids.append(part(a, 'well.art', name=f'{title} well'))
            kids.append(picture(a.inset(2 if well else 0), art, name=f'{title} art', fit='contain'))
        if side:                            # the lines read as values: a column of their own, a hairline before it
            sl = [_line(x) for x in side]; sw = r05(tb.w * CARD_SIDE)
            sb, tb = tb.cut_right(sw, S.pad_s + 1)
            kids.append(rule(S, Box(tb.x1 + S.pad_s / 2, sb.y, 1, sb.h), across=False, name=f'{title} column rule'))
            kids += _stack(S, sb, [(ln.h(S, sb.w), lambda b, ln=ln, i=i: ln.make(S, b, on=on, align='left', name=f'{title} side {i + 1}')) for i, ln in enumerate(sl)])
        kids += _stack(S, tb, rows(tb.w))
    else:
        rs = rows(inner.w); wh = sum(h for h, _ in rs)
        if words_h is not None:
            if wh > words_h + TOL: raise LayoutError(f'card "{title}": its words need {wh:g} pt and words_h keeps {words_h:g}: '
                                                     f'take words_h from w.card_words_h() over every card of the grid')
            wh = words_h
        a, tb = inner_w.cut_top(max(0, inner_w.h - wh - (S.pad_s / 2 if rs else 0)), S.pad_s / 2 if rs else 0)
        if art_size: a = a.centre(h=min(a.h, art_size))
        if art:
            if well: a = _own_shape('well.art', a); kids.append(part(a, 'well.art', name=f'{title} well'))
            kids.append(picture(a.inset(2 if well else 0), art, name=f'{title} art', fit='contain'))
        kids += _stack(S, tb, rs, valign='bottom')
    if badges and ride:                     # on the top edge, half above it: over the words' column, or centred on a tall card
        tot = sum(_badge_w(S, *_bt(b)) for b in badges) + (S.pad_s / 2) * (len(badges) - 1)
        x = (tb.x if wide else inner.cx - tot / 2); y = box.y - badge_h(S) / 2
        for bw, g, ic in map(_bt, badges):
            wd = _badge_w(S, bw, g, ic); kids.append(badge(S, Box(x, y, wd, badge_h(S)), bw, gold=g, icon=ic)); x += wd + S.pad_s / 2
        if x - S.pad_s / 2 > inner.x1 + TOL: raise LayoutError(f'card "{title}": its badges are {tot:g} pt wide and do not ride its top edge: fewer, or ride=False')
    elif badges and not wide: kids += _badges(S, inner, badges, title)       # a tall card: over the top of the picture
    e = _lit(el(box, f'card {title}', role='row' if tapped else None, part=pid, state=_states(state), focus=focus, children=kids))
    e.inner = inner; e.card_room = (room, frame); e.over = badge_h(S) / 2 if (badges and ride) else 0
    return e


def card_h(S, width, cols=1, *, cards=None, lines=1, name_lines=2, art=0.55, frame='dark'):
    """The height of a card with its art on top, one of `cols` across a room `width` wide: the art (`art` times as
    high as it is wide), the name and the lines under it. Use it as the cell height of a grid of cards.
    cards: one dict per card of what card() takes (name, lines); their words are measured, so the cards grow at a
    larger text size. Or give lines= and name_lines= alone. frame: the frame the cards wear, or a list of the
    frames of the set (card_in(S, frame): one room for them all)."""
    ci = card_in(S, frame); cw = _cell_w(width, cols, S.gap) - 2 * ci
    wh = max(_card_words_h(S, c, cw) for c in cards) if cards else S.line_h('name', name_lines) + (S.line_h('small', lines) if lines else 0)
    return r05(2 * ci + art * cw + S.pad_s / 2 + wh + 0.249)


def grid_cols(S, width, least, most=None, cards=None, frame='dark'):
    """How many cards stand side by side across `width`: as many as are `least` pt wide or more, `most` at most.
    cards (dicts of what card() takes): a column is given up while a word of a card is wider than its cell, so a
    grid loses a column at a larger text size only when its words need it (T1 (2)). Without cards, a cell must be
    `least` times the text scale wide. frame: the frame the cards wear, or a list of the set's frames."""
    n = max(1, int((width + S.gap) // (least * (1 if cards else S.text_scale) + S.gap)))
    if most: n = min(n, most)
    while cards and n > 1:
        cw = _cell_w(width, n, S.gap) - 2 * card_in(S, frame)
        ok = True
        for c in cards:
            nm = c.get('name'); ls = [_line(x) for x in c.get('lines', ())]
            if nm is not None: ls.append(nm if isinstance(nm, L) else L(nm, 'name', lines=2))
            ok = ok and all(x.word_fits(S, cw) for x in ls)
        if ok: break
        n -= 1
    return n


def _plate_plan(S, width, r, low=False):
    """How a row plate lays its words in that width. r: a dict of what row_plate takes. The price or state stands at
    the right end; where a word of the name or of the effect is then wider than its room (a larger text size), it
    goes under the words (T1 (2): the row grows). Returns a dict: under, room, rw, nm, ef, rt, name_h, eff_h, right_h, h."""
    nm = r['name'] if isinstance(r['name'], L) else L(r['name'], 'name', lines=2)
    ef = _line(r.get('effect'), 'small', tone='dim', lines=3); rt = _line(r.get('right'), 'count'); marks = r.get('marks')
    fixed = r.get('right_w')
    rw = fixed if fixed is not None else max(rt.width(S) if rt else 0, pips_w(S, marks[1]) if marks else 0)
    ri = row_in(S)                    # the plate's band and its air over and under what the row holds; row_side(S) at its sides
    base = width - 2 * row_side(S) - (S.row_h + S.pad_s if (r.get('art') or r.get('icon')) else 0)
    room = base - (rw + S.pad_s if rw else 0)
    under = bool(rw) and fixed is None and not (nm.word_fits(S, room) and (ef is None or ef.word_fits(S, room)))
    if under: room = base
    name_h = nm.h(S, room); eff_h = ef.h(S, room) if ef else 0
    right_h = max(rt.h(S, rw) if rt else 0, S.pip if marks else 0)
    h = (2 * ri if _ROW_BAND else S.pad_s) + name_h + eff_h + ((S.pad_s / 2 + right_h) if under else 0)
    pic = _row_slot(S) + 2 * ri if (r.get('art') and _ROW_BAND) else 0       # a picture keeps its size and stands clear of the band
    if rw and not under and fixed is None and _ROW_BAND:                    # the pips over the price at the right end, clear of the band too
        pic = max(pic, (S.pip + S.pad_s / 2 if marks and rt else 0) + (rt.h(S, rw) if rt else S.pip) + 2 * ri)
    return dict(under=under, room=room, rw=rw, nm=nm, ef=ef, rt=rt, marks=marks, name_h=name_h, eff_h=eff_h, right_h=right_h,
                h=r05(max(S.row_min if low else S.row_h, h, pic) + 0.249))


def _row_slot(S):
    """The side of a picture's slot in a row of the least height: S.row_h less S.pad_s (44 pt on the phones)."""
    return S.row_h - S.pad_s


def row_plate_h(S, width=None, rows=None, *, lines=2, name_lines=1, low=False):
    """The height the rows of a list need, one height for all of them. Give the list's width and the rows as dicts
    of what row_plate takes (name, effect, right, marks, art or icon): the words are measured, so the rows grow at a
    larger text size. Or give lines= and name_lines= alone. Let the list scroll (Scroll) when the rows do not all
    fit; do not squeeze rows into the room that is left.
    low=True: the least is S.row_min (the floor the tool tests on a tapped row: 52, 52, 52, 73) in place of S.row_h
    (the iPad's 62): only where a ruling asks a count of rows whole in view (P2C-65 (d)). The words are never cut:
    a row whose words need more is that much higher."""
    if rows: return max(_plate_plan(S, width, r, low)['h'] for r in rows)
    return r05(max(S.row_min if low else S.row_h, (2 * row_in(S) if _ROW_BAND else S.pad_s) + S.line_h('name', name_lines) + (S.line_h('small', lines) if lines else 0)) + 0.249)


def row_plate(S, box, name, *, art=None, icon=None, effect=None, right=None, right_w=None, marks=None, tapped=True,
              state=None, focus=False, label=None, low=False):
    """A row of a list: icon or art in a slot, name, a line under it (the effect), and at the right end a price or a
    state (right=L(...)). tapped=False is a row that is only read. right_w keeps that much room at the right end
    free instead: put a control there with nest(row, w.button(S, row.right, ...)). .right is that room.
    marks=(filled, total) or (filled, total, kind) draws pips over the words at the right end (a rank).
    The name may take two lines and the effect three, more at a larger text size; where a word is then too wide
    for its room the price or state goes under the words. row_plate_h() gives the height all that needs.
    low=True: the row may be as low as S.row_min (see row_plate_h())."""
    p = _plate_plan(S, box.w, dict(name=name, art=art, icon=icon, effect=effect, right=right, right_w=right_w, marks=marks), low)
    nm, ef, rt, rw = p['nm'], p['ef'], p['rt'], p['rw']
    need(S, box, f'row "{nm.w.text}"', h=(S.row_min if low else S.row_h) if tapped else None)
    title = label or nm.w.text
    if p['h'] > box.h + 0.5:
        raise LayoutError(f'row "{title}" is {box.h:g} pt high and its words need {p["h"]:g}: '
                          f'give rows w.row_plate_h(S, width, rows) and put them in a w.Scroll')
    ri = row_in(S)
    inner = box.inset(row_side(S), ri if _ROW_BAND else S.pad_s / 2); kids = []
    if art or icon:
        # the slot is square and no larger than a row is high. A picture stands inside the band; an icon is drawn
        # at 0.7 of its slot, so its slot may reach over the band
        side = min(inner.h if (art or not _ROW_BAND) else box.h - S.pad_s, S.row_h)
        a, inner = inner.cut_left(side, S.pad_s); a = a.centre(side, side)
        kids.append(slot(S, a, art, name=f'{title} slot') if art else el(a, f'{title} icon', icon=icon_id(icon), icon_h=r05(a.h * 0.7)))
    rb = None
    rows = [(p['name_h'], lambda b: nm.make(S, b, name=f'{title} name'))]
    if ef: rows.append((p['eff_h'], lambda b: ef.make(S, b, name=f'{title} effect')))
    if rw and p['under']:
        def under(b):
            ks = []
            if marks: ks.append(pips(S, b.left(pips_w(S, marks[1])), marks[0], marks[1], kind=marks[2] if len(marks) > 2 else 'diamond', name=f'{title} marks'))
            if rt: ks.append(rt.make(S, b.right(b.w - (pips_w(S, marks[1]) + S.pad_s if marks else 0)), align='left', name=f'{title} right'))
            return group(b, ks, f'{title} state')
        rows.append((S.pad_s / 2 + p['right_h'], lambda b: under(b.bottom(p['right_h']))))
    elif rw:
        rb, inner = inner.cut_right(rw, S.pad_s); rb = Box(rb.x, box.y, rb.w, box.h)
        rr = [(S.pip, lambda b: pips(S, b, marks[0], marks[1], kind=marks[2] if len(marks) > 2 else 'diamond', align='right', name=f'{title} marks'))] if marks else []
        if rt: rr.append((rt.h(S, rw), lambda b: rt.make(S, b, align='right', name=f'{title} right')))
        kids += _stack(S, rb, rr, gap=S.pad_s / 2)
    kids += _stack(S, inner, rows)
    e = _lit(el(box, f'row {title}', role='row' if tapped else 'read', part='plate.row', state=_states(state), focus=focus, children=kids))
    e.inner = inner; e.right = rb
    return e


# ------------------------------------------------------------------ a screen that offers a choice (RULINGS-3 T1 (3))
class Fit:
    """What choice_fit() found: .cells (the cards' boxes), .art (the picture's size), .gap, .h (a card's height),
    .b (the room the hand takes). face='choice' adds .over, .name_role, .side_w and .kw (see choice_fit())."""


def _cell_w(width, cols, gap):
    """The width of the narrowest of `cols` cells that Box.across() cuts from a room `width` wide: its cells stand
    on the half point grid, so one may be up to a point narrower than the plain share. The helpers that measure
    words for a cell ask this, so a word that fits in the sum fits in the cell that is drawn."""
    cw = (width - gap * (cols - 1)) / cols
    return min(c[1] for c in _cells(0, [cw] * cols, gap))


def card_words_h(S, cards, width, cols=1, frame='dark'):
    """The height the words of the tallest of these cards need (art on top), one of `cols` across a room `width`
    wide: give it to each card as words_h= so their pictures are one size and stand at one height. cards: one dict
    per card of what card() takes (name, lines). frame: the frame they wear, or a list of the set's frames."""
    cw = _cell_w(width, cols, S.gap) - 2 * card_in(S, frame)
    return max(_card_words_h(S, c, cw) for c in cards)


def _card_words_h(S, c, width, wide=False):
    nm = c.get('name'); nm = L(nm, 'name', lines=2) if nm is not None and not isinstance(nm, L) else nm
    bh = _badge_flow(S, c['badges'], width)[1] + S.pad_s / 2 if wide and c.get('badges') else 0
    return bh + (nm.h(S, width) if nm else 0) + sum(_line(x).h(S, width) for x in c.get('lines', ()))


def choice_fit(S, box, cards, *, across=False, art=None, valign='center', frame='dark', face='plain', form=None):
    """Boxes for the cards of a screen that offers a choice (level up, chest, a pick): every choice is in view with
    no scrolling at every text size on every shape (RULINGS-3 T1 (3)). cards: one dict per card of what card() takes
    (name, lines); their words are measured at this text size. across=False: one under the other, picture left.
    across=True: side by side, picture on top. art: the picture's size at its best (default 96 pt).
    To make them fit this gives up, in T1's order: the gap between cards from S.pad down to S.pad_min (8 pt), then
    the picture down to S.art_min (48 pt). It never makes type smaller. If they still do not fit it stops, and the
    writer reports the screen to the lead.
        fit = w.choice_fit(S, room, cards)
        for cell, c in zip(fit.cells, cards): scr.add(w.card(S, cell, frame='default', art_size=fit.art, **c))
    face='choice': the cards are choice cards (w.choice_card(); G2R-13 point 28): cards are dicts of what it takes.
    The hand then shares one name size (the smaller any card needs) and one stat column, and the room over each
    card for its riding badges is kept (.over): the picture starts at S.card_well. .kw holds what every card of
    the hand takes:
        fit = w.choice_fit(S, room, cards, face='choice')
        for cell, c in zip(fit.cells, cards): scr.add(w.choice_card(S, cell, **fit.kw, **c))
    A hand shown one open (fourth corrections list, point 22 (c)): give each card's dict open=True (the one in
    focus) or open=False; each cell is then as high as its own card. Whether a shape at a Text size is shown one
    open is fixed by its screen's count, never by the hand."""
    if face == 'choice': return _choice_fit(S, box, cards, across, art, valign, form)
    if face != 'plain': raise LayoutError("choice_fit face: 'plain' (w.card) or 'choice' (w.choice_card)")
    n = len(cards); art0 = art or S.pt(96); ci = card_in(S, frame)       # frame: the frame the cards wear, or a list of the hand's frames; say it where it is not dark or gold
    if not n: raise LayoutError('choice_fit: no cards')

    def plan(gap, a):
        if across:
            cw = min(c.w for c in box.across(n, gap))
            h = max(2 * ci + a + S.pad_s / 2 + _card_words_h(S, c, cw - 2 * ci) for c in cards)
            return max(h, S.row_h), max(h, S.row_h)
        iw = box.w - 2 * ci - a - S.pad_s
        h = max(max(S.row_h, 2 * ci + max(a, _card_words_h(S, c, iw, wide=True))) for c in cards)
        return h, n * h + gap * (n - 1)
    tries = [(g, art0) for g in _steps(S.pad, S.pad_min, 1)] + [(S.pad_min, a) for a in _steps(art0, S.art_min, 2)][1:]
    for gap, a in tries:
        h, total = plan(gap, a); h = r05(h + 0.249)
        total = h if across else n * h + gap * (n - 1)
        if total <= box.h + TOL:
            f = Fit(); f.art, f.gap, f.h = a, gap, h
            y = box.y if valign == 'top' else box.y1 - total if valign == 'bottom' else r05(box.cy - total / 2)
            if across: f.cells = Box(box.x, y, box.w, h).across(n, gap)
            else: f.cells = [Box(box.x, y + i * (h + gap), box.w, h) for i in range(n)]
            f.b = union(f.cells)
            return f
    raise LayoutError(f'{n} choices need {total:g} pt and the room is {box.h:g} pt high at text size {S.text_scale:g}, with the gap at '
                      f'{S.pad_min:g} pt and the picture at {S.art_min:g} pt. Type is not made smaller (RULINGS-3 T1 (3)): report this screen to the lead')


def _choice_fit(S, box, cards, across, art, valign, form=None):
    n = len(cards); art0 = art or S.card_well; form = 'tall' if across else choice_form(S, form)
    if not n: raise LayoutError('choice_fit: no cards')
    varied = any(c.get('open') is not None for c in cards)          # a hand shown one open: each card has its own height
    if varied and across:
        raise LayoutError('a hand shown one open on a wide shape is two halves (fourth corrections list, point 22 (d)): lay the closed '
                          'choices stacked at the left (choice_fit with every card open=False, in a box as wide as the widest '
                          'choice_card_w()) and the choice in focus at the right (the tall card whole, or choice_pane())')
    def plans(a, cw, **kw): return [_choice_plan(S, cw, dict(c, **kw), a, form) for c in cards]
    def hand(a, gap, air):
        cw = min(c.w for c in box.across(n, gap)) if across else box.w      # side by side: a card is as wide as this gap leaves it
        ps = plans(a, cw, badge_air=air); role = 'name' if any(p.role == 'name' for p in ps) else 'name_l'
        ps = plans(a, cw, name_role=role, badge_air=air); sw = None
        if not across and any(p.side_w for p in ps):
            sw = math.floor(max(0, min(max(p.side_w for p in ps), min(p.room2 - p.mid_need for p in ps if p.side_w))) * 2) / 2
            if form == 'across' or varied: sw = None           # 'across': each card's stat column takes what its rank column leaves
            ps = plans(a, cw, name_role=role, side_w=sw, badge_air=air)
        level.clear()
        if across and not varied and n > 1:          # P2C-33: cards read across share their head's and their foot's height
            level.update(head_h=max(p.top_h for p in ps), foot_h=max(p.foot_h for p in ps))
            ps = plans(a, cw, name_role=role, side_w=sw, badge_air=air, **level)
        return ps, role, sw
    over = S.pad_s / 4; total = 0; level = {}
    # what a hand gives up, in order (24 (c); RULINGS-3 T1 (3); 22 (b)): the air under the riding badges (S.badge_air
    # to S.badge_air_min), the padding between the cards (S.pad to S.pad_min), the pictures (to S.art_min). A hand
    # whose cards carry badge_air= keeps that value.
    given = next((c['badge_air'] for c in cards if c.get('badge_air') is not None), None)
    airs = [given] if given is not None else [S.badge_air, S.badge_air_min]
    tries = [(S.pad, art0, airs[0])] + [(g, art0, airs[-1]) for g in _steps(S.pad, S.pad_min, 1)] + \
            [(S.pad_min, a, airs[-1]) for a in _steps(art0, S.art_min, 2)][1:]
    last = None
    for gap, a, air in tries:
        key = (a, gap if across else None, air)
        if last is None or last[0] != key: last = (key,) + hand(a, gap, air)
        ps, role, sw = last[1:]
        h = max(p.h for p in ps); ov = max(p.over for p in ps); g = max(gap, ov + over) if not across else gap
        hs = [p.h for p in ps] if varied else [h] * n
        total = ov + (h if across else sum(hs) + g * (n - 1))
        if total <= box.h + TOL:
            f = Fit(); f.art, f.gap, f.h, f.over, f.name_role, f.side_w = a, g, h, ov, role, sw
            y = (box.y if valign == 'top' else box.y1 - total if valign == 'bottom' else r05(box.cy - total / 2)) + ov
            if across: f.cells = Box(box.x, y, box.w, h).across(n, gap)
            else: f.cells = [Box(box.x, y + sum(hs[:i]) + i * g, box.w, hs[i]) for i in range(n)]
            f.b = union(f.cells); f.b = Box(f.b.x, f.b.y - ov, f.b.w, f.b.h + ov)
            f.kw = dict(art_size=a, name_role=role, form=form, badge_air=air); f.form = form; f.badge_air = air
            if sw is not None: f.kw['side_w'] = sw
            if level: f.kw.update(level); f.head_h, f.foot_h = level['head_h'], level['foot_h']
            return f
    raise LayoutError(f'{n} choice cards need {total:g} pt and the room is {box.h:g} pt high at text size {S.text_scale:g}, with the gap at '
                      f'its least and the picture at {S.art_min:g} pt. Type is not made smaller (RULINGS-3 T1 (3)): report this screen to the lead')


def _steps(a, b, step):
    out = []; v = a
    while v > b: out.append(v); v -= step
    return out + [b]


# ------------------------------------------------------------------ map node and caption ribbon (RULINGS-3 F12)
NODE_BADGE = 0.48        # `land_view 3`: the badge's side as a share of the seal's
NODE_UNDER = 0.27        # the padlock or tick under the digit, as painted (about 14 pt on a 51 pt seal)


def _treat_ink(name):
    """The colour of a treatment of styles.json (`gold_plain`, `ink`): an icon drawn in a style's own colour."""
    return measure._styles()['treatments'][name]['color']


def node(S, box, state='open', number=None, *, focus=False, mark=None, under=None, name=None):
    """A level node on a land view: a tapped round control (LR-U16). The box is the node: square, S.seal (52 pt) across
    or more and S.node_max at most (56 pt on the phones: RULINGS-3 F12). state: cleared, current, open, locked.
    number: its number, F('3', 'level number'); it is part of the node and does not grow with the Text size.
    mark: an icon on a small round plate in its upper right corner, inside its box (found weapon, lord crown, boss):
    not a control.
    `land_view 3` (G2R-13 Part 2): the seal is S.node_seal across (52, 56, 92, 128; the box may be that wide), its
    number stands in `number_l`, the badge is NODE_BADGE (0.48) of the seal. under=: an icon's name ('tick',
    'padlock', the lord's flag): that mark under the digit, NODE_UNDER (0.27) of the seal high, the digit moved
    up to make its room; it is gold (styles.json `gold_plain`), dark ink on the current seal's gold face."""
    if state not in ('cleared', 'current', 'open', 'locked'): raise LayoutError(f'node state: cleared, current, open or locked, not {state!r}')
    need(S, box, 'node', square=S.seal)
    most = max(S.node_max, S.node_seal)
    if abs(box.w - box.h) > TOL or box.w > most + TOL:
        raise LayoutError(f'a node is square and {S.seal:g} to {most:g} across on {S.name} (S.node_seal, `land_view 3`), not {box.w:g} by {box.h:g}')
    mark_ink = _treat_ink('ink' if state == 'current' else 'gold_plain')      # as painted (UI71): gold on wax and iron; dark ink on the gold face
    e = el(box, name or f'node {words(number).text if number is not None else state}', role='seal', part='node', state=_states(state), focus=focus)
    if number is not None:
        # PROPOSAL: dark ink on the gold face (current), cream on the others. The kit's cleared seal is red wax
        # (loaded Nov 30, 5:48 PM MT): MEASURED by the Land view writer, dark ink on it stands at 2.1 to 2.2 to 1.
        st = 'number_ink' if state == 'current' else 'number'; ty = dict(S.type('number_l'), scales=False)
        if under:
            d = box.w; lh = r05(ty['size'] * 1.2); ih = r05(d * NODE_UNDER)
            nest(e, [words(number).put(el(Box(box.x, r05(box.y + d * 0.40 - lh / 2), d, lh), f'{e["name"]} number', style=st, **ty)),
                     el(Box(r05(box.cx - ih / 2), r05(box.y + d * 0.76 - ih / 2), ih, ih), f'{e["name"]} {under}', icon=icon_id(under), icon_h=ih, icon_color=mark_ink)])
        else:
            words(number).put(e); e.update(style=st, **ty)
    elif under:
        ih = r05(box.w * NODE_UNDER)
        nest(e, [el(Box(r05(box.cx - ih / 2), r05(box.cy - ih / 2), ih, ih), f'{e["name"]} {under}', icon=icon_id(under), icon_h=ih, icon_color=mark_ink)])
    if mark:
        bs = r05(max(S.node_badge, box.w * NODE_BADGE))
        m = Box(box.x1 - bs, box.y, bs, bs)       # inside the node's own box: a node at the page edge stays in the design box
        nest(e, [part(m, 'node.badge', name=f'{e["name"]} mark', icon=icon_id(mark), icon_h=r05(bs * 0.6))])
    return e


def _caption_lines(S, w, width, lines):
    """The lines a caption takes: for its words and, where they are a key with blanks, for the key's widest fill too
    (as every w.L is), so the ribbon laid for `Fox Plunder-Rider got away.` holds the longest name."""
    need = max(lines_of(S, x, 'fine', width - 2 * _ribbon_side(S)) for x in L(w, 'fine')._far(S, None))
    return min(lines + (1 if S.text_scale > 1 else 0), need)


def ribbon_in(S):
    """From the caption ribbon's edge to what it holds, its words and its lead, on all four sides: the band of the
    kit's piece and its air (13 pt; computer 14). RULINGS-G2 G2R-6 (4), which amends RULINGS-3 F12's 8 pt."""
    return frame_in(S, 'ribbon.caption')


def _ribbon_side(S): return max(S.pad, ribbon_in(S))          # the ribbon's two ends: S.pad where that is more


def _lead_w(S, lead, lead_w):
    return 0 if lead is None else (lead_w or r05(S.line_h('fine', 2)))


def caption_h(S, w, width, lines=2, *, lead=None, lead_w=None):
    """The height of a passing notice that wide: w.notice_h() (G2R-13 Part 2, P2-5: the caption ribbon is the
    notice plate now; this name is kept for the screens that call it)."""
    return notice_h(S, w, width, lines, lead=lead, lead_w=lead_w)


def caption(S, box, w, *, lines=2, valign='top', lead=None, lead_w=None, name=None):
    """A passing notice: w.notice() (G2R-13 Part 2, P2-5). Rule PN's piece is the notice plate, no longer
    ribbon.caption, and its sentence is `body` Bold, no longer `fine`; one at a time, 4.0 s and the fade stand.
    This name is kept for the screens that call it: new code calls w.notice()."""
    return notice(S, box, w, lines=lines, valign=valign, lead=lead, lead_w=lead_w, name=name or f'caption {words(w).label()}')


def sheet_caption_w(S, said):
    """The width a sheet caption's shade takes on one line."""
    return r05(math.ceil(measure.width(str(said), _ms('small'), S.t.fine)) + 2 + 2 * S.pad_s + 0.249)


def sheet_caption(S, box, said, *, align='left', fill=False, shade=True):
    """A line of the reference sheet itself, never a word of the game: what a picture shows that is not a screen
    (a painting at its own shape, a step of a sequence). Small, on a dark shade; it does not grow with the Text
    size and may lie anywhere on the picture. The shade is as wide as its words (sheet_caption_w()), set at the
    left, centre or right of the box by `align`; where the words are wider than the box they wrap and the shade is
    the box. fill=True: the shade fills the box. shade=False: the words alone (a sheet whose ground is plain
    and dark already). A word the player reads is K(), N() or F() in a widget, not this."""
    if not fill:
        wd = min(box.w, sheet_caption_w(S, said))
        box = box.left(wd) if align == 'left' else box.right(wd) if align == 'right' else box.centre(w=wd)
    return el(box, f'SHEET CAPTION {said}', fill='rgba(12,9,6,.62)' if shade else None, bleed=True,
              children=[el(box.inset(min(S.pad_s, box.w / 4), 0), f'sheet caption words {said}', text=str(said), free=True, style='small',
                           size=S.t.fine, scales=False, align='left')])


# ------------------------------------------------------------------ panels
CREST_RISE = shapes.CREST_LAP       # 0.40 (G2R-13a point 18): the share of the crest's height that stands above the panel's top edge (the kit swatch's own place)


def panel(S, box, title=None, *, close_x=False, title_role='head', tone=None, crest=False, parchment=False, head=None, small=False,
          counter=None, rule=True, seal=True, among=(), word2=False, step=0, back=False, foot=None, name='panel'):
    """A panel: the frame with its floor, and its head or a title at the top.
    head (RULINGS-G2 G2R-13 points 20 to 22): the panel's head by the one head part (head(), form 'panel'): the
      seal astride the top edge, the word in gold capitals under it, a rule with a diamond under the word. small,
      counter, rule, seal, among, word2, tone: as head() takes them. .head is what head() gave (.h, .over, .size, .lines);
      .inner starts S.pad_s under its foot. Ask head_h(S, box.w - 2 * S.panel_in, words, ...) for its height first.
    title: a plain title in `title_role` at the top of the panel's inset (a panel that is not a moment's head: a
      level's name, a list's name). crest=True then stands the crest on the top edge (.crest_over above it, in pt)
      and the title starts under the seal's foot (.crest_foot).
    close_x=True adds the X of LR-K5 (2) at the top right (for a panel that asks no question). A head whose word
      would lie on the X is laid in the room the X leaves (the X's box and S.pad_s off each side, the word still
      centred): ask its height with head_h(..., close_x=True). A head under the X's band or short of it keeps its size.
    back=True (SHARED S9; with head=): Back, the arrow box, stands inside the head at its left on the word's line
      (Settings, Remap keys, Credits, Import); the word stays centred on the panel under the seal, in the room
      between the arrow box and its like at the right. .back is the control; the head is as high as both ask.
      Ask the head's height with head_h(S, panel_head_w(S, box.w, back=True), ...).
    foot=<height> (`campaign_ending 7`): a foot band inside the panel for one control that high: a hair line
      across, S.pad_s of air, the control's room. .foot is the band (line to the panel's inset), .foot_in the
      control's room; .inner ends S.pad_s over the band.
    step=1: the head one step down (SHARED N5), as head_h() takes it.
    With no title and no head, .inner starts at the panel's own inset. .inner is the room for content."""
    pid = 'panel.parchment.frame' if parchment else 'panel.frame'; on = 'parchment' if parchment else 'dark'
    inner = box.inset(S.panel_in); kids = []
    if head is not None and title is not None: raise LayoutError('a panel takes a head or a title, not both')
    if back and head is None: raise LayoutError('back=True stands Back inside a head: give head= (SHARED S9)')
    band = None
    if foot is not None:
        need_h = foot + S.pad_s + 1
        if need_h > inner.h - S.pad_s: raise LayoutError(f'{name}: a foot band of {foot:g} pt does not hold in a panel {box.h:g} pt high')
        band = Box(inner.x, inner.y1 - need_h, inner.w, need_h)
        kids.append(globals()['rule'](S, Box(band.x, band.y, band.w, 1), name=f'{name} foot line'))      # `rule` here is the head's own argument
        inner = Box(inner.x, inner.y, inner.w, band.y - S.pad_s - inner.y)
    def _done(e):
        e.foot = band; e.foot_in = None if band is None else Box(band.x, band.y1 - foot, band.w, foot)
        if not hasattr(e, 'back'): e.back = None
        return e
    if head is not None:
        side = (icon_box_side(S, 'back') + S.pad_s) if back else 0
        if close_x and not back:        # the X's room, only where the word would lie on it (LR-K5 (2); the Title writer's ask of 4:14 AM MT, Dec 1)
            side = _head_x_side(S, inner.w, head, small, seal, rule, counter, among, 'title_red' if tone == 'danger' else 'title', word2, step)
        H = _head(S, Box(inner.x + side, box.y, inner.w - 2 * side, box.h), head, form='panel', small=small, seal=seal, rule=rule, counter=counter,
               among=among, tone=tone, word2=word2, step=step, name=f'{name} head')
        bk = None
        if back:
            ib = icon_box_side(S, 'back'); wb = H.word.b
            y = max(inner.y, r05(wb.cy - ib / 2)) if wb is not None else inner.y
            bk = globals()['back'](S, Box(inner.x, y, ib, ib)); kids.append(bk)
        if close_x:
            tp = tap_h(S, S.icon); off = (tp - S.icon) / 2
            kids.append(close(S, Box(inner.x1 + off - tp, inner.y - off, tp, tp)))
        e = el(box, name, part=pid, effect='panel_shadow', children=kids + list(H))
        top = max(H.foot + S.pad_s, inner.y, (bk.b.y1 + S.pad_s) if bk is not None else 0)
        e.inner = Box(inner.x, top, inner.w, inner.y1 - top); e.head = H; e.back = bk
        e.crest_foot = H.foot; e.crest_over = H.over
        return _done(e)
    if crest not in (False, True, None, 'small'): raise LayoutError("panel crest: True (the seal of a head), 'small' (the small seal) or False")
    if crest:
        cw, ch = (S.crest_s_w, S.crest_s_h) if crest == 'small' else (S.crest_w, S.crest_h)      # 'small': the Buy prompt's seal alone on the sideways phone (`store 8`)
        kids.append(part(Box(box.cx - cw / 2, box.y - ch * CREST_RISE, cw, ch), 'panel.crest', name=f'{name} crest'))
        foot = max(inner.y, r05(box.y + ch * (1 - CREST_RISE) + S.pad_s / 2 + 0.249))
    else: foot = inner.y
    full = inner
    if crest and title is not None: inner = Box(inner.x, foot, inner.w, inner.y1 - foot)
    top = 0
    if close_x:
        tp = tap_h(S, S.icon); off = (tp - S.icon) / 2
        kids.append(close(S, Box(full.x1 + off - tp, full.y - off, tp, tp))); top = max(0, S.icon - (inner.y - full.y))     # the X keeps the panel's corner
    if title is not None:
        t = words(title); th = max(S.line_h(title_role), top)
        side = (S.icon + S.pad_s) if close_x else 0
        roles = (title_role, 'head', 'name') if title_role != 'head' else ('head', 'name')
        kids.append(text(S, Box(inner.x + side, inner.y, inner.w - 2 * side, th), t, roles, on=on, tone=tone, name=f'{name} title'))
        top = th
    e = el(box, name, part=pid, effect='panel_shadow', children=kids)
    e.inner = inner.cut_top(top, S.pad_s)[1] if top else inner
    e.crest_foot = foot; e.crest_over = ((S.crest_s_h if crest == 'small' else S.crest_h) * CREST_RISE) if crest else 0
    e.head = None
    return _done(e)


def panel_head_w(S, width, back=False):
    """The room of a panel's head when the panel is `width` wide: the panel's inset off each side, and with
    back=True the arrow box and S.pad_s off each side too (the word stays centred). Give it to head_h()."""
    return width - 2 * S.panel_in - (2 * (icon_box_side(S, 'back') + S.pad_s) if back else 0)


# SHARED S7, S9: the tall panel of a view that is one panel (Settings, Remap keys, Credits, Import). MEASURED by the
# Settings writer on UI69-3_m1_c, UI69-2_m8, UI69-1_m8 (out/settings/look/DIFF.md); the sideways phone has no painting: the design box.
TALL_PANEL = {'upright_phone': ('y', 92, 775), 'sideways_phone': None, 'ipad': ('box', 30, 66, 994, 725), 'computer': ('centre', 1440, 940)}


def tall_panel_box(S, over=None):
    """The box of the tall panel on this shape (Settings, Remap keys, Credits, Import): upright phone, the page's
    sides and y 92 to 775; iPad, x 30 to 994 and y 66 to 725; computer, 1440 by 940 px centred on the screen;
    sideways phone, the design box with its top lowered by the seal's lap. over: the head's rise above the
    panel's top edge, head_h(...).over (left out: the small seal's lap on the sideways phone)."""
    t = TALL_PANEL[S.name]
    if t is None:
        ov = r05(S.crest_s_h * CREST_RISE + 0.249) if over is None else over
        return Box(S.box.x, S.box.y + ov, S.box.w, S.box.h - ov)
    if t[0] == 'y': return Box(S.box.x, t[1], S.box.w, t[2] - t[1])
    if t[0] == 'box': return Box(t[1], t[2], t[3] - t[1], t[4] - t[2])
    return Box(r05((S.W - t[1]) / 2), r05((S.H - t[2]) / 2), t[1], t[2])


def tooltip(S, anchor, w, *, side=None, within=None, name='tooltip'):
    """The lock tip of LR-K6 (3): a small dark plate whose pointer faces `anchor` (the box of the locked thing),
    inside the design box, above the thing where there is room. w: the lock line's words (two lines at most).
    Only for a locked thing on a view with no detail area (a locked row of the Main menu). Where the view has a
    detail area (Store, Loadout, the Land view's level panel, the World Map's land tip) the lock line goes there, in
    place of the action: chrome.lock_line() (RULINGS-3 F3)."""
    w = words(w); within = within or S.box
    pw_, ph_ = S.pt(16), S.pt(8)                                        # PROPOSAL: the pointer, 16 by 8 pt (the part is 2 to 1)
    tin = frame_in(S, 'tooltip'); sp = max(S.pad, tin)                # G2R-6: the words inside the plate's band and its air
    max_w = min(S.tip_max_w, within.w); room = max_w - 2 * sp
    n = min(2, lines_of(S, w, 'small', room))
    tw = min(max_w, math.ceil(width_of(S, w, 'small')) + 2 * sp + 2) if n == 1 else max_w
    th = max(S.tip_min_h, r05(S.line_h('small', n) + 2 * tin + 0.249))
    if side is None:
        side = 'above' if anchor.y - ph_ - th >= within.y else 'below' if anchor.y1 + ph_ + th <= within.y1 else 'above'
    if side in ('above', 'below'):
        x = min(max(anchor.cx - tw / 2, within.x), within.x1 - tw)
        y = anchor.y - ph_ - th if side == 'above' else anchor.y1 + ph_
        px = min(max(anchor.cx, x + S.pad + pw_ / 2), x + tw - S.pad - pw_ / 2)
        ptr = Box(px - pw_ / 2, y + th - 1 if side == 'above' else y - ph_ + 1, pw_, ph_); rot = None if side == 'above' else 180
    elif side in ('left', 'right'):
        y = min(max(anchor.cy - th / 2, within.y), within.y1 - th)
        x = anchor.x - ph_ - tw if side == 'left' else anchor.x1 + ph_
        py = min(max(anchor.cy, y + S.pad_s + pw_ / 2), y + th - S.pad_s - pw_ / 2)
        cx = x + tw + ph_ / 2 - 1 if side == 'left' else x - ph_ / 2 + 1
        ptr = Box(cx - pw_ / 2, py - ph_ / 2, pw_, ph_); rot = 270 if side == 'left' else 90
    else: raise LayoutError('tooltip side: above, below, left or right')
    plate = Box(x, y, tw, th)
    if not within.contains(plate): raise LayoutError(f'the tooltip {plate.list()} does not fit inside {within.list()} on the {side} side')
    body = text(S, plate, w, 'small', lines=2, pad=sp, name=f'{name} words', part='tooltip', kind='read')
    g = group(union([plate, ptr]), [body, part(ptr, 'tooltip.pointer', name=f'{name} pointer', rotate=rot)], name)
    g.floats = True                     # a tooltip may lie over the controls near its anchor
    return g


# ------------------------------------------------------------------ a list that scrolls
def _local_words(e):
    """A placeholder laid inside a list: its words take its whole box (the box is in the list's own space, so the
    design box of the screen says nothing about it)."""
    full = getattr(e, 'words_full', None)
    if full is not None and e.get('children'): e['children'][0]['box'] = full
    for c in e.get('children', []):
        if isinstance(c, El): _local_words(c)


_RING = []


def ring_reach(S=None):
    """How far a focus ring stands out from the thing it is on, in pt (styles.json `focus_ring`: its offset and its
    two lines). A list's window cuts all that lies outside it: see w.Scroll(ring=True)."""
    if not _RING:
        import os, json
        fr = json.load(open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'styles.json'), encoding='utf-8'))['focus_ring']
        _RING.append(fr['offset'] + fr['gold_w'] + fr['dark_w'])
    return _RING[0]


class Scroll:
    """A list that scrolls: a window (box) on a taller content. Lay the rows in .content (its own space, from 0, 0),
    add them, then add the Scroll to the screen. The tool draws the scroll bar (LR-K3 (8)); its width is kept free.

        lst = w.Scroll(S, box, offset=120)
        for b in lst.rows(6, S.row_h): lst.add(w.row_plate(S, b, N(id)))
        scr.add(lst)

    across=True: a row that scrolls sideways (a reveal's cards on a narrow shape, a row of chips): lay cells with
    lst.cols(n, w), give content_w= or let the cells say it, lst.reveal(cell) brings one into view.

    ring=True: a list whose cells or rows can hold the focus or a glow. The window cuts all that lies outside it and
    may not leave the design box, so the list keeps the ring's reach (w.ring_reach(), 7 pt) free inside the window on
    every side: .content is that much smaller, you lay from (0, 0) as before, and the list moves its things in when
    it is made. At the right, where the scroll bar stands, the ring stays S.pad_s / 2 clear of the bar. ring=<pt>: another reach (a glow: S.pad_s). Without it, a focused thing whose ring the window would
    cut gives a warning.
    """
    def __init__(self, S, box, *, offset=0, content_h=None, bar=True, across=False, content_w=None, ring=False, name='list'):
        self.S, self.b, self.offset, self.name, self._h, self.kids = S, box, offset, name, content_h, []
        self.across, self._w = across, content_w
        if across and content_h: raise LayoutError('a list scrolls down or across, not both')
        r = self.ring = (ring_reach(S) if ring is True else float(ring or 0))
        barw = 0 if across or not bar else 2 * S.scroll_w
        # at the right the ring clears the bar itself, with a small gap (S.pad_s / 2), not only the window: the empty
        # half of the bar's room (S.scroll_w) is free already (MEASURED by the Codex writer: ring to 356, bar from 355)
        self._rr = 0 if not r else max(0, r - barw) if not barw else max(0, r + S.pad_s / 2 - S.scroll_w)
        # across=True (RULINGS-6 R27; KIT-GAP-RULINGS G19): a row that scrolls sideways; no bar is drawn sideways
        self.content = (Box(0, 0, (content_w or box.w) - 2 * r, box.h - 2 * r) if across
                        else Box(0, 0, box.w - barw - r - self._rr, (content_h or box.h) - 2 * r))

    def cols(self, n, w, gap=None, left=0):
        """across=True: n cells w wide side by side, as high as the window (less the ring's room where ring= is set)."""
        gap = self.S.gap if gap is None else gap
        return [Box(left + i * (w + gap), 0, w, self.content.h) for i in range(n)]

    def reveal(self, box, room=None):
        """Scroll so that a box of the content is in view, with `room` beyond it (2 * S.pad) so the next thing shows cut at the edge."""
        room = 2 * self.S.pad if room is None else room; r2 = 2 * self.ring    # box is in the content's own space
        if self.across:
            most = max(0, self.width() - self.b.w)
            if box.x - self.offset < 0: self.offset = max(0, box.x - room)
            elif box.x1 + r2 - self.offset > self.b.w: self.offset = min(most, box.x1 + r2 + room - self.b.w)
        else:
            most = max(0, self.height() - self.b.h)
            if box.y - self.offset < 0: self.offset = max(0, box.y - room)
            elif box.y1 + r2 - self.offset > self.b.h: self.offset = min(most, box.y1 + r2 + room - self.b.h)
        self.offset = r05(self.offset)
        return self.offset

    def rows(self, n, h, gap=None, top=0):
        gap = self.S.gap if gap is None else gap
        return [Box(0, top + i * (h + gap), self.content.w, h) for i in range(n)]

    def grid(self, cols, n, cell_h, gap=None, top=0):
        gap = self.S.gap if gap is None else gap
        return Box(0, top, self.content.w, 0).grid(cols, cell_h=cell_h, gap=gap, n=n)

    def add(self, *els):
        for e in els:
            if e is None: continue
            if isinstance(e, (list, tuple)): self.add(*e); continue
            b = Box(*e['box']) if 'box' in e else None
            _local_words(e)
            if b and self.across and (b.y < -TOL or b.y1 > self.content.h + TOL or b.x < -TOL):
                raise LayoutError(f'"{e.get("name")}" {b.list()} lies outside the row\'s content (0 to {self.content.h:g} high): '
                                  f'lay cells in lst.content (lst.cols()), not in screen space')
            if b and not self.across and (b.x < -TOL or b.x1 > self.content.w + TOL or b.y < -TOL):
                raise LayoutError(f'"{e.get("name")}" {b.list()} lies outside the list\'s content (0 to {self.content.w:g} wide): '
                                  f'lay rows in lst.content, not in screen space')
            self.kids.append(e)
        return els[0] if len(els) == 1 else els

    def height(self):
        """The content's whole height, the ring's room at its top and foot with it."""
        far = self.ring * (1 if getattr(self, '_in', False) else 2)
        return self._h or max([self.b.h] + [e['box'][1] + e['box'][3] + far for e in self.kids if 'box' in e])

    def width(self):
        far = self.ring * (1 if getattr(self, '_in', False) else 2)
        return self._w or max([self.b.w] + [e['box'][0] + e['box'][2] + far for e in self.kids if 'box' in e])

    def _moved_in(self):
        """ring room: the things laid from (0, 0) move in by the reach, once, when the list is made."""
        r = self.ring
        if r and not getattr(self, '_in', False):
            self._in = True
            for e in self.kids:
                if 'box' in e:
                    e['box'] = [r05(e['box'][0] + r), r05(e['box'][1] + r)] + list(e['box'][2:]); e.b = Box(*e['box'])
        return self.kids

    def _cut_rings(self, e):
        """A focused thing whose ring the window would cut (ring= not set): say so, do not stop the build."""
        if self.ring: return
        r = ring_reach(self.S); cut = []; ox, oy = (self.offset, 0) if self.across else (0, self.offset)
        def walk(k, dx, dy):
            if 'box' not in k: return
            x, y, bw, bh = k['box']; x0, y0 = x + dx, y + dy; x1, y1 = x0 + bw, y0 + bh
            if k.get('focus') and not (x1 <= 0 or y1 <= 0 or x0 >= self.b.w or y0 >= self.b.h):      # in view
                # P2-52: a list is cut over and under only ("clip": "y"), a row at its two ends only ("x")
                if (x0 - r < -TOL or x1 + r > self.b.w + TOL) if self.across else (y0 - r < -TOL or y1 + r > self.b.h + TOL): cut.append(k.get('name'))
            if not k.get('clip'):
                for c in k.get('children', []): walk(c, x0, y0)
        for k in self.kids: walk(k, -ox, -oy)
        if cut: e.warn = (f'{self.name}: the window cuts the focus ring of {", ".join(map(str, cut))} ({r:g} pt outside its box): '
                          f'make the list with w.Scroll(..., ring=True)')

    def element(self):
        kids = self._moved_in()
        if self.across:
            cw = self.width()
            if self.offset > max(0, cw - self.b.w) + TOL: raise LayoutError(f'the row is scrolled {self.offset:g} pt but can only scroll {max(0, cw - self.b.w):g}')
            e = El(name=self.name, clip='x', box=self.b.list(), content_w=r05(cw), children=list(kids)); e.b = self.b      # a row that scrolls sideways is cut at its two ends only
            if self.offset: e['scroll_x'] = r05(self.offset)
            self._cut_rings(e)
            return e
        h = self.height()
        if self.offset > max(0, h - self.b.h) + TOL: raise LayoutError(f'the list is scrolled {self.offset:g} pt but can only scroll {max(0, h - self.b.h):g}')
        e = El(name=self.name, clip='y', box=self.b.list(), content_h=r05(h), children=list(kids)); e.b = self.b       # P2-52: cut at its top and its foot only; a rim, a ring, a glow is whole at the sides
        self._cut_rings(e)
        if self.offset: e['scroll'] = r05(self.offset)
        return e


def fitted(S, box, fill, *, ring=False, name='list'):
    """A list that keeps the scroll bar's room free only where it scrolls. STATED RULINGS-6 R30: Build and Stats scroll
    only where the rows miss. That the bar's room is given to the rows where nothing scrolls is a PROPOSAL (the
    Pause and Loadout writers each built it; lifted here so it is done one way). fill(lst) lays and adds the rows in lst.content and may set lst.offset. The list is laid
    first with no bar, at the window's full width; where its content is higher than the window it is laid again
    with the bar's room free, so fill runs twice there and must lay from lst.content.w each time.

        lst = w.fitted(S, box, lambda l: [l.add(w.row_plate(S, b, N(i))) for b, i in zip(l.rows(len(ids), S.row_h), ids)])
        scr.add(lst)
    """
    lst = Scroll(S, box, bar=False, ring=ring, name=name); fill(lst)
    if lst.height() > lst.b.h + TOL:
        lst = Scroll(S, box, ring=ring, name=name); fill(lst)
    return lst


# ------------------------------------------------------------------ run and computer pieces
def stick(S, cx, cy, size='m', push=(0, 0), name='touch stick'):
    """The touch stick of LR-K8, drawn by code: ring and knob. size: s, m or l. push: how far the knob is pushed from
    the centre, as shares of the ring's radius (-1 to 1 each way). It is not a control of the layout: it appears
    where the thumb lands, so it may leave the design box."""
    if not S.is_touch: raise LayoutError('the computer has no touch stick')
    d = {'s': S.stick_s, 'm': S.stick_m, 'l': S.stick_l}[size]; k = r05(d * 0.4); b = Box(cx - d / 2, cy - d / 2, d, d)
    kb = Box(cx + push[0] * d / 2 - k / 2, cy + push[1] * d / 2 - k / 2, k, k)
    return group(b.outset(max(0, k / 2)), [ring(b, INK['stick_dark'], 1, name='stick outer line'),
                                           ring(b.inset(1), INK['stick_cream'], 3, fill=INK['stick_in'], name='stick ring'),
                                           ellipse(kb, INK['knob'], stroke=INK['knob_rim'], stroke_w=2, name='stick knob')], name, bleed=True)


CAP_GROWS = ('cap.small', 'cap.bumper', 'cap.trigger')     # caps that carry a word: a word wider than the piece takes key.wide


def _shape_w(pid, h):
    """The width of a kit part at its own painted shape when it is h high (parts.json `size`)."""
    _floor_on(pid, None); sz = (_KIT.get(pid) or {}).get('size')
    return h * sz[0] / sz[1] if sz and sz[1] else h


def _own_shape(pid, box):
    """The largest box of a kit part's own shape that stands centred in `box`: a fixed piece (the art well, the
    slot, the toggle's track) is laid whole and never stretched (SCHEMA.md, RULINGS-G2 G2R-2), so its box takes
    the piece's shape, to the half point."""
    wd = _shape_w(pid, box.h)
    return box.centre(w=r05(wd), h=box.h) if wd <= box.w + TOL else box.centre(w=box.w, h=r05(box.w * box.h / wd))


own_shape = _own_shape          # public: w.own_shape('well.art', box) for a writer's own fixed piece


def toggle_w(S):
    """The width of a toggle: the track's own shape at S.toggle_h high, to the whole point (the track is a fixed
    piece; LR-K3 (1) gives the height). PROPOSAL: the height stands, the width follows the painted track."""
    return float(round(_shape_w('toggle.track.off', S.toggle_h)))


def _piece_w(pid, h):
    """The width a kit `piece` is drawn at when it is h high (it is scaled whole, never stretched); None for a
    part that is not a piece (a plate grows with its box)."""
    _floor_on(pid, None); k = _KIT.get(pid) or {}
    sz = k.get('size')
    return h * sz[0] / sz[1] if k.get('kind') == 'piece' and sz and sz[1] else None


def cap(S, box, glyph, *, kind=None, state=None, slot=False, name=None):
    """A key or controller cap with the device's own name of the button on it (GAME-PLAN-text.md line 647).
    kind: key.square, key.wide, cap.round, cap.bumper, cap.trigger, cap.small, cap.stick, cap.dpad. Left out: a key,
    square for one character and wide for more. It is S.cap_h high (more at a large text size). A cap.small with
    a word on it (Menu, Options), or any word wider than its painted piece, is drawn on key.wide, which grows.
    slot=True (`remap_keys 12`): the cap inside a slot, where it is the content of the control and not a mark
    beside a word: S.cap_slot_h high (29 pt; 43 px on a 72 px slot), its letters in `small`."""
    kind = kind or ('key.square' if len(str(glyph)) == 1 else 'key.wide')
    crole = 'small' if slot else 'fine'
    h = S.grown(S.cap_slot_h if slot else S.cap_h, crole); tw = math.ceil(width_of(S, Words('free', str(glyph)), crole, 'small_bold')) + 2 * S.pad_s
    pw = _piece_w(kind, h)                           # a painted piece is drawn whole at its own shape: this wide at h
    if kind in ('key.square', 'cap.round', 'cap.stick', 'cap.dpad'): wd = h
    elif kind == 'cap.small': wd = r05((pw or h * 1.5) + 0.249)
    else: wd = max(h * 1.6, tw)
    word = tw - 2 * S.pad_s
    if pw is not None and kind in CAP_GROWS and ((kind == 'cap.small' and len(str(glyph)) > 1) or word + S.pad_s / 2 > min(pw, wd) + TOL):
        # STAND-IN (PROPOSAL): the kit's piece is drawn whole at its own shape and cannot grow with its words, so a
        # word (Menu, Options on cap.small) would hang out of it. Until the kit paints it as a plate with a run, a
        # cap that carries a word is the plate that grows, on every shape and at every Text size alike.
        kind, wd = 'key.wide', max(h * 1.6, tw)
    wd = math.ceil(wd * 2 - TOL) / 2                 # up to a half point, so the box that holds it is never narrower than it
    b = _sized(S, box, wd, h, 'left')
    e = el(b, name or f'cap {glyph}', part=kind, state=_states(state), style='small_bold', text=str(glyph), free=True, **S.type(crole))
    return e


def legend(S, box, items, *, align='left', name='key legend'):
    """The key legend: caps and what they do, side by side. items: a list of (glyph or [glyphs], words) or
    (glyph, words, cap kind). The box is its room; it is S.cap_h high in it. Computer, or a touch shape with a
    controller."""
    kids = []; x = 0; h = S.grown(S.cap_h, 'fine')
    for it in items:
        glyphs, w = it[0], words(it[1]); kind = it[2] if len(it) > 2 else None
        for g in (glyphs if isinstance(glyphs, (list, tuple)) else [glyphs]):
            c = cap(S, Box(x, 0, 10000, h), g, kind=kind); kids.append(c); x = c.b.x1 + S.pad_s / 2
        tw = math.ceil(width_of(S, w, 'fine')) + 2
        kids.append(text(S, Box(x, 0, tw, h), w, 'fine', align='left', name=f'legend {w.text}')); x += tw + S.pad
    total = x - S.pad
    b = _sized(S, box, total, h, align)
    g = El(name=name, box=b.list(), role='read', children=kids); g.b = b
    return g


def placeholder(S, box, what, *, words=True):
    """A marked box for a thing that is not built or not painted yet (art that is owed, at its true size; a part
    the library owes). Its words stand in the part of the box that lies inside the design box and do not grow with
    the Text size. words=False: the marked box alone, for a thing too small to hold words (a bead of 16 pt); `what`
    is still its name in the measures. Never on a finished screen: say in the module's report what is owed."""
    x0, y0, x1, y1 = max(box.x, S.box.x), max(box.y, S.box.y), min(box.x1, S.box.x1), min(box.y1, S.box.y1)
    wb = Box(x0, y0, x1 - x0, y1 - y0) if (x1 - x0 > 1 and y1 - y0 > 1) else box
    if not words or wb.h < S.t.fine * 1.2 - TOL:           # a box lower than one line of its words is the marked box alone
        return el(box, f'PLACEHOLDER {what}', fill=INK['placeholder'], stroke='rgba(200,120,255,.9)', stroke_w=1, bleed=True)
    e = el(box, f'PLACEHOLDER {what}', fill=INK['placeholder'], stroke='rgba(200,120,255,.9)', stroke_w=1, bleed=True,
           children=[el(wb.inset(min(S.pad_s, wb.w / 4), 0), f'placeholder words {what}', text=str(what), free=True, style='small', size=S.t.fine, scales=False)])
    pad = min(S.pad_s, box.w / 4); e.words_full = [pad, 0, box.w - 2 * pad, box.h]      # used when it is laid inside a list (w.Scroll.add)
    return e


# ------------------------------------------------------------------ parts that more than one screen shares (LIBRARY-2)
TURN_KEYS = ('[', ']')              # STATED by the Stable's and the Store's writers (menu.remap.turn_plinth_left / _right); the device's own names
TURN_PAD = ('LT', 'RT')


def turn_cap_room(S, caps=True):
    """The room a turn arrow's cap takes under its arrow: nothing on touch, or where the caps stand in the legend."""
    return (S.pad_s / 2 + S.grown(S.cap_h, 'fine')) if (caps and S.shows_focus) else 0


# ------------------------------------------------------------------ the foot bar (P2-22, P2-48, P2-49; N7)
def foot_bar_h(S, width, sets=()):
    """One height for a foot bar whatever stands in it, so nothing over it moves (P2-49, P2C-11): the larger of
    its `main` plate plus 8 pt (S.pad_s) and the fullest of `sets` (each a list of w.L lines that may stand there
    in place of the button) with the row plate's inset over and under it. width: the bar's."""
    ww = width - 2 * row_side(S); hs = [S.main_h + S.pad_s]
    for lines in sets: hs.append(sum(ln.h(S, ww) for ln in lines) + 2 * row_in(S))
    return math.ceil(max(hs) - 0.001)


def foot_bar(S, box, *, action=None, lines=None, focus=False, state=None, name='foot bar'):
    """The iron bar at a view's foot (the Outfitter, the Stable on the upright phone): `plate.row`, and one of
    action= the word of its one button (K('menu.outfitter.equip')): `main`, at the bar's trailing end, as wide
      as equip_w(S, word) (P2C-29), centred in the bar's height, the rest bare iron; or
    lines= a list of w.L lines in the button's place (the lock lines, EQUIPPED, the Store's line), centred.
    Cut the box with foot_bar_h(). .button is the button (or None), .inner the room inside the plate."""
    if (action is None) == (lines is None): raise LayoutError('foot_bar: give action= (its button) or lines= (the words in its place), one of them')
    out = Els_([part(box, 'plate.row', name=name)]); out.button = None; out.inner = box.inset(row_side(S), 0); out.b = box
    if action is not None:
        need(S, box, name, h=S.main_h)
        bw = min(box.w, equip_w(S, action))
        out.button = button(S, Box(box.x1 - bw, box.cy - S.main_h / 2, bw, S.main_h), action, 'main', focus=focus, state=state)
        out.append(out.button)
        return out
    ww = out.inner.w; hs = [ln.h(S, ww) for ln in lines]
    if sum(hs) > box.h + TOL: raise LayoutError(f'{name}: its lines need {sum(hs):g} pt and the bar is {box.h:g} pt high: cut it with w.foot_bar_h(S, width, sets)')
    y = box.cy - sum(hs) / 2
    for k, (ln, h) in enumerate(zip(lines, hs)):
        out.append(ln.make(S, Box(out.inner.x, y, ww, h), align='center', name=f'{name} line {k + 1}')); y += h
    return out


TURN_BOX = 'tool_h'        # the named size a turn arrow's box takes: `loadout 7`, P2C-28: 52, 52, 64, 76 (it was S.iconbox
#                            until the second stamp of Dec 1)


def turn_box(S):
    """The side of a turn arrow's square box. A screen that lays a thing beside the arrows reads this, never
    S.iconbox, so the arrows change size in one place."""
    return getattr(S, TURN_BOX)


def turn_arrows_h(S, caps=True):
    """The least height of the room turn arrows stand at the foot of: an arrow, and its cap's room under it."""
    return turn_box(S) + turn_cap_room(S, caps)


def turn_arrows(S, box, *, caps=True, at='middle', plain=False, name='turn'):
    """The two arrows that turn a thing shown in the round (a mount in its stall, a look on the knight): an icon box
    at each end of the box. When keys or a controller were used last (S.shows_focus) each carries its cap under
    it: [ and ], or LT and RT. caps=False: the arrows alone on every device (a legend then names their keys).
    at='middle': at mid height of the box. at='foot': at the foot of the box, the cap's room under them (the lower
    corners of a preview, SCREENS-menus.md line 509); the box is turn_arrows_h(S, caps) high or more.
    plain=True (the Stable, P2-48; the Store's preview): the arrows free at the sides, each a bare arrow with no
    plate; its box is still turn_box(S) square, the room a finger needs.
    .left and .right are the arrows' boxes, .room the box between them."""
    if at not in ('middle', 'foot'): raise LayoutError(f"turn arrows stand at 'middle' or 'foot', not {at!r}")
    caps = caps and S.shows_focus; cr = turn_cap_room(S, caps); tb = turn_box(S)
    need(S, box, 'turn arrows', h=tb + (cr if at == 'foot' else 0), w=2 * tb + 2 * S.gap)
    y = box.y1 - cr - tb if at == 'foot' else box.cy - tb / 2
    lb = Box(box.x, y, tb, tb); rb = Box(box.x1 - tb, y, tb, tb)
    if plain:
        kids = [el(b, nm, role='iconbox', icon=icon_id(ic), icon_h=r05(b.h / 2)) for b, ic, nm in ((lb, 'turn_left', 'Turn left'), (rb, 'turn_right', 'Turn right'))]
    else:
        kids = [el(b, nm, role='iconbox', part='button.iconbox', icon=icon_id(ic), icon_h=r05(b.h / 2)) for b, ic, nm in ((lb, 'turn_left', 'Turn left'), (rb, 'turn_right', 'Turn right'))]
    if caps:
        glyphs, kind = (TURN_PAD, 'cap.trigger') if S.device == 'pad' else (TURN_KEYS, None)
        ch = S.grown(S.cap_h, 'fine')
        for bx, g in zip((lb, rb), glyphs):
            cw = cap(S, Box(0, 0, 10000, ch), g, kind=kind).b.w
            y = bx.y1 + S.pad_s / 2
            if y + ch > box.y1 + TOL: y = bx.y - S.pad_s / 2 - ch
            if y < box.y - TOL: raise LayoutError(f'turn arrows: the box is {box.h:g} pt high and an arrow with its cap needs {tb + S.pad_s / 2 + ch:g}')
            kids.append(cap(S, Box(bx.cx - cw / 2, y, cw, ch), g, kind=kind, name=f'{name} cap {g}'))
    g = Els_(kids); g.left, g.right = lb, rb
    g.room = Box(lb.x1 + S.gap, box.y, rb.x - lb.x1 - 2 * S.gap, box.h)
    return g


# The turning plinth of Store, Outfitter, Loadout and Stable (STATED SCREENS-menus.md line 509). The numbers are the
# Loadout and Store writers' PROPOSALS, lifted here so the four screens stand a figure the same way.
PLINTH = (0.8, 0.16)         # PROPOSAL: the plinth's width as a share of the figure's box, its height as a share of its own width
PLINTH_STAND = 0.25          # PROPOSAL: the share of the plinth's height the feet stand in from its top
PLINTH_FIGURE = (3, 2)       # PROPOSAL: the figure's box, wide to high (the widest mounted pictures are about 3 by 2)
PLINTH_MARK = (72, 15)       # the least box, in pt, that holds a placeholder's word, until the plinth is painted


def on_plinth(S, rooms, pid, *, name='figure', owed=None, figure=None):
    """A figure standing on the turning plinth, the two as one group, centred in a room.
    rooms: a box, or a few: the one that draws the picture larger is taken, and the first of them where it comes out
    the same size in both (a picture held by its own pixels: the first room, between the arrows, keeps the plinth
    at the arrows' foot and does not lift it over empty floor); with no picture, the one that holds the larger
    figure's box. The plinth and the figure's box are sized by the room alone (the box is PLINTH_FIGURE wide to high, or figure=(w, h)), so they keep one size whatever
    stands there. pid: an id of art/art_index.json; the picture is drawn whole in the box, never above its own
    pixels (RULINGS-5 L14), its lowest painted point on the plinth. pid None, a thing with no picture yet, or
    owed='TURNED' (a word for what is owed): the placeholder at the box's size.
    .figure is the figure's box, .plinth the plinth's, .room the room taken, .art the picture's box (or None)."""
    from . import art as _art
    rooms = [rooms] if isinstance(rooms, Box) else list(rooms)
    fx, fy = figure or PLINTH_FIGURE; asp = fx / fy; st = PLINTH_STAND
    under = PLINTH[0] * PLINTH[1] * (1 - st)             # the plinth below the feet, per unit of the figure's width
    mw, mh = S.pt(PLINTH_MARK[0]), S.pt(PLINTH_MARK[1])

    def fit(r):
        fw = max(0, min(r.w, r.h / (1 / asp + under)))
        pw = max(fw * PLINTH[0], mw); ph = max(pw * PLINTH[1], mh)
        fh = max(0, min(fw / asp, r.h - ph * (1 - st)))               # a small figure gives way to the mark's least size
        return fh * asp, fh, pw, ph, r
    try: info = _art.info(pid) if (pid and not owed) else None
    except KeyError: info = None
    def drawn(t):                                                     # the picture's width as drawn in that room's box
        if info is None: return t[0]
        iw, ih = info['size']; foot = (info.get('content_box') or (0, 0, iw, ih))[3] / ih
        return iw * min(t[0] / iw, t[1] / (ih * foot), 1 / S.k)
    fits = [fit(r) for r in rooms]; best = fits[0]
    for t in fits[1:]:
        if drawn(t) > drawn(best) + 0.5: best = t                    # the same size: the earlier room stands
    fw, fh, pw, ph, room = best
    box = Box(r05(room.x + (room.w - fw) / 2), r05(room.y + (room.h - fh - ph * (1 - st)) / 2), r05(fw), r05(fh))
    plinth = Box(r05(room.cx - pw / 2), r05(box.y1 - ph * st), r05(pw), r05(ph))
    out = Els_([placeholder(S, plinth, 'PLINTH')])                   # ART OWED: the plinth (ART-INDEX.md, No art exists, 7)
    out.figure, out.plinth, out.room, out.art = box, plinth, room, None
    if info is None:
        mark = Box(box.x, box.y, box.w, max(1, plinth.y - box.y))
        out.append(placeholder(S, mark.centre(w=max(mark.w, mw)), owed or 'ART'))        # ART OWED
        return out
    iw, ih = info['size']; foot = (info.get('content_box') or (0, 0, iw, ih))[3] / ih      # the lowest painted point, as a share of the height
    k = min(box.w / iw, box.h / (ih * foot), 1 / S.k)
    pb = Box(r05(box.cx - iw * k / 2), r05(box.y1 - ih * foot * k), r05(iw * k), r05(ih * k)); out.art = pb
    out.append(picture(pb, _art.path(pid, S=S, box=pb), name=name, fit='contain'))
    return out


def turning_fits(S, inner, caps=True):
    """Whether a preview's room holds turn arrows at its lower corners and a figure between or over them."""
    return inner.h >= turn_arrows_h(S, caps) - TOL and inner.w >= 2 * (turn_box(S) + S.gap) + max(S.art_min, S.pt(PLINTH_MARK[0])) - TOL


PLATE_LAP = 0.25        # P2C-85 (a): a name plate at the stall's upper left lies over this share of the figure's box, at its upper left corner


def on_floor(S, room, pid, *, name='figure', owed=None, figure=None, lap_x=None):
    """A figure standing on the floor the backdrop paints, with no plinth (the Stable's stall, P2C-65 (f)): the
    picture drawn whole in `room`, never above its own pixels (RULINGS-5 L14), centred, its lowest painted point on
    the room's foot. pid None, a thing with no picture yet, or owed=: the placeholder, PLINTH_FIGURE wide to high
    (or figure=(w, h)), at the room's foot. .figure and .art are the picture's box (.art None for a placeholder),
    .plinth None, .room the room, .feet the level of the feet.
    lap_x= (P2C-85 (a); turning(plate=) gives it): the right end of a name plate at the room's upper left. The
    figure's box is then not centred: its left edge stands PLATE_LAP of its own width left of that end, so the
    plate lies over its upper left corner; it is as high as the room where it then stays inside the room's two
    sides, else as large as stays inside them (.full says which)."""
    from . import art as _art
    try: info = _art.info(pid) if (pid and not owed) else None
    except KeyError: info = None
    out = Els_(); out.room, out.plinth, out.feet, out.art, out.full = room, None, room.y1, None, True
    if lap_x is not None and not (room.x - TOL <= lap_x <= room.x1 + TOL): raise LayoutError(f'on_floor lap_x=: the plate ends at {lap_x:g}, outside the figure\'s room ({room.x:g} to {room.x1:g})')
    # the widest box that keeps its left edge PLATE_LAP of its width left of lap_x and stays between the room's sides
    wide = room.w if lap_x is None else max(0, min((lap_x - room.x) / PLATE_LAP, (room.x1 - lap_x) / (1 - PLATE_LAP)))
    if info is None:
        fx, fy = figure or PLINTH_FIGURE; mw = S.pt(PLINTH_MARK[0])
        fw = max(0, min(wide, room.h * fx / fy)); fh = fw * fy / fx; out.full = fw >= room.h * fx / fy - TOL
        box = Box(r05(room.cx - fw / 2) if lap_x is None else r05(lap_x - fw * PLATE_LAP), r05(room.y1 - fh), r05(fw), r05(fh)); out.figure = box
        out.append(placeholder(S, box.centre(w=max(box.w, mw)), owed or 'ART'))        # ART OWED
        return out
    iw, ih = info['size']; foot = (info.get('content_box') or (0, 0, iw, ih))[3] / ih      # the lowest painted point, as a share of the height
    k = min(wide / iw, room.h / (ih * foot), 1 / S.k); out.full = k >= min(room.h / (ih * foot), 1 / S.k) - 1e-9
    pb = Box(r05(room.cx - iw * k / 2) if lap_x is None else r05(lap_x - iw * k * PLATE_LAP), r05(room.y1 - ih * foot * k), r05(iw * k), r05(ih * k)); out.art = out.figure = pb
    out.append(picture(pb, _art.path(pid, S=S, box=pb), name=name, fit='contain'))
    return out


def turning(S, inner, pid, *, caps=True, plain=False, plinth=True, name='figure', owed=None, figure=None, plate=None):
    """A thing shown in the round (Store, Outfitter, Loadout, Stable): the turn arrows at the lower corners of
    `inner`, each with its cap under it when keys or a controller were used last (caps=False: the legend names
    them), and the figure on its plinth in the larger of two rooms: between the arrows at full height, or over
    them at full width. plain=True: bare arrows at mid height at the two sides, the figure between them (P2-48).
    plinth=False (the Stable, P2C-65 (f)): the boxed arrows at the lower corners and the figure between them on
    the floor the backdrop paints, its feet level with the arrows' foot; no plinth is drawn and no room is kept
    for one (on_floor(); .feet is that level, .plinth None).
    plate= (with plinth=False; P2C-85 (a), the Stable on the computer): the box of the name plate at inner's upper
    left, where inner is the stall's whole room and not the room under the plate. The figure's box then runs
    inner's height down to the arrows' foot, and its left edge stands at the plate's right end less PLATE_LAP (a
    quarter) of the box's width, so the plate lies over the box's upper left corner: draw the plate after what
    this returns. The box stays clear of the two arrows (S.gap, as between them); where it cannot at that height
    it is as large as holds (.full False) and it stops under S.art_min. No plate is drawn here.
    Ask turning_fits() first where the room may be low. Returns the figure's elements, then
    the arrows; .arrows, .figure, .plinth, .art as on_plinth() gives them."""
    if plain and not plinth: raise LayoutError('turning: plain=True (bare arrows at mid height) or plinth=False (boxed arrows, the feet at their foot), not both')
    if not turning_fits(S, inner, caps):
        raise LayoutError(f'a turning preview needs {turn_arrows_h(S, caps):g} pt of height for its arrows and room for a figure between them: '
                          f'{inner.w:g} by {inner.h:g} pt was given (ask w.turning_fits(), or give caps=False and name the keys in the legend)')
    arrows = turn_arrows(S, inner, caps=caps, at='middle' if plain else 'foot', plain=plain)
    if plate is not None:    # P2C-85 (a): the figure as high as the stall, the name plate over its upper left corner
        if plinth: raise LayoutError('turning plate=: the form with no plinth (plinth=False, P2C-85 (a))')
        if plate.x < inner.x - TOL or plate.y < inner.y - TOL or plate.x1 > inner.x1 + TOL or plate.y1 > arrows.left.y + TOL:
            raise LayoutError(f'turning plate=: the name plate ({plate.x:g}, {plate.y:g}, {plate.w:g} by {plate.h:g}) stands inside the room given, over the arrows; '
                              f'the room is ({inner.x:g}, {inner.y:g}, {inner.w:g} by {inner.h:g}) and the arrows start at {arrows.left.y:g}')
        room = Box(arrows.room.x, inner.y, arrows.room.w, arrows.left.y1 - inner.y)
        if not (room.x < plate.x1 < room.x1): raise LayoutError(f'turning plate=: the plate ends at {plate.x1:g}; it must end between the two arrows ({room.x:g} to {room.x1:g}) for the figure to stand at its end')
        out = on_floor(S, room, pid, name=name, owed=owed, figure=figure, lap_x=plate.x1)
        if out.feet - out.figure.y < S.art_min - TOL:
            raise LayoutError(f'turning plate=: beside the plate\'s end the figure is {out.feet - out.figure.y:g} pt high, under the least picture ({S.art_min:g}): lay it under the plate (leave plate= out)')
        out += arrows; out.arrows = arrows
        return out
    if not plinth:           # P2C-65 (f): no plinth; the feet level with the arrows' foot
        out = on_floor(S, Box(arrows.room.x, inner.y, arrows.room.w, arrows.left.y1 - inner.y), pid, name=name, owed=owed, figure=figure)
        out += arrows; out.arrows = arrows
        return out
    if plain:                # P2-48: bare arrows free at the sides, at mid height; the figure between them
        out = on_plinth(S, Box(arrows.room.x, inner.y, arrows.room.w, inner.h), pid, name=name, owed=owed, figure=figure)
        out += arrows; out.arrows = arrows
        return out
    between = Box(arrows.room.x, inner.y, arrows.room.w, inner.h)
    above = Box(inner.x, inner.y, inner.w, max(0, arrows.left.y - S.gap - inner.y))
    out = on_plinth(S, (between, above), pid, name=name, owed=owed, figure=figure)
    out += arrows; out.arrows = arrows
    return out


class Els_(list):
    """A few elements made together; Screen.add() and Scroll.add() take the list whole."""


LETTER_LAP = 0.35        # PROPOSAL: in the compact lettering, the share of the crest's height that lies behind the word's line


def mark_size(S, w, width):
    """The size at which the lettering's word is `width` wide, down to the half point (P2C-62 (b): the lettering
    is a mark laid by its width, not a line of type at a step of `display`)."""
    t = words(w).text; st = _ms('title'); one = measure.width(t, st, 100) / 100
    if width <= 0 or one <= 0: raise LayoutError(f'mark_size: a width over 0 and words, not {width!r}')
    s = max(0.5, math.floor(width / one * 2) / 2)
    while s > 0.5 and measure.width(t, st, s) > width + TOL: s -= 0.5
    while measure.width(t, st, s + 0.5) <= width + TOL: s += 0.5
    return s


def _letter_line(S, w=None, width=None):
    """The word's line: `display`'s, or the mark's own where it is laid by a width (its line follows its size)."""
    if w is None or not width: return S.line_h('display')
    return r05(mark_size(S, w, width) * 1.2 + 0.249)


def lettering_h(S, compact=False, alone=False, *, w=None, width=None):
    """The height of the game's name set as lettering: crest, word, divider. compact, alone: see lettering().
    w=, width= (P2C-62 (b)): the word and the width lettering() is given (the named width, or the box's where
    that is less): the word's line then follows the mark's size. A lettering with width= is cut with them."""
    line = _letter_line(S, w, width)
    if alone: return r05(line + 0.249)
    if compact: return r05(S.crest_h * (1 - LETTER_LAP) + line + S.divider_h + 0.249)
    return r05(S.crest_h + line + S.pad_s + S.divider_h + 0.249)


def lettering(S, box, w, *, compact=False, width=None, alone=False, name='lettering'):
    """The game's name set as lettering where no painted lettering stands (Title, the Main menu, the ending): the
    crest, the word in `display` (by the head's fit: a step lower where the box is narrow), the divider under it,
    centred at the top of the box.
    compact=True (the phones, where the rider needs the height): the crest's foot lies behind the top of the
    word's line (LETTER_LAP of the crest's height; the word is drawn over it) and the divider follows the word
    with no room between. Cut the box with lettering_h(S, compact). .b is the box it takes.
    width= (P2-8, P2-29, P2-45; P2C-62 (b)): the lettering's named width on this view (S.lettering_title_w,
    S.lettering_main_w, S.lettering_main_card_w), never a typed number. The lettering is then a mark laid by
    its width: the word is set at the size that makes it that wide, down to the half point (w.mark_size; no
    step of `display`), its line follows that size, it does not grow with Text size, and the crest and the rule
    are laid to the word (centred on it; the rule as wide as the word where that is more than the crest). Cut
    its box with lettering_h(S, compact, alone, w=, width=). A box cut without them (lower than the mark asks)
    gets the word at `display`'s step as before, with a WARN. Left out: the box's width, the word by the
    head's fit.
    alone=True (P2-45: the sideways Main with a Resume card): the word alone, no crest and no rule;
    lettering_h(S, alone=True) high. .word_w is the word's width as drawn."""
    w = words(w)
    if width is not None and width <= 0: raise LayoutError(f'{name}: no lettering width is named for this view on {S.name} (a named value of 0 is none): leave width out')
    room = box.w if not width else min(box.w, width); old = lettering_h(S, compact, alone); late = None
    h = lettering_h(S, compact, alone, w=w, width=room) if width else old
    mark = bool(width) and h <= box.h + TOL
    if width and not mark and old <= box.h + TOL:
        late = (f'{name}: the box is {box.h:g} pt high and the mark at its width of {room:g} pt asks {h:g}: the word stands at a step of `display` as before; '
                f'cut the box with w.lettering_h(S, ..., w=, width=) (P2C-62 (b))')
        h = old
    if h > box.h + TOL: raise LayoutError(f'{name} needs {h:g} pt and its box is {box.h:g} pt high: cut it with w.lettering_h()')
    line = _letter_line(S, w, room) if mark else S.line_h('display')
    if mark: role, size, n = 'display', mark_size(S, w, room), 1
    else: role, size, n = head_fit(S, w, room)
    word_w = math.ceil(measure.width(w.text, _ms('title'), size))
    cw = min(S.crest_w, box.w); cb = Box(box.cx - cw / 2, box.y, cw, S.crest_h)
    wb = Box(box.x, box.y if alone else r05(cb.y1 - (S.crest_h * LETTER_LAP if compact else 0)), box.w, line)
    dw = cw if width is None else min(box.w, max(cw, word_w))
    db = Box(box.cx - dw / 2, wb.y1 + (0 if compact else S.pad_s), dw, S.divider_h)
    # the word by the head's fit (point 8 as corrected): `display` on one line by its steps, else `display2` on one line
    if n > 1: raise LayoutError(f'{name}: "{w.text}" does not stand on one line in {box.w:g} pt, not in `display2` at its last step: give it a wider box')
    we = el(wb, f'{name} word', style='title', size=size, scales=False, line_height=1.2); w.put(we)
    if late: we.warn = late
    g = Els_([we] if alone else [part(cb, 'panel.crest', name=f'{name} crest'), we, divider(S, db, name=f'{name} divider')])
    g.b = Box(box.x, box.y, box.w, h); g.size, g.role = size, role; g.word_w = word_w; g.mark = mark
    return g


LOCAL_DIM = 'radial-gradient(closest-side, rgba(0,0,0,.6) 55%, rgba(0,0,0,0))'     # black 60% as the dim layer (LR-K2 (4)), gone at its edge


def local_dim(S, box, *, reach=None, name='local dim'):
    """The shade behind one panel that lies over the field while the rest of the field stays in view (RULINGS-6
    R36: FALLEN's panel "with its own local dim"; a side panel beside the rider). Darkest under the panel, gone
    `reach` beyond its edges (left out: four times S.pad, PROPOSAL). Add it before the panel. It is art: it may
    leave the design box, and nothing under it is taken out of play as a dim layer would."""
    r = 4 * S.pad if reach is None else reach
    return el(box.outset(r + box.w * 0.2, r + box.h * 0.2), name, fill=LOCAL_DIM, bleed=True)


# ------------------------------------------------------------------ heads (RULINGS-G2 G2R-13 points 8, 20 to 22)
HEAD_AIR = 0.25            # PROPOSAL: the word's capitals stand this share of S.pad_s under the seal's foot
HEAD_RULE = 0.2           # PROPOSAL: the rule's middle stands under the word's base line by this share of the word's size, and by 0.75 of S.pad_s at least (MEASURED by the lead on the painted Level up: 10 pt under a word of about 30)
HEAD_GAP = 1.0            # the room between a head's word and its counter, in S.pad + S.pad_s (MEASURED: 20 pt)
CREST_ASPECT = 1628 / 429   # the kit's crest is one piece: its width follows the seal's height (point 21, correction 3; K)


class Head(list):
    """A head's elements, back to front. .h what it takes under the top edge; .over what the seal takes above it;
    .foot the y content may start at (add S.pad_s); .size, .role, .lines the word's; .plate the plate's box or None."""


def rule_diamond(S, box, name='rule'):
    """A hairline rule with a small diamond at its middle, across the box's middle (a head's rule, a long rule
    between two parts of a panel). K: the kit's `divider` is one piece whose diamond grows with its width, so a
    long rule is two code lines and one pip."""
    p = S.pip; cy = box.cy; half = (box.w - p) / 2 - S.pad_s / 2
    kids = [rect(Box(box.x, cy - 0.5, half, 1), 'linear-gradient(90deg,#0000,#b58a2e 40%,#b58a2e)', name=f'{name} left'),
            rect(Box(box.x1 - half, cy - 0.5, half, 1), 'linear-gradient(90deg,#b58a2e,#b58a2e 60%,#0000)', name=f'{name} right'),
            part(Box(box.cx - p / 2, cy - p / 2, p, p), 'pips', state='diamond filled', name=f'{name} diamond')]
    return group(Box(box.x, cy - p / 2, box.w, p), kids, name)


def counter_h(S):
    """The height of the counter's pill beside a head: S.counter_h, or its number's line where that is higher (a
    larger Text size: `count` grows, the pill with it)."""
    return max(S.counter_h, r05(S.line_h('count') + 0.249))


def _head_pick(S, t, width, small, style, start=0, step=0):
    """(rank, role, size, lines) of one head by point 8 as corrected: `display` on one line by its four steps for
    a head of one or two words; else, or where it holds at none, `display2` by its three steps on one line; else
    two lines in `display2` at the largest step that holds."""
    st = _ms(style); n = len(t.text.split())
    if not small and n < 3:
        for i, sz in enumerate(S.steps('display', shapes.DISPLAY_STEPS)):
            if i >= max(start, step) and measure.width(t.text, st, sz) <= width + TOL: return (i, 'display', sz, 1)
    d2 = S.steps('display2', shapes.DISPLAY2_STEPS)
    if step and small: d2 = d2[min(step, len(d2) - 1):]          # N5: the head one step down (a small head starts lower on its own ladder)
    for i, sz in enumerate(d2):
        if measure.width(t.text, st, sz) <= width + TOL: return (10 + i, 'display2', sz, 1)
    for i, sz in enumerate(d2):
        if measure.widest(t.text, st, sz, width) <= width + TOL and measure.lines(t.text, st, sz, width) <= 2: return (20 + i, 'display2', sz, 2)
    return (30, 'display2', d2[-1], 2)


def _head_far(S, t, style):
    """The head's words and its key's widest fill (RULINGS-G2 G2R-1: a prompt's title is laid for it)."""
    return L(t, 'display2', style=style)._far(S, style)


def head_fit(S, w, width, *, small=False, among=(), style='title', plate=False, step=0):
    """(role, size, lines) of a head's word in a room `width` wide. among: the heads of the screen's other
    moments: all share one size, the smallest any of them needs (correction 8), so a head does not change its
    size as the screen moves on. small=True: `display2` from the start (a small head, a prompt's title).
    plate=True: a head on a plate of its own, which starts at the step shapes.PLATE_HEAD_FROM of `display` (40 on
    the upright phone: G2R-13a point 9)."""
    start = shapes.PLATE_HEAD_FROM[S.i] if plate else 0
    t = words(w); far = _head_far(S, t, style)
    picks = [_head_pick(S, words(x), width, small, style, start, step) for x in tuple(far) + tuple(among)]
    rank, role, size, lines = max(picks)
    lines = 1 if all(measure.width(x.text, _ms(style), size) <= width + TOL for x in far) else 2     # laid for its key's widest fill (G2R-1)
    if lines == 2:           # at its last size a word may need more than two lines in a narrow room (a rail): say what it takes (the Level up writer, Dec 1)
        lines = max([2] + [measure.lines(x.text, _ms(style), size, width) for x in far])
    return role, size, lines


def _head_plan(S, width, w, form, small, seal, rule, counter, among, style, word2=False, counter_at='right', step=0):
    if form not in ('panel', 'plate', 'bare'): raise LayoutError("a head's form: 'panel' (on a panel's top edge), 'plate' (a plate of its own) or 'bare' (the word alone)")
    if counter_at not in ('right', 'under'): raise LayoutError("counter_at: 'right' (at the word's right) or 'under' (under the word)")
    if (seal == 'fit' or counter_at == 'under') and form != 'bare': raise LayoutError("seal='fit' and counter_at='under' are the bare head's (a rail: third corrections list, point 20 (g))")
    if seal == 'fit':
        # the seal stands at the word's left only where the word then keeps, on one line, the size it has without it
        A = _head_plan(S, width, w, form, small, False, rule, counter, among, style, word2, counter_at, step)
        B = _head_plan(S, width, w, form, small, True, rule, counter, among, style, word2, counter_at, step)
        return B if (B.lines == 1 and B.size >= A.size - TOL) else A
    under = counter_at == 'under' and counter is not None
    t = words(w); P = SimpleNamespace(form=form, t=t, style=style)
    ch = S.crest_s_h if small else (S.crest_plate_h if form == 'plate' else S.crest_h)
    if not seal or form == 'bare': ch = 0
    cw = ch * CREST_ASPECT
    if cw > width: cw = width; ch = cw / CREST_ASPECT
    P.ch, P.cw = r05(ch), r05(cw); P.over = r05(ch * CREST_RISE + 0.249) if ch else 0
    c = None if counter is None else words(counter)
    P.c = c; P.cw_pill = (math.ceil(width_of(S, c, 'count')) + 2 * S.pad) if c is not None else 0
    P.gap = (S.pad + S.pad_s) * HEAD_GAP if c is not None else 0
    P.plate = None
    if form == 'plate':
        ph0 = S.title_plate_s_h if small else S.title_plate_h
        ends = 2 * plate_pad(S, 'header.plate', ph0, S.pad_s / 2)        # rivet to rivet less half of S.pad_s (correction 8)
        most = min(S.title_plate_w, width - (P.gap / 2 + P.cw_pill if c is not None else 0))
        P.role, P.size, P.lines = head_fit(S, t, most - ends, small=small or word2, among=among, style=style, plate=True, step=step)
        word_w = max(measure.widest(x.text, _ms(style), P.size, most - ends) if P.lines > 1 else measure.width(x.text, _ms(style), P.size) for x in _head_far(S, t, style))
        P.pw = r05(min(most, max(word_w + ends + 2 * S.pad, P.cw + 2 * S.pad, ph0 * 2.5)) + 0.249)      # as wide as its word and its air ask
        P.room = P.pw - ends; P.ends = ends
        P.ph = r05(ph0 + (P.size * 1.05 if P.lines > 1 else 0) + 0.249)   # a plate with two lines is taller by the second line's pitch
        P.h = P.ph; P.rule = False
        return P
    P.sh = P.sw = 0
    if form == 'bare' and seal:                 # the seal alone at the word's left (a band with no panel: the sideways Level up)
        P.sh = S.crest_s_h if small else S.crest_h; P.sw = r05(P.sh * 324 / 329)
    P.under = under
    room = width - (0 if under else P.gap + P.cw_pill) - (P.sw + S.pad_s if P.sw else 0)
    P.role, P.size, P.lines = head_fit(S, t, room, small=small or word2 or c is not None, among=among, style=style, step=step)   # a head that shares its line with a counter is `display2` (point 7)
    P.room = room; P.rule = bool(rule) and form == 'panel'
    cap = P.size * shapes.CAP_H; lh = P.size * (1.0 if P.lines == 1 else 1.05)
    top = (ch * (1 - CREST_RISE) + HEAD_AIR * S.pad_s) if ch else (0 if form == 'bare' else S.panel_in)     # the first line's capitals start here
    if P.sh: top = max(0, (P.sh - cap * P.lines - (lh - cap) * (P.lines - 1)) / 2)      # the word's capitals centred on the seal
    P.block_y = top - (lh - cap) / 2; P.block_h = lh * P.lines; P.lh = lh
    base = P.block_y + P.block_h - (lh - cap) / 2
    if P.rule: P.rule_y = base + max(S.pad_s * 0.75, HEAD_RULE * P.size); foot = P.rule_y + S.pip / 2
    else: foot = base + (0 if form == 'panel' else (lh - cap) / 2)
    if c is not None and not under: foot = max(foot, top + cap / 2 + counter_h(S) / 2)
    if P.sh: foot = max(foot, P.sh)
    if under: P.pill_y = r05(foot + S.pad_s / 2 + 0.249); foot = P.pill_y + counter_h(S)       # the pill under the word, half of S.pad_s clear of it
    P.h = r05(foot + 0.249)
    return P


def _head_x_side(S, width, w, small, seal, rule, counter, among, style, word2, step):
    """The room a panel's head gives up at each side for the Close X at the panel's top right (LR-K5 (2)): the
    X's box and S.pad_s, as a plain title keeps (the word stays centred); 0 where the word, laid in the whole
    room, lies under the X's band or ends short of the X, so such a head loses no size. width: the head's whole
    room, panel_head_w(S, the panel's width)."""
    A = _head_plan(S, width, w, 'panel', small, seal, rule, counter, among, style, word2, 'right', step)
    side = S.icon + S.pad_s; st = _ms(style)
    meets = A.block_y < S.panel_in + S.icon - TOL and A.block_y + A.block_h > S.panel_in + TOL       # the X: S.icon square at the panel's inset
    half = max((measure.width(x.text, st, A.size) if A.lines == 1 else measure.widest(x.text, st, A.size, A.room)) for x in _head_far(S, A.t, style)) / 2
    if A.c is not None: half += (A.gap + A.cw_pill) / 2          # the word and its counter are one centred group
    return side if (meets and half > width / 2 - side + TOL) else 0


def head_h(S, width, w, *, form='panel', small=False, seal=True, rule=True, counter=None, among=(), style='title', word2=False, counter_at='right', step=0,
           close_x=False):
    """What a head takes, before it is laid: .h under its top edge (the panel's top edge, or the plate's), .over
    above it (the seal's lap, 0.40 of its height), .size, .role, .lines of the word, .pw the plate's width
    (form='plate'). The same arguments as head(). Give up the rule, then the seal, where the height is short.
    step=1 (SHARED N5): the word starts one step down its ladder (a panel whose content misses by less than a
    step's gain).
    close_x=True (a panel that closes with the X, w.panel(close_x=True), chrome.modal()): the head is planned in
    the room the X leaves it, where its word would lie on the X (.x_side: what it gives up at each side, else 0)."""
    xs = 0
    if close_x:
        if form != 'panel': raise LayoutError("head_h close_x=: the X stands at a panel's top right; the head's form is 'panel'")
        xs = _head_x_side(S, width, w, small, seal, rule, counter, among, style, word2, step)
    P = _head_plan(S, width - 2 * xs, w, form, small, seal, rule, counter, among, style, word2, counter_at, step)
    return SimpleNamespace(h=P.h, over=P.over, size=P.size, role=P.role, lines=P.lines, pw=getattr(P, 'pw', None), seal=bool(P.ch or getattr(P, 'sw', 0)), x_side=xs)


def _head(S, box, w, *, form='panel', small=False, seal=True, rule=True, counter=None, among=(), tone=None, word2=False, name='head',
          counter_at='right', step=0):
    """The one head part (RULINGS-G2 G2R-13 points 8, 20 to 22). box: its room; its top is the panel's top edge
    (form='panel'), the plate's top edge (form='plate') or the line's top (form='bare'); its width the room.
    form='panel': no plate. The seal with its sprigs stands on the top edge and laps over it by 0.40 of its
      height; the word stands under it in gold capitals; rule=True puts a rule with a diamond under the word
      (where content follows; not where a picture or a padlock follows at once).
    form='plate': a head that stands free of any panel: an iron plate with four rivets, as wide as its word and
      its air ask, the seal lapping its top edge, the word on it.
    form='bare': the word on its line with no panel and no plate (a band; a head at a Text size with no room):
      the seal alone stands at the word's left (seal=False: the word alone), the counter at its right.
      seal='fit' (a rail; third corrections list, point 20 (g)): the seal stands only where the word then keeps,
      on one line, the size it has without it; else the word alone. counter_at='under': the counter pill stands
      under the word, centred, and the word has the whole width.
    small=True: the small seal and `display2` (the Level up on the upright phone, a prompt on the sideways phone).
    word2=True: the word in `display2` under the seal of full size (a prompt's title, a panel's title inside a view).
    w: the head's words by key: capitals as the text file has them, or a prompt in mixed case in the word's place.
    counter: words on a pill at the word's right, the pair centred (`1 of 3`); on a plate, at the plate's right end.
    among: the heads of the screen's other moments, so all take one size. tone='danger': the word in red.
    step=1 (SHARED N5): the word starts one step down its ladder; give the same step to head_h().
    The size is set by fit (head_fit); no size is passed. Ask head_h() for the height first.
    Returns the elements; .h, .over, .foot, .size, .role, .lines, .plate, .word (the word's element)."""
    style = 'title_red' if tone == 'danger' else 'title'
    P = _head_plan(S, box.w, w, form, small, seal, rule, counter, among, style, word2, counter_at, step)
    out = Head(); out.h, out.over, out.size, out.role, out.lines = P.h, P.over, P.size, P.role, P.lines
    out.foot = box.y + P.h; out.plate = None; out.b = Box(box.x, box.y, box.w, P.h); t = P.t
    lift = cap_lift(style, P.size)
    def word(b, lines):
        hh = math.ceil(b.h * 2 - 1e-6) / 2; mid = b.cy + lift
        e = el(Box(b.x, r05(mid - hh / 2), b.w, hh), f'{name} word', style=style, size=P.size, scales=False,
               line_height=1.0 if lines == 1 else 1.05, lines=None if lines == 1 else lines)
        t.put(e); return e
    def pill_at(x, cy):
        b = Box(x, cy - counter_h(S) / 2, P.cw_pill, counter_h(S))
        e = el(b, f'{name} counter', role='read', part='pill.dark', style=style_for('number'), **S.type('count'),
               note='STAND-IN: pill.dark for the gold-rimmed counter pill (G2R-13 point 22)')
        return P.c.put(e)
    if form == 'plate':
        total = P.pw + (P.gap / 2 + P.cw_pill if P.c is not None else 0); x = box.cx - total / 2
        plate = Box(r05(x), box.y, P.pw, P.ph); out.plate = plate
        out.append(part(plate, 'header.plate', name=f'{name} plate', role='read'))
        m = plate.h * 0.1                                   # the plate's band, about
        lo = plate.y + (max(P.ch * (1 - CREST_RISE) + HEAD_AIR * S.pad_s / 2, m) if P.ch else m); hi = plate.y1 - m
        bh = P.size * (1.0 if P.lines == 1 else 1.05) * P.lines
        wb = Box(plate.x + P.ends / 2, (lo + hi) / 2 - bh / 2, P.room, bh)
        out.word = word(wb, P.lines); out.append(out.word)
        if P.ch: out.append(part(Box(plate.cx - P.cw / 2, plate.y - P.ch * CREST_RISE, P.cw, P.ch), 'panel.crest', name=f'{name} crest', bleed=True))
        if P.c is not None: out.append(pill_at(plate.x1 + P.gap / 2, plate.cy))
        return out
    if P.ch: out.append(part(Box(box.cx - P.cw / 2, box.y - P.ch * CREST_RISE, P.cw, P.ch), 'panel.crest', name=f'{name} crest', bleed=True))
    st = _ms(style)
    ww = max(measure.width(x.text, st, P.size) if P.lines == 1 else measure.widest(x.text, st, P.size, P.room) for x in _head_far(S, t, style))
    # a word on two lines takes its whole room: a box that hugs the wrapped word can break it once more (the
    # tool's own break keeps no last word alone), and the lint then reads a third line
    ww = min(P.room, math.ceil(ww) + 2) if P.lines == 1 else P.room
    x = box.cx - (ww + (0 if P.under else P.gap + P.cw_pill) + (P.sw + S.pad_s if P.sw else 0)) / 2
    if P.sw:
        out.append(part(Box(r05(x), box.y, P.sw, P.sh), 'seal', name=f'{name} seal')); x += P.sw + S.pad_s
    wb = Box(r05(x), box.y + P.block_y, ww, P.block_h)
    out.word = word(wb, P.lines); out.append(out.word)
    if P.c is not None and P.under: out.append(pill_at(r05(box.cx - P.cw_pill / 2), box.y + P.pill_y + counter_h(S) / 2))
    elif P.c is not None:
        cap = P.size * shapes.CAP_H
        out.append(pill_at(wb.x1 + P.gap, box.y + P.block_y + (P.lh - cap) / 2 + cap / 2))
    if P.rule:
        rw = min(box.w, S.head_rule_w)
        out.append(rule_diamond(S, Box(box.cx - rw / 2, box.y + P.rule_y - S.pip / 2, rw, S.pip), name=f'{name} rule'))
    return out


def head(S, box, w, **kw):
    return _head(S, box, w, **kw)
head.__doc__ = _head.__doc__


# ------------------------------------------------------------------ the choice card and its pieces (RULINGS-G2 G2R-13 point 28)
WELL_ASPECT = 564 / 540         # the kit's art well is one fixed piece (parts/parts.json, `well.art`)


def well_w(S, h):
    """The width of the art well drawn h high (the kit's piece keeps its own shape)."""
    return r05(h * WELL_ASPECT)


def well(S, box, art=None, *, name='well'):
    """A picture in the kit's art well: the well in its own shape inside the box, the picture inside its rim.
    Returns the elements; .b is the well's box."""
    a = _own_shape('well.art', box); g = Els_([part(a, 'well.art', name=f'{name} well')])
    if art: g.append(picture(a.inset(2), art, name=f'{name} art', fit='contain'))
    g.b = a
    return g


def kind_pill_h(S):
    """The height of the small pill that names a thing's kind or material under its name (Steel)."""
    return badge_h(S)


def kind_pill(S, box, w, *, align='center', valign='center', name=None):
    """The kind or material of a thing on a small pill under its name (Steel, Fire). As wide as its word; the box
    is its room. K: the painted pill is pale steel on parchment; the kit has none, the iron badge stands in."""
    e = badge(S, box, w, align=align, valign=valign, name=name or f'kind {words(w).text}')
    e['note'] = 'STAND-IN: badge iron for the pale kind pill of the painted card (G2R-13 point 28)'
    return e


def riding_w(S, badges):
    """The width a row of riding badges takes. badges: a list of (words, gold)."""
    return sum(_badge_w(S, *_bt(b)) for b in badges) + (S.pad_s / 2) * (len(badges) - 1) if badges else 0


def riding_over(S):
    """How far riding badges stand above the edge they ride: half their height. Leave that much over the thing."""
    return r05(badge_h(S) / 2 + 0.249)


def riding_fits(S, width, badges):
    """True when the badges ride an edge `width` long in one row. Where they do not (a larger Text size), they go
    back inside the thing as a row over its name: that is no stop (G2R-13 point 28)."""
    return riding_w(S, badges) <= width + TOL


def riding(S, edge, badges, *, align='center', name='badges'):
    """Badges riding a top edge, half above it. edge: a box whose top is the edge and whose x and width are the
    room along it. Ask riding_fits() first. Returns the elements; .over (pt above the edge), .free (the room the
    badges leave on the edge at their right, a box as high as a badge: a free corner)."""
    tot = riding_w(S, badges); bh = badge_h(S)
    if tot > edge.w + TOL: raise LayoutError(f'{name}: {tot:g} pt of badges do not ride an edge of {edge.w:g} pt: ask w.riding_fits() and lay them inside')
    x = edge.x if align == 'left' else edge.x1 - tot if align == 'right' else r05(edge.cx - tot / 2); y = edge.y - bh / 2
    g = Els_()
    for bw, gold, ic in map(_bt, badges):
        wd = _badge_w(S, bw, gold, ic); g.append(badge(S, Box(x, y, wd, bh), bw, gold=gold, icon=ic)); x += wd + S.pad_s / 2
    g.over = riding_over(S); g.free = Box(x, y, max(0, edge.x1 - x), bh)
    return g


def stat_lines_h(S, width, items, role='small'):
    """The height of a list of stat lines in that width: each in `small` Bold, at a pitch of shapes.LIST_PITCH."""
    return sum(ln.h(S, width) for ln in _stat_ls(items, role))


def _stat_ls(items, role='small'):
    out = []
    for x in items:
        if x is None: continue
        if not isinstance(x, L): x = L(x, role, tone='bold', lines=2)
        if x.pitch is None: x.pitch = shapes.LIST_PITCH
        out.append(x)
    return out


def stat_lines(S, box, items, *, on='parchment', align='left', valign='center', role='small', name='stats'):
    """A list of stat lines (Damage +17%): `small` Bold at a pitch of 1.1, one under the other as one block in the
    box (G2R-13 points 10 and 28). items: words, or L(...) for a line of another tone. Ask stat_lines_h() first."""
    ls = _stat_ls(items, role)
    rows = [(ln.h(S, box.w), lambda b, ln=ln, i=i: ln.make(S, b, on=on, align=align, name=f'{name} {i + 1}')) for i, ln in enumerate(ls)]
    if sum(h for h, _ in rows) > box.h + 0.5: raise LayoutError(f'{name}: the lines need {sum(h for h, _ in rows):g} pt and the box is {box.h:g} pt high: ask w.stat_lines_h()')
    return _stack(S, box, rows, valign=valign)


def _foot_items(foot):
    """A foot's items as (L, [pictures], [carried]): words or L(...), or (picture or pictures, words) or
    (picture or pictures, words, carried or a list of them)."""
    if foot is None: return []
    if isinstance(foot, (L, Words)) or not isinstance(foot, (list, tuple)): foot = [foot]
    elif len(foot) in (2, 3) and isinstance(foot[0], str) and isinstance(foot[1], (L, Words)): foot = [foot]
    out = []
    for it in foot:
        arts, car = [], []
        if isinstance(it, (list, tuple)):
            a = it[0]; arts = [a] if isinstance(a, str) else list(a); ln = it[1]
            c = it[2] if len(it) > 2 else False; car = [c] * len(arts) if isinstance(c, bool) else list(c)
        else: ln = it
        ln = ln if isinstance(ln, L) else L(ln, 'fine', tone='bold', lines=2)
        if ln.pitch is None: ln.pitch = shapes.LIST_PITCH
        out.append((ln, arts, car))
    if len(out) > 2: raise LayoutError('a card foot holds two items at most (G2R-13 point 28)')
    return out


FOOT_AIR = 0.75         # PROPOSAL: a foot's hairline stands a quarter of S.pad_s under the card's body, the foot's items half of S.pad_s under the hairline


def _foot_plan(S, width, foot):
    """(height, across, items): two items stand side by side where each holds on one line, else one under the other."""
    its = _foot_items(foot)
    if not its: return 0, False, its
    def lead(arts): return len(arts) * (S.foot_art + S.pad_s / 2)
    across = len(its) == 2 and sum(lead(a) + ln.width(S) for ln, a, _ in its) + 2 * S.pad_s + 1 <= width + TOL
    if across: h = max(max(ln.h(S, ln.width(S)), S.foot_art if a else 0) for ln, a, _ in its)
    else: h = sum(max(ln.h(S, width - lead(a)), S.foot_art if a else 0) for ln, a, _ in its) + (S.pad_s / 4) * (len(its) - 1)
    return r05(h + FOOT_AIR * S.pad_s + 0.249), across, its


def _foot_words(S, ln, room, on, centred=False):
    """(the widest line of a foot line's words as they are laid in `room`, the words' box width where it is cut
    for G2R-13 point 41, else None). centred: the tool keeps the last two words of a centred paragraph together
    by itself, so the width is that of the paired lines and nothing is cut. Set left, the tool does not: where
    the last word would stand alone on the second line, the words' box is laid as wide as the paired lines ask
    and the browser then breaks there by itself. The cut is taken only where the measure says the break comes
    out so and the key's widest fill still holds in its lines."""
    try: st = ln.style or style_for(ln.role, on, ln.tone)
    except LayoutError: st = None
    ms = _ms(st or _rs(ln.role)); size = S.drawn(ln.role); t = ln.w.text
    def flat(ls): return [' '.join(x.replace('\u00a0', ' ').split()) for x in ls]
    if centred: return min(room, math.ceil(max(measure.line_widths(t, ms, size, room, pair_last=True))) + 2), None
    ww = min(room, math.ceil(max(measure.line_widths(t, ms, size, room))) + 2)
    nat = flat(measure.wrap(t, ms, size, room))
    if len(nat) < 2 or ln.icon: return ww, None
    pair = flat(measure.wrap(t, ms, size, room, pair_last=True))
    if pair == nat: return ww, None
    cut = min(room, math.ceil(max(measure.line_widths(t, ms, size, room, pair_last=True))) + 2)
    if flat(measure.wrap(t, ms, size, cut)) != pair or not ln.word_fits(S, cut) or ln.need(S, cut) > ln.n(S, room): return ww, None
    return cut, cut


def card_foot_h(S, width, foot):
    """The height a card's foot takes in that width (its hairline and the air round it are in it)."""
    return _foot_plan(S, width, foot)[0]


def card_foot(S, box, foot, *, on='parchment', align='center', name='foot'):
    """A card's foot: a hairline, and under it one or two items, each a line in `fine` Bold, with a small picture
    or pictures before it where given (a carried one bears a tick). Two items stand side by side with a short
    hairline between them where each holds on one line; else one under the other.
    foot: words or L(...); or (picture, words) or (picture, words, carried); or a list of two of those.
    align (P2C-56 (b): the foot lines follow the card's other lines): 'left': each line starts on the box's left
    edge, its picture first (the phones' cards: the box is the stat lines' column); 'center': each line with its
    pictures is one group, centred by the width its words take as they are laid (the tall card): the words are
    a centred paragraph in the whole room at the pictures' right (so the key's longest value has that room too),
    and the pictures stand before its widest line. A foot line on two lines does not leave its last word alone
    (G2R-13 point 41), set left or centred.
    w.choice_card() passes the align of its form. The box's height is card_foot_h(S, box.w, foot)."""
    if align not in ('left', 'center'): raise LayoutError(f"card_foot align is 'left' or 'center', not {align!r}")
    h, across, its = _foot_plan(S, box.w, foot); g = Els_()
    if not its: return g
    air = FOOT_AIR * S.pad_s
    g.append(rule(S, Box(box.x, box.y + S.pad_s / 4 - 0.5, box.w, 1), name=f'{name} rule'))
    room = Box(box.x, box.y + air, box.w, h - air)
    def item(b, i, ln, arts, car, align):
        x = b.x; lw = len(arts) * (S.foot_art + S.pad_s / 2); wb = None; al = 'left'
        if align == 'center' and not ln.icon:       # a line of its own, centred: by the words as they are laid, not by their width on one line
            ww, _ = _foot_words(S, ln, b.w - lw, on, centred=True)
            x = r05(b.cx - (lw + ww) / 2); wb = Box(b.x + lw, b.y, b.w - lw, b.h); al = 'center'
        elif align == 'center':
            x = r05(b.cx - min(b.w, lw + ln.width(S)) / 2)
        elif align == 'left':
            _, cut = _foot_words(S, ln, b.w - lw, on)
            if cut: wb = Box(b.x + lw, b.y, cut, b.h)
        for j, a in enumerate(arts):
            ab = Box(x, b.cy - S.foot_art / 2, S.foot_art, S.foot_art)
            g.append(picture(ab, a, name=f'{name} {i + 1} picture {j + 1}', fit='contain'))
            if j < len(car) and car[j]:
                t = r05(S.foot_art / 2)
                g.append(el(Box(ab.x1 - t * 0.75, ab.y1 - t * 0.75, t, t), f'{name} {i + 1} carried {j + 1}', icon=icon_id('tick'), icon_h=t))
            x += S.foot_art + S.pad_s / 2
        g.append(ln.make(S, wb or Box(x, b.y, b.x1 - x, b.h), on=on, align=al, name=f'{name} {i + 1}'))
    if across:
        ws = [len(a) * (S.foot_art + S.pad_s / 2) + ln.width(S) for ln, a, _ in its]
        free = 0 if align == 'left' else (box.w - sum(ws) - 2 * S.pad_s - 1) / 2; x = box.x + free / 2
        for i, (ln, a, c) in enumerate(its):
            item(Box(x, room.y, ws[i], room.h), i, ln, a, c, None); x += ws[i] + S.pad_s
            if i == 0: g.append(rule(S, Box(x, room.y + 1, 1, room.h - 2), across=False, name=f'{name} between')); x += 1 + S.pad_s + free
    else:
        y = room.y
        for i, (ln, a, c) in enumerate(its):
            ih = max(ln.h(S, box.w - len(a) * (S.foot_art + S.pad_s / 2)), S.foot_art if a else 0)
            item(Box(box.x, y, box.w, ih), i, ln, a, c, align); y += ih + S.pad_s / 4
    g.b = Box(box.x, box.y, box.w, h)
    return g


CHOICE_AIR = (0.5, 0.25)    # G2R-13 correction 14 (f): a choice card's words stand this share of S.pad_s inside the frame's band at the sides (4 pt) and at the top and the foot (2 pt)
CHOICE_FORMS = ('across', 'columns', 'tall', 'pane')


def choice_form(S, form=None):
    """The form a choice card takes on this shape where none is given: 'across' on the upright phone (two columns:
    third corrections list, point 20 (b)), 'columns' elsewhere (the sideways phone's row: point 20 (g)). 'tall' is
    asked for (cards side by side on iPad and computer). 'pane' is choice_pane()'s."""
    if form is None: return 'across' if S.name == 'upright_phone' else 'columns'
    if form not in CHOICE_FORMS: raise LayoutError(f'a choice card form: one of {CHOICE_FORMS}')
    return form


def choice_in(S, frame='default', among=None):
    """(sides, top and foot): from a choice card's edge to its words: the band every Card Frame is drawn with
    on a choice card (S.card_band: 6 pt on the phones, 8 on the iPad, 12 px on the computer; third corrections
    list, point 20 (a)) and CHOICE_AIR of S.pad_s (4 pt at the sides, 2 at the top and the foot on the phones).
    The same for every frame: a bought frame changes the look, never the card's size. frame, among: not read."""
    band = S.card_band
    return r05(band + CHOICE_AIR[0] * S.pad_s + 0.249), r05(band + CHOICE_AIR[1] * S.pad_s + 0.249)


def choice_slice(S, pid):
    """The `slice_pt` a choice card's frame is drawn with, so the band the eye sees is S.card_band: the piece's
    own slice times S.card_band over its own band (band_pt, read on the kit's piece). None for a piece with no band."""
    band = band_pt(pid); own = (_KIT.get(pid) or {}).get('slice_pt')            # band_pt first: it loads the kit
    return round(own * S.card_band / band, 3) if own and band else None


def _name_line(S, nm, kw_, width):
    """A name with its kind pill at its line's right end, in `width`: the name on one line where it holds beside
    the pill, else on two (LR316), the pill at the right end of its last line (point 20 (b)). .w, .name_h the
    name's box; .name_y its top; .pill_cy the pill's middle; .h the whole line's height."""
    ph = kind_pill_h(S) if kw_ else 0; gk = S.pad_s / 2 if kw_ else 0
    if nm is None: return SimpleNamespace(w=0, name_h=0, name_y=0, pill_cy=ph / 2, h=ph, lines=0)
    w1 = max(1, width - kw_ - gk); n = nm.n(S, w1); nh = nm.h(S, w1); lh = nh / n
    if n == 1: h = max(nh, ph); return SimpleNamespace(w=w1, name_h=nh, name_y=(h - nh) / 2, pill_cy=h / 2, h=h, lines=1)
    cy = nh - lh / 2
    return SimpleNamespace(w=w1, name_h=nh, name_y=0, pill_cy=cy, h=max(nh, cy + ph / 2), lines=n)


def _cap_top(S, role, line_h):
    """How far under its line's top a capital's top stands, in pt: Chromium centres the face's own ascent and
    descent on the line; the capital's top is the face's capital height under its ascent. Read on the font."""
    st = _ms(_rs(role)); size = S.drawn(role)
    try:
        t, _ = measure._tt(measure._style(st)['font']); u = t['head'].unitsPerEm; o = t['OS/2']
        return line_h / 2 - (o.sTypoAscender - o.sTypoDescender) / 2 * size / u + (o.sTypoAscender - o.sCapHeight) * size / u
    except Exception: return (line_h - measure.cap_height(st, size)) / 2


def _choice_plan(S, width, c, art=None, form=None):
    """How a choice card lays its face in that width. c: a dict of what choice_card() takes."""
    form = choice_form(S, form or c.get('form')); tall = form == 'tall'; pane = form == 'pane'; opn = c.get('open')
    if opn not in (None, True, False): raise LayoutError('open= on a choice card: None (the whole card of its form), False (closed) or True (the open one of a hand shown one open)')
    frame = c.get('frame', 'default'); cx, cy = choice_in(S, frame, c.get('among')); iw = width - 2 * cx
    P = SimpleNamespace(cx=cx, cy=cy, iw=iw, tall=tall, form=form, beside=False, items=None, open=opn, top_h=0)
    badges = _card_badges(c.get('badges')); P.badges = badges
    air = c.get('badge_air'); P.badge_air = S.badge_air if air is None else air
    # corner_w: room kept free at the right end of the top edge (a key cap; the pressed tool's icon). The badges stay
    # centred on the card where the corner then holds it; else they are centred on the edge less the corner and
    # S.pad_s; where they do not ride that shorter edge they go inside, and the whole edge is free.
    cw_ = c.get('corner_w') or 0; P.corner_w = cw_; P.edge_w = iw
    if badges and cw_ and (iw - riding_w(S, badges)) / 2 < cw_ - TOL: P.edge_w = max(0, iw - cw_ - S.pad_s)
    P.rides = bool(badges) and riding_fits(S, P.edge_w, badges)
    P.corner_h = S.grown(S.cap_h, 'fine')
    P.over = max(riding_over(S) if P.rides else 0, r05(P.corner_h / 2 + 0.249) if cw_ else 0)
    a = art if art is not None else c.get('art_size') or S.card_well
    P.art = a if c.get('art') else 0; P.art_w = well_w(S, a) if c.get('art') else 0
    nm = c.get('name'); role = c.get('name_role')
    def nml(r): return nm if isinstance(nm, L) or nm is None else L(nm, r, lines=2, pitch=1.0)
    def lift(r, pill_top=None):
        """How far under the frame's inner top the name's line must start, so that the capitals of its first line
        stand P.badge_air under the riding badges' feet (24 (c)); pill_top: the kind pill's top in that line, where
        the pill stands under the badges."""
        if not P.rides or nm is None: return 0
        n = nml(r); foot_ = badge_h(S) - riding_over(S) + P.badge_air - cy
        need_ = foot_ - _cap_top(S, n.role, n.h(S, 10 ** 6))
        if pill_top is not None: need_ = max(need_, foot_ - pill_top)
        return max(0, r05(need_ + 0.249))
    P.stats = _stat_ls(c.get('stats') or ()); d = c.get('desc')
    P.desc = None if d is None else (d if isinstance(d, L) else L(d, 'small', lines=3, pitch=shapes.LIST_PITCH))
    if len(P.stats) > 5: raise LayoutError('a choice card holds five stat lines at most (G2R-13 point 28)')
    rw = c.get('rank_words'); P.rw = None if rw is None else (rw if isinstance(rw, L) else L(rw, 'small', tone='bold', pitch=shapes.LIST_PITCH))
    P.rank = c.get('rank'); P.kind = c.get('kind')
    side = bool(P.stats or P.desc); g = S.pad_s / 4; P.g = g
    kw_ = _badge_w(S, P.kind) if P.kind is not None else 0; P.kind_w = kw_
    def word_w(ln, r=None):         # the widest single word of a line: under it the line cannot be laid
        return max(measure.widest(x.text, _ms(st or _rs(ln.role)), S.drawn(ln.role), 1) for st in ln._sts() for x in ln._far(S, st)) + 2
    def mid_need(r, name=True):
        n = nml(r)
        return max(word_w(n) if (n and name) else 0, pips_w(S, P.rank[1], large=True) if P.rank else 0,
                   kw_ if name else 0, P.rw.width(S) if P.rw else 0)
    one = max([ln.width(S) for ln in P.stats] + [0]); least = max([word_w(ln) for ln in P.stats] + [word_w(P.desc) if P.desc else 0, 0])
    sw = c.get('side_w'); P.name_w = 0
    if tall and opn is not False:
        # as painted on the iPad and the computer (UI58-2_m1, UI58-1_m1; asked by the Level up writer): the picture
        # at the left, the name's column at its right; where a word of the name is wider than that room at `name`
        # too, the picture stands over the name
        P.side_w = P.room2 = iw; P.mid_need = 0
        room = iw - (P.art_w + S.pad_s if P.art else 0)
        r = role or next((x for x in ('name_l', 'name') if mid_need(x) <= room + TOL), None)
        P.beside = bool(P.art) and r is not None and mid_need(r) <= room + TOL
        if P.beside: P.role = r; P.mid_w = room
        else: P.mid_w = iw; P.role = role or ('name_l' if mid_need('name_l') <= iw + TOL else 'name')
        nm = nml(P.role); P.nm = nm
        rows = []
        if badges and not P.rides: rows.append(('badges', _badge_flow(S, badges, P.name_w or P.mid_w)[1] + g))
        if nm: rows.append(('name', nm.h(S, P.mid_w)))
        if P.kind is not None: rows.append(('kind', kind_pill_h(S) + g))
        if P.rw: rows.append(('rank words', P.rw.h(S, P.mid_w)))
        if P.rank: rows.append(('rank', S.pip_l + g))
        P.rows = rows; P.mid_h = sum(h for _, h in rows)
        P.side_h = (P.desc.h(S, P.side_w) + (g if P.stats else 0) if P.desc else 0) + sum(ln.h(S, P.side_w) for ln in P.stats)
        P.top_h = max(P.art, P.mid_h + 2 * lift(P.role)) if P.beside else P.art + (S.pad_s / 2 if P.art else 0) + P.mid_h
        P.top_h = max(P.top_h, c.get('head_h') or 0)                 # P2C-33: the hand's one head height
        body = P.top_h + (S.pad_s + 1 + P.side_h if side else 0)
        P.foot_h, _, _ = _foot_plan(S, iw, c.get('foot'))
        if P.foot_h: P.foot_h = max(P.foot_h, c.get('foot_h') or 0)   # and its one foot height: the two rules of every card stand level
        P.body = body; P.h = r05(max(S.row_min, 2 * cy + body + P.foot_h) + 0.249)
        return P

    # ---- the phones' forms (third corrections list, point 20 (b), (g)) and the hand shown one open (fourth
    # list, point 22 (c), (d)). Every piece is planned here as (what, x, y, w, h, more), from the top left of the
    # room inside the frame; choice_card() only draws them, so a closed card and the top of an open one are one code.
    items = []; P.items = items; pw_ = pips_w(S, P.rank[1], large=True) if P.rank else 0; hair = S.pad_s + 1
    def kgap(): return kw_ + S.pad_s / 2 if kw_ else 0
    def pick_role(room):
        """`name_l`, or `name` where a word of the name is wider than its room beside the pill (LR316)."""
        if role: return role
        return 'name_l' if (nm is None or word_w(nml('name_l')) <= room - kgap() + TOL) else 'name'
    def name_col(width_, x, y):
        """The badges that do not ride (a row over the name) and the name's line: -> the height they take."""
        y0 = y; n = P.nm
        if badges and not P.rides:
            bh = _badge_flow(S, badges, width_)[1]; items.append(('badges', x, y, width_, bh, None)); y += bh + g
        if n or kw_:
            nl = _name_line(S, n, kw_, width_)
            if n: items.append(('name', x, y + nl.name_y, nl.w, nl.name_h, None))
            if kw_: items.append(('kind', x + width_ - kw_, y + nl.pill_cy - kind_pill_h(S) / 2, kw_, kind_pill_h(S), None))
            y += nl.h + g
        return y - y0
    def lines_h(width_): return (P.desc.h(S, width_) + (g if P.stats else 0) if P.desc else 0) + sum(ln.h(S, width_) for ln in P.stats)
    def lines_at(width_, x, y, align='left'):
        if P.desc:
            dh = P.desc.h(S, width_); items.append(('desc', x, y, width_, dh, align)); y += dh + (g if P.stats else 0)
        for i, ln in enumerate(P.stats):
            lh = ln.h(S, width_); items.append(('stat', x, y, width_, lh, (i, align))); y += lh
    def shift(i0, dx, dy, i1=None):
        for i in range(i0, len(items) if i1 is None else i1):
            k, x, y, w_, h_, m = items[i]; items[i] = (k, x + dx, y + dy, w_, h_, m)
    def pill_under(x, w_, width_):
        """The kind pill's top in the name's line where the pill stands under the riding badges (x: its left edge
        from the frame's inner left); None where it stands clear of them or there is none."""
        if not (kw_ and P.rides): return None
        bw_ = riding_w(S, badges); b0 = (P.edge_w - bw_) / 2 - S.pad_s / 2
        if x + w_ <= b0 or x >= b0 + bw_ + S.pad_s: return None
        nl = _name_line(S, P.nm, kw_, width_)
        return nl.pill_cy - kind_pill_h(S) / 2
    P.side_w = 0; P.mid_w = iw; P.room2 = iw; P.mid_need = 0; foot = c.get('foot'); P.foot_h = 0

    if pane:
        # the stat lines and the foot lines of the choice in focus, no picture and no name (point 22 (d))
        P.role = role or 'name_l'; P.nm = None; P.side_w = iw
        sh = lines_h(iw); lines_at(iw, 0, 0); fh = _foot_plan(S, iw, foot)[0]
        if fh: items.append(('foot', 0, sh, iw, fh, None))
        body = sh + fh
    elif opn is not None:
        # closed: the picture at the left; the name with its pill; under the name the rank words and the pips on one
        # line (on two where the line does not hold both). open: the same, a hairline, then the stat lines and the
        # foot lines over the card's whole inner width (point 22 (c))
        x0 = P.art_w + S.pad_s if P.art else 0; cw = iw - x0
        P.role = pick_role(cw); P.nm = nml(P.role); P.name_w = cw - kgap(); P.mid_w = cw
        colh = name_col(cw, x0, 0)
        rww = min(cw, P.rw.width(S)) if P.rw else 0
        if P.rw or P.rank:
            if rww + (S.pad_s if rww and pw_ else 0) + pw_ <= cw + TOL:
                rwh = P.rw.h(S, rww) if P.rw else 0; rh = max(rwh, S.pip_l if P.rank else 0)
                if P.rw: items.append(('rank words', x0, colh + (rh - rwh) / 2, rww, rwh, 'left'))
                if P.rank: items.append(('rank', x0 + rww + (S.pad_s if rww else 0), colh + (rh - S.pip_l) / 2, pw_, S.pip_l, 'left'))
            else:
                rwh = P.rw.h(S, cw); rh = rwh + g + S.pip_l
                items.append(('rank words', x0, colh, cw, rwh, 'left')); items.append(('rank', x0, colh + rwh + g, pw_, S.pip_l, 'left'))
            colh += rh
        elif colh: colh -= g
        up = lift(P.role, pill_under(x0 + cw - kw_, kw_, cw)); th = max(P.art, colh + up); shift(0, 0, max(up, (th - colh) / 2))
        if P.art: items.append(('well', 0, (th - P.art) / 2, P.art_w, P.art, None))
        P.top_h = th; body = th
        if opn:
            P.side_w = iw
            if side:
                items.append(('hrule', 0, body, iw, hair, None)); body += hair
                lines_at(iw, 0, body); body += lines_h(iw)
            fh = _foot_plan(S, iw, foot)[0]
            if fh: items.append(('foot', 0, body, iw, fh, None)); body += fh
    elif form == 'across':
        # two columns with a hairline between them (point 20 (b)). Left: the picture in its well, the rank words,
        # the pips. Right: the name on one line with the kind pill at that line's right end, the stat lines each on
        # one line, and under a hairline the foot line or lines
        rww = P.rw.width(S) if P.rw else 0
        lw = max(P.art_w, pw_, rww); x1 = lw + hair if lw else 0; rwid = iw - x1
        P.role = pick_role(rwid); P.nm = nml(P.role); P.name_w = rwid - kgap()
        ly = 0; i0 = len(items)
        if P.art: items.append(('well', (lw - P.art_w) / 2, 0, P.art_w, P.art, None)); ly += P.art + (S.pad_s / 2 if (P.rw or P.rank) else 0)
        if P.rw: rwh = P.rw.h(S, lw); items.append(('rank words', 0, ly, lw, rwh, 'center')); ly += rwh + (g if P.rank else 0)
        if P.rank: items.append(('rank', (lw - pw_) / 2, ly, pw_, S.pip_l, 'left')); ly += S.pip_l
        i1 = len(items)
        ry = name_col(rwid, x1, 0); sh = lines_h(rwid); lines_at(rwid, x1, ry); ry += sh
        fh = _foot_plan(S, rwid, foot)[0]
        if not side and not fh and ry: ry -= g
        up = lift(P.role, pill_under(x1 + rwid - kw_, kw_, rwid)); body = max(ly, up + ry + fh)
        shift(i0, 0, (body - ly) / 2, i1); shift(i1, 0, max(up, (body - fh - ry) / 2 if not fh else 0))
        if fh: items.append(('foot', x1, body - fh, rwid, fh, None))
        if lw: items.append(('vrule', lw, 0, hair, body, None))
        P.side_w = rwid if side else 0; P.mid_w = lw; P.room2 = rwid
    else:
        # the sideways phone's row (point 20 (g)): the picture in its well | the name with the pill at its line's
        # right end, the foot line or lines under it | the rank words over the pips | a hairline | the stat lines
        x0 = P.art_w + S.pad_s if P.art else 0
        rkw = max(pw_, P.rw.width(S) if P.rw else 0)
        room2 = iw - x0 - (S.pad_s + rkw if rkw else 0) - (hair if side else 0)          # the name's column and the stat column share it
        def name_need(r): return (word_w(nml(r)) if nm is not None else 0) + kgap()
        def side_for(r):
            if not side: return 0
            if sw is not None: return min(sw, room2)
            want = max(one, least) if P.stats else r05(room2 * CARD_SIDE)
            return max(least, min(want, room2 - name_need(r)))
        if role: P.role = role
        else: P.role = next((r for r in ('name_l', 'name') if name_need(r) + side_for(r) <= room2 + TOL), 'name')
        swd = r05(side_for(P.role)); nw = room2 - swd
        P.nm = nml(P.role); P.name_w = nw - kgap(); P.side_w = swd; P.mid_w = nw; P.room2 = room2; P.mid_need = name_need(P.role)
        i0 = len(items); nh = name_col(nw, x0, 0); fh = _foot_plan(S, nw, foot)[0]
        if fh: items.append(('foot', x0, nh, nw, fh, None))
        elif nh: nh -= g
        nh += fh; i1 = len(items)
        xr = x0 + nw + S.pad_s; ry = 0
        if P.rw: rwh = P.rw.h(S, rkw); items.append(('rank words', xr, 0, rkw, rwh, 'center')); ry += rwh + (g if P.rank else 0)
        if P.rank: items.append(('rank', xr + (rkw - pw_) / 2, ry, pw_, S.pip_l, 'left')); ry += S.pip_l
        i2 = len(items); sh = lines_h(swd) if side else 0
        if side: lines_at(swd, iw - swd, 0)
        i3 = len(items)
        up = lift(P.role, pill_under(x0 + nw - kw_, kw_, nw)); body = max(P.art, nh + up, ry, sh)
        shift(i0, 0, max(up, (body - nh) / 2), i1); shift(i1, 0, (body - ry) / 2, i2); shift(i2, 0, (body - sh) / 2, i3)
        if P.art: items.append(('well', 0, (body - P.art) / 2, P.art_w, P.art, None))
        if side: items.append(('vrule', iw - swd - hair, S.pad_s / 2, hair, body - S.pad_s, None))
    P.body = body; P.h = r05(max(S.row_min if not pane else 0, 2 * cy + body) + 0.249)
    return P


def choice_card_h(S, width, c=None, *, art=None, form=None, **kw):
    """The height a choice card needs in that width, and what it leaves over its top edge: .h, .over (the riding
    badges' half), .rides (False where the badges went back inside), .side_w, .name_role, .form, .top_h (the
    closed part's height inside the frame, with open=). c: a dict of what choice_card() takes, or give the same
    as arguments. art: the well's height (S.card_well if not given)."""
    P = _choice_plan(S, width, dict(c or {}, **kw), art, form)
    return SimpleNamespace(h=P.h, over=P.over, rides=P.rides, side_w=P.side_w, mid_w=P.mid_w, name_role=P.role, form=P.form,
                           beside=getattr(P, 'beside', False), top_h=P.top_h)


def choice_card_w(S, c=None, *, art=None, least=False, **kw):
    """The width a CLOSED choice card needs with its name on one line beside its pill, and its rank words and pips
    on one line (the list of a hand shown one open on a wide shape: fourth corrections list, point 22 (d)).
    least=True: the least width a closed card can take: the name on two lines where it must (its widest word
    beside the pill), the rank words and the pips still on one line. A screen that fixes its list's width per
    Text size checks it against this. c: a dict of what choice_card() takes; art: the well's height."""
    c = dict(c or {}, **kw); cx, _ = choice_in(S, c.get('frame', 'default'))
    a = art if art is not None else c.get('art_size') or S.card_well
    x0 = well_w(S, a) + S.pad_s if c.get('art') else 0; nm = c.get('name'); r = c.get('name_role') or 'name_l'
    n = nm if isinstance(nm, L) or nm is None else L(nm, r, lines=2, pitch=1.0)
    kw_ = _badge_w(S, c['kind']) if c.get('kind') is not None else 0
    rw = c.get('rank_words'); rw = None if rw is None else (rw if isinstance(rw, L) else L(rw, 'small', tone='bold', pitch=shapes.LIST_PITCH))
    pw_ = pips_w(S, c['rank'][1], large=True) if c.get('rank') else 0; rww = rw.width(S) if rw else 0
    nw_ = 0 if n is None else n.width(S)
    if n is not None and least:
        nw_ = max(measure.widest(x.text, _ms(st or _rs(n.role)), S.drawn(n.role), 1) for st in n._sts() for x in n._far(S, st)) + 2
    need_ = max(nw_ + (kw_ + S.pad_s / 2 if kw_ else 0), rww + (S.pad_s if rww and pw_ else 0) + pw_)
    return r05(2 * cx + x0 + need_ + 0.499)


def choice_pane_h(S, width, c=None, **kw):
    """The height choice_pane() needs in that width. c: a dict with stats, desc, foot (other keys are not read)."""
    c = dict(c or {}, **kw)
    return _choice_plan(S, width, dict(stats=c.get('stats'), desc=c.get('desc'), foot=c.get('foot'), frame=c.get('frame', 'default')), None, 'pane').h


def choice_pane(S, box, *, stats=(), desc=None, foot=None, frame='default', label=None):
    """The pane of a hand shown one open on the sideways phone (fourth corrections list, point 22 (d)): the stat
    lines and the foot lines of the choice in focus, no picture and no name, on the card's ground with the chosen
    rim (the row in focus wears state='selected'; the two read as one). Not a control. The words stand at its top;
    the box may be higher than choice_pane_h() (as high as the hand)."""
    return choice_card(S, box, stats=stats, desc=desc, foot=foot, frame=frame, form='pane', state='selected', tapped=False,
                       label=label or 'pane')


def choice_card(S, box, *, name=None, art=None, kind=None, rank=None, rank_words=None, stats=(), desc=None, foot=None, badges=(),
                form=None, side_w=None, name_role=None, art_size=None, frame='default', among=None, state=None, focus=False,
                tapped=True, label=None, corner_w=None, open=None, badge_air=None, head_h=None, foot_h=None):
    """The choice card of a run (Level up, Chest, a pick): RULINGS-G2 G2R-13 point 28, correction 14, the third
    corrections list's point 20 and the fourth's point 22.
    name; art: the picture, in its well; kind: words on a small pill (Steel); rank_words: a line by the pips
    (`Rank 2 to 3`, `New`); rank=(filled, of): large pips; stats: up to five stat lines in `small` Bold at a pitch
    of 1.1; desc: a description over the stat lines; foot: one or two foot items under a hairline (card_foot());
    badges: a list of (words, state) or (words, state, icon) riding the card's top edge, half above it (.over, in
    pt: leave that much over the card). state False: a kind (Weapon, Relic): the dark plate, a cream word. True: a
    state (Mutation, Evolve Ready, New): the same dark plate with the word in gold, its icon before the word.
    'face': the gold face with a dark word, kept for `Evolution` (fourth corrections list, 24 (b)). Where the
    badges are wider than the edge (a larger Text size) they stand inside as a row over the name: no stop.
    badge_air: from the riding badges' feet to the capitals of the name, in pt: S.badge_air (8) where the hand
    holds with it, else S.badge_air_min (2); one value for all the cards of a hand, and the first thing a hand
    gives up (24 (c)). choice_fit() tries both and gives the one it took; not given: S.badge_air.
    form (choice_form(S): one form for every card of every hand of a shape):
      'across' (the upright phone, point 20 (b)): two columns with a hairline between. Left, as wide as the well,
        the pips and the rank words ask (78 pt at 100%): the well, the rank words, the pips. Right: the name in
        `name_l` on one line with the kind pill at that line's right end (two lines where it must, the pill at
        the right end of the last), the stat lines each on one line where they hold, and under a hairline the
        foot line or lines.
      'columns' (the sideways phone, point 20 (g)): a row: the well | the name with the pill at its line's
        right end, the foot line or lines under it | the rank words over the pips | a hairline | the stat lines
        (side_w wide: not given, as wide as the widest line asks where the name's column still holds its name).
      'tall' (cards side by side on iPad and computer, as painted): the well at the left, the name's column
        (name, kind pill, rank words, pips, centred) at its right; under them a hairline and the stat lines,
        centred. Where a word of the name is wider than the room beside the well even in `name`, the well
        stands over the name's column.
    open (a hand shown one open, point 22 (c), (d); fixed per shape and Text size by its screen, never per hand):
      None: the whole card of its form. False: closed: the well at the left; the name with its pill; under the
      name the rank words and the pips on one line (two where it does not hold both); no stat and no foot
      lines (give them or not: they are not drawn). True: the same top, standing where the closed one's does,
      then a hairline, the stat lines and the foot lines over the card's whole inner width ('tall': the tall
      card whole). choice_card_w() gives a closed card's least width; choice_pane() the pane of two halves.
    side_w: the stat column's width in pt ('columns'). name_role: 'name_l' or 'name' for the whole hand: a name
    falls to `name` only where a word of it is wider than its room. choice_fit(face='choice') gives both and the
    well's height (art_size; S.card_well), so the cards of a hand agree.
    state: a state or a list ('selected', 'dimmed', 'disabled'); 'selected' is the chosen rim. focus=True: the ring.
    The words stand choice_in(S) inside the card's edge. .inner the room inside the frame; .over; .rides;
    .corner a free box on the top edge: at the badges' right, or the whole edge where no badge rides it; .well
    the well's box; .top the closed part's box (with open=).
    head_h, foot_h (the tall card, P2C-33): cards read across share the height of their head (picture, name, rank)
    and of their foot, so the two rules of every card stand level; choice_fit(across=True) gives both in .kw.
    corner_w: pt kept free at the right end of the top edge for a thing of the screen's own (a key cap, the pressed
    tool's icon). The badges stay centred on the card where the corner then holds corner_w; else they are centred
    on the edge less corner_w and S.pad_s; where they do not ride that shorter edge they go inside as the row
    over the name. .corner is then the edge's right end, corner_w wide and a cap high (S.cap_h, grown), centred
    on the edge; .over is at least half of that. Give choice_card_h() and choice_fit() the same corner_w."""
    c = dict(name=name, art=art, kind=kind, rank=rank, rank_words=rank_words, stats=stats, desc=desc, foot=foot, badges=badges,
             side_w=side_w, name_role=name_role, frame=frame, among=among, corner_w=corner_w, open=open, badge_air=badge_air,
             head_h=head_h, foot_h=foot_h)
    P = _choice_plan(S, box.w, c, art_size, form); pid, on = _FRAMES[frame]; on = _floor_on(pid, on); tall = P.tall
    title = label or (P.nm.w.text if P.nm else 'card')
    if P.h > box.h + 0.5: raise LayoutError(f'card "{title}" needs {P.h:g} pt and its box is {box.h:g} pt high: ask w.choice_card_h() or w.choice_fit(face="choice")')
    if tapped: need(S, box, 'tapped card', h=S.row_min)
    inner = box.inset(P.cx, P.cy); kids = []; body = inner; g = P.g; wb = None
    if P.items is not None:
        # the phones' forms, the closed and the open card, the pane: drawn piece by piece as planned. A card in a
        # box higher than it needs keeps its pieces centred (a pane, and an open or closed card: at the top).
        dy = 0 if (P.form == 'pane' or P.open is not None) else max(0, (inner.h - P.body) / 2)
        for k, x, y, w_, h_, m in P.items:
            b = Box(inner.x + x, inner.y + y + dy, w_, h_)
            if k == 'well': wg = well(S, b, art, name=title); kids += wg; wb = wg.b
            elif k == 'badges': kids.append(group(b, _badges(S, b, P.badges, title), f'{title} badges'))
            elif k == 'name': kids.append(P.nm.make(S, b, on=on, align='left', name=f'{title} name'))
            elif k == 'kind': kids.append(kind_pill(S, b, P.kind, align='right', name=f'{title} kind'))
            elif k == 'rank words': kids.append(P.rw.make(S, b, on=on, align=m, name=f'{title} rank words'))
            elif k == 'rank': kids.append(pips(S, b, P.rank[0], P.rank[1], large=True, align='left', name=f'{title} rank'))
            elif k == 'desc': kids.append(P.desc.make(S, b, on=on, align=m, name=f'{title} description'))
            elif k == 'stat': kids.append(P.stats[m[0]].make(S, b, on=on, align=m[1], name=f'{title} stat {m[0] + 1}'))
            elif k == 'foot': kids += card_foot(S, b, foot, on=on, align='left', name=f'{title} foot')      # P2C-56 (b): on the stat lines' left edge
            elif k == 'vrule': kids.append(rule(S, b, across=False, name=f'{title} column rule'))
            elif k == 'hrule': kids.append(rule(S, b, name=f'{title} rule'))
        top = Box(inner.x, inner.y, inner.w, P.top_h) if P.open is not None else None
    else:
        top = None
        if P.foot_h:
            fb = Box(inner.x, inner.y1 - P.foot_h, inner.w, P.foot_h); body = Box(inner.x, inner.y, inner.w, inner.h - P.foot_h)
            kids += card_foot(S, fb, foot, on=on, align='center', name=f'{title} foot')
        def side_rows(b, align):
            rs = []
            if P.desc: rs.append((P.desc.h(S, b.w) + (g if P.stats else 0), lambda bb: P.desc.make(S, bb.top(P.desc.h(S, b.w)), on=on, align=align, name=f'{title} description')))
            for i, ln in enumerate(P.stats): rs.append((ln.h(S, b.w), lambda bb, ln=ln, i=i: ln.make(S, bb, on=on, align=align, name=f'{title} stat {i + 1}')))
            return rs
        def mk(kind_):
            if kind_ == 'badges': return lambda b: group(b.top(b.h - g), _badges(S, b.top(b.h - g), P.badges, title), f'{title} badges')
            if kind_ == 'name': return lambda b: P.nm.make(S, b, on=on, align='center', name=f'{title} name')
            if kind_ == 'kind': return lambda b: kind_pill(S, b, P.kind, name=f'{title} kind')
            if kind_ == 'rank words': return lambda b: P.rw.make(S, b, on=on, align='center', name=f'{title} rank words')
            return lambda b: pips(S, b, P.rank[0], P.rank[1], large=True, align='center', valign='bottom', name=f'{title} rank')
        rows = [(h, mk(k)) for k, h in P.rows]
        y = body.y
        if P.beside:
            wg = well(S, Box(body.x, y, P.art_w, P.top_h).centre(h=P.art), art, name=title); kids += wg; wb = wg.b
            kids += _stack(S, Box(body.x + P.art_w + S.pad_s, y, P.mid_w, P.top_h), rows); y += P.top_h
        else:
            if P.art:
                wg = well(S, Box(body.x, y, body.w, P.art), art, name=title); kids += wg; wb = wg.b; y += P.art + S.pad_s / 2
            kids += _stack(S, Box(body.x, y, body.w, P.mid_h), rows, valign='top'); y = body.y + P.top_h
        if P.stats or P.desc:
            kids.append(rule(S, Box(body.x, y + S.pad_s / 2, body.w, 1), name=f'{title} rule')); y += S.pad_s + 1
            sb = Box(body.x, y, body.w, P.side_h); kids += _stack(S, sb, side_rows(sb, 'center'), valign='top')
    bh_ = badge_h(S); corner = Box(inner.x, box.y - bh_ / 2, inner.w, bh_)         # no riding badges: the whole edge is free
    if P.rides:
        rg = riding(S, Box(inner.x, box.y, P.edge_w, 0), P.badges, name=f'{title} badges'); kids += rg; corner = rg.free
        corner = Box(corner.x, corner.y, max(0, inner.x1 - corner.x), corner.h)
    if P.corner_w: corner = Box(inner.x1 - P.corner_w, box.y - P.corner_h / 2, P.corner_w, P.corner_h)
    e = _lit(el(box, f'card {title}', role='row' if tapped else None, part=pid, state=_states(state), focus=focus, children=kids,
                slice_pt=choice_slice(S, pid)))
    e.inner = inner; e.card_room = (P.cx, frame); e.over = P.over; e.rides = P.rides; e.corner = corner; e.well = wb; e.form = P.form; e.top = top
    e['note'] = (f'STAND-IN: the kit frame, drawn with a band of {S.card_band:g} (point 20 (a)), for the painted gold bevel with cut corners '
                 '(G2R-13 correction 14 (f)); every Card Frame is asked painted to that band')
    return e


# ------------------------------------------------------------------ G2R-13 Part 2 (P2-55): parts two or more screens share
# P2-4: a read-only row of facts. A label at the left, its value at the right, nothing to press.
def _fact(S, row, gold):
    lab, val = row[0], row[1]; icon = row[2] if len(row) > 2 else None
    return (lab if isinstance(lab, L) else L(lab, 'body', lines=2),
            val if isinstance(val, L) else L(val, 'value', tone='gold' if gold else None, icon=icon, lines=2))


def _fact_plan(S, width, rows, form, gold, pitch, lined):
    """One plan for a set of fact rows: (pairs, label width, value width, row heights, the gap between rows)."""
    if form not in (None, 'plate', 'cells'): raise LayoutError("a fact row's form is None (bare lines), 'plate' or 'cells'")
    prs = [_fact(S, r, gold) for r in rows]
    for a, b in prs:
        if pitch: a.pitch = a.pitch or pitch; b.pitch = b.pitch or pitch
    side = row_side(S) if form else 0; over = row_in(S) if form else 0
    iw = width - 2 * side
    if form == 'cells':
        # the narrow form (the upright Import prompt): a label cell as wide as the set's longest label, an upright
        # gold line, the value centred in its cell on up to two lines
        lw = min(max(a.width(S) for a, b in prs), r05(iw / 2)); vw = iw - lw - 2 * S.pad_s - 1
    else:
        # the value's column is half the row at most; it passes half where every label and every value of the set
        # then hold on one line (the Stable's cloth row at 150%, Dec 1: label 317 and value 450 in 872 px)
        vmax = max(b.width(S) for a, b in prs); lmax = max(a.width(S) for a, b in prs)
        vw = vmax if lmax + S.pad + vmax <= iw + TOL else min(vmax, r05(iw / 2)); lw = iw - vw - S.pad
    if lw < 0 or vw < 0: raise LayoutError(f'fact rows do not hold in {width:g} pt')
    for a, b in prs:
        for x, xw, what in ((a, lw, 'label'), (b, vw, 'value')):
            if not x.word_fits(S, xw): raise LayoutError(f'a fact row\'s {what} "{x.w.text}" has a word wider than its {xw:g} pt at text size {S.text_scale:g}: give the row more width')
            if x.need(S, xw) > x.cap(S): raise LayoutError(f'a fact row\'s {what} "{x.w.text}" needs {x.need(S, xw)} lines in {xw:g} pt at text size {S.text_scale:g}; it may take {x.cap(S)}')
    hs = [r05(max(a.h(S, lw), b.h(S, vw)) + 2 * over + 0.249) for a, b in prs]
    gap = S.gap if form else (r05(S.pad_s / 2) + 1 if lined else 0)
    return prs, lw, vw, hs, gap


def fact_rows_h(S, width, rows, *, form=None, gold=True, pitch=None, lined=False):
    """The height a set of fact rows takes at that width. Give it what you give fact_rows()."""
    prs, lw, vw, hs, gap = _fact_plan(S, width, rows, form, gold, pitch, lined)
    return sum(hs) + gap * (len(hs) - 1)


def fact_rows(S, box, rows, *, form=None, gold=True, pitch=None, lined=False, name='facts'):
    """Read-only rows of facts (G2R-13 Part 2, P2-4): a label at the left in `body` Bold, its value at the row's
    right end in `value` Bold, nothing to press. The Pause's Stats rows, the results' lines of gold, the Import
    prompt's rows and Settings' Save status rows are this one part. A row that is a control (a switch, a slider, a
    row that opens) is a setting row, with its label in `label`.
    rows: [(label, value) or (label, value, icon), ...]: words, or w.L lines of your own (a total: L(.., 'head')
    and L(.., 'number_l', tone='gold')). gold: the value in gold (the painted Stats and gold lines), else cream.
    form: None, bare lines; 'plate', each row on plate.row with the label at the left and the value at the right
    end (the sideways phone, the iPad, the computer of the Import prompt); 'cells', each row on plate.row as a
    label cell, an upright gold line and the value centred in its cell (the upright Import prompt).
    pitch: the lines' pitch as a share of the size (shapes.LIST_PITCH, 1.1, on the results; left out 1.2).
    lined: a hair line between bare rows (the Pause's Stats). Cut the box with fact_rows_h(); one plan gives every
    row of the set one label width and one value width."""
    prs, lw, vw, hs, gap = _fact_plan(S, box.w, rows, form, gold, pitch, lined)
    total = sum(hs) + gap * (len(hs) - 1)
    if total > box.h + TOL: raise LayoutError(f'{name} needs {total:g} pt and its room is {box.h:g} pt high: cut it with w.fact_rows_h()')
    out = []; y = box.y; side = row_side(S) if form else 0; over = row_in(S) if form else 0
    for i, ((a, b), h) in enumerate(zip(prs, hs)):
        rb = Box(box.x, y, box.w, h); inner = rb.inset(side, over); nm = f'{name} {i + 1}'
        if form == 'cells':
            lb = inner.left(lw); vb = inner.right(vw)
            kids = [a.make(S, lb, name=f'{nm} label'), rule(S, Box(lb.x1 + S.pad_s, inner.y, 1, inner.h), across=False, name=f'{nm} line'),
                    b.make(S, vb, align='center', name=f'{nm} value')]
        else:
            kids = [a.make(S, inner.left(lw), name=f'{nm} label'), b.make(S, inner.right(vw), align='right', name=f'{nm} value')]
        if form: out.append(el(rb, nm, role='read', part='plate.row', children=kids))
        else:
            out.append(group(rb, kids, nm))
            if lined and i < len(hs) - 1: out.append(rule(S, Box(box.x, y + h + (gap - 1) / 2, box.w, 1), name=f'{nm} rule'))
        y += h + gap
    g = group(Box(box.x, box.y, box.w, total), out, name); g.rows = [e for e in out if e.get('name', '').count(' rule') == 0]
    return g


def fact_row_h(S, width, label, value, **kw): return fact_rows_h(S, width, [(label, value)], **kw)


def fact_row(S, box, label, value, *, icon=None, name=None, **kw):
    """One fact row: see fact_rows()."""
    return fact_rows(S, box, [(label, value, icon)], name=name or f'fact {words(label).label() if not isinstance(label, L) else label.w.label()}', **kw)


# P2-5: the notice plate. One plate for every passing notice and every lesson.
NOTICE_AIR = 6                  # P2-5: 6 pt over and under the words (px on the computer scale with S.pt)
NOTICE_PART = 'plate.pointed'   # STAND-IN (K) for `plate.lesson`: the painted piece is in the kit redraw order (P2-59, P2C-4)
NOTICE_SKINS = ('lesson', 'notice')     # P2C-4: one part, two skins. A lesson waits for the player; a notice passes.
NOTICE_FLAT = {'face': 'rgba(12,9,6,.90)', 'rim': '#b58a2e', 'stud': '#b58a2e'}    # PROPOSAL: `plate.notice` drawn by code until the kit paints it (K)
NOTICE_STUD = (3, 7)            # P2C-4: the flat skin's stud is about 3 pt across, its centre about 7 pt in
NOTICE_CUT = 4                  # PROPOSAL: the flat skin's cut corners, in pt


def _skin(skin):
    if skin not in NOTICE_SKINS: raise LayoutError(f"a notice plate's skin is one of {NOTICE_SKINS} (P2C-4), not {skin!r}")
    return skin


def _notice_side(S, h, skin='lesson'):
    """From each end of the notice plate to its words: the plate's end with its stud, and its air."""
    if _skin(skin) == 'notice':
        d, c = NOTICE_STUD; return max(S.pad, r05(S.pt(c + d / 2) + S.pad_s / 2 + 0.249))
    c0, c1 = plate_ends(NOTICE_PART, h)
    return max(S.pad, r05(max(c0, c1) + S.pad_s / 2 + 0.249))


def _notice_cap(S, lines, role):
    """How many lines a notice may take: `lines` at 100%; at a larger Text size one more (P2C-31: three on the
    two phones), where its role grows. The iPad and the computer take the third line too: MEASURED by my count
    of Dec 1, 2:18 AM MT, the chest's lesson on the iPad at 150% needs three lines in its 333 pt (the lead rules)."""
    if not S.scales(role) or S.text_scale <= 1: return lines
    return lines + 1


NOTICE_ROLES = ('body', 'call')   # `body` Bold for a sentence; `call` for a short call to the player (`Hold to ride`, P2-7)


def _notice_style(role):
    if role not in NOTICE_ROLES: raise LayoutError(f'a notice is set in one of {NOTICE_ROLES}, not {role!r}')
    return 'small_bold' if role == 'body' else style_for(role, 'dark', 'plain')


def _far_words(S, x, role, st):
    """The words, and their key with every blank at its widest value (G2R-1: a plate is laid for both)."""
    return L(x, role, style=st)._far(S, st)


def _trail(S, role, trail, trail_w, trail_h):
    """(width, height) of a notice's trailing part; (0, 0): none. Left out: one line of the words high, square."""
    if trail is None:
        if trail_w or trail_h: raise LayoutError('trail_w= and trail_h= go with trail= (a part id or a function)')
        return 0, 0
    tw = trail_w or trail_h or r05(S.line_h(role)); return tw, (trail_h or tw)


def _notice_plan(S, ws, width, lines, lead, lead_w, role='body', skin='lesson', lead_h=None, trail=(0, 0), follow=False):
    """(items, side by side?, the lines of each, height, the inset at each end, the lead's width). The plate is
    laid for each sentence's widest fill (G2R-1), as the lint reads it with --longest; it stops only where the
    words drawn do not hold."""
    ws = [words(x) for x in (ws if isinstance(ws, (list, tuple)) else [ws])]
    if not 1 <= len(ws) <= 2: raise LayoutError('a notice plate holds one sentence, or two lessons')
    st = _notice_style(role)
    if lead is None and lead_h: raise LayoutError('lead_h= goes with lead=')
    lw = 0 if lead is None else (lead_w or r05(S.line_h(role, 2)))
    lw_min = lw if (lead is None or lead_w or lead_h or callable(lead)) else min(lw, r05(S.line_h(role)))     # P2C-31: a picture gives way before a line is added (PROPOSAL: to one line's height)
    air = S.pt(NOTICE_AIR); cap = _notice_cap(S, lines, role); tw_, th_ = trail
    def plan(n_try, lw=lw):
        lh_ = (lead_h or lw) if lw else 0                               # the lead's height: lead_h, else square
        h = r05(S.line_h(role, n_try) + 2 * air + 0.249); h = max(h, r05(lh_ + 2 * air + 0.249) if lw else 0, r05(th_ + 2 * air + 0.249) if tw_ else 0)
        side = _notice_side(S, h, skin); room = width - 2 * side - ((lw + S.pad_s) if lw else 0) - ((tw_ + S.pad_s) if tw_ else 0)
        return h, side, room
    fars = (lambda x: [x]) if follow else (lambda x: _far_words(S, x, role, st))       # follow: the words given, not the key's widest fill (P2C-51 (b))
    def n_of(x, room, far=True):          # 1 pt of the room is kept back: the lint counts a line's width up to the whole point
        return max(lines_of(S, y, role, room - 1, st) for y in (fars(x) if far else [x]))
    if len(ws) == 2:
        h, side, room = plan(1); ww = [math.ceil(max(width_of(S, y, role, st) for y in fars(x))) + 2 for x in ws]
        if sum(ww) + 2 * S.pad + 1 <= room + TOL: return ws, True, [1, 1], h, side, lw
        for n_try in range(2, 2 * cap + 1):
            h, side, room = plan(n_try); ns = [n_of(x, room) for x in ws]
            if sum(ns) <= n_try: break
        if max(n_of(x, room, False) for x in ws) > cap or any(measure.widest(x.text, _ms(st), S.drawn(role), 1) > room - 1 + 1 / 64 for x in ws):
            raise LayoutError(f'the notice plate {width:g} pt wide does not hold "{ws[0].text}" and "{ws[1].text}" on {cap} lines each at text size {S.text_scale:g}: give it more width')
        ns = [min(n, cap) for n in ns]
        h = r05(S.line_h(role, sum(ns)) + r05(S.pad_s / 2) + 2 * air + 0.249)
        return ws, False, ns, h, _notice_side(S, h, skin), lw
    w0 = ws[0]; done = False
    for n_try in range(1, cap + 1):
        for lw_try in ([lw] if lw_min == lw else [lw, lw_min]):
            h, side, room = plan(n_try, lw_try); n = n_of(w0, room)
            if n <= n_try: done = True; lw = lw_try; break
        if done: break
    if n > cap:
        n0 = n_of(w0, room, False)
        if n0 > cap or measure.widest(w0.text, _ms(st), S.drawn(role), 1) > room - 1 + 1 / 64:
            raise LayoutError(f'the notice "{w0.text}" needs {n0} lines in {room:g} pt at text size {S.text_scale:g}; it may take {cap}: give the plate more width')
        n = cap                # the words drawn hold; the key's longest fill does not (the lint says so with --longest)
    return ws, False, [n], h, side, lw


def notice_h(S, w, width, lines=2, *, lead=None, lead_w=None, lead_h=None, trail=None, trail_w=None, trail_h=None, role='body', skin='lesson', follow=False):
    """The height of the notice plate at that width: its words in `body` Bold on up to `lines` lines (one more at
    a larger Text size, P2C-31) and 6 pt over and under them (P2-5). Give it what the plate is given."""
    return _notice_plan(S, w, width, lines, lead, lead_w, role, skin, lead_h, _trail(S, role, trail, trail_w, trail_h), bool(follow))[3]


def notice_in(S, w, width, lines=2, *, lead=None, lead_w=None, lead_h=None, trail=None, trail_w=None, trail_h=None, role='body', skin='lesson', follow=False):
    """From each end of the notice plate to its words at that width: the plate's end with its stud, and air."""
    return _notice_plan(S, w, width, lines, lead, lead_w, role, skin, lead_h, _trail(S, role, trail, trail_w, trail_h), bool(follow))[4]


def notice_w(S, w, *, most=None, lead=None, lead_w=None, lead_h=None, trail=None, trail_w=None, trail_h=None, role='body', skin='lesson', follow=False):
    """The width a notice plate takes to hold its words on one line (two lessons: side by side), never more than
    `most`: the plate is as wide as its words where the room is wider (a got-away line over the boss's bar). It
    is asked for the key's widest fill (G2R-1). most: left out, S.notice_w where the shape names one (P2-31).
    follow=True: for the words given, not the widest fill (see w.notice)."""
    ws = [words(x) for x in (w if isinstance(w, (list, tuple)) else [w])]; st = _notice_style(role)
    lw = 0 if lead is None else (lead_w or r05(S.line_h(role, 2))); tw_, th_ = _trail(S, role, trail, trail_w, trail_h)
    h = max(r05(S.line_h(role) + 2 * S.pt(NOTICE_AIR) + 0.249), r05((lead_h or lw) + 2 * S.pt(NOTICE_AIR) + 0.249) if lw else 0,
            r05(th_ + 2 * S.pt(NOTICE_AIR) + 0.249) if tw_ else 0)
    need_w = (sum(math.ceil(max(width_of(S, y, role, st) for y in ([x] if follow else _far_words(S, x, role, st)))) + 2 for x in ws) + 1
              + (2 * S.pad + 1) * (len(ws) - 1) + 2 * _notice_side(S, h, skin) + ((lw + S.pad_s) if lw else 0) + ((tw_ + S.pad_s) if tw_ else 0))
    need_w = math.ceil(need_w * 2 - TOL) / 2
    if most is None: most = S.notice_w or None
    return need_w if most is None else min(need_w, most)


def notice(S, box, w, *, lines=2, valign='top', gold=(), lead=None, lead_w=None, lead_h=None, trail=None, trail_w=None, trail_h=None,
           role='body', skin='lesson', follow=False, name=None):
    """The notice plate (G2R-13 Part 2, P2-5, P2C-4): one part with two skins.
    skin='lesson' (`plate.lesson`): a bevelled gold rim, wide cut ends, domed studs: a lesson, which waits for the
    player (the Level up's and the chest's lesson strips, the first hand's two plates, `Hold to ride`, the boss
    lesson). `plate.pointed` stands in until the kit paints it.
    skin='notice' (`plate.notice`): a flat dark face, a thin gold rim, one small flat stud at each end: a notice
    that passes (the found weapon, a land's rule, the got-away line). Drawn by code until the kit paints it.
    Its sentence is `body` Bold, cream, on up to `lines` lines (at a larger Text size one more, P2C-31),
    6 pt over and under. A picture as lead gives way (to one line's height) before a line is added.
    w: the sentence; or two lessons [a, b] (the Level up's first hand, P2-41): side by side with an upright gold
    line between where each holds on one line, else one over the other, the first first.
    gold: words of the sentence drawn in gold in the same role (a weapon's name: gold=[N('Knight\\'s Lance')]).
    lead: a picture (a path of dk.art) or an icon name at the plate's left end, before the words (a lesson's key
    cap or gesture, a found weapon's art), square, lead_w across (left out: two lines of the words high); or a
    function that takes the lead's box and gives the element, or a list of them (a cap drawn by w.cap). .lead is its box.
    lead_h: the lead's height where it is not square (four key caps in a row: lead_w by lead_h, centred on the
    plate's middle line).
    trail: a part's id (`timer.flourish`, the ride lesson's spark: P2C-41 (i)) or a function that takes its box,
    trail_w by trail_h (left out: one line of the words high, square), S.pad_s after the words: straight after
    them where the sentence holds one line, else at the plate's right end. .trail is its box.
    role='call': a short call to the player (`Hold to ride`, P2-7) in place of a sentence.
    follow=True (P2C-51 (b), the got-away plate: "as high as the lines of the string it shows"): the plate, its
    lines, height and ends are planned for the words given, not for the key's widest fill; give the same to
    notice_w, notice_h and notice_in. follow=<a width>: the same, and the words' own box is laid as wide and as
    high as the widest fill needs on a plate that wide (the `most` you gave notice_w), centred on the plate (it
    may stand outside it), so the lint's --longest still holds. One sentence, no lead, no trail.
    The plate is laid for its key's widest fill (G2R-1). A sentence of two lines breaks at its sentence end where
    the width alone can do it (P2-57, dk.measure.sentence_break): the words' box is then cut to that room and
    centred, with the lead as one group.
    The box is its room and gives its width: the plate is notice_h() high, at the box's top, centre or
    bottom. Ask notice_w() for a plate as wide as its words (never wider than S.notice_w)."""
    tw_, th_ = _trail(S, role, trail, trail_w, trail_h)
    ws, side_by, ns, h, side, lw = _notice_plan(S, w, box.w, lines, lead, lead_w, role, skin, lead_h, (tw_, th_), bool(follow))
    if follow and (len(ws) != 1 or lead is not None or tw_): raise LayoutError('notice follow=: one sentence, no lead, no trail (the got-away plate)')
    if h > box.h + TOL: raise LayoutError(f'the notice needs {h:g} pt and its room is {box.h:g} pt high: cut the room with w.notice_h()')
    b = box.top(h) if valign == 'top' else box.bottom(h) if valign == 'bottom' else box.centre(h=h)
    nm = name or f'notice {ws[0].label()}'; st = _notice_style(role)
    hl = [words(g).text if not isinstance(g, str) else g for g in gold] or None
    inner = b.inset(side, 0); kids = []; lb = None; tb = None
    cut = None; beside = ((lw + S.pad_s) if lw else 0) + ((tw_ + S.pad_s) if tw_ else 0)
    if len(ws) == 1 and ns[0] == 2 and (follow or len(_far_words(S, ws[0], role, st)) == 1):
        sb = getattr(measure, 'sentence_break', lambda *a: None)(ws[0].text, _ms(st), S.drawn(role), inner.w - beside - 1)
        if sb and sb.get('by_width') and sb['room'] <= inner.w - beside + TOL: cut = sb['room']
    if cut is not None:           # P2-57: lead and words as one centred group, the words' box as wide as the break asks
        gw = cut + beside; inner = Box(r05(inner.cx - gw / 2), inner.y, gw, inner.h)
    if tw_:
        if len(ws) == 1 and ns[0] == 1:
            # one line: the trail stands S.pad_s after the words; with no lead the words and the trail are one centred group
            ww = min(inner.w - beside, math.ceil(max(width_of(S, y, role, st) for y in _far_words(S, ws[0], role, st))) + 2)
            gw = ww + beside
            if not lw: inner = Box(r05(inner.cx - gw / 2), inner.y, gw, inner.h)
            else: inner = Box(inner.x, inner.y, gw, inner.h)
        tb = inner.right(tw_).centre(h=th_)
        inner = Box(inner.x, inner.y, inner.w - tw_ - S.pad_s, inner.h)
    if lw:
        lb = inner.left(lw).centre(h=lead_h or lw)
        if callable(lead): r_ = lead(lb); kids += r_ if isinstance(r_, list) else [r_]
        else: kids.append(picture(lb, lead, name=f'{nm} lead', fit='contain') if '/' in lead else el(lb, f'{nm} lead', icon=icon_id(lead), icon_h=lb.h))
        inner = Box(lb.x1 + S.pad_s, inner.y, inner.x1 - lb.x1 - S.pad_s, inner.h)
    def put(bb, x, n, align, i):
        # P2-57: a sentence on two lines or more breaks at a sentence end (the tool's "break", live Dec 1, 3:36 AM MT)
        brk = {'break': 'sentence'} if (len(ws) == 1 and n >= 2) else {}
        return text(S, bb, x, role, style=st, lines=max(n, 1), align=align, hl=[t for t in (hl or []) if t in x.text] or None,
                    name=f'{nm} words' + (f' {i + 1}' if len(ws) > 1 else ''), **brk)
    if len(ws) == 2 and side_by:
        ww = [math.ceil(max(width_of(S, y, role, st) for y in _far_words(S, x, role, st))) + 2 for x in ws]; free = inner.w - sum(ww) - 2 * S.pad - 1
        x0 = inner.x + free / 2
        kids += [put(Box(x0, inner.y, ww[0], inner.h), ws[0], 1, 'left', 0),
                 rule(S, Box(x0 + ww[0] + S.pad, b.y + S.pt(NOTICE_AIR), 1, b.h - 2 * S.pt(NOTICE_AIR)), across=False, name=f'{nm} line'),
                 put(Box(x0 + ww[0] + 2 * S.pad + 1, inner.y, ww[1], inner.h), ws[1], 1, 'left', 1)]
    elif len(ws) == 2:
        hs = [S.line_h(role, n) for n in ns]; y = b.cy - (sum(hs) + r05(S.pad_s / 2)) / 2
        for i, (x, n, hh) in enumerate(zip(ws, ns, hs)):
            kids.append(put(Box(inner.x, y, inner.w, hh), x, n, 'center' if not lw else 'left', i)); y += hh + r05(S.pad_s / 2)
    elif follow and follow is not True:
        # the words' own box as the widest fill needs it on a plate `follow` wide, centred on this plate
        fw_ = min(follow, notice_w(S, ws[0], most=follow, role=role, skin=skin)); fp = _notice_plan(S, ws[0], fw_, lines, None, None, role, skin)
        bw = max(inner.w, fw_ - 2 * fp[4]); n_far = max(fp[2][0], ns[0]); bh = max(inner.h, S.line_h(role, n_far))
        if ns[0] > 1: bw = inner.w                 # the words drawn already wrap: their lines end where the plan counted them
        kids.append(put(Box(r05(b.cx - bw / 2), r05(b.cy - bh / 2), bw, bh), ws[0], n_far, 'center', 0))
    else:
        kids.append(put(inner, ws[0], ns[0], 'center' if not lw else 'left', 0))
    if tb is not None: r_ = trail(tb) if callable(trail) else part(tb, trail, name=f'{nm} trail'); kids += r_ if isinstance(r_, list) else [r_]
    if skin == 'notice':
        d, c = S.pt(NOTICE_STUD[0]), S.pt(NOTICE_STUD[1])
        studs = [el(Box(x - d / 2, b.cy - d / 2, d, d), f'{nm} stud {i + 1}', fill=NOTICE_FLAT['stud'], radius=d / 2)
                 for i, x in enumerate((b.x + c, b.x1 - c))]
        e = el(b, nm, role='read', fill=NOTICE_FLAT['face'], stroke=NOTICE_FLAT['rim'], stroke_w=1, cut=S.pt(NOTICE_CUT), children=studs + kids,
               note='STAND-IN: `plate.notice` drawn by code: a flat dark face, a thin gold rim, a flat stud at each end (P2C-4; the kit redraw order, P2-59)')
    else:
        e = el(b, nm, part=NOTICE_PART, role='read', children=kids,
               note='STAND-IN: plate.pointed stands in for `plate.lesson` (P2C-4; the kit redraw order, P2-59)')
    e.lead = lb; e.trail = tb; e.side = side; e.cut = cut; e.skin = skin
    return e


# `remap_keys 6` (prompts.md line 173): the note part. A warning or a refusal that stays while its cause stays.
NOTE_ICON = (28, 28, 35, 52)            # the triangle's height, as ruled (phones as painted; 35 and 52 with `body`)
NOTE_INK = {'face': 'rgba(12,9,6,.86)', 'rim': '#b58a2e', 'amber': '#e8a23a'}       # PROPOSAL: drawn by code; the rim is the upright rule's gold


NOTE_ROLES = ('body', 'small')


def _note_plan(S, w, width, icon, plate, lines, role='body'):
    if role not in NOTE_ROLES: raise LayoutError(f'a note is set in one of {NOTE_ROLES}, not {role!r}')
    w = words(w); ih = S.pt(NOTE_ICON[S.i]) if S.i < 3 else NOTE_ICON[3]
    if not icon: ih = 0
    iw = icon_w('icon.warning', ih) if icon else 0; pad = S.pad_s
    cell = (iw + 2 * pad) if icon else 0
    ln = L(w, role, tone='bold', lines=lines, brk='sentence')        # P2C-64 (d): two sentences on two lines break at the sentence end
    if plate: room = width - cell - (1 if icon else 0) - 2 * pad
    else: room = width - ((iw + pad) if icon else 0)
    if room <= 0 or not ln.word_fits(S, room) or ln.need(S, room - 1) > ln.cap(S):
        raise LayoutError(f'the note "{w.text}" does not hold on {ln.cap(S)} lines in {max(room, 0):g} pt at text size {S.text_scale:g}: give it more width')
    n = ln.need(S, room - 1); th = S.line_h(role, n)
    h = r05(max(ih, th) + (2 * pad if plate else 0) + 0.249)
    return ln, n, ih, iw, cell, room, h


def note_h(S, w, width, *, icon=True, plate=True, lines=3, role='body'):
    """The height of the note part at that width: see note()."""
    return _note_plan(S, w, width, icon, plate, lines, role)[6]


def note_w(S, w, *, most=None, icon=True, plate=True, role='body'):
    """The width a note asks to hold its words on one line: the key's widest fill, its air, its triangle's cell.
    most=: no wider than that (the words then take the lines note_h() says at that width)."""
    if role not in NOTE_ROLES: raise LayoutError(f'a note is set in one of {NOTE_ROLES}, not {role!r}')
    ih = (S.pt(NOTE_ICON[S.i]) if S.i < 3 else NOTE_ICON[3]) if icon else 0; iw = icon_w('icon.warning', ih) if icon else 0; pad = S.pad_s
    own = L(w, role, tone='bold').width(S) + 1
    need_w = own + ((iw + 2 * pad + 1 if icon else 0) + 2 * pad if plate else (iw + pad if icon else 0))
    need_w = r05(need_w + 0.249)
    return need_w if most is None else min(need_w, most)


def note(S, box, w, *, icon=True, plate=True, lines=3, valign='top', role='body', name=None):
    """The note part (`remap_keys 6`): a warning or a refusal that stays while its cause stays (a key already in
    use, a saved run a refund would end). On a plate with a gold rim: a filled amber triangle in a cell of its own
    behind an upright line, then the words in `body` Bold, bone, set left. plate=False (the note alone under a
    box): no plate and no line, the triangle and the words centred as one group. icon=False: the plate and the
    words alone, centred (the Refund prompt's saved-run note). role='small': the words in `small` Bold (P2C-60
    (e): the chest's overflow line). The box is its room and gives its width (note_w(): the width its words ask
    on one line); the part is note_h() high. A text box keeps the kit's red line of its own (LR-K2 (2)); this is not that."""
    ln, n, ih, iw, cell, room, h = _note_plan(S, w, box.w, icon, plate, lines, role)
    if h > box.h + TOL: raise LayoutError(f'the note needs {h:g} pt and its room is {box.h:g} pt high: cut the room with w.note_h()')
    b = box.top(h) if valign == 'top' else box.bottom(h) if valign == 'bottom' else box.centre(h=h)
    nm = name or f'note {ln.w.label()}'; pad = S.pad_s; kids = []
    def tri(bb): return el(bb, f'{nm} icon', icon='icon.warning', icon_h=ih, icon_color=NOTE_INK['amber'])
    if plate:
        x = b.x
        if icon:
            kids += [tri(Box(b.x + pad, b.cy - ih / 2, iw, ih)), rule(S, Box(b.x + cell, b.y + pad / 2, 1, b.h - pad), across=False, name=f'{nm} line')]
            x = b.x + cell + 1
        kids.append(ln.make(S, Box(x + pad, b.y, room, b.h), align='left' if icon else 'center', name=f'{nm} words'))
        e = el(b, nm, role='read', fill=NOTE_INK['face'], stroke=NOTE_INK['rim'], stroke_w=1, radius=S.pt(3), children=kids)
    else:
        def widest_(t):         # the widest line as the tool lays it: at the sentence end where "break" gives it, else the breaker's
            ms_ = _ms('small_bold'); sz = S.drawn(role); nat = measure.widest(t, ms_, sz, room)
            sb_ = getattr(measure, 'sentence_break', lambda *a: None); sb = sb_(t, ms_, sz, room)
            if sb:              # only where the words' box, hugging those two lines, still gives that break
                cand = min(room, math.ceil(max(sb['widths'])) + 2)
                if cand >= nat or sb_(t, ms_, sz, cand): return max(sb['widths'])
            return nat
        tw = min(room, math.ceil(max(widest_(x.text) for x in ln._far(S, 'small_bold'))) + 2)
        gw = tw + ((iw + pad) if icon else 0); x = r05(b.cx - gw / 2)
        if icon: kids.append(tri(Box(x, b.cy - ih / 2, iw, ih))); x += iw + pad
        kids.append(ln.make(S, Box(x, b.y, tw, b.h), align='left' if icon else 'center', name=f'{nm} words'))
        e = el(b, nm, role='read', children=kids)
    e.lines = n
    return e


# P2-5: the parchment strip (the evolution's recipe line). Not a notice.
PARCH = {'fill': '#e6b06a', 'line': '#4a3018'}      # MEASURED by the library builder (Dec 1, 1:25 AM MT): the mean colour of the kit's floor.parchment; the line is styles.json's `ink_soft`
STRIP_CUT = 3                                       # as the code-drawn tile's corner (fourth corrections list, 21 (a), 25 (d))


def parchment_strip_h(S, w, width, lines=1):
    """The height of a parchment strip that wide: its words in `small` and S.pad_s / 2 over and under."""
    ln = L(w, 'small', lines=lines)
    return r05(ln.h(S, width - 2 * S.pad) + S.pad_s + 0.249)


def parchment_strip_w(S, w, most=None):
    """The width a parchment strip takes for its words on one line; never more than `most`."""
    need_w = L(w, 'small').width(S) + 2 * S.pad
    return need_w if most is None else min(need_w, most)


def parchment_strip(S, box, w, *, lines=1, name=None):
    """A strip of the choice card's parchment with cut corners, its words in `small`, the one ink (G2R-13 Part 2,
    P2-5: the evolution's recipe line stands on it; it is not a notice). Drawn by code as STAND-IN, as the
    wide tile's ground is; the strip is in the kit redraw order. The box is the strip: cut it with
    parchment_strip_h() and parchment_strip_w()."""
    ln = L(w, 'small', lines=lines); nm = name or f'strip {ln.w.label()}'
    need_h = parchment_strip_h(S, w, box.w, lines)
    if need_h > box.h + TOL: raise LayoutError(f'{nm} needs {need_h:g} pt and its room is {box.h:g} pt high: cut it with w.parchment_strip_h()')
    if not ln.word_fits(S, box.w - 2 * S.pad) or ln.need(S, box.w - 2 * S.pad) > ln.cap(S):
        raise LayoutError(f'{nm}: "{ln.w.text}" does not hold on {ln.cap(S)} line(s) in {box.w - 2 * S.pad:g} pt at text size {S.text_scale:g}')
    return el(box, nm, role='read', fill=PARCH['fill'], stroke=PARCH['line'], stroke_w=1, cut=S.pt(STRIP_CUT),
              children=[ln.make(S, box.inset(S.pad, 0), on='parchment', align='center', name=f'{nm} words')],
              note='STAND-IN: a strip of parchment drawn by code in the mean colour of floor.parchment, until the kit has the piece (P2-5, P2-59)')


# P2C-23 (g): one line that carries two sizes (`Level` in one role, its numeral in another).
LINE2_GAP = 0.25        # PROPOSAL: between two parts, a word space: 0.25 of the smaller part's size


def _base_y(S, ln, lh):
    """From a line's top to its baseline, read on the font: the capital's top and the capital's height."""
    st = _ms(ln._sts()[0] or _rs(ln.role))
    return _cap_top(S, ln.role, lh) + measure.cap_height(st, S.drawn(ln.role))


def _line2_plan(S, parts, gap):
    parts = [p if isinstance(p, L) else L(p) for p in parts]
    if len(parts) < 2: raise LayoutError('line2: two parts or more, each a w.L line with its own role')
    ws = [math.ceil(p.width(S)) for p in parts]; hs = [p.h(S, 10 ** 6) for p in parts]
    bs = [_base_y(S, p, h) for p, h in zip(parts, hs)]; b0 = max(bs)
    gs = [r05(LINE2_GAP * min(S.drawn(a.role), S.drawn(b.role))) if gap is None else gap for a, b in zip(parts, parts[1:])]
    ys = [b0 - b for b in bs]
    return parts, ws, hs, ys, gs, sum(ws) + sum(gs), r05(max(y + h for y, h in zip(ys, hs)) + 0.249)


def line2_w(S, parts, gap=None):
    """The width of line2(): its parts side by side with their gaps."""
    return _line2_plan(S, parts, gap)[5]


def line2_h(S, parts, gap=None):
    """The height of line2(): the tallest part, with every part on the one baseline."""
    return _line2_plan(S, parts, gap)[6]


def line2(S, box, parts, *, align='left', valign='center', gap=None, name='line'):
    """One line that carries two sizes (P2C-23 (g): `Level` in `label`, its numeral in `value`): parts is a list of
    w.L lines, each with its own role, tone or style; they stand side by side on one baseline (read on each
    font: the capital's foot), a word space between (LINE2_GAP of the smaller size; gap= in pt). Each part is an
    element of its own, so the lint reads each word in its own role. The box is its room: the line is set in it
    by align and valign; cut it with line2_w() and line2_h(). .parts the elements, .b the line's box."""
    ps, ws, hs, ys, gs, tw, th = _line2_plan(S, parts, gap)
    if tw > box.w + TOL or th > box.h + TOL:
        raise LayoutError(f'{name}: its parts need {tw:g} by {th:g} pt and the box is {box.w:g} by {box.h:g}: cut it with w.line2_w() and w.line2_h()')
    b = _sized(S, box, tw, th, align, valign); x = b.x; out = []
    for i, (p, w_, h_, y_) in enumerate(zip(ps, ws, hs, ys)):
        out.append(p.make(S, Box(x, b.y + y_, w_, h_), align='left', name=f'{name} {i + 1} {p.w.label()}')); x += w_ + (gs[i] if i < len(gs) else 0)
    e = group(b, out, name); e.parts = out; e.b = b
    return e


# P2-22: EQUIP in a foot bar.
def equip_w(S, w):
    """The width of `EQUIP` at the trailing end of a foot bar (P2C-29, which changes P2-22): on every shape as
    wide as the word at the plate's full word size (step 0 of its ladder) and the plate's ends ask at that
    shape's `main`. P2-22's 139 pt fell: S.equip_w is not read."""
    return button_w(S, w, 'main', i=0)


# ------------------------------------------------------------------ parts that live in files of their own
# (at the foot: they read this module). The names here are the ones a screen calls.
from . import tabs2 as _tabs2, tiles as _tiles      # noqa: E402
_tabs_old, _tabs_h_old = tabs, tabs_h
tabs, tabs_h, tab_plan, tab_sizes = _tabs2.tabs, _tabs2.tabs_h, _tabs2.tab_plan, _tabs2.tab_sizes      # correction 13: a tab set has one size
tile, tile_cell, tile_grid = _tiles.tile, _tiles.tile_cell, _tiles.tile_grid                              # point 29: the picture tile
