#!/usr/bin/env python3
"""Dusk Knight balance model (planning only).

Written by Project Planner's balance helper, Nov 28, 2026, Mountain Time.
Plain Python 3, standard library only. Run:  python3 balance_model.py

What it is: a one-second-step simulation of one rider in one level, run many
times with different random seeds. It counts the health of enemies spawned
against the damage the rider's build deals, the damage the rider takes for a
stated share of attacks dodged, experience and level by minute, the time to
kill each boss and the gold earned. It is a check on the arithmetic of
BALANCE.md, not a stand-in for play. Every number below is a starting value
(a named setting) for a play review.

CORRECTED COPY, Dec 2, 2026, Mountain Time, by Rougelite manager (the chat the
kit calls Project Planner). The plan's file game-plan/model/balance_model.py is
unchanged; this copy differs from it in two places, each marked CORRECTION:
1. A giant's health is the Boss class at its place times GIANT_HP_SHARE
   (BALANCE.md, section 4, Variants; section 11, giant_hp_share). The plan's
   file played every giant at the full Boss class. Which fights are giants is
   read from ENEMIES-bosses.md, section 5 (GIANT_FIGHTS below).
2. A gold runner is the land's Plunderer. It runs only in a land whose roster
   has one, and from the level that teaches it (ENEMIES-rosters.md;
   ENEMIES-behaviours.md, First meetings in the ten levels of each land). The
   plan's file paid the runner's purse in every land on every level.
No setting of the game is changed. Run:  python3 balance_model_corrected.py
"""

import collections
import math
import random
import statistics as st

# ---------------------------------------------------------------------------
# SETTINGS. Every name here matches the settings table in BALANCE.md.
# ---------------------------------------------------------------------------
S = dict(
    # Level shape (spine)
    LEVEL_LENGTH_S=600, LORD_LEVEL_LENGTH_S=900,
    # Knight
    KNIGHT_HEALTH=100, SAFETY_TIME_S=0.5, BASE_PICKUP_SHARE=0.85,
    # Damage classes as share of starting health (spine)
    GRAZE=5, HIT=10, HEAVY=20, CRUSHING=35,
    ARMOUR_FLOOR_SHARE=0.5,          # an attack never does less than half of itself
    # Health classes, land 1 level 1, start of level
    HP_FODDER=8, HP_LIGHT=20, HP_MEDIUM=45, HP_HEAVY=110,
    HP_ELITE=650, HP_BOSS=2200, HP_LORD=20000,
    LORD_LAND_STEP=0.0,  # extra lord health per land on top of the shared scaling
    BOSS_SLOT_MULT=(1.0, 1.5, 2.1),  # first, second, last boss of a level
    LAST_BOSS_HP_MULT_L12=1.35,  # LR88: extra health of the last boss of levels 1 and 2 (two-boss levels)
    GIANT_HP_SHARE=0.8,          # CORRECTION 1: giant_hp_share, a giant's health as a share of the Boss class
    STRONG_BOSS_MULT=1.25,           # stronger boss form, level 5 on
    LORD_PHASES=3,                   # LR41: three phases (the model plays them as one health bar)
    # LR44: extra damage taken while open; 0 = none. Model: the share of fight time that is open.
    OPEN_BONUS_BOSS=0.50, OPEN_BONUS_GIANT=0.50, OPEN_BONUS_LORD=0.50,
    OPEN_TIME_SHARE_BOSS=0.18,
    # LR40 lords file: share of each phase's repeat loop that is open, averaged over the three phases
    OPEN_TIME_SHARE_LORD=(0.133, 0.110, 0.109, 0.088, 0.089, 0.078, 0.087, 0.074),
    # LR40 lords file: target lord kill time from the entrance, seconds, per land
    LORD_KILL_TARGET_S=(130, 135, 130, 155, 145, 160, 150, 180),
    SKIP_REVIVE_GOLD=15000,          # no-Revive check: gold the skip rider puts into ranks instead (the Revive's price)
    LORD_NO_DAMAGE_S=7,              # 3 s entrance plus two 2 s phase gate breaks: no damage either way
    LORD_HP_LAND_MULT=(1.096, 1.108, 1.0, 1.068, 1.102, 1.142, 1.023, 1.191),  # calibrated to the kill targets; land 1 raised for LR58 (cheap first ranks)
    BOSS_SCALING_SHARE=0.60,         # bosses, giants and lords take this share of the level and land health growth
    # Experience per kill
    XP_FODDER=1, XP_LIGHT=2, XP_MEDIUM=4, XP_HEAVY=8, XP_ELITE=30,
    # LR1: helpers give nothing; a boss fight pays once, in gems, this many of the rider's current levels
    BOSS_PAYOUT_LEVELS=1.5, LAST_BOSS_PAYOUT_LEVELS=1.0, LORD_PAYOUT_LEVELS=1.0,
    # Experience curve: need(n) = XP_FIRST + XP_STEP*(n-1) + floor(XP_CURVE*(n-1)^2)
    XP_FIRST=8, XP_STEP=10, XP_CURVE=0.6,
    # Scaling
    HP_CLOCK_GROWTH=0.70,            # inside a level: enemies end the clock this much tougher than they start
    LEVEL_HP_STEP=0.09,              # per level 1..10 inside a land
    LAND_HP_STEP=0.15,               # per land 1..8
    LEVEL_DMG_STEP=0.03, LAND_DMG_STEP=0.07,
    LEVEL_COUNT_STEP=0.02, LAND_COUNT_STEP=0.03,
    # Spawn director (computer cap; phone and iPad convert excess to toughness)
    ALIVE_MIN_START=15, ALIVE_MIN_END=130, LORD_ALIVE_MIN_END=140,
    FLOW_START_PER_MIN=40, FLOW_END_PER_MIN=200, LORD_FLOW_END_PER_MIN=210,
    PRE_BOSS_RAMP_S=45, PRE_BOSS_RAMP=1.2, POST_BOSS_DIP_S=30, POST_BOSS_DIP=0.6,
    TOPUP_SHARE=0.25,                # share of the shortfall below the minimum refilled per second
    REACH_SHARE_PER_S=0.20,          # share of alive enemies that can reach the rider's weapons each second
    CAP_PHONE=150, CAP_IPAD=220, CAP_COMPUTER=300,
    # Pressure: how often enemies try to hurt the rider
    CONTACT_RATE=0.0016,             # attempts per alive enemy per second
    CROWD_REF=180,                   # crowding term: attempts * (1 + alive/CROWD_REF)
    SPECIAL_RATE=0.0030,             # telegraphed attacks per special enemy per second
    BOSS_ATTACK_EVERY_S=3.0, LORD_ATTACK_EVERY_S=3.2,
    # LR64: the rest between boss attacks steps evenly from 0.80 s (land 1) to 0.55 s (land 8); the cycle shortens by the same
    BOSS_REST_BY_LAND_S=(0.80, 0.764, 0.729, 0.693, 0.657, 0.621, 0.586, 0.55),
    LORD_ATTACK_EVERY_S_LAND8=2.85,  # LR40: lords quicken in even steps from land 1 to land 8
    # LR42: extra damage taken from regular enemies because of the land rule, share per land 1..8
    # (half of it on levels 1 to 3, where the rule is taught one role at a time)
    LAND_RULE_DAMAGE_SHARE=(0.0, 0.03, 0.06, 0.03, 0.06, 0.06, 0.03, 0.04),
    # Lands 4 to 8 are tuned for a rider who owns the Revive (LR21, lead's ruling)
    # Revive-era tuning of lands 4 to 8 (LR21): one value per land, lands 1 to 3 stay 1.0.
    WAVE_DMG_LAND_MULT=(1, 1, 1, 1.15, 1.18, 1.18, 1.20, 1.18),   # wave enemy damage, levels 1 to 9
    CROWD_LAND_MULT=(1, 1, 1, 1.08, 1.09, 1.09, 1.10, 1.09),  # crowd minimum and flow, levels 1 to 9
    BOSS_HIT_LAND_MULT=(1, 1, 1, 1.50, 1.55, 1.55, 1.60, 1.50),   # middle and last boss hits, levels 1 to 9
    LORD_WAVE_DMG_LAND_MULT=(1, 1, 1, 1.05, 1.06, 1.08, 1.08, 1.08),  # wave enemy damage, lord level
    LORD_CROWD_LAND_MULT=(1, 1, 1, 1.0, 1.0, 1.0, 1.0, 1.0),     # crowd, lord level
    LORD_HIT_LAND_MULT=(1.08, 1, 1, 1.30, 1.22, 1.17, 1.30, 1.04),       # lord attacks and lord-level middle bosses
    # Dodging (the same for all three test riders)
    DODGE_CONTACT=0.80, DODGE_TELL=0.85, DODGE_BOSS=0.86, DODGE_LORD=0.88,
    # Healing on the field
    FOOD_EVERY_S=70, FOOD_HEAL=30,
    # Weapons: (damage per second to one target at rank 1, typical targets, boss share)
    RANK_MULT=(1.0, 1.35, 1.75, 2.2, 2.7), EVOLVED_MULT=4.5, EVOLVED_TARGETS=1.3,
    DENSITY_PER_ENEMY=0.05,          # targets reachable per alive enemy
    CROWD_EFF=0.70, BOSS_EFF=0.80, ELITE_EFF=0.55,
    MUTATION_HEAL_CAP_PER_S=0.25,    # all mutation healing, health per second (systems file caps; LR48)
    KILL_HEAL_CAP_PER_S=0.15,       # weapon healing per kill (Thurible of Judgement), health per second (LR48)
    MUT_STAGE_SHARE=(0.0, 0.03, 0.06, 0.10), MUTATION_DAMAGE_CAP=0.25,  # mutation_damage_cap
    # Relics, per rank
    RELIC_DAMAGE=0.08, RELIC_HASTE=0.06, RELIC_AREA=0.08, RELIC_HEALTH=0.10,
    RELIC_ARMOUR=1, RELIC_MEND=0.1, RELIC_MAGNET=0.03, RELIC_GROWTH=0.05,
    # Chests
    CHEST_ODDS=((1, 0.80), (3, 0.17), (5, 0.03)),
    # Gold, land 1 (multiplied by land gold factor)
    COIN=1, POUCH=10, PURSE=50, GOLD_CARRIER_SHARE=0.02,   # 1 regular in 50 carries a coin (marked by a glint)
    BREAKABLE_EVERY_S=25, BREAKABLE_AVG_GOLD=3,
    LOOT_RUNNER_TIMES_10MIN=(135, 480), LOOT_RUNNER_TIMES_15MIN=(180, 510, 675), LOOT_CATCH_SHARE=0.7,
    GOLD_RUNNER_LANDS=(1, 2, 3, 7), GOLD_RUNNER_FROM_LEVEL=6,   # CORRECTION 2: the lands with a Plunderer, and its first level
    BOSS_GOLD_PILE=40,
    CHEST_GOLD=(60, 150, 250), QUARTER_BONUS=25, CLEAR_BONUS=150,
    FIRST_CLEAR_BONUS=200, LORD_CLEAR_BONUS=300, LORD_FIRST_CLEAR_BONUS=400,
    DEFEAT_KEEP=0.75, DEFEAT_FLOOR=10, LAND_GOLD_STEP=0.25,
    # Permanent upgrades: per rank
    UP_DAMAGE=0.08, UP_HEALTH=0.10, UP_ARMOUR=0.6, UP_HEALING=0.1, UP_ATTACK_SPEED=0.03,
    UP_AREA=0.05, UP_MOUNT_SPEED=0.03, UP_PICKUP=0.10, UP_XP=0.04, UP_GOLD=0.06,
    REVIVE_HEALTH=0.5, REVIVE_SAFETY_S=2.0,
)

