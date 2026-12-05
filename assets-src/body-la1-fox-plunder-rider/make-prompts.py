#!/usr/bin/env python3
"""Writes the prompts of the Fox Plunder-Rider's sheets into original/prompts.json, each under the file its take
is asked as, BEFORE the take is made.

  python3 assets-src/body-la1-fox-plunder-rider/make-prompts.py

The way is the giants' painter's (its mail of Dec 5, 2026, 3:58 AM MT; assets-src/body-la1-siege-breaker-ogre/):
one clip a sheet, at most five figures, wide gaps, a transparent ground; image 1 the approved figure cut on white
(margin 24), image 2 the whole approved sheet; figure 1 of every sheet the reference pose copied unchanged, the
scale figure and no key; no ground thing in a key; the size of a thing against the body said in words. The poses
are the card's words (game-plan/boss-cards/LA1-borderland-keep.md l.156 to l.183).
A prompt already in prompts.json is NOT written again: a made take keeps the words that made it.
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))

WHO = ("Image 1 is the character to draw, the Fox Plunder-Rider: a red fox with a white muzzle and pointed ears, in a teal hooded cloak flecked with small gold marks, the hood up "
       "over its head, gold-trimmed armour with a golden shoulder plate, brown leather gloves and boots, riding astride a big tusked brown wild boar. The boar has shaggy dark "
       "brown bristles, two large pale tusks, a pink snout, small amber eyes and a studded brown leather harness with reins that the fox holds in its forward hand. Strapped on "
       "the boar's back behind the fox is one iron-bound wooden treasure chest, its lid open, heaped with gold coins, two jewelled gold crowns, one gold goblet and coloured gems. "
       "The fox's bushy orange tail with a white tip streams out behind, under the chest. Image 2 is the approved style sheet it comes from (it is the right-hand figure of the "
       "three): match its hand-painted medieval fantasy game-sprite style exactly, the same dark outline, the same chunky painterly brush texture, the same colours and the same "
       "soft top-left light.")


def frame(n):
    return (f"Draw one wide landscape sprite sheet holding exactly {n} full figures of this one same fox-on-boar in a single horizontal row, evenly spaced, with wide clear empty "
            "space between them so that no figure touches or overlaps another (the tusks of one never reach the tail or the coins of the next), and with a wide empty margin at the "
            "left edge and at the right edge of the picture: nothing is cut off by the picture's edge. WHAT MUST NOT CHANGE from figure to figure: it is one fox on one boar at one "
            "scale, the same boar size, the same fox size against the boar, the same heads, the same teal hooded cloak, gold armour, gloves, harness, tusks and colours as image 1; "
            "there is only one chest, exactly the chest of image 1 and exactly as big against the boar (as long as the boar's back from its shoulders to its rump, as tall as the "
            "fox's body), with the same heap of coins, the two crowns, the goblet and the gems; the fox always sits astride the boar's shoulders in front of the chest; everything "
            "faces right in the same three-quarter side view as image 1. All figures stand over one invisible horizontal ground line, and the boar's back is at the same height "
            "above it in every figure. Fully transparent background. No ground, no floor, no cast shadow, no dust, no dirt clods, no motion lines, no speed streaks, no glow, no "
            "sparkle stars, no breath cloud, no blood, no text, no letters, no numbers, no labels, no frames, no borders.")


COINS = ("The coins: in every figure exactly two or three small gold coins tumble in the air close behind the chest, as in image 1, never more, never a stream, never a coin on the "
         "ground. The cloak's hem and the fox's tail are soft and stream behind as each figure says.")
COLOUR = "COLOUR RULE: no magenta, pink, rose or crimson anywhere on the figure but the boar's own snout; warm glows are amber, orange or gold."

SHEETS = {
    't1_move.png': (5, """Figure 1 is the exact pose of image 1, copied unchanged (the reference pose). Figures 2 to 5 are the four keys of the boar's gallop, a heavy fast run, so that the four keys played in a loop read as galloping. The fox rides low and forward in all four, both hands on the reins, looking ahead to the right, moving a little with the boar:
