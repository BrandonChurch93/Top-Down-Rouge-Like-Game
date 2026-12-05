#!/usr/bin/env python3
"""The Giant Barkskin Treant, prepared up to the take: what is its own. Writes passed-in/, original/prompts.json,
prepared.json and RECIPE.md of this folder through src/world/bodies/big/dev/prepare.py. No picture model is called.
Run: python3 assets-src/body-la2-giant-barkskin-treant/make-prompts.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'src', 'world', 'bodies', 'big', 'dev'))
from prepare import prepare, P, B

CARD = 'game-plan/boss-cards/LA2-blackwood-weald.md'
BEHAVIOURS = 'game-plan/ENEMIES-behaviours.md'

BODY = {
    'id': 'enemy_la2_giant_barkskin_treant', 'name': 'Giant Barkskin Treant', 'land': 2, 'landName': 'Blackwood Weald',
    'giantOf': 'Heavy Shieldbearer',
    'card': {'file': CARD, 'from': 203, 'to': 210},
    'parent': {'key': 'EN12-3', 'name': 'Barkskin Treant', 'slug': 'barkskin-treant', 'where': 'top right', 'seed': (1380, 280),
               'sheet': 'references/approved/Dusk Knight - Approved - EN12 - Blackwood Weald regular enemies 1 to 5 - 1672x941.png',
               'blob': '8a322b0fde5655a6f93283589fc8b47ffbbf6eb4'},
    'gait': {'card': 'Slow', 'rest': 'Slow', 'line': 205, 'quote': 'Slow shuffling square steps'},
    'opening': {'line': 207, 'quote': 'Opening, leans over planted slab, eyes low; warm sap breathes in the seams',
                'ideaLine': 621, 'ideaQuote': 'shield or bark arm planted in the ground, leaning on it, sap steaming from the cracks'},
    'apart': {'line': 206, 'quote': 'Painted apart: rectangular shield, shoulder caps, root club arm, face and fingers'},
    'counts': [(208, 'Tell 4', 'shove-tell'), (208, 'Recovery 3', 'shove-recovery'), (209, 'Tell 4', 'slam-tell')],
    'words': {
        'who': ("a huge, squat, walking oak stump as wide as it is tall, with a blocky body of pale grey bark furred with green "
                "moss, bright orange shelf-fungus caps on its huge shoulders, a small knotted head sunk between the shoulders with "
                "two red-amber knot-hole eyes, short trunk-like legs on spreading root toes, one arm a heavy gnarled club of root "
                "with thick root fingers, and on the other arm, the leading one, a tall rectangular slab of oak bark held as a "
                "shield, mossy, with orange shelf caps growing on it."),
        'same': ("the same blocky mossy bark body, orange shelf caps, small knotted head, red-amber eyes, root club arm, tall "
                 "bark slab shield, short legs, root toes and colours"),
        'look': ("It is the same squat walking oak stump grown huge, as wide as it is tall: a blocky body of pale grey bark "
                 "furred with green moss, bright orange shelf-fungus caps on its huge shoulders, a small knotted head sunk between "
                 "the shoulders with two red-amber knot-hole eyes, short trunk-like legs on spreading root toes, one arm a heavy "
                 "gnarled club of root with thick root fingers, and on its leading arm a tall rectangular slab of oak bark held "
                 "squarely in front of it as a shield, mossy, with orange shelf caps growing on it. It stands square, in the "
                 "pose of image 1."),
        # the lead, Dec 4, 2026, 7:36 AM MT: the look's edge cut the shield by a hair; on every sheet of keys it stands whole
        'whole': ("In every pose the tall bark slab shield stands whole inside the picture, every edge and every shelf cap of "
                  "it, with clear empty space between the shield and the picture's edge and between it and the next pose."),
        'gear': ("In every figure: the shield is the same one tall rectangular slab of oak bark, the same size, on its leading "
                 "arm; it never becomes round, never breaks and there is only one; the other arm is the same heavy root club "
                 "with its thick root fingers; the orange shelf caps stay on its shoulders and on the slab. Its two eyes glow "
                 "red-amber; warm amber sap shows in a seam only where a pose says so, and nothing else on it glows. Its "
                 "colours are pale bark, moss green and orange; there is no magenta and no crimson anywhere on it. No marks, "
                 "no signs and no letters on anything."),
    },
    'pieces': [
        P('move', 'the shuffle, the card\'s gait', [(205, 'Slow shuffling square steps')],
          B("These four are the keys of its walk, a slow, heavy shuffle in short square steps with the slab held squarely in "
            "front and the body almost still while only the legs change, so that the four keys played in a loop read as "
            "shuffling forward; the feet are never lifted high and the top of the head stays at the same height:",
            ('move-1', "Step A: the foot nearer the viewer slid a short step forward, flat on the ground line, the far foot a "
                       "short step behind it; the body leaning a little over the forward foot."),
            ('move-2', "Square A: the far foot dragged up level with the near foot, both feet side by side under the body, "
                       "the body sunk a little, the shoulder caps settled."),
            ('move-3', "Step B, the opposite step of figure 2: the far foot slid a short step forward, flat, the near foot a "
                       "short step behind it, in sight at the rear."),
            ('move-4', "Square B: the near foot dragged up level with the far foot, both feet side by side, the body risen "
                       "to its full height again.")),
          gait='Slow',
          pick='four keys of the shuffle, as the Keep\'s giant has four of its walk; the giant has no row of its own in the table of clips (`game-plan/ENEMIES-behaviours.md` l.624).'),
        P('entry', 'the entry', [(207, 'entry, bark slab first, rooted toes follow, red-amber eyes peer over edge')],
          B("These three are its entry into the fight.",
            ('entry-1', "Entry one, the bark slab first: the slab pushed out ahead of it and held upright, the body almost "
                        "wholly hidden behind it, only the shoulder caps, the root club arm and the feet showing round its "
                        "edges."),
            ('entry-2', "Entry two, the rooted toes follow: it steps out, the leading foot set down beside the slab with its "
                        "root toes spread wide on the ground line, the slab drawn a little aside so that the chest shows."),
            ('entry-3', "Entry three, the eyes peer over the edge: standing square behind the slab held up in front of its "
                        "chest and chin, the two red-amber eyes glowing just above the slab's top edge.")),
          pick='three keys, one for each of the card\'s three phrases.'),
        P('rest', 'the rest between attacks', [(207, 'Rest, main arm rolls while eyes check sides'), (206, 'At rest the shield tilts forward and cap lips tremble')],
          B("These three are its rest between attacks; it stands square in the same place in all three, the feet planted, the "
            "slab tilted a little forward in front of it.",
            ('rest-1', "Rest one: the eyes forward over the slab, the root club arm hanging at its side."),
            ('rest-2', "Rest two, the main arm rolls: the club shoulder rolled forward and up, the root club lifted a little "
                       "beside the hip, the eyes glancing to its rear side."),
            ('rest-3', "Rest three, the eyes check the other side: the club arm rolled back down, the eyes glancing toward the "
                       "viewer, the shoulder caps tipped a little.")),
          pick='three keys (still; the arm rolls, the eyes one way; the eyes the other way), as the Keep\'s giant rests on three; the trembling of the caps is small motion by code.'),
        P('opening', 'the opening pose, winded', [(207, 'Opening, leans over planted slab, eyes low; warm sap breathes in the seams')],
          B("These two are the same winded, spent pose, breathing in and breathing out; it is open and does not guard itself, "
            "and the feet and the slab stand in the same place in both.",
            ('opening-1', "Winded, breath in: the slab's lower edge planted on the ground line in front of its feet and the "
                          "whole body leaning heavily forward over the slab's top edge, the head hung low over it, the eyes "
                          "low, looking at the ground, the root club arm hanging limp; the seams of the bark across its back "
                          "and shoulders opened wide, with warm amber sap showing in them."),
            ('opening-2', "Winded, breath out: the same leaning pose sunk a little lower, the shoulders dropped, the seams of "
                          "the bark nearly closed with only a thin line of warm amber sap in them.")),
          pick='two keys, the breath in and the breath out, so that the hold is alive by paint as well as by code (the card, l.5); the Keep\'s giant has one key and breathes by code.'),
        P('flinch', 'the flinch', [(207, 'Flinch, caps shake and eyes dip, then shield returns')],
          B("These three are a flinch from a heavy blow; the feet stay near the same place.",
            ('flinch-1', "Flinch one, the caps shake: the slab knocked aside, swung out wide away from the body, the chest "
                         "uncovered, the body rocked back, the orange shoulder caps jolted up and tilted."),
            ('flinch-2', "Flinch two, the eyes dip: a half step back, the head sunk down between the shoulders so that the "
                         "eyes are half hidden and half shut, the slab still wide, the club arm thrown out behind."),
            ('flinch-3', "Flinch three, the shield returns: the slab pulled back squarely in front of the chest, the eyes "
                         "open above its edge, the feet planted again.")),
          pick='three keys, as the Keep\'s giant flinches on three.'),
        P('shove-tell', 'the wind-up of the inherited Giant Shield Shove', [(208, 'Tell 4: slab squares, eyes over rim; club roots fan out; torso turns over anchored foot, gaze narrows; root club holds wide and eyes fix')],
          B("These four are the wind-up of a wide backhand rake of the root club from behind the planted slab; the feet stay "
            "planted in the same place in all four, and each pose is a clearly different silhouette from the one before.",
            ('shove-tell-1', "Wind-up one, the slab squares: both heels grounded, the slab set squarely upright in front of "
                             "it with its lower edge on the ground line, the eyes glowing just over its top rim."),
            ('shove-tell-2', "Wind-up two, the club roots fan out: the club arm lifted out to its rear side, the thick root "
                             "fingers of the club spread wide open like a fan against the empty background."),
            ('shove-tell-3', "Wind-up three, the torso turns: the torso turned away to the rear over the anchored leading "
                             "foot, the club arm carried round behind it, the eyes narrowed to slits over the slab."),
            ('shove-tell-4', "Wind-up four, held, the club holds wide: the root club held out wide and high behind the rear "
                             "shoulder, clear of the body against the empty background, the fingers spread, the eyes fixed "
                             "on the right, the slab still planted in front."))),
        P('shove-strike', 'the strike of the inherited Giant Shield Shove',
          [(208, 'Impact: club rakes in a backhand, slab stays planted and eyes tip into fan'),
           (BEHAVIOURS, 193, 'Stamp, punch and lean without moving outside the pivot'),
           (BEHAVIOURS, 195, '3 / 3 / 3, repainted at 2.5x')],
          B("These three are the strike, thrown forward, toward the right of the picture, the way it faces; the slab stays "
            "planted on the ground line beside it in all three and the feet do not leave their place.",
            ('shove-strike-1', "Strike one, the hit: the root club swung round in a backhand and stretched straight out toward "
                               "the right at chest height as far as it goes, at the very front of the figure, the fingers "
                               "spread, against the empty background; the head tipped forward, the eyes on the club."),
            ('shove-strike-2', "Strike two, the follow-through: the club swept on across and down in front of the body, low "
                               "in front of the leading leg, the shoulders turned past square, the leading foot stamped flat."),
            ('shove-strike-3', "Strike three, the lean: the club hanging low beyond the leading foot, the whole body leaning "
                               "forward over that foot, the head down.")),
          pick='three keys of the strike: the card\'s impact as the first, then the follow-through and the lean of the inherited move\'s own card (stamp, punch, lean), as the Keep\'s giant strikes on three.'),
        P('shove-recovery', 'the recovery of the inherited Giant Shield Shove', [(208, 'Recovery 3: hand hangs, shield opens; fingers regain bend; eyes square above bark')],
          B("These three are the recovery after the strike; its guard is off, and none of the three looks like a wind-up: the "
            "club stays low, never raised behind it.",
            ('shove-recovery-1', "Recovery one, the hand hangs and the shield opens: the club hand hanging limp and low in "
                                 "front, the slab swung open away to its side so that the chest is uncovered."),
            ('shove-recovery-2', "Recovery two, the fingers regain their bend: the root fingers curling shut again, the club "
                                 "arm drawn back to the hip, the slab still held open at the side."),
            ('shove-recovery-3', "Recovery three, the eyes square above the bark: the slab back squarely in front of it, the "
                                 "eyes level just above its top edge."))),
        P('slam-tell', 'the wind-up of Bulwark Slam', [(209, 'Tell 4: club hand grips shield corner, eyes rise; slab tilts up past caps; elbows open into a broad arch; hold slab upright with eyes through the gap')],
          B("These four are the wind-up of a slam of the slab into the ground; it stands in the same place in all four with "
            "the feet planted wide, and each pose is a clearly different silhouette from the one before.",
            ('slam-tell-1', "Wind-up one, the club hand grips the corner: the root club hand gripping the slab's upper corner, "
                            "so that both arms hold the slab in front of it, the eyes lifted."),
            ('slam-tell-2', "Wind-up two, the slab tilts up: the slab lifted off the ground and tilted, its top edge risen "
                            "above the orange shoulder caps."),
            ('slam-tell-3', "Wind-up three, the elbows open: the slab hoisted above the head, both elbows opened out wide so "
                            "that the two arms make one broad arch under it."),
            ('slam-tell-4', "Wind-up four, held: the slab held high and upright above the head in both arms, the eyes glaring "
                            "forward through the gap between the arms under the slab."))),
        P('slam-strike', 'the release of Bulwark Slam', [(209, 'Impact: slab edge gouges the ground; travel: shelf caps bob as warned band grows')],
          B("These two are the slam itself; the feet stand in the same place in both.",
            ('slam-strike-1', "The slam: the slab driven straight down, its lower edge sunk into the ground line in front of "
                              "the feet, both arms straight down on it, the body bowed over the slab."),
            ('slam-strike-2', "The shock carries: the same planted pose, the body sprung up a little from the blow, the "
                              "orange shoulder caps bobbed upward and tilted.")),
          pick='two keys, the card\'s impact and its travel.',
          again={2: "Mind this above all, since the last try got it wrong: in figures 2 and 3 the slab is ONE flat plank, "
                    "seen as in image 1, and never two planks side by side and never a thick block. In figure 2 and in "
                    "figure 3 alike the slab stands planted upright on the ground line in front of both feet with its "
                    "lower edge in the ground, and both hands rest on its top edge. Figure 3 is NOT the pose of image 1: "
                    "the slab is still planted in front of it exactly as in figure 2, the hands still on its top edge; "
                    "only the body has sprung up a little behind it and the orange shoulder caps have bobbed upward.",
                 3: "Mind this above all, since the last two tries got it wrong: there is exactly ONE slab in each figure, and "
                    "it is one flat plank as in image 1, never a thick block and never two planks. In figure 2 and in "
                    "figure 3 that one slab stands planted upright on the ground line in front of both feet, and both hands "
                    "rest on its top edge; its leading arm reaches down to the planted slab and carries nothing else, and "
                    "nothing stands behind its shoulder or beside its body: no second slab anywhere. Figure 3 is figure 2 "
                    "drawn a second time, the same planted slab, the same hands on its top edge, with two small differences "
                    "only: the body has sprung up a little behind the slab and the orange shoulder caps have bobbed upward "
                    "and tilted. Figure 3 is NOT the pose of image 1.",
                 4: "Mind this above all, since the last tries got it wrong. Figures 2 and 3 are the same pose drawn twice: the "
                    "body crouched behind its slab, which stands upright in the ground in front of its feet, with both hands "
                    "gripping the slab's top edge. In figures 2 and 3 the slab is in the ground and in its hands; it is not "
                    "on its arm. In figure 3 the outline around the body is plain: above the planted slab only the head, the "
                    "two shoulders with their orange caps and the two arms are seen, and to the right of its shoulders there "
                    "is only empty background. The only differences between figure 2 and figure 3: in figure 3 the body "
                    "stands a little higher behind the slab, the head is lifted and the orange shoulder caps are tilted upward.",
                 5: "Mind this above all, since the last tries got it wrong by drawing a second slab behind figure 3. Figure 3 "
                    "is changed from what is written above: it is a LOWER pose than figure 2, not a higher one. In figure 3 "
                    "the body is pressed down hard behind the planted slab, lower than in figure 2, the knees bent deep, the "
                    "elbows flared out wide to both sides, the head ducked so that only its eyes and the top of its head show "
                    "over the slab's top edge, both hands gripping that top edge, the orange shoulder caps bobbed upward and "
                    "tilted. In figures 2 and 3 the slab stands in the ground in its hands, one flat plank; it is not on its arm."}),
        P('slam-recovery', 'the recovery of Bulwark Slam, open from the back', [(209, 'wrists bend over slab, back seam opens, sap breathes and shoulders settle')],
          B("These three are its recovery after the slam; the slab still stands in the ground in front of it and it is open "
            "from the back.",
            ('slam-recovery-1', "Recovery one, the wrists bend over the slab: both wrists bent over the slab's top edge, the "
                                "arms hanging on it, the head low behind it."),
            ('slam-recovery-2', "Recovery two, the back seam opens: hunched far forward over the slab, the long seam of the "
                                "bark down its back split open, with warm amber sap showing along the line of the back."),
            ('slam-recovery-3', "Recovery three, the shoulders settle: the seam closed, the shoulders settled, it straightens "
                                "and pulls the slab upright out of the ground in front of it.")),
          pick='three keys from the card\'s four phrases: the sap\'s breathing is small motion by code on the second.'),
        P('death', 'the death', [(207, 'Death, knees give, slab drops flat, cap fringe sags, ash and brief sap flecks fade')],
          B("These three are its death; the ash and the flecks of sap are not painted here.",
            ('death-1', "Death one, the knees give: both knees buckling, the body sinking, the slab slipping from its arm and "
                        "tipping forward."),
            ('death-2', "Death two, the slab drops flat: the slab fallen flat on the ground line in front of it, the body on "
                        "its knees and slumped forward over the slab, the club arm slack."),
            ('death-3', "Death three, the caps sag: a slumped heap of bark on the fallen slab, the orange shelf caps sagging "
                        "and drooped, the eyes dark with no light in them.")),
          pick='three keys, as the Keep\'s giant dies on three; the ash and the flecks are laid by code and by the effects, not painted into a key.'),
    ],
}

if __name__ == '__main__':
    plan = prepare(BODY, HERE)
    print(f"{plan['name']}: {len(plan['takes'])} takes prepared, {len(plan['keys'])} keys, {len(plan.get("made", []))} made")
