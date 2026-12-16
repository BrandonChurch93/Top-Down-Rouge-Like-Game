#!/usr/bin/env python3
"""THE APPROVED FIGURE AND THE PROMPTS of the Rookery Gargoyle's tougher form, written BEFORE its takes.

  DUSK_KEPT_BLOBS=<folder> python3 -B assets-src/body-la1-rookery-gargoyle-tougher/make-prompts.py      from the repo's root

The road of the Camp Looter's tougher form (assets-src/body-la1-camp-looter-tougher/make-prompts.py), written again
here for this body (the lead's words: bod284a, row O1426, `PAINT THEM`; bod297a (6) and (7), Dec 13, 2026, 8:42 PM MT;
bod324a (5) and bod325a (6), Dec 14, 2026: then the Rookery Gargoyle; bod303a (1): his failing test first):
  1. cuts the tougher form's approved figure off its approved sheet (own.json, `approved`; the sheet is read as git
     holds it, blobs.py): passed-in/<key>-cut.png (its paint alone) and passed-in/<key>-crop.png (on white, what
     the tool is passed). The figures are the pieces of paint that hang together, in reading order; a loose fleck
     goes to the figure whose paint is nearest. crop() is the Looter's, sign for sign.
  2. for every clip a row of ROUNDS names, makes passed-in/<sheet>-room.png: the regular's sheet of that clip with
     room around its row, MADE BY SCRIPT (room_picture), never a take.
  3. writes original/prompts.json: a row a take, `<take>_<clip>.png` -> the prompt, the model named in the call,
     and what is passed in: (1) that crop, (2) the made picture of THE REGULAR'S OWN SHEET of that clip (the file
     its keys are cut from; own.json, `clips`). A take is a redrawing of the regular's sheet figure for figure in
     the tougher form's look, so the pose stays the regular's (game-plan/ENEMIES-rosters.md l.23, `pose stays locked
     to the first form`). A row that stands is never written again: a further take of a clip is a new row (ROUNDS).
WHAT PARTS FROM THE LOOTER'S: the words of WHO, CHANGE, KEEP, STONE, FIRST, CHIP, SIZE, AIM and room(), which are this
body's, each reading of mine marked PICK where it stands; no HEAD (this body changes its stone whole, the head with
it) and no room_fall (room() itself names a row whose figures hang and do not stand on one line); frame() takes the
words of the first figure as an argument, for the regular's sheet of the wingbeats opens with no scale figure
(assets-src/body-la1-rookery-gargoyle/keys.json, `sheets`: no `cal` on t2_move.png; `calAt`); and in main() the two
sentences a row is held to name the band above the wings and not above the heads.
crop(), about(), canvas() and room_picture() are the Looter's, sign for sign.
No row is written before its take is asked (ROUNDS holds them one by one: the lead's bounds of bod297a (6): three
takes a clip, sixteen a body).
The pictures are WORKING pictures (the lead, bod284a and bod297a (7): painted before the look sample and not called
finished before it is approved).
"""
import io, json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
from blobs import blob  # noqa: E402

NAME = os.path.basename(HERE)
REG = NAME[:-len('-tougher')]
MODEL = 'gpt_image_2_6_flare'   # the model the regular's own RECIPE.md names (assets-src/body-la1-rookery-gargoyle/RECIPE.md l.20, its line `- Tool:`)
WHO = ("the Rookery Gargoyle, a winged beast of carved stone seen from its side and facing right, with a horned head, a hooked beak-like jaw, "
       "broad ragged bat-wings, a long thin tail and hooked talons")
