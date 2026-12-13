// The walls' clip, read by the rider (the elites' line and the lead's order of Dec 3, 2026, 5:31 PM MT:
// "step 10 and the way-out read it by the contract's firstHit with radius 0 from the shape's centre to the
// rider's ground pivot against solids of class 'wall' alone; red tests first (a rider behind a wall inside a
// clipped disk: not hurt, no danger to the way out; behind a pillar: hurt; no key: as before)").
// game-plan/ENEMIES-elites.md l.20: "danger marks and projectiles clip strictly at solid boundary walls ...
// never at field pillars"; l.188, l.390, l.479. The key and its one reading are the contract's
// (`Hazard.clip`, clippedAt, clipCuts: src/sim/contract/clip.ts).
// No number of the game is typed: every length is a setting or reckoned from settings and his mount's
// speed; a time is so many steps of the probe.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { SOLID_STOPS, clipStrays, clippedAt, hashState, makeFixture, solidsOf, stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, Fixture, Hazard, HazardClip, Solid, SolidClass, Vec } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { probeBearings, probeStepS, wayOut } from '../../../src/sim/rider/way-out';
import { hazard } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const BODY = settingNumber('rider_body_radius_L');
const CLEAR = settingNumber('way_out_clear_L');
const STEP = ticksOf(probeStepS());
const N = probeBearings().length;
/** From the shape's centre to him: far enough that the wall between the two stands clear of every width of his. */
const FAR = (TWO + TWO) * CLEAR;
/** Every class of a solid that cuts no clipped mark (the contract's SOLID_STOPS: a wall cuts it, and a gate as the wall); tsc holds the list whole. */
const OTHERS = (Object.keys({ small: true, medium: true, long: true, wall: true, pillar: true, gate: true, barrier: true } satisfies Record<SolidClass, true>) as SolidClass[]).filter((c) => !SOLID_STOPS[c].clips);

/** A rider at tick 1 on open ground, with the field's stub (the solids are the state's list). */
function bed(): Fixture {
  const f = makeFixture({ modules: { rider } });
  f.state.clock.tick = 1;
  return f;
}
const now = (f: Fixture): number => f.state.clock.tick;
const strideOf = (f: Fixture): number => f.state.build.derived.mountSpeed * stepSeconds() * STEP;
/** A length no ride of a test comes to the end of. */
const longOf = (f: Fixture): number => strideOf(f) * N * TWO;
/** A thin bar that stands across the x axis at a place: its middle, and its half length up and down. */
function bar(f: Fixture, cls: SolidClass, x: number, y: number, half: number): Solid {
  const list = (f.state.field.solids ??= []);
  const s: Solid = { id: list.length, class: cls, shape: { kind: 'capsule', x, y, hx: 0, hy: half, r: BODY / (TWO + TWO) } };
  list.push(s);
  return s;
}
const hitsOf = (f: Fixture): number => {
  f.ctx.takeEvents();
  rider.takeHits(f.state, f.ctx);
  return f.ctx.takeEvents().filter((e) => e.type === 'riderHit').length;
};

type Shadow = 'wall' | 'aside' | 'none' | SolidClass;
/**
 * He stands FAR to the right of a shape's centre, in the shape; a bar stands across the line between the two,
 * at its middle ('aside': the same wall, moved up out of the line; 'none': no solid at all).
 */
function behind(shadow: Shadow, clip: HazardClip | undefined, phase: Hazard['phase'], shapeOf?: (c: Vec, f: Fixture) => AnyShape): { f: Fixture; h: Hazard; o: Vec } {
  const f = bed();
  const o = { x: f.state.rider.pos.x, y: f.state.rider.pos.y };
  const c = { x: o.x - FAR, y: o.y };
  if (shadow !== 'none') bar(f, shadow === 'aside' ? 'wall' : shadow, c.x + FAR / TWO, shadow === 'aside' ? c.y + (TWO + TWO) * CLEAR : c.y, CLEAR);
  const shape: AnyShape = shapeOf ? shapeOf(c, f) : { kind: 'circle', x: c.x, y: c.y, r: FAR + longOf(f) };
  const h = hazard(f, shape, 'Hit', { phase, liveAt: phase === 'live' ? now(f) : now(f) + STEP * TWO, endAt: now(f) + STEP * (TWO + 1) });
  if (clip !== undefined) h.clip = clip;
  return { f, h, o };
}
const ring = (c: Vec): AnyShape => ({ kind: 'ring', x: c.x, y: c.y, rInner: FAR - CLEAR, rOuter: FAR + CLEAR });
const sector = (c: Vec): AnyShape => ({ kind: 'sector', x: c.x, y: c.y, rInner: 0, rOuter: FAR + CLEAR, dir: Math.atan2(0, 1), halfAngle: Math.PI / (TWO + TWO) });
const lane = (c: Vec): AnyShape => ({ kind: 'capsule', x0: c.x, y0: c.y, x1: c.x + FAR, y1: c.y, r: BODY });
/**
 * A wedge that opens toward him from the centre, half the plane wide and too long to ride out of; with an
 * inner radius, the wall of `behind` stands in its hole, nearer the origin than the wedge begins.
 */