2. Gathered: all four of the boar's legs are bunched under its belly, the fore hooves and the hind hooves almost meeting under the middle of the body, all four off the ground by a little; the back is arched upward, the head is low. The fox is lifted a little out of the saddle; the cloak and the tail lift.
3. Hind push: both hind hooves are planted on the ground line under the rump, the hind legs bent and driving; the chest and the head rise, both forelegs lifted and reaching forward, off the ground. The fox leans forward over the boar's neck; the cloak and the tail stream straight back.
4. Stretched flight: the boar at its longest, all four hooves off the ground, both forelegs stretched far forward and both hind legs stretched far back, the body level and long. The fox is flat over the boar's neck; the cloak and the tail stream straight back, level.
5. Fore landing: both fore hooves are planted on the ground line under the chest, the forelegs straight and taking the weight, the head dipping; both hind legs swing forward under the belly, off the ground, the rump high. The fox sits back a little; the cloak and the tail drop and the chest's heap jolts."""),
    't1_rest.png': (4, """Figure 1 is the exact pose of image 1, copied unchanged (the reference pose). Figures 2 to 4 are three poses of the same fox-on-boar:
2. Glancing back, at the run: the boar runs exactly as in image 1, in the same stretched stride. The fox twists its head and shoulders round to look back over its rear shoulder, to the left, with a sly grin, its ears pricked, one hand still on the reins; its face is turned toward the chest and the viewer sees the muzzle in profile pointing left.
3. Adjusting the chest, at the run: the boar runs exactly as in image 1, in the same stretched stride. The fox reaches back with its rear arm and presses its gloved hand flat on the lid's edge of the chest to steady it, glancing down at the heap, the other hand on the reins.
4. Halted and blowing: the boar has skidded to a halt and stands still on all four hooves, the four legs braced a little apart and all four hooves on the ground line, the head low, the mouth open, the flanks heaving. The fox sits upright in the saddle and looks back over its shoulder to the left with its ears pressed flat back against its head, the eyes wide; the tail hangs down behind, the cloak hangs straight."""),
}


GALLOP3 = (" Image 3 is the same fox-on-boar once more, already redrawn for its gallop sheet in the stretched flight: match image 3's exact painting of the boar, the fox, the cloak, "
           "the chest and its heap, its size of each against the other, its outline and its colours.")

