// B WAY OUT: "Keep a way out" (game-plan/ENEMIES-behaviours.md l.39; lead rulings LR458 and LR471 (1)), the
// one pure function src/sim/rider/way-out.ts. The tests go by the line's words: each number by its name;
// the bearings and stopping; swept travel against a solid; a hazard that ends before he arrives; a corridor
// into another charge is no way out; the standstill answer; a slow patch as a solid for the widths; the
// rider's actual speed; hit safety counts for nothing; the walls.
// No expected number is typed: every size is a setting or is reckoned from settings, the two numbers the
// line names in its own words are read from the plan's line again, and a time is so many steps of the probe.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { enemyCardNumber, settingNumber } from '../../../src/data/index';
import { WAY_OUT_OUTCOMES as CONTRACT_OUTCOMES, hashState, makeFixture, placeFree, shapeBox, solidCapsule, solidsOf, stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, BossFight, Fixture, Hazard, RiderModule, Shape, Solid, Vec } from '../../../src/sim/contract/index';
import { shapeAway, shapeDeepest, shapeDepth, shapeGap, shapeTouchesRider } from '../../../src/sim/rider/geometry';
import { rider } from '../../../src/sim/rider/index';
import { WAY_OUT_OUTCOMES, diskCounts, diskDistances, closerParts, probeBearings, probeStepS, tellWayOut, wayOut, wayOutCounts, wayOutFirstLook } from '../../../src/sim/rider/way-out';
import type { Laid } from '../../../src/sim/rider/way-out';
import { ROOT, body, hazard } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const LINE = readFileSync(join(ROOT, 'game-plan', 'ENEMIES-behaviours.md'), 'utf8').split('\n').find((l) => l.startsWith('- **Keep a way out**'))!;
const TWO = 1 + 1;
const PAD = settingNumber('ClearancePad');
const BODY = settingNumber('rider_body_radius_L');
const HURT = settingNumber('rider_hurt_radius_L');
const GAP = settingNumber('EscapeGap');
const CLEAR = settingNumber('way_out_clear_L');
const FROM_DAMAGE = GAP / TWO;
const FROM_SOLID = CLEAR / TWO;
/** The ticks of one step of the probe, and how many bearings it rides. */
const STEP = ticksOf(probeStepS());
const WAYS = probeBearings();
const N = WAYS.length;
/** The width of the arithmetic, as the function has it. */
const HAIR = Math.sqrt(Number.EPSILON);
const QUARTER = Math.PI / TWO;

/** A rider at tick 1 on open ground, with the field's stub (the solids are the state's list). */
function bed(): Fixture {
  const f = makeFixture({ modules: { rider } });
  f.state.clock.tick = 1;
  return f;
}
const at = (f: Fixture): Vec => ({ x: f.state.rider.pos.x, y: f.state.rider.pos.y });
const now = (f: Fixture): number => f.state.clock.tick;
/** How far he rides in one step of the probe with nothing on him. */
const strideOf = (f: Fixture): number => f.state.build.derived.mountSpeed * stepSeconds() * STEP;
/** A length no ride of a test comes to the end of. */
const longOf = (f: Fixture): number => strideOf(f) * N * TWO;
const far = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
/** A shape that hurts from so many steps on, for one step, unless the test says its end. */
const laid = (f: Fixture, shape: AnyShape, fromSteps: number, toSteps = fromSteps + 1): Laid => ({ shape, from: now(f) + STEP * fromSteps, to: now(f) + STEP * toSteps });
function solid(f: Fixture, shape: Solid['shape']): Solid {
  const list = (f.state.field.solids ??= []);
  const s: Solid = { id: list.length, class: 'small', shape };
  list.push(s);
  return s;
}
/**
 * A solid to be (a hazard of effect 'solid', the Sand Ridges): in its tell unless the test says its phase;
 * it stands from so many steps on until so many. The word is the contract's (HazardEffect, contract 3B).
 */
const ridge = (f: Fixture, shape: Shape, fromSteps: number, toSteps: number, phase: Hazard['phase'] = 'tell'): Hazard =>
  hazard(f, shape, 'Hit', { effect: 'solid', phase, liveAt: now(f) + STEP * fromSteps, endAt: now(f) + STEP * toSteps });
/** A slow patch that is live. */
const patch = (f: Fixture, shape: Shape, share: number = settingNumber('BriarSpeedShare')): Hazard => hazard(f, shape, 'Hit', { effect: 'slow', share });

// Straight things that run along y, long past any ride, with their near edge `off` to the side of him
// (`side` -1: to his left; 1: to his right). Each is thicker than any ride of a test crosses.
type Thing = 'shape' | 'solid' | 'patch' | 'ridge' | 'wall';
function put(f: Fixture, thing: Thing, side: 1 | -1, off: number, into: Laid[]): void {
  const o = at(f);
  const half = longOf(f);
  const x = o.x + side * (off + half);
  const long = longOf(f);
  if (thing === 'shape') into.push(laid(f, shapeBox(x, o.y - long, x, o.y + long, half), N));
  else if (thing === 'solid') solid(f, solidCapsule(x, o.y, (long + half) * TWO, half + half, QUARTER));
  else if (thing === 'patch') patch(f, { kind: 'capsule', x0: x, y0: o.y - long, x1: x, y1: o.y + long, r: half });
  // A solid to be that does not stand yet at the asking, and stands on past any ride.
  else if (thing === 'ridge') ridge(f, { kind: 'capsule', x0: x, y0: o.y - long, x1: x, y1: o.y + long, r: half }, N, N * N);
  else f.state.field.bounds = { x0: side < 0 ? o.x - off : null, y0: null, x1: side > 0 ? o.x + off : null, y1: null };
}
/** The least the middle of a clear disk keeps from a thing. */
const keeps = (thing: Thing): number => (thing === 'shape' ? FROM_DAMAGE : FROM_SOLID);
/** A shape far off, so that an asking with no near damage still has something to get out of. */
const farOff = (f: Fixture): Laid => laid(f, { kind: 'circle', x: at(f).x, y: at(f).y + longOf(f) * TWO, r: HURT }, N);

