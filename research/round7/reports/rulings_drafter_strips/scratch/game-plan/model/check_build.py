#!/usr/bin/env python3
"""Dusk Knight build balance fixtures, not a runtime simulator or player telemetry."""

from collections import deque
from fractions import Fraction as F
from pathlib import Path
import re
import sys

if not __debug__:
    raise SystemExit('ERROR: run check_build.py without Python optimisation so row checks execute.')


HERE = Path(__file__).resolve().parent
BUILD = (HERE.parent / 'BALANCE-build.md').read_text()
BALANCE = (HERE.parent / 'BALANCE.md').read_text()
SYSTEMS = (HERE.parent / 'GAME-PLAN-systems.md').read_text()
MODEL_OUTPUT = (HERE / 'balance_model_output.txt').read_text()
NUM = r'\d+(?:\.\d+)?(?:/\d+)?'


def find_setting(name, *, doc=BUILD):
    # Read authored scalars and structured fields after the setting label.
    found = re.search(fr'`{name}`\s*(?:=|\|)\s*(?:\(([^)]+)\)|({NUM}))', doc)
    assert found, name
    if found[1]:
        return tuple(F(x) for x in re.findall(NUM, found[1]))
    return F(found[2])


def relic(name, rank, field=0):
    if rank == 0:
        return F(0)
    row = re.search(fr'^\| `{name}` / [^\n]+', BUILD, re.M)
    assert row, name
    return F(row[0].split('|')[rank + 1].strip().split(' / ')[field])


def perm(name, rank, *, flat=False):
    row = re.search(fr'^\| [^|]*\(`{name}`\) \| \+?({NUM})%?', BALANCE, re.M)
    assert row, name
    return F(row[1]) * rank / (1 if flat else 100)


def pct(row):
    return tuple(int(x) for x in re.findall(r'\d+', row))


def pct_of_total(extra, direct):
    return float(100 * extra / (direct + extra))


def medians():
    chunk = MODEL_OUTPUT.split('LR48 helper heal check.', 1)[1]
    groups = {}
    for line in chunk.splitlines():
        m = re.match(r'^\| (\d) \| (expected|all) \| (\d+) \| (\d+) \| (\d+) \| (\d+\.\d+) \|', line)
        if m:
            groups[(int(m[1]), m[2])] = (tuple(int(m[i]) for i in (3, 4, 5)), F(m[6]))
    assert len(groups) == 16, (len(groups), 'refresh the balance model first')
    return groups


def ledger_room(t, cap, ledger, window):
    while ledger and ledger[0][0] <= t - window:
        ledger.popleft()
    return max(F(0), cap - sum(v for _, v in ledger))


def capped_event(t, request, missing, cap, ledger, window=F(1)):
    paid = max(F(0), min(request, missing, ledger_room(t, cap, ledger, window)))
    if paid:
        ledger.append((t, paid))
    return paid


def paired_event(t, request, missing, line_cap, total_cap, line, total, window):
    paid = max(F(0), min(request, missing, ledger_room(t, line_cap, line, window),
                         ledger_room(t, total_cap, total, window)))
    if paid:
        line.append((t, paid))
        total.append((t, paid))
    return paid


def mutation_budget(crowd_dps, shares, total_cap):
    total = sum(shares)
    f = min(1, total_cap / total) if total else F(0)
    return f, tuple(crowd_dps * share * f for share in shares)


