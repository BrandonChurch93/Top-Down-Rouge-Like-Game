// The solids of the field and the places the director gives (contract 2; the lead's order of Dec 2, 2026,
// 9:45 PM MT, part 2). ENEMIES-behaviours.md l.29: "Skip blocked or unsafe points ... never pop in on
// screen"; ENEMIES-bosses.md l.71: an elite comes back by the nearest edge, and "If that edge is blocked"
// by the next one clockwise; BALANCE.md l.340: "Nothing spawns inside the screen except event landings".
// The field's word is FieldModule.freePlace (contract 2): the place itself where it is clear, else the
// nearest clear one. The double below answers as the contract's own pushOut does.
// Every size is the data's: the solids' own settings, the bodies' radii, the spawn margin.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { placeFree, pushOut, solidCircle, solidsReach, stubModules } from '../../../src/sim/contract/index';
import type { Enemy, FieldModule, Hazard, Solid, State, Vec } from '../../../src/sim/contract/index';
import { freeOutward, spawnPlace } from '../../../src/sim/director/index';
import { makeBed, mine, pastEdge, RIDE_LIMIT_MS } from './driver';
import type { Bed } from './driver';

/** What the rounding may leave of a body in a solid: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;
const SMALL = settingNumber('prop_small_radius_L');
const MEDIUM = settingNumber('prop_medium_radius_L');
const MARGIN = settingNumber('spawn_ring_margin_L');
const REGULAR = settingNumber('enemy_fodder_body_radius_L');

let nextSolid = 0;
const small = (at: Vec): Solid => ({ id: nextSolid++, class: 'small', shape: solidCircle(at.x, at.y, SMALL) });
const medium = (at: Vec): Solid => ({ id: nextSolid++, class: 'medium', shape: solidCircle(at.x, at.y, MEDIUM) });

/** A field that knows these solids: a clear place comes back as it is, a place in one pushed out of it. */
function fieldOf(solids: readonly Solid[], asked: { pos: Vec; radius: number; free: boolean }[] = []): FieldModule {
  return {
    ...stubModules().field,
    freePlace(_state, _ctx, pos, radius) {
      let at: Vec = { x: pos.x, y: pos.y };
      for (const s of solids) at = pushOut(s.shape, at.x, at.y, radius);
      asked.push({ pos: { ...pos }, radius, free: at.x === pos.x && at.y === pos.y });
      return at;
    },
  };
}
/** A field that calls a place blocked by a rule of the test, and sends it `far` away. */
function fieldBy(blocked: (pos: Vec) => boolean, far: number): FieldModule {
  return { ...stubModules().field, freePlace: (_state, _ctx, pos) => (blocked(pos) ? { x: pos.x + far, y: pos.y + far } : { x: pos.x, y: pos.y }) };
}

function bedWith(solids: Solid[], asked?: { pos: Vec; radius: number; free: boolean }[]): Bed {
  const bed = makeBed({ modules: { field: fieldOf(solids, asked) } });
  bed.state.field.solids = solids;
  return bed;
}

describe('a place off the screen that no solid blocks', () => {
  const bed = makeBed();
  const view = bed.state.view;
  const place = { x: view.x + view.w / 2 + MARGIN + REGULAR, y: view.y };

  it('a place that is clear is given as it is; so is every place when the field has no such word', () => {
    const clear = bedWith([medium({ x: place.x, y: place.y + MEDIUM + REGULAR + REGULAR })]);
    expect(freeOutward(clear.state, clear.sim.ctx, place, REGULAR, 1, 0)).toEqual(place);
    expect(bed.sim.ctx.modules.field.freePlace).toBeUndefined();
    expect(freeOutward(bed.state, bed.sim.ctx, place, REGULAR, 1, 0)).toEqual(place);
  });

  it('a place a solid stands on goes out along the way given, by the body\'s radius, to the first one that is clear', () => {
    const solids = [medium(place)];
    const blocked = bedWith(solids);
    const got = freeOutward(blocked.state, blocked.sim.ctx, place, REGULAR, 1, 0);
    expect(got.y).toBe(place.y);
    expect(placeFree(solids, got.x, got.y, REGULAR)).toBe(true);
    const steps = (got.x - place.x) / REGULAR;
    // A whole count of steps of the body's radius: the first that clears the solid (one more where the
    // rounding leaves the body a hair inside it at the touch).
    expect(steps).toBeCloseTo(Math.round(steps));
    expect(steps).toBeGreaterThanOrEqual((MEDIUM + REGULAR) / REGULAR - ROUND);
    expect(steps).toBeLessThanOrEqual((MEDIUM + REGULAR) / REGULAR + 1 + ROUND);
    // The field's own nearest clear place is not taken where it lies nearer the screen: a solid whose
    // middle lies just past the place sends it back toward the screen, and the director goes out.
    const past = [medium({ x: place.x + REGULAR, y: place.y })];
    const back = bedWith(past);
    const nearest = back.sim.ctx.modules.field.freePlace!(back.state, back.sim.ctx, place, REGULAR)!;
    expect(nearest.x).toBeLessThan(place.x);
    const out = freeOutward(back.state, back.sim.ctx, place, REGULAR, 1, 0);
    expect(out.x).toBeGreaterThan(place.x);
    expect(placeFree(past, out.x, out.y, REGULAR)).toBe(true);
  });

  it('with no clear place on the way it stops where the solids\' window ends', () => {
    const walled = makeBed({ modules: { field: fieldBy(() => true, MEDIUM) } });
    const got = freeOutward(walled.state, walled.sim.ctx, place, REGULAR, 1, 0);
    expect(got.y).toBe(place.y);
    expect(got.x - place.x).toBeCloseTo(Math.ceil(solidsReach(walled.sim.data) / REGULAR) * REGULAR);
  });
});

