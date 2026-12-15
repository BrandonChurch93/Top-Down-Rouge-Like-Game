// THE LINES OF src/sim/weapons/censer.ts THAT A ONE-LINE CHANGE LEFT GREEN, EACH HELD HERE BY A TEST OF ITS OWN
// (the keeper's lot PV, his mail of Dec 11, 2026, 11:56 PM MT: "every one-line change of a rule ... for the
// live ones write the tests that hold them, tests alone"). Tests alone: no line of src is changed.
// Found by 116 one-line changes of censer.ts l.25 to l.75, each ridden against the 21 test files of
// tests/sim/weapons that run the weapon's step: 89 were caught, 27 were not. Those of the 27 that change an
// outcome are held here, each named at its test by its line and its words; those that change none as the
// contract and the frame stand are named with their reasons in the builder's record
// (work/reports/weapons_builder.md).
// The plan and the contract by file and line (the words stand there):
//   game-plan/BALANCE-build.md l.193 (`kill_heal_cap_per_s`: the combined per-kill weapon heals of a rolling
//     second), l.200 (the ledger: what is popped, what is applied, what is appended), l.36 (Area and a
//     rider-centred radius).
//   game-plan/BALANCE-weapons.md l.138 (the Censer's timing), l.799 to l.841 (its rows; l.815, the Thurible's
//     heal a kill).
//   src/sim/contract/types.ts l.577 to l.590 (`WeaponShape`).
//   src/sim/contract/modules.ts l.433 to l.437 (`hitProp`: the weapon tests its own shape against the prop).
//   game-plan/SOUND.md l.322 (the beat `burn`: "once for the whole circle when it burns, however many foes are inside").
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture: BED_VIEW): no test here is about the
// view. Every loop is a count. No number of the game is typed: every time, length, amount and count is read
// from the data or from the build the game made; a setting moved in memory is moved to a value made from the
// data and put back in `finally`.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber, settings } from '../../../src/data/index';
import type { Setting } from '../../../src/data/index';
import { stubField, stubRider } from '../../../src/sim/contract/index';
import type { DataId, Enemy, FieldModule, RiderModule, SimEvent } from '../../../src/sim/contract/index';
import { checkRows, rowSetting, run, still, weaponFixture } from './helper';
import type { CheckRow, WeaponFixture } from './helper';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37). The
// tests run the weapons' own step on a bed, not the real loop. No number of the game.
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

const ID = 'censer';
const rows = checkRows(ID);
/** The row that heals on a kill: the Thurible of Judgement (BALANCE-weapons.md l.824). */
const thurible = rows.at(-1)!;

/** The decimal places two amounts of health are held equal to. The test's own. */
const DIGITS = 9;
const HALF = 1 / 2;
/** A prop that is a point: its own size reaches over no edge. The test's own. */
const POINT = 0;
/**
 * The radii of the smoke the knight is laid from the field's (0, 0) for a prop: the test's own, over 1 and a
 * half, so that a prop half a radius from him lies out of a circle of the radius round (0, 0).
 */
const AWAY = 2;

const tickS = (r: CheckRow): number => rowSetting('w_censer_tick_s', r);
const damage = (r: CheckRow): number => rowSetting('w_censer_damage', r);
const radius = (r: CheckRow): number => rowSetting('w_censer_radius_L', r);
const heal = settingNumber('w_censer_heal_per_kill_evolved');
const cap = settingNumber('kill_heal_cap_per_s');
const ranks = settingNumber('rank_cap');
/** What one kill heals as the data stands: the row's amount under the cap of a second. */
const one = Math.min(heal, cap);

/** The ledger the weapon keeps in its slot: [the tick a heal was paid, the health restored]. */
type Paid = [number, number];
const paid = (fx: WeaponFixture): Paid[] => (fx.slot.own['paid'] ?? []) as Paid[];
/** The ticks of the rolling second of BALANCE-build.md l.193: the simulation's steps a second. */
const second = (fx: WeaponFixture): number => fx.ctx.data.stepHz;

/** A rider that restores a share of what he is asked, bounded by the health he misses, and notes each asking. */
function riderOf(asked: number[], share: number): RiderModule {
  return {
    ...stubRider,
    heal(state, _ctx, amount) {
      asked.push(amount);
      const healed = Math.max(0, Math.min(amount * share, state.rider.maxHp - state.rider.hp));
      state.rider.hp += healed;
      return healed;
    },
  };
}
/** The share of a rider who restores all he is asked. */
const WHOLE = 1;

