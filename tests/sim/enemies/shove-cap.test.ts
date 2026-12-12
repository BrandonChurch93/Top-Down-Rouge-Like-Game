// THE SHIELD SHOVE'S CAP (the lead's en33 of Dec 10, 2026, 9:50 AM MT, point 2; found by the contract's
// builder: two Shield Shoves stood at once on LA1.2). game-plan/ENEMIES-behaviours.md l.167, the card's When:
// "`cooldown_s` 3.10 s; one active, with a second allowed from LA6 onward only on a different rider approach
// angle." Before the cure the module gave the Shove the Swarmer Hook's count (capOf: "every card that is no
// lane and no elite's").
//
// One clause, one test:
//  (1) under the card's land, on every land that holds a Heavy Shieldbearer: never two Shoves in progress;
//  (2) from that land on, two bodies on one approach: never two;
//  (3) from that land on, two bodies on different approaches: two at once (the second IS allowed);
//  (4) from that land on, three bodies on three different approaches: never three;
//  (5) the PICK of what a different approach is: two bearings farther apart than the Shove's own fan is wide.
//
// No number of the game is typed: the counts and the land are the card's own sentence, the fan the card's
// Strike, the bodies the rosters' by their behaviour. The bodies are rooted (a slow of nought) so that the
// bearings they are set on are the bearings they shove on.
import { describe, expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { levelId } from '../../../src/sim/contract/index';
import type { DataId, Enemy } from '../../../src/sim/contract/index';
import { asin, cos, sin } from '../../../src/core/math';
import { bodyDef, bodyId } from '../../../src/sim/enemies/index';
import { VIEW_OF_ONE, attacking, cardOf, first, makeBed } from './driver';
import type { Bed } from './driver';

const ROLE = 'Heavy Shieldbearer';
const SHOVE = 'Shield Shove';
/** The count words and the order words of the plan's sentences, each at the place of its count: a reading aid, no number of the game. */
const COUNTS = ['zero', 'one', 'two', 'three'];
const ORDERS = ['zeroth', 'first', 'second', 'third'];
/** Degrees in half a turn: a unit of angle. */
const HALF_TURN_DEG = 180;
const TURN = 2 * Math.PI;

const SENTENCE = /(\w+) active, with a (\w+) allowed from LA(\d+) onward only on a different rider approach angle/.exec(cardOf(SHOVE).fields['When']!.raw);
/** The card's own words: the count through the early lands, the count from the later land on, and that land. */
const CAP = COUNTS.indexOf(SENTENCE?.[1] ?? '');
const CAP_LATER = ORDERS.indexOf(SENTENCE?.[2] ?? '');
const FROM_LAND = Number(SENTENCE?.[3]);
/** The Shove's fan, whole, in radians (the card's Strike: "Cone at 70 degrees"). */
const FAN = (first(cardOf(SHOVE), 'Strike', 'degree') * Math.PI) / HALF_TURN_DEG;

const probe = makeBed();
/** Every land whose roster holds a Heavy Shieldbearer, with that body. */
const LANDS: { land: number; code: string; body: DataId }[] = probe.data.tables.rosters.flatMap((l) => {
  const b = l.bodies.find((x) => x.fields['Behaviour']?.raw === ROLE);
  return b ? [{ land: l.number, code: l.code, body: bodyId(probe.data, l.code, b.name) }] : [];
});
const EARLY = LANDS.filter((l) => l.land < FROM_LAND);
const LATE = LANDS.filter((l) => l.land >= FROM_LAND);

/** A bed on the first level of a land, at the view of 1 by name (the test is not about the view). */
function bedOf(land: number): Bed {
  const row = levels.find((l) => l.number === land)!.levels[0]!;
  return makeBed(undefined, VIEW_OF_ONE, levelId({ land, level: row.level }));
}

/**
 * Regular Shieldbearers rooted round the rider on the bearings given (radians, from the rider out to the
 * body), each where its card's "When" holds and outside the touch. Returns the most Shoves in progress on
 * one tick over two rounds of the card.
 */
function mostAtOnce(l: { land: number; body: DataId }, bearings: number[]): number {
  const bed = bedOf(l.land);
  const def = bodyDef(bed.data, l.body, 'regular');
  const card = def.cards.find((c) => c.name === SHOVE)!;
  const rider = bed.state.rider.pos;
  const touch = def.radius + bed.data.number('rider_hurt_radius_L');
  const d = (touch + card.rangeL) / 2;
  const bodies: Enemy[] = bearings.map((a) => {
    const e = bed.put(l.body, 'regular', { x: rider.x + cos(a) * d, y: rider.y + sin(a) * d });
    e.slowMult = 0;
    return e;
  });
  const round = card.cooldownS + card.tellS + card.strikeS + card.recoveryS;
  let most = 0;
  let any = 0;
  bed.step(bed.ctx.ticks(bed.data.number('arrival_grace_s') + 2 * round), () => {
    const now = bodies.filter((e) => attacking(e)).length;
    most = Math.max(most, now);
    any += now;
  });
  // The bodies did shove: a bed in which none began a tell would hold every "never".
  expect(any, `land ${l.land}: no Shove began`).toBeGreaterThan(0);
  return most;
}

/** The least angle two bodies stand apart at the touch without overlapping: the nearest two bodies can share an approach. */
function nearest(l: { body: DataId }): number {
  const r = bodyDef(probe.data, l.body, 'regular').radius;
  return 2 * asin(r / (r + probe.data.number('rider_hurt_radius_L')));
}

describe('the Shield Shove\'s cap (ENEMIES-behaviours.md l.167: "one active, with a second allowed from LA6 onward only on a different rider approach angle")', () => {
  it('the card\'s sentence names the two counts and the land, and both kinds of land hold a Heavy Shieldbearer', () => {
    expect(SENTENCE).not.toBeNull();
    expect(CAP).toBeGreaterThan(0);
    expect(CAP_LATER).toBe(CAP + 1);
    expect(Number.isInteger(FROM_LAND)).toBe(true);
    expect(EARLY.length).toBeGreaterThan(0);
    expect(LATE.length).toBeGreaterThan(0);
    // The test's own ground: two bodies can stand on one approach, nearer in angle than the fan is wide.
    for (const l of LANDS) expect(nearest(l)).toBeLessThan(FAN);
  });

  it.each(EARLY)('(1) $code, under the card\'s land: two Shieldbearers on opposite sides of the rider never shove at once', (l) => {
    expect(mostAtOnce(l, [0, TURN / 2])).toBe(CAP);
  });

  it.each(LATE)('(2) $code, from the card\'s land on: two Shieldbearers on one approach never shove at once', (l) => {
    expect(mostAtOnce(l, [0, nearest(l)])).toBe(CAP);
  });

  it.each(LATE)('(3) $code, from the card\'s land on: two Shieldbearers on opposite sides of the rider shove at once, the second allowed', (l) => {
    expect(mostAtOnce(l, [0, TURN / 2])).toBe(CAP_LATER);
  });

  it.each(LATE)('(4) $code, from the card\'s land on: three Shieldbearers on three different approaches never shove three at once', (l) => {
    expect(mostAtOnce(l, [0, TURN / 3, (2 * TURN) / 3])).toBe(CAP_LATER);
  });

  it.each(LATE)('(5) $code, the PICK of a different approach: two bearings nearer than the Shove\'s fan is wide are one approach, two farther apart are two', (l) => {
    const slack = (FAN - nearest(l)) / 2;
    expect(mostAtOnce(l, [0, FAN - slack])).toBe(CAP);
    expect(mostAtOnce(l, [0, FAN + slack])).toBe(CAP_LATER);
  });
});