SHEETS['t2_move.png'] = (5, """Figure 1 is the exact pose of image 1, copied unchanged (the reference pose). Figures 2 to 5 are the four keys of the boar's gallop, a heavy fast run, so that the four keys played in a loop read as galloping. In NO figure does the boar stand on four legs: in every figure at least two hooves are high off the ground. The fox rides low and forward in all four, both hands on the reins, looking ahead to the right, moving a little with the boar:
2. Gathered: all four of the boar's legs are bunched under its belly, the fore hooves and the hind hooves almost meeting under the middle of the body, all four off the ground by a little; the back is arched upward, the head is low. The fox is lifted a little out of the saddle; the cloak and the tail lift.
3. Hind push, the front half in the air: ONLY the two hind hooves touch the ground line, planted under the rump with the hind legs bent and driving. The whole front half of the boar is raised: the chest and the head are tilted upward, and BOTH forelegs are folded up high against the chest with the knees bent sharply and the fore hooves tucked under the breast, far above the ground, as a horse lifts its forelegs when it jumps. The body slopes up from the rump to the head. The fox leans forward over the boar's neck; the cloak and the tail stream straight back.
4. Stretched flight, exactly as image 3: the boar at its longest, all four hooves off the ground, both forelegs stretched far forward and both hind legs stretched far back, the body level and long. The fox is flat over the boar's neck; the cloak and the tail stream straight back, level.
5. Fore landing, the rear half in the air: ONLY the two fore hooves touch the ground line, planted under the chest with the forelegs straight and taking the weight, the head dipping low. The rump is high and BOTH hind legs are folded up under the belly with the hind hooves far above the ground, swinging forward. The body slopes down from the rump to the head. The fox sits back a little; the cloak and the tail drop and the chest's heap jolts.""")
SHEETS['t3_move.png'] = (5, """Figure 1 is the exact pose of IMAGE 1, copied unchanged (the reference pose of image 1: the forelegs tucked forward and down, the hind legs trailing; it is NOT the pose of image 3). Figures 2 to 5 are the four keys of the boar's gallop, a heavy fast run, so that the four keys played in a loop read as galloping. In NO figure does the boar stand on four legs. In every figure the boar's whole head, with its snout, both tusks and its eye, is in clear sight at the front, never hidden behind a leg. The fox rides low and forward in all four, both hands on the reins, looking ahead to the right, moving a little with the boar:
2. Gathered: all four of the boar's legs are bunched under its belly, the fore hooves and the hind hooves almost meeting under the middle of the body, all four off the ground by a little; the back is arched upward, the head is low. The fox is lifted a little out of the saddle; the cloak and the tail lift.
3. Hind push: almost the stretched flight of image 3, but the two hind hooves are ON the ground line, planted behind the rump, the hind legs bent and driving the body forward. Both forelegs reach forward and a little upward, straight, with the fore hooves a short way off the ground. The body slopes up only slightly from the rump to the head, by about fifteen degrees; it does not rear. The fox leans forward over the boar's neck; the cloak and the tail stream straight back.
4. Stretched flight, exactly as image 3: the boar at its longest, all four hooves off the ground, both forelegs stretched far forward and both hind legs stretched far back, the body level and long. The fox is flat over the boar's neck; the cloak and the tail stream straight back, level.
5. Fore landing, the rear half in the air: ONLY the two fore hooves touch the ground line, planted under the chest with the forelegs straight and taking the weight, the head dipping low. The rump is high and BOTH hind legs are folded up under the belly with the hind hooves far above the ground, swinging forward. The body slopes down from the rump to the head. The fox sits back a little; the cloak and the tail drop and the chest's heap jolts.""")
THIRD = {'t2_move.png': GALLOP3, 't3_move.png': GALLOP3}

SHEETS['t4_move.png'] = (5, """Figure 1 is the exact pose of image 1, copied unchanged (the reference pose). Figures 2 to 5 are the four keys of the boar's gallop, a heavy fast run, so that the four keys played in a loop read as galloping. ONLY THE BOAR'S FOUR LEGS AND THE TILT OF ITS TRUNK CHANGE between the figures. THE WHOLE UPPER HALF IS IMAGE 1 UNCHANGED IN EVERY FIGURE: the fox sits exactly as upright and exactly as large as in image 1, the hood up around its head with the ears through it, the muzzle pointing right, the forward hand on the reins; the teal cloak hangs down over the boar's flank as far as in image 1 and is as large as in image 1; the chest is as large as in image 1 and stands as high; the top of the chest's heap is as far above the boar's back as in image 1. The boar's head, tusks and shaggy trunk are as big and as deep as in image 1; the trunk is never thinner or longer than in image 1, except in the stretched flight where it is a little longer. In NO figure does the boar stand on four legs. In every figure the boar's whole head, with its snout, both tusks and its eye, is in clear sight at the front:
2. Gathered: all four of the boar's legs are bunched under its belly, the fore hooves and the hind hooves almost meeting under the middle of the body, all four off the ground by a little; the back is arched a little. The cloak's hem and the tail lift a little.
3. Hind push: the two hind hooves are ON the ground line, planted behind the rump, the hind legs bent and driving the body forward. Both forelegs reach forward and a little upward, straight, with the fore hooves a short way off the ground. The trunk slopes up only slightly from the rump to the head, by about ten degrees; it does not rear. The cloak's hem and the tail stream back.
4. Stretched flight: all four hooves off the ground, both forelegs stretched far forward and both hind legs stretched far back, the trunk level. The cloak's hem and the tail stream straight back, level.
5. Fore landing: ONLY the two fore hooves touch the ground line, planted under the chest with the forelegs straight and taking the weight, the head dipping a little. The rump is a little high and BOTH hind legs are folded up under the belly with the hind hooves well above the ground, swinging forward. The cloak's hem and the tail drop.""")


