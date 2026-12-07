#!/usr/bin/env python3
"""The Giant Marble Acolyte, prepared up to the take: what is its own. Writes passed-in/, original/prompts.json,
prepared.json and RECIPE.md of this folder through src/world/bodies/big/dev/prepare.py. No picture model is called.
Run: python3 assets-src/body-la8-giant-marble-acolyte/make-prompts.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'src', 'world', 'bodies', 'big', 'dev'))
from prepare import prepare, P, B

CARD = 'game-plan/boss-cards/LA8-dawnreach-terrace.md'
GAIT = 'a slow processional walker, sword always upright. Walks at the rider'
ENTRY = 'Entry: 1, it steps through the ring of light; 2, it raises the sword to its face in a salute; 3, it lowers the sword to its chest'
REST = 'Rest: 1, sword upright; 2, head bowed; 3, head raised to the rider'
OPENING = "Opening pose: it kneels with the sword's point on the floor and both hands on the pommel, hood bowed. Held and breathing"
FLINCH = 'Flinch: 1, the hood snaps back; 2, a step back; 3, the sword upright again'
DEATH = 'Death: 1, the sword drops; 2, it kneels; 3, it cracks down the middle; 4, slate dust and gold flakes, fading'
HOOK_TELL = 'Tell 3: the sword drawn from upright down to the hip; the free hand raised in blessing; weight on the back foot (held)'
HOOK_STRIKE = ("Strike 3 (the behaviours file's 3/3/3 set): the sword snapped out from the hip; the hooking cut through the fan as "
               "the damage starts; the sword drawn through past the far edge")
HOOK_RECOVERY = 'Recovery 3: sword low; a step forward; sword upright at the chest'
CRY_TELL = 'Tell 3: it raises the sword overhead; strikes the flat on its hood; holds it high, singing (held)'
CRY_STRIKE = 'Strike 1: a deep chanted note as the band starts'
CRY_RECOVERY = 'Recovery 3: lowers the sword; bows; walks on'

# LAND 8 HAS NO APPROVED SHEET OF ITS BODIES: the approved pictures of the land are the land's own painting, LA8, alone.
# The plan's Round 5 drew this giant (EN38-3, `references/SHEETS-PLAN.md` l.1265), a WORKING picture of the plan that
# Brandon has not seen by itself (`kit/06-ASSETS.md` l.309). So the picture cut and passed first is the clean original
# of EN38-3, the giant itself, and the approved sheet passed for the style is the Keep's EN3, its elites and giants
# (the lead's working value of Dec 6, 2026, 4:50 PM MT, for lands 7 and 8).
# What the earlier lands taught is asked from the first take: the weapon carried clear of both legs, a standing
# reference pose and a clear margin all round.
BODY = {
    'id': 'enemy_la8_giant_marble_acolyte', 'name': 'Giant Marble Acolyte', 'land': 8, 'landName': 'Dawnreach Terrace',
    'giantOf': 'Swarmer',
    'card': {'file': CARD, 'from': 209, 'to': 221, 'head': '## Giant Marble Acolyte (giant of the Swarmer)'},
    'toDraw': {'line': 211, 'quote': 'Picture: to be drawn'},
    'parent': {'key': 'EN38-3', 'name': 'Giant Marble Acolyte', 'slug': 'marble-acolyte', 'where': 'only', 'seed': (523, 719),
               'sheet': 'references/drafts/round-5/clean/Rouge lite Game - Round 5 EN38-3 - Clean - 1024x1536.webp',
               'blob': '94f90ef4b7522d426d5c87e0f29e49f4e923af66',
               'working': {'round': 'Round 5',
                           'style': 'references/approved/Dusk Knight - Approved - EN3 - Borderland Keep elites and giants - 1672x941.png',
                           'styleBlob': 'b9d5c63e6f706eab3ac0eb7da9473aa999f1e016',
                           'styleIs': 'the elites and giants of its first land',
                           'rule': ('kit/06-ASSETS.md', 309, 'Working: every picture of Rounds 5, 6 and 7'),
                           'use': ('kit/06-ASSETS.md', 313, 'A working picture is what a part is built from')}},
    'gait': {'card': 'Walk', 'rest': 'Walk', 'line': 212, 'quote': 'Walks at the rider'},
    'opening': {'line': 215, 'quote': OPENING,
                'ideaLine': 618, 'ideaQuote': 'leans on its cleaver, snout down, sides heaving, shield dragging'},
    'apart': {'line': 212, 'quote': 'Painted apart: the sword arm; the hood (tilts and eases); the robe hem'},
    'counts': [(218, 'Tell 3', 'hook-tell'), (218, 'Strike 3', 'hook-strike'), (218, 'Recovery 3', 'hook-recovery'),
               (219, 'Tell 3', 'cry-tell'), (219, 'Strike 1', 'cry-strike'), (219, 'Recovery 3', 'cry-recovery')],
    'maxFigures': 4,
    # The lead, Dec 6, 2026, 5:21 PM MT: "ONE second take each of the Acolyte (the hood clear of the canvas edge, the
    # blank face of the card)".
    'lookAgain': {2: "Mind this above all, since the last try got it wrong. First: the peak of the hood touched the top "
                     "edge of the picture. Paint the whole figure a little smaller, so that a clear empty margin "
                     "stands above the peak of the hood, under both boots and on both sides. Second: the last try "
                     "painted a visor inside the hood, a plate with one upright slit. There is no visor, no helmet "
                     "and no plate. Inside the hood is the BLANK face of an unfinished statue: one smooth, rounded "
                     "oval of plain dark slate with nothing on it at all, no slit, no eyes, no nose, no mouth and no "
                     "gold (leave out the two narrow slits asked above); the hood's shadow lies across its brow."},
    'words': {
        'who': ("a tall, heavy votive statue come to life, carved of dark slate and wrapped in a deep-hooded robe of dark "
                "navy stone cloth trimmed with bands of gilded bronze and veined with thin gold cracks, with a blank dark "
                "slate face deep inside the hood, squared pauldrons of slate edged in gold, a tabard panel down the front "
                "set with gold lozenges, a hem carved like stone, heavy slate boots capped in gold, and one notched "
                "bronze short-sword, its notches filled with gold, held upright at its chest."),
        'same': ("the same tall heavy statue of dark slate, the same deep navy hood with the blank slate face inside, the "
                 "same navy stone robe with its gilded bronze bands and thin gold cracks, the same squared gold-edged "
                 "pauldrons, the same carved hem and gold-capped slate boots, the same one notched bronze short-sword and "
                 "colours"),
        'look': ("It is the same hooded statue as image 1: tall and heavy, carved of dark slate, in a deep-hooded robe of "
                 "dark navy stone cloth with broad bands of gilded bronze along every edge and thin gold cracks running "
                 "through the cloth, squared slate pauldrons edged in gold, a tabard panel down the front set with gold "
                 "lozenges, slate hands, heavy slate boots capped in gold, and a broad notched bronze short-sword. In "
                 "this painting: the hood is deep, and inside it is a blank, smooth face of dark slate with no mouth and "
                 "no nose, only two narrow slits that hold a dull gold; the robe's hem is carved stone, stiff and "
                 "square-cut, standing a little off the ground so that both boots show whole; the notches along the "
                 "sword's edges are filled with gold. As in image 1 it stands upright and still, both boots flat on the "
                 "ground and set a little apart, and it holds the sword upright at its chest, point up, the grip in "
                 "both hands in front of the breastbone, the whole blade standing in front of the chest and the hood's "
                 "chin; no part of the sword hangs below the belt or crosses the legs. Unlike image 1 its body and its "
                 "hood are turned clearly toward the right, in three-quarter view, so that the near shoulder is toward "
                 "us and the opening of the hood looks to the right."),
        'gear': ("In every figure: it is one statue with two arms and two legs; it carries one short-sword and nothing "
                 "else: no shield, no staff, no book, no censer, no wings and no rider. It wears its hood up in every "
                 "figure. The slate is a dark blue-grey, the robe a dark navy, the bronze and the gold tarnished and "
                 "warm, never white and never pale marble, so that the whole figure is dark; nothing on it glows and "
                 "there is no magenta and no crimson anywhere on it. No marble floor, no ring of light, no dust, no "
                 "flakes and no rays are painted. No marks, no signs and no letters on anything."),
        'whole': ("Unless a pose says where the sword is, it is held upright at the chest in both hands, point up, clear "
                  "of both legs; the peak of the hood, both pauldrons, the whole sword and both boots stand whole "
                  "inside the picture; the two dull gold slits of the face are painted large enough to be seen from "
                  "far off."),
    },
    'pieces': [
        P('move', 'the walk, the card\'s gait', [(212, GAIT)],
          B("These three are keys of its walk, a slow processional march with the sword held upright at the chest in "
            "all three, so that the keys played in a loop read as walking; the hood stays at the same height in all "
            "three and the body stays upright:",
            ('move-1', "Walk one: the near leg stepped forward under the robe, its boot flat on the ground line, the far "
                       "leg back with its heel lifting, the robe's stiff hem swung back on the far side."),
            ('move-2', "Walk two, passing: both legs close together under the body, the far boot lifted just off the "
                       "ground line and swinging through, the hem hanging straight."),
            ('move-3', "Walk three, the opposite step of figure 2: the far leg stepped forward, its boot flat on the "
                       "ground line, the near leg back with its heel lifting, the hem swung back on the near side.")),
          gait='Walk',
          sheetNote="In the keys of the walk a boot that is off the ground stands only a little above the ground line.",
          pick='three keys of the walk (near step, passing, far step); the giant has no row of its own in the table of clips (`game-plan/ENEMIES-behaviours.md` l.624). The tilt of the hood and the sway of the hem between them are small motion by code: the parts the card names as painted apart are not prepared as layers. The file it enters in under the land\'s rule reuses these keys and the entry\'s (the card, l.220).'),
        P('entry', 'the entry', [(213, ENTRY)],
          B("These three are its entry into the fight; the ring of light it steps through is not painted.",
            ('entry-1', "Entry one, the step: one long step forward toward the right, the near boot far ahead and flat on "
                        "the ground line, the far boot behind on its toe, the body leaning a little forward, the sword "
                        "upright at the chest."),
            ('entry-2', "Entry two, the salute: standing straight with both boots together, the sword raised upright in "
                        "front of the hood so that its blade stands before the blank face and its point above the "
                        "hood's peak, both elbows lifted."),
            ('entry-3', "Entry three: the sword lowered again to the stance of image 1, upright at the chest, the hood "
                        "turned a little more toward us.")),
          pick='three keys, the card\'s three poses.'),
        P('rest', 'the rest between attacks', [(214, REST)],
          B("These three are its rest between attacks; it stands in the same place in all three, the sword upright at "
            "the chest in all three.",
            ('rest-1', "Rest one: standing upright and still as in image 1, the hood level."),
            ('rest-2', "Rest two, head bowed: the same stance with the hood bowed deep, its peak tipped forward over "
                       "the sword's point, the face hidden in shadow."),
            ('rest-3', "Rest three, head raised: the same stance with the hood lifted and tipped back, the blank slate "
                       "face and its two gold slits showing whole, looking up and ahead toward the right.")),
          pick='three keys, the card\'s three poses; the sway of the hem and the glint of the gold between them are small motion by code.'),
        P('opening', 'the opening pose, winded', [(215, OPENING)],
          B("These two are the same spent pose, breathing in and breathing out; it is open and does not guard itself, "
            "and it kneels in the same place in both.",
            ('opening-1', "Spent, breath in: kneeling on the near knee with the far boot flat on the ground line, the "
                          "sword stood on its point on the ground line in front of it and both hands laid one over the "
                          "other on the pommel, the hood bowed over the hands, the shoulders raised."),
            ('opening-2', "Spent, breath out: the same pose with the shoulders dropped and the back rounded, the hood "
                          "sunk lower until its peak rests against the sword's pommel.")),
          pick='two keys of the card\'s one held pose: the breath in and the breath out ("Held and breathing"). The floor is not painted.'),
        P('flinch', 'the flinch', [(216, FLINCH)],
          B("These three are a flinch from a heavy blow.",
            ('flinch-1', "Flinch one, the hood snaps back: the head thrown back so that the hood falls open and back off "
                         "the brow and the whole blank slate face shows, the shoulders jolted, the sword knocked aslant "
                         "across the chest."),
            ('flinch-2', "Flinch two, a step back: the near boot stepped back behind the body, the body leaning back, "
                         "the sword still aslant in front of the chest, the hood settling forward."),
            ('flinch-3', "Flinch three: both boots set again, the sword brought upright at the chest once more, the "
                         "hood level.")),
          pick='three keys, the card\'s three poses.'),
        P('hook-tell', 'the wind-up of the inherited Hook', [(218, HOOK_TELL)],
          B("These three are the wind-up of a hooking sword cut toward the right; it stays in one place, and each pose "
            "is a clearly different silhouette from the one before.",
            ('hook-tell-1', "Wind-up one: the sword drawn down from the chest in the near hand alone until its grip is "
                            "at the near hip and its blade points back and down behind the body, the far hand opening "
                            "at the chest."),
            ('hook-tell-2', "Wind-up two: the sword still back at the near hip, the far hand raised high in front of "
                            "the hood, palm forward and two fingers lifted, in a blessing."),
            ('hook-tell-3', "Wind-up three, held: the weight sunk onto the bent back leg with the front leg stretched "
                            "out ahead, the far hand still raised in blessing, the sword drawn back as far as it goes "
                            "behind the near hip, the hood lowered and fixed ahead.")),
          pick='three keys, the card\'s three poses.',
          # The lead, Dec 6, 2026, 6:51 PM MT: "in the three keys of hook-tell the sword is long and notched, a
          # different blade from the short plain one of every other key; one remake of that sheet asking the blade of
          # the kept look, at most two takes".
          again={2: "Mind this above all, since the last try got it wrong: the sword. In figures 2, 3 and 4 the last "
                    "try painted a long narrow blade with a row of notches along it, a different sword from image 1. "
                    "In every figure the sword is exactly the short-sword of image 1 and of figure 1, the same size "
                    "and the same shape: a SHORT, BROAD blade of plain bronze, no longer than the statue's forearm "
                    "and hand together and as wide as its wrist, with two straight smooth edges, a short point and "
                    "ONE small round bite out of one edge beside the guard; where the words above say notched they "
                    "mean that one bite and no other. Never a longer blade, never a narrower one, never a saw edge "
                    "and never a row of notches. Drawn back at the hip in figures 2, 3 and 4 it is that same short "
                    "broad blade, seen whole, its point no farther from the hand than in figure 1."}),
        P('hook-strike', 'the strike of the inherited Hook', [(218, HOOK_STRIKE)],
          B("These three are the hooking cut itself, a level sweep from the hip round to the front, toward the right; no "
            "trail of the blade is painted.",
            ('hook-strike-1', "The snap: the sword whipped forward from the near hip, its blade level and pointing "
                              "forward toward the right at the height of the belt, the weight coming onto the front "
                              "leg, the far hand dropped."),
            ('hook-strike-2', "The cut: the near arm stretched out straight ahead, the blade swept round level in "
                              "front of the body with its edge leading, the body leaning forward over the front knee, "
                              "the robe's sleeve flung out."),
            ('hook-strike-3', "The draw: the sword pulled through and across in front of the body to the far side, its "
                              "blade now beyond the far hip, the near arm crossed over the chest, the shoulders "
                              "twisted.")),
          pick='three keys, the card\'s three poses ("the behaviours file\'s 3/3/3 set"); the fan is the mark\'s and the swing trail the effects\'.'),
        P('hook-recovery', 'the recovery of the inherited Hook', [(218, HOOK_RECOVERY)],
          B("These three are the recovery after the cut; it is open, and none of the three looks like a wind-up.",
            ('hook-recovery-1', "Recovery one: bent a little forward, the sword hanging low beside the near boot with "
                                "its point resting on the ground line, the hood down."),
            ('hook-recovery-2', "Recovery two: one slow step forward, the sword lifted off the ground line to the "
                                "height of the near knee, the body straightening."),
            ('hook-recovery-3', "Recovery three: upright again, the sword upright at the chest in both hands, as in "
                                "image 1.")),
          pick='three keys, the card\'s three poses.'),
        P('cry-tell', 'the wind-up of Warcry Rally', [(219, CRY_TELL)],
          B("These three are the wind-up of a chanted call; it stays in one place, and each pose is a clearly different "
            "silhouette from the one before and from the wind-up of its hooking cut: the sword is never at the hip.",
            ('cry-tell-1', "Wind-up one: the sword raised straight overhead in both hands, point up, the arms at full "
                           "stretch, the hood tipped back to look up at it."),
            ('cry-tell-2', "Wind-up two: the sword brought down flat on top of its own hood, the flat of the blade "
                           "lying level across the hood's crown in both hands, the head ducked under the knock."),
            ('cry-tell-3', "Wind-up three, held: the sword thrust high overhead again in the near hand alone, point "
                           "up, the far arm spread wide and low with the palm open, the hood thrown back and the chest "
                           "pushed out, singing.")),
          pick='three keys, the card\'s three poses.',
          again={2: "Mind this above all, since the last try got it wrong: there is ONE short-sword in every figure "
                    "and never two. In figure 3 the only sword is the one laid flat across the top of the hood in "
                    "both hands; nothing is held at the chest and no second sword stands in front of the body."}),
        P('cry-strike', 'the strike of Warcry Rally', [(219, CRY_STRIKE)],
          B("This one is the chanted note itself; no sound lines and no ring are painted.",
            ('cry-strike-1', "The note: standing at its full height with both arms spread wide to the sides, the sword "
                             "held out level in the near hand, the hood tipped far back so that the blank face looks "
                             "up, the chest full.")),
          pick='one key, the card\'s one pose; the ring and the six entry marks are the marks\'.'),
        P('cry-recovery', 'the recovery of Warcry Rally', [(219, CRY_RECOVERY)],
          B("These three are the recovery after the call; it is open.",
            ('cry-recovery-1', "Recovery one: the sword being lowered, held level in front of the belt in both hands, "
                               "the hood coming forward."),
            ('cry-recovery-2', "Recovery two, the bow: bent deep forward from the hips with the hood bowed toward the "
                               "right, the sword upright at the chest."),
            ('cry-recovery-3', "Recovery three, walking on: upright with the near leg stepped forward as in a walk, "
                               "the sword upright at the chest.")),
          pick='three keys, the card\'s three poses.'),
        P('death', 'the death', [(217, DEATH)],
          B("These three are its death; the dust and the gold flakes are not painted.",
            ('death-1', "Death one, the sword drops: standing with the arms fallen open and the hands empty, the sword "
                        "fallen and lying flat on the ground line in front of the boots, the hood sunk on the chest."),
            ('death-2', "Death two, it kneels: down on both knees on the ground line, the body upright but slumping, "
                        "the arms hanging, the hood bowed, the sword on the ground line before it."),
            ('death-3', "Death three, cracked: still kneeling, split down the middle from the hood's peak to the "
                        "knees by one wide dark jagged crack, the two halves leaning a little apart and lower, broken "
                        "edges of slate showing in the crack, the sword on the ground line before it.")),
          pick='three keys of the card\'s four poses: the fourth is "slate dust and gold flakes, fading", the effects\' dust and the code\'s fade over the third key.'),
    ],
}

if __name__ == '__main__':
    plan = prepare(BODY, HERE)
    print(f"{plan['name']}: {len(plan['takes'])} takes prepared, {len(plan['keys'])} keys, {len(plan.get('made', []))} made")
