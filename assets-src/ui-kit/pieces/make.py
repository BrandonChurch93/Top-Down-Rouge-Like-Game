#!/usr/bin/env python3
"""The kit's pieces made from kept takes: each a picture of this folder, made by this script from the tool's
file under original/takes/, which stays as it came.

    python3 assets-src/ui-kit/pieces/make.py            writes the pieces
    python3 assets-src/ui-kit/pieces/make.py --check    writes nothing; exit 1 when a piece is not what the take gives now

What is done to a take, in this order, and nothing else: (1) turned by whole quarter turns where the layout
draws the piece another way up than the tool drew it (no pixel is made by a quarter turn); (2) its inside
set whole: the tool leaves the inside of a shape at an alpha of 250 to 254 (MEASURED, RECIPE.md, Takes), and
a pixel that near whole is made whole, so no ground shows through a solid icon; (3) cut to its drawn box;
(4) reduced once, whole, to the kit's icon size (Lanczos, on colour times alpha, so no dark fringe);
(5) where the piece is `square`, laid in the middle of a clear square of that size.
Where a piece is held to the line of one of the kit's icons (`line_of`), step (4) reduces it further, so that
its line is as wide a part of the square as that icon's line is of the icon's own height: laid at the height
the layout gives the icon, the two lines are then equally wide, and the piece carries the clear margin itself
(the layout is not touched). Both lines are measured here, on the files (`line`); neither is typed.
A MIRRORED piece (`mirror`, KIT 12) is none of that: the kit's own picture, `take`, turned left to right, pixel
for pixel, and nothing else done to it: no pixel is made, none is lost, the size is the picture's. Its `take`
is no tool's take but a file of the kit under original/, which stays as it came.
A CUT piece (`cut`, the Defeat art; the lead's order of Dec 3, 2026, 8:14 PM MT) is none of that either: a
box of the picture Brandon picked (`take`, its byte copy under original/picked/), pixel for pixel: no pixel
is made, scaled or repainted. The boxes are those of cut B of the working sheet (proof_defeat_art.py,
KNIGHT_AND_SWORD and KNIGHT with that script's 7 px above and below; READ on the picture, RECIPE of the sheet).
A CUT MADE FREE (`free`, KIT 78: the fallen knight with his sword; KIT 88: the knight alone, in a box of his
own that holds his lower hand and his shadow) is that box under an alpha of its own: the
hand-set outline of free/outline.json (free/cut.py: no net, no model), over a shadow and a pool of one ink. The
knight's and the sword's colours are the picked picture's px; the ground's are gone.
A FIGURE CUT ALONE (`alone`, the Title's default rider; the lead's ruling of Dec 5, 2026, 12:51 AM MT, (6): "you
hand the default figure's cut on clear as a row of its own (the approved KN1-1 ...), NOT APPROVED as a cut") is
a `cut` of a sheet on clear with the paint of its neighbours, which reaches into its box, made clear: the
record's own rule of a figure of a sheet (research/round7/compose/art/artlib.py l.33 to l.57, `piece`: the
painted pixels, alpha over 8, joined by `join` px into figures; a figure that lies whole in the box is kept, and
every pixel of no kept figure is made clear). No pixel is made, scaled or repainted, and NO ALPHA IS LIFTED: a
pixel kept is the approved picture's pixel, a pixel not kept keeps its colour and gets the alpha 0. The box and
the `join` are the record's row `knight` (research/round7/compose/art/art_index.json: `box` [38, 238, 792, 543],
`join` 6), places on the picture in its own px, no number of the game.
THE TWO CHESTS SEEN FROM THE FRONT (`chest`, KIT 24; the lead's words of Dec 4, 2026, 7:47 and 7:57 AM MT: "The
alpha is lifted when it is cut as a piece, by script, and the cut says so"; "both cut on canvases of one width,
the body at one scale, the open one taller by its lid"). Each take: (1) ITS ALPHA IS LIFTED: the tool leaves the
inside of a shape at an alpha of 250 to 254 (the open take holds no pixel at 255 at all, MEASURED, RECIPE.md),
and every pixel that near whole is made whole (step (2) above, the same rule); (2) cut to its drawn box; (3) the
body is measured on the picture (`body`: its waist, the narrowest row between the feet's widest row and the
picture's widest row, and the middle of that row), and the take whose body is the wider is reduced once, whole
(Lanczos, on colour times alpha), so that the two waists are one width, and its alpha lifted once more by the
same rule (the reduction leaves pixels that near whole at the shape's edge): no picture is enlarged; (4) each is laid
on a clear canvas of one width for both, its waist's middle on the canvas's middle, its foot on the canvas's
foot, no clear row under it: laid in two boxes of one width that stand on one line, the body is at one place
and one scale, and the open chest is the taller by its lid. No pixel is repainted, but for:
THE OPEN CHEST'S LID RIMMED IN IRON (`lid`, KIT 24; the manager's BUILD-53, point 11 (a), by the lead's mail of
Dec 4, 2026, 8:47 AM MT: "THE FIRST FAULT to mend: the open lid is rimmed in gold where the closed lid is banded in
iron (an edit of the take, or by script: your way)"). By script, after step (2) and before any scaling
(`iron_lid`): THE COLOUR of the lid's rim, of its corner blocks, its clasp and its hinge blocks is set to the iron
of the chest's own body, and nothing else: no alpha is touched, no shape is moved, no pixel under the lid's neck
and none of the lid's wood, straps or inner walls is repainted. Each pixel of the rim keeps its place in the
rim's order from dark to light and takes the tone of the same place in the order of the body's iron, in the
iron's own tint: the rim's hammered face, its lit edges and its dark line stay as drawn, in iron. No rivet is
painted on it. What is the rim is READ on the picture (`iron_lid`), not typed.
THE DIVIDER'S PARTS (`divider`, KIT 24; the lead's words of 7:47 AM MT: "offer the whole divider as three parts in
one box, the star at the box's height, each arm laid ALONG to the box's end at the thickness the box's height
gives it"). The take holds an arm, the star and an arm, with clear columns between (read here, not typed). Each
part is a box of the take, pixel for pixel but for the lifted alpha, on the take's whole drawn rows, so that an
arm is as high a picture as the star and a box of the rule's height gives it its own thickness beside the star:
`star` the star's columns, as it stands; `arm` the left arm's columns and the clear columns up to the star (the
gap the take leaves there is the arm's own, so the three boxes of a rule abut). The right arm is the same piece
mirrored by the layout (`flip`, src/ui/compose.ts l.821): no second picture is made. Nothing is scaled.
A PIECE DRAWN ANEW IN A STYLE'S COLOUR (`restyled`, KIT 42; the lead's order of Dec 5, 2026, 12:32 PM MT: the
attack-entry chevrons "are to be drawn from the kits icon.chevrons, the double chevron, in the styles danger colour
... with a dark edge and no box", "the cut large enough for the largest place it is drawn") is none of that: no
tool's take and nothing generated. Its `take` is the kit's own picture (a file under original/, which stays as it
came), and TWO SHAPES ARE READ ON IT, none typed: the whole shape (its alpha) and its face (the px lighter than
the picture's own dark edge: the two are parted where the picture's lights part best, `parted`). Each shape is
drawn at `times` the picture's size: enlarged smoothly, far past that size, cut at its half, and reduced to the
size by whole squares of px, so an outline is as sharp at the larger size as the picture's own is at its own (a
picture enlarged as it stands would be soft at its outlines: that is not done). THE FACE is painted in the
style's colour (`fill`, a treatment of src/data/ui/styles.json, read by name) in the picture's own light and
shade: each px the style's colour times the picture's light there over the face's middle light, so the face's
middle px is the style's colour itself (the shade alone is enlarged as it stands: it has no outline). THE EDGE is
the picture's own dark edge in its own colour (the middle colour of its dark px, read), AS WIDE AGAIN OUTSIDE THE
SHAPE: the whole shape is grown by the edge's own width (read on the picture: twice the middle depth of its dark
px under the outline), since the picture stands on the ground with no plate under it, beside the lane's ground
danger mark (game-plan/BALANCE-feel.md l.127: "paired with the lane's full ground danger mark"). The piece's box is `times` the picture's and a clear margin of whole px all round for the wider
edge. (The app builder's sheet, WAY 2, which the lead picked, shows the chevrons so: shaded, on a dark edge
wider than the icon's own.)
TWO WORDS MORE OF `restyled` (KIT 43, the cures the lead asked to see on Dec 5, 2026, 2:26 PM MT;
assets-src/ui-kit/pieces/chevrons_cures.py lays them on a sheet): `edge`, the whole dark edge that many times as
wide, the more of it all outside the shape; `pale`, a line of a colour just inside the dark edge, a share of the
dark edge's width wide. Absent, the picture is as it was in KIT 42, byte for byte.
`edge` IS THE CHEVRONS' ROW'S WORD SINCE KIT 44 (the lead's ruling of Dec 5, 2026, 2:37 PM MT, on that sheet:
"RULED: (a), your pick, the dark edge half again as wide"; "(c) gains nothing over (a); (d) reads at 96 px and
stays thin at 56 px, not taken"): the edge inside the shape stays the picture's own, the edge outside it is twice
that, and the clear margin grows to hold it. `pale` is no row's word: the lead's working pick of the pale line
was changed by the same ruling.
A PIECE IN TWO COLOURS OF THE PLAN'S TABLE (`gilded`, KIT 46; the lead's order of Dec 5, 2026, 2:51 PM MT, for
O1629, the elite's edge marker: "the kits guide arrow in the rims gold with the dark line outside"; his ruling of
4:08 PM MT after the look at KIT 45's sheet: "(1) no take; (2) a row icon.guide_arrow.elite; (3) the arrow laid
WHOLE, never off; (4) the takes own dark edge"). The take is the row `icon.guide_arrow`'s, taken as that row
takes it (a quarter turn, its inside set whole, cut to its drawn box). Its whole px are parted into its dark edge
and its lit face where their lights part best (`parted`). COLOUR: the face is the colour named `face`, each px by
the take's own shade (its light over the face's middle light, so the face's middle colour is the named colour);
the edge is the colour named `edge`; between the two the take's own soft px mix them. Both colours are read by
name from src/data/settings.json (game-plan/LEAD-RULINGS.md l.232, LR175). SHAPE: the take's, px for px: the
edge is as wide as the take draws it and nothing is grown (the ruling's (4)). Then the one reduction every piece
has, to the height the trim's plan asks (pipeline/art/ui_kit.trim.mjs `RECUT_AS`: the height the page draws the
chest's marker at its largest, beside which the binder lays this arrow in a square box).
A piece is bound to its name in binds.json only after the lead has seen its take.
Needs Pillow; a gilded piece numpy and scipy; a piece with `line_of`, a chest, a part of the divider and a restyled piece need numpy (`line_of`, `lid` and a restyled piece scipy too). Reads
no clock and no random number.
"""
import io, json, math, os, sys
from PIL import Image, ImageChops

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(HERE)

