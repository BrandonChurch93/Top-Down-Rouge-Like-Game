#!/usr/bin/env python3
"""The Giant Glacial Ram, prepared up to the take: what is its own. Writes passed-in/, original/prompts.json,
prepared.json and RECIPE.md of this folder through src/world/bodies/big/dev/prepare.py. No picture model is called.
Run: python3 assets-src/body-la5-giant-glacial-ram/make-prompts.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'src', 'world', 'bodies', 'big', 'dev'))
from prepare import prepare, P, B

CARD = 'game-plan/boss-cards/LA5-frostpeak-pass.md'
GAIT = 'stiff-legged, heavy-shouldered mountain trot that makes the iron fetlock cuffs clank and the hanging horn icicles chime on every step'
OPENING = ('Opening pose (held, and what breathes): Forelegs buckled forward with the coiled horn tips resting against the snow, '
           'head shaking slowly from the impact, amber eyes half-shut; flanks heave heavily and steam puffs from the nostrils')
DEATH = ('1. Iron-banded horns crack down the middle, knees buckling sideways into the snow, amber eyes dimming. 2. Crashes onto '
         'its shaggy flank as the pale-cyan spine crystals snap dull, hooves kicking once, eyes closing dark. 3. Body breaks '
         'apart in a short fading spray of frost crystals and brown-grey dust that clears cleanly, leaving no pool and no loose '
         'limbs')
BREAKER_TELL = ('Tell poses (4): 1. Plants hind hooves deep and lowers its horned brow almost to the snow, icicles chiming, amber '
                'eyes sighting the full lane and end ring. 2. Paws the frozen crust hard with both front hooves in turn, frost '
                'steam streaming past the iron cuffs, eyes burning orange. 3. Spine crystals flare bright pale cyan as the '
                'haunches coil low, teeth bared, eyes narrowed. 4. Held taut launch poise at the back of the filled lane, horns '
                'levelled straight ahead, amber eyes fierce')

BODY = {
    'id': 'enemy_la5_giant_glacial_ram', 'name': 'Giant Glacial Ram', 'land': 5, 'landName': 'Frostpeak Pass',
    'giantOf': 'Telegraphed Charger',
    'card': {'file': CARD, 'from': 198, 'to': 210},
    'toDraw': {'line': 200, 'quote': 'Picture: To be drawn, 2.5x the knight\'s size, painted right-facing three-quarter and mirrored, based on MEASURED Round 3 `EN19-1` (Glacial Ram)'},
    'parent': {'key': 'EN19-1', 'name': 'Glacial Ram', 'slug': 'glacial-ram', 'where': 'top left', 'seed': (234, 304),
               'sheet': 'references/approved/Dusk Knight - Approved - EN19 - Frostpeak Pass regular enemies 6 to 10 - 1672x941.png',
               'blob': '7897d8f1349da5d99f6e4dadf5a0b23f4e8a3ee0'},
    # This card names no gait by its word (l.201 paints the trot and names no pace): the gait is its kind's, the
    # Telegraphed Charger's, as the plan's behaviours give it. A PICK of the painter, said in the recipe.
    'gait': {'card': 'Walk', 'rest': 'Walk', 'file': 'game-plan/ENEMIES-behaviours.md', 'line': 201,
             'quote': 'Medium, 1.4x, Walk between attacks',
             'pick': 'this card names no gait by its word (`game-plan/boss-cards/LA5-frostpeak-pass.md` l.201 paints the stride, "stiff-legged, heavy-shouldered mountain trot", and names no pace); the gait is its kind\'s, the Telegraphed Charger\'s'},
    'opening': {'line': 205, 'quote': OPENING,
                'ideaLine': 620, 'ideaQuote': 'the ram dropped across its feet, hands on its knees, head hung'},
    'apart': {'line': 202, 'quote': 'Painted apart: Head and iron-banded horns, shaggy neck and chest, torso with ice-crystal spine ridge, front legs with iron cuffs, hind legs with iron cuffs, short tail'},
    'counts': [(208, 'Tell poses (3)', 'ram-tell'), (208, 'Strike poses (2)', 'ram-strike'), (208, 'Recovery poses (3, 0.90 s)', 'ram-recovery'),
               (209, 'Tell poses (4)', 'breaker-tell'), (209, 'Strike poses (2)', 'breaker-strike'), (209, 'Recovery poses (3, 1.2 s open)', 'breaker-recovery')],
    'maxFigures': 4,
    # The words take 1 of the look was sent with (a take's prompt stays as it was sent). The look came with the bands
    # and the cuffs rust-brown, as the approved regular EN19-1 wears them, where the card's word is iron; the lead ruled
    # (Dec 4, 2026, 7:43 PM MT) that they stay as the approved picture wears them, so every sheet names them rust-brown
    # iron, and every sheet asks for a clear margin above and below (the look stands whole by one pixel).
    'lookAsked': {1: {
        'look': ("It is the same ram grown massive: shaggy, heavy and high in the shoulders, with a long dark brown coat, a "
                 "ridge of jagged pale-cyan ice-crystal spines running down its back from the shoulders to the rump, a riveted "
                 "iron cuff above each of its four cloven hooves, a short tail, bared teeth and two glowing amber-orange eyes. "
                 "New on the giant: its two horns are huge, each coiled twice round beside the head, of pale blue-grey horn "
                 "bound in broad dark riveted iron bands, with a row of icicles hanging from the lower curve of each. It stands "
                 "in a broad, square stance on all four hooves, flat on the ground, the legs straight and stiff, the head a "
                 "little lowered and the horns carried level, glaring straight ahead, in the pose of image 1."),
        'gear': ("In every figure: it is one ram with four legs, four cloven hooves each with its iron cuff, two horns and one "
                 "short tail; it wears no saddle, no harness and no armour but the horn bands and the cuffs, and it has no "
                 "rider. Only the two eyes glow, amber-orange; the ice spines on the back are pale and do not glow unless the "
                 "pose says so. No snow, no ice on the ground, no steam and no breath are painted. Its coat is dark brown, "
                 "much darker than snow; its colours are dark brown, pale cyan ice, pale blue-grey horn and dark iron; there "
                 "is no magenta and no crimson anywhere on it and no blood. No marks, no signs and no letters on anything."),
    }},
    'words': {
        'who': ("a massive, shaggy mountain war-ram, heavy and high in the shoulders, with a long dark brown coat, a ridge of "
                "jagged pale-cyan ice-crystal spines running down its back from the shoulders to the rump, two huge horns "
                "coiled twice round beside the head, of pale blue-grey horn bound in broad riveted bands of rust-brown iron, with "
                "icicles hanging from them, a riveted cuff of rust-brown iron above each cloven hoof, a short tail, bared teeth and two glowing "
                "amber-orange eyes."),
        'same': ("the same shaggy dark brown coat, ridge of pale-cyan ice-crystal spines down the back, two huge double-coiled "
                 "horns bound in riveted bands of rust-brown iron with hanging icicles, cuffs of rust-brown iron above the four "
                 "cloven hooves, short tail, "
                 "amber-orange eyes and colours"),
        'look': ("It is the same ram grown massive: shaggy, heavy and high in the shoulders, with a long dark brown coat, a "
                 "ridge of jagged pale-cyan ice-crystal spines running down its back from the shoulders to the rump, a riveted "
                 "iron cuff above each of its four cloven hooves, a short tail, bared teeth and two glowing amber-orange eyes. "
                 "New on the giant: its two horns are huge, each coiled twice round beside the head, of pale blue-grey horn "
                 "bound in broad dark riveted iron bands, with a row of icicles hanging from the lower curve of each. It stands "
                 "in a broad, square stance on all four hooves, flat on the ground, the legs straight and stiff, the head a "
                 "little lowered and the horns carried level, glaring straight ahead, in the pose of image 1."),
        'gear': ("In every figure: it is one ram with four legs, four cloven hooves each with its cuff of rust-brown iron, two horns and one "
                 "short tail; it wears no saddle, no harness and no armour but the horn bands and the cuffs, and it has no "
                 "rider. Only the two eyes glow, amber-orange; the ice spines on the back are pale and do not glow unless the "
                 "pose says so. No snow, no ice on the ground, no steam and no breath are painted. Its coat is dark brown, "
                 "much darker than snow; its colours are dark brown, pale cyan ice, pale blue-grey horn and rust-brown iron, as in image 1; there "
                 "is no magenta and no crimson anywhere on it and no blood. No marks, no signs and no letters on anything."),
        'whole': ("Both horns, with their rust-brown bands and their icicles, are as large as in image 1 in every pose and "
                  "stand whole inside the picture; the ridge of ice spines stays on the back in every pose. Every pose is "
                  "drawn small enough that a clear empty margin stands above its highest ice spine and below its lowest "
                  "hoof: nothing of it comes near the picture's top or bottom edge."),
    },
    'pieces': [
        P('move', 'the mountain trot, its kind\'s gait', [(201, GAIT)],
          B("These three are keys of its walk, a stiff-legged, heavy-shouldered trot in which a foreleg and the hind leg "
            "of the other side step together, so that the keys played in a loop read as trotting; the horns stay level and "
            "the back stays at the same height in all three:",
            ('move-1', "Trot one: the foreleg nearer the viewer and the far hind leg stepped forward, stiff, their hooves "
                       "flat on the ground line, the other two legs back, the shoulders rolled toward the near side."),
            ('move-2', "Trot two, passing: the four legs close to straight down under the body, the near fore hoof and "
                       "the far hind hoof lifted just off the ground line, the shoulders high."),
            ('move-3', "Trot three, the opposite step of figure 2: the far foreleg and the near hind leg stepped "
                       "forward, their hooves flat on the ground line, the other two legs back, the shoulders rolled "
                       "the other way.")),
          gait='Walk',
          pick='three keys of the trot, played move-1, move-2, move-3, move-2. The giant has no row of its own in the table of clips (`game-plan/ENEMIES-behaviours.md` l.624).'),
        P('entry', 'the entry', [(203, '1. Stomps out of the snowdrift head high, iron-banded horns gleaming, ice-crystal spine catching the light, amber eyes scanning the ring. 2. Lowers its horned crown sharply and paws the snow twice with the right forefoot, icicles rattling, eyes blazing orange. 3. Squares all four cloven hooves into a solid stance, jaw clenched, amber eyes locked on the rider')],
          B("These three are its entry into the fight; the snowdrift and the snow are not painted.",
            ('entry-1', "Entry one, stomping out: the head carried high, the neck up, the horns raised, the near "
                        "foreleg lifted high and bent in a stomping step, the other three hooves on the ground line."),
            ('entry-2', "Entry two, the crown lowers: the head dropped sharply so that the brow and the horns point "
                        "forward and down, one fore hoof scraped back along the ground line behind the other, the "
                        "shoulders hunched."),
            ('entry-3', "Entry three, squared: all four hooves set square and wide, flat on the ground line, the legs "
                        "straight, the head level, the jaw shut hard, the eyes fixed toward the right.")),
          pick='three keys, the card\'s three poses.'),
        P('rest', 'the rest between attacks', [(204, '1. Broad four-hoofed stance with horns carried level and head slightly lowered, amber eyes glaring straight ahead. 2. Slow shoulder rock with a hot snort of frost steam from the nostrils, iron cuffs clinking softly, eyes steady')],
          B("These two are its rest between attacks; it stands in the same place in both.",
            ('rest-1', "Rest one: the broad stance on all four hooves, the horns level, the head a little lowered."),
            ('rest-2', "Rest two, the shoulders rock: the same stance with the weight rocked onto the near foreleg, "
                       "the near shoulder higher and the far fore hoof tipped onto its toe, the head a little lower "
                       "and the nostrils flared.")),
          pick='two keys, the card\'s two poses; the heaving flanks, the frost plumes and the glint of the icicles between them are small motion by code and the effects.'),
        P('opening', 'the opening pose, winded', [(205, OPENING)],
          B("These two are the same winded, spent pose, breathing in and breathing out; it is open and does not guard "
            "itself, and it stays in the same place in both.",
            ('opening-1', "Winded, breath in: both forelegs buckled so that it kneels on its front knees, the hind "
                          "legs still standing and the rump high, the head hung down so that the lower curves of both "
                          "horns rest on the ground line, the eyes half shut, the flanks full."),
            ('opening-2', "Winded, breath out: the same kneeling pose with the flanks drawn in, the head tilted to one "
                          "side with one horn lifted a little off the ground line, the nostrils flared wide.")),
          pick='two keys of the card\'s one held pose: the breath in and the breath out, the head tilted in the second ("head shaking slowly"); the steam is the effects\'.'),
        P('flinch', 'the flinch', [(206, '1. Head jolts upward with a sharp hoof scuff, ice spine bristling, amber eyes snapping wide. 2. Drops its horned brow back down and stomps the snow, eyes glaring orange')],
          B("These two are a flinch from a heavy blow.",
            ('flinch-1', "Flinch one, the head jolts up: the head and the horns thrown up and back, the neck stretched, "
                         "one fore hoof scuffed back off the ground line, the eyes wide, the ice spines on the back "
                         "standing up taller and sharper."),
            ('flinch-2', "Flinch two, the brow drops: the brow and the horns brought down low and forward again, one "
                         "fore hoof stamped down flat and hard ahead of the other, the shoulders bunched.")),
          pick='two keys, the card\'s two poses.'),
        P('ram-tell', 'the wind-up of the inherited Giant Ram', [(208, 'Tell poses (3): 1. Drops its massive horned crown low between the forelegs, right hoof scuffing snow backward, amber eyes locked down the lane. 2. Hindquarters bunch tight with frost mist jetting from both nostrils, ice-crystal spine glowing pale cyan, eyes burning orange. 3. Held coiled charge crouch with horn bands lined straight down the filled lane, hooves trembling on the crust, amber eyes fierce')],
          B("These three are the wind-up of a charge toward the right; it stays in one place, and each pose is a clearly "
            "different silhouette from the one before.",
            ('ram-tell-1', "Wind-up one, the crown drops: the head dropped low between the forelegs so that the tops of "
                           "the horns point forward, one fore hoof scraped far back along the ground line, the rump "
                           "level."),
            ('ram-tell-2', "Wind-up two, the hindquarters bunch: the hind legs drawn forward under the belly and bent, "
                           "the rump dropped and rounded, the back arched up, the ice spines along it bright pale "
                           "cyan, the head still low."),
            ('ram-tell-3', "Wind-up three, held: the whole body crouched low and coiled over all four bent legs, the "
                           "neck stretched forward and level so that the brow and the banded horns point straight "
                           "toward the right, the eyes bright.")),
          pick='three keys, the card\'s three poses; the pale-cyan light of the spines in the second key is painted, as the card names it. The frost mist is the effects\'.'),
        P('ram-strike', 'the strike of the inherited Giant Ram', [(208, 'Strike poses (2): 1. Travel pose: thunderous four-hoofed gallop down the 4.80 L lane, horned head held like a battering ram, eyes blazing. 2. Impact pose: violent upward horn-toss at the lane end, snow flying high, amber eyes bright')],
          B("These two are the charge itself, toward the right.",
            ('ram-strike-1', "The travel: at full gallop, stretched out, the forelegs reaching forward and the hind "
                             "legs driving out behind, all four hooves just above the ground line, the head down and "
                             "level in front like a battering ram, the horns leading."),
            ('ram-strike-2', "The impact: the forelegs braced stiff on the ground line, the head and the horns tossed "
                             "violently up and back, the neck arched, the chest lifted, the hind hooves off the "
                             "ground line.")),
          pick='two keys, the card\'s own count (`game-plan/ENEMIES-behaviours.md` l.769 gives the giant\'s row 3/3/3; this card dresses the strike on a travel pose and an impact pose), as RULED on land 4\'s by the lead (Dec 4, 2026, 3:53 PM MT).'),
        P('ram-recovery', 'the recovery of the inherited Giant Ram', [(208, 'Recovery poses (3, 0.90 s): 1. Cloven hooves dig long trenches in the snow, head snapping upright, eyes blinking frost. 2. Shakes snow off the iron-banded horns, stepping back onto balanced hooves, eyes tracking. 3. Returns to broad rest stance, horns level, amber eyes steady')],
          B("These three are the recovery after the charge; it is open, and none of the three looks like a wind-up: "
            "the head is never dropped between the forelegs and the body is never crouched.",
            ('ram-recovery-1', "Recovery one, the hooves dig in: all four legs braced stiff and slanted forward against "
                               "the slide, the body leaning back, the head snapped upright and high."),
            ('ram-recovery-2', "Recovery two, the shake: standing, the head turned and tilted hard to one side in a "
                               "shake so that one horn is high and the other low, one fore hoof stepping back."),
            ('ram-recovery-3', "Recovery three: the broad rest stance of image 1, the horns level.")),
          pick='three keys, the card\'s three poses.',
          again={2: "Mind this above all, since the last try got it wrong: in the last try the shaking head was turned toward "
                    "the camera and one horn was drawn uncoiled, a long thick club hanging off a small head. In every "
                    "pose here the head is seen from the side as in image 1, the same size as in image 1, and both horns "
                    "keep exactly the tight coil, the size and the bands of image 1. The shake of recovery two is small: "
                    "the head is tipped a little, nose down and to the near side, and nothing more."}),
        P('breaker-tell-a', 'the wind-up of Wall Breaker, its first two keys', [(209, BREAKER_TELL)],
          B("These two are the first half of the wind-up of its great charge; it stays in one place, and each is a "
            "clearly different silhouette from the wind-up of its plain charge.",
            ('breaker-tell-1', "Wind-up one, the brow to the ground: both hind hooves planted wide and far back, the "
                               "hind legs straight, the forelegs bent and the brow lowered almost onto the ground "
                               "line, the horns' lower curves just above it, the rump the highest point."),
            ('breaker-tell-2', "Wind-up two, pawing: the head still low, one foreleg lifted high and bent with its "
                               "hoof about to strike down, the other planted, the shoulders heaved up.")),
          pick='the card\'s four poses on two sheets of two keys (a sheet holds at most four figures with the reference pose; the body is broad).'),
        P('breaker-tell-b', 'the wind-up of Wall Breaker, its last two keys', [(209, BREAKER_TELL)],
          B("These two are the second half of the wind-up of its great charge; it stays in one place.",
            ('breaker-tell-3', "Wind-up three, the spines flare: the haunches coiled low over the bent hind legs, the "
                               "back arched, every ice spine along it standing taller and bright pale cyan, the lips "
                               "drawn back and the teeth bared, the eyes narrowed."),
            ('breaker-tell-4', "Wind-up four, held: drawn taut and low, the weight far back on the hind legs, the "
                               "forelegs stretched out straight in front with the hooves on the ground line, the "
                               "neck and the head level, the horns pointed straight toward the right, the spines "
                               "still bright.")),
          pick='the pale-cyan light of the spines in these two keys is painted, as the card names it; the frost steam is the effects\'.'),
        P('breaker-strike', 'the strike of Wall Breaker', [(209, 'Strike poses (2): 1. Travel pose: full-speed head-down gallop down the 4.80 L lane, snow spraying off the iron cuffs, eyes blazing. 2. Impact pose: slams its iron-banded horns straight into the ground at the ring centre, blasting the 2.0 L Landing ring outward in ice dust, amber eyes wide')],
          B("These two are the great charge itself, toward the right.",
            ('breaker-strike-1', "The travel: at full gallop with the head carried lower than in any other pose, the "
                                 "brow leading just above the ground line, the body stretched out long, the "
                                 "forelegs gathered under the chest and the hind legs flung out behind."),
            ('breaker-strike-2', "The impact: the head driven straight down so that both horns are struck into the "
                                 "ground line in front of the fore hooves, the forelegs bent, the rump and both "
                                 "hind legs kicked up high into the air behind, the eyes wide.")),
          pick='two keys, the card\'s two poses; the ring and the ice dust are the effects\'.'),
        P('breaker-recovery', 'the recovery of Wall Breaker', [(209, 'Recovery poses (3, 1.2 s open): 1. Horn tips stuck deep in the snow, dropping into the open Opening pose with flanks heaving and steam pulsing from the nostrils. 2. Yanks its horned head upward in a heavy tug, eyes squinting through frost dust. 3. Shakes its crown free and squares up into rest stance, amber eyes tracking the rider')],
          B("These three are the recovery after the great charge; it is open and spent.",
            ('breaker-recovery-1', "Recovery one, stuck: kneeling on both front knees with both horns' tips in the "
                                   "ground line, the hind legs come down and standing, the rump high, the flanks "
                                   "full."),
            ('breaker-recovery-2', "Recovery two, the tug: the hind legs braced and the whole body pulling backward, "
                                   "the neck stretched long and straining, the horns' tips still at the ground "
                                   "line, the eyes squeezed nearly shut."),
            ('breaker-recovery-3', "Recovery three, free: the head come up and tossed to one side, the forelegs "
                                   "straightening under the chest, the hooves stepping square.")),
          pick='three keys, the card\'s three poses.'),
        P('death', 'the death', [(207, DEATH)],
          B("These three are its death; the snow, the frost crystals in the air and the dust are not painted.",
            ('death-1', "Death one, the horns crack: each horn split by one dark jagged crack across its coil, the "
                        "knees of all four legs buckling sideways, the body tilting toward the viewer, the head "
                        "sagging, the eyes dim."),
            ('death-2', "Death two, on its flank: crashed onto its side on the ground line, the legs out stiff, one "
                        "hind hoof kicked up, the ice spines along the back broken short and dull grey, the eye shut."),
            ('death-3', "Death three, the last of it: the same body lying on its side, flatter and smaller, sunk low "
                        "to the ground line, the cracked horns lying against it.")),
          pick='three keys, the card\'s three poses: the last is the low remains the code fades; the spray of frost crystals, the dust and the fade are laid by code and by the effects, not painted into a key ("no loose limbs": the horns stay with the body).'),
    ],
}

if __name__ == '__main__':
    plan = prepare(BODY, HERE)
    print(f"{plan['name']}: {len(plan['takes'])} takes prepared, {len(plan['keys'])} keys, {len(plan.get('made', []))} made")
