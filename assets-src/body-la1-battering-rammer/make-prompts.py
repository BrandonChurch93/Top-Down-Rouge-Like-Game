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

# The walk's second take (the lead's ruling of Dec 4, 2026, 9:21 AM MT, after the loop was laid tick by tick: one
# retake with two things asked by name, "the helm's height held within about a tenth across the six; the legs
# swapped between the near and the far step"). Take 1's own text asked a LOWEST and a HIGHEST body: the hop was asked.
MOVE_2 = ("Figure 1 is image 1 itself, copied unchanged: the same long low lunge with the head down, the same wide stride, "
          "the same proportions (he is a little longer than he is tall). Figures 2 to 7 are the six keys of his walk cycle: "
          "not a charge, not a run and not a march, but the slow level trudge of a very heavy brute between his charges. He "
          "walks hunched, the heavy iron helmet carried low and forward on a bull neck, the back rounded, the fists hanging "
          "clenched beside his thighs. In figures 2 to 7 he stands taller than in figure 1, since he walks and does not "
          "lunge, but he is plainly the same man at the same scale: the helmet, the arms and the boots are exactly as large "
          "as in figure 1.\n\n"
          "THE HEAD STAYS LEVEL. In all six walking figures the top of his horns is at ONE height: the six heads line up "
          "along one straight horizontal line, as if he walked under a low beam that his horns just brush. The hips stay "
          "at one height too. He never squats, never crouches, never kneels, never lifts a knee high and never bounces: "
          "both knees stay only a little bent in every figure and the boots stay close to the ground. All six walking "
          "figures are equally tall. Only the legs, the arms and the shoulders change from figure to figure.\n\n"
          "THE LEGS SWAP. His NEAR leg is the one nearer the viewer, drawn whole in front; his FAR leg is the one partly "
          "hidden behind it. In figures 2, 3 and 4 the NEAR leg is the front leg. In figures 5, 6 and 7 the legs have "
          "swapped: the FAR leg is the front leg and the NEAR leg trails behind. So figure 5 is NOT a copy of figure 2: "
          "in figure 2 the big boot drawn whole is the FRONT boot, on the right; in figure 5 the big boot drawn whole "
          "is the REAR boot, on the left, and the front boot is the far one, half hidden. The arms swing only a little and "
          "opposite to the legs: where the near leg is forward the near fist is back, where the near leg is back the near "
          "fist is forward.\n"
          "2. Near step: the NEAR leg reaches forward to the right, its heel touching the ground; the FAR leg is behind, "
          "its toe on the ground. A short heavy stride, much shorter than the lunge of figure 1.\n"
          "3. Heel plant: the NEAR boot is now flat on the ground in front and takes his whole weight; the FAR boot behind "
          "has its heel peeled up, the toe still on the ground. The head is no lower than in figure 2.\n"
          "4. Rise: he stands on the NEAR leg, straight under the body; the FAR boot swings forward past it, low, only just "
          "off the ground, half hidden behind the near leg. The boots are close together. The head is no higher than in "
          "figure 2.\n"
          "5. Far step, the legs swapped: the FAR leg reaches forward to the right, its heel touching the ground; the NEAR "
          "leg is stretched back to the left behind the body, its toe on the ground, its whole length and its boot plainly "
          "seen trailing at the rear. The same short stride as figure 2 with the other leg in front.\n"
          "6. Drop: the FAR boot is now flat on the ground in front and takes his whole weight; the NEAR boot behind has "
          "its heel peeled up, the toe still on the ground. The head is no lower than in figure 5.\n"
          "7. Shoulder lag: he stands on the FAR leg, straight under the body; the NEAR boot swings forward in front of "
          "it, low, only just off the ground, about to be set down, while the near shoulder and its studded pauldron "
          "still hang back behind the hips, a beat late. The head is no higher than in figure 5.")

SAME = ("In the figures after figure 1 he stands taller than in figure 1 wherever he stands and does not lunge, but he "
        "is plainly the same man at the same scale: the helmet, the arms and the boots are exactly as large as in figure 1.")