# THE WHOLE-BODY SHEETS (Dec 5, 2026, from 4:16 AM MT): keys in which the boar itself acts, so the legs are the key's own.
SAME = ("WHAT STAYS AS IMAGE 1 IN EVERY FIGURE: the fox is exactly as large against the boar as in image 1, its hood up around its head with the ears through it; the teal cloak is as "
        "large as in image 1; the chest is as large as in image 1; the boar's head, tusks and shaggy trunk are as big and as deep as in image 1. Every figure is drawn at the same "
        "scale as figure 1: the boar's head and the chest are the same size in all of them.")
FREE = {}     # sheets whose figures rear, fall or lie: the line of the back is not held
OWN_COINS = {}

SHEETS['t1_entry.png'] = (5, """Figure 1 is the exact pose of image 1, copied unchanged (the reference pose). Figures 2 to 5 are the four keys of its entry into an arena, in order:
2. Bursting in at full gallop: the boar at full stretch, all four hooves off the ground, forelegs reaching far forward, hind legs far back, head low and thrust forward. The fox crouches low with a wide grin; the cloak and the tail stream straight back; the chest's lid bounces open.
3. The skid: the boar brakes hard, both forelegs stiff and braced far out in front with the fore hooves on the ground line, its haunches dropped low and its hind legs folded under the rump, the rump almost sitting, the head thrown up and back, the mouth open. The fox is thrown forward against the boar's neck, one hand gripping the reins, the other flung back to hold the chest; the cloak and the tail swing forward.
4. The look round: the boar stands still on all four hooves on the ground line, legs braced a little apart, head level, snorting. The fox sits upright, turns its head and shoulders to look back to the left over its shoulder, and grins slyly with its teeth showing, its ears pricked; the tail curls up behind.
5. Pawing the ground: the boar stands with three hooves on the ground line and its near foreleg lifted and bent, the hoof scraping backward; its head is lowered with the tusks pointing forward and down. The fox leans forward over the boar's neck, looking ahead to the right, narrow-eyed, both hands on the reins.""" + "\n\n" + SAME)
FREE['t1_entry.png'] = True
OWN_COINS['t1_entry.png'] = ("The coins: in figure 2 six to eight small gold coins fly up and back from the chest in a loose spray, close to the chest; in figures 3, 4 and 5 two or three coins tumble "
                             "close behind the chest, as in image 1. Never a coin on the ground, never a stream.")

SHEETS['t1_death.png'] = (5, """Figure 1 is the exact pose of image 1, copied unchanged (the reference pose). Figures 2 to 5 are the four keys of its defeat, in order; each is drawn at the same scale as figure 1:
2. The stumble: the boar's forelegs buckle at the knees, both knees on the ground line, the snout dropping to the ground, the rump still up and the hind legs still driving, the eyes squeezed shut. The fox is pitched forward over the boar's neck, its arms flung out, the reins flying loose, its eyes wide and its mouth open; the chest tips forward, its lid open.
3. The fox tumbles off: the boar is down on its chest and belly on the ground line, the legs folding under it, the head turned aside. The fox is in the air just in front of and above the boar's head, head over heels, upside down, the cloak flapping over it and the tail above; the chest has broken its straps and is sliding off the boar's back, tilted, a few coins falling from it through the air.
4. The chest bursts: the boar lies on its side on the ground line, the legs limp, the eyes shut, the tongue out. The fox lies sprawled flat on its back on the ground line just in front of the boar's snout, limbs spread, the hood fallen back, the eyes shut. The chest has hit the ground behind the boar and split open: its lid is off and its planks are sprung apart, the crowns, the goblet and a burst of coins flying up out of it, all of them in the air well above the ground.
5. Still: the boar lies on its side on the ground line exactly as in figure 4. The fox lies on its back exactly as in figure 4, the tail limp. The chest lies broken open on its side behind the boar, EMPTY: no coin, no crown and no goblet lies anywhere on the ground. Nothing is in the air.""")
FREE['t1_death.png'] = True
OWN_COINS['t1_death.png'] = ("The coins: figure 2, three coins tumble behind the chest; figure 3, a short pour of coins from the tilted chest; figure 4, a burst of ten to fourteen coins in the air above the "
                             "split chest; figure 5, no coin at all. In every figure a coin is in the air; never a coin lying on the ground.")