WEAPON_KINDS = {
    # kind: (per-target DPS at rank 1, typical targets in a crowd, boss share)
    "single": (14.0, 1.2, 1.0),
    "line":   (9.0, 2.5, 1.0),
    "sweep":  (9.0, 3.0, 0.9),
    "burst":  (6.0, 4.5, 0.8),
    "orbit":  (5.0, 4.0, 0.6),
    "field":  (3.0, 7.0, 1.0),
    "chain":  (6.0, 4.0, 0.7),
}
# The model's stand-in pool: 4 starters plus 8 found weapons of the base game.
WEAPON_POOL = ["sweep", "line", "orbit", "single",      # Greatsword, Lance, Flail, Bow
               "burst", "chain", "field", "burst", "single", "chain", "field", "line"]
RELICS = ["damage", "haste", "area", "health", "armour", "mend",
          "magnet", "growth", "damage2", "area2", "health2", "haste2"]
# each weapon index -> the relic index it evolves with (12 recipes, 12 relics)
RECIPE = {i: i for i in range(12)}

UPGRADE_KINDS = ["damage", "health", "armour", "healing", "attack_speed",
                 "area", "mount_speed", "pickup", "xp", "gold"]
UPGRADE_BUY_ORDER = ["damage", "health", "pickup", "xp", "armour", "healing",
                     "attack_speed", "area", "gold", "mount_speed"]
UPGRADE_BASE_PRICE = dict(damage=1400, health=1200, armour=1400, healing=1100,
                          attack_speed=1400, area=1200, mount_speed=900,
                          pickup=800, xp=1000, gold=900)
# LR58: price of rank r of a kind = base * UPGRADE_RANK_WEIGHT[r - 1]. Rank 1 is cheap so a first defeat on
# land 1 level 1 at or after the first boss (it pays 279 or more in the model) buys a rank of seven kinds; the
# weights add up to 15, the same as the old base * r (1 + 2 + 3 + 4 + 5), so the campaign total holds.
UPGRADE_RANK_WEIGHT = (0.2, 2.0, 3.0, 4.2, 5.6)
SINGLES = dict(extra_reroll=6000, revive=15000, chest_redraw=6000)  # LR21 revised: redraw is one charge a run, like Reroll
UPGRADE_SPEND_SHARE = 0.75   # the expected rider puts this share of earned gold into upgrades

# The expected rider's ranks are not guessed: campaign() works them out level by
# level from the gold the model pays. EXP_RANKS[(land, level)] is filled in by it.
EXP_RANKS = {}
# LR21: the Revive is bought once and kept for good (one revive in every run).
# The expected rider buys it the first time the gold it does not put into ranks
# (1 - UPGRADE_SPEND_SHARE of all gold earned) reaches its price.
EXP_REVIVE = {}
EXP_RANKS_SKIP = {}
EXP_GOLD = {}
REVIVE_BOUGHT_AT = []
# Found weapons: price = base + step x (land of the reveal - 1). The reveal
# schedule is under review; the rule works for any schedule. One entry per weapon.
REVEAL_LANDS = [1, 1, 2, 3, 4, 5, 6, 7]          # LR23: Pyre Nova and Rune Stones in LA1, then one in LA2 to LA7
REVEAL_LANDS_PLAN = [1, 2, 3, 4, 5, 6, 7, 8]     # for comparison: one per land
FOUND_WEAPON_BASE, FOUND_WEAPON_STEP = 400, 150


# CORRECTION 1. The giant fights of each land: (level, place), place 0 = the level's first boss,
# 1 = its second (on levels 1 and 2 the second is the last). From ENEMIES-bosses.md, section 5:
# the rows whose role begins with Giant. Land 1: Giant S 5:00 of level 1, Giant F 5:00 of level 2,
# Giant C 7:00 of level 4. Land 4: its level 2 ends on the giant (10:00). The other lands: 5:00 of
# levels 1 and 2 and 3:30 of level 4.
GIANT_FIGHTS = {
    1: ((1, 0), (2, 0), (4, 1)),
    2: ((1, 0), (2, 0), (4, 0)),
    3: ((1, 0), (2, 0), (4, 0)),
    4: ((1, 0), (2, 1), (4, 0)),
    5: ((1, 0), (2, 0), (4, 0)),
    6: ((1, 0), (2, 0), (4, 0)),
    7: ((1, 0), (2, 0), (4, 0)),
    8: ((1, 0), (2, 0), (4, 0)),
}


def ranks_from_total(total):
    r = {k: 0 for k in UPGRADE_KINDS}
    i = 0
    while total > 0:
        k = UPGRADE_BUY_ORDER[i % 10]
        if r[k] < 5:
            r[k] += 1
            total -= 1
        i += 1
        if i > 1000:
            break
    return r


def rider(name, land, level):
    if name == "none":
        return dict(name=name, ranks={k: 0 for k in UPGRADE_KINDS}, revive=False)
    if name == "all":
        return dict(name=name, ranks={k: 5 for k in UPGRADE_KINDS}, revive=True)
    if name == "skip_revive":
        # the check the lead asked for: never buys the Revive, puts its 15,000 into ranks instead
        return dict(name=name, ranks=ranks_from_total(EXP_RANKS_SKIP.get((land, level), 0)), revive=False)
    total = EXP_RANKS.get((land, level), 0)
    return dict(name=name, ranks=ranks_from_total(total), revive=EXP_REVIVE.get((land, level), False))


def xp_need(n):
    return S["XP_FIRST"] + S["XP_STEP"] * (n - 1) + int(S["XP_CURVE"] * (n - 1) ** 2)


def mults(land, level):
    hp = (1 + S["LEVEL_HP_STEP"] * (level - 1)) * (1 + S["LAND_HP_STEP"] * (land - 1))
    dmg = (1 + S["LEVEL_DMG_STEP"] * (level - 1)) * (1 + S["LAND_DMG_STEP"] * (land - 1))
    cnt = (1 + S["LEVEL_COUNT_STEP"] * (level - 1)) * (1 + S["LAND_COUNT_STEP"] * (land - 1))
    gold = 1 + S["LAND_GOLD_STEP"] * (land - 1)
    return hp, dmg, cnt, gold


def late_land(land, level):
    """Lands 4 to 8 tuning. Returns (wave damage mult, crowd mult, boss hit mult, lord hit mult).
    Wave damage and crowd act on the waves only, not on boss or lord hits."""
    k = land - 1
    if level == 10:
        return (S["LORD_WAVE_DMG_LAND_MULT"][k], S["LORD_CROWD_LAND_MULT"][k],
                S["LORD_HIT_LAND_MULT"][k], S["LORD_HIT_LAND_MULT"][k])
    return S["WAVE_DMG_LAND_MULT"][k], S["CROWD_LAND_MULT"][k], S["BOSS_HIT_LAND_MULT"][k], 1.0


def schedule(level):
    """Boss and elite times (seconds) per the spine."""
    if level == 10:
        return [300, 600], 900, [120, 240, 450, 720, 810]
    if level in (1, 2):
        return [300], 600, [90, 180, 375, 450, 525]
    return [210, 420], 600, [90, 165, 300, 375, 510]


