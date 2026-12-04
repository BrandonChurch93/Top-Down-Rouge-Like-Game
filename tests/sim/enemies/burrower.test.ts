// The Burrower's hand (ENEMIES-behaviours.md l.460 to l.484): Erupt and Double Break. Every expected number
// is a card's own measure by its name or a setting of the data.
import { describe, expect, it } from 'vitest';
import { CLOCKWISE } from '../../../src/sim/contract/index';
import type { Enemy, Hazard, Vec } from '../../../src/sim/contract/index';
import { burrower, digging, eruptCap, secondSite, underground } from '../../../src/sim/enemies/burrower';
import type { Laid } from '../../../src/sim/enemies/frame';
import { keysOf } from '../../../src/sim/enemies/hand';
import { classOf, num } from '../../../src/sim/enemies/reads';
import { makeHandBed } from './handbed';
import type { HandBed } from './handbed';

const ERUPT = 'Erupt, Burrower';
const DOUBLE = 'Double Break, elite Burrower';
const LAND = 'LA2';
const BODY = 'Root Creeper';

const band = (heading: string): number => (num(heading, 'digFrom_L') + num(heading, 'digTo_L')) / 2;

/** A Burrower at the origin, the rider standing in the middle of its dig band to its right. */
function bedWith(form: 'regular' | 'elite'): { bed: HandBed; e: Enemy } {
  const bed = makeHandBed([burrower]);
  bed.rider({ x: band(form === 'elite' ? DOUBLE : ERUPT), y: 0 });
  return { bed, e: bed.put(LAND, BODY, form, { x: 0, y: 0 }) };
}

/** Run a body to the first tick of its next tell; its strip. */
function toTell(bed: HandBed, e: Enemy): Hazard {
  expect(bed.until(() => keysOf(e).st === 'tell')).toBe(true);
  return bed.hazardsOf(e)[0]!;
}

/** The capsule that lies in a strip of a length and a width, from a seam along a bearing. */
function strip(heading: string, seam: Vec, dir: Vec, len: number, width: number): unknown {
  const r = width / 2;
  const back = num(heading, 'seamBack_L');
  return { kind: 'capsule', x0: seam.x + dir.x * (r - back), y0: seam.y + dir.y * (r - back), x1: seam.x + dir.x * (len - r - back), y1: seam.y + dir.y * (len - r - back), r };
}

