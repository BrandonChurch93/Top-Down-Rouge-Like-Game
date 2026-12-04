// The Crow Sweep's hand (ENEMIES-behaviours.md l.112 to l.121). Every expected number is the card's own
// measure by its name, a setting of the data, or the view of the bed.
import { describe, expect, it } from 'vitest';
import { shapeBox } from '../../../src/sim/contract/index';
import type { Enemy, Hazard } from '../../../src/sim/contract/index';
import { crowSweep, sweepSpeed, throughView } from '../../../src/sim/enemies/crow';
import { bagOf, keysOf } from '../../../src/sim/enemies/hand';
import { classOf, marked, num } from '../../../src/sim/enemies/reads';
import { makeHandBed } from './handbed';
import type { HandBed } from './handbed';

/** What the rounding may leave: a bound of the arithmetic, no number of the game. */
const ROUND = 1e-9;

const SWEEP = 'Crow Sweep, Carrion Crow-Swarm event only';
const LAND = 'LA1';
const BODY = 'Carrion Crow-Swarm';

/** A flock of three ranks abreast outside the left edge of the view, heading right, on the line y = `y`. */
function flockAt(y = 0): { bed: HandBed; flock: Enemy[]; edge: number; far: number } {
  const bed = makeHandBed([crowSweep]);
  const { state, data } = bed;
  const edge = state.view.x - state.view.w / 2;
  const out = data.number('spawn_ring_margin_L');
  const flock: Enemy[] = [];
  for (const rank of [0, 1]) {
    for (const file of [-1, 0, 1]) {
      const probe = bed.put(LAND, BODY, 'event', { x: 0, y: 0 });
      probe.pos = { x: edge - out - rank * probe.radius * 2, y: y + file * probe.radius * 2 };
      probe.prev = { ...probe.pos };
      // The heading of its spawn request (contract 3, E1), which the module writes into the body's facing.
      keysOf(probe).fx = 1;
      keysOf(probe).fy = 0;
      flock.push(probe);
    }
  }
  // The rider far from the lane until a test rides into it.
  bed.rider({ x: 0, y: state.view.h });
  return { bed, flock, edge, far: state.view.x + state.view.w / 2 };
}

const band = (bed: HandBed): Hazard => bed.state.hazards.find((h) => h.own['hand'] === 'crow.band')!;

