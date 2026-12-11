// Sand Ridges, the land rule of LA4 (game-plan/ENEMIES-behaviours.md l.559 to l.568; the table of l.511; the
// caps of l.522 to l.533; the shared placement of l.519). Every number is read from the data: the card's
// measures, the settings, the views.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HAZARD_EFFECTS, firstHit, makeFixture, placeFree, shapeBox, shapeHoled, sharedStatus, solidGap, solidsOf, stubModules } from '../../../src/sim/contract/index';
import type { Barrier, Enemy, EnemyForm, Hazard, HazardShape, Solid, State, Vec } from '../../../src/sim/contract/index';
import { hypot } from '../../../src/core/math';
import { attackCardLaysMark, eliteAttackNumber, enemyCardNumber, enemyCards } from '../../../src/data/index';
import { barriersStep, lowerBarrier, raiseBarrier } from '../../../src/sim/field/barriers';
import { bodyDef, bodyId, enemies, hostOf } from '../../../src/sim/enemies/index';
import { ruleCap, ruleInPlay, siteFree } from '../../../src/sim/enemies/landrule';
import { warningBudget } from '../../../src/sim/enemies/plan';
import { NEUTRAL_CLASS, marksOf, num } from '../../../src/sim/enemies/reads';
import { wayOut } from '../../../src/sim/rider/way-out';
import { RIDGE, RIDGE_CARRIERS, RIDGE_RULE, carriesRidges, clearOfSolids, ridgeAt, ridgeMeasures, ridgeOf, ridgeSolid, ridges } from '../../../src/sim/enemies/ridges';
import type { Ridge } from '../../../src/sim/enemies/ridges';
import { pairAtItsStart } from './pair-start';
import { makeBed } from './ridges-bed';
import type { Bed } from './driver';

/**
 * The limit of one test of this file on the machine's own clock, named (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT; O1000). Of the test alone: no rule of the game reads it.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const CARD = 'Sand Ridges, LA4 Flanker, Heavy Shieldbearer and Charger';
const LAND = 'LA4';
const ALPHA = 'Triple Briar Lunge, Alpha Dire Wolf';
const CAP = 'LandRule.SandRidgesCap';
const [RAIDER, GOLEM, SCORPION] = RIDGE_CARRIERS as [string, string, string];
const CUT = 'Cut-in, Pack Flanker';
const RAM = 'Ram, Telegraphed Charger';
const m = ridgeMeasures();
const RIGHT: Vec = { x: 1, y: 0 };

/** The riders' modules a test wrote a double on: taken off again after each test (the stubs are shared). */
const doubled: object[] = [];
afterEach(() => {
  for (const rider of doubled.splice(0)) {
    delete (rider as { wayOut?: unknown }).wayOut;
    delete (rider as { tellWayOut?: unknown }).tellWayOut;
  }
});

const ridgesOf = (bed: Bed): Hazard[] => bed.state.hazards.filter((h) => h.own['hand'] === RIDGE);
const barriersOf = (state: State): Barrier[] => state.field.barriers ?? [];

/** The rider's way out, doubled: it notes what stood when it was asked and what it was told. */
function double(bed: Bed, open: () => boolean): { asks: { laid: number; ridges: string[] }[]; told: string[] } {
  const way = { asks: [] as { laid: number; ridges: string[] }[], told: [] as string[] };
  doubled.push(bed.ctx.modules.rider);
  Object.assign(bed.ctx.modules.rider, {
    wayOut(state: State, _ctx: unknown, laid: readonly unknown[]) {
      way.asks.push({ laid: laid.length, ridges: state.hazards.filter((h) => h.own['hand'] === RIDGE).map((h) => h.phase) });
      return open() ? { place: { ...state.rider.pos }, at: state.clock.tick, still: true } : null;
    },
    tellWayOut: (_state: State, outcome: string) => void way.told.push(outcome),
  });
  return way;
}

const idOf = (bed: Bed, name: string, land = LAND) => bodyId(bed.data, land, name);
const laterLevel = (): number => eliteAttackNumber(ALPHA, 'snagCapLaterFromLevel');
const atLevel = (bed: Bed, level: number): void => {
  bed.state.meta.level = { ...bed.state.meta.level, level };
};
/** A place in the view, clear of the rider and of the other places of its kind: ridges across x, side by side in y. */
const spot = (bed: Bed, i = 0): Vec => ({ x: bed.state.rider.pos.x + m.across * 2, y: bed.state.rider.pos.y + (i - 1) * m.across * 3 });
/** A carrier far from the rider, so that it comes to no card of its own within a test. */
const idle = (bed: Bed, name = RAIDER, form: EnemyForm = 'regular', land = LAND): Enemy =>
  bed.put(idOf(bed, name, land), form, { x: bed.state.rider.pos.x - bed.state.view.w * 4, y: bed.state.rider.pos.y });
/** The rule's own call, as the module makes it when a carrier's attack ended: the ridge it laid, or none. */
function end(bed: Bed, e: Enemy, at: Vec, dir: Vec = RIGHT, blocked = false): Hazard | undefined {
  const before = new Set(bed.state.hazards.map((h) => h.id));
  ridges.ended!(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, { at, dir, card: CUT, blocked });
  return ridgesOf(bed).find((h) => !before.has(h.id));
}
function until(bed: Bed, stop: () => boolean, most = 2000): number {
  for (let n = 1; n <= most; n++) {
    bed.step();
    if (stop()) return n;
  }
  throw new Error('The bed never came to the stop');
}
const capsule = (h: Hazard): { x0: number; y0: number; x1: number; y1: number; r: number } => {
  if (h.shape.kind !== 'capsule') throw new Error('A ridge is a capsule');
  return h.shape;
};
/** The middle of the near face of a ridge laid across x from `at` by a body of radius `r`: where its measures put it. */
const nearX = (at: Vec, r: number): number => at.x + r + m.pastFeet;
const midOf = (h: Hazard): Vec => ({ x: (capsule(h).x0 + capsule(h).x1) / 2, y: (capsule(h).y0 + capsule(h).y1) / 2 });
const solid = (id: number, cls: Solid['class'], x: number, y: number, r: number): Solid => ({ id, class: cls, shape: { kind: 'circle', x, y, r } });
/** A hit of another body's that can hurt, on the ground: a damage shape. */
const danger = (bed: Bed, e: Enemy, at: Vec, r: number, phase: 'tell' | 'live' = 'live'): Hazard => {
  const tick = bed.state.clock.tick;
  const h: Hazard = { id: 800000 + bed.state.hazards.length, ownerId: e.id, owner: 'enemies', attack: 'A hit of the test', class: 'Hit', phase, shape: { kind: 'circle', x: at.x, y: at.y, r }, liveAt: phase === 'live' ? tick : tick + bed.ctx.ticks(m.solid), endAt: tick + bed.ctx.ticks(m.solid) * 4, once: true, raw: 1, own: { stays: true } };
  bed.state.hazards.push(h);
  return h;
};
/** A place of the land held through a whole test: an effect of the enemies' far outside the view that hurts nothing and holds one. */
function holder(bed: Bed, i: number): void {
  const rider = bed.state.rider.pos;
  const tick = bed.state.clock.tick;
  const far = bed.ctx.ticks(m.tell + m.solid) * 8;
  bed.state.hazards.push({ id: 700000 + i, ownerId: 0, owner: 'enemies', attack: 'A place of the test', class: NEUTRAL_CLASS, phase: 'tell', shape: { kind: 'circle', x: rider.x - bed.state.view.w * 4, y: rider.y + bed.state.view.h * i, r: 0 }, liveAt: tick + far, endAt: tick + far, once: true, raw: 0, effect: 'none', own: { place: true, stays: true, effect: 'none' } });
}