# CHANGE: the parts the approved figure EN8-3 itself carries (the plan, game-plan/ENEMIES-rosters.md l.103: `Dark
# charred charcoal stone wings with stark bone-white leading wing edges and a spiked white neck collar`), each said
# once. PICK (l.103 names the wings, their edges and the collar; it does not say whether the body's stone darkens with
# the wings): the stone of the whole beast is painted as EN8-3 paints it, body, head, limbs and tail as dark as the
# wings, and the moss is gone (STATED, my look of the approved sheet EN8 at its full size beside the regular's EN2-3,
# Dec 14, 2026: EN8-3 is charcoal over all of it and carries no green; l.103 marks its own line as measured on that
# picture, EN8-3). A WORKING PICK, a look until the look sample is approved. UNDO: the first sentence of
# CHANGE names the wings alone.
CHANGE = ("the stone of the whole beast, its body, its head, its limbs, its tail and both of its wings, is dark charred charcoal-grey stone, as in image 1, instead of pale grey: "
          "no green moss, no lichen and no pale grey stone is left on any figure; "
          "the leading edge of each wing, the long bone along its front from the shoulder out to the tip of the wing, is stark bone-white, as in image 1, "
          "and the thin finger bones that run through the dark membrane are pale bone-white, as in image 1; "
          "around its neck, behind the head, stands image 1's collar of short bone-white spikes, no spike longer than in image 1.")
# KEEP. PICK (game-plan/ENEMIES-rosters.md l.103 names the stone of the wings, their edges and the collar and no change
# of the head's parts; l.23: `pose stays locked to the first form`): the eye, the beak, the horns and the talons stay
# where and as large as the regular's sheet has them, in the colours EN8-3 paints them. BUT THE MOUTH. PICK (the lead's
# rule of pictures: on no picture the active danger colour on a body; STATED, my look of the cut EN8-3 at its full
# size, Dec 14, 2026: the inside of its open mouth is a dark red): the inside of an open mouth is asked dark and never
# red. UNDO: the sentence of KEEP that names the mouth.
KEEP = ("every figure's pose, place and size; how each wing is held, raised, spread, folded or pinched to the body; the tail, as long and as curved; "
        "the head with its horns, its pointed ears and its hooked beak, the mouth open or shut as image 2 has it; the amber eye; the hooked talons. "
        "The inside of an open mouth is a deep dark shadow of the stone, never red. No red, crimson, pink or magenta anywhere on any figure.")
STONE = ("Match image 1's exact painting of the dark stone: as dark as image 1, a deep charred charcoal with small grey facets and thin grey highlights, never mid-grey, never pale, never blue, never brown and never green; "
         "its stark bone-white wing edges and spikes; its hand-painted medieval fantasy game-sprite style, its dark outline, its chunky painterly brush texture and its soft top-left light. ")
# FIRST: five of the regular's six sheets open with the scale figure, asked there as the approved pose of EN2-3
# (assets-src/body-la1-rookery-gargoyle/RECIPE.md l.32 to l.36; keys.json, `sheets`: `cal` the first of each), and
# EN8-3 flies in that pose too (STATED, my look of the two approved sheets). So on those five the first figure is where
# image 1 itself lies over image 2. The sheet of the wingbeats opens with the top of the stroke and holds no such
# figure (RECIPE.md l.31: `none an unchanged copy of EN2-3`): its row is asked with FIRST_NONE.
FIRST = ("The first figure of the row, at the left, flies in the very pose of image 1: there image 1 itself is painted, at the place and at the size of image 2's first figure; "
         "every other figure is that same gargoyle of that same stone. ")
FIRST_NONE = "Every figure of the row is the gargoyle of image 1, of that same stone, in the pose image 2 gives that figure. "
# CHIP. PICK (the lead's ruling of Dec 5, 2026, 8:27 AM MT, carried to this body: assets-src/body-la1-rookery-gargoyle/
# RECIPE.md l.5, `the loose chip under the talons taken out at the cut`; cut-keys.py l.10 to l.12 leaves such an island
# out and counts it): the loose chips of stone the regular's sheets carry under the talons are asked on no figure of
# the tougher form; one that is painted all the same is left out by the regular's own cutter, and counted.
CHIP = "No loose chip, no crumb and no pebble of stone under, behind or beside any figure: where image 2 shows a small loose chip under the talons, it is left out. "


