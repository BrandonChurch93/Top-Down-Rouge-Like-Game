// The elites' way back (game-plan/ENEMIES-bosses.md l.71): "through the screen edge nearest where it left
// ... If that edge is blocked, it enters from the next clear edge going clockwise" (clockwise as the player
// sees it: the manager, Dec 2, 2026, 9:39 PM MT, point 8 (a)); "If an elite falls due during a fight, the
// boss goes first and the elite arrives 0.50 s after the waves resume."
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { enemyById } from '../../../src/sim/contract/index';
import type { Vec } from '../../../src/sim/contract/index';
import { attacking } from '../../../src/sim/enemies/index';
import { EDGES_CLOCKWISE, eliteSlots, nearestEdge, placeOnEdge, returnPlace } from '../../../src/sim/director/index';
import type { ScreenEdge } from '../../../src/sim/director/index';
import { makeBed, mine } from './driver';

const bed = makeBed();
const state = bed.state;
const view = state.view;
const out = settingNumber('spawn_ring_margin_L') + settingNumber('enemy_elite_body_radius_L');
/** A place from the view's centre a quarter of the way to each edge from it: nearest that edge. */
const near: Record<ScreenEdge, Vec> = {
  top: { x: view.w / 8, y: -view.h / 2 + view.h / 8 },
  right: { x: view.w / 2 - view.h / 8, y: view.h / 8 },
  bottom: { x: -view.w / 8, y: view.h / 2 - view.h / 8 },
  left: { x: -view.w / 2 + view.h / 8, y: -view.h / 8 },
};
/** How far a place lies past the view's edge. */
const past = (p: Vec): number => Math.max(Math.abs(p.x - view.x) - view.w / 2, Math.abs(p.y - view.y) - view.h / 2);
/** The edge a place on the spawn edge lies past. */
const edgeOf = (p: Vec): ScreenEdge => {
  const dx = Math.abs(p.x - view.x) - view.w / 2;
  const dy = Math.abs(p.y - view.y) - view.h / 2;
  if (dx >= dy) return p.x > view.x ? 'right' : 'left';
  return p.y > view.y ? 'bottom' : 'top';
};

describe('the edge an elite comes back through', () => {
  it('the four edges are named as the player sees them: the top is the lesser y, where the HUD strip lies', () => {
    const mid = (edge: ScreenEdge): Vec => placeOnEdge(state, edge, 0, 0, out);
    expect(mid('top').y).toBeLessThan(view.y);
    expect(mid('bottom').y).toBeGreaterThan(view.y);
    expect(mid('right').x).toBeGreaterThan(view.x);
    expect(mid('left').x).toBeLessThan(view.x);
    // The camera's own word for the top: the strip lowers the top side of the rectangle from view.y - h / 2.
    expect(mid('top').y).toBeCloseTo(view.y - view.h / 2 - out);
  });

  it('clockwise as the player sees it: each edge to the next turns the way a clock\'s hand does on a screen whose y grows downward', () => {
    expect([...EDGES_CLOCKWISE].sort()).toEqual(['bottom', 'left', 'right', 'top']);
    EDGES_CLOCKWISE.forEach((edge, i) => {
      const next = EDGES_CLOCKWISE[(i + 1) % EDGES_CLOCKWISE.length]!;
      const a = placeOnEdge(state, edge, 0, 0, out);
      const b = placeOnEdge(state, next, 0, 0, out);
      // From the view's centre: the turn from a to b. With y downward a positive cross product is a turn to
      // the right hand, the way of the clock; and it is a quarter turn (no part of b along a).
      const ax = a.x - view.x;
      const ay = a.y - view.y;
      const bx = b.x - view.x;
      const by = b.y - view.y;
      expect(ax * by - ay * bx, `${edge} to ${next}`).toBeGreaterThan(0);
      expect(ax * bx + ay * by, `${edge} to ${next}`).toBeCloseTo(0);
    });
    // Said once in plain words, against the screen: from the top the hand goes to the right, then down, then left.
    const from = EDGES_CLOCKWISE.indexOf('top');
    expect(EDGES_CLOCKWISE.map((_, i) => EDGES_CLOCKWISE[(from + i) % EDGES_CLOCKWISE.length])).toEqual(['top', 'right', 'bottom', 'left']);
  });

  it.each(EDGES_CLOCKWISE.map((edge) => ({ edge })))('where it left nearest the $edge edge: that edge when clear, the place on it nearest where it left', ({ edge }) => {
    const left = near[edge];
    expect(nearestEdge(state, left.x, left.y)).toBe(edge);
    const back = returnPlace(state, left.x, left.y, out, () => false);
    expect(back.edge).toBe(edge);
    expect(edgeOf(back.place)).toBe(edge);
    // The whole body past the edge, level with where it left.
    expect(past(back.place)).toBeCloseTo(out);
    if (edge === 'left' || edge === 'right') expect(back.place.y - view.y).toBeCloseTo(left.y);
    else expect(back.place.x - view.x).toBeCloseTo(left.x);
  });

  it.each(EDGES_CLOCKWISE.map((edge, i) => ({ edge, i })))('the $edge edge blocked: the next clear edge going clockwise, edge by edge', ({ edge, i }) => {
    const left = near[edge];
    const order = EDGES_CLOCKWISE.map((_, turn) => EDGES_CLOCKWISE[(i + turn) % EDGES_CLOCKWISE.length]!);
    // Block the nearest edge, then the next clockwise too, and so on: each time it takes the first one left.
    for (let n = 1; n < order.length; n++) {
      const shut = order.slice(0, n);
      const asked: ScreenEdge[] = [];
      const back = returnPlace(state, left.x, left.y, out, (place) => {
        asked.push(edgeOf(place));
        return shut.includes(edgeOf(place));
      });
      expect(back.edge, `${shut.join(', ')} blocked`).toBe(order[n]);
      expect(edgeOf(back.place)).toBe(order[n]);
      expect(past(back.place)).toBeCloseTo(out);
      // It asked the edges in the clock's order and no farther than the first clear one.
      expect(asked).toEqual(order.slice(0, n + 1));
      // On the edge it takes, the place nearest where it left.
      const want = placeOnEdge(state, order[n]!, left.x, left.y, out);
      expect(back.place).toEqual(want);
    }
    // Never the other way round: with the nearest edge blocked it is not the edge before it on the clock.
    const before = EDGES_CLOCKWISE[(i + EDGES_CLOCKWISE.length - 1) % EDGES_CLOCKWISE.length];
    expect(returnPlace(state, left.x, left.y, out, (place) => edgeOf(place) === edge).edge).not.toBe(before);
    // All four blocked: none is dropped, it takes the nearest as if clear.
    const all = returnPlace(state, left.x, left.y, out, () => true);
    expect(all.edge).toBe(edge);
    expect(all.place).toEqual(placeOnEdge(state, edge, left.x, left.y, out));
  });
});

