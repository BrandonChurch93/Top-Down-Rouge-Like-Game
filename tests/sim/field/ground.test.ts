// S9 of work/PHASE-1-MAP.md, 3.8: gem_merge_over + 1 gems on the ground leave gem_merge_over objects and no
// experience is lost. With it: collection in reach and the pull, experience through cards.gainXp, gold
// credit by the land and the Gold gain, what a body leaves (and ruling O14: a field clearing), the quarter
// marks, a touched chest, food and the breakable props. No expected number is typed.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { proseNumber, settingNumber } from '../../../src/data/index';
import { STEER_GRID, stepSeconds, stubModules, ticksOf } from '../../../src/sim/contract/index';
import type { EnemyHit } from '../../../src/sim/contract/index';
import { LINE, PICKUP, PROP, field, gemTier, landGoldFactor, pullSpeed } from '../../../src/sim/field/index';
import { cellSide, solidsNear } from '../../../src/sim/field/solids';
import { rider } from '../../../src/sim/rider/index';
import { ROOT, body } from '../rider/helpers';
import { fieldFixture, tick } from './helpers';
import type { FieldFixture } from './helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const CAP = settingNumber('gem_merge_over');
const TOUCH = settingNumber('pickup_collect_radius_L');
/** The regulars marked to carry food, of the field's own part. */
const foodCarriers = (f: FieldFixture): number[] => (f.state.field.own as unknown as { foodCarriers: number[] }).foodCarriers;
const sumXp = (f: FieldFixture) => f.state.field.gems.reduce((n, g) => n + g.xp, 0);
/** A place out of the rider's reach and out of the view, the i-th of a row: past the window itself (view.base), so past whatever the field shows of it. */
const farPlace = (f: FieldFixture, i: number) => ({ x: f.state.view.base.w + i, y: f.state.view.base.h });

describe('the gem merge (BALANCE-build.md l.134)', () => {
  it('gem_merge_over + 1 gems leave gem_merge_over objects, and no experience is lost', () => {
    const f = fieldFixture();
    const xp = settingNumber('xp_fodder');
    for (let i = 0; i < CAP + 1; i++) field.place(f.state, f.ctx, { kind: 'gem', pos: farPlace(f, i), xp });
    expect(f.state.field.gems.length).toBe(CAP);
    expect(sumXp(f)).toBe((CAP + 1) * xp);
    tick(f);
    expect(f.state.field.gems.length).toBe(CAP);
    expect(sumXp(f)).toBe((CAP + 1) * xp);
    expect(f.xp).toEqual([]);
  });

  it('with no large gem the nearest gem is promoted and takes the new experience; nothing moves', () => {
    const f = fieldFixture();
    const xp = settingNumber('xp_fodder');
    for (let i = 0; i < CAP; i++) field.place(f.state, f.ctx, { kind: 'gem', pos: farPlace(f, i), xp });
    const large = f.ctx.data.numbers('gem_tier_breaks').length;
    expect(f.state.field.gems.every((g) => g.tier < large)).toBe(true);
    const at = Math.floor(CAP / 2);
    const target = f.state.field.gems[at]!;
    const where = { ...target.pos };
    field.place(f.state, f.ctx, { kind: 'gem', pos: { x: where.x, y: where.y + TOUCH }, xp });
    expect(target.xp).toBe(xp + xp);
    expect(target.tier).toBe(large);
    expect(target.pos).toEqual(where);
    // The next one joins the large gem, though another gem lies nearer its source.
    const last = f.state.field.gems[CAP - 1]!;
    field.place(f.state, f.ctx, { kind: 'gem', pos: { ...last.pos }, xp });
    expect(last.xp).toBe(xp);
    expect(target.xp).toBe(xp + xp + xp);
    expect(f.state.field.gems.length).toBe(CAP);
  });

  it('step 15 holds the cap for a list another hand has filled', () => {
    const f = fieldFixture();
    const xp = settingNumber('xp_light');
    for (let i = 0; i < CAP + CAP; i++) f.state.field.gems.push({ id: i, pos: farPlace(f, i), xp, tier: gemTier(f.ctx, xp) });
    tick(f);
    expect(f.state.field.gems.length).toBe(CAP);
    expect(sumXp(f)).toBe((CAP + CAP) * xp);
  });

  it('a gem\'s tier follows gem_tier_breaks', () => {
    const f = fieldFixture();
    const breaks = f.ctx.data.numbers('gem_tier_breaks');
    expect(gemTier(f.ctx, settingNumber('xp_fodder'))).toBe(0);
    breaks.forEach((b, i) => {
      expect(gemTier(f.ctx, b)).toBe(i);
      expect(gemTier(f.ctx, b + settingNumber('xp_fodder'))).toBe(i + 1);
    });
    expect(gemTier(f.ctx, settingNumber('xp_elite'))).toBe(breaks.length);
  });

  it('loose gold: gold_pickup_field_cap + 1 objects leave the cap, and no gold is lost', () => {
    const f = fieldFixture();
    const cap = settingNumber('gold_pickup_field_cap');
    for (let i = 0; i < cap + 1; i++) field.place(f.state, f.ctx, { kind: 'coin', pos: farPlace(f, i), gold: settingNumber('coin'), line: LINE.coin });
    expect(f.state.field.coins.length).toBe(cap);
    expect(f.state.field.coins.reduce((n, c) => n + c.gold, 0)).toBe((cap + 1) * settingNumber('coin'));
  });
});

