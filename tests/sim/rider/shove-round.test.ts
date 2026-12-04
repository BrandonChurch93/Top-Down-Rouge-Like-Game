// The shove's way round a body at a wall (kit/addenda/008-a-boss-over-the-knight.md, rules 1 and 2, the
// manager, Dec 3, 2026, 1:34 AM MT; game-plan/ENEMIES-bosses.md l.128: "a soft shove, no damage";
// BALANCE-feel.md l.250: "zero hard pin"). A solid body that stands over him at the ring's wall, or at a
// solid of the field, shoves him straight at it, and the wall takes that back. With the switch
// SHOVE_GOES_ROUND on, the part the wall stopped goes along the wall instead, at the shove's own pace, and
// he is clear of the body whatever he steers. With it off the shove is as it was: he is held there until he
// steers along the wall.
// The addendum's five bounds, each shown here: 1. the wall is rigid, the body gives (the ring's wall, a
// long solid, a prop, a corner); 2. which way (his steer's, else the shorter, a tie by one fixed turn);
// 3. soft: a pace, never a step in one frame; 4. it adds to his riding and takes nothing from it; 5. where
// neither side is free it moves nothing.
// The state holds no wall of a map yet (SolidClass is small, medium or long): the long solid, a capsule
// with a flat side, made long enough that the whole way under the body lies along that side, stands in
// for a map's wall. The real field's own solids, as they are, are the last tests of this file.
// Each test reads the switch and asks for what its state gives, so the manager's no is the one line: the
// tests are green with it on and with it off.
// Every expected number is read from the data or computed from it; none of the game is typed. The steers,
// the depths and the tolerances are the tests' own shapes.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, hashState, makeFixture, solidGap, stepSeconds } from '../../../src/sim/contract/index';
import type { BossFight, Enemy, Fixture, RiderHit, Solid, SolidShape } from '../../../src/sim/contract/index';
import { field } from '../../../src/sim/field/index';
import { cellSide, solidsNear } from '../../../src/sim/field/solids';
import { SHOVE_GOES_ROUND, SOLID_INSIDE, phasing, rider } from '../../../src/sim/rider/index';
import { body } from './helpers';
import { BED_SEEDS } from '../integration/bed';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const BODY = settingNumber('rider_body_radius_L');
const SOFT = settingNumber('enemy_sep_push_L_s');
const FULL = settingNumber('knight_ride_speed_L_s');
const RING_R = settingNumber('boss_arena_radius_L');
/** The part of a whole tilt beyond which a sideways input is a side (BALANCE-feel.md l.263). */
const PART = settingNumber('facing_flip_deadzone');
/** A boss's body, as wide as the data has it. */
const WIDE = settingNumber('enemy_boss_body_radius_L');
const DT = stepSeconds();
/** The farthest his centre may be from the ring's centre. */
const MOST = RING_R - BODY;
/** The distance of the two centres at which he is clear of the body. */
const REACH = WIDE + BODY;
/** The rounding of a few sums of places of this size. */
const SMALL = Number.EPSILON * RING_R * RING_R;
/** How near the rim a way's end is told: the root of the machine's own step, of the body's reach. */
const NEAR = Math.sqrt(Number.EPSILON) * REACH;
const BOSS: Partial<Enemy> = { form: 'boss', hpClass: 'Boss', owner: 'boss', radius: WIDE, contact: false };
/**
 * The longest way round: under the whole body, from one side of it to the other, at the plan's soft pace.
 * No knight is under a standing body longer than this, whatever he steers.
 */
const CHORD = Math.ceil((REACH + REACH) / (SOFT * DT));

/** The real field's own solids give the sizes: a long one for the wall, a small one for the prop. */
const REAL = makeFixture({ seed: BED_SEEDS[0], modules: { rider, field } });
const SIDE = cellSide(REAL.ctx);
const CLASSES: readonly Solid['class'][] = ['small', 'medium', 'long'];
function oneOf(f: Fixture, cls: Solid['class']): SolidShape {
  const far = (s: Solid): number => s.shape.x * s.shape.x + s.shape.y * s.shape.y;
  return solidsNear(f.state, f.ctx, { x: 0, y: 0 }, SIDE * (CLASSES.length + CLASSES.length)).filter((s) => s.class === cls).sort((a, b) => far(a) - far(b))[0]!.shape;
}
const LONG = oneOf(REAL, 'long');
const PROP = oneOf(REAL, 'small');
/**
 * Half of the wall's flat side: the long solid's own, and the longest way round on each end, so that the
 * whole way under the body lies along the flat side, as along a map's wall.
 */
