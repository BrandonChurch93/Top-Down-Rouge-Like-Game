#!/usr/bin/env python3
"""THE APPROVED FIGURE AND THE PROMPTS of the Ogre-Knight's tougher form, written BEFORE its takes.

  DUSK_KEPT_BLOBS=<folder> python3 -B assets-src/body-la1-ogre-knight-tougher/make-prompts.py      from the repo's root

The road of the Boar Raider's tougher form (assets-src/body-la1-boar-raider-tougher/make-prompts.py), written again
here for this body (the lead's words of Dec 13, 2026: bod284a, row O1426, `PAINT THEM`; bod297a (4) to (7), 8:42 PM MT:
the Ogre-Knight is next):
  1. cuts the tougher form's approved figure off its approved sheet (own.json, `approved`; the sheet is read as git
     holds it, blobs.py): passed-in/<key>-cut.png (its paint alone) and passed-in/<key>-crop.png (on white, what
     the tool is passed). The figures are the pieces of paint that hang together, in reading order; a loose fleck
     goes to the figure whose paint is nearest. crop() is the Boar's, sign for sign.
  2. writes original/prompts.json: a row a take, `<take>_<clip>.png` -> the prompt, the model named in the call,
     and what is passed in: (1) that crop, (2) THE REGULAR'S OWN SHEET of that clip (the file its keys are cut
     from; own.json, `clips`). A take is a redrawing of the regular's sheet figure for figure in the tougher
     form's gear, so the pose stays the regular's (game-plan/ENEMIES-rosters.md l.23, `pose stays locked to the first
     form`). A row that stands is never written again: a further take of a clip is a new row (ROUNDS, below).
  3. for a clip named in ROOMY, makes passed-in/<sheet>-room.png: the regular's sheet of that clip with room around
     its row, MADE BY SCRIPT (room_picture), never a take; a row marked `room` passes it in as image 2 in the
     regular's sheet's place.
WHAT PARTS FROM THE BOAR'S: no row is written before its take is asked (ROUNDS holds them one by one: the lead's
bounds of bod297a (6): three takes a clip, sixteen a body); the regular Ogre-Knight holds TWO sheets of the wind-up
(own.json, `clips`: `windup` and `windupmid`); the words of WHO, CHANGE, HEAD, KEEP; and AIM, which the Boar's
sixteen takes taught (bod297a (5); the Boar's RECIPE.md and my probe cause.py, STATED: the plan's first gate counts
a pixel only where its lightness moves by more than the tool's step, darker or lighter; a regular's dark paint has
little room to move, so there the approved figure's pale trim carries the measure; and the Boar's takes kept the
regular's head, which then counted for little).
The pictures are WORKING pictures (the lead, bod284a and bod297a (4): painted before the look sample and not called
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
MODEL = 'gpt_image_2_6_flare'   # the model the regular's own RECIPE.md names (assets-src/body-la1-ogre-knight/RECIPE.md l.5 and its line `- Tool:`, l.21 at the head acbb5477)
WHO = 'the Ogre-Knight, a towering green-grey tusked ogre in heavy plate, a tall iron-bound tower shield on his front arm and a spiked morningstar in his rear hand'
# CHANGE: the parts the approved figure EN7-3 itself carries (the plan, ENEMIES-rosters.md l.63: `Blackened plate armour
# and dark charred tower shield with a stark bone-white chevron and white-trimmed spiked pauldrons`), each said once.
CHANGE = ("the plate of his shoulders, his arms and his hands is soot-black studded iron with a broad BRIGHT bone-white rim on every plate, as in image 1, instead of rust-flecked steel with orange-brown rims; "
          "the red cloth of his chest and his neck is gone: in its place the black mail of image 1, and at the neck image 1's collar with its jagged bone-white edge: no red is left anywhere; "
          "the pale linen cloth that hangs from his belt is black cloth with a broad jagged BRIGHT bone-white edging, as in image 1; "
          "the plates of his legs and his boots are blackened iron with bone-white trims at their rims, as in image 1, instead of rusted iron; "
          "the tower shield's planks are dark charred wood, nearly black, instead of brown wood; its studded iron rim is broad and bone-white; its chevron is stark bone-white instead of yellow-gold, the same chevron at the same place; "
          "the spiked head of the morningstar is blackened iron with no rust.")
# HEAD (the Boar's debt, its maker's l.47: there KEEP held the regular's head, and all sixteen takes carry it).
# PICK (mine, a WORKING PICK; floor reader 2 read it Dec 13, 2026, 9:14:57 PM MT: no line against; a look until the
# look sample is approved): the head is painted as the approved figure EN7-3 paints it, INSIDE the regular's own
# outline of the head, no figure taller. The plan names no head to keep: game-plan/ENEMIES-rosters.md l.63 names the
# tougher form's plate, shield, chevron and pauldrons, and l.23 says `pose stays locked to the first form`. UNDO: take
# `{head}` out of frame() and put `his head with its own skin, crown, ears, eyes and pale tusks, in their own colours; `
# at the front of KEEP, as the Boar's l.47 has it; a take asked before keeps its own row.
HEAD = (" HIS HEAD keeps image 2's own outline, pose and size in every figure, and no figure is taller for it: inside that outline it is painted as image 1 paints its head: the skin, the ears, the eyes and the pale tusks in image 1's own colours and as dark as image 1 paints them, and the crown black as image 1's crown; the bare skin of his arm likewise.")
KEEP = ("the brown leather belt with its buckle; the brown wrap of the morningstar's haft; "
        "every figure's pose, place and size. No red, crimson, pink or magenta anywhere on the gear of any figure.")
BLACK = ("Match image 1's exact painting of the black gear: as dark as image 1, a deep soot-black with only thin grey highlights on the studs and the mail, never mid-grey, never blue, never brown; "
         "its bone-white rims and edging; its hand-painted medieval fantasy game-sprite style, its dark outline, its chunky painterly brush texture and its soft top-left light. ")


def frame(n, change=CHANGE, head=HEAD, keep=KEEP, black=BLACK, more=''):
    return (f"Image 2 is a finished sprite sheet: exactly {n} full-body figures of {WHO} in one horizontal row on a transparent background. Image 1 is the same ogre in the gear of his tougher form. "
            f"Redraw image 2 as it stands, figure for figure: the same {n} figures in the same order, each in exactly its own pose, at exactly its own place on the sheet and at exactly its own size, with the same outline of body, limbs, head, shield and morningstar, the same wide empty space between the figures, nothing added and nothing left out. "
            f"CHANGE ONLY THE COLOURS AND THE TRIM OF HIS GEAR AND THE PAINTING OF HIS HEAD, to those of image 1, the same in every figure: {change}{head} "
            f"WHAT STAYS EXACTLY AS IN IMAGE 2: {keep} "
            + black + more +
            "Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no glow, no sparks, no flash, no blood, no text, no letters, no numbers, no labels, no frames, no borders.")


# SIZE: the Boar's, with this body's gear named (the regular's cut-keys.py scales a sheet by its first figure, and
# make.py holds the sheet to the regular's size).
SIZE = ("Hold every figure to image 2 as if traced over it: no figure is taller, thicker, wider, bigger or more upright than its own figure in image 2; "
        "a crouching, lunging, falling or lying figure stays exactly as low and exactly as long as in image 2; the head, the shield and the morningstar keep their own size. ")
# AIM (bod297a (5): `if it shows a cause, the first words aim there`): the approved figure's own values where the
# regular is light, its own pale trims where the regular is dark. No part is asked that image 1 does not carry, and
# no figure is asked off the regular's outline.
AIM = ("Seen very small and from far away the tougher form must read clearly apart from image 2 in light and dark. "
       "Where image 2 is light, on the shield's planks, on the plate and on the hanging cloth, the tougher form is as dark as image 1 over the whole face of the part. "
       "Where image 2 is already dark, on the legs, the boots and the morningstar, image 1's bone-white trims are clean and bright, broad enough to read when the figure is seen very small. ")
# ROOM: written after take 1 (t1_move.png), against what a look of it showed (STATED, a look, no measure of the game:
# the sheet's right edge cut the last figure's shield; two neighbours shared columns; every figure stood taller than
# its own in image 2, its feet lower, its top barely higher). The two bands are image 2's own by that look's boxes (its
# figures' tops and feet against the sheet's height). No part is asked that image 2 does not carry.
ROOM = ("Every figure lies wholly inside the sheet, as in image 2: a clear empty margin of transparent background at the left edge, at the right edge, above the heads and under the feet; "
        "no shield, no morningstar and no boot touches or crosses an edge of the sheet; the last figure at the right ends before the right edge, its whole shield with its rim inside the sheet and a strip of empty background beyond it. "
        "A clear empty strip of transparent background stands between every two neighbouring figures, as wide as in image 2: no figure touches, overlaps or reaches under or over its neighbour. "
        "THE FOOT LINE: the soles of every figure's standing boots rest on one straight line, the same line as in image 2, and never below it; "
        "under that line a band of empty transparent background, about a quarter of the sheet's height, stays wholly empty, as in image 2, and above the heads an empty band of about a third of the sheet's height. "
        "If the row would not fit, every figure is drawn a little smaller, never larger than in image 2. ")


# ROOM for another sheet: ROOM word for word but for the band above the heads, which is the sheet's own. The band under
# the feet is `about a quarter` on the idle-and-hit sheet as on the move sheet, and its last figure too carries its
# shield at the right. (STATED, a look of the regular's eight sheets, no measure of the game: on its idle-and-hit sheet
# the paint leaves about a quarter of the sheet's height empty above and about a quarter under.) It stops if ROOM's
# words for that band are not there, so that no row is made with the move sheet's band unturned.
def room_above(above):
    was = "above the heads an empty band of about a third of the sheet's height"
    if ROOM.count(was) != 1:
        raise SystemExit('ROOM no longer names its band above the heads once')
    return ROOM.replace(was, f"above the heads an empty band of {above} of the sheet's height")


# TIGHT: written after take 3 (t1_idlehit.png), against what a look of it showed (STATED, a look, no measure of the
# game: every figure came back a little taller than its own in image 2, on a sheet whose image 2 leaves next to
# nothing at the right, and the right edge cut the last figure's shield). bod297a (5): the first words aim at the
# cause: ROOM's last sentence, a way out, is made an order for a sheet whose row runs from edge to edge.
TIGHT = ("THIS ROW IS TIGHT: in image 2 the last figure's shield ends close to the right edge, so there is no room for a figure that grows. "
         "Draw every figure a little smaller than its own figure in image 2, never as large and never larger, all of them by the same small measure, each still standing on the foot line; "
         "the row then ends well short of the right edge, with a clear strip of empty transparent background beyond the rim of the last shield. ")


def room_tight(above):
    was = "If the row would not fit, every figure is drawn a little smaller, never larger than in image 2. "
    if ROOM.count(was) != 1:
        raise SystemExit('ROOM no longer ends with its way out once')
    return room_above(above).replace(was, TIGHT)


# ROOM for a sheet whose two bands are both its own: ROOM word for word but for the band above the heads AND the band
# under the feet. For a `room` row the words are held to the picture that is traced: main() stops if they are not
# about() of the made picture's own two bands, so no band's words are typed against the picture.
def room_bands(above, under):
    was = "about a quarter of the sheet's height, stays wholly empty"
    if ROOM.count(was) != 1:
        raise SystemExit('ROOM no longer names its band under the feet once')
    return room_above(above).replace(was, f"{under} of the sheet's height, stays wholly empty")


# ROOM for the sheet of his fall, a PICK of this part (RECIPE.md): room_bands() word for word but for two sentences
# that name what this sheet does not carry. In the regular's death sheet the last figure lies and ends at the right
# with his legs, not with his shield, and the figures do not stand on one line: he stands, staggers, kneels, sinks
# and lies, each lower than the one before, and the morningstar is let fall (STATED, a look of the regular's sheet
# and of its boxes, no measure of the game). So the sentence of the last figure names him whole, and THE FOOT LINE
# becomes THE GROUND: each figure as low as its own in image 2. No part is asked that image 2 does not carry. It
# stops if either sentence is not in ROOM once. TO UNDO: the death's row with room_bands().
def room_fall(above, under):
    last = "the last figure at the right ends before the right edge, its whole shield with its rim inside the sheet and a strip of empty background beyond it. "
    line = "THE FOOT LINE: the soles of every figure's standing boots rest on one straight line, the same line as in image 2, and never below it; under that line a band of empty transparent background, "
    if ROOM.count(last) != 1 or ROOM.count(line) != 1:
        raise SystemExit('ROOM no longer holds its sentence of the last figure and its foot line once each')
    return (room_bands(above, under)
            .replace(last, "the last figure at the right, lying, ends before the right edge, the whole of him inside the sheet and a strip of empty background beyond him. ")
            .replace(line, "THE GROUND: in this row he falls: each figure, standing, staggering, kneeling, sinking or lying, rests exactly as low on the sheet as its own figure in image 2, and never lower, and the morningstar he lets fall stays where it is in image 2; under the lowest of them a band of empty transparent background, "))


# The words for a share of the sheet's height: the nearest of these five (the eighth came with the wind-up's first
# sheet, whose band under the feet is narrower than a sixth; a PICK of this part, RECIPE.md; TO UNDO: strike it).
# The rows that stand are not moved by it: main() stops if a `room` row's words are no longer the nearest.
SHARES = (('about an eighth', 1 / 8), ('about a sixth', 1 / 6), ('about a fifth', 1 / 5), ('about a quarter', 1 / 4), ('about a third', 1 / 3))


def about(share):
    return min(SHARES, key=lambda s: abs(s[1] - share))[0]


# THE ROUNDS: a row a take: (file, clip, what the row adds to the frame's words). A row is written here only when
# its take is asked, one at a time; a row that stands is never written again.
ROUNDS = [
    ('t1_move.png', 'move', {'more': SIZE + AIM}),
    ('t2_move.png', 'move', {'more': SIZE + ROOM + AIM}),
    ('t1_idlehit.png', 'idlehit', {'more': SIZE + room_above('about a quarter') + AIM}),
    ('t2_idlehit.png', 'idlehit', {'more': SIZE + room_tight('about a quarter') + AIM}),
    ('t3_idlehit.png', 'idlehit', {'more': SIZE + room_above('about a quarter') + AIM}, 'room'),
    ('t1_arrival.png', 'arrival', {'more': SIZE + room_bands('about a sixth', 'about a fifth') + AIM}, 'room'),
    ('t1_windup.png', 'windup', {'more': SIZE + room_bands('about a fifth', 'about an eighth') + AIM}, 'room'),
    ('t1_windupmid.png', 'windupmid', {'more': SIZE + room_bands('about a fifth', 'about an eighth') + AIM}, 'room'),
    ('t1_recovery.png', 'recovery', {'more': SIZE + room_bands('about a quarter', 'about a sixth') + AIM}, 'room'),
    ('t1_strike.png', 'strike', {'more': SIZE + room_bands('about a quarter', 'about a fifth') + AIM}, 'room'),
    ('t1_death.png', 'death', {'more': SIZE + room_fall('about a fifth', 'about a fifth') + AIM}, 'room'),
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


# ROOMY: the clips whose image 2 is NOT the regular's sheet as it lies but that sheet with room around its row,
# MADE BY SCRIPT here (room_picture), never a take. Written after takes 3 and 4 (t1_idlehit.png, t2_idlehit.png): both
# traced the regular's idle-and-hit sheet, whose row runs to the sheet's right edge, came back a little bigger and were
# cut at that edge; words asking for room and for smaller figures did not move the size (STATED, looks, no measure of
# the game). So the room is put into the picture that is traced.
# THE FACTOR, a PICK of this part (RECIPE.md): got by a look of the takes whose words carried ROOM, as 1 / (1 + the
# middle of the least and the most growth of a figure's height against its own in the regular's sheet), cut to two
# places, so that a row traced bigger by that growth lands near the regular's own size and inside own.json's
# heightWithin. TO UNDO: the clip out of ROOMY and its row without `room`.
# WHAT CAME OF IT (t3_idlehit.png, the clip's kept take; STATED, looks, no test): THE FACTOR'S GROUND DID NOT HOLD IN
# THE PART OF SIZE. The row came back a little taller than the regular's all the same; the size followed image 2 only
# in small part. What the made picture gave is ROOM: none of the six figures was cut. So the factor stands as the one
# the kept take was made with, for the room it gives and for no reckoning of size.
# `arrival`, a PICK of this part (RECIPE.md): the same picture-making and the same factor for the arrival sheet, asked
# so from its first take: on the regular's sheets as they lie three takes of four were cut at the right edge, on the
# made picture the one take was whole (STATED). TO UNDO: as above.
# `windup`, a PICK of this part (RECIPE.md): the same again for the wind-up's first sheet, asked so from its first
# take: the regular's sheet leaves next to nothing at its right edge, and both takes traced from a made picture came
# back whole (STATED: t3_idlehit.png and t1_arrival.png). TO UNDO: as above.
# `windupmid`, a PICK of this part (RECIPE.md): the same again for the wind-up's second sheet, from its first take:
# three takes traced from a made picture came back whole (STATED: the two above and t1_windup.png), and one making
# and one factor serve every sheet that is traced so. TO UNDO: as above.
# `recovery`, a PICK of this part (RECIPE.md): the same again for the recovery's sheet, from its first take: four
# takes traced from a made picture came back whole (STATED: the three above and t1_windupmid.png). TO UNDO: as above.
# `strike`, a PICK of this part (RECIPE.md): the same again for the strike's sheet, from its first take: five takes
# traced from a made picture came back whole (STATED: the four above and t1_recovery.png). This sheet is higher than
# the canvas even when made smaller by the clip's factor, and its last rows hold a few pixels of the faintest alpha
# (MEASURED by floor reader 2, Dec 14, 2026, 12:16 AM MT: at the clip's factor ten of them would fall off the canvas
# and room_picture() would stop). So room_picture() makes it by THE WHOLE-SHEET FACTOR (below), a little smaller, and
# the whole sheet lies on the canvas; no guard is turned for it. TO UNDO: as above.
# `death`, a PICK of this part (RECIPE.md): the same again for the sheet of his fall, from its first take: six takes
# traced from a made picture came back whole (STATED: the five above and t1_strike.png), and the regular's sheet
# leaves next to nothing at its left and its right edge. Its row's words are room_fall()'s. TO UNDO: as above.
ROOMY = {'idlehit': 0.96, 'arrival': 0.96, 'windup': 0.96, 'windupmid': 0.96, 'recovery': 0.96, 'strike': 0.96, 'death': 0.96}


# THE CANVAS of a made picture, a PICK of this part (RECIPE.md): ONE size for every made picture, the size most of the
# regular's own sheets have, read off the files and typed nowhere. The regular's sheets are not all of one size (the
# tool gave each its own: assets-src/body-la1-ogre-knight/RECIPE.md, its line `- Tool:`), and no line of own.json holds
# a take to a size. Ground: every take of this body so far was traced from a picture of that size and came back in it
# (STATED: the files' heads); what the tool gives back for a traced picture of another shape is UNKNOWN here, and a
# row that comes back in another scale reads bigger or smaller against the regular's keys for no reason of its paint.
# The factor is the same, so a figure is as many pixels high as on a canvas of its sheet's own size; the canvas alone
# gives the room at the sides, above and under. For a sheet of the canvas's own size nothing is moved: the made
# pictures that stand are made again byte for byte. room_picture() stops if any paint would fall off the canvas.
# TO UNDO: canvas() gives room_picture() the sheet's own size.
# THE WHOLE-SHEET FACTOR, a PICK of this part (RECIPE.md): a sheet that would not lie whole on the canvas at its clip's
# factor is made by the largest factor of two places at which it does, reckoned in room_picture() from the two sizes
# and typed nowhere; a sheet that lies whole at its clip's factor keeps it, so the made pictures that stand are not
# moved. Ground: the strike's sheet (above). The other road, a stop that counts paint only over the box's alpha, would
# turn a guard that had just held. What it costs: that sheet's figures are traced a little smaller than by the clip's
# factor; the factor gives ROOM and no reckoning of size (ROOMY, above). TO UNDO: the line `factor = min(...)` out of
# room_picture(); the strike's sheet then stops the maker.
def canvas(sheets):
    sizes = [Image.open(os.path.join(ROOT, 'assets-src', REG, 'original', s)).size for s in sheets]
    most = max(sorted(set(sizes)), key=sizes.count)
    if 2 * sizes.count(most) <= len(sizes):
        raise SystemExit(f"no size is the size of most of the regular's sheets: {sorted(set(sizes))}")
    return most


def room_picture(sheet, factor, on):
    """The regular's sheet made smaller by ONE factor as one piece (no figure moved against another, no pose and no
    gear touched) and laid on the middle of a transparent canvas of the size `on` (canvas(), above; for most sheets
    their own size): passed-in/<sheet>-room.png. The factor is the clip's, or, for a sheet that would not lie whole
    on the canvas at it, the largest of two places at which it does (THE WHOLE-SHEET FACTOR, above)."""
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
    on = canvas(sorted(own['clips'].values()))
    made = {clip: room_picture(own['clips'][clip], factor, on) for clip, factor in ROOMY.items()}
    reg = json.load(open(os.path.join(ROOT, 'assets-src', REG, 'keys.json')))
    by_clip = dict(own['clips'])                                           # the clip a take is asked under -> the regular's sheet it redraws
    if sorted(by_clip.values()) != sorted(reg['sheets']):
        raise SystemExit(f'own.json names the sheets {sorted(by_clip.values())}, the regular has {sorted(reg["sheets"])}')
    count = {c: len(reg['sheets'][s]) for c, s in by_clip.items()}        # figures a sheet, the first the regular's `cal`
    p = os.path.join(HERE, 'original', 'prompts.json')
    os.makedirs(os.path.dirname(p), exist_ok=True)
    prompts = json.load(open(p)) if os.path.exists(p) else {}
    for name, clip, more, *how in ROUNDS:                                  # `room`: image 2 is the picture made by room_picture()
        room = how == ['room']
        if name not in prompts:
            prompts[name] = {'prompt': frame(count[clip], **more), 'model': MODEL,
                             'passedIn': ['passed-in/' + own['approved']['key'] + '-crop.png', made[clip][0] if room else 'assets-src/' + REG + '/original/' + by_clip[clip]]}
        if room:                                                           # the row's words of its two bands are the made picture's own
            for words in (f"above the heads an empty band of {about(made[clip][1])} of the sheet's height",
                          f"{about(made[clip][2])} of the sheet's height, stays wholly empty"):
                if prompts[name]['prompt'].count(words) != 1:
                    raise SystemExit(f'{name}: the row does not say `{words}` once, as the made picture reads')
    with open(p, 'w') as f:
        json.dump(prompts, f, indent=1); f.write('\n')
    print(NAME, len(prompts), 'rows')


if __name__ == '__main__':
    main()
