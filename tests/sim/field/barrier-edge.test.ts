// A BODY ON A BARRIER'S EDGE IS NOT IN IT (the lead's mail of Dec 5, 2026, 8:44 PM MT, from the lords
// builder's probe on the real loop: "a knight held against the ROUND inner end of a standing pike row can
// rest at a gap of -1.11e-16 L ...; the fields under (src/sim/field/barriers.ts l.31) is gap less than 0, so if
// he stands on that very place to the bit when a row is next raised he is noted as passing and rides through
// the rows tip at his whole stride"; asked of this part: "a test that lays the knight at that gap as a row is
// raised and asks that he does not pass").
// The clauses, on the real field and the real rider (Contract 3, S1: Barrier.passUntilClear, Barrier.passing):
//  (1) the bed: round a ridge's round end there are places, his body's radius off its rim, whose gap is under
//      nought by less than the rounding of its sums (the machine's own step), each under the row to the field;
//  (2) a row raised on a knight who stands at such a place does not note him as passing;
//  (3) and he does not pass: steered straight at the row from there he is on no tick in it;
//  (4) a body of the enemies' at such a place is not noted either;
//  (5) one who does pass is clear at the edge: step 15 takes him out there;
//  (6) who lies in it by a real length is noted as before;
//  (7) the fault as it was found: the knight pressed against a standing row's round end by his own hold comes
//      to rest, on some rides, at a gap under nought; the row raised again on that very place does not note
//      him, and pressing on he is on no tick in it.
// No number of the game is typed: the sizes are settings and sums of them.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { RIDER_PASSING, STEER_GRID, solidGap, stepHz, ticksOf } from '../../../src/sim/contract/index';
import type { Barrier, BarrierAsk, SolidShape, Vec } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { freePlace } from '../../../src/sim/field/solids';
import { rider } from '../../../src/sim/rider/index';
import { body } from '../rider/helpers';
import { fieldFixture } from './helpers';
import type { FieldFixture } from './helpers';
import { TEST_LIMIT_MS } from '../rider/ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const PER_CENT = 100;
const R = settingNumber('prop_small_radius_L');
const BODY = settingNumber('rider_body_radius_L');
/** A reach wide of every size of this file: the row, the knight and his way at it. */
const WIDE = (R + BODY) * TWO * TWO * TWO;
/** A stretch of a ride: long enough to cross the row's tip many times over at his riding speed. */
const STRETCH = ticksOf((WIDE + WIDE) / settingNumber('knight_ride_speed_L_s')) + ticksOf(settingNumber('boss_camera_ease_s'));
/** The directions tried round the round end: a half turn in this many parts. */
const PARTS = PER_CENT * PER_CENT;
/** The most of the edge places a ride is made from (every one is read at the raise). */
const RIDDEN = PER_CENT / TWO;
/** The pressed rides of clause (7): the ways at the round end, a half turn in this many parts. */
const PRESSED = PER_CENT * TWO * TWO;

/** The rounding of the sums that put a body of a radius on a shape's edge at a place: the machine's own step on their size. */
const rounding = (shape: SolidShape, at: Vec, radius: number): number => {
  const size = Math.abs(at.x) + Math.abs(at.y) + shape.r + radius;
  return Number.EPSILON * (1 + size) * (1 + size);
};
/** A place of the open field with no solid of the level within WIDE of it. */
function clearPlace(f: FieldFixture): Vec {
  return freePlace(f.state, f.ctx, { x: f.state.view.base.w, y: 0 }, WIDE);
}
/** A row: a capsule along x, twice as long as it is wide, as a ridge or a pike row is. */
const row = (at: Vec): SolidShape => ({ kind: 'capsule', x: at.x, y: at.y, hx: R * TWO, hy: 0, r: R });
const never = Number.MAX_SAFE_INTEGER;
const ask = (shape: SolidShape, over: Partial<BarrierAsk> = {}): BarrierAsk => ({ shape, until: never, owner: 'enemies', ...over });
const barrierOf = (f: FieldFixture, id: number): Barrier => (f.state.field.barriers ?? []).find((b) => b.id === id)!;

/**
 * The places round the row's round end at +x, a body's radius off its rim, whose gap the machine gives as
 * under nought: on the edge but for the last digit. With each, the way from it straight at the end's middle.
 */
function edgePlaces(shape: SolidShape & { kind: 'capsule' }, radius: number): { at: Vec; to: Vec; gap: number }[] {
  const end = { x: shape.x + shape.hx, y: shape.y + shape.hy };
  const out: { at: Vec; to: Vec; gap: number }[] = [];
  for (let i = 0; i <= PARTS; i++) {
    // From straight below the end, round its far side, to straight above it.
    const turn = (i / PARTS - 1 / TWO) * Math.PI;
    const way = { x: Math.cos(turn), y: Math.sin(turn) };
    const at = { x: end.x + way.x * (shape.r + radius), y: end.y + way.y * (shape.r + radius) };
    const gap = solidGap(shape, at.x, at.y, radius);
    if (gap < 0) out.push({ at, to: { x: -way.x, y: -way.y }, gap });
  }
  return out;
}
/** One tick of his: the rider's move and the field's step 15, as the loop orders them. */
function step(f: FieldFixture): void {
  f.state.clock.tick += 1;
  rider.move(f.state, f.ctx);
  field.cleanUp(f.state, f.ctx);
}