describe('an elite that falls due in a fight', () => {
  it('waits while the boss goes first, and arrives elite_resume_delay_s after the waves resume', () => {
    const b = makeBed();
    const ctx = b.sim.ctx;
    const director = b.sim.modules.director;
    const level = b.sim.data.level(b.state.meta.start.level);
    const slot = 0;
    b.steps(1);
    // The loop's own words for it, written by hand: the slot falls due on a tick the clock is held for a fight.
    b.state.clock.held = 'fight';
    b.state.due.elites = [slot];
    director.spawn(b.state, ctx);
    b.state.due.elites = [];
    // The boss goes first: while the fight holds the clock the director is called and no elite arrives.
    const held = ctx.ticks(settingNumber('elite_resume_delay_s')) * 2;
    for (let i = 0; i < held; i++) {
      b.state.clock.tick += 1;
      director.spawn(b.state, ctx);
    }
    expect(b.state.enemies.some((e) => e.form === 'elite' || e.form === 'namedElite')).toBe(false);
    // The middle boss dies: the waves resume.
    b.state.clock.held = 'none';
    director.resume(b.state, ctx);
    const resumed = b.state.clock.tick;
    b.steps(ctx.ticks(settingNumber('elite_resume_delay_s')) + 1);
    const arrived = b.events.filter((e) => e.type === 'eliteArrived');
    expect(arrived.length).toBe(1);
    const elite = b.state.enemies.find((e) => e.form === 'elite' || e.form === 'namedElite')!;
    expect(elite.body).toBe(eliteSlots(b.sim.data, level)[slot]!.body);
    expect(elite.spawnTick).toBe(resumed + ctx.ticks(settingNumber('elite_resume_delay_s')));
    // And it is not owed again by this: the slot is counted as come.
    expect(b.state.director.eliteSlot).toBe(slot + 1);
  });
});

describe('an elite that comes back with no cooldown left', () => {
  it('waits arrival_grace_s from the tick it is on the screen before it may attack, and attacks on that tick', () => {
    const b = makeBed();
    const ctx = b.sim.ctx;
    const hz = b.sim.data.stepHz;
    const level = b.sim.data.level(b.state.meta.start.level);
    const clear = (state: typeof b.state): void => {
      if (state.clock.wave % hz !== 0) return;
      for (const e of mine(state)) if (e.form === 'regular') b.sim.modules.enemies.remove(state, ctx, e.id, 'silent');
    };
    b.toWave(level.eliteTimesS[0]!, clear);
    b.steps(1);
    const arrived = b.events.find((e) => e.type === 'eliteArrived');
    if (!arrived || arrived.type !== 'eliteArrived') throw new Error('no elite arrived');
    // It leaves from past the edge, before it was ever on the screen: it has played no card, no cooldown runs.
    const first = enemyById(b.state, arrived.id)!;
    expect(first.onScreenTick).toBeLessThan(0);
    expect(attacking(first)).toBe(false);
    const stood = { x: first.pos.x, y: first.pos.y };
    b.sim.modules.director.withdrawElites(b.state, ctx);
    expect(b.state.director.heldElites.length).toBe(1);
    b.state.director.own['returnAt'] = b.state.clock.tick + 1;
    let back: number | null = null;
    while (back === null) {
      b.steps(1, clear);
      const e = [...b.events].reverse().find((x) => x.type === 'eliteReturned');
      if (e && e.type === 'eliteReturned') back = e.id;
    }
    // Contract 3, E13: the event says where it stood when it left.
    const left = b.events.find((x) => x.type === 'eliteWithdrawn');
    if (!left || left.type !== 'eliteWithdrawn') throw new Error('no elite withdrew');
    expect(left.pos).toEqual(stood);
    const r = enemyById(b.state, back)!;
    // Beside the rider at once, in reach of every card of his: only the grace holds him.
    const rider = b.state.rider.pos;
    r.pos = { x: rider.x - r.radius - r.radius, y: rider.y + r.radius };
    r.slowMult = 0;
    let began = -1;
    while (began < 0) {
      b.steps(1, clear);
      if (attacking(enemyById(b.state, back)!)) began = b.state.clock.tick;
    }
    expect(r.onScreenTick).toBeGreaterThanOrEqual(r.spawnTick);
    expect(began).toBe(r.onScreenTick + ctx.ticks(settingNumber('arrival_grace_s')));
  });
});
