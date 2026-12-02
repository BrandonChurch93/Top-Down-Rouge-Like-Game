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
import math, os
from types import SimpleNamespace
from .box import Box, r05, union, _cells
from . import measure, strings, shapes
from . import el as el_mod


def _clear_ends(S, pid, h, least, state=None, icon=False):
    """From a riveted plate's end to its word (stamp 23): the rivet's reach and half of S.pad_s of air (G2R-13
    point 15, as a button's word), the whole S.pad_s before an icon; `least` where that is more."""
    return r05(max([least] + [c + S.pad_s * (1.0 if icon else 0.5) for c in plate_ends(pid, h, state)]) + 0.249)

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


PLAIN_BODY = [False]      # True while chrome.prompt lays a prompt again that did not hold with the line more: its bodies keep the plain count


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

    def _count(self, S, x, st, room, room_h=None):
        """The lines these words take in that room, by the function that draws them. A body laid with
        brk='sentence' (P2C-64 (d)) is counted by the breaker (the lead, Dec 1, 9:58 PM MT; the call agreed with
        the text tools builder, 10:00 PM MT): measure.broken(..., 'sentence', max_lines=measure.line_cap(cap(S),
        'sentence')), so a line that would part a sentence's first word from the rest takes one line more, up to
        cap(S). The tool gives the same line to an element that carries "break": "sentence", up to its `lines`;
        make() writes both. Every other line, and every line while rules.json has no "sentence_line_more": the
        breaker's plain count. room_h (stamp 24; the call agreed with the text tools builder, Dec 2, 12:57 AM MT): the
        height of the box the line is drawn in; the line more is then taken only up to the lines that room holds
        (measure.line_cap(..., room_h=, line_h=)), as the tool and the lint count it for the made element."""
        if self.brk == 'sentence' and not PLAIN_BODY[0] and hasattr(measure, 'line_cap'):
            lh = math.floor(S.drawn(self.role) * (self.pitch or 1.2) * 64 + 1e-9) / 64        # one line's height, as the tool and _text_ink() take it
            mx = measure.line_cap(self.cap(S), 'sentence', room_h=room_h, line_h=lh if room_h is not None else None)
            if mx:
                return len(measure.broken(words(x).text, _ms(st or _rs(self.role)), S.drawn(self.role), room, 'sentence',
                                          pair_last=measure.pairs_last(_pair_rule()), max_lines=mx)[1])
        return lines_of(S, x, self.role, room, st)

    def n(self, S, width, room_h=None):
        """The lines it takes at this width, up to cap(S). room_h: the height of the box it is drawn in, where that
        is known (make() gives it): see _count()."""
        return max(1, min(self.cap(S), max(self._count(S, x, st, self.room(S, width), room_h) for st in self._sts() for x in self._far(S, st))))

    def need(self, S, width):
        """The lines its words need at this width, with no cap: its widest fill, in the styles it may be drawn
        in. More than cap(S) means the room is too narrow for it; ask before a row is laid too small."""
        return max(1, max(self._count(S, x, st, self.room(S, width)) for st in self._sts() for x in self._far(S, st)))

    def word_fits(self, S, width):
        """False when one word alone is wider than the room: wrapping cannot help, the box must be wider."""
        return max(measure.widest(x.text, _ms(st or _rs(self.role)), S.drawn(self.role), 1) for st in self._sts() for x in self._far(S, st)) <= self.room(S, width) + 1 / 64

    def h(self, S, width): return S.line_h(self.role, self.n(S, width), self.pitch or 1.2)

    def make(self, S, box, on='dark', align='left', name=None, valign='center'):
        """The line, drawn. It keeps the whole box it is given, so the longest value of its key has the same room
        as the words drawn. An icon with centred or right-set words: icon and words are placed as one group by the tool
        (SCHEMA.md, L17: where `lines` is 2 or more), so such a line is given two lines to say so; it still stands
        on one where its words fit."""
        n = self.n(S, box.w, box.h) if type(self).n is L.n else self.n(S, box.w); lines = max(self.lines, n)      # a line of a module's own, with its own count (a subclass), is asked as before stamp 24
        if self.brk == 'sentence' and PLAIN_BODY[0]: lines = n          # the plain count kept (chrome.prompt): with `lines` at that count the tool takes no line more either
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
 'dock':       ('secondary', 'button.small', 'button_on_iron', 'button_s', 'dock_h', None),     # icon at the left: STORE, STABLE, CODEX. As painted, no end rivets (P2C-91 (a)): kit_piece('button.dock'), a STAND-IN until `button.dock` lands (kit order 2.5)
 'tool':       ('secondary', 'button.small', 'button_on_iron', 'tool', 'tool_h', None),         # a Level up tool: the kit's plate with no rivets (fourth corrections list, 23 (a)); gold=True while a charge is left
 'small':      ('small', 'button.small', 'button_on_iron', 'button_s', 'small_h', 'small_min_w'),
}
GOLD_KINDS = ('hero', 'hero_title', 'main')
NO_RIVETS = ('tool', 'dock')    # plates with no end rivets: a Level up tool (fourth corrections list, 23 (a)) and Main's doors (P2C-91 (a))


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
    row = _kit_row(pid)         # reads parts.json where no part has asked for it yet
    if not row or not row.get('size'): raise LayoutError(f'part_size: the kit has no piece "{pid}" with a size')
    if (w is None) == (h is None): raise LayoutError('part_size: give w= or h=, one of them')
    pw, ph = row['size']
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
    if kind == 'dock': pid = kit_piece('button.dock')           # P2C-91 (a): the door as painted has no end rivets
    if kind == 'second2' and not gold: pid = kit_piece('button.second2') or pid      # the kit switch: the tall plate of its own
    return pid, (('gold' if gold else 'iron') if (kind in ('small', 'tool') or pid == 'button.small') else None), getattr(S, hn), (S.pad if kind == 'small' else S.pad_s / 2)


def _btn_style(kind, gold=False):
    return 'button_on_gold' if gold and kind in ('small', 'tool', 'second2') else _BTN[kind][2]


def _btn_ends(S, kind, gold=False, h=None, icon=None):
    """What a button's two ends take of its width, in pt: each rivet and its air, or the kind's least room. A word
    stands half of S.pad_s clear of a rivet (RULINGS-G2 G2R-13 point 15); an icon, at the left, the whole S.pad_s."""
    pid, st, bh, least = _btn_plate(S, kind, gold)
    if kind in NO_RIVETS: return 2 * frame_in(S, pid)       # 23 (a), P2C-91 (a): no rivets; the content stands in by the plate's frame at each end
    c0, c1 = plate_ends(pid, h or bh, st)
    return max(least, c0 + (S.pad_s if icon else S.pad_s / 2)) + max(least, c1 + S.pad_s / 2)