describe('Sand Ridges: who carries the rule and what the data says of it', () => {
  it('the three carriers are bodies of LA4 of the three roles the card names; the card lays no danger mark and names no damage', () => {
    const bed = makeBed();
    const card = enemyCards.find((c) => c.heading === CARD)!;
    for (const name of RIDGE_CARRIERS) {
      const e = idle(bed, name);
      expect(CARD.includes(e.role.split(' ').slice(-1)[0]!), e.role).toBe(true);
      expect(card.fields['When']!.raw).toContain(name);
      expect([carriesRidges(bed.ctx, e), carriesRidges(bed.ctx, idle(bed, name, 'elite'))]).toEqual([true, true]);
      expect(carriesRidges(bed.ctx, idle(bed, name, 'helper'))).toBe(false);
    }
    expect(CARD).toContain(LAND);
    expect(ridges.rule).toBe(RIDGE_RULE);
    expect(CARD.startsWith(RIDGE_RULE)).toBe(true);
    expect(attackCardLaysMark('behaviours', CARD, true)).toBe(false);
    expect(marksOf(CARD, true)).toEqual([]);
    expect(card.fields['Strike']!.raw).toContain('No damage or speed status');
  });

  it('the measures are the card\'s: the tell, the solid\'s time, the ridge across and along, the two distances ahead', () => {
    const card = enemyCards.find((c) => c.heading === CARD)!;
    const of = (field: string, unit: string): number[] => card.fields[field]!.measures.filter((x) => x.unit === unit).map((x) => x.value);
    expect([m.tell]).toEqual(of('Tell', 's'));
    expect([m.solid]).toEqual(of('Strike', 's'));
    expect([m.across, m.thick]).toEqual(of('Tell', 'L'));
    expect([m.pastFeet, m.pastTip]).toEqual(of('When', 'L').slice(0, 2));
    expect([m.tell, m.solid, m.thick]).toEqual([enemyCardNumber(CARD, 'Tell', 'time_s'), enemyCardNumber(CARD, 'Strike', 'time_s'), enemyCardNumber(CARD, 'Tell', 'thick_L')]);
    // The card's own words of the two: the feet's first, the tip's second; the widths of the way out after them.
    expect(card.fields['When']!.raw).toMatch(/forward of the stopped feet, or .* forward of the Cone tip/);
    const data = makeBed().data;
    expect(of('When', 'L').slice(2)).toEqual([data.number('way_out_solid_L'), data.number('way_out_clear_L')]);
    for (const v of [m.tell, m.solid, m.across, m.thick, m.pastFeet, m.pastTip]) expect(v).toBeGreaterThan(0);
    expect(m.across).toBeGreaterThan(m.thick);
    expect(m.pastTip).toBeGreaterThan(m.pastFeet);
  });

  it('no ridge for a helper, for another body of the land, for a body of another land', () => {
    const bed = makeBed();
    const other = 'Sand Skitterer';
    expect(end(bed, idle(bed, RAIDER, 'helper'), spot(bed))).toBeUndefined();
    expect(end(bed, idle(bed, other), spot(bed))).toBeUndefined();
    expect(end(bed, idle(bed, 'Gargoyle Hound', 'regular', 'LA1'), spot(bed))).toBeUndefined();
    expect(bed.state.hazards.filter((h) => h.own['rule'] !== undefined)).toEqual([]);
    expect(end(bed, idle(bed), spot(bed))).toBeDefined();
  });
});

describe('Sand Ridges: where the ridge stands (l.561, l.562)', () => {
  it('a rush: the near face one body radius and the card\'s step ahead of the stopped feet, centred on the bearing, the ridge across it', () => {
    const bed = makeBed();
    for (const name of [RAIDER, SCORPION]) {
      const e = idle(bed, name);
      const at = spot(bed);
      const ridge = ridgeAt(bed.ctx, e, at, RIGHT)!;
      expect(ridge.mid.x - ridge.r).toBeCloseTo(nearX(at, e.radius));
      expect(ridge.mid.y).toBe(at.y);
      expect(ridge.r * 2).toBe(m.thick);
      // Across the bearing, tip to tip with its round ends: the card's length.
      const [a, b] = ridge.tips;
      expect([a.x, b.x]).toEqual([ridge.mid.x, ridge.mid.x]);
      expect(Math.abs(b.y - a.y) + ridge.r * 2).toBeCloseTo(m.across);
      expect((a.y + b.y) / 2).toBeCloseTo(at.y);
    }
  });

  it('the shove: the near face the card\'s other step ahead of the cone\'s tip, whatever the body\'s radius', () => {
    const bed = makeBed();
    const e = idle(bed, GOLEM);
    const at = spot(bed);
    const ridge = ridgeAt(bed.ctx, e, at, RIGHT)!;
    expect(ridge.mid.x - ridge.r).toBeCloseTo(at.x + m.pastTip);
    expect(e.radius).toBeGreaterThan(0);
  });

  it('the bearing is made a unit; one of no length gives no ridge; no minus zero stands in a ridge, whatever the bearing', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    const e = idle(bed);
    const at = spot(bed);
    const long = ridgeAt(bed.ctx, e, at, { x: 0, y: m.across * 7 })!;
    expect(long.dir).toEqual({ x: 0, y: 1 });
    expect(long.mid.y - long.r).toBeCloseTo(at.y + e.radius + m.pastFeet);
    expect(ridgeAt(bed.ctx, e, at, { x: 0, y: 0 })).toBeNull();
    expect(end(bed, e, at, { x: 0, y: 0 })).toBeUndefined();
    const minusZeros = (value: unknown, path: string, out: string[] = []): string[] => {
      if (typeof value === 'number') {
        if (Object.is(value, -0)) out.push(path);
      } else if (Array.isArray(value)) value.forEach((v, i) => minusZeros(v, `${path}[${i}]`, out));
      else if (value !== null && typeof value === 'object') for (const [k, v] of Object.entries(value)) minusZeros(v, `${path}.${k}`, out);
      return out;
    };
    expect(minusZeros({ a: [0, { b: -0 }] }, 's')).toEqual(['s.a[1].b']);
    const ways = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1], [1, -0], [-0, 1], [-1, -0], [-0, -1]] as const;
    for (const [zero, x, y] of [0, -0].flatMap((z) => ways.map(([x, y]) => [z, x, y] as const))) {
      const one = makeBed();
      const body = idle(one);
      expect(minusZeros(ridgeAt(one.ctx, body, { x: zero, y: zero }, { x, y }), 'place'), `${x} ${y}`).toEqual([]);
      const h = end(one, body, { x: zero, y: zero }, { x, y })!;
      expect(h, `${x} ${y}`).toBeDefined();
      expect(minusZeros(h, 'ridge'), `${x} ${y}`).toEqual([]);
      expect(minusZeros(ridgeSolid(h), 'solid'), `${x} ${y}`).toEqual([]);
      one.state.rider.pos = { x: one.state.view.w * 8, y: 0 };
      until(one, () => barriersOf(one.state).length > 0);
      expect(minusZeros(barriersOf(one.state), 'barriers'), `${x} ${y}`).toEqual([]);
    }
  });
});

