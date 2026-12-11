// THE WOLF'S LANE OF BROKEN HUNT COUNT IS ITS CARD'S RECTANGLE, THE CONTRACT'S BOX (the lead's bb37 (3) of
// Dec 10, 2026, 12:29 PM MT: "read the four lanes ... against their cards. For each that is a lane of the
// contracts box write a failing test alone"). A FAILING TEST ALONE: no file of src and no other test is
// touched; the cure is the signature's owner's.
//
// THE CARD: game-plan/boss-cards/LA2-blackwood-weald.md l.140 "the first wolf shows its full Cut-in Charge
// lane"; l.141 "use regular Cut-in lane 1.50 L by 0.52 L and 0.26 s travel, Hit; no additive body hit";
// game-plan/ENEMIES-behaviours.md l.135, the Cut-in's Strike: "1.50 L long by 0.52 L wide ... Move the front
// of a 0.52 L deep hurtbox along the lane, using the full width and clipping its feet-side edge at the locked
// origin". A lane, so a rectangle: the manager's ruling BUILD-36 (the lead's mail of Dec 3, 2026, 5:01 PM MT),
// point one, "nothing of a lane hurts beyond its card's rectangle", and src/sim/boss/lane.ts, laneTold: the
// shape a lane is told by is the contract's box, its four corners with it.
//
// TODAY (src/sim/boss/warlord-la2.ts l.114) the beat's one mark is a capsule from the wolf to the lane's end,
// as wide as the lane: it is told and it hurts half a lane's width BEHIND the wolf's feet and half a width
// PAST the lane's end, where the card's rectangle holds no ground, and its ends are round.
//
// Every expected place is worked here from the wolf, the rider and the Cut-in's card, read by name from the
// data; no number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { enemyCardNumber } from '../../../src/data/index';
import { laneBox } from '../../../src/sim/boss/lane';
import type { Lane } from '../../../src/sim/boss/lane';
import type { Joint } from '../../../src/sim/boss/role';
import { warlord, warlordOwn } from '../../../src/sim/boss/warlord';
import type { WarlordKit } from '../../../src/sim/boss/warlord';
import { BROKEN_HUNT_COUNT, brokenHuntCount } from '../../../src/sim/boss/warlord-la2';
import type { AnyShape, Enemy, HazardShape, Vec } from '../../../src/sim/contract/index';
import { inside } from './helpers';
import { NEAR, at, phaseLog, rideTo, roleFixture, standing, untilPhase } from './role-helpers';
import type { RoleFixture } from './role-helpers';

/**
 * This file's own limit for a test, in the machine's milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM
 * MT: a test's limit is a named number of its own). The tests ride the role's fixture, not the real loop.
 * No number of the game.
 */
const ROLE_FIXTURE_MS = 60_000;
vi.setConfig({ testTimeout: ROLE_FIXTURE_MS });

type F = RoleFixture<WarlordKit>;
const CUT_IN = 'Cut-in, Pack Flanker';
const WOLF = 'Pack Flanker';
/** The Weald. */
const LAND = brokenHuntCount().land;
/** What two workings of one place may differ by: the arithmetic's, no number of the game. */
const TINY = 1e-9;
const HALF = 2;
const QUARTER_TURN = Math.PI / HALF;

/** The Cut-in's lane by its card, from a wolf toward a rider: its two ends and its half width. */
function cardLane(wolf: Vec, rider: Vec): { card: Lane; aim: number; long: number } {
  const long = enemyCardNumber(CUT_IN, 'Strike', 'long_L');
  const aim = Math.atan2(rider.y - wolf.y, rider.x - wolf.x);
  const end = at(wolf, aim, long);
  return { card: { x0: wolf.x, y0: wolf.y, x1: end.x, y1: end.y, r: enemyCardNumber(CUT_IN, 'Strike', 'wide_L') / HALF }, aim, long };
}

/** The shape IS the card's rectangle as the contract's box: its five numbers (as tests/sim/boss/lanes.test.ts holds a lane of the bosses). */
function expectIsCard(s: AnyShape | HazardShape, card: Lane, what: string): void {
  expect(s.kind, `${what}: the lane's shape is the contract's box`).toBe('box');
  if (s.kind !== 'box') return;
  const box = laneBox(card);
  for (const k of ['x', 'y', 'hx', 'hy', 'w'] as const) expect(Math.abs(s[k] - box[k]), `${what}: the box's ${k}`).toBeLessThanOrEqual(TINY);
}

