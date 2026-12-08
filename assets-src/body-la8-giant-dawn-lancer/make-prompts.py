#!/usr/bin/env python3
"""The Giant Dawn Lancer, prepared up to the take: what is its own. Writes passed-in/, original/prompts.json,
prepared.json and RECIPE.md of this folder through src/world/bodies/big/dev/prepare.py. No picture model is called.
Run: python3 assets-src/body-la8-giant-dawn-lancer/make-prompts.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'src', 'world', 'bodies', 'big', 'dev'))
from prepare import prepare, P, B

CARD = 'game-plan/boss-cards/LA8-dawnreach-terrace.md'
GAIT = 'it walks with the lance braced across its chest'
ENTRY = ('Entry: 1, it marches through the ring of light, lance braced across its chest; 2, it stamps to attention; 3, it '
         'lowers the lance to point at the rider')
REST = 'Rest: 1, lance braced across its chest; 2, helm turning; 3, a stamp'
OPENING = 'Opening pose: the lance driven point down in the floor, both hands on the shaft, head bowed against it. Held and breathing'
FLINCH = 'Flinch: 1, the helm rings; 2, a step back; 3, the lance steadied'
DEATH = 'Death: 1, drops the lance; 2, staggers; 3, falls across it; 4, bronze dust and gold flakes, fading'
RAM_TELL = "Tell 3: the lance swung down and couched under the arm; the head lowered behind the helm's wings; a foot scuffed on the marble (held)"
RAM_STRIKE = ("Strike 3 (the behaviours file's 3/3/3 set): the drive off the lead foot; travel, the run with the lance "
              "levelled; the brake at the lane's end")
RAM_RECOVERY = 'Recovery 3: planted skid; head drop; stand'
WALL_TELL = 'Tell 4: it lifts the lance high over its head, point down; levels it along the lane; stamps once; stamps again (held)'
WALL_STRIKE = ("Strike 2: travel, the run with the lance high; impact pose, the lance driven point down into the floor at "
               "the lane's end as the end ring's damage starts")
WALL_RECOVERY = 'Recovery 3: the lance stuck upright in the marble; it heaves at it; it pulls it free, open (`open_bonus_giant`)'

# LAND 8 HAS NO APPROVED SHEET OF ITS BODIES: the approved pictures of the land are the land's own painting, LA8, alone.
# The plan's Round 5 drew this giant (EN38-5, `references/SHEETS-PLAN.md` l.1267), a WORKING picture of the plan that
# Brandon has not seen by itself (`kit/06-ASSETS.md` l.309). So the picture cut and passed first is the clean original
# of EN38-5, the giant itself, and the approved sheet passed for the style is the Keep's EN3, its elites and giants
# (the lead's working value of Dec 6, 2026, 4:50 PM MT, for lands 7 and 8).
# WHERE THE PLAN'S PAINTING AND THE CARD PART, the card is asked: EN38-5 holds a round-shafted spear upright in one
# hand; the card (l.239) says "The lance is never upright while it walks or rests" and braces it across the chest, and
# its Look (l.238) makes it "a squared bronze lance" whose head "is a squared bronze spike as long as the knight".
# Braced across the chest the weapon is clear of both legs, which the earlier lands taught to ask from the first take.
BODY = {
    'id': 'enemy_la8_giant_dawn_lancer', 'name': 'Giant Dawn Lancer', 'land': 8, 'landName': 'Dawnreach Terrace',
    'giantOf': 'Telegraphed Charger',
    'card': {'file': CARD, 'from': 236, 'to': 249, 'head': '## Giant Dawn Lancer (giant of the Telegraphed Charger)'},
    'toDraw': {'line': 238, 'quote': 'Picture: to be drawn'},
    'parent': {'key': 'EN38-5', 'name': 'Giant Dawn Lancer', 'slug': 'dawn-lancer', 'where': 'only', 'seed': (501, 766),
               'sheet': 'references/drafts/round-5/clean/Rouge lite Game - Round 5 EN38-5 - Clean - 1024x1536.webp',
               'blob': '78da5ff81461d95e57b8169372ae464dd0f461be',
               'working': {'round': 'Round 5',
                           'style': 'references/approved/Dusk Knight - Approved - EN3 - Borderland Keep elites and giants - 1672x941.png',
                           'styleBlob': 'b9d5c63e6f706eab3ac0eb7da9473aa999f1e016',
                           'styleIs': 'the elites and giants of its first land',
                           'rule': ('kit/06-ASSETS.md', 309, 'Working: every picture of Rounds 5, 6 and 7'),
                           'use': ('kit/06-ASSETS.md', 313, 'A working picture is what a part is built from')}},
    'gait': {'card': 'Walk', 'rest': 'Walk', 'line': 239, 'quote': GAIT},
    'opening': {'line': 242, 'quote': OPENING,
                'ideaLine': 620, 'ideaQuote': 'the ram dropped across its feet, hands on its knees, head hung'},
    'apart': {'line': 239, 'quote': 'Painted apart: the lance (its own pivot at the hands); the helm wings; the tabard'},
    'counts': [(245, 'Tell 3', 'ram-tell'), (245, 'Strike 3', 'ram-strike'), (245, 'Recovery 3', 'ram-recovery'),
               # the clips of Wall Breaker are named `breaker-` as the code reads them of every giant Charger
               # (src/world/bodies/big/charger.ts); the pieces and the takes keep the names they were booked under
               (248, 'Tell 4', 'breaker-tell'), (248, 'Strike 2', 'breaker-strike'), (248, 'Recovery 3', 'breaker-recovery')],
    'maxFigures': 4,
    # The lead, Dec 6, 2026, 5:21 PM MT: "ONE second take each ... of the Lancer (by the card LA8-dawnreach-terrace.md:
    # a squared bronze lance whose head is a squared spike, ONE gold sun on the tabard, the helms wings swept back
    # past the shoulders, the lance braced across the chest)".
    'lookAgain': {2: "Mind this above all, since the last try got three things wrong. First: the weapon is NOT a spear "
                     "and its shaft is NOT round. It is a jousting lance of bronze made of one thick four-sided beam, "
                     "square in section, with flat faces and long sharp edges, as thick as the lancer's forearm and "
                     "banded with gold; and its head is no leaf-shaped spearhead but a long plain four-sided spike, "
                     "a squared pyramid of bronze that tapers to a point, of one piece with the shaft. Second: the "
                     "tabard carries exactly ONE gold sun, large, on the chest, and nothing below it: no second sun "
                     "and no other emblem. Third: the helm's two bronze wings are long and lie swept back and a "
                     "little down, like a bird's folded wings, their tips reaching behind the head and past the "
                     "shoulders; they do not stand up above the helm. The lance stays braced across the chest in "
                     "both hands as described, its butt clear of the legs, and the whole figure with its lance and "
                     "its wings stands inside the picture with a clear empty margin on every side."},
    # The lead, Dec 6, 2026, 5:58 PM MT, on the kept look (take 2, which paints a second sun low on the tabard): "no new
    # take of the look; when his keys are asked, every call asks ONE sun, on the chest." So `same` and `whole`, the
    # words of a sheet of keys alone, ask it; `who` and `gear` are the look's words too and stand as the looks were asked.
    'words': {
        'who': ("a tall, broad foot lancer in heavy armour of black obsidian plate trimmed and riveted with bronze and "
                "tarnished gold, a closed helm with a narrow dark eye-slit and two bronze wings that sweep back from its "
                "temples past the shoulders, a long dark navy tabard down the front that carries one gold sun with "
                "pointed rays, a broad belt with a round gold buckle, gold-trimmed gauntlets and greaves, and one huge "
                "squared jousting lance of bronze: a thick four-sided shaft that ends in a long four-sided spike."),
        'same': ("the same tall broad build, the same black obsidian plate trimmed with bronze and gold, the same closed "
                 "helm with its dark eye-slit and two swept-back bronze wings, the same dark navy tabard with exactly "
                 "ONE gold sun, large, on the chest, and plain navy cloth below it down to the hem (image 1 shows a "
                 "second, smaller sun lower on the tabard: that second sun is a mistake of image 1 and is painted in "
                 "no pose), the same belt and round gold buckle, the same one huge squared bronze lance and colours"),
        'look': ("It is the same armoured lancer as image 1: tall and broad, in heavy plate of black obsidian trimmed and "
                 "riveted with bronze and tarnished gold, a closed helm with a narrow dark eye-slit and two feathered "
                 "bronze wings at its temples, layered pauldrons, a long dark navy tabard down the front with a gold "
                 "sun on it and a gold-trimmed hem cut in points, a broad belt with a round gold buckle, gold-trimmed "
                 "gauntlets and greaves and armoured boots. In this painting: the helm's two wings are long and sweep "
                 "back past the shoulders; the tabard carries one large gold sun with pointed rays on the chest; and "
                 "its weapon is not the thin spear of image 1 but a huge squared jousting lance of bronze: a thick "
                 "four-sided bronze shaft, banded with gold, that ends in a long, heavy, four-sided bronze spike. "
                 "Unlike image 1 the lance is not held upright: it is braced across the chest in both hands, at a "
                 "slant, the near hand low on the shaft beside the near hip and the far hand higher on the shaft in "
                 "front of the far shoulder, so that the shaft crosses the breastplate above the belt and the spike "
                 "rises up and forward to the right, ending above and ahead of the helm, while the butt of the shaft "
                 "ends just behind the near hip. No part of the lance hangs below the belt or crosses the legs or the "
                 "boots. It stands upright and still, turned toward the right in three-quarter view, both boots flat "
                 "on the ground and set apart, the knees straight, the helm level and looking to the right."),
        'gear': ("In every figure: it is one lancer with two arms and two legs; it carries one lance and nothing else: "
                 "no shield, no sword, no banner, no cloak and no horse. It wears its winged helm in every figure. The "
                 "plate is black and dark grey, the bronze and the gold tarnished and warm, the tabard a dark navy, "
                 "never white and never pale marble, so that the whole figure is dark; nothing on it glows and there "
                 "is no magenta and no crimson anywhere on it. No marble floor, no ring of light, no dust, no flakes, "
                 "no cracks in the ground and no speed lines are painted. No marks, no signs and no letters on "
                 "anything; the sun on the tabard is the only device."),
        'whole': ("Unless a pose says where the lance is, it is braced across the chest in both hands at a slant, its "
                  "spike up and forward to the right, clear of both legs; both wings of the helm, the whole lance from "
                  "butt to point and both boots stand whole inside the picture; the dark eye-slit of the helm and the "
                  "one gold sun on the chest are painted large enough to be seen from far off."),
    },
    'pieces': [
        P('move', 'the walk, the card\'s gait', [(239, GAIT)],
          B("These three are keys of its walk, a heavy measured march with the lance braced across the chest in both "
            "hands in all three, so that the keys played in a loop read as walking; the helm stays at the same height "
            "in all three and the lance does not swing:",
            ('move-1', "Walk one: the near leg stepped forward, its boot flat on the ground line, the far leg back "
                       "with its heel lifting, the tabard's hem swung back."),
            ('move-2', "Walk two, passing: both legs close together under the body, the far boot lifted just off the "
                       "ground line and swinging through, the tabard hanging straight."),
            ('move-3', "Walk three, the opposite step of figure 2: the far leg stepped forward, its boot flat on the "
                       "ground line, the near leg back with its heel lifting, the tabard's hem swung forward.")),
          gait='Walk',
          sheetNote="In the keys of the walk a boot that is off the ground stands only a little above the ground line.",
          pick='three keys of the walk (near step, passing, far step); the giant has no row of its own in the table of clips (`game-plan/ENEMIES-behaviours.md` l.624). The sway of the tabard and the glint of the helm\'s wings between them are small motion by code: the parts the card names as painted apart are not prepared as layers, the lance among them.'),
        P('entry', 'the entry', [(240, ENTRY)],
          B("These three are its entry into the fight; the ring of light it marches through is not painted.",
            ('entry-1', "Entry one, the march: one long marching step toward the right, the near boot far ahead and "
                        "flat on the ground line, the far boot behind on its toe, the lance braced across the chest."),
            ('entry-2', "Entry two, to attention: standing straight and tall with both boots together, the near boot "
                        "just lifted to stamp, the chest out, the lance braced across the chest and drawn in close."),
            ('entry-3', "Entry three: both boots set apart, the lance lowered in both hands until it lies level at "
                        "the height of the belt, in front of the body, its spike pointing straight ahead to the "
                        "right, the helm lowered behind it.")),
          pick='three keys, the card\'s three poses.'),
        P('rest', 'the rest between attacks', [(241, REST)],
          B("These three are its rest between attacks; it stands in the same place in all three, the lance braced "
            "across the chest in all three.",
            ('rest-1', "Rest one: standing upright and still as in image 1."),
            ('rest-2', "Rest two, the helm turning: the same stance with the helm turned back over the near shoulder "
                       "toward the left, so that both of its wings show side by side."),
            ('rest-3', "Rest three, a stamp: the same stance with the near knee lifted and the near boot raised a "
                       "little off the ground line, about to stamp, the helm facing right again.")),
          pick='three keys, the card\'s three poses; the sway of the tabard and the glint of the helm\'s wings between them are small motion by code.',
          again={2: "Mind this above all, since the last try got it wrong: the tabard of every figure carries exactly "
                    "ONE gold sun, on the chest above the belt, and the long panel of the tabard that hangs below the "
                    "belt is plain dark navy cloth with a gold-trimmed hem and nothing painted on it: no second sun, "
                    "no star and no emblem below the belt in any figure, the first figure too."}),
        P('opening', 'the opening pose, winded', [(242, OPENING)],
          B("These two are the same winded, spent pose, breathing in and breathing out; it is open and does not guard "
            "itself, and it stands in the same place in both.",
            ('opening-1', "Winded, breath in: the lance stood upright in front of it with its spike down, the point "
                          "resting on the ground line, both hands gripping the shaft one above the other at the "
                          "height of the chest, the body sagging forward on bent knees, the helm bowed with its brow "
                          "against the shaft, the shoulders raised."),
            ('opening-2', "Winded, breath out: the same pose with the shoulders dropped and the knees bent deeper, "
                          "the helm sunk lower along the shaft, the wings of the helm drooping forward.")),
          pick='two keys of the card\'s one held pose: the breath in and the breath out ("Held and breathing"). The floor is not painted, so the lance\'s point rests on the ground line: that it is driven into the marble is the effects\' crack or is not shown.'),
        P('flinch', 'the flinch', [(243, FLINCH)],
          B("These three are a flinch from a heavy blow.",
            ('flinch-1', "Flinch one, the helm rings: the helm knocked hard to one side and tilted, the shoulders "
                         "jolted, the lance knocked out of line, its spike swung high."),
            ('flinch-2', "Flinch two, a step back: the near boot stepped back behind the body, the body leaning "
                         "back, the lance held out in front in both hands, level at the chest."),
            ('flinch-3', "Flinch three: both boots set again, the lance braced across the chest once more, the helm "
                         "straight.")),
          pick='three keys, the card\'s three poses.',
          again={2: "Mind this above all, since the last try got it wrong: the point of the lance in the last figure "
                    "touched the picture's right edge. Draw all four figures a little smaller and set them closer "
                    "together, so that an empty band at least as wide as one figure's body stays clear between the "
                    "last lance point and the picture's right edge and between the first figure and its left edge.",
                 3: "Mind this above all, since the last two tries got it wrong. First: the tabard of every figure carries "
                    "exactly ONE gold sun, on the chest above the belt, and the long panel of the tabard that hangs "
                    "below the belt is plain dark navy cloth with a gold-trimmed hem and nothing painted on it: no "
                    "second sun, no star and no emblem below the belt in any figure, the first figure too. Second: draw "
                    "all four figures a little smaller and set them closer together, so that an empty band at least as "
                    "wide as one figure's body stays clear between the last lance point and the picture's right edge."}),
        P('ram-tell', 'the wind-up of the inherited Ram', [(245, RAM_TELL)],
          B("These three are the wind-up of a charge with the lance toward the right; it stays in one place, and each "
            "pose is a clearly different silhouette from the one before.",
            ('ram-tell-1', "Wind-up one: the lance swung down from the chest and couched under the near arm, level "
                           "at the height of the ribs, its spike pointing straight ahead to the right and its butt "
                           "behind the near elbow, the far hand steadying the shaft in front."),
            ('ram-tell-2', "Wind-up two: the lance still couched and level, the head lowered so far that the helm's "
                           "two wings stand up over the shoulders and the eye-slit looks along the shaft, the back "
                           "rounded."),
            ('ram-tell-3', "Wind-up three, held: the same low couched stance with the body leaning forward over the "
                           "bent front leg and the back boot drawn back along the ground line, its toe scraping, "
                           "like a bull about to charge.")),
          pick='three keys, the card\'s three poses.'),
        P('ram-strike', 'the strike of the inherited Ram', [(245, RAM_STRIKE)],
          B("These three are the charge itself, toward the right, the lance couched under the near arm and level in "
            "all three; no trail is painted.",
            ('ram-strike-1', "The drive: launched forward off the front boot, which still presses the ground line, "
                             "the back leg swinging through, the body pitched far forward behind the lance."),
            ('ram-strike-2', "The travel: at a full run, one boot on the ground line and the other kicked up high "
                             "behind, the body low and level behind the lance, the helm's wings and the tabard "
                             "streaming back."),
            ('ram-strike-3', "The brake: both boots thrust out ahead and dug into the ground line, the body thrown "
                             "back against its own speed, the lance still level and reaching far ahead.")),
          pick='three keys, the card\'s three poses ("the behaviours file\'s 3/3/3 set"); the lane is the mark\'s.',
          again={2: "Mind this above all, since the last try got it wrong: the tabard of every figure carries exactly "
                    "ONE gold sun, on the chest above the belt, and the long panel of the tabard that hangs below the "
                    "belt is plain dark navy cloth with a gold-trimmed hem and nothing painted on it: no second sun, "
                    "no star and no emblem below the belt in any figure, the first figure too."}),
        P('ram-recovery', 'the recovery of the inherited Ram', [(245, RAM_RECOVERY)],
          B("These three are the recovery after the charge; it is open, and none of the three looks like a wind-up.",
            ('ram-recovery-1', "Recovery one, the planted skid: stopped on wide-set bent legs, the lance's spike "
                               "dropped so that its point rests on the ground line ahead, the body bent over the "
                               "shaft."),
            ('ram-recovery-2', "Recovery two, the head drop: the same wide stance with the helm hung low between "
                               "the shoulders, the lance sagging in slack hands, its point on the ground line."),
            ('ram-recovery-3', "Recovery three: standing upright again, the lance lifted and braced across the "
                               "chest as in image 1.")),
          pick='three keys, the card\'s three poses.',
          again={2: "Mind this above all, since the last try got it wrong: the tabard of every figure carries exactly "
                    "ONE gold sun, on the chest above the belt, and the long panel of the tabard that hangs below the "
                    "belt is plain dark navy cloth with a gold-trimmed hem and nothing painted on it: no second sun, "
                    "no star and no emblem below the belt in any figure, the first figure too."}),
        P('wall-tell-a', 'the wind-up of Wall Breaker, its first two keys', [(248, WALL_TELL)],
          B("These two are the first half of the wind-up of a great charge that ends in a downward stab; it stays in "
            "one place, and each is a clearly different silhouette from the other and from the wind-up of its plain "
            "charge: the lance is never couched under the arm.",
            ('breaker-tell-1', "Wind-up one: the lance lifted high over the head in both hands at full stretch and "
                            "turned over, so that it hangs at a slant above the helm with its spike pointing down "
                            "and forward to the right, the body drawn up tall."),
            ('breaker-tell-2', "Wind-up two: the lance held level high above the helm in both raised hands, its spike "
                            "pointing straight ahead to the right, the body upright.")),
          pick='the card\'s four poses on two sheets of two keys (a sheet holds at most four figures with the reference pose; the lance is long).'),
        P('wall-tell-b', 'the wind-up of Wall Breaker, its last two keys', [(248, WALL_TELL)],
          B("These two are the second half of the wind-up of its great charge; it stays in one place, and the lance "
            "is held level high above the helm in both raised hands in both, its spike pointing straight ahead to the "
            "right.",
            ('breaker-tell-3', "Wind-up three, the first stamp: the near knee lifted high and the near boot raised well "
                            "off the ground line, about to stamp."),
            ('breaker-tell-4', "Wind-up four, held, the second stamp: the near boot planted and the far knee lifted "
                            "high with the far boot raised, the body leaning forward to the right.")),
          pick='the last two of the card\'s four poses, the two stamps.'),
        P('wall-strike', 'the strike of Wall Breaker', [(248, WALL_STRIKE)],
          B("These two are the great charge and its end, toward the right; no trail, no ring, no cracks and no dust "
            "are painted.",
            ('breaker-strike-1', "The travel: at a full run, one boot on the ground line and the other kicked up "
                              "behind, the lance carried level high above the helm in both raised hands, the "
                              "helm's wings and the tabard streaming back."),
            ('breaker-strike-2', "The impact: stopped with both boots wide on the ground line and the knees bent deep, "
                              "the lance driven straight down in front of the body in both hands, upright with "
                              "its spike down and its point on the ground line, the body's whole weight bent over "
                              "it.")),
          pick='two keys, the card\'s two poses; the lane and the end ring are the marks\'. The floor is not painted, so the lance\'s point stands on the ground line.'),
        P('wall-recovery', 'the recovery of Wall Breaker', [(248, WALL_RECOVERY)],
          B("These three are the recovery after the stab; it is open, and the lance stands upright in the same place "
            "in all three, its spike down and its point on the ground line.",
            ('breaker-recovery-1', "Recovery one, stuck: standing upright behind the upright lance, both hands on the "
                                "shaft at the height of the chest, the helm tipped down to look at where it "
                                "stands."),
            ('breaker-recovery-2', "Recovery two, the heave: leaning far back away from the lance on straight arms, "
                                "both boots braced close to its foot, pulling, the helm thrown back."),
            ('breaker-recovery-3', "Recovery three, pulled free: staggered one step back toward the left with the "
                                "lance come away in both hands, held at a slant in front of the body with its "
                                "spike low and just off the ground line, the body off balance and open.")),
          pick='three keys, the card\'s three poses.'),
        P('death', 'the death', [(244, DEATH)],
          B("These three are its death; the dust and the gold flakes are not painted.",
            ('death-1', "Death one, the lance drops: standing with the knees buckling and both arms fallen open, the "
                        "lance fallen from its hands and lying flat along the ground line in front of the boots, "
                        "the helm sunk on the chest."),
            ('death-2', "Death two, the stagger: lurching forward toward the right on one bent leg, the other leg "
                        "trailing, the arms hanging, the body pitched over the lance on the ground line."),
            ('death-3', "Death three, fallen: lying face down along the ground line across its lance, flat and "
                        "low, the limbs slack, the helm turned to one side with one wing standing up, the lance "
                        "showing under the body at both ends.")),
          pick='three keys of the card\'s four poses: the fourth is "bronze dust and gold flakes, fading", the effects\' dust and the code\'s fade over the third key.'),
    ],
}

if __name__ == '__main__':
    plan = prepare(BODY, HERE)
    print(f"{plan['name']}: {len(plan['takes'])} takes prepared, {len(plan['keys'])} keys, {len(plan.get('made', []))} made")
