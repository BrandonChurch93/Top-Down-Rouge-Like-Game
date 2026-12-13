#!/usr/bin/env python3
"""The Giant Jackal Raider, prepared up to the take: what is its own. Writes passed-in/, original/prompts.json,
prepared.json and RECIPE.md of this folder through src/world/bodies/big/dev/prepare.py. No picture model is called.
Run: python3 assets-src/body-la4-giant-jackal-raider/make-prompts.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'src', 'world', 'bodies', 'big', 'dev'))
from prepare import prepare, P, B

CARD = 'game-plan/boss-cards/LA4-scorched-wastes.md'
OPENING = 'Opening pose (held, and what breathes): 2 poses held and breathing'
DEATH = ('1: 0.12 s hitstop freeze with a dust shockwave. 2: both curved scimitars fly loose and drop flat. 3: jackal '
         'stumbles forward onto both palms. 4: indigo wrap settles over its collapsing shoulders. 5: body rolls onto its '
         'side in the sand. 6: silhouette dissolves into fading desert dust over 1.0 s')
POUNCE = ('travel pose, airborne horizontal lunge down the 2.25 L lane (0.30 s, 7.5 L/s); impact pose, twin cross-slash at '
          'the leading edge (Hit each)')

BODY = {
    'id': 'enemy_la4_giant_jackal_raider', 'name': 'Giant Jackal Raider', 'land': 4, 'landName': 'Scorched Wastes',
    'giantOf': 'Pack Flanker',
    'card': {'file': CARD, 'from': 222, 'to': 239},
    'parent': {'key': 'EN16-2', 'name': 'Jackal Raider', 'slug': 'jackal-raider', 'where': 'top middle', 'seed': (801, 232),
               'sheet': 'references/approved/Dusk Knight - Approved - EN16 - Scorched Wastes regular enemies 1 to 5 - 1672x941.png',
               'blob': '1cc3b9c4c7d559466542f218fc7104378f2f1ce3'},
    'gait': {'card': 'Run', 'rest': 'Walk', 'line': 225,
             'quote': 'Travels at Run with low, loping forward bounds, tail streaming flat behind and twin curved scimitars held ready'},
    'opening': {'line': 229, 'quote': OPENING,
                'ideaLine': 619, 'ideaQuote': 'sits back on its haunches, wings drooped, tongue out, chain collar slack'},
    'apart': {'line': 226, 'quote': 'Painted apart: Right and left curved bronze scimitar arms'},
    'toDraw': {'line': 224, 'quote': 'Giant 2.5x painting to be drawn separately (never bitmap-scaled)'},
    'counts': [(227, '3 poses', 'entry'), (228, '2 poses', 'rest'), (229, '2 poses', 'opening'), (230, '2 poses', 'flinch'),
               (231, '6 poses', 'death'), (233, 'Tell (3 poses)', 'cutin-tell'), (233, 'Strike (2 poses', 'cutin-strike'),
               (233, 'Recovery (3 poses', 'cutin-recovery'), (237, 'Tell (3 poses', 'pounce-tell'),
               (237, 'Strike (2 poses per lunge', 'pounce-strike', 'pounce-travel'), (237, 'Recovery (3 poses', 'pounce-recovery')],
    'maxFigures': 4,
    # The words take 1 of the look was sent with (a take's prompt stays as it was sent). The body's words below are
    # those of the second take and of every sheet: more upright, the tail high and close (the lead's ruling of
    # Dec 4, 2026, 3:53 PM MT); the blades broad, in deep shaded bronze with one bright edge, and the war paint a
    # broad band of deep indigo (the painter's judgement on the reference ground, taken by the lead at 4:00 PM MT).
    'lookAsked': {1: {
        'look': ("It is the same jackal-headed raider grown huge: lean, hunched and long-limbed, with pale grey-and-cream "
                 "fur, tall pointed ears, a long snarling muzzle with bared teeth, bright amber eyes, a bushy grey-tipped "
                 "tail, a tattered indigo waist-wrap with gold trim, a ragged blue neck scarf, a pale bone skull trophy "
                 "strapped to the shoulder nearer the viewer, wrapped shins and clawed feet. New on the giant: a band of "
                 "cracked, flaking pale bone-white war paint across the top of the snout, and its two curved bronze-gold "
                 "scimitars are heavier and broader, with notches along their cutting edges. It holds one scimitar in each "
                 "hand, one low and forward, one cocked back behind it, and stalks in a low hunched stride, in the pose of "
                 "image 1."),
        'gear': ("In every figure: it holds two scimitars, one in each hand, each a heavy curved bronze-gold blade with a "
                 "notched edge, unless the pose says a blade has left the hand; it has no shield and no other weapon; the "
                 "indigo waist-wrap, the blue scarf and the bone skull trophy on the near shoulder stay on it; it has one "
                 "tail, two ears and no rider. Only the two eyes are bright, amber; nothing else on it glows. No sand, no "
                 "dust and no grit are painted. Its colours are pale grey, cream, indigo, blue, bone and bronze-gold; there "
                 "is no magenta and no crimson anywhere on it, and the war paint is bone-white, not red. No marks, no signs "
                 "and no letters on anything."),
    }},
    'lookReworded': {2: "the lead's ruling of Dec 4, 2026, 3:53 PM and 4:00 PM MT: his keys are asked more upright, tail high "
                        "and close, the blades broad in deep shaded bronze with one bright edge, the war paint a broad band of "
                        "deep indigo; a sheet copies its look, so the look is asked in the words every sheet now carries"},
    'lookAgain': {2: "Mind this above all, since the last try got it wrong: the last try stood hunched and low, with its tail and "
                     "its blades stretched out to the sides, so that it was wider than it was tall, and its blades were thin "
                     "and pale. This figure stands upright and is clearly TALLER than it is wide; its tail is up, close behind "
                     "its back; its two blades are broad and dark."},
    'words': {
        'who': ("a huge jackal-headed desert raider, lean and long-limbed, standing upright and tall, with pale grey-and-cream "
                "fur, tall pointed ears, a long snarling muzzle with a broad band of cracked deep indigo war paint across the "
                "snout, bright amber eyes, a bushy grey-tipped tail carried high and close behind its back, a tattered indigo "
                "waist-wrap with gold trim, a ragged blue neck scarf, a pale bone skull trophy strapped to the shoulder nearer "
                "the viewer, wrapped shins and clawed feet, and one heavy, broad, notched curved scimitar of deep shaded "
                "bronze in each hand."),
        'same': ("the same pale grey-and-cream fur, tall ears, indigo war paint on the snout, bushy tail, indigo waist-wrap, "
                 "blue scarf, bone skull trophy on the near shoulder, two heavy broad scimitars of deep shaded bronze and "
                 "colours"),
        'look': ("It is the same jackal-headed raider grown huge: lean and long-limbed, with pale grey-and-cream fur, tall "
                 "pointed ears, a long snarling muzzle with bared teeth, bright amber eyes, a bushy grey-tipped tail, a "
                 "tattered indigo waist-wrap with gold trim, a ragged blue neck scarf, a pale bone skull trophy strapped to "
                 "the shoulder nearer the viewer, wrapped shins and clawed feet. New on the giant: a broad band of cracked, "
                 "flaking deep indigo war paint across the top of the snout, the colour of its waist-wrap, and its two curved "
                 "scimitars are heavier and much broader, of deep shaded bronze, dark, with one bright cutting edge and "
                 "notches along it. Unlike image 1 it stands UPRIGHT and tall: the legs nearly straight, the back straight, "
                 "the chest out and the head carried high, so that the figure is clearly taller than it is wide. Its tail is "
                 "raised high and curled up close behind its back, not streaming out. It holds one scimitar in each hand, "
                 "close to the body: one low in front of the thigh with its point down and forward, the other raised upright "
                 "beside the far shoulder with its point up."),
        'gear': ("In every figure: it holds two scimitars, one in each hand, each a heavy, broad curved blade of deep shaded "
                 "bronze with one bright cutting edge and notches along it, unless the pose says a blade has left the hand; "
                 "it has no shield and no other weapon; the indigo waist-wrap, the blue scarf and the bone skull trophy on "
                 "the near shoulder stay on it; it has one tail, two ears and no rider. Only the two eyes are bright, amber; "
                 "nothing else on it glows. No sand, no dust and no grit are painted. Its colours are pale grey, cream, "
                 "indigo, blue, bone and deep bronze; there is no magenta and no crimson anywhere on it, and the war paint "
                 "is deep indigo, not red and not white. No marks, no signs and no letters on anything."),
        'whole': ("Unless a pose says it is low, it stands upright and tall as in image 1, with its tail carried high and "
                  "close behind its back; the two scimitars are as broad and as dark as in image 1 in every pose, never "
                  "thinner and never paler."),
    },
    'pieces': [
        P('move', 'the lope, the card\'s gait', [(225, 'Travels at Run with low, loping forward bounds, tail streaming flat behind and twin curved scimitars held ready')],
          B("These three are keys of its run, a low loping bound on two legs with the body leaned far forward, the tail "
            "streaming out flat behind and a scimitar ready in each hand, so that the keys played in a loop read as "
            "bounding; the head stays low and at almost the same height in all three:",
            ('move-1', "Gathered: both clawed feet close together under the hips on the ground line, the knees bent deep, "
                       "the back rounded, the two scimitars drawn in at its sides with their points back."),
            ('move-2', "The bound: driving off the rear foot, whose toes are still on the ground line, the body stretched "
                       "long, low and nearly level, the front leg reaching far forward with its claws spread, the tail "
                       "straight out behind, both scimitars swept back along the flanks."),
            ('move-3', "The landing: the front foot set down flat on the ground line under the chest, the knee bending to "
                       "take the weight, the rear leg swinging forward under the body off the ground, the scimitars "
                       "swinging forward to its sides.")),
          gait='Run',
          sheetNote="In the keys of the run a foot that is off the ground stands only a little above the ground line.",
          pick='three keys of the bound (gathered, the bound, the landing); the giant has no row of its own in the table of clips (`game-plan/ENEMIES-behaviours.md` l.624).'),
        P('pace', 'the walk it rests at', [(225, 'Travels at Run with low, loping forward bounds, tail streaming flat behind and twin curved scimitars held ready')],
          B("These three are keys of its slow stalking walk, upright and tall, one scimitar low and forward and one cocked back, "
            "the tail carried high in a curl close behind the back in all three; "
            "the feet stay on or close to the ground line and the head stays at the same height:",
            ('pace-1', "Walk one: the leg nearer the viewer set forward, its clawed foot flat on the ground line, the far "
                       "leg back with its heel lifted."),
            ('pace-2', "Walk two, passing: standing on the near leg under the body, the far leg lifted a little and bent, "
                       "passing the standing leg; the tip of the raised tail swung a little to the other side."),
            ('pace-3', "Walk three, the opposite step of figure 2: the far leg set forward, flat on the ground line, the "
                       "near leg back behind the body with its heel lifted, its clawed foot clearly in sight at the rear.")),
          gait='Walk',
          pick='a walk of three keys beside the run, since the card\'s gait is Run and a giant in a rest stands or walks at Walk (the lead, Dec 4, 2026, 6:12 AM MT); the card names no walk, so these keys stand on the rule and not on a line of the card. The fourth key of the walk\'s loop is pace-2 again (pace-1, pace-2, pace-3, pace-2).'),
        P('entry', 'the entry', [(227, '1: leaps low through the sand wall, twin scimitars swept back. 2: lands on all fours with claws carving the sand, indigo wrap flaring. 3: springs upright into a crouched prowling stance with a fierce snarl')],
          B("These three are its entry into the fight; the sand wall and the sand are not painted.",
            ('entry-1', "Entry one, the low leap: in the air just above the ground line, the body stretched long and "
                        "level, both arms thrown back so that the two scimitars are swept back along its sides, the "
                        "legs trailing, the ears flat."),
            ('entry-2', "Entry two, on all fours: landed low on both feet and on the knuckles of both hands, which "
                        "still grip the scimitars flat against the ground line, the back level, the head up, the "
                        "indigo wrap flared up behind it."),
            ('entry-3', "Entry three, the snarl: sprung upright into a prowling stance, tall, the knees only a little bent, the "
                        "jaws wide open in a snarl with the teeth bared, the ears forward, both scimitars held out "
                        "low to its sides.")),
          pick='three keys, the card\'s three poses.'),
        P('rest', 'the rest between attacks', [(228, '1: hunched stalking stance, left scimitar low forward, right scimitar cocked back. 2: subtle weight shift from heel to toe')],
          B("These two are its rest between attacks; it stands in the same place in both, at the same height.",
            ('rest-1', "Rest one: the upright stalking stance, tall, the weight on the heels, one scimitar held low and "
                       "forward, the other cocked back behind the shoulder, the tail raised high and close behind the back."),
            ('rest-2', "Rest two, the weight shifts: the same stance with the weight rolled forward onto the toes, "
                       "both heels a little off the ground line, the head pushed a little forward, the tip of the "
                       "raised tail swung to the other side.")),
          pick='two keys, the card\'s two poses; the sway of the tail, the rags and the glint of the eyes between them are small motion by code.'),
        P('opening', 'the opening pose, winded', [(229, OPENING), (229, '1: drops back onto its haunches, both scimitar tips dragging in the sand, jaws wide and tongue lolling. 2: ribs heave visibly, ears pinned flat, tail curled slack on the floor')],
          B("These two are the same winded, spent pose, breathing in and breathing out; it is open and does not guard "
            "itself, and it sits in the same place in both.",
            ('opening-1', "Winded, breath in: dropped back onto its haunches, sitting on its heels, both arms hanging "
                          "so that the tips of both scimitars rest on the ground line, the jaws wide open and the "
                          "tongue lolling out, the chest full."),
            ('opening-2', "Winded, breath out: the same sitting pose with the ribs drawn in and showing, the chest "
                          "hollow, the head hung lower, both ears pinned flat back, the tail lying slack in a curl "
                          "on the ground line.")),
          pick='two keys, the card\'s two poses: the breath in and the breath out.'),
        P('flinch', 'the flinch', [(230, '1: head snaps back with a yelp, bone shoulder trophy rattling, front blade jerking wide. 2: clawed feet skid back half a pace to catch balance')],
          B("These two are a flinch from a heavy blow.",
            ('flinch-1', "Flinch one, the head snaps back: the head thrown back and up with the jaws open in a yelp, "
                         "the near shoulder with its bone trophy knocked back, the front scimitar jerked out wide and "
                         "high away from the body."),
            ('flinch-2', "Flinch two, the feet skid back: half a pace back, both clawed feet braced wide and flat on "
                         "the ground line, the knees bent, the body leaned forward to catch its balance, the head "
                         "coming level again, both scimitars low.")),
          pick='two keys, the card\'s two poses.'),
        P('cutin-tell', 'the wind-up of the inherited Giant Cut-in, here Twin-Blade Cut-in', [(233, 'Tell (3 poses): front clawed foot plants hard into the sand, head turning down the lane; hips drop low, tail pulling straight behind; both bronze scimitars cross tight beneath the chin, amber eyes locked')],
          B("These three are the wind-up of a lunge toward the right; it stays in one place, and each pose is a clearly "
            "different silhouette from the one before.",
            ('cutin-tell-1', "Wind-up one, the foot plants: the front clawed foot stamped down hard and flat ahead of "
                             "it, the head turned and lowered to look straight along the ground toward the right, "
                             "the scimitars still at its sides."),
            ('cutin-tell-2', "Wind-up two, the hips drop: the hips dropped low over the rear leg, the back level, the "
                             "tail pulled out straight and stiff behind it, the scimitars drawn in toward the chest."),
            ('cutin-tell-3', "Wind-up three, held, the blades cross: fully coiled and low, both scimitars crossed "
                             "tight one over the other just beneath the chin, their points up and out to either "
                             "side of the head, the amber eyes fixed ahead.")),),
        P('cutin-strike', 'the strike of the inherited Giant Cut-in', [(233, 'Strike (2 poses across 0.30 s): travel pose, drives off hind legs stretched flat mid-lunge; impact pose, tears both scimitars outward in a wide cross-slash at the leading edge as damage starts')],
          B("These two are the lunge itself, toward the right.",
            ('cutin-strike-1', "The travel: driven off both hind legs and stretched out flat and level just above the "
                               "ground line, the legs straight out behind, the head forward, the two scimitars still "
                               "crossed in front of the chest."),
            ('cutin-strike-2', "The impact: the front foot landed, both arms torn outward and apart so that the two "
                               "scimitars are flung wide to either side of the body in an open cross-slash, the "
                               "blades against the empty background, the jaws open.")),
          pick='two keys, the card\'s own count (`game-plan/ENEMIES-behaviours.md` l.157 gives the regular\'s move three; this card dresses it on a travel pose and an impact pose): the card, RULED by the lead (Dec 4, 2026, 3:53 PM MT).'),
        P('cutin-recovery', 'the recovery of the inherited Giant Cut-in', [(233, 'Recovery (3 poses across 0.60 s): clawed feet skid apart throwing grit; haunches swing back under; head whips toward the knight')],
          B("These three are the recovery after the lunge; it is open, and none of the three looks like a wind-up: the "
            "blades are never crossed.",
            ('cutin-recovery-1', "Recovery one, the feet skid apart: both clawed feet slid wide apart and braced on "
                                 "the ground line, the body pitched forward and low, both scimitars still flung out "
                                 "wide and low."),
            ('cutin-recovery-2', "Recovery two, the haunches swing under: the rear leg stepped in under the hips, the "
                                 "body rising, the arms dropping so that both scimitars hang at its sides."),
            ('cutin-recovery-3', "Recovery three, the head whips round: standing upright, the head turned sharply "
                                 "back over the near shoulder toward the left, the ears forward, the scimitars low.")),),
        P('pounce-tell', 'the wind-up of Pounce Chain, here Dune-Pack Zigzag', [(237, 'Tell (3 poses before lunge 1): drops belly almost to the sand; claws dig deep launching pits; twin scimitars sweep back along the ribs')],
          B("These three are the wind-up of a chain of three lunges; it stays in one place, lower than in any other "
            "wind-up, and never crosses its blades.",
            ('pounce-tell-1', "Wind-up one, the belly drops: dropped flat and low with the belly almost on the ground "
                              "line, on both feet and the knuckles of both hands, the head forward and low, the tail "
                              "level."),
            ('pounce-tell-2', "Wind-up two, the claws dig in: still as low, both clawed feet drawn up under the hips "
                              "and dug in, the heels raised, the haunches lifted higher than the shoulders, the "
                              "ears flat."),
            ('pounce-tell-3', "Wind-up three, held, the blades sweep back: the same low coil with both arms swept "
                              "straight back so that the two scimitars lie back along the ribs with their points "
                              "behind the hips, the muzzle pointing ahead.")),),
        P('pounce-strike', 'a lunge of Pounce Chain: its travel, its impact and the crouch between two', [(237, POUNCE), (237, 'plus 0.15 s low pivoting claw-land crouch held between lunges')],
          B("These three are one lunge of the chain, toward the right, and the crouch it lands in.",
            ('pounce-travel-1', "The travel: in the air, level and at full stretch just above the ground line, the "
                                "arms back so that both scimitars trail behind the hips, the legs straight out "
                                "behind, the tail level."),
            ('pounce-strike-1', "The impact: still stretched forward with the front foot touching down, both "
                                "scimitars swung forward and crossing each other in front of the muzzle in a twin "
                                "cross-slash, the blades against the empty background."),
            ('pounce-crouch-1', "The landing crouch: landed low on one clawed foot and one hand, the body compressed "
                                "and twisted as it pivots, the head already turned to look another way, both "
                                "scimitars held in close.")),
          pick='one key of the travel and one of the impact for all three lunges (the card: "2 poses per lunge, used three times") and one key of the crouch between two.'),
        P('pounce-recovery', 'the recovery of Pounce Chain', [(237, 'Recovery (3 poses across 1.0 s, open for `open_bonus_giant`): long sand-spraying skid on both heels; blades drop heavy at its sides; haunches sink low panting hard')],
          B("These three are the recovery after the chain; it is open and spent.",
            ('pounce-recovery-1', "Recovery one, the skid: leaning far back with both legs stretched out stiff in "
                                  "front and both heels on the ground line, the arms flung out for balance, the "
                                  "scimitars out wide."),
            ('pounce-recovery-2', "Recovery two, the blades drop: standing bent forward, both arms hanging straight "
                                  "down so that the two scimitars hang heavy at its sides with their points on the "
                                  "ground line, the head hung."),
            ('pounce-recovery-3', "Recovery three, the haunches sink: sunk low onto its haunches, the knees wide, "
                                  "the mouth open and the tongue out, panting, the chest full, the scimitars lying "
                                  "slack at its sides.")),),
        P('death-a', 'the death, its first three keys', [(231, DEATH)],
          B("These three are the first half of its death; the dust is not painted here.",
            ('death-1', "Death one, struck: frozen rigid in the instant of the blow, the body knocked a little up and "
                        "back, the arms thrown wide, the head back, both scimitars still in its hands."),
            ('death-2', "Death two, the blades fly loose: both hands open and empty, the two scimitars fallen and "
                        "lying flat on the ground line, one to each side of its feet, the knees buckling."),
            ('death-3', "Death three, onto the palms: stumbled forward onto both open palms and both knees, the head "
                        "hung down between the arms, the tail limp; the two scimitars flat on the ground line.")),),
        P('death-b', 'the death, its last three keys', [(231, DEATH)],
          B("These three are the second half of its death; the dust is not painted here. In all three the two "
            "scimitars lie flat on the ground line beside it.",
            ('death-4', "Death four, the wrap settles: sunk lower on its knees and forearms, the shoulders collapsing, "
                        "the indigo wrap and the blue scarf fallen forward over the shoulders and the back of the "
                        "head."),
            ('death-5', "Death five, on its side: rolled onto its side on the ground line, the legs drawn up a little, "
                        "the arms slack, the eye shut, the tail lying flat."),
            ('death-6', "Death six, the last of it: the same body lying on its side, flatter and smaller, sunk low to "
                        "the ground line, the wrap spread over it.")),
          pick='the card\'s six poses as six keys on two sheets: the first is the body struck rigid for the hitstop, the last is the low remains the code fades; the shockwave, the dust and the fade are laid by code and by the effects, not painted into a key.'),
    ],
}

if __name__ == '__main__':
    plan = prepare(BODY, HERE)
    print(f"{plan['name']}: {len(plan['takes'])} takes prepared, {len(plan['keys'])} keys, {len(plan.get('made', []))} made")