describe('Erupt, Burrower', () => {
  it('reads its measures by name', () => {
    for (const name of ['digFrom_L', 'digTo_L', 'dig_s', 'digCooldown_s', 'range_L', 'seamBack_L', 'tell_s', 'strike_s', 'stripLength_L', 'stripWidth_L', 'recovery_s', 'tougher_stripLength_L', 'tougher_stripWidth_L', 'tougher_digCooldown_s', 'cap', 'capLater', 'capThroughLand', 'windupKeys']) expect(num(ERUPT, name), name).toBeGreaterThan(0);
    for (const name of ['digFrom_L', 'digTo_L', 'dig_s', 'digCooldown_s', 'range_L', 'seamBack_L', 'secondSite_L', 'secondTravel_s', 'tell_s', 'secondTell_s', 'turn_deg', 'strike_s', 'stripLength_L', 'stripWidth_L', 'secondStripLength_L', 'secondStripWidth_L', 'recovery_s', 'windupKeys']) expect(num(DOUBLE, name), name).toBeGreaterThan(0);
    expect(num(ERUPT, 'digFrom_L')).toBeLessThan(num(ERUPT, 'range_L'));
    expect(num(ERUPT, 'range_L')).toBeLessThan(num(ERUPT, 'digTo_L'));
    expect(num(ERUPT, 'stripWidth_L')).toBeLessThan(num(ERUPT, 'stripLength_L'));
    expect(num(ERUPT, 'stripLength_L')).toBeLessThan(num(ERUPT, 'tougher_stripLength_L'));
    expect(num(ERUPT, 'stripWidth_L')).toBeLessThan(num(ERUPT, 'tougher_stripWidth_L'));
    expect(num(ERUPT, 'tougher_digCooldown_s')).toBeLessThan(num(ERUPT, 'digCooldown_s'));
    expect(num(DOUBLE, 'secondTell_s')).toBeLessThan(num(DOUBLE, 'tell_s'));
    expect(num(DOUBLE, 'secondStripLength_L')).toBeLessThan(num(DOUBLE, 'stripLength_L'));
    expect(num(ERUPT, 'windupKeys')).toBeLessThan(num(DOUBLE, 'windupKeys'));
    expect(num(ERUPT, 'cap')).toBeLessThan(num(ERUPT, 'capLater'));
    expect([classOf(ERUPT), classOf(DOUBLE)]).toEqual(['Hit', 'Hit']);
  });

  it('is the module\'s to move out of its dig band, in its cooldown, and while the host refuses', () => {
    const { bed, e } = bedWith('regular');
    const { state, ctx } = bed;
    for (const x of [num(ERUPT, 'digFrom_L') / 2, num(ERUPT, 'digTo_L') + num(ERUPT, 'digFrom_L')]) {
      bed.rider({ x, y: 0 });
      expect(burrower.think(state, ctx, e, bed.host)).toBe('free');
      expect(digging(e)).toBe(false);
    }
    bed.rider({ x: band(ERUPT), y: 0 });
    keysOf(e).cds[0] = state.clock.tick + 1;
    expect(burrower.think(state, ctx, e, bed.host)).toBe('free');
    keysOf(e).cds[0] = state.clock.tick;
    bed.allow.start = false;
    expect(burrower.think(state, ctx, e, bed.host)).toBe('free');
    expect(digging(e)).toBe(false);
    bed.allow.start = true;
    expect(burrower.think(state, ctx, e, bed.host)).toBe('busy');
    expect(digging(e)).toBe(true);
  });

  it('digs in sight, travels unseen at its Run to where the rider stood, warns a strip from behind its seam, and hurts once on it', () => {
    const { bed, e } = bedWith('regular');
    const { state, ctx } = bed;
    const k = keysOf(e);
    const sample = { ...state.rider.pos };
    bed.step();
    const digEnd = state.clock.tick + ctx.ticks(num(ERUPT, 'dig_s'));
    expect([digging(e), underground(e), k.st, e.targetable]).toEqual([true, false, 'move', true]);
    bed.step(digEnd - state.clock.tick - 1, () => {
      expect([digging(e), e.targetable, e.pos.x, state.hazards.length]).toEqual([true, true, 0, 0]);
    });
    // The rider leaves the point: the body goes where it stood when the dig began.
    const aside = { x: sample.x, y: num(ERUPT, 'range_L') / 2 };
    bed.rider(aside);
    e.contact = true;
    const stride = bed.host.stride(e, 'Run');
    bed.step();
    expect([digging(e), underground(e), e.targetable, e.contact, k.st]).toEqual([false, true, false, false, 'move']);
    expect(e.pos.x).toBeCloseTo(stride);
    expect(e.pos.y).toBe(0);
    let last = e.pos.x;
    const ring = (() => {
      expect(bed.until(() => {
        if (k.st === 'move') {
          expect([underground(e), e.targetable, e.contact]).toEqual([true, false, false]);
          expect(e.pos.x - last).toBeCloseTo(stride);
          last = e.pos.x;
        }
        return k.st === 'tell';
      })).toBe(true);
      return bed.hazardsOf(e)[0]!;
    })();
    const at = state.clock.tick;
    expect(underground(e)).toBe(false);
    expect(e.pos.x).toBeCloseTo(sample.x);
    expect(e.pos.y).toBe(0);
    expect(state.hazards).toEqual([ring]);
    expect([ring.id, ring.phase, ring.class, ring.once, ring.own['hand']]).toEqual([k.hz, 'tell', classOf(ERUPT), true, 'burrower.strip']);
    expect(ring.shape).toEqual(strip(ERUPT, e.pos, { x: 1, y: 0 }, num(ERUPT, 'stripLength_L'), num(ERUPT, 'stripWidth_L')));
    const tellEnd = at + ctx.ticks(num(ERUPT, 'tell_s'));
    expect([ring.liveAt, ring.endAt]).toEqual([tellEnd, tellEnd + ctx.ticks(num(ERUPT, 'strike_s'))]);
    // The first wind-up key hides the body; from the second it can be hit. No contact in the tell.
    const shown = at + Math.floor(ctx.ticks(num(ERUPT, 'tell_s')) / num(ERUPT, 'windupKeys'));
    expect(e.targetable).toBe(false);
    bed.step(shown - state.clock.tick - 1, () => expect([e.targetable, e.contact]).toEqual([false, false]));
    bed.step();
    expect(e.targetable).toBe(true);
    // The rider beside the strip takes nothing; on it, one hit on the tick the tell ends.
    bed.step(tellEnd - state.clock.tick - 1, () => expect(k.st).toBe('tell'));
    expect(bed.touches).toEqual([]);
    bed.rider({ x: e.pos.x, y: 0 });
    e.contact = true;
    bed.step();
    expect([k.st, e.contact, e.targetable]).toEqual(['strike', false, true]);
    expect(bed.touches.map((t) => [t.tick, t.id, t.class])).toEqual([[tellEnd, ring.id, classOf(ERUPT)]]);
    bed.step(ring.endAt - state.clock.tick);
    expect(k.st).toBe('recover');
    expect(bed.touches.length).toBe(1);
    const recEnd = ring.endAt + ctx.ticks(num(ERUPT, 'recovery_s'));
    bed.step(recEnd - state.clock.tick - 1, () => expect(k.st).toBe('recover'));
    // The dig's cooldown runs from the recovery's end.
    bed.rider({ x: e.pos.x + band(ERUPT), y: 0 });
    bed.step();
    expect([k.st, k.hz, digging(e)]).toEqual(['move', -1, false]);
    expect(k.cds[0]).toBe(recEnd + ctx.ticks(num(ERUPT, 'digCooldown_s')));
    bed.step(k.cds[0]! - state.clock.tick - 1, () => expect(digging(e)).toBe(false));
    bed.step();
    expect(digging(e)).toBe(true);
  });

  it('breaks out where a solid ends its travel, on the bearing sampled at the dig\'s start', () => {
    const { bed, e } = bedWith('regular');
    const { state } = bed;
    bed.rider({ x: 0, y: band(ERUPT) });
    bed.wall = () => 0;
    const ring = toTell(bed, e);
    expect(e.pos).toEqual({ x: 0, y: 0 });
    expect(ring.shape).toEqual(strip(ERUPT, { x: 0, y: 0 }, { x: 0, y: 1 }, num(ERUPT, 'stripLength_L'), num(ERUPT, 'stripWidth_L')));
    expect(state.hazards.length).toBe(1);
  });

  it('pops up harmlessly, with a new arrival grace, when the rider has left its range by the travel\'s end', () => {
    const { bed, e } = bedWith('regular');
    const { state, ctx } = bed;
    const k = keysOf(e);
    const sample = { ...state.rider.pos };
    bed.step();
    bed.rider({ x: sample.x + num(ERUPT, 'range_L') + num(ERUPT, 'digFrom_L'), y: 0 });
    const born = e.onScreenTick;
    expect(bed.until(() => !digging(e) && !underground(e))).toBe(true);
    expect(e.pos.x).toBeCloseTo(sample.x);
    expect([k.st, k.hz, e.targetable, state.hazards.length]).toEqual(['move', -1, true, 0]);
    expect(e.onScreenTick).toBe(state.clock.tick);
    expect(e.onScreenTick).toBeGreaterThan(born);
    expect(k.cds[0]).toBe(state.clock.tick + ctx.ticks(num(ERUPT, 'digCooldown_s')));
    expect(bed.touches).toEqual([]);
  });

  // BUILD-31 item 7 (e) (the manager, Dec 3, 2026, 12:23 PM MT; ENEMIES-behaviours.md l.466, "If no place
  // open when travel ends, pop up harmlessly with arrival grace rather than wait invulnerable").
  it('asks the land\'s place when its travel ends, with the strip it would lay, and not as the dig begins', () => {
    const { bed, e } = bedWith('regular');
    const { state, ctx } = bed;
    const asked: { tick: number; dug: boolean; under: boolean; laid: Laid[] }[] = [];
    bed.host.place = (b, laid) => {
      asked.push({ tick: state.clock.tick, dug: digging(b), under: underground(b), laid: laid ? [...laid()] : [] });
      return true;
    };
    bed.step();
    expect(digging(e)).toBe(true);
    let below = 0;
    expect(bed.until(() => {
      if (underground(e)) below += 1;
      return keysOf(e).st === 'tell';
    })).toBe(true);
    expect(below).toBeGreaterThan(0);
    const ring = bed.hazardsOf(e)[0]!;
    // Once, on the tick the travel ended and the tell began, the body still under the soil as it asked.
    expect(asked.map((a) => [a.tick, a.dug, a.under])).toEqual([[state.clock.tick, false, true]]);
    expect(asked[0]!.laid).toEqual([{ shape: ring.shape, from: ring.liveAt, to: ring.endAt }]);
    expect(ring.liveAt - state.clock.tick).toBe(ctx.ticks(num(ERUPT, 'tell_s')));
  });

  it('pops up harmlessly, with a new arrival grace, when no place is open as its travel ends', () => {
    const { bed, e } = bedWith('regular');
    const { state, ctx } = bed;
    const k = keysOf(e);
    const sample = { ...state.rider.pos };
    let asked = 0;
    let open = true;
    bed.host.place = () => {
      asked += 1;
      return open;
    };
    bed.step();
    expect([digging(e), asked]).toEqual([true, 0]);
    // The place goes while the body is under the soil: it had none from its dig to keep.
    expect(bed.until(() => underground(e))).toBe(true);
    open = false;
    const born = e.onScreenTick;
    expect(bed.until(() => !underground(e))).toBe(true);
    expect(asked).toBe(1);
    // Where its travel ended, clear of the rider who stands there still (l.462, "outside rider overlap").
    expect(e.pos.x).toBeCloseTo(sample.x - e.radius - ctx.data.number('rider_body_radius_L'));
    expect(e.pos.y).toBe(sample.y);
    expect([k.st, k.hz, e.targetable, state.hazards.length]).toEqual(['move', -1, true, 0]);
    expect(e.onScreenTick).toBe(state.clock.tick);
    expect(e.onScreenTick).toBeGreaterThan(born);
    expect(k.cds[0]).toBe(state.clock.tick + ctx.ticks(num(ERUPT, 'digCooldown_s')));
    expect(bed.seen.size).toBe(0);
    expect(bed.touches).toEqual([]);
  });

  it('pops up at the nearest free place, clear of the rider, when its place is not open', () => {
    const { bed, e } = bedWith('regular');
    const { state, ctx } = bed;
    const field = ctx.modules.field;
    const was = field.freePlace;
    const sample = { ...state.rider.pos };
    const clear = e.radius + ctx.data.number('rider_body_radius_L');
    try {
      // A field with no free place but one a body's radius up the screen from where it asks.
      field.freePlace = (_s, _c, pos, radius) => ({ x: pos.x, y: pos.y - radius });
      expect(bed.until(() => !digging(e) && !underground(e) && state.clock.tick > 1)).toBe(true);
      expect(state.hazards).toEqual([]);
      expect(keysOf(e).st).toBe('move');
      // That place lies on the rider's body: the body surfaces on its line from the rider, the two bodies clear.
      expect(e.pos.x).toBeCloseTo(sample.x);
      expect(e.pos.y).toBeCloseTo(sample.y - clear);
      expect(e.radius).toBeLessThan(clear);
    } finally {
      if (was) field.freePlace = was;
      else delete field.freePlace;
    }
  });

  it('holds one Erupt at a time, two on the later lands where the strips do not overlap', () => {
    const run = (land: number, gap: number): number => {
      const { bed, e } = bedWith('regular');
      const { state } = bed;
      state.meta.level = { ...state.meta.level, land };
      const other = bed.put(LAND, BODY, 'regular', { x: 0, y: gap });
      toTell(bed, e);
      // The second ends its travel a tick or more later, at the same point of the rider's.
      bed.until(() => !digging(other) && !underground(other));
      return state.hazards.length;
    };
    const early = num(ERUPT, 'capThroughLand');
    const { bed } = bedWith('regular');
    bed.state.meta.level = { ...bed.state.meta.level, land: early };
    expect(eruptCap(bed.state)).toBe(num(ERUPT, 'cap'));
    bed.state.meta.level = { ...bed.state.meta.level, land: early + 1 };
    expect(eruptCap(bed.state)).toBe(num(ERUPT, 'capLater'));
    const far = num(ERUPT, 'stripLength_L');
    expect(run(early, far)).toBe(num(ERUPT, 'cap'));
    expect(run(early + 1, far)).toBe(num(ERUPT, 'cap'));
  });

  it('lays two strips that lie apart on the later lands, and one of them before', () => {
    // Two bodies to the two sides of the rider, each stopped by a solid where it stands: two strips on one
    // line, a dig band apart.
    const run = (land: number): number[] => {
      const bed = makeHandBed([burrower]);
      const { state } = bed;
      state.meta.level = { ...state.meta.level, land };
      bed.rider({ x: 0, y: 0 });
      const a = bed.put(LAND, BODY, 'regular', { x: band(ERUPT), y: 0 });
      const b = bed.put(LAND, BODY, 'regular', { x: 0 - band(ERUPT), y: 0 });
      bed.wall = () => 0;
      toTell(bed, a);
      expect(keysOf(b).st === 'tell' || keysOf(b).cds[0]! > 0).toBe(true);
      return state.hazards.map((h) => h.ownerId - a.id);
    };
    expect(run(num(ERUPT, 'capThroughLand'))).toEqual([0]);
    expect(run(num(ERUPT, 'capThroughLand') + 1)).toEqual([0, 1]);
  });

  it('lays a longer, wider strip and rests less on a tougher level', () => {
    const { bed, e } = bedWith('regular');
    const { state, ctx, data } = bed;
    state.meta.level = { ...state.meta.level, level: data.number('tier2_from_level') };
    const ring = toTell(bed, e);
    expect(ring.shape).toEqual(strip(ERUPT, e.pos, { x: 1, y: 0 }, num(ERUPT, 'tougher_stripLength_L'), num(ERUPT, 'tougher_stripWidth_L')));
    expect(bed.until(() => keysOf(e).st === 'move')).toBe(true);
    expect(keysOf(e).cds[0]).toBe(state.clock.tick + ctx.ticks(num(ERUPT, 'tougher_digCooldown_s')));
  });

  it('loses its strip when it is killed in the tell, and digs later by every tick it is held', () => {
    const { bed, e } = bedWith('regular');
    const { state, ctx } = bed;
    bed.step();
    const digEnd = state.clock.tick + ctx.ticks(num(ERUPT, 'dig_s'));
    e.stunUntil = state.clock.tick + 2;
    bed.step(digEnd - state.clock.tick, () => expect([digging(e), e.targetable]).toEqual([true, true]));
    bed.step();
    expect([digging(e), underground(e)]).toEqual([false, true]);
    toTell(bed, e);
    expect(state.hazards.length).toBe(1);
    // Held in the tell's first key: it shows later by as many ticks.
    const held = 2;
    const shown = state.clock.tick + Math.floor(ctx.ticks(num(ERUPT, 'tell_s')) / num(ERUPT, 'windupKeys')) + held;
    e.stunUntil = state.clock.tick + held + 1;
    bed.step(shown - state.clock.tick - 1, () => expect(e.targetable).toBe(false));
    bed.step();
    expect(e.targetable).toBe(true);
    bed.kill(e);
    bed.step();
    expect(state.hazards).toEqual([]);
    expect(bed.touches).toEqual([]);
  });
});

