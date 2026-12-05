// THE WAY OUT OF A BARRIER ALONE (OWED O611; the lead's order of Dec 5, 2026, 3:53 AM MT: "the plan's line
// (game-plan/ENEMIES-behaviours.md l.564, the Sand Ridge's strike: at least one complete reachable route
// stays open through the full 2.00 s solid window) names no danger, so the route is asked of a knight nothing
// threatens too; today your wayOut answers that there is nothing to get out of where no danger stands or is
// warned, so a ridge can pen him. Build the reading for a barrier alone, red first (a ridge that would pen a
// knight nothing threatens goes to the harmless crumble, as the line says)").
// The reader is src/sim/rider/way-out.ts, wayOut, asked with nothing laid where nothing hurts:
//  (1) no solid to be either: there is nothing to get out of, he is where he is (as before);
//  (2) a solid to be beside open ground: he need not move, a clear disk is in reach as he stands;
//  (3) a solid to be that stands all about him, nearer than a clear disk asks: no way out, though open ground
//      lies beyond it and though it ends: the route is asked through its whole window;
//  (4) the same with a gate his body rides with its pad: the way out is through the gate, in its window;
//  (5) the same that does not stand yet when he can ride off its ground first: the way out is beyond it;
//  (6) a hazard that is a solid to be no more (live: the field's barrier stands for it) is not read;
//  (7) THE RIDGE ITSELF, by the enemies' own rule (src/sim/enemies/ridges.ts) on the enemies' bed with this
//      reader in the rider's place: a ridge that would shut the mouth of a dead end on a knight nothing
//      threatens goes to the harmless crumble, nothing raised, and he is told so; the same ridge before the
//      same walls with the dead end's back open is raised.
// No number is typed: every size is a setting or the card's measure, a time is so many steps of the probe.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { makeFixture, placeFree, solidsOf, stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import type { Barrier, Enemy, Fixture, Hazard, Shape, Solid, State, Vec } from '../../../src/sim/contract/index';
import { bodyId, hostOf } from '../../../src/sim/enemies/index';
import { RIDGE, RIDGE_CARRIERS, ridgeMeasures, ridges } from '../../../src/sim/enemies/ridges';
import { rider } from '../../../src/sim/rider/index';
import { diskCounts, probeBearings, probeStepS, tellWayOut, wayOut, wayOutCounts } from '../../../src/sim/rider/way-out';
import { makeBed } from '../enemies/ridges-bed';
import type { Bed } from '../enemies/driver';
import { ROOT, hazard } from './helpers';
import { TEST_LIMIT_MS } from './ride-limit';

// The test's time limit is its own named number, never vitest's own (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: TEST_LIMIT_MS });

const TWO = 1 + 1;
const PAD = settingNumber('ClearancePad');
const BODY = settingNumber('rider_body_radius_L');
const GAP = settingNumber('EscapeGap');
const CLEAR = settingNumber('way_out_clear_L');
const FROM_DAMAGE = GAP / TWO;
const FROM_SOLID = CLEAR / TWO;
/** The ticks of one step of the probe, and how many bearings it rides. */
const STEP = ticksOf(probeStepS());
const WAYS = probeBearings();
const N = WAYS.length;
const HAIR = Math.sqrt(Number.EPSILON);

/** A rider at tick 1 on open ground, with the field's stub (the solids are the state's list). */
function bed(): Fixture {
  const f = makeFixture({ modules: { rider } });
  f.state.clock.tick = 1;
  return f;
}
const at = (f: Fixture): Vec => ({ x: f.state.rider.pos.x, y: f.state.rider.pos.y });
const now = (f: Fixture): number => f.state.clock.tick;
const far = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
/** A solid to be (a hazard of effect 'solid'): in its tell unless the test says its phase; it stands from so many steps on until so many. */
const ridge = (f: Fixture, shape: Shape, fromSteps: number, toSteps: number, phase: Hazard['phase'] = 'tell'): Hazard =>
  hazard(f, shape, 'Hit', { effect: 'solid', phase, liveAt: now(f) + STEP * fromSteps, endAt: now(f) + STEP * toSteps });
