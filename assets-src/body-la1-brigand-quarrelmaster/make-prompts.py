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

PROMPTS = {
    't1_move.png': '\n\n'.join([WHO, sheet(5), MOVE, GEAR]),
    't1_rest.png': '\n\n'.join([WHO, sheet(4), REST, GEAR]),
}

if __name__ == '__main__':
    os.makedirs(os.path.join(HERE, 'original'), exist_ok=True)
    with open(os.path.join(HERE, 'original', 'prompts.json'), 'w', encoding='utf8') as f:
        json.dump(PROMPTS, f, indent=1, ensure_ascii=False)
        f.write('\n')
    print(f'{len(PROMPTS)} prompts written')