IDLE_HIT = ("Figure 1 is image 1 itself, copied unchanged: the same long low lunge with the head down, the same wide stride, "
            "the same proportions. Figures 2 and 3 are his two waiting poses, standing still on the spot; figures 4, 5 and 6 "
            "are the three keys of his flinch when he is struck from the right, on the same spot. " + SAME + "\n"
            "2. Planted brace: he stands still, both iron-shod boots flat and wide apart, the knees a little bent, the back "
            "rounded, the heavy iron helmet held low and forward on the bull neck, both fists clenched beside the thighs. "
            "Heavy, rooted, waiting.\n"
            "3. Shift: the same stance on the same spot, but his weight has rolled onto the rear leg, the near shoulder and "
            "its studded pauldron rolled up and forward, the helmet tipped a little to one side, the fists a little higher. "
            "A small shift of a heavy weight, not a step.\n"
            "4. Hit, the dip: the blow lands; the helmet is knocked down and back, the near shoulder driven back, the chest "
            "caved, both boots still planted where they were.\n"
            "5. Hit, the weight follows: his whole trunk rocks back over the rear leg, the rear knee bent deep under it, the "
            "front boot's toe lifting off the ground, the fists thrown a little forward for balance, the helmet still turned "
            "down.\n"
            "6. Hit, the recovery: he rocks forward again, the front boot stamped flat, the helmet swinging back low and "
            "forward, the shoulders bunching, almost the planted brace of figure 2 again but still a little twisted.")

ARRIVAL = ("Figure 1 is image 1 itself, copied unchanged: the same long low lunge with the head down, the same wide stride, "
           "the same proportions. Figures 2, 3 and 4 are the three keys of his arrival, as he comes onto the field from the "
           "left and sets himself. " + SAME + "\n"
           "2. Foot weight: one long heavy step; the near boot stamps down flat far in front and takes his weight, the knee "
           "bending under it, while the trunk, the shoulders and the helmet still hang behind the hips, leaning back.\n"
           "3. The plate follows: the trunk has swung forward over the front boot; the heavy iron helmet and the studded "
           "pauldron come forward and down past the front knee, the rear boot dragging up behind on its toe.\n"
           "4. Brace: he has set himself; both boots flat and wide apart, the knees bent, the back rounded, the helmet low "
           "and level, pointing right, the fists clenched hard beside the thighs. Still and ready.")

WINDUP = ("Figure 1 is image 1 itself, copied unchanged: the same long low lunge with the head down, the same wide stride, "
          "the same proportions. Figures 2, 3 and 4 are the three keys of the wind-up of his ram, the warning before he "
          "charges to the right. He does not move from the spot in any of them. " + SAME + "\n"
          "2. Wind-up one, the stamp: he stamps the near boot down in front, the knee high just before it lands or the boot "
          "just landed flat, and turns the helmet so that its iron wedge and the near horn point straight to the right, "
          "level, along the line he will charge; the near shoulder and its pauldron are turned to lead.\n"
          "3. Wind-up two, the fold: he folds low under the helmet; the trunk drops almost level, the chest down near the "
          "front knee, the helmet thrust forward and low, and the rear boot is pulled back far behind him, the rear leg "
          "almost straight, toe dug in.\n"
          "4. Wind-up three, the taut hold: the lowest, tightest crouch, held dead still like a drawn bow; the helmet level "
          "and aimed right, the back flat, both fists drawn back hard beside the hips with the elbows high behind, the "
          "front knee bent deep, the rear leg loaded. Plainly lower and more coiled than figure 3.")

STRIKE = ("Figure 1 is image 1 itself, copied unchanged: the same long low lunge with the head down, the same wide stride, "
          "the same proportions. Figures 2, 3 and 4 are the three keys of his ram itself, the charge to the right, head "
          "first, at full speed. The helmet leads in all three; he hits with the iron plate of the helmet, never with a "
          "fist. In these three he is as low and as long as in figure 1, at the same scale.\n"
          "2. Strike one, the launch: he bursts off the spot; the rear leg drives out straight behind him with the heel "
          "kicked up high off the ground, the front knee driving up, the trunk level, the helmet thrust out in front, the "
          "fists pumping, one forward and one back.\n"
          "3. Strike two, full stretch: the longest pose; the whole body stretched out level behind the helmet like a "
          "battering ram, the head at the very front, the near arm swept straight back, the stride at its widest with the "
          "front boot reaching far ahead and the rear boot far behind.\n"
          "4. Strike three, the brake: he drops his rear leg and digs in to stop; both boots are thrust out in front of the "
          "hips with the heels dug into the ground line, the knees bent, the hips sitting back and low, while the helmet "
          "and the shoulders still hang forward over the knees from the speed.")