SHEETS['t1_goretell.png'] = (5, """Figure 1 is the exact pose of image 1, copied unchanged (the reference pose). Figures 2 to 4 are the three keys of the tell of its tusk charge; figure 5 is the end of its recovery:
2. Planting: the boar has stopped dead with both forelegs planted stiff and straight on the ground line, close together under the chest, its hindquarters swinging up and round behind it with both hind hooves off the ground, the body tilted down toward the head. The fox grips the reins in both hands and leans back hard, hauling the boar's head round; the cloak and the tail swing out.
3. Wheeling: the boar is caught in the middle of a tight turn on its planted forelegs: its body is bent in a curve, the head and shoulders already facing right and the hindquarters still swung away behind and a little toward the viewer, the hind hooves skidding on the ground line. The fox clings low against the boar's neck with both arms, its ears flat; the cloak and the tail whip round behind.
4. Head down, ready to charge (this pose is held): the boar faces right and stands on all four hooves on the ground line, the forelegs bent and the shoulders dropped low, the hind legs coiled, the head lowered almost to the ground with both pale tusks pointing straight forward to the right, the amber eyes glaring up from under the brow, the bristles along the spine raised. The fox clings flat along the boar's neck, both hands in the bristles, only its eyes and ears showing over the boar's head, grinning.
5. Spent after the charge: the boar stands on all four hooves on the ground line with its legs splayed a little, its head hanging low and its mouth open, panting, its flanks heaving. The fox sits slumped back in the saddle, panting with its tongue out, one hand on the chest behind it, looking ahead to the right.""" + "\n\n" + SAME)
FREE['t1_goretell.png'] = True

SHEETS['t1_gorestrike.png'] = (5, """Figure 1 is the exact pose of image 1, copied unchanged (the reference pose). Figures 2 and 3 are the two keys of its tusk charge; figures 4 and 5 are the first two keys of its recovery:
2. The charge, travelling: the boar runs flat out with its head down below the line of its back and both pale tusks pointing straight forward to the right like two spear points; all four hooves off the ground, the forelegs reaching forward and the hind legs stretched back, the body low and long, the bristles along the spine raised. The fox lies flat along the boar's neck behind its head, clinging with both hands, the ears flat; the cloak and the tail stream straight back.
3. The impact: the boar's forelegs are planted on the ground line and its head is tossed sharply upward and to the right, the snout high, both tusks hooking up through the air at the top of their swing, the mouth open; the hindquarters are lifted by the stop, the hind hooves off the ground. The fox is thrown forward and up out of the saddle, holding on by the reins; the chest jolts and its lid flies open.
4. The skid after it: the boar slides with all four legs braced stiff, the forelegs out in front and the hind legs set wide, all four hooves on the ground line, the body leaning back, the head coming down, the mouth open. The fox drops back into the saddle, pulling on the reins with both hands; the cloak falls.
5. Staggering to a stop: the boar takes one heavy slow step, three hooves on the ground line and one foreleg lifted, the head low, the mouth open, blowing hard. The fox sits back, one hand on the reins, the other wiping its brow, looking ahead to the right.""" + "\n\n" + SAME)
FREE['t1_gorestrike.png'] = True

