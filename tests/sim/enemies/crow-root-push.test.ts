// O347 (work/OWED.md, D's row): a root and a push in the travel of the Crow Sweep, on the module's own bed
// (./driver.ts: the real enemies module, a stub for every other). The card, ENEMIES-behaviours.md l.118: "No
// knockback during crossing, ordinary push if hit before launch"; l.28: "Ignore external push during authored
// strike travel. Root stops a regular or elite's travel, not its tell. If Root interrupts a travelling
// strike, stop the body, clear the unreached mark immediately and enter Recovery at the stop point";
// BALANCE-build.md LR80. No number of the game is typed: every expected number is the card's own measure by
// its name, a setting of the data, or what a twin flock does that nothing was laid on.
import { describe, expect, it } from 'vitest';
import { sharedStatus } from '../../../src/sim/contract/index';
import type { Enemy, Hazard, Vec } from '../../../src/sim/contract/index';
import { keysOf } from '../../../src/sim/enemies/hand';
import { bodyId, enemies, planNumber } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, makeBed } from './driver';
import type { Bed } from './driver';

const SWEEP = 'Crow Sweep, Carrion Crow-Swarm event only';
const LAND = 'LA1';
const BODY = 'Carrion Crow-Swarm';

interface Flock { bed: Bed; flock: Enemy[] }

/** A flock of two ranks, three abreast, outside the left edge of the view and heading right; the rider far off its lane. */
function flockOf(): Flock {
  const bed = makeBed();
  const { state, data } = bed;
  const edge = state.view.x - state.view.w / 2;
  const out = data.number('spawn_ring_margin_L');
  const id = bodyId(data, LAND, BODY);
  state.rider.pos = { x: state.view.x, y: state.view.y + state.view.h / 2 - num(SWEEP, 'frontDepth_L') };
  const flock: Enemy[] = [];
  for (const rank of [0, 1]) {
    for (const file of [-1, 0, 1]) {
      const e = bed.put(id, 'event', { x: edge - out, y: state.view.y }, 1, { x: 1, y: 0 });
      e.pos = { x: edge - out - rank * e.radius * 2, y: state.view.y + file * e.radius * 2 };
      e.prev = { ...e.pos };
      flock.push(e);
    }
  }
  return { bed, flock };
}

const bandOf = (bed: Bed): Hazard | undefined => bed.state.hazards.find((h) => h.own['hand'] === 'crow.band' && h.phase !== 'spent');
const shareOf = (bed: Bed, e: Enemy): number => enemies.pushShare!(bed.state, bed.ctx, e);
/** The share of a push a regular of a class takes while it moves (BALANCE-build.md l.100, l.101). */
const classShare = (e: Enemy): number => (e.hpClass === 'Heavy' ? planNumber('heavy_regular_push_share') : 1);
/** The longest a flock waits for its lane and warns: the arrival grace, the far delay and the event's warning. */
const waitOf = (bed: Bed): number => bed.ctx.ticks(bed.data.number('arrival_grace_s')) + bed.ctx.ticks(bed.data.number('despawn_far_delay_s')) + bed.ctx.ticks(bed.data.number('ev_stampede_warn_s'));

/** Step until every body of the flock stands in a stage; false when it did not within the wait. */
function until(f: Flock, st: 'tell' | 'strike'): boolean {
  const all = (): boolean => f.flock.every((o) => keysOf(o).st === st) && bandOf(f.bed) !== undefined;
  for (let i = 0; i < waitOf(f.bed) && !all(); i++) f.bed.step();
  return all();
}

/** A push written as a weapon writes it (SharedStatus.push), across the way the body flies. */
function shove(bed: Bed, e: Enemy): Vec {
  const d = bed.data.number('control_push_cap_L');
  const push = { x: 0 - keysOf(e).dy * d, y: keysOf(e).dx * d };
  sharedStatus(e).push = { ...push, tick: bed.state.clock.tick };
  return push;
}

/** A root as the weapons write it (src/sim/weapons/frame.ts: SharedStatus.rootUntil, and no speed while it lasts). */
function root(bed: Bed, e: Enemy, ticks: number): void {
  sharedStatus(e).rootUntil = bed.state.clock.tick + ticks;
  e.slowMult = 0;
}

/** The ticks of the whole card from its launch: the crossing and the Recovery. */
const cardTicks = (bed: Bed): number => bed.ctx.ticks(num(SWEEP, 'travelTime_s')) + bed.ctx.ticks(num(SWEEP, 'recovery_s'));

