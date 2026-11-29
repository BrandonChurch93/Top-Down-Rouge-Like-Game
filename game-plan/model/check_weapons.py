#!/usr/bin/env python3
"""Check script for game-plan/BALANCE-weapons.md (weapon numbers writer, Nov 28, 2026).

Holds every weapon row (ranks 1 to 5 and the evolved form) and the six fusions, and recomputes:
  - damage per second on one target in reach (alone),
  - expected damage per second on the kind's typical crowd,
  - damage per second on a lone boss (LR78 lone returns for chains and bounces, D14 for kill effects),
each against the kind budget of BALANCE.md section 3 (blends weighted by share).
Flags: crowd or boss more than 10 percent off its budget, or one target more than 10 percent off
unless the weapon carries a stated give-back reason (GIVE_BACK below).
Then: the first minute (Greatsword rank 1), the minute 10 full build, and screen load.
Standard library only.  Run:  python3 check_weapons.py > check_weapons_output.txt
"""
import math
import sys

# ---------------- BALANCE.md section 3 (fixed) ----------------
KINDS = {  # per target r1, typical targets, boss share
    "single": (14.0, 1.2, 1.0), "line": (9.0, 2.5, 1.0), "sweep": (9.0, 3.0, 0.9),
    "burst": (6.0, 4.5, 0.8), "orbit": (5.0, 4.0, 0.6), "field": (3.0, 7.0, 1.0),
    "chain": (6.0, 4.0, 0.7)}
RANK_MULT = (1.0, 1.35, 1.75, 2.2, 2.7)
EVOLVED_MULT, EVOLVED_TARGETS = 4.5, 1.3
FUSION_SHARE = 0.75            # fusion_budget_share, agreed with the balance modeller
# ---------------- BALANCE-build.md status values (build numbers writer) ----------------
BLEED_K, BLEED_MAX = 0.04, 3   # status_bleed_dps_share per stack, status_bleed_max_stacks
BURN_K, BURN_S = 0.06, 3.0     # status_burn_dps_share, status_burn_s
SMITE = 0.12                   # status_smite_bonus
ROT, SHOCK = 0.08, 0.12        # status_rot_damage_taken, status_shock_bonus (amplifiers, not in budgets)
# ---------------- ENEMIES-bosses.md D14 (kill effects, crowd) and LEAD-RULINGS.md LR78 (lone returns) ----------------
# LR78: boss_chain_rehit_share is removed. On a lone target every unused jump or bounce returns to a
# target this cast already hit; all returns of one cast on one target add at most the weapon's
# lone_return_total_share of its first hit, split evenly across the returns.
LONE = {"Thunder Bell": 0.10, "Rune Stones": 0.03, "Blight Curse": 0.05, "Stormward Snares": 0.10}
PROC_EVERY = 0.04              # boss_kill_proc_every_share
BOSS_CROWD = 5                 # boss_crowd_count
TOL = 0.10

BLEND = {  # weapon: {kind: share}
    "Greatsword": {"sweep": 1}, "Knight's Lance": {"line": 1}, "Spiked Flail": {"orbit": 1},
    "Longbow": {"single": 1}, "Fireball": {"burst": 1}, "Cinder Hatchets": {"line": 1},
    "Pyre Nova": {"burst": .5, "field": .5}, "Frost Horn": {"sweep": 1}, "Rime Glaive": {"line": 1},
    "Iron Bulwark": {"burst": 1}, "Iron Snares": {"burst": 1}, "Thunder Bell": {"single": 1},
    "Rune Stones": {"chain": 1}, "Storm Falcons": {"single": 1}, "Censer": {"field": 1},
    "Saint's Ray": {"sweep": .5, "field": .5}, "Blight Curse": {"chain": 1}, "Plague Mire": {"field": 1}}


def budget(w, r):
    """r = 1..5 or 6 for evolved. Returns per target, crowd, boss DPS budgets."""
    m = EVOLVED_MULT if r == 6 else RANK_MULT[r - 1]
    t = EVOLVED_TARGETS if r == 6 else 1.0
    pt = cr = bo = 0.0
    for k, s in BLEND[w].items():
        p, tg, bs = KINDS[k]
        pt += s * p * m
        cr += s * p * m * tg * t
        bo += s * p * m * bs
    return pt, cr, bo


def bleed_stacks(interval, dur):
    return min(BLEED_MAX, dur / interval)


def burn_on(interval):
    return min(1.0, BURN_S / interval)

# Every row: the numbers the doc's tables print. Keys used by the evaluators.
R = {}

# 1 Greatsword: two cuts per attack (left side then right side), each an arc of `arc` degrees,
# radius `rad`. A foe on one side takes one cut per attack. Reference r1: 2 x 110 deg, 2.0 L, 3 targets.
R["Greatsword"] = [
    dict(d=9,  cd=1.10, arc=110, rad=2.0, bleed_s=3.0),
    dict(d=12, cd=1.10, arc=110, rad=2.0, bleed_s=3.0),
    dict(d=14, cd=1.05, arc=120, rad=2.0, bleed_s=3.5),
    dict(d=16, cd=0.90, arc=120, rad=2.0, bleed_s=3.5),
    dict(d=18, cd=0.85, arc=125, rad=2.0, bleed_s=4.0),
    dict(d=21, cd=1.15, arc=125, rad=2.0, bleed_s=4.0, circle=True),
]

def ev_greatsword(x):
    cuts_one = 2 if x.get("circle") else 1
    area = 2 * x["arc"] + (360 if x.get("circle") else 0)
    H = 3.0 * area / 220 * (x["rad"] / 2.0) ** 2          # target-hits per attack
    distinct = 3.0 * min(360, 2 * x["arc"] - 20 if not x.get("circle") else 360) / 200 * (x["rad"] / 2.0) ** 2
    st = bleed_stacks(x["cd"] / cuts_one, x["bleed_s"])
    dot = st * BLEED_K * x["d"]
    per = cuts_one * x["d"] / x["cd"] + dot
    crowd = H * x["d"] / x["cd"] + dot * distinct
    return per, crowd, per, dict(targets=H / cuts_one)   # LR82: one side cut per foe per attack; the evolved circle is its own hit

