// A SLOW PATCH BEHIND A WALL (the lead's row of Dec 6, 2026, 2:41 PM MT, found by the elites builder on
// BRIAR 1: "src/sim/rider/words.ts slowShare reads the whole disk of a snag and no key, so behind a gate the
// rider is slowed by a snag the picture cuts; his pick: slowShare skips a hazard that clippedAt cuts at the
// pivot of the rider"; taken with my yes at 3:19 PM MT, "red first on your line").
// The plan: game-plan/GAME-PLAN-settings.md l.138, "Areas that slow and do not hurt (Briar Snags) are painted
// at the card's size and act when the ground pivot is inside the painted shape"; game-plan/ENEMIES-behaviours.md
// l.540, the snag's circle is "clipped to dry playable floor at lock"; l.542, "acts when the rider's ground
// pivot is inside the painted shape"; l.39, the way out is probed "at the rider's actual speed after any
// crowd yield or Briar Snags slow". The painted shape of a patch that carries the walls' clip is cut at a
// wall (`Hazard.clip`; the contract's one reading, clippedAt and clipCuts: src/sim/contract/clip.ts), so a
// pivot the cut hides the patch from is not inside the painted shape:
//  (1) step 5: behind a wall, his pivot in the whole disk of a clipped patch, he rides at his own speed;
//  (2) no key: as before, slowed through the wall;
//  (3) behind a pillar or any solid that cuts no mark, behind a wall out of the line, behind nothing: slowed;
//  (4) the key on a shape the contract names no centre for cuts nothing: slowed as with no key;
//  (5) nothing is kept: the wall gone, he is slowed from that tick;
//  (6) a patch whose share is no share throws, cut at his pivot or not (words.ts: a fault of the data);
//  (7) the way out, its pace and its widths: behind the wall the clipped patch slows no ride of the probe
//      and bears on no disk, so the way out of a pool laid about him is the one with no patch at all;
//  (8) the way out with no key, with a pillar for the wall: as before; with the wall out of the line he is
//      slowed where he stands and the way out lies in that wall's own shadow.
// No number of the game is typed: every length is a setting or reckoned from settings and his mount's speed.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { SOLID_STOPS, STEER_GRID, clipStrays, clippedAt, hashState, makeFixture, stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { AnyShape, Fixture, Hazard, HazardClip, Solid, SolidClass, Vec } from '../../../src/sim/contract/index';
import { rider } from '../../../src/sim/rider/index';
import { probeBearings, probeStepS, wayOut } from '../../../src/sim/rider/way-out';
import type { Laid } from '../../../src/sim/rider/way-out';
import { hazard } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const BODY = settingNumber('rider_body_radius_L');
const CLEAR = settingNumber('way_out_clear_L');
const SHARE = settingNumber('BriarSpeedShare');
const STEP = ticksOf(probeStepS());
const N = probeBearings().length;
/** From the patch's centre to him: far enough that the wall between the two stands clear of every width of his. */
const FAR = (TWO + TWO) * CLEAR;
/** The ticks of a ride of step 5: half a second, up to his full speed and on. */
const RIDE = ticksOf(1) / TWO;
/** The rounding of a few products of his speed. */
const SMALL = Number.EPSILON * STEER_GRID;
/** Every class of a solid that cuts no clipped mark (the contract's SOLID_STOPS); tsc holds the list whole. */
const OTHERS = (Object.keys({ small: true, medium: true, long: true, wall: true, pillar: true, gate: true, barrier: true } satisfies Record<SolidClass, true>) as SolidClass[]).filter((c) => !SOLID_STOPS[c].clips);
/** The classes that cut one: a wall, and a gate as the wall. */
const CUTTERS = (Object.keys(SOLID_STOPS) as SolidClass[]).filter((c) => SOLID_STOPS[c].clips);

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

type Shadow = 'aside' | 'none' | SolidClass;
interface Scene { f: Fixture; h: Hazard | null; o: Vec }
/**
 * He stands FAR to the right of a slow patch's centre, his pivot in the patch; a bar stands across the line
 * between the two, at its middle ('aside': a wall, moved up out of the line; 'none': no solid at all). With
 * `patch` false the same ground with no patch on it: the ride and the way out to hold the others against.
 */
