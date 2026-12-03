// The Flier's hand (ENEMIES-behaviours.md l.434 to l.458): Dive and Echo Dive. Every expected number is a
// card's own measure by its name or a setting of the data.
import { describe, expect, it } from 'vitest';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import { diveCap, flier, landing, ringOf, ringRadius } from '../../../src/sim/enemies/flier';
import { keysOf } from '../../../src/sim/enemies/hand';
import { classOf, num } from '../../../src/sim/enemies/reads';
import { makeHandBed } from './handbed';
import type { HandBed } from './handbed';

const DIVE = 'Dive, Flier';
const ECHO = 'Echo Dive, elite Flier';
const LAND = 'LA1';
const BODY = 'Rookery Gargoyle';

/** The orbit's distance (ENEMIES-behaviours.md l.436), the data's setting. */
const ORBIT = (): number => makeHandBed([flier]).ctx.data.number('flier_orbit_L');

const mid = (heading: string): number => (num(heading, 'rangeFrom_L') + num(heading, 'range_L')) / 2;

/** A Flier at the origin, the rider standing in the middle of its range to its right. */
function bedWith(form: 'regular' | 'elite'): { bed: HandBed; e: Enemy } {
  const bed = makeHandBed([flier]);
  bed.rider({ x: mid(form === 'elite' ? ECHO : DIVE), y: 0 });
  return { bed, e: bed.put(LAND, BODY, form, { x: 0, y: 0 }) };
}

