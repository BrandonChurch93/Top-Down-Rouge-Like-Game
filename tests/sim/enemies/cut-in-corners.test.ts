// ROW O2670 of the keeper's list: THE CUT-IN'S BOX HURTS CORNER TO CORNER. Found by the contract's builder
// (his mail to the keeper of Dec 10, 2026, 6:20 AM MT, on tests/sim/integration/cut-in-ride.test.ts): "the
// card's depth is its width ..., and what hurts is laneShape ..., a capsule of radius half the width between
// rear and front, so with depth = width it is a CIRCLE moved along the lane: at its leading edge the hurting
// width goes to nothing and the two front corners of the plan's box do not hurt." "What a player would feel:
// a Cut-in that passes his shoulder at the lane's edge near its front misses where the plan's box would hit".
// RULED by the lead (his pm268 of Dec 11, 2026, 7:54 AM MT, by the keeper's line of 9:31 AM): "O2670 RULED
// YES, the box hurts as the plan says and as painted, with the enemies builders cure in a round of movers".
//
// THE PLAN: game-plan/ENEMIES-behaviours.md l.133, the Cut-in's Strike: "Move the front of a 0.52 L deep
// hurtbox along the lane, using the full width and clipping its feet-side edge at the locked origin";
// game-plan/GAME-PLAN-settings.md l.133: "Marks, moving fronts, shots and touch test the rider's hurt circle
// against the card's shape".
// THE CURE is the one of the keeper's row O778 (src/sim/enemies/index.ts, `laneShape`: the card's rectangle
// between two distances along the lane, square at its two ends, in the place of the capsule), in the head of
// my movers. This file is the row's own failing test: RED under main 567ee9a4's text of src (see the record
// for the count), green on the head that holds the cure.
//
// WHAT IS ASKED, of a regular Pack Flanker's Cut-in on the enemies' driver bed:
//   a rider who stands still off each of the four corners of the lane's rectangle (the two at the locked
//   origin, where the box is clipped; the two at the lane's end, the FRONT corners of the box where it comes
//   to rest), on the corner's own diagonal, his hurt circle reaching past the corner's point and to no other
//   part of the lane nearer, is touched by the Cut-in's one hazard while it is live; asked at three depths
//   of that reach (REACHES), a fresh ride for each. The touch is read by the rider's own reader of a shape
//   (src/sim/rider/geometry.ts, shapeTouchesRider), as the hands' bed reads it (./handbed.ts).
// The bed's rider is a stub and takes no hit: what is held is that the hazard that hurts once (`once`) lies
// on him on a tick of its strike, of the card's attack, class and owner.
//
// No number of the game is typed: every length is a measure of the card by its name or a setting of the
// data. The halves are halves of those; REACHES are shares of a radius; the loop is bounded by a setting.
import { describe, expect, it } from 'vitest';
import { enemyAttackNumber, settingNumber } from '../../../src/data/index';
import { shapeBox } from '../../../src/sim/contract/index';
import type { BoxShape, Enemy, Vec } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { classOf } from '../../../src/sim/enemies/reads';
import { shapeTouchesRider } from '../../../src/sim/rider/geometry';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, cardOf, hazardsOf, makeBed, nearOf } from './driver';
import type { Bed } from './driver';

/** The time limit of each test of this file, by name: the bed's own (240,000 ms), no number of the game. */
const CUT_IN_CORNERS_LIMIT_MS = RIDE_LIMIT_MS;

const CUT = 'Cut-in, Pack Flanker' as const;
const ATTACK = 'Cut-in';
const LAND = 'LA1';
const HOUND = 'Gargoyle Hound';

/** A lane as its card lays it: from the locked feet along a unit bearing, the card's length, the card's half width. */
interface Card { feet: Vec; dir: Vec; len: number; half: number }

const rectOf = (c: Card): BoxShape => shapeBox(c.feet.x, c.feet.y, c.feet.x + c.dir.x * c.len, c.feet.y + c.dir.y * c.len, c.half);

/** The four corners of the lane by name: `along` 0 at the locked origin and 1 at the lane's end, `side` to its left or its right. */
const CORNERS: readonly { name: string; along: 0 | 1; side: 1 | -1 }[] = [
  { name: 'at the locked origin, left', along: 0, side: 1 }, { name: 'at the locked origin, right', along: 0, side: -1 },
  { name: 'at the lane\'s end, the front left', along: 1, side: 1 }, { name: 'at the lane\'s end, the front right', along: 1, side: -1 },
];