const LONG_HALF = (LONG.kind === 'capsule' ? Math.sqrt(LONG.hx * LONG.hx + LONG.hy * LONG.hy) : 0) + REACH + REACH;

/** The wall is on his left (the lesser x), the open ground on his right; along the wall is up and down (y). */
const WALLS = ['the ring\'s wall', 'a long solid made longer (a map wall\'s stand-in)', 'a prop'] as const;
type Wall = (typeof WALLS)[number];
/** The wall's push on him: toward the greater x. */
const PUSH = { x: 1, y: 0 };
/** The tie's side: the push turned a quarter from x toward y. */
const TIE = { x: -PUSH.y, y: PUSH.x };

const HALF = Math.round(STEER_GRID * Math.SQRT1_2);
interface Steer { name: string; x: number; y: number }
/** Steers with a part along the wall (y), down it; mirrored for up it. */
const ALONG: readonly Steer[] = [
  { name: 'along the wall', x: 0, y: STEER_GRID },
  { name: 'half along the wall, half away from it', x: HALF, y: HALF },
  { name: 'half along the wall, half into it', x: -HALF, y: HALF },
];
/** Steers with no part along a flat wall. */
const SQUARE: readonly Steer[] = [
  { name: 'straight away from the wall, through the body', x: STEER_GRID, y: 0 },
  { name: 'straight into the wall', x: -STEER_GRID, y: 0 },
  { name: 'none', x: 0, y: 0 },
];
const STEERS: readonly Steer[] = [...ALONG, ...ALONG.map((s) => ({ name: `${s.name}, the other way`, x: s.x, y: -s.y })), ...SQUARE];
/** How deep in the body he stands: a quarter, a half and three quarters of the way to its centre. */
const DEPTHS: readonly number[] = [1, 1 + 1, 1 + 1 + 1].map((k) => (REACH * k) / (1 + 1 + 1 + 1));
/** A hair: more than the rounding of a place, far less than any step of his. */
const HAIR = SMALL * RING_R;
/** Half of his body's radius: more than his longest step of a tick. */
const HAND = BODY / (1 + 1);
/** How far down the wall from him the body stands: dead in line with him, a hair to each side, a hand to each. */
const OFFS: readonly number[] = [0, HAIR, -HAIR, HAND, -HAND];
/** Each depth with each of the offsets that leave the body's centre on his right. */
const CASES: readonly { deep: number; off: number }[] = DEPTHS.flatMap((deep) => OFFS.filter((off) => Math.abs(off) < REACH - deep).map((off) => ({ deep, off })));

function steer(f: Fixture, x: number, y: number): void {
  rider.steer(f.state, f.ctx, { type: 'steer', x, y, tick: f.state.run.gateTick });
}
function tick(f: Fixture, n = 1): void {
  for (let i = 0; i < n; i++) {
    f.state.clock.tick += 1;
    rider.move(f.state, f.ctx);
  }
}
function apart(f: Fixture, e: Enemy): number {
  const dx = f.state.rider.pos.x - e.pos.x;
  const dy = f.state.rider.pos.y - e.pos.y;
  return Math.sqrt(dx * dx + dy * dy);
}
const clear = (f: Fixture, e: Enemy): boolean => apart(f, e) >= REACH - SMALL;
const stepOf = (f: Fixture, was: { x: number; y: number }): number => Math.sqrt((f.state.rider.pos.x - was.x) * (f.state.rider.pos.x - was.x) + (f.state.rider.pos.y - was.y) * (f.state.rider.pos.y - was.y));