describe('collection (BALANCE-build.md l.118)', () => {
  const reach = settingNumber('pickup_reach_L');
  const step = settingNumber('pickup_pull_speed_L_s') * stepSeconds();
  /** The step of a pulled thing that has flown `age` ticks: the pull's first speed, rising to the ramp's (FEEL l.194). */
  const AFTER = ticksOf(proseNumber('pickup_pull_ramp_after_s'));
  const stepAt = (age: number): number =>
    (settingNumber('pickup_pull_speed_L_s') + (proseNumber('pickup_pull_ramp_speed_L_s') - settingNumber('pickup_pull_speed_L_s')) * Math.min(1, age / AFTER)) * stepSeconds();
  /** The ticks a thing at a distance flies before it is taken. */
  function flight(d: number): number {
    let n = 1;
    let left = d;
    for (let age = 0; left > TOUCH + stepAt(age); age++) {
      left -= stepAt(age);
      n += 1;
    }
    return n;
  }

  it('the pull starts at pickup_pull_speed_L_s and rises evenly to the ramp\'s speed at the ramp\'s time, then holds it (FEEL l.194, l.486)', () => {
    const f = fieldFixture();
    const first = settingNumber('pickup_pull_speed_L_s');
    const top = proseNumber('pickup_pull_ramp_speed_L_s');
    expect(top).toBe(proseNumber('pickup_pull_ramps_to_L_s'));
    expect(top).toBeGreaterThan(first);
    expect(AFTER).toBeGreaterThan(1);
    expect(pullSpeed(f.ctx, 0)).toBe(first);
    expect(pullSpeed(f.ctx, AFTER)).toBe(top);
    expect(pullSpeed(f.ctx, AFTER + AFTER)).toBe(top);
    for (let age = 1; age <= AFTER; age++) {
      expect(pullSpeed(f.ctx, age)).toBeGreaterThan(pullSpeed(f.ctx, age - 1));
      expect(pullSpeed(f.ctx, age)).toBe(first + (top - first) * (age / AFTER));
    }
    // It always overtakes the knight at the cap of his speed (FEEL l.194).
    expect(first).toBeGreaterThan(settingNumber('mount_speed_cap_L_s'));
  });

  it('a pulled gem flies each tick by the speed of its own flight: a long flight is taken sooner than at the first speed', () => {
    const f = fieldFixture();
    // The flight's length: half the window itself (view.base), whatever zoom the field shows, so the flight outlasts the ticks read.
    const far = f.state.view.base.w / 2;
    f.state.build.derived.pickupRadius = far;
    field.place(f.state, f.ctx, { kind: 'gem', pos: { x: far, y: 0 }, xp: settingNumber('xp_fodder') });
    // A second gem comes into reach later: its flight starts at the first speed again.
    const late = { x: 0, y: far + stepAt(0) };
    field.place(f.state, f.ctx, { kind: 'gem', pos: { ...late }, xp: settingNumber('xp_fodder') });
    let at = far;
    for (let age = 0; age < AFTER + AFTER; age++) {
      tick(f);
      at -= stepAt(age);
      expect(f.state.field.gems[0]!.pos.x).toBeCloseTo(at, 12);
      expect(f.state.field.gems[1]!.pos).toEqual(late);
    }
    f.state.build.derived.pickupRadius = far + stepAt(0);
    tick(f);
    expect(f.state.field.gems[1]!.pos.y).toBeCloseTo(late.y - stepAt(0), 12);
    expect(f.state.field.gems[0]!.pos.x).toBeCloseTo(at - stepAt(AFTER), 12);
    // The whole flight in ticks, against a flight at the first speed throughout.
    const g = fieldFixture();
    g.state.build.derived.pickupRadius = far;
    field.place(g.state, g.ctx, { kind: 'gem', pos: { x: far, y: 0 }, xp: settingNumber('xp_fodder') });
    const n = flight(far);
    tick(g, n - 1);
    expect(g.xp).toEqual([]);
    tick(g);
    expect(g.xp.length).toBe(1);
    expect(n).toBeLessThan(Math.ceil((far - TOUCH) / step));
  });

  it('a coin is pulled by the same ramp, and a save in mid-flight keeps each thing\'s speed', () => {
    const f = fieldFixture();
    const far = f.state.view.w / 2;
    f.state.build.derived.pickupRadius = far;
    field.place(f.state, f.ctx, { kind: 'coin', pos: { x: -far, y: 0 }, gold: settingNumber('coin'), line: LINE.coin });
    tick(f, AFTER);
    // The field's own part is plain data: the same state through JSON flies on the same.
    const again = fieldFixture();
    again.state.build.derived.pickupRadius = far;
    again.state.field = JSON.parse(JSON.stringify(f.state.field)) as typeof f.state.field;
    again.state.nextId = { ...f.state.nextId };
    tick(f);
    tick(again);
    let at = far;
    for (let age = 0; age <= AFTER; age++) at -= stepAt(age);
    expect(f.state.field.coins[0]!.pos.x).toBeCloseTo(-at, 12);
    expect(again.state.field.coins).toEqual(f.state.field.coins);
    expect(again.state.field.own).toEqual(f.state.field.own);
  });

  it('a gem in reach flies to the rider at pickup_pull_speed_L_s and gives its experience to cards.gainXp on arrival', () => {
    const f = fieldFixture();
    expect(f.state.build.derived.pickupRadius).toBe(reach);
    const xp = settingNumber('xp_medium');
    field.place(f.state, f.ctx, { kind: 'gem', pos: { x: reach, y: 0 }, xp });
    const n = flight(reach);
    expect(n).toBeGreaterThan(1);
    tick(f);
    expect(f.state.field.gems[0]!.pos.x).toBeCloseTo(reach - step, 12);
    expect(f.xp).toEqual([]);
    tick(f, n - 2);
    expect(f.xp).toEqual([]);
    tick(f);
    expect(f.xp).toEqual([{ amount: xp, source: 'gem' }]);
    expect(f.state.field.gems).toEqual([]);
    expect(f.ctx.takeEvents().filter((e) => e.type === 'pickupCollected')).toMatchObject([{ kind: 'gem', amount: xp }]);
  });

  it('a gem out of reach lies still; the reach is the build\'s pickup radius', () => {
    const f = fieldFixture();
    const xp = settingNumber('xp_fodder');
    const out = reach + step;
    field.place(f.state, f.ctx, { kind: 'gem', pos: { x: out, y: 0 }, xp });
    tick(f, flight(out) + 1);
    expect(f.state.field.gems[0]!.pos).toEqual({ x: out, y: 0 });
    expect(f.xp).toEqual([]);
    f.state.build.derived.pickupRadius = reach * settingNumber('pickup_range_mult_cap');
    tick(f, flight(out));
    expect(f.xp).toEqual([{ amount: xp, source: 'gem' }]);
  });

  it('a gem once pulled flies on though the rider rides off', () => {
    const f = fieldFixture();
    field.place(f.state, f.ctx, { kind: 'gem', pos: { x: reach, y: 0 }, xp: settingNumber('xp_fodder') });
    tick(f);
    f.state.rider.pos.x = -reach; // out of reach again
    const before = f.state.field.gems[0]!.pos.x;
    tick(f);
    expect(f.state.field.gems[0]!.pos.x).toBeCloseTo(before - stepAt(1), 12);
  });

  it('a coin in reach is credited to its gold line on arrival', () => {
    const f = fieldFixture();
    field.place(f.state, f.ctx, { kind: 'coin', pos: { x: reach, y: 0 }, gold: settingNumber('pouch'), line: LINE.pouch });
    tick(f, flight(reach) - 1);
    expect(f.state.gold.collected).toBe(0);
    tick(f);
    expect(f.state.gold.collected).toBe(settingNumber('pouch'));
    expect(f.state.gold.lines).toEqual({ [LINE.pouch]: settingNumber('pouch') });
    expect(f.state.field.coins).toEqual([]);
  });

  it('a fallen rider collects nothing', () => {
    const f = fieldFixture();
    field.place(f.state, f.ctx, { kind: 'gem', pos: { x: 0, y: 0 }, xp: settingNumber('xp_fodder') });
    f.state.rider.hp = 0;
    tick(f);
    expect(f.xp).toEqual([]);
    expect(f.state.field.gems.length).toBe(1);
  });
});

