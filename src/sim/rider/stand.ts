// The rider among bodies: how a body stands against his mount (BALANCE-feel.md l.249, l.250), and the switch
// of the solid body inside. One reading for his step (index.ts) and for the way-out probe (way-out.ts).
// Moved here whole from index.ts, no word of a rule changed.
import { RIDER_PASSING } from '../contract/index';
import type { Barrier, Ctx, Enemy, Solid, State } from '../contract/index';
import { powInt } from '../../core/math';

/**
 * The switch of the solid body inside as at its rim (the manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT,
 * point 1: "One switch, on"; his ruling, not a pick). The grace is not touched (BALANCE-feel.md l.251). After
 * it a giant's, a boss's or a lord's body is solid again by l.250, inside as at its rim: while his circle
 * lies over such a body and no grace runs, the part of his own step that points at the body's middle is not
 * taken, the part along the flank is kept whole, and the shove of addendum 008 carries him out. On:
 *  - the shove's thumb (sideOf) is his steer as his step keeps it, less the part that points at the body's
 *    middle: a knight who steers at the middle of a body that stands over him at a wall has no thumb along
 *    the wall, and the shove takes him out the shorter way. MEASURED before it, Dec 3, 2026 (a giant
 *    enemy_boss_body_radius_L inside a Courtyard wall, the knight between its middle and the wall, steering
 *    at its middle on every tick): he lay over it on 600 ticks of 600; the thumb read whole had a part along
 *    the wall back toward the middle, and the shove went "his way" back under the body;
 *  - at the rim, of a step that would end inside the body the part at its middle is taken to the rim and no
 *    farther (throughBodies): he stands on the rim, and does not step into the body and wait for the shove;
 *  - where the shove moves nothing because neither side is free (addendum 008, rule 2, fifth bound) his step
 *    is taken whole and that body's shove is not laid on it (throughBodies, shutIn; "zero hard pin",
 *    BALANCE-feel.md l.250);
 *  - where a line of the plan carries him through a body, that line governs: the grace (phasing), and the
 *    Herald on its wide stilts (standOf; ENEMIES-bosses.md l.128 and its card l.166).
 * Regular enemies and elites are not touched; a lord's body is as a boss's (addendum 008, rule 7); the shove
 * takes nothing from his riding. Off: the rider is as he was before the ruling. To undo, false here.
 */
export const SOLID_INSIDE = true;

/**
 * The key of the boss fight's own state under which the Hollow Herald keeps its stilts (the boss module's
 * BETWEEN_THE_STILTS_KEY, src/sim/boss/warlord-la7.ts; `wide` is true while they are planted wide). A name,
 * read here as the manager's mail BUILD-22 orders: "read V1's fight.own['warlord.la7'].wide".
 */
const STILTS_KEY = 'warlord.la7';

/**
 * True for the Herald of LA7 while its stilts are planted wide (ENEMIES-bosses.md l.128: "One case gives no
 * shove: the Herald of LA7 while its stilts are planted wide"; its card, LA7-gloaming-glade.md l.166: "While
 * the stilts are planted wide the Herald's body gives no shove ... and the stilts are thin posts that do not
 * block the knight"): he rides straight under it.
 */
export function onWideStilts(state: State, e: Enemy): boolean {
  if (!SOLID_INSIDE) return false;
  const fight = state.boss;
  if (fight === null || fight.enemyId !== e.id) return false;
  const stilts = fight.own[STILTS_KEY];
  return typeof stilts === 'object' && stilts !== null && !Array.isArray(stilts) && stilts['wide'] === true;
}

/**
 * How a body stands against the rider's mount (BALANCE-feel.md l.249, l.250).
 * A part (EnemyForm 'part': a boss's or an elite's) is no body to the mount, whatever its class word: the
 * lead's ruling of Dec 4, 2026, 4:08 PM MT, his and not a pick ("standOf answers none for a part (form part),
 * whatever its class word, as it already does for a boss's parts; no slowing and no slide by a part";
 * ENEMIES-elites.md l.540, the Chime Caller's planted staff: "non-solid ... `Light` health class ... never
 * blocks riding"). The word is its health's. A boss's part carries none (src/sim/boss/role.ts, addPart).
 * A lord's helper held outside its window stands as the regular it is (row O2452 of the keeper's list;
 * ENEMIES-lords.md l.41: "All are the land's base regulars ... Outside that window helpers never attack, deal
 * contact damage or block the rider's escape"). The first two are the lords' frame's (Enemy.holdAttackUntil,
 * Enemy.harmlessUntil). PICK (game-plan/ENEMIES-lords.md l.41 names no measure of "block"): left as built, no
 * helper's window is read here. Every helper a lord of the data calls is of a small class (MEASURED on the
 * real loop, lands 1, 2 and 7), so it is the crowd rule's friction alone, which by BALANCE-feel.md l.249 can
 * "never pin the rider": none is slid round, none turns him, and the way-out probe counts the same share
 * (way-out.ts). Held by tests/sim/rider/lord-helper-stand.test.ts, which is red the day a lord calls a Heavy.
 * To undo (no friction either): 'none' here for a body of form 'helper' while harmlessAt holds it and the
 * fight's body is a Lord's.
 */
export type Stand = 'small' | 'heavy' | 'solid' | 'none';
export function standOf(state: State, e: Enemy): Stand {
  const form: string = e.form;
  const hpClass: string = e.hpClass;
  if (form === 'part') return 'none';
  if (onWideStilts(state, e)) return 'none';
  if (form === 'giant' || form === 'boss' || hpClass === 'Boss' || hpClass === 'Lord') return 'solid';
  if (form === 'elite' || form === 'namedElite' || hpClass === 'Heavy' || hpClass === 'Elite') return 'heavy';
  if (hpClass === 'Fodder' || hpClass === 'Light' || hpClass === 'Medium') return 'small';
  return 'none';
}

/** True for a barrier the knight still passes (Barrier.passing holds RIDER_PASSING). */
export function passed(s: Solid): boolean {
  return s.class === 'barrier' && ((s as Barrier).passing?.includes(RIDER_PASSING) ?? false);
}

/**
 * The share of his speed the bodies leave him (BALANCE-feel.md l.249: "Each simultaneous small-body overlap
 * multiplies knight speed by `rider_small_crowd_mult`, floored at `rider_small_crowd_floor`"; l.250: the
 * slide round a Heavy or an Elite at `rider_heavy_block_mult`). `small` is how many small bodies his body
 * circle overlaps; `heavy` is true where he slides round a Heavy or an Elite.
 * PICK (BALANCE-feel.md l.249, l.250 name each speed a minimum): where both rules bear on him the slower
 * of the two holds and they are not multiplied, so that he never rides under the Heavy slide's speed.
 */
export function bodiesShare(ctx: Ctx, small: number, heavy: boolean): number {
  let mult = 1;
  if (small > 0) mult = Math.max(ctx.data.number('rider_small_crowd_floor'), powInt(ctx.data.number('rider_small_crowd_mult'), small));
  if (heavy) mult = Math.min(mult, ctx.data.number('rider_heavy_block_mult'));
  return mult;
}
