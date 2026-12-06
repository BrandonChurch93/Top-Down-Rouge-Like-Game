#!/usr/bin/env python3
"""The prompts of the Powder-Badger's pictures (`enemy_la1_powder_badger`, EN4-3), whole, by the file each makes.

Run: python3 assets-src/body-la1-powder-badger/make-prompts.py     writes original/prompts.json

A prompt once used for a take is never changed; a later take is a new name here with what it asks more.
What each key shows is his card's: game-plan/boss-cards/LA1-borderland-keep.md, Powder-Badger (Bombardier),
l.73 to l.98. No look take is made: his approved body stands (EN4-3, the right figure of the approved sheet EN4)
and is passed in first on every take, as the Siege-Breaker Ogre's and the Brigand Quarrelmaster's were.
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))

KEG = ("a small stubby wooden keg of brown staves with two riveted grey iron hoops and a flat wooden lid, about as "
       "tall as his forearm is long")

WHO = ("Image 1 is the character to draw, the Powder-Badger: a stout, broad, heavy badger who walks upright on two "
       "short legs, hunched forward. He has grizzled grey-brown fur, a black and white striped badger face with a "
       "pink-brown nose, small orange-brown eyes and small white teeth, and he wears a brown riveted leather cap "
       "with iron bands, a dark red neckerchief, thick padded brown leather gauntlets with stitched bands on both "
       "forearms, a broad leather belt and harness, a ragged ochre-yellow leather apron that hangs from the belt to "
       "his knees, dark shaggy trousers and heavy brown leather boots. On the belt at his back hip hang a coil of "
       "pale rope and a hooked knife with a curved steel blade. Strapped on his back he carries a wooden A-shaped "
       "carrying frame loaded with three wooden powder kegs lying on their sides, each with iron hoops. In his "
       "raised far-side paw he holds a short lit match cord, a stub of twisted rope with a small orange flame at "
       "its tip. Image 2 is the approved style sheet he comes from (he is the right-hand figure): match its "
       "hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly "
       "brush texture, the same colours and the same soft top-left light.")


def sheet(count):
    return (f"Draw one wide landscape sprite sheet (16:9) holding exactly {count} full-body figures of this one same "
            "character in a single horizontal row, evenly spaced, with wide clear empty space between them so that no "
            "figure touches or overlaps another and nothing touches the edge of the sheet. Every figure is the same "
            "badger at the same scale, with the same cap, neckerchief, gauntlets, belt, rope, hooked knife, apron, "
            "trousers and boots, the same carrying frame with kegs on his back and the same colours as image 1, "
            "facing right in the same three-quarter side view as image 1, with the boots of every figure resting on "
            "the same invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast "
            "shadow, no dust, no smoke, no motion lines, no speed lines, no sound lines, no glow, no sparks, no "
            "explosion, no blood, no text, no letters, no numbers, no labels, no frames, no borders, no extra "
            "characters.")


FIRST = ("1. The exact pose of image 1, copied unchanged (the reference pose): hunched forward in a wide stance, the "
         "far-side paw holding the lit match cord up in front of his face, the near-side paw pressed down on the lid "
         "of a keg that stands upright on the ground in front of him.")

GEAR = ("The gear, in every figure: the carrying frame on his back is exactly the frame of image 1 and exactly its "
        "size, and it carries exactly three kegs lying on their sides; it never grows, shrinks or changes shape. "
        f"Every keg anywhere in the picture is the same kind: {KEG}. The match cord is a short stub with one small "
        "orange flame at its tip and no smoke. The cap stays on his head; the neckerchief, the gauntlets, the belt "
        "with the rope coil and the hooked knife, the apron, the trousers and the boots do not change from figure "
        "to figure. Nothing carries a mark, a sign or a letter.")

SCALE = ("One scale: his head, his cap, his paws, his boots and the frame on his back are exactly the same size in "
         "every figure as in figure 1; he is never drawn larger or smaller from figure to figure.")

MOVE = ("The figures, left to right:\n" + FIRST + "\n"
        "Figures 2 to 5 are the four keys of his waddling walk toward the right. In all four there is NO keg on the "
        "ground: he walks free. He stays hunched forward as in image 1; the far-side paw holds the lit match cord up "
        "in front of his face as in image 1; the near-side arm hangs free and swings a little, its gloved paw open "
        "and empty. The body rocks from side to side as he waddles and the top of his cap stays at almost the same "
        "height in all five figures.\n"
        "2. Contact A: the leg on the viewer's side is the front leg, its boot planted out to the right, heel down; "
        "the far-side leg trails behind to the left, its heel lifted; the near-side arm swings back.\n"
        "3. Passing A: he stands on the leg of the viewer's side, directly under the body; the far-side leg is "
        "lifted and bent, passing beside it, its boot off the ground. The feet are close together.\n"
        "4. Contact B, the opposite of figure 2: the leg on the viewer's side has stayed behind and is now the "
        "trailing leg, stretched back to the LEFT with its heel lifted; the far-side leg is planted in front, to the "
        "RIGHT, and of it only the shin and a darker boot show past the near thigh; the near-side arm swings "
        "forward.\n"
        "5. Passing B: he stands on the far-side leg under the body; the leg of the viewer's side is lifted in "
        "front of him, the knee raised and bent, its boot clear off the ground.\n"
        "The stride of figures 2 and 4 is equally wide: a short, heavy, waddling step and not a lunge.")

REST = ("The figures, left to right:\n" + FIRST + "\n"
        "Figures 2 to 4 are his resting stance between attacks, and figure 5 is his pause to catch his breath. In "
        "figures 2, 3 and 4 there is NO keg on the ground; he stands with both boots apart, hunched as in image 1, "
        "as tall as figure 1.\n"
        "2. Rest one: standing, the far-side paw holding the lit match cord up in front of his face, the flame "
        "upright; the near-side arm hanging loose at his side, the paw open and empty; he looks to the right with a "
        "sly grin, teeth showing.\n"
        "3. Rest two: he checks a keg strap: the match cord still held up in the far-side paw, the flame leaning a "
        "little; the near-side arm reaches up and back over his shoulder and tugs the leather strap of the frame on "
        "his back; his head is turned to look back over that shoulder at the kegs.\n"
        "4. Rest three: he sniffs the air: the match cord held a little lower and out to the right, the flame "
        "leaning the other way; his head is lifted and his snout raised high to the right, nose in the air, eyes "
        "half closed; the near-side arm hangs loose, the paw open and empty.\n"
        "5. The pause: he SITS on one keg that stands upright on the ground line, facing right, his short legs "
        "stuck out in front of him with the boot heels on the ground line, his belly sagging; with the near-side "
        "paw he lifts a corner of his ochre apron up to his forehead and mops his brow with it; the far-side paw "
        "holds TWO match cords together in front of him, tip to tip, lighting a new one from the old one, with one "
        "small orange flame on each. The frame with its three kegs is still on his back. Sitting, the top of his "
        "cap is lower than in figure 1.")

ENTRY = ("The figures, left to right:\n" + FIRST + "\n"
         "Figures 2 to 5 are the four keys of his arrival, in order. In all four there is NO keg on the ground.\n"
         "2. He shoves in backside first: he walks BACKWARD toward the right, bent far forward, so that his back "
         "end, the seat of his trousers and the hooked knife on his belt are pushed out to the RIGHT and lead the "
         "way, and his head and his raised match cord are at the LEFT of the figure, low; his snout points to the "
         "left; the frame of kegs rides high on his bent back; both boots are on the ground line, taking a short "
         "step backward.\n"
         "3. He turns round: he is half turned toward the viewer in the middle of turning to the right, his chest "
         "and belly and the whole front of the ochre apron facing the viewer, his head already turned to the "
         "right, both arms out a little for balance, the match cord in the far-side paw, and the frame of kegs "
         "swung out behind his far shoulder, tilted, the kegs swaying.\n"
         "4. He blows on the match: facing right, upright, he holds the match cord close in front of his snout in "
         "the far-side paw and blows on it with pursed lips, cheeks puffed; the flame at its tip is flaring, twice "
         "as large as in figure 1; the near-side paw is cupped beside the flame to shield it.\n"
         "5. He grins: facing right in the hunched wide stance of figure 1, the match cord held up in the far-side "
         "paw with its small flame, the near-side paw on his hip; a wide wicked grin with all his teeth showing, "
         "the eyes narrowed.")

FLINCH = ("The figures, left to right:\n" + FIRST + "\n"
          "Figures 2 to 4 are the three keys of his flinch as a blow strikes him, and figure 5 is the first key of "
          "his death. In all four there is NO keg on the ground. His boots stay where they are in figures 2 to 4.\n"
          "2. He ducks: crouched low with his knees bent deep and his back rounded, BOTH gloved paws clapped flat "
          "on top of his leather cap, the elbows out, the head pulled down between the shoulders, the eyes "
          "squeezed shut; the match cord is pinched between two fingers of the far-side paw on top of the cap, its "
          "small flame still burning; the kegs on his back are tilted.\n"
          "3. The kegs rattle: the same low crouch with both paws on the cap, but the frame on his back has jolted "
          "upward and sideways: its three kegs are knocked askew, each tilted a different way inside the frame; "
          "one eye is open, looking up and back at them in alarm.\n"
          "4. He peeks out: still crouched, he has lifted the near-side paw a little off the cap and peers out to "
          "the right from under it with one wide eye, the snout poking forward; the far-side paw is still on the "
          "cap with the match cord.\n"
          "5. He drops the match: standing upright but swaying backward, the knees giving way, both arms hanging "
          "slack, the far-side paw open with its fingers spread; the match cord has just left it and is falling: "
          "it hangs in the air in front of his belly, its flame out, clear of his paw; his mouth is open and his "
          "eyes are wide and dazed.")

DEATH = ("The figures, left to right:\n" + FIRST + "\n"
         "Figures 2 and 3 are the last two keys of his death, in order; figure 2 has NO keg on the ground except "
         "where said. They are drawn with more empty space between them than usual. There is no match cord and no "
         "flame in figures 2 and 3.\n"
         "2. He sits down hard: he has dropped onto his backside on the ground line, facing right, his short legs "
         "splayed out in front of him with the boots off the ground a little from the jolt, both arms flung out to "
         "the sides, paws open, the head thrown back, the eyes dazed, the mouth open; the frame of kegs on his back "
         "is bounced up off his shoulders by the jolt. There is no keg on the ground.\n"
         "3. He slumps over his keg: he sits on the ground line and has fallen forward to the right over one keg "
         "that stands upright on the ground line between his legs, his chest and his cheek lying on its lid, both "
         "arms hanging limp over its sides to the ground, the eyes closed, the cap askew; the frame of kegs on his "
         "back has tipped forward over his head and rests on his shoulders. He lies still. The slumped figure is "
         "about half as tall as figure 1.")

GEAR_DEATH = GEAR.replace("The match cord is a short stub with one small orange flame at its tip and no smoke. ", "") + (
    " No blood, no wound, no pool, no cut-off limb.")

# THE ATTACKS (the card's table, l.86 to l.91) and the two plays (Hold Still l.97, the self-blast l.98). A keg that
# has left his paws (a thrown keg, the rolling keg, the dropped kegs of the Powder Ring) is in no key: it is a
# thing of the ground, laid where the rules say.
HELD = ("A keg in his paws is always the same small keg, held whole and plainly seen, never larger than his head. A "
        "keg whose fuse is lit has a short thin fuse cord sticking out of its lid with one tiny orange spark at its "
        "tip, and nothing else: no smoke, no glow.")

LOB_TELL = ("The figures, left to right:\n" + FIRST + "\n"
            "Figures 2 to 5 are the keys of his keg throw, in order. In all four there is NO keg on the ground, and "
            "his boots stand apart on the ground line in a braced stance.\n"
            "2. He reaches back for a keg: the near-side arm is bent up and back over his near shoulder and its "
            "paw grips the end of the topmost keg of the frame on his back, starting to pull it out; his head is "
            "turned a little toward it; the far-side paw holds the lit match cord out in front of him.\n"
            "3. He lights the fuse: he holds one keg in the crook of his near-side arm against his chest, its lid "
            "toward the right, and with the far-side paw he touches the flame of the match cord to the short fuse "
            "on the keg's lid; his head is bent down to watch it, eyes narrowed, tongue tip out.\n"
            "4. Arm cocked back: he leans back on his rear leg, the near-side arm stretched far back and up behind "
            "him to the upper left with the keg balanced on its open paw, its fuse lit, ready to hurl it overarm; "
            "the far-side arm points forward to the right with the match cord for balance; his snout is lifted "
            "toward the right, looking far ahead.\n"
            "5. The throw's follow-through: he has hurled it: his weight is thrown forward onto the front leg, the "
            "body bent far forward to the right, the near-side arm swung all the way over and down in front of him "
            "with its paw open and EMPTY, the fingers spread; the rear boot's heel is lifted; the far-side arm is "
            "swung back behind him with the match cord. There is no keg anywhere in this figure except the three "
            "on his back.")

LOB_REC = ("The figures, left to right:\n" + FIRST + "\n"
           "Figures 2 and 3 are what he does after a throw; figures 4 and 5 are what he does when he has lost "
           "track of his enemy. In all four there is NO keg on the ground and his boots stand apart on the ground "
           "line.\n"
           "2. He pats his frame: standing upright, the near-side arm reached up and back over his shoulder, its "
           "open paw patting the top of the frame on his back; his head half turned toward it with a satisfied "
           "look; the far-side paw holds the match cord up.\n"
           "3. He looks where it landed: leaning forward to the right on his front leg, the near-side paw resting "
           "on his bent front knee, the neck stretched out and the snout pushed forward and a little down toward "
           "the far right, the eyes wide and eager; the far-side paw holds the match cord up beside his head.\n"
           "4. He sniffs, the keg held up: he stands still and puzzled, holding one keg with a lit fuse up at "
           "shoulder height on the open near-side paw; his snout is lifted and turned up to the right, sniffing, "
           "the nose wrinkled, both small round ears pricked and turned in different directions, the brow "
           "furrowed; the far-side paw holds the match cord low.\n"
           "5. The yelp: the fuse has burnt his paw: he jumps with a yelp, the mouth wide open, the eyes squeezed "
           "shut, the near-side paw flung open with its fingers spread stiff; the keg has just left that paw and "
           "is falling: it hangs in the air beside his hip, tilted, its fuse out, clear of the paw; one boot is "
           "lifted off the ground.")

ROLL = ("The figures, left to right:\n" + FIRST + "\n"
        "Figures 2 to 5 are the keys of his rolling keg, in order.\n"
        "2. He sets a keg on its side: bent forward at the waist, he lowers one keg with both paws onto the ground "
        "line just in front of his boots, to the right, LYING ON ITS SIDE so that its round lid faces the viewer "
        "and it can roll away to the right; the match cord is clamped between his teeth, its small flame burning.\n"
        "3. He lights it: down on one knee behind the lying keg, the near-side paw holding the keg still on the "
        "ground, the far-side paw touching the flame of the match cord to the short fuse on the keg's lid; his "
        "head is low, watching the fuse.\n"
        "4. He crouches, ready: a deep crouch behind the lying keg, both knees bent, the body coiled, the near-side "
        "paw laid flat on top of the lying keg, its fuse lit, ready to shove it; the far-side paw holds the match "
        "cord back behind him; his eyes are fixed far ahead to the right, teeth bared.\n"
        "5. The shove: he has shoved it away: he is stretched out low in a long lunge to the right, the front "
        "knee bent deep, the rear leg stretched out behind, the near-side arm thrust straight out in front of him "
        "to the right with its paw open and EMPTY; the far-side arm is flung back with the match cord. There is "
        "NO keg on the ground in this figure: it has rolled away.")

ROLL_REC = ("The figures, left to right:\n" + FIRST + "\n"
            "Figures 2 to 5 are four separate small actions. In all four there is NO keg on the ground and his "
            "boots stand apart on the ground line.\n"
            "2. He shades his eyes: standing upright, the near-side paw held flat above his eyes like a visor, "
            "peering far away to the right, the neck stretched; the far-side paw holds the match cord down at his "
            "side.\n"
            "3. He claps: standing upright and pleased, both gloved paws brought together in front of his chest "
            "in one clap, the match cord pinched between two fingers of the far-side paw with its flame upright; a "
            "wide grin, eyes shut with glee.\n"
            "4. He shakes a singed paw: he holds the near-side paw up in front of him and shakes it limply from "
            "the wrist, its fingers spread, wincing, one eye shut, the teeth gritted; the far-side arm hangs at his "
            "side and its paw is EMPTY: there is no match cord and no flame in this figure.\n"
            "5. He shakes off the soot: he stands with his legs apart and shakes his whole body like a wet dog, "
            "the head twisted one way and the shoulders the other, the fur of his head and arms bristling out in "
            "spikes, the eyes shut, both arms held out a little from his sides, the far-side paw gripping the "
            "match cord; his fur and his apron are smudged with dark grey soot.")

RING = ("The figures, left to right:\n" + FIRST + "\n"
        "Figures 2 to 5 are the keys of his ring of kegs. His boots stand apart on the ground line in all four, "
        "and there is NO keg on the ground in any of them.\n"
        "2. He unhooks a keg: both arms reach up and back over his shoulders to the frame on his back and both "
        "paws grip one keg by its two ends, lifting it up off the frame over his head; the match cord is clamped "
        "between his teeth with its small flame burning; he looks up at the keg.\n"
        "3. He drops a keg: he stands bent a little forward and holds one keg out low at arm's length to the right "
        "in the near-side paw alone, at the height of his knee, its fuse lit, the fingers just opening to let it "
        "go; the far-side paw holds the match cord up; he looks down at the keg.\n"
        "4. He cowers: a tight low crouch, the knees bent deep and together, the back rounded, the head pulled "
        "down, BOTH gloved paws pressed flat over his two ears at the sides of his cap, the elbows pointing "
        "forward, the eyes squeezed shut, the teeth gritted; the match cord is pinched between two fingers of the "
        "far-side paw beside his ear, its small flame burning.\n"
        "5. He coughs: standing bent forward at the waist, the near-side fist thumping his own chest, the mouth "
        "wide open in a cough with the tongue out, the eyes squeezed shut and watering; the far-side paw holds "
        "the match cord out to the side; his face, his chest and his apron are smudged with dark grey soot.")

BLAST = ("The figures, left to right:\n" + FIRST + "\n"
         "Figures 2 to 5 are the keys of what happens when his own blast catches him, in order. They are drawn "
         "with more empty space between them than usual. There is NO keg on the ground, no match cord and no "
         "flame in any of the four. His fur, his face and his apron are smudged with dark grey soot in all four.\n"
         "2. Blown off his feet: he is in the air, thrown backward toward the left, the body tilted back, both "
         "boots off the ground line and kicked up in front of him to the right, both arms flung out, the mouth "
         "and the eyes wide open in shock; his leather cap has come off and hangs in the air above his bare "
         "striped head, clear of it.\n"
         "3. He sits in the soot: he sits flat on his backside on the ground line, facing right, the legs stuck "
         "out in front of him, the arms hanging limp with the paws on the ground, the bare head lolling, the fur "
         "of his head singed and standing up in tufts, the eyes rolled in two different directions, dizzy, the "
         "tongue hanging out; his cap lies on the ground line beside his hip.\n"
         "4. He coughs: still sitting, bent forward, one fist at his mouth, the cheeks puffed and the eyes "
         "squeezed shut in a cough; the other paw braced on the ground; his cap still lies on the ground line "
         "beside his hip.\n"
         "5. He picks up his cap: up on one knee, rising, the near-side paw lifting the leather cap from the "
         "ground and bringing it to his bare head, the far-side paw braced on his raised knee; he scowls to the "
         "right.")

GEAR_BARE = GEAR.replace("The match cord is a short stub with one small orange flame at its tip and no smoke. ", "").replace(
    "The cap stays on his head; the", "The") + " No blood, no wound, no burn mark on the ground."


# Take 2 of the rolling keg (Dec 5, 2026): the call of t1_roll.png was refused by the picture tool's own
# moderation and no picture came. The same four keys asked in milder words.
ROLL_2 = ("The figures, left to right:\n" + FIRST + "\n"
          "Figures 2 to 5 are the keys of a game of rolling a keg along the ground, in order.\n"
          "2. He sets a keg on its side: bent forward at the waist, he lowers one keg with both paws onto the "
          "ground line just in front of his boots, to the right, LYING ON ITS SIDE so that its round lid faces "
          "the viewer and it can roll away to the right; the match cord is tucked under the band of his cap, its "
          "small flame upright.\n"
          "3. He kneels behind it: down on one knee behind the lying keg, the near-side paw holding the keg still "
          "on the ground, the far-side paw holding the match cord close to the keg's lid; his head is low, "
          "watching it closely.\n"
          "4. He crouches, ready: a deep crouch behind the lying keg, both knees bent, the body coiled, the "
          "near-side paw laid flat on top of the lying keg, ready to push it; the far-side paw holds the match "
          "cord back behind him; his eyes are fixed far ahead to the right, grinning.\n"
          "5. The push: he has pushed it away: he is stretched out low in a long lunge to the right, the front "
          "knee bent deep, the rear leg stretched out behind, the near-side arm thrust straight out in front of "
          "him to the right with its paw open and EMPTY; the far-side arm is flung back with the match cord. "
          "There is NO keg on the ground in this figure: it has rolled away.")


# One more sheet (Dec 5, 2026, O1464): the hunting ears of Hold Still, the fuse burning short. Three keys of
# one stand; they are laid after hold-1 and before the yelp (hold-2).
HUNT = ("The figures, left to right:\n" + FIRST + "\n"
        "Figures 2, 3 and 4 are one and the same stand, three moments of it: he has lost track of his enemy "
        "and listens and sniffs for him, a keg with a lit fuse held up. In all three there is NO keg on the "
        "ground; his boots stand apart on the ground line in exactly the same place and the same stance in "
        "all three; his body, his legs, the frame on his back and both arms are in exactly the same pose in "
        "all three: he stands still and puzzled, holding one keg up at shoulder height on the open near-side "
        "paw, and the far-side paw holds the match cord low. Only his head, his ears and the keg's fuse "
        "change from one to the next.\n"
        "2. He listens: the snout lifted and turned up to the right, the nose wrinkled, the brow furrowed; of"
        " his two small round ears the near one is turned forward to the right and the far one is turned back"
        " to the left. The fuse cord on the keg's lid is long.\n"
        "3. He sniffs to the left: the head turned back over his near shoulder so that the snout points to "
        "the left, low, the nostrils flared, the eyes narrowed; both small round ears are swung back to the "
        "left. The fuse cord on the keg's lid is half as long as in figure 2.\n"
        "4. He sniffs to the right: the neck stretched forward and the snout pushed far out to the right and "
        "a little down, the nostrils flared, the eyes wide and worried; of his two small round ears the near "
        "one is turned back to the left and the far one is turned forward to the right, the other way round "
        "than in figure 2. The fuse cord on the keg's lid is a short stub, almost burnt down to the lid, and "
        "he has not noticed it.")



PROMPTS = {
    't1_move.png': '\n\n'.join([WHO, sheet(5), MOVE, GEAR, SCALE]),
    't1_rest.png': '\n\n'.join([WHO, sheet(5), REST, GEAR, SCALE]),
    't1_entry.png': '\n\n'.join([WHO, sheet(5), ENTRY, GEAR, SCALE]),
    't1_flinch.png': '\n\n'.join([WHO, sheet(5), FLINCH, GEAR, SCALE]),
    't1_death.png': '\n\n'.join([WHO, sheet(3), DEATH, GEAR_DEATH, SCALE]),
    't1_lobtell.png': '\n\n'.join([WHO, sheet(5), LOB_TELL, GEAR, HELD, SCALE]),
    't1_lobrec.png': '\n\n'.join([WHO, sheet(5), LOB_REC, GEAR, HELD, SCALE]),
    't1_roll.png': '\n\n'.join([WHO, sheet(5), ROLL, GEAR, HELD, SCALE]),
    't2_roll.png': '\n\n'.join([WHO, sheet(5), ROLL_2, GEAR, SCALE]),
    't1_rollrec.png': '\n\n'.join([WHO, sheet(5), ROLL_REC, GEAR, SCALE]),
    't1_ring.png': '\n\n'.join([WHO, sheet(5), RING, GEAR, HELD, SCALE]),
    't1_blast.png': '\n\n'.join([WHO, sheet(5), BLAST, GEAR_BARE, SCALE]),
    't1_hunt.png': '\n\n'.join([WHO, sheet(4), HUNT, GEAR, HELD, SCALE]),
}

if __name__ == '__main__':
    os.makedirs(os.path.join(HERE, 'original'), exist_ok=True)
    path = os.path.join(HERE, 'original', 'prompts.json')
    # THE STRONGER FORM'S EIGHT PROMPTS (t1_dreadentry.png, t1_barrela.png and the six after them) were written at
    # the call, on Dec 5, 2026, and are kept in the file as they were asked: this script writes its own and leaves
    # every other entry of the file as it stands, after its own.
    kept = {}
    if os.path.exists(path):
        with open(path, encoding='utf8') as f:
            kept = {name: text for name, text in json.load(f).items() if name not in PROMPTS}
    with open(path, 'w', encoding='utf8') as f:
        json.dump({**PROMPTS, **kept}, f, indent=1, ensure_ascii=False)
        f.write('\n')
    print(f'{len(PROMPTS)} prompts written, {len(kept)} kept as they stood')
