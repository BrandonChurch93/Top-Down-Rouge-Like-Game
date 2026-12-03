// The Crow Sweep's side of the director (ENEMIES-behaviours.md l.112 to l.121): the level whose stampede lane
// is a sweep, the limit a wave block, where the flock forms; and the flock so formed, flown by the enemies'
// hand. Every expected number is a setting or a card's measure of the data, or the view of the bed.
import { describe, expect, it } from 'vitest';
import type { Enemy } from '../../../src/sim/contract/index';
import { SWEEP_CARD, SWEEP_EDGES, SWEEP_ROLE, maySweep, noteSweep, pickSweep, planSweep, sweepBody, sweepLaneWidthL, sweepLimitPerBlock } from '../../../src/sim/director/sweep';
import type { SweepBook } from '../../../src/sim/director/sweep';
import { bodyRadius } from '../../../src/sim/director/plan-of-level';
import { crowSweep } from '../../../src/sim/enemies/crow';
import { num } from '../../../src/sim/enemies/reads';
import { makeHandBed } from '../enemies/handbed';

const bed0 = makeHandBed([crowSweep]);
const data = bed0.data;
type LevelId = Parameters<typeof data.level>[0];

/** Every level of the data, land by land. */
const levels = data.tables.rosters.flatMap((land) => {
  const out = [];
  for (let n = 1; ; n++) {
    try {
      out.push(data.level(`${land.code}.${n}` as LevelId));
    } catch {
      break;
    }
  }
  return out;
});

describe('the level of a Crow Sweep', () => {
  it('is a level of a land whose roster holds the event\'s body, from the level that first meets it', () => {
    const withSweep = levels.filter((l) => sweepBody(data, l) !== null);
    expect(withSweep.length).toBeGreaterThan(0);
    for (const level of levels) {
      const land = data.tables.rosters.find((l) => l.code === level.landCode)!;
      const body = land.bodies.find((b) => b.fields['Behaviour']?.raw === SWEEP_ROLE);
      const met = body?.fields['First met']?.level;
      const found = sweepBody(data, level);
      if (!body || met === undefined || met > level.level) {
        expect(found, `${level.landCode}.${level.level}`).toBeNull();
        continue;
      }
      expect(found?.name).toBe(body.name);
      expect(found?.hpClass).toBe(body.fields['Stats']!.classes!['health']!.class);
      // The event-only lesson is on the level of the first meeting alone.
      expect(found?.first).toBe(met === level.level);
    }
    expect(withSweep.filter((l) => sweepBody(data, l)!.first).length).toBe(new Set(withSweep.map((l) => l.landCode)).size);
  });

  it('reads its limit a wave block and its lane\'s width from the card', () => {
    expect(sweepLimitPerBlock(data)).toBe(num(SWEEP_CARD, 'limitPerBlock'));
    expect(sweepLaneWidthL(data)).toBe(num(SWEEP_CARD, 'laneWidth_L'));
  });
});

describe('the limit of sweeps', () => {
  const limit = sweepLimitPerBlock(data);

  it('lets a block hold its limit and no more, and a new block start again', () => {
    let book: SweepBook = { block: -1, count: 0 };
    const block = 0;
    for (let i = 0; i < limit; i++) {
      expect(maySweep(book, block, limit, 0)).toBe(true);
      book = noteSweep(book, block);
    }
    expect(book).toEqual({ block, count: limit });
    expect(maySweep(book, block, limit, 0)).toBe(false);
    expect(maySweep(book, block + 1, limit, 0)).toBe(true);
    expect(noteSweep(book, block + 1)).toEqual({ block: block + 1, count: 1 });
  });

  it('starts none while an event is in play', () => {
    expect(maySweep({ block: -1, count: 0 }, 0, limit, 1)).toBe(false);
  });
});

