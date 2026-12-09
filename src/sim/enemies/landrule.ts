// The land rules (ENEMIES-behaviours.md l.502 to l.535): "authored variants, not new enemy classes". What
// the rules share (the caps of l.521 to l.533, the shared placement of l.519) and the rules built so far:
//  - Briar Snags, LA2 (l.537 to l.546): a root patch that slows and hurts nothing, left once by a completed
//    Hook of a Briar Thrall, at the end of a Thorn Archer's bolt, and by a Bramble Pod's Shell Snap.
//  - Cinder Fall, LA6 (l.581 to l.590): a warned Graze pulse at the feet of a Hellhound, an Obsidian Knight
//    or an Iron Juggernaut that the rider or an ally's blast killed.
//  - Lingering Bile, LA3 (l.548 to l.557): a warned pool that grazes once, left where a Marsh Leech's
//    Cut-in landed and at the centre of a Bloat Corpse's live blast; the Venom Toad's pool (skirmisher.ts,
//    l.263) is the same rule's and counts under the same cap.
// A follow-up is a hazard of its own, laid by the body that carries the rule and outliving it (l.517: "Drop
// pending or live land effects on an arena boundary or stage end, not merely because their source gets hit").
import { addHazard, clipWalls, firstHit, solidGap, wholeOf } from '../contract/index';
import type { AnyShape, Ctx, Enemy, Hazard, HazardShape, JsonObject, State, Vec } from '../contract/index';
import { eliteAttackNumber, enemyCardNumber, landRuleAttackNumber } from '../../data/index';
import type { SettingName } from '../../data/index';
import { measure, rosterBody } from './bodies';
import type { Host } from './frame';
import { shapeTouches } from './hand';
import { NEUTRAL_CLASS, cardOf, classOf } from './reads';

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

const CINDER = 'Cinder Fall, LA6 Flanker, Heavy Shieldbearer and Charger';
export const CINDER_RULE = CINDER.split(',')[0]!.trim();
/** The word a Cinder Fall's pulse carries in Hazard.own.hand. */
export const PULSE = 'landrule.cinder';
/** The bodies whose death plays Cinder Fall (l.509, the land rule table; l.583). */
export const CINDER_CARRIERS: readonly string[] = ['Hellhound', 'Obsidian Knight', 'Iron Juggernaut'];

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

/**
 * The card that names the measures every land rule shares. PICK (ENEMIES-behaviours.md l.523, "Levels 1 to 3
 * use a cap of one across the land ... `LandRule.SiteRest` 1.50 s"; ENEMIES-elites.md l.26, LR52, "the exact
 * ... caps ... of the carrier card"): the data names the cap of the first levels, the level the later cap
 * holds from, the site's rest and the snag's width on no card of the behaviours and in no setting; it names
 * them on the Alpha Dire Wolf's card, which uses the rule as the regulars do, and they are read there (the
 * lead's word of Dec 3, 2026, 8:46 AM MT: until the data names them on the rule's own card). To undo: the
 * four reads of this constant.
 */
const SHARED = 'Triple Briar Lunge, Alpha Dire Wolf';

/**
 * The most instances of a land rule at once on the level being ridden (l.523: "Levels 1 to 3 use a cap of
 * one across the land, including pending reservations and visible instances"; the table of l.525: the
 * rule's own setting from level 4 on).
 */
export function ruleCap(state: State, ctx: Ctx, setting: SettingName): number {
  return state.meta.level.level < eliteAttackNumber(SHARED, 'snagCapLaterFromLevel') ? eliteAttackNumber(SHARED, 'snagCap') : ctx.data.number(setting);
}

/** True for a rule's effect that is pending or live (no rest of a site, nothing spent). */
const stands = (h: Hazard, rule: string): boolean => h.own['rule'] === rule && h.own['rest'] !== true && h.phase !== 'spent';

/**
 * The instances of a rule in play: "Count previews and live snags" (l.539). The hazards of one cast are one
 * instance for as long as any of them stands (l.523, "A cast with multiple rays or a file with several bodies
 * counts as one instance"; l.572, "Count all three previewed or live rays together"): each carries the cast's number.
 */
