// A SAPPER FELLED ON THE VERY STEP ITS OWN BLAST WAS DUE LEAVES NO LIVE RING (found on Dec 11, 2026 by the
// contract builder's clause of l.286 in tests/sim/integration/fuse-ride.test.ts, on the ride of LA1.3, the
// knight who stands, seed 20261202, on this head: "the body 233, dead in its fuse on the step 4437: its
// shape is live on 4437, 4438, 4439, 4440, 4441, 4442, 4443, 4444 and in its tell to the step 4436").
// game-plan/ENEMIES-behaviours.md l.286: "It cannot hurt the rider if killed before detonation"; l.298, of the
// elite: "A lethal hit before release replaces this entire rider threat with the enemies-only elite Dead
// Fuse"; l.302: "On lethal damage before the exact live-blast time. ... One blast per dead Sapper"; l.309:
// "its later Dead Fuse is never a second rider hit".
// THE FAULT, as it stood: the pop of a chain's link goes off at the top of the enemies' move, before any body
// thinks. Where it felled a Sapper on the step that Sapper's own fuse ran out, the ring was already live by
// its clock, the hand let only a ring in its tell go with the body (sapper.ts, leave), and the body never
// came to its blast: the ring stayed live for the strike's whole time over a dead body that said no strike
// and hit no body of the wave, and the body's Dead Fuse followed it: two blasts of one Sapper, one of them
// a hit on the knight from a body killed before it went off.
// PICK (sapper.ts, leave): the death takes the whole threat with it, as l.298 says of the elite.
// One clause a test:
//   the stage is the fault's: a link's pop goes off on the step the armed Sapper's fuse names as its end,
//     and fells it;
//   the armed Sapper says no strike of the Lit Fuse and its ring is live on no step from its death;
//   it has one Dead Fuse, a link's;
//   a Sapper whose fuse runs out unfelled keeps its ring live for the strike's time (the cure takes nothing
//     from the blast that came).
// The module is the real one (./driver.ts), at a view of 1 by name. No number of the game is typed: the
// cards' measures by name.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import type { Enemy, Hazard, SimEvent } from '../../../src/sim/contract/index';
import { keysOf } from '../../../src/sim/enemies/hand';
import { bodyId, enemies } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, makeBed } from './driver';
import type { Bed } from './driver';

const LIT = 'Lit Fuse, Sapper';
const DEAD = 'Dead Fuse, Sapper killed by the player or by another Sapper before a live blast';
const LAND = 'LA1';
const BODY = 'Siege Sapper';
const BLAST = 'sapper.blast';
const POP = 'sapper.dead';
type Beat = Extract<SimEvent, { type: 'attackBeat' }>;
const take = (bed: Bed): void => void bed.events.push(...bed.ctx.takeEvents());
/** The strikes a body said, of either card. */
const beatsOf = (bed: Bed, e: Enemy): Beat[] => bed.events.filter((v): v is Beat => v.type === 'attackBeat' && v.id === e.id && v.beat === 'strike');
const ringsOf = (bed: Bed, e: Enemy): Hazard[] => bed.state.hazards.filter((h) => h.ownerId === e.id && h.own['hand'] === BLAST);
const popsOf = (bed: Bed, e: Enemy): Hazard[] => bed.state.hazards.filter((h) => h.ownerId === e.id && h.own['hand'] === POP);

/** The steps a body may take from its spawn to its fuse: a bound of the test's loop. */
const bound = (bed: Bed): number => bed.ctx.ticks(bed.data.number('arrival_grace_s')) + bed.ctx.ticks(num(LIT, 'tell_s'));

/** A Sapper within its card's range of the knight, stepped until its fuse is lit. */
function armed(bed: Bed): Enemy {
  const rider = bed.state.rider.pos;
  const e = bed.put(bodyId(bed.data, LAND, BODY), 'regular', { x: rider.x + num(LIT, 'range_L') / 2, y: rider.y });
  for (let i = bound(bed); i > 0 && keysOf(e).st !== 'tell'; i--) bed.step();
  expect(keysOf(e).st, 'the fuse is lit').toBe('tell');
  return e;
}

/**
 * The stage: an armed Sapper, and a chain of two more beside it, stood still. The first of the chain is
 * out of reach of the armed one; the second stands inside the first's pop and the armed one inside the
 * second's. The first is felled the chain's delay before the armed fuse's end, so that the second's pop,
 * a link's, goes off on that end.
 */
