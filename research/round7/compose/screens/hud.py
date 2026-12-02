"""The run's HUD in live play (list entry `hud`, Screens 1 to 3 of SCREENS-run.md). Owner: /root/hud_layout_writer.

The HUD itself is dk/hud.py: every screen over a run lays the same one with chrome.hud(S, state). This module
only names the list's moments as states of it and adds the choices the plan left open. Run:

    python3 make.py hud --text-scale all

Not built, by ruling: hud_text_125 and hud_text_150. RULINGS-6 R3: the HUD's words do not grow with Text size, so
the HUD at 125% and 150% is the HUD at 100%, and no picture of it is drawn.
Built to RULINGS-G2 Part 2 and its first corrections (L2, P2-15, P2C-23, P2C-39, P2C-46, P2C-58; dk/HUD-STATE.md sections 11 to 16). The STAND-INs are listed at the
top of dk/hud.py and in out/hud/look/DIFF.md.
Part B (Dec 1, the kit switch): dk/HUD-STATE.md section 20; the stand-ins that remain are in out/hud/look/RULES.md.
"""
from dk import chrome, hud
from dk.chrome import Screen

ID = 'UI56'
TITLE = 'Run HUD'
SHEETS = ['UI56', 'UI19', 'UI50']          # Round 6 UI56 (upright lord fight); Round 5 UI19 (four shapes) and UI50 (waves)

R6 = '/home/user/workspace/r6_drafts/references/drafts/round-6/clean/Rouge lite Game - Round 6 '
TOUCH = ['upright_phone', 'sideways_phone', 'ipad']
PHONES = ['upright_phone', 'sideways_phone']


def moments():
    A, C = {'fixture': 'A'}, {'fixture': 'C'}
    return [
        {'id': 'hud_wave', 'entry': 'A run, waves, minute 07:42', 'state': dict(A),
         'note': 'Sample A (seed 20015, Land 1 level 1): Level 21, 79 / 100, gold 624, kills 2,504; no boss bar'},
        {'id': 'hud_lord_fight', 'entry': 'Land 1 level 10, the lord ring formed', 'state': dict(C, damage_numbers='off'),
         'note': 'Sample C (seed 20069): clock parked at 15:00, Castellan Vane, two notches, Phase 1 of 3',
         'ref': R6 + 'UI56-1 take 2 - Clean - 852x1846.webp'},
        {'id': 'hud_ready_mark', 'entry': 'A weapon reaches rank 5 with its relic carried',
         'state': dict(C, damage_numbers='off', boss=dict(kind='lord', name='enemy_la1_castellan_vane', hp=0.67, phase=2, phases=3, guarded=True)),
         'note': 'Sample C, as the list says. Knight\'s Lance, slot 2: a gold double frame and a corner star on every '
                 'shape, no word (P2-30). The lord stands Guarded in Phase 2 of 3, as in the Round 6 picture beside it',
         'ref': R6 + 'UI57-3_m1 take 2 - Clean - 852x1846.webp'},
        {'id': 'hud_boss_deepest', 'entry': 'The boss\'s block at its deepest (P2-2)', 'state': {'fixture': 'deep', 'damage_numbers': 'off'},
         'note': 'The Runner Gold-Thief on a Sand Strider: the longest boss name, on two lines on the upright phone, '
                 'its bar, the escape bar and the word Escaping. The fixture the chest and evolve writers lay their head over'},
        {'id': 'hud_levelups_waiting', 'entry': 'Level-ups queue while a card is open', 'state': dict(A, levelups_waiting=2),
         'note': '+2 in gold on the seal\'s face (P2C-23 (b)); the level plate ends after the level word'},
        {'id': 'hud_longest_values', 'entry': 'The lord fight with the HUD\'s longest values (P2C-23 (a))',
         'state': dict(C, damage_numbers='off', level=99, hp=200, max_hp=200, gold=99999, kills=99999, levelups_waiting=9,
                       weapons=[('greatsword', 3), ('knight_lance', 5), ('evolved_morning_star_of_ruin', None)]),
         'note': 'Level 99, 200 / 200, gold 99,999, kills 99,999, +9 on the seal: every plate holds its longest value. '
                 'Weapon slot 3 holds a final form, the Morning Star of Ruin (P2C-166 (b), (e)): its own icon, no rank '
                 'marks, no READY frame, and the slot with the gold rim, slot.hud.final (P2C-179 (a), P2C-190 (h))'},
        {'id': 'hud_chest_arrow', 'entry': 'An unopened chest is off screen to the right', 'state': dict(C, chest_arrow='right'),
         'note': 'The chest marker on the right edge, under the boss bar on the upright phone (LR83). Drawn in the lord '
                 'fight, where the upright phone has the least room for it'},
        {'id': 'hud_guide_arrows_off', 'entry': 'Settings, Guide arrows off',
         'state': dict(C, chest_arrow='right', elite_arrow='left', boss_marker='top', guide_arrows='off'),
         'note': 'The same run with a chest right, an elite left and the boss above: the chest and elite arrows are gone, '
                 'the boss marker stays (LR83)'},
        {'id': 'hud_mount_health_bar_off', 'entry': 'Settings, Health bar under mount off', 'state': dict(A, mount_bar=False),
         'note': 'The thin bar under the mount is gone; the HUD\'s health bar is the only one'},
        {'id': 'hud_damage_numbers_off', 'entry': 'Settings, Damage numbers off', 'state': dict(A, damage_numbers='off'),
         'note': 'hud_damage_numbers_modes, look 1 of 3: no numbers on the field'},
        {'id': 'hud_damage_numbers_big', 'entry': 'Settings, Damage numbers big hits only', 'state': dict(A, damage_numbers='big_hits'),
         'note': 'hud_damage_numbers_modes, look 2 of 3: big hits only (the default)'},
        {'id': 'hud_damage_numbers_all', 'entry': 'Settings, Damage numbers all hits', 'state': dict(A, damage_numbers='all'),
         'note': 'hud_damage_numbers_modes, look 3 of 3: every hit'},
        {'id': 'hud_touch_stick_floating', 'entry': 'Touch: the thumb is down', 'shapes': TOUCH,
         'state': dict(A, stick='floating', stick_size='medium', stick_push=(0.55, -0.45)),
         'note': 'Floating stick, medium (ring 145 pt, knob 58 pt): the ring where the thumb landed, in the lower 40%'},
        {'id': 'hud_touch_stick_fixed', 'entry': 'Settings, Touch stick fixed', 'shapes': TOUCH,
         'state': dict(A, stick='fixed', stick_size='medium'),
         'note': 'Fixed stick at rest, medium, in its R5 place: centre 103 pt inside the box\'s bottom edge'},
        {'id': 'hud_touch_stick_small', 'entry': 'Settings, Touch stick size small, fixed', 'shapes': PHONES,
         'state': dict(A, stick='fixed', stick_size='small'),
         'note': 'hud_touch_stick_sizes, 1 of 2 (R5: the fixed ring small and large on both phones): ring 116 pt, knob 46 pt'},
        {'id': 'hud_touch_stick_large', 'entry': 'Settings, Touch stick size large, fixed', 'shapes': PHONES,
         'state': dict(A, stick='fixed', stick_size='large'),
         'note': 'hud_touch_stick_sizes, 2 of 2: ring 174 pt, knob 70 pt; the same centre as small and medium'},
    ]