# PICKS
# The kit's icon size: the height of the piece. The kit's own line icons are that large: icon.pause is 75 x 78,
# icon.skip 75 x 62, icon.banish 72 x 72 (MEASURED, original/redraw/). The largest an arrow is drawn in the
# four windows is far below it (19.5 px on the wide window, src/ui/layouts/hud/hud_guide_arrows_off_computer.json).
ICON = 75
# A PIECE REDUCED ONCE FROM A TAKE IS MADE AT THE HEIGHT OF ITS WIDEST DRAW (the lead's rulings of Dec 5, 2026,
# 2:12 AM MT, "no picture under its widest draw", and 2:18 AM MT, (a): "the four icons (resume, restart, quit,
# close) cut again from their 1254 px takes at their widest draw ...: free and exact"). The height is the
# measure's, by the piece's name (assets-src/ui-kit/trim/asked.json `recut`, written by
# pipeline/art/ui_kit.trim.mjs from the game's own composer in every window the game is shown or recorded in);
# a piece the measure does not name keeps the kit's icon size. What a piece is of its take does not change: the
# same box, the same share of a square, the same line beside the kit's; only how many px it is made at.
RECUT = os.path.join(SRC, 'trim', 'asked.json')
HIGH = {n: r['high'] for n, r in (json.load(open(RECUT, encoding='utf8')).get('recut', {}) if os.path.exists(RECUT) else {}).items()}
# An alpha this high is whole: the tool's inside is 250 to 254.
WHOLE = 250
# A pixel fainter than this is not drawn: the drawn box is cut by it.
DRAWN = 8

# The picture Brandon picked for Defeat (game-plan/LEAD-RULINGS.md l.101, LR75), the clean copy, byte for byte.
PICKED = 'original/picked/Rouge lite Game - Round 4 UI11-4 - Clean - 1672x941.png'

