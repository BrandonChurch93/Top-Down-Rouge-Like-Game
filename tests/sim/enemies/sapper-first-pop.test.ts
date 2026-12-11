// THE FIRST BLAST OF A CHAIN WAITS FOR NOTHING, ALSO WHERE A BLAST HIT THE BODY FIRST ON THAT STEP (the
// lead's ruling en54 of Dec 10, 2026, 11:56 PM MT, on the contract builder's four rides of
// tests/sim/integration/fuse-ride.test.ts). game-plan/ENEMIES-behaviours.md l.302: "chain births delayed by
// 0.10 s per link to show cause"; l.303: "No danger mark and no wait for the first blast"; l.304: "Wind-up:
// None for the direct kill".
// THE FAULT, as it stood: a blast wrote its tick on every Sapper it HIT (sapper.ts, blastBodies), and the
// hand read that tick at the body's death as "a blast felled it" (died). A Sapper a blast hit and did not
// fell, felled by the knight later on the same step (the enemies move before the weapons fire), waited the
// delay of a link for its Dead Fuse.
// One clause a test:
//   a Sapper a pop hit without felling it, felled by the knight on that step: its Dead Fuse's beat is on the
//     step of its death, its pop waits for nothing and carries no body;
//   the same Sapper, felled by the knight a step later: the same;
//   the link stands: a Sapper the pop itself felled says its beat the chain's delay later.
// The module is the real one (./driver.ts), at a view of 1 by name. No number of the game is typed: the
// card's measures by name; the health a body needs to outlive a pop is asked of the pop's own raw damage.
import { describe, expect, it } from 'vitest';
import type { Enemy, Hazard, SimEvent } from '../../../src/sim/contract/index';
import { bodyId, enemies } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, makeBed } from './driver';
import type { Bed } from './driver';

const DEAD = 'Dead Fuse, Sapper killed by the player or by another Sapper before a live blast';
const LAND = 'LA1';
const BODY = 'Siege Sapper';
const POP = 'sapper.dead';
type Beat = Extract<SimEvent, { type: 'attackBeat' }>;
type Hit = Extract<SimEvent, { type: 'enemyHit' }>;
const take = (bed: Bed): void => void bed.events.push(...bed.ctx.takeEvents());
const beatsOf = (bed: Bed, e: Enemy): Beat[] => bed.events.filter((v): v is Beat => v.type === 'attackBeat' && v.id === e.id);
const hitsOn = (bed: Bed, e: Enemy): Hit[] => bed.events.filter((v): v is Hit => v.type === 'enemyHit' && v.id === e.id && v.source === 'enemy');
const popOf = (bed: Bed, e: Enemy): Hazard => {
  const pops = bed.state.hazards.filter((h) => h.ownerId === e.id && h.own['hand'] === POP);
  expect(pops.length).toBe(1);
  return pops[0]!;
};

/** A Siege Sapper far from the knight: it lights no fuse within a test. `dy` sets a second one beside the first; `hpMult` its health. */
function far(bed: Bed, dy = 0, hpMult = 1): Enemy {
  const rider = bed.state.rider.pos;
  return bed.put(bodyId(bed.data, LAND, BODY), 'regular', { x: rider.x - bed.state.view.w * 3, y: rider.y - bed.state.view.h * 3 + dy }, hpMult);
}

/** The stage: a first Sapper and, inside its pop, a second with the health of a few that outlives the pop. */
function stage(): { bed: Bed; first: Enemy; second: Enemy } {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  const first = far(bed);
  // A body of the plain health falls to a pop (the link's stage below): how many pops' worth outlives one is
  // asked of the plain body's own health, twice over.
  const plain = far(bed, 0 - bed.state.view.h);
  const second = far(bed, num(DEAD, 'radius_L') / 2, 2 + 2);
  expect(second.maxHp).toBeGreaterThan(plain.maxHp);
  plain.gone = true;
  bed.step();
  return { bed, first, second };
}

describe('a Sapper the knight felled pops at once, also where a blast hit it first (ENEMIES-behaviours.md l.303, l.304; the lead\'s en54)', () => {
  it('felled by the knight on the step a pop hit it without felling it: its beat on that step, its pop waits for nothing', { timeout: RIDE_LIMIT_MS }, () => {
    const { bed, first, second } = stage();
    const fell = bed.state.clock.tick;
    enemies.kill(bed.state, bed.ctx, first.id, null);
    take(bed);
    // The first's pop hit the second and did not fell it.
    expect(hitsOn(bed, second).map((h) => h.tick)).toEqual([fell]);
    expect(second.gone).toBe(false);
    expect(second.hp).toBeGreaterThan(0);
    expect(second.hp).toBeLessThan(second.maxHp);
    // The knight fells it on the same step.
    enemies.kill(bed.state, bed.ctx, second.id, null);
    take(bed);
    expect(bed.state.clock.tick).toBe(fell);
    expect(second.gone).toBe(true);
    const pop = popOf(bed, second);
    expect(pop.own['waits']).toBe(false);
    expect(pop.own['at']).toBe(fell);
    expect('body' in pop.own).toBe(false);
    expect(beatsOf(bed, second).map((v) => [v.tick, v.attack, v.beat, v.hazard])).toEqual([[fell, 'Dead Fuse', 'strike', pop.id]]);
    // Nothing more through the delay of a link and the pop's time.
    bed.step(bed.ctx.ticks(num(DEAD, 'chainDelay_s')) + bed.ctx.ticks(num(DEAD, 'strike_s')) + 1);
    expect(beatsOf(bed, second).length).toBe(1);
  });

  it('felled by the knight a step after a pop hit it: its beat on the step of its death', { timeout: RIDE_LIMIT_MS }, () => {
    const { bed, first, second } = stage();
    enemies.kill(bed.state, bed.ctx, first.id, null);
    take(bed);
    expect(second.gone).toBe(false);
    bed.step();
    const fell = bed.state.clock.tick;
    enemies.kill(bed.state, bed.ctx, second.id, null);
    take(bed);
    const pop = popOf(bed, second);
    expect(pop.own['waits']).toBe(false);
    expect(beatsOf(bed, second).map((v) => v.tick)).toEqual([fell]);
  });

  it('the link stands: a Sapper the pop itself felled says its beat the chain\'s delay later', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const first = far(bed);
    const second = far(bed, num(DEAD, 'radius_L') / 2);
    bed.step();
    const fell = bed.state.clock.tick;
    enemies.kill(bed.state, bed.ctx, first.id, null);
    take(bed);
    expect(second.gone, 'the second fell to the first\'s pop').toBe(true);
    const delay = bed.ctx.ticks(num(DEAD, 'chainDelay_s'));
    expect(delay).toBeGreaterThan(0);
    const pop = popOf(bed, second);
    expect(pop.own['waits']).toBe(true);
    expect(pop.own['at']).toBe(fell + delay);
    expect(beatsOf(bed, second)).toEqual([]);
    bed.step(delay);
    expect(beatsOf(bed, second).map((v) => v.tick)).toEqual([fell + delay]);
  });
});
