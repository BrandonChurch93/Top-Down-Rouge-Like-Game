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

if __name__ == '__main__':
    os.makedirs(os.path.join(HERE, 'original'), exist_ok=True)
    with open(os.path.join(HERE, 'original', 'prompts.json'), 'w', encoding='utf8') as f:
        json.dump(PROMPTS, f, indent=1, ensure_ascii=False)
        f.write('\n')
    print(f'{len(PROMPTS)} prompts written')