describe('gold credit (BALANCE-build.md l.43; exact-rules G3)', () => {
  it('the plan\'s gold fixture: the land\'s factor times the Gold gain, applied at earning by the field', () => {
    const line = readFileSync(join(ROOT, 'game-plan', 'model', 'check_build_output.txt'), 'utf8').split('\n').find((l) => l.includes('Gold fixture'))!;
    const m = /land (\d+) with rank (\d+) gold upgrade gives ([\d.]+)x credit/.exec(line)!;
    const [land, rank, times] = [Number(m[1]), Number(m[2]), Number(m[3])];
    const f = fieldFixture();
    f.state.meta.level = { land, level: f.state.meta.level.level };
    f.state.build.derived.goldMult = 1 + rank * settingNumber('up_gold');
    expect(landGoldFactor(f.state, f.ctx)).toBe(1 + settingNumber('land_gold_step') * (land - 1));
    field.addGold(f.state, f.ctx, settingNumber('purse'), LINE.purse);
    expect(f.state.gold.collected).toBeCloseTo(settingNumber('purse') * times, 9);
    expect(f.state.gold.lines[LINE.purse]).toBe(f.state.gold.collected);
    // A coin on the ground holds raw gold and is multiplied when it is credited.
    field.place(f.state, f.ctx, { kind: 'coin', pos: { x: 0, y: 0 }, gold: settingNumber('coin'), line: LINE.coin });
    expect(f.state.field.coins[0]!.gold).toBe(settingNumber('coin'));
    tick(f);
    expect(f.state.gold.lines[LINE.coin]).toBeCloseTo(settingNumber('coin') * times, 9);
  });

  it('each line is kept apart, and nothing is banked before the end', () => {
    const f = fieldFixture();
    field.addGold(f.state, f.ctx, settingNumber('coin'), LINE.coin);
    field.addGold(f.state, f.ctx, settingNumber('coin'), LINE.coin);
    field.addGold(f.state, f.ctx, settingNumber('pouch'), LINE.pouch);
    field.addGold(f.state, f.ctx, 0, LINE.purse);
    expect(f.state.gold.lines).toEqual({ [LINE.coin]: settingNumber('coin') + settingNumber('coin'), [LINE.pouch]: settingNumber('pouch') });
    expect(f.state.gold.collected).toBe(settingNumber('coin') + settingNumber('coin') + settingNumber('pouch'));
    expect(f.state.gold.banked).toBe(0);
  });
});