interface Scene {
  f: Fixture;
  e: Enemy;
  /** The clear ground between his body and the nearest wall of the scene; under zero he is through one. */
  room(): number;
}
/** He on a wall, a boss over him `deep` inside its reach on the open side, `off` down the wall from him; more solids as given, about his place. */
function scene(wall: Wall | null, deep: number, off: number, more: readonly ((x: number, y: number) => SolidShape)[] = []): Scene {
  const f = makeFixture({ modules: { rider } });
  const { x, y } = f.state.rider.pos;
  const shapes: SolidShape[] = more.map((m) => m(x, y));
  let fight: BossFight | null = null;
  if (wall === WALLS[0]) {
    fight = {
      fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'fight', warningUntil: f.state.clock.tick,
      ring: { x: x + MOST * PUSH.x, y: y + MOST * PUSH.y, r: RING_R, locked: true }, open: false, openUntil: 0, own: {},
    };
    f.state.boss = fight;
  } else if (wall === WALLS[1]) {
    shapes.push({ kind: 'capsule', x: x - (LONG.r + BODY) * PUSH.x, y, hx: LONG_HALF * TIE.x, hy: LONG_HALF * TIE.y, r: LONG.r });
  } else if (wall === WALLS[WALLS.length - 1]) {
    shapes.push({ kind: 'circle', x: x - (PROP.r + BODY) * PUSH.x, y, r: PROP.r });
  }
  f.state.field.solids = shapes.map((shape, id) => ({ id, class: shape.kind === 'circle' ? 'small' : 'long', shape }));
  const across = Math.sqrt((REACH - deep) * (REACH - deep) - off * off);
  const e = body(f, x + across * PUSH.x, y + off, BOSS);
  const room = (): number => {
    const p = f.state.rider.pos;
    let least = Infinity;
    for (const s of shapes) least = Math.min(least, solidGap(s, p.x, p.y, BODY));
    if (fight !== null) least = Math.min(least, MOST - Math.sqrt((p.x - fight.ring!.x) * (p.x - fight.ring!.x) + (p.y - fight.ring!.y) * (p.y - fight.ring!.y)));
    return least;
  };
  return { f, e, room };
}
/** A prop that stands against him, down the wall (way 1) or up it (way -1): it shuts that side. */
const shut = (way: number) => (x: number, y: number): SolidShape => ({ kind: 'circle', x, y: y + way * (PROP.r + BODY), r: PROP.r });
/** A hit that lands: half of the health he has, so that he lives. */
function strike(f: Fixture): void {
  const hit: RiderHit = { class: 'Hit', raw: f.state.rider.hp / (1 + 1), attack: 'test-attack', from: -1, contact: false };
  expect(rider.hurt(f.state, f.ctx, hit).landed).toBe(true);
}
/** Ride until he is clear of the body or the ticks run out: the ticks ridden. */
function ride(s: Scene, most: number, each: (was: { x: number; y: number }) => void = () => {}): number {
  let ticks = 0;
  while (!clear(s.f, s.e) && ticks < most) {
    const was = { ...s.f.state.rider.pos };
    tick(s.f);
    ticks += 1;
    each(was);
  }
  return ticks;
}

describe('the measures of the shove\'s way round', () => {
  it('on open ground the plain shove puts a standing knight clear in the depth at the soft pace, straight out, and the longest way round is twice the body\'s reach at that pace', () => {
    expect(CHORD).toBe(Math.ceil((REACH + REACH) / (SOFT * DT)));
    for (const deep of DEPTHS) {
      const s = scene(null, deep, 0);
      expect(ride(s, CHORD)).toBe(Math.ceil(deep / (SOFT * DT)));
      expect(s.f.state.rider.pos.y).toBe(s.e.pos.y);
    }
  });
});

