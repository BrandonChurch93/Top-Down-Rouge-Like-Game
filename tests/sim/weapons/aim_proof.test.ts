// THE FACING ON THE REAL LOOP (the lead's order of Dec 5, 2026, 10:01 PM MT, a hand-in for T50; proven on his
// order of 4:46 PM MT, on Brandon's word of 4:36 PM MT: "the rider only ever faces left and right ... some of
// the weapons come straight out in front of him"; his words of 9:31 PM MT after playing: "I have no way to
// know where my attack is coming from").
// GAME-PLAN-systems.md l.92: "Facing is the last direction ridden; he keeps it while standing still. Forward
// weapons use it." The rule (src/sim/weapons/frame.ts, wayForward): a forward weapon lies on the direction
// last ridden, any direction; the knight's PICTURE keeps its two sides (rider.facing; BALANCE-feel.md l.263).
// Every weapon that takes the facing, row by row and on a fixture: ./facing_turned.test.ts.
// ON THE REAL LOOP (./made_loop.ts: every real module but the director): the knight carries one weapon and is
// handed one steering input. What a ride shows is set beside the same ride to the right.
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { STEER_GRID } from '../../../src/sim/contract/index';
import type { AnyShape, Vec, WeaponShape } from '../../../src/sim/contract/index';
import { checkRows } from './helper';
import { LOOP_MS, firstOf, made, put } from './made_loop';

// THE TIME LIMIT of every test of this file, in ms: a named number of its own (the lead's rule 1 of T37: at
// least 240,000 for a test that rides the real loop). No number of the game.
const FILE_MS = LOOP_MS;
vi.setConfig({ testTimeout: FILE_MS });

/** What the rounding may leave: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;
const TURN = 2 * Math.PI;
/** The level ridden: the one the first Swarmer of the rosters is first met on; and the body put for the thrust. */
const BODY = firstOf('Swarmer');
/** The two forward weapons of the capture (the lead's order): the Greatsword and the Lance. */
const WEAPONS = ['greatsword', 'knight_lance'];
/** The rides: straight to the right (what the others are set beside), up, down and aslant, by the steering's grid. */
const RIGHT: Vec = { x: STEER_GRID, y: 0 };
const RIDES: { name: string; steer: Vec }[] = [
  { name: 'to the left', steer: { x: -STEER_GRID, y: 0 } },
  { name: 'along the height, one way', steer: { x: 0, y: STEER_GRID } },
  { name: 'along the height, the other way', steer: { x: 0, y: -STEER_GRID } },
  { name: 'aslant', steer: { x: STEER_GRID, y: STEER_GRID } },
  { name: 'aslant, the other way', steer: { x: -STEER_GRID, y: -STEER_GRID } },
];

/** An angle brought into (-pi, pi]. */
const wrap = (a: number): number => {
  let x = a % TURN;
  if (x > Math.PI) x -= TURN;
  if (x <= -Math.PI) x += TURN;
  return x;
};
/** The way a shape points: a sector's own direction, a capsule's from its start to its end. */
function bearing(s: AnyShape): number {
  if (s.kind === 'sector') return s.dir;
  if (s.kind === 'capsule') return Math.atan2(s.y1 - s.y0, s.x1 - s.x0);
  throw new Error(`a ${s.kind} points no way`);
}

interface Seen {
  /** The first shape the weapon listed, the tick it was listed on, and the side the knight's picture showed then. */
  shape: WeaponShape; tick: number; side: number;
  /** The direction he rode on that tick (his place less his last), as an angle; null where he stood. */
  rode: number | null;
}

/**
 * The knight carries `weapon` and is handed `steer` once. The first shape the weapon lists that starts at
 * `from` or after. `letGo`: the steering is let go on the first tick, and the shape is one that starts after
 * he stands (his place is his last).
 */