describe('the plan and the data', () => {
  it('the plan\'s line is as this file reads it', () => {
    for (const words of [
      'reachable space at the rider\'s actual speed after any crowd yield or Briar Snags slow',
      'Add `ClearancePad` 0.15 L to the rider\'s body circle against solids and to the rider\'s hurt circle against damage',
      'Do not rely on hit safety to approve a new warning',
      'equal compass bearings plus stopping',
      'Follow free points reachable from the rider across those steps, checking swept travel against solids and hazard start/end times, through the latest scheduled hit',
      'A place counts as a way out when a clear disk 1.16 L across fits there, and it is in reach when the rider\'s ground pivot can get to any point of that disk within the probe above, by a path clear of solids',
      'A standstill answer counts if it remains safe and has that same open space to move out',
      'A corridor leading into another charge or off a ledge does not qualify',
      'A solid here is a wall, a pillar, a ring wall or a body that blocks',
      'For the widths a slow patch counts as a solid',
      'riding through a patch stays legal and slowed',
      'If none exists, delay the later attack, or cancel it before showing any mark or wind-up',
    ]) expect(LINE, words).toContain(words);
  });

  it('`route_probe_step_s` and `route_probe_directions` are the data\'s two settings, and what the line names today', () => {
    const named = (name: string): number => Number(new RegExp('`' + name + '` ([0-9.]+)').exec(LINE)![1]);
    expect(probeStepS()).toBe(settingNumber('route_probe_step_s'));
    expect(N).toBe(settingNumber('route_probe_directions'));
    expect(probeStepS()).toBe(named('route_probe_step_s'));
    // The data's own named measure of the line's one time.
    expect(probeStepS()).toBe(enemyCardNumber('Marks, sound and reserved attacks', 'Keep a way out', 'time_s'));
    expect(N).toBe(named('route_probe_directions'));
    expect(Number.isInteger(N)).toBe(true);
    expect(STEP).toBeGreaterThan(0);
  });

  it('the bearings are equal parts of a turn, the first along +x, each a unit long', () => {
    expect(WAYS[0]!.x).toBeCloseTo(1);
    expect(WAYS[0]!.y).toBeCloseTo(0);
    const turn = WAYS[0]!.x * WAYS[1]!.x + WAYS[0]!.y * WAYS[1]!.y;
    let sumX = 0;
    let sumY = 0;
    for (let i = 0; i < N; i++) {
      const a = WAYS[i]!;
      const b = WAYS[(i + 1) % N]!;
      expect(Math.hypot(a.x, a.y)).toBeCloseTo(1);
      expect(a.x * b.x + a.y * b.y, `bearing ${i}`).toBeCloseTo(turn);
      // Each next lies the same way round from the last: a turn toward +y from +x.
      expect(a.x * b.y - a.y * b.x, `bearing ${i}`).toBeGreaterThan(0);
      sumX += a.x;
      sumY += a.y;
    }
    expect(sumX).toBeCloseTo(0);
    expect(sumY).toBeCloseTo(0);
  });

  it('the disk\'s two distances give the three widths by their names, and the pivot\'s least distance from damage is the hurt circle with its pad (LR471 (1), points 1 and 2)', () => {
    const f = bed();
    const d = diskDistances(f.ctx);
    expect(d.fromDamage + d.fromDamage).toBe(settingNumber('EscapeGap'));
    expect(d.fromSolid + d.fromSolid).toBe(settingNumber('way_out_clear_L'));
    expect(d.fromDamage + d.fromSolid).toBeCloseTo(settingNumber('way_out_solid_L'));
    expect(d.fromDamage - d.fromSolid).toBeCloseTo(HURT + PAD);
    // Between two solids the body circle and its pads have room (LR458 point 2).
    expect(settingNumber('way_out_clear_L')).toBeGreaterThan((BODY + PAD) * TWO);
  });
});

describe('the measure between shapes (shapeAway) is the hit test\'s own', () => {
  const o = { x: GAP, y: CLEAR };
  const shapes: AnyShape[] = [
    { kind: 'circle', x: o.x, y: o.y, r: CLEAR },
    { kind: 'capsule', x0: o.x - GAP, y0: o.y, x1: o.x + CLEAR, y1: o.y + CLEAR, r: HURT },
    { kind: 'ring', x: o.x, y: o.y, rInner: CLEAR, rOuter: GAP },
    { kind: 'sector', x: o.x, y: o.y, rInner: HURT, rOuter: GAP, dir: QUARTER / TWO, halfAngle: QUARTER / TWO },
    { kind: 'sector', x: o.x, y: o.y, rInner: 0, rOuter: GAP, dir: 0 - QUARTER, halfAngle: QUARTER + QUARTER / TWO },
    shapeBox(o.x - GAP, o.y - CLEAR, o.x + CLEAR, o.y + HURT, BODY),
    { kind: 'box', x: o.x, y: o.y, hx: 0, hy: 0, w: BODY },
  ];
  for (const shape of shapes) {
    it(`a ${shape.kind}: a circle at a point touches it where the point is no farther than the circle's radius, and the way out is a unit long and leads from the shape's edge`, () => {
      let asked = 0;
      for (let i = 0 - N; i <= N; i++) {
        for (let j = 0 - N; j <= N; j++) {
          const p = { x: o.x + i * PAD * TWO + HAIR, y: o.y + j * PAD * TWO - HAIR };
          const away = shapeAway(shape, p.x, p.y);
          expect(shapeGap(shape, p.x, p.y)).toBe(away.d);
          for (const r of [0, HURT, HURT + PAD, FROM_SOLID, FROM_DAMAGE]) {
            if (Math.abs(away.d - r) < HAIR) continue;
            expect(shapeTouchesRider(shape, p, p, r), `(${i}, ${j}) radius ${r}`).toBe(away.d <= r);
            asked += 1;
          }
          if (!(away.d > 0)) continue;
          expect(Math.hypot(away.nx, away.ny)).toBeCloseTo(1);
          expect(shapeAway(shape, p.x - away.nx * away.d, p.y - away.ny * away.d).d, `(${i}, ${j})`).toBeCloseTo(0);
        }
      }
      expect(asked).toBeGreaterThan(N * N);
    });

    it(`a ${shape.kind}: its depth (shapeDepth) is a floor: nothing outside the shape, and a ride of that length along any bearing ends inside it`, () => {
      for (let i = 0 - N; i <= N; i++) {
        for (let j = 0 - N; j <= N; j++) {
          const p = { x: o.x + i * PAD * TWO + HAIR, y: o.y + j * PAD * TWO - HAIR };
          const deep = shapeDepth(shape, p.x, p.y);
          expect(deep).toBeGreaterThanOrEqual(0);
          expect(deep).toBeLessThanOrEqual(shapeDeepest(shape));
          if (shapeAway(shape, p.x, p.y).d > HAIR) expect(deep, `(${i}, ${j})`).toBe(0);
          if (!(deep > HAIR)) continue;
          for (const way of WAYS) expect(shapeAway(shape, p.x + way.x * (deep - HAIR), p.y + way.y * (deep - HAIR)).d, `(${i}, ${j})`).toBeLessThan(HAIR);
        }
      }
    });
  }

  it('a circle, a capsule, a box and a ring have a depth at their thickest; a sector reads none', () => {
    const deepest = [shapes[0]!, shapes[1]!, shapes[5]!].map((s) => (s.kind === 'circle' ? shapeDepth(s, s.x, s.y) : s.kind === 'capsule' ? shapeDepth(s, s.x0, s.y0) : s.kind === 'box' ? shapeDepth(s, s.x, s.y) : 0));
    expect(deepest).toEqual([CLEAR, HURT, BODY]);
    expect([shapes[0]!, shapes[1]!, shapes[5]!].map(shapeDeepest)).toEqual(deepest);
    expect(shapeDepth(shapes[2]!, o.x + (CLEAR + GAP) / TWO, o.y)).toBeCloseTo((GAP - CLEAR) / TWO);
    expect(shapeDepth(shapes[4]!, o.x, o.y - CLEAR)).toBe(0);
  });
});