RECOVERY = ("Figure 1 is image 1 itself, copied unchanged: the same long low lunge with the head down, the same wide stride, "
            "the same proportions. Figures 2, 3 and 4 are the three keys of his recovery after the charge, spent and open. "
            + SAME + "\n"
            "2. Recovery one, the skid: his boots are split wide apart, one far in front and one far behind, both flat and "
            "sliding, the knees bent, the trunk thrown upright against the slide, both arms flung out away from the body "
            "for balance, the fists open a little.\n"
            "3. Recovery two, the hang: he has stopped; he stands bent over at the waist, the heavy helmet and both "
            "shoulders hanging down toward the ground, the arms hanging straight down with the fists near the knees, the "
            "knees soft. Winded and unguarded.\n"
            "4. Recovery three, full height: he has straightened up to his full height, the tallest figure on the sheet; "
            "the back straight, the helmet lifted level, the shoulders rolled back, the fists closing again beside the "
            "hips, the boots under him.")

# The recovery's second take: take 1's own text asked "the tallest figure on the sheet; the back straight", and its
# third key, cut, stood 559 px where his walk stands 479 to 487 (keys/index.json at the take): a sixth taller than
# he walks. The card's "regains full height" (ENEMIES-behaviours.md l.211) is read as the height he walks at.
IDLE_HIT_2 = (IDLE_HIT + "\n\n"
              "HIS HEIGHT. Standing and waiting he is as tall as when he walks, and that is clearly TALLER than the low "
              "lunge of figure 1: in figures 2 and 3 the top of his horns stands about a quarter higher above the ground "
              "line than the top of the horns in figure 1. His knees are only a little bent; he does not squat, does not "
              "crouch and does not sit back on his heels. He is still a hunched brute, the back rounded and the helmet "
              "carried low and forward, but he stands on nearly straight legs. Figures 2 and 3 are equally tall. In "
              "figures 4, 5 and 6 the blow bends him but his boots stay planted and his legs do not fold: the top of his "
              "horns never sinks below the height of figure 1's, and in figure 6 it is back at the height of figure 2.")

IDLE_HIT_3 = ("Figure 1 is image 1 itself, copied unchanged: the same long low lunge with the head down, the same wide stride, "
              "the same proportions (he is a little longer than he is tall). Figures 2 and 3 are his two waiting poses, "
              "standing still on the spot; figures 4, 5 and 6 are the three keys of his flinch when he is struck from the "
              "right, on the same spot. " + SAME + "\n\n"
              "HIS HEIGHT. Figure 1 is a low lunge. Standing, he is clearly TALLER than figure 1, exactly as tall as when "
              "he walks: in figures 2, 3 and 6 the top of his horns stands about a quarter higher above the ground line "
              "than the top of the horns in figure 1, and the heads of the five standing figures line up along one nearly "
              "straight horizontal line, well above the head of figure 1. He is a hunched brute, the back rounded and the "
              "heavy iron helmet carried low and forward on a bull neck, but he stands on nearly straight legs with the "
              "boots under his body. He never squats, never crouches, never spreads his boots wide apart, never sits back "
              "on his heels and never kneels.\n"
              "2. Standing: he stands still just as he stands in the middle of a walking step: both iron-shod boots flat "
              "on the ground a short step apart, under his body; both legs nearly straight, the knees only a little bent; "
              "the back rounded, the helmet low and forward, both fists clenched and hanging beside the thighs. Heavy, "
              "waiting.\n"
              "3. Shift: the same stance on the same spot at the same height, but his weight has rolled onto the rear leg, "
              "the near shoulder and its studded pauldron rolled up and forward, the helmet tipped a little to one side, "
              "the fists a little higher. A small shift of a heavy weight, not a step and not a crouch.\n"
              "4. Hit, the dip: the blow lands; the helmet is knocked down and back, the near shoulder driven back, the "
              "chest caved, both boots still where they were, the legs still nearly straight. The top of the horns is "
              "only a little lower than in figure 2.\n"
              "5. Hit, the weight follows: his whole trunk leans back over the rear leg, the front boot's toe lifting off "
              "the ground, both fists thrown forward and up for balance, the helmet's point tipped up toward the right. "
              "Plainly a different outline from figure 4: the trunk leans LEFT and the fists are in front of the chest.\n"
              "6. Hit, the recovery: he rocks forward again, the front boot stamped flat, the helmet swinging back low and "
              "forward, the shoulders bunching, almost the standing pose of figure 2 again, at its height, but the "
              "shoulders still a little twisted.")