def frame(n, first, change=CHANGE, keep=KEEP, stone=STONE, more=''):
    return (f"Image 2 is a finished sprite sheet: exactly {n} full-body figures of {WHO} in one horizontal row on a transparent background. Image 1 is the same gargoyle in the look of its tougher form. "
            f"Redraw image 2 as it stands, figure for figure: the same {n} figures in the same order, each in exactly its own pose, at exactly its own place on the sheet and at exactly its own size, with the same outline of body, limbs, head, horns, tail and wings, the same wide empty space between the figures, nothing added and nothing left out. "
            + first +
            f"CHANGE ONLY THE COLOUR OF ITS STONE, THE EDGES AND THE BONES OF ITS WINGS AND THE COLLAR AT ITS NECK, to those of image 1, the same in every figure: {change} "
            f"WHAT STAYS EXACTLY AS IN IMAGE 2: {keep} "
            + stone + CHIP + more +
            "Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no smoke, no trail, no flash, no glow, no sparkle, no blood, no text, no letters, no numbers, no labels, no frames, no borders. "
            "No feather, no stone and no other thing in the air or on the ground beside any figure.")


# SIZE: the Looter's, with this body's parts named (the regular's cut-keys.py scales a sheet by its scale figure, and
# make.py holds the sheet to the regular's size).
SIZE = ("Hold every figure to image 2 as if traced over it: no figure is taller, thicker, wider, bigger or more upright than its own figure in image 2; "
        "each wing is exactly as long, as broad and as high as in image 2 and is held at the same angle, a folded wing stays folded and a spread wing stays as wide; "
        "a crouching, diving, landed, falling or lying figure stays exactly as low and exactly as long as in image 2; the head, the horns, the tail and the talons keep their own size. ")
# AIM: the Looter's AIM with this body's parts named (assets-src/body-la1-camp-looter-tougher/make-prompts.py, AIM: the
# lead's bod297a (5), and its ground STATED there: the plan's first gate counts a pixel only where its lightness moves
# by more than the tool's step). The approved figure's own values where the regular is pale grey, its own pale edges
# where the stone goes dark. No part is asked that image 1 does not carry, and no figure is asked off the regular's
# outline but for the short spikes of the collar, which image 1 carries (l.103).
AIM = ("Seen very small and from far away the tougher form must read clearly apart from image 2 in light and dark. "
       "Where image 2 is pale grey stone, on the body, the head, the limbs, the tail and the whole face of both wings, the tougher form is as dark as image 1 over the whole face of the part. "
       "The bone-white leading edges of the wings and the white spikes of the collar are clean and bright, broad enough to read when the figure is seen very small. ")


# ROOM: the Looter's ROOM with this body's parts named, as ONE text whose two bands are its arguments: main() reads
# them off the made picture and hands them in, so no band's words are typed at all. This body flies: on its sheets
# the figures hang at their own heights and stand on no one line (STATED, my look of the regular's six sheets, Dec 14,
# 2026; keys.json, `set`: hang, air and ground on one sheet), so the height is asked as the Looter's room_fall asks
# it, figure by figure, and the band above is named by the wings, which stand over the heads. No part is asked that
# image 2 does not carry.
def room(above, under):
    return ("Every figure lies wholly inside the sheet, as in image 2: a clear empty margin of transparent background at the left edge, at the right edge, above the highest wing and under the lowest talon or wing; "
            "no wing tip, no tail tip, no horn and no talon touches or crosses an edge of the sheet; the last figure at the right ends before the right edge, the whole of it inside the sheet and a strip of empty background beyond it. "
            "A clear empty strip of transparent background stands between every two neighbouring figures, as wide as in image 2: no figure touches, overlaps or reaches under or over its neighbour, and no wing tip and no tail tip of one figure reaches into the next. "
            "THE HEIGHT: in this row the gargoyle flies: each figure, flying, diving, landed, crouching, falling or lying, hangs or rests exactly as high on the sheet as its own figure in image 2, never higher and never lower; "
            f"under the lowest figure a band of empty transparent background, {under} of the sheet's height, stays wholly empty, as in image 2, and above the highest wing an empty band of {above} of the sheet's height. "
            "If the row would not fit, every figure is drawn a little smaller, never larger than in image 2. ")


