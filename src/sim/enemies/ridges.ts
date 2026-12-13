// Sand Ridges, the land rule of LA4 (game-plan/ENEMIES-behaviours.md l.559 to l.568; the table of l.511; the
// cap of l.529; the shared placement of l.519; the caps of l.524). A broken bracket across the bearing where
// a carrier's attack ended, then a short solid that blocks and never hurts, then nothing.
// The frame is the enemies' builder's (landrule.ts: the cap, the site, the land's place, the way out, the
// rest of the site; frame.ts: LandRule and the calls). This file holds the rule alone: who carries it, where
// the ridge stands, the tests of its ground, the raise and the crumble.
import { firstHit, isHoled, placeFree, solidGap, solidsOf, touchesHoled } from '../contract/index';
import type { AttackBeat, Ctx, DataId, Enemy, Hazard, Solid, SolidShape, State, Vec } from '../contract/index';
import { hypot } from '../../core/math';
import { enemyCardNumber } from '../../data/index';
import { measure, rosterBody } from './bodies';
import type { Host, LandRule, RuleEnd } from './frame';
import { shapeTouches } from './hand';
import { carries, layRule, onFloor } from './landrule';
import { NEUTRAL_CLASS, cardOf } from './reads';
import { giantName, isGiant } from './ruleland';

const RIDGES = 'Sand Ridges, LA4 Flanker, Heavy Shieldbearer and Charger';
/** The rule's name, as its hazard carries it in `attack` and in `own.rule`. */
export const RIDGE_RULE = RIDGES.split(',')[0]!.trim();
/** The word a ridge carries in Hazard.own.hand. */
export const RIDGE = 'ridges.ridge';
/** The bodies that carry Sand Ridges (l.511, the land rule table; l.561), in the card's order: a rush, a shove, a rush. */
export const RIDGE_CARRIERS: readonly string[] = ['Jackal Raider', 'Sandstone Golem', 'Dune Scorpion'];
/** The carrier whose parent attack is a shove: its ridge is anchored at the cone's tip, not at its feet (l.561). */
const SHOVER = RIDGE_CARRIERS[1]!;
/**
 * The giants that carry Sand Ridges (game-plan/ENEMIES-bosses.md l.612, LR74: "a giant has no signature. It
 * is a regular made large, so in lands 2 to 8 it also carries its land's rule wherever its regular carries
 * it ... Giant Jackal Raider and Giant Sandstone Golem (Sand Ridges) ... The others carry none"), by the
 * names the catalogue shows, in the order of their regulars above: a rush, a shove. The land's third
 * carrier is its Breaker, of which the plan names no giant that carries the rule.
 * A giant is a body of the boss's (ruleland.ts, isGiant): the rule hears of it by the module's door alone
 * (EnemiesModule.landRuleEnded, said by the boss "once for each completed attack where the card's last
 * strike is over (never for a cancelled one)"), and reads of it the contract's own (its id, its radius) and
 * its shown name (giantName): never the enemies' bag or the roster, which hold nothing of it.
 * Written by the team of Land 4 by the loan of this file's owner (Dec 9, 2026, 3:25 PM MT).
 */
export const RIDGE_GIANTS: readonly string[] = ['Giant Jackal Raider', 'Giant Sandstone Golem'];
/** The giant whose inherited attack is the shove (boss-cards/LA4-scorched-wastes.md l.254): anchored as SHOVER is. */
const GIANT_SHOVER = RIDGE_GIANTS[1]!;

/** A number with no minus zero (the engine-math ruling: the sign of a zero is never read, so none is kept). */
const plain = (v: number): number => v + 0;

/**
 * True for a body that carries the rule: one of the three, as a regular or an elite (l.517; l.568, "Later
 * tiers keep the same ridge"), or of the boss's bodies one of the two giants (RIDGE_GIANTS).
 */
