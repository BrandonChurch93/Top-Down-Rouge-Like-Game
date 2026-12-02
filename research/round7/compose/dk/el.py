"""dk.el: the small pieces every widget is made of. One element of a layout file (SCHEMA.md) is one El.

Words never come from a typed string:

    K('menu.store.buy')                      words by key (GAME-PLAN-text.md); K('run.pause.item_rank', rank=3) fills blanks
    N('armour_tourney_champion')             a name by id (GAME-PLAN-catalogue.md)
    F('07:42', 'run clock')                  free words: a clock, a count, a player's own text. Say what they are.

A plain string given where words are wanted is read as a key, so a typed word stops with "no key".
A size never comes from a bare number: text takes a type role (S.t.<role>), controls take the named sizes of S.
"""
import json
import os
import math
from .box import Box, r05
from . import strings, measure, shapes

TOL = 0.01


class LayoutError(ValueError):
    """The layout breaks a rule the library can see before the tool runs (a size, the design box, a typed word)."""


class El(dict):
    """One element. A dict (it is written to JSON as it is) that also remembers a few boxes for the writer:
    .b the box it was given, .inner the room inside it (panels, cards, lists), .cells (tab groups, grids)."""
    b = None; inner = None; cells = None; warn = None

    def kids(self): return self.get('children', [])


# ------------------------------------------------------------------ words
class Words:
    def __init__(self, kind, ref, vars=None, what=None):
        self.kind, self.ref, self.vars, self.what = kind, ref, vars or {}, what
        self.text = self._text()

    def _text(self):
        if self.kind == 'key': return strings.fill(self.ref, **self.vars)          # UnknownKey or Unfilled stops here
        if self.kind == 'name': return strings.names.name(self.ref)
        return self.ref

    def put(self, e):
        if self.kind == 'key':
            e['text_key'] = self.ref
            if self.vars: e['vars'] = self.vars
        elif self.kind == 'name': e['name_id'] = self.ref
        else: e['text'] = self.ref; e['free'] = True
        return e

    def label(self): return self.what or self.text
    def __repr__(self): return f'<{self.kind} {self.ref!r} = {self.text!r}>'


def K(key, **vars):
    """Words by key. A blank may be filled with a number, a string from a plan file, or N(id) for a name."""
    return Words('key', key, {k: (v.text if isinstance(v, Words) else v) for k, v in vars.items()})


def N(name_id):
    """A name from the catalogue by its id."""
    return Words('name', name_id)


def F(text, what):
    """Free words that have no key by nature: a clock, a count, an amount of gold, a key cap's letter, a player's own
    text. `what` says what they are ('run clock'); it is the element's name in the tool's report."""
    if not what or not str(what).strip(): raise LayoutError('F(text, what): say what the free words are, e.g. F("07:42", "run clock")')
    found = strings.find(str(text))
    if found: raise LayoutError(f'the words {text!r} are in the text file under {found[0]!r}: use K({found[0]!r}), not F()')
    nid = strings.names.find(str(text))
    if nid: raise LayoutError(f'{text!r} is a name in the catalogue: use N({nid[0]!r}), not F()')
    return Words('free', str(text), what=str(what))


def num(n):
    """A whole number as the game shows it: 4,825. (GAME-PLAN-text.md fixtures write thousands with a comma.)"""
    return f'{int(n):,}'


def caps(x):
    """A name in capitals, for a blank that asks for one ({item_caps}): K('menu.upgrades.buy_title', item_caps=caps(N(id)))."""
    return words(x).text.upper()


def amount(n, what='amount'):
    """A whole number as free words: a count or an amount of gold from a plan file or a fixture (never a typed word)."""
    return Words('free', num(n), what=what)


def words(x):
    if isinstance(x, Words): return x
    if isinstance(x, str): return K(x)
    raise LayoutError(f'words must be K(key), N(id), F(text, what) or a key as a string, not {x!r}')


