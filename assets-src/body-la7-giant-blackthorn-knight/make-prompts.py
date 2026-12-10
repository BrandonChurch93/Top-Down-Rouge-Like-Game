#!/usr/bin/env python3
"""The Giant Blackthorn Knight, prepared up to the take: what is its own. Writes passed-in/, original/prompts.json,
prepared.json and RECIPE.md of this folder through src/world/bodies/big/dev/prepare.py. No picture model is called.
Run: python3 assets-src/body-la7-giant-blackthorn-knight/make-prompts.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'src', 'world', 'bodies', 'big', 'dev'))
from prepare import prepare, P, B

CARD = 'game-plan/boss-cards/LA7-gloaming-glade.md'
GAIT = 'a heavy walker on two legs, shield forward. Walks at the rider'
ENTRY = 'Entry: 1, it pushes through the toadstool ring shield first; 2, plants the slab with a thud; 3, it raises the glaive upright'
REST = 'Rest: 1, shield up; 2, glaive butt on the moss; 3, the visor turns to the rider'
OPENING = ('Opening pose (from behind only): it kneels behind the slab, glaive laid across its knees, visor down, the bark '
           'plate on its back split open in a seam of pale wood. Held and breathing')
FLINCH = 'Flinch: 1, the shield jolts; 2, a step back; 3, the shield back up'
DEATH = ('Death: 1, the glaive drops; 2, it sinks behind its shield; 3, the vines loosen and fall away; 4, it crumbles '
         'into bark chips and white petals, fading, the slab sinking into the moss')
SHOVE_TELL = 'Tell 3: the slab drawn back to the chest; the shoulder dropped behind it; weight on the back foot (held)'
SHOVE_STRIKE = ("Strike 3 (the behaviours file's 3/3/3 set): the stamp; the slab punched forward as the damage starts; "
                "the lean behind it without moving off the pivot")
SHOVE_RECOVERY = 'Recovery 3: the slab hangs low, its back briefly bare; drawn back; set'
SLAM_TELL = ('Tell 3: it raises the slab high with both arms, the glaive hooked on its back; holds it over its head; '
             'held, rising on its toes, vines straining')
SLAM_STRIKE = 'Strike 1: the slab slams down as the band starts at 1 L'
SLAM_RECOVERY = 'Recovery 3: kneeling behind the slab; it leans on it; it hauls it up, open from behind only (`open_bonus_giant`)'

# LAND 7 HAS NO APPROVED SHEET OF ITS BODIES: the approved pictures of the land are the land's own painting, LA7, alone.
# The plan's Round 5 drew this giant (EN32-5, `references/SHEETS-PLAN.md` l.1216), a WORKING picture of the plan that
# Brandon has not seen by itself (`kit/06-ASSETS.md` l.309). So the picture cut and passed first is the clean original
# of EN32-5, the giant itself, and the approved sheet passed for the style is the Keep's EN3, its elites and giants.
# What the earlier lands taught is asked from the first take: the weapon carried clear of both legs (the lead on land
# 5's Draugr, Dec 4, 2026, 7:43 PM and 8:57 PM MT), a standing reference pose and a clear margin all round.
# THE GAIT: the card's own word is "Walks at the rider" (l.234); its kind, the Heavy, is "Heavy, Slow" in the plan's
# behaviours (`game-plan/ENEMIES-behaviours.md` l.163). The card's word is taken; said in the recipe by the move's pick.
BODY = {
    'id': 'enemy_la7_giant_blackthorn_knight', 'name': 'Giant Blackthorn Knight', 'land': 7, 'landName': 'Gloaming Glade',
    'giantOf': 'Heavy',
    'card': {'file': CARD, 'from': 231, 'to': 242, 'head': '## Giant Blackthorn Knight (giant of the Heavy)'},
    'toDraw': {'line': 233, 'quote': 'Picture: to be drawn'},
    'parent': {'key': 'EN32-5', 'name': 'Giant Blackthorn Knight', 'slug': 'blackthorn-knight', 'where': 'only', 'seed': (611, 610),
               'sheet': 'references/drafts/round-5/clean/Rouge lite Game - Round 5 EN32-5 - Clean - 1228x1281.webp',
               'blob': '05d687415f778a5fb959fbfdb0c0a4a1951c0bb3',
               'working': {'round': 'Round 5',
                           'style': 'references/approved/Dusk Knight - Approved - EN3 - Borderland Keep elites and giants - 1672x941.png',
                           'styleBlob': 'b9d5c63e6f706eab3ac0eb7da9473aa999f1e016',
                           'styleIs': 'the elites and giants of its first land',
                           'rule': ('kit/06-ASSETS.md', 309, 'Working: every picture of Rounds 5, 6 and 7'),
                           'use': ('kit/06-ASSETS.md', 313, 'A working picture is what a part is built from')}},
    'gait': {'card': 'Walk', 'rest': 'Walk', 'line': 234, 'quote': 'Walks at the rider'},
    'opening': {'line': 237, 'quote': OPENING,
                'ideaLine': 621, 'ideaQuote': 'shield or bark arm planted in the ground, leaning on it, sap steaming from the cracks'},
    'apart': {'line': 234, 'quote': 'Painted apart: the slab shield arm; the glaive arm; the vines (sway and ease)'},
    'counts': [(240, 'Tell 3', 'shove-tell'), (240, 'Strike 3', 'shove-strike'), (240, 'Recovery 3', 'shove-recovery'),
               (241, 'Tell 3', 'slam-tell'), (241, 'Strike 1', 'slam-strike'), (241, 'Recovery 3', 'slam-recovery')],
    'maxFigures': 4,
    # The first take raised the glaive over the head, blade forward: the wind-up of a blow, not a body at rest, and
    # the toe of a boot touched the bottom edge of the tool's canvas (12 px of paint on it). A second take, by the
    # lead's ruling of Dec 6, 2026, 4:50 PM MT: "of the Knight (the glaive at rest)".
    'lookAgain': {2: "Mind this above all, since the last try got it wrong: the last try lifted the glaive high over the "
                     "head with its blade pointing forward, like the wind-up of a blow. The knight is AT REST and "
                     "threatens nothing. The near arm is DOWN: its elbow hangs beside the ribs and its hand is closed "
                     "round the lower end of the shaft in front of the near side of the chest, no higher than the "
                     "collarbone. The shaft LIES ON the near shoulder like a soldier's shouldered pike and slopes up and "
                     "BACK behind the head, toward the left of the picture, so that the barbed blade stands behind and "
                     "above the back of the helm, pointing up and to the left, away from the shield. No hand is above "
                     "the shoulder and the blade is not in front of the helm. Both boots stand whole inside the "
                     "picture, with a clear empty margin under them and on every side."},
    'words': {
        'who': ("a towering fae knight in heavy blackened-bronze armour made of plates shaped like rough bark, wound all "
                "over with thorny blackthorn vines that carry small white five-petalled flowers, with a closed bark "
                "visor that hides the whole face under a tall crest of thorns, ragged dark green leaf-shaped tassets "
                "hanging at the hips, a tall upright slab of grey standing stone carved with one single large spiral "
                "held as a shield on its far arm, and one long barbed bronze glaive in its near hand."),
        'same': ("the same towering build in blackened-bronze bark-plate armour wound with flowering blackthorn vines, "
                 "the same closed bark visor with its tall thorn crest, the same ragged dark green leaf tassets, the "
                 "same grey stone slab shield carved with one single spiral on the far arm, the same one barbed bronze "
                 "glaive and colours"),
        'look': ("It is the same fae knight as image 1: tall and heavy, in blackened-bronze armour whose plates are "
                 "shaped and grained like rough bark, wound from helm to boot with thorny blackthorn vines, with ragged "
                 "dark green leaf-shaped tassets hanging at the hips, a tall upright slab of grey standing stone as a "
                 "shield on its far arm and a long barbed bronze glaive in its near hand. In this painting: the helm is "
                 "a closed bark visor, one curved plate of bark with a narrow dark slit and no face to be seen, under a "
                 "tall crest of thorns; small white five-petalled blackthorn flowers grow along the vines; and the slab "
                 "shield is plain grey stone carved with ONE single large spiral in its middle, not several. Unlike "
                 "image 1 it does not stride: it stands upright and square on both armoured legs, both boots flat on "
                 "the ground and set apart, facing right. The slab shield is held forward on the far arm, upright in "
                 "front of the far shoulder and ahead of the body, its foot above the ground and its whole edge to be "
                 "seen. The glaive is carried in the near hand with its shaft sloping up and back over the near "
                 "shoulder, the barbed blade standing above and behind the helm: the whole glaive, from its butt at the "
                 "near hand to the tip of its blade, is above the belt, with clear empty space between the blade and "
                 "the crest; no part of the glaive crosses the legs or the boots, and the glaive has ONE blade, at its "
                 "upper end only."),
        'gear': ("In every figure: it is one knight with two arms and two legs; it carries one slab shield and one "
                 "glaive and nothing else: no sword, no second shield, no banner and no rider. Its visor is closed in "
                 "every figure and no face shows. The armour is a dark blackened bronze-brown, the vines dark brown "
                 "with small thorns, the flowers small and white, the tassets a dark dull green, the slab a plain grey "
                 "stone with its one carved spiral, the glaive's blade a dull bronze; nothing on it glows and there is "
                 "no teal, no magenta and no crimson anywhere on it and no blood. No moss, no toadstools, no falling "
                 "petals, no dust and no grass are painted. No marks, no signs and no letters on anything; the spiral "
                 "is the only carving."),
        'whole': ("Unless a pose says where the glaive is, it is carried in the near hand sloping up and back over the "
                  "near shoulder, above the belt and clear of both legs; the thorn crest, the whole slab with its "
                  "spiral, the whole glaive with its blade and both boots stand whole inside the picture."),
    },
    'pieces': [
        P('move', 'the walk, the card\'s gait', [(234, GAIT)],
          B("These three are keys of its walk, a slow heavy tread on two legs with the slab shield held forward and the "
            "glaive over the near shoulder, so that the keys played in a loop read as walking; the helm stays at "
            "almost the same height in all three:",
            ('move-1', "Walk one: the near leg stepped forward, its boot flat on the ground line and taking the "
                       "weight, the far leg back with its heel lifting, the slab held steady ahead, the near "
                       "shoulder lagging a little behind the hips."),
            ('move-2', "Walk two, passing: both legs close together under the body, the far boot lifted just off the "
                       "ground line and swinging through, the body upright, the slab a little lower."),
            ('move-3', "Walk three, the opposite step of figure 2: the far leg stepped forward, its boot flat on the "
                       "ground line and taking the weight, the near leg back with its heel lifting, the slab pushed "
                       "a little ahead.")),
          gait='Walk',
          sheetNote="In the keys of the walk a boot that is off the ground stands only a little above the ground line.",
          pick='three keys of the walk (near step, passing, far step); the giant has no row of its own in the table of clips (`game-plan/ENEMIES-behaviours.md` l.624). THE GAIT is the card\'s own word, "Walks at the rider"; its kind, the Heavy, is "Heavy, Slow" in the plan\'s behaviours (`game-plan/ENEMIES-behaviours.md` l.163): the card\'s word is taken, a PICK. The sway of the vines between the keys is small motion by code: the parts the card names as painted apart are not prepared as layers.'),
        P('entry', 'the entry', [(235, ENTRY)],
          B("These three are its entry into the fight; the ring of toadstools it pushes through is not painted.",
            ('entry-1', "Entry one, shield first: leaning forward into a heavy step with the slab thrust out ahead of "
                        "the whole body at arm's length, the helm ducked behind its upper edge, the glaive over the "
                        "near shoulder."),
            ('entry-2', "Entry two, the slab planted: standing with the foot of the slab set down hard on the ground "
                        "line in front of the far boot, the far arm straight down on its top edge, the knees bent "
                        "with the weight of it."),
            ('entry-3', "Entry three, the glaive raised: upright behind the planted slab, the near arm lifted and "
                        "the glaive held straight upright beside the near shoulder, its butt at the height of the "
                        "belt and its barbed blade high above the crest.")),
          pick='three keys, the card\'s three poses.'),
        P('rest', 'the rest between attacks', [(236, REST)],
          B("These three are its rest between attacks; it stands in the same place in all three.",
            ('rest-1', "Rest one, shield up: standing square with the slab raised high on the far arm so that its "
                       "upper edge is level with the visor's slit, the glaive over the near shoulder."),
            ('rest-2', "Rest two: the slab lowered to the chest, the glaive stood upright beside the body on the "
                       "side away from the slab, to the left of both boots, its butt resting on the ground line "
                       "behind the near heel and its blade above the crest, the near hand high on the shaft."),
            ('rest-3', "Rest three, the visor turns: the same stance as figure 2, the helm turned to face out of "
                       "the picture toward the viewer and a little down, the dark slit of the visor seen from the "
                       "front.")),
          pick='three keys, the card\'s three poses; the sway of the vines and the trembling of the flowers between them are small motion by code. The moss is not painted: the glaive\'s butt rests on the ground line.'),
        P('opening', 'the opening pose, winded: open from behind only', [(237, OPENING)],
          B("These two are the same winded, spent pose, breathing in and breathing out; it kneels in the same place in "
            "both, facing right, behind its slab, and its back, toward the left of the picture, is open.",
            ('opening-1', "Winded, breath in: kneeling on both knees behind the slab, which stands upright on the "
                          "ground line in front of it with the far hand on its top edge, the glaive laid level "
                          "across both thighs, the helm bowed so that the visor points at the ground, the shoulders "
                          "raised; down the middle of its back the bark plate is split open from the neck to the "
                          "belt in one long seam, and inside the seam is pale bare wood, the colour of fresh-cut "
                          "birch, plain to see from this side."),
            ('opening-2', "Winded, breath out: the same pose with the shoulders dropped and the helm hung lower, "
                          "the body sagged against the back of the slab, the same seam of pale wood open down the "
                          "back, a little wider.")),
          pick='two keys of the card\'s one held pose: the breath in and the breath out ("Held and breathing"). "From behind only" is the rule of the fight; the picture shows the open seam on the back, to the left, in the side view the game draws.',
          again={2: "Mind this above all, since the last try got it wrong: the glaive laid across the thighs in figures 2 "
                    "and 3 stands whole inside the picture, its blade's tip and its butt, with clear empty space between "
                    "it and the picture's right edge and its left edge; set the three figures a little closer together "
                    "if that is what it takes.",
                 3: "Mind this above all, since the last two tries got it wrong: the blade's tip of the glaive in figure 3 "
                    "touched the picture's right edge. Draw all three figures a little smaller and set them closer "
                    "together, so that an empty band at least as wide as the slab shield stays clear between the "
                    "blade's tip in figure 3 and the picture's right edge, and the same between figure 1 and the "
                    "picture's left edge."}),
        P('flinch', 'the flinch', [(238, FLINCH)],
          B("These three are a flinch from a heavy blow.",
            ('flinch-1', "Flinch one, the shield jolts: the slab knocked back and tilted against the far shoulder, "
                         "the helm snapped back, the body rocked onto its heels, the vines flung outward."),
            ('flinch-2', "Flinch two, a step back: the near leg stepped back behind the body with the knee bent, "
                         "the slab hanging lower and out to the front, the glaive arm thrown wide behind."),
            ('flinch-3', "Flinch three, the shield back up: square on both boots again, the slab raised high and "
                         "forward in front of the helm, the glaive over the near shoulder.")),
          pick='three keys, the card\'s three poses.'),
        P('shove-tell', 'the wind-up of the inherited Shield Shove', [(240, SHOVE_TELL)],
          B("These three are the wind-up of a shove with the slab toward the right; it stays in one place, and each "
            "pose is a clearly different silhouette from the one before.",
            ('shove-tell-1', "Wind-up one: the slab pulled back flat against the chest with both arms folded behind "
                             "it, the body upright, the glaive over the near shoulder."),
            ('shove-tell-2', "Wind-up two: the far shoulder dropped low and set against the back of the slab, the "
                             "helm ducked beside its edge, the back bent forward."),
            ('shove-tell-3', "Wind-up three, held: the whole body leaned far back over the bent back leg with the "
                             "front leg stretched out ahead, the slab still at the chest, coiled like a spring.")),
          pick='three keys, the card\'s three poses.'),
        P('shove-strike', 'the strike of the inherited Shield Shove', [(240, SHOVE_STRIKE)],
          B("These three are the shove itself, toward the right; it does not leave its place.",
            ('shove-strike-1', "The stamp: the front boot lifted high with the knee up and coming down, the slab "
                               "still at the chest, the body pitching forward."),
            ('shove-strike-2', "The punch: the front boot planted and the slab driven straight out ahead at the full "
                               "length of both arms, its face square to the right, the back leg straight, the "
                               "glaive swung back behind the shoulder."),
            ('shove-strike-3', "The lean: the same reach with the whole weight of the body leaned in behind the "
                               "slab, the far shoulder against its back, the helm low, the back boot on its toe.")),
          pick='three keys, the card\'s three poses ("the behaviours file\'s 3/3/3 set"); the cone is the mark\'s.'),
        P('shove-recovery', 'the recovery of the inherited Shield Shove', [(240, SHOVE_RECOVERY)],
          B("These three are the recovery after the shove; it is open, and none of the three looks like a wind-up.",
            ('shove-recovery-1', "Recovery one: the slab hanging low on the far arm with its foot near the ground "
                                 "line and tipped forward, the body bent over it so that the whole bark plate of "
                                 "the back shows, bare of the shield."),
            ('shove-recovery-2', "Recovery two: the slab being dragged back toward the body, the far arm bent, the "
                                 "body straightening."),
            ('shove-recovery-3', "Recovery three, set: square on both boots in the stance of image 1, the slab "
                                 "forward on the far arm, the glaive over the near shoulder.")),
          pick='three keys, the card\'s three poses.'),
        P('slam-tell', 'the wind-up of Bulwark Slam', [(241, SLAM_TELL)],
          B("These three are the wind-up of a great overhead slam of the slab; the glaive is hooked on its back in all "
            "three, its blade showing above the near shoulder, and both hands are on the slab; each pose is a clearly "
            "different silhouette from the one before and from the wind-up of its shove.",
            ('slam-tell-1', "Wind-up one: both arms lifting the slab up in front of the body, its foot at the height "
                            "of the chest and its top above the crest, the knees bent under the weight."),
            ('slam-tell-2', "Wind-up two: the slab held level and flat over the head on both straight arms like a "
                            "lintel, the body upright beneath it."),
            ('slam-tell-3', "Wind-up three, held: the same slab overhead, the knight risen on the toes of both "
                            "boots with the heels off the ground line, the back arched, the vines round its arms "
                            "and chest drawn tight and straight.")),
          pick='three keys, the card\'s three poses.'),
        P('slam-strike', 'the strike of Bulwark Slam', [(241, SLAM_STRIKE)],
          B("This one is the slam itself; no ring, no cracks and no dust are painted.",
            ('slam-strike-1', "The slam: the slab driven down flat-edged onto the ground line in front of the boots "
                              "with both arms straight down on its top edge, the body bent double over it, the "
                              "knees deep, the helm down, the glaive still hooked on its back.")),
          pick='one key, the card\'s one pose; the band is the mark\'s.'),
        P('slam-recovery', 'the recovery of Bulwark Slam: open from behind only', [(241, SLAM_RECOVERY)],
          B("These three are the recovery after the slam; it is open from behind, and the slab stands on the ground "
            "line in front of it in all three; the glaive stays hooked on its back.",
            ('slam-recovery-1', "Recovery one: kneeling on both knees behind the upright slab, both hands on its top "
                                "edge, the helm bowed, the bark plate of the back toward the left of the picture."),
            ('slam-recovery-2', "Recovery two, leaning: one knee up, the near forearm and the helm resting against "
                                "the back of the slab, the body sagged on it."),
            ('slam-recovery-3', "Recovery three, hauling: standing bent with both hands under the upper edge of the "
                                "slab, lifting its foot just off the ground line, the legs straightening.")),
          pick='three keys, the card\'s three poses.'),
        P('death', 'the death', [(239, DEATH)],
          B("These three are its death; the chips, the petals and the moss are not painted.",
            ('death-1', "Death one, the glaive drops: standing swaying behind the slab, the near arm hanging limp "
                        "and its hand open, the glaive fallen and lying flat on the ground line behind the boots, "
                        "the helm lolling."),
            ('death-2', "Death two, sinking: sunk onto both knees behind the slab, which stands on the ground line, "
                        "the body slumped against its back with the helm resting on its top edge, both arms slack, "
                        "the glaive on the ground line."),
            ('death-3', "Death three, the vines fall: the same slumped knight, lower and smaller behind the leaning "
                        "slab, with every vine come loose from the armour and lying in slack coils on the ground "
                        "line round its knees, the bark plates bare of vines and flowers.")),
          pick='three keys of the card\'s four poses: the fourth is "it crumbles into bark chips and white petals, fading, the slab sinking into the moss", the effects\' chips and petals and the code\'s fade over the third key. The slab sinking by itself would need the slab as a layer of its own, which is not prepared.'),
    ],
}

if __name__ == '__main__':
    plan = prepare(BODY, HERE)
    print(f"{plan['name']}: {len(plan['takes'])} takes prepared, {len(plan['keys'])} keys, {len(plan.get('made', []))} made")