# 2 Knight's Lance: each attack is a Jab (lane jab_len x 0.6 L, pierce 1) or, when the knight has ridden
# within 25 deg of straight for couch_s, a Couched Thrust (lane couch_len x 0.6 L, pierces all).
# Couched share of attacks: waves exp(-couch_s/2.0), boss fights exp(-couch_s/1.0) (model assumption, UNKNOWN until play).
R["Knight's Lance"] = [
    dict(dj=10, dc=17, cd=1.50, couch_s=1.0, jab_len=2.2, couch_len=4.0, smite=False),
    dict(dj=13, dc=23, cd=1.50, couch_s=1.0, jab_len=2.2, couch_len=4.0, smite=False),
    dict(dj=15, dc=26, cd=1.40, couch_s=0.8, jab_len=2.2, couch_len=4.0, smite=True),
    dict(dj=18, dc=31, cd=1.35, couch_s=0.8, jab_len=2.4, couch_len=4.5, smite=True),
    dict(dj=24, dc=34, cd=1.30, couch_s=0.6, jab_len=2.4, couch_len=4.5, smite=True),
    dict(dj=30, dc=50, cd=1.20, couch_s=0.5, jab_len=2.6, couch_len=12.0, smite=True, burst=0.5, burst_r=1.2),
]

def ev_lance(x):
    u, ub = math.exp(-x["couch_s"] / 2.0), math.exp(-x["couch_s"] / 1.0)
    burst = x.get("burst", 0)
    # couched targets: 0.6 per L of lane in the first 4.5 L, 0.12 per L beyond at half damage (model assumption)
    ct = 0.6 * min(4.5, x["couch_len"]) + 0.5 * 0.12 * max(0, x["couch_len"] - 4.5)   # past 4.5 L: half damage, 0.12 foes per L
    ct_b = (x.get("burst_r", 0) ** 2 * math.pi * 0.25) if burst else 0
    jt = 1.6
    sm = 1 + SMITE if x["smite"] else 1
    per = ((1 - u) * x["dj"] + u * x["dc"]) / x["cd"]
    crowd = ((1 - u) * x["dj"] * jt + u * (x["dc"] * ct + burst * x["dc"] * ct_b)) / x["cd"]
    boss = ((1 - u) * x["dj"] + u * x["dc"] * sm) / x["cd"]   # LR82: same riding as one target; Smite on couched hits
    return per, crowd, boss, dict(couch_share_waves=u)

# 3 Spiked Flail: ball(s) on a chain of radius chain_L, one revolution every period_s; each foe hit
# once per pass (re-hit gate 0.5 s). Targets scale with the chain radius (band 1.18 L wide).
R["Spiked Flail"] = [
    dict(d=8,  period=1.60, chain=1.6, balls=1, rot_s=3.0),
    dict(d=9,  period=1.35, chain=1.6, balls=1, rot_s=3.0),
    dict(d=11, period=1.35, chain=1.8, balls=1, rot_s=3.5),
    dict(d=12, period=1.15, chain=1.8, balls=1, rot_s=3.5),
    dict(d=15, period=1.15, chain=1.8, balls=1, rot_s=4.0),
    dict(d=13, period=1.15, chain=2.1, balls=2, rot_s=4.0),
]

def ev_flail(x):
    per = x["balls"] * x["d"] / x["period"]
    H = 4.0 * x["chain"] / 1.6
    return per, per * H, per, dict(targets=H)

# 4 Longbow: n arrows, one each at the n nearest; spare arrows go to the nearest again.
# Each arrow finds 0.15 more foes per pierce point in a crowd.
R["Longbow"] = [
    dict(d=12, cd=0.85, n=1, pierce=1, speed=14, chill=1),
    dict(d=15, cd=0.85, n=1, pierce=2, speed=14, chill=1),
    dict(d=20, cd=0.85, n=1, pierce=2, speed=15, chill=1),
    dict(d=20, cd=0.65, n=1, pierce=2, speed=15, chill=1),
    dict(d=24, cd=0.65, n=1, pierce=2, speed=16, chill=2),
    dict(d=16, cd=0.80, n=3, pierce=4, speed=18, chill=0, freeze=True, boss_bonus=0.15),
]

def ev_longbow(x):
    per = x["n"] * x["d"] / x["cd"]
    crowd = x["n"] * x["d"] / x["cd"] * (1 + 0.15 * x["pierce"])
    boss = per * (1 + x.get("boss_bonus", 0))
    return per, crowd, boss, {}

# 5 Fireball: blast radius rb at the densest spot; Burn from rank 3; evolved: 5 blasts of 1.3 L,
# one at the spot and four 0.9 L from it (a foe at the spot is inside all five).
R["Fireball"] = [
    dict(d=10, cd=1.60, rb=1.20, push=0.6, burn=False),
    dict(d=12, cd=1.55, rb=1.25, push=0.6, burn=False),
    dict(d=15, cd=1.55, rb=1.25, push=0.7, burn=True),
    dict(d=15, cd=1.30, rb=1.25, push=0.7, burn=True),
    dict(d=19, cd=1.30, rb=1.25, push=0.8, burn=True),
    dict(d=7,  cd=1.35, rb=1.30, push=0.8, burn=True, cluster=5),
]
RHO_BURST = 4.5 / (math.pi * 1.2 ** 2)   # implied density at the densest spot, foes per L2

def ev_fireball(x):
    b = x.get("cluster", 1)
    dot = BURN_K * x["d"] * burn_on(x["cd"]) if x["burn"] else 0
    per = b * x["d"] / x["cd"] + dot
    H = b * RHO_BURST * math.pi * x["rb"] ** 2
    distinct = RHO_BURST * math.pi * (x["rb"] + (0.9 if b > 1 else 0)) ** 2
    crowd = H * x["d"] / x["cd"] + dot * distinct
    return per, crowd, per, dict(targets=H)

