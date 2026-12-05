#!/usr/bin/env python3
"""The Giant Frost Draugr, prepared up to the take: what is its own. Writes passed-in/, original/prompts.json,
prepared.json and RECIPE.md of this folder through src/world/bodies/big/dev/prepare.py. No picture model is called.
Run: python3 assets-src/body-la5-giant-frost-draugr/make-prompts.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'src', 'world', 'bodies', 'big', 'dev'))
from prepare import prepare, P, B

CARD = 'game-plan/boss-cards/LA5-frostpeak-pass.md'
GAIT = 'heavy, lurching dead-march strides with the broadsword trailing low behind the hip and frost dust shaking off the rusted nasal helm on every step'
OPENING = ('Opening pose (held, and what breathes): Knees bent heavy with the broadsword tip wedged in the snow, left hand '
           'gripping the rusted knee-guard, helm sagging low and cyan eyes flickering dim; chest heaves and frost vapour rises')
DEATH = ('1. Broadsword slips from numb fingers and plants upright in the snow, giant pitching forward onto both knees, cyan '
         'eyes sputtering. 2. Collapses face-first into the drift as frost cracks race across the blue hide, eyes '
         'extinguishing. 3. Fractures into a short fading spray of ice splinters and snow dust that clears cleanly, leaving no '
         'pool and no loose limbs')

# The lead's ruling of Dec 4, 2026, 8:57 PM MT: "Two words go with every sheet asked from it: blue-skinned (the plan's
# word, l.172) and the blade clear of both legs. A sheet that tangles again is not kept." The seven sheets asked before
# the ruling was read (rest take 2, move, entry, opening, flinch, hook-tell, hook-strike) carry the same in their own
# words ("dark slate-blue frozen skin"; "the broadsword is held CLEAR OF THE LEGS"); every sheet asked after it, and
# every take again, carries the two by their letter.
RULED_WORDS = ("It is blue-skinned in every pose: the bare skin of its face, arms, chest and legs is the same deep, dark "
               "slate blue as in image 1, never brown and never paler. The blade stands clear of both legs in every pose.")

BODY = {
    'id': 'enemy_la5_giant_frost_draugr', 'name': 'Giant Frost Draugr', 'land': 5, 'landName': 'Frostpeak Pass',
    'giantOf': 'Swarmer',
    'card': {'file': CARD, 'from': 170, 'to': 182},
    'toDraw': {'line': 172, 'quote': 'Picture: To be drawn, 2.5x the knight\'s size, painted right-facing three-quarter and mirrored, based on MEASURED Round 3 `EN18-1` (Frost Draugr)'},
    'parent': {'key': 'EN18-1', 'name': 'Frost Draugr', 'slug': 'frost-draugr', 'where': 'top left', 'seed': (304, 257),
               'sheet': 'references/approved/Dusk Knight - Approved - EN18 - Frostpeak Pass regular enemies 1 to 5 - 1672x941.png',
               'blob': '0969dc466fc56d7bd0e4b8d24a32567c18db4c04'},
    # This card names no gait by its word (l.173 paints the stride and names no pace): the gait is its kind's, the
    # Swarmer's, as the plan's behaviours give it. A PICK of the painter, said in the recipe.
    'gait': {'card': 'Walk', 'rest': 'Walk', 'file': 'game-plan/ENEMIES-behaviours.md', 'line': 76,
             'quote': 'Fodder, Walk, straight to the rider with soft separation',
             'pick': 'this card names no gait by its word (`game-plan/boss-cards/LA5-frostpeak-pass.md` l.173 paints the stride, "heavy, lurching dead-march strides", and names no pace); the gait is its kind\'s, the Swarmer\'s'},
    'opening': {'line': 177, 'quote': OPENING,
                'ideaLine': 618, 'ideaQuote': 'leans on its cleaver, snout down, sides heaving, shield dragging'},
    'apart': {'line': 174, 'quote': 'Painted apart: Head and nasal helm, torso and ragged hides, right sword arm and notched broadsword, clawed left arm, legs'},
    'counts': [(180, 'Tell poses (3)', 'hook-tell'), (180, 'Strike pose (1)', 'hook-strike'), (180, 'Recovery poses (3, 0.50 s)', 'hook-recovery'),
               (181, 'Tell poses (3)', 'cry-tell'), (181, 'Strike pose (1)', 'cry-strike'), (181, 'Recovery poses (3, 0.6 s)', 'cry-recovery')],
    'maxFigures': 4,
    # Take 1 of the look held the blade slanting down and forward across its own legs (my words asked it so), and the
    # first sheet of his keys (t1_rest) still tangled blade and legs though every pose was asked clear of them: a sheet
    # copies its look. So the look is taken again with the blade down and back behind the rear heel, free of the legs.
    'lookAsked': {1: {
        'look': ("It is the same frozen corpse warrior grown huge and towering: gaunt and long-armed but broad in the shoulders, "
                 "with frozen skin of a deep, dark slate blue, a skull-like face with bared teeth and two glowing pale-cyan eyes "
                 "under a dented, rusted iron nasal helm crusted with ice, ragged dark brown winter hides and iron-studded "
                 "leather straps over the chest and the hips, a rusted iron knee-guard on each knee, and heavy fur-topped boots. "
                 "New on the giant: a thin crust of pale ice along the tops of the shoulders and over the knuckles, and its iron "
                 "broadsword is huge, long and broad, dark with rust, notched along its edge and crusted with ice near the hilt. "
                 "Unlike image 1 it stands tall, in a guard stance with the shoulders rolled a little forward and the knees only "
                 "a little bent, so that the figure is clearly taller than it is wide. It grips the broadsword low in its sword "
                 "hand, close to the body, the blade slanting down and forward past the knee with its point just above the "
                 "ground in front of the leading boot, not stretched out behind it; the bare clawed free hand is raised forward "
                 "at chest height, the fingers spread."),
    }},
    'lookReworded': {2: "the lead's ruling of Dec 4, 2026, 7:43 PM MT: his sheets are asked with the blade clear of the legs; IF "
                        "the first sheet of his keys still tangles blade and legs, the look is taken again before more keys. "
                        "The first sheet (t1_rest, 8:20 PM MT) still tangled them; a sheet copies its look, so the look is "
                        "asked with the blade where every sheet wants it"},
    'lookAgain': {2: "Mind this above all, since the last try got it wrong: the last try held the broadsword slanting down and "
                     "forward across the front of its own legs, so that the blade covered a knee, the shins and a boot. In "
                     "this figure the blade hangs down and back BEHIND the body, beside and behind the rear leg, and crosses "
                     "no part of either leg: between the blade and the rear boot there is clear empty background. The figure "
                     "is still clearly TALLER than it is wide, and the broadsword is as huge, broad, dark and notched as "
                     "before."},
    'words': {
        'who': ("a towering frostbitten corpse warrior, gaunt and long-armed but broad in the shoulders, with frozen skin of a "
                "deep, dark slate blue, a skull-like face with two glowing pale-cyan eyes under a dented, rusted iron nasal helm "
                "crusted with ice, ragged dark brown winter hides and iron-studded leather straps over the chest and the hips, a "
                "thin crust of pale ice along the shoulders and the knuckles, heavy fur-topped boots, a bare clawed free hand, "
                "and one huge, broad, notched iron broadsword, dark with rust and edged with ice, in its sword hand."),
        'same': ("the same dark slate-blue frozen skin, rusted nasal helm, glowing pale-cyan eyes, ragged dark brown hides and "
                 "studded straps, fur-topped boots, clawed free hand, one huge notched rusted broadsword and colours"),
        'look': ("It is the same frozen corpse warrior grown huge and towering: gaunt and long-armed but broad in the shoulders, "
                 "with frozen skin of a deep, dark slate blue, a skull-like face with bared teeth and two glowing pale-cyan eyes "
                 "under a dented, rusted iron nasal helm crusted with ice, ragged dark brown winter hides and iron-studded "
                 "leather straps over the chest and the hips, a rusted iron knee-guard on each knee, and heavy fur-topped boots. "
                 "New on the giant: a thin crust of pale ice along the tops of the shoulders and over the knuckles, and its iron "
                 "broadsword is huge, long and broad, dark with rust, notched along its edge and crusted with ice near the hilt. "
                 "Unlike image 1 it stands tall, in a guard stance with the shoulders rolled a little forward and the knees only "
                 "a little bent, so that the figure is clearly taller than it is wide. It grips the broadsword low in its sword "
                 "hand, the hand hanging beside the hip of the rear leg; the blade points steeply down and a little BACK, "
                 "behind the body, with its point just above the ground a short way behind the heel of the rear boot. The "
                 "whole blade stands free against the empty background behind the figure: it does not pass in front of or "
                 "behind either leg, it touches no knee, no shin and no boot, and both legs are seen whole from the hip to "
                 "the boot. The bare clawed free hand is raised forward at chest height, the fingers spread."),
        'gear': ("In every figure: it holds one broadsword, always in the same hand, unless the pose says the sword has left the "
                 "hand; it has no shield and no second weapon; the nasal helm stays on its head; it has two arms, two legs and "
                 "no rider. Only the two eyes glow, pale cyan; nothing else on it glows unless the pose says so. No snow, no ice "
                 "on the ground, no frost mist and no breath are painted. Its skin is dark slate blue and its hides dark brown, "
                 "both much darker than snow; the ice on it is a thin pale crust and never covers it. Its colours are dark slate "
                 "blue, dark brown, rust-brown iron and pale ice; there is no magenta and no crimson anywhere on it and no "
                 "blood. No marks, no signs and no letters on anything."),
        'whole': ("Unless a pose says it is low, it stands as tall as in image 1; the broadsword is as long, as broad and as dark "
                  "as in image 1 in every pose, never thinner and never paler, and it stands whole inside the picture. In "
                  "every pose after the reference pose the broadsword is held CLEAR OF THE LEGS: the blade never lies across "
                  "the shins, the knees or the boots, and both legs are seen whole, from the hip to the boot."),
    },
    'pieces': [
        P('move', 'the dead march, its kind\'s gait', [(173, GAIT)],
          B("These three are keys of its walk, a heavy, lurching dead march, the body swaying from side to side, the "
            "broadsword trailing low behind the hip with its point just above the ground line, the clawed free hand forward, "
            "so that the keys played in a loop read as marching; the head stays at almost the same height in all three:",
            ('move-1', "March one: the leg nearer the viewer swung forward stiff and set down flat on the ground line, the "
                       "far leg back with its heel lifted, the shoulders lurched toward the front leg."),
            ('move-2', "March two, passing: standing on the near leg, straight under the body, the far leg dragged forward "
                       "past it with the boot just off the ground line, the body upright, the helm tipped a little down."),
            ('move-3', "March three, the opposite step of figure 2: the far leg set forward flat on the ground line, the near "
                       "leg back behind the body with its heel lifted, the shoulders lurched the other way.")),
          gait='Walk',
          pick='three keys of the march, played move-1, move-2, move-3, move-2. The giant has no row of its own in the table of clips (`game-plan/ENEMIES-behaviours.md` l.624). The frost dust off the helm is the effects\', not painted.'),
        P('entry', 'the entry', [(175, '1. Rises out of a snowbank hunched low, broadsword dragging behind, cyan eyes igniting under the nasal helm. 2. Straightens to full towering height, clawed left hand raking the air and broadsword swinging forward, eyes blazing. 3. Plants both boots wide in the snow, shoulders rolled forward, cyan eyes locked on the rider')],
          B("These three are its entry into the fight; the snowbank and the snow are not painted.",
            ('entry-1', "Entry one, rising: hunched very low, the knees bent deep and the back rounded, the head down under "
                        "the helm with the two eyes bright, the broadsword dragged behind it with its blade lying along the "
                        "ground line, the free hand on the ground line in front."),
            ('entry-2', "Entry two, to its full height: straightened up tall, the clawed free hand flung up and forward "
                        "above the head, raking, the fingers spread, the broadsword swung forward and level at the hip, "
                        "its point toward the right."),
            ('entry-3', "Entry three, planted: both boots set wide apart and flat on the ground line, the shoulders rolled "
                        "forward, the head pushed forward and level, the broadsword held as in image 1, down and back "
                        "behind the rear boot, the free hand raised.")),
          pick='three keys, the card\'s three poses.'),
        P('rest', 'the rest between attacks', [(176, '1. Hunched forward guard stance, notched broadsword held low at the right knee, clawed left hand raised, cyan eyes fixed ahead. 2. Slow ragged chest heave as ice crackles along the pauldrons, sword tip dipping slightly, eyes steady')],
          B("These two are its rest between attacks; it stands in the same place in both.",
            ('rest-1', "Rest one: the guard stance, the shoulders hunched forward, the broadsword held low at the knee "
                       "with its point just above the ground line in front, the clawed free hand raised at chest height."),
            ('rest-2', "Rest two, the chest heaves: the same stance with the chest swelled and the shoulders risen a "
                       "little, the head a little back, and the point of the broadsword dipped onto the ground line.")),
          again={2: "Mind this above all, since the last try got it wrong: the last try copied a reference pose whose blade "
                    "lay across its own legs, and in both rests the blade crossed a knee, a shin or a boot. Image 1 now "
                    "holds the broadsword down and back BEHIND the body, free of the legs. In rest one the broadsword hangs "
                    "exactly as in image 1, low beside the knee of the rear leg, its blade pointing down and back behind "
                    "the rear boot and not in front; in rest two only its point dips to touch the ground line behind the "
                    "rear heel. In both rests the blade crosses no part of either leg and both legs are seen whole."},
          pick='two keys, the card\'s two poses; the frost breath and the sway of the hide strips between them are small motion by code and the effects.'),
        P('opening', 'the opening pose, winded', [(177, OPENING)],
          B("These two are the same winded, spent pose, breathing in and breathing out; it is open and does not guard "
            "itself, and it stands in the same place in both.",
            ('opening-1', "Winded, breath in: both knees bent heavy, the broadsword stood upright a short step ahead of "
                          "the leading boot with its point in the ground line, the whole blade against the empty "
                          "background in front of the figure and covering no part of either leg, the sword arm reaching "
                          "forward with the hand resting on its hilt, the free hand gripping its own knee-guard, the back "
                          "bent, the helm sagging low, the two eyes dim, the chest full."),
            ('opening-2', "Winded, breath out: the same pose with the chest hollow and the shoulders dropped, the head "
                          "hung lower between them so that the helm hides the face, the eyes two faint dim points.")),
          pick='two keys of the card\'s one held pose: the breath in and the breath out ("chest heaves"); the frost vapour is the effects\'.'),
        P('flinch', 'the flinch', [(178, '1. Torso snaps back on the heels, broadsword flaring wide for balance, cyan eyes flashing sharp. 2. Stomps the lead boot down and hauls the sword back to guard, eyes cold')],
          B("These two are a flinch from a heavy blow.",
            ('flinch-1', "Flinch one, snapped back: the body thrown back on its heels, the toes of both boots lifted, the "
                         "head back, the sword arm flung out wide and high behind it so that the broadsword stands out "
                         "against the empty background, the free hand thrown up."),
            ('flinch-2', "Flinch two, the boot stomps: the leading boot stamped down flat and far forward, the knee bent, "
                         "the body leaned in over it, the broadsword hauled back down to the guard of image 1, beside "
                         "the hip of the rear leg, its blade down and back behind the rear boot.")),
          pick='two keys, the card\'s two poses.'),
        P('hook-tell', 'the wind-up of the inherited Giant Hook', [(180, 'Tell poses (3): 1. Shifts back onto the right heel, drawing the notched broadsword far behind the hip while the clawed left hand points down the cone, cyan eyes locked. 2. Shoulders twist tight with ice crackling off the blade edge, knees bent low, eyes narrowed. 3. Held coiled slash poise at the rear edge of the cone, sword blade gleaming pale cyan, eyes fierce')],
          B("These three are the wind-up of one heavy sweeping cut of the broadsword toward the right; the boots stay planted "
            "in the same place in all three, and each pose is a clearly different silhouette from the one before.",
            ('hook-tell-1', "Wind-up one, back on the heel: the weight shifted back onto the rear heel, the broadsword drawn "
                            "far back behind the hip, level, its point toward the left, and the clawed free hand stretched "
                            "straight out toward the right, pointing."),
            ('hook-tell-2', "Wind-up two, the shoulders twist: both knees bent low, the shoulders twisted far round away "
                            "from the right so that the back shows, the broadsword carried up behind the far shoulder, "
                            "the free hand drawn in across the chest."),
            ('hook-tell-3', "Wind-up three, held: fully coiled, the broadsword raised high behind the head with both hands "
                            "on its hilt and its blade against the empty background, the edge of the blade bright pale "
                            "cyan, the head low and forward, the eyes bright.")),
          pick='three keys, the card\'s three poses; the pale-cyan gleam on the blade\'s edge in the held key is painted, as the card names it.'),
        P('hook-strike', 'the strike of the inherited Giant Hook', [(180, 'Strike pose (1): 1. Whips the notched broadsword across the full 55 deg cone in one heavy cleave, torso lunging forward, cyan eyes bright')],
          B("This one is the strike, thrown toward the right of the picture; the boots stay planted.",
            ('hook-strike-1', "The cleave: the body lunged forward over the bent leading knee, both arms thrown out to "
                              "their full reach toward the right, the broadsword level at the very front of the figure, "
                              "its whole blade against the empty background, the eyes bright.")),
          pick='one key of the strike, the card\'s own count (`game-plan/ENEMIES-behaviours.md` l.108 gives the regular\'s move three; this card dresses it on one strike pose), as RULED on land 4\'s by the lead (Dec 4, 2026, 3:53 PM MT).'),
        P('hook-recovery', 'the recovery of the inherited Giant Hook', [(180, 'Recovery poses (3, 0.50 s): 1. Sword follows through across the left hip, snow kicking up, eyes tracking. 2. Hauls the heavy blade back to the right side, shoulders rolling, eyes steady. 3. Resumes hunched guard stance, left claw raised, cyan eyes locked')],
          B("These three are the recovery after the cut; it is open, and none of the three looks like a wind-up: the "
            "broadsword is never behind the head and never drawn back behind the hip.",
            ('hook-recovery-1', "Recovery one, the follow-through: the broadsword swung on past the body and down, both "
                                "arms reaching forward and low, its point on the ground line well ahead of the leading "
                                "boot, the whole blade against the empty background in front of the figure, the body "
                                "bent over it, the rear leg stretched out behind for balance."),
            ('hook-recovery-2', "Recovery two, hauling it back: the body half risen, both hands dragging the broadsword "
                                "back level at the height of the belt, above the thighs, its point still toward the "
                                "right, the shoulders rolling."),
            ('hook-recovery-3', "Recovery three: the guard stance again, the broadsword down and back behind the rear "
                                "boot as in image 1, the clawed free hand raised, a little lower and more hunched than "
                                "image 1.")),
          sheetNote=RULED_WORDS,
          pick='three keys, the card\'s three poses.'),
        P('cry-tell', 'the wind-up of Warcry Rally', [(181, 'Tell poses (3): 1. Plants the broadsword hilt-up in the snow, throwing both shoulders back and spreading the clawed left hand wide, cyan eyes flaring. 2. Tilts the nasal helm skyward, ribcage swelling under the ragged hides, ice dust shaking loose, eyes burning bright. 3. Held peak roar crouch with frost mist swirling around the boots and jaw stretched wide, sword steady, cyan eyes blazing')],
          B("These three are the wind-up of its war cry; it stands in the same place in all three, and in all three the "
            "broadsword stands upright a short step ahead of its leading boot, its point in the ground line and its hilt "
            "up, the whole blade against the empty background in front of the figure and covering no part of either leg, "
            "and each pose is a clearly different silhouette from the one before.",
            ('cry-tell-1', "Cry one, the sword planted: the sword arm reaching forward, its hand on the hilt of the "
                           "upright broadsword, both "
                           "shoulders thrown back, the chest out, the clawed free hand flung out wide to the side, the "
                           "fingers spread."),
            ('cry-tell-2', "Cry two, the helm to the sky: the head tipped far back so that the nasal helm points up, the "
                           "ribcage swelled wide under the hides, both arms drawn in, the sword hand still on the hilt."),
            ('cry-tell-3', "Cry three, held: a deep crouch behind the upright broadsword, the knees wide, the head "
                           "thrust forward and the jaw stretched wide open, the eyes very bright, the free hand clawed "
                           "open beside the head.")),
          again={2: "Mind this above all, since the last try got it wrong: the last try stood the upright broadsword in "
                    "front of the rear leg, so that the blade covered the rear boot and part of the rear leg. Set aside "
                    "the words 'ahead of its leading boot': in every pose of this sheet after the reference pose the "
                    "planted broadsword stands BEHIND the figure, at the left of it, a clear step to the left of the "
                    "rear boot, upright, its point in the ground line, with clear empty background between the blade and "
                    "the rear boot from the hilt down to the ground; the sword arm reaches back and out to its hilt. "
                    "The blade touches and covers no boot, no shin, no knee and no thigh, and both legs are seen whole. "
                    "The broadsword stands in that same place in all three poses."},
          sheetNote=RULED_WORDS,
          pick='three keys, the card\'s three poses; the ice dust and the frost mist are the effects\', not painted.'),
        P('cry-strike', 'the release of Warcry Rally', [(181, 'Strike pose (1): 1. Releases a booming dead warcry as the Shockwave ring expands from 0 to 2.5 L, clawed hand sweeping outward, cyan eyes bright')],
          B("This one is the war cry itself.",
            ('cry-strike-1', "The cry: risen to its full height, the broadsword standing upright a short step ahead "
                             "of its leading boot with its point in the ground line, the whole blade against the empty "
                             "background and covering no part of either leg, the sword arm reaching forward with the "
                             "hand on its hilt, the jaw wide open, the head forward, the clawed free hand swept far up "
                             "and out above the hilt toward the right, the fingers spread.")),
          again={2: "Mind this above all, since the last try got it wrong: the last try stood the upright broadsword in "
                    "front of the rear leg, so that the blade covered the rear boot and part of the rear leg. Set aside "
                    "the words 'ahead of its leading boot': in every pose of this sheet after the reference pose the "
                    "planted broadsword stands BEHIND the figure, at the left of it, a clear step to the left of the "
                    "rear boot, upright, its point in the ground line, with clear empty background between the blade and "
                    "the rear boot from the hilt down to the ground; the sword arm reaches back and out to its hilt. "
                    "The blade touches and covers no boot, no shin, no knee and no thigh, and both legs are seen whole. "
                    "The clawed free hand still sweeps far up and out toward the right."},
          sheetNote=RULED_WORDS,
          pick='the ring is the effects\'; the key is the body at the instant it starts.'),
        P('cry-recovery', 'the recovery of Warcry Rally', [(181, 'Recovery poses (3, 0.6 s): 1. Head drops forward as frost breath clears, right hand gripping the sword hilt again, eyes scanning the entering Draugr. 2. Pulls the broadsword clear of the snow, boots squaring up, eyes tracking the rider. 3. Settles back into guard stance, cyan eyes steady')],
          B("These three are its recovery after the cry; it stands in the same place in all three.",
            ('cry-recovery-1', "Recovery one, the head drops: the broadsword still upright a short step ahead of the "
                               "leading boot, its blade covering no part of either leg; the head dropped forward and "
                               "the jaw shut, both arms reaching forward with both hands on its hilt, leaning on it, "
                               "the shoulders sunk."),
            ('cry-recovery-2', "Recovery two, the sword pulled clear: the broadsword lifted out of the ground and "
                               "carried level in the sword hand at the height of the belt, its point toward the right, "
                               "above the thighs, the boots stepped square under the hips, the head up."),
            ('cry-recovery-3', "Recovery three: the guard stance again, the broadsword down and back behind the rear "
                               "boot, the clawed free hand raised, as image 1.")),
          again={2: "Mind this above all, since the last try got it wrong: the last try stood the upright broadsword in "
                    "front of the rear leg, so that the blade covered the rear boot and part of the rear leg. Set aside "
                    "the words 'ahead of its leading boot': in every pose of this sheet after the reference pose the "
                    "planted broadsword stands BEHIND the figure, at the left of it, a clear step to the left of the "
                    "rear boot, upright, its point in the ground line, with clear empty background between the blade and "
                    "the rear boot from the hilt down to the ground; the sword arm reaches back and out to its hilt. "
                    "The blade touches and covers no boot, no shin, no knee and no thigh, and both legs are seen whole. "
                    "In recovery one the broadsword still stands planted there: the sword hand alone on its hilt, the "
                    "body sagging back toward it, the free hand hanging, the head dropped forward. In recovery two it "
                    "is lifted out and carried level at the height of the belt, above the thighs."},
          sheetNote=RULED_WORDS,
          pick='three keys, the card\'s three poses.'),
        P('death', 'the death', [(179, DEATH)],
          B("These three are its death; the snow, the ice splinters and the dust are not painted.",
            ('death-1', "Death one, onto the knees: pitched forward onto both knees, both hands open and empty, the "
                        "broadsword standing upright by itself a step behind it, apart from the body, with its point in the ground line, the head "
                        "falling forward, the eyes dim."),
            ('death-2', "Death two, face down: fallen flat on its face and chest on the ground line, the arms out in "
                        "front, long pale cracks running across the dark skin of the back and the arms, the eyes dark; "
                        "the broadsword still standing upright where it was."),
            ('death-3', "Death three, the last of it: the same body lying face down, lower and smaller, cracked through "
                        "into a few large pieces that still lie together in its shape, the broadsword fallen flat on "
                        "the ground line beside it.")),
          sheetNote=RULED_WORDS,
          pick='three keys, the card\'s three poses: the last is the low remains the code fades; the spray of ice splinters, the snow dust and the fade are laid by code and by the effects, not painted into a key ("leaving no pool and no loose limbs": the pieces lie together and fade with the body).'),
    ],
}

if __name__ == '__main__':
    plan = prepare(BODY, HERE)
    print(f"{plan['name']}: {len(plan['takes'])} takes prepared, {len(plan['keys'])} keys, {len(plan.get('made', []))} made")
