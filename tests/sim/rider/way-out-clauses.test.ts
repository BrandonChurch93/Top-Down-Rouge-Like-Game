// B WAY OUT, THE CLAUSES NO TEST HELD (OWED O2269, the sweep's batch Y: 104 exact changes laid over
// src/sim/rider/way-out.ts one at a time, each put back; 34 of them left every test of the rider green).
// Each test here holds one clause of "Keep a way out" (game-plan/ENEMIES-behaviours.md l.39; LR471 (1),
// game-plan/LEAD-RULINGS.md l.594) that such a change broke unseen, and was seen red on that change.
// No expected number is typed: every size is a setting or is reckoned from settings; a time is so many
// steps of the probe; an answer is held against the same asking on other ground.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { RIDER_PASSING, makeFixture, shapeBox, solidCapsule, solidCircle, stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, Barrier, BossFight, Fixture, Hazard, Shape, Solid, Vec } from '../../../src/sim/contract/index';
import { shapeTouchesRider } from '../../../src/sim/rider/geometry';
import { rider } from '../../../src/sim/rider/index';
import { closerParts, diskCounts, probeBearings, probeStepS, wayOut } from '../../../src/sim/rider/way-out';
import type { Laid } from '../../../src/sim/rider/way-out';
import { ROOT, body, hazard } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const PAD = settingNumber('ClearancePad');
const BODY = settingNumber('rider_body_radius_L');
const HURT = settingNumber('rider_hurt_radius_L');
const GAP = settingNumber('EscapeGap');
const CLEAR = settingNumber('way_out_clear_L');
const FROM_DAMAGE = GAP / TWO;
const FROM_SOLID = CLEAR / TWO;
const BRIAR = settingNumber('BriarSpeedShare');
const HELD = settingNumber('rider_heavy_block_mult');
/** The ticks of one step of the probe, and its bearings. */
const STEP = ticksOf(probeStepS());
const WAYS = probeBearings();
const N = WAYS.length;
const QUARTER = Math.PI / TWO;
/** The width of the arithmetic, as the function has it. */
const HAIR = Math.sqrt(Number.EPSILON);
/** A tick no asking comes to. */
const NEVER = Number.MAX_SAFE_INTEGER;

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
/** A mount whose one step of the probe is so long (the mount's speed is the build's own, read by the probe). */
function stride(f: Fixture, long: number): void {
  f.state.build.derived.mountSpeed = long / (stepSeconds() * STEP);
}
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
const circle = (x: number, y: number, r: number): Shape => ({ kind: 'circle', x, y, r });
/** A shape far off, so that an asking has something to get out of and nothing near. */
const farOff = (f: Fixture): Laid => laid(f, circle(at(f).x, at(f).y + longOf(f) * TWO, HURT), N);
/**
 * A straight wall of solid along y, its face `face` to the side of his pivot (`side` -1: to his left; 1: to
 * his right), from far under him up to `top` over him (its round end included).
 */
function wall(f: Fixture, side: 1 | -1, face: number, top: number): void {
  const o = at(f);
  const low = o.y - longOf(f) * TWO;
  solid(f, solidCapsule(o.x + side * (face + PAD), (low + o.y + top) / TWO, o.y + top - low, PAD + PAD, QUARTER));
}
/** How near his body with its pad stands to each wall of a lane he can ride along, and no nearer: too narrow for a clear disk. */
const SLACK = PAD / TWO / TWO;
const LANE = BODY + PAD + SLACK;

describe('the ground of these tests', () => {
  it('a lane his padded body rides along holds no clear disk, and no bearing but the two along it stays in it for a stride', () => {
    expect(LANE).toBeGreaterThan(BODY + PAD);
    expect(LANE).toBeLessThan(FROM_SOLID);
    // The bearing next to the lane's own leaves the slack within the pad's own width along it.
    const turn = WAYS[1]!;
    expect((SLACK * turn.x) / turn.y).toBeLessThan(PAD);
  });
});

