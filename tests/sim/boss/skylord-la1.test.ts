// Stone on Stone, the signature of the Battlement Gargoyle (game-plan/boss-cards/LA1-borderland-keep.md l.120
// to l.126): one test a line of its card, Sees, Happens, Can do, Never, and the stronger form's line. Every
// expected number is read from the data, never from the role's kit or the signature's file.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file that names none of its own, in milliseconds: a named number of
// the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file
// stands on vitest's own 5,000). Its ground: such a test rides a fixture, well under a second alone, and a
// whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { kitCardNumber } from '../../../src/data/index';
import { skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import type { Block, SkylordKit } from '../../../src/sim/boss/skylord';
import { stoneOnStone } from '../../../src/sim/boss/skylord-la1';
import { NEAR, awayFrom, cardLane, events, hazardById, inside, momentNamed, momentsSince, phaseLog, reachAlong, rideTo, roleFixture, standing, tick, tickSaid, timesSaid, until, untilPhase } from './role-helpers';
import type { Hazard } from '../../../src/sim/contract/index';
import type { RoleFixture } from './role-helpers';
import { radians } from './helpers';

type F = RoleFixture<SkylordKit>;
type Capsule = { kind: 'capsule'; x0: number; y0: number; x1: number; y1: number; r: number };
type P = { x: number; y: number };

/** The Gargoyle: the Skylord's role with the Keep's signature. */
const gargoyle = (strong = false): F => roleFixture((frame) => skylord(frame, [stoneOnStone()]), 'Skylord', strong);
/** The role with no signature handed in. */
const plain = (strong = false): F => roleFixture(skylord, 'Skylord', strong);
const own = (f: F) => skylordOwn(f.fight);
const n = (f: F, name: Parameters<F['data']['number']>[0]) => f.data.number(name);
const far = (a: P, b: P) => Math.hypot(a.x - b.x, a.y - b.y);
/** The card's lane, end to end (role-helpers.ts, cardLane: the box in the mark; the told shape is the same rectangle, a box). */
const capsule = (h: Hazard): Capsule => cardLane(h);
/** Where a lane's mark ends: the card's lane's far end, on its middle line. */
function endOf(s: Capsule): P {
  return { x: s.x1, y: s.y1 };
}
/** How far along a lane's middle line a place is, from the lane's start, and how far beside it. */
function onLine(s: Capsule, p: P): { along: number; aside: number } {
  const length = Math.hypot(s.x1 - s.x0, s.y1 - s.y0);
  const ux = length > 0 ? (s.x1 - s.x0) / length : 1;
  const uy = length > 0 ? (s.y1 - s.y0) / length : 0;
  return { along: (p.x - s.x0) * ux + (p.y - s.y0) * uy, aside: Math.abs(-(p.x - s.x0) * uy + (p.y - s.y0) * ux) };
}
/** The place a body's length and a little more behind a block, seen from the Gargoyle. */
function behind(f: F, block: Block): P {
  const d = far(block, f.body.pos);
  const gap = block.r + n(f, 'rider_body_radius_L') + n(f, 'way_out_clear_L');
  return { x: block.x + ((block.x - f.body.pos.x) / d) * gap, y: block.y + ((block.y - f.body.pos.y) / d) * gap };
}

/**
 * The play of l.123: after the Block Drop the rider stands so the fallen block is between him and the
 * Gargoyle when the Swoop locks on him. Gives the Swoop's hazard at its lock.
 */
function bait(f: F) {
  untilPhase(f, 'flight');
  const block = structuredClone(own(f).blocks[0]!);
  until(f, () => {
    if (own(f).phase !== 'flight') return true;
    rideTo(f, behind(f, block));
    return false;
  }, 'the flight ends');
  expect(own(f).phase).toBe('tell');
  expect(own(f).attack).toBe('swoop');
  const h = hazardById(f, own(f).hazard);
  // `lane` is the card's lane, end to end; `told` is the shape as it locked (the lane's box).
  return { block, h, lane: capsule(h), told: structuredClone(h.shape), rider: { ...f.state.rider.pos }, from: { ...f.body.prev } };
}

describe('Stone on Stone, Sees (LA1 l.121)', () => {
  it('a Swoop lane drawn through a fallen block ends at the block: it starts at the wall behind the Gargoyle and its mark reaches the block\'s face and no farther', () => {
    const f = gargoyle();
    const { block, h, lane, rider } = bait(f);
    const ring = f.fight.ring!;
    expect(h.attack).toBe('Swoop');
    expect(h.phase).toBe('tell');
    expect(lane.r * 2).toBe(kitCardNumber('S1', 'Tell', 'wide_L'));
    expect(far({ x: lane.x0, y: lane.y0 }, ring)).toBeCloseTo(ring.r, 9);
    // The block lies on the lane's middle line here: the mark's end is the block's near face.
    expect(onLine(lane, block).aside).toBeCloseTo(0, 9);
    const end = endOf(lane);
    expect(far(end, block)).toBeCloseTo(block.r, 9);
    expect(onLine(lane, end).along).toBeLessThan(onLine(lane, block).along);
    // The rider stands beyond the block: the lane stops short of him.
    expect(onLine(lane, rider).along).toBeGreaterThan(onLine(lane, block).along);
    expect(inside(h.shape, rider)).toBe(false);
    expect(awayFrom(h.shape, rider)).toBeGreaterThan(n(f, 'rider_body_radius_L'));
    // The block the lane ends at is named for the scene's bright crack.
    expect(own(f).stop).toBe(block.id);
  });

  it('takes no tell away: the cut lane tells for skylord.swoop.tell_s, and its way-out check is asked on the mark as it is drawn', () => {
    const f = gargoyle();
    const { h, told } = bait(f);
    expect(h.liveAt - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'skylord.swoop.tell_s') + n(f, 'boss_first_loop_extra_tell_s')));
    const asked = f.calls.wayOut[f.calls.wayOut.length - 1]!;
    expect(asked.marks).toEqual([told]);
  });

  it('a lane that is drawn through no block runs from wall to wall, as the kit\'s', () => {
    const f = gargoyle();
    untilPhase(f, 'flight');
    const ring = f.fight.ring!;
    const block = structuredClone(own(f).blocks[0]!);
    // The rider far to one side of the line from the Gargoyle to the block.
    until(f, () => {
      if (own(f).phase !== 'flight') return true;
      const d = far(block, f.body.pos);
      rideTo(f, { x: block.x - ((block.y - f.body.pos.y) / d) * (ring.r / 2), y: block.y + ((block.x - f.body.pos.x) / d) * (ring.r / 2) });
      return false;
    }, 'the flight ends');
    const h = hazardById(f, own(f).hazard);
    const lane = capsule(h);
    expect(own(f).attack).toBe('swoop');
    expect(own(f).stop).toBe(-1);
    expect(far({ x: lane.x0, y: lane.y0 }, ring)).toBeCloseTo(ring.r, 9);
    expect(far({ x: lane.x1, y: lane.y1 }, ring)).toBeCloseTo(ring.r, 9);
    untilPhase(f, 'perch');
    expect(own(f).crashed).toBe(false);
    expect(own(f).blocks).toHaveLength(1);
    expect(phaseLog(f, () => own(f).phase !== 'perch')[0]!.ticks).toBe(f.ctx.ticks(kitCardNumber('S1', 'Recovery', 'time_s')));
  });

  it('a block that only the lane\'s side touches ends the lane too, where the lane\'s front first touches it', () => {
    const f = gargoyle();
    untilPhase(f, 'flight');
    const block = structuredClone(own(f).blocks[0]!);
    const wide = kitCardNumber('S1', 'Tell', 'wide_L');
    // The rider beyond the block and beside the line through it, so that the block lies half the lane's
    // width from the lane's middle: the block's own middle is on the lane's edge.
    until(f, () => {
      if (own(f).phase !== 'flight') return true;
      const d = far(block, f.body.pos);
      const ux = (block.x - f.body.pos.x) / d;
      const uy = (block.y - f.body.pos.y) / d;
      // A line from the body that passes the block wide / 2 to its side: turn the aim by that angle.
      const turn = Math.asin(wide / 2 / d);
      const c = Math.cos(turn);
      const s = Math.sin(turn);
      rideTo(f, { x: f.body.pos.x + (ux * c - uy * s) * d * 2, y: f.body.pos.y + (uy * c + ux * s) * d * 2 });
      return false;
    }, 'the flight ends');
    const h = hazardById(f, own(f).hazard);
    const lane = capsule(h);
    expect(own(f).stop).toBe(block.id);
    expect(onLine(lane, block).aside).toBeCloseTo(wide / 2, 9);
    // The block's nearest point within the lane's width is its near face: the mark ends level with it.
    expect(onLine(lane, endOf(lane)).along).toBeCloseTo(onLine(lane, block).along - block.r, 9);
  });
});