describe('1. the wall is rigid, the body gives', () => {
  for (const wall of WALLS) {
    for (const s of STEERS) {
      it(`at ${wall}, steering ${s.name}: he is never through the wall, ${SHOVE_GOES_ROUND ? 'and he is clear of the body within the longest way round' : 'and with no part of his steer along the wall, dead in line, he is held'}`, () => {
        for (const { deep, off } of CASES) {
          const sc = scene(wall, deep, off);
          steer(sc.f, s.x, s.y);
          const start = { ...sc.f.state.rider.pos };
          ride(sc, CHORD, () => expect(sc.room(), `depth ${deep}, off the line ${off}`).toBeGreaterThanOrEqual(-SMALL));
          if (SHOVE_GOES_ROUND) expect(clear(sc.f, sc.e), `depth ${deep}, off the line ${off}`).toBe(true);
          // The switch off: dead in line, with no steer or steering into the wall, he is where he was.
          else if (off === 0 && s.y === 0 && s.x <= 0 && wall !== WALLS[WALLS.length - 1]) expect(stepOf(sc.f, start)).toBeLessThanOrEqual(SMALL);
        }
      });
    }
  }

  // A corner is the ring's wall and a prop: two solids of the field stand prop_min_gap_L apart, far more
  // than his body is wide, so no two of them make one.
  const CORNERS: readonly { name: string; wall: Wall; more: readonly ((x: number, y: number) => SolidShape)[]; free: number }[] = [
    { name: 'the ring\'s wall and a prop down it', wall: WALLS[0], more: [shut(1)], free: -1 },
    { name: 'the ring\'s wall and a prop up it', wall: WALLS[0], more: [shut(-1)], free: 1 },
    { name: 'the ring\'s wall and a prop on each side', wall: WALLS[0], more: [shut(1), shut(-1)], free: 0 },
  ];
  for (const c of CORNERS) {
    it(`in a corner (${c.name}): he is never through a wall or a prop whatever he steers; ${c.free === 0 ? '5. neither side is free, and the shove moves nothing' : 'with no steer he goes out the free side'}`, () => {
      for (const deep of DEPTHS) {
        for (const s of STEERS) {
          const sc = scene(c.wall, deep, 0, c.more);
          steer(sc.f, s.x, s.y);
          for (let i = 0; i < CHORD; i++) {
            tick(sc.f);
            expect(sc.room(), `depth ${deep}, steering ${s.name}`).toBeGreaterThanOrEqual(-SMALL);
          }
        }
        const sc = scene(c.wall, deep, 0, c.more);
        const start = { ...sc.f.state.rider.pos };
        const ticks = ride(sc, CHORD);
        if (c.free === 0) {
          // Nothing is moved, on any tick, and there is no way out to tell.
          expect(ticks).toBe(CHORD);
          expect(sc.f.state.rider.pos).toEqual(start);
          expect(rider.shoveWay(sc.f.state, sc.f.ctx, sc.e)).toBeNull();
        } else if (SHOVE_GOES_ROUND) {
          expect(clear(sc.f, sc.e), `depth ${deep}`).toBe(true);
          expect(Math.sign(sc.f.state.rider.pos.y - start.y)).toBe(c.free);
        } else {
          expect(sc.f.state.rider.pos).toEqual(start);
        }
      }
    });
  }

  it('in a corner with one side free, a steer toward the shut side is not shoved against: he stands while he steers so, and is out the free side once he lets go', () => {
    if (!SHOVE_GOES_ROUND) return;
    for (const deep of DEPTHS) {
      const sc = scene(WALLS[0], deep, 0, [shut(1)]);
      const start = { ...sc.f.state.rider.pos };
      steer(sc.f, 0, STEER_GRID);
      for (let i = 0; i < CHORD; i++) {
        tick(sc.f);
        expect(stepOf(sc.f, start)).toBeLessThanOrEqual(SMALL);
      }
      steer(sc.f, 0, 0);
      ride(sc, CHORD + CHORD);
      expect(clear(sc.f, sc.e)).toBe(true);
      expect(sc.f.state.rider.pos.y).toBeLessThan(start.y);
    }
  });
});