function behind(shadow: Shadow, clip: HazardClip | undefined, patch = true, more: Partial<Hazard> = {}, shapeOf?: (c: Vec, f: Fixture) => AnyShape): Scene {
  const f = bed();
  const o = { x: f.state.rider.pos.x, y: f.state.rider.pos.y };
  const c = { x: o.x - FAR, y: o.y };
  if (shadow !== 'none') bar(f, shadow === 'aside' ? 'wall' : shadow, c.x + FAR / TWO, shadow === 'aside' ? c.y + (TWO + TWO) * CLEAR : c.y, CLEAR);
  if (!patch) return { f, h: null, o };
  const shape: AnyShape = shapeOf ? shapeOf(c, f) : { kind: 'circle', x: c.x, y: c.y, r: FAR + longOf(f) };
  const h = hazard(f, shape, 'Hit', { once: false, effect: 'slow', share: SHARE, ...more });
  if (clip !== undefined) h.clip = clip;
  return { f, h, o };
}
/** A lane from the centre past him, as wide as his body: a shape the contract names no centre for. */
const lane = (c: Vec, f: Fixture): AnyShape => ({ kind: 'capsule', x0: c.x, y0: c.y, x1: c.x + FAR + longOf(f), y1: c.y, r: BODY });

function step(f: Fixture): void {
  f.state.clock.tick += 1;
  rider.move(f.state, f.ctx);
}
/**
 * He and a knight on the same ground with no patch ride away from the wall, tick for tick: on every tick his
 * speed is the share of the other's, and so is his step.
 */
function rides(f: Fixture, free: Fixture, share: number, word: string): void {
  for (const b of [f, free]) rider.steer(b.state, b.ctx, { type: 'steer', x: STEER_GRID, y: 0, tick: b.state.run.gateTick });
  for (let i = RIDE; i > 0; i--) {
    step(f);
    step(free);
    expect(free.state.rider.vel.x, word).toBeGreaterThan(0);
    expect(Math.abs(f.state.rider.vel.x - free.state.rider.vel.x * share), word).toBeLessThanOrEqual(SMALL);
    expect(Math.abs(f.state.rider.pos.x - f.state.rider.prev.x - (free.state.rider.pos.x - free.state.rider.prev.x) * share), word).toBeLessThanOrEqual(SMALL);
  }
}

describe('step 5 reads the walls\' clip of a slow patch', () => {
  it('the setting slows, and the list has a class that cuts a mark and classes that cut none', () => {
    expect(SHARE).toBeGreaterThan(0);
    expect(SHARE).toBeLessThan(1);
    expect(CUTTERS.length).toBeGreaterThan(0);
    expect(OTHERS.length).toBeGreaterThan(0);
  });

  it('behind a wall, or a gate as the wall, his pivot in the whole disk of a clipped patch: he rides at his own speed, tick for tick', () => {
    for (const cls of CUTTERS) {
      const { f, h } = behind(cls, 'walls');
      expect(clipStrays(h!), cls).toBe(false);
      expect(clippedAt(f.state, h!, f.state.rider.pos.x, f.state.rider.pos.y), cls).toBe(true);
      const free = behind(cls, 'walls', false).f;
      rides(f, free, 1, cls);
      expect(f.state.rider.pos, cls).toEqual(free.state.rider.pos);
      // He rode on in the disk and in the wall's shadow: it was the cut that left him his speed.
      expect(clippedAt(f.state, h!, f.state.rider.pos.x, f.state.rider.pos.y), cls).toBe(true);
    }
  });

  it('no key: as before, he is slowed through the wall', () => {
    rides(behind('wall', undefined).f, behind('wall', undefined, false).f, SHARE, 'no key');
  });

  it('behind a pillar or any solid that cuts no mark, behind a wall out of the line, behind nothing: he is slowed', () => {
    for (const shadow of [...OTHERS, 'aside', 'none'] as Shadow[]) rides(behind(shadow, 'walls').f, behind(shadow, 'walls', false).f, SHARE, shadow);
  });

  it('the key on a shape the contract names no centre for (its guard clipStrays says so) cuts nothing: he is slowed as with no key', () => {
    const { f, h } = behind('wall', 'walls', true, {}, lane);
    expect(clipStrays(h!)).toBe(true);
    rides(f, behind('wall', 'walls', false).f, SHARE, 'lane');
  });

  it('nothing is kept: the wall gone, he is slowed from that tick; the wall back, he rides at his own speed again', () => {
    const { f } = behind('wall', 'walls');
    const free = behind('wall', 'walls', false).f;
    const walls = f.state.field.solids!;
    rides(f, free, 1, 'behind the wall');
    f.state.field.solids = [];
    free.state.field.solids = [];
    rides(f, free, SHARE, 'the wall gone');
    f.state.field.solids = walls;
    rides(f, free, 1, 'the wall back');
  });

  it('a patch whose share is no share throws by its card, cut at his pivot or not', () => {
    const CARD = 'test-card-of-a-snag';
    for (const shadow of ['wall', 'none'] as Shadow[]) {
      const { f, h } = behind(shadow, 'walls', true, { share: 0, card: CARD });
      expect(clippedAt(f.state, h!, f.state.rider.pos.x, f.state.rider.pos.y), shadow).toBe(shadow === 'wall');
      rider.steer(f.state, f.ctx, { type: 'steer', x: STEER_GRID, y: 0, tick: f.state.run.gateTick });
      expect(() => step(f), shadow).toThrow(CARD);
    }
  });
});