export function ruleInPlay(state: State, rule: string): number {
  const casts = new Set<number>();
  for (const h of state.hazards) if (stands(h, rule)) casts.add(typeof h.own['cast'] === 'number' ? h.own['cast'] : h.id);
  return casts.size;
}

/**
 * The disks a rule's footprint is read by: a disk is itself; a capsule is a chain of its own disks along its
 * middle line, no farther apart than its radius; a box (a middle, a half length as a vector, a half width
 * across) is the chain of disks of its half width along its middle line, and its four corners as points; a
 * box of no length is its middle point.
 * PICK (l.519, "may not overlap another pending or live rule footprint", names no test of two shapes, and
 * the module holds a test of a shape against a disk alone): the chain leaves thin slivers of a long shape's
 * edge, between two of its disks, unread; siteFree asks both ways, so only where two long shapes meet
 * sliver on sliver is a meeting missed. To undo: an exact test of two shapes here.
 */
function disksOf(shape: AnyShape): { x: number; y: number; r: number }[] {
  if (shape.kind === 'circle') return [{ x: shape.x, y: shape.y, r: shape.r }];
  const chain = (x0: number, y0: number, x1: number, y1: number, r: number): { x: number; y: number; r: number }[] => {
    const len = Math.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0));
    const steps = r > 0 ? Math.ceil(len / r) : 0;
    const out = [{ x: x0, y: y0, r }];
    for (let i = 1; i <= steps; i++) out.push({ x: x0 + (x1 - x0) * i / steps, y: y0 + (y1 - y0) * i / steps, r });
    return out;
  };
  if (shape.kind === 'capsule') return chain(shape.x0, shape.y0, shape.x1, shape.y1, shape.r);
  if (shape.kind === 'box') {
    const half = Math.sqrt(shape.hx * shape.hx + shape.hy * shape.hy);
    // A box of no length is its own middle only, as shapeTouches and the rider's reader have it.
    if (half === 0) return [{ x: shape.x, y: shape.y, r: 0 }];
    const ux = shape.hx / half;
    const uy = shape.hy / half;
    const inner = Math.max(half - shape.w, 0);
    const out = chain(shape.x - ux * inner, shape.y - uy * inner, shape.x + ux * inner, shape.y + uy * inner, Math.min(shape.w, half));
    for (const a of [-1, 1]) for (const b of [-1, 1]) out.push({ x: shape.x + a * shape.hx - b * uy * shape.w, y: shape.y + a * shape.hy + b * ux * shape.w, r: 0 });
    return out;
  }
  throw new Error(`A land rule's footprint is a disk, a capsule or a box, not a ${shape.kind}`);
}

/**
 * True when a disk may host a new effect of a rule (Shared placement, l.519; l.523):
 *  - "Newly placed rule effects may not overlap another pending or live rule footprint": no effect of any
 *    rule that stands meets it (a claim that waits for its place, `own.claim`, has no footprint yet);
 *  - "use `LandRule.SiteRest` 1.50 s from the end of the live phase before the same footprint may host
 *    another instance (any intersection of shapes counts as the same site)": no site at rest meets it;
 *  - "or obscure another mark": no mark of an attack in its tell meets it;
 *  - the lead's ruling of Dec 3, 2026, 11:34 AM MT: a hazard with effect 'solid' (contract 3B: ground that
 *    will stand, or stands, as a solid), in its tell or live, bars the site whether or not it carries a
 *    rule's name, and whoever laid it.
 * PICK (l.519, "obscure another mark", names no measure): a mark is obscured where the two shapes meet. To
 * undo: the last test below.
 * The footprint asked for: a disk, a capsule or a box (disksOf).
 */
