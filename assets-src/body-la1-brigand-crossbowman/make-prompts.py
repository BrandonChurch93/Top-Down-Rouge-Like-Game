#!/usr/bin/env python3
"""Writes the prompts of the Brigand Crossbowman's sheets after the walk into original/prompts.json, each under the
file its take is asked as, BEFORE the take is made, and cuts the look's first figure for the call's second picture.

  python3 assets-src/body-la1-brigand-crossbowman/make-prompts.py

The way is the bodies' builder's (the lead's mail of Dec 4, 2026, 9:28 AM MT; the bodies' builder's of 9:31 AM):
one clip a sheet, 3 to 5 figures, wide gaps, 16:9, a transparent ground; the approved figure passed in FIRST and
the look's first figure SECOND; the prompt says what must not change from key to key. The poses are the plan's
words (game-plan/ENEMIES-rosters.md l.69; ENEMIES-behaviours.md l.244 to 246, the card Single Bolt; l.625 to 629,
the clip table). THE QUARREL (the lead, 9:32 and 9:56 AM): on the bow in the walk, the wind-up and wherever he is
loaded; off from S1 through the strike; the bow empty in the recovery until R3, where the next one is nocked.
PICK (the same ruling, which names no death): on the bow in death-1, gone from death-2 on.
A prompt already in prompts.json is NOT written again: a made take keeps the words that made it.
The wind-up's first wording (`a wide kneeling brace and sights down the stock`, `the held aim`, `one eye sighting along
it`) was REFUSED by the tool's moderation at 10:10 AM MT, Dec 4, 2026: no picture came and no take was made; the
wording below says the same pose in other words.
"""
import importlib.util, json, os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('look_sheet', os.path.join(HERE, 'look-sheet.py'))
LS = importlib.util.module_from_spec(spec); spec.loader.exec_module(LS)
MARGIN = 24   # px of white round the figure, as round the approved cut

WHO = ("Image 1 is the character to draw, the Brigand Crossbowman: a hooded human outlaw in a dark forest-green hooded cloak with a ragged hem and thin worn yellow edging, "
       "a green cloth mask over his nose and mouth so that only the eyes show, a brown leather jerkin, a brown belt with a square steel buckle, steel bracers on both forearms, "
       "brown gloves, mossy green-brown trousers, fur-topped brown leather boots with buckles, a brown leather hip quiver of bolts hanging at his rear hip, and a heavy wooden "
       "crossbow with a curved wooden bow, held in both hands and nocked with one short quarrel whose diamond-shaped head is bright magenta-crimson. Image 2 is the same "
       "character once more, already redrawn for his walk sheet: match image 2's exact painting of the hood, mask, cloak, bracers, quiver, boots and crossbow, its hand-painted "
       "medieval fantasy game-sprite style, its dark outline, its chunky painterly brush texture, its colours and its soft top-left light.")


def frame(n):
    return (f"Draw one wide landscape sprite sheet holding exactly {n} full-body figures of this one same character in a single horizontal row, evenly spaced, with wide clear empty "
            "space between them so that no figure touches or overlaps another (the crossbow of one figure never reaches the cloak of the next) and nothing is cut off by the "
            "picture's edge. WHAT MUST NOT CHANGE from figure to figure: it is one man at one scale, the same body size, the same head size, the same hood, mask, cloak, bracers, "
            "belt, quiver, boots and colours as image 1, the crossbow exactly the crossbow of image 1 and exactly its size; he faces right in the same three-quarter side view as "
            "image 1; the feet (or whatever part of him touches the ground) rest on one invisible horizontal ground line. Fully transparent background. No ground, no floor, no "
            "cast shadow, no dust, no motion lines, no swing trails, no glow, no sparks, no flash, no blood, no flying bolt, no text, no letters, no numbers, no labels, no frames, "
            "no borders.")


LOADED = ("The crossbow, where it is loaded: the string is drawn back and the one quarrel lies in its groove with its crimson diamond head showing beyond the front of the bow, "
          "exactly as in image 1, the same size of head. It never loses its quarrel in a loaded figure, never changes hands, never grows or shrinks.")
EMPTY = ("The crossbow, where it is EMPTY: it has just shot. There is no quarrel on it and none in the air: the groove is bare wood, the string rests slack at the front of the "
         "stock against the bow, and nothing crimson, magenta, pink or red is anywhere on the figure. Do not draw the bolt that was shot, nor any flash or glow.")
COLOUR = ("COLOUR RULE: the bright magenta-crimson quarrel stays crimson exactly as on the passed-in picture (#CD2449 to #E63962); it is the only crimson on the figure. "
          "Nowhere else is there magenta, pink, rose or crimson; other warm glows are amber, orange or gold.")
REST = ("The cloak and the quiver, in every figure: the green cloak's ragged hem is the same as in image 1, the same length and the same tatters; the quiver stays at his rear hip "
        "with the same pale-fletched bolts in it; no bolt's head shows in the quiver.")

