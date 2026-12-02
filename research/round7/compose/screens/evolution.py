"""Evolution in four moments, and the evolved card's moving frame (list id evolution; SCREENS-run.md Screens 9 and
11, lines 22, 23, 586 to 628, 669 to 700, brief D 1284 to 1289; LR13, LR144; RULINGS-6 R25, R28).
It lies over the run's HUD inside the chest sequence. Knight's Lance at rank 5 and Gilded Spurs give Sunderlance.
Run:  python3 make.py evolution --text-scale all

This module also holds what the three screens of the family share (evolve_fuse_choice, evolution, fusion): the run
under the screen, the stage, the head, Skip and the reveal itself. fusion.py calls reveal() with its own fixture.
Built to RULINGS-G2 Part 1, its four lists, G2R-13a and Part 2 (P2-1, P2-2, P2-5, P2-31, P2-37, P2-44, P2-54;
part2/run_panels.md, `evolution O5` to `O13`). What still stands in after the kit switch of Dec 1 is in each
screen's look/RULES.md, "Stand-ins"; this module writes no STAND-IN note of its own.
"""
import os

from dk import art, chrome, hud, measure, shapes, widgets as w
from dk.box import Box, r05
from dk.chrome import Screen, Els
from dk.el import K, N, group, nest, part, picture, style_for, LayoutError

ID = 'evolution'
TITLE = 'Evolution'
SHEETS = ['UI59', 'UI24', 'UI14-1', 'UI14-3']     # Round 6 UI59-1 to UI59-4; Round 5 UI24-1 to UI24-4; Round 4 UI14-1, UI14-3

R6 = '/home/user/workspace/r6_drafts/references/drafts/round-6/clean/Rouge lite Game - Round 6 '
R5 = '/home/user/workspace/tdr/references/drafts/round-5/Rouge lite Game - Round 5 '

# The sizes read off the painting (RULINGS-G2 Part 2, P2-31, `evolution O11`) are the library's named values,
# S.painted('evolve_...'): see named(). The sheets each was read from: out/evolution/look/DIFF.md, section P2-31.
BEAD_AT = [(0.0, 0.0), (1.0, 0.72), (0.25, 1.0)]   # three places of the bead on the frame, as shares of the card:
#   top left corner, low on the right side, the foot near the left. MEASURED Round 4 UI14-3 (frames 1, 2, 3)
WIDE_ART = 0.2                 # the most of a wide card's inner width its picture takes (it is as high as the words). PROPOSAL
SEAL_CLEAR = True              # the upright card with the seal alone: the picture starts under the seal's foot (see tall()). PROPOSAL of the writer
LIE_STEPS = 12                 # the steps by which a lying card's column of words widens from its painted width to the page
WIDE_SPLITS = (0.34, 0.38, 0.42, 0.46, 0.5, 0.56, 0.62)   # shares of the words' width the first column may take on a wide card: the
#                                lowest card wins. The four under 0.5 (round 3, PROPOSAL of the writer): a wider second column
#                                keeps the Fusion's tag beside its slots and the mount's pill lower, so the sideways card stands
#                                whole where the frame's wider inset (stamp 22) and the pill's field took its height.


def named(S, name):
    """A size read off the painting (P2-31): the library's named value. No module types it. The sheets each was
    read from are in out/evolution/look/DIFF.md, section P2-31."""
    return S.painted(name)


# ------------------------------------------------------------------ shared by the family
def hud_state(**own):
    """The run under the whole chest sequence: fixture A (07:42, level 21), stopped; a run panel with a head plate
    is open (P2-1: on the sideways phone the clock and the boss's block are not drawn). dk/HUD-STATE.md 11.1."""
    return dict({'fixture': 'A', 'paused': True, 'run_panel': 'head'}, **own)


def boss_hidden(S):
    """P2-2, built as P2-1's rule: True where the head at its painted place meets the boss's block at its deepest
    (hud.deepest_boss): the boss's plate, bar and tags are then not drawn while the panel is open."""
    if in_hud_row(S): return False                         # the sideways phone: 'run_panel': 'head' leaves it out
    hb = head_box(S); d = hud.deepest_boss(S)
    return not (hb.x1 <= d.x or hb.x >= d.x1 or hb.y1 <= d.y or hb.y >= d.y1)


def under(scr, S, state):
    """The run, the dim layer and the HUD's readouts above it (G2R-13 point 35, correction 16: black 75%, no blur):
    all three are chrome.hud's. No dim layer of this module's own. Agreed with the chest's writer."""
    st = dict(state)
    if boss_hidden(S): st['hide'] = tuple(st.get('hide', ())) + ('boss',)
    scr.add(chrome.hud(S, st, dim='play'))


def in_hud_row(S):
    """True on the sideways phone: the head stands in the HUD's band (N5, P2-1)."""
    return S.is_phone and not S.is_upright


def head_top(S):
    """The y the family's head starts at (the top of its seal), read from the HUD's own boxes (hud.rooms).
    Upright phone: under the HUD's last row, S.pad clear (painted: seal top about 181; here 180). P2-2.
    Sideways phone (N5, P2-1): in the HUD's band, over the clock. The band between the health bar and the gold
    plate is the plate's place where the family's widest plate (S.title_plate_w) stands in it clear of both; where
    it does not, the plate hangs under the level row and its seal laps up into the band over the clock (as UI59-4
    paints it), so no readout is covered. One place for every moment of the family.
    iPad and computer: under the clock (painted: seal top 86 pt and 120 px; here 93 and 113.5)."""
    R = hud.rooms(S, None)
    if S.is_upright: return R['top'].y1 + S.pad
    if in_hud_row(S):
        band = R['gold'].x - R['health'].x1
        if S.title_plate_w + 2 * S.gap <= band: return S.box.y
        over = w.head_h(S, S.box.w, K('run.evolve.title'), form='plate').over
        return R['level_row'].y1 + S.gap / 2 - over
    return R['clock'].y1


def stage(S):
    """Where the screen is laid: the page from the head's top down."""
    P = S.page; top = head_top(S)
    return Box(P.x, top, P.w, P.y1 - top)


def head_box(S):
    """The box of the family's head at its place: the widest plate with its seal."""
    st = stage(S); h = chrome.title_banner_h(S)
    return Box(r05(st.cx - S.title_plate_w / 2), st.y, S.title_plate_w, h)


def title_banner(S, within, title, *, among=()):
    """The library's head on a plate of its own (chrome.title_banner: plate, four rivets, the seal lapping its top
    edge by 0.40; G2R-13 points 20, 21) at the top of `within`, on every shape. among: the heads of the screen's
    other moments, so all take one size. .b is its box, .rest the room under it."""
    ban = chrome.title_banner(S, title, within, among=among)
    ban.rest = Box(within.x, ban.b.y1 + S.pad, within.w, max(0, within.y1 - ban.b.y1 - S.pad))
    return ban


def foot(S, h=None):
    """The row of the screen's own actions at the foot of the page: Skip at its left, Continue at its centre.
    On the upright phone it stands S.dock_pad above the page's foot, as a dock does (RULINGS-5 L5)."""
    h = h or S.main_h; P = S.page
    return Box(P.x, P.y1 - S.dock_pad - h, P.w, h)


def skip_w(S): return chrome.skip_w(S)


def skip(S):
    """Skip (R25, LR144; SHARED S6, P2-37): the library's, a `tool`, iron, no rivets, bottom left of the page on
    the foot's line. It holds the focus; the ring is drawn when the device last used is not touch. Drawn while
    something plays (moments 1 to 3), not at rest (P2-44, `evolution O9` pick (2))."""
    return chrome.skip(S, foot(S))


def stack(box, rows, valign='center', gap=0):
    """Rows of (height, maker) laid down a box as one block. maker(box) gives an element or a list."""
    rows = [r for r in rows if r]
    total = sum(h for h, _ in rows) + gap * (len(rows) - 1)
    y = box.y + (0 if valign == 'top' else box.h - total if valign == 'bottom' else (box.h - total) / 2)
    out = []
    for h, mk in rows:
        e = mk(Box(box.x, r05(y), box.w, h)); y += h + gap
        out += e if isinstance(e, list) else [e]
    return out


def rows_h(rows, gap=0):
    rows = [r for r in rows if r]
    return sum(h for h, _ in rows) + gap * (len(rows) - 1)


def mark(S, box, what):
    """The library's placeholder box without its words, for a thing too small to hold them (the 16 pt spark bead)."""
    return w.placeholder(S, box, what, words=False)


def on_of(frame):
    """The ground a card frame gives its words. card.frame.gold and card.frame.evolved both lie on the iron floor
    (parts/parts.json `floor`; w.card reads the same), so the words on them are set for dark."""
    return 'dark'


_INK = {'dim': 'tag', 'gold': 'tag', 'bold': 'tag'}       # the tones of the dark ground, as parchment has them


def ln(words_, role, on, tone=None, lines=1, style=None):
    """One L(...) whose measure and whose drawing use one style (a tone can be a heavier cut than the role's own).
    style: a named style of its own (`text`: Medium 500, a description on the dark face; G2R-13 point 6)."""
    if on == 'parchment': tone = _INK.get(tone, tone)
    return w.L(words_, role, tone=tone, lines=lines, style=style or style_for(role, on, tone))


class Unfit(LayoutError):
    """Words need more lines than their plan line allows in the width given: the caller tries a wider way."""


def held(S, line, width):
    """Stop when the line needs more lines in this width than it may take (its plan lines, and more at a larger
    Text size: GAME-PLAN-text.md section 1). A box is never laid too small for its words."""
    need = line.need(S, width)                    # its words, and its key's longest values
    if need > line.cap(S) or not line.word_fits(S, width):
        raise Unfit(f'"{line.w.text}" needs {need} lines in {width:g} pt at text size {S.text_scale:g}; it may take {line.cap(S)}')
    return line


def line_row(S, line, width, on, align='center', name=None):
    """One L(...) as a row of stack()."""
    held(S, line, width)
    return (line.h(S, width), lambda b: line.make(S, b, on=on, align=align, name=name))


