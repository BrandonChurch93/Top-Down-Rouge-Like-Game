// The land rules (ENEMIES-behaviours.md l.502 to l.535): "authored variants, not new enemy classes". What
// the rules share (the caps of l.522 to l.533, the shared placement of l.519) and the rules built so far:
//  - Briar Snags, LA2 (l.537 to l.544): a root patch that slows and hurts nothing, left once by a completed
//    Hook of a Briar Thrall, at the end of a Thorn Archer's bolt, and by a Bramble Pod's Shell Snap.
// A follow-up is a hazard of its own, laid by the body that carries the rule and outliving it (l.517: "Drop
// pending or live land effects on an arena boundary or stage end, not merely because their source gets hit").
import { addHazard } from '../contract/index';
import type { Ctx, Enemy, Hazard, State, Vec } from '../contract/index';
import { eliteAttackNumber, enemyCardNumber } from '../../data/index';
import type { SettingName } from '../../data/index';
import { measure, rosterBody } from './bodies';
import type { Host } from './frame';
import { shapeTouches } from './hand';
import { NEUTRAL_CLASS, cardOf } from './reads';

const SNAGS = 'Briar Snags, LA2 Swarmer, Skirmisher and Splitter';
/** The rule's name, as its hazards carry it in `attack` and in `own.rule`. */
export const SNAG_RULE = SNAGS.split(',')[0]!.trim();
/** The words a snag and the rest of its site carry in Hazard.own.hand. */
export const SNAG = 'landrule.snag';
const REST = 'landrule.rest';

/**
 * The bodies that carry Briar Snags (l.509, the land rule table: "Briar Thrall | Thorn Archer | Bramble
 * Pod"; l.539; l.517: "Other regular bodies of that role and arena helpers keep the plain attack").
 */
export const SNAG_CARRIERS: readonly string[] = ['Briar Thrall', 'Thorn Archer', 'Bramble Pod'];

/**
 * The card that names the measures every land rule shares. PICK (ENEMIES-behaviours.md l.524, "Levels 1 to 3
 * use a cap of one across the land ... `LandRule.SiteRest` 1.50 s"; ENEMIES-elites.md l.26, LR52, "the exact
 * ... caps ... of the carrier card"): the data names the cap of the first levels, the level the later cap
 * holds from, the site's rest and the snag's width on no card of the behaviours and in no setting; it names
 * them on the Alpha Dire Wolf's card, which uses the rule as the regulars do, and they are read there (the
 * lead's word of Dec 3, 2026, 8:46 AM MT: until the data names them on the rule's own card). To undo: the
 * four reads of this constant.
 */
const SHARED = 'Triple Briar Lunge, Alpha Dire Wolf';

/**
 * The most instances of a land rule at once on the level being ridden (l.524: "Levels 1 to 3 use a cap of
 * one across the land, including pending reservations and visible instances"; the table of l.526: the
 * rule's own setting from level 4 on).
 */
export function ruleCap(state: State, ctx: Ctx, setting: SettingName): number {
  return state.meta.level.level < eliteAttackNumber(SHARED, 'snagCapLaterFromLevel') ? eliteAttackNumber(SHARED, 'snagCap') : ctx.data.number(setting);
}

/** True for a rule's effect that is pending or live (no rest of a site, nothing spent). */
const stands = (h: Hazard, rule: string): boolean => h.own['rule'] === rule && h.own['rest'] !== true && h.phase !== 'spent';

/** The instances of a rule in play: "Count previews and live snags" (l.539). */
export function ruleInPlay(state: State, rule: string): number {
  let n = 0;
  for (const h of state.hazards) if (stands(h, rule)) n += 1;
  return n;
}

/**
 * True when a disk may host a new effect of a rule (Shared placement, l.519; l.524):
 *  - "Newly placed rule effects may not overlap another pending or live rule footprint": no effect of any
 *    rule that stands meets it;
 *  - "use `LandRule.SiteRest` 1.50 s from the end of the live phase before the same footprint may host
 *    another instance (any intersection of shapes counts as the same site)": no site at rest meets it;
 *  - "or obscure another mark": no mark of an attack in its tell meets it.
 * PICK (l.519, "obscure another mark", names no measure): a mark is obscured where the two shapes meet. To
 * undo: the last test below.
 */
export function siteFree(state: State, at: Vec, r: number): boolean {
  for (const h of state.hazards) {
    if (h.owner !== 'enemies' || h.phase === 'spent') continue;
    if (typeof h.own['rule'] === 'string') {
      if (h.own['rest'] === true) {
        if (shapeTouches({ kind: 'circle', x: h.own['sx'] as number, y: h.own['sy'] as number, r: h.own['sr'] as number }, at, r)) return false;
      } else if (shapeTouches(h.shape, at, r)) return false;
    } else if (h.phase === 'tell' && h.effect === undefined && shapeTouches(h.shape, at, r)) return false;
  }
  return true;
}