/** The Thane at the end of her Rallying Roar with one wolf of her guards well inside the ring, the rider a way off it. */
function thane(): { f: F; wolf: Enemy; rider: Vec; beat: () => ReturnType<NonNullable<ReturnType<typeof brokenHuntCount>['seams']['beat']>> } {
  const sign = brokenHuntCount();
  const f: F = roleFixture((frame) => warlord(frame, [sign]), 'Warlord', false, LAND);
  f.answer = () => true;
  untilPhase(f, 'recovery', 'roar');
  const bag = warlordOwn(f.fight);
  expect(bag.guards.length).toBeGreaterThan(0);
  // The first of her order a wolf, the rest guards of another behaviour.
  const other = bag.guards.find((g) => g.kind !== WOLF)?.kind ?? '';
  bag.guards.forEach((g, k) => (g.kind = k === 0 ? WOLF : other));
  const wolf = f.state.enemies.find((e) => e.id === bag.guards[0]!.id)!;
  const ring = f.fight.ring!;
  // The wolf at the ring's middle, the rider a quarter of the ring's radius from it, on no axis: the test's own places.
  wolf.pos.x = ring.x;
  wolf.pos.y = ring.y;
  const rider = at(ring, QUARTER_TURN / HALF, ring.r / (HALF * HALF));
  rideTo(f, rider);
  const afterRoar: Joint = { next: 'rest', last: 'roar', nth: 1, step: 1, loop: bag.loop };
  return { f, wolf, rider, beat: () => sign.seams.beat!(f.state, f.ctx, f.fight, f.body, afterRoar) };
}

describe('Broken Hunt Count: the wolf\'s Cut-in lane is its card\'s rectangle, the contract\'s box (LA2 l.140, l.141; ENEMIES-behaviours.md l.135)', () => {
  it('the beat\'s one mark is the box of the regular Cut-in lane, from the wolf\'s place toward the rider: its five numbers', () => {
    const t = thane();
    const beat = t.beat()!;
    expect(beat).not.toBeNull();
    expect(beat.name).toBe(BROKEN_HUNT_COUNT);
    expect(beat.marks).toHaveLength(1);
    expectIsCard(beat.marks[0]!.shape, cardLane(t.wolf.pos, t.rider).card, 'the first wolf\'s lane, as the seam names it');
  });

  it('"clipping its feet-side edge at the locked origin": no ground behind the wolf\'s feet and none past the lane\'s end is in the mark; its four corners are', () => {
    const t = thane();
    const shape = t.beat()!.marks[0]!.shape;
    const { card, aim, long } = cardLane(t.wolf.pos, t.rider);
    // Half the lane's half width off an end, on the lane's middle line: inside a capsule's round end, outside the rectangle.
    const off = card.r / HALF;
    expect(inside(shape, at(t.wolf.pos, aim, -off)), 'a place behind the wolf\'s feet-side edge, on the lane\'s line').toBe(false);
    expect(inside(shape, at(t.wolf.pos, aim, long + off)), 'a place past the lane\'s far end, on the lane\'s line').toBe(false);
    // The rectangle's four corners, each a hair inside it: outside a capsule's round ends.
    for (const along of [NEAR, long - NEAR]) for (const side of [QUARTER_TURN, -QUARTER_TURN]) {
      expect(inside(shape, at(at(t.wolf.pos, aim, along), aim + side, card.r - NEAR)), `the corner ${along === NEAR ? 'at the wolf\'s feet' : 'at the lane\'s end'}, ${side > 0 ? 'one side' : 'the other'}`).toBe(true);
    }
  });

  it('through the role: the lane that stands on the field in the count\'s tell is that box, and so is the ground it hurts on', () => {
    const f: F = roleFixture((frame) => warlord(frame, [brokenHuntCount()]), 'Warlord', false, LAND);
    f.answer = () => true;
    const bag = warlordOwn(f.fight);
    const inCount = (): boolean => bag.phase === 'beat' && bag.attack === BROKEN_HUNT_COUNT;
    // The places as they stand the tick before the count begins: the lane is aimed and locked then.
    let wolfAt: Vec | null = null, riderAt: Vec | null = null;
    phaseLog(f, () => {
      if (inCount()) return true;
      const g = bag.guards.find((x) => x.kind === WOLF);
      const body = g === undefined ? undefined : f.state.enemies.find((e) => e.id === g.id && !e.gone && e.hp > 0);
      wolfAt = body === undefined ? null : { ...body.pos };
      riderAt = { ...f.state.rider.pos };
      return false;
    });
    expect(inCount(), 'her count began').toBe(true);
    const shown = standing(f).filter((h) => h.attack === BROKEN_HUNT_COUNT);
    expect(shown).toHaveLength(1);
    expect(wolfAt, 'a living wolf of her guards before the count').not.toBeNull();
    expectIsCard(shown[0]!.shape, cardLane(wolfAt!, riderAt!).card, 'the lane on the field in the tell');
  });
});
