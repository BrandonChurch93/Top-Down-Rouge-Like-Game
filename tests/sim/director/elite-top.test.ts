// An elite never enters at the window's top edge while another edge is clear (the manager's BUILD-41B, 6 (a);
// the lead's order of Dec 4, 2026, 1:26 AM MT): "the elite's arrival is a shown thing (the gold arrow, the
// arrival clip, the grace) and under the plates none of it is seen". For an elite's entry the top edge
// counts as blocked at its first arrival and at its return after a boss's fight: it passes to the next
// clear edge clockwise (ENEMIES-bosses.md l.71), with no draw more from the stream; where no other edge is
// clear the top is taken as before; the crowd keeps its four edges. (Its re-entry after it fell behind is
// the enemies' own: tests/sim/enemies/elite-top.test.ts.)
// The top edge: the side of the ring round the view that lies above the view's top, whole (aboveTop).
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { Vec } from '../../../src/sim/contract/index';
import { EDGES_CLOCKWISE, aboveTop, bodyRadius, eliteReturnPlace, eliteSlots, nearestEdge, pastTop, placeOnEdge, returnPlace, spawnPlace } from '../../../src/sim/director/index';
import type { ScreenEdge } from '../../../src/sim/director/index';
import { RIDE_LIMIT_MS, makeBed, mine } from './driver';

vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

/** Whole numbers that are only seeds of beds and counts of draws: no number of the game. */
const SEEDS = Array.from({ length: 24 }, (_, i) => i + 1);
const DRAWS = 400;

const first = makeBed();
const view = first.state.view;
const level = first.sim.data.level(first.state.meta.start.level);
const slot = 0;
const def = eliteSlots(first.sim.data, level)[slot]!;
const R = bodyRadius(first.sim.data, def.hpClass, def.form);
const out = settingNumber('spawn_ring_margin_L') + R;
const top = view.y - view.h / 2;
/** How far a place lies past the view's edge. */
const past = (p: Vec): number => Math.max(Math.abs(p.x - view.x) - view.w / 2, Math.abs(p.y - view.y) - view.h / 2);
/** The side of the ring a place lies on, the top first: a corner above the view's top is the top's. */
const edgeOf = (p: Vec): ScreenEdge => {
  if (p.y < top) return 'top';
  const dx = Math.abs(p.x - view.x) - view.w / 2;
  const dy = Math.abs(p.y - view.y) - view.h / 2;
  if (dx >= dy) return p.x > view.x ? 'right' : 'left';
  return 'bottom';
};
/** The share of the way along the ring's top side, as the clock's hand passes it (from the left to the right). */
const share = (p: Vec): number => Math.min(Math.max((p.x - (view.x - view.w / 2 - out)) / (view.w + out + out), 0), 1);
/** The place at a share of the way along an edge beside the view, as the clock's hand passes it. */
const along = (edge: ScreenEdge, s: number): Vec => {
  if (edge === 'right') return { x: view.x + view.w / 2 + out, y: top + s * view.h };
  if (edge === 'bottom') return { x: view.x + view.w / 2 - s * view.w, y: view.y + view.h / 2 + out };
  return { x: view.x - view.w / 2 - out, y: view.y + view.h / 2 - s * view.h };
};
const never = (): boolean => false;

describe('the top edge of the window, for an elite\'s entry', () => {
  it('is the side of the ring round the view that lies above the view\'s top, whole: the top side and the two ends of the upright sides above it', () => {
    const mid = (edge: ScreenEdge): Vec => placeOnEdge(first.state, edge, 0, 0, out);
    expect(aboveTop(first.state, mid('top'))).toBe(true);
    for (const edge of ['right', 'bottom', 'left'] as const) expect(aboveTop(first.state, mid(edge)), edge).toBe(false);
    // The corners of the ring above the view's top, and the upright sides down to the top's own line.
    for (const side of [-1, 1]) {
      const x = view.x + side * (view.w / 2 + out);
      expect(aboveTop(first.state, { x, y: top - out })).toBe(true);
      expect(aboveTop(first.state, { x, y: top - out / 2 })).toBe(true);
      expect(aboveTop(first.state, { x, y: top })).toBe(false);
    }
  });
});