/**
 * True when a disk lies on floor a rule's effect may be laid on.
 * PICK (ENEMIES-behaviours.md l.540, "clipped to dry playable floor at lock"; ENEMIES-elites.md l.111, the
 * same patch: "no overlap with walls"): the contract holds one shape a hazard and no clipped one, so a patch
 * whose disk meets a solid of the field or leaves its bounds is not laid at all (l.519, "If a follow-up
 * cannot meet the tests, use the plain parent result"). To undo: lay it and clip its picture.
 * NOT BUILT: "dry": the field holds no water.
 */
function onFloor(state: State, ctx: Ctx, at: Vec, r: number): boolean {
  const free = ctx.modules.field.freePlace?.(state, ctx, at, r);
  return free === undefined || (free.x === at.x && free.y === at.y);
}

/** True for a body that leaves snags: one of the rule's three, as a regular or an elite (l.544). */
export function carriesSnags(ctx: Ctx, e: Enemy): boolean {
  if (e.form !== 'regular' && e.form !== 'elite') return false;
  return SNAG_CARRIERS.includes(rosterBody(ctx.data, e.body).name);
}

/** The snag's disk: "0.90 L diameter" (l.540), the first length of its Tell. */
export function snagRadius(): number {
  const across = measure(cardOf(SNAGS), 'Tell', 'L', 0);
  if (across === null) throw new Error(`The card "${SNAGS}" names no length in its Tell`);
  return across / 2;
}

/** The snag's times in seconds: its tell (l.540), its live time (l.542) and the rest of its site (l.524). */
export function snagTimes(): { tell: number; live: number; rest: number } {
  return { tell: enemyCardNumber(SNAGS, 'Tell', 'time_s'), live: enemyCardNumber(SNAGS, 'Strike', 'time_s'), rest: eliteAttackNumber(SHARED, 'snagSiteRest_s') };
}

/**
 * Leave a snag where a carrier's attack ended (l.539: "Once per completed Hook, Single Bolt termination or
 * Shell Snap strike ... Anchor at Hook fan tip, bolt terminal ground point or Clamp box far-face midpoint").
 * Null, and the parent's plain result, when the body carries no snags, the cap is full, or the place fails
 * a test of the shared placement (l.519).
 * The patch (l.540 to l.543): a disk in its tell, then live: "no damage, but rider movement inside it uses
 * `BriarSpeedShare` 0.85 of the current movement speed"; the fade is the picture's alone.
 * The land's place and the way out are the host's (Host.follow). The site rests from the live phase's end:
 * a mark of no size that shows nothing and carries the disk (the module has no bag of its own in the state).
 */
export function leaveSnag(state: State, ctx: Ctx, host: Host, e: Enemy, at: Vec): Hazard | null {
  if (!carriesSnags(ctx, e)) return null;
  if (ruleInPlay(state, SNAG_RULE) >= ruleCap(state, ctx, 'LandRule.BriarSnagsCap')) return null;
  const r = snagRadius();
  if (!onFloor(state, ctx, at, r) || !siteFree(state, at, r)) return null;
  const times = snagTimes();
  const liveAt = state.clock.tick + ctx.ticks(times.tell);
  const endAt = liveAt + ctx.ticks(times.live);
  const init: Omit<Hazard, 'id'> = {
    ownerId: e.id, owner: 'enemies', attack: SNAG_RULE, class: NEUTRAL_CLASS, phase: 'tell',
    shape: { kind: 'circle', x: at.x, y: at.y, r }, liveAt, endAt, once: false, raw: 0,
    effect: 'slow', share: ctx.data.number('BriarSpeedShare'), card: SNAGS,
    own: { hand: SNAG, rule: SNAG_RULE, stays: true, place: true },
  };
  const snag = host.follow ? host.follow(e, init) : addHazard(state, init);
  if (!snag) return null;
  const until = endAt + ctx.ticks(times.rest);
  addHazard(state, {
    ownerId: e.id, owner: 'enemies', attack: SNAG_RULE, class: NEUTRAL_CLASS, phase: 'tell',
    shape: { kind: 'circle', x: at.x, y: at.y, r: 0 }, liveAt: until, endAt: until, once: true, raw: 0,
    effect: 'none', card: SNAGS,
    own: { hand: REST, rule: SNAG_RULE, rest: true, stays: true, effect: 'none', sx: at.x, sy: at.y, sr: r },
  });
  return snag;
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
 * cancelled, not ended, and leaves none (l.539, "no trap from ... a cancelled strike"; l.544, "killed before
 * release": the skirmisher's own PICK spends a shot in flight with its shooter).
 */
export function snagsWhereShotsEnd(state: State, ctx: Ctx, host: Host): void {
  for (const h of [...state.hazards]) {
    if (h.phase !== 'spent' || h.own['snag'] !== true || h.shape.kind !== 'capsule') continue;
    delete h.own['snag'];
    const by = state.enemies.find((o) => o.id === h.ownerId && !o.gone);
    if (by) leaveSnag(state, ctx, host, by, { x: h.shape.x1, y: h.shape.y1 });
  }
}
