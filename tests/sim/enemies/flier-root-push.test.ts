// O347 (work/OWED.md, D's row): a root and a push in the travel of the Flier's Dive, on the module's own bed
// (./driver.ts: the real enemies module, a stub for every other). ENEMIES-behaviours.md l.28: "Ignore external
// push during authored strike travel. Root stops a regular or elite's travel, not its tell. If Root interrupts
// a travelling strike, stop the body, clear the unreached mark immediately and enter Recovery at the stop
// point"; BALANCE-build.md LR80: "A root stops travel and nothing else: a tell runs on". The Dive's card:
// l.440 to l.446; the Echo Dive's: l.451 to l.457. No number of the game is typed: every expected number is
// a card's own measure by its name, a setting of the data, or what a twin body does that nothing was laid on.
import { describe, expect, it } from 'vitest';
import { sharedStatus } from '../../../src/sim/contract/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import { keysOf } from '../../../src/sim/enemies/hand';
import { bodyId, enemies, planNumber } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, hazardsOf, makeBed } from './driver';
import type { Bed } from './driver';

const DIVE = 'Dive, Flier';
const ECHO = 'Echo Dive, elite Flier';
const LAND = 'LA1';
const BODY = 'Rookery Gargoyle';

type Form = 'regular' | 'elite';
const headingOf = (form: Form): string => (form === 'elite' ? ECHO : DIVE);
const mid = (heading: string): number => (num(heading, 'rangeFrom_L') + num(heading, 'range_L')) / 2;
/** The hand's bag on the body (src/sim/enemies/flier.ts, Play): the locked point, the tick the feet touch, the dive under way. */
const playOf = (e: Enemy): { px: number; py: number; downAt: number; nth: number } => e.ai['flier'] as { px: number; py: number; downAt: number; nth: number };
const shareOf = (bed: Bed, e: Enemy): number => enemies.pushShare!(bed.state, bed.ctx, e);
/** The share of a push a regular of a class takes while it moves (BALANCE-build.md l.100, l.101). */
const classShare = (e: Enemy): number => (e.hpClass === 'Heavy' ? planNumber('heavy_regular_push_share') : 1);
const ticksOf = (bed: Bed, heading: string, name: string): number => bed.ctx.ticks(num(heading, name));
/** Long enough for a body that stands where its card's "When" holds to begin: its arrival grace and the far delay. */
const waitOf = (bed: Bed): number => bed.ctx.ticks(bed.data.number('arrival_grace_s')) + bed.ctx.ticks(bed.data.number('despawn_far_delay_s'));

/** A Flier with the rider standing in the middle of its card's range, to its right. */
function bedWith(form: Form): { bed: Bed; e: Enemy } {
  const bed = makeBed();
  const rider = bed.state.rider.pos;
  return { bed, e: bed.put(bodyId(bed.data, LAND, BODY), form, { x: rider.x - mid(headingOf(form)), y: rider.y }) };
}

/** Step until the body's card stands in a stage; false when it did not within the wait and the card's own times. */
function until(bed: Bed, e: Enemy, st: 'tell' | 'strike' | 'recover' | 'move', form: Form): boolean {
  const h = headingOf(form);
  const most = waitOf(bed) + ticksOf(bed, h, 'tell_s') + ticksOf(bed, h, 'strike_s') + ticksOf(bed, h, 'recovery_s');
  for (let i = 0; i < most && keysOf(e).st !== st; i++) bed.step();
  return keysOf(e).st === st;
}

/** A push written as a weapon writes it (SharedStatus.push), across the way the body looks. */
function shove(bed: Bed, e: Enemy): Vec {
  const d = bed.data.number('control_push_cap_L');
  const push = { x: 0 - keysOf(e).fy * d, y: keysOf(e).fx * d };
  sharedStatus(e).push = { ...push, tick: bed.state.clock.tick };
  return push;
}

/** A root as the weapons write it (src/sim/weapons/frame.ts: SharedStatus.rootUntil, and no speed while it lasts). */
function root(bed: Bed, e: Enemy, ticks: number): void {
  sharedStatus(e).rootUntil = bed.state.clock.tick + ticks;
  e.slowMult = 0;
}

/** The root's end as the weapons write it: the key gone, the speed whole again. */
function unroot(e: Enemy): void {
  delete sharedStatus(e).rootUntil;
  e.slowMult = 1;
}

const ringsOf = (bed: Bed, e: Enemy): string[] => hazardsOf(bed, e).filter((h) => h.phase !== 'spent').map((h) => h.phase);