# BEAT: the room of the wingbeats' SECOND take, and of that row alone. THE GROUND (MEASURED, the one cut of take 1,
# Dec 15, 2026, 2:05 AM MT: `move-4: the body was not found (score 0.797)`): the regular's cut-keys.py lays a hung key
# by its BODY, the lower part of the level figure (trunk, legs, head) sought in every figure of the sheet by its paint,
# and fails where it finds it under its own line (cut-keys.py l.19 to l.22, MATCH_MIN; the regular's own six lie from
# 0.8712 to 0.9982). STATED, my look of take 1 at its full size: on its fourth figure the wing is struck down IN FRONT
# of the body, its bone-white arm across the dark trunk and its membrane over the belly and the hind legs; the
# regular's fourth figure shows its hind talons and a foreleg in front of the lowered wing. PICK (game-plan/
# ENEMIES-rosters.md l.23, `pose stays locked to the first form`, as KEEP above reads it): the body is asked the same
# drawing in every wingbeat and in plain view, the lowered wing behind the legs. No part is asked that image 2 does
# not carry; no pose is changed; the cutter and its line are the regular's, untouched. Whether the cutter then finds
# the body is NOT MEASURED before the cut of that take. UNDO: row 7 of ROUNDS.
BEAT = ("THE BODY UNDER THE BEATING WINGS: in this row only the wings move from figure to figure. "
        "The trunk, the neck with its collar, the head, the tail, both forelegs and both hind legs with their talons are the same drawing in every figure, exactly as in the figure whose wings lie level, and they stay in plain view in every figure. "
        "Where a wing is struck down below the body, as in image 2's fourth figure, the dark trunk, the belly and all four legs with their talons show whole in front of it: "
        "the lowered wing hangs behind the legs, its bone-white arm runs down behind the haunch and never crosses the trunk or the belly, and its membrane covers no leg. ")


def room_beat(above, under):
    return room(above, under) + BEAT


# FOURTH: the room of the wingbeats' THIRD take, and of that row alone. THE GROUND (STATED, looks, nothing measured:
# mine and floor reader 9's of take 7, Dec 15, 2026, 2:34 AM MT): on take 7's fourth figure a pale arm of the lowered
# wing runs from the shoulder down across the trunk, the membrane lies over the belly and no hind leg is in view, as on
# take 1; and image 2's OWN fourth figure, the regular's, has the wing struck down IN FRONT of the body, its arm across
# the trunk. So BEAT asked the body before the wing while frame() asked image 2 redrawn `as it stands`: the two stood
# against each other and the tracing won twice. MY SLIP in BEAT's note: `No part is asked that image 2 does not carry`
# was not so for the unbroken trunk and the hind legs of the fourth figure. PICK (paper gar18a, b889a2e5, taken by
# floor reader 9 at 2:38 AM MT under the lead's bod329a (5)): the row NAMES that one thing as the single thing not
# traced from image 2 (ONE, set before the row's first words, so behind frame()'s `Redraw image 2 as it stands`), holds
# the fourth figure's outline, place, size and height, and says what lies on top and where alone the wing may show.
# THIS PARTS FROM `pose stays locked to the first form` (game-plan/ENEMIES-rosters.md l.23) in ONE thing: which of body
# and wing lies in front on the fourth figure; no pose, no place and no size is changed. BEAT's first two sentences
# are kept sign for sign; its last, from `Where a wing is struck down`, is left out of this row. The cutter and its
# line are the regular's, untouched. Whether the picture tool obeys and whether the cutter then finds the body are NOT
# MEASURED before the cut of that take. UNDO: row 8 of ROUNDS.
ONE = "ONE THING ALONE is not as image 2 has it: the fourth figure's lowered wing lies BEHIND its body, as THE FOURTH FIGURE says below. "
FOURTH = ("THE FOURTH FIGURE: in image 2 the wing of the fourth figure is struck down in front of the body and its arm lies across the trunk; "
          "here that same wing is struck down BEHIND the body, and nothing else of the figure is changed: its outline, its place, its size and its height on the sheet stay as in image 2. "
          "Inside that outline the body lies on top of the wing: the dark charcoal trunk runs unbroken from the shoulder to the haunch with the belly under it, "
          "and both forelegs and both hind legs with their talons hang under the belly, all drawn as in the third figure, whose wings lie level. "
          "No bone-white bone and no membrane lies on the trunk, on the belly or on any leg of the fourth figure. "
          "The lowered wing shows only under the belly and behind the legs: its dark membrane hangs down behind them, "
          "and its bone-white arm is hidden where it passes behind the body and comes into view only below the belly, running down to the wing's lower tip. ")


