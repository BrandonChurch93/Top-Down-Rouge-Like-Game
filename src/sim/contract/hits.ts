// Contract 2: where a hit comes from, what kind it is, and the one reading of a frontal guard
// (game-plan/ENEMIES-behaviours.md l.163, the Heavy Shieldbearer's card; ENEMIES-elites.md l.35, the
// Captain's). The plan: the GuardArc is "centred on its facing, measured to the attack origin or incoming
// projectile"; a guard "reduces eligible direct frontal damage to half"; "Hits resolving from behind, area
// hits, and weapons flagged as piercing bypass guard". Pure functions: they read a hit and the state and
// write nothing. The weapons fill the hit (EnemyHit.from, kind, pierces: modules.ts); whoever lands it
// (enemies.damage, boss.damage) asks here, halves and marks the event enemyHit `guarded`. Whether the guard
// is up in the body's pose, the arc's angle and the share are the owner's, from the body's card.
import { cos, hypot } from '../../core/math';
import type { SimEventBody } from './events';
import type { EnemyHit } from './modules';
import type { State, Vec } from './types';

/**
 * The place this hit comes from, for a guard; null when it has none.
 *  - `from` given: that place.
 *  - No `from` and no `kind`: a hit made before contract 2 (a caller that fills nothing). It is read as it was:
 *    from where the knight stands, so that no run moves until the weapons fill their hits.
 *  - No `from` but a `kind`: a strike with no place on the ground (a bolt from the sky, a curse). It has no
 *    side.
 */
export function hitOrigin(state: State, hit: EnemyHit): Vec | null {
  if (hit.from !== undefined) return hit.from;
  return hit.kind === undefined ? state.rider.pos : null;
}

/**
 * True when the place `from` lies in a body's frontal arc: `body` is the body's centre, (fx, fy) its facing
 * as a unit vector, `half` half the arc's whole angle in radians (l.163: the arc is centred on the facing and
 * measured to the origin). A place on the body's own centre is in front.
 * The arc's edge is in the arc as far as the cosine is exact, and at a quarter turn it is not: the core's
 * cos(PI / 2) is a hair over zero, so with `half` a quarter turn a place exactly abeam of the body reads
 * behind (J's finding of Dec 3, 2026, on the Bulwark Slam's shield; held in tests/sim/contract/hits.test.ts).
 * A caller that means the whole front half of the ground, its line with it, tests the sign of
 * dx * fx + dy * fy itself. The line below is not turned: it would move every guard that reads it.
 */
export function inGuardArc(body: Vec, fx: number, fy: number, half: number, from: Vec): boolean {
  const dx = from.x - body.x;
  const dy = from.y - body.y;
  const d = hypot(dx, dy);
  const facing = d > 0 ? (dx * fx + dy * fy) / d : 1;
  return facing >= cos(half);
}

/**
 * True when a guard that is up takes this hit: a direct hit of a weapon that does not pierce, from a place
 * inside the frontal arc (l.163). An area hit, a tick of a status and a hit that pierces pass; so does a
 * hit from behind.
 * PICK (ENEMIES-behaviours.md l.163 measures the arc "to the attack origin"; the manager's ruling of Dec 2,
 * 2026, 10:43 PM MT, Part 1 point 1, leaves a strike with no place on the ground to the build): a strike
 * that says its kind and has no place has no front to come from and passes the guard. The one line to turn
 * is in hitOrigin.
 */
export function hitGuarded(state: State, hit: EnemyHit, body: Vec, fx: number, fy: number, half: number): boolean {
  if (hit.kind !== undefined && hit.kind !== 'direct') return false;
  if (hit.pierces === true) return false;
  const from = hitOrigin(state, hit);
  return from !== null && inGuardArc(body, fx, fy, half, from);
}

/**
 * T51 (the event enemyHit, events.ts; game-plan/SOUND.md l.166): what the event carries of a request's
 * kind, to be spread into the event by whoever lands the hit: `{ kind: 'status' }` for a tick of a status,
 * and nothing at all for every blow and for a request that says no kind. The one reading for every sender,
 * so that none copies a blow's word and none forgets the tick's. An object of its own on every asking.
 */
export function hitKindTold(hit: Pick<EnemyHit, 'kind'>): { kind?: 'status' } {
  return hit.kind === 'status' ? { kind: 'status' } : {};
}

/**
 * T51: true when an event enemyHit carries the key `kind` with anything but the one word 'status' (a
 * blow's word, or a key that holds nothing). False for every other event. The bed asks it of every event
 * of every ride.
 */
export function hitKindStrays(event: SimEventBody): boolean {
  return event.type === 'enemyHit' && 'kind' in event && event.kind !== 'status';
}