describe('diskCounts: the disk\'s centre keeps EscapeGap / 2 from every damage shape and way_out_clear_L / 2 from every solid (LR471 (1), point 1)', () => {
  const p: Vec = { x: GAP, y: CLEAR };

  it('the ruling\'s words are as this file reads them, its two distances the data\'s', () => {
    const ruling = readFileSync(join(ROOT, 'game-plan', 'LEAD-RULINGS.md'), 'utf8').split('\n').find((l) => l.startsWith('| LR471 |'))!;
    expect(ruling).toContain(`the disk's centre is ${FROM_DAMAGE} L or more from every damage shape and ${FROM_SOLID} L or more from every solid`);
  });
  /** A circle whose edge lies `gap` from the place, to its right. */
  const beside = (gap: number, r = HURT): Shape => circle(p.x + gap + r, p.y, r);

  it('a damage shape nearer than EscapeGap / 2 to the middle: the disk does not count; one farther does', () => {
    expect(diskCounts(p, [beside(FROM_DAMAGE - PAD)], FROM_DAMAGE, [], [], FROM_SOLID)).toBe(false);
    expect(diskCounts(p, [beside(FROM_DAMAGE + PAD)], FROM_DAMAGE, [], [], FROM_SOLID)).toBe(true);
    // Among several the nearest decides.
    expect(diskCounts(p, [beside(FROM_DAMAGE + PAD), beside(FROM_DAMAGE - PAD)], FROM_DAMAGE, [], [], FROM_SOLID)).toBe(false);
  });

  it('a slow patch nearer than way_out_clear_L / 2: the disk does not count ("a slow patch counts as a solid" for the widths); one farther does, where a damage shape as near would not', () => {
    expect(diskCounts(p, [], FROM_DAMAGE, [], [beside(FROM_SOLID - PAD)], FROM_SOLID)).toBe(false);
    expect(diskCounts(p, [], FROM_DAMAGE, [], [beside(FROM_SOLID + PAD)], FROM_SOLID)).toBe(true);
    expect(FROM_SOLID + PAD).toBeLessThan(FROM_DAMAGE);
    expect(diskCounts(p, [beside(FROM_SOLID + PAD)], FROM_DAMAGE, [], [], FROM_SOLID)).toBe(false);
  });

  it('a solid nearer than way_out_clear_L / 2: the disk does not count; one farther does', () => {
    const pillar = (gap: number): Solid => ({ id: 0, class: 'small', shape: solidCircle(p.x + gap + BODY, p.y, BODY) });
    expect(diskCounts(p, [], FROM_DAMAGE, [pillar(FROM_SOLID - PAD)], [], FROM_SOLID)).toBe(false);
    expect(diskCounts(p, [], FROM_DAMAGE, [pillar(FROM_SOLID + PAD)], [], FROM_SOLID)).toBe(true);
  });

  it('"or more": the middle between two damage shapes laid EscapeGap apart counts, whatever the last digit of the sum', () => {
    const bad: string[] = [];
    let asked = 0;
    for (const r of [HURT, BODY, PAD, CLEAR, GAP, FROM_SOLID]) {
      for (let i = 0; i <= N; i++) {
        const q = { x: p.x + i * r, y: p.y - i * PAD };
        const pair = [circle(q.x - FROM_DAMAGE - r, q.y, r), circle(q.x + FROM_DAMAGE + r, q.y, r)];
        if (!diskCounts(q, pair, FROM_DAMAGE, [], [], FROM_SOLID)) bad.push(`radius ${r} at (${q.x}, ${q.y})`);
        asked += 1;
      }
    }
    expect(asked).toBeGreaterThan(N);
    expect(bad.join('\n')).toBe('');
  });
});