SHEETS = {
    't1_idlehit.png': (5, """Figure 1 is the exact pose of image 1, copied unchanged. Then, left to right:
2. Idle, settled: standing still in his low wary stance, both feet planted apart and both knees bent, weight settled, shoulders dropped, the loaded crossbow held at his shoulder and level as in image 1.
3. Idle, breath in: the very same standing pose, feet and legs unchanged and the top of the hood at the same height as in figure 2, only the chest filled and the shoulders raised a little, the front of the crossbow lifted very slightly.
4. Hit recoil: struck from the front, his head and leading shoulder snapped back and away, the torso leaning backward, the crossbow jolted upward out of line in his hands, the cloak thrown forward round him, feet still planted.
5. Hit recover: catching himself, leaning forward again with knees bent, replanting his rear foot, the head coming back down and the crossbow dropping back toward level.
The crossbow is loaded in all five figures.""", LOADED),
    't1_arrival.png': (4, """Figure 1 is the exact pose of image 1, copied unchanged. Then his arrival, left to right:
2. Arrival, lead foot: slipping in with the lead foot reaching far forward and just touching down, the body still leaning back behind it, the loaded crossbow held close across his chest, muzzle low.
3. Arrival, shoulders follow: the weight rolling forward over the lead foot, the shoulders and hooded head pushed forward and low, the crossbow coming up, the cloak trailing behind.
4. Arrival, stance opens: both feet planted wide in his prowling stance, knees bent, the loaded crossbow raised to his shoulder and level, pointing right, ready, as in image 1.
The crossbow is loaded in all four figures.""", LOADED),
    't1_windup.png': (4, """Figure 1 is the exact pose of image 1, copied unchanged. Then the three keys of his wind-up, in which he goes down on one knee and steadies the crossbow; going down is what the player reads, so the body must sink clearly lower from figure to figure:
2. Wind-up one: he spreads his feet far apart and begins to sink, both knees bending deep, the hips dropping, the stock of the loaded crossbow pulled in against his shoulder.
3. Wind-up two: the rear knee goes down to the ground, a wide kneeling stance, the front foot planted flat far ahead; he lifts the crossbow level with his face and tucks his off elbow tight in on his front knee.
4. Wind-up three: the held pose: kneeling on the rear knee, low, compact and perfectly still, the hooded head down behind the stock, looking along it, the crossbow one straight level line from his shoulder through the quarrel's crimson head, pointing right.
The crossbow is loaded in all four figures. The hood of figure 4 stands clearly lower than the hood of figure 1: he is kneeling.""", LOADED),
    't1_strike.png': (4, """Figure 1 is the exact pose of image 1, copied unchanged (it is loaded; it is the only loaded figure). Then the three keys of his shot, all three KNEELING on the rear knee in the wide kneeling brace, the front foot planted flat ahead, and all three with the crossbow EMPTY:
2. Strike one, the release: the string has snapped forward and the bow's two curved limbs have sprung open, the stock kicking back into his shoulder, the crossbow still level and pointing right.
3. Strike two, the recoil: his firing shoulder and torso rocked back by the kick, the head lifted off the stock, the front of the empty crossbow thrown upward a little.
4. Strike three, the follow-through: still kneeling, the torso swaying forward again and the cloak's ragged hem flicked up behind his back by the recoil, the empty crossbow coming back down toward level.
The hoods of figures 2 to 4 stand clearly lower than the hood of figure 1: he is kneeling.""", EMPTY),
    't1_recovery.png': (4, """Figure 1 is the exact pose of image 1, copied unchanged (it is loaded). Then the three keys of his recovery after the shot, in which he cranks the bow back at his hip and steps away; he is open and busy with his weapon:
2. Recovery one, the muzzle drops: rising out of his kneel, both knees still deeply bent, he lets the EMPTY crossbow drop so that its front points down at the ground ahead of his feet, the head lowered to look at it.
3. Recovery two, the reach: half risen, the EMPTY crossbow held low at his hip in the front hand, its butt braced against his belt, while his rear hand reaches back and down to the hip quiver, the fingers closing on the pale fletched end of a bolt that is still in the quiver.
4. Recovery three, back to the moving stance: he shifts his rear foot back and stands again in the low prowling stance of image 1, the crossbow LOADED once more with a fresh quarrel in the groove, its crimson diamond head showing beyond the front of the bow, the string drawn, the stock coming back up to his shoulder.
Figures 2 and 3 are empty; figures 1 and 4 are loaded.""", EMPTY + ' ' + LOADED),
    't1_death.png': (4, """Figure 1 is the exact pose of image 1, copied unchanged. Then the three keys of his fall; no wound, no blood, no cut parts:
2. Death one, the lock: locked in a recoil, twisted away from a blow, the hooded head thrown back, the arms flung open, the loaded crossbow slipping from his front hand, the body rigid.
3. Death two, the fold: one knee buckled to the ground, the torso slumping forward and sideways, the head lolling inside the hood, the crossbow fallen from his hands onto the ground line beside him, EMPTY, its quarrel gone.
4. Death three, the settle: dropped whole and limp on his side on the ground line, lying flat under his cloak, the EMPTY crossbow lying beside him.
Figures 1 and 2 are loaded; figures 3 and 4 are empty.""", LOADED + ' ' + EMPTY),
}


def main():
    look = json.load(open(os.path.join(HERE, 'look.json')))
    fig = LS.figures(Image.open(os.path.join(HERE, look['take'])).convert('RGBA'))[0][1]
    white = Image.new('RGB', (fig.width + 2 * MARGIN, fig.height + 2 * MARGIN), (255, 255, 255))
    white.paste(fig, (MARGIN, MARGIN), fig)
    white.save(os.path.join(HERE, 'passed-in', 'look-figure-1.png'), optimize=True)
    path = os.path.join(HERE, 'original', 'prompts.json')
    prompts = json.load(open(path))
    for name, (n, poses, bow) in SHEETS.items():
        if name not in prompts:
            prompts[name] = '\n\n'.join([WHO, frame(n), poses, bow, REST, COLOUR])
    json.dump(prompts, open(path, 'w'), indent=1)
    print(len(prompts), 'prompts;', ', '.join(f'{k} {len(v)}' for k, v in prompts.items()))


if __name__ == '__main__':
    main()