# The approved picture of the knight on his horse, KN1-1, the left figure of three on the sheet KN1, byte for byte.
KN1 = 'original/picked/Dusk Knight - Approved - KN1-1 - Knight on the horse game view left figure of three on sheet KN1 - 1672x941.png'
PIECES = {
    # The layout draws the arrow pointing up in the marker of the top side and turns it for the other sides
    # (src/ui/edge-marker.ts l.95 on); the tool drew it pointing right: one quarter turn against the clock.
    # PICK, square: the layout gives the arrow one measure, `icon_h`, in a square box (19.5 in 19.5 by 19.5, the
    # same file, node `boss guide arrow`), and the marker of another side turns it by quarter turns; in a square
    # the arrow is that measure across its longer way and keeps its box when turned. It is the size the lead saw
    # the take at and kept (proof/, the icons' sheet of KIT FIELD).
    'icon.guide_arrow.png': {'take': 'original/takes/icon_guide_arrow_t1.png', 'quarter_turns': 1, 'square': True},
    # The close mark of the Level up screen's gold button, where the kit's icon.banish stands too
    # (src/ui/layouts/level_up/hand_pick_banish_computer.json: `icon.close` and `icon.banish`, both `icon_h` 38 on
    # `button.small.gold`). The lead's word of Dec 3, 2026, 6:36 AM MT: "take 2 laid smaller, as a piece with a
    # clear margin so the layout's 38 px gives the banish's line; layout untouched".
    'icon.close.png': {'take': 'original/takes/icon_close_t2.png', 'square': True, 'line_of': 'original/redraw/icon.banish.png'},
    # Pause's three (src/ui/layouts/pause/pause_build_computer.json: `icon.resume` on RESUME, `icon.restart` on
    # RESTART, `icon.quit` on LEAVE). Take 1 of each, kept as pieces at the kit's icon size by the lead's word
    # of Dec 3, 2026, 8:56 AM MT, NOT APPROVED (the faults: binds.json and RECIPE.md). Each stands as the tool
    # drew it: no turn, cut to its drawn box, reduced once to the kit's icon height.
    'icon.resume.png': {'take': 'original/takes/icon_resume_t1.png'},
    'icon.restart.png': {'take': 'original/takes/icon_restart_t1.png'},
    'icon.quit.png': {'take': 'original/takes/icon_quit_t1.png'},
    # The stepper's right arrow (KIT 12). The kit holds one arrow, redraw/icon.stepper.png, pointing left
    # (SEEN); the record's `icon.step_right` is a copy of `icon.step_left` that the record's tool mirrors
    # (research/round7/compose/compose.py l.1326 to l.1327: "the redraw holds one stepper arrow ... and the tool
    # mirrors it"). PICK (the screens' agent's asking of Dec 3, 2026, 3:08 PM MT: `icon.step_right` its own row,
    # the composer flips nothing): the mirror is made here, once, and shipped as a piece of its own.
    'icon.step_right.png': {'take': 'original/redraw/icon.stepper.png', 'mirror': True},
    # The Defeat art, cut B of the working sheet (references/working/Dusk Knight - Working - Defeat art, the four
    # windows, cuts as drawn, no take - RECIPE.md, "B": iPad and sideways phone x 50 to 460, y 418 to 612, the
    # knight whole with his sword; upright phone x 50 to 460, y 418 to 559, the knight whole). Places on the
    # picked picture in its own px, no number of the game. NOT APPROVED: a working picture.
    # KIT 70. `matte`: the cut fades to nothing at its four sides, the alpha alone, every colour as the picked
    # picture holds it (the lead's rule of Dec 6, 2026, 8:51 AM MT: "no straight edge of its own ground shows: the
    # cut fades to nothing at its four sides (a soft matte of the same picture, nothing painted, no take), by at
    # least an eighth of its shorter side"; his YES of 9:58 AM MT, after the sheet of KIT 68: "THE MATTE AS
    # ORDERED: YES"). The same matte as the sheet's (proof_defeat_matte.py, `matted`).
    # KIT 78. `free`: THE KNIGHT WITH HIS SWORD CUT FREE OF HIS OWN GROUND (the lead's rulings of Dec 6, 2026: 12:56 PM
    # MT, "YES, CUT FREE WITH HIS OWN SHADOW"; 1:00 PM MT, the outline with no net; 1:15 PM MT, "the hand outline, the
    # shadow at 0.80, the pool at 0.45" as the working look, and "the upright phone KEEPS THE PICTURE OF TODAY (its own
    # file, the patch with its ground) ...; the wiring you build now is for the computer, the iPad and the phone held
    # sideways alone"). The same box of the picked picture as before, so the layout's box holds it as it did; the
    # alpha is the hand-set outline's (free/outline.json, free/cut.py: no net, no model), over a shadow and a pool of
    # one ink; every colour of the knight and of his sword is the picked picture's px.
    # KIT 88. THE UPRIGHT PHONE'S CUT IS FREE TOO (the lead's ruling of Dec 6, 2026, 2:58 PM MT, a change of that of
    # 1:15 PM: "with the field at 0.60 the upright phone takes the knight cut free at 91.0 as the working look too, so
    # the four windows wear one look"; 3:25 PM MT: "THE PIECE cut free on the upright phone: yours, red first, as KIT 78
    # made the other"). The knight ALONE: his sword lies under this box's foot and is no part of it. The box is the one
    # the sheets of KIT 79 and KIT 84 drew by hand, on which he was ruled (proof_defeat_free.py, UPRIGHT_BOX): the
    # matte's box cut his lower hand (the outline reaches y 563.3), so its foot is 15 px lower, at y 574, where his
    # shadow ends, and its top 3 px lower, at y 421: 410 x 153 where the matte was 410 x 141. `free` names the
    # outlines of free/outline.json a cut holds. No cut keeps the matte now (`matted` stays for one that takes it).
    'art.defeat.knight.sword.png': {'take': PICKED, 'cut': (50, 418, 460, 612), 'free': ('knight', 'sword')},
    'art.defeat.knight.png': {'take': PICKED, 'cut': (50, 421, 460, 574), 'free': ('knight',)},
    # The Title's default rider: the approved KN1-1 alone on clear (the record's row `knight`, its box as left,
    # top, right, bottom; `alone` is the record's `join`). NOT APPROVED as a cut.
    'art.title.rider.png': {'take': KN1, 'cut': (38, 238, 38 + 792, 238 + 543), 'alone': 6},
    # KIT 24. The chest seen from the front, closed and open: take 1 of each, KEPT AS WORKING LOOKS by the lead's
    # words of Dec 4, 2026, 7:47 and 7:57 AM MT, NOT APPROVED (the faults: binds.json and RECIPE.md). The two are
    # made together (`chests`): one width, the body at one scale.
    'chest.front.closed.png': {'take': 'original/takes/chest_closed_t1.png', 'chest': True},
    # Its lid's rim is set in iron by script (`lid`, `iron_lid`; BUILD-53, point 11 (a)).
    'chest.front.open.png': {'take': 'original/takes/chest_open_t1.png', 'chest': True, 'lid': 'iron'},
    # KIT 24. The pointed divider's parts: take 1, KEPT by the lead's word of 7:47 AM MT ("KEEP take 1, no second
    # take ... MEND BY SCRIPT"), NOT APPROVED.
    'divider.arm.png': {'take': 'original/takes/divider_t1.png', 'divider': 'arm'},
    'divider.star.png': {'take': 'original/takes/divider_t1.png', 'divider': 'star'},
    # KIT 36. The square tick badge, empty (the layouts lay `icon.tick` over it): take 1, a WORKING PICTURE, NOT
    # APPROVED, cut and laid by the lead's word of Dec 5, 2026, 8:26 AM MT ("YES, cut it and lay it ... It stays a
    # working picture, NOT APPROVED"). It stands as the tool drew it: its alpha lifted, cut to its drawn box,
    # reduced nowhere here (the trim's plan reduces a plate once, by its height: pipeline/art/ui_kit.trim.mjs).
    # A plate: its two caps are its slanted corners with the upright rim (`plate_caps`), the flat middle its run.
    'badge.iron.png': {'take': 'original/takes/badge_tick_t1.png', 'plate': True},
    # KIT 36. The round seat of a button's icon: take 1, a WORKING PICTURE, NOT APPROVED (the lead's word of Dec 5,
    # 2026, 8:26 AM MT: "the seat a kit picture, the rule drawn by the layout as its other gold lines are,
    # hair-thin as UI5-1 has it; no second take"). The take holds the seat and, right of a clear gap, a rule: the
    # seat alone is taken (`first_figure`), its alpha lifted, cut to its drawn box and reduced once to the height
    # the trim's plan gives it (pipeline/art/ui_kit.trim.mjs, `recut`).
    'button.seat.png': {'take': 'original/takes/icon_seat_t1.png', 'first_figure': True},
    # KIT 42. The attack-entry chevrons' picture: the kit's double chevron (the row `icon.chevrons`, 60 x 44) drawn
    # anew in the styles' `danger` colour, its dark edge as wide again, no box: a WORKING PICTURE, NOT APPROVED.
    # PICK, `times` 2: the least whole multiple of the picture's own size that is not under the largest marker
    # the composed files give in the four judged windows (the upright phone's, 32 units; tests/world/kit/
    # ui_kit.chevrons.test.ts holds both halves of that on the layouts and the window rule, and goes red if a
    # marker grows past it). The app's binder draws it at the marker's side at most (its builder's word of Dec 5,
    # 2026, 1:06 PM MT: the pulse is of strength alone, "the picture never grows").
    # KIT 44. `edge` 1.5: the lead's ruling of Dec 5, 2026, 2:37 PM MT, on the sheet of KIT 43 (the chevrons on a
    # danger mark of their own colour, where the face and the mark's fill part by the dark edge alone): "RULED:
    # (a), your pick, the dark edge half again as wide". The face is the same px as before; the cut grows by the
    # wider margin alone (tests/world/kit/ui_kit.chevrons.test.ts, its last test).
    'icon.chevrons.danger.png': {'take': 'original/redraw/mark.chevron.mark.png', 'restyled': {'fill': 'danger', 'times': 2, 'edge': 1.5}},
    # KIT 46, O1629. The elite's edge marker: the guide arrow's kept take in the rim's gold on the rim's dark
    # (game-plan/LEAD-RULINGS.md l.96, LR70: "The elite's edge arrow is the same gold"; l.232, LR175: the two
    # colours' names). No take is made for it (the lead's ruling of Dec 5, 2026, 4:08 PM MT, (1)); the edge is
    # the take's own (the same ruling, (4)). Its height is the trim's (`recut`, by the chest's marker).
    'icon.guide_arrow.elite.png': {'take': 'original/takes/icon_guide_arrow_t1.png', 'quarter_turns': 1, 'square': True, 'gilded': {'face': 'elite_rim_gold_rgb', 'edge': 'elite_rim_dark_rgb'}},
    # KIT 99. THE TREASURE SHOW'S WORKING PICTURES, NOT APPROVED (the lead's row of Dec 6, 2026, 10:49 PM MT: "a single
    # gold coin, face on and edge on ...; one painted ray of light, soft at its edges, to be laid many times round the
    # open chest; a half-open lid of the chest ... In the kits own gold, cut as the kits other pieces, not_approved in
    # the name"). Take 1 of each, the words of the calls in RECIPE.md (KIT 99).
    # The coin's take holds two figures side by side, the face and the edge (`figure`, counted from the left). Each
    # is cut to its drawn box with its alpha lifted and laid in the middle of ONE clear canvas, the face's own box
    # (the second screens helper's ask of 10:57 PM MT: "the coin's two pictures the same size across and centred, so
    # that a spin is the face squeezed across and swapped for the edge at the thinnest"). Nothing is scaled.
    'coin.face.not_approved.png': {'take': 'original/takes/coin_single_t1.png', 'figure': 0},
    'coin.edge.not_approved.png': {'take': 'original/takes/coin_single_t1.png', 'figure': 1},
    # The ray was painted on black (`light`): a pixel's alpha is its light (its brightest channel, less the ground's
    # own, the brightest the take holds along its four sides), its colour the take's divided by that, so that laid
    # added or laid plain over black it gives the take's px back. Cut to its lit box, its root (the middle of its
    # lowest lit rows) at the middle of the canvas's foot (the same helper: "root at the middle of the foot, upright,
    # straight colour with its own alpha ... its strength is the piece's alpha").
    'light.ray.not_approved.png': {'take': 'original/takes/light_ray_t1.png', 'light': True},
    # The chest half open: its body at the scale of the two chests of KIT 24 and on their canvas (`chest_as`: the
    # piece whose waist and whose canvas it takes), the foot on the canvas's foot, the body in its middle. It is
    # made AFTER them and moves neither (`chests` does not hold it).
    'chest.front.half.not_approved.png': {'take': 'original/takes/chest_half_t1.png', 'chest_as': 'chest.front.open.png'},
}
# A pixel more than half there is of the shape: what a row's or a column's width is counted by.
HALF = 127
# The styles of the game's words and signs: a restyled piece reads its fill there by name.
STYLES = os.path.join(os.path.dirname(os.path.dirname(SRC)), 'src', 'data', 'ui', 'styles.json')
# The plan's table of settings: a gilded piece reads its two colours there by name.
SETTINGS = os.path.join(os.path.dirname(os.path.dirname(SRC)), 'src', 'data', 'settings.json')
# A restyled piece's shapes are enlarged this many times past the piece's size before they are cut at their half
# and reduced by whole squares (a way of drawing, no size of the game).
FINER = 8