describe('what is a solid to the probe', () => {
  it('the ring of a boss that is dead is no wall (the wall "holds while the fight\'s stage is not dead", src/sim/rider/index.ts, holdInRing): he rides out of the pool as from a ring not locked', () => {
    const ask = (stage: BossFight['stage'], locked: boolean): ReturnType<typeof wayOut> => {
      const f = bed();
      const o = at(f);
      const r = strideOf(f) * (TWO + 1);
      f.state.boss = { fight: 0, last: false, card: 'test-card', enemyId: -1, stage, warningUntil: 0, ring: { x: o.x, y: o.y, r, locked }, open: false, openUntil: 0, own: {} };
      return wayOut(f.state, f.ctx, [laid(f, circle(o.x, o.y, r), N)]);
    };
    expect(ask('fight', true)).toBeNull();
    expect(ask('dead', true)).not.toBeNull();
    expect(ask('dead', true)).toEqual(ask('fight', false));
  });

  it('a barrier he still passes is no solid to the probe, as it is none to his step (Barrier.passing holds RIDER_PASSING): he rides out of it as from open ground; the same barrier not passed holds him', () => {
    const ask = (raised: boolean, passing: boolean): ReturnType<typeof wayOut> => {
      const f = bed();
      const o = at(f);
      if (raised) {
        const barrier: Barrier = { id: 0, class: 'barrier', shape: solidCapsule(o.x, o.y, longOf(f), CLEAR, 0), until: NEVER, owner: 'enemies', passing: passing ? [RIDER_PASSING] : [] };
        f.state.field.barriers = [barrier];
      }
      return wayOut(f.state, f.ctx, [laid(f, circle(o.x, o.y, HURT), N)]);
    };
    expect(ask(false, false)).not.toBeNull();
    expect(ask(true, false)).toBeNull();
    expect(ask(true, true)).toEqual(ask(false, false));
  });
});

