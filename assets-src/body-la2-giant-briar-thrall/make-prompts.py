#!/usr/bin/env python3
"""The Giant Briar Thrall, prepared up to the take: what is its own. Writes passed-in/, original/prompts.json,
prepared.json and RECIPE.md of this folder through src/world/bodies/big/dev/prepare.py. No picture model is called.
Run: python3 assets-src/body-la2-giant-briar-thrall/make-prompts.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'src', 'world', 'bodies', 'big', 'dev'))
from prepare import prepare, P, B

CARD = 'game-plan/boss-cards/LA2-blackwood-weald.md'
BEHAVIOURS = 'game-plan/ENEMIES-behaviours.md'

BODY = {
    'id': 'enemy_la2_giant_briar_thrall', 'name': 'Giant Briar Thrall', 'land': 2, 'landName': 'Blackwood Weald',
    'giantOf': 'Swarmer',
    'card': {'file': CARD, 'from': 184, 'to': 192},
    'parent': {'key': 'EN12-1', 'name': 'Briar Thrall', 'slug': 'briar-thrall', 'where': 'top left', 'seed': (250, 250),
               'sheet': 'references/approved/Dusk Knight - Approved - EN12 - Blackwood Weald regular enemies 1 to 5 - 1672x941.png',
               'blob': '8a322b0fde5655a6f93283589fc8b47ffbbf6eb4'},
    'gait': {'card': 'Walk', 'rest': 'Walk', 'line': 186, 'quote': 'jerky Walk, narrow hips and elbows bigger than knees'},
    'opening': {'line': 188, 'quote': 'Opening, both wrists hang below belt, sockets down; ribs pull inward and leaf apron stirs',
                'ideaLine': 618, 'ideaQuote': 'leans on its cleaver, snout down, sides heaving, shield dragging'},
    'apart': {'line': 187, 'quote': 'Painted apart: twig crown, leaf apron, rooted hips and long claw hands'},
    'counts': [(189, 'Tell 4', 'hook-tell'), (189, 'Recovery 3', 'hook-recovery'), (191, 'Tell 4', 'cry-tell')],
    'words': {
        'who': ("a huge, gaunt, stooped husk of a man bound head to foot in pale grey-tan roots and brambles, with ribs of twisted "
                "root showing through rotted ochre sackcloth, a ragged crown of thorny twigs on its bowed head, warm amber light "
                "glowing in its two empty eye sockets, narrow rooted hips, knobbly elbows bigger than its knees, two overlong arms "
                "that end in long root-claw hands, an apron of dead ochre leaves hanging from its hips, root-wrapped bare feet with "
                "splayed toe roots, and no weapon."),
        'same': ("the same twig crown, amber eye sockets, root ribs, sackcloth, apron of dead leaves, narrow rooted hips, long "
                 "root-claw hands and colours"),
        'look': ("It is the same stooped husk bound in pale grey-tan roots and brambles, grown huge and gaunt: a skeletal body of "
                 "twisted root with the ribs showing through rotted ochre sackcloth, a tall ragged crown of thorny twigs on its "
                 "bowed head, warm amber light in its two empty eye sockets, narrow rooted hips, knobbly elbows bigger than its "
                 "knees, two overlong arms dangling forward that end in long root-claw hands with long jointed root fingers, an "
                 "apron of dead ochre leaves hanging from its hips, and root-wrapped bare feet with splayed toe roots. It stands "
                 "stooped, in the pose of image 1, both arms reaching forward and down."),
        'gear': ("In every figure: it carries no weapon and nothing in its hands; the twig crown stays on its head; its two eye "
                 "sockets glow warm amber and nothing else on it glows; the apron of dead leaves hangs from its hips; both long "
                 "claw hands are in sight, each with all its long root fingers. Its colours are pale bark, ochre and moss; there "
                 "is no magenta, no crimson and no red anywhere on it. No marks, no signs and no letters on anything."),
    },
    'pieces': [
        P('move', 'the walk, the card\'s gait', [(186, 'jerky Walk, narrow hips and elbows bigger than knees')],
          B("These four are the keys of its walk cycle, a jerky, stiff-kneed walk on narrow hips with the long arms dangling "
            "forward, so that the four keys played in a loop read as walking; the top of the crown reaches almost the same "
            "height in all four, it never crouches:",
            ('move-1', "Contact A: the leg nearer the viewer is stretched forward, heel on the ground, and the leg farther from "
                       "the viewer, partly hidden behind, is stretched back, toe on the ground; a narrow stride. Both long arms "
                       "dangle forward with the elbows turned out, the claws at knee height."),
            ('move-2', "Passing A: it stands on the straight near leg under the body, the far leg lifted and bent at the knee, "
                       "passing the standing leg; the body jerked a little more upright, the arms swung back so that the claws "
                       "hang beside the hips."),
            ('move-3', "Contact B, the opposite stride of figure 2: the far leg is stretched forward, heel on the ground, and "
                       "the near leg is stretched back behind the body, toe on the ground, its root foot clearly in sight at "
                       "the rear. Both arms dangle forward again, the claws at knee height."),
            ('move-4', "Passing B: it stands on the straight far leg under the body, the near leg lifted in front with the knee "
                       "bent and the foot off the ground; the arms swung back, the claws beside the hips.")),
          gait='Walk',
          pick='four keys of the walk, as the Keep\'s giant has (the regular\'s walk repainted at the giant\'s size); the giant has no row of its own in the table of clips (`game-plan/ENEMIES-behaviours.md` l.624).'),
        P('entry', 'the entry', [(188, 'entry, leaf apron rises, claws uncurl, sockets peer out')],
          B("These three are its entry into the fight; it stands in the same place in all three.",
            ('entry-1', "Entry one, the apron rises: it rises out of a deep crouch, the knees bent low, the apron of dead leaves "
                        "lifted and flared out wide round its hips, both claw hands curled shut against its chest, the head "
                        "bowed so far that the twig crown hides the face."),
            ('entry-2', "Entry two, the claws uncurl: standing stooped, both arms brought out in front of it at belly height, "
                        "the long root fingers uncurled and spread wide open, palms down, the apron hanging again."),
            ('entry-3', "Entry three, the sockets peer out: the head pushed forward and lifted from under the crown, the two "
                        "amber sockets looking straight ahead toward the right, the arms hanging forward, the claws open.")),
          pick='three keys, one for each of the card\'s three phrases.'),
        P('rest', 'the rest between attacks', [(188, 'Rest, crown sways and fingers fold, eyes level')],
          B("These three are its rest between attacks; it stands stooped in the same place in all three, the feet planted, at "
            "the same height.",
            ('rest-1', "Rest one, eyes level: the head level, the amber sockets looking straight ahead, both arms hanging "
                       "forward, the long fingers open and loose."),
            ('rest-2', "Rest two, the crown sways: the head tilted over toward the viewer so that the twig crown leans to that "
                       "side, the shoulders following a little, the arms hanging as before."),
            ('rest-3', "Rest three, the fingers fold: the head level again, the long fingers of both hands folded shut into "
                       "loose hooks, the wrists turned in toward the thighs.")),
          pick='three keys (eyes level; the crown sways; the fingers fold), as the Keep\'s giant rests on three.'),
        P('opening', 'the opening pose, winded', [(188, 'Opening, both wrists hang below belt, sockets down; ribs pull inward and leaf apron stirs')],
          B("These two are the same winded, spent pose, breathing out and breathing in; it is open and does not guard itself, "
            "and the feet stand in the same place in both.",
            ('opening-1', "Winded, breath in: the body sagged forward, both arms hanging straight down, limp, so that both "
                          "wrists hang below the belt of the leaf apron and the slack claws nearly touch the ground line; the "
                          "head hung, the amber sockets looking down at the ground; the chest of root ribs swelled out."),
            ('opening-2', "Winded, breath out: the same sagged pose with the ribs pulled inward, the chest hollow and narrower, "
                          "the shoulders a little lower, and the leaves of the apron lifted and stirred to one side.")),
          pick='two keys, the breath in and the breath out, so that the hold is alive by paint as well as by code (the card: "keep every hold alive, never frozen for longer than 0.25 s", l.5); the Keep\'s giant has one key and breathes by code.'),
        P('flinch', 'the flinch', [(188, 'Flinch, crown slews while free wrist folds, sockets recover')],
          B("These three are a flinch from a heavy blow; the feet stay near the same place.",
            ('flinch-1', "Flinch one, the crown slews: the head knocked round toward its back, the twig crown slewed far over, "
                         "the face turned away from the right, the body leaning back, both arms thrown up loose in front."),
            ('flinch-2', "Flinch two, the free wrist folds: a half step back, the weight on the rear leg; the arm nearer the "
                         "viewer flung out wide behind for balance, the other arm folded in against the ribs with its wrist "
                         "bent and its claw hooked shut."),
            ('flinch-3', "Flinch three, the sockets recover: the head back to the front, the amber sockets on the right again, "
                         "both arms low and forward, the feet planted.")),
          pick='three keys, as the Keep\'s giant flinches on three.'),
        P('hook-tell', 'the wind-up of the inherited Giant Hook', [(189, 'Tell 4: toe roots spread, sockets lower; fingers hook sideways; elbows fan, eyes set; claws form a wide notch')],
          B("These four are the wind-up of a wide raking hook of both claw hands; the feet stay planted in the same place in all "
            "four, and each pose is a clearly different silhouette from the one before.",
            ('hook-tell-1', "Wind-up one, the toe roots spread: it halts with the feet planted wide, the toe roots of both feet "
                            "spread flat and gripping the ground line, the knees bent, the head lowered, the amber sockets "
                            "looking down and ahead, the arms still hanging."),
            ('hook-tell-2', "Wind-up two, the fingers hook sideways: both forearms brought up in front of the belly, the long "
                            "fingers of both hands bent into hooks and turned sideways like two rakes."),
            ('hook-tell-3', "Wind-up three, the elbows fan: both arms drawn back to its rear side at shoulder height, the two "
                            "big knobbly elbows raised and spread wide behind the body like a fan, against the empty "
                            "background; the head up, the amber sockets fixed straight ahead toward the right."),
            ('hook-tell-4', "Wind-up four, held, the claws form a wide notch: fully loaded, the torso twisted away to the rear, "
                            "the weight sunk on the bent back leg; both arms held high and back behind the rear shoulder, the "
                            "two claw hands side by side with every finger spread, making one wide notched rake that stands "
                            "clear above and behind the crown against the empty background."))),
        P('hook-strike', 'the strike of the inherited Giant Hook',
          [(189, 'Impact: paired claws snap across the fan on one beat, eyes through gap'),
           (BEHAVIOURS, 106, 'S1 snaps the limb across the fan at damage onset, S2 follows through past the far shoulder, S3 overshoots then starts to settle'),
           (BEHAVIOURS, 108, '3 / 3 / 3, repaint the regular pose set at 2.5x')],
          B("These three are the strike of the hook, thrown forward, toward the right of the picture, the way it faces; in all "
            "three both claw hands are in front of it, on the right side of its body, never behind its back; the feet stay "
            "planted in the same place and it does not lunge.",
            ('hook-strike-1', "Strike one, the hit: both arms whipped round to the front and stretched straight out toward the "
                              "right at chest height as far as they go, the two claw hands side by side at the very front of "
                              "the figure with the fingers spread, against the empty background; the head low between the two "
                              "arms, the amber sockets looking forward through the gap between the hands."),
            ('hook-strike-2', "Strike two, the follow-through: the paired claws swept on across and down past the leading "
                              "shoulder, the arms crossing in front of the leading thigh, the shoulders turned past square, the "
                              "head low behind the arms."),
            ('hook-strike-3', "Strike three, the overshoot and settle: the claws have swung through to hang low beyond the "
                              "leading shin, the fingertips near the ground line, the torso bowed forward over the leading leg, "
                              "the head down.")),
          pick='three keys of the strike: the card\'s impact as the first, then the follow-through and the settle of the inherited move\'s own card, as the Keep\'s giant strikes on three.'),
        P('hook-recovery', 'the recovery of the inherited Giant Hook', [(189, 'Recovery 3: wrists sag; one foot comes under hips; sockets lift as wrists close')],
          B("These three are the recovery after the hook; it is open and off balance, and none of the three looks like a "
            "wind-up: the claws stay low and in front of it or at its sides, never raised behind it.",
            ('hook-recovery-1', "Recovery one, the wrists sag: hunched forward, both arms hanging low in front of the knees, the "
                                "wrists limp, the long fingers trailing toward the ground line, the head down."),
            ('hook-recovery-2', "Recovery two, one foot comes under the hips: it steps the rear foot forward under its hips, "
                                "the torso half straightened, both arms dragging low at its sides."),
            ('hook-recovery-3', "Recovery three, the sockets lift as the wrists close: stooped and nearly at its full height "
                                "again, the head lifted, the amber sockets forward, both hands drawn in beside the hips with "
                                "the fingers closing."))),
        P('cry-tell', 'the wind-up of Warcry Rally', [(191, 'Tell 4: wrists cross ribs; hooks rake ribs; narrow crown bends back, eyes high; sockets hold as fingers open at chest')],
          B("These four are the wind-up of its war cry; it stands in the same place in all four with the feet planted wide, and "
            "each pose is a clearly different silhouette from the one before.",
            ('cry-tell-1', "Cry one, the wrists cross the ribs: both wrists crossed over the rib cage, each claw hand laid flat "
                           "on the opposite side of the ribs, the elbows out, the head bowed."),
            ('cry-tell-2', "Cry two, the hooks rake the ribs: the arms uncrossing, each hand dragged outward across the ribs "
                           "to its own side of the chest with the fingers hooked, the elbows lifted high and wide."),
            ('cry-tell-3', "Cry three, the crown bends back: the head thrown far back, the narrow twig crown bent back behind "
                           "the shoulders, the face and its amber sockets turned up to the sky, the chest pushed out, the "
                           "hands at the sides of the chest."),
            ('cry-tell-4', "Cry four, held: the head still thrown back with the sockets high, and both hands now held open in "
                           "front of the chest, the long fingers spread wide, the palms turned out."))),
        P('cry-strike', 'the release of Warcry Rally', [(191, 'Impact: hollow trunk groans, head stretches and band starts; travel: loose apron flares while band grows')],
          B("These two are the cry itself; the feet stand in the same place in both.",
            ('cry-strike-1', "The groan: the head and neck stretched far forward and level toward the right, the jaw hanging "
                             "wide open, the chest hollow, the body leaning into the cry from planted, bent legs, both arms "
                             "flung down and back behind the hips with the claws spread."),
            ('cry-strike-2', "The cry carries: the same forward lean held, the jaw still open, and the apron of dead leaves "
                             "flared out wide round the hips with its leaves lifted, the arms still back.")),
          pick='two keys, the card\'s impact and its travel; the Keep\'s giant has one.'),
        P('cry-recovery', 'the recovery of Warcry Rally', [(191, 'keys: claws to hips; crown tips down; apron and eyes settle')],
          B("These three are its recovery after the cry; it stands in the same place in all three.",
            ('cry-recovery-1', "Recovery one, the claws to the hips: straightening out of the lean, both claw hands brought to "
                               "rest on its hips, the jaw closing."),
            ('cry-recovery-2', "Recovery two, the crown tips down: the head bowed, the twig crown tipped forward and down over "
                               "the face, the hands still on the hips."),
            ('cry-recovery-3', "Recovery three, the apron and the eyes settle: the stooped ready stance of image 1, the apron "
                               "hanging straight, the amber sockets level and forward, the arms hanging forward.")),
          pick='three keys, the three the card names after "keys:".'),
        P('death', 'the death', [(188, 'Death, crown drops, claws flatten, apart-painted leaves and brief sap spray fade')],
          B("These three are its death; the leaves that fall and the spray of sap are not painted here.",
            ('death-1', "Death one, the crown drops: the knees buckling, the head fallen forward on the chest, the twig crown "
                        "dropped down over the face, both arms falling loose."),
            ('death-2', "Death two, the claws flatten: on its knees, the body pitched forward, both claw hands flat on the "
                        "ground line in front of it with the fingers splayed flat, the head hanging between the arms."),
            ('death-3', "Death three, fallen: collapsed forward on the ground line, a low heap of roots, sackcloth and dead "
                        "leaves, the arms stretched flat in front, the eye sockets dark with no light in them.")),
          pick='three keys, as the Keep\'s giant dies on three; the falling leaves and the spray are laid by code and by the effects, not painted into a key.'),
    ],
}

if __name__ == '__main__':
    plan = prepare(BODY, HERE)
    print(f"{plan['name']}: {len(plan['takes'])} takes prepared, {len(plan['keys'])} keys, {len(plan.get("made", []))} made")
