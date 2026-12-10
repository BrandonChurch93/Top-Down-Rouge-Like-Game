// THE GREATSWORD, THE STARTER (the weapon every ride begins with: the first row of the armoury's order):
// FOUR CLAUSES OF THE PLAN THAT NO TEST OF THIS FOLDER HELD. Found by throwaway changes of
// src/sim/weapons/greatsword.ts, each put back (work/reports/weapons_builder.md, the section of this file):
// with the change laid, the tests of this folder that were run stayed green. Tests alone: no file of the
// game is moved, the rules stand as built, and each test here reads what it expects from the data.
//
// (1) THE SCALE OF A SHORT ATTACK. game-plan/BALANCE-weapons.md l.79 (`weapon_anim_scale_rule`: "the attack
//     animation (wind-up, hit span, end) keeps its authored length unless the period is shorter than the end
//     time; then every timing of that attack is multiplied by period divided by the end time"); l.124 (the
//     cuts' times; the evolved circle's own end); game-plan/BALANCE-build.md l.35 (the period:
//     max(cooldown_min_s, row period / (1 + p_attack_speed + Hourglass))). The data reaches the rule on this
//     weapon: with every rank of attack speed a build can hold the evolved row's period is shorter than its
//     three cuts take.
// (2) THE EDGES OF THE TWO SIDE CUTS. BALANCE-weapons.md l.124 ("Cut 1 (left side) sweeps from (arc minus
//     10) deg left of facing to 10 deg right ...; cut 2 (right side) mirrors it"; angles "positive to the
//     knight's left", l.120); l.160 (`w_greatsword_overlap_deg`: "the two side cuts overlap across the front
//     by this much so the front has no gap; a foe takes at most one side cut in one attack (the first that
//     reaches it)").
// (3) AREA. BALANCE-weapons.md l.172 ("Area scales the radius, not the arc"); BALANCE-build.md l.36
//     ("scaled_length = base_length x min(area_mult_cap, 1 + p_area + Grimoire) ... Angles and hit counts do
//     not scale. For any rider-centred radial attack, cap the outer radius to max(authored_radius,
//     area_local_short_side_share x viewport_short_L)").
// (4) THE BLEED OF A CUT. BALANCE-weapons.md l.161 ("every cut that lands adds one Bleed stack"), the row's
//     own timer `w_greatsword_bleed_s`; BALANCE-build.md l.85 ("`status_bleed_dps_share` = 0.04 of its source
//     basis per s per stack"; "New entries first tick after `status_dot_tick_s` and tick at expiry before
//     ending"); l.34 (the basis: "D = row_hit x (1 + p_damage + Whetstone)").
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW): no test here is about the
// view. Every loop is a count of ticks. No number of the game is typed: every length, angle and time is read
// from the data; the builds are made by the game's own `rebuild`.
import { describe, expect, it, vi } from 'vitest';
import { dataTableNumbers, proseNumber, settingNumber, settings } from '../../../src/data/index';
import type { Enemy, Slot, WeaponShape } from '../../../src/sim/contract/index';
import { DEG, LEFT, facingAngle } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { checkRows, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'greatsword';
const rows = checkRows(ID);
/** The attacks a timeline is watched for: the first, and the one a period after it. The test's own count. */
const ATTACKS = 2;
/** The test's own nudge of an angle either side of an edge: one degree, the unit itself. No number of the game. */
const NUDGE = DEG;
/** The test's own placing of a body: the middle of a length or of an angle. No number of the game. */
const half = (whole: number) => whole / 2;

const cooldown = (r: CheckRow) => rowSetting('w_greatsword_cooldown_s', r);
const damage = (r: CheckRow) => rowSetting('w_greatsword_damage', r);
const reach = (r: CheckRow) => rowSetting('w_greatsword_radius_L', r);
const arc = (r: CheckRow) => rowSetting('w_greatsword_arc_deg', r) * DEG;
const bleedS = (r: CheckRow) => rowSetting('w_greatsword_bleed_s', r);
const sideCuts = settingNumber('w_greatsword_cuts');
const circleOf = (r: CheckRow) => (r.form === 'evolved' && settings['w_greatsword_circle_cut_evolved'].value === true ? 1 : 0);
const cutsOf = (r: CheckRow) => sideCuts + circleOf(r);

/** The window of cut `i` (from 0) at its authored length, in seconds from the attack's start (l.124). */
const WINDOWS = [
  ['w_greatsword_cut1_hit_from_s', 'w_greatsword_cut1_hit_to_s'],
  ['w_greatsword_cut2_hit_from_s', 'w_greatsword_cut2_hit_to_s'],
  ['w_greatsword_cut3_hit_from_s', 'w_greatsword_cut3_hit_to_s'],
] as const;
const windowOf = (i: number): [number, number] => [proseNumber(WINDOWS[i]![0]), proseNumber(WINDOWS[i]![1])];
/** The attack's end at its authored length: the side cuts' own, or the circle's where the row has it (l.124). */
const endOf = (r: CheckRow) => (circleOf(r) ? proseNumber('w_greatsword_cut3_end_s') : settingNumber('w_greatsword_anim_s'));
/** How far cut 1 reaches past the facing to the right, and how far short of its arc to the left (l.124), in the state's unit. */
const toRight = proseNumber('w_greatsword_cut1_to_right_deg') * DEG;
const arcMinus = proseNumber('w_greatsword_cut1_arc_minus_deg') * DEG;

type Upgrade = 'up_attack_speed' | 'up_area' | 'up_damage';
type Relic = 'relic_hourglass' | 'relic_grimoire' | 'relic_whetstone';
/** What a build holds the most of: each is the forge's permanent upgrade and the relic of the same stat. */
const MOST: Record<'speed' | 'area' | 'damage', [Upgrade, Relic]> = {
  speed: ['up_attack_speed', 'relic_hourglass'],
  area: ['up_area', 'relic_grimoire'],
  damage: ['up_damage', 'relic_whetstone'],
};

/**
 * The Greatsword of a row in a build that holds the most of the named stats the data can give: every rank the
 * forge sells of the permanent upgrade (the table's prices, one a rank) and the relic at its last rank, made
 * by the game's own `rebuild`. As the bed of every weapon's test (helper.ts): no crit, no line of the mount.
 */
function built(r: CheckRow, ...most: (keyof typeof MOST)[]): WeaponFixture {
  const fx = weaponFixture(ID, r.rank, r.form);
  const ranks: Record<string, number> = {};
  const relics: Slot[] = [];
  for (const stat of most) {
    const [upgrade, relic] = MOST[stat];
    ranks[upgrade] = dataTableNumbers('upgrades', upgrade, 'Rank 1 to 5 prices').length;
    relics.push({ item: relic, rank: settingNumber('rank_cap'), form: 'base', since: fx.state.clock.tick, own: {} });
  }
  fx.state.meta.start.permanentRanks = { ...fx.state.meta.start.permanentRanks, ...ranks };
  fx.state.build.relics = relics;
  weapons.rebuild(fx.state, fx.ctx);
  fx.state.build.derived.critChancePct = 0;
  fx.state.build.mutation = {};
  return fx;
}

/** The period of a row at an attack rate, in seconds (BALANCE-build.md l.35). */
const periodOf = (r: CheckRow, rate: number) => Math.max(settingNumber('cooldown_min_s'), cooldown(r) / rate);
/** The plan's scale of a row's attack at an attack rate (BALANCE-weapons.md l.79), by the rule's own words. */
function scaleOf(r: CheckRow, rate: number): number {
  const period = periodOf(r, rate);
  const end = endOf(r);
  return period < end ? period / end : 1;
}

/** A still body at the plan's angle `a` from the facing (positive to the knight's left, l.120), `far` from the knight. */
function at(fx: WeaponFixture, a: number, far: number): Enemy {
  const turned = facingAngle(fx.state) + a * LEFT;
  return still(fx, Math.cos(turned) * far, Math.sin(turned) * far);
}

/** The Greatsword's shapes that stand on tick `t`, as the scene is told them. */
const shown = (fx: WeaponFixture, t: number): WeaponShape[] => fx.state.shapes.filter((s) => s.weapon === ID && s.from <= t && t <= s.until);

/** The two edges of a sector in the state's angles, the lesser first. */
function edges(s: WeaponShape): [number, number] {
  if (s.shape.kind !== 'sector') throw new Error(`the Greatsword shows a ${s.shape.kind}, no sector`);
  return [s.shape.dir - s.shape.halfAngle, s.shape.dir + s.shape.halfAngle];
}

/** The two edges the plan gives side cut `i` (from 0), in the state's angles, the lesser first: cut 1 by l.124, cut 2 its mirror. */
function planEdges(fx: WeaponFixture, r: CheckRow, i: number): [number, number] {
  // Cut 1 is the left side (l.124), the plan's positive angles; cut 2 mirrors it.
  const side = i === 0 ? 1 : -1;
  const a = facingAngle(fx.state) + side * LEFT * (arc(r) - arcMinus);
  const b = facingAngle(fx.state) - side * LEFT * toRight;
  return [Math.min(a, b), Math.max(a, b)];
}

/** The direct hits of the Greatsword so far: a cut's own, no tick of a Bleed. */
const cuts = (fx: WeaponFixture) => fx.hits.filter((h) => h.weapon === ID && h.kind !== 'status');
/** The ticks of a Bleed paid so far. */
const bled = (fx: WeaponFixture) => fx.hits.filter((h) => h.weapon === ID && h.kind === 'status');

describe('the Greatsword: the scale of a short attack (BALANCE-weapons.md l.79, l.124; BALANCE-build.md l.35)', () => {
  it('the data reaches the rule: with the most attack speed a build can hold, the evolved row\'s period is shorter than its attack', () => {
    const evolved = rows.at(-1)!;
    expect(evolved.form).toBe('evolved');
    const most = built(evolved, 'speed').state.build.derived.attackRateMult;
    expect(most).toBeGreaterThan(1);
    expect(scaleOf(evolved, most)).toBeLessThan(1);
  });

  for (const r of rows) {
    it(`${r.label} at the most attack speed: every cut is told from the attack's start or the end of the cut before it and live for its window, each time multiplied by period over end where the period is the shorter`, () => {
      const fx = built(r, 'speed');
      const rate = fx.state.build.derived.attackRateMult;
      const scale = scaleOf(r, rate);
      const period = fx.ctx.ticks(periodOf(r, rate));
      // What the plan's rule gives each tick of an attack that starts at `start`: the phases of the cuts shown.
      const planned = (start: number, t: number): string[] => {
        const phases: string[] = [];
        let tellFrom = start;
        for (let i = 0; i < cutsOf(r); i++) {
          const [from, to] = windowOf(i);
          const hitFrom = start + fx.ctx.ticks(from * scale);
          const hitTo = start + fx.ctx.ticks(to * scale);
          if (t >= tellFrom && t < hitFrom) phases.push('tell');
          else if (t >= hitFrom && t < hitTo) phases.push('live');
          tellFrom = hitTo;
        }
        return phases.sort();
      };
      // The attack is over inside its period, so one attack's cuts never stand beside the next one's.
      expect(fx.ctx.ticks(windowOf(cutsOf(r) - 1)[1] * scale)).toBeLessThanOrEqual(period);
      for (let t = 0; t < period * ATTACKS; t++) {
        run(fx, 1);
        const start = t - (t % period);
        expect(shown(fx, t).map((s) => s.phase).sort(), `tick ${t}`).toEqual(planned(start, t));
      }
    });

    it(`${r.label} at the most attack speed: a foe on each side takes its cut on the first tick of the cut's window so scaled, attack after attack a period apart${circleOf(r) ? '; the circle hits both again inside the same period' : ''}`, () => {
      const fx = built(r, 'speed');
      const rate = fx.state.build.derived.attackRateMult;
      const scale = scaleOf(r, rate);
      const period = fx.ctx.ticks(periodOf(r, rate));
      const left = at(fx, half(arc(r)), half(reach(r)));
      const right = at(fx, -half(arc(r)), half(reach(r)));
      run(fx, period * ATTACKS);
      const want: { tick: number; enemyId: number }[] = [];
      for (let n = 0; n < ATTACKS; n++) {
        const start = n * period;
        want.push({ tick: start + fx.ctx.ticks(windowOf(0)[0] * scale), enemyId: left.id });
        want.push({ tick: start + fx.ctx.ticks(windowOf(1)[0] * scale), enemyId: right.id });
        if (circleOf(r)) for (const e of [left, right]) want.push({ tick: start + fx.ctx.ticks(windowOf(sideCuts)[0] * scale), enemyId: e.id });
      }
      expect(cuts(fx).map((h) => ({ tick: h.tick, enemyId: h.enemyId }))).toEqual(want);
      for (const h of cuts(fx)) expect(h.amount).toBe(damage(r));
    });
  }
});

describe('the Greatsword: the edges of the two side cuts (BALANCE-weapons.md l.120, l.124, l.160)', () => {
  it('the plan\'s two lines agree: cut 1 crosses the front by half the overlap, and stops as far short of its arc on its own side', () => {
    const overlap = settingNumber('w_greatsword_overlap_deg') * DEG;
    expect(toRight + toRight).toBeCloseTo(overlap);
    expect(arcMinus).toBeCloseTo(toRight);
    // The nudge of these tests lies inside the crossing, and a side cut is wider than its crossing.
    expect(NUDGE).toBeLessThan(toRight);
    for (const r of rows) expect(arc(r) - arcMinus).toBeGreaterThan(toRight + NUDGE);
  });

  for (const r of rows) {
    it(`${r.label}: the left cut lies from (arc minus the row's crossing) on his left to the crossing on his right, the right cut its mirror, each round the knight to the row's radius`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const period = fx.ctx.ticks(cooldown(r));
      const seen: [number, number][][] = Array.from({ length: sideCuts }, () => []);
      for (let t = 0; t < period; t++) {
        run(fx, 1);
        for (let i = 0; i < sideCuts; i++) {
          const [from, to] = windowOf(i);
          if (t < fx.ctx.ticks(from) || t >= fx.ctx.ticks(to)) continue;
          const live = shown(fx, t).filter((s) => s.phase === 'live');
          expect(live.length, `tick ${t}`).toBe(1);
          const s = live[0]!.shape;
          if (s.kind !== 'sector') throw new Error(`the Greatsword shows a ${s.kind}, no sector`);
          expect([s.x, s.y, s.rInner, s.rOuter]).toEqual([fx.state.rider.pos.x, fx.state.rider.pos.y, 0, reach(r)]);
          seen[i]!.push(edges(live[0]!));
        }
      }
      for (let i = 0; i < sideCuts; i++) {
        const [from, to] = windowOf(i);
        expect(seen[i]!.length).toBe(fx.ctx.ticks(to) - fx.ctx.ticks(from));
        const [lo, hi] = planEdges(fx, r, i);
        for (const [a, b] of seen[i]!) {
          expect(a).toBeCloseTo(lo);
          expect(b).toBeCloseTo(hi);
        }
      }
    });

    it(`${r.label}: a foe just inside an edge is cut and one just outside it is not; in the crossing the left cut takes the foe and the right cut passes it by; just past the crossing the right cut is the first to reach`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const far = half(reach(r));
      const span = arc(r) - arcMinus;
      const leftIn = at(fx, span - NUDGE, far);
      const leftOut = at(fx, span + NUDGE, far);
      const crossing = at(fx, -(toRight - NUDGE), far);
      const past = at(fx, -(toRight + NUDGE), far);
      const rightIn = at(fx, -(span - NUDGE), far);
      const rightOut = at(fx, -(span + NUDGE), far);
      run(fx, fx.ctx.ticks(cooldown(r)));
      const first = fx.ctx.ticks(windowOf(0)[0]);
      const second = fx.ctx.ticks(windowOf(1)[0]);
      const want = [
        { tick: first, enemyId: leftIn.id }, { tick: first, enemyId: crossing.id },
        { tick: second, enemyId: past.id }, { tick: second, enemyId: rightIn.id },
      ];
      // The circle is a hit of its own on every body round him, the two no side cut reached among them.
      if (circleOf(r)) for (const e of [leftIn, leftOut, crossing, past, rightIn, rightOut]) want.push({ tick: fx.ctx.ticks(windowOf(sideCuts)[0]), enemyId: e.id });
      expect(cuts(fx).map((h) => ({ tick: h.tick, enemyId: h.enemyId }))).toEqual(want);
    });
  }
});