export const carriesRidges = (ctx: Ctx, e: Enemy): boolean => (isGiant(e) ? RIDGE_GIANTS.includes(giantName(ctx, e)) : carries(ctx, e, RIDGE_CARRIERS));

/** True for the carrier whose ridge is anchored at its cone's tip (l.561): the shover, or the giant of it. */
const shoves = (ctx: Ctx, e: Enemy): boolean => (isGiant(e) ? giantName(ctx, e) === GIANT_SHOVER : rosterBody(ctx.data, e.body).name === SHOVER);

/** The nth measure of a unit in a field of the card. */
function read(field: string, unit: string, n: number): number {
  const v = measure(cardOf(RIDGES), field, unit, n);
  if (v === null) throw new Error(`The card "${RIDGES}" holds no ${unit} measure ${n} in its field ${field}`);
  return v;
}

/**
 * The card's measures: the tell and the solid's time in seconds (l.562, l.564); the ridge across the bearing
 * and its thickness along it in L (l.562: "a 1.50 L ridge across the locked bearing, 0.45 L thick along
 * it"); how far ahead of a rush's stopped feet, past the body's radius, and of a shove's cone tip the near
 * face stands (l.561: "one source body radius plus 0.05 L forward of the stopped feet, or 0.10 L forward of
 * the Cone tip").
 */
export function ridgeMeasures(): { tell: number; solid: number; across: number; thick: number; pastFeet: number; pastTip: number } {
  return {
    tell: enemyCardNumber(RIDGES, 'Tell', 'time_s'),
    solid: enemyCardNumber(RIDGES, 'Strike', 'time_s'),
    across: read('Tell', 'L', 0),
    thick: enemyCardNumber(RIDGES, 'Tell', 'thick_L'),
    pastFeet: read('When', 'L', 0),
    pastTip: read('When', 'L', 1),
  };
}

/** A ridge as it would stand: its middle, the unit bearing it lies across, its two tips, its half thickness. */
export interface Ridge { mid: Vec; dir: Vec; tips: [Vec, Vec]; r: number }

/**
 * Where a carrier's ridge would stand (l.561): "Anchor at the actual stopped feet for a rush or the Cone tip
 * for the shove. Centre the near face on that bearing", the ridge across it. Null for a bearing of no length.
 * PICK (l.562, "a 1.50 L ridge across the locked bearing, 0.45 L thick along it", names a bracket and no
 * ends; the contract's solid is a circle or a capsule, types.ts SolidShape): a capsule 1.50 L from tip to
 * tip, the round ends inside the length (as solids.ts solidCapsule takes a long prop's), 0.45 L deep. To
 * undo: this function.
 */
export function ridgeAt(ctx: Ctx, e: Enemy, at: Vec, bearing: Vec): Ridge | null {
  const far = hypot(bearing.x, bearing.y);
  if (!(far > 0)) return null;
  const m = ridgeMeasures();
  const dir = { x: plain(bearing.x / far), y: plain(bearing.y / far) };
  const ahead = (shoves(ctx, e) ? m.pastTip : e.radius + m.pastFeet) + m.thick / 2;
  const mid = { x: plain(at.x + dir.x * ahead), y: plain(at.y + dir.y * ahead) };
  const half = (m.across - m.thick) / 2;
  // Across the bearing: the bearing turned a quarter.
  const tip = (side: number): Vec => ({ x: plain(mid.x - dir.y * half * side), y: plain(mid.y + dir.x * half * side) });
  return { mid, dir, tips: [tip(-1), tip(1)], r: m.thick / 2 };
}

/** The ridge as the shape a hazard carries: its two tips and its half thickness. */
function shapeOf(ridge: Ridge): Hazard['shape'] {
  const [a, b] = ridge.tips;
  return { kind: 'capsule', x0: a.x, y0: a.y, x1: b.x, y1: b.y, r: ridge.r };
}

/**
 * The solid of a ridge's hazard: the very footprint its bracket warned (l.564, "its exact footprint is
 * solid"), made from the hazard's own capsule and from nothing else.
 */