const wedge = (hole: boolean) => (c: Vec, f: Fixture): AnyShape => ({ kind: 'sector', x: c.x, y: c.y, rInner: hole ? FAR - CLEAR : 0, rOuter: FAR + longOf(f), dir: Math.atan2(0, 1), halfAngle: Math.PI / TWO });

describe('step 10 reads the walls\' clip', () => {
  it('behind a wall, inside a clipped disk or on a clipped ring, he is not hurt', () => {
    for (const shapeOf of [undefined, ring]) {
      const { f, h } = behind('wall', 'walls', 'live', shapeOf);
      expect(clipStrays(h)).toBe(false);
      expect(clippedAt(f.state, h, f.state.rider.pos.x, f.state.rider.pos.y)).toBe(true);
      expect(hitsOf(f)).toBe(0);
      // It is not spent by the tick it did not land in: the wall gone, it lands.
      expect(h.phase).toBe('live');
      f.state.field.solids = [];
      expect(hitsOf(f)).toBe(1);
    }
  });
  it('no key: as before, he is hurt through the wall', () => {
    for (const shapeOf of [undefined, ring]) expect(hitsOf(behind('wall', undefined, 'live', shapeOf).f)).toBe(1);
  });
  it('behind a pillar, or a solid of any class that is no wall, he is hurt', () => {
    for (const cls of OTHERS) expect(hitsOf(behind(cls, 'walls', 'live').f), cls).toBe(1);
  });
  it('a wall that does not stand across the line from the centre to his pivot cuts nothing; nor does no wall', () => {
    expect(hitsOf(behind('aside', 'walls', 'live').f)).toBe(1);
    expect(hitsOf(behind('none', 'walls', 'live').f)).toBe(1);
  });
  it('the key on a shape the contract names no centre for (its guard clipStrays says which) cuts nothing: he is hurt as with no key', () => {
    // The contract's one reading says which shapes have a centre (a circle and a ring at e7256452, a sector
    // too from 90b093df; a capsule and a box none): the rider asks it and adds none.
    let strays = 0;
    for (const shapeOf of [sector, lane]) {
      const { f, h } = behind('wall', 'walls', 'live', shapeOf);
      expect(hitsOf(f)).toBe(clipStrays(h) ? 1 : 0);
      if (clipStrays(h)) strays += 1;
    }
    expect(strays).toBeGreaterThan(0);
  });
});

/**
 * He stands in the disk beside the wall's shadow, a short ride above its edge: the line from the centre to
 * him passes over the wall's end. The disk reaches farther than he rides in the whole tell.
 */
function beside(cls: SolidClass, clip: HazardClip | undefined): { f: Fixture; h: Hazard } {
  const f = bed();
  const o = { x: f.state.rider.pos.x, y: f.state.rider.pos.y };
  // The wall is no taller than the line is long, so the line to him passes its end by a good share of `over`.
  const half = CLEAR * TWO;
  const over = BODY + strideOf(f);
  // The wall stands at the middle of the line's x, so its shadow at his x is twice as tall as it is.
  const c = { x: o.x - FAR, y: o.y - (half + half + over) };
  bar(f, cls, c.x + FAR / TWO, c.y, half);
  const reach = Math.hypot(o.x - c.x, o.y - c.y) + longOf(f) * TWO;
  const h = hazard(f, { kind: 'circle', x: c.x, y: c.y, r: reach }, 'Hit', { phase: 'tell', liveAt: now(f) + STEP * N, endAt: now(f) + STEP * (N + 1) });
  if (clip !== undefined) h.clip = clip;
  return { f, h };
}