describe('"hazard start/end times": what has ended, and what has not begun', () => {
  // He stands beside a wall, his body the pad clear of it and nearer than a disk's middle may lie: an asking
  // with something to get out of answers the disk's middle, off his place; one with nothing answers his place.
  function beside(): { f: Fixture; o: Vec } {
    const f = bed();
    wall(f, 1, BODY + PAD, longOf(f));
    return { f, o: at(f) };
  }
  const here = (f: Fixture): ReturnType<typeof wayOut> => ({ place: at(f), at: now(f), still: true });

  it('the ground: with a shape that will hurt the answer is the disk\'s middle, way_out_clear_L / 2 from the wall; with none it is his own place', () => {
    const { f, o } = beside();
    const out = wayOut(f.state, f.ctx, [farOff(f)])!;
    expect(out.still).toBe(true);
    expect(out.place.x).toBeCloseTo(o.x + BODY + PAD - FROM_SOLID);
    expect(out.place.x).toBeLessThan(o.x - HAIR);
    expect(wayOut(f.state, f.ctx, [])).toEqual(here(f));
  });

  it('a laid shape that ended already is nothing to get out of: the answer is as with nothing laid', () => {
    const { f, o } = beside();
    expect(wayOut(f.state, f.ctx, [{ shape: circle(o.x, o.y, GAP), from: now(f) - STEP, to: now(f) }])).toEqual(here(f));
  });

  it('a laid shape of no length (it ends on the tick it would first hurt) is nothing to get out of', () => {
    const { f, o } = beside();
    expect(wayOut(f.state, f.ctx, [{ shape: circle(o.x, o.y, GAP), from: now(f) + STEP, to: now(f) + STEP }])).toEqual(here(f));
  });

  it('a hazard of the state that has ended, not yet marked spent, is nothing to get out of', () => {
    const { f, o } = beside();
    hazard(f, circle(o.x, o.y, GAP), 'Hit', { endAt: now(f) });
    expect(wayOut(f.state, f.ctx, [])).toEqual(here(f));
  });

  it('a hazard in its tell hurts from the tick it is live and no sooner: he rides out of a pool that is warned as out of the same pool laid by a hand', () => {
    const pool = (f: Fixture): Shape => circle(at(f).x, at(f).y, strideOf(f) * TWO);
    const warned = bed();
    hazard(warned, pool(warned), 'Hit', { phase: 'tell', liveAt: now(warned) + STEP * N, endAt: now(warned) + STEP * (N + N) });
    const asLaid = bed();
    const out = wayOut(asLaid.state, asLaid.ctx, [laid(asLaid, pool(asLaid), N, N + N)]);
    expect(out).not.toBeNull();
    expect(out!.still).toBe(false);
    expect(wayOut(warned.state, warned.ctx, [])).toEqual(out);
    // The same pool live at the asking: he is in it, and there is no way out.
    const live = bed();
    hazard(live, pool(live), 'Hit', { endAt: now(live) + STEP * (N + N) });
    expect(wayOut(live.state, live.ctx, [])).toBeNull();
  });

  // He stands in the hollow of a live ring, too small for a disk and too tight to ride in, by the stride of
  // the first look and by the closer look's; a pool is laid over the hollow, to hurt after the ring has
  // ended (the scene of tests/sim/rider/way-out.test.ts, a little tighter).
  const innerOf = (f: Fixture): number => HURT + PAD + strideOf(f) / closerParts() / TWO;
  function hollow(ringEnds: number, more: (f: Fixture, o: Vec) => void = () => undefined): { f: Fixture; out: ReturnType<typeof wayOut>; inner: number } {
    const f = bed();
    const o = at(f);
    const inner = innerOf(f);
    hazard(f, { kind: 'ring', x: o.x, y: o.y, rInner: inner, rOuter: inner + GAP }, 'Hit', { once: false, endAt: ringEnds });
    more(f, o);
    return { f, out: wayOut(f.state, f.ctx, [laid(f, circle(o.x, o.y, inner), N + N)]), inner };
  }
  /** The tick he comes out by, riding from the tick `from`: his pivot the hurt circle and its pad clear of the pool. */
  const outBy = (f: Fixture, inner: number, from: number): number => from + STEP * Math.ceil((inner + HURT + PAD) / strideOf(f));

  it('a shape\'s last tick of hurt is the tick before its end: a ring that ends one tick into a step hurts nothing in that step, and he rides out in it; one tick later it holds him a step more', () => {
    const start = (): number => now(bed()) + STEP * N;
    const onStep = hollow(start());
    expect(onStep.inner - strideOf(onStep.f) / closerParts()).toBeLessThan(HURT + PAD);
    expect(onStep.out!.at).toBe(outBy(onStep.f, onStep.inner, start()));
    // It ends on the step's first tick: the tick it last hurts is the tick he still stands on.
    const oneIn = hollow(start() + 1);
    expect(oneIn.out).toEqual(onStep.out);
    // It hurts on the step's first tick: he rides from the step after.
    const twoIn = hollow(start() + TWO);
    expect(twoIn.out!.at).toBe(outBy(twoIn.f, twoIn.inner, start() + STEP));
  });

  it('`ClearancePad` on his hurt circle where he stands: a shape that comes to hurt half the pad from his hurt circle while he waits fells his place, and he has no way out; one the pad and half again from it does not', () => {
    const spark = (gap: number) => (f: Fixture, o: Vec): void => {
      hazard(f, circle(o.x + HURT + gap + PAD, o.y, PAD), 'Hit', { phase: 'tell', liveAt: now(f) + STEP, endAt: now(f) + STEP * TWO });
    };
    const near = hollow(now(bed()) + STEP * N, spark(PAD / TWO));
    // The hit rule would not touch him: the shape is clear of his bare hurt circle.
    const o = at(near.f);
    expect(shapeTouchesRider(circle(o.x + HURT + PAD / TWO + PAD, o.y, PAD), o, o, HURT)).toBe(false);
    expect(near.out).toBeNull();
    const clear = hollow(now(bed()) + STEP * N, spark(PAD + PAD / TWO));
    expect(clear.out).toEqual(hollow(now(bed()) + STEP * N).out);
  });

  it('`ClearancePad` on his body where he stands, against a solid to be: one that comes to stand half the pad from his body while he waits fells his place; one the pad and half again from it does not', () => {
    const ridged = (gap: number) => (f: Fixture, o: Vec): void => {
      hazard(f, circle(o.x + BODY + gap + PAD, o.y, PAD), 'Hit', { effect: 'solid', phase: 'tell', liveAt: now(f) + STEP, endAt: now(f) + STEP * TWO });
    };
    expect(hollow(now(bed()) + STEP * N, ridged(PAD / TWO)).out).toBeNull();
    const clear = hollow(now(bed()) + STEP * N, ridged(PAD + PAD / TWO));
    expect(clear.out).not.toBeNull();
    expect(clear.out!.at).toBe(hollow(now(bed()) + STEP * N).out!.at);
  });

  it('a wide hazard on its last tick ends before he arrives and closes no floor: he is out one step on, though he could not have ridden out of it before the latest hit', () => {
    const f = bed();
    const o = at(f);
    const wide = longOf(f) * TWO;
    hazard(f, circle(o.x, o.y, wide), 'Hit', { endAt: now(f) + 1 });
    const lanes = [laid(f, circle(o.x, o.y + wide * TWO, HURT), N)];
    // He could not be out of it by the latest end.
    expect(wide).toBeGreaterThan((strideOf(f) * (lanes[0]!.to - now(f))) / STEP);
    const out = wayOut(f.state, f.ctx, lanes)!;
    expect(out).not.toBeNull();
    expect(out.still).toBe(false);
    expect(out.at).toBe(now(f) + STEP);
    expect(far(out.place, o)).toBeCloseTo(strideOf(f));
  });
});