def run_check():
    w = find_setting
    out = []
    emit = out.append
    emit('DUSK KNIGHT BUILD CHECK | exact arithmetic on proposal fixtures, not play data')
    emit('')
    damage = min(w('damage_mult_cap'), 1 + perm('up_damage', 2) + relic('relic_whetstone', 3) / 100)
    rate = 1 + perm('up_attack_speed', 1) + relic('relic_hourglass', 2) / 100
    area = min(w('area_mult_cap'), 1 + perm('up_area', 2) + relic('relic_grimoire', 2) / 100)
    h, attack_cd, radius = 16 * damage, F('1.6') / rate, 2 * area
    n = 3 + min(w('extra_projectile_cap'), relic('relic_quiver', 3))
    flight = 8 * (1 + relic('relic_fletching', 3) / 100)
    pierce = 1 + min(w('extra_pierce_cap'), relic('relic_fletching', 3, 1))
    life = 2 * (1 + relic('relic_reliquary', 2) / 100)
    crit = w('crit_damage_mult')
    shock, rot, smite = map(w, ('status_shock_bonus', 'status_rot_damage_taken', 'status_smite_bonus'))
    opening = F('1.5')  # BALANCE LR44 test open multiplier.
    unbounded_hit = h * crit * opening * (1 + shock) * (1 + rot)
    ride_base, sprint = F(4), F('4.4')
    speeds = [min(w('mount_speed_cap_L_s'), ride_base * (1 + perm('up_mount_speed', p) + relic('relic_gilded_spurs', r) / 100))
              for p, r in ((0, 0), (3, 3), (5, 5))]
    max_hp = 100 * (1 + perm('up_health', 2) + relic('relic_trolls_heart', 2) / 100)
    armour = min(w('armour_cap'), perm('up_armour', 2, flat=True) + relic('relic_barding', 2))
    raw_incoming = F(10)
    suffered = max(F('0.5') * raw_incoming, raw_incoming - armour)
    assert (h, radius, n, flight, pierce, life, unbounded_hit, max_hp, suffered) == (
        F('22.4'), F('2.52'), 5, F('10.88'), 3, F('2.4'), F('60.96384'), 140, F('6.8'))
    no_mutation = h * crit * opening * (1 + rot)
    shock_attribution = unbounded_hit - no_mutation
    assert shock_attribution == F('6.53184')
    shock_allowance = 25 * w('mutation_stage_share')[0] * w('mutation_damage_window_s')
    remaining = 100 - unbounded_hit
    assert shock_attribution < shock_allowance == F('7.5')
    assert remaining == F('39.03616')
    assert attack_cd == F(32, 23) and speeds == [4, F('4.66'), F('4.8')]
    assert speeds[0] < sprint < speeds[-1]
    cadence = max(w('cooldown_min_s'), F('0.15') / F('1.45'))
    assert cadence == F('0.12')
    short_phone = F('12.23')  # BALANCE-feel viewport join, shortest phone side.
    phone_clamp = max(4, w('area_local_short_side_share') * short_phone)
    area_cap = w('area_mult_cap')
    assert min(4 * area, phone_clamp) == F('5.04')
    assert min(4 * area_cap, phone_clamp) == F('5.8704')
    regen = perm('up_healing', 5, flat=True) + relic('relic_trolls_heart', 5, 1)
    reach = F('1.5') * (1 + perm('up_pickup', 5) + relic('relic_lodestone', 5) / 100)
    xp = 1 + perm('up_xp', 5) + relic('relic_scholars_crown', 5) / 100
    gold = (1 + F('0.25') * 3) * (1 + perm('up_gold', 2))
    assert regen == w('regen_cap_per_s') and reach == F('3.75') and xp == w('xp_mult_cap') and gold == F('1.96')
    assert max(relic('relic_quiver', r) for r in range(6)) == w('extra_projectile_cap')
    assert max(relic('relic_fletching', r, 1) for r in range(6)) == w('extra_pierce_cap')
    assert sorted(w('quiver_extra_hit_share')) == list(w('quiver_extra_hit_share'))
    emit(f'Stats: hit {float(h):.2f}, period {float(attack_cd):.4f}s, radius {float(radius):.2f}L, '
         f'{n} shots, flight {float(flight):.2f}L/s, {pierce} pierce, life {float(life):.2f}s')
    speed_text = '/'.join(f'{float(speed):.2f}' for speed in speeds)
    emit(f'Hit with crit/opening/Shock/Rot {float(unbounded_hit):.5f}; speed {speed_text}L/s '
         f'compared with {float(sprint):.2f}L/s Sprint; {float(max_hp):g}HP max, '
         f'{float(raw_incoming):g}HP incoming minus {float(armour):g}HP armour becomes {float(suffered):g}HP.')
    emit(f'  Example uses {float(shock_attribution):.5f} of {float(shock_allowance):g}HP mutation allowance; '
         f'100HP target ends at {float(remaining):.5f}HP.')
    emit(f'Caps: {float(cadence):g}s cadence floor, {float(area_cap):g}x geometry with {float(phone_clamp):g}L '
         f'phone short-side clamp, {w("extra_projectile_cap")} extra shots, {w("extra_pierce_cap")} extra pierce; '
         f'{float(regen):g}HP/s regen, {float(reach):g}L collection, {float(xp):g}x XP.')
    emit(f'  Gold fixture: land 4 with rank 2 gold upgrade gives {float(gold):.2f}x credit.')
    emit('')

    odds_rows = re.findall(r'^\| ([0-5]) \| (\d+%) \| ([\d /%]+) \| ([\d /%]+) \|$', BUILD, re.M)
    assert [int(row[0]) for row in odds_rows] == list(range(6))
    emit('Luck: rank / crit% / ordinary 1,3,5 / later middle 1,3,5 / ordinary positions')
    crit_expected = []
    for r, c, ordinary, later in odds_rows:
        r, c = int(r), int(c[:-1])
        a = relic('relic_gamblers_bones', r, 1)
        b = relic('relic_gamblers_bones', r, 2)
        assert a + b <= w('luck_chest_shift_cap')
        p = (80 - a - b, 17 + a, 3 + b)
        q = (60 - a - b, 30 + a, 10 + b)
        assert p == pct(ordinary) and q == pct(later) and min(*p, *q) >= 0 and sum(p) == sum(q) == 100
        assert c == min(w('crit_chance_cap'), w('crit_base_chance') + relic('relic_gamblers_bones', r))
        expected = sum(k * v for k, v in zip((1, 3, 5), p)) / 100
        assert expected == F(146 + 10 * r, 100)
        crit_expected.append(1 + F(c, 100) * (crit - 1))
        emit(f'  {r} / {c:2}% / {str(pct(ordinary)):>11} / {str(pct(later)):>12} / {float(expected):.2f}')
    crit_lift = 100 * (crit_expected[-1] - crit_expected[0])
    assert (crit_expected[0], crit_expected[-1], crit_lift) == (F('1.025'), F('1.075'), 5)
    emit(f'  Bones at {float(crit):.2f}x crit: {odds_rows[0][1]} to {odds_rows[-1][1]} chance gives '
         f'{float(crit_expected[0]):.3f}x to '
         f'{float(crit_expected[-1]):.3f}x expected eligible damage, +{float(crit_lift):g} percentage points of base.')
    emit('  Runner unchanged; teaching override and no other Luck effects are rules, not random trials.')
    emit('')

    bleed_per_s, burn_per_s = w('status_bleed_dps_share'), w('status_burn_dps_share')
    bleed_s, burn_s, dot_tick = w('status_bleed_s'), w('status_burn_s'), w('status_dot_tick_s')
    bleed_stack_limit = w('status_bleed_max_stacks')
    assert bleed_s / dot_tick == burn_s / dot_tick == 12
    assert w('status_chill_stacks_to_freeze') == 3 and w('status_chill_slow_per_stack') * 2 == F('0.24')
    freeze_s, root_s = w('status_freeze_s'), w('snare_root_s')
    resisted_freeze_s = freeze_s * w('boss_freeze_resistance')
    elite_root_s = root_s * w('elite_push_root_share')
    assert (freeze_s, resisted_freeze_s) == (F('0.75'), F('0.375'))
    assert (root_s, elite_root_s) == (F('0.80'), F('0.40'))
    status_rows = (
        ('Bleed', 9, 9 * bleed_per_s * bleed_stack_limit),
        ('Burn', 3, 6 * burn_per_s),
        ('Chill/Freeze', 17, F(0)),
        ('Shock', 8, 8 * shock / 2),
        ('Smite', 17, 17 * smite),
        ('Rot', 17, 17 * rot),
    )
    emit('Statuses: isolated steady fixture, direct plus enabled DPS and share of total')
    for name, direct, extra in status_rows:
        share = pct_of_total(extra, direct)
        assert share <= 11
        emit(f'  {name:12}: {direct:2} + {float(extra):.3f} = {float(direct + extra):.3f} HP/s; {share:4.1f}%')
    assert bleed_s * bleed_per_s == F('0.12') and burn_s * burn_per_s == F('0.18')
    emit('  Standalone Bleed/Burn lifetime damage 12%/18% of snapshot; no Chill/Freeze HP.')
    emit(f'  Base regular/elite durations: root {float(root_s):.2f}/{float(elite_root_s):.2f}s, '
         f'Freeze {float(freeze_s):.2f}/{float(resisted_freeze_s):.3f}s (timing only, not attack behavior).')
    emit('')

    prop_pouch = w('breakable_gold_pouch_chance')
    raw_prop_gold = (1 - prop_pouch) + 10 * prop_pouch
    assert raw_prop_gold == w('breakable_avg_gold')
    prop_drop_pct = []
    for name in ('Rallying Horn', 'Powder Keg', 'Stillwater Phial'):
        row = re.search(fr'^\| {name} \| .*?`drop_chances`: (\d+)% of standard props', BUILD, re.M)
        assert row, name
        prop_drop_pct.append(int(row[1]))
    prop_drop_pct.append(int(re.search(r'no tactical (\d+)%', BUILD)[1]))
    assert all(0 < rate < 100 for rate in prop_drop_pct) and sum(prop_drop_pct) == 100, prop_drop_pct
    gem_objects, gold_objects = [F(1)] * int(w('gem_merge_over')), [F(1)] * int(w('gold_pickup_field_cap'))
    gem_objects[0] += 7   # no large gem exists: nearest object is promoted
    gold_objects[-1] += 50  # nearest pile is selected; no multipliers until credit
    assert (len(gem_objects), sum(gem_objects), len(gold_objects), sum(gold_objects)) == (400, 407, 128, 178)
    keg = w('keg_large_hit_by_class')
    keg_dmg = tuple(min(hp * share, cap) for hp, share, cap in zip((650, 1760, 2200, 20000), keg[::2], keg[1::2]))
    assert keg_dmg == (78, 132, 110, 300)
    emit(f'Pickups: {raw_prop_gold} expected raw gold per standard prop; Horn/Keg/Phial/none odds '
         f'{"/".join(map(str, prop_drop_pct))}% sum to {sum(prop_drop_pct)}%.')
    emit(f'  Merge arithmetic fixtures: {len(gem_objects) + 1} gems into {len(gem_objects)} objects '
         f'preserve {sum(gem_objects)} XP; {len(gold_objects) + 1} gold drops into {len(gold_objects)} objects '
         f'preserve {sum(gold_objects)} gold. Base Keg elite/giant/boss/lord hits {tuple(map(int, keg_dmg))}HP.')
    emit('')

    ref = w('mutation_dps_reference')
    shares = w('mutation_stage_share')
    target = tuple(s * ref for s in shares)
    steel_stack = 2 * w('mutation_steel_forged_plate')[2] * bleed_per_s * bleed_s
    steel = (steel_stack, steel_stack + 2 * w('mutation_steel_war_barding')[0],
             steel_stack + 2 * w('mutation_steel_ironclad')[0])
    fire = tuple((n * vals[2] + vals[3] * burn_per_s * burn_s) / 4
                 for n, vals in enumerate(map(w, ('mutation_fire_ember_hooves', 'mutation_fire_blazing_hooves',
                                                    'mutation_fire_scorched_earth')), 1))
    spark = F('8.5') * shock / 2
    arc_cd, _, arc_hit = w('mutation_storm_stormcrest')
    arc_jumps, _, arc_jump_hit = w('mutation_storm_living_lightning')
    storm = (spark, spark + arc_hit / arc_cd, spark + (arc_hit + arc_jumps * arc_jump_hit) / arc_cd)
    holy_cd, holy_targets, holy_hit = w('mutation_holy_radiant_glory')
    holy_direct = holy_targets * holy_hit / holy_cd
    holy_pre_cap = holy_direct * (1 + smite)
    holy_after_cap = min(holy_pre_cap, target[2])
    blight_multiplier = w('mutation_blight_blightborn')[-1]
    blight = tuple(ref * rot * coverage * coeff
                   for coverage, coeff in zip(map(F, ('0.375', '0.75', '1')), (1, 1, blight_multiplier)))
    stages = dict(Steel=steel, Fire=fire, Storm=storm, Blight=blight)
    for row in stages.values():
        assert all(abs(a - b) <= F('0.003') for a, b in zip(row, target))
    assert holy_direct == target[2]
    assert holy_pre_cap == F('1.904') and holy_after_cap == F('1.700')
    assert blight == target and rot * blight_multiplier == F('0.10')
    breath, horns, crown = map(w, ('mutation_frost_frost_breath', 'mutation_frost_rime_horns', 'mutation_frost_winter_crown'))
    assert breath[3] * w('status_chill_slow_per_stack') == F('0.12')
    assert horns[3] * w('status_chill_slow_per_stack') == F('0.24')
    assert crown[0] < w('status_freeze_s') + w('status_freeze_immunity_s') < 2 * crown[0]
    wings = w('mutation_holy_wings_of_light')
    assert wings[3] < w('mutation_cc_cap')[1] and 2 * wings[4] == 4
    target_amounts = '/'.join(f'{float(x):.3f}' for x in target)
    emit(f'Mutation arithmetic versus {ref} HP/s reference: targets {target_amounts} HP/s. '
         'Contact and coverage are assumptions, UNKNOWN until play.')
    for name, row in stages.items():
        amounts = '/'.join(f'{float(x):.3f}' for x in row)
        percent = '/'.join(f'{float(x / ref * 100):.1f}%' for x in row)
        emit(f'  {name:6}: {amounts} HP/s ({percent})')
    emit('  Fixture assumptions: all Frost stages and Holy stages 1 and 2 have no direct damage credit; '
         'Blight 3 assumes full mutation-only mark coverage.')
    emit(f'  Holy 3: {float(holy_direct):.3f} HP/s against regulars; '
         f'{float(holy_pre_cap):.3f} HP/s before the cap when all targets qualify for Smite, '
         f'{float(holy_after_cap):.3f} HP/s after the sustained line cap.')
    chill = w('status_chill_slow_per_stack') * 100
    emit(f'  Utility numbers: Frost {chill * breath[3]}% / {chill * horns[3]}% slow and '
         f'{float(freeze_s):g}s base Freeze; Holy {float(w("mutation_heal_cap_per_s")):g}HP/s capped, '
         f'{wings[4] * 2} small targets across two pushes of {float(wings[3]):g}L each.')
    dc, window = map(w, ('mutation_damage_cap', 'mutation_damage_window_s'))
    single_f, single = mutation_budget(F(100), (shares[2],), dc)
    all_f, stack = mutation_budget(F(100), (shares[2],) * 6, dc)
    assert single_f == 1 and single == (10,)
    assert all_f == F(5, 12) and stack == (F(25, 6),) * 6 and sum(stack) == 25
    for name in ('Steel', 'Fire', 'Storm', 'Blight'):
        scaled = stages[name][-1] * 100 / ref * all_f
        paid = min(stack[0], scaled)
        assert abs(paid - F(25, 6)) < F('0.002')
    # Prior damage at D=144 can leave less shared headroom after a drop to D=100.
    lines, total = [deque() for _ in stack], deque()
    gcap, lcap = dc * 100 * window, stack[0] * window
    old_line = lcap * F(144, 100)
    old_total = gcap * F(144, 100)
    for line in lines[:4]:
        assert paired_event(F(0), F(100), F(1000), old_line, old_total, line, total, window) == 60
    partial = paired_event(F(1), F(100), F(1000), lcap, gcap, lines[4], total, window)
    assert partial == 10 < lcap and sum(v for _, v in total) == gcap == 250
    assert list(lines[4]) == [(1, partial)]
    assert paired_event(F('9.99'), F(100), F(1000), lcap, gcap, lines[5], total, window) == 0
    assert not lines[5]
    assert paired_event(F(10), F(100), F(1000), lcap, gcap, lines[4], total, window) == lcap - partial
    assert list(lines[4]) == [(1, partial), (10, lcap - partial)]
    assert list(total) == list(lines[4])
    assert paired_event(F(11), F(100), F(1000), lcap, gcap, lines[4], total, window) == partial
    assert list(lines[4]) == list(total) == [(10, lcap - partial), (11, partial)]
    cc = w('mutation_cc_cap')
    assert cc == (F('0.30'), F('0.75'), F('1.0'), F('0.75'))
    assert cc[1] * F('0.5') == F('0.375') and w('control_push_cap_L') == 2
    assert min(w('elite_push_root_share'), F('0.25')) * cc[1] == F('0.1875')
    emit(f'  LR56 at 100 DPS: one stage-3 line allows {single[0]}HP/s; six stage-3 lines scale by {all_f}, '
         f'allowing {float(stack[0]):.4f}HP/s per line and {gcap}HP per rolling {window}s total.')
    emit(f'  Ledger arithmetic: after prior spending and a build DPS drop, a fresh line with {float(lcap):.2f}HP '
         f'room receives only {partial}HP; both ledgers record only paid HP and release matching expired entries.')
    emit(f'  CC settings: {cc[0] * 100}% slow, {float(cc[1]):g}L push in {cc[2]}s, {float(cc[3]):g}s Freeze.')
    emit('')

    mcap, kcap = w('mutation_heal_cap_per_s'), w('kill_heal_cap_per_s')
    mledger, kledger = deque(), deque()
    # Saturation fixture, not a model of any caller. Missing health never binds.
    used_m, used_k = F(0), F(0)
    for tick in range(1200):
        for _ in range(6):
            t = F(tick, 20)
            used_m += capped_event(t, w('mutation_holy_halo'), 200, mcap, mledger)
            used_k += capped_event(t, F('0.50'), 200, kcap, kledger)
    per_min = 60 * (mcap + kcap)
    assert used_m == 60 * mcap and used_k == 60 * kcap and used_m + used_k == per_min == 24
    (land, rider), (fight_medians, ratio) = min(medians().items(), key=lambda item: item[1][1])
    emit('LR89 arithmetic: synthetic saturating burst of six helper kills every 0.05s')
    emit(f'  Halo {float(used_m):.0f} + weapon {float(used_k):.0f} = {float(per_min):.0f} maximum HP in 60s.')
    emit(f'  Pooled model comparison: smallest reported ratio {float(ratio):.2f}x in land {land}, {rider} upgrades; '
         f'{min(fight_medians)} HP/min damage (rounded) versus the {per_min} HP/min cap.')
    emit('  Per caller UNKNOWN; first play test measures incoming damage and credited healing by caller. '
         'If waiting pays too well, lower both heal caps.')
    emit('')

    # Three disjoint catalogue pairs. Verify parent names against the actual recipe text.
    route = {'Unbroken Charge': (("Knight's Lance", 'Holy'), ('Iron Bulwark', 'Steel')),
             'The Wild Hunt': (('Storm Falcons', 'Storm'), ('Longbow', 'Frost')),
             'Comet Flail': (('Spiked Flail', 'Blight'), ('Fireball', 'Fire'))}
    for recipe, parents in route.items():
        recipe_row = re.search(fr'^\| {recipe} \| ([^|]+)', SYSTEMS, re.M)
        assert recipe_row and all(name in recipe_row[1] for name, _ in parents)
        assert all(re.search(fr'^\| \d+ \| {re.escape(name)} \| {element} \|', SYSTEMS, re.M) for name, element in parents)
    parents = {name for pair in route.values() for name, _ in pair}
    elements = {element for pair in route.values() for _, element in pair}
    assert len(parents) == len(elements) == w('achievement_all_lines_count') == 6
    rank_cap = find_setting('rank_cap', doc=BALANCE)
    assert rank_cap == 5, 'refresh the route fixture for a changed rank cap'
    ranks = rank_cap * len(parents)
    chest_fixture, starter = 7, 1
    transforms = len(route)
    rank_chests = chest_fixture - transforms
    needed_cards = ranks - starter - rank_chests
    kills_goal = re.search(r'`achievement_kill_total` \| ([\d,]+)', BUILD)[1].replace(',', '')
    kills_goal = int(kills_goal)
    assert kills_goal == 250_000
    earlier_kills = re.search(r'about ([\d,]+) to [\d,]+ kills in a 10 minute level', BALANCE)
    assert earlier_kills, 'missing the regular-clear kills range in BALANCE.md section 7'
    kills_fixture = int(earlier_kills[1].replace(',', ''))
    emit(f'Achievements: {len(parents)} distinct parents/lines in {transforms} catalogue recipes. '
         'Route is conditional on unlocks, legal picks and chest access; no reachability simulation.')
    emit(f'  Rank fixture with {chest_fixture} usable chests: {starter} starter + {needed_cards} weapon cards + '
         f'{rank_chests} chest ranks = {ranks} parent ranks, leaving {transforms} chests for transformations.')
    emit(f'  Scale fixture: {kills_goal:,} eligible kills / {kills_fixture:,} = '
         f'{float(F(kills_goal, kills_fixture)):.1f} equivalent clears. Denominator: BALANCE.md section 7, '
         'low end of the model median kills in a 10 minute clear; not a played run or a forecast.')
    emit('PASS: arithmetic and source-row checks only.')
    return '\n'.join(out) + '\n'


if __name__ == '__main__':
    result = run_check()
    if '--write-output' in sys.argv:
        (HERE / 'check_build_output.txt').write_text(result)
    print(result, end='')