describe('O347, the Crow Sweep: a push (ENEMIES-behaviours.md l.118)', () => {
  it('"ordinary push if hit before launch": a body of the flock takes its class\'s push whole in the tell', () => {
    const f = flockOf();
    expect(until(f, 'tell')).toBe(true);
    const e = f.flock[0]!;
    const own = classShare(e);
    expect(own).toBeGreaterThan(0);
    expect(shareOf(f.bed, e)).toBe(own);
    const before = { ...e.pos };
    const push = shove(f.bed, e);
    expect(Math.abs(push.x) + Math.abs(push.y)).toBeGreaterThan(0);
    f.bed.step();
    expect(keysOf(e).st).toBe('tell');
    expect(e.pos.x - before.x).toBeCloseTo(push.x * own);
    expect(e.pos.y - before.y).toBeCloseTo(push.y * own);
  }, RIDE_LIMIT_MS);

  it('"no knockback during crossing": no push moves a body in its crossing, tick for tick with a twin flock no push was written on', () => {
    const a = flockOf();
    const b = flockOf();
    expect(until(a, 'strike')).toBe(true);
    expect(until(b, 'strike')).toBe(true);
    expect(a.bed.state.clock.tick).toBe(b.bed.state.clock.tick);
    const e = a.flock[0]!;
    const twin = b.flock[0]!;
    let ticks = 0;
    let live = 0;
    while (keysOf(e).st === 'strike') {
      if (bandOf(a.bed)?.phase === 'live') live += 1;
      expect(shareOf(a.bed, e), 'in the crossing').toBe(0);
      // The circle of a push asks the same share: nothing is left to wait on any body of the flock.
      enemies.push!(a.bed.state, a.bed.ctx, e.pos, a.bed.state.view.w, a.bed.data.number('control_push_cap_L'));
      for (const o of a.flock) expect(sharedStatus(o).push).toBeUndefined();
      // A writer that did not ask: the push is taken and moves nothing.
      const push = shove(a.bed, e);
      expect(Math.abs(push.x) + Math.abs(push.y)).toBeGreaterThan(0);
      a.bed.step();
      b.bed.step();
      expect(sharedStatus(e).push).toBeUndefined();
      a.flock.forEach((o, i) => expect(o.pos, `tick ${a.bed.state.clock.tick}, body ${i}`).toEqual(b.flock[i]!.pos));
      expect(keysOf(e).st).toBe(keysOf(twin).st);
      expect(bandOf(a.bed)?.shape).toEqual(bandOf(b.bed)?.shape);
      ticks += 1;
    }
    // The whole crossing was played, from the launch outside the edge through the band's live time to its end.
    expect(ticks).toBeGreaterThan(live);
    expect(live).toBeGreaterThan(0);
    expect(keysOf(e).st).toBe('recover');
    // Past the band's end the body takes its class's push again (the frame asks a hand in a tell or a strike alone).
    expect(shareOf(a.bed, e)).toBe(classShare(e));
  }, RIDE_LIMIT_MS);
});

