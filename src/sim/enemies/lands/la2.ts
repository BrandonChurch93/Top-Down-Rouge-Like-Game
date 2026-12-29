// Briar Snags, LA2 (ENEMIES-behaviours.md l.537 to l.546): a root patch that slows and hurts nothing, left
// once by a completed Hook of a Briar Thrall, at the end of a Thorn Archer's bolt, and by a Bramble Pod's
// Shell Snap. The file of Land 2's rule (the lead's en10 of Dec 9, 2026: a file a land); what every rule
// shares is ./shared.ts; ../landrule.ts hands these names on under their old place.
import { clipWalls, firstHit, solidGap } from '../../contract/index';
import type { Ctx, Enemy, Hazard, State, Vec } from '../../contract/index';
import { landRuleAttackNumber, landRuleCarriersOf } from '../../../data/index';
import type { LandRuleCarrierRule } from '../../../data/index';
import type { FollowSource, Host, LandRule, RuleEnd } from '../frame';
import { NEUTRAL_CLASS } from '../reads';
import { giantName, isGiant } from '../ruleland';
import { carries, layEffect, siteRestSeconds } from './shared';

const SNAGS = 'Briar Snags, LA2 Swarmer, Skirmisher and Splitter';
/** The rule's name, as its hazards carry it in `attack` and in `own.rule`. */
export const SNAG_RULE = SNAGS.split(',')[0]!.trim();
/** The words a snag and the rest of its site carry in Hazard.own.hand. */
export const SNAG = 'landrule.snag';

/** The rule's bodies and giants as the data reads them of the plan (views.landRuleCarriers); an unknown rule throws by name. */
const SNAG_CARRIED = landRuleCarriersOf(SNAG_RULE as LandRuleCarrierRule);
/**
 * The bodies that carry Briar Snags (l.509, the land rule table: "Briar Thrall | Thorn Archer | Bramble
 * Pod"; l.539; l.517: "Other regular bodies of that role and arena helpers keep the plain attack"), asked
 * of the data in the table's own order.
 */
export const SNAG_CARRIERS: readonly string[] = SNAG_CARRIED.bodies;

if (SNAG_CARRIED.giants.length !== 1) throw new Error(`The plan names ${SNAG_CARRIED.giants.length} giants that carry ${SNAG_RULE}; this file is written for one`);
/**
 * The giant that carries Briar Snags (ENEMIES-bosses.md l.612, LR74: "These giants carry it: Giant Briar
 * Thrall (Briar Snags) ... The others carry none"), by the name the plan shows for it, asked of the data.
 */
export const SNAG_GIANT = SNAG_CARRIED.giants[0]!.name;

/** True for a body that leaves snags (l.539). */
export const carriesSnags = (ctx: Ctx, e: Enemy): boolean => carries(ctx, e, SNAG_CARRIERS);

/** The snag's disk: "0.90 L diameter" (l.540), the diameter the data's view of the land rules names for the card. */
export function snagRadius(): number {
  return landRuleAttackNumber(SNAGS, 'diameter_L') / 2;
}

/** The snag's times in seconds: its tell (l.540) and its live time (l.542), the view's by their keys, and the rest of its site (l.523). */
export function snagTimes(): { tell: number; live: number; rest: number } {
  return { tell: landRuleAttackNumber(SNAGS, 'tell_s'), live: landRuleAttackNumber(SNAGS, 'live_s'), rest: siteRestSeconds() };
}

/**
 * Leave a snag where a carrier's attack ended (l.539: "Once per completed Hook, Single Bolt termination or
 * Shell Snap strike ... Anchor at Hook fan tip, bolt terminal ground point or Clamp box far-face midpoint").
 * Null, and the parent's plain result, when the body carries no snags, the cap is full, or the place fails
 * a test of the shared placement (l.519).
 * The patch (l.540 to l.543): a disk in its tell, then live: "no damage, but rider movement inside it uses
 * `BriarSpeedShare` 0.85 of the current movement speed"; the fade is the picture's alone.
 * The cap, the site, the land's place and the way out are layEffect's.
 * AT A SOLID (l.540, "clipped to dry playable floor at lock"; the lead's ruling of Dec 6, 2026, 12:05 PM MT:
 * laid and clipped, not left out): the snag is its whole disk with the contract's key of the walls
 * (Hazard.clip 'walls', clip.ts), as the pools of this file are; who reads the key (clippedAt, clipCuts)
 * cuts it. A solid that is no wall nor gate cuts nothing (the key's own rule).
 * NOT BUILT, the rider's: his slow (src/sim/rider/words.ts, slowShare) reads the whole disk and no key.
 * PICK (l.539 names the anchors, "Hook fan tip, bolt terminal ground point or Clamp box far-face midpoint",
 * and none of them is kept out of a wall; the key cuts a shape whose centre stands inside a wall from
 * every place, clip.ts): an anchor that stands in or on a wall or a gate is locked instead at the last
 * place on the straight way from its carrier's feet to it where the carrier's own body stands clear of
 * every wall (the Venom Toad's pool, l.266: "at its last legal ground point"); when that place stands in a
 * wall too (the carrier's own feet do), no snag (l.519). To undo: leave such a snag out, or lay it at the
 * anchor (it is then cut whole).
 */