describe('Stone on Stone, Happens (LA1 l.122)', () => {
  it('the dive ends against the block: the block shatters and the Gargoyle lies on the ground at it, open for gargoyle.block_crash_open_s, in the perch\'s place', () => {
    const f = gargoyle();
    const { block, h, lane } = bait(f);
    const length = onLine(lane, endOf(lane)).along;
    untilPhase(f, 'strike', 'swoop');
    expect(f.state.clock.tick).toBe(h.liveAt);
    // The cut lane at the card's fixed pace: "a shorter lane less".
    expect(h.endAt - h.liveAt).toBe(Math.max(1, f.ctx.ticks(length / n(f, 'skylord.swoop.pace_L_per_s'))));
    expect(own(f).blocks).toHaveLength(1);
    until(f, () => own(f).phase !== 'strike', 'the dive ends');
    expect(f.state.clock.tick).toBe(h.endAt);
    expect(h.phase).toBe('spent');
    expect(own(f).phase).toBe('perch');
    expect(own(f).crashed).toBe(true);
    expect(own(f).blocks).toHaveLength(0);
    expect(own(f).stop).toBe(-1);
    expect(own(f).air).toBe('ground');
    expect(f.body.targetable).toBe(true);
    // At the block: the front of its body against the face the lane ended at.
    expect(far(f.body.pos, block)).toBeCloseTo(f.body.radius + block.r, 9);
    expect(onLine(lane, f.body.pos).aside).toBeCloseTo(0, 9);
    expect(f.fight.open).toBe(true);
    expect(events(f, 'bossOpen')).toMatchObject([{ type: 'bossOpen', fight: f.fight.fight, open: true }]);
    const log = phaseLog(f, () => own(f).phase !== 'perch');
    expect(log).toHaveLength(1);
    expect(log[0]!.ticks).toBe(f.ctx.ticks(n(f, 'gargoyle.block_crash_open_s')));
    // The loop goes on from the place after the Swoop's perch.
    expect(f.fight.open).toBe(false);
    expect(own(f).crashed).toBe(false);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('call');
  });

  it('the block a lane ends at lies until that dive has ended, though its time runs out in the wind-up', () => {
    const f = gargoyle();
    const { h } = bait(f);
    own(f).blocks[0]!.until = f.state.clock.tick + 1;
    until(f, () => f.state.clock.tick === h.endAt - 1, 'the last tick of the dive');
    expect(own(f).blocks).toHaveLength(1);
    tick(f);
    expect(own(f).crashed).toBe(true);
    expect(own(f).blocks).toHaveLength(0);
  });

  it('is the Keep\'s alone: the role with no signature flies the same lane from wall to wall, through the block, and perches', () => {
    const f = plain();
    const { h, lane, rider } = bait(f);
    const ring = f.fight.ring!;
    expect(far({ x: lane.x1, y: lane.y1 }, ring)).toBeCloseTo(ring.r, 9);
    expect(inside(h.shape, rider)).toBe(true);
    expect(own(f).stop).toBe(-1);
    untilPhase(f, 'perch');
    expect(own(f).crashed).toBe(false);
    expect(own(f).blocks).toHaveLength(1);
  });
});