_CUTS = {}


def cut_of(pid):
    """(path, crop, aspect) of a painted cut-out without its empty margin: the art index gives the box its paint
    fills (`content_box`, in px of the source); it is brought to the px of the cached picture (SCHEMA.md `crop`).
    A mount stage is the whole rider and horse in a wide empty tile; cropped, its paint fills the cell."""
    if pid not in _CUTS:
        from PIL import Image
        from dk import shapes
        rel = art.path(pid); inf = art.info(pid); cb = inf.get('content_box')
        with Image.open(os.path.join(shapes.ROOT, rel)) as im: pw, ph = im.size
        if cb:
            k = pw / inf['size'][0]
            crop = [round(cb[0] * k), round(cb[1] * k), min(pw, round(cb[2] * k)), min(ph, round(cb[3] * k))]
        else:
            crop = [0, 0, pw, ph]
        _CUTS[pid] = (rel, crop, crop[2] / crop[3])
    return _CUTS[pid]


def art_row(S, words_, cuts, width, on, tone, *, role='fine', lines=2, side=None, align='center', name='mount cue',
            stacks=False, col=None):
    """Painted cut-outs, then the line that names them: the mount cue (LR156: the cut-out of the named stage) and
    the parts a new weapon came from. A cut-out's cell is `side` pt wide (two lines of the words, S.art_min or
    more) and as high as the paint of the tallest needs; each picture is cropped to its paint.
    stacks: where the line cannot be held at the cut-outs' right, the cut-outs stand over it and it has the whole
    width ('always': laid so in any case; the maker then says .stacked).
    col: (width, gap) of a column the row keeps to at its left (the card's picture stands over it): the words
    begin where the words over them begin and the cut-outs stand before them, at the column's trailing edge, the
    picture's gap away (P2C-56 (b)'s sign: a foot line starts on the other lines' edge, its picture first; under a
    picture of 128 pt a cut-out centred in the column stood 56 pt from its words, MEASURED). Two give up a
    little size to share the column where they must; they never grow past `side`."""
    line = ln(words_, role, on, tone, lines)
    side = side or max(S.art_min, S.line_h(role, 2)); g = S.pad_s; n = len(cuts)
    if col is not None and n > 1 and side > (col[0] - (n - 1) * g) / n >= 0.85 * side:
        side = r05((col[0] - (n - 1) * g) / n - 0.249)             # two cut-outs share the picture's column
    high = r05(min(side, side / min(cut_of(c)[2] for c in cuts)) + 0.249)
    cw = len(cuts) * side + (len(cuts) - 1) * g
    lead = cw + S.pad_s if col is None else max(col[0] + col[1], cw + S.pad_s)        # where the words begin
    tw = width - lead

    def pics(x, y):
        out = []
        for i, c in enumerate(cuts):
            rel, crop, _ = cut_of(c)
            out.append(picture(Box(r05(x + i * (side + g)), r05(y), side, high), rel, name=f'{name} cut-out {i + 1}', fit='contain', crop=crop))
        return out
    try:
        if stacks == 'always': raise Unfit('the row is laid with its cut-outs over its words')
        held(S, line, tw)
    except Unfit:
        if not stacks: raise
        held(S, line, width); lh = line.h(S, width)

        def over(b):
            return pics(b.x if align == 'left' else b.cx - cw / 2, b.y) + [line.make(S, Box(b.x, b.y + high + g, b.w, lh), on=on, align=align, name=name)]
        over.stacked = True
        return (high + g + lh, over)
    h = max(high, line.h(S, tw))

    def make(b):
        if col is not None:
            x = b.x + max(0, col[0] - cw)
            return pics(x, b.cy - high / 2) + [line.make(S, Box(b.x + lead, b.y, tw, b.h), on=on, align='left', name=name)]
        used = min(tw, line.width(S)) if line.n(S, tw) == 1 else tw
        x = b.x if align == 'left' else r05(b.cx - (lead + used) / 2)
        return pics(x, b.cy - high / 2) + [line.make(S, Box(x + lead, b.y, used, b.h), on=on, align='left', name=name)]
    return (h, make)


def rule_row(S, width):
    """A thin rule between what a card does and what it cost."""
    return (S.pad_s, lambda b: w.rule(S, b.centre(w=r05(width * 0.6), h=1), name='rule'))


def divider_row(S, width):
    """The kit's gold rule with a diamond, under a name."""
    return (S.divider_h, lambda b: w.divider(S, b.centre(w=min(width, S.head_rule_w))))


STRIP_CUT = (93, 7, 28, 32, 6)   # the kit's `strip.parchment` at its two ends, in px of the piece: its height; the rows of its rim at each
#                           long edge; the rows of a cut corner; how far in from the piece's end the parchment starts in the first row
#                           under the rim, and in the rows between the corners. MEASURED by the writer on the piece
#                           (redraw/strip.parchment.strip.png, 771 by 93 px; 4:28 PM MT, Dec 1, 2026): rows 0 to 6 and 86 to 92 are rim;
#                           the parchment starts 32 px in at row 7 and at row 85, 6 px in from row 28 to row 64, the same at both ends.


def _strip_from(h, t):
    """How far in from an end of a strip h pt high its parchment starts, t pt under its top edge (or over its foot).
    None: that height is on the rim. The strip is laid by its height, so its corners grow with its lines."""
    H, rim, cut, x0, x1 = STRIP_CUT; k = h / H; t = min(t, h - t)
    if t < rim * k: return None
    return x1 * k if t >= cut * k else (x1 + (x0 - x1) * (cut * k - t) / ((cut - rim) * k)) * k


def _strip_lines(S, line, sw):
    """The widths of a strip's lines as the tool breaks a centred paragraph (the library's measure), the strip sw wide."""
    return max((measure.line_widths(line.w.text, st, S.drawn(line.role), sw - 2 * S.pad, pair_last=True) for st in line._sts()),
               key=lambda v: (len(v), max(v)))


def _strip_clear(S, line, sw, h, lws=None):
    """True where every line of a strip's words stands on its parchment: under the rim, and between the cut corners
    at its own height. A line's ink is taken from a tenth of its size under its top to a tenth over its foot (the
    letters' own box, centred in the line)."""
    size = S.drawn(line.role); lws = lws or _strip_lines(S, line, sw)
    n = len(lws); lh = S.line_h(line.role, n) / n; y0 = (h - n * lh) / 2
    for i, lw in enumerate(lws):
        for t in (y0 + i * lh + size / 10, y0 + (i + 1) * lh - size / 10):
            x = _strip_from(h, t)
            if x is None or lw / 2 > sw / 2 - x: return False
    return True


def strip_row(S, words_, width, lines=2, name='recipe', over=0):
    """A line on the library's parchment strip (P2-5, `evolution O7`): `small`, near-black ink: the recipe on
    moment 3, what the change used on moment 4. The strip is as wide as its words ask, `width` at most; where
    they take two lines it is as narrow as they stay two.
    over: how far the strip may lap out of `width` at each side (onto the card's band; the strip lies over it)."""
    most = width + 2 * over; ends = 2 * S.pad
    line = ln(words_, 'small', 'parchment', 'bold', lines); held(S, line, most - ends)
    sw = w.parchment_strip_w(S, words_, most); n = line.n(S, sw - ends)
    if n > 1:
        need = line.need(S, sw - ends)
        while sw - S.pad_s - ends > S.main_min_w / 2 and line.need(S, sw - S.pad_s - ends) == need and line.n(S, sw - S.pad_s - ends) == n \
                and line.word_fits(S, sw - S.pad_s - ends): sw -= S.pad_s
    sw = r05(sw + 0.249); h = w.parchment_strip_h(S, words_, sw, lines)
    # The kit's strip is laid by its height, so its rim and its cut corners grow with its lines (MEASURED on the
    # pictures: at three lines the first line's ends lay on the corners). Where a line would stand on them, the strip
    # takes the width, from this one up to `most` by the steps it was narrowed in, at which it is lowest with every
    # line on the parchment; it may be higher than parchment_strip_h() by half points, one line's height at most (the
    # library lets it; the words stay centred). At one line, and where the lines stand clear, nothing changes.
    if n > 1 and not _strip_clear(S, line, sw, h):
        best = None; v = sw
        while v <= most and line.n(S, v - ends) == n:
            hv = h0 = w.parchment_strip_h(S, words_, v, lines); lws = _strip_lines(S, line, v)
            while not _strip_clear(S, line, v, hv, lws) and hv < h0 + S.line_h(line.role, 1): hv += 0.5
            if best is None or hv < best[0]: best = (hv, v)
            v += S.pad_s
        h, sw = best
    return (h, lambda b: w.parchment_strip(S, Box(r05(b.cx - sw / 2), b.y, sw, h), words_, lines=lines, name=name))


MOUNT_PILL_PLAIN = True   # the mount line's plate is the dark pill's take with no rivets (`pill.dark.plain`, by the drawn height as the
#                           library's pill_plate picks it). PROPOSAL of the writer. SEEN by the writer on `R6 UI59-2_m4 take 2` (the
#                           mount line cut out and opened, 1:30 PM MT, Dec 1, 2026): the painted plate has a gold rim, cut corners and
#                           no rivets, as the plain takes are drawn. P2C-131 (d) names `pill.dark`; its riveted takes ask the cut-out
#                           and the words to stand clear of a rivet at each end (G2R-5), which costs width and height (look/RULES.md,
#                           "Open", has both counts). False draws the riveted takes: one word.


PILL_FIELD = 1 / 8   # the dark pill's rim, of its height, at the top, at the foot and at each end: the piece is laid by its
#                      height, so the rim grows with the pill. MEASURED by the writer on the kit's files, 7:38 PM MT, Dec 1, 2026:
#                      `pill.dark.plain_h160.png` (847 by 160 px) is dark and flat from row 19 to row 139 and from 20 px in;
#                      `pill.dark.plain.png` (381 by 72 px) from row 9 to row 62 and from 10 px in. SEEN by the writer on
#                      `fusion_m4_upright_phone_t150` (round 1, 7:36 PM MT): on a pill 112 pt high the cut-outs stood on the
#                      rim's top and the last line of the words on its foot. What the pill holds stands inside this field
#                      with the library's air (G2R-6), and the pill grows by what that asks, its height first (the form
#                      P2C-188 (c) (1) gives a plate); no word is made smaller. PROPOSAL of the writer.