describe('an elite\'s first arrival: a place drawn at the top passes to the next clear edge clockwise', () => {
  it('a place not at the top is the place drawn; one at the top lies on the right edge beside the view, the same share of the way along it; no draw more', () => {
    const a = makeBed();
    const b = makeBed();
    let tops = 0;
    for (let i = 0; i < DRAWS; i++) {
      const was = spawnPlace(a.state, a.sim.ctx, R)!;
      const got = pastTop(b.state, spawnPlace(b.state, b.sim.ctx, R)!, out, never);
      if (!aboveTop(a.state, was)) {
        expect(got).toEqual(was);
        continue;
      }
      tops += 1;
      expect(aboveTop(b.state, got)).toBe(false);
      expect(edgeOf(got)).toBe('right');
      expect(past(got)).toBeCloseTo(out);
      const want = along('right', share(was));
      expect(got.x).toBeCloseTo(want.x);
      expect(got.y).toBeCloseTo(want.y);
    }
    // The stream stood in step through every pass (each `was` above is the twin's own draw).
    expect(spawnPlace(a.state, a.sim.ctx, R)).toEqual(spawnPlace(b.state, b.sim.ctx, R));
    expect(tops).toBeGreaterThan(0);
    expect(tops).toBeLessThan(DRAWS);
    console.log(`ELITE TOP: of ${DRAWS} places drawn for an elite (${view.w} x ${view.h} L) ${tops} lay above the view's top and passed to the right edge`);
  });

  it('the next edge blocked: the one after it clockwise, edge by edge; with no other edge clear the top is taken as before', () => {
    const at: Vec = { x: view.x - view.w / 4, y: top - out };
    expect(aboveTop(first.state, at)).toBe(true);
    const order = ['right', 'bottom', 'left'] as const;
    for (let n = 0; n < order.length; n++) {
      const shut: readonly ScreenEdge[] = order.slice(0, n);
      const asked: ScreenEdge[] = [];
      const got = pastTop(first.state, at, out, (place) => {
        asked.push(edgeOf(place));
        return shut.includes(edgeOf(place));
      });
      expect(edgeOf(got), `${shut.join(', ')} blocked`).toBe(order[n]);
      expect(asked).toEqual(order.slice(0, n + 1));
      const want = along(order[n]!, share(at));
      expect(got.x).toBeCloseTo(want.x);
      expect(got.y).toBeCloseTo(want.y);
      expect(past(got)).toBeCloseTo(out);
    }
    expect(pastTop(first.state, at, out, () => true)).toEqual(at);
  });

  it('on the director\'s own step: an elite that falls due is born at no place above the view\'s top, and at the place drawn where that is not above it', () => {
    let tops = 0;
    let others = 0;
    for (const seed of SEEDS) {
      const a = makeBed({ seed });
      const b = makeBed({ seed });
      a.steps(1);
      b.steps(1);
      // The loop's own word for it, written by hand: the slot falls due on this tick.
      a.state.due.elites = [slot];
      a.state.clock.tick += 1;
      b.state.clock.tick += 1;
      a.sim.modules.director.spawn(a.state, a.sim.ctx);
      const was = spawnPlace(b.state, b.sim.ctx, R)!;
      const elite = a.state.enemies.find((e) => e.form === 'elite' || e.form === 'namedElite')!;
      expect(elite, `seed ${seed}`).toBeDefined();
      expect(aboveTop(a.state, elite.pos), `seed ${seed}`).toBe(false);
      if (aboveTop(b.state, was)) {
        tops += 1;
        const want = along('right', share(was));
        expect(elite.pos.x).toBeCloseTo(want.x);
        expect(elite.pos.y).toBeCloseTo(want.y);
      } else {
        others += 1;
        expect(elite.pos).toEqual(was);
      }
    }
    expect(tops).toBeGreaterThan(0);
    expect(others).toBeGreaterThan(0);
    console.log(`ELITE TOP: of ${SEEDS.length} beds' first elites ${tops} were drawn above the view's top and were born at the right edge; ${others} at the place drawn`);
  });

  it('the crowd keeps its four edges: a body of the waves is still born above the view\'s top', () => {
    const b = makeBed();
    let above = 0;
    // Before the level's first elite is due (its own time, of the data): only the waves lay bodies.
    const until = b.sim.ctx.ticks(level.eliteTimesS[0]!);
    while (above === 0 && b.state.clock.tick < until) {
      b.steps(1, (state, events) => {
        for (const e of events) if (e.type === 'enemySpawned' && aboveTop(state, e.pos)) above += 1;
      });
    }
    expect(mine(b.state).length).toBeGreaterThan(0);
    expect(mine(b.state).every((e) => e.form === 'regular')).toBe(true);
    expect(above).toBeGreaterThan(0);
  });
});