describe('the way out reads the walls\' clip of a slow patch: its pace and its widths', () => {
  /** A pool as wide as half the probe's rides is long, laid about him to hurt later: he must ride out of it. */
  function asked(s: Scene): { out: ReturnType<typeof wayOut>; pool: Laid } {
    const r = (strideOf(s.f) * N) / TWO;
    const pool: Laid = { shape: { kind: 'circle', x: s.o.x, y: s.o.y, r }, from: now(s.f) + STEP * (N + N), to: now(s.f) + STEP * (N + N + 1) };
    const before = hashState(s.f.state);
    const out = wayOut(s.f.state, s.f.ctx, [pool]);
    expect(hashState(s.f.state)).toBe(before);
    return { out, pool };
  }

  it('behind a wall the clipped patch slows no ride of the probe and bears on no disk: the way out is the one of the same ground with no patch', () => {
    for (const cls of CUTTERS) {
      const plain = asked(behind(cls, 'walls', false)).out;
      expect(plain, cls).not.toBeNull();
      expect(plain!.still, cls).toBe(false);
      const s = behind(cls, 'walls');
      const { out } = asked(s);
      expect(out, cls).not.toBeNull();
      // As soon as with no patch (a slowed ride comes later: tests/sim/rider/way-out.test.ts, a slow patch),
      // at a place the wall cuts the patch from.
      expect(out!.at, cls).toBe(plain!.at);
      expect(clippedAt(s.f.state, s.h!, out!.place.x, out!.place.y), cls).toBe(true);
    }
  });

  it('no key: as before, the patch he cannot ride out of leaves no way out', () => {
    expect(asked(behind('wall', undefined)).out).toBeNull();
  });

  it('behind a pillar or any solid that cuts no mark, behind nothing: no way out', () => {
    for (const shadow of [...OTHERS, 'none'] as Shadow[]) expect(asked(behind(shadow, 'walls')).out, shadow).toBeNull();
  });

  it('a wall out of the line cuts nothing where he stands: he rides slowed, and the one way out lies in that wall\'s own shadow, later than on the ground with no patch', () => {
    const plain = asked(behind('aside', 'walls', false)).out!;
    const s = behind('aside', 'walls');
    expect(clippedAt(s.f.state, s.h!, s.o.x, s.o.y)).toBe(false);
    const { out } = asked(s);
    expect(out).not.toBeNull();
    expect(clippedAt(s.f.state, s.h!, out!.place.x, out!.place.y)).toBe(true);
    expect(out!.at).toBeGreaterThan(plain.at);
    // With no key the same wall casts no shadow: no way out.
    expect(asked(behind('aside', undefined)).out).toBeNull();
  });

  it('the key on a shape the contract names no centre for cuts nothing: the lane counts whole, as with no key', () => {
    const keyed = asked(behind('wall', 'walls', true, {}, lane)).out;
    const bare = asked(behind('wall', undefined, true, {}, lane)).out;
    expect(keyed).toEqual(bare);
    expect(keyed).not.toEqual(asked(behind('wall', 'walls', false)).out);
  });
});