describe('what a body leaves (BALANCE-build.md l.126 to l.128; exact-rules F2)', () => {
  it('an ordinary body: one gem of its health class, where it fell; its coin only if it carries one', () => {
    for (const cls of ['Fodder', 'Light', 'Medium', 'Heavy'] as const) {
      const f = fieldFixture();
      const at = farPlace(f, 0);
      field.drop(f.state, f.ctx, body(f, at.x, at.y, { hpClass: cls }), true);
      const xp = settingNumber(`xp_${cls.toLowerCase()}` as 'xp_fodder');
      expect(f.state.field.gems).toMatchObject([{ pos: at, xp, tier: gemTier(f.ctx, xp) }]);
      expect(f.state.field.coins).toEqual([]);
      field.drop(f.state, f.ctx, body(f, at.x, at.y, { hpClass: cls, carriesGold: true }), true);
      expect(f.state.field.coins).toMatchObject([{ pos: at, gold: settingNumber('coin'), line: LINE.coin }]);
      expect(f.state.gold.collected).toBe(0); // on the ground, not yet credited
    }
  });

  it('an elite: a gem of xp_elite and a pouch; a helper, a giant and a boss: nothing from the field', () => {
    const f = fieldFixture();
    const at = farPlace(f, 0);
    for (const form of ['helper', 'giant', 'boss'] as const) field.drop(f.state, f.ctx, body(f, at.x, at.y, { form, carriesGold: true }), true);
    expect(f.state.field.gems).toEqual([]);
    expect(f.state.field.coins).toEqual([]);
    field.drop(f.state, f.ctx, body(f, at.x, at.y, { form: 'elite', hpClass: 'Elite' }), true);
    expect(f.state.field.gems).toMatchObject([{ xp: settingNumber('xp_elite') }]);
    expect(f.state.field.coins).toMatchObject([{ gold: settingNumber('pouch'), line: LINE.pouch }]);
  });

  it('ruling O14, a field clearing (credit false): an on-screen body leaves its gem and coin on the ground, with no pull', () => {
    const f = fieldFixture();
    const at = { x: f.state.view.w / 2 - TOUCH, y: 0 }; // on screen, out of the rider's reach
    expect(at.x).toBeGreaterThan(f.state.build.derived.pickupRadius);
    field.drop(f.state, f.ctx, body(f, at.x, at.y, { carriesGold: true }), false);
    expect(f.state.field.gems).toMatchObject([{ pos: at, xp: settingNumber('xp_fodder') }]);
    expect(f.state.field.coins).toMatchObject([{ pos: at, gold: settingNumber('coin') }]);
    tick(f, ticksOf(settingNumber('victory_settle_s')));
    expect(f.state.field.gems[0]!.pos).toEqual(at);
    expect(f.state.field.coins[0]!.pos).toEqual(at);
    expect(f.xp).toEqual([]);
    expect(f.state.gold.collected).toBe(0);
  });

  it('ruling O14: an off-screen body is removed without loot', () => {
    const f = fieldFixture();
    const at = farPlace(f, 0);
    field.drop(f.state, f.ctx, body(f, at.x, at.y, { carriesGold: true }), false);
    field.drop(f.state, f.ctx, body(f, at.x, at.y, { form: 'elite', hpClass: 'Elite' }), false);
    expect(f.state.field.gems).toEqual([]);
    expect(f.state.field.coins).toEqual([]);
  });
});

describe('the quarter marks and a touched chest', () => {
  it('each mark reached is counted and said; it is paid only at the settlement', () => {
    const f = fieldFixture();
    const marks = f.ctx.data.level(f.state.meta.start.level).quarterMarksS;
    marks.forEach((_, i) => field.quarter(f.state, f.ctx, i + 1));
    expect(f.state.gold.quarters).toBe(marks.length);
    expect(f.state.gold.collected).toBe(0);
    expect(f.ctx.takeEvents().filter((e) => e.type === 'quarterReached').map((e) => e.type === 'quarterReached' && e.quarter)).toEqual(marks.map((_, i) => i + 1));
  });

  it('a chest touched is noted once, oldest first; an opened one and one out of touch are not', () => {
    const f = fieldFixture();
    const base = f.ctx.data.numbers('chest_gold')[0]!;
    const chest = (id: number, x: number, opened = false) => f.state.field.chests.push({ id, pos: { x, y: 0 }, source: 'elite', baseGold: base, opened, touched: false });
    chest(0, TOUCH + TOUCH);
    chest(1, TOUCH);
    chest(2, 0, true);
    chest(3, 0);
    tick(f, 2);
    expect(f.state.field.touchedChests).toEqual([1, 3]);
    expect(f.state.field.chests.map((c) => c.touched)).toEqual([false, true, false, true]);
    f.state.rider.pos.x = TOUCH + TOUCH;
    tick(f);
    expect(f.state.field.touchedChests).toEqual([1, 3, 0]);
  });
});