describe('"at the rider\'s actual speed after any crowd yield or Briar Snags slow"', () => {
  // He stands in the middle of a round patch, under a pool as wide laid to hurt later (the scene of
  // tests/sim/rider/way-out.test.ts): the way out lies through the patch.
  function ride(over: (f: Fixture) => Partial<Hazard>, share = BRIAR): { f: Fixture; out: ReturnType<typeof wayOut>; r: number } {
    const f = bed();
    const o = at(f);
    const r = (strideOf(f) * N) / TWO;
    hazard(f, circle(o.x, o.y, r), 'Hit', { effect: 'slow', share, ...over(f) });
    return { f, out: wayOut(f.state, f.ctx, [laid(f, circle(o.x, o.y, r), N + N)]), r };
  }

  it('the ground: through the live patch he comes out later than through one that slows nothing', () => {
    expect(ride(() => ({})).out!.at).toBeGreaterThan(ride(() => ({}), 1).out!.at);
  });

  it('a patch that is warned and not yet live slows nothing: he comes out as through a patch that slows nothing', () => {
    const warned = ride((f) => ({ phase: 'tell', liveAt: now(f) + STEP * N * N }));
    expect(warned.out).toEqual(ride(() => ({}), 1).out);
  });

  it('a patch slows him while it stands and no longer: one that ends after two steps holds him less than one that stands on', () => {
    const short = ride((f) => ({ endAt: now(f) + STEP * TWO }));
    expect(short.out).not.toBeNull();
    expect(short.out!.at).toBeLessThan(ride(() => ({})).out!.at);
    expect(short.out!.at).toBeGreaterThanOrEqual(ride(() => ({}), 1).out!.at);
  });

  it('a patch slows him where his pivot is in it and nowhere else: one beside his ride changes nothing of the answer', () => {
    const ask = (patched: boolean): ReturnType<typeof wayOut> => {
      const f = bed();
      const o = at(f);
      const r = (strideOf(f) * N) / TWO;
      // The patch lies past the pool's far side, EscapeGap off it: no disk on his side of the pool is near it.
      if (patched) hazard(f, circle(o.x - r - GAP - r, o.y, r), 'Hit', { effect: 'slow', share: BRIAR });
      return wayOut(f.state, f.ctx, [laid(f, circle(o.x, o.y, r), N + N)]);
    };
    expect(ask(false)).not.toBeNull();
    expect(ask(true)).toEqual(ask(false));
  });

  it('the Briar slow bears on a bearing a Heavy holds too: with a patch under him and a Heavy ahead he comes out later than with the Heavy alone', () => {
    // The scene of tests/sim/rider/way-out-heavy.test.ts: a pool beside him that the first bearing alone
    // leads out of; a Heavy his circle overlaps stands ahead on it, so he rides it at rider_heavy_block_mult.
    const between = (WAYS[0]!.x * WAYS[1]!.x + WAYS[0]!.y * WAYS[1]!.y + 1) / TWO;
    const steps = (patched: boolean): number => {
      const f = bed();
      const o = at(f);
      const s = strideOf(f);
      const r = s * N;
      const off = HURT + PAD - s * between;
      body(f, o.x + (BODY + BODY) * (1 - 1 / TWO / TWO), o.y, { radius: BODY, hpClass: 'Heavy' });
      // A patch one stride wide about his place alone: every first stride is ridden in it, and the disk past the pool is clear of it.
      if (patched) hazard(f, circle(o.x, o.y, s), 'Hit', { effect: 'slow', share: BRIAR });
      const out = wayOut(f.state, f.ctx, [{ shape: circle(o.x - r - off, o.y, r), from: now(f) + STEP * N, to: now(f) + STEP * (N + N) }]);
      if (out === null) throw new Error('the scene has no way out');
      return (out.at - now(f)) / STEP;
    };
    // His stride into the Heavy is the slide's share of a whole one; in the patch it is that share of the slowed one.
    expect(HELD).toBeLessThan(1);
    expect(BRIAR).toBeLessThan(1);
    expect(steps(true)).toBeGreaterThan(steps(false));
  });

  it('a patch that ends frees his speed for the points that stood: held in his own square by a deep slow, he rides on from the step it ends in', () => {
    // A slow so deep that a stride does not leave the square he stands in (the squares are one stride wide).
    const deep = 1 - BRIAR;
    expect(deep).toBeLessThan(1 / TWO);
    const f = bed();
    const o = at(f);
    const s = strideOf(f);
    hazard(f, circle(o.x, o.y, s * N), 'Hit', { effect: 'slow', share: deep, endAt: now(f) + STEP * TWO });
    const out = wayOut(f.state, f.ctx, [laid(f, circle(o.x, o.y, s), N, N + N)])!;
    expect(out).not.toBeNull();
    // From the step the patch ends in, as many strides as bring his pivot the hurt circle and its pad clear of the pool.
    expect(out.at).toBe(now(f) + STEP * TWO + STEP * Math.ceil((s + HURT + PAD) / s));
  });
});

