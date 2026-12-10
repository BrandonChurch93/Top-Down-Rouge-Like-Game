// WHERE THE FIRE TRAIL IS LAID: UNDER THE REAR HOOF POINT (the keeper's row O16; the lead's order of Dec 8,
// 2026, 9:43 PM MT: the open rows of the weapons' own files, the heaviest for a player first, a test first).
// TESTS ALONE: no file under src moved for them; they hold the Fire line as it stands.
//
// THE PLAN: game-plan/BALANCE-build.md l.149 (Fire 1, Ember Hooves: "Lay a trail under the rear hoof point
// while travel speed meets the threshold below"). THE CONTRACT (src/sim/contract/types.ts, Rider.rearHoof,
// W5; kit/addenda/013-the-rear-hoof-point.md): "The rider writes it in step 5, after his place is final; the
// weapons read it. Absent until the rider writes it: a reader then takes rider.pos. The offset behind his
// place is a named setting of the data ... `rider_rear_hoof_back_L`, behind his place along his heading".
//
// WHY THESE TESTS (MEASURED Dec 8, 2026, 9:47 PM to 9:59 PM MT, before this file was written): with the trail
// laid at the knight's own place (mutation.ts, `const at = m.state.rider.pos`, a throwaway change, put back)
// the 18 test files of this folder that name the trail or a mutation stayed green, 1,360 of 1,360. The rider
// writes the point (src/sim/rider/index.ts, layHoof) and the Fire line reads it (mutation.ts, fire), and no
// test of this folder said where the fire lies: under the knight or behind his horse.
//
// WHAT EACH PART HOLDS:
//   on the bed, the point written by the test's hand as the contract says the rider writes it: every piece of
//     the trail is born with its newer end on the rear hoof point of that tick, the first piece begins there,
//     each later piece begins where the one before ended, and the beat `fire` is said at that place;
//   on the bed, the point never written: a piece is born at the knight's own place (the contract's line);
//   on the bed, two bodies of no size: on the tick the trail begins the one under the rear hoof point is in
//     the fire and takes the line's Burn, the one under the knight's own place is not; it is once the hoof
//     point has come to it;
//   on the real loop, the rider the real one, riding straight by one steering input: every piece is born on
//     the point the rider wrote on that step, the setting's length behind his place.
//
// The beds stand on the view of 1 BY NAME (helper.ts, weaponFixture; made_loop.ts, made: BED_VIEW): no test
// here is about the view. Every loop is a count of ticks or has the level's length as its bound. No number
// of the game is typed: every length is read from the data or from what the weapons themselves said.
import { describe, expect, it, vi } from 'vitest';
import { catalogue, settingNumber, settings } from '../../../src/data/index';
import { STEER_GRID, stepSeconds } from '../../../src/sim/contract/index';
import type { Enemy, InputBody, SimEvent, Tick, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { wayForward } from '../../../src/sim/weapons/frame';
import { weapons } from '../../../src/sim/weapons/index';
import { mutationId } from '../../../src/sim/weapons/mutation';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { WEAPONS } from '../../../src/sim/weapons/registry';
import { start } from '../integration/bed';
import { forward, still, weaponFixture } from './helper';
import type { Form, WeaponFixture } from './helper';
import { LOOP_MS, levelTicks, made, step } from './made_loop';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37); the
// last test rides the real loop, so the file takes the loop's limit. No number of the game.
vi.setConfig({ testTimeout: LOOP_MS });

const LINE = 'fire';
const FIRE = mutationId(LINE);
/** The setting's length from the knight's place back to the rear hoof point (addendum 013). */
const BACK = settingNumber('rider_rear_hoof_back_L');
const cap = settingNumber('rank_cap');
const tuple = (name: string) => (settings as Record<string, { value: unknown }>)[name]!.value as number[];
const [STAMP_S] = tuple('mutation_fire_trail_cadence');
/** The stages by their order: 1 carried at rank 1, 2 at the middle rank, 3 evolved (mutation.test.ts, AT). */
const AT: [number, Form][] = [[1, 'base'], [Math.ceil(cap / 2), 'base'], [cap, 'evolved']];
/** The first weapon of the Armoury's order whose element is the line's: the one whose carrying shows the line. */
const pool = catalogue['Armoury and build IDs']!.order.filter((id) => WEAPONS[id] !== undefined);
const carried = pool.find((id) => factsOf(id)!.element.toLowerCase() === LINE)!;
/** How many pieces of the trail a test watches being born: the test's own count, no number of the game. */
const PIECES = 4;
/** A body of no size stands on a point by this much and no more: the test's own word for no offset. */
const NO_LEAN = 0;