SHEETS['t1_headoff.png'] = (5, """Figure 1 is the exact pose of image 1, copied unchanged (the reference pose). Figures 2 to 5 are the four keys of the boar shying when its path is cut off, in order:
2. Rearing: the boar rears up on its hind legs, both hind hooves on the ground line, its body tilted up at about forty-five degrees, both forelegs lifted and pawing in the air in front of its chest, the head thrown up and back, the mouth open in a squeal, the eyes rolling white. The fox is thrown back against the chest, one hand on the reins; the cloak and the tail hang down behind.
3. The fox clutches the chest: the boar is still reared at the top of the rear, as in figure 2. The fox has let go of the reins and twisted round to throw both arms around the chest and hold it on, its eyes wide and round, its ears flat, its mouth open in alarm; the chest tilts backward and its lid flaps open.
4. Landing sideways: the boar comes down hard on its forelegs, twisted toward the viewer, both fore hooves hitting the ground line with the knees bent, the hindquarters skewed round behind and still in the air, the head turned away to the left as it shies from what is in front of it. The fox hangs on to the chest with one arm and the reins with the other, its body flung sideways.
5. Stopped: the boar stands still on all four hooves on the ground line, legs braced a little apart, the head low, the mouth open, blowing, the flanks heaving. The fox sits upright and looks back over its shoulder to the left with its ears pressed flat back, the eyes wide; the tail hangs down behind, the cloak hangs straight.""" + "\n\n" + SAME)
FREE['t1_headoff.png'] = True
OWN_COINS['t1_headoff.png'] = ("The coins: figures 2 and 3, three or four coins slide off the back of the chest; figure 4, eight to ten small gold coins fly up from the chest in a loose spray, close to the "
                               "chest; figure 5, two coins tumble close behind the chest. Never a coin on the ground, never a stream.")


# THE TWO LAYERS OF THE RUN (the lead's ruling of Dec 5, 2026, 4:27 AM MT, the card's l.159 `Painted apart`; the giants'
# painter's mail of 4:17 AM): the boar whole with an empty saddle UNDER, the fox with the chest OVER. These prompts are
# whole as written here (no WHO, no frame() put before them): the pictures passed in differ.
WHOLE = {}
NOTHING = ("Fully transparent background. No ground, no floor, no cast shadow, no dust, no dirt clods, no motion lines, no speed streaks, no glow, no sparkle stars, no breath cloud, "
           "no blood, no text, no letters, no numbers, no labels, no frames, no borders.")

# image 1: original/t4_move.png, the kept gallop, bytes as the tool gave them
WHOLE['t1_boar.png'] = ("""Image 1 is a sprite sheet of five figures in one row on a transparent background: a fox in a teal cloak riding a big tusked brown wild boar with a treasure chest strapped on the boar's back, in five keys of the boar's gallop.

Redraw this same sheet, figure for figure. Each of the five boars stays exactly where it is in the picture and exactly as large, with exactly the same head, tusks, snout, eye, shaggy trunk, tail, studded leather harness and breast strap, and with its four legs in exactly the pose they have in that figure of image 1: do not change a leg, do not change the tilt of the trunk, do not change the size.

ONE THING CHANGES: THE RIDER AND THE LOAD ARE GONE. In every figure remove the fox, its teal cloak, its orange tail, the treasure chest, the crowns, the goblet, the gems and every coin. Nothing of them is left: no hand, no boot, no cloth, no strap of the chest, no coin.

Where they were, paint what they hid: the boar's own back, one unbroken line of shaggy dark brown bristles along the spine from the shoulders to the rump, at the height the back has in image 1 under the fox and under the chest, painted like the rest of the boar's hide. On the middle of the back lies a LOW EMPTY SADDLE: a flat brown leather saddle with a studded edge over a dark red saddle cloth, lying close on the back and no thicker than the boar's ear is long, held by a girth strap round the belly. The reins lie slack along the boar's neck from the bit to the front of the saddle. Nothing else stands on the boar's back.

THE GROUND LINE: the planted hooves of figure 2 (the two hind hooves), of figure 4 and of figure 5 (the two fore hooves) all touch one same invisible horizontal line. In figure 2 the two hind legs reach down to that line, as long and as far down as the forelegs reach in figure 4; the boar's trunk in figure 2 stays as high as it is in image 1.

Keep the hand-painted medieval fantasy game-sprite style of image 1 exactly: the same dark outline, the same chunky painterly brush texture, the same colours, the same soft top-left light. Wide clear empty space between the figures; nothing is cut off by the picture's edge.""" + "\n\n" + NOTHING + "\n\n" + COLOUR)