def room_fourth(above, under):
    return room(above, under) + BEAT[:BEAT.index('Where a wing is struck down')] + FOURTH


# The words for a share of the sheet's height: the nearest of these five (the Ogre-Knight's, sign for sign).
SHARES = (('about an eighth', 1 / 8), ('about a sixth', 1 / 6), ('about a fifth', 1 / 5), ('about a quarter', 1 / 4), ('about a third', 1 / 3))


def about(share):
    return min(SHARES, key=lambda s: abs(s[1] - share))[0]


# THE ROUNDS: a row a take: (file, clip, the words of its first figure, the text of its room). A row is written here
# only when its take is asked, one at a time; a row that stands is never written again (the lead's bounds, bod297a
# (6): three takes a clip, sixteen a body). The first run had no row and cut the approved figure alone; the words above
# were held against that cut at its full size (STATED, my look, Dec 14, 2026) before row 1 was written.
ROUNDS = [
    ('t1_move.png', 'move', FIRST_NONE, room),             # take 1 of the body: the wingbeats; no scale figure opens this sheet
    ('t1_arrival.png', 'arrival', FIRST, room),              # take 2 of the body: the arrival; the scale figure opens this sheet
    ('t1_windup.png', 'windup', FIRST, room),                # take 3 of the body: the windup; the scale figure opens this sheet
    ('t1_strike.png', 'strike', FIRST, room),                # take 4 of the body: the strike; the scale figure opens this sheet
    ('t1_recovery.png', 'recovery', FIRST, room),            # take 5 of the body: the recovery; the scale figure opens this sheet
    ('t1_hitdeath.png', 'hitdeath', FIRST, room),            # take 6 of the body: the hit and the death; the scale figure opens this sheet
    ('t2_move.png', 'move', FIRST_NONE, room_beat),        # take 7 of the body: the wingbeats again, take 2 of the clip (the cutter did not find the body of take 1's fourth figure)
    ('t3_move.png', 'move', ONE + FIRST_NONE, room_fourth),  # take 8 of the body: the wingbeats a third time, take 3 of 3 of the clip (take 7's fourth figure kept the wing before the body)
]