# 6 Cinder Hatchets: n hatchets in a fixed fan of fan_deg on the facing. Hits on one foe 3 L ahead:
# n x 15 / (fan + 15) (at least 1). Crowd: each hatchet finds a foe 0.75 of the time (0.80 evolved),
# +0.15 per pierce point. Evolved: each hatchet bursts at its last hit (0.4 x damage, 1 more foe).
R["Cinder Hatchets"] = [
    dict(d=9,  cd=1.00, n=3, fan=30, pierce=1, burn=False),
    dict(d=9,  cd=1.00, n=4, fan=30, pierce=1, burn=False),
    dict(d=11, cd=1.00, n=4, fan=30, pierce=1, burn=True),
    dict(d=11, cd=0.80, n=4, fan=30, pierce=1, burn=True),
    dict(d=12, cd=0.82, n=5, fan=32, pierce=1, burn=True),
    dict(d=14, cd=0.80, n=6, fan=40, pierce=1, burn=True, burst=0.4),
]

def ev_hatchets(x):
    h1 = max(1.0, x["n"] * 15 / (x["fan"] + 15))
    hr = 0.80 if x.get("burst") else 0.75
    H = x["n"] * hr * (1 + 0.15 * x["pierce"])
    b = x.get("burst", 0)
    dot = BURN_K * x["d"] * burn_on(x["cd"]) if x["burn"] else 0
    per = h1 * x["d"] * (1 + b) / x["cd"] + dot
    crowd = (H + x["n"] * hr * 1.0 * b) * x["d"] / x["cd"] + dot * min(H, 3.0)
    return per, crowd, per, dict(hits_one=h1)

# 7 Pyre Nova: ring grows from 0.5 L to rmax in 0.6 s, hits each foe once; evolved: two rings
# 0.5 s apart, the second leaves Burn. Targets scale with rmax squared (5.33 at 3.0 L).
R["Pyre Nova"] = [
    dict(d=14, cd=3.2, rmax=3.0, push=0.8),
    dict(d=18, cd=3.2, rmax=3.2, push=0.8),
    dict(d=24, cd=3.2, rmax=3.2, push=0.9),
    dict(d=25, cd=2.7, rmax=3.2, push=1.0),
    dict(d=31, cd=2.7, rmax=3.2, push=1.1),
    dict(d=26, cd=2.7, rmax=3.4, push=1.1, rings=2),
]

def ev_pyre(x):
    rings = x.get("rings", 1)
    dot = BURN_K * x["d"] * burn_on(x["cd"]) if rings == 2 else 0
    H = 16 / 3 * (x["rmax"] / 3.0) ** 2
    per = rings * x["d"] / x["cd"] + dot
    return per, rings * x["d"] / x["cd"] * H + dot * H, per, dict(targets=H)

# 8 Frost Horn: one gust per attack, a cone of length lc and angle ang on the facing; each foe in it
# takes one hit and `chill` stacks. Targets scale with cone area (3 at 3.0 L, 60 deg).
R["Frost Horn"] = [
    dict(d=18, cd=2.0, lc=3.0, ang=60, chill=1),
    dict(d=23, cd=2.0, lc=3.2, ang=60, chill=1),
    dict(d=30, cd=2.0, lc=3.2, ang=60, chill=1),
    dict(d=30, cd=1.6, lc=3.2, ang=60, chill=2),
    dict(d=37, cd=1.6, lc=3.2, ang=60, chill=2),
    dict(d=45, cd=1.2, lc=3.2, ang=80, chill=0, freeze=True),
]

def ev_horn(x):
    H = 3.0 * (x["ang"] / 60) * (x["lc"] / 3.0) ** 2
    per = x["d"] / x["cd"]
    return per, per * H, per, dict(targets=H)

# 9 Rime Glaive: thrown at the nearest, out `throw` L and back to the knight; hits each foe out and
# back. Distinct foes on the path: 2.5 x throw / 3.8. Evolved: a second glaive the opposite way,
# whose path holds half as many foes (PROPOSAL).
R["Rime Glaive"] = [
    dict(d=8,  cd=1.80, throw=3.8, speed=8.0, chill=False, n=1),
    dict(d=10, cd=1.70, throw=4.2, speed=8.0, chill=False, n=1),
    dict(d=13, cd=1.70, throw=4.2, speed=8.5, chill=True, n=1),
    dict(d=13, cd=1.35, throw=4.2, speed=9.0, chill=True, n=1),
    dict(d=16, cd=1.35, throw=4.2, speed=9.0, chill=True, n=1),
    dict(d=25, cd=1.30, throw=4.2, speed=9.5, chill=True, n=2, throw2=3.0),
]

def ev_glaive(x):
    D = 2.5 * x["throw"] / 3.8
    per = 2 * x["d"] / x["cd"]
    second = 0.5 * x.get("throw2", 0) / x["throw"] if x["n"] == 2 else 0
    crowd = 2 * D * (1 + second) * x["d"] / x["cd"]
    return per, crowd, per, dict(targets=D * (1 + second))

# 10 Iron Bulwark: a wave of radius rw every pulse_s; a block fires the wave at once and restarts
# the pulse clock. Expected extra from blocks while under pressure: x (1 + pulse x charges / (2 x recharge)).
R["Iron Bulwark"] = [
    dict(d=15, cd=3.0, rw=2.20, push=1.0, recharge=8.0, charges=1, bleed=False),
    dict(d=19, cd=3.0, rw=2.20, push=1.2, recharge=8.0, charges=1, bleed=False),
    dict(d=21, cd=2.6, rw=2.20, push=1.2, recharge=6.0, charges=1, bleed=False),
    dict(d=26, cd=2.6, rw=2.35, push=1.2, recharge=6.0, charges=1, bleed=False),
    dict(d=31, cd=2.6, rw=2.35, push=1.4, recharge=5.0, charges=1, bleed=False),
    dict(d=34, cd=2.2, rw=2.60, push=1.4, recharge=5.0, charges=2, bleed=True),
]