describe('"Add `ClearancePad` to the rider\'s body circle against solids": the map\'s wall, the leaning knight, the first travel', () => {
  // A live shape stands all about him but for a gate toward +y, as wide as his hurt circle with its pad and
  // half a pad on either hand (the fence of tests/sim/rider/way-out.test.ts).
  function fenced(wallOff: number): ReturnType<typeof wayOut> {
    const f = bed();
    const o = at(f);
    const inner = FROM_DAMAGE - PAD;
    const gate = HURT + PAD + PAD / TWO;
    hazard(f, { kind: 'sector', x: o.x, y: o.y, rInner: inner, rOuter: inner + CLEAR, dir: 0 - QUARTER, halfAngle: Math.PI - Math.asin(gate / inner) }, 'Hit');
    f.state.field.bounds = { x0: null, y0: null, x1: o.x + wallOff, y1: null };
    return wayOut(f.state, f.ctx, []);
  }

  it('the map\'s wall beside the gate\'s line: with his body a quarter of the pad from it no travel through the gate is free, and he has no way out; the pad and half again from it he rides out', () => {
    expect(fenced(BODY + SLACK)).toBeNull();
    const out = fenced(BODY + PAD + PAD / TWO);
    expect(out).not.toBeNull();
    expect(out!.still).toBe(false);
  });

  /**
   * A lane along y between two walls, a pool on his place to get out of, a mount of one long stride.
   * `right`, `left`: how far each wall's face lies from his pivot; `leftTop`, `rightTop`: how far over him
   * each wall ends; `bump`: a knob on the right wall's face at that height, half the pad from the line his
   * body rides (his bare body passes it, his padded body does not); `prop`: a post under him, half the pad
   * from his body (he leans).
   */
  function lane(o: { long: number; right: number; left: number; rightTop: number; leftTop: number; bump?: number; prop?: boolean }): { f: Fixture; out: ReturnType<typeof wayOut> } {
    const f = bed();
    const p = at(f);
    stride(f, o.long);
    wall(f, 1, o.right, o.rightTop);
    wall(f, -1, o.left, o.leftTop);
    if (o.bump !== undefined) solid(f, solidCircle(p.x + BODY + PAD / TWO + PAD, p.y + o.bump, PAD));
    if (o.prop === true) solid(f, solidCircle(p.x, p.y - BODY - PAD / TWO - PAD, PAD));
    return { f, out: wayOut(f.state, f.ctx, [laid(f, circle(p.x, p.y, HURT), TWO, N)]) };
  }

  it('a knight who leans on a wall rides OFF it: a first travel along the wall that ends within the pad of it is no free point, and with no other he has no way out; with the wall the pad clear of that line he is out in the one stride', () => {
    // The left wall ends a little over him; the stride along the lane ends well past it, on open ground but for the right wall.
    const low = BODY + PAD;
    const long = low + CLEAR + CLEAR;
    const leans = lane({ long, right: BODY + PAD / TWO, left: BODY + PAD / TWO, rightTop: long * N, leftTop: low });
    expect(leans.out).toBeNull();
    const clear = lane({ long, right: BODY + PAD + PAD / TWO, left: BODY + PAD / TWO, rightTop: long * N, leftTop: low });
    expect(clear.out).not.toBeNull();
    expect(clear.out!.at).toBe(now(clear.f) + STEP);
  });

  it('a knight who does not lean has no bare-bodied first travel: a knob his padded body meets on the one way out stops it, and he has no way out; with no knob he is out in the one stride', () => {
    const long = (CLEAR + CLEAR) * TWO;
    const top = long - CLEAR;
    const knobbed = lane({ long, right: LANE, left: LANE, rightTop: top, leftTop: top, bump: long / TWO });
    expect(knobbed.out).toBeNull();
    const open = lane({ long, right: LANE, left: LANE, rightTop: top, leftTop: top });
    expect(open.out).not.toBeNull();
    expect(open.out!.at).toBe(now(open.f) + STEP);
  });

  it('the bare-bodied travel is the leaning knight\'s FIRST alone: a knob his padded body meets on his second stride stops it, and he has no way out; with no knob he is out in two', () => {
    const long = (CLEAR + CLEAR) * TWO;
    const top = long + long - CLEAR;
    const knobbed = lane({ long, right: LANE, left: LANE, rightTop: top, leftTop: top, bump: long + long / TWO, prop: true });
    expect(knobbed.out).toBeNull();
    const open = lane({ long, right: LANE, left: LANE, rightTop: top, leftTop: top, prop: true });
    expect(open.out).not.toBeNull();
    expect(open.out!.at).toBe(now(open.f) + STEP + STEP);
  });
});