def crop(own):
    key = own['approved']['key']
    im = Image.open(io.BytesIO(blob(ROOT, own['approved']['sheet']))).convert('RGBA'); px = np.asarray(im); a = px[..., 3] > 24
    lab, n = ndimage.label(a, structure=np.ones((3, 3)))
    sizes = ndimage.sum(a, lab, range(1, n + 1))
    big = [i + 1 for i in range(n) if sizes[i] >= 0.2 * sizes.max()]
    com = {i: ndimage.center_of_mass(a, lab, i) for i in range(1, n + 1)}
    big.sort(key=lambda i: (com[i][0] > im.height / 2, com[i][1]))
    me = big[int(key.rsplit('-', 1)[1]) - 1]
    dist = {i: ndimage.distance_transform_edt(lab != i) for i in big}
    mine = [me]
    for i in range(1, n + 1):
        if i in big: continue
        y, x = [int(round(v)) for v in com[i]]
        if min(big, key=lambda j: dist[j][y, x]) == me: mine.append(i)
    m = np.isin(lab, mine)
    ys, xs = np.where(m); box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
    cut = px[box[1]:box[3], box[0]:box[2]].copy(); cut[~m[box[1]:box[3], box[0]:box[2]]] = 0
    fig = Image.fromarray(cut, 'RGBA')
    os.makedirs(os.path.join(HERE, 'passed-in'), exist_ok=True)
    fig.save(os.path.join(HERE, 'passed-in', key + '-cut.png'), optimize=True)
    white = Image.new('RGB', (fig.width + 48, fig.height + 48), (255, 255, 255)); white.paste(fig, (24, 24), fig)
    white.save(os.path.join(HERE, 'passed-in', key + '-crop.png'), optimize=True)
    print(key, 'box', box, 'paint', fig.size, len(big), 'figures on the sheet,', len(mine) - 1, 'flecks with this one')


# ROOMY: image 2 of every row is NOT the regular's sheet as it lies but that sheet with room around its row, MADE BY
# SCRIPT here (room_picture), never a take. The Looter's, and the Ogre-Knight's factor: asked so for EVERY clip from
# its first take. Ground (assets-src/body-la1-ogre-knight-tougher/make-prompts.py, ROOMY, STATED there, looks, no
# test): of that body's takes traced from the regular's sheets as they lie three of four were cut at an edge, and six
# takes traced from a made picture came back whole; and this regular's rows run close to their sheets' sides too
# (STATED, my look of the six sheets: the first figure's tail tip and the last figure's beak stand near the sides).
# The factor gives ROOM and no reckoning of size. TO UNDO: a row's second picture
# `assets-src/<the regular>/original/<its sheet>`, as the Ogre-Knight's rows without `room` have it.
ROOMY = 0.96


# THE CANVAS of a made picture (the Looter's): ONE size for every made picture, the size of the regular's sheet
# own.json names (`canvas`), read off that file and typed nowhere. Here the sheet named has the size two of this
# regular's six sheets have, and no other size is shared by two (STATED: the heads of the six files under
# assets-src/body-la1-rookery-gargoyle/original/ that keys.json names, read Dec 14, 2026; no test holds it), so the
# Ogre-Knight's rule (the size most of the sheets share) names the same size. What the tool gives back for a traced
# picture of another shape is UNKNOWN here, and a row that comes back in another scale reads bigger or smaller against
# the regular's keys for no reason of its paint. room_picture() stops if any paint would fall off the canvas. TO UNDO:
# another sheet's name in own.json, `canvas`.
# THE WHOLE-SHEET FACTOR (the Ogre-Knight's, sign for sign): a sheet that would not lie whole on the canvas at ROOMY is
# made by the largest factor of two places at which it does, reckoned in room_picture() from the two sizes and typed
# nowhere. What it costs: such a sheet's figures are traced smaller than by ROOMY; make.py holds every sheet to the
# regular's keys by ONE factor of its own, whatever size it was drawn in.
def canvas(own):
    if own['canvas'] not in own['clips'].values():
        raise SystemExit(f"own.json, `canvas`: {own['canvas']} is not a sheet of `clips`")
    return Image.open(os.path.join(ROOT, 'assets-src', REG, 'original', own['canvas'])).size


