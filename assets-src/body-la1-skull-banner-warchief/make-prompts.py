#!/usr/bin/env python3
"""The prompts of the Skull-Banner Warchief's pictures (`enemy_la1_skull_banner_warchief`, EN5-2), whole, by the
file each makes.

Run: python3 assets-src/body-la1-skull-banner-warchief/make-prompts.py     writes original/prompts.json

A prompt once used for a take is never changed; a later take is a new name here with what it asks more.
What each key shows is his card's: game-plan/boss-cards/LA1-borderland-keep.md, Skull-Banner Warchief (Warlord),
l.129 to l.154. No look take is made: his approved body stands (EN5-2, the middle figure of the approved sheet
EN5) and is passed in first on every take, as the Siege-Breaker Ogre's, the Brigand Quarrelmaster's and the
Powder-Badger's were.
THE STANDARD IS PAINTED APART (the card, l.133: "Painted apart: the standard (its own layer, planted or carried)"):
in the rules it is a body of its own (src/sim/boss/warlord.ts, `tend`; src/sim/boss/role.ts, `addPart`), so the
keys of his body hold no standard but where he carries it in before the rules have one (the entry).
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))

STANDARD = ("a tall straight wooden pole wrapped with leather bands, taller than he is, topped by a horned ox skull "
            "with two curved horns, with a short wooden crossbar just under the skull from which hangs a ragged "
            "teal cloth banner with broad cream-white diagonal stripes and a torn lower edge")

WHO = ("Image 1 is the character to draw, the Skull-Banner Warchief: a heavy, broad boar-man who walks upright on "
       "two legs, hunched forward. He has grey-brown bristly hide, a boar's head with a pink snout, two short white "
       "tusks, small red-orange eyes and pointed ears. He wears a great shaggy cream-white fur mantle over his "
       "shoulders and back, fastened on his chest with two round gold clasps; a dark coat of scale mail to the "
       "thighs with leather straps and gold studs; leather bracers; a broad belt with a square buckle; a ragged "
       "teal cloak with cream-white stripes that hangs behind him to his calves; fur-trimmed trousers and heavy "
       "brown leather boots. In his near-side hand, the hand on the viewer's side, he holds a curved steel "
       "scimitar with a broad notched blade and a brown grip. In his far-side hand he holds his standard upright "
       f"in front of him: {STANDARD}. Image 2 is the approved style sheet he comes from (he is the middle figure): "
       "match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky "
       "painterly brush texture, the same colours and the same soft top-left light.")


def sheet(count, what='full-body figures of this one same character'):
    return (f"Draw one wide landscape sprite sheet (16:9) holding exactly {count} {what} in a single horizontal "
            "row, evenly spaced, with wide clear empty space between them so that no figure touches or overlaps "
            "another and nothing touches the edge of the sheet. Every figure of him is the same boar-man at the "
            "same scale, with the same fur mantle, gold clasps, scale mail, bracers, belt, teal striped cloak, "
            "trousers and boots and the same colours as image 1, facing right in the same three-quarter side view "
            "as image 1, with the boots of every figure resting on the same invisible horizontal ground line. "
            "Fully transparent background. No ground, no floor, no cast shadow, no dust, no smoke, no motion "
            "lines, no speed lines, no sound lines, no glow, no sparks, no blood, no text, no letters, no numbers, "
            "no labels, no frames, no borders, no extra characters.")


FIRST = ("1. The exact pose of image 1, copied unchanged (the reference pose): striding to the right, hunched "
         "forward, the scimitar held low in the near-side hand with its blade pointing forward, the standard held "
         "upright in the far-side hand in front of him, its skull high above his head.")

BARE = ("ONLY FIGURE 1 HAS THE STANDARD. In every other figure he does NOT carry it: no pole, no skull, no "
        "crossbar and no banner appear anywhere in those figures, and his far-side hand is bare and empty. He "
        "keeps the scimitar in his near-side hand in every figure unless a figure says otherwise.")

GEAR = ("The gear, in every figure: the fur mantle, the two gold clasps, the scale mail, the bracers, the belt, "
        "the teal striped cloak, the trousers and the boots do not change from figure to figure. The scimitar is "
        "always the same curved notched blade of image 1 and exactly its size. Nothing carries a mark, a sign or "
        "a letter.")

GEAR_STD = (GEAR + " The standard is always exactly the standard of image 1 and exactly its size: the same pole, "
            "the same horned ox skull, one crossbar, one teal banner with cream-white stripes; it never grows, "
            "shrinks or changes shape.")

SCALE = ("One scale: his head, his tusks, his hands, his boots and his fur mantle are exactly the same size in "
         "every figure as in figure 1; he is never drawn larger or smaller from figure to figure.")

MOVE = ("The figures, left to right:\n" + FIRST + "\n"
        "Figures 2 to 5 are the four keys of his slow heavy pacing walk toward the right, WITHOUT the standard. He "
        "stays hunched forward as in image 1; the near-side hand carries the scimitar low at his side, the blade "
        "pointing forward and down; the far-side arm hangs and swings a little, its hand a loose empty fist. The "
        "cloak sways behind him. The top of his fur mantle stays at almost the same height in all four.\n"
        "2. Contact A: the leg on the viewer's side is the front leg, its boot planted out to the right, heel "
        "down; the far-side leg trails behind to the left, its heel lifted; the far-side arm swings forward.\n"
        "3. Passing A: he stands on the leg of the viewer's side, directly under the body; the far-side leg is "
        "lifted and bent, passing beside it, its boot off the ground. The feet are close together.\n"
        "4. Contact B, the opposite of figure 2: the leg on the viewer's side has stayed behind and is now the "
        "trailing leg, stretched back to the LEFT with its heel lifted; the far-side leg is planted in front, to "
        "the RIGHT, and of it only the shin and a darker boot show past the near thigh; the far-side arm swings "
        "back.\n"
        "5. Passing B: he stands on the far-side leg under the body; the leg of the viewer's side is lifted in "
        "front of him, the knee raised and bent, its boot clear off the ground.\n"
        "The stride of figures 2 and 4 is equally wide: a short, heavy step and not a lunge.")

REST = ("The figures, left to right:\n" + FIRST + "\n"
        "Figures 2 to 4 are his resting stance between attacks, and figure 5 is his pause to catch his breath, "
        "all WITHOUT the standard. In figures 2, 3 and 4 he stands with both boots apart, hunched as in image 1, "
        "as tall as figure 1.\n"
        "2. Rest one: standing guard, facing right, the scimitar held low in the near-side hand, its blade "
        "pointing forward and down; the far-side hand an empty fist resting on his belt; he glares to the right.\n"
        "3. Rest two: he taps the scimitar on his boot: he has lifted his front boot a little, toe up, and taps "
        "the flat of the scimitar's blade against its side, looking down at it, bored; the far-side fist on his "
        "belt.\n"
        "4. Rest three: he looks over his guards: his body still faces right but his head is turned back over "
        "his near shoulder to look behind him to the left, the chin lifted, the scimitar resting flat on his "
        "near shoulder; the far-side fist on his belt.\n"
        "5. The pause: worn out, he leans on his scimitar: the scimitar stands point down on the ground line a "
        "short step in front of his boots, to the right, and BOTH of his hands rest one over the other on top "
        "of its grip; he is bent far forward over it, his back rounded, his head bowed low between his "
        "shoulders so that the top of his mantle is lower than in figure 1, his eyes half closed, his mouth "
        "hanging open, panting, a thread of drool hanging from his tusks.")

ENTRY = ("The figures, left to right:\n" + FIRST + "\n"
         "Figures 2 to 5 are the four keys of his arrival, in order. In ALL of them he carries the standard.\n"
         "2. The standard comes first: he marches to the right with the standard thrust straight up as high as "
         "his far-side arm can reach, the arm fully stretched above his head, so that the skull and the banner "
         "ride far above him; his head is lowered under it, the scimitar low at his side.\n"
         "3. He strides through: a long proud stride to the right, the chest out, the head up, the standard held "
         "high and upright in the far-side hand with its foot off the ground at the height of his knee, the "
         "banner streaming back to the left; the scimitar held forward in the near-side hand.\n"
         "4. He plants the standard with a stamp: the pole stands exactly upright with its foot on the ground "
         "line directly in front of the toes of his boots, gripped in the far-side hand at the height of his "
         "chest; his front boot is lifted high, the knee bent, about to stamp down beside the pole; the "
         "scimitar is drawn back low; he scowls.\n"
         "5. He raises the scimitar and snarls: the pole still stands exactly upright with its foot on the "
         "ground line directly in front of the toes of his boots, gripped in the far-side hand at the height of "
         "his chest; both boots are planted wide; the near-side arm thrusts the scimitar straight up above his "
         "head; his head is thrown forward in a snarl, the mouth wide open, the tusks bared.")

FLINCH = ("The figures, left to right:\n" + FIRST + "\n"
          "Figures 2 to 4 are the three keys of his recoil as he is knocked back, and figure 5 is the first key "
          "of his fall, all WITHOUT the standard.\n"
          "2. He staggers back: knocked backward toward the left, the upper body thrown back, the rear boot "
          "sliding back to the left with its heel down, the front boot lifting off the ground, both arms flung "
          "out for balance, the scimitar swung up and out in the near-side hand, the eyes wide, the teeth "
          "gritted.\n"
          "3. The mantle flies up: still leaning back, the head ducked and turned away, the eyes squeezed shut; "
          "the whole fur mantle has flown up off his shoulders and stands up behind his head and neck like a "
          "ruff, and the teal cloak has flown up behind him; the far-side forearm is raised in front of his "
          "face to shield it.\n"
          "4. He plants his boots: upright again, both boots planted wide and flat on the ground line, the "
          "knees bent, the shoulders squared, the mantle settled back on his shoulders, the scimitar brought "
          "back in front of him across his body, the far-side fist clenched; he glowers to the right from "
          "under his brow.\n"
          "5. The scimitar drops: he sways where he stands, the knees sagging, the head rolled back, the eyes "
          "half shut, the mouth open; the near-side hand has opened and the scimitar is slipping out of it, "
          "hanging point down just below the open fingers; the far-side hand is pressed to the gold clasps on "
          "his chest.")

DEATH = ("The figures, left to right:\n" + FIRST + "\n"
         "Figures 2 and 3 are the last two keys of his fall, WITHOUT the standard and with more empty space "
         "between the figures than usual.\n"
         "2. He sinks to his knees: both knees on the ground line, the body sagging forward, the head hanging, "
         "the eyes shut, the far-side arm reaching forward and up with its open hand grasping at the empty air, "
         "the near-side arm hanging limp with its hand open and empty; the scimitar lies flat on the ground "
         "line beside his knee.\n"
         "3. He lies fallen: he lies still on his side along the ground line, his head toward the right, the "
         "eyes shut, the fur mantle and the teal cloak spread over him and on the ground, one arm stretched out "
         "in front of his head with the hand open; the scimitar lies flat on the ground line beside him. The "
         "whole figure is low and long: no part of him rises higher than the knee of figure 1.")

GEAR_DEATH = GEAR + " No blood, no wound."

CALL_TELL = ("The figures, left to right:\n" + FIRST + "\n"
             "Figures 2 to 5 are the keys of his call to arms, in order, all WITHOUT the standard.\n"
             "2. The stamp: he stands upright facing right, the far-side fist clenched in front of his chest at "
             "arm's length as if gripping an upright post that is not drawn, and his front boot lifted high, "
             "the knee bent, about to stamp down; the scimitar low at his side; he scowls.\n"
             "3. He raises the scimitar high: both boots planted wide, the far-side fist still clenched in "
             "front of his chest, the near-side arm thrusting the scimitar straight up above his head, the "
             "blade vertical; his chin lifts.\n"
             "4. The horn blast: the same stance with the scimitar still straight up above his head, the head "
             "thrown back and the mouth wide open in a long bellowing call, the tusks bared, the chest "
             "swelled, the eyes shut.\n"
             "5. He points: the near-side arm is brought down and stretched straight out in front of him to "
             "the right at shoulder height, the scimitar a straight continuation of the arm, pointing level at "
             "a far spot to the right; he leans into it, the far-side fist drawn back to his hip, the eyes "
             "fixed along the blade.")

CALL_REC = ("The figures, left to right:\n" + FIRST + "\n"
            "Figures 2 to 5 are further keys of his, in order, all WITHOUT the standard.\n"
            "2. He lowers the scimitar: standing upright, the near-side arm coming down, the scimitar held low "
            "in front of him with its point toward the ground, the shoulders dropping, a satisfied grunt, the "
            "far-side fist on his belt.\n"
            "3. He points it at his foe: the scimitar raised again at half height and pointed to the right with "
            "a bent arm, the blade tilted up, a threat; his head lowered, glaring along it, the lips curled off "
            "the tusks.\n"
            "4. He steps back: one step backward toward the left, the rear boot reaching back, the front boot "
            "still flat, the body upright and still facing right, the scimitar held ready in front of him, the "
            "far-side arm out a little for balance.\n"
            "5. He lunges away at a run: a long low running lunge to the right, the body thrown far forward, "
            "the front knee bent deep, the rear leg stretched out behind with only its toe on the ground line, "
            "BOTH arms stretched out in front of him to the right with both hands open and empty, reaching; "
            "the scimitar is NOT in his hand: it is thrust through his belt at his near hip, its grip up and "
            "its blade pointing down and back behind him.")

ROAR_TELL = ("The figures, left to right:\n" + FIRST + "\n"
             "Figures 2 to 5 are the keys of his rallying roar, in order, all WITHOUT the standard.\n"
             "2. He throws his head back: standing with both boots planted wide, the knees a little bent, the "
             "head thrown far back so that the snout points up to the sky, the mouth still shut, the arms "
             "drawn back and down at his sides, the scimitar low.\n"
             "3. The chest swells: the same stance, drawing a great breath: the chest and belly swelled far "
             "out under the scale mail, the shoulders and the mantle lifted, the head still back, the nostrils "
             "flared, the far-side fist rising.\n"
             "4. The fist overhead: the far-side arm is thrust straight up above his head, the fist clenched "
             "as if gripping a post that is not drawn, the whole body stretched up under it, the head back, "
             "the mouth opening; the scimitar held out low to the side.\n"
             "5. The roar: he leans forward into a huge roar to the right, the mouth as wide open as it goes, "
             "the tusks bared, the eyes squeezed shut, the neck stretched forward, the far-side fist still "
             "raised above his head, the near-side arm flung back with the scimitar, the cloak blown back.")

ROAR_REC = ("The figures, left to right:\n" + FIRST + "\n"
            "Figures 2 to 5 are further keys of his, in order, all WITHOUT the standard.\n"
            "2. The slam down: he has driven his far-side fist straight down in front of him, the arm straight, "
            "the fist at the height of his knee as if ramming a post that is not drawn into the ground; the "
            "knees bent deep, the body dropped low, the head down, the mantle bouncing up.\n"
            "3. He snorts: straightening, the head lowered and shaken, the snout wrinkled, the mouth shut, the "
            "shoulders hunched, the far-side fist clenched in front of his chest, the scimitar low.\n"
            "4. He turns to his foe: upright and squared to the right, the head up, the scimitar brought up "
            "ready across his body, the far-side fist at his belt, the eyes narrowed.\n"
            "5. The heave begins: he is bent double, facing right, the knees bent deep, the back rounded, BOTH "
            "arms reaching straight down in front of his boots with both hands closed as if gripping a heavy "
            "post that lies on the ground and is not drawn; the head down, the teeth gritted with effort; the "
            "scimitar is NOT in his hand: it is thrust through his belt at his near hip, its grip up and its "
            "blade pointing down and back.")

REAVE_TELL = ("The figures, left to right:\n" + FIRST + "\n"
              "Figures 2 to 5 are the keys of his great sweeping cut, in order, all WITHOUT the standard.\n"
              "2. He draws the scimitar back: the near-side arm carries the scimitar across the front of his "
              "body to his far hip, the blade pointing back to the left behind him, the shoulders turning "
              "away from the viewer, the head still facing right.\n"
              "3. He crouches: the knees bend deep, the body sinks and coils, the scimitar still held back at "
              "the far hip with both hands now on its grip, the head low, the eyes fixed to the right.\n"
              "4. Coiled, held: the deepest crouch, the body wound up as far as it goes, the scimitar drawn "
              "back furthest behind his far hip with its blade pointing left, the far-side arm thrown back "
              "behind him, the front boot sliding forward to the right, the tusks bared.\n"
              "5. The sweep: he has cut across from left to right: a long low lunge to the right, the front "
              "knee bent deep, the near-side arm fully stretched out to the right at chest height with the "
              "scimitar level, its blade flat and horizontal at the far right end of the swing; the far-side "
              "arm flung back; the cloak and the mantle swung round with the turn.")

REAVE_REC = ("The figures, left to right:\n" + FIRST + "\n"
             "Figures 2 to 5 are further keys of his, in order, all WITHOUT the standard.\n"
             "2. Blade low and wide: after the cut, still in the long low lunge to the right, the near-side arm "
             "has carried the scimitar on past him and holds it low and far out to the side, the blade's point "
             "near the ground line, the body bent forward and open, the head down, off balance.\n"
             "3. He straightens: drawing the front boot back, the body rising upright, the scimitar brought "
             "back in front of him, the far-side arm out for balance, a heavy breath.\n"
             "4. He steps back: one step backward toward the left, the rear boot reaching back, the body "
             "upright and still facing right, the scimitar held low and ready in front of him, the head up.\n"
             "5. The heave: he stands with his knees bent and his back straight, leaning back, BOTH hands "
             "closed one above the other in front of his chest as if gripping an upright heavy post that is "
             "not drawn and pushing it up, the elbows bent, the arms straining, the head thrown back, the "
             "teeth gritted; the scimitar is NOT in his hand: it is thrust through his belt at his near hip, "
             "its grip up and its blade pointing down and back.")

THE_STANDARD = ("The figures, left to right:\n" + FIRST + "\n"
                "Figures 2 to 5 show THE STANDARD ALONE, without him: no character, no hand, no arm in them. It "
                "is exactly the standard of figure 1 at exactly its size: the same pole with its leather bands, "
                "the same horned ox skull, the same one crossbar, the same teal banner with cream-white "
                "diagonal stripes and a torn lower edge.\n"
                "2. Planted: the standard stands alone, exactly upright, the foot of its pole on the ground "
                "line, the banner hanging straight down and still, the skull's jaw shut.\n"
                "3. Planted, the banner stirring: the same standard standing exactly upright in the same way, "
                "the banner's lower half lifted a little to the left in a soft wave, the skull's lower jaw "
                "hanging a little open.\n"
                "4. Planted, the banner rippling: the same standard standing exactly upright in the same way, "
                "the banner blown out further to the left in two soft folds, the skull's lower jaw shut "
                "again.\n"
                "5. Toppled: the same standard lying flat along the ground line, its foot to the left and its "
                "skull to the right, the pole level on the ground, the skull resting on one horn, the banner "
                "spread flat on the ground under the crossbar. The whole of it is low and long.")

GEAR_PIECE = ("The standard, in every figure: one pole, one skull, one crossbar, one banner, the same length and "
              "the same colours as in figure 1. Nothing carries a mark, a sign or a letter. No blood.")

SCALE_PIECE = ("One scale: the pole is exactly as long, the skull exactly as large and the banner exactly as "
               "wide in figures 2 to 5 as in figure 1.")

PROMPTS = {
    't1_move.png': '\n\n'.join([WHO, sheet(5), MOVE, BARE, GEAR, SCALE]),
    't1_rest.png': '\n\n'.join([WHO, sheet(5), REST, BARE, GEAR, SCALE]),
    't1_entry.png': '\n\n'.join([WHO, sheet(5), ENTRY, GEAR_STD, SCALE]),
    't1_flinch.png': '\n\n'.join([WHO, sheet(5), FLINCH, BARE, GEAR, SCALE]),
    't1_death.png': '\n\n'.join([WHO, sheet(3), DEATH, BARE, GEAR_DEATH, SCALE]),
    't1_calltell.png': '\n\n'.join([WHO, sheet(5), CALL_TELL, BARE, GEAR, SCALE]),
    't1_callrec.png': '\n\n'.join([WHO, sheet(5), CALL_REC, BARE, GEAR, SCALE]),
    't1_roartell.png': '\n\n'.join([WHO, sheet(5), ROAR_TELL, BARE, GEAR, SCALE]),
    't1_roarrec.png': '\n\n'.join([WHO, sheet(5), ROAR_REC, BARE, GEAR, SCALE]),
    't1_reavetell.png': '\n\n'.join([WHO, sheet(5), REAVE_TELL, BARE, GEAR, SCALE]),
    't1_reaverec.png': '\n\n'.join([WHO, sheet(5), REAVE_REC, BARE, GEAR, SCALE]),
    't1_standard.png': '\n\n'.join([WHO, sheet(5, 'figures: the character once, and then his standard four times'), THE_STANDARD, GEAR_PIECE, SCALE_PIECE]),
}

# ---------------------------------------------------------------------------------------------------------------
# HIS STRONGER FORM (the card, l.131: "Stronger form EN10-2, drawn: the standard with three crossbars and three
# banners one above the other"; l.153: "the three-tier standard with three banners (EN10-2, drawn). Added attack
# W4 Muster Line ... The taller standard is a larger target"). His body is the plain form's (EN10-2 draws the same
# boar-man): only what holds the standard is painted anew, and the Muster Line's keys. In these takes image 1 is
# the approved EN10-2 and image 2 the approved sheet EN10 whole. The FIRST take of the standard alone was given a
# third picture, a WORKING sheet of the plain standard, for how such a sheet is built: it copied that sheet's one
# banner, so no later take is given a working picture (its prompt is kept as it was asked, `t1_dreadstandard.png`).
STANDARD3 = ("a very tall straight wooden pole wrapped with leather bands and brass rings, much taller than he is, "
             "topped by a horned ox skull with two curved horns, with THREE short wooden crossbars with brass end "
             "caps one above the other under the skull, and from each crossbar a ragged teal cloth banner with broad "
             "cream-white diagonal stripes, the three banners hanging one above the other and each overlapping the "
             "top of the one below, the lowest banner the longest with a torn pointed lower edge")

WHO3 = WHO.replace(STANDARD, STANDARD3).replace(
    "Image 1 is the character to draw, the Skull-Banner Warchief:",
    "Image 1 is the character to draw, the Skull-Banner Warchief in his stronger form with his three-banner standard:")
assert WHO3 != WHO and STANDARD3 in WHO3

WORKING = ("Image 3 is an earlier working sheet of this same character with his OLD standard of one banner. Use "
           "image 3 ONLY to see how such a sheet is laid out and how large the figures stand on it. Do NOT copy its "
           "standard: the standard to draw is the three-banner standard of image 1, with its three crossbars and "
           "three banners, in every figure that holds a standard.")

FIRST3 = ("1. The exact pose of image 1, copied unchanged (the reference pose): striding to the right, hunched "
          "forward, the scimitar held low in the near-side hand with its blade pointing forward, the three-banner "
          "standard held upright in the far-side hand in front of him, its skull high above his head.")

GEAR_STD3 = (GEAR + " The standard is always exactly the three-banner standard of image 1 and exactly its size: the "
             "same pole, the same horned ox skull, exactly three crossbars and exactly three teal banners with "
             "cream-white stripes; it never grows, shrinks, bends or changes shape, and it never loses or gains a "
             "crossbar or a banner.")

ENTRY3 = ENTRY.replace(FIRST, FIRST3)
assert ENTRY3 != ENTRY

THE_STANDARD3 = ("The figures, left to right:\n" + FIRST3 + "\n"
                 "Figures 2 to 5 show THE STANDARD ALONE, without him: no character, no hand, no arm in them. It "
                 "is exactly the three-banner standard of figure 1 at exactly its size: the same pole with its "
                 "leather bands and brass rings, the same horned ox skull, the same three crossbars, the same three "
                 "teal banners with cream-white diagonal stripes, the lowest with its torn pointed lower edge.\n"
                 "2. Planted: the standard stands alone, exactly upright, the foot of its pole on the ground "
                 "line, all three banners hanging straight down and still, the skull's jaw shut.\n"
                 "3. Planted, the banners stirring: the same standard standing exactly upright in the same way, "
                 "the lower half of each banner lifted a little to the left in a soft wave, the skull's lower jaw "
                 "hanging a little open.\n"
                 "4. Planted, the banners rippling: the same standard standing exactly upright in the same way, "
                 "all three banners blown out further to the left in two soft folds, the skull's lower jaw shut "
                 "again.\n"
                 "5. Toppled: the same standard lying flat along the ground line, its foot to the left and its "
                 "skull to the right, the pole level on the ground, the skull resting on one horn, the three "
                 "crossbars standing across the pole and the three banners spread flat on the ground under them. "
                 "The whole of it is low and long.")

GEAR_PIECE3 = ("The standard, in every figure: one pole, one skull, three crossbars, three banners, the same length "
               "and the same colours as in figure 1. Nothing carries a mark, a sign or a letter. No blood.")

SCALE_PIECE3 = ("One scale: the pole is exactly as long, the skull exactly as large and each banner exactly as "
                "wide in figures 2 to 5 as in figure 1.")

BOTH_HANDS = ("In figures 2 and after he holds the three-banner standard in BOTH hands and the scimitar is NOT in "
              "his hand: it is thrust through his belt at his near hip, its grip up and its blade pointing down and "
              "back behind him.")

MUSTER_A = ("The figures, left to right:\n" + FIRST3 + "\n"
            "Figures 2 and 3 are the first two keys of his muster, in order: he swings the whole standard like a "
            "great signal staff. Leave very wide empty space around each of them.\n"
            "2. He raises the standard high: standing with both boots planted wide, facing right, he lifts the "
            "standard straight up with both hands, the hands gripping the pole one above the other at the height "
            "of his face, the foot of the pole lifted off the ground to the height of his belt, the pole exactly "
            "upright, the skull and the three banners riding far above his head, the banners hanging straight; "
            "his head is tilted up toward it, the mouth shut.\n"
            "3. He swings it back: the same grip with both hands, the body twisted and leaning back to the left, "
            "the pole tilted far back over his rear shoulder so that the skull points up and back to the left, "
            "about halfway between upright and level, the foot of the pole forward and low in front of his belt, "
            "the three banners streaming forward to the right from the swing; the front knee bent, the weight "
            "on the rear boot; he glares to the right, the tusks bared.")

MUSTER_B = ("The figures, left to right:\n" + FIRST3 + "\n"
            "Figures 2 to 4 are the last keys of his muster, in order: he swings the whole standard down like a "
            "great signal staff and points with it along the ground to the right. Leave very wide empty space "
            "around each of them; they are long figures.\n"
            "2. He swings it down: a long step forward to the right, both hands gripping the pole near its foot "
            "at the height of his chest, the pole coming down forward, tilted to the right about halfway between "
            "upright and level, the skull high in front of him to the right, the three banners streaming up and "
            "back to the left from the swing; his back bent into it.\n"
            "3. Held pointing: he stands in a deep wide lunge to the right, both hands gripping the pole near its "
            "foot against his near hip, the whole pole stretched out exactly level in front of him to the right at "
            "the height of his belt, the skull at the far right end pointing away to the right, the three banners "
            "hanging straight down from their crossbars along the pole; his head low behind the pole, the eyes "
            "fixed along it, the mouth shut. He is perfectly still.\n"
            "4. The command: the same deep lunge and the same level pole pointing to the right, thrust a hand's "
            "breadth further forward, the banners swung a little forward; his head thrown up and the mouth wide "
            "open in a bellowed command, the tusks bared, the mantle lifted.")

RIGID = ("THE STANDARD IS ONE RIGID PIECE. In figures 2 and 3 it is exactly the standard of figure 1 turned a quarter "
         "turn as a whole, like a picture laid on its side: the pole exactly as long as in figure 1, lying exactly "
         "level; the skull at the far right end; the three crossbars now standing upright across the level pole, "
         "evenly spaced along its right half as they are spaced along its top half in figure 1; the three banners "
         "streaming back to the left along the pole toward his hands, flat and long, each as long as in figure 1. "
         "The pole is NOT shortened, NOT bent and NOT seen end-on: from his hands to the skull it is longer than he "
         "is tall. Figures 2 and 3 are therefore very wide.")

MUSTER_C = ("The figures, left to right:\n" + FIRST3 + "\n"
            "Figures 2 and 3 are the last two keys of his muster, in order: he has swung the whole standard down "
            "like a great signal staff and points with it along the ground to the right. Leave very wide empty "
            "space around each of them; they are long figures.\n"
            "2. Held pointing: he stands in a deep wide lunge to the right, both hands gripping the pole near its "
            "foot against his near hip, the whole pole stretched out exactly level in front of him to the right at "
            "the height of his belt, the skull at the far right end pointing away to the right, the three banners "
            "streaming back to the left along the pole toward his hands; his head low behind the pole, the eyes "
            "fixed along it, the mouth shut. He is perfectly still.\n"
            "3. The command: the same deep lunge and the same level pole pointing to the right, thrust a hand's "
            "breadth further forward, the banners lifted a little; his head thrown up and the mouth wide open in "
            "a bellowed command, the tusks bared, the mantle lifted.")

THREE = ("Count them in image 1 before you draw: THREE crossbars and THREE banners on the one pole, one above the "
         "other, under the one skull. A standard with one crossbar or one banner is wrong.")

# The first take of the arrival drew the standard a fifth longer than figure 1 holds it (MEASURED on the cut keys:
# planted in his hand it stood 1,039 px by a body of 512, the standard alone of `t2_dreadstandard.png` 872), so
# the standard would shrink as he lets go of it. The second take is asked the length in words of the body.
LENGTH3 = ("THE LENGTH OF THE STANDARD is the same in all five figures and is that of image 1: from the tip of the "
           "skull's horns to the foot of the pole it is one and two thirds times as tall as he stands, no more. When "
           "its foot rests on the ground beside his boots, the lowest banner's point hangs level with his "
           "shoulder and the skull stands above his head by two thirds of his own height, exactly as in image 1. "
           "Do NOT lengthen the pole in figures 2 to 5: where he lifts it, the whole standard rises and its foot "
           "leaves the ground; the pole below the lowest crossbar stays as short as in figure 1.")

# The first take of the levelled keys held three figures on one sheet, and the two levelled ones were drawn with a
# standard far shorter than the standard he plants (MEASURED on the cut keys: the level standard's skull about half
# as wide as the upright one's): three figures, two of them as long as he is tall and half again, do not fit a
# sheet. The second takes hold TWO figures a sheet, the scale figure and one levelled key, and are told the room.
TWO_WIDE = ("THE ROOM ON THE SHEET: figure 1 stands at the far left and takes the left quarter of the sheet; with its "
            "standard it is about two thirds as tall as the sheet. Figure 2 takes all the rest of the sheet, the "
            "right three quarters: it is one very wide, low figure, more than twice as wide as it is tall.")

RIGID2 = ("THE STANDARD IS ONE RIGID PIECE. In figure 2 it is exactly the standard of figure 1 turned a quarter turn "
          "as a whole, like a picture laid on its side, and it is exactly as LARGE as in figure 1: the pole exactly "
          "as long as in figure 1, lying exactly level; the horned ox skull at the far right end, exactly as large as "
          "the skull of figure 1, larger than his own head; the three crossbars now standing upright across the "
          "level pole, each as long as in figure 1, evenly spaced along its right half as they are spaced along its "
          "top half in figure 1; the three banners streaming back to the left along the pole toward his hands, flat "
          "and long, each as long and as wide as in figure 1. The pole is NOT shortened, NOT bent and NOT seen "
          "end-on. Measure it against figure 1: from his hands to the tip of the skull's horns the level standard "
          "is one and a half times as long as he stands tall in figure 1.")

MUSTER_HELD = ("The figures, left to right:\n" + FIRST3 + "\n"
               "Figure 2 is the last key of his muster: he has swung the whole standard down like a great signal "
               "staff and points with it along the ground to the right.\n"
               "2. Held pointing: he stands in a deep wide lunge to the right, both hands gripping the pole near its "
               "foot against his near hip, the whole pole stretched out exactly level in front of him to the right at "
               "the height of his belt, the skull at the far right end pointing away to the right, the three banners "
               "streaming back to the left along the pole toward his hands; his head low behind the pole, the eyes "
               "fixed along it, the mouth shut. He is perfectly still.")

MUSTER_COMMAND = ("The figures, left to right:\n" + FIRST3 + "\n"
                  "Figure 2 is the strike of his muster: he has swung the whole standard down like a great signal "
                  "staff, points with it along the ground to the right and bellows the command.\n"
                  "2. The command: he stands in a deep wide lunge to the right, both hands gripping the pole near "
                  "its foot against his near hip, the whole pole stretched out exactly level in front of him to the "
                  "right at the height of his belt and thrust forward, the skull at the far right end pointing away "
                  "to the right, the three banners streaming back to the left along the pole toward his hands, "
                  "lifted a little; his head thrown up and the mouth wide open in a bellowed command, the tusks "
                  "bared, the mantle lifted.")

# The first take of the command alone (`t1_musterd.png`) drew him larger in figure 2 than in figure 1 and the level
# standard with two crossbars. The second is shown the levelled key already cut (`t2_musterc.png`, a WORKING picture
# of this folder, laid on white: passed-in/working-t2_musterc.png) and asked for that same figure with the head
# thrown up, so that the tell's last key and the strike's hold one standard.
BEFORE = ("Image 3 is a working sheet already drawn for this same muster: its figure 2 is the key BEFORE the one you "
          "draw now, the same character held pointing with his level three-banner standard, the mouth shut. Your "
          "sheet is laid out exactly as image 3, and your figure 2 is THE SAME FIGURE as figure 2 of image 3: the "
          "same deep lunge, the same boots on the same ground, the same body at the same size, the same grip, the "
          "same level standard at the same size with its skull, its three crossbars and its three banners, the "
          "scimitar in his belt in the same way. Only what the list below names is changed.")

MUSTER_COMMAND2 = ("The figures, left to right:\n" + FIRST3 + "\n"
                   "Figure 2 is the strike of his muster: he points the whole standard along the ground to the right "
                   "and bellows the command.\n"
                   "2. The command: figure 2 of image 3, changed only in this: his head is thrown up and back, the "
                   "snout lifted, the mouth wide open in a bellowed command, the tusks bared; the fur mantle is "
                   "lifted and bristling on his shoulders; the level pole is thrust a hand's breadth further forward "
                   "to the right; the three banners are lifted a little by the thrust.")

MARGIN = ("Keep a clear empty margin all round: the horns of the level standard's skull end well inside the right "
          "edge of the sheet and his cloak well inside the left edge; if the figures do not fit, draw both figures a "
          "little smaller, never one of them alone.")

BOTH_HANDS2 = BOTH_HANDS.replace("In figures 2 and after he", "In figure 2 he")
assert BOTH_HANDS2 != BOTH_HANDS

DREAD_PROMPTS = {
    't1_dreadstandard.png': '\n\n'.join([WHO3, WORKING, sheet(5, 'figures: the character once, and then his standard four times'), THE_STANDARD3, GEAR_PIECE3, SCALE_PIECE3]),
    't2_dreadstandard.png': '\n\n'.join([WHO3, sheet(5, 'figures: the character once, and then his standard four times'), THE_STANDARD3, GEAR_PIECE3, THREE, SCALE_PIECE3]),
    't1_dreadentry.png': '\n\n'.join([WHO3, sheet(5), ENTRY3, GEAR_STD3, THREE, SCALE]),
    't2_dreadentry.png': '\n\n'.join([WHO3, sheet(5), ENTRY3, GEAR_STD3, LENGTH3, THREE, SCALE]),
    't1_mustera.png': '\n\n'.join([WHO3, sheet(3), MUSTER_A, BOTH_HANDS, GEAR_STD3, THREE, SCALE]),
    't1_musterb.png': '\n\n'.join([WHO3, sheet(4), MUSTER_B, BOTH_HANDS, GEAR_STD3, THREE, SCALE]),
    't1_musterc.png': '\n\n'.join([WHO3, sheet(3), MUSTER_C, BOTH_HANDS, RIGID, GEAR_STD3, THREE, SCALE]),
    't2_musterc.png': '\n\n'.join([WHO3, sheet(2), TWO_WIDE, MUSTER_HELD, BOTH_HANDS2, RIGID2, GEAR_STD3, THREE, SCALE]),
    't1_musterd.png': '\n\n'.join([WHO3, sheet(2), TWO_WIDE, MUSTER_COMMAND, BOTH_HANDS2, RIGID2, GEAR_STD3, THREE, SCALE]),
    't2_musterd.png': '\n\n'.join([WHO3, BEFORE, sheet(2), TWO_WIDE, MUSTER_COMMAND2, BOTH_HANDS2, RIGID2, GEAR_STD3, THREE, SCALE, MARGIN]),
}

PLAIN = len(PROMPTS)
PROMPTS.update(DREAD_PROMPTS)

# ---------------------------------------------------------------------------------------------------------------
# THE TOPPLED STANDARD PAINTED AT THE LENGTH IT STANDS (the lead's word of Dec 6, 2026, 2:47 PM MT). On the sheet
# `t1_standard.png` the tool painted the toppled standard shorter than the planted one stands (454 px from its foot
# to its far end against 621 px tall, MEASURED), so the key cut of it at the planted length has a thicker shaft and
# a larger cloth. This take asks for two figures only, the planted one for the size and the toppled one with the
# width of the sheet to lie in. Its pictures passed in are cuts of the WORKING sheet `t1_standard.png` (the planted
# figure and the toppled one, `assets-src/body-la1-warchief-standard/cut-working.py`) and the approved sheet EN5:
# the standard to match is the one the game already draws planted.

STANDARD_ALONE = STANDARD.replace(', taller than he is,', ',')
assert STANDARD_ALONE != STANDARD

WHO_LYING = ("Image 1 is the object to draw, the standard of the Skull-Banner Warchief, standing planted in the "
             f"ground: {STANDARD_ALONE}; the pole has a gold cap at its foot and the crossbar has gold ends. Image 2 is the "
             "approved style sheet it comes from (the middle figure of it carries this standard): match its "
             "hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky "
             "painterly brush texture, the same colours and the same soft top-left light. Image 3 shows the same "
             "standard toppled and lying on the ground: use image 3 only for HOW it lies (the pole level, its foot "
             "to the left, the skull at the right end resting on one horn, the crossbar standing across the pole "
             "just before the skull, the banner spread flat on the ground along the pole). In image 3 it is drawn "
             "too small and too short: do not copy its size.")

SHEET_LYING = ("Draw one wide landscape sprite sheet (16:9) holding exactly 2 figures of this one standard and "
               "nothing else: at the far left the standard planted, and to the right of it the same standard "
               "toppled, with clear empty space between them so that they do not touch or overlap and nothing "
               "touches the edge of the sheet. There is no character, no hand and no arm anywhere. Both figures rest "
               "on the same invisible horizontal ground line near the bottom of the sheet. Fully transparent "
               "background. No ground, no floor, no cast shadow, no dust, no smoke, no motion lines, no speed lines, "
               "no sound lines, no glow, no sparks, no blood, no text, no letters, no numbers, no labels, no frames, "
               "no borders, no extra objects.")

THE_LYING = ("The figures, left to right:\n"
             "1. Planted (the reference): image 1 copied unchanged at the far left of the sheet. The standard stands "
             "alone, exactly upright, the foot of its pole on the ground line, the banner hanging straight down and "
             "still, the skull's jaw shut. It stands about two thirds of the sheet's height tall.\n"
             "2. Toppled: THE SAME standard at THE SAME size, fallen over to the right and lying flat along the same "
             "ground line, its foot to the left and its skull to the right, the pole level on the ground from end to "
             "end, the skull resting on one horn, the crossbar standing across the pole just before the skull, the "
             "banner spread flat on the ground along the pole from the crossbar toward the foot. It is low and very "
             "long: it takes up most of the width of the sheet to the right of figure 1.")

SCALE_LYING = ("One size, and this matters most: figure 2 is figure 1 laid down, not a smaller copy of it. From the "
               "foot of the pole to the far tip of the skull, figure 2 is exactly as long as figure 1 is tall. The "
               "pole is exactly as thick, the gold cap at its foot exactly as large, the skull and its horns exactly "
               "as large, the crossbar exactly as long and the banner exactly as long and as wide in figure 2 as in "
               "figure 1. If figure 1 were turned a quarter turn clockwise about its foot, its pole would lie exactly "
               "on the pole of figure 2 from end to end.")

LYING_PROMPTS = {
    't2_standard.png': '\n\n'.join([WHO_LYING, SHEET_LYING, THE_LYING, GEAR_PIECE, SCALE_LYING]),
}
PROMPTS.update(LYING_PROMPTS)

if __name__ == '__main__':
    os.makedirs(os.path.join(HERE, 'original'), exist_ok=True)
    with open(os.path.join(HERE, 'original', 'prompts.json'), 'w', encoding='utf8') as f:
        json.dump(PROMPTS, f, indent=1, ensure_ascii=False)
        f.write('\n')
    print(f'{len(PROMPTS)} prompts written')