# ------------------------------------------------------------------ text styles (SCHEMA.md section 6)
STYLES = ('title title_red heading item_name button_on_gold button_on_iron button_on_danger tab_selected tab_unselected '
          'number number_gold number_ink label small small_dim small_bold small_gold small_good small_danger small_cyan '
          'ink_name ink_text ink_tag ink_danger ink_good').split()
try:        # the tool's own list is the source: a style the tool gains is a style here
    STYLES = sorted(set(STYLES) | set(json.load(open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'styles.json')))['styles']))
except (OSError, ValueError, KeyError): pass
_DISPLAY_ROLES = ('display', 'display2', 'title', 'head', 'section', 'section_pill', 'wallet', 'name', 'name_l', 'call', 'label', 'number', 'number_l', 'count')      # Vollkorn (LR232)
_TEXT_ROLES = ('body', 'lock', 'small', 'fine')                                        # Noto Sans (LR232)
_TONES_DARK = {None: 'small', 'dim': 'small_dim', 'bold': 'small_bold', 'gold': 'small_gold', 'good': 'small_good',
               'danger': 'small_danger', 'cyan': 'small_cyan'}
# RULINGS-G2, fourth corrections list 24 (a): on parchment every word is the near-black ink, Bold; no second, brown
# ink on a card. `ink_text` is that ink at weight 700 with no letter spacing; `ink_tag` (the brown, spaced) is left
# to the word on a gold-faced badge. The tones tag, dim and bold are kept as names and give the one ink.
_TONES_INK = {None: 'ink_text', 'tag': 'ink_text', 'dim': 'ink_text', 'bold': 'ink_text', 'danger': 'ink_danger', 'good': 'ink_good'}


def style_for(role, on='dark', tone=None):
    """The named style for a type role. on: 'dark' (iron, the field) or 'parchment'. tone: None, or for Noto Sans
    roles dim, bold, gold, good, danger, cyan (parchment: tag, danger, good); for a title 'danger'; for a number or a
    head 'gold'; for a name 'plain' (cream, not gold)."""
    if on not in ('dark', 'parchment'): raise LayoutError(f'on must be "dark" or "parchment", not {on!r}')
    ink = on == 'parchment'
    bad = LayoutError(f'no style for role {role!r} on {on} with tone {tone!r}')
    if role in _TEXT_ROLES:
        t = _TONES_INK if ink else _TONES_DARK
        if tone not in t: raise bad
        return t[tone]
    if role in ('display', 'display2', 'title'):
        if ink: return 'ink_name'
        if tone not in (None, 'danger'): raise bad
        return 'title_red' if tone == 'danger' else 'title'
    if role == 'head':
        if ink: return 'ink_name'
        if tone not in (None, 'gold'): raise bad
        return 'item_name' if tone == 'gold' else 'heading'
    if role in ('name', 'name_l', 'hud_name', 'call', 'boss_name'):
        if ink: return 'ink_name'
        if tone not in (None, 'plain'): raise bad
        return 'heading' if tone == 'plain' else 'item_name'
    if role == 'label':
        if ink: return 'ink_name'
        if tone not in (None,): raise bad
        return 'label'
    if role in ('section', 'section_pill'):
        if ink: return 'ink_name'
        if tone not in (None, 'plain'): raise bad
        return 'heading' if (tone == 'plain' or role == 'section_pill') else 'item_name'
    if role == 'boss_tag':
        if ink or tone not in (None, 'gold'): raise bad
        return 'item_name' if tone == 'gold' else 'heading'
    if role == 'wallet':
        return 'number_ink' if ink else 'number_gold'
    if role == 'heading':
        if ink: return 'ink_name'
        if tone not in (None, 'gold'): raise bad
        return 'item_name' if tone == 'gold' else 'heading'
    if role == 'hud_tag':
        if ink or tone is not None: raise bad
        return 'small_bold'
    if role == 'hud_clock' and tone == 'outline':
        # G2R-13 Part 2, P2-15 (`hud 3`): the bare clock in the outlined numeral style. The tool's style `hud_clock_outline`;
        # `number` until styles.json holds it
        if ink: raise bad
        return 'hud_clock_outline' if 'hud_clock_outline' in STYLES else 'number'
    if role in ('number', 'number_l', 'count', 'mark', 'hud', 'hud_clock', 'value'):
        if ink: return 'number_ink'
        if tone not in (None, 'gold'): raise bad
        return 'number_gold' if tone == 'gold' else 'number'
    raise LayoutError(f'role {role!r} is set by its widget (button, tab, chip); text roles are '
                      f'{list(_DISPLAY_ROLES + _TEXT_ROLES)}')