def build(S, m):
    scr = Screen(S, f'{TITLE}, {m["id"]}', ID, ref=m.get('ref'))
    scr.add(chrome.hud(S, m['state']))
    for p in PROPOSALS: scr.propose(p)
    if S.is_upright:
        for p in PROPOSALS_UPRIGHT: scr.propose(p)
    lay = scr.layout()
    lay['over_field'] = True          # P2C-141 (e), P2C-151 (c): the HUD lies over the live field; dk/hud.py writes each piece's pin
    return lay


# Part B (Dec 1): P2C-143 (d) accepted as built the first build's PROPOSALS 1, 3, 4 and 6 (the wide shapes' Round 5
# arrangement, the seal a fifth over the row, the level row 36 and 52 high, the stand-in field) and took PROPOSAL 5
# (the damage numbers) as the starting look; 2 (gold and kills side by side) is P2C-23 (f) and P2C-39 (c); 7 (the
# icons 0.87 of the pill) was accepted at 3:38 AM and is now read off the plain pill (0.75; P2C-46 (e) names the
# pill's inside). What is listed here is what still stands as the writer's own or as a stand-in.
PROPOSALS = [
    'Damage numbers show sample values (18, 22, 96, 164) with a dark shade, big hits in the value size in gold, '
    'others in the small size. Why: the plan gives no fixture or size for them (UNKNOWN); P2C-143 (d) takes this '
    'as the starting look, tuned at the play test.',
    'The field under the HUD is a stand-in built from HUD-free pieces of the Round 5 field (art owed: the field). '
    'Why: no field without a painted HUD exists; accepted as built by P2C-143 (d).',
    'The chest\'s edge marker is the kit\'s marker.chest laid whole, 30, 26, 39 pt and 56 px high and as wide as '
    'the piece\'s own proportion gives (52, 45, 67.5 pt, 97 px), its point toward the edge, the chest in its body, '
    'no arrow. Why: kit order 3.30 paints the plate without the chest; the painted widths (43, 45, 54 pt, 87 px) '
    'are not the piece\'s proportion on three shapes, and a fixed piece is not stretched.',
    'The elite\'s and the boss\'s edge markers stand on a dark backing by code with the tool\'s guide arrow. Why: '
    'no kit entry orders a plate for them (the kit order paints marker.chest only).',
    'The pins (P2C-141 (e)): the experience bar is a span along the top; the seal, the level plate, the health bar '
    'and the slots keep the top left corner; the clock the top\'s middle; gold, kills and the Pause box the top '
    'right corner; a marker the edge it stands on; the stick the bottom. Why: look/RULES.md, Arrangement.',
]
PROPOSALS_UPRIGHT = []          # the upright row is ruled whole (P2C-39, P2C-46 (c))
