// A Dead Fuse says its strike (the lead's yes of Dec 5, 2026, 11:09 AM MT, on the sound's builder's ask of
// 9:28 AM: "the row wants a sound at the pop, so the pop says a beat: attackBeat Dead Fuse, strike, class
// none, on the pops step; a chains link carries its bodys id in Hazard.own"). game-plan/SOUND.md l.460
// (E073); game-plan/ENEMIES-behaviours.md l.302 to l.305: "Chain births delayed by 0.10 s per link", "no
// wait for the first blast". The class is 'none' (src/sim/contract/events.ts, attackBeat: "'none' for a
// mark that hurts nothing"): the pop is a hazard of effect none.
// The module is the real one (./driver.ts). No number of the game is typed: the card's measures by name.
import { describe, expect, it } from 'vitest';
import type { Enemy, Hazard, SimEvent } from '../../../src/sim/contract/index';
import { bodyId, enemies } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, makeBed } from './driver';
import type { Bed } from './driver';

const DEAD = 'Dead Fuse, Sapper killed by the player or by another Sapper before a live blast';
const LAND = 'LA1';
const BODY = 'Siege Sapper';
const POP = 'sapper.dead';
type Beat = Extract<SimEvent, { type: 'attackBeat' }>;
const take = (bed: Bed): void => void bed.events.push(...bed.ctx.takeEvents());
const beatsOf = (bed: Bed, e: Enemy): Beat[] => bed.events.filter((v): v is Beat => v.type === 'attackBeat' && v.id === e.id);
const popOf = (bed: Bed, e: Enemy): Hazard => {
  const pops = bed.state.hazards.filter((h) => h.ownerId === e.id && h.own['hand'] === POP);
  expect(pops.length).toBe(1);
  return pops[0]!;
};

/** A Siege Sapper far from the rider: it lights no fuse within a test. `dy` sets a second one beside the first. */
function far(bed: Bed, dy = 0): Enemy {
  const rider = bed.state.rider.pos;
  return bed.put(bodyId(bed.data, LAND, BODY), 'regular', { x: rider.x - bed.state.view.w * 3, y: rider.y - bed.state.view.h * 3 + dy });
}

describe('a Dead Fuse says its strike', () => {
  it('a Sapper the rider felled: one attackBeat strike of class none on the tick it falls, of the body, the pop and its middle', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const e = far(bed);
    bed.step();
    const fell = bed.state.clock.tick;
    enemies.kill(bed.state, bed.ctx, e.id, null);
    take(bed);
    const pop = popOf(bed, e);
    const middle = pop.shape as { x: number; y: number };
    expect(beatsOf(bed, e)).toEqual([{
      type: 'attackBeat', tick: fell, id: e.id, hazard: pop.id, body: e.body, attack: 'Dead Fuse', class: 'none', beat: 'strike',
      pos: { x: middle.x, y: middle.y },
    }]);
    expect(pop.attack).toBe('Dead Fuse');
    // The first of a chain needs no body on its pop: it spoke on the tick the body fell.
    expect('body' in pop.own).toBe(false);
    // Nothing more through the pop's time.
    bed.step(bed.ctx.ticks(num(DEAD, 'chainDelay_s')) + bed.ctx.ticks(num(DEAD, 'strike_s')) + 1);
    expect(beatsOf(bed, e).length).toBe(1);
  });

  it('a chain: the link another Sapper\'s pop felled says its strike the chain\'s delay later, its body\'s id carried on its pop', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const first = far(bed);
    // The second stands inside the first's pop: half its radius away.
    const second = far(bed, num(DEAD, 'radius_L') / 2);
    bed.step();
    const fell = bed.state.clock.tick;
    enemies.kill(bed.state, bed.ctx, first.id, null);
    take(bed);
    expect(second.gone, 'the second fell to the first\'s pop').toBe(true);
    const delay = bed.ctx.ticks(num(DEAD, 'chainDelay_s'));
    expect(delay).toBeGreaterThan(0);
    const pop = popOf(bed, second);
    expect(pop.own['body']).toBe(second.body);
    expect(pop.own['at']).toBe(fell + delay);
    // The first spoke at once; the link is silent until its delay is over.
    expect(beatsOf(bed, first).map((v) => v.tick)).toEqual([fell]);
    expect(beatsOf(bed, second)).toEqual([]);
    for (let n = 1; n < delay; n++) {
      bed.step();
      expect(beatsOf(bed, second)).toEqual([]);
    }
    bed.step();
    const middle = pop.shape as { x: number; y: number };
    expect(beatsOf(bed, second)).toEqual([{
      type: 'attackBeat', tick: fell + delay, id: second.id, hazard: pop.id, body: second.body, attack: 'Dead Fuse', class: 'none', beat: 'strike',
      pos: { x: middle.x, y: middle.y },
    }]);
    bed.step(bed.ctx.ticks(num(DEAD, 'strike_s')) + 1);
    expect(beatsOf(bed, second).length).toBe(1);
    expect(beatsOf(bed, first).length).toBe(1);
  });

  it('a link whose pop the field\'s clearing took before its delay was over says none', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const first = far(bed);
    const second = far(bed, num(DEAD, 'radius_L') / 2);
    bed.step();
    enemies.kill(bed.state, bed.ctx, first.id, null);
    take(bed);
    const pop = popOf(bed, second);
    pop.phase = 'spent';
    bed.step(bed.ctx.ticks(num(DEAD, 'chainDelay_s')) + bed.ctx.ticks(num(DEAD, 'strike_s')) + 1);
    expect(beatsOf(bed, second)).toEqual([]);
  });
});