describe('food and the breakable props (BALANCE-build.md l.122, l.130, l.132)', () => {
  const FOOD = ticksOf(settingNumber('food_every_s'));
  const BREAK = ticksOf(settingNumber('breakable_every_s'));
  const hurt = (f: FieldFixture, raw: number) => rider.hurt(f.state, f.ctx, { class: 'Heavy', raw, attack: 'test-attack', from: -1, contact: false });

  it('food heals food_heal of missing health at the touch, and is taken off the ground', () => {
    const f = fieldFixture();
    const heal = settingNumber('food_heal');
    f.state.clock.tick = 1;
    hurt(f, heal + heal);
    const hp = f.state.rider.hp;
    field.place(f.state, f.ctx, { kind: 'pickup', pos: { x: TOUCH, y: 0 }, pickup: PICKUP.food, amount: heal });
    field.place(f.state, f.ctx, { kind: 'pickup', pos: { x: TOUCH + TOUCH, y: 0 }, pickup: PICKUP.food, amount: heal });
    tick(f);
    expect(f.state.rider.hp).toBe(hp + heal);
    expect(f.state.field.pickups.length).toBe(1);
    expect(f.ctx.takeEvents().filter((e) => e.type === 'pickupCollected')).toMatchObject([{ kind: PICKUP.food, amount: heal }]);
  });

  it('a pickup at its kind\'s cap is not placed', () => {
    const f = fieldFixture();
    for (const [kind, cap] of [[PICKUP.food, 'food_field_cap'], [PICKUP.horn, 'horn_field_cap'], [PICKUP.keg, 'keg_field_cap']] as const) {
      for (let i = 0; i < settingNumber(cap) + 1; i++) field.place(f.state, f.ctx, { kind: 'pickup', pos: farPlace(f, i), pickup: kind, amount: 0 });
      expect(f.state.field.pickups.filter((p) => p.kind === kind).length).toBe(settingNumber(cap));
    }
  });

  it('the wave clock places one standard prop every breakable_every_s, and none while the clock is held', () => {
    const f = fieldFixture();
    tick(f, BREAK - 1);
    expect(f.state.field.props).toEqual([]);
    tick(f);
    expect(f.state.field.props).toMatchObject([{ kind: PROP.standard, radius: settingNumber('prop_small_radius_L') }]);
    // It is laid logically off screen (BALANCE-feel.md l.398, l.404): past the edge of the rectangle shown
    // by the spawn band's rule, the prop's radius in the sprite's half width's place.
    const p = f.state.field.props[0]!;
    const v = f.state.view;
    const past = Math.max(Math.abs(p.pos.x - v.x) - v.w / 2, Math.abs(p.pos.y - v.y) - v.h / 2);
    expect(past).toBeCloseTo(settingNumber('spawn_ring_margin_L') + p.radius, 9);
    // A fight: the wave clock stands, and time in it makes no prop.
    f.state.clock.held = 'fight';
    for (let i = 0; i < BREAK; i++) {
      f.state.clock.tick += 1;
      field.cleanUp(f.state, f.ctx);
    }
    expect(f.state.field.props.length).toBe(1);
  });

  it('every breakable, standard or food, is laid with its whole box outside the rectangle shown, on a bearing of its own, while he rides', () => {
    const f = fieldFixture();
    rider.steer(f.state, f.ctx, { type: 'steer', x: STEER_GRID, y: -STEER_GRID, tick: f.state.run.gateTick });
    const seen = new Set<number>();
    const bearings = new Set<string>();
    for (let i = 0; i < FOOD + FOOD + FOOD; i++) {
      tick(f);
      const v = f.state.view;
      for (const p of f.state.field.props) {
        if (seen.has(p.id)) continue;
        seen.add(p.id);
        const dx = Math.abs(p.pos.x - v.x) - p.radius;
        const dy = Math.abs(p.pos.y - v.y) - p.radius;
        expect(dx > v.w / 2 || dy > v.h / 2).toBe(true);
        // By the margin where its place is free of the solids; where a solid stood there, further out along
        // the same bearing and never nearer (tests/sim/field/solids.test.ts holds the free place).
        const out = Math.max(dx - v.w / 2, dy - v.h / 2);
        if (solidsNear(f.state, f.ctx, p.pos, cellSide(f.ctx)).length === 0) expect(out).toBeCloseTo(settingNumber('spawn_ring_margin_L'), 9);
        // (The rounding of a few sums of places of the view's size.)
        else expect(out).toBeGreaterThanOrEqual(settingNumber('spawn_ring_margin_L') - Number.EPSILON * v.w * v.w);
        bearings.add(`${Math.sign(p.pos.x - v.x)},${Math.sign(p.pos.y - v.y)}`);
      }
    }
    expect(seen.size).toBeGreaterThanOrEqual(Math.floor((FOOD + FOOD + FOOD) / BREAK));
    expect(f.state.field.props.some((p) => p.kind === PROP.food) || seen.size > Math.floor((FOOD + FOOD + FOOD) / BREAK)).toBe(true);
    expect(bearings.size).toBeGreaterThan(1);
  });

  it('the first food opportunity, at food_every_s, is a food prop; the second marks the next eligible regular that comes, at his spawn, who drops food at his death', () => {
    const f = fieldFixture();
    f.state.clock.wave = FOOD - 1;
    tick(f);
    expect(f.state.field.props.filter((p) => p.kind === PROP.food).length).toBe(1);
    const at = farPlace(f, 0);
    // One who is on the field before the opportunity is not the next that comes.
    const early = body(f, at.x, at.y);
    f.state.clock.wave = FOOD + FOOD - 1;
    tick(f);
    expect(foodCarriers(f)).toEqual([]);
    // No helper, elite or boss takes the mark; the first regular that comes does, and only he.
    body(f, at.x, at.y, { form: 'elite', hpClass: 'Elite' });
    body(f, at.x, at.y, { form: 'helper' });
    const carrier = body(f, at.x, at.y);
    const later = body(f, at.x, at.y);
    tick(f);
    expect(foodCarriers(f)).toEqual([carrier.id]);
    expect(f.state.field.props.filter((p) => p.kind === PROP.food).length).toBe(1);
    field.drop(f.state, f.ctx, early, true);
    field.drop(f.state, f.ctx, later, true);
    expect(f.state.field.pickups.filter((p) => p.kind === PICKUP.food)).toEqual([]);
    field.drop(f.state, f.ctx, carrier, true);
    expect(f.state.field.pickups.filter((p) => p.kind === PICKUP.food)).toMatchObject([{ kind: PICKUP.food, amount: settingNumber('food_heal'), pos: at }]);
    expect(foodCarriers(f)).toEqual([]);
    // Only the marked one carries it.
    field.drop(f.state, f.ctx, body(f, at.x, at.y), true);
    expect(f.state.field.pickups.filter((p) => p.kind === PICKUP.food).length).toBe(1);
  });

  it('the wait for one to come is food_carrier_fallback_s of the wave clock: one who comes on its last tick takes the mark and no food prop is placed', () => {
    const f = fieldFixture();
    const wait = ticksOf(settingNumber('food_carrier_fallback_s'));
    f.state.clock.wave = FOOD + FOOD - 1;
    tick(f);
    const food = () => f.state.field.props.filter((p) => p.kind === PROP.food).length;
    const first = food();
    tick(f, wait - 1);
    const at = farPlace(f, 0);
    const carrier = body(f, at.x, at.y);
    tick(f);
    expect(foodCarriers(f)).toEqual([carrier.id]);
    expect(food()).toBe(first);
    // One who leaves without a kill lifts the reservation.
    carrier.gone = true;
    tick(f);
    expect(foodCarriers(f)).toEqual([]);
  });

  it('with no regular to mark, the mark falls back to a food prop after food_carrier_fallback_s', () => {
    const f = fieldFixture();
    const wait = ticksOf(settingNumber('food_carrier_fallback_s'));
    f.state.clock.wave = FOOD + FOOD - 1;
    tick(f);
    const food = () => f.state.field.props.filter((p) => p.kind === PROP.food).length;
    const first = food(); // the first opportunity, passed over in the same tick
    tick(f, wait - 1);
    expect(food()).toBe(first);
    tick(f);
    expect(food()).toBe(first + 1);
  });

  it('a prop breaks at the rider\'s touch: a food prop leaves food, a standard prop leaves gold of the line `breakable`', () => {
    const f = fieldFixture();
    f.state.clock.wave = BREAK - 1;
    tick(f);
    const prop = f.state.field.props[0]!;
    f.state.rider.pos = { x: prop.pos.x, y: prop.pos.y };
    tick(f);
    expect(f.state.field.props).toEqual([]);
    expect(f.state.field.coins.length + Object.keys(f.state.gold.lines).length).toBe(1);
    const gold = f.state.field.coins[0]?.gold ?? f.state.gold.lines[LINE.breakable]!;
    expect([settingNumber('coin'), settingNumber('pouch')]).toContain(gold);
    tick(f, ticksOf(settingNumber('victory_settle_s')));
    expect(f.state.gold.lines).toEqual({ [LINE.breakable]: gold });
  });
});