def _measure_style(style):
    """measure.py reads styles.json; a style the tool has not added yet is measured as its nearest kin."""
    if style in measure.styles(): return style
    return 'small' if style.startswith(('small', 'ink_t', 'ink_d', 'ink_g')) else 'item_name'


def width_of(S, w, role, style=None):
    """Width in pt of words on one line, at this shape's text scale."""
    w = words(w); style = style or _role_style(role)
    return measure.width(w.text, _measure_style(style), S.drawn(role))


def lines_of(S, w, role, width, style=None):
    """How many lines the words take in that width at this shape's text scale."""
    w = words(w); style = style or _role_style(role)
    return measure.lines(w.text, _measure_style(style), S.drawn(role), width)


def _role_style(role):
    return {'button': 'button_on_gold', 'button2': 'button_on_iron', 'button_s': 'button_on_iron', 'tab': 'tab_selected',
            'chip': 'tab_selected', 'badge': 'small_bold', 'hud_tag': 'small_bold'}.get(role) or style_for(role)


# ------------------------------------------------------------------ elements
def _box(b):
    if b is None: return None
    if not isinstance(b, Box): raise LayoutError(f'a box must be a dk.box.Box, not {b!r}')
    return b


def el(box=None, name=None, **kw):
    """One element. None values are left out. Children are given with boxes in the same space as `box`; nest() moves
    them into the parent."""
    e = El(); e.b = _box(box)
    if name is not None: e['name'] = str(name)
    if box is not None: e['box'] = box.list()
    kids = kw.pop('children', None)
    for k, v in kw.items():
        if v is None or v is False and k in ('bleed', 'focus', 'free', 'clip', 'dim'): continue
        e[k] = v
    if kids: nest(e, kids)
    return e


def _flat(items):
    for it in items:
        if it is None: continue
        if isinstance(it, (list, tuple)): yield from _flat(it)
        else: yield it


def nest(parent, kids, origin=None):
    """Put elements inside a parent. Their boxes were laid in the parent's own space; they are rewritten from the
    parent's upper left corner, as the schema asks."""
    o = origin or parent.b
    if isinstance(kids, dict) or hasattr(kids, 'element'): kids = [kids]
    out = parent.setdefault('children', [])
    for k in _flat(kids):
        if hasattr(k, 'element'): k = k.element()
        if 'box' in k: k['box'] = [r05(k['box'][0] - o.x), r05(k['box'][1] - o.y), k['box'][2], k['box'][3]]
        if 'points' in k: p = k['points']; k['points'] = [r05(p[0] - o.x), r05(p[1] - o.y), r05(p[2] - o.x), r05(p[3] - o.y)]
        out.append(k)
    return parent


