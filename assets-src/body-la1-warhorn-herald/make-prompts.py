#!/usr/bin/env python3
"""Writes the prompts of the Warhorn Herald's sheets after the walk into original/prompts.json, each under the
file its take is asked as, BEFORE the take is made, and cuts the pictures passed in beside the approved figure.

  python3 assets-src/body-la1-warhorn-herald/make-prompts.py

The way is the bodies' builder's (the lead's mail of Dec 4, 2026, 9:28 AM MT; the bodies' builder's of 9:31 AM):
one clip a sheet, 3 to 5 figures, wide gaps, 16:9, a transparent ground; the approved figure passed in FIRST and
the look's figure SECOND; the prompt says what must not change from key to key. The poses are the plan's words
(game-plan/ENEMIES-rosters.md l.85; ENEMIES-behaviours.md l.416 to 418, the card Rally; l.625 to 629, the clip
table). THE BANNER (the lead, 9:32 AM): body, burnt orange, on every key, a part the keys move. The ring, the
links and the aura are the bodies' builder's separate pictures: none is asked here.
PICK (the bodies' builder's `your look's first figure second`): the second picture is the walk's first KEY of take
2 (passed-in/look-figure-walk.png, the horn carried low), not its first figure: that one is the copy of EN2-1 with
the horn at the lips, which the first picture already shows, and the horn low is what take 2 was made for.
PICK (the lead, 9:56 AM: `take 1's figures stand as the model for his wind-up and strike`): to the wind-up's and
the strike's sheet a THIRD picture is passed in, take 1's second figure (passed-in/look-figure-blowing.png).
A prompt already in prompts.json is NOT written again: a made take keeps the words that made it.
"""
import importlib.util, json, os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('look_sheet', os.path.join(HERE, 'look-sheet.py'))
LS = importlib.util.module_from_spec(spec); spec.loader.exec_module(LS)
MARGIN = 24   # px of white round the figure, as round the approved cut

WHO = ("Image 1 is the character to draw, the Warhorn Herald: a kettle-helmed soldier with a short brown beard, a round steel kettle helm with a brim, a rust-red neck cloth, a "
       "tattered mustard-yellow heraldic surcoat with ragged hems and black leaf-shaped devices on it, grey mail sleeves, grey padded trousers, a brown leather belt with a brass "
       "buckle and hanging pouches, fur-topped brown leather boots, a ragged burnt-orange banner with a black device, hanging from a short crossbar on a wooden pole that is "
       "strapped to his back and topped with a dark feather tuft, and a huge curved bone warhorn with brass bands and a wide brass rim, held in both hands. Image 2 is the same "
       "character once more, already redrawn for his walk sheet, carrying the horn low across his chest: match image 2's exact painting of the helm, beard, surcoat, mail, belt, "
       "boots, banner, pole and horn, its hand-painted medieval fantasy game-sprite style, its dark outline, its chunky painterly brush texture, its colours and its soft "
       "top-left light.")
BLOWING = " Image 3 is the same character redrawn with the horn at his lips: it is the model for how he holds the horn when he blows."


def frame(n):
    return (f"Draw one wide landscape sprite sheet holding exactly {n} full-body figures of this one same character in a single horizontal row, evenly spaced, with wide clear empty "
            "space between them so that no figure touches or overlaps another (the horn of one figure never reaches the banner of the next), and with a wide empty margin at the "
            "left edge and at the right edge of the picture: nothing is cut off by the picture's edge, the last figure's horn ends well inside the picture. WHAT MUST NOT CHANGE "
            "from figure to figure: it is one man at one scale, the same body size, the same head size, the same helm, beard, surcoat, mail, belt, boots and colours as image 1, "
            "the horn exactly the horn of image 1 and exactly as big against his body (a huge horn, as long as from his belt to above his helm, its brass rim as wide as his "
            "helm), the banner exactly the banner of image 1 and exactly as big against his body; he faces right in the same three-quarter side view as image 1; the feet (or "
            "whatever part of him touches the ground) rest on one invisible horizontal ground line. Fully transparent background. No ground, no floor, no cast shadow, no dust, "
            "no motion lines, no swing trails, no glow, no rings, no sound waves, no breath cloud, no sparks, no flash, no blood, no text, no letters, no numbers, no labels, no "
            "frames, no borders.")