describe('the standstill answer: "counts if it remains safe and has that same open space to move out"', () => {
  it('open ground, a shape far off: he need not move, and the place is his own', () => {
    const f = bed();
    const o = at(f);
    const out = wayOut(f.state, f.ctx, [laid(f, { kind: 'circle', x: o.x + GAP + HURT, y: o.y, r: HURT }, 1)]);
    expect(out).toEqual({ place: o, at: now(f), still: true });
  });

  it('nothing laid and nothing standing: there is nothing to get out of', () => {
    const f = bed();
    expect(wayOut(f.state, f.ctx, [])).toEqual({ place: at(f), at: now(f), still: true });
  });

  it('beside a lone lane, his hurt circle the pad clear of it: the disk lies beside the lane, EscapeGap / 2 from it, his pivot on its rim', () => {
    const f = bed();
    const o = at(f);
    const lanes: Laid[] = [];
    put(f, 'shape', 1, HURT + PAD, lanes);
    const out = wayOut(f.state, f.ctx, lanes)!;
    expect(out.still).toBe(true);
    expect(out.at).toBe(now(f));
    expect(out.place.x).toBeCloseTo(o.x + HURT + PAD - FROM_DAMAGE);
    expect(out.place.y).toBeCloseTo(o.y);
    expect(far(out.place, o)).toBeCloseTo(FROM_SOLID);
    expect(diskCounts(out.place, lanes.map((l) => l.shape), FROM_DAMAGE, solidsOf(f.state), [], FROM_SOLID)).toBe(true);
  });

  it('nearer to the lane than the pad: standing is no answer, he rides off it in one step', () => {
    const f = bed();
    const o = at(f);
    const lanes: Laid[] = [];
    put(f, 'shape', 1, HURT + PAD - PAD / TWO, lanes);
    const out = wayOut(f.state, f.ctx, lanes)!;
    expect(out.still).toBe(false);
    expect(out.at).toBe(now(f) + STEP);
    expect(out.place.x).toBeLessThan(o.x);
    expect(diskCounts(out.place, lanes.map((l) => l.shape), FROM_DAMAGE, solidsOf(f.state), [], FROM_SOLID)).toBe(true);
  });

  it('a tight gap is no way out by standing: between two lanes a pad less than EscapeGap apart he is never touched, and has none', () => {
    const f = bed();
    const o = at(f);
    const lanes: Laid[] = [];
    put(f, 'shape', -1, FROM_DAMAGE - PAD / TWO, lanes);
    put(f, 'shape', 1, FROM_DAMAGE - PAD / TWO, lanes);
    // The hit rule would let him stand: neither lane comes to his hurt circle with its pad.
    for (const l of lanes) expect(shapeTouchesRider(l.shape, o, o, HURT + PAD)).toBe(false);
    expect(wayOut(f.state, f.ctx, lanes)).toBeNull();
  });
});

describe('the widths are between two things, across the tightest point', () => {
  const pairs: { left: Thing; right: Thing; width: 'EscapeGap' | 'way_out_solid_L' | 'way_out_clear_L' }[] = [
    { left: 'shape', right: 'shape', width: 'EscapeGap' },
    { left: 'shape', right: 'solid', width: 'way_out_solid_L' },
    { left: 'shape', right: 'wall', width: 'way_out_solid_L' },
    { left: 'solid', right: 'solid', width: 'way_out_clear_L' },
    { left: 'solid', right: 'wall', width: 'way_out_clear_L' },
    { left: 'patch', right: 'shape', width: 'way_out_solid_L' },
    { left: 'patch', right: 'solid', width: 'way_out_clear_L' },
    { left: 'patch', right: 'patch', width: 'way_out_clear_L' },
    { left: 'ridge', right: 'shape', width: 'way_out_solid_L' },
    { left: 'ridge', right: 'solid', width: 'way_out_clear_L' },
    { left: 'ridge', right: 'ridge', width: 'way_out_clear_L' },
  ];
  for (const pair of pairs) {
    it(`${pair.width} between a ${pair.left} and a ${pair.right}: at the width the disk between them counts; a pad narrower it does not`, () => {
      expect(keeps(pair.left) + keeps(pair.right)).toBeCloseTo(settingNumber(pair.width));
      const wide = bed();
      const lanes: Laid[] = [farOff(wide)];
      put(wide, pair.left, -1, keeps(pair.left), lanes);
      put(wide, pair.right, 1, keeps(pair.right), lanes);
      expect(wayOut(wide.state, wide.ctx, lanes)).toEqual({ place: at(wide), at: now(wide), still: true });

      const tight = bed();
      const narrow: Laid[] = [farOff(tight)];
      put(tight, pair.left, -1, keeps(pair.left) - PAD / TWO, narrow);
      put(tight, pair.right, 1, keeps(pair.right) - PAD / TWO, narrow);
      const out = wayOut(tight.state, tight.ctx, narrow);
      // No disk between the two: none by standing, and none along the gap, which runs on past any ride.
      expect(out).toBeNull();
    });
  }

  it('a body that blocks is a solid for the widths; a small body is not', () => {
    for (const blocks of [true, false]) {
      const f = bed();
      const o = at(f);
      const lanes: Laid[] = [];
      put(f, 'shape', -1, FROM_DAMAGE, lanes);
      put(f, 'shape', 1, FROM_DAMAGE, lanes);
      // Two in the corridor's middle line, one ahead of him and one behind, each with its edge a pad nearer to him than the disk's half.
      for (const side of [-1, 1]) body(f, o.x, o.y + side * (FROM_SOLID - PAD + CLEAR), blocks ? { form: 'giant', radius: CLEAR } : { radius: CLEAR });
      const out = wayOut(f.state, f.ctx, lanes);
      if (blocks) expect(out === null || !out.still, 'a giant').toBe(true);
      else expect(out, 'a small body').toEqual({ place: o, at: now(f), still: true });
    }
  });
});

