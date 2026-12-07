#!/usr/bin/env python3
"""The Giant Redcap Cutthroat, prepared up to the take: what is its own. Writes passed-in/, original/prompts.json,
prepared.json and RECIPE.md of this folder through src/world/bodies/big/dev/prepare.py. No picture model is called.
Run: python3 assets-src/body-la7-giant-redcap-cutthroat/make-prompts.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'src', 'world', 'bodies', 'big', 'dev'))
from prepare import prepare, P, B

CARD = 'game-plan/boss-cards/LA7-gloaming-glade.md'
GAIT = 'a squat walker on short bowed legs. Walks at the rider, shoulders rolling'
ENTRY = 'Entry: 1, it hops over the toadstool ring, cap first; 2, it lands squat and whets the sickle on its thumbnail; 3, it grins under the cap'
REST = 'Rest: 1, crouched, sickle hooked over the shoulder; 2, it tugs its cap lower; 3, a bell jingles as it shifts'
OPENING = ('Opening pose: it sits on its heels, sickle point stuck in the moss, panting, cap slipped over one eye. Held and '
           'breathing: the shoulders heave, the bells tremble')
FLINCH = 'Flinch: 1, the cap knocked askew; 2, a hop back; 3, it jams the cap down again'
DEATH = 'Death: 1, the sickle drops; 2, it sits down; 3, it topples sideways; 4, a short rust-brown spray of moss-dust, fading, the cap last'
HOOK_TELL = 'Tell 3: the sickle swung back behind the hip; the free hand reaching forward like a grab; weight low on the back foot (held)'
HOOK_STRIKE = ("Strike 3 (the behaviours file's 3/3/3 set): the sickle snapped forward; the hooking cut through the fan as the "
               "damage starts; the sickle drawn through past the far edge")
HOOK_RECOVERY = 'Recovery 3: sickle trailing low; a step forward; sickle back on the shoulder'
CRY_TELL = 'Tell 3: it rattles the bells on its belt with the sickle; rattles again; throws back its head under the cap (held)'
CRY_STRIKE = 'Strike 1: a shrill cackle as the band starts'
CRY_RECOVERY = 'Recovery 3: it stamps; tugs the cap; rolls on'

# LAND 7 HAS NO APPROVED SHEET OF ITS BODIES: the approved pictures of the land are the land's own painting, LA7, alone.
# The plan's Round 5 drew this giant (EN32-3, `references/SHEETS-PLAN.md` l.1214), a WORKING picture of the plan that
# Brandon has not seen by itself (`kit/06-ASSETS.md` l.309). So the picture cut and passed first is the clean original
# of EN32-3, the giant itself, and the approved sheet passed for the style is the Keep's EN3, its elites and giants.
# What the earlier lands taught is asked from the first take: the weapon carried clear of both legs (the lead on land
# 5's Draugr, Dec 4, 2026, 7:43 PM and 8:57 PM MT), a standing reference pose and a clear margin all round.
BODY = {
    'id': 'enemy_la7_giant_redcap_cutthroat', 'name': 'Giant Redcap Cutthroat', 'land': 7, 'landName': 'Gloaming Glade',
    'giantOf': 'Swarmer',
    'card': {'file': CARD, 'from': 204, 'to': 215, 'head': '## Giant Redcap Cutthroat (giant of the Swarmer)'},
    'toDraw': {'line': 206, 'quote': 'Picture: to be drawn'},
    'parent': {'key': 'EN32-3', 'name': 'Giant Redcap Cutthroat', 'slug': 'redcap-cutthroat', 'where': 'only', 'seed': (653, 607),
               'sheet': 'references/drafts/round-5/clean/Rouge lite Game - Round 5 EN32-3 - Clean - 1330x1183.webp',
               'blob': '6cfe3532f0e8f82926df210e376fce7cd8b315c4',
               'working': {'round': 'Round 5',
                           'style': 'references/approved/Dusk Knight - Approved - EN3 - Borderland Keep elites and giants - 1672x941.png',
                           'styleBlob': 'b9d5c63e6f706eab3ac0eb7da9473aa999f1e016',
                           'styleIs': 'the elites and giants of its first land',
                           'rule': ('kit/06-ASSETS.md', 309, 'Working: every picture of Rounds 5, 6 and 7'),
                           'use': ('kit/06-ASSETS.md', 313, 'A working picture is what a part is built from')}},
    'gait': {'card': 'Walk', 'rest': 'Walk', 'line': 207, 'quote': 'Walks at the rider'},
    'opening': {'line': 210, 'quote': OPENING,
                'ideaLine': 618, 'ideaQuote': 'leans on its cleaver, snout down, sides heaving, shield dragging'},
    'apart': {'line': 207, 'quote': 'Painted apart: the sickle arm; the cap (bobs with each step and eases); the bells on the belt (swing and jingle)'},
    'counts': [(213, 'Tell 3', 'hook-tell'), (213, 'Strike 3', 'hook-strike'), (213, 'Recovery 3', 'hook-recovery'),
               (214, 'Tell 3', 'cry-tell'), (214, 'Strike 1', 'cry-strike'), (214, 'Recovery 3', 'cry-recovery')],
    'maxFigures': 4,
    'words': {
        'who': ("a squat, hunched fae goblin cutthroat, broad in the shoulders on short bowed legs, with long pointed ears, "
                "a big bulbous nose, two short tusks jutting up from the lower jaw, a shaggy brown beard, a tall stiff "
                "stained cap of dark oxblood-brown wool pulled low over the brow, layered rust-brown boiled leather with "
                "iron studs, straps and buckles and ragged edges, a belt hung with a row of small brass bells, heavy "
                "iron-shod buckled boots, and one huge curved pruning sickle of rusted iron with a wooden grip in its "
                "near hand."),
        'same': ("the same squat hunched build, long pointed ears, bulbous nose, tusks and shaggy beard, the same tall "
                 "stiff dark oxblood-brown cap, the same studded rust-brown leather, the same belt of small brass bells, "
                 "the same iron-shod boots, the same one huge rusted sickle and colours"),
        'look': ("It is the same squat fae cutthroat as image 1: hunched, broad in the shoulders and short in the leg, "
                 "with long pointed ears, a big bulbous nose, two short tusks jutting up from the lower jaw, a shaggy "
                 "brown beard and a scowl, in layered rust-brown boiled leather with straps, buckles and ragged edges, a "
                 "dark red-brown scarf at the throat, heavy iron-shod buckled boots and a huge curved pruning sickle of "
                 "rusted iron with a wooden grip. In this painting: its tall cap of dark oxblood-brown wool stands stiff "
                 "and stained and is pulled low over the brow, its point bent a little back; rows of round iron studs run "
                 "down the leather of the shoulder, the chest and the skirt; its belt is hung with a row of small brass "
                 "bells; and the sickle is very large, its blade longer than the goblin's own arm. Unlike image 1 it is "
                 "not lunging: it stands squat and still on both short bowed legs, both boots flat on the ground and set "
                 "apart, the knees bent, the shoulders hunched and the head thrust forward. It grips the sickle in its "
                 "near hand in front of its chest, the blade held UP and forward: the whole curved blade stands above "
                 "the belt, in front of the head and the shoulder, with clear empty space between the blade and the "
                 "body; no part of the sickle crosses the legs or the boots. The far hand hangs open beside the far "
                 "hip. Its two eyes are a pale amber and large enough to be seen under the cap."),
        'gear': ("In every figure: it is one goblin with two arms and two legs; it carries one sickle and nothing else: "
                 "no shield, no knife, no second blade, no sack and no rider. It wears its cap in every figure. The "
                 "leather is rust-brown and dark brown, the cap a dark oxblood-brown, never a bright red, the sickle's "
                 "iron rust-brown and dark grey with a pale worn edge, the bells a dull brass; nothing on it glows and "
                 "there is no magenta and no crimson anywhere on it and no blood. No moss, no toadstools, no "
                 "leaves, no dust and no grass are painted. No marks, no signs and no letters on anything."),
        'whole': ("Unless a pose says where the sickle is, it is held in the near hand with its blade in front of the "
                  "body and above the belt, clear of both legs; the point of the cap, both ears, every bell and the "
                  "whole blade of the sickle stand whole inside the picture; the two pale amber eyes are painted large "
                  "enough to be seen from far off."),
    },
    'pieces': [
        P('move', 'the walk, the card\'s gait', [(207, GAIT)],
          B("These three are keys of its walk, a squat rolling walk on short bowed legs with the sickle carried in front "
            "of the chest, so that the keys played in a loop read as walking; the head stays at almost the same height in "
            "all three:",
            ('move-1', "Walk one: the near leg stepped forward, its boot flat on the ground line, the far leg back with "
                       "its heel lifting, the near shoulder rolled forward and down, the cap's point swung back."),
            ('move-2', "Walk two, passing: both legs close together under the body, the far boot lifted just off the "
                       "ground line and swinging through, the shoulders level, the bells on the belt hanging straight."),
            ('move-3', "Walk three, the opposite step of figure 2: the far leg stepped forward, its boot flat on the "
                       "ground line, the near leg back with its heel lifting, the far shoulder rolled forward, the "
                       "cap's point swung forward.")),
          gait='Walk',
          sheetNote="In the keys of the walk a boot that is off the ground stands only a little above the ground line.",
          pick='three keys of the walk (near step, passing, far step); the giant has no row of its own in the table of clips (`game-plan/ENEMIES-behaviours.md` l.624). The bob of the cap and the swing of the bells between them are small motion by code: the parts the card names as painted apart are not prepared as layers.'),
        P('entry', 'the entry', [(208, ENTRY)],
          B("These three are its entry into the fight; the ring of toadstools it hops over is not painted.",
            ('entry-1', "Entry one, the hop: in the air just above the ground line, the body pitched forward and curled "
                        "with the head lowest and the stiff cap leading like a ram, both knees drawn up, the sickle "
                        "held out behind the shoulder."),
            ('entry-2', "Entry two, whetting: landed squat with both boots flat on the ground line and the knees bent "
                        "deep, the sickle held upright in front of the face in the near hand, the far hand's thumb "
                        "drawn along the inside of the blade."),
            ('entry-3', "Entry three, the grin: standing squat, the sickle lowered to the stance of image 1, the head "
                        "tipped up a little so that a wide grin full of teeth shows under the cap's brim.")),
          pick='three keys, the card\'s three poses.'),
        P('rest', 'the rest between attacks', [(209, REST)],
          B("These three are its rest between attacks; it crouches in the same place in all three.",
            ('rest-1', "Rest one: crouched low on bent legs, both boots flat on the ground line, the sickle's blade "
                       "hooked over the near shoulder behind the neck with its point hanging down behind the back, the "
                       "near hand on the grip in front of the chest."),
            ('rest-2', "Rest two, the cap: the same crouch, the far hand reached up to the brim of the cap and tugging "
                       "it lower over the eyes, the head ducked."),
            ('rest-3', "Rest three, the shift: the same crouch with the weight rolled onto the far leg and the near "
                       "hip dropped, the bells on the belt swung out to one side, the far hand back at the hip.")),
          pick='three keys, the card\'s three poses; the sway of the bells and the breath between them are small motion by code.'),
        P('opening', 'the opening pose, winded', [(210, OPENING)],
          B("These two are the same winded, spent pose, breathing in and breathing out; it is open and does not guard "
            "itself, and it sits in the same place in both.",
            ('opening-1', "Winded, breath in: sitting back on its heels with the knees wide, the sickle stood on its "
                          "point on the ground line in front of it and both hands resting on the grip, the cap slipped "
                          "down over one eye, the mouth open and panting, the shoulders raised and the chest full."),
            ('opening-2', "Winded, breath out: the same pose with the shoulders dropped and the chest sunk, the head "
                          "hung lower between the arms, the bells hanging straight.")),
          pick='two keys of the card\'s one held pose: the breath in and the breath out ("the shoulders heave, the bells tremble"). The moss is not painted.'),
        P('flinch', 'the flinch', [(211, FLINCH)],
          B("These three are a flinch from a heavy blow.",
            ('flinch-1', "Flinch one, the cap knocked askew: the head snapped back and to the side, the cap knocked "
                         "crooked and tilted far back off the brow so that the whole face shows, the eyes wide, the "
                         "sickle arm thrown out."),
            ('flinch-2', "Flinch two, the hop back: both boots just off the ground line, the knees drawn up, the body "
                         "leaning back, the cap still crooked, the sickle held up in front of the chest."),
            ('flinch-3', "Flinch three: landed squat on both boots, the far hand flat on top of the cap, jamming it "
                         "down low over the brow again, the teeth bared.")),
          pick='three keys, the card\'s three poses.'),
        P('hook-tell', 'the wind-up of the inherited Hook', [(213, HOOK_TELL)],
          B("These three are the wind-up of a hooking sickle cut toward the right; it stays in one place, and each pose "
            "is a clearly different silhouette from the one before.",
            ('hook-tell-1', "Wind-up one: the sickle swung back behind the near hip, its blade pointing down and back "
                            "behind the body, the body turned a little away, the far hand still at the hip."),
            ('hook-tell-2', "Wind-up two: the sickle still back behind the hip, the far arm reached straight out "
                            "forward toward the right with the fingers spread like a grab."),
            ('hook-tell-3', "Wind-up three, held: sunk low over the bent back leg with the front leg stretched out "
                            "ahead, the far hand still reaching forward, the sickle drawn back as far as it goes "
                            "behind the body, the head low and the eyes fixed ahead.")),
          pick='three keys, the card\'s three poses.',
          again={2: "Mind this above all, since the last try got it wrong: the hand that reaches forward in figures 3 "
                    "and 4 stands whole inside the picture, every fingertip, with clear empty space between it and "
                    "the picture's right edge; set the four figures a little closer together if that is what it takes."}),
        P('hook-strike', 'the strike of the inherited Hook', [(213, HOOK_STRIKE)],
          # The first words of this block ("the hooking cut itself", "The snap", "The cut", "The draw") were refused
          # by the tool on Dec 6, 2026, 5:19 PM MT ("Content blocked by OpenAI moderation"): no picture was made and
          # no take is booked for it. The same three poses are asked below as a sweep of the tool.
          B("These three are the sweep of the sickle itself, one low sweep from behind the body round to the front, "
            "toward the right; no trail of the blade is painted.",
            ('hook-strike-1', "The start of the sweep: the sickle swung forward beside the near hip, its blade level "
                              "and pointing forward toward the right, the body unwinding and the weight coming onto "
                              "the front leg."),
            ('hook-strike-2', "The middle of the sweep: the near arm stretched out straight ahead and low, at the "
                              "height of its own knees, the sickle's blade curved round in front of the body with its "
                              "point curving back toward the goblin, the body leaning far forward over the front "
                              "knee."),
            ('hook-strike-3', "The end of the sweep: the sickle carried through and across in front of the body to "
                              "the far side, its blade now beyond the far hip, the near arm crossed over the chest, "
                              "the shoulders twisted.")),
          pick='three keys, the card\'s three poses ("the behaviours file\'s 3/3/3 set"); the fan is the mark\'s and the swing trail the effects\'.'),
        P('hook-recovery', 'the recovery of the inherited Hook', [(213, HOOK_RECOVERY)],
          B("These three are the recovery after the cut; it is open, and none of the three looks like a wind-up.",
            ('hook-recovery-1', "Recovery one: bent forward, the sickle trailing low beside the near boot with its "
                                "point resting on the ground line, the head down."),
            ('hook-recovery-2', "Recovery two: one short step forward, the sickle lifted off the ground line and "
                                "hanging at the near knee, the body straightening."),
            ('hook-recovery-3', "Recovery three: squat again, the sickle's blade laid back over the near shoulder "
                                "behind the neck.")),
          pick='three keys, the card\'s three poses.'),
        P('cry-tell', 'the wind-up of Warcry Rally', [(214, CRY_TELL)],
          B("These three are the wind-up of a rallying cackle; it stays in one place, and each pose is a clearly "
            "different silhouette from the one before and from the wind-up of its hooking cut: the sickle is never "
            "behind the hip.",
            ('cry-tell-1', "Wind-up one: standing squat and upright, the sickle turned so that the back of its blade "
                           "knocks against the row of bells at the near hip, the bells swung out, the far hand on the "
                           "far hip."),
            ('cry-tell-2', "Wind-up two: the same, the sickle's blade knocked against the bells at the front of the "
                           "belt, the bells swung the other way, the knees bent deeper and the far fist raised."),
            ('cry-tell-3', "Wind-up three, held: the head thrown far back so that the chin and the tusks point up "
                           "and the cap's point hangs down behind, the chest pushed out, both arms spread wide and "
                           "low with the sickle held out to the near side, clear of the legs.")),
          pick='three keys, the card\'s three poses.'),
        P('cry-strike', 'the strike of Warcry Rally', [(214, CRY_STRIKE)],
          B("This one is the cackle itself; no sound lines and no ring are painted.",
            ('cry-strike-1', "The cackle: bent forward from the hips with the head thrust out toward the right and "
                             "the mouth stretched as wide open as it goes, all the teeth and both tusks showing, the "
                             "sickle raised high overhead in the near hand, the far fist clenched at the chest.")),
          pick='one key, the card\'s one pose; the ring and the six entry marks are the marks\'.'),
        P('cry-recovery', 'the recovery of Warcry Rally', [(214, CRY_RECOVERY)],
          B("These three are the recovery after the cackle; it is open.",
            ('cry-recovery-1', "Recovery one, the stamp: the near boot lifted high with the knee up, about to stamp, "
                               "the body upright, the sickle lowered in front of the chest."),
            ('cry-recovery-2', "Recovery two: both boots on the ground line, the far hand at the brim of the cap, "
                               "tugging it straight."),
            ('cry-recovery-3', "Recovery three: the shoulders rolled forward and the squat stance of image 1 taken "
                               "again, the head turned a little back over the near shoulder toward the left.")),
          pick='three keys, the card\'s three poses.'),
        P('death', 'the death', [(212, DEATH)],
          B("These three are its death; the dust and the moss are not painted.",
            ('death-1', "Death one, the sickle drops: standing swaying with the knees buckling, both arms hanging "
                        "limp, the sickle fallen from the open near hand and lying flat on the ground line in front "
                        "of the boots, the head lolling, the eyes shut."),
            ('death-2', "Death two, it sits down: sat down heavily on the ground line with the legs stuck out in "
                        "front and the boots' soles showing, the body slumped forward, the arms limp between the "
                        "knees, the cap slipped down over the face, the sickle on the ground line beside it."),
            ('death-3', "Death three, toppled: lying on its side on the ground line, curled, flatter and smaller, "
                        "the limbs slack, the sickle lying under one arm, the cap fallen off and lying whole on the "
                        "ground line beside the head.")),
          pick='three keys of the card\'s four poses: the fourth is "a short rust-brown spray of moss-dust, fading, the cap last", the effects\' spray and the code\'s fade over the third key, where the cap lies whole beside the head. The cap fading last by itself would need the cap as a layer of its own, which is not prepared.'),
    ],
}

if __name__ == '__main__':
    plan = prepare(BODY, HERE)
    print(f"{plan['name']}: {len(plan['takes'])} takes prepared, {len(plan['keys'])} keys, {len(plan.get('made', []))} made")