/** A fixture whose rider has lost half his health: its bed, the health he had, each asking of a heal. */
function wounded(r: CheckRow, share: number = WHOLE): { fx: WeaponFixture; from: number; asked: number[] } {
  const asked: number[] = [];
  const fx = weaponFixture(ID, r.rank, r.form, { modules: { rider: riderOf(asked, share) } });
  fx.state.rider.hp = fx.state.rider.maxHp * HALF;
  return { fx, from: fx.state.rider.hp, asked };
}

/** A body inside the smoke, at half its radius, with half the health one tick of the smoke takes: the tick kills it. */
function dying(fx: WeaponFixture, r: CheckRow): Enemy {
  const at = fx.state.rider.pos;
  return fx.modules.enemies.spawn(fx.state, fx.ctx, {
    body: 'still_target', form: 'regular', pos: { x: at.x + radius(r) * HALF, y: at.y }, hpMult: 1, hp: damage(r) * HALF, slot: -1,
  });
}

/** A setting that is one number, moved in memory for one asking and put back. */
function moved<T>(name: string, to: number, ask: () => T): T {
  const s = (settings as Record<string, Setting | undefined>)[name];
  if (!s || typeof s.value !== 'number') throw new Error(`The data holds no one number ${name}`);
  const kept = s.value;
  s.value = to;
  try {
    return ask();
  } finally {
    s.value = kept;
  }
}

/**
 * The bed of a ledger laid by the test's hand: whole ticks of the smoke with no body, until the clock stands
 * on a tick of the smoke that is a second or more into the ride (so that a tick a second before it is a tick
 * of the ride). Gives that tick.
 */
function aSecondIn(fx: WeaponFixture, r: CheckRow): number {
  const period = fx.ctx.ticks(tickS(r));
  run(fx, period * Math.ceil(second(fx) / period));
  return fx.state.clock.tick;
}

describe('censer.ts l.26: the heals of the rolling second (BALANCE-build.md l.200, "pop entries at or before t minus 1.00 s")', () => {
  const r = thurible;

  it('the bed: the row heals on a kill, a heal is above nought, and half the knight\'s health is more than any heal asked here', () => {
    const { fx, from } = wounded(r);
    expect(r.form).toBe('evolved');
    expect(one).toBeGreaterThan(0);
    expect(fx.state.rider.maxHp - from).toBeGreaterThan(heal * ranks);
    expect(aSecondIn(fx, r)).toBeGreaterThanOrEqual(second(fx));
    expect(fx.hits.length).toBe(0);
  });

  it('l.26 `p[0] > f.now - window`: a heal that spent the cap exactly a second before a kill is out of the second: the kill heals, and the ledger holds that heal alone', () => {
    const { fx, from } = wounded(r);
    const now = aSecondIn(fx, r);
    fx.slot.own['paid'] = [[now - second(fx), cap]];
    dying(fx, r);
    run(fx, 1);
    expect(fx.hits.length).toBe(1);
    expect(fx.state.rider.hp).toBeCloseTo(from + one, DIGITS);
    expect(paid(fx)).toEqual([[now, one]]);
  });

  it('l.26 `f.now - window`: a heal that spent the cap one tick under a second before a kill is still in the second: the kill heals nothing, and the ledger keeps it', () => {
    const { fx, from, asked } = wounded(r);
    const now = aSecondIn(fx, r);
    const kept: Paid = [now - second(fx) + 1, cap];
    fx.slot.own['paid'] = [kept];
    dying(fx, r);
    run(fx, 1);
    expect(fx.hits.length).toBe(1);
    expect(fx.state.rider.hp).toBe(from);
    expect(asked).toEqual([]);
    expect(paid(fx)).toEqual([kept]);
  });

  it('l.33 `[f.now, healed]`: a heal is written on the tick of its kill; with as many ticks of the smoke as make a second exactly, the kill a second after it heals again and the kills between heal nothing', () => {
    const { fx, from } = wounded(r);
    // The attack rate that makes a whole count of the smoke's ticks a second exactly (BALANCE-weapons.md l.826,
    // "Attack speed shortens the tick"): the test's own probe, made from the row.
    const count = Math.ceil(1 / tickS(r));
    fx.state.build.derived.attackRateMult = tickS(r) * count;
    const period = fx.ctx.ticks(Math.max(settingNumber('cooldown_min_s'), tickS(r) / fx.state.build.derived.attackRateMult));
    // The bed bites: the cap is spent by one kill, and `count` ticks of the smoke are a second to the tick.
    expect(one).toBe(cap);
    expect(period * count).toBe(second(fx));
    const start = fx.state.clock.tick;
    for (let i = 0; i < count; i++) {
      dying(fx, r);
      run(fx, period);
      expect(fx.state.rider.hp, `after the kill of tick ${start + i * period}`).toBeCloseTo(from + one, DIGITS);
      expect(paid(fx)).toEqual([[start, one]]);
    }
    dying(fx, r);
    run(fx, 1);
    expect(fx.hits.length).toBe(count + 1);
    expect(fx.state.rider.hp).toBeCloseTo(from + one + one, DIGITS);
    expect(paid(fx)).toEqual([[start + second(fx), one]]);
  });
});