/** The hollow of a band about him that his body stands in with its pad, and that no clear disk fits. */
const INNER = BODY + PAD;
/** A stride that carries him from the hollow's middle clear over the band in one step. */
const OVER = INNER + GAP + BODY + PAD + PAD;
const withStride = (f: Fixture, stride: number): void => {
  f.state.build.derived.mountSpeed = stride / (stepSeconds() * STEP);
};

describe('the plan\'s line and the sizes of this file', () => {
  it('l.564 asks the route with no word of a danger', () => {
    const plan = readFileSync(join(ROOT, 'game-plan', 'ENEMIES-behaviours.md'), 'utf8');
    expect(plan).toContain('At tell end recheck no rider or ground body overlaps and at least one complete reachable route stays open through the full 2.00 s solid window. If either fails, go straight to harmless crumble; do not delay or displace anything.');
  });

  it('the hollow holds his body with its pad and no clear disk', () => {
    expect(INNER).toBeGreaterThanOrEqual(BODY + PAD);
    expect(INNER).toBeLessThan(FROM_SOLID);
  });
});

describe('nothing laid and nothing that hurts: the way out of a solid to be (l.564)', () => {
  it('(1) with no solid to be there is nothing to get out of: he is where he is', () => {
    const f = bed();
    expect(wayOut(f.state, f.ctx, [])).toEqual({ place: at(f), at: now(f), still: true });
  });

  it('(2) a solid to be beside open ground: he need not move, and the place is a clear disk in reach of his pivot', () => {
    const f = bed();
    const o = at(f);
    const spine = o.x + BODY + PAD + PAD;
    const made = ridge(f, { kind: 'capsule', x0: spine, y0: o.y - CLEAR, x1: spine, y1: o.y + CLEAR, r: PAD / TWO }, 0, N);
    const out = wayOut(f.state, f.ctx, [])!;
    expect(out).not.toBeNull();
    expect([out.still, out.at]).toEqual([true, now(f)]);
    expect(far(out.place, o)).toBeLessThanOrEqual(FROM_SOLID + HAIR);
    expect(diskCounts(out.place, [], FROM_DAMAGE, solidsOf(f.state), [made.shape], FROM_SOLID)).toBe(true);
  });

  it('(3) a solid to be all about him, nearer than a clear disk asks: no way out through its whole window, though open ground lies beyond and though it ends', () => {
    for (const steps of [N, N * N]) {
      const f = bed();
      const o = at(f);
      withStride(f, OVER);
      ridge(f, { kind: 'ring', x: o.x, y: o.y, rInner: INNER, rOuter: INNER + GAP }, 0, steps);
      // The band is no solid of the state, and the ground beyond it is open.
      expect(solidsOf(f.state)).toEqual([]);
      expect(wayOut(f.state, f.ctx, []), `a window of ${steps} steps`).toBeNull();
    }
  });

  it('(4) the same band with a gate: one his body stands in with half its pad is no way; one it stands in with its pad and half again is the way out, in the window', () => {
    const gated = (gate: number): { f: Fixture; o: Vec; band: Hazard; out: ReturnType<typeof wayOut> } => {
      const f = bed();
      const o = at(f);
      const way = WAYS[0]!;
      const inner = BODY + PAD + PAD + PAD;
      // One stride ends in the gate, between its two posts, `gate` from each.
      withStride(f, Math.sqrt(inner * inner - gate * gate));
      const band = ridge(f, { kind: 'sector', x: o.x, y: o.y, rInner: inner, rOuter: inner + PAD, dir: Math.atan2(0 - way.y, 0 - way.x), halfAngle: Math.PI - Math.asin(gate / inner) }, 0, N * N);
      // A thing that keeps a clear disk out of the hollow itself: a second band within the first, open the same way.
      ridge(f, { kind: 'sector', x: o.x, y: o.y, rInner: BODY + PAD, rOuter: BODY + PAD + PAD / TWO, dir: Math.atan2(0 - way.y, 0 - way.x), halfAngle: Math.PI / TWO }, 0, N * N);
      return { f, o, band, out: wayOut(f.state, f.ctx, []) };
    };
    expect(gated(BODY + PAD / TWO).out).toBeNull();
    const wide = gated(BODY + PAD + PAD / TWO);
    expect(wide.out).not.toBeNull();
    expect(wide.out!.still).toBe(false);
    expect(wide.out!.at).toBeLessThan(wide.band.endAt);
    // Out through the gate.
    expect((wide.out!.place.x - wide.o.x) * WAYS[0]!.x + (wide.out!.place.y - wide.o.y) * WAYS[0]!.y).toBeGreaterThan(0);
  });

  it('(5) the same band that does not stand yet: he rides off its ground before it stands, and the way out is beyond it', () => {
    const f = bed();
    const o = at(f);
    withStride(f, OVER);
    const band = ridge(f, { kind: 'ring', x: o.x, y: o.y, rInner: INNER, rOuter: INNER + GAP }, TWO, N * N);
    const out = wayOut(f.state, f.ctx, [])!;
    expect(out).not.toBeNull();
    expect(out.still).toBe(false);
    expect(out.at).toBeLessThanOrEqual(band.liveAt);
    expect(far(out.place, o)).toBeGreaterThanOrEqual(INNER + GAP + FROM_SOLID - HAIR);
  });

  it('(6) a hazard of the word that is live or spent is no solid to be: the field\'s barrier stands for it, and with none in the state he is where he is', () => {
    for (const phase of ['live', 'spent'] as const) {
      const f = bed();
      const o = at(f);
      ridge(f, { kind: 'ring', x: o.x, y: o.y, rInner: INNER, rOuter: INNER + GAP }, 0, N, phase);
      expect(wayOut(f.state, f.ctx, []), phase).toEqual({ place: o, at: now(f), still: true });
    }
  });
});