export function ridgeSolid(h: Hazard): SolidShape {
  if (h.shape.kind !== 'capsule') throw new Error(`A ridge is a capsule, not a ${h.shape.kind}`);
  const s = h.shape;
  return { kind: 'capsule', x: plain((s.x0 + s.x1) / 2), y: plain((s.y0 + s.y1) / 2), hx: plain((s.x1 - s.x0) / 2), hy: plain((s.y1 - s.y0) / 2), r: s.r };
}

/** True where a disk lies whole inside the camera's rectangle. */
function wholeInView(state: State, at: Vec, r: number): boolean {
  return Math.abs(at.x - state.view.x) + r <= state.view.w / 2 && Math.abs(at.y - state.view.y) + r <= state.view.h / 2;
}

/** The ridge's disks from tip to tip, no farther apart than their radius: its whole shape as a chain. */
function spine(ridge: Ridge): Vec[] {
  const [a, b] = ridge.tips;
  const n = Math.max(1, Math.ceil(hypot(b.x - a.x, b.y - a.y) / ridge.r));
  const out: Vec[] = [];
  for (let i = 0; i <= n; i++) out.push({ x: plain(a.x + ((b.x - a.x) * i) / n), y: plain(a.y + ((b.y - a.y) * i) / n) });
  return out;
}

/**
 * "at least one route around a tip at the way-out width: 1.63 L between the tip and a damage shape
 * (`way_out_solid_L`), 1.16 L between the tip and another solid (`way_out_clear_L`)" (l.561): true for a tip
 * that no solid stands nearer than the one width and no damage shape nearer than the other.
 * A damage shape is a hazard that can hurt and is not spent, whoever laid it; a shape that hurts nothing
 * (Hazard.effect) is none.
 * PICK (l.561 names the two widths and no direction of the measure): the widths are read all round the tip's
 * round end, not along the ridge's own line alone. To undo: this function.
 */
function tipOpen(state: State, ctx: Ctx, tip: Vec, r: number): boolean {
  if (!placeFree(solidsOf(state), tip.x, tip.y, r, ctx.data.number('way_out_clear_L'))) return false;
  const reach = r + ctx.data.number('way_out_solid_L');
  // A shape with a hole (CONTRACT 3C, shapes.ts): THE RULE of it over this reading of the whole shape, so that a
  // tip whose whole round lies in the hole is open.
  const marked = (s: Hazard['shape']): boolean => (isHoled(s) ? touchesHoled(s, tip.x, tip.y, reach, (whole) => shapeTouches(whole, tip, reach)) : shapeTouches(s, tip, reach));
  return !state.hazards.some((h) => h.effect === undefined && h.phase !== 'spent' && marked(h.shape));
}

/**
 * The tests of the ground that are the rule's own (l.561), before the frame's (the cap, the site, the land's
 * place, the way out):
 *  - "If a Ram ended on a solid, do not spawn behind or through it": nothing solid between the anchor and
 *    the ridge's far face on the bearing (a feeler from the stopped feet, or from the cone's tip).
 *  - "require the whole shape and both tips on visible, open floor, clear of current marks and solids": both
 *    tips whole in the camera's rectangle (and so the whole, which lies between them); every part on floor
 *    (the frame's onFloor) and clear of every solid. The marks are the frame's siteFree, in layRule.
 *  - "at least one route around a tip at the way-out width": tipOpen of one tip or the other.
 *  - "Do not raise in a doorway, dead-end mouth or against another barrier".
 *    PICK (l.561 names the three and no measure): against another barrier = nearer to one than
 *    `way_out_clear_L`, the floor that counts as open between two solids; a doorway, and a dead end's
 *    mouth that the ridge would shut = neither tip open, which the tips' test refuses already; before a
 *    danger the way out is asked as well, by the frame at the lay with the ridge on the ground. To undo:
 *    the barrier's width in clearOfSolids.
 */
