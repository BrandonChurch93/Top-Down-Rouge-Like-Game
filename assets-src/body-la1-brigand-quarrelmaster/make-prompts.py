#!/usr/bin/env python3
"""The prompts of the Brigand Quarrelmaster's pictures (`enemy_la1_brigand_quarrelmaster`, EN4-2), whole, by the
file each makes.

Run: python3 assets-src/body-la1-brigand-quarrelmaster/make-prompts.py     writes original/prompts.json

A prompt once used for a take is never changed; a later take is a new name here with what it asks more.
What each key shows is his card's: game-plan/boss-cards/LA1-borderland-keep.md, Brigand Quarrelmaster (Marksman),
l.46 to l.71. No look take is made: his approved body stands (EN4-2, the middle figure of the approved sheet EN4)
and is passed in first on every take, as the Siege-Breaker Ogre's was (assets-src/body-la1-siege-breaker-ogre/).
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))

BOW = ("a heavy wooden repeating crossbow as wide as his own chest: a broad flat stock of brown wooden planks bound with "
       "riveted iron bands, one short curved bow limb of wood and iron across its front end, five iron-tipped bolts "
       "lying side by side in one row along the top of the stock with their five pointed iron heads sticking out in "
       "front of the bow limb, and one long iron crank handle with a round wooden grip sticking out from the back end "
       "of the stock")

WHO = ("Image 1 is the character to draw, the Brigand Quarrelmaster: a stocky, broad-shouldered masked brigand, a "
       "crossbowman. He wears a ragged dark green hooded cloak with frayed gold-yellow edges; the hood is up and a "
       "dark green cloth mask covers his nose and mouth, so that only his narrowed eyes show in the shadow of the "
       "hood; the cloak lies bunched over his shoulders and hangs down his back and round his hips to the knees in "
       "ragged points. Under it he wears a brown leather jerkin, thick stitched brown leather bracers on both "
       "forearms, brown leather gloves, a broad studded leather belt with a brass buckle, dark grey-green trousers, "
       "and heavy brown leather boots with ragged fur-trimmed tops and buckled straps. On his hip, on the viewer's "
       "side, hangs a brown leather quiver holding a few short bolts with red and white fletching. He holds one weapon "
       f"in both hands: {BOW}. Image 2 is the approved style sheet he comes from (he is the middle figure): match its "
       "hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly "
       "brush texture, the same colours and the same soft top-left light.")


def sheet(count):
    return (f"Draw one wide landscape sprite sheet (16:9) holding exactly {count} full-body figures of this one same "
            "character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no "
            "figure touches or overlaps another and nothing is cut off by the picture's edge. Every figure is the same "
            "man at the same scale, with the same green hood and mask, the same ragged green and gold cloak, jerkin, "
            "bracers, gloves, belt, quiver, trousers and boots, the same crossbow and the same colours as image 1, "
            "facing right in the same three-quarter side view as image 1, with the boots of every figure resting on "
            "the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast "
            "shadow, no dust, no motion lines, no speed lines, no sound lines, no glow, no sparks, no flying bolts, no "
            "blood, no text, no letters, no numbers, no labels, no frames, no borders, no extra characters.")


FIRST = ("1. The exact pose of image 1, copied unchanged (the reference pose): braced in a wide stance, the crossbow "
         "held up across his body in both hands, levelled and pointing to the right, the crank handle sticking out "
         "behind his rear elbow.")

GEAR = ("The gear, in every figure: the crossbow is exactly the crossbow of image 1 and exactly its size, "
        f"{BOW}; it never grows or shrinks, never becomes a plain one-bolt crossbow, a longbow or a gun; there is only "
        "one crossbow and it always carries exactly five bolts in one row and exactly one crank handle at its back "
        "end; no bolt ever leaves it. The hood stays up and the mask stays over his nose and mouth; the quiver stays "
        "on his hip with its red and white fletched bolts; the cloak, the bracers, the gloves, the belt, the trousers "
        "and the fur-topped boots do not change from figure to figure. Nothing carries a mark, a sign or a letter.")

MOVE = ("The figures, left to right:\n" + FIRST + "\n"
        "Figures 2 to 5 are the four keys of his wary walk toward the right, the crossbow up and ready. From the belt "
        "up all four are the same as image 1: the crossbow held up across his body in both hands, levelled and "
        "pointing to the right, the hooded head sighting along it. Only the legs differ, and the ragged hem of the "
        "cloak sways a little differently in each. The knees stay a little bent in all four and the top of the hood "
        "reaches almost the same height in all five figures: he never crouches low and never stands tall.\n"
        "2. Contact A: the leg on the viewer's side is the front leg, its boot planted out to the right, heel down; "
        "the far-side leg trails behind to the left, its heel lifted.\n"
        "3. Passing A: he stands on the leg of the viewer's side, directly under the body; the far-side leg is lifted "
        "and bent, passing beside it, its boot off the ground. The feet are close together.\n"
        "4. Contact B, the opposite of figure 2: the leg on the viewer's side has stayed behind and is now the "
        "trailing leg, stretched back to the LEFT with its heel lifted, so that the near boot stands at the far left "
        "of the figure; the far-side leg is planted in front, to the RIGHT, and of it only the shin and a darker boot "
        "show past the near thigh.\n"
        "5. Passing B: he stands on the far-side leg under the body; the leg of the viewer's side is lifted in front "
        "of him, the knee raised and bent, its boot clear off the ground.\n"
        "The stride of figures 2 and 4 is equally wide, a measured step and not a lunge.")

REST = ("The figures, left to right:\n" + FIRST + "\n"
        "Figures 2 to 4 are his resting stance between attacks. In all three he stands easy and upright, as tall as "
        "figure 1 to the top of the hood, and the crossbow is held LOW: lowered across his body at the height of his "
        "belt, the rear hand on the stock near the crank, the bolt heads pointing forward and a little down toward "
        "the ground to the right. The crossbow is not at his shoulder and he is not aiming.\n"
        "2. Rest one: standing with the feet apart, the crossbow low across his waist in both hands, the hooded head "
        "lifted and turned to watch to the right, eyes narrowed over the mask.\n"
        "3. Rest two: a half step sideways: the same low crossbow in both hands, the weight on the rear leg, the "
        "front boot lifted a little off the ground and swung toward the viewer in a small careful side step, the "
        "cloak's hem swaying with it.\n"
        "4. Rest three: the feet apart again; the rear hand alone holds the low crossbow by its stock, and the front "
        "hand rests on the front of the crossbow with its gloved thumb laid across the row of five bolt heads, "
        "testing their points; the hooded head is bent down a little to look at them.")

SCALE = ("One scale: his hood, his head, his hands and his boots are exactly the same size in every figure as in "
         "figure 1; he is never drawn larger or smaller from figure to figure.")

# Take 2 of the rest (Dec 5, 2026): take 1 stood him 6 to 9 percent taller than figure 1 and drew the lowered bow
# end-on, slimmer than the approved one. Asked more: no taller than figure 1, the bow lowered but seen from its side.
REST_2 = ("The figures, left to right:\n" + FIRST + "\n"
          "Figures 2 to 4 are his resting stance between attacks. In all three he keeps the same build and the same "
          "height as figure 1: his knees stay a little bent and his shoulders a little hunched, his feet apart, and "
          "the top of his hood is at exactly the same height as the top of figure 1's hood, never higher. In all "
          "three the crossbow is held LOW in both hands, lowered to the height of his belt and tilted so that the "
          "bolt heads point forward and a little down toward the ground to the right. Lowered, the crossbow is still "
          "seen from the same side as in image 1 and at exactly the same size: its whole broad flat wooden stock, its "
          "curved bow limb across the front and its row of five separate bolt heads are all plainly seen, as large "
          "as in figure 1; it is NOT turned end-on toward the viewer and it does not shrink. The crank handle sticks "
          "out behind his rear elbow as in figure 1. He is not aiming.\n"
          "2. Rest one: standing with the feet apart, the crossbow low across his waist in both hands, the hooded "
          "head lifted and turned to watch to the right, eyes narrowed over the mask.\n"
          "3. Rest two: a half step sideways: the same low crossbow in both hands, the weight on the rear leg, the "
          "front boot lifted a little off the ground and swung toward the viewer in a small careful side step, the "
          "cloak's hem swaying with it.\n"
          "4. Rest three: the feet apart again; the rear hand alone holds the low crossbow by its stock, and the "
          "front hand rests on top of the front of the crossbow with its gloved thumb laid across the row of five "
          "bolt heads, testing their points; the hooded head is bent down a little to look at them.")

ENTRY = ("The figures, left to right:\n" + FIRST + "\n"
         "Figures 2 to 5 are the four keys of his arrival, in order: he vaults in from the left, lands, rises and "
         "readies the crossbow.\n"
         "2. The vault: he is in the air, in mid-leap toward the right, both boots clear off the ground line by the "
         "height of his own shin, the knees tucked up under him, the body leaning forward; the crossbow is hugged "
         "against his chest in both arms; the ragged green and gold cloak flares up and out behind him to the left "
         "like a spread wing.\n"
         "3. The landing: he has landed in a deep crouch, both boots flat on the ground line, the knees bent so far "
         "that his hips are level with his knees, the back rounded, the hooded head down; the crossbow is held "
         "close across his thighs; the cloak is still settling, its hem lifted a little behind him.\n"
         "4. He stands and swings the crossbow up: rising out of the crouch, the legs half straightened in a wide "
         "stance, both arms swinging the crossbow up from his waist toward his shoulder, so that it points forward "
         "and upward to the right at a slant; the head lifting to look to the right.\n"
         "5. A quick turn of the crank: the braced wide stance of figure 1, the crossbow levelled and pointing to "
         "the right in his front hand, while his rear hand has taken hold of the round wooden grip of the crank "
         "handle and is turning it: the crank handle now points straight up from the back end of the stock instead "
         "of back.")

FLINCH = ("The figures, left to right:\n" + FIRST + "\n"
          "Figures 2 to 4 are the three keys of his flinch as a blow from the right strikes him. His boots stay "
          "where they are in all three, in the wide stance of figure 1.\n"
          "2. The hood jerks back: his head and the green hood are snapped back and up, away from the right, the "
          "chin lifted, the shoulders thrown back, the back arched a little; the crossbow is still held up in both "
          "hands but jolted, its front end knocked upward so that the bolt heads point up to the right at a slant.\n"
          "3. The crossbow dips: he doubles forward over it, the shoulders hunched, the hooded head ducked down and "
          "forward; the crossbow has dropped to the height of his thighs and its front end sags, the bolt heads "
          "pointing down toward the ground to the right; the knees buckle a little.\n"
          "4. He steadies: nearly the pose of figure 1 again, but not yet fully raised: the crossbow is brought "
          "back up level at the height of his belly, a little lower than in figure 1, the head up again and "
          "watching to the right, the knees bent and braced.")

GEAR_DEATH = ("The gear: the crossbow is exactly the crossbow of image 1 and exactly its size, "
              f"{BOW}; it never grows or shrinks; there is only one crossbow. In figures 2, 3 and 4 it is no longer in "
              "his hands. The hood stays up and the mask stays over his nose and mouth in every figure; the quiver "
              "stays on his hip; the cloak, the bracers, the gloves, the belt, the trousers and the fur-topped boots "
              "do not change. No blood, no wound, no pool, no cut-off limb. Nothing carries a mark, a sign or a letter.")

DEATH = ("The figures, left to right:\n" + FIRST + "\n"
         "Figures 2 to 4 are the three keys of his death, in order. They are drawn with more empty space between "
         "them than usual, because the last one lies down.\n"
         "2. The crossbow drops from his hands: he still stands, knees giving way, the body swaying backward, both "
         "gloved hands open and empty in front of his chest, the fingers spread; the crossbow has just left them "
         "and is falling: it hangs in the air in front of his knees, tipped nose-down, clear of his hands, close "
         "in front of him.\n"
         "3. He clutches his chest and sinks to his knees: he kneels on both knees on the ground line, the body "
         "sagging forward, one gloved hand pressed to the middle of his chest, the other arm hanging limp, the "
         "hooded head bowed; the crossbow lies flat on the ground line just in front of his knees, to the right, "
         "touching them.\n"
         "4. He has fallen on his side: he lies still on the ground line on his side, stretched out along it, his "
         "hooded head toward the right and his boots toward the left, his back toward the viewer's upper side and "
         "the green and gold cloak spread over him and around him like a blanket; one arm lies out in front of "
         "him; the crossbow lies flat on the ground line beside his chest, touching his arm. The lying figure is "
         "as long from hood to boots as figure 1 is tall.")

OPEN = ("The figures, left to right:\n" + FIRST + "\n"
        "Figures 2 and 3 are his reload: he is down on one knee, cranking the crossbow hard. In both, he kneels on "
        "the knee of the viewer's side, that knee and the toe of that boot on the ground line, the other leg bent "
        "in front of him with its boot flat on the ground line; the crossbow stands upright on the ground line in "
        "front of him, to the right, on its front end: the curved bow limb and the five bolt heads are at the "
        "bottom, resting on the ground, the flat stock rises straight up, and the crank handle is at the top, at "
        "the height of his chest; his front hand steadies the top of the stock and his rear hand grips the round "
        "wooden grip of the crank handle. His body is bent forward over the work, the hooded head down, watching "
        "the crank. The kneeling figure is about two thirds as tall as figure 1.\n"
        "2. The crank at the top of its turn: the crank handle points up and away from him, his rear arm stretched "
        "out to it, the shoulders lifted.\n"
        "3. The crank at the bottom of its turn: the crank handle points down and toward him, his rear arm pulled "
        "in with the elbow bent sharply behind him, the shoulders dropped and the back rounded lower.")

# THE BOW APART (the lead's ruling of Dec 5, 2026, 4:02 AM MT; the card l.50: "Painted apart: the crossbow (aims on
# its own pivot at the shoulder)"): two layers of a paper doll. The body without the bow and without arms; the
# crossbow with the two arms that hold it, alone. Figure 1 of each sheet is the scale figure, as on every sheet.
def layers(count):
    return (f"Draw one wide landscape sprite sheet (16:9) holding exactly {count} separate pictures in a single "
            "horizontal row, with wide clear empty space between them so that they do not touch or overlap and nothing "
            "is cut off by the picture's edge. Everything is drawn at the same scale and in the same hand-painted "
            "style, with the same dark outline round every separate piece, the same colours and the same soft "
            "top-left light as image 1, facing right in the same three-quarter side view as image 1. Fully "
            "transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no glow, no "
            "sparks, no flying bolts, no blood, no text, no letters, no numbers, no labels, no arrows, no frames, no "
            "borders, no extra characters.")


WHY = ("These pictures are the layers of a paper-doll game sprite: in the game the crossbow, with the arms that hold "
       "it, is laid over the body as its own layer and turns about his shoulder to aim. So the body is painted once "
       "without the crossbow and without his arms, and the crossbow with his arms is painted once alone.")

BODY = ("The pictures, left to right:\n" + FIRST + "\n"
        "2. THE BODY LAYER: the same man as figure 1, at exactly the same size, in exactly the same braced wide "
        "stance, the same boots in the same places, the same hood and mask with the head turned the same way, the "
        "same ragged green and gold cloak, belt, quiver, trousers and boots, BUT WITHOUT THE CROSSBOW AND WITHOUT "
        "HIS ARMS. There is no crossbow, no crank handle and no bolt anywhere in this picture. There is no arm in "
        "this picture: no upper arm, no elbow, no forearm, no leather bracer, no glove, no hand. The cloak's ragged "
        "shoulder mantle lies closed over both shoulders like a short cape and nothing comes out from under it. "
        "Everything the crossbow and the arms hide in figure 1 is painted whole here: the front of his chest in "
        "the brown leather jerkin under the cloak's gold-edged collar, his belly, the whole broad studded belt "
        "with its brass buckle, and the front of the cloak hanging from the shoulders down to the hips. He looks "
        "like the same brigand standing braced with his cloak drawn round him.")

ARMS = ("The pictures, left to right:\n" + FIRST + "\n"
        "2. THE CROSSBOW-AND-ARMS LAYER, alone: exactly the crossbow of figure 1, at exactly the same size, held "
        "at exactly the same angle (level, pointing to the right) by exactly the same two arms in the same grip as "
        f"in figure 1, and NOTHING ELSE of the man. The crossbow is whole: {BOW}. The arm on the viewer's side is "
        "drawn whole from its shoulder to its hand: a round shoulder cap of the same ragged dark green cloak cloth "
        "with its frayed gold-yellow edge, then the elbow in its mottled grey-brown sleeve, then the thick "
        "stitched brown leather bracer, then the brown leather glove gripping the back of the stock, as in figure "
        "1. The far arm reaches under the stock from behind: its brown glove holds the stock from below near the "
        "front and its bracer shows behind the stock, as in figure 1. There is no head, no hood, no mask, no "
        "chest, no cloak below the shoulder cap, no belt, no quiver, no legs and no boots in this picture: only "
        "the crossbow, the two arms and the one round shoulder cap, floating in empty space at the height of "
        "figure 1's chest.")

GEAR_LAYER = ("The crossbow, wherever it is drawn, is exactly the crossbow of image 1 and exactly its size; it never "
              "grows or shrinks, never becomes a plain one-bolt crossbow; there is only one in each picture that has "
              "one, with exactly five bolts in one row and exactly one crank handle at its back end. Nothing carries "
              "a mark, a sign or a letter.")

# THE PAINTED AIMS (the lead, Dec 5, 2026, 4:02 AM MT: "If the turned bow reads wrong past some angle, your painted
# aims are the cure FOR THOSE ANGLES ALONE (up and down), the pivot between them"). The pivot proof broke at 60 and 90
# up (the stock over his head) and at 90 down (the bow across his legs). Each sheet: the scale figure; the whole man
# aiming, so that the arms are drawn on a body; then the layer alone, lifted off that man.
def aim(way, clock, whole, layer_end):
    return ("The pictures, left to right:\n" + FIRST + "\n"
            f"2. THE WHOLE MAN AIMING {way}: the same man as figure 1, at exactly the same size, in exactly the same "
            "braced wide stance with the same boots in the same places, " + whole + "\n"
            "3. THE CROSSBOW-AND-ARMS LAYER of figure 2, alone: exactly the crossbow of figure 2, at exactly the same "
            f"size and at exactly the same steep angle ({clock}), held by exactly the same two arms in the same grip, "
            "and NOTHING ELSE of the man. The arm on the viewer's side is drawn whole from its shoulder to its hand: "
            "a round shoulder cap of the same ragged dark green cloak cloth with its frayed gold-yellow edge, then "
            "the elbow in its mottled grey-brown sleeve, then the thick stitched brown leather bracer, then the brown "
            "leather glove gripping the stock. The far arm's glove and bracer hold the stock from the other side as "
            "in figure 2. There is no head, no hood, no mask, no chest, no cloak below the shoulder cap, no belt, no "
            "quiver, no legs and no boots in this picture: only the crossbow, the two arms and the one round "
            "shoulder cap, floating in empty space. " + layer_end)


AIM_UP = aim("UP",
             "pointing up and to the right like a clock's hand at one o'clock",
             "but aiming the crossbow steeply UP and to the right: the crossbow points up and to the right like a "
             "clock's hand at one o'clock, about sixty degrees above the level. Its five bolt heads are at its top "
             "end, high above and in front of his head; its crank handle is at its bottom end, low in front of his "
             "belt. He holds the crossbow out IN FRONT of his chest, to the RIGHT of his head, with both arms pushed "
             "forward: the crossbow does not cross his head. His whole hood, his mask and his eyes stay fully visible "
             "to the left of the crossbow; his head is tilted back and he sights up along the bolts. The crossbow is "
             "seen from its broad side, whole, exactly as large as in figure 1: " + BOW + ".",
             "Nothing of this picture touches the edge of the sheet: there is clear empty space above the bolt heads "
             "and to the right of them.")

AIM_DOWN = aim("DOWN",
               "pointing down and to the right like a clock's hand at five o'clock",
               "but aiming the crossbow steeply DOWN and to the right: the crossbow points down and to the right "
               "like a clock's hand at five o'clock, about sixty degrees below the level. Its five bolt heads are at "
               "its lower end, pointing at the ground well in FRONT of his front boot; its crank handle is at its "
               "upper back end, tucked behind his elbow at the height of his chest, NOT above his shoulder and not "
               "beside his head. He holds the crossbow pushed out in front of his belly with both arms stretched "
               "forward and down, so that the bolt heads are clear of his knees and his boots: the crossbow does "
               "not cross his legs. His head is bent down and he sights down along the bolts; his hood, mask and "
               "eyes stay fully visible above the crossbow. The crossbow is seen from its broad side, whole, "
               "exactly as large as in figure 1: " + BOW + ".",
               "Nothing of this picture touches the edge of the sheet: there is clear empty space below the bolt "
               "heads and to the right of them.")

# The second takes of the two painted aims (Dec 5, 2026, after the second sheet): the first takes' bows were drawn
# slimmer than the level bow, the up layer had four heads, neither layer held the crank, and the whole man of the up
# take leaned his head back. A used prompt is never changed: these are new ones.
AIM_UP_2 = aim("UP",
               "pointing steeply up and to the right like a clock's hand at one o'clock",
               "but aiming the crossbow steeply UP and to the right: the crossbow points like a clock's hand at one "
               "o'clock, much nearer to straight up than to level (it is NOT at forty-five degrees). Its five bolt "
               "heads are at its top end, high above his head; its crank handle is at its bottom end, at the height "
               "of his chest. His body, his hood and his head stand exactly as in figure 1: upright, braced, facing "
               "right, NOT leaning back and NOT tilted; only his two arms and the crossbow have moved. He holds the "
               "crossbow raised in front of his near shoulder, just to the RIGHT of his face, both arms lifted: the "
               "crossbow does not cross his face. His whole hood, his mask and his eyes stay fully visible to the "
               "left of the crossbow; he looks up along the bolts with his eyes only. The crossbow is seen from its "
               "broad side, whole, exactly as large as in figure 1: " + BOW + ".",
               "Nothing of this picture touches the edge of the sheet: there is clear empty space above the bolt "
               "heads and to the right of them.")

AIM_DOWN_2 = aim("DOWN",
                 "pointing steeply down and to the right like a clock's hand at five o'clock",
                 "but aiming the crossbow steeply DOWN and to the right: the crossbow points like a clock's hand at "
                 "five o'clock, much nearer to straight down than to level (it is NOT at forty-five degrees). Its "
                 "five bolt heads are at its lower end, pointing at the ground in FRONT of his front boot; its "
                 "crank handle is at its upper back end, beside his near elbow at the height of his chest, NOT "
                 "above his shoulder and not beside his head. His body, his hood and his head stand exactly as in "
                 "figure 1: upright, braced, facing right; only his two arms and the crossbow have moved. He holds "
                 "the crossbow in front of his belly and his front thigh with both arms pushed forward and down, so "
                 "that the bolt heads are clear of his knees and his boots: the crossbow does not cross his legs. "
                 "He looks down along the bolts; his hood, mask and eyes stay fully visible above the crossbow. The "
                 "crossbow is seen from its broad side, whole, exactly as large as in figure 1: " + BOW + ".",
                 "Nothing of this picture touches the edge of the sheet: there is clear empty space below the bolt "
                 "heads and to the right of them.")

COUNT = ("Check before finishing. The bolt heads: count them in figure 1, in figure 2 and in picture 3: one, two, "
         "three, four, five in each, side by side in one row, never four and never six. The bow limb (the curved "
         "bow across the crossbow's front end, with its string) is exactly as wide in figure 2 and in picture 3 as in "
         "figure 1: wider than his hood; the stock is exactly as broad and as long as in figure 1. The crossbow is "
         "not drawn slimmer, shorter or smaller because it is tilted. The crank handle (one bent iron handle with a "
         "grip, at the crossbow's back end) belongs to the crossbow: it is drawn in picture 3 too, fixed to the "
         "crossbow's back end, whole.")


# The body keys WITHOUT the bow and without the arms (Dec 5, 2026; the lead's word of 4:17 AM MT: "rest, entry and
# flinch asked again without the bow", and of 4:34 AM MT: the level layer is the one bow layer from 45 down to 90 up).
# In the game the bow layer with both arms is laid over each of these at the key's shoulder.
BARE = ("WITHOUT THE CROSSBOW AND WITHOUT HIS ARMS. There is no crossbow, no crank handle and no bolt anywhere in "
        "these figures (the bolts in the quiver on his hip stay). There is no arm in them: no upper arm, no elbow, no "
        "forearm, no leather bracer, no glove, no hand. The cloak's ragged shoulder mantle lies closed over both "
        "shoulders like a short cape and nothing comes out from under it. Everything the crossbow and the arms hide "
        "in figure 1 is painted whole: the front of his chest in the brown leather jerkin under the cloak's "
        "gold-edged collar, his belly, the whole broad studded belt with its brass buckle, and the front of the cloak "
        "hanging from the shoulders down to the hips. He looks like the same brigand with his cloak drawn round him.")

SCALE_BARE = ("One scale: his hood, his head, his body and his boots are exactly the same size in every figure as in "
              "figure 1; he is never drawn larger or smaller from figure to figure.")

WHY_BARE = ("These pictures are the body layers of a paper-doll game sprite: in the game the crossbow, with the two "
            "arms that hold it, is laid over the body as its own layer. So after figure 1 the body is painted "
            "in each pose " + BARE)

BARE_REST = ("The pictures, left to right:\n" + FIRST + "\n"
             "Figures 2 to 5 are the armless body in his resting stance and in his flinch. In all four he keeps the "
             "braced wide stance, the build and the height of figure 1: knees a little bent, shoulders a little "
             "hunched, and the top of his hood at exactly the same height as the top of figure 1's hood, never "
             "higher. He does not stand up tall.\n"
             "2. Rest one: the stance of figure 1, the boots in the same places; the hooded head lifted a little and "
             "turned to watch to the right, eyes narrowed over the mask.\n"
             "3. Rest two, a half step sideways: the weight on the rear leg, the front boot lifted a little off the "
             "ground and swung toward the viewer in a small careful side step, the cloak's hem swaying with it; the "
             "head still watching to the right.\n"
             "4. Rest three: both boots down again in the stance of figure 1; the hooded head bent down a little, "
             "looking down in front of his own chest; the shoulders sunk a little as he breathes out.\n"
             "5. The flinch, as a blow from the right strikes him: the boots stay where they are; his head and the "
             "green hood are snapped back and up, away from the right, the chin lifted, the shoulders thrown back, "
             "the back arched a little, the cloak's hem kicked forward.")

BARE_WALK = ("The pictures, left to right:\n" + FIRST + "\n"
             "Figures 2 to 5 are the armless body in the four keys of his wary walk toward the right. From the belt "
             "up all four are the same: the body of figure 1, the hooded head watching to the right. Only the legs "
             "differ, and the ragged hem of the cloak sways a little differently in each. The knees stay a little "
             "bent in all four and the top of the hood reaches almost the same height in all five figures: he never "
             "crouches low and never stands tall.\n"
             "2. Contact A: the leg on the viewer's side is the front leg, its boot planted out to the right, heel "
             "down; the far-side leg trails behind to the left, its heel lifted.\n"
             "3. Passing A: he stands on the leg of the viewer's side, directly under the body; the far-side leg is "
             "lifted and bent, passing beside it, its boot off the ground. The feet are close together.\n"
             "4. Contact B, the opposite of figure 2: the leg on the viewer's side has stayed behind and is now the "
             "trailing leg, stretched back to the LEFT with its heel lifted, so that the near boot stands at the far "
             "left of the figure; the far-side leg is planted in front, to the RIGHT, and of it only the shin and a "
             "darker boot show past the near thigh.\n"
             "5. Passing B: he stands on the far-side leg under the body; the leg of the viewer's side is lifted in "
             "front of him, the knee raised and bent, its boot clear off the ground.\n"
             "The stride of figures 2 and 4 is equally wide, a measured step and not a lunge.")

BARE_ENTRY = ("The pictures, left to right:\n" + FIRST + "\n"
              "Figures 2 to 4 are the armless body in the keys of his arrival, in order: he vaults in from the left, "
              "lands, and rises.\n"
              "2. The vault: he is in the air, in mid-leap toward the right, both boots clear off the ground line by "
              "the height of his own shin, the knees tucked up under him, the body leaning forward, the hooded head "
              "looking ahead to the right; the ragged green and gold cloak flares up and out behind him to the left "
              "like a spread wing.\n"
              "3. The landing: he has landed in a deep crouch, both boots flat on the ground line, the knees bent so "
              "far that his hips are level with his knees, the back rounded, the hooded head down; the cloak is "
              "still settling, its hem lifted a little behind him.\n"
              "4. He rises: coming up out of the crouch, the legs half straightened in a wide stance, the chest "
              "lifting, the head lifting to look to the right.")


PROMPTS = {
    't1_move.png': '\n\n'.join([WHO, sheet(5), MOVE, GEAR]),
    't1_rest.png': '\n\n'.join([WHO, sheet(4), REST, GEAR]),
    't2_rest.png': '\n\n'.join([WHO, sheet(4), REST_2, GEAR, SCALE]),
    't1_entry.png': '\n\n'.join([WHO, sheet(5), ENTRY, GEAR, SCALE]),
    't1_flinch.png': '\n\n'.join([WHO, sheet(4), FLINCH, GEAR, SCALE]),
    't1_death.png': '\n\n'.join([WHO, sheet(4), DEATH, GEAR_DEATH, SCALE]),
    't1_open.png': '\n\n'.join([WHO, sheet(3), OPEN, GEAR, SCALE]),
    't1_body.png': '\n\n'.join([WHO, layers(2), WHY, BODY, SCALE]),
    't1_arms.png': '\n\n'.join([WHO, layers(2), WHY, ARMS, GEAR_LAYER]),
    't1_aim_up.png': '\n\n'.join([WHO, layers(3), WHY, AIM_UP, GEAR_LAYER, SCALE]),
    't1_aim_down.png': '\n\n'.join([WHO, layers(3), WHY, AIM_DOWN, GEAR_LAYER, SCALE]),
    't2_aim_up.png': '\n\n'.join([WHO, layers(3), WHY, AIM_UP_2, GEAR_LAYER, COUNT, SCALE]),
    't2_aim_down.png': '\n\n'.join([WHO, layers(3), WHY, AIM_DOWN_2, GEAR_LAYER, COUNT, SCALE]),
    't1_bare_rest.png': '\n\n'.join([WHO, layers(5), WHY_BARE, BARE_REST, SCALE_BARE]),
    't1_bare_walk.png': '\n\n'.join([WHO, layers(5), WHY_BARE, BARE_WALK, SCALE_BARE]),
    't1_bare_entry.png': '\n\n'.join([WHO, layers(4), WHY_BARE, BARE_ENTRY, SCALE_BARE]),
}

# HIS STRONGER FORM (EN9-2, the doubled crossbow; the card, l.48 and l.70). Each prompt is kept whole as it was sent,
# one file a call under prompts-stronger/, in the order the calls were made. The second call of the level layer
# was blocked by the tool ("Content blocked by OpenAI moderation") and gave no picture: its prompt is kept beside
# the others under its own name, which is no file of original/.
STRONGER = (('t1_dread_arms', 't1_dread_arms.png'), ('t2_dread_arms', 't2_dread_arms (blocked by the tool, no picture)'),
            ('t3_dread_arms', 't3_dread_arms.png'), ('t1_dread_aim_down', 't1_dread_aim_down.png'),
            ('t1_dread_death', 't1_dread_death.png'), ('t1_dread_open', 't1_dread_open.png'))
for _file, _name in STRONGER:
    with open(os.path.join(HERE, 'prompts-stronger', _file + '.txt'), encoding='utf8') as _f:
        PROMPTS[_name] = _f.read()

if __name__ == '__main__':
    os.makedirs(os.path.join(HERE, 'original'), exist_ok=True)
    with open(os.path.join(HERE, 'original', 'prompts.json'), 'w', encoding='utf8') as f:
        json.dump(PROMPTS, f, indent=1, ensure_ascii=False)
        f.write('\n')
    print(f'{len(PROMPTS)} prompts written')
