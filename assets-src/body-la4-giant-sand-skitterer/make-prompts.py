#!/usr/bin/env python3
"""The Giant Sand Skitterer, prepared up to the take: what is its own. Writes passed-in/, original/prompts.json,
prepared.json and RECIPE.md of this folder through src/world/bodies/big/dev/prepare.py. No picture model is called.
Run: python3 assets-src/body-la4-giant-sand-skitterer/make-prompts.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'src', 'world', 'bodies', 'big', 'dev'))
from prepare import prepare, P, B

CARD = 'game-plan/boss-cards/LA4-scorched-wastes.md'
OPENING = 'Opening pose (held, and what breathes): 2 poses held and breathing'
DEATH = ('1: 0.12 s hitstop freeze with a dust ring. 2: gold shell ridge cracks down the centre. 3: antennae snap limp onto the '
         'floor. 4: giant scarab tips onto its side, legs curling tight. 5: shell plates flatten into sand-covered shards. 6: '
         'shards fade into desert grit over 1.0 s')

BODY = {
    'id': 'enemy_la4_giant_sand_skitterer', 'name': 'Giant Sand Skitterer', 'land': 4, 'landName': 'Scorched Wastes',
    'giantOf': 'Swarmer',
    'card': {'file': CARD, 'from': 201, 'to': 218},
    'parent': {'key': 'EN16-1', 'name': 'Sand Skitterer', 'slug': 'sand-skitterer', 'where': 'top left', 'seed': (268, 289),
               'sheet': 'references/approved/Dusk Knight - Approved - EN16 - Scorched Wastes regular enemies 1 to 5 - 1672x941.png',
               'blob': '1cc3b9c4c7d559466542f218fc7104378f2f1ce3'},
    'gait': {'card': 'Walk', 'rest': 'Walk', 'line': 204,
             'quote': 'Travels at Walk with a rapid, clattering six-legged scuttle straight toward the knight, antennae sweeping ahead'},
    'opening': {'line': 208, 'quote': OPENING,
                'ideaLine': 618, 'ideaQuote': 'leans on its cleaver, snout down, sides heaving, shield dragging'},
    'apart': {'line': 205, 'quote': 'Painted apart: Twin gold-edged pincer mandibles'},
    'toDraw': {'line': 203, 'quote': 'Giant 2.5x painting to be drawn separately (never bitmap-scaled)'},
    'counts': [(206, '3 poses', 'entry'), (207, '2 poses', 'rest'), (208, '2 poses', 'opening'), (209, '2 poses', 'flinch'),
               (210, '6 poses', 'death'), (212, 'Tell (3 poses)', 'hook-tell'), (212, 'Strike (1 impact pose', 'hook-strike'),
               (212, 'Recovery (3 poses', 'hook-recovery'), (216, 'Tell (3 poses)', 'cry-tell'),
               (216, 'Strike (1 impact pose', 'cry-strike'), (216, 'Recovery (3 poses', 'cry-recovery')],
    'maxFigures': 4,
    'words': {
        'who': ("a huge desert scarab beetle, heavy, broad and low-slung, with a glossy dark cobalt-blue domed shell of two "
                "wing-cases trimmed with burnished gold ridges, one ridge down the middle and gold bands across, heavy notched "
                "gold-edged shell plates behind the head, six jointed blue-black legs with gold joints and pointed claws, two "
                "long curved antennae that arch forward, a pair of scarred gold-edged pincer mandibles at the front of the "
                "head, and small bright eyes."),
        'same': ("the same cobalt-blue shell with its gold ridges, the same six blue-black legs, the same two long curved "
                 "antennae, the same pair of gold-edged pincer mandibles and colours"),
        'look': ("It is the same scarab grown huge, heavy and low-slung: a glossy dark cobalt-blue domed shell of two "
                 "wing-cases trimmed with burnished gold ridges, one down the middle and bands across, with heavier, notched "
                 "gold shell plates behind the head, six jointed blue-black legs with gold joints and pointed claws, set "
                 "wide, two long curved antennae arching forward, a pair of scarred gold-edged pincer mandibles, half open, "
                 "and small bright eyes. It stands low on all six legs, in the pose of image 1."),
        'gear': ("In every figure: it is one beetle with six legs, two antennae and one pair of mandibles, no more and no "
                 "fewer, unless the pose hides one behind the body; it has no wings in sight unless the pose says the "
                 "wing-cases part, no stinger, no tail and no rider. Nothing on it glows. No sand, no dust and no steam are "
                 "painted. Its colours are cobalt blue, blue-black and burnished gold; there is no magenta and no crimson "
                 "anywhere on it. No marks, no signs and no letters on anything."),
        # the painter's judgement on the reference ground (proof/, the lead's order of Dec 4, 2026, 3:53 PM MT): its dark
        # legs and antennae are what carries it on its own sand, so no sheet may thin them
        'whole': ("Its six legs and its two antennae are as thick and as dark as in image 1 in every pose, never thinner, "
                  "and where the pose allows each leg stands clear of the others; the gold shell plates behind the head "
                  "carry a few large notches, as in image 1."),
    },
    'pieces': [
        P('move', 'the scuttle, the card\'s gait', [(204, 'Travels at Walk with a rapid, clattering six-legged scuttle straight toward the knight, antennae sweeping ahead')],
          B("These three are keys of its scuttle, a quick six-legged walk in which three legs step while three stand, so "
            "that the keys played in a loop read as scuttling; the shell stays level and at the same height in all three, "
            "the antennae reaching ahead:",
            ('move-1', "Scuttle one: the front and the rear leg of the side nearer the viewer are reached forward, and the "
                       "middle leg of that side is pushed back; all the claws on the ground line."),
            ('move-2', "Scuttle two, between: every leg of the near side close to straight down under the edge of the "
                       "shell, the front and the rear one lifted just off the ground line, the antennae swept a little "
                       "apart."),
            ('move-3', "Scuttle three, the opposite of figure 2: the middle leg of the near side is reached forward, and "
                       "the front and the rear leg of that side are pushed back; all the claws on the ground line.")),
          gait='Walk',
          pick='three keys of the scuttle on a sheet of four figures (the body is broad); played move-1, move-2, move-3, move-2. The giant has no row of its own in the table of clips (`game-plan/ENEMIES-behaviours.md` l.624).'),
        P('entry', 'the entry', [(206, '3 poses. 1: long curved antennae and snapping mandibles burst through the sand wall. 2: broad cobalt-and-gold shell scrambles onto the arena floor. 3: halts wide-legged, mandibles clacking loud toward the knight')],
          B("These three are its entry into the fight.",
            ('entry-1', "Entry one, bursting through: the body pitched forward and low at the front, the head and the two "
                        "front legs thrust far out ahead, the antennae flung straight forward, the mandibles wide open, "
                        "the rear legs still bunched under the shell."),
            ('entry-2', "Entry two, scrambling: the shell tilted up at the front, all six legs spread and clawing in a "
                        "scramble, each at a different reach, the antennae whipped back over the shell."),
            ('entry-3', "Entry three, the halt: stopped dead and level with all six legs braced wide, the head raised, the "
                        "mandibles shut hard together and pointed toward the right, the antennae arched forward.")),),
        P('rest', 'the rest between attacks', [(207, '2 poses. 1: low braced stance, mandibles half-parted. 2: slight shell rise as legs shift weight')],
          B("These two are its rest between attacks; it stands in the same place in both.",
            ('rest-1', "Rest one: a low braced stance, the shell close to the ground line, the six legs set wide, the "
                       "mandibles half parted."),
            ('rest-2', "Rest two: the same stance with the shell risen a little higher on straighter legs, the weight "
                       "shifted toward the rear legs, the mandibles half parted, the antennae swept a little wider.")),),
        P('opening', 'the opening pose, winded', [(208, OPENING), (208, '1: belly drops flat onto the sand, antennae drooping limp to the floor, wing-cases slightly parted and steaming. 2: abdomen heaves slowly while mandibles hang slack')],
          B("These two are the same winded, spent pose; it is open and does not guard itself, and it lies in the same place "
            "in both.",
            ('opening-1', "Winded, one: the belly dropped flat on the ground line, the six legs splayed out limp to the "
                          "sides, both antennae drooped down so that their tips lie on the ground line in front, the two "
                          "wing-cases parted a little along the middle ridge, a narrow dark gap between them."),
            ('opening-2', "Winded, two: the same flat pose with the rear of the shell swelled and lifted a little as it "
                          "heaves, the gap between the wing-cases a little wider, and the mandibles hanging open and "
                          "slack, their tips down.")),),
        P('flinch', 'the flinch', [(209, '2 poses. 1: front legs lift off the sand, antennae whipping backward. 2: claws dig back into the flagstones')],
          B("These two are a flinch from a heavy blow; it stays near the same place.",
            ('flinch-1', "Flinch one: the front of the body knocked up, the two front legs lifted off the ground and "
                         "curled in, the head thrown up, both antennae whipped straight back over the shell."),
            ('flinch-2', "Flinch two: down again, all six claws dug into the ground line with the legs bent hard and "
                         "braced, the body pushed a little back, the antennae coming forward again.")),),
        P('hook-tell', 'the wind-up of the inherited Giant Hook, here Mandible Shear', [(212, 'Tell (3 poses): front legs plant wide and shell lowers; antennae sweep back out of the way as the twin gold-edged mandibles spread wide apart; head pulls back coiled, eyes gleaming')],
          B("These three are the wind-up of a shearing bite of the two mandibles; the legs stay planted in the same place in "
            "all three, and each pose is a clearly different silhouette from the one before.",
            ('hook-tell-1', "Wind-up one: the two front legs planted far apart and wide, the shell lowered at the front, "
                            "the head down, the mandibles still half open, the antennae forward."),
            ('hook-tell-2', "Wind-up two: both antennae swept right back, flat along the sides of the shell, and the two "
                            "mandibles spread as wide apart as they go, like open tongs, clear against the empty "
                            "background in front of the head."),
            ('hook-tell-3', "Wind-up three, held: the head pulled back in under the front of the shell, coiled, the shell "
                            "tilted up behind it, the wide-open mandibles drawn back with it, the small eyes bright, the "
                            "front legs still planted wide.")),),
        P('hook-strike', 'the strike of the inherited Giant Hook', [(212, 'Strike (1 impact pose across 0.10 s): mandibles snap violently inward crossing at centre across the Cone without feet lunging')],
          B("This one is the strike, thrown forward, toward the right of the picture; the legs stay planted and it does not "
            "lunge.",
            ('hook-strike-1', "The bite: the head shot forward to its full reach, the two mandibles snapped shut and "
                              "crossed over one another at the very front of the figure, against the empty background, "
                              "the antennae still back.")),
          pick='one key of the strike, the card\'s own count (`game-plan/ENEMIES-behaviours.md` l.108 gives the regular\'s move three; this card dresses it on one impact pose): the card, RULED by the lead (Dec 4, 2026, 3:53 PM MT).'),
        P('hook-recovery', 'the recovery of the inherited Giant Hook', [(212, 'Recovery (3 poses across 0.50 s): head overextends forward; mandibles uncross slowly; front legs reset to Walk')],
          B("These three are the recovery after the bite; it is open, and none of the three looks like a wind-up: the "
            "mandibles are never spread wide and the head is never drawn back.",
            ('hook-recovery-1', "Recovery one: the head stretched too far forward and down, the crossed mandibles on the "
                                "ground line, the rear of the shell tipped up, the front legs bent deep."),
            ('hook-recovery-2', "Recovery two: the head lifted a little, the mandibles uncrossed and a little apart, "
                                "the shell levelling."),
            ('hook-recovery-3', "Recovery three: level again, the front legs stepped back in under the shell to their "
                                "walking place, the mandibles half open, the antennae forward.")),
          again={2: "Mind this above all, since the last try got it wrong: the tip of the last figure's antenna was cut off by the "
                    "right edge of the picture. All four figures stand whole inside the picture, with a clear empty margin "
                    "between the first figure and the left edge and between the last figure and the right edge; draw the "
                    "figures a little smaller if that is what it takes."}),
        P('cry-tell', 'the wind-up of Warcry Rally, here Carapace Chitter', [(216, 'Tell (3 poses): rears high onto its four hind legs, cobalt belly exposed; drums its front legs rapidly against its gold-trimmed wing-cases; throws mandibles wide and vibrates its parted shell plates')],
          B("These three are the wind-up of its call; it stands in the same place in all three, reared up on its four hind "
            "legs, and each pose is a clearly different silhouette from the one before.",
            ('cry-tell-1', "Call one: reared high on the four hind legs, the body upright and tall, the segmented cobalt "
                           "belly turned toward the right and in full sight, the two front legs held out in front, the "
                           "head high."),
            ('cry-tell-2', "Call two: still reared, the two front legs bent back over its own shoulders and striking "
                           "down on the front of its gold-trimmed wing-cases, the head tucked."),
            ('cry-tell-3', "Call three, held: still reared, the mandibles thrown wide open and the head stretched up, "
                           "the two wing-cases parted and lifted a little away from the back, a clear dark gap between "
                           "them, the front legs spread wide to the sides.")),),
        P('cry-strike', 'the release of Warcry Rally', [(216, 'Strike (1 impact pose across 0.5 s): resonant tremor wave starts outward to 2.5 L (Hit)')],
          B("This one is the call itself.",
            ('cry-strike-1', "The call: it has come down hard from the rear, the two front legs stamped on the ground "
                             "line far out in front and straight, the body braced low behind them, the wing-cases still "
                             "parted, the mandibles wide open, the antennae flung up and back.")),
          pick='the tremor wave is the effects\'; the key is the body at the instant it starts.'),
        P('cry-recovery', 'the recovery of Warcry Rally', [(216, 'Recovery (3 poses across 0.6 s): front legs drop onto the sand; wing-cases snap shut; lowers head to resume its scuttle')],
          B("These three are its recovery after the call; it stands in the same place in all three.",
            ('cry-recovery-1', "Recovery one: the front legs let down loose on the ground line and bent, the body "
                               "sinking level, the wing-cases still a little parted."),
            ('cry-recovery-2', "Recovery two: the wing-cases shut tight, the shell whole and smooth again along its "
                               "middle ridge, the mandibles closing, the antennae coming forward."),
            ('cry-recovery-3', "Recovery three: the head lowered toward the ground line in front, the antennae arched "
                               "forward, all six legs under the shell in the walking stance of image 1.")),),
        P('death-a', 'the death, its first three keys', [(210, DEATH)],
          B("These three are the first half of its death; the dust is not painted here.",
            ('death-1', "Death one, struck: frozen rigid in the instant of the blow, all six legs stiff and straight, "
                        "the body knocked a little up and back, the antennae and the mandibles flung wide."),
            ('death-2', "Death two, the ridge cracks: the same stance sagging, and the gold ridge down the middle of "
                        "the shell split by one dark jagged crack from front to rear."),
            ('death-3', "Death three, the antennae fall: both antennae dropped limp and flat on the ground line in front, "
                        "the head down, the legs giving way, the crack still on the shell.")),),
        P('death-b', 'the death, its last three keys', [(210, DEATH)],
          B("These three are the second half of its death; the dust is not painted here.",
            ('death-4', "Death four, on its side: tipped over on its side, the pale underside toward the viewer, all six "
                        "legs curled in tight against the belly, the antennae slack."),
            ('death-5', "Death five, flattened: the shell fallen in and flat, a low flat spread of cracked cobalt-and-gold "
                        "shell plates lying on the ground line, the curled legs under them."),
            ('death-6', "Death six, the last of it: a lower, smaller scatter of the same flat shell plates on the ground "
                        "line, fewer and farther apart.")),
          pick='the card\'s six poses as six keys on two sheets: the first is the body struck rigid for the hitstop, the last is the low remains the code fades; the dust ring, the dust and the fade are laid by code and by the effects, not painted into a key.'),
    ],
}

if __name__ == '__main__':
    plan = prepare(BODY, HERE)
    print(f"{plan['name']}: {len(plan['takes'])} takes prepared, {len(plan['keys'])} keys, {len(plan.get("made", []))} made")
