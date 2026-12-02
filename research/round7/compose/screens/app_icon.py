"""App icon (list id app_icon; SCREENS-menus.md lines 408 to 421 and 592; LEAD-RULINGS LR159; GAME-PLAN-text.md
`menu.app.name`; RULINGS-G2 Part 2, block `app_icon 10` in part2/results_lessons.md). A reference sheet, not a
device screen: the square master with its corners filled (Round 6 UI55-1), the cuts the stores make of it with the
plan's safe zones, the small sizes at their true pixels, the icon as a player meets it on a dark and on a light home
screen, and a marked box for each export file that is not in `dk.art` yet. Every size and share is the plan's (lines
414 to 421). Laid once, on the computer's canvas (`shapes`), where one unit is one pixel. The sheet's own words are
captions under the tiles, as on the board (UI55-1_c); it has no head and no line of its own beyond them.
Count: python3 make.py app_icon --text-scale all --no-render
"""

import math

from dk import art, shapes, widgets as w
from dk.box import Box
from dk.chrome import Screen
from dk.el import K, LayoutError, picture, rect, ring

ID = 'app_icon'
TITLE = 'App icon'
SHEETS = ['UI55']                   # Round 6 UI55-1 (the list's entry); it follows Round 3 UI9-4, Brandon's pick

ICON = 'app_icon_square'            # art/art_index.json: the master to export from, 1254 by 1254 px
# ---- the plan's own numbers (SCREENS-menus.md lines 414 to 421) and the board's (UI55-1_c, its captions)
PLAY_RADIUS = 0.30                  # Google Play cuts the corners at 30% (line 416)
SAFE_CIRCLE = 0.40                  # the maskable icon's safe circle: radius 40% of the width (line 418)
ADAPTIVE_GROUND = '#05080D'         # Android adaptive: the ground's colour (line 417)
ADAPTIVE_ART = 0.833                # Android adaptive: the art at 83.3% (line 417)
ADAPTIVE_SAFE = 66 / 108            # Android adaptive: the safe zone, 66 of 108 dp across (line 417)
TRUE_SIZES = [(192, 'Web manifest, 192 px'), (180, 'Apple touch, 180 px'), (32, 'Favicon, 32 px'), (16, 'Favicon, 16 px')]
HOME = (60, 32)                     # px: the icon on a home screen, the board's two sizes
GROUNDS = [('#0E0E10', 'dark'), ('#F2F2F7', 'light')]     # the board's two home-screen grounds
# the export files the plan names that `dk.art` does not hold yet: a marked box each, listed in the report
# (block app_icon 10). The single-colour layer cannot be made from the master by a layout (K).
OWED = [(1024, 'App Store, 1024 px'), (512, 'Play, 512 px'), (512, 'Manifest any, 512 px'),
        (512, 'Manifest maskable, 512 px'), (432, 'Android ground, 432 px'), (432, 'Android one colour, 432 px')]
# ---- the sheet's own arrangement (no part's size: a sheet has no painting of a screen to read it from)
CUT = 160                           # px: the three cuts as drawn (each is cut from the 512 px file)
OWED_SHARE = 1 / 6                  # the marked boxes stand at one sixth of their files, so their sizes compare
GUIDE = w.INK['stick_cream']        # the guide rings: the library's cream line
GUIDE_W = 2


def moments():
    return [{'id': 'icon', 'entry': 'None: a reference sheet', 'shapes': ['computer'], 'state': {},
             'note': 'The square master with its corners filled; beside it the cuts the stores make (Google Play 30% '
                     'corners, the maskable safe circle, the Android adaptive layer), the true pixels of the small '
                     'sizes, the icon on a dark and a light home screen; under them a marked box for each export '
                     'file that is owed'}]


def cap_h(S): return math.ceil(S.t.fine * 1.2)      # one line of a sheet caption; it does not grow with the Text size


def flow(S, room, cells, gap):
    """Tiles from the left of `room`, feet on one line, a caption under each; a tile that does not fit starts a new
    row. cells: (width, height, caption, draw(Box)). Returns the foot of the last row."""
    y = room.y; rows = [[]]; x = room.x
    for c in cells:
        cw = max(c[0], w.sheet_caption_w(S, c[2]))
        if rows[-1] and x + cw > room.x1 + 0.01: rows.append([]); x = room.x
        rows[-1].append((x, cw, c)); x += cw + gap
    out = []
    for row in rows:
        tall = max(c[1] for _, _, c in row)
        for x, cw, (pw, ph, said, draw) in row:
            out.append((Box(x, y + tall - ph, pw, ph), Box(x, y + tall + S.pad_s, cw, cap_h(S)), said, draw))
        y += tall + S.pad_s + cap_h(S) + 2 * S.pad
    return out, y - 2 * S.pad


def lay(S, scr, room, cells, gap=None):
    tiles, foot = flow(S, room, cells, 2 * S.pad if gap is None else gap)
    if foot > room.y1 + 0.01:
        raise LayoutError(f'the sheet\'s tiles end at {foot:.1f} and their room ends at {room.y1:.1f}: over by {foot - room.y1:.1f} px')
    for b, cb, said, draw in tiles:
        draw(b)
        scr.add(w.sheet_caption(S, cb, said, shade=False))      # plain captions, as the board's (I8)
    return foot