def mount_row(S, words_, cuts, width, lines=2, name='mount cue'):
    """The mount line (`evolution O10`): the cut-out of each stage the mount gains, then the words in `small`,
    gold, on a dark pill. The cut-out is as high as the pill's inner height and never under S.slot_min (24 pt on
    the phones); the pill is as high as that asks, and as its words ask where they take two lines.
    The pill is the kit's dark pill, painted again with a gold rim (loaded Dec 1, 11:50 AM MT, STATED parts/parts.json):
    the stand-in ends with it. Its take goes by the drawn height (P2C-130 (g)); MOUNT_PILL_PLAIN says whether it is
    the take with no rivets, as painted, or the riveted one, and the cut-outs and the words stand clear of what the
    take has at its ends. The mount's own cut-out is the sign of a mount's stage; no wing is drawn (P2C-131 (d))."""
    line = ln(words_, 'small', 'dark', 'gold', lines); g = S.pad_s / 2; air = w.FRAME_AIR * S.pad_s
    ph0 = S.grown(S.pill_h, 'small')

    def edge_of(ph):
        """From the edge of a pill ph high to what it holds: its rim (PILL_FIELD) and the library's air."""
        return max(S.pad_s / 2, r05(ph * PILL_FIELD + air + 0.249))

    def height_for(need):
        """The lowest pill, ph0 at least, whose field holds `need` pt of height."""
        ph = r05(max(ph0, need) + 0.249)
        while ph - 2 * edge_of(ph) < need - 1e-6: ph += 0.5
        return ph
    high = max(S.slot_min, ph0 - 2 * edge_of(ph0))
    ws = [r05(high * cut_of(c)[2] + 0.249) for c in cuts]; cw = sum(ws) + g * (len(ws) - 1)

    def ends_of(ph):
        """The room at each end of a pill ph high: its take's rivet and S.pad_s of air (G2R-5 (2), the library's
        plate_pad), S.pad at least. The take goes by the drawn height (P2C-130 (g), the library's pill_plate)."""
        return max(w.plate_pad(S, w.pill_plate(S, ph, plain=MOUNT_PILL_PLAIN), ph, S.pad), edge_of(ph))

    def form(tw, over):
        """(the pill's height, the words' width, their height) with the words beside the cut-outs, or under them."""
        if tw <= 0 or line.need(S, tw) > line.cap(S) or not line.word_fits(S, tw): return None
        used = min(tw, line.width(S)) if line.n(S, tw) == 1 else tw; lh = line.h(S, used)
        return height_for(high + g + lh if over else max(high, lh)), used, lh

    def settle(over):
        """form() with the pill's own ends: a taller pill has longer ends, which leave the words less width, so
        the height is tried until it settles. (height, words' width, their height, the ends) or None."""
        ph = height_for(high)
        for _ in range(8):
            e = ends_of(ph); got = form(width - 2 * e - (0 if over else cw + S.pad_s), over)
            if not got: return None
            if got[0] <= ph: return (ph,) + got[1:] + (e,)
            ph = got[0]
        return None
    beside = settle(False)
    # Two stages (a fusion): where the words beside the two cut-outs take more height than under them, the cut-outs
    # stand over the words, centred, as on the choice card (`evolve_fuse_choice` C34). MEASURED 6:52 AM MT, Dec 1, on
    # fusion_m4_upright_phone_t150: beside, the words were 5 lines of 154.5 pt. PROPOSAL.
    over = settle(True) if len(cuts) > 1 else None
    if not beside and not over:                                                             # stops, with the line's own words
        tw = width - 2 * ends_of(ph0) - cw - S.pad_s; held(S, line, tw)
        raise Unfit(f'"{line.w.text}" does not fit beside its cut-out in {tw:g} pt at text size {S.text_scale:g}: a pill '
                    f'high enough for its lines has longer ends (its rivets), which leave the words too little width')
    stacked = bool(over and (not beside or over[0] < beside[0]))
    ph, used, lh, ends = over if stacked else beside
    pw = (max(cw, used) if stacked else cw + S.pad_s + used) + 2 * ends

    def make(b):
        pb = Box(r05(b.cx - pw / 2), b.y, pw, ph)
        out = [part(pb, w.pill_plate(S, ph, plain=MOUNT_PILL_PLAIN), name=f'{name} pill', role='read')]
        x = r05(pb.cx - cw / 2) if stacked else pb.x + ends
        top = r05(pb.cy - (high + g + lh) / 2)                    # stacked: the cut-outs and the words, one block, centred in the field
        y = top if stacked else r05(pb.cy - high / 2)
        for i, (c, cwd) in enumerate(zip(cuts, ws)):
            rel, crop, _ = cut_of(c)
            out.append(picture(Box(r05(x), y, cwd, high), rel, name=f'{name} cut-out {i + 1}', fit='contain', crop=crop)); x += cwd + g
        if stacked: out.append(line.make(S, Box(r05(pb.cx - used / 2), r05(top + high + g), used, lh), on='dark', align='center', name=name))
        else: out.append(line.make(S, Box(r05(x - g + S.pad_s), r05(pb.cy - lh / 2), used, lh), on='dark', align='left', name=name))
        return out
    return (ph, make)


# ------------------------------------------------------------------ the reveal (evolution and fusion)
SPEC = {
 'id': ID, 'title': TITLE, 'banner': 'run.evolve.title', 'banners': ('run.evolve.title',),
 'sources': [('knight_lance', 'breaks'), ('relic_gilded_spurs', 'stays')],      # LR13: the relic stays whole
 'result': 'evolved_sunderlance', 'desc': 'card.evolved.evolved_sunderlance.desc',
 # P2-54: one key with two blanks; the names are the catalogue's
 'recipe': lambda: K('run.evolve.recipe', base_weapon=N('knight_lance'), relic=N('relic_gilded_spurs')),
 'note': lambda: K('run.chest.choice_uses_evolve', weapon=N('knight_lance'), relic=N('relic_gilded_spurs')),
 'mount': (lambda: K('run.chest.choice_mount_one', stage=N('mutation_holy_radiant_glory')), ['mutation_holy_radiant_glory']),
 'slots': None,
 'hud': hud_state(),                                                           # fixture A holds this very build
 # effects with no picture yet: 1 the golden vortex that pulls the two cards in; 2 the flash, the weapon card cracking and
 # breaking up, the relic's light going in; 3 rays and rings behind the new card
 # (the resting card's soft glow is its frame's own effect)
 'fx': {1: 'vortex', 2: 'flash', 3: 'rays'},
}


def moments():
    e = 'Chest, a ready evolution picked on the choice (or the one ready change), '
    return [
        {'id': 'evolution_m1', 'entry': e + 'moment 1', 'state': {'step': 1}, 'ref': R6 + 'UI59-3_m1_c - Clean - 794x1722.webp',
         'note': 'Both parts shown: Knight\'s Lance and Gilded Spurs pulled towards each other; Sunderlance named; Skip'},
        {'id': 'evolution_m2', 'entry': e + 'moment 2', 'state': {'step': 2}, 'ref': R6 + 'UI59-2_m2 - Clean - 1448x1086.webp',
         'note': 'Drawn together: the weapon breaks up, the relic stays whole and glows (LR13); Sunderlance named; Skip'},
        {'id': 'evolution_m3', 'entry': e + 'moment 3', 'state': {'step': 3}, 'ref': R6 + 'UI59-1_m3 - Clean - 1672x941.webp',
         'note': 'The flash and the new weapon: the larger card, Sunderlance and what it came from; Skip'},
        {'id': 'evolution_m4', 'entry': e + 'moment 4', 'state': {'step': 4}, 'ref': R6 + 'UI59-2_m4 take 2 - Clean - 1448x1086.webp',
         'note': 'The resting card: what Sunderlance does, what it used, the mount cue, Continue'},
        {'id': 'evolution_frame_loop', 'entry': e + 'moment 4, while it rests', 'state': {'step': 4, 'loop': True},
         'ref': '/home/user/workspace/tdr/references/drafts/round-4/Rouge lite Game - Round 4 UI14-3 - 4172x930.jpg',
         'note': 'The resting card with the three places of the spark bead on its frame (1, 2, 3: one loop)'},
    ]


def turned(wd, ht, deg):
    """(width, height) of the upright box round a box turned by `deg` degrees: what every check reads (SCHEMA.md,
    `rotate`)."""
    import math
    a = math.radians(abs(deg)); c, s = math.cos(a), math.sin(a)
    return wd * c + ht * s, wd * s + ht * c


def _in05(v, way):
    """`v` on the half point grid, rounded toward the room's middle (`way` 1: up, -1: down), never outward: a turned
    card whose upright box fills the room to the edge stays whole inside it (P2C-161 (a)). r05 rounds to the nearest
    half and put the two part cards 0.1 pt outside the design box on the upright phone (MEASURED in the render of
    5:35 to 6:01 PM MT, Dec 1, 2026: x 15.9 and 377.1 for 16 to 377)."""
    import math
    return math.ceil(v * 2 - 1e-6) / 2 if way > 0 else math.floor(v * 2 + 1e-6) / 2


def seal_over(d): return r05(d * shapes.CREST_LAP)


COLLAR_W = 72 / 39        # the gold collar under an evolved card's seal (the kit's `seal.collar`, order entry 3.31), in seal heights: the order
#                           has it painted 72 pt wide; the seal beside it is 39 pt wide (MEASURED by the writer on the order's crop
#                           `order_crops/card.frame.evolved.webp`, 1:23 PM MT, Dec 1, 2026). PROPOSAL of the writer.
COLLAR_SEAL_CY = 0.47     # the seal's centre in the collar's height, as the order's crop `order_crops/seal.collar.webp` has it (the seal
#                           from 15 to 105 of its 128 px; MEASURED by the writer, the same time). PROPOSAL of the writer.


