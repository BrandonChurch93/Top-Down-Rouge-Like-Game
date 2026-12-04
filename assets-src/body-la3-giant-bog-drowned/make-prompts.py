#!/usr/bin/env python3
"""The Giant Bog Drowned, prepared up to the take: what is its own. Writes passed-in/, original/prompts.json,
prepared.json and RECIPE.md of this folder through src/world/bodies/big/dev/prepare.py. No picture model is called.
Run: python3 assets-src/body-la3-giant-bog-drowned/make-prompts.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'src', 'world', 'bodies', 'big', 'dev'))
from prepare import prepare, P, B

CARD = 'game-plan/boss-cards/LA3-blighted-mire.md'
BEHAVIOURS = 'game-plan/ENEMIES-behaviours.md'

BODY = {
    'id': 'enemy_la3_giant_bog_drowned', 'name': 'Giant Bog Drowned', 'land': 3, 'landName': 'Blighted Mire',
    'giantOf': 'Swarmer',
    'card': {'file': CARD, 'from': 185, 'to': 192},
    'parent': {'key': 'EN14-1', 'name': 'Bog Drowned', 'slug': 'bog-drowned', 'where': 'top left', 'seed': (241, 256),
               'sheet': 'references/approved/Dusk Knight - Approved - EN14 - Blighted Mire regular enemies 1 to 5 - 1672x941.png',
               'blob': '667dcbb3fc04e8b348c361cdd72704a166f57b03'},
    'gait': {'card': 'Walk', 'rest': 'Walk', 'line': 187, 'quote': 'shuffling Walk, water spills off leading knee'},
    'opening': {'line': 189, 'quote': 'Opening, leans on heel of pole, shoulders shake, eyes down',
                'ideaLine': 618, 'ideaQuote': 'leans on its cleaver, snout down, sides heaving, shield dragging'},
    'apart': {'line': 188, 'quote': 'Painted apart: two hands and hook, shackle chain, head and eyes, coat'},
    'counts': [(190, 'Tell 4', 'hook-tell'), (190, 'Recovery 3', 'hook-recovery'), (191, 'Tell 4', 'cry-tell')],
    'words': {
        'who': ("a huge drowned dead man, stooped and heavy, with blue-grey waterlogged skin, long lank hair of moss green "
                "hanging over his shoulders, a weed-green beard, pale blank eyes, a ragged knee-length coat of ochre yellow "
                "rags with strands of green bog weed hanging from its torn hem, worn brown leather boots, an iron shackle on "
                "the wrist nearer the viewer with a short broken chain hanging from it, and one long rusty iron boathook, a "
                "straight pole with a curled hook at its end, held in both hands."),
        'same': ("the same blue-grey skin, lank moss-green hair, ochre rag coat with hanging weed, brown boots, iron wrist "
                 "shackle with its short broken chain, rusty iron boathook and colours"),
        'look': ("It is the same drowned dead man grown huge and heavy: blue-grey waterlogged skin, long lank moss-green hair "
                 "over the shoulders, a weed-green beard, pale blank eyes, a ragged knee-length coat of ochre yellow rags with "
                 "strands of green bog weed hanging from its torn hem, worn brown leather boots, an iron shackle on the wrist "
                 "nearer the viewer with a short broken chain of a few links hanging from it, and a long rusty iron boathook, "
                 "a straight pole with a curled hook at its end, held in both hands and stretched out ahead of him toward the "
                 "right. He stands stooped in mid shuffle, in the pose of image 1."),
        'gear': ("In every figure: he holds the one boathook, a straight rusty iron pole with one curled hook at its front end, "
                 "and no other weapon and no shield; the iron shackle stays on the same wrist with its short broken chain "
                 "hanging free, fastened to nothing; the coat of ochre rags and both boots are on him. Nothing on him glows; "
                 "the eyes are pale and blank. No water is painted: no splash, no ripples, no puddle, no drips. His colours are "
                 "blue-grey, ochre, moss green and rust; there is no magenta, no crimson and no red anywhere on him. No marks, "
                 "no signs and no letters on anything."),
    },
    'pieces': [
        P('move', 'the walk, the card\'s gait', [(187, 'shuffling Walk, water spills off leading knee')],
          B("These four are the keys of his walk cycle, a slow dragging shuffle with the boathook carried level in both hands "
            "and stretched ahead of him, so that the four keys played in a loop read as walking; the top of the head reaches "
            "almost the same height in all four, he never crouches:",
            ('move-1', "Contact A: the leg nearer the viewer is set forward, the knee bent and the boot flat on the ground, and "
                       "the leg farther from the viewer, partly hidden behind, trails back with its toe dragging; a short "
                       "stride. The pole is level at waist height, the hook well ahead of him."),
            ('move-2', "Passing A: he stands on the near leg under the body, the far leg lifted a little and bent, passing the "
                       "standing leg; the body rocked a little upright, the pole drawn back so that the hook is nearer to him."),
            ('move-3', "Contact B, the opposite stride of figure 2: the far leg is set forward, the boot flat on the ground, "
                       "and the near leg trails back behind the body with its toe dragging, the near boot clearly in sight at "
                       "the rear. The pole level again, the hook well ahead."),
            ('move-4', "Passing B: he stands on the far leg under the body, the near leg lifted in front with the knee bent and "
                       "the boot off the ground; the pole drawn back, the chain swung forward from the wrist.")),
          gait='Walk',
          pick='four keys of the walk, as the Keep\'s giant has (the regular\'s walk repainted at the giant\'s size); the giant has no row of its own in the table of clips (`game-plan/ENEMIES-behaviours.md` l.624). The water that spills off the knee is the effects\', not painted into a key.'),
        P('entry', 'the entry', [(189, 'entry, hook noses out, rags follow, wet eyes rise')],
          B("These three are his entry into the fight; he stands in the same place in all three.",
            ('entry-1', "Entry one, the hook noses out: he is bent double in a deep crouch, the head down so that the hair "
                        "hides the face, and the boathook pushed out low and level in front of him at knee height, the hook "
                        "leading far ahead."),
            ('entry-2', "Entry two, the rags follow: he rises half way, the knees still bent, the ochre rags of the coat "
                        "swung forward round his legs, the pole lifted to hip height, the face still turned down."),
            ('entry-3', "Entry three, the wet eyes rise: standing stooped at his full height, the head lifted, the pale eyes "
                        "looking straight ahead toward the right, the pole held level across the body in both hands.")),
          pick='three keys, one for each of the card\'s three phrases.'),
        P('rest', 'the rest between attacks', [(189, 'Rest, pole sinks across lap, eye follows wrist')],
          B("These three are his rest between attacks; he stands stooped in the same place in all three, the boots planted, "
            "at the same height.",
            ('rest-1', "Rest one: the pole held level across the body in both hands at waist height, the head level, the "
                       "eyes ahead."),
            ('rest-2', "Rest two, the pole sinks: both arms let down so that the pole hangs level across his thighs, the "
                       "hook drooping, the shoulders sagged."),
            ('rest-3', "Rest three, the eye follows the wrist: the pole still low across the thighs, the head turned down "
                       "and toward the viewer, looking at the shackled wrist, which is turned up a little so that the chain "
                       "hangs clear.")),
          pick='three keys (level; the pole sinks; the eye follows the wrist), as the Keep\'s giant rests on three.'),
        P('opening', 'the opening pose, winded', [(189, 'Opening, leans on heel of pole, shoulders shake, eyes down')],
          B("These two are the same winded, spent pose, breathing in and breathing out; he is open and does not guard "
            "himself, and the boots stand in the same place in both.",
            ('opening-1', "Winded, breath in: the boathook stood upright on the ground in front of him, its hook end up above "
                          "his head and its butt end on the ground line, and he leans on it with both hands gripping the pole "
                          "at chest height, the knees sagging, the head hung, the eyes on the ground; the shoulders raised and "
                          "the chest full."),
            ('opening-2', "Winded, breath out: the same pose leaning on the upright pole, with the shoulders dropped lower and "
                          "rolled forward, the chest hollow, the head hung lower between the arms, the chain hanging straight "
                          "down from the wrist.")),
          pick='two keys, the breath in and the breath out, so that the hold is alive by paint as well as by code (the card, l.5); the Keep\'s giant has one key and breathes by code.'),
        P('flinch', 'the flinch', [(189, 'Flinch, hook swings out and wrist pulls chain, then eyes return')],
          B("These three are a flinch from a heavy blow; the boots stay near the same place.",
            ('flinch-1', "Flinch one, the hook swings out: the body knocked back, the head snapped away from the right, the "
                         "hands thrown wide so that the pole swings out and up in front of him, held loosely, the hook high."),
            ('flinch-2', "Flinch two, the wrist pulls the chain: a half step back, the weight on the rear leg; the shackled "
                         "arm jerked in against the chest so that the short chain whips out level, the other hand alone "
                         "holding the pole low with its hook on the ground line."),
            ('flinch-3', "Flinch three, the eyes return: both hands on the pole again at waist height, the head back to the "
                         "front, the pale eyes on the right again, the boots planted.")),
          pick='three keys, as the Keep\'s giant flinches on three.'),
        P('hook-tell', 'the wind-up of the inherited Giant Hook', [(190, 'Tell 4: foot plants in water, eyes forward; hook unthreads across hip; wrist cants back and eyes track marked tip; hook heel holds behind elbow')],
          B("These four are the wind-up of a wide sweeping cut of the boathook; the boots stay planted in the same place in all "
            "four, and each pose is a clearly different silhouette from the one before.",
            ('hook-tell-1', "Wind-up one, the foot plants: he halts with the leading boot stamped down flat and wide, the "
                            "knees bent, the pole level at the waist, the head up, the eyes forward toward the right."),
            ('hook-tell-2', "Wind-up two, the hook unthreads across the hip: he draws the pole back across his body, sliding "
                            "it through the leading hand past his hip, so that the hook is now close in front of his belly "
                            "and the butt end of the pole sticks far out behind him."),
            ('hook-tell-3', "Wind-up three, the wrist cants back: the pole swung up and back over the rear shoulder, the "
                            "shackled wrist bent back, the hook high behind his head against the empty background, the head "
                            "turned to look back and up at the hook's tip."),
            ('hook-tell-4', "Wind-up four, held: fully loaded, the torso twisted away to the rear, the weight sunk on the bent "
                            "back leg, the pole held out level behind him at shoulder height with the hook at its far rear "
                            "end, the rear elbow raised in front of the pole, the head turned forward again with the eyes on "
                            "the right."))),
        P('hook-strike', 'the strike of the inherited Giant Hook',
          [(190, 'Impact: two hands draw hook through fan, no movement of feet, eyes on arc'),
           (BEHAVIOURS, 106, 'S1 snaps the limb across the fan at damage onset, S2 follows through past the far shoulder, S3 overshoots then starts to settle'),
           (BEHAVIOURS, 108, '3 / 3 / 3, repaint the regular pose set at 2.5x')],
          B("These three are the strike of the hook, swept forward, toward the right of the picture, the way he faces; in all "
            "three the hook is in front of him, on the right side of his body, never behind his back; the boots stay planted "
            "in the same place and he does not lunge.",
            ('hook-strike-1', "Strike one, the hit: both arms swung round to the front and stretched out toward the right at "
                              "chest height, the pole level and at its full reach, the curled hook at the very front of the "
                              "figure against the empty background, the head low behind the arms, the eyes on the hook."),
            ('hook-strike-2', "Strike two, the follow-through: the pole swept on across and down past the leading shoulder, "
                              "the hook low in front of the leading knee, the shoulders turned past square, the chain flung "
                              "out from the wrist."),
            ('hook-strike-3', "Strike three, the overshoot and settle: the hook has swung through to rest low beyond the "
                              "leading boot, its tip near the ground line, the torso bowed forward over the leading leg, the "
                              "head down.")),
          pick='three keys of the strike: the card\'s impact as the first, then the follow-through and the settle of the inherited move\'s own card, as the Keep\'s giant strikes on three.'),
        P('hook-recovery', 'the recovery of the inherited Giant Hook', [(190, 'Recovery 3: shoulders bend; hook backs out as chain falls; eyes rise and arms level')],
          B("These three are the recovery after the hook; he is open and off balance, and none of the three looks like a "
            "wind-up: the hook stays low and in front of him, never raised behind him.",
            ('hook-recovery-1', "Recovery one, the shoulders bend: hunched far forward over the pole, both arms hanging low, "
                                "the hook on the ground line ahead, the head down."),
            ('hook-recovery-2', "Recovery two, the hook backs out: he drags the pole back toward himself along the ground "
                                "line, the torso half straightened, the chain hanging straight down from the wrist."),
            ('hook-recovery-3', "Recovery three, the eyes rise and the arms level: stooped and nearly at his full height "
                                "again, the head lifted, the eyes forward, the pole brought up level at the waist in both "
                                "hands."))),
        P('cry-tell', 'the wind-up of Warcry Rally', [(191, 'Tell 4: hook turns mouth up, eyes down; wrists strike shackle once; neck stretches and eyes rise; water gathers under chin as pole takes weight')],
          B("These four are the wind-up of his war cry; he stands in the same place in all four with the boots planted wide, "
            "and each pose is a clearly different silhouette from the one before.",
            ('cry-tell-1', "Cry one, the hook turns mouth up: he stands the pole upright in front of him, its butt on the "
                           "ground line and its hook above his head with the hook's opening turned upward, both hands low on "
                           "the pole, the head bowed, the eyes down."),
            ('cry-tell-2', "Cry two, the wrists strike the shackle: the pole leaning in the crook of his far arm, he lifts "
                           "both forearms in front of his chest and knocks the far wrist down on the iron shackle of the near "
                           "wrist, the elbows out wide, the chain jumping."),
            ('cry-tell-3', "Cry three, the neck stretches: both hands back on the upright pole at chest height, the head "
                           "thrown back, the neck stretched long, the face and its pale eyes turned up to the sky, the "
                           "chest pushed out."),
            ('cry-tell-4', "Cry four, held: he hangs his weight on the upright pole, both hands gripping it high above his "
                           "head, the body leaning back from it with the arms straight, the head still back, the mouth "
                           "shut tight, the beard hanging."))),
        P('cry-strike', 'the release of Warcry Rally', [(191, 'Impact: drowned bellows as band starts; travel: coat flares as 0.50 s moving band reaches edge, Hit')],
          B("These two are the cry itself; the boots stand in the same place in both.",
            ('cry-strike-1', "The bellow: the head and neck thrust far forward and level toward the right, the jaw hanging "
                             "wide open, the body leaning into the cry from planted, bent legs, one hand holding the upright "
                             "pole beside him, the shackled arm flung down and back behind the hip with the chain flying."),
            ('cry-strike-2', "The cry carries: the same forward lean held, the jaw still open, and the rags of the ochre "
                             "coat flared out wide behind and round him, lifted as by a wind from the front, the hair blown "
                             "back.")),
          pick='two keys, the card\'s impact and its travel; the Keep\'s giant has one.'),
        P('cry-recovery', 'the recovery of Warcry Rally', [(191, 'keys: pole slips, wrist catches then eyes level')],
          B("These three are his recovery after the cry; he stands in the same place in all three.",
            ('cry-recovery-1', "Recovery one, the pole slips: straightening out of the lean, the jaw closing, the upright "
                               "pole sliding through his loose hand and tipping forward away from him, the hook falling "
                               "toward the right."),
            ('cry-recovery-2', "Recovery two, the wrist catches: the shackled hand snatched forward and caught the falling "
                               "pole at its middle, the pole stopped at a slant in front of him, the knees bent, the head "
                               "down toward the hands."),
            ('cry-recovery-3', "Recovery three, the eyes level: the stooped ready stance of image 1, the pole level in both "
                               "hands, the eyes level and forward.")),
          pick='three keys from the card\'s three phrases (the pole slips; the wrist catches; the eyes level).'),
        P('death', 'the death', [(189, 'Death, knees drop, chain hangs still, coat spreads, face goes under, elemental vapour and short spray fade')],
          B("These three are his death; the vapour and the spray are not painted here.",
            ('death-1', "Death one, the knees drop: he has dropped on both knees, the body still upright, the pole slipping "
                        "from the open hands and falling forward, the head sunk on the chest, the chain hanging straight and "
                        "still from the wrist."),
            ('death-2', "Death two, the coat spreads: pitched forward on hands and knees, the ochre rags of the coat spread "
                        "out wide and flat round him on the ground line, the pole lying on the ground line in front, the "
                        "head hanging low."),
            ('death-3', "Death three, the face goes under: fallen flat, face down, a low heap of spread ochre rags and lank "
                        "hair on the ground line, the face hidden, one arm stretched ahead beside the fallen pole, the "
                        "shackle and its chain lying still.")),
          pick='three keys, as the Keep\'s giant dies on three; the vapour and the spray are laid by code and by the effects, not painted into a key.'),
    ],
}

if __name__ == '__main__':
    plan = prepare(BODY, HERE)
    print(f"{plan['name']}: {len(plan['takes'])} takes prepared, {len(plan['keys'])} keys, {len(plan.get("made", []))} made")