describe('"checking swept travel against ... hazard start/end times": the hurt circle along the travel', () => {
  it('a stride that would end clear on the far side of a band that hurts is not free: the hurt circle is read along the way, and he has no way out; with no band he is out in the one stride', () => {
    const ask = (banded: boolean): ReturnType<typeof wayOut> => {
      const f = bed();
      const o = at(f);
      const long = (FROM_DAMAGE + FROM_SOLID) * TWO;
      stride(f, long);
      // A band all about him, from a third of the stride to half of it: both ends of every stride are clear of it.
      if (banded) hazard(f, { kind: 'ring', x: o.x, y: o.y, rInner: long / (TWO + 1), rOuter: long / TWO }, 'Hit', { once: false, endAt: now(f) + STEP * N * TWO });
      return wayOut(f.state, f.ctx, [laid(f, circle(o.x, o.y, long / TWO), N)]);
    };
    const open = ask(false);
    expect(open).not.toBeNull();
    expect(open!.at).toBe(now(bed()) + STEP);
    expect(ask(true)).toBeNull();
  });

  it('a shape that hurts on the first tick of a step is read where the travel STARTS: a point it touches then is left by no travel, and with every point touched he has no way out; without it he rides out', () => {
    const ask = (flash: boolean): ReturnType<typeof wayOut> => {
      const f = bed();
      const o = at(f);
      const reach = HURT + PAD;
      const long = reach + PAD;
      stride(f, long);
      const lanes = [laid(f, circle(o.x, o.y, long * (TWO + 1)), N, N + N)];
      // One tick of hurt, the first of the second step, about his place: it touches every point one stride
      // out, and him one tick's ride on from it; it is clear of the next point his hurt circle is read at.
      const parts = Math.ceil(long / reach);
      const r = long + (long / STEP + long / parts) / TWO - reach;
      if (flash) lanes.push({ shape: circle(o.x, o.y, r), from: now(f) + STEP + 1, to: now(f) + STEP + TWO });
      expect(long + long / STEP - r).toBeLessThan(reach);
      expect(long + long / parts - r).toBeGreaterThan(reach);
      return wayOut(f.state, f.ctx, lanes);
    };
    expect(ask(false)).not.toBeNull();
    expect(ask(true)).toBeNull();
  });
});