describe('the Greatsword: Area scales the radius, not the arc (BALANCE-weapons.md l.172; BALANCE-build.md l.36)', () => {
  /** The radius the plan gives a row under the build's Area: scaled, then held to the greater of its own length and the window's share. */
  const grown = (fx: WeaponFixture, r: CheckRow): number => {
    const window = fx.state.view.base;
    const cap = Math.max(reach(r), settingNumber('area_local_short_side_share') * Math.min(window.w, window.h));
    return Math.min(reach(r) * fx.state.build.derived.areaMult, cap);
  };

  for (const r of rows) {
    it(`${r.label} with the most Area: each side cut reaches the grown radius between the same two edges as with none`, () => {
      const fx = built(r, 'area');
      expect(fx.state.build.derived.areaMult).toBeGreaterThan(1);
      const radius = grown(fx, r);
      expect(radius).toBeGreaterThan(reach(r));
      const period = fx.ctx.ticks(cooldown(r));
      let lives = 0;
      for (let t = 0; t < period; t++) {
        run(fx, 1);
        for (let i = 0; i < sideCuts; i++) {
          const [from, to] = windowOf(i);
          if (t < fx.ctx.ticks(from) || t >= fx.ctx.ticks(to)) continue;
          const live = shown(fx, t).filter((s) => s.phase === 'live');
          expect(live.length, `tick ${t}`).toBe(1);
          const s = live[0]!.shape;
          if (s.kind !== 'sector') throw new Error(`the Greatsword shows a ${s.kind}, no sector`);
          expect(s.rOuter).toBeCloseTo(radius);
          const [lo, hi] = planEdges(fx, r, i);
          expect(edges(live[0]!)[0]).toBeCloseTo(lo);
          expect(edges(live[0]!)[1]).toBeCloseTo(hi);
          lives += 1;
        }
      }
      expect(lives).toBeGreaterThan(0);
    });

    it(`${r.label}: a foe between the row's radius and the grown one is cut with the most Area and not with none; one as far just outside the arc's edge is cut by no side cut`, () => {
      const wide = built(r, 'area');
      const far = half(reach(r) + grown(wide, r));
      expect(far).toBeGreaterThan(reach(r));
      const hitBy = (fx: WeaponFixture): number[] => {
        const inside = at(fx, half(arc(r)), far);
        const outside = at(fx, arc(r) - arcMinus + NUDGE, far);
        // The side cuts alone: the watch ends before the circle's window, where the row has one.
        run(fx, fx.ctx.ticks(windowOf(sideCuts - 1)[1]));
        return cuts(fx).map((h) => [inside.id, outside.id].indexOf(h.enemyId));
      };
      expect(hitBy(wide)).toEqual([0]);
      expect(hitBy(weaponFixture(ID, r.rank, r.form))).toEqual([]);
    });
  }
});

