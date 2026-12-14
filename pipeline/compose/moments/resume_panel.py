"""The build's own moment of the Resume Run panel, laid over the planning's module (screens/resume_panel.py is not
changed).

NOT APPROVED: Brandon has not seen it. Laid Dec 13, 2026 by screens_helper_2, row O3845 (found by the third screens
helper; the lead's g2s254a of Dec 13, 2026, 7:33 PM MT: "ONE new moment script under pipeline/compose that lays the
plannings module with ONE rule, the plate clear of the lines of the saved run, at the three Text sizes").

THE FAULT. The planning's moment `tile_name` (the sideways phone alone: there no name stands under a tile, and a tap
on a tile shows its name in the tooltip part) lays the plate by the library's tooltip, told to keep off the head's
word alone (the module's 5b). Over the first tile the plate would cover the head's word, so the library flips it
under the tile, and there it lies on the end of the saved land's name.

THE ONE RULE. The plate covers no line of the saved run, as it covers no letter of the head. more() asks the module
for its own moment again under the build's name; build() is the module's, with the library's tooltip lent to it
wrapped for the tile's name alone (PICK O3845-1 at its line).
"""
SUFFIX = '_plate_clear_not_approved'
OF = 'tile_name'                   # the planning's moment this one is laid in place of (src/ui/layouts/CARRY.json, inPlace)
PLATE = 'tile name, '              # the name the module gives the plate's group (screens/resume_panel.py, 5b)
LINE = 'saved run line '           # the name the module gives a line of the saved run, its number after (land_block())
HEAD = 'panel head word'           # the name the module reads the head's word by (5b)
WORDS = ' words'                   # the library's name of a tooltip's plate, after the group's (dk/widgets.py, tooltip())
POINTER = 'tooltip.pointer'        # the library's part of a tooltip's pointer (the same)
ACROSS = {'above': 'below', 'below': 'above'}
NOTE = ('The build\'s (row O3845, not approved): the plate covers no line of the saved run, as it covers no letter of the '
        'head. Where it would, over its tile or under it, it is slid sideways at that height to the nearer end of what '
        'it would cover, its pointer still at the middle of its tile, as the live panel lays it.')


def more(mod):
    return [dict(m, id=m['id'] + SUFFIX, note=m['note'] + ' ' + NOTE) for m in mod.moments() if m['id'] == OF]


class _Lent:
    """The library's widgets as the module names them, with one of them lent in another form for one build."""
    def __init__(self, real, **lent): self._real = real; self.__dict__.update(lent)
    def __getattr__(self, name): return getattr(self._real, name)


def _lines(mod, els):
    """The boxes on the page of the lines of the saved run among `els`, by the module's own reader of names."""
    out, n = [], 1
    while True:
        found = mod.boxes_named(els, f'{LINE}{n}')
        if not found: return out
        out += [mod.Box(*b) for b in found]; n += 1


def _met(tol, plate, bars):
    """The boxes of `bars` the plate lies on, by the library's own measure (dk/widgets.py, tooltip(), `hit`)."""
    return [b for b in bars if b.x < plate.x1 - tol and b.x1 > plate.x + tol and b.y < plate.y1 - tol and b.y1 > plate.y + tol]


def _points(tol, tip, anchor):
    """Whether the pointer of a tooltip laid over or under `anchor` stands at the anchor's middle (the library holds
    the pointer on its plate, so on a plate slid far it would leave the middle of the thing it points to)."""
    for c in tip.get('children', []):
        if c.get('part') == POINTER:
            b = c['box']; return abs(tip.b.x + b[0] + b[2] / 2 - anchor.cx) <= tol
    return False