describe('censer.ts l.27 to l.30: one heal a kill, the row\'s amount, under what the second still holds (BALANCE-build.md l.200, "min(requested, missing HP, channel cap - eligible paid heal)")', () => {
  const r = thurible;

  it('the bed: as the data stands one kill spends the cap, so the row\'s amount and the count of kills bind nothing; the row\'s heal is not its damage, and the ranks are more than two', () => {
    expect(heal).toBeGreaterThanOrEqual(cap);
    expect(heal).not.toBe(damage(r));
    expect(ranks).toBeGreaterThan(1 + 1);
  });

  // PICK AL25 (game-plan/BALANCE-build.md l.193, `kill_heal_cap_per_s` 0.15 HP; BALANCE-weapons.md l.815, 0.50 HP
  // a kill: as the two rows stand one kill spends the cap, so the count of kills, the row's amount and the sum
  // of the ledger change no outcome): the three are held under a cap moved in memory to a value made from the
  // data, not left without a test: a row of the data that changes makes them bite.
  for (let kills = 1; kills < ranks; kills++) {
    it(`l.27 \`k < kills\`, l.30 \`row(f, 'heal_per_kill')\`: with \`kill_heal_cap_per_s\` moved in memory to ${ranks} heals of the row, ${kills} kill${kills > 1 ? 's' : ''} on one tick heal${kills > 1 ? '' : 's'} ${kills} time${kills > 1 ? 's' : ''} the row's amount, each written to the ledger`, () => {
      moved('kill_heal_cap_per_s', heal * ranks, () => {
        const { fx, from, asked } = wounded(r);
        const tick = fx.state.clock.tick;
        for (let i = 0; i < kills; i++) dying(fx, r);
        run(fx, 1);
        expect(fx.hits.length).toBe(kills);
        expect(fx.state.rider.hp).toBeCloseTo(from + heal * kills, DIGITS);
        expect(asked).toEqual(Array.from({ length: kills }, () => heal));
        expect(paid(fx)).toEqual(Array.from({ length: kills }, () => [tick, heal]));
      });
    });
  }

  it(`l.28 \`sum + p[1]\`: with the cap moved in memory to ${ranks} heals of the row less half of one, ${ranks} kills on one tick heal the moved cap and no more: the last heal is the half that is left`, () => {
    const most = heal * (ranks - HALF);
    moved('kill_heal_cap_per_s', most, () => {
      const { fx, from, asked } = wounded(r);
      for (let i = 0; i < ranks; i++) dying(fx, r);
      run(fx, 1);
      expect(fx.hits.length).toBe(ranks);
      expect(fx.state.rider.hp).toBeCloseTo(from + most, DIGITS);
      expect(asked.length).toBe(ranks);
      expect(asked.at(-1)).toBeCloseTo(heal * HALF, DIGITS);
    });
  });
});