function stage(): { bed: Bed; x: Enemy; link: Enemy; first: Enemy; due: number } {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  const x = armed(bed);
  const due = keysOf(x).until;
  const reach = num(DEAD, 'radius_L');
  const sapper = bodyId(bed.data, LAND, BODY);
  const link = bed.put(sapper, 'regular', { x: x.pos.x + reach, y: x.pos.y });
  const first = bed.put(sapper, 'regular', { x: link.pos.x + reach, y: x.pos.y });
  link.slowMult = 0;
  first.slowMult = 0;
  expect(hypot(first.pos.x - x.pos.x, first.pos.y - x.pos.y)).toBeGreaterThan(reach + x.hurtRadius);
  const delay = bed.ctx.ticks(num(DEAD, 'chainDelay_s'));
  expect(delay).toBeGreaterThan(0);
  expect(due - delay).toBeGreaterThan(bed.state.clock.tick);
  for (let i = bound(bed); i > 0 && bed.state.clock.tick < due - delay; i--) bed.step();
  expect(bed.state.clock.tick).toBe(due - delay);
  // The two of the chain lit no fuse (one live fuse on this land) and stood.
  expect([keysOf(link).st, keysOf(first).st]).toEqual(['move', 'move']);
  expect(link.pos.x - x.pos.x).toBe(reach);
  enemies.kill(bed.state, bed.ctx, first.id, null);
  take(bed);
  expect(link.gone, 'the link fell to the first\'s pop').toBe(true);
  expect(x.gone, 'the armed one is out of the first\'s reach').toBe(false);
  expect(x.hp).toBe(x.maxHp);
  const [pop] = popsOf(bed, link);
  expect(pop?.own['waits']).toBe(true);
  expect(pop?.own['at']).toBe(due);
  return { bed, x, link, first, due };
}

describe('a Sapper felled on the step its own blast was due leaves no live ring (ENEMIES-behaviours.md l.286, l.302, l.309)', () => {
  it('the stage: a link\'s pop goes off on the step the armed fuse names as its end, and fells the armed Sapper', { timeout: RIDE_LIMIT_MS }, () => {
    const { bed, x, due } = stage();
    for (let i = bound(bed); i > 0 && bed.state.clock.tick < due - 1; i--) bed.step();
    expect(x.gone).toBe(false);
    expect(keysOf(x).st).toBe('tell');
    expect(ringsOf(bed, x).map((h) => h.phase)).toEqual(['tell']);
    bed.step();
    expect(bed.state.clock.tick).toBe(due);
    expect(x.gone).toBe(true);
  });

  it('the armed Sapper says no strike of the Lit Fuse, and its ring is live on no step from its death', { timeout: RIDE_LIMIT_MS }, () => {
    const { bed, x, due } = stage();
    const [ring] = ringsOf(bed, x);
    expect(ring).toBeDefined();
    const live: number[] = [];
    const end = due + bed.ctx.ticks(num(LIT, 'strike_s'));
    for (let i = bound(bed); i > 0 && bed.state.clock.tick < end; i--) {
      bed.step();
      if (bed.state.clock.tick >= due && ring!.phase === 'live') live.push(bed.state.clock.tick);
    }
    expect(bed.state.clock.tick).toBe(end);
    expect(x.gone).toBe(true);
    expect(live).toEqual([]);
    expect(ring!.phase).toBe('spent');
    expect(beatsOf(bed, x).filter((b) => b.attack === 'Lit Fuse')).toEqual([]);
  });

  it('it has one Dead Fuse, a link\'s, the chain\'s delay after its death', { timeout: RIDE_LIMIT_MS }, () => {
    const { bed, x, due } = stage();
    const delay = bed.ctx.ticks(num(DEAD, 'chainDelay_s'));
    for (let i = bound(bed); i > 0 && bed.state.clock.tick < due; i--) bed.step();
    const pops = popsOf(bed, x);
    expect(pops.map((p) => [p.own['waits'], p.own['at']])).toEqual([[true, due + delay]]);
    bed.step(delay + bed.ctx.ticks(num(DEAD, 'strike_s')) + 1);
    expect(beatsOf(bed, x).map((b) => [b.tick, b.attack, b.beat])).toEqual([[due + delay, 'Dead Fuse', 'strike']]);
  });

  it('a Sapper whose fuse runs out unfelled keeps its ring live for the strike\'s time', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed(undefined, VIEW_OF_ONE);
    const x = armed(bed);
    const due = keysOf(x).until;
    const [ring] = ringsOf(bed, x);
    expect(ring).toBeDefined();
    const live: number[] = [];
    const strike = bed.ctx.ticks(num(LIT, 'strike_s'));
    for (let i = bound(bed) + strike; i > 0 && bed.state.clock.tick < due + strike; i--) {
      bed.step();
      if (ring!.phase === 'live') live.push(bed.state.clock.tick);
    }
    expect(x.gone).toBe(true);
    expect(live.length).toBeGreaterThan(0);
    expect(live[0]).toBe(due);
    expect(live.length).toBe(live[live.length - 1]! - due + 1);
    expect(beatsOf(bed, x).map((b) => [b.tick, b.attack, b.beat])).toEqual([[due, 'Lit Fuse', 'strike']]);
    expect(popsOf(bed, x)).toEqual([]);
  });
});