def _name_under_head(S, room, name):
    """The new weapon's name on moments 1 and 2 (`evolution O6`; LR144: every moment names it): the word in
    `head`, gold, mixed case, between the two short pointed rules of point 33's `rules` form, on every shape.
    Returns (elements, the room under it). The library's w.section_head sets `section`; the role here is `head`,
    so the word and its two rules are laid with the library's own L and rule."""
    line = ln(name, 'head', 'dark', 'gold'); h = S.line_h('head', 1); b = room.top(h)
    tw = min(b.w, line.width(S)); tb = b.centre(w=tw)
    out = [line.make(S, tb, on='dark', align='center', name='new weapon')]
    rw = min(tb.x - S.pad_s - b.x, 3 * S.pad_s + tw / 2)
    if rw >= S.pad:
        out = [w.rule(S, Box(tb.x - S.pad_s - rw, b.y, rw, b.h), name='new weapon rule 1')] + out + \
              [w.rule(S, Box(tb.x1 + S.pad_s, b.y, rw, b.h), name='new weapon rule 2')]
    return out, Box(room.x, b.y1 + S.pad, room.w, max(0, room.y1 - b.y1 - S.pad))


def _collar_box(S, b, d):
    """The collar's box on a card b whose seal is d high: the piece in its own proportion, COLLAR_W seal heights
    wide, centred on the seal, the seal's centre at COLLAR_SEAL_CY of its height."""
    cw_, ch_ = w.part_size('seal.collar', w=r05(d * COLLAR_W))
    return Box(r05(b.cx - cw_ / 2), r05(b.y - seal_over(d) + d / 2 - COLLAR_SEAL_CY * ch_), cw_, ch_)


def _seal(S, b, d, name='card seal', collar=False):
    """The red wax seal on a card's top edge, lapping over it by the head seal's share (0.40), as on every painted
    card of the family, with its star (the library's w.seal). d: its height, a named value.
    collar: the evolved card's gold collar lies under the seal (moments 3 and 4; the kit's `seal.collar`)."""
    sb = Box(r05(b.cx - d / 2), b.y - seal_over(d), d, d)
    s = w.seal(S, sb, name)
    if not collar: return s
    cb = _collar_box(S, b, d); top = min(cb.y, sb.y); foot = max(cb.y1, sb.y1)
    return group(Box(cb.x, top, cb.w, foot - top), [part(cb, 'seal.collar', name=f'{name} collar'), s], f'{name} on its collar')


def _source_cards(S, rooms, spec, near):
    """The two parts as cards (point 29's picture tile) in the kit's `card.frame.default`, painted again (kit piece
    card.frame.default/frame, loaded Dec 1, 11:50 AM MT, STATED parts/parts.json): the stand-in ends with it. Width and well are named values (P2-31); the name in `name`, the rows level across
    the two. Each leans away from the other by the named tilt where the turned cards hold the room; else flat.
    Moment 1: apart (upright phone: one high at the left, one low at the right, SCREENS-run.md line 23; the other
    shapes: a card's width between them). Moment 2: side by side, as far apart as moment 1 where the room gives it
    (UI59 moment 2 on every shape: the flash stands between the cards, which have not closed).
    The well gives way at a larger Text size, down to S.art_min (T1 (3)). Returns (elements, boxes, what gave way)."""
    room = rooms[0]
    cw = min(named(S, 'evolve_part_w'), r05((room.w - S.pad) / 2 - 0.249)); cards = [dict(name=N(i)) for i, _ in spec['sources']]
    wh = w.card_words_h(S, cards, cw, 1, 'default'); base = w.card_h(S, cw, 1, cards=cards, art=0, frame='default')
    d = named(S, 'evolve_part_seal'); so = seal_over(d); gave = []
    tilt = named(S, 'evolve_tilt')

    def lay(well, deg):
        ch = base + well; tw, th = turned(cw, ch + so, deg)          # the card with its seal, turned
        if S.is_upright and not near:
            if 2 * tw > room.w: return None
            drop = min(ch + S.pad, room.h - th)
            if drop < ch * 0.5: return None
            y = r05(room.y + (room.h - th - drop) / 2 + (th - ch - so) / 2 + so)
            xs = [_in05(room.x + (tw - cw) / 2, 1), _in05(room.x1 - (tw - cw) / 2 - cw, -1)]   # the turned cards whole inside the room (P2C-161 (a))
            return [Box(xs[0], y, cw, ch), Box(xs[1], y + drop, cw, ch)]
        if th > room.h: return None
        gap = cw                                                     # a card's width between the cards before they turn (UI59-2, UI59-1)
        gap = min(gap, room.w - 2 * cw - (tw - cw))
        if gap < (tw - cw) + S.pad_s: return None
        y = r05(room.y + (room.h - th) / 2 + (th - ch - so) / 2 + so)
        if S.is_upright:                                             # moment 2 on the upright phone: the high card keeps moment 1's
            drop = min(ch + S.pad, room.h - th)                      # place and the low one comes up beside it (UI59-3 moment 2)
            if drop >= ch * 0.5: y = r05(room.y + (room.h - th - drop) / 2 + (th - ch - so) / 2 + so)
        return [Box(_in05(room.cx - gap / 2 - cw, 1), y, cw, ch), Box(_in05(room.cx + gap / 2, -1), y, cw, ch)]

    # what gives way where the room is short, in order: the room (down to the page's foot, clear of Skip's
    # column), the tilt, last the picture (T1 (3)), down to S.art_min
    well0 = named(S, 'evolve_part_well'); boxes = None
    for deg, room in [(tilt, rooms[0]), (tilt, rooms[1]), (0, rooms[1])]:
        boxes = lay(well0, deg)
        if boxes: break
    well = well0
    # The deep room is clear of Skip's column, so on the upright phone it is narrow: the picture gives way in the room
    # over the foot too. MEASURED 7:11 AM MT, Dec 1, over the 6 fusions with each legal state of their parents: with
    # the deep room alone 10 of 18 did not stand on moment 2 on the upright phone at 150% (an evolved parent's name
    # takes more lines).
    while not boxes and well > S.art_min:
        well = max(S.art_min, well - S.pad_s / 2)
        for room in (rooms[1], rooms[0]):
            boxes = lay(well, 0)
            if boxes: break
    if not boxes: raise LayoutError(f'two part cards {cw:g} pt wide do not stand in {room.w:g} by {room.h:g} pt at text size {S.text_scale:g}')
    if deg != tilt: gave.append('the tilt')
    if well < well0: gave.append(f'the part cards\' well, {well:g} for {well0:g}')
    out = []
    for n, ((i, fate), b) in enumerate(zip(spec['sources'], boxes)):
        c = w.card(S, b, frame='default', art=art.path(i), name=N(i), tapped=False, wide=False, art_size=well, words_h=wh)
        if near and fate == 'stays': c['effect'] = 'glow_gold'       # LR13: the relic stays whole and glows
        gb = Box(b.x, b.y - so, b.w, b.h + so)
        out.append(group(gb, [c, _seal(S, b, d, f'part seal {n + 1}')], f'part {n + 1}', rotate=(-deg if n == 0 else deg) or None))
    return out, boxes, gave


def name_w(S, spec):
    """The room the new weapon's name is fitted in on moments 3 and 4: the narrower of the two cards' rooms, so
    the name has one size on both (`evolution O5`: one size for moments 3 and 4 of one weapon). On the sideways
    phone the new card is the narrower (its named width), so its room is the measure."""
    ci = ev_in(S); a = named(S, 'evolve_reveal_w') - 2 * ci; b = named(S, 'evolve_rest_w') - 2 * ci
    return min(a, S.page.w - 2 * ci) if in_hud_row(S) else min(a, b, S.page.w - 2 * ci)


def name_row(S, spec, width):
    """The new weapon's name on its card (N6, `evolution O5`): a head, not a name: `display2` by its steps, gold,
    on one line; where the name holds at no step, two lines at the largest step that holds (the drafter's
    suggestion in the block; flagged to the lead). The library's head part, bare: no seal, no rule."""
    nw = min(width, name_w(S, spec)); kw = dict(form='bare', small=True, seal=False, rule=False)
    H = w.head_h(S, nw, N(spec['result']), **kw)
    # A name that takes two lines in the narrower card's room keeps that size (O5) and takes the whole width of a
    # wider column, where it then stands on one line: the card is lower and its picture larger. MEASURED over the 24
    # changes, 7:01 AM MT, Dec 1: with the name on two lines 18 of the 288 resting cards did not stand (sideways
    # phone 6 at 125% and 11 at 150%, iPad 1 at 150%). PROPOSAL.
    if H.lines > 1 and width > nw:
        for st in range(4):
            try: H2 = w.head_h(S, width, N(spec['result']), step=st, **kw)
            except (LayoutError, Unfit, ValueError, IndexError): break
            if H2.size < H.size: break
            if H2.size == H.size and H2.lines < H.lines:
                kw2 = dict(kw, step=st)
                return (H2.h, lambda b: list(w.head(S, b, N(spec['result']), name='new weapon', **kw2)))
    return (H.h, lambda b: list(w.head(S, b.centre(w=nw), N(spec['result']), name='new weapon', **kw)))


def _slot_beside(S, spec):
    """Fusion: the width at which the freed slot's tag stands beside its slots (as _slot_strip lays them)."""
    n = len(spec['slots']); bw = w.badge(S, Box(0, 0, 10 ** 6, w.badge_h(S)), K('run.fuse.slot_freed'), gold=True).b.w
    return bw + S.pad_s + n * hud.slot_size(S) + (n - 1) * S.pad_s / 2