describe('the contract\'s revision 1: a weapon\'s hit on a prop, and the Stillwater Phial', () => {
  it('hitProp breaks the prop as the rider\'s touch does and gives true; false for a prop that does not stand', () => {
    const f = fieldFixture();
    f.state.clock.wave = ticksOf(settingNumber('breakable_every_s')) - 1;
    tick(f);
    const prop = f.state.field.props[0]!;
    expect(prop.kind).toBe(PROP.standard);
    const by = f.state.meta.start.loadout.starter;
    expect(field.hitProp!(f.state, f.ctx, prop.id, by)).toBe(true);
    expect(f.state.field.props).toEqual([]);
    // Its gold falls where it stood, out of his reach, on the prop's own line.
    expect(f.state.field.coins).toMatchObject([{ pos: prop.pos, line: LINE.breakable }]);
    expect([settingNumber('coin'), settingNumber('pouch')]).toContain(f.state.field.coins[0]!.gold);
    // A second hit finds no prop, and leaves nothing more.
    expect(field.hitProp!(f.state, f.ctx, prop.id, by)).toBe(false);
    expect(f.state.field.coins.length).toBe(1);
  });

  it('hitProp on a food prop leaves the food', () => {
    const f = fieldFixture();
    f.state.clock.wave = ticksOf(settingNumber('food_every_s')) - 1;
    tick(f);
    const prop = f.state.field.props.find((p) => p.kind === PROP.food)!;
    expect(field.hitProp!(f.state, f.ctx, prop.id, f.state.meta.start.loadout.starter)).toBe(true);
    expect(f.state.field.pickups).toMatchObject([{ kind: PICKUP.food, amount: settingNumber('food_heal'), pos: prop.pos }]);
  });

  it('the Phial asks weapons.freeze once for each body on screen, in id order, with its three settings', () => {
    const asks: unknown[][] = [];
    const f = fieldFixture({}, { weapons: { ...stubModules().weapons, freeze: (_s, _c, ...ask) => { asks.push(ask); } } });
    // Places from the middle of the rectangle shown (the field camera shows the knight at his rest place).
    const { x: cx, y: cy } = f.state.view;
    const edge = f.state.view.w / 2 - TOUCH;
    const regular = body(f, cx + edge, cy);
    const off = body(f, farPlace(f, 0).x, farPlace(f, 0).y);
    const elite = body(f, cx, cy - edge, { form: 'elite', hpClass: 'Elite' });
    const boss = body(f, cx - edge, cy + edge, { form: 'boss', hpClass: 'Boss', owner: 'boss' });
    const gone = body(f, cx, cy + edge, { gone: true });
    field.place(f.state, f.ctx, { kind: 'pickup', pos: { x: 0, y: 0 }, pickup: PICKUP.phial, amount: 0 });
    f.ctx.takeEvents();
    tick(f);
    const ask = [settingNumber('phial_freeze_s'), settingNumber('phial_hard_body_slow'), settingNumber('phial_hard_body_slow_s'), PICKUP.phial];
    expect(asks).toEqual([[regular.id, ...ask], [elite.id, ...ask], [boss.id, ...ask]]);
    expect(asks.map((a) => a[0])).not.toContain(off.id);
    expect(asks.map((a) => a[0])).not.toContain(gone.id);
    expect(f.state.field.pickups).toEqual([]);
    expect(f.ctx.takeEvents().filter((e) => e.type === 'pickupCollected')).toMatchObject([{ kind: PICKUP.phial }]);
  });

  it('with a weapons module that holds no freeze yet the Phial is taken and nothing fails', () => {
    const { freeze: _none, ...older } = stubModules().weapons;
    const f = fieldFixture({}, { weapons: older });
    body(f, f.state.view.w / 2 - TOUCH, 0);
    field.place(f.state, f.ctx, { kind: 'pickup', pos: { x: 0, y: 0 }, pickup: PICKUP.phial, amount: 0 });
    tick(f);
    expect(f.state.field.pickups).toEqual([]);
  });
});