describe('a body on a barrier\'s edge is not in it', () => {
  it('(1) the bed: round a row\'s round end there are places a body\'s radius off its rim whose gap is under nought, each by less than the rounding of its sums, and the field reads each as under the row: a breakable laid there is moved off it at the raise', () => {
    const f = fieldFixture();
    const shape = row(clearPlace(f)) as SolidShape & { kind: 'capsule' };
    const places = edgePlaces(shape, BODY);
    expect(places.length).toBeGreaterThan(0);
    for (const p of places) {
      expect(gapOfPropRaisedOn(f, shape, p.at, BODY), `a breakable laid at a gap of ${p.gap}: its gap after the raise`).toBeGreaterThan(0);
      expect(-p.gap).toBeLessThanOrEqual(rounding(shape, p.at, BODY));
    }
  });

  it('(2) a row raised on a knight who stands at such a place does not note him as passing', () => {
    const f = fieldFixture();
    const shape = row(clearPlace(f)) as SolidShape & { kind: 'capsule' };
    const places = edgePlaces(shape, BODY);
    expect(places.length).toBeGreaterThan(0);
    for (const p of places) {
      f.state.rider.pos = { ...p.at };
      f.state.rider.prev = { ...p.at };
      const id = field.raise(f.state, f.ctx, ask(shape, { passUntilClear: true }));
      expect(barrierOf(f, id).passing, `at a gap of ${p.gap}`).toEqual([]);
      field.lower(f.state, f.ctx, id);
    }
  });

  it('(3) and he does not pass: steered straight at the row from such a place he is on no tick noted as passing nor in it past the rounding, and no step of his is long enough to leap it', () => {
    const made = fieldFixture();
    // The bed of "never in it is never through it": his longest step is shorter than the row is thick to him.
    expect(settingNumber('knight_ride_speed_L_s') / stepHz()).toBeLessThan((R + BODY) * TWO);
    const places = edgePlaces(row(clearPlace(made)) as SolidShape & { kind: 'capsule' }, BODY);
    expect(places.length).toBeGreaterThan(0);
    const each = Math.max(1, Math.ceil(places.length / RIDDEN));
    let rode = 0;
    for (let n = 0; n < places.length; n += each) {
      const p = places[n]!;
      const f = fieldFixture();
      const shape = row(clearPlace(f)) as SolidShape & { kind: 'capsule' };
      f.state.rider.pos = { ...p.at };
      f.state.rider.prev = { ...p.at };
      f.state.rider.vel = { x: 0, y: 0 };
      const id = field.raise(f.state, f.ctx, ask(shape, { passUntilClear: true }));
      rider.steer(f.state, f.ctx, { type: 'steer', x: Math.round(p.to.x * STEER_GRID), y: Math.round(p.to.y * STEER_GRID), tick: f.state.run.gateTick });
      for (let i = 0; i < STRETCH; i++) {
        step(f);
        const at = f.state.rider.pos;
        expect(barrierOf(f, id).passing, `from a gap of ${p.gap}, tick ${i}`).toEqual([]);
        expect(solidGap(shape, at.x, at.y, BODY), `from a gap of ${p.gap}, tick ${i}: in the row`).toBeGreaterThanOrEqual(-rounding(shape, at, BODY));
      }
      rode += 1;
    }
    expect(rode).toBeGreaterThan(0);
  });

  it('(4) a body of the enemies\' at such a place is not noted either', () => {
    const f = fieldFixture();
    const shape = row(clearPlace(f)) as SolidShape & { kind: 'capsule' };
    const radius = R;
    const places = edgePlaces(shape, radius);
    expect(places.length).toBeGreaterThan(0);
    // The knight stands far off: none of this is his.
    f.state.rider.pos = { x: shape.x - WIDE - WIDE, y: shape.y - WIDE - WIDE };
    const one = body(f, places[0]!.at.x, places[0]!.at.y, { radius });
    for (const p of places) {
      one.pos = { ...p.at };
      const id = field.raise(f.state, f.ctx, ask(shape, { passUntilClear: true }));
      expect(barrierOf(f, id).passing, `at a gap of ${p.gap}`).toEqual([]);
      field.lower(f.state, f.ctx, id);
    }
  });

  it('(5) one who does pass is clear at the edge: step 15 takes the knight and a body out of the passing at such a place', () => {
    const f = fieldFixture();
    const shape = row(clearPlace(f)) as SolidShape & { kind: 'capsule' };
    const places = edgePlaces(shape, BODY);
    expect(places.length).toBeGreaterThan(0);
    const p = places[0]!;
    f.state.rider.pos = { x: shape.x, y: shape.y };
    const one = body(f, shape.x, shape.y, { radius: BODY });
    const id = field.raise(f.state, f.ctx, ask(shape, { passUntilClear: true }));
    expect(barrierOf(f, id).passing).toEqual([one.id, RIDER_PASSING]);
    f.state.clock.tick += 1;
    field.cleanUp(f.state, f.ctx);
    expect(barrierOf(f, id).passing).toEqual([one.id, RIDER_PASSING]);
    f.state.rider.pos = { ...p.at };
    one.pos = { ...p.at };
    f.state.clock.tick += 1;
    field.cleanUp(f.state, f.ctx);
    expect(barrierOf(f, id).passing).toEqual([]);
  });

  it('(6) who lies in the row by a real length, a hundredth of his body, is noted as before, and passes until he is clear', () => {
    const f = fieldFixture();
    const shape = row(clearPlace(f)) as SolidShape & { kind: 'capsule' };
    const end = { x: shape.x + shape.hx, y: shape.y + shape.hy };
    const at = { x: end.x + shape.r + BODY - BODY / PER_CENT, y: end.y };
    expect(solidGap(shape, at.x, at.y, BODY)).toBeLessThan(-rounding(shape, at, BODY));
    f.state.rider.pos = { ...at };
    const id = field.raise(f.state, f.ctx, ask(shape, { passUntilClear: true }));
    expect(barrierOf(f, id).passing).toEqual([RIDER_PASSING]);
    f.state.clock.tick += 1;
    field.cleanUp(f.state, f.ctx);
    expect(barrierOf(f, id).passing).toEqual([RIDER_PASSING]);
    f.state.rider.pos = { x: end.x + shape.r + BODY + BODY, y: end.y };
    f.state.clock.tick += 1;
    field.cleanUp(f.state, f.ctx);
    expect(barrierOf(f, id).passing).toEqual([]);
  });

  it('(7) the fault as it was found: pressed against a standing row\'s round end by his own hold he rests, on some rides, at a gap under nought; the row raised again there does not note him, and pressing on he is on no tick in it', () => {
    let found = 0;
    for (let n = 0; n <= PRESSED; n++) {
      const f = fieldFixture();
      const shape = row(clearPlace(f)) as SolidShape & { kind: 'capsule' };
      const end = { x: shape.x + shape.hx, y: shape.y + shape.hy };
      const turn = (n / PRESSED - 1 / TWO) * Math.PI;
      const way = { x: Math.cos(turn), y: Math.sin(turn) };
      // He starts a body's radius clear of the row and rides straight at its end's middle.
      const from = { x: end.x + way.x * (shape.r + BODY + BODY), y: end.y + way.y * (shape.r + BODY + BODY) };
      f.state.rider.pos = { ...from };
      f.state.rider.prev = { ...from };
      f.state.rider.vel = { x: 0, y: 0 };
      let id = field.raise(f.state, f.ctx, ask(shape));
      rider.steer(f.state, f.ctx, { type: 'steer', x: Math.round(-way.x * STEER_GRID), y: Math.round(-way.y * STEER_GRID), tick: f.state.run.gateTick });
      let again = false;
      for (let i = 0; i < STRETCH; i++) {
        step(f);
        const at = f.state.rider.pos;
        const gap = solidGap(shape, at.x, at.y, BODY);
        // The hold's own promise, before and after: he is in no row past the rounding.
        expect(gap, `way ${n}, tick ${i}: in the row`).toBeGreaterThanOrEqual(-rounding(shape, at, BODY));
        if (again) expect(barrierOf(f, id).passing, `way ${n}, tick ${i}`).toEqual([]);
        if (!again && gap < 0) {
          // The row is next raised with him on that very place to the bit.
          field.lower(f.state, f.ctx, id);
          id = field.raise(f.state, f.ctx, ask(shape, { passUntilClear: true }));
          expect(barrierOf(f, id).passing, `way ${n}, tick ${i}: at a gap of ${gap}`).toEqual([]);
          again = true;
          found += 1;
        }
      }
    }
    // The bed: the hold does leave him at such a gap on some of the ways.
    expect(found).toBeGreaterThan(0);
  });
});

/**
 * Clause (1), the field's own word for "under nought" (src/sim/field/barriers.ts, `under`: "what is under a
 * barrier is moved", which the gems, the coins, the pickups and the breakables keep where the bodies read
 * `within`): a breakable of that radius is laid at the place, the row is raised on it and lowered, and the
 * breakable is taken off again. Given: its gap to the row as the raise left it. Where the field reads the
 * place as under the row the breakable is moved to a free place, at a gap over nought; where it does not,
 * it lies as it was laid, at the gap under nought of the place.
 * It stands below the clauses so that their lines keep their numbers.
 */
function gapOfPropRaisedOn(f: FieldFixture, shape: SolidShape, at: Vec, radius: number): number {
  const id = f.state.field.props.reduce((most, p) => Math.max(most, p.id), 0) + 1;
  f.state.field.props.push({ id, pos: { ...at }, kind: 'standard', hp: 1, radius });
  const raised = field.raise(f.state, f.ctx, ask(shape));
  const lies = f.state.field.props.find((p) => p.id === id)!.pos;
  field.lower(f.state, f.ctx, raised);
  f.state.field.props = f.state.field.props.filter((p) => p.id !== id);
  return solidGap(shape, lies.x, lies.y, radius);
}