describe('2. which way round', () => {
  /** Which way along the wall he went (down it, the greater y, is 1), where he ended, and the ticks. */
  const went = (wall: Wall, deep: number, off: number, x: number, y: number): { turn: number; ticks: number; hash: string } => {
    const sc = scene(wall, deep, off);
    const from = sc.f.state.rider.pos.y;
    steer(sc.f, x, y);
    const ticks = ride(sc, CHORD);
    expect(clear(sc.f, sc.e), `${wall}, depth ${deep}, off ${off}, steer ${x} ${y}`).toBe(true);
    return { turn: Math.sign(sc.f.state.rider.pos.y - from), ticks, hash: hashState(sc.f.state) };
  };

  /**
   * His steer's part along the wall (y), in parts of the whole tilt, as his step keeps it where he stands in
   * the scene. With SOLID_INSIDE (the manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT, point 1: "the part
   * of his own step that points at the body's middle is not taken") it is his steer less the part that
   * points at the body's middle; with the switch off his steer as it is.
   */
  const keptAlong = (deep: number, off: number, x: number, y: number): number => {
    if (!SOLID_INSIDE) return y / STEER_GRID;
    const far = REACH - deep;
    const across = Math.sqrt(far * far - off * off);
    const inward = Math.max(0, (x * across * PUSH.x + y * off) / (far * STEER_GRID));
    return y / STEER_GRID - (inward * off) / far;
  };

  /**
   * True where his thumb's side along the wall lies back under the body: the body's middle is that way
   * from him by a hand. The manager's mail BUILD-23, Dec 3, 2026, 4:34 AM MT, point 2: "a thumb that
   * points back under the body does not turn the shove"; with the switch off every thumb turns it.
   */
  const backUnder = (off: number, way: number): boolean => SOLID_INSIDE && Math.abs(off) >= HAND && Math.sign(off) === way;

  it('where his steer has a part along the wall the shove goes his way: both ways, in line and off it; a thumb that points back under the body turns no shove, and he goes the shorter way (with the switch off, the long way under the body too)', () => {
    if (!SHOVE_GOES_ROUND) return;
    let his = 0;
    let under = 0;
    let back = 0;
    let atMiddle = 0;
    for (const wall of WALLS) {
      for (const { deep, off } of CASES) {
        for (const s of ALONG) {
          for (const way of [1, -1]) {
            const kept = keptAlong(deep, off, s.x, s.y * way);
            const name = `${wall}, depth ${deep}, off ${off}, steering ${s.name}, way ${way}`;
            const turn = went(wall, deep, off, s.x, s.y * way).turn;
            if (Math.abs(kept) > PART && backUnder(off, way)) {
              // His thumb points back under the body: the shove is not turned by it, and takes him the
              // shorter way, the side the body is not on, against his thumb.
              expect(Math.sign(kept), name).toBe(way);
              expect(turn, name).toBe(-Math.sign(off));
              back += 1;
            } else if (Math.abs(kept) > PART) {
              // His way, and it is the way his whole steer leans: the part at the middle turns no thumb round.
              expect(Math.sign(kept), name).toBe(way);
              expect(turn, name).toBe(way);
              his += 1;
              // The long way under the body: the body is down the wall from him and he steers down it.
              if (Math.abs(off) >= HAND && Math.sign(off) === way) under += 1;
            } else {
              // The steer points at the body's middle: what his step keeps of it is no part along the
              // wall, and the shove takes him the shorter way, the side the body is not on.
              expect(SOLID_INSIDE, name).toBe(true);
              expect(Math.abs(off), name).toBeGreaterThanOrEqual(HAND);
              expect(turn, name).toBe(-Math.sign(off));
              atMiddle += 1;
            }
          }
        }
      }
    }
    expect(his).toBeGreaterThan(0);
    // With the switch off every steer of ALONG is his way, the long way under the body too; with it on
    // some point at the body's middle, and none goes the long way under the body.
    if (SOLID_INSIDE) {
      expect(atMiddle).toBeGreaterThan(0);
      expect(back).toBeGreaterThan(0);
      expect(under).toBe(0);
    } else {
      expect(atMiddle).toBe(0);
      expect(back).toBe(0);
      expect(under).toBeGreaterThan(0);
    }
    expect(his).toBeGreaterThan(atMiddle);
  });

  it('where it has none (no steer; at a flat wall, straight into it or straight away) he goes the shorter way: off the line, the side the body is not on', () => {
    if (!SHOVE_GOES_ROUND) return;
    expect(HAND).toBeGreaterThan(FULL * DT);
    for (const deep of DEPTHS) {
      for (const off of [HAND, -HAND]) {
        if (!(Math.abs(off) < REACH - deep)) continue;
        for (const wall of WALLS) expect(went(wall, deep, off, 0, 0).turn, `${wall}, depth ${deep}, off ${off}`).toBe(-Math.sign(off));
        for (const s of SQUARE) expect(went(WALLS[1], deep, off, s.x, s.y).turn, `depth ${deep}, off ${off}, steering ${s.name}`).toBe(-Math.sign(off));
      }
    }
  });

  it('a part along the wall is a part of his whole tilt beyond facing_flip_deadzone: a step of the grid under it he goes the shorter way; a step of the grid beyond it the shorter way too where it points back under the body (with the switch off: his own)', () => {
    if (!SHOVE_GOES_ROUND) return;
    const at = Math.floor(STEER_GRID * PART);
    const tilt = (y: number): { x: number; y: number } => ({ x: -Math.round(Math.sqrt(STEER_GRID * STEER_GRID - y * y)), y });
    for (const deep of DEPTHS) {
      if (!(HAND < REACH - deep)) continue;
      // The body is down the wall from him: the shorter way is up it; his steer leans down it, back under
      // the body. With the switch off the thumb beyond the deadzone turns the shove; with it on (the
      // manager's mail BUILD-23, Dec 3, 2026, 4:34 AM MT, point 2) no such thumb does.
      expect(went(WALLS[1], deep, HAND, tilt(at - 1).x, tilt(at - 1).y).turn).toBe(-1);
      expect(went(WALLS[1], deep, HAND, tilt(at + 1).x, tilt(at + 1).y).turn).toBe(backUnder(HAND, 1) ? -1 : 1);
    }
  });

  it('THE TIE RULE: dead in line (or a hair off it, far under any step of his) with no part of his steer along the wall, the wall\'s push turned a quarter from x toward y, the same in every replay', () => {
    if (!SHOVE_GOES_ROUND) return;
    for (const wall of WALLS) {
      for (const deep of DEPTHS) {
        for (const off of [0, HAIR, -HAIR]) {
          // Straight into a round prop or straight away from it is square to it only dead in line.
          for (const s of SQUARE.filter((q) => wall !== WALLS[WALLS.length - 1] || (q.x === 0 && q.y === 0))) {
            const first = went(wall, deep, off, s.x, s.y);
            expect(first.turn, `${wall}, depth ${deep}, off ${off}, steering ${s.name}`).toBe(Math.sign(TIE.y));
            expect(went(wall, deep, off, s.x, s.y)).toEqual(first);
          }
        }
      }
    }
  });
});

