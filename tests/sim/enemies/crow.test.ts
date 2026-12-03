// The Crow Sweep's hand (ENEMIES-behaviours.md l.112 to l.121). Every expected number is the card's own
// measure by its name, a setting of the data, or the view of the bed.
import { describe, expect, it } from 'vitest';
import type { Enemy, Hazard } from '../../../src/sim/contract/index';
import { crowSweep, sweepSpeed, throughView } from '../../../src/sim/enemies/crow';
import { keysOf } from '../../../src/sim/enemies/hand';
import { classOf, marked, num } from '../../../src/sim/enemies/reads';
import { makeHandBed } from './handbed';
import type { HandBed } from './handbed';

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
    expect(lane.shape.kind).toBe('capsule');
    if (lane.shape.kind !== 'capsule') return;
    expect(lane.shape.r).toBe(r);
    expect(lane.shape.x0).toBeCloseTo(edge + r);
    expect(lane.shape.x1).toBeCloseTo(far - r);
    expect([lane.shape.y0, lane.shape.y1]).toEqual([0, 0]);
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
      // Across the lane, as deep as the band, inside the lane's width and behind its leading edge.
      expect(h.shape.r).toBe(half);
      expect(h.shape.x0).toBeCloseTo(edge + Math.max(front - half, 0));
      expect(h.shape.x1).toBeCloseTo(h.shape.x0);
      expect(Math.abs(h.shape.y0) + half).toBeCloseTo(wide);
      expect(h.shape.y0).toBeCloseTo(-h.shape.y1);
      expect(h.shape.x0 + half).toBeLessThanOrEqual(far + half);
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

  it('flies on harmless for its recovery outside the view, then is gone with no kill', () => {
    const { bed, flock, far } = flockAt();
    const { state, ctx } = bed;
    bed.step();
    const lane = band(bed);
    bed.step(lane.endAt - state.clock.tick);
    expect(state.hazards).toEqual([]);
    expect(keysOf(flock[0]!).st).toBe('recover');
    expect(flock[0]!.pos.x).toBeGreaterThanOrEqual(far);
    bed.step(ctx.ticks(num(SWEEP, 'recovery_s')) - 1);
    expect(bed.escaped).toEqual([]);
    bed.step();
    expect(bed.escaped.length).toBe(flock.length);
    expect(bed.touches).toEqual([]);
    expect(bed.hurts).toEqual([]);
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
