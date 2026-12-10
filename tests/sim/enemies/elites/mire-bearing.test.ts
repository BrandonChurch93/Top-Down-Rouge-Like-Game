// Mire Grasp's rings against a rider who stands lie the way he last rode (game-plan/ENEMIES-elites.md l.218:
// "BOTH locked at W1 onset at 0.40 L and 1.60 L ahead along the rider's current velocity bearing (if rider
// speed is zero, falls back to the rider's last facing bearing"; GAME-PLAN-systems.md l.92: "Facing is the
// last direction ridden; he keeps it while standing still"; l.93, the option: "the mouse or right stick sets
// the facing for forward weapons only").
//
// WHY THIS FILE (addendum 036, rule 6: "A rule outside the weapons that reads `rider.facing` where the plan's
// words mean the facing reads the way forward ... the same line of the elites' play"; the lead's yes of
// Dec 5, 2026, 11:20 PM MT: "rider.dir alone, the way he last rode, and not the told side; red first").
// RED FIRST: written while `lockOn` of src/sim/enemies/elites/play.ts read the side his picture shows
// (`rider.facing`, level to the right or the left) for a rider who stands.
//
// What is held:
//  - a rider who stands: the rings lie at the card's own distances ahead of him along `rider.dir`, on every
//    bearing of a turn cut in eight, whichever side his picture shows;
//  - a side told by the option (`rider.faceTold`) moves nothing: the rings of a Witch are no forward weapon;
//  - a rider who rides: the rings lie along his velocity's bearing, whatever `rider.dir` says (l.218);
//  - the veteran's third ring (l.224) lies on the same line.
//
// Beds of the hand, not the real loop. No number of the game is typed: each is the card's own, read by its key.
import { describe, expect, it } from 'vitest';
import type { Hazard, Vec } from '../../../../src/sim/contract/index';
import { eliteTrimNumber } from '../../../../src/data/index';
import { eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { half, makeEliteBed, NEVER, polar } from './bed';

/** The clock's limit of each test (beds, not the real loop). No rule reads it. */
const LIMIT_MS = 60_000;

const ELITE = 'Coven Mire-Witch';
const H = 'Mire Grasp, Coven Mire-Witch';
const n = (key: string): number => eliteNumber(H, key);
const t = (key: string): number => eliteTrimNumber(ELITE, key);
/** Where the rider stands as the card begins: inside its range, on the first axis from the Witch. */
const RIDER: Vec = { x: half(n('rangeFrom_L') + n('range_L')), y: 0 };
/** A full turn in degrees and the bearings it is cut into: counts of the test, not of the game. */
const TURN = 360;
const BEARINGS = 8;
const DEGREES: readonly number[] = Array.from({ length: BEARINGS }, (_, i) => (TURN * i) / BEARINGS);
/** A length of 1: the way of a bearing. */
const way = (deg: number): Vec => polar(1, deg);
const SIDES: readonly (1 | -1)[] = [1, -1];

interface Rider { dir: Vec; facing: 1 | -1; vel?: Vec; told?: 1 | -1 }

/** One try of the card on an open floor: the rings it laid in the order of its marks. */
function rings(r: Rider, veteran = false): Hazard[] {
  const bed = makeEliteBed(ELITE, false, veteran);
  bed.state.field.solids = [];
  bed.rider(RIDER.x, RIDER.y);
  bed.state.rider.dir = { ...r.dir };
  bed.state.rider.facing = r.facing;
  if (r.vel) bed.state.rider.vel = { ...r.vel };
  if (r.told !== undefined) bed.state.rider.faceTold = r.told;
  const at = bed.cards.findIndex((c) => c.heading === H);
  const bag = bed.bag();
  bag.cds = bag.cds.map((_, i) => (i === at ? 0 : NEVER));
  bed.step();
  expect(bag.card, 'the card begins').toBe(at);
  return bed.hazards().filter((h) => h.ownerId === bed.e.id && h.own['form'] === 'disk');
}

/** The centres of the rings, each as far along `u` from the rider and as far off that line. */
function along(laid: readonly Hazard[], u: Vec): { ahead: number; off: number }[] {
  return laid.map((h) => {
    expect(h.shape.kind).toBe('circle');
    const c = h.shape as { x: number; y: number };
    const dx = c.x - RIDER.x;
    const dy = c.y - RIDER.y;
    return { ahead: dx * u.x + dy * u.y, off: dx * u.y - dy * u.x };
  });
}

/** The rings lie on the line of `u` from the rider at these distances, in the card's order. */
function holds(laid: readonly Hazard[], u: Vec, distances: readonly number[], what: string): void {
  const got = along(laid, u);
  expect(got.length, `${what}: the rings laid`).toBe(distances.length);
  got.forEach((g, i) => {
    expect(g.ahead, `${what}: ring ${i} ahead`).toBeCloseTo(distances[i]!);
    expect(g.off, `${what}: ring ${i} off the line`).toBeCloseTo(0);
  });
}

describe('Mire Grasp against a rider who stands: the rings lie the way he last rode (ENEMIES-elites.md l.218)', () => {
  const two = [n('ahead_L'), n('ahead2_L')];

  for (const deg of DEGREES) {
    for (const facing of SIDES) {
      it(`he last rode on the bearing of ${deg} degrees, his picture to the ${facing > 0 ? 'right' : 'left'}: both rings lie ahead on that bearing`, { timeout: LIMIT_MS }, () => {
        holds(rings({ dir: way(deg), facing }), way(deg), two, 'standing');
      });
    }
  }

  it('a side told by the option moves nothing: the rings are no forward weapon (GAME-PLAN-systems.md l.93)', { timeout: LIMIT_MS }, () => {
    for (const deg of DEGREES) {
      for (const told of SIDES) holds(rings({ dir: way(deg), facing: told, told }), way(deg), two, `told ${told}, ${deg} degrees`);
    }
  });

  it('a rider who rides: the rings lie along his velocity\'s bearing, whatever the way he last rode says', { timeout: LIMIT_MS }, () => {
    for (const deg of DEGREES) {
      const speed = makeEliteBed(ELITE).data.number('knight_ride_speed_L_s');
      const vel = polar(speed, deg);
      // The way last ridden is laid a quarter turn off his velocity, and his picture to either side.
      for (const facing of SIDES) holds(rings({ dir: way(deg + TURN / 4), facing, vel }), way(deg), two, `riding, ${deg} degrees`);
    }
  });

  it('a veteran\'s third ring (l.224) lies on the same line', { timeout: LIMIT_MS }, () => {
    for (const deg of DEGREES) {
      for (const facing of SIDES) holds(rings({ dir: way(deg), facing }, true), way(deg), [...two, t('trimAlong_L')], `a veteran, ${deg} degrees`);
    }
  });
});