BANNER = ("The banner, in every figure: a large ragged burnt-orange cloth, as wide as his torso and as long as from the top of the pole down to his knees, ending in the same long "
          "ragged tails, with the same single black leaf-shaped device in its middle, hanging from the same short crossbar on the same wooden pole strapped to his back, the pole "
          "rising behind his head with the same dark feather tuft at its top. It is never missing, never a different colour, never a second banner. The cloth is soft and moves "
          "as each figure says. The surcoat's ragged hem is the same as in image 1, the same length and the same tatters.")
COLOUR = "COLOUR RULE: no magenta, pink, rose or crimson anywhere on the figure; warm glows are amber, orange or gold."

SHEETS = {
    't1_idlehit.png': (5, False, """Figure 1 is the exact pose of image 1, copied unchanged: the horn raised to his lips. Then, left to right, four figures in which he is NOT blowing and carries the horn LOW in both hands across his chest and belly, as in image 2, its wide brass-rimmed bell in front of his leading hip:
2. Idle, settled: standing still and upright, both feet planted a little apart, knees easy, weight settled, shoulders dropped, the horn low across his chest; the banner hangs straight down, at rest.
3. Idle, breath in: the very same standing pose, feet and legs unchanged and the top of the helm at the same height as in figure 2, only the chest filled and the shoulders raised a little, the horn's bell lifted very slightly; the banner's tails sway a little to the left.
4. Hit recoil: struck from the front, his head and leading shoulder snapped back and away, the torso leaning backward, the horn jolted upward out of line but still gripped in both hands at chest height, the feet still planted; the banner's cloth is thrown forward, flapping over his rear shoulder.
5. Hit recover: catching himself, leaning forward again with knees bent, replanting his rear foot, the head coming back down, the horn pulled back in against his chest; the banner's cloth swings back behind him."""),
    't1_arrival.png': (4, False, """Figure 1 is the exact pose of image 1, copied unchanged: the horn raised to his lips. Then his arrival, left to right, three figures in which he is NOT blowing and carries the horn LOW in both hands across his chest, as in image 2:
2. Arrival, lead foot: marching in with the lead foot reaching far forward and just touching down, the body still leaning back behind it, the horn low; the banner's cloth trails out behind him to the left.
3. Arrival, shoulders follow: the weight rolling forward over the lead foot, the shoulders and helmed head pushed forward, the rear heel lifting; the banner's cloth swings in toward his back.
4. Arrival, stance opens: both feet planted wide, standing tall and square, chest out, the horn low across his chest and ready, the head up, looking right; the banner settles and hangs straight."""),
    't1_windup.png': (4, True, """Figure 1 is the exact pose of image 1, copied unchanged. Then the three keys of his wind-up, in which he raises the horn to blow; both feet stay planted wide on the same two spots in all three, and the horn's bell climbs clearly higher from figure to figure:
2. Wind-up one: the horn reaches his lips: he lifts it in both hands, the mouthpiece just touching his mouth, the bell still low in front of his chest, pointing forward to the right, his back upright; the banner hangs straight.
3. Wind-up two: the deep breath: he leans back, his ribs lifting and his chest swelling wide, the horn at his lips with its bell raised above the height of his helm; the banner's cloth hangs taut and straight, pulled tight by his backward lean.
4. Wind-up three: the held pose, perfectly still: leaning far back from the hips with the broad bell of the horn raised skyward, high above his helm and pulled over to the right, so that the whole figure makes one tall triangular silhouette, wide at the planted feet and narrow at the bell; the banner's cloth is pulled taut to the left behind him."""),
    't1_strike.png': (4, True, """Figure 1 is the exact pose of image 1, copied unchanged. Then the three keys of his call, the horn at his lips in all three and both feet planted wide on the same two spots; no sound is drawn:
2. Strike one, the blast: the horn jerks to its highest, the bell straight up at the sky above his helm, his back arched, his cheeks puffed out, the elbows high; the banner's pole jolts and the cloth jumps upward.
3. Strike two, the crack: his chest punches forward with the breath, the horn still high at his lips; the banner's cloth cracks out sideways, flung out flat and horizontal to the left behind him like a flag in a gust, its ragged tails streaming.
4. Strike three, the drop: the breath spent, his shoulders sinking, the horn's bell tipping forward and down from the sky toward level, the mouthpiece still near his lips; the banner's lower edge drops and the cloth falls back to hanging, its tails still swinging."""),
    't1_recovery.png': (4, False, """Figure 1 is the exact pose of image 1, copied unchanged: the horn raised to his lips. Then the three keys of his recovery after the call, in which he lowers the horn and shuffles backward; he is winded and open:
2. Recovery one, the droop: the horn has just left his lips and is coming down in both hands, at the height of his chin, its bell pointing forward; his shoulders sag and his mouth hangs open, out of breath; the banner droops limp, its cloth slack and folded in on itself.
3. Recovery two, the heel comes loose: he shuffles a step backward, to the left, the rear heel lifted off the ground and the body leaning a little back, the horn lowered to chest height across his body; the banner's cloth sways forward over his shoulder with the step back.
4. Recovery three, back to the carry: standing upright again as in image 2, both feet on the ground, the horn carried LOW in both hands across his chest and belly with its bell in front of his leading hip, the mouth closed, looking right; the banner hangs straight."""),
    't1_death.png': (4, False, """Figure 1 is the exact pose of image 1, copied unchanged: the horn raised to his lips. Then the three keys of his fall; no wound, no blood, no cut parts; he has exactly two arms and two hands in every figure:
2. Death one, the lock: locked in a recoil, twisted away from a blow, the helmed head thrown back, both arms flung open, the horn slipping out of his open hands and hanging in the air just in front of his chest, the body rigid; the banner's pole is jolted and its cloth whips forward.
3. Death two, the fold: both knees buckled to the ground, the torso slumping forward, the head hanging, the arms limp; the horn has fallen and lies on the ground line in front of him; the banner's pole tips forward over his shoulder and its cloth sags down over his back.
4. Death three, the settle: dropped whole and limp on his side on the ground line, lying flat, the horn lying on the ground line beside him; the banner's pole lies along his back and its burnt-orange cloth has fallen over his body like a blanket, the black device still in sight."""),
}