describe('3. soft: a pace, never a step in one frame', () => {
  it('whatever he steers, no step of a tick is longer than his own at full speed and the shove\'s pace twice (once out, once along the wall)', () => {
    for (const wall of WALLS) {
      for (const s of STEERS) {
        for (const { deep, off } of CASES) {
          const sc = scene(wall, deep, off);
          steer(sc.f, s.x, s.y);
          ride(sc, CHORD, (was) => expect(stepOf(sc.f, was)).toBeLessThanOrEqual(FULL * DT + SOFT * DT + SOFT * DT + SMALL));
        }
      }
    }
  });

  it('with no steer he goes round at the shove\'s pace: no step of a tick over its way out and its way along the wall together, his gap from the body never less, his speed none, and he ends on its rim and no farther', () => {
    for (const wall of WALLS) {
      for (const { deep, off } of CASES) {
        const sc = scene(wall, deep, off);
        const start = { ...sc.f.state.rider.pos };
        let gap = apart(sc.f, sc.e);
        for (let i = 0; i < CHORD; i++) {
          const was = { ...sc.f.state.rider.pos };
          tick(sc.f);
          expect(stepOf(sc.f, was)).toBeLessThanOrEqual(SOFT * DT * Math.SQRT2 + SMALL);
          expect(apart(sc.f, sc.e)).toBeGreaterThanOrEqual(gap - SMALL);
          gap = apart(sc.f, sc.e);
          // The shove moves his place and not his speed.
          expect(sc.f.state.rider.vel).toEqual({ x: 0, y: 0 });
        }
        if (SHOVE_GOES_ROUND) {
          expect(Math.abs(apart(sc.f, sc.e) - REACH), `${wall}, depth ${deep}, off ${off}`).toBeLessThanOrEqual(SMALL);
          tick(sc.f);
          expect(Math.abs(apart(sc.f, sc.e) - REACH)).toBeLessThanOrEqual(SMALL);
        } else if (off === 0 && wall !== WALLS[WALLS.length - 1]) {
          expect(stepOf(sc.f, start)).toBeLessThanOrEqual(SMALL);
        }
      }
    }
  });
});

describe('4. it adds to his riding and takes nothing from it', () => {
  it('riding along a flat wall under the body, or half into it, his way along the wall is on every tick his own riding\'s at the least; a thumb back under the body is not his riding: he comes no nearer the body\'s middle on any tick and is clear of it (with the switch off, the long way under the body too)', () => {
    let rode = 0;
    let back = 0;
    for (const s of [ALONG[0]!, ALONG[ALONG.length - 1]!]) {
      for (const way of [1, -1]) {
        for (const { deep, off } of CASES) {
          const sc = scene(WALLS[1], deep, off);
          steer(sc.f, s.x, s.y * way);
          // The body is his thumb's way along the wall by a hand (the manager's mail BUILD-23, Dec 3,
          // 2026, 4:34 AM MT, point 2: "his own step as the hold leaves it may not bring him nearer the
          // middle", and such a thumb "does not turn the shove").
          const under = SOLID_INSIDE && SHOVE_GOES_ROUND && Math.abs(off) >= HAND && Math.sign(off) === way;
          if (under) {
            for (let i = 0; i < CHORD; i++) {
              const was = apart(sc.f, sc.e);
              tick(sc.f);
              const v = sc.f.state.rider.vel;
              expect(Math.sqrt(v.x * v.x + v.y * v.y)).toBeLessThanOrEqual(FULL + SMALL);
              expect(apart(sc.f, sc.e), `steering ${s.name}, way ${way}, depth ${deep}, off ${off}, tick ${i}`).toBeGreaterThanOrEqual(Math.min(was, REACH) - SMALL);
            }
            // Out the shorter way, and held at the rim for as long as he steers so.
            expect(clear(sc.f, sc.e)).toBe(true);
            expect(Math.sign(sc.f.state.rider.pos.y - sc.e.pos.y)).toBe(-way);
            back += 1;
            continue;
          }
          rode += 1;
          for (let i = 0; i < CHORD; i++) {
            const was = sc.f.state.rider.pos.y;
            const under = !clear(sc.f, sc.e);
            tick(sc.f);
            // His speed is his riding's (the shove moves his place and not his speed), and his way along
            // the wall is that speed's at the least. With the switch off the shove's own part against his
            // way stands, and takes from his riding.
            const v = sc.f.state.rider.vel;
            expect(Math.sqrt(v.x * v.x + v.y * v.y)).toBeLessThanOrEqual(FULL + SMALL);
            if (SHOVE_GOES_ROUND && under) expect((sc.f.state.rider.pos.y - was) * way, `steering ${s.name}, way ${way}, depth ${deep}, off ${off}, tick ${i}`).toBeGreaterThanOrEqual(v.y * way * DT - SMALL);
          }
        }
      }
    }
    expect(rode).toBeGreaterThan(0);
    if (SOLID_INSIDE && SHOVE_GOES_ROUND) expect(back).toBeGreaterThan(0);
    else expect(back).toBe(0);
    expect(rode).toBeGreaterThan(back);
  });

  it('where the wall stops nothing of the shove nothing is added: at the wall with the body on the wall\'s side of him, his way is the plain shove\'s on open ground', () => {
    for (const deep of DEPTHS) {
      const f = makeFixture({ modules: { rider } });
      const { x, y } = f.state.rider.pos;
      f.state.boss = {
        fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'fight', warningUntil: f.state.clock.tick,
        ring: { x: x + MOST - REACH, y, r: RING_R, locked: true }, open: false, openUntil: 0, own: {},
      };
      const e = body(f, x - (REACH - deep), y, BOSS);
      const open = makeFixture({ modules: { rider } });
      const o = body(open, x - (REACH - deep), y, BOSS);
      for (let i = 0; i < CHORD; i++) {
        tick(f);
        tick(open);
        expect(f.state.rider.pos).toEqual(open.state.rider.pos);
      }
      expect(clear(f, e)).toBe(true);
      expect(clear(open, o)).toBe(true);
    }
  });
});