describe('the Rallying Horn and the Powder Keg (BALANCE-build.md l.123, l.124)', () => {
  it('the Horn pulls every visible gem to the rider, as ordinary experience on arrival; no gem off screen and no gold', () => {
    const f = fieldFixture();
    const edge = f.state.view.w / 2 - TOUCH; // on screen, far out of his reach
    const xp = settingNumber('xp_heavy');
    field.place(f.state, f.ctx, { kind: 'gem', pos: { x: edge, y: 0 }, xp });
    field.place(f.state, f.ctx, { kind: 'gem', pos: { x: -edge, y: 0 }, xp: settingNumber('xp_elite') });
    field.place(f.state, f.ctx, { kind: 'gem', pos: farPlace(f, 0), xp });
    field.place(f.state, f.ctx, { kind: 'coin', pos: { x: 0, y: edge }, gold: settingNumber('pouch'), line: LINE.pouch });
    field.place(f.state, f.ctx, { kind: 'pickup', pos: { x: 0, y: 0 }, pickup: PICKUP.horn, amount: 0 });
    tick(f);
    expect(f.state.field.pickups).toEqual([]);
    expect(f.xp).toEqual([]); // on arrival, not at the touch of the Horn
    const flight = Math.ceil(edge / (settingNumber('pickup_pull_speed_L_s') * stepSeconds()));
    tick(f, flight);
    expect(f.xp).toEqual([{ amount: xp, source: 'gem' }, { amount: settingNumber('xp_elite'), source: 'gem' }]);
    expect(f.state.field.gems).toMatchObject([{ pos: farPlace(f, 0) }]);
    expect(f.state.field.coins).toMatchObject([{ pos: { x: 0, y: edge } }]);
    expect(f.state.gold.collected).toBe(0);
  });

  it('the Keg kills the visible ordinary bodies and helpers, and sends one hit of min(max health x share, cap) to an elite, a giant and a boss', () => {
    const killed: number[] = [];
    const hits: EnemyHit[] = [];
    const f = fieldFixture({}, {
      enemies: {
        init() {}, move() {}, cleanUp() {},
        spawn: () => { throw new Error('not used'); },
        damage(_s, _c, hit) { hits.push({ ...hit }); return { dealt: hit.amount, killed: false }; },
        kill(_s, _c, id) { killed.push(id); },
        remove() {},
      },
    });
    const pairs = f.ctx.data.numbers('keg_large_hit_by_class');
    // Places from the middle of the rectangle shown (the field camera shows the knight at his rest place).
    const { x: cx, y: cy } = f.state.view;
    const edge = f.state.view.w / 2 - TOUCH;
    const regular = body(f, cx + edge, cy);
    const helper = body(f, cx - edge, cy, { form: 'helper' });
    const off = body(f, farPlace(f, 0).x, farPlace(f, 0).y);
    const warded = body(f, cx, cy + edge, { targetable: false });
    // An elite whose share is under the cap, a giant whose share is over it, a boss at the cap's own health.
    const elite = body(f, cx, cy - edge, { form: 'elite', hpClass: 'Elite', maxHp: pairs[1]! });
    const giant = body(f, cx + edge, cy + edge, { form: 'giant', hpClass: 'Heavy', maxHp: (pairs[3]! / pairs[2]!) * 2 });
    const boss = body(f, cx - edge, cy + edge, { form: 'boss', hpClass: 'Boss', owner: 'boss', maxHp: pairs[5]! / pairs[4]! });
    field.place(f.state, f.ctx, { kind: 'pickup', pos: { x: 0, y: 0 }, pickup: PICKUP.keg, amount: 0 });
    const keg = { ...f.state.field.pickups.find((p) => p.kind === PICKUP.keg)!.pos };
    tick(f);
    expect(killed).toEqual([regular.id, helper.id]);
    expect(killed).not.toContain(off.id);
    expect(killed).not.toContain(warded.id);
    expect(hits).toEqual([
      // An area hit from where the keg lay: no frontal guard halves it (CONTRACT 2; ENEMIES-behaviours.md l.163).
      { enemyId: elite.id, amount: pairs[1]! * pairs[0]!, weapon: PICKUP.keg, crit: false, kind: 'area', from: keg },
      { enemyId: giant.id, amount: pairs[3]!, weapon: PICKUP.keg, crit: false, kind: 'area', from: keg },
      { enemyId: boss.id, amount: pairs[5]!, weapon: PICKUP.keg, crit: false, kind: 'area', from: keg },
    ]);
  });

  it('a part on screen is never killed by a keg: a boss\'s takes the boss\'s one hit, a lord\'s the lord\'s, and a part of the enemies\' the elite\'s (src/sim/contract/types.ts, EnemyForm \'part\': "hit like the boss", and 3A3 "hit like the elite that holds it"; BALANCE-build.md l.124; the manager\'s BUILD-33, point 5)', () => {
    const hits: object[] = [];
    const killed: number[] = [];
    const f = fieldFixture({}, {
      enemies: {
        init() {}, move() {}, cleanUp() {},
        spawn: () => { throw new Error('not used'); },
        damage(_s, _c, hit) { hits.push({ ...hit }); return { dealt: hit.amount, killed: false }; },
        kill(_s, _c, id) { killed.push(id); },
        remove() {},
      },
    });
    const pairs = f.ctx.data.numbers('keg_large_hit_by_class');
    const { x: cx, y: cy } = f.state.view;
    const edge = f.state.view.w / 2 - TOUCH;
    // A part whose share is under the boss's cap; a lord's part at the lord's cap's own health; an ordinary body, the twin.
    const part = body(f, cx + edge, cy, { form: 'part', hpClass: 'Boss', owner: 'boss', contact: false, maxHp: pairs[5]! });
    const lords = body(f, cx - edge, cy, { form: 'part', hpClass: 'Lord', owner: 'boss', contact: false, maxHp: pairs[7]! / pairs[6]! });
    const regular = body(f, cx, cy - edge);
    // Contract 3A3: a thing an elite planted (the Chime Caller's Chime-Staff), owner 'enemies', its holder in
    // `parent`. One whose share is under the elite's cap, one whose share is over it. The first has the very
    // max health of the boss's part above: the same body but for its owner takes the other pair.
    const holder = body(f, farPlace(f, 0).x, farPlace(f, 0).y, { form: 'elite', hpClass: 'Elite' });
    const staff = body(f, cx, cy + edge, { form: 'part', hpClass: 'Elite', owner: 'enemies', contact: false, parent: holder.id, maxHp: pairs[5]! });
    const stout = body(f, cx + edge, cy + edge, { form: 'part', hpClass: 'Elite', owner: 'enemies', contact: false, parent: holder.id, maxHp: (pairs[1]! / pairs[0]!) * 2 });
    // A named elite's part takes the elite's pair too (the contract owner's word of Dec 3, 2026, 2:04 PM MT).
    const named = body(f, farPlace(f, 1).x, farPlace(f, 1).y, { form: 'namedElite', hpClass: 'Elite' });
    const namedStaff = body(f, cx - edge, cy + edge, { form: 'part', hpClass: 'Elite', owner: 'enemies', contact: false, parent: named.id, maxHp: pairs[5]! });
    expect(staff.maxHp).toBe(part.maxHp);
    expect(staff.maxHp * pairs[0]!).toBeLessThan(pairs[1]!);
    expect(pairs[0]).not.toBe(pairs[4]);
    field.place(f.state, f.ctx, { kind: 'pickup', pos: { x: 0, y: 0 }, pickup: PICKUP.keg, amount: 0 });
    const keg = { ...f.state.field.pickups.find((p) => p.kind === PICKUP.keg)!.pos };
    tick(f);
    expect(killed).toEqual([regular.id]);
    expect(hits).toEqual([
      { enemyId: part.id, amount: pairs[5]! * pairs[4]!, weapon: PICKUP.keg, crit: false, kind: 'area', from: keg },
      { enemyId: lords.id, amount: pairs[7]!, weapon: PICKUP.keg, crit: false, kind: 'area', from: keg },
      { enemyId: staff.id, amount: pairs[5]! * pairs[0]!, weapon: PICKUP.keg, crit: false, kind: 'area', from: keg },
      { enemyId: stout.id, amount: pairs[1]!, weapon: PICKUP.keg, crit: false, kind: 'area', from: keg },
      { enemyId: namedStaff.id, amount: pairs[5]! * pairs[0]!, weapon: PICKUP.keg, crit: false, kind: 'area', from: keg },
    ]);
  });
});