# image 1: passed-in/EN5-3-fox-plunder-rider-crop.png; image 2: the approved sheet EN5
WHOLE['t1_rider.png'] = (WHO + """

Draw one wide landscape sprite sheet holding exactly 5 figures in a single horizontal row, evenly spaced, with wide clear empty space between them and a wide empty margin at the left and right edges: nothing is cut off by the picture's edge. EVERY FIGURE IS THE RIDER AND ITS LOAD ALONE, WITHOUT THE BOAR. The boar is entirely left out of every figure: no boar, no head, no tusks, no bristles, no legs, no hooves, no harness, no reins, no saddle.

WHAT EVERY FIGURE HOLDS, exactly as large and exactly as placed against each other as in image 1: the fox sitting astride as it sits on the boar in image 1, its near leg bent with the knee forward and the boot hanging down at the bottom of the figure; the teal hooded cloak with the hood up and the ears through it, draped from its shoulders down over its back; directly behind the fox and touching its back, the one iron-bound wooden treasure chest of image 1 with its lid open and its heap of gold coins, the two jewelled crowns, the goblet and the gems, as large against the fox as in image 1 and at the same height against the fox as in image 1, hanging in the air where the boar's back carried it; and under the chest the fox's bushy orange tail with its white tip, streaming out behind to the left. Where the boar was, the fox's seat, the cloak's hem and the chest's bottom simply end in their own clean dark painted outline; nothing is painted below them but the fox's hanging boot. Everything faces right in the same three-quarter side view as image 1. The five figures are one same fox with one same chest at one same scale, and the bottoms of the five chests lie on one horizontal line.

1. The riding pose of image 1, copied unchanged without the boar (the reference pose): the fox leans forward, looking ahead to the right, both hands low in front of it closed as if gripping reins (no rein is drawn); the cloak's hem and the tail stream back.
2. The same riding pose a moment later, for a loop with figure 1: the fox exactly as in figure 1, but the cloak's hem is lifted and curled a little higher, the tail's tip is a little higher, and the heap in the chest has jolted (the goblet tilted, one crown shifted).
3. Glancing back: the fox twists its head and shoulders round to look back over its rear shoulder, to the left, with a sly grin and its ears pricked, one hand still low in front as if on the reins; the muzzle is seen in profile pointing left, over the chest.
4. Adjusting the chest: the fox reaches back with its rear arm and presses its gloved hand flat on the edge of the chest's lid to steady it, glancing down at the heap; the other hand stays low in front as if on the reins.
5. Arm cocked to throw, held: the fox has twisted round in its seat so that its chest and face are turned back to the left, looking back to the left over the treasure chest with narrowed eyes and bared teeth; its throwing arm is raised and cocked back beside its head, and three small steel throwing knives are fanned between the fingers of that gloved hand, their blades plain to see against the sky above the fox's shoulder; the other hand stays low in front as if on the reins. The knives are small: each as long as the fox's muzzle.

THE COINS: in every figure exactly three small gold coins hang in the air close behind the chest, a little higher or lower from figure to figure. Never more than three, never a stream, and no coin anywhere below the chest's bottom.""" + "\n\n" + NOTHING + "\n\n" + COLOUR)


# image 1: passed-in/t1-boar-ground-line.png (original/t1_boar.png on white, a red line of 3 px drawn by code on the row
# under the fore landing's hooves, the take's ground line)
WHOLE['t2_boar.png'] = ("""Image 1 is a sprite sheet of five figures in one row: one same tusked brown wild boar with a low empty saddle, in five keys of its gallop. The thin RED horizontal line across the whole picture is a guide: it marks the ground. The fore hooves of figure 4 and of figure 5 stand on it.

Redraw this same sheet on a fully transparent background WITHOUT the red line and without the white. Figures 1, 3, 4 and 5 are copied exactly as they are: the same place in the picture, the same size, the same head, tusks, trunk, saddle, harness, tail and legs.

ONE FIGURE CHANGES, FIGURE 2 (the second from the left, the hind push): its two hind legs are drawn longer, reaching down and back, almost straight, so that BOTH HIND HOOVES STAND ON THE GUIDE LINE'S HEIGHT, exactly as low in the picture as the fore hooves of figure 4; the hind legs are thick and strong and drive the boar forward. Everything else of figure 2 stays as it is in image 1 and where it is: the head, the tusks, the trunk at the same height, the saddle, the tail, and both forelegs lifted and reaching forward off the ground. The boar does not rear and its trunk does not sink.

Keep the hand-painted medieval fantasy game-sprite style of image 1 exactly: the same dark outline, the same chunky painterly brush texture, the same colours, the same soft top-left light. Wide clear empty space between the figures; nothing is cut off by the picture's edge.""" + "\n\n" + NOTHING + " No red line." + "\n\n" + COLOUR)


