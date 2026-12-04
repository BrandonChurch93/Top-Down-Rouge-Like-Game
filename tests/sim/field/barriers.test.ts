// The barriers on the real field (Contract 3, S1: src/sim/contract/types.ts, Barrier; modules.ts,
// FieldModule.raise and lower; src/sim/field/barriers.ts): a solid another module lays for a time
// (a Sand Ridge, game-plan/ENEMIES-behaviours.md l.510, l.562, l.564; the Great Roc's drum,
// ENEMIES-bosses.md l.444; a lord's wall, ENEMIES-lords.md l.87). No expected number is typed: the sizes
// are settings and sums of them, the ticks are counted from the clock as it stands.
import { describe, expect, it, vi } from 'vitest';
import { planTable, settingNumber } from '../../../src/data/index';
import { RIDER_PASSING, hashState, levelId, solidGap, solidsOf } from '../../../src/sim/contract/index';
import type { Barrier, BarrierAsk, SolidShape, Vec } from '../../../src/sim/contract/index';
import { LINE, PICKUP, field } from '../../../src/sim/field/index';
import { WALLED_COURTYARD } from '../../../src/sim/field/maps';
import { freePlace, wayClear } from '../../../src/sim/field/solids';
import { body } from '../rider/helpers';
import { fieldFixture, tick } from './helpers';
import type { FieldFixture } from './helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const R = settingNumber('prop_small_radius_L');
const BODY = settingNumber('rider_body_radius_L');
/** A reach wide of every size of this file: the barrier, a thing under it and the knight's way round it. */
const WIDE = (R + BODY) * TWO * TWO;
const SMALL = Number.EPSILON * WIDE * WIDE * WIDE * WIDE;

/** A place of the open field with no solid of the level within WIDE of it: what is laid there meets the barrier alone. */
function clearPlace(f: FieldFixture): Vec {
  return freePlace(f.state, f.ctx, { x: f.state.view.w, y: 0 }, WIDE);
}
const circle = (at: Vec, r = R): SolidShape => ({ kind: 'circle', x: at.x, y: at.y, r });
/** A ridge: a capsule along x, twice as long as it is wide. */
const ridge = (at: Vec): SolidShape => ({ kind: 'capsule', x: at.x, y: at.y, hx: R * TWO, hy: 0, r: R });
const never = Number.MAX_SAFE_INTEGER;
const ask = (shape: SolidShape, over: Partial<BarrierAsk> = {}): BarrierAsk => ({ shape, until: never, owner: 'enemies', ...over });
const live = (f: FieldFixture): Barrier[] => f.state.field.barriers ?? [];

/** A Walled Courtyard level of the plan (GAME-PLAN-systems.md, the table of the levels), for the ids of its pillars. */
function courtLevel(): number {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'))!;
  const row = table.rows.find((r) => r[table.header.indexOf('Map shape')] === WALLED_COURTYARD);
  if (!row) throw new Error('the plan has no Walled Courtyard level');
  return Number(row[table.header.indexOf('Level')]);
}