describe('Crow Sweep, Carrion Crow-Swarm event only', () => {
  it('reads its measures by name', () => {
    for (const name of ['laneWidth_L', 'travelReach_L', 'travelTime_s', 'frontDepth_L', 'recovery_s', 'limitPerBlock']) {
      expect(num(SWEEP, name), name).toBeGreaterThan(0);
    }
    expect(num(SWEEP, 'frontDepth_L')).toBeLessThan(num(SWEEP, 'laneWidth_L'));
    expect(num(SWEEP, 'laneWidth_L')).toBeLessThan(num(SWEEP, 'travelReach_L'));
    expect(classOf(SWEEP)).toBe('Graze');
    expect(marked(SWEEP, true)).toBe(true);
    expect(sweepSpeed()).toBe(num(SWEEP, 'travelReach_L') / num(SWEEP, 'travelTime_s'));
  });

  it('finds where a line crosses the view', () => {
    const view = { x: 1, y: -1, w: 6, h: 4 };
    expect(throughView(view, { x: -4, y: 0 }, { x: 1, y: 0 })).toEqual({ enter: 2, leave: 8 });
    expect(throughView(view, { x: 0, y: 5 }, { x: 0, y: -1 })).toEqual({ enter: 4, leave: 8 });
    // A line beside the view misses it.
    expect(throughView(view, { x: -4, y: 2 }, { x: 1, y: 0 })).toBeNull();
  });

  it('marks one lane from the entry edge to the far edge of the view for the stampede\'s warning, and stands until its launch', () => {
    const { bed, flock, edge, far } = flockAt();
    const { state, ctx, data } = bed;
    bed.step();
    const lanes = state.hazards.filter((h) => h.own['hand'] === 'crow.band');
    expect(lanes.length).toBe(1);
    const lane = lanes[0]!;
    const r = num(SWEEP, 'laneWidth_L') / 2;
    expect(lane.phase).toBe('tell');
    expect(lane.class).toBe(classOf(SWEEP));
    expect(lane.once).toBe(true);
    expect(lane.own['stays']).toBe(true);
    expect(lane.liveAt).toBe(state.clock.tick + ctx.ticks(data.number('ev_stampede_warn_s')));
    // STAND-IN (the lead, Dec 3, 2026, 5:27 PM MT): the tell and the way-out asking is the capsule in the card's rectangle.
    expect(lane.shape).toEqual({ kind: 'capsule', x0: edge + r, y0: 0, x1: far - r, y1: 0, r });
    expect(lane.mark).toEqual({ kind: 'stampede', shape: shapeBox(edge, 0, far, 0, r), from: state.clock.tick });
    // The crossing's time is the locked distance at the travel rate.
    expect(lane.endAt - lane.liveAt).toBe(Math.ceil((far - edge) / (sweepSpeed() / data.stepHz)));
    // No crow touches by itself, and none moves before the launch.
    const launch = lane.own['launch'] as number;
    expect(launch).toBeLessThanOrEqual(lane.liveAt);
    expect(launch).toBeGreaterThan(state.clock.tick);
    const start = flock.map((o) => ({ ...o.pos }));
    bed.step(launch - state.clock.tick - 1, () => {
      expect(flock.map((o) => o.pos)).toEqual(start);
      expect(band(bed).phase).toBe('tell');
    });
    expect(flock.every((o) => !o.contact)).toBe(true);
    expect(flock.every((o) => keysOf(o).st === 'tell')).toBe(true);
    bed.step();
    expect(flock.every((o) => keysOf(o).st === 'strike')).toBe(true);
    expect(flock[0]!.pos.x).toBeCloseTo(start[0]!.x + sweepSpeed() / data.stepHz);
  });

  it('slides its front band down the lane at the travel rate, the head rank with it, and never out of the lane', () => {
    const { bed, flock, edge, far } = flockAt();
    const { state, data } = bed;
    bed.step();
    const lane = band(bed);
    const perTick = sweepSpeed() / data.stepHz;
    const half = num(SWEEP, 'frontDepth_L') / 2;
    const wide = num(SWEEP, 'laneWidth_L') / 2;
    bed.step(lane.liveAt - state.clock.tick - 1);
    expect(band(bed).phase).toBe('tell');
    let ticks = 0;
    bed.step(lane.endAt - lane.liveAt, () => {
      const h = band(bed);
      if (!h) return;
      ticks += 1;
      expect(h.phase).toBe('live');
      expect(h.shape.kind).toBe('capsule');
      if (h.shape.kind !== 'capsule') return;
      const front = Math.min(ticks * perTick, far - edge);
      const rear = Math.max(front - half - half, 0);
      // Across the lane, as deep as the band, inside the lane's width, behind its leading edge and never
      // behind the lane's start.
      expect(h.shape.r).toBeCloseTo((front - rear) / 2);
      expect(h.shape.x0).toBeCloseTo(edge + (front + rear) / 2);
      expect(h.shape.x1).toBeCloseTo(h.shape.x0);
      expect(Math.abs(h.shape.y0) + h.shape.r).toBeCloseTo(wide);
      expect(h.shape.y0).toBeCloseTo(-h.shape.y1);
      // The head rank flies at the band's leading edge, within a step of it.
      if (front < far - edge) expect(Math.abs(flock[0]!.pos.x - (edge + front))).toBeLessThanOrEqual(perTick);
    });
    // Live for the crossing's time, its last tick at the lane's end; then gone.
    expect(ticks).toBe(lane.endAt - lane.liveAt);
    bed.step();
    expect(band(bed)).toBeUndefined();
  });

  it('grazes a rider in the lane once, as the band reaches it, and never one beside the lane', () => {
    const reach = (y: number): { bed: HandBed; liveAt: number; edge: number } => {
      const { bed, edge } = flockAt();
      bed.step();
      bed.rider({ x: 0, y });
      return { bed, liveAt: band(bed).liveAt, edge };
    };
    const hurt = reach(0);
    hurt.bed.until(() => hurt.bed.state.enemies.length === 0);
    const radius = hurt.bed.data.number('rider_hurt_radius_L');
    expect(hurt.bed.touches.length).toBe(1);
    expect(hurt.bed.touches[0]!.class).toBe(classOf(SWEEP));
    // The band's leading edge reaches the rider's hurt circle after the way to it at the travel rate.
    const way = 0 - radius - hurt.edge;
    expect(hurt.bed.touches[0]!.tick).toBe(hurt.liveAt + Math.ceil(way / (sweepSpeed() / hurt.bed.data.stepHz)) - 1);
    // Beside the lane: its half width and the rider's own radius away, and a little.
    const beside = reach(num(SWEEP, 'laneWidth_L') / 2 + radius + radius);
    beside.bed.until(() => beside.bed.state.enemies.length === 0);
    expect(beside.bed.touches).toEqual([]);
    expect(beside.bed.escaped.length).toBe(6);
  });

  it('keeps the lane it locked when the view moves on', () => {
    const { bed, edge, far } = flockAt();
    const { state } = bed;
    bed.step();
    const first = structuredClone(band(bed).shape);
    state.view.x += state.view.w;
    bed.step(band(bed).liveAt - state.clock.tick - 1);
    expect(band(bed).shape).toEqual(first);
    expect(band(bed).own['len']).toBeCloseTo(far - edge);
  });

  it('flies on harmless until its hindmost body stands its radius and the spawn margin past the far edge, rests its recovery there, then is gone with no kill', () => {
    const { bed, flock, far } = flockAt();
    const { state, ctx, data } = bed;
    const from = flock.map((o) => ({ ...o.pos }));
    bed.step();
    const lane = band(bed);
    const fly = lane.own['fly'] as number;
    bed.step(lane.endAt - state.clock.tick);
    expect(state.hazards).toEqual([]);
    expect(keysOf(flock[0]!).st).toBe('recover');
    expect(flock[0]!.pos.x).toBeGreaterThanOrEqual(far);
    // The crossing's end (l.118, "after crossing, harmless and outside the screen"): the whole flock is out.
    const rest = (o: Enemy): number => bagOf<{ rest: number }>(o, 'crow', () => ({ rest: -1 })).rest;
    const limit = Math.ceil(fly / (sweepSpeed() / data.stepHz));
    let flew = 0;
    while (flock.some((o) => rest(o) < 0) && flew < limit) {
      bed.step();
      flew += 1;
    }
    const out = data.number('spawn_ring_margin_L');
    flock.forEach((o, i) => {
      expect(rest(o)).toBe(state.clock.tick + ctx.ticks(num(SWEEP, 'recovery_s')));
      expect(o.pos.x).toBeCloseTo(from[i]!.x + fly);
      expect(o.pos.y).toBe(from[i]!.y);
      expect(o.pos.x - o.radius - far).toBeGreaterThanOrEqual(out - ROUND);
    });
    // The hindmost stands the margin past the far edge, as the head row stood before the near one.
    expect(Math.min(...flock.map((o) => o.pos.x - o.radius)) - far).toBeCloseTo(out);
    expect(far + out + Math.max(...flock.map((o) => o.radius)) - Math.min(...flock.map((o) => o.pos.x))).toBeCloseTo(0);
    const stood = flock.map((o) => ({ ...o.pos }));
    bed.step(ctx.ticks(num(SWEEP, 'recovery_s')) - 1);
    expect(bed.escaped).toEqual([]);
    expect(flock.map((o) => ({ ...o.pos }))).toEqual(stood);
    bed.step();
    expect(bed.escaped.length).toBe(flock.length);
    expect(bed.touches).toEqual([]);
    expect(bed.hurts).toEqual([]);
  });

  it('on a level with walls locks no lane whose far end has a body past a wall, and locks the same lane where both its ends lie inside them', () => {
    const out = makeHandBed([crowSweep]).data.number('spawn_ring_margin_L');
    // A wall the spawn margin past the far edge: the crossing's end, the whole flock past that edge, lies past it.
    const shut = flockAt();
    const near = Math.min(...shut.flock.map((o) => o.pos.x - o.radius));
    shut.bed.state.field.bounds = { x0: near - out, y0: null, x1: shut.far + out, y1: null };
    shut.bed.step();
    expect(band(shut.bed)).toBeUndefined();
    // The same wall as far past the far edge as the west wall lies behind the flock, and the flock's depth: locked.
    const open = flockAt();
    const deep = Math.max(...open.flock.map((o) => o.pos.x)) - Math.min(...open.flock.map((o) => o.pos.x));
    const reach = open.edge - near + out + deep + ROUND;
    open.bed.state.field.bounds = { x0: near - out, y0: null, x1: open.far + reach + Math.max(...open.flock.map((o) => o.radius)), y1: null };
    open.bed.step();
    expect(band(open.bed)).toBeDefined();
  });

  it('ends its band with the last of its flock', () => {
    const { bed, flock } = flockAt();
    bed.step();
    for (const o of flock.slice(1)) bed.kill(o);
    bed.step();
    expect(band(bed)).toBeDefined();
    bed.kill(flock[0]!);
    bed.step();
    expect(band(bed)).toBeUndefined();
  });
});