class Build:
    def __init__(self, rng, pool_n=None):
        self.rng = rng
        self.pool_n = pool_n or len(WEAPON_POOL)
        self.weapons = [[0, 1, False]]   # [pool index, rank, evolved]
        self.relics = []                 # [relic index, rank]
        self.first_evo = None

    def owned_w(self):
        return {w[0] for w in self.weapons}

    def owned_r(self):
        return {r[0] for r in self.relics}

    def offers(self):
        out = []
        for i, w in enumerate(self.weapons):
            if w[1] < 5 and not w[2]:
                out.append(("wr", i))
        if len(self.weapons) < 6:
            for p in range(self.pool_n):
                if p not in self.owned_w():
                    out.append(("wn", p))
        for i, r in enumerate(self.relics):
            if r[1] < 5:
                out.append(("rr", i))
        if len(self.relics) < 6:
            for p in range(len(RELICS)):
                if p not in self.owned_r():
                    out.append(("rn", p))
        return out

    def score(self, o):
        t, i = o
        rec = {RECIPE[w[0]] for w in self.weapons}
        if t == "wr":
            w = self.weapons[i]
            s = 6 + w[1]
            if RECIPE[w[0]] in self.owned_r():
                s += 3
            return s
        if t == "wn":
            return 12 if len(self.weapons) < 3 else 7
        if t == "rn":
            return 10 if i in rec else 4
        if t == "rr":
            return 5
        return 0

    def level_up(self, hand_no):
        offers = self.offers()
        if not offers:
            return "fallback"
        self.rng.shuffle(offers)
        hand = offers[:3]
        if hand_no <= 2 and len(self.weapons) < 6 and not any(h[0] == "wn" for h in hand):
            news = [o for o in offers if o[0] == "wn"]
            if news:
                hand[-1] = news[0]
        best = max(hand, key=self.score)
        self.apply(best)
        return "card"

    def apply(self, o):
        t, i = o
        if t == "wr":
            self.weapons[i][1] += 1
        elif t == "wn":
            self.weapons.append([i, 1, False])
        elif t == "rr":
            self.relics[i][1] += 1
        elif t == "rn":
            self.relics.append([i, 1])

    def chest(self, t):
        x = self.rng.random()
        n = 1
        acc = 0
        for k, p in reversed(S["CHEST_ODDS"]):
            acc += p
        # successive picks: 3% five, 17% three, else one
        if x < S["CHEST_ODDS"][2][1]:
            n = 5
        elif x < S["CHEST_ODDS"][2][1] + S["CHEST_ODDS"][1][1]:
            n = 3
        evolved = False
        for w in self.weapons:
            if w[1] == 5 and not w[2] and RECIPE[w[0]] in self.owned_r():
                w[2] = True
                evolved = True
                if self.first_evo is None:
                    self.first_evo = t
                break
        ranks = n - (1 if evolved else 0)
        for _ in range(ranks):
            opts = [o for o in self.offers() if o[0] in ("wr", "rr")]
            if not opts:
                break
            self.apply(self.rng.choice(opts))
        return n

    def relic_sum(self, name):
        return sum(r[1] for r in self.relics if RELICS[r[0]].startswith(name))

    def mutation_share(self):
        share = 0.0
        for w in self.weapons:
            stage = 3 if w[2] else (2 if w[1] >= 3 else 1)
            share += S["MUT_STAGE_SHARE"][stage]
        return min(share, S["MUTATION_DAMAGE_CAP"])

    def parts(self, up, alive):
        """Each weapon's share of crowd and boss damage now (for the Victory damage lines)."""
        area = 1 + S["RELIC_AREA"] * self.relic_sum("area") + up["area"] * S["UP_AREA"]
        reach = max(1.0, alive * S["DENSITY_PER_ENEMY"])
        cr, bo = [], []
        for w in self.weapons:
            pt, tg, bs = WEAPON_KINDS[WEAPON_POOL[w[0]]]
            m = S["EVOLVED_MULT"] if w[2] else S["RANK_MULT"][w[1] - 1]
            tgt = tg * (S["EVOLVED_TARGETS"] if w[2] else 1.0) * area
            cr.append(pt * m * min(tgt, reach))
            bo.append(pt * m * bs)
        sc, sb = sum(cr) or 1, sum(bo) or 1
        return [(w[0], c / sc, x / sb) for w, c, x in zip(self.weapons, cr, bo)]

    def dps(self, up, alive):
        off = (1 + S["RELIC_DAMAGE"] * self.relic_sum("damage") + up["damage"] * S["UP_DAMAGE"])
        off *= (1 + S["RELIC_HASTE"] * self.relic_sum("haste") + up["attack_speed"] * S["UP_ATTACK_SPEED"])
        area = 1 + S["RELIC_AREA"] * self.relic_sum("area") + up["area"] * S["UP_AREA"]
        reach = max(1.0, alive * S["DENSITY_PER_ENEMY"])
        crowd = boss = 0.0
        for w in self.weapons:
            pt, tg, bs = WEAPON_KINDS[WEAPON_POOL[w[0]]]
            m = S["EVOLVED_MULT"] if w[2] else S["RANK_MULT"][w[1] - 1]
            tgt = tg * (S["EVOLVED_TARGETS"] if w[2] else 1.0) * area
            crowd += pt * m * min(tgt, reach)
            boss += pt * m * bs
        mut = 1 + self.mutation_share()
        return crowd * off * mut, boss * off * mut, tgt


