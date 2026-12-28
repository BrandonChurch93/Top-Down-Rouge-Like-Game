// Lingering Bile, LA3 (ENEMIES-behaviours.md l.548 to l.557): a warned pool that grazes once, left where a
// Marsh Leech's Cut-in landed and at the centre of a Bloat Corpse's live blast; the Venom Toad's pool
// (../skirmisher.ts, l.263) is the same rule's and counts under the same cap. The file of Land 3's rule (the
// lead's en10 of Dec 9, 2026: a file a land); what every rule shares is ./shared.ts; ../landrule.ts hands
// these names on under their old place.
import { addHazard, clippedAt } from '../../contract/index';
import type { Ctx, Enemy, Hazard, State, Vec } from '../../contract/index';
import { enemyCardNumber, landRuleAttackWord, landRuleCarriersOf } from '../../../data/index';
import type { LandRuleCarrierRule } from '../../../data/index';
import { measure } from '../bodies';
import type { Host, LandRule, RuleEnd } from '../frame';
import { NEUTRAL_CLASS, cardOf, classOf } from '../reads';
import { giantName, isGiant } from '../ruleland';
import { carries, layEffect, ruleCap, ruleInPlay } from './shared';

const BILE = 'Lingering Bile, LA3 Flanker, Skirmisher and Sapper';
/** The rule's name, as every deposit and every claim of its three carriers carries it in `own.rule`. */
export const BILE_RULE = BILE.split(',')[0]!.trim();
/** The words a deposit of the Leech or the Corpse, and the claim before it, carry in Hazard.own.hand. */
export const BILE_POOL = 'landrule.bile';
export const BILE_CLAIM = 'landrule.bile.claim';
/** The rule's bodies and giants as the data reads them of the plan (views.landRuleCarriers); an unknown rule throws by name. */
const BILE_CARRIED = landRuleCarriersOf(BILE_RULE as LandRuleCarrierRule);
/** The body of the rule's three that reserves in its own hand (l.550, "at its glob's first legal impact"), by the data's word of the card's When. */
const BILE_OWN_HAND = landRuleAttackWord(BILE, 'ownHandBody');
/**
 * The bodies that claim a deposit at the start of their own attack (l.509, the land rule table; l.550,
 * "others claim on starting their authored parent attack"). The Venom Toad reserves in its own hand.
 */
export const BILE_CARRIERS: readonly string[] = BILE_CARRIED.bodies.filter((name) => name !== BILE_OWN_HAND);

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
 */
export function leaveBile(state: State, ctx: Ctx, host: Host, e: Enemy, at: Vec, after: number, blocked: boolean): Hazard | null {
  const claim = claimOf(state, e);
  if (!claim) return null;
  claim.phase = 'spent';
  if (blocked) return null;
  return layPool(state, ctx, host, e, at, after);
}

// Cut-in grace can expire before the ring closes. At this landing the
// warned pool owns the next Graze, not the recovering Leech (l.553).
export function bileReplacesTouch(state: State, ctx: Ctx, e: Enemy): boolean {
  if (e.role !== 'Pack Flanker') return false;
  const { x, y } = state.rider.pos;
  return state.hazards.some(h => {
    if (h.ownerId !== e.id || h.own['hand'] !== BILE_POOL || h.phase === 'spent' || state.clock.tick >= h.endAt) return false;
    const disk = h.shape;
    if (disk.kind !== 'circle') return false;
    const reach = disk.r + ctx.data.number('rider_hurt_radius_L');
    return (x - disk.x) ** 2 + (y - disk.y) ** 2 <= reach ** 2 && !clippedAt(state, h, x, y);
  });
}

/** The pool of leaveBile, for a body whose deposit is already asked: a carrier that held its claim, or the giant. */
function layPool(state: State, ctx: Ctx, host: Host, e: Enemy, at: Vec, after: number): Hazard | null {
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

/**
 * The giant that carries Lingering Bile (ENEMIES-bosses.md l.612, LR74: "These giants carry it: ... Giant
 * Marsh Leech (Lingering Bile) ... The others carry none"), by the name the plan shows for it.
 */
export const BILE_GIANT = bileGiant();
function bileGiant(): string {
  if (BILE_CARRIED.giants.length !== 1) throw new Error(`The plan names ${BILE_CARRIED.giants.length} giants that carry ${BILE_RULE}; this file is written for one`);
  return BILE_CARRIED.giants[0]!.name;
}

/**
 * Lingering Bile as a rule of the module's list (rules.ts), for THE GIANT alone (game-plan/boss-cards/
 * LA3-blighted-mire.md l.200: "Lingering Bile (LR74): A completed Giant Cut-in can leave the regular's pool
 * at its actual landing point. Use the unscaled rule ... including its separate full Landing ring, timing
 * and `LandRule.LingeringBileCap` ... No pool from Pounce Chain or an interrupted Cut-in"). The boss says
 * the end of its giant's inherited attack once, completed, with the stopped feet (the contract's door,
 * EnemiesModule.landRuleEnded; a Pounce Chain is never said); a rush a solid or a root stopped short was
 * interrupted (`blocked`, the PICK of leaveBile) and leaves none. The pool is the regular's own in every
 * measure (layPool): one count with the regulars' under the cap, the same site, place and way out.
 * PICK (ENEMIES-behaviours.md l.550, "others claim on starting their authored parent attack": a regular
 * holds a claim from its attack's start, and the cap counts it from then; LA3-blighted-mire.md l.200 names
 * the pool and the cap and no claim): the giant holds no claim through its Cut-in; its deposit is asked of
 * the cap when the Cut-in ends. In a fight the field holds no other carrier (the warning cleared it, and
 * "arena helpers keep the plain attack", l.517), so no other deposit can take the cap between the two
 * ticks. To undo: a claim laid in an answer to the door's start (LandRule.start) and let go here.
 * A regular's pool is left where its own hand ends its attack (leaveBile), not here.
 */
export const bile: LandRule = {
  rule: BILE_RULE,

  ended(state: State, ctx: Ctx, host: Host, e: Enemy, end: RuleEnd): void {
    if (isGiant(e) && giantName(ctx, e) === BILE_GIANT && !end.blocked) layPool(state, ctx, host, e, end.at, 0);
  },
};
