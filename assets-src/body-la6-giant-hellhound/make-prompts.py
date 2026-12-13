#!/usr/bin/env python3
"""The Giant Hellhound, prepared up to the take: what is its own. Writes passed-in/, original/prompts.json,
prepared.json and RECIPE.md of this folder through src/world/bodies/big/dev/prepare.py. No picture model is called.
Run: python3 assets-src/body-la6-giant-hellhound/make-prompts.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'src', 'world', 'bodies', 'big', 'dev'))
from prepare import prepare, P, B

CARD = 'game-plan/boss-cards/LA6-ashen-citadel.md'
GAIT = 'low, spring-coiled basalt-clawed lope that strikes brief orange sparks off the stone tiles on every bounding stride, pale dorsal spines bristling as it circles the flank'
OPENING = ('Opening pose (held, and what breathes): Belly nearly touching the basalt tiles with forelegs splayed wide and muzzle '
           'panting hot sparks between the paws, ears pinned slack and orange eyes half-shut; lava-veined flanks heave fast and '
           'thin smoke rises from the jaws')
DEATH = ('1. Forelegs buckle mid-stride as the molten-orange rib cracks cool to dull grey, hound tumbling sideways with jaws '
         'falling slack, orange eyes sputtering. 2. Lies stretched on its cracked black flank, pale dorsal spines snapping dull, '
         'tail going still, eyes going dark. 3. Breaks apart into a short fading spray of black basalt dust and dying orange '
         'sparks that clears cleanly, leaving no pool and no loose parts')
POUNCE = ('Strike poses (2 per pounce, 3 beats): 1. Travel pose: full-stretch leap across the 2.25 L lane, foreclaws reaching, '
          'jaws wide, eyes blazing. 2. Impact pose: heavy snapping bite-and-rake touchdown into a 0.15 s spring crouch (or long '
          'skid on the third pounce), orange eyes bright')

# What land 5's Giant Snow Stalker taught (the lead's rulings of Dec 4, 2026, 7:43 PM and 8:22 PM MT on that body: the
# tail low and close, so that the body and not the tail fills the picture; the eyes large and bright; the drawing
# inside a dark coat readable at the game's size): this giant's look is asked so from its first take, and every sheet
# carries the same words. Here the glowing cracks are what reads inside the black hide. A PICK of the painter for
# this body, said in the recipe.
BODY = {
    'id': 'enemy_la6_giant_hellhound', 'name': 'Giant Hellhound', 'land': 6, 'landName': 'Ashen Citadel',
    'giantOf': 'Pack Flanker',
    'card': {'file': CARD, 'from': 183, 'to': 195},
    'toDraw': {'line': 185, 'quote': 'Picture: To be drawn, 2.5x the knight\'s size, painted right-facing three-quarter and mirrored, based on MEASURED Round 3 `EN20-2` (Hellhound)'},
    'parent': {'key': 'EN20-2', 'name': 'Hellhound', 'slug': 'hellhound', 'where': 'top middle', 'seed': (827, 264),
               'sheet': 'references/approved/Dusk Knight - Approved - EN20 - Ashen Citadel regular enemies 1 to 5 - 1672x941.png',
               'blob': '99c6ddbf63b3335c93700f6fc96878caed60d940'},
    # This card names no gait by its word (l.186 paints the lope and names no pace): the gait is its kind's, the Pack
    # Flanker's, as the plan's behaviours give it. A PICK of the painter, said in the recipe.
    'gait': {'card': 'Run', 'rest': 'Walk', 'file': 'game-plan/ENEMIES-behaviours.md', 'line': 125,
             'quote': 'Light, Run until `flank_near_L` 1.70 L',
             'pick': 'this card names no gait by its word (`game-plan/boss-cards/LA6-ashen-citadel.md` l.186 paints the stride, "low, spring-coiled basalt-clawed lope", and names no pace); the gait is its kind\'s, the Pack Flanker\'s'},
    'opening': {'line': 190, 'quote': OPENING,
                'ideaLine': 619, 'ideaQuote': 'sits back on its haunches, wings drooped, tongue out, chain collar slack'},
    'apart': {'line': 187, 'quote': 'Painted apart: Head and hinged jaw, neck and pale bone-ash dorsal spine ridge, cracked-lava torso, near foreleg, far foreleg, hind legs, cracked black tail'},
    'counts': [(193, 'Tell poses (3)', 'cutin-tell'), (193, 'Strike poses (2)', 'cutin-strike'), (193, 'Recovery poses (3, 0.60 s)', 'cutin-recovery'),
               (194, 'Tell poses (3 per pounce)', 'pounce-tell'), (194, 'Strike poses (2 per pounce', 'pounce-strike', 'pounce-travel'),
               (194, 'Recovery poses (3, 1.0 s open after the third pounce)', 'pounce-recovery')],
    'maxFigures': 4,
    'words': {
        'who': ("a massive, sleek hound of cracked black basalt, long in the body and low in its build, its hide like "
                "cooled black lava split by glowing molten-orange cracks across the ribs, the shoulders, the legs and the "
                "muzzle, a jagged ridge of pale bone-ash spines along the neck and the back, a long snarling muzzle with "
                "bared white fangs, pointed ears, two glowing orange eyes, a thick cracked black tail carried low and close "
                "against its hind legs, and heavy paws with long pale claws."),
        'same': ("the same cracked black basalt hide, glowing molten-orange cracks, ridge of pale bone-ash spines along the "
                 "back, bared white fangs, glowing orange eyes, cracked black tail carried low and close, heavy pale-clawed "
                 "paws and colours"),
        'look': ("It is the same hound grown massive: sleek, long in the body and low in its build, deep in the chest and "
                 "thick in the neck, its hide of cracked black basalt like cooled lava, split by glowing molten-orange "
                 "cracks across the ribs, the shoulders, the legs and the muzzle, a long snarling muzzle with bared white "
                 "fangs, pointed ears and two glowing orange eyes. New on the giant: the ridge of pale bone-ash spines is "
                 "taller and more jagged and runs from the neck to the middle of the back, the glowing cracks are wider "
                 "and brighter over the ribs and the near shoulder, and the paws are oversized and heavy, with long pale "
                 "claws. Unlike image 1 it is not leaping: it stands in a low prowl with all four paws flat on the ground, "
                 "set wide, the shoulders high and the head carried lower than the shoulders, the chin near the ground, "
                 "the fangs bared. Its tail is DOWN: it hangs straight down from the rump and curls in against the back "
                 "of the hind legs, its tip beside the hocks; no part of the tail reaches out behind the hindquarters. "
                 "From the nose to the rump the body alone fills the width of the picture."),
        'gear': ("In every figure: it is one hound with four legs, two ears and one tail; it wears nothing and carries "
                 "nothing: no collar, no chain, no harness, no armour and no rider. Its two eyes glow orange and the "
                 "cracks in its hide glow molten orange; nothing else on it glows, and the glow does not spill onto the "
                 "background. No sparks, no embers, no flames, no smoke, no lava on the ground and no stone floor are "
                 "painted. Its hide is black and dark charcoal between the cracks, its spines and claws a pale bone "
                 "grey; there is no magenta and no crimson anywhere on it and no blood. No marks, no signs and no "
                 "letters on anything."),
        'whole': ("Its hide is as black as in image 1 in every pose, and the glowing cracks lie where they lie in image 1 "
                  "unless a pose says they dim; unless a pose says where the tail is, the tail is carried low and close "
                  "against the hind legs as in image 1; where the pose allows, all four legs stand clear of one another; "
                  "the two orange eyes are painted large and bright enough to be seen from far off; the tail, both ears "
                  "and every spine stand whole inside the picture."),
    },
    'pieces': [
        P('move', 'the lope, its kind\'s gait', [(186, GAIT)],
          B("These three are keys of its run, a low, springing lope with the head held lower than the shoulders and the "
            "tail level behind, so that the keys played in a loop read as loping; the back stays low and at almost the same "
            "height in all three:",
            ('move-1', "Gathered: all four paws close together under the body on the ground line, the back arched up, "
                       "the hind paws set down ahead of the forepaws' place, the head low."),
            ('move-2', "The spring: driving off both hind paws, whose toes are still on the ground line, the body "
                       "stretched long and level, both forelegs reaching far forward with the claws spread, the tail "
                       "straight out behind."),
            ('move-3', "The landing: both forepaws set down wide on the ground line under the chest, the shoulders "
                       "taking the weight, the hind legs swinging forward under the belly just off the ground.")),
          gait='Run',
          sheetNote="In the keys of the run a paw that is off the ground stands only a little above the ground line.",
          pick='three keys of the lope (gathered, the spring, the landing); the giant has no row of its own in the table of clips (`game-plan/ENEMIES-behaviours.md` l.624). The sparks off the tiles are the effects\', not painted.'),
        P('pace', 'the walk it rests at', [(186, GAIT)],
          B("These three are keys of its slow prowling walk, the head lower than the shoulders, the tail low behind the "
            "hind legs in all three; the paws stay on or close to the ground line and the back stays at the same height:",
            ('pace-1', "Walk one: the foreleg nearer the viewer and the far hind leg stepped forward, their paws flat on "
                       "the ground line, the other two legs back."),
            ('pace-2', "Walk two, passing: the four legs close to straight down under the body, the near forepaw and "
                       "the far hind paw lifted just off the ground line, the shoulder blades high."),
            ('pace-3', "Walk three, the opposite step of figure 2: the far foreleg and the near hind leg stepped "
                       "forward, their paws flat on the ground line, the other two legs back.")),
          gait='Walk',
          pick='a walk of three keys beside the run, since its kind\'s gait is Run and a giant in a rest stands or walks at Walk (the lead, Dec 4, 2026, 6:12 AM MT); the card names no walk, so these keys stand on the rule and not on a line of the card. The fourth key of the walk\'s loop is pace-2 again (pace-1, pace-2, pace-3, pace-2).'),
        P('entry', 'the entry', [(188, '1. Bounds out of the lava mist at full stretch, forepaws tucked tight and molten rib cracks glowing bright, orange eyes locked on the rider. 2. Drops into a sparking four-paw braking crouch on the basalt tiles, fangs bared wide and bone spines raised, eyes blazing orange. 3. Creeps two low paces sideways along the flank, tail straight behind, orange eyes tracking')],
          B("These three are its entry into the fight; the lava mist, the sparks and the floor are not painted.",
            ('entry-1', "Entry one, the bound: in the air just above the ground line, the body stretched long, both "
                        "forepaws tucked tight under the chest, the hind legs trailing, the tail streamed out flat "
                        "behind, the ears forward, the cracks over the ribs at their brightest."),
            ('entry-2', "Entry two, braking: landed in a wide crouch on all four paws, the forelegs braced out stiff in "
                        "front, the haunches low, the fangs bared wide, the spines along the back raised to their full "
                        "height."),
            ('entry-3', "Entry three, creeping: low and slow, the near foreleg crossed over in front of the far one in "
                        "a sideways step, the tail straight out behind, the head low and turned toward the right.")),
          pick='three keys, the card\'s three poses.'),
        P('rest', 'the rest between attacks', [(189, '1. Low predatory crouch with chin close to the stone, cracked tail swaying slow behind, orange eyes locked onto the rider\'s flank. 2. Shifts weight lightly from claw to claw with a low furnace growl, pale dorsal spines quivering, eyes steady')],
          B("These two are its rest between attacks; it stands in the same place in both.",
            ('rest-1', "Rest one: the low prowling crouch, all four paws on the ground line, the chin close to the "
                       "ground line, the tail low behind."),
            ('rest-2', "Rest two, the weight shifts: the same stance with the weight rolled onto the near forepaw and "
                       "the far forepaw lifted a little, the lips drawn back in a snarl, the spines along the back "
                       "spread a little wider, the tail swung a little up.")),
          pick='two keys, the card\'s two poses; the pulse of the cracks, the embers from the fangs and the twitch of the tail tip between them are small motion by code and the effects.'),
        P('opening', 'the opening pose, winded', [(190, OPENING)],
          B("These two are the same winded, spent pose, breathing in and breathing out; it is open and does not guard "
            "itself, and it lies in the same place in both.",
            ('opening-1', "Winded, breath in: sunk down with the belly almost on the ground line, both forelegs splayed "
                          "wide out in front, the head hung low between the forepaws with the jaws open and the tongue "
                          "out, both ears slack, the eyes half shut, the flanks full and their cracks bright."),
            ('opening-2', "Winded, breath out: the same pose with the flanks drawn in and the ribs showing, their "
                          "cracks dimmer, the chin on the ground line, the tail lying flat.")),
          pick='two keys of the card\'s one held pose: the breath in and the breath out ("lava-veined flanks heave fast"); the hot sparks and the thin smoke are the effects\'.'),
        P('flinch', 'the flinch', [(191, '1. Skids backward off its foreclaws with a sharp stone scuff, jaws snapping at the air, orange eyes flaring wide. 2. Digs hind claws into the basalt cracks and drops straight back into a low flank crouch, eyes glaring')],
          B("These two are a flinch from a heavy blow.",
            ('flinch-1', "Flinch one, knocked back: it skids BACKWARD and stays long and low, the hindquarters dropped "
                         "almost onto the ground line, the back sloping up only gently from the rump to the shoulders, "
                         "both forelegs stretched stiff out in front with the forepaws just off the ground line, the "
                         "head jerked up and back and the jaws snapping at the air, the eyes wide. The figure is as "
                         "long as image 1 and only a little taller; it does not sit upright."),
            ('flinch-2', "Flinch two, the claws dig in: down again on all four paws, the hind legs bent hard and braced "
                         "far back, the body low, the head low and forward, glaring.")),
          pick='two keys, the card\'s two poses; flinch one is asked long and low from its first take, as the Giant Snow Stalker\'s second take of this sheet had to be.'),
        P('cutin-tell', 'the wind-up of the inherited Giant Cut-in', [(193, 'Tell poses (3): 1. Drops its lava-veined chest almost flat onto the basalt, haunches bunched high, ears pinned and orange eyes locked down the lane. 2. Hind claws scuff bright sparks off the stone, white fangs bared wide and bone spines bristling, eyes blazing orange. 3. Held coiled spring crouch vibrating with heat haze, muzzle aimed straight down the filled lane, orange eyes fierce')],
          B("These three are the wind-up of a pounce toward the right; it stays in one place, and each pose is a clearly "
            "different silhouette from the one before.",
            ('cutin-tell-1', "Wind-up one, the chest drops: the chest and both forelegs almost flat on the ground line, "
                             "the haunches bunched up high behind, both ears pinned flat back, the eyes fixed ahead."),
            ('cutin-tell-2', "Wind-up two, the claws scuff: still chest-down, the hind legs drawn far forward under the "
                             "belly and dug in, the jaws open wide with all the fangs bared, the spines along the back "
                             "bristled up to their full height, the tail straight out and stiff behind."),
            ('cutin-tell-3', "Wind-up three, held: the whole body coiled low and short like a spring, the back "
                             "rounded, the muzzle shut and pointing straight and level toward the right, the tail "
                             "low, the eyes bright.")),
          pick='three keys, the card\'s three poses; the sparks and the heat haze are the effects\'.'),
        P('cutin-strike', 'the strike of the inherited Giant Cut-in', [(193, 'Strike poses (2): 1. Travel pose: stretched low horizontal pounce across the 2.25 L lane, claws reaching forward, jaws wide, eyes bright. 2. Impact pose: snapping fang-and-claw lunge at the lane end, forepaws striking sparks on landing, orange eyes glowing')],
          B("These two are the pounce itself, toward the right.",
            ('cutin-strike-1', "The travel: in the air just above the ground line, stretched out long, low and level, "
                               "both forelegs reaching straight ahead with the claws spread, the hind legs straight "
                               "out behind, the jaws wide open."),
            ('cutin-strike-2', "The impact: both forepaws slammed down on the ground line with the claws spread, the "
                               "head thrust forward and down between them with the jaws snapping shut, the haunches "
                               "still high in the air behind.")),
          pick='two keys, the card\'s own count (`game-plan/ENEMIES-behaviours.md` l.157 gives the regular\'s move three; this card dresses it on a travel pose and an impact pose), as RULED on land 4\'s by the lead (Dec 4, 2026, 3:53 PM MT).'),
        P('cutin-recovery', 'the recovery of the inherited Giant Cut-in', [(193, 'Recovery poses (3, 0.60 s): 1. Skids half a pace on splayed claws, ash puffing ahead, eyes tracking. 2. Gathers hind legs back under the hips, shaking sparks off the muzzle, eyes steady. 3. Settles into low prowling rest, orange eyes locked on the rider')],
          B("These three are the recovery after the pounce; it is open, and none of the three looks like a wind-up: the "
            "chest is never flat on the ground and the haunches are never bunched high. Every body is seen from the same "
            "side as image 1; only the head turns, and only a little.",
            ('cutin-recovery-1', "Recovery one, the skid: all four legs braced wide and stiff, the claws splayed on the "
                                 "ground line, the body leaning back against the slide, the head up."),
            ('cutin-recovery-2', "Recovery two, gathering: the hind legs stepped in under the hips, the body level, "
                                 "the head shaken a little to the side with the jaws shut."),
            ('cutin-recovery-3', "Recovery three: the low prowling stance of image 1, the head turned a little back "
                                 "over the near shoulder toward the left.")),
          pick='three keys, the card\'s three poses; the ash and the sparks are the effects\'.'),
        P('pounce-tell', 'the wind-up of Pounce Chain', [(194, 'Tell poses (3 per pounce): 1. Pivots sharply on its sparking foreclaws to face the rider\'s new line, haunches dropping low, orange eyes locking. 2. Haunches coil tight as lava cracks flare white-orange down the ribs, fangs bared, eyes blazing. 3. Held taut spring poise at the back of the filled lane, dorsal bone spines rigid, orange eyes fierce')],
          B("These three are the wind-up of one pounce of a chain of three; it stays in one place, and each pose is a "
            "clearly different silhouette from the one before and from the wind-up of its single pounce: the chest never "
            "lies on the ground.",
            ('pounce-tell-1', "Wind-up one, the pivot: both forepaws planted together, the body swung round them with "
                              "the hind legs stepping wide to the side, the haunches dropping low, the head already "
                              "turned toward the right."),
            ('pounce-tell-2', "Wind-up two, the haunches coil: the haunches sunk low and tight over the hind paws, "
                              "the forelegs straight and propped, the chest high, the fangs bared, the cracks down the "
                              "ribs flared to a white-orange, brighter than in any other pose."),
            ('pounce-tell-3', "Wind-up three, held: drawn taut, the weight far back over the bent hind legs, the "
                              "forepaws light on the ground line, the head level and forward, the spines along the "
                              "neck and the back standing rigid at their full height.")),
          pick='three keys, the card\'s three poses, used for each of the three pounces; the white-orange flare of the rib cracks in the second key is painted, as the card names it.'),
        P('pounce-strike', 'a pounce of Pounce Chain: its travel, its impact and the crouch between two', [(194, POUNCE)],
          B("These three are one pounce of the chain, toward the right, and the crouch it lands in.",
            ('pounce-travel-1', "The travel: a full-stretch leap, higher above the ground line than any other pose, "
                                "the back arched, the forelegs reaching forward and down with the claws spread, the "
                                "hind legs trailing, the jaws wide."),
            ('pounce-strike-1', "The impact: touching down on the forepaws with the head turned sideways in a "
                                "snapping bite, the near forepaw raking down across the front, the hind legs still "
                                "off the ground line."),
            ('pounce-crouch-1', "The spring crouch: landed with all four paws close together under the body, the "
                                "legs bent deep, the body compressed short and twisted, the head already turned to "
                                "look another way.")),
          pick='one key of the travel and one of the impact for all three pounces (the card: "2 per pounce") and one key of the crouch between two (the card: "a 0.15 s spring crouch").'),
        P('pounce-recovery', 'the recovery of Pounce Chain', [(194, 'Recovery poses (3, 1.0 s open after the third pounce): 1. Skids long across the basalt into the open Opening pose, forelegs splayed and jaws panting sparks. 2. Holds the panting open sprawl while molten ribs heave and ears droop, orange eyes blinking. 3. Scrambles back onto all four claws into prowling rest, eyes refocusing')],
          B("These three are the recovery after the chain; it is open and spent.",
            ('pounce-recovery-1', "Recovery one, the long skid: sliding on its chest and belly, both forelegs splayed "
                                  "wide out in front, the hind legs trailing out behind, the jaws open."),
            ('pounce-recovery-2', "Recovery two, the sprawl: lying sprawled, the belly on the ground line, the chest "
                                  "full, the head lifted a little with the jaws open and the tongue out, both ears "
                                  "drooped, the eyes half shut."),
            ('pounce-recovery-3', "Recovery three, scrambling up: the forelegs pushed up straight and the chest "
                                  "raised, the hind legs still folded under it, the head lifting toward the right.")),
          pick='three keys, the card\'s three poses.'),
        P('death', 'the death', [(192, DEATH)],
          B("These three are its death; the dust, the sparks and the floor are not painted.",
            ('death-1', "Death one, the forelegs buckle: both forelegs folded under it, the chest and the near shoulder "
                        "going down onto the ground line, the body rolling sideways, the hind legs still up, the jaws "
                        "slack and open, the eyes dim, the cracks over the ribs cooled to a dull grey with a last "
                        "faint orange at their deepest."),
            ('death-2', "Death two, on its flank: lying stretched out on its side on the ground line, the legs "
                        "straight out, the tail flat, every crack in the hide a dull dark grey with no glow, the "
                        "spines dull, the eye dark."),
            ('death-3', "Death three, the last of it: the same body lying on its side, flatter and smaller, sunk low "
                        "to the ground line, cracked through into a few large pieces of black stone that still lie "
                        "together in its shape, nothing on it glowing.")),
          pick='three keys, the card\'s three poses: the last is the low remains the code fades; the spray of basalt dust, the dying sparks and the fade are laid by code and by the effects, not painted into a key ("leaving no pool and no loose parts": the pieces lie together and fade with the body). The Cinder Fall the card names (l.192) is the rules\' and the effects\', no key of this body.'),
    ],
}

if __name__ == '__main__':
    plan = prepare(BODY, HERE)
    print(f"{plan['name']}: {len(plan['takes'])} takes prepared, {len(plan['keys'])} keys, {len(plan.get('made', []))} made")