describe('Sand Ridges: from its bracket to its end (l.562 to l.565)', () => {
  it('the tell: one neutral shape that hurts nothing and is no solid; at its end the field raises the very footprint for the solid\'s time', () => {
    const bed = makeBed();
    bed.step();
    const e = idle(bed);
    const at = spot(bed);
    const h = end(bed, e, at)!;
    const tick = bed.state.clock.tick;
    expect(ridgesOf(bed).length).toBe(1);
    // The contract's word for a shape that will be a solid (3B, HazardEffect): no second word of the rule's own beside it.
    expect(HAZARD_EFFECTS).toContain(h.effect);
    expect([h.attack, h.class, h.raw, h.effect, h.own['effect'], h.phase, h.once, h.card, h.ownerId, h.owner]).toEqual([RIDGE_RULE, NEUTRAL_CLASS, 0, 'solid', undefined, 'tell', false, CARD, e.id, 'enemies']);
    expect([h.tellAt, h.liveAt, h.endAt]).toEqual([tick, tick + bed.ctx.ticks(m.tell), tick + bed.ctx.ticks(m.tell) + bed.ctx.ticks(m.solid)]);
    expect([h.own['rule'], h.own['place'], h.own['stays'], h.mark, h.group]).toEqual([RIDGE_RULE, true, true, undefined, undefined]);
    const shape = { ...capsule(h) };
    expect(shape.x0 - shape.r).toBeCloseTo(nearX(at, e.radius));
    // "No solid collision in the tell": no barrier, and nothing on the way along the bearing.
    until(bed, () => {
      if (bed.state.clock.tick < h.liveAt) {
        expect(barriersOf(bed.state)).toEqual([]);
        expect(firstHit(solidsOf(bed.state), at.x, at.y, at.x + m.across, at.y)).toBeNull();
        expect(h.phase).toBe('tell');
      }
      return bed.state.clock.tick === h.liveAt;
    });
    expect(h.phase).toBe('live');
    const [b] = barriersOf(bed.state);
    expect(barriersOf(bed.state).length).toBe(1);
    expect([b!.class, b!.owner, b!.ownerId, b!.stopsShots, b!.until, b!.passUntilClear]).toEqual(['barrier', 'enemies', e.id, true, h.endAt, undefined]);
    expect(b!.shape).toEqual(ridgeSolid(h));
    expect(h.own['solid']).toBe(b!.id);
    // The solid is the hazard's own capsule: its two ends and its depth; the bracket never moved.
    expect(capsule(h)).toEqual(shape);
    expect(b!.shape).toEqual({ kind: 'capsule', x: (shape.x0 + shape.x1) / 2, y: (shape.y0 + shape.y1) / 2, hx: (shape.x1 - shape.x0) / 2, hy: (shape.y1 - shape.y0) / 2, r: shape.r });
    // A way along the bearing now meets it at its near face.
    const hit = firstHit(solidsOf(bed.state), at.x, at.y, at.x + m.across, at.y)!;
    expect(at.x + m.across * hit.t).toBeCloseTo(nearX(at, e.radius));
    // It hurts nothing while it stands, and is raised once.
    until(bed, () => {
      if (ridgesOf(bed).includes(h)) expect([h.phase, h.raw, h.effect, barriersOf(bed.state).length]).toEqual(['live', 0, 'solid', 1]);
      return !ridgesOf(bed).includes(h);
    });
    expect(bed.state.clock.tick).toBe(h.endAt);
  });

  it('the manager\'s conditions on one ridge, with the field\'s own barriers: no collision in the tell; a wall and only a wall while it stands, in the knight\'s hit safety too; read as solid terrain; gone at its end', () => {
    const stubs = stubModules();
    const f = makeFixture({ modules: { ...stubs, enemies, field: { ...stubs.field, raise: raiseBarrier, lower: (s, _c, id) => lowerBarrier(s, id), cleanUp: (s, c) => barriersStep(s, c) } } });
    const step = (): void => {
      f.state.clock.tick += 1;
      enemies.move(f.state, f.ctx);
      enemies.cleanUp(f.state, f.ctx);
      f.modules.field.cleanUp(f.state, f.ctx);
    };
    step();
    const rider = f.state.rider.pos;
    const e = enemies.spawn(f.state, f.ctx, { body: bodyId(f.data, LAND, RAIDER), form: 'regular', pos: { x: rider.x - f.state.view.w * 4, y: rider.y }, hpMult: 1, hp: null, slot: -1 });
    ridges.ended!(f.state, f.ctx, hostOf(f.state, f.ctx), e, { at: { x: rider.x + m.across * 2, y: rider.y }, dir: RIGHT, card: CUT, blocked: false });
    const h = f.state.hazards.find((x) => x.own['hand'] === RIDGE)!;
    const mid = midOf(h);
    // No hit of any kind lands on the knight through the whole of it: his hit safety (l.564).
    f.state.rider.safetyUntil = h.endAt * 2;
    // What every preview and every mover reads: the field's solids. A feeler through the ridge along the
    // bearing, and a body's circle on its middle.
    const wall = (): boolean[] => [firstHit(solidsOf(f.state), mid.x - m.across, mid.y, mid.x + m.across, mid.y) !== null, !placeFree(solidsOf(f.state), mid.x, mid.y, e.radius, 0)];
    // The knight and all he carries, and what the ridge is as a hit: nothing of them moves.
    const knight = (): string => JSON.stringify([f.state.rider, f.state.build, f.state.charges, f.state.options]);
    const hit = (x: Hazard): unknown[] => [x.raw, x.effect, x.class, x.once];
    const before = knight();
    const asHit = hit(h);
    expect([h.raw, h.effect === undefined, h.class]).toEqual([0, false, NEUTRAL_CLASS]);
    const seen: Record<'tell' | 'stands' | 'after', number> = { tell: 0, stands: 0, after: 0 };
    while (f.state.clock.tick < h.endAt + 2) {
      step();
      const tick = f.state.clock.tick;
      const part = tick < h.liveAt ? 'tell' : tick < h.endAt ? 'stands' : 'after';
      seen[part] += 1;
      // (a) l.562, "No solid collision in the tell"; (d) l.565, "At solid expiry collision drops immediately".
      // (b), (c) l.564: solid for movement and for the previews from the tell's end to the tick before its last.
      expect(wall(), `${part} at ${tick}`).toEqual(part === 'stands' ? [true, true] : [false, false]);
      // (b) l.564, "No damage or speed status and no aim or input change".
      expect(knight(), `${part} at ${tick}`).toBe(before);
      expect(hit(h), `${part} at ${tick}`).toEqual(asHit);
      expect(f.state.hazards.filter((x) => x.own['rule'] === RIDGE_RULE && (x.raw !== 0 || x.effect === undefined)), `${part} at ${tick}`).toEqual([]);
    }
    expect(seen).toEqual({ tell: f.ctx.ticks(m.tell) - 1, stands: f.ctx.ticks(m.solid), after: 3 });
    // The reader of this test sees a change: a knight one point down is another knight.
    f.state.rider.hp -= 1;
    expect(knight()).not.toBe(before);
  });

  it('with the field\'s own barriers: the crest stands from the tell\'s end and is gone in the clean-up of its last tick; its shape is solid to a body\'s circle', () => {
    const stubs = stubModules();
    const f = makeFixture({ modules: { ...stubs, enemies, field: { ...stubs.field, raise: raiseBarrier, lower: (s, _c, id) => lowerBarrier(s, id), cleanUp: (s, c) => barriersStep(s, c) } } });
    const step = (): void => {
      f.state.clock.tick += 1;
      enemies.move(f.state, f.ctx);
      enemies.cleanUp(f.state, f.ctx);
      f.modules.field.cleanUp(f.state, f.ctx);
    };
    step();
    const rider = f.state.rider.pos;
    const e = enemies.spawn(f.state, f.ctx, { body: bodyId(f.data, LAND, RAIDER), form: 'regular', pos: { x: rider.x - f.state.view.w * 4, y: rider.y }, hpMult: 1, hp: null, slot: -1 });
    const at = { x: rider.x + m.across * 2, y: rider.y };
    ridges.ended!(f.state, f.ctx, hostOf(f.state, f.ctx), e, { at, dir: RIGHT, card: CUT, blocked: false });
    const h = f.state.hazards.find((x) => x.own['hand'] === RIDGE)!;
    const stood: number[] = [];
    while (f.state.clock.tick < h.endAt + 2) {
      step();
      if (barriersOf(f.state).length > 0) stood.push(f.state.clock.tick);
    }
    // After the clean-up of each tick from the tell's end to the one before its last: the knight, who moves
    // before the enemies, meets it on the solid's time in ticks.
    expect(stood[0]).toBe(h.liveAt);
    expect(stood[stood.length - 1]).toBe(h.endAt - 1);
    expect(stood.length).toBe(f.ctx.ticks(m.solid));
    expect(f.state.hazards.filter((x) => x.own['hand'] === RIDGE)).toEqual([]);
    // A circle against the ridge's solid: on its middle it is in it by the half depth and its own radius.
    const mid = midOf(h);
    expect(solidGap(ridgeSolid(h), mid.x, mid.y, e.radius)).toBeCloseTo(0 - m.thick / 2 - e.radius);
    expect(solidGap(ridgeSolid(h), mid.x - m.thick / 2 - e.radius, mid.y, e.radius)).toBeCloseTo(0);
  });

  it('the rider on the bracket at the tell\'s end: the harmless crumble, nothing raised, the site free at once', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    bed.step();
    const raised: unknown[] = [];
    const raise = bed.ctx.modules.field.raise!;
    bed.ctx.modules.field.raise = (s, c, ask) => {
      raised.push(ask);
      return raise(s, c, ask);
    };
    const e = idle(bed);
    const at = spot(bed);
    const h = end(bed, e, at)!;
    bed.step(h.liveAt - bed.state.clock.tick - 1);
    bed.state.rider.pos = { x: midOf(h).x - m.thick / 2 - bed.data.number('rider_body_radius_L') / 2, y: at.y };
    expect(siteFree(bed.state, h.shape)).toBe(false);
    bed.step();
    expect(bed.state.clock.tick).toBe(h.liveAt);
    expect([raised, barriersOf(bed.state), ridgesOf(bed)]).toEqual([[], [], []]);
    // No rest of a site no crest stood on: the same ground may host the next at once.
    expect(bed.state.hazards.filter((x) => x.own['rule'] === RIDGE_RULE)).toEqual([]);
    expect(siteFree(bed.state, h.shape)).toBe(true);
    expect(ruleInPlay(bed.state, RIDGE_RULE)).toBe(0);
    bed.state.rider.pos = { x: bed.state.view.w * 8, y: 0 };
    expect(end(bed, e, at)).toBeDefined();
  });

  it('a rider who only touches it from outside is no overlap: the crest is raised', () => {
    const bed = makeBed();
    bed.step();
    const h = end(bed, idle(bed), spot(bed))!;
    bed.step(h.liveAt - bed.state.clock.tick - 1);
    bed.state.rider.pos = { x: midOf(h).x - m.thick / 2 - bed.data.number('rider_body_radius_L') * 1.01, y: midOf(h).y };
    bed.step();
    expect(barriersOf(bed.state).length).toBe(1);
  });

  it('a ground body on the bracket at the tell\'s end: the crumble; a body in the air over it: the crest', () => {
    for (const pose of ['ground', undefined, 'air', 'under', 'out'] as const) {
      const bed = makeBed();
      bed.step();
      const h = end(bed, idle(bed), spot(bed))!;
      bed.step(h.liveAt - bed.state.clock.tick - 1);
      const o = bed.put(idOf(bed, 'Boar Raider', 'LA1'), 'regular', midOf(h));
      if (pose !== undefined) o.pose = pose;
      bed.step();
      const crumbled = pose === 'ground' || pose === undefined;
      expect([barriersOf(bed.state).length, ridgesOf(bed).length], String(pose)).toEqual(crumbled ? [0, 0] : [1, 1]);
    }
  });

  it('the route at the tell\'s end: asked once with the ridge read as in its tell; refused, the crumble and the rider told so; given, the crest and told begun', () => {
    for (const given of [false, true]) {
      const bed = makeBed();
      bed.step();
      let open = true;
      const way = double(bed, () => open);
      const h = end(bed, idle(bed), spot(bed))!;
      expect([way.asks, way.told]).toEqual([[{ laid: 0, ridges: ['tell'] }], ['begun']]);
      bed.step(h.liveAt - bed.state.clock.tick - 1);
      expect(way.asks.length).toBe(1);
      open = given;
      bed.step();
      expect(way.asks).toEqual([{ laid: 0, ridges: ['tell'] }, { laid: 0, ridges: ['tell'] }]);
      expect(way.told).toEqual(['begun', given ? 'begun' : 'cancelled']);
      expect([barriersOf(bed.state).length, ridgesOf(bed).length]).toEqual(given ? [1, 1] : [0, 0]);
      if (given) expect(h.phase).toBe('live');
      // Asked no more while it stands.
      bed.step(bed.ctx.ticks(m.solid) - 1);
      expect(way.asks.length).toBe(2);
    }
  });

  it('the hazard the rule lays is one the rider\'s own reader takes as the solid it will be (contract 3B): asked on the tell\'s last tick, the plug of a doorway before a warned danger leaves no way out; with a way round its tips, or without the word, there is one', () => {
    const none: Record<string, boolean> = {};
    for (const ground of ['plug', 'open tips', 'no word'] as const) {
      const bed = makeBed();
      bed.step();
      const h = end(bed, idle(bed), spot(bed))!;
      expect([h.effect, h.phase]).toEqual(['solid', 'tell']);
      bed.step(h.liveAt - bed.state.clock.tick - 1);
      expect([h.phase, bed.state.clock.tick, barriersOf(bed.state).length]).toEqual(['tell', h.liveAt - 1, 0]);
      const mid = midOf(h);
      const c = capsule(h);
      const long = bed.state.view.w + bed.state.view.w;
      // The knight before its middle, the ridge's own length from it: on no part of it and leaning on nothing.
      bed.state.rider.pos = { x: mid.x - m.across, y: mid.y };
      // A wall from each of its tips outward on its own line: the ridge will be the plug of a doorway as
      // wide as itself.
      if (ground !== 'open tips') {
        const wall = (id: number, side: number): Solid => ({ id, class: 'wall', shape: { kind: 'capsule', x: mid.x, y: mid.y + side * (m.across / 2 + c.r + long), hx: 0, hy: long, r: c.r } });
        bed.state.field.solids = [wall(900021, 1), wall(900022, -1)];
        // The doorway alone is open: a way through the ridge's ground, none past a wall.
        expect(firstHit(solidsOf(bed.state), mid.x - m.across, mid.y, mid.x + m.across, mid.y)).toBeNull();
        expect(firstHit(solidsOf(bed.state), mid.x - m.across, mid.y + m.across, mid.x + m.across, mid.y + m.across)).not.toBeNull();
      }
      // A danger warned over the whole of his side of that line, to hurt from the tick before the crest's
      // last and on past it: waiting the crest out is no way.
      bed.state.hazards.push({ id: 800021, ownerId: 0, owner: 'enemies', attack: 'A hit of the test', class: 'Hit', phase: 'tell', shape: shapeBox(mid.x - long, mid.y, mid.x, mid.y, long), liveAt: h.endAt - 1, endAt: h.endAt + bed.ctx.ticks(m.solid), once: true, raw: 1, own: { stays: true } });
      // The control: the same hazard without the contract's word, as a reader met it before 3B.
      if (ground === 'no word') h.effect = 'none';
      none[ground] = wayOut(bed.state, bed.ctx, []) === null;
    }
    expect(none).toEqual({ plug: true, 'open tips': false, 'no word': false });
  });

  it('the ground asked again at the tell\'s end (l.564\'s route where no danger stands): what came in the tell is read on that tick; refused, the crumble, and the way out is not asked', () => {
    const CAME = ['nothing', 'a post at each tip', 'a post at one tip', 'a barrier within the width', 'a prop in that place', 'a danger at each tip', 'a danger at one tip', 'a neutral shape at each tip', 'a solid under it',
      'posts a hair inside the width', 'posts a hair outside it', 'dangers a hair inside the width', 'dangers a hair outside it'] as const;
    const seen: Record<string, unknown[]> = {};
    for (const came of CAME) {
      const bed = makeBed();
      bed.step();
      const way = double(bed, () => true);
      const e = idle(bed);
      const at = spot(bed);
      const h = end(bed, e, at)!;
      bed.step();
      const x = nearX(at, e.radius) + m.thick / 2;
      const r = m.thick / 2;
      const clear = bed.data.number('way_out_clear_L');
      const wide = bed.data.number('way_out_solid_L');
      // Beyond a tip on the ridge's own line, half the width from its round end (or the gap named): a solid, or a shape that hurts.
      const post = (id: number, side: number, cls: Solid['class'] = 'small', gap = clear / 2): Solid => solid(id, cls, x, at.y + side * (m.across / 2 + gap + r), r);
      const hurt = (side: number, gap = wide / 2): Hazard => danger(bed, e, { x, y: at.y + side * (m.across / 2 + gap + r) }, r);
      // The widths are measured from the ridge's round end: a quarter of its half depth inside one, and outside it.
      const hair = r / 4;
      if (came === 'a post at each tip') bed.state.field.solids = [post(900031, 1), post(900032, -1)];
      if (came === 'a post at one tip') bed.state.field.solids = [post(900031, 1)];
      if (came === 'a barrier within the width') bed.state.field.solids = [post(900033, 1, 'barrier')];
      if (came === 'a prop in that place') bed.state.field.solids = [post(900033, 1, 'medium')];
      if (came === 'a danger at each tip') for (const side of [1, -1]) hurt(side);
      if (came === 'a danger at one tip') hurt(1);
      if (came === 'a neutral shape at each tip') for (const side of [1, -1]) hurt(side).effect = 'none';
      if (came === 'a solid under it') bed.state.field.solids = [solid(900034, 'small', x, at.y + m.across / 4, r / 2)];
      if (came === 'posts a hair inside the width') bed.state.field.solids = [post(900035, 1, 'small', clear - hair), post(900036, -1, 'small', clear - hair)];
      if (came === 'posts a hair outside it') bed.state.field.solids = [post(900035, 1, 'small', clear + hair), post(900036, -1, 'small', clear + hair)];
      if (came === 'dangers a hair inside the width') for (const side of [1, -1]) hurt(side, wide - hair);
      if (came === 'dangers a hair outside it') for (const side of [1, -1]) hurt(side, wide + hair);
      bed.step(h.liveAt - bed.state.clock.tick - 1);
      expect([h.phase, barriersOf(bed.state).length, way.asks.length], came).toEqual(['tell', 0, 1]);
      bed.step();
      seen[came] = [barriersOf(bed.state).length, h.phase, way.asks.length, way.told.join(' ')];
    }
    const raised = [1, 'live', 2, 'begun begun'];
    const crumbled = [0, 'spent', 1, 'begun'];
    expect(seen).toEqual({
      nothing: raised, 'a post at each tip': crumbled, 'a post at one tip': raised, 'a barrier within the width': crumbled, 'a prop in that place': raised,
      'a danger at each tip': crumbled, 'a danger at one tip': raised, 'a neutral shape at each tip': raised, 'a solid under it': crumbled,
      'posts a hair inside the width': crumbled, 'posts a hair outside it': raised, 'dangers a hair inside the width': crumbled, 'dangers a hair outside it': raised,
    });
  });

  it('a danger whose shape holds a hole (CONTRACT 3C), asked at the tell\'s end: a tip whose whole round of the width lies in the hole is open; a tip on the whole outside the hole is closed', () => {
    const CAME = ['a danger at each tip', 'a danger at each tip, each tip in its hole', 'a danger at each tip, its hole elsewhere', 'a danger at each tip, a hole narrower than the width'] as const;
    const seen: Record<string, unknown[]> = {};
    for (const came of CAME) {
      const bed = makeBed();
      bed.step();
      const way = double(bed, () => true);
      const e = idle(bed);
      const at = spot(bed);
      const h = end(bed, e, at)!;
      bed.step();
      const r = m.thick / 2;
      // What the ridge asks round a tip: its half depth and the width of the way out past a danger (ridges.ts, tipOpen).
      const reach = r + bed.data.number('way_out_solid_L');
      /** A square hole round a place, `half` to each side. */
      const square = (p: Vec, half: number): ReturnType<typeof shapeBox> => shapeBox(p.x - half, p.y, p.x + half, p.y, half);
      for (const tip of ridgeOf(h).tips) {
        // The whole: a round over the tip, wider than all the ridge asks.
        const d = danger(bed, e, tip, 4 * reach);
        const whole = d.shape;
        // Written past the type until the flip lands (Hazard.shape: HazardShape); after it the cast says nothing.
        const put = (hole: ReturnType<typeof shapeBox>): void => {
          (d as { shape: HazardShape }).shape = shapeHoled(whole as Exclude<HazardShape, { kind: 'holed' }>, hole);
        };
        if (came === 'a danger at each tip, each tip in its hole') put(square(tip, 2 * reach));
        if (came === 'a danger at each tip, its hole elsewhere') put(square({ x: tip.x + 3 * reach, y: tip.y }, reach / 2));
        if (came === 'a danger at each tip, a hole narrower than the width') put(square(tip, reach / 2));
      }
      bed.step(h.liveAt - bed.state.clock.tick - 1);
      expect([h.phase, barriersOf(bed.state).length, way.asks.length], came).toEqual(['tell', 0, 1]);
      bed.step();
      seen[came] = [barriersOf(bed.state).length, h.phase];
    }
    const raised = [1, 'live'];
    const crumbled = [0, 'spent'];
    expect(seen).toEqual({
      'a danger at each tip': crumbled, 'a danger at each tip, each tip in its hole': raised, 'a danger at each tip, its hole elsewhere': crumbled,
      'a danger at each tip, a hole narrower than the width': crumbled,
    });
  });

  it('the ridge asked of at the tell\'s end is the ridge that was laid, read back from its hazard\'s capsule: its middle, its bearing, its tips in their order, its half depth', () => {
    const BEARINGS: Vec[] = [RIGHT, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 0, y: -1 }, { x: 3, y: 4 }, { x: -5, y: 2 }];
    const flat = (r: Ridge): number[] => [r.mid.x, r.mid.y, r.dir.x, r.dir.y, r.tips[0].x, r.tips[0].y, r.tips[1].x, r.tips[1].y, r.r];
    let read = 0;
    for (const bearing of BEARINGS) {
      const bed = makeBed();
      bed.step();
      const e = idle(bed);
      const at = spot(bed);
      const laid = ridgeAt(bed.ctx, e, at, bearing)!;
      const got = flat(ridgeOf(end(bed, e, at, bearing)!));
      flat(laid).forEach((v, i) => expect(got[i], `${bearing.x} ${bearing.y} ${i}`).toBeCloseTo(v, 9));
      for (const v of got) expect(Object.is(v, -0), `${bearing.x} ${bearing.y}`).toBe(false);
      read++;
    }
    expect(read).toBe(BEARINGS.length);
    const bed = makeBed();
    bed.step();
    const e = idle(bed);
    expect(() => ridgeOf(danger(bed, e, spot(bed), 1))).toThrow('A ridge is a capsule');
    // A capsule of no length (a ridge as deep as it is long) has no bearing and is read without a fault.
    const other = makeBed();
    other.step();
    const dot = end(other, idle(other), spot(other))!;
    const tip = { x: capsule(dot).x0, y: capsule(dot).y0 };
    dot.shape = { kind: 'capsule', x0: tip.x, y0: tip.y, x1: tip.x, y1: tip.y, r: capsule(dot).r };
    expect(ridgeOf(dot)).toEqual({ mid: tip, dir: { x: 0, y: 0 }, tips: [tip, tip], r: m.thick / 2 });
  });

  it('two ridges tip to tip: nearer than the way-out width, the first stands and the second, whose tell ends a tick later, meets its crest as a barrier and crumbles; farther, both stand', () => {
    const stand = (share: number): unknown[] => {
      const bed = makeBed();
      atLevel(bed, laterLevel());
      bed.step();
      const e = idle(bed);
      const at = spot(bed);
      const first = end(bed, e, at)!;
      bed.step();
      const second = end(bed, e, { x: at.x, y: at.y + m.across + bed.data.number('way_out_clear_L') * share })!;
      expect([first.phase, second.phase, second.liveAt - first.liveAt]).toEqual(['tell', 'tell', 1]);
      bed.step(second.liveAt - bed.state.clock.tick);
      return [first.phase, second.phase, barriersOf(bed.state).length];
    };
    expect(stand(0.5)).toEqual(['live', 'spent', 1]);
    expect(stand(1.01)).toEqual(['live', 'live', 2]);
  });

  it('a ridge that another hand spent before its time is lowered with it', () => {
    const bed = makeBed();
    bed.step();
    const h = end(bed, idle(bed), spot(bed))!;
    until(bed, () => barriersOf(bed.state).length === 1);
    bed.step();
    h.phase = 'spent';
    bed.step();
    expect(bed.state.clock.tick).toBeLessThan(h.endAt);
    expect([barriersOf(bed.state), ridgesOf(bed)]).toEqual([[], []]);
  });

  it('the ridge outlives its source: a carrier killed or removed in the tell or under the crest changes nothing', () => {
    for (const leave of ['kill', 'remove'] as const) {
      for (const when of ['tell', 'live'] as const) {
        const bed = makeBed();
        bed.step();
        const e = idle(bed);
        const h = end(bed, e, spot(bed))!;
        if (when === 'live') until(bed, () => h.phase === 'live');
        if (leave === 'kill') bed.ctx.modules.enemies.kill(bed.state, bed.ctx, e.id, null);
        else bed.ctx.modules.enemies.remove(bed.state, bed.ctx, e.id, 'silent');
        until(bed, () => !ridgesOf(bed).includes(h));
        expect([bed.state.clock.tick, barriersOf(bed.state).length], `${leave} ${when}`).toEqual([h.endAt, 1]);
      }
    }
  });
});