def _slot_strip(S, spec, width, on, across=False):
    """Fusion: the words One weapon slot freed and the weapon row as it will be, the freed slot empty and lit (LR13, D4).
    The slots are the HUD's own size (hud.slot_size: 24, 28, 44, 72; P2-8), so the row reads as the row above.
    across: on a wide card the badge stands beside its slots, where both fit the column."""
    n = len(spec['slots']); word = K('run.fuse.slot_freed')
    bh = w.badge_h(S); bw = w.badge(S, Box(0, 0, 10 ** 6, bh), word, gold=True).b.w
    side = hud.slot_size(S); g = S.pad_s / 2; sw = n * side + (n - 1) * g
    if max(sw, bw) > width: raise Unfit(f'{n} slots of {side:g} pt and their badge do not stand in {width:g} pt')
    beside = bool(across) and bw + S.pad_s + sw <= width

    def slots(x, y):
        out = []
        for i, s in enumerate(spec['slots']):
            sb = Box(x + i * (side + g), y, side, side)
            # hud=True: the HUD's own slot (P2C-67 (f)); the panels' `slot` stands in until `slot.hud` lands, and the
            # row changes with the HUD's on that day with no edit here.
            if s == 'freed': e = w.slot(S, sb, name='freed slot, empty', hud=True); e['effect'] = 'glow_gold'
            # final=True: the fused weapon is a final form; its slot wears the gold rim, as in the HUD's row (P2C-179 (a))
            else: e = w.slot(S, sb, art.path(s) if s else None, name=f'slot {i + 1}', hud=True,
                             final=bool(s) and s == spec.get('result'))
            out.append(e)
        return out

    def make(b):
        if beside:
            x = r05(b.cx - (bw + S.pad_s + sw) / 2)
            return [w.badge(S, Box(x, b.y, bw, b.h), word, gold=True, align='left', valign='center', name='slot freed')] + \
                slots(x + bw + S.pad_s, r05(b.cy - side / 2))
        return [w.badge(S, b.top(bh), word, gold=True, align='center', name='slot freed')] + slots(r05(b.cx - sw / 2), b.y + bh + S.pad_s / 2)
    make.beside = beside
    return ((max(bh, side) if beside else bh + S.pad_s / 2 + side), make)


def ev_in(S, air=None):
    """From the edge of the evolved card to what it holds: the ember frame's band and its air (dk.widgets.card_in), and
    `air` more (left out: S.pad_s / 2). The band ends in a lit gold line; a picture or a last row laid at the
    library's room stands 2 pt from it and reads as touching (MEASURED on the pictures, real pieces). The air is
    given up last, with the air between the rows."""
    return w.card_in(S, 'evolved') + (S.pad_s / 2 if air is None else air)


def _gapped(rows, g):
    out = []
    for r in rows:
        if r: out += [r, (g, lambda b: [])]
    return out[:-1]


def strip_over(S, ci):
    """How far a parchment strip may lap out of the card's column at each side: to the library's room for the ember
    frame (dk.widgets.card_in) and no further, so it stands clear of the frame's band (11 pt since the frame's mend,
    P2C-193 (c)). SEEN on round 2's pictures: with the lap to S.pad_s from the card's edge the strip lay on the band
    (computer, moment 3, 125%; upright phone, the Fusion's moment 3, 150%). PROPOSAL of the writer."""
    return max(0, ci - w.card_in(S, 'evolved'))


def _new_rows(S, spec, width, well, g, ci=None, rule=True):
    """Moment 3, the new card: the picture, the name, the divider, the recipe on its strip."""
    ci = ev_in(S) if ci is None else ci
    rows = [(well, lambda b: picture(b, art.path(spec['result'], S=S, box=b), name='new card art', fit='contain')),
            name_row(S, spec, width), divider_row(S, width) if rule else None,
            strip_row(S, spec['recipe'](), width, lines=spec.get('recipe_lines', 2), name='recipe', over=strip_over(S, ci))]
    return _gapped(rows, g)


def _rest_words(S, spec, width, g, over=0, rule=True, across=False):
    """The resting card's words: name, divider, what it does, what it used on its strip (evolution), the mount's
    pill, the freed slot (fusion). across: the freed slot's tag stands beside its slots where both fit the column."""
    return _gapped(_rest_does(S, spec, width, rule) + _rest_cost(S, spec, width, over=over, across=across), g)


def _rest_does(S, spec, width, rule=True):
    return [name_row(S, spec, width), divider_row(S, width) if rule else None,
            line_row(S, ln(K(spec['desc']), 'body', 'dark', lines=3, style='text'), width, 'dark', name='what it does')]


def _mount_lines(S, spec):
    """The lines the mount's pill may take: the text file's 2, or the fixture's own count where two stages are named
    in a narrow card (a fusion)."""
    n = spec.get('mount_lines', 2)
    return n(S) if callable(n) else n


def _rest_cost(S, spec, width, over=0, across=False):
    rows = []                                            # P2C-84 (d): the fusion's resting card draws no strip
    if spec.get('note'): rows.append(strip_row(S, spec['note'](), width, lines=spec.get('note_lines', 2), name='what it used', over=over))
    if spec.get('mount'): rows.append(mount_row(S, spec['mount'][0](), spec['mount'][1], width, lines=_mount_lines(S, spec)))
    if spec.get('slots'): rows.append(_slot_strip(S, spec, width, 'dark', across=across))
    return rows


def _rest_wide(S, spec, iw, g, art_most=None, rule=True, tag_split=False):
    """The wide resting card of the sideways phone (F, PROPOSAL: the painting sets the upright card there with
    words of about 9 pt): the picture at the left, as high as the words; then two columns: the name, its divider
    and what it does; what it used and what the mount or the build gains. The split of the two columns that makes
    the lower card is taken. art_most: the picture's side at most (it gives way down to S.art_min); rule: the
    divider under the name is drawn. Returns (height, picture's side, first column's width, rows 1, rows 2)."""
    best = None; colg = 2 * S.pad_s

    # tag_split (Fusion, asked only where the card would otherwise scroll): one split more, the widest first column
    # that leaves the second the freed slot's tag beside its slots (stamp 23 made the tag wider, 195 for 182 pt at
    # 125%, MEASURED 11:47 PM MT, Dec 1: between two shares of WIDE_SPLITS the tag fell over its slots)
    need = _slot_beside(S, spec) if tag_split and spec.get('slots') else 0

    def cols(aw, share):
        ww = iw - aw - S.pad - colg; w1 = r05(ww * share) if share else int((ww - need) * 2) / 2
        if not share and not ww * WIDE_SPLITS[0] <= w1 <= ww * WIDE_SPLITS[-1]: raise Unfit('the split is outside the shares')
        return w1, _gapped(_rest_does(S, spec, w1, rule), g), _gapped(_rest_cost(S, spec, ww - w1, across=True), g)
    for share in WIDE_SPLITS + ((None,) if need else ()):
        aw = min(r05(iw * WIDE_ART), art_most or iw)
        try:
            for _ in range(2):
                w1, r1, r2 = cols(aw, share); h = max(rows_h(r1), rows_h(r2))
                aw = max(min(aw, r05(h)), min(aw, S.art_min))         # the picture is no wider than it is high
            w1, r1, r2 = cols(aw, share); h = max(rows_h(r1), rows_h(r2))
        except Unfit:
            continue
        if best is None or h < best[0] - 0.01: best = (h, aw, w1, r1, r2)
    if best is None: raise Unfit(f'the wide card\'s words do not hold in {iw:g} pt')
    return best


def _under_seal(S, d, cw, ci, aw, cols, hh):
    """How far under the card's own room the words start on a wide card, so the seal on the top edge and the collar
    under it cover none of them (MEASURED on the iPad's picture: it covered the top of the name's first letter). cols:
    (width, height of its rows) from the picture on; a column the seal does not stand over starts where
    it did. The seal keeps its painted place, the centre of the top edge. d: the seal's height."""
    so = seal_over(d); x = ci + aw + S.pad; e = 0
    cb = _collar_box(S, Box(0, 0, cw, 1), d)             # the collar under the seal is wider than the seal and ends lower (the kit switch, Dec 1)
    half = max(d, cb.w) / 2; low = max(d - so, cb.y1)    # the lower foot of the two, under the card's top edge
    for wd, rh in cols:
        if x < cw / 2 + half and x + wd > cw / 2 - half:
            e = max(e, low + S.pad_s / 2 - ci - (hh - rh) / 2)
        x += wd + 2 * S.pad_s
    return r05(e + 0.249) if e > 0 else 0


def _dark_card(S, b, kids, name):
    """The one card of a reveal: dark, its name in gold (N4), in the kit's ember frame (K: card.frame.evolved for
    the painted pointed frame). Looked at, not tapped. Its glow is the frame's own."""
    c = w.card(S, b, frame='evolved', tapped=False, label=name)
    nest(c, kids)
    return c


def _foot_rest(rows, rest):
    """P2C-161 (d) for the resting card's window: at rest its last row shows a third of its height or more, or
    nothing, and no bare band lies under the last whole row. rows: the window's rows with their gaps (_gapped);
    rest: the height the card can give the window. Returns the height to draw: `rest` where its foot cuts a row at a
    third or more, or where every row is in view; else the foot of the last whole row (the card is that much lower).
    The first row is never left out."""
    y = last = 0
    for i, (h, _) in enumerate(rows):
        if y + h <= rest + 0.01:
            y += h
            if i % 2 == 0: last = y
            continue
        if i % 2 == 0 and rest - y >= h / 3: return rest
        return last or rest
    return rest


FOOT_TURNS = 2                 # P2C-193 (ab) (3): the count is made once more in the lower room, two turns at most


def not_both(S, what):
    """P2C-193 (ab) (4), said in a sentence of its own that begins NOT BOTH."""
    shape = {'upright_phone': 'the upright phone', 'sideways_phone': 'the sideways phone', 'ipad': 'the iPad', 'computer': 'the computer'}.get(S.name, S.name)
    return (f'NOT BOTH (P2C-193 (ab) (4)), {shape} at Text size {S.text_scale * 100:g}%: after {FOOT_TURNS} more counts the sliver rule and the '
            f'third (P2C-161 (d)) do not both hold at the foot of the {what}\'s window, so the sliver rule governs: the window\'s own foot '
            'stands (w.Scroll), and the row it cuts may show under a third of its height.')


