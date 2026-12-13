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
A take is named here by its file's name alone. The four that were thrown away (t1_move.png, t2_move.png, t3_move.png,
t2_boar.png) lie under original/not-kept/ (the keeper's row O2152); the kept ones under original/.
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

# THE RIDER'S LAYER FOR THE TWO TELLS HE MAKES AT THE RUN (the lead's ruling of Dec 5, 2026, 4:27 AM MT: the held tells
# of Caltrop Spill and Knife Flick are rider-layer keys; of 4:54 AM: the knives `bright steel with the dark edge and
# room between them`). Each is an EDIT of the kept rider sheet, passed in alone (original/t1_rider.png), so that the
# fox, the chest and the size hold. The card: game-plan/boss-cards/LA1-borderland-keep.md l.169, l.170.
RIDER_HEAD = ("""Image 1 is a sprite sheet of five figures in one row on a transparent background: one same red fox in a teal hooded cloak and gold-trimmed armour, sitting astride with no mount under it, and directly behind it its open iron-bound wooden treasure chest heaped with gold coins, two crowns, a goblet and gems; the fox's bushy orange tail with its white tip streams out to the left under the chest, and two small gold coins hang in the air behind the chest.

Redraw this same sheet with exactly five figures in one row, each where a figure of image 1 stands and exactly as large. In every figure these stay exactly as image 1 paints them: the fox's head, white muzzle, ears and hood, the teal cloak with its gold flecks, the golden shoulder plate and armour, the brown gloves, the bent near leg with the knee forward and the boot hanging down, the chest with its same heap, the tail, the two coins behind the chest, the dark outline, the colours and the brushwork. The bottoms of the five chests stay on one horizontal line. There is no boar, no saddle and no rein anywhere; under the fox's seat and the chest's bottom there is nothing but the fox's hanging boot""")
RIDER_TAIL = ("""Keep the hand-painted medieval fantasy game-sprite style of image 1 exactly: the same dark outline, the same chunky painterly brush texture, the same colours, the same soft top-left light. Wide clear empty space between the figures and a wide empty margin at the left and right edges: nothing is cut off by the picture's edge, and no figure touches another.

Fully transparent background. No ground, no floor, no cast shadow, no dust, no motion lines, no speed streaks, no glow, no sparkle stars, no blood, no text, no letters, no numbers, no labels, no frames, no borders.

COLOUR RULE: no magenta, pink, rose or crimson anywhere; warm glows are amber, orange or gold.""")

WHOLE['t1_caltrop.png'] = (RIDER_HEAD + """ and, in this sheet, ONE NEW THING: a small sack.

THE SACK, the same in every figure that has it: one small bulging sack of pale tan burlap tied at its neck with a dark cord, as big as the fox's head, hanging by its cord from the front near corner of the chest, close behind the fox's hip, its belly hanging down below the chest's bottom beside the fox's thigh. It is plain to see against the chest and the cloak.

ONLY THE FOX'S HEAD, SHOULDERS AND TWO ARMS CHANGE from figure to figure, and what its hands hold. The five figures are five moments of one act, left to right: the fox slits the sack to spill caltrops behind it.

1. Reaching back to the sack: the fox turns its head down and back toward the sack and reaches its rear arm back and down, the gloved hand closing on the sack's neck. Its forward hand stays low in front, closed as if on reins (no rein is drawn).
2. Drawing the knife: the rear hand grips the sack's neck; the forward hand has come across the fox's body and draws a short knife with a HOOKED, curved blade of bright polished steel from a dark sheath at its belt, the blade half out of the sheath. The fox looks at the sack.
3. The knife held at the sack, a held pose: the rear hand holds the sack out a little from the chest by its neck; the other hand holds the hooked knife with its bright curved blade laid against the sack's belly, the hooked tip at the burlap, not yet cutting. The fox looks back over its rear shoulder to the left with a sly grin and narrowed eyes, ears pricked. The blade is bright silver-white with a hard white highlight and a dark outline, plain to see against the tan sack.
4. The slit: the knife has ripped downward and is held low, just under the sack; the sack's belly gapes open in one long dark slit and a short thick spill of small grey iron caltrops (little four-spiked iron stars with pale glints, eight to ten of them) pours out of the slit and falls down and back to the left, in the air under the sack. The spill is short: its lowest caltrop is no lower than the sole of the fox's hanging boot. The fox bares its teeth in a grin, looking back to the left.
5. Sheathing the knife: the sack hangs empty, flat and limp from its cord, its slit open, no caltrop left; the fox faces forward again to the right and pushes the hooked knife back into the sheath at its belt with its forward hand, the blade half in; the rear hand comes forward, low.

"""
+ RIDER_TAIL)

WHOLE['t1_knife.png'] = (RIDER_HEAD + """.

ONLY THE FOX'S HEAD, SHOULDERS, CHEST AND TWO ARMS CHANGE from figure to figure, and what its hands hold. The five figures are five moments of one act, left to right: the fox twists round in its seat and throws three knives backward, to the left, over its treasure chest.

THE KNIVES, the same wherever they are drawn: three throwing knives with broad leaf-shaped blades of BRIGHT POLISHED STEEL, pale silver-white with a hard white highlight down each blade and a clean dark outline round each blade, each blade as long as the fox's forearm, with a short dark grip. They are spread WIDE APART like the three ribs of an open fan, with a clear empty gap as wide as a blade between one blade and the next, so that each of the three blades is seen whole and apart, against empty background and not against the chest or the cloak. They are knives, hard and shining; they must not look like feathers, leaves or claws.

1. Twisting round: the fox has turned its shoulders and its head back to the left and looks back over the chest with narrowed eyes; its rear hand has gone to its belt at the hip and grips three knife grips there, the blades still down in a dark sheath; the forward hand stays low in front, closed as if on reins (no rein is drawn).
2. The knives fanned: the fox, twisted round to the left, holds its rear hand up in front of its own shoulder at the height of its muzzle with the three knives fanned between its gloved fingers, the three bright blades pointing up and spread wide; it looks at its target to the left, teeth bared.
3. Arm cocked, a held pose: the fox's chest and face are turned back to the left; the throwing arm is raised and bent, cocked back with the hand high above and behind its head (to the right of and above the head, over empty background), the three knives fanned in that hand, the three bright blades pointing up and to the right, spread wide with empty background between them; the other hand low in front as if on reins. Eyes narrowed on the target to the left, teeth bared.
4. The throw: the throwing arm has whipped over and is flung out straight to the left above the chest, the gloved hand open with the fingers spread, EMPTY: the knives have left it and are not drawn anywhere in this figure. The fox's shoulders follow the throw, its muzzle pointing left, mouth open in a snarl.
5. Turning forward: the fox's shoulders and head are half-way back round to the right, the head looking forward to the right, the throwing arm coming down across its body toward its front, the hand empty; the other hand low in front.

"""
+ RIDER_TAIL)

WHOLE['t1_recover.png'] = (RIDER_HEAD + """.

ONLY THE FOX'S HEAD, SHOULDERS AND TWO ARMS CHANGE from figure to figure, and in figure 5 the cloak's hem and the tail's tip. The fox faces forward, to the right, in all five; it holds nothing in its hands; there is no sack and no knife.

1. Looking ahead: the fox sits upright and looks straight ahead to the right with its ears pricked forward, both hands low in front of it, closed as if on reins (no rein is drawn).
2. Urging on: the fox leans far forward and low, its forward arm thrown out ahead and pointing forward to the right, its rear hand raised behind it, open, about to slap down; its mouth open in a yip, ears forward.
3. Grabbing the reins: the fox leans forward and reaches both arms down and forward, both gloved hands just closing into fists low in front of its knee as if catching reins (no rein is drawn); it looks down at its hands.
4. Leaning into the run: the fox is crouched low and far forward over where the boar's neck would be, its head down and thrust forward, ears laid flat back along the hood, elbows tucked in, both fists low in front.
5. The riding pose half-way between figure 1 and figure 2 of image 1, for a loop with them: the fox exactly as in figure 1 of image 1, leaning forward and looking ahead, both hands low in front; the cloak's hem and the tail's tip are lifted exactly half as far as figure 2 of image 1 lifts them, and the heap in the chest sits half-way between the two.

"""
+ RIDER_TAIL)


# ONE KNIFE BESIDE THE THREE (the lead, Dec 5, 2026, 4:54 AM MT: `if they do not, show the arm with one knife beside
# it and say which reads`). At 100 percent of the wide window the three thin blades of t1_knife.png stand a pixel or
# two wide and the dark edge takes most of that, so they read as a dark spiked fan. An EDIT of the kept sheet
# t1_knife.png, passed in alone: the same five figures, one broad blade where the three thin ones were.
WHOLE['t1_oneknife.png'] = ("""Image 1 is a sprite sheet of five figures in one row on a transparent background: one same red fox in a teal hooded cloak and gold-trimmed armour, sitting astride with no mount under it, its open iron-bound treasure chest heaped with gold directly behind it, its bushy tail streaming to the left under the chest and small gold coins in the air behind the chest. The five figures are five moments of one act: the fox twists round and throws knives backward. In figure 2 it holds three thin knives fanned in front of its chest; in figure 3 its arm is cocked high with three thin knives fanned in its raised hand.

Redraw this same sheet with exactly five figures in one row. Each figure stays exactly where it is in image 1 and exactly as large, and everything in it stays exactly as image 1 paints it: the fox's head and where it looks, the hood, the cloak, the armour, both arms and where each hand is, the bent leg and the boot, the chest and its heap, the tail, the coins, the dark outline, the colours and the brushwork. Figures 1, 4 and 5 are redrawn with no change at all.

THE ONLY CHANGE, in figures 2 and 3: where the hand holds three thin knives, it now holds ONE BIG THROWING KNIFE instead, and no other knife. The one knife: a single broad, heavy, leaf-shaped dagger blade of BRIGHT POLISHED STEEL, pale silver-white all over with a hard white highlight down its middle and a clean dark outline round it, with a short dark grip in the fox's gloved fist and a small gold cross-guard. The blade is as long as the fox's whole head from chin to ear tip and as wide at its widest as the fox's muzzle: a big, plain, unmistakable knife, far broader than the thin knives of image 1.
In figure 2 the fox holds the one knife upright in front of its shoulder, the broad blade pointing straight up, standing clear above the fox's glove against the empty background beside its head, not against the chest.
In figure 3 the one knife is in the raised, cocked hand high above the head: the broad blade points up and to the right, the whole blade against empty background, well clear of the fox's ears and of the goblet on the chest.
It is one knife, hard and shining; it must not look like a feather, a leaf, a claw or a sword.

""" + RIDER_TAIL)

# THE RIDING CLIP FROM ONE SHEET (the lead, Dec 5, 2026, 5:11 AM MT: `one in-between rider key, one take`). The
# in-between asked as the fifth figure of t1_recover.png came with the hood up and the head 14 px (wide window) from
# the two riding keys' heads: more of a pop than the flap it was to mend, so it is no key. This take asks the WHOLE
# riding clip in one sheet, five steps of one swing, so that the steps are drawn by one hand in one go. An EDIT of the
# kept rider sheet t1_rider.png, passed in alone.
WHOLE['t1_ride.png'] = ("""Image 1 is a sprite sheet of five figures in one row on a transparent background: one same red fox in a teal cloak and gold-trimmed armour, its hood down behind its head and both ears showing, sitting astride with no mount under it, and directly behind it its open iron-bound wooden treasure chest heaped with gold coins, two crowns, a goblet and gems; the fox's bushy orange tail with its white tip streams out to the left under the chest, and two small gold coins hang in the air behind the chest. Figure 1 of image 1 is the fox riding with the cloak's hem and the tail hanging LOW. Figure 2 of image 1 is the same fox riding with the cloak's hem and the tail swung UP a little.

Draw a new sheet with exactly five figures in one row, evenly spaced, all five exactly as large as figure 1 of image 1. ALL FIVE FIGURES ARE THE SAME RIDING FOX IN THE SAME POSE, the pose of figure 1 of image 1, as if traced from it five times: the same head looking forward to the right, the hood down, both ears up, the same white muzzle and narrowed eyes, the same shoulders, the same golden shoulder plate, the same two arms with both gloved fists held low in front as if on reins (no rein is drawn), the same bent near leg with the knee forward and the boot hanging down, the same chest with exactly the same heap, crowns and goblet on it. None of that moves or changes at all from figure to figure: no head turn, no arm movement, no lean.

THE ONLY THING THAT DIFFERS between the five figures is how far three soft things have swung, in five small even steps of one smooth swing, as a cloak and a tail swing on a galloping rider:
- the lower hem of the teal cloak behind the fox's hip,
- the bushy tail and its white tip,
- the two small gold coins in the air behind the chest.
Figure 1: all three at their LOWEST, exactly as figure 1 of image 1 paints them.
Figure 5: all three at their HIGHEST, exactly as figure 2 of image 1 paints them: the hem lifted, the tail lifted, the coins a little higher.
Figure 2: one quarter of the way from figure 1 to figure 5. Figure 3: exactly half-way. Figure 4: three quarters of the way.
The swing is small: from figure 1 to figure 5 the tail's tip rises by about the width of the fox's fist, and each step between neighbours is a quarter of that.

There is no boar, no saddle and no rein anywhere; under the fox's seat and the chest's bottom there is nothing but the fox's hanging boot. The bottoms of the five chests stay on one horizontal line.

""" + RIDER_TAIL)

# THE BAKED CLIPS (the lead's ruling of Dec 5, 2026, 4:27 AM MT: `every other clip one baked key (entry, opening pose,
# flinch, death, Head Off, Wheel and Gore, where the boar plants)`): the Fox whole, boar, rider and chest in one key.
# Each is an EDIT of passed-in/whole-five.png passed in alone (made by whole-five.py from the part's own cut keys: the
# Fox as the game lays him at the run, five times in a row), so that the body, the look and the size are the run's.
# FIGURE 1 OF EVERY SHEET IS ASKED UNCHANGED: it is the yardstick cut-keys.py lays over whole-five.png's figure 1 to
# find the take's one factor, and no key. These supersede t1_entry, t1_death, t1_goretell, t1_gorestrike and t1_headoff
# above, which were written at 4:16 AM for the approved crop and were NEVER ASKED. The card: l.160 to l.183.
BAKED_HEAD = ("""Image 1 is a sprite sheet on a transparent background that shows the same figure five times in one row: a red fox with a white muzzle, in a teal cloak flecked with gold and gold-trimmed armour, its hood down behind its head and both ears showing, riding a big tusked shaggy brown wild boar at the gallop on a low brown leather saddle over a dark red saddle cloth; strapped on the boar's back directly behind the fox is one open iron-bound wooden treasure chest heaped with gold coins, two jewelled crowns, a gold goblet and gems; the fox's bushy orange tail with its white tip streams out to the left under the chest, and two small gold coins hang in the air behind the chest.

Redraw this sheet with exactly five figures in one row, each standing where a figure of image 1 stands, with clear empty space between them. FIGURE 1, the leftmost, STAYS EXACTLY AS IT IS IN IMAGE 1: the same place, the same size, the same pose, nothing changed.

FIGURES 2, 3, 4 AND 5 are the same fox on the same boar with the same chest, DRAWN AT EXACTLY THE SCALE OF FIGURE 1, in four new poses. In each of them these are exactly as large and painted exactly as in figure 1: the boar's head with its two pale tusks, pink snout and amber eye; the boar's deep shaggy trunk; the fox's head, white muzzle and two ears; the teal cloak; the golden shoulder plate; the chest with its same heap, as long as the boar's back from shoulder to rump. Do not draw a figure smaller to make room: every pose fits in its place. Everything faces right, in the same three-quarter side view as figure 1, unless a pose says otherwise.

THE GROUND: there is no ground drawn. Every hoof that a pose calls planted stands on one same invisible horizontal line, a little below the lowest hoof of figure 1.
""")
BAKED_TAIL = ("""Keep the hand-painted medieval fantasy game-sprite style of image 1 exactly: the same dark outline, the same chunky painterly brush texture, the same colours, the same soft top-left light. Nothing is cut off by the picture's edge, and no figure touches another.

Fully transparent background. No ground, no floor, no cast shadow, no dust, no dirt clods, no skid marks, no motion lines, no speed streaks, no glow, no sparkle stars, no breath cloud, no spit, no blood, no text, no letters, no numbers, no labels, no frames, no borders. No gate, no wall, no post.

COLOUR RULE: no magenta, pink, rose or crimson anywhere but the boar's own snout and tongue; warm glows are amber, orange or gold.""")
TWO_COINS = "THE COINS: in every figure exactly two small gold coins hang in the air close behind the chest, as in figure 1. Never more, never a stream, and never a coin on the ground."


def baked(act, poses, coins=TWO_COINS):
    return BAKED_HEAD + "\n" + act + "\n\n" + poses + "\n\n" + coins + "\n\n" + BAKED_TAIL


WHOLE['t1_gore.png'] = baked(
    "THE ACT, left to right in figures 2 to 5: the boar stops dead, wheels round and lowers its tusks, then charges. In all four the fox CLINGS ON and holds no weapon.",
    """2. Planting: the boar has stopped dead in its run. Both forelegs are planted, stiff and straight, close together under its chest; the stop throws its weight forward, so the trunk tilts down toward the head and the hindquarters lift, both hind legs bent and a little off the ground. The mouth is open. The fox is thrown forward and hauls back hard on the reins with both hands, leaning back, its ears flat; the cloak's hem and the tail swing forward.
3. Wheeling: the boar is caught in the middle of a tight turn on its planted forelegs. Its trunk is bent in a curve: the head and shoulders are turned toward the viewer and to the right, the snout pointing a little out of the picture, both tusks seen; the hindquarters skid round behind it to the left, both hind hooves planted and sliding, the hind legs spread. The fox clings low against the boar's neck with both arms, its ears flat; the cloak and the tail whip round behind.
4. Head down, ready to charge, a held pose: the boar faces right and stands on all four planted hooves, the forelegs bent and the shoulders dropped low, the hind legs coiled under the rump; the head is lowered almost to the ground line with BOTH PALE TUSKS POINTING STRAIGHT FORWARD to the right, the amber eye glaring up from under the brow, the bristles along the spine raised in a crest. The fox lies flat along the boar's neck, clinging with both hands in the bristles, its head low behind the boar's head, ears flat, grinning.
5. The charge, travelling: the boar runs flat out with its head held down below the line of its back and both pale tusks pointing straight forward to the right like two spear points; all four hooves are off the ground, the forelegs reaching forward, the hind legs stretched back, the trunk low, long and level, the bristles along the spine raised. The fox lies flat along the boar's neck, clinging with both hands, ears flat; the cloak and the tail stream straight back.""")

WHOLE['t1_gorehit.png'] = baked(
    "THE ACT, left to right in figures 2 to 5: the end of the boar's tusk charge and its slow stop. In all four the fox holds no weapon.",
    """2. The impact: both forelegs are planted and the boar's head is tossed sharply UP and to the right, the snout high, both tusks hooking upward through the air at the top of their swing, the mouth open; the hindquarters are lifted by the stop, both hind hooves a little off the ground. The fox is thrown forward and up, half out of the saddle, holding on by the reins with both hands; the chest's heap jolts.
3. The skid after it: the boar slides with all four legs braced stiff, the forelegs out in front and the hind legs set wide, all four hooves planted, the trunk leaning back, the head coming down, the mouth open. The fox drops back into the saddle, pulling on the reins with both hands; the cloak falls.
4. Staggering: the boar takes one heavy slow step, three hooves planted and the near foreleg lifted and bent, the head hanging low, the mouth open, blowing hard, the flanks swollen. The fox sits back, one hand on the reins, the other wiping its brow, looking ahead to the right, its tongue out.
5. Coming to a stand: the boar stands on all four planted hooves, the legs braced a little apart, the head low, the mouth open. The fox sits upright and has begun to turn its head back to the left to look over its shoulder, its ears going flat; the tail hangs down behind, the cloak hangs straight.""")

WHOLE['t1_shy.png'] = baked(
    "THE ACT, left to right in figures 2 to 5: something has stepped into the boar's path and the boar shies: it rears, squeals, comes down sideways and stops. The fox holds no weapon.",
    """2. Rearing: the boar rears up on its hind legs, both hind hooves planted, its trunk tilted up at about forty-five degrees, both forelegs lifted and pawing in the air in front of its chest, the head thrown up and back, the mouth wide open in a squeal, the eye rolling white. The fox is thrown back against the chest, one hand on the reins; the cloak and the tail hang down behind.
3. The fox clutches the chest: the boar is still reared at the top of the rear, exactly as in figure 2. The fox has let go of the reins and twisted round to throw BOTH ARMS AROUND THE CHEST to hold it on, its eyes wide and round with white showing, its ears flat, its mouth open in alarm; the chest tilts backward.
4. Landing sideways: the boar comes down hard on its forelegs, twisted toward the viewer: both fore hooves planted with the knees bent, the hindquarters skewed round behind and still in the air, the head turned away to the left as it shies from what is in front of it. The fox hangs on to the chest with one arm and the reins with the other, its body flung sideways.
5. Stopping: the boar stands on all four planted hooves with its legs splayed wide, its head swinging low, the mouth open, blowing. The fox pushes itself upright off the chest with one hand, its ears flat and its eyes still wide, looking back to the left over its shoulder.""",
    "THE COINS: figures 2 and 3, exactly three small gold coins slide off the back of the chest into the air behind it; figure 4, a loose spray of exactly six small gold coins flies up from the chest, close above it; figure 5, exactly two coins hang close behind the chest. Never a stream, and never a coin on the ground.")

WHOLE['t1_open.png'] = baked(
    "Figures 2 and 3 are one standing pose at two moments of a breath; figures 4 and 5 are two moments of a flinch at the run. The fox holds no weapon.",
    """2. Halted and blowing, breath out: the boar has skidded to a halt and stands still on all four planted hooves, the four legs braced a little apart, the head low, the mouth open, the flanks drawn in. The fox sits upright in the saddle and looks back over its shoulder to the left, its muzzle seen in profile pointing left over the chest, its ears pressed flat back against its head, the eyes wide; the tail hangs down behind, the cloak hangs straight.
3. The same pose, breath in: figure 2 again, exactly where and as it stands, as if traced, with only these changes: the boar's flanks and ribs are swollen outward and its back is a little higher, its head is lifted a little, its mouth is open wider; the fox's tail has flicked up and curls behind the chest. Hooves, legs, fox, cloak and chest are exactly as in figure 2.
4. The fox ducks: the boar gallops exactly as in figure 1, legs and all. The fox has ducked down flat behind the boar's neck, its head pulled down between its shoulders, its eyes squeezed shut, its ears flat, one arm thrown up over its head; the cloak billows up behind it.
5. The boar squeals: the boar still at the gallop with its legs as in figure 1, but its head is thrown up and back, the mouth wide open in a squeal, the eye squeezed shut, the bristles along the spine raised. The fox is still ducked low as in figure 4, peering out with one eye open.""")

WHOLE['t1_enter.png'] = baked(
    "THE ACT, left to right in figures 2 to 5: the fox and the boar burst into an arena and pull up. The fox holds no weapon.",
    """2. Bursting in at full gallop: the boar at full stretch, all four hooves off the ground, the forelegs reaching far forward, the hind legs far back, the head low and thrust forward. The fox crouches low over the boar's neck with a wide grin; the cloak and the tail stream straight back.
3. The skid: the boar brakes hard, both forelegs stiff and braced far out in front with both fore hooves planted, its haunches dropped low and its hind legs folded under the rump, the rump almost sitting, the head thrown up and back, the mouth open. The fox is thrown forward against the boar's neck, one hand gripping the reins, the other flung back to hold the chest; the cloak and the tail swing forward.
4. The look round: the boar stands still on all four planted hooves, legs braced a little apart, head level, snorting. The fox sits upright, turns its head and shoulders to look back to the left over its shoulder, and GRINS slyly with its teeth showing, its ears pricked; the tail curls up behind.
5. Pawing the ground: the boar stands with three hooves planted and its near foreleg lifted and bent, the hoof scraping backward; its head is lowered with the tusks pointing forward and down. The fox leans forward over the boar's neck, looking ahead to the right, narrow-eyed, both hands on the reins.""",
    "THE COINS: figure 2, a loose spray of exactly six small gold coins flies up and back from the chest, close above and behind it; figures 3, 4 and 5, exactly two coins hang close behind the chest. Never a stream, and never a coin on the ground.")

WHOLE['t1_flee.png'] = baked(
    "Figure 2 is the last moment of a flinch at the run; figures 3 to 5 are the fox's escape, left to right. The fox holds no weapon.",
    """2. The coin spurt: the boar gallops exactly as in figure 1, legs and all. The chest has been jolted hard and tilts back; the fox, sitting as in figure 1, glances back at it over its shoulder with a wince, one hand reaching back to the chest's rim.
3. The fox points the way: the boar gallops exactly as in figure 1. The fox rises in the saddle and stretches its forward arm out straight ahead, POINTING to the right with one gloved finger, its mouth open in a yip, its ears pricked forward; the other hand holds the reins.
4. The full sprint: the boar runs faster than in figure 1, flat out and stretched to its longest, the trunk low and level, all four hooves off the ground, the forelegs reaching far forward and the hind legs stretched far back, the head thrust forward, the ears laid back. The fox lies low along the boar's neck, both hands on the reins; the cloak and the tail stream straight back, level.
5. Gone, waving its tail: the boar exactly as in figure 4, at the full sprint. The fox has turned round in the saddle to look back to the left, laughing with its mouth open and its eyes shut, and its bushy orange tail with the white tip is raised HIGH above the chest and curled over like a waving flag; one hand is lifted in a mocking wave beside its head, the other holds the reins.""",
    "THE COINS: figure 2, a spurt of exactly five small gold coins jumps straight up out of the chest, close above it; figures 3, 4 and 5, exactly two coins hang close behind the chest. Never a stream, and never a coin on the ground.")

WHOLE['t1_fall.png'] = baked(
    "THE ACT, left to right in figures 2 to 5: the boar goes down and the fox and its chest with it; it is their defeat. Each figure stays as wide as figure 1: the fox falls toward the viewer, never out in front of the boar's snout. The fox holds no weapon.",
    """2. The stumble: the boar's forelegs buckle at the knees, both knees down on the ground line, the snout dropping to the ground, the rump still up and the hind legs still driving, the eye squeezed shut. The fox is pitched forward over the boar's neck, its arms flung out, the reins flying loose, its eyes wide and its mouth open; the chest tips forward.
3. The fox tumbles off: the boar is down on its chest and belly on the ground line, the legs folding under it, the head turned aside, the mouth open. The fox is in the air beside the boar's near shoulder, falling toward the viewer head over heels, upside down, the cloak flapping over it and the tail above it; the chest has broken its straps and slides off the boar's back toward the rump, tilted.
4. The chest bursts open: the boar lies on its side on the ground line, the legs limp, the eye shut, the tongue out. The fox lies sprawled on its back on the ground line against the boar's near flank, in front of its belly, limbs spread, the eyes shut, the tail limp. The chest has hit the ground behind the boar's rump and split: its lid is off and its planks are sprung apart, and the two crowns, the goblet and a burst of coins fly up out of it, all of them in the air above it.
5. Still: the boar lies on its side exactly as in figure 4. The fox lies on its back exactly as in figure 4. The chest lies broken open on its side behind the boar's rump, EMPTY and dark inside. The crowns and the goblet are gone.""",
    "THE COINS: figure 2, exactly three coins tumble behind the chest; figure 3, a short pour of exactly five coins falls from the tilted chest through the air; figure 4, a burst of exactly ten small gold coins in the air above the split chest; figure 5, exactly three coins still in the air low above the broken chest, falling. In no figure does a coin, a crown or a goblet lie on the ground.")

# THE THREE KNIVES' ONE FAIR TAKE (the lead, Dec 5, 2026, 5:45 AM MT: `tell 2 and tell 3 (held) again, him TWISTED
# ROUND with his head over his shoulder, and three BROAD knives fanned wide, each blade at least 3 px of bright steel
# between its dark edges at the wide window's 100 percent and the tips clear of each other by at least 3 px`). An EDIT
# of the kept sheet t1_oneknife.png, passed in alone: its one broad blade read (FOX 5: 31.1 px long, 6.2 px thick in
# the wide window), so each of the three is asked exactly as long and as broad as that one.
WHOLE['t1_threeknives.png'] = ("""Image 1 is a sprite sheet of five figures in one row on a transparent background: one same red fox in a teal hooded cloak and gold-trimmed armour, sitting astride with no mount under it, its open iron-bound treasure chest heaped with gold directly behind it, its bushy tail streaming to the left under the chest and small gold coins in the air behind the chest. The five figures are five moments of one act: the fox throws a knife backward, to the left, over its treasure chest. In figure 2 it holds one broad bright knife upright in front of its shoulder; in figure 3 its arm is cocked high with that one broad knife in its raised fist.

Redraw this same sheet with exactly five figures in one row. Each figure stays exactly where it is in image 1 and exactly as large. Figures 1, 4 and 5 are redrawn with no change at all. In figures 2 and 3 these stay exactly as image 1 paints them: the chest and its heap, the crowns and the goblet, the tail, the coins, the belt, the bent near leg with the knee forward and the boot hanging down, the size of the fox's head, the dark outline, the colours and the brushwork.

THERE ARE TWO CHANGES, both in figures 2 and 3 only.

CHANGE 1, THE FOX IS TWISTED ROUND IN ITS SEAT: its hips and legs still face right, but its chest and both shoulders are turned back toward the treasure chest, and its head is turned right round over its rear shoulder, so that its MUZZLE POINTS TO THE LEFT: the head is seen in profile facing LEFT, the black nose and white muzzle at the left side of the head, the eye narrowed on a target behind it to the left, the teeth bared, the ears up. The fox looks back over its treasure chest. The hood lies as in image 1.

CHANGE 2, THREE KNIVES WHERE THERE WAS ONE: the fist that holds one knife in image 1 now holds THREE knives of that same kind, fanned wide. Each of the three blades is exactly as long and exactly as broad as the one blade of image 1: a broad, heavy, leaf-shaped dagger blade of BRIGHT POLISHED STEEL, pale silver-white all over with a hard white highlight down its middle and a clean dark outline round it. The three short dark grips are gathered in the fox's one gloved fist; from the fist the three blades spread apart like three spread fingers of an open hand: the two outer blades stand at a right angle to each other and the middle blade stands exactly half-way between them. Between each blade and the next there is a wide wedge of EMPTY TRANSPARENT BACKGROUND, from just above the fist out to the tips; the three tips are far apart, each farther from the next tip than a blade is broad. No blade crosses or touches another blade past the fist. They are three knives, hard and shining; they must not look like feathers, leaves, claws, a trident or a sword.
In figure 2 the fox holds the fan up beside its head, the fist at the height of its ear on the side away from the treasure chest: the middle blade points straight up, one blade leans up and to the left, one up and to the right; all three blades stand clear above the fox's head and glove against empty background, and no blade lies across the fox's face, the hood, the goblet or the treasure.
In figure 3, a held pose, the throwing arm is cocked: raised and bent, the fist high above and behind the fox's head (above and to the right of the head), the three knives fanned in it: one blade points straight up, the middle blade up and to the right, one blade to the right; all three blades against empty background, well clear of the fox's ears. The whole fan is inside the picture, with empty space above its highest tip.

""" + RIDER_TAIL)

# CALTROP SPILL'S SACK AGAIN (the lead, Dec 5, 2026, 5:45 AM MT: `the sack BEHIND his seat on the boar's flank side, at
# his tail, him reaching BACK to it, the slit and the first caltrops falling behind the saddle against the floor. That
# is the plan's line; the knob at the knee is not kept longer than that take`; the card, l.169: `the fox reaches back
# to a sack on the boar's flank`). Asked as t1_caltrop.png was: the kept rider sheet t1_rider.png passed in alone.
WHOLE['t1_sack.png'] = (RIDER_HEAD + """ and, in this sheet, ONE NEW THING: a small sack BEHIND the fox.

THE SACK, the same and in the same place in every figure: one small bulging sack of pale tan burlap tied at its neck with a dark cord, as big as the fox's head. It hangs by its cord from the BOTTOM EDGE OF THE TREASURE CHEST, under the middle of the chest, BEHIND the fox's seat: it hangs down below the chest right where the fox's tail leaves its body, in front of the orange tail, a full arm's length behind the fox's hip. It is NOT at the fox's knee, NOT at its thigh and NOT in front of the fox. Its pale burlap is plain to see against the orange tail.

ONLY THE FOX'S HEAD, SHOULDERS AND TWO ARMS CHANGE from figure to figure, and what its hands hold; to reach the sack the fox leans back and twists at the waist. The five figures are five moments of one act, left to right: the fox reaches BACK to the sack behind its seat and slits it to spill caltrops behind it.

1. Reaching back: the fox twists at the waist and leans back, turns its head back and down to the left toward the sack and stretches its rear arm straight BACK and down behind its seat, the gloved hand closing on the sack's neck under the chest. Its forward hand stays low in front, closed as if on reins (no rein is drawn).
2. Drawing the knife: the rear hand, stretched back, grips the sack's neck behind the seat; the fox still looks back at the sack. The forward hand has come across the fox's body and draws a short knife with a HOOKED, curved blade of bright polished steel from a dark sheath at its belt, the blade half out of the sheath.
3. The knife held at the sack, a held pose: the fox is twisted round to the left and leans back, and both arms reach back behind its seat: one hand holds the sack by its neck, the other holds the hooked knife with its bright curved blade laid against the sack's belly, the hooked tip at the burlap, not yet cutting. The fox looks back over its rear shoulder to the left with a sly grin and narrowed eyes, ears pricked. The blade is bright silver-white with a hard white highlight and a dark outline, plain to see against the tan sack.
4. The slit: the knife has ripped downward and is held low, just under the sack; the sack's belly gapes open in one long dark slit, and a short thick spill of small grey iron caltrops (little four-spiked iron stars with pale glints, eight to ten of them) pours out of the slit and falls down and BACK, to the LEFT, away behind the fox: the spill trails off to the left under the tail and past the tail's white tip, its farthest three or four caltrops in the empty air to the left of the tail's tip. No caltrop is in front of the fox or under its boot, and the lowest caltrop is no lower than the sole of the fox's hanging boot. The fox bares its teeth in a grin, looking back to the left.
5. Sheathing the knife: the sack hangs empty, flat and limp behind the seat where it hung, its slit open, no caltrop left; the fox faces forward again to the right and pushes the hooked knife back into the sheath at its belt with its forward hand, the blade half in; the rear hand comes forward, low.

"""
+ RIDER_TAIL)

# THE OPENING POSE'S BREATH AGAIN (my pick, named to the lead in FOX 6: the second opening key of t1_open.png came as
# another pose, the fox's head turned, the tail jumped, the mouth agape, though it was asked `as if traced`). What held
# before holds here: an EDIT of a sheet that already holds the picture five times (passed-in/open-five.png, made by
# open-five.py from the first opening key's own pixels), figure 1 unchanged as the yardstick, one small change asked in
# even steps, as t1_ride.png was asked.
WHOLE['t1_breath.png'] = ("""Image 1 is a sprite sheet on a transparent background that shows the same figure five times in one row, five exact copies: a big tusked shaggy brown wild boar standing still on all four planted hooves, its head low and its mouth open, blowing after a hard run; on its back, on a low brown leather saddle, sits a red fox with a white muzzle in a teal cloak and gold-trimmed armour, looking back over its shoulder to the left with wide eyes and its ears laid back; strapped behind the fox is an open iron-bound wooden treasure chest heaped with gold coins, two jewelled crowns, a gold goblet and gems; the fox's bushy orange tail with its white tip hangs down behind; two small gold coins hang in the air behind the chest.

Redraw this same sheet with exactly five figures in one row. Each figure stays exactly where it is in image 1 and exactly as large. FIGURE 1, the leftmost, STAYS EXACTLY AS IT IS IN IMAGE 1, nothing changed.

In figures 2, 3, 4 and 5 everything stays exactly as image 1 paints it, as if traced: the four hooves on the same four spots, the four legs, the boar's head, tusks, snout, eye and open mouth, the saddle and its straps, the fox's head and where it looks, its ears, muzzle and eyes, both arms and hands, the cloak, the armour, the leg and the boot, the tail, the chest with exactly the same heap, crowns and goblet, the two coins, the dark outline, the colours and the brushwork. No head turns, no leg moves, no tail flicks, no mouth opens wider.

THE ONLY THING THAT DIFFERS between the five figures is the boar's BREATH, in four small even steps of one slow breath in: the boar's ribcage and belly swell, and with them the line of its back, and everything that sits on its back (the saddle, the fox, the chest, the tail, the coins) rides up with it, unchanged.
Figure 1: breath all the way OUT, exactly as image 1: the flanks drawn in.
Figure 5: breath all the way IN: the boar's ribcage and belly are swollen round, the belly's underline hangs a little lower and fuller between the legs, the line of the back over the shoulders and ribs stands a little higher, the bristles along the spine lift a little; the saddle, the fox and the chest sit higher by exactly that much.
Figure 2: one quarter of the way from figure 1 to figure 5. Figure 3: exactly half-way. Figure 4: three quarters of the way.
The breath is small: from figure 1 to figure 5 the back, the fox and the chest rise by about the height of the boar's eye, and the belly's underline drops by half of that; each step between neighbours is a quarter of that. The hooves do not leave their spots and the legs do not bend.

""" + BAKED_TAIL)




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