function groundHolds(state: State, ctx: Ctx, at: Vec, ridge: Ridge): boolean {
  if (!clearOfSolids(solidsOf(state), at, ridge, ctx.data.number('way_out_clear_L'))) return false;
  const [a, b] = ridge.tips;
  if (!wholeInView(state, a, ridge.r) || !wholeInView(state, b, ridge.r)) return false;
  for (const p of spine(ridge)) if (!onFloor(state, ctx, p, ridge.r)) return false;
  return tipOpen(state, ctx, a, ridge.r) || tipOpen(state, ctx, b, ridge.r);
}

/**
 * The ridge a hazard carries, read back from its own capsule: its tips, its middle, its half depth, and the
 * bearing it was laid across (ridgeAt makes the tips a quarter turn off the bearing; this turns them back).
 * No minus zero comes of it: the capsule holds none (ridgeAt) and a difference of equals is plus zero.
 */
export function ridgeOf(h: Hazard): Ridge {
  if (h.shape.kind !== 'capsule') throw new Error(`A ridge is a capsule, not a ${h.shape.kind}`);
  const s = h.shape;
  const far = hypot(s.x1 - s.x0, s.y1 - s.y0);
  const dir = far > 0 ? { x: (s.y1 - s.y0) / far, y: (s.x0 - s.x1) / far } : { x: 0, y: 0 };
  return { mid: { x: (s.x0 + s.x1) / 2, y: (s.y0 + s.y1) / 2 }, dir, tips: [{ x: s.x0, y: s.y0 }, { x: s.x1, y: s.y1 }], r: s.r };
}

/**
 * The route's part of the ground's tests, asked again on the tick the tell ends, on the solids and the marks
 * of that tick: no part of the ridge on a solid and none nearer to a barrier than the way-out width; one tip
 * or the other open at the way-out widths (so no doorway and no dead end's mouth that the ridge would shut).
 * PICK (the lead's, Dec 3, 2026, 11:45 AM MT, named to the manager; l.564, "At tell end recheck no rider or
 * ground body overlaps and at least one complete reachable route stays open through the full 2.00 s solid
 * window", names the recheck and no reader of the route): the route of l.564 is held twice, by these tests
 * of l.561 run again on the tick's own ground, and then by the rider's way out (routeOpen), asked only where
 * these hold. The rider's way out answers for a knight nothing threatens too (the lead's order of Dec 5,
 * 2026, 3:53 AM MT, OWED O611; src/sim/rider/way-out.ts, "A barrier alone"): it reads the ridge in its tell
 * as the solid it will be, and a ridge that would pen him is refused there, danger or none. The view and the
 * floor are the lay's alone: a camera that moved shuts no route. The feeler from the anchor is the lay's too
 * (where a Ram ended); asked from the ridge's own middle it lies inside the ridge. To undo: the call in tick.
 */
function routeRound(state: State, ctx: Ctx, ridge: Ridge): boolean {
  if (!clearOfSolids(solidsOf(state), ridge.mid, ridge, ctx.data.number('way_out_clear_L'))) return false;
  const [a, b] = ridge.tips;
  return tipOpen(state, ctx, a, ridge.r) || tipOpen(state, ctx, b, ridge.r);
}

/**
 * The solids' part of the ground's tests (groundHolds): nothing solid between the anchor and the ridge's far
 * face on the bearing; no part of the ridge on a solid; no part nearer to a barrier than `fromBarrier`.
 * Exported for its test: at the card's measures every solid on the ridge or on the step before it stands
 * within the way-out width of both tips, which the tips' test refuses already, so the first two are shown
 * on a ridge of other measures. They stay for a card whose measures change.
 */