describe('BUILD-36: nothing of the Crow Sweep hurts beyond its card\'s rectangle, and the rectangle is its mark (GAME-PLAN-settings.md l.133)', () => {
  it('the mark is the whole rectangle from the entry edge to the far edge, then the band\'s; the band that hurts lies in it, never behind the lane\'s start, past its end or outside its width', () => {
    const { bed, edge, far } = flockAt();
    const { state, data } = bed;
    const wide = num(SWEEP, 'laneWidth_L') / 2;
    const depth = num(SWEEP, 'frontDepth_L');
    const perTick = sweepSpeed() / data.stepHz;
    bed.step();
    expect(band(bed).mark!.shape).toEqual(shapeBox(edge, 0, far, 0, wide));
    bed.step(band(bed).liveAt - state.clock.tick - 1);
    let ticks = 0;
    for (bed.step(); band(bed) !== undefined; bed.step()) {
      const s = band(bed).mark!.shape;
      const hurt = band(bed).shape;
      ticks += 1;
      expect(band(bed).phase).toBe('live');
      if (s.kind !== 'box') throw new Error(`the band's mark is a ${s.kind}`);
      // The band lies across the lane: its long side the lane's whole width, its depth along the flight.
      expect(s.hx).toBeCloseTo(0);
      expect(Math.abs(s.hy)).toBeCloseTo(wide);
      expect(s.y).toBeCloseTo(0);
      const front = Math.min(ticks * perTick, far - edge);
      expect(s.x + s.w).toBeCloseTo(edge + front);
      expect(s.x - s.w).toBeCloseTo(edge + Math.max(front - depth, 0));
      expect(s.x - s.w).toBeGreaterThanOrEqual(edge);
      expect(Math.max(s.x + s.w, far)).toBeCloseTo(far);
      // What hurts (STAND-IN: the capsule in the rectangle) reaches the rectangle's four sides and no farther.
      if (hurt.kind !== 'capsule') throw new Error(`the band's shape is a ${hurt.kind}`);
      expect(Math.min(hurt.x0, hurt.x1) - hurt.r).toBeCloseTo(s.x - s.w);
      expect(Math.max(hurt.x0, hurt.x1) + hurt.r).toBeCloseTo(s.x + s.w);
      expect(Math.max(Math.abs(hurt.y0), Math.abs(hurt.y1)) + hurt.r).toBeCloseTo(wide);
      expect(Math.min(hurt.x0, hurt.x1) - hurt.r).toBeGreaterThanOrEqual(edge);
    }
    expect(ticks).toBeGreaterThan(0);
  });

  it('a rider a little behind the lane\'s start, nearer than half the band\'s depth, is not grazed as the band sets off', () => {
    const { bed, edge } = flockAt();
    const hurt = bed.data.number('rider_hurt_radius_L');
    bed.step();
    bed.rider({ x: edge - hurt - num(SWEEP, 'frontDepth_L') / 4, y: 0 });
    bed.step(band(bed).endAt - bed.state.clock.tick);
    expect(bed.touches).toEqual([]);
  });
});
