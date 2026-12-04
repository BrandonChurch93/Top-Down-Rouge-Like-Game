#!/usr/bin/env python3
"""The Giant Gargoyle Hound of the Keep: what is its own. Its look is the approved painting of EN3 (the card: "Picture:
EN3, drawn"), so no look is taken: every sheet of keys is passed that painting, cut off its sheet by script. Writes
passed-in/, original/prompts.json, prepared.json and RECIPE.md of this folder through
src/world/bodies/big/dev/prepare.py. No picture model is called.
Run: python3 assets-src/body-la1-giant-gargoyle-hound/make-prompts.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'src', 'world', 'bodies', 'big', 'dev'))
from prepare import prepare, P, B

CARD = 'game-plan/boss-cards/LA1-borderland-keep.md'
BEHAVIOURS = 'game-plan/ENEMIES-behaviours.md'
BOSSES = 'game-plan/ENEMIES-bosses.md'

BODY = {
    'id': 'enemy_la1_giant_gargoyle_hound', 'name': 'Giant Gargoyle Hound', 'land': 1, 'landName': 'Borderland Keep',
    'giantOf': 'Pack Flanker',
    'card': {'file': CARD, 'from': 198, 'to': 209, 'head': '## Giant Gargoyle Hound (giant of the Pack Flanker)'},
    'drawn': {'line': 200, 'quote': 'Picture: EN3, drawn (bottom left of the sheet)'},
    'parent': {'key': 'EN3-4', 'name': 'Giant Gargoyle Hound', 'slug': 'giant-gargoyle-hound', 'where': 'bottom left',
               'seed': (466, 688),
               'sheet': 'references/approved/Dusk Knight - Approved - EN3 - Borderland Keep elites and giants - 1672x941.png',
               'blob': 'b9d5c63e6f706eab3ac0eb7da9473aa999f1e016'},
    'gait': {'card': 'Run', 'rest': 'Walk', 'line': 201, 'quote': 'runs at the rider in a crouched lope'},
    'opening': {'line': 204, 'quote': 'Opening pose: sits back on its haunches, wings drooped, tongue out, chain collar slack',
                'ideaLine': 619, 'ideaQuote': 'sits back on its haunches, wings drooped, tongue out, chain collar slack'},
    'apart': {'line': 201, 'quote': 'Painted apart: the wings (twitch), the chain (drags and swings), the head'},
    'counts': [(207, 'Tell 3', 'cutin-tell'), (207, 'Strike 3', 'cutin-strike'), (207, 'Recovery 3', 'cutin-recovery'),
               (208, 'Tell 3', 'pounce-tell'), (208, 'Strike 2', 'pounce-strike'), (208, 'Recovery 3', 'pounce-recovery')],
    'maxFigures': 4,
    'words': {
        'who': ("a huge hound carved of grey stone and come alive, a gargoyle: a long, lean, muscular body of rough pale grey "
                "stone flecked with patches of green moss, four strong legs with big dark stone claws, a long thick tail that "
                "tapers to a point, two small tattered bat wings of the same grey stone on its shoulders, two curved "
                "horns on the top of its head, small pointed ears, glowing orange eyes, an open snarling mouth "
                "with pale fangs, and a broad studded rusty iron collar round its neck with a short length of broken iron "
                "chain hanging from it."),
        'same': ("the same rough grey stone body, green moss patches, clawed legs, long tapering tail, two small tattered stone "
                 "wings, two curved horns, pointed ears, orange eyes, fanged mouth, studded iron collar, short broken "
                 "chain and colours"),
        'gear': ("In every figure: it is one stone hound on four legs; the iron collar is round its neck and the same short "
                 "broken chain, about seven links long, hangs from the collar by one end and is fastened to nothing; the "
                 "chain never grows longer and there is only one. It has exactly two small tattered wings and exactly two "
                 "horns, all four legs and the tail are in sight unless the pose hides one behind the body, and it wears "
                 "nothing else: no saddle, no armour, no rider. Its eyes glow orange and nothing else on it glows. Its "
                 "colours are stone grey, moss green and rusty iron; there is no magenta and no crimson anywhere on it, and "
                 "no red but the inside of the mouth. No marks, no signs and no letters on anything."),
    },
    'pieces': [
        P('move', 'the lope, the card\'s gait', [(201, 'runs at the rider in a crouched lope')],
          B("Figure 1 and these three are the four keys of its run, a low, crouched lope with the belly near the ground, the "
            "head held low and level and the wings folded half open on the shoulders in every key, so that figures 2, 3, 1 "
            "and 4 played in a loop read as running; the line of the back stays at almost the same height:",
            ('move-1', "Gathered: all four paws bunched close together under the belly, the back arched up, the hind paws "
                       "set down ahead of where the forepaws stand, the head low and level, the chain hanging straight down."),
            ('move-2', "The launch: the hind legs driving straight out behind with the hind paws still on the ground line, "
                       "the forelegs lifted and reaching forward, the body beginning to stretch, the chain swung back "
                       "against the chest."),
            ('move-4', "The landing: the forepaws set down on the ground line under the chest, the hind legs swinging "
                       "forward beneath the belly, off the ground, the back beginning to arch, the chain swung forward.")),
          gait='Run', calKey='move-3',
          sheetNote="In the keys of the run a paw that is off the ground stands only a little above the ground line.",
          pick='three painted keys of the lope and the reference pose as its third (the approved painting is the hound at full stretch, "low and stretched forward" by the card\'s own line l.200): four keys of the gait, as the Keep\'s first giant has, on a sheet of four figures. Figure 1 of this sheet, the tool\'s own copy of the approved pose, is cut as move-3, so the four keys of the loop are of one sheet and one hand.'),
        P('pace', 'the walk it rests at', [(201, 'runs at the rider in a crouched lope')],
          B("These three are keys of its slow prowling walk, crouched, the head held low; the paws stay on or close to the "
            "ground line, the wings stay folded half open and the line of the back stays at the same height:",
            ('pace-1', "Walk one: the foreleg nearer the viewer and the hind leg farther from the viewer both set forward, "
                       "the other two legs set back, all four paws on the ground line; the tail low, the chain hanging."),
            ('pace-2', "Walk two, passing: the near foreleg straight under the shoulder, the far foreleg lifted and bent, "
                       "the hind legs close together under the hips."),
            ('pace-3', "Walk three, the opposite step of figure 2: the far foreleg and the near hind leg set forward, the "
                       "near foreleg and the far hind leg set back, all four paws on the ground line.")),
          gait='Walk',
          pick='a walk of three keys beside the lope, since the card\'s gait is a run and a giant in a rest stands or walks at Walk (the lead, Dec 4, 2026, 6:12 AM MT), and the rules walk every giant at the rider at Walk (`src/sim/boss/index.ts`, walk: "Walk at the rider (Walk)"); the card names no walk, so these keys stand on the rule and not on a line of the card. The fourth key of the walk\'s loop is pace-2 again (pace-1, pace-2, pace-3, pace-2).'),
        P('entry', 'the entry', [(202, 'Entry: 1, it leaps the stakes; 2, lands low, chain clattering; 3, it snarls with its wings up')],
          B("These three are its entry into the fight.",
            ('entry-1', "Entry one, the leap: in the air at the top of a long leap, the body stretched out level, the "
                        "forelegs reaching forward and down, the hind legs trailing straight behind, the wings spread half "
                        "open, the chain streaming back along the chest; its lowest paw only a little above the ground line."),
            ('entry-2', "Entry two, the landing: landed low, the chest almost on the ground line, the forelegs bent deep and "
                        "braced wide, the hindquarters high behind, the head down, the wings folded, the chain flung forward "
                        "and up from the collar."),
            ('entry-3', "Entry three, the snarl: standing square on all four legs, the head raised and thrust forward, the "
                        "jaws wide open in a snarl, both wings raised straight up and spread above its back, the tail "
                        "lifted, the chain hanging.")),
          pick='three keys, one for each of the card\'s three; the stakes are no part of the body and are not painted.'),
        P('rest', 'the rest between attacks', [(203, 'Rest: 1, crouched; 2, panting; 3, the wings shiver')],
          B("These three are its rest between attacks; it stays crouched in the same place in all three, all four paws "
            "planted, the belly low.",
            ('rest-1', "Rest one, crouched: crouched low on bent legs, the head level and watching toward the right, the "
                       "mouth shut, the wings folded, the chain hanging."),
            ('rest-2', "Rest two, panting: the same crouch with the head a little lower, the mouth open, the tongue showing "
                       "between the fangs, the flank swelled with breath."),
            ('rest-3', "Rest three, the wings shiver: the same crouch with the mouth shut again and both wings lifted a "
                       "little off the back and half spread, their tips trembling apart.")),
          pick='three keys, the card\'s three.'),
        P('opening', 'the opening pose, winded', [(204, 'Opening pose: sits back on its haunches, wings drooped, tongue out, chain collar slack'),
                                                   (BOSSES, 619, 'sits back on its haunches, wings drooped, tongue out, chain collar slack')],
          B("This one is its winded, spent pose; it is open and does not guard itself.",
            ('opening-1', "Winded: it sits back on its haunches like a tired dog, the forelegs straight and the forepaws "
                          "planted on the ground line, the head hung forward and low, the mouth open and the tongue lolling "
                          "out, both wings drooped down limp along its sides with their tips near the ground, the chain "
                          "hanging slack and straight down from the collar.")),
          pick='one key, held and breathing by code, as the Keep\'s first giant has one (the card: "Held and breathing").'),
        P('flinch', 'the flinch', [(205, 'Flinch: 1, it yelps and flattens; 2, it shakes its head; 3, it rises')],
          B("These three are a flinch from a heavy blow; the paws stay near the same place.",
            ('flinch-1', "Flinch one, it yelps and flattens: flattened to the ground, the belly and the chin almost on the "
                         "ground line, the legs splayed out, the ears laid back, the eyes shut tight, the mouth open in a "
                         "yelp, the wings pressed flat."),
            ('flinch-2', "Flinch two, it shakes its head: half risen on the forelegs, the head turned sharply aside and "
                         "tilted, the ears flung out, the chain swung out sideways from the collar."),
            ('flinch-3', "Flinch three, it rises: back up on all four legs in its crouch, the head forward again, the eyes "
                         "open, the wings folded.")),
          pick='three keys, the card\'s three.',
          again={2: "Mind this above all, since the last try got it wrong: the last figure's snout was cut off by the right "
                    "edge of the picture. Draw the four figures a little smaller and leave a wide band of clear empty "
                    "space at the left end and at the right end of the sheet, so that every figure stands whole inside "
                    "the picture, nose, claws, tail and chain, and nothing touches an edge."}),
        P('cutin-tell', 'the wind-up of the inherited Giant Cut-in',
          [(207, 'Tell 3: drops low; hind legs bunch; eyes locked on the lane\'s end (held)')],
          B("These three are the wind-up of a short straight lunge toward the right; the paws stay planted in the same "
            "place, and each pose is a clearly different silhouette from the one before.",
            ('cutin-tell-1', "Wind-up one, it drops low: it halts and drops, the chest sunk to the ground line between the "
                             "forelegs, the hindquarters still up, the head low, the wings folded tight."),
            ('cutin-tell-2', "Wind-up two, the hind legs bunch: the hindquarters drawn down and in, both hind legs bunched "
                             "under the hips like springs, the back rounded, the tail straight out behind."),
            ('cutin-tell-3', "Wind-up three, held, the eyes locked: fully coiled in the lowest crouch, the whole body a "
                             "tight wedge, the head and muzzle dead level and pointing right, the eyes wide and fixed far "
                             "ahead, the lips drawn back off the fangs, the wings lifted a little, the chain hanging still."))),
        P('cutin-strike', 'the strike of the inherited Giant Cut-in',
          [(207, 'S1, the launch off the hind legs; S2, the travel pose, the lunge with the forelegs reaching; S3, the arrival at the lane\'s end as movement ends'),
           (BEHAVIOURS, 155, 'S1 drives at launch, S2 extends in travel, S3 lands at the endpoint or earlier blocked stop'),
           (BEHAVIOURS, 157, '3 / 3 / 3, repainted at 2.5x')],
          B("These three are the lunge itself, toward the right.",
            ('cutin-strike-1', "Strike one, the launch: the hind legs driving off the ground line at full push, the body "
                               "shooting forward and a little up, the forelegs tucked under the chest, the jaws open, the "
                               "wings swept back."),
            ('cutin-strike-2', "Strike two, the travel: at full stretch in the air, the spine long and straight, both "
                               "forelegs reaching far forward with the claws spread, the hind legs straight out behind, the "
                               "jaws wide, the chain streaming back."),
            ('cutin-strike-3', "Strike three, the arrival: the forepaws striking the ground line stretched out ahead, the "
                               "forelegs bent to take the weight, the hindquarters still high behind, the head low, the "
                               "jaws snapping shut.")),
          sheetNote="In the keys of the lunge a paw that is off the ground stands only a little above the ground line.",
          pick='three keys, the card\'s S1, S2 and S3. The third is also the land crouch held between two lunges of Pounce Chain (the card, l.208: "the 0.15 s land crouch is the third pose of each Cut-in strike, held").'),
        P('cutin-recovery', 'the recovery of the inherited Giant Cut-in', [(207, 'Recovery 3: skid; turn; crouch')],
          B("These three are the recovery after the lunge; it is open and off balance.",
            ('cutin-recovery-1', "Recovery one, the skid: both forelegs braced stiff out in front with the claws dug in, the "
                                 "body leaning back against the slide, the hindquarters low, the tail whipped forward."),
            ('cutin-recovery-2', "Recovery two, the turn: the body bent in a curve as it turns, the head and neck swung "
                                 "round over its own shoulder, the hind legs stepping across, the chain swung wide."),
            ('cutin-recovery-3', "Recovery three, the crouch: settled back into its low crouch on all four legs, the head "
                                 "level, the wings folded."))),
        P('pounce-tell', 'the wind-up of Pounce Chain', [(208, 'Tell 3 for the first lane: drops low; hind legs bunched; chain collar swinging (held)')],
          B("These three are the wind-up of a chain of three lunges; the paws stay planted in the same place, and each pose "
            "is a clearly different silhouette from the one before and from a plain crouch: the wings are raised in all "
            "three.",
            ('pounce-tell-1', "Wind-up one, it drops low: it drops with the chest to the ground line and the hindquarters "
                              "high, both wings raised straight up and spread wide above its back, the head low."),
            ('pounce-tell-2', "Wind-up two, the hind legs bunched: the hind legs bunched tight under the hips, the back "
                              "arched high, the wings still raised and spread, the tail lashing up."),
            ('pounce-tell-3', "Wind-up three, held, the chain swinging: coiled at its lowest, the head thrust forward and "
                              "turned a little toward the viewer with the jaws open, the wings raised, and the chain swung "
                              "far out forward from the collar, level in the air.")),
          pick='three keys, the card\'s three; the raised wings are the painter\'s, so that the tell of the chain does not read as the tell of the single lunge; no line of the plan dresses the two tells apart.'),
        P('pounce-strike', 'a lunge of Pounce Chain', [(208, 'Strike 2 per lunge: travel; impact')],
          B("These two are one lunge of the chain, toward the right, with the wings spread.",
            ('pounce-strike-1', "The travel: at full stretch in the air just above the ground line, all four legs stretched "
                                "out, both wings spread wide open above the back, the muzzle dead level and pointing right, "
                                "the mouth shut, the chain streaming back."),
            ('pounce-strike-2', "The impact: the forepaws slamming down with the claws spread wide, the jaws snapping wide "
                                "open and thrust forward and down, the wings thrown forward, the hind legs still in the air "
                                "behind.")),
          sheetNote="In these keys a paw that is off the ground stands only a little above the ground line.",
          pick='two keys for all three lunges (the card gives each lunge the same two).'),
        P('pounce-recovery', 'the recovery of Pounce Chain', [(208, 'Recovery 3: skids; flanks heaving; tongue out, open')],
          B("These three are its recovery after the chain; it is spent and open.",
            ('pounce-recovery-1', "Recovery one, it skids: all four legs braced and splayed, the claws dragging, the body "
                                  "low and leaning back, the wings flung out for balance."),
            ('pounce-recovery-2', "Recovery two, the flanks heaving: standing with the legs spread and the head hung low, "
                                  "the flank swelled out wide with breath, the wings sagging."),
            ('pounce-recovery-3', "Recovery three, the tongue out: the same stand with the head hung lower, the mouth open "
                                  "and the tongue lolling out, the wings drooped, the chain hanging slack.")),
          pick='three keys, the card\'s three.'),
        P('death', 'the death', [(206, 'Death: 1, legs buckle; 2, rolls on its side; 3, cracks into stones; 4, dust and moss, fading')],
          B("These three are its death; the dust is not painted here.",
            ('death-1', "Death one, the legs buckle: the forelegs folding under it, the chest sinking toward the ground "
                        "line, the hindquarters still up, the head dropping, the wings slack."),
            ('death-2', "Death two, on its side: rolled over and lying on its side on the ground line, the legs stretched "
                        "out stiff toward the viewer, the head on the ground, the eyes dark and no longer glowing, one "
                        "wing flat beneath it and the chain on the ground."),
            ('death-3', "Death three, cracked into stones: the same lying shape broken apart into a low heap of rough grey "
                        "stone blocks and shards flecked with moss, still in the outline of the lying hound, the two horns, "
                        "the iron collar and the chain lying among the stones, no glow anywhere.")),
          pick='three keys, as the Keep\'s first giant dies on three; the card\'s fourth, "dust and moss, fading", is laid by code (the last key fades) and by the effects, not painted into a key.'),
    ],
}

if __name__ == '__main__':
    plan = prepare(BODY, HERE)
    print(f"{plan['name']}: {len(plan['takes'])} takes prepared, {len(plan['keys'])} keys, {len(plan.get('made', []))} made")
