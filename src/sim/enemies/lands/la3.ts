// Lingering Bile, LA3 (ENEMIES-behaviours.md l.548 to l.557): a warned pool that grazes once, left where a
// Marsh Leech's Cut-in landed and at the centre of a Bloat Corpse's live blast; the Venom Toad's pool
// (../skirmisher.ts, l.263) is the same rule's and counts under the same cap. The file of Land 3's rule (the
// lead's en10 of Dec 9, 2026: a file a land); what every rule shares is ./shared.ts; ../landrule.ts hands
// these names on under their old place.
import { addHazard } from '../../contract/index';
import type { Ctx, Enemy, Hazard, State, Vec } from '../../contract/index';
import { enemyCardNumber } from '../../../data/index';
import { measure } from '../bodies';
import type { Host } from '../frame';
import { NEUTRAL_CLASS, cardOf, classOf } from '../reads';
import { carries, layEffect, ruleCap, ruleInPlay } from './shared';

const BILE = 'Lingering Bile, LA3 Flanker, Skirmisher and Sapper';
/** The rule's name, as every deposit and every claim of its three carriers carries it in `own.rule`. */
export const BILE_RULE = BILE.split(',')[0]!.trim();
/** The words a deposit of the Leech or the Corpse, and the claim before it, carry in Hazard.own.hand. */
export const BILE_POOL = 'landrule.bile';
export const BILE_CLAIM = 'landrule.bile.claim';
/**
 * The bodies that claim a deposit at the start of their own attack (l.509, the land rule table; l.550,
 * "others claim on starting their authored parent attack"). The Venom Toad reserves in its own hand.
 */
export const BILE_CARRIERS: readonly string[] = ['Marsh Leech', 'Bloat Corpse'];

/** True for a body that claims a deposit of Lingering Bile at the start of its own attack. */
export const carriesBile = (ctx: Ctx, e: Enemy): boolean => carries(ctx, e, BILE_CARRIERS);

/** The pool's measures: its radius in L (l.551, "Landing ring 1.00 L across"), its tell and its live time in seconds (l.551, l.553). */
export function bileMeasures(): { radius: number; tell: number; live: number } {
  const across = measure(cardOf(BILE), 'Tell', 'L', 0);
  if (across === null) throw new Error(`The card "${BILE}" names no length in its Tell`);
  return { radius: across / 2, tell: enemyCardNumber(BILE, 'Tell', 'time_s'), live: enemyCardNumber(BILE, 'Strike', 'time_s') };
}

const claimOf = (state: State, e: Enemy): Hazard | undefined => state.hazards.find((h) => h.ownerId === e.id && h.own['hand'] === BILE_CLAIM && h.phase !== 'spent');

/**
 * A Marsh Leech or a Bloat Corpse claims its deposit as its own attack starts (l.550: "Commit at most one
 * deposit per parent sequence under `LandRule.LingeringBileCap` ... others claim on starting their authored
 * parent attack"): one a sequence (a second cut of a pair claims no other), and none with the cap full
 * ("without the place, use the plain parent effect"). The cap counts it from this tick (l.523, "including
 * pending reservations").
 * The claim is a neutral hazard of no size that never goes live, as the Toad's reservation is (skirmisher.ts,
 * reservePool: the contract holds no reservation apart from a hazard): nothing is drawn and nothing hurts.
 * It goes with its body ("interrupted attacks never deposit": a body that falls in its attack lets it go,
 * and so does a Sapper killed before its live blast, l.557), or at the attack's end (leaveBile).
 */
export function claimBile(state: State, ctx: Ctx, e: Enemy): Hazard | null {
  if (!carriesBile(ctx, e) || claimOf(state, e)) return null;
  if (ruleInPlay(state, BILE_RULE) >= ruleCap(state, ctx, 'LandRule.LingeringBileCap')) return null;
  const never = Number.MAX_SAFE_INTEGER;
  return addHazard(state, {
    ownerId: e.id, owner: 'enemies', attack: BILE_RULE, class: NEUTRAL_CLASS, phase: 'tell',
    shape: { kind: 'circle', x: e.pos.x, y: e.pos.y, r: 0 }, liveAt: never, endAt: never, once: true, raw: 0,
    effect: 'none', card: BILE,
    own: { hand: BILE_CLAIM, rule: BILE_RULE, claim: true, effect: 'none' },
  });
}

/**
 * The claimed deposit where the parent attack ended (l.550: "Marsh Leech can seed at the Cut-in landing
 * point ... Bloat Corpse at the centre of an actual Lit Fuse"): a Landing ring that fills for its tell
 * "after parent damage ends" (`after`: the ticks the parent's damage still lasts from now; the ring's
 * `tellAt` is that tick), then "Live for 2.50 s, marked disk, Graze once on the first eligible overlap";
 * "no extra blast from the corpse and no ticking damage". It outlives its source (l.554, "an already warned
 * patch persists through source death until a clear").
 * Null, and "the plain parent effect", when the body holds no claim (it carries no bile, or the cap was full
 * at its start), or the cap, the site, the place or the way out says no (layEffect; l.551, "build no puddle
 * if placement or route fails"). The claim is let go either way: one deposit a sequence.
 * PICK (ENEMIES-behaviours.md l.550, "interrupted attacks never deposit", names no interruption): a rush
 * that a solid or a root stopped short of its lane (`blocked`; l.28, "If Root interrupts a travelling
 * strike") was interrupted and leaves none. To undo: the test of `blocked` below.
 * PICK (l.551, "clipped by solids", names no class of a solid): the disk is laid whole with the contract's
 * key of the walls (Hazard.clip 'walls'; clip.ts), as Cinder Fall's and the Toad's pool are, so it neither
 * hurts nor is shown past a map's wall or a gate. To undo: the one line of the key, and another word of
 * Hazard.clip when the contract holds one.
 * NOT BUILT: "No contact double-count with the leech" (l.553) beyond the rider's own gate of hits.
 */
export function leaveBile(state: State, ctx: Ctx, host: Host, e: Enemy, at: Vec, after: number, blocked: boolean): Hazard | null {
  const claim = claimOf(state, e);
  if (!claim) return null;
  claim.phase = 'spent';
  if (blocked) return null;
  const m = bileMeasures();
  const cls = classOf(BILE);
  const tellAt = state.clock.tick + after;
  const liveAt = tellAt + ctx.ticks(m.tell);
  return layEffect(state, ctx, host, e, 'LandRule.LingeringBileCap', {
    ownerId: e.id, owner: 'enemies', attack: BILE_RULE, class: cls, phase: 'tell',
    shape: { kind: 'circle', x: at.x, y: at.y, r: m.radius }, liveAt, endAt: liveAt + ctx.ticks(m.live), once: true, raw: host.raw(cls),
    tellAt, card: BILE,
    // The word of lingering ground (the same rulings): the ring's own disc, from the tick its tell begins
    // (`tellAt`: it is laid before that, "after parent damage ends", l.551). No Hazard.group.
    mark: { kind: 'patch', shape: { kind: 'circle', x: at.x, y: at.y, r: m.radius }, from: tellAt },
    clip: 'walls',
    own: { hand: BILE_POOL, stays: true },
  });
}