export function siteFree(state: State, footprint: HazardShape): boolean {
  // A shape with a hole is read whole, the hole filled (contract 3, wholeOf: wrong toward a site held back
  // only), the footprint asked for and every shape it is read against.
  // NAMED, row O1850, the footprint asked for: FILLED. Why: no rule of this folder lays a footprint with a
  // hole; were one asked, a wall to be, a site at rest or a mark that lies in its hole holds it back, which
  // costs a follow-up and never a safe place (l.519, "If a follow-up cannot meet the tests, use the plain
  // parent result").
  const shape = wholeOf(footprint);
  const disks = disksOf(shape);
  // Both ways (the box readers' table of Dec 3, 2026, work/INTEGRATION.md: a chain of discs leaves a box's
  // corners and the rim between two discs unread): the footprint's disks against the other shape, and the
  // other shape's against the footprint, each by the exact test of a shape and a disk. A disk or a point
  // is its own chain, so a footprint against one is read whole, corners and all.
  // NAMED, row O1850, the shape it is read against: FILLED. Why, by what the shape is:
  //  - a mark of an attack in its tell (l.519, "or obscure another mark"): its hole is the floor the mark
  //    shows clear, the one place it leaves safe; an effect laid there stands on the way out and paints
  //    over what the mark shows, so the hole is no room for a site: filled is the rule's own reading here;
  //  - a rule's effect that stands, a site at rest, a wall to be: filled holds a site back and no more.
  // The first hole on main, the Quake's strip of LA7 (the boss's, a mark that hurts and no solid), is not
  // read here at all: see the PICK below.
  const meets = (holed: HazardShape): boolean => {
    const other = wholeOf(holed);
    return disks.some((d) => shapeTouches(other, d, d.r))
      || (other.kind === 'circle' || other.kind === 'capsule' || other.kind === 'box') && disksOf(other).some((d) => shapeTouches(shape, d, d.r));
  };
  for (const h of state.hazards) {
    // A solid to be or a standing one, of any owner: no rule's effect is laid where a wall rises.
    if (h.effect === 'solid' && (h.phase === 'tell' || h.phase === 'live') && meets(h.shape)) return false;
    // PICK (ENEMIES-behaviours.md l.519, "or obscure another mark", names no owner of the mark): the marks
    // of the enemies' own attacks, as built since siteFree was first written. A boss's mark that hurts bars
    // no site, so the Quake's strip holds no foe's mark back. The plan's lines beside it (l.517): "Drop
    // pending or live land effects on an arena boundary or stage end"; "arena helpers keep the plain attack
    // unless the fight explicitly calls for the land variant". Whether a body of the field ever lays a
    // rule's effect beside a boss's mark is not measured here. To undo: read every owner's mark in its
    // tell at this line.
    if (h.owner !== 'enemies' || h.phase === 'spent') continue;
    if (typeof h.own['rule'] === 'string') {
      if (h.own['rest'] === true) {
        if (meets(h.own['site'] as unknown as AnyShape)) return false;
      } else if (h.own['claim'] !== true && meets(h.shape)) return false;
      continue;
    }
    // A mark of an attack in its tell: one that hurts. Of the marks with an effect, 'solid' is barred above;
    // 'none' and 'slow' of no rule are no attack's mark and bar nothing.
    if (h.phase === 'tell' && h.effect === undefined && meets(h.shape)) return false;
  }
  return true;
}

/**
 * True when a disk lies on floor a rule's effect may be laid on.
 * PICK (ENEMIES-behaviours.md l.540, "clipped to dry playable floor at lock"; ENEMIES-elites.md l.111, the
 * same patch: "no overlap with walls"): the contract holds one shape a hazard and no clipped one, so a patch
 * whose disk meets a solid of the field or leaves its bounds is not laid at all (l.519, "If a follow-up
 * cannot meet the tests, use the plain parent result"). To undo: lay it and clip its picture.
 * The Briar Snag reads this no more: it is laid and clipped (leaveSnag, the lead's ruling of Dec 6, 2026).
 * NOT BUILT: "dry": the field holds no water.
 */
export function onFloor(state: State, ctx: Ctx, at: Vec, r: number): boolean {
  const free = ctx.modules.field.freePlace?.(state, ctx, at, r);
  return free === undefined || (free.x === at.x && free.y === at.y);
}