export function clearOfSolids(solids: readonly Solid[], at: Vec, ridge: Ridge, fromBarrier: number): boolean {
  if (firstHit(solids, at.x, at.y, ridge.mid.x + ridge.dir.x * ridge.r, ridge.mid.y + ridge.dir.y * ridge.r)) return false;
  const chain = spine(ridge);
  for (const s of solids) for (const p of chain) if (solidGap(s.shape, p.x, p.y, ridge.r) < (s.class === 'barrier' ? fromBarrier : 0)) return false;
  return true;
}

/**
 * "At tell end recheck no rider or ground body overlaps" (l.564): the knight's body circle and every body on
 * the ground against the ridge's solid. A body in the air, under the ground or out of the view (Enemy.pose)
 * is no ground body.
 */
function overlapped(state: State, ctx: Ctx, shape: SolidShape): boolean {
  if (solidGap(shape, state.rider.pos.x, state.rider.pos.y, ctx.data.number('rider_body_radius_L')) < 0) return true;
  return state.enemies.some((o) => !o.gone && (o.pose === undefined || o.pose === 'ground') && solidGap(shape, o.pos.x, o.pos.y, o.radius) < 0);
}

/** What the rider's module gives for Keep a way out, read guarded as the frame reads it (index.ts, WayOutSide): the contract's RiderModule does not name the two. */
interface WayOutSide {
  wayOut?(state: State, ctx: Ctx, laid: readonly unknown[]): object | null;
  tellWayOut?(state: State, outcome: 'begun' | 'cancelled'): void;
}

/**
 * "at least one complete reachable route stays open through the full 2.00 s solid window" (l.564): the
 * rider's way out, asked once with nothing more laid and told as begun or cancelled, as the frame asks it
 * of a follow-up at its lay (index.ts, followUp). The frame's Host.room asks nothing where nothing more is
 * laid, so the asking is made here.
 * The ridge is asked of as it was warned, in its tell, on the tick its solid would begin: a reader of the
 * way out takes a hazard of effect 'solid' in its tell as a solid from `liveAt` to `endAt`, and one that is
 * live as nothing, the field's barrier standing for it (contract 3B, README.md, "A hazard that will be a
 * solid"). The module made the ridge live before this call and no barrier is raised yet, so its phase is
 * put back for the asking and no longer.
 * STATED of the reader (src/sim/rider/way-out.ts, wayOut, "A barrier alone"; the lead's order of Dec 5,
 * 2026, 3:53 AM MT, OWED O611): only where nothing hurts, nothing is laid and no solid to be is warned does
 * it answer that he is where he is. A ridge in its tell is a solid to be, so of a ridge it always asks: a
 * clear disk `way_out_clear_L` across in reach of his pivot, the ridge a wall to his travel from the tick it
 * stands to the end of its window. Null is the pen, and the ridge is refused here, danger or none.
 * True where no rider's module answers (a bed).
 */
function routeOpen(state: State, ctx: Ctx, h: Hazard): boolean {
  const rider = ctx.modules.rider as unknown as WayOutSide;
  if (rider.wayOut === undefined) return true;
  const phase = h.phase;
  h.phase = 'tell';
  const open = rider.wayOut(state, ctx, []) !== null;
  h.phase = phase;
  rider.tellWayOut?.(state, open ? 'begun' : 'cancelled');
  return open;
}

/**
 * A ridge, and nothing else that carries the rule's name: a rest of a site and a claim are named to the rule
 * too (`own.rest`, `own.claim`; LandRule.spent) and hold no crest.
 */
const isRidge = (h: Hazard): boolean => h.own['hand'] === RIDGE && h.own['rest'] !== true && h.own['claim'] !== true;

/**
 * The crest of a spent ridge is lowered, once: before the ridge's own end only, for at that end the field
 * takes the barrier off itself (l.565) and nothing is left to lower.
 */
function lowerCrest(state: State, ctx: Ctx, h: Hazard): void {
  const solid = h.own['solid'];
  if (typeof solid !== 'number') return;
  if (state.clock.tick < h.endAt) ctx.modules.field.lower?.(state, ctx, solid);
  delete h.own['solid'];
}

