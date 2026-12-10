// The Crow Sweep's side of the director (ENEMIES-behaviours.md l.112 to l.121): the level whose stampede lane
// is a sweep, the limit a wave block, where the flock forms; and the flock so formed, flown by the enemies'
// hand. Every expected number is a setting or a card's measure of the data, or the view of the bed.
import { describe, expect, it } from 'vitest';
import type { Enemy } from '../../../src/sim/contract/index';
import { SWEEP_CARD, SWEEP_EDGES, SWEEP_ROLE, maySweep, noteSweep, pickSweep, planSweep, sweepBody, sweepLaneWidthL, sweepLimitPerBlock } from '../../../src/sim/director/sweep';
import type { SweepBook } from '../../../src/sim/director/sweep';
import { bodyRadius } from '../../../src/sim/director/plan-of-level';
import { crowSweep } from '../../../src/sim/enemies/crow';
import { keysOf } from '../../../src/sim/enemies/hand';
import { num } from '../../../src/sim/enemies/reads';
import { makeHandBed } from '../enemies/handbed';
import { makeBed, mine, RIDE_LIMIT_MS } from './driver';
import type { Bed } from './driver';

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
        // The heading of its spawn request (contract 3, E1), which the module writes into the body's facing.
        keysOf(e).fx = plan.dir.x;
        keysOf(e).fy = plan.dir.y;
        return e;
      });
      expect(flock.every((e) => e.role === SWEEP_ROLE && e.radius === r)).toBe(true);
      bed.step();
      const lanes = state.hazards.filter((h) => h.phase === 'tell');
      expect(lanes.length).toBe(1);
      const lane = lanes[0]!;
      // The card's rectangle itself, square at the two edges (the keeper's row O778; the stand-in capsule is gone).
      const box = lane.shape;
      expect(box.kind).toBe('box');
      if (box.kind !== 'box') return;
      // From the entry edge to the far edge, the middle line on the rider.
      const d = plan.dir;
      const half = Math.abs(d.x) * state.view.w / 2 + Math.abs(d.y) * state.view.h / 2;
      const along = (x: number, y: number): number => (x - state.view.x) * d.x + (y - state.view.y) * d.y;
      const across = (x: number, y: number): number => (y - state.view.y) * d.x - (x - state.view.x) * d.y;
      const ends = [1, -1].map((side) => ({ x: box.x + side * box.hx, y: box.y + side * box.hy }));
      expect(Math.min(...ends.map((p) => along(p.x, p.y)))).toBeCloseTo(0 - half);
      expect(Math.max(...ends.map((p) => along(p.x, p.y)))).toBeCloseTo(half);
      for (const p of ends) expect(across(p.x, p.y)).toBeCloseTo(across(state.rider.pos.x, state.rider.pos.y));
      expect(bed.until(() => state.enemies.length === 0)).toBe(true);
      expect(bed.touches.length).toBe(1);
      expect(bed.touches[0]!.tick).toBeGreaterThanOrEqual(lane.liveAt);
      expect(bed.escaped.length).toBe(size);
    }
  });
});