def ev_bulwark(x):
    f = 1 + x["cd"] * x["charges"] / (2 * x["recharge"])
    rate = f / x["cd"]
    H = 4.5 * (x["rw"] / 2.2) ** 2
    dot = bleed_stacks(1 / rate, 3.0) * BLEED_K * x["d"] if x["bleed"] else 0
    per = x["d"] * rate + dot
    return per, x["d"] * rate * H + dot * H, per, dict(no_block_per=x["d"] / x["cd"] + dot, targets=H)

# 11 Iron Snares: n snares per drop in a line behind the knight 0.9 L apart; a foe following the
# knight's track walks over all n. Each snap hits all foes within rs (4.5 at 1.2 L).
# Evolved Maw: 4 snares in a ring at 2.2 L, small jaws (0.6 L, 1.4 foes) that pull and bite 3 times.
R["Iron Snares"] = [
    dict(d=11, cd=2.0, n=1, rs=1.2, root=0.8, bleed_s=3.0),
    dict(d=14, cd=2.0, n=1, rs=1.2, root=1.0, bleed_s=3.0),
    dict(d=14, cd=2.9, n=2, rs=1.2, root=1.0, bleed_s=3.0),
    dict(d=17, cd=2.9, n=2, rs=1.2, root=1.0, bleed_s=3.5),
    dict(d=17, cd=3.5, n=3, rs=1.2, root=1.2, bleed_s=3.5),
    dict(d=24, cd=3.0, n=4, rs=0.6, root=1.2, bleed_s=4.0, maw=True, bites=3),
]

def ev_snares(x):
    if x.get("maw"):
        hits_one = x["bites"]
        H = x["n"] * x["bites"] * 1.4
        distinct = x["n"] * 1.4
    else:
        hits_one = x["n"]
        H = x["n"] * 4.5 * (x["rs"] / 1.2) ** 2
        distinct = 4.5 * (x["rs"] / 1.2) ** 2
    dot = bleed_stacks(x["cd"] / hits_one, x["bleed_s"]) * BLEED_K * x["d"]
    per = hits_one * x["d"] / x["cd"] + dot
    return per, H * x["d"] / x["cd"] + dot * distinct, per, dict(targets=H / hits_one)

# 12 Thunder Bell: n bolts per peal, one per foe outward from the knight; spare bolts strike the
# nearest again. Each bolt hits its foe plus 0.15 neighbours (0.35 L strike circle).
# Evolved: each bolt chains once to the next nearest within 2.5 L for 0.4 x damage.
R["Thunder Bell"] = [
    dict(d=10, cd=1.40, n=2, shock=False),
    dict(d=10, cd=1.60, n=3, shock=False),
    dict(d=13, cd=1.60, n=3, shock=True),
    dict(d=13, cd=1.30, n=3, shock=True),
    dict(d=13, cd=1.40, n=4, shock=True),
    dict(d=15, cd=1.30, n=5, shock=True, chain=0.4),
]

def ev_bell(x):
    c = x.get("chain", 0)
    per = x["n"] * x["d"] / x["cd"]
    crowd = x["n"] * (1.15 + c) * x["d"] / x["cd"]
    boss = per * (1 + LONE["Thunder Bell"]) if c else per   # LR78: the evolved jump returns to the boss
    return per, crowd, boss, {}

# 13 Rune Stones: n stones in a tight fan on the facing (0; +-6 deg; 0 and +-10 deg), each with b foe
# bounces, life 3.0 s in the 10 x 10 L bounce box. Crowd: each stone lands 0.9 x (1 + b) hits.
# Lone foe 3 L ahead: every stone of the cast meets it once. Lone boss (LR78): the bounces left return to it, all together lone_return_total_share of the first hit.
R["Rune Stones"] = [
    dict(d=8,  cd=1.30, n=1, b=3, speed=7.0, shock=False),
    dict(d=8,  cd=1.95, n=2, b=3, speed=7.0, shock=False),
    dict(d=11, cd=2.00, n=2, b=3, speed=7.0, shock=False),
    dict(d=11, cd=1.60, n=2, b=3, speed=7.5, shock=False),
    dict(d=12, cd=1.55, n=2, b=4, speed=7.5, shock=False),
    dict(d=14, cd=1.55, n=3, b=5, speed=8.0, shock=True),
]

def ev_stones(x):
    per = x["n"] * x["d"] / x["cd"]          # tight fan: every stone meets a lone foe 3 L ahead
    crowd = per * 0.9 * (1 + x["b"])
    boss = per * (1 + LONE["Rune Stones"])    # LR82: every stone meets a boss in reach; its unused bounces return
    return per, crowd, boss, {}

# 14 Storm Falcons: n falcons, each dives every dive_s at the Strongest; an ordinary foe takes at
# most 2 falcons unless it is the only target. Each dive hits its foe plus 0.2 neighbours.
# Evolved: each dive also calls a bolt of `bolt` x damage on 1.0 L round the target (3 foes).
R["Storm Falcons"] = [
    dict(d=20, cd=1.40, n=1, shock=False),
    dict(d=20, cd=2.10, n=2, shock=False),
    dict(d=20, cd=1.65, n=2, shock=True),
    dict(d=25, cd=1.65, n=2, shock=True),
    dict(d=25, cd=2.00, n=3, shock=True),
    dict(d=24, cd=2.00, n=4, shock=True, bolt=0.33),
]

def ev_falcons(x):
    b = x.get("bolt", 0)
    per = x["n"] * x["d"] * (1 + b) / x["cd"]
    crowd = x["n"] * x["d"] * (1.0 + (1.2 - 1.0 if not b else 0) + b * 3.0) / x["cd"]
    return per, crowd, per, {}

