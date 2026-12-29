// THE DEAD FUSE'S POP (kit/REQUESTS.md R195 and R197; the effects' painter's Q7, ruled yes by the lead Dec 6,
// 2026, 4:37 AM MT and 7:53 AM MT): a Siege Sapper felled before its blast goes off dry
// (game-plan/ENEMIES-behaviours.md l.303 to l.307). The rules lay a hazard that hurts no rider for it
// (src/sim/enemies/sapper.ts, died: `own.hand` its hand's word, a circle) and say its beat on the tick it goes
// off (popBeat: attackBeat, beat strike, with the hazard's id): at once for a Sapper the rider felled, the
// chain's delay later for a link.
//
// WHAT THE SCENE LISTS, from the tick of that beat for the pop's life: TWO items of the kind `burst`, as the
// painter that stands reads them (src/world/effects/deadfuse.ts, "TWO LOOKS on the kind `burst`, because the
// order is two places"; the lead's ruling of Dec 6, 2026, 5:39 AM MT: "the flash and the grit under the bodies'
// feet, the puffs over the bodies (smoke is in the air); the scene builder sets it with the build"):
//   `dead_fuse`        on the ground, under every body;
//   `dead_fuse_smoke`  over the bodies and under their health marks (R197: "no puff lies over a bar").
// On both: `id` the rules' hazard of the pop, `x`, `y` its middle, `size` its radius, `t` the share of the
// pop's life that is spent, `stateSince` the tick it went off on the scene's clock (R195's word).
//
// PICKS, each with its undo:
//  - THE KIND IS `burst` and the looks are two. R195 (written Dec 6, 4:37 AM MT) says "ONE item of the kind
//    shape"; the ruling of 5:39 AM MT and the painter on main came after it and stand on two bursts. To undo:
//    DEAD_FUSE_KIND, and one look.
//  - NO STAND-IN: each is listed only where a painter answers for its look (model.ts), as a keg's blast is.
//    The lead's word of Dec 8, 2026, 5:37 AM MT: "do not build a stand-in look". To undo: drop the condition.
//  - A POP WHOSE HAZARD IS NOT IN THE STATE ON THE TICK OF ITS BEAT lays nothing: the beat names no radius.
//    The rules keep the hazard for the card's strike after the beat (sapper.ts, died: `endAt`). To undo: a
//    memory of the pops seen, as model.ts keeps the kegs' rings.
import { behaviourAttackNumber, enemyCardNumber } from '../../data/index';
import type { BehaviourAttackCard } from '../../data/index';
import { ticksOf } from '../../sim/contract/index';
import type { Hazard } from '../../sim/contract/index';
import * as effectsOfTheWorld from '../../world/effects/index';
import type { DrawItem } from './kinds';
import type { Camera } from './model';

/** Only delayed links carry the dead body's id. */
export function siegeLink(h: Hazard): boolean {
  return h.own['body'] === 'enemy_la1_siege_sapper' && isDeadFusePop(h);
}

/** The neutral spark, flash and smoke share one anchor. If only a cap of
 * the blast reaches the screen, keep the near half of the art in that cap.
 * Never pull an entirely offscreen pop into view. */
export function fitSiegeLink(it: DrawItem, cam: Camera): void {
  const x = Math.max(cam.x - cam.w / 2, Math.min(it.x, cam.x + cam.w / 2));
  const y = Math.max(cam.y - cam.h / 2, Math.min(it.y, cam.y + cam.h / 2));
  const cut = Math.hypot(x - it.x, y - it.y);
  if (cut <= 0 || cut >= it.size) return;
  it.x = x;
  it.y = y;
  it.size -= cut;
}

/** The kind and the two looks the pop is listed under (src/world/effects/deadfuse.ts, DEAD_FUSE_KIND, DEAD_FUSE_LOOKS). */
export const DEAD_FUSE_KIND = 'burst';
export const DEAD_FUSE_LOOK = 'dead_fuse';
export const DEAD_FUSE_SMOKE = 'dead_fuse_smoke';

/** The rules' word of the hand on the pop's hazard (src/sim/enemies/sapper.ts, DEAD_FUSE; tests/scenes/level/dead-fuse.test.ts holds it against the rules' own pop). */
export const DEAD_FUSE_HAND = 'sapper.dead';

/** The card of the data (src/data names it by its heading; game-plan/ENEMIES-behaviours.md l.300). */
export const DEAD_FUSE_CARD: BehaviourAttackCard = 'Dead Fuse, Sapper killed by the player or by another Sapper before a live blast';

/** Whether the hazard is a Dead Fuse's pop: the hand's word, and a circle. */
export function isDeadFusePop(h: Hazard): boolean {
  return h.own['hand'] === DEAD_FUSE_HAND && h.shape.kind === 'circle';
}

/** Whether the look is one of the pop's two. */
export function isDeadFuseLook(look: string): boolean {
  return look === DEAD_FUSE_LOOK || look === DEAD_FUSE_SMOKE;
}

/**
 * The ticks a pop is listed for, on both looks: the painter's own count where its file names one
 * (src/world/effects/index.ts, deadFuseLifeTicks: "The ticks the scene lists a Dead Fuse's pop for, on both of
 * its looks"), read by name as kegs.ts reads a burst's; else the card's strike and its recovery, each read by
 * name from src/data (R195: "until the end of the card's recovery").
 */
export function deadFuseLifeTicks(): number {
  const named = (effectsOfTheWorld as unknown as Record<string, unknown>)['deadFuseLifeTicks'];
  if (typeof named === 'function') {
    const ticks: unknown = (named as () => unknown)();
    if (typeof ticks === 'number' && ticks > 0) return ticks;
  }
  return Math.max(1, ticksOf(behaviourAttackNumber(DEAD_FUSE_CARD, 'strike_s'))) + Math.max(1, ticksOf(enemyCardNumber(DEAD_FUSE_CARD, 'Recovery', 'time_s')));
}