def build(mod, S, m):
    w, land_block = mod.w, mod.land_block; tol = w.TOL; made = []

    def land_block_(*a, **k):
        out = land_block(*a, **k); made[:] = out
        return out

    def tooltip_(S_, anchor, words, *, side=None, within=None, avoid=(), name='tooltip'):
        if not name.startswith(PLATE): return w.tooltip(S_, anchor, words, side=side, within=within, avoid=avoid, name=name)
        # PICK O3845-1 (game-plan/SCREENS-menus.md l.545, "on the sideways phone no name is drawn under a tile: a tap
        # on a tile, or the focus on it, shows its name in the `tooltip` part", says no word of where the plate goes
        # when it would lie on the saved run's lines; the planning's 5b keeps it off the head's letters alone): the
        # plate keeps off the lines of the saved run as off the head's word, in the order the live panel takes
        # (src/ui/binders/resume_panel.ts `nameTile`, the third screens helper's row O3819 and his line of Dec 13,
        # 2026, 7:39:12 PM MT): over its tile as the library lays it; where it would cover one of them there, slid
        # sideways at that height, by the library's own `within`, to the nearer of the two ends of what it would
        # cover, a place that holds only where the plate keeps its size, covers none of them and its pointer still
        # stands at the tile's middle; then the same under the tile; never at the tile's side. Where no place
        # holds the build stops. To undo: take this file's line out of CARRY.json's inPlace (the planning's three
        # files are carried again) and remove this file and its three laid files.
        bars = [a.b if isinstance(a, w.El) else a for a in avoid] + _lines(mod, made)
        room = within or S_.box; first = side if side in ACROSS else 'above'; why = []
        for s_ in (first, ACROSS[first]):
            try: tip = w.tooltip(S_, anchor, words, side=s_, within=room, name=name)
            except mod.LayoutError as ex: why.append(f'{s_}: {ex}'); continue
            met = _met(tol, tip.plate, bars)
            if not met: return tip
            right, left = max(b.x1 for b in met), min(b.x for b in met); slid = []
            for at in (mod.Box(right, room.y, room.x1 - right, room.h), mod.Box(room.x, room.y, left - room.x, room.h)):
                if at.w < tip.plate.w: continue                      # no room for the plate as it is: the library would cut it narrower
                try: other = w.tooltip(S_, anchor, words, side=s_, within=at, name=name)
                except mod.LayoutError: continue
                if (other.plate.w, other.plate.h) != (tip.plate.w, tip.plate.h) or _met(tol, other.plate, bars) or not _points(tol, other, anchor): continue
                slid.append(other)
            if slid: return min(slid, key=lambda other: abs(other.plate.x - tip.plate.x))
            why.append(f'{s_}: the plate {tip.plate.list()} covers {met[0].list()} and holds at neither end of what it covers')
        raise mod.LayoutError(f'{name}: neither over nor under {anchor.list()} does the plate stand clear of the head\'s word and of the '
                              'lines of the saved run (' + '; '.join(why) + ')')

    mod.w, mod.land_block = _Lent(w, tooltip=tooltip_), land_block_
    try: lay = mod.build(S, m)
    finally: mod.w, mod.land_block = w, land_block
    # The rule read again on the page as it is laid (the lines could have been moved after they were made): a
    # plate that lies on a line of the saved run or on the head's word stops the build, and no file is laid.
    els = lay['elements']; plates = [e['name'] for e in els if str(e.get('name', '')).startswith(PLATE)]
    bars = [mod.Box(*b) for b in mod.boxes_named(els, HEAD)] + _lines(mod, els)
    if len(plates) != 1 or not _lines(mod, els): raise mod.LayoutError(f'{m["id"]}: one plate and the lines of the saved run are looked for; found {plates} and {len(_lines(mod, els))} lines')
    for plate in (mod.Box(*b) for b in mod.boxes_named(els, plates[0] + WORDS)):
        met = _met(tol, plate, bars)
        if met: raise mod.LayoutError(f'{m["id"]}: the plate {plate.list()} lies on {met[0].list()} on the laid page')
    if not mod.boxes_named(els, plates[0] + WORDS): raise mod.LayoutError(f'{m["id"]}: the plate {plates[0]!r} has no words on the laid page')
    return lay