// The manager's BUILD-36A of Dec 3, 2026, 6:07 PM MT, by the lead's mail of 6:12 PM MT: "the Chime Caller's
// Bell-Arc (ENEMIES-elites.md l.538 to l.543) is cut at a wall FROM THE PLANTED STAFF's place (l.541), one
// point for the whole tell and the pulse (l.542); the veteran's second pulse, the 120-degree wedge (l.536),
// from the same staff: so the reader takes a sector too, cut from the sector's own origin".
describe('a clipped sector is cut from the sector\'s own origin', () => {
  it('step 10: behind a wall he is not hurt, be the wall in the wedge or in its hole nearer the origin; the wall gone, it lands', () => {
    for (const hole of [false, true]) {
      const { f, h } = behind('wall', 'walls', 'live', wedge(hole));
      expect(clipStrays(h), String(hole)).toBe(false);
      expect(hitsOf(f), String(hole)).toBe(0);
      expect(h.phase).toBe('live');
      f.state.field.solids = [];
      expect(hitsOf(f), String(hole)).toBe(1);
    }
  });
  it('step 10: with no key, behind a pillar or any solid that is no wall, behind a wall out of the line, behind nothing: he is hurt', () => {
    for (const hole of [false, true]) {
      expect(hitsOf(behind('wall', undefined, 'live', wedge(hole)).f)).toBe(1);
      for (const shadow of [...OTHERS, 'aside', 'none'] as Shadow[]) expect(hitsOf(behind(shadow, 'walls', 'live', wedge(hole)).f), shadow).toBe(1);
    }
  });
  it('the way out: behind a wall the clipped wedge is no danger, he need not move; with no key or a pillar there is no way out', () => {
    for (const hole of [false, true]) {
      const { f, o } = behind('wall', 'walls', 'tell', wedge(hole));
      const before = hashState(f.state);
      expect(wayOut(f.state, f.ctx, []), String(hole)).toEqual({ place: o, at: now(f), still: true });
      expect(hashState(f.state)).toBe(before);
      const bare = behind('wall', undefined, 'tell', wedge(hole)).f;
      expect(wayOut(bare.state, bare.ctx, []), String(hole)).toBeNull();
      for (const shadow of ['pillar', 'aside', 'none'] as Shadow[]) {
        const g = behind(shadow, 'walls', 'tell', wedge(hole)).f;
        expect(wayOut(g.state, g.ctx, []), shadow).toBeNull();
      }
    }
  });
});

describe('the way out reads the walls\' clip', () => {
  it('behind a wall, inside a clipped disk he cannot ride out of: it is no danger, he need not move', () => {
    const { f, o } = behind('wall', 'walls', 'tell');
    const before = hashState(f.state);
    expect(wayOut(f.state, f.ctx, [])).toEqual({ place: o, at: now(f), still: true });
    expect(hashState(f.state)).toBe(before);
  });
  it('no key: as before, there is no way out of it', () => {
    const { f } = behind('wall', undefined, 'tell');
    expect(wayOut(f.state, f.ctx, [])).toBeNull();
  });
  it('behind a pillar or any solid that is no wall, behind a wall out of the line, behind nothing: no way out', () => {
    for (const shadow of [...OTHERS, 'aside', 'none'] as Shadow[]) {
      const { f } = behind(shadow, 'walls', 'tell');
      expect(wayOut(f.state, f.ctx, []), shadow).toBeNull();
    }
  });
  it('a shape a hand would lay carries no key (the contract\'s LaidShape): it counts whole, behind a wall too', () => {
    const { f, h } = behind('wall', 'walls', 'tell');
    f.state.hazards.length = 0;
    expect(wayOut(f.state, f.ctx, [{ shape: h.shape, from: h.liveAt, to: h.endAt }])).toBeNull();
  });

  /**
   * He stands behind the wall in a clipped disk that hurts from now to the end, pinned for two steps by a
   * ring a hand would lay about him: he must stand unhurt in the disk, then ride in it, to come to a disk.
   */
  function pinned(shadow: Shadow, clip: HazardClip | undefined): { f: Fixture; out: ReturnType<typeof wayOut>; free: number } {
    const { f, o } = behind(shadow, clip, 'live');
    f.state.hazards[0]!.endAt = now(f) + STEP * N;
    // Wider than his hurt circle with its pad, so he stands in it unhurt; narrower than a disk's pivot may lie to it.
    const least = settingNumber('rider_hurt_radius_L') + settingNumber('ClearancePad');
    const most = (settingNumber('EscapeGap') - CLEAR) / TWO;
    expect(least).toBeLessThan(most);
    const free = now(f) + STEP * (TWO + 1);
    const pin = { shape: { kind: 'ring', x: o.x, y: o.y, rInner: (least + most) / TWO, rOuter: longOf(f) } as AnyShape, from: now(f) + 1, to: free };
    return { f, out: wayOut(f.state, f.ctx, [pin]), free };
  }
  it('he stands and then rides behind the wall while the clipped disk hurts: a way out once the ring about him ends', () => {
    const { out, free } = pinned('wall', 'walls');
    expect(out).not.toBeNull();
    expect(out!.still).toBe(false);
    expect(out!.at).toBeGreaterThanOrEqual(free);
  });
  it('the same with no key, with a pillar for the wall, with the wall out of the line: no way out', () => {
    expect(pinned('wall', undefined).out).toBeNull();
    expect(pinned('pillar', 'walls').out).toBeNull();
    expect(pinned('aside', 'walls').out).toBeNull();
  });

  it('beside the wall\'s shadow, in the clipped disk: his way out is a ride into the shadow, to a place the wall cuts off', () => {
    const { f, h } = beside('wall', 'walls');
    expect(clippedAt(f.state, h, f.state.rider.pos.x, f.state.rider.pos.y)).toBe(false);
    const before = hashState(f.state);
    const out = wayOut(f.state, f.ctx, []);
    expect(hashState(f.state)).toBe(before);
    expect(out).not.toBeNull();
    expect(out!.still).toBe(false);
    expect(out!.at).toBeGreaterThan(now(f));
    expect(clippedAt(f.state, h, out!.place.x, out!.place.y)).toBe(true);
  });
  it('the same ground with no key, or with a pillar for the wall: no way out', () => {
    const bare = beside('wall', undefined);
    expect(wayOut(bare.f.state, bare.f.ctx, [])).toBeNull();
    const pillar = beside('pillar', 'walls');
    expect(wayOut(pillar.f.state, pillar.f.ctx, [])).toBeNull();
  });
});

