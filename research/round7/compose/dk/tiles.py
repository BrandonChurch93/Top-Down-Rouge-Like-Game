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

Nothing here draws a picture or reads art from git: a tile takes the path the writer got from dk.art.
"""
import json
import math
import os

from .box import Box, r05
from .el import LayoutError, TOL, el, group, need, picture, words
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
LOCKED = ('known', 'unknown')   # point 30
NAME_AT = ('under', 'right')    # point 19 (a): under the picture inside the rim, or at the picture's right on a wide tile. The writer's
WIDE_RIM = '#585051'            # MEASURED on well.art (Nov 30): the median of its light iron band, rgb 88, 80, 81. The wide tile's rim by code
WIDE_GOLD_W = 2                 # fourth corrections, 21 (a): the gold line of the chosen wide tile, about 2 pt
WIDE_CORNER = 3                 # 21 (a), 25 (d): the code-drawn tile's corners are cut about 3 pt; drawn with the composer's `cut` key
TALL_SHAPE = RIM_PX[1] / RIM_PX[0]   # ruling 25 (a): the tall tile's picture room keeps the well's proportion (540 by 564)
WIDE_GROUND = '#272221'         # MEASURED on well.art: the median of its ground, rgb 39, 34, 33. The wide tile's ground by code
NAME_ROLE = 'name'              # G2R-13a point 4: the one size of a name (no `name_s`); its number is shapes.py's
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
def name_style(tone=None):
    """The style of a tile's name on the well's dark ground: gold, or tone='plain' for cream (as w.card's name)."""
    from .el import style_for
    return style_for('name', 'dark', tone)


def _name(x, tone=None):
    return w.L(x.w if isinstance(x, w.L) else x, NAME_ROLE, lines=NAME_LINES, style=name_style(tone))


def grid_name_fits(S, names, width, tone=None):
    """True where `width` holds the longest word that cannot break of every name, at `name`."""
    return all(_name(x, tone).word_fits(S, width) for x in names if x is not None)


def grid_name_lines(S, names, width, tone=None):
    """The most lines any name of the grid needs in that width at `name` (0 with no names): the lines every
    cell of the grid keeps for its name."""
    return max([_name(x, tone).need(S, width) for x in names if x is not None] or [0])


def name_cap(S):
    """The most lines a name may take: two, and more at a larger Text size as every line of the library (T1 (2))."""
    return math.ceil(NAME_LINES * S.text_scale) if S.scales(NAME_ROLE) else NAME_LINES


def _lines(lines):
    return [x if isinstance(x, w.L) else w.L(x, 'small') for x in (lines or ()) if x is not None]


def _words_rows(S, width, name, lines, tone, title, align='center'):
    """(height, maker) for a tile's name and the lines under it, in `width`."""
    rows = []
    if name is not None:
        nm = _name(name, tone)
        if not nm.word_fits(S, width) or nm.need(S, width) > nm.cap(S):
            raise LayoutError(f'tile "{title}": its name does not stand in {width:g} pt at `{NAME_ROLE}` on {nm.cap(S)} lines, and no name is '
                              f'shrunk to its cell (G2R-13a point 4): plan the grid with every name (tiles.tile_grid(names=...))')
        rows.append([nm.h(S, width), lambda b, valign: nm.make(S, b, align=align, valign=valign, name=f'{title} name')])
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


def corner(S):
    """The corner of a code-drawn tile in pt, drawn with the composer's `cut` key: the corner cut at 45 degrees (ruling 25 (d);
    the key was released at 12:22 AM MT, Dec 1, 2026). The tile, its ground dim, its chosen line and, by the tool, its focus
    ring take it. Never `radius` on the same element (a MISS of the tool)."""
    return S.pt(WIDE_CORNER)


def wide_boxes(S, tb):
    """(the room inside the rim, the picture's square at the leading edge, the words' room) of a wide tile `tb`."""
    inner = tb.inset(wide_rim(S, tb.h)); pic, rest = inner.cut_left(min(inner.h, inner.w))
    return inner, pic, rest.inset(S.pad_s / 2, 0)


# ------------------------------------------------------------------ the tile
def tile(S, box, art=None, *, name=None, lines=(), name_at=None, words_h=None, name_h=None, selected=False, focus=False,
         locked=None, ground=None, tone=None, tapped=True, fit='contain', anchor=None, valign='center', label=None, note=True,
         tall=False, foot=None, foot_w=None, side_w=None):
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
    tapped: the tile is a control (role `row`, S.row_min high or more). fit, anchor: the picture's (`contain`).
    label: its name in the measures where it has no name. note: False, no STAND-IN sentence for the locked look or
    the code-drawn rim on this tile; or which of ('locked', 'wide', 'tall') to say (a plan says each on the first tile of its kind).
    .b the rim's box, .inner the room inside the rim less half of S.pad_s, .pic the picture's box, .lock the
    padlock's box (or None), .rim the rim's reach in pt, .locked, .name_at, .tall, .foot (a Box or None)."""
    if locked not in (None,) + LOCKED:
        raise LayoutError(f'locked is None, "known" (full colour and the padlock) or "unknown" (the silhouette and the padlock), not {locked!r} (G2R-13 point 30)')
    if ground not in GROUNDS: raise LayoutError(f'ground is one of {GROUNDS}, not {ground!r}')
    if ground == 'dim' and not locked: raise LayoutError('ground="dim" is the light dim of a LOCKED tile\'s ground (G2R-13 point 30; third corrections, point 19 (c))')
    has_name = name is not None; has_words = has_name or bool(_lines(lines))
    if name_at is not None and name_at not in NAME_AT: raise LayoutError(f'name_at is one of {NAME_AT}, not {name_at!r}')
    if has_words and name_at is None:
        raise LayoutError('a tile with words: say where they stand, name_at="under" (under the picture, inside the rim) or "right" (at the picture\'s '
                          'right on a wide tile). The place is the writer\'s, read from its painting; the library does not guess it (third corrections, point 19 (a))')
    wide = name_at == 'right'; tall = bool(tall); fb = None
    if tall and not (name_at == 'under' and has_words):
        raise LayoutError('tall=True is the tile with its words under the picture, higher than the well\'s own shape (ruling 25): it needs words and name_at="under"')
    if foot and not (tall or (wide and foot_w)):
        raise LayoutError('foot= is the room at the foot of a TALL tile (tall=True, name_at="under"), or with foot_w= the room for a button at the '
                          'trailing end of a wide tile in a grid of one column (ruling 25 (e))')
    title = label or (words(name.w if isinstance(name, w.L) else name).text if has_name else 'tile')
    if wide:
        tb = Box(box.x, box.y, box.w, box.h); ref_w = tile_w(tb.h)
    elif tall:
        tb = Box(box.x, box.y, box.w, box.h); ref_w = tb.w
    else:
        tb = tile_box(box, valign); ref_w = tb.w
    if tapped: need(S, tb, f'tapped tile "{title}"', h=S.row_min)          # the floor of a tapped thing (rules.json `row.h`; fourth corrections, 21 (c) and (f))
    rim = rim_pt(ref_w); inner = tb.inset(tile_in(S, ref_w)); pic = inner; kids = []; texts = []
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
        rows = _words_rows(S, wb.w, name, head, tone, title); own = _own_h(rows, has_name, name_h)
        srows = _words_rows(S, sb.w, None, side, tone, f'{title} trailing') if sw else []
        if max(own, sum(h for h, _ in srows)) > inner.h + TOL:
            raise LayoutError(f'wide tile "{title}": its words need {max(own, sum(h for h, _ in srows)):g} pt of height and the tile keeps {inner.h:g}: '
                              f'take the tile\'s height from the grid\'s plan (tiles.tile_grid)')
        texts = _lay_words(wb, rows, has_name, name_h, 'centre') + (_lay_words(sb, srows, False, None, 'centre') if sw else [])
    elif wide:
        rim = wide_rim(S, tb.h); inner, pic, wb = wide_boxes(S, tb)
        if wb.w < 1: raise LayoutError(f'wide tile "{title}": {tb.w:g} by {tb.h:g} pt leaves its words no room at the picture\'s right: a wider tile')
        rows = _words_rows(S, wb.w, name, lines, tone, title); own = _own_h(rows, has_name, name_h)
        if own > wb.h + TOL or (words_h is not None and own > words_h + TOL):
            raise LayoutError(f'wide tile "{title}": its words need {own:g} pt of height and the tile keeps {min(wb.h, words_h if words_h is not None else wb.h):g}: '
                              f'take the tile\'s height from the grid\'s plan (tiles.tile_grid)')
        texts = _lay_words(wb, rows, has_name, name_h, 'centre')
    elif tall:
        rim = tall_rim(S, tb.w); inner = tb.inset(tall_in(S, tb.w)); room = inner
        if foot: fb, room = room.cut_bottom(foot, S.pad_s / 2)
        rows = _words_rows(S, inner.w, name, lines, tone, title); own = _own_h(rows, has_name, name_h)
        if words_h is not None and own > words_h + TOL:
            raise LayoutError(f'tall tile "{title}": its words need {own:g} pt and words_h keeps {words_h:g}: take words_h and name_h from the grid\'s plan')
        wb, pic = room.cut_bottom(own if words_h is None else words_h, S.pad_s / 2)
        if pic.h + TOL < tall_pic_h(S, tb.w):
            raise LayoutError(f'tall tile "{title}": {tb.w:g} by {tb.h:g} pt leaves its picture {max(0, pic.h):g} pt of height; at that width the picture\'s '
                              f'room is {tall_pic_h(S, tb.w):g} pt or more and the words never make it lower (ruling 25 (c)): take the height from the '
                              f'grid\'s plan (tiles.tile_grid(tall=True)), or tiles.tall_h()')
        texts = _lay_words(wb, rows, has_name, name_h, 'foot')
    else:
        rows = _words_rows(S, inner.w, name, lines, tone, title); own = _own_h(rows, has_name, name_h)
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
                       cut=max(0, corner(S) - r05(rim)) or None if (wide or tall) else None))
    if art:
        kids.append(picture(pic, art, name=f'{title} picture', fit=fit, anchor=anchor, darken=SILHOUETTE if locked == 'unknown' else None))
    if selected:
        kids.append(el(tb, f'{title} gold rim', stroke=RIM_GOLD, stroke_w=max(S.pt(WIDE_GOLD_W), rim) if (wide or tall) else band_pt(ref_w),
                       cut=corner(S) if (wide or tall) else None,
                       note='STAND-IN: a gold line drawn by code over the iron rim, with the tool\'s glow; '
                            'the kit has no selected picture tile (G2R-13 point 29; K)'))
    lb = None
    if locked:
        lh = lock_h(S, tb)
        lb = Box(pic.cx - lh / 2, pic.y1 - lh, lh, lh)
        kids.append(el(lb, f'{title} padlock', icon='icon.padlock', icon_h=lh))
    said = []; note = {'wide', 'tall', 'locked'} if note is True else set(note or ())
    if (wide and 'wide' in note) or (tall and 'tall' in note):
        said.append(f'STAND-IN: the rim and the ground of a {"wide" if wide else "tall"} tile are drawn by code in the colours of well.art, until '
                    f'well.art is painted as a nine-slice ({"fourth corrections, point 21 (a)" if wide else "ruling 25 (a)"}; redraw order 1.13; K)')
    if locked and 'locked' in note:
        said.append('STAND-IN: the kit has no locked picture tile; ' +
                    ('the thing is drawn in full colour and the padlock is laid by code at its foot' if locked == 'known'
                     else 'the silhouette is the picture darkened by code, and the padlock is laid by code at its foot') +
                    ' (G2R-13 point 30; K)')
    said = ' '.join(said) or None
    if wide or tall:
        e = el(tb, f'tile {title}', role='row' if tapped else None, fill=WIDE_GROUND, stroke=WIDE_RIM, stroke_w=rim, cut=corner(S),
               effect='glow_gold_soft' if selected else None, focus=focus, children=kids + texts, note=said)
    else:
        e = el(tb, f'tile {title}', role='row' if tapped else None, part=RIM, state='selected' if selected else None,
               focus=focus, children=kids + texts, note=said)
    e.inner, e.pic, e.lock, e.rim, e.locked, e.name_at, e.tall, e.foot = inner, pic, lb, rim, locked, name_at, tall, fb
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
    a grid asked tall was planned as wide tiles: ruling 25 (c2))."""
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

    def tile(self, cell, art=None, *, name=None, lines=(), selected=False, focus=False, locked=None, label=None, fit='contain', anchor=None):
        """One tile of the grid in its cell, with the grid's own name place and room, ground and tone. Only the
        first locked tile of each kind, and the first wide tile, carry the STAND-IN sentence."""
        note = set()
        if locked and locked not in self._noted: note.add('locked'); self._noted.add(locked)
        if self.name_at == 'right' and 'wide' not in self._noted: note.add('wide'); self._noted.add('wide')
        if self.tall and 'tall' not in self._noted: note.add('tall'); self._noted.add('tall')
        if (name is not None or _lines(lines)) and self.name_at is None:
            raise LayoutError('this grid was planned with no words: plan it with every name and line of the grid and name_at= (tiles.tile_grid)')
        return tile(self.S, Box(cell.x + (cell.w - self.tile_w) / 2, cell.y, self.tile_w, self.tile_h), art,
                    name=name, lines=lines, name_at=self.name_at, words_h=self.words_h if self.name_at else None,
                    name_h=self.name_h if (name is not None and self.name_at) else None,
                    selected=selected, focus=focus, locked=locked, ground=self.ground if locked else None,
                    tone=self.tone, tapped=self.tapped, fit=fit, anchor=anchor, label=label, note=note, tall=self.tall, foot=self.foot_h or None,
                    foot_w=self.foot_w if self.name_at == 'right' else None, side_w=self.side_w if (self.name_at == 'right' and self.foot_h) else None)


def tile_grid(S, width, n=None, *, cols=None, least=None, most=None, names=None, lines=None, name_at=None, high=None, tone=None,
              gap=None, ground=None, tapped=True, tall=False, foot=None, foot_w=None):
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
    ground ('dim': on the locked tiles), tone, tapped: the same for every tile of the grid (see tile()).
    Returns a TileGrid: cut the room with .height or .cell_h, lay with .cells(box) and .tile(cell, ...)."""
    if name_at is not None and name_at not in NAME_AT: raise LayoutError(f'name_at is one of {NAME_AT}, not {name_at!r}')
    if ground not in GROUNDS: raise LayoutError(f'ground is one of {GROUNDS}, not {ground!r}')
    names = list(names) if names is not None else []
    lines = list(lines) if lines is not None else []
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
    if high is not None and not (name_at == 'right' or tall):
        raise LayoutError('tile_grid: high= is the height of a wide tile (name_at="right") or of a tall one (tall=True); a tile on well.art has the well\'s own shape')
    wide = name_at == 'right'; foot = foot or 0; side_w = 0
    gap = S.gap if gap is None else gap
    fixed = cols is not None
    if not fixed:
        if not least: raise LayoutError('tile_grid: give cols=, or least= (the least width of a tile in pt)')
        cols = max(1, int((width + gap + TOL) // (least + gap)))
        if most: cols = min(cols, most)
    role = NAME_ROLE if has_names else None; cap = name_cap(S)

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
        return (not has_names or grid_name_fits(S, names, text_w, tone)) and all(ln.word_fits(S, text_w) for ls in lines for ln in _lines(ls))

    def names_in(text_w):
        """(lines the names need, why not) in that room."""
        k, why = _names_in(text_w)
        return k, (why or lines_in(text_w))

    def _names_in(text_w):
        if not has_names: return 0, ''
        if not grid_name_fits(S, names, text_w, tone): return 0, f'a word of a name is wider than {text_w:g} pt at `{role}`'
        k = grid_name_lines(S, names, text_w, tone)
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
                                      ground=ground, tapped=tapped, foot=foot or None, foot_w=foot_w if foot else None)
                        p.fell = f'{cols} tall tiles across {width:g} pt: {why}; wide tiles in {c2} column{"s" if c2 > 1 else ""} (ruling 25 (c2))'
                        return p
                    except LayoutError as e: last = e
                raise LayoutError(f'tile_grid: {cols} tall tiles across {width:g} pt: {why}; and as wide tiles (ruling 25 (c2)): {last}')
            name_h = S.line_h(role, nl) if has_names else 0; lines_h = lines_h_in(text_w); words_h = r05(name_h + lines_h)
            own = tall_h(S, tw, words_h, foot)                      # as high as its picture and its words ask: one height, the tallest tile's
            if high is not None and high + TOL < own:
                raise LayoutError(f'tile_grid: high={high:g} is lower than the {own:g} pt the picture and the words of a tall tile {tw:g} pt wide ask; '
                                  f'high= may raise a tall tile, never lower it (ruling 25 (b))')
            th = r05(max(own, high or 0, S.row_min if tapped else 0)); inner_h = th - 2 * inset
            pic_h = inner_h - (words_h + S.pad_s / 2) - ((foot + S.pad_s / 2) if foot else 0)
        elif not wide:
            th = tile_h(tw); inset = tile_in(S, tw); inner_h = th - 2 * inset; pic_w = text_w = tw - 2 * inset; pic_h = inner_h
            if text_w <= 0: raise LayoutError(f'tile_grid: {cols} columns across {width:g} pt leave a tile {tw:g} pt wide')
            if has_words:
                nl, why = names_in(text_w)
                if not why:
                    name_h = S.line_h(role, nl) if has_names else 0; lines_h = lines_h_in(text_w); words_h = r05(name_h + lines_h)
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
                if words_h <= inner_h + TOL and k <= nl: break
                th = r05(th + max(0.5, words_h - inner_h) + 0.249)
            else:
                why = f'a wide tile {tw:g} pt wide does not come to a height that holds its words'
        if not why: break
        if fixed or cols == 1:
            raise LayoutError(f'tile_grid: {cols} columns across {width:g} pt: {why}. One size of name and none shrunk to '
                              f'its cell (G2R-13a point 4): fewer columns, or report it to the lead')
        cols -= 1
    rows = (n + cols - 1) // cols
    return TileGrid(S, width=width, n=n, cols=cols, rows=rows, gap=gap, cell_w=cell_w, cell_h=th, tile_w=tw, tile_h=th,
                    pic_w=pic_w, pic_h=pic_h, role=role, name_lines=nl, name_h=name_h, lines_h=lines_h, words_h=words_h,
                    text_w=text_w, name_at=name_at, tone=tone, ground=ground, tapped=tapped, tall=tall, foot_h=foot, foot_w=foot_w if (foot and wide) else None, side_w=side_w if (foot and wide) else None, fell=None,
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