function ride(weapon: string, steer: Vec, from = 0, letGo = false): Seen {
  const first = checkRows(weapon)[0]!;
  const m = made(BODY.level, { id: weapon, rank: first.rank, form: first.form });
  const { state, ctx } = m.sim;
  const end = ctx.ticks(m.sim.data.level(state.meta.start.level).lengthS);
  let stoodAt: number | null = null;
  for (let i = 0; i < end; i++) {
    state.rider.hp = state.rider.maxHp;
    m.sim.step(i === 0 ? [{ type: 'steer', x: steer.x, y: steer.y }] : letGo && i === 1 ? [{ type: 'steer', x: 0, y: 0 }] : []);
    const dx = state.rider.pos.x - state.rider.prev.x;
    const dy = state.rider.pos.y - state.rider.prev.y;
    const stands = dx === 0 && dy === 0;
    if (letGo && i > 1 && stands) stoodAt ??= state.clock.tick;
    const least = letGo ? (stoodAt === null ? Infinity : Math.max(from, stoodAt)) : from;
    const shape = state.shapes.find((w) => w.weapon === weapon && w.from >= least);
    if (shape !== undefined) return { shape, tick: state.clock.tick, side: state.rider.facing, rode: stands ? null : Math.atan2(dy, dx) };
  }
  throw new Error(`${weapon} listed no shape on ${BODY.level}`);
}

describe('the aim proof on the real loop: a forward weapon lies on the direction last ridden', () => {
  for (const weapon of WEAPONS) {
    for (const r of RIDES) {
      it(`${weapon}, ridden ${r.name}: its first shape is the ride to the right's, turned by the ride's own angle`, () => {
        const right = ride(weapon, RIGHT);
        const seen = ride(weapon, r.steer);
        expect(seen.rode).not.toBeNull();
        expect(seen.tick).toBe(right.tick);
        expect(seen.shape.shape.kind).toBe(right.shape.shape.kind);
        expect(Math.abs(wrap(bearing(seen.shape.shape) - bearing(right.shape.shape) - wrap(seen.rode! - right.rode!)))).toBeLessThan(ROUND);
      });
    }

    it(`${weapon}: he keeps it while standing still (the steering let go, the first shape that starts after he stands lies as the same shape of the ride not let go)`, () => {
      const steer = RIDES[RIDES.length - 1]!.steer;
      const stood = ride(weapon, steer, 0, true);
      const riding = ride(weapon, steer, stood.shape.from);
      expect(stood.rode).toBeNull();
      expect(riding.rode).not.toBeNull();
      expect(riding.shape.from).toBe(stood.shape.from);
      expect(Math.abs(wrap(bearing(stood.shape.shape) - bearing(riding.shape.shape)))).toBeLessThan(ROUND);
      // And it is no side of his picture: the shape lies off the field's width.
      expect(Math.abs(Math.sin(bearing(stood.shape.shape) - bearing(ride(weapon, RIGHT, stood.shape.from).shape.shape)))).toBeGreaterThan(ROUND);
    });
  }

  it('the picture keeps its two sides: ridden along the height, the side his picture shows is the side he started on', () => {
    const right = ride(WEAPONS[0]!, RIGHT);
    for (const r of RIDES.filter((x) => x.steer.x === 0)) expect(ride(WEAPONS[0]!, r.steer).side).toBe(right.side);
  });

  it('the Lance, ridden along the height: a body put on the thrust\'s told lane is struck by it', () => {
    const weapon = 'knight_lance';
    const first = checkRows(weapon)[0]!;
    const m = made(BODY.level, { id: weapon, rank: first.rank, form: first.form });
    const { state, ctx } = m.sim;
    const end = ctx.ticks(m.sim.data.level(state.meta.start.level).lengthS);
    const steer = RIDES.find((x) => x.steer.x === 0)!.steer;
    let struck = false;
    let body: ReturnType<typeof put> | undefined;
    for (let i = 0; i < end && !struck; i++) {
      state.rider.hp = state.rider.maxHp;
      state.rider.safetyUntil = state.clock.tick + end;
      m.sim.step(i === 0 ? [{ type: 'steer', x: steer.x, y: steer.y }] : []);
      const lane = state.shapes.find((w) => w.weapon === weapon)?.shape;
      if (body === undefined && lane !== undefined && lane.kind === 'capsule') {
        // The lane lies off the field's width: no part of it is along his picture's side.
        expect(lane.x1).toBe(lane.x0);
        expect(lane.y1).not.toBe(lane.y0);
        body = put(m, BODY.body, { x: (lane.x0 + lane.x1) / 2, y: (lane.y0 + lane.y1) / 2 }, state.rider.maxHp);
      }
      struck = body !== undefined && body.hp < body.maxHp;
    }
    expect(body).toBeDefined();
    expect(struck).toBe(true);
  });
});
