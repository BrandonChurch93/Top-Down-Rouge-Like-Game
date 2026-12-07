#!/usr/bin/env python3
"""The Giant Ash Thrall, prepared up to the take: what is its own. Writes passed-in/, original/prompts.json,
prepared.json and RECIPE.md of this folder through src/world/bodies/big/dev/prepare.py. No picture model is called.
Run: python3 assets-src/body-la6-giant-ash-thrall/make-prompts.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'src', 'world', 'bodies', 'big', 'dev'))
from prepare import prepare, P, B

CARD = 'game-plan/boss-cards/LA6-ashen-citadel.md'
GAIT = 'rattling, hunched forward dead-charge stride with the notched hooked cleaver carried low across the knees and grey ash flaking off the tattered surcoat on every step'
OPENING = ('Opening pose (held, and what breathes): Knees bent low with the hooked cleaver tip propped into a basalt crack, charred '
           'shoulders slumped forward, dome helm hanging low and orange eye sockets dimmed; ribcage heaves and thin ash smoke '
           'drifts from the chest')
DEATH = ('1. Hooked cleaver slips from bony fingers and clangs flat onto the basalt, giant pitching forward onto both knees, '
         'orange eyes sputtering. 2. Collapses sideways in a rattle of charred bone and rusted iron, dome helm rolling tight '
         'against the shoulder, eyes going black. 3. Fractures into a short fading spray of grey ash and dying orange sparks '
         'that clears cleanly, leaving no pool, no loose limbs and no Cinder Fall ring')

# What land 5's Giant Frost Draugr taught (the lead's rulings of Dec 4, 2026, 7:43 PM and 8:57 PM MT on that body: a
# sheet copies its look, and a blade that lies across the legs in the look tangles in every sheet; "A sheet that
# tangles again is not kept"): this giant's look is asked from its first take with the cleaver out in front of the
# body, clear of both legs, and every sheet carries the same word. A PICK of the painter for this body, said in the
# recipe; the card's own word is "low and forward in both hands" (l.171).
CLEAR = ("The cleaver stands clear of both legs in every pose: its blade never lies across the thighs, the knees, the shins "
         "or the boots, and both legs are seen whole, from the hip to the boot.")

BODY = {
    'id': 'enemy_la6_giant_ash_thrall', 'name': 'Giant Ash Thrall', 'land': 6, 'landName': 'Ashen Citadel',
    'giantOf': 'Swarmer',
    'card': {'file': CARD, 'from': 169, 'to': 181},
    'toDraw': {'line': 171, 'quote': 'Picture: To be drawn, 2.5x the knight\'s size, painted right-facing three-quarter and mirrored, based on MEASURED Round 3 `EN20-1` (Ash Thrall)'},
    'parent': {'key': 'EN20-1', 'name': 'Ash Thrall', 'slug': 'ash-thrall', 'where': 'top left', 'seed': (230, 264),
               'sheet': 'references/approved/Dusk Knight - Approved - EN20 - Ashen Citadel regular enemies 1 to 5 - 1672x941.png',
               'blob': '99c6ddbf63b3335c93700f6fc96878caed60d940'},
    # This card names no gait by its word (l.172 paints the stride and names no pace): the gait is its kind's, the
    # Swarmer's, as the plan's behaviours give it. A PICK of the painter, said in the recipe.
    'gait': {'card': 'Walk', 'rest': 'Walk', 'file': 'game-plan/ENEMIES-behaviours.md', 'line': 76,
             'quote': 'Fodder, Walk, straight to the rider with soft separation',
             'pick': 'this card names no gait by its word (`game-plan/boss-cards/LA6-ashen-citadel.md` l.172 paints the stride, "rattling, hunched forward dead-charge stride", and names no pace); the gait is its kind\'s, the Swarmer\'s'},
    'opening': {'line': 176, 'quote': OPENING,
                'ideaLine': 618, 'ideaQuote': 'leans on its cleaver, snout down, sides heaving, shield dragging'},
    'apart': {'line': 173, 'quote': 'Painted apart: Head and rusted dome helm, torso and ash-pale surcoat, right hilt arm, left bracing arm, notched hooked cleaver-blade, legs'},
    'counts': [(179, 'Tell poses (3)', 'hook-tell'), (179, 'Strike pose (1)', 'hook-strike'), (179, 'Recovery poses (3, 0.50 s)', 'hook-recovery'),
               (180, 'Tell poses (3)', 'cry-tell'), (180, 'Strike pose (1)', 'cry-strike'), (180, 'Recovery poses (3, 0.6 s)', 'cry-recovery')],
    'maxFigures': 4,
    'words': {
        'who': ("a towering charred skeleton soldier, gaunt and long-armed but broad in the shoulders, its bones burnt black, a "
                "bare skull with two glowing orange-amber eyes in hollow sockets under a dented, rusted iron dome helm, a "
                "tattered ash-pale surcoat hanging in rags over a blackened ribcage, dark leather straps across the chest and "
                "cloth wraps round the wrists, iron-wrapped boots, and one huge, long, curved iron cleaver, dark with rust, "
                "notched along its edge and hooked at its tip, gripped in both hands."),
        'same': ("the same burnt-black bones, rusted iron dome helm, glowing orange-amber eyes, tattered ash-pale surcoat, dark "
                 "leather straps and wrist wraps, iron-wrapped boots, one huge notched hooked rusted cleaver and colours"),
        'look': ("It is the same charred skeleton soldier grown huge and towering: gaunt and long-armed but broad in the "
                 "shoulders, its bones burnt black, a bare skull with bared teeth and two glowing orange-amber eyes in hollow "
                 "sockets under a dented, rusted iron dome helm, a tattered ash-pale surcoat hanging in rags over a blackened "
                 "ribcage, dark leather straps across the chest, cloth wraps round the wrists, and heavy boots wrapped in "
                 "iron bands. New on the giant: the ribcage is broader and deeper, a rusted iron plate is strapped on the "
                 "shoulder nearer the viewer, and its iron cleaver is huge, long and broad, curved, dark with rust, notched "
                 "along its edge and ending in a heavy hooked tip. Unlike image 1 it stands tall, in a soldier's guard with "
                 "the shoulders hunched a little forward and the knees only a little bent, so that the figure is clearly "
                 "taller than it is wide. It grips the long hilt of the cleaver in both hands in front of its belt, the "
                 "hands close to the body; the blade slants forward and upward toward the right, from the hands at the "
                 "belt to its hooked tip at the height of the skull, ahead of the body and above the leading knee. The whole blade stands free against "
                 "the empty background in front of the figure: it does not hang down across the thighs, the knees, the "
                 "shins or the boots, and both legs are seen whole from the hip to the boot."),
        'gear': ("In every figure: it holds one cleaver, in both hands unless the pose says a hand or the cleaver is "
                 "elsewhere; it has no shield and no second weapon; the dome helm stays on its skull unless the pose says "
                 "so; it has two arms, two legs and no rider. Only the two eyes glow, orange-amber; nothing else on it glows "
                 "unless the pose says so. No ash, no embers, no sparks, no smoke and no stone floor are painted. Its bones "
                 "are burnt black, its surcoat a pale ash grey, its iron dark rust-brown; there is no magenta and no crimson "
                 "anywhere on it and no blood. No marks, no signs and no letters on anything."),
        'whole': ("Unless a pose says it is low, it stands as tall as in image 1; the cleaver is as long, as broad and as dark "
                  "as in image 1 in every pose, never thinner and never paler, and it stands whole inside the picture. " + CLEAR),
    },
    'pieces': [
        P('move', 'the dead charge, its kind\'s gait', [(172, GAIT)],
          B("These three are keys of its walk, a rattling, hunched forward stride, the body swaying from side to side, "
            "the cleaver carried in both hands in front of the belt with its blade slanting forward and upward ahead of the body, above the "
            "knees and never across them, so that the keys played in a loop read as marching; the head stays at almost "
            "the same height in all three:",
            ('move-1', "Stride one: the leg nearer the viewer swung forward and set down flat on the ground line, the "
                       "far leg back with its heel lifted, the shoulders hunched toward the front leg."),
            ('move-2', "Stride two, passing: standing on the near leg, straight under the body, the far leg brought "
                       "forward past it with the boot just off the ground line, the body upright, the helm tipped a "
                       "little down."),
            ('move-3', "Stride three, the opposite step of figure 2: the far leg set forward flat on the ground line, "
                       "the near leg back behind the body with its heel lifted, the shoulders hunched the other way.")),
          gait='Walk',
          pick='three keys of the stride, played move-1, move-2, move-3, move-2. The giant has no row of its own in the table of clips (`game-plan/ENEMIES-behaviours.md` l.624). The card carries the cleaver "low across the knees"; it is asked slanting up in front of the belt, above the knees, so that no sheet tangles blade and legs (the head of this file). The ash flaking off the surcoat is the effects\', not painted.'),
        P('entry', 'the entry', [(174, '1. Steps out of a rising ember cloud hunched low, notched cleaver angled down behind the knee, orange eye sockets flaring. 2. Straightens his charred spine swinging the hooked cleaver forward in both hands, ash surcoat snapping, eyes blazing bright orange. 3. Plants both iron-wrapped boots wide on the basalt tiles, cleaver raised ready, orange eyes locked on the rider')],
          B("These three are its entry into the fight; the ember cloud and the floor are not painted.",
            ('entry-1', "Entry one, stepping out: hunched very low, the knees bent deep and the back rounded, the head "
                        "down under the helm with the two eyes bright, the cleaver held in the rear hand alone, angled "
                        "down and back BEHIND the body, its hooked tip just above the ground line behind the rear heel, "
                        "the other hand forward."),
            ('entry-2', "Entry two, the spine straightens: risen to its full height, the cleaver swung forward in both "
                        "hands, level at the height of the chest, its hooked tip toward the right, the rags of the "
                        "surcoat thrown back behind it."),
            ('entry-3', "Entry three, planted: both boots set wide apart and flat on the ground line, the shoulders "
                        "hunched forward, the head pushed forward and level, the cleaver raised ready in both hands, "
                        "its blade slanting up and forward above the leading shoulder.")),
          pick='three keys, the card\'s three poses.'),
        P('rest', 'the rest between attacks', [(175, '1. Hunched forward soldier\'s guard, notched cleaver gripped low and forward across the thighs, rusted dome helm angled down, orange eye sockets burning steady. 2. Slow ribcage heave as grey ash sifts off the tattered surcoat, cleaver dipping slightly, eyes fixed ahead')],
          B("These two are its rest between attacks; it stands in the same place in both.",
            ('rest-1', "Rest one: the soldier's guard of image 1, the shoulders hunched forward, the helm angled down, "
                       "the cleaver gripped in both hands in front of the belt, its blade slanting forward and upward ahead of the body."),
            ('rest-2', "Rest two, the ribs heave: the same stance with the ribcage swelled and the shoulders risen a "
                       "little, the head a little up, and the hooked tip of the cleaver dipped a little toward the "
                       "ground ahead of the leading boot.")),
          pick='two keys, the card\'s two poses. The card grips the cleaver "low and forward across the thighs"; it is asked forward, slanting up from the belt, clear of the thighs (the head of this file). The embers in the ribs and the drift of the tatters between the keys are small motion by code and the effects.'),
        P('opening', 'the opening pose, winded', [(176, OPENING)],
          B("These two are the same winded, spent pose, breathing in and breathing out; it is open and does not guard "
            "itself, and it stands in the same place in both.",
            ('opening-1', "Winded, breath in: both knees bent low, the cleaver stood on its hooked tip a clear step ahead "
                          "of the leading boot, the blade slanting up from the ground line to the hilt, the whole blade "
                          "against the empty background in front of the figure and covering no part of either leg, "
                          "both hands on the hilt, leaning on it, the shoulders slumped forward, the helm hanging low, "
                          "the two eyes dim, the ribcage full."),
            ('opening-2', "Winded, breath out: the same pose with the ribcage hollow and the shoulders dropped lower, "
                          "the skull hung lower between them so that the helm hides the face, the eyes two faint dim "
                          "points.")),
          pick='two keys of the card\'s one held pose: the breath in and the breath out ("ribcage heaves"); the ash smoke is the effects\'.'),
        P('flinch', 'the flinch', [(177, '1. Charred torso snaps back on the heels, hooked cleaver swinging wide for balance, orange eyes flashing bright. 2. Stomps the lead boot onto the stone and drags the cleaver back into guard, eyes glaring')],
          B("These two are a flinch from a heavy blow.",
            ('flinch-1', "Flinch one, snapped back: the body thrown back on its heels, the toes of both boots lifted, "
                         "the skull back, the cleaver flung out wide and high behind it in the rear hand alone so that "
                         "its blade stands out against the empty background, the other hand thrown up."),
            ('flinch-2', "Flinch two, the boot stomps: the leading boot stamped down flat and far forward, the knee "
                         "bent, the body leaned in over it, the cleaver dragged back into both hands in front of the "
                         "belt, its blade slanting forward and upward ahead of the body as in image 1.")),
          pick='two keys, the card\'s two poses.'),
        P('hook-tell', 'the wind-up of the inherited Giant Hook', [(179, 'Tell poses (3): 1. Steps back onto the right heel, drawing the notched hooked cleaver far behind the right hip with both hands, orange eyes locking down the cone. 2. Twists charred shoulders tight as embers glint along the hooked notch, knees bent deep, eyes narrowed. 3. Held coiled slash poise at the rear rim of the 55 deg cone, cleaver blade trembling with heat, orange eyes fierce')],
          B("These three are the wind-up of one heavy two-handed sweep of the cleaver toward the right; the boots stay "
            "planted in the same place in all three, and each pose is a clearly different silhouette from the one before.",
            ('hook-tell-1', "Wind-up one, back on the heel: the weight shifted back onto the rear heel, the cleaver drawn "
                            "far back behind the hip in both hands, level, its hooked tip toward the left, behind the "
                            "body and above the knees, the skull turned toward the right."),
            ('hook-tell-2', "Wind-up two, the shoulders twist: both knees bent deep, the shoulders twisted far round "
                            "away from the right so that the back shows, the cleaver carried up behind the far "
                            "shoulder in both hands."),
            ('hook-tell-3', "Wind-up three, held: fully coiled, the cleaver raised high behind the skull with both "
                            "hands on its hilt and its blade against the empty background, the edge of the blade "
                            "bright orange with heat, the skull low and forward, the eyes bright.")),
          pick='three keys, the card\'s three poses; the orange heat on the blade\'s edge in the held key is painted, as the card names it ("cleaver blade trembling with heat").'),
        P('hook-strike', 'the strike of the inherited Giant Hook', [(179, 'Strike pose (1): 1. Whips the huge curved cleaver across the full 55 deg cone in one ripping two-handed sweep, torso lunging forward, orange eyes bright')],
          B("This one is the strike, thrown toward the right of the picture; the boots stay planted.",
            ('hook-strike-1', "The sweep: the body lunged forward over the bent leading knee, both arms thrown out to "
                              "their full reach toward the right, the cleaver level at the very front of the figure, "
                              "its whole blade against the empty background, the eyes bright.")),
          pick='one key of the strike, the card\'s own count (`game-plan/ENEMIES-behaviours.md` l.108 gives the regular\'s move three; this card dresses it on one strike pose), as RULED on land 4\'s by the lead (Dec 4, 2026, 3:53 PM MT).'),
        P('hook-recovery', 'the recovery of the inherited Giant Hook', [(179, 'Recovery poses (3, 0.50 s): 1. Cleaver follows through across the left hip throwing sparks, eyes tracking. 2. Hauls the heavy blade back across the front, boots resetting, eyes steady. 3. Returns to hunched guard stance, orange eyes fixed on the rider')],
          B("These three are the recovery after the sweep; it is open, and none of the three looks like a wind-up: the "
            "cleaver is never behind the skull and never drawn back behind the hip.",
            ('hook-recovery-1', "Recovery one, the follow-through: the cleaver swung on past the body and down, both "
                                "arms reaching forward and low, its hooked tip on the ground line well ahead of the "
                                "leading boot, the whole blade against the empty background in front of the figure, "
                                "the body bent over it, the rear leg stretched out behind for balance."),
            ('hook-recovery-2', "Recovery two, hauling it back: the body half risen, both hands dragging the cleaver "
                                "back level at the height of the belt, above the thighs, its tip still toward the "
                                "right, the boots stepped closer under the hips."),
            ('hook-recovery-3', "Recovery three: the guard of image 1 again, the cleaver in both hands in front of the "
                                "belt, slanting forward and upward ahead of the body, a little lower and more hunched than image 1.")),
          pick='three keys, the card\'s three poses; the sparks are the effects\'.'),
        P('cry-tell', 'the wind-up of Warcry Rally', [(180, 'Tell poses (3): 1. Drives the hooked cleaver point down into the basalt floor, throwing both charred shoulders back wide, orange eyes flaring. 2. Tilts the rusted dome helm skyward as embers surge inside the blackened ribcage, ash surcoat billowing, eyes blazing orange. 3. Held peak warcry crouch with ash swirling around his boots and skeletal jaw stretched wide, cleaver braced upright, orange eyes fierce')],
          B("These three are the wind-up of its war cry; it stands in the same place in all three, and in all three the "
            "cleaver stands planted upright BEHIND the figure, at the left of it, a clear step to the left of the rear "
            "boot, its hooked tip in the ground line and its hilt up, with clear empty background between the blade and "
            "the rear boot from the hilt down to the ground; the blade touches and covers no boot, no shin, no knee and "
            "no thigh; and each pose is a clearly different silhouette from the one before.",
            ('cry-tell-1', "Cry one, the cleaver driven down: the rear arm reaching back and out, its hand on the hilt "
                           "of the upright cleaver, both shoulders thrown back wide, the ribcage out, the other arm "
                           "flung out wide to the front, the bony fingers spread."),
            ('cry-tell-2', "Cry two, the helm to the sky: the skull tipped far back so that the dome helm points up, "
                           "the ribcage swelled wide and lit dull orange from inside between the ribs, both arms drawn "
                           "in, the rear hand still on the hilt, the rags of the surcoat lifted."),
            ('cry-tell-3', "Cry three, held: a deep crouch, the knees wide, the skull thrust forward and the jaw "
                           "stretched wide open, the eyes very bright, the rear hand braced on the hilt of the upright "
                           "cleaver behind it, the other hand clawed open beside the skull.")),
          pick='three keys, the card\'s three poses; the cleaver is planted behind the figure and not before it, as the Giant Frost Draugr\'s kept sheets stand its sword (a blade planted before the body covered a leg there). The dull orange light between the ribs in the second key is painted, as the card names it ("embers surge inside the blackened ribcage"); the swirling ash is the effects\'.'),
        P('cry-strike', 'the release of Warcry Rally', [(180, 'Strike pose (1): 1. Releases a rasping furnace warcry as the Shockwave ring expands from 0 to 2.5 L, left gauntlet sweeping outward, orange eyes bright')],
          B("This one is the war cry itself.",
            ('cry-strike-1', "The cry: risen to its full height, the cleaver still planted upright BEHIND the figure, at "
                             "the left of it, a clear step to the left of the rear boot, with clear empty background "
                             "between the blade and the rear boot, the rear hand on its hilt; the jaw wide open, the "
                             "skull forward, the other arm swept far up and out toward the right, the bony fingers "
                             "spread.")),
          pick='the ring is the effects\'; the key is the body at the instant it starts. The card\'s "left gauntlet" is the free hand of this body, which wears wrist wraps and no gauntlet on the approved picture.'),
        P('cry-recovery', 'the recovery of Warcry Rally', [(180, 'Recovery poses (3, 0.6 s): 1. Head drops forward as ash smoke clears, both hands gripping the cleaver hilt again, eyes scanning the entering Thralls. 2. Wrests the hooked blade free of the basalt crack, boots squaring, eyes tracking the rider. 3. Settles back into hunched guard stance, orange eyes steady')],
          B("These three are its recovery after the cry; it stands in the same place in all three.",
            ('cry-recovery-1', "Recovery one, the head drops: the cleaver still planted upright BEHIND the figure, at the "
                               "left of it, clear of the rear boot; the body half turned back toward it, both hands on "
                               "its hilt, the skull dropped forward and the jaw shut, the shoulders sunk."),
            ('cry-recovery-2', "Recovery two, the blade wrested free: the cleaver lifted out of the ground and carried "
                               "level in both hands at the height of the belt, its hooked tip toward the right, above "
                               "the thighs, the boots stepped square under the hips, the skull up."),
            ('cry-recovery-3', "Recovery three: the guard of image 1 again, the cleaver in both hands in front of the "
                               "belt, slanting forward and upward ahead of the body.")),
          pick='three keys, the card\'s three poses.'),
        P('death', 'the death', [(178, DEATH)],
          B("These three are its death; the ash, the sparks and the floor are not painted.",
            ('death-1', "Death one, onto the knees: pitched forward onto both knees, both hands open and empty, the "
                        "cleaver lying flat along the ground line a step in front of it, apart from the body, the "
                        "skull falling forward, the eyes dim."),
            ('death-2', "Death two, on its side: fallen onto its side on the ground line, the legs drawn up a little, "
                        "the dome helm slipped off the skull and lying tight against the shoulder, the eye sockets "
                        "dark; the cleaver still lying flat where it fell."),
            ('death-3', "Death three, the last of it: the same body lying on its side, lower and smaller, broken into "
                        "a few large pieces of black bone, rag and rusted iron that still lie together in its shape, "
                        "the helm and the cleaver among them.")),
          pick='three keys, the card\'s three poses: the last is the low remains the code fades; the spray of grey ash, the dying sparks and the fade are laid by code and by the effects, not painted into a key ("leaving no pool, no loose limbs": the pieces lie together and fade with the body).'),
    ],
}

if __name__ == '__main__':
    plan = prepare(BODY, HERE)
    print(f"{plan['name']}: {len(plan['takes'])} takes prepared, {len(plan['keys'])} keys, {len(plan.get('made', []))} made")
