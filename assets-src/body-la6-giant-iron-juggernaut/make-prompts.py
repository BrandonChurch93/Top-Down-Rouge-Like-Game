#!/usr/bin/env python3
"""The Giant Iron Juggernaut, prepared up to the take: what is its own. Writes passed-in/, original/prompts.json,
prepared.json and RECIPE.md of this folder through src/world/bodies/big/dev/prepare.py. No picture model is called.
Run: python3 assets-src/body-la6-giant-iron-juggernaut/make-prompts.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'src', 'world', 'bodies', 'big', 'dev'))
from prepare import prepare, P, B

CARD = 'game-plan/boss-cards/LA6-ashen-citadel.md'
GAIT = 'heavy, knuckle-grazing ape-like iron tread that makes the basalt bridge shudder and the heavy iron waist chain clank on every hunched step'
OPENING = ('Opening pose (held, and what breathes): Drops forward onto both massive spiked knuckles like a winded beast, wedge '
           'helm hung low between the oversized pauldrons and furnace glow dimmed to dull orange; hunched back heaves and dark '
           'soot puffs through the vertical helm bars')
DEATH = ('1. Furnace fire inside the wedge helm flashes bright then gutters dark, massive gauntlets dropping limp to strike the '
         'basalt, waist chain rattling slack. 2. Topples heavily onto his side with a booming plate clang, brow spike wedging '
         'into the stone, visor going black. 3. Iron plate and stone hide crumble into a short fading spray of soot and dark '
         'iron flakes that clears cleanly, leaving no pool and no loose parts')
BREAKER_TELL = ('Tell poses (4): 1. Plants his rear iron greave deep and lowers the spiked wedge helm almost to knee height, '
                'furnace fire flaring through the vertical bars as he sights the full lane and end ring. 2. Draws both oversized '
                'spiked gauntlets far back beside his hips while the iron waist chain rattles taut, pauldrons hunched wide, '
                'visor burning bright orange. 3. Front iron boot stomps once sending sparks across the tiles, furnace fire '
                'roaring white-orange behind the grate, brow spike levelled. 4. Held taut launch crouch at the back of the '
                'filled lane, fists cocked and shoulders coiled, visor blazing')

# What land 5's Giant Glacial Ram taught (the lead's ruling of Dec 4, 2026, 7:43 PM MT on that body: the iron stays
# the colour the approved picture wears, rust-brown, where the card's word is iron; and a broad body is asked with a
# clear margin above and below): this giant's look is asked so from its first take, and every sheet carries the same
# words. A PICK of the painter for this body, said in the recipe.
BODY = {
    'id': 'enemy_la6_giant_iron_juggernaut', 'name': 'Giant Iron Juggernaut', 'land': 6, 'landName': 'Ashen Citadel',
    'giantOf': 'Telegraphed Charger',
    'card': {'file': CARD, 'from': 197, 'to': 209},
    'toDraw': {'line': 199, 'quote': 'Picture: To be drawn, 2.5x the knight\'s size, painted right-facing three-quarter and mirrored, based on MEASURED Round 3 `EN21-1` (Iron Juggernaut)'},
    'parent': {'key': 'EN21-1', 'name': 'Iron Juggernaut', 'slug': 'iron-juggernaut', 'where': 'top left', 'seed': (287, 230),
               'sheet': 'references/approved/Dusk Knight - Approved - EN21 - Ashen Citadel regular enemies 6 to 10 - 1672x941.png',
               'blob': '67704be9169762f510185a8d121584a6dd94a825'},
    # This card names no gait by its word (l.200 paints the tread and names no pace): the gait is its kind's, the
    # Telegraphed Charger's, as the plan's behaviours give it. A PICK of the painter, said in the recipe.
    'gait': {'card': 'Walk', 'rest': 'Walk', 'file': 'game-plan/ENEMIES-behaviours.md', 'line': 201,
             'quote': 'Medium, 1.4x, Walk between attacks',
             'pick': 'this card names no gait by its word (`game-plan/boss-cards/LA6-ashen-citadel.md` l.200 paints the stride, "heavy, knuckle-grazing ape-like iron tread", and names no pace); the gait is its kind\'s, the Telegraphed Charger\'s'},
    'opening': {'line': 204, 'quote': OPENING,
                'ideaLine': 620, 'ideaQuote': 'the ram dropped across its feet, hands on its knees, head hung'},
    'apart': {'line': 201, 'quote': 'Painted apart: Wedge-shaped barred furnace helm, hunched torso and waist chain, oversized riveted pauldrons, near arm and spiked gauntlet fist, far arm and spiked gauntlet fist, loincloth, heavy greaved legs'},
    'counts': [(207, 'Tell poses (3)', 'ram-tell'), (207, 'Strike poses (2)', 'ram-strike'), (207, 'Recovery poses (3, 0.90 s)', 'ram-recovery'),
               (208, 'Tell poses (4)', 'breaker-tell'), (208, 'Strike poses (2)', 'breaker-strike'), (208, 'Recovery poses (3, 1.2 s open)', 'breaker-recovery')],
    'maxFigures': 4,
    'words': {
        'who': ("a massive, hunched brute with a hide of dark cracked stone, very broad in the shoulders, with long thick "
                "arms that hang to its knees and short thick legs; on its head a huge wedge-shaped helm of rust-brown "
                "riveted iron, pointed forward like a ram's prow, its face a grate of vertical iron bars with orange "
                "furnace fire glowing behind them and one curved spike rising from its brow; oversized riveted iron "
                "pauldrons on both shoulders, a huge iron-plated gauntlet with short spikes over each rock-knuckled fist, "
                "a ragged red-brown loincloth with a pale cloth strip, a heavy iron chain round the waist, and thick "
                "riveted iron greaves and boots. It fights bare-fisted and carries no weapon."),
        'same': ("the same dark cracked stone hide, wedge-shaped barred helm of rust-brown riveted iron with its one brow "
                 "spike and its orange furnace glow, oversized riveted pauldrons, huge spiked iron gauntlets over rock "
                 "fists, ragged red-brown loincloth with its pale strip, heavy iron waist chain, thick iron greaves and "
                 "colours"),
        'look': ("It is the same brute grown massive: hunched, very broad in the shoulders, with a hide of dark cracked "
                 "stone, long thick arms and short thick legs, a huge wedge-shaped helm of rust-brown riveted iron pointed "
                 "forward like a ram's prow, its face a grate of vertical iron bars with orange furnace fire glowing "
                 "behind them and one curved spike rising from its brow, oversized riveted iron pauldrons, a ragged "
                 "red-brown loincloth with a pale cloth strip, and thick riveted iron greaves and boots. New on the "
                 "giant: each fist wears a huge gauntlet of riveted iron plates with a row of short thick spikes across "
                 "the knuckles, the bare rock knuckles showing under it; a heavy iron chain of large links hangs round "
                 "the waist over the loincloth; and the pauldrons are larger still, each with a rim of rivets. It "
                 "stands in a wide, hunched stance on both boots, flat on the ground, the shoulders rolled forward, both "
                 "gauntlets hanging heavy beside its knees, clear of the legs, the helm angled a little forward toward "
                 "the right. It has no weapon. The whole figure stands inside the picture with a clear empty margin "
                 "above the brow spike, below the boots and at both sides."),
        'gear': ("In every figure: it has two arms, two legs, one helm with one brow spike, two pauldrons, two gauntlets "
                 "and one waist chain; it holds nothing and carries no weapon, no shield and no rider; the helm stays on "
                 "its head in every pose. Only the furnace fire behind the bars of the helm glows, orange; nothing else on "
                 "it glows, and the glow does not spill onto the background. No sparks, no embers, no flames outside the "
                 "helm, no smoke, no soot, no dust and no stone floor are painted. Its hide is dark grey-black stone, its "
                 "iron rust-brown as in image 1, its loincloth a dull red-brown with a pale strip; there is no magenta "
                 "and no crimson anywhere on it and no blood. No marks, no signs and no letters on anything."),
        'whole': ("The helm, with its bars and its brow spike, and both pauldrons are as large as in image 1 in every "
                  "pose and stand whole inside the picture; both gauntlets keep their spikes. Every pose is drawn small "
                  "enough that a clear empty margin stands above its highest point and below its lowest: nothing of it "
                  "comes near the picture's top or bottom edge."),
    },
    'pieces': [
        P('move', 'the iron tread, its kind\'s gait', [(200, GAIT)],
          B("These three are keys of its walk, a heavy, hunched, ape-like tread, the long arms swinging low with the "
            "gauntlets close to the ground line, so that the keys played in a loop read as tramping; the helm stays at "
            "almost the same height in all three:",
            ('move-1', "Tread one: the leg nearer the viewer stepped forward, its boot flat on the ground line, the "
                       "far leg back with its heel lifted; the far arm swung forward and the near arm back, the near "
                       "gauntlet just above the ground line behind the near boot."),
            ('move-2', "Tread two, passing: standing on the near leg, straight under the body, the far boot brought "
                       "forward past it just off the ground line, both arms hanging straight down with the gauntlets "
                       "beside the knees, the shoulders at their highest."),
            ('move-3', "Tread three, the opposite step of figure 2: the far leg stepped forward, its boot flat on the "
                       "ground line, the near leg back with its heel lifted; the near arm swung forward with its "
                       "gauntlet just above the ground line ahead of the body, the far arm back.")),
          gait='Walk',
          pick='three keys of the tread, played move-1, move-2, move-3, move-2. The giant has no row of its own in the table of clips (`game-plan/ENEMIES-behaviours.md` l.624).'),
        P('entry', 'the entry', [(202, '1. Stomps into the ring hunched low, oversized spiked gauntlets swinging close to the basalt tiles, orange furnace fire glowing behind the wedge-helm bars. 2. Slams both huge rock-knuckled fists together across his chest with a shower of sparks, brow spike dipping, furnace fire blazing bright. 3. Drops into a wide iron-greaved stance, shoulders rolled forward, orange visor glow locked on the rider')],
          B("These three are its entry into the fight; the sparks and the floor are not painted.",
            ('entry-1', "Entry one, stomping in: hunched low, the near leg lifted high and bent in a stomping step, "
                        "the other boot on the ground line, both gauntlets swung low, close to the ground line, one "
                        "ahead of the body and one behind."),
            ('entry-2', "Entry two, the fists slam: upright on both boots, both gauntlets brought together knuckle to "
                        "knuckle in front of the chest, the elbows out wide, the helm dipped so that the brow spike "
                        "points forward, the fire behind the bars at its brightest."),
            ('entry-3', "Entry three, the wide stance: both boots set very wide and flat on the ground line, the knees "
                        "bent, the shoulders rolled forward, both gauntlets hanging beside the knees, the helm level "
                        "and turned toward the right.")),
          pick='three keys, the card\'s three poses.'),
        P('rest', 'the rest between attacks', [(203, '1. Wide hunched brute stance with both spiked iron gauntlets hanging heavy beside his knees, wedge helm angled forward, orange furnace glow burning steady behind the bars. 2. Slow heavy shoulder heave as the iron waist chain clinks and the furnace grate brightens slightly, visor fixed ahead')],
          B("These two are its rest between attacks; it stands in the same place in both.",
            ('rest-1', "Rest one: the wide hunched stance of image 1, both gauntlets hanging heavy beside the knees, "
                       "the helm angled forward."),
            ('rest-2', "Rest two, the shoulders heave: the same stance with both pauldrons risen and the chest "
                       "swelled, the helm a little higher, the gauntlets lifted a little off the knees, the fire "
                       "behind the bars a little brighter.")),
          pick='two keys, the card\'s two poses; the pulse of the furnace glow, the heat haze and the sway of the loincloth strips between them are small motion by code and the effects.'),
        P('opening', 'the opening pose, winded', [(204, OPENING)],
          B("These two are the same winded, spent pose, breathing in and breathing out; it is open and does not guard "
            "itself, and it stays in the same place in both.",
            ('opening-1', "Winded, breath in: dropped forward onto the knuckles of both gauntlets, which are planted on "
                          "the ground line ahead of the boots like an ape's, the arms straight, the back rounded and "
                          "risen high, the helm hung low between the pauldrons with its bars toward the ground, the "
                          "fire behind the bars a dull dark orange."),
            ('opening-2', "Winded, breath out: the same pose with the back sunk lower and the elbows bent, the helm "
                          "hung lower still so that the brow spike nearly touches the ground line, the fire behind "
                          "the bars almost out.")),
          pick='two keys of the card\'s one held pose: the breath in and the breath out ("hunched back heaves"); the soot is the effects\'.'),
        P('flinch', 'the flinch', [(205, '1. Hunched shoulders jerk back on the iron greaves, huge fists flaring wide for balance, furnace glow spiking bright orange behind the bars. 2. Stamps the lead greave hard onto the tiles and rolls both pauldrons forward again, visor glaring')],
          B("These two are a flinch from a heavy blow.",
            ('flinch-1', "Flinch one, jerked back: the body thrown back on its heels, the toes of both boots lifted, "
                         "the helm thrown up and back, both arms flung out wide to the sides with the gauntlets open "
                         "at the height of the shoulders, the fire behind the bars at its brightest."),
            ('flinch-2', "Flinch two, the greave stamps: the leading boot stamped down flat and far forward, the knee "
                         "bent, both pauldrons rolled forward over it, the gauntlets brought down beside the knees "
                         "again, the helm low and forward.")),
          pick='two keys, the card\'s two poses.'),
        P('ram-tell', 'the wind-up of the inherited Giant Ram', [(207, 'Tell poses (3): 1. Drops his wedge-shaped furnace helm low between the oversized pauldrons, right iron greave scuffing sparks backward, orange visor glow locking down the lane. 2. Clenches both spiked gauntlets tight against his waist chain as furnace fire roars behind the vertical bars, knees bent deep, brow spike pointed straight ahead. 3. Held coiled battering-ram crouch at the back of the filled lane, pauldrons braced like shields, orange visor blazing')],
          B("These three are the wind-up of a charge toward the right; it stays in one place, and each pose is a clearly "
            "different silhouette from the one before.",
            ('ram-tell-1', "Wind-up one, the helm drops: the helm dropped low between the pauldrons so that its point "
                           "aims forward, one boot scraped far back along the ground line behind the body, the "
                           "gauntlets still hanging beside the knees."),
            ('ram-tell-2', "Wind-up two, the fists clench: both knees bent deep, both gauntlets clenched and drawn in "
                           "tight against the waist chain, the elbows back, the brow spike pointing straight toward "
                           "the right, the fire behind the bars bright."),
            ('ram-tell-3', "Wind-up three, held: crouched low and coiled, the body leaned far forward over the bent "
                           "leading knee, both pauldrons pushed forward and up beside the helm like two shields, the "
                           "gauntlets tucked under them, the fire behind the bars at its brightest.")),
          pick='three keys, the card\'s three poses; the sparks are the effects\'.'),
        P('ram-strike', 'the strike of the inherited Giant Ram', [(207, 'Strike poses (2): 1. Travel pose: thundering low-headed bull charge down the 4.80 L lane, wedge helm and spiked brow cutting forward, sparks flying from the greaves, furnace fire roaring. 2. Impact pose: violent twin-gauntlet uppercut and shoulder heave at the lane end, stone dust bursting up, visor bright')],
          B("These two are the charge itself, toward the right.",
            ('ram-strike-1', "The travel: running at full tilt, the body pitched far forward and almost level, the helm "
                             "low and leading with its point and its brow spike, the near leg driving out behind and "
                             "the far knee lifted high in front, both gauntlets swept back beside the hips."),
            ('ram-strike-2', "The impact: both boots planted on the ground line, the body heaved upright and back, "
                             "both gauntlets thrown up together in front of it in a double uppercut, above the height "
                             "of the helm, the near shoulder driven up and forward.")),
          pick='two keys, the card\'s own count (`game-plan/ENEMIES-behaviours.md` l.769 gives the giant\'s row 3/3/3; this card dresses the strike on a travel pose and an impact pose), as RULED on land 4\'s by the lead (Dec 4, 2026, 3:53 PM MT).'),
        P('ram-recovery', 'the recovery of the inherited Giant Ram', [(207, 'Recovery poses (3, 0.90 s): 1. Thick iron greaves carve twin grooves across the tiles, huge fists dragging low to brake, furnace glow steady. 2. Rolls hunched shoulders upright and shakes loose basalt dust off the pauldrons, visor tracking. 3. Settles back into wide hunched rest stance, gauntlets hanging heavy, visor locked on the rider')],
          B("These three are the recovery after the charge; it is open, and none of the three looks like a wind-up: "
            "the helm is never dropped between the pauldrons and the body is never crouched.",
            ('ram-recovery-1', "Recovery one, braking: both legs braced stiff and slanted forward against the slide, "
                               "the body leaning back, both gauntlets dragging on the ground line behind the boots, "
                               "the helm up."),
            ('ram-recovery-2', "Recovery two, the shoulders roll: standing as upright as it ever does, the chest out, "
                               "one pauldron rolled high and the other low in a shrug, the gauntlets hanging loose, "
                               "the helm turned a little toward the left."),
            ('ram-recovery-3', "Recovery three: the wide hunched rest stance of image 1, both gauntlets hanging heavy "
                               "beside the knees.")),
          pick='three keys, the card\'s three poses; the grooves and the dust are the effects\'.'),
        P('breaker-tell-a', 'the wind-up of Wall Breaker, its first two keys', [(208, BREAKER_TELL)],
          B("These two are the first half of the wind-up of its great charge; it stays in one place, and each is a "
            "clearly different silhouette from the other and from the wind-up of its plain charge.",
            ('breaker-tell-1', "Wind-up one, the helm to the knee: the rear boot planted far back and flat, the rear "
                               "leg straight, the body bowed forward so that the helm hangs almost at the height of "
                               "the leading knee, its point aimed toward the right, the fire behind the bars bright, "
                               "both gauntlets hanging to the ground line."),
            ('breaker-tell-2', "Wind-up two, the fists drawn back: the helm still low, both arms drawn far back "
                               "behind the hips with the gauntlets clenched, the elbows high behind the body, the "
                               "pauldrons hunched up wide, the waist chain pulled taut.")),
          pick='the card\'s four poses on two sheets of two keys (a sheet holds at most four figures with the reference pose; the body is broad).'),
        P('breaker-tell-b', 'the wind-up of Wall Breaker, its last two keys', [(208, BREAKER_TELL)],
          B("These two are the second half of the wind-up of its great charge; it stays in one place.",
            ('breaker-tell-3', "Wind-up three, the stomp: the leading leg lifted high and bent, its boot about to "
                               "stamp down, the body balanced on the rear leg, both gauntlets still drawn back behind "
                               "the hips, the brow spike level, the fire behind the bars a white-orange, brighter "
                               "than in any other pose."),
            ('breaker-tell-4', "Wind-up four, held: drawn taut and low, both knees bent deep, the weight far back on "
                               "the rear leg, both gauntlets cocked back beside the ribs with the elbows high, the "
                               "shoulders coiled, the helm level and aimed toward the right, the fire behind the "
                               "bars at its brightest.")),
          pick='the white-orange of the furnace fire in the third key is painted, as the card names it; the sparks are the effects\'.'),
        P('breaker-strike', 'the strike of Wall Breaker', [(208, 'Strike poses (2): 1. Travel pose: full-speed head-down charge straight down the 4.80 L lane, pauldrons gleaming and sparks jetting off the greaves, furnace fire roaring. 2. Impact pose: leaps forward in the last half-pace and slams both massive spiked gauntlets flat into the 2.0 L Landing ring centre, cracking the basalt outward, visor glowing bright')],
          B("These two are the great charge itself, toward the right.",
            ('breaker-strike-1', "The travel: running at full tilt with the helm carried lower than in any other pose, "
                                 "below the height of the pauldrons, the body level, both gauntlets cocked back "
                                 "behind the hips, the near leg driving out behind and the far knee lifted in front."),
            ('breaker-strike-2', "The impact: come down from a short leap with both gauntlets slammed flat, side by "
                                 "side, on the ground line in front of it, the arms straight, the body pitched "
                                 "forward over them, the helm low, both boots just off the ground line behind.")),
          pick='two keys, the card\'s two poses; the ring and the cracked basalt are the effects\'.'),
        P('breaker-recovery', 'the recovery of Wall Breaker', [(208, 'Recovery poses (3, 1.2 s open): 1. Both massive gauntlets stuck flat on the cracked stone, sinking straight into the open Opening pose with hunched back heaving and soot pulsing through the helm bars. 2. Heaves both heavy rock-knuckled fists off the tiles with a loud stone grind, shoulders straining. 3. Squares back into wide hunched rest stance, iron waist chain settling, visor tracking the rider')],
          B("These three are the recovery after the great charge; it is open and spent.",
            ('breaker-recovery-1', "Recovery one, stuck: both gauntlets flat on the ground line ahead of the boots, "
                                   "the arms straight, the back rounded high and the helm hung low between the "
                                   "pauldrons, the fire behind the bars a dull dark orange, both boots on the "
                                   "ground line."),
            ('breaker-recovery-2', "Recovery two, the heave: the legs braced and the whole body pulling up and back, "
                                   "the shoulders straining high, both gauntlets lifted a little off the ground "
                                   "line, the helm coming up."),
            ('breaker-recovery-3', "Recovery three, squared: standing in the wide hunched stance again, both "
                                   "gauntlets swinging in beside the knees, the helm turning toward the right.")),
          pick='three keys, the card\'s three poses; the soot is the effects\'.'),
        P('death', 'the death', [(206, DEATH)],
          B("These three are its death; the soot, the flakes and the floor are not painted.",
            ('death-1', "Death one, the fire gutters: sagging on bent knees, both arms dropped limp with the "
                        "gauntlets struck knuckles-down on the ground line, the helm tipped forward, the bars dark "
                        "with one last faint orange behind them, the waist chain hanging slack."),
            ('death-2', "Death two, on its side: toppled onto its side on the ground line, the legs out stiff, the "
                        "helm on the ground with its brow spike in the ground line, no fire behind the bars, the "
                        "arms lying where they fell."),
            ('death-3', "Death three, the last of it: the same body lying on its side, lower and smaller, crumbled "
                        "into a few large pieces of dark stone and rust-brown iron plate that still lie together in "
                        "its shape, the helm among them, nothing on it glowing.")),
          pick='three keys, the card\'s three poses: the last is the low remains the code fades; the spray of soot and iron flakes and the fade are laid by code and by the effects, not painted into a key ("leaving no pool and no loose parts": the pieces lie together and fade with the body). The Cinder Fall the card names (l.206) is the rules\' and the effects\', no key of this body.'),
    ],
}

if __name__ == '__main__':
    plan = prepare(BODY, HERE)
    print(f"{plan['name']}: {len(plan['takes'])} takes prepared, {len(plan['keys'])} keys, {len(plan.get('made', []))} made")