describe('Sand Ridges: the ground it asks (l.561)', () => {
  it('both tips whole in the view: a ridge with a tip past the view\'s edge is not laid', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    const { view } = bed.state;
    const e = idle(bed);
    const top = view.y + view.h / 2;
    const half = m.across / 2;
    // The ridge lies across x at the anchor's y: its upper tip's round end at the view's edge, then past it.
    expect(end(bed, e, { x: view.x, y: top - half + m.thick / 4 })).toBeUndefined();
    expect(end(bed, e, { x: view.x + view.w / 2 - e.radius, y: view.y })).toBeUndefined();
    expect(end(bed, e, { x: view.x, y: top - half - m.thick / 4 })).toBeDefined();
  });

  it('a solid under any part of it: none; a Ram that ended on a solid: none before it, behind it or through it (in the rule, where the tips\' test refuses them too)', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    const e = idle(bed);
    const at = spot(bed);
    const near = nearX(at, e.radius);
    // Under a tip.
    bed.state.field.solids = [solid(900001, 'small', near + m.thick / 2, at.y + m.across / 2, m.thick / 4)];
    expect(end(bed, e, at)).toBeUndefined();
    // Between the stopped feet and the near face: the ridge would stand behind it.
    bed.state.field.solids = [solid(900002, 'wall', at.x + e.radius + m.pastFeet / 2, at.y, m.pastFeet / 4)];
    expect(end(bed, e, at)).toBeUndefined();
    // A wall the body stands against: the ridge would stand in it.
    bed.state.field.solids = [{ id: 900003, class: 'wall', shape: { kind: 'capsule', x: at.x + e.radius + m.thick, y: at.y, hx: 0, hy: m.across * 2, r: m.thick } }];
    expect(end(bed, e, at, RIGHT, true)).toBeUndefined();
    bed.state.field.solids = [];
    expect(end(bed, e, at)).toBeDefined();
  });

  it('the solids\' tests alone, on a ridge of other measures: a feeler from the anchor to the far face, no part on a solid, a barrier\'s width', () => {
    // At the card's measures the tips' test refuses each of these grounds already; a longer ridge, a longer step.
    const long = m.across * 4;
    const r = m.thick / 2;
    const width = makeBed().data.number('way_out_clear_L');
    const ridge = { mid: { x: 0, y: 0 }, dir: RIGHT, tips: [{ x: 0, y: -long }, { x: 0, y: long }] as [Vec, Vec], r };
    const at = { x: -long, y: 0 };
    const clear = (...solids: Solid[]): boolean => clearOfSolids(solids, at, ridge, width);
    expect(clear()).toBe(true);
    // Under the ridge, off the bearing's line: no feeler meets it.
    expect(clear(solid(900011, 'small', 0, long / 2, r / 4))).toBe(false);
    expect(clear(solid(900012, 'small', r + r / 4 + r / 8, long / 2, r / 4))).toBe(true);
    // On the bearing's line between the anchor and the near face: the ridge would stand behind it.
    expect(clear(solid(900013, 'wall', -long / 2, 0, r / 4))).toBe(false);
    // Beyond the far face, and beside the line: nothing between.
    expect(clear(solid(900014, 'wall', r + r, 0, r / 4))).toBe(true);
    expect(clear(solid(900015, 'wall', -long / 2, r, r / 4))).toBe(true);
    // A barrier nearer than the width to any part; a prop there; a barrier past the width.
    expect(clear(solid(900016, 'barrier', r + width / 2 + r, long / 2, r))).toBe(false);
    expect(clear(solid(900017, 'medium', r + width / 2 + r, long / 2, r))).toBe(true);
    expect(clear(solid(900018, 'barrier', r + width + r + r / 8, long / 2, r))).toBe(true);
  });

  it('not against another barrier: one nearer than the way-out width between two solids; a prop there shuts that tip alone', () => {
    const lay = (cls: Solid['class'], share: number): boolean => {
      const bed = makeBed();
      const e = idle(bed);
      const at = spot(bed);
      const r = m.thick / 2;
      // Beyond a tip on the ridge's own line: clear of the ridge, `share` of the width from its round end.
      bed.state.field.solids = [solid(900004, cls, nearX(at, e.radius) + m.thick / 2, at.y + m.across / 2 + bed.data.number('way_out_clear_L') * share + r, r)];
      return end(bed, e, at) !== undefined;
    };
    expect(lay('barrier', 0.5)).toBe(false);
    expect(lay('medium', 0.5)).toBe(true);
    expect(lay('barrier', 1.01)).toBe(true);
  });

  it('one route round a tip: a solid within the width of one tip leaves the other; of both tips, none (a doorway)', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    const e = idle(bed);
    const at = spot(bed);
    const clear = bed.data.number('way_out_clear_L');
    const x = nearX(at, e.radius) + m.thick / 2;
    const r = m.thick / 2;
    // A post beyond a tip on the ridge's own line: half the width from the tip's round end.
    const post = (id: number, side: number): Solid => solid(id, 'small', x, at.y + side * (m.across / 2 + clear / 2 + r), r);
    bed.state.field.solids = [post(900006, 1), post(900007, -1)];
    expect(end(bed, e, at)).toBeUndefined();
    bed.state.field.solids = [post(900006, 1)];
    expect(end(bed, e, at)).toBeDefined();
  });

  it('a damage shape within the way-out width of a tip shuts it: of both, none; of one, the ridge; a neutral shape shuts nothing', () => {
    const wide = (bed: Bed): number => bed.data.number('way_out_solid_L');
    const lay = (sides: readonly number[], neutral: boolean, far = false): boolean => {
      const bed = makeBed();
      atLevel(bed, laterLevel());
      bed.step();
      const e = idle(bed);
      const at = spot(bed);
      const x = nearX(at, e.radius) + m.thick / 2;
      const r = m.thick / 2;
      // Beyond the tip on the ridge's own line: clear of the ridge's footprint, within the width of its tip.
      for (const side of sides) {
        const h = danger(bed, e, { x, y: at.y + side * (m.across / 2 + wide(bed) * (far ? 1.01 : 0.5) + r) }, r);
        if (neutral) h.effect = 'none';
      }
      return end(bed, e, at) !== undefined;
    };
    expect(lay([1, -1], false)).toBe(false);
    expect(lay([1], false)).toBe(true);
    expect(lay([1, -1], true)).toBe(true);
    expect(lay([1, -1], false, true)).toBe(true);
  });

  it('on floor: where the field would move a part of it, none', () => {
    const bed = makeBed();
    const e = idle(bed);
    const at = spot(bed);
    const asked: Vec[] = [];
    let off = true;
    bed.ctx.modules.field.freePlace = (_s, _c, pos) => {
      asked.push({ ...pos });
      // One place of the ridge is no floor: the upper tip's.
      return off && pos.y > at.y + m.across / 4 ? { x: pos.x, y: pos.y + m.thick } : { ...pos };
    };
    expect(end(bed, e, at)).toBeUndefined();
    expect(asked.length).toBeGreaterThan(0);
    off = false;
    const h = end(bed, e, at)!;
    // Every part was asked of: from tip to tip.
    const ys = asked.map((p) => p.y);
    expect(Math.min(...ys)).toBeCloseTo(capsule(h).y0 < capsule(h).y1 ? capsule(h).y0 : capsule(h).y1);
    expect(Math.max(...ys)).toBeCloseTo(capsule(h).y0 < capsule(h).y1 ? capsule(h).y1 : capsule(h).y0);
  });
});