describe('the probe: the bearings and stopping', () => {
  // A pool whose edge he stands just off, laid so that one stride along one bearing alone brings his pivot
  // the hurt circle and its pad clear of it: the stride along the bearing next to it falls short.
  const between = (WAYS[0]!.x * WAYS[1]!.x + WAYS[0]!.y * WAYS[1]!.y + 1) / TWO;
  function pool(f: Fixture, i: number): { lanes: Laid[]; middle: Vec; r: number } {
    const o = at(f);
    const r = strideOf(f) * N;
    const off = HURT + PAD - strideOf(f) * between;
    const middle = { x: o.x - WAYS[i]!.x * (r + off), y: o.y - WAYS[i]!.y * (r + off) };
    return { lanes: [laid(f, { kind: 'circle', x: middle.x, y: middle.y, r }, N, N + N)], middle, r };
  }

  for (let i = 0; i < N; i++) {
    it(`bearing ${i} of ${N}: where one step along it alone leads out, the way out is found in one step, along it`, () => {
      const f = bed();
      const { lanes, middle, r } = pool(f, i);
      expect(HURT + PAD - strideOf(f) * between).toBeGreaterThan(0);
      const out = wayOut(f.state, f.ctx, lanes)!;
      expect(out.still).toBe(false);
      expect(out.at).toBe(now(f) + STEP);
      expect(out.place.x).toBeCloseTo(middle.x + WAYS[i]!.x * (r + FROM_DAMAGE));
      expect(out.place.y).toBeCloseTo(middle.y + WAYS[i]!.y * (r + FROM_DAMAGE));
    });
  }

  // He stands in the hollow of a live ring, too small for a disk and too tight to ride in; a pool is laid
  // over the hollow, to hurt after the ring has ended.
  function hollow(f: Fixture, ringEndsSteps: number): { lanes: Laid[]; ring: Hazard; inner: number; outer: number } {
    const o = at(f);
    const inner = HURT + PAD + PAD;
    const outer = inner + GAP;
    const ring = hazard(f, { kind: 'ring', x: o.x, y: o.y, rInner: inner, rOuter: outer }, 'Hit', { once: false, endAt: now(f) + STEP * ringEndsSteps });
    return { lanes: [laid(f, { kind: 'circle', x: o.x, y: o.y, r: inner }, N + N)], ring, inner, outer };
  }

  it('stopping, and a hazard that ends before he arrives: he waits the ring out where he stands, then rides out over the ground it held', () => {
    const f = bed();
    const o = at(f);
    const { lanes, ring, inner, outer } = hollow(f, N);
    // No bearing is free while the ring is live: a stride ends inside its padded edge.
    expect(inner - strideOf(f)).toBeLessThan(HURT + PAD);
    const out = wayOut(f.state, f.ctx, lanes)!;
    expect(out.still).toBe(false);
    expect(out.at).toBeGreaterThan(ring.endAt);
    // The place lies on ground the ring held, the pool's EscapeGap / 2 clear of the pool.
    expect(far(out.place, o)).toBeGreaterThan(inner);
    expect(far(out.place, o)).toBeLessThan(outer);
    expect(far(out.place, o)).toBeGreaterThanOrEqual(inner + FROM_DAMAGE - HAIR);
    // He rides from the first step the ring no longer hurts in, as many steps as bring his pivot the hurt circle and its pad clear of the pool.
    expect(out.at).toBe(ring.endAt + STEP * Math.ceil((inner + HURT + PAD) / strideOf(f)));
  });

  it('the same ring still live when the pool comes to hurt: he cannot leave the hollow, and has no way out', () => {
    const f = bed();
    const { lanes } = hollow(f, N + N + N);
    expect(wayOut(f.state, f.ctx, lanes)).toBeNull();
  });
});

describe('swept travel against a solid', () => {
  // A mount fast enough that one stride carries him from one side of a thin wall to the other.
  function scene(walled: boolean): { f: Fixture; lanes: Laid[]; spine: number; stride: number } {
    const f = bed();
    const o = at(f);
    const depth = PAD;
    const stride = depth + (BODY + PAD) * TWO * TWO;
    f.state.build.derived.mountSpeed = stride / (stepSeconds() * STEP);
    const spine = o.x + BODY + PAD + PAD + depth / TWO;
    const long = stride * N * TWO;
    if (walled) solid(f, solidCapsule(spine, o.y, long + long, depth, QUARTER));
    // Every place on his side of the wall's spine comes to hurt before he could ride round the wall.
    return { f, lanes: [laid(f, shapeBox(spine - long, o.y, spine, o.y, long), TWO, TWO + N)], spine, stride };
  }

  it('a stride that would end clear on the far side of a wall is not free: the travel is swept, and he has no way out', () => {
    const { f, lanes, spine, stride } = scene(true);
    const o = at(f);
    // The end of the stride straight at the wall is clear of it by his body and the pad, and clear of the lane.
    expect(placeFree(solidsOf(f.state), o.x + stride, o.y, BODY, PAD)).toBe(true);
    expect(o.x + stride - spine).toBeGreaterThan(FROM_DAMAGE);
    expect(wayOut(f.state, f.ctx, lanes)).toBeNull();
  });

  it('the same ground with no wall: one stride and he is out', () => {
    const { f, lanes, spine } = scene(false);
    const out = wayOut(f.state, f.ctx, lanes)!;
    expect(out.at).toBe(now(f) + STEP);
    expect(out.still).toBe(false);
    expect(out.place.x).toBeGreaterThanOrEqual(spine + FROM_DAMAGE - HAIR);
  });

  it('a rider who leans on a solid rides off it: the pad is asked of where he comes to, not of where he is', () => {
    const f = bed();
    const o = at(f);
    // A wall his body touches, to his right; a lane to his left that he must leave.
    solid(f, solidCapsule(o.x + BODY + PAD, o.y, longOf(f) * TWO, PAD + PAD, QUARTER));
    const lanes: Laid[] = [laid(f, { kind: 'circle', x: o.x, y: o.y, r: BODY }, N)];
    const out = wayOut(f.state, f.ctx, lanes)!;
    expect(out.still).toBe(false);
    expect(diskCounts(out.place, lanes.map((l) => l.shape), FROM_DAMAGE, solidsOf(f.state), [], FROM_SOLID)).toBe(true);
  });
});

