#!/usr/bin/env python3
"""Independent audit: source all authored values from Markdown, never import model code."""
from collections import Counter
from fractions import Fraction as F
from math import sqrt
from pathlib import Path
import re

out = Path(__file__).resolve().parents[3] / 'game-plan'
weapons, build, balance, catalogue, settings, feel = (
    (out / (name + '.md')).read_text() for name in (
        'BALANCE-weapons', 'BALANCE-build', 'BALANCE', 'GAME-PLAN-catalogue',
        'GAME-PLAN-settings', 'BALANCE-feel'))


def table(line):
    return [x.strip() for x in line.strip('|').split('|')]


def setting(doc, name):
    return F(re.search(rf'`{name}`\s*=\s*`?(\d+(?:\.\d+)?)', doc)[1])


def rows(name):
    chunk = re.search(rf'^## Weapon \d+\. {re.escape(name)}\n(.*?)(?=^## )', weapons, re.M | re.S)[1]
    return [table(line)[1:] for line in chunk.splitlines() if re.match(r'^\| (?:Rank [1-5]|Evolved) \|', line)][:6]


bleed = setting(build, 'status_bleed_dps_share')
max_stacks = int(setting(build, 'status_bleed_max_stacks'))
tick = setting(build, 'status_dot_tick_s')
rot = setting(build, 'status_rot_damage_taken')
return_share = F(re.search(r'`w_runestones_lone_return_total_share` (0\.\d+)', weapons)[1])
evo_targets = F(re.search(r'and (\d+\.\d+) times the targets \(`weapon_evolved_targets`\)', balance)[1])
ranks = [(0, 'r1'), (4, 'r5'), (5, 'EV')]
kinds = {'Greatsword': 'sweep', 'Longbow': 'single', 'Rune Stones': 'chain'}


def solo_sword(hp, period, duration, hits):
    return hp * (len(hits) / period + bleed * min(max_stacks, duration * len(hits) / period))


final_rules = 'at most one side cut in one attack' in weapons
print('DPS: budget one/crowd/positioned boss; recomputed baseline, crowd estimate, and positioned boss')
for name, kind in kinds.items():
    budget = table(re.search(rf'^\| {kind}(?: \([^|]+\))? \|[^\n]+', balance, re.M)[0])
    typical, boss_share = F(budget[7]), F(budget[10])
    for idx, label in ranks:
        vals = rows(name)[idx]
        damage, cd = map(F, vals[:2])
        b = F(budget[idx + 1])
        named_bonus = F(vals[7]) if name == 'Longbow' and idx == 5 else 0
        expected = (b, b * typical * (evo_targets if idx == 5 else 1), b * (1 + named_bonus) if final_rules else b * boss_share)
        if name == 'Greatsword':
            arc, radius, life = map(F, vals[2:5])
            overlap = setting(weapons, 'w_greatsword_overlap_deg')
            a0, r0 = map(F, rows(name)[0][2:4])
            hit_density = typical / (2 * a0 * r0**2)
            full = 360 if idx == 5 else 0
            total_hat = (2 * arc + full) * radius**2 * hit_density
            # Most foes are in one of the side cuts or the circle; integrate actual overlap.
            # Calibrate the side-union to the stated r1 3 distinct foes. Use average DoT per mask.
            target_density = typical / ((2 * a0 - overlap) * r0**2)
            masks = [(2 * arc - 2 * overlap, 1 + bool(full)), (overlap, 2 + bool(full))]
            if full:
                masks.append((360 - (2 * arc - overlap), 1))
            if final_rules:
                # Deduplicate the overlap while retaining a separate full-circle hit.
                total_hat = (2 * arc - overlap + full) * radius**2 * target_density
                masks[1] = (overlap, 1 + bool(full))
            crowd = damage * total_hat / cd + sum(damage * bleed * min(max_stacks, life * n / cd) * angle * radius**2 * target_density for angle, n in masks)
            results = (solo_sword(damage, cd, life, [0] * (1 + bool(full))), crowd,
                       solo_sword(damage, cd, life, [0] * ((1 if final_rules else 2) + bool(full))))
        elif name == 'Longbow':
            count, pierce = map(F, vals[2:4])
            per = damage * count / cd
            # Pierce states capacity, not an encounter distribution. Print the audit fixture
            # from budget baseline and script's separate 0.15-per-pierce scenario in report.
            crowd = f'{float(per):.3f}..{float(per * (1 + pierce)):.3f}'
            results = (per, crowd, per * (1 + (F(vals[7]) if idx == 5 else 0)))
        else:
            count, bounces = map(F, vals[2:4])
            per = damage * count / cd
            # All bounces hit new foes at the upper end. LR82 made each stone a strike.
            crowd = f'{float(per):.3f}..{float(per * (1 + bounces)):.3f}'
            ret = (per if final_rules else damage / cd) * return_share
            results = (per if final_rules else per + ret, crowd, per + ret)
        print(name, label, [round(float(x), 3) for x in expected],
              [x if isinstance(x, str) else round(float(x), 3) for x in results],
              'boss off%', round(100 * (float(results[2] / expected[2]) - 1), 2),
              'model boss', round(float(results[2] * boss_share), 3) if final_rules else 'old rule')