describe('the shove\'s way round, the hit\'s grace and the hits', () => {
  it('a hit\'s grace only waits: while it runs no body moves him, and from its end he is clear within the longest way round', () => {
    for (const deep of DEPTHS) {
      const sc = scene(WALLS[0], deep, 0);
      const start = { ...sc.f.state.rider.pos };
      strike(sc.f);
      let waited = 0;
      while (phasing(sc.f.state)) {
        tick(sc.f);
        waited += 1;
        if (phasing(sc.f.state)) expect(sc.f.state.rider.pos).toEqual(start);
        expect(waited).toBeLessThanOrEqual(sc.f.ctx.ticks(settingNumber('safety_after_hit_s')) + 1);
      }
      expect(waited).toBeGreaterThan(0);
      ride(sc, CHORD, () => expect(sc.room()).toBeGreaterThanOrEqual(-SMALL));
      expect(clear(sc.f, sc.e)).toBe(SHOVE_GOES_ROUND);
    }
  });

  it('with step 10 in (rider.takeHits after each step 5) every steer is clear in the same ticks, and no health is lost to the body', () => {
    for (const s of STEERS) {
      for (const deep of DEPTHS) {
        const run = (hits: boolean): { ticks: number; hp: number; hash: string } => {
          const sc = scene(WALLS[0], deep, 0);
          steer(sc.f, s.x, s.y);
          let ticks = 0;
          while (!clear(sc.f, sc.e) && ticks < CHORD) {
            tick(sc.f);
            if (hits) rider.takeHits(sc.f.state, sc.f.ctx);
            ticks += 1;
          }
          return { ticks, hp: sc.f.state.rider.maxHp - sc.f.state.rider.hp, hash: hashState(sc.f.state) };
        };
        const withHits = run(true);
        expect(withHits).toEqual(run(false));
        expect(withHits.hp).toBe(0);
      }
    }
  });
});