describe('a solid to be: a hazard of effect `solid` in its tell (the Sand Ridges, ENEMIES-behaviours.md l.561, l.562)', () => {
  it('the plan\'s two lines are as this file reads them', () => {
    const plan = readFileSync(join(ROOT, 'game-plan', 'ENEMIES-behaviours.md'), 'utf8');
    for (const words of ['No solid collision in the tell', 'its exact footprint is solid for mounted and ordinary grounded movement', 'At solid expiry collision drops immediately']) expect(plan, words).toContain(words);
  });

  // The ground of the wall's test: a thin ridge to be across his way, and every place on his side of its
  // spine comes to hurt, from so many steps on.
  function scene(fromSteps: number, toSteps: number, hurtFrom: number, phase: Hazard['phase'] = 'tell'): { f: Fixture; lanes: Laid[]; spine: number; edge: number; stride: number; made: Hazard } {
    const f = bed();
    const o = at(f);
    const depth = PAD;
    const stride = depth + (BODY + PAD) * TWO * TWO;
    f.state.build.derived.mountSpeed = stride / (stepSeconds() * STEP);
    const spine = o.x + BODY + PAD + PAD + depth / TWO;
    const long = stride * N * TWO;
    const made = ridge(f, { kind: 'capsule', x0: spine, y0: o.y - long, x1: spine, y1: o.y + long, r: depth / TWO }, fromSteps, toSteps, phase);
    return { f, lanes: [laid(f, shapeBox(spine - long, o.y, spine, o.y, long), hurtFrom, hurtFrom + N)], spine, edge: spine + depth / TWO, stride, made };
  }

  // The scene of the two tests below: the ridge stands from the end of the first step of the plan's
  // (`route_probe_step_s`), and his side comes to hurt a step after. Since the closer look (OWED O447, the
  // lead's ruling of Dec 6, 2026, 11:54 AM MT; way-out.ts, CLOSER_PARTS) the two looks answer it apart, and
  // each answer is held: the first test held `wayOut` itself to none before that look was built.
  it('from the tick it stands it stops the swept travel as a wall does: by the plan\'s step a stride that would end clear on its far side at that tick is not free, and the first look finds no way out', () => {
    const { f, lanes, edge, stride, made } = scene(1, N * N, TWO);
    const o = at(f);
    expect(made.phase).toBe('tell');
    // The end of the stride straight at it is clear of it by his body and the pad; no solid is in the state.
    expect(o.x + stride - edge).toBeGreaterThan(BODY + PAD);
    expect(solidsOf(f.state)).toEqual([]);
    expect(wayOutFirstLook(f.state, f.ctx, lanes)).toBeNull();
  });

  it('the closer look finds the way he has there (\"No solid collision in the tell\"): he is over its footprint and clear of it before the tick it stands, by a part of the stride', () => {
    const { f, lanes, spine, edge, made } = scene(1, N * N, TWO);
    expect(closerParts()).toBeGreaterThan(1);
    expect(STEP).toBeGreaterThanOrEqual(closerParts());
    const out = wayOut(f.state, f.ctx, lanes)!;
    expect(out).not.toBeNull();
    expect(out.still).toBe(false);
    expect(out.at).toBeLessThan(made.liveAt!);
    expect(out.place.x).toBeGreaterThanOrEqual(spine + FROM_DAMAGE - HAIR);
    expect(out.place.x).toBeGreaterThanOrEqual(edge + FROM_SOLID - HAIR);
  });

  it('before it stands it stops nothing (\"No solid collision in the tell\"): he rides over its footprint in one stride, and the disk keeps way_out_clear_L / 2 from the solid it will be', () => {
    const { f, lanes, spine, edge } = scene(TWO, N * N, TWO);
    const out = wayOut(f.state, f.ctx, lanes)!;
    expect(out.at).toBe(now(f) + STEP);
    expect(out.still).toBe(false);
    expect(out.place.x).toBeGreaterThanOrEqual(spine + FROM_DAMAGE - HAIR);
    expect(out.place.x).toBeGreaterThanOrEqual(edge + FROM_SOLID - HAIR);
  });

  it('when it has ended it stops nothing (\"At solid expiry collision drops immediately\"): he rides over it in the first step it no longer stands in', () => {
    // It stands through the first step alone; his side comes to hurt a step later than he needs.
    expect(STEP).toBeGreaterThan(1);
    const { f, lanes, spine } = scene(0, 1, TWO + 1);
    const out = wayOut(f.state, f.ctx, lanes)!;
    expect(out.at).toBe(now(f) + STEP * TWO);
    expect(out.still).toBe(false);
    expect(out.place.x).toBeGreaterThanOrEqual(spine + FROM_DAMAGE - HAIR);
    // The twin that stands on: none.
    const twin = scene(0, N * N, TWO + 1);
    expect(wayOut(twin.f.state, twin.f.ctx, twin.lanes)).toBeNull();
  });

  it('once it is live or spent the hazard is not read (the field\'s barrier is): with no barrier in the state he rides as on open ground', () => {
    for (const phase of ['live', 'spent'] as const) {
      const { f, lanes, spine, made } = scene(0, N * N, TWO, phase);
      expect(made.phase).toBe(phase);
      const out = wayOut(f.state, f.ctx, lanes)!;
      expect(out.at).toBe(now(f) + STEP);
      // The disk keeps from the lane alone: his pivot's own stride is its middle.
      expect(out.place.x).toBeGreaterThanOrEqual(spine + FROM_DAMAGE - HAIR);
    }
  });

  // He stands in the hollow of a ring, too small for a disk and too tight to ride in; a pool is laid over
  // the hollow, to hurt later.
  function hollow(f: Fixture): { o: Vec; inner: number; outer: number; pool: Laid[] } {
    const o = at(f);
    const inner = Math.max(BODY, HURT) + PAD + PAD;
    return { o, inner, outer: inner + GAP, pool: [laid(f, { kind: 'circle', x: o.x, y: o.y, r: inner }, N + N)] };
  }

  it('a ring of it about him: no bearing is free while it stands; he waits it out where he stands, and rides out in the first step it no longer stands in', () => {
    const f = bed();
    const { o, inner, outer, pool } = hollow(f);
    const ring = ridge(f, { kind: 'ring', x: o.x, y: o.y, rInner: inner, rOuter: outer }, 1, N);
    expect(inner - strideOf(f)).toBeLessThan(BODY + PAD);
    const out = wayOut(f.state, f.ctx, pool)!;
    expect(out.still).toBe(false);
    expect(far(out.place, o)).toBeGreaterThanOrEqual(inner + FROM_DAMAGE - HAIR);
    expect(out.at).toBe(ring.endAt + STEP * Math.ceil((inner + HURT + PAD) / strideOf(f)));
    // The twin that still stands when the pool comes to hurt: none.
    const twin = bed();
    const again = hollow(twin);
    ridge(twin, { kind: 'ring', x: again.o.x, y: again.o.y, rInner: again.inner, rOuter: again.outer }, 1, N * N);
    expect(wayOut(twin.state, twin.ctx, again.pool)).toBeNull();
  });

  it('a place it comes to stand on is followed no more: held in the hollow of a ring (one that hurts, or a solid to be), with a solid to be over his place for one step, he has no way out, though the ring ends and he could have ridden', () => {
    const held = (by: 'hurt' | 'ridge', over: boolean): ReturnType<typeof wayOut> => {
      const f = bed();
      const { o, inner, outer, pool } = hollow(f);
      const band: Shape = { kind: 'ring', x: o.x, y: o.y, rInner: inner, rOuter: outer };
      if (by === 'hurt') hazard(f, band, 'Hit', { once: false, endAt: now(f) + STEP * N });
      else ridge(f, band, 1, N);
      if (over) ridge(f, { kind: 'circle', x: o.x, y: o.y, r: PAD }, 1, TWO);
      return wayOut(f.state, f.ctx, pool);
    };
    for (const by of ['hurt', 'ridge'] as const) {
      expect(held(by, false), by).not.toBeNull();
      expect(held(by, true), by).toBeNull();
    }
  });

  it('`ClearancePad` on his body against a solid to be, where a travel ends: a gate in a band of it that his body stands in with half its pad is no way; one it stands in with its pad and half again is', () => {
    // The band stands all about the hollow but for a gate toward the first bearing; one stride ends in the
    // gate, between its two posts, `gate` from each.
    const gated = (gate: number): { f: Fixture; o: Vec; inner: number; post: Vec; band: Hazard; out: ReturnType<typeof wayOut> } => {
      const f = bed();
      const { o, inner, pool } = hollow(f);
      const way = WAYS[0]!;
      const stride = Math.sqrt(inner * inner - gate * gate);
      f.state.build.derived.mountSpeed = stride / (stepSeconds() * STEP);
      const band = ridge(f, { kind: 'sector', x: o.x, y: o.y, rInner: inner, rOuter: inner + PAD, dir: Math.atan2(0 - way.y, 0 - way.x), halfAngle: Math.PI - Math.asin(gate / inner) }, 1, N * N);
      return { f, o, inner, post: { x: o.x + way.x * stride, y: o.y + way.y * stride }, band, out: wayOut(f.state, f.ctx, pool) };
    };
    const tight = gated(BODY + PAD / TWO);
    // His bare body stands in the gate; with the pad it does not.
    expect(shapeGap(tight.band.shape, tight.post.x, tight.post.y)).toBeCloseTo(BODY + PAD / TWO);
    expect(tight.out).toBeNull();

    const wide = gated(BODY + PAD + PAD / TWO);
    expect(shapeGap(wide.band.shape, wide.post.x, wide.post.y)).toBeCloseTo(BODY + PAD + PAD / TWO);
    expect(wide.out).not.toBeNull();
    expect(wide.out!.still).toBe(false);
    // Out through the gate, past the hollow.
    expect(far(wide.out!.place, wide.o)).toBeGreaterThanOrEqual(wide.inner + FROM_DAMAGE - HAIR);
    expect((wide.out!.place.x - wide.o.x) * WAYS[0]!.x + (wide.out!.place.y - wide.o.y) * WAYS[0]!.y).toBeGreaterThan(wide.inner);
  });

  // The way out of a barrier alone (OWED O611, l.564) has its own file, way-out-barrier.test.ts: a solid to be
  // is asked of where nothing hurts too, and here it stands beside open ground.
  it('with nothing laid and nothing that hurts, a solid to be beside open ground: he need not move, he is where he is', () => {
    const { f } = scene(1, N * N, TWO);
    expect(wayOut(f.state, f.ctx, [])).toEqual({ place: at(f), at: now(f), still: true });
  });
});