def _foot_twice(S, ww, rows, rest, name='resting card words'):
    """P2C-193 (ab), the sliver first, then the third, for the resting card's window. (1) The window fixes its foot
    (settle()). (2) P2C-161 (d) is then kept in the room that remains (_foot_rest). (3) The window is asked once
    more; where its foot rises again the count is made once more in the lower room, FOOT_TURNS turns at most.
    (4) Where both still do not hold the sliver rule governs and the screen says so. Returns (the height the
    window is drawn at, True where step (4) is reached)."""
    cut = _foot_rest(rows, rest)
    for turn in range(FOOT_TURNS + 1):
        t = w.Scroll(S, Box(0, 0, ww, cut), content_h=rows_h(rows), name=name)
        for e in stack(Box(0, 0, t.content.w, rows_h(rows)), rows, valign='top'): t.add(e)
        t.settle()
        if not t.rise: return cut, False
        if turn < FOOT_TURNS: cut = _foot_rest(rows, cut - t.rise)
    return cut, True


def _letters(S, kids):
    """Where the letters stand in a list's things, in the list's own space: (top, height) for every piece of words.
    A piece's lines stand in the middle of its box (a strip's words keep the strip's height as their box)."""
    out = []
    def walk(e, oy):
        if 'box' not in e: return
        y = oy + e['box'][1]; h = e['box'][3]
        if any(k in e for k in ('text', 'text_key', 'runs')):
            lh = (e.get('size') or 0) * (S.text_scale if e.get('scales') else 1) * (e.get('line_height') or 1.2)
            ih = min(h, max(1, int((h + 0.01) / lh)) * lh) if lh else h
            out.append((y + (h - ih) / 2, ih))
        for k in e.get('children') or []: walk(k, y)
    for e in kids: walk(e, 0)
    return out


def end_tail(S, lst):
    """P2C-193 (e), the list's end, for a window that scrolls down: the end stop is a place of rest, and there the
    window's top cuts through no letters (P2C-186 (b)). Where it would, the content ends with a tail of bare ground
    under the last row: the least, in half points, that sets the top's cut between two rows, in a plate's padding or
    on a picture alone; it is less than the last row's height and shows at the end stop only. Gives the tail to
    the list (lst.tail(), stamp 23) and sets lst.air; lst.no_tail where no tail under the last row's height does it.
    Returns the tail. Call it when every row is added."""
    if lst.across or not any('box' in e for e in lst.kids): return 0
    if getattr(lst, 'air', 0): return lst.air
    # the window's height is read from the window when its foot is fixed (stamp 23: the sliver rule is w.Scroll's;
    # settle() also moves the rows in by the ring's room, so the rows are read after it)
    H = lst.settle().h; hh = lst.height(); kids = [e for e in lst.kids if 'box' in e]
    if hh <= H + 0.5: return 0
    words = _letters(S, kids); end = hh - H                      # the end stop's top, in the rows' own space
    def ok(o): return not any(y + 0.01 < o < y + h - 0.01 for y, h in words)
    if ok(end): return 0
    foot = max(e['box'][1] + e['box'][3] for e in kids)
    last = max(e['box'][3] for e in kids if e['box'][1] + e['box'][3] > foot - 0.26)
    tail = next((i / 2 for i in range(1, int(last * 2 + 0.99)) if i / 2 < last - 0.01 and ok(end + i / 2)), None)
    if tail is None: lst.no_tail = True; return 0
    lst.tail(tail); lst.air = tail
    return tail


def rest_steps(S):
    """What the resting card gives up where the height is short, in order (T1 (3)): the air between its rows
    (S.pad_s, then half), the picture down to S.art_min, last the ember frame's extra air."""
    return [(S.pad_s, None), (S.pad_s / 2, None), (S.pad_s / 2, 0)]


def continue_w(S):
    """Continue is as wide as its word asks at its full size (G2R-13 point 16), S.main_min_w or more."""
    return max(S.main_min_w, w.button_w(S, K('run.evolve.continue'), 'main', i=0))