# 15 Censer: smoke circle of radius rc round the knight, a tick every tick_s on each foe inside.
# Targets scale with rc squared (7 at 1.4 L). Smite from rank 3 on ticks.
R["Censer"] = [
    dict(d=3, tick=1.00, rc=1.40, smite=False),
    dict(d=4, tick=1.00, rc=1.45, smite=False),
    dict(d=4, tick=0.80, rc=1.45, smite=True),
    dict(d=5, tick=0.80, rc=1.45, smite=True),
    dict(d=6, tick=0.80, rc=1.50, smite=True),
    dict(d=7, tick=0.55, rc=1.70, smite=True, heal=0.5),
]

def ev_censer(x):
    per = x["d"] / x["tick"]
    H = 7 * (x["rc"] / 1.4) ** 2
    return per, per * H, per * (1 + SMITE if x["smite"] else 1), dict(targets=H)

# 16 Saint's Ray: a beam lb long, 0.5 L wide, starts on the facing and turns a full circle
# clockwise in sweep_s, then rests; each foe within reach is hit once per pass. 4.0 targets at 4.0 L.
R["Saint's Ray"] = [
    dict(d=17, cd=2.8, sweep=1.6, lb=4.0, smite=False, beams=1),
    dict(d=22, cd=2.8, sweep=1.6, lb=4.2, smite=False, beams=1),
    dict(d=28, cd=2.8, sweep=1.6, lb=4.2, smite=True, beams=1),
    dict(d=30, cd=2.4, sweep=1.2, lb=4.2, smite=True, beams=1),
    dict(d=38, cd=2.4, sweep=1.2, lb=4.2, smite=True, beams=1),
    dict(d=28, cd=2.2, sweep=1.2, lb=4.7, smite=True, beams=2),
]

def ev_ray(x):
    per = x["beams"] * x["d"] / x["cd"]
    H = 4.0 * (x["lb"] / 4.0) ** 2
    sm = 1 + SMITE if x["smite"] else 1
    return per, per * H, per * sm, dict(targets=H)

# 17 Blight Curse: strikes the nearest within 7 L, then jumps j times, each to the next nearest
# within 2.5 L of the last; in a crowd each jump finds a foe 0.95 of the time (chain stops on a miss).
# Lone boss (LR78): the jumps left return to it, all together lone_return_total_share of the first strike. Evolved Pestilence: a cursed foe that
# dies bursts into a new curse of 2 jumps at 0.4 x damage (about 1 burst per cast in a crowd;
# on a lone boss a burst born from it counts as one of that cast's returns, inside the same share).
R["Blight Curse"] = [
    dict(d=10, cd=1.65, j=3, rot_s=3.0),
    dict(d=13, cd=1.60, j=3, rot_s=3.0),
    dict(d=16, cd=1.60, j=4, rot_s=3.5),
    dict(d=16, cd=1.25, j=4, rot_s=3.5),
    dict(d=19, cd=1.25, j=4, rot_s=4.0),
    dict(d=32, cd=1.20, j=4, rot_s=4.0, pest=0.4),
]

def ev_curse(x):
    p = 0.95
    t = sum(p ** k for k in range(x["j"] + 1))
    per = x["d"] / x["cd"]
    crowd = t * per
    pest = x.get("pest", 0)
    if pest:
        crowd += 1.0 * pest * x["d"] * sum(p ** k for k in range(3)) / x["cd"]
    boss = per * (1 + LONE["Blight Curse"])    # LR82: the first strike lands on a boss in reach; unused jumps return
    return per, crowd, boss, dict(targets=t)

# 18 Plague Mire: n pools of radius rp, each on the next densest spot within 6 L (spare pools open
# on the densest spot again and merge), life_s long, a tick every 0.5 s on each foe inside.
# Pool k holds 7 x (rp / 1.2)^2 x (1, 0.8, 0.65, 0.55) foes. Evolved: pools spread to rp + 0.5 over
# their life and touching pools join (+0.15 foes per pool).
R["Plague Mire"] = [
    dict(d=1.5, cd=3.0, n=1, rp=1.20, life=3.0),
    dict(d=2.0, cd=3.0, n=1, rp=1.20, life=3.0),
    dict(d=1.4, cd=3.0, n=2, rp=1.20, life=3.0),
    dict(d=1.6, cd=3.0, n=2, rp=1.25, life=3.5),
    dict(d=1.4, cd=3.0, n=3, rp=1.25, life=3.5),
    dict(d=1.6, cd=3.0, n=4, rp=1.40, life=4.0, spread=0.4),
]

def ev_mire(x):
    up = min(1.0, x["life"] / x["cd"])
    tick = 0.5
    shares = (1, 0.8, 0.65, 0.55, 0.5, 0.45, 0.4)
    rr = x["rp"] + x.get("spread", 0) / 2
    H = 7 * (rr / 1.2) ** 2 * sum(shares[: x["n"]])
    per = x["n"] * x["d"] / tick * up
    crowd = H * x["d"] / tick * up
    return per, crowd, per, dict(targets=H / x["n"])

EVAL = {"Greatsword": ev_greatsword, "Knight's Lance": ev_lance, "Spiked Flail": ev_flail,
        "Longbow": ev_longbow, "Fireball": ev_fireball, "Cinder Hatchets": ev_hatchets,
        "Pyre Nova": ev_pyre, "Frost Horn": ev_horn, "Rime Glaive": ev_glaive,
        "Iron Bulwark": ev_bulwark, "Iron Snares": ev_snares, "Thunder Bell": ev_bell,
        "Rune Stones": ev_stones, "Storm Falcons": ev_falcons, "Censer": ev_censer,
        "Saint's Ray": ev_ray, "Blight Curse": ev_curse, "Plague Mire": ev_mire}

# Stated give-backs: a one-target miss the doc explains (crowd and boss stay hard checks
# except where D14 is named).
GIVE_BACK = {}


D14_NAMED = set()   # LR78: no boss miss is excused any more

