#!/usr/bin/env python3
"""The Giant Gloam Hound, prepared up to the take: what is its own. Writes passed-in/, original/prompts.json,
prepared.json and RECIPE.md of this folder through src/world/bodies/big/dev/prepare.py. No picture model is called.
Run: python3 assets-src/body-la7-giant-gloam-hound/make-prompts.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'src', 'world', 'bodies', 'big', 'dev'))
from prepare import prepare, P, B

CARD = 'game-plan/boss-cards/LA7-gloaming-glade.md'
GAIT = 'four long legs; runs in a low springing lope like a hare'
ENTRY = 'Entry: 1, it bounds over the toadstool ring; 2, lands, ears flattening; 3, it sits up tall, ears straight, amber eyes on the rider'
REST = "Rest: 1, crouched; 2, ears turning like a hare's; 3, a sniff"
OPENING = 'Opening pose: lying flat on its belly, legs splayed, ears drooped over its back, panting. Held and breathing'
FLINCH = 'Flinch: 1, ears clapped flat; 2, a hop sideways; 3, it crouches again'
DEATH = 'Death: 1, it stumbles mid-bound; 2, rolls on its side; 3, lies still, ears last to fall; 4, dissolves into ivory motes and moss-dust, fading'
CUT_TELL = "Tell 3: it drops low with ears flat; hind legs bunch under it; eyes on the lane's end (held)"
CUT_STRIKE = ("Strike 3 (the behaviours file's 3/3/3 set): the drive off the hind legs; travel, a long hare-like bound, "
              "airborne and stretched; the landing crouch at the lane's end as it skids in")
CUT_RECOVERY = 'Recovery 3: skids round; ears up; turns to the rider'
STEP = ("Step keys (to be drawn): 1, the giant folds into its streaks; 2, it stretches along the taut step ribbon; 3, it "
        "lands in the copy's place, feet set")
POUNCE_TELL = 'Tell 3 for the first lane: drops low; hind legs bunched; ears laid flat along the back (held)'
POUNCE_STRIKE = 'Strike 3 per bound, the Cut-in set: drive; travel; landing crouch'
POUNCE_RECOVERY = 'Recovery 3: it lands sprawled; flanks heaving; ears drooping, open (`open_bonus_giant`)'

AGAIN = ("Mind this above all, since the last try got it wrong: the last try's nose touched the right edge of "
                     "the picture. The whole hound, from the tip of its nose to its tail and from the tips of both ears "
                     "to the claws of all four paws, stands inside the picture with a clear empty margin on every side, "
                     "and the widest margin is on the right, in front of the nose. Draw the hound a little smaller if "
                     "that is what it takes.")

# LAND 7 HAS NO APPROVED SHEET OF ITS BODIES: the approved pictures of the land are the land's own painting, LA7, alone.
# The plan's Round 5 drew this giant (EN32-4, `references/SHEETS-PLAN.md` l.1215), a WORKING picture of the plan that
# Brandon has not seen by itself (`kit/06-ASSETS.md` l.309). So the picture cut and passed first is the clean original
# of EN32-4, the giant itself, and the approved sheet passed for the style is the Keep's EN3, its elites and giants.
# What the earlier lands taught is asked from the first take: the tail low and close, so that the body fills the
# picture (asked the same of land 6's Hellhound), a standing reference pose and a clear margin all round.
BODY = {
    'id': 'enemy_la7_giant_gloam_hound', 'name': 'Giant Gloam Hound', 'land': 7, 'landName': 'Gloaming Glade',
    'giantOf': 'Pack Flanker',
    'card': {'file': CARD, 'from': 217, 'to': 229, 'head': '## Giant Gloam Hound (giant of the Pack Flanker)'},
    'toDraw': {'line': 219, 'quote': 'Picture: to be drawn'},
    'parent': {'key': 'EN32-4', 'name': 'Giant Gloam Hound', 'slug': 'gloam-hound', 'where': 'only', 'seed': (848, 484),
               'sheet': 'references/drafts/round-5/clean/Rouge lite Game - Round 5 EN32-4 - Clean - 1536x1024.webp',
               'blob': '56537eab65d43195632a6b73c8440353597f68e1',
               'working': {'round': 'Round 5',
                           'style': 'references/approved/Dusk Knight - Approved - EN3 - Borderland Keep elites and giants - 1672x941.png',
                           'styleBlob': 'b9d5c63e6f706eab3ac0eb7da9473aa999f1e016',
                           'styleIs': 'the elites and giants of its first land',
                           'rule': ('kit/06-ASSETS.md', 309, 'Working: every picture of Rounds 5, 6 and 7'),
                           'use': ('kit/06-ASSETS.md', 313, 'A working picture is what a part is built from')}},
    'gait': {'card': 'Run', 'rest': 'Walk', 'line': 220, 'quote': 'runs in a low springing lope like a hare'},
    'opening': {'line': 223, 'quote': OPENING,
                'ideaLine': 619, 'ideaQuote': 'sits back on its haunches, wings drooped, tongue out, chain collar slack'},
    'apart': {'line': 220, 'quote': 'Painted apart: the ears (stream back and ease up); the tail; the head'},
    'counts': [(226, 'Tell 3', 'cutin-tell'), (226, 'Strike 3', 'cutin-strike'), (226, 'Recovery 3', 'cutin-recovery'),
               (228, 'Tell 3', 'pounce-tell'), (228, 'Recovery 3', 'pounce-recovery')],
    'maxFigures': 4,
    # The first take's nose touched the right edge of the tool's canvas (29 px of paint on it); a second take, by the
    # lead's ruling of Dec 6, 2026, 4:50 PM MT: "a second take of the Hound (the nose off the edge)".
    # THE SECOND TAKE CAME EMPTY (the tool's file holds no paint at all: every pixel's alpha is 0), so the same
    # words are asked once more as take 3.
    'lookAgain': {2: AGAIN, 3: AGAIN},
    'words': {
        'who': ("a huge, lean, long-legged fae hound built like a hare-eared wolf, with shaggy ivory-bone fur along its "
                "back, neck and legs and slate blue-grey fur on its flanks and belly, the ribs faint under the fur, two "
                "very long upright hare-like ears, each longer than its head, dark slate on the back and dusty pink "
                "inside, a long narrow muzzle with a dark nose and bared fangs, amber eyes, dark claws on long narrow "
                "paws, a bushy ivory tail tipped with slate, and round its neck a collar of pale twisted birch root "
                "set with long root spikes, with small green leaves still on it."),
        'same': ("the same lean long-legged build, the same ivory-bone fur with slate blue-grey flanks and belly, the "
                 "same two very long hare-like ears, amber eyes and narrow muzzle, the same spiked birch-root collar "
                 "with its small green leaves, the same bushy ivory tail and colours"),
        'look': ("It is the same lean fae hound as image 1: long-legged and deep-chested with a narrow waist, in shaggy "
                 "ivory-bone fur with slate blue-grey flanks and belly, two very long hare-like ears, dark slate on the "
                 "back and dusty pink inside, a long narrow muzzle with a dark nose and bared fangs, amber eyes, dark "
                 "claws on long narrow paws, and a collar of pale twisted birch root set with long root spikes round "
                 "its neck. In this painting: the ribs show faintly under the fur of the flank; each ear is longer than "
                 "the whole head and both stand up and lean a little back; and the root collar carries small green "
                 "leaves still growing on it. Unlike image 1 it is not running: it stands in a low, wary stalk on all "
                 "four long legs, all four paws flat on the ground and set apart, the legs a little bent, the back "
                 "level, the head carried low and forward at the height of the shoulders, the fangs bared. Its tail is "
                 "smaller than in image 1 and is carried LOW and close: it hangs down behind the hind legs and curls "
                 "in toward the hocks, no longer than a hind leg; it does not stream out behind the body, so that the "
                 "body from nose to rump fills the width of the picture. Its two amber eyes are large enough to be seen "
                 "from far off."),
        'gear': ("In every figure: it is one hound with four legs, one head, two ears and one tail; it wears the one "
                 "collar of birch root with its spikes and small green leaves and nothing else: no chain, no saddle, "
                 "no armour and no rider. It has no wings and no horns. The fur is ivory-bone and slate blue-grey, the "
                 "ears dark slate outside and dusty pink inside, the collar a pale root-wood, the leaves a soft green, "
                 "the eyes amber; nothing on it glows and there is no teal, no magenta and no crimson anywhere on it "
                 "and no blood. No moss, no toadstools, no motes, no dust and no grass are painted. No marks, no signs "
                 "and no letters on anything."),
        'whole': ("Unless a pose says where the tail is, it is carried low and close behind the hind legs, no longer "
                  "than a hind leg; the tips of both ears, all four paws with their claws, every spike of the collar "
                  "and the tip of the tail stand whole inside the picture; the two amber eyes are painted large enough "
                  "to be seen from far off."),
    },
    'pieces': [
        P('move', 'the lope, the card\'s gait', [(220, GAIT)],
          B("These three are keys of its run, a low springing lope like a hare's, so that the keys played in a loop "
            "read as bounding; the back stays low in all three and the ears stream back:",
            ('move-1', "Lope one, gathered: the hind paws swung far forward under the belly and landing outside the "
                       "forepaws, the back arched high like a hare's, the forepaws just leaving the ground line, the "
                       "head low and forward, both ears laid back along the neck."),
            ('move-2', "Lope two, the spring: stretched out long in the air just above the ground line, the forelegs "
                       "reaching forward and the hind legs kicked out straight behind, the back flat, both ears "
                       "streaming straight back, the tail in line with the back."),
            ('move-3', "Lope three, the landing: both forepaws down on the ground line and taking the weight, the "
                       "shoulders low, the hindquarters still high in the air with the hind legs folding forward, the "
                       "ears lifting a little off the neck.")),
          gait='Run',
          sheetNote="In the keys of the run a paw that is off the ground stands only a little above the ground line.",
          pick='three keys of the lope (gathered, the spring, the landing); the giant has no row of its own in the table of clips (`game-plan/ENEMIES-behaviours.md` l.624). The ears streaming back and easing up between them are small motion by code: the parts the card names as painted apart are not prepared as layers.'),
        P('pace', 'the walk it rests at', [(220, GAIT)],
          B("These three are keys of its walk, a slow wary stalk on long legs with the head low, so that the keys "
            "played in a loop read as walking; the back stays level and at the same height in all three:",
            ('pace-1', "Walk one: the near foreleg stepped forward with its paw flat on the ground line and the near "
                       "hind leg back, the far foreleg back and the far hind leg forward, the ears upright."),
            ('pace-2', "Walk two, passing: the legs gathered closer under the body, the far forepaw lifted just off "
                       "the ground line and swinging through, the head a little lower, one ear turned back."),
            ('pace-3', "Walk three, the opposite step of figure 2: the far foreleg stepped forward with its paw flat "
                       "on the ground line and the far hind leg back, the near foreleg back and the near hind leg "
                       "forward, the ears upright.")),
          gait='Walk',
          pick='a walk of three keys beside the run, since the card\'s gait is a run and a giant in a rest stands or walks at Walk (the lead, Dec 4, 2026, 6:12 AM MT); the card names no walk, so these keys stand on the rule and not on a line of the card.'),
        P('entry', 'the entry', [(221, ENTRY)],
          B("These three are its entry into the fight; the ring of toadstools it bounds over is not painted.",
            ('entry-1', "Entry one, the bound: high in the air above the ground line at full stretch, the forelegs "
                        "reaching forward and down, the hind legs trailing straight behind, both ears streaming back, "
                        "the amber eyes fixed ahead."),
            ('entry-2', "Entry two, the landing: all four paws down on the ground line, the legs bent deep and the "
                        "chest low, both ears pressed flat back along the neck, the head level."),
            ('entry-3', "Entry three, sat up tall: sitting on its haunches with the forelegs straight and close "
                        "together, the chest high and the neck stretched up, both ears standing straight up at their "
                        "full length, the head turned to look ahead toward the right with wide amber eyes.")),
          pick='three keys, the card\'s three poses.'),
        P('rest', 'the rest between attacks', [(222, REST)],
          B("These three are its rest between attacks; it crouches in the same place in all three.",
            ('rest-1', "Rest one: crouched low on all four bent legs, the belly close to the ground line, the head "
                       "level and watching ahead, both ears upright."),
            ('rest-2', "Rest two, the ears: the same crouch, one ear turned forward and the other swivelled round to "
                       "point behind, like a hare listening, the head still."),
            ('rest-3', "Rest three, the sniff: the same crouch with the neck stretched forward and up and the muzzle "
                       "lifted, the nose raised and the nostrils wide, the mouth shut, both ears tipped back.")),
          pick='three keys, the card\'s three poses; the ear swivels and the breath between them are small motion by code.'),
        P('opening', 'the opening pose, winded', [(223, OPENING)],
          B("These two are the same winded, spent pose, breathing in and breathing out; it is open and does not guard "
            "itself, and it lies in the same place in both.",
            ('opening-1', "Winded, breath in: lying flat on its belly on the ground line, the forelegs splayed out "
                          "ahead and the hind legs splayed out to the sides, both long ears drooped limp back over "
                          "its shoulders and back, the chin just off the ground, the mouth open and the tongue out, "
                          "panting, the ribs lifted and the flanks full."),
            ('opening-2', "Winded, breath out: the same pose with the flanks sunk and the ribs showing more, the chin "
                          "resting on the ground line between the forepaws, the tongue out, the ears lying flat.")),
          pick='two keys of the card\'s one held pose: the breath in and the breath out ("Held and breathing").'),
        P('flinch', 'the flinch', [(224, FLINCH)],
          B("These three are a flinch from a heavy blow.",
            ('flinch-1', "Flinch one, ears clapped flat: the head jerked back and down between the shoulders, both "
                         "ears clapped flat against the neck, the eyes shut tight, the forelegs braced stiff."),
            ('flinch-2', "Flinch two, the hop sideways: all four paws just off the ground line, the body twisted and "
                         "tilted toward the viewer as it springs aside, the legs tucked, the ears still flat."),
            ('flinch-3', "Flinch three: landed in a low crouch on all four paws, the head low and the fangs bared, "
                         "both ears rising again.")),
          pick='three keys, the card\'s three poses.'),
        P('cutin-tell', 'the wind-up of the inherited Cut-in', [(226, CUT_TELL)],
          B("These three are the wind-up of a charge along a lane toward the right; it stays in one place, and each "
            "pose is a clearly different silhouette from the one before.",
            ('cutin-tell-1', "Wind-up one: the chest dropped almost to the ground line with the forelegs stretched "
                             "out ahead, the hindquarters still up, both ears laid flat back."),
            ('cutin-tell-2', "Wind-up two: the hind legs drawn far forward and bunched tight under the belly, the "
                             "back arched like a drawn bow, the hind paws planted, the ears flat."),
            ('cutin-tell-3', "Wind-up three, held: the whole body coiled low and still, the head stretched forward "
                             "just above the ground line with the amber eyes wide and fixed far ahead to the right, "
                             "the ears flat, the claws of the forepaws dug in.")),
          pick='three keys, the card\'s three poses.'),
        P('cutin-strike', 'the strike of the inherited Cut-in, and each bound of Pounce Chain', [(226, CUT_STRIKE), (228, POUNCE_STRIKE)],
          B("These three are the charge itself, one long bound toward the right; no trail is painted.",
            ('cutin-strike-1', "The drive: the hind legs thrust out straight behind and still touching the ground "
                               "line, the body launched forward and up at a low slant, the forelegs lifted and "
                               "tucked, the ears streaming back."),
            ('cutin-strike-2', "The travel: airborne and stretched to its full length above the ground line, the "
                               "forelegs reaching far forward, the hind legs straight out behind, the back flat, the "
                               "jaws open, both ears and the tail streaming straight back in line with the body."),
            ('cutin-strike-3', "The landing crouch: all four paws down on the ground line and skidding, the forelegs "
                               "braced stiff ahead, the hindquarters sunk low and swung a little round, the head "
                               "low, the ears thrown forward by the stop.")),
          pick='three keys, the card\'s three poses ("the behaviours file\'s 3/3/3 set"); the same three are each bound of Pounce Chain, as the card says (l.228: "the Cut-in set"), and the third is the crouch held between two bounds. The lane is the mark\'s.'),
        P('cutin-recovery', 'the recovery of the inherited Cut-in', [(226, CUT_RECOVERY)],
          B("These three are the recovery after the charge; it is open, and none of the three looks like a wind-up.",
            ('cutin-recovery-1', "Recovery one, skidding round: the hindquarters slid out wide to the side, the body "
                                 "bent in a curve, the forepaws planted, the head turning back over the shoulder "
                                 "toward the left."),
            ('cutin-recovery-2', "Recovery two, ears up: standing on all four legs with the body turned toward the "
                                 "left, both ears raised straight up, the head high."),
            ('cutin-recovery-3', "Recovery three: turned back to face right in the stalk of image 1, the head low "
                                 "and forward, the amber eyes ahead.")),
          pick='three keys, the card\'s three poses.'),
        P('step', 'the step of the land rule, Fae Glamour', [(227, STEP)],
          B("These three are one very quick step to another place, toward the right; the streaks, the ribbon and the "
            "copy are not painted: each figure is the hound's own solid body alone.",
            ('step-1', "Step one, folding: the body drawn in small and tight, the back rounded high, all four legs "
                       "folded under the belly with the paws together, the head tucked down to the chest and both "
                       "ears wrapped back along the spine."),
            ('step-2', "Step two, stretched: the body pulled out very long and thin in the air above the ground "
                       "line, a single straight line from the nose to the tip of the tail, the forelegs straight "
                       "out ahead and the hind legs straight out behind, the ears flat along the back."),
            ('step-3', "Step three, landed: standing square with all four paws flat on the ground line and set "
                       "apart, the legs straight, the head up and level, both ears upright.")),
          pick='three keys, the card\'s three step keys, the hound\'s solid body alone: "its streaks" and "the taut step ribbon" are the effects\' and the copy is the code\'s (a teal-white copy is not painted here: the keys carry no teal).'),
        P('pounce-tell', 'the wind-up of Pounce Chain', [(228, POUNCE_TELL)],
          B("These three are the wind-up of a chain of three bounds toward the right; it stays in one place, and each "
            "pose is a clearly different silhouette from the one before and from the wind-up of its single charge: "
            "the head is carried up, not along the ground.",
            ('pounce-tell-1', "Wind-up one: dropped low on all four bent legs with the belly near the ground line, "
                              "the head up and forward, both ears still upright."),
            ('pounce-tell-2', "Wind-up two: the hind legs bunched tight under the body and the rump raised high "
                              "above the shoulders, the forelegs straight and braced, the ears tipping back."),
            ('pounce-tell-3', "Wind-up three, held: the same raised rump and bunched hind legs, both long ears laid "
                              "flat along the whole length of the back so that their tips reach the hips, the head "
                              "up and the fangs bared.")),
          pick='three keys, the card\'s three poses, asked apart from the Cut-in\'s wind-up by the head carried up and the rump raised.'),
        P('pounce-recovery', 'the recovery of Pounce Chain', [(228, POUNCE_RECOVERY)],
          B("These three are the recovery after the third bound; it is open and spent.",
            ('pounce-recovery-1', "Recovery one, sprawled: landed flat with the forelegs slid out ahead and the hind "
                                  "legs splayed, the chin on the ground line, the ears thrown forward over the "
                                  "head."),
            ('pounce-recovery-2', "Recovery two, flanks heaving: pushed up onto the forelegs with the hindquarters "
                                  "still down, the ribs showing and the flanks swollen with breath, the mouth open "
                                  "and the tongue out."),
            ('pounce-recovery-3', "Recovery three, ears drooping: standing unsteady on all four legs with the head "
                                  "hung low, both long ears drooped down on either side of the head, the mouth "
                                  "open.")),
          pick='three keys, the card\'s three poses.'),
        P('death', 'the death', [(225, DEATH)],
          B("These three are its death; the motes and the dust are not painted.",
            ('death-1', "Death one, the stumble: pitched forward in mid-bound just above the ground line, the "
                        "forelegs buckling under the chest and the hindquarters thrown up, the head twisted aside, "
                        "the ears flung forward."),
            ('death-2', "Death two, rolled: fallen on its side on the ground line with the back toward the viewer "
                        "and all four legs in the air, slack, the head on the ground, both ears still standing up."),
            ('death-3', "Death three, still: lying on its side on the ground line, flatter and smaller, the legs "
                        "stretched out limp, the eyes shut, both long ears fallen and lying flat on the ground "
                        "line behind the head.")),
          pick='three keys of the card\'s four poses: the fourth is "dissolves into ivory motes and moss-dust, fading", the effects\' motes and the code\'s fade over the third key. "Ears last to fall" is read as: the ears stand in the second key and lie in the third.'),
    ],
}

if __name__ == '__main__':
    plan = prepare(BODY, HERE)
    print(f"{plan['name']}: {len(plan['takes'])} takes prepared, {len(plan['keys'])} keys, {len(plan.get('made', []))} made")