def text(S, box, w, role='body', *, on='dark', tone=None, style=None, align='center', valign='center', lines=1,
         name=None, pad=None, kind=None, scales=None, **kw):
    """Words in a box. role: a type role of S.t, or a tuple of roles (the first that fits the box is used, so a long
    title steps down: role=('title', 'head')). The size is S.t.<role>; there is no way to give a bare size.
    kind='read' marks a readout (a count, a clock) that must lie inside the design box.
    own_words=True with note='<the ruling>: why' (P2C-71): this box is sized to its own words by that ruling; the
    lint checks it with the words it holds and leaves the longest values out. It stops without the note.
    scales=False: words that are a name and no sentence, set in a role that grows (LR327 (1): a boss's name in
    `call`): they keep the role's size at every Text size. True is not taken: the role decides what grows."""
    if scales not in (None, False): raise LayoutError('text(scales=): only False (a name that is no sentence, LR327 (1)); the role decides what grows')
    if 'own_words' in kw:
        # P2C-71: a box a ruling sizes to its own words (a land's plaque as wide as its land's name): the lint leaves
        # the longest values out of it. Only True, and only with note= naming the ruling (as 'P2C-50 (b): ...').
        if kw['own_words'] is not True: raise LayoutError(f'own_words= is True or is not given (P2C-71), not {kw["own_words"]!r}')
        if not str(kw.get('note') or '').strip(): raise LayoutError('own_words=True needs note= naming the ruling that sizes this box to its own words (P2C-71), as note=\'P2C-50 (b): ...\'')
        if OWN_WORDS not in KEYS: del kw['own_words']          # until the compose tool takes the key the note alone is written
    fixed = scales is False
    w = words(w); roles = role if isinstance(role, (tuple, list)) else (role,)
    p = pad if pad is not None else 0
    room = box.w - (sum(p) if isinstance(p, (list, tuple)) else 2 * p)
    if kw.get('icon') and kw.get('icon_side', 'left') != 'top':
        room -= icon_w(kw['icon'], kw.get('icon_h') or box.h / 2) + (kw.get('gap') if kw.get('gap') is not None else 8)
    pick = None
    for r in roles:
        st = style or (_role_style(r) if r in ('button', 'button2', 'button_s', 'tab', 'chip', 'badge') else style_for(r, on, tone))
        if st not in STYLES: raise LayoutError(f'no style {st!r}; the styles are {STYLES}')
        ok = fits(S, w, r, st, room, box.h, lines, kw.get('line_height') or 1.2, fixed)
        if pick is None or ok: pick = (r, st, ok)
        if ok: break
    r, st, ok = pick
    if S.type_size(r) < S.display_face_min and r in _DISPLAY_ROLES: raise LayoutError(f'{r} is under {S.display_face_min} pt: Noto Sans only (LR232)')
    e = el(box, name or w.label(), style=st, **(dict(S.type(r), scales=False) if fixed else S.type(r)), role=kind, pad=pad,
           align=None if align == 'center' else align, valign=None if valign == 'center' else valign,
           lines=None if lines == 1 else lines, **kw)
    w.put(e)
    if not ok:
        e.warn = (f'"{w.text}" at {r} {S.drawn(r):g} pt needs {measure.width(w.text, _measure_style(st), S.drawn(r)):.0f} pt on one line; '
                  f'its box gives {room:g} by {box.h:g} pt and {lines} line(s)')
    return e


def fits(S, w, role, style, room_w, room_h, lines=1, line_height=1.2, fixed=False):
    """True when the words fit: in `lines` lines, or one line more at a larger text scale if the box has the height
    (GAME-PLAN-text.md section 1, as SCHEMA.md section 7 reads it)."""
    w = words(w); size = S.type_size(role) if fixed else S.drawn(role); st = _measure_style(style)
    if measure.widest(w.text, st, size, room_w) > room_w + 1 / 64: return False
    n = measure.lines(w.text, st, size, room_w)
    if n > lines + (1 if S.text_scale > 1 and lines == 1 and S.scales(role) and not fixed else 0): return False
    return n * size * line_height <= room_h + 0.5


def part(box, part_id, *, name=None, state=None, **kw):
    """A kit part (ids of kit/kit_parts.json). state: one state or a list."""
    return el(box, name or part_id, part=part_id, state=state, **kw)


def picture(box, path, *, name=None, fit=None, **kw):
    """Painted art. path: as art/art_index.json gives it, or from the repo root (references/...). Never copy the file."""
    return el(box, name or os.path.basename(path), picture=path, fit=fit, **kw)


def rect(box, fill=None, *, name=None, radius=None, stroke=None, stroke_w=None, **kw):
    return el(box, name, fill=fill, radius=radius, stroke=stroke, stroke_w=stroke_w, **kw)


def ellipse(box, fill=None, *, name=None, stroke=None, stroke_w=None, **kw):
    return el(box, name, shape='ellipse', fill=fill, stroke=stroke, stroke_w=stroke_w, **kw)


