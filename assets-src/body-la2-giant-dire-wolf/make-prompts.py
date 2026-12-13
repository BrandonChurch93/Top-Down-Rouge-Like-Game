#!/usr/bin/env python3
"""The Giant Dire Wolf, prepared up to the take: what is its own. Writes passed-in/, original/prompts.json,
prepared.json and RECIPE.md of this folder through src/world/bodies/big/dev/prepare.py. No picture model is called.
Run: python3 assets-src/body-la2-giant-dire-wolf/make-prompts.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'src', 'world', 'bodies', 'big', 'dev'))
from prepare import prepare, P, B

CARD = 'game-plan/boss-cards/LA2-blackwood-weald.md'
BEHAVIOURS = 'game-plan/ENEMIES-behaviours.md'

BODY = {
    'id': 'enemy_la2_giant_dire_wolf', 'name': 'Giant Dire Wolf', 'land': 2, 'landName': 'Blackwood Weald',
    'giantOf': 'Pack Flanker',
    'card': {'file': CARD, 'from': 194, 'to': 201},
    'parent': {'key': 'EN12-2', 'name': 'Dire Wolf', 'slug': 'dire-wolf', 'where': 'top middle', 'seed': (800, 250),
               'sheet': 'references/approved/Dusk Knight - Approved - EN12 - Blackwood Weald regular enemies 1 to 5 - 1672x941.png',
               'blob': '8a322b0fde5655a6f93283589fc8b47ffbbf6eb4'},
    'gait': {'card': 'Run', 'rest': 'Walk', 'line': 196, 'quote': 'wide Run arcs with head held low'},
    'opening': {'line': 198, 'quote': 'Opening, hindquarters sit and forepaws spread, ears splay and eyes lower; pale ribs pump',
                'ideaLine': 619, 'ideaQuote': 'sits back on its haunches, wings drooped, tongue out, chain collar slack'},
    'apart': {'line': 197, 'quote': 'Painted apart: long jaws, eye and ear, ruff, paws, tail'},
    'counts': [(199, 'Tell 4', 'cutin-tell'), (199, 'Recovery 3', 'cutin-recovery'), (200, 'Tell 4', 'pounce-tell'),
               (200, 'Three impacts', 'pounce-strike'),
               (200, 'One travel key', 'pounce-travel')],
    'maxFigures': 4,
    'words': {
        'who': ("a huge, lean, rangy wolf with a body longer than a horse, a shaggy tawny-ochre coat darkening to dark umber "
                "brown along the back, a thick bristling cream-white ruff round the neck and chest, long legs with big "
                "pale-clawed paws, a long bushy tail, long jaws with pale fangs, an amber eye, pointed ears, and a few dry leaves "
                "and burrs caught in its fur. It wears nothing: no collar, no chains, no saddle, and it has no wings, no horns "
                "and no rider."),
        'same': ("the same tawny and dark brown coat, cream-white ruff, long jaws, amber eye, pointed ears, long legs, big paws, "
                 "bushy tail and colours"),
        'look': ("It is the same lean, rangy wolf grown huge: a body longer than a horse, a shaggy tawny-ochre coat darkening "
                 "to dark umber brown along the back, a thick bristling cream-white ruff round the neck and chest, long legs "
                 "with big pale-clawed paws, a long bushy tail, long jaws open on pale fangs, an amber eye, the ears laid flat, "
                 "and a few dry leaves and burrs caught in its fur. It runs low and stretched out toward the right with the "
                 "head held low, in the pose of image 1."),
        'gear': ("In every figure: it is one wolf on four legs and it wears nothing, no collar, no chains, no saddle, no armour; "
                 "it has no wings and no horns; the cream-white ruff is round its neck; all four legs, the tail and both ears "
                 "are in sight unless the pose hides one behind the body. Its eye is amber and nothing on it glows. Its colours "
                 "are tawny, umber and cream; there is no magenta, no crimson and no red anywhere on it but the inside of the "
                 "mouth. No marks, no signs and no letters on anything."),
    },
    'pieces': [
        P('move', 'the run, the card\'s gait', [(196, 'wide Run arcs with head held low')],
          B("These three, with figure 1 as the fourth, are the keys of its run, a low, long gallop with the head held low and "
            "level in every key, so that figures 2, 3, 1 and 4 played in a loop read as running; the line of the back stays "
            "at almost the same height:",
            ('move-1', "Gathered: all four paws bunched close together under the belly, the back arched up, the hind paws set "
                       "down ahead of where the forepaws stand, the head low and level."),
            ('move-2', "The launch: the hind legs driving straight out behind with the hind paws still on the ground line, the "
                       "forelegs lifted and reaching forward, the body beginning to stretch."),
            ('move-3', "The landing: the forepaws set down on the ground line under the chest, the hind legs swinging forward "
                       "beneath the belly, off the ground, the back beginning to arch.")),
          gait='Run',
          sheetNote="In the keys of the run a paw that is off the ground stands only a little above the ground line.",
          pick='three painted keys of the run and the look as its fourth (the look is the wolf at full stretch, as the approved regular is painted): four keys of the gait, as the Keep\'s giant has, on a sheet of four figures.'),
        P('pace', 'the walk it rests at', [(196, 'wide Run arcs with head held low')],
          B("These three are keys of its slow prowling walk, the head held low; the paws stay on or close to the ground line "
            "and the line of the back stays at the same height:",
            ('pace-1', "Walk one: the foreleg nearer the viewer and the hind leg farther from the viewer both set forward, the "
                       "other two legs set back, all four paws on the ground line; the tail low."),
            ('pace-2', "Walk two, passing: the near foreleg straight under the shoulder, the far foreleg lifted and bent, the "
                       "hind legs close together under the hips."),
            ('pace-3', "Walk three, the opposite step of figure 2: the far foreleg and the near hind leg set forward, the near "
                       "foreleg and the far hind leg set back, all four paws on the ground line.")),
          gait='Walk',
          pick='a walk of three keys beside the run, since the card\'s gait is Run and a giant in a rest stands or walks at Walk (the lead, Dec 4, 2026, 6:12 AM MT); the card names no walk, so these keys stand on the rule and not on a line of the card. The fourth key of the walk\'s loop is pace-2 mirrored in time (pace-1, pace-2, pace-3, pace-2).'),
        P('entry', 'the entry', [(198, 'entry, nose through gap, paws flash, ruff rises and eyes fix')],
          B("These three are its entry into the fight.",
            ('entry-1', "Entry one, the nose through the gap: crouched low and creeping, the chest near the ground line, the "
                        "nose pushed far forward and low, the ears laid back, the tail straight out behind."),
            ('entry-2', "Entry two, the paws flash: it bounds, both forepaws flung forward with the claws spread, the forequarters "
                        "off the ground, the hind legs driving from the ground line."),
            ('entry-3', "Entry three, the ruff rises and the eyes fix: standing square on all four paws, the ruff bristled up "
                        "big round the neck, the head raised and level, the amber eye fixed on the right, the lips lifted off "
                        "the fangs.")),
          pick='three keys, one for each of the card\'s three phrases.'),
        P('rest', 'the rest between attacks', [(198, 'Rest, ears pivot and nose twitches')],
          B("These three are its rest between attacks; it stands square on all four paws in the same place in all three, the "
            "head level, the mouth shut.",
            ('rest-1', "Rest one: both ears pricked forward, the eye on the right, the tail low."),
            ('rest-2', "Rest two, the ears pivot: one ear turned back and the other still forward, nothing else moved."),
            ('rest-3', "Rest three, the nose twitches: the nose lifted a little and pushed forward, the muzzle wrinkled, both "
                       "ears forward again.")),
          pick='three keys (still; the ears pivot; the nose twitches), as the Keep\'s giant rests on three.'),
        P('opening', 'the opening pose, winded', [(198, 'Opening, hindquarters sit and forepaws spread, ears splay and eyes lower; pale ribs pump')],
          B("These two are the same winded, spent pose, breathing in and breathing out; it is open and does not guard itself.",
            ('opening-1', "Winded, breath in: it sits back on its hindquarters, the forelegs straight and the forepaws spread "
                          "wide apart on the ground line, the head hung low, the ears splayed out sideways, the eye looking "
                          "down, the mouth open, panting; the pale rib cage swelled out."),
            ('opening-2', "Winded, breath out: the same sitting pose with the ribs drawn in, the flank hollow, the head a "
                          "little lower, the mouth still open.")),
          pick='two keys, the breath in and the breath out, so that the hold is alive by paint as well as by code (the card, l.5); the Keep\'s giant has one key and breathes by code.'),
        P('flinch', 'the flinch', [(198, 'Flinch, muzzle turns and near paw lifts, then ruff steadies')],
          B("These three are a flinch from a heavy blow; the paws stay near the same place.",
            ('flinch-1', "Flinch one, the muzzle turns: the head jerked round and away from the right, the muzzle pointing back "
                         "over the shoulder, the eye shut tight, the ruff blown up."),
            ('flinch-2', "Flinch two, the near paw lifts: the weight rocked back on the hind legs, the forepaw nearer the viewer "
                         "lifted off the ground and held bent against the chest, the head still half turned."),
            ('flinch-3', "Flinch three, the ruff steadies: the paw set down again, the head back to the front, the ruff lying "
                         "smooth, all four paws planted square.")),
          pick='three keys, as the Keep\'s giant flinches on three.'),
        P('cutin-tell-a', 'the wind-up of the inherited Giant Cut-in, its first two keys', [(199, 'Tell 4: eyes across muzzle, forepaw spreads; tail tips inward; hips tuck and ears flatten; teeth level along line')],
          B("These two are the first half of the wind-up of a short straight lunge toward the right; the paws stay planted in "
            "the same place, and each pose is a clearly different silhouette from the one before.",
            ('cutin-tell-1', "Wind-up one, the eyes across the muzzle and the forepaw spreads: it halts, the head lowered, the "
                             "eye sighting along the muzzle toward the right, one forepaw stretched forward and planted with "
                             "its toes spread wide."),
            ('cutin-tell-2', "Wind-up two, the tail tips inward: the body sinking lower, the tail curled in against the flank "
                             "with its tip turned inward, the head still low and sighting."))),
        P('cutin-tell-b', 'the wind-up of the inherited Giant Cut-in, its last two keys', [(199, 'Tell 4: eyes across muzzle, forepaw spreads; tail tips inward; hips tuck and ears flatten; teeth level along line')],
          B("These two are the second half of the wind-up of a short straight lunge toward the right; the paws stay planted in "
            "the same place.",
            ('cutin-tell-3', "Wind-up three, the hips tuck and the ears flatten: the hips tucked under, the hind legs gathered "
                             "and bunched beneath the body, the back rounded, both ears laid flat back."),
            ('cutin-tell-4', "Wind-up four, held, the teeth level along the line: fully coiled in a low crouch, the chest "
                             "near the ground line, the head and the long muzzle dead level and pointing right, the lips drawn "
                             "back and the teeth bared in one level line, the hind legs loaded like springs."))),
        P('cutin-strike', 'the strike of the inherited Giant Cut-in',
          [(199, 'Impact: jaw leads under pale ruff; travel: spine lengthens as legs skim low'),
           (BEHAVIOURS, 155, 'S1 drives at launch, S2 extends in travel, S3 lands at the endpoint or earlier blocked stop'),
           (BEHAVIOURS, 157, '3 / 3 / 3, repainted at 2.5x')],
          B("These three are the lunge itself, toward the right.",
            ('cutin-strike-1', "Strike one, the launch: the hind legs driving off the ground line, the open jaws leading the "
                               "whole body, thrust forward under the pale ruff, the forelegs tucked up under the chest."),
            ('cutin-strike-2', "Strike two, the travel: at full stretch, the spine long and straight, all four legs skimming "
                               "low just above the ground line, the jaws open, the tail streaming straight behind."),
            ('cutin-strike-3', "Strike three, the landing: the forepaws striking the ground line stretched out ahead, the "
                               "hindquarters still high behind, the jaws snapping shut.")),
          sheetNote="In the keys of the lunge a paw that is off the ground stands only a little above the ground line.",
          pick='three keys of the strike: the card\'s impact and its travel as the first two, the landing of the inherited move\'s own card as the third.'),
        P('cutin-recovery', 'the recovery of the inherited Giant Cut-in', [(199, 'Recovery 3: front paws skid; rump steps in and eyes close; muzzle returns to flank')],
          B("These three are the recovery after the lunge; it is open and off balance.",
            ('cutin-recovery-1', "Recovery one, the front paws skid: both forelegs braced stiff out in front with the toes "
                                 "spread, the body leaning back against the slide, the hindquarters low."),
            ('cutin-recovery-2', "Recovery two, the rump steps in: the hind legs stepped in under the body, the back humped, "
                                 "the head low, the eye closed."),
            ('cutin-recovery-3', "Recovery three, the muzzle returns to the flank: standing on all four paws, the head turned "
                                 "back so that the muzzle points along its own flank, the tail low."))),
        P('pounce-tell-a', 'the wind-up of Pounce Chain, its first two keys', [(200, 'Tell 4: ruff fans, eyes narrow; one paw presses, hind feet bunch; neck sweeps toward first lane; long muzzle holds level')],
          B("These two are the first half of the wind-up of a chain of three lunges; the paws stay planted in the same place, "
            "and each pose is a clearly different silhouette from the one before.",
            ('pounce-tell-1', "Wind-up one, the ruff fans and the eyes narrow: standing tall, the ruff fanned out wide round "
                              "the neck like a mane, the head high, the eye narrowed to a slit."),
            ('pounce-tell-2', "Wind-up two, one paw presses and the hind feet bunch: one forepaw pressed down hard ahead of "
                              "it, the shoulder over it, and both hind feet bunched close together under the hips."))),
        P('pounce-tell-b', 'the wind-up of Pounce Chain, its last two keys', [(200, 'Tell 4: ruff fans, eyes narrow; one paw presses, hind feet bunch; neck sweeps toward first lane; long muzzle holds level')],
          B("These two are the second half of the wind-up of a chain of three lunges; the paws stay planted in the same place.",
            ('pounce-tell-3', "Wind-up three, the neck sweeps: the neck swept round and down toward the right, the head low "
                              "and turned along the line it will run, the ruff still fanned, the hind feet bunched."),
            ('pounce-tell-4', "Wind-up four, held, the long muzzle holds level: the whole body coiled low, the long muzzle "
                              "held dead level and pointing right, the eye narrowed, the hind legs loaded."))),
        P('pounce-strike', 'the three impacts of Pounce Chain', [(200, 'Three impacts: first jaw shoots under the ruff, second jaw flares with shoulders canted, third teeth close under low forehead')],
          B("These three are the three bites of a chain of three lunges, each as the lunge leaves the ground; each is a clearly "
            "different silhouette.",
            ('pounce-strike-1', "The first bite: the hind legs driving off the ground line, the lower jaw shot far forward "
                                "under the ruff, the mouth half open, the forelegs tucked."),
            ('pounce-strike-2', "The second bite: the jaws flared wide open, the shoulders canted so that the near shoulder is "
                                "high and the far one low, the forelegs reaching, the hind legs driving."),
            ('pounce-strike-3', "The third bite: the forehead lowered, the teeth closed tight under it, the neck driven "
                                "forward and down, the hind legs driving.")),
          sheetNote="In these keys a paw that is off the ground stands only a little above the ground line."),
        P('pounce-travel', 'the travel of a lunge of Pounce Chain and the crouch between two', [(200, 'One travel key each: legs stretch, muzzle fixed. Between lunges 0.15 s kit crouch')],
          B("These two are what stands between the bites of the chain.",
            ('pounce-travel-1', "The travel: at full stretch in the air just above the ground line, all four legs stretched "
                                "out, the muzzle fixed dead level and pointing right, the mouth shut."),
            ('pounce-crouch-1', "The landing crouch: one forepaw planted on the ground line and the whole body compressed low "
                                "over it, the hind feet under the hips, the muzzle already set level along the next line.")),
          sheetNote="In the key of the travel a paw that is off the ground stands only a little above the ground line.",
          pick='one key of the travel for all three lunges (the card gives each lunge one travel key in the same words) and one key of the crouch between two lunges.'),
        P('pounce-recovery', 'the recovery of Pounce Chain', [(200, 'keys: paw slide, rump sits, flank pumps')],
          B("These three are its recovery after the chain; it is spent and open.",
            ('pounce-recovery-1', "Recovery one, the paw slide: both forepaws slid out far ahead on the ground line, the chest "
                                  "low, the hindquarters still up."),
            ('pounce-recovery-2', "Recovery two, the rump sits: it drops back and sits on its hindquarters, the forelegs "
                                  "straight, the head low."),
            ('pounce-recovery-3', "Recovery three, the flank pumps: sitting, the head hung, the mouth open, the flank swelled "
                                  "out wide with breath.")),
          pick='three keys, the three the card names after "keys:".'),
        P('death', 'the death', [(198, 'Death, legs fold carefully, chin drops, eye shuts, brief blight dust and short fading spray clear')],
          B("These three are its death; the dust and the spray are not painted here.",
            ('death-1', "Death one, the legs fold: the forelegs folding under it, the chest sinking toward the ground line, "
                        "the hindquarters still standing, the head held up."),
            ('death-2', "Death two, the chin drops: lying on its belly with all four legs folded beneath it, the chin dropped "
                        "on the ground line between the forepaws, the eye still open."),
            ('death-3', "Death three, the eye shuts: lying flat and still, the chin on the ground, the eye shut, the ears "
                        "slack, the tail limp on the ground line.")),
          pick='three keys, as the Keep\'s giant dies on three; the dust and the spray are laid by code and by the effects, not painted into a key.'),
    ],
}

if __name__ == '__main__':
    plan = prepare(BODY, HERE)
    print(f"{plan['name']}: {len(plan['takes'])} takes prepared, {len(plan['keys'])} keys, {len(plan.get("made", []))} made")
