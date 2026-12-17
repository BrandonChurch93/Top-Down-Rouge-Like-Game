#!/usr/bin/env python3
"""THE APPROVED FIGURE AND THE PROMPTS of the Camp Looter's tougher form, written BEFORE its takes.

  DUSK_KEPT_BLOBS=<folder> python3 -B assets-src/body-la1-camp-looter-tougher/make-prompts.py      from the repo's root

The road of the Siege Sapper's tougher form (assets-src/body-la1-siege-sapper-tougher/make-prompts.py), written again
here for this body (the lead's words: bod284a, row O1426, `PAINT THEM`; bod297a (6) and (7), Dec 13, 2026, 8:42 PM MT;
bod300a (6), Dec 14, 2026: the next body of the list; bod303a (1), Dec 14, 2026, 8:05 AM MT: his failing test first):
  1. cuts the tougher form's approved figure off its approved sheet (own.json, `approved`; the sheet is read as git
     holds it, blobs.py): passed-in/<key>-cut.png (its paint alone) and passed-in/<key>-crop.png (on white, what
     the tool is passed). The figures are the pieces of paint that hang together, in reading order; a loose fleck
     goes to the figure whose paint is nearest. crop() is the Sapper's, sign for sign.
  2. for every clip a row of ROUNDS names, makes passed-in/<sheet>-room.png: the regular's sheet of that clip with
     room around its row, MADE BY SCRIPT (room_picture), never a take.
  3. writes original/prompts.json: a row a take, `<take>_<clip>.png` -> the prompt, the model named in the call,
     and what is passed in: (1) that crop, (2) the made picture of THE REGULAR'S OWN SHEET of that clip (the file
     its keys are cut from; own.json, `clips`). A take is a redrawing of the regular's sheet figure for figure in
     the tougher form's look, so the pose stays the regular's (game-plan/ENEMIES-rosters.md l.23, `pose stays locked
     to the first form`). A row that stands is never written again: a further take of a clip is a new row (ROUNDS).
WHAT PARTS FROM THE SAPPER'S: all of its blast and of its lit fuse is left out (every sheet of this regular shows the
thief: assets-src/body-la1-camp-looter/RECIPE.md l.29 to l.35), so every row is asked by frame() with room() or
room_fall(); and the words of WHO, CHANGE, HEAD, KEEP, BLACK, FIRST, SIZE, AIM, room() and room_fall(), which are this
body's, each reading of mine marked PICK where it stands.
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
MODEL = 'gpt_image_2_6_flare'   # the model the regular's own RECIPE.md names (assets-src/body-la1-camp-looter/RECIPE.md l.19, its line `- Tool:`)
WHO = ("the Camp Looter, a lean fox-folk thief in a ragged hooded tunic, baggy trousers, boots and gloves, "
       "who carries a heavy open iron-bound wooden war chest strapped to his back, heaped with gold coins, a golden chalice and a string of white pearls")
# CHANGE: the parts the approved figure EN8-5 itself carries (the plan, game-plan/ENEMIES-rosters.md l.119: `Silver-grey
# fox fur (flagged in Round 3 README as grey-and-white), soot-black ragged tunic with jagged bone-white trim, and
# darkened iron chest bands`), each said once; the fur is HEAD's. The trousers and the cuffs over the boots are named
# as EN8-5 paints them (STATED, my look of the approved sheet at its full size beside the regular's EN2-5, Dec 14,
# 2026; l.119 calls its own line a measure of that picture: `MEASURED, EN8-5`).
CHANGE = ("his ragged hooded tunic, with its sleeves, its hood on his shoulders and the torn hem that flies out behind him, is soot-black charcoal cloth, as in image 1, instead of brown, "
          "with image 1's jagged BRIGHT bone-white trim along its torn hem: no brown and no russet patch is left on it; "
          "the baggy trousers are charcoal-black, as in image 1, instead of grey, and the ragged cuffs over the tops of his boots are pale bone-white, as in image 1, instead of brown; "
          "the chest is the same chest at the same size and at the same tilt, its staves the brown wood of image 1, its riveted iron bands and iron corners darker, "
          "a blackened iron with small grey rivets, as in image 1, instead of pale steel, with no rust on them.")
# HEAD. PICK (game-plan/ENEMIES-rosters.md l.119, `Silver-grey fox fur`, and l.23, `pose stays locked to the first
# form`; a WORKING PICK, a look until the look sample is approved): the fur of the head and of the neck is painted as
# the approved figure EN8-5 paints it, INSIDE the regular's own outline of the head, no figure taller, the look of the
# face the regular's own on every figure (his muzzle shut or open and his eyes open or shut as the regular's sheet has
# them). The Sapper's HEAD carried to this body, where the plan itself names the fur. UNDO: take `{head}` out of
# frame(); a take asked before keeps its own row.
HEAD = (" HIS HEAD keeps image 2's own outline, pose, size and look of the face in every figure, its muzzle open or shut and its eyes open or shut as image 2 has them, and no figure is taller for it: "
        "inside that outline its fur is painted as image 1 paints it: silver-grey instead of russet-orange, with image 1's white muzzle and cheeks, its dark nose, "
        "its grey ears, pale inside and dark at their tips, and its amber eyes; the fur at his neck is the same silver-grey. No orange, no russet and no red-brown fur is left on any figure.")
# KEEP. PICK (game-plan/ENEMIES-rosters.md l.119 names the fur, the tunic and the chest's bands and no change of the
# plunder; l.116: `spilling gold coins, a chalice, and pearls`): the gold, the chalice and the pearls stay the
# regular's, so that the reward reads the same at the size of the game; boots, gloves, belt and straps stay brown, as
# EN8-5 paints them (STATED, my look).
KEEP = ("the gold coins, the golden chalice and the string of white pearls in the chest, as bright and as golden as in image 2, each where it lies in image 2; "
        "the brown leather boots; the brown leather gloves; the brown leather belt with its brass buckle; the brown leather shoulder straps of the chest; "
        "every figure's pose, place and size, and how the chest sits on his back. No red, crimson, pink or magenta anywhere on any figure.")
BLACK = ("Match image 1's exact painting of the black cloth and of the dark iron: as dark as image 1, a deep soot-black with only thin grey highlights on the folds and the tatters, never mid-grey, never blue, never brown; "
         "its bone-white trim; its hand-painted medieval fantasy game-sprite style, its dark outline, its chunky painterly brush texture and its soft top-left light. ")
# FIRST: the regular's sheets open with the approved pose of EN2-5 (assets-src/body-la1-camp-looter/RECIPE.md l.29 to
# l.35: `the approved pose, then ...`, on each of the seven); EN8-5 runs in that pose too (STATED, my look of the two
# approved sheets). So the first figure is where image 1 itself lies over image 2.
# THE TWO COINS. PICK (the regular's PICK 2 carried to this body: assets-src/body-la1-camp-looter/RECIPE.md l.55, `NO
# COIN IN THE AIR on any key`, the lead's yes of Dec 5, 2026, 1:52 PM MT at l.5): EN8-5 shows the same two coins falling,
# and they are painted on no figure of the tougher form either (game-plan/ENEMIES-rosters.md l.117, `dropping stray
# coins`, is an effect of the scene, not paint of the body: there, l.55).
FIRST = ("The first figure of the row, at the left, runs in the very pose of image 1: there image 1 itself is painted, at the place and at the size of image 2's first figure, "
         "WITHOUT the two loose gold coins that fall behind him in image 1: those two coins are painted on no figure; "
         "every other figure is that same fox in that same gear. ")


def frame(n, change=CHANGE, head=HEAD, keep=KEEP, black=BLACK, more=''):
    return (f"Image 2 is a finished sprite sheet: exactly {n} full-body figures of {WHO} in one horizontal row on a transparent background. Image 1 is the same thief in the look of his tougher form. "
            f"Redraw image 2 as it stands, figure for figure: the same {n} figures in the same order, each in exactly its own pose, at exactly its own place on the sheet and at exactly its own size, with the same outline of body, limbs, head, ears, hood, torn hem and chest, the same wide empty space between the figures, nothing added and nothing left out. "
            + FIRST +
            f"CHANGE ONLY THE COLOURS AND THE TRIM OF HIS CLOTHES, THE IRON OF HIS CHEST AND THE COLOUR OF HIS FUR, to those of image 1, the same in every figure: {change}{head} "
            f"WHAT STAYS EXACTLY AS IN IMAGE 2: {keep} "
            + black + more +
            "Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no smoke, no trail, no flash, no glow, no sparkle, no blood, no text, no letters, no numbers, no labels, no frames, no borders. "
            "No coin, no pearl and no other thing in the air or on the ground beside any figure.")


# SIZE: the Sapper's, with this body's parts named (the regular's cut-keys.py scales a sheet by its first figure, and
# make.py holds the sheet to the regular's size).
SIZE = ("Hold every figure to image 2 as if traced over it: no figure is taller, thicker, wider, bigger or more upright than its own figure in image 2; "
        "a crouching, kicking, kneeling, falling or lying figure stays exactly as low and exactly as long as in image 2; the head, the ears and the chest keep their own size. ")
# AIM: the Sapper's AIM with this body's parts named (assets-src/body-la1-siege-sapper-tougher/make-prompts.py, AIM:
# the lead's bod297a (5), and its ground STATED there: the plan's first gate counts a pixel only where its lightness
# moves by more than the tool's step). The approved figure's own values where the regular is mid-brown, grey or
# russet, its own pale trim where the cloth goes dark. No part is asked that image 1 does not carry, and no figure is
# asked off the regular's outline.
AIM = ("Seen very small and from far away the tougher form must read clearly apart from image 2 in light and dark. "
       "Where image 2 is mid-brown or grey, on the tunic with its hood and its sleeves, on the torn hem and on the trousers, the tougher form is as dark as image 1 over the whole face of the part. "
       "Where image 2 is russet-orange, on the head and at the neck, the fur is image 1's cool silver-grey with no warm colour in it. "
       "The bone-white trim of the torn hem and the pale cuffs over the boots are clean and bright, broad enough to read when the figure is seen very small, and the iron bands of the chest are as dark as image 1's. ")


# ROOM: the Sapper's ROOM with this body's parts named, as ONE text whose two bands are its arguments: main() reads
# them off the made picture and hands them in, so no band's words are typed at all. What a figure stands on is named
# as this body's sheets carry it: a boot, and in the fall a knee (STATED, my look of the regular's seven sheets). No
# part is asked that image 2 does not carry.
def room(above, under):
    return ("Every figure lies wholly inside the sheet, as in image 2: a clear empty margin of transparent background at the left edge, at the right edge, above the heads and under the feet; "
            "no ear, no chest, no hand, no torn hem and no boot touches or crosses an edge of the sheet; the last figure at the right ends before the right edge, the whole of him with his chest inside the sheet and a strip of empty background beyond him. "
            "A clear empty strip of transparent background stands between every two neighbouring figures, as wide as in image 2: no figure touches, overlaps or reaches under or over its neighbour, and the chest or the rear boot of one figure never reaches the muzzle of the figure before it. "
            "THE GROUND LINE: what a figure stands on in image 2, a boot or a knee, rests on one straight line, the same line as in image 2, and never below it; "
            f"under that line a band of empty transparent background, {under} of the sheet's height, stays wholly empty, as in image 2, and above the heads an empty band of {above} of the sheet's height. "
            "If the row would not fit, every figure is drawn a little smaller, never larger than in image 2. ")


# ROOM for the sheet of his fall (the Sapper's room_fall, with this body's fall named): room() word for word but for two
# sentences that name what this sheet does not carry. In the regular's death sheet the last figure lies, and the
# figures do not rest on one line as they stand: he runs, is struck, folds to his knees and lies face down under the
# chest (assets-src/body-la1-camp-looter/RECIPE.md l.35, and my look of the sheet). It stops if either sentence is not
# in room()'s text once. TO UNDO: the death's row with room.
def room_fall(above, under):
    last = "the last figure at the right ends before the right edge, the whole of him with his chest inside the sheet and a strip of empty background beyond him. "
    line = "THE GROUND LINE: what a figure stands on in image 2, a boot or a knee, rests on one straight line, the same line as in image 2, and never below it; under that line a band of empty transparent background, "
    words = room(above, under)
    if words.count(last) != 1 or words.count(line) != 1:
        raise SystemExit('room() no longer holds its sentence of the last figure and its ground line once each')
    return (words
            .replace(last, "the last figure at the right, lying face down under his chest, ends before the right edge, the whole of him with his chest inside the sheet and a strip of empty background beyond him. ")
            .replace(line, "THE GROUND: in this row he falls: each figure, running, struck, kneeling or lying, rests exactly as low on the sheet as its own figure in image 2, and never lower, and the chest stays on his back as in image 2; under the lowest of them a band of empty transparent background, "))


# THE KNEELING FIGURE of the fall, a PICK of this part for the SECOND take of the clip death. Take 7 (t1_death.png)
# drew the third figure, kneeling, lower over his knees than the regular's: cut by make.py his key death-2 came out
# shorter than the regular's key by more than own.json's `heightWithin` and fell at make.py's line of the same size
# (make.py l.31; MEASURED by make.py, Dec 14, 2026, the one fail of that run, while the plan's two gates held on every
# key; seen by floor reader 2 on the two keys side by side: the same kneel, the chest and the head lower). The line is
# not bent and no key is left out: the figure is asked again as image 2 has it (the lead's bounds, bod297a (6): three
# takes a clip; floor reader 2, Dec 14, 2026, 4:54:49 PM MT: `if it falls, a take 2 of death, its own ask`).
# room_fall() word for word and ONE sentence more behind it; no part is asked that image 2 does not carry. TO UNDO:
# the row t2_death.png with room_fall.
def room_fall_knelt(above, under):
    return room_fall(above, under) + ("THE KNEELING FIGURE, the third of this row, kneels exactly as upright as the third figure of image 2: "
                                      "the top of his chest and the tips of his ears stand as high on the sheet as there, his back is as steep and his head is carried as high over his knees; "
                                      "he is not bent lower, not sunk between his shoulders and not drawn smaller than the third figure of image 2. ")


# The words for a share of the sheet's height: the nearest of these five (the Ogre-Knight's, sign for sign).
SHARES = (('about an eighth', 1 / 8), ('about a sixth', 1 / 6), ('about a fifth', 1 / 5), ('about a quarter', 1 / 4), ('about a third', 1 / 3))


def about(share):
    return min(SHARES, key=lambda s: abs(s[1] - share))[0]


# THE ROUNDS: a row a take: (file, clip, the text of its room: room or room_fall). A row is written here only when its
# take is asked, one at a time; a row that stands is never written again (the lead's bounds, bod297a (6): three takes
# a clip, sixteen a body).
ROUNDS = [
    ('t1_move.png', 'move', room),
    ('t1_idlehit.png', 'idlehit', room),
    ('t1_arrival.png', 'arrival', room),
    ('t1_windup.png', 'windup', room),
    ('t1_strike.png', 'strike', room),
    ('t1_recovery.png', 'recovery', room),
    ('t1_death.png', 'death', room_fall),
    ('t2_death.png', 'death', room_fall_knelt),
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
# SCRIPT here (room_picture), never a take. The Sapper's, and the Ogre-Knight's factor: asked so for EVERY clip from
# its first take. Ground (assets-src/body-la1-ogre-knight-tougher/make-prompts.py, ROOMY, STATED there, looks, no
# test): of that body's takes traced from the regular's sheets as they lie three of four were cut at an edge, and six
# takes traced from a made picture came back whole; and this regular's rows run close to their sheets' sides too
# (STATED, my look of the seven sheets: the first figure's rear boot and the last figure's muzzle stand near the
# sides). The factor gives ROOM and no reckoning of size. TO UNDO: a row's second picture
# `assets-src/<the regular>/original/<its sheet>`, as the Ogre-Knight's rows without `room` have it.
ROOMY = 0.96


# THE CANVAS of a made picture (the Sapper's): ONE size for every made picture, the size of the regular's sheet
# own.json names (`canvas`), read off that file and typed nowhere. Here the sheet named has the size four of this
# regular's seven sheets have (STATED: the heads of the seven files under assets-src/body-la1-camp-looter/original/,
# read Dec 14, 2026; no test holds it), so the Ogre-Knight's rule (the size most of the sheets share) names the same
# size. What the tool gives back for a traced picture of another shape is UNKNOWN here, and a row that comes back in
# another scale reads bigger or smaller against the regular's keys for no reason of its paint. room_picture() stops if
# any paint would fall off the canvas. TO UNDO: another sheet's name in own.json, `canvas`.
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
    made = {clip: room_picture(by_clip[clip], ROOMY, on) for clip in sorted({clip for _, clip, _ in ROUNDS})}
    count = {c: len(reg['sheets'][s]) for c, s in by_clip.items()}        # figures a sheet, the first the regular's `cal`
    p = os.path.join(HERE, 'original', 'prompts.json')
    os.makedirs(os.path.dirname(p), exist_ok=True)
    prompts = json.load(open(p)) if os.path.exists(p) else {}
    for name, clip, text in ROUNDS:                                        # image 2 is the picture made by room_picture()
        picture, above, under = made[clip]
        if name not in prompts:                                            # the row's words of its two bands are the made picture's own
            band = text(about(above), about(under))
            prompts[name] = {'prompt': frame(count[clip], more=SIZE + band + AIM), 'model': MODEL,
                             'passedIn': ['passed-in/' + own['approved']['key'] + '-crop.png', picture]}
        for words in (f"above the heads an empty band of {about(above)} of the sheet's height",
                      f"{about(under)} of the sheet's height, stays wholly empty"):
            if prompts[name]['prompt'].count(words) != 1:                  # a row that stands still says what its made picture reads
                raise SystemExit(f'{name}: the row does not say `{words}` once, as the made picture reads')
    with open(p, 'w') as f:
        json.dump(prompts, f, indent=1); f.write('\n')
    print(NAME, len(prompts), 'rows')


if __name__ == '__main__':
    main()