describe('a spawn place', () => {
  it('a solid on it sends it out along its own bearing, and takes no draw more', () => {
    const open = makeBed();
    const was = spawnPlace(open.state, open.sim.ctx, REGULAR)!;
    const solids = [medium(was)];
    const bed = bedWith(solids);
    const got = spawnPlace(bed.state, bed.sim.ctx, REGULAR)!;
    expect(placeFree(solids, got.x, got.y, REGULAR)).toBe(true);
    const view = bed.state.view;
    const bearing = { x: was.x - view.x, y: was.y - view.y };
    const moved = { x: got.x - was.x, y: got.y - was.y };
    expect(Math.hypot(moved.x, moved.y)).toBeGreaterThan(0);
    expect(moved.x * bearing.y - moved.y * bearing.x).toBeCloseTo(0);
    expect(moved.x * bearing.x + moved.y * bearing.y).toBeGreaterThan(0);
    expect(pastEdge(bed.state, { pos: got, radius: REGULAR } as Enemy)).toBeGreaterThanOrEqual(pastEdge(open.state, { pos: was, radius: REGULAR } as Enemy));
    // The same two numbers of the stream were taken: the next place of the two beds has the same bearing.
    expect(bed.sim.ctx.stream('spawn.place').next()).toBe(open.sim.ctx.stream('spawn.place').next());
  });

  it('a ride with solids all along the spawn ring: every body of the waves is born clear of them, its whole body spawn_ring_margin_L past the edge or more', () => {
    const probe = makeBed();
    const view = probe.state.view;
    // Small solids side by side on the rectangle the spawn places of a regular lie on.
    const solids: Solid[] = [];
    const out = MARGIN + REGULAR;
    const across = Math.ceil((view.w + out + out) / (SMALL + SMALL));
    const down = Math.ceil((view.h + out + out) / (SMALL + SMALL));
    for (let i = 0; i <= across; i++) {
      const x = view.x - view.w / 2 - out + i * (SMALL + SMALL);
      solids.push(small({ x, y: view.y - view.h / 2 - out }), small({ x, y: view.y + view.h / 2 + out }));
    }
    for (let i = 0; i <= down; i++) {
      const y = view.y - view.h / 2 - out + i * (SMALL + SMALL);
      solids.push(small({ x: view.x - view.w / 2 - out, y }), small({ x: view.x + view.w / 2 + out, y }));
    }
    const asked: { pos: Vec; radius: number; free: boolean }[] = [];
    const bed = bedWith(solids, asked);
    let born = 0;
    bed.toWave(settingNumber('ev_min_gap_s'), (state, events) => {
      for (const ev of events) {
        if (ev.type !== 'enemySpawned' || ev.form !== 'regular') continue;
        born += 1;
        const e = mine(state).find((b) => b.id === ev.id)!;
        expect(placeFree(solids, ev.pos.x, ev.pos.y, e.radius, -ROUND)).toBe(true);
        expect(pastEdge(state, { ...e, pos: ev.pos })).toBeGreaterThanOrEqual(MARGIN - ROUND);
      }
    });
    expect(born).toBeGreaterThan(0);
    // The ring was blocked: places were asked that the field did not call clear.
    expect(asked.some((a) => !a.free)).toBe(true);
  }, RIDE_LIMIT_MS);
});