describe('O347, the Flier\'s Dive: a push in its strike (ENEMIES-behaviours.md l.28)', () => {
  it('no push moves the dive: the body comes down tick for tick as a twin no push was written on; the tell and the Recovery keep the class\'s push', () => {
    const a = bedWith('regular');
    const b = bedWith('regular');
    expect(until(a.bed, a.e, 'tell', 'regular')).toBe(true);
    expect(until(b.bed, b.e, 'tell', 'regular')).toBe(true);
    const own = classShare(a.e);
    expect(own).toBeGreaterThan(0);
    // The tell is not planted: the shadow drifts in it (l.441), and the class's push stands.
    expect(shareOf(a.bed, a.e), 'in the tell').toBe(own);
    expect(until(a.bed, a.e, 'strike', 'regular')).toBe(true);
    expect(until(b.bed, b.e, 'strike', 'regular')).toBe(true);
    expect(a.bed.state.clock.tick).toBe(b.bed.state.clock.tick);
    expect(a.e.pos).toEqual(b.e.pos);
    let descent = 0;
    let landed = 0;
    while (keysOf(a.e).st === 'strike') {
      const down = a.bed.state.clock.tick >= playOf(a.e).downAt;
      expect(shareOf(a.bed, a.e), 'in the strike').toBe(0);
      // The circle of a push asks the same share: nothing is left to wait on the body.
      enemies.push!(a.bed.state, a.bed.ctx, a.bed.state.rider.pos, a.bed.state.view.w, a.bed.data.number('control_push_cap_L'));
      expect(sharedStatus(a.e).push).toBeUndefined();
      // A writer that did not ask: the push is taken and moves nothing.
      const push = shove(a.bed, a.e);
      expect(Math.abs(push.x) + Math.abs(push.y)).toBeGreaterThan(0);
      a.bed.step();
      b.bed.step();
      expect(sharedStatus(a.e).push).toBeUndefined();
      expect(a.e.pos, `tick ${a.bed.state.clock.tick}`).toEqual(b.e.pos);
      expect(keysOf(a.e).st).toBe(keysOf(b.e).st);
      if (down) landed += 1;
      else descent += 1;
    }
    // Both parts of the strike were played: the descent and the landed window.
    expect(descent).toBeGreaterThan(0);
    expect(landed).toBeGreaterThan(0);
    // It landed on its locked point.
    expect(a.e.pos).toEqual({ x: playOf(a.e).px, y: playOf(a.e).py });
    // "Full push" in the Recovery (l.444): a push that waits is applied whole.
    expect(keysOf(a.e).st).toBe('recover');
    expect(shareOf(a.bed, a.e), 'in the Recovery').toBe(own);
    const before = { ...a.e.pos };
    const push = shove(a.bed, a.e);
    a.bed.step();
    expect(a.e.pos.x - before.x).toBeCloseTo(push.x);
    expect(a.e.pos.y - before.y).toBeCloseTo(push.y);
  }, RIDE_LIMIT_MS);
});