/**
 * True when a disk is visible.
 * PICK (ENEMIES-behaviours.md l.583, "If it is not visible"; l.572, "off-screen terminals"; l.561, "visible,
 * open floor": no test is named): visible as a body is logically on screen (BALANCE-feel.md l.404): not the
 * whole of the disk lies outside the camera rectangle. To undo: this one test.
 */
export function inView(state: State, at: Vec, r: number): boolean {
  return Math.max(Math.abs(at.x - state.view.x) - state.view.w / 2, Math.abs(at.y - state.view.y) - state.view.h / 2) < r;
}

/**
 * True for a body that carries a rule: one of the rule's three, as a regular or an elite (l.517: "Other
 * regular bodies of that role and arena helpers keep the plain attack"; a named elite's is its own card's).
 */
export function carries(ctx: Ctx, e: Enemy, names: readonly string[]): boolean {
  if (e.owner !== 'enemies' || (e.form !== 'regular' && e.form !== 'elite')) return false;
  return names.includes(rosterBody(ctx.data, e.body).name);
}

/** True for a body that leaves snags (l.539). */
export const carriesSnags = (ctx: Ctx, e: Enemy): boolean => carries(ctx, e, SNAG_CARRIERS);

/**
 * The rest of a rule's site (l.523: "use `LandRule.SiteRest` 1.50 s from the end of the live phase before
 * the same footprint may host another instance"): a mark of no size that shows nothing, hurts nothing and
 * carries the footprint (the module has no bag of its own in the state), from now until the rest's end
 * after `endAt`. `of`: the number of the effect it rests for, so that a rule whose effect never went live
 * may end its rest with it (spend the hazard whose `own.of` is the effect's id).
 */
export function restSite(state: State, ctx: Ctx, e: Pick<Enemy, 'id'>, rule: string, card: string | undefined, footprint: HazardShape, endAt: number, of: number): Hazard {
  const until = endAt + ctx.ticks(eliteAttackNumber(SHARED, 'snagSiteRest_s'));
  // The footprint that rests is the whole shape, a hole filled (wholeOf): only its reach is kept.
  // NAMED, row O1850: FILLED. Why: l.523, "any intersection of shapes counts as the same site": the rest is
  // of the site, and a site is where the shape reaches; siteFree reads the rest filled too.
  const shape = wholeOf(footprint);
  const at = disksOf(shape)[0]!;
  return addHazard(state, {
    ownerId: e.id, owner: 'enemies', attack: rule, class: NEUTRAL_CLASS, phase: 'tell',
    shape: { kind: 'circle', x: at.x, y: at.y, r: 0 }, liveAt: until, endAt: until, once: true, raw: 0,
    effect: 'none', ...(card === undefined ? {} : { card }),
    own: { hand: REST, rule, rest: true, stays: true, effect: 'none', site: { ...shape } as unknown as JsonObject, of },
  });
}

/**
 * Lay a rule's effect, one hazard or a cast of several that are one instance, under what the rules share:
 * the rule's cap (ruleCap, ruleInPlay), the site of each shape (siteFree), the land's place and the way
 * out (Host.follow, Host.cast: one place, one asking), and then the rest of each shape's site from the end
 * of its own hazard. Null, and nothing laid, when one of them says no (l.519, "If a follow-up cannot meet
 * the tests, use the plain parent result").
 * Each init is laid as given, the rule's name read from the first one's `attack`; this function writes
 * into `own`: `rule` on every hazard, `place: true` on the first (it holds the land's place until it is
 * spent or over), and on a cast of several `cast` (the first's number, on all) and `part: true` on all but
 * the first. A hazard that must outlive its living source's next attack carries `own.stays: true` itself.
 * PICK (BALANCE-build.md l.94, LR80, stops the frozen body's own "danger marks"; ENEMIES-behaviours.md l.517
 * drops a placed effect "on an arena boundary or stage end, not merely because their source gets hit", and
 * says nothing of a Freeze of its source): an effect laid here is the land's from then on and fills on
 * while the body that laid it is frozen, as a shot already loosed flies on. To undo: hold the hazards whose
 * `own.rule` is set in the module's standStill (tests/sim/enemies/control-grid.test.ts, `land`).
 */