describe('"A corridor leading into another charge ... does not qualify"', () => {
  // A charge is laid along x over him, one stride to each side; he stands half a stride toward +y, so the
  // +y side is the nearer way off it. Another charge stands beside it on that side, telling.
  function scene(between: number, both: boolean): { f: Fixture; lanes: Laid[]; half: number; o: Vec } {
    const f = bed();
    const half = strideOf(f);
    f.state.rider.pos.y += half / TWO;
    const o = { x: f.state.rider.pos.x, y: f.state.rider.pos.y - half / TWO };
    const long = longOf(f);
    // All of them end together: none leaves room behind it while another still hurts.
    const lanes: Laid[] = [laid(f, shapeBox(o.x - long, o.y, o.x + long, o.y, half), N, N + TWO)];
    // The other charge is thicker than he could cross before it hurts.
    const beside = (side: 1 | -1): Shape => ({ kind: 'capsule', x0: o.x - long - long, y0: o.y + side * (half + between + long), x1: o.x + long + long, y1: o.y + side * (half + between + long), r: long });
    hazard(f, beside(1), 'Hit', { phase: 'tell', liveAt: now(f) + STEP * N, endAt: now(f) + STEP * (N + TWO) });
    if (both) lanes.push(laid(f, beside(-1), N, N + TWO));
    return { f, lanes, half, o };
  }

  it('EscapeGap between the two charges: the corridor between them is the way out, on the nearer side', () => {
    const { f, lanes, half, o } = scene(GAP, false);
    const out = wayOut(f.state, f.ctx, lanes)!;
    expect(out.place.y).toBeCloseTo(o.y + half + FROM_DAMAGE);
  });

  it('a pad less than EscapeGap between them: the corridor leads into the other charge and is not taken; the way out is on the far side, later', () => {
    const wide = scene(GAP, false);
    const { f, lanes, half, o } = scene(GAP - PAD, false);
    const out = wayOut(f.state, f.ctx, lanes)!;
    expect(out.place.y).toBeLessThanOrEqual(o.y - half - FROM_DAMAGE + HAIR);
    expect(out.at).toBeGreaterThan(wayOut(wide.f.state, wide.f.ctx, wide.lanes)!.at);
  });

  it('a charge to either side, each a pad less than EscapeGap off: no way out', () => {
    const { f, lanes } = scene(GAP - PAD, true);
    expect(wayOut(f.state, f.ctx, lanes)).toBeNull();
  });
});

describe('a slow patch: "riding through a patch stays legal and slowed"', () => {
  // He stands in the middle of a round patch, under a pool as wide laid to hurt later: the way out lies
  // through the patch, and past it by the disk's half.
  function ride(share: number): { f: Fixture; out: ReturnType<typeof wayOut>; r: number } {
    const f = bed();
    const o = at(f);
    const r = (strideOf(f) * N) / TWO;
    patch(f, { kind: 'circle', x: o.x, y: o.y, r }, share);
    return { f, out: wayOut(f.state, f.ctx, [laid(f, { kind: 'circle', x: o.x, y: o.y, r }, N + N)]), r };
  }

  it('the way out lies through the patch, and he comes to it later than through a patch that slows nothing', () => {
    const slowed = ride(settingNumber('BriarSpeedShare'));
    const plain = ride(1);
    expect(settingNumber('BriarSpeedShare')).toBeLessThan(1);
    expect(plain.out).not.toBeNull();
    expect(slowed.out).not.toBeNull();
    expect(slowed.out!.at).toBeGreaterThan(plain.out!.at);
    // Out of the pool by EscapeGap / 2, which is past the patch by more than the disk's half.
    expect(far(slowed.out!.place, at(slowed.f))).toBeGreaterThanOrEqual(slowed.r + FROM_DAMAGE - HAIR);
    // The steps of each ride: his pivot the hurt circle and its pad clear of the pool, at each one's stride.
    const steps = (stride: number): number => Math.ceil((plain.r + HURT + PAD) / stride);
    expect(plain.out!.at).toBe(now(plain.f) + STEP * steps(strideOf(plain.f)));
    expect(slowed.out!.at).toBeGreaterThanOrEqual(now(slowed.f) + STEP * steps(strideOf(slowed.f)));
  });
});