# THE FOUR IN-BETWEEN KEYS OF THE BOAR (the lead's leave of Dec 5, 2026, 4:27 AM MT: `the cure is four in-between
# keys of the BOAR'S layer alone`). Passed in: passed-in/t1-boar-four.png, the kept boar sheet with its fifth
# figure (the spare) taken out and nothing else touched.
WHOLE['t1_between.png'] = ("""Image 1 is a sprite sheet of four figures in one row on a transparent background: one same big tusked brown wild boar with a low empty saddle, in the four keys of its gallop, left to right: figure 1 gathered in the air (all four legs bunched under the belly), figure 2 the hind push (both hind hooves on the ground, the forelegs lifted), figure 3 the stretched flight (the forelegs far forward, the hind legs far back, all off the ground), figure 4 the fore landing (both fore hooves on the ground, the hind legs swinging forward).

Redraw this same sheet, figure for figure. Each of the four boars stays exactly where it is in the picture and exactly as large, with exactly the same head, tusks, snout, eye, shaggy trunk, tail, saddle, saddle cloth, girth, studded leather harness and reins as in that figure of image 1: do not change the head, do not change the trunk, do not change the saddle, do not change the size.

ONLY THE BOAR'S FOUR LEGS CHANGE. In each figure the legs move on to where they are ONE MOMENT LATER in the gallop, halfway to the pose of the next figure of image 1:

1. Halfway from gathered to the hind push: the two hind legs unfold and reach down and forward; both hind hooves have just touched the ground FAR FORWARD, under the middle of the belly, the hind legs still bent. The two forelegs begin to lift and unfold forward, bent at the knee, off the ground.
2. Halfway from the hind push to the stretched flight: the two hind legs are almost straight and stretched FAR BACK behind the rump, the tips of both hind hooves at their last touch of the ground. The two forelegs reach forward, almost straight, off the ground.
3. Halfway from the stretched flight to the fore landing: the two forelegs come down straight and reach FAR FORWARD; both fore hooves have just touched the ground ahead of the chest, under the snout. The two hind legs still trail back behind the rump, off the ground, beginning to fold.
4. Halfway from the fore landing to gathered: the two forelegs lean FAR BACK under the belly, almost straight, the tips of both fore hooves at their last touch of the ground under the middle of the belly. The two hind legs are folded forward under the belly, off the ground, their hooves close behind the fore hooves.

The legs are as thick, as shaggy and as long as the legs of image 1, with the same dark cloven hooves. The hooves that touch the ground in the four figures touch one same invisible horizontal line.

Keep the hand-painted medieval fantasy game-sprite style of image 1 exactly: the same dark outline, the same chunky painterly brush texture, the same colours, the same soft top-left light. Wide clear empty space between the figures; nothing is cut off by the picture's edge.""" + "\n\n" + NOTHING + "\n\n" + COLOUR)

def main():
    path = os.path.join(HERE, 'original', 'prompts.json')
    have = json.load(open(path)) if os.path.exists(path) else {}
    for name, (n, poses) in SHEETS.items():
        if name in have:
            continue
        fr = frame(n)
        if FREE.get(name):
            fr = fr.replace(", and the boar's back is at the same height above it in every figure", '')
            assert 'same height above' not in fr
        have[name] = '\n\n'.join([WHO + THIRD.get(name, ''), fr, poses, OWN_COINS.get(name, COINS), COLOUR])
        print('written', name, len(have[name]), 'chars')
    for name, text in WHOLE.items():
        if name not in have:
            have[name] = text
            print('written', name, len(text), 'chars')
    json.dump(have, open(path, 'w'), indent=1)


if __name__ == '__main__':
    main()