interface Own { next: Record<string, number>; pending: { kind: string; angle: number; x: number; y: number; at: number }[] }
const ownOf = (state: State): Own => state.director.own as unknown as Own;

/** A bed one step in, on which only the event `kind` is due, now. */
function bedOn(kind: 'stampede' | 'ring' | 'ambush', solids: Solid[]): Bed {
  const bed = solids.length > 0 ? bedWith(solids) : makeBed();
  bed.steps(1);
  const own = ownOf(bed.state);
  const never = bed.sim.data.level(bed.state.meta.start.level).lengthS;
  for (const k of Object.keys(own.next)) own.next[k] = never + never;
  own.next[kind] = bed.state.clock.wave / bed.sim.data.stepHz;
  return bed;
}

interface Laid { id: number; pos: Vec; radius: number; vel: Vec }
/** Run the event to its landing: the bodies as they were laid, the marks as they stood at the warning. */
function land(bed: Bed, kind: 'stampede' | 'ring' | 'ambush'): { laid: Laid[]; marks: Hazard[]; rider: Vec } {
  const limit = bed.sim.ctx.ticks(settingNumber(`ev_${kind}_warn_s`)) + bed.sim.data.stepHz;
  let marks: Hazard[] = [];
  const laid: Laid[] = [];
  for (let i = 0; i < limit && laid.length === 0; i++) {
    bed.steps(1, (state, events) => {
      if (events.some((e) => e.type === 'eventStarted')) marks = structuredClone(state.hazards.filter((h) => h.ownerId < 0 && h.owner === 'enemies'));
      for (const ev of events) {
        if (ev.type !== 'enemySpawned' || ev.form !== 'event') continue;
        const e = state.enemies.find((b) => b.id === ev.id)!;
        laid.push({ id: ev.id, pos: { ...ev.pos }, radius: e.radius, vel: { ...e.vel } });
      }
    });
  }
  expect(laid.length).toBeGreaterThan(0);
  return { laid, marks, rider: { ...bed.state.rider.pos } };
}

describe('the places of an event\'s bodies', () => {
  it('the ring: a place a solid stands on goes out along its bearing from the rider; the others stay', () => {
    const open = land(bedOn('ring', []), 'ring');
    // A solid on every second place.
    const solids = open.laid.filter((_, i) => i % 2 === 0).map((b) => small(b.pos));
    const bed = bedOn('ring', solids);
    const got = land(bed, 'ring');
    expect(got.laid.length).toBe(open.laid.length);
    let moved = 0;
    got.laid.forEach((b, i) => {
      const was = open.laid[i]!;
      expect(placeFree(solids, b.pos.x, b.pos.y, b.radius, -ROUND)).toBe(true);
      const bearing = { x: was.pos.x - got.rider.x, y: was.pos.y - got.rider.y };
      const at = { x: b.pos.x - got.rider.x, y: b.pos.y - got.rider.y };
      expect(at.x * bearing.y - at.y * bearing.x).toBeCloseTo(0);
      expect(Math.hypot(at.x, at.y)).toBeGreaterThanOrEqual(Math.hypot(bearing.x, bearing.y) - ROUND);
      // Still off the screen (BALANCE.md l.340).
      expect(pastEdge(bed.state, { pos: b.pos, radius: b.radius } as Enemy)).toBeGreaterThan(0);
      if (placeFree(solids, was.pos.x, was.pos.y, was.radius)) expect(b.pos).toEqual(was.pos);
      else moved += 1;
    });
    expect(moved).toBeGreaterThanOrEqual(solids.length);
  });

  it('the stampede: a place a solid stands on goes back along the lane, away from the screen', () => {
    const open = land(bedOn('stampede', []), 'stampede');
    const solids = open.laid.filter((_, i) => i % 2 === 0).map((b) => small(b.pos));
    const bed = bedOn('stampede', solids);
    const got = land(bed, 'stampede');
    expect(got.laid.length).toBe(open.laid.length);
    let moved = 0;
    got.laid.forEach((b, i) => {
      const was = open.laid[i]!;
      expect(placeFree(solids, b.pos.x, b.pos.y, b.radius, -ROUND)).toBe(true);
      // The lane's heading is the one the body was given.
      const speed = Math.hypot(was.vel.x, was.vel.y);
      const lane = { x: was.vel.x / speed, y: was.vel.y / speed };
      const back = { x: b.pos.x - was.pos.x, y: b.pos.y - was.pos.y };
      expect(back.x * lane.y - back.y * lane.x).toBeCloseTo(0);
      expect(back.x * lane.x + back.y * lane.y).toBeLessThanOrEqual(ROUND);
      expect(b.vel).toEqual(was.vel);
      expect(pastEdge(bed.state, { pos: b.pos, radius: b.radius } as Enemy)).toBeGreaterThan(0);
      if (placeFree(solids, was.pos.x, was.pos.y, was.radius)) expect(b.pos).toEqual(was.pos);
      else moved += 1;
    });
    expect(moved).toBeGreaterThanOrEqual(solids.length);
  });

  it('the ambush: a landing a solid stands in is the field\'s nearest clear place, for the ring that warns and for the body that lands', () => {
    const open = land(bedOn('ambush', []), 'ambush');
    const solids = open.laid.filter((_, i) => i % 2 === 0).map((b) => small({ x: b.pos.x + b.radius, y: b.pos.y }));
    const bed = bedOn('ambush', solids);
    const got = land(bed, 'ambush');
    expect(got.laid.length).toBe(open.laid.length);
    expect(got.marks.length).toBe(open.marks.length);
    got.laid.forEach((b, i) => {
      const was = open.laid[i]!;
      let want: Vec = { ...was.pos };
      for (const s of solids) want = pushOut(s.shape, want.x, want.y, was.radius);
      expect(b.pos.x).toBeCloseTo(want.x);
      expect(b.pos.y).toBeCloseTo(want.y);
      expect(placeFree(solids, b.pos.x, b.pos.y, b.radius, -ROUND)).toBe(true);
      if (i % 2 === 0) expect(Math.hypot(b.pos.x - was.pos.x, b.pos.y - was.pos.y)).toBeGreaterThan(0);
      const shape = got.marks[i]!.shape;
      if (shape.kind !== 'circle') throw new Error('a landing ring is no circle');
      expect(shape.x).toBeCloseTo(b.pos.x);
      expect(shape.y).toBeCloseTo(b.pos.y);
    });
  });
});

