// B WAY OUT, a knight who lies over a body that blocks at the asking (OWED O447; the lead's ruling of
// Dec 3, 2026, 4:05 PM MT, (a)): "the probe starts where his step will put him, straight out to the body's
// rim, first travel by his bare body; null only where the rim's place is not free". And the lead's own
// test: "a knight who steers at a giant's middle through a whole tell is asked for as a knight beside the
// giant is (no hand's asking shut by the overlap alone)".
// Before it (MEASURED, Dec 3, 2026): up to 1e-9 L in a giant he was given a way out; 1e-6 L in or deeper,
// null for every hand whose shapes he had to ride out of (the probe's first travel met the body at once).
// game-plan/ENEMIES-behaviours.md l.39: "A solid here is a wall, a pillar, a ring wall or a body that
// blocks". No number of the game is typed: every size is a setting or reckoned from settings, a time is so
// many steps of the probe, and a depth is a share of his own body.
import { describe, expect, it, vi } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, hashState, makeFixture, solidCircle, stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, Enemy, Fixture, Vec } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { probeBearings, probeStepS, wayOut } from '../../../src/sim/rider/way-out';
import type { Laid } from '../../../src/sim/rider/way-out';
import { body } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const BODY = settingNumber('rider_body_radius_L');
const GAP = settingNumber('EscapeGap');
/** The giant's radius: a size of the plan's, wider than he is (the way out's own tests take the same). */
const R = settingNumber('way_out_clear_L');
const STEP = ticksOf(probeStepS());
const WAYS = probeBearings();
const N = WAYS.length;
/** The width of the arithmetic, as the function has it. */
const HAIR = Math.sqrt(Number.EPSILON);
/** How deep he lies in the body: from half his own body down to a few hairs, halved each time. */
const DEPTHS: number[] = [];
for (let depth = BODY / TWO; depth > HAIR * TWO; depth /= TWO) DEPTHS.push(depth);

/** A rider at tick 1 on open ground, with the field's stub. */
function bed(): Fixture {
  const f = makeFixture({ modules: { rider } });
  f.state.clock.tick = 1;
  return f;
}
const now = (f: Fixture): number => f.state.clock.tick;
/** A giant whose rim lies `depth` inside his body's circle, on a bearing of the probe from him. */
function giant(f: Fixture, way: Vec, depth: number): Enemy {
  const o = f.state.rider.pos;
  const far = BODY + R - depth;
  return body(f, o.x + way.x * far, o.y + way.y * far, { form: 'giant', radius: R });
}
/** Where his own step puts him: straight out of the body, on its rim; by his facing where the two middles are one (index.ts, shoveOff). */
function rimOf(f: Fixture, e: Enemy): Vec {
  const o = f.state.rider.pos;
  const d = hypot(o.x - e.pos.x, o.y - e.pos.y);
  if (!(d > 0)) return { x: e.pos.x + f.state.rider.facing * (BODY + R), y: e.pos.y };
  return { x: e.pos.x + ((o.x - e.pos.x) / d) * (BODY + R), y: e.pos.y + ((o.y - e.pos.y) / d) * (BODY + R) };
}
/** How deep his body lies in a body's circle; under zero he is clear of it. */
const depthIn = (f: Fixture, e: Enemy): number => BODY + e.radius - hypot(f.state.rider.pos.x - e.pos.x, f.state.rider.pos.y - e.pos.y);
/** True where the function takes him to lie over the body: deeper than the arithmetic is wide. */
const lies = (f: Fixture, e: Enemy): boolean => hypot(f.state.rider.pos.x - e.pos.x, f.state.rider.pos.y - e.pos.y) < BODY + e.radius - HAIR;
/** A pool about a place, half an EscapeGap wide each way, that hurts so many steps on for one step. */
const pool = (f: Fixture, at: Vec, steps: number): Laid => ({ shape: { kind: 'circle', x: at.x, y: at.y, r: GAP / TWO }, from: now(f) + STEP * steps, to: now(f) + STEP * (steps + 1) });
/** A pool far off: a knight with open ground about him need not move. */
const far = (f: Fixture): Laid[] => [pool(f, { x: f.state.rider.pos.x, y: f.state.rider.pos.y + GAP * N }, N)];
/** A fight whose locked ring has its wall's face at `face` on the line of `y`, on the side of -x: the arena's own radius. */
function ringed(f: Fixture, face: number, y: number): BossFight {
  const r = settingNumber('boss_arena_radius_L');
  return { fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'fight', warningUntil: now(f), ring: { x: face + r, y, r, locked: true }, open: false, openUntil: 0, own: {} };
}
/** The asking for a knight who stands at another place, everything else as it is. */
function askedAt(f: Fixture, place: Vec, laid: readonly Laid[]): ReturnType<typeof wayOut> {
  const own = f.state.rider.pos;
  f.state.rider.pos = { x: place.x, y: place.y };
  const out = wayOut(f.state, f.ctx, laid);
  f.state.rider.pos = own;
  return out;
}