describe('shoveWay: the shove\'s way for a knight who does not steer (addendum 008, rule 3)', () => {
  it('not over the body: no way, the place itself; and the call leaves the state as it was, to the bit', () => {
    const sc = scene(WALLS[0], DEPTHS[0]!, 0);
    const before = hashState(sc.f.state);
    const far = { x: sc.e.pos.x + REACH + REACH, y: sc.e.pos.y };
    expect(rider.shoveWay(sc.f.state, sc.f.ctx, sc.e, far)).toEqual({ x: 0, y: 0, at: far, far: 0 });
    for (const wall of WALLS) {
      for (const { deep, off } of CASES) {
        const s = scene(wall, deep, off);
        steer(s.f, STEER_GRID, 0);
        tick(s.f);
        const hash = hashState(s.f.state);
        rider.shoveWay(s.f.state, s.f.ctx, s.e);
        expect(hashState(s.f.state)).toBe(hash);
      }
    }
    expect(hashState(sc.f.state)).toBe(before);
  });

  it('on open ground: straight out of the body, as far as he is deep in it, to its rim', () => {
    for (const { deep, off } of CASES) {
      const sc = scene(null, deep, off);
      const p = sc.f.state.rider.pos;
      const way = rider.shoveWay(sc.f.state, sc.f.ctx, sc.e)!;
      const d = apart(sc.f, sc.e);
      expect(Math.abs(way.x - (p.x - sc.e.pos.x) / d)).toBeLessThanOrEqual(NEAR);
      expect(Math.abs(way.y - (p.y - sc.e.pos.y) / d)).toBeLessThanOrEqual(NEAR);
      expect(Math.abs(way.far - deep)).toBeLessThanOrEqual(NEAR);
      expect(Math.abs(Math.sqrt((way.at.x - sc.e.pos.x) * (way.at.x - sc.e.pos.x) + (way.at.y - sc.e.pos.y) * (way.at.y - sc.e.pos.y)) - REACH)).toBeLessThanOrEqual(NEAR);
    }
  });

  it('at a wall: the way ends on the body\'s rim and not through the wall, it is longer than straight out, and a standing knight rides that very way: he ends on its end, after its length at the shove\'s pace', () => {
    for (const wall of WALLS) {
      for (const { deep, off } of CASES) {
        const sc = scene(wall, deep, off);
        const start = { ...sc.f.state.rider.pos };
        const way = rider.shoveWay(sc.f.state, sc.f.ctx, sc.e)!;
        expect(way).not.toBeNull();
        expect(Math.abs(Math.sqrt((way.at.x - sc.e.pos.x) * (way.at.x - sc.e.pos.x) + (way.at.y - sc.e.pos.y) * (way.at.y - sc.e.pos.y)) - REACH)).toBeLessThanOrEqual(NEAR);
        expect(way.far).toBeGreaterThan(deep);
        expect(Math.abs(Math.sqrt(way.x * way.x + way.y * way.y) - 1)).toBeLessThanOrEqual(NEAR);
        // From another place than his own: the same answer as when he stands there.
        expect(rider.shoveWay(sc.f.state, sc.f.ctx, sc.e, start)).toEqual(way);
        if (!SHOVE_GOES_ROUND) continue;
        let gone = 0;
        const ticks = ride(sc, CHORD, (was) => { gone += stepOf(sc.f, was); });
        expect(stepOf(sc.f, way.at), `${wall}, depth ${deep}, off ${off}`).toBeLessThanOrEqual(NEAR);
        expect(Math.abs(gone - way.far)).toBeLessThanOrEqual(NEAR);
        expect(sc.room()).toBeGreaterThanOrEqual(-SMALL);
        // No faster than the shove's pace out and along the wall together, no slower than its pace alone.
        expect(ticks).toBeGreaterThanOrEqual(Math.ceil(way.far / (SOFT * DT * Math.SQRT2) - NEAR));
        expect(ticks).toBeLessThanOrEqual(Math.ceil(way.far / (SOFT * DT) + NEAR) + 1);
      }
    }
  });
});

describe('the shove\'s way round a body at a solid of the real field', () => {
  /** The real rider on the real field: the solids are the field's. */
  const onField = (): Fixture => makeFixture({ seed: BED_SEEDS[0], modules: { rider, field } });
  const TINY = Number.EPSILON * SIDE * SIDE * SIDE * SIDE;
  /** The clear ground between his body and every solid about him; under zero he is in one. */
  function clearOf(f: Fixture): number {
    const p = f.state.rider.pos;
    return Math.min(Infinity, ...solidsNear(f.state, f.ctx, p, SIDE).map((s) => solidGap(s.shape, p.x, p.y, BODY)));
  }

  for (const cls of CLASSES) {
    it(`a boss that stands over him at a ${cls} solid, level with its middle: ${SHOVE_GOES_ROUND ? 'with no steer he is clear of the body within the longest way round, and' : 'he is'} never in the solid`, () => {
      for (const deep of DEPTHS) {
        const f = onField();
        const s = oneOf(f, cls);
        // He stands on the solid's left edge, level with its middle; the boss on his left, over him.
        let x = s.x;
        while (solidGap(s, x, s.y, BODY) < 0) x -= BODY;
        while (solidGap(s, x + SOFT * DT, s.y, BODY) >= 0) x += SOFT * DT;
        f.state.rider.pos = { x, y: s.y };
        f.state.rider.prev = { x, y: s.y };
        const e = body(f, x - (REACH - deep), s.y, BOSS);
        let ticks = 0;
        while (!(apart(f, e) >= REACH - TINY) && ticks < CHORD) {
          tick(f);
          ticks += 1;
          expect(clearOf(f)).toBeGreaterThanOrEqual(-TINY);
        }
        if (SHOVE_GOES_ROUND) expect(apart(f, e) >= REACH - TINY, `depth ${deep}`).toBe(true);
      }
    });
  }
});
