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


def main():
    path = os.path.join(HERE, 'original', 'prompts.json')
    have = json.load(open(path)) if os.path.exists(path) else {}
    for name, (n, poses) in SHEETS.items():
        if name in have:
            continue
        have[name] = '\n\n'.join([WHO + THIRD.get(name, ''), frame(n), poses, COINS, COLOUR])
        print('written', name, len(have[name]), 'chars')
    json.dump(have, open(path, 'w'), indent=1)


if __name__ == '__main__':
    main()