describe('Sand Ridges: the cap, the site, the land\'s place and the way out (l.561; l.519; l.524)', () => {
  it('one ridge before the later level, then the rule\'s setting; a ridge counts from its bracket to its crest\'s end', () => {
    const bed = makeBed();
    const early = eliteAttackNumber(ALPHA, 'snagCap');
    const later = bed.data.number(CAP);
    expect(later).toBeGreaterThan(early);
    expect(warningBudget(bed.state.meta.level.land)).toBeGreaterThanOrEqual(later);
    const e = idle(bed);
    atLevel(bed, laterLevel() - 1);
    expect(ruleCap(bed.state, bed.ctx, CAP)).toBe(early);
    for (let i = 0; i < early; i++) expect(end(bed, e, spot(bed, i))).toBeDefined();
    expect(end(bed, e, spot(bed, early))).toBeUndefined();
    atLevel(bed, laterLevel());
    for (let i = early; i < later; i++) expect(end(bed, e, spot(bed, i))).toBeDefined();
    expect(end(bed, e, spot(bed, later))).toBeUndefined();
    expect(ruleInPlay(bed.state, RIDGE_RULE)).toBe(later);
    until(bed, () => ridgesOf(bed).every((h) => h.phase === 'live'));
    expect(end(bed, e, spot(bed, later))).toBeUndefined();
    until(bed, () => ridgesOf(bed).length === 0);
    expect(end(bed, e, spot(bed, later))).toBeDefined();
  });

  it('the cap asked of the data is the rule\'s own setting', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    const asked: string[] = [];
    const number = bed.ctx.data.number.bind(bed.ctx.data);
    bed.ctx.data.number = ((name: Parameters<typeof number>[0]) => {
      asked.push(name);
      return number(name);
    }) as typeof number;
    expect(end(bed, idle(bed), spot(bed))).toBeDefined();
    expect(asked.filter((n) => n.startsWith('LandRule.'))).toEqual([CAP]);
  });

  it('no ridge on a site that holds one, nor for the site\'s rest after its crest; then again', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    const at = spot(bed);
    const e = idle(bed);
    const first = end(bed, e, at)!;
    // A second whose bracket crosses the first's: from the far side, back across it.
    const across = { x: at.x + e.radius * 2 + m.pastFeet * 2 + m.thick, y: at.y + m.across / 4 };
    const left: Vec = { x: -1, y: 0 };
    expect(end(bed, e, across, left)).toBeUndefined();
    until(bed, () => ridgesOf(bed).length === 0);
    // The stub's field takes no barrier off: the test does, as the field does at the crest's end.
    bed.state.field.barriers = [];
    const rest = bed.ctx.ticks(eliteAttackNumber(ALPHA, 'snagSiteRest_s'));
    bed.step(rest - 1);
    expect(end(bed, e, across, left)).toBeUndefined();
    bed.step();
    expect(bed.state.clock.tick).toBe(first.endAt + rest);
    expect(end(bed, e, across, left)).toBeDefined();
  });

  it('clear of current marks: a warning of an attack in its tell on the ground it would stand on, none', () => {
    const bed = makeBed();
    bed.step();
    const e = idle(bed);
    const at = spot(bed);
    const mark = danger(bed, e, { x: nearX(at, e.radius) + m.thick / 2, y: at.y }, m.thick / 2, 'tell');
    expect(end(bed, e, at)).toBeUndefined();
    mark.phase = 'spent';
    expect(end(bed, e, at)).toBeDefined();
  });

  it('the ridge takes one place of the land and holds it to its crest\'s end; with none free there is no ridge', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    const budget = warningBudget(bed.state.meta.level.land);
    for (let i = 1; i < budget; i++) holder(bed, i);
    const h = end(bed, idle(bed), spot(bed))!;
    expect(h.own['place']).toBe(true);
    expect(ruleInPlay(bed.state, RIDGE_RULE)).toBeLessThan(ruleCap(bed.state, bed.ctx, CAP));
    expect(end(bed, idle(bed), spot(bed, 1))).toBeUndefined();
    const asker = bed.put(idOf(bed, 'Boar Raider', 'LA1'), 'regular', { x: bed.state.rider.pos.x + bed.state.view.w * 4, y: bed.state.rider.pos.y });
    expect(hostOf(bed.state, bed.ctx).place!(asker)).toBe(false);
    until(bed, () => h.phase === 'live');
    expect(hostOf(bed.state, bed.ctx).place!(asker)).toBe(false);
    until(bed, () => ridgesOf(bed).length === 0);
    expect(bed.state.clock.tick).toBe(h.endAt);
    expect(hostOf(bed.state, bed.ctx).place!(asker)).toBe(true);
  });

  it('a ridge that crumbled gives its place back on that tick', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    const budget = warningBudget(bed.state.meta.level.land);
    for (let i = 1; i < budget; i++) holder(bed, i);
    const h = end(bed, idle(bed), spot(bed))!;
    const asker = bed.put(idOf(bed, 'Boar Raider', 'LA1'), 'regular', { x: bed.state.rider.pos.x + bed.state.view.w * 4, y: bed.state.rider.pos.y });
    bed.step(h.liveAt - bed.state.clock.tick - 1);
    expect(hostOf(bed.state, bed.ctx).place!(asker)).toBe(false);
    bed.state.rider.pos = midOf(h);
    bed.step();
    expect(ridgesOf(bed)).toEqual([]);
    expect(hostOf(bed.state, bed.ctx).place!(asker)).toBe(true);
  });

  it('the way out is asked once with the bracket on the ground: refused, no ridge and the rider is told so', () => {
    const bed = makeBed();
    let open = false;
    const way = double(bed, () => open);
    const e = idle(bed);
    expect(end(bed, e, spot(bed))).toBeUndefined();
    expect([way.asks, way.told, bed.state.hazards.length]).toEqual([[{ laid: 0, ridges: ['tell'] }], ['cancelled'], 0]);
    open = true;
    expect(end(bed, e, spot(bed))).toBeDefined();
    expect(way.told).toEqual(['cancelled', 'begun']);
  });
});

