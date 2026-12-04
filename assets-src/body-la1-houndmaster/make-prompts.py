#!/usr/bin/env python3
"""The prompts of the Houndmaster's pictures (`enemy_la1_houndmaster`, EN3-2), whole, by the file each makes.

Run: python3 assets-src/body-la1-houndmaster/make-prompts.py     writes original/prompts.json

A prompt once used for a take is never changed; a later take is a new name here with what it asks more.
The look asked is the plan's: game-plan/ENEMIES-rosters.md, Land 1, 12. Houndmaster (the approved EN3-2), and what
the cards of game-plan/ENEMIES-elites.md, 2. Houndmaster say of him BETWEEN his two moves: the whistle hangs on a
leather cord (Kennel Call, Recovery: "R1 whistle drops on leather cord"), the chains are pulled back to the waist
(Kennel Call, Strike: "S3 Houndmaster pulls chains back to waist") and he stands in a Run stance (Recovery: "R3
shifts weight to Run stance"; Chain-Collar Lash, Recovery: "R3 resets into Run crouch").
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))

WHO = ("Image 1 is the character to draw, the Houndmaster: a tall, rangy, fur-cloaked kennel hunter. He wears the "
       "whole pelt of a pale grey-white wolf as a hooded cloak: the wolf's head sits on top of his own head as a hood, "
       "its ears pricked, its amber eye, its black nose and its fanged upper jaw jutting forward over his brow, so that his own "
       "face is lost in the dark shadow beneath it; the shaggy pale pelt falls over his shoulders and down his back to "
       "the knees in ragged points. Under it he wears a dull red scarf at the throat, dark studded brown leather armour "
       "with a belt and brass buckle, a scale-like hide apron hanging from the belt, brown leather bracers, fur-wrapped "
       "shins and heavy brown boots. In his right hand he holds a studded rod as long as his arm, a kennel master's "
       "beating rod: a wooden shaft bound with studded iron bands, ending in a blunt iron head. In his left fist he holds three iron chains, and from the end of each chain hangs one "
       "heavy spiked iron dog collar, an open iron ring with short spikes all round it. He has a brass hunting whistle, "
       "a short flared brass horn. Image 2 is the approved style sheet he comes from (he is the top middle figure): "
       "match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky "
       "painterly brush texture, the same colours and the same soft top-left light.")


def sheet(count):
    return (f"Draw one wide landscape sprite sheet holding exactly {count} full-body figures of this one same character in a "
            "single horizontal row, evenly spaced, with clear empty space between them so that no figure touches or overlaps "
            "another and nothing is cut off by the picture's edge. Every figure is the same man at the same scale, with the "
            "same pale wolf-pelt hood and cloak, the same red scarf, studded leather, hide apron, bracers, fur-wrapped shins "
            "and boots, the same studded rod, the same three chains with the same three spiked iron collars, the same "
            "brass whistle and the same colours as image 1, facing right in the same three-quarter side view as image 1, "
            "with the boots of every figure resting on the same invisible horizontal ground line. Fully transparent "
            "background. No ground, no floor, no grass, no ring on the ground, no cast shadow, no dust, no sparks, no motion "
            "lines, no speed lines, no glow, no text, no letters, no numbers, no labels, no frames, no borders, no extra "
            "characters, no dogs, no hounds, no wolves.")

LOOK = ("Figure 1 is image 1 itself, copied unchanged: the same pose, blowing the brass whistle held at his mouth, the "
        "studded rod held low across his body in his right hand, his left fist raised high in front of him with the "
        "three chains hanging from it and the three spiked collars swinging below; the same proportions and the same "
        "size on the sheet as the other figures.\n"
        "Figures 2 and 3 show how he carries himself between his attacks, when he is not blowing the whistle. In both, "
        "the brass whistle is NOT at his mouth: it hangs on a thin leather cord round his neck and rests against his "
        "chest, below the red scarf, small and plainly brass. In both, his face stays lost in the dark shadow under the "
        "wolf's upper jaw: no eyes, no nose and no mouth of the man are drawn. In both, his left arm is lowered: the "
        "left fist is at his waist beside the belt, gripping the three chains gathered short, and the three spiked iron "
        "collars hang close together on their chains beside his left thigh, reaching no lower than his knee. In both, "
        "the right hand holds the studded rod low, pointing forward and down.\n"
        "2. Ready stance: he stands still in a hunter's crouch, feet apart, knees bent, weight on the balls of his feet, "
        "shoulders hunched forward under the pelt, the wolf-head hood thrust forward and watching to the right. The "
        "cloak hangs straight down his back. He stands as tall as figure 1 does to the top of the wolf's ears.\n"
        "3. Running stride: he lopes to the right in a long low running stride, the front leg reaching forward and the "
        "rear leg pushed off behind with its boot just leaving the ground line, the body leaning forward, the wolf-pelt "
        "cloak streaming back behind him, the three collars swung back a little on their chains beside his hip, the rod "
        "carried low and level in the right hand.")

LOOK_2 = ("Figure 1 is image 1 itself, copied unchanged: the same pose, blowing the brass whistle held at his mouth, the "
          "studded rod held low across his body in his right hand, his left fist raised high in front of him with the "
          "three chains hanging from it and the three spiked collars swinging below; the same proportions and the same "
          "size on the sheet as the other figures. He has only ONE whistle: in figure 1 it is at his mouth, and nothing "
          "hangs on his chest.\n"
          "Figures 2 and 3 show how he carries himself between his attacks, when he is not blowing the whistle. In both, "
          "the brass whistle is NOT at his mouth: the very same short flared brass horn of figure 1 hangs on a thin "
          "leather cord round his neck, mouthpiece up and flared end down, against his chest below the red scarf; it is "
          "a horn-shaped whistle, not a bell and not a pendant. In both, his face stays lost in the dark shadow under "
          "the wolf's upper jaw: no eyes, no nose and no mouth of the man are drawn. In both, the right hand holds the "
          "studded rod low on the FAR side of his body, pointing back and down behind him, so that it does not cross "
          "in front of the collars.\n\n"
          "THE THREE COLLARS ARE ALWAYS SEEN, ALL THREE, WHOLE. In figures 2 and 3 his left arm is lowered: the left "
          "fist is held at the height of his belt, pushed forward a little in front of his belly, on the right side of "
          "the figure. From that fist the three chains hang straight down in the OPEN EMPTY SPACE IN FRONT OF HIM, to "
          "the right of his body and of his front leg, and at the end of each chain hangs one big spiked iron collar, "
          "exactly as big as the collars of figure 1. The three collars hang side by side like a bunch of three rings, "
          "each one seen whole against the empty background, none of them hidden behind his body, his cloak, his apron, "
          "his rod or his legs, and none of them overlapping his outline. Count them in each figure: three chains, "
          "three spiked rings.\n"
          "2. Ready stance: he stands still in a hunter's crouch, feet apart, knees bent, weight on the balls of his feet, "
          "shoulders hunched forward under the pelt, the wolf-head hood thrust forward and watching to the right. The "
          "cloak hangs straight down his back. He stands as tall as figure 1 does to the top of the wolf's ears. The "
          "three collars hang still from the fist in front of his thighs, clear of them.\n"
          "3. Running stride: he lopes to the right in a long low running stride, the front leg reaching forward and the "
          "rear leg pushed off behind with its boot just leaving the ground line, the body leaning forward, the wolf-pelt "
          "cloak streaming back behind him. The left fist is thrust forward at belt height ahead of his chest and the "
          "three collars swing from it on their chains out in front of him, above and ahead of the front knee, in empty "
          "space, all three seen whole.")

ALWAYS = ("The wolf-head hood, in every figure: exactly the hood of image 1 and exactly its size, the same pale wolf's "
          "head with pricked ears and amber eye on top of his head, never thrown back, never lost, never turned into a "
          "living wolf's face or a helmet.\n\n"
          "The collars, in every figure: exactly three, each an open iron ring with short spikes, each on its own chain "
          "from his left fist; never two, never four, never round his own neck or arm, never on the ground.\n\n"
          "The rod, in every figure: the same long studded rod with its blunt iron head in his right hand; it is not a sword, not an axe, "
          "not a whip, not a torch and not a staff.\n\n"
          "Everything else, in every figure: the same man, the same height and build, the same pelt, leather and colours "
          "as image 1; nothing added and nothing left out.")

ALWAYS_2 = ALWAYS.replace("each on its own chain from his left fist; never two, never four, never round his own neck or arm, never on the ground.",
                          "each on its own chain from his left fist, each seen whole and clear of his body; never two, never four, never round his own neck or arm, never on the ground.")


# ---------------------------------------------------------------------------------------------------------------
# THE SHEETS OF KEYS (the lead's word of Dec 4, 2026, 9:56 AM MT: the Captain's set; "THE THREE COLLARS HUNG CLEAR OF
# HIS OUTLINE IN EVERY KEY, all three seen, asked by name; the hung whistle asked only where it is not at his mouth";
# "the lash's taut chain and the summoned hounds are not painted on his keys").
# One sheet a clip, the approved pose asked first as an unchanged copy (the sheet's scale figure, `cal` of keys.json).
# Passed in: (1) passed-in/EN3-2-crop.png, (2) the approved sheet EN3, (3) original/t2_look.png, the working look.
# The poses are the cards' own words (game-plan/ENEMIES-elites.md, 2. Houndmaster): W1..W4, S1..S4, R1..R3.

LOOK3 = ("Image 3 is a working sheet of this same man between his attacks: its middle figure is his ready stance and its "
         "right figure his running stride. Take from image 3 only how he carries himself when his fist is lowered: the "
         "left fist at the height of his belt, pushed forward in front of his belly, the three chains hanging from it in "
         "the open empty space in front of him, the three spiked collars side by side, each seen whole and face-on as a "
         "ring with its hole open; and the rod carried low in his right hand on the far side of his body, trailing back "
         "and down behind him. Do NOT copy the small bell on his chest in image 3: that is a mistake of the working "
         "sheet; what hangs on his cord is the short flared brass horn of image 1.")

COLLARS = ("THE THREE COLLARS ARE SEEN IN EVERY FIGURE, ALL THREE, WHOLE. Each is one big spiked iron ring exactly as big "
           "as the collars of image 1, each on its own chain from his left fist, each seen face-on as a ring with its "
           "hole open and empty. In every figure the three collars hang, swing or fly in OPEN EMPTY SPACE OUTSIDE HIS "
           "OUTLINE: none of them is hidden behind his body, his cloak, his apron, his rod or his legs, and none lies "
           "over his body. The chains are exactly as long as in image 1 in every figure: they never grow longer and "
           "never stretch across the sheet. Count them in each figure: three chains, three spiked rings.")

HUNG = ("The whistle, in figures 2 and after: it is NOT at his mouth. The one short flared brass horn of image 1 hangs "
        "on a thin leather cord round his neck and lies slanted against his chest below the red scarf, tied to the cord "
        "at its narrow mouthpiece end, its flared end lowest: a small brass hunting horn, not a bell, not a pendant "
        "and not a lantern. In figure 1 it is at his mouth and nothing hangs on his chest. He has only one whistle.")

BLOWN = ("The whistle, in every figure: the one short flared brass horn of image 1 is at his mouth, held in his teeth "
         "under the wolf's upper jaw exactly as in image 1, pointing to the right. Nothing hangs on his chest: no "
         "second whistle, no bell and no pendant.")

FACE = ("His face, in every figure: lost in the dark shadow under the wolf's upper jaw; no eyes, no nose and no mouth of "
        "the man are drawn.")

FIRST = ("1. The exact pose of image 1, copied unchanged (the reference pose): blowing the brass whistle at his mouth, "
         "the studded rod held low across his body in his right hand, his left fist raised high in front of him with "
         "the three chains hanging from it and the three spiked collars swinging below; the same proportions as image 1.")

SMALL = ("The figures are drawn smaller than usual so that all of them fit side by side in the one row with empty space "
         "between every two of them, the collars of one figure never reaching the next figure; the row is never broken "
         "into two rows.")

ALWAYS_K = ALWAYS_2
ALWAYS_DEATH = ALWAYS_2.replace("never two, never four, never round his own neck or arm, never on the ground.",
                                "never two, never four, never round his own neck or arm.")
assert ALWAYS_DEATH != ALWAYS_2


def make(n, poses, whistle, always=None):
    return '\n\n'.join([WHO, sheet(n) + ' ' + SMALL, LOOK3, COLLARS, whistle, FACE,
                        'The figures, left to right:\n' + FIRST + '\n' + poses, always or ALWAYS_K])


K = {}
K['t1_move'] = make(7,
    "Figures 2 to 7 are the six keys of his run toward the right, played in a loop: the long low lope of a hunter who "
    "runs with his hounds, in order, as an animator's run chart. From the belt up all six are the same: the body leaning "
    "forward, the wolf-head hood thrust forward, the left fist held forward at belt height with the three collars "
    "swinging from it on their chains out in front of him in empty space, the rod carried low and level in the right "
    "hand on the far side, trailing behind him, the wolf-pelt cloak streaming back. Only the two legs change, and the "
    "collars and the cloak sway a little. The big boot nearest the viewer is the NEAR boot; the smaller, darker boot "
    "behind it is the FAR boot. The top of the wolf's ears reaches almost the same height in all six.\n"
    "2. Contact: the NEAR boot reaches far forward to the right and lands on its heel, the near leg almost straight; "
    "the FAR boot far back to the left on its toe. The widest stride, the legs an upturned V.\n"
    "3. The weight comes down on the NEAR boot, flat on the ground under his body, its knee bent deep; the FAR boot "
    "has left the ground behind him, the far knee bent, its sole turned up.\n"
    "4. Push-off and passing: he drives off the NEAR leg, straight under the body; the FAR knee is driven forward and "
    "up in front of it, the far boot hanging clear off the ground. The narrowest key: the two legs cross.\n"
    "5. Contact, the mirror of figure 2: the FAR boot reaches far forward to the right and lands on its heel; the "
    "NEAR boot far back to the left on its toe, its heel lifted, so that the big near boot is the one at the far "
    "left. The widest stride again.\n"
    "6. The weight comes down on the FAR boot under his body, its knee bent deep; the NEAR boot has left the ground "
    "behind him, the near knee bent, its sole turned up behind.\n"
    "7. Push-off and passing: he drives off the FAR leg alone; the NEAR knee is driven high in front, the big near "
    "boot hanging clear off the ground, about to reach forward into figure 2.", HUNG)

K['t1_idle'] = make(4,
    "Figures 2 to 4 are his waiting stance, the ready stance of image 3; the boots stay planted apart in the same place "
    "in all three, the knees bent, the rod low behind him in the right hand, and the left fist stays between his belt "
    "and his chest: it never rises above his chest and never goes behind him.\n"
    "2. He breathes: the shoulders and the pelt raised a little, the hood level and watching to the right, the left "
    "fist at belt height, the three collars hanging still on their chains in front of his thighs, clear of them.\n"
    "3. He readies the collars without raising them high: the left fist lifted a hand's breadth, to the bottom of his "
    "chest, and pushed a little farther forward, so that the three collars swing forward and apart in front of him; "
    "the hood turned a little down toward the right, as a hunter sighting his quarry.\n"
    "4. He settles: the knees bent a little deeper, the shoulders dropped, the fist back at belt height, the three "
    "collars swung back to hang in front of his thighs as in figure 2, the rod's head a little lower behind him.", HUNG)

K['t1_arrival'] = make(5,
    "Figures 2 to 5 are how he trots onto the field from the left, chains swinging.\n"
    "2. The first stride in: a long low stride, the leading leg stretched far forward with its heel down, the body "
    "leaning far forward, the hood thrust out ahead, the left fist forward at belt height with the three collars swung "
    "out ahead of him, the cloak streaming back, the rod trailing low behind.\n"
    "3. The second stride: the other leg now leading, the rear boot off the ground behind him, the body a little more "
    "upright, the three collars swung back toward his front knee yet still clear in front of it, the cloak still flying.\n"
    "4. He pulls up short: both boots together under him, standing at his full height, leaning back a little against "
    "his own speed, the three collars swung forward and up from the fist by the stop, the cloak swinging forward round "
    "his shoulders.\n"
    "5. Ready: the ready stance of image 3: boots apart, knees bent, shoulders hunched under the pelt, the hood thrust "
    "forward and watching to the right, the fist at belt height, the three collars hanging in front of his thighs, the "
    "rod low behind him.", HUNG)

K['t1_kenneltell'] = make(5,
    "Figures 2 to 5 are the wind-up of his call to his hounds; he strikes nobody and no hound is drawn. Each is a "
    "clearly different silhouette from the one before, and the boots stay planted in the same place in all four.\n"
    "2. Wind-up one: he plants his boots wide apart, the knees bent, and the brass whistle is at his lips beneath the "
    "wolf pelt; the left fist still at belt height with the three collars hanging in front of his thighs, the rod low "
    "at his right side.\n"
    "3. Wind-up two: he raises his left fist high, hoisting all three spiked collars: the left arm stretched up and "
    "forward, the fist above the height of the wolf's ears, the three collars hanging from it on their chains in front "
    "of his hood and chest, in empty space, clear of him.\n"
    "4. Wind-up three: he blows hard: the chest swelled, the head thrown a little back, the whistle pointing up to the "
    "right, the wolf-pelt mantle flared out wide behind him and to both sides, the left fist still high and the three "
    "chains swung wide apart, the three collars fanned out from one another in the air.\n"
    "5. Wind-up four, held: he slams the tip of the studded rod toward the ground in front of him: the right arm thrust "
    "forward and down, the rod slanting down to the right with its iron head on the ground line ahead of his front "
    "boot, the body bent forward over it, the left fist still held high behind the rod with the three collars hanging "
    "from it above and clear of the rod, the whistle still at his mouth.", BLOWN)

K['t1_kennelstrike'] = make(5,
    "Figures 2 to 5 are the call itself; he strikes nobody, no hound is drawn and nothing leaves his body. The boots "
    "stay planted wide in the same place in all four.\n"
    "2. He snaps the chain fist down: the left arm whipped down in front of him, the fist at the height of his knee, "
    "the three collars flung downward and forward on their chains, just above the ground line ahead of his front boot, "
    "not touching it; the body bent forward after the arm, the rod's head lifted off the ground at his right side.\n"
    "3. He holds low and watches: still bent forward, the hood thrust out to the right, the left fist at knee height, "
    "the three collars swinging back toward him under the fist, hanging just above the ground line, the rod held "
    "level at his right hip pointing back.\n"
    "4. He pulls the chains back to his waist: straightening, the left fist drawn in to his belt, the chains gathered "
    "short, the three collars hanging close below the fist in front of his thighs, clear of them.\n"
    "5. The wolf-pelt hem settles: he stands upright in the wide stance, the cloak fallen straight and still down his "
    "back, the fist at the belt, the three collars hanging still, the rod low behind him.", BLOWN)

K['t1_kennelrecovery'] = make(4,
    "Figures 2 to 4 are how he comes out of the call.\n"
    "2. The whistle drops on its leather cord: it has just fallen from his mouth and swings on the cord in front of his "
    "chest, away from his body; the hood lifted a little, the fist at belt height with the three collars hanging in "
    "front of his thighs, the rod low behind him.\n"
    "3. His shoulders drop to catch breath: the shoulders and the pelt sunk, the chest hollow, the hood hanging forward "
    "and down, the knees bent, the rod's head resting on the ground line behind him, the left fist sunk a little below "
    "the belt with the three collars hanging lower, in front of his knees, clear of them.\n"
    "4. He shifts his weight into a run stance: leaning forward over the bent leading knee, the rear heel lifted, the "
    "left fist pushed forward at belt height with the three collars swinging out ahead of him, the hood thrust forward, "
    "the rod lifted level behind him.", HUNG)

K['t1_lashtell'] = make(5,
    "Figures 2 to 5 are the wind-up of a lash of the chained collars straight out to the right. Each is a clearly "
    "different silhouette from the one before. The collars are never blurred: each is drawn sharp and whole.\n"
    "2. Wind-up one: he steps back onto his right heel, the weight on the rear leg, and whips his left chain arm back "
    "behind his hip: the left arm stretched down and back to the LEFT, behind him, the three chains and the three "
    "collars flung out low behind him to the left of his cloak, in the empty space behind him, clear of the cloak.\n"
    "3. Wind-up two: he coils his shoulders sideways: the torso twisted far to the left, the leading shoulder turned "
    "toward the viewer, the studded rod balanced forward, held out level in front of him to the right in the right "
    "hand; the left fist drawn up behind his rear shoulder, the three collars swinging up behind his back on their "
    "chains, above and to the left of the cloak, in empty space.\n"
    "4. Wind-up three: he whirls the spiked collars behind his ear: the left fist raised beside the wolf-head hood, "
    "behind his ear, the elbow high, the three chains flung up and back from it and the three collars riding in an "
    "arc above and behind his head, in the empty space above him, each whole.\n"
    "5. Wind-up four, held: he leans his chest forward: the leading knee bent deep, the chest far forward over it, "
    "the rear leg stretched back and braced, the left fist cocked back behind his head, the three chains trailing "
    "straight back and up to the left behind him with the three collars at their ends, the rod pointing forward to the "
    "right along the ground.", HUNG)

K['t1_lashstrike'] = make(5,
    "Figures 2 to 5 are the lash itself, thrown straight out to the right; his boots stay planted in the same place in "
    "all four and his body does not lunge off them. The chains are exactly as long as in image 1 in all four: the long "
    "taut chain of the lash is not drawn here. The collars are never blurred and no trail is drawn behind them.\n"
    "2. He launches the chains level: the left arm thrown straight forward to the right at shoulder height, the three "
    "chains flying level to the right from the fist and the three collars at their ends, side by side in the air to the "
    "right of his fist, each whole; the body unwound, the rod swung back behind him.\n"
    "3. Full reach: the left arm locked straight out to the right, the shoulder and the chest stretched after it over "
    "the bent leading knee, the three chains level and straight, the three collars spread a little like a fan at their "
    "ends, the farthest things of the figure on the right; the hood low along the arm.\n"
    "4. The collars bite and whip back: the arm still stretched to the right, the three chains curling up and back "
    "toward him in a loose curve, the three collars swung up above the fist, in the air over his forearm, clear of the "
    "hood.\n"
    "5. The loose chains slap back into his left gauntlet: the left fist pulled in to his chest, the elbow bent, the "
    "chains slack in a short loop, the three collars hanging bunched just below the fist in front of his belly and "
    "thighs, in empty space in front of him.", HUNG)

K['t1_lashrecovery'] = make(4,
    "Figures 2 to 4 are how he recovers after the lash, untangling his chains.\n"
    "2. His left arm sags under the iron's weight: the left arm hanging straight down in front of him, the leading "
    "shoulder dropped, the body bent forward, the three collars hanging low on their chains in front of his shins, just "
    "above the ground line, clear of his boots.\n"
    "3. The rod taps the chains back into his fist: the right hand brings the studded rod across in front of him, its "
    "iron head touching the chains just below the left fist; the left fist at belt height, the three collars hanging "
    "below the rod's head in front of his thighs, all three still seen whole.\n"
    "4. He resets into his run crouch: the ready stance of image 3, the knees bent, the weight forward, the fist at "
    "belt height with the three collars hanging in front of his thighs, the rod low behind him again.", HUNG)

K['t1_hit'] = make(4,
    "Figures 2 to 4 are how he takes a heavy blow from the right; no wound, no blood.\n"
    "2. The first recoil: the wolf-head hood and the leading shoulder knocked back to the left, the chest hollowed, "
    "the boots still planted, the three collars jolted forward and up from the fist in front of him.\n"
    "3. The full stagger: one step back onto the rear leg, the body leaning far back, the left arm thrown up and "
    "forward with the three chains and the three collars flying up in front of him above his chest, the rod arm "
    "thrown out behind him for balance, the cloak flung forward round his shoulders.\n"
    "4. He braces: both boots planted wide again, the knees bent low, the hood lowered and thrust to the right, the "
    "fist back at belt height, the three collars swinging in front of his thighs, the rod low behind him.", HUNG)

K['t1_death'] = make(5,
    "Figures 2 to 5 are his fall; no wound, no blood, no cut parts, and the wolf-head hood stays on his head.\n"
    "2. The blow that ends him: the body jolted upright and back, both arms thrown wide, the three chains and the "
    "three collars flung up in front of him from the opening left fist, the rod loose in the opening right hand, the "
    "hood thrown back.\n"
    "3. His stance breaks: the knees buckling, the hood dropping forward, the rod fallen from his hand and lying on the "
    "ground line behind him, the left arm sagging with the three collars hanging low from the fist in front of his "
    "knees.\n"
    "4. The weight goes down: on both knees, slumped forward, the arms hanging, the hood sunk onto his chest, the "
    "wolf-pelt cloak pooled behind him, the three collars lying side by side on the ground line in front of his knees, "
    "their chains still in his slack left hand, the rod on the ground behind him.\n"
    "5. He lies still: fallen forward face down on the ground line, flat and limp, the pale wolf pelt spread over his "
    "back, the wolf-head hood on the ground at the right, the left arm stretched out ahead of him, and the three "
    "spiked collars lying side by side on the ground line beyond his left hand at the far right, all three whole and "
    "as large as in figure 1; the rod lying flat on the ground beside him.", HUNG, ALWAYS_DEATH)

# Round 2 of the sheets (Dec 4, 2026). What take 1 lacked, looked at whole and measured by collars-measure.py: wherever
# the fist is at his waist or lower, the collars hang OVER his front leg or his apron (idle 1 and 3, arrival 4, the
# Kennel Call's wind-up 1, strike 2 to 4 and recovery 2, the Lash's strike 4 and recovery 1, hit 3): the rings lose
# their holes against his dark legs, which is the fault the lead named ("a key in which they are lost is a fault").
# Asked another way: the arm held out, the fist past the toe of the front boot, a strip of empty ground named
# between the nearest collar and the leg; and "in front of his thighs" is said nowhere.
AHEAD = ("WHERE HIS LEFT FIST IS AT HIS WAIST OR BELOW IT, the collars still hang in empty space, never in front of his "
         "legs, his boots or his apron. In those figures the left arm is held OUT in front of him, the elbow only half "
         "bent, the forearm level and pointing to the right, so that the fist is a full forearm's length in front of "
         "his belly and stands farther to the right than the toe of his front boot. The three chains hang straight "
         "down from that fist and the three collars hang side by side to the RIGHT of his front knee and of his front "
         "boot, with a strip of empty background as wide as one collar between the nearest collar and his front leg. "
         "Seen by the viewer, no collar and no chain crosses his leg, his boot, his apron or his rod. The right figure "
         "of image 3 carries them so; the middle figure of image 3 carries them a little too close to his thigh.")

SWAPS = [
    ("in front of his thighs, clear of them", "out ahead of his front leg, in empty space"),
    ("to hang in front of his thighs as in figure 2", "to hang out ahead of his front leg as in figure 2"),
    ("in front of his thighs", "out ahead of his front leg, in empty space"),
    ("in front of his knees, clear of them", "out ahead of his front knee, in empty space"),
    ("in front of his shins, just above the ground line, clear of his boots",
     "ahead of the toe of his front boot, just above the ground line, in empty space"),
    ("just above the ground line ahead of his front boot, not touching it",
     "just above the ground line, ahead of the toe of his front boot, in empty space"),
    ("swinging back toward him under the fist, hanging just above the ground line",
     "swinging under the fist, hanging just above the ground line ahead of the toe of his front boot, in empty space"),
    ("hanging bunched just below the fist in front of his belly and thighs, in empty space in front of him",
     "exactly three, hanging side by side just below the fist, out ahead of his belly, in empty space to the right of "
     "his body"),
    ("the left fist pulled in to his chest, the elbow bent", "the left fist pulled back to belt height, the elbow half bent"),
    ("the left fist drawn in to his belt", "the left fist drawn back to belt height"),
    ("the left fist still at belt height with the three collars hanging", "the left fist still at belt height with the three collars hanging"),
    ("and the brass whistle is at his lips beneath the wolf pelt;",
     "and the brass whistle is in his mouth beneath the wolf pelt exactly as in figure 1, flared end pointing to the "
     "right, plainly seen;"),
]


def again(name):
    t = K['t1_' + name]
    assert COLLARS in t
    t = t.replace(COLLARS, COLLARS + '\n\n' + AHEAD)
    for a, b in SWAPS:
        t = t.replace(a, b)
    assert 'in front of his thighs' not in t and 'in front of his knees' not in t and 'in front of his shins' not in t, name
    return t


for _n in ('idle', 'arrival', 'kenneltell', 'kennelstrike', 'kennelrecovery', 'lashstrike', 'lashrecovery', 'hit'):
    K['t2_' + _n] = again(_n)

# Take 3 of the Kennel Call's strike: take 2's last key (he "pulls chains back to waist") hung the collars as one bunch
# against his front shin, two rings plain of three. Take 2's prompt, whole, and one last paragraph.
FAN = ("Mind this above all, since the last try got it wrong: in figures 4 and 5, where the fist is drawn back to belt "
       "height, the fist still stands farther to the right than the toe of his front boot, the arm held out in front of "
       "him. The three collars hang FANNED APART on chains of three different lengths, one below the other and side by "
       "side like three rings on a key ring spread open: each of the three rings is seen whole, flat toward the viewer, "
       "with its round hole empty and showing the transparent background through it; no ring hides behind another and "
       "no ring touches his shin, his boot or his apron. Between the nearest ring and his front leg there is a strip of "
       "empty background as wide as one ring.")
K['t3_kennelstrike'] = K['t2_kennelstrike'] + '\n\n' + FAN

# Take 4 of the Kennel Call's strike: take 3 drew the collars over his apron in its last two figures (the fist "at
# belt height" pulls them onto his body whatever else is asked). Take 2's prompt with its last two figures asked anew:
# the jerk swings the collars out, and he settles with the arm held out.
_S3 = ("4. He pulls the chains back to his waist: straightening, the left fist drawn back to belt height, the chains "
       "gathered short, the three collars hanging close below the fist out ahead of his front leg, in empty space.")
_S4 = ("5. The wolf-pelt hem settles: he stands upright in the wide stance, the cloak fallen straight and still down his "
       "back, the fist at the belt, the three collars hanging still, the rod low behind him.")
assert _S3 in K['t2_kennelstrike'] and _S4 in K['t2_kennelstrike']
K['t4_kennelstrike'] = K['t2_kennelstrike'].replace(_S3, (
    "4. He jerks the chains back: straightening, the left arm still stretched out level in front of him toward the "
    "right, the fist at the height of his belt but at arm's length from his body, and the jerk has swung the three "
    "collars UP and OUT: they fly at the ends of their taut chains to the right of the fist and level with it, fanned "
    "apart like three spread fingers, each ring whole with its empty round hole, in empty space far from his body.")).replace(_S4, (
    "5. The wolf-pelt hem settles: he stands upright in the wide stance, the cloak fallen straight and still down his "
    "back, the left arm held out in front of him, half bent, the fist at the height of his chest and farther to the "
    "right than the toe of his front boot, the three collars hanging straight down from it side by side in a row, each "
    "ring whole with its empty round hole, in empty space ahead of his front boot and well clear of his legs and of "
    "his apron; the rod low behind him."))

PROMPTS = {
    't1_look.png': '\n\n'.join([WHO, sheet(3), LOOK, ALWAYS]),
    't2_look.png': '\n\n'.join([WHO, sheet(3), LOOK_2, ALWAYS_2]),
}
PROMPTS.update({k + '.png': v for k, v in K.items()})

if __name__ == '__main__':
    os.makedirs(os.path.join(HERE, 'original'), exist_ok=True)
    with open(os.path.join(HERE, 'original', 'prompts.json'), 'w', encoding='utf8') as f:
        json.dump(PROMPTS, f, indent=1, ensure_ascii=False)
        f.write('\n')
    print(f'{len(PROMPTS)} prompts written')
