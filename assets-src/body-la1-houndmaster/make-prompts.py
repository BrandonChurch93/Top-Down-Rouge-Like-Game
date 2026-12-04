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

PROMPTS = {
    't1_look.png': '\n\n'.join([WHO, sheet(3), LOOK, ALWAYS]),
    't2_look.png': '\n\n'.join([WHO, sheet(3), LOOK_2, ALWAYS_2]),
}

if __name__ == '__main__':
    os.makedirs(os.path.join(HERE, 'original'), exist_ok=True)
    with open(os.path.join(HERE, 'original', 'prompts.json'), 'w', encoding='utf8') as f:
        json.dump(PROMPTS, f, indent=1, ensure_ascii=False)
        f.write('\n')
    print(f'{len(PROMPTS)} prompts written')