describe('the clear disk beside a wall: way_out_clear_L / 2 from every solid, and "A solid here is a wall ... a ring wall"', () => {
  const SIDES: readonly { name: string; x: number; y: number }[] = [
    { name: 'x0', x: -1, y: 0 },
    { name: 'x1', x: 1, y: 0 },
    { name: 'y0', x: 0, y: -1 },
    { name: 'y1', x: 0, y: 1 },
  ];
  for (const side of SIDES) {
    it(`the map's wall ${side.name}, his body the pad clear of it: the disk's middle lies way_out_clear_L / 2 from the wall, off his place, and he need not move`, () => {
      const f = bed();
      const o = at(f);
      const off = BODY + PAD;
      f.state.field.bounds = {
        x0: side.x < 0 ? o.x - off : null, x1: side.x > 0 ? o.x + off : null,
        y0: side.y < 0 ? o.y - off : null, y1: side.y > 0 ? o.y + off : null,
      };
      const out = wayOut(f.state, f.ctx, [laid(f, circle(o.x + longOf(f) * TWO, o.y + longOf(f) * TWO, HURT), N)])!;
      expect(out.still).toBe(true);
      expect(out.place.x).toBeCloseTo(o.x + side.x * (off - FROM_SOLID));
      expect(out.place.y).toBeCloseTo(o.y + side.y * (off - FROM_SOLID));
      expect(far(out.place, o)).toBeGreaterThan(HAIR);
    });
  }

  it('a locked ring\'s wall, his body the pad clear of it: the disk\'s middle lies way_out_clear_L / 2 inside the wall, off his place', () => {
    const f = bed();
    const o = at(f);
    const r = longOf(f);
    const middle = { x: o.x - (r - BODY - PAD), y: o.y };
    f.state.boss = { fight: 0, last: false, card: 'test-card', enemyId: -1, stage: 'fight', warningUntil: 0, ring: { x: middle.x, y: middle.y, r, locked: true }, open: false, openUntil: 0, own: {} };
    const out = wayOut(f.state, f.ctx, [laid(f, circle(middle.x, middle.y, HURT), N)])!;
    expect(out.still).toBe(true);
    expect(far(out.place, middle)).toBeCloseTo(r - FROM_SOLID);
    expect(out.place.y).toBeCloseTo(o.y);
    expect(far(out.place, o)).toBeGreaterThan(HAIR);
  });
});

describe('ground a shape held is free ground again when it has ended', () => {
  it('the square of a point that a shape felled is entered again: in a lane whose one way out leads back over the place he stood on when it was hurt, he rides back over it and out', () => {
    const ask = (hurt: boolean): { f: Fixture; out: ReturnType<typeof wayOut>; top: number } => {
      const f = bed();
      const o = at(f);
      const long = CLEAR;
      stride(f, long);
      // The lane ends two strides and a half over him: the third stride up ends past it.
      const top = long * TWO + long / TWO;
      wall(f, 1, LANE, top);
      wall(f, -1, LANE, top);
      const lanes = [laid(f, circle(o.x, o.y + longOf(f) * TWO, HURT), N + N)];
      // For the second step alone a shape hurts the lane from just over the point one stride under him, up
      // past its end: his own place falls, the point under him stands, and no point over him was come to.
      const foot = o.y - long + HURT + PAD + PAD / TWO;
      const shape = shapeBox(o.x, foot, o.x, o.y + top + long, CLEAR);
      if (hurt) {
        lanes.push({ shape, from: now(f) + STEP + 1, to: now(f) + STEP + STEP + 1 });
        expect(shapeTouchesRider(shape, o, o, HURT)).toBe(true);
        const under = { x: o.x, y: o.y - long };
        expect(shapeTouchesRider(shape, under, under, HURT + PAD)).toBe(false);
      }
      return { f, out: wayOut(f.state, f.ctx, lanes), top };
    };
    const open = ask(false);
    expect(open.out).not.toBeNull();
    expect(open.out!.at).toBe(now(open.f) + STEP * (TWO + 1));
    const held = ask(true);
    expect(held.out).not.toBeNull();
    expect(held.out!.still).toBe(false);
    // Out past the lane's end, over him: by way of the place he stood on.
    expect(held.out!.place.y).toBeGreaterThan(at(held.f).y + held.top);
    expect(held.out!.at).toBeGreaterThan(open.out!.at);
  });
});
