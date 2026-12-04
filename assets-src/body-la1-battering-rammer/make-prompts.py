#!/usr/bin/env python3
"""The prompts of the Battering Rammer's sheets (`enemy_la1_battering_rammer`, EN2-2), whole, by the file each makes.

Run: python3 assets-src/body-la1-battering-rammer/make-prompts.py     writes original/prompts.json

One sheet a clip, the approved pose asked first as an unchanged copy (the sheet's scale figure, `cal` of keys.json),
as /root/bodies_builder's sheets have it (assets-src/body-la1-ogre-knight/original/prompts.json). A later take of a
sheet is a new name here with what it asks more; a prompt once used for a take is never changed.
The keys asked are the plan's: game-plan/ENEMIES-behaviours.md, the clip table, the column Heavy (a `Size: 1.4x`
regular: game-plan/ENEMIES-rosters.md, Land 1, 7. Battering Rammer), and the card Ram, Telegraphed Charger.
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))

WHO = ("Image 1 is the character to draw, the Battering Rammer: a massive, broad, bare-armed brute with ruddy sunburnt "
       "scarred skin and huge knotted arms, whose whole head is hidden inside a riveted wedge-shaped iron ram-plate "
       "helmet, a tall plate of dull scratched iron that comes to a blunt point below the chin, with one small dark eye "
       "slit and a big coiled ram horn on each side of it. He wears a studded brown leather harness with one thick "
       "studded leather pauldron over his near shoulder and round iron studs down its strap, two riveted iron bands "
       "round his near forearm, a leather belt with a small brass buckle, a short tattered rust-red rag hanging from the "
       "belt, ragged shaggy brown hide trousers and heavy iron-shod leather boots. He carries nothing: both hands are "
       "bare clenched fists. Image 2 is the approved style sheet he comes from (he is the top middle figure): match its "
       "hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush "
       "texture, the same colours and the same soft top-left light.")


def sheet(count):
    return (f"Draw one wide landscape sprite sheet holding exactly {count} full-body figures of this one same character in a "
            "single horizontal row, evenly spaced, with clear empty space between them so that no figure touches or overlaps "
            "another and nothing is cut off by the picture's edge. Every figure is the same character at the same scale, with "
            "the same wedge-shaped iron helmet and coiled horns, the same studded pauldron and harness, the same iron forearm "
            "bands, belt, rust-red rag, hide trousers, boots and colours as image 1, facing right in the same three-quarter "
            "side view as image 1, with the feet or the lowest part of every figure resting on the same invisible horizontal "
            "ground line. Fully transparent background. No ground, no floor, no grass, no cast shadow, no dust, no sparks, no "
            "motion lines, no speed lines, no glow, no blood drops, no text, no letters, no numbers, no labels, no frames, no "
            "borders, and no coloured outline or halo round any figure. The figures are drawn smaller than usual so that all "
            f"{count} fit side by side in the one row with empty space between every two of them; the row is never broken into "
            "two rows.")


ALWAYS = ("The helmet, in every figure: it is exactly the helmet of image 1 and exactly its size, the same iron wedge with "
          "its one small dark eye slit and the same two coiled horns; it always hides the whole face, it is never lifted, "
          "never opened and never lost, and no second horn pair, spike or crest is added.\n\n"
          "The hands, in every figure: bare clenched fists, empty. He holds no weapon, no log, no ram, no shield, no chain "
          "and no tool, and nothing hangs from his arms.\n\n"
          "The skin, the leather and the rag, in every figure: the same ruddy scarred skin, the same brown studded leather "
          "and the same short rust-red rag as in image 1.")

MOVE = ("Figure 1 is image 1 itself, copied unchanged: the same long low lunge with the head down, the same wide stride, "
        "the same proportions (he is a little longer than he is tall). Figures 2 to 7 are the six keys of his walk cycle: "
        "not a charge and not a run, but the slow planted trudge of a very heavy brute between his charges. He walks "
        "hunched, the heavy iron helmet carried low and forward on a bull neck, the back rounded, the fists hanging "
        "clenched beside his thighs and swinging only a little, opposite to the legs. He lets his whole weight sink onto "
        "a leg before the other foot leaves the ground, and the rear shoulder lags a little behind each step. In figures "
        "2 to 7 he stands taller than in figure 1, since he walks and does not lunge, but he is plainly the same man at "
        "the same scale: the helmet, the arms and the boots are exactly as large as in figure 1. Each of the six shows "
        "the legs in a plainly different place from the other five:\n"
        "2. Near step: the LEFT leg (the one nearer the viewer) is stretched forward, heel on the ground, and the RIGHT leg "
        "(the one farther from the viewer, partly hidden behind) is stretched back, toe on the ground. An open stride, the "
        "body at middle height.\n"
        "3. Heel plant: both boots flat on the ground, the LEFT knee in front bent deep with the whole weight sunk onto it, "
        "the body at its LOWEST, the helmet dipped, the RIGHT leg behind still on the ground with its heel just peeling "
        "up. Clearly lower than figure 2.\n"
        "4. Rise: he stands on the straight LEFT leg directly under the body, the body at its HIGHEST, the RIGHT leg lifted "
        "and bent at the knee, passing beside the standing leg. The feet are close together.\n"
        "5. Far step, the opposite stride of figure 2: now the RIGHT leg (the far one) is stretched forward, heel on the "
        "ground, and the LEFT leg (the near one) is stretched back behind the body, toe on the ground, its boot clearly "
        "visible trailing at the rear. An open stride with the legs swapped.\n"
        "6. Drop: both boots flat on the ground, the RIGHT knee (the far one) in front bent deep with the whole weight sunk "
        "onto it, the body at its LOWEST, the helmet dipped, the LEFT leg (the near one) behind still on the ground with "
        "its heel just peeling up. Clearly lower than figure 5.\n"
        "7. Shoulder lag: he stands on the straight RIGHT leg (the far one) under the body, the body at its HIGHEST, the "
        "LEFT leg (the near one) lifted in front with the knee bent and the boot just off the ground, about to stamp "
        "down, while the near shoulder and its studded pauldron still hang back behind the hips, a beat late.")

PROMPTS = {
    't1_move.png': '\n\n'.join([WHO, sheet(7), MOVE, ALWAYS]),
}

if __name__ == '__main__':
    os.makedirs(os.path.join(HERE, 'original'), exist_ok=True)
    with open(os.path.join(HERE, 'original', 'prompts.json'), 'w', encoding='utf8') as f:
        json.dump(PROMPTS, f, indent=1, ensure_ascii=False)
        f.write('\n')
    print(f'{len(PROMPTS)} prompts written')