# ---------------- The six fusions ----------------
def parents_budget(a, b):
    pa, ca, ba = budget(a, 6)
    pb, cb, bb = budget(b, 6)
    return FUSION_SHARE * (pa + pb), FUSION_SHARE * (ca + cb), FUSION_SHARE * (ba + bb)

F = {
 # Lance + Bulwark: lance attacks as Sunderlance's jab/couch; each attack that hits sends a wave.
 "Unbroken Charge": (("Knight's Lance", "Iron Bulwark"),
    dict(dj=30, dc=42, cd=1.10, couch_s=0.5, couch_len=6.0, wave=18, rw=2.6, push=1.2,
         block_every=1.5, far_share=0.5)),
 # Bell + Snares: 3 snares behind; each snap calls a bolt on the spot that then jumps 3 times.
 "Stormward Snares": (("Thunder Bell", "Iron Snares"),
    dict(d_snap=14, d_bolt=34, cd=2.4, n=3, rs=1.2, root=1.2, jumps=2, jump_share=0.7, jump_L=2.5)),
 # Pyre + Horn: paired rings, ice then fire 0.6 s later; fire on a frozen foe shatters (x1.5).
 "Frostfire Maelstrom": (("Pyre Nova", "Frost Horn"),
    dict(d=48, cd=2.4, rmax=2.9, gap=0.6, shatter=1.5, shatter_share=0.4, push=0.8)),
 # Falcons + Longbow: 3 falcons dive the strongest and mark; arrows home on marked foes.
 "The Wild Hunt": (("Storm Falcons", "Longbow"),
    dict(n_f=3, d_f=26, cd_f=2.0, n_a=2, d_a=22, cd_a=0.70, pierce=3, mark_s=4.0, speed=16, chill=1,
         turn_deg_s=360)),
 # Censer + Ray: tight smoke circle plus a six-point star of beams fixed to the facing.
 "Cathedral of Dawn": (("Censer", "Saint's Ray"),
    dict(d_s=6, tick=0.25, rs=1.2, beams=6, lb=4.5, d_b=12, cd_b=1.0, beam_lone_share=0.3, beam_w=0.5, beam_step_deg=60)),
 # Flail + Fireball: one burning comet on the chain; every full circle hurls a fireball at the densest.
 "Comet Flail": (("Spiked Flail", "Fireball"),
    dict(d_c=16, d_f=18, period=1.0, chain=2.1, rb=1.3, push=0.8, ball_r=0.5)),
}

def ev_fusion(name, x):
    if name == "Unbroken Charge":
        u, ub = math.exp(-x["couch_s"] / 2.0), math.exp(-x["couch_s"] / 1.0)
        ct = 0.6 * 4.5 + 0.5 * 0.12 * (x["couch_len"] - 4.5)
        wave_t = 4.5 * (x["rw"] / 2.2) ** 2
        lone_wave = (1 - u) * 1.0 + u * 0.6          # a couched hit may land beyond the wave
        per = ((1 - u) * x["dj"] + u * x["dc"]) / x["cd"] + x["wave"] / x["cd"] * lone_wave
        crowd = ((1 - u) * x["dj"] * 1.6 + u * x["dc"] * ct) / x["cd"] + x["wave"] / x["cd"] * wave_t
        boss = per + u * x["dc"] * SMITE / x["cd"]   # LR82: as one target, plus Smite on couched hits
        return per, crowd, boss
    if name == "Stormward Snares":
        jt = sum(0.95 ** k for k in range(1, x["jumps"] + 1))
        dot = BLEED_MAX * BLEED_K * x["d_snap"]
        per = x["n"] * (x["d_snap"] + x["d_bolt"]) / x["cd"] + dot
        crowd = x["n"] * (4.5 * x["d_snap"] + x["d_bolt"] * (1.15 + jt * x["jump_share"])) / x["cd"] + dot * 4.5
        boss = x["n"] * (x["d_snap"] + x["d_bolt"] * (1 + LONE["Stormward Snares"])) / x["cd"] + dot
        return per, crowd, boss
    if name == "Frostfire Maelstrom":
        H = 16 / 3 * (x["rmax"] / 3.0) ** 2
        sh = 1 + (x["shatter"] - 1) * x["shatter_share"]
        dot = BURN_K * x["d"] * burn_on(x["cd"])
        per = (x["d"] + x["d"] * sh) / x["cd"] + dot
        crowd = (x["d"] + x["d"] * sh) / x["cd"] * H + dot * H
        boss = 2 * x["d"] / x["cd"] + dot   # no shatter on a boss
        return per, crowd, boss
    if name == "The Wild Hunt":
        fal = x["n_f"] * x["d_f"] / x["cd_f"]
        arr = x["n_a"] * x["d_a"] / x["cd_a"]
        per = fal + arr
        crowd = fal * 1.2 + arr * (1 + 0.15 * x["pierce"])
        return per, crowd, per
    if name == "Cathedral of Dawn":
        smoke = x["d_s"] / x["tick"]
        H = 7 * (x["rs"] / 1.4) ** 2
        beam = x["d_b"] / x["cd_b"]
        per = smoke + beam * x["beam_lone_share"]
        crowd = smoke * H + beam * x["beams"] * 1.2
        boss = per * (1 + SMITE)
        return per, crowd, boss
    if name == "Comet Flail":
        dot = BURN_K * x["d_f"]
        per = (x["d_c"] + x["d_f"]) / x["period"] + dot
        H = 4.0 * x["chain"] / 1.6 * 1.25
        crowd = x["d_c"] / x["period"] * H + x["d_f"] / x["period"] * RHO_BURST * math.pi * x["rb"] ** 2 + dot * 8
        boss = per
        return per, crowd, boss


FAILED = []
FUSION_BONUS = {"Unbroken Charge": SMITE, "Cathedral of Dawn": SMITE}


