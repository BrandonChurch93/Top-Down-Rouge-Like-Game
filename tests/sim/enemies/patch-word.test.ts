// The word of lingering ground (the lead's rulings of Dec 5, 2026, 7:12 and 7:14 AM MT, "THE MAKER OF THE
// HAZARD WRITES THE WORD"; the contract's DANGER_MARK_KINDS, 'patch': "lingering ground ... printed as a
// disc"; "a patch that slows (an effect) carries 'patch' all the same"). The three patches of the enemies:
// the Briar Snag (game-plan/ENEMIES-behaviours.md l.537 to l.546), the Lingering Bile ring (l.548 to l.556)
// and the Venom Toad's pool (l.262 to l.270). Each carries the word from the tick it is shown, on the disc
// it stands on; a claim, a reservation and a site at rest carry none.
// Every number is read from the data: the cards' measures.
import { describe, expect, it } from 'vitest';
import type { Enemy, Hazard, Vec } from '../../../src/sim/contract/index';
import { bodyId, hostOf } from '../../../src/sim/enemies/index';
import { keysOf } from '../../../src/sim/enemies/hand';
import { BILE_CARRIERS, BILE_POOL, SNAG, SNAG_CARRIERS, bileMeasures, claimBile, leaveBile, leaveSnag } from '../../../src/sim/enemies/landrule';
import { num } from '../../../src/sim/enemies/reads';
import { RIDE_LIMIT_MS, makeBed } from './driver';
import type { Bed } from './driver';

const BOLT = 'Single Bolt, Skirmisher';
const ACID = 'Acid Glob and Puddle, LA3 Venom Toad';
const POOL = 'skirmisher.pool';

const near = (bed: Bed, d: number): Vec => ({ x: bed.state.rider.pos.x + d, y: bed.state.rider.pos.y });
const far = (bed: Bed): Vec => ({ x: bed.state.rider.pos.x - bed.state.view.w * 3, y: bed.state.rider.pos.y - bed.state.view.h * 3 });
const handed = (bed: Bed, hand: string): Hazard[] => bed.state.hazards.filter((h) => h.own['hand'] === hand);

/** A snag laid by hand, far from the rider, by a carrier that stands idle. */
function snag(bed: Bed): { e: Enemy; h: Hazard } {
  const at = far(bed);
  const e = bed.put(bodyId(bed.data, 'LA2', SNAG_CARRIERS[0]!), 'regular', { x: at.x - bed.state.view.w, y: at.y });
  const h = leaveSnag(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, at);
  expect(h, 'the snag is laid').not.toBeNull();
  return { e, h: h! };
}

describe('the word of lingering ground: each patch of the enemies says patch', () => {
  it('a Briar Snag carries patch on its own disc from the tick it is laid, and slows as before', () => {
    const bed = makeBed();
    const tick = bed.state.clock.tick;
    const { h } = snag(bed);
    expect(h.own['hand']).toBe(SNAG);
    expect(h.mark).toEqual({ kind: 'patch', shape: h.shape, from: tick });
    // The word says nothing of the effect: the snag slows and hurts nothing, as its card says.
    expect(h.effect).toBe('slow');
    expect(h.raw).toBe(0);
    // Its own copy of the disc: a later move of the one does not move the other.
    expect(h.mark!.shape).not.toBe(h.shape);
  }, RIDE_LIMIT_MS);

  it('a Lingering Bile ring carries patch on its disc from the tick its tell begins; the claim before it carries none', () => {
    const bed = makeBed();
    const e = bed.put(bodyId(bed.data, 'LA3', BILE_CARRIERS[0]!), 'regular', near(bed, bileMeasures().radius * 4));
    const claim = claimBile(bed.state, bed.ctx, e);
    expect(claim).not.toBeNull();
    expect(claim!.mark).toBeUndefined();
    const after = bed.ctx.ticks(bileMeasures().tell);
    const tick = bed.state.clock.tick;
    const ring = leaveBile(bed.state, bed.ctx, hostOf(bed.state, bed.ctx), e, { ...e.pos }, after, false);
    expect(ring, 'the ring is warned').not.toBeNull();
    expect(ring!.own['hand']).toBe(BILE_POOL);
    expect(ring!.tellAt).toBe(tick + after);
    expect(ring!.mark).toEqual({ kind: 'patch', shape: ring!.shape, from: tick + after });
    expect(ring!.mark!.shape).not.toBe(ring!.shape);
    // The spent claim took no word with it.
    expect(claim!.mark).toBeUndefined();
  }, RIDE_LIMIT_MS);

  it('the Venom Toad\'s pool carries patch on its disc from the tick it is warned; its glob and its reservation say what they said', () => {
    const bed = makeBed();
    const e = bed.put(bodyId(bed.data, 'LA3', 'Venom Toad'), 'regular', near(bed, (num(BOLT, 'rangeFrom_L') + num(BOLT, 'range_L')) / 2));
    const most = bed.ctx.ticks(num(BOLT, 'tell_s')) * 4;
    for (let n = 0; n < most && keysOf(e).st !== 'tell'; n++) bed.step();
    expect(keysOf(e).st, 'the Toad winds up').toBe('tell');
    /** What each of the Toad's other hazards says of a mark, by its hand, before the pool is there. */
    const said = new Map<string, string>();
    const flight = most + bed.ctx.ticks(num(BOLT, 'shotTravel_s')) * 2;
    for (let n = 0; n < flight && handed(bed, POOL).length === 0; n++) {
      bed.step();
      for (const h of bed.state.hazards) if (h.own['hand'] !== POOL) said.set(h.own['hand'] as string, h.mark?.kind ?? '');
    }
    const [pool] = handed(bed, POOL);
    expect(pool, 'the pool is warned').toBeDefined();
    expect(pool!.phase).toBe('tell');
    expect(pool!.mark).toEqual({ kind: 'patch', shape: pool!.shape, from: bed.state.clock.tick });
    expect(pool!.mark!.shape).not.toBe(pool!.shape);
    expect(pool!.shape).toMatchObject({ kind: 'circle', r: num(ACID, 'poolDiameter_L') / 2 });
    // Nothing else of the Toad's took the word.
    expect([...said.values()]).not.toContain('patch');
    for (const h of bed.state.hazards) if (h.own['hand'] !== POOL) expect(h.mark?.kind).not.toBe('patch');
  }, RIDE_LIMIT_MS);

  it('the site that rests for a snag carries no word: one hazard of the cast says patch, the snag itself', () => {
    const bed = makeBed();
    const { h } = snag(bed);
    const rests = bed.state.hazards.filter((r) => r.own['rest'] === true);
    expect(rests.map((r) => r.own['of'])).toEqual([h.id]);
    for (const r of rests) expect(r.mark).toBeUndefined();
    expect(bed.state.hazards.filter((x) => x.mark?.kind === 'patch').map((x) => x.id)).toEqual([h.id]);
  }, RIDE_LIMIT_MS);
});