describe('an elite that comes back while a solid stands on its edge', () => {
  it('takes the next edge clockwise, by the field\'s own word', () => {
    // Every place past the left edge is blocked.
    let leftOf = -Infinity;
    const bed = makeBed({ modules: { field: fieldBy((pos) => pos.x < leftOf, MEDIUM) } });
    const ctx = bed.sim.ctx;
    const hz = bed.sim.data.stepHz;
    const view = bed.state.view;
    const level = bed.sim.data.level(bed.state.meta.start.level);
    const clear = (state: State): void => {
      if (state.clock.wave % hz !== 0) return;
      for (const e of mine(state)) if (e.form === 'regular') bed.sim.modules.enemies.remove(state, ctx, e.id, 'silent');
    };
    bed.toWave(level.eliteTimesS[0]!, clear);
    bed.steps(1);
    const arrived = bed.events.find((e) => e.type === 'eliteArrived');
    if (!arrived || arrived.type !== 'eliteArrived') throw new Error('no elite arrived');
    const e = bed.state.enemies.find((b) => b.id === arrived.id)!;
    // Left of the middle and a little up: nearest the left edge.
    e.pos = { x: view.x - view.w / 2 + view.h / 8, y: view.y - view.h / 8 };
    e.prev = { ...e.pos };
    const left = { x: e.pos.x - view.x, y: e.pos.y - view.y };
    bed.sim.modules.director.withdrawElites(bed.state, ctx);
    expect(bed.state.director.heldElites.length).toBe(1);
    leftOf = view.x - view.w / 2;
    bed.state.director.own['returnAt'] = bed.state.clock.tick + 1;
    bed.steps(2, clear);
    const back = [...bed.events].reverse().find((x) => x.type === 'eliteReturned');
    if (!back || back.type !== 'eliteReturned') throw new Error('no elite returned');
    const at = bed.events.find((x) => x.type === 'enemySpawned' && x.id === back.id);
    if (!at || at.type !== 'enemySpawned') throw new Error('the returned elite was never spawned');
    // The top is next after the left, clockwise as the player sees it, and for an elite's entry the top counts
    // as blocked (the manager's BUILD-41B, 6 (a), Dec 4, 2026; tests/sim/director/elite-top.test.ts): it takes
    // the right, the edge after the top, beside where it left. Until that rule this test asked the top.
    expect(at.pos.x).toBeGreaterThan(view.x + view.w / 2);
    expect(at.pos.y - view.y).toBeCloseTo(left.y);
    expect(pastEdge(bed.state, { ...e, pos: at.pos })).toBeCloseTo(MARGIN);
  }, RIDE_LIMIT_MS);
});