describe('censer.ts l.33: the ledger holds the health restored and nothing else (BALANCE-build.md l.200, "append only HP actually restored")', () => {
  const r = thurible;

  it('l.33 `if (healed > 0)`: a knight who is asked and restores nothing (the contract\'s stub of the rider) leaves the ledger empty', () => {
    const fx = weaponFixture(ID, r.rank, r.form);
    fx.state.rider.hp = fx.state.rider.maxHp * HALF;
    dying(fx, r);
    run(fx, 1);
    expect(fx.hits.length).toBe(1);
    expect(fx.state.rider.hp).toBe(fx.state.rider.maxHp * HALF);
    expect(paid(fx)).toEqual([]);
  });

  it('l.33 `healed`: a knight who restores half of what he is asked: the ledger holds the half restored, and the second kill of the tick is asked what the cap still holds over it', () => {
    const { fx, from, asked } = wounded(r, HALF);
    const tick = fx.state.clock.tick;
    dying(fx, r);
    dying(fx, r);
    run(fx, 1);
    expect(fx.hits.length).toBe(2);
    expect(asked.length).toBe(2);
    expect(asked[0]).toBe(one);
    expect(asked[1]).toBeCloseTo(cap - one * HALF, DIGITS);
    expect(paid(fx)[0]).toEqual([tick, one * HALF]);
    expect(fx.state.rider.hp).toBeCloseTo(from + asked[0]! * HALF + asked[1]! * HALF, DIGITS);
  });
});

describe('censer.ts l.43: the smoke told to the scene (contract 3, W1; src/sim/contract/types.ts l.577 to l.590)', () => {
  type Circle = Extract<WeaponFixture['state']['shapes'][number]['shape'], { kind: 'circle' }>;
  const smoke = (fx: WeaponFixture): Circle[] =>
    fx.state.shapes.filter((s) => s.weapon === ID).map((s) => s.shape).filter((s): s is Circle => s.kind === 'circle');

  for (const r of rows) {
    it(`${r.label}, l.43 \`x: at.x, y: at.y\`: the one circle listed lies on the knight's place, where he stands off the place the bed gives him`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      // The knight laid by the test's hand off the bed's place, by the row's own radius: the bed bites.
      const me = fx.state.rider.pos;
      me.x += radius(r);
      me.y += radius(r) * HALF;
      expect(me.x).not.toBe(0);
      expect(me.y).not.toBe(0);
      expect(me.x).not.toBe(me.y);
      run(fx, 1);
      expect(smoke(fx).map((c) => ({ x: c.x, y: c.y }))).toEqual([{ x: me.x, y: me.y }]);
    });

    it(`${r.label}, l.43 \`r: radius\`: under \`area_mult_cap\` the circle listed is the radius Area gives it, the radius it hits to (BALANCE-build.md l.36)`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      fx.state.build.derived.areaMult = settingNumber('area_mult_cap');
      // The rider-centred cap of BALANCE-build.md l.36, from its own setting and the window at 1.00x (shapes.ts, radial).
      const most = Math.max(radius(r), settingNumber('area_local_short_side_share') * Math.min(fx.state.view.base.w, fx.state.view.base.h));
      const grown = Math.min(radius(r) * settingNumber('area_mult_cap'), most);
      // The bed bites: Area grows the row's radius.
      expect(grown).toBeGreaterThan(radius(r));
      run(fx, 1);
      expect(smoke(fx).map((c) => c.r)).toEqual([grown]);
    });
  }
});

describe('censer.ts l.50: a prop in the smoke (src/sim/contract/modules.ts l.433 to l.437)', () => {
  /** A prop given to the field: its id, the weapon it is given under, the tick. */
  interface Given { id: number; by: DataId; tick: number }
  /** The field, with its hitProp noted: the prop stays (the stub's field breaks nothing). */
  function fieldOf(given: Given[]): FieldModule {
    return {
      ...stubField,
      hitProp(state, _ctx, id, by) {
        given.push({ id, by, tick: state.clock.tick });
        return true;
      },
    };
  }
  /** A prop that is a point at a place of the field. */
  function prop(fx: WeaponFixture, x: number, y: number): number {
    const id = fx.state.nextId.prop++;
    fx.state.field.props.push({ id, pos: { x, y }, kind: 'standard', hp: 1, radius: POINT });
    return id;
  }

  for (const r of rows) {
    it(`${r.label}, l.50 \`inCircle(b, at.x, at.y, radius)\`: with the knight ${AWAY} radii from the field's (0, 0), a prop that is a point half a radius from him is given to the field under the weapon on the smoke's tick, and one on (0, 0) is not`, () => {
      const given: Given[] = [];
      const fx = weaponFixture(ID, r.rank, r.form, { modules: { field: fieldOf(given) } });
      const me = fx.state.rider.pos;
      me.x = radius(r) * AWAY;
      me.y = 0;
      const tick = fx.state.clock.tick;
      const near = prop(fx, me.x + radius(r) * HALF, me.y);
      const far = prop(fx, 0, 0);
      // The bed bites: the near prop lies out of a circle of the radius round (0, 0), the far one out of the smoke.
      expect(me.x + radius(r) * HALF).toBeGreaterThan(radius(r));
      expect(me.x).toBeGreaterThan(radius(r));
      run(fx, 1);
      expect(given).toEqual([{ id: near, by: ID, tick }]);
      expect(given.filter((g) => g.id === far)).toEqual([]);
    });
  }
});