describe('where the flock forms', () => {
  const { state } = bed0;
  const level = levels.find((l) => sweepBody(data, l) !== null)!;
  const body = sweepBody(data, level)!;
  const r = bodyRadius(data, body.hpClass, 'event');
  const out = data.number('spawn_ring_margin_L');
  const width = sweepLaneWidthL(data);
  const size = (data.tables.settings['ev_stampede_size'].value as { from: number; to: number }).to;
  const view = { x: state.view.w, y: 0 - state.view.h, w: state.view.w, h: state.view.h };
  const rider = { x: view.x + r, y: view.y - r };

  it('lays every body wholly past the entry edge, in ranks abreast inside the lane through the rider', () => {
    for (const dir of SWEEP_EDGES) {
      const plan = planSweep(view, rider, dir, size, r, out, width);
      expect(plan.dir).toEqual(dir);
      expect(plan.places.length).toBe(size);
      const halfAlong = Math.abs(dir.x) * view.w / 2 + Math.abs(dir.y) * view.h / 2;
      const riderAcross = (rider.y - view.y) * dir.x - (rider.x - view.x) * dir.y;
      const alongs = plan.places.map((p) => (p.x - view.x) * dir.x + (p.y - view.y) * dir.y);
      const acrosses = plan.places.map((p) => (p.y - view.y) * dir.x - (p.x - view.x) * dir.y);
      // The head rank stands the margin past the edge, body and all; no rank stands nearer.
      expect(Math.max(...alongs)).toBeCloseTo(0 - halfAlong - out - r);
      // Inside the lane, the lane's middle on the rider.
      for (const a of acrosses) expect(Math.abs(a - riderAcross) + r).toBeLessThanOrEqual(width / 2 + r / size);
      expect((Math.min(...acrosses) + Math.max(...acrosses)) / 2).toBeCloseTo(riderAcross);
      // No two bodies overlap.
      for (let i = 0; i < size; i++) {
        for (let j = i + 1; j < size; j++) {
          const dx = plan.places[i]!.x - plan.places[j]!.x;
          const dy = plan.places[i]!.y - plan.places[j]!.y;
          expect(Math.sqrt(dx * dx + dy * dy)).toBeGreaterThanOrEqual(2 * r - r / size);
        }
      }
    }
  });

  it('holds the lane inside the view when the rider rides at its edge', () => {
    const dir = SWEEP_EDGES[0]!;
    const atEdge = { x: view.x, y: view.y + view.h / 2 };
    const plan = planSweep(view, atEdge, dir, size, r, out, width);
    const acrosses = plan.places.map((p) => p.y - view.y);
    expect((Math.min(...acrosses) + Math.max(...acrosses)) / 2).toBeCloseTo(view.h / 2 - width / 2);
  });

  it('takes the first edge from the drawn one that no crowd stands at, and waits when every edge is crowded', () => {
    const none = pickSweep(view, rider, 1, size, r, out, width, []);
    expect(none?.dir).toEqual(SWEEP_EDGES[1]);
    // A body on a place of the drawn edge's flock: the next edge in order.
    const taken = planSweep(view, rider, SWEEP_EDGES[1]!, size, r, out, width).places[0]!;
    const next = pickSweep(view, rider, 1, size, r, out, width, [{ pos: taken, radius: r }]);
    expect(next?.dir).toEqual(SWEEP_EDGES[2]);
    // The order wraps round the edges.
    const last = SWEEP_EDGES.length - 1;
    const lastTaken = planSweep(view, rider, SWEEP_EDGES[last]!, size, r, out, width).places[0]!;
    expect(pickSweep(view, rider, last, size, r, out, width, [{ pos: lastTaken, radius: r }])?.dir).toEqual(SWEEP_EDGES[0]);
    // A crowd at every edge: no sweep this tick.
    const crowd = SWEEP_EDGES.map((d) => ({ pos: planSweep(view, rider, d, size, r, out, width).places[0]!, radius: r }));
    expect(pickSweep(view, rider, 0, size, r, out, width, crowd)).toBeNull();
    // A body ahead of the head rank, touching none of its places, is no crowd.
    const ahead = SWEEP_EDGES[1]!;
    const beside = { pos: { x: taken.x + ahead.x * (2 * r + r), y: taken.y + ahead.y * (2 * r + r) }, radius: r };
    expect(pickSweep(view, rider, 1, size, r, out, width, [beside])?.dir).toEqual(SWEEP_EDGES[1]);
  });
});

describe('a flock the director formed, flown by the enemies', () => {
  it('marks a lane across the whole view through the rider from every edge, grazes him once and is gone', () => {
    for (let edge = 0; edge < SWEEP_EDGES.length; edge++) {
      const bed = makeHandBed([crowSweep]);
      const { state } = bed;
      const level = levels.find((l) => sweepBody(data, l) !== null)!;
      const body = sweepBody(data, level)!;
      const r = bodyRadius(data, body.hpClass, 'event');
      const width = sweepLaneWidthL(data);
      bed.rider({ x: state.view.x + width, y: state.view.y - width });
      const size = (data.tables.settings['ev_stampede_size'].value as { from: number; to: number }).from;
      const plan = pickSweep(state.view, state.rider.pos, edge, size, r, data.number('spawn_ring_margin_L'), width, [])!;
      const flock: Enemy[] = plan.places.map((pos) => {
        const e = bed.put(level.landCode, body.name, 'event', pos);
        // The director's stand-in for a heading: the body's velocity on the tick it spawns.
        e.vel = { x: plan.dir.x, y: plan.dir.y };
        return e;
      });
      expect(flock.every((e) => e.role === SWEEP_ROLE && e.radius === r)).toBe(true);
      bed.step();
      const lanes = state.hazards.filter((h) => h.phase === 'tell');
      expect(lanes.length).toBe(1);
      const lane = lanes[0]!;
      expect(lane.shape.kind).toBe('capsule');
      if (lane.shape.kind !== 'capsule') return;
      // From the entry edge to the far edge, the middle line on the rider.
      const d = plan.dir;
      const half = Math.abs(d.x) * state.view.w / 2 + Math.abs(d.y) * state.view.h / 2;
      const along = (x: number, y: number): number => (x - state.view.x) * d.x + (y - state.view.y) * d.y;
      const across = (x: number, y: number): number => (y - state.view.y) * d.x - (x - state.view.x) * d.y;
      expect(along(lane.shape.x0, lane.shape.y0) - lane.shape.r).toBeCloseTo(0 - half);
      expect(along(lane.shape.x1, lane.shape.y1) + lane.shape.r).toBeCloseTo(half);
      expect(across(lane.shape.x0, lane.shape.y0)).toBeCloseTo(across(state.rider.pos.x, state.rider.pos.y));
      expect(across(lane.shape.x1, lane.shape.y1)).toBeCloseTo(across(state.rider.pos.x, state.rider.pos.y));
      expect(bed.until(() => state.enemies.length === 0)).toBe(true);
      expect(bed.touches.length).toBe(1);
      expect(bed.touches[0]!.tick).toBeGreaterThanOrEqual(lane.liveAt);
      expect(bed.escaped.length).toBe(size);
    }
  });
});
