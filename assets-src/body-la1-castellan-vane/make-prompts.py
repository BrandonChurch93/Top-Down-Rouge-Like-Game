#!/usr/bin/env python3
"""Writes the prompts of Castellan Vane's sheets into original/prompts.json, each under the file its take is asked
as, BEFORE the take is made.

  python3 assets-src/body-la1-castellan-vane/make-prompts.py

Each take is an edit of ONE passed-in row (rows.py: one figure of the approved picture several times in a row),
passed in ALONE; figure 1 stays as it is (the yardstick, no key) and the others are new poses at its scale. The poses
are the card's words (game-plan/ENEMIES-lords.md l.48 to l.125). The way is the Fox Plunder-Rider's baked sheets'.
A prompt already in prompts.json is NOT written again: a made take keeps the words that made it.
TAKES names for each file the row passed in and the model named in the call.
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
MODEL = 'gpt_image_2_6_flare'

LOOK = {
    'p1': ("a tall knight in battered blue-grey steel plate armour trimmed with brass: a full closed helmet with a slit visor and a tall dark-blue feather plume, brass-edged "
           "shoulder plates, a long dark-blue cloak with a pale gold border that hangs from his shoulders to his ankles, a blue tabard with a ragged pale hem down his front, "
           "steel gauntlets, leg plates and boots. He carries a tall HALBERD: one straight brown wooden shaft with brass bands and a brass butt cap, a brass spike at its top, "
           "one big curved crescent steel blade below the spike, and a small ragged blue pennon with a white castle tower hanging from the shaft under the blade"),
    'p2': ("a grizzled knight in battered blue-grey steel plate armour trimmed with brass over chain mail: an open-faced half helmet with a short dark crest, his grey-bearded "
           "face bare, brass-edged shoulder plates, mail sleeves, a short tattered dark-blue cloak torn off at his hips, a blue tabard with a ragged pale hem down his front, "
           "steel gauntlets, leg plates and boots. Slung across his back is a short pole with a ragged blue BANNER bearing a white castle tower, which sticks up behind his "
           "rear shoulder. He carries a tall HALBERD in both hands: one straight brown wooden shaft with brass bands, a spike and one big curved crescent steel blade at its "
           "head; this halberd carries no pennon. In image 1 he is crouched in a low guard with the halberd level, its blade behind him to the left"),
    'p3': ("a grizzled old knight, bare-headed, with cropped grey hair and a grey beard, in a battered blue-grey steel breastplate trimmed with brass over a long chain-mail "
           "shirt with mail sleeves, mail leggings, steel knee plates and boots, a short torn dark-blue cloth at his hips, and a torn blue cloth with a white castle tower "
           "wrapped round his forward upper arm. He wears no helmet and no cloak. In both hands he holds a SHORT BROKEN HALBERD like a short spear: a brown wooden shaft "
           "broken off short, about as long as his two arms spread, with one hooked curved steel blade at its tip. In image 1 he is crouched low in a two-handed thrust to "
           "the right"),
}

SAME = {
    'p1': "the helmet, the breastplate and shoulder plates, the gauntlets, the leg plates and boots, the cloak's cloth and border, the tabard",
    'p2': "the half helmet and his bearded face, the breastplate and shoulder plates, the mail sleeves, the gauntlets, the leg plates and boots, the tabard, the banner on his back",
    'p3': "his bare grey head and beard, the breastplate, the mail sleeves and leggings, the knee plates and boots, the blue tower cloth on his arm",
}
WHO = {'p1': 'knight', 'p2': 'knight', 'p3': 'old knight'}

HALBERD = {
    'p1': ("THE HALBERD is one rigid straight pole and never bends; in every figure it is exactly as long as in figure 1 (from its butt to its spike a little longer than the "
           "knight is tall from his boots to the top of his helmet), with the same crescent blade, the same spike and the same small blue tower pennon under the blade; the "
           "pennon hangs or trails as the pose says. He never lets go of it: at least one gauntlet is always on the shaft."),
    'p2': ("THE HALBERD is one rigid straight pole and never bends; in every figure it is exactly as long as in figure 1 (from its butt to its spike a little longer than the "
           "knight would be tall standing upright), with the same one crescent blade and spike and NO pennon. He never lets go of it: at least one gauntlet is always on the "
           "shaft. Each figure shows exactly one halberd. THE BANNER stays slung on his back on its short pole in every figure, the white tower on blue plainly seen, unless a "
           "pose says he takes it in his hand. Standing upright he is about one and a half times as tall as figure 1 is in its crouch: the size of his head, armour and limbs "
           "never changes."),
    'p3': ("THE BROKEN HALBERD is one rigid straight short pole and never bends; in every figure it is exactly as long as in figure 1, with the same one hooked blade at its tip "
           "and a splintered broken end at its butt. He never lets go of it: at least one hand is always on the shaft. Each figure shows exactly one weapon. Standing upright he "
           "is about one and a half times as tall as figure 1 is in its crouch: the size of his head, armour and limbs never changes."),
}


def sheet(phase, count, act, poses, more='', halberd=None):
    n = {4: 'four', 5: 'five'}[count]
    last = {4: 'FIGURES 2, 3 AND 4', 5: 'FIGURES 2, 3, 4 AND 5'}[count]
    new = {4: 'three', 5: 'four'}[count]
    return (f"Image 1 is a sprite sheet on a transparent background that shows the same figure {n} times in one row: {LOOK[phase]}.\n\n"
            f"Redraw this sheet with exactly {n} figures in one row, with clear empty space between them. FIGURE 1, the leftmost, STAYS EXACTLY AS IT IS IN IMAGE 1: the same "
            "place, the same size, the same pose, nothing changed.\n\n"
            f"{last} are the same {WHO[phase]}, DRAWN AT EXACTLY THE SCALE OF FIGURE 1, in {new} new poses, each in the middle of the place where a figure of image 1 stands. In each of "
            f"them these are exactly as large and painted exactly as in figure 1: {SAME[phase]}. Do not draw a figure smaller to make room: every pose fits in its place, and a pose that reaches wide uses the empty space "
            "beside it. The knight faces right, in the same three-quarter side view as figure 1, in every figure.\n\n"
            f"{halberd or HALBERD[phase]}\n\n"
            "THE GROUND: there is no ground drawn. Every boot that a pose calls planted stands on one same invisible horizontal line, the line the boots of figure 1 stand on.\n\n"
            f"THE ACT, left to right in the new figures: {act}\n\n{poses}\n\n{more}"
            "Keep the hand-painted medieval fantasy game-sprite style of image 1 exactly: the same dark outline, the same chunky painterly brush texture, the same battered "
            "blue steel and brass, the same colours, the same soft top-left light. Nothing is cut off by the picture's edge, and no figure touches another.\n\n"
            "Fully transparent background. No ground, no floor, no cast shadow, no dust, no sparks, no motion lines, no speed streaks, no swing trail, no glow, no sparkle stars, "
            "no breath cloud, no blood, no text, no letters, no numbers, no labels, no frames, no borders.\n\n"
            "COLOUR RULE: no magenta, pink, rose or crimson anywhere; warm glints are amber, orange or gold.")


WHOLE, TAKES = {}, {}

TAKES['t1_p1march.png'] = 'passed-in/p1-five.png'
WHOLE['t1_p1march.png'] = sheet('p1', 5,
    "the knight marches to the right with a slow heavy tread, halts, and comes on guard.",
    "2. Marching, first step: his forward leg (the one nearer the right edge) is straight and its heel has just come down and takes his weight; his rear leg is bent, its heel "
    "lifted, only the toe on the line. He carries the halberd upright in both hands in front of him, tilted a little forward, its butt lifted clear of the ground, the blade "
    "riding high above his helmet. The plume trails back to the left; the cloak hangs behind him and swings a little.\n"
    "3. Marching, second step: the legs have changed places. The other leg is now forward and takes his weight; the leg that was forward is behind, its boot lifted clear of "
    "the ground, the knee bent. The cloak swings back to the left and shows both legs to the knee. The halberd is still upright in both hands, its butt clear of the ground; "
    "the plume trails back.\n"
    "4. The halt, a held pose: his rear boot has closed up to a wide planted stance, both boots flat on the line, the knees straight. He plants the butt of the halberd on "
    "the line beside his forward boot, both gauntlets HIGH on the shaft at chest and shoulder height, the shaft straight up and the blade upright above his helmet. The cloak "
    "and the plume have settled and hang still.\n"
    "5. On guard, a held pose: his feet are apart, the forward knee bent, his weight low. He holds the halberd in both hands slanted across his body, the butt low behind his "
    "rear hip to the left, the spike and the crescent blade forward and up to the right at the height of his helmet, the blade's edge turned to the right. The pennon hangs. "
    "The cloak hangs behind him.")

TAKES['t1_p1sweeptell.png'] = 'passed-in/p1-four.png'
WHOLE['t1_p1sweeptell.png'] = sheet('p1', 4,
    "the knight winds up a heavy low sweep of the halberd: he draws the blade back behind him to the left, ready to swing it forward to the right. He does not swing yet.",
    "2. The heel plants: he has stepped his forward boot down flat on the line and bent that knee; his rear elbow pulls back. The halberd, in both hands, has tipped from "
    "upright to a slant: the butt forward and low to the right at knee height, the blade back over his rear shoulder to the upper left. The cloak swings.\n"
    "3. The blade drops: the halberd now lies low and nearly level behind him, both hands on the shaft at his rear hip, the blade and spike pointing back to the LEFT at the "
    "height of his knee, well clear behind the cloak; the butt points forward to the right past his forward hip. His chest turns away from the right, toward the viewer; his "
    "helmet still looks to the right.\n"
    "4. Coiled, a held pose: he is wound up as far as he can turn. Both knees are bent, the forward boot planted, his chest twisted round to the left, his forward shoulder "
    "dropped and leading to the right; the halberd is held level at hip height far behind him, its blade the farthest thing to the LEFT, edge turned toward the right, ready "
    "to be swung. His helmet looks to the right over the forward shoulder. The plume and the cloak are thrown a little to the right by the twist.")

TAKES['t1_p1sweep.png'] = 'passed-in/p1-four.png'
WHOLE['t1_p1sweep.png'] = sheet('p1', 4,
    "the heavy low sweep itself: the halberd's blade swings round low from behind him on the left, across his front, to the right, and stops; then he gathers himself.",
    "2. The blade enters low: his rear heel twists and his hips drive round. The halberd is in mid swing, level and LOW at the height of his shin, pointing down and toward "
    "the viewer and a little to the right, the blade leading, both arms reaching down, his chest turned to the viewer. The cloak flies out to the left behind the turn.\n"
    "3. The blade crosses the front, the farthest reach: he is in a deep wide lunge to the right, the forward knee bent low, the rear leg stretched straight back. Both arms "
    "are stretched out to the RIGHT and the halberd lies level and low at knee height pointing straight to the RIGHT at its full length, the crescent blade and the spike "
    "the farthest thing to the right, the blade's edge down. The cloak and the plume stream back to the left.\n"
    "4. The catch: the swing has stopped past his forward hip. He stands half risen, feet wide, elbows bent, and has caught the shaft against his body: the halberd slants "
    "with its blade low to the right near the ground line and its butt up behind his rear shoulder. His helmet is bowed a little. The cloak settles back around his legs.")

TAKES['t1_p1thrusttell.png'] = 'passed-in/p1-four.png'
WHOLE['t1_p1thrusttell.png'] = sheet('p1', 4,
    "the knight winds up a straight spear thrust to the right with the halberd's top spike. He does not thrust yet.",
    "2. The pole comes across the chest: he has lifted the halberd off the ground and holds it in both hands slanted across his breastplate, the butt down to the left by his "
    "rear hip, the spike and blade up to the right above his forward shoulder. His feet are together, upright.\n"
    "3. The step back: his rear boot has stepped back to the left and takes his weight on its heel, the rear knee bent; the forward leg is straight, its boot flat. The "
    "halberd comes down toward level: both hands at his rear hip, the spike and blade pointing to the right and a little up, at the height of his chest.\n"
    "4. Levelled, a held pose: he sits back on his bent rear leg, perfectly still, both gauntlets tight on the shaft at his rear hip, the rear elbow drawn far back. The "
    "halberd is exactly LEVEL at the height of his waist, pointing straight to the RIGHT like a spear, the spike its foremost point, the crescent blade just behind the "
    "spike with its edge down; the butt sticks out behind him to the left. His helmet is lowered behind the shaft, looking along it. The cloak hangs.")

TAKES['t1_p1thrust.png'] = 'passed-in/p1-four.png'
WHOLE['t1_p1thrust.png'] = sheet('p1', 4,
    "the straight spear thrust itself to the right with the halberd's top spike, and how he gathers the halberd back.",
    "2. The push: his rear heel drives off the line and his weight goes forward onto the bending forward knee. The halberd is level at waist height pointing straight to "
    "the right; his rear hand shoves the shaft forward, his forward hand lets it slide, so that half of the shaft is already out in front of his forward hand.\n"
    "3. The full thrust, the farthest reach: a deep long lunge to the right, the forward knee bent low over its boot, the rear leg stretched straight back, his body leaning "
    "forward over the forward knee. Both arms are thrust out straight to the RIGHT; the halberd lies exactly level at waist height at its full length in front of him, the "
    "spike and the blade the farthest thing to the right, far beyond his forward boot; only the last short piece of the shaft is still behind his hands. The cloak and the "
    "plume stream straight back to the left.\n"
    "4. Drawing in: he has pulled his forward boot half back and stands with bent knees; both elbows are folded close to his sides and the halberd is drawn in tight against "
    "his body, slanted, the blade up to the right at the height of his helmet, the butt down to the left behind his rear heel, which is lifted. The cloak swings forward.")

# Takes 4 and 5 (t1_p1sweep, t1_p1thrust) kept the passed-in figure's upright halberd head and pennon behind the helmet
# beside the halberd the pose asked: two halberds in one figure. Asked again with this said outright.
ONE = ("ONLY ONE HALBERD IN EACH FIGURE. The upright halberd that every figure of image 1 holds is NOT kept where it stood in figures 2, 3 and 4: it is that same one halberd, moved "
       "to where the pose says. Each figure shows exactly one shaft, one spike, one crescent blade and one tower pennon, and they are where the pose puts them; nothing stands "
       "up behind the helmet or the shoulder, and no second blade, second spike or second pennon is anywhere. The crescent blade is always plainly seen, broad, beside the "
       "spike.\n\n")

TAKES['t2_p1sweep.png'] = 'passed-in/p1-four.png'
WHOLE['t2_p1sweep.png'] = sheet('p1', 4,
    "the heavy low sweep itself: the halberd's blade swings round low from behind him on the left, across his front, to the right, and stops; then he gathers himself.",
    "2. The blade enters low: his rear heel twists and his hips drive round. Both arms reach down and the halberd is in mid swing, slanting DOWN from his hands at his hip "
    "to its blade, which is low in front of his shins, toward the viewer and a little to the right, almost on the ground line; the butt points up and back to the left behind "
    "his rear elbow. His chest is turned to the viewer. The cloak flies out to the left behind the turn.\n"
    "3. The blade crosses the front, the farthest reach: he is in a deep wide lunge to the right, the forward knee bent low, the rear leg stretched straight back. Both arms "
    "are stretched out to the RIGHT and the halberd lies level and low at knee height pointing straight to the RIGHT at its full length, the crescent blade and the spike "
    "the farthest thing to the right, the blade's edge down, the pennon trailing under the shaft. The cloak and the plume stream back to the left.\n"
    "4. The catch: the swing has stopped past his forward hip. He stands half risen, feet wide, elbows bent, and has caught the shaft against his body: the halberd slants "
    "with its blade low to the right near the ground line and its butt up behind his rear shoulder. His helmet is bowed a little. The cloak settles back around his legs.",
    more=ONE)

TAKES['t2_p1thrust.png'] = 'passed-in/p1-four.png'
WHOLE['t2_p1thrust.png'] = sheet('p1', 4,
    "a straight spear thrust to the right with the halberd's top spike: levelled and held, then the push, and afterwards how he stands spent.",
    "2. Levelled, a held pose: he sits back on his bent rear leg, perfectly still, both gauntlets tight on the shaft at his rear hip, the rear elbow drawn far back. The "
    "halberd is exactly LEVEL at the height of his waist, pointing straight to the RIGHT like a spear: the spike is its foremost point and the broad crescent blade sits "
    "just behind the spike with its edge turned down, the pennon hanging under it; the butt sticks out behind him to the left. His helmet is lowered, looking along the "
    "shaft. The cloak hangs.\n"
    "3. The push: his rear heel drives off the line and his weight goes forward onto the bending forward knee. The halberd is level at waist height pointing straight to "
    "the right; his rear hand shoves the shaft forward and his forward hand lets it slide, so that half of the shaft is already out in front of his forward hand, the spike "
    "and the crescent blade well ahead of his forward knee.\n"
    "4. Spent, a held pose: he stands upright and open, feet apart, his chest and breastplate turned square toward the viewer and lifted as he breathes in, his shoulders "
    "dropped. He holds the halberd loosely in one gauntlet at his side; its shaft slants down to the right and the spike and the crescent blade rest LOW on the ground line "
    "to the right of his forward boot, the butt up beside his shoulder. His helmet is bowed. The cloak hangs.",
    more=ONE)

# PHASE II: every sheet a row of four (the yardstick is the approved Phase II figure in its crouch).
def p2(name, act, poses):
    TAKES[name] = 'passed-in/p2-four.png'
    WHOLE[name] = sheet('p2', 4, act, poses)


p2('t1_p2march.png',
   "the knight stalks to the right with the halberd carried low, and comes on guard.",
   "2. Stalking, first step: he walks upright but hunched a little forward. His forward leg (the one nearer the right edge) is straight and its heel has just come down "
   "and takes his weight; his rear leg is bent, its heel lifted, only the toe on the line. He carries the halberd LOW in both hands across his hips, slanting down to the "
   "right, the blade and spike low in front of his forward shin, the butt up behind his rear hip. The torn cloak swings a little.\n"
   "3. Stalking, second step: the legs have changed places. The other leg is now forward and takes his weight; the leg that was forward is behind, its boot lifted clear "
   "of the ground, the knee bent. The halberd is still carried low across his hips, blade low to the right; the torn cloak swings back to the left.\n"
   "4. On guard, a held pose: feet wide apart and flat on the line, both knees bent, his weight low and even. He holds the halberd in both hands level at his hip, pointing "
   "to the right, the spike and the crescent blade forward of his forward knee with the blade's edge down, the butt behind him. His bearded face looks to the right.")

p2('t1_p2piketell.png',
   "the knight calls a row of iron pikes up out of the paving: he lifts the halberd, plants its butt and spreads his free hand over the ground. Nothing comes out of the "
   "ground in this sheet; no pike is drawn.",
   "2. The pole across his crest: he stands upright, feet apart, and has raised the halberd in both hands LEVEL above his head, across the crest of his helmet, the blade "
   "to the right, the butt to the left, both arms up.\n"
   "3. The butt planted: he has brought the halberd down upright in front of him and planted its butt on the line beside his forward boot; his rear hand grips the shaft "
   "at the height of his chest, the blade upright above his head. His other arm, the free one, reaches forward and down to the right, the gauntlet open with its fingers "
   "spread toward the ground.\n"
   "4. The palm flat, a held pose: he has sunk into bent knees, the halberd still upright with its butt planted and one gauntlet on the shaft. His free arm is stretched "
   "out to the right at the height of his hip, the gauntlet held perfectly FLAT, palm down, fingers together, as if pressing something down. His face looks down along "
   "the arm.")

p2('t1_p2pike.png',
   "the knight has called the pikes up and now lets them go: he turns his palm up, then lowers the halberd and lifts it away. No pike is drawn in this sheet.",
   "2. The palm turns up, sharp: knees bent, the halberd upright with its butt planted and one gauntlet on the shaft. His free arm is flung UP to the right to the height "
   "of his shoulder, the gauntlet open with the palm turned UP and the fingers spread, as if lifting something out of the ground. His head is thrown back a little, his "
   "mouth open in a shout.\n"
   "3. The pole tip dropped: he stands half upright, feet apart. He holds the halberd in both hands slanted down to the right, its blade and spike resting low on the "
   "ground line in front of him, the butt up by his rear shoulder. His head is turned away from the right and looks out toward the viewer, watching.\n"
   "4. Lifting the butt: he stands upright, feet together, and has lifted the halberd clear of the ground, upright in front of his chest in both hands, the blade above "
   "his head, the butt at the height of his knee. His face looks to the right again.")

p2('t1_p2banner.png',
   "the knight calls his men to the gate with the banner from his back: he reaches for it, lifts the tower high, and puts it back. In this sheet the banner leaves his "
   "back and is held in his free hand; the halberd stays in his other hand.",
   "2. Reaching back: he stands upright and square, feet apart, his shoulders squared. The halberd stands upright beside him, its butt on the line, held in his forward "
   "gauntlet. His other arm reaches up and back over his rear shoulder and grips the short pole of the banner on his back.\n"
   "3. The tower raised, a held pose: he stands at his full height and thrusts the banner straight up above his head in his raised fist, the arm straight, the ragged blue "
   "cloth with the white castle tower spread open to the viewer and plainly seen, the highest thing in the figure. Nothing is on his back now. The halberd still stands "
   "upright in his other gauntlet, its butt on the line. His head is thrown back, his mouth open in a shout.\n"
   "4. Back on guard: the banner is slung on his back again as in figure 1. His free hand has dropped to the shaft; he leans forward with bent knees and brings the "
   "halberd down in both hands, slanted, the blade forward and low to the right at knee height, the butt up behind his rear shoulder.")

p2('t1_p2thrusttell.png',
   "the knight winds up a straight spear thrust to the right with the halberd's top spike, and begins it.",
   "2. The pole comes across the chest: he stands upright, feet together, and holds the halberd in both hands slanted across his breastplate, the butt down to the left by "
   "his rear hip, the spike and blade up to the right above his forward shoulder.\n"
   "3. Levelled, a held pose: he sits back on his bent rear leg, perfectly still, both gauntlets tight on the shaft at his rear hip, the rear elbow drawn far back. The "
   "halberd is exactly LEVEL at the height of his waist, pointing straight to the RIGHT like a spear: the spike is its foremost point and the broad crescent blade sits "
   "just behind the spike with its edge turned down; the butt sticks out behind him to the left. His bearded face is lowered, looking along the shaft.\n"
   "4. The push: his rear heel drives off the line and his weight goes forward onto the bending forward knee. The halberd is level at waist height pointing straight to "
   "the right; his rear hand shoves the shaft forward and his forward hand lets it slide, so that half of the shaft is already out in front of his forward hand, the spike "
   "and the crescent blade well ahead of his forward knee.")

p2('t1_p2thrust.png',
   "the straight spear thrust itself to the right with the halberd's top spike, and how he stands after it.",
   "2. The full thrust, the farthest reach: a deep long lunge to the right, the forward knee bent low over its boot, the rear leg stretched straight back, his body leaning "
   "forward over the forward knee. Both arms are thrust out straight to the RIGHT; the halberd lies exactly level at waist height at its full length in front of him, the "
   "spike and the crescent blade the farthest thing to the right, far beyond his forward boot; only the last short piece of the shaft is still behind his hands. The torn "
   "cloak streams straight back to the left.\n"
   "3. Drawing in: he has pulled his forward boot half back and stands with bent knees; both elbows are folded close to his sides and the halberd is drawn in tight against "
   "his body, slanted, the blade up to the right at the height of his head, the butt down to the left behind his rear heel, which is lifted.\n"
   "4. Spent, a held pose: he stands upright and open, feet apart, his chest and breastplate turned square toward the viewer and lifted as he breathes in, his shoulders "
   "dropped, his mouth open. He holds the halberd loosely in one gauntlet at his side; its shaft slants down to the right and the spike and the crescent blade rest LOW on "
   "the ground line to the right of his forward boot, the butt up beside his shoulder.")

p2('t1_p2flinch.png',
   "the knight is struck and recoils, then stands at ease.",
   "2. Struck: a blow from the right has hit him. His head and his forward shoulder are thrown back to the left, his back arched, his forward boot lifted off the line as "
   "he rocks onto his rear heel; his forward arm is flung up and open, and he holds the halberd in his rear gauntlet alone, upright but tilted back to the left. His eyes "
   "are shut tight and his teeth bared.\n"
   "3. Catching himself: he is bent forward at the waist, both boots back on the line and wide apart, both gauntlets on the shaft again; the halberd stands slanted in "
   "front of him with its butt on the line and he leans his weight on it. His head hangs, looking at the ground.\n"
   "4. Standing, a held pose: he stands at his full height, upright and still, feet a little apart, facing right. The halberd stands upright beside his forward boot, its "
   "butt on the line, held in his forward gauntlet at the height of his chest, the blade above his head; his other arm hangs at his side. His bearded face looks to the "
   "right. The torn cloak hangs.")

# PHASE III: every sheet a row of four (the yardstick is the approved Phase III figure in its low thrust).
def p3(name, act, poses):
    TAKES[name] = 'passed-in/p3-four.png'
    WHOLE[name] = sheet('p3', 4, act, poses)


p3('t1_p3march.png',
   "the old knight comes on to the right, tired and dogged, the broken halberd held like a short spear, and comes on guard.",
   "2. Trudging, first step: he walks upright but stooped. His forward leg (the one nearer the right edge) is straight and its heel has just come down and takes his "
   "weight; his rear leg is bent, its heel lifted, only the toe on the line. He carries the broken halberd in both hands at his hip, slanting down to the right, the hooked "
   "blade low in front of his forward knee.\n"
   "3. Trudging, second step: the legs have changed places. The other leg is now forward and takes his weight; the leg that was forward is behind, its boot lifted clear "
   "of the ground, the knee bent. The broken halberd is still at his hip in both hands, the hooked blade low to the right; the torn cloth at his hips swings back.\n"
   "4. On guard, a held pose: feet wide apart and flat on the line, both knees bent, his weight low. He holds the broken halberd in both hands level at his waist, pointing "
   "to the right, the hooked blade forward of his forward knee. His bearded face glares to the right.")

p3('t1_p3hooktell.png',
   "the old knight winds up a backhanded sweep of the hook: he loads the blade beside his forward hip and looks away over his other shoulder. He does not swing yet.",
   "2. The shaft across his knees: he stands with bent knees, feet apart, and holds the broken halberd in both hands flat and LEVEL across the front of his knees, the "
   "hooked blade to the right, the broken butt to the left.\n"
   "3. The hand slides back: his forward hand has slid back along the shaft to meet his rear hand, both hands now close together near the broken butt; the hooked blade "
   "has swung forward and down to the right, beside and just ahead of his forward hip, low. His shoulders begin to turn to the left.\n"
   "4. Loaded, a held pose: he is wound up, knees bent, his weight on his forward leg. The hooked blade is held low beside his forward hip on the right, its hook turned "
   "back toward the left; both arms are drawn across his body. His chest is turned toward the viewer and his HEAD IS TURNED AWAY from the right: he looks back over his "
   "other shoulder to the LEFT.")

p3('t1_p3hook.png',
   "the backhanded sweep itself: the hook swings round low from his right, back across his front, to the left behind him; then he stumbles and catches himself.",
   "2. The hook enters low: his rear heel pulls back and his hips begin to reverse. Both arms reach down to the right and the broken halberd slants down from his hands to "
   "its hooked blade, which is low on the right near the ground line, the hook leading back toward the left. His head still looks to the left.\n"
   "3. The sweep's end, the farthest reach: his hips have turned right round to the LEFT. He stands in a wide stance with both arms swung across to the left; the broken "
   "halberd is level at the height of his chest and points to the LEFT behind him, the hooked blade the farthest thing to the left, the broken butt by his upper arm on the "
   "right. His chest is turned to the left and his head looks to the left along the blade. The torn cloth flies out to the right.\n"
   "4. The stumble: he has stumbled one step, off balance, facing right again: one boot is lifted and crossing in front of the other, his body tipped forward, and one hand "
   "has caught the shaft at its middle while the other arm is flung out for balance; the broken halberd hangs slanted, the hooked blade down by his knee.")

p3('t1_p3lasttell.png',
   "the old knight gathers himself for a last headlong charge to the right, the broken halberd levelled like a spear. His feet do not move yet.",
   "2. The halberd goes low: he bends forward, his forward shoulder dropped, and lowers the broken halberd in both hands until the hooked blade is at the height of his "
   "shin, pointing to the right and down.\n"
   "3. The rear knee folds: he has sunk deep, the rear knee bent almost to the line and the rear heel lifted like a sprinter's, the forward boot flat. The torn cloth at "
   "his hips hangs straight down. The broken halberd is level at the height of his hip, the hook turned so that its curve shows in profile, pointing to the right.\n"
   "4. Set, a held pose: coiled like a spring in the same deep crouch, his body leaning far forward over the forward knee, his head low and his bearded face glaring to the "
   "right. Both hands drive the broken halberd forward at arm's length, level, the hooked blade well ahead of his forward boot. Both boots still hold their place on the "
   "line.")

p3('t1_p3last.png',
   "the last headlong charge itself to the right, the broken halberd driven ahead of him like a spear, and the skidding stop.",
   "2. The push off: his rear leg has driven straight and its boot leaves the line; the forward knee lifts. His body leans far forward to the right, almost falling into the "
   "run; both hands hold the broken halberd level at his hip, the hooked blade ahead of him.\n"
   "3. Full forward lean, travelling: he runs flat out to the right in the longest stride, his body leaning forward at a steep slant, the forward leg reaching far ahead "
   "with its heel about to land, the rear leg stretched far back off the line. Both arms are thrust out ahead and the broken halberd is level at the height of his chest, "
   "the hooked blade the farthest thing to the right. His mouth is open in a roar. The torn cloth and the blue tower cloth on his arm stream straight back to the left.\n"
   "4. The skid: both boots are planted far apart and flat, the forward leg straight and braced out ahead of him to the right, the rear knee bent, his body thrown BACK "
   "against the stop, leaning to the left. The broken halberd is still level in both hands, pointing to the right. The torn cloth swings forward to the right.")

p3('t1_p3lastrec.png',
   "after the charge: the old knight gathers himself, or he goes down on a knee spent and hauls himself up by the haft.",
   "2. The shaft before the chest: his rear knee has dipped low without touching the line, and he swings the broken halberd UPRIGHT in front of his chest in both hands, "
   "the hooked blade above his head, the broken butt at his belt. His head is up, looking to the right.\n"
   "3. The knee lands, a held pose: he is down on his rear knee, which rests on the line, the forward boot flat with its knee up. The broken halberd is out to the SIDE, "
   "toward the viewer and to the right, its hooked blade resting low on the line and pointing away from him, held loosely in one hand. His other hand is on his raised "
   "knee. His chest is turned to the viewer and heaves; his head hangs and his mouth is open.\n"
   "4. Pulling himself up: the broken halberd stands upright with its broken butt planted on the line in front of him, the hooked blade up; both hands grip the shaft high "
   "and he hauls himself up by it, the rear knee just leaving the line, his back bent, his head between his arms.")

p3('t1_p3thrusttell.png',
   "the old knight winds up a short straight thrust to the right with the broken halberd, and begins it.",
   "2. The pole comes across the chest: he stands upright, feet together, and holds the broken halberd in both hands slanted across his breastplate, the broken butt down "
   "to the left by his rear hip, the hooked blade up to the right above his forward shoulder.\n"
   "3. Levelled, a held pose: he sits back on his bent rear leg, perfectly still, both hands tight on the shaft at his rear hip, the rear elbow drawn far back. The broken "
   "halberd is exactly LEVEL at the height of his waist, pointing straight to the RIGHT, the hooked blade its foremost point, just ahead of his forward hand. His "
   "bearded face is lowered, looking along the shaft.\n"
   "4. The push: his rear heel drives off the line and his weight goes forward onto the bending forward knee; both arms begin to straighten and the broken halberd, level "
   "at waist height, is pushed out to the right, the hooked blade ahead of his forward knee.")

p3('t1_p3thrust.png',
   "the short straight thrust itself to the right with the broken halberd, and how he stands after it.",
   "2. The full thrust, the farthest reach: a deep long lunge to the right, the forward knee bent low over its boot, the rear leg stretched straight back, his body leaning "
   "forward over the forward knee. Both arms are thrust out straight to the RIGHT; the broken halberd lies exactly level at waist height in front of him, the hooked blade "
   "the farthest thing to the right, beyond his forward boot. The torn cloth streams back to the left.\n"
   "3. Drawing in: he has pulled his forward boot half back and stands with bent knees; both elbows are folded close to his sides and the broken halberd is drawn in tight "
   "against his body, slanted, the hooked blade up to the right at the height of his head, the broken butt down by his rear hip. His rear heel is lifted.\n"
   "4. Spent, a held pose: he stands upright and open, feet apart, his chest and breastplate turned square toward the viewer and lifted as he breathes in, his shoulders "
   "dropped, his mouth open. He holds the broken halberd loosely in one hand at his side, slanting down to the right, its hooked blade resting LOW near the ground line to "
   "the right of his forward boot.")

p3('t1_p3flinch.png',
   "the old knight is struck and recoils, then stands.",
   "2. Struck: a blow from the right has hit him. His head and his forward shoulder are thrown back to the left, his back arched, his forward boot lifted off the line as "
   "he rocks onto his rear heel; his forward arm is flung up and open, and he holds the broken halberd in his rear hand alone, its blade tipped up and back. His eyes are "
   "shut tight and his teeth bared.\n"
   "3. Catching himself: he is bent forward at the waist, both boots back on the line and wide apart, both hands on the shaft again; the broken halberd stands in front of "
   "him with its broken butt on the line and he leans his weight on it. His head hangs, looking at the ground.\n"
   "4. Standing, a held pose: he stands at his full height, upright and still, feet a little apart, facing right, his chest rising with a breath. He holds the broken "
   "halberd in his forward hand, upright beside him, the hooked blade at the height of his head, the broken butt at his knee; his other arm hangs at his side. His bearded "
   "face looks to the right.")

# PHASE I again: the flinch and the challenge; the first gate (the card: `unhooks the mantle and lifts the face guard`).
TAKES['t1_p1flinch.png'] = 'passed-in/p1-four.png'
WHOLE['t1_p1flinch.png'] = sheet('p1', 4,
    "the knight is struck and recoils; and, apart from that, his challenge as he enters.",
    "2. Struck: a blow from the right has hit him. His helmet and his forward shoulder are thrown back to the left, his back arched, his forward boot lifted off the line as "
    "he rocks onto his rear heel; his forward arm is flung up and open, and he holds the halberd in his rear gauntlet alone, upright but tilted back to the left, its butt "
    "off the ground. The plume whips forward to the right; the cloak swings forward round his legs.\n"
    "3. Catching himself: he is bent forward at the waist, both boots back on the line and wide apart, both gauntlets on the shaft again; the halberd stands slanted in "
    "front of him with its butt on the line and he leans his weight on it, the blade above his helmet. His helmet hangs, looking at the ground. The cloak hangs.\n"
    "4. The challenge, a held pose: he stands at his full height, feet apart, chest out. He holds the halberd out to the right at arm's length in his forward fist, upright, "
    "its butt planted on the line a step in front of his forward boot, the blade high above his helmet; the tower pennon snaps out to the right in a gust. His other fist is "
    "on his hip. The cloak billows out to the left behind him.",
    more=ONE)

TAKES['t1_gate1.png'] = 'passed-in/p1-four.png'
WHOLE['t1_gate1.png'] = sheet('p1', 4,
    "the knight, hard hit, throws off his cloak and opens his helmet to fight on.",
    "2. Staggered: he is bent forward, knees bent, leaning on the halberd, which stands upright with its butt on the line, gripped in his forward gauntlet at the height of "
    "his chest. His other gauntlet is at his throat on the brass clasp of the cloak. His helmet is bowed.\n"
    "3. The cloak comes off: he has straightened up. His free arm is flung out behind him to the left and has torn the cloak from his shoulders: the whole blue cloak "
    "hangs in the air behind him from that fist, clear of his back, falling. His shoulders, back and legs are bare of it now, steel plate all the way down. The halberd "
    "stands upright in his forward gauntlet.\n"
    "4. The face guard up, a held pose: he wears NO cloak. He stands square, feet apart. His free gauntlet has pushed the visor of his helmet UP onto its brow: his "
    "bearded face, grey beard and hard eyes are bare and plainly seen under the raised visor. The plume is broken off short, a ragged stub of dark feathers. The halberd "
    "stands upright in his forward gauntlet, its butt on the line.",
    more=ONE)


# THE SECOND GATE (the card: `drops helm and banner and snaps the haft butt`): from the Phase II look to the Phase III look.
TAKES['t1_gate2.png'] = 'passed-in/p2-four.png'
WHOLE['t1_gate2.png'] = sheet('p2', 4,
    "the knight, beaten nearly to his end, throws off his helmet and the banner from his back and breaks his halberd short across his knee to fight on with the stump.",
    "2. Staggered: he has straightened out of his crouch but sags, knees bent, his helmeted head bowed. The halberd stands upright in front of him, its butt on the line, "
    "gripped in his forward gauntlet at chest height, and he leans on it. His other gauntlet has gone up to the rim of his half helmet. The banner is still on his back.\n"
    "3. The helmet comes off: he stands, feet apart. His rear arm is stretched out behind him to the left and holds the half helmet out at arm's length in its gauntlet, "
    "about to drop it. His head is BARE: cropped grey hair, grey beard, a hard tired face looking to the right. The banner's pole has slipped from its strap and leans "
    "away from his back to the left, its torn blue cloth with the white tower hanging down, the pole still touching his rear shoulder. The halberd stands upright in his "
    "forward gauntlet, its butt on the line.\n"
    "4. The haft snapped, a held pose: he wears NO helmet and NO banner; there is nothing on his back. Bare grey head, grey beard. His forward knee is raised, the boot "
    "off the line, and he has just broken the halberd's shaft across that thigh: in his forward fist, held up and out to the right at chest height, is the SHORT upper "
    "half, about as long as one of his arms, with the spike and the curved blade at its tip and a pale splintered broken end at its other end; in his rear fist, held "
    "low behind him to the left, is the other half, a bare piece of shaft about as long, splintered at one end. A strip of the torn blue tower cloth is wound round his "
    "forward upper arm.",
    halberd=("THE HALBERD is one rigid straight pole and never bends. In figures 2 and 3 it is whole and exactly as long as in figure 1 (from its butt to its spike a little "
             "longer than the knight is tall when he stands upright), with the same spike and the same broad curved blade. In figure 4 it is broken in two as the pose says, "
             "and its two pieces together are as long as the whole. ONLY ONE HALBERD IN EACH FIGURE: one spike and one curved blade, where the pose puts them; no second "
             "blade and no second spike anywhere. Standing upright he is about one and a third times as tall as figure 1 is in its crouch: the size of his head, armour and "
             "limbs never changes. Nothing floats apart from him: the helmet is in his hand, the banner touches his shoulder."))

# THE DEATH (the card: `K1 Halberd misses low; K2 he braces on the shaft; K3 one knee hits the flags; K4 his grip loosens; K5 the tower cloth settles; K6 the armor
# stills in sunlit dust`): the Phase III look, two takes of three keys. The dust is the game's, not the key's.
DEATH = ("THE BROKEN HALBERD is one rigid straight short pole and never bends; in every figure it is exactly as long as in figure 1, with the same one hooked blade at its tip "
         "and a splintered broken end at its butt. Each figure shows exactly one weapon. Standing upright he would be about one and a half times as tall as figure 1 is in its "
         "crouch: the size of his head, armour and limbs never changes. No wound and no blood is drawn; he is spent, not cut open.")
TAKES['t1_p3death-a.png'] = 'passed-in/p3-four.png'
WHOLE['t1_p3death-a.png'] = sheet('p3', 4,
    "the old knight's last thrust fails and his strength leaves him: he misses, props himself on his broken halberd, and goes down on one knee.",
    "2. The thrust misses low: he has lunged to the right, far over his bent forward knee, both arms straight out, and the thrust has gone wide and LOW: the hooked blade "
    "has struck the ground line well in front of his forward boot and the shaft slants down to it. He is off balance, his head down, his rear leg dragging straight "
    "behind him with only the toe on the line.\n"
    "3. He braces on the shaft: both boots are on the line, the knees buckling inward. He has set the broken halberd upright in front of him, its hooked blade UP at the "
    "height of his face, its splintered butt on the line, and hangs on it with both hands, one above the other, his arms bent, his forehead nearly against the shaft, his "
    "back rounded.\n"
    "4. One knee down, a held pose: his rear knee is on the line, the shin flat behind it; his forward boot is still planted flat, that knee bent square. One hand still "
    "grips the upright shaft, whose butt stands on the line beside his forward boot, the hooked blade up beside his head; his other arm hangs straight down, the knuckles "
    "of its gauntlet on the line. His bare grey head is bowed to his chest.",
    halberd=DEATH)

TAKES['t1_p3death-b.png'] = 'passed-in/p3-four.png'
WHOLE['t1_p3death-b.png'] = sheet('p3', 4,
    "the old knight dies: kneeling, his grip on the broken halberd slips; he falls forward to the right; he lies still.",
    "2. His grip loosens: he kneels on BOTH knees on the line, sitting back on his heels, his body sagging forward to the right, his bare head hanging. The broken halberd, "
    "its butt on the line in front of his knees, is tipping away from him to the right, slanted, the hooked blade leading; his forward hand has slid down the shaft and "
    "holds it only with open fingers. His other arm hangs slack at his side.\n"
    "3. He falls: he has toppled forward to the right and is nearly down, his body slanting low over the line, caught for a moment on his forward forearm and elbow, which "
    "are on the line; his knees are still on the line behind him. His head hangs between his shoulders. The broken halberd lies flat on the line in front of him, the "
    "hooked blade pointing right, his open hand resting on its shaft. The torn blue tower cloth has come loose from his arm and is in the air above his shoulder, "
    "spread, the white tower seen on it, one corner still caught on his shoulder plate.\n"
    "4. He lies still, a held pose: he lies full length on the line on his chest, his head to the right, turned so that his bearded face is seen in profile, eyes closed; "
    "his legs lie straight out to the left, the boots on their sides; one arm lies stretched out to the right past his head, its open hand on the shaft of the broken "
    "halberd, which lies flat on the line beyond his head, the hooked blade pointing right. The blue tower cloth lies spread flat over his back and shoulder, the white "
    "tower plainly seen. This figure is long and low: it lies along the line and uses all the space to the right of figure 3.",
    halberd=DEATH)


# THE CURES (the lead, Dec 5, 2026, 8:18 AM MT: yes to the eight takes). Rows 1 to 5 of RECIPE.md's faults: the halberd came half as long again
# wherever it stood upright in Phase II, the broken halberd came a whole pole wherever it stood upright in Phase III, the tower cloth and
# the banner went missing in some keys, and the first gate ended in the Phase I look. The length is now said against his own body where the
# weapon stands upright, and no pose of Phase III plants the broken halberd as a staff.
SHORT2 = ("THE HALBERD IS SHORT AND NEVER CHANGES ITS LENGTH: it is exactly the halberd of figure 1 and no longer. Measure it on figure 1: from the end of its butt to the tip "
          "of its spike it is just as long as the knight is tall when he stands upright, from the soles of his boots to the top of his helmet's crest, AND NOT LONGER. So "
          "whenever it stands upright with its butt on the ground line beside the upright knight, THE TIP OF ITS SPIKE IS LEVEL WITH THE TOP OF HIS HELMET'S CREST, not above "
          "it, and the crescent blade is beside his helmet and face, not above his head. Its shaft is never drawn longer to reach higher. It is one rigid straight pole and "
          "never bends, with the same one crescent blade and spike and NO pennon. He never lets go of it: at least one gauntlet is always on the shaft. Each figure shows "
          "exactly one halberd. THE BANNER stays slung on his back on its short pole in every figure unless a pose says otherwise: its pole and its ragged blue cloth with "
          "the white castle tower stick up behind his rear shoulder and are plainly seen. Standing upright he is about one and a half times as tall as figure 1 is in its "
          "crouch: the size of his head, armour and limbs never changes.")
SHORT3 = ("THE BROKEN HALBERD IS SHORT AND NEVER CHANGES ITS LENGTH: it is exactly the weapon of figure 1 and no longer: a short spear, never a long pole and never a staff. "
          "Measure it on figure 1: from its splintered broken butt to the tip of its hooked blade it is far shorter than he is: set upright on the ground it would reach only "
          "to the middle of his chest. So whenever he holds it upright, the hooked blade is NO HIGHER THAN THE TOP OF HIS HEAD and the broken butt hangs in the air at the "
          "height of his belt or his knee; its shaft is never drawn longer to reach the ground. It is one rigid straight short pole and never bends, with the same one hooked "
          "blade at its tip and a pale splintered end at its butt. Each figure shows exactly one weapon. THE BLUE TOWER CLOTH: the torn blue cloth with the white castle tower "
          "is wrapped round his forward upper arm in EVERY figure and is plainly seen. Standing upright he is about one and a half times as tall as figure 1 is in its "
          "crouch: the size of his head, armour and limbs never changes.")

TAKES['t2_p2flinch.png'] = 'passed-in/p2-four.png'
WHOLE['t2_p2flinch.png'] = sheet('p2', 4,
    "the knight is struck and recoils, then stands at ease.",
    "2. Struck: a blow from the right has hit him. His head and his forward shoulder are thrown back to the left, his back arched, his forward boot lifted off the line as he "
    "rocks onto his rear heel; his forward arm is flung up and open, and he holds the halberd in his rear gauntlet alone, low at his rear hip, slanted, its blade and spike up "
    "to the right no higher than his helmet, its butt down to the left. His eyes are shut tight and his teeth bared. The banner on his back is thrown back with him and its "
    "blue cloth with the white tower is plainly seen behind his rear shoulder.\n"
    "3. Catching himself: he is bent forward at the waist, both boots back on the line and wide apart, both gauntlets on the shaft again; the halberd stands slanted in front "
    "of him with its butt on the line and he leans his weight on it, the blade beside his bowed helmet. His head hangs, looking at the ground. The banner sticks up from his "
    "bent back.\n"
    "4. Standing, a held pose: he stands at his full height, upright and still, feet a little apart, facing right. The halberd stands upright beside his forward boot, its "
    "butt on the line, held in his forward gauntlet at the height of his chest; the tip of its spike is level with the top of his helmet's crest and the crescent blade is "
    "beside his helmet. His other arm hangs at his side. His bearded face looks to the right. The torn cloak hangs; the banner stands behind his rear shoulder.",
    halberd=SHORT2)

TAKES['t2_p2piketell.png'] = 'passed-in/p2-four.png'
WHOLE['t2_p2piketell.png'] = sheet('p2', 4,
    "the knight calls a row of iron pikes up out of the paving: he lifts the halberd, plants its butt and spreads his free hand over the ground. Nothing comes out of the "
    "ground in this sheet; no pike is drawn.",
    "2. The pole across his crest: he stands upright, feet apart, and has raised the halberd in both hands LEVEL above his head, across the crest of his helmet, the blade to "
    "the right, the butt to the left, both arms up. The halberd is as long as he is tall and no longer: it reaches a short way past each gauntlet.\n"
    "3. The butt planted: he has brought the halberd down upright in front of him and planted its butt on the line beside his forward boot; his rear hand grips the shaft at "
    "the height of his chest; the tip of its spike is level with the top of his helmet's crest and the crescent blade is beside his helmet. His other arm, the free one, "
    "reaches forward and down to the right, the gauntlet open with its fingers spread toward the ground.\n"
    "4. The palm flat, a held pose: he has sunk into bent knees, the halberd still upright with its butt planted and one gauntlet on the shaft; because he has sunk, its "
    "blade now stands a little above his helmet, the halberd no longer than before. His free arm is stretched out to the right at the height of his hip, the gauntlet held "
    "perfectly FLAT, palm down, fingers together, as if pressing something down. His face looks down along the arm.",
    halberd=SHORT2)

TAKES['t2_p2pike.png'] = 'passed-in/p2-four.png'
WHOLE['t2_p2pike.png'] = sheet('p2', 4,
    "the knight has called the pikes up and now lets them go: he turns his palm up, then lowers the halberd and lifts it away. No pike is drawn in this sheet.",
    "2. The palm turns up, sharp: knees bent, the halberd upright with its butt planted on the line and one gauntlet on the shaft, its blade a little above his helmet, the "
    "halberd no longer than he would be tall standing. His free arm is flung UP to the right to the height of his shoulder, the gauntlet open with the palm turned UP and the "
    "fingers spread, as if lifting something out of the ground. His head is thrown back a little, his mouth open in a shout.\n"
    "3. The pole tip dropped: he stands half upright, feet apart. He holds the halberd in both hands slanted down to the right, its blade and spike resting low on the "
    "ground line in front of him, the butt up by his rear shoulder. His head is turned away from the right and looks out toward the viewer, watching.\n"
    "4. Lifting the butt: he stands upright, feet together, and has lifted the halberd clear of the ground, upright in front of his chest in both hands, the butt at the "
    "height of his knee; lifted so, its blade stands above his helmet by the height of his shin and no more. His face looks to the right again.",
    halberd=SHORT2)

TAKES['t2_gates.png'] = 'passed-in/p2-five.png'
WHOLE['t2_gates.png'] = sheet('p2', 5,
    "figure 2 is a pose by itself: the knight of figure 1 risen to his full height, his face just bared. Figures 3, 4 and 5 are one act: beaten nearly to his end, he throws "
    "off his helmet and the banner from his back and breaks his halberd short across his knee to fight on with the stump.",
    "2. The face bared, a held pose: he is exactly the knight of figure 1, standing up: the open-faced half helmet with its short dark crest, his grey-bearded face bare, the "
    "short torn cloak at his hips, the banner on its pole behind his rear shoulder. He stands square and upright, feet apart, facing right. His free gauntlet is still "
    "raised at the brow of his half helmet, as if he had just pushed a face guard up and away. The halberd stands upright in his forward gauntlet, its butt on the line; "
    "the tip of its spike is level with the top of his helmet's crest, the crescent blade beside his helmet. It carries no pennon.\n"
    "3. Staggered: he sags, knees bent, his helmeted head bowed. The halberd stands upright in front of him, its butt on the line, gripped in his forward gauntlet at chest "
    "height, and he leans on it; its blade is beside his bowed helmet. His other gauntlet has gone up to the rim of his half helmet. The banner is still on his back.\n"
    "4. The helmet comes off: he stands, feet apart. His rear arm is stretched out behind him to the left and holds the half helmet out at arm's length in its gauntlet, "
    "about to drop it. His head is BARE: cropped grey hair, grey beard, a hard tired face looking to the right. The banner's pole has slipped from its strap and leans away "
    "from his back to the left, its torn blue cloth with the white tower hanging down, the pole still touching his rear shoulder. The halberd stands upright in his forward "
    "gauntlet, its butt on the line, the tip of its spike level with the top of his bare head.\n"
    "5. The haft snapped, a held pose: he wears NO helmet and NO banner; there is nothing on his back. Bare grey head, grey beard. His forward knee is raised, the boot off "
    "the line, and he has just broken the halberd's shaft across that thigh: in his forward fist, held up and out to the right at chest height, is the SHORT upper half, "
    "about as long as one of his arms, with the spike and the curved blade at its tip and a pale splintered broken end at its other end; in his rear fist, held low behind "
    "him to the left, is the other half, a bare piece of shaft about as long, splintered at one end. A strip of the torn blue tower cloth is wound round his forward upper arm.",
    halberd=SHORT2)

TAKES['t2_p3flinch.png'] = 'passed-in/p3-four.png'
WHOLE['t2_p3flinch.png'] = sheet('p3', 4,
    "the old knight is struck and recoils, then stands.",
    "2. Struck: a blow from the right has hit him. His head and his forward shoulder are thrown back to the left, his back arched, his forward boot lifted off the line as he "
    "rocks onto his rear heel; his forward arm, the one with the blue tower cloth round it, is flung up and open, and he holds the short broken halberd in his rear hand "
    "alone, low at his rear hip, its hooked blade tipped up and back. His eyes are shut tight and his teeth bared.\n"
    "3. Catching himself: he is bent forward at the waist, both boots back on the line and wide apart, his knees bent. Both hands grip the short broken halberd again and "
    "hold it LEVEL across the front of his thighs, the hooked blade to the right, and he props his weight on his knees through it. It does not touch the ground. His head "
    "hangs, looking at the ground. The blue tower cloth is on his forward upper arm.\n"
    "4. Standing, a held pose: he stands at his full height, upright and still, feet a little apart, facing right, his chest rising with a breath. He holds the short broken "
    "halberd in his forward hand at his side, slanted, the hooked blade up and forward to the right at the height of his shoulder, the splintered butt back by his hip; it "
    "does not touch the ground and it is nowhere near as long as he is tall. His other arm hangs at his side. His bearded face looks to the right. The blue tower cloth is "
    "wrapped round his forward upper arm, the white tower seen.",
    halberd=SHORT3)

TAKES['t2_p3lastrec.png'] = 'passed-in/p3-four.png'
WHOLE['t2_p3lastrec.png'] = sheet('p3', 4,
    "after the charge: the old knight gathers himself, or he goes down on a knee spent and pushes himself up again.",
    "2. The shaft before the chest: his rear knee has dipped low without touching the line, and he swings the short broken halberd UPRIGHT in front of his chest in both "
    "hands: the hooked blade is level with the top of his head, no higher, and the splintered butt is at his belt, in the air. His head is up, looking to the right.\n"
    "3. The knee lands, a held pose: he is down on his rear knee, which rests on the line, the forward boot flat with its knee up. The broken halberd is out to the SIDE, "
    "toward the viewer and to the right, its hooked blade resting low on the line and pointing away from him, held loosely in one hand. His other hand is on his raised knee. "
    "His chest is turned to the viewer and heaves; his head hangs and his mouth is open.\n"
    "4. Pushing himself up: still low, the rear knee just leaving the line, his back bent, his head down. The short broken halberd stands upright in front of him with its "
    "splintered butt on the line; it is so short that its hooked blade is only at the height of his bowed head. Both hands are clasped on it just under the blade and he "
    "pushes himself up on it as on a short crutch.",
    halberd=SHORT3)

TAKES['t2_p3last.png'] = 'passed-in/p3-four.png'
WHOLE['t2_p3last.png'] = sheet('p3', 4,
    "the last headlong charge itself to the right, the broken halberd driven ahead of him like a spear, and the skidding stop.",
    "2. The push off: his rear leg has driven straight and its boot leaves the line; the forward knee lifts. His body leans far forward to the right, almost falling into the "
    "run; both hands hold the broken halberd level at his hip, the hooked blade ahead of him. The blue tower cloth on his forward upper arm flutters back.\n"
    "3. Full forward lean, travelling: he runs flat out to the right in the longest stride, his body leaning forward at a steep slant, the forward leg reaching far ahead with "
    "its heel about to land, the rear leg stretched far back off the line. Both arms are thrust out ahead and the broken halberd is level at the height of his chest, the "
    "hooked blade the farthest thing to the right. His mouth is open in a roar. The torn cloth at his hips and the blue tower cloth on his forward upper arm stream straight "
    "back to the left.\n"
    "4. The skid: both boots are planted far apart and flat, the forward leg straight and braced out ahead of him to the right, the rear knee bent, his body thrown BACK "
    "against the stop, leaning to the left. The broken halberd is still level in both hands, pointing to the right. The torn cloth at his hips and the blue tower cloth on "
    "his forward upper arm swing forward to the right.",
    halberd=SHORT3)

TAKES['t2_p3death-a.png'] = 'passed-in/p3-four.png'
WHOLE['t2_p3death-a.png'] = sheet('p3', 4,
    "the old knight's last thrust fails and his strength leaves him: he misses, props himself on his short broken halberd still on his feet, and then goes down on one knee.",
    "2. The thrust misses low: he has lunged to the right, far over his bent forward knee, both arms straight out, and the thrust has gone wide and LOW: the hooked blade "
    "has struck the ground line well in front of his forward boot and the short shaft slants down to it. He is off balance, his head down, his rear leg dragging straight "
    "behind him with only the toe on the line.\n"
    "3. He braces on the shaft, STILL ON HIS FEET: both boots are flat on the line, wide apart, and NEITHER KNEE touches the ground; the knees are bent and buckle inward. He "
    "has set the short broken halberd upright in front of him, its splintered butt on the line; it reaches only to his chest, so he is bent far forward over it, both hands "
    "clasped on its top just under the hooked blade, his arms bent, his forehead down on his hands, his back rounded.\n"
    "4. One knee down, a held pose: his rear knee is on the line, the shin flat behind it; his forward boot is still planted flat, that knee bent square. One hand still "
    "grips the short upright shaft just under its blade; its butt stands on the line beside his forward boot and the hooked blade is beside his bowed head, no higher. His "
    "other arm hangs straight down, the knuckles of its gauntlet on the line. His bare grey head is bowed to his chest.",
    halberd=SHORT3 + " No wound and no blood is drawn; he is spent, not cut open.")


# THE TELLS BROUGHT TO THE PLAN'S COUNT (the lead, Dec 5, 2026, 8:18 and 8:29 AM MT: game-plan/ENEMIES-lords.md l.45, at least three wind-up keys and at
# least one for every 0.35 s of the card's base tell, rounded up; ten keys short, five takes). Each new key is a moment the card's own wind-up line names
# and the first cut left out. Where a figure is there only so that the new key sits between its neighbours, the comment says so.
# V1 (the card: `angles the near gauntlet into the sweep`), between the blade dropped and the coil. Figures 2 and 4 are the neighbours.
TAKES['t1_p1sweepmid.png'] = 'passed-in/p1-four.png'
WHOLE['t1_p1sweepmid.png'] = sheet('p1', 4,
    "the knight winds up a heavy low sweep of the halberd: the blade is already down behind him on the left; he turns his forward gauntlet over on the shaft, and coils. "
    "He does not swing yet.",
    "2. The blade dropped: the halberd lies low and nearly level behind him, both hands on the shaft at his rear hip, the blade and spike pointing back to the LEFT at the "
    "height of his knee, well clear behind the cloak; the butt points forward to the right past his forward hip. His chest turns away from the right, toward the viewer; his "
    "helmet still looks to the right. His forward boot is planted flat, that knee bent.\n"
    "3. The gauntlet turns into the sweep: the same stance, a little lower. His forward gauntlet has let go, turned over and gripped the shaft again from above, knuckles "
    "up, the forward elbow lifted and pointing to the right; the rear hand has slid a hand's breadth toward the butt. The halberd has lifted from knee height to the height "
    "of his hip, still behind him, the blade still pointing back to the LEFT. His forward shoulder begins to dip.\n"
    "4. Coiled, a held pose: he is wound up as far as he can turn. Both knees are bent, the forward boot planted, his chest twisted round to the left, his forward shoulder "
    "dropped and leading to the right; the halberd is held level at hip height far behind him, its blade the farthest thing to the LEFT, edge turned toward the right, ready "
    "to be swung. His helmet looks to the right over the forward shoulder. The plume and the cloak are thrown a little to the right by the twist.",
    more=ONE + "\n\n")

# V6 (the card: `Squares his shoulders; reaches to the banner at his back; raises the fabric into view; thrusts the tower device above his head`): the reach
# stands; the three others are new.
TAKES['t1_p2bannertell.png'] = 'passed-in/p2-four.png'
WHOLE['t1_p2bannertell.png'] = sheet('p2', 4,
    "the knight calls his men to the gate with the banner from his back: he squares up, has drawn the banner from his back and brings it up into view, and thrusts it up. "
    "The halberd stays upright in his forward gauntlet in all three.",
    "2. He squares his shoulders: he has risen out of his crouch and stands upright and square to the viewer, feet apart, chest out, his shoulders pulled back, his chin "
    "up, looking to the right. The halberd stands upright beside his forward boot, its butt on the line, in his forward gauntlet; the tip of its spike is level with the top "
    "of his helmet's crest. His other arm hangs at his side with the fist closed. The banner is on his back.\n"
    "3. The cloth comes into view: he has pulled the banner off his back. His rear fist holds its short pole out to the left beside him at the height of his shoulder, the "
    "pole slanted up and back, and the ragged blue cloth with the white castle tower hangs open from it toward the viewer, plainly seen, beside his rear shoulder and not "
    "yet above his head. Nothing is on his back now. The halberd stands upright in his forward gauntlet. His head turns toward the banner.\n"
    "4. The tower going up: his rear arm is driving the banner upward, the elbow still bent, the fist at the height of his helmet's crest, the pole upright; the blue cloth "
    "with the white tower is above his helmet now and streams a little to the left with the lift. Nothing is on his back. The halberd stands upright in his forward "
    "gauntlet. His head is tilted back and his mouth opens.",
    halberd=SHORT2)

# V3 (the card: `closes the fingers over the stone's seam`), between the butt planted and the palm flat; figure 2 is the neighbour before it.
# V2 in Phase II (the card: `steps back onto the rear heel`), between the pole across the chest and the levelled hold.
TAKES['t1_p2seam.png'] = 'passed-in/p2-four.png'
WHOLE['t1_p2seam.png'] = sheet('p2', 4,
    "figures 2 and 3 are one act: the knight calls iron pikes up out of the paving: the halberd's butt is planted and his free hand opens toward the ground, then closes "
    "as if on a seam between the stones. Nothing comes out of the ground; no pike is drawn. Figure 4 is a pose by itself, from the wind-up of a spear thrust.",
    "2. The butt planted: he stands with feet apart, the halberd upright in front of him with its butt planted on the line beside his forward boot; his rear hand grips "
    "the shaft at the height of his chest; the tip of its spike is level with the top of his helmet's crest. His free arm reaches forward and down to the right, the "
    "gauntlet open with its fingers spread toward the ground.\n"
    "3. The fingers close on the seam: he has bent his knees and leaned forward over his forward knee; the halberd is still upright with its butt planted and one gauntlet "
    "on the shaft. His free arm is stretched down to the right, the gauntlet at the height of his knee, its fingers hooked and closing like a claw, the knuckles up, as "
    "if he had hold of the edge of a flagstone and were about to pull. His face looks down at that hand.\n"
    "4. The step back, a pose by itself: he holds the halberd in both hands, coming down from across his chest toward level: both hands at his rear hip, the spike and the "
    "crescent blade pointing to the right and a little up, at the height of his chest; the butt sticks out behind him to the left. His rear boot has stepped back to the "
    "left and takes his weight on its heel, the rear knee bent; the forward leg is straight, its boot flat on the line. His face looks to the right along the shaft.",
    halberd=SHORT2)

# V4 (the card: `front shoulder drops` and `turns the short hook into profile`), before and after the folded knee; V5 (the card: `blade loads beside his
# forward hip`), before the look away.
TAKES['t1_p3tells.png'] = 'passed-in/p3-four.png'
WHOLE['t1_p3tells.png'] = sheet('p3', 4,
    "figures 2 and 3 are from one act: the old knight gathers himself for a last headlong charge to the right, his feet not moving yet. Figure 4 is a pose by itself, from "
    "the wind-up of a backhanded sweep of the hook.",
    "2. The front shoulder drops: he stands bent forward with his knees a little bent, both boots flat on the line. His forward shoulder has dropped low and leads to the "
    "right, his head down behind it, glaring to the right; the broken halberd is held low in both hands, level at the height of his knee, the hooked blade pointing to the "
    "right. His rear knee has not folded yet.\n"
    "3. The hook turns into profile: he is in a deep crouch, the rear knee bent almost to the line and the rear heel lifted like a sprinter's, the forward boot flat. He "
    "holds the broken halberd level at the height of his hip, drawn BACK, both hands close to his rear hip, the elbows bent behind him, the shaft pointing to the right; he "
    "has rolled it in his hands so that the hooked blade stands on edge and its whole curve shows in side view, just ahead of his forward knee. His head is low, his eyes on "
    "the blade. His arms have not pushed yet.\n"
    "4. The blade loads, a pose by itself: he stands with bent knees, feet apart, his weight going onto his forward leg. Both hands are close together near the broken butt "
    "and both arms are drawn across his body; the hooked blade is held low beside his forward hip on the right, its hook turned back toward the left. His chest has turned "
    "toward the viewer, but his HEAD STILL LOOKS TO THE RIGHT, his bearded face in profile, watching.",
    halberd=SHORT3)

# V2 in Phase III (the card: `steps back onto the rear heel`), between the pole across the chest and the levelled hold. Figures 2 and 4 are the neighbours.
TAKES['t1_p3thrustmid.png'] = 'passed-in/p3-four.png'
WHOLE['t1_p3thrustmid.png'] = sheet('p3', 4,
    "the old knight winds up a short straight thrust to the right with the broken halberd. He does not thrust yet.",
    "2. The pole comes across the chest: he stands upright, feet together, and holds the broken halberd in both hands slanted across his breastplate, the broken butt down "
    "to the left by his rear hip, the hooked blade up to the right above his forward shoulder, no higher than his head.\n"
    "3. The step back: his rear boot has stepped back to the left and takes his weight on its heel, the rear knee bent; the forward leg is straight, its boot flat on the "
    "line. The broken halberd comes down toward level: both hands at his rear hip, the hooked blade pointing to the right and a little up, at the height of his chest. His "
    "face looks to the right along the shaft.\n"
    "4. Levelled, a held pose: he sits back on his bent rear leg, perfectly still, both hands tight on the shaft at his rear hip, the rear elbow drawn far back. The broken "
    "halberd is exactly LEVEL at the height of his waist, pointing straight to the RIGHT, the hooked blade its foremost point, just ahead of his forward hand. His bearded "
    "face is lowered, looking along the shaft.",
    halberd=SHORT3)


# THE RETAKE OF PHASE III'S REST (the lead's ruling of Dec 5, 2026, 12:11 PM MT, on the strip of his heads: `his bare head grows by a fifth each time he halts
# and shrinks as he steps off`; `the heads width within 5 percent of the walks middle (20.5 px) by your own measure, its height within 5 percent of the walks; the
# body under it not changed in size`; `up to 3 takes for this one key`). The row is HIS OWN KEYS (rest-row.py): the walk's two keys, asked unchanged, and the rest
# as it was cut, twice; the take paints the rest's head anew at the walk's size and leaves the body. Two figures of the rest in one take: two tries at one key.
REST_HEAD = ("Image 1 is a sprite sheet on a transparent background that shows the same man four times in one row, all four drawn at one scale: a grizzled old knight, "
    "bare-headed, with cropped grey hair and a grey beard, in a battered blue-grey steel breastplate trimmed with brass over a long chain-mail shirt with mail sleeves, "
    "mail leggings, steel knee plates and boots, a short torn dark-blue cloth at his hips, and a torn blue cloth with a white castle tower wrapped round his forward "
    "upper arm. He wears no helmet and no cloak. In FIGURES 1 AND 2, the two on the left, he trudges to the right, stooped, a short broken halberd held low in both "
    "hands. In FIGURES 3 AND 4, the two on the right, he stands upright at rest, the short broken halberd in his forward hand.\n\n"
    "THE FAULT TO MEND: in figures 3 and 4 his HEAD is drawn too large: it is broader than his head in figures 1 and 2, as if it belonged to a bigger man. He is one man, "
    "and his head must be the same size in all four figures.\n\n"
    "Redraw this sheet with exactly four figures in one row, each in the place where it stands in image 1, with clear empty space between them.\n\n"
    "FIGURES 1 AND 2 STAY EXACTLY AS THEY ARE IN IMAGE 1: the same place, the same size, the same pose, nothing changed.\n\n"
    "FIGURES 3 AND 4 KEEP THEIR BODY EXACTLY AS IT IS IN IMAGE 1: the same place, the shoulders at the same height, the same breastplate, mail, belt, blue cloth, knee "
    "plates and boots at the same size, the same stance with both boots on the same line, the same arms and hands, the same short broken halberd in the forward hand at "
    "the same slant, the same blue tower cloth on the forward upper arm. Do not make the body smaller or larger and do not move it. ONLY THE HEAD AND THE NECK of "
    "figures 3 and 4 are painted anew.\n\n"
    "THE NEW HEAD of figures 3 and 4 is exactly the head of figures 1 and 2 and exactly as large. Measure the head on figure 1, from the back of his hair to the tip of "
    "his nose and from the top of his hair to the tip of his beard, and paint the head of figures 3 and 4 to exactly those two measures: not broader and not taller. It "
    "has the same cropped grey hair lying close to the skull, the same lean lined face seen from the same side view facing right, the same short grey beard, the same "
    "colours. It sits upright on a short neck inside the mail collar, over the middle of his shoulders. Standing upright he is a tall, heavy man: his shoulders are "
    "broad and his head is small on them.\n\n"
    "3. At rest: the head upright, his eyes level to the right, his mouth shut.\n"
    "4. At rest, the breath out: the very same figure as figure 3, the head tipped down a very little, the chin nearer the collar.\n\n"
    "Keep the hand-painted medieval fantasy game-sprite style of image 1 exactly: the same dark outline, the same chunky painterly brush texture, the same battered "
    "blue steel and brass, the same colours, the same soft top-left light. Nothing is cut off by the picture's edge, and no figure touches another.\n\n"
    "Fully transparent background. No ground, no floor, no cast shadow, no dust, no sparks, no motion lines, no speed streaks, no swing trail, no glow, no sparkle stars, "
    "no breath cloud, no blood, no text, no letters, no numbers, no labels, no frames, no borders.\n\n"
    "COLOUR RULE: no magenta, pink, rose or crimson anywhere; warm glints are amber, orange or gold.")
TAKES['t3_p3rest.png'] = 'passed-in/p3-rest.png'
WHOLE['t3_p3rest.png'] = REST_HEAD


# THE SECOND TAKE of the rest: the first (t3_p3rest.png) brought the head down by a part only, so the row now CARRIES the size (rest-row.py, p3-rest-2: the walk's
# head laid on the rest's body by code) and the take is asked to mend the paste, not to measure.
REST_MEND = ("Image 1 is a sprite sheet on a transparent background that shows the same man four times in one row, all four drawn at one scale: a grizzled old knight, "
    "bare-headed, with cropped grey hair and a grey beard, in a battered blue-grey steel breastplate trimmed with brass over a long chain-mail shirt with mail sleeves, "
    "mail leggings, steel knee plates and boots, a short torn dark-blue cloth at his hips, and a torn blue cloth with a white castle tower wrapped round his forward "
    "upper arm. He wears no helmet and no cloak. In FIGURES 1 AND 2, the two on the left, he trudges to the right, stooped, a short broken halberd held low in both "
    "hands. In FIGURES 3 AND 4, the two on the right, he stands upright at rest, the short broken halberd in his forward hand.\n\n"
    "FIGURES 3 AND 4 ARE A ROUGH PASTE-UP: the head of figure 1 has been cut out and laid on the standing body of figure 3, and the head of figure 2 on the standing "
    "body of figure 4. Each pasted head is exactly the right size and sits in exactly the right place. But the paste is rough: round the head there are cut edges, "
    "faint leftover bits of an older head, and the neck, the beard's tip and the mail collar do not join cleanly.\n\n"
    "Redraw this sheet with exactly four figures in one row, each in the place where it stands in image 1, with clear empty space between them.\n\n"
    "FIGURES 1 AND 2 STAY EXACTLY AS THEY ARE IN IMAGE 1: the same place, the same size, the same pose, nothing changed.\n\n"
    "FIGURES 3 AND 4: paint each as one clean finished painting of the paste-up. THE HEAD KEEPS EXACTLY THE SIZE AND THE PLACE IT HAS IN IMAGE 1: do not make it "
    "larger, do not make it broader, do not move it; the top of his hair, the back of his hair, the tip of his nose and the tip of his beard stay where they are in "
    "image 1. It keeps the same cropped grey hair lying close to the skull, the same lean lined face in side view facing right, the same short grey beard. Mend only "
    "the join: clean away the cut edges and the leftover bits round the head, so that outside his hair there is only empty transparent background, and paint a short "
    "neck that sits naturally inside the mail collar. THE BODY STAYS EXACTLY AS IT IS IN IMAGE 1: the same place, the shoulders at the same height, the same "
    "breastplate, mail, belt, blue cloth, knee plates and boots at the same size, the same stance with both boots on the same line, the same arms and hands, the same "
    "short broken halberd in the forward hand at the same slant, the same blue tower cloth on the forward upper arm. Standing upright he is a tall, heavy man: his "
    "shoulders are broad and his head is small on them, just as in image 1.\n\n"
    "Keep the hand-painted medieval fantasy game-sprite style of image 1 exactly: the same dark outline, the same chunky painterly brush texture, the same battered "
    "blue steel and brass, the same colours, the same soft top-left light. Nothing is cut off by the picture's edge, and no figure touches another.\n\n"
    "Fully transparent background. No ground, no floor, no cast shadow, no dust, no sparks, no motion lines, no speed streaks, no swing trail, no glow, no sparkle stars, "
    "no breath cloud, no blood, no text, no letters, no numbers, no labels, no frames, no borders.\n\n"
    "COLOUR RULE: no magenta, pink, rose or crimson anywhere; warm glints are amber, orange or gold.")
TAKES['t4_p3rest.png'] = 'passed-in/p3-rest-2.png'
WHOLE['t4_p3rest.png'] = REST_MEND


# THE THIRD TAKE of the rest, the last the ruling allows: the second (t4_p3rest.png) painted the laid head broader again (a deeper skull behind the ear), so the row
# lays it smaller (rest-row.py, p3-rest-3) and the words name the skull and the collar.
_AT = "It keeps the same cropped grey hair"
assert REST_MEND.count(_AT) == 1
REST_SNUG = REST_MEND.replace(_AT,
    "THE BACK OF HIS SKULL lies close behind his ear, exactly as pasted: add no hair and no skull behind it or above it, and do not turn his face toward the viewer. "
    "Where the paste leaves a gap between the head and the mail collar, it is THE COLLAR that is painted closer and snug round his neck, never the head that is "
    "painted larger. " + _AT)
TAKES['t5_p3rest.png'] = 'passed-in/p3-rest-3.png'
WHOLE['t5_p3rest.png'] = REST_SNUG


# THE HEADS OF THE THRUST'S TELL (the lead's ruling of Dec 5, 2026, 12:47 PM MT: the six by the rest's road, p3-v2-tell-1 and -2 first): the row is head-row.py's
# `p3-thrust-tell` (his walk's first key, the tell's first two keys with the walk's head laid on by code a little smaller, the tell's third key as it is).
# The words on the face are new: the rest's take came softer in the face and with a smoother cap of hair, and a take softer than that one is thrown.
TELL_MEND = ("Image 1 is a sprite sheet on a transparent background that shows the same man four times in one row, all four drawn at one scale: a grizzled old knight, "
    "bare-headed, with cropped grey hair and a grey beard, in a battered blue-grey steel breastplate trimmed with brass over a long chain-mail shirt with mail sleeves, "
    "mail leggings, steel knee plates and boots, a short torn dark-blue cloth at his hips, and a torn blue cloth with a white castle tower wrapped round his forward "
    "upper arm. He wears no helmet and no cloak, and in both hands he holds a short broken halberd like a short spear. In FIGURE 1, the leftmost, he trudges to the "
    "right, stooped, the broken halberd held low. In FIGURE 2 he stands braced with the broken halberd slanted across his breastplate, its hooked blade up beside his "
    "forward shoulder. In FIGURE 3 he leans forward in a wide stance with the broken halberd nearly level, its blade pointing right. In FIGURE 4, the rightmost, he is "
    "crouched low in a wide stance with the broken halberd level in both hands.\n\n"
    "FIGURES 2 AND 3 ARE A ROUGH PASTE-UP: the head of figure 1 has been cut out and laid on the body of figure 2 and on the body of figure 3. Each pasted head is "
    "exactly the right size and sits in exactly the right place. But the paste is rough: round the head there are cut edges and faint leftover bits of an older, "
    "larger head, and the neck, the beard's tip and the mail collar do not join cleanly.\n\n"
    "Redraw this sheet with exactly four figures in one row, each in the place where it stands in image 1, with clear empty space between them.\n\n"
    "FIGURES 1 AND 4 STAY EXACTLY AS THEY ARE IN IMAGE 1: the same place, the same size, the same pose, nothing changed.\n\n"
    "FIGURES 2 AND 3: paint each as one clean finished painting of the paste-up. THE HEAD KEEPS EXACTLY THE SIZE AND THE PLACE IT HAS IN IMAGE 1: do not make it "
    "larger, do not make it broader, do not move it; the top of his hair, the back of his hair, the tip of his nose and the tip of his beard stay where they are in "
    "image 1. THE BACK OF HIS SKULL lies close behind his ear, exactly as pasted: add no hair and no skull behind it or above it, and do not turn his face toward the "
    "viewer: it stays in side view facing right. Where the paste leaves a gap between the head and the mail collar, it is THE COLLAR that is painted closer and snug "
    "round his neck, never the head that is painted larger. THE HEAD IS PAINTED AS SHARP AS THE HEAD OF FIGURE 1 AND IN THE SAME HAND: the same rough tufts of cropped "
    "grey hair, not a smooth cap; the same thin dark outline round the hair, the brow, the nose and the beard, as thin as in figure 1; the same hard small "
    "brush strokes in the lean lined face and the short grey beard; nothing soft, nothing blurred. Mend only the join: clean away the cut edges and the leftover bits "
    "round the head, so that outside his hair there is only empty transparent background, and paint a short neck that sits naturally inside the mail collar. THE BODY "
    "STAYS EXACTLY AS IT IS IN IMAGE 1: the same place, the shoulders at the same height, the same breastplate, mail, belt, blue cloth, knee plates and boots at the "
    "same size, the same stance with the boots where they are, the same arms and hands, the same short broken halberd in both hands at the same slant and the same "
    "length, the same blue tower cloth on the forward upper arm. He is a tall, heavy man: his shoulders are broad and his head is small on them, just as in image 1.\n\n"
    "Keep the hand-painted medieval fantasy game-sprite style of image 1 exactly: the same dark outline, the same chunky painterly brush texture, the same battered "
    "blue steel and brass, the same colours, the same soft top-left light. Nothing is cut off by the picture's edge, and no figure touches another.\n\n"
    "Fully transparent background. No ground, no floor, no cast shadow, no dust, no sparks, no motion lines, no speed streaks, no swing trail, no glow, no sparkle stars, "
    "no breath cloud, no blood, no text, no letters, no numbers, no labels, no frames, no borders.\n\n"
    "COLOUR RULE: no magenta, pink, rose or crimson anywhere; warm glints are amber, orange or gold.")
TAKES['t1_p3tellhead.png'] = 'passed-in/p3-thrust-tell.png'
WHOLE['t1_p3tellhead.png'] = TELL_MEND


# THE HEAD OF THE THRUST'S OPEN RECOVERY (the lead's word of Dec 5, 2026, 1:04 PM MT: `p3-v2-recopen-1 alone next`): the row is head-row.py's `p3-thrust-recopen`
# (his walk's two keys at the ends, the open recovery twice between them, once with each walk key's head laid on by code a little smaller). The words are
# TELL_MEND's, but for the lines that say what each figure does; each swap is checked to have found its line.
def swapped(text, pairs):
    for old, new in pairs:
        if text.count(old) != 1:
            raise SystemExit(f'make-prompts.py: a line to swap was found {text.count(old)} times: {old[:60]}')
        text = text.replace(old, new)
    return text


RECOPEN_MEND = swapped(TELL_MEND, [
    ("In FIGURE 2 he stands braced with the broken halberd slanted across his breastplate, its hooked blade up beside his "
     "forward shoulder. In FIGURE 3 he leans forward in a wide stance with the broken halberd nearly level, its blade pointing right. In FIGURE 4, the rightmost, he is "
     "crouched low in a wide stance with the broken halberd level in both hands.",
     "In FIGURE 2 and in FIGURE 3, which show one and the same pose, he stands upright and spent with his feet apart, the broken halberd hanging low in his rear hand, "
     "its hooked blade down near the ground on the right, his forward hand empty and open at his side. In FIGURE 4, the rightmost, he trudges to the right again, "
     "stooped, the broken halberd held low in both hands."),
    ("the same short broken halberd in both hands at the same slant and the same length,", "the same short broken halberd hanging in his rear hand at the same slant and the same length, the same empty forward hand,"),
])
TAKES['t1_p3recopenhead.png'] = 'passed-in/p3-thrust-recopen.png'
WHOLE['t1_p3recopenhead.png'] = RECOPEN_MEND
# the second take: the row with the old head taken off whole (head-row.py, `p3-thrust-recopen-2`); the first painted the head out to a ring the first row left,
# with a gold streak over the hair
RECOPEN_MEND_2 = swapped(RECOPEN_MEND, [
    ("nothing soft, nothing blurred.", "nothing soft, nothing blurred. His hair is grey all over: no band, no ring, no circlet and no gold or orange line in it or over it."),
])
TAKES['t2_p3recopenhead.png'] = 'passed-in/p3-thrust-recopen-2.png'
WHOLE['t2_p3recopenhead.png'] = RECOPEN_MEND_2
# the third take: the same words, the row with the heads laid smaller still (head-row.py, `p3-thrust-recopen-3`)
TAKES['t3_p3recopenhead.png'] = 'passed-in/p3-thrust-recopen-3.png'
WHOLE['t3_p3recopenhead.png'] = RECOPEN_MEND_2


# THE HEADS OF PHASE II'S THREE (the lead's word of Dec 5, 2026, 1:04 PM MT: `then Phase IIs three on one row and one sheet`): the row is head-row.py's `p2-heads`
# (his walk's first key; the lunge's first tell key with the walk's helmed head laid on by code a little smaller; the banner's two keys with their own heads made
# larger by code). New words: he wears the open helm here, and the two banner keys keep their own look and their own shout.
P2_HEADS_MEND = (
    "Image 1 is a sprite sheet on a transparent background that shows the same man four times in one row, all four drawn at one scale: a grizzled knight in battered "
    "blue-grey steel plate armour trimmed with brass over chain mail. He wears an open-faced half helmet of blue-grey steel with brass edges, a brass band over its "
    "crown, a small round brass ring at the ear and a short tuft of black horsehair at the back of the crown; his lean lined face and short grey beard are bare under "
    "the helmet's brow. He has brass-edged shoulder plates, mail sleeves, a short tattered dark-blue cloak torn off at his hips, a blue tabard with a ragged pale hem "
    "down his front, steel gauntlets, leg plates and boots. In FIGURE 1, the leftmost, he marches to the right, stooped, a tall halberd held low in both hands with its "
    "crescent blade low on the right, and a short pole with a ragged blue banner slung on his back. In FIGURE 2 he leans back in a wide stance with the halberd slanted "
    "upward in both hands, its blade high on the right, the banner pole still slung on his back. In FIGURE 3 he stands upright facing right, the halberd planted "
    "upright on the ground in one hand, his other hand reaching up over his shoulder to grip the banner pole behind him. In FIGURE 4, the rightmost, he stands "
    "upright with the halberd planted upright in one hand and his other arm thrust high, holding the blue banner with its white castle tower aloft, his head thrown "
    "back and his mouth wide open in a shout.\n\n"
    "FIGURES 2, 3 AND 4 ARE ROUGH PASTE-UPS OF THE HEAD ALONE. In figure 2 the helmeted head of figure 1 has been cut out and laid on the body. In figure 3 and in "
    "figure 4 the figure's own helmeted head has been cut out and laid back at its right size. Each pasted head is exactly the right size and sits in exactly the "
    "right place. But the paste is rough: round the head there are cut edges, gaps and faint leftover bits, and the neck, the beard's tip, the collar and the "
    "shoulder plates do not join the head cleanly.\n\n"
    "Redraw this sheet with exactly four figures in one row, each in the place where it stands in image 1, with clear empty space between them.\n\n"
    "FIGURE 1 STAYS EXACTLY AS IT IS IN IMAGE 1: the same place, the same size, the same pose, nothing changed.\n\n"
    "FIGURES 2, 3 AND 4: paint each as one clean finished painting of the paste-up. THE HELMETED HEAD KEEPS EXACTLY THE SIZE AND THE PLACE IT HAS IN IMAGE 1: do not "
    "make it larger, do not make it smaller, do not make it broader, do not move it; the top of the helmet, the back of the helmet, the tip of his nose and the tip of "
    "his beard stay where they are in image 1. The helmet in all four figures is the same helmet at the same size as in figure 1. THE HEAD KEEPS ITS TURN AND ITS "
    "LOOK: in figure 2 it is bowed a little, in side view facing right, the mouth shut and grim; in figure 3 it is held up, looking ahead to the right, the mouth a "
    "little open; in figure 4 it is thrown back with the mouth wide open in a shout, exactly as in image 1. Do not turn any face toward the viewer. Where the paste "
    "leaves a gap between the head and the collar, it is THE COLLAR AND THE NECK that are painted closer and snug, never the head that is painted larger. THE HEAD IS "
    "PAINTED AS SHARP AS THE HEAD OF FIGURE 1 AND IN THE SAME HAND: the same thin dark outline round the helmet, the brow, the nose and the beard, as thin as in "
    "figure 1; the same hard small brush strokes in the steel, the brass, the lean lined face and the short grey beard; the same black tuft of horsehair, no longer "
    "and no fuller; nothing soft, nothing blurred. Mend only the join: clean away the cut edges and the leftover bits round the head, so that outside the helmet and "
    "its tuft there is only empty transparent background, and paint a short neck that sits naturally inside the collar. THE BODY STAYS EXACTLY AS IT IS IN IMAGE 1: "
    "the same place, the shoulders at the same height, the same breastplate, shoulder plates, mail, belt, tabard, cloak, leg plates and boots at the same size, the "
    "same stance with the boots where they are, the same arms and hands, the same halberd at the same place, the same slant and the same length, the same banner and "
    "banner pole where they are. He is a tall, heavy man: his shoulders are broad and his head is small on them, just as in figure 1.\n\n"
    "Keep the hand-painted medieval fantasy game-sprite style of image 1 exactly: the same dark outline, the same chunky painterly brush texture, the same battered "
    "blue steel and brass, the same colours, the same soft top-left light. Nothing is cut off by the picture's edge, and no figure touches another.\n\n"
    "Fully transparent background. No ground, no floor, no cast shadow, no dust, no sparks, no motion lines, no speed streaks, no swing trail, no glow, no sparkle stars, "
    "no breath cloud, no blood, no text, no letters, no numbers, no labels, no frames, no borders.\n\n"
    "COLOUR RULE: no magenta, pink, rose or crimson anywhere; warm glints are amber, orange or gold.")
TAKES['t1_p2heads.png'] = 'passed-in/p2-heads.png'
WHOLE['t1_p2heads.png'] = P2_HEADS_MEND

# the second take, for the lunge's first tell key alone (head-row.py, `p2-tell-2nd`): the first take kept the laid head's size, 0.85 of the walk's, so the row lays
# the walk's head on at the walk's own size and a hair under, twice in one take, between the walk's two keys
P2_TELL_MEND = swapped(P2_HEADS_MEND, [
    ("In FIGURE 2 he leans back in a wide stance with the halberd slanted "
     "upward in both hands, its blade high on the right, the banner pole still slung on his back. In FIGURE 3 he stands upright facing right, the halberd planted "
     "upright on the ground in one hand, his other hand reaching up over his shoulder to grip the banner pole behind him. In FIGURE 4, the rightmost, he stands "
     "upright with the halberd planted upright in one hand and his other arm thrust high, holding the blue banner with its white castle tower aloft, his head thrown "
     "back and his mouth wide open in a shout.",
     "In FIGURE 2 and in FIGURE 3, which show one and the same pose, he leans back in a wide stance with the halberd slanted upward in both hands, its blade high "
     "on the right, the banner pole still slung on his back. In FIGURE 4, the rightmost, he marches to the right again, stooped, the halberd held low in both hands."),
    ("FIGURES 2, 3 AND 4 ARE ROUGH PASTE-UPS OF THE HEAD ALONE. In figure 2 the helmeted head of figure 1 has been cut out and laid on the body. In figure 3 and in "
     "figure 4 the figure's own helmeted head has been cut out and laid back at its right size.",
     "FIGURES 2 AND 3 ARE ROUGH PASTE-UPS OF THE HEAD ALONE: the helmeted head of a marching figure has been cut out and laid on the body of figure 2 and on the "
     "body of figure 3."),
    ("FIGURE 1 STAYS EXACTLY AS IT IS IN IMAGE 1:", "FIGURES 1 AND 4 STAY EXACTLY AS THEY ARE IN IMAGE 1:"),
    ("FIGURES 2, 3 AND 4: paint each as one clean finished painting", "FIGURES 2 AND 3: paint each as one clean finished painting"),
    ("in figure 2 it is bowed a little, in side view facing right, the mouth shut and grim; in figure 3 it is held up, looking ahead to the right, the mouth a "
     "little open; in figure 4 it is thrown back with the mouth wide open in a shout, exactly as in image 1.",
     "it is bowed a little, in side view facing right, the mouth shut and grim, exactly as in image 1."),
])
TAKES['t2_p2heads.png'] = 'passed-in/p2-tell-2nd.png'
WHOLE['t2_p2heads.png'] = P2_TELL_MEND

# the second take, for the banner's strike alone (head-row.py, `p2-strike-2nd`): the first take kept its own head as large as it was laid, at the bound's lower
# edge, so the row lays it larger, twice in one take, between the walk's two keys
P2_STRIKE_MEND = swapped(P2_HEADS_MEND, [
    ("In FIGURE 2 he leans back in a wide stance with the halberd slanted "
     "upward in both hands, its blade high on the right, the banner pole still slung on his back. In FIGURE 3 he stands upright facing right, the halberd planted "
     "upright on the ground in one hand, his other hand reaching up over his shoulder to grip the banner pole behind him. In FIGURE 4, the rightmost, he stands "
     "upright with the halberd planted upright in one hand and his other arm thrust high, holding the blue banner with its white castle tower aloft, his head thrown "
     "back and his mouth wide open in a shout.",
     "In FIGURE 2 and in FIGURE 3, which show one and the same pose, he stands upright with the halberd planted upright in one hand and his other arm thrust high, "
     "holding the blue banner with its white castle tower aloft, his head thrown back and his mouth wide open in a shout. In FIGURE 4, the rightmost, he marches to "
     "the right again, stooped, the halberd held low in both hands, the banner slung on his back."),
    ("FIGURES 2, 3 AND 4 ARE ROUGH PASTE-UPS OF THE HEAD ALONE. In figure 2 the helmeted head of figure 1 has been cut out and laid on the body. In figure 3 and in "
     "figure 4 the figure's own helmeted head has been cut out and laid back at its right size.",
     "FIGURES 2 AND 3 ARE ROUGH PASTE-UPS OF THE HEAD ALONE: the figure's own helmeted head has been cut out and laid back at its right size."),
    ("FIGURE 1 STAYS EXACTLY AS IT IS IN IMAGE 1:", "FIGURES 1 AND 4 STAY EXACTLY AS THEY ARE IN IMAGE 1:"),
    ("FIGURES 2, 3 AND 4: paint each as one clean finished painting", "FIGURES 2 AND 3: paint each as one clean finished painting"),
    ("in figure 2 it is bowed a little, in side view facing right, the mouth shut and grim; in figure 3 it is held up, looking ahead to the right, the mouth a "
     "little open; in figure 4 it is thrown back with the mouth wide open in a shout, exactly as in image 1.",
     "it is thrown back with the mouth wide open in a shout, exactly as in image 1."),
])
TAKES['t3_p2heads.png'] = 'passed-in/p2-strike-2nd.png'
WHOLE['t3_p2heads.png'] = P2_STRIKE_MEND

# THE BANNER'S TWO MIRRORED KEYS ASKED ANEW, THEIR FACE AND THEIR LIGHT TURNED BACK (rows O1670, O1702 and O1653 (2) of the list; the lead's kp21 of Dec 10, 2026,
# 4:45 AM MT; the cure named in RECIPE.md on Dec 5: `tell 2 and the strike asked anew with tell 4 passed in beside them, the halberd on our right`). The row is
# head-row.py's `p2-banner-side`: the clip's tell 1, tell 2 and the strike as they lie mirrored by the cut, tell 4. New words: the two in the middle keep their
# pose, their halberd and their banner where they are and take the turn of the head, the helm's size and the light of the two at the ends.
P2_BANNER_SIDE = (
    "Image 1 is a sprite sheet on a transparent background that shows the same man four times in one row, all four drawn at one scale: a grizzled knight in battered "
    "blue-grey steel plate armour trimmed with brass over chain mail. He wears an open-faced half helmet of blue-grey steel with brass edges, a brass band over its "
    "crown, a small round brass ring at the ear and a short tuft of black horsehair at the back of the crown; his lean lined face and short grey beard are bare under "
    "the helmet's brow. He has brass-edged shoulder plates, mail sleeves, a short tattered dark-blue cloak torn off at his hips, a blue tabard with a ragged pale hem "
    "down his front, steel gauntlets, leg plates and boots. In every figure a tall halberd stands planted upright on the ground at the right side of the figure, held "
    "in the hand on the right side of the picture, and a ragged blue banner with a white castle tower on a short pole is at the left side of the figure. In FIGURE 1, "
    "the leftmost, he stands with the banner pole slung on his back. In FIGURE 2 his arm on the left side of the picture reaches up over his shoulder and draws the "
    "banner pole off his back. In FIGURE 3 that arm is thrust high and holds the banner aloft, his head thrown back and his mouth wide open in a shout. In FIGURE 4, "
    "the rightmost, he holds the banner aloft in the same way, shouting.\n\n"
    "FIGURES 1 AND 4 ARE RIGHT. In them his head is turned toward the RIGHT side of the picture in three-quarter view: his nose and his beard point to the right, the "
    "black tuft of horsehair sits at the back of the helmet on the LEFT, and the light falls on him from the upper LEFT, so the bright sides of the helmet, the "
    "shoulder plates and the breastplate are on the left and the shaded sides on the right.\n\n"
    "FIGURES 2 AND 3 ARE WRONG IN THREE THINGS, AND ONLY THESE THREE ARE MENDED. First, the head is turned the wrong way: it looks toward the left of the picture, "
    "with the tuft on the right. Second, the light falls from the upper right. Third, the steel is painted paler and bluer than in figures 1 and 4, and a leather "
    "strap runs across the chest that figures 1 and 4 do not have.\n\n"
    "Redraw this sheet with exactly four figures in one row, each in the place where it stands in image 1, with clear empty space between them.\n\n"
    "FIGURES 1 AND 4 STAY EXACTLY AS THEY ARE IN IMAGE 1: the same place, the same size, the same pose, nothing changed.\n\n"
    "FIGURES 2 AND 3: THE HEAD IS TURNED TOWARD THE RIGHT SIDE OF THE PICTURE, in the same three-quarter view as the head of figure 4: his nose and his beard point "
    "to the right, his eyes look to the right, the black tuft sits at the back of the helmet on the LEFT. In figure 2 the head is held up, looking ahead and a little "
    "upward to the right, the mouth a little open. In figure 3 the head is thrown back, looking up to the right, the mouth wide open in a shout, as in figure 4. Do "
    "not turn any face toward the viewer. THE HELMETED HEAD IS EXACTLY AS LARGE AS THE HEAD OF FIGURE 4: the same helmet at the same size, as broad and as tall, no "
    "smaller and no larger, and it sits on the neck where the head sits now. THE LIGHT FALLS FROM THE UPPER LEFT as in figures 1 and 4: the bright sides of the "
    "helmet, the shoulder plates, the breastplate and the leg plates are on the left, the shaded sides on the right. THE STEEL HAS THE SAME DARK BATTERED BLUE-GREY "
    "AS IN FIGURES 1 AND 4, no paler and no bluer; the tabard is the same blue with the same ragged pale hem; no strap crosses the chest. THE HEAD IS PAINTED AS "
    "SHARP AS THE HEAD OF FIGURE 4 AND IN THE SAME HAND: the same thin dark outline round the helmet, the brow, the nose and the beard; the same hard small brush "
    "strokes in the steel, the brass, the lean lined face and the short grey beard; nothing soft, nothing blurred.\n\n"
    "EVERYTHING ELSE OF FIGURES 2 AND 3 STAYS EXACTLY AS IT IS IN IMAGE 1: the same place, the same height from the top of the helmet to the boots, the shoulders at "
    "the same height and as broad, the same stance with the boots where they are, the same arms and hands in the same places, THE HALBERD PLANTED UPRIGHT AT THE "
    "RIGHT SIDE OF THE FIGURE in the hand on the right, at the same place, as long as it is, its blade at the top turned the same way; THE BANNER AND ITS POLE AT THE "
    "LEFT SIDE OF THE FIGURE where they are, the same size, the banner flying toward the left. Do not swap the halberd and the banner. Do not mirror the figure. Only "
    "one halberd and only one banner in each figure. He is a tall, heavy man: his shoulders are broad and his head is small on them, just as in figure 4.\n\n"
    "Keep the hand-painted medieval fantasy game-sprite style of image 1 exactly: the same dark outline, the same chunky painterly brush texture, the same battered "
    "blue steel and brass, the same colours. Nothing is cut off by the picture's edge, and no figure touches another.\n\n"
    "Fully transparent background. No ground, no floor, no cast shadow, no dust, no sparks, no motion lines, no speed streaks, no swing trail, no glow, no sparkle stars, "
    "no breath cloud, no blood, no text, no letters, no numbers, no labels, no frames, no borders.\n\n"
    "COLOUR RULE: no magenta, pink, rose or crimson anywhere; warm glints are amber, orange or gold.")
TAKES['t1_p2bannerside.png'] = 'passed-in/p2-banner-side.png'
WHOLE['t1_p2bannerside.png'] = P2_BANNER_SIDE

# the second take, for the banner's strike alone (head-row.py, `p2-strike-turned`): the first take turned tell 2's head and left the strike's looking to our left.
# The head is turned BY CODE in the row (figure 2: its own head turned left for right and made larger; figure 3: tell 4's head laid on), and the tool is asked,
# in the words that mended Phase II's three heads, to mend the join alone.
P2_STRIKE_TURNED = swapped(P2_HEADS_MEND, [
    ("In FIGURE 1, the leftmost, he marches to the right, stooped, a tall halberd held low in both hands with its "
     "crescent blade low on the right, and a short pole with a ragged blue banner slung on his back. In FIGURE 2 he leans back in a wide stance with the halberd slanted "
     "upward in both hands, its blade high on the right, the banner pole still slung on his back. In FIGURE 3 he stands upright facing right, the halberd planted "
     "upright on the ground in one hand, his other hand reaching up over his shoulder to grip the banner pole behind him. In FIGURE 4, the rightmost, he stands "
     "upright with the halberd planted upright in one hand and his other arm thrust high, holding the blue banner with its white castle tower aloft, his head thrown "
     "back and his mouth wide open in a shout.",
     "In every figure a tall halberd stands planted upright on the ground at the right side of the figure, held in the hand on the right side of the picture, and a "
     "ragged blue banner with a white castle tower on a short pole is at the left side of the figure. In FIGURE 1, the leftmost, his arm on the left is thrust high "
     "and holds the banner aloft, his head turned to the right, his mouth wide open in a shout. In FIGURE 2 and in FIGURE 3, which show one and the same pose, he "
     "stands upright and holds the banner aloft in the same way; in figure 2 his head is thrown back, looking up to the right, the mouth wide open in a shout; in "
     "figure 3 his head is held up, looking to the right, shouting, like the head of figure 1. In FIGURE 4, the rightmost, he stands with the banner pole slung on "
     "his back."),
    ("FIGURES 2, 3 AND 4 ARE ROUGH PASTE-UPS OF THE HEAD ALONE. In figure 2 the helmeted head of figure 1 has been cut out and laid on the body. In figure 3 and in "
     "figure 4 the figure's own helmeted head has been cut out and laid back at its right size.",
     "FIGURES 2 AND 3 ARE ROUGH PASTE-UPS OF THE HEAD ALONE. In figure 2 the figure's own helmeted head has been cut out, turned to face the right and laid back at "
     "its right size. In figure 3 the helmeted head of figure 1 has been cut out and laid on the body."),
    ("FIGURE 1 STAYS EXACTLY AS IT IS IN IMAGE 1:", "FIGURES 1 AND 4 STAY EXACTLY AS THEY ARE IN IMAGE 1:"),
    ("FIGURES 2, 3 AND 4: paint each as one clean finished painting", "FIGURES 2 AND 3: paint each as one clean finished painting"),
    ("in figure 2 it is bowed a little, in side view facing right, the mouth shut and grim; in figure 3 it is held up, looking ahead to the right, the mouth a "
     "little open; in figure 4 it is thrown back with the mouth wide open in a shout, exactly as in image 1.",
     "in figure 2 it is thrown back, looking up toward the RIGHT side of the picture, the mouth wide open in a shout; in figure 3 it is held up, looking toward the "
     "RIGHT side of the picture, the mouth wide open in a shout; in both the nose and the beard point to the right and the black tuft sits at the back of the "
     "helmet on the LEFT, exactly as in image 1."),
    ("clean away the cut edges and the leftover bits round the head, so that outside the helmet and "
     "its tuft there is only empty transparent background, and paint a short neck that sits naturally inside the collar.",
     "clean away the cut edges and the leftover bits round the head, so that outside the helmet and "
     "its tuft there is only empty transparent background, paint a short neck that sits naturally inside the collar, and where the paste left a hole in the collar "
     "or in a shoulder plate beside the head, paint the collar and the shoulder plate whole again."),
    ("the same halberd at the same place, the same slant and the same length, the same banner and "
     "banner pole where they are.",
     "the same halberd planted upright at the right side of the figure, at the same place and the same length, the same banner and banner pole at the left side "
     "where they are. Do not swap the halberd and the banner. Do not mirror the figure."),
    ("the same colours, the same soft top-left light.", "the same colours."),
])
TAKES['t2_p2bannerside.png'] = 'passed-in/p2-strike-turned.png'
WHOLE['t2_p2bannerside.png'] = P2_STRIKE_TURNED


# THE OPEN RECOVERY'S GASP (row O1650 (1) of the list; the lead's kp21 of Dec 10, 2026, 4:45 AM MT; head-row.py, `p3-recopen-gasp`): the key's own raised head
# with the open mouth, as it was painted before the retake of Dec 5, laid back smaller BY CODE on the key as it lies, twice in one take (0.81 and 0.79). The
# words are those that mended this key's head on Dec 5, but for what the paste is and what the head does; each swap is checked to have found its line.
RECOPEN_GASP = swapped(RECOPEN_MEND_2, [
    ("FIGURES 2 AND 3 ARE A ROUGH PASTE-UP: the head of figure 1 has been cut out and laid on the body of figure 2 and on the body of figure 3.",
     "FIGURES 2 AND 3 ARE A ROUGH PASTE-UP: in each the figure's own head, raised, with the mouth open in a gasp for breath, has been cut out and laid back on "
     "the body at its right size."),
    ("do not turn his face toward the viewer: it stays in side view facing right.",
     "do not turn his face toward the viewer: it stays in side view facing right. HIS HEAD IS RAISED AND HIS MOUTH IS OPEN, exactly as pasted: the chin lifted, "
     "the lips parted in a gasp for breath with the teeth showing, the brow drawn; do not close his mouth and do not bow his head."),
    ("and paint a short neck that sits naturally inside the mail collar.",
     "paint a short neck that sits naturally inside the mail collar, and where the paste left a hole or a black patch in the collar or on the far shoulder "
     "beside the beard, paint the collar and the shoulder plate whole again."),
])
TAKES['t1_p3gasp.png'] = 'passed-in/p3-recopen-gasp.png'
WHOLE['t1_p3gasp.png'] = RECOPEN_GASP


def main():
    path = os.path.join(HERE, 'original', 'prompts.json')
    have = json.load(open(path)) if os.path.exists(path) else {}
    for name, text in WHOLE.items():
        if name in have:
            if have[name]['prompt'] != text:
                print(f'{name}: its take keeps the words that made it (make-prompts.py differs now)')
            continue
        have[name] = {'prompt': text, 'passedIn': TAKES[name], 'model': MODEL}
        print('written', name, len(text), 'chars')
    json.dump(have, open(path, 'w'), indent=1)


if __name__ == '__main__':
    main()
