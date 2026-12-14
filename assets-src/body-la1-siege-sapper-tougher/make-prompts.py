#!/usr/bin/env python3
"""THE APPROVED FIGURE AND THE PROMPTS of the Siege Sapper's tougher form, written BEFORE its takes.

  DUSK_KEPT_BLOBS=<folder> python3 -B assets-src/body-la1-siege-sapper-tougher/make-prompts.py      from the repo's root

The road of the Ogre-Knight's tougher form (assets-src/body-la1-ogre-knight-tougher/make-prompts.py), written again
here for this body (the lead's words: bod284a, row O1426, `PAINT THEM`; bod297a (4) to (7), Dec 13, 2026, 8:42 PM MT):
  1. cuts the tougher form's approved figure off its approved sheet (own.json, `approved`; the sheet is read as git
     holds it, blobs.py): passed-in/<key>-cut.png (its paint alone) and passed-in/<key>-crop.png (on white, what
     the tool is passed). The figures are the pieces of paint that hang together, in reading order; a loose fleck
     goes to the figure whose paint is nearest. crop() is the Ogre-Knight's, sign for sign.
  2. for every clip a row of ROUNDS names, makes passed-in/<sheet>-room.png: the regular's sheet of that clip with
     room around its row, MADE BY SCRIPT (room_picture), never a take.
  3. writes original/prompts.json: a row a take, `<take>_<clip>.png` -> the prompt, the model named in the call,
     and what is passed in: (1) that crop, (2) the made picture of THE REGULAR'S OWN SHEET of that clip (the file
     its keys are cut from; own.json, `clips`). A take is a redrawing of the regular's sheet figure for figure in
     the tougher form's gear, so the pose stays the regular's (game-plan/ENEMIES-rosters.md l.23, `pose stays locked
     to the first form`). A row that stands is never written again: a further take of a clip is a new row (ROUNDS).
WHAT PARTS FROM THE OGRE-KNIGHT'S, each a PICK of this part marked where it stands: every clip is traced from a made
picture from its first take (ROOMY); the canvas is named in own.json, for this regular's sheets have no size that
most of them share (THE CANVAS); a row's words of its two bands are read off its made picture and typed nowhere
(room, room_fall); and the words of WHO, CHANGE, HEAD, KEEP, BLACK, SIZE and AIM, which are this body's.
No row is written before its take is asked (ROUNDS holds them one by one: the lead's bounds of bod297a (6): three
takes a clip, sixteen a body).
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
MODEL = 'gpt_image_2_6_flare'   # the model the regular's own RECIPE.md names (assets-src/body-la1-siege-sapper/RECIPE.md l.23, its line `- Tool:`, at the head 17d783c3)
WHO = ("the Siege Sapper, a stout short badger-folk miner in a riveted skullcap and a padded work tunic with a ragged apron, a miner's pick and a coil of rope at his belt, "
       "who carries a heavy iron-hooped black-powder keg with a short burning rope fuse")
# CHANGE: the parts the approved figure EN7-5 itself carries (the plan, game-plan/ENEMIES-rosters.md l.79: `Blackened
# charcoal work tunic edged in bone-white trim, darker iron hoops on the powder keg, and brighter white-hot fuse
# sparks`), each said once. The skullcap, the trousers and the boots are named as EN7-5 paints them (STATED, a look of
# the approved sheet beside the regular's EN1-5; l.76 of that file: `Picture wins over text`).
CHANGE = ("his padded work tunic, with its sleeves and its ragged shoulders, is soot-black charcoal cloth, as in image 1, instead of brown, with image 1's jagged BRIGHT bone-white trim at its collar and its hems; "
          "the ragged apron that hangs in front of him is black with a broad jagged BRIGHT bone-white edge all along its hem, as in image 1, instead of ochre-tan leather: no ochre, no tan and no orange is left on it; "
          "the riveted skullcap is blackened, a dark iron-grey as in image 1, instead of brown leather; "
          "the patched trousers are charcoal-black with image 1's pale ragged hems, instead of brown, and the boots are the dark blackened-brown leather of image 1; "
          "the keg is the same keg at the same size, its staves charred nearly black and its riveted iron hoops darker, blackened iron with small grey rivets, as in image 1, with no rust and no orange-brown on them; "
          "THE FUSE'S SPARK, wherever image 2 shows it lit, is the same spark at the same place and of the same size as in image 2, brighter at its heart: image 1's white-hot core in a small orange-yellow flare, "
          "never larger than in image 2, never a flame, never red; where image 2 shows the fuse dim, as an ember, or out, it stays exactly as dim or as out.")
# HEAD. PICK (mine, a WORKING PICK, the Ogre-Knight's carried to this body: assets-src/body-la1-ogre-knight-tougher/
# make-prompts.py, its HEAD; a look until the look sample is approved): the head is painted as the approved figure
# EN7-5 paints it, INSIDE the regular's own outline of the head, no figure taller, its look of the face the
# regular's. The plan names no head to keep: game-plan/ENEMIES-rosters.md l.79 names the tougher form's tunic, hoops
# and sparks, and l.23 says `pose stays locked to the first form`. UNDO: take `{head}` out of frame() and put `his
# head with its own striped face, ears and eyes, in their own colours; ` at the front of KEEP; a take asked before
# keeps its own row.
HEAD = (" HIS HEAD keeps image 2's own outline, pose, size and look of the face in every figure, and no figure is taller for it: inside that outline it is painted as image 1 paints its head: "
        "the white face with its two broad black stripes, the dark nose, the small ears and the eyes in image 1's own colours and as dark as image 1 paints them; the fur at his neck and his shoulders likewise.")
KEEP = ("the brown leather belt with its buckle; the coil of pale rope at his hip; the miner's pick with its curved steel head behind him; the leather gloves; the rope of the fuse; "
        "every figure's pose, place and size, and where the keg is held or set down. No red, crimson, pink or magenta anywhere on any figure.")
BLACK = ("Match image 1's exact painting of the black cloth and of the dark keg: as dark as image 1, a deep soot-black with only thin grey highlights on the folds, the rivets and the hoops, never mid-grey, never blue, never brown; "
         "its bone-white trim and edging; its hand-painted medieval fantasy game-sprite style, its dark outline, its chunky painterly brush texture and its soft top-left light. ")
# FIRST: the regular's sheets open with the figure its keys.json calls `cal`, asked there as the pose of EN1-5 copied
# unchanged (assets-src/body-la1-siege-sapper/original/prompts.json, `Figure 1 is the exact pose of image 1`); EN7-5
# stands in that pose too (STATED, a look of the two approved sheets). So the first figure is where image 1 itself
# lies over image 2.
FIRST = ("The first figure of the row, at the left, stands in the very pose of image 1: there image 1 itself is painted, at the place and at the size of image 2's first figure; "
         "every other figure is that same badger in that same gear. ")


def frame(n, change=CHANGE, head=HEAD, keep=KEEP, black=BLACK, more=''):
    return (f"Image 2 is a finished sprite sheet: exactly {n} full-body figures of {WHO} in one horizontal row on a transparent background. Image 1 is the same badger in the gear of his tougher form. "
            f"Redraw image 2 as it stands, figure for figure: the same {n} figures in the same order, each in exactly its own pose, at exactly its own place on the sheet and at exactly its own size, with the same outline of body, limbs, head, keg, fuse, pick and rope, the same wide empty space between the figures, nothing added and nothing left out. "
            + FIRST +
            f"CHANGE ONLY THE COLOURS AND THE TRIM OF HIS GEAR AND OF HIS KEG, THE HEART OF THE FUSE'S SPARK AND THE PAINTING OF HIS HEAD, to those of image 1, the same in every figure: {change}{head} "
            f"WHAT STAYS EXACTLY AS IN IMAGE 2: {keep} "
            + black + more +
            "Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no smoke, no trail, no flash, no blood, no text, no letters, no numbers, no labels, no frames, no borders. "
            "No glow and no spark but the fuse's own small spark where image 2 shows it.")


# SIZE: the Ogre-Knight's, with this body's gear named (the regular's cut-keys.py scales a sheet by its first figure,
# and make.py holds the sheet to the regular's size).
SIZE = ("Hold every figure to image 2 as if traced over it: no figure is taller, thicker, wider, bigger or more upright than its own figure in image 2; "
        "a crouching, kneeling, falling or lying figure stays exactly as low and exactly as long as in image 2; the head, the keg, the fuse and the pick keep their own size. ")
# AIM (bod297a (5): `if it shows a cause, the first words aim there`; the Boar Raider's RECIPE.md and my probe
# cause.py, STATED: the plan's first gate counts a pixel only where its lightness moves by more than the tool's step,
# darker or lighter; a regular's dark paint has little room to move, so there the approved figure's pale trim carries
# the measure). The approved figure's own values where the regular is light, its own pale trims where the regular is
# dark. No part is asked that image 1 does not carry, and no figure is asked off the regular's outline.
AIM = ("Seen very small and from far away the tougher form must read clearly apart from image 2 in light and dark. "
       "Where image 2 is light or mid-brown, on the tunic, on the skullcap, on the trousers and above all on the wide apron, the tougher form is as dark as image 1 over the whole face of the part. "
       "Where image 2 is already dark, on the keg, image 1's darker staves and hoops are painted, and the bone-white edging of the apron, of the collar and of the hems is clean and bright, broad enough to read when the figure is seen very small. ")


# ROOM: the Ogre-Knight's ROOM with this body's gear named, as ONE text whose two bands are its arguments (there the
# bands were typed in each row and main() held them to the made picture; here main() reads them off the made picture
# and hands them in, so no band's words are typed at all). What a figure rests on is named as this body's sheets
# carry it: in the wind-up he kneels and the keg is set down (STATED, a look of the regular's seven sheets). No part
# is asked that image 2 does not carry.
def room(above, under):
    return ("Every figure lies wholly inside the sheet, as in image 2: a clear empty margin of transparent background at the left edge, at the right edge, above the heads and under the feet; "
            "no pick, no keg, no spark and no boot touches or crosses an edge of the sheet; the last figure at the right ends before the right edge, the whole of him with his keg inside the sheet and a strip of empty background beyond it. "
            "A clear empty strip of transparent background stands between every two neighbouring figures, as wide as in image 2: no figure touches, overlaps or reaches under or over its neighbour, and the pick of one figure never reaches the keg of the next. "
            "THE GROUND LINE: what a figure rests on in image 2, a boot, a knee or the keg he has set down, rests on one straight line, the same line as in image 2, and never below it; "
            f"under that line a band of empty transparent background, {under} of the sheet's height, stays wholly empty, as in image 2, and above the heads an empty band of {above} of the sheet's height. "
            "If the row would not fit, every figure is drawn a little smaller, never larger than in image 2. ")


# ROOM for the sheet of his fall, a PICK of this part (the Ogre-Knight's room_fall, with this body's fall named): room()
# word for word but for two sentences that name what this sheet does not carry. In the regular's death sheet the last
# figure lies, and the figures do not rest on one line as they stand: he is struck, sinks to his knees and lies, and
# the keg sags, slips and lies beside him (STATED, a look of the regular's sheet). It stops if either sentence is not
# in room()'s text once. TO UNDO: the death's row with room.
def room_fall(above, under):
    last = "the last figure at the right ends before the right edge, the whole of him with his keg inside the sheet and a strip of empty background beyond it. "
    line = "THE GROUND LINE: what a figure rests on in image 2, a boot, a knee or the keg he has set down, rests on one straight line, the same line as in image 2, and never below it; under that line a band of empty transparent background, "
    words = room(above, under)
    if words.count(last) != 1 or words.count(line) != 1:
        raise SystemExit('room() no longer holds its sentence of the last figure and its ground line once each')
    return (words
            .replace(last, "the last figure at the right, lying, ends before the right edge, the whole of him with his keg inside the sheet and a strip of empty background beyond him. ")
            .replace(line, "THE GROUND: in this row he falls: each figure, standing, struck, kneeling or lying, rests exactly as low on the sheet as its own figure in image 2, and never lower, and the keg lies where it lies in image 2; under the lowest of them a band of empty transparent background, "))


# THE LIT FUSE of the wind-up, a PICK of this part for the SECOND take of the clip windup. Take 4 (t1_windup.png) drew
# the fourth figure's fuse out, a stub with no light, where the regular's fourth has the small spark at the keg's top
# between his hands (my look, and seen by floor reader 2, Dec 14, 2026, 3:06:03 AM MT). The plan,
# game-plan/ENEMIES-behaviours.md l.278 `Lit Fuse, Sapper` and l.282: `W3 holds the largest silhouette, with the
# visible fuse shrinking into the centre`: the fuse is SEEN on the last still of the wind-up. room() word for word
# and ONE sentence more behind it; no part is asked that image 2 does not carry. TO UNDO: the row t2_windup.png with
# room.
def room_lit(above, under):
    return room(above, under) + ("THE FUSE BURNS ON EVERY FIGURE OF THIS ROW: on each of the three kneeling figures the small spark stands on the fuse at the top of the keg exactly where image 2 shows it, "
                                 "on the third and on the fourth figure low between his two hands, as small as in image 2 and with the same white-hot heart as on the first figure; on no figure of this row is the fuse out or bare. ")


# THE BLAST: the strike's and the recovery's sheets. The lead's word (bod298a (1), Dec 14, 2026, 3:15 AM MT): `One take
# a sheet for the two blast sheets, the body of strike-1 in the tougher gear, the hoops darker as l.79 has them, the
# smoke and the shards as the regulars, no other smoke.` (game-plan/ENEMIES-rosters.md l.79: `darker iron hoops on the
# powder keg`.) On these sheets stand pictures that show no body (STATED, a look of the regular's two sheets: on the
# strike's the third and the fourth, on the recovery's the three behind the first; the regular's own prompts say so,
# assets-src/body-la1-siege-sapper/original/prompts.json, rows t1_strike.png and t1_recovery.png), so frame()'s words
# (`full-body figures`, `no smoke`, no glow but the fuse's) do not hold there and the two sheets have their own:
# blast(), built of the same WHO, CHANGE, HEAD, KEEP, BLACK, SIZE and AIM, with what each picture shows named after
# the regular's own prompt, and nothing asked that image 2 does not carry. The wooden shards stay the regular's by the
# lead's word, the hoops alone are darkened.
# ALONE: FIRST for a sheet on which the first figure is the only one.
ALONE = ("The first picture of the row, at the left, is the badger standing in the very pose of image 1: there image 1 itself is painted, at the place and at the size of image 2's first figure. "
         "He is the only figure on the sheet. ")
BLAST = {
    'strike': {
        'shows': ("at the left the badger walking with his keg in his arms; then the three stills of the instant his keg goes off: "
                  "second, the badger kneeling hunched over the keg he has set on the ground, as the keg splits open over one small hot core; "
                  "third, the badger gone from sight, one low wide skirt of dust and smoke on the ground with stave shards and one bent iron hoop flying at its rim; "
                  "fourth, what is left on the ground, bent empty iron hoops and stave shards under a thin flat layer of smoke"),
        'first': ("The first picture of the row, at the left, is the badger standing in the very pose of image 1: there image 1 itself is painted, at the place and at the size of image 2's first figure; "
                  "the kneeling badger of the second picture is that same badger in that same gear, and he is on no other picture. "),
        'where': "on the first and on the second picture",
        'core': ("THE SPLIT KEG of the second picture is that same blackened keg: its staves sprung apart at the top and its upper hoop snapped open exactly as in image 2, "
                 "and the one small hot core inside it, with its few short sparks, stays exactly as image 2 paints it, at the same place, of the same size, the same orange-yellow with a pale centre; "
                 "no flame around him and no smoke on the second picture. "),
        'rest': "the third and the fourth",
        'left': "the low skirt of dust and smoke with its one dull glow, the stave shards flying at its rim, the thin flat smoke of the fourth picture and the stave shards on the ground",
        'lights': ("the fuse's small spark on the first picture, the small core with its sparks inside the keg on the second, "
                   "the skirt of dust and smoke with its one dull glow on the third, the thin flat smoke on the fourth"),
    },
    'recovery': {
        'shows': ("at the left the badger walking with his keg in his arms; then the three stills after the blast, with no badger and no keg on them: "
                  "second, bent empty iron hoops and stave shards in one small low heap under a thin veil of smoke; "
                  "third, the same heap with thin dark wisps of smoke rising from it; "
                  "fourth, one bent hoop and two stave shards with one last faint wisp of smoke"),
        'first': ALONE,
        'where': "on the first picture alone",
        'core': '',
        'rest': "the second, the third and the fourth",
        'left': "the thin veil of smoke, the thin dark wisps, the one last faint wisp, the stave shards and the small pieces on the ground",
        'lights': ("the fuse's small spark on the first picture, the thin veil of smoke on the second, the thin dark wisps on the third, the one faint wisp on the fourth; "
                   "no glow, no ember and no spark on the second, the third and the fourth"),
    },
}


# ROOM for the two sheets of the blast: room() word for word but for the two sentences that name a last FIGURE and what
# a FIGURE rests on, as room_fall has it. It stops if either sentence is not in room()'s text once.
def room_blast(above, under):
    last = "the last figure at the right ends before the right edge, the whole of him with his keg inside the sheet and a strip of empty background beyond it. "
    line = "THE GROUND LINE: what a figure rests on in image 2, a boot, a knee or the keg he has set down, rests on one straight line, "
    words = room(above, under)
    if words.count(last) != 1 or words.count(line) != 1:
        raise SystemExit('room() no longer holds its sentence of the last figure and its ground line once each')
    return (words
            .replace(last, "the last picture at the right, the pieces left on the ground with their smoke, ends before the right edge, the whole of it inside the sheet and a strip of empty background beyond it. ")
            .replace(line, "THE GROUND LINE: what a picture rests on in image 2, a boot, a knee, the keg he has set down, the foot of the smoke or the pieces lying on the ground, rests on one straight line, "))


# THE RECOVERY'S SECOND TAKE, by the lead's word (bod299a (1), Dec 14, 2026, 4:13 AM MT): `the hoops plainly darker
# than the regulars at game size, the smoke no heavier than the regulars, no other smoke, no gore, no body.` Take 8
# (t1_recovery.png) left its hoops only a little darker than the regular's, the rust gone, and painted its smoke
# heavier than the regular's (my look; the probe was floor reader 2's, Dec 14, 2026, 3:49:36 AM MT). The plan:
# game-plan/ENEMIES-rosters.md l.79 (`darker iron hoops on the powder keg`) and game-plan/ENEMIES-behaviours.md l.284
# (`R1 loose rings/shards fall inward, R2 dark wisps lift, R3 ground clears; no body left to hit or push`).
# room_blast() word for word and TWO sentences more behind it; no part is asked that image 2 does not carry, and
# blast()'s own words (no gore, no body, no smoke but image 2's) stand as they lie. TO UNDO: the row t2_recovery.png
# with room_blast.
def room_blast_dark(above, under):
    return room_blast(above, under) + (
        "THE HOOPS ARE PLAINLY DARKER THAN IMAGE 2'S: every bent iron hoop on the second, the third and the fourth picture is painted soot-black, as dark as the darkest stave of image 1's keg, "
        "with one thin grey light along its edge and small grey rivets; where image 2's hoop is brown or rust, this hoop is black, so that at a small size it reads as a black ring beside image 2's brown one. "
        "THE SMOKE IS NO HEAVIER THAN IMAGE 2'S: the thin veil of the second picture, the wisps of the third and the one wisp of the fourth are as thin, as see-through and as small as image 2 paints them, "
        "no wider, no taller, no denser and no darker, and no more of them; around the few pieces of the fourth picture the background is clear. ")


def blast(clip, n, room_words):
    b = BLAST[clip]
    return (f"Image 2 is a finished sprite sheet of {WHO}: exactly {n} pictures in one horizontal row on a transparent background: {b['shows']}. Image 1 is the same badger in the gear of his tougher form. "
            f"Redraw image 2 as it stands, picture for picture: the same {n} pictures in the same order, each at exactly its own place on the sheet and at exactly its own size, "
            "with the same outlines, the same wide empty space between the pictures, nothing added and nothing left out. "
            + b['first'] +
            f"WHERE THE BADGER STANDS, {b['where']}, CHANGE ONLY THE COLOURS AND THE TRIM OF HIS GEAR AND OF HIS KEG, THE HEART OF THE FUSE'S SPARK AND THE PAINTING OF HIS HEAD, to those of image 1: {CHANGE}{HEAD} "
            f"WHAT STAYS EXACTLY AS IN IMAGE 2 THERE: {KEEP} "
            + b['core'] +
            f"THE PICTURES WITHOUT THE BADGER, {b['rest']}, STAY IMAGE 2'S OWN, traced over image 2: {b['left']} keep exactly image 2's own shapes, places, sizes and colours, "
            "no puff, no wisp, no shard and no hoop more or fewer, and there is no badger, no body, no clothing, no pick, no rope and no whole keg on them. "
            "ONE THING ALONE IS CHANGED ON THEM: every bent iron hoop is a hoop of the tougher form's keg, darker: blackened iron with small grey rivets, as the hoops of image 1's keg, "
            "with no rust and no orange-brown on it; each hoop keeps its own shape, its own place and its own size. "
            + BLACK + SIZE + room_words + AIM +
            "Fully transparent background. No ground, no floor, no cast shadow, no scorch mark, no crater, no ring or circle drawn on the ground, no motion lines, no trail, no flame, no fireball, "
            "no blood, no wound, no gore, no body part, no bone, no text, no letters, no numbers, no labels, no frames, no borders. "
            f"No smoke, no dust, no glow and no spark but those of image 2, each where image 2 shows it and no larger: {b['lights']}. "
            "Nowhere on the sheet is there red, crimson, magenta, pink or rose.")


# The words for a share of the sheet's height: the nearest of these five (the Ogre-Knight's, sign for sign).
SHARES = (('about an eighth', 1 / 8), ('about a sixth', 1 / 6), ('about a fifth', 1 / 5), ('about a quarter', 1 / 4), ('about a third', 1 / 3))


def about(share):
    return min(SHARES, key=lambda s: abs(s[1] - share))[0]


# THE ROUNDS: a row a take: (file, clip, the text of its room: room, room_fall, room_lit or room_blast). A row is
# written here only when its take is asked, one at a time; a row that stands is never written again. The strike's and
# the recovery's sheets (the blast) are asked by blast() and with room_blast, and by no other words (main() stops
# otherwise): ONE take a sheet (the lead, bod298a (1)), and the recovery's second by room_blast_dark (bod299a (1)).
ROUNDS = [
    ('t1_move.png', 'move', room),
    ('t1_idlehit.png', 'idlehit', room),
    ('t1_arrival.png', 'arrival', room),
    ('t1_windup.png', 'windup', room),
    ('t1_death.png', 'death', room_fall),
    ('t2_windup.png', 'windup', room_lit),
    ('t1_strike.png', 'strike', room_blast),
    ('t1_recovery.png', 'recovery', room_blast),
    ('t2_recovery.png', 'recovery', room_blast_dark),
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
# SCRIPT here (room_picture), never a take. A PICK of this part: asked so for EVERY clip from its first take, with the
# Ogre-Knight's factor. Ground (assets-src/body-la1-ogre-knight-tougher/make-prompts.py, ROOMY, STATED there, looks, no
# test): of that body's takes traced from the regular's sheets as they lie three of four were cut at an edge, and six
# takes traced from a made picture came back whole; and this regular's rows run close to their sheets' sides too
# (STATED, a look of the seven sheets' boxes of paint). The factor gives ROOM and no reckoning of size (there, WHAT
# CAME OF IT). TO UNDO: a row's second picture `assets-src/<the regular>/original/<its sheet>`, as the Ogre-Knight's
# rows without `room` have it.
ROOMY = 0.96


# THE CANVAS of a made picture, a PICK of this part: ONE size for every made picture, the size of the regular's sheet
# own.json names (`canvas`), read off that file and typed nowhere. The Ogre-Knight's canvas() took the size most of the
# regular's sheets have; this regular's seven sheets have six sizes and none that most share, so that rule names none
# here and the sheet is named. Ground for the one named: it has the size every take of the Ogre-Knight's tougher form
# was traced from and came back in, and of the Boar Raider's takes those traced from a sheet of another shape came
# back some in their sheet's own size and some in this one (STATED: the heads of the files under the two folders'
# original/, read Dec 14, 2026; no test holds it). What the tool gives back for a traced picture of another shape is
# UNKNOWN here, and a row that comes back in another scale reads bigger or smaller against the regular's keys for no
# reason of its paint. room_picture() stops if any paint would fall off the canvas. TO UNDO: another sheet's name in
# own.json, `canvas`.
# THE WHOLE-SHEET FACTOR (the Ogre-Knight's, sign for sign): a sheet that would not lie whole on the canvas at ROOMY is
# made by the largest factor of two places at which it does, reckoned in room_picture() from the two sizes and typed
# nowhere. Here that is every sheet higher than the canvas: their far rows hold paint of the faintest alpha (STATED:
# the boxes of all alpha over nothing reach nearly the whole of each sheet), so the Ogre-Knight's guard would stop the
# maker at ROOMY, and no guard is turned for it. What it costs: those sheets' figures are traced smaller than by
# ROOMY; make.py holds every sheet to the regular's keys by ONE factor of its own, whatever size it was drawn in.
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
        if (clip in BLAST) != (text in (room_blast, room_blast_dark)):                      # a sheet of the blast by blast()'s words, and no other by them
            raise SystemExit(f'{name}: the clip {clip} and its room do not go together')
        if name not in prompts:                                            # the row's words of its two bands are the made picture's own
            band = text(about(above), about(under))
            prompts[name] = {'prompt': blast(clip, count[clip], band) if clip in BLAST else frame(count[clip], more=SIZE + band + AIM), 'model': MODEL,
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
