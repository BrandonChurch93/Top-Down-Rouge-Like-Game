#!/usr/bin/env python3
"""The Giant Battering Rammer of the Keep: what is its own. Its look is the approved painting of EN3 (the card:
"Picture: EN3, drawn"), so no look is taken: every sheet of keys is passed that painting, cut off its sheet by script.
Writes passed-in/, original/prompts.json, prepared.json and RECIPE.md of this folder through
src/world/bodies/big/dev/prepare.py. No picture model is called.
Run: python3 assets-src/body-la1-giant-battering-rammer/make-prompts.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'src', 'world', 'bodies', 'big', 'dev'))
from prepare import prepare, P, B

CARD = 'game-plan/boss-cards/LA1-borderland-keep.md'
BEHAVIOURS = 'game-plan/ENEMIES-behaviours.md'
BOSSES = 'game-plan/ENEMIES-bosses.md'

# What a second take is told, where the first drew a second log on the back while one was in the hands.
ONE_LOG = ("Mind this above all, since the last try got it wrong: there is ONE log only. In every figure where the log is "
           "in its hands, under its arm or on the ground, the brute's back is bare: nothing at all is on its back or "
           "behind its helm but the leather straps of the harness, and no piece of wood shows above its shoulders. The "
           "log in its hands is the same log that is on its back in image 1: short and thick, about as long as the brute "
           "is tall, of rough split brown wood with both ends ragged and splintered, bound by three riveted iron straps.")

# What every sheet that shows the ram off its back is told since the manager's one fault (BUILD-55, the lead's mail of
# Dec 4, 2026, 9:56 AM MT): "the ram in his hands is not one thing across the keys (a studded pale head in the two
# ram-tell keys, plain ends in the breaker's keys, squared timbers on his back in the approved painting). The outcome:
# one ram in every key, the approved painting's." Each such take is passed, third, the close view of the ram cut off
# the approved painting by script (BODY['detail']).
ONE_RAM = ("Mind this above all, since the sheets before got it wrong: THE RAM IS NOT A ROUND LOG AND NOT A TREE TRUNK. "
           "It is the thing strapped on the brute's back in image 1, and image 3 is a close view of it, cut out of image "
           "1: a bundle of four squared timber beams of rough-hewn warm brown wood lying side by side, their ends uneven, "
           "broken off and splintered, bound together by three flat bands of dull grey iron, each band with two round "
           "rivets showing. It has no head, no cap, no tip, no studs, no spikes, no pale end and no carved face: both "
           "of its ends are only the ragged brown ends of the beams, and no end shows growth rings. It is about as long "
           "as the brute is tall and about as thick as the brute's thigh. Paint this same one ram in every figure of "
           "the sheet: the same four beams, the same length and thickness, the same three riveted bands at the same "
           "places along it, the same brown; where it is seen end on, the square ends of four beams show. There is "
           "only one ram: in every figure where it is in the hands, under the arm or on the ground, the brute's back is "
           "bare, with nothing on its back or behind its helm but the leather straps of the harness, and no piece of "
           "wood shows above its shoulders.")

# What a take after ONE_RAM is told where the sheet before drew the ram on the back AND a second one in the hands. It
# is passed, fourth, the kept sheet of the opening of this same mend (original/t2_opening.png, a working picture), whose
# second figure shows the one ram whole on the ground and the back bare.
BARE_BACK = ("Mind this too, since the last sheet got it wrong: ONLY FIGURE 1 carries the ram on its back. In every other "
             "figure of this sheet the ram has been taken off the back and is in the brute's hands; there the back is "
             "bare and the harness is empty: no timber, no beam, no bundle and no wood at all is on the back or behind "
             "the helm. Never paint two rams in one figure. Image 4 is another sheet of this same brute: in its second "
             "figure the ram lies on the ground, whole, seen from its side, and the brute's back is bare. That is the "
             "ram and that is the bare back: paint that same ram, with its three riveted bands, in the hands here.")

BODY = {
    'id': 'enemy_la1_giant_battering_rammer', 'name': 'Giant Battering Rammer', 'land': 1, 'landName': 'Borderland Keep',
    'giantOf': 'Telegraphed Charger',
    'card': {'file': CARD, 'from': 211, 'to': 222, 'head': '## Giant Battering Rammer (giant of the Telegraphed Charger)'},
    'drawn': {'line': 213, 'quote': 'Picture: EN3, drawn (bottom right of the sheet)'},
    'parent': {'key': 'EN3-5', 'name': 'Giant Battering Rammer', 'slug': 'giant-battering-rammer', 'where': 'bottom right',
               'seed': (1137, 686),
               'sheet': 'references/approved/Dusk Knight - Approved - EN3 - Borderland Keep elites and giants - 1672x941.png',
               'blob': 'b9d5c63e6f706eab3ac0eb7da9473aa999f1e016'},
    'gait': {'card': 'Walk', 'rest': 'Walk', 'line': 214, 'quote': 'Walks heavily'},
    'opening': {'line': 217, 'quote': 'Opening pose: the ram dropped across its feet, hands on its knees, head hung',
                'ideaLine': 620, 'ideaQuote': 'the ram dropped across its feet, hands on its knees, head hung'},
    'apart': {'line': 214, 'quote': 'Painted apart: the log ram (unslings to the front); the helm'},
    'counts': [(220, 'Tell 3', 'ram-tell'), (220, 'Strike 3', 'ram-strike'), (220, 'Recovery 3', 'ram-recovery'),
               (221, 'Tell 4', 'breaker-tell'), (221, 'Strike 2', 'breaker-strike'), (221, 'Recovery 3', 'breaker-recovery')],
    'maxFigures': 5,
    'detail': {'slug': 'ram', 'box': (20, 15, 340, 335), 'times': 3,
               'what': 'the ram on its back as the approved painting has it, squared timbers bound by riveted iron bands'},
    'words': {
        'who': ("a hunched, massively built brute on two legs, bent forward under a great log: a thick short battering ram "
                "made of a rough split tree trunk bound with three riveted iron straps, carried slung across its back on a "
                "leather harness. It wears a horned iron helm that hides its whole head, with a long rusty iron face-plate "
                "shaped like a ram's head with two narrow eye slits and a big curled ram's horn at each side; a studded "
                "brown leather harness over a bare, heavy, ruddy chest and shoulders; an iron pauldron on the shoulder; "
                "bare fists with the forearms wrapped in grey cord; a broad belt with a ragged dark red loincloth; shaggy "
                "brown fur trousers; and heavy iron-shod boots."),
        'same': ("the same horned iron ram's-head helm with its long face-plate and two curled horns, split log ram bound "
                 "with three iron straps, studded leather harness, iron pauldron, cord-wrapped forearms and bare fists, "
                 "belt and ragged dark red loincloth, fur trousers, iron-shod boots and colours"),
        'gear': ("In every figure: there is exactly one log ram, the same short thick split log with its three iron "
                 "straps, never longer and never a second one; it is on the brute's back unless the pose says it is in "
                 "the hands or on the ground. The helm stays on its head and hides the face, with exactly two curled "
                 "horns; no face shows. Its hands are bare fists wrapped in cord and hold no other weapon: no axe, no "
                 "club, no shield. Nothing on it glows. Its colours are rusty iron, brown leather and fur, split pale "
                 "wood and ruddy skin, and the dark dull red of the loincloth; there is no magenta and no bright crimson "
                 "anywhere on it. No marks, no signs and no letters on anything."),
    },
    'pieces': [
        P('move', 'the heavy walk, the card\'s gait', [(214, 'Walks heavily')],
          B("These four are the keys of its heavy walk, bent forward under the log on its back, so that played in a loop "
            "they read as walking; the head stays at the same height and both fists stay clenched at its sides:",
            ('move-1', "Walk one: the leg nearer the viewer set far forward with its heel on the ground line, the far leg "
                       "behind pushing off its toe, the body leaning into the step."),
            ('move-2', "Walk two, passing: the whole weight on the near leg, straight under the body, the far leg lifted "
                       "and bent, passing forward just above the ground line."),
            ('move-3', "Walk three, the opposite step of figure 2: the far leg set far forward with its heel on the ground "
                       "line, the near leg behind pushing off its toe."),
            ('move-4', "Walk four, passing: the whole weight on the far leg, the near leg lifted and bent, passing forward "
                       "just above the ground line.")),
          gait='Walk',
          pick='four keys of the walk, as the Keep\'s first giant has; the card\'s gait is a walk, so the same keys are the walk it rests at and no second set is asked.'),
        P('entry', 'the entry', [(215, 'Entry: 1, it breaks through the stakes with its shoulder; 2, straightens under the log; 3, bangs its fists together')],
          B("These three are its entry into the fight.",
            ('entry-1', "Entry one, breaking through: driving forward shoulder first, the leading shoulder and the iron "
                        "pauldron thrust far out ahead, the helm tucked down behind it, the body bent almost level, the "
                        "back leg stretched out behind, both fists pulled in."),
            ('entry-2', "Entry two, it straightens under the log: both feet planted wide, the back pushed up as tall as it "
                        "stands, the chest out, the helm lifted, the log high on its shoulders, the arms hanging wide."),
            ('entry-3', "Entry three, it bangs its fists together: the same wide stand, both fists brought together hard "
                        "in front of its chest, knuckles to knuckles, the elbows out, the helm thrust forward.")),
          pick='three keys, one for each of the card\'s three; the stakes are no part of the body and are not painted.'),
        P('rest', 'the rest between attacks', [(216, 'Rest: 1, bent under the log; 2, a grunt; 3, a stamp')],
          B("These three are its rest between attacks; it stands in the same place in all three, the log on its back.",
            ('rest-1', "Rest one, bent under the log: both feet planted, the knees bent, the back bowed forward under the "
                       "log, the fists hanging low in front of the knees, the helm level."),
            ('rest-2', "Rest two, a grunt: the same stand with the chest heaved up and out, the shoulders lifted, the "
                       "helm tipped back a little, the fists drawn up to the belt."),
            ('rest-3', "Rest three, a stamp: the same stand with the foot nearer the viewer lifted knee-high, about to "
                       "stamp, the weight on the other leg, the fists clenched and the helm down.")),
          pick='three keys, the card\'s three; the breath steam is the effects\', not painted into a key.'),
        P('opening', 'the opening pose, winded', [(217, 'Opening pose: the ram dropped across its feet, hands on its knees, head hung'),
                                                   (BOSSES, 620, 'the ram dropped across its feet, hands on its knees, head hung')],
          B("This one is its winded, spent pose; it is open and does not guard itself.",
            ('opening-1', "Winded: the log ram is off its back and lies on the ground line across the front of its boots, "
                          "level and seen from its side; the brute stands bent double over it, the knees bent, both hands "
                          "set on its knees, the arms straight, the helm hung low between the shoulders with the "
                          "face-plate pointing at the ground, the back heaved up.")),
          pick='one key, held and breathing by code, as the Keep\'s first giant has one (the card: "Held and breathing").',
          again={2: ONE_RAM + " In figure 2 the ram lies level on the ground line across the front of its boots, seen from its side, whole, both ends seen."}),
        P('flinch', 'the flinch', [(218, 'Flinch: 1, the helm rings; 2, a step back; 3, settles')],
          B("These three are a flinch from a heavy blow; the log stays on its back.",
            ('flinch-1', "Flinch one, the helm rings: the helm knocked hard back and aside, the face-plate tipped up, the "
                         "shoulders thrown back, one hand flung up to the side of the helm, the feet still planted."),
            ('flinch-2', "Flinch two, a step back: the foot farther from the viewer stepped far back behind it, the body "
                         "leaning back over it, both arms out for balance, the helm still tipped."),
            ('flinch-3', "Flinch three, it settles: both feet under it again, bent forward under the log, the helm level "
                         "and forward, the fists clenched low.")),
          pick='three keys, the card\'s three.'),
        P('ram-tell', 'the wind-up of the inherited Giant Ram',
          [(220, 'Tell 3: swings the log forward under the arm; lowers the head; scuffs a foot (held)')],
          B("These three are the wind-up of a long straight charge toward the right; each pose is a clearly different "
            "silhouette from the one before. From figure 2 on the log is off its back and held under the arm nearer the "
            "viewer like a lance, level, its blunt front end pointing right, the other hand gripping it from below.",
            ('ram-tell-1', "Wind-up one, the log swings forward: both hands dragging the log off the back and round under "
                           "the near arm, the log caught halfway, slanting down toward the front, the body twisted, the "
                           "feet planted wide."),
            ('ram-tell-2', "Wind-up two, it lowers the head: the log level under the arm, the helm dropped low so that "
                           "the two horns and the face-plate point straight ahead above the log's front end, the back "
                           "level, the knees bent."),
            ('ram-tell-3', "Wind-up three, held, it scuffs a foot: the same lowered stance with the rear foot dragged far "
                           "back along the ground line, its toe dug in, the rear leg stretched almost straight, the "
                           "weight loaded forward over the bent front knee.")),
          again={2: ONE_RAM + " In figures 3 and 4 the front end of the ram, the end that leads toward the right, is the plain ragged end of the four beams and nothing else."}),
        P('ram-strike', 'the strike of the inherited Giant Ram',
          [(220, 'S1, the launch, first stride; S2, the travel pose, the run with the log levelled; S3, the arrival and brake as movement ends, with no second hit'),
           (BEHAVIOURS, 230, 'S1 launches in the drive pose, S2 extends during travel, S3 brakes at the endpoint or earlier blocked stop'),
           (BEHAVIOURS, 232, '3 / 3 / 3, repainted at 2.5x')],
          B("These three are the charge itself, toward the right, the log held level under the near arm in all three "
            "with its blunt front end leading.",
            ('ram-strike-1', "Strike one, the launch: the first stride, the rear leg driving straight off the ground "
                             "line, the front knee lifted high, the body pitched far forward behind the log, the helm "
                             "down."),
            ('ram-strike-2', "Strike two, the travel: at a full run, the legs flung wide apart in mid stride with only "
                             "the rear toe near the ground line, the body level, the log thrust out ahead at chest "
                             "height, the helm low behind it."),
            ('ram-strike-3', "Strike three, the brake: both heels dug into the ground line far out in front of the body, "
                             "the legs braced stiff, the body leaning back against its own speed, the log still level "
                             "but pulled back in to the side.")),
          sheetNote="In the keys of the charge a foot that is off the ground stands only a little above the ground line.",
          again={2: "Mind this above all, since the last try got it wrong: in figures 2, 3 and 4 the log is NOT on its back. "
                    "It is in its arms, held level under the arm nearer the viewer like a lance with its blunt front end "
                    "leading toward the right, and its back is bare: nothing at all is on its back or behind its helm but "
                    "the leather straps of the harness. There is one log only; it is the same log that is on its back in "
                    "image 1: short and thick, about as long as the brute is tall, of rough split brown wood with both "
                    "ends ragged and splintered, bound by three riveted iron straps.",
                 3: ONE_RAM + " In figures 2, 3 and 4 the ram is in its arms, held level under the arm nearer the viewer like a lance, its plain ragged front end leading toward the right.",
                 4: ONE_RAM + " In figures 2, 3 and 4 the ram is in its arms, held level under the arm nearer the viewer like a lance, its plain ragged front end leading toward the right.\n\n" + BARE_BACK},
          pick='three keys, the card\'s S1, S2 and S3.'),
        P('ram-recovery', 'the recovery of the inherited Giant Ram', [(220, 'Recovery 3: skid; log down; heave up')],
          B("These three are the recovery after the charge; it is open and off balance.",
            ('ram-recovery-1', "Recovery one, the skid: sliding, the feet wide and the knees deeply bent, the body twisted "
                               "half aside, the log swung out wide of the body in both hands, its front end dipping."),
            ('ram-recovery-2', "Recovery two, the log down: the front end of the log dropped onto the ground line ahead "
                               "of its feet, the rear end still in its hands at the hip, the body bent over it, the helm "
                               "hung."),
            ('ram-recovery-3', "Recovery three, the heave up: both arms hauling the log up and back over the shoulder "
                               "toward its place on the back, the log slanting up behind the helm, the legs pushing "
                               "straight.")),
          again={2: ONE_RAM, 3: ONE_RAM + "\n\n" + BARE_BACK}),
        P('breaker-tell', 'the wind-up of Wall Breaker',
          [(221, 'Tell 4: swings the log ram off its back; levels it; stamps once; stamps a third time (held)')],
          B("These four are the wind-up of its great move, a charge that ends with the ram driven into the ground; each "
            "pose is a clearly different silhouette from the one before and from the plain charge's wind-up: here the "
            "log is carried in both hands in front of the body, across the chest, never under one arm.",
            ('breaker-tell-1', "Wind-up one, the ram off its back: both arms raised, lifting the log up and over the helm "
                               "from behind, the log high above the shoulders and level, the back straight, the feet "
                               "wide."),
            ('breaker-tell-2', "Wind-up two, it levels it: the log brought down in front of the chest in both fists, "
                               "level, held like a bar pointing right, the elbows out, the helm up and facing right."),
            ('breaker-tell-3', "Wind-up three, it stamps: the same grip, the foot nearer the viewer lifted knee-high to "
                               "stamp, the body rocked back on the other leg, the log tipped a little up at the front."),
            ('breaker-tell-4', "Wind-up four, held, the last stamp: the near foot slammed down far forward and flat on "
                               "the ground line, the front knee deeply bent, the rear leg stretched back, the log drawn "
                               "back along the hip in both hands like a ram about to be swung, the helm lowered.")),
          pick='four keys, the card\'s four; the log carried in both hands across the chest is the painter\'s, so that this tell does not read as the Ram\'s; no line of the plan dresses the two tells apart.',
          again={2: ONE_LOG, 3: ONE_RAM}),
        P('breaker-strike', 'the strike of Wall Breaker',
          [(221, 'Strike 2: travel pose, the run; impact pose, the ram driven into the ground at the lane\'s end as the end ring\'s damage starts')],
          B("These two are the strike, toward the right.",
            ('breaker-strike-1', "The travel, the run: at a full run with the legs wide apart in mid stride, the log "
                                 "carried in both fists at the hip, level, its front end leading, the body pitched "
                                 "forward, the helm down."),
            ('breaker-strike-2', "The impact: the log driven end-first into the ground ahead of its feet, standing "
                                 "almost upright with its lower end on the ground line, both fists gripping its upper "
                                 "half, the whole body thrown down onto it from above, the knees bent, the helm bowed "
                                 "over the top of the log.")),
          sheetNote="In the key of the run a foot that is off the ground stands only a little above the ground line.",
          pick='two keys, the card\'s two; the cracked ground and the ring are the effects\', not painted into a key.',
          again={2: ONE_LOG, 3: ONE_RAM}),
        P('breaker-recovery', 'the recovery of Wall Breaker',
          [(221, 'Recovery 3: the ram stuck upright; it heaves at it; it pulls it free, open')],
          B("These three are its recovery; the ram is stuck in the ground and it is open.",
            ('breaker-recovery-1', "Recovery one, the ram stuck upright: the log stands upright by itself with its lower "
                                   "end on the ground line; the brute has let go and stands beside it, to its left, "
                                   "straightened up, the arms hanging, the helm turned to look at it."),
            ('breaker-recovery-2', "Recovery two, it heaves at it: both arms wrapped round the upright log, the back "
                                   "bent, the knees bent deep, the feet braced either side, heaving upward, the helm "
                                   "pressed against the wood."),
            ('breaker-recovery-3', "Recovery three, it pulls it free: the log torn loose and swung up slanting across "
                                   "the chest in both hands, the body staggering a step back off balance, the helm "
                                   "thrown back, the chest wide open.")),
          pick='three keys, the card\'s three.',
          again={2: ONE_RAM + " In figure 2 the ram stands upright by itself, whole, its lower end on the ground line."}),
        P('death', 'the death', [(219, 'Death: 1, drops the ram; 2, staggers; 3, falls across the ram; 4, a short spray, fading')],
          B("These three are its death; no spray is painted here.",
            ('death-1', "Death one, it drops the ram: the harness gone slack and the log sliding off its back, the log "
                        "caught tipping down behind its legs with one end already on the ground line, the arms fallen "
                        "open, the helm sagging forward."),
            ('death-2', "Death two, it staggers: the log lying level on the ground line behind its heels, the brute "
                        "reeling above it, the knees giving way, the body twisted, one arm thrown out, the helm lolling "
                        "back."),
            ('death-3', "Death three, fallen across the ram: lying face down and still across the log, which lies level "
                        "on the ground line under its belly, the arms and the legs limp on either side, the horned helm "
                        "resting on the ground.")),
          pick='three keys, as the Keep\'s first giant dies on three; the card\'s fourth, "a short spray, fading", is laid by code (the last key fades) and by the effects, not painted into a key.',
          again={2: "Mind this above all, since the last try got it wrong: in figure 4 the log is plainly seen. It lies level "
                    "on the ground line, seen from its side, and the brute lies face down across its middle, so that both "
                    "ends of the log stick out well beyond the body, one to the left and one to the right. There is one "
                    "log only, and in figures 3 and 4 nothing is on the brute's back.",
                 3: ONE_RAM + " In figure 4 the ram is plainly seen: it lies level on the ground line, seen from its side, and the brute lies face down across its middle, so that both ragged ends of the ram stick out well beyond the body, one to the left and one to the right."}),
    ],
}

if __name__ == '__main__':
    plan = prepare(BODY, HERE)
    print(f"{plan['name']}: {len(plan['takes'])} takes prepared, {len(plan['keys'])} keys, {len(plan.get('made', []))} made")
