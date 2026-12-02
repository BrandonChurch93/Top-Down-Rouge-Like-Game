"""Fusion in four moments (list id fusion; SCREENS-run.md Screen 10, lines 629 to 668, brief D 1284 to 1289; LR13,
LR144; RULINGS-6 R25, R28; exact rules D3, D4, D7).
It lies over the run's HUD inside the chest sequence. Spiked Flail and Fireball, both at rank 5, give Comet Flail:
both weapons break, the new one takes the first one's slot and the second one's slot is freed.
Run:  python3 make.py fusion --text-scale all

The reveal itself is screens/evolution.py's reveal(): one family, one build. This file gives its fixture.
Built to RULINGS-G2 Part 1, its lists and Part 2 as the evolution is (part2/run_panels.md: `evolution O5` to `O13`
hold for the fusion). At rest the card shows `One weapon slot freed` and the weapon row at the HUD's slot size.
"""
from dk.el import K, N
from screens.evolution import R5, R6, hud_state, reveal

ID = 'fusion'
TITLE = 'Fusion'
SHEETS = ['UI60', 'UI25', 'UI14-2']        # Round 6 UI60-1 (upright crop, moment 1); Round 5 UI25-1 to UI25-4; Round 4 UI14-2

# The plan's own fixture for Screen 10 (SCREENS-run.md line 629 on): Spiked Flail + Fireball = Comet Flail.
A, B, NEW = 'spiked_flail', 'fireball', 'comet_flail'
# The run under it: fixture A's Greatsword rank 3 and Knight's Lance rank 5, and the two weapons of the fusion at
# rank 5 in slots 3 and 4. PROPOSAL: fixture A names no fusion pair; these two are added so the HUD shows the truth.
WEAPONS = [('greatsword', 3), ('knight_lance', 5), (A, 5), (B, 5)]

SPEC = {
 'id': ID, 'title': TITLE, 'banner': 'run.fuse.title',
 'sources': [(A, 'breaks'), (B, 'breaks')],                    # D3: both weapons are used up
 'result': NEW, 'desc': 'card.fusion.comet_flail.desc',
 'recipe': lambda: K('run.fuse.recipe', weapon_a=N(A), weapon_b=N(B)),         # P2-54: one key with two blanks
 'note': None,                                                # P2C-84 (d)
 'recipe_lines': 2, 'note_lines': 3,                           # the keys' own plan lines (the text file's rooms)
 # P2C-84 (d): at rest the card draws the picture, the name, what the weapon does, the mount's pill with the two
 # stages it gains (a fused weapon counts as stage 3 for both parents' lines, GAME-PLAN-systems.md line 319) and
 # `One weapon slot freed` over the slot strip. No parchment strip: the parents were named on moments 1 and 3.
 'mount': (lambda: K('run.chest.choice_mount_two', stage=N('mutation_blight_blightborn'), stage_b=N('mutation_fire_scorched_earth')),
           ['mutation_blight_blightborn', 'mutation_fire_scorched_earth']),
 # two stages are named: 3 lines where the card may widen; what the words ask in the upright card's fixed width
 'mount_lines': lambda S: 6 if S.is_upright else 3,
 # D4: the new weapon stands in the first weapon's slot; the second weapon's slot is empty. Six slots (the HUD's row).
 'slots': ['greatsword', 'knight_lance', NEW, 'freed', None, None],
 'hud': hud_state(weapons=WEAPONS, ready=['knight_lance']),
 # effects with no picture yet: 1 the golden vortex that pulls the two cards in; 2 the flash, both cards cracking and
 # breaking up; 3 rays and rings behind the new card
 'fx': {1: 'vortex', 2: 'flash', 3: 'rays'},
}


def moments():
    e = 'Chest, a ready fusion picked on the choice (or the one ready change), '
    return [
        {'id': 'fusion_m1', 'entry': e + 'moment 1', 'state': {'step': 1}, 'ref': R6 + 'UI60-1_m1_c - Clean - 794x1722.webp',
         'note': 'Both weapons shown: Spiked Flail and Fireball pulled towards each other; Comet Flail named; Skip'},
        {'id': 'fusion_m2', 'entry': e + 'moment 2', 'state': {'step': 2}, 'ref': R5 + 'UI25-3 - 1964x858.jpg',
         'note': 'Drawn together: both weapons break up (D3); Comet Flail named; Skip'},
        {'id': 'fusion_m3', 'entry': e + 'moment 3', 'state': {'step': 3}, 'ref': R5 + 'UI25-1 - 1964x687.jpg',
         'note': 'The flash and the new weapon: the larger card, Comet Flail and what it came from; Skip'},
        {'id': 'fusion_m4', 'entry': e + 'moment 4', 'state': {'step': 4}, 'ref': R5 + 'UI25-2 - 1964x792.jpg',
         'note': 'The resting card: what Comet Flail does, what it used, ONE WEAPON SLOT FREED with the weapon row as it '
                 'will be, Continue'},
    ]


def build(S, m):
    return reveal(S, m, SPEC)
