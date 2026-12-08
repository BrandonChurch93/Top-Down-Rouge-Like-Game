#!/usr/bin/env python3
"""The Giant Brazen Eye-Wheel, prepared up to the take: what is its own. Writes passed-in/, original/prompts.json,
prepared.json and RECIPE.md of this folder through src/world/bodies/big/dev/prepare.py. No picture model is called.
Run: python3 assets-src/body-la8-giant-brazen-eye-wheel/make-prompts.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'src', 'world', 'bodies', 'big', 'dev'))
from prepare import prepare, P, B

CARD = 'game-plan/boss-cards/LA8-dawnreach-terrace.md'
GAIT = 'it rolls upright at the rider, tilting into turns'
ENTRY = 'Entry: 1, it rolls through the ring of light; 2, it spins in place, sparks flying; 3, the hub eye opens on the rider'
REST = 'Rest: 1, upright, rocking a little; 2, the eye turns; 3, a slow spin'
OPENING = ('Opening pose: it lies flat on its side on the floor, still spinning slowly, the eye half shut. Held and '
           'breathing: the slow spin and a dim pulse in the eye')
FLINCH = 'Flinch: 1, it wobbles; 2, sparks spray from the rim; 3, it rights itself'
DEATH = 'Death: 1, it wobbles and slows; 2, falls on its side; 3, its blades crack off; 4, bronze dust and gold flakes, fading, the eye last'
CUT_TELL = "Tell 3: it rocks back on its rim; spins up, sparks; the eye fixed on the lane's end (held)"
CUT_STRIKE = ("Strike 3 (the behaviours file's 3/3/3 set): the drive, rim biting the floor; travel, the rushing roll; the "
              "skid entry at the lane's end")
CUT_RECOVERY = 'Recovery 3: it skids sideways; tips; rights itself'
POUNCE_TELL = 'Tell 3 for the first lane: rocks back; spins up; the eye blazing (held)'
POUNCE_STRIKE = 'Strike 3 per roll, the Cut-in set: drive; travel; skid entry'
POUNCE_RECOVERY = 'Recovery 3: it topples flat; spins slowly on its side; eye dim, open (`open_bonus_giant`)'

# LAND 8 HAS NO APPROVED SHEET OF ITS BODIES: the approved pictures of the land are the land's own painting, LA8, alone.
# The plan's Round 5 drew this giant under its older name, the Giant Sun-Wheel (EN38-4, `references/SHEETS-PLAN.md`
# l.1266), a WORKING picture of the plan that Brandon has not seen by itself (`kit/06-ASSETS.md` l.309). The card and
# the data name it the Giant Brazen Eye-Wheel; the body is the same (the card's Look and the words EN38-4 was asked
# with are one sentence). So the picture cut and passed first is the clean original of EN38-4, the giant itself, and
# the approved sheet passed for the style is the Keep's EN3, its elites and giants (the lead's working value of
# Dec 6, 2026, 4:50 PM MT, for lands 7 and 8).
# WHERE THE PLAN'S PAINTING AND THE CARD PART, the card is asked: the card's Look says six spokes and the wheel "seen
# on edge in three-quarter view, so its face reads"; EN38-4 has four spokes and is seen almost full face.
BODY = {
    'id': 'enemy_la8_giant_brazen_eye_wheel', 'name': 'Giant Brazen Eye-Wheel', 'land': 8, 'landName': 'Dawnreach Terrace',
    'giantOf': 'Pack Flanker',
    'card': {'file': CARD, 'from': 223, 'to': 234, 'head': '## Giant Brazen Eye-Wheel (giant of the Pack Flanker)'},
    'toDraw': {'line': 225, 'quote': 'Picture: to be drawn'},
    'parent': {'key': 'EN38-4', 'name': 'Giant Brazen Eye-Wheel', 'slug': 'brazen-eye-wheel', 'where': 'only', 'seed': (626, 629),
               'sheet': 'references/drafts/round-5/clean/Rouge lite Game - Round 5 EN38-4 - Clean - 1243x1266.webp',
               'blob': '8d6d2dd7ac6afabd217a6b9adba3c5f672a1d3c3',
               'working': {'round': 'Round 5',
                           'style': 'references/approved/Dusk Knight - Approved - EN3 - Borderland Keep elites and giants - 1672x941.png',
                           'styleBlob': 'b9d5c63e6f706eab3ac0eb7da9473aa999f1e016',
                           'styleIs': 'the elites and giants of its first land',
                           'rule': ('kit/06-ASSETS.md', 309, 'Working: every picture of Rounds 5, 6 and 7'),
                           'use': ('kit/06-ASSETS.md', 313, 'A working picture is what a part is built from')}},
    # This card names no gait by its word (l.226 says that it rolls and names no pace): the gait is its kind's, the Pack
    # Flanker's, as the plan's behaviours give it. A PICK of the painter, said in the recipe.
    'gait': {'card': 'Run', 'rest': 'Walk', 'file': 'game-plan/ENEMIES-behaviours.md', 'line': 125,
             'quote': 'Light, Run until `flank_near_L` 1.70 L',
             'pick': 'this card names no gait by its word (`game-plan/boss-cards/LA8-dawnreach-terrace.md` l.226 says "it rolls upright at the rider, tilting into turns", and names no pace); the gait is its kind\'s, the Pack Flanker\'s'},
    'opening': {'line': 229, 'quote': OPENING,
                'ideaLine': 619, 'ideaQuote': 'sits back on its haunches, wings drooped, tongue out, chain collar slack'},
    'apart': {'line': 226, 'quote': "Painted apart: the rim (spins); the hub eye (turns on its own); the spokes' gold glints"},
    'counts': [(232, 'Tell 3', 'cutin-tell'), (232, 'Strike 3', 'cutin-strike'), (232, 'Recovery 3', 'cutin-recovery'),
               (233, 'Tell 3', 'pounce-tell'), (233, 'Recovery 3', 'pounce-recovery')],
    'maxFigures': 4,
    'words': {
        'who': ("a huge living wheel of blackened bronze and tarnished gold, standing upright on its rim like a cart "
                "wheel: a thick hammered rim of dark bronze banded with gold, six broad spokes of riveted gold-trimmed "
                "bronze, six great curved blades standing out from the rim like the hooks of a saw, one beyond the end "
                "of each spoke, all hooked the same way round, their steel dark and notched and their cutting edges "
                "gold, and at the hub a round boss ringed with gold rivets that holds one large carved eye of dark "
                "stone with a narrow upright gold pupil. It has no legs, no arms and no face but the eye."),
        'same': ("the same thick dark bronze rim banded with gold, the same six riveted spokes, the same six notched "
                 "curved blades with gold edges, all hooked the same way round, the same round riveted hub with its one "
                 "eye of dark stone and narrow gold pupil, and the same colours"),
        'look': ("It is the same bladed wheel as image 1: a thick hammered rim of blackened bronze banded with tarnished "
                 "gold, broad riveted spokes trimmed with gold, great curved blades of dark notched steel with gold "
                 "cutting edges standing out from the rim, all hooked the same way round, and at the hub a round boss "
                 "ringed with gold rivets that holds one large carved eye of dark stone with a narrow upright gold "
                 "pupil. In this painting: it has exactly six spokes, evenly spaced, and exactly six blades, one beyond "
                 "the end of each spoke; the notches in the blades are deep; the eye is wide open and looks toward the "
                 "right. Unlike image 1 it is not seen full face: it stands upright on the ground on its rim like a "
                 "cart wheel that rolls toward the right, turned in three-quarter view, so that we see its near face "
                 "as a tall oval about two thirds as wide as it is high, with the eye in the middle of it still plain "
                 "to read, and we also see the thickness of the rim along its right-hand edge. It stands straight up, "
                 "not leaning and not lying down, and it rests on the ground on its two lowest blades. It has no "
                 "legs, no arms, no wings and no stand."),
        'gear': ("In every figure: it is one wheel with six spokes, six blades and one eye at the hub; it has no legs, "
                 "no arms, no wings, no chains, no flames and no rider, and nothing hangs from it. The bronze is "
                 "blackened and dark, the gold tarnished and warm, the eye a dark grey stone with a gold pupil, never "
                 "white and never pale marble, so that the whole wheel is dark; nothing on it glows and there is no "
                 "magenta and no crimson anywhere on it. No marble floor, no ring of light, no sparks, no dust, no "
                 "flakes and no speed lines are painted. No marks, no signs and no letters on anything."),
        'whole': ("Unless a pose says otherwise, the wheel stands upright on its rim in the three-quarter view of image "
                  "1, its eye open; all six blades, the whole rim and the hub stand whole inside the picture; the eye "
                  "and its gold pupil are painted large enough to be seen from far off."),
    },
    'pieces': [
        P('move', 'the fast roll, its kind\'s gait', [(226, GAIT)],
          B("These three are keys of its fast roll toward the right, so that the keys played in a loop read as a wheel "
            "rolling; the hub stays at the same height in all three, the wheel leans a little forward toward the right "
            "in all three, and the eye stays level and looks ahead to the right in all three while the rim, the spokes "
            "and the blades turn about it:",
            ('move-1', "Roll one: one blade points straight down and bites the ground line under the hub, one points "
                       "straight up; the other four stand evenly between them."),
            ('move-2', "Roll two: the whole rim, its spokes and its blades turned on by a third of the way from one "
                       "blade to the next, in the way a wheel rolling to the right turns; no blade points straight "
                       "down, and the wheel rests on the ground line on the one blade nearest to it."),
            ('move-3', "Roll three: the rim, the spokes and the blades turned on by as much again, two thirds of the "
                       "way from one blade to the next; the wheel rests on the ground line on the blade that comes "
                       "down next.")),
          gait='Run',
          sheetNote="In the keys of the roll the lowest blade touches the ground line and no part of the wheel is under it.",
          pick='three keys of the roll, the rim turned by a third of the way from blade to blade between them, so that the three in a loop turn the wheel on by one blade; the giant has no row of its own in the table of clips (`game-plan/ENEMIES-behaviours.md` l.624). "Tilting into turns" is a lean by code. The card names the rim, the hub eye and the spokes\' glints as painted apart: they are not prepared as layers, so the spin is these keys and the eye that "turns on its own" is painted in the keys that name it.'),
        P('pace', 'the slow roll it rests at', [(226, GAIT)],
          B("These three are keys of its slow roll toward the right, so that the keys played in a loop read as a wheel "
            "rolling slowly; the wheel stands straight up and does not lean, the hub stays at the same height in all "
            "three, and the eye stays level and looks ahead to the right in all three while the rim, the spokes and "
            "the blades turn about it:",
            ('pace-1', "Slow roll one: two blades rest on the ground line together, one just before the hub and one "
                       "just behind it; the other four stand evenly round the rim."),
            ('pace-2', "Slow roll two: the whole rim, its spokes and its blades turned on by a third of the way from "
                       "one blade to the next, in the way a wheel rolling to the right turns; the wheel rests on the "
                       "ground line on the one blade nearest to it."),
            ('pace-3', "Slow roll three: the rim, the spokes and the blades turned on by as much again; one blade "
                       "points almost straight down under the hub.")),
          gait='Walk',
          pick='a slow roll of three keys beside the fast one, since its kind\'s gait is a run and a giant in a rest stands or walks at Walk (the lead, Dec 4, 2026, 6:12 AM MT); the card names no slow roll, so these keys stand on the rule and not on a line of the card.'),
        P('entry', 'the entry', [(227, ENTRY)],
          B("These three are its entry into the fight; the ring of light it rolls through and the sparks are not "
            "painted.",
            ('entry-1', "Entry one, rolling in: the wheel leaning forward toward the right as in its fast roll, one "
                        "blade biting the ground line, the eye shut: the hub's stone lids closed to one dark seam."),
            ('entry-2', "Entry two, spinning in place: the wheel standing straight up, turned a little more toward us "
                        "so that its face is wider, the rim and the blades turned on between two blades, the eye "
                        "still shut."),
            ('entry-3', "Entry three, the eye opens: the wheel standing straight up and still on two blades as in "
                        "image 1, the eye wide open, its gold pupil turned toward the right.")),
          pick='three keys, the card\'s three poses; the sparks are the effects\'.'),
        P('rest', 'the rest between attacks', [(228, REST)],
          B("These three are its rest between attacks; it stands in the same place in all three.",
            ('rest-1', "Rest one, rocking: upright as in image 1 but rocked a little back toward the left on one "
                       "blade, the eye open and looking to the right."),
            ('rest-2', "Rest two, the eye turns: upright and level on two blades, the eye rolled to look back over "
                       "the wheel toward the left, the gold pupil at the left side of the stone."),
            ('rest-3', "Rest three, a slow spin: upright, the rim, the spokes and the blades turned on by half the "
                       "way from one blade to the next, the eye level and looking to the right again.")),
          pick='three keys, the card\'s three poses; the glints and the rock between them are small motion by code.'),
        P('opening', 'the opening pose, spent', [(229, OPENING)],
          B("These two are the same spent pose; it is open and does not guard itself, and it lies in the same place "
            "in both: the wheel lying flat on its side on the ground line, seen from the side and a little from "
            "above, so that it is a wide flat oval with its face and its eye turned up toward us.",
            ('opening-1', "Spent one: lying flat, the eye half shut, the stone lids covering its upper half, the gold "
                          "pupil a dull thin line."),
            ('opening-2', "Spent two: the same wheel lying flat in the same place, the rim, the spokes and the blades "
                          "turned on by half the way from one blade to the next, the eye half shut and its pupil a "
                          "little wider.")),
          pick='two keys of the card\'s one held pose: the slow spin as it lies ("still spinning slowly") and the eye\'s dim pulse, the pupil narrower and wider. The floor is not painted.'),
        P('flinch', 'the flinch', [(230, FLINCH)],
          B("These three are a flinch from a heavy blow; the sparks are not painted.",
            ('flinch-1', "Flinch one, the wobble: knocked aslant, the whole wheel tipped far over toward the left and "
                         "back, resting on one blade, the eye squeezed half shut."),
            ('flinch-2', "Flinch two: tipped the other way, toward the right and toward us, so that its face is "
                         "wider, one blade scraping the ground line, the eye wide."),
            ('flinch-3', "Flinch three: upright and level again on two blades as in image 1, the eye open and "
                         "narrowed on the right.")),
          pick='three keys, the card\'s three poses; the sparks of the second are the effects\'.',
          again={2: "Mind this above all, since the last try got it wrong: the last figure touched the picture's "
                    "right edge. Draw all four figures a little smaller and set them closer together, so that an "
                    "empty band at least half as wide as one figure stays clear between the last figure and the "
                    "picture's right edge and between the first figure and its left edge."}),
        P('cutin-tell', 'the wind-up of the inherited Cut-in', [(232, CUT_TELL)],
          B("These three are the wind-up of a charging roll toward the right; it stays in one place, and each pose is "
            "a clearly different silhouette from the one before; the sparks are not painted.",
            ('cutin-tell-1', "Wind-up one: rocked far back toward the left on its rim, the top of the wheel leaning "
                             "back away from the right, one blade dug into the ground line behind the hub, the eye "
                             "open."),
            ('cutin-tell-2', "Wind-up two, spinning up: still leaning back, the rim, the spokes and the blades turned "
                             "on by half the way from one blade to the next, the lowest blade lifted just clear of "
                             "the ground line, the eye narrowed."),
            ('cutin-tell-3', "Wind-up three, held: the wheel drawn up straight and tall on one blade point, the eye "
                             "wide open and its gold pupil fixed far ahead to the right, a narrow slit.")),
          pick='three keys, the card\'s three poses; the sparks are the effects\'.'),
        P('cutin-strike', 'the strike of the inherited Cut-in, and each roll of Pounce Chain', [(232, CUT_STRIKE), (233, POUNCE_STRIKE)],
          B("These three are the charge itself, one rushing roll toward the right; no trail and no sparks are painted.",
            ('cutin-strike-1', "The drive: the wheel pitched hard forward toward the right, one blade biting deep "
                               "into the ground line behind the hub, the eye fixed ahead."),
            ('cutin-strike-2', "The travel: the wheel leaning forward toward the right at full speed and turned more "
                               "edge-on to us, so that its face is a narrower oval, the rim and blades turned on "
                               "between two blades, the lowest blade just touching the ground line."),
            ('cutin-strike-3', "The skid: the wheel swung round to face us more fully, its face wide, and leaning "
                               "back toward the left against its own speed, two blades dug into the ground line, the "
                               "eye turned to look back toward the left.")),
          pick='three keys, the card\'s three poses ("the behaviours file\'s 3/3/3 set"); the same three are each roll of Pounce Chain, as the card says (l.233: "the Cut-in set"), and the third is the skid entry held between two rolls. The lane is the mark\'s.'),
        P('cutin-recovery', 'the recovery of the inherited Cut-in', [(232, CUT_RECOVERY)],
          B("These three are the recovery after the charge; it is open, and none of the three looks like a wind-up.",
            ('cutin-recovery-1', "Recovery one, skidding sideways: the wheel turned almost full face to us and "
                                 "leaning toward the left, two blades dragging on the ground line, the eye half "
                                 "shut."),
            ('cutin-recovery-2', "Recovery two, tipping: the wheel tipped far over toward us, its face a wide oval "
                                 "tilted up, resting on one blade and close to falling, the eye rolled upward."),
            ('cutin-recovery-3', "Recovery three: upright and level again on two blades as in image 1, the eye open "
                                 "and looking to the right.")),
          pick='three keys, the card\'s three poses.',
          again={2: "Mind this above all, since the last try came back as an empty picture: all four figures are "
                    "painted, large, solid and opaque, in one row.",
                 3: "Mind this above all, since the last try got it wrong: the last figure touched the picture's right "
                    "edge. All four figures are painted, large, solid and opaque, in one row, a little smaller and "
                    "closer together, so that an empty band at least half as wide as one figure stays clear between "
                    "the last figure and the picture's right edge and between the first figure and its left edge."}),
        P('pounce-tell', 'the wind-up of Pounce Chain', [(233, POUNCE_TELL)],
          B("These three are the wind-up of a chain of charging rolls; it stays in one place, and each pose is a "
            "clearly different silhouette from the one before and from the wind-up of its single charge: here the "
            "wheel is turned full face to us, so that its face is a full round; the sparks are not painted.",
            ('pounce-tell-1', "Wind-up one: full face and rocked back toward the left on one blade, the eye open."),
            ('pounce-tell-2', "Wind-up two, spinning up: full face and upright, the rim, the spokes and the blades "
                              "turned on by half the way from one blade to the next, the eye narrowed."),
            ('pounce-tell-3', "Wind-up three, held: full face, lifted on one blade point, the eye opened as wide as "
                              "it goes, the whole stone of the eye a bright burnished gold with a thin dark upright "
                              "pupil.")),
          pick='three keys, the card\'s three poses, turned full face so that the wind-up of the chain is not the wind-up of the one charge. "The eye blazing" is painted as the eye\'s stone gone bright gold: a painted colour, no glow; a glow over it is the effects\'.'),
        P('pounce-recovery', 'the recovery of Pounce Chain', [(233, POUNCE_RECOVERY)],
          B("These three are the recovery after the chain; it is open.",
            ('pounce-recovery-1', "Recovery one, toppling: the wheel fallen half over toward us, leaning at a low "
                                  "slant on two blades and its rim, its face a wide oval tilted up, the eye wide."),
            ('pounce-recovery-2', "Recovery two, flat: lying flat on its side on the ground line, seen from the side "
                                  "and a little from above, a wide flat oval with its face up, the eye half shut."),
            ('pounce-recovery-3', "Recovery three: the same wheel lying flat in the same place, the rim and the "
                                  "blades turned on by half the way from one blade to the next, the eye open and "
                                  "dull, its pupil a wide dark round.")),
          pick='three keys, the card\'s three poses.'),
        P('death', 'the death', [(231, DEATH)],
          B("These three are its death; the dust and the gold flakes are not painted.",
            ('death-1', "Death one, it wobbles and slows: upright but tipped aslant toward the left on one blade, "
                        "the eye half shut and rolled upward."),
            ('death-2', "Death two, fallen: lying flat on its side on the ground line, seen from the side and a "
                        "little from above, a wide flat oval with its face up, the eye shut to a seam."),
            ('death-3', "Death three, the blades crack off: the same wheel lying flat, its rim cracked through in "
                        "two places, all six blades broken off and lying on the ground line close round it, a "
                        "spoke snapped, the eye at the hub open, dull and whole.")),
          pick='three keys of the card\'s four poses: the fourth is "bronze dust and gold flakes, fading, the eye last", the effects\' dust and the code\'s fade over the third key, where the eye lies whole at the hub. The eye fading last by itself would need the eye as a layer of its own, which is not prepared.'),
    ],
}

if __name__ == '__main__':
    plan = prepare(BODY, HERE)
    print(f"{plan['name']}: {len(plan['takes'])} takes prepared, {len(plan['keys'])} keys, {len(plan.get('made', []))} made")