describe('B BARRIERS: field.raise and field.lower (Contract 3, S1)', () => {
  it('a raise lays the barrier as asked, a copy of the shape, with what was given and nothing else', () => {
    const f = fieldFixture();
    const at = clearPlace(f);
    const shape = ridge(at);
    const id = field.raise(f.state, f.ctx, ask(shape));
    expect(live(f)).toHaveLength(1);
    const b = live(f)[0]!;
    expect(b.id).toBe(id);
    expect(b.class).toBe('barrier');
    expect(b.shape).toEqual(shape);
    expect(b.shape).not.toBe(shape);
    expect(b.until).toBe(never);
    expect(b.owner).toBe('enemies');
    for (const key of ['ownerId', 'passUntilClear', 'passing', 'stopsShots']) expect(key in b).toBe(false);

    const owner = body(f, at.x + WIDE * TWO, at.y);
    const until = f.state.clock.tick + f.ctx.ticks(1);
    const id2 = field.raise(f.state, f.ctx, { shape: circle({ x: at.x, y: at.y + WIDE * TWO }), until, owner: 'boss', ownerId: owner.id, passUntilClear: true, stopsShots: true });
    const b2 = live(f).find((x) => x.id === id2)!;
    expect(b2.until).toBe(until);
    expect(b2.owner).toBe('boss');
    expect(b2.ownerId).toBe(owner.id);
    expect(b2.passUntilClear).toBe(true);
    expect(b2.stopsShots).toBe(true);
    expect(b2.passing).toEqual([]);
  });

  it('its id is no solid\'s of the level and no other barrier\'s, a lowered one\'s is not used again, and the list stands in id order', () => {
    for (const yard of [false, true]) {
      const f = yard ? fieldFixture({ level: levelId({ land: 1, level: courtLevel() }) }) : fieldFixture();
      // In the yard the barriers are laid about its start; on the open field at a clear place.
      const at = yard ? { x: 0, y: 0 } : clearPlace(f);
      if (yard) expect(solidsOf(f.state).length + field.solidsNear(f.state, f.ctx, at, settingNumber('courtyard_size_L')).length).toBeGreaterThan(0);
      const levelIds = new Set([...solidsOf(f.state), ...(f.state.field.solids ?? []), ...field.solidsNear(f.state, f.ctx, at, settingNumber('courtyard_size_L'))].map((s) => s.id));
      const ids: number[] = [];
      for (let i = 0; i <= TWO; i++) ids.push(field.raise(f.state, f.ctx, ask(circle({ x: at.x, y: at.y + i * WIDE }))));
      expect(field.lower(f.state, f.ctx, ids[1]!)).toBe(true);
      ids.push(field.raise(f.state, f.ctx, ask(circle({ x: at.x, y: at.y - WIDE }))));
      expect(new Set(ids).size).toBe(ids.length);
      for (const id of ids) expect(levelIds.has(id)).toBe(false);
      const stands = live(f).map((b) => b.id);
      expect(stands).toEqual([...stands].sort((a, b) => a - b));
      expect(new Set(stands)).toEqual(new Set(ids.filter((id) => id !== ids[1])));
    }
  });

  it('solidsOf and the field\'s solidsNear give it with the level\'s solids, after them; solidsNear gives none beyond its reach', () => {
    const f = fieldFixture();
    const at = clearPlace(f);
    const before = solidsOf(f.state).length;
    const id = field.raise(f.state, f.ctx, ask(ridge(at)));
    const all = solidsOf(f.state);
    expect(all).toHaveLength(before + 1);
    expect(all[all.length - 1]!.id).toBe(id);
    const near = field.solidsNear(f.state, f.ctx, at, BODY);
    expect(near.map((s) => s.id)).toEqual([id]);
    // From beside it: within the reach it is given, a hair beyond the reach it is not.
    const beside = { x: at.x, y: at.y + R + BODY };
    expect(field.solidsNear(f.state, f.ctx, beside, BODY + SMALL).map((s) => s.id)).toEqual([id]);
    expect(field.solidsNear(f.state, f.ctx, beside, BODY - SMALL * TWO)).toEqual([]);
  });

  it('it stands until its tick and is taken off in step 15 of the first tick at or past it, whatever the run\'s phase', () => {
    for (const phase of ['live', 'settling'] as const) {
      const f = fieldFixture();
      const at = clearPlace(f);
      const span = f.ctx.ticks(1);
      const until = f.state.clock.tick + span;
      const id = field.raise(f.state, f.ctx, ask(circle(at), { until }));
      f.state.run.phase = phase;
      if (phase === 'settling') f.state.run.settleUntil = never;
      for (let i = 1; i < span; i++) {
        f.state.clock.tick += 1;
        field.cleanUp(f.state, f.ctx);
        expect(live(f).map((b) => b.id)).toEqual([id]);
      }
      f.state.clock.tick += 1;
      expect(f.state.clock.tick).toBe(until);
      field.cleanUp(f.state, f.ctx);
      expect(live(f)).toEqual([]);
      expect(solidsOf(f.state).some((s) => s.id === id)).toBe(false);
      expect(field.solidsNear(f.state, f.ctx, at, BODY)).toEqual([]);
    }
  });

  it('a barrier whose tick is already past when it is laid stands until the tick\'s step 15 and no longer', () => {
    const f = fieldFixture();
    const id = field.raise(f.state, f.ctx, ask(circle(clearPlace(f)), { until: f.state.clock.tick }));
    expect(live(f).map((b) => b.id)).toEqual([id]);
    field.cleanUp(f.state, f.ctx);
    expect(live(f)).toEqual([]);
  });

  it('lower takes it off before its tick and says so; an id that no barrier has is answered false and nothing is moved', () => {
    const f = fieldFixture();
    const at = clearPlace(f);
    const a = field.raise(f.state, f.ctx, ask(circle(at)));
    const b = field.raise(f.state, f.ctx, ask(circle({ x: at.x, y: at.y + WIDE })));
    expect(field.lower(f.state, f.ctx, a)).toBe(true);
    expect(live(f).map((x) => x.id)).toEqual([b]);
    expect(field.lower(f.state, f.ctx, a)).toBe(false);
    const levelSolid = solidsOf(f.state).find((s) => s.class !== 'barrier');
    if (levelSolid) expect(field.lower(f.state, f.ctx, levelSolid.id)).toBe(false);
    expect(live(f).map((x) => x.id)).toEqual([b]);
    expect(field.lower(f.state, f.ctx, b)).toBe(true);
    expect(live(f)).toEqual([]);
  });

  it('at the raise the gems, the coins, the pickups and the props under it go to a free place beside it; what lies clear of it stays', () => {
    const f = fieldFixture();
    const at = clearPlace(f);
    const shape = ridge(at);
    const under: Vec[] = [{ x: at.x, y: at.y }, { x: at.x + R, y: at.y + R / TWO }, { x: at.x - R * TWO, y: at.y - R / TWO }];
    const clear: Vec = { x: at.x, y: at.y + R + R };
    for (const p of [clear, ...under]) {
      field.place(f.state, f.ctx, { kind: 'gem', pos: { ...p }, xp: settingNumber('xp_fodder') });
      field.place(f.state, f.ctx, { kind: 'coin', pos: { ...p }, gold: settingNumber('coin'), line: LINE.coin });
      field.place(f.state, f.ctx, { kind: 'pickup', pos: { ...p }, pickup: PICKUP.food, amount: settingNumber('food_heal') });
    }
    // A breakable whose foot reaches under the ridge from beside it, and one clear of it.
    const propUnder = { id: f.state.field.props.length, pos: { x: at.x, y: at.y + R + R / TWO }, kind: 'standard', hp: 1, radius: R };
    const propClear = { id: f.state.field.props.length + 1, pos: { x: at.x, y: at.y - WIDE }, kind: 'standard', hp: 1, radius: R };
    f.state.field.props.push(propUnder, propClear);
    const fl = f.state.field;
    const marks = [...fl.gems, ...fl.coins, ...fl.pickups];
    const was = marks.map((m) => ({ ...m.pos }));

    field.raise(f.state, f.ctx, ask(shape));
    const way = wayClear(f.ctx);
    marks.forEach((m, i) => {
      if (solidGap(shape, was[i]!.x, was[i]!.y, 0) < 0) {
        expect(m.pos).not.toEqual(was[i]);
        expect(solidGap(shape, m.pos.x, m.pos.y, 0)).toBeGreaterThanOrEqual(way - SMALL);
        // The nearest free place: no farther from where it lay than across the ridge and the way round it.
        expect(Math.sqrt((m.pos.x - was[i]!.x) * (m.pos.x - was[i]!.x) + (m.pos.y - was[i]!.y) * (m.pos.y - was[i]!.y))).toBeLessThanOrEqual(R + way + SMALL);
      } else {
        expect(m.pos).toEqual(was[i]);
      }
    });
    // Of each kind one at the least lay under it, and one clear of it.
    for (const list of [fl.gems, fl.coins, fl.pickups]) {
      const lay = list.map((m) => solidGap(shape, was[marks.indexOf(m)]!.x, was[marks.indexOf(m)]!.y, 0) < 0);
      expect(lay).toContain(true);
      expect(lay).toContain(false);
    }
    expect(solidGap(shape, propUnder.pos.x, propUnder.pos.y, R)).toBeGreaterThanOrEqual(way - SMALL);
    expect(propClear.pos).toEqual({ x: at.x, y: at.y - WIDE });
  });

  it('a gem, a coin and a pickup dropped on a standing barrier are laid free of it (a Sand Ridge, ENEMIES-behaviours.md l.510; the Great Roc\'s drum, ENEMIES-bosses.md l.444)', () => {
    const f = fieldFixture();
    const at = clearPlace(f);
    const shape = circle(at);
    field.raise(f.state, f.ctx, ask(shape));
    field.place(f.state, f.ctx, { kind: 'gem', pos: { ...at }, xp: settingNumber('xp_fodder') });
    field.place(f.state, f.ctx, { kind: 'coin', pos: { ...at }, gold: settingNumber('coin'), line: LINE.coin });
    field.place(f.state, f.ctx, { kind: 'pickup', pos: { ...at }, pickup: PICKUP.food, amount: settingNumber('food_heal') });
    for (const thing of [f.state.field.gems[0]!, f.state.field.coins[0]!, f.state.field.pickups[0]!]) {
      expect(solidGap(shape, thing.pos.x, thing.pos.y, 0)).toBeGreaterThanOrEqual(wayClear(f.ctx) - SMALL);
    }
    // And once it is lowered a thing dropped there lies where it fell.
    field.lower(f.state, f.ctx, live(f)[0]!.id);
    field.place(f.state, f.ctx, { kind: 'gem', pos: { ...at }, xp: settingNumber('xp_fodder') });
    expect(f.state.field.gems[1]!.pos).toEqual(at);
  });

  it('passUntilClear: who overlaps it at the raise is noted, bodies in the list\'s order and then the knight; who does not is not', () => {
    const f = fieldFixture();
    const at = clearPlace(f);
    const inside = body(f, at.x, at.y, { radius: BODY });
    const outside = body(f, at.x + R + BODY + BODY, at.y, { radius: BODY });
    const rim = body(f, at.x, at.y + R + BODY / TWO, { radius: BODY });
    const gone = body(f, at.x, at.y, { radius: BODY, gone: true });
    f.state.rider.pos = { x: at.x - R, y: at.y };
    const id = field.raise(f.state, f.ctx, ask(circle(at), { passUntilClear: true }));
    const b = live(f).find((x) => x.id === id)!;
    expect(b.passing).toEqual([inside.id, rim.id, RIDER_PASSING]);
    expect(b.passing).not.toContain(outside.id);
    expect(b.passing).not.toContain(gone.id);
    // Without the word nobody is noted, though they overlap it all the same.
    const plain = field.raise(f.state, f.ctx, ask(circle(at)));
    expect('passing' in live(f).find((x) => x.id === plain)!).toBe(false);
    // And a knight who stands clear of it is not noted.
    f.state.rider.pos = { x: at.x - R - BODY - BODY, y: at.y };
    const third = field.raise(f.state, f.ctx, ask(circle(at), { passUntilClear: true }));
    expect(live(f).find((x) => x.id === third)!.passing).toEqual([inside.id, rim.id]);
  });

  it('who passes it passes it until he is once clear of it: step 15 takes out the body that is clear or gone and the knight who is clear, and none comes back', () => {
    const f = fieldFixture();
    const at = clearPlace(f);
    const one = body(f, at.x, at.y, { radius: BODY });
    const two = body(f, at.x, at.y - R, { radius: BODY });
    const three = body(f, at.x + R, at.y, { radius: BODY });
    f.state.rider.pos = { x: at.x, y: at.y };
    const id = field.raise(f.state, f.ctx, ask(circle(at), { passUntilClear: true }));
    const passing = (): number[] => live(f).find((x) => x.id === id)!.passing!;
    expect(passing()).toEqual([one.id, two.id, three.id, RIDER_PASSING]);
    tick(f);
    expect(passing()).toEqual([one.id, two.id, three.id, RIDER_PASSING]);
    // The first body leaves it: on the rim it is clear.
    one.pos = { x: at.x + R + BODY, y: at.y };
    tick(f);
    expect(passing()).toEqual([two.id, three.id, RIDER_PASSING]);
    // It walks back in: it is stopped as every body is, and is not noted again.
    one.pos = { x: at.x, y: at.y };
    tick(f);
    expect(passing()).toEqual([two.id, three.id, RIDER_PASSING]);
    // The second dies inside it.
    two.gone = true;
    tick(f);
    expect(passing()).toEqual([three.id, RIDER_PASSING]);
    // The knight rides out of it.
    f.state.rider.pos = { x: at.x - R - BODY - SMALL, y: at.y };
    tick(f);
    expect(passing()).toEqual([three.id]);
    f.state.rider.pos = { x: at.x, y: at.y };
    tick(f);
    expect(passing()).toEqual([three.id]);
    // The third is taken from the list of the bodies.
    f.state.enemies = f.state.enemies.filter((e) => e.id !== three.id);
    tick(f);
    expect(passing()).toEqual([]);
  });

  it('the state\'s hash carries a standing barrier, and the same asks on the same seed give the same hash', () => {
    const run = (raise: boolean): string | number => {
      const f = fieldFixture();
      const at = clearPlace(f);
      if (raise) field.raise(f.state, f.ctx, ask(ridge(at), { passUntilClear: true, stopsShots: true }));
      return hashState(f.state);
    };
    expect(run(true)).toBe(run(true));
    expect(run(true)).not.toBe(run(false));
  });
});