type Fired = Extract<SimEvent, { type: 'weaponFired' }>;
/** One tick of a watched ride: the knight's place, the rear hoof point as it stood, and what the Fire line said. */
interface Seen { tick: Tick; pos: Vec; hoof: Vec | undefined; pieces: WeaponShape[]; fired: Fired[] }

/** The Fire line alone at a stage, on the bed of the weapons' own step (mutation.test.ts, line). */
function line(stage: number): WeaponFixture {
  const [rank, form] = AT[stage - 1]!;
  const fx = weaponFixture(carried, rank, form);
  // The fixture takes the lines off; made again, the build shows the line of the weapon it carries, alone.
  weapons.rebuild(fx.state, fx.ctx);
  expect(Object.entries(fx.state.build.mutation).map(([k, v]) => [k.toLowerCase(), v])).toEqual([[LINE, stage]]);
  return fx;
}

/** The knight's step of a tick on the bed: the build's mount speed for a tick. */
const stride = (fx: WeaponFixture): number => fx.state.build.derived.mountSpeed * stepSeconds();

/** The knight rides on alone along his way forward: the bodies stay where they stand (mutation.test.ts, rideAlone). */
function rideAlone(fx: WeaponFixture): void {
  const r = fx.state.rider;
  const way = forward(fx);
  r.prev = { ...r.pos };
  r.pos.x += stride(fx) * way.x;
  r.pos.y += stride(fx) * way.y;
  fx.state.view.x += stride(fx) * way.x;
  fx.state.view.y += stride(fx) * way.y;
}

/** The test's hand in the rider's place: the rear hoof point, the setting's length behind his place along his way. */
function layHoof(fx: WeaponFixture): void {
  const r = fx.state.rider;
  const way = forward(fx);
  r.rearHoof = { x: r.pos.x - way.x * BACK, y: r.pos.y - way.y * BACK };
}

/** Step 7 alone for `ticks` ticks, the knight riding on alone, the hoof point written or not; what the line said, by tick. */
function ride(fx: WeaponFixture, ticks: number, hoofed: boolean): Seen[] {
  const seen: Seen[] = [];
  for (let i = 0; i < ticks; i++) {
    rideAlone(fx);
    if (hoofed) layHoof(fx);
    fx.ctx.takeEvents();
    weapons.fire(fx.state, fx.ctx);
    const r = fx.state.rider;
    seen.push({
      tick: fx.state.clock.tick, pos: { ...r.pos }, hoof: r.rearHoof === undefined ? undefined : { ...r.rearHoof },
      pieces: fx.state.shapes.filter((s) => s.weapon === FIRE).map((s) => ({ ...s })),
      fired: fx.ctx.takeEvents().filter((e): e is Fired => e.type === 'weaponFired' && e.weapon === FIRE),
    });
    fx.state.clock.tick += 1;
  }
  return seen;
}

interface Born { tick: Tick; at: Seen; x0: number; y0: number; x1: number; y1: number; r: number; from: Tick }

/** The pieces of the trail in the order they were born, each with the tick it was first said on. */
function born(seen: Seen[]): Born[] {
  const out: Born[] = [];
  const known = new Set<number>();
  for (const at of seen) {
    for (const s of at.pieces) {
      if (known.has(s.id)) continue;
      known.add(s.id);
      if (s.shape.kind !== 'capsule') throw new Error(`a piece of the trail is no capsule on tick ${at.tick}`);
      out.push({ tick: at.tick, at, x0: s.shape.x0, y0: s.shape.y0, x1: s.shape.x1, y1: s.shape.y1, r: s.shape.r, from: s.from });
    }
  }
  return out;
}

/** The ticks a ride is watched for: the stamps of the pieces watched, and a tick over. */
const watched = (fx: WeaponFixture): number => fx.ctx.ticks(STAMP_S!) * PIECES + 1;

/** True where the line's own Burn stands on a body. */
const burnt = (e: Enemy): boolean => ((e.status['burn'] as unknown as { shots?: { weapon: string }[] } | undefined)?.shots ?? []).some((s) => s.weapon === FIRE);