def button_room(S, kind, width, gold=False, h=None, icon=None):
    """The room of a button's content (its word, and its icon with the gap) when its plate is `width` wide: the
    run between the rivets less half of S.pad_s of air at each for a word, S.pad_s for an icon (RULINGS-G2 G2R-5
    (2), (3), amended by G2R-13 point 15). A tool and a dock have no rivets (fourth corrections list, 23 (a);
    P2C-91 (a)): the room is the plate less frame_in() of its piece at each end (8 pt; computer 11 px), with or
    without an icon.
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


def _btn_icon_h(S, kind, h, size, icon=None):
    """The height a button's icon is drawn at, and so counted at: half the plate's height; on a `second2`, whose
    word stands on a line of its own over the helper, 0.8 of that line (the line is 1.2 of the word's size). The
    count took half the plate there too (a fault the Title writer MEASURED, Dec 1, 7:17 AM MT: on a plate 74.5 high
    the icon was counted 37.5 high and drawn 27). icon: the icon, for a `dock`, whose icon stands in a square."""
    if kind == 'second2': return r05(r05(size * 1.2 + 0.249) * 0.8)
    side = r05(h / 2)
    if kind == 'dock' and icon:
        # A door's icon stands in a square whose side is half the plate's height: an icon wider than high is as wide
        # as the square, keeps its own shape and is centred on the square's height (the lead, Dec 1, 1:53 PM MT, a
        # note to P2C-91 (a): MEASURED by him on UI68-3_m1_c, the painter draws the wide pictures lower than the horse;
        # at one height the coin stack and the book are 39 and 45 pt wide at 28 and the doors lose their pictures).
        wd = icon_w(icon_id(icon), side)
        if wd > side + TOL: return math.floor(side * side / wd * 2) / 2
    return side


def _btn_content(S, w, kind, gold=False, icon=None, i=-1, h=None, price=None):
    """The width of a button's content on one line: its word at step i of its ladder (-1: the least size), and its
    icon with the gap where it has one; with price=, the word, the coin and the figure as one group (N11)."""
    role, pid, style, trole, hn, wn = _BTN[kind]
    style = _btn_style(kind, gold)
    size = button_sizes(S, kind, h)[i]
    ih = _btn_icon_h(S, kind, h or getattr(S, hn), size, icon)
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


# ---- what a thing took at Text size 100% (P2C-109 (a), (c); P2C-111 (g)) ----
# A word on a button keeps its size at every Text size. What a row or a group of buttons takes at 125% and 150%
# is weighed against the step it stands at at 100% on the same shape, and that is read from the screen itself:
# the module's own build(S, m), found on the call stack, is run once more at 100% (shapes.at100(S)) and what its
# rows and groups took there is kept for this build. No module passes a number or a width for it.
_AT100 = {'log': None, 'memo': {}}
KEEP_100 = False    # True: a group whose plates grow with the Text size is set back to its 100% step too (P2C-88 (f) read to the letter). Off: MEASURED by me, it sets the Loadout's OUTFITTER at 17 on a plate 325 wide at 125% on the upright phone (28 today). The lead rules.


def _build_of(S, depth=1):
    """(build, m) of the screen module's build(S, m) this call stands in, the nearest on the stack; None: none."""
    import sys
    f = sys._getframe(depth)
    while f is not None:
        c = f.f_code
        if c.co_name == 'build' and c.co_argcount >= 2:
            a, b = c.co_varnames[:2]; S_ = f.f_locals.get(a); fn = f.f_globals.get('build')
            if isinstance(S_, shapes.Shape) and S_.name == S.name and S_.text_scale == S.text_scale and getattr(fn, '__code__', None) is c:
                return fn, f.f_locals.get(b)
        f = f.f_back
    return None


def _log100(kind, key, value):
    """Keeps what a row or a group took, while a screen is laid at 100% for _seen100()."""
    lg = _AT100['log']
    if lg is not None: lg.setdefault((kind, key), []).append(value)


def _seen100(S, kind, key, origin=None, pick=min):
    """What the same row (kind 'row': its step) or the same button (kind 'group': its word's size, pick=max) stands
    at at Text size 100% on this shape, the largest word where it is laid more than once; None at 100%, or where
    it is not known (no build(S, m) on the stack, or the screen does not stand at 100%): the caller then keeps its
    100% rule."""
    if S.text_scale <= 1 + TOL or _AT100['log'] is not None: return None
    origin = origin or _build_of(S, 2)
    if not origin: return None
    fn, m = origin
    try: mk = (fn.__code__, S.name, getattr(S, 'device', None), getattr(S, 'banner', None), repr(m))
    except Exception: return None
    memo = _AT100['memo']
    if mk not in memo:
        import copy
        if len(memo) > 256: memo.clear()
        _AT100['log'] = lg = {}
        try:
            r = fn(shapes.at100(S), copy.deepcopy(m))
            if hasattr(r, 'layout'): r.layout()
        except Exception: lg = None
        finally: _AT100['log'] = None
        memo[mk] = lg
    lg = memo[mk]
    got = lg.get((kind, key)) if lg else None
    return pick(got) if got else None


def _row_key(acts): return tuple((words(a[0]).text, a[1]) for a in acts)


def buttons_widths(S, width, acts, icons=True):
    """The widths of buttons side by side in a row `width` wide (RULINGS-G2 G2R-5 (4a), G2R-13 point 16): equal
    where every button then holds its content at a step no more than EQUAL_COST under the step the row could
    stand at with each button as wide as its word asks; else each the width its content needs and the spare
    shared out evenly.
    At 125% and 150% (P2C-109 (a), (c)): a word on a button keeps its size at every Text size. Equal widths are
    taken there only where they cost no step against the step this row stands at at 100% on the shape, or none
    against each button as wide as its word asks here; point 16's "one step or less" is a rule for 100%. The
    100% step is read from the screen itself (see _seen100()); a module gives nothing for it."""
    n = len(acts); eq = (width - S.gap * (n - 1)) / n; N = len(shapes.BTN_LADDER)
    def need(i): return [button_w(S, a[0], a[1], _opt(a).get('gold', False), _opt(a).get('icon') if icons else None, i, _act_h(S, acts, a), _opt(a).get('price')) for a in acts]
    by_word = next((i for i in range(N) if sum(need(i)) + S.gap * (n - 1) <= width + TOL), N - 1)
    equal = next((i for i in range(N) if all(nd <= eq + TOL for nd in need(i))), None)
    take = equal is not None and equal - by_word <= EQUAL_COST
    s100 = _seen100(S, 'row', _row_key(acts))
    if s100 is not None: take = equal is not None and equal <= max(s100, by_word)
    _log100('row', _row_key(acts), equal if take else by_word)
    if take: return [eq] * n
    nd = need(by_word); spare = max(0.0, width - S.gap * (n - 1) - sum(nd))
    return [x + spare / n for x in nd]


_TOOL_KINDS = ('hero', 'hero_title', 'second2', 'dock', 'tool')     # the kinds the tool tests by the key "kind" (rules.json; the others by their role)


def _tool_kind(kind):
    return kind if (shapes.TOOL_G13 and kind in _TOOL_KINDS) else None


def button(S, box, w, kind='main', *, icon=None, state=None, focus=False, gold=False, helper=None, price=None, name=None, source=None, padlock=True,
           group=None):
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
    buttons_step() and buttons_widths() give {'price': ...} with the act. .word is the word, .figure the amount.
    group= (a name): buttons of one name on a view are one group in "one size in a group" (G2R-13, point 16) where
    the screen's own reading parts them: it joins buttons that stand within twice S.gap of each other, and a line
    of words between two of them parts the group (the Settings' Save tab from Pause: a reason line stands between
    Delete save and Credits). Never write `.btn` or a size from a module."""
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
    if kind == 'dock' and pid == 'button.small':
        state = _states('iron', state)
        stand_in = 'the door as painted, `button.dock` (P2C-91 (a); kit order 2.5): the kit\'s small plate in iron, which has no end rivets, stands in'
    if kind == 'tool':
        spent = state == 'spent'
        if spent:
            # point 36: a tool with no charge left is the dashed dark plate. K: the kit has no such piece; the tool's own
            # plate in iron, disabled, stands in (PROPOSAL: the same plate as the live tool, so no rivet comes with the last charge)
            style = 'button_on_iron'
            stand_in = None if kit_piece('button.tool.spent') else 'the dashed dark plate of a spent tool (G2R-13 point 36): button.small in iron, disabled, stands in'
        state = _states('iron' if (spent or not gold) else 'gold', 'disabled' if spent else state)
    # P2C-186 (f): a locked door's padlock, drawn in the icon's seat, has the padlock's own height in the square (the
    # side: the padlock is as wide as high), not the height of the icon it stands for: two locked doors side by side
    # wore padlocks of two sizes (found by the Title writer, Dec 1, 4:32 PM MT). It was counted at that height already
    lock_seat = bool(icon) and kind == 'dock' and padlock and _lock_icon(icon, state, price) != icon
    ih = (_btn_icon_h(S, kind, plate.h, 0, 'padlock' if lock_seat else icon) if kind == 'dock' else r05(plate.h / 2)) if icon else None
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
        wt = el(top.top(lh), f'{name or w.text} word', style=style, size=size, scales=False, icon=icon_id(icon), icon_h=_btn_icon_h(S, kind, plate.h, size) if icon else None)
        w.put(wt); e.kids = [wt, hl.make(S, top.bottom(hh).inset(_btn_ends(S, kind, gold, plate.h) / 2, 0), align='center', name=f'{name or w.text} helper')]
        # the word and the line are laid in the screen's space and moved into the plate (a fault the Title writer
        # found and cured in its module: they stood in the screen's space under the plate); .b keeps the box given
        nest(e, e.kids); e.word = wt
        def relay(j, icon_on=True, e=e, wt=wt, plate=plate):
            """The word (and its icon) at step j of the ladder: the screen calls it when the button's group takes
            another step than this button's own. Where the word is then larger than the line it was laid on
            (P2C-111 (g): the group keeps its 100% step), the line grows about its middle and the lines under it
            move down by half of that, so word and lines stay centred as they were laid."""
            lh2 = r05(sizes[j] * 1.2 + 0.249); wt['size'] = sizes[j]
            if lh2 > wt['box'][3] + TOL:
                d = r05((lh2 - wt['box'][3]) / 2)
                wt['box'] = [wt['box'][0], wt['box'][1] - d, wt['box'][2], lh2]
                for k in e.get('children', []):
                    if k is not wt and 'box' in k: k['box'] = [k['box'][0], k['box'][1] + d, k['box'][2], k['box'][3]]
            if wt.get('icon') and icon_on: wt['icon_h'] = _btn_icon_h(S, kind, plate.h, sizes[j])
            else: wt.pop('icon', None); wt.pop('icon_h', None)
        e.relay = relay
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
    e.btn = (sizes, len(sizes) - 1 if i is None else i); e.kind = kind; e.group = group
    # P2C-111 (g): the step the plate holds the word at with no icon (None: no icon to give up, or a padlock the tool
    # draws); the screen reads it where the group stands under its 100% step at a larger Text size
    e.bare = button_step(S, plate.w, w, kind, gold, None, plate.h, price) if (icon and i is not None and price is None and kind not in ('dock', 'tool')) else None
    if not padlock: e['padlock'] = False              # the tool draws no padlock on this locked plate: the screen places the lock
    if lock_warn: e.warn = lock_warn
    if stand_in: e['note'] = 'STAND-IN: ' + stand_in
    dead = dead_plate(plate.w, plate.h)          # P2C-67 (f), P2C-128 (e): the laid dead plate of either kind; None: the state by code
    if dead and 'disabled' in (e.get('state') if isinstance(e.get('state'), (list, tuple)) else [e.get('state')]): e['part'] = dead
    elif e.get('part') == 'button.danger': e['part'] = danger_plate(plate.w, plate.h)       # P2C-130 (g): the take nearest in width to height
    if kind == 'tool' and spent and kit_piece('button.tool.spent'):      # P2C-131 (c): the tool's own spent plate, drawn by the tool (kind dashed). It keeps
        e['part'] = kit_piece('button.tool.spent')                        # "state": "disabled": its row says "painted_as": "disabled", so the plate is not greyed again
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
    'slot.hud': 'slot.hud',              # the HUD's slot: a thin pale-bronze rim, a fixed piece of 220 px square (kit load 2, Dec 1; P2C-131 (a) 3); `slot` stays the panels'. Stand-in before it: `slot`
    'slot.hud.final': 'slot.hud.final',              # the HUD's slot of a final form: the rim in the gold of card.frame.evolved, a fixed piece of 220 px square (P2C-179 (a), (g); kit load 3). Stand-in: `slot.hud`; see slot(final=True)
    'seal.star.pale': 'seal.star.pale',              # the cream star on the HUD's level seal; the red wax star stays on the heads' seal
    'pause.box': 'button.iconbox.pause', # the HUD's Pause box as a piece of its own (kit piece button.iconbox/pause; before the switch `button.iconbox`)
    'button.disabled': ('button.disabled', 'button.disabled.run970'),   # a dead button of either kind, laid (P2C-67 (f)); two takes, picked by dead_plate() (P2C-128 (e)); before the switch None: the state by code
    'plinth': 'plinth',       # the turning plinth (kit order 3.32; P2C-122 (g), take 1 with the round stud): its row's `size` gives the proportion and its PLINTH_ROW_STAND the feet's line; before the switch None: the placeholder
    'button.dock': 'button.dock',        # Main's door, painted with no end rivets (P2C-91 (a); kit order 2.5); before the switch `button.small` in iron
    # the kit switch of Dec 1 (SWITCH-PARTS.tsv): hook, the piece; None: the stand-in the widget names is drawn
    'header.bar': 'header.bar',          # the bar of a page's header (kit order 2.8); a head inside a panel keeps `header.plate` (2.10). Stand-in: `header.plate`
    'plate.wallet': 'plate.wallet',      # the wallet's plate on a header. Stand-in: `plate.stat`
    'section.pill': 'section.pill',      # the iron pill with two rivets of a section head. Stand-in: `pill.dark`
    'button.second2': 'button.second2',  # the tall plate of a word with a helper line. Stand-in: `button.iron`
    'plate.notice': ('plate.notice', 'plate.notice.stud'),   # the passing notice's frame and its stud (9 px: NOTICE_STUD's 3 pt), laid at each end. Stand-in: the plate by code
    'plate.lesson': ('plate.lesson', 'plate.lesson.stud'),   # the lesson's frame, on one line and on more, and its stud (18 px: LESSON_STUD's 6 pt). Stand-in: `plate.pointed` on one line, the plate by code on more
    'crest': ('panel.crest', 'seal'),    # a head's crest built from three: the sprig (panel.crest), its mirror, the seal between them with its star (P2C-130; the order's 1.5, 1.6). Stand-in: None, the first panel.crest, one piece with its seal
    'seal.star.wax': 'seal.star.wax',    # the red wax star laid on every `seal` the library draws (w.seal, w.crest). Stand-in: None, the first seal
    'tile.chosen': 'well.art.chosen',    # the chosen picture tile on well.art (dk/tiles.py). Stand-in: a gold line by code over the rim
    'tile.locked': 'well.art.locked',    # the locked picture tile's darker ground (dk/tiles.py); the padlock stays an icon. Stand-in: well.art, and black 25% where ground='dim'
    'plate.note': 'plate.note',          # the note's plate (w.note). Stand-in: the plate by code
    'strip.parchment': 'strip.parchment',    # the parchment strip (w.parchment_strip). Stand-in: the strip by code
    'button.tool.spent': 'button.tool.spent',           # the spent tool's plate, drawn by the tool (P2C-131 (c)): w.button(kind='tool', state='spent'); the Level up's and the chest's modules ask w.kit_piece. A part drawn by code (kind dashed). Stand-in: button.small in iron, disabled
    'tag.card': 'pill.dark',             # a card's kind (every shape) and its state on the two phones: the dark pill, the take by w.pill_plate(plain=True) (P2C-131 (a) 6). Stand-in: None, `badge` in iron
    'ribbon.card': None,                 # a card's state on the iPad and the computer: the notched ribbon with a dark word (P2C-131 (a) 6); see _card_ribbon(). LANDED in the kit with load 2 (Dec 1) and HELD BACK here, PROPOSAL of the library builder: on the ribbon three tags do not ride a Level up card's rim (MEASURED by the library builder, no render, Dec 1, 5:23 PM MT: 308 against 292 pt on the iPad, 479 against 422 on the computer, at 100%) and are then not drawn (P2C-153 (a)). Set 'ribbon.card' here the day its row holds. Stand-in: `badge` in iron
    'tag.new': 'tag.new',                # the NEW tag: a badge whose word is the key NEW_KEY. Stand-in: `badge`
    'banner.save': 'banner.save',        # the save banner's plate (chrome.banner). Stand-in: `plate.row`
    'pill.pale': 'pill.pale',            # the material pill of a card (w.kind_pill; P2C-108). Stand-in: `badge` in iron
}
KIT_DEAD_SERVES = (10.04, 10.78)         # width to height of the boxes the two dead takes were painted for (1566 by 156 px and 970 by 90 px, STATED on their rows)


def kit_piece(hook):
    """The kit part a hook of KIT_OWED draws today (None: none yet). A screen or the HUD asks by the hook's
    name, so the day the piece lands one line of the library changes and no call does."""
    if hook not in KIT_OWED: raise LayoutError(f'kit_piece: one of {sorted(KIT_OWED)}, not {hook!r}')
    return KIT_OWED[hook]


KIT_DANGER = (('button.danger', 676 / 204), ('button.danger.c.t1', 474.5 / 90))     # the danger plate's takes and the width to height each serves (STATED on their rows: 676 by 204 px; painted for 474.5 by 90 px)


def danger_plate(w, h):
    """The danger button's plate for a box w by h: the take whose served box is nearest in width to height
    (P2C-128 (e), P2C-130 (g)). A take that parts.json does not hold is not picked."""
    have = [t for t in KIT_DANGER if t[0] == 'button.danger' or _has_part(t[0])]
    return min(have, key=lambda t: abs(t[1] - w / h))[0]


def dead_plate(w, h):
    """The dead button's plate for a box w by h: of the takes named in KIT_OWED['button.disabled'], the one whose
    served box is nearest in width to height (P2C-128 (e)). None: no dead plate is loaded; the state stays by code."""
    dead = kit_piece('button.disabled')
    if not dead or isinstance(dead, str): return dead
    r = w / h
    return dead[min(range(len(dead)), key=lambda i: abs(KIT_DEAD_SERVES[i] - r))]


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
                   gold=True, align='right', valign='bottom', name=f'tab {items[i].text} NEW') for i in new]      # bottom: a tag at a lesser Text size keeps its lap on the plate (P2C-147 (m))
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


CHIP_ROW_STEPS = 2      # P2C-97 (c): chips in one row take the role's size or the first step under it (shapes.BTN_LADDER: 0.85), no smaller


def _chip_row(S, items, width):
    """P2C-97 (c), P2C-99 (d): the chips in one row, all in view, where the row is too narrow for them as they
    flow: the words at one size, each on one line or on two (a word of two words breaks at its space), the side
    air of every chip what the row leaves, S.pad at most and never under a tab's (S.pad_s). Tried in this order:
    the role's size on one line, on two, then the first step under it on one line, on two (PROPOSAL of the library
    builder: a word keeps its size before its line). None: the row holds at neither size (the chips then flow onto
    rows at the role's size, as wrap=True lays them).
    -> (size at 100%, drawn size, side air, [lines of each chip], [each chip's width], the chips' height)"""
    if not items: return None
    base = S.type_size('chip'); n = len(items); gaps = (n - 1) * S.gap
    for f in shapes.BTN_LADDER[:CHIP_ROW_STEPS]:
        size = max(min(base, S.label_floor), r05(base * f - 0.249)); drawn = S.grow(size, 'chip')     # the buttons' own ladder (shapes: point 14)
        one = [math.ceil(max(measure.width(y.text, _ms('tab_selected'), drawn) for y in _far_words(S, it, 'chip', 'tab_selected'))) for it in items]
        def two_w(it):
            best = None
            for y in _far_words(S, it, 'chip', 'tab_selected'):
                ws_ = y.text.split()
                if len(ws_) < 2: v = measure.width(y.text, _ms('tab_selected'), drawn)
                else: v = min(max(measure.width(' '.join(ws_[:k]), _ms('tab_selected'), drawn), measure.width(' '.join(ws_[k:]), _ms('tab_selected'), drawn)) for k in range(1, len(ws_)))
                best = v if best is None else max(best, v)
            return math.ceil(best)
        two = [two_w(it) for it in items]
        lines = [1] * n
        while True:
            cw = [o if l == 1 else t for o, t, l in zip(one, two, lines)]
            side = S.pad
            while side >= S.pad_s - TOL:
                ws = [max(S.chip_min_w, c + 2 * side) for c in cw]
                if sum(ws) + gaps <= width + TOL: break
                side -= 0.5
            if side >= S.pad_s - TOL:
                ch = S.grown(S.chip_h, 'chip')
                if max(lines) > 1: ch = max(ch, r05(r05(drawn * 1.2 * 2 + 0.249) + S.pad_s + 0.249))     # PROPOSAL: two lines and a tab's air (half over, half under)
                return size, drawn, side, lines, ws, ch
            save = [(o - t, i) for i, (o, t, l) in enumerate(zip(one, two, lines)) if l == 1 and o - t > 0]
            if not save: break
            lines[max(save)[1]] = 2             # the chip that gives the row most by its second line breaks first
    return None


def _chip_row_or_flow(S, items, width):
    """The plan of _chip_row() where the chips do not hold one row as they flow (or one of them is wider than the
    row); None: they flow (one row as they are, or rows where the row form holds at no size)."""
    try: fh = _chip_cells(S, items, width)[1]
    except LayoutError: fh = None
    if fh is not None and fh <= tap_h(S, S.grown(S.chip_h, 'chip')) + TOL: return None
    return _chip_row(S, items, width)


def chips_h(S, items, width, wrap=True):
    """The height a group of chips needs in that width: one row of touch space (S.tap), or more rows when they wrap.
    wrap=False: one row, whatever the width. wrap='row': as w.chips(wrap='row') lays them."""
    if wrap not in (True, False, 'row'): raise LayoutError(f"chips wrap= is True, False or 'row', not {wrap!r}")
    if not wrap: return tap_h(S, S.grown(S.chip_h, 'chip'))
    items = [words(i) for i in items]
    if wrap == 'row':
        p = _chip_row_or_flow(S, items, width)
        if p: return tap_h(S, p[5])
    return _chip_cells(S, items, width)[1]


def chips(S, box, items, selected=0, *, focus=None, wrap=True, name='chips'):
    """Chips (filters, sub-tabs), each as wide as its word. The box is the group's touch space: cut it with
    chips_h(). They start at the left and take a new row when the row is full; a chip's word grows with the
    Text size (PROPOSAL: it is set in mixed case).
    wrap=False: one row that scrolls sideways where the chips do not fit (KIT-GAP-RULINGS G19: the Bestiary's land
    row), the chosen chip brought whole into view and clear of the fade (P2C-120: the row fades out over S.fade_w
    at each side where more of it lies; w.Scroll(fade=True)). .cells are the chips' boxes on the screen (one that
    is scrolled out lies outside the box); .fades the fade's width at the left and the right, 0 where none.
    wrap='row' (P2C-97 (c), P2C-99 (d): the Armoury's four section chips on the upright phone): the chips stand in
    one row, all in view, where the row is too narrow for them as they flow: the words at one size (the role's, or
    the first step under it), a word of two words on two lines where it must (`Evolved` over `Forms`), the side
    air what the row leaves, never under a tab's (S.pad_s). Where the row holds at neither size the chips flow
    onto rows as wrap=True lays them (a larger Text size). .size, .lines, .side say what was taken; .rows how
    many rows. Cut the box with chips_h(..., wrap='row')."""
    items = [words(i) for i in items]
    if wrap not in (True, False, 'row'): raise LayoutError(f"chips wrap= is True, False or 'row', not {wrap!r}")
    if wrap == 'row':
        p = _chip_row_or_flow(S, items, box.w)
        if p:
            size, drawn, side, lines, ws, ch = p; rh = tap_h(S, ch)
            need(S, box, "chips (the box is their touch space: cut it with chips_h(..., wrap='row'))", h=rh)
            x = box.x; cells = []; kids = []
            for cw_ in ws: cells.append(Box(x, box.y + (rh - ch) / 2, cw_, ch)); x += cw_ + S.gap
            for i, (it, c, ln) in enumerate(zip(items, cells, lines)):
                sel = i == selected
                e = el(c, f'chip {it.text}', role='chip', part='chip', state='selected' if sel else 'unselected', focus=(focus == i),
                       style='tab_selected' if sel else 'tab_unselected', size=size, scales=True, lines=2 if ln == 2 else None, pad=side)
                it.put(e); kids.append(e)
            kids[0]['note'] = (f'chips in one row (P2C-97 (c)): the words at {size:g} (the role is {S.type_size("chip"):g}), '
                               f'{sum(1 for l in lines if l == 2)} on two lines, {side:g} pt of side air')
            g = group(union(cells), kids, name); g.cells = cells; g.size = size; g.lines = lines; g.side = side; g.rows = 1
            return g
    if not wrap:
        ch = S.grown(S.chip_h, 'chip'); rh = tap_h(S, ch); x = 0; cells = []
        need(S, box, 'chips (the box is their touch space: cut it with chips_h(..., wrap=False))', h=rh)
        for it in items: cells.append(Box(x, (rh - ch) / 2, chip_w(S, it), ch)); x = cells[-1].x1 + S.gap
        row = Scroll(S, box.top(rh), across=True, content_w=max(box.w, x - S.gap), fade=True, name=name)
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
    g.size = S.type_size('chip'); g.lines = [1] * len(cells); g.side = S.pad; g.rows = len({c.y for c in cells})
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


PILL_TAKES = (('pill.dark', 90), ('pill.dark.riveted', 156))      # the riveted dark pill's takes and the height each is painted at, px (MEASURED by the loader on the rows)
PILL_PLAIN = (('pill.dark.plain', 72), ('pill.dark.plain.h160', 160))     # its takes with no rivets (a small tag: nothing stands under the word's ends)


def pill_plate(S, h, plain=False):
    """The dark pill's take for a pill drawn h pt high (P2C-130 (g): by drawn height): the take whose painted height
    is nearest the drawn height in px, by ratio. plain=True: of the takes with no rivets (PROPOSAL of the library
    builder for a card's small tags, whose box holds the word and S.pad_s at each end: a rivet would lie under the
    word). A take that parts.json does not hold is not picked; with none of the plain ones, the riveted pill."""
    have = [(pid, ph) for pid, ph in (PILL_PLAIN if plain else ()) if _has_part(pid)] or [(pid, ph) for pid, ph in PILL_TAKES if pid == 'pill.dark' or _has_part(pid)]
    px = h * S.k
    return min(have, key=lambda t: abs(math.log(px / t[1])))[0]


def _kit_row(pid):
    """The row of a part in parts/parts.json, or None."""
    _floor_on(pid, None)        # reads the file once
    r = _KIT.get('parts', _KIT).get(pid)
    return r if isinstance(r, dict) else None


def _copy_of(pid):
    """The part a row of parts.json copies ({"copy_of": ...}), or None."""
    return (_kit_row(pid) or {}).get('copy_of')


def _has_part(pid): return _kit_row(pid) is not None


def pill(S, box, w, *, icon=None, tone=None, align='left', valign='center', name=None):
    """A dark pill with a number or a short count. It is as wide as its words; the box is its room."""
    w = words(w); ph = S.grown(S.pill_h, 'count'); ih = r05(S.drawn('count') * 1.0)
    pe = _clear_ends(S, pill_plate(S, ph), ph, S.pad, icon=bool(icon))
    pw = math.ceil(width_of(S, w, 'count')) + (icon_w(icon, ih) + S.pad_s / 2 if icon else 0) + 2 * pe
    b = _sized(S, box, pw, ph, align, valign)
    e = el(b, name or w.label(), role='read', part=pill_plate(S, b.h), icon=icon_id(icon), icon_h=ih if icon else None,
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


WALLET_AIR = 0.5        # P2C-159 (a): of S.pad_s, the air from the wallet's rivet to its coin and from its figure to the other rivet


def wallet_ends(S, pid, h):
    """From the wallet plate's end to its coin, and from its figure to the plate's other end: the rivet's reach and
    half of S.pad_s of air (4 pt on the touch shapes, 5.5 px on the computer), not the whole S.pad_s of
    plate_pad(). P2C-159 (a), which amends G2R-5 (2) for the wallet alone: MEASURED by the lead on UI75-3_m1, the
    painted coin starts about 3.8 pt after the rivet. The coin keeps the figure's size (P2C-159 (b))."""
    return r05(max(plate_ends(pid, h)) + S.pad_s * WALLET_AIR + 0.249)


def wallet(S, box, amount, *, align='right', valign='center', name='wallet'):
    """The wallet on a header: a small riveted plate with the coin and the gold, with thousands commas (rule WL;
    RULINGS-G2 G2R-13 point 23, G2R-13a point 19; its ends: wallet_ends(), P2C-159 (a)). The plate is wallet_h(S) high and as wide as its figure asks;
    the figure stands in the role `wallet`. The box is its room. amount: a whole number, or words where the
    wallet is not a number yet: F('–', 'wallet: not modelled (rule FX)')."""
    amount = amount if isinstance(amount, Words) else Words('free', num(amount), what='gold in the wallet')
    ph = wallet_h(S); ih = r05(S.drawn('wallet') * 1.0); wp = kit_piece('plate.wallet') or 'plate.stat'; ends = wallet_ends(S, wp, ph)
    pw = math.ceil(width_of(S, amount, 'wallet')) + icon_w('coin', ih) + S.pad_s / 2 + 2 * ends
    b = _sized(S, box, r05(pw + 0.249), ph, align, valign)
    e = el(b, name, role='read', part=wp, icon=icon_id('coin'), icon_h=ih, gap=r05(S.pad_s / 2), pad=[ends, ends],
           style=style_for('wallet'), **S.type('wallet'))
    return amount.put(e)


def badge_h(S):
    """A badge's height: S.badge_h, and as much more as its word grows with the Text size (RULINGS-5 L2).
    A tag drawn at a lesser Text size than its layout's (P2C-147 (m), P2C-153 (a)): give shapes.at(S, that size)
    in S's place, here and to every badge call."""
    return r05(S.badge_h * S.text_scale + 0.249)


from .el import STYLES as _STYLES
_BADGE_LOOKS = {False: ('iron', 'small_bold'), True: ('gold', 'ink_tag'),
                'word': ('iron', 'badge_gold' if 'badge_gold' in _STYLES else 'small_gold')}      # `badge_gold`: the tool's style for the painted gold of a state badge's word (24 (b)); `small_gold` until styles.json holds it


def _badge_look(gold):
    if gold is None: gold = False
    if gold not in _BADGE_LOOKS: raise LayoutError("a badge's gold=: False (the dark plate, a cream word), True (the gold face) or 'word' (the dark plate, the word in gold)")
    return _BADGE_LOOKS[gold]


def _badge_icon_h(S): return r05(S.drawn('badge'))


BADGE_FIELD = 12 / 72       # badge.iron: from its top, its foot and its two ends to its inner field, past the rim, as a share of its height (MEASURED by the library builder on redraw/badge.iron.png, 583 by 72 px, at its middle column and middle row, Dec 1, 6:00 PM MT: the field runs from row 12 to row 60, and from column 12)


TICK_SHARE = 0.3       # D: the tick badge is no wider than this share of its tile's width (the lead, Dec 2, 3:05 AM MT)


def tick_badge(S, cell, name='worn tick badge'):
    """The mark of the thing worn or ridden on a tile with no words (P2C-28; P2C-45 (b); P2C-65 (a)): a gold tick
    badge at the tile's upper right, inside its rim (S.badge_h square, half of S.pad_s in from the two edges). The
    tick is a mark: one size at every Text size, whole inside the badge's field (P2C-183 (a)).
    STAND-IN (K): the badge plate with `icon.tick` and no word; the kit has no tick badge. The plate is the iron
    face (PROPOSAL of the library builder under P2C-147 (i), a kit icon is laid only on a ground it reads on: the
    kit's tick is painted gold, and on the gold face it stands at 1.03 to 1 by the two mean colours, MEASURED by
    the Loadout writer on the kit's files, Dec 1, 1:40 PM MT; on the dark plates the gold icons stand 5.3 to 6.9
    to 1 by the same measure).
    Lifted from the Loadout's module, where three screens took it (the Loadout, the Outfitter, the Stable)."""
    if _add('D'):
        # D (the lead, Dec 2, 3:05 AM MT, for P2C-194): a square badge, no wider than 0.3 of the tile's width, in the
        # tile's top right corner, on its rim. It was as wide as the plate's two rivets ask (31 of a 60 pt tile on the
        # upright phone) and hid the rider's head. STAND-IN: the kit has no tick badge; the `badge` plate is drawn
        # square, as stamp 21 drew it, so its rivet ends are drawn squeezed: a square tick badge without rivets is owed.
        d = min(S.badge_h, math.floor(cell.w * TICK_SHARE * 2 + 1e-6) / 2)
        need(S, cell, 'tick badge', w=d, h=d)
        field = d * (1 - 2 * BADGE_FIELD); th = math.floor(field * 2 + 1e-6) / 2
        while th > 1 and icon_w('tick', th) > field + TOL: th -= 0.5
        return el(Box(cell.x1 - d, cell.y, d, d), name, part='badge', state='iron', icon=icon_id('tick'), icon_h=th,
                  note='STAND-IN: `badge` (iron face) drawn square with `icon.tick` stands in for a tick badge; the kit has none. '
                       'OWED by the kit: a square tick badge without rivets')
    d = S.badge_h; inset = r05(S.pad_s / 2)
    # as wide as the tick and the plate's two rivets ask (the tick's size is the same)
    _f = d * (1 - 2 * BADGE_FIELD); _t = math.floor(_f * 2 + 1e-6) / 2
    while _t > 1 and icon_w('tick', _t) > _f + TOL: _t -= 0.5
    bw = math.ceil((icon_w('tick', _t) + 2 * max(plate_ends('badge', d, 'iron'))) * 2 - 1e-6) / 2
    need(S, cell, 'tick badge', w=bw + 2 * inset, h=d + 2 * inset)
    # P2C-183 (a): a mark is not text. The tick does not grow with the Text size and stands whole inside the badge's
    # field (BADGE_FIELD in from each edge): as high as the field holds it, its width with it. PROPOSAL of the library
    # builder for the size: the largest that is whole inside the field (11.5 pt on the phones, 14 on the iPad, 21.5 px
    # on the computer; the badge style's size at 100%, 12, 16 and 26, is wider or higher than the field).
    field = d * (1 - 2 * BADGE_FIELD); th = math.floor(field * 2 + 1e-6) / 2
    while th > 1 and icon_w('tick', th) > field + TOL: th -= 0.5
    return el(Box(cell.x1 - inset - bw, cell.y + inset, bw, d), name, part='badge', state='iron',
              icon=icon_id('tick'), icon_h=th,
              note='STAND-IN: `badge` (iron face) with `icon.tick` stands in for a tick badge; the kit has none')


def badge(S, box, w, *, gold=False, icon=None, align='left', valign='top', name=None, card=False):
    """A small label tab on a card (New, Owned, Weapon). As wide as its word; the box is its room.
    gold: False: the dark plate with a cream word (a kind: Weapon, Relic). 'word': the dark plate with the word in
    gold (a state on parchment: Mutation, Evolve Ready, New; fourth corrections list, 24 (b)). True: the gold face
    with a dark word (`Evolution`; a mark on a dark ground). icon: an icon before the word (the Mutation's horseshoe).
    w=None with icon=: the icon alone on the plate (w.badge(S, box, None, icon='padlock'): a locked door's tab).
    card=True (the library's cards set it; P2C-131 (a) 6): a card's plates as painted, in the badge's own box. The kind
    (gold=False) stands on the dark pill on every shape; the state (gold='word') on the dark pill with gold letters on
    the two phones, and on the iPad and the computer on the kit's notched ribbon, `ribbon.card`, its word dark and
    clear of the two notches (_card_ribbon(); the row's `clear_from`), once KIT_OWED['ribbon.card'] is set: today it
    is held back and the iron badge stands in (see the line in KIT_OWED). A state with an icon before its word keeps
    the iron badge there (PROPOSAL of the library builder, see _card_ribbon())."""
    bh = badge_h(S); state, st = _badge_look(gold)                    # RULINGS-5 L2: the word grows, and the plate with it
    if w is None:
        # an icon alone (a padlock riding a locked door's top edge): as wide as the icon and S.pad_s at each side
        if not icon: raise LayoutError('a badge carries a word, an icon before its word, or an icon alone: give w or icon=')
        ih = _badge_icon_h(S); bw = max(bh, math.ceil(icon_w(icon_id(icon), ih) + 2 * S.pad_s))
        return el(_sized(S, box, bw, bh, align, valign), name or f'badge {icon}', part='badge', state=state, icon=icon_id(icon), icon_h=ih)
    w = words(w); bw = _badge_w(S, w, gold, icon, card=card); tg = _new_tag(w, icon)
    if tg:
        # the kit switch: NEW is the painted gold tag with a dark word, whatever gold= says (the tag has one face).
        # P2C-147 (m): it is drawn at the largest of the three Text sizes that holds in its room, never under its
        # 100% size (MEASURED: the Store's tabs at 150%, where the tag with its two rivets asks 97 pt in 84)
        T = next((t for t in map(lambda x: shapes.at(S, x), shapes.tag_scales(S)) if _badge_w(t, w, gold, icon) <= box.w + TOL), shapes.at(S, 1.0))
        e = el(_sized(T, box, _badge_w(T, w, gold, icon), badge_h(T), align, valign), name or f'badge {w.text}', part=tg, style=TAG_STYLE, **T.type('badge'))
        if T is not S: e['note'] = f'the NEW tag at Text size {T.text_scale * 100:g}%, the largest that holds in its room of {box.w:g} pt (P2C-147 (m)); at {S.text_scale * 100:g}% it asks {bw:g} pt'
        return w.put(e)
    e = el(_sized(S, box, bw, bh, align, valign), name or f'badge {w.text}', part='badge', state=state, style=st, **S.type('badge'))
    if card and gold in (False, None, 'word'):
        rb = _card_ribbon(S, gold, icon, card)
        if rb: e['part'] = rb; e['style'] = TAG_STYLE; e.pop('state', None)
        elif gold == 'word' and not S.is_phone and not kit_piece('tag.card'): e['note'] = 'STAND-IN: the iron badge for the card\'s state ribbon, ribbon.card, landed in the kit and held back by the library until its row holds on a card\'s rim (P2C-131 (a) 6)'
        elif kit_piece('tag.card'):
            e['part'] = pill_plate(S, bh, plain=True); e.pop('state', None)
            if gold == 'word' and not S.is_phone: e['note'] = 'STAND-IN: the plain dark pill with the word in gold, as on the phones, for the card\'s state ribbon, ribbon.card, which stays loaded and not drawn (P2C-192 (e); the lead, Dec 1, 8:55 PM MT)'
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
    """A section's heading, as the references draw it (RULINGS-G2 G2R-13 point 33; P2C-45 (j)). Its word is marked
    w.at_edge(.., 'whole') (stamp 24): in a window that scrolls a head shows whole or not at all at the foot
    (P2C-186 (b)). The forms are _section_head()'s."""
    return at_edge(_section_head(S, box, w, form=form, rail=rail, tone=tone, width=width, row=row, name=name), 'whole')


def _section_head(S, box, w, *, form='rules', rail=False, tone=None, width=None, row=None, name=None):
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
    ph = section_pill_h(S); sp = kit_piece('section.pill'); ends = plate_pad(S, sp or 'pill.dark', ph, S.pad)
    pw = min(box.w, math.ceil(width_of(S, w, 'section_pill', 'heading')) + 2 * ends)
    if rail:
        pb = Box(r05(box.cx - pw / 2), box.y - ph / 2, pw, ph)
    else:
        b = box.top(strip_h(S)); pb = b.centre(w=pw, h=min(ph, b.h))
    e = el(pb, nm, part=sp or 'pill.dark', style='heading', note=None if sp else 'STAND-IN: pill.dark for the iron pill with two rivets (kit list)', **S.type('section_pill')); w.put(e)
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


BLOCK_BOX = 'box.block'     # the tool's part: the stat plate's picture (`plate.stat`) cut as a nine-slice with corners of 5 pt


def block_box(S, box, name='block box'):
    """The thin box round a block of a panel (a results block; P2C-47 (e), P2C-55 (c)): `plate.stat` at the block's
    size, which is the tool's part `box.block`. It is the box, not a stand-in (P2C-143 (c), item 58: `plate.stat`
    at block size ends the `box.block` stand-in; there is no stand-in after it): no STAND-IN sentence is written.
    The block's content keeps w.frame_in(S, w.BLOCK_BOX) inside it."""
    return el(box, name, part=BLOCK_BOX)


STAT_FIELD = (28 / 229, 27 / 229)      # plate.stat: from its top and its foot to its inner field, past the rim and its inner line, as shares of its height (MEASURED by the library builder on plate.stat.plate.webp, 2078 by 229 px, at two columns, Dec 1, 5:54 PM MT: the field runs from row 28 to row 202). The plate is scaled by its height, so its rim grows with it


def _stat_ink(S):
    """(over, under): how far the first label's capitals stand under their line's top, and the last number's base
    line over its line's foot, read on the two faces: what a stat plate's words may lend to its rim."""
    lf = S.drawn('fine') * 1.2; ln = S.drawn('number') * 1.2
    return _cap_top(S, 'fine', lf), ln - _cap_top(S, 'number', ln) - measure.cap_height(_ms(_rs('number')), S.drawn('number'))


def _stat_edge(S, h):
    """From a stat plate's top and foot to its rows' boxes when it is h high: so much that the first label's
    capitals and the last number's feet stand FRAME_AIR of S.pad_s inside the plate's field (P2C-188 (c) (1))."""
    o, u = _stat_ink(S); air = FRAME_AIR * S.pad_s
    return max(0, STAT_FIELD[0] * h + air - o, STAT_FIELD[1] * h + air - u)


def stat_plate_h(S, stats, width):
    """The height a stat plate needs: S.stat_h, or more when a label takes two lines, the numbers take two rows or
    the words are larger (a larger Text size). P2C-188 (c) (1): what the plate holds stands inside its inner field
    (w.STAT_FIELD, past the rim) at every Text size; the plate grows by what its words ask, and the words are not
    made smaller."""
    rows = _stat_rows(S, width, stats); n = len(rows); hs = sum(_stat_row_h(S, r) for r in rows)
    h = max(S.stat_h, hs + S.pad_s * (n + (1 if n > 1 else 0)))
    o, u = _stat_ink(S); air = FRAME_AIR * S.pad_s; gaps = S.pad_s * (n - 1)       # the rows' gaps: what they had before the ruling
    for f, lend in ((STAT_FIELD[0], o), (STAT_FIELD[1], u)):
        h = max(h, (hs + gaps + 2 * (air - lend)) / (1 - 2 * f))
    return r05(h + 0.249)


def stat_plate(S, box, stats, *, name='stat plate'):
    """A plate of numbers: stats is a list of (label words, value words, icon or None), side by side with a rule
    between. Each number gets the width its words need. Cut its box with stat_plate_h()."""
    inner = box.inset(S.pad_s, 0); kids = []; rows = _stat_rows(S, box.w, stats)
    if stat_plate_h(S, stats, box.w) > box.h + 0.5:
        raise LayoutError(f'{name} needs {stat_plate_h(S, stats, box.w):g} pt and its box is {box.h:g} pt high: cut its box with w.stat_plate_h()')
    hs = [_stat_row_h(S, r) for r in rows]
    edge = max(S.pad_s / 2 if len(rows) > 1 else 0, _stat_edge(S, box.h))     # clear of the rim (P2C-188 (c) (1))
    edge = min(edge, (box.h - sum(hs)) / 2)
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
          The total is not a row (P2C-80 (a): no `Total gold` label): under the lines a rule, then w.gold_block()
          with the note centred under it, as the Results lays it. kind='total' stops and says so.
          'head': a heading over rows (`Collected`, `Damage by weapon`), `fine`, dim.
          'note': a line in `small`, dim (`Already in your purse`).
          'detail': a line in `small` that wraps and has no amount (R39: an achievement's count).
    amount: words (F(num(60), 'gold')), or a whole number, which is written as the game writes one.
    tone: for the label ('dim', 'gold', 'good', 'danger'). The amount is gold on a gold line and the plain number
    on every other: styles.json holds a number in two styles only, plain and gold, so a 'dim' line has a dim
    label, a grey coin (the tool's `"icon_filter": "dim"`, P2C-47 (d), P2C-55 (b)) and a plain amount."""
    KINDS = ('line', 'head', 'note', 'detail')

    def __init__(self, label, amount=None, kind='line', tone=None):
        if kind == 'total': raise LayoutError("a total is not a result row (P2C-80 (a): no `Total gold` label; the key has left the text file): "
                                              "under the lines draw w.rule(), w.gold_block(S, box, amount) and the note centred under it")
        if kind not in self.KINDS: raise LayoutError(f'result row kind must be one of {self.KINDS}, not {kind!r}')
        if kind in ('head', 'detail') and amount is not None: raise LayoutError(f'a {kind} row has no amount')
        self.label = words(label); self.kind, self.tone = kind, tone
        self.amount = None if amount is None else Words('free', num(amount), what=f'{self.label.text} amount') if isinstance(amount, int) else words(amount)

    def parts(self):
        k, t = self.kind, self.tone
        # G2R-13 Part 2, P2-4 and `victory Q5`: a gold line is a fact row (label `body` Bold, amount `value` Bold, the coin on
        # every line, pitch 1.1); the note in `small`
        P = shapes.LIST_PITCH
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
        top = S.pad_s if (r.kind == 'head' and i) else 0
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
LONGEST_KEY = 'longest_key'           # the layout key that names another text key's bound for an element (ruled by the lead, Dec 2, 12:54 AM MT; dk/measure.py reads it, the tool lets it through from release 6)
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


def _gold_far(S, key, bound, ln):
    """The longest words the block's figure may be: the longest value of its own key (a chest's gold: its row of
    the text file or of strings.KEY_LONGEST), or, where the caller names another bound, the key's words with the
    blanks filled by that key's longest values (measure.longest_as(), the lint's own reading of "longest_key";
    the call agreed with the text tools builder, Dec 2, 12:57 AM MT)."""
    if not bound: return strings.longest(key)
    if hasattr(measure, 'longest_as'):
        got = [measure.longest_as(key, bound, _ms(st or _rs(ln.role)), S.drawn(ln.role)) for st in ln._sts()]
        bad = next((why for wd, why in got if wd is None), None)
        if bad: raise LayoutError(f'gold_block bound={bound!r}: {bad}')
        return max((wd for wd, _ in got), key=lambda wd: max(width_of(S, Words('free', wd), ln.role, st) for st in ln._sts()))
    blanks = strings.used(key)
    if len(blanks) != 1: raise LayoutError(f'gold_block bound=: `{key}` has {len(blanks)} blanks; one is filled')
    return strings.longest(key, **{blanks[0]: strings.longest(bound)})


def gold_block_w(S, amount, war=None, key=GOLD_KEY, bound=None):
    """The width of the gold block: as wide as the longest value of its keys needs (the text file's placeholder
    table), so the plate has one width whatever was paid and an amount can never outgrow it. bound: see gold_block()."""
    g, wl = _gold_lines(S, amount, war, key)
    far = lambda key, ln, bound=None: L(Words('free', _gold_far(S, key, bound, ln), what='the longest value of ' + (bound or key)), ln.role, tone=ln.tone, icon=ln.icon).width(S)
    drawn = L(Words('free', g.w.text, what='the figure as drawn'), g.role, tone=g.tone).width(S) if bound else g.width(S)      # with a bound named, the key's own longest value is not this block's
    plate = max(drawn, far(key, g, bound)) + icon_w('icon.coin', _gold_coin_h(S)) + 2 * S.pad_s + 1 + 2 * _gold_ends(S)
    return r05(max(plate, (max(wl.width(S), far('run.chest.war_gold', wl)) + 2 * S.pad) if wl else 0) + 0.249)


def _gold_ends(S):
    """From the gold pill's end to its coin and from its figure's room to its other end (stamp 23)."""
    ph = S.gold_block_h
    return plate_pad(S, pill_plate(S, ph), ph, S.pad)


def price_pill_w(S, price):
    """The width of the price pill: as wide as the longest price needs, one width whatever is asked."""
    return gold_block_w(S, price, None, PRICE_KEY)


def price_pill(S, box, price, *, align='center', valign='center', name='price'):
    """The price on its pill (the Buy prompt, `store 8`): the gold block's plate, S.gold_block_h high, with the
    coin, the upright line and the figure `{price}` in `number_l`, gold: no plus sign, so a price never reads as
    gold won. Cut the room with gold_block_h(S) and price_pill_w(S, price). .plate is the pill."""
    return gold_block(S, box, price, None, align=align, valign=valign, name=name, key=PRICE_KEY)


def gold_block(S, box, amount, war=None, *, align='center', valign='center', name='chest gold', key=GOLD_KEY, bound=None):
    """The gold block (G2R-13 Part 2, P2-55, `chest 9`): one block for the chest, Victory and Defeat. A dark pill
    S.gold_block_h high: the coin, an upright gold line, the figure `+{amount}` in `number_l`, gold, nothing
    else (P2C-10). war: the war chest's amount, `War chest: +{amount}` on one line in `small` Bold on a dark pill
    centred just over the block (R23's `fine` is amended). It is read, not pressed. .war is that pill.
    The box is its room: the block is set in it by align and valign. Cut the room with gold_block_h() and
    gold_block_w(). amount 0 is drawn as +0; amount may be words (F('—', ...): a total with nothing to count),
    drawn as they are. .plate is the pill.
    bound (the lead, Dec 2, 12:53 and 12:54 AM MT): the text key whose longest value the block is laid for, where
    that is not the chest's. Left out, the block holds the most one chest pays (the bound of `run.chest.gold`). A
    run's total is not a chest's: Victory and Defeat give bound='run.hud.gold' (the run's gold), to gold_block()
    and to gold_block_w() alike. The amount's element then carries "longest_key": the bound, which the lint's
    --longest fills it by (from the tool's release that takes the key). .amount is that element.
    K: no stand-in since the kit switch (P2C-147 (p)). The coin is the kit's coin stack (`icon.coin`, loaded Dec
    1, 11:50 AM MT); the pill is the dark pill's take (w.pill_plate()), which the kit's table gives the gold pill
    and the chest's `+150` (STATED: references/kit/KIT-PARTS.md lines 98 and 204)."""
    if key not in (GOLD_KEY, PRICE_KEY): raise LayoutError(f'gold_block key: {GOLD_KEY!r} or {PRICE_KEY!r} (w.price_pill)')
    g, wl = _gold_lines(S, amount, war, key)
    bw = gold_block_w(S, amount, war, key, bound); bh = gold_block_h(S, war is not None)
    if bh > box.h + TOL: raise LayoutError(f'{name} needs {bh:g} pt and its room is {box.h:g} pt high: cut it with w.gold_block_h()')
    b = _sized(S, box, bw, bh, align, valign); ph = S.gold_block_h; ch = _gold_coin_h(S); cw = icon_w('icon.coin', ch)
    pb = b.bottom(ph); inner = pb.inset(_gold_ends(S), 0)
    cb = inner.left(cw).centre(h=ch); lx = cb.x1 + S.pad_s
    amt = g.make(S, Box(lx + 1 + S.pad_s, pb.y, inner.x1 - lx - 1 - S.pad_s, ph), align='center', name=f'{name} amount')
    if bound and 'text_key' in amt and el_mod.tool_takes(LONGEST_KEY): amt[LONGEST_KEY] = bound      # words that are no key (Defeat's dash) have nothing to fill: the key on them would be a MISS of the lint
    kids = [el(cb, f'{name} coin', icon='icon.coin', icon_h=ch),
            rule(S, Box(lx, pb.y + r05(ph / 4), 1, ph - 2 * r05(ph / 4)), across=False, name=f'{name} line'), amt]
    plate = el(pb, f'{name} plate', role='read', part=pill_plate(S, pb.h), children=kids)
    out = [plate]; wp = None
    if wl:
        wh = S.line_h('small'); ww_ = min(b.w, r05(max(wl.width(S), L(Words('free', strings.longest('run.chest.war_gold'), what='the longest value of run.chest.war_gold'), wl.role, tone=wl.tone).width(S)) + 2 * S.pad + 0.249))
        wb = Box(r05(b.cx - ww_ / 2), b.y, ww_, wh)
        wp = el(wb, f'{name} war chest pill', role='read', fill=WAR_PILL['face'], stroke=WAR_PILL['rim'], stroke_w=1, radius=r05(wh / 2),
                children=[wl.make(S, wb.inset(S.pad, 0), align='center', name=f'{name} war chest')],
                note='STAND-IN: a dark pill drawn by code for the war chest line over the gold block (P2C-10; K)')
        out.insert(0, wp)
    e = group(b, out, name); e.plate = plate; e.war = wp; e.amount = amt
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
    if _add('I'):
        # I (the lead, Dec 2, 3:05 AM MT; MEASURED by the HUD writer in his layouts, 3:01 AM MT: the marks stood at
        # 1, 6, 10.5, 15, 20 in a 28 pt slot and a browser, which draws a picture's box on whole points, gave them
        # pitches of 5, 5, 4, 5): like pictures in a row keep one pitch. The mark's side, the pitch and the first
        # mark's place are whole points counted from the slot's own corner (a slot laid on a whole point of the
        # page has its marks on whole points; one laid on a half point keeps them half a point off, all alike).
        p = math.floor(box.w / 4 + 0.5); step = math.floor(min(p * 1.25, (box.w - p - 2) / 4) + 1e-6)
        x0 = box.x + math.floor((box.w - (4 * step + p)) / 2 + 1e-6); y = box.y + math.floor(box.w - p - 1 + 1e-6)
        return [part(Box(x0 + i * step, y, p, p), 'pips', state=f'diamond {"filled" if i < rank else "empty"}',
                     name=f'{name} pip {i + 1}') for i in range(RANKS)]
    p = r05(box.w / 4)
    step = min(p * 1.25, (box.w - p - 2) / 4); x0 = box.cx - (4 * step + p) / 2; y = box.y1 - p - 1
    return [part(Box(r05(x0 + i * step), r05(y), p, p), 'pips', state=f'diamond {"filled" if i < rank else "empty"}',
                 name=f'{name} pip {i + 1}') for i in range(RANKS)]


def slot(S, box, art=None, *, rank=None, state=None, empty=False, name='slot', hud=False, final=False):
    """An item slot, empty or holding painted art (a path from art/art_index.json). empty=True: a slot nothing is
    carried in, at low opacity (KIT-GAP-RULINGS G14). rank=: the ranks held by the thing carried (0 to 5): the
    five rank marks along the slot's foot (P2C-57, w.slot_ranks). hud=True: the HUD's slot, kit_piece('slot.hud')
    (P2C-67 (f); landed with kit load 2, Dec 1: a fixed piece with a thin pale rim). final=True with hud=True: the
    slot of a final form (an evolved or a fused weapon), kit_piece('slot.hud.final'), its rim the gold of
    card.frame.evolved (P2C-179 (a), (g)); it has no rank marks. Until that piece lands the HUD's slot stands in."""
    if rank is not None and (empty or not art): raise LayoutError('slot rank=: the rank of a thing carried (give its art); an empty slot has none')
    if final and (not hud or empty or not art or rank is not None):
        raise LayoutError('slot final=True: the HUD\'s slot of a final form (hud=True, its art, no rank): P2C-179 (a), (g), P2C-166 (b)')
    kids = [picture(box.inset(math.floor(box.w * 0.08 + 0.5) if _add('I') else r05(box.w * 0.08)), art, name=f'{name} art', fit='contain')] if art else None      # I: the art's box on whole points in the slot
    if rank is not None: kids += slot_ranks(S, box, rank, name=f'{name} rank')
    pid = ((kit_piece('slot.hud.final') if final else None) or kit_piece('slot.hud')) if hud else 'slot'
    e = _lit(el(box, name, part=pid, state=_states(state), children=kids, opacity=EMPTY_SLOT if empty else None))
    if final and not kit_piece('slot.hud.final'): e['note'] = 'STAND-IN: the HUD\'s slot for the gold-rim slot of a final form, slot.hud.final, asked and not landed (P2C-179 (g))'
    return e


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


def build_strip(S, box, items, cols=6, *, names=False, of=RANKS, ready=(), large=False, fit=None, name='build strip', at=None):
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
    slots', .fit what strip_fit() found (the painted form). The box is in page space; a caller that lays the strip in
    a space of its own names where that stands on the page with at=(x, y) (ready_frame() asks it)."""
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
            # one READY slot for the HUD, the Level up and the library (the lead, Dec 1, 9:12 PM MT): the frame's body centred on the slot,
            # P2-30's star over the piece's own spark, on every shape
            kids += ready_frame(S, sb, f'{name} slot {i + 1}', at=at)
        if i in ready:
            if large and S.is_phone: pass
            elif large:
                wd = K('run.hud.ready'); tw = math.ceil(width_of(S, wd, 'hud_tag')) + S.pad_s; th = math.ceil(S.drawn('hud_tag') * 1.25)
                tb = Box(r05(sb.cx - tw / 2), r05(sb.y - th * 0.6), tw, th)
                kids.append(part(tb, pill_plate(S, tb.h), name=f'{name} slot {i + 1} ready plate'))
                kids.append(text(S, tb, wd, 'hud_tag', name=f'{name} slot {i + 1} ready word'))
        y = sb.y1 + S.pad_s / 2
        if ls[i]: kids.append(ls[i].make(S, Box(c.x, y, c.w, ls[i].h(S, cw)), align='center', name=f'{name} {nm} name'))
    g = group(Box(box.x, box.y, box.w, h), kids, name, role='read'); g.cells = cells; g.slots = slots; g.fit = fit; g.over = top
    return g


READY_PX = (352, 346, 328, 28)      # `frame.ready`: its canvas, px wide and high; its double frame's body runs x 0 to 328 and y 28 to 346, the rest is the reach of the
                                    # piece's own corner spark. MEASURED by the HUD writer on frame.ready.frame.webp (alpha over 128), Dec 1, 2026 (his mail of 9:18 PM MT)
READY_SPARK = (312, 41, 0.07)       # the piece's own four-pointed spark: its centre in px; and how far P2-30's star is moved down, as a share of its side, so that it
                                    # hides the spark whole (MEASURED by the HUD writer, 9:16 PM MT; dk/hud.py `_READY_SPARK`)
READY_STAR = 3 / 8                  # P2-30: the corner star's side as a share of the slot's (not grown: the lead, 9:12 PM MT)


def ready_frame(S, box, name='slot', at=None):
    """The READY mark of a slot `box` (a weapon that can evolve), one drawing for the HUD, the Level up's strip and
    every other strip (the lead, Dec 1, 9:12 PM MT): [the gold double frame, the corner star]. The kit's piece does not
    fill its canvas and carries a small spark of its own (READY_PX, READY_SPARK): the frame's BODY, not its canvas, is
    centred on the slot, max(1, a 24th of the slot) out at each side; P2-30's five-pointed star (`pips`, `star
    filled`, READY_STAR of the slot, never grown) is laid on the piece's spark and hides it whole. The piece is laid
    whole and never cut: where the slot stands at the design box's edge the whole frame is drawn smaller.
    `box` is the slot in page space, as every box of this library is. A caller that lays its group in a space of its
    own names where that space stands on the page: at=(x, y), the page place of the space's 0, 0 (stamp 24 item 13:
    strip_panel() laid its strip at 0, 0, so the frame was measured against the design box from the wrong place and
    drawn as a dot). A frame that would be drawn under half the slot stops the build. The star keeps its size; where
    the smaller frame leaves it standing over the design box it carries "bleed" (decoration, item 12) and it never
    leaves the screen.
    Laid as dk/hud.py lays it (`_slot`, md5 604c0923 of Dec 2, 2:14 AM MT: on whole points of the page); add it over the slot."""
    cw, ch, bw, bt = READY_PX
    if part_size('frame.ready', w=cw) != (cw, ch):
        raise LayoutError(f'frame.ready is no longer {cw} by {ch} px: its body has to be measured again (READY_PX in dk/widgets.py); tell /root/layout_library_builder')
    # Whole points (the HUD writer, Dec 2, 2:17 AM MT, MEASURED by him on round 3's pictures at the four shapes: the
    # browser draws a picture's box on whole points, each edge to the nearest, a half upward; a frame laid on half
    # points was drawn up to 0.6 pt from where it was reckoned and the dark rim of the piece's own spark showed beside
    # the star). Frame and star are reckoned on the page from the slot as it is drawn and stand on whole points of
    # the page; the star's side is READY_STAR of the slot cut down to a whole point. As dk/hud.py `_slot` (604c0923).
    ax, ay = at or (0, 0); rn = lambda v: math.floor(v + 0.5); d = S.box
    x0, y0, x1, y1 = rn(box.x + ax), rn(box.y + ay), rn(box.x1 + ax), rn(box.y1 + ay); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    out_ = max(1, rn((x1 - x0) / 24)); bh = (ch - bt) / bw
    half = min((x1 - x0) / 2 + out_, cx - d.x, (d.x1 - cx) / (2 * cw / bw - 1), (cy - d.y) / (bh + 2 * bt / bw), (d.y1 - cy) / bh)
    if 2 * half < box.w / 2:
        raise LayoutError(f'{name} ready frame: the slot ({box.w:g} wide at {box.x + ax:g}, {box.y + ay:g} on the page) leaves the frame {max(0, 2 * half):.1f} wide '
                          f'inside the design box ({S.box.x:g} to {S.box.x1:g}, {S.box.y:g} to {S.box.y1:g}), under half the slot. '
                          'Is the slot laid in page space? If its group is laid in a space of its own, hand in at=(x, y), where that space stands on the page; '
                          'else move the slot in from the design box\'s edge')
    k = 2 * half / bw; fw = rn(cw * k); fh = rn(fw * ch / cw); kx, ky = fw / cw, fh / ch
    fx = rn(cx - bw / 2 * kx); fy = rn(cy - (bt + (ch - bt) / 2) * ky)
    fx = max(math.ceil(d.x), min(fx, math.floor(d.x1) - fw)); fy = max(math.ceil(d.y), min(fy, math.floor(d.y1) - fh))
    sx, sy, down = READY_SPARK; s_ = math.floor(box.w * READY_STAR)
    sb = Box(rn(fx + sx * kx - s_ / 2), rn(fy + sy * ky - s_ / 2 + down * s_), s_, s_); sc = S.screen       # on the page
    over = sb.x < d.x - TOL or sb.y < d.y - TOL or sb.x1 > d.x1 + TOL or sb.y1 > d.y1 + TOL
    if over and (sb.x < sc.x - TOL or sb.y < sc.y - TOL or sb.x1 > sc.x1 + TOL or sb.y1 > sc.y1 + TOL):
        raise LayoutError(f'{name} ready star would leave the screen ({sb.x:g}, {sb.y:g}, {s_:g} square): move the slot in from the screen\'s edge')
    return [part(Box(fx - ax, fy - ay, fw, fh), 'frame.ready', name=f'{name} ready frame', floor=False),
            part(Box(sb.x - ax, sb.y - ay, s_, s_), 'pips', state='star filled', name=f'{name} ready star', bleed=True if over else None)]


def strip_panel_h(S, width, items, cols=6, **kw):
    """The height strip_panel() takes in that width."""
    return build_strip_h(S, width - 2 * S.panel_in, items, cols, large=True, **kw) + 2 * S.panel_in


def strip_panel(S, box, items, cols=6, *, ready=(), name='build strip', **kw):
    """The build in the painted form in an iron panel of its own (a screen where it stands on no other panel).
    It takes the box's top; ask strip_panel_h(). .inner is the strip's box."""
    h = strip_panel_h(S, box.w, items, cols, ready=ready, **kw); b = box.top(h)
    if h > box.h + TOL: raise LayoutError(f'{name} panel needs {h:g} pt and its box is {box.h:g} pt high: ask w.strip_panel_h()')
    inner = b.inset(S.panel_in)
    # the strip is laid in a space of its own, 0, 0 at the panel's inner corner, and says where that stands on the page (stamp 24 item 13)
    e = el(b, f'{name} panel', part='panel.frame', children=[build_strip(S, Box(0, 0, inner.w, inner.h), items, cols, ready=ready, large=True, name=name, at=(inner.x, inner.y), **kw)])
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


ROW_BAND_PT = 'band_pt'         # the key of a frame's row in parts/parts.json that gives its band in pt as drawn at its `slice_pt` (PROPOSAL to the tool builder, Dec 1)


def corner_pt(pid):
    """A frame's corner height in pt: the kit's `slice_pt` of the piece (`panel.frame`: 29), the block its corner is
    drawn in at every shape. A part that is no frame: 0. (A prompt that ends within it of its parent's foot takes
    that foot: chrome.over_parent().)"""
    e = _kit_row(pid) or {}
    return float(e.get('slice_pt') or 0) if e.get('kind') == 'frame' else 0.0


def band_pt(pid):
    """How far a frame's band reaches in from its edge, in pt: read on the kit's piece itself the first time it is
    asked (from the middle of each edge inward to where the piece is clear, the widest of the four; on the scale
    its `slice` in px and its `slice_pt` give). What a frame holds must start inside it. A piece that cannot be
    read: its `slice_pt` (the corner block, never less than the band); a part that is no frame: 0."""
    if pid in _BANDS: return _BANDS[pid]
    _floor_on(pid, None); e = _KIT.get(pid) or {}
    if e.get(ROW_BAND_PT) is not None:                    # the kit switch: a frame with a painted face says its band itself (plate.row: 13 px at 9 px per pt)
        bp = e[ROW_BAND_PT]; _BANDS[pid] = float(max(bp) if isinstance(bp, (list, tuple)) else bp); return _BANDS[pid]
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


def _frame_part(frame):
    """(kit part id, the floor its words are set for) of the frame a card wears. frame: one of the four names
    (_FRAMES), or a kit part id of kind `frame` (a cosmetic Card Frame, `card.frame.cosmetic.1` to `.6`: stamp
    24a), whose floor is read from its row in parts/parts.json. Anything else stops the build."""
    if frame in _FRAMES: pid, on = _FRAMES[frame]; return pid, _floor_on(pid, on)
    on = _floor_on(frame, None) if isinstance(frame, str) else None
    if on is None or (_KIT.get(frame) or {}).get('kind') != 'frame':
        raise LayoutError(f'a card\'s frame: one of {tuple(_FRAMES)} or a kit part id of kind `frame` with a `floor` in its row (parts/parts.json), not {frame!r}')
    return frame, on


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


# ------------------------------------------------------------------ the gold panel and its four rivets (stamp 24)
GOLD_PANEL = 'panel.gold'
GOLD_RIVETS = {(1283, 861): dict(side=(46, 98), top=(81, 137), foot=(75, 127))}
# MEASURED by the lead on the Take C cut (his mail of Dec 2, 12:53 AM MT: the piece 1283 by 861 px, insets 141 px at a slice of 38 pt), ring and shadow
# counted, in px of the piece: each rivet lies 46 to 98 in from the side; the upper two 81 to 137 under the top, the lower two 75 to 127 over the foot.
# Keyed by the piece's size as parts/parts.json holds it: on another cut of the piece the rivets are UNKNOWN, and nothing is kept clear and nothing is checked


def gold_panel_rivets(S, box):
    """The four rivets of the kit's gold panel (panel.gold) laid on `box`, each as a box in the space `box` is in,
    ring and shadow counted: [upper left, upper right, lower left, lower right]. The tool draws the piece's
    corners at its `slice_pt` on every shape, so a rivet stands as far in as on the piece, by `slice_pt` over the
    slice in px (38 pt over 141 px), to the half point outward: 12 to 26.5 in from the side, the upper two 21.5 to
    37 under the top, the lower two 20 to 34.5 over the foot. [] where the kit's piece is not the cut the rivets
    were measured on (GOLD_RIVETS). A card lower or narrower than two slices is not read (UNKNOWN how the tool
    lays its corners then)."""
    r = _kit_row(GOLD_PANEL) or {}; f = GOLD_RIVETS.get(tuple(r.get('size') or ())); sl = r.get('slice') or {}
    if not f or not r.get('slice_pt') or not all(sl.get(q) for q in ('left', 'top', 'right', 'bottom')): return []
    pt = float(r['slice_pt']); dn = lambda v, q: math.floor(v * pt / sl[q] * 2 + 1e-6) / 2; up = lambda v, q: math.ceil(v * pt / sl[q] * 2 - 1e-6) / 2
    l0, l1, r0, r1 = dn(f['side'][0], 'left'), up(f['side'][1], 'left'), dn(f['side'][0], 'right'), up(f['side'][1], 'right')
    t0, t1, b0, b1 = dn(f['top'][0], 'top'), up(f['top'][1], 'top'), dn(f['foot'][0], 'bottom'), up(f['foot'][1], 'bottom')
    return [Box(box.x + l0, box.y + t0, l1 - l0, t1 - t0), Box(box.x1 - r1, box.y + t0, r1 - r0, t1 - t0),
            Box(box.x + l0, box.y1 - b1, l1 - l0, b1 - b0), Box(box.x1 - r1, box.y1 - b1, r1 - r0, b1 - b0)]


def gold_panel_room(S, box):
    """The rooms of a gold panel laid on `box` (the lead, Dec 2, 12:53 AM MT: nothing lies on a rivet; content may
    stand between two rivets, on the rail, where it clears both, never on one):
      .inner    clear of all four rivets: inside their inner sides, under the upper two and over the lower two;
      .upright  between the left and the right rivets, the card's whole height (the rails over and under .inner);
      .across   between the upper and the lower rivets, the card's whole width (the rails beside .inner);
      .rivets   gold_panel_rivets().
    The rooms say where no rivet is; the pad from the card's edge and from a rivet to what the card holds is the
    module's (the Title writer builds the pads on renders). Where the rivets are not known all three are `box`."""
    rv = gold_panel_rivets(S, box)
    if not rv: return SimpleNamespace(inner=box, upright=box, across=box, rivets=[])
    x0, x1 = max(rv[0].x1, rv[2].x1), min(rv[1].x, rv[3].x); y0, y1 = max(rv[0].y1, rv[1].y1), min(rv[2].y, rv[3].y)
    return SimpleNamespace(inner=Box(x0, y0, x1 - x0, y1 - y0), upright=Box(x0, box.y, x1 - x0, box.h), across=Box(box.x, y0, box.w, y1 - y0), rivets=rv)


_RIVET_NAMES = ('upper left', 'upper right', 'lower left', 'lower right')
_DRAWS = ('part', 'fill', 'picture', 'icon', 'stroke', 'style', 'shape', 'points', 'clip', 'source')


def gold_panel_check(S, box, children, name='gold panel'):
    """Stop the build where a thing on a gold panel lies on a rivet: a child's box that meets a rivet's box (more
    than a hundredth of a unit of both), with a line that names the child. children: as w.el() takes them, their
    boxes in the space `box` is in; what lies inside a child is read too. A box that only holds other things (a
    group) is not a thing itself: its pieces are read. w.gold_panel() calls it; a module that lays `panel.gold`
    itself, or lays words over a greyed card, calls it with what it lays."""
    rv = gold_panel_rivets(S, box)
    if not rv: return
    def hit(nm, b):
        for r, rn in zip(rv, _RIVET_NAMES):
            if b.x < r.x1 - TOL and b.x1 > r.x + TOL and b.y < r.y1 - TOL and b.y1 > r.y + TOL:
                raise LayoutError(f'{name}: "{nm}" {b.list()} lies on the {rn} rivet of the gold panel ({r.list()}, ring and shadow counted): nothing lies on a rivet. '
                                  f'Lay it in the room clear of the four (w.gold_panel_room(S, box).inner), or on the rail between two rivets where it clears both (.upright, .across)')
    def walk(k, ox, oy):
        if isinstance(k, (list, tuple)):
            for c in k: walk(c, ox, oy)
            return
        if k is None: return
        if not isinstance(k, dict):
            if hasattr(k, 'element') and getattr(k, 'b', None) is not None: hit(getattr(k, 'name', 'list'), Box(ox + k.b.x, oy + k.b.y, k.b.w, k.b.h))
            return
        if 'box' not in k: return
        x, y, bw, bh = k['box']; b = Box(ox + x, oy + y, bw, bh); kids = k.get('children') or []
        if not kids or any(q in k for q in _DRAWS): hit(k.get('name', '?'), b)
        if not k.get('clip'):
            for c in kids: walk(c, b.x, b.y)
    walk(children, 0, 0)


def gold_panel(S, box, children=(), *, name='gold panel', role='read', state=None, focus=False, note=None):
    """The kit's gold panel as a card (panel.gold: the gold face with its bevel and a rivet in each corner; the
    Resume card, the saved run's plate). children: what it holds, boxes in the space `box` is in. Nothing lies on a
    rivet: a child whose box meets a rivet's box stops the build with a line that names it (gold_panel_check()).
    Ask gold_panel_room(S, box) before you lay the children; the made element carries the same rooms (.inner,
    .upright, .across, .rivets). role: 'read', or 'row' for a card that is pressed whole."""
    gold_panel_check(S, box, children, name)
    e = el(box, name, role=role, part=GOLD_PANEL, state=state, focus=focus, note=note, children=list(el_mod._flat(children if isinstance(children, (list, tuple)) else [children])))
    R = gold_panel_room(S, box); e.inner, e.upright, e.across, e.rivets = R.inner, R.upright, R.across, R.rivets
    return e


NEW_KEY = 'menu.main.new'       # the word of the NEW tag (GAME-PLAN-text.md). A badge with this word and no icon is the kit's `tag.new`
TAG_STYLE = 'ink_tag'           # the dark word on the tag's gold face and on the pale pill (styles.json)


def _new_tag(w, icon=None):
    """The kit's NEW tag for this badge, or None: its word is NEW_KEY, it has no icon, and the tag has landed."""
    if icon or w is None: return None
    w = words(w)
    return kit_piece('tag.new') if (w.kind == 'key' and w.ref == NEW_KEY) else None


def _card_ribbon(S, gold, icon=None, card=True):
    """The kit's ribbon for a card's state badge, or None (P2C-131 (a) 6; kit load 2, Dec 1): a state (gold='word') of a
    card, on the iPad and the computer, once KIT_OWED['ribbon.card'] is set (held back today, see its line). Its word is the dark word of the tag (TAG_STYLE)
    and stands clear of the two notches by w.plate_pad (the row's `clear_from`).
    PROPOSAL of the library builder: a state with an icon before its word (the Mutation's horseshoe) keeps the iron
    badge with gold letters. Why: a kit icon is laid only on a ground it reads on (P2C-147 (i)); the kit's horseshoe
    is painted gold and stands 1.66 to 1 on the ribbon's face against 6.87 to 1 on the iron, by the two mean colours
    (MEASURED by the library builder on the kit's files, Dec 1, 4:31 PM MT), and the tool tints no kit picture."""
    if not card or gold != 'word' or icon or S.is_phone: return None
    return kit_piece('ribbon.card')


def _badge_w(S, w, gold=False, icon=None, tag=True, card=False):
    """card=True: the badge of a card (the library's cards give it), where a state stands on the ribbon."""
    tg = _new_tag(w, icon) if tag else None
    if tg:      # the tag's two rivets: the word stands clear of them (w.plate_pad)
        return max(S.pt(44), math.ceil(width_of(S, words(w), 'badge', TAG_STYLE)) + 2 * plate_pad(S, tg, badge_h(S), S.pad_s))
    rb = _card_ribbon(S, gold, icon, card)
    if rb:      # the ribbon's two notches: the word stands clear of them (w.plate_pad)
        return max(S.pt(44), math.ceil(width_of(S, words(w), 'badge', TAG_STYLE)) + 2 * plate_pad(S, rb, badge_h(S), S.pad_s))
    lead = icon_w(icon_id(icon), _badge_icon_h(S)) + r05(S.pad_s / 2) if icon else 0
    riv = _badge_riveted(S, gold, card)
    be = _clear_ends(S, 'badge', badge_h(S), S.pad_s, _badge_look(gold)[0], icon=bool(icon)) if riv else S.pad_s
    return max(S.pt(44), math.ceil(width_of(S, words(w), 'badge', _badge_look(gold)[1]) + lead) + 2 * be)


def _badge_riveted(S, gold, card):
    """True where badge() draws the kit's riveted badge plate under the word (not the plain take of a card's tag)."""
    if not card or gold is True: return True
    return not kit_piece('tag.card')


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
        wd = _badge_w(S, bw, gold, ic, card=True)
        if x and x + wd > width + TOL: x = 0; y += badge_h(S) + g
        at.append((x, y)); x += wd + g
    return at, (y + badge_h(S) if badges else 0)


def _badges(S, box, badges, title):
    at, _ = _badge_flow(S, badges, box.w)
    return [badge(S, Box(box.x + x, box.y + y, box.w - x, badge_h(S)), bw, gold=g, icon=ic, card=True) for (x, y), (bw, g, ic) in zip(at, map(_bt, badges))]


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
    pid, on = _frame_part(frame)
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
            r.append((badge_h(S) + S.pad_s / 2, lambda b: kind_pill(S, b, material, align=col, valign='center', name=f'{title} material')))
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
        if badges and art:     # a tag never lies on a picture (the lead, Dec 1, 8:55 PM MT): the picture's room starts at the tags' foot
            tf = (box.y + badge_h(S) / 2) if ride else (inner.y + _badge_flow(S, badges, inner.w)[1] + S.pad_s / 4)
            if tf > a.y: a = Box(a.x, tf, a.w, max(0, a.y1 - tf))
        if art_size: a = a.centre(h=min(a.h, art_size))
        if art:
            if well: a = _own_shape('well.art', a); kids.append(part(a, 'well.art', name=f'{title} well'))
            kids.append(picture(a.inset(2 if well else 0), art, name=f'{title} art', fit='contain'))
        kids += _stack(S, tb, rs, valign='bottom')
    if badges and ride:                     # on the top edge, half above it: over the words' column, or centred on a tall card
        tot = sum(_badge_w(S, *_bt(b), card=True) for b in badges) + (S.pad_s / 2) * (len(badges) - 1)
        x = (tb.x if wide else inner.cx - tot / 2); y = box.y - badge_h(S) / 2
        for bw, g, ic in map(_bt, badges):
            wd = _badge_w(S, bw, g, ic, card=True); kids.append(badge(S, Box(x, y, wd, badge_h(S)), bw, gold=g, icon=ic, card=True)); x += wd + S.pad_s / 2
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


ELEMENT_DISC = 'medallion.element'      # the gold-rimmed disc an element's mark sits in (kit order 3.34; P2C-131 (a) 2)


def _icon_ground(icon):
    """The kit piece a row's icon is laid on, or None: an element's mark (`icon.element.<name>`) sits in the kit's
    disc, ELEMENT_DISC, once the kit holds both the mark and the disc (kit load 2, Dec 1). The disc fills the row's
    icon slot (a piece, scaled whole into the square) and the mark keeps the 0.7 of the slot every row icon is drawn
    at: PROPOSAL of the library builder; on the order's six models (`order_crops/icon.element.<name>.webp`) the mark
    is about 0.7 to 0.78 of the disc, read by eye by the library builder, Dec 1."""
    i = icon_id(icon)
    return ELEMENT_DISC if (i.startswith('icon.element.') and _has_part(i) and _has_part(ELEMENT_DISC)) else None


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
        kids.append(slot(S, a, art, name=f'{title} slot') if art else el(a, f'{title} icon', part=_icon_ground(icon), icon=icon_id(icon), icon_h=r05(a.h * 0.7)))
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
    up to make its room; it is gold (styles.json `gold_plain`) and the number cream on all four states (the
    current seal is red wax in a gold glow since the kit switch)."""
    if state not in ('cleared', 'current', 'open', 'locked'): raise LayoutError(f'node state: cleared, current, open or locked, not {state!r}')
    need(S, box, 'node', square=S.seal)
    most = max(S.node_max, S.node_seal)
    if abs(box.w - box.h) > TOL or box.w > most + TOL:
        raise LayoutError(f'a node is square and {S.seal:g} to {most:g} across on {S.name} (S.node_seal, `land_view 3`), not {box.w:g} by {box.h:g}')
    # The kit switch (Dec 1, 11:50 AM MT): the current seal is `node.current`, red wax in a gold glow, no longer a gold
    # face, and its number is painted cream (STATED by the Land view writer, 1:13 PM MT, who MEASURED dark ink on the
    # kit's red wax at 2.1 to 2.2 to 1). So the number is cream and the mark under it gold on all four states.
    mark_ink = _treat_ink('gold_plain')      # as painted (UI71): gold on wax and iron
    e = el(box, name or f'node {words(number).text if number is not None else state}', role='seal', part='node', state=_states(state), focus=focus)
    if number is not None:
        st = 'number'; ty = dict(S.type('number_l'), scales=False)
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
          counter=None, rule=True, seal=True, among=(), word2=False, step=0, back=False, foot=None, ornament=True, name='panel'):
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
    parchment=True: the parchment frame, with the kit's corner ornament in its four corners (kit order 3.33;
      ornament_size(S); the painted corner at the top left, its mirrors in the other three). An ornament is
      decoration and gives way: the screen leaves out the pair at the top or the pair at the foot where a word, a
      control, a piece or a picture lies on one of the two (Screen.layout()). ornament=False: none is laid.
    With no title and no head, .inner starts at the panel's own inset. .inner is the room for content."""
    pid = 'panel.parchment.frame' if parchment else 'panel.frame'; on = 'parchment' if parchment else 'dark'
    inner = box.inset(S.panel_in); kids = _ornaments(S, box, pid, name) if parchment and ornament else []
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
        kids.append(_crest_el(S, Box(box.cx - cw / 2, box.y - ch * CREST_RISE, cw, ch), f'{name} crest'))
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


ORNAMENT = 'panel.parchment.ornament'     # kit order 3.33: one corner, fixed; "the others are its mirrors"


def ornament_size(S):
    """(width, height) of the parchment panel's corner ornament: S.ornament_w wide, in the piece's own shape."""
    return part_size(ORNAMENT, w=S.ornament_w)


def _ornaments(S, box, pid, name):
    """The four corner ornaments of a parchment panel (kit order 3.33; SWITCH-PARTS.tsv line 38): the painted
    corner at the top left, its mirrors in the other three, each with its corner where the frame's band ends
    (band_pt), so none lies on the rim. Decoration: no check reads them as words or controls. None is drawn
    where the kit has no piece, or where the panel is too small for two of them side by side with as much
    again between (PROPOSAL)."""
    if not _has_part(ORNAMENT): return []
    ow, oh = ornament_size(S); b = box.inset(r05(band_pt(pid) + 0.249))
    if b.w < 3 * ow or b.h < 3 * oh: return []
    at = (('top left', b.x, b.y, {}), ('top right', b.x1 - ow, b.y, {'flip': 'h'}),
          ('foot left', b.x, b.y1 - oh, {'flip': 'v'}), ('foot right', b.x1 - ow, b.y1 - oh, {'rotate': 180}))
    return [part(Box(x, y, ow, oh), ORNAMENT, name=f'{name} ornament, {n}', **kw) for n, x, y, kw in at]


# The page's riveted frame (P2C-62 (h), P2C-65 (i), P2C-96 (d)): Mount won and the Ending, iPad and computer.
# The kit holds it as two pictures laid as one (parts.json, the rows' own words): take 2's four corner blocks
# over take 1's four rails.
PAGE_FRAME = {'corners': 'frame.page.corners.t2', 'rails': 'frame.page.rails.t1'}
PAGE_FRAME_CUT = {'corner': 60,          # px: take 2's corner block (STATED on the row: "take 2's own caps 60 px native")
                  'guard': 69,           # px: take 1's ends, never drawn (STATED: "take 1's cap guard 69 px native")
                  'rail': 32,            # px: how deep take 1's rail is (MEASURED by the library builder on the picture's alpha, Dec 1)
                  'rail_scale': 0.875}   # take 1's scale over take 2's (STATED: 0.875 to 1.0 at 2048 by 1536 px, 0.6125 to 0.7 at 1920 by 1080 px)


def has_page_frame(S):
    """True where the page's frame is drawn: the iPad and the computer (P2C-96 (d)), once the kit holds both pictures."""
    return S.page_frame_corner > 0 and all(_has_part(p) for p in PAGE_FRAME.values())


def page_frame_rail(S):
    """How deep the page frame's rail is, from the screen's edge (14 pt on the iPad, 19.6 px on the computer):
    the corner block (S.page_frame_corner) times the kit's own cut. What the page holds starts inside it."""
    c = PAGE_FRAME_CUT
    return S.page_frame_corner * c['rail_scale'] * c['rail'] / c['corner']


PAGE_FRAME_ENDS = {'top': (21, 0, 1.84), 'foot': (0, 32, 3.08), 'left': (0, 165, 5.84), 'right': (78, 104, 4.71)}
# px native, per rail of take 1, between the guards: (how far the art of the rail's leading end reaches into the run, the same at
# its far end, how far the run's outer column stands from its middle, of 255). MEASURED by the library builder on the kit's picture of
# 7:14 PM MT, Dec 1, 2026, with the tool's own reading (compose.py release 5, `Kit.run_ends`), at 9:10 PM MT. A new picture: read again.
RUN_END_SHOWS = 2.0      # of 255: over it a long run is walked. The tool's number (compose.py release 5, `RUN_END_SHOWS`; a PROPOSAL of the tool builder), not the library's: it moves with the tool's


def _walk(L, need, ml, mr):
    """The walk of a run `L` long laid `need` long (the tool's form for a long plate, release 5, `Kit.walked_run`; the lead,
    Dec 1, 8:55 PM MT, item G): from the run's first column to its last, so each end meets the columns painted beside
    it, turning back and forth on the way inside the middle, between q and p. -> [(start along the side, length,
    the run's place at the start, +1 forward or -1 mirrored)]. Every turn is a mirror join; nothing is stretched."""
    dmax = max(1.0, L - ml - mr); n = int(math.ceil((need - L) / (2 * dmax))); d = (need - L) / (2 * n); q = ml + (dmax - d) / 2; p = q + d
    out = [(0.0, p, 0.0, 1)]; u = p
    for i in range(2 * n - 1):
        out.append((u, d, p if i % 2 == 0 else q, -1 if i % 2 == 0 else 1)); u += d
    out.append((u, d + L - p, q, 1))      # the last turn runs on to the run's last column
    return out


def page_frame(S, name='page frame'):
    """The riveted frame at the page's edge, over the whole screen. It is ground (P2C-161 (c)): in a real window
    it stands at the window's edge, its rail and corner times the window's scale and its run lengthened to the
    window. The layout says so with the tool's key `page_frame` (el.PAGE_FRAME_KEY): true on the frame, and on each
    corner and rail window where it stands (el.PAGE_FRAME_AT); written by itself from the tool's release that takes
    the key. In the design layout nothing moves.
    Add it over the scene and under what the page holds. .inner is the room inside the rails, .rail their depth,
    .corner the side of a corner block (S.page_frame_corner): a control keeps clear of both.
    How it is laid (the kit's two pictures, each drawn whole at the scale of the kit's own lays and shown through
    a window): the four corner blocks from take 2; between them the four rails from take 1, its run between the
    guards. A side longer than the run is laid as the tool lays a long plate (release 5; the lead, Dec 1, 8:55 PM MT,
    item G): where the run's outer column stands off its middle by more than RUN_END_SHOWS the run is walked from its
    first column to its last, with its mirror turns in the middle (_walk, PAGE_FRAME_ENDS), so each corner meets the
    run's own end; else it is mirrored and repeated from its start. Nothing is stretched. .walked names the
    sides that are walked.
    The phones have no page frame (P2C-96 (d)): asked there it stops. Ask has_page_frame(S) first.
    While both pieces carry the status `fault` in the kit the frame is a STAND-IN and its `note` says so by itself
    (.stand_in, page_frame_stand_in(); P2C-147 (o))."""
    if not S.page_frame_corner: raise LayoutError(f'{name}: the page frame is drawn on the iPad and the computer only (P2C-96 (d)); ask w.has_page_frame(S)')
    for p in PAGE_FRAME.values():
        if not _has_part(p): raise LayoutError(f'{name}: the kit has no piece "{p}"; ask w.has_page_frame(S)')
    cut = PAGE_FRAME_CUT; c = S.page_frame_corner; W, H = S.screen.w, S.screen.h
    k2 = c / cut['corner']; k1 = k2 * cut['rail_scale']
    cw, chh = (v * k2 for v in _kit_row(PAGE_FRAME['corners'])['size']); pw, ph = _kit_row(PAGE_FRAME['rails'])['size']
    rw, rh = pw * k1, ph * k1; g = cut['guard'] * k1; kids = []; walked = []
    mark = el_mod.tool_takes(el_mod.PAGE_FRAME_KEY)      # P2C-161 (c): written from the tool's release that takes the key; before it the frame is laid the same and says nothing more
    def _pf(where): return {el_mod.PAGE_FRAME_KEY: where} if mark else {}
    for n, x, y in (('top left', 0, 0), ('top right', W - c, 0), ('foot left', 0, H - c), ('foot right', W - c, H - c)):
        kids.append(el(Box(x, y, c, c), f'{name} corner, {n}', clip=True, **_pf(n.replace('foot', 'bottom').replace(' ', '_')),
                       children=[part(Box(0 if x == 0 else W - cw, 0 if y == 0 else H - chh, cw, chh), PAGE_FRAME['corners'], name=f'{name} corner piece, {n}')]))
    def lane(n, along, far):
        # one side, as windows: each shows the rails' picture, laid whole behind it so the run's place at the window's start is the walk's
        full = (W if along == 'x' else H) - 2 * c; L = ((pw if along == 'x' else ph) - 2 * cut['guard']) * k1; ml, mr, off = PAGE_FRAME_ENDS[n]
        if full > L + 0.5 and off > RUN_END_SHOWS:
            segs = _walk(L, full, ml * k1, mr * k1); walked.append(n)
        else:      # the run from its start, mirrored and repeated (a side no longer than the run: one window)
            segs = []; at = 0.0; i = 0
            while at < full - TOL:
                ln_ = min(L, full - at); segs.append((at, ln_, L if i % 2 else 0.0, -1 if i % 2 else 1)); at += ln_; i += 1
        long_ = rw if along == 'x' else rh
        for i, (u, ln_, x0, way) in enumerate(segs):
            a0 = r05(c + u); a1 = (W if along == 'x' else H) - c if i == len(segs) - 1 else r05(c + u + ln_)
            if a1 - a0 < TOL: continue
            at = (c + u - x0 - g) if way > 0 else (c + u + x0 + g - long_)      # where the whole picture starts along the side, plain or mirrored
            if along == 'x':
                win = Box(a0, H - c if far else 0, a1 - a0, c); pic = Box(at, H - rh if far else 0, rw, rh)
            else:
                win = Box(W - c if far else 0, a0, c, a1 - a0); pic = Box(W - rw if far else 0, at, rw, rh)
            kids.append(el(win, f'{name} rail, {n} {i + 1}', clip=True, **_pf('bottom' if n == 'foot' else n),
                           children=[part(pic, PAGE_FRAME['rails'], name=f'{name} rail piece, {n} {i + 1}', flip=(None if way > 0 else ('h' if along == 'x' else 'v')))]))
    lane('top', 'x', False); lane('foot', 'x', True); lane('left', 'y', False); lane('right', 'y', True)
    e = el(S.screen, name, bleed=True, children=kids, **_pf(True))
    e.rail = page_frame_rail(S); e.corner = c; e.inner = S.screen.inset(e.rail); e.walked = tuple(walked)
    e.stand_in = page_frame_stand_in()
    if e.stand_in: e['note'] = e.stand_in
    return e


def page_frame_stand_in():
    """The STAND-IN sentence of the page frame, or None (P2C-147 (o)): while both of the kit's frame pieces carry the
    status `fault`, a frame drawn from them is a STAND-IN and says so in its `note`. Read from the two rows of
    parts/parts.json each time, so the sentence leaves by itself when a piece is judged again. A screen's
    proposals may quote it; a screen does not type it."""
    rows = [_kit_row(p) or {} for p in PAGE_FRAME.values()]
    if not all(r.get('status') == 'fault' for r in rows): return None
    return ('STAND-IN: the page frame is laid from the kit\'s two pieces `' + '` and `'.join(PAGE_FRAME.values()) + '`, which both carry '
            'the status `fault` in the kit (P2C-147 (o)); it ends when the kit holds frame pieces that have passed')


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


def tooltip(S, anchor, w, *, side=None, within=None, avoid=(), name='tooltip'):
    """The lock tip of LR-K6 (3): a small dark plate whose pointer faces `anchor` (the box of the locked thing),
    inside the design box, above the thing where there is room. w: the lock line's words (two lines at most).
    Only for a locked thing on a view with no detail area (a locked row of the Main menu). Where the view has a
    detail area (Store, Loadout, the Land view's level panel, the World Map's land tip) the lock line goes there, in
    place of the action: chrome.lock_line() (RULINGS-3 F3).
    avoid (P2C-186 (f)): boxes the plate may not cover (a head's rule, a head's word: things that are read and that
    are no control near the anchor). The tip takes the side asked where its plate covers none of them, else the
    side across from it, else one of the two others; .side says which. Where no side holds inside `within`, the
    build stops."""
    w = words(w); within = within or S.box
    if avoid:
        avoid = [a.b if isinstance(a, El) else a for a in avoid]; first = side or 'above'
        across = {'above': 'below', 'below': 'above', 'left': 'right', 'right': 'left'}
        order = [first, across[first]] + [s_ for s_ in ('above', 'below', 'right', 'left') if s_ not in (first, across[first])]
        why = []
        for s_ in order:
            try: g = tooltip(S, anchor, w, side=s_, within=within, name=name)
            except LayoutError as ex: why.append(f'{s_}: {ex}'); continue
            p_ = g.plate; hit = [a for a in avoid if a.x < p_.x1 - TOL and a.x1 > p_.x + TOL and a.y < p_.y1 - TOL and a.y1 > p_.y + TOL]
            if not hit: return g
            why.append(f'{s_}: the plate {g.plate.list()} covers {hit[0].list()}')
        raise LayoutError(f'{name}: no side of {anchor.list()} holds the tip clear of what it may not cover (' + '; '.join(why) + ')')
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
    g.plate = plate; g.side = side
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


_GLOW = {}


def glow_reach(effect='glow_gold_soft'):
    """How far a lit control's glow stands out from its plate, in the page's unit: the blurs of the effect's drop
    shadows together, rounded up (styles.json `effects`; `glow_gold_soft`, the lit chip's and tab's, is 0.7 + 2.2 + 7:
    10). PROPOSAL of the library builder: the tool lays the shadows one on another, so their blurs add.
    It is not a list's room (P2C-193 (ad)): a window keeps w.ring_reach(S), 7 pt, for a ring and a glow alike, and
    since stamp 24 no part of the library lays a window by this figure."""
    if effect not in _GLOW:
        import os, json, re
        fx = json.load(open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'styles.json'), encoding='utf-8'))['effects'].get(effect, '')
        _GLOW[effect] = math.ceil(sum(float(b) for b in re.findall(r'drop-shadow\(\s*0\s+0\s+([0-9.]+)px', fx)))
    return _GLOW[effect]


FADE_KEY = 'fade'   # P2C-120 (e): the layout key of the fade on a window that scrolls sideways; the compose tool draws it since 10:00 AM MT, Dec 1, 2026 (SCHEMA.md line 564). None: a STAND-IN note in its place
FADE_PAST = 0.5     # a side has a fade where more than this much of the row lies past it (the tool's own check reads the same figure)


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
    it is made. At the right, where the scroll bar stands, the ring stays S.pad_s / 2 clear of the bar. The room is
    one figure for a ring and a glow alike, the window's own (P2C-193 (ad); stamp 24): ring= takes True or False,
    and a number other than w.ring_reach(S) stops the build. Without it, a focused thing whose ring the window
    would cut gives a warning.

    fade=True (with across=True; P2C-120): a row of controls (chips, tabs) that scrolls sideways fades out over
    S.fade_w at each side where more of it lies; a side whose end is reached has no fade. The fade is a mask on
    the window (the row goes clear, the painted ground shows through); it is no element and takes no press.
    At a side with no fade the window is wider than the box by the window's own room (w.ring_reach(S), 7 pt, ring and glow alike; P2C-128 (c), P2C-193 (ad)), as
    far as the page's edge allows: the controls stand where they stood, the made element's box is the window (.window),
    .lane is the box you gave and .b stays the lane.
    lst.reveal(cell) then brings the cell whole into view and clear of the fade (a cell that cannot stand so
    stops the build). The made element's .fades is (left, right) in pt, written as the tool's "fade" key
    (w.FADE_KEY). w.chips(wrap=False) is made so. A row of cards or of lands that pans takes no fade.
    """
    def __init__(self, S, box, *, offset=0, content_h=None, bar=True, across=False, content_w=None, ring=False, fade=False, name='list'):
        self.S, self.b, self.offset, self.name, self._h, self.kids = S, box, offset, name, content_h, []
        self._tail = 0
        self.across, self._w = across, content_w
        if across and content_h: raise LayoutError('a list scrolls down or across, not both')
        if fade and not across: raise LayoutError('fade=True is for a row of controls that scrolls sideways (across=True; P2C-120): a list that scrolls down has its bar')
        self.fade = S.fade_w if fade else 0
        if ring is not True and ring is not False and ring is not None:
            if not isinstance(ring, (int, float)) or (ring and abs(ring - ring_reach(S)) > TOL):
                raise LayoutError(f'{name}: w.Scroll(ring=) takes True or False, not {ring!r}: a list keeps one room about a thing in focus or lit, '
                                  f'w.ring_reach(S) ({ring_reach(S):g} pt), for a ring and a glow alike (P2C-193 (ad))')
            ring = bool(ring)
        r = self.ring = ring_reach(S) if ring else 0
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
        if self.across and self.fade:
            # P2C-120 (b): whole in view and clear of the fade, which stands only at a side where more lies
            W = self.b.w; most = max(0, r05(self.width()) - W); f = self.fade; room = max(room, f); x0, x1 = box.x, box.x1 + r2
            def clear(o): return x0 - o >= (f if o > FADE_PAST else 0) - TOL and x1 - o <= W - (f if most - o > FADE_PAST else 0) + TOL
            back = [x0 - room, x0 - f]; on = [x1 + room - W, x1 + f - W]             # the least move first: with the room beyond it, then with the fade alone
            tries = [self.offset] + (back + on if x0 - self.offset < f else on + back) + [0, most]
            fit = [o for o in (r05(min(most, max(0, o))) for o in tries) if clear(o)]
            if not fit:
                raise LayoutError(f'{self.name}: the chosen cell ({box.w:g} wide) cannot stand whole between the fades of a window {W:g} wide '
                                  f'({f:g} at each side where more of the row lies; P2C-120 (b)): give the row more width, or set the word on two lines '
                                  f"(w.chips(wrap='row'))")
            self.offset = fit[0]
        elif self.across:
            most = max(0, self.width() - self.b.w)
            if box.x - self.offset < 0: self.offset = max(0, box.x - room)
            elif box.x1 + r2 - self.offset > self.b.w: self.offset = min(most, box.x1 + r2 + room - self.b.w)
        else:
            H = self.window.h if getattr(self, '_settled', False) else self.b.h       # the settled window's height where the foot is fixed (settle()), else the room's
            most = max(0, self.height() - H)
            if box.y - self.offset < 0: self.offset = max(0, box.y - room)
            elif box.y1 + r2 - self.offset > H: self.offset = min(most, box.y1 + r2 + room - H)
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
        """The content's whole height, the ring's room at its top and foot with it, and the tail (tail())."""
        far = self.ring * (1 if getattr(self, '_in', False) else 2); t = self._tail
        return (self._h + t) if self._h else max([self.b.h] + [e['box'][1] + e['box'][3] + far + t for e in self.kids if 'box' in e])

    def tail(self, t):
        """A tail of t pt after the list's fill: empty room the content ends with, so its last rows scroll clear of
        the end stop (asked by the Codex writer; taken by the lead, Dec 1, 8:55 PM MT). height() adds it and the
        element carries it in `content_h`; nothing is drawn in it. The library does not judge whether a tail is
        owed: the screen's writer gives it (a tail is owed only where the end stop would cut letters). On a list
        made by w.fitted() set it in fill() or after; tail(0) takes it away. Returns the list."""
        if not isinstance(t, (int, float)) or t < 0: raise LayoutError(f'{self.name}: tail(t) takes a height in pt, 0 or more, not {t!r}')
        if self.across: raise LayoutError(f'{self.name}: a row that scrolls across takes no tail')
        self._tail = t; return self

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
                if (x0 - r < -TOL or x1 + r > self.b.w + TOL) if self.across else (y0 - r < -TOL or y1 + r > self.b.h - getattr(self, 'rise', 0) + TOL): cut.append(k.get('name'))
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
            e.fades = (0, 0); e.lane = self.b
            if self.fade:
                o = r05(self.offset); past = r05(cw) - self.b.w - o          # as the tool reads it: from scroll_x, content_w and the window's width
                e.fades = (self.fade if o > FADE_PAST else 0, self.fade if past > FADE_PAST else 0)
                # P2C-128 (c): at a side where nothing more of the row lies the window is wider than the row's lane by the lit
                # control's glow, as far as the page's edge allows, so nothing of a glow is cut there; at a side where more lies
                # the fade stands at the lane's edge (P2C-120) and the lit control keeps clear of it (reveal()). The controls do
                # not move on the screen: the first still rests on the column's edge. The window may leave the design box by
                # the glow only ("bleed"); its controls may not (the tool's check holds for them)
                g = ring_reach(self.S); S = self.S          # one figure, the window's own (stamp 24); it was w.glow_reach(), 10
                gl = 0 if e.fades[0] else r05(max(0, min(g, self.b.x - S.screen.x))); gr = 0 if e.fades[1] else r05(max(0, min(g, S.screen.x1 - self.b.x1)))
                if gl or gr:
                    win = Box(self.b.x - gl, self.b.y, self.b.w + gl + gr, self.b.h); e['box'] = win.list(); e['content_w'] = r05(cw + gl + gr)
                    d = gl - getattr(self, '_gl', 0); self._gl = gl          # made twice, moved once
                    if d:
                        for k in e['children']:
                            if 'box' in k: k['box'] = [r05(k['box'][0] + d)] + list(k['box'][1:])
                    if win.x < S.box.x - TOL or win.x1 > S.box.x1 + TOL: e['bleed'] = True
                    e.window = win; e.glow = (gl, gr)
                if any(e.fades):
                    if FADE_KEY: e[FADE_KEY] = [r05(x) for x in e.fades]
                    else:
                        side = ' and '.join(n for n, x in zip(('left', 'right'), e.fades) if x)
                        e['note'] = (f'STAND-IN owed by the library and the tool (P2C-120): this row scrolls sideways and fades out over {self.fade:g} '
                                     f'{"px" if self.S.name == "computer" else "pt"} at its {side} side, where more of it lies (a mask on the window, the ground showing '
                                     f'through); today it is drawn cut at the window\'s edge')
            return e
        h = self.height()
        rise = self.rise if getattr(self, '_settled', False) else self._foot_rise(kids, h); win = Box(self.b.x, self.b.y, self.b.w, self.b.h - rise); off = self.offset
        most = max(0, h - win.h)                # the end stop is the settled window's (P2C-193 (aa)), not the room's: place() and element() agree (stamp 24)
        if rise and off > 0 and getattr(self, '_placed', None) != off and abs(off - (h - self.b.h)) <= 0.5: off = most      # a list given at its room's end stop stands at its end stop; a place place() chose stands as chosen
        if off > most + TOL: raise LayoutError(f'the list is scrolled {off:g} pt but can only scroll {most:g} (its window is {win.h:g} high, its content {h:g})')
        e = El(name=self.name, clip='y', box=win.list(), content_h=r05(h), children=list(kids)); e.b = self.b       # P2-52: cut at its top and its foot only; a rim, a ring, a glow is whole at the sides
        e.window = win; e.lane = self.b; e.rise = rise; self.rise = rise; self.window = win
        if rise:
            e['note'] = (f'{FOOT_ROSE} {rise:g}: at the list\'s first place the foot of this window would show a sliver of a line of words (some of its ink, under half of its capitals): it stands {rise:g} '
                         f'higher than its room ({self.b.h:g}) at every place of the list; the band under it is bare floor (the lead, Dec 1, 9:41 PM MT)')
            lr = getattr(self, 'label_rise', (0, 0))
            if lr[0]: e['note'] += f' | {LABEL_ROSE} {lr[0]:g} BY {lr[1]}: of that rise {lr[0]:g} is the label rule\'s: the foot shows none of a label or all its lines ({lr[1]} more line(s) of words out of view; the lead, Dec 2, 3:05 AM MT)'
        self._cut_rings(e)
        if off: e['scroll'] = r05(off)
        if self.top_cut: e['note'] = (e['note'] + ' | ' if e.get('note') else '') + TOP_IN_LETTERS + ': no place that shows the row in hand whole has a top clear of letters and of every label; the nearest stands (lst.place())'
        if getattr(self, 'label_cut', False): e['note'] = (e['note'] + ' | ' if e.get('note') else '') + LABEL_AT_FOOT + ': no foot within half of this window\'s height shows none or all of every label; the foot stands by the line rule (none or half of a line)'
        if self.foot_cut: e['note'] = (e['note'] + ' | ' if e.get('note') else '') + FOOT_IN_LETTERS + ': no place that shows the row in hand whole with a clean top has a foot that shows none or half of a line and none or all of a label; it stands as it falls (lst.place())'
        return e

    def place(self, box, reach=None, keep=None):
        """Bring a row of the list into view: the rule for a place brought to a row (the lead, Dec 1, 10:22 PM MT,
        amended 10:31 PM MT; PROPOSAL of his for P2C-193). The list takes the shortest move from where it stands
        (.offset) to a place at which
          (1) the row is whole in view with what is drawn about it in that moment: the focus ring's reach
              (w.ring_reach(S), 7 pt over and under) where the row wears a ring or a chosen row's glow, ring and
              glow alike (the window's own room); by touch, with no ring and no glow, the row itself; and
          (2) the window's top cuts in a plate's padding or between two rows, never through letters: no line of
              words has its ink on both sides of the top; and never between the lines of one label (the lead, Dec 2,
              12:53 AM MT, S3, for P2C-194: a name and its lines are one part; w.top_lines() says what one label
              is). It may fall through a picture or an icon alone (P2C-193 (ac)).
        The reach gives way before another chosen row is cut: rows whole go first, the row in hand first of them.
        The foot falls where it falls there; the foot's own test is the first place's (settle(), which this
        calls, so call it when the rows are in). box: the row's box in the content's own space, as add() took
        it. reach: None reads it from the row as it was added (w.drawn_reach()); or give it in pt. keep: the boxes
        of the other chosen rows, in the content's space; None reads them from the rows added (state
        `selected`). Sets and returns .offset. A row higher than the window stands with its top in view. Where
        no place of (1) has a clean top, the nearest place of (1) stands, the window's note says
        `TOP IN LETTERS` and .top_cut is True (False after a place with a clean top; read it after place()).
        chrome.parent(reveal=) does the same on a parent that is already made."""
        if self.across: return self.reveal(box)
        if not getattr(self, '_settled', False): self.settle()
        y0, y1 = box.y + self.ring, box.y1 + self.ring
        mine = [k for k in self.kids if 'box' in k and abs(k['box'][1] - y0) <= TOL and abs(k['box'][1] + k['box'][3] - y1) <= TOL]
        if reach is None: reach = max([drawn_reach(self.S, k) for k in mine] or [0 if getattr(self.S, 'device', None) == 'touch' else ring_reach(self.S)])       # a box that is no row added: by the device last used
        if keep is None: spans = [(k['box'][1], k['box'][1] + k['box'][3]) for k in self.kids if 'box' in k and not any(k is m for m in mine) and _chosen(k)]
        else: spans = [(b.y + self.ring, b.y1 + self.ring) for b in keep]
        at_ = self._at()
        feet = {}
        if _add('C'):
            # C (the lead, Dec 2, 3:05 AM MT, for P2C-194; it replaces `the foot falls where it falls`): the foot takes
            # its test at a brought place too, by the least further move that keeps the row in hand whole
            feet = dict(feet=foot_bands(self.S, self.kids, at_), feet_half=None if at_ is None else foot_bands(self.S, self.kids, at_ + 0.5))
        got = place_at(top_lines(self.S, self.kids, at_), self.window.h, max(0, self.height() - self.window.h), self.offset, y0, y1, reach, spans,
                       None if at_ is None else top_lines(self.S, self.kids, at_ + 0.5), **feet)
        o, clean = got[:2]; self.foot_cut = bool(feet) and not got[2]
        self.offset = o; self.top_cut = self._top_cut = not clean; self._placed = o
        return o

    foot_cut = False    # True after a place() that found no place whose foot passes the foot's test (C; the window's note then says `FOOT IN LETTERS`)
    top_cut = False     # True after a place() that found no place with a clean top (the window's note then begins `TOP IN LETTERS`); ._top_cut is its old name

    page_y = None       # where the window's top stands on the page: None, the window stands at the page's top level, as scr.add(lst) puts it
                        # (MEASURED Dec 1, 10:53 PM MT: all 773 windows of the live layouts do), so its box says it; a window laid inside
                        # another element gives that y here, or False where it cannot know (the tests are then held for a whole and a half unit)

    def _at(self): return self.b.y if self.page_y is None else None if self.page_y is False else self.page_y

    def settle(self):
        """Fix the window's foot now, from the rows added so far (the list's first place), and give the window's box:
        ask it before you lay what hangs from the window's height (the end stop, a tail, a short column's rest).
        .window is that box and .rise what the foot rose by (0: none); element() keeps them. A row added after it
        does not move the foot again; settle() again does."""
        self._moved_in(); self.rise = self._foot_rise(self.kids, self.height()); self._settled = True
        self.window = Box(self.b.x, self.b.y, self.b.w, self.b.h - self.rise)
        return self.window

    def _foot_rise(self, kids, h):
        """A window's foot never shows a sliver of a line of words (the lead, Dec 1, 9:41 PM and 9:58 PM MT; PROPOSAL
        of his, to be laid in P2C-193). As the screen opens, at the list's first place whatever place the moment is
        drawn at, the foot of a window that scrolls is tried against every line of words under it:
          none: nothing of the line's ink shows, counted from the top of its tallest letter;
          half: the foot stands at or under the middle of the line's capitals (to half a device px: HALF_PX);
          a line with no letter and no figure (a dash alone): its own ink shows whole or not at all;
          a line marked w.at_edge(e, 'whole') (a head, a line of words on no plate; P2C-186 (b), the lead's S1 of
          Dec 2, 12:53 AM MT): whole or not at all, the same way; a line marked 'picture' is passed by.
        Where a line shows more than none and less than half, the foot stands higher by what shows (to the half
        point above), and the test runs again until no line does (two columns may differ). The window keeps that
        height at every place of the list; a place brought to a row and a drag fall where they fall. The capitals
        stand where the tool draws them (_face_y, _text_ink). A turned text and a window inside the window are not
        read. Returns the rise in the layout's unit (0: none, or a window that does not scroll)."""
        self.label_rise = (0, 0); self.label_cut = False
        if self.across or h <= self.b.h + TOL: return 0
        def rose(bands, stop=True):
            rise = 0
            for _ in range(60):
                foot = self.b.h - rise
                worst = max([foot - a for a, lim in bands if a + 0.005 < foot < lim - 0.005] or [0])
                if not worst: return rise
                rise += math.ceil(worst * 2 - 1e-6) / 2
                if rise > self.b.h / 2: break
            if not stop: return None
            raise LayoutError(f'{self.name}: no foot of this window within half of its height ({self.b.h:g}) shows no sliver of a line; tell /root/layout_library_builder')
        at = self._at(); lines = foot_bands(self.S, kids, at, labels=False); rise = rise0 = rose(lines)
        if _add('B'):
            # B (the lead, Dec 2, 3:05 AM MT, for P2C-194): the foot shows none of a label, or all its lines with the
            # last at half or more of its capitals. .label_rise: (what the label rule adds to the rise, the lines
            # of words it takes out of view), for the window's note
            # Where no foot within half of the window's height meets it (a low window over high labels), the line
            # rule's foot stands and the note says `LABEL AT FOOT` (PROPOSAL of the library builder, as C: it stands
            # as it falls with a note, no stop).
            rise = rose(lines + _foot_labels(self.S, kids, at), stop=False)
            if rise is None: rise = rise0; self.label_cut = True
            if rise > rise0 + TOL:
                self.label_rise = (rise - rise0, len({round(a) for a, lim in lines if self.b.h - rise - 0.005 <= a < self.b.h - rise0 - 0.005}))
        return rise

FOOT_ROSE = 'FOOT ROSE'
LABEL_ROSE = 'LABEL ROSE'       # in the note of a window whose foot rose by the label rule (B): `LABEL ROSE x BY n`: x of the rise, n lines of words taken out of view by it
LABEL_AT_FOOT = 'LABEL AT FOOT'       # in the note of a window whose foot could not meet the label rule (B) within half of its height: the line rule's foot stands
FOOT_IN_LETTERS = 'FOOT IN LETTERS'     # in the note of a window brought to a row (C) where no place with the row whole and a clean top has a foot that passes the foot's test
HALF_PX = 0.5           # PROPOSAL of the library builder (Dec 1, 10:59 PM MT): a foot within half a device px over the middle of a line's capitals counts as at the
                        # middle. Why: the browser fits a capital's height to whole device px, so its middle on the picture is known to half a device px and no
                        # better (MEASURED, 7,609 capitals); without it a foot 0.01 px short of a middle rose a further 14 px (Achievements, computer, 125%)
TOP_IN_LETTERS = 'TOP IN LETTERS'


AT_EDGE = 'at_edge'             # the layout key of a line's mark at a window's edge (the tool draws nothing for it; written from the release that takes it)
AT_EDGE_HOW = ('picture', 'whole')


def at_edge(e, how):
    """Mark the lines of words of an element (or of a list of elements, and of all that lies inside them) for a
    window that scrolls (w.Scroll: settle(), place(), chrome.parent(reveal=)):
      'picture': a word that is part of a picture (the stand-in's `SAMPLE` across a pack's picture). It is no line
        of words: it is cut as the picture is (P2C-193 (ac)), so the window's foot and a brought place pass it by
        (the lead, Dec 2, 12:53 AM MT).
      'whole': a head, or a line of words that stands on no plate: at the window's foot at the list's first place
        it shows whole or not at all (P2C-186 (b)), where every other line shows none or half of its capitals
        (P2C-193 (aa)). The foot rises by what shows, in the same loop. w.section_head() marks its own word so.
    The mark is on the element (.at_edge) and, from the tool's release that takes the key, in the layout as
    "at_edge". Returns what it was given. The name is the library builder's (PROPOSAL)."""
    if how not in AT_EDGE_HOW: raise LayoutError(f'w.at_edge(e, how): how is one of {AT_EDGE_HOW}, not {how!r}')
    n = 0
    def walk(k):
        nonlocal n
        if isinstance(k, (list, tuple)):
            for c in k: walk(c)
            return
        if not isinstance(k, dict): return
        if 'style' in k and any(q in k for q in ('text_key', 'name_id', 'text')):
            n += 1; k.at_edge = how
            if el_mod.tool_takes(AT_EDGE): k[AT_EDGE] = how
        for c in k.get('children', []): walk(c)
    walk(e)
    if not n: raise LayoutError('w.at_edge: no line of words in what it was given (give it a text element, or a group that holds one)')
    return e


def _edge_mark(k): return k.get(AT_EDGE) or getattr(k, 'at_edge', None)


def _is_text(k): return 'style' in k and 'size' in k and any(q in k for q in ('text_key', 'name_id', 'text'))


def ink_lines(S, kids, at=None):
    """Every line of words under these elements as the tool will draw it: (the top of its tallest letter's ink,
    the middle of its capitals, the foot of its lowest ink, True where it holds a letter or a figure), down the
    elements' own space. A line marked w.at_edge(e, 'picture') is left out; one marked 'whole' is given with
    False in the fourth place, so the foot's test takes its own ink, whole or none, as a dash's. at: how far that space's top stands under the page's top; None where the caller cannot
    know it (a window laid inside another element): every line is then given twice, as it stands with that top on
    a whole unit and on a half unit of the page (boxes stand on half units), and a test on these lines holds for
    both. A turned
    text and what stands in a window of its own are not read."""
    lines = []; ats = (0.0, 0.5) if at is None else (at,)
    def walk(k, oy, turned):
        if 'box' not in k: return
        y, bh = k['box'][1], k['box'][3]; turned = turned or bool(k.get('rotate'))
        how = _edge_mark(k)
        if not turned and bh > 0 and _is_text(k) and how != 'picture':
            for a0 in ats: lines.extend((oy + y + a, oy + y + m, oy + y + f, w_ and how != 'whole') for a, m, f, w_ in _text_ink(S, k, a0 + oy + y))
        if k.get('clip') in (True, 'y'): return
        for c in k.get('children', []): walk(c, oy + y, turned)
    for k in kids: walk(k, 0, False)
    return lines


def label_bands(S, kids, at=None):
    """The labels under these elements, each as one band (the top of its first line's ink, None, the foot of its
    last line's ink, None), in ink_lines()' form and space: where the top of a brought place may not stand (the
    lead, Dec 2, 12:53 AM MT, S3, for P2C-194: the top never falls between the lines of one label; a name and its
    lines are one part). One label is (PROPOSAL of the library builder):
      (a) the lines of one text element, from its first line to its last; and
      (b) inside a thing laid in the list (a row, a card, a group; not the list's own things among themselves:
          between two rows the top may fall), two texts of one parent that stand one under the other (their boxes
          share width, the lower begins at or under the upper's foot) with no other piece of that parent wholly in
          the gap between them (a rule, a picture, a control between them parts them). A chain of such pairs is one
          label: a name, the line under it and the lines under that.
    Why (b) by the parent: the library's rows and cards lay a name and its lines as children of one plate or one
    group, so the rule holds for them with no word from the writer; a writer who lays a name and its lines as two
    things of the list puts them in one w.group() to make them one label. A line marked w.at_edge(e, 'picture'),
    a turned text and what stands in a window of its own are not read."""
    out = []; ats = (0.0, 0.5) if at is None else (at,)
    def span(k, oy, a0):
        ink = _text_ink(S, k, a0 + oy + k['box'][1])
        return (oy + k['box'][1] + ink[0][0], oy + k['box'][1] + ink[-1][2], len(ink)) if ink else None
    def walk(k, oy, turned, inside):
        if 'box' not in k: return
        y = k['box'][1]; turned = turned or bool(k.get('rotate'))
        if k.get('clip') in (True, 'y'): return
        cs = [c for c in k.get('children', []) if 'box' in c]
        ts = [c for c in cs if not turned and not c.get('rotate') and c['box'][3] > 0 and _is_text(c) and _edge_mark(c) != 'picture' and _edge_mark(k) != 'picture']
        for a0 in ats:
            sp = {id(c): span(c, oy + y, a0) for c in ts}
            for c in ts:
                s = sp[id(c)]
                if s and s[2] > 1: out.append((s[0], None, s[1], None))                    # (a)
            for a in ts:
                ax, ay, aw, ah = a['box']
                under = [b for b in ts if b is not a and b['box'][1] >= ay + ah - TOL and b['box'][0] < ax + aw - TOL and b['box'][0] + b['box'][2] > ax + TOL]
                if not under or not sp[id(a)]: continue
                b = min(under, key=lambda q: q['box'][1])
                if not sp[id(b)]: continue
                if any(c is not a and c is not b and c['box'][3] > 0 and c['box'][1] >= ay + ah - TOL and c['box'][1] + c['box'][3] <= b['box'][1] + TOL for c in cs): continue
                out.append((sp[id(a)][0], None, sp[id(b)][1], None))                         # (b)
        for c in cs: walk(c, oy + y, turned, True)
    for k in kids:
        if 'box' not in k: continue
        if not k.get('rotate') and k['box'][3] > 0 and _is_text(k) and _edge_mark(k) != 'picture':        # a text laid in the list itself: its own lines, (a)
            for a0 in ats:
                ink = _text_ink(S, k, a0 + k['box'][1])
                if len(ink) > 1: out.append((k['box'][1] + ink[0][0], None, k['box'][1] + ink[-1][2], None))
        walk(k, 0, False, False)
    return out


def _words_of(k):
    if 'text_key' in k: return strings.fill(k['text_key'], **(k.get('vars') or {}))
    if 'name_id' in k: return strings.names.name(k['name_id'])
    return str(k['text'])


def running_text(k):
    """True where a text element holds running text: its words end on a full stop, a question mark or an
    exclamation mark (a closing quote or bracket after it is passed over). The lead's test, Dec 2, 3:05 AM MT
    (PROPOSAL of his): a text of sentences is read line by line at a window's foot and is no part of a label."""
    try: wd = measure._clean(_words_of(k)).rstrip().rstrip('"\')\u201d\u2019').rstrip()
    except Exception: return False
    return wd.endswith(('.', '?', '!'))


def _foot_labels(S, kids, at=None):
    """The labels under these elements for a window's foot, each as (the top of its first line's ink, the level the
    foot must reach to show it whole: the middle of its last line's capitals less half a device px, or that line's
    own foot where it is a mark or is marked 'whole'). One label is what label_bands() holds as one, less running
    text (running_text()): a text of sentences is no label and ends a chain; a chain of pairs is one label from its
    first line to its last. Only labels of two lines or more are given (one line is the line's own test).
    Without the letter L in ADD24 a label here is one text's own lines only (PROPOSAL of the library builder: a
    row's name, rank, partner line and stat label chain as one label, so the chain takes the whole row out of view
    and leaves a bare band as high as the row; MEASURED on `pause` `pause_focus_tab`, iPad, 150%: 166.5 pt of 401)."""
    out = []; ats = (0.0, 0.5) if at is None else (at,)
    def inks(k, oy, a0):
        y = oy + k['box'][1]; how = _edge_mark(k)
        return [(y + a, (y + m - HALF_PX / S.k) if (w_ and how != 'whole') else y + f, y + f) for a, m, f, w_ in _text_ink(S, k, a0 + y)]
    def one(ls):
        if len(ls) > 1: out.append((min(l[0] for l in ls), max(ls, key=lambda l: l[2])[1]))
    def walk(k, oy, turned):
        if 'box' not in k: return
        y = k['box'][1]; turned = turned or bool(k.get('rotate'))
        if k.get('clip') in (True, 'y'): return
        cs = [c for c in k.get('children', []) if 'box' in c]
        ts = [c for c in cs if not turned and not c.get('rotate') and c['box'][3] > 0 and _is_text(c) and _edge_mark(c) != 'picture' and _edge_mark(k) != 'picture'
              and not running_text(c)]
        if ts:
            top = {id(c): id(c) for c in ts}
            def find(i):
                while top[i] != i: i = top[i]
                return i
            for a in ts:
                ax, ay, aw, ah = a['box']
                under = [b for b in ts if b is not a and b['box'][1] >= ay + ah - TOL and b['box'][0] < ax + aw - TOL and b['box'][0] + b['box'][2] > ax + TOL]
                if not under: continue
                b = min(under, key=lambda q: q['box'][1])
                if any(c is not a and c is not b and c['box'][3] > 0 and c['box'][1] >= ay + ah - TOL and c['box'][1] + c['box'][3] <= b['box'][1] + TOL for c in cs): continue
                if _add('L'): top[find(id(a))] = find(id(b))        # L: a name and the lines under it are one label at the foot too
            sets = {}
            for c in ts: sets.setdefault(find(id(c)), []).append(c)
            for a0 in ats:
                for members in sets.values(): one([l for c in members for l in inks(c, oy + y, a0)])
        for c in cs: walk(c, oy + y, turned)
    for k in kids:
        if 'box' not in k: continue
        if not k.get('rotate') and k['box'][3] > 0 and _is_text(k) and _edge_mark(k) != 'picture' and not running_text(k):
            for a0 in ats: one(inks(k, 0, a0))
        walk(k, 0, False)
    return out


def foot_bands(S, kids, at=None, labels=True):
    """What the foot of a window may not stand in (Scroll.settle(), and a brought place: w.place_at(feet=)): each
    as (top, limit): a foot between the two shows a sliver. Every line of words (ink_lines(): from the top of its
    ink to the middle of its capitals less half a device px; a mark, or a line marked 'whole': to its own foot),
    and with B (w.ADD24) every label of two lines or more (_foot_labels()). at: as ink_lines() takes it."""
    out = [(a, (m - HALF_PX / S.k) if w_ else f) for a, m, f, w_ in ink_lines(S, kids, at)]
    if labels and _add('B'): out += _foot_labels(S, kids, at)
    return out


def top_lines(S, kids, at=None):
    """What the top of a brought place may not stand in (w.place_at()): every line's ink (ink_lines()) and every
    label's band (label_bands()). at: as ink_lines() takes it."""
    return ink_lines(S, kids, at) + label_bands(S, kids, at)


def _lit_state(k):
    st = k.get('state'); st = [st] if isinstance(st, str) else list(st or [])
    return str(k.get('effect') or '').startswith('glow') or ('selected' in st and not any(x in st for x in ('locked', 'disabled', 'empty')))


def _chosen(k):
    """True where this element or one inside it is drawn chosen (state `selected`, or a glow set on it)."""
    return 'box' in k and (_lit_state(k) or any(_chosen(c) for c in k.get('children', [])))


def drawn_reach(S, k):
    """The room a list keeps about the row in hand, over and under it, for what is drawn about it in this moment:
    w.ring_reach() (7 pt) where it or a piece of it holds the focus or is lit (state `selected`, a glow), ring and
    glow alike: the window's own room, as w.Scroll(ring=True) keeps it (the lead, Dec 1, 10:39 PM MT;
    w.glow_reach(), 10, is not the list's room); 0 where neither is drawn (touch)."""
    r = 0
    def walk(e):
        nonlocal r
        if 'box' not in e: return
        if e.get('focus') or _lit_state(e): r = max(r, ring_reach(S))
        for c in e.get('children', []): walk(c)
    walk(k)
    return r


def place_at(lines, H, most, at, top, foot, reach=0, keep=(), lines_half=None, feet=None, feet_half=None):
    """The place a list goes to when a row is brought to view (Scroll.place(), chrome.parent(reveal=)): the
    nearest place to `at`, in half points, between 0 and `most`, at which the row (top..foot) is whole in a
    window H high and the window's top has no line's ink and no label's band on both its sides; of those, one that gives the row its
    reach over and under (what is drawn about it), as far as no chosen row (keep: spans top..foot) is cut that the
    row's own nearest place leaves whole. lines: top_lines() of the content with the window's top at its place on
    the page; lines_half: the same half a unit lower (a baseline stands on a whole unit of the page, so the lines
    of a list moved by a half stand otherwise), or None where `lines` holds both. -> (the place, True where its
    top is clean).
    feet (C; the lead, Dec 2, 3:05 AM MT): foot_bands() of the content, and feet_half as lines_half: the window's
    foot takes its test at the place too. Where the place found fails it, the nearest place to it that keeps the
    row whole, the top clean and no further chosen row cut, and whose foot passes, is taken (the reach about the
    row may give way). With feet given -> (the place, clean top, True where the foot passes); where no place
    holds, the place stands as it falls and the third is False."""
    lo, hi = max(0, foot - H), min(most, max(0, top))
    if lo > hi: lo = hi = min(most, max(0, top))                    # higher than the window, or at the list's end: its top in view
    lo, hi = math.ceil(lo * 2 - 1e-6) / 2, math.floor(hi * 2 + 1e-6) / 2
    if lo > hi: hi = lo
    clean = lambda o: not any(a + 0.005 < o < f - 0.005 for a, m, f, w_ in (lines_half if lines_half is not None and abs(o * 2 % 2 - 1) < 1e-6 else lines))
    cut = lambda o: sum(1 for a, b in keep if a + TOL < o < b - TOL or a + TOL < o + H < b - TOL)
    short = lambda o: max(0, o - (top - reach)) + max(0, foot + reach - (o + H))
    cands = [lo + i / 2 for i in range(int((hi - lo) * 2 + 1e-6) + 1)]
    if lo - TOL <= at <= hi + TOL: cands.append(at)
    good = [o for o in cands if clean(o)]
    if feet is None:
        if not good: return min(cands, key=lambda o: (abs(o - at), o)), False
        c0 = cut(min(good, key=lambda o: (abs(o - at), o)))
        return min((o for o in good if cut(o) <= c0), key=lambda o: (round(short(o), 3), abs(o - at), o)), True
    rest = lambda o: not any(a + 0.005 < o + H < lim - 0.005 for a, lim in (feet_half if feet_half is not None and abs(o * 2 % 2 - 1) < 1e-6 else feet))
    if not good:
        o = min(cands, key=lambda o: (abs(o - at), o)); return o, False, rest(o)
    c0 = cut(min(good, key=lambda o: (abs(o - at), o)))
    o = min((o for o in good if cut(o) <= c0), key=lambda o: (round(short(o), 3), abs(o - at), o))
    if rest(o): return o, True, True
    pool = [x for x in good if cut(x) <= c0 and rest(x)]
    if not pool: return o, True, False
    return min(pool, key=lambda x: (abs(x - o), round(short(x), 3), x)), True, True
      # the first words of the note of a scrolling window whose foot stands higher than its room: `FOOT ROSE n` (Scroll._foot_rise())
_PAD_ROLES = ('primary', 'secondary', 'tab', 'small', 'chip', 'field')       # as the tool and the lint: these labels keep the label inset each side on a plate


_FACE = {}


def _face_y(fam, weight=None):
    """A face's own heights, as shares of the type size: (the rise, the fall (hhea ascent and descent over the
    face's units), the capital height, a function ch -> (lowest, highest) of that sign's ink over the baseline,
    or None). The sign is the one the tool draws: shaped as dk/measure.py shapes a line, with the features of
    styles.json ('lnum', 'tnum') and at the weight named. Stamp 24 item 15 (the lead, Dec 2, 1:58 AM MT): the display
    face's own figures are old style figures, 0.506 of the size high, and the tool draws its lining figures, 0.66
    high; read from the face's first figures, a foot let the top fifth of a price and the tops of a damage figure
    show (Store's `stock`, Defeat's `results list`)."""
    key = (fam, weight)
    if key not in _FACE:
        t, cmap = measure._tt(fam); u = t['head'].unitsPerEm; hh = t['hhea']; seen = {}
        hb = measure._hb(); font, upem = measure._hbfont(fam, float(weight or 400)); feats = measure._features(False)
        def ink(ch):
            if ch not in seen:
                bd = None
                if ord(ch) in cmap:
                    buf = hb.Buffer(); buf.add_str(ch); buf.guess_segment_properties(); hb.shape(font, buf, feats)
                    if len(buf.glyph_infos) == 1 and buf.glyph_infos[0].codepoint:
                        x = font.get_glyph_extents(buf.glyph_infos[0].codepoint)
                        if x is not None and x.height: bd = ((x.y_bearing + x.height) / upem, x.y_bearing / upem)
                seen[ch] = bd
            return seen[ch]
        _FACE[key] = (hh.ascent / u, -hh.descent / u, t['OS/2'].sCapHeight / u, ink)
    return _FACE[key]


def _half_up(v): return math.floor(v + 0.5)


# Stamp 24's additions (the lead, Dec 2, 3:05 AM MT, PROPOSALS of his for P2C-194), each behind its letter, so that one
# that does not prove comes out and the rest stays: take the letter out of this line and the code is stamp 24's
# items 1 to 15 for it. A: the name on w.choice_pane. B: the label rule at the resting foot (settle()). C: a brought
# place takes the foot's test (place(), chrome.parent(reveal=)). D: the tick on a picture tile, a square. E: a
# notice's stud keeps the words' capital height from the words. H: the standing
# banner's buttons under its words on the upright phone (dk/chrome.py). I: a slot's rank marks and its art on whole points. The count reads DK_ADD24 to try them one by one.
ADD24 = os.environ.get('DK_ADD24', 'ABCDEHI')         # with L: B's label at the foot is a chain of texts too (as ordered; see _foot_labels)


def _add(x): return x in ADD24


_LAYERS = {}


def _layers(st):
    """How far a style's layered letters stand over their own tops and under their own feet, as shares of the size
    (styles.json `treatments`, as compose.py draws them: the base layer moved down by `base_dy_em` with half of its
    stroke each way, the edge layer moved by `edge_dy_em`). (0, 0) for a plain style: a shadow is not ink."""
    if st not in _LAYERS:
        import os, json
        if '?' not in _VERT: _VERT['?'] = json.load(open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'styles.json'), encoding='utf-8'))
        sj = _VERT['?']; tr = sj['treatments'].get((sj['styles'].get(st) or {}).get('treatment'), {})
        if 'fill' not in tr: _LAYERS[st] = (0.0, 0.0)
        else:
            b = float(tr.get('base_dy_em') or 0); k_ = float(tr.get('base_stroke_em') or 0) / 2; e = float(tr.get('edge_dy_em') or 0)
            _LAYERS[st] = (max(0.0, -e, k_ - b), max(0.0, e, b + k_))
    return _LAYERS[st]


def _lead(st, size, lh):
    """Where the tool's browser stands a line's baseline (MEASURED by the lead, Dec 1, 10:25 to 10:28 PM MT, in the
    tool's own Chromium, 14,454 readings, `lead/capplace/`; on the pictures by the library builder, see dk/README.md):
        base_i = round(T + i * LH + floor((LH - A - D) / 2)) + A
    in the layout's unit down from the page's top. T: the top of the text's block of lines on the page; LH: the
    line's height; A, D: the face's rise and fall times the size, each rounded (half up). So a baseline stands on
    a whole unit of the page. -> (floor((LH - A - D) / 2), A, the capital height at this size)."""
    rise, fall, cap, _ = _face_y(measure._style(st)['font'])
    A = _half_up(rise * size); D = _half_up(fall * size)
    return math.floor((lh - A - D) / 2), A, cap * size


def _text_ink(S, k, at=0.0):
    """The lines of a text element as the tool will draw them at this layout's Text size, each as (the top of its
    tallest letter's ink, the middle of its capitals, the foot of its lowest ink, True where it holds a letter or
    a figure), in the layout's unit under the element's own top. The lint's reading of the room, the size and the
    break (dk/measure.py fit_layout); the lines stand in the box by `valign` (centred where none), each `line_height`
    of the size high, as the tool lays them, and each baseline on a whole unit of the page (_lead()). at: how far
    the element's own top stands under the page's top (only its part under a whole unit counts; ink_lines() holds
    the test for a whole and a half where the page's place is not known). [] where the words cannot be read."""
    try:
        if 'text_key' in k: wd = strings.fill(k['text_key'], **(k.get('vars') or {}))
        elif 'name_id' in k: wd = strings.names.name(k['name_id'])
        else: wd = str(k['text'])
        st = k['style']; x, y, bw, bh = k['box']; role = k.get('role'); s = S.text_scale
        pad = k.get('pad', 8 if (role in _PAD_ROLES and 'part' in k) else (bh if role == 'stepper' else 0))
        pl, pr = (pad, pad) if isinstance(pad, (int, float)) else pad
        rw = bw - pl - pr; over = 0
        if k.get('icon'):
            ih = k.get('icon_h', round(bh * 0.5, 2))
            if k.get('icon_side', 'left') == 'top': over = ih + k.get('gap', 8)
            else: rw -= icon_w(k['icon'], ih) + k.get('gap', 8)
        grows = measure.scales(st, k.get('scales'), k.get('fixed_size')); size = measure.size_at(st, k['size'], s, element_scales=grows, shape=S.name)
        kw = dict(weight=k.get('weight'), tracking_em=k.get('tracking_em')); nl = k.get('lines', 1); wraps = nl > 1 or (s > 1 and grows)
        pl_ = measure.pairs_last(_pair_rule(), k.get('align', 'center'))
        lh = math.floor(size * k.get('line_height', 1.2) * 64 + 1e-9) / 64; more = {}
        if wraps and k.get('break') == 'sentence' and hasattr(measure, 'line_cap'):
            try: cap_ = measure.line_cap(nl, 'sentence', room_h=bh - over, line_h=lh)
            except TypeError: cap_ = measure.line_cap(nl, 'sentence')
            if cap_: more = dict(max_lines=cap_)
        if wraps and k.get('break') in ('sentence', 'hl', 'dot'): ls = [l for l, _ in measure.broken(wd, st, size, rw, k['break'], hl=k.get('hl'), pair_last=pl_, **kw, **more)[1]]
        elif wraps: ls = measure.wrap(wd, st, size, rw, pair_last=pl_, **kw)
        else: ls = [measure._clean(wd)]
        ls = ls or ['']; block = over + len(ls) * lh; va = k.get('valign', 'center')
        top = (0 if va == 'top' else bh - block if va == 'bottom' else (bh - block) / 2) + over
        ink = _face_y(measure._style(st)['font'], k.get('weight') or measure._style(st).get('weight'))[3]; ld, A, cap = _lead(st, size, lh); out = []; lo_, lu_ = _layers(st)
        for i, l in enumerate(ls):
            base = _half_up(at + top + i * lh + ld) + A - at; ys = [v for v in map(ink, l) if v]
            if not ys: continue
            # The browser fits a letter's height to whole device px: a capital stands from 0.95 px less to 1 px more than its outline
            # rounded up (MEASURED by the library builder on round 2's pictures, 7,609 capitals, dk/README.md). So the ink's top is
            # taken one device px over the outline rounded up, and a foot under the baseline likewise: none means none.
            up = lambda v: (math.ceil(v * size * S.k - 1e-6) + (1 if v > 0.02 else 0)) / S.k
            out.append((base - up(max(v[1] for v in ys) + lo_), base - cap / 2, base + up(lu_ - min(v[0] for v in ys)), any(ch.isalnum() for ch in l)))
        return out
    except Exception:
        return []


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


CAP_PAIR = {'LT': 'RT', 'RT': 'LT', 'LB': 'RB', 'RB': 'LB'}      # the two caps of a pair are one part, by the wider of their two words (stamp 23)
CAP_GROWS = ('cap.small', 'cap.bumper', 'cap.trigger')     # caps that carry a word: a word wider than the piece takes a plate that grows
CAP_WIDE = {'cap.trigger': 'cap.trigger.wide'}             # the kit's own wide plate of a cap (release 6 of the tool: a plate, ends 232 px, a plain run); a cap with none takes key.wide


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
    square for one character and wide for more. It is S.cap_h high (more at a large text size). A cap.trigger
    whose word is wider than its painted piece (LT, RT, any trigger name of another pad) is drawn on the kit's
    cap.trigger.wide, a plate that grows (the lead, Dec 2, 12:53 AM MT; where the kit holds it: release 6 of the
    tool). cap.bumper stays the painted piece for LB and RB (the word holds). A cap.small with a word on it (Menu,
    Options), and a bumper whose word is wider than its piece, is drawn on key.wide, which grows (a stand-in: no
    wide piece is ordered for them). The box is the same on either plate.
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
    if kind in ('cap.trigger', 'cap.bumper') and str(glyph) in CAP_PAIR:      # the pair is one part, by the wider of its two words
        word = max(word, math.ceil(width_of(S, Words('free', CAP_PAIR[str(glyph)]), crole, 'small_bold')))
    if pw is not None and kind in CAP_GROWS and ((kind == 'cap.small' and len(str(glyph)) > 1) or word + S.pad_s / 2 > min(pw, wd) + TOL):
        # STAND-IN (PROPOSAL): the kit's piece is drawn whole at its own shape and cannot grow with its words, so a
        # word (Menu, Options on cap.small) would hang out of it. Until the kit paints it as a plate with a run, a
        # cap that carries a word is the plate that grows, on every shape and at every Text size alike.
        wide = CAP_WIDE.get(kind)
        kind, wd = (wide if (wide and _kit_row(wide)) else 'key.wide'), max(h * 1.6, tw)
    wd = math.ceil(wd * 2 - TOL) / 2                 # up to a half point, so the box that holds it is never narrower than it
    b = _sized(S, box, wd, h, 'left')
    e = el(b, name or f'cap {glyph}', part=kind, state=_states(state), style='small_bold', text=str(glyph), free=True, **S.type(crole))
    return e


def legend(S, box, items, *, align='left', gap=None, name='key legend'):
    """The key legend: caps and what they do, side by side. items: a list of (glyph or [glyphs], words) or
    (glyph, words, cap kind). The box is its room; it is S.cap_h high in it. Computer, or a touch shape with a
    controller. gap: between two items, S.pad where left out (chrome.legend gives less, down to S.gap, where
    that keeps the legend on one row less: P2C-90 (a))."""
    gap = S.pad if gap is None else gap
    kids = []; x = 0; h = S.grown(S.cap_h, 'fine')
    for it in items:
        glyphs, w = it[0], words(it[1]); kind = it[2] if len(it) > 2 else None
        for g in (glyphs if isinstance(glyphs, (list, tuple)) else [glyphs]):
            c = cap(S, Box(x, 0, 10000, h), g, kind=kind); kids.append(c); x = c.b.x1 + S.pad_s / 2
        tw = math.ceil(width_of(S, w, 'fine')) + 2
        kids.append(text(S, Box(x, 0, tw, h), w, 'fine', align='left', name=f'legend {w.text}')); x += tw + gap
    total = x - gap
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
    its `main` plate and the fullest of `sets` (each a list of w.L lines that may stand there in place of the
    button), each with the row plate's inset, w.row_in(S), over and under it, so the button stands inside the bar's
    rim (P2C-183 (g), P2C-192 point 3; before the twenty-second stamp the plate had S.pad_s in all and lay over the
    rim). width: the bar's."""
    ww = width - 2 * row_side(S); hs = [S.main_h + 2 * row_in(S)]
    for lines in sets: hs.append(sum(ln.h(S, ww) for ln in lines) + 2 * row_in(S))
    return math.ceil(max(hs) - 0.001)


def foot_bar(S, box, *, action=None, lines=None, focus=False, state=None, name='foot bar'):
    """The iron bar at a view's foot (the Outfitter, the Stable on the upright phone): `plate.row`, and one of
    action= the word of its one button (K('menu.outfitter.equip')): `main`, inside the plate's inset on every
      shape (P2C-183 (g), P2C-192 point 3): on the upright phone it spans the bar's inner width, `.inner`; on the
      sideways phone, the iPad and the computer it stands centred, as wide as equip_w(S, word) (P2C-29); or
    lines= a list of w.L lines in the button's place (the lock lines, EQUIPPED, the Store's line), centred.
    Cut the box with foot_bar_h(). .button is the button (or None), .inner the room inside the plate."""
    if (action is None) == (lines is None): raise LayoutError('foot_bar: give action= (its button) or lines= (the words in its place), one of them')
    out = Els_([part(box, 'plate.row', name=name)]); out.button = None; out.inner = box.inset(row_side(S), 0); out.b = box
    if action is not None:
        need(S, box, name, h=S.main_h + 2 * row_in(S))
        bw = out.inner.w if S.is_upright else min(out.inner.w, equip_w(S, action))
        out.button = button(S, out.inner.centre(w=bw, h=S.main_h), action, 'main', focus=focus, state=state)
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
    def arrow(b, ic, nm):
        ih = r05(b.h / 2); pid = icon_id(ic); kw = {} if plain else {'part': 'button.iconbox'}
        if _copy_of(pid):       # the kit holds one arrow, painted turning left: the other way is the same picture mirrored ("flip": "h"; the tool does not mirror by the row)
            src = _copy_of(pid); sz = (_kit_row(src) or {}).get('size') or (1, 1); iw = r05(ih * sz[0] / sz[1])
            return el(b, nm, role='iconbox', children=[el(Box(r05(b.cx - iw / 2), r05(b.cy - ih / 2), iw, ih), f'{nm} arrow', part=src, flip='h')], **kw)
        return el(b, nm, role='iconbox', icon=pid, icon_h=ih, **kw)
    kids = [arrow(b, ic, nm) for b, ic, nm in ((lb, 'turn_left', 'Turn left'), (rb, 'turn_right', 'Turn right'))]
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
PLINTH_ROW_STAND = 'stand'   # PROPOSAL (the key's name is the compose tool builder's to give): in the kit row of the plinth, the share of the piece's
                             # height, from its top, at which the feet stand. Not in the row: PLINTH_STAND


def plinth_row():
    """(kit id, height as a share of the width, the feet's line as a share of the height from the top) of the
    turning plinth. P2C-122 (g): once the kit's plinth is loaded and named in KIT_OWED['plinth'], the proportion is
    its row's `size` (the painted look binds: 379 by 91 on the order's crop, 0.24) and the feet's line its row's
    PLINTH_ROW_STAND. Until then (None, 0.16, 0.25): the stand-in, so no layout moves twice. The width, PLINTH[0]
    of the figure's box, stands either way."""
    pid = kit_piece('plinth')
    if not pid: return None, PLINTH[1], PLINTH_STAND
    _floor_on(pid, None); e = _KIT.get(pid) or {}; sz = e.get('size')
    if not (isinstance(sz, (list, tuple)) and len(sz) == 2 and sz[0] > 0 and sz[1] > 0) or e.get('placeholder'):
        raise LayoutError(f'the plinth is named {pid!r} in w.KIT_OWED but parts/parts.json holds no loaded piece of that id with a `size`: '
                          f'load the kit first, then name it (P2C-77: the switch is by hand, after a count)')
    st = e.get(PLINTH_ROW_STAND)
    return pid, sz[1] / sz[0], float(st) if isinstance(st, (int, float)) and not isinstance(st, bool) and 0 <= st <= 1 else PLINTH_STAND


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
    kit_id, high, st = plinth_row()                      # P2C-122 (g): the stand-in's 0.16 and 0.25, or the loaded piece's own
    fx, fy = figure or PLINTH_FIGURE; asp = fx / fy
    under = PLINTH[0] * high * (1 - st)                  # the plinth below the feet, per unit of the figure's width
    mw, mh = S.pt(PLINTH_MARK[0]), S.pt(PLINTH_MARK[1])

    def fit(r):
        fw = max(0, min(r.w, r.h / (1 / asp + under)))
        pw = max(fw * PLINTH[0], 0 if kit_id else mw); ph = max(pw * high, 0 if kit_id else mh)      # the mark's least size is the placeholder's alone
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
    out = Els_([el(plinth, 'plinth', part=kit_id) if kit_id else placeholder(S, plinth, 'PLINTH')])      # until the kit's plinth is loaded: ART OWED (ART-INDEX.md, No art exists, 7)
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
    g = Els_([we] if alone else [crest(S, cb, f'{name} crest'), we, divider(S, db, name=f'{name} divider')])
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
RULE_GOLD = '#b58a2e'      # the gold of the diamond rule's two lines (w.rule_diamond, w.flank_rules)
HEADER_FIELD = (34 / 240, 36 / 240)      # header.plate: from its canvas's top and foot to its inner field, past the rim and the inner gold line, as shares of its height (MEASURED by the library builder on redraw/header.plate.plate.png, 1390 by 240 px, at two columns, Dec 1, 5:54 PM MT: the field runs from row 34 to row 204)
HEAD_CREST_AIR = 0.75      # P2C-193 (x) B as the lead replaced it (Dec 2, 12:24 AM MT): under a crest the first line's capitals' top stands this share of S.pad_s, times the Text size, under the crest's foot. A head on a plate keeps HEAD_AIR
HEAD_RULE_CLEAR_PX = 6     # the same ruling, point 3: the rule's diamond's top is never nearer to the capitals' foot than this many device px (2 pt on the phones, 3 pt on the iPad, 6 px on the computer); it does not grow with the Text size
HEAD_AIR = 0.25            # PROPOSAL: the word's capitals stand this share of S.pad_s under the seal's foot
HEAD_RULE = 0.2           # PROPOSAL: the rule's middle stands under the word's base line by this share of the word's size, and by 0.75 of S.pad_s at least (MEASURED by the lead on the painted Level up: 10 pt under a word of about 30)
HEAD_GAP = 1.0            # the room between a head's word and its counter, in S.pad + S.pad_s (MEASURED: 20 pt)
CREST_ASPECT = 1628 / 429   # the crest's box: its width follows the seal's height (point 21, correction 3; K). The first kit's one piece was painted so; the
                            # built crest (below) is laid inside the same box, so no layout moves (the lead's mail of 10:33 AM MT, Dec 1)
# The built crest (P2C-130, the lead's point 1): the sprig, its mirror and the seal with its star. D is the seal's height, the crest box's height.
# MEASURED by the library builder on lead/kit-redraw/order_crops/panel.crest.webp (572 by 154 px; the seal 131 px high), Dec 1:
CREST_SPRIG_W = 1.8         # a sprig's painted width, of D (234 px of 131; its height follows the piece, 113 of 407)
CREST_SPRIG_IN = 0.33       # a sprig's inner end lies this far from the seal's centre, of D: under the seal's rim by 0.17 D
CREST_SPRIG_CY = 0.777      # a sprig's middle line, from the seal's top, of D: the sprigs hang low, their foot at the seal's foot
STAR_OF_SEAL = (115 / 240, 120 / 240)       # the star on its seal: the two pieces' own px, painted at one scale (seal.star_wax 115 by 120, seal 240 by 240)


def seal_w(h):
    """The width of the seal drawn h high: the piece's own proportion (parts/parts.json; the first seal 324 by 329)."""
    sz = (_kit_row('seal') or {}).get('size') or (324, 329)
    return r05(h * sz[0] / sz[1])


def seal(S, box, name='seal', *, star=True, **kw):
    """The red wax seal in `box` (square), with its star laid on it where the kit holds one (KIT_OWED 'seal.star.wax').
    star=False: the blank seal (the HUD lays its own pale star)."""
    sp = kit_piece('seal.star.wax') if star else None
    if not sp: return part(box, 'seal', name=name, **kw)
    sw, sh = r05(box.w * STAR_OF_SEAL[0]), r05(box.h * STAR_OF_SEAL[1])
    return el(box, name, part='seal', children=[part(Box(r05(box.cx - sw / 2), r05(box.cy - sh / 2), sw, sh), sp, name=f'{name} star', **kw)], **kw)


def crest(S, box, name='crest', **kw):
    """A head's crest in its box (S.crest_w by S.crest_h, the small one, or a height times CREST_ASPECT). With the
    built crest (KIT_OWED 'crest'): the seal as high as the box at its middle, a sprig at each side (the right one
    the left mirrored), each from CREST_SPRIG_IN of the seal's height off the centre to the box's end or its painted
    width, whichever is less, so the box and every layout stay. Else the first kit's one piece."""
    cp = kit_piece('crest')
    if not cp: return part(box, 'panel.crest', name=name, **kw)
    sprig, seal_id = cp; d = box.h; row = _kit_row(sprig) or {}; sz = row.get('size') or (407, 113)
    sw = max(0, min(CREST_SPRIG_W * d, box.w / 2 - CREST_SPRIG_IN * d)); sh = sw * sz[1] / sz[0]
    y = box.y + CREST_SPRIG_CY * d - sh / 2
    lb = Box(r05(box.cx - CREST_SPRIG_IN * d - sw), r05(y), r05(sw), r05(sh)); rb = Box(r05(box.cx + CREST_SPRIG_IN * d), r05(y), r05(sw), r05(sh))
    kids = [part(lb, sprig, name=f'{name} sprig left', **kw), part(rb, sprig, name=f'{name} sprig right', flip='h', **kw),
            seal(S, Box(r05(box.cx - d / 2), box.y, d, d), f'{name} seal', **kw)]
    return el(box, name, children=kids, **kw)


_crest_el, _seal_el = crest, seal      # the same two, for a widget whose own argument is named crest= or seal= (w.panel, w._head)


class Head(list):
    """A head's elements, back to front. .h what it takes under the top edge; .over what the seal takes above it;
    .foot the y content may start at (add S.pad_s); .size, .role, .lines the word's; .plate the plate's box or None."""


def rule_diamond(S, box, name='rule'):
    """A hairline rule with a small diamond at its middle, across the box's middle (a head's rule, a long rule
    between two parts of a panel). K: the kit's `divider` is one piece whose diamond grows with its width, so a
    long rule is two code lines and one pip."""
    p = S.pip; cy = box.cy; half = (box.w - p) / 2 - S.pad_s / 2
    kids = [rect(Box(box.x, cy - 0.5, half, 1), f'linear-gradient(90deg,#0000,{RULE_GOLD} 40%,{RULE_GOLD})', name=f'{name} left'),
            rect(Box(box.x1 - half, cy - 0.5, half, 1), f'linear-gradient(90deg,{RULE_GOLD},{RULE_GOLD} 60%,#0000)', name=f'{name} right'),
            part(Box(box.cx - p / 2, cy - p / 2, p, p), 'pips', state='diamond filled', name=f'{name} diamond')]
    return group(Box(box.x, cy - p / 2, box.w, p), kids, name)


FLANK_SHARE = 0.1       # STATED P2C-143 (s), item 110: a rule beside a name on its plate is at most this share of the plate's width
FLANK_FLOOR = 16        # STATED the same: no rule where the name is drawn under 16 pt


def flank_rules(S, plate, room, ink_w, size, name='name'):
    """The short rule each side of a name on its own plate (`plate.name`: Mount won; P2C-41 (c), P2C-53, as P2C-143
    (s), item 110 rules them). plate: the plate's box. room: the room inside its ends (plate.inset(w.plate_pad(...),
    0)), where the name stands centred. ink_w: the width of the name as it is drawn; size: its size.
    Each rule is anchored one S.pad from the name, on the room's middle line, and runs outward: FLANK_SHARE of the
    plate's width at the most, and no further than the room's end. It takes the diamond rule's gold (RULE_GOLD),
    full beside the name and fading at its far end as that rule's lines do. No rule where the name is drawn under
    FLANK_FLOOR pt, nor where a rule would be shorter than S.pad. Returns the two elements, or [].
    Lifted from the Stable writer's module (Mount won), which built it to the ruling."""
    if size < S.pt(FLANK_FLOOR) - 0.01: return []
    inner = ink_w / 2 + S.pad                                   # from the plate's middle to a rule's near end
    run = min(r05(FLANK_SHARE * plate.w), r05(room.w / 2 - inner))
    if run < S.pad: return []
    y = room.cy - 0.5
    return [rect(Box(room.cx - inner - run, y, run, 1), f'linear-gradient(90deg,#0000,{RULE_GOLD} 40%,{RULE_GOLD})', name=f'rule left of the {name}'),
            rect(Box(room.cx + inner, y, run, 1), f'linear-gradient(90deg,{RULE_GOLD},{RULE_GOLD} 60%,#0000)', name=f'rule right of the {name}')]


def counter_h(S):
    """The height of the counter's pill beside a head: S.counter_h, or its number's line where that is higher (a
    larger Text size: `count` grows, the pill with it)."""
    return max(S.counter_h, r05(S.line_h('count') + 0.249))


def _head_pick(S, t, width, small, style, start=0, step=0, plate=False):
    """(rank, role, size, lines) of one head by point 8 as corrected: `display` on one line by its four steps for
    a head of one or two words; else, or where it holds at none, `display2` by its three steps on one line; else
    two lines in `display2` at the largest step that holds.
    plate=True (P2C-140 (b)): a head on a plate of its own stays on one line down to a fourth step of `display2`
    (shapes.DISPLAY2_PLATE_STEPS: 0.72) and takes two lines only where that step does not hold it; on two lines
    it keeps correction 8's three steps."""
    st = _ms(style); n = len(t.text.split())
    if not small and n < 3:
        for i, sz in enumerate(S.steps('display', shapes.DISPLAY_STEPS)):
            if i >= max(start, step) and measure.width(t.text, st, sz) <= width + TOL: return (i, 'display', sz, 1)
    d2 = S.steps('display2', shapes.DISPLAY2_STEPS)
    if step and small: d2 = d2[min(step, len(d2) - 1):]          # N5: the head one step down (a small head starts lower on its own ladder)
    for i, sz in enumerate(d2 + (S.steps('display2', shapes.DISPLAY2_PLATE_STEPS[len(shapes.DISPLAY2_STEPS):]) if plate else [])):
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
    the upright phone: G2R-13a point 9) and has a fourth step of `display2` on one line (P2C-140 (b)).
    At 125% and 150% (P2C-143 (m)): a head's word is never drawn larger than the same head is laid at 100% on the
    shape (a room that grew with the Text size gives the word no size). The 100% size is read from the screen
    itself (see _seen100()); a module gives nothing for it."""
    start = shapes.PLATE_HEAD_FROM[S.i] if plate else 0
    t = words(w); far = _head_far(S, t, style)
    picks = [_head_pick(S, words(x), width, small, style, start, step, plate) for x in tuple(far) + tuple(among)]
    rank, role, size, lines = max(picks)
    s100 = _seen100(S, 'head', t.text, pick=max)             # P2C-143 (m): (size, role) of the same head as it is laid at 100% on this shape
    if s100 is not None and size > s100[0] + TOL: size, role = s100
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
    _ce = _clear_ends(S, pill_plate(S, counter_h(S)), counter_h(S), S.pad) if c is not None else 0
    P.c = c; P.cw_pill = (math.ceil(width_of(S, c, 'count')) + 2 * _ce) if c is not None else 0
    P.gap = (S.pad + S.pad_s) * HEAD_GAP if c is not None else 0
    P.plate = None
    if form == 'plate':
        ph0 = S.title_plate_s_h if small else S.title_plate_h
        ends = 2 * plate_pad(S, 'header.plate', ph0, S.pad_s / 2)        # the rim's inner edge and a whole S.pad_s (P2C-140 (c), which re-reads correction 8's half)
        most = min(S.title_plate_w, width - (P.gap / 2 + P.cw_pill if c is not None else 0))
        # P2C-183 (c), P2C-188 (d) (1): the word, and the rule under it, stand inside the plate's inner field, clear
        # of its gold line (HEADER_FIELD, read on the kit's piece), and under the seal's foot. Where the word's
        # capitals do not hold there the plate takes the height (PROPOSAL of the library builder: the title keeps its
        # size; the ruling allows either), and its ends, which scale with its height, are asked again.
        air = FRAME_AIR * S.pad_s; ph1 = ph0
        for _ in range(3):
            ends = 2 * plate_pad(S, 'header.plate', ph1, S.pad_s / 2)
            P.role, P.size, P.lines = head_fit(S, t, most - ends, small=small or word2, among=among, style=style, plate=True, step=step)
            lh = P.size * (1.0 if P.lines == 1 else 1.05); caps = P.size * shapes.CAP_H + lh * (P.lines - 1)
            ph = ph0 + (P.size * 1.05 if P.lines > 1 else 0)       # a plate with two lines is taller by the second line's pitch
            seal_foot = (P.ch * (1 - CREST_RISE) + HEAD_AIR * S.pad_s / 2) if P.ch else 0
            ask = max((caps + seal_foot + air) / (1 - HEADER_FIELD[1]), (caps + 2 * air) / (1 - HEADER_FIELD[0] - HEADER_FIELD[1]))
            ph = r05(max(ph, ask) + 0.249)
            if ph <= ph1 + TOL: ph = max(ph, ph1) if ph1 > ph0 else ph; break
            ph1 = ph
        word_w = max(measure.widest(x.text, _ms(style), P.size, most - ends) if P.lines > 1 else measure.width(x.text, _ms(style), P.size) for x in _head_far(S, t, style))
        P.pw = r05(min(most, max(word_w + ends + 2 * S.pad, P.cw + 2 * S.pad, ph0 * 2.5)) + 0.249)      # as wide as its word and its air ask
        P.room = P.pw - ends; P.ends = ends
        P.ph = ph
        P.h = P.ph
        # the word's room on the plate: under the seal's foot (or the field's top), over the field's foot
        ft = P.ph * HEADER_FIELD[0] + air; lo = max(P.ch * (1 - CREST_RISE) + HEAD_AIR * S.pad_s / 2, ft) if P.ch else ft; hi = P.ph * (1 - HEADER_FIELD[1]) - air
        P.word_cy = (lo + hi) / 2; P.rule = False
        if rule:
            # N5, P2C-143 (h): the diamond rule under the word, only where the plate holds the word and the rule at
            # the ruled size (S.head_rule_w wide, S.pip high, HEAD_RULE under the word's base line). The plate never
            # grows for the rule and the word never shrinks for it: where either is short, no rule.
            g = max(S.pad_s * 0.75, HEAD_RULE * P.size); need = caps + g + S.pip / 2      # the diamond whole inside the field, or no rule (P2C-188 (d) (1))
            if need <= hi - lo + TOL and S.head_rule_w <= P.room + TOL:
                top = (lo + hi) / 2 - need / 2
                P.rule = True; P.word_cy = top + caps / 2; P.rule_y = top + caps + g
        return P
    P.sh = P.sw = 0
    if form == 'bare' and seal:                 # the seal alone at the word's left (a band with no panel: the sideways Level up)
        P.sh = S.crest_s_h if small else S.crest_h; P.sw = seal_w(P.sh)
    P.under = under
    room = width - (0 if under else P.gap + P.cw_pill) - (P.sw + S.pad_s if P.sw else 0)
    P.role, P.size, P.lines = head_fit(S, t, room, small=small or word2 or c is not None, among=among, style=style, step=step)   # a head that shares its line with a counter is `display2` (point 7)
    P.room = room; P.rule = bool(rule) and form == 'panel'
    cap = P.size * shapes.CAP_H; lh = P.size * (1.0 if P.lines == 1 else 1.05)
    top = (ch * (1 - CREST_RISE) + HEAD_AIR * S.pad_s) if ch else (0 if form == 'bare' else S.panel_in)     # the first line's capitals start here
    if P.sh: top = max(0, (P.sh - cap * P.lines - (lh - cap) * (P.lines - 1)) / 2)      # the word's capitals centred on the seal
    if ch and not P.sh: top = ch * (1 - CREST_RISE) + HEAD_CREST_AIR * S.pad_s * S.text_scale       # stamp 23B: the ink the eye sees, not the word's box, clears the crest's foot
    P.block_y = top - (lh - cap) / 2; P.block_h = lh * P.lines; P.lh = lh
    base = P.block_y + P.block_h - (lh - cap) / 2
    if P.rule:
        P.rule_y = base + max(S.pad_s * 0.75, HEAD_RULE * P.size, HEAD_RULE_CLEAR_PX / S.k + S.pip / 2)      # stamp 23B: the diamond's top clear of the capitals' foot
        foot = P.rule_y + S.pip / 2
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
      its air ask, the seal lapping its top edge, the word on it. rule=True (N5, P2C-143 (h)): the rule with a
      diamond under the word, only where the plate holds the word and the rule at the ruled size (S.head_rule_w,
      S.pip); the plate never grows for it and the word never shrinks for it. rule=False: no rule.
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
    _log100('head', P.t.text, (P.size, P.role))             # what this head took, for head_fit() at 125% and 150% (P2C-143 (m))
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
        # no stand-in (P2C-147 (p)): the kit's table gives the counters `pill.dark` (STATED: references/kit/KIT-PARTS.md lines 98 and 204)
        e = el(b, f'{name} counter', role='read', part=pill_plate(S, b.h), style=style_for('number'), **S.type('count'))
        return P.c.put(e)
    if form == 'plate':
        total = P.pw + (P.gap / 2 + P.cw_pill if P.c is not None else 0); x = box.cx - total / 2
        plate = Box(r05(x), box.y, P.pw, P.ph); out.plate = plate
        out.append(part(plate, 'header.plate', name=f'{name} plate', role='read'))
        bh = P.size * (1.0 if P.lines == 1 else 1.05) * P.lines
        wb = Box(plate.x + P.ends / 2, plate.y + P.word_cy - bh / 2, P.room, bh)       # between the seal's foot (or the band) and the band at the foot
        out.word = word(wb, P.lines); out.append(out.word)
        if P.rule:
            rw = S.head_rule_w
            out.append(rule_diamond(S, Box(plate.cx - rw / 2, plate.y + P.rule_y - S.pip / 2, rw, S.pip), name=f'{name} rule'))
        if P.ch: out.append(crest(S, Box(plate.cx - P.cw / 2, plate.y - P.ch * CREST_RISE, P.cw, P.ch), f'{name} crest', bleed=True))
        if P.c is not None: out.append(pill_at(plate.x1 + P.gap / 2, plate.cy))
        return out
    if P.ch: out.append(crest(S, Box(box.cx - P.cw / 2, box.y - P.ch * CREST_RISE, P.cw, P.ch), f'{name} crest', bleed=True))
    st = _ms(style)
    ww = max(measure.width(x.text, st, P.size) if P.lines == 1 else measure.widest(x.text, st, P.size, P.room) for x in _head_far(S, t, style))
    # a word on two lines takes its whole room: a box that hugs the wrapped word can break it once more (the
    # tool's own break keeps no last word alone), and the lint then reads a third line
    ww = min(P.room, math.ceil(ww) + 2) if P.lines == 1 else P.room
    x = box.cx - (ww + (0 if P.under else P.gap + P.cw_pill) + (P.sw + S.pad_s if P.sw else 0)) / 2
    if P.sw:
        out.append(_seal_el(S, Box(r05(x), box.y, P.sw, P.sh), f'{name} seal')); x += P.sw + S.pad_s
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
    pp = kit_piece('pill.pale')
    if pp:      # the kit switch: the pale pill, its word dark (the row's "label": "dark"; P2C-124 (a))
        w = words(w)
        return w.put(el(_sized(S, box, kind_pill_w(S, w), kind_pill_h(S), align, valign), name or f'kind {w.text}', part=pp, style=TAG_STYLE, **S.type('badge')))
    e = badge(S, box, w, align=align, valign=valign, name=name or f'kind {words(w).text}')
    e['note'] = 'STAND-IN: badge iron for the pale kind pill of the painted card (G2R-13 point 28)'
    return e


def kind_pill_w(S, w):
    """The width of a kind pill with these words."""
    if not kit_piece('pill.pale'): return _badge_w(S, w)
    return max(S.pt(44), math.ceil(width_of(S, words(w), 'badge', TAG_STYLE)) + 2 * S.pad_s)


def riding_w(S, badges):
    """The width a row of riding badges takes. badges: a list of (words, gold)."""
    return sum(_badge_w(S, *_bt(b), card=True) for b in badges) + (S.pad_s / 2) * (len(badges) - 1) if badges else 0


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
        wd = _badge_w(S, bw, gold, ic, card=True); g.append(badge(S, Box(x, y, wd, bh), bw, gold=gold, icon=ic, card=True)); x += wd + S.pad_s / 2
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


def _foot_art(S, ln):
    """How tall a picture before a foot line is: the line's box, the word's size as drawn times its pitch (stamp 23)."""
    return r05(S.line_h(ln.role, 1, ln.pitch or 1.2))


FOOT_AIR = 0.75         # PROPOSAL: a foot's hairline stands a quarter of S.pad_s under the card's body, the foot's items half of S.pad_s under the hairline


def _foot_plan(S, width, foot):
    """(height, across, items): two items stand side by side where each holds on one line, else one under the other."""
    its = _foot_items(foot)
    if not its: return 0, False, its
    def lead(arts, ln): return len(arts) * (_foot_art(S, ln) + S.pad_s / 2)
    across = len(its) == 2 and sum(lead(a, ln) + ln.width(S) for ln, a, _ in its) + 2 * S.pad_s + 1 <= width + TOL
    if across: h = max(max(ln.h(S, ln.width(S)), _foot_art(S, ln) if a else 0) for ln, a, _ in its)
    else: h = sum(max(ln.h(S, width - lead(a, ln)), _foot_art(S, ln) if a else 0) for ln, a, _ in its) + (S.pad_s / 4) * (len(its) - 1)
    return r05(h + FOOT_AIR * S.pad_s + 0.249), across, its


_PAIR = {}
def _pair_rule():
    """rules.json "pair_last_word" (the tool builder's key): true, "all", or false."""
    if 'v' not in _PAIR:
        import os, json
        try: _PAIR['v'] = json.load(open(os.path.join(shapes.ROOT, 'rules.json'))).get('pair_last_word', False)
        except (OSError, ValueError): _PAIR['v'] = True
    return _PAIR['v']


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
    # item 100 (P2C-143 (s)): which paragraphs the tool pairs is rules.json "pair_last_word", read by dk.measure.pairs_last()
    # (true: the centred ones only; "all": every wrapped paragraph). Where the tool pairs, nothing is cut here.
    if measure.pairs_last(_pair_rule(), 'center' if centred else 'left'):
        return min(room, math.ceil(max(measure.line_widths(t, ms, size, room, pair_last=True))) + 2), None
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


def _foot_ink(ln, on, name):
    """A foot line whose mark is a kit icon, on parchment: the mark takes the line's ink (the lead, Dec 1, 8:21 PM
    MT), which is the kit's `.ink` take of that icon (the tool tints no kit picture; `icon.horseshoe.ink`,
    release 5). Where the kit has no such take the layout stops with the sentence. Any other line: as it is."""
    if not ln.icon or on != 'parchment': return ln
    iid = el_mod.icon_id(ln.icon); _floor_on(iid, None)
    if '/' in iid or iid.endswith('.ink') or iid not in _KIT: return ln
    ink = iid + '.ink'
    if ink not in _KIT:
        raise LayoutError(f'{name}: the mark `{iid}` before a foot line on parchment takes the line\'s ink, and the kit has no `{ink}`: '
                          f'ask /root/compose_tool_builder for its row in parts/parts.json')
    import copy
    ln = copy.copy(ln); ln.icon = ink
    return ln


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
        ln = _foot_ink(ln, on, name)
        fa = _foot_art(S, ln)
        x = b.x; lw = len(arts) * (fa + S.pad_s / 2); wb = None; al = 'left'
        if align == 'center' and not ln.icon:       # a line of its own, centred: by the words as they are laid, not by their width on one line
            ww, _ = _foot_words(S, ln, b.w - lw, on, centred=True)
            x = r05(b.cx - (lw + ww) / 2); wb = Box(b.x + lw, b.y, b.w - lw, b.h); al = 'center'
        elif align == 'center':
            x = r05(b.cx - min(b.w, lw + ln.width(S)) / 2)
            wb = Box(b.x + lw, b.y, b.w - lw, b.h); al = 'center'      # the tool places icon and words as one group (SCHEMA.md, L17)
        elif align == 'left':
            _, cut = _foot_words(S, ln, b.w - lw, on)
            if cut: wb = Box(b.x + lw, b.y, cut, b.h)
        for j, a in enumerate(arts):
            ab = Box(x, b.cy - fa / 2, fa, fa)
            g.append(picture(ab, a, name=f'{name} {i + 1} picture {j + 1}', fit='contain'))
            if j < len(car) and car[j]:
                t = r05(fa / 2)
                g.append(el(Box(ab.x1 - t * 0.75, ab.y1 - t * 0.75, t, t), f'{name} {i + 1} carried {j + 1}', icon=icon_id('tick'), icon_h=t))
            x += fa + S.pad_s / 2
        g.append(ln.make(S, wb or Box(x, b.y, b.x1 - x, b.h), on=on, align=al, name=f'{name} {i + 1}'))
    if across:
        ws = [len(a) * (_foot_art(S, ln) + S.pad_s / 2) + ln.width(S) for ln, a, _ in its]
        free = 0 if align == 'left' else (box.w - sum(ws) - 2 * S.pad_s - 1) / 2; x = box.x + free / 2
        for i, (ln, a, c) in enumerate(its):
            item(Box(x, room.y, ws[i], room.h), i, ln, a, c, None); x += ws[i] + S.pad_s
            if i == 0: g.append(rule(S, Box(x, room.y + 1, 1, room.h - 2), across=False, name=f'{name} between')); x += 1 + S.pad_s + free
    else:
        y = room.y
        for i, (ln, a, c) in enumerate(its):
            ih = max(ln.h(S, box.w - len(a) * (_foot_art(S, ln) + S.pad_s / 2)), _foot_art(S, ln) if a else 0)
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


def _cap_top(S, role, line_h, pitch=None):
    """How far under its box's top a capital's top stands, in the layout's unit, for one line of this role centred
    in a box line_h high: the tool's placing (_lead(): the lead's measure of Dec 1, 10:25 PM MT) without the last
    rounding to the page, because a box that is being sized has no place yet; within half a unit of the picture.
    pitch: the line's height as a share of its size (None: 1.2)."""
    st = _ms(_rs(role)); size = S.drawn(role)
    lh = math.floor(size * (pitch or 1.2) * 64 + 1e-9) / 64; ld, A, cap = _lead(st, size, lh)
    return (line_h - lh) / 2 + ld + A - cap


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
    # badge_scale (P2C-153 (a)): the Text size the card's tags are measured and drawn at, one of the three and not
    # over this layout's; B is the shape at that size (shapes.at). With it a row that does not ride is not laid inside.
    bs = c.get('badge_scale'); P.badge_scale = bs
    try: B = S if bs is None else shapes.at(S, bs)
    except ValueError as x: raise LayoutError(f'badge_scale on a choice card: {x}')
    P.B = B
    cw_ = c.get('corner_w') or 0; P.corner_w = cw_; P.edge_w = iw
    if badges and cw_ and (iw - riding_w(B, badges)) / 2 < cw_ - TOL: P.edge_w = max(0, iw - cw_ - S.pad_s)
    P.rides = bool(badges) and riding_fits(B, P.edge_w, badges)
    P.inside = bool(badges) and not P.rides and bs is None       # the tags as a row over the name (never with badge_scale=)
    P.corner_h = S.grown(S.cap_h, 'fine')
    P.over = max(riding_over(B) if P.rides else 0, r05(P.corner_h / 2 + 0.249) if cw_ else 0)
    a = art if art is not None else c.get('art_size') or S.card_well
    P.art = a if c.get('art') else 0; P.art_w = well_w(S, a) if c.get('art') else 0
    nm = c.get('name'); role = c.get('name_role')
    def nml(r): return nm if isinstance(nm, L) or nm is None else L(nm, r, lines=2, pitch=1.0)
    def lift(r, pill_top=None):
        """How far under the frame's inner top the name's line must start, so that the capitals of its first line
        stand P.badge_air under the riding badges' feet (24 (c)); pill_top: the kind pill's top in that line, where
        the pill stands under the badges."""
        if not P.rides or nm is None: return 0
        n = nml(r); foot_ = badge_h(B) - riding_over(B) + P.badge_air - cy
        need_ = foot_ - _cap_top(S, n.role, n.h(S, 10 ** 6), n.pitch)
        if pill_top is not None: need_ = max(need_, foot_ - pill_top)
        return max(0, r05(need_ + 0.249))
    def wdrop(x, w_):
        """How far under the frame's inner top a picture's well must start (x, w_: its left edge from the frame's
        inner left, and its width): a tag never lies on a picture (the lead, Dec 1, 8:55 PM MT). Where the well
        stands under the riding tags, its top is at their foot or lower, at every Text size; elsewhere 0."""
        if not P.rides or not w_: return 0
        bw_ = riding_w(B, badges); b0 = r05((P.edge_w - bw_) / 2)
        if x + w_ <= b0 + TOL or x >= b0 + bw_ - TOL: return 0
        return max(0, r05(badge_h(B) / 2 - cy + 0.249))
    P.stats = _stat_ls(c.get('stats') or ()); d = c.get('desc')
    P.desc = None if d is None else (d if isinstance(d, L) else L(d, 'small', lines=3, pitch=shapes.LIST_PITCH))
    if len(P.stats) > 5: raise LayoutError('a choice card holds five stat lines at most (G2R-13 point 28)')
    rw = c.get('rank_words'); P.rw = None if rw is None else (rw if isinstance(rw, L) else L(rw, 'small', tone='bold', pitch=shapes.LIST_PITCH))
    P.rank = c.get('rank'); P.kind = c.get('kind')
    side = bool(P.stats or P.desc); g = S.pad_s / 4; P.g = g
    kw_ = kind_pill_w(S, P.kind) if P.kind is not None else 0; P.kind_w = kw_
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
        if P.inside: rows.append(('badges', _badge_flow(S, badges, P.name_w or P.mid_w)[1] + g))
        if nm: rows.append(('name', nm.h(S, P.mid_w)))
        if P.kind is not None: rows.append(('kind', kind_pill_h(S) + g))
        if P.rw: rows.append(('rank words', P.rw.h(S, P.mid_w)))
        if P.rank: rows.append(('rank', S.pip_l + g))
        P.rows = rows; P.mid_h = sum(h for _, h in rows)
        P.side_h = (P.desc.h(S, P.side_w) + (g if P.stats else 0) if P.desc else 0) + sum(ln.h(S, P.side_w) for ln in P.stats)
        P.well_y = wdrop(0, P.art_w) if P.beside else wdrop((iw - P.art_w) / 2, P.art_w)        # the well's top under the riding tags' feet
        P.top_h = max(P.art + P.well_y, P.mid_h + 2 * lift(P.role)) if P.beside else P.well_y + P.art + (S.pad_s / 2 if P.art else 0) + P.mid_h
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
        if P.inside:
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
        bw_ = riding_w(B, badges); b0 = (P.edge_w - bw_) / 2 - S.pad_s / 2
        if x + w_ <= b0 or x >= b0 + bw_ + S.pad_s: return None
        nl = _name_line(S, P.nm, kw_, width_)
        return nl.pill_cy - kind_pill_h(S) / 2
    P.side_w = 0; P.mid_w = iw; P.room2 = iw; P.mid_need = 0; foot = c.get('foot'); P.foot_h = 0

    if pane:
        # the stat lines and the foot lines of the choice in focus, no picture (point 22 (d)). A (the lead, Dec 2,
        # 3:05 AM MT): with name= its first line is the open choice's name, in the name's role, over the stat lines,
        # laid as the name's line of a card (two lines where it must; `name` where a word is wider than the pane)
        P.role = role or 'name_l'; P.nm = None; P.side_w = iw; ry = 0
        if nm is not None and _add('A'):
            P.role = pick_role(iw); P.nm = nml(P.role); P.name_w = iw - kgap(); ry = name_col(iw, 0, 0)
        sh = lines_h(iw); lines_at(iw, 0, ry); fh = _foot_plan(S, iw, foot)[0]
        if fh: items.append(('foot', 0, ry + sh, iw, fh, None))
        if ry and not sh and not fh: ry -= g
        body = ry + sh + fh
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
        up = lift(P.role, pill_under(x0 + cw - kw_, kw_, cw)); wd = wdrop(0, P.art_w); th = max(P.art + wd, colh + up); shift(0, 0, max(up, (th - colh) / 2))
        if P.art: items.append(('well', 0, max(wd, (th - P.art) / 2), P.art_w, P.art, None))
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
        up = lift(P.role, pill_under(x1 + rwid - kw_, kw_, rwid)); wd = wdrop((lw - P.art_w) / 2, P.art_w); body = max(ly + wd, up + ry + fh)
        shift(i0, 0, max(wd, (body - ly) / 2), i1); shift(i1, 0, max(up, (body - fh - ry) / 2 if not fh else 0))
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
        up = lift(P.role, pill_under(x0 + nw - kw_, kw_, nw)); wd = wdrop(0, P.art_w); body = max(P.art + wd, nh + up, ry, sh)
        shift(i0, 0, max(up, (body - nh) / 2), i1); shift(i1, 0, (body - ry) / 2, i2); shift(i2, 0, (body - sh) / 2, i3)
        if P.art: items.append(('well', 0, max(wd, (body - P.art) / 2), P.art_w, P.art, None))
        if side: items.append(('vrule', iw - swd - hair, S.pad_s / 2, hair, body - S.pad_s, None))
    P.body = body; P.h = r05(max(S.row_min if not pane else 0, 2 * cy + body) + 0.249)
    return P


def choice_card_h(S, width, c=None, *, art=None, form=None, **kw):
    """The height a choice card needs in that width, and what it leaves over its top edge: .h, .over (the riding
    badges' half), .rides (False where the badges went back inside), .side_w, .name_role, .form, .top_h (the
    closed part's height inside the frame, with open=), .name_w (the width the name is laid in, beside its pill; 0:
    no name). c: a dict of what choice_card() takes, or give the same as arguments. art: the well's height (S.card_well if not given)."""
    P = _choice_plan(S, width, dict(c or {}, **kw), art, form)
    return SimpleNamespace(h=P.h, over=P.over, rides=P.rides, side_w=P.side_w, mid_w=P.mid_w, name_role=P.role, form=P.form,
                           beside=getattr(P, 'beside', False), top_h=P.top_h, badge_scale=P.badge_scale,
                           name_w=(getattr(P, 'name_w', 0) or P.mid_w) if P.nm else 0)        # F: the width the name is laid in (beside its pill)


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
    kw_ = kind_pill_w(S, c['kind']) if c.get('kind') is not None else 0
    rw = c.get('rank_words'); rw = None if rw is None else (rw if isinstance(rw, L) else L(rw, 'small', tone='bold', pitch=shapes.LIST_PITCH))
    pw_ = pips_w(S, c['rank'][1], large=True) if c.get('rank') else 0; rww = rw.width(S) if rw else 0
    nw_ = 0 if n is None else n.width(S)
    if n is not None and least:
        nw_ = max(measure.widest(x.text, _ms(st or _rs(n.role)), S.drawn(n.role), 1) for st in n._sts() for x in n._far(S, st)) + 2
    need_ = max(nw_ + (kw_ + S.pad_s / 2 if kw_ else 0), rww + (S.pad_s if rww and pw_ else 0) + pw_)
    return r05(2 * cx + x0 + need_ + 0.499)


def choice_pane_h(S, width, c=None, **kw):
    """The height choice_pane() needs in that width. c: a dict with stats, desc, foot (other keys are not read).
    name=, name_role=: as choice_pane() takes them, given as arguments (a `name` in c is not read)."""
    nm = kw.pop('name', None); nr = kw.pop('name_role', None); c = dict(c or {}, **kw)
    return _choice_plan(S, width, dict(stats=c.get('stats'), desc=c.get('desc'), foot=c.get('foot'), frame=c.get('frame', 'default'),
                                       name=nm, name_role=nr), None, 'pane').h


def choice_pane(S, box, *, stats=(), desc=None, foot=None, frame='default', label=None, name=None, name_role=None):
    """The pane of a hand shown one open on the sideways phone (fourth corrections list, point 22 (d)): the stat
    lines and the foot lines of the choice in focus, no picture, on the card's ground with the chosen rim (the row
    in focus wears state='selected'; the two read as one). Not a control. The words stand at its top; the box may
    be higher than choice_pane_h() (as high as the hand).
    name (the lead, Dec 2, 3:05 AM MT, for P2C-194): the open choice's name, a string or a w.L, as its card takes
    it: the pane's first line, in the name's role (`name_l`; `name` where a word of it is wider than the pane;
    name_role= fixes it), on two lines where one does not hold it, over the stat lines. Give choice_pane_h() the
    same name. Left out: the pane names no choice, as before."""
    return choice_card(S, box, name=name if _add('A') else None, name_role=name_role, stats=stats, desc=desc, foot=foot, frame=frame, form='pane',
                       state='selected', tapped=False, label=label or 'pane')


def choice_card(S, box, *, name=None, art=None, kind=None, rank=None, rank_words=None, stats=(), desc=None, foot=None, badges=(),
                form=None, side_w=None, name_role=None, art_size=None, frame='default', among=None, state=None, focus=False,
                tapped=True, label=None, corner_w=None, open=None, badge_air=None, head_h=None, foot_h=None, badge_scale=None):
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
    badge_scale (P2C-153 (a)): the Text size the card's tags are measured and drawn at: 1.0, 1.25 or 1.5, not over
    this layout's (left out: this layout's, and tags that do not ride stand inside as before). A hand asks
    choice_card_h(S, width, c, badge_scale=x).rides for every card at shapes.tag_scales(S), largest first, and
    gives every card the first size at which all ride, so the cards of a hand wear tags of one size. With
    badge_scale given a row that does not ride is not laid inside and not drawn: .rides is False, the card's note
    says so, and the screen names the miss.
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
             head_h=head_h, foot_h=foot_h, badge_scale=badge_scale)
    P = _choice_plan(S, box.w, c, art_size, form); pid, on = _frame_part(frame); tall = P.tall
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
            wy = max(P.well_y, (P.top_h - P.art) / 2)                 # centred in the head's height, and never under a riding tag
            wg = well(S, Box(body.x, y + wy, P.art_w, P.art), art, name=title); kids += wg; wb = wg.b
            kids += _stack(S, Box(body.x + P.art_w + S.pad_s, y, P.mid_w, P.top_h), rows); y += P.top_h
        else:
            if P.art:
                y += P.well_y; wg = well(S, Box(body.x, y, body.w, P.art), art, name=title); kids += wg; wb = wg.b; y += P.art + S.pad_s / 2
            kids += _stack(S, Box(body.x, y, body.w, P.mid_h), rows, valign='top'); y = body.y + P.top_h
        if P.stats or P.desc:
            kids.append(rule(S, Box(body.x, y + S.pad_s / 2, body.w, 1), name=f'{title} rule')); y += S.pad_s + 1
            sb = Box(body.x, y, body.w, P.side_h); kids += _stack(S, sb, side_rows(sb, 'center'), valign='top')
    bh_ = badge_h(P.B); corner = Box(inner.x, box.y - bh_ / 2, inner.w, bh_)         # no riding badges: the whole edge is free
    if P.rides:
        rg = riding(P.B, Box(inner.x, box.y, P.edge_w, 0), P.badges, name=f'{title} badges'); kids += rg; corner = rg.free
        corner = Box(corner.x, corner.y, max(0, inner.x1 - corner.x), corner.h)
    if P.corner_w: corner = Box(inner.x1 - P.corner_w, box.y - P.corner_h / 2, P.corner_w, P.corner_h)
    e = _lit(el(box, f'card {title}', role='row' if tapped else None, part=pid, state=_states(state), focus=focus, children=kids,
                slice_pt=choice_slice(S, pid)))
    e.inner = inner; e.card_room = (P.cx, frame); e.over = P.over; e.rides = P.rides; e.corner = corner; e.well = wb; e.form = P.form; e.top = top
    # No stand-in since the kit switch (P2C-147 (p)): every Card Frame is the redrawn piece, a painted band with cut
    # corners (seen by me on card.frame.default's file, Dec 1); it is drawn with a band of S.card_band (point 20 (a)).
    e.badge_scale = P.badge_scale
    if P.badges and not P.rides and P.badge_scale is not None:
        e['note'] = (f'NOT DRAWN: this card\'s tags, whose row does not ride the rim at Text size {P.badge_scale * 100:g}% '
                     '(P2C-153 (a): the tags never stand inside; ask w.choice_card_h(badge_scale=).rides and take the largest size at which every card of the hand rides)')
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


def _notice_side(S, h, skin='lesson', role='body', tight=None):
    """From each end of the notice plate to its words: the plate's end with its stud, and its air. E (the lead,
    Dec 2, 3:05 AM MT): the air is the words' capital height at the least (the face's, at the size drawn), so a
    stud beside a one line plate does not read as a second full stop; it was 1 pt on the kit's frame."""
    air = _face_y(measure._style(_ms(_notice_style(role)))['font'])[2] * S.drawn(role) if (_add('E') and not tight) else 0
    if _skin(skin) == 'notice':
        d, c = NOTICE_STUD; return max(S.pad, r05(S.pt(c + d / 2) + max(S.pad_s / 2, air) + 0.249))
    if kit_piece('plate.lesson'):                 # the kit's frame: its rim, the stud and the air (P2C-93 (a): 1 pt, which held inside S.pad on every shape)
        return max(S.pad, r05(band_pt(kit_piece('plate.lesson')[0]) / 3 + S.pt(LESSON_STUD[0]) + max(1, air) + 0.249))
    c0, c1 = plate_ends(NOTICE_PART, h)
    return max(S.pad, r05(max(c0, c1) + max(S.pad_s / 2, air) + 0.249))


# P2C-93 (a): the lesson plate from two lines up, drawn by code until `plate.lesson` lands. STATED by the kit redraw
# order (kit-redraw/LEAD-ADDITIONS.md lines 24 and 27): corner cut about 9 pt, rim 2.5 to 3.5 pt, a domed stud about
# 6 pt across with its centre about 9 pt in (its far side 12 pt in: inside the words' side at every height).
LESSON_CUT = 9
LESSON_RIM = 3
LESSON_STUD = (6, 9)                    # across, centre from the plate's end
LESSON_INK = {'face': 'rgba(12,9,6,.90)', 'rim': '#b58a2e', 'stud': '#d9b45a'}      # PROPOSAL: the flat notice's face and rim; the stud a lighter gold


def _notice_one(S, role):
    """The height of a notice plate that holds one line of its role and nothing higher."""
    return r05(S.line_h(role) + 2 * S.pt(NOTICE_AIR) + 0.249)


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


def _notice_plan(S, ws, width, lines, lead, lead_w, role='body', skin='lesson', lead_h=None, trail=(0, 0), follow=False, tight=None):
    """(items, side by side?, the lines of each, height, the inset at each end, the lead's width). The plate is
    laid for each sentence's widest fill (G2R-1), as the lint reads it with --longest; it stops only where the
    words drawn do not hold. tight: True, the stud's air of E given up; False, kept; None (a caller's): kept where
    it costs the plate nothing, that is the same lines, the same height or less, the same lead and the same side by
    side as without it; else given up, so the plate is as before stamp 24 and stops only where it stopped
    (PROPOSAL of the library builder; w.notice() then says `STUD AIR`)."""
    if tight is None and _add('E'):
        a_ = (S, ws, width, lines, lead, lead_w, role, skin, lead_h, trail, follow)
        try: air_ = _notice_plan(*a_, False)
        except LayoutError: air_ = None
        if air_ is None: return _notice_plan(*a_, True)
        try: t_ = _notice_plan(*a_, True)
        except LayoutError: return air_
        same = air_[1] == t_[1] and list(air_[2]) == list(t_[2]) and air_[3] <= t_[3] + TOL and abs(air_[5] - t_[5]) < TOL
        return air_ if same else t_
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
        side = _notice_side(S, h, skin, role, tight); room = width - 2 * side - ((lw + S.pad_s) if lw else 0) - ((tw_ + S.pad_s) if tw_ else 0)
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
        return ws, False, ns, h, _notice_side(S, h, skin, role, tight), lw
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


def notice_h(S, w, width, lines=2, *, lead=None, lead_w=None, lead_h=None, trail=None, trail_w=None, trail_h=None, role='body', skin='lesson', follow=False, tight=None):
    """The height of the notice plate at that width: its words in `body` Bold on up to `lines` lines (one more at
    a larger Text size, P2C-31) and 6 pt over and under them (P2-5). Give it what the plate is given
    (tight= too: see w.notice; stamp 24b)."""
    return _notice_plan(S, w, width, lines, lead, lead_w, role, skin, lead_h, _trail(S, role, trail, trail_w, trail_h), bool(follow), tight or None)[3]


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
              + (2 * S.pad + 1) * (len(ws) - 1) + 2 * _notice_side(S, h, skin, role) + ((lw + S.pad_s) if lw else 0) + ((tw_ + S.pad_s) if tw_ else 0))
    need_w = math.ceil(need_w * 2 - TOL) / 2
    if most is None: most = S.notice_w or None
    return need_w if most is None else min(need_w, most)


def notice(S, box, w, *, lines=2, valign='top', gold=(), lead=None, lead_w=None, lead_h=None, trail=None, trail_w=None, trail_h=None,
           role='body', skin='lesson', follow=False, name=None, tight=None):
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
    bottom. Ask notice_w() for a plate as wide as its words (never wider than S.notice_w).
    tight (stamp 24b; the lead's order of Dec 2, 5:17 AM MT, asked by the lessons writer): the stud's air of
    stamp 24 E (a capital's height between the stud and the words). Left out or False: the library keeps the air
    where it costs the plate no line, no height, no lead's size and no side by side, else gives it up. True: the
    air is given up, the plate planned as before stamp 24, for a screen whose own break or picture would pay for
    the air; the note says `STUD AIR`. Give the same to notice_h."""
    tight = tight or None
    tw_, th_ = _trail(S, role, trail, trail_w, trail_h)
    ws, side_by, ns, h, side, lw = _notice_plan(S, w, box.w, lines, lead, lead_w, role, skin, lead_h, (tw_, th_), bool(follow), tight)
    if follow and (len(ws) != 1 or lead is not None or tw_): raise LayoutError('notice follow=: one sentence, no lead, no trail (the got-away plate)')
    if _add('E') and not tight and follow and follow is not True:
        # the words' own box is laid for the widest fill on a plate `follow` wide: where that plan gives the stud's air up, this plate does too
        fw0 = min(follow, notice_w(S, ws[0], most=follow, role=role, skin=skin)); fp0 = _notice_plan(S, ws[0], fw0, lines, None, None, role, skin)
        if fp0[4] < _notice_side(S, fp0[3], skin, role) - TOL and side >= _notice_side(S, h, skin, role) - TOL:
            ws, side_by, ns, h, side, lw = _notice_plan(S, w, box.w, lines, lead, lead_w, role, skin, lead_h, (tw_, th_), True, True)
    if h > box.h + TOL: raise LayoutError(f'the notice needs {h:g} pt and its room is {box.h:g} pt high: cut the room with w.notice_h()')
    room_h = h; n_far = None
    if skin == 'notice' and not follow and len(ws) == 1:
        # the lead, Dec 1, 9:12 PM MT (1): a notice that passes stands on a plate as high as the lines it DRAWS. w.notice_h() stays the
        # room's measure (what a layout keeps free, for the key's widest fill); it is not the plate's height
        d_ = _notice_plan(S, w, box.w, lines, lead, lead_w, role, skin, lead_h, (tw_, th_), True, tight)
        if d_[3] < h - TOL: n_far = ns[0]; ws, side_by, ns, h, side, lw = d_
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
    def put(bb, x, n, align, i, va=None):
        # P2-57: a sentence on two lines or more breaks at a sentence end (the tool's "break", live Dec 1, 3:36 AM MT)
        brk = {'break': 'sentence'} if (len(ws) == 1 and n >= 2) else {}
        return text(S, bb, x, role, style=st, lines=max(n, 1), align=align, hl=[t for t in (hl or []) if t in x.text] or None,
                    name=f'{nm} words' + (f' {i + 1}' if len(ws) > 1 else ''), **brk, **({'valign': va} if va else {}))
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
        fw_ = min(follow, notice_w(S, ws[0], most=follow, role=role, skin=skin)); fp = _notice_plan(S, ws[0], fw_, lines, None, None, role, skin, tight=tight)
        bw = max(inner.w, fw_ - 2 * fp[4]); n_far = max(fp[2][0], ns[0]); bh = max(inner.h, S.line_h(role, n_far))
        if ns[0] > 1: bw = inner.w                 # the words drawn already wrap: their lines end where the plan counted them
        kids.append(put(Box(r05(b.cx - bw / 2), r05(b.cy - bh / 2), bw, bh), ws[0], n_far, 'center', 0))
    elif n_far:
        # the plate follows the lines drawn; the words' own box is as high as the key's widest fill needs, from where the lines
        # drawn start (so they stand at the plate's middle) toward the room the layout keeps free: the lint's --longest still holds
        own_ = S.line_h(role, ns[0]); bh_ = S.line_h(role, n_far)
        if valign == 'top': bb_ = Box(inner.x, b.cy - own_ / 2, inner.w, bh_); va_ = 'top'
        elif valign == 'bottom': bb_ = Box(inner.x, b.cy + own_ / 2 - bh_, inner.w, bh_); va_ = 'bottom'
        else: bb_ = Box(inner.x, b.cy - bh_ / 2, inner.w, bh_); va_ = None
        kids.append(put(bb_, ws[0], n_far, 'center' if not lw else 'left', 0, va_))
    else:
        kids.append(put(inner, ws[0], ns[0], 'center' if not lw else 'left', 0))
    if tb is not None: r_ = trail(tb) if callable(trail) else part(tb, trail, name=f'{nm} trail'); kids += r_ if isinstance(r_, list) else [r_]
    kn = kit_piece('plate.' + skin)
    if kn:
        # the kit switch: the painted frame at every height, bare, and its stud laid at each end (the frames carry none: SEEN on the two pieces, Dec 1)
        d, c = (S.pt(NOTICE_STUD[0]), S.pt(NOTICE_STUD[1])) if skin == 'notice' else (S.pt(LESSON_STUD[0]), min(S.pt(LESSON_STUD[1]), side - 1 - S.pt(LESSON_STUD[0]) / 2))
        studs = [part(Box(r05(x - d / 2), r05(b.cy - d / 2), d, d), kn[1], name=f'{nm} stud {i + 1}') for i, x in enumerate((b.x + c, b.x1 - c))]
        e = el(b, nm, part=kn[0], role='read', children=studs + kids)
    elif skin == 'notice':
        d, c = S.pt(NOTICE_STUD[0]), S.pt(NOTICE_STUD[1])
        studs = [el(Box(x - d / 2, b.cy - d / 2, d, d), f'{nm} stud {i + 1}', fill=NOTICE_FLAT['stud'], radius=d / 2)
                 for i, x in enumerate((b.x + c, b.x1 - c))]
        e = el(b, nm, role='read', fill=NOTICE_FLAT['face'], stroke=NOTICE_FLAT['rim'], stroke_w=1, cut=S.pt(NOTICE_CUT), children=studs + kids,
               note='STAND-IN: `plate.notice` drawn by code: a flat dark face, a thin gold rim, a flat stud at each end (P2C-4; the kit redraw order, P2-59)')
    elif b.h > _notice_one(S, role) + TOL:
        # P2C-93 (a): a lesson plate higher than its one-line height is drawn by code. The corner cut and the stud are
        # fixed sizes (the order's: LESSON_CUT, LESSON_STUD), so the cut never grows with the plate and no width moves.
        d = S.pt(LESSON_STUD[0]); c = min(S.pt(LESSON_STUD[1]), side - 1 - d / 2)     # the stud keeps 1 pt clear of the words' side on a low plate
        studs = [el(Box(x - d / 2, b.cy - d / 2, d, d), f'{nm} stud {i + 1}', fill=LESSON_INK['stud'], radius=d / 2)
                 for i, x in enumerate((b.x + c, b.x1 - c))]
        e = el(b, nm, role='read', fill=LESSON_INK['face'], stroke=LESSON_INK['rim'], stroke_w=S.pt(LESSON_RIM), cut=S.pt(LESSON_CUT),
               children=studs + kids,
               note='STAND-IN: `plate.lesson` on two lines or more, drawn by code: a dark face, a gold rim, fixed cut corners, a flat end, '
                    'a stud at each end (P2C-93 (a); the kit redraw order, LEAD-ADDITIONS 24 and 27). One line: plate.pointed')
    else:
        e = el(b, nm, part=NOTICE_PART, role='read', children=kids,
               note='STAND-IN: plate.pointed stands in for `plate.lesson` (P2C-4; the kit redraw order, P2-59)')
    e.lead = lb; e.trail = tb; e.side = side; e.cut = cut; e.skin = skin; e.room_h = room_h
    if _add('E') and side < _notice_side(S, h, skin, role) - TOL:
        e['note'] = ((e.get('note') + ' | ') if e.get('note') else '') + (
            'STUD AIR: the screen gave the air between the stud and the words up on this plate (tight=True); the stud stands as near as before stamp 24 (the cure is a wider plate)'
            if tight else 'STUD AIR: with the stud a capital\'s height from the words this plate would take a line more '
                     '(or lose its lead\'s size); the stud stands as near as before stamp 24 (the cure is a wider plate)')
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
        np_ = kit_piece('plate.note')
        e = el(b, nm, role='read', part=np_, children=kids) if np_ else el(b, nm, role='read', fill=NOTE_INK['face'], stroke=NOTE_INK['rim'], stroke_w=1, radius=S.pt(3), children=kids)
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
    sp_ = kit_piece('strip.parchment')
    if sp_: return el(box, nm, role='read', part=sp_, children=[ln.make(S, box.inset(S.pad, 0), on='parchment', align='center', name=f'{nm} words')])
    return el(box, nm, role='read', fill=PARCH['fill'], stroke=PARCH['line'], stroke_w=1, cut=S.pt(STRIP_CUT),
              children=[ln.make(S, box.inset(S.pad, 0), on='parchment', align='center', name=f'{nm} words')],
              note='STAND-IN: a strip of parchment drawn by code in the mean colour of floor.parchment, until the kit has the piece (P2-5, P2-59)')


# P2C-23 (g): one line that carries two sizes (`Level` in one role, its numeral in another).
LINE2_GAP = 0.25        # PROPOSAL: between two parts, a word space: 0.25 of the smaller part's size


def _base_y(S, ln, lh):
    """From a line's top to its baseline, read on the font: the capital's top and the capital's height."""
    st = _ms(ln._sts()[0] or _rs(ln.role))
    return _cap_top(S, ln.role, lh, ln.pitch) + measure.cap_height(st, S.drawn(ln.role))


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