def reveal(S, m, spec):
    step = m['state']['step']
    scr = Screen(S, f'{spec["title"]}, {m["id"]}', spec['id'], ref=m.get('ref'))
    under(scr, S, spec['hud'])
    ban = scr.add(title_banner(S, stage(S), K(spec['banner'])))
    f = foot(S); P = S.page
    room = Box(ban.rest.x, ban.rest.y, ban.rest.w, f.y - S.pad - ban.rest.y)
    fx = spec['fx'].get(step); gave = []

    if step in (1, 2):
        name_els, room = _name_under_head(S, room, N(spec['result']))
        # Skip stands at the page's left end; the cards stand in the middle. Where they are clear of Skip's column
        # the cards may use the height down to the page's foot (the sideways phone needs it).
        sk = skip_w(S) + S.pad
        deep = Box(room.x + sk, room.y, room.w - 2 * sk, P.y1 - S.dock_pad - room.y)
        cards, boxes, gave = _source_cards(S, [room, deep if deep.w > 0 else room], spec, near=step == 2)
        span = Box(boxes[0].x, boxes[0].y, boxes[1].x1 - boxes[0].x, boxes[1].y1 - boxes[0].y)
        side = min(span.w, span.h)                                    # the vortex and the flash stand between the two cards
        scr.add(w.placeholder(S, span.centre(side, side), fx))
        scr.add(*name_els)
        scr.add(*cards)
    elif step == 3:
        ci0 = ev_in(S); cw = min(room.w, named(S, 'evolve_reveal_w'))
        d = S.crest_s_h; so = seal_over(d); well0 = named(S, 'evolve_reveal_well'); tilt0 = named(S, 'evolve_tilt_new')
        sk = skip_w(S) + S.pad
        rooms = [room, Box(room.x + sk, room.y, room.w - 2 * sk, P.y1 - S.dock_pad - room.y)]      # as on moments 1 and 2
        # what gives way where the height is short, in order: the room (down to the page's foot, clear of Skip's
        # column), the tilt, the air between the rows, the picture (T1 (3)) down to S.art_min; then, at a larger
        # Text size on a low shape, the ember frame's extra air and last the divider under the name
        ways = [(tilt0, S.pad_s, rooms[0]), (tilt0, S.pad_s, rooms[1]), (0, S.pad_s, rooms[1]), (0, S.pad_s / 2, rooms[1])]

        cw0 = cw

        def fit(deg, g, rm, well, ci=ci0, rule=True, cw=cw0):
            try: rows = _new_rows(S, spec, cw - 2 * ci, well, g, ci, rule)
            except Unfit: return None
            ch = r05(2 * ci + rows_h(rows) + 0.249); tw, th = turned(cw, ch + so, deg)
            return (deg, g, rm, well, rows, ch, th, ci, rule, cw) if th <= rm.h and tw <= rm.w else None
        def lie(deg, g, rm, ci, rule=True):
            """P2C-98 (b), the sideways phone at every Text size: the new card lies wide, as the resting card
            does on this shape. The picture at the left, square, at its named size (evolve_reveal_well) where
            the height holds it; at its right the name over its divider and the recipe on its strip, centred
            on the picture's height. The words' column starts as wide as the strip may reach on the card as
            painted and widens by steps up to the room, so the words are no higher than the picture.
            Gives the widest picture that stands at this step, or None."""
            ww0 = cw0 - 2 * S.pad_s; best = None
            for k in range(LIE_STEPS + 1):
                ww = r05(ww0 + (rm.w - 2 * ci - S.pad - S.art_min - ww0) * k / LIE_STEPS)
                if ww < ww0: break
                try: rows = _gapped([name_row(S, spec, ww), divider_row(S, ww) if rule else None,
                                     strip_row(S, spec['recipe'](), ww, lines=spec.get('recipe_lines', 2), name='recipe')], g)
                except Unfit: continue
                hh = rows_h(rows); aw = well0
                while aw >= S.art_min:
                    cw = 2 * ci + aw + S.pad + ww; top = _under_seal(S, d, cw, ci, aw, [(ww, hh)], max(aw, hh))
                    ch = r05(2 * ci + top + max(aw, hh) + 0.249); tw, th = turned(cw, ch + so, deg)
                    if th <= rm.h and tw <= rm.w:
                        if best is None or aw > best['aw'] or (aw == best['aw'] and ch < best['ch'] - 0.01):       # the widest picture, then the lowest card
                            best = dict(deg=deg, g=g, rm=rm, ci=ci, rule=rule, cw=cw, ch=ch, th=th, aw=aw, top=top, ww=ww, ww0=ww0, rows=rows, hh=hh)
                        break
                    aw = max(S.art_min, aw - S.pad_s / 2) if aw > S.art_min else 0
                if best and best['aw'] == well0 and best['hh'] <= well0: break
            return best

        if in_hud_row(S):
            # What gives way, in order (T1 (3), as on the other shapes): the room (over the foot, then down to the
            # page's foot, clear of Skip's column), the tilt, the air between the rows; then the picture, down to a
            # choice card's (S.card_well); the ember frame's extra air; the divider under the name; last the picture
            # down to S.art_min. The column's width costs the player nothing and is tried at every step. PROPOSAL.
            steps = [(deg_, g_, rm_, ci0) for deg_, g_ in ((tilt0, S.pad_s), (0, S.pad_s), (0, S.pad_s / 2)) for rm_ in rooms]
            ci1 = ev_in(S, 0); L = None
            for st in steps:
                got = lie(*st)
                if got and got['aw'] == well0: L = got; break
            for least in (min(well0, S.card_well), S.art_min):
                for ci_, rule_ in ((ci0, True), (ci1, True), (ci1, False)):
                    got = None if L else max((x for x in (lie(0, S.pad_s / 2, rm_, ci_, rule_) for rm_ in rooms) if x), key=lambda x: x['aw'], default=None)
                    if got and got['aw'] >= least: L = got; break
            if not L: raise LayoutError(f'the new card does not stand under the head at text size {S.text_scale:g} on {S.name}: its words and the least picture need more than {rooms[1].h:g} pt')
            deg, g, rm, ci, rule, cw, ch, th = (L[k] for k in ('deg', 'g', 'rm', 'ci', 'rule', 'cw', 'ch', 'th'))
            if deg != tilt0: gave.append('the tilt')
            if g < S.pad_s: gave.append('the air between the card\'s rows')
            if L['aw'] < well0: gave.append(f'the new card\'s picture, {L["aw"]:g} for {well0:g}')
            if ci < ci0: gave.append('the ember frame\'s extra air')
            if not rule: gave.append('the divider under the name')
            if L['ww'] > L['ww0']: gave.append(f'the width of the card\'s words ({L["ww"]:g} for {L["ww0"]:g}: wider, so its lines wrap less)')
            b = Box(r05(rm.cx - cw / 2), r05(rm.y + (rm.h - th) / 2 + (th - ch - so) / 2 + so), cw, ch)
            inner = b.inset(ci); inner = Box(inner.x, inner.y + L['top'], inner.w, inner.h - L['top'])
            a, tb = inner.cut_left(L['aw'], S.pad)
            kids = [picture(a.centre(L['aw'], L['aw']), art.path(spec['result'], S=S, box=a), name='new card art', fit='contain')]
            kids += stack(tb, L['rows'], valign='center')
            scr.add(w.placeholder(S, b.outset(S.pad), fx))
            c = _dark_card(S, b, kids, 'new card')
        else:
            pick = None
            for deg, g, rm in ways:
                pick = fit(deg, g, rm, well0)
                if pick: break
            # The deep room is clear of Skip's column, so on the upright phone it is narrower than the card: the picture
            # gives way in the room over the foot too. MEASURED over the 24 changes, 7:05 AM MT, Dec 1: with the deep
            # room alone 5 evolutions whose names take two lines did not stand on the upright phone at 125% and 150%.
            last = [(0, S.pad_s / 2, rm) for rm in (rooms[1], rooms[0])]
            well = well0
            while not pick and well > S.art_min:
                well = max(S.art_min, well - S.pad_s / 2)
                pick = fit(*last[0], well) or fit(*last[1], well)
            for kw in (dict(ci=ev_in(S, 0)), dict(ci=ev_in(S, 0), rule=False)):
                pick = pick or fit(*last[0], well, **kw) or fit(*last[1], well, **kw)
            if not pick: raise LayoutError(f'the new card does not stand under the head at text size {S.text_scale:g} on {S.name}: its words and the least picture need more than {rooms[1].h:g} pt')
            deg, g, rm, well, rows, ch, th, ci, rule, cw = pick
            if deg != tilt0: gave.append('the tilt')
            if g < S.pad_s: gave.append('the air between the card\'s rows')
            if well < well0: gave.append(f'the new card\'s well, {well:g} for {well0:g}')
            if ci < ci0: gave.append('the ember frame\'s extra air')
            if not rule: gave.append('the divider under the name')
            b = Box(r05(rm.cx - cw / 2), r05(rm.y + (rm.h - th) / 2 + (th - ch - so) / 2 + so), cw, ch)
            scr.add(w.placeholder(S, b.outset(S.pad), fx))
            c = _dark_card(S, b, stack(b.inset(ci), rows, valign='top'), 'new card')
        scr.add(group(Box(b.x, b.y - so, b.w, b.h + so), [c, _seal(S, b, d, collar=True)], 'new card with its seal', rotate=deg or None))
    else:
        wide = in_hud_row(S); d = S.crest_s_h; so = seal_over(d); well0 = named(S, 'evolve_rest_well')
        cw0 = min(room.w, named(S, 'evolve_rest_w')); pick = None; most = room.h - so

        def tall(least, rule=True, collar=True, clear=False):
            """The card as painted: the picture over the words. least: the lowest well it may take. rule: the
            divider under the name is drawn. collar: the collar lies under the seal, and the picture starts under
            the collar's foot, so the collar covers none of it (MEASURED on the upright phone's picture at 150%: it
            covered the lance's head). Without it the card is as it was accepted with the seal alone.
            clear (the seal alone): the picture starts under the seal's foot, and where the card is then too high the
            gap under the head and the gap over Continue give, evenly, each down to S.pad_s and no lower, as on the
            sideways phone. SEEN by the writer in round 3's pictures of the upright phone at 150%, 2:00 AM MT, Dec 2:
            the picture at its least stood with its top under the seal (MEASURED in round 3's layouts: 2.5 pt on
            the Fusion's card, 6.5 pt on the Evolution's) and read as an ornament. PROPOSAL of the writer: the
            lead's word of 9:34 PM MT, Dec 1 named the sideways phone's card only."""
            for lend in ((0, 2 * max(0, S.pad - S.pad_s)) if clear else (0,)):      # the two gaps give last, after the card's own steps
                for g, air in rest_steps(S):
                    ci = ev_in(S, air)
                    top = max(0, r05(_collar_box(S, Box(0, 0, cw0, 1), d).y1 + S.pad_s / 2 - ci)) if collar else 0
                    if clear: top = max(0, r05(d - so - ci + 0.249))
                    try: words_ = _rest_words(S, spec, cw0 - 2 * ci, g, over=strip_over(S, ci), rule=rule)
                    except Unfit: continue
                    room_ = most - 2 * ci - top - g - rows_h(words_) - 0.249
                    well = min(well0, r05(room_))
                    if well < least and r05(room_ + lend) >= least: well = least      # the gaps give no more than the least picture asks
                    if well >= least:
                        ch = r05(2 * ci + top + well + g + rows_h(words_) + 0.249)
                        return dict(g=g, ci=ci, cw=cw0, well=well, rows=words_, top=top, collar=collar, ch=ch,
                                    lent=max(0, ch - most), gave=None if rule else 'rule')

        def under_seal(cw, ci, aw, cols, hh): return _under_seal(S, d, cw, ci, aw, cols, hh)

        def lying():
            """The wide card: the picture at the left (P2C-84 (c): the one form of the three wide shapes).
            iPad and computer: the words in one column, the picture as high as they are, as large as on moment 3
            at most. The column is as wide as on the painted card where the card then stands; else it widens,
            up to the page, so its lines wrap less and the card is lower. The picture is no lower than S.card_well
            while any width holds that; then down to S.art_min (T1 (3)).
            Sideways phone (no height for one column): the words in two columns, at the named width, then
            wider. The words start under the seal (under_seal)."""
            if not wide:
                ww0 = cw0 - 2 * S.pad_s                              # as wide as the strip may reach on the card as painted
                # The freed slot's tag over its slots, as on the upright card; where the card then holds only with a
                # picture under a choice card's (MEASURED 7:45 PM MT, Dec 1, on the iPad at 150%, stamp 22: the picture
                # 48 pt in a card 976 by 324.5), the tag stands beside its slots first, as on the sideways phone: it
                # costs the player nothing and the picture keeps its size. PROPOSAL of the writer.
                for least in (min(S.card_well, named(S, 'evolve_reveal_well')), S.art_min):
                  for across in ((False, True) if spec.get('slots') else (False,)):
                    for g, air in rest_steps(S):
                        ci = ev_in(S, air); reach = room.w - 2 * ci - S.pad
                        for k in range(LIE_STEPS + 1):
                            ww = r05(ww0 + (reach - least - ww0) * k / LIE_STEPS)
                            try: words_ = _rest_words(S, spec, ww, g, across=across); hh = rows_h(words_)
                            except Unfit: continue
                            aw = min(r05(hh), named(S, 'evolve_reveal_well'), r05(reach - ww - 0.249))
                            if aw < least: continue
                            cw = 2 * ci + aw + S.pad + ww; top = under_seal(cw, ci, aw, [(ww, hh)], hh)
                            if 2 * ci + top + hh <= most:
                                return dict(g=g, ci=ci, cw=cw, aw=aw, top=top, cols=[(ww, words_)], ch=r05(2 * ci + top + hh + 0.249), ww=(ww, ww0),
                                            across=across)
                return None
            for g, air in rest_steps(S):
                ci = ev_in(S, air)
                first = cw0 if wide else min(room.w, 2 * cw0)
                for cw in [first] + [v for v in (r05((first + room.w) / 2), room.w) if v > first]:
                    try: hh, aw, w1, r1, r2 = _rest_wide(S, spec, cw - 2 * ci, g)
                    except Unfit: continue
                    w2 = cw - 2 * ci - aw - S.pad - 2 * S.pad_s - w1; top = under_seal(cw, ci, aw, [(w1, rows_h(r1)), (w2, rows_h(r2))], hh)
                    if 2 * ci + top + hh <= most:
                        return dict(g=g, ci=ci, cw=cw, aw=aw, top=top, cols=[(w1, r1), (w2, r2)], ch=r05(2 * ci + top + hh + 0.249))
            # a larger Text size on a low shape. After the padding (T1 (3)): the picture down to S.art_min; then the
            # divider under the name is not drawn; then the card's words scroll (G2R-13 point 11: a screen that
            # offers no choice scrolls), the name and the picture staying in view.
            g, air = rest_steps(S)[-1]; ci = ev_in(S, air); cw = room.w; iw = cw - 2 * ci
            for kw, what in ((dict(art_most=S.art_min), 'art'), (dict(art_most=S.art_min, rule=False), 'rule')):
                try: hh, aw, w1, r1, r2 = _rest_wide(S, spec, iw, g, **kw)
                except Unfit: continue
                w2 = iw - aw - S.pad - 2 * S.pad_s - w1; top = under_seal(cw, ci, aw, [(w1, rows_h(r1)), (w2, rows_h(r2))], hh)
                if 2 * ci + top + hh <= most:
                    return dict(g=g, ci=ci, cw=cw, aw=aw, top=top, cols=[(w1, r1), (w2, r2)], ch=r05(2 * ci + top + hh + 0.249), gave=what)
            # Before the words scroll the two gaps around the card give (the lead, 9:34 PM MT, Dec 1; P2C-186 (b): no word
            # smaller): the gap under the head and the gap over Continue, evenly, each down to S.pad_s and no lower.
            # MEASURED 9:38 PM MT, Dec 1, sideways phone at 125%: Bow of the Long Winter and Winter's Crescent were
            # 3 pt short of standing whole.
            lend = 2 * max(0, S.pad - S.pad_s)
            tries = [(dict(art_most=S.art_min), 'art'), (dict(art_most=S.art_min, rule=False), 'rule')]
            if spec.get('slots'): tries += [(dict(kw, tag_split=True), what) for kw, what in tries]
            for kw, what in tries:
                try: hh, aw, w1, r1, r2 = _rest_wide(S, spec, iw, g, **kw)
                except Unfit: continue
                w2 = iw - aw - S.pad - 2 * S.pad_s - w1; top = under_seal(cw, ci, aw, [(w1, rows_h(r1)), (w2, rows_h(r2))], hh)
                ch = r05(2 * ci + top + hh + 0.249)
                if ch <= most + lend:
                    return dict(g=g, ci=ci, cw=cw, aw=aw, top=top, cols=[(w1, r1), (w2, r2)], ch=ch, gave=what, lent=max(0, ch - most), tag_split=bool(kw.get('tag_split')))
            aw = S.art_min; ww = iw - aw - S.pad; top = under_seal(cw, ci, aw, [(ww, 1)], 1); hh = most - 2 * ci - top
            rows0 = _gapped([name_row(S, spec, ww)], g); rest = hh - rows_h(rows0) - g
            if rest < S.line_h('body', 2): return None
            lst = w.Scroll(S, Box(0, 0, ww, rest), name='resting card words'); cwid = lst.content.w
            rows = _gapped(_rest_does(S, spec, cwid, rule=False)[2:] + _rest_cost(S, spec, cwid, across=True), g)
            # P2C-161 (d): the window ends on a row's third or more, or on a whole row's foot; P2C-193 (ab): counted
            # in the room the window's own foot leaves, once more where it rises again
            cut, nb = _foot_twice(S, ww, rows, rest)
            return dict(g=g, ci=ci, cw=cw, aw=aw, top=top, ch=r05(most - (rest - cut)), scroll=(ww, rows0, rows, cut), gave='scroll', not_both=nb)

        # the order: the card as painted with its picture no lower than a choice card's (S.card_well); the wide
        # card, where the page is wide; the card as painted with its picture down to S.art_min (T1 (3))
        # P2C-84 (c): one form a shape at every Text size. Upright phone: the card as painted, the picture over the
        # words (down to S.card_well, then to S.art_min, T1 (3)). The three wide shapes: the card lies wide, its picture
        # at the left.
        # The collar under the seal (the upright card): the picture starts under it. The picture gives way first; where
        # the card still does not stand the collar gives way and the seal stands alone, as accepted before the collar
        # landed; the divider under the name stays the last thing to leave (P2C-98 (a)).
        pick = (tall(min(well0, S.card_well)) or tall(S.art_min)
                or (SEAL_CLEAR and tall(S.art_min, collar=False, clear=True)) or tall(S.art_min, collar=False)
                or (SEAL_CLEAR and tall(S.art_min, rule=False, collar=False, clear=True))
                or tall(S.art_min, rule=False, collar=False)) if S.is_upright else lying()
        if not pick: raise LayoutError(f'the resting card does not stand between the head and Continue at text size {S.text_scale:g} on {S.name} (room {room.h:g} pt)')
        g, ci, cw, ch = pick['g'], pick['ci'], pick['cw'], pick['ch']
        if g < S.pad_s: gave.append('the air between the card\'s rows')
        if ci < ev_in(S): gave.append('the ember frame\'s extra air')
        if 'well' in pick and pick['well'] < well0: gave.append(f'the resting card\'s well, {pick["well"]:g} for {well0:g}')
        if not pick.get('collar', True): gave.append('the collar under the seal')
        if 'well' in pick and pick.get('lent'): gave.append(f'the gap under the head and the gap over Continue, {pick["lent"] / 2:g} pt each (no lower than {S.pad_s:g}): the picture starts under the seal\'s foot')
        if pick.get('across'): gave.append('the freed slot\'s tag over its slots: it stands beside them')
        if wide and cw > cw0: gave.append(f'the card\'s named width ({cw:g} for {cw0:g}: wider, so its lines wrap less)')
        if pick.get('ww') and pick['ww'][0] > pick['ww'][1]: gave.append(f'the width of the card\'s words ({pick["ww"][0]:g} for {pick["ww"][1]:g}: wider, so its lines wrap less)')
        if pick.get('ww') and pick['aw'] < S.card_well: gave.append(f'the picture, {pick["aw"]:g} for {S.card_well:g}')
        b = Box(r05(room.cx - cw / 2), r05(room.y + so + (most - ch) / 2), cw, ch); inner = b.inset(ci)
        if pick.get('top'): inner = Box(inner.x, inner.y + pick['top'], inner.w, inner.h - pick['top'])
        if pick.get('gave'):
            if 'well' not in pick: gave.append('the picture, down to its least')
            if pick.get('tag_split'): gave.append('the first column\'s share of the words\' width: it is as wide as the freed slot\'s tag beside its slots leaves')
            if pick.get('lent'): gave.append(f'the gap under the head and the gap over Continue, {pick["lent"] / 2:g} pt each (no lower than {S.pad_s:g})')
            if pick['gave'] in ('rule', 'scroll'): gave.append('the divider under the name')
            if pick['gave'] == 'scroll': gave.append('the card\'s words in one view: they scroll under the name (G2R-13 point 11)')
        if 'scroll' in pick:
            ww, top, rows, rest = pick['scroll']
            a, tb = inner.cut_left(pick['aw'], S.pad); side = min(a.h, a.w)
            kids = [picture(a.centre(side, side), art.path(spec['result'], S=S, box=a), name='resting card art', fit='contain')]
            kids += stack(tb, top, valign='top')
            lst = w.Scroll(S, Box(tb.x, tb.y1 - rest, ww, rest), content_h=rows_h(rows), name='resting card words')
            for e in stack(Box(0, 0, lst.content.w, rows_h(rows)), rows, valign='top'): lst.add(e)
            end_tail(S, lst)                                     # P2C-193 (e): the end stop's top cuts no letters
            kids.append(lst)
        elif 'cols' in pick:
            a, tb = inner.cut_left(pick['aw'], S.pad); side = min(a.h, a.w)
            kids = [picture(a.centre(side, side), art.path(spec['result'], S=S, box=a), name='resting card art', fit='contain')]
            for i, (wd, rows) in enumerate(pick['cols']):
                col, tb = tb.cut_left(wd, 2 * S.pad_s); kids += stack(col, rows, valign='center')
        else:
            a, tb = inner.cut_top(pick['well'], g)
            kids = [picture(a, art.path(spec['result'], S=S, box=a), name='resting card art', fit='contain')] + stack(tb, pick['rows'], valign='top')
        scr.add(_dark_card(S, b, kids, 'resting card'))
        scr.add(_seal(S, b, d, collar=pick.get('collar', True)))
        if m['state'].get('loop'):
            bd = S.foot_art                                              # the spark bead: art owed (K); a marked box at a small picture's named size
            for i, (px, py) in enumerate(BEAD_AT):
                scr.add(mark(S, Box(r05(b.x + px * b.w - bd / 2), r05(b.y + py * b.h - bd / 2), bd, bd), f'spark bead, place {i + 1}'))
        # Continue: the one main action, at the foot, as wide as its word asks; it holds the focus (the reveal is
        # over). No Skip at rest (P2-44, `evolution O9` pick (2): Skip stands while something plays).
        bw = continue_w(S)
        scr.add(w.button(S, Box(r05(f.cx - bw / 2), f.y, bw, S.main_h), K('run.evolve.continue'), 'main', focus=S.shows_focus))
    if step < 4:
        scr.add(skip(S))
    if gave:
        scr.propose('Here the screen gave up, in this order: ' + '; '.join(gave) + '. Why: the words keep their size (T1); '
                    'the head, the card\'s words and the button are what the player reads and acts on.')
    if step == 4 and pick.get('not_both'): scr.propose(not_both(S, 'resting card'))
    if boss_hidden(S):
        scr.propose('While this panel is open the boss\'s plate, bar and tags are not drawn on this shape (P2-1\'s rule, built here by P2-2). '
                    'Why: the head at its painted place meets the boss\'s block at its deepest; the run is stopped, so nothing is missed.')
    if step == 3 and in_hud_row(S):
        scr.propose('On this shape the new card lies wide at every Text size (P2C-98 (b)): the picture at the left at its named '
                    'size, the name over its divider and the recipe at its right, in a column that starts as wide as the '
                    'painted card\'s strip and widens only when the words would stand higher than the picture. It keeps its '
                    'tilt where the room holds it. It gives way in this order: the room, the tilt, the rows\' air, the picture '
                    'down to a choice card\'s, the ember frame\'s extra air, the divider, the picture to its least. Why: the '
                    'ruling names the form and the picture\'s size, not the column\'s width nor the order; the tilt is what '
                    'sets the new weapon apart from the resting card of moment 4.')
    if step == 2:
        scr.propose('On moment 2 the two cards stand as far apart as on moment 1, the flash between them, as UI59 moment 2 paints it '
                    'on every shape (the list\'s line says they are drawn together). Why: the painting shows the pull as the flash '
                    'and the break, not as a move; the relic stays where it stood.')
    if step == 4 and spec.get('mount') and MOUNT_PILL_PLAIN:
        scr.propose('The mount line stands on the dark pill\'s take with no rivets (`pill.dark.plain`), not on the riveted `pill.dark` '
                    'that P2C-131 (d) names. Why: the painting (UI59 moment 4) shows a gold rim and cut corners and no rivets; a rivet '
                    'at each end takes width from the words, and a fusion\'s two-stage line then stands higher.')
    for line in spec.get('proposes', {}).get(step, ()):
        scr.propose(line)
    scr.propose('The slots of the HUD under the reveal show the build before the change on all four moments. Why: only '
                'Collect commits it (SCREENS-run.md Screen 21, What it shows).')
    return scr.layout()


def build(S, m):
    return reveal(S, m, SPEC)