describe('an elite\'s return after a boss\'s fight: the top edge counts as blocked', () => {
  /** A place from the view's centre a quarter of the way to each edge from it: nearest that edge. */
  const near: Record<ScreenEdge, Vec> = {
    top: { x: view.w / 8, y: -view.h / 2 + view.h / 8 },
    right: { x: view.w / 2 - view.h / 8, y: view.h / 8 },
    bottom: { x: -view.w / 8, y: view.h / 2 - view.h / 8 },
    left: { x: -view.w / 2 + view.h / 8, y: -view.h / 8 },
  };

  it.each((['right', 'bottom', 'left'] as const).map((edge) => ({ edge })))('where it left nearest the $edge edge and that edge is clear: as before', ({ edge }) => {
    const left = near[edge];
    expect(eliteReturnPlace(first.state, left.x, left.y, out, never)).toEqual(returnPlace(first.state, left.x, left.y, out, never).place);
  });

  it('where it left nearest the top: the right edge, at the place on it nearest where it left', () => {
    const left = near.top;
    expect(nearestEdge(first.state, left.x, left.y)).toBe('top');
    const got = eliteReturnPlace(first.state, left.x, left.y, out, never);
    expect(edgeOf(got)).toBe('right');
    expect(got).toEqual(placeOnEdge(first.state, 'right', left.x, left.y, out));
    expect(past(got)).toBeCloseTo(out);
  });

  it('where it left above the view\'s top (off the screen): the place on the next edge is held to the top\'s own line, never above it', () => {
    const left: Vec = { x: view.w / 8, y: -view.h / 2 - out / 2 };
    const got = eliteReturnPlace(first.state, left.x, left.y, out, never);
    expect(edgeOf(got)).toBe('right');
    expect(aboveTop(first.state, got)).toBe(false);
    expect(got.y).toBeCloseTo(top);
  });

  it('where it left nearest the left and the left is blocked: past the top to the right, then the bottom', () => {
    const left = near.left;
    const asked: ScreenEdge[] = [];
    const got = eliteReturnPlace(first.state, left.x, left.y, out, (place) => {
      asked.push(edgeOf(place));
      return edgeOf(place) === 'left';
    });
    expect(edgeOf(got)).toBe('right');
    expect(asked).toEqual(['left', 'right']);
    const lower = eliteReturnPlace(first.state, left.x, left.y, out, (place) => edgeOf(place) === 'left' || edgeOf(place) === 'right');
    expect(edgeOf(lower)).toBe('bottom');
  });

  it.each(EDGES_CLOCKWISE.map((edge) => ({ edge })))('where it left nearest the $edge edge and no edge but the top is clear: the place it took before this rule (no elite is held back for it)', ({ edge }) => {
    const left = near[edge];
    const butTop = (place: Vec): boolean => edgeOf(place) !== 'top';
    const got = eliteReturnPlace(first.state, left.x, left.y, out, butTop);
    expect(got).toEqual(returnPlace(first.state, left.x, left.y, out, butTop).place);
    expect(edgeOf(got)).toBe('top');
    // And with every edge blocked, the nearest as if clear, as before.
    expect(eliteReturnPlace(first.state, left.x, left.y, out, () => true)).toEqual(returnPlace(first.state, left.x, left.y, out, () => true).place);
  });

  it('on the director\'s own step: an elite withdrawn where the top is nearest comes back at the right edge; one withdrawn nearest the bottom, at the bottom', () => {
    for (const edge of ['top', 'bottom'] as const) {
      const b = makeBed();
      const ctx = b.sim.ctx;
      b.steps(1);
      b.state.due.elites = [slot];
      b.state.clock.tick += 1;
      b.sim.modules.director.spawn(b.state, ctx);
      b.state.due.elites = [];
      const elite = b.state.enemies.find((e) => e.form === 'elite' || e.form === 'namedElite')!;
      // Where it stands as the warning takes it: by hand, nearest that edge.
      elite.pos = { x: b.state.view.x + near[edge].x, y: b.state.view.y + near[edge].y };
      elite.prev = { x: elite.pos.x, y: elite.pos.y };
      b.sim.modules.director.withdrawElites(b.state, ctx);
      expect(b.state.director.heldElites.length).toBe(1);
      b.state.director.own['returnAt'] = b.state.clock.tick + 1;
      const v = { x: b.state.view.x, y: b.state.view.y };
      b.state.clock.tick += 1;
      b.sim.modules.director.spawn(b.state, ctx);
      expect(b.state.director.heldElites.length).toBe(0);
      const r = b.state.enemies.find((e) => !e.gone && e.id !== elite.id && (e.form === 'elite' || e.form === 'namedElite'));
      if (!r) throw new Error('no elite came back');
      expect(aboveTop(b.state, r.pos), edge).toBe(false);
      const rel = { x: r.pos.x - v.x + view.x, y: r.pos.y - v.y + view.y };
      expect(edgeOf(rel), edge).toBe(edge === 'top' ? 'right' : 'bottom');
    }
  });
});