def line(im):
    """The width of a picture's line as a part of its drawn height: twice the middle value of the distance to
    the edge along the ridge of the drawn shape (the points no neighbour is deeper than). Drawn: more than half
    there."""
    import numpy as np
    from scipy import ndimage
    a = np.array(im.convert('RGBA').getchannel('A')) > 127
    ys = np.where(a)[0]
    deep = ndimage.distance_transform_edt(a)
    ridge = (deep == ndimage.maximum_filter(deep, size=3)) & a & (deep > 1)
    return 2 * float(np.median(deep[ridge])) / (int(ys.max()) - int(ys.min()) + 1)


def png(im):
    out = io.BytesIO()
    im.save(out, 'PNG', optimize=False, compress_level=9)
    return out.getvalue(), im.size


def lifted(im):
    """The picture with its alpha lifted: every pixel as near whole as the tool leaves an inside is made whole."""
    im = im.convert('RGBA')
    im.putalpha(im.getchannel('A').point(lambda v: 255 if v >= WHOLE else v))
    return im


def drawn(im):
    """The picture cut to its drawn box."""
    return im.crop(im.getchannel('A').point(lambda v: 255 if v > DRAWN else 0).getbbox())


def body(im):
    """A chest's body, measured on the picture cut to its drawn box: (the waist's width, the waist's middle from
    the picture's left side). A row's width is from its first to its last pixel of the shape. From the foot up
    the rows widen over the feet's plates, narrow to the body's wall and widen again to the corner plates under
    the lid: the waist is the narrowest row between the feet's widest row (the widest of the lower half of the
    way up to the picture's widest row) and the picture's widest row."""
    import numpy as np
    a = np.array(im.getchannel('A')) > HALF
    first = np.where(a.any(axis=1), a.argmax(axis=1), 0)
    last = np.where(a.any(axis=1), a.shape[1] - 1 - a[:, ::-1].argmax(axis=1), -1)
    wide = last - first + 1
    foot = len(wide) - 1
    widest = int(wide.argmax())
    feet = widest + (foot - widest + 1) // 2 + int(wide[widest + (foot - widest + 1) // 2:].argmax())
    waist = widest + 1 + int(wide[widest + 1:feet].argmin())
    return int(wide[waist]), (int(first[waist]) + int(last[waist]) + 1) / 2


# READ on the open take (px and tones of the take's own picture, no number of the game).
# Gold as against the lid's wood and iron: a pixel at least this light (its greatest channel, of 1) and at least
# this far from red (its hue, in degrees). The rim's gold is nowhere dimmer or redder but in its dark line; the
# lid's wood beside it is (MEASURED: the rim 0.58 to 1.00 and 28 to 60 degrees; the inner wall 0.31 to 0.57).
LIGHT = 0.58
WARM = 28
# The LIGHT GOLD of the body's rim, lit from inside the chest: far lighter and yellower than the lid's wood ever
# is. The body's back rim, on which the open lid stands, is the first row under the lid's widest row that is
# light gold along more than half its width.
LIT = 0.9
YELLOW = 38
# Iron, as the body's bands are drawn: a grey pixel (its least channel no further than this from its greatest,
# as a part of the greatest), neither a rivet's glint nor the dark line.
GREY = 0.30
DIM, GLINT = 0.12, 0.75
# A gap in the rim's gold narrower than this, in px of the take, is of the rim: a dent of its hammered face.
GAP = 5