describe('Stone on Stone, Can do (LA1 l.123)', () => {
  it('the rider who keeps the block between him and the Gargoyle is never in what hurts, from the lock to the crash, and earns the opening', () => {
    const f = gargoyle();
    const { h, rider } = bait(f);
    const body = n(f, 'rider_body_radius_L');
    until(f, () => {
      for (const s of standing(f)) expect(awayFrom(s.shape, rider)).toBeGreaterThan(body);
      return own(f).phase === 'perch';
    }, 'the crash');
    expect(h.phase).toBe('spent');
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'gargoyle.block_crash_open_s')));
  });
});

describe('Stone on Stone, Never (LA1 l.124)', () => {
  it('the block never moves, from the tick it fell to the tick it shatters', () => {
    const f = gargoyle();
    const { block } = bait(f);
    // The block as it fell, and the one thing written on it since: the tick this lane locked, which ends at
    // it (`Block.lanedAt`, for its picture). Nothing else of it changes to the tick it shatters.
    const locked = f.state.clock.tick;
    until(f, () => {
      if (own(f).blocks.length === 0) return true;
      expect(own(f).blocks).toEqual([{ ...block, lanedAt: locked }]);
      return false;
    }, 'the block shatters');
    expect(own(f).crashed).toBe(true);
  });

  it('the shortened lane always shows where the dive stops: the mark stands as it locked through the wind-up, and what hurts in the dive never passes its end', () => {
    const f = gargoyle();
    const { h, lane, told } = bait(f);
    const length = onLine(lane, endOf(lane)).along;
    // The told shape is the card's lane, a box (role.ts, laneTold): its far edge is the lane's end, where the dive stops.
    expect(told.kind).toBe('box');
    expect(reachAlong(lane, told).front).toBeCloseTo(length, 9);
    expect(reachAlong(lane, told).back).toBeCloseTo(0, 9);
    until(f, () => {
      if (h.phase !== 'tell') return true;
      expect(h.shape).toEqual(told);
      return false;
    }, 'the tell ends');
    let live = 0;
    until(f, () => {
      if (h.phase !== 'live') return true;
      live += 1;
      // A part of the lane's rectangle (role.ts, leadingBand): no corner of it past the lane's end or its sides.
      const s = h.shape;
      expect(s.kind).toBe('box');
      const reach = reachAlong(lane, s);
      expect(reach.front).toBeLessThanOrEqual(length + NEAR);
      expect(reach.back).toBeGreaterThanOrEqual(-NEAR);
      expect(reach.aside).toBeLessThanOrEqual(lane.r + NEAR);
      return false;
    }, 'the dive ends');
    expect(live).toBe(h.endAt - h.liveAt);
    // The body never passed the lane's end either.
    expect(onLine(lane, f.body.pos).along + f.body.radius).toBeLessThanOrEqual(length + NEAR);
  });

  it('a shattered block\'s pieces do no harm: the crash lays no hazard, and none stands while the Gargoyle lies open', () => {
    const f = gargoyle();
    bait(f);
    untilPhase(f, 'perch');
    const made = f.state.hazards.length;
    until(f, () => {
      if (own(f).phase !== 'perch') return true;
      expect(standing(f)).toHaveLength(0);
      expect(f.state.hazards).toHaveLength(made);
      return false;
    }, 'the crash ends');
  });
});