describe('Double Break, elite Burrower', () => {
  it('breaks out twice: a second, shorter dig to a site by the first, a second strip turned a quarter with the clock, and no third', () => {
    const { bed, e } = bedWith('elite');
    const { state, ctx } = bed;
    const k = keysOf(e);
    const first = toTell(bed, e);
    const seam = { ...e.pos };
    const at = state.clock.tick;
    expect(first.shape).toEqual(strip(DOUBLE, seam, { x: 1, y: 0 }, num(DOUBLE, 'stripLength_L'), num(DOUBLE, 'stripWidth_L')));
    const tellEnd = at + ctx.ticks(num(DOUBLE, 'tell_s'));
    expect([first.liveAt, first.endAt]).toEqual([tellEnd, tellEnd + ctx.ticks(num(DOUBLE, 'strike_s'))]);
    const shown = at + Math.floor(ctx.ticks(num(DOUBLE, 'tell_s')) / num(DOUBLE, 'windupKeys'));
    bed.step(shown - at - 1, () => expect(e.targetable).toBe(false));
    bed.step();
    expect(e.targetable).toBe(true);
    // The rider steps off the strip's line, against the clock of it, in the emergence range: the second site
    // lies toward it, and the travel's bearing is not the second strip's.
    const off = 0 - CLOCKWISE;
    bed.rider({ x: seam.x, y: seam.y + off * num(DOUBLE, 'range_L') / 2 });
    const recEnd = first.endAt + ctx.ticks(num(DOUBLE, 'recovery_s'));
    bed.step(recEnd - state.clock.tick - 1, () => expect(digging(e)).toBe(false));
    expect(secondSite(state, ctx, e)).toEqual({ x: seam.x, y: seam.y + off * num(DOUBLE, 'secondSite_L') });
    bed.step();
    // The second dig: in sight, the same time; no cooldown yet.
    expect([digging(e), e.targetable, k.st]).toEqual([true, true, 'move']);
    const digEnd = recEnd + ctx.ticks(num(DOUBLE, 'dig_s'));
    bed.step(digEnd - state.clock.tick - 1, () => expect(digging(e)).toBe(true));
    bed.step();
    expect(underground(e)).toBe(true);
    const second = toTell(bed, e);
    const at2 = state.clock.tick;
    expect(at2).toBeLessThanOrEqual(digEnd + ctx.ticks(num(DOUBLE, 'secondTravel_s')));
    expect(e.pos.x).toBeCloseTo(seam.x);
    expect(e.pos.y).toBeCloseTo(seam.y + off * num(DOUBLE, 'secondSite_L'));
    // The first bearing ran along x; a quarter with the clock of it runs along y by the sign of the clock.
    const got = second.shape as { x0: number; y0: number; x1: number; y1: number; r: number };
    const want = strip(DOUBLE, e.pos, { x: 0, y: CLOCKWISE }, num(DOUBLE, 'secondStripLength_L'), num(DOUBLE, 'secondStripWidth_L')) as typeof got;
    for (const key of ['x0', 'y0', 'x1', 'y1', 'r'] as const) expect(got[key], key).toBeCloseTo(want[key]);
    const tellEnd2 = at2 + ctx.ticks(num(DOUBLE, 'secondTell_s'));
    expect([second.liveAt, second.endAt]).toEqual([tellEnd2, tellEnd2 + ctx.ticks(num(DOUBLE, 'strike_s'))]);
    // The rider on the second strip, ahead of the new seam: one hit of it.
    bed.rider({ x: e.pos.x, y: e.pos.y + CLOCKWISE * num(DOUBLE, 'secondStripLength_L') / 2 });
    bed.step(second.endAt - state.clock.tick);
    expect(bed.touches.map((t) => [t.tick, t.id])).toEqual([[tellEnd2, second.id]]);
    const recEnd2 = second.endAt + ctx.ticks(num(DOUBLE, 'recovery_s'));
    bed.step(recEnd2 - state.clock.tick - 1, () => expect(k.st).toBe('recover'));
    bed.step();
    // No third emergence: the cooldown runs from the final recovery.
    expect([k.st, digging(e), state.hazards.length]).toEqual(['move', false, 0]);
    expect(k.cds[0]).toBe(recEnd2 + ctx.ticks(num(DOUBLE, 'digCooldown_s')));
  });

  it('ends its second travel at the card\'s time, short of the site, and breaks out there', () => {
    const { bed, e } = bedWith('elite');
    const { state, ctx, data } = bed;
    const first = toTell(bed, e);
    const seam = { ...e.pos };
    bed.rider({ x: seam.x, y: seam.y + num(DOUBLE, 'range_L') / 2 });
    const recEnd = first.endAt + ctx.ticks(num(DOUBLE, 'recovery_s'));
    bed.step(recEnd - state.clock.tick);
    expect(digging(e)).toBe(true);
    // A body slowed so that its Run makes half the way to the site in the travel's time.
    const run = bed.host.stride(e, 'Run') * data.stepHz;
    e.slowMult = num(DOUBLE, 'secondSite_L') / 2 / (run * num(DOUBLE, 'secondTravel_s'));
    expect(e.slowMult).toBeLessThan(1);
    const travelEnd = recEnd + ctx.ticks(num(DOUBLE, 'dig_s')) + ctx.ticks(num(DOUBLE, 'secondTravel_s'));
    toTell(bed, e);
    expect(state.clock.tick).toBe(travelEnd);
    expect(e.pos.y - seam.y).toBeGreaterThan(0);
    expect(e.pos.y - seam.y).toBeLessThan(num(DOUBLE, 'secondSite_L'));
  });

  it('skips the second when the rider has left the emergence range, and rests from the first recovery', () => {
    const { bed, e } = bedWith('elite');
    const { state, ctx } = bed;
    const first = toTell(bed, e);
    bed.rider({ x: e.pos.x, y: num(DOUBLE, 'range_L') + num(DOUBLE, 'secondSite_L') });
    expect(secondSite(state, ctx, e)).toBeNull();
    const recEnd = first.endAt + ctx.ticks(num(DOUBLE, 'recovery_s'));
    bed.step(recEnd - state.clock.tick);
    expect([keysOf(e).st, digging(e)]).toEqual(['move', false]);
    expect(keysOf(e).cds[0]).toBe(recEnd + ctx.ticks(num(DOUBLE, 'digCooldown_s')));
  });

  it('asks one place for both breaks: as the first travel ends, and never for the second', () => {
    const { bed, e } = bedWith('elite');
    const { state, ctx } = bed;
    const places: { tick: number; nth: unknown }[] = [];
    const rooms: number[] = [];
    bed.host.place = (b) => {
      places.push({ tick: state.clock.tick, nth: (b.ai['burrower'] as { nth: number }).nth });
      return true;
    };
    bed.host.room = () => {
      rooms.push(state.clock.tick);
      return true;
    };
    const first = toTell(bed, e);
    const told = state.clock.tick;
    expect(places).toEqual([{ tick: told, nth: 0 }]);
    expect(rooms).toEqual([]);
    const seam = { ...e.pos };
    bed.rider({ x: seam.x, y: seam.y + num(DOUBLE, 'range_L') / 2 });
    bed.step(first.endAt + ctx.ticks(num(DOUBLE, 'recovery_s')) - state.clock.tick);
    expect(digging(e)).toBe(true);
    expect(bed.until(() => keysOf(e).st === 'tell')).toBe(true);
    // The second strip asks its way out alone (l.477, "Reserve one place across both").
    expect(places).toEqual([{ tick: told, nth: 0 }]);
    expect(rooms).toEqual([state.clock.tick]);
  });

  it('keeps its place under the cap through its second dig, and pops up harmlessly where the second site is lost', () => {
    const { bed, e } = bedWith('elite');
    const { state, ctx } = bed;
    const first = toTell(bed, e);
    const seam = { ...e.pos };
    bed.rider({ x: seam.x, y: seam.y + num(DOUBLE, 'range_L') / 2 });
    bed.step(first.endAt + ctx.ticks(num(DOUBLE, 'recovery_s')) - state.clock.tick);
    expect(digging(e)).toBe(true);
    // A regular a strip's length off ends its travel while the elite digs: no place under the cap.
    const other = bed.put(LAND, BODY, 'regular', { x: seam.x, y: seam.y + num(DOUBLE, 'range_L') / 2 + band(ERUPT) });
    bed.wall = (b) => (b === other ? 0 : 1);
    expect(bed.until(() => keysOf(other).cds[0]! > 0)).toBe(true);
    expect([keysOf(other).st, bed.hazardsOf(other).length]).toEqual(['move', 0]);
    // The rider leaves the range while the elite travels: a harmless emergence, the cooldown from it.
    expect(bed.until(() => underground(e))).toBe(true);
    bed.rider({ x: seam.x, y: seam.y + num(DOUBLE, 'range_L') + num(DOUBLE, 'digTo_L') });
    expect(bed.until(() => !underground(e))).toBe(true);
    expect([keysOf(e).st, state.hazards.length, e.targetable]).toEqual(['move', 0, true]);
    expect(e.onScreenTick).toBe(state.clock.tick);
    expect(keysOf(e).cds[0]).toBe(state.clock.tick + ctx.ticks(num(DOUBLE, 'digCooldown_s')));
  });
});