def iron_lid(im):
    """The open chest, cut to its drawn box and not scaled, with the rim of its lid set in the iron of its body.
    THE LID: the rows above the neck, the narrowest row of the lower half of the way from the top down to the
    picture's widest row. THE RIM, read on the rows of the lid's middle third, from the left: from the outline in
    to the last pixel of gold before the inner wall's dark; the rim is that deep all the way round. ITS BLOCKS (the corner blocks, the
    clasp, the hinge blocks): the gold that hangs on the rim and stands no deeper than twice the rim. Above the
    body's back rim that is the whole of it; from the back rim's top line down to the neck, the columns the rim
    and its hinge blocks hold on the last row above that line, straight down: the back rim itself stays gold.
    The pixels half there at the outline keep their tone and take the iron's tint, so no gold line is left round
    the iron."""
    import numpy as np
    from scipy import ndimage
    a = np.array(im.convert('RGBA'))
    rgb = a[..., :3] / 255.0
    most, least = rgb.max(axis=2), rgb.min(axis=2)
    span = np.maximum(most - least, 1e-6)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    hue = np.where(most == r, ((g - b) / span) % 6, np.where(most == g, (b - r) / span + 2, (r - g) / span + 4)) * 60
    tone = rgb @ np.array([0.2126, 0.7152, 0.0722])
    shape = a[..., 3] > HALF
    wide = shape.sum(axis=1)
    rows = np.arange(a.shape[0])[:, None]
    widest = int(wide.argmax())
    neck = widest // 2 + int(wide[widest // 2:widest].argmin())
    lid_widest = int(wide[:neck].argmax())
    gold = shape & (most >= LIGHT) & (hue >= WARM)
    lit = (shape & (most >= LIT) & (hue >= YELLOW)).sum(axis=1) / np.maximum(wide, 1)
    back = lid_widest + int(np.flatnonzero(lit[lid_widest:neck] > 0.5)[0])
    # The rim's depth, on the lid's widest row, from the left: the outline's dark, then gold, then the wall's dark.
    # (A pixel or two of the hammered face fall out of the gold: a gap of under GAP px is of the rim. The middle
    # value over the rows of the lid's middle third, where the rim runs straight down.)
    depths = []
    for y in range(neck // 3, neck - neck // 3):
        row = ndimage.binary_closing(gold[y, int(shape[y].argmax()):][:a.shape[1] // 4], structure=np.ones(GAP))
        first = int(row.argmax())
        depths.append(first + int((~row[first:]).argmax()))
    rim = int(np.median(depths))
    deep = ndimage.distance_transform_edt(shape)
    above = shape & (rows < back)
    core = above & (deep <= rim)
    label, _ = ndimage.label(core | (above & gold & (deep <= rim + rim)))
    kept = np.unique(label[core])
    mask = np.isin(label, kept[kept > 0])
    mask = ndimage.binary_fill_holes(ndimage.binary_closing(mask, structure=np.ones((5, 5))) & above) & above
    # From the back rim's top line down to the neck: the columns held on the last row above it, on each side.
    last = np.flatnonzero(mask[back - 1])
    middle = a.shape[1] // 2
    left, right = int(last[last < middle].max()), int(last[last >= middle].min())
    cols = np.arange(a.shape[1])[None, :]
    mask |= shape & (rows >= back) & (rows < neck) & ((cols <= left) | (cols >= right))
    soft = (a[..., 3] > 0) & ~shape & ndimage.binary_dilation(mask, iterations=2) & (rows < neck)
    iron = shape & (rows >= neck) & (most - least < GREY * most) & (most > DIM) & (most < GLINT)
    tones = np.sort(tone[iron])
    tint = rgb[iron].mean(axis=0) / tone[iron].mean()
    was = tone[mask]
    place = np.argsort(np.argsort(was, kind='stable'), kind='stable') / (len(was) - 1)
    out = rgb.copy()
    out[mask] = np.clip(np.quantile(tones, place)[:, None] * tint[None, :], 0, 1)
    out[soft] = np.clip(tone[soft][:, None] * tint[None, :], 0, 1)
    a[..., :3] = (out * 255 + 0.5).astype(np.uint8)
    return Image.fromarray(a, 'RGBA'), {'neck': neck, 'back rim': back, 'rim': rim, 'px': int(mask.sum()), 'px half there': int(soft.sum())}


LID = {}


def chests():
    """The two chests, by name: one canvas width, the body at one scale and in the canvas's middle, the foot on
    the canvas's foot."""
    import math
    cut = {name: drawn(lifted(Image.open(os.path.join(SRC, spec['take'])))) for name, spec in PIECES.items() if spec.get('chest')}
    for name in cut:
        if PIECES[name].get('lid') == 'iron': cut[name], LID[name] = iron_lid(cut[name])
    narrow = min(body(im)[0] for im in cut.values())
    for name, im in cut.items():
        k = narrow / body(im)[0]
        # (Lifted once more after the reduction: a pixel the reduction leaves that near whole is made whole too.)
        if k < 1: cut[name] = drawn(lifted(im.convert('RGBa').resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS).convert('RGBA')))
    half = max(math.ceil(max(body(im)[1], im.width - body(im)[1])) for im in cut.values())
    out = {}
    for name, im in cut.items():
        clear = Image.new('RGBA', (half + half, im.height), (0, 0, 0, 0))
        clear.paste(im, (round(half - body(im)[1]), 0))
        out[name] = clear
    return out


def divider(spec):
    """A part of the divider: a box of the take on its whole drawn rows, its alpha lifted, nothing scaled."""
    import numpy as np
    im = lifted(Image.open(os.path.join(SRC, spec['take'])))
    a = np.array(im.getchannel('A')) > DRAWN
    rows = np.where(a.any(axis=1))[0]
    cols = a.any(axis=0)
    # The runs of drawn columns: an arm, the star, an arm.
    edges = np.flatnonzero(np.diff(np.concatenate(([0], cols.astype(np.int8), [0]))))
    runs = list(zip(edges[::2], edges[1::2]))
    if len(runs) != 3: raise SystemExit(f'pieces: {spec["take"]} holds {len(runs)} runs of drawn columns, not an arm, the star and an arm')
    (arm, _), (star, star_end), _ = runs
    box = {'arm': (arm, star), 'star': (star, star_end)}[spec['divider']]
    return im.crop((int(box[0]), int(rows[0]), int(box[1]), int(rows[-1]) + 1))


def caps(im):
    """An arm's caps, read on the piece: (the pointed tip, the notched end with the gap to the star), in px along
    the piece. A column's thickness is its count of pixels of the shape. The tip: up to the last column of the
    first half whose thickness is more than one px off its neighbour's (the tip rounds there). The end: all that
    lies after the last column of the arm's greatest thickness. Between the two the arm is a plain taper."""
    import numpy as np
    t = (np.array(im.getchannel('A')) > HALF).sum(axis=0).astype(int)
    steps = np.abs(np.diff(t))
    tip = int(np.flatnonzero(steps[: len(t) // 2] > 1).max()) + 1
    end = len(t) - 1 - int(np.flatnonzero(t == t.max()).max())
    return tip, end


# A pixel this light is of the gold rim, not of the iron face nor of the rim's dark lines (0 to 255, the
# picture's own lightness: the face of the take lies under 30, its rim's gold over 120).
RIM_LIGHT = 90
# The rim's inner edge lies flat where it is within this many px of its place at the plate's middle.
FLAT = 2


def plate_caps(im):
    """A cornered plate's caps, read on the piece: the columns at each end before the rim's inner edge lies flat,
    at the top and at the bottom alike (the slanted corners and the upright rim end there). Between the two the
    plate is a flat face under a straight rim and over one: its run."""
    import numpy as np
    a = np.array(im.convert('RGBA')).astype(int)
    gold = (a[..., 3] >= WHOLE) & ((a[..., 0] * 299 + a[..., 1] * 587 + a[..., 2] * 114) // 1000 > RIM_LIGHT)
    h, w = gold.shape
    rows = np.arange(h)[:, None]
    top = np.where(gold & (rows < h // 2), rows, -1).max(axis=0)
    bottom = np.where(gold & (rows >= h // 2), rows, h).min(axis=0)
    flat = np.flatnonzero((np.abs(top - top[w // 2]) <= FLAT) & (np.abs(bottom - bottom[w // 2]) <= FLAT))
    runs = np.split(flat, np.flatnonzero(np.diff(flat) > 1) + 1)
    run = max(runs, key=len)
    return int(run[0]), int(w - 1 - run[-1])


def first_figure(im):
    """The picture's first figure from the left: all that lies left of its widest stretch of clear columns that
    has something drawn on both sides of it."""
    import numpy as np
    inked = np.flatnonzero((np.array(im.getchannel('A')) > DRAWN).any(axis=0))
    gaps = np.diff(inked)
    at = int(np.argmax(gaps))
    if gaps[at] <= 1: raise SystemExit('pieces: a picture said to hold two figures holds one')
    return im.crop((0, 0, int(inked[at]) + 1, im.height))


def figure(im, at):
    """One figure of a picture that holds two side by side, counted from the left: all that lies on one side of the
    widest stretch of clear columns that has something drawn on both sides of it."""
    import numpy as np
    inked = np.flatnonzero((np.array(im.getchannel('A')) > DRAWN).any(axis=0))
    gaps = np.diff(inked)
    gap = int(np.argmax(gaps))
    if gaps[gap] <= 1: raise SystemExit('pieces: a picture said to hold two figures holds one')
    return im.crop((0, 0, int(inked[gap]) + 1, im.height)) if at == 0 else im.crop((int(inked[gap + 1]), 0, im.width, im.height))


def coin(spec):
    """A view of the coin, in the middle of a clear canvas as large as the face's drawn box."""
    take = Image.open(os.path.join(SRC, spec['take'])).convert('RGBA')
    face, own = drawn(lifted(figure(take, 0))), drawn(lifted(figure(take, spec['figure'])))
    if own.width > face.width or own.height > face.height: raise SystemExit('pieces: a view of the coin is larger than its face')
    clear = Image.new('RGBA', face.size, (0, 0, 0, 0))
    clear.paste(own, ((face.width - own.width) // 2, (face.height - own.height) // 2))
    return clear


# The ray's root is read on this share of its lit height, from the foot up (a share of the take's own picture).
ROOT_SHARE = 0.01


def light(spec):
    """A light painted on black, cut from it by its own light: (the piece, the ground's light, the root's column)."""
    import numpy as np
    rgb = np.array(Image.open(os.path.join(SRC, spec['take'])).convert('RGB')).astype(np.float64)
    most = rgb.max(axis=2)
    ground = float(max(most[0].max(), most[-1].max(), most[:, 0].max(), most[:, -1].max()))
    a = np.clip((most - ground) / (255 - ground), 0, 1)
    colour = np.where(most[..., None] > ground, rgb / np.maximum(most[..., None], 1) * 255, 0)
    out = np.dstack([colour, a * 255]).round().astype(np.uint8)
    lit = out[..., 3] > 0
    rows, cols = np.flatnonzero(lit.any(axis=1)), np.flatnonzero(lit.any(axis=0))
    top, foot = int(rows[0]), int(rows[-1])
    low = out[max(top, foot - max(1, round((foot - top + 1) * ROOT_SHARE)) + 1):foot + 1, :, 3].astype(np.float64)
    root = float((low.sum(axis=0) * np.arange(low.shape[1])).sum() / low.sum())
    half = int(np.ceil(max(root - cols[0], cols[-1] + 1 - root)))
    left = int(round(root)) - half
    if left < 0 or left + 2 * half > out.shape[1]: raise SystemExit('pieces: the ray leaves its take when its root is set in the middle')
    return Image.fromarray(out[top:foot + 1, left:left + 2 * half], 'RGBA'), ground, root


def low_body(im):
    """A chest's body where a raised lid is wider than the body: `body` read on the picture from its middle row down
    (the body's corner plates are then the widest row), given in px of the whole picture."""
    top = im.height // 2
    return body(im.crop((0, top, im.width, im.height)))


def chest_as(spec):
    """A chest at the scale and on the canvas of another piece of the kit, already made: its waist as wide as that
    piece's, its body in the canvas's middle, its foot on the canvas's foot, the canvas as wide AND as high as that
    piece's (clear over a lower chest), so that a box which lays the one whole lays the other at the same scale with
    its foot and its sides on the same px (MEASURED on the stills of chest_lands and chest_open: the game lays a
    chest whole and in the middle of its box, so two canvases of two heights stand on two feet)."""
    as_ = Image.open(os.path.join(HERE, spec['chest_as']))
    im = drawn(lifted(Image.open(os.path.join(SRC, spec['take']))))
    k = body(as_)[0] / low_body(im)[0]
    if k > 1: raise SystemExit('pieces: a chest would be enlarged to stand at the scale of ' + spec['chest_as'])
    im = drawn(lifted(im.convert('RGBa').resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS).convert('RGBA')))
    left = round(as_.width / 2 - low_body(im)[1])
    if left < 0 or left + im.width > as_.width or im.height > as_.height: raise SystemExit('pieces: a chest is larger than the canvas of ' + spec['chest_as'])
    clear = Image.new('RGBA', as_.size, (0, 0, 0, 0))
    clear.paste(im, (left, as_.height - im.height))
    return clear


def alone(im, box, join):
    """The picture with every pixel made clear that is of no figure lying whole in the box (artlib.py `piece`).
    Painted is an alpha over DRAWN; the painted pixels grown by `join` steps up, down, left and right are the
    figures' ground; a figure is what hangs together on that ground by those four ways. A figure with a painted
    pixel outside the box is not kept: found by spreading, on the ground, from every painted pixel outside the
    box until nothing more is reached. What is reached, and what is no ground at all, gets the alpha 0.
    Only the box with a rim around it is read: a way over the ground from far outside into the box passes, in a
    rim wider than twice `join`, within `join` px of a painted pixel that lies outside the box and in the rim,
    and hangs together with it; so nothing farther away changes what is reached in the box."""
    rim = 3 * join + 1
    near = (max(0, box[0] - rim), max(0, box[1] - rim), min(im.width, box[2] + rim), min(im.height, box[3] + rim))
    whole, im = im, im.crop(near)
    box = (box[0] - near[0], box[1] - near[1], box[2] - near[0], box[3] - near[1])
    a = im.getchannel('A')
    painted = a.point(lambda v: 255 if v > DRAWN else 0)

    def grown(mask):
        # One step up, down, left and right; nothing comes in over an edge (a paste, not a wrapping offset).
        out = mask.copy()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            moved = Image.new('L', mask.size, 0)
            moved.paste(mask, (dx, dy))
            out = ImageChops.lighter(out, moved)
        return out

    ground = painted
    for _ in range(join): ground = grown(ground)
    reached = painted.copy()
    reached.paste(0, box)  # the painted pixels outside the box
    while True:
        more = ImageChops.darker(grown(reached), ground)
        if ImageChops.difference(more, reached).getbbox() is None: break
        reached = more
    kept = ImageChops.darker(ground, ImageChops.invert(reached))
    im.putalpha(ImageChops.darker(a, kept))
    # Outside the rim nothing is judged, and nothing of it is in the cut: the picture is given back whole.
    out = whole.copy()
    out.paste(im, near[:2])
    return out


def parted(values):
    """Where a list of lights parts best into a dark and a light half: the cut that leaves the two halves' means
    farthest apart for their sizes (Otsu's rule). Returns the light a px must pass to be of the light half."""
    import numpy as np
    v = np.sort(np.asarray(values, dtype=np.float64))
    best, cut = -1.0, v[0]
    for i in range(1, len(v)):
        if v[i] == v[i - 1]: continue
        lo, hi = v[:i], v[i:]
        spread = len(lo) * len(hi) * (hi.mean() - lo.mean()) ** 2
        if spread > best: best, cut = spread, (v[i] + v[i - 1]) / 2
    return cut


def restyled(spec):
    """The take drawn anew at `times` its size in a style's colour, its dark edge as wide again outside it.
    Returns the picture, the edge's colour, the style's colour, the edge's width read on the take (px of the
    take) and the clear margin laid round the take's box for the wider edge (px of the piece)."""
    import math
    import numpy as np
    from scipy import ndimage
    how = spec['restyled']
    fill = json.load(open(STYLES, encoding='utf8'))['treatments'][how['fill']]['color']
    if not (isinstance(fill, str) and len(fill) == len('#rrggbb') and fill.startswith('#')): raise SystemExit(f'pieces: the style {how["fill"]} gives no colour of six hex digits')
    fill = tuple(int(fill[i:i + 2], 16) for i in (1, 3, 5))
    im = Image.open(os.path.join(SRC, spec['take'])).convert('RGBA')
    a = np.asarray(im, dtype=np.float64)
    alpha = a[..., 3] / 255
    light = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    whole = a[..., 3] == 255
    cut = parted(light[whole])
    dark = whole & (light < cut)
    lit = whole & ~dark
    edge = tuple(int(round(float(np.median(a[..., c][dark])))) for c in range(3))
    # The face, soft at its rim as the picture is: nothing at the dark px' middle light, whole at the cut.
    low = float(np.median(light[dark]))
    face = np.clip((light - low) / (cut - low), 0, 1) * alpha
    # The face's light and shade: each px's light over the face's middle light; a px that is no face takes the
    # nearest face px's, so the dark edge does not darken the face's rim when the shade is enlarged.
    near = ndimage.distance_transform_edt(~lit, return_distances=False, return_indices=True)
    shade = (light / float(np.median(light[lit])))[near[0], near[1]]
    times = how['times']
    fine = times * FINER
    def enlarged(shape, to):
        return np.asarray(Image.fromarray(shape.astype(np.float32), 'F').resize(to, Image.BICUBIC), dtype=np.float64)
    big = (im.width * fine, im.height * fine)
    outer, inner = enlarged(alpha, big) > 0.5, enlarged(face, big) > 0.5
    inner &= outer
    # The picture's own edge: how deep its dark ring lies under the shape's outline, in px of the take (a ring
    # of one width holds its px evenly from the outline to its depth: the width is twice their middle depth).
    depth = ndimage.distance_transform_edt(outer)
    own = 2 * float(np.median(depth[outer & ~inner])) / fine
    # THE EDGE AS WIDE AGAIN OUTSIDE THE SHAPE: the whole shape grown by the edge's own width, on a canvas with a
    # clear margin of whole px that holds it.
    # (`edge`, a cure looked at in KIT 43 and the chevrons' row's word since KIT 44: the whole dark edge that
    # many times as wide, the more of it all outside the shape; absent, 1.)
    wider = how.get('edge', 1)
    outside = (2 * wider - 1) * own
    margin = math.ceil(outside * times)
    pad = margin * FINER
    grown = ndimage.distance_transform_edt(~np.pad(outer, pad)) <= outside * fine
    size = (im.width * times + 2 * margin, im.height * times + 2 * margin)
    def reduced(shape):
        return np.asarray(Image.fromarray(shape.astype(np.uint8) * 255, 'L').resize(size, Image.BOX), dtype=np.float64) / 255
    whole_shape, its_face = reduced(grown), reduced(np.pad(inner, pad))
    lightness = np.pad(enlarged(shade, (im.width * times, im.height * times)), margin, mode='edge')
    # (`pale`, a cure looked at in KIT 43 and no row's word yet: a line of the colour `colour` just inside the
    # dark edge, `share` of the whole dark edge's width wide, laid on the face's rim; absent, no line.)
    line = None
    if how.get('pale'):
        reach = how['pale']['share'] * 2 * wider * own * fine
        line = reduced(np.pad(inner & (ndimage.distance_transform_edt(inner) <= reach), pad))
        pale = tuple(int(how['pale']['colour'][i:i + 2], 16) for i in (1, 3, 5))
    out = np.zeros((size[1], size[0], 4), dtype=np.uint8)
    for c in range(3):
        faced = np.clip(fill[c] * lightness, 0, 255)
        if line is not None: faced = faced + (pale[c] - faced) * line
        out[..., c] = np.round(edge[c] + (faced - edge[c]) * its_face)
    out[..., 3] = np.round(whole_shape * 255)
    return Image.fromarray(out, 'RGBA'), edge, fill, own, margin


def named_colour(name):
    """A colour of the plan's table (src/data/settings.json), by its name: (r, g, b)."""
    row = json.load(open(SETTINGS, encoding='utf8'))[name]
    if row.get('kind') != 'colour': raise SystemExit(f'pieces: {name} of src/data/settings.json is no colour')
    value = row['value']
    return tuple(int(value[i:i + 2], 16) for i in (1, 3, 5))


def gilded(im, how):
    """A take's picture (its inside whole, cut to its drawn box) in two named colours: its lit face in `face`
    by the take's own shade, its dark edge in `edge`, as wide as the take draws it. Returns (the picture, the
    face's colour, the edge's colour, the edge's width as a share of the picture's longer side)."""
    import numpy as np
    from scipy import ndimage
    face_rgb, edge_rgb = named_colour(how['face']), named_colour(how['edge'])
    a = np.asarray(im.convert('RGBA'), dtype=np.float64)
    alpha = a[..., 3] / 255
    light = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    whole = a[..., 3] == 255
    cut = parted(np.round(light[whole]))
    edge = whole & (light < cut)
    lit = whole & ~edge
    low = float(np.median(light[edge]))
    # The face, soft at its rim as the take is: nothing at the dark px' middle light, whole at the cut.
    face = np.clip((light - low) / (cut - low), 0, 1) * (alpha > 0)
    # The face's light and shade: each px's light over the face's middle light; a px of the edge takes the nearest
    # face px's, so the edge does not darken the face's rim.
    near = ndimage.distance_transform_edt(~lit, return_distances=False, return_indices=True)
    shade = (light / float(np.median(light[lit])))[near[0], near[1]]
    out = np.zeros(a.shape, dtype=np.uint8)
    for c in range(3): out[..., c] = np.round(edge_rgb[c] + (np.clip(face_rgb[c] * shade, 0, 255) - edge_rgb[c]) * face)
    out[..., 3] = a[..., 3]
    # The edge's width: twice the middle depth of its px under the shape's outline, as a share of the longer side.
    depth = ndimage.distance_transform_edt(alpha > 0.5)
    own = 2 * float(np.median(depth[edge])) / max(im.size)
    return Image.fromarray(out, 'RGBA'), face_rgb, edge_rgb, own


# The share of a cut's shorter side over which a matte fades it to nothing at each side (the lead's, Dec 6, 2026,
# 8:51 AM MT: "by at least an eighth of its shorter side").
MATTE = 1 / 8


def matted(im):
    """The cut with its alpha set by a soft matte: nothing at the outermost px of its four sides, whole from MATTE
    of its shorter side inward (rounded up to a whole px), a smooth step between; every colour as it was."""
    im = im.convert('RGBA')
    w, h = im.size
    band = math.ceil(min(w, h) * MATTE)

    def ramp(n):
        out = []
        for i in range(n):
            t = min(1.0, min(i, n - 1 - i) / band)      # px from the nearer side: 0 at the outermost px
            out.append(3 * t ** 2 - 2 * t ** 3)
        return out

    across, down = ramp(w), ramp(h)
    own = list(im.getchannel('A').getdata())
    alpha = Image.new('L', (w, h))
    alpha.putdata([round(own[y * w + x] * down[y] * across[x]) for y in range(h) for x in range(w)])
    im.putalpha(alpha)
    return im


def freed(box, holds):
    """The box of the picked picture cut free of its ground (free/cut.py): the knight, and his sword where the cut
    holds it, under the hand-set outline, over their shadow, over the pool at the strength the lead ruled."""
    sys.path.insert(0, os.path.join(SRC, 'free'))
    import cut
    if os.path.join(SRC, PICKED) != str(cut.PICKED): raise SystemExit('pieces: free/outline.json names another picture than the cut\'s take')
    knight, sword = cut.alphas()
    if holds not in (('knight', 'sword'), ('knight',)): raise SystemExit(f'pieces: a free cut holds the knight, or the knight and his sword, not {holds}')
    return cut.piece(box, 'sword' in holds, knight, sword, pool=cut.POOL_DARK)


def make(spec):
    if spec.get('chest'): return png(CHESTS[spec['take']])
    if 'figure' in spec: return png(coin(spec))
    if spec.get('light'): return png(light(spec)[0])
    if spec.get('chest_as'): return png(chest_as(spec))
    if spec.get('restyled'): return png(restyled(spec)[0])
    if spec.get('divider'): return png(divider(spec))
    if spec.get('plate'): return png(drawn(lifted(Image.open(os.path.join(SRC, spec['take'])))))
    if spec.get('cut'):
        im = Image.open(os.path.join(SRC, spec['take']))
        if spec.get('alone'): im = alone(im.convert('RGBA'), spec['cut'], spec['alone'])
        im = freed(spec['cut'], spec['free']) if spec.get('free') else im.crop(spec['cut'])
        if spec.get('matte'): im = matted(im)
        out = io.BytesIO()
        im.save(out, 'PNG', optimize=False, compress_level=9)
        return out.getvalue(), im.size
    im = Image.open(os.path.join(SRC, spec['take'])).convert('RGBA')
    if spec.get('mirror'):
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
        out = io.BytesIO()
        im.save(out, 'PNG', optimize=False, compress_level=9)
        return out.getvalue(), im.size
    for _ in range(spec.get('quarter_turns', 0)): im = im.transpose(Image.ROTATE_90)
    if spec.get('first_figure'): im = first_figure(im)
    a = im.getchannel('A').point(lambda v: 255 if v >= WHOLE else v)
    im.putalpha(a)
    im = im.crop(a.point(lambda v: 255 if v > DRAWN else 0).getbbox())
    if spec.get('gilded'): im = gilded(im, spec['gilded'])[0]
    high = HIGH.get(spec['name'], ICON)
    k = high / (max(im.size) if spec.get('square') else im.height)
    if spec.get('line_of'): k *= line(Image.open(os.path.join(SRC, spec['line_of']))) / line(im)
    size = (max(1, round(im.width * k)), max(1, round(im.height * k)))
    im = im.convert('RGBa').resize(size, Image.LANCZOS).convert('RGBA')
    if spec.get('square'):
        clear = Image.new('RGBA', (high, high), (0, 0, 0, 0))
        clear.paste(im, ((high - im.width) // 2, (high - im.height) // 2))
        im = clear
    out = io.BytesIO()
    im.save(out, 'PNG', optimize=False, compress_level=9)
    return out.getvalue(), im.size


CHESTS = {}


def main():
    check = '--check' in sys.argv[1:]
    faults = 0
    made = chests()
    for name, spec in PIECES.items():
        if spec.get('chest'): CHESTS[spec['take']] = made[name]
    for name, spec in PIECES.items():
        data, size = make({**spec, 'name': name[:-len('.png')]})
        path = os.path.join(HERE, name)
        if check:
            if not os.path.exists(path) or open(path, 'rb').read() != data:
                faults += 1; print(f'pieces: {name} is not what {spec["take"]} gives now')
        else:
            open(path, 'wb').write(data)
        print(f'pieces: {name} {size[0]} x {size[1]} from {spec["take"]}')
        if spec.get('chest'): print(f'pieces: {name}: its waist {body(made[name])[0]} px wide, its middle at {body(made[name])[1]} of {size[0]}')
        if spec.get('light'): print(f'pieces: {name}: cut from black by its light; the ground\'s light {light(spec)[1]:.0f} of 255, its root at column {light(spec)[2]:.1f} of the take, set at the middle of the foot')
        if spec.get('chest_as'): print(f'pieces: {name}: its waist {low_body(Image.open(io.BytesIO(data)))[0]} px wide, its middle at {low_body(Image.open(io.BytesIO(data)))[1]} of {size[0]}, as {spec["chest_as"]}')
        if name in LID: print(f'pieces: {name}: its lid\'s rim set in iron: {LID[name]}')
        if spec.get('restyled'):
            _, edge, fill, own, margin = restyled(spec)
            print(f'pieces: {name}: {spec["restyled"]["times"]} times the take\'s size and a clear margin of {margin} px; its edge #{"".join(f"{c:02x}" for c in edge)} (read on the take), {own:.2f} px wide on the take and {2 * spec["restyled"].get("edge", 1) - 1:g} times as wide again outside it; its face the style {spec["restyled"]["fill"]}, #{"".join(f"{c:02x}" for c in fill)}, in the take\'s own light and shade')
        if spec.get('gilded'):
            take = Image.open(os.path.join(SRC, spec['take']))
            for _ in range(spec.get('quarter_turns', 0)): take = take.transpose(Image.ROTATE_90)
            _, face, edge, own = gilded(drawn(lifted(take)), spec['gilded'])
            hexed = lambda c: '#' + ''.join(f'{v:02x}' for v in c)
            print(f'pieces: {name}: its face {hexed(face)} ({spec["gilded"]["face"]}), its edge {hexed(edge)} ({spec["gilded"]["edge"]}), the take\'s own, {own * size[1]:.1f} px wide at this size')
        if spec.get('divider') == 'arm': print(f'pieces: {name}: its caps {caps(divider(spec))} px (the tip, the end with the gap)')
        if spec.get('plate'):
            read = plate_caps(Image.open(io.BytesIO(data)))
            print(f'pieces: {name}: its caps {read} px (the left, the right)')
            # The caps the kit lays it by are written by hand in binds.json: held here to what is read on the piece.
            said = json.load(open(os.path.join(SRC, 'binds.json'), encoding='utf8'))['rows'].get(name[:-len('.png')], {}).get('caps')
            if said != list(read):
                faults += 1; print(f'pieces: {name}: binds.json says its caps are {said}, and the piece reads {list(read)}')
    if check: print(f'pieces: {len(PIECES)} checked, {faults} faults')
    sys.exit(1 if faults else 0)


if __name__ == '__main__': main()
