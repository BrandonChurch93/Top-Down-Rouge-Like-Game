"""lower.py: a prompt composed lower, where it and the head dimmed under it are together higher than the design box.

The keeper's row O2659 (the lead's ruling s2ao of Dec 10, 2026, 1:57 PM MT: "the build composes those twelve
prompts lower as files of its own, each named not approved, carried in place of the planning's for those windows
alone; no file of the planning is changed").

THE FAULT, a layout's: the planning's modules lay a prompt in the middle of the design box (and clear of the lit
wallet). Where the seal on the prompt's top edge then lies on the word or the rule of the head of the page dimmed
under it, the game moves the whole prompt down by the lap (src/ui/binders/g2/prompt-clear.ts; row O1750 (a)), as
far as the design box leaves room under it. In some windows the lap is longer than that room: the prompt and the
head are together higher than the box, and no move clears the seal.

WHAT IS HELD HERE, by the files' own names and nothing typed of a screen:
  read(layout)    the lap of the prompt's seal on the dimmed head, the room the design box leaves under the
                  prompt, and the foot of the head parts the seal lies on; the measure of
                  tests/ui/binders/prompt-and-head-in-box.test.ts, line for line.
  short(mod)      the planning's moments, shapes and Text sizes whose file as the module lays it has a lap longer
                  than its room: found by laying each, never listed.
  under(S, foot)  the shape with its design box begun at that foot: a module handed it lays its prompt in the
                  room UNDER the head, by its own give-way order (wider, the picture lower, two columns: whatever
                  the module's own order is). No gap goes under the library's own and no word under its Text size:
                  nothing here lays a box.
  Bare(w)         the library's widgets with a head's rule given up (the library's own next step for a head short
                  of height), for a module whose own order stops before it.
  Under(chrome, foot)  the library's chrome with its prompt() laid in that room, for a module that asks the library
                  for its prompt in one call.
  Cover(chrome, box), seal_box(layout)  where no order holds the prompt in that room at all: the view under the
                  prompt is told the seal's box and leaves out whole what it would cut, by its own rule.
  moments(mod)    the build's moments for those windows, each `<the planning's id>_seal_clear_not_approved`, one shape
                  and one Text size each.
A screen's moments/<screen>.py says where its module takes the shape (its `build`).
"""
import copy

MARK = '_seal_clear_not_approved'
SEAL = 'seal'                                  # the kit's part on a prompt's top edge
HEAD = (' head word', ' head rule')            # how the files end the names of a panel's head
HEAD_STYLE = 'title'                           # the style the files give the word of a page's head
HAIR = 1e-6


def _placed(els, x=0.0, y=0.0, out=None):
    """Every element in sight with its box told from the file's corner (a child's box is told from its parent's)."""
    out = [] if out is None else out
    for e in els:
        if e.get('hidden') is True: continue
        b = e.get('box'); box = None if b is None else [b[0] + x, b[1] + y, b[2], b[3]]
        if box is not None: out.append((e, box))
        _placed(e.get('children', []), x if box is None else box[0], y if box is None else box[1], out)
    return out


def _dim(e): return e.get('dim') not in (None, False)
def _head(e): return any(str(e.get('name', '')).endswith(t) for t in HEAD) or e.get('style') == HEAD_STYLE
def _foot(b): return b[1] + b[3]
def _laps(a, b): return a[0] < b[0] + b[2] - HAIR and b[0] < a[0] + a[2] - HAIR and a[1] < _foot(b) - HAIR and b[1] < _foot(a) - HAIR
def _inside(a, b): return a[0] >= b[0] - HAIR and a[1] >= b[1] - HAIR and a[0] + a[2] <= b[0] + b[2] + HAIR and _foot(a) <= _foot(b) + HAIR


def read(layout, design):
    """(lap, room, foot) of a layout: the lap of the prompt's seal on the head dimmed under it, the room the design
    box (a Box) leaves under the prompt's lowest thing, and the foot of the head parts the seal lies on (None: it
    lies on none). None where the layout lays no prompt with a seal over a dim."""
    els = layout['elements']
    dims = [i for i, e in enumerate(els) if _dim(e)]
    if not dims: return None
    dim = dims[-1]
    seals = lambda e: [p for p in _placed([e]) if p[0].get('part') == SEAL]
    prompt = next((e for e in els[dim + 1:] if e.get('hidden') is not True and e.get('box') is not None and seals(e)), None)
    if prompt is None: return None
    head = [p for p in _placed(els[:dim]) if _head(p[0])]
    on = [h for s in seals(prompt) for h in head if _laps(s[1], h[1])]
    lap = max([0.0] + [_foot(h[1]) - s[1][1] for s in seals(prompt) for h in head if _laps(s[1], h[1])])
    own = [e for e in els[dim + 1:] if e.get('box') is not None and _inside(e['box'], prompt['box'])]
    room = max(0.0, design.y1 - max(_foot(p[1]) for p in _placed(own)))
    return lap, room, (max(_foot(h[1]) for h in on) if on else None)