describe('the Fire trail is laid under the rear hoof point (BALANCE-build.md l.149; contract 3, W5, Rider.rearHoof)', () => {
  for (const stage of AT.map((_, i) => i + 1)) {
    it(`stage ${stage}: every piece is born with its newer end on the rear hoof point of that tick, the setting's length behind the knight; the first begins there, each later one where the one before ended; the beat fire is said there`, () => {
      const fx = line(stage);
      const seen = ride(fx, watched(fx), true);
      const pieces = born(seen);
      expect(pieces.length).toBeGreaterThanOrEqual(PIECES);
      expect(BACK).toBeGreaterThan(0);
      for (const [i, p] of pieces.entries()) {
        const hoof = p.at.hoof!;
        expect({ x: p.x1, y: p.y1 }, `piece ${i}, tick ${p.tick}`).toEqual(hoof);
        expect(p.from, `piece ${i}`).toBe(p.tick);
        // The point is the setting's length behind the knight's own place of that tick, and so is not his place.
        expect(Math.hypot(p.at.pos.x - p.x1, p.at.pos.y - p.y1), `piece ${i}`).toBeCloseTo(BACK);
        const before = pieces[i - 1];
        expect({ x: p.x0, y: p.y0 }, `piece ${i}`).toEqual(before === undefined ? hoof : { x: before.x1, y: before.y1 });
        expect(p.at.fired.filter((b) => b.beat === 'fire').map((b) => b.pos), `piece ${i}`).toEqual([hoof]);
      }
    });
  }

  it('the point never written: a piece is born at the knight\'s own place ("Absent until the rider writes it: a reader then takes rider.pos")', () => {
    const fx = line(1);
    const seen = ride(fx, watched(fx), false);
    const pieces = born(seen);
    expect('rearHoof' in fx.state.rider).toBe(false);
    expect(pieces.length).toBeGreaterThanOrEqual(PIECES);
    for (const [i, p] of pieces.entries()) expect({ x: p.x1, y: p.y1 }, `piece ${i}, tick ${p.tick}`).toEqual(p.at.pos);
  });

  it('on the tick the trail begins a body under the rear hoof point is in the fire and takes the line\'s Burn, and a body under the knight\'s own place is not; it is once the hoof point has come to it', () => {
    const fx = line(1);
    const way = forward(fx);
    // The first tick's places, from the bed's own stride: the knight's, and the hoof point behind it.
    const ahead = stride(fx);
    const under = still(fx, way.x * (ahead - BACK) + NO_LEAN, way.y * (ahead - BACK) + NO_LEAN);
    const middle = still(fx, way.x * ahead + NO_LEAN, way.y * ahead + NO_LEAN);
    expect([under.radius, middle.radius]).toEqual([NO_LEAN, NO_LEAN]);
    const first = ride(fx, 1, true);
    const piece = born(first)[0]!;
    // The premise, held by the data: the trail's half width at this stage is less than the hoof point's
    // length behind the knight, so a body under his own place is out of the first piece.
    expect(piece.r).toBeLessThan(BACK);
    expect(piece.r).toBeGreaterThan(0);
    expect({ in: under.status['mutFireIn'] === true, burnt: burnt(under) }).toEqual({ in: true, burnt: true });
    expect({ in: middle.status['mutFireIn'] === true, burnt: burnt(middle) }).toEqual({ in: false, burnt: false });
    // The hoof point comes to the knight's first place after the setting's length of riding: by then, and a
    // stamp over, the body there is in the fire.
    ride(fx, Math.ceil(BACK / ahead) + fx.ctx.ticks(STAMP_S!), true);
    expect({ in: middle.status['mutFireIn'] === true, burnt: burnt(middle) }).toEqual({ in: true, burnt: true });
  });

  it('on the real loop, the rider the real one: every piece of the trail is born on the point the rider wrote on that step, the setting\'s length behind his place', () => {
    const [rank, form] = AT[0]!;
    const m = made(start.level, { id: carried, rank, form });
    const { state } = m.sim;
    // The loop's own start may show another line beside it (the start's build is the loop's, not the test's).
    expect(Object.entries(state.build.mutation).map(([k, v]) => [k.toLowerCase(), v])).toContainEqual([LINE, 1]);
    const from = { x: state.rider.pos.x, y: state.rider.pos.y };
    // The rider's one input: straight along his way forward, at full tilt (made_7e_grid.test.ts).
    const way = wayForward(state);
    const steer: InputBody[] = [{ type: 'steer', x: way.x * STEER_GRID + NO_LEAN, y: way.y * STEER_GRID + NO_LEAN }];
    const known = new Set<number>();
    const bound = levelTicks(start.level);
    let steps = 0;
    for (; steps < bound && known.size < PIECES; steps++) {
      step(m, steps === 0 ? steer : []);
      for (const s of state.shapes) {
        if (s.weapon !== FIRE || known.has(s.id)) continue;
        known.add(s.id);
        const hoof = state.rider.rearHoof;
        expect(hoof, `step ${steps}`).toBeDefined();
        expect(s.shape.kind === 'capsule' ? { x: s.shape.x1, y: s.shape.y1 } : null, `step ${steps}`).toEqual({ x: hoof!.x, y: hoof!.y });
        expect(Math.hypot(state.rider.pos.x - hoof!.x, state.rider.pos.y - hoof!.y), `step ${steps}`).toBeCloseTo(BACK);
      }
    }
    expect(known.size).toBe(PIECES);
    expect(steps).toBeLessThan(bound);
    expect(state.rider.pos).not.toEqual(from);
  });
});