def on_white(fig, name):
    white = Image.new('RGB', (fig.width + 2 * MARGIN, fig.height + 2 * MARGIN), (255, 255, 255))
    white.paste(fig, (MARGIN, MARGIN), fig)
    white.save(os.path.join(HERE, 'passed-in', name), optimize=True)


def main():
    look = json.load(open(os.path.join(HERE, 'look.json')))
    on_white(LS.figures(Image.open(os.path.join(HERE, look['take'])).convert('RGBA'))[1][1], 'look-figure-walk.png')
    first = json.load(open(os.path.join(HERE, 'look-t1.json')))
    on_white(LS.figures(Image.open(os.path.join(HERE, first['take'])).convert('RGBA'))[1][1], 'look-figure-blowing.png')
    path = os.path.join(HERE, 'original', 'prompts.json')
    prompts = json.load(open(path))
    for name, (n, blowing, poses) in SHEETS.items():
        if name not in prompts:
            prompts[name] = '\n\n'.join([WHO + (BLOWING if blowing else ''), frame(n), poses, BANNER, COLOUR])
    json.dump(prompts, open(path, 'w'), indent=1)
    print(len(prompts), 'prompts;', ', '.join(f'{k} {len(v)}' for k, v in prompts.items()))


if __name__ == '__main__':
    main()