def short(mod):
    """[(the planning's moment, the shape's name, the Text size, the foot of the head)] where the file the module
    lays has a lap longer than its room."""
    from dk import shapes
    out = []
    for m in mod.moments():
        for sc in shapes.TEXT_SCALES:
            if 'text_scale' in m and m['text_scale'] != sc: continue
            for sn in shapes.NAMES:
                if sn not in m.get('shapes', shapes.NAMES): continue
                S = shapes.get(sn, sc)
                got = read(mod.build(S, m), S.box)
                if got is not None and got[0] > got[1] + HAIR: out.append((m, sn, sc, got[2]))
    return out


def under(S, foot):
    """The shape with its design box begun at `foot`: the room under the head."""
    from dk.box import Box
    s = copy.copy(S); s.box = Box.ltrb(S.box.x, max(S.box.y, foot), S.box.x1, S.box.y1)
    return s


class Bare:
    """A module's view of the library's widgets with the head's rule given up: the library's own order for a head
    (w.head_h: `Give up the rule, then the seal, where the height is short`), for a module whose own order does
    not reach it. Every other part is the library's, as it stands."""
    def __init__(self, w): self._w = w
    def __getattr__(self, name): return getattr(self._w, name)
    def head_h(self, *a, **k): k['rule'] = False; return self._w.head_h(*a, **k)
    def panel(self, *a, **k):
        if k.get('head') is not None: k['rule'] = False
        return self._w.panel(*a, **k)


class Under:
    """A module's view of the library's chrome whose prompt() is laid in the room under the head (under(S, foot)):
    for a module that asks the library for its prompt in one call. Where the library's own ladder of widths holds
    nothing in that room, its head gives up its rule (Bare, for that one call) and .bare says so. The parent and
    every other call are the library's, with the shape as it stands."""
    def __init__(self, chrome, foot): self._c, self._foot, self.bare = chrome, foot, False
    def __getattr__(self, name): return getattr(self._c, name)

    def prompt(self, S, *a, **k):
        from dk.el import LayoutError
        try: return self._c.prompt(under(S, self._foot), *a, **k)
        except LayoutError: pass
        w = self._c.w; self._c.w = Bare(w); self.bare = True
        try: return self._c.prompt(under(S, self._foot), *a, **k)
        finally: self._c.w = w


class Cover:
    """A module's view of the library's chrome whose parent() is told a box that stands over it (state `cover`):
    a view that knows the word (the planning's Pause on the sideways phone: `what it would cut of the head row is
    left out whole`, the lead's word of Dec 1, 9:12 PM MT, point 2) leaves out what the box cuts, by its own rule."""
    def __init__(self, chrome, box): self._c, self._box = chrome, box
    def __getattr__(self, name): return getattr(self._c, name)

    def parent(self, S, *a, state=None, **k):
        if 'cover' in (state or {}):
            from dk.el import LayoutError
            raise LayoutError('the view under the prompt is told a cover already (a notice stands over it): report it to the lead')
        return self._c.parent(S, *a, state=dict(state or {}, cover=tuple(self._box)), **k)


def seal_box(layout):
    """The box of the seal on the top edge of a layout's prompt, told from the file's corner; None: no such prompt."""
    els = layout['elements']
    dims = [i for i, e in enumerate(els) if _dim(e)]
    for e in els[dims[-1] + 1:] if dims else []:
        if e.get('hidden') is True or e.get('box') is None: continue
        for part, box in _placed([e]):
            if part.get('part') == SEAL: return box
    return None


RULE_GONE = ('CURE, laid lower (row O2659): the room under the dimmed head does not hold the prompt by its own give-way order, so the '
             'head of the prompt gives up its rule, the library\'s own next step for a head short of height (w.head_h).')


HEAD_OUT = ('CURE (row O2659): the room under the dimmed head does not hold the prompt by its own give-way order, so the prompt stands '
            'where the module lays it and the view under it is told the box of the prompt\'s seal as a cover: it leaves out whole the word '
            'of its head that the seal would cut, and the word\'s rule with it, by its own rule for a notice over it.')


def moments(mod, why):
    """The build's moments: each window of short() as a moment of its own, `<id>_seal_clear_not_approved`, for its one
    shape and its one Text size, with the state of the planning's moment and the head's foot (`lower`)."""
    out = []
    for m, sn, sc, foot in short(mod):
        out.append(dict(m, id=m['id'] + MARK, of=m['id'], shapes=[sn], text_scale=sc, lower=foot,
                        note=f'NOT APPROVED. The planning\'s moment `{m["id"]}` on {sn} at Text size {sc:g}, its prompt\'s seal clear of the head dimmed under it '
                             f'(row O2659), the prompt laid in the room under that head: {why} Carried in place of the planning\'s file for this window alone.'))
    return out


def held(lay, S):
    """The layout, with the proof that it is cured: its lap no longer than its room. A layout that is not stops the run."""
    got = read(lay, S.box)
    if got is None or got[0] > got[1] + HAIR:
        from dk.el import LayoutError
        raise LayoutError(f'the prompt laid lower is still with its head higher than the design box (lap {got and got[0]:g}, room {got and got[1]:g}): report it to the lead')
    return lay