/**
 * How deep the rider's hurt circle reaches past a corner's point, as a share of its radius. PICK (the plan
 * says the hit is the hurt circle against the card's shape and names no depth; the same three as
 * ./lane-boxes.test.ts asks of the Ram): three depths by halving, none so shallow that a rounding decides
 * it. Shares of a radius, no number of the game.
 */
const REACHES: readonly { name: string; parts: number }[] = [
  { name: 'half of his radius', parts: 2 }, { name: 'a quarter of his radius', parts: 4 }, { name: 'an eighth of his radius', parts: 8 },
];

/**
 * Where a rider stands off a corner of the lane: out of the rectangle on the corner's diagonal, along the
 * lane and across it by the same step, so far that his hurt circle reaches past the corner's point by its
 * radius over `parts` and to no other part of the lane nearer than the corner.
 */
function offCorner(c: Card, corner: { along: 0 | 1; side: 1 | -1 }, hurt: number, parts: number): Vec {
  const off = (hurt - hurt / parts) / Math.SQRT2;
  const a = corner.along === 0 ? 0 - off : c.len + off;
  const s = corner.side * (c.half + off);
  return { x: c.feet.x + c.dir.x * a - c.dir.y * s, y: c.feet.y + c.dir.y * a + c.dir.x * s };
}

/** A regular Pack Flanker of the first land in the first tick of its Cut-in's tell: the bed, the body and the lane as locked. */
function atTell(): { bed: Bed; e: Enemy; card: Card } {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  const rider = bed.state.rider.pos;
  const e = bed.put(bodyId(bed.data, LAND, HOUND), 'regular', { x: rider.x + nearOf(cardOf(ATTACK)), y: rider.y });
  // The loop's bound: the longest a body may stand far off, a setting of the data.
  const most = bed.ctx.ticks(settingNumber('despawn_far_delay_s'));
  for (let i = 0; i < most; i++) {
    bed.step();
    const act = e.act;
    if (act && act.state === 'tell' && act.since === bed.state.clock.tick) {
      expect(Math.hypot(act.dir.x, act.dir.y), 'the locked bearing is a unit').toBeCloseTo(1);
      return { bed, e, card: { feet: { ...e.pos }, dir: { ...act.dir }, len: enemyAttackNumber(CUT, 'reach_L'), half: enemyAttackNumber(CUT, 'laneWidth_L') / 2 } };
    }
  }
  throw new Error('the body began no Cut-in');
}

describe('O2670, the Cut-in: the box hurts corner to corner, its two front corners with it (ENEMIES-behaviours.md l.133; GAME-PLAN-settings.md l.133)', () => {
  it.each(CORNERS)('a rider whose hurt circle reaches into the corner $name is touched by the live Cut-in, at each depth of the reach', (corner) => {
    const missed: string[] = [];
    for (const reach of REACHES) {
      const { bed, e, card } = atTell();
      const hurt = bed.data.number('rider_hurt_radius_L');
      const place = offCorner(card, corner, hurt, reach.parts);
      // The place is one the card's rectangle reaches, by the rider's own reader of a box.
      expect(shapeTouchesRider(rectOf(card), place, place, hurt), `${reach.name}: the card's rectangle reaches the rider`).toBe(true);
      // The rider stands there from the lock on: the lane does not track after its lock.
      bed.state.rider.pos = { ...place };
      bed.state.rider.prev = { ...place };
      const strike = bed.ctx.ticks(enemyAttackNumber(CUT, 'strike_s'));
      const most = bed.ctx.ticks(enemyAttackNumber(CUT, 'tell_s')) + strike + bed.ctx.ticks(enemyAttackNumber(CUT, 'recovery_s'));
      const got: { attack: string; class: string; ownerId: number; once: boolean }[] = [];
      let struck = 0;
      for (let i = 0; i < most && e.act; i++) {
        bed.step();
        if (e.act?.state !== 'strike') continue;
        struck += 1;
        for (const h of hazardsOf(bed, e)) {
          if (h.phase !== 'live' || !shapeTouchesRider(h.shape, place, place, hurt)) continue;
          if (got.length === 0) got.push({ attack: h.attack, class: h.class, ownerId: h.ownerId, once: h.once });
        }
      }
      expect(struck, `${reach.name}: the strike ran its whole time`).toBe(strike);
      if (got.length === 0) missed.push(`${reach.name}, at (${place.x}, ${place.y})`);
      else expect(got, reach.name).toEqual([{ attack: ATTACK, class: classOf(CUT), ownerId: e.id, once: true }]);
    }
    expect(missed, 'the reaches into the corner that the Cut-in did not touch').toEqual([]);
  }, CUT_IN_CORNERS_LIMIT_MS);
});