describe('Stone on Stone, the stronger form (LA1 l.126): a block can stop either dive of the cross', () => {
  /** Run to the tick before the Cross Swoop locks, the rider off the middle; lay a block and let it lock. */
  function cross(f: F, lay: (rider: P, aim: number) => P) {
    until(f, () => own(f).step === 3 && own(f).phase === 'perch', 'the second Swoop\'s perch');
    const ring = f.fight.ring!;
    const rider = { x: ring.x + ring.r / 5, y: ring.y - ring.r / 3 };
    rideTo(f, rider);
    until(f, () => own(f).phase === 'perch' && f.state.clock.tick === own(f).until - 1, 'the last tick of the perch');
    own(f).blocks = [];
    const aim = Math.atan2(rider.y - f.body.pos.y, rider.x - f.body.pos.x);
    const at = lay(rider, aim);
    const block: Block = { id: own(f).fallen, x: at.x, y: at.y, r: blockR(), until: f.state.clock.tick + f.ctx.ticks(n(f, 'skylord.block_life_s')) };
    own(f).blocks.push(block);
    own(f).fallen += 1;
    tick(f);
    expect(own(f).phase).toBe('tell');
    expect(own(f).attack).toBe('cross');
    return { block, rider, aim, first: hazardById(f, own(f).hazard), second: hazardById(f, own(f).preview) };
  }
  /** A fallen block's radius, as the first Block Drop of a fight leaves it. */
  function blockR(): number {
    const f = plain();
    untilPhase(f, 'flight');
    return own(f).blocks[0]!.r;
  }
  const gap = (f: F) => kitCardNumber('S4', 'Tell', 'wide_L') + n(f, 'rider_body_radius_L') + blockR();

  it('the first dive: its lane ends at the block, the second lane is cancelled, and the crash follows the first dive', () => {
    const f = gargoyle(true);
    const { block, first, second } = cross(f, (rider, aim) => ({ x: rider.x - Math.cos(aim) * gap(f), y: rider.y - Math.sin(aim) * gap(f) }));
    const lane = capsule(first);
    expect(own(f).stop).toBe(block.id);
    expect(far(endOf(lane), block)).toBeCloseTo(block.r, 9);
    expect(own(f).secondStop).toBe(-1);
    expect(second.own['mark_state']).toBe('preview');
    until(f, () => own(f).phase !== 'tell', 'the first tell ends');
    until(f, () => own(f).phase !== 'strike', 'the first dive ends');
    expect(f.state.clock.tick).toBe(first.endAt);
    expect(own(f).phase).toBe('perch');
    expect(own(f).crashed).toBe(true);
    expect(second.phase).toBe('spent');
    expect(own(f).preview).toBe(-1);
    expect(own(f).blocks).toHaveLength(0);
    expect(f.fight.openUntil - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'gargoyle.block_crash_open_s')));
  });

  it('the second dive: the first runs from wall to wall, the second lane shows its end at the block from the first moment, and the crash follows the second dive', () => {
    const f = gargoyle(true);
    const turn = radians(n(f, 'skylord.cross.angle_deg'));
    const { block, first, second } = cross(f, (rider, aim) => ({ x: rider.x + Math.cos(aim + turn) * gap(f), y: rider.y + Math.sin(aim + turn) * gap(f) }));
    const ring = f.fight.ring!;
    const a = capsule(first);
    const b = capsule(second);
    const toldSecond = structuredClone(second.shape);
    expect(own(f).stop).toBe(-1);
    expect(own(f).secondStop).toBe(block.id);
    expect(far({ x: a.x1, y: a.y1 }, ring)).toBeCloseTo(ring.r, 9);
    expect(far(endOf(b), block)).toBeCloseTo(block.r, 9);
    until(f, () => own(f).dive === 2, 'the second lane\'s fill starts');
    expect(f.state.clock.tick).toBe(first.endAt);
    expect(own(f).crashed).toBe(false);
    expect(own(f).stop).toBe(block.id);
    expect(second.shape).toEqual(toldSecond);
    until(f, () => own(f).phase === 'perch', 'the second dive ends');
    expect(f.state.clock.tick).toBe(second.endAt);
    expect(own(f).crashed).toBe(true);
    expect(own(f).blocks).toHaveLength(0);
    expect(far(f.body.pos, block)).toBeCloseTo(f.body.radius + block.r, 9);
    expect(f.fight.openUntil - f.state.clock.tick).toBe(f.ctx.ticks(n(f, 'gargoyle.block_crash_open_s')));
  });
});