describe('the Greatsword: the Bleed of a cut (BALANCE-weapons.md l.161; BALANCE-build.md l.34, l.85)', () => {
  for (const r of rows) {
    it(`${r.label} with the most Damage: one cut lays the setting's stacks; each pays its share of the hit's basis, the row's damage times the build's, every status tick until the row's timer ends, the last at the expiry`, () => {
      const fx = built(r, 'damage');
      const mult = fx.state.build.derived.damageMult;
      expect(mult).toBeGreaterThan(1);
      const foe = at(fx, half(arc(r)), half(reach(r)));
      const struck = fx.ctx.ticks(windowOf(0)[0]);
      run(fx, struck + 1);
      expect(cuts(fx).map((h) => ({ tick: h.tick, enemyId: h.enemyId, amount: h.amount }))).toEqual([{ tick: struck, enemyId: foe.id, amount: damage(r) * mult }]);
      const stacks = settingNumber('w_greatsword_bleed_stacks_per_hit');
      expect((foe.status['bleed'] as unknown[]).length).toBe(stacks);
      // The body is carried out of every cut's reach by the test's hand: the one cut's Bleed pays alone.
      foe.pos = { x: foe.pos.x + fx.state.view.base.w, y: foe.pos.y };
      foe.prev = { ...foe.pos };
      const life = fx.ctx.ticks(bleedS(r));
      const every = fx.ctx.ticks(settingNumber('status_dot_tick_s'));
      run(fx, life + every);
      expect(cuts(fx).length).toBe(1);
      const want: number[] = [];
      for (let t = struck + every; t <= struck + life; t += every) for (let s = 0; s < stacks; s++) want.push(t);
      expect(want.length).toBeGreaterThan(0);
      expect(want.at(-1)).toBe(struck + life);
      expect(bled(fx).map((h) => h.tick)).toEqual(want);
      const share = settingNumber('status_bleed_dps_share') * settingNumber('status_dot_tick_s');
      for (const h of bled(fx)) {
        expect(h.enemyId).toBe(foe.id);
        expect(h.amount).toBeCloseTo(damage(r) * mult * share);
      }
      expect(foe.status['bleed']).toBeUndefined();
    });
  }
});