describe('O347, the Flier\'s Dive: a root (ENEMIES-behaviours.md l.28; BALANCE-build.md LR80)', () => {
  for (const form of ['regular', 'elite'] as const) {
    it(`${form}: a root in the descent stops the body where it is, clears its ring and begins the Recovery there`, () => {
      const { bed, e } = bedWith(form);
      const h = headingOf(form);
      const k = keysOf(e);
      expect(until(bed, e, 'strike', form)).toBe(true);
      // The descent: the feet have not touched, the ring is still the tell's.
      expect(bed.state.clock.tick).toBeLessThan(playOf(e).downAt);
      expect(ringsOf(bed, e)).toEqual(['tell']);
      const at = { ...e.pos };
      root(bed, e, ticksOf(bed, h, 'strike_s'));
      bed.step();
      expect(e.pos).toEqual(at);
      expect(e.vel).toEqual({ x: 0, y: 0 });
      expect(k.st).toBe('recover');
      expect(e.act?.state).toBe('recover');
      expect(k.until).toBe(bed.state.clock.tick + ticksOf(bed, h, 'recovery_s'));
      expect(ringsOf(bed, e)).toEqual([]);
      // The Recovery is spent where the body stopped, and no ring comes back in it.
      const end = k.until;
      while (bed.state.clock.tick < end - 1) {
        bed.step();
        expect(k.st).toBe('recover');
        expect(e.pos).toEqual(at);
        expect(ringsOf(bed, e)).toEqual([]);
      }
    }, RIDE_LIMIT_MS);
  }

  it('a root that lands in the tell and holds past its end: the tell runs its whole time where the body is, and the descent is stopped on its first tick', () => {
    const { bed, e } = bedWith('regular');
    const k = keysOf(e);
    expect(until(bed, e, 'tell', 'regular')).toBe(true);
    const end = k.until;
    const point = { x: playOf(e).px, y: playOf(e).py };
    root(bed, e, ticksOf(bed, DIVE, 'tell_s') + ticksOf(bed, DIVE, 'strike_s'));
    const at = { ...e.pos };
    // Far from its point still: the way the descent would have to go.
    expect(Math.abs(at.x - point.x) + Math.abs(at.y - point.y)).toBeGreaterThan(0);
    let told = 0;
    while (bed.state.clock.tick < end - 1) {
      bed.step();
      // "Root stops ... travel, not its tell": the tell's end stands, its ring is shown, the shadow does not drift.
      expect(k.st).toBe('tell');
      expect(k.until).toBe(end);
      expect(ringsOf(bed, e)).toEqual(['tell']);
      expect(e.pos).toEqual(at);
      told += 1;
    }
    expect(told).toBeGreaterThan(0);
    bed.step();
    expect(bed.state.clock.tick).toBe(end);
    expect(k.st).toBe('recover');
    expect(k.until).toBe(end + ticksOf(bed, DIVE, 'recovery_s'));
    expect(e.pos).toEqual(at);
    expect(ringsOf(bed, e)).toEqual([]);
  }, RIDE_LIMIT_MS);

  it('a root after the feet touched stops nothing: the disk and the stages run as a twin\'s that no root holds', () => {
    const a = bedWith('regular');
    const b = bedWith('regular');
    for (const { bed, e } of [a, b]) {
      expect(until(bed, e, 'strike', 'regular')).toBe(true);
      while (bed.state.clock.tick < playOf(e).downAt) bed.step();
      expect(keysOf(e).st).toBe('strike');
      expect(ringsOf(bed, e)).toEqual(['live']);
    }
    root(a.bed, a.e, ticksOf(a.bed, DIVE, 'strike_s') + ticksOf(a.bed, DIVE, 'recovery_s'));
    let ticks = 0;
    while (keysOf(b.e).st !== 'move') {
      a.bed.step();
      b.bed.step();
      if (keysOf(b.e).st === 'move') break;
      expect(keysOf(a.e).st).toBe(keysOf(b.e).st);
      expect(keysOf(a.e).until).toBe(keysOf(b.e).until);
      expect(ringsOf(a.bed, a.e)).toEqual(ringsOf(b.bed, b.e));
      expect(a.e.pos).toEqual(b.e.pos);
      ticks += 1;
    }
    expect(ticks).toBeGreaterThan(0);
  }, RIDE_LIMIT_MS);

  // The descent's last step is travel as its first is: the feet touch at the end of it (l.443). A twin no
  // root holds says which tick that is; no tick of it is typed.
  it('a root on the tick of the descent\'s last step: the step is not gone, the ring is cleared and the Recovery begins there', () => {
    const a = bedWith('regular');
    const b = bedWith('regular');
    expect(until(a.bed, a.e, 'strike', 'regular')).toBe(true);
    expect(until(b.bed, b.e, 'strike', 'regular')).toBe(true);
    const point = { x: playOf(b.e).px, y: playOf(b.e).py };
    expect({ x: playOf(a.e).px, y: playOf(a.e).py }).toEqual(point);
    // The twin's descent, a tick ahead of the body's: when the twin's next step lands it, the body's last step is next.
    b.bed.step();
    let steps = 0;
    while (b.e.pos.x !== point.x || b.e.pos.y !== point.y) {
      a.bed.step();
      b.bed.step();
      steps += 1;
      expect(keysOf(b.e).st).toBe('strike');
    }
    expect(steps).toBeGreaterThan(0);
    const at = { ...a.e.pos };
    expect(at).not.toEqual(point);
    expect(keysOf(a.e).st).toBe('strike');
    expect(ringsOf(a.bed, a.e)).toEqual(['tell']);
    root(a.bed, a.e, ticksOf(a.bed, DIVE, 'strike_s'));
    a.bed.step();
    expect(a.e.pos).toEqual(at);
    expect(keysOf(a.e).st).toBe('recover');
    expect(keysOf(a.e).until).toBe(a.bed.state.clock.tick + ticksOf(a.bed, DIVE, 'recovery_s'));
    expect(ringsOf(a.bed, a.e)).toEqual([]);
  }, RIDE_LIMIT_MS);

  it('the elite\'s second dive is still tested after a first that a root stopped (l.451)', () => {
    const { bed, e } = bedWith('elite');
    const k = keysOf(e);
    expect(until(bed, e, 'strike', 'elite')).toBe(true);
    expect(bed.state.clock.tick).toBeLessThan(playOf(e).downAt);
    root(bed, e, ticksOf(bed, ECHO, 'strike_s'));
    bed.step();
    expect(k.st).toBe('recover');
    expect(playOf(e).nth).toBe(0);
    unroot(e);
    // The rider rides off to the middle of the card's range from the stopped shadow.
    bed.state.rider.pos = { x: e.pos.x + mid(ECHO), y: e.pos.y };
    const end = k.until;
    while (bed.state.clock.tick < end) bed.step();
    expect(k.st).toBe('tell');
    expect(playOf(e).nth).toBe(1);
    expect(k.until).toBe(end + ticksOf(bed, ECHO, 'secondTell_s'));
    expect(ringsOf(bed, e)).toEqual(['tell']);
  }, RIDE_LIMIT_MS);
});
