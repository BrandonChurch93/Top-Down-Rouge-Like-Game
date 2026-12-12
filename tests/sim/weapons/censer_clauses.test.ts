// THE CENSER, CLAUSE BY CLAUSE (src/sim/weapons/censer.ts; game-plan/BALANCE-weapons.md l.799 to l.841, the
// weapon; game-plan/BALANCE-build.md l.193, the cap of the heal on a kill, and l.200, its ledger).
//
// WHY THIS FILE (Dec 11, 2026; the weapons builder's word of 11:50 AM MT, "take the next of them in that
// order"): 63 hand-written changes of censer.ts, one at a time, were run against the weapon's own test, then
// against the 16 other quick files of tests/sim/weapons that run its tick, then against the long files
// props_beyond_reach.test.ts, whole_run.test.ts and props_edges.test.ts, then against the two files outside
// this folder that take the weapon in. Each case below holds a clause that every one of them left green.
// What the file does not hold, and why, stands in work/reports/weapons_helper.md.
//
// HOW A CASE IS LAID: the weapon is carried alone on the weapons' bed. Where a clause speaks of the knight's
// place, he is laid away from the bed's middle before the first tick, the view with him: a bed's middle is
// the nought of both axes, and a clause that forgot his place would not show there.
//
// THE LEDGER'S CLAUSES ARE THE PLAN'S WORDS (game-plan/BALANCE-build.md l.200): "For kill healing, keep a 1 s
// rolling ledger per channel. Before processing a new heal at time t, pop entries at or before t minus
// 1.00 s. Apply min(requested, missing HP, channel cap - eligible paid heal), floored at zero; append only HP
// actually restored. ... process deaths in stable ID order, and do not bank unused healing".
//
// No number of the game is typed here: every one is read from the data or from what the weapon said. The
// test's own numbers (a half, twice) are named and are no number of the game.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { stubField, stubRider } from '../../../src/sim/contract/index';
import type { Enemy, FieldModule, RiderModule, SimEvent, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { checkRows, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 60,000 for a test that reads the data's files). No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'censer';
const rows = checkRows(ID);
const evolved = rows.at(-1)!;
const tickS = (r: CheckRow) => rowSetting('w_censer_tick_s', r);
const damage = (r: CheckRow) => rowSetting('w_censer_damage', r);
const radius = (r: CheckRow) => rowSetting('w_censer_radius_L', r);
const heal = settingNumber('w_censer_heal_per_kill_evolved');
const cap = settingNumber('kill_heal_cap_per_s');

/** The test's own: a half, twice. No number of the game. */
const HALF = 2;
const TWICE = 2;

const knight = (fx: WeaponFixture): Vec => ({ x: fx.state.rider.pos.x, y: fx.state.rider.pos.y });
const shapes = (fx: WeaponFixture): WeaponShape[] => fx.state.shapes.filter((s) => s.weapon === ID);
type Fired = Extract<SimEvent, { type: 'weaponFired' }>;
const fired = (fx: WeaponFixture): Fired[] => fx.ctx.takeEvents().filter((e): e is Fired => e.type === 'weaponFired' && e.weapon === ID);

/** The knight is laid away from the bed's middle, along the field and across it, the view with him: the middle is then out of his smoke. */
function away(fx: WeaponFixture, r: CheckRow): Vec {
  const by = radius(r) * TWICE;
  fx.state.rider.pos.x += by;
  fx.state.rider.pos.y += by;
  fx.state.rider.prev = { ...fx.state.rider.pos };
  fx.state.view.x += by;
  fx.state.view.y += by;
  return knight(fx);
}

/** A rider that restores a share of what is asked of him, bounded by the health missing; `asked` keeps every ask. */
function restoring(share: number, asked: number[] = []): RiderModule {
  return {
    ...stubRider,
    heal(state, _ctx, amount) {
      asked.push(amount);
      const healed = Math.max(0, Math.min(amount, state.rider.maxHp - state.rider.hp)) * share;
      state.rider.hp += healed;
      return healed;
    },
  };
}
/** The whole of what is asked, and none of it. */
const WHOLE = 1;
const NONE = 0;

/** The evolved Censer alone, its rider at half his health: more is missing than a second's cap. */
function wounded(share: number, asked: number[] = []): { fx: WeaponFixture; from: number } {
  const fx = weaponFixture(ID, evolved.rank, evolved.form, { modules: { rider: restoring(share, asked) } });
  fx.state.rider.hp = fx.state.rider.maxHp / HALF;
  expect(fx.state.rider.maxHp - fx.state.rider.hp, 'the premise: more is missing than a second gives').toBeGreaterThan(cap * TWICE);
  return { fx, from: fx.state.rider.hp };
}

/** A body one tick of the smoke kills, inside the smoke. */
function weak(fx: WeaponFixture, r: CheckRow): Enemy {
  const at = fx.state.rider.pos;
  return fx.modules.enemies.spawn(fx.state, fx.ctx, {
    body: 'still_target', form: 'regular', pos: { x: at.x + radius(r) / HALF, y: at.y }, hpMult: 1, hp: damage(r), slot: -1,
  });
}

/** A made build whose attack speed sets the smoke's tick `short` ticks under one second (BALANCE-build.md l.35: row period / attack rate). */
function everySecond(fx: WeaponFixture, r: CheckRow, short: number): number {
  const second = fx.data.stepHz;
  fx.state.build.derived.attackRateMult = (tickS(r) * second) / (second - short);
  return second;
}

describe('the Censer: the smoke and its beat stand at the knight\'s place', () => {
  for (const r of rows) {
    it(`${r.label}: the smoke is listed round the knight where he stands, away from the bed's middle`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const at = away(fx, r);
      run(fx, 1);
      const listed = shapes(fx);
      expect(listed.length).toBe(1);
      const shape = listed[0]!.shape;
      expect(shape.kind).toBe('circle');
      if (shape.kind !== 'circle') return;
      expect({ x: shape.x, y: shape.y }).toEqual(at);
      // The middle he left is out of the smoke: a circle left there would not be this one.
      expect(Math.hypot(at.x, at.y)).toBeGreaterThan(shape.r);
    });
  }

  it('the beat `burn` is sent from the knight\'s place, away from the bed\'s middle', () => {
    const r = rows[0]!;
    const fx = weaponFixture(ID, r.rank, r.form);
    const at = away(fx, r);
    still(fx, radius(r) / HALF, 0);
    fx.ctx.takeEvents();
    run(fx, 1);
    expect(fx.hits.length).toBe(1);
    const burns = fired(fx).filter((b) => b.beat === 'burn');
    expect(burns.length).toBe(1);
    expect(burns[0]!.pos).toEqual(at);
  });

  it('a prop inside the smoke is given to the field where the knight stands, and a prop at the middle he left is not', () => {
    const r = rows[0]!;
    const given: number[] = [];
    const field: FieldModule = { ...stubField, hitProp(_state, _ctx, id) { given.push(id); return true; } };
    const fx = weaponFixture(ID, r.rank, r.form, { modules: { field } });
    const left = knight(fx);
    const at = away(fx, r);
    const point = 0;
    const inside = fx.state.nextId.prop++;
    fx.state.field.props.push({ id: inside, pos: { x: at.x + radius(r) / HALF, y: at.y }, kind: 'standard', hp: 1, radius: point });
    const behind = fx.state.nextId.prop++;
    fx.state.field.props.push({ id: behind, pos: { ...left }, kind: 'standard', hp: 1, radius: point });
    run(fx, 1);
    expect(given).toEqual([inside]);
  });
});

describe('the Thurible of Judgement: the ledger of the heal on a kill (BALANCE-build.md l.200)', () => {
  const r = evolved;
  const one = Math.min(heal, cap);

  it('a heal is dropped from the ledger one second after it was paid, to the tick: "pop entries at or before t minus 1.00 s"', () => {
    const { fx, from } = wounded(WHOLE);
    const second = everySecond(fx, r, 0);
    weak(fx, r);
    run(fx, second);
    expect(fx.state.rider.hp).toBeCloseTo(from + one);
    weak(fx, r);
    run(fx, second);
    // The premise: the two kills stand one second apart, to the tick.
    expect(fx.hits.map((h) => h.tick - fx.hits[0]!.tick)).toEqual([0, second]);
    expect(fx.state.rider.hp).toBeCloseTo(from + one + one);
  });

  it('a heal one tick short of a second old still stands in the ledger', () => {
    const { fx, from } = wounded(WHOLE);
    const short = 1;
    const second = everySecond(fx, r, short);
    weak(fx, r);
    run(fx, second - short);
    expect(fx.state.rider.hp).toBeCloseTo(from + one);
    weak(fx, r);
    run(fx, second - short);
    expect(fx.hits.map((h) => h.tick - fx.hits[0]!.tick)).toEqual([0, second - short]);
    // The premise: the first heal spent the second's cap, so the next has nothing left.
    expect(one).toBe(cap);
    expect(fx.state.rider.hp).toBeCloseTo(from + one);
  });

  it('every kill of a tick is asked for, and the ledger holds what was restored, not what was asked: "append only HP actually restored"', () => {
    const asked: number[] = [];
    const { fx, from } = wounded(1 / HALF, asked);
    weak(fx, r);
    weak(fx, r);
    run(fx, 1);
    expect(fx.hits.length).toBe(2);
    // The first kill asks min(requested, missing, the cap) and is given a half of it; the second asks what
    // the cap has left over the half restored, and is given a half of that.
    const first = Math.min(heal, cap);
    const second = Math.min(heal, cap - first / HALF);
    expect(asked.length).toBe(2);
    expect(asked[0]).toBeCloseTo(first);
    expect(asked[1]).toBeCloseTo(second);
    expect(fx.state.rider.hp).toBeCloseTo(from + first / HALF + second / HALF);
    const paid = (fx.slot.own['paid'] ?? []) as unknown as [number, number][];
    expect(paid.map((p) => p[1]).reduce((sum, v) => sum + v, 0)).toBeCloseTo(fx.state.rider.hp - from);
  });

  it('a kill before a body that lives, in the order of their ids, is still paid', () => {
    const { fx, from } = wounded(WHOLE);
    const dies = weak(fx, r);
    const lives = still(fx, radius(r) / HALF, 0);
    expect(dies.id).toBeLessThan(lives.id);
    run(fx, 1);
    expect(fx.hits.map((h) => h.enemyId)).toEqual([dies.id, lives.id]);
    expect(dies.gone).toBe(true);
    expect(lives.gone).not.toBe(true);
    expect(fx.state.rider.hp).toBeCloseTo(from + one);
  });

  it('a heal that restores nothing writes nothing to the ledger', () => {
    const asked: number[] = [];
    const { fx, from } = wounded(NONE, asked);
    weak(fx, r);
    run(fx, 1);
    expect(asked.length).toBeGreaterThan(0);
    expect(fx.state.rider.hp).toBe(from);
    expect(fx.slot.own['paid']).toEqual([]);
  });
});