describe('"the rider\'s actual speed after any crowd yield"', () => {
  it('a small body on him takes its share of his stride: the step that led out with no crowd falls short, and he comes out a step later', () => {
    const mult = settingNumber('rider_small_crowd_mult');
    const between = (WAYS[0]!.x * WAYS[1]!.x + WAYS[0]!.y * WAYS[1]!.y + 1) / TWO;
    expect(mult).toBeLessThan(between);
    const ask = (crowd: boolean): number => {
      const f = bed();
      const o = at(f);
      const r = strideOf(f) * N;
      const off = HURT + PAD - strideOf(f) * between;
      if (crowd) body(f, o.x, o.y, { radius: BODY });
      return wayOut(f.state, f.ctx, [laid(f, { kind: 'circle', x: o.x - r - off, y: o.y, r }, N, N + N)])!.at - now(f);
    };
    expect(ask(false)).toBe(STEP);
    expect(ask(true)).toBe(STEP + STEP);
  });

  it('a faster mount gets out of what a slower one cannot', () => {
    const ask = (speedUp: number): ReturnType<typeof wayOut> => {
      const f = bed();
      const o = at(f);
      const r = strideOf(f) * TWO * TWO;
      f.state.build.derived.mountSpeed *= speedUp;
      return wayOut(f.state, f.ctx, [laid(f, { kind: 'circle', x: o.x, y: o.y, r }, TWO + 1, N)]);
    };
    expect(ask(1)).toBeNull();
    expect(ask(TWO * TWO)).not.toBeNull();
  });
});

describe('"Do not rely on hit safety to approve a new warning"', () => {
  it('a rider in his safe ticks after a hit has no way out of a pool he cannot leave, as one who was not hit has none', () => {
    const ask = (hit: boolean): ReturnType<typeof wayOut> => {
      const f = bed();
      const o = at(f);
      if (hit) {
        hazard(f, { kind: 'circle', x: o.x, y: o.y, r: HURT });
        rider.takeHits(f.state, f.ctx);
        f.ctx.takeEvents();
        f.state.hazards.length = 0;
        // His safety runs past the pool's first hurt.
        expect(f.state.rider.safetyUntil).toBeGreaterThan(now(f) + STEP + STEP);
      }
      return wayOut(f.state, f.ctx, [laid(f, { kind: 'circle', x: o.x, y: o.y, r: strideOf(f) * N }, 1, TWO)]);
    };
    expect(ask(false)).toBeNull();
    expect(ask(true)).toBeNull();
  });
});

describe('the walls', () => {
  // A pool laid over the whole of a ring's ground, to hurt once he could have ridden out of it.
  function ringed(locked: boolean): { f: Fixture; lanes: Laid[]; r: number } {
    const f = bed();
    const o = at(f);
    const r = strideOf(f) * (TWO + 1);
    const fight: BossFight = {
      fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'fight', warningUntil: 0,
      ring: { x: o.x, y: o.y, r, locked }, open: false, openUntil: 0, own: {},
    };
    f.state.boss = fight;
    return { f, lanes: [laid(f, { kind: 'circle', x: o.x, y: o.y, r }, N)], r };
  }

  it('a locked ring\'s wall holds the probe: no free point lies past it', () => {
    const { f, lanes } = ringed(true);
    expect(wayOut(f.state, f.ctx, lanes)).toBeNull();
  });

  it('the same ring not locked is no wall: he rides out of the pool', () => {
    const { f, lanes, r } = ringed(false);
    const out = wayOut(f.state, f.ctx, lanes)!;
    expect(far(out.place, at(f))).toBeGreaterThanOrEqual(r + FROM_DAMAGE - HAIR);
  });

  it('a map\'s wall holds the probe: a pool that reaches the wall on his one open side leaves no way out', () => {
    const ask = (walled: boolean): ReturnType<typeof wayOut> => {
      const f = bed();
      const o = at(f);
      const long = longOf(f);
      const half = strideOf(f) * TWO;
      // A lane along y over him, a wall of solids to his left along its edge, and the map's wall to his right along its other edge.
      solid(f, solidCapsule(o.x - half - PAD, o.y, long + long, PAD + PAD, QUARTER));
      if (walled) f.state.field.bounds = { x0: null, y0: null, x1: o.x + half, y1: null };
      return wayOut(f.state, f.ctx, [laid(f, shapeBox(o.x, o.y - long, o.x, o.y + long, half), N)]);
    };
    expect(ask(true)).toBeNull();
    expect(ask(false)).not.toBeNull();
  });
});

describe('a fence that hurts now, with one gate', () => {
  // A live shape stands all about him but for a gate toward +y: a sector whose hollow holds no clear disk.
  // `gate` is the room between his pivot's line through the gate and each of the gate's two posts.
  function fenced(gate: number): { f: Fixture; inner: number; outer: number } {
    const f = bed();
    const o = at(f);
    const inner = FROM_DAMAGE - PAD;
    const outer = inner + CLEAR;
    hazard(f, { kind: 'sector', x: o.x, y: o.y, rInner: inner, rOuter: outer, dir: 0 - QUARTER, halfAngle: Math.PI - Math.asin(gate / inner) }, 'Hit');
    return { f, inner, outer };
  }

  it('`ClearancePad` on his hurt circle against damage, along the ride: a gate his hurt circle passes with half its pad is no way; one it passes with its pad and half again is', () => {
    const tight = fenced(HURT + PAD / TWO);
    // The hit rule would let him through: on the gate's line his hurt circle touches neither post.
    const post = { x: at(tight.f).x, y: at(tight.f).y + Math.sqrt(tight.inner * tight.inner - (HURT + PAD / TWO) * (HURT + PAD / TWO)) };
    expect(shapeTouchesRider(tight.f.state.hazards[0]!.shape, post, post, HURT)).toBe(false);
    expect(shapeTouchesRider(tight.f.state.hazards[0]!.shape, post, post, HURT + PAD)).toBe(true);
    expect(wayOut(tight.f.state, tight.f.ctx, [])).toBeNull();

    const wide = fenced(HURT + PAD + PAD / TWO);
    const out = wayOut(wide.f.state, wide.f.ctx, [])!;
    expect(out.still).toBe(false);
    // Out through the gate, past its posts.
    expect(far(out.place, at(wide.f))).toBeGreaterThan(wide.inner);
    expect(out.place.y).toBeGreaterThan(at(wide.f).y);
    expect(diskCounts(out.place, [wide.f.state.hazards[0]!.shape], FROM_DAMAGE, [], [], FROM_SOLID)).toBe(true);
  });

  it('the map\'s wall is ridden through by no travel: with the wall across the gate there is no way out, though clear ground lies inside the walls past the fence', () => {
    const { f, outer } = fenced(HURT + PAD + PAD / TWO);
    const o = at(f);
    f.state.field.bounds = { x0: null, y0: null, x1: null, y1: o.y + BODY + PAD + PAD / TWO };
    // Clear ground inside the walls, past the fence: a ride over the wall and back would come to it.
    const past = { x: o.x + outer + FROM_DAMAGE + PAD, y: o.y };
    expect(diskCounts(past, [f.state.hazards[0]!.shape], FROM_DAMAGE, [], [], FROM_SOLID)).toBe(true);
    expect(past.y).toBeLessThan(o.y + BODY + PAD + PAD / TWO - FROM_SOLID);
    expect(wayOut(f.state, f.ctx, [])).toBeNull();
  });
});

