"""dk.tiles: the picture tile, the locked rule, a grid of tiles, and the one room for every name of a grid.

Built to RULINGS-G2 G2R-13 Part 1: point 29 (the picture tile) and point 30 (locked things); G2R-13a point 4 (the
one size of a name; LR316), which takes the place of correction 10; and the third corrections list, point 19 (the
name's place, the padlock, the dim, the least picture). Owner of the library: /root/layout_library_builder.
Written by its helper /root/tile_form_helper.

    from dk import tiles

    plan = tiles.tile_grid(S, lst.content.w, len(ids), cols=3, names=[N(i) for i in ids], name_at='under')     # once per grid
    for b, i in zip(plan.cells(Box(0, 0, lst.content.w, 0)), ids):
        lst.add(plan.tile(b, art.path(i), name=N(i), selected=(i == chosen), locked=None))

What a tile is (point 29): one thin rim, the picture to the rim less half of S.pad_s, no second frame inside.
States: selected (gold rim and glow), focus (the ring), locked.

Locked (point 30), and the writer says which of the two it is; the library never guesses:
    locked='known'      a thing the player may know: drawn in full colour, the padlock at its foot
    locked='unknown'    a thing the plan keeps unknown (a foe not yet met): its silhouette, with the padlock
The padlock stands at the centre of the picture's foot on every tile, 0.18 of the tile's short side high and never
under 12 pt (point 19 (b)). ground='dim' lays black 25% over a locked tile's ground, under the picture, never on
it; off unless the writer's painting shows it (point 19 (c)).
Neither is the tool's state `locked`: that state lays `grayscale(.8) brightness(.5)` over the piece (styles.json),
which is the darkening point 30 re-rules. A tile never carries it.

The kit (K). The rim is `well.art`: a fixed piece, 564 by 540, with no states. So:
- a tile has the well's own shape (tile_box(); a box more than 2% off a fixed piece's shape is a MISS, G2R-2).
  A tile of another shape (a wide land painting in a thin rim) cannot be laid on this piece;
- selected is the tool's glow by code (state `selected` on a part with no painted one) and a gold line drawn by
  code over the iron rim: the element carries `note` "STAND-IN: ...";
- locked is drawn by code (the padlock icon; the silhouette is the picture with `darken`): the tile carries
  `note` "STAND-IN: ...". In a grid laid by a plan only the first tile of each kind carries the note, so a grid
  of 176 tiles writes one line into the measures, not 171.

The name (G2R-13a point 4; LR316). There is one size, `name` (shapes.py holds its number), on up to two lines,
and no name is shrunk to its cell. Nothing here chooses a size. What a grid's plan does choose, once for the whole
grid: the room every tile keeps for its name, two lines where any name of the grid needs two, so the pictures of
one grid are one size.

The name's place (point 19 (a)) is the writer's, read from its painting, one for the whole grid. The library does
not guess it: a tile or a grid with words and no name_at stops.
    name_at='under'     under the picture, inside the rim (the painted Stable, Loadout). The picture keeps half or
                        more of the room inside the rim, else the grid gives up a column (point 19 (d))
    name_at='right'     at the picture's right on a wide tile (the painted Outfitter, UI74-3_m1 take 2)
The wide tile (fourth corrections list, point 21). It is the picture tile's own piece at another size; today's
well.art is a fixed piece and cannot take a wide shape, and the redraw order asks it as a nine-slice (entry 1.13).
Until that lands, as ruled (21 (a)): the rim and the ground are drawn by code in the colours MEASURED on well.art,
and the tile carries `note` "STAND-IN: ..." (in a planned grid, its first tile). card.frame.dark is not a tile's.
- the rim: one line, as thick as the light band on a well of the tile's height (WORKING); the chosen tile wears a
  gold line over it, 2 pt or the rim's own width where that is more (21 (a): "about 2 pt");
- the corners: 21 (a) rules them cut about 3 pt. The tile, its chosen line and its ground dim take the composer's
  `cut` 3 (WIDE_CORNER; ruling 25 (d), the key released 12:22 AM MT, Dec 1, 2026); the tool cuts the focus ring too;
- the picture (21 (b)): a square as high as the tile inside its rim, at the leading edge, to the rim; the words
  take the rest and are centred in it, half of S.pad_s clear of the picture and of the rim (point 29's number);
  point 19 (d) is not asked of it;
- the height (21 (c)): as high as its words ask, never under S.row_min where it is tapped, or `high=`;
- the stud at the top centre of the painted tile is not drawn (21 (d)).

The tall tile (ruling 25; the Loadout's starters, UI73-3_m1 take 2): tall=True with name_at='under'. The picture
above, the words under it, all inside the rim; rim and ground by code as the wide tile's, STAND-IN.
- the picture's room is as wide as the tile inside its rim less half of S.pad_s and keeps the well's proportion;
  the words never make it lower, so point 19 (d) is met by the build and is not tested (25 (c));
- the tile is as high as its picture and its words ask; one height for the whole grid, the tallest tile's; `high=`
  may raise it and never lowers it (25 (b)); more height goes to the picture;
- foot=: room kept at the tile's foot inside the rim, under the words, for a thing the writer lays itself (the
  found weapon's BUY); the tile's .foot is its box. It is not counted with the words (ruling 25);
- no column is given up for the words' height. Where a single WORD of a name or a line of the set does not hold
  in the tile's width at a Text size, the grid takes the wide tile in two columns, and in one where two do not
  hold; never tall tiles in fewer columns (25 (c2), (f)). The plan then has .name_at 'right', .tall False and
  .fell (why). A name takes two lines, and more at a larger Text size where its words break (T1 (2); 25 (f));
- a tall grid with a button (foot=) whose word does not hold falls straight to the wide tile in ONE column,
  never two (25 (e)): the picture at the leading edge, the name beside it (the name, or the first line where the
  tile has no name), every other line (the price) in a column of its own, then the button's room at the trailing
  end, foot_w= wide and never under S.row_min high. In two columns a wide tile takes no button and stops.

The low tile (Part 2, `store 1`; the builder's order of 1:33 AM MT, Dec 1, 2026): name_at='under' with high=
and no tall. The tile is as wide as its cell and `high` or more; the picture above, the words under it, inside a
rim and on a ground drawn by code as the wide tile's (the rim line by the tile's short side), STAND-IN. The
picture stands on the name's line box with no gap of its own and keeps 0.48 or more of the room inside the rim
(ruling P2C-44, which changes point 19 (d) for this tile; LOW_PIC_LEAST): where the words ask more than `high`
gives, the grid's one height GROWS and the plan says so (.grew, a sentence; .high, what was asked). The upright
Store's card: 18 of rim and inset, 45 of picture, 47 of words (name 19.5, rule 5.5, price 22) = 110. No column is given
up for the words' height; one is for a word that does not hold, as ever.

divider=True (an 'under' grid; the Store's card): a hairline rule with a diamond between the name and the first
line under it, as w.rule_diamond draws one, 5.5 pt high with a diamond of 5.5 (Part 2 corrections, P2C-25 (a);
S.pt(5.5) on each shape), counted with the words.

name_role= (Part 2, P2-49): the role of the grid's names, 'name' (N10, the default) or 'small', which is `small`
Bold (the Outfitter's wide tile). One role for one grid; up to two lines either way.

The name's colour (Part 2 corrections, P2C-25 (c)): a tile's name is cream; the tile in focus takes gold, as
painted (`Pyre Nova` on UI75-3_m1), and the `small` Bold names the same. Here gold is worn by a tile laid with
selected=True (the chosen tile, the painted one) or focus=True (the ring). Every name is measured in both
styles and the grid keeps the room of the wider, so a tile does not move when it is chosen. tone= is no longer
a colour: None or 'plain' are taken and change nothing.

A locked tile takes selected= and focus= as any tile: the glow and the ring are drawn on it as on any tile (P2C-144
(e), LR487 point 30).
A locked tile carries the padlock alone (P2C-25 (b)): its lock pair stands in the pane or the foot bar of the
tile in focus, never on the tile. The padlock stands on the picture, centred at its foot, on every form (P2C-8).
The dim of a locked tile lies on the tile's ground only (P2C-25 (d)): a painting laid by back= lies over it.

Two pictures in one tile (P2-55, `codex_bestiary Q7`): back= the path of a painting. It fills the picture's room
to the rim (cover; back_anchor= the spot that stays in view) and the tile's picture, a cut-out body, stands on
it: stand= says where the painting's ground lies, as a share of the painting's height as laid, from its foot; it
is the writer's, read from its painting, and the library does not guess it. The body is laid whole (contain), its
foot on that line, half of S.pad_s clear of the rim at the sides and the top.

Nothing here draws a picture or reads art from git: a tile takes the path the writer got from dk.art. (With
back= the body's own shape is read from its file's head, to stand it on the ground line.)
"""
import json
import math
import os

from .box import Box, r05
from .el import LayoutError, TOL, el, group, need, part, picture, rect, words
# dk.widgets is read at the FOOT of this file (as `w`): widgets.py reads this module at its own foot, so either may be
# imported first. Nothing at module level here uses `w`.

RIM = 'well.art'                # the kit's piece that stands as the tile's rim (K: fixed, no states)
RIM_PX = (564, 540)             # its size, where parts/parts.json cannot be read
RIM_REACH_PX = 27               # MEASURED on the piece (Nov 30): the rim with its dark inner line reaches 23 to 27 px in from the edge
RIM_BAND_PX = 25                # MEASURED on the piece: the light iron band alone ends 19 to 25 px in
RIM_GOLD = '#ffcf4f'            # PROPOSAL: the selected rim's line. styles.json, treatment `gold`, the stop at 34%
SILHOUETTE = 0.9                # STATED by the two Codex writers (screens/codex_bestiary.py, codex_armoury.py): how far an unknown thing is darkened
GROUND_DIM = 0.25               # third corrections, point 19 (c): black 25% over a locked tile's ground, never on the picture; off unless asked
LOCK_SHARE = 0.18               # point 19 (b): the padlock's height as a share of the tile's short side
LOCK_MIN = 12                   # point 19 (b), pt: the padlock is never smaller
PIC_LEAST = 0.5                 # point 19 (d): with words under the picture inside the rim, the picture keeps this share or more of
                                # the room inside the rim, else the grid gives up a column