describe('Dive, Flier', () => {
  it('reads its measures by name', () => {
    for (const name of ['rangeFrom_L', 'range_L', 'cooldown_s', 'lead_s', 'leadCap_L', 'tell_s', 'strike_s', 'descent_s', 'ringRadius_L', 'recovery_s', 'tougher_ringRadius_L', 'cap', 'capLater', 'capLaterFromLand']) expect(num(DIVE, name), name).toBeGreaterThan(0);
    for (const name of ['rangeFrom_L', 'range_L', 'cooldown_s', 'tell_s', 'secondTell_s', 'strike_s', 'descent_s', 'ringRadius_L', 'secondRingRadius_L', 'recovery_s']) expect(num(ECHO, name), name).toBeGreaterThan(0);
    expect(num(DIVE, 'rangeFrom_L')).toBeLessThan(num(DIVE, 'range_L'));
    expect(num(DIVE, 'descent_s')).toBeLessThan(num(DIVE, 'strike_s'));
    expect(num(DIVE, 'ringRadius_L')).toBeLessThan(num(DIVE, 'tougher_ringRadius_L'));
    expect(num(ECHO, 'secondRingRadius_L')).toBeLessThan(num(ECHO, 'ringRadius_L'));
    expect(num(ECHO, 'secondTell_s')).toBeLessThan(num(ECHO, 'tell_s'));
    expect(num(DIVE, 'cap')).toBeLessThan(num(DIVE, 'capLater'));
    expect([classOf(DIVE), classOf(ECHO)]).toEqual(['Hit', 'Hit']);
  });

  it('runs round the rider at its orbit while it plays no card, by its side, and never throws a touch hit', () => {
    const orbit = ORBIT();
    for (const side of [1, -1]) {
      for (const x of [num(DIVE, 'rangeFrom_L') / 2, orbit, num(DIVE, 'range_L') + num(DIVE, 'rangeFrom_L')]) {
        const { bed, e } = bedWith('regular');
        const { state, ctx } = bed;
        const k = keysOf(e);
        k.side = side;
        // No dive: its cooldown runs for the whole of the walk.
        k.cds[0] = state.clock.tick + ctx.ticks(num(DIVE, 'cooldown_s')) + ctx.ticks(num(DIVE, 'cooldown_s'));
        bed.rider({ x, y: 0 });
        const stride = bed.host.stride(e, 'Run');
        const far = (): number => Math.sqrt((e.pos.x - x) * (e.pos.x - x) + e.pos.y * e.pos.y);
        const from = far();
        let turned = 0;
        // As many ticks as bring it to the ring from where it stands, and as many again along it.
        const ticks = Math.ceil(Math.abs(from - orbit) / stride) + ctx.ticks(num(DIVE, 'cooldown_s'));
        for (let i = 0; i < ticks; i++) {
          const was = { ...e.pos };
          const gap = Math.abs(far() - orbit);
          e.contact = true;
          expect(flier.think(state, ctx, e, bed.host)).toBe('busy');
          expect(e.contact).toBe(false);
          expect(k.st).toBe('move');
          // One stride of its Run a tick, and never farther from the ring than it was (but by the ring's bend).
          expect(Math.sqrt((e.pos.x - was.x) * (e.pos.x - was.x) + (e.pos.y - was.y) * (e.pos.y - was.y))).toBeCloseTo(stride);
          expect(Math.abs(far() - orbit)).toBeLessThanOrEqual(Math.max(gap, stride * stride / orbit));
          // The turn round the rider: the side of the way from the rider to the body the step lies on.
          turned += (was.x - x) * (e.pos.y - was.y) - was.y * (e.pos.x - was.x);
          // It faces the rider.
          expect(k.fx * (x - e.pos.x) + k.fy * (0 - e.pos.y)).toBeCloseTo(far());
        }
        expect(far(), `from ${from}`).toBeCloseTo(orbit, 1);
        expect(Math.sign(turned)).toBe(side);
      }
    }
  });

  it('locks a Landing ring on the rider for its tell, drifts to it, lands in it, and hurts once from touchdown to the strike\'s end', () => {
    const { bed, e } = bedWith('regular');
    const { state, ctx } = bed;
    const k = keysOf(e);
    const point = { ...state.rider.pos };
    bed.step();
    const at = state.clock.tick;
    expect(k.st).toBe('tell');
    const ring = ringOf(state, e)!;
    expect(state.hazards).toEqual([ring]);
    expect([ring.phase, ring.class, ring.once, ring.own['hand']]).toEqual(['tell', classOf(DIVE), true, 'flier.ring']);
    expect(ring.shape).toEqual({ kind: 'circle', x: point.x, y: point.y, r: num(DIVE, 'ringRadius_L') });
    const tellEnd = at + ctx.ticks(num(DIVE, 'tell_s'));
    expect([ring.liveAt, ring.endAt]).toEqual([tellEnd + ctx.ticks(num(DIVE, 'descent_s')), tellEnd + ctx.ticks(num(DIVE, 'strike_s'))]);
    // The shadow drifts toward the point at its Run and never past it; the point never moves with the rider.
    const stride = bed.host.stride(e, 'Run');
    bed.step();
    expect(e.pos.x).toBeCloseTo(stride);
    bed.step(tellEnd - state.clock.tick - 1, () => {
      expect(k.st).toBe('tell');
      expect(e.pos.x).toBeLessThanOrEqual(point.x);
      expect(e.contact).toBe(false);
    });
    // The harmless descent: the rider under the body takes nothing until the feet touch.
    bed.step(ring.liveAt - state.clock.tick - 1, () => expect(bed.touches).toEqual([]));
    bed.step();
    expect(k.st).toBe('strike');
    expect(e.pos.x).toBeCloseTo(point.x);
    expect(e.pos.y).toBeCloseTo(point.y);
    expect(bed.touches.map((t) => [t.tick, t.id, t.class])).toEqual([[ring.liveAt, ring.id, classOf(DIVE)]]);
    bed.step(ring.endAt - state.clock.tick);
    expect(k.st).toBe('recover');
    expect(state.hazards).toEqual([]);
    // The recovery at the mark, then free with its cooldown.
    bed.rider({ x: point.x + num(DIVE, 'range_L') + num(DIVE, 'range_L'), y: 0 });
    bed.step(ctx.ticks(num(DIVE, 'recovery_s')) - 1, () => expect(k.st).toBe('recover'));
    bed.step();
    expect(k.st).toBe('move');
    // Aloft and free again, it sets out for its orbit on that tick (the rider stands beyond it, to its right).
    expect(e.pos.x).toBeCloseTo(point.x + bed.host.stride(e, 'Run'));
    expect(k.cds[0]).toBe(state.clock.tick + ctx.ticks(num(DIVE, 'cooldown_s')));
    expect(bed.touches.length).toBe(1);
    // In range again: no new dive before the cooldown's end.
    bed.rider({ x: point.x + mid(DIVE), y: 0 });
    bed.step(k.cds[0]! - state.clock.tick - 1, () => expect(k.st).toBe('move'));
    bed.step();
    expect(k.st).toBe('tell');
  });

  it('leads the rider by its last velocity, the lead capped, and takes the nearest open point within the cap or waits', () => {
    const { bed, e } = bedWith('regular');
    const { state, ctx } = bed;
    const at = { ...state.rider.pos };
    const slow = num(DIVE, 'leadCap_L') / num(DIVE, 'lead_s') / 2;
    state.rider.vel = { x: 0, y: slow };
    expect(landing(state, ctx, e)).toEqual({ x: at.x, y: at.y + slow * num(DIVE, 'lead_s') });
    state.rider.vel = { x: 0, y: slow * (num(DIVE, 'cap') + num(DIVE, 'capLater') + num(DIVE, 'capLaterFromLand')) };
    const capped = landing(state, ctx, e)!;
    expect(capped.x).toBeCloseTo(at.x);
    expect(capped.y).toBeCloseTo(at.y + num(DIVE, 'leadCap_L'));
    // A blocked point: the field's nearest open point is taken within the cap of the rider, else it waits.
    state.rider.vel = { x: 0, y: 0 };
    const field = ctx.modules.field as { freePlace?: (s: unknown, c: unknown, p: Vec, r: number) => Vec };
    const was = field.freePlace;
    const radii: number[] = [];
    field.freePlace = (_s, _c, p, r) => {
      radii.push(r);
      return { x: p.x, y: p.y + num(DIVE, 'leadCap_L') };
    };
    expect(landing(state, ctx, e)).toEqual({ x: at.x, y: at.y + num(DIVE, 'leadCap_L') });
    expect(radii).toEqual([e.radius]);
    field.freePlace = (_s, _c, p) => ({ x: p.x, y: p.y + num(DIVE, 'leadCap_L') + num(DIVE, 'leadCap_L') });
    expect(landing(state, ctx, e)).toBeNull();
    bed.step();
    // The field's own rule back: the modules of the fixture are shared by the beds of this file.
    if (was) field.freePlace = was;
    else delete field.freePlace;
    expect(keysOf(e).st).toBe('move');
    expect(state.hazards).toEqual([]);
  });

  it('holds its dives to its cap, to the later cap from the later land, and never where the rings would overlap', () => {
    const diving = (later: boolean, moved: number): number => {
      const bed = makeHandBed([flier]);
      if (later) bed.state.meta.level = { ...bed.state.meta.level, land: num(DIVE, 'capLaterFromLand') };
      bed.rider({ x: mid(DIVE), y: 0 });
      const first = bed.put(LAND, BODY, 'regular', { x: 0, y: 0 });
      bed.step();
      expect(keysOf(first).st).toBe('tell');
      // The rider goes on; a second Flier in range of its new place.
      bed.rider({ x: mid(DIVE) + moved, y: 0 });
      const second = bed.put(LAND, BODY, 'regular', { x: mid(DIVE) + moved, y: mid(DIVE) });
      bed.step();
      expect(diveCap(bed.state)).toBe(later ? num(DIVE, 'capLater') : num(DIVE, 'cap'));
      return [first, second].filter((o) => keysOf(o).st === 'tell').length;
    };
    const clear = num(DIVE, 'ringRadius_L') + num(DIVE, 'ringRadius_L');
    expect([diving(false, clear), diving(true, clear), diving(true, clear - num(DIVE, 'leadCap_L'))]).toEqual([num(DIVE, 'cap'), num(DIVE, 'capLater'), num(DIVE, 'cap')]);
  });

  it('lays a wider ring on a tougher level, loses its ring when it is killed, and starts none while the host refuses', () => {
    const { bed, e } = bedWith('regular');
    const { state, ctx, data } = bed;
    bed.allow.start = false;
    bed.step();
    expect(keysOf(e).st).toBe('move');
    bed.allow.start = true;
    state.meta.level = { ...state.meta.level, level: data.number('tier2_from_level') };
    expect(ringRadius(state, ctx, e, 0)).toBe(num(DIVE, 'tougher_ringRadius_L'));
    bed.step();
    expect(ringOf(state, e)!.shape).toEqual({ kind: 'circle', x: state.rider.pos.x, y: 0, r: num(DIVE, 'tougher_ringRadius_L') });
    bed.kill(e);
    bed.step(ctx.ticks(num(DIVE, 'tell_s')) + ctx.ticks(num(DIVE, 'strike_s')));
    expect(bed.touches).toEqual([]);
    expect(state.hazards).toEqual([]);
  });

  it('makes what is left of its way in the descent, and lands later by every tick it is held', () => {
    const { bed, e } = bedWith('regular');
    const { state } = bed;
    // A body that cannot drift in its tell: the whole way is the descent's.
    bed.wall = () => (keysOf(e).st === 'tell' ? 0 : 1);
    bed.step();
    const ring = ringOf(state, e)!;
    const liveAt = ring.liveAt;
    // The module's part of a held tick (the stage's end and the first hazard), then the hand's.
    keysOf(e).until += 1;
    ring.liveAt += 1;
    ring.endAt += 1;
    flier.hold(state, bed.ctx, e);
    bed.step(liveAt - state.clock.tick);
    expect(bed.touches).toEqual([]);
    expect(e.pos.x).toBeGreaterThan(0);
    expect(e.pos.x).toBeLessThan(state.rider.pos.x);
    bed.step();
    expect(e.pos.x).toBeCloseTo(state.rider.pos.x);
    expect(bed.touches.map((t) => t.tick)).toEqual([liveAt + 1]);
  });
});