/**
 * The harmless crumble (l.564, l.565): the ridge is over on this tick, and the rest of a site no crest stood
 * on with it. Spent on the tick it would have stood from, so that no later asking reads a solid that never
 * stood (contract 3B).
 */
function crumble(state: State, h: Hazard): void {
  h.phase = 'spent';
  for (const rest of state.hazards) if (rest.own['rest'] === true && rest.own['rule'] === RIDGE_RULE && rest.own['of'] === h.id) rest.phase = 'spent';
}

/**
 * A beat of a ridge (row O3538; game-plan/SOUND.md l.1613, cue A058, "Sand Ridges: a ridge starts (0.70 s
 * warning)"; l.1614, cue A059, "Sand Ridges: the ridge crumbles after 2.00 s"; l.562, "soft dry rattle,
 * distinct from the parent attack"): under the rule's name, which the hazard holds in `attack`, at the ridge's
 * middle, with the class 'none' (the contract's attackBeat, src/sim/contract/events.ts: "'none' for a mark
 * that hurts nothing (a hazard with `effect`)"). The body's data id is the ridge's own word (`own.body`): the
 * carrier may be gone when its ridge crumbles.
 * The tell is sent on the tick the ridge is laid, with the tick it would stand from. The recovery is sent
 * once: on the tick the solid's time ends ("At solid expiry collision drops immediately. In 0.30 s R1 the
 * crest breaks inward", l.565), or on the tick of the harmless crumble at the tell's end ("A rejected preview
 * starts the same fade without showing a raised crest", l.565).
 * PICK (l.517, "Drop pending or live land effects on an arena boundary or stage end", names no fade; the
 * enemies' builder's PICK at `died` below, "gone at once ... with no crumble shown"; the plan is silent on a
 * sound there): a ridge dropped on a boundary, at a giant's death, or spent by another hand before its time
 * sends no recovery. To undo: send it in `spent` for every ridge, whatever the tick.
 */
function beat(ctx: Ctx, h: Hazard, name: AttackBeat): void {
  const mid = ridgeOf(h).mid;
  ctx.emit({ type: 'attackBeat', id: h.ownerId, hazard: h.id, body: h.own['body'] as DataId, attack: RIDGE_RULE, class: 'none', beat: name, pos: { x: mid.x, y: mid.y }, ...(name === 'tell' ? { liveAt: h.liveAt } : {}) });
}

/**
 * "Drop pending or live land effects on an arena boundary or stage end, not merely because their source gets
 * hit" (l.517). True on a tick one of the two falls on, read from the fight and the clock as the contract
 * holds them (BossFight.stage, BossFight.warningUntil, Clock.held), from nothing of a boss's own:
 *  - the warning's last tick, "The tick the warning ends" (types.ts, BossFight.warningUntil): the boss's step
 *    comes after the enemies' in a tick and locks the ring on it, so the ridge is off the ground before the
 *    wall stands and the knight's next step meets no crest;
 *  - a fight that is over ('dying', 'dead'), and the clock held 'cleared': the arena's end and the stage's.
 * PICK (l.517 "an arena boundary" names no tick; l.269 "A boss boundary cancels both" says the same of a
 * Venom Toad's glob and pool): the boundary of an arena is its wall's rise, the lock, and its fall, the
 * fight's end. Between the two ('fight', 'break') a ridge is left: none begins there today (the field is
 * cleared of carriers in the warning, the elites withdraw, and "arena helpers keep the plain attack unless
 * the fight explicitly calls for the land variant", l.517), and one a fight called for would be the
 * fight's. To undo: the body of this function.
 */
export function atBoundary(state: State): boolean {
  if (state.clock.held === 'cleared') return true;
  const fight = state.boss;
  if (!fight) return false;
  if (fight.stage === 'warning') return state.clock.tick >= fight.warningUntil;
  return fight.stage === 'dying' || fight.stage === 'dead';
}