LOW_PIC_LEAST = 0.48            # ruling P2C-44 (RULINGS-G2.md; changes 19 (d) for the LOW tile only): its picture keeps 0.48 or more of the room
                                # inside the rim, and stands on the name's line box with no gap of its own. The upright Store's card: 18 + 45 + 47 = 110
LOCKED = ('known', 'unknown')   # point 30
NAME_AT = ('under', 'right')    # point 19 (a): under the picture inside the rim, or at the picture's right on a wide tile. The writer's
WIDE_RIM = '#9e6d3d'            # MEASURED by the library builder on the redrawn well.art (well.art.normal.png, Dec 1): the median of its band, rgb 158, 109, 61 (the first piece: #585051). The wide tile's rim by code
WIDE_GOLD_W = 2                 # fourth corrections, 21 (a): the gold line of the chosen wide tile, about 2 pt
WIDE_CORNER = 3                 # 21 (a), 25 (d): the code-drawn tile's corners are cut about 3 pt; drawn with the composer's `cut` key
TALL_SHAPE = RIM_PX[1] / RIM_PX[0]   # ruling 25 (a): the tall tile's picture room keeps the well's proportion (540 by 564)
WIDE_GROUND = '#41291d'         # MEASURED on the redrawn well.art (Dec 1): the median of its ground, rgb 65, 41, 29 (the first piece: #272221). The wide tile's ground by code
NAME_ROLE = 'name'              # G2R-13a point 4: the one size of a name (no `name_s`); its number is shapes.py's
DIV_PT = 5.5                    # Part 2 corrections, P2C-25 (a): the rule between a tile's name and its status line takes 5.5 pt, its diamond 5.5
DIV_LINE = '#b58a2e'            # the gold of w.rule_diamond's two hairlines (the library's own rule with a diamond)
NAME_ROLES = ('name', 'small')  # Part 2, P2-49: the Outfitter's tile takes `small` Bold for its name; a grid says which (name_role=)
NAME_LINES = 2                  # G2R-13a point 4, LR316: "on up to two lines"
GROUNDS = (None, 'dim')

_READ = {}