describe('Echo Dive, elite Flier', () => {
  it('lands twice, each landing warned by its own ring at a new point, and cools down after the last recovery', () => {
    const { bed, e } = bedWith('elite');
    const { state, ctx } = bed;
    const k = keysOf(e);
    const first = { ...state.rider.pos };
    bed.step();
    const at = state.clock.tick;
    const ring1 = ringOf(state, e)!;
    expect(ring1.shape).toEqual({ kind: 'circle', x: first.x, y: first.y, r: num(ECHO, 'ringRadius_L') });
    expect(ring1.liveAt).toBe(at + ctx.ticks(num(ECHO, 'tell_s')) + ctx.ticks(num(ECHO, 'descent_s')));
    const rec1 = at + ctx.ticks(num(ECHO, 'tell_s')) + ctx.ticks(num(ECHO, 'strike_s')) + ctx.ticks(num(ECHO, 'recovery_s'));
    // The rider leaves the first disk and stands in range of the new shadow.
    const second = { x: first.x, y: first.y + mid(ECHO) };
    bed.rider(second);
    bed.step(rec1 - at - 1, () => expect(state.hazards.filter((h) => h.id !== ring1.id)).toEqual([]));
    expect(k.st).toBe('recover');
    expect(bed.touches).toEqual([]);
    bed.step();
    // No old ring is carried: a new ring, the second's radius and tell, at the rider's new place.
    expect(k.st).toBe('tell');
    const ring2 = ringOf(state, e)!;
    expect(ring2.id).not.toBe(ring1.id);
    expect(state.hazards).toEqual([ring2]);
    expect(ring2.shape).toEqual({ kind: 'circle', x: second.x, y: second.y, r: num(ECHO, 'secondRingRadius_L') });
    expect(ring2.liveAt).toBe(rec1 + ctx.ticks(num(ECHO, 'secondTell_s')) + ctx.ticks(num(ECHO, 'descent_s')));
    expect(ring2.endAt).toBe(rec1 + ctx.ticks(num(ECHO, 'secondTell_s')) + ctx.ticks(num(ECHO, 'strike_s')));
    bed.step(ring2.liveAt - state.clock.tick);
    expect(bed.touches.map((t) => [t.tick, t.id, t.class])).toEqual([[ring2.liveAt, ring2.id, classOf(ECHO)]]);
    const rec2 = ring2.endAt + ctx.ticks(num(ECHO, 'recovery_s'));
    // The rider in range of the shadow again: still no third dive.
    bed.rider({ x: second.x + mid(ECHO), y: second.y });
    bed.step(rec2 - state.clock.tick);
    // No third dive: free, with the cooldown from the last recovery.
    expect(k.st).toBe('move');
    expect(k.cds[0]).toBe(rec2 + ctx.ticks(num(ECHO, 'cooldown_s')));
    expect(state.hazards).toEqual([]);
  });

  it('skips the second dive when the rider is out of range of the new shadow', () => {
    const { bed, e } = bedWith('elite');
    const { state, ctx } = bed;
    bed.step();
    const at = state.clock.tick;
    const rec1 = at + ctx.ticks(num(ECHO, 'tell_s')) + ctx.ticks(num(ECHO, 'strike_s')) + ctx.ticks(num(ECHO, 'recovery_s'));
    bed.rider({ x: state.rider.pos.x + num(ECHO, 'range_L') + num(ECHO, 'range_L'), y: 0 });
    bed.step(rec1 - at);
    expect(keysOf(e).st).toBe('move');
    expect(keysOf(e).cds[0]).toBe(rec1 + ctx.ticks(num(ECHO, 'cooldown_s')));
    expect(state.hazards).toEqual([]);
  });
});