describe('censer.ts l.51: the bodies the smoke hits (src/sim/weapons/frame.ts l.401 to l.404, `foes`: "alive and targetable")', () => {
  for (const r of rows) {
    it(`${r.label}, l.51 \`foes(f.state)\`: of three bodies at one place in the smoke, the one that is gone and the one that is not targetable are sent no hit; the third is sent one`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const gone = still(fx, radius(r) * HALF, 0);
      const hidden = still(fx, radius(r) * HALF, 0);
      const open = still(fx, radius(r) * HALF, 0);
      gone.gone = true;
      hidden.targetable = false;
      // The bed bites: the three stand in the list of the field's bodies, and the third may be hit.
      expect(fx.state.enemies.map((e) => e.id)).toEqual([gone.id, hidden.id, open.id]);
      expect(open.targetable).toBe(true);
      expect(open.gone).toBe(false);
      run(fx, 1);
      expect(fx.hits.map((h) => h.enemyId)).toEqual([open.id]);
    });
  }
});

describe('censer.ts l.55: the beat `burn` (game-plan/SOUND.md l.322, "once for the whole circle when it burns, however many foes are inside")', () => {
  type Fired = Extract<SimEvent, { type: 'weaponFired' }>;
  const burns = (fx: WeaponFixture): { tick: number; pos: { x: number; y: number } }[] =>
    fx.ctx.takeEvents().filter((e): e is Fired => e.type === 'weaponFired' && e.weapon === ID && e.beat === 'burn').map((e) => ({ tick: e.tick, pos: e.pos }));

  for (const r of rows) {
    it(`${r.label}, l.55 \`inside.length > 0\`: a tick of the smoke that burns one body alone sends the beat once, at the knight's place, where he stands ${AWAY} radii from the field's (0, 0)`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const me = fx.state.rider.pos;
      me.x = radius(r) * AWAY;
      me.y = radius(r);
      const tick = fx.state.clock.tick;
      still(fx, radius(r) * HALF, 0);
      run(fx, 1);
      expect(fx.hits.length).toBe(1);
      expect(burns(fx)).toEqual([{ tick, pos: { x: me.x, y: me.y } }]);
    });
  }
});

describe('censer.ts l.60: what a guard reads of the smoke\'s hit (src/sim/weapons/frame.ts l.628 to l.639, guardFacts: the contract\'s EnemyHit.from)', () => {
  for (const r of rows) {
    it(`${r.label}, l.60 \`from: at\`: the hit says it comes from the knight's place, where he stands ${AWAY} radii from the field's (0, 0)`, () => {
      const fx = weaponFixture(ID, r.rank, r.form);
      const me = fx.state.rider.pos;
      me.x = radius(r) * AWAY;
      me.y = radius(r);
      still(fx, radius(r) * HALF, 0);
      run(fx, 1);
      expect(fx.hits.map((h) => h.from)).toEqual([{ x: me.x, y: me.y }]);
    });
  }
});

describe('censer.ts l.64: the kills of a tick are counted over every body it burns (game-plan/BALANCE-weapons.md l.815)', () => {
  const r = thurible;

  it('l.64 `kills +=`: a body the tick kills, beside a body of a later id that it does not kill: the kill heals', () => {
    const { fx, from } = wounded(r);
    const tick = fx.state.clock.tick;
    const dies = dying(fx, r);
    const lives = still(fx, radius(r) * HALF, 0);
    // The bed bites: the body that lives is the later of the two, so it is the last the tick burns.
    expect(lives.id).toBeGreaterThan(dies.id);
    run(fx, 1);
    expect(fx.hits.map((h) => h.enemyId)).toEqual([dies.id, lives.id]);
    expect(dies.gone).toBe(true);
    expect(lives.gone).toBe(false);
    expect(fx.state.rider.hp).toBeCloseTo(from + one, DIGITS);
    expect(paid(fx)).toEqual([[tick, one]]);
  });
});