def room_picture(sheet, factor, on):
    """The regular's sheet made smaller by ONE factor as one piece (no figure moved against another, no pose and no
    gear touched) and laid on the middle of a transparent canvas of the size `on` (canvas(), above):
    passed-in/<sheet>-room.png. The factor is ROOMY, or, for a sheet that would not lie whole on the canvas at it,
    the largest of two places at which it does (THE WHOLE-SHEET FACTOR, above). The Ogre-Knight's, sign for sign."""
    src = Image.open(os.path.join(ROOT, 'assets-src', REG, 'original', sheet)).convert('RGBA'); w, h = src.size
    cw, ch = on
    factor = min(factor, int(100 * min(cw / w, ch / h)) / 100)                  # the whole sheet on the canvas
    size = (round(w * factor), round(h * factor))
    small = src.convert('RGBa').resize(size, Image.LANCZOS).convert('RGBA')      # alpha weighed in, no dark seam
    out = Image.new('RGBA', (cw, ch), (0, 0, 0, 0)); out.paste(small, ((cw - size[0]) // 2, (ch - size[1]) // 2))
    if np.count_nonzero(np.asarray(out.getchannel('A'))) != np.count_nonzero(np.asarray(small.getchannel('A'))):
        raise SystemExit(f'{sheet}: paint falls off the canvas {cw}x{ch}')
    name = 'passed-in/' + sheet[:-len('.png')] + '-room.png'
    os.makedirs(os.path.join(HERE, 'passed-in'), exist_ok=True)
    out.save(os.path.join(HERE, name), optimize=True)
    box = out.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()   # the paint's box, alpha over 24
    above, under = box[1] / ch, (ch - box[3]) / ch
    print(name, f'{w}x{h} made {size[0]}x{size[1]} by', factor, *([f'on {cw}x{ch}'] if (cw, ch) != (w, h) else []),
          f'| empty above {100 * above:.1f}% under {100 * under:.1f}% of the height, columns left {box[0]} right {cw - box[2]}')
    return name, above, under


def main():
    own = json.load(open(os.path.join(HERE, 'own.json')))
    crop(own)
    reg = json.load(open(os.path.join(ROOT, 'assets-src', REG, 'keys.json')))
    by_clip = dict(own['clips'])                                           # the clip a take is asked under -> the regular's sheet it redraws
    if sorted(by_clip.values()) != sorted(reg['sheets']):
        raise SystemExit(f'own.json names the sheets {sorted(by_clip.values())}, the regular has {sorted(reg["sheets"])}')
    on = canvas(own)
    made = {clip: room_picture(by_clip[clip], ROOMY, on) for clip in sorted({clip for _, clip, _, _ in ROUNDS})}
    count = {c: len(reg['sheets'][s]) for c, s in by_clip.items()}        # figures a sheet, the first the regular's `cal`
    p = os.path.join(HERE, 'original', 'prompts.json')
    os.makedirs(os.path.dirname(p), exist_ok=True)
    prompts = json.load(open(p)) if os.path.exists(p) else {}
    for name, clip, first, text in ROUNDS:                                     # image 2 is the picture made by room_picture()
        picture, above, under = made[clip]
        if name not in prompts:                                            # the row's words of its two bands are the made picture's own
            band = text(about(above), about(under))
            prompts[name] = {'prompt': frame(count[clip], first, more=SIZE + band + AIM), 'model': MODEL,
                             'passedIn': ['passed-in/' + own['approved']['key'] + '-crop.png', picture]}
        for words in (f"above the highest wing an empty band of {about(above)} of the sheet's height",
                      f"{about(under)} of the sheet's height, stays wholly empty"):
            if prompts[name]['prompt'].count(words) != 1:                  # a row that stands still says what its made picture reads
                raise SystemExit(f'{name}: the row does not say `{words}` once, as the made picture reads')
    with open(p, 'w') as f:
        json.dump(prompts, f, indent=1); f.write('\n')
    print(NAME, len(prompts), 'rows')


if __name__ == '__main__':
    main()