describe('a point that a shape comes to hurt is followed no more', () => {
  it('under a pool he cannot ride out of before it hurts there is no way out, though the pool ends and clear ground is left where he stood while another shape still stands', () => {
    const f = bed();
    const o = at(f);
    const pool: Laid = laid(f, { kind: 'circle', x: o.x, y: o.y, r: longOf(f) }, N);
    // Another shape far off ends later: the probe runs on past the pool's end.
    const later: Laid = laid(f, { kind: 'circle', x: o.x, y: o.y + longOf(f) * TWO, r: HURT }, N, N + N + N);
    expect(strideOf(f) * N).toBeLessThan(longOf(f));
    // Once the pool has ended his own place is a clear disk.
    expect(diskCounts(o, [later.shape], FROM_DAMAGE, [], [], FROM_SOLID)).toBe(true);
    expect(wayOut(f.state, f.ctx, [pool, later])).toBeNull();
    // The twin: a pool he rides out of in time has a way out.
    const small: Laid = laid(f, { kind: 'circle', x: o.x, y: o.y, r: strideOf(f) * TWO }, N);
    expect(wayOut(f.state, f.ctx, [small, later])).not.toBeNull();
  });
});

describe('a change in the very next step is not passed over', () => {
  /** Four boxes that hurt, closed about him: he stands unhurt in the pocket and no ride of a stride is free. */
  function pocket(f: Fixture, fromSteps: number, toSteps: number): Laid[] {
    const o = at(f);
    const inner = HURT + PAD + strideOf(f) / N;
    const half = HURT / TWO;
    const off = inner + half;
    const reach = off + half;
    return [
      laid(f, shapeBox(o.x + off, o.y - reach, o.x + off, o.y + reach, half), fromSteps, toSteps),
      laid(f, shapeBox(o.x - off, o.y - reach, o.x - off, o.y + reach, half), fromSteps, toSteps),
      laid(f, shapeBox(o.x - reach, o.y + off, o.x + reach, o.y + off, half), fromSteps, toSteps),
      laid(f, shapeBox(o.x - reach, o.y - off, o.x + reach, o.y - off, half), fromSteps, toSteps),
    ];
  }

  it('walls of hurt that end two steps on leave a way out after them, while a far shape still stands', () => {
    const f = bed();
    const o = at(f);
    const walls = pocket(f, 0, TWO);
    const far: Laid = laid(f, { kind: 'circle', x: o.x, y: o.y + longOf(f) * TWO, r: HURT }, 0, N);
    // Alone, the walls leave no way out: nothing counts at or past the latest end.
    expect(wayOut(f.state, f.ctx, walls)).toBeNull();
    const out = wayOut(f.state, f.ctx, [...walls, far]);
    expect(out).not.toBeNull();
    expect(out!.still).toBe(false);
    expect(out!.at).toBeGreaterThan(walls[0]!.to);
    expect(out!.at).toBeLessThan(far.to);
  });

  it('a shape that hurts him for one tick of the very next step, where he stands walled in, leaves no way out', () => {
    const f = bed();
    const o = at(f);
    const walls = pocket(f, 0, N / TWO);
    const far: Laid = laid(f, { kind: 'circle', x: o.x, y: o.y + longOf(f) * TWO, r: HURT }, 0, N + N);
    // The twin: without the one tick he waits the walls out and rides to a disk.
    expect(wayOut(f.state, f.ctx, [...walls, far])).not.toBeNull();
    const from = now(f) + STEP * TWO;
    const blink: Laid = { shape: { kind: 'circle', x: o.x, y: o.y, r: HURT }, from, to: from + 1 };
    expect(wayOut(f.state, f.ctx, [...walls, far, blink])).toBeNull();
  });
});

describe('the squares are kept two ways, and both give one answer', () => {
  it('a hazard far off that never ends (a reach too wide for the table of squares) changes no answer, with a way out and with none', () => {
    for (const tight of [false, true]) {
      const ask = (endless: boolean): ReturnType<typeof wayOut> => {
        const f = bed();
        const o = at(f);
        const long = longOf(f);
        const half = strideOf(f) * TWO;
        // A lane along y over him, to ride out of; in the tight twin a wall of solids along each edge.
        if (tight) for (const side of [-1, 1]) solid(f, solidCapsule(o.x + side * (half + PAD), o.y, long + long, PAD + PAD, QUARTER));
        if (endless) hazard(f, { kind: 'circle', x: o.x + long * TWO * TWO, y: o.y, r: HURT }, 'Hit');
        return wayOut(f.state, f.ctx, [laid(f, shapeBox(o.x, o.y - long, o.x, o.y + long, half), N)]);
      };
      const plain = ask(false);
      expect(plain === null).toBe(tight);
      expect(ask(true)).toEqual(plain);
    }
  });
});

describe('a pure function, and its teller', () => {
  it('an asking writes nothing, tells no event and draws no random number, with a way out and with none', () => {
    for (const tight of [false, true]) {
      const f = bed();
      const lanes: Laid[] = [];
      put(f, 'shape', -1, FROM_DAMAGE - (tight ? PAD : 0), lanes);
      put(f, 'shape', 1, FROM_DAMAGE - (tight ? PAD : 0), lanes);
      patch(f, { kind: 'circle', x: at(f).x, y: at(f).y + longOf(f), r: HURT });
      const before = hashState(f.state);
      f.ctx.takeEvents();
      const out = wayOut(f.state, f.ctx, lanes);
      expect(out === null).toBe(tight);
      expect(hashState(f.state)).toBe(before);
      expect(f.ctx.takeEvents()).toEqual([]);
      expect(wayOut(f.state, f.ctx, lanes)).toEqual(out);
    }
  });

  it('the rider\'s object carries the two for a hand that reads them through ctx.modules', () => {
    expect(rider.wayOut).toBe(wayOut);
    expect(rider.tellWayOut).toBe(tellWayOut);
    // The contract's own words, and the contract's two lines of a rider (Contract 3A5).
    expect(WAY_OUT_OUTCOMES).toBe(CONTRACT_OUTCOMES);
    const viaContract: RiderModule = rider;
    expect(viaContract.wayOut).toBe(wayOut);
    expect(viaContract.tellWayOut).toBe(tellWayOut);
  });

  it('tellWayOut counts each outcome into the rider\'s own bag, and wayOutCounts reads it; nothing is there until the first tell', () => {
    const f = bed();
    const none = wayOutCounts(f.state);
    for (const o of WAY_OUT_OUTCOMES) expect(none[o]).toBe(0);
    expect(Object.keys(none).sort()).toEqual([...WAY_OUT_OUTCOMES].sort());
    expect('wayOut' in f.state.rider.own).toBe(false);
    const before = hashState(f.state);
    WAY_OUT_OUTCOMES.forEach((o, i) => {
      for (let n = 0; n <= i; n++) tellWayOut(f.state, o);
    });
    const told = wayOutCounts(f.state);
    WAY_OUT_OUTCOMES.forEach((o, i) => expect(told[o], o).toBe(i + 1));
    // The record is the state's: a save holds it.
    expect(hashState(f.state)).not.toBe(before);
    expect(JSON.parse(JSON.stringify(f.state.rider.own))['wayOut']).toEqual(told);
  });
});