describe('Sand Ridges in the module: the three carriers\' attacks (l.561, l.568)', () => {
  const near = (a: Vec, b: Vec): void => {
    expect(a.x).toBeCloseTo(b.x);
    expect(a.y).toBeCloseTo(b.y);
  };
  const beside = (bed: Bed, name: string, form: EnemyForm, dx: number, land = LAND): Enemy => bed.put(idOf(bed, name, land), form, { x: bed.state.rider.pos.x + dx, y: bed.state.rider.pos.y });
  /** A body of the module's own cards where its first card's "When" holds. */
  const own = (bed: Bed, name: string, form: EnemyForm, land = LAND): Enemy => {
    const card = bodyDef(bed.data, idOf(bed, name, land), form).cards[0]!;
    return beside(bed, name, form, (card.minL + card.rangeL) / 2, land);
  };
  const midRange = (h: string): number => (num(h, 'rangeFrom_L') + num(h, 'range_L')) / 2;
  /** A Charger in its card's band, held where it stands (a root is a slow of nought) until its tell begins. */
  const rammer = (bed: Bed, name: string, land = LAND): Enemy => {
    const e = beside(bed, name, 'regular', midRange(RAM), land);
    e.slowMult = 0;
    until(bed, () => e.ai['st'] === 'tell');
    e.slowMult = 1;
    return e;
  };
  /** Where the ridge of a rush that stopped at `feet` on `dir` stands: its middle. */
  const ahead = (feet: Vec, dir: Vec, by: number): Vec => ({ x: feet.x + dir.x * (by + m.thick / 2), y: feet.y + dir.y * (by + m.thick / 2) });
  const locked = (e: Enemy): Vec => ({ x: e.ai['dx'] as number, y: e.ai['dy'] as number });

  it('a Jackal Raider\'s Cut-in: none in its tell or its strike; at its stop one bracket ahead of the stopped feet across the locked bearing', () => {
    const bed = makeBed();
    const e = own(bed, RAIDER, 'regular');
    expect(bodyDef(bed.data, e.body, 'regular').cards[0]!.heading).toBe(CUT);
    until(bed, () => {
      if (e.ai['st'] === 'tell' || e.ai['st'] === 'strike') expect(ridgesOf(bed)).toEqual([]);
      return ridgesOf(bed).length > 0;
    });
    const [h] = ridgesOf(bed);
    expect([ridgesOf(bed).length, e.ai['st'], h!.ownerId, h!.phase, h!.tellAt]).toEqual([1, 'recover', e.id, 'tell', bed.state.clock.tick]);
    near(midOf(h!), ahead(e.pos, locked(e), e.radius + m.pastFeet));
    // Across the bearing: the ridge's own line is square to it.
    const c = capsule(h!);
    expect((c.x1 - c.x0) * locked(e).x + (c.y1 - c.y0) * locked(e).y).toBeCloseTo(0);
    expect(hypot(c.x1 - c.x0, c.y1 - c.y0) + m.thick).toBeCloseTo(m.across);
  });

  it('an elite Jackal Raider\'s pair: one ridge, after its last completed movement, from where that one stopped', () => {
    const bed = makeBed();
    atLevel(bed, laterLevel());
    // Set where the card lets the second cut follow (./pair-start; the enemies' builder's pick of Dec 10, 2026, 5:00 PM MT).
    const e = pairAtItsStart(bed, own(bed, RAIDER, 'elite'));
    expect(bodyDef(bed.data, e.body, 'elite').cards[0]!.pair).toBe(true);
    let cut = -1;
    let mid: Vec | undefined;
    let want: Vec | undefined;
    until(bed, () => {
      if (ridgesOf(bed).length > 0 && cut < 0) {
        cut = e.ai['cut'] as number;
        mid = midOf(ridgesOf(bed)[0]!);
        want = ahead(e.pos, locked(e), e.radius + m.pastFeet);
      }
      return cut >= 0 && e.ai['st'] === 'move';
    });
    expect(cut).toBe(1);
    near(mid!, want!);
    expect(bed.state.hazards.filter((h) => h.own['rule'] === RIDGE_RULE && h.own['rest'] !== true).length).toBeLessThanOrEqual(1);
    expect(bed.state.hazards.filter((h) => h.own['rule'] === RIDGE_RULE && h.own['rest'] === true).length).toBeLessThanOrEqual(1);
  });

  it('a Sandstone Golem\'s Shield Shove: one bracket the card\'s step ahead of the cone\'s tip', () => {
    const bed = makeBed();
    const e = own(bed, GOLEM, 'regular');
    const card = bodyDef(bed.data, e.body, 'regular').cards[0]!;
    expect(card.kind).toBe('cone');
    until(bed, () => {
      if (e.ai['st'] === 'tell' || e.ai['st'] === 'strike') expect(ridgesOf(bed)).toEqual([]);
      return ridgesOf(bed).length > 0;
    });
    const [h] = ridgesOf(bed);
    const dir = locked(e);
    const tip = { x: (e.ai['ox'] as number) + dir.x * card.reachL, y: (e.ai['oy'] as number) + dir.y * card.reachL };
    near(midOf(h!), ahead(tip, dir, m.pastTip));
    expect(ridgesOf(bed).length).toBe(1);
  });

  it('a Dune Scorpion\'s Ram: one bracket ahead of the stopped feet when its travel ends', () => {
    const bed = makeBed();
    const e = rammer(bed, SCORPION);
    until(bed, () => {
      if (e.ai['st'] === 'tell' || e.ai['st'] === 'strike') expect(ridgesOf(bed)).toEqual([]);
      return ridgesOf(bed).length > 0;
    });
    const [h] = ridgesOf(bed);
    expect([ridgesOf(bed).length, e.ai['st'], h!.ownerId]).toEqual([1, 'recover', e.id]);
    near(midOf(h!), ahead(e.pos, locked(e), e.radius + m.pastFeet));
  });

  it('a Ram that ended on a solid raises none: the wall across its lane', () => {
    const bed = makeBed();
    const e = rammer(bed, SCORPION);
    const dir = locked(e);
    // A wall across the lane, a little ahead of the feet, as wide as the view.
    const d = e.radius * 4;
    bed.state.field.solids = [{ id: 900010, class: 'wall', shape: { kind: 'capsule', x: e.pos.x + dir.x * d, y: e.pos.y + dir.y * d, hx: 0 - dir.y * bed.state.view.w, hy: dir.x * bed.state.view.w, r: e.radius } }];
    const from = { ...e.pos };
    until(bed, () => e.ai['st'] === 'recover');
    expect(hypot(e.pos.x - from.x, e.pos.y - from.y)).toBeLessThan(d);
    until(bed, () => e.ai['st'] === 'move');
    expect(bed.state.hazards.filter((h) => h.own['rule'] === RIDGE_RULE)).toEqual([]);
  });

  it('a rush that a root stopped short is completed where it stopped: the bracket ahead of those feet (the PICK of ridges.ts)', () => {
    const bed = makeBed();
    const e = own(bed, RAIDER, 'regular');
    const card = bodyDef(bed.data, e.body, 'regular').cards[0]!;
    let from = { ...e.pos };
    until(bed, () => {
      if (e.ai['st'] === 'tell') from = { ...e.pos };
      return e.ai['st'] === 'strike';
    });
    bed.step();
    sharedStatus(e).rootUntil = bed.state.clock.tick + bed.ctx.ticks(card.strikeS + card.recoveryS);
    until(bed, () => ridgesOf(bed).length > 0, bed.ctx.ticks(card.strikeS + card.recoveryS));
    expect(hypot(e.pos.x - from.x, e.pos.y - from.y)).toBeLessThan(card.reachL);
    near(midOf(ridgesOf(bed)[0]!), ahead(e.pos, locked(e), e.radius + m.pastFeet));
  });

  it('a cancelled attack raises none: a carrier killed or gone in its tell or in its strike', () => {
    for (const leave of ['kill', 'remove'] as const) {
      for (const when of ['tell', 'strike'] as const) {
        const bed = makeBed();
        const e = own(bed, RAIDER, 'regular');
        const card = bodyDef(bed.data, e.body, 'regular').cards[0]!;
        until(bed, () => e.ai['st'] === when);
        if (when === 'strike') bed.step();
        if (leave === 'kill') bed.ctx.modules.enemies.kill(bed.state, bed.ctx, e.id, null);
        else bed.ctx.modules.enemies.remove(bed.state, bed.ctx, e.id, 'silent');
        bed.step(bed.ctx.ticks(card.tellS + card.strikeS + card.recoveryS + m.tell));
        expect(bed.state.hazards.filter((h) => h.own['rule'] === RIDGE_RULE), `${leave} in the ${when}`).toEqual([]);
      }
    }
  });

  it('from the Cut-in to the crest and its end, in the module: the bracket, the crest raised once the rider is clear of it, gone at its time', () => {
    const bed = makeBed();
    const e = own(bed, RAIDER, 'regular');
    until(bed, () => ridgesOf(bed).length > 0);
    const [h] = ridgesOf(bed);
    // The rider rides off behind the Raider, which follows him away from its ridge.
    const dir = locked(e);
    bed.state.rider.pos = { x: e.pos.x - dir.x * bed.state.view.w / 3, y: e.pos.y - dir.y * bed.state.view.w / 3 };
    until(bed, () => bed.state.clock.tick === h!.liveAt);
    expect([h!.phase, barriersOf(bed.state).length]).toEqual(['live', 1]);
    expect(barriersOf(bed.state)[0]!.shape).toEqual(ridgeSolid(h!));
    until(bed, () => !ridgesOf(bed).includes(h!));
    expect(bed.state.clock.tick).toBe(h!.endAt);
  });

  it('a new attack reads the standing crest as solid terrain (l.564): no Ram is begun through it; the crest gone, the same Charger begins', () => {
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    const far = midRange(RAM);
    const maker = idle(bed);
    // The crest across the lane a Ram would take, half way between the knight and where the Charger stands.
    const h = end(bed, maker, { x: rider.x + far / 2 - m.thick / 2 - maker.radius - m.pastFeet, y: rider.y })!;
    expect(midOf(h).x).toBeCloseTo(rider.x + far / 2);
    until(bed, () => barriersOf(bed.state).length > 0);
    until(bed, () => ridgesOf(bed).length === 0);
    const charger = (): Enemy => {
      const e = beside(bed, 'Battering Rammer', 'regular', far, 'LA1');
      e.slowMult = 0;
      return e;
    };
    // How long a Charger takes to begin with no crest: another bed, the same place.
    const open = makeBed();
    const o = open.put(idOf(open, 'Battering Rammer', 'LA1'), 'regular', { x: open.state.rider.pos.x + far, y: open.state.rider.pos.y });
    o.slowMult = 0;
    const took = until(open, () => o.ai['st'] === 'tell');
    const e = charger();
    expect(e.pos.x - e.radius).toBeGreaterThan(midOf(h).x + m.thick / 2);
    for (let n = 0; n < took * 4; n++) {
      bed.step();
      expect(e.ai['st']).not.toBe('tell');
    }
    bed.state.field.barriers = [];
    expect(until(bed, () => e.ai['st'] === 'tell')).toBeLessThanOrEqual(took);
  });

  it('the same attacks of bodies that carry no ridge raise none: a Flanker, a Shieldbearer and a Charger of LA1', () => {
    const bed = makeBed();
    const bodies = [own(bed, 'Gargoyle Hound', 'regular', 'LA1'), own(bed, 'Ogre-Knight', 'regular', 'LA1')];
    expect(bodyDef(bed.data, bodies[1]!.body, 'regular').cards[0]!.kind).toBe('cone');
    bodies.push(rammer(bed, 'Battering Rammer', 'LA1'));
    // Each comes through an attack of its own to the end of its recovery.
    const done = new Set<number>();
    const struck = new Set<number>();
    until(bed, () => {
      for (const o of bodies) {
        if (o.ai['st'] === 'recover') struck.add(o.id);
        else if (struck.has(o.id)) done.add(o.id);
      }
      return done.size === bodies.length;
    });
    expect(bed.state.hazards.filter((h) => h.own['rule'] !== undefined)).toEqual([]);
    expect(barriersOf(bed.state)).toEqual([]);
  });
});