def _piece():
    """(px wide, px high, the rim's reach in px, the light band's reach in px) of the rim piece, read once:
    from the middle of each edge inward, the last px that is clearly lighter than the ground (the band), and the
    darkest px just inside it (the rim's own inner line). The widest of the four sides counts. Where the piece or
    parts.json cannot be read, the numbers MEASURED above."""
    if _READ: return _READ['v']
    wd, ht = RIM_PX; reach, band = RIM_REACH_PX, RIM_BAND_PX
    try:
        root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        e = json.load(open(os.path.join(root, 'parts', 'parts.json'), encoding='utf-8')).get(RIM) or {}
        if e.get('size'): wd, ht = e['size']
        if e.get('well'):               # the kit switch: the row says where the well begins inside the rim, in px (left, top, right, bottom)
            reach = max(e['well']); band = min(e['well']); _READ['v'] = (wd, ht, reach, band); return _READ['v']
        from PIL import Image
        im = Image.open(e['file']).convert('RGB'); px = im.load(); iw, ih = im.size
        ground = sum(px[iw // 2, ih // 2])

        def side(line):
            n = len(line) // 8; last = None
            for i in range(n):
                if sum(line[i]) >= 2 * ground: last = i
            if last is None: return None
            dark = min(range(last + 1, last + 9), key=lambda k: sum(line[k]))
            return last + 1, dark + 1
        row = [px[x, ih // 2] for x in range(iw)]; col = [px[iw // 2, y] for y in range(ih)]
        got = [side(row), side(row[::-1]), side(col), side(col[::-1])]
        if all(got) and (iw, ih) == (wd, ht):
            band = max(g[0] for g in got); reach = max(g[1] for g in got)
    except Exception:
        pass
    _READ['v'] = (wd, ht, reach, band)
    return _READ['v']


# ------------------------------------------------------------------ sizes
def tile_h(tile_w):
    """The height of a tile that wide: the rim piece's own shape (564 by 540), to the half point."""
    wd, ht, _, _ = _piece()
    return r05(tile_w * ht / wd)


def tile_w(tile_h_):
    """The width of a tile that high."""
    wd, ht, _, _ = _piece()
    return r05(tile_h_ * wd / ht)


def tile_box(box, valign='center'):
    """The largest box of a tile's shape in `box`: centred, or at its top (valign='top')."""
    b = w.own_shape(RIM, box)
    return Box(b.x, box.y, b.w, b.h) if valign == 'top' else b


def rim_pt(tile_w_):
    """How far the rim reaches in from a tile's edge, in pt, on a tile that wide (its dark inner line with it)."""
    wd, _, reach, _ = _piece()
    return reach * tile_w_ / wd


def band_pt(tile_w_):
    """The width of the rim's light band alone, in pt: the width of the selected tile's gold line."""
    wd, _, _, band = _piece()
    return max(1.0, r05(band * tile_w_ / wd))


def tile_in(S, tile_w_):
    """From a tile's edge to its picture: the rim and half of S.pad_s (point 29), up to the half point."""
    return r05(rim_pt(tile_w_) + S.pad_s / 2 + 0.249)


def lock_h(S, tb):
    """The padlock's height on a tile: LOCK_SHARE of its short side, never under S.pt(LOCK_MIN) (point 19 (b))."""
    return r05(max(S.pt(LOCK_MIN), LOCK_SHARE * min(tb.w, tb.h)))


# ------------------------------------------------------------------ the name: one size for one grid
def _role(role):
    role = role or NAME_ROLE
    if role not in NAME_ROLES:
        raise LayoutError(f'name_role is one of {NAME_ROLES}, not {role!r}: `name` (G2R-13a point 4) or `small` Bold (Part 2, P2-49)')
    return role


def name_style(tone=None, role=None, gold=False):
    """The style of a tile's name on the well's dark ground (Part 2 corrections, P2C-25 (c)): cream; gold=True
    for the tile in focus. role `name`: the library's cream name (`heading`) and its gold one (`item_name`);
    role `small` (P2-49): `small` Bold (`small_bold`) and the same weight in gold (`small_gold`). tone: None or
    'plain' (kept from before the ruling; both give the ruled colours); a tone is no longer a tile's choice."""
    from .el import style_for
    role = _role(role)
    if tone not in (None, 'plain'):
        raise LayoutError(f'a tile\'s name is cream, and gold on the tile in focus (Part 2 corrections, P2C-25 (c)); it takes no tone {tone!r}')
    if role == 'small': return style_for('small', 'dark', 'gold' if gold else 'bold')
    return style_for('name', 'dark', None if gold else 'plain')


def _name(x, tone=None, role=None, gold=False):
    return w.L(x.w if isinstance(x, w.L) else x, _role(role), lines=NAME_LINES, style=name_style(tone, role, gold))


def _names(x, tone=None, role=None):
    """A name as it is drawn in cream and in gold: a grid keeps the room of the wider."""
    return _name(x, tone, role, False), _name(x, tone, role, True)


def grid_name_fits(S, names, width, tone=None, role=None):
    """True where `width` holds the longest word that cannot break of every name, at the name's role, in cream
    and in gold."""
    return all(nm.word_fits(S, width) for x in names if x is not None for nm in _names(x, tone, role))


def grid_name_lines(S, names, width, tone=None, role=None):
    """The most lines any name of the grid needs in that width at the name's role, in cream or in gold (0 with no
    names): the lines every cell of the grid keeps for its name."""
    return max([nm.need(S, width) for x in names if x is not None for nm in _names(x, tone, role)] or [0])


def name_cap(S, role=None):
    """The most lines a name may take: two, and more at a larger Text size as every line of the library (T1 (2))."""
    return math.ceil(NAME_LINES * S.text_scale) if S.scales(_role(role)) else NAME_LINES


def div_h(S):
    """The height a tile's divider takes between the name and the line under it, and its diamond's size: 5.5 pt
    (Part 2 corrections, P2C-25 (a); S.pt(5.5), to the half point)."""
    return r05(S.pt(DIV_PT))


def _divider(S, box, name):
    """The rule with a diamond between a tile's name and the line under it: w.rule_diamond's own drawing (two
    code hairlines fading at the outer ends, the kit's diamond pip between them) with the diamond at div_h(S)."""
    p = div_h(S); cy = box.cy; half = (box.w - p) / 2 - S.pad_s / 2
    kids = [rect(Box(box.x, cy - 0.5, half, 1), f'linear-gradient(90deg,#0000,{DIV_LINE} 40%,{DIV_LINE})', name=f'{name} left'),
            rect(Box(box.x1 - half, cy - 0.5, half, 1), f'linear-gradient(90deg,{DIV_LINE},{DIV_LINE} 60%,#0000)', name=f'{name} right'),
            part(Box(box.cx - p / 2, cy - p / 2, p, p), 'pips', state='diamond filled', name=f'{name} diamond')]
    return group(Box(box.x, cy - p / 2, box.w, p), kids, name)


def _lines(lines):
    return [x if isinstance(x, w.L) else w.L(x, 'small') for x in (lines or ()) if x is not None]


def _words_rows(S, width, name, lines, tone, title, align='center', role=None, divider=False, gold=False):
    """(height, maker) for a tile's name and the lines under it, in `width`. divider: a rule with a diamond between
    the name and the first line (drawn only where the tile has both). gold: the name of the tile in focus; its
    room is that of the taller of its cream and its gold drawing, so a tile is one size chosen or not."""
    rows = []
    if name is not None:
        nm = _name(name, tone, role, gold); both = _names(name, tone, role)
        if any(not x.word_fits(S, width) or x.need(S, width) > x.cap(S) for x in both):
            raise LayoutError(f'tile "{title}": its name does not stand in {width:g} pt at `{_role(role)}` on {nm.cap(S)} lines, and no name is '
                              f'shrunk to its cell (G2R-13a point 4): plan the grid with every name (tiles.tile_grid(names=...))')
        rows.append([max(x.h(S, width) for x in both), lambda b, valign: nm.make(S, b, align=align, valign=valign, name=f'{title} name')])
        if divider and _lines(lines):
            rows.append([div_h(S), lambda b, valign: _divider(S, b, f'{title} rule')])
    for i, ln in enumerate(_lines(lines)):
        rows.append([ln.h(S, width), lambda b, valign, ln=ln, i=i: ln.make(S, b, align=align, name=f'{title} line {i + 1}')])
    return rows


def _head_side(has_name, lines):
    """(the lines beside the picture, the lines in the column before the button) on a wide tile with a button
    (ruling 25 (e)): with a name every line goes to the column; with none the first line is the tile's name."""
    ls = _lines(lines)
    return ([], ls) if has_name else (ls[:1], ls[1:])


def _own_h(rows, has_name, name_h):
    """The height a tile's own words take, its name in the grid's name room where that is the taller."""
    own = sum(h for h, _ in rows)
    if has_name and name_h is not None: own += max(0, name_h - rows[0][0])
    return own


def _lay_words(box, rows, has_name, name_h, at):
    """The name in a box `name_h` high (the grid's, so the pictures are one size), the lines under it. at='foot':
    the block stands at the box's foot, the name at the foot of its own room (under a picture). at='centre': the
    block stands at the box's middle (at a picture's right)."""
    hs = [(name_h if (i == 0 and has_name and name_h is not None and name_h >= h) else h) for i, (h, _) in enumerate(rows)]
    y = box.y1 - sum(hs) if at == 'foot' else r05(box.y + (box.h - sum(hs)) / 2)
    out = []
    for i, ((h, mk), hh) in enumerate(zip(rows, hs)):
        out.append(mk(Box(box.x, y, box.w, hh), ('bottom' if at == 'foot' else 'center') if (i == 0 and has_name) else 'center')); y += hh
    return out


def wide_rim(S, high):
    """The wide tile's rim line in pt (WORKING: the light band of a well of the tile's height; half a point or more).
    The picture stands right inside it (fourth corrections, 21 (b))."""
    return max(0.5, band_pt(tile_w(high)))


def tall_rim(S, wide_):
    """The tall tile's rim line in pt: the light band of a well of the tile's width (WORKING, as the wide tile's)."""
    return max(0.5, band_pt(wide_))


def tall_in(S, wide_):
    """From a tall tile's edge to its picture: the rim line and half of S.pad_s (point 29), up to the half point."""
    return r05(tall_rim(S, wide_) + S.pad_s / 2 + 0.249)


def tall_pic_h(S, wide_):
    """The least height of a tall tile's picture room: its width in the well's proportion (ruling 25 (a), (c))."""
    return r05((wide_ - 2 * tall_in(S, wide_)) * TALL_SHAPE)


def tall_h(S, wide_, words_h, foot=0):
    """The height of a tall tile that wide with `words_h` pt of words (and `foot` pt of room under them)."""
    return r05(2 * tall_in(S, wide_) + tall_pic_h(S, wide_) + S.pad_s / 2 + words_h + ((S.pad_s / 2 + foot) if foot else 0))


def low_rim(S, wide_, high):
    """The low tile's rim line in pt: the wide tile's (the light band of a well of the tile's height), by its
    short side where it is higher than the well's shape."""
    return max(0.5, band_pt(min(wide_, tile_w(high))))


def low_in(S, wide_, high):
    """From a low tile's edge to its picture and its words: the rim line and half of S.pad_s (point 29)."""
    return r05(low_rim(S, wide_, high) + S.pad_s / 2 + 0.249)


def low_least(pic_least=None):
    """The least share of the room inside a low tile's rim that its picture keeps: LOW_PIC_LEAST (0.48, ruling
    P2C-44), or the caller's where a ruling gives that screen another (P2C-102 (e), P2C-103 (e): the Store's Dyes
    on the computer, 0.43). The module names its number and the ruling beside it; never a bare number in a call."""
    if pic_least is None: return LOW_PIC_LEAST
    if isinstance(pic_least, bool) or not isinstance(pic_least, (int, float)) or not 0 < pic_least < 1:
        raise LayoutError(f'pic_least= is the least share of the room inside a low tile\'s rim that its picture keeps, over 0 and under 1 '
                          f'({LOW_PIC_LEAST:g} where none is given; ruling P2C-44), not {pic_least!r}')
    return pic_least


def low_h(S, wide_, words_h, high=0, pic_least=None):
    """The height of a low tile that wide with `words_h` pt of words under its picture: `high`, or more where the
    picture would keep under LOW_PIC_LEAST of the room inside the rim (ruling P2C-44; no gap between the picture
    and the words; pic_least=: the screen's own share by a ruling, see low_least()); to the half point."""
    th = r05(high or 0); least_ = low_least(pic_least)
    for _ in range(60):
        own = 2 * low_in(S, wide_, th) + words_h / (1 - least_)
        if own <= th + TOL: return th
        th = r05(own + 0.249)
    raise LayoutError(f'a low tile {wide_:g} pt wide with {words_h:g} pt of words does not come to a height')


_PX = {}


def _art_px(path_):
    """(px wide, px high) of a picture, read once from its file's head (for a body that stands on a ground line)."""
    if path_ not in _PX:
        from . import shapes
        from PIL import Image
        try:
            with Image.open(path_ if os.path.isabs(path_) else os.path.join(shapes.ROOT, path_)) as im: _PX[path_] = im.size
        except Exception as e:
            raise LayoutError(f'tile: the picture "{path_}" cannot be read for its shape ({type(e).__name__}); with back= the body\'s shape is '
                              f'needed to stand it on the painting\'s ground: give a path from dk.art.path()')
    return _PX[path_]


def corner(S):
    """The corner of a code-drawn tile in pt, drawn with the composer's `cut` key: the corner cut at 45 degrees (ruling 25 (d);
    the key was released at 12:22 AM MT, Dec 1, 2026). The tile, its ground dim, its chosen line and, by the tool, its focus
    ring take it. Never `radius` on the same element (a MISS of the tool)."""
    return S.pt(WIDE_CORNER)


def wide_boxes(S, tb):
    """(the room inside the rim, the picture's square at the leading edge, the words' room) of a wide tile `tb`."""
    inner = tb.inset(wide_rim(S, tb.h)); pic, rest = inner.cut_left(min(inner.h, inner.w))
    return inner, pic, rest.inset(S.pad_s / 2, 0)


def _ink(S, ln, width):
    """How wide the letters of a line stand when it is laid in `width` (its widest laid line, its icon with it), in
    the styles it may be drawn in and with its longest value."""
    room = ln.room(S, width)
    return min(width, (width - room) + max(w.measure.widest(x.text, w._ms(st or w._rs(ln.role)), S.drawn(ln.role), max(1, room))
                                           for st in ln._sts() for x in ln._far(S, st)))


def tag_box(S, tb, tag):
    """Where a wide tile `tb` carries its tag (the lead, Dec 1, 8:55 PM MT, item K): at the tile's upper right
    corner, half of S.pad_s inside its edge, at the layout's Text size. The name yields to it, never the tag."""
    air = S.pad_s / 2; bw = w._badge_w(S, words(tag), 'word', None); bh = w.badge_h(S)
    return Box(tb.x1 - air - bw, tb.y + air, bw, bh)


def _wide_tag(S, tb, name, lines, tone, title, role, gold, name_h, tag):
    """The words of a wide tile `tb` that carries a tag at its upper right corner (item K: the name yields, it
    breaks or the row grows). A row of words beside the tag (its box and the tag's share a height) keeps its
    whole room where its letters, laid centred, end half of S.pad_s or more before the tag: such a row does
    not move when the tag leaves. Else its room ends half of S.pad_s before the tag, and it breaks there.
    -> (the tag's box, [(height, maker, width)], the height the words take, why not or '', and with a why: how
    much lower the words would have to start to stand under the tag, for the plan, which then grows the row)."""
    inner, pic, wb = wide_boxes(S, tb); air = S.pad_s / 2; tg = tag_box(S, tb, tag); nw = tg.x - air - wb.x
    items = []
    if name is not None:
        nm = _name(name, tone, role, gold)
        items.append((_names(name, tone, role), lambda b, nm=nm: nm.make(S, b, align='center', valign='center', name=f'{title} name')))
    for i, ln in enumerate(_lines(lines)):
        items.append(([ln], lambda b, ln=ln, i=i: ln.make(S, b, align='center', name=f'{title} line {i + 1}')))
    narrow = set(); hs = []; ws = []; tops = {}
    for _ in range(len(items) + 2):
        ws = [nw if i in narrow else wb.w for i in range(len(items))]; hs = []
        for i, (xs, _mk) in enumerate(items):
            if ws[i] < 1 or any(not x.word_fits(S, ws[i]) or x.need(S, ws[i]) > x.cap(S) for x in xs):
                return tg, [], 0, (f'{"the name" if (i == 0 and name is not None) else "a line"} of \"{title}\" does not stand in the {max(0, ws[i]):g} pt '
                                   f'{"beside its tag" if i in narrow else "of the tile"} at `{xs[0].role}` on {xs[0].cap(S)} lines'), (max(0.0, tg.y1 - tops[i]) if i in narrow else 0.0)
            h = max(x.h(S, ws[i]) for x in xs)
            hs.append(max(h, name_h) if (i == 0 and name is not None and name_h is not None) else h)
        y = r05(wb.y + (wb.h - sum(hs)) / 2); more = False
        for i, h in enumerate(hs):
            if i not in narrow and y < tg.y1 - TOL and y + h > tg.y + TOL and wb.x + wb.w / 2 + max(_ink(S, x, wb.w) for x in items[i][0]) / 2 > tg.x - air + TOL:
                narrow.add(i); more = True; tops[i] = y
            y += h
        if not more: break
    return tg, [(h, mk, wd) for h, (_xs, mk), wd in zip(hs, items, ws)], sum(hs), '', 0.0


# ------------------------------------------------------------------ the tile
def tile(S, box, art=None, *, name=None, lines=(), name_at=None, words_h=None, name_h=None, selected=False, focus=False,
         locked=None, ground=None, tone=None, tapped=True, fit='contain', anchor=None, valign='center', label=None, note=True,
         tall=False, foot=None, foot_w=None, side_w=None, low=False, divider=False, name_role=None, back=None, stand=None,
         back_anchor=None, pic_least=None, whole=False, tag=None):
    """A picture tile (point 29): one thin rim, the picture to the rim less half of S.pad_s, nothing else inside.
    With no words or with name_at='under' the rim is well.art at its own shape in `box` (valign='top' sets it at
    the box's top). With name_at='right' it is a wide tile and takes the whole box; its rim and ground are drawn
    by code (STAND-IN; K).
    art: the picture's path (dk.art.path(id); for a large tile give art.path(id, S=S, box=tiles.pic_box(S, box))).
    selected: the gold rim and the glow. focus: the ring (draw it where S.shows_focus). They may stand together,
    and with locked.
    locked (point 30): 'known' (full colour, the padlock) or 'unknown' (its silhouette, the padlock). The padlock
    stands at the centre of the picture's foot (point 19 (b)).
    ground='dim': black 25% over a locked tile's ground, under the picture (point 19 (c)). Left out: no dim.
    The name is cream; the chosen tile's and the focused tile's is gold (P2C-25 (c)). A locked tile carries the
    padlock alone, never its lock pair (P2C-25 (b)).
    name, lines: the tile's words, the name in `name` on up to two lines, lines in `small` (or w.L); tone='plain':
    a cream name. name_at says where they stand and is needed with them (point 19 (a); the library does not
    guess): 'under' the picture inside the rim, or at the picture's 'right' on a wide tile.
    words_h, name_h: the heights kept for the words and for the name, the same for every tile of a grid (the
    plan's), so the pictures are one size; left out, what this tile's own words need.
    tall=True (with name_at='under'; ruling 25): the tall tile. It takes the whole box; rim and ground by code; the
    picture's room never lower than its width in the well's proportion. foot: pt of room kept under the words,
    inside the rim, for a thing the writer lays itself (.foot is its box). Take the height from the grid's plan,
    or from tiles.tall_h(S, width, words_h, foot).
    foot, foot_w with name_at='right' (ruling 25 (e); a grid of ONE column): the room for a button at the wide tile's
    trailing end, foot_w wide, as high as the tile inside its rim and never under max(foot, S.row_min); the name
    (or the first line) beside the picture, every other line in a column before the button (side_w: that
    column's width, the plan's; left out, what this tile's own lines need).
    tag with name_at='right' (the lead, Dec 1, 8:55 PM MT, item K): the words of a state tag (K('menu.main.new')) the
    wide tile carries at its upper right corner, drawn by w.badge at the layout's Text size (.tag is its element's
    box). The name yields: a row of words beside the tag keeps its room where its letters end before the tag,
    else its room ends before the tag and it breaks there; the grid's plan grows the row for it
    (tiles.tile_grid(tags=)). A wide tile with a button takes no tag (the button stands in that corner): it stops.
    tag on any other tile (the picture alone, or the words under it): the same tag at the upper right corner of the
    picture's room, as the Store laid it itself until stamp 23; no word moves for it. .tag is the tag's box on
    every tile that carries one, in the space of the tile's own box (None with no tag).
    tapped: the tile is a control (role `row`, S.row_min high or more). fit, anchor: the picture's (`contain`).
    label: its name in the measures where it has no name. note: False, no STAND-IN sentence for the locked look or
    the code-drawn rim on this tile; or which of ('locked', 'wide', 'tall') to say (a plan says each on the first tile of its kind).
    low=True (with name_at='under'; `store 1`): the low tile. It takes the whole box; rim and ground by code as the
    wide tile's; the picture stands on the words with no gap and keeps 0.48 or more of the room inside the rim
    (ruling P2C-44), else it stops: take the height
    from the grid's plan (tile_grid(name_at='under', high=)) or from tiles.low_h(S, width, words_h, high).
    whole=True: a picture tile with no words that takes its whole box, whatever the box's shape (asked by the
    Loadout and the Codex writers, Dec 1; P2C-97 (g)): the low tile's rim and ground by code, the picture to the
    rim less half of S.pad_s. It takes no words, no name_at, no tall.
    pic_least= (low tiles only; P2C-103 (e)): another least share for this screen by a ruling (the Store's Dyes on
    the computer, 0.43); give the grid's plan the same, and plan.tile() passes it.
    divider=True (name_at='under'): a rule with a diamond between the name and the first line under it.
    name_role: 'name' (the default) or 'small' (`small` Bold; P2-49).
    back= (P2-55, `codex_bestiary Q7`): the path of a painting laid under the picture, filling the picture's room
    to the rim (cover; back_anchor=[fx, fy], the spot that stays in view); a locked tile's ground dim lies under it. `art` is then a cut-out body laid whole
    with its foot on the painting's ground: stand= is that ground's height over the painting's foot as a share
    of the painting's height as laid (.back; 0 to under 1; the body's foot is never nearer the rim than the
    picture's room is). It is needed with back= and is the writer's, read from its painting.
    .b the rim's box, .inner the room inside the rim less half of S.pad_s, .pic the picture's box, .lock the
    padlock's box (or None), .rim the rim's reach in pt, .locked, .name_at, .tall, .low, .foot (a Box or None),
    .back and .body (with back=: the painting's box and the body's; else None)."""
    if locked not in (None,) + LOCKED:
        raise LayoutError(f'locked is None, "known" (full colour and the padlock) or "unknown" (the silhouette and the padlock), not {locked!r} (G2R-13 point 30)')
    if ground not in GROUNDS: raise LayoutError(f'ground is one of {GROUNDS}, not {ground!r}')
    if ground == 'dim' and not locked: raise LayoutError('ground="dim" is the light dim of a LOCKED tile\'s ground (G2R-13 point 30; third corrections, point 19 (c))')
    has_name = name is not None; has_words = has_name or bool(_lines(lines))
    if whole:
        if has_words or name_at is not None or tall or words_h or name_h:
            raise LayoutError('whole=True is the picture tile with no words that takes its whole box: it takes no name, lines, name_at, words_h or tall. '
                              'A tile with words under its picture in a box of its own shape is the low tile (name_at="under", low=True)')
        name_at = 'under'; low = True
    if name_at is not None and name_at not in NAME_AT: raise LayoutError(f'name_at is one of {NAME_AT}, not {name_at!r}')
    if has_words and name_at is None:
        raise LayoutError('a tile with words: say where they stand, name_at="under" (under the picture, inside the rim) or "right" (at the picture\'s '
                          'right on a wide tile). The place is the writer\'s, read from its painting; the library does not guess it (third corrections, point 19 (a))')
    wide = name_at == 'right'; tall = bool(tall); low = bool(low); fb = None; name_role = _role(name_role); gold = bool(selected or focus)
    if tall and not (name_at == 'under' and (has_words or words_h is not None)):
        raise LayoutError('tall=True is the tile with its words under the picture, higher than the well\'s own shape (ruling 25): it needs words and name_at="under"')
    if pic_least is not None and not low:
        raise LayoutError('tile: pic_least= is the low tile\'s (low=True, name_at="under"; P2C-103 (e)); no other tile takes it')
    if low and (tall or name_at != 'under'):
        raise LayoutError('low=True is the low tile with its words under the picture, rim and ground by code (`store 1`): it needs name_at="under" and is not tall')
    if divider and name_at != 'under':
        raise LayoutError('divider=True is the rule with a diamond between the name and the line under it on a tile with its words under the picture (name_at="under")')
    if back is None and (stand is not None or back_anchor is not None):
        raise LayoutError('stand= and back_anchor= go with back=, the painting under a cut-out body (P2-55, `codex_bestiary Q7`)')
    if back is not None:
        if not art: raise LayoutError('back= is the painting UNDER a tile\'s picture: give the body as art (P2-55, `codex_bestiary Q7`)')
        if stand is None:
            raise LayoutError('back=: say where the painting\'s ground lies, stand= (its height over the painting\'s foot as a share of the '
                              'painting\'s height as laid, 0 to under 1). It is the writer\'s, read from its painting; the library does not guess it (`codex_bestiary Q7`)')
        if not (0 <= stand < 1): raise LayoutError(f'stand= is a share of the painting\'s height, 0 to under 1, not {stand!r}')
        if fit != 'contain' or anchor is not None:
            raise LayoutError('with back= the body is laid whole with its foot on the painting\'s ground: fit and anchor are not the writer\'s (back_anchor= is the painting\'s)')
    if tag is not None and foot:
        raise LayoutError('tile: a wide tile with a button takes no tag: the button stands in its upper right corner (item K names the tile without one); report it to the lead')
    if foot and not (tall or (wide and foot_w)):
        raise LayoutError('foot= is the room at the foot of a TALL tile (tall=True, name_at="under"), or with foot_w= the room for a button at the '
                          'trailing end of a wide tile in a grid of one column (ruling 25 (e))')
    title = label or (words(name.w if isinstance(name, w.L) else name).text if has_name else 'tile')
    if wide:
        tb = Box(box.x, box.y, box.w, box.h); ref_w = tile_w(tb.h)
    elif tall or low:
        tb = Box(box.x, box.y, box.w, box.h); ref_w = tb.w
    else:
        tb = tile_box(box, valign); ref_w = tb.w
    if tapped: need(S, tb, f'tapped tile "{title}"', h=S.row_min)          # the floor of a tapped thing (rules.json `row.h`; fourth corrections, 21 (c) and (f))
    rim = rim_pt(ref_w); inner = tb.inset(tile_in(S, ref_w)); pic = inner; kids = []; texts = []; code = wide or tall or low; tgb = None
    if wide and foot:
        rim = wide_rim(S, tb.h); inner, pic, wb = wide_boxes(S, tb)
        if inner.h + TOL < max(foot, S.row_min):
            raise LayoutError(f'wide tile "{title}": the room for its button is {inner.h:g} pt high inside the rim, under {max(foot, S.row_min):g} '
                              f'(ruling 25 (e)): take the tile\'s height from the grid\'s plan (tiles.tile_grid)')
        fb, wb = wb.cut_right(foot_w, S.pad_s)
        head, side = _head_side(has_name, lines)
        sw = side_w if side_w is not None else max([ln.width(S) for ln in side] or [0])
        if sw: sb, wb = wb.cut_right(sw, S.pad_s)
        if wb.w < 1: raise LayoutError(f'wide tile "{title}": {tb.w:g} by {tb.h:g} pt leaves its name no room between the picture and the button: a wider tile')
        rows = _words_rows(S, wb.w, name, head, tone, title, role=name_role, gold=gold); own = _own_h(rows, has_name, name_h)
        srows = _words_rows(S, sb.w, None, side, tone, f'{title} trailing') if sw else []
        if max(own, sum(h for h, _ in srows)) > inner.h + TOL:
            raise LayoutError(f'wide tile "{title}": its words need {max(own, sum(h for h, _ in srows)):g} pt of height and the tile keeps {inner.h:g}: '
                              f'take the tile\'s height from the grid\'s plan (tiles.tile_grid)')
        texts = _lay_words(wb, rows, has_name, name_h, 'centre') + (_lay_words(sb, srows, False, None, 'centre') if sw else [])
    elif wide:
        rim = wide_rim(S, tb.h); inner, pic, wb = wide_boxes(S, tb)
        if wb.w < 1: raise LayoutError(f'wide tile "{title}": {tb.w:g} by {tb.h:g} pt leaves its words no room at the picture\'s right: a wider tile')
        if tag is not None:      # item K: the tag at the upper right corner, and the name yields
            tgb, rows3, own, why, _lift = _wide_tag(S, tb, name, lines, tone, title, name_role, gold, name_h, tag)
            if why: raise LayoutError(f'wide tile "{title}" with its tag: {why}: plan the grid with its tags (tiles.tile_grid(tags=...))')
            if own > wb.h + TOL or (words_h is not None and own > words_h + TOL):
                raise LayoutError(f'wide tile "{title}" with its tag: its words need {own:g} pt of height and the tile keeps '
                                  f'{min(wb.h, words_h if words_h is not None else wb.h):g}: plan the grid with its tags (tiles.tile_grid(tags=...))')
            y = r05(wb.y + (wb.h - own) / 2)
            for h_, mk, wd in rows3:
                texts.append(mk(Box(wb.x, y, wd, h_))); y += h_
            texts.append(w.badge(S, tgb, tag, gold='word', align='right', valign='top', name=f'{title} tag')); tgb = Box(*texts[-1]['box'])
        else:
            rows = _words_rows(S, wb.w, name, lines, tone, title, role=name_role, gold=gold); own = _own_h(rows, has_name, name_h)
            if own > wb.h + TOL or (words_h is not None and own > words_h + TOL):
                raise LayoutError(f'wide tile "{title}": its words need {own:g} pt of height and the tile keeps {min(wb.h, words_h if words_h is not None else wb.h):g}: '
                                  f'take the tile\'s height from the grid\'s plan (tiles.tile_grid)')
            texts = _lay_words(wb, rows, has_name, name_h, 'centre')
    elif tall:
        rim = tall_rim(S, tb.w); inner = tb.inset(tall_in(S, tb.w)); room = inner
        if foot: fb, room = room.cut_bottom(foot, S.pad_s / 2)
        rows = _words_rows(S, inner.w, name, lines, tone, title, role=name_role, divider=divider, gold=gold); own = _own_h(rows, has_name, name_h)
        if words_h is not None and own > words_h + TOL:
            raise LayoutError(f'tall tile "{title}": its words need {own:g} pt and words_h keeps {words_h:g}: take words_h and name_h from the grid\'s plan')
        wb, pic = room.cut_bottom(own if words_h is None else words_h, S.pad_s / 2)
        if pic.h + TOL < tall_pic_h(S, tb.w):
            raise LayoutError(f'tall tile "{title}": {tb.w:g} by {tb.h:g} pt leaves its picture {max(0, pic.h):g} pt of height; at that width the picture\'s '
                              f'room is {tall_pic_h(S, tb.w):g} pt or more and the words never make it lower (ruling 25 (c)): take the height from the '
                              f'grid\'s plan (tiles.tile_grid(tall=True)), or tiles.tall_h()')
        texts = _lay_words(wb, rows, has_name, name_h, 'foot')
    elif low:
        rim = low_rim(S, tb.w, tb.h); inner = tb.inset(low_in(S, tb.w, tb.h))
        rows = _words_rows(S, inner.w, name, lines, tone, title, role=name_role, divider=divider, gold=gold); own = _own_h(rows, has_name, name_h)
        if words_h is not None and own > words_h + TOL:
            raise LayoutError(f'low tile "{title}": its words need {own:g} pt and words_h keeps {words_h:g}: take words_h and name_h from the grid\'s plan')
        wb, pic = inner.cut_bottom(own if words_h is None else words_h, 0)          # P2C-44: the picture stands on the name's line box
        least_ = low_least(pic_least)
        if pic.h + TOL < least_ * inner.h:
            raise LayoutError(f'low tile "{title}": {tb.w:g} by {tb.h:g} pt, its words inside the rim leave the picture {max(0, pic.h):g} pt of {inner.h:g}, '
                              f'under {least_:g} of it (ruling P2C-44{"" if pic_least is None else "; pic_least= of this screen"}): a higher tile; take the height from the grid\'s plan '
                              f'(tiles.tile_grid(name_at="under", high=)), which grows it and says so, or from tiles.low_h()')
        texts = _lay_words(wb, rows, has_name, name_h, 'foot')
    else:
        rows = _words_rows(S, inner.w, name, lines, tone, title, role=name_role, divider=divider, gold=gold); own = _own_h(rows, has_name, name_h)
        if rows or words_h:
            if words_h is not None and own > words_h + TOL:
                raise LayoutError(f'tile "{title}": its words need {own:g} pt and words_h keeps {words_h:g}: take words_h and name_h from the grid\'s plan')
            wb, pic = inner.cut_bottom(own if words_h is None else words_h, S.pad_s / 2)
            if pic.h + TOL < PIC_LEAST * inner.h:
                raise LayoutError(f'tile "{title}": {tb.w:g} by {tb.h:g} pt, its words inside the rim leave the picture {max(0, pic.h):g} pt of {inner.h:g}, '
                                  f'under {PIC_LEAST:g} of it (third corrections, point 19 (d)): a larger tile (the grid gives up a column)')
            texts = _lay_words(wb, rows, has_name, name_h, 'foot')
    if ground == 'dim':
        kids.append(el(tb.inset(r05(rim)), f'{title} ground dim', fill=f'rgba(0,0,0,{GROUND_DIM:g})',
                       cut=max(0, corner(S) - r05(rim)) or None if code else None))
    bk = body = None
    if back is not None:
        # the painting fills the picture's room to the rim (point 29; `codex_bestiary Q7`): out to the rim at every side of the room that faces it
        e_ = tb.inset(r05(rim)); x0 = e_.x if pic.x <= inner.x + TOL else pic.x; x1 = e_.x1 if pic.x1 >= inner.x1 - TOL else pic.x1
        y0 = e_.y if pic.y <= inner.y + TOL else pic.y; y1 = e_.y1 if pic.y1 >= inner.y1 - TOL else pic.y1
        bk = Box(x0, y0, x1 - x0, y1 - y0)
        kids.append(picture(bk, back, name=f'{title} painting', fit='cover', anchor=back_anchor,           # over the ground's dim: the dim is never on a picture (P2C-25 (d))
                            cut=max(0, corner(S) - r05(rim)) or None if code else None))
        pw, ph = _art_px(art); half = S.pad_s / 2
        room = Box(max(pic.x, bk.x + half), max(pic.y, bk.y + half), 0, 0)
        room = Box(room.x, room.y, min(pic.x1, bk.x1 - half) - room.x, min(pic.y1, r05(bk.y1 - stand * bk.h)) - room.y)
        if room.w < 1 or room.h < 1: raise LayoutError(f'tile "{title}": stand={stand:g} leaves the body no room over the painting\'s ground')
        k = min(room.w / pw, room.h / ph); bw = r05(pw * k); bh = r05(ph * k)
        body = Box(r05(room.cx - bw / 2), room.y1 - bh, bw, bh)
    if art:
        kids.append(picture(body or pic, art, name=f'{title} picture', fit=fit, anchor=anchor, darken=SILHOUETTE if locked == 'unknown' else None))
    chosen_p = w.kit_piece('tile.chosen') if (selected and not code) else None      # the kit switch: the painted chosen tile, its glow by the tool
    locked_p = w.kit_piece('tile.locked') if (locked and not code and not chosen_p) else None
    if selected and not chosen_p:
        kids.append(el(tb, f'{title} gold rim', stroke=RIM_GOLD, stroke_w=max(S.pt(WIDE_GOLD_W), rim) if code else band_pt(ref_w),
                       cut=corner(S) if code else None,
                       note='STAND-IN: a gold line drawn by code over the iron rim, with the tool\'s glow, stands in for '
                            f'`{w.kit_piece("tile.chosen") or "well.art.chosen"}` on a tile whose rim is drawn by code: the kit\'s chosen tile is painted in '
                            'one shape (G2R-13 point 29; K)'))
    lb = None
    if locked:
        lh = lock_h(S, tb)
        lb = Box(pic.cx - lh / 2, pic.y1 - lh, lh, lh)
        kids.append(el(lb, f'{title} padlock', icon='icon.padlock', icon_h=lh))
    if tag is not None and not wide:      # on the upper right corner of the picture's room (the Store's place for it on a tile, M53)
        texts.append(w.badge(S, pic, tag, gold='word', align='right', valign='top', name=f'{title} tag')); tgb = Box(*texts[-1]['box'])
    said = []; note = {'wide', 'tall', 'low', 'locked'} if note is True else set(note or ())
    if (wide and 'wide' in note) or (tall and 'tall' in note) or (low and 'low' in note):
        said.append(f'STAND-IN: the rim and the ground of a {"wide" if wide else "tall" if tall else "low"} tile are drawn by code in the colours of well.art, until '
                    f'well.art is painted as a nine-slice ({"fourth corrections, point 21 (a)" if wide else "ruling 25 (a)" if tall else "Part 2, store 1, as the wide tile"}; redraw order 1.13; K)')
    if locked_p:                        # the painted locked ground: the code's dim is not laid over it as well
        kids = [k for k in kids if not str(k.get('name', '')).endswith(' ground dim')]
    if locked and 'locked' in note and not locked_p:
        lp = w.kit_piece('tile.locked') or 'well.art.locked'
        said.append((f'STAND-IN for `{lp}` on a tile whose rim is drawn by code (the kit\'s locked tile is painted in one shape): ' if code else
                     f'STAND-IN for `{lp}` on a tile both chosen and locked (the kit has no piece for the two together; the chosen tile is drawn): ') +
                    ('the thing is drawn in full colour and the padlock is laid by code at its foot' if locked == 'known'
                     else 'the silhouette is the picture darkened by code, and the padlock is laid by code at its foot') +
                    ' (G2R-13 point 30; K)')
    said = ' '.join(said) or None
    if code:
        e = el(tb, f'tile {title}', role='row' if tapped else None, fill=WIDE_GROUND, stroke=WIDE_RIM, stroke_w=rim, cut=corner(S),
               effect='glow_gold_soft' if selected else None, focus=focus, children=kids + texts, note=said)
    else:
        e = el(tb, f'tile {title}', role='row' if tapped else None, part=chosen_p or locked_p or RIM, state='selected' if (selected and not chosen_p) else None,
               effect='glow_gold_soft' if chosen_p else None, focus=focus, children=kids + texts, note=said)
    e.inner, e.pic, e.lock, e.rim, e.locked, e.name_at, e.tall, e.foot = inner, pic, lb, rim, locked, name_at, tall, fb
    e.low, e.back, e.body = low, bk, body; e.tag = tgb
    return e


def pic_box(S, box, valign='center'):
    """The picture's box of a tile with no words inside, laid in `box`: for dk.art.path(id, S=S, box=...)."""
    tb = tile_box(box, valign)
    return tb.inset(tile_in(S, tb.w))


def tile_cell(S, box, art=None, **kw):
    """Gone since the third corrections, point 19 (a): it laid the name under the rim, outside it, and that is not
    one of the two ruled places. The name stays so that `w.tile_cell` reads; a call stops with the sentence."""
    raise LayoutError('tiles.tile_cell is gone: a name stands under the picture INSIDE the rim (tile(..., name_at="under")) or at the picture\'s '
                      'right on a wide tile (name_at="right"); under the rim, outside it, is not a ruled place (third corrections, point 19 (a))')


# ------------------------------------------------------------------ a grid of tiles
class TileGrid:
    """How one grid of tiles is laid; made by tile_grid(). One size of tile and one room for every name.
    .cols .rows .n .gap; .cell_w .cell_h (a cell is a tile); .tile_w .tile_h; .pic_w .pic_h (the picture's room);
    .role ('name', or None with no names); .name_lines .name_h .lines_h .words_h; .text_w (the names' room);
    .height (all rows); .name_at ('under', 'right', or None with no words); .tall; .foot_h, .foot_w, .side_w (a
    button's room and the lines' column before it); .fell (None, or why
    a grid asked tall was planned as wide tiles: ruling 25 (c2)); .low (a grid of low tiles: name_at='under' with
    high=), .high (the height asked) and .grew (None, or the sentence saying the grid's one height is more than
    was asked and why); .pic_least (None, or the low tiles' own least share: tile_grid(pic_least=)); .div_h (the
    divider's room, 0 with none)."""
    def __init__(self, S, **kw):
        self.S = S; self._noted = set()
        for k, v in kw.items(): setattr(self, k, v)

    def cells(self, box):
        """The cells, left to right then down, from the upper left corner of `box` (a Box as wide as the plan's
        width: the room on a screen, or Box(0, 0, lst.content.w, 0) in a list). The grid is .height high."""
        if abs(box.w - self.width) > 0.5 + TOL:
            raise LayoutError(f'the grid was planned for a width of {self.width:g} pt and is laid in {box.w:g}: plan it again (tiles.tile_grid)')
        return Box(box.x, box.y, box.w, 0).grid(self.cols, cell_h=self.cell_h, gap=self.gap, n=self.n)

    def rows_in(self, height):
        """How many whole rows stand in that height."""
        return max(0, int((height + self.gap + TOL) // (self.cell_h + self.gap)))

    def height_of(self, rows):
        return r05(rows * self.cell_h + max(0, rows - 1) * self.gap)

    def tile(self, cell, art=None, *, name=None, lines=(), selected=False, focus=False, locked=None, label=None, fit='contain', anchor=None,
             back=None, stand=None, back_anchor=None, tag=None):
        """One tile of the grid in its cell, with the grid's own name place and room, ground and tone. Only the
        first locked tile of each kind, and the first wide tile, carry the STAND-IN sentence.
        tag: the words of the tag the tile carries now at its upper right corner (item K); the plan was given it
        for this tile (tile_grid(tags=)), so a wide row's height is the same with the tag and without. .tag on
        the tile is the tag's box."""
        note = set()
        if locked and locked not in self._noted: note.add('locked'); self._noted.add(locked)
        if self.name_at == 'right' and 'wide' not in self._noted: note.add('wide'); self._noted.add('wide')
        if self.tall and 'tall' not in self._noted: note.add('tall'); self._noted.add('tall')
        if self.low and 'low' not in self._noted: note.add('low'); self._noted.add('low')
        if (name is not None or _lines(lines)) and self.name_at is None:
            raise LayoutError('this grid was planned with no words: plan it with every name and line of the grid and name_at= (tiles.tile_grid)')
        return tile(self.S, Box(cell.x + (cell.w - self.tile_w) / 2, cell.y, self.tile_w, self.tile_h), art,
                    name=name, lines=lines, name_at=self.name_at, words_h=self.words_h if self.name_at else None,
                    name_h=self.name_h if (name is not None and self.name_at) else None,
                    selected=selected, focus=focus, locked=locked, ground=self.ground if locked else None,
                    tone=self.tone, tapped=self.tapped, fit=fit, anchor=anchor, label=label, note=note, tall=self.tall, foot=self.foot_h or None,
                    foot_w=self.foot_w if self.name_at == 'right' else None, side_w=self.side_w if (self.name_at == 'right' and self.foot_h) else None,
                    low=self.low, divider=bool(self.div_h), name_role=self.role, back=back, stand=stand, back_anchor=back_anchor,
                    pic_least=getattr(self, 'pic_least', None), tag=tag)


def tile_grid(S, width, n=None, *, cols=None, least=None, most=None, names=None, lines=None, name_at=None, high=None, tone=None,
              gap=None, ground=None, tapped=True, tall=False, foot=None, foot_w=None, divider=False, name_role=None, pic_least=None, tags=None):
    """Plan one grid of picture tiles across `width`. Ask it once per grid, with every name of the grid.
    n: how many tiles (left out: as many as names). cols: the columns, fixed; or least (and most): as many columns
    as give a tile `least` pt wide or more.
    names: the name of each tile, words or None (a tile with no name: an unknown thing); left out, no names.
    lines: for each tile, the lines under its name (w.L or words, `small`), or None.
    name_at: needed where the grid has names or lines, the writer's, read from its painting (third corrections,
    point 19 (a); the library does not guess): 'under' the picture inside the rim, or at the picture's 'right' on
    a wide tile. high (name_at='right'): the wide tile's height where the painting gives it; the tile is never
    lower than its words ask, nor than S.row_min where it is tapped (fourth corrections, 21 (c)).
    tall=True (with name_at='under'; ruling 25): tall tiles, the picture over the words inside a rim drawn by
    code; one height for the grid, the tallest tile's; high= may raise it, never lower it; foot=: pt of room at
    each tile's foot for a thing the writer lays (a button; not counted with the words). The columns of a tall
    grid are never fewer than asked: where a single word of a name or a line does not hold in the tile's width
    the plan comes back as WIDE tiles in two columns, or in one (25 (c2), (f)); read .name_at, .tall, .cols and
    .fell from the plan and lay with plan.cells() and plan.tile() as ever.
    tags (the lead, Dec 1, 8:55 PM MT, item K): for each tile the words of the tag it MAY carry at its upper right
    corner (K('menu.main.new')), or None. Give it for every tile that can carry the tag, shown now or not: on wide
    tiles (name_at='right') the grid's one row is as high as the tallest tile with its tag, so a row does not change
    its height when the tag leaves (the Store writer's ask, 9:15 PM MT); on every other tile the tag stands on the
    picture's corner and nothing is counted for it. Draw it with
    plan.tile(..., tag=) on the tiles that carry it now. .tag_grew: None, or the sentence where words that do not break
    beside a tag made the row grow until they stand under it.
    foot_w (with foot=): the button's width. A tall grid with a button whose word does not hold falls straight
    to wide tiles in ONE column, each with the button's room at its trailing end (25 (e)); the plan needs foot_w
    for that. A wide grid may ask the same itself: name_at='right', cols=1, foot=, foot_w=. In more columns a
    wide tile takes no button and stops.
    The name (G2R-13a point 4): every name in `name` on one or two lines (one more at a larger Text size, as
    every line of the library), and every tile keeps the same room for it: two lines where any name of the grid
    needs two. No size is chosen and no name is shrunk. Where the names' room does not hold a word that cannot
    break, or a name needs more lines than it may take, or (name_at='under') the words leave the picture under
    half of the room inside the rim (point 19 (d)): a grid with free columns gives one up (as w.grid_cols does,
    T1 (2)); a grid with cols= fixed stops, and the writer reports it.
    high with name_at='under' and no tall (Part 2, `store 1`): LOW tiles, each as wide as its cell and `high` or
    more, rim and ground by code as the wide tile's. Where the words under the picture would leave it under 0.48
    of the room inside the rim (ruling P2C-44; no gap between them), or `high` is under S.row_min on a tapped tile, the grid's one height
    grows: read .tile_h (.cell_h) and .grew (the sentence; None where `high` holds) and report it.
    pic_least= (low tiles only; P2C-102 (e), P2C-103 (e)): that share in place of 0.48 where a ruling gives this
    screen its own (the Store's Dyes on the computer, 0.43). The module names its number with the ruling beside
    it. The plan keeps it (.pic_least) and plan.tile() lays every tile with it.
    divider=True (name_at='under'): a rule with a diamond between each name and the first line under it; its
    room (5.5 pt; P2C-25 (a)) is counted with the words on every tile of the grid.
    name_role: the role of the grid's names, 'name' (the default) or 'small' (`small` Bold; Part 2, P2-49).
    The names are cream and the chosen or focused tile's is gold (P2C-25 (c)); the plan keeps the room of both.
    ground ('dim': on the locked tiles), tone, tapped: the same for every tile of the grid (see tile()).
    Returns a TileGrid: cut the room with .height or .cell_h, lay with .cells(box) and .tile(cell, ...)."""
    if name_at is not None and name_at not in NAME_AT: raise LayoutError(f'name_at is one of {NAME_AT}, not {name_at!r}')
    if ground not in GROUNDS: raise LayoutError(f'ground is one of {GROUNDS}, not {ground!r}')
    names = list(names) if names is not None else []
    lines = list(lines) if lines is not None else []; tags = list(tags) if tags is not None else []
    if n is None: n = len(names)
    if n < 1: raise LayoutError('tile_grid: say how many tiles (n=) or give their names')
    if len(names) > n or len(lines) > n: raise LayoutError(f'tile_grid: {max(len(names), len(lines))} names or lines for {n} tiles')
    has_names = any(x is not None for x in names); has_words = has_names or any(_lines(ls) for ls in lines)
    if has_words and name_at is None:
        raise LayoutError('tile_grid: a grid with names or lines: say where they stand, name_at="under" (under the picture, inside the rim) or "right" '
                          '(at the picture\'s right on a wide tile). The place is the writer\'s, read from its painting, one for the whole grid; '
                          'the library does not guess it (third corrections, point 19 (a))')
    if not has_words: name_at = None
    tall = bool(tall)
    if tall and name_at != 'under':
        raise LayoutError('tile_grid: tall=True is the tile with its words under the picture, higher than the well\'s own shape (ruling 25): it needs words and name_at="under"')
    if foot and not tall:
        if name_at != 'right':
            raise LayoutError('tile_grid: foot= is the room at the foot of a TALL tile (tall=True, name_at="under"), or the room for a button on wide '
                              'tiles in one column (name_at="right", cols=1, foot_w=); a tile on well.art keeps none (ruling 25)')
        if cols != 1: raise LayoutError('tile_grid: a wide tile takes a button only in a grid of ONE column (cols=1); in two columns it takes none (ruling 25 (e))')
        if not foot_w: raise LayoutError('tile_grid: a wide tile with a button: say the button\'s width, foot_w= (ruling 25 (e))')
    if any(t is not None for t in tags):
        if len(tags) > n: raise LayoutError(f'tile_grid: {len(tags)} tags for {n} tiles')
        if name_at == 'right' and foot:
            raise LayoutError('tile_grid: a wide tile with a button takes no tag: the button stands in its upper right corner; report it to the lead')
    else: tags = []
    if high is not None and name_at is None:
        raise LayoutError('tile_grid: high= is the height of a wide tile (name_at="right"), of a tall one (tall=True) or of a low one (name_at="under"); '
                          'a grid with no words is tiles on well.art, which has the well\'s own shape')
    if divider and name_at != 'under':
        raise LayoutError('tile_grid: divider=True is the rule with a diamond between the name and the line under it on tiles with their words under '
                          'the picture (name_at="under")')
    name_role = _role(name_role); name_style(tone, name_role)
    wide = name_at == 'right'; foot = foot or 0; side_w = 0; low = name_at == 'under' and high is not None and not tall; grew = None; tag_grew = None
    if pic_least is not None and not low:
        raise LayoutError('tile_grid: pic_least= is the low tiles\' (name_at="under" with high=, no tall; P2C-103 (e)); no other grid takes it')
    least_ = low_least(pic_least)
    dh = div_h(S) if (divider and has_names and any(x is not None and _lines(ls) for x, ls in zip(names, lines))) else 0
    gap = S.gap if gap is None else gap
    fixed = cols is not None
    if not fixed:
        if not least: raise LayoutError('tile_grid: give cols=, or least= (the least width of a tile in pt)')
        cols = max(1, int((width + gap + TOL) // (least + gap)))
        if most: cols = min(cols, most)
    role = name_role if has_names else None; cap = name_cap(S, name_role)

    def lines_h_in(text_w): return max([sum(ln.h(S, text_w) for ln in _lines(ls)) for ls in lines] or [0])

    def lines_in(text_w):
        """Why a line under a name does not hold in that room ('' where every one does)."""
        for ls in lines:
            for ln in _lines(ls):
                if not ln.word_fits(S, text_w): return f'a word of the line "{ln.w.text}" is wider than {text_w:g} pt at `{ln.role}`'
                if ln.need(S, text_w) > ln.cap(S): return f'the line "{ln.w.text}" needs {ln.need(S, text_w)} lines in {text_w:g} pt at `{ln.role}` and may take {ln.cap(S)}'
        return ''

    def words_fit(text_w):
        """True where every single word of every name and line holds in that room."""
        return (not has_names or grid_name_fits(S, names, text_w, tone, name_role)) and all(ln.word_fits(S, text_w) for ls in lines for ln in _lines(ls))

    def names_in(text_w):
        """(lines the names need, why not) in that room."""
        k, why = _names_in(text_w)
        return k, (why or lines_in(text_w))

    def _names_in(text_w):
        if not has_names: return 0, ''
        if not grid_name_fits(S, names, text_w, tone, name_role): return 0, f'a word of a name is wider than {text_w:g} pt at `{role}`'
        k = grid_name_lines(S, names, text_w, tone, name_role)
        return k, (f'a name needs {k} lines in {text_w:g} pt at `{role}` and may take {cap}' if k > cap else '')

    while True:
        cell_w = min(b.w for b in Box(0, 0, width, 1).across(cols, gap))
        tw = cell_w; why = ''; nl = 0; name_h = lines_h = words_h = 0
        if tall:
            inset = tall_in(S, tw); pic_w = text_w = tw - 2 * inset
            if text_w <= 0: raise LayoutError(f'tile_grid: {cols} columns across {width:g} pt leave a tile {tw:g} pt wide')
            nl, why = names_in(text_w)
            if why and words_fit(text_w):
                raise LayoutError(f'tile_grid: {cols} tall tiles across {width:g} pt: {why}. Every word holds, so the grid does not take the wide tile '
                                  f'(ruling 25 (f)): fewer words, or report it to the lead')
            if why:                 # ruling 25 (c2), (f): a column is given up only for a word, and then the grid is wide tiles in two columns, or one
                if foot and not foot_w:
                    raise LayoutError(f'tile_grid: {cols} tall tiles across {width:g} pt: {why}. With a button the grid takes the wide tile in one column '
                                      f'(ruling 25 (e)): say the button\'s width, foot_w=')
                last = None
                for c2 in ((1,) if foot else (2, 1)):
                    try:
                        p = tile_grid(S, width, n, cols=c2, names=names if has_names else None, lines=lines, name_at='right', tone=tone, gap=gap,
                                      ground=ground, tapped=tapped, foot=foot or None, foot_w=foot_w if foot else None, name_role=name_role,
                                      tags=(tags or None) if not foot else None)
                        p.fell = (f'{cols} tall tiles across {width:g} pt: {why}; wide tiles in {c2} column{"s" if c2 > 1 else ""} (ruling 25 (c2))'
                                  + ('; a wide tile draws no divider' if dh else ''))
                        return p
                    except LayoutError as e: last = e
                raise LayoutError(f'tile_grid: {cols} tall tiles across {width:g} pt: {why}; and as wide tiles (ruling 25 (c2)): {last}')
            name_h = S.line_h(role, nl) if has_names else 0; lines_h = lines_h_in(text_w); words_h = r05(name_h + dh + lines_h)
            own = tall_h(S, tw, words_h, foot)                      # as high as its picture and its words ask: one height, the tallest tile's
            if high is not None and high + TOL < own:
                raise LayoutError(f'tile_grid: high={high:g} is lower than the {own:g} pt the picture and the words of a tall tile {tw:g} pt wide ask; '
                                  f'high= may raise a tall tile, never lower it (ruling 25 (b))')
            th = r05(max(own, high or 0, S.row_min if tapped else 0)); inner_h = th - 2 * inset
            pic_h = inner_h - (words_h + S.pad_s / 2) - ((foot + S.pad_s / 2) if foot else 0)
        elif low:                   # Part 2, `store 1`: as wide as its cell, `high` or more; 19 (d) is kept by growing the grid's one height
            th0 = th = r05(max(high, S.row_min if tapped else 0)); grew = None
            for _ in range(40):         # a higher tile has a wider rim line and less room for its words: until both stand
                inset = low_in(S, tw, th); pic_w = text_w = tw - 2 * inset
                if text_w <= 0: raise LayoutError(f'tile_grid: {cols} columns across {width:g} pt leave a tile {tw:g} pt wide')
                nl, why = names_in(text_w)
                if why: break
                name_h = S.line_h(role, nl) if has_names else 0; lines_h = lines_h_in(text_w); words_h = r05(name_h + dh + lines_h)
                own = low_h(S, tw, words_h, th, pic_least)
                if own <= th + TOL: break
                th = own
            else:
                why = f'a low tile {tw:g} pt wide does not come to a height that holds its words'
            if not why:
                inner_h = th - 2 * inset; pic_h = inner_h - words_h
                if th > high + TOL:
                    grew = (f'the low tiles were asked {high:g} pt high and are {th:g}: ' +
                            (f'{words_h:g} pt of words under the picture would leave it under {least_:g} of the room inside the rim '
                             f'(ruling P2C-44{"" if pic_least is None else "; pic_least= of this screen"})' if th > th0 + TOL else f'a tapped tile is never under S.row_min, {S.row_min:g}'))
        elif not wide:
            th = tile_h(tw); inset = tile_in(S, tw); inner_h = th - 2 * inset; pic_w = text_w = tw - 2 * inset; pic_h = inner_h
            if text_w <= 0: raise LayoutError(f'tile_grid: {cols} columns across {width:g} pt leave a tile {tw:g} pt wide')
            if has_words:
                nl, why = names_in(text_w)
                if not why:
                    name_h = S.line_h(role, nl) if has_names else 0; lines_h = lines_h_in(text_w); words_h = r05(name_h + dh + lines_h)
                    pic_h = inner_h - (words_h + S.pad_s / 2)
                    if pic_h + TOL < PIC_LEAST * inner_h:
                        why = (f'a tile {tw:g} by {th:g} pt with {words_h:g} pt of words under its picture leaves the picture {max(0, pic_h):g} pt '
                               f'of {inner_h:g}, under {PIC_LEAST:g} of the room inside the rim (third corrections, point 19 (d))')
        elif foot:                  # ruling 25 (e): wide tiles in one column, the button's room at the trailing end
            heads = [_head_side(has_names, ls)[0] for ls in lines]; sides = [_head_side(has_names, ls)[1] for ls in lines]
            side_w = max([ln.width(S) for ls in sides for ln in ls] or [0]); side_h = max([sum(ln.h(S, side_w) for ln in ls) for ls in sides] or [0])
            nl = 1 if has_names else 0; th = r05(max(high or 0, S.row_min if tapped else 0, S.pt(LOCK_MIN)))
            for _ in range(40):
                inset = wide_rim(S, th); inner_h = th - 2 * inset
                if inner_h + TOL < max(foot, S.row_min): th = r05(max(foot, S.row_min) + 2 * inset + 0.249); continue      # the button's tap room
                pic_w = pic_h = inner_h; text_w = tw - 2 * inset - pic_w - S.pad_s - (foot_w + S.pad_s) - ((side_w + S.pad_s) if side_w else 0)
                if text_w < 1: why = f'a wide tile {tw:g} by {th:g} pt leaves its name no room between the picture and the button'; break
                k, why = _names_in(text_w)
                for ls in heads:
                    for ln in ls:
                        if why: break
                        if not ln.word_fits(S, text_w): why = f'a word of the line "{ln.w.text}" is wider than {text_w:g} pt at `{ln.role}`'
                        elif ln.need(S, text_w) > ln.cap(S): why = f'the line "{ln.w.text}" needs {ln.need(S, text_w)} lines in {text_w:g} pt at `{ln.role}` and may take {ln.cap(S)}'
                if why: break
                nl = max(nl, k); name_h = S.line_h(role, nl) if has_names else 0
                lines_h = max([sum(ln.h(S, text_w) for ln in ls) for ls in heads] or [0]); words_h = r05(max(name_h + lines_h, side_h))
                if words_h <= inner_h + TOL and k <= nl: break
                th = r05(th + max(0.5, words_h - inner_h) + 0.249)
            else:
                why = f'a wide tile {tw:g} pt wide does not come to a height that holds its words'
        else:
            nl = 1 if has_names else 0; th = r05(max(high or 0, S.row_min if tapped else 0, S.pt(LOCK_MIN)))       # 21 (c): never under the floor of a tapped thing
            for _ in range(40):         # the tile grows until its words stand at the picture's right; a taller tile has a larger picture and less room for them
                inset = wide_rim(S, th); inner_h = th - 2 * inset; pic_w = pic_h = inner_h; text_w = tw - 2 * inset - pic_w - S.pad_s      # wide_boxes()
                if text_w < 1: why = f'a wide tile {tw:g} by {th:g} pt leaves its words no room at the picture\'s right'; break
                k, why = names_in(text_w)
                if why: break
                nl = max(nl, k); name_h = S.line_h(role, nl) if has_names else 0; lines_h = lines_h_in(text_w); words_h = r05(name_h + lines_h)
                if tags:            # item K: a tile that may carry a tag is counted with it; its name yields (breaks) and the grid's one row grows
                    tb_ = Box(0, 0, tw, th); nm_h = name_h; own_ = words_h; lift = 0.0
                    for _p in (0, 1):       # the grid's name room first (the tallest name, a tagged one beside its tag), then every tile's words in it
                        for i_, t_ in enumerate(tags):
                            if t_ is None or why: continue
                            nm_ = names[i_] if i_ < len(names) else None; ls_ = lines[i_] if i_ < len(lines) else None
                            _tg, rows_, o_, why, lift = _wide_tag(S, tb_, nm_, ls_, tone, 'a tile', name_role, False, nm_h if _p else None, t_)
                            if why: why = f'a wide tile {tw:g} by {th:g} pt with its tag: {why}'; break
                            if _p: own_ = max(own_, o_)
                            elif nm_ is not None: nm_h = max(nm_h, rows_[0][0])
                    if why and lift > TOL and th < 4 * max(S.row_min, high or 0):      # the words do not break beside the tag: the row grows until they stand under it
                        tag_grew = why; why = ''; th = r05(th + 2 * lift + 0.249); continue
                    if why: break
                    name_h = nm_h; words_h = r05(max(own_, name_h + lines_h))
                if words_h <= inner_h + TOL and k <= nl: break
                th = r05(th + max(0.5, words_h - inner_h) + 0.249)
            else:
                why = f'a wide tile {tw:g} pt wide does not come to a height that holds its words'
            if why and tag_grew: why = f'{tag_grew}; and a row grown until the words stand under the tag does not hold either ({why})'
            if why: tag_grew = None
        if not why: break
        if fixed or cols == 1:
            raise LayoutError(f'tile_grid: {cols} columns across {width:g} pt: {why}. One size of name and none shrunk to '
                              f'its cell (G2R-13a point 4): fewer columns, or report it to the lead')
        cols -= 1
    rows = (n + cols - 1) // cols
    return TileGrid(S, width=width, n=n, cols=cols, rows=rows, gap=gap, cell_w=cell_w, cell_h=th, tile_w=tw, tile_h=th,
                    pic_w=pic_w, pic_h=pic_h, role=role, name_lines=nl, name_h=name_h, lines_h=lines_h, words_h=words_h,
                    text_w=text_w, name_at=name_at, tone=tone, ground=ground, tapped=tapped, tall=tall, low=low, high=high, grew=grew, pic_least=pic_least if low else None, div_h=dh, foot_h=foot, foot_w=foot_w if (foot and wide) else None, side_w=side_w if (foot and wide) else None, fell=None, tags=tags, tag_grew=tag_grew,
                    height=r05(rows * th + (rows - 1) * gap))


def table():
    """The tile's own numbers per shape, for the README."""
    from . import shapes
    wd, ht, reach, band = _piece()
    out = [f'{RIM}: {wd} by {ht} px; the rim reaches {reach} px in, its light band {band} px',
           '| shape | tile | rim pt | gold line pt | edge to picture pt | picture | padlock | wide tile at S.row_min: height, rim line, picture |',
           '|---|---|---|---|---|---|---|---|']
    for S in shapes.all_shapes():
        tw = S.pt(110); tb = Box(0, 0, tw, tile_h(tw)); i = tile_in(S, tw); wi = wide_rim(S, S.row_min)
        out.append(f'| {S.name} | {tb.w:g} by {tb.h:g} | {rim_pt(tw):.1f} | {band_pt(tw):g} | {i:g} | {tb.w - 2 * i:g} by {tb.h - 2 * i:g} | {lock_h(S, tb):g} | '
                   f'{S.row_min:g}, {wi:g}, {S.row_min - 2 * wi:g} square |')
    return '\n'.join(out)


from . import widgets as w      # noqa: E402  (at the foot: see the note at the imports)

if __name__ == '__main__':
    print(table())
