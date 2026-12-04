#!/usr/bin/env python3
"""The Giant Mire Troll, prepared up to the take: what is its own. Writes passed-in/, original/prompts.json,
prepared.json and RECIPE.md of this folder through src/world/bodies/big/dev/prepare.py. No picture model is called.
Run: python3 assets-src/body-la3-giant-mire-troll/make-prompts.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'src', 'world', 'bodies', 'big', 'dev'))
from prepare import prepare, P, B

CARD = 'game-plan/boss-cards/LA3-blighted-mire.md'
BEHAVIOURS = 'game-plan/ENEMIES-behaviours.md'

BODY = {
    'id': 'enemy_la3_giant_mire_troll', 'name': 'Giant Mire Troll', 'land': 3, 'landName': 'Blighted Mire',
    'giantOf': 'Heavy Shieldbearer',
    'card': {'file': CARD, 'from': 204, 'to': 211},
    'parent': {'key': 'EN14-3', 'name': 'Mire Troll', 'slug': 'mire-troll', 'where': 'top right', 'seed': (1395, 273),
               'sheet': 'references/approved/Dusk Knight - Approved - EN14 - Blighted Mire regular enemies 1 to 5 - 1672x941.png',
               'blob': '667dcbb3fc04e8b348c361cdd72704a166f57b03'},
    'gait': {'card': 'Slow', 'rest': 'Slow', 'line': 206, 'quote': 'Slow wade, feet out and wide'},
    'opening': {'line': 208, 'quote': 'Opening, chin slumps toward planted planks, club lowered and eyes half closed, ropes quiver',
                'ideaLine': 621, 'ideaQuote': 'shield or bark arm planted in the ground, leaning on it, sap steaming from the cracks'},
    'apart': {'line': 207, 'quote': 'Painted apart: log, plank shield and ropes, moss shoulders, long nose and eyes, elbows'},
    'counts': [(209, 'Tell 4', 'shove-tell'), (209, 'Recovery 3', 'shove-recovery'), (210, 'Tell 4', 'slam-tell')],
    'words': {
        'who': ("a huge, hunched, pot-bellied troll with warty, mottled grey-brown hide, a very long hooked nose, small "
                "yellow eyes, a wide mouth with two blunt lower tusks, pointed ears, a back and shoulders overgrown with "
                "green moss, hanging weed and a crest of tall reeds, big bare feet with thick toes, a short thick club that "
                "is a rough log with moss on it in the hand nearer the viewer, and on the other arm a tall shield of rough "
                "upright wooden planks lashed together with three bands of rope."),
        'same': ("the same mottled grey-brown hide, long hooked nose, yellow eyes, mossy shoulders with their crest of "
                 "reeds, bare feet, log club, rope-lashed plank shield and colours"),
        'look': ("It is the same hunched, pot-bellied troll grown huge: warty mottled grey-brown hide, a very long hooked "
                 "nose, small yellow eyes, a wide mouth with two blunt lower tusks, pointed ears, a back and shoulders "
                 "overgrown with green moss, hanging weed and a crest of tall reeds, big bare feet set wide with thick "
                 "toes, a short thick log club with moss on it carried low in the hand nearer the viewer, and on the "
                 "other arm a tall shield of rough upright planks lashed with three bands of rope, held upright in front "
                 "of it toward the right. It stands hunched behind the shield, in the pose of image 1."),
        'gear': ("In every figure: it holds the one log club in the hand nearer the viewer and carries the one plank "
                 "shield on the other arm, on the right side of the picture, unless the pose says otherwise; the shield "
                 "is whole, its planks upright and its three rope bands on it; the moss and the crest of reeds stay on "
                 "its back and shoulders. The eyes are yellow and nothing on it glows. No water is painted: no splash, "
                 "no ripples, no puddle, no drips. Its colours are grey-brown, moss green and weathered wood; there is "
                 "no magenta, no crimson and no red anywhere on it. No marks, no signs and no letters on anything."),
    },
    'pieces': [
        P('move', 'the wade, the card\'s gait', [(206, 'Slow wade, feet out and wide')],
          B("These four are the keys of its slow wade, a heavy rolling walk with the feet turned out and set wide apart and "
            "the shield held upright in front, so that the four keys played in a loop read as walking; the top of the head "
            "reaches almost the same height in all four:",
            ('move-1', "Contact A: the leg nearer the viewer is swung forward and out, the big foot flat on the ground and "
                       "turned out, and the leg farther from the viewer, partly hidden, is set back; a short wide stride. "
                       "The shield upright in front, the club hanging low at its side."),
            ('move-2', "Passing A: it stands on the near leg, the body rolled over that leg, the far leg lifted a little "
                       "with the knee out to the side; the club swung a little back."),
            ('move-3', "Contact B, the opposite stride of figure 2: the far leg is swung forward and out, flat on the "
                       "ground, and the near leg is set back behind the body, its bare foot clearly in sight at the rear. "
                       "The shield upright in front, the club low."),
            ('move-4', "Passing B: it stands on the far leg, the body rolled the other way, the near leg lifted in front "
                       "with the knee out and the foot off the ground; the club swung a little forward.")),
          gait='Slow',
          pick='four keys of the wade, as the Keep\'s giant has four of its walk; the giant has no row of its own in the table of clips (`game-plan/ENEMIES-behaviours.md` l.624).'),
        P('entry', 'the entry', [(208, 'entry, shield parts reeds, eyes appear over ropes, log rises')],
          B("These three are its entry into the fight; it stands in the same place in all three.",
            ('entry-1', "Entry one, the shield first: it crouches low and wholly behind the shield, which is pushed "
                        "forward at arm's length toward the right; only the crest of reeds and the mossy back show above "
                        "and behind the planks, the club hidden low behind it."),
            ('entry-2', "Entry two, the eyes appear over the ropes: it rises behind the shield until the yellow eyes and "
                        "the top of the long nose show just over the shield's top edge, looking toward the right."),
            ('entry-3', "Entry three, the log rises: standing hunched at its full height, the shield drawn in to its "
                        "side of the body, and the log club lifted up to shoulder height in the near hand.")),
          pick='three keys, one for each of the card\'s three phrases.'),
        P('rest', 'the rest between attacks', [(208, 'Rest, shoulders breathe and club tip drips, eyes scan')],
          B("These three are its rest between attacks; it stands hunched in the same place in all three, the feet planted "
            "wide, at the same height.",
            ('rest-1', "Rest one: the shield upright in front, the club hanging straight down with its tip just off the "
                       "ground line, the eyes ahead."),
            ('rest-2', "Rest two, the shoulders breathe: the same, with the mossy shoulders raised and the chest full, "
                       "the head turned a little toward the viewer, the eyes looking that way."),
            ('rest-3', "Rest three, the eyes scan: the same, with the shoulders let down, the head turned a little away "
                       "from the viewer, the eyes looking that way over the shield's far edge.")),
          pick='three keys (still; the shoulders up, the eyes one way; the shoulders down, the eyes the other way), as the Keep\'s giant rests on three; the drip off the club is the effects\'.'),
        P('opening', 'the opening pose, winded', [(208, 'Opening, chin slumps toward planted planks, club lowered and eyes half closed, ropes quiver')],
          B("These two are the same winded, spent pose, breathing in and breathing out; it is open and does not guard "
            "itself, and the feet stand in the same place in both.",
            ('opening-1', "Winded, breath in: the shield stood on its lower edge on the ground line in front of it, and the "
                          "troll leaning on it with its shield arm folded along the shield's top edge and its chin sunk "
                          "down on that arm, the long nose hanging over the planks, the eyes half closed; the club "
                          "lowered, its tip resting on the ground line; the back raised and full."),
            ('opening-2', "Winded, breath out: the same pose with the back and shoulders sunk lower, the belly slack, the "
                          "head slumped a little farther over the shield's top, the shield tilted a little toward the "
                          "right under its weight.")),
          pick='two keys, the breath in and the breath out, so that the hold is alive by paint as well as by code (the card, l.5); the Keep\'s giant has one key and breathes by code. The quiver of the ropes is small motion by code.'),
        P('flinch', 'the flinch', [(208, 'Flinch, club wrist twitches and nose jerks, eyes reset')],
          B("These three are a flinch from a heavy blow; the feet stay near the same place.",
            ('flinch-1', "Flinch one, the nose jerks: the head knocked back and up, the long nose thrown up toward the "
                         "sky, the shield knocked in against its chest, the body leaning back."),
            ('flinch-2', "Flinch two, the club wrist twitches: a half step back, the weight on the rear leg; the club "
                         "arm jerked out wide behind it, the wrist bent so that the log points up, the shield dropped low "
                         "so that the belly shows."),
            ('flinch-3', "Flinch three, the eyes reset: the shield upright in front again, the head back to the front, "
                         "the eyes on the right again, the club low.")),
          pick='three keys, as the Keep\'s giant flinches on three.'),
        P('shove-tell', 'the wind-up of the inherited Giant Shield Shove', [(209, 'Tell 4: shield sights forward and eyes glare; rear wrist drags log out of water; log rises as left knee bows; nose hangs over shield, eyes pin cone')],
          B("These four are the wind-up of a chopping blow of the log over the shield; the feet stay planted in the same "
            "place in all four, and each pose is a clearly different silhouette from the one before.",
            ('shove-tell-1', "Wind-up one, the shield sights forward: it squares the shield upright in front of it at "
                             "arm's length toward the right, the eyes glaring over its top edge, the club still low "
                             "behind it."),
            ('shove-tell-2', "Wind-up two, the wrist drags the log: the club arm drawn far back behind the body, the log "
                             "dragged along just above the ground line at the rear, its tip trailing, the shoulders "
                             "turned."),
            ('shove-tell-3', "Wind-up three, the log rises: the log swung up behind it to shoulder height, pointing up "
                             "and back against the empty background, and the leading knee bent deep under the weight, "
                             "the body sinking behind the shield."),
            ('shove-tell-4', "Wind-up four, held: fully loaded, the log held high above and behind the head at the full "
                             "stretch of the arm, clear against the empty background; the head pushed forward so that "
                             "the long nose hangs over the shield's top edge, the eyes fixed toward the right."))),
        P('shove-strike', 'the strike of the inherited Giant Shield Shove',
          [(209, 'Impact: club chops down across warned cone, other shoulder keeps planks facing rider'),
           (BEHAVIOURS, 193, 'Stamp, punch and lean without moving outside the pivot'),
           (BEHAVIOURS, 195, '3 / 3 / 3, repainted at 2.5x')],
          B("These three are the strike, thrown forward, toward the right of the picture, the way it faces; the feet stay "
            "in the same place and it does not lunge; the shield stays upright and facing the right in all three.",
            ('shove-strike-1', "Strike one, the stamp: the leading foot stamped down, the log coming over the top, now "
                               "straight up above the head at the top of its arc, the shield shoulder pushed forward."),
            ('shove-strike-2', "Strike two, the chop: the log chopped down in front, over and past the shield's far edge, "
                               "the arm straight, the log level at chest height and reaching far out toward the right at "
                               "the very front of the figure, against the empty background."),
            ('shove-strike-3', "Strike three, the lean: the log driven down to the ground line in front of the shield, "
                               "its tip on the ground, the whole body leaning forward over the shield, the head low.")),
          pick='three keys of the strike: the stamp, the card\'s impact as the chop, and the lean of the inherited move\'s own card (stamp, punch, lean), as the Keep\'s giant strikes on three.'),
        P('shove-recovery', 'the recovery of the inherited Giant Shield Shove', [(209, 'Recovery 3: club tip sticks; shield slackens as eyes squint; grip pulls wood up and gaze re-centres')],
          B("These three are the recovery after the blow; it is open and unguarded, and none of the three looks like a "
            "wind-up: the log stays low and in front of it, never raised behind it.",
            ('shove-recovery-1', "Recovery one, the club tip sticks: bent forward, the log's tip stuck on the ground line "
                                 "in front, the club arm straight and pulling at it, the shield still upright."),
            ('shove-recovery-2', "Recovery two, the shield slackens: the shield arm dropped so that the shield swings "
                                 "open away from the body and tilts outward, the belly and chest uncovered, the eyes "
                                 "squinted shut, the log still down."),
            ('shove-recovery-3', "Recovery three, the grip pulls the wood up: the log pulled free and lifted to hip "
                                 "height, the shield coming back upright in front, the eyes open and on the right "
                                 "again."))),
        P('slam-tell', 'the wind-up of Bulwark Slam', [(210, 'Tell 4: wedges club under boards, eyes above ropes; both arms lever shield upward; nose vanishes behind the plank and bare shoulder rises; free wrist grips the top, eyes now visible under it')],
          B("These four are the wind-up of a slam of the whole shield on the ground; it stands in the same place in all "
            "four with the feet planted wide, and each pose is a clearly different silhouette from the one before.",
            ('slam-tell-1', "Slam one, the club wedged under the boards: it stoops and pushes the log's tip under the "
                            "lower edge of the shield, which stands on the ground line in front of it, the eyes looking "
                            "over the top rope band toward the right."),
            ('slam-tell-2', "Slam two, both arms lever the shield upward: the shield prised up off the ground and "
                            "tilting, lifted to knee height by the shield arm and by the log under it, the back "
                            "straining."),
            ('slam-tell-3', "Slam three, the nose vanishes: the shield heaved up in front of its face so that the head "
                            "and the long nose are hidden behind the planks, the bare near shoulder risen high beside "
                            "it, the log dropped to hang low in the near hand."),
            ('slam-tell-4', "Slam four, held: the shield held high above its head in both arms, level like a roof, its "
                            "planks seen from below and its front edge toward the right, the near wrist gripping its top "
                            "edge, the log tucked under the near arm; the yellow eyes now in sight under the shield, "
                            "fixed toward the right."))),
        P('slam-strike', 'the release of Bulwark Slam', [(210, 'Impact: shield lower edge slaps water and eyes close; travel: water band grows for 0.80 s, Heavy')],
          B("These two are the slam itself; the feet stand in the same place in both.",
            ('slam-strike-1', "The slam: the shield brought down hard in front of it, upright again, its lower edge "
                              "struck on the ground line, both arms straight down on its top edge, the body bent over it, "
                              "the eyes shut tight."),
            ('slam-strike-2', "The slam carries: the same pose held, pressed lower over the shield, the knees bent deep, "
                              "the crest of reeds on its back thrown forward by the blow, the eyes still shut.")),
          pick='two keys, the card\'s impact and its travel; the band of water is the effects\', not painted into a key.'),
        P('slam-recovery', 'the recovery of Bulwark Slam, open from the back', [(210, 'wet boards sink, arm strains, reeds rise and fall above bare back')],
          B("These three are its recovery after the slam; it is open from behind, and it stands in the same place in all "
            "three, bent over the shield.",
            ('slam-recovery-1', "Recovery one, the boards sink: bent double over the shield, which stands sunk on the "
                                "ground line and leans away from it toward the right, both hands on its top edge, the "
                                "head down behind the planks, the bare mossy back turned up and wholly uncovered."),
            ('slam-recovery-2', "Recovery two, the arm strains: one arm hauling back on the shield's top edge, the elbow "
                                "raised high, the shield still leaning, the back still bent and uncovered, the crest of "
                                "reeds standing up."),
            ('slam-recovery-3', "Recovery three: half risen, the shield pulled upright again in front, the head up, the "
                                "log taken in the near hand again and hanging low, the crest of reeds fallen flat along "
                                "the back.")),
          pick='three keys from the card\'s three phrases; the rising and falling of the reeds between them is also small motion by code.'),
        P('death', 'the death', [(208, 'Death, planks fall apart from the silhouette as a dropped prop, not a broken body; knees settle, log rolls harmlessly, mire spray fades dry')],
          B("These three are its death; the body is whole in all three, and the spray is not painted here.",
            ('death-1', "Death one, the shield falls away: the shield arm open and limp, the shield, whole, tipping "
                        "forward away from the body and falling toward the right, the knees buckling, the head sagging."),
            ('death-2', "Death two, the knees settle: sunk on both knees, the body slumped forward with the arms "
                        "hanging, the shield lying flat on the ground line in front of it, the log let go and lying on "
                        "the ground line beside its knee."),
            ('death-3', "Death three, fallen: collapsed forward over its own knees in a low mossy heap on the ground "
                        "line, the head down, the shield flat in front, the log rolled a little away, the eyes shut.")),
          pick='three keys, as the Keep\'s giant dies on three; the shield falls whole, as a dropped prop (the card), and the spray is laid by code and by the effects, not painted into a key.'),
    ],
}

if __name__ == '__main__':
    plan = prepare(BODY, HERE)
    print(f"{plan['name']}: {len(plan['takes'])} takes prepared, {len(plan['keys'])} keys, {len(plan.get("made", []))} made")