def ring(box, stroke, stroke_w, *, name=None, fill=None, **kw):
    return el(box, name, shape='ring', stroke=stroke, stroke_w=stroke_w, fill=fill, **kw)


def line(x1, y1, x2, y2, stroke, stroke_w=1, *, name=None, **kw):
    e = el(None, name, shape='line', points=[r05(x1), r05(y1), r05(x2), r05(y2)], stroke=stroke, stroke_w=stroke_w, **kw)
    return e


def group(box, kids, name=None, **kw):
    """A box that only holds other elements."""
    return el(box, name, children=kids, **kw)


def icon_id(icon):
    """'gear' and 'icon.gear' are the same icon; a path (art/..., references/...) is a picture."""
    if icon is None: return None
    if '/' in icon or icon.startswith('icon.'): return icon
    return 'icon.' + icon


_ICON_SIZES = {}


def icon_w(icon, h):
    """The width an icon takes when it is h high (its own proportions, from parts/parts.json; square if not there)."""
    if not icon: return 0
    if not _ICON_SIZES:
        try:
            d = json.load(open(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'parts', 'parts.json')))
            for k, v in d.get('parts', d).items():
                if k.startswith('icon.') and isinstance(v, dict) and v.get('size'): _ICON_SIZES[k] = v['size'][0] / v['size'][1]
        except (OSError, ValueError): pass
        _ICON_SIZES.setdefault('', 1.0)
    return math.ceil(h * max(1.0, _ICON_SIZES.get(icon_id(icon), 1.0)) * 2) / 2


# ------------------------------------------------------------------ rule checks the library makes itself
def need(S, box, what, h=None, w=None, square=None):
    """Stop when a control's box is under its named size."""
    if square is not None: h = w = square
    if h is not None and box.h < h - TOL: raise LayoutError(f'{what}: {box.h:g} pt high, the named size is {h:g} on {S.name}')
    if w is not None and box.w < w - TOL: raise LayoutError(f'{what}: {box.w:g} pt wide, the named size is {w:g} or more on {S.name}')


def tap_h(S, drawn):
    """The height a small control's box must have: its touch space (48 pt) on touch shapes, its drawn size on the computer."""
    return max(S.touch, drawn)


KEYS = set('''box name role bleed opacity rotate flip effect source children fill shape radius stroke stroke_w points dash
cap inner_shadow dim picture crop fit anchor darken part state focus slice_pt floor amount icon icon_h icon_side icon_color text_key
vars text name_id free style size align valign lines line_height pad gap weight color tracking_em hl hl_color fixed_size scales
clip content_h scroll content_w scroll_x scrollbar on value at_start at_end note padlock touch_pad well seat kind cut break
as_label icon_filter own_words layer fade pin page_frame at_edge longest_key'''.split())   # well, seat: the tool's keys of its ticket 142 (a bar's shaped fill, G2R-8; a tool's seat, G2R-10); cut: a rect's corners cut at 45 degrees (fourth corrections list, 25 (d); the tool's release of Dec 1)
OWN_WORDS = 'own_words'     # P2C-71. In KEYS since compose.py's EL_KEYS has it (6:17 AM MT, Dec 1, 2026); the tool draws nothing for it, dk.measure's lint reads it
PINS = ('top_left', 'top', 'top_right', 'left', 'centre', 'right', 'bottom_left', 'bottom', 'bottom_right', 'span_top', 'span_bottom')   # P2C-141 (e), P2C-151 (c): "pin" on a top-level element of a layout over the field (SCHEMA.md 2.1; the tool's key since 1:51 PM MT, Dec 1, 2026). dk/hud.py writes the HUD's; a module writes its own
PAGE_FRAME_KEY = 'page_frame'   # P2C-161 (c), P2C-170 (b) (2): the page frame is ground at the window's edge. The key is the tool builder's (his mail of 3:10 PM MT, Dec 1, 2026): true on the frame's top element, and on each of its direct children where it stands (PAGE_FRAME_AT)
PAGE_FRAME_AT = ('top_left', 'top_right', 'bottom_left', 'bottom_right', 'top', 'bottom', 'left', 'right')   # a corner window, or a rail window by its side
_TOOL_KEYS = {}