print('\nOpening hits and elapsed from first landed hit, not from spawning or cast')
life = F(rows('Greatsword')[0][4]); rot_life = setting(build, 'status_rot_s')
health = [re.search(rf'\| {label} \(`hp_[a-z]+`\) \| (\d+)', balance)[1] for label in ('Fodder', 'Light', 'Medium')]
lance, blade, flail, bow = (rows(name)[0] for name in ("Knight's Lance", 'Greatsword', 'Spiked Flail', 'Longbow'))


def elapsed(health, damage, period, offsets, status='none'):
    strikes = {i * period + j for i in range(60) for j in offsets}
    poll = sorted(strikes | {s + k * tick for s in strikes for k in range(1, int(life/tick)+1)})
    active = []
    count, taken = 0, 0
    rot_at = -rot_life * 2
    for t in poll:
        if status == 'bleed':
            taken += sum(damage * bleed * tick for s in active if 0 < t - s <= life and (t - s) % tick == 0)
            active = [s for s in active if t - s < life]
        if taken >= health:
            return count, float(t)
        if t in strikes:
            count += 1
            taken += damage * (1 + rot if status == 'rot' and t - rot_at < rot_life else 1)
            if status == 'rot':
                rot_at = t
            if status == 'bleed':
                active = (active + [t])[-max_stacks:]
        if taken >= health:
            return count, float(t)
    raise ValueError('fixture failed to kill')


for name, damage, period, offsets, status in (
    ('Greatsword one side', blade[0], blade[1], [0], 'bleed'),
    ('Greatsword overlap', blade[0], blade[1], [0] if final_rules else [0, F('.40') - F('.12')], 'bleed'),
    ('Lance jab', lance[0], lance[2], [0], 'none'),
    ('Lance couch', lance[1], lance[2], [0], 'none'),
    ('Flail', flail[0], flail[1], [0], 'rot'),
    ('Longbow', bow[0], bow[1], [0], 'none'),
):
    print(name, [elapsed(F(h), F(damage), F(period), offsets, status) for h in health])


print('\nControls and independent maximum healing')
root = setting(build, 'snare_root_s'); freeze = setting(build, 'status_freeze_s')
elite = setting(build, 'elite_push_root_share'); big = setting(build, 'boss_freeze_resistance')
for k, r in [('base', root), *((str(i+1), F(v[4])) for i, v in enumerate(rows('Iron Snares'))),
             ('Stormward', setting(weapons.replace('` |', '` ='), 'f_stormward_root_s'))]:
    print(k, 'regular root / elite root / giant+ no root, slow seconds', *(float(x) for x in (r, r * elite, r / 2)))
print('Freeze regular/Heavy, elite, giant+ soft or hard:', float(freeze), float(freeze * big), float(freeze * big))
limits = [F(re.search(rf'`{key}` \| (\d+\.\d+)', build)[1]) for key in ('mutation_heal_cap_per_s', 'kill_heal_cap_per_s')]
print('Per minute Halo/weapon/total:', *(float(60*x) for x in (*limits, sum(limits))))


print('\nStore gold from authored rows')
sub = catalogue.split('## Store and Outfitter')[1].split('## Stable')[0]
totals = Counter()
for line in sub.splitlines():
    if line.startswith('### '):
        key = line[4:]; totals[key] = 0
    elif re.match(r'^\| [a-z][a-z0-9_]* \|', line):
        price = table(line)[-1].replace(',', '')
        if price.isdigit():
            totals[key] += int(price)
print(dict(totals), 'total', sum(totals.values()), 'looks', sum(totals.values()) - totals['Weapons'])


def rgb(hex_):
    return [int(hex_[i:i+2], 16) for i in (0, 2, 4)]


def lum(rgb_):
    def linear(c):
        u = c / 255
        return u / 12.92 if u <= .04045 else ((u+.055) / 1.055) ** 2.4
    return sum(w * linear(c) for w, c in zip((.2126, .7152, .0722), rgb_))


def cr(a, b):
    lo, hi = sorted((lum(a), lum(b)))
    return (hi + .05) / (lo + .05)


print('\nContrast per palette Rim/Core/Fill opaque/Fill @25%/Fill @35%/Motion/Best Rim-Motion')
hexes = re.compile(r'#([0-9A-F]{6})')
palettes = {key: [rgb(h) for h in hexes.findall(re.search(rf'^\| `{key}` \([^\n]+', settings, re.M)[0])] for key in ('default', 'red_green', 'blue_yellow')}
for land, h in re.findall(r'^\| (LA[1-8])[^\n]+?#([0-9A-F]{6})', settings, re.M):
    ground = rgb(h)
    values = []
    for rim, core, fill, motion in palettes.values():
        composite = lambda a: [c*a + g*(1-a) for c, g in zip(fill, ground)]
        parts = [cr(ground, v) for v in (rim, core, fill, composite(.25), composite(.35), motion)]
        values.append('/'.join(f'{v:.2f}' for v in (*parts, max(parts[0], parts[-1]))))
    print(land, h, f'{lum(ground):.3f}', *values)


print('\nScale px/L, W*H=area')
sizes = [(int(w), int(h)) for w, h in re.findall(r'\(`(\d+)x(\d+)` @', feel)[:4]]
for area in (225, 324, 400):
    print(area, [(f'{w}x{h}', round(sqrt(w*h/area), 2)) for w, h in sizes])