describe('(7) the Sand Ridge by the enemies\' own rule, with this reader in the rider\'s place: a ridge that would pen a knight nothing threatens', () => {
  const LAND = 'LA4';
  const CUT = 'Cut-in, Pack Flanker';
  const m = ridgeMeasures();
  const RIGHT: Vec = { x: 1, y: 0 };
  const ridgesOf = (b: Bed): Hazard[] => b.state.hazards.filter((h) => h.own['hand'] === RIDGE);
  const barriersOf = (state: State): Barrier[] => state.field.barriers ?? [];

  /** The riders' modules a test wrote the reader on: taken off again after each test (the stubs are shared). */
  const written: object[] = [];
  afterEach(() => {
    for (const side of written.splice(0)) {
      delete (side as { wayOut?: unknown }).wayOut;
      delete (side as { tellWayOut?: unknown }).tellWayOut;
    }
  });

  /**
   * A ridge laid across x by the rule's own call, ridden to the tick before its tell ends; then the ground of
   * a dead end is put about the knight. The ridge lies along y. A lane runs on from its near tip, in the
   * ridge's own line: two thin walls, as far apart as his body rides with its pad and nearer than a clear
   * disk asks, whose ends by the ridge keep the way-out width and a wall's half from the far tip's round (so
   * that tip is open by the rule's own test, and the rule's ground tests pass). The near tip stands in the
   * lane's mouth as a cork: beside it nothing of his rides. He stands in the lane, a pad off the near tip.
   * `shut`: the lane's back is walled a pad behind him; else the walls end there and the ground is open.
   */
  function scene(shut: boolean): { b: Bed; h: Hazard; told: () => ReturnType<typeof wayOutCounts> } {
    const b = makeBed();
    b.step();
    written.push(b.ctx.modules.rider);
    Object.assign(b.ctx.modules.rider, { wayOut, tellWayOut });
    const source: Enemy = b.put(bodyId(b.data, LAND, RIDGE_CARRIERS[0]!), 'regular', { x: b.state.rider.pos.x - b.state.view.w * TWO * TWO, y: b.state.rider.pos.y });
    const before = new Set(b.state.hazards.map((h) => h.id));
    const spot: Vec = { x: b.state.rider.pos.x + m.across * TWO, y: b.state.rider.pos.y };
    ridges.ended!(b.state, b.ctx, hostOf(b.state, b.ctx), source, { at: spot, dir: RIGHT, card: CUT, blocked: false });
    const h = ridgesOf(b).find((r) => !before.has(r.id))!;
    expect([h.effect, h.phase]).toEqual(['solid', 'tell']);
    b.step(h.liveAt - b.state.clock.tick - 1);
    expect([h.phase, barriersOf(b.state).length]).toEqual(['tell', 0]);
    if (h.shape.kind !== 'capsule') throw new Error('A ridge is a capsule');
    const c = h.shape;
    expect(c.x0).toBe(c.x1);
    const [near, tip] = c.y0 < c.y1 ? [{ x: c.x0, y: c.y0 }, { x: c.x1, y: c.y1 }] : [{ x: c.x1, y: c.y1 }, { x: c.x0, y: c.y0 }];
    const thin = PAD / TWO / TWO;
    // The lane between its walls: his body with its pad on both sides and half a pad, less than a clear disk.
    const lane = (BODY + PAD) * TWO + PAD / TWO;
    expect(lane).toBeLessThan(CLEAR);
    // Each wall's line, so far to the side of the ridge's own.
    const side = lane / TWO + thin;
    // The walls' ends by the ridge: the way-out width, a wall's half and as much again from the far tip's middle.
    const keep = c.r + CLEAR + thin + thin;
    const mouth = tip.y - Math.sqrt(keep * keep - side * side);
    // The cork: between the near tip's round and each wall's end his body does not ride, with or without its pad.
    expect(Math.hypot(side, near.y - mouth) - c.r - thin).toBeLessThan(BODY * TWO);
    // The knight in the lane, a pad off the near tip's round, and the lane's back a pad behind him.
    const knight: Vec = { x: near.x, y: near.y - c.r - PAD - BODY };
    const back = knight.y - BODY - PAD - PAD - thin;
    expect(knight.y).toBeLessThan(mouth);
    const wall = (id: number, x: number, y: number, hx: number, hy: number): Solid => ({ id, class: 'wall', shape: { kind: 'capsule', x, y, hx, hy, r: thin } });
    const walls: Solid[] = [-1, 1].map((way, i) => wall(900031 + i, near.x + side * way, (mouth + back) / TWO, 0, (mouth - back) / TWO));
    if (shut) walls.push(wall(900033, near.x, back, side, 0));
    b.state.field.solids = walls;
    b.state.rider.pos = { ...knight };
    b.state.rider.prev = { ...knight };
    // The rule's own tests of the ground hold: the far tip is open at the way-out width, he lies on no part of
    // the ridge and leans on no wall, and nothing on the ground hurts.
    expect(placeFree(solidsOf(b.state), tip.x, tip.y, c.r, CLEAR)).toBe(true);
    expect(placeFree(solidsOf(b.state), knight.x, knight.y, BODY, PAD - HAIR)).toBe(true);
    expect(Math.hypot(knight.x - near.x, knight.y - near.y) - c.r - BODY).toBeGreaterThanOrEqual(PAD - HAIR);
    expect(b.state.hazards.filter((x) => x.phase !== 'spent' && x.effect === undefined).length).toBe(0);
    return { b, h, told: () => wayOutCounts(b.state) };
  }

  it('the dead end\'s mouth: the harmless crumble, nothing raised, the ridge over on that tick, and the rider told it was cancelled', () => {
    const { b, h, told } = scene(true);
    const before = told();
    b.step();
    expect([barriersOf(b.state).length, ridgesOf(b).length, h.phase]).toEqual([0, 0, 'spent']);
    expect(told().cancelled - before.cancelled).toBe(1);
    expect(told().begun - before.begun).toBe(0);
  });

  it('the twin with the lane\'s back open: the crest is raised and the rider told it began', () => {
    const { b, h, told } = scene(false);
    const before = told();
    b.step();
    expect([barriersOf(b.state).length, ridgesOf(b).length, h.phase]).toEqual([1, 1, 'live']);
    expect(told().begun - before.begun).toBe(1);
    expect(told().cancelled - before.cancelled).toBe(0);
  });
});