describe('O347, the Crow Sweep: a root (ENEMIES-behaviours.md l.28; BALANCE-build.md LR80)', () => {
  it('a root in the crossing stops that body where it is and begins its Recovery there; the flock flies on and its band stays as a twin flock\'s', () => {
    const a = flockOf();
    const b = flockOf();
    expect(until(a, 'strike')).toBe(true);
    expect(until(b, 'strike')).toBe(true);
    // Into the view, so that the band is live and the stop is inside the screen.
    while (bandOf(a.bed)!.phase !== 'live') {
      a.bed.step();
      b.bed.step();
    }
    const e = a.flock[0]!;
    const k = keysOf(e);
    const at = { ...e.pos };
    root(a.bed, e, cardTicks(a.bed));
    a.bed.step();
    b.bed.step();
    expect(e.pos).toEqual(at);
    expect(e.vel).toEqual({ x: 0, y: 0 });
    expect(k.st).toBe('recover');
    expect(e.act?.state).toBe('recover');
    const end = a.bed.state.clock.tick + a.bed.ctx.ticks(num(SWEEP, 'recovery_s'));
    expect(k.until).toBe(end);
    // The others fly on as the twin's, and the band is theirs: live, where the twin's is.
    a.flock.slice(1).forEach((o, i) => {
      expect(keysOf(o).st).toBe('strike');
      expect(o.pos).toEqual(b.flock[i + 1]!.pos);
    });
    expect(bandOf(a.bed)?.phase).toBe('live');
    expect(bandOf(a.bed)?.shape).toEqual(bandOf(b.bed)?.shape);
    // The Recovery is spent where the body stopped; at its end the body leaves as every crow: no kill, no reward.
    while (a.bed.state.clock.tick < end - 1) {
      a.bed.step();
      b.bed.step();
      expect(e.gone).toBe(false);
      expect(k.st).toBe('recover');
      expect(e.pos).toEqual(at);
      a.flock.slice(1).forEach((o, i) => expect(o.pos).toEqual(b.flock[i + 1]!.pos));
    }
    a.bed.step();
    expect(e.gone || !a.bed.state.enemies.includes(e)).toBe(true);
    expect(a.bed.events.filter((ev) => ev.type === 'enemyKilled')).toEqual([]);
    expect(a.bed.calls.drops).toEqual([]);
    expect(a.bed.calls.chests).toEqual([]);
  }, RIDE_LIMIT_MS);

  it('a root on the whole flock clears its band at once ("clear the unreached mark immediately")', () => {
    const f = flockOf();
    expect(until(f, 'strike')).toBe(true);
    while (bandOf(f.bed)!.phase !== 'live') f.bed.step();
    const at = f.flock.map((o) => ({ ...o.pos }));
    for (const o of f.flock) root(f.bed, o, cardTicks(f.bed));
    f.bed.step();
    expect(bandOf(f.bed)).toBeUndefined();
    f.flock.forEach((o, i) => {
      expect(keysOf(o).st).toBe('recover');
      expect(o.pos).toEqual(at[i]);
    });
    // No band comes back while the stopped flock recovers.
    const end = keysOf(f.flock[0]!).until;
    while (f.bed.state.clock.tick < end - 1) {
      f.bed.step();
      expect(bandOf(f.bed)).toBeUndefined();
    }
  }, RIDE_LIMIT_MS);

  it('a root that lands before the launch and holds past it: the tell runs its whole time, and the crossing is stopped on its first tick', () => {
    const a = flockOf();
    const b = flockOf();
    expect(until(a, 'tell')).toBe(true);
    expect(until(b, 'tell')).toBe(true);
    const e = a.flock[0]!;
    const k = keysOf(e);
    const launch = bandOf(a.bed)!.own['launch'] as number;
    expect(launch).toBe(bandOf(b.bed)!.own['launch']);
    expect(launch).toBeGreaterThan(a.bed.state.clock.tick);
    root(a.bed, e, launch - a.bed.state.clock.tick + cardTicks(a.bed));
    const at = { ...e.pos };
    while (a.bed.state.clock.tick < launch - 1) {
      a.bed.step();
      b.bed.step();
      // "Root stops ... travel, not its tell": the band's times and the body's stage are the twin's.
      expect(k.st).toBe('tell');
      expect(k.until).toBe(keysOf(b.flock[0]!).until);
      expect(bandOf(a.bed)?.liveAt).toBe(bandOf(b.bed)?.liveAt);
      expect(bandOf(a.bed)?.own['launch']).toBe(launch);
    }
    a.bed.step();
    b.bed.step();
    expect(keysOf(b.flock[0]!).st).toBe('strike');
    expect(k.st).toBe('recover');
    expect(e.pos).toEqual(at);
    a.flock.slice(1).forEach((o, i) => {
      expect(keysOf(o).st).toBe('strike');
      expect(o.pos).toEqual(b.flock[i + 1]!.pos);
    });
  }, RIDE_LIMIT_MS);

  it('a root in the flight out past the far edge, after the band\'s end, stops the body the same way: its Recovery where it stands, then gone with no kill', () => {
    const f = flockOf();
    expect(until(f, 'strike')).toBe(true);
    const e = f.flock[0]!;
    const k = keysOf(e);
    // The band reaches the far edge: the flock is harmless and flies on out of the screen.
    while (k.st === 'strike') f.bed.step();
    expect(k.st).toBe('recover');
    expect(bandOf(f.bed)).toBeUndefined();
    const was = { ...e.pos };
    f.bed.step();
    expect(e.gone).toBe(false);
    expect(Math.abs(e.pos.x - was.x) + Math.abs(e.pos.y - was.y)).toBeGreaterThan(0);
    const at = { ...e.pos };
    root(f.bed, e, cardTicks(f.bed));
    f.bed.step();
    expect(e.pos).toEqual(at);
    const end = f.bed.state.clock.tick + f.bed.ctx.ticks(num(SWEEP, 'recovery_s'));
    expect(k.until).toBe(end);
    while (f.bed.state.clock.tick < end - 1) {
      f.bed.step();
      expect(e.gone).toBe(false);
      expect(e.pos).toEqual(at);
    }
    f.bed.step();
    expect(e.gone || !f.bed.state.enemies.includes(e)).toBe(true);
    expect(f.bed.events.filter((ev) => ev.type === 'enemyKilled')).toEqual([]);
  }, RIDE_LIMIT_MS);
});
