// Cinder Fall, LA6 (ENEMIES-behaviours.md l.581 to l.590): a warned Graze pulse at the feet of a Hellhound,
// an Obsidian Knight or an Iron Juggernaut that the rider or an ally's blast killed. The file of Land 6's
// rule (the lead's en10 of Dec 9, 2026: a file a land); what every rule shares is ./shared.ts;
// ../landrule.ts hands these names on under their old place.
import type { Ctx, Enemy, Hazard, State } from '../../contract/index';
import { enemyCardNumber } from '../../../data/index';
import type { Host } from '../frame';
import { classOf } from '../reads';
import { carries, inView, layEffect } from './shared';

const CINDER = 'Cinder Fall, LA6 Flanker, Heavy Shieldbearer and Charger';
export const CINDER_RULE = CINDER.split(',')[0]!.trim();
/** The word a Cinder Fall's pulse carries in Hazard.own.hand. */
export const PULSE = 'landrule.cinder';
/** The bodies whose death plays Cinder Fall (l.509, the land rule table; l.583). */
export const CINDER_CARRIERS: readonly string[] = ['Hellhound', 'Obsidian Knight', 'Iron Juggernaut'];

/** True for a body whose death plays Cinder Fall. */
export const carriesCinder = (ctx: Ctx, e: Enemy): boolean => carries(ctx, e, CINDER_CARRIERS);

/** The pulse's measures: its radius in L, its tell and its strike in seconds (l.584, l.586). */
export function cinderMeasures(): { radius: number; tell: number; strike: number } {
  return { radius: enemyCardNumber(CINDER, 'Tell', 'radius_L'), tell: enemyCardNumber(CINDER, 'Tell', 'time_s'), strike: enemyCardNumber(CINDER, 'Strike', 'time_s') };
}

/**
 * Cinder Fall (l.583 to l.590): "On an actual lethal hit to Hellhound, Obsidian Knight or Iron Juggernaut,
 * once per corpse at its final feet": the module calls it from its kill alone ("Clear, despawn and
 * called-helper removal never trigger it"), after the body let its own hazards go. A Landing ring in its
 * tell, then "One ... Graze pulse inside the exact disk"; "no damaging fire pool"; the recovery is the
 * picture's. Null, and "only ordinary elemental finish plays", when "it is not visible, already capped or
 * the safe route fails" (the cap, the site, the place and the way out are layEffect's).
 * "Not visible" is inView's reading.
 * PICK (l.586, "clipped for terrain before warning", names no class of a solid): the disk is laid whole
 * with the contract's key of the walls (Hazard.clip 'walls'; clip.ts), so it neither hurts nor is shown
 * past a map's wall or a gate, as the Sapper's blast. To undo: the one line of the key, and another word
 * of Hazard.clip when the contract holds one.
 */
export function cinderFall(state: State, ctx: Ctx, host: Host, e: Enemy): Hazard | null {
  if (!carriesCinder(ctx, e)) return null;
  const m = cinderMeasures();
  if (!inView(state, e.pos, m.radius)) return null;
  const cls = classOf(CINDER);
  const liveAt = state.clock.tick + ctx.ticks(m.tell);
  return layEffect(state, ctx, host, e, 'LandRule.CinderFallCap', {
    ownerId: e.id, owner: 'enemies', attack: CINDER_RULE, class: cls, phase: 'tell',
    shape: { kind: 'circle', x: e.pos.x, y: e.pos.y, r: m.radius }, liveAt, endAt: liveAt + ctx.ticks(m.strike), once: true, raw: host.raw(cls),
    card: CINDER, clip: 'walls', own: { hand: PULSE },
  });
}