describe('the stampede\'s turn on a level with a Crow Sweep, in the director\'s own run', () => {
  const level = levels.find((l) => sweepBody(data, l) !== null)!;
  const body = sweepBody(data, level)!;
  const id = `${level.landCode}.${level.level}` as LevelId;
  const flockOf = (state: Bed['state']): Enemy[] => mine(state).filter((e) => e.body === body.id);

  /** Run to the stampede's first time, the field kept clear of the waves so that no crowd stands at an edge. */
  function toSweep(bed: Bed): { tick: number; flock: Enemy[]; heading: { x: number; y: number }[] } {
    const clear = (state: Bed['state']): void => {
      for (const e of mine(state)) if (e.form === 'regular') bed.sim.modules.enemies.remove(state, bed.sim.ctx, e.id, 'silent');
    };
    let tick = -1;
    let flock: Enemy[] = [];
    let heading: { x: number; y: number }[] = [];
    bed.toWave(data.number('ev_stampede_first_s') + data.number('ev_stampede_warn_s'), (state) => {
      clear(state);
      if (tick < 0 && flockOf(state).length > 0) {
        tick = state.clock.tick;
        flock = flockOf(state);
        heading = flock.map((e) => ({ x: e.ai['dx'] as number, y: e.ai['dy'] as number }));
      }
    });
    return { tick, flock, heading };
  }

  it('forms a flock of the stampede\'s size outside an edge when the stampede is due, and lays no stampede of the waves', () => {
    const bed = makeBed({ start: { level: id } });
    const { tick, flock, heading } = toSweep(bed);
    expect(tick).toBeGreaterThan(0);
    const range = data.tables.settings['ev_stampede_size'].value as { from: number; to: number };
    expect(flock.length).toBeGreaterThanOrEqual(range.from);
    expect(flock.length).toBeLessThanOrEqual(range.to);
    expect(flock.every((e) => e.form === 'event' && e.role === SWEEP_ROLE && e.spawnTick === flock[0]!.spawnTick)).toBe(true);
    // One heading for the whole flock, one of the four across the view; the enemies' hand locked it.
    expect(new Set(heading.map((h) => `${h.x},${h.y}`)).size).toBe(1);
    expect(SWEEP_EDGES.some((d) => d.x === heading[0]!.x && d.y === heading[0]!.y)).toBe(true);
    const started = bed.events.filter((e) => e.type === 'eventStarted');
    expect(started.filter((e) => e.type === 'eventStarted' && e.kind === 'stampede').length).toBe(1);
    // The lane is the flock's own mark (the card's name), laid for the stampede's warning; no lane of a
    // stampede of the waves was ever laid.
    expect(bed.events.some((e) => e.type === 'enemySpawned' && e.form === 'event' && e.body !== body.id)).toBe(false);
  }, RIDE_LIMIT_MS);

  it('marks the flock\'s lane for the stampede\'s warning from the tick it forms', () => {
    const bed = makeBed({ start: { level: id } });
    const attack = SWEEP_CARD.split(',')[0]!;
    let laid = -1;
    let liveAt = -1;
    const clear = (state: Bed['state']): void => {
      for (const e of mine(state)) if (e.form === 'regular') bed.sim.modules.enemies.remove(state, bed.sim.ctx, e.id, 'silent');
      const lane = state.hazards.find((h) => h.attack === attack);
      if (lane && laid < 0) {
        laid = state.clock.tick;
        liveAt = lane.liveAt;
        expect(lane.phase).toBe('tell');
      }
    };
    bed.toWave(data.number('ev_stampede_first_s') + data.number('ev_stampede_warn_s'), clear);
    expect(laid).toBeGreaterThan(0);
    expect(liveAt - laid).toBe(bed.sim.ctx.ticks(data.number('ev_stampede_warn_s')));
  }, RIDE_LIMIT_MS);

  // One ride in three tests, each a part of it, so that each stays well under the runner's own limit on a
  // loaded machine (the mapper's O696; as one test it took 3,783 ms inside a whole run), and each part names
  // the folder's limit of a ride beside (the lead's rule of Dec 3, 2026, 2:59 PM MT; ./driver.ts). MEASURED
  // inside two whole runs of Dec 3, 2026 (the second with other work beside it): 990 and 876 ms; 1,197 and
  // 1,119 ms; 1,828 and 1,863 ms.
  describe('a level with no flock runs its stampede as before', () => {
    const plain = levels.find((l) => sweepBody(data, l) === null)!;
    const bed = makeBed({ start: { level: `${plain.landCode}.${plain.level}` as LevelId } });
    const first = data.number('ev_stampede_first_s');
    let lane = false;
    const watch = (state: typeof bed.state): void => {
      if (state.hazards.some((h) => h.attack === 'Stampede lane')) lane = true;
    };

    it('half the way to the first stampede: no lane yet', () => {
      bed.toWave(first / 2, watch);
      expect(lane).toBe(false);
    }, RIDE_LIMIT_MS);

    it('three quarters of the way: no lane yet', () => {
      bed.toWave((first * 3) / 4, watch);
      expect(lane).toBe(false);
    }, RIDE_LIMIT_MS);

    it('by the end of the first stampede\'s warning its lane was on the ground', () => {
      bed.toWave(first + data.number('ev_stampede_warn_s'), watch);
      expect(lane).toBe(true);
    }, RIDE_LIMIT_MS);
  });
});
