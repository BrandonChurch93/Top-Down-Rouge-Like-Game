// What every land rule shares (ENEMIES-behaviours.md l.502 to l.535: "authored variants, not new enemy
// classes"): the caps of l.521 to l.533 (ruleCap, ruleInPlay), the shared placement of l.519 (siteFree,
// onFloor, inView), who carries a rule (carries), the rest of a site (restSite) and the one way a rule's
// effect is laid (layRule, layEffect). A land's own rule lies in a file of its land beside this one
// (./la2.ts Briar Snags, ./la3.ts Lingering Bile, ./la6.ts Cinder Fall; ../ridges.ts, ../shards.ts,
// ../glamour.ts, ../formation.ts), and ../landrule.ts hands every name of this folder on under its old
// place, so no import of anyone moved at the carve (the lead's en10 of Dec 9, 2026, 1:51 PM MT: a file a
// land; a move of code, no rule changed).
// A follow-up is a hazard of its own, laid by the body that carries the rule and outliving it (l.517: "Drop
// pending or live land effects on an arena boundary or stage end, not merely because their source gets hit").
import { addHazard, wholeOf } from '../../contract/index';
import type { AnyShape, Ctx, Enemy, Hazard, HazardShape, JsonObject, State, Vec } from '../../contract/index';
import { proseNumber, views } from '../../../data/index';
import type { SettingName } from '../../../data/index';
import { rosterBody } from '../bodies';
import type { FollowSource, Host } from '../frame';
import { shapeTouches } from '../hand';
import { NEUTRAL_CLASS } from '../reads';

/** The word the rest of a rule's site carries in Hazard.own.hand. */
const REST = 'landrule.rest';

/**
 * The rest of a rule's site in seconds (ENEMIES-behaviours.md l.523, "use `LandRule.SiteRest` 1.50 s from the
 * end of the live phase before the same footprint may host another instance"): the data's own value of the
 * plan's prose by that name (the keeper's row O2450). Until the data named it, it was read on the Alpha Dire
 * Wolf's card, a pick that is retired with this read.
 */
export function siteRestSeconds(): number {
  return proseNumber('LandRule.SiteRest');
}

/**
 * The most instances of a land rule at once on the level being ridden (l.523: "Levels 1 to 3 use a cap of
 * one across the land, including pending reservations and visible instances"; the table of l.525: the
 * rule's own setting from level 4 on).
 */
export function ruleCap(state: State, ctx: Ctx, setting: SettingName): number {
  // The table's own levels and the cap of the levels under them, by the data's view of the plan's table of
  // the land rules (views.landRuleTargets: "The table gives starting settings for levels 4 to 10", "Levels 1
  // to 3 use a cap of one across the land"; row O2450), no card of an elite.
  const table = views.landRuleTargets;
  return state.meta.level.level < table.levels.from ? table.lowLevels.cap : ctx.data.number(setting);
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
 * across) is the chain of disks of its shorter half side along the middle line of its longer side, and its
 * four corners as points; a box of no length is its middle point.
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
    // The chain runs along the box's longer side, whichever that is: a box shorter than wide (./hand.ts,
    // cardBox lays one for a stretch shorter than its width) is read across, not as one disk at its middle
    // (the keeper's row O780; tests/sim/enemies/box-readers-held.test.ts, the two that cross as a plus).
    const along = half >= shape.w;
    const ax = along ? ux : -uy;
    const ay = along ? uy : ux;
    const short = along ? shape.w : half;
    const inner = (along ? half : shape.w) - short;
    const out = chain(shape.x - ax * inner, shape.y - ay * inner, shape.x + ax * inner, shape.y + ay * inner, short);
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
 *  - "or obscure another mark": no mark of an attack in its tell meets it, and no slowing patch of no
 *    rule that waits or stands;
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
    // A slowing patch of no rule that waits or stands (an elite's own, ENEMIES-elites.md l.143, the Hex-Cross
    // Root Glyph: "no overlap ... 1.16 L to a solid or another patch"): a mark on the ground, and an effect
    // laid over it obscures it (l.519; Land 2's team, Dec 9, 2026, MEASURED by a ride of LA2.6: a Thorn
    // Archer's snag laid over the Witch's glyph while it stood).
    // PICK (l.519, "or obscure another mark", names no phase of the mark; a patch is a mark for as long as
    // it is on the ground, its live time as its tell): it bars while it waits and while it stands, and where
    // the two shapes meet, as the marks below. To undo: this one line.
    if (h.effect === 'slow' && (h.phase === 'tell' || h.phase === 'live') && meets(h.shape)) return false;
    // A mark of an attack in its tell: one that hurts. Of the marks with an effect, 'solid' is barred above
    // and 'slow' in the line before; 'none' of no rule is no attack's mark and bars nothing.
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

/**
 * The rest of a rule's site (l.523: "use `LandRule.SiteRest` 1.50 s from the end of the live phase before
 * the same footprint may host another instance"): a mark of no size that shows nothing, hurts nothing and
 * carries the footprint (the module has no bag of its own in the state), from now until the rest's end
 * after `endAt`. `of`: the number of the effect it rests for, so that a rule whose effect never went live
 * may end its rest with it (spend the hazard whose `own.of` is the effect's id).
 */
export function restSite(state: State, ctx: Ctx, e: Pick<Enemy, 'id'>, rule: string, card: string | undefined, footprint: HazardShape, endAt: number, of: number): Hazard {
  const until = endAt + ctx.ticks(siteRestSeconds());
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
export function layRule(state: State, ctx: Ctx, host: Host, e: FollowSource, cap: SettingName, inits: readonly Omit<Hazard, 'id'>[]): Hazard[] | null {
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
export function layEffect(state: State, ctx: Ctx, host: Host, e: FollowSource, cap: SettingName, init: Omit<Hazard, 'id'>): Hazard | null {
  return layRule(state, ctx, host, e, cap, [init])?.[0] ?? null;
}