export function layRule(state: State, ctx: Ctx, host: Host, e: Enemy, cap: SettingName, inits: readonly Omit<Hazard, 'id'>[]): Hazard[] | null {
  const first = inits[0];
  if (!first) return null;
  const rule = first.attack;
  if (ruleInPlay(state, rule) >= ruleCap(state, ctx, cap)) return null;
  if (!inits.every((init) => siteFree(state, init.shape))) return null;
  const given = inits.map((init, i) => ({ ...init, own: { ...init.own, rule, ...(i === 0 ? { place: true } : { part: true }) } }));
  let laid: Hazard[] | null;
  if (given.length === 1) {
    const one = host.follow ? host.follow(e, given[0]!) : addHazard(state, given[0]!);
    laid = one ? [one] : null;
  } else laid = host.cast ? host.cast(e, given) : given.map((init) => addHazard(state, init));
  if (!laid) return null;
  if (laid.length > 1) for (const h of laid) h.own['cast'] = laid[0]!.id;
  for (const h of laid) restSite(state, ctx, e, rule, h.card, h.shape, h.endAt, laid[0]!.id);
  return laid;
}

/** Lay a rule's effect of one hazard (layRule). */
function layEffect(state: State, ctx: Ctx, host: Host, e: Enemy, cap: SettingName, init: Omit<Hazard, 'id'>): Hazard | null {
  return layRule(state, ctx, host, e, cap, [init])?.[0] ?? null;
}

/** The snag's disk: "0.90 L diameter" (l.540), the diameter the data's view of the land rules names for the card. */
export function snagRadius(): number {
  return landRuleAttackNumber(SNAGS, 'diameter_L') / 2;
}

/** The snag's times in seconds: its tell (l.540) and its live time (l.542), the view's by their keys, and the rest of its site (l.523). */
export function snagTimes(): { tell: number; live: number; rest: number } {
  return { tell: landRuleAttackNumber(SNAGS, 'tell_s'), live: landRuleAttackNumber(SNAGS, 'live_s'), rest: eliteAttackNumber(SHARED, 'snagSiteRest_s') };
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
 * cancelled, not ended, and leaves none (l.539, "no trap from ... a cancelled strike": the skirmisher's own PICK spends a
 * shot in flight with its shooter).
 */
export function snagsWhereShotsEnd(state: State, ctx: Ctx, host: Host): void {
  for (const h of [...state.hazards]) {
    if (h.phase !== 'spent' || h.own['snag'] !== true || h.shape.kind !== 'capsule') continue;
    delete h.own['snag'];
    const by = state.enemies.find((o) => o.id === h.ownerId && !o.gone);
    if (by) leaveSnag(state, ctx, host, by, { x: h.shape.x1, y: h.shape.y1 });
  }
}

/** True for a body whose death plays Cinder Fall. */
export const carriesCinder = (ctx: Ctx, e: Enemy): boolean => carries(ctx, e, CINDER_CARRIERS);

/**
 * The warning's clearing (ENEMIES-bosses.md l.72, "Enemy shots and harmful ground marks still on screen
 * vanish, and marks not yet released are dropped"): a Lingering Bile ring, warned or live, a claim of one
 * and a Cinder Fall pulse in its tell are spent. Each outlives its source (own.stays; l.554, "an already
 * warned patch persists through source death until a clear"), so the body's leaving does not take it.
 * The rest of a site is left: it hurts nothing and is no mark.
 */
export function effectsCleared(state: State): void {
  for (const h of state.hazards) {
    const hand = h.own['hand'];
    if (h.phase !== 'spent' && (hand === BILE_POOL || hand === BILE_CLAIM || hand === PULSE)) h.phase = 'spent';
  }
}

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