RECOVERY_2 = ("Figure 1 is image 1 itself, copied unchanged: the same long low lunge with the head down, the same wide stride, "
            "the same proportions. Figures 2, 3 and 4 are the three keys of his recovery after the charge, spent and open. "
            + SAME + "\n"
            "2. Recovery one, the skid: his boots are split wide apart, one far in front and one far behind, both flat and "
            "sliding, the knees bent, the trunk thrown upright against the slide, both arms flung out away from the body "
            "for balance, the fists open a little.\n"
            "3. Recovery two, the hang: he has stopped; he stands bent over at the waist, the heavy helmet and both "
            "shoulders hanging down toward the ground, the arms hanging straight down with the fists near the knees, the "
            "knees soft. Winded and unguarded.\n"
            "4. Recovery three, back on his feet: he has come up again to the height he WALKS at and no higher. He is a "
            "hunched brute: even at his full height the back stays rounded, the heavy iron helmet stays carried low and "
            "forward on the bull neck, and both knees stay a little bent. He never stands bolt upright, never straightens "
            "his back and never stretches his legs straight. The top of his horns in figure 4 is at the same height as in "
            "figure 2 and only a little above figure 3. The shoulders roll back a little, the fists close again beside the "
            "hips, the boots are under him, a short step apart.")

DEATH = ("Figure 1 is image 1 itself, copied unchanged: the same long low lunge with the head down, the same wide stride, "
         "the same proportions. Figures 2, 3, 4 and 5 are the four keys of his death, falling where he stands. No wound, "
         "no blood and no weapon is shown in any of them; the helmet stays on his head in all of them. " + SAME + "\n"
         "2. The lock: struck dead on his feet; he stands rigid and upright, the back arched, the helmet thrown back so "
         "that its point tips up, both arms stiff and a little out from the sides, the fists clenched, the knees locked.\n"
         "3. The weight falls to one side: he topples sideways toward the viewer; the near knee has buckled, the trunk "
         "tilts hard over it, the heavy helmet dragging the head and the near shoulder down, the far boot leaving the "
         "ground.\n"
         "4. The limb follows: he is down on his near side on the ground line, the hip and the shoulder on the ground, the "
         "helmet's point striking the ground, the far arm still flung up loose above the body and the far leg still in the "
         "air, falling after him.\n"
         "5. The rest: he lies still on his side along the ground line, flat and low, the helmet resting on the ground, "
         "both arms slack on the ground, the legs together and limp. Much lower and longer than any standing figure.")

# What a later take of a sheet asks more: the last paragraph says what the take before got wrong.
DEATH_AGAIN = ("What the drawing before this one got wrong, to be put right here: in figures 4 and 5 he had turned round and "
               "lay with his head at the LEFT. He never turns round. In every figure his head and the helmet's point are on "
               "the RIGHT side of his body and his boots on the LEFT, as in figure 1. He falls forward and to the right, onto "
               "his chest and his near shoulder: in figure 4 the helmet's point strikes the ground to the RIGHT of his "
               "knees, his boots still behind him on the LEFT; in figure 5 he lies face down along the ground line with the "
               "helmet at the far RIGHT end and the boots at the far LEFT end. And in figure 2 the helmet is tipped back only "
               "a little: its iron wedge still hangs in front of his face with its point lifted to the height of his chest; "
               "it never lies flat on top of the head like a cap.")

PROMPTS = {
    't1_move.png': '\n\n'.join([WHO, sheet(7), MOVE, ALWAYS]),
    't1_idlehit.png': '\n\n'.join([WHO, sheet(6), IDLE_HIT, ALWAYS]),
    't1_arrival.png': '\n\n'.join([WHO, sheet(4), ARRIVAL, ALWAYS]),
    't1_windup.png': '\n\n'.join([WHO, sheet(4), WINDUP, ALWAYS]),
    't1_strike.png': '\n\n'.join([WHO, sheet(4), STRIKE, ALWAYS]),
    't1_recovery.png': '\n\n'.join([WHO, sheet(4), RECOVERY, ALWAYS]),
    't1_death.png': '\n\n'.join([WHO, sheet(5), DEATH, ALWAYS]),
    't2_move.png': '\n\n'.join([WHO, sheet(7), MOVE_2, ALWAYS]),
    't2_recovery.png': '\n\n'.join([WHO, sheet(4), RECOVERY_2, ALWAYS]),
    't2_idlehit.png': '\n\n'.join([WHO, sheet(6), IDLE_HIT_2, ALWAYS]),
    't3_idlehit.png': '\n\n'.join([WHO, sheet(6), IDLE_HIT_3, ALWAYS]),
    't2_death.png': '\n\n'.join([WHO, sheet(5), DEATH, ALWAYS, DEATH_AGAIN]),
}

if __name__ == '__main__':
    os.makedirs(os.path.join(HERE, 'original'), exist_ok=True)
    with open(os.path.join(HERE, 'original', 'prompts.json'), 'w', encoding='utf8') as f:
        json.dump(PROMPTS, f, indent=1, ensure_ascii=False)
        f.write('\n')
    print(f'{len(PROMPTS)} prompts written')