// The cost (OWED O447, "the cost of a call measured again"; Dec 3, 2026, 8:35 PM MT, MEASURED on 129feddc:
// a clipped disk that floods all ground cost 0.3 to 1.8 ms a call where the same disk with no key cost
// 0.002 ms, since a shape a wall may shorten is spared the two prunings of the probe). A clipped shape no
// wall can cut at any place he can come to before the latest end counts whole: it is read as the same
// shape with no key. What a test can see of it: the probe that is not ridden asks the field for its
// solids once, and one that rides out asks again (before the cut each of the three below read 2 for 1).
// That a wall within his reach still cuts is asked above: the ride into the shadow, and the pinned rides.
describe('a clipped shape no wall can cut within his reach counts whole: it is read as with no key, and the probe is spared', () => {
  /** The asking, and how often it asked the field for its solids. */
  function asked(f: Fixture): { out: ReturnType<typeof wayOut>; calls: number } {
    let calls = 0;
    // The watch is taken off where it was laid (row O3282 of the keeper's list): a fixture's field is the
    // one module every fixture of the run holds, and a watch left on it would answer, and count, for
    // whatever asks next. The field is left as it was found: its own `solidsNear`, or none.
    const field = f.ctx.modules.field;
    const had = Object.hasOwn(field, 'solidsNear');
    const own = field.solidsNear;
    field.solidsNear = (state) => {
      calls += 1;
      return [...solidsOf(state)];
    };
    try {
      return { out: wayOut(f.state, f.ctx, []), calls };
    } finally {
      if (had) field.solidsNear = own;
      else delete field.solidsNear;
    }
  }
  /** The disk of `behind` floods all ground: with no key the probe is not ridden. That is the measure. */
  const bare = (shadow: Shadow): number => {
    const got = asked(behind(shadow, undefined, 'tell').f);
    expect(got.out).toBeNull();
    return got.calls;
  };
  it('on a field with no wall, or with solids that are no walls: no way out, and the field is asked as often as with no key', () => {
    for (const shadow of ['none', ...OTHERS] as Shadow[]) {
      const got = asked(behind(shadow, 'walls', 'tell').f);
      expect(got.out, shadow).toBeNull();
      expect(got.calls, shadow).toBe(bare(shadow));
    }
  });
  it('with a wall farther from him and from the line to the centre than he can ride before the latest end: the same', () => {
    const got = asked(behind('aside', 'walls', 'tell').f);
    expect(got.out).toBeNull();
    expect(got.calls).toBe(bare('aside'));
  });
  it('the key on a shape the contract names no centre for, behind a wall: the same', () => {
    const made = behind('wall', 'walls', 'tell', (c, f) => ({ kind: 'capsule', x0: c.x, y0: c.y, x1: c.x + FAR, y1: c.y, r: FAR + longOf(f) }));
    expect(clipStrays(made.h)).toBe(true);
    const got = asked(made.f);
    expect(got.out).toBeNull();
    const plain = behind('wall', undefined, 'tell', (c, f) => ({ kind: 'capsule', x0: c.x, y0: c.y, x1: c.x + FAR, y1: c.y, r: FAR + longOf(f) }));
    expect(got.calls).toBe(asked(plain.f).calls);
  });
});