def boss_bonus(w, x):
    """Named boss bonus (LR82): Smite (elites, giants, bosses, lords only) and the evolved Longbow's big-target bonus."""
    if w == "Knight's Lance":   # Smite on couched hits only: the bonus is the share it adds
        per, _, boss, _ = EVAL[w](x)
        return boss / per - 1
    if x.get("smite"):
        return SMITE
    return x.get("boss_bonus", 0.0)


def bon_name(w, x):
    if x.get("smite"):
        return "Smite"
    return "big-target bonus" if x.get("boss_bonus") else "none"


def pct(a, b):
    return (a / b - 1) * 100


def first_minute():
    """Fixture: land 1 level 1, one foe standing in reach, each starter at rank 1 alone. The clock starts at
    first contact (the first hit lands at 0). Whole thousandths of a second. One landed hit per cooldown.
    Bleed: each stack has its own expiry (bleed_s after it was put on), at most 3, a new stack past 3
    replaces the oldest; Bleed ticks every 0.25 s from the first stack. Rot lasts 3.0 s from the last hit."""
    out = []
    starters = {
        "Greatsword r1": dict(d=9, cd=1.10, dot="bleed", bleed_s=3.0),
        "Knight's Lance r1 jab": dict(d=10, cd=1.50, dot=None),
        "Knight's Lance r1 couched": dict(d=17, cd=1.50, dot=None),
        "Spiked Flail r1": dict(d=8, cd=1.60, dot="rot"),
        "Longbow r1": dict(d=12, cd=0.85, dot=None),
    }
    for name, x in starters.items():
        row = [name]
        cd_ms = round(x["cd"] * 1000)
        for hp in (8, 20, 45):
            dmg, hits, stacks, rot_until, first_bleed = 0.0, 0, [], -1, None
            t = 0
            while t <= 30000:
                if t % cd_ms == 0:
                    m = 1 + ROT if (x["dot"] == "rot" and t <= rot_until) else 1
                    dmg += x["d"] * m
                    hits += 1
                    if x["dot"] == "bleed":
                        stacks = sorted(stacks + [t + round(x["bleed_s"] * 1000)])[-BLEED_MAX:]
                        if first_bleed is None:
                            first_bleed = t
                    if x["dot"] == "rot":
                        rot_until = t + 3000
                    if dmg >= hp - 1e-9:
                        break
                if x["dot"] == "bleed" and first_bleed is not None and t > first_bleed and (t - first_bleed) % 250 == 0:
                    stacks = [e for e in stacks if e >= t]
                    dmg += len(stacks) * BLEED_K * x["d"] * 0.25
                    if dmg >= hp - 1e-9:
                        break
                t += 1
            row.append((hits, t / 1000))
        out.append(row)
    return out


def minute_ten(results):
    """Full build of BALANCE.md section 3 with this file's rows: Greatsword and Lance evolved,
    Flail, Longbow, Fireball, Rune Stones at rank 5 (the model's pool order: sweep, line, orbit,
    single, burst, chain). Relics at rank 5: damage +0.40, haste +0.30, area +0.40; mutation share
    capped at 0.25; 150 alive so the model's reach cap is 7.5 targets per weapon."""
    build = [("Greatsword", 6), ("Knight's Lance", 6), ("Spiked Flail", 5), ("Longbow", 5),
             ("Fireball", 5), ("Rune Stones", 5)]
    off = 1.40 * 1.30
    mut = 1.25
    area, cap = 1.40, 7.5
    rows, cr_t, bo_t, bo_t_nod14 = [], 0, 0, 0
    for w, r in build:
        per, crowd, boss = results[(w, r)]
        ratio = crowd / per
        c = per * min(ratio * area, cap) * off * mut
        b = boss * off * mut
        rows.append((w, "evolved" if r == 6 else f"r{r}", round(c), round(b)))
        cr_t += c
        bo_t += b
    bo_nod = bo_t
    return rows, cr_t, bo_t, bo_nod


# Screen load ESTIMATES typed in by hand (not computed from the rows) at the largest: evolved row, Quiver +3 where eligible, Area at area_mult_cap 1.65,
# Duration at weapon_duration_mult_cap 1.50. bodies = moving or standing weapon objects at once.
SCREEN = [
 # weapon, what counts, bodies at largest, cap setting (or None), largest size
 ("Greatsword", "cut arcs (live 0.15 s, 0.15 s, then the circle 0.25 s)", 3, None, "radius 3.30 L"),
 ("Knight's Lance", "lance lane + end burst", 2, None, "lane 12.0 L, burst 1.98 L"),
 ("Spiked Flail", "balls (Quiver ignored)", 2, None, "chain 3.47 L"),
 ("Longbow", "arrows in flight (6 per volley, up to 0.44 s flight to 8 L at 18 L/s)", 6, None, "arrow 0.6 L"),
 ("Fireball", "blasts per cast (5 + 3 child blasts) + 1 ball in flight", 9, None, "blast 2.15 L"),
 ("Cinder Hatchets", "hatchets in flight (9, 0.6 s) + bursts", 12, None, "hatchet 0.40 L"),
 ("Pyre Nova", "rings", 2, None, "ring 5.0 L (Area capped at 5.0 L)"),
 ("Frost Horn", "cone gust", 1, None, "cone 5.28 L"),
 ("Rime Glaive", "glaives (2 + 3)", 5, None, "glaive 0.58 L"),
 ("Iron Bulwark", "waves", 2, None, "wave 4.29 L"),
 ("Iron Snares", "armed Maw snares (4 per drop, 9.0 s life, 3.0 s drops)", 12, "w_snares_max_alive", "snare 0.99 L"),
 ("Thunder Bell", "bolts (5 + 3, live 0.10 s) and their chain jumps 0.08 s later, which overlap the bolts", 16, None, "strike 0.58 L"),
 ("Rune Stones", "stones (6 per cast x 4.5 s life / 1.55 s = 18)", 12, "w_runestones_max_alive", "stone 0.41 L"),
 ("Storm Falcons", "eagles (4 + 3) + bolts", 10, None, "bolt 1.65 L"),
 ("Censer", "smoke circle", 1, None, "circle 2.81 L"),
 ("Saint's Ray", "beams", 2, None, "beam 5.87 L (radial cap)"),
 ("Blight Curse", "curse threads and bursts", 6, "w_curse_max_threads", "thread 2.5 L jumps"),
 ("Plague Mire", "pools (4 per cast x 6.0 s / 3.0 s = 8)", 8, "w_mire_max_pools", "pool 2.97 L"),
]