export function leaveSnag(state: State, ctx: Ctx, host: Host, e: Enemy, at: Vec): Hazard | null {
  if (!carriesSnags(ctx, e)) return null;
  return laySnag(state, ctx, host, e, at);
}

/** The snag of leaveSnag for a body whose carrying is already asked: a regular or an elite of the three, or the giant. */
function laySnag(state: State, ctx: Ctx, host: Host, e: FollowSource, at: Vec): Hazard | null {
  const r = snagRadius();
  const walls = clipWalls(state);
  const inWall = (p: Vec): boolean => walls.some((w) => !(solidGap(w.shape, p.x, p.y) > 0));
  let lock = at;
  if (inWall(at)) {
    const hit = firstHit(walls, e.pos.x, e.pos.y, at.x, at.y, e.radius);
    if (hit === null) return null;
    lock = { x: hit.x, y: hit.y };
    if (inWall(lock)) return null;
  }
  const times = snagTimes();
  const liveAt = state.clock.tick + ctx.ticks(times.tell);
  return layEffect(state, ctx, host, e, 'LandRule.BriarSnagsCap', {
    ownerId: e.id, owner: 'enemies', attack: SNAG_RULE, class: NEUTRAL_CLASS, phase: 'tell',
    shape: { kind: 'circle', x: lock.x, y: lock.y, r }, liveAt, endAt: liveAt + ctx.ticks(times.live), once: false, raw: 0,
    effect: 'slow', share: ctx.data.number('BriarSpeedShare'), card: SNAGS, clip: 'walls',
    // The word of lingering ground (the lead's rulings of Dec 5, 2026, 7:12 and 7:14 AM MT, "the maker of
    // the hazard writes the word"; the contract's DANGER_MARK_KINDS: "a patch that slows carries it beside
    // its effect"): the snag's own disc, whole (the cut is the reader's, by the key), from the tick it is
    // laid. No Hazard.group: it is its cast alone.
    mark: { kind: 'patch', shape: { kind: 'circle', x: lock.x, y: lock.y, r }, from: state.clock.tick },
    own: { hand: SNAG, stays: true },
  });
}

/**
 * A Thorn Archer's bolt that will leave a snag where it ends (l.539, "Single Bolt termination ... bolt
 * terminal ground point"): the shot is noted at its release.
 */
export function noteSnagShot(ctx: Ctx, e: Enemy, shot: Hazard): void {
  if (carriesSnags(ctx, e)) shot.own['snag'] = true;
}

/**
 * The noted shots that ended on this tick (on the rider, at their reach, or with their group), before the
 * spent leave the list: each leaves its snag where its tip was. A shot that went with its shooter was
 * cancelled, not ended, and leaves none. A visible arrow can finish without its archer.
 */
export function snagsWhereShotsEnd(state: State, ctx: Ctx, host: Host): void {
  for (const h of [...state.hazards]) {
    if (h.phase !== 'spent' || h.own['snag'] !== true || h.shape.kind !== 'capsule') continue;
    delete h.own['snag'];
    const by = state.enemies.find((o) => o.id === h.ownerId && !o.gone);
    const at = { x: h.shape.x1, y: h.shape.y1 };
    if (by) leaveSnag(state, ctx, host, by, at);
    else if (h.mouth && typeof h.own['snagRadius'] === 'number' &&
        h.own['rises'] === state.stats.rises && h.own['end'] !== 'cleared')
      laySnag(state, ctx, host, { id: h.ownerId, pos: h.mouth, radius: h.own['snagRadius'] }, at);
  }
}

/**
 * Briar Snags as a rule of the module's list (rules.ts), for THE GIANT alone (game-plan/boss-cards/
 * LA2-blackwood-weald.md l.190: "Briar Snags (LR74): A completed Giant Hook can leave the regular's snag at
 * the giant fan tip. Use the unscaled rule ... including its timing and `LandRule.BriarSnagsCap` ... No snag
 * from Warcry Rally, its helpers or a cancelled Hook"). The boss says the end of its giant's inherited
 * attack once, completed, with the fan's tip (the contract's door, EnemiesModule.landRuleEnded; a Warcry
 * Rally and a cancelled Hook are never said), and the snag is the regular's own in every measure
 * (laySnag): one count with the regulars' under the cap, the same site, place and way out.
 * A regular's or an elite's snag is left where its own hand ends its attack (leaveSnag), not here: this
 * answers for no body of the module.
 */
export const snags: LandRule = {
  rule: SNAG_RULE,

  ended(state: State, ctx: Ctx, host: Host, e: Enemy, end: RuleEnd): void {
    if (isGiant(e) && giantName(ctx, e) === SNAG_GIANT) laySnag(state, ctx, host, e, end.at);
  },
};