// ---------------------------------------------------------------------------------------------------
// The crash's moment (the contract's `bossBeat`; the lead's order of Dec 4, 2026, 8:58 PM MT). It is named
// by the plan's own words of its cue (game-plan/sound/cues.tsv); no cue's id is typed here.
describe('Stone on Stone, the crash\'s moment (LA1 l.122; game-plan/sound/cues.tsv, gargoyle_crash)', () => {
  const CRASH = /gargoyle_crash/;

  it('"It crashes into it, the block shatters": said once, on the tick the dive ends against the block, and on no tick of the tell, the dive or the stand', () => {
    const f = gargoyle();
    const word = momentNamed(f.body.body, CRASH);
    const { h } = bait(f);
    until(f, () => f.state.clock.tick === h.endAt - 1, 'the last tick of the dive');
    expect(timesSaid(momentsSince(f, 0), word)).toBe(0);
    expect(timesSaid(tickSaid(f), word)).toBe(1);
    expect(own(f).crashed).toBe(true);
    const after = f.ctx.events.length;
    until(f, () => own(f).phase !== 'perch', 'the stand ends');
    expect(timesSaid(momentsSince(f, after), word)).toBe(0);
  });

  it('a dive that ends against no block says none: the role with no signature, through the same block; and the Keep\'s own Swoop from wall to wall', () => {
    const f = plain();
    const word = momentNamed(f.body.body, CRASH);
    bait(f);
    until(f, () => own(f).phase === 'perch', 'the perch');
    expect(own(f).crashed).toBe(false);
    expect(timesSaid(momentsSince(f, 0), word)).toBe(0);
    const g = gargoyle();
    until(g, () => own(g).loop >= 1 || own(g).crashed, 'a loop with the rider where he stands');
    if (!own(g).crashed) expect(timesSaid(momentsSince(g, 0), word)).toBe(0);
  });
});
