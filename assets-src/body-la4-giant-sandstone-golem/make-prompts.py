#!/usr/bin/env python3
"""The Giant Sandstone Golem, prepared up to the take: what is its own. Writes passed-in/, original/prompts.json,
prepared.json and RECIPE.md of this folder through src/world/bodies/big/dev/prepare.py. No picture model is called.
Run: python3 assets-src/body-la4-giant-sandstone-golem/make-prompts.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'src', 'world', 'bodies', 'big', 'dev'))
from prepare import prepare, P, B

CARD = 'game-plan/boss-cards/LA4-scorched-wastes.md'
OPENING = 'Opening pose (held, and what breathes): 2 poses held and breathing'
DEATH = ('1: 0.12 s hitstop freeze with a sandstone dust ring. 2: teal eyes flicker once and go dark. 3: iron straps snap '
         'off the domed shield with a dull clang. 4: shield tips flat onto the flagstones. 5: blocky torso and right arm '
         'unstack into a neat collapsing heap of rose stone. 6: stone heap crumbles into fading desert sand over 1.0 s')

BODY = {
    'id': 'enemy_la4_giant_sandstone_golem', 'name': 'Giant Sandstone Golem', 'land': 4, 'landName': 'Scorched Wastes',
    'giantOf': 'Heavy Shieldbearer',
    'card': {'file': CARD, 'from': 243, 'to': 260},
    'parent': {'key': 'EN16-3', 'name': 'Sandstone Golem', 'slug': 'sandstone-golem', 'where': 'top right', 'seed': (1300, 300),
               'sheet': 'references/approved/Dusk Knight - Approved - EN16 - Scorched Wastes regular enemies 1 to 5 - 1672x941.png',
               'blob': '1cc3b9c4c7d559466542f218fc7104378f2f1ce3'},
    'gait': {'card': 'Slow', 'rest': 'Slow', 'line': 246,
             'quote': 'Travels at Slow with heavy, ground-shaking stomps, domed shield held angled across its front'},
    'opening': {'line': 250, 'quote': OPENING,
                'ideaLine': 621, 'ideaQuote': 'shield or bark arm planted in the ground, leaning on it, sap steaming from the cracks'},
    'apart': {'line': 247, 'quote': 'Painted apart: Bolted domed sandstone shield arm'},
    'toDraw': {'line': 245, 'quote': 'Giant 2.5x painting to be drawn separately (never bitmap-scaled)'},
    'counts': [(248, '3 poses', 'entry'), (249, '2 poses', 'rest'), (250, '2 poses', 'opening'), (251, '2 poses', 'flinch'),
               (252, '6 poses', 'death'), (254, 'Tell (3 poses)', 'shove-tell'), (254, 'Strike (1 impact pose', 'shove-strike'),
               (254, 'Recovery (3 poses', 'shove-recovery'), (258, 'Tell (3 poses', 'slam-tell'),
               (258, 'Strike (1 impact pose', 'slam-strike'), (258, 'Recovery (3 poses', 'slam-recovery')],
    'words': {
        'who': ("a colossal temple guardian built of stacked blocks of rose-and-ochre sandstone with dark mortar seams "
                "between them: a square block head with two square glowing teal eyes set deep under a heavy stone brow, "
                "huge block shoulders, a massive bare stone fist with carved knuckle blocks on the arm nearer the viewer, "
                "thick block legs and feet, tattered indigo cloth at the neck and the waist, and on its other forearm a "
                "thick domed shield of rose sandstone bound with three riveted iron straps."),
        'same': ("the same rose-and-ochre sandstone blocks, square head with square teal eyes, bare stone fist, tattered "
                 "indigo cloth at neck and waist, domed sandstone shield with its three riveted iron straps and colours"),
        'look': ("It is the same blocky sandstone temple guardian grown colossal: stacked blocks of rose-and-ochre "
                 "sandstone, a square block head with two square glowing teal eyes set deep under a heavy stone brow, "
                 "huge block shoulders, a massive bare stone fist with carved knuckle blocks and no weapon on the arm "
                 "nearer the viewer, thick block legs and feet set wide, tattered indigo cloth draped at the neck and "
                 "the waist, and a thick domed shield of rose sandstone bound with three riveted iron straps bolted to "
                 "its other forearm, held angled across its front toward the right. New on the giant: the mortar seams "
                 "between its blocks are deeper, darker fissures, and the three iron straps of the shield are weathered "
                 "and carry a row of shallow angular carved grooves, plain geometric cuts that are not letters. It "
                 "stands wide-legged and solid behind the shield, in the pose of image 1."),
        'gear': ("In every figure: the one domed shield is on the forearm farther from the viewer, on the right side of "
                 "the picture, whole, with its three riveted iron straps on it, unless the pose says otherwise; the other "
                 "hand is a bare stone fist and holds no weapon; the indigo cloth stays at its neck and waist. Only the "
                 "two square eyes glow, teal; nothing else on it glows. No sand, no dust, no sparks and no rubble are "
                 "painted. Its colours are rose, ochre, iron grey, indigo and teal; there is no magenta, no crimson and "
                 "no red anywhere on it. The grooves on the straps are plain geometric cuts: no marks that read as "
                 "signs and no letters on anything."),
        # the painter's judgement on the reference ground (the Skitterer's proof/, the lead's order of Dec 4, 2026,
        # 3:53 PM MT): rose stone on rose paving holds by its dark seams, its iron and its indigo cloth
        'whole': ("In every pose the mortar seams between its blocks are deep, dark fissures, the three iron straps of the "
                  "shield are dark iron grey, the two square teal eyes are large and bright, and the indigo cloth at its "
                  "neck and at its waist is in sight. The domed shield keeps its three dark iron straps and a dark rim "
                  "all round its edge in every pose (the lead, Dec 4, 2026, 4:00 PM MT: the shield is the sand's own "
                  "colour and is held on its ground by its iron alone)."),
    },
    'pieces': [
        P('move', 'the stomp, the card\'s gait', [(246, 'Travels at Slow with heavy, ground-shaking stomps, domed shield held angled across its front')],
          B("These four are the keys of its slow, heavy stomping walk, the feet set wide and the shield held angled "
            "across its front, so that the four keys played in a loop read as walking; the top of the head reaches "
            "almost the same height in all four:",
            ('move-1', "Contact A: the leg nearer the viewer is set forward, its block foot flat on the ground line, "
                       "and the leg farther from the viewer, partly hidden, is set back; a short wide stride. The "
                       "shield angled across its front, the bare fist hanging low at its side."),
            ('move-2', "Passing A: it stands on the near leg, the body rocked over that leg, the far leg lifted a "
                       "little with the knee bent; the fist swung a little back."),
            ('move-3', "Contact B, the opposite stride of figure 2: the far leg is set forward, flat on the ground "
                       "line, and the near leg is set back behind the body, its block foot clearly in sight at the "
                       "rear. The shield angled across its front, the fist low."),
            ('move-4', "Passing B: it stands on the far leg, the body rocked the other way, the near leg lifted in "
                       "front with the knee bent and the foot off the ground; the fist swung a little forward.")),
          gait='Slow',
          pick='four keys of the stomp, as the Keep\'s giant has four of its walk; the giant has no row of its own in the table of clips (`game-plan/ENEMIES-behaviours.md` l.624).'),
        P('entry', 'the entry', [(248, '1: huge iron-banded sandstone shield shoulders through the sand wall. 2: heavy blocky torso and stone feet stamp onto the arena flagstones, shaking up dust. 3: bare stone right fist clenches with a grinding crunch as teal eyes flare bright beneath the brow')],
          B("These three are its entry into the fight; the sand wall and the dust are not painted.",
            ('entry-1', "Entry one, the shield first: it leans forward and low behind the shield, which is pushed out "
                        "ahead of it toward the right with the shoulder driven in behind it, so that little but the "
                        "shield, the top of the head and the legs is seen."),
            ('entry-2', "Entry two, the stamp: upright, the near foot raised high and the far foot planted, the "
                        "whole blocky torso in sight, the shield drawn in to its side."),
            ('entry-3', "Entry three, the fist clenches: standing wide-legged at its full height, the bare stone "
                        "fist raised in front of the chest and clenched, the teal eyes large and bright under the "
                        "brow, the shield at its side.")),
          again={2: "Mind this above all, since the last try got it wrong: the last try laid a pale haze over the whole picture "
                    "and a soft shadow round every figure. The background is fully transparent and empty: nothing at all is "
                    "painted outside the four figures, no haze, no mist, no soft shadow, no ground."},
          pick='three keys, the card\'s three poses.'),
        P('rest', 'the rest between attacks', [(249, '1: solid wide-legged stance, domed shield squared forward, right fist hung low. 2: slight grinding shift of the shoulder blocks')],
          B("These two are its rest between attacks; it stands in the same place in both, at the same height.",
            ('rest-1', "Rest one: the solid wide-legged stance, the domed shield squared forward, the bare fist "
                       "hanging low at its side."),
            ('rest-2', "Rest two, the shoulders shift: the same stance with the block shoulder nearer the viewer "
                       "raised and turned a little, the far shoulder lowered, the head turned a little toward "
                       "the viewer.")),
          pick='two keys, the card\'s two poses; the trickle of sand, the stir of the cloth and the pulse of the eyes between them are small motion by code and the effects\'.'),
        P('opening', 'the opening pose, winded', [(250, OPENING), (250, '1: lower rim of the domed shield rests planted in the floor, giant leaning heavy onto the left forearm while the bare stone right fist hangs slack at its knee and pale teal dust vents from its exposed back seams. 2: blocky torso sags lower with a slow grinding groan, teal eye glow dimming')],
          B("These two are the same spent pose; it is open and does not guard itself, and it stands in the same place "
            "in both. The dust is not painted.",
            ('opening-1', "Spent one: the lower rim of the shield stood on the ground line in front of it, and the "
                          "giant leaning heavily forward onto the forearm that carries it, the bare fist hanging "
                          "slack at its knee, the blocks of its back spread a little apart."),
            ('opening-2', "Spent two: the same pose with the blocky torso sagged lower over the shield, the head "
                          "hung, the teal eyes small and dim.")),
          pick='two keys, the card\'s two poses; the venting dust is the effects\'.'),
        P('flinch', 'the flinch', [(251, '1: stone torso rocks back half a step, mortar dust puffing from the shoulder joints. 2: heavy feet stamp down to lock stance again')],
          B("These two are a flinch from a heavy blow.",
            ('flinch-1', "Flinch one, rocked back: the torso tipped back, the weight on the rear heel, the front "
                         "foot lifted off the ground line, the shield arm swung out and away from the body, the "
                         "head knocked back."),
            ('flinch-2', "Flinch two, the stance locks: both feet stamped down flat and wide on the ground line, "
                         "the knees bent, the torso upright again, the shield coming back to its front.")),
          again={2: "Mind this above all, since the last try got it wrong: in the last try the rocked-back figure was drawn "
                    "leaner than image 1 and built of small rounded rubble, with a smaller head, a smaller shield and "
                    "smaller feet. In every pose of this sheet it is the same massive body as image 1, built of the same "
                    "few LARGE square-cut sandstone blocks: its head is as broad as in image 1, its domed shield as long "
                    "and as broad as in image 1, its feet as broad as in image 1, and its limbs as thick and as short as "
                    "in image 1. There is no rubble and there are no small round stones anywhere on it; its chest is of "
                    "large cut blocks behind the indigo cloth. Only the pose changes, never the build."},
          pick='two keys, the card\'s two poses; the puff of mortar dust is the effects\'.'),
        P('shove-tell', 'the wind-up of the inherited Giant Shield Shove, here Sandstone Bulwark Shove', [(254, 'Tell (3 poses): wide stone heels grind into the floor, shield dipping enough to reveal the glowing teal eyes; upper iron rim tilts forward as torso rocks onto the back heel; bare right fist braces behind the lower shield rim while chin tucks low')],
          B("These three are the wind-up of a shove with the shield toward the right; it stays in one place, and each "
            "pose is a clearly different silhouette from the one before.",
            ('shove-tell-1', "Wind-up one, the shield dips: the heels set wide and dug in, the shield lowered so "
                             "that the whole head with its teal eyes shows above the upper rim."),
            ('shove-tell-2', "Wind-up two, the rim tilts forward: the torso rocked back onto the rear heel, the "
                             "front foot's toes lifted, the shield tilted so that its upper rim leans forward, "
                             "toward the right."),
            ('shove-tell-3', "Wind-up three, held: fully loaded, the bare stone fist set behind the lower rim of "
                             "the shield to brace it, the chin tucked low behind the upper rim, the knees bent, "
                             "the whole body drawn back from the shield.")),),
        P('shove-strike', 'the strike of the inherited Giant Shield Shove', [(254, 'Strike (1 impact pose across 0.16 s): stamps forward within its stance without moving the foot anchor, punching the entire domed shield face outward across the Cone with indigo cloth trailing')],
          B("This one is the strike, toward the right of the picture; the rear foot stays where it was.",
            ('shove-strike-1', "The shove: the front foot stamped down ahead, both arms thrust straight out so that "
                               "the whole domed face of the shield is punched far out in front of the body, "
                               "against the empty background, the indigo cloth streaming back behind it.")),
          pick='one key of the strike, the card\'s own count (`game-plan/ENEMIES-behaviours.md` gives the regular\'s move three, as the Keep\'s giant strikes on three; this card dresses it on one impact pose): the card, RULED by the lead (Dec 4, 2026, 3:53 PM MT).'),
        P('shove-recovery', 'the recovery of the inherited Giant Shield Shove', [(254, 'Recovery (3 poses across 0.70 s, guard down): domed shield hangs heavy and extended; torso leans slightly forward exposing its unguarded back blocks; slowly hauls the shield back to its ribs')],
          B("These three are the recovery after the shove; its guard is down, and none of the three looks like a "
            "wind-up: the fist never braces the shield.",
            ('shove-recovery-1', "Recovery one, the shield hangs: the shield arm still stretched out in front but "
                                 "dropped, the shield hanging low and heavy at arm's length with its face to the "
                                 "ground, the bare fist at its side."),
            ('shove-recovery-2', "Recovery two, the back shows: the torso leaned forward over the front knee, the "
                                 "broad blocks of its back turned up and in plain sight, the shield low."),
            ('shove-recovery-3', "Recovery three, the shield comes home: the shield arm bent and hauled back so "
                                 "that the shield is half way back to its ribs, the torso rising.")),),
        P('slam-tell', 'the wind-up of Bulwark Slam, here Monolith Drop', [(258, 'Tell (3 poses across 1.0 s): bare stone right fist grips the edge of the bolted left-arm shield; both massive arms haul the domed shield high above the blocky head, teal eyes blazing beneath; holds poised at peak height with rose sand raining off the iron bands')],
          B("These three are the wind-up of a slam of the shield into the ground; it stays in one place, and the "
            "shield goes higher in each. The sand is not painted.",
            ('slam-tell-1', "Slam one, the fist grips the rim: the bare stone fist reached across and gripping the "
                            "edge of the shield, which is still in front of the chest, the knees bending."),
            ('slam-tell-2', "Slam two, the shield hauled up: both arms hauling the shield up past the head, its "
                            "domed face turned to the sky, the teal eyes large and bright beneath it."),
            ('slam-tell-3', "Slam three, held at the peak: the shield held level at the full height of both "
                            "straight arms high above the head, like a roof, its lower rim toward the right, "
                            "the legs wide and braced.")),),
        P('slam-strike', 'the release of Bulwark Slam', [(258, 'Strike (1 impact pose across 0.8 s): slams the lower iron rim of the domed shield straight down into the temple flagstones as the sandstone shockwave band starts outward from 1 to 4 L (Heavy)')],
          B("This one is the slam.",
            ('slam-strike-1', "The slam: the shield brought straight down in front of it and stood upright with "
                              "its lower iron rim on the ground line, both arms straight down on its upper rim, "
                              "the body bent over it, the knees bent deep.")),
          pick='one key, the card\'s one impact pose; the band of the shockwave is the effects\', not painted into a key.'),
        P('slam-recovery', 'the recovery of Bulwark Slam, open from the back', [(258, 'Recovery (3 poses across 1.0 s, open from behind only for `open_bonus_giant`): shield edge wedged deep in the cracked stone; broad back blocks spread open venting pale teal dust; strains with both arms to wrench the shield upright again')],
          B("These three are the recovery after the slam; it is open from the back. The dust and the cracks are not "
            "painted.",
            ('slam-recovery-1', "Recovery one, the shield wedged: bent double over the shield, which stands sunk "
                                "on the ground line, tilted away from it, both hands on its rim."),
            ('slam-recovery-2', "Recovery two, the back spreads: the same stoop with the head down behind the "
                                "shield and the broad blocks of the back spread apart, dark gaps between them, "
                                "the highest part of the figure."),
            ('slam-recovery-3', "Recovery three, the wrench: both arms straining back on the shield's upper rim, "
                                "the elbows high, the torso half risen, the shield pulled nearly upright again.")),
          pick='three keys, the card\'s three poses.'),
        P('death-a', 'the death, its first three keys', [(252, DEATH)],
          B("These three are the first half of its death; the dust and the sparks are not painted here.",
            ('death-1', "Death one, struck: frozen rigid in the instant of the blow, the torso knocked a little "
                        "back, the shield arm swung wide, the teal eyes wide and bright."),
            ('death-2', "Death two, the eyes go dark: the same body standing slack, the head sunk, the two square "
                        "eye sockets dark and empty with no glow, the arms hanging."),
            ('death-3', "Death three, the straps snap: the three iron straps sprung loose from the shield, bent "
                        "and hanging off it or fallen at its foot, the shield a bare dome of stone slipping from "
                        "the forearm, the knees giving.")),),
        P('death-b', 'the death, its last three keys', [(252, DEATH)],
          B("These three are the second half of its death; the eyes are dark, and the dust and the sparks are not "
            "painted here.",
            ('death-4', "Death four, the shield tips flat: the bare stone shield lying flat on the ground line in "
                        "front of it, the body sunk on both knees behind it, the arms slack, the head hung."),
            ('death-5', "Death five, the blocks unstack: no figure is left standing; the blocks of the torso, the "
                        "head and the arm settled into a neat low heap of rose stone on the ground line, the "
                        "indigo cloth lying over it, the flat shield beside it."),
            ('death-6', "Death six, the last of it: the same heap, lower and smaller, its blocks worn round and "
                        "crumbled, the cloth flat upon it.")),
          pick='the card\'s six poses as six keys on two sheets: the first is the body struck rigid for the hitstop, the last is the low heap the code fades; the dust ring, the sparks and the fade are laid by code and by the effects, not painted into a key.'),
    ],
}

if __name__ == '__main__':
    plan = prepare(BODY, HERE)
    print(f"{plan['name']}: {len(plan['takes'])} takes prepared, {len(plan['keys'])} keys, {len(plan.get('made', []))} made")