def main():
    names = ["r1", "r2", "r3", "r4", "r5", "evolved"]
    flags, d14 = [], []
    print("Per weapon: DPS from the rows against the kind budget. Boss in reach (LR82): every cast lands on a boss")
    print("that stays in reach, LR78 returns counted, checked against the ONE-TARGET budget (plus a named bonus).")
    print("Boss in the model = boss in reach x the kind's boss share (BALANCE.md section 3): a model assumption, not checked.")
    print("| Weapon | Rank | One target | Budget | Off % | Crowd | Budget | Off % | Boss in reach | Limit | Off % | Named bonus | Boss in the model |")
    print("|---|---|---|---|---|---|---|---|---|---|---|---|---|")
    results = {}
    for w, rows in R.items():
        for i, x in enumerate(rows):
            per, crowd, boss, info = EVAL[w](x)
            bp, bc, bb = budget(w, i + 1)
            bon = boss_bonus(w, x)
            lim = bp * (1 + bon)
            model = boss * bb / bp
            results[(w, i + 1)] = (per, crowd, model)
            op, oc, ob = pct(per, bp), pct(crowd, bc), pct(boss, lim)
            mark = []
            if abs(op) > TOL * 100 and w not in GIVE_BACK: mark.append("one")
            if abs(oc) > TOL * 100: mark.append("crowd")
            if abs(ob) > TOL * 100: mark.append("boss")
            if mark:
                flags.append((w, names[i], mark, round(op), round(oc), round(ob)))
            print(f"| {w} | {names[i]} | {per:.1f} | {bp:.1f} | {op:+.0f} | {crowd:.1f} | {bc:.1f} | {oc:+.0f} | "
                  f"{boss:.1f} | {lim:.1f} | {ob:+.0f} | {bon_name(w, x)} | {model:.1f} |")
    print()
    print("Rows outside 10 percent (must be empty):", flags if flags else "none")
    print("Lone returns (LR78), lone_return_total_share per first strike:",
          ", ".join(f"{k} {v}" for k, v in LONE.items()))
    print()
    print("Fusions (budget = fusion_budget_share 0.75 x sum of both parents' evolved budgets)")
    print("| Fusion | One target | Budget | Off % | Crowd | Budget | Off % | Boss in reach | Limit | Off % | Named bonus | Boss in the model |")
    print("|---|---|---|---|---|---|---|---|---|---|---|---|")
    fflags = []
    for name, (par, x) in F.items():
        per, crowd, boss = ev_fusion(name, x)
        bp, bc, bb = parents_budget(*par)
        bon = (boss / per - 1) if name == "Unbroken Charge" else FUSION_BONUS.get(name, 0.0)
        lim = bp * (1 + bon)
        o = (pct(per, bp), pct(crowd, bc), pct(boss, lim))
        if any(abs(v) > TOL * 100 for v in o): fflags.append((name, [round(v) for v in o]))
        print(f"| {name} | {per:.1f} | {bp:.1f} | {o[0]:+.0f} | {crowd:.1f} | {bc:.1f} | {o[1]:+.0f} | "
              f"{boss:.1f} | {lim:.1f} | {o[2]:+.0f} | {'Smite' if bon else 'none'} | {boss * bb / bp:.1f} |")
    print("Fusion rows outside 10 percent (must be empty):", fflags if fflags else "none")
    FAILED.extend(flags + fflags)
    print()
    print("First minute fixture, land 1 level 1, one foe in reach, each starter at rank 1 alone (hits to kill, seconds from first contact)")
    print("| Starter | Fodder 8 | Light 20 | Medium 45 |")
    print("|---|---|---|---|")
    for row in first_minute():
        print(f"| {row[0]} | " + " | ".join(f"{h} hits, {t:.2f} s" for h, t in row[1:]) + " |")
    print("Opening crowd: not tested here (first-minute enemy spacing is a model assumption, UNKNOWN until play).")
    print()
    rows, cr, bo, bo_nod = minute_ten(results)
    print("Minute 10 kind-model comparison (not a build simulation): rows x hand-typed relic and mutation rates")
    print("| Weapon | Rank | Crowd DPS | Boss DPS |")
    print("|---|---|---|---|")
    for w, r, c, b in rows:
        print(f"| {w} | {r} | {c} | {b} |")
    print(f"Total crowd {cr:.0f} vs 1,677 in BALANCE.md section 3 ({pct(cr, 1677):+.1f} %); "
          f"boss {bo:.0f} vs 335 ({pct(bo, 335):+.1f} %).")
    print("Separate amplifier line (not in budgets): Rot +8 % from the Flail on every foe it touched, "
          "Shock +12 % on the next hit after a Shock: at most x1.08 x 1.12 = x1.21 on a struck foe.")
    print()
    print("Screen load ESTIMATES at the largest (typed in by hand, not computed from the rows)")
    print("| Weapon | What counts | Most bodies | Cap setting | Largest size |")
    print("|---|---|---|---|---|")
    for w, what, n, capn, size in SCREEN:
        print(f"| {w} | {what} | {n} | {capn or 'none needed'} | {size} |")
    print(f"Sum of the six largest estimates: {sum(sorted(n for _, _, n, _, _ in SCREEN)[-6:])} weapon bodies (estimate).")
    return results


if __name__ == "__main__":
    main()
    if FAILED:
        print("FAILED:", FAILED)
        sys.exit(1)