def run_level(land, level, rider_name, seed, first_clear=True, track=False, pool_n=None):
    rng = random.Random(seed)
    rd = rider(rider_name, land, level)
    up = rd["ranks"]
    hp_m, dmg_m, cnt_m, gold_m = mults(land, level)
    wave_m, late_cnt, boss_hit_m, lord_hit_m = late_land(land, level)
    cnt_m *= late_cnt
    gold_gain = 1 + up["gold"] * S["UP_GOLD"]
    boss_times, end_t, elite_times = schedule(level)
    length = end_t
    lord = level == 10
    b = Build(rng, pool_n)
    max_hp = S["KNIGHT_HEALTH"] * (1 + up["health"] * S["UP_HEALTH"])
    hp = max_hp
    revive = rd["revive"]
    alive = 0.0
    xp = 0.0
    lvl = 1
    cards = 0
    chests = 0
    run_gold = 0.0
    quarters = 0
    last_hit = -9.0
    lost_total = 0.0
    lost_by_min = [0.0] * (length // 60 + 1)
    level_by_min = {}
    kills_by_min = {}
    boss_kill_s = []
    trace = []
    fight_lost = collections.defaultdict(float)   # damage taken in boss and lord fights, by kind
    fight_secs = collections.defaultdict(float)
    wdmg = collections.defaultdict(float)   # weapon pool index -> damage dealt (track only)
    wfrom = {}
    pending_elites = []
    hand_no = 0
    events = sorted([(t, "boss") for t in boss_times] + [(end_t, "last")] +
                    [(t, "elite") for t in elite_times])
    pickup_share = min(0.98, S["BASE_PICKUP_SHARE"] + 0.03 * up["pickup"] * 1.0)
    xp_gain = 1 + up["xp"] * S["UP_XP"]
    armour = up["armour"] * S["UP_ARMOUR"]
    regen = up["healing"] * S["UP_HEALING"]
    contact_mult = 1 - up["mount_speed"] * 0.02
    t = 0
    ev_i = 0
    post_dip_until = -1
    died_at = None
    kills_total = 0.0
    done = False
    ring_left = None
    first_card = [None]

    rule = S["LAND_RULE_DAMAGE_SHARE"][land - 1] * (0.5 if level <= 3 else 1.0)
    in_fight = [False]
    fight_kind = [None]
    died_in = [None]
    revive_used = [None]

    def take(dmg_class, now):
        nonlocal hp, last_hit, lost_total, revive, died_at
        if now - last_hit < S["SAFETY_TIME_S"]:
            return
        if in_fight[0]:
            base = dmg_class * dmg_m * (lord_hit_m if fight_kind[0] == "lord" else boss_hit_m)
        else:
            base = dmg_class * dmg_m * wave_m * (1 + rule)
        d = max(base * S["ARMOUR_FLOOR_SHARE"],
                base - armour - S["RELIC_ARMOUR"] * b.relic_sum("armour"))
        hp -= d
        lost_total += d
        if in_fight[0]:
            fight_lost[fight_kind[0]] += d
        lost_by_min[min(int(now // 60), len(lost_by_min) - 1)] += d
        last_hit = now
        if hp <= 0:
            if revive:
                revive = False
                hp = max_hp * S["REVIVE_HEALTH"]
                last_hit = now + S["REVIVE_SAFETY_S"] - S["SAFETY_TIME_S"]
                revive_used[0] = ("fight" if in_fight[0] else "waves", int(t))
            else:
                died_at = now
                died_in[0] = fight_kind[0] if in_fight[0] else "waves"

    def gain_xp(amount):
        nonlocal xp, lvl, cards, hand_no, hp, run_gold
        xp += amount * xp_gain * (1 + S["RELIC_GROWTH"] * b.relic_sum("growth"))
        while xp >= xp_need(lvl):
            xp -= xp_need(lvl)
            lvl += 1
            if first_card[0] is None:
                first_card[0] = t
            hand_no += 1
            r = b.level_up(hand_no)
            if r == "card":
                cards += 1
            else:  # full-build fallback: heal 10% (the rider takes the heal)
                hp = min(max_hp, hp + 0.1 * max_hp)

    def open_chest(now):
        nonlocal chests, run_gold
        n = b.chest(now)
        chests += 1
        run_gold += S["CHEST_GOLD"][(1, 3, 5).index(n)] * gold_m * gold_gain

    while t <= length and died_at is None and not done:
        f = t / length
        # boss or elite event at this second
        while ev_i < len(events) and events[ev_i][0] <= t:
            et, kind = events[ev_i]
            ev_i += 1
            if kind == "elite":
                e_hp = S["HP_ELITE"] * hp_m * (1 + S["HP_CLOCK_GROWTH"] * t / length)
                pending_elites.append([e_hp, et])
            else:
                # boss: field clears, its experience is collected
                gain_xp(alive * avg_xp_now * pickup_share if alive else 0)
                alive = 0
                slot = boss_times.index(et) if et in boss_times else len(boss_times)
                if kind == "last" and lord:
                    b_hp = (S["HP_LORD"] * (1 + S["BOSS_SCALING_SHARE"] * (hp_m - 1))
                            * (1 + S["LORD_LAND_STEP"] * (land - 1)) * S["LORD_HP_LAND_MULT"][land - 1])
                    every = S["LORD_ATTACK_EVERY_S"] + (S["LORD_ATTACK_EVERY_S_LAND8"] - S["LORD_ATTACK_EVERY_S"]) * (land - 1) / 7
                    dodge, cls = S["DODGE_LORD"], (S["HIT"], S["HEAVY"], S["CRUSHING"])
                    open_gain = 1 + S["OPEN_BONUS_LORD"] * S["OPEN_TIME_SHARE_LORD"][land - 1]
                    fight_kind[0] = "lord"
                else:
                    sm = S["BOSS_SLOT_MULT"][min(slot, 2)] if not lord else S["BOSS_SLOT_MULT"][min(slot, 1)]
                    b_hp = S["HP_BOSS"] * (1 + S["BOSS_SCALING_SHARE"] * (hp_m - 1)) * sm * (S["STRONG_BOSS_MULT"] if level >= 5 else 1)
                    if kind == "last" and level <= 2:
                        b_hp *= S["LAST_BOSS_HP_MULT_L12"]
                    if (level, slot) in GIANT_FIGHTS[land]:   # CORRECTION 1
                        b_hp *= S["GIANT_HP_SHARE"]
                    every = S["BOSS_ATTACK_EVERY_S"] - (S["BOSS_REST_BY_LAND_S"][0] - S["BOSS_REST_BY_LAND_S"][land - 1])
                    dodge, cls = S["DODGE_BOSS"], (S["HIT"], S["HEAVY"])
                    open_gain = 1 + S["OPEN_BONUS_BOSS"] * S["OPEN_TIME_SHARE_BOSS"]
                    fight_kind[0] = "boss"
                _, bdps, _ = b.dps(up, 1)
                bdps *= S["BOSS_EFF"] * open_gain
                in_fight[0] = True
                fight = 0.0
                remaining = b_hp
                while remaining > 0 and died_at is None:
                    fight += 1
                    fight_secs[fight_kind[0]] += 1
                    remaining -= bdps
                    if track:
                        for wi, _, bsh in b.parts(up, 1):
                            wdmg[wi] += bdps * bsh
                            wfrom.setdefault(wi, t)
                    if fight % every < 1 and rng.random() > dodge:  # one attack in each 'every' seconds
                        take(rng.choice(cls), t + fight / 1000.0 + fight)
                    if rng.random() < 0.05 and rng.random() > S["DODGE_CONTACT"]:
                        take(S["GRAZE"], t + fight)
                    hp = min(max_hp, hp + regen + S["RELIC_MEND"] * b.relic_sum("mend"))
                    if fight % S["FOOD_EVERY_S"] == 0:
                        hp = min(max_hp, hp + S["FOOD_HEAL"])
                    if fight > 600:
                        died_at = t  # unkillable in model terms
                in_fight[0] = False
                if died_at is not None:
                    ring_left = (fight_kind[0], max(0.0, remaining / b_hp))   # LR68: the bar as it stood
                    break
                boss_kill_s.append(fight + (S["LORD_NO_DAMAGE_S"] if fight_kind[0] == "lord" else 0))
                pay = S["BOSS_PAYOUT_LEVELS"] if kind == "boss" else (
                    S["LORD_PAYOUT_LEVELS"] if lord else S["LAST_BOSS_PAYOUT_LEVELS"])
                gain_xp(pay * xp_need(lvl))
                run_gold += S["BOSS_GOLD_PILE"] * gold_m * gold_gain
                if kind == "boss":
                    open_chest(t)
                    post_dip_until = t + S["POST_BOSS_DIP_S"]
                else:
                    done = True
                    break
        if died_at is not None or done or t >= length:
            break
        # spawn director
        end_min = S["LORD_ALIVE_MIN_END"] if lord else S["ALIVE_MIN_END"]
        end_flow = S["LORD_FLOW_END_PER_MIN"] if lord else S["FLOW_END_PER_MIN"]
        alive_min = (S["ALIVE_MIN_START"] + (end_min - S["ALIVE_MIN_START"]) * f) * cnt_m
        flow = (S["FLOW_START_PER_MIN"] + (end_flow - S["FLOW_START_PER_MIN"]) * f) * cnt_m / 60
        nxt = [bt for bt in boss_times + [end_t] if bt > t]
        if nxt and nxt[0] - t <= S["PRE_BOSS_RAMP_S"]:
            flow *= S["PRE_BOSS_RAMP"]
        if t < post_dip_until:
            flow *= S["POST_BOSS_DIP"]
            alive_min *= S["POST_BOSS_DIP"]
        alive += flow
        if alive < alive_min:
            alive += (alive_min - alive) * S["TOPUP_SHARE"]
        alive = min(alive, S["CAP_COMPUTER"])
        # the mix this minute
        fod = 1.0 - 0.45 * f
        lig = 0.25 * f
        med = 0.14 * f
        hea = 0.06 * f
        tmul = (1 + S["HP_CLOCK_GROWTH"] * t / length) * hp_m
        avg_hp = (fod * S["HP_FODDER"] + lig * S["HP_LIGHT"] + med * S["HP_MEDIUM"] + hea * S["HP_HEAVY"]) * tmul
        avg_xp_now = fod * S["XP_FODDER"] + lig * S["XP_LIGHT"] + med * S["XP_MEDIUM"] + hea * S["XP_HEAVY"]
        crowd, bdps, _ = b.dps(up, alive)
        # elites take part of the damage first
        dmg = crowd * S["CROWD_EFF"]
        if pending_elites:
            e = pending_elites[0]
            e[0] -= bdps * S["ELITE_EFF"]
            if track:
                for wi, _, bsh in b.parts(up, 1):
                    wdmg[wi] += bdps * S["ELITE_EFF"] * bsh
            if e[0] <= 0:
                pending_elites.pop(0)
                gain_xp(S["XP_ELITE"])
                run_gold += S["POUCH"] * gold_m * gold_gain
                open_chest(t)
            else:
                if rng.random() < 0.25 and rng.random() > S["DODGE_TELL"]:
                    take(S["HIT"], t)
        kills = min(alive * S["REACH_SHARE_PER_S"], dmg / avg_hp)
        if track:
            for wi, csh, _ in b.parts(up, alive):
                wdmg[wi] += kills * avg_hp * csh
                wfrom.setdefault(wi, t)
        alive -= kills
        kills_total += kills
        gain_xp(kills * avg_xp_now * pickup_share)
        run_gold += kills * S["GOLD_CARRIER_SHARE"] * S["COIN"] * gold_m * gold_gain
        # pressure
        attempts = S["CONTACT_RATE"] * alive * (1 + alive / S["CROWD_REF"]) * contact_mult
        n_att = int(attempts) + (1 if rng.random() < attempts - int(attempts) else 0)
        for _ in range(n_att):
            if rng.random() > S["DODGE_CONTACT"]:
                take(S["GRAZE"], t + rng.random())
        specials = S["SPECIAL_RATE"] * alive * (med + hea + lig * 0.5)
        if rng.random() < specials and rng.random() > S["DODGE_TELL"]:
            take(rng.choice((S["HIT"], S["HIT"], S["HEAVY"])), t + rng.random())
        # healing and pickups
        hp = min(max_hp, hp + regen + S["RELIC_MEND"] * b.relic_sum("mend"))
        if t > 0 and t % S["FOOD_EVERY_S"] == 0:
            hp = min(max_hp, hp + S["FOOD_HEAL"])
        if t > 0 and t % S["BREAKABLE_EVERY_S"] == 0:
            run_gold += S["BREAKABLE_AVG_GOLD"] * gold_m * gold_gain
        if t in (S["LOOT_RUNNER_TIMES_15MIN"] if lord else S["LOOT_RUNNER_TIMES_10MIN"]):
            # CORRECTION 2. The catch is drawn at every runner time, as in the plan's file, so that
            # both files use the same random numbers; the purse is paid only where a runner runs.
            caught = rng.random() < S["LOOT_CATCH_SHARE"]
            if caught and land in S["GOLD_RUNNER_LANDS"] and level >= S["GOLD_RUNNER_FROM_LEVEL"]:
                run_gold += S["PURSE"] * gold_m * gold_gain
        if track:
            trace.append((t, round(hp, 1), round(max_hp, 1), int(kills_total), round(run_gold, 1), lvl, chests,
                          [tuple(w) for w in b.weapons], [tuple(x) for x in b.relics], round(alive)))
        if t % 60 == 0:
            level_by_min[t // 60] = lvl
            kills_by_min[t // 60] = int(kills_total)
        q = int(4 * t / length)
        quarters = max(quarters, min(q, 3))
        t += 1

    cleared = died_at is None and done
    level_by_min[length // 60] = lvl
    kills_by_min[length // 60] = int(kills_total)
    if cleared:
        bonus = (S["LORD_CLEAR_BONUS"] if lord else S["CLEAR_BONUS"])
        first = (S["LORD_FIRST_CLEAR_BONUS"] if lord else S["FIRST_CLEAR_BONUS"]) if first_clear else 0
        banked = run_gold + (3 * S["QUARTER_BONUS"] + bonus + first) * gold_m
    else:
        banked = S["DEFEAT_KEEP"] * run_gold + (quarters * S["QUARTER_BONUS"] + S["DEFEAT_FLOOR"]) * gold_m
    minutes = (died_at if died_at is not None else length) / 60
    return dict(cleared=cleared, died_at=died_at, cards=cards, chests=chests,
                first_evo=b.first_evo, level_by_min=level_by_min,
                boss_kill_s=boss_kill_s, gold=int(banked),
                lost_per_min=lost_total / max(minutes, 0.5) / max_hp * 100,
                peak_loss_min=max(lost_by_min) / max_hp * 100,
                kills=int(kills_total), kills_by_min=kills_by_min, died_in=died_in[0], revive_used=revive_used[0],
                lvl=lvl, gold_collected=run_gold, ring_left=ring_left, first_card_s=first_card[0], trace=trace, max_hp=max_hp, fight_lost=dict(fight_lost), fight_secs=dict(fight_secs), wdmg=dict(wdmg), wfrom=wfrom, build=[list(w) for w in b.weapons], relic_build=[list(r) for r in b.relics], first_clear=first_clear, quarters=quarters, minutes=minutes, weapons=len(b.weapons), relics=len(b.relics),
                maxed=sum(1 for w in b.weapons if w[1] == 5 or w[2]),
                evolved=sum(1 for w in b.weapons if w[2]),
                rank_points=sum(w[1] for w in b.weapons) + sum(r[1] for r in b.relics),
                final_dps=b.dps(up, 150)[0], final_boss_dps=b.dps(up, 1)[1])


def cell(land, level, rider_name, n=300, seed0=0, first_clear=True):
    rs = [run_level(land, level, rider_name, seed0 + i, first_clear) for i in range(n)]
    clears = [r for r in rs if r["cleared"]]
    fails = [r for r in rs if not r["cleared"]]
    med = lambda xs: (st.median(xs) if xs else None)
    out = dict(land=land, level=level, rider=rider_name, n=n,
               clear=len(clears) / n,
               death_min=med([r["died_at"] / 60 for r in fails]),
               lost=med([r["lost_per_min"] for r in rs]),
               peak=med([r["peak_loss_min"] for r in rs]),
               cards=med([r["cards"] for r in clears]) if clears else med([r["cards"] for r in rs]),
               chests=med([r["chests"] for r in clears]) if clears else None,
               evo=med([r["first_evo"] / 60 for r in rs if r["first_evo"] is not None]),
               evo_share=sum(1 for r in rs if r["first_evo"] is not None) / n,
               boss=[med([r["boss_kill_s"][i] for r in rs if len(r["boss_kill_s"]) > i])
                     for i in range(3)],
               gold_clear=med([r["gold"] for r in clears]),
               gold_defeat=med([r["gold"] for r in fails]),
               lvl_by_min={m: med([r["level_by_min"].get(m, 0) for r in rs]) for m in range(16)},
               maxed=med([r["maxed"] for r in clears]) if clears else None,
               evolved=med([r["evolved"] for r in clears]) if clears else None,
               rank_points=med([r["rank_points"] for r in clears]) if clears else None,
               final_dps=med([r["final_dps"] for r in clears]) if clears else None,
               kills=med([r["kills"] for r in clears]) if clears else None,
               kills_by_min={m: med([r["kills_by_min"].get(m, 0) for r in clears]) if clears else None for m in range(16)})
    return out


# Names for the screens samples. The model plays weapon kinds; these are the base-game weapons
# each pool slot stands in for (weapons file names; the kind mapping is this model's).
SAMPLE_WEAPON_NAMES = ["Greatsword", "Knight's Lance", "Spiked Flail", "Longbow", "Fireball",
                       "Thunder Bell", "Censer", "Frost Horn", "Blight Curse", "Iron Bulwark",
                       "found weapon 11", "found weapon 12"]
FIRST_POOL = 10   # ten weapons in the find pool from the first run (systems file)


def mmss(sec):
    sec = int(sec)
    return f"{sec // 60:02d}:{sec % 60:02d}"


def settle(r, land, level):
    """Itemize one run's settlement the way the exact rules (G3) do it: whole gold per line, round down."""
    gm = mults(land, level)[3]
    lord = level == 10
    col = int(r["gold_collected"])
    q = (3 if r["cleared"] else r["quarters"])
    qb = int(q * S["QUARTER_BONUS"] * gm)
    if r["cleared"]:
        clear = int((S["LORD_CLEAR_BONUS"] if lord else S["CLEAR_BONUS"]) * gm)
        first = int((S["LORD_FIRST_CLEAR_BONUS"] if lord else S["FIRST_CLEAR_BONUS"]) * gm) if r["first_clear"] else 0
        return dict(collected=col, kept=col, not_kept=0, quarters=q, survival=qb, clear=clear, first=first,
                    floor=0, total=col + qb + clear + first)
    kept = int(r["gold_collected"] * S["DEFEAT_KEEP"])
    floor = int(S["DEFEAT_FLOOR"] * gm)
    return dict(collected=col, kept=kept, not_kept=col - kept, quarters=q, survival=qb, clear=0, first=0,
                floor=floor, total=kept + qb + floor)


def at(r, sec):
    for row in r["trace"]:
        if row[0] == sec:
            return row
    return r["trace"][-1]


def checked_samples():
    """Fixed seeds, so an auditor gets the same numbers on every rerun."""
    def pick(land, level, rider_name, want, near=None):
        rs = []
        for sd in range(20000, 24000):
            r = run_level(land, level, rider_name, sd, True, True, FIRST_POOL)
            if (want == "clear") == r["cleared"]:
                rs.append((sd, r))
                if want == "defeat" and abs(r["died_at"] - near) <= 5:
                    return sd, r
            if want == "clear" and len(rs) >= 41:
                break
        if not rs:
            return None, None
        if want == "clear":
            rs.sort(key=lambda x: (x[1]["gold_collected"], x[0]))
            return rs[len(rs) // 2]
        rs.sort(key=lambda x: (abs(x[1]["died_at"] - near), x[0]))
        return rs[0]
    cases = [("Borderland Keep level 1 clear", 1, 1, "none", "clear", None),
             ("Borderland Keep level 1 defeat near 06:40", 1, 1, "none", "defeat", 400),
             ("Borderland Keep level 10 (Castellan Vane) clear", 1, 10, "expected", "clear", None),
             ("Borderland Keep level 10 (Castellan Vane) defeat in the lord fight", 1, 10, "expected", "defeat", 960)]
    out = []
    for title, land, level, rn, want, near in cases:
        sd, r = pick(land, level, rn, want, near)
        out.append((title, None if r is None else dict(seed=sd, run=r, settle=settle(r, land, level), land=land,
                    level=level, rider=rn, ranks=sum(rider(rn, land, level)["ranks"].values()))))
    return out


def opening_minute(n=200, seed0=40000):
    """LR notes item 6: land 1 level 1, no upgrades: time of the first card and bodies alive at 0:15 to 1:30."""
    fc, ch, alive = [], [], {15: [], 30: [], 60: [], 90: []}
    for sd in range(seed0, seed0 + n):
        r = run_level(1, 1, "none", sd, True, True, FIRST_POOL)
        fc.append(r["first_card_s"])
        ch.append(next((row[0] for row in r["trace"] if row[6] >= 1), None))
        for k in alive:
            alive[k].append(at(r, k)[9])
    fc.sort()
    med = lambda v: sorted(v)[len(v) // 2]
    return dict(first_card_med=med(fc), first_card_max=fc[-1], first_card_min=fc[0],
                alive={k: (min(v), med(v), max(v)) for k, v in alive.items()},
                chest=sorted(x for x in ch if x is not None), chest_none=sum(1 for x in ch if x is None), n=n)


def first_defeat_table(n=200, seed0=41000):
    """LR58: what a first defeat on land 1 level 1 pays if it comes at or after the first boss (5:00), no upgrades.
    The pay is the defeat settlement at that second: 75% of the gold collected, the quarter bonuses reached and
    the floor, on every run still alive then (so the table holds whatever kills the rider)."""
    times = (300, 360, 420, 480, 540, 599)
    pays = {t: [] for t in times}
    for sd in range(seed0, seed0 + n):
        r = run_level(1, 1, "none", sd, True, True, FIRST_POOL)
        for t in times:
            if (r["died_at"] or 10 ** 6) > t:
                row = at(r, t)
                q = min(3, t // 150)
                pays[t].append(int(row[4] * S["DEFEAT_KEEP"]) + q * S["QUARTER_BONUS"] + S["DEFEAT_FLOOR"])
    rank1 = sorted((round(UPGRADE_BASE_PRICE[k] * UPGRADE_RANK_WEIGHT[0]), k) for k in UPGRADE_KINDS)
    out = []
    for t in times:
        v = sorted(pays[t])
        lo, md = v[0], v[len(v) // 2]
        out.append((t, len(v), lo, md, v[-1], sum(1 for p, _ in rank1 if p < lo)))
    return out, rank1


SAMPLE_RELIC_NAMES = {"damage": "Whetstone", "haste": "Hourglass", "area": "Grimoire", "health": "Troll's Heart",
                      "armour": "Barding", "mend": "Reliquary", "magnet": "Lodestone", "growth": "Scholar's Crown",
                      "damage2": "Gambler's Bones", "area2": "Quiver", "health2": "Gilded Spurs", "haste2": "Fletching"}
# names only, for screen samples: the model's twelve relic slots are stand-ins and keep their model effects


def build_strip(ws, rs):
    w = ", ".join(f"{SAMPLE_WEAPON_NAMES[x[0]]} {'evolved' if x[2] else 'rank ' + str(x[1])}" for x in ws)
    r = ", ".join(f"{SAMPLE_RELIC_NAMES[RELICS[x[0]]]} rank {x[1]}" for x in rs)
    return w + ("; relics: " + r if r else "")


def checked_story(checkpoint_s=270):
    """One player's first two lands, played attempt by attempt on fixed seeds (30000 onward, one seed per attempt,
    in order). Before every attempt he buys ranks with 75% of all gold banked so far (the expected rider's rule);
    the other 25% stays in the wallet (no single is affordable this early). A found weapon is revealed by the banner
    when its level first opens (LR23) and is not bought. Snapshot A: Keep levels 1 to 3 cleared and the first ride
    on level 4 saved at checkpoint_s. Snapshot B: Keep levels 1 to 9 cleared, level 10 open; the lord is then ridden
    until he falls, and every defeat inside his ring is kept with his bar (LR68). Snapshot C: lands 1 and 2 cleared,
    land 3 open."""
    keep_r, keep_v = dict(EXP_RANKS), dict(EXP_REVIVE)
    banked, seed, log, revealed = 0, 30000, [], []
    best = {}
    snap_a = snap_b = snap_c = None
    lord_bars = []
    finds = {(1, 5): "Pyre Nova (400)", (1, 8): "Rune Stones (400)", (2, 3): "Iron Snares (550)"}
    for land in (1, 2):
        for level in range(1, 11):
            if (land, level) in finds:
                revealed.append(finds[(land, level)])
            cleared = False
            while not cleared:
                ranks = ranks_affordable(banked * UPGRADE_SPEND_SHARE)
                EXP_RANKS[(land, level)] = ranks
                EXP_REVIVE[(land, level)] = False
                if land == 1 and level == 10 and snap_b is None:
                    snap_b = dict(banked=banked, ranks=ranks, spent=upgrade_cost(ranks), revealed=list(revealed))
                r = run_level(land, level, "expected", seed, first_clear=True, track=True, pool_n=FIRST_POOL)
                end = r["died_at"] if r["died_at"] is not None else (900 + r["boss_kill_s"][-1] if level == 10 else 600)
                if level == 10 and r["ring_left"] and r["ring_left"][0] == "lord":
                    left = r["ring_left"][1]
                    lord_bars.append((land, seed, ranks, banked, upgrade_cost(ranks), left,
                                      1 if left > 2 / 3 else (2 if left > 1 / 3 else 3), settle(r, land, level)["total"]))
                if land == 1 and level == 4 and snap_a is None and end > checkpoint_s:
                    row = at(r, checkpoint_s)
                    snap_a = dict(banked=banked, ranks=ranks, spent=upgrade_cost(ranks), seed=seed, row=row,
                                  prior=best.get((1, 4)), abandon=int(row[4] * S["DEFEAT_KEEP"]))
                g = settle(r, land, level)
                banked += g["total"]
                best[(land, level)] = max(best.get((land, level), 0), end)
                log.append((land, level, seed, ranks, r["cleared"], end, g["total"], banked))
                cleared = r["cleared"]
                seed += 1
    ranks = ranks_affordable(banked * UPGRADE_SPEND_SHARE)
    snap_c = dict(banked=banked, ranks=ranks, spent=upgrade_cost(ranks), revealed=list(revealed))
    EXP_RANKS.clear(); EXP_RANKS.update(keep_r)
    EXP_REVIVE.clear(); EXP_REVIVE.update(keep_v)
    snap_b["lord_bars"] = lord_bars
    return log, snap_a, snap_b, snap_c


def fmt(x, d=1):
    if x is None:
        return "-"
    if isinstance(x, float):
        return f"{x:.{d}f}"
    return str(x)


def price_sheet():
    up_total = sum(round(UPGRADE_BASE_PRICE[k] * w) for k in UPGRADE_KINDS for w in UPGRADE_RANK_WEIGHT)
    singles = sum(SINGLES.values())
    weapons = 3 * 200 + sum(FOUND_WEAPON_BASE + FOUND_WEAPON_STEP * (l - 1) for l in REVEAL_LANDS)
    armour = sum([600, 700, 800, 900, 1000, 1100, 1200, 1300, 1400, 1500, 1500, 1500])
    dyes = 10 * 250 + 10 * 400
    special = 0  # the 3 special dyes come from achievements, not gold
    banners = 12 * 200
    frames = 6 * 400
    cloths = 5 * 300   # six cloths; the first (CO8-1) is stock, owned from the start and not sold
    return dict(upgrades=up_total, singles=singles, weapons=weapons, armour=armour,
                dyes=dyes, special_dyes=special, banners=banners, frames=frames, horse_cloths=cloths,
                total=up_total + singles + weapons + armour + dyes + special + banners + frames + cloths)


def upgrade_cost(ranks_total):
    """Gold to buy the first ranks_total ranks in the buy order."""
    r = {k: 0 for k in UPGRADE_KINDS}
    cost = 0
    i = 0
    while ranks_total > 0:
        k = UPGRADE_BUY_ORDER[i % 10]
        if r[k] < 5:
            r[k] += 1
            cost += round(UPGRADE_BASE_PRICE[k] * UPGRADE_RANK_WEIGHT[r[k] - 1])
            ranks_total -= 1
        i += 1
    return cost


def ranks_affordable(gold):
    n = 0
    while n < 50 and upgrade_cost(n + 1) <= gold:
        n += 1
    return n


def campaign(n=40, max_attempts=12):
    """Play the 80 levels in order as the expected rider. Before every attempt the
    rider spends UPGRADE_SPEND_SHARE of all gold earned so far on ranks. Attempts
    are counted as expected values over the rider population: after each attempt
    the share still stuck on the level tries again with the gold it now has."""
    gold = 0.0
    rows = []
    for land in range(1, 9):
        for level in range(1, 11):
            mass = 1.0
            attempts = 0.0
            minutes = 0.0
            first_rate = None
            first_ranks = None
            k = 0
            while mass > 0.02 and k < max_attempts:
                ranks = ranks_affordable(gold * UPGRADE_SPEND_SHARE)
                EXP_RANKS[(land, level)] = ranks
                EXP_GOLD[(land, level, k)] = gold
                owned = gold * (1 - UPGRADE_SPEND_SHARE) >= SINGLES["revive"]
                if owned and not REVIVE_BOUGHT_AT:
                    REVIVE_BOUGHT_AT.append((land, level, round(gold), k + 1))
                EXP_REVIVE[(land, level)] = owned
                c = cell(land, level, "expected", n=n, seed0=7000 + land * 1000 + level * 50 + k)
                p = c["clear"]
                if first_rate is None:
                    first_rate, first_ranks, first_revive = p, ranks, owned
                gc = c["gold_clear"] or 0
                gd = c["gold_defeat"] or 0
                length = 15 if level == 10 else 10
                dmin = c["death_min"] or length / 2
                gold += mass * (p * gc + (1 - p) * gd)
                minutes += mass * (p * (length + 2) + (1 - p) * (dmin + 1))
                attempts += mass
                mass *= (1 - p)
                k += 1
            EXP_RANKS[(land, level)] = first_ranks
            EXP_REVIVE[(land, level)] = first_revive
            g0 = EXP_GOLD[(land, level, 0)]
            extra = S["SKIP_REVIVE_GOLD"] if g0 * (1 - UPGRADE_SPEND_SHARE) >= SINGLES["revive"] else 0
            EXP_RANKS_SKIP[(land, level)] = ranks_affordable(g0 * UPGRADE_SPEND_SHARE + extra)
            rows.append(dict(land=land, level=level, ranks=first_ranks, rate=first_rate,
                             attempts=attempts,
                             stuck=mass, gold=gold, minutes=minutes))
    return rows


def main():
    print("Dusk Knight balance model, CORRECTED COPY (giants at giant_hp_share; gold runners only where a Plunderer runs): "
          "every result below is MEASURED from this model, not from play.")
    print("Same dodge shares for all three test riders:",
          f"contact {S['DODGE_CONTACT']}, tells {S['DODGE_TELL']}, bosses {S['DODGE_BOSS']}, lords {S['DODGE_LORD']}.")
    print("Riders: none = no permanent upgrades; expected = the ranks the campaign below can afford;"
          " all = every rank of all 10 kinds plus the revive.")
    print()
    print("XP needed for each level-up (level 1 to 30):",
          ", ".join(str(xp_need(n)) for n in range(1, 31)))
    cum = 0
    marks = {}
    for n in range(1, 61):
        cum += xp_need(n)
        if n + 1 in (5, 10, 15, 20, 25, 30, 35, 40, 50, 60):
            marks[n + 1] = cum
    print("Total XP to reach rider level:", ", ".join(f"{k}: {v:,}" for k, v in marks.items()))
    print()
    # 1. Campaign first: it sets the expected rider's ranks for every level.
    rows = campaign(n=40)
    print("Campaign, expected rider, 40 seeds per attempt. First-attempt clear rate by level (%). "
          "95% interval: about 15 points either way near 50% for one level at 40 seeds, about 6 to 7 for a land mean of five levels.")
    print("| Land | Ranks on arrival | L1 | L2 | L3 | L4 | L5 | L6 | L7 | L8 | L9 | Lord | Attempts at lord | Attempts, whole land | Gold banked by land end | Play hours in land |")
    print("|" + "---|" * 16)
    land_end_gold = {}
    tot_hours = 0.0
    tot_att = 0.0
    for land in range(1, 9):
        rs = [r for r in rows if r["land"] == land]
        hours = sum(r["minutes"] for r in rs) / 60
        att = sum(r["attempts"] for r in rs)
        tot_hours += hours
        tot_att += att
        land_end_gold[land] = rs[-1]["gold"]
        print(f"| {land} | {rs[0]['ranks']} | " + " | ".join(f"{r['rate']*100:.0f}" for r in rs) +
              f" | {rs[-1]['attempts']:.1f} | {att:.1f} | {rs[-1]['gold']:,.0f} | {hours:.1f} |")
    camp_gold = rows[-1]["gold"]
    print(f"Whole campaign: {camp_gold:,.0f} gold banked, {tot_att:.0f} attempts, {tot_hours:.1f} hours of play"
          " (2 minutes of menus counted per cleared attempt, 1 per defeat).")
    print()
    cells = [(1, 1), (1, 5), (1, 10), (4, 5), (8, 1), (8, 10)]
    print("Results by cell, 300 seeds each (clear rate 95% interval about 6 points either way near 50%, less near 0 or 100%).")
    print("| Land | Level | Rider | Ranks | Clear rate | Median death min | Health lost per min (% of max) | "
          "Worst minute (%) | Cards | Chests | First evolution min (share of runs) | Boss kill s (1st, 2nd, last) | "
          "Gold on clear | Gold on defeat | Rank points of 60 | Weapons maxed / evolved |")
    print("|" + "---|" * 16)
    results = {}
    for land, level in cells:
        for rn in ("none", "expected", "all"):
            c = cell(land, level, rn, n=300)
            results[(land, level, rn)] = c
            rk = {"none": 0, "all": 50}.get(rn, EXP_RANKS.get((land, level), 0))
            print(f"| {land} | {level} | {rn} | {rk} | {c['clear']*100:.0f}% | {fmt(c['death_min'])} | "
                  f"{fmt(c['lost'])} | {fmt(c['peak'])} | {fmt(c['cards'],0)} | {fmt(c['chests'],0)} | "
                  f"{fmt(c['evo'])} ({c['evo_share']*100:.0f}%) | "
                  f"{', '.join(fmt(x,0) for x in c['boss'])} | {fmt(c['gold_clear'],0)} | "
                  f"{fmt(c['gold_defeat'],0)} | {fmt(c['rank_points'],0)} | {fmt(c['maxed'],0)} / {fmt(c['evolved'],0)} |")
    print()
    print("Rider level by minute (median of all runs; a run that has ended counts as 0), expected rider:")
    print("| Cell | " + " | ".join(f"{m}:00" for m in range(0, 16)) + " |")
    print("|---|" + "---|" * 16)
    for land, level in cells:
        c = results[(land, level, "expected")]
        print(f"| L{land} level {level} | " + " | ".join(fmt(c['lvl_by_min'][m], 0) for m in range(16)) + " |")
    print()
    print("Kills counted on the HUD by minute (median of clearing runs), expected rider:")
    print("| Cell | " + " | ".join(f"{m}:00" for m in range(1, 16)) + " | Kills at clear |")
    print("|---|" + "---|" * 16)
    for land, level in cells:
        c = results[(land, level, "expected")]
        if c["kills"] is None:
            continue
        print(f"| L{land} level {level} | " + " | ".join((f"{round(c['kills_by_min'][m]):,}" if c['kills_by_min'][m] else "-") for m in range(1, 16)) + f" | {round(c['kills']):,} |")
    print()
    print("Lords (level 10 of each land): clear rate of one attempt. Expected and No Revive 600 seeds (95% interval about 4 points "
          "either way near 50%); No upgrades and All upgrades 150 seeds (about 8 points near 50%, less near 0 or 100%).")
    print("No Revive = the expected rider's gold, but the 15,000 of the Revive goes into ranks instead (reported only, LR87).")
    print("Ranks and Revive owned are read from the campaign: the expected rider's state at his first attempt at each lord.")
    print("| Land | No upgrades | Expected (ranks, Revive owned) | Expected, 95% interval | No Revive (ranks) | All upgrades | Attempts at lord, campaign | Lord kill s, expected (target) |")
    print("|---|---|---|---|---|---|---|---|")
    lord_rows = {}
    for land in range(1, 9):
        row = []
        kill = None
        for rn in ("none", "expected", "skip_revive", "all"):
            c = cell(land, 10, rn, n=600 if rn in ("expected", "skip_revive") else 150, seed0=1000)
            row.append(c["clear"])
            if rn == "expected":
                kill = c["boss"][2]
        lord_rows[land] = row
        att = [r for r in rows if r["land"] == land][-1]["attempts"]
        rv = "yes" if EXP_REVIVE[(land, 10)] else "no"
        hw = 1.96 * math.sqrt(row[1] * (1 - row[1]) / 600)
        print(f"| {land} | {row[0]*100:.0f}% | {row[1]*100:.1f}% ({EXP_RANKS[(land, 10)]}, {rv}) | {(row[1]-hw)*100:.1f} to {(row[1]+hw)*100:.1f}% | {row[2]*100:.1f}% ({EXP_RANKS_SKIP[(land, 10)]}) | "
              f"{row[3]*100:.0f}% | {att:.1f} | {fmt(kill,0)} ({S['LORD_KILL_TARGET_S'][land-1]}) |")
    print()
    print("No-Revive check on the levels, lands 4 to 8, 80 seeds a cell: first-attempt clear rate, expected rider / no Revive "
          "(95% interval about 11 points either way near 50% for one cell, about 5 for a mean of five).")
    print("| Land | L5 | L6 | L7 | L8 | L9 | Mean L5 to L9 |")
    print("|---|---|---|---|---|---|---|")
    for land in range(4, 9):
        cs = []
        for lv in range(5, 10):
            e = cell(land, lv, "expected", n=80, seed0=3000)["clear"]
            k = cell(land, lv, "skip_revive", n=80, seed0=3000)["clear"]
            cs.append((e, k))
        print(f"| {land} | " + " | ".join(f"{e*100:.0f} / {k*100:.0f}" for e, k in cs) +
              f" | {sum(e for e, _ in cs)/5*100:.0f} / {sum(k for _, k in cs)/5*100:.0f} |")
    print()
    print("What the Revive is worth in ranks: the no-Revive rider's lord clear rate if he had this much more gold in ranks instead (150 seeds; 95% interval about 8 points either way near 50%).")
    print("| Land | +15,000 (the price) | +45,000 | +90,000 | Ranks at +15,000 / +45,000 / +90,000 | Expected, Revive owned |")
    print("|---|---|---|---|---|---|")
    keep = dict(EXP_RANKS_SKIP)
    for land in range(4, 9):
        g0 = EXP_GOLD[(land, 10, 0)] * UPGRADE_SPEND_SHARE
        out, rk = [], []
        for extra in (15000, 45000, 90000):
            EXP_RANKS_SKIP[(land, 10)] = ranks_affordable(g0 + extra)
            rk.append(EXP_RANKS_SKIP[(land, 10)])
            out.append(cell(land, 10, "skip_revive", n=150, seed0=1000)["clear"])
        print(f"| {land} | " + " | ".join(f"{x*100:.0f}%" for x in out) + f" | {' / '.join(map(str, rk))} | {lord_rows[land][1]*100:.0f}% |")
    EXP_RANKS_SKIP.clear()
    EXP_RANKS_SKIP.update(keep)
    print()
    print("Where first attempts end, expected rider, 150 seeds: share of runs that die in the waves, a boss fight or the lord fight; Revive spent where "
          "(95% interval about 8 points either way near 50%).")
    print("| Land | Lord level: waves / boss / lord / clear | Revive spent in waves / fights | Level 7: waves / boss / clear |")
    print("|---|---|---|---|")
    for land in range(1, 9):
        out = []
        for lv in (10, 7):
            cnt = collections.Counter()
            rv = collections.Counter()
            for i in range(150):
                r = run_level(land, lv, "expected", 5000 + i)
                cnt["clear" if r["cleared"] else r["died_in"]] += 1
                if r["revive_used"]:
                    rv[r["revive_used"][0]] += 1
            out.append((cnt, rv))
        (c10, r10), (c7, _) = out
        pc = lambda c, k: f"{c[k] / 1.5:.0f}%"
        print(f"| {land} | {pc(c10,'waves')} / {pc(c10,'boss')} / {pc(c10,'lord')} / {pc(c10,'clear')} | "
              f"{pc(r10,'waves')} / {pc(r10,'fight')} | {pc(c7,'waves')} / {pc(c7,'boss')} / {pc(c7,'clear')} |")
    print()
    # LR44: what the opening bonus does to fight length
    print("LR44 opening bonus: median fight seconds, expected rider, 80 seeds, with the start values (0.50) and with none (0) "
          "(clear rate 95% interval about 11 points either way near 50%).")
    print("Boss = the first middle boss of level 5; lord = the lord of the land (from the entrance).")
    print("| Land | Boss, bonus 0.50 | Boss, none | Lord, bonus 0.50 | Lord, none | Lord clear rate 0.50 / none |")
    print("|---|---|---|---|---|---|")
    keep_b, keep_l = S["OPEN_BONUS_BOSS"], S["OPEN_BONUS_LORD"]
    for land in range(1, 9):
        vals = []
        for ob in (keep_b, 0.0):
            S["OPEN_BONUS_BOSS"] = S["OPEN_BONUS_LORD"] = ob
            cb = cell(land, 5, "expected", n=80, seed0=4000)
            cl = cell(land, 10, "expected", n=80, seed0=4000)
            vals.append((cb["boss"][0], cl["boss"][2], cl["clear"]))
        S["OPEN_BONUS_BOSS"], S["OPEN_BONUS_LORD"] = keep_b, keep_l
        print(f"| {land} | {fmt(vals[0][0],0)} | {fmt(vals[1][0],0)} | {fmt(vals[0][1],0)} | {fmt(vals[1][1],0)} | "
              f"{vals[0][2]*100:.0f}% / {vals[1][2]*100:.0f}% |")
    print()
    # LR48: healing from helper kills against the damage a fight deals
    cap_min = 60 * (S["MUTATION_HEAL_CAP_PER_S"] + S["KILL_HEAL_CAP_PER_S"])
    print(f"LR48 helper heal check. Most health a rider can regain from helper kills at the caps: "
          f"60 x ({S['MUTATION_HEAL_CAP_PER_S']} + {S['KILL_HEAL_CAP_PER_S']}) = {cap_min:.0f} health a minute.")
    print("Damage a fight deals per minute, 80 seeds (median of runs that spend 20 s or more in such fights):")
    print("| Land | Rider | Boss fights, levels 1 to 4 | Boss fights, levels 5 to 9 | Lord fight | Smallest, as a multiple of the cap |")
    print("|---|---|---|---|---|---|")
    heal_rows = {}
    for land, rn in [(l, x) for l in range(1, 9) for x in ("expected", "all")]:
        res = []
        for lvls, kind in (((1, 2, 3, 4), "boss"), ((5, 6, 7, 8, 9), "boss"), ((10,), "lord")):
            per = []
            for lv in lvls:
                for i in range(80 // len(lvls) + 1):
                    r = run_level(land, lv, rn, 6000 + i)
                    sec = r["fight_secs"].get(kind, 0)
                    if sec >= 20:
                        per.append(r["fight_lost"].get(kind, 0) / sec * 60)
            res.append(st.median(per) if per else None)
        heal_rows[(land, rn)] = res
        low = min(x for x in res if x is not None)
        print(f"| {land} | {rn} | {fmt(res[0],0)} | {fmt(res[1],0)} | {fmt(res[2],0)} | {low / cap_min:.2f} |")
    print()
    print("Checked samples for the screens (fixed seeds; Borderland Keep; gold rounded down per line as the exact rules' G3 says):")
    for title, d in checked_samples():
        if d is None:
            print(f"- {title}: no such run in 4,000 seeds")
            continue
        r, g = d["run"], d["settle"]
        end = r["died_at"] if r["died_at"] is not None else (900 + r["boss_kill_s"][-1] if d["level"] == 10 else 600)
        names = ", ".join(f"{SAMPLE_WEAPON_NAMES[w[0]]} {'evolved' if w[2] else 'rank ' + str(w[1])}" for w in r["build"])
        dmg = "; ".join(f"{SAMPLE_WEAPON_NAMES[k]} {int(v):,} ({v / max(1, end - r['wfrom'].get(k, 0)):.0f} DPS)"
                        for k, v in sorted(r["wdmg"].items(), key=lambda x: -x[1]))
        print(f"- {title}: seed {d['seed']}, rider {d['rider']} ({d['ranks']} ranks), time {mmss(end)}, kills {r['kills']:,}, "
              f"level reached {r['lvl']}, chests {r['chests']}, boss kill s {', '.join(str(int(x)) for x in r['boss_kill_s'])}")
        print(f"  Collected {g['collected']:,}; kept {g['kept']:,}; not kept {g['not_kept']:,}; survival bonuses {g['quarters']} x 25 = {g['survival']}; "
              f"clear bonus {g['clear']}; first-clear bonus {g['first']}; defeat floor {g['floor']}; total banked {g['total']:,}")
        for sec, lab in ((462, "07:42"), (899, "15:00")):
            if sec < (r["died_at"] or 10**6) and (d["level"] == 10 or sec < 600):
                row = at(r, sec)
                print(f"  At {lab}: health {row[1]:.0f} / {row[2]:.0f}, kills {row[3]:,}, gold collected {int(row[4]):,}, level {row[5]}, chests {row[6]}")
        if r["ring_left"]:
            left = r["ring_left"][1]
            print(f"  Defeat inside the {r['ring_left'][0]}'s ring (LR68): its health left {left * 100:.0f}% of the bar"
                  + (f", phase {1 if left > 2 / 3 else (2 if left > 1 / 3 else 3)} of 3 (marks at two thirds and one third)"
                     if r["ring_left"][0] == "lord" else ""))
        print(f"  Build at the end: {names}")
        print(f"  Damage by weapon over the run: {dmg}")
    print()
    om = opening_minute()
    print(f"Opening minute, land 1 level 1, no upgrades, 200 seeds: first card at {om['first_card_med']} s median "
          f"({om['first_card_min']} to {om['first_card_max']} s); bodies alive (least, median, most): "
          + "; ".join(f"{mmss(k)} {a} / {b} / {c}" for k, (a, b, c) in om["alive"].items()))
    cs = om["chest"]
    print(f"First chest, same runs (D45): earliest {mmss(cs[0])}, median {mmss(cs[len(cs) // 2])}, latest {mmss(cs[-1])}; "
          f"opened by 2:00 in {round(100 * sum(1 for x in cs if x <= 120) / om['n'])}% of runs (95% interval about 7 points either way near 50% at 200 seeds); no chest in {om['chest_none']} runs")
    fd, rank1 = first_defeat_table()
    print("First defeat on land 1 level 1 at or after the first boss (5:00), no upgrades, 200 seeds (LR58): gold banked by a defeat at that second.")
    print("Rank 1 prices: " + ", ".join(f"{k} {p}" for p, k in rank1))
    print("| Defeat at | Runs alive then | Least | Median | Most | Kinds whose rank 1 costs less than the least |")
    print("|---|---|---|---|---|---|")
    for t, nn, lo, md, hi, kinds in fd:
        print(f"| {mmss(t)} | {nn} | {lo:,} | {md:,} | {hi:,} | {kinds} |")
    print()
    log, sa, sb, sc = checked_story()
    print("Checked menu snapshots, one player's lands 1 and 2 on fixed seeds (30000 onward, one seed per attempt; "
          "75% of banked gold into ranks before each attempt, the rest kept; ranks bought in the buy order):")
    for ld, lv, sd, rk, cl, end, tot, bk in log:
        print(f"- Land {ld} level {lv}, seed {sd}, {rk} ranks: {'clear' if cl else 'defeat'} at {mmss(end)}, banked {tot:,}, total banked {bk:,}")
    if True:
        row = sa["row"]
        print(f"Snapshot A (levels 1 to 3 cleared, level 4 open and uncleared, ride saved at {mmss(row[0])}, seed {sa['seed']}): "
              f"total banked {sa['banked']:,}; ranks {sa['ranks']} ({sa['spent']:,} spent); wallet {sa['banked'] - sa['spent']:,}; "
              f"level 4 longest survived before this ride {mmss(sa['prior']) if sa['prior'] else 'none (first attempt)'}; ride: health {row[1]:.0f} / {row[2]:.0f}, kills {row[3]:,}, "
              f"gold collected {int(row[4]):,} (End the run keeps {sa['abandon']:,}), rider level {row[5]}, chests {row[6]}; "
              f"build {build_strip(row[7], row[8])}")
    if True:
        print(f"Snapshot B (levels 1 to 9 cleared, level 10 open): total banked {sb['banked']:,}; ranks {sb['ranks']} "
              f"({sb['spent']:,} spent); wallet {sb['banked'] - sb['spent']:,}; revealed and not bought: {', '.join(sb['revealed']) or 'none'}")
        for ld, sd, rk, bk, sp, left, ph, got in sb["lord_bars"]:
            if ld == 1:
                print(f"  Lord defeat in the ring (LR68), seed {sd}, {rk} ranks, {bk:,} banked before it: lord health left "
                      f"{left * 100:.0f}% of the bar, phase {ph} of 3 (marks at two thirds and one third)")
    print(f"Snapshot C (lands 1 and 2 cleared, land 3 level 1 open): total banked {sc['banked']:,}; ranks {sc['ranks']} "
          f"({sc['spent']:,} spent); wallet {sc['banked'] - sc['spent']:,}; revealed and not bought: {', '.join(sc['revealed'])}")
    bars = sb["lord_bars"]
    print(f"Lord defeats inside the ring in the checked story, every land (LR68): {len(bars)}")
    for ld, sd, rk, bk, sp, left, ph, got in bars:
        print(f"  Land {ld} lord, seed {sd}: {rk} ranks ({sp:,} spent), {bk:,} banked before it, wallet {bk - sp:,} before it; "
              f"the defeat banks {got:,} ({bk + got:,} banked after it, wallet {bk + got - sp:,} before the next buy); "
              f"lord health left {left * 100:.0f}% of the bar, phase {ph} of 3")
    for ld in sorted(set(b[0] for b in bars)):
        best = min(b[5] for b in bars if b[0] == ld)
        print(f"  Land {ld} lord, best bar on the level card after these defeats: {best * 100:.0f}% left")
    print("Ranks held, in the buy order (rank of each kind): A " + ", ".join(f"{k} {v}" for k, v in ranks_from_total(sa['ranks']).items() if v)
          + "; B " + ", ".join(f"{k} {v}" for k, v in ranks_from_total(sb['ranks']).items() if v)
          + "; C " + ", ".join(f"{k} {v}" for k, v in ranks_from_total(sc['ranks']).items() if v))
    print()
    ps = price_sheet()
    print("Price sheet (gold):", ", ".join(f"{k} {v:,}" for k, v in ps.items()))
    print("Upgrade rank prices (LR58): rank r of a kind costs base x weight r; weights",
          ", ".join(str(w) for w in UPGRADE_RANK_WEIGHT), "(they add up to 15). Ranks 1 to 5 by kind:",
          "; ".join(f"{k} " + ", ".join(f"{round(UPGRADE_BASE_PRICE[k] * w):,}" for w in UPGRADE_RANK_WEIGHT) for k in UPGRADE_KINDS))
    print("Bases:",
          ", ".join(f"{k} {v:,}" for k, v in UPGRADE_BASE_PRICE.items()))
    print("All 50 ranks:", f"{upgrade_cost(50):,}", "| Singles:", ", ".join(f"{k} {v:,}" for k, v in SINGLES.items()))
    left = ps["total"] - camp_gold
    rep = cell(8, 5, "all", n=60, seed0=9000, first_clear=False)
    per_run = rep["gold_clear"]
    print(f"Gold banked by the expected rider over the whole campaign: {camp_gold:,.0f}")
    print(f"Everything in the store plus every upgrade and single: {ps['total']:,}")
    alt = ps['total'] - ps['weapons'] + 3 * 200 + sum(FOUND_WEAPON_BASE + FOUND_WEAPON_STEP * (l - 1) for l in REVEAL_LANDS_PLAN)
    print(f"Same total if the eight weapons were revealed one per land in lands 1 to 8: {alt:,}")
    if REVIVE_BOUGHT_AT:
        rl, rv_lv, rg, ra = REVIVE_BOUGHT_AT[0]
        print(f"Revive (bought once, LR21): the expected rider owns it from land {rl} level {rv_lv}, attempt {ra} (gold earned so far {rg:,}).")
        if ra > 1:
            print(f"  He is beaten {ra - 1} time{'s' if ra > 2 else ''} at land {rl} level {rv_lv}, buys the Revive between attempts with the gold those defeats paid, "
                  f"and comes back with a second life. The lords table reads the first attempt of each lord, so it shows land {rl}'s lord without it.")
    else:
        print("Revive: never bought by the expected rider.")
    print(f"A replay of land 8 level 5 with all upgrades (no first-clear bonus) pays {round(per_run):,} gold in about 12 minutes")
    if left > 0:
        runs = left / per_run
        print(f"Gold still to earn after the campaign: {left:,.0f} = {runs:.0f} such replays = {runs*12/60:.1f} hours")
        print(f"Owning everything: about {tot_hours + runs*12/60:.1f} hours of play in total")
    else:
        print("The campaign alone pays for everything.")
    print()
    print("Where the expected rider's gold goes (75% to upgrades before anything else):")
    print("| Land end | Gold banked so far | Spent on upgrades | Ranks owned | Left for singles, weapons and looks |")
    print("|---|---|---|---|---|")
    for land in range(1, 9):
        g = land_end_gold[land]
        r = ranks_affordable(g * UPGRADE_SPEND_SHARE)
        spent = upgrade_cost(r)
        print(f"| {land} | {g:,.0f} | {spent:,} | {r} | {g - spent:,.0f} |")
    print()
    print("Weapon budgets: damage per second at ranks 1 to 5 and evolved, before any upgrade or relic")
    print("| Kind | Per target r1 | r2 | r3 | r4 | r5 | Evolved | Typical targets | Crowd DPS r1 | Crowd DPS evolved | Boss DPS r1 | Boss DPS evolved |")
    print("|---|---|---|---|---|---|---|---|---|---|---|---|")
    for k, (pt, tg, bs) in WEAPON_KINDS.items():
        rm = S["RANK_MULT"]
        ev = S["EVOLVED_MULT"]
        print(f"| {k} | {pt:.1f} | {pt*rm[1]:.1f} | {pt*rm[2]:.1f} | {pt*rm[3]:.1f} | {pt*rm[4]:.1f} | {pt*ev:.1f} | "
              f"{tg} | {pt*tg:.0f} | {pt*ev*tg*S['EVOLVED_TARGETS']:.0f} | {pt*bs:.1f} | {pt*ev*bs:.0f} |")
    rng = random.Random(1)
    b = Build(rng)
    b.weapons = [[i, 5, i < 2] for i in range(6)]
    b.relics = [[i, 5] for i in range(6)]
    for nm, up in (("no upgrades", {k: 0 for k in UPGRADE_KINDS}),
                   ("all upgrades", {k: 5 for k in UPGRADE_KINDS})):
        cr, bo, _ = b.dps(up, 150)
        print(f"Full build at minute 10 (6 weapons rank 5 with 2 evolved, 6 relics rank 5), {nm}: "
              f"crowd {cr:,.0f} DPS, boss {bo:,.0f} DPS")
    b.weapons = [[i, 5, True] for i in range(6)]
    cr, bo, _ = b.dps({k: 5 for k in UPGRADE_KINDS}, 150)
    print(f"Ceiling (all six evolved, all upgrades): crowd {cr:,.0f} DPS, boss {bo:,.0f} DPS")
    b2 = Build(rng)
    cr, bo, _ = b2.dps({k: 0 for k in UPGRADE_KINDS}, 15)
    print(f"Start of a run (Greatsword rank 1, no upgrades, 15 enemies alive): crowd {cr:,.1f} DPS, boss {bo:,.1f} DPS")
    print()
    print("Settings used:")
    for k, v in S.items():
        print(f"  {k} = {v}")
    print("  UPGRADE_SPEND_SHARE =", UPGRADE_SPEND_SHARE)
    print("  GIANT_FIGHTS (land: (level, place)) =", GIANT_FIGHTS)


if __name__ == "__main__":
    main()
