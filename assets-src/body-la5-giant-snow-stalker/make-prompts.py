#!/usr/bin/env python3
"""The Giant Snow Stalker, prepared up to the take: what is its own. Writes passed-in/, original/prompts.json,
prepared.json and RECIPE.md of this folder through src/world/bodies/big/dev/prepare.py. No picture model is called.
Run: python3 assets-src/body-la5-giant-snow-stalker/make-prompts.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'src', 'world', 'bodies', 'big', 'dev'))
from prepare import prepare, P, B

CARD = 'game-plan/boss-cards/LA5-frostpeak-pass.md'
GAIT = 'silent, spring-loaded flanking lope with head held lower than the shoulders, paws splaying wide on snow and dark-tipped mane bristling on every turn'
OPENING = ('Opening pose (held, and what breathes): Belly nearly brushing the snow with forelegs splayed wide and head panting '
           'low between the paws, ears slack and amber eyes squinting; flanks heave fast and warm mist rises from the open jaws')
DEATH = ('1. Forelegs fold mid-stride, wolf tumbling sideways across the snow with fangs parting slack, amber eyes dimming. 2. '
         'Lies stretched on its flank as frost crawls up the mottled fur, tail going still, eyes closing dark. 3. Dissolves into '
         'a short fading spray of grey-white frost fur and snow mist that clears cleanly, leaving no pool and no loose parts')
POUNCE = ('Strike poses (2 per pounce, 3 beats): 1. Travel pose: full-stretch leap across the 2.25 L lane, paws reaching, fangs '
          'bared, eyes blazing. 2. Impact pose: snapping bite-and-rake touchdown into a 0.15 s spring crouch (or skid on the '
          'third pounce), amber eyes bright')

RULED_LIGHT = ("The coat is the same dark slate grey with a charcoal back in every figure of the sheet, never an overall paler "
               "grey. In every pose a paler light, a soft cool grey, lies along the top line of the back, over the near "
               "shoulder and down the front of each near leg, so that the back, the shoulder and the near legs each read "
               "apart from the dark coat around them when the figure is seen very small.")

BODY = {
    'id': 'enemy_la5_giant_snow_stalker', 'name': 'Giant Snow Stalker', 'land': 5, 'landName': 'Frostpeak Pass',
    'giantOf': 'Pack Flanker',
    'card': {'file': CARD, 'from': 184, 'to': 196},
    'toDraw': {'line': 186, 'quote': 'Picture: To be drawn, 2.5x the knight\'s size, painted right-facing three-quarter and mirrored, based on MEASURED Round 3 `EN18-2` (Snow Stalker)'},
    'parent': {'key': 'EN18-2', 'name': 'Snow Stalker', 'slug': 'snow-stalker', 'where': 'top middle', 'seed': (819, 257),
               'sheet': 'references/approved/Dusk Knight - Approved - EN18 - Frostpeak Pass regular enemies 1 to 5 - 1672x941.png',
               'blob': '0969dc466fc56d7bd0e4b8d24a32567c18db4c04'},
    # This card names no gait by its word (l.187 paints the lope and names no pace): the gait is its kind's, the Pack
    # Flanker's, as the plan's behaviours give it. A PICK of the painter, said in the recipe.
    'gait': {'card': 'Run', 'rest': 'Walk', 'file': 'game-plan/ENEMIES-behaviours.md', 'line': 125,
             'quote': 'Light, Run until `flank_near_L` 1.70 L',
             'pick': 'this card names no gait by its word (`game-plan/boss-cards/LA5-frostpeak-pass.md` l.187 paints the stride, "silent, spring-loaded flanking lope", and names no pace); the gait is its kind\'s, the Pack Flanker\'s'},
    'opening': {'line': 191, 'quote': OPENING,
                'ideaLine': 619, 'ideaQuote': 'sits back on its haunches, wings drooped, tongue out, chain collar slack'},
    'apart': {'line': 188, 'quote': 'Painted apart: Head and hinged jaw, neck ruff and dorsal mane, torso, near foreleg, far foreleg, hind legs, bushy tail'},
    'counts': [(194, 'Tell poses (3)', 'cutin-tell'), (194, 'Strike poses (2)', 'cutin-strike'), (194, 'Recovery poses (3, 0.60 s)', 'cutin-recovery'),
               (195, 'Tell poses (3 per pounce)', 'pounce-tell'), (195, 'Strike poses (2 per pounce', 'pounce-strike', 'pounce-travel'),
               (195, 'Recovery poses (3, 1.0 s open after the third pounce)', 'pounce-recovery')],
    'maxFigures': 4,
    # The words take 1 of the look was sent with (a take's prompt stays as it was sent). The body's words below are
    # those of the second take and of every sheet: the tail low and close, the coat a shade darker (the lead's ruling
    # of Dec 4, 2026, 7:43 PM MT, on the painter's own question).
    'lookAsked': {1: {
        'look': ("It is the same wolf grown massive: lean, long in the body and low in its build, with a mottled ash-grey coat "
                 "that darkens to charcoal along the back and down the legs, a thick pale ruff on the chest, a long snarling "
                 "muzzle with bared white fangs, pointed ears and two glowing amber-orange eyes. New on the giant: a shaggy "
                 "mane of long dark-tipped fur bristling along the neck and the whole back, and oversized heavy paws caked "
                 "with pale frost, with dark claws. Unlike image 1 it is not running: it stands in a low prowl with all four "
                 "paws flat on the ground, set wide, the shoulders high and the head carried lower than the shoulders, the "
                 "chin near the ground, the fangs bared. Its bushy tail hangs low and close behind the hind legs, not "
                 "streaming out behind it, so that the figure is compact and no longer than the wolf's body."),
        'gear': ("In every figure: it is one wolf with four legs, two ears and one tail; it wears nothing and carries nothing: "
                 "no collar, no harness, no armour and no rider. Only the two eyes glow, amber-orange; nothing else on it "
                 "glows. No snow, no frost on the ground, no mist and no breath are painted. Its coat is ash grey and "
                 "charcoal, darker than snow everywhere but the chest ruff and the frost on the paws; there is no magenta "
                 "and no crimson anywhere on it and no blood. No marks, no signs and no letters on anything."),
    }},
    'lookReworded': {2: "the lead's ruling of Dec 4, 2026, 7:43 PM MT: ONE second take of the look, the tail low and close, the "
                        "coat a shade darker, before any key of his; a sheet copies its look, so the look is asked in the "
                        "words every sheet now carries"},
    'lookAgain': {2: "Mind this above all, since the last try got it wrong: the last try let the tail stream out level behind "
                     "the body, so that the wolf itself was drawn small in the picture, and its coat was a pale grey close to "
                     "the colour of snow. This figure's tail hangs DOWN, close against the back of its hind legs, and nothing "
                     "reaches out behind its rump; its coat is dark slate grey and charcoal; and the body, from nose to rump, "
                     "is drawn as large as the picture allows."},
    'words': {
        'who': ("a massive, lean mountain wolf, long in the body and low in its build, with a mottled dark slate-grey coat "
                "that darkens to charcoal along the back and down the legs, a shaggy mane of dark-tipped fur bristling along "
                "the neck and the back, a thick pale ruff on the chest, a long snarling muzzle with bared white fangs, pointed "
                "ears, two glowing amber-orange eyes, a bushy dark-tipped tail carried low and close against its hind legs, "
                "and oversized paws caked with pale frost, with dark claws."),
        'same': ("the same mottled dark slate-grey and charcoal coat, dark-tipped mane along the back, pale chest ruff, bared "
                 "white fangs, amber-orange eyes, bushy tail carried low and close, oversized frost-caked paws and colours"),
        'look': ("It is the same wolf grown massive: lean, long in the body and low in its build, deep in the chest and thick "
                 "in the neck, with a mottled dark slate-grey coat, a shade darker than image 1, that darkens to charcoal "
                 "along the back and down the legs, a thick pale ruff on the chest, a long snarling muzzle with bared white "
                 "fangs, pointed ears and two glowing amber-orange eyes. New on the giant: a shaggy mane of long dark-tipped "
                 "fur bristling along the neck and the whole back, and oversized heavy paws caked with pale frost, with dark "
                 "claws. Unlike image 1 it is not running: it stands in a low prowl with all four paws flat on the ground, "
                 "set wide, the shoulders high and the head carried lower than the shoulders, the chin near the ground, the "
                 "fangs bared. Its bushy tail is DOWN: it hangs straight down from the rump and curls in against the back of "
                 "the hind legs, its tip beside the hocks; no part of the tail reaches out behind the hindquarters. From the "
                 "nose to the rump the body alone fills the width of the picture."),
        'gear': ("In every figure: it is one wolf with four legs, two ears and one tail; it wears nothing and carries nothing: "
                 "no collar, no harness, no armour and no rider. Only the two eyes glow, amber-orange; nothing else on it "
                 "glows. No snow, no frost on the ground, no mist and no breath are painted. Its coat is dark slate grey and "
                 "charcoal, much darker than snow everywhere but the chest ruff and the frost on the paws; there is no magenta "
                 "and no crimson anywhere on it and no blood. No marks, no signs and no letters on anything."),
        'whole': ("Its coat is as dark as in image 1 in every pose, never paler; unless a pose says where the tail is, the "
                  "tail is carried low and close against the hind legs as in image 1; where the pose allows, all four legs "
                  "stand clear of one another; the two amber-orange eyes are painted large and bright enough to be seen "
                  "from far off; the tail and both ears stand whole inside the picture."),
    },
    'pieces': [
        P('move', 'the lope, its kind\'s gait', [(187, GAIT)],
          B("These three are keys of its run, a low, springing lope with the head held lower than the shoulders and the "
            "tail level behind, so that the keys played in a loop read as loping; the back stays low and at almost the same "
            "height in all three:",
            ('move-1', "Gathered: all four paws close together under the body on the ground line, the back arched up, "
                       "the hind paws set down ahead of the forepaws' place, the head low."),
            ('move-2', "The spring: driving off both hind paws, whose toes are still on the ground line, the body "
                       "stretched long and level, both forelegs reaching far forward with the paws spread, the tail "
                       "straight out behind."),
            ('move-3', "The landing: both forepaws set down wide on the ground line under the chest, the shoulders "
                       "taking the weight, the hind legs swinging forward under the belly just off the ground.")),
          again={2: "Mind this above all, since the last try got it wrong: in the last try the coat changed from figure to "
                    "figure, dark in the first two and an overall paler grey in the last two. " + RULED_LIGHT},
          gait='Run',
          sheetNote="In the keys of the run a paw that is off the ground stands only a little above the ground line.",
          pick='three keys of the lope (gathered, the spring, the landing); the giant has no row of its own in the table of clips (`game-plan/ENEMIES-behaviours.md` l.624).'),
        P('pace', 'the walk it rests at', [(187, GAIT)],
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
        P('entry', 'the entry', [(189, '1. Bounds silently over a low snow ridge, forepaws tucked tight and tail streamed flat, amber eyes locked on the rider. 2. Drops into a wide four-paw braking crouch, snow spraying ahead, fangs bared and ears pinned, eyes burning orange. 3. Creeps two slow paces sideways on the flank, ruff bristling, amber eyes tracking')],
          B("These three are its entry into the fight; the snow ridge and the snow are not painted.",
            ('entry-1', "Entry one, the bound: in the air just above the ground line, the body arched long, both "
                        "forepaws tucked tight under the chest, the hind legs trailing, the tail streamed out flat "
                        "behind, the ears forward."),
            ('entry-2', "Entry two, braking: landed in a wide crouch on all four paws, the forelegs braced out stiff in "
                        "front, the haunches low, the fangs bared, both ears pinned flat back."),
            ('entry-3', "Entry three, creeping: low and slow, the near foreleg crossed over in front of the far one in "
                        "a sideways step, the chest ruff and the mane bristled out, the head low and turned toward the "
                        "right.")),
          pick='three keys, the card\'s three poses.'),
        P('rest', 'the rest between attacks', [(190, '1. Low prowling stance with chin tucked close to the snow, tail swaying slow behind, amber eyes fixed on the rider\'s flank. 2. Shifts weight lightly from paw to paw with a soft snarl, dorsal hackles rising, eyes steady')],
          B("These two are its rest between attacks; it stands in the same place in both.",
            ('rest-1', "Rest one: the low prowling stance, all four paws on the ground line, the chin tucked close to "
                       "the ground line, the tail low behind."),
            ('rest-2', "Rest two, the weight shifts: the same stance with the weight rolled onto the near forepaw and "
                       "the far forepaw lifted a little, the lips drawn back in a snarl, the mane along the back risen "
                       "higher and spikier, the tail swung a little up.")),
          pick='two keys, the card\'s two poses; the breathing ribs, the vapour and the twitch of the tail tip between them are small motion by code and the effects.'),
        P('opening', 'the opening pose, winded', [(191, OPENING)],
          B("These two are the same winded, spent pose, breathing in and breathing out; it is open and does not guard "
            "itself, and it lies in the same place in both.",
            ('opening-1', "Winded, breath in: sunk down with the belly almost on the ground line, both forelegs splayed "
                          "wide out in front, the head hung low between the forepaws with the jaws open and the tongue "
                          "out, both ears slack, the eyes narrowed, the flanks full."),
            ('opening-2', "Winded, breath out: the same pose with the flanks drawn in and the ribs showing, the chin "
                          "on the ground line, the tail lying flat.")),
          pick='two keys of the card\'s one held pose: the breath in and the breath out ("flanks heave fast"); the warm mist is the effects\'.'),
        P('flinch', 'the flinch', [(192, '1. Skids backward off its forepaws, jaws snapping sharply at the air, amber eyes flaring wide. 2. Digs hind claws into the snow and drops straight back into a low prowl, eyes glaring')],
          B("These two are a flinch from a heavy blow.",
            ('flinch-1', "Flinch one, knocked back: thrown back onto its haunches, both forepaws off the ground line and "
                         "pulled in, the head up and the jaws snapping shut at the air, the eyes wide."),
            ('flinch-2', "Flinch two, the claws dig in: down again on all four paws, the hind legs bent hard and braced "
                         "far back, the body low, the head low and forward, glaring.")),
          pick='two keys, the card\'s two poses.',
          again={2: "Mind this above all, since the last try got it wrong: in the last try flinch one sat upright on its "
                    "haunches like a begging dog, the back standing straight up and the forepaws dangling. Flinch one "
                    "stays long and low: it skids BACKWARD, the hindquarters dropped almost onto the ground line, the "
                    "back sloping up only gently from the rump to the shoulders, both forelegs stretched stiff out in "
                    "front with the forepaws just off the ground line, the head jerked up and back and the jaws "
                    "snapping at the air. The figure is as long as image 1 and only a little taller."}),
        P('cutin-tell', 'the wind-up of the inherited Giant Cut-in', [(194, 'Tell poses (3): 1. Drops chest flat onto the snow, haunches bunched high, ears pinned back and amber eyes locked down the lane. 2. Hind claws dig deep furrows into the crust, fangs bared wide, tail straight behind, eyes burning. 3. Held coiled spring crouch vibrating with breath mist, muzzle pointed straight down the filled lane, amber eyes fierce')],
          B("These three are the wind-up of a pounce toward the right; it stays in one place, and each pose is a clearly "
            "different silhouette from the one before.",
            ('cutin-tell-1', "Wind-up one, the chest drops: the chest and both forelegs flat on the ground line, the "
                             "haunches bunched up high behind, both ears pinned flat back, the eyes fixed ahead."),
            ('cutin-tell-2', "Wind-up two, the claws dig: still chest-down, the hind legs drawn far forward under the "
                             "belly and dug in, the jaws open wide with all the fangs bared, the tail straight out "
                             "and stiff behind."),
            ('cutin-tell-3', "Wind-up three, held: the whole body coiled low and short like a spring, the back "
                             "rounded, the muzzle shut and pointing straight and level toward the right, the tail "
                             "low, the eyes bright.")),
          pick='three keys, the card\'s three poses.'),
        P('cutin-strike', 'the strike of the inherited Giant Cut-in', [(194, 'Strike poses (2): 1. Travel pose: stretched low horizontal pounce down the 2.25 L lane, paws extended, jaws wide, eyes blazing. 2. Impact pose: heavy fang-and-claw snap at the lane end, forepaws landing hard, amber eyes bright')],
          B("These two are the pounce itself, toward the right.",
            ('cutin-strike-1', "The travel: in the air just above the ground line, stretched out long, low and level, "
                               "both forelegs reaching straight ahead, the hind legs straight out behind, the jaws "
                               "wide open."),
            ('cutin-strike-2', "The impact: both forepaws slammed down on the ground line with the claws spread, the "
                               "head thrust forward and down between them with the jaws snapping shut, the haunches "
                               "still high in the air behind.")),
          pick='two keys, the card\'s own count (`game-plan/ENEMIES-behaviours.md` l.157 gives the regular\'s move three; this card dresses it on a travel pose and an impact pose), as RULED on land 4\'s by the lead (Dec 4, 2026, 3:53 PM MT).'),
        P('cutin-recovery', 'the recovery of the inherited Giant Cut-in', [(194, 'Recovery poses (3, 0.60 s): 1. Skids half a pace on wide paws, snow puffing ahead, eyes tracking. 2. Gathers hind legs back under the hips, ruff shaking off snow, eyes steady. 3. Settles into low prowling rest, amber eyes locked on the rider')],
          B("These three are the recovery after the pounce; it is open, and none of the three looks like a wind-up: the "
            "chest is never flat on the ground and the haunches are never bunched high.",
            ('cutin-recovery-1', "Recovery one, the skid: all four legs braced wide and stiff, the paws splayed on the "
                                 "ground line, the body leaning back against the slide, the head up."),
            ('cutin-recovery-2', "Recovery two, gathering: the hind legs stepped in under the hips, the body level, "
                                 "the ruff and the mane shaken out wide and ragged, the head turned a little to "
                                 "the side."),
            ('cutin-recovery-3', "Recovery three: the low prowling stance of image 1, the head turned back over the "
                                 "near shoulder toward the left.")),
          pick='three keys, the card\'s three poses.',
          again={2: "Mind this above all, since the last try got it wrong: in the last try the coat grew paler from figure "
                    "to figure, and the last two figures were turned toward the camera. Every figure here has exactly "
                    "the dark slate coat of image 1, as dark as image 1, and every body is seen from the same side as "
                    "image 1; only the head turns, and only a little."}),
        P('pounce-tell', 'the wind-up of Pounce Chain', [(195, 'Tell poses (3 per pounce): 1. Pivots sharply on the forepaws to face the rider\'s new bearing, haunches dropping low, amber eyes locking. 2. Haunches coil tight with snow kicking from the hind claws, jaws parting wide, eyes burning orange. 3. Held taut spring poise at the back of the filled lane, dorsal mane bristling, amber eyes fierce')],
          B("These three are the wind-up of one pounce of a chain of three; it stays in one place, and each pose is a "
            "clearly different silhouette from the one before and from the wind-up of its single pounce: the chest never "
            "lies on the ground.",
            ('pounce-tell-1', "Wind-up one, the pivot: both forepaws planted together, the body swung round them with "
                              "the hind legs stepping wide to the side, the haunches dropping low, the head already "
                              "turned toward the right."),
            ('pounce-tell-2', "Wind-up two, the haunches coil: the haunches sunk low and tight over the hind paws, "
                              "the forelegs straight and propped, the chest high, the jaws parted wide."),
            ('pounce-tell-3', "Wind-up three, held: drawn taut, the weight far back over the bent hind legs, the "
                              "forepaws light on the ground line, the head level and forward, the mane along the "
                              "neck and the back bristled up to its full height.")),
          pick='three keys, the card\'s three poses, used for each of the three pounces.'),
        P('pounce-strike', 'a pounce of Pounce Chain: its travel, its impact and the crouch between two', [(195, POUNCE)],
          B("These three are one pounce of the chain, toward the right, and the crouch it lands in.",
            ('pounce-travel-1', "The travel: a full-stretch leap, higher above the ground line than any other pose, "
                                "the back arched, the forelegs reaching forward and down with the claws spread, the "
                                "hind legs trailing, the fangs bared."),
            ('pounce-strike-1', "The impact: touching down on the forepaws with the head turned sideways in a "
                                "snapping bite, the near forepaw raking down across the front, the hind legs still "
                                "off the ground line."),
            ('pounce-crouch-1', "The spring crouch: landed with all four paws close together under the body, the "
                                "legs bent deep, the body compressed short and twisted, the head already turned to "
                                "look another way.")),
          pick='one key of the travel and one of the impact for all three pounces (the card: "2 per pounce") and one key of the crouch between two (the card: "a 0.15 s spring crouch").'),
        P('pounce-recovery', 'the recovery of Pounce Chain', [(195, 'Recovery poses (3, 1.0 s open after the third pounce): 1. Skids long across the snow into the open Opening pose, forelegs splayed and jaws panting mist. 2. Holds the panting open sprawl while chest heaves and ears droop, amber eyes blinking. 3. Scrambles back onto all four paws into prowling rest, eyes refocusing')],
          B("These three are the recovery after the chain; it is open and spent.",
            ('pounce-recovery-1', "Recovery one, the long skid: sliding on its chest and belly, both forelegs splayed "
                                  "wide out in front, the hind legs trailing out behind, the jaws open."),
            ('pounce-recovery-2', "Recovery two, the sprawl: lying sprawled, the belly on the ground line, the chest "
                                  "full, the head lifted a little with the jaws open and the tongue out, both ears "
                                  "drooped, the eyes half shut."),
            ('pounce-recovery-3', "Recovery three, scrambling up: the forelegs pushed up straight and the chest "
                                  "raised, the hind legs still folded under it, the head lifting toward the right.")),
          pick='three keys, the card\'s three poses.'),
        P('death', 'the death', [(193, DEATH)],
          B("These three are its death; the snow, the mist and the frost fur in the air are not painted.",
            ('death-1', "Death one, the forelegs fold: both forelegs folded under it, the chest and the near shoulder "
                        "going down onto the ground line, the body rolling sideways, the hind legs still up, the jaws "
                        "slack and open, the eyes dim."),
            ('death-2', "Death two, on its flank: lying stretched out on its side on the ground line, the legs "
                        "straight out, the tail flat, pale frost spread over the lower half of the coat, the eye shut."),
            ('death-3', "Death three, the last of it: the same body lying on its side, flatter and smaller, sunk low "
                        "to the ground line, pale with frost all over.")),
          pick='three keys, the card\'s three poses: the last is the low remains the code fades; the spray of frost fur, the mist and the fade are laid by code and by the effects, not painted into a key.'),
    ],
}

# The lead's ruling of Dec 4, 2026, 8:22 PM MT on what the sheets ask (no change of the look): the tail low and close
# unless a pose says where it is; the eyes large and bright (both in `whole` already); AND a paler light along the
# back, the shoulder and the near legs, so the drawing inside the coat reads at the game's size. It is asked of every
# sheet that was not yet taken when it was ruled, as the sheet's note; the lope (t1_move, taken at 8:20 PM MT, before
# the ruling) is asked it as the last paragraph of its second take, so its first take's prompt stays as it was sent.
for piece in BODY['pieces']:
    if piece['piece'] != 'move':
        piece['sheetNote'] = (RULED_LIGHT + ' ' + piece.get('sheetNote', '')).strip()

if __name__ == '__main__':
    plan = prepare(BODY, HERE)
    print(f"{plan['name']}: {len(plan['takes'])} takes prepared, {len(plan['keys'])} keys, {len(plan.get('made', []))} made")
