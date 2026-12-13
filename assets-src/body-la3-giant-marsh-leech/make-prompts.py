#!/usr/bin/env python3
"""The Giant Marsh Leech, prepared up to the take: what is its own. Writes passed-in/, original/prompts.json,
prepared.json and RECIPE.md of this folder through src/world/bodies/big/dev/prepare.py. No picture model is called.
Run: python3 assets-src/body-la3-giant-marsh-leech/make-prompts.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'src', 'world', 'bodies', 'big', 'dev'))
from prepare import prepare, P, B

CARD = 'game-plan/boss-cards/LA3-blighted-mire.md'
BEHAVIOURS = 'game-plan/ENEMIES-behaviours.md'
TELL_A = 'Tell 4: mouth dips, tail folds; stripe bunches into S shape; lip opens round, head leans to line; jaw rim holds aligned'
TELL_B = 'Tell 4: head rises higher than coil; tail hooks under; stripe spirals tight; teeth close to pinhole while mouth aims'

BODY = {
    'id': 'enemy_la3_giant_marsh_leech', 'name': 'Giant Marsh Leech', 'land': 3, 'landName': 'Blighted Mire',
    'giantOf': 'Pack Flanker',
    'card': {'file': CARD, 'from': 194, 'to': 202},
    'parent': {'key': 'EN14-2', 'name': 'Marsh Leech', 'slug': 'marsh-leech', 'where': 'top middle', 'seed': (822, 278),
               'sheet': 'references/approved/Dusk Knight - Approved - EN14 - Blighted Mire regular enemies 1 to 5 - 1672x941.png',
               'blob': '667dcbb3fc04e8b348c361cdd72704a166f57b03'},
    'gait': {'card': 'Run', 'rest': 'Walk', 'line': 196, 'quote': 'Run by drawing tail to mouth then sliding forward'},
    'opening': {'line': 198, 'quote': 'Opening, mouth sideways and coil flattened, tooth ring slowly expands',
                'ideaLine': 619, 'ideaQuote': 'sits back on its haunches, wings drooped, tongue out, chain collar slack'},
    'apart': {'line': 197, 'quote': 'Painted apart: toothed ring and mouth inside, near and far coils, stripe segments, tail'},
    'counts': [(199, 'Tell 4', 'cutin-tell'), (199, 'Recovery 3', 'cutin-recovery'), (201, 'Tell 4', 'pounce-tell'),
               (201, 'Three impacts', 'pounce-strike'),
               (201, 'One travel key', 'pounce-travel')],
    'maxFigures': 4,
    'lookAgain': {2: "Mind this above all, since the last try got it wrong: the WHOLE leech is inside the picture and nothing of it "
                     "is cut off by the picture's edge. Leave a wide empty transparent margin on all four sides, at least a "
                     "tenth of the picture's width between any part of it and each edge; the round rim of the mouth at the "
                     "right and the tip of the tail are both whole and well inside the picture. Draw it a little smaller "
                     "if it would not fit."},
    'words': {
        'stands': 'the underside of the body',
        'foot': 'its underside and the tip of its tail',
        'who': ("a huge, fat leech as long as a horse and rider: one thick, limbless body ringed all along with fine "
                "segments, olive brown on the back, with one broad bright yellow stripe edged in orange running along its "
                "flank from the mouth to the tail, a tail that tapers to a point, and at the front end a round sucker mouth, "
                "a fleshy rim set with a ring of pale pointed teeth round a dark red throat. It has no eyes, no legs, no "
                "arms, no fins and no horns."),
        'same': ("the same ringed olive-brown body, the same one yellow stripe edged in orange along the flank, the same "
                 "round mouth with its ring of pale teeth, the same pointed tail and colours"),
        'look': ("It is the same leech grown huge and fat: one thick limbless body ringed all along with fine segments, olive "
                 "brown on the back, one broad bright yellow stripe edged in orange running along its flank from the mouth to "
                 "the tail, a tail that tapers to a point and curls on the ground, and at the front end a round sucker mouth "
                 "turned toward the right, a fleshy rim set with a ring of pale pointed teeth round a dark red throat. It "
                 "has no eyes. The body lies along the ground at the tail and rises in one bend to the lifted mouth, in the "
                 "pose of image 1."),
        'gear': ("In every figure: it is one leech, one single limbless body with one mouth at the front and one pointed tail "
                 "at the back; it has no eyes, no legs, no arms, no fins, no horns, no tongue and no second head; the one "
                 "yellow stripe runs unbroken along its flank; the ring of pale teeth is whole. Nothing on it glows. No "
                 "water, no slime trail, no bubbles and no spit are painted. Its colours are olive brown, yellow and orange; "
                 "there is no magenta and no crimson anywhere on it, and no red but the dark red inside the mouth. No marks, "
                 "no signs and no letters on anything."),
    },
    'pieces': [
        P('move', 'the run, the card\'s gait', [(196, 'Run by drawing tail to mouth then sliding forward')],
          B("These three are keys of its fast crawl, which it makes by drawing its tail up to its mouth and then sliding "
            "forward; the mouth stays turned toward the right in all three:",
            ('move-1', "Crawl one, the tail drawn up: the body bunched into one high tight arch like an inchworm, the tail "
                       "end pulled forward to just behind the mouth end, both ends on the ground line, the stripe bent "
                       "over the arch."),
            ('move-2', "Crawl two, the launch: the tail end pressed on the ground line and the front half thrown forward "
                       "and up, the body a long rising slant, the mouth leading high toward the right."),
            ('move-3', "Crawl three, the slide: the body stretched out long and low along the ground line at its full "
                       "length, almost straight, the stripe a straight band, the mouth level and just clear of the ground, "
                       "the tail tip trailing.")),
          gait='Run',
          pick='three painted keys of the run and the look as its fourth (the look is the leech half risen, between the slide and the drawing up): four keys of the gait, as the Keep\'s giant has, on a sheet of four figures.'),
        P('pace', 'the creep it rests at', [(196, 'Run by drawing tail to mouth then sliding forward')],
          B("These three are keys of its slow creep, low and unhurried; the whole underside stays on or close to the ground "
            "line and the mouth is carried low, turned toward the right:",
            ('pace-1', "Creep one: the body long on the ground line with one low hump in its rear half, the mouth low at "
                       "the front."),
            ('pace-2', "Creep two: the same long body with the low hump moved to its middle, the tail tip lifted a "
                       "little."),
            ('pace-3', "Creep three: the same long body with the low hump just behind the head, the head lifted a little "
                       "on it, the tail flat.")),
          gait='Walk',
          pick='a creep of three keys beside the run, since the card\'s gait is Run and a giant in a rest stands or walks at Walk (the lead, Dec 4, 2026, 6:12 AM MT); the card names no walk, so these keys stand on the rule and not on a line of the card: one low hump that travels from tail to head.'),
        P('entry', 'the entry', [(198, 'entry, narrow wake, tooth rim up, stripe bends into first coil')],
          B("These three are its entry into the fight.",
            ('entry-1', "Entry one, the narrow wake: the body stretched long, low and thin along the ground line, the mouth "
                        "shut small and pointed toward the right."),
            ('entry-2', "Entry two, the tooth rim up: the front third reared straight up from the ground, the mouth opened "
                        "round and turned toward the right, the ring of teeth showing whole, the rest of the body still "
                        "long on the ground."),
            ('entry-3', "Entry three, the stripe bends into the first coil: the rear half drawn round into one flat loop "
                        "on the ground, the stripe bending round with it, the front reared above the loop, the mouth "
                        "toward the right.")),
          pick='three keys, one for each of the card\'s three phrases.'),
        P('rest', 'the rest between attacks', [(198, 'Rest, mouth half open and tail rolls'), (197, 'Stripe creeps as body ripples at rest')],
          B("These three are its rest between attacks; it lies in the same place in all three, in one loose flat loop with "
            "the front reared a little.",
            ('rest-1', "Rest one: the loose loop, the front reared to half its height, the mouth half open toward the "
                       "right."),
            ('rest-2', "Rest two, the tail rolls: the same, with the tail tip lifted off the ground and curled over in a "
                       "small upward roll."),
            ('rest-3', "Rest three: the same, with the tail tip rolled the other way, flat and outward, and the head "
                       "swayed a little toward the viewer.")),
          pick='three keys (still; the tail rolls one way; the other way), as the Keep\'s giant rests on three; the creeping of the stripe is small motion by code.'),
        P('opening', 'the opening pose, winded', [(198, 'Opening, mouth sideways and coil flattened, tooth ring slowly expands')],
          B("These two are the same winded, spent pose; it is open and does not guard itself, and it lies in the same place "
            "in both.",
            ('opening-1', "Winded, one: the whole body slumped flat on the ground line in one squashed, flattened loop, "
                          "wider and lower than at rest, the head fallen on its side on the ground in front so that the "
                          "mouth faces the viewer, the mouth small, the teeth close together."),
            ('opening-2', "Winded, two: the same flattened pose with the mouth gaped wide open, the ring of teeth spread "
                          "to its full width, the dark red throat showing, the body a little fuller behind the head.")),
          pick='two keys, the tooth ring closed and expanded, so that the hold is alive by paint as well as by code (the card, l.5); the Keep\'s giant has one key and breathes by code.'),
        P('flinch', 'the flinch', [(198, 'Flinch, mouth pinches and head tucks, stripe kinks then rights')],
          B("These three are a flinch from a heavy blow; it stays near the same place.",
            ('flinch-1', "Flinch one, the mouth pinches: the reared front knocked back toward the left, the mouth pinched "
                         "shut to a small pucker, the body behind it thrown into a sharp bend."),
            ('flinch-2', "Flinch two, the head tucks: the head pulled down and in against its own body, tucked behind a "
                         "raised bend, the stripe bent in a sharp kink, the tail lashed up."),
            ('flinch-3', "Flinch three, the stripe rights: the front reared again toward the right, the mouth half open, "
                         "the stripe in one smooth curve, the tail down.")),
          pick='three keys, as the Keep\'s giant flinches on three.'),
        P('cutin-tell-a', 'the wind-up of the inherited Giant Cut-in, its first two keys', [(199, TELL_A)],
          B("These two are the first half of the wind-up of a straight darting lunge; it stays in the same place, and each "
            "pose is a clearly different silhouette.",
            ('cutin-tell-1', "Wind-up one, the mouth dips, the tail folds: the head lowered until the mouth nearly "
                             "touches the ground line in front, and the tail folded forward flat along the body's own "
                             "side."),
            ('cutin-tell-2', "Wind-up two, the stripe bunches into an S: the whole body drawn back into a tall upright S "
                             "like a spring, two full bends one over the other, the stripe following the S, the mouth at "
                             "the top turned toward the right."))),
        P('cutin-tell-b', 'the wind-up of the inherited Giant Cut-in, its last two keys', [(199, TELL_A)],
          B("These two are the second half of the same wind-up; it stays in the same place, bunched in the tall S.",
            ('cutin-tell-3', "Wind-up three, the lip opens round: bunched in the tall S, the mouth opened to a full round "
                             "ring toward the right, all the teeth showing, the head leaned forward out over the front of "
                             "the S."),
            ('cutin-tell-4', "Wind-up four, held: the S pressed down lower and tighter, loaded, the head stretched level "
                             "toward the right just above the ground line, the open ring of the mouth held dead level and "
                             "square to the right."))),
        P('cutin-strike', 'the strike of the inherited Giant Cut-in',
          [(199, 'Impact: tooth ring darts onto lane; travel: stripe becomes straight, mouth stays level'),
           (BEHAVIOURS, 155, 'S1 drives at launch, S2 extends in travel, S3 lands at the endpoint or earlier blocked stop'),
           (BEHAVIOURS, 157, '3 / 3 / 3, repainted at 2.5x')],
          B("These three are the lunge itself, thrown toward the right of the picture; the mouth leads in all three.",
            ('cutin-strike-1', "Strike one, the launch: the tail end still bunched in one bend on the ground line, the "
                               "front half shot out level toward the right, the mouth wide open at the very front."),
            ('cutin-strike-2', "Strike two, the travel: the whole body one straight level line just above the ground "
                               "line, at its full length, the stripe dead straight, the open mouth level at the front, "
                               "the tail tip straight behind."),
            ('cutin-strike-3', "Strike three, the landing: the front end down on the ground line with the mouth shut on "
                               "it, the body behind it buckling up into one bend as the rear catches up.")),
          pick='three keys of the strike: the card\'s impact and its travel as the first two, then the landing of the inherited move\'s own card.'),
        P('cutin-recovery', 'the recovery of the inherited Giant Cut-in', [(199, 'Recovery 3: coil flops over; lip tucks; jaws point toward next intercept')],
          B("These three are the recovery after the lunge; it is open, and none of the three looks like a wind-up: the body "
            "stays low and slack, never bunched in a tall S.",
            ('cutin-recovery-1', "Recovery one, the coil flops over: the raised bend fallen over on its side, the body a "
                                 "slack heap of two loose bends on the ground line, the head down."),
            ('cutin-recovery-2', "Recovery two, the lip tucks: the head lifted a little, the mouth shut, its rim tucked "
                                 "in to a small pucker, the body dragging itself straight."),
            ('cutin-recovery-3', "Recovery three, the jaws point: the front reared to half its height, the mouth half "
                                 "open and turned toward the right, the body in one loose bend."))),
        P('pounce-tell-a', 'the wind-up of Pounce Chain, its first two keys', [(201, TELL_B)],
          B("These two are the first half of the wind-up of a chain of three lunges; it stays in the same place, and each "
            "pose is a clearly different silhouette.",
            ('pounce-tell-1', "Wind-up one, the head rises higher than the coil: the body drawn into a flat coil on the "
                              "ground and the front half reared straight up out of it like a tall neck, the mouth at the "
                              "very top, shut, turned toward the right."),
            ('pounce-tell-2', "Wind-up two, the tail hooks under: the same tall rear, with the tail brought round and "
                              "hooked under the coil's front like a foot braced against the ground, the neck leaning "
                              "back."))),
        P('pounce-tell-b', 'the wind-up of Pounce Chain, its last two keys', [(201, TELL_B)],
          B("These two are the second half of the same wind-up; it stays in the same place.",
            ('pounce-tell-3', "Wind-up three, the stripe spirals tight: the body wound into a tight upright spiral of "
                              "three turns like a coiled spring, the stripe winding round it, the head on top drawn "
                              "back."),
            ('pounce-tell-4', "Wind-up four, held: the tight spiral pressed down, loaded, the head stretched forward "
                              "from its top toward the right, the mouth closed down to a small round hole with the teeth "
                              "meeting, aimed dead level."))),
        P('pounce-strike', 'the three impacts of Pounce Chain', [(201, 'Three impacts: jaw rim opens wide on first; sideways head whips open on second; low jaw rim shoots under stripe on third')],
          B("These three are the three bites of the chain, one for each lunge, each thrown toward the right; the mouth is at "
            "the very front in all three.",
            ('pounce-strike-1', "First bite: the body stretched level toward the right, the mouth opened to its very "
                                "widest, the rim flared back, the whole ring of teeth showing."),
            ('pounce-strike-2', "Second bite: the body stretched toward the right with the head whipped over on its side, "
                                "the open mouth turned half toward the viewer, the neck in a sharp sideways bend."),
            ('pounce-strike-3', "Third bite: the head driven low along the ground line, under the level of its own "
                                "stripe, the open mouth skimming the ground at the front, the body arched up behind "
                                "it.")),
          pick='three keys, the three impacts the card names.'),
        P('pounce-travel', 'the travel of a lunge of Pounce Chain and the crouch between two', [(201, 'One travel key per lunge: extended wet stripe, jaws facing down-lane'), (201, 'the coast, coil and aim keys during each 0.15 s settling crouch')],
          B("These two are the travel of one lunge and the crouch between two lunges.",
            ('pounce-travel-1', "The travel: the whole body one long straight line in the air just above the ground line, "
                                "stretched to its full length, the stripe straight, the mouth open and facing straight "
                                "toward the right."),
            ('pounce-crouch-1', "The crouch between two lunges: landed and gathered again, the body in one tight low coil "
                                "on the ground line, the head drawn back low over the coil, the mouth nearly shut, aimed "
                                "toward the right.")),
          pick='one key of the travel for all three lunges (the card gives each lunge one travel key in the same words) and one key of the crouch between two lunges: the card\'s coast, coil and aim in one painted key, the coast being the travel key held and the aim small motion by code.'),
        P('pounce-recovery', 'the recovery of Pounce Chain', [(201, 'keys: ring squashes, body drops across itself, mouth expands with breath')],
          B("These three are its recovery after the chain; it is open, and it lies in the same place in all three.",
            ('pounce-recovery-1', "Recovery one, the ring squashes: the head down on the ground line, the mouth pressed "
                                  "against the ground and squashed to a flat oval, the body behind it sagging."),
            ('pounce-recovery-2', "Recovery two, the body drops across itself: the body fallen in a slack heap, one bend "
                                  "lying across another, the head lying on top of its own body, the mouth shut."),
            ('pounce-recovery-3', "Recovery three, the mouth expands: the same slack heap with the head lifted a little "
                                  "and the mouth opened wide and round, the body fuller behind the head.")),
          pick='three keys, the three the card names after "keys:".'),
        P('death', 'the death', [(198, 'Death, mouth closes, coil loosens, tail curls once, short fading blight spray clears')],
          B("These three are its death; the spray is not painted here.",
            ('death-1', "Death one, the mouth closes: the reared front sinking, the mouth shut tight to a small pucker, "
                        "the head drooping toward the ground."),
            ('death-2', "Death two, the coil loosens: the body slack and spread in one wide loose loop flat on the ground "
                        "line, the head down on the ground."),
            ('death-3', "Death three, the tail curls once: lying flat, long and slack on the ground line, the mouth shut, "
                        "the tail tip curled over once in a small ring.")),
          pick='three keys, as the Keep\'s giant dies on three; the spray is laid by code and by the effects, not painted into a key.'),
    ],
}

if __name__ == '__main__':
    plan = prepare(BODY, HERE)
    print(f"{plan['name']}: {len(plan['takes'])} takes prepared, {len(plan['keys'])} keys, {len(plan.get("made", []))} made")