describe('the way out of a knight who lies over a body that blocks (O447, ruled (a))', () => {
  it('at every depth and on every bearing he is asked for as a knight on the body\'s rim, straight out: a way out, the same one', () => {
    expect(DEPTHS.length).toBeGreaterThan(TWO);
    for (const way of WAYS) {
      for (const depth of DEPTHS) {
        const f = bed();
        const laid = [pool(f, f.state.rider.pos, N)];
        const e = giant(f, way, depth);
        expect(lies(f, e)).toBe(true);
        const beside = askedAt(f, rimOf(f, e), laid);
        const out = wayOut(f.state, f.ctx, laid);
        expect(beside, `${depth} L in, the knight beside it`).not.toBeNull();
        expect(beside!.still).toBe(false);
        expect(out, `${depth} L in, bearing ${way.x}, ${way.y}`).toEqual(beside);
      }
    }
  });

  it('a knight beside it, or a hair in it, is not moved: he need not move, as before', () => {
    for (const depth of [-BODY, 0, HAIR / TWO]) {
      const f = bed();
      const e = giant(f, WAYS[0]!, depth);
      expect(lies(f, e)).toBe(false);
      const out = wayOut(f.state, f.ctx, far(f));
      expect(out).not.toBeNull();
      expect(out!.still).toBe(true);
      expect(out!.at).toBe(now(f));
    }
  });

  it('nothing laid: he is where he is, over the body or not', () => {
    const f = bed();
    const place = { ...f.state.rider.pos };
    giant(f, WAYS[0]!, DEPTHS[0]!);
    expect(wayOut(f.state, f.ctx, [])).toEqual({ place, at: now(f), still: true });
    body(f, place.x, place.y, { form: 'giant', radius: R });
    expect(wayOut(f.state, f.ctx, [])).toEqual({ place, at: now(f), still: true });
  });

  it('the asking moves nothing: his place and the state\'s hash are as they were', () => {
    const f = bed();
    const laid = [pool(f, f.state.rider.pos, N)];
    giant(f, WAYS[0]!, DEPTHS[0]!);
    const place = { ...f.state.rider.pos };
    const hash = hashState(f.state);
    expect(wayOut(f.state, f.ctx, laid)).not.toBeNull();
    expect(wayOut(f.state, f.ctx, far(f))).not.toBeNull();
    expect(f.state.rider.pos).toEqual(place);
    expect(hashState(f.state)).toBe(hash);
  });

  describe('null only where the rim\'s place is not free', () => {
    it('free: with the pool far off he need not move, as the knight on the rim need not, and by the same place', () => {
      const f = bed();
      const e = giant(f, WAYS[0]!, DEPTHS[0]!);
      const out = wayOut(f.state, f.ctx, far(f));
      expect(out).not.toBeNull();
      expect(out!.still).toBe(true);
      expect(out).toEqual(askedAt(f, rimOf(f, e), far(f)));
    });

    const r = settingNumber('prop_small_radius_L');
    /** A place about the rim's, on a bearing, for a thing of radius `r` that lies a small share of his body over it. */
    const about = (rim: Vec, side: Vec): Vec => ({ x: rim.x + side.x * (BODY + r - DEPTHS[TWO]!), y: rim.y + side.y * (BODY + r - DEPTHS[TWO]!) });
    /** True where a thing of radius `r` at a place is clear of him where he lies (his own step keeps him out of a solid) and of the giant. */
    const apart = (f: Fixture, e: Enemy, at: Vec): boolean => hypot(f.state.rider.pos.x - at.x, f.state.rider.pos.y - at.y) > BODY + r && hypot(e.pos.x - at.x, e.pos.y - at.y) > R + r;

    it('a solid of the field stands on the rim\'s place: null, though he lies clear of it and a knight asked on that very place, who is not moved, has a way out; taken off, a way out', () => {
      let asked = 0;
      for (const side of WAYS) {
        const f = bed();
        const e = giant(f, WAYS[0]!, DEPTHS[0]!);
        const rim = rimOf(f, e);
        const at = about(rim, side);
        if (!apart(f, e, at)) continue;
        f.state.field.solids = [{ id: 0, class: 'small', shape: solidCircle(at.x, at.y, r) }];
        // So the null is this rule's and no other's.
        if (askedAt(f, rim, far(f)) === null) continue;
        asked += 1;
        expect(wayOut(f.state, f.ctx, far(f)), `on bearing ${side.x}, ${side.y}`).toBeNull();
        f.state.field.solids = [];
        expect(wayOut(f.state, f.ctx, far(f))).not.toBeNull();
      }
      expect(asked).toBeGreaterThan(0);
    });

    it('a second body that blocks stands on the rim\'s place: he is put out of it too; null where that puts him back into the first, and where it does not he is asked for as a knight on that place', () => {
      let back = 0;
      let free = 0;
      for (const side of WAYS) {
        const f = bed();
        const e = giant(f, WAYS[0]!, DEPTHS[0]!);
        const rim = rimOf(f, e);
        const at = about(rim, side);
        // A body may lie over him where he is, as the first does; it is set only clear of the first.
        if (!(hypot(e.pos.x - at.x, e.pos.y - at.y) > R + r)) continue;
        const second = body(f, at.x, at.y, { form: 'giant', radius: r });
        // Where the second puts him, straight out of it from the first's rim.
        const d = hypot(rim.x - at.x, rim.y - at.y);
        const end = { x: at.x + ((rim.x - at.x) / d) * (BODY + r), y: at.y + ((rim.y - at.y) / d) * (BODY + r) };
        const out = wayOut(f.state, f.ctx, far(f));
        if (hypot(end.x - e.pos.x, end.y - e.pos.y) < BODY + R - HAIR) {
          back += 1;
          expect(out, `on bearing ${side.x}, ${side.y}`).toBeNull();
          second.gone = true;
          expect(wayOut(f.state, f.ctx, far(f))).not.toBeNull();
        } else {
          free += 1;
          expect(out, `on bearing ${side.x}, ${side.y}`).not.toBeNull();
          expect(out).toEqual(askedAt(f, end, far(f)));
        }
      }
      expect(back).toBeGreaterThan(0);
      expect(free).toBeGreaterThan(0);
    });

    for (const kind of ['a wall of the map', 'the ring\'s wall'] as const) {
      it(`${kind} stands on the rim's place: null, though he lies clear of it; with no wall, a way out`, () => {
        let asked = 0;
        for (const way of WAYS) {
          // The giant on a bearing that leans off the wall: where he lies he is clear of it, and the rim's
          // place, back and toward the wall, is in it by half of what he lies nearer.
          if (!(way.x > HAIR)) continue;
          const f = bed();
          const e = giant(f, way, DEPTHS[0]!);
          const rim = rimOf(f, e);
          const o = f.state.rider.pos;
          const face = rim.x - BODY + (o.x - rim.x) / TWO;
          expect(o.x - BODY).toBeGreaterThan(face);
          expect(rim.x - BODY).toBeLessThan(face - HAIR);
          const wall = (): void => {
            if (kind === 'a wall of the map') f.state.field.bounds = { x0: face, y0: null, x1: null, y1: null };
            else f.state.boss = ringed(f, face, o.y);
          };
          const none = (): void => {
            if (kind === 'a wall of the map') delete f.state.field.bounds;
            else f.state.boss = null;
          };
          wall();
          if (askedAt(f, rim, far(f)) === null) continue;
          asked += 1;
          expect(wayOut(f.state, f.ctx, far(f)), `the giant on bearing ${way.x}, ${way.y}`).toBeNull();
          none();
          expect(wayOut(f.state, f.ctx, far(f))).not.toBeNull();
        }
        expect(asked).toBeGreaterThan(0);
      });
    }
  });

  it('on the body\'s very middle the way straight out is his facing, as his step\'s shove has it: asked for as a knight on the rim on that side', () => {
    for (const facing of [1, -1] as const) {
      const f = bed();
      const o = f.state.rider.pos;
      f.state.rider.facing = facing;
      const e = body(f, o.x, o.y, { form: 'giant', radius: R });
      const laid = [pool(f, o, N)];
      const rim = rimOf(f, e);
      expect(rim).toEqual({ x: o.x + facing * (BODY + R), y: o.y });
      const out = wayOut(f.state, f.ctx, laid);
      expect(out).not.toBeNull();
      expect(out).toEqual(askedAt(f, rim, laid));
      expect(wayOut(f.state, f.ctx, far(f))).toEqual(askedAt(f, rim, far(f)));
    }
  });

  describe('a knight who steers at a giant\'s middle through a whole tell is asked for as a knight beside the giant is', () => {
    const steer = (f: Fixture, x: number, y: number): void => rider.steer(f.state, f.ctx, { type: 'steer', x: Math.round(x * STEER_GRID) + 0, y: Math.round(y * STEER_GRID) + 0, tick: f.state.run.gateTick });
    /** The tell: as many steps of the probe as it has bearings, as the pools of these tests have. */
    const TELL = STEP * N;

    for (const walks of [false, true]) {
      it(walks ? 'the giant walks at him, a share of his stride a tick, after his step and before the asking: no asking is shut by the overlap alone' : 'the giant stands: no asking is shut', () => {
        const f = bed();
        const stride = f.state.build.derived.mountSpeed * stepSeconds();
        const way = WAYS[0]!;
        // The giant a few strides off; the pool laid about the ground between them, to hurt at the tell's end.
        const e = body(f, f.state.rider.pos.x + way.x * (BODY + R + stride * TWO), f.state.rider.pos.y + way.y * (BODY + R + stride * TWO), { form: 'giant', radius: R });
        const laid = [pool(f, f.state.rider.pos, N)];
        let deepest = -Infinity;
        let pressed = 0;
        let pressedWithAWay = 0;
        for (let i = 0; i < TELL; i++) {
          const dx = e.pos.x - f.state.rider.pos.x;
          const dy = e.pos.y - f.state.rider.pos.y;
          const d = hypot(dx, dy);
          steer(f, dx / d, dy / d);
          f.state.clock.tick += 1;
          rider.move(f.state, f.ctx);
          if (walks) {
            // The enemies' step, by the test's hand: the body comes on at him, a share of his stride.
            e.prev = { ...e.pos };
            e.pos = { x: e.pos.x - (dx / d) * (stride / TWO), y: e.pos.y - (dy / d) * (stride / TWO) };
          }
          const depth = depthIn(f, e);
          deepest = Math.max(deepest, depth);
          const over = lies(f, e);
          const beside = askedAt(f, over ? rimOf(f, e) : f.state.rider.pos, laid);
          expect(wayOut(f.state, f.ctx, laid), `tick ${now(f)}, ${depth} L in`).toEqual(beside);
          if (over) {
            pressed += 1;
            if (beside !== null) pressedWithAWay += 1;
          }
        }
        if (walks) {
          // The test asked what it means to: he lay in the body at askings, and a knight beside it had a way out at some of them.
          expect(deepest).toBeGreaterThan(HAIR);
          expect(pressed).toBeGreaterThan(0);
          expect(pressedWithAWay).toBeGreaterThan(0);
        } else {
          // Against a body that stands his own step ends on its rim: he lies in it by no more than a hair.
          expect(deepest).toBeLessThanOrEqual(HAIR);
          expect(deepest).toBeGreaterThan(-stride);
        }
      });
    }
  });
});