def build(S, m):
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID)
    scr.add(w.backdrop(S, plain=True))          # a proof sheet's plain dark ground (the library's fourth stamp; P2C-62 (g))
    icon = lambda b, name, **kw: scr.add(picture(b, art.path(ICON, S=S, box=b), name=name, **kw))

    def safe_ring(box, share, name):
        d = box.w * share
        scr.add(ring(Box(box.cx - d / 2, box.cy - d / 2, d, d), GUIDE, GUIDE_W, name=name))

    # ---- the foot band: a marked box for each export file that is owed, at one share of its file
    owed = [(round(px * OWED_SHARE), said) for px, said in OWED]
    owed_h = owed[0][0] + S.pad_s + cap_h(S)
    foot, top = S.page.cut_bottom(owed_h, 2 * S.pad)
    lay(S, scr, foot, [(px, px, said,
                        lambda b, said=said: scr.add(w.placeholder(S, b, f'{said}: export file owed', words=False))) for px, said in owed], S.pad)

    # ---- the master: a full square, no rounded corner, no border, no shadow (LR159), as large as its room holds
    side = top.h - S.pad_s - cap_h(S)
    left, right = top.across([side, None], 3 * S.pad)
    lay(S, scr, left, [(side, side, 'Square master, 1254 px', lambda b: icon(b, 'app icon master'))])

    # ---- the cuts the stores and the launchers make, each from the master; the rings are the plan's safe zones
    def play(b): icon(b, 'icon, Google Play cut', radius=round(CUT * PLAY_RADIUS))
    def maskable(b): icon(b, 'icon, maskable'); safe_ring(b, 2 * SAFE_CIRCLE, 'maskable safe circle')
    def adaptive(b):
        scr.add(rect(b, ADAPTIVE_GROUND, name='adaptive ground'))
        icon(b.centre(CUT * ADAPTIVE_ART, CUT * ADAPTIVE_ART), 'icon, adaptive foreground')
        safe_ring(b, ADAPTIVE_SAFE, 'adaptive safe zone')
    cells = [(CUT, CUT, 'Play: corners cut at 30%', play), (CUT, CUT, 'Maskable: safe radius 40%', maskable),
             (CUT, CUT, 'Android: safe 66 of 108', adaptive)]
    y = lay(S, scr, right, cells, S.pad)

    # ---- the small sizes at their true pixels, feet on one line
    room = Box(right.x, y + 2 * S.pad, right.w, right.y1 - y - 2 * S.pad)
    y = lay(S, scr, room, [(px, px, said, lambda b, px=px: icon(b, f'icon, {px} px')) for px, said in TRUE_SIZES], S.pad)

    # ---- the icon as a player meets it: 60 and 32 px on a dark and on a light home screen, the name under the larger
    #      (`menu.app.name`). The name under the icon is the system's label, not a line of the game: it never takes
    #      the game's Text size (the lead's mail of 9:31 PM MT, Dec 1, 2026). It is measured and laid at its 100%
    #      size at every Text size (the library's `text(..., scales=False)`), so the two tiles keep one width.
    S0 = shapes.at(S, 1)
    name_w = w.width_of(S0, K('menu.app.name'), 'fine'); col = max(HOME[0], name_w)
    gw = S.pad + col + S.pad + HOME[1] + S.pad
    gh = S.pad + HOME[0] + S.pad_s / 2 + S0.line_h('fine') + S.pad
    def ground(colour, on):
        def draw(b):
            scr.add(rect(b, colour, name=f'home screen ground, {on}'))
            a = Box(b.x + S.pad + (col - HOME[0]) / 2, b.y + S.pad, HOME[0], HOME[0])
            icon(a, f'icon, {HOME[0]} px, on {on}', radius=round(HOME[0] * PLAY_RADIUS))
            c = Box(b.x + S.pad + col + S.pad, a.y1 - HOME[1], HOME[1], HOME[1])
            icon(c, f'icon, {HOME[1]} px, on {on}', radius=round(HOME[1] * PLAY_RADIUS))
            scr.add(w.text(S, Box(b.x + S.pad, a.y1 + S.pad_s / 2, col, S0.line_h('fine')), K('menu.app.name'), 'fine', scales=False, on='dark' if on == 'dark' else 'parchment',     # the library's dark ink on the light ground
                           name=f'app name, on {on}'))
        return draw
    room = Box(right.x, y + 2 * S.pad, right.w, right.y1 - y - 2 * S.pad)
    lay(S, scr, room, [(gw, gh, f'60 and 32 px on {colour}', ground(colour, on)) for colour, on in GROUNDS], S.pad)

    scr.propose('The sheet is laid once, on the computer\'s canvas. Why: an icon is not a device screen '
                '(SCREENS-menus.md line 592), and there one unit is one pixel, so the small sizes are true.')
    scr.propose('The three cuts wear rings at the plan\'s safe zones (Google Play 30% corners, the maskable circle at '
                'radius 40%, Android 66 of 108). The board draws none. Why: whether the helmet clears each cut is '
                'seen only so (SCREENS-menus.md lines 414 to 421).')
    scr.propose('On the two home-screen grounds the icons wear Google Play\'s 30% corner, the one corner the plan '
                'states, and the name stands under the 60 px icon. The board draws them square and with no name. Why: '
                'the list asks for the icon and the name under it, and this is how a player meets it.')
    return scr.layout()