export const ridges: LandRule = {
  rule: RIDGE_RULE,

  /**
   * A carrier's attack ended (l.561, "Once after a completed Jackal Raider Cut-in, Sandstone Golem Shield
   * Shove or Dune Scorpion Ram"; l.568, "Only the last completed movement of a pair can raise one": the
   * module tells an end once, after the last): the bracket where the ridge would stand, for its tell. One
   * hazard is the ridge from its tell's first tick to its solid's last. It hurts nothing and slows nothing
   * (l.564, "No damage or speed status") and will be a solid: Hazard.effect 'solid' (contract 3B, types.ts
   * HazardEffect). Its shape is the very footprint of the barrier, `liveAt` the tick the barrier is raised
   * on and `endAt` the tick it stands until; the word raises nothing, it is for a reader that plans a path
   * (the rider's way out reads the ridge in its tell as a solid from `liveAt` to `endAt`, and once it is
   * live the field's barrier in its place). The hazard is kept to `endAt` for the scene, which draws it
   * neutral. The frame's cap and the land's place hold it "from its tell to the last possible ... block"
   * (l.519).
   * PICK (l.561, "Once after a completed ..."; the lead's word of Dec 3, 2026, 10:18 AM MT on Shatter Shards,
   * "A stop is not a cancel"): a rush that a root or a solid stopped short (RuleEnd.blocked) is completed
   * where it stopped; whether a ridge may stand before it is the ground's tests' to say (a Ram on a solid:
   * none). To undo: return on end.blocked.
   */
  ended(state: State, ctx: Ctx, host: Host, e: Enemy, end: RuleEnd): void {
    if (!carriesRidges(ctx, e)) return;
    // Nothing is pended on a tick that drops what is pending (l.517; atBoundary).
    if (atBoundary(state)) return;
    const ridge = ridgeAt(ctx, e, end.at, end.dir);
    if (!ridge || !groundHolds(state, ctx, end.at, ridge)) return;
    const m = ridgeMeasures();
    const tick = state.clock.tick;
    const liveAt = tick + ctx.ticks(m.tell);
    const laid = layRule(state, ctx, host, e, 'LandRule.SandRidgesCap', [{
      ownerId: e.id, owner: 'enemies', attack: RIDGE_RULE, class: NEUTRAL_CLASS, phase: 'tell',
      shape: shapeOf(ridge), liveAt, endAt: liveAt + ctx.ticks(m.solid), once: false, raw: 0, effect: 'solid', card: RIDGES, tellAt: tick,
      own: { hand: RIDGE, rule: RIDGE_RULE, stays: true, body: e.body },
    }]);
    // The ridge's tell (cue A058; `beat` above).
    for (const h of laid ?? []) beat(ctx, h, 'tell');
  },

  /**
   * A middle boss's death (l.517, "Drop pending or live land effects on an arena boundary or stage end"; the
   * lead's ruling of Dec 10, 2026, 1:39 PM MT, row O2805: "the end of a giants ring fight is an arena
   * boundary, so l.517 reaches his death: his told Sand Ridge (pending) is dropped on the tick of his death,
   * AND a crest already raised (live) is dropped then too"). A giant's fight is ended inside the killing hit
   * (the boss asks the module's kill and writes `state.boss` null), so atBoundary, which reads the fight's
   * stage, never sees it: the death itself is read here, by the body's owner, as the module's kill reads it
   * for the snag, the pool and the pulse (index.ts, kill, `e.owner === 'boss'`; landrule.ts, effectsCleared).
   * Every ridge that is not spent crumbles on this tick, the rest of its site with it; its crest is lowered
   * in this tick's clean-up (`spent`, below), as on the boundary of the last boss's arena.
   * PICK (the enemies' builder's, Dec 10, 2026, 1:41 PM MT; the lead left to him "how a raised crest goes
   * (crumble or gone at once)"; l.517 names no manner): a raised crest is gone at once on the tick of his
   * death, with no crumble shown over ticks, and every ridge of the arena goes, not his own alone, the same
   * as at the last boss's boundary (tick, atBoundary). To undo: this method.
   */
  died(state: State, _ctx: Ctx, _host: Host, e: Enemy): void {
    if (e.owner !== 'boss') return;
    for (const h of state.hazards) if (h.own['hand'] === RIDGE && h.phase !== 'spent') crumble(state, h);
  },

  /**
   * The tell's end (l.564): "recheck no rider or ground body overlaps and at least one complete reachable
   * route stays open through the full 2.00 s solid window. If either fails, go straight to harmless crumble;
   * do not delay or displace anything." The route is asked twice: of the ground as it is on this tick
   * (routeRound), then of the rider's way out (routeOpen), which is asked only where the ground holds.
   * Otherwise the field raises the solid for its time (contract 3, S1: a
   * barrier, which stops the straight floor-level shots of either side). Nothing is raised to be asked of
   * and taken off again: a raise moves what lies under it.
   * "At solid expiry collision drops immediately" (l.565): the field takes the barrier off in the clean-up
   * of the tick of its `until`, the hazard's end. The knight moves before the enemies in a tick, so he meets
   * the crest from the tick after its raise to that tick: the solid's time in ticks.
   * A ridge that is spent before its time is lowered with it: here, in the enemies' step, when it was spent
   * before or in it (a crumble's crest is off the ground before the boss's step of that tick), and in
   * `spent`, below, when another hand spent it after this step.
   * On an arena's boundary and at a stage's end (l.517; atBoundary) every ridge, pending or live, crumbles
   * on that tick and its crest is lowered on it; the rest of its site goes with it, as with any crumble (no
   * carrier stands to use the site, and a site that rested through a fight would outlast the ridge it was
   * for).
   */
  tick(state: State, ctx: Ctx): void {
    const tick = state.clock.tick;
    if (atBoundary(state)) for (const h of state.hazards) if (h.own['hand'] === RIDGE && h.phase !== 'spent') crumble(state, h);
    for (const h of state.hazards) {
      if (!isRidge(h)) continue;
      if (h.phase === 'spent') { lowerCrest(state, ctx, h); continue; }
      const solid = h.own['solid'];
      if (solid !== undefined || tick < h.liveAt) continue;
      const shape = ridgeSolid(h);
      const id = !overlapped(state, ctx, shape) && routeRound(state, ctx, ridgeOf(h)) && routeOpen(state, ctx, h)
        ? ctx.modules.field.raise?.(state, ctx, { shape, until: h.endAt, owner: 'enemies', ownerId: h.ownerId, stopsShots: true })
        : undefined;
      if (id === undefined) {
        crumble(state, h);
        // The rejected preview "starts the same fade" (l.565; cue A059; `beat` above).
        beat(ctx, h, 'recovery');
      } else h.own['solid'] = id;
    }
  },

  /**
   * A ridge that is spent leaves the list at this tick's end (LandRule.spent, called in the module's
   * clean-up for each spent hazard of the rule, whoever spent it): the crest that stands for it is lowered
   * on that tick, so that no barrier stands on with no ridge. The rule's own tick saw only a ridge spent
   * before the enemies' step; one spent after it (another module's step of the same tick) left the list in
   * that tick's clean-up and its crest stood to its `until` (O771). At the ridge's own end the field takes
   * the barrier off itself ("At solid expiry collision drops immediately", l.565): nothing is lowered then.
   * A rest of a site carries the rule's name too (`own.rest`) and holds no crest: it is passed by.
   */
  spent(state: State, ctx: Ctx, _host: Host, h: Hazard): void {
    if (!isRidge(h)) return;
    // The solid's time is over (l.565; cue A059; `beat` above): a ridge that leaves before it sends none here.
    if (state.clock.tick >= h.endAt) beat(ctx, h, 'recovery');
    lowerCrest(state, ctx, h);
  },
};