def tool_takes(key):
    """True when the compose tool's EL_KEYS holds `key` (read from compose.py's own lines, once). A key the tool
    does not hold yet stops it (exit 2), so the library writes such a key from the release that takes it and not before."""
    if key not in _TOOL_KEYS:
        import re
        try: src = open(os.path.join(shapes.ROOT, 'compose.py'), encoding='utf-8').read()
        except OSError: src = ''
        m = re.search(r'^EL_KEYS\s*=\s*\{(.*?)\}', src, re.S | re.M)
        _TOOL_KEYS[key] = bool(m and re.search(r"""['"]%s['"]""" % re.escape(key), m.group(1)))
    return _TOOL_KEYS[key]


LAYERS = ('face', 'rim')    # P2C-67 (b): "layer" on an element of the two-layer tile part (tile.art), the tool's key since 6:17 AM MT
ROLES = set('primary secondary small tab row chip pause iconbox icon toggle slider stepper field seal read'.split())
CONTROL_ROLES = ROLES - {'read'}
_kit = None


def kit_ids():
    global _kit
    if _kit is None:
        import json
        _kit = {p['id'] for p in json.load(open(os.path.join(shapes.ROOT, 'kit', 'kit_parts.json')))['parts']}
        pj = os.path.join(shapes.ROOT, 'parts', 'parts.json')
        if os.path.exists(pj): _kit |= set(json.load(open(pj)))
    return _kit


def lint(e, path='', out=None):
    """Words the tool would stop on (exit 2), found before it runs: an unknown key of an element, role, part or style."""
    out = [] if out is None else out
    here = f'{path}/{e.get("name", "?")}'
    for k in e:
        if k not in KEYS: out.append(f'{here}: unknown element key "{k}"')
    if OWN_WORDS in e and OWN_WORDS in KEYS:
        if e[OWN_WORDS] is not True: out.append(f'{here}: "own_words" is true or is not written (P2C-71)')
        elif not str(e.get('note') or '').strip(): out.append(f'{here}: "own_words" needs a "note" that names the ruling (P2C-71)')
    if 'pin' in e:
        if e['pin'] not in PINS: out.append(f'{here}: "pin" is one of {list(PINS)} (SCHEMA.md 2.1), not {e["pin"]!r}')
        elif path: out.append(f'{here}: "pin" stands on a top-level element only (SCHEMA.md 2.1); what lies inside goes with it')
    if PAGE_FRAME_KEY in e:
        v = e[PAGE_FRAME_KEY]
        if not path and v is not True: out.append(f'{here}: "page_frame" on a top-level element is true (P2C-161 (c)), not {v!r}')
        elif path and v not in PAGE_FRAME_AT: out.append(f'{here}: "page_frame" on a piece of the frame is one of {list(PAGE_FRAME_AT)}, not {v!r}')
        elif not tool_takes(PAGE_FRAME_KEY): out.append(f'{here}: the compose tool does not take "page_frame" yet; w.page_frame() writes it by itself from the release that does')
    if 'layer' in e and e['layer'] not in LAYERS: out.append(f'{here}: "layer" is one of {list(LAYERS)} (P2C-67 (b)), not {e["layer"]!r}')
    if 'role' in e and e['role'] not in ROLES: out.append(f'{here}: unknown role "{e["role"]}"')
    if 'part' in e and e['part'] not in kit_ids(): out.append(f'{here}: part "{e["part"]}" is not in kit/kit_parts.json')
    if str(e.get('icon', '')).startswith('icon_'): out.append(f'{here}: icon "{e["icon"]}": icons are named icon.<name>')
    if 'style' in e and e['style'] not in STYLES: out.append(f'{here}: unknown style "{e["style"]}"')
    if ('text' in e and not e.get('free') and 'text_key' not in e and 'name_id' not in e):
        out.append(f'{here}: words typed with no key')
    for c in e.get('children', []): lint(c, here, out)
    return out
