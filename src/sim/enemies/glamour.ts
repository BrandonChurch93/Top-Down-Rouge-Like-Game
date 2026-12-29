// Fae Glamour, the land rule of LA7 (game-plan/ENEMIES-behaviours.md l.592 to l.601; the table's row l.514;
// its cap l.532; what the rules share l.517 to l.523): "Hit or ride through the shadowless copy, or keep it
// and the carrier on the same side. If the carrier steps to it, read the full warning from the new origin."
// An authored variant of three bodies' own first attack (l.504: "not new enemy classes"): once in its life
// a Gloam Hound, a Will-o'-Wisp or a Glamour Changeling shows a copy of itself beside it, which hurts
// nothing; when its card is ready it may step to where the copy stands and attack from there, with the
// card's whole warning.
// THE COPY is a hazard that hurts nothing (Hazard.effect 'none'): a circle of the carrier's body radius
// (l.597, "Its pop-only circle is the carrier's body radius") that the rule moves beside the carrier. The
// contract holds no copy of a body; what the picture draws on the circle is the picture's.
// THE PARENT ATTACK is the hand's own from its tell to its recovery (l.596, "immediately run the full parent
// Wind-up from that actual origin"; l.598, "Parent attack Recovery, health and push use their existing
// card"): the rule moves the body to the copy's point and gives the tick back to the hand.
// THE CALLS (frame.ts, LandRule; each placed by the frame's owner in its own files): `tick` once a tick
// before any body thinks; `step` once a tick for a carrier between its cards; `start` where a carrier's
// card is ready, before its feet's own tests and before the land's place. The place a step took is the
// frame's to keep through the step (a stun between included) and to give back on the tick the step ends
// with no tell begun.
// A WEAPON'S TOUCH on the copy (l.597, "a swept rider weapon hitbox touching that circle ... pops it
// immediately, even if the hit would not damage the real carrier"): the weapons aim at bodies and the copy
// is none, so the rule reads the weapons' shapes where the contract keeps them (State.shapes) and pops the
// copy a shape that hits has touched (`weaponTouched` below).
// NOT BUILT HERE: the
// outline's threads, ribbons and wisps (l.595, l.598), the step's body keys (l.596), the sounds: the
// picture's and the sound's (the rule sends two words for the sound: the pop's, `pop` below, and the
// step's, in `start`). The Huntsman of the Glade carries the rule as the named elite he is (l.601,
// GLAMOUR_NAMED); his cards, and where they ask the rule's `start`, are the second hand's.
// THE GIANT GLOAM HOUND (R89; l.159, l.601; ENEMIES-bosses.md l.612) carries the rule as the body of a
// fight (GLAMOUR_GIANTS): the same copy, the same ends, the same start and step, asked by the boss through
// the contract's seam (EnemiesModule.landRuleStart, landRuleCarry), which the module's door hands on to
// this file's `start` and `step` in the list of rules. What the rule reads of a giant in place of the
// enemies' own bag is named at each reading (ruleland.ts, isGiant).
import { CLOCKWISE, addHazard, isHoled, shapeHits, touchesHoled } from '../contract/index';
import type { Ctx, Enemy, Hazard, HazardShape, JsonObject, State, Vec, WeaponShape } from '../contract/index';
import { cos, hypot, sin } from '../../core/math';
import { landRuleAttackNumber, landRuleCarriersOf, landRuleFightOf, type LandRuleCarrierRule } from '../../data/index';
import { rosterBody } from './bodies';
import type { Host, Laid, LandRule } from './frame';
import { bagOf, hasRoom, hazardBy, inLesson, keysOf, rooted, shapeTouches, takePlace } from './hand';
import { carries, inView, onFloor, ruleCap, ruleInPlay } from './landrule';
import { NEUTRAL_CLASS, cardOf } from './reads';
import { giantInCard, giantName, giantWay, isGiant, onRuleLand } from './ruleland';

const CARD = 'Fae Glamour, LA7 Flanker, Skirmisher and Splitter';
/** The rule's name, as the plan's table has it (l.514). */
export const GLAMOUR_RULE = cardOf(CARD).heading.split(',')[0]!.trim();
/** The copy's hazard, by its `own.hand`. */
export const COPY = 'landrule.glamour';

/**
 * The bodies that carry the rule (l.514, the land rule table: "Gloam Hound | Will-o'-Wisp | Glamour
 * Changeling"; l.517: "Other regular bodies of that role and arena helpers keep the plain attack").
 */
export const GLAMOUR_CARRIERS: readonly string[] = landRuleCarriersOf(GLAMOUR_RULE as LandRuleCarrierRule).bodies;

/**
 * The named elite that carries the rule (l.601: "The Huntsman, Giant Gloam Hound and Horse-Thief's named
 * hounds use the same formula, cues, timing, caps and cancellation rules"; ENEMIES-elites.md l.439: "Once per
 * life, after `arrival_grace_s` and before his first authored attack (LR467 (8)), Huntsman claims one shared
 * `LandRule.FaeGlamourCap` slot (... across regulars, elites and fight carriers) on first clean view to
 * project one shadowless teal-white outline copy"). One rule and one cap (the lead's word of Dec 4, 2026,
 * 3:23 AM MT, by the second hand's agent's mail): his copy is this file's, his cards the second hand's
 * (elites/play.ts), which asks the rule's `start` where his Glamour Spear-Vault is ready.
 */
export const GLAMOUR_NAMED: readonly string[] = landRuleCarriersOf(GLAMOUR_RULE as LandRuleCarrierRule).elites;

/**
 * The hounds of a fight that carry the rule (game-plan/boss-cards/LA7-gloaming-glade.md l.199, the Hob
 * Horse-Thief, the land's Runner: "at 15 s it lets loose 2 Gloam Hounds (the land's Pack Flankers). They
 * use the land rule, Fae Glamour, exactly as the behaviours file's card sets it after lead ruling LR55,
 * with its formula, cues, timing, caps (one in lessons, three on levels 4 to 10, shared with every other
 * carrier) and cancelling rules"; l.601 of the behaviours file, "Horse-Thief's named hounds"; l.517,
 * "arena helpers keep the plain attack unless the fight explicitly calls for the land variant"). Ruled this
 * file's line by the lead on Dec 5, 2026, 12:32 AM MT (the enemies' builder's mail of 12:33 AM).
 * A hound of a fight is a body of the enemies' of the form 'helper', and the hand plays it as a regular
 * (hand.ts): the rule asks of it all it asks of a regular, and nothing more is built for it.
 * WHICH FIGHT: the contract's (State.boss), by its card's name, which is the level's row's name for the
 * plain form and the Dread one alike (contract/data.ts). In every other fight of the land a Gloam Hound
 * born a helper keeps the plain Cut-in: the Queen's pair (ENEMIES-lords.md l.558, "G4 calls the base Cut-in
 * only, with no regular land rule") and every boss's (LA7-gloaming-glade.md l.271, GG7: "only by the
 * Horse-Thief's hounds and the Giant Gloam Hound").
 * PICK (l.199 says "its hounds"; a helper holds no word of the contract for the fight that bore it): a
 * Gloam Hound born a helper is the Horse-Thief's while the Horse-Thief's fight stands in State.boss. With
 * the fight gone the boss takes its helpers off (l.200, "Its helpers fade with no reward"), and the frame
 * spends a copy with its body. To undo: a word of the contract on the helper for its fight, read in
 * `fightHound`.
 */
export const GLAMOUR_FIGHT_HOUNDS: { readonly fight: string; readonly body: string } = landRuleFightOf(GLAMOUR_RULE as LandRuleCarrierRule);

/**
 * The giant that carries the rule (ENEMIES-bosses.md l.612, LR74: "These giants carry it: ... Giant Gloam
 * Hound (Fae Glamour) ... The others carry none"; ENEMIES-behaviours.md l.159, the Giant Cut-in: "If this
 * body carries a land rule, apply it to this attack as on its regular (LR74), including Fae Glamour for the
 * Giant Gloam Hound (LR55)"; l.601, "use the same formula, cues, timing, caps and cancellation rules"), by
 * the name the plan's catalogue shows for the body. Ordered by the lead on Dec 4, 2026, 10:49 PM MT (R89).
 * A GIANT IS THE BOSS'S BODY, and the rule asks nothing of the enemies' own of it. In their place:
 *  - IN A CARD (the regular's `st`): a hazard of the boss's that hurts stands for the body (giantInCard).
 *  - THE GRACE: the frame's one reading (Host.graceOver), which reads the contract's Enemy.onScreenTick and
 *    finds no held tick in a giant's bag; and the body on screen by the rules' own test of a disk (inView).
 *    The hold of a boss or a lord and a guard's post (Host.mayStart) are words for the enemies' bodies and
 *    are not asked of a boss's own.
 *  - THE WAY AND THE STEP: the contract's clip of a ground body (giantWay), as the module's own way reads.
 *  - THE PLACE: none. PICK (l.595, "reserve the ordinary attack place"; a boss's body holds no place of the
 *    land's attack budget, whose book is the enemies' own of their bodies, and its loop is its fight's,
 *    ENEMIES-bosses.md l.614): the step asks Keep a way out of the shapes laid from the copy's point
 *    (Host.room, which reads no body) and takes no place. To undo: a place of the book for a boss's body,
 *    the module's owner's.
 *  - THE SIDE (l.594, "on the side assigned at spawn"). PICK (a boss's body is assigned none that the
 *    contract holds): by the body's number, the one side for an even number and the other for an odd one.
 *    To undo: a word of the contract for the side, read in `beside`.
 *  - THE FACING (l.594, "If moving direction is zero, use the last facing"): Enemy.facing where its owner
 *    told it. PICK (types.ts, Enemy.facing: "Absent = not told", and the boss tells none today): a giant
 *    told no facing is read as turned to the rider. To undo: the `??` in `beside`.
 *  - THE NOTE. PICK (types.ts, Enemy.ai: "its owner's own"; the module has no bag of its own in the state,
 *    and the rule's one chance of a life must outlive its copy, l.598): the rule's note stands in the
 *    giant's bag under the rule's own name, as it does in a regular's, and the rule reads and writes no
 *    other key of that bag. To undo: a bag of the enemies' in the state, the contract's to add.
 * NOT BUILT: the turn of the giant's body to the copy at the step's first key (l.596, "turns its full body
 * toward the copy"): a boss's body's facing is the boss's to write (Enemy.facing: "its owner writes it").
 * PICK (the seam's four calls are optional, and a module that answers none can never be asked the step):
 * a giant shows a copy only where the module answers the seam's start (ctx.modules.enemies.landRuleStart),
 * so that no copy stands that could only end at the giant's first tell. To undo: the test in `tick`.
 */
export const GLAMOUR_GIANTS: readonly string[] = landRuleCarriersOf(GLAMOUR_RULE as LandRuleCarrierRule).giants.map((giant) => giant.name);

/**
 * The name's answer by a body's id, kept by the data it was read from (as bodies.ts keeps its bodies): the
 * rule is asked of every body on every tick on its land, and the name's test walks the catalogue and the
 * rosters (landrule.carries, rosterBody). Nothing of a run stands here: the data's own answer, read once.
 * On a level of another land the rule's calls ask the land first and no body at all (ruleland.ts).
 */
const kept = new WeakMap<Ctx['data'], Map<Enemy['body'], boolean>>();
/** The same for a body that comes as a named elite: its own answer, kept apart from its body's as a regular. */
const keptNamed = new WeakMap<Ctx['data'], Map<Enemy['body'], boolean>>();
/** The same for a body that comes as a giant of a fight. */
const keptGiant = new WeakMap<Ctx['data'], Map<Enemy['body'], boolean>>();

/**
 * True for a body that can show a copy: one of the rule's three, as a regular or an elite (l.601), or the
 * named elite that carries it (GLAMOUR_NAMED), as a named elite alone. For the three the answer is
 * landrule.carries' own: its test of the owner and the form first, as it makes it, then the name's, kept by
 * the body's id; a named elite's name is read from the roster as that test reads it. Of the boss's bodies,
 * the giant that carries it (GLAMOUR_GIANTS), by the name the catalogue shows for its id.
 */
export function carriesGlamour(ctx: Ctx, e: Enemy): boolean {
  const giant = isGiant(e);
  if (e.owner !== 'enemies' && !giant) return false;
  const named = e.form === 'namedElite';
  if (!giant && !named && e.form !== 'regular' && e.form !== 'elite') return false;
  const book = giant ? keptGiant : named ? keptNamed : kept;
  let of = book.get(ctx.data);
  if (!of) book.set(ctx.data, (of = new Map<Enemy['body'], boolean>()));
  let yes = of.get(e.body);
  if (yes === undefined) {
    if (giant) yes = GLAMOUR_GIANTS.includes(giantName(ctx, e));
    else yes = named ? GLAMOUR_NAMED.includes(rosterBody(ctx.data, e.body).name) : carries(ctx, e, GLAMOUR_CARRIERS);
    of.set(e.body, yes);
  }
  return yes;
}

/** The same for a body that comes as a helper of a fight: whether it is the hound's body (GLAMOUR_FIGHT_HOUNDS). */
const keptHound = new WeakMap<Ctx['data'], Map<Enemy['body'], boolean>>();

/** True for a hound of the fight that calls for the rule (GLAMOUR_FIGHT_HOUNDS): the fight first, then the form, then the name. */
function fightHound(state: State, ctx: Ctx, e: Enemy): boolean {
  const fight = state.boss;
  if (fight === null || fight.card !== GLAMOUR_FIGHT_HOUNDS.fight) return false;
  if (e.owner !== 'enemies' || e.form !== 'helper') return false;
  let of = keptHound.get(ctx.data);
  if (!of) keptHound.set(ctx.data, (of = new Map<Enemy['body'], boolean>()));
  let yes = of.get(e.body);
  if (yes === undefined) of.set(e.body, (yes = rosterBody(ctx.data, e.body).name === GLAMOUR_FIGHT_HOUNDS.body));
  return yes;
}

/** True for a body that can show a copy where it stands now: a carrier (carriesGlamour), or a hound of the fight that calls for the rule. */
function carriesHere(state: State, ctx: Ctx, e: Enemy): boolean {
  return carriesGlamour(ctx, e) || fightHound(state, ctx, e);
}

/** True while a card of the body's is under way: the hand's own stage, or for a giant a hazard of the boss's (GLAMOUR_GIANTS). */
function inCard(state: State, e: Enemy): boolean {
  return isGiant(e) ? giantInCard(state, e) : keysOf(e).st !== 'move';
}

/** The share of a straight way the body may go: the host's, or for a giant the contract's clip (GLAMOUR_GIANTS). */
function wayOf(state: State, host: Host, e: Enemy, dx: number, dy: number): number {
  return isGiant(e) ? giantWay(state, e, dx, dy) : host.way(e, dx, dy);
}

/**
 * The rule's measures, each asked of the data by its name (views.landRuleAttacks, `landRuleAttackNumber`; the
 * map's row O1882): `GlamourOffset` and `GlamourClearance` of the card's When (l.594), `GlamourAppear` and
 * `GlamourStep` of its Tell (l.595), and `GlamourDissolve`, the time of its Recovery. No measure of the card
 * is read by its place on it: the view names all five (tests/sim/enemies/land-rule-measures-by-name.test.ts).
 */
export function glamourMeasures(): { offset: number; clearance: number; appear: number; step: number; dissolve: number } {
  return {
    offset: landRuleAttackNumber(CARD, 'offset_L'),
    clearance: landRuleAttackNumber(CARD, 'clearance_L'),
    appear: landRuleAttackNumber(CARD, 'appear_s'),
    step: landRuleAttackNumber(CARD, 'step_s'),
    dissolve: landRuleAttackNumber(CARD, 'dissolve_s'),
  };
}

/**
 * The cap while a lesson's beat runs (l.594, "cap one in lessons, three at levels 4 to 10"): the count the
 * card's sentence names, asked of the data by its name (views.landRuleAttacks, `landRuleAttackNumber`; the
 * map's row O2597), not read off the card's words (tests/sim/enemies/land-rule-measures-by-name.test.ts).
 */
export function lessonCap(): number {
  return landRuleAttackNumber(CARD, 'lessonCap');
}

/** "Offset is the greater of `GlamourOffset` 0.75 L or twice the carrier's body radius plus `GlamourClearance` 0.10 L" (l.594). */
export function copyOffset(e: Enemy): number {
  const m = glamourMeasures();
  return Math.max(m.offset, e.radius + e.radius + m.clearance);
}

/** Where a body's copy stands in its life: none yet, a copy beside it, the step to it, and no copy ever again. */
export type GlamourStage = 'none' | 'copy' | 'step' | 'over';
const STAGES: readonly GlamourStage[] = ['none', 'copy', 'step', 'over'];

/**
 * The rule's note in a body's bag. `st`: the place of its stage in STAGES. `hz`: the copy's hazard. `ox`,
 * `oy`: the copy's fixed offset from the body. `hp`: the body's health when the rule last looked. `left`:
 * the ticks of the step still to go. `seen`: the tick the rule last looked.
 */
/**
 * `far`: how far the body's feet stood from the rider when it was last looked at; `came`: 1 while that look
 * found them nearer than the look before, else 0 (`start`, the rule's wait for its point).
 */
interface Note extends JsonObject { st: number; hz: number; ox: number; oy: number; hp: number; left: number; seen: number; far: number; came: number }

const KEY = 'glamour';
const noteOf = (e: Enemy): Note => bagOf<Note>(e, KEY, () => ({ st: 0, hz: -1, ox: 0, oy: 0, hp: e.hp, left: 0, seen: -1, far: Number.MAX_SAFE_INTEGER, came: 0 }));

/** The stage of a body's copy. */
export function glamourStage(e: Enemy): GlamourStage {
  const note = e.ai[KEY] as Note | undefined;
  return note ? STAGES[note.st]! : 'none';
}

/** On fresh AI, close the one-use chance without restoring a hazard or a step. */
export function markGlamourSpent(e: Enemy): void {
  noteOf(e).st = STAGES.indexOf('over');
}

/**
 * True on a tick a regular or an elite is held: a Freeze or a stun, as the weapons write one
 * (Enemy.stunUntil), read as the module's own `think` reads it before it lets the body stand still.
 * "When a regular or an elite freezes, its body and all its clocks stop ... At the thaw the body, clocks and
 * marks resume from the same point" (BALANCE-build.md l.94, LR80); the lead's order of Dec 5, 2026, 4:49 AM
 * MT: "every clock of a body stands while THAT body is held".
 * PICK (l.594 and l.595 name the showing and the 0.25 s of the outline and nothing of a Freeze; l.597 names
 * the step alone under one): the showing is an act of the body and the threading in is a clock of the body.
 * So a held body is shown no copy, and an outline begun does not thread in while its body is held. A copy
 * that stands whole stays as it is: it moves with a body that does not move. To undo: the two askings of
 * this function in `tick`. A giant is the boss's to hold (LR80 names "a regular or an elite") and is never
 * held here.
 */
function held(state: State, e: Enemy): boolean {
  return !isGiant(e) && state.clock.tick < e.stunUntil;
}

/** A body's copy while it stands; undefined when it has none. */
export function copyOf(state: State, e: Enemy): Hazard | undefined {
  const note = e.ai[KEY] as Note | undefined;
  if (!note || note.hz < 0) return undefined;
  const h = hazardBy(state, note.hz);
  return h && h.phase !== 'spent' && h.own['hand'] === COPY ? h : undefined;
}

/** True once the copy's outline has threaded in (l.595, "threads in over `GlamourAppear` 0.25 s"). */
export function formed(state: State, h: Hazard): boolean {
  return state.clock.tick >= (h.own['formedAt'] as number);
}

const centre = (h: Hazard): Vec => (h.shape.kind === 'circle' ? { x: h.shape.x, y: h.shape.y } : { x: 0, y: 0 });

/** True when the whole of a disk lies inside the camera rectangle ("the visible boundary", l.594). */
function wholeInView(state: State, at: Vec, r: number): boolean {
  return Math.max(Math.abs(at.x - state.view.x) - state.view.w / 2, Math.abs(at.y - state.view.y) - state.view.h / 2) + r <= 0;
}

/**
 * True when a disk stands on a copy of another body or on a danger mark (l.594: "Do not create it on ...
 * another copy or an existing danger edge"; "crossing ... another copy ... or an active warning edge ends it
 * harmlessly").
 * PICK ("edge" names the line round a warning; the frame's test of a shape and a disk reads the shape
 * whole): a copy that meets a warning's shape anywhere, on its line or within it, is on its edge. To undo:
 * a test of the shape's outline alone.
 */
function crowded(state: State, at: Vec, r: number, but: number): boolean {
  for (const h of state.hazards) {
    if (h.id === but || h.phase === 'spent') continue;
    if (h.own['hand'] === COPY) {
      if (meets(h.shape, at, r)) return true;
    } else if (h.effect === undefined && meets(h.shape, at, r)) return true;
  }
  return false;
}

/**
 * True when a disk meets a hazard's shape, a shape with a hole among them (CONTRACT 3C, shapes.ts).
 * PICK (l.594 names "an existing danger edge" and no shape with a hole; LA7-gloaming-glade.md l.53, l.54:
 * the floor in the hole is clear): the contract's one rule, touchesHoled, over the frame's own test of the
 * whole. A copy whose whole disk lies in the hole stands on no warning; with any part over the hole's edge
 * it is on it. To undo: the frame's test of `wholeOf(shape)`, which takes the hole for a warning too.
 */
function meets(shape: HazardShape, at: Vec, r: number): boolean {
  return isHoled(shape) ? touchesHoled(shape, at.x, at.y, r, (whole) => shapeTouches(whole, at, r)) : shapeTouches(shape, at, r);
}

/** True when a disk may hold a copy: floor, in view, not on the rider, on no other copy and no danger mark. */
function clean(state: State, ctx: Ctx, at: Vec, r: number, but: number): boolean {
  if (!onFloor(state, ctx, at, r) || !wholeInView(state, at, r)) return false;
  if (hypot(at.x - state.rider.pos.x, at.y - state.rider.pos.y) < r + ctx.data.number('rider_body_radius_L')) return false;
  return !crowded(state, at, r, but);
}

/** Turn a body to a point (the module's facing keys). */
function face(e: Enemy, to: Vec): void {
  // A giant's facing is the boss's to write (GLAMOUR_GIANTS, NOT BUILT).
  if (isGiant(e)) return;
  const len = hypot(to.x - e.pos.x, to.y - e.pos.y);
  if (len === 0) return;
  const k = keysOf(e);
  k.fx = (to.x - e.pos.x) / len;
  k.fy = (to.y - e.pos.y) / len;
}

/** How near the origin a segment comes. */
function nearest(ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  const t = len2 > 0 ? Math.min(Math.max(-(ax * dx + ay * dy) / len2, 0), 1) : 0;
  return hypot(ax + dx * t, ay + dy * t);
}

/** No shape: what an older state's list reads as (the scene reads it so too, src/scenes/level/model.ts). */
const NO_SHAPES: readonly WeaponShape[] = [];

/**
 * THE WAY OF A SHAPE BETWEEN TWO TICKS (the map's row O1506). The key of a copy's own under which it keeps,
 * for one tick, where each circle of the weapons' list that hit stood when the rule last read the list:
 * the shape's id, then its middle (WAY), one after another. Kept on the copy and nowhere else, so it is
 * state, saved and hashed with the copy, and gone with it; a copy that met no circle that hits keeps
 * nothing. Read and written at `weaponTouched` alone.
 */
const WAYS = 'ways';
/** What is kept of one circle, in this order. */
const WAY = ['id', 'x', 'y'] as const;
const NO_WAYS: readonly number[] = [];

/**
 * True for a shape of the list that is a rider weapon's hitbox on its tick (l.597, "a swept rider weapon
 * hitbox"): a carried weapon laid it, and the weapons say it hits.
 * WHICH SHAPE HITS is the weapons' word and no guess of this rule's: the contract's `shapeHits`
 * (src/sim/contract/shapes.ts; the lead's ruling of Dec 5, 2026, 4:39 AM MT, on the map's row O580) asks the
 * weapons' own door, WeaponsModule.shapeHits, and where no door is filled reads the shape's phase ("'live'
 * while it hits"). A picture (a pushed path, a jump's flash, a thread to a chosen body, a bird in flight
 * that hits nothing until it lands) is told from a box THERE; this rule keeps no list of names, no reading
 * of a width and none of a phase.
 * PICK (l.597, "a swept rider weapon hitbox"; l.594, "a rider or weapon touch pops it"): the slot stays
 * asked beside the door. A mutation line's shape (the contract's slot below every index of build.weapons)
 * is the mount's and no weapon's, and pops nothing though the weapons call it a box: the door answers
 * whether a shape HITS, and a line's area that acts on every body in it does (the weapons' builder's word,
 * Dec 5, 2026, 1:22 PM MT: "keep the slot test beside the door if a copy is popped by a weapon's box only").
 * To undo: drop the left side of the `&&`, and every line's area pops a copy.
 */
function hitbox(state: State, ctx: Ctx, sh: WeaponShape): boolean {
  return sh.slot >= 0 && shapeHits(state, ctx, sh);
}

/**
 * True when a weapon's shape that hits touches a circle (l.594, "a rider or weapon touch pops it"; l.597, "a
 * swept rider weapon hitbox touching that circle ... pops it immediately, even if the hit would not damage
 * the real carrier"; l.600, "Ride through or strike the outline before the step finishes").
 * The weapons' hitboxes are the contract's State.shapes (contract 3, W1: "one shape of a weapon as it stands
 * on this tick ... a swing, a field on the ground, a shot in flight"), written whole by the weapons at the
 * end of their step.
 * PICK (the map's row O580: the copy is no body a weapon aims at): the rule READS that list and writes
 * nothing to it, so "the copy does not absorb or deflect a weapon" (l.597) holds by itself; which shape of
 * it hits is asked at `hitbox` above. To undo: the one call of `weaponTouched` in `look`.
 * A field that the weapons call a box between its beats pops the copy on any tick ("even if the hit would
 * not damage the real carrier", l.597; the weapons' builder's pick too).
 * PICK (the enemies' step stands before the weapons', src/sim/contract/modules.ts, step 6 and step 7): the
 * list read on a tick is the one written on the tick before, so it is asked against where the copy stood
 * then, and the pop comes one tick after the touch. To undo: a call of the frame's after the weapons' step.
 * For a regular Hound the copy's rim can also meet a cone's straight edge, as in weapons/frame.inSector.
 * THE WAY A SHAPE WENT (the map's row O1506; l.597, "a SWEPT rider weapon hitbox touching that circle";
 * l.594, "Check the swept copy on each update"). Some weapons hit by the whole way their ball or shot went
 * in the tick and say to the list only the circle where it ended (the flails' ball: spiked_flail.ts,
 * `swing`, the hit is the capsule from the tick's start to its end, the shape "the ball where it is"; the
 * Rune Stones and the Rime Glaive the same). So a copy that lay between two places of the ball, touched by
 * neither, stood where a body would have been hit.
 * PICK (l.597, "swept"; contract 3, W1: the id is "the shape's own for its whole life, so the scene follows
 * a shot from tick to tick"): a circle that hit when the rule last read the list and hits now under the
 * same id is read as the capsule between its two middles, with the radius it has now, beside the circle
 * itself. The rule keeps no list of names and asks nothing of a weapon's own bag: every circle that hits
 * is read so, and one that stood still is its own circle again. A shape that did not hit on the tick
 * before (its tell, a bird in flight that hits nothing until it lands) has no way that hits; a shape of
 * another kind (a capsule, a sector, a ring, a box) is read as it stands, as before. A circle that follows
 * the knight (a smoke, a wave) is read so too and reaches past its two circles by the thin strip between
 * them. To undo: `WAYS` and the loop over `was`.
 */
function weaponTouched(state: State, ctx: Ctx, e: Enemy, h: Hazard, at: Vec, r: number): boolean {
  const was = Array.isArray(h.own[WAYS]) ? (h.own[WAYS] as number[]) : NO_WAYS;
  const now: number[] = [];
  let touched = false;
  for (const sh of state.shapes ?? NO_SHAPES) {
    if (!hitbox(state, ctx, sh)) continue;
    const s = sh.shape;
    if (shapeTouches(s, at, r)) touched = true;
    if (!touched && s.kind === 'sector' && e.form === 'regular' && rosterBody(ctx.data, e.body).name === GLAMOUR_FIGHT_HOUNDS.body) {
      // Test finite edges: widening the angle alone would also catch misses beyond the tip.
      const dx = s.x - at.x, dy = s.y - at.y;
      for (const angle of [s.dir - s.halfAngle, s.dir + s.halfAngle]) {
        const x = cos(angle), y = sin(angle);
        if (nearest(dx + x * s.rInner, dy + y * s.rInner, dx + x * s.rOuter, dy + y * s.rOuter) <= r) touched = true;
      }
    }
    if (s.kind !== 'circle') continue;
    now.push(sh.id, s.x, s.y);
    for (let i = 0; i < was.length && !touched; i += WAY.length) {
      if (was[i] === sh.id) touched = shapeTouches({ kind: 'capsule', x0: was[i + WAY.indexOf('x')]!, y0: was[i + WAY.indexOf('y')]!, x1: s.x, y1: s.y, r: s.r }, at, r);
    }
  }
  if (now.length > 0) h.own[WAYS] = now;
  else delete h.own[WAYS];
  return touched;
}

/** Drop a body's copy (l.598: "At pop, use, source death or exit, drop the outline and release its cap place immediately") and close its one chance. `how`: what ended it, for whoever counts them (l.532, "Track pop and safe-route failures separately"). */
function drop(state: State, e: Enemy, how: 'pop' | 'end' | 'used'): void {
  const note = noteOf(e);
  const h = copyOf(state, e);
  if (h) {
    h.own['out'] = how;
    h.phase = 'spent';
    delete h.own[WAYS];
  }
  note.st = STAGES.indexOf('over');
  note.left = 0;
}

/**
 * The copy pops (l.597: "a rider or weapon touch pops it"; "A landed rider-weapon hit on the real carrier
 * also pops its copy"): the word of it for the sound, then the drop. The lead's ruling of Dec 3, 2026,
 * 4:05 PM MT: an attackBeat 'strike' with the rule's name, the class 'none', the hazard -1, the carrier's
 * number and its data id, at the copy's place, "on the tick a false copy is popped and at no other end of
 * a copy (used, timed out: nothing)". The data keys the pop's cue so (src/data/sound-triggers.json, A062,
 * `*|Fae Glamour|strike`; game-plan/SOUND.md l.1617, "a false copy pops"; l.2532, "the false copy appears
 * in silence ...; its pop has a sound"). A pop is no strike by the contract's words (events.ts, "on the
 * tick the hazard goes live or the shot leaves"): it is sent so because the sound's key is so (the same
 * ruling).
 */
export function popGlamour(state: State, ctx: Ctx, e: Enemy): void {
  const h = copyOf(state, e);
  if (!h) return;
  ctx.emit({ type: 'attackBeat', id: e.id, hazard: -1, body: e.body, attack: GLAMOUR_RULE, class: 'none', beat: 'strike', pos: centre(h) });
  drop(state, e, 'pop');
}

/** The sides a copy may stand on: one to each hand of the body's movement (l.594). A count of sides, no number of the game. */
const SIDES = ['one', 'other'].length;

/**
 * Where a body's copy would first stand (l.594): "beside the carrier perpendicular to its recent movement,
 * on the side assigned at spawn ... If moving direction is zero, use the last facing".
 * PICK (the module gives each body a side at its birth, one of two, and the plan names neither): the side
 * the module wrote is a quarter turn the way the state's angle grows from the movement, the other side a
 * quarter turn back. To undo: the sign below.
 */
function beside(state: State, e: Enemy): Vec {
  const giant = isGiant(e);
  let dx = e.pos.x - e.prev.x;
  let dy = e.pos.y - e.prev.y;
  let len = hypot(dx, dy);
  if (len === 0) {
    // The last facing: the hand's keys; a giant's as its owner told it, else to the rider (GLAMOUR_GIANTS).
    dx = giant ? e.facing?.x ?? state.rider.pos.x - e.pos.x : keysOf(e).fx;
    dy = giant ? e.facing?.y ?? state.rider.pos.y - e.pos.y : keysOf(e).fy;
    len = hypot(dx, dy);
  }
  if (len === 0) {
    dx = 1;
    dy = 0;
    len = 1;
  }
  // The side: the module's word of the body's birth; a giant's by its number (GLAMOUR_GIANTS, the PICK).
  const side = giant ? (e.id % SIDES === 0 ? 1 : -1) : keysOf(e).side < 0 ? -1 : 1;
  const turn = CLOCKWISE * side;
  const off = copyOffset(e);
  return { x: (-dy / len) * turn * off, y: (dx / len) * turn * off };
}

/**
 * Look at one carrier once on this tick, before it thinks: what became of its copy since the last tick.
 *  - "If the first parent tell begins without a completed step, this body cannot attempt another copy"
 *    (l.594): a body seen in a card with no step behind it has had its chance, copy or none.
 *  - "A landed rider-weapon hit on the real carrier also pops its copy" (l.597).
 *    Field weapon hits pop in damage, after the rule's turn but before the picture. Keep the health
 *    comparison for changes outside that path, including the boss-owned giant.
 *  - "Until the step, translate the copy by the carrier's actual movement with that same fixed offset.
 *    Check the swept copy on each update: a rider or weapon touch pops it, and crossing a solid, another
 *    copy, the visible boundary or an active warning edge ends it harmlessly" (l.594). The rider's body is
 *    swept against the copy's own movement of the tick; a solid is asked along the copy's way as a body's
 *    is (Host.way). A weapon's touch is read from the weapons' own list (`weaponTouched`).
 *    PICK (the other three are read where the copy stands at the tick's end, not along its way: the frame
 *    has no swept test of a disk and a shape). To undo: `crowded` and `wholeInView` asked along the way.
 *  - During the step the copy stands locked (l.595, "lock the copy's current ground point"), and is read
 *    the same way: "If the copy pops ... or a new obstruction or route failure occurs while the step is
 *    running, end the step at the last legal foot point" (l.597).
 *  - A place the step reserved and no tell took is given back by the frame on the tick the step ended
 *    (l.597, "otherwise release the reserved place and reposition once free").
 */
function look(state: State, ctx: Ctx, host: Host, e: Enemy): void {
  const note = noteOf(e);
  const tick = state.clock.tick;
  if (note.seen === tick) return;
  note.seen = tick;
  const hpWas = note.hp;
  note.hp = e.hp;
  const busy = inCard(state, e);
  const stage = STAGES[note.st]!;
  if (stage === 'over') return;
  // Whether the body came nearer the rider since the last look (`start`: the wait for the copy's point).
  const far = hypot(e.pos.x - state.rider.pos.x, e.pos.y - state.rider.pos.y);
  note.came = far < note.far ? 1 : 0;
  note.far = far;
  if (stage === 'none') {
    if (busy) note.st = STAGES.indexOf('over');
    return;
  }
  const h = copyOf(state, e);
  if (!h || h.shape.kind !== 'circle') return drop(state, e, 'end');
  if (stage === 'copy' && busy) return drop(state, e, 'end');
  // "source death" (l.598): a regular leaves the list at its death and the frame spends its hazards; a
  // giant is its fight's to end, and may stand in the list with no health left.
  if (e.hp <= 0 && isGiant(e)) return drop(state, e, 'end');
  if (e.hp < hpWas) return popGlamour(state, ctx, e);
  const r = h.shape.r;
  const from = { x: h.shape.x, y: h.shape.y };
  const to = stage === 'copy' ? { x: e.pos.x + note.ox, y: e.pos.y + note.oy } : from;
  if (weaponTouched(state, ctx, e, h, from, r)) return popGlamour(state, ctx, e);
  const rider = state.rider;
  if (nearest(rider.prev.x - from.x, rider.prev.y - from.y, rider.pos.x - to.x, rider.pos.y - to.y) <= r + ctx.data.number('rider_body_radius_L')) return popGlamour(state, ctx, e);
  if (wayOf(state, host, { ...e, pos: from }, to.x - from.x, to.y - from.y) < 1) return drop(state, e, 'end');
  if (!onFloor(state, ctx, to, r) || !wholeInView(state, to, r) || crowded(state, to, r, h.id)) return drop(state, e, 'end');
  h.shape = { kind: 'circle', x: to.x, y: to.y, r };
}

/**
 * Once a tick, before any body thinks: look at every carrier, then show the copies that may begin.
 * "Once per life, a Gloam Hound, Will-o'-Wisp or Glamour Changeling can show a copy after arrival grace and
 * before its first authored attack ... Claim one `LandRule.FaeGlamourCap` place from the first visible
 * thread until the copy pops or is used; cap one in lessons, three at levels 4 to 10 ... First clean view
 * wins, ties by arrival" (l.594): the carriers are asked in the order they came on screen, each a body
 * that may start a tell (Host.mayStart: its grace over, on screen, held back by no lord) and has begun
 * none, and the first whose copy would stand on clean ground takes the free place. A body with no clean
 * ground asks again on the next tick.
 */
function tick(state: State, ctx: Ctx, host: Host): void {
  // The land first (ruleland.ts): on a level of another land nothing is asked of a body.
  if (!onRuleLand(state, ctx, GLAMOUR_CARRIERS)) return;
  // "At ... source death or exit, drop the outline and release its cap place immediately" (l.598): a body of
  // the enemies' leaves through the frame, which spends its hazards as it goes; a giant is the boss's to
  // take off, so a giant's copy (it carries `own.giant`) whose body is gone or no longer in the list is
  // dropped here.
  for (const h of state.hazards) {
    if (h.own['hand'] !== COPY || h.own['giant'] !== true || h.phase === 'spent') continue;
    const of = state.enemies.find((e) => e.id === h.ownerId);
    if (of !== undefined && !of.gone) continue;
    h.own['out'] = 'end';
    h.phase = 'spent';
  }
  const all = state.enemies.filter((e) => !e.gone && carriesHere(state, ctx, e));
  if (all.length === 0) return;
  // A giant is offered a copy only where the module answers the seam (GLAMOUR_GIANTS, the PICK).
  const seam = ctx.modules.enemies.landRuleStart !== undefined;
  all.sort((a, b) => a.onScreenTick - b.onScreenTick || a.id - b.id);
  // "When a regular or an elite freezes, its body and all its clocks stop" (BALANCE-build.md l.94, LR80):
  // the outline's threading in is a clock of the body (the PICK, `held`), and stands on a tick the body is
  // held.
  for (const e of all) {
    if (!held(state, e)) continue;
    const h = copyOf(state, e);
    if (h && !formed(state, h)) h.own['formedAt'] = (h.own['formedAt'] as number) + 1;
  }
  for (const e of all) look(state, ctx, host, e);
  const own = ruleCap(state, ctx, 'LandRule.FaeGlamourCap');
  const cap = inLesson(state) ? Math.min(lessonCap(), own) : own;
  const m = glamourMeasures();
  for (const e of all) {
    if (ruleInPlay(state, GLAMOUR_RULE) >= cap) return;
    const note = noteOf(e);
    // A held body shows nothing new (LR80, the PICK, `held`): it asks again on the first tick it is free.
    if (STAGES[note.st] !== 'none' || inCard(state, e) || held(state, e)) continue;
    if (isGiant(e) ? !seam || e.hp <= 0 || !(host.graceOver?.(e) ?? true) || !inView(state, e.pos, e.radius) : !host.mayStart(e)) continue;
    const off = beside(state, e);
    const at = { x: e.pos.x + off.x, y: e.pos.y + off.y };
    // "Do not create it on the rider, a solid, another copy or an existing danger edge" (l.594): the solids
    // are asked along the body's own way to the point, as its step would go.
    if (!clean(state, ctx, at, e.radius, -1) || wayOf(state, host, e, off.x, off.y) < 1) continue;
    const never = Number.MAX_SAFE_INTEGER;
    // "Copy has no danger mark or ground shadow" (l.595): a mark that hurts nothing, never live.
    note.hz = addHazard(state, {
      ownerId: e.id, owner: 'enemies', attack: GLAMOUR_RULE, class: NEUTRAL_CLASS, phase: 'tell',
      shape: { kind: 'circle', x: at.x, y: at.y, r: e.radius }, liveAt: never, endAt: never, once: false, raw: 0,
      effect: 'none', tellAt: state.clock.tick, card: CARD,
      own: { hand: COPY, rule: GLAMOUR_RULE, effect: 'none', formedAt: state.clock.tick + ctx.ticks(m.appear), ...(isGiant(e) ? { giant: true } : {}) },
    }).id;
    note.st = STAGES.indexOf('copy');
    note.ox = off.x;
    note.oy = off.y;
  }
}

/** The hand's answer for its card with the body's feet set on a point (l.595); the feet are put back. */
function readyAt(e: Enemy, at: Vec, ready: () => readonly Laid[] | null): readonly Laid[] | null {
  const feet = e.pos;
  e.pos = { x: at.x, y: at.y };
  try {
    return ready();
  } finally {
    e.pos = feet;
  }
}

/**
 * The copy's point, where the card may not begin, is only too far, and the body's straight walk to the
 * rider brings it into the card's range (`start`, the PICK's first asking). The point stands at a fixed
 * offset of the feet (`look`): with the feet `t` from the rider on their line to him, it stands
 * hypot(t + along, across) from him, `along` and `across` the offset's shares along that line and across
 * it; `t` goes from where the feet stand down to body against body.
 */
function reaches(state: State, ctx: Ctx, e: Enemy, at: Vec, ready: () => readonly Laid[] | null): boolean {
  const rider = state.rider.pos;
  const feet = hypot(e.pos.x - rider.x, e.pos.y - rider.y);
  const point = hypot(at.x - rider.x, at.y - rider.y);
  if (feet === 0 || point <= feet) return false;
  const ux = (e.pos.x - rider.x) / feet;
  const uy = (e.pos.y - rider.y) / feet;
  const along = (at.x - e.pos.x) * ux + (at.y - e.pos.y) * uy;
  const across = (at.y - e.pos.y) * ux - (at.x - e.pos.x) * uy;
  const pressed = Math.min(feet, e.radius + ctx.data.number('rider_body_radius_L'));
  const nearest = hypot(Math.min(Math.max(-along, pressed), feet) + along, across);
  const reach = Math.max(feet, nearest);
  if (reach >= point) return false;
  const k = reach / point;
  return readyAt(e, { x: rider.x + (at.x - rider.x) * k, y: rider.y + (at.y - rider.y) * k }, ready) !== null;
}

/**
 * A carrier's card is ready to make its attempt but for where its feet are (the hand asks before its own
 * tests of the feet and before the land's place). True: a step began (a place is the body's), or the rule
 * waits for its point (no place taken); the hand starts nothing on this tick. False: the hand goes on to
 * its plain tests and its plain start.
 * `ready`: the hand's own tests of the card where the body stands (its range, its aim, its lane), and the
 * shapes it would lay from there; null when the card may not begin there. It changes nothing. The rule asks
 * it with the body's feet on the copy's point (l.595: "test the fully formed copy's position first, rather
 * than requiring the original feet to be in range. Check that point against parent range, aim, terrain,
 * visibility and escape, and verify a clear swept approach for the body"): the range and the aim are the
 * hand's, the terrain and the view are asked of the point, the approach of the body's way to it (Host.way),
 * the escape with the land's place (Host.place asks Keep a way out of the shapes laid from the point).
 * "If its position fails against the rest of the tests or the copy is not fully formed, end the copy and
 * try the plain parent attack independently. Otherwise reserve the ordinary attack place and lock the copy's
 * current ground point for a separate `GlamourStep` 0.22 s" (l.595).
 * PICK (l.595, "When the current card is ready to make an attempt", does not say what a card is whose
 * range holds neither the copy's point nor the feet): no attempt is ready there and the copy stays, "then
 * matches the carrier's approach gait" (l.595); the copy ends for a point that fails only where the card
 * may begin from the feet. To undo: drop the copy on every null from the point.
 * The lead's ruling of Dec 4, 2026, 6:12 AM MT (O1029; l.595, "rather than requiring the original feet to
 * be in range"; LEAD-RULINGS.md l.81, "Fae Glamour must cost a rider who ignores it"): "While a fully formed
 * copy stands, the card's range is asked of the copy's point and not of the boots. A carrier whose point is
 * still too far goes on approaching with its copy though its boots are in range ..., then steps, and gives
 * its whole tell from there. The copy ends and the plain attack is tried from the boots (l.595 "end the copy
 * and try the plain parent attack independently") where the point fails by aim, terrain, view, the way out
 * or the swept path; where it lies nearer than the card's least range; and where approaching does not bring
 * it into range: a carrier that can come no nearer never holds its card for the copy." So where the card
 * may begin from the feet and not from the point, the rule waits (true, no place taken: LandRule.start, "the
 * rule waits ...; no card begins on this tick and the body moves as ever") while all of `reaches` holds,
 * and ends the copy where any of it fails.
 * PICK (the ruling: "How that last case is told is the land rules' agent's marked pick"; l.595 gives the
 * rule the hand's one answer, card or no card, and no reason for a no): three askings tell it, in `reaches`.
 *  1. The point is too far and nothing else: it stands farther from the rider than the feet, and the card
 *     may begin from the same bearing of the rider at a distance the point comes to on the body's straight
 *     walk to him (the feet's own distance, or the nearest the point comes with the body pressed to the
 *     knight, whichever is farther). A no there is the aim's, or a point no walk brings in (pressed to the
 *     knight): the copy ends.
 *  2. The body came nearer the rider over the last tick (`look`, Note.came). A carrier at a solid, a rooted
 *     or a held one, one whose hand walks another way, one the rider outruns: it comes no nearer, and the
 *     copy ends at the first asking after the tick that brought it none. A carrier that stood there already
 *     when its card came due is not held one tick.
 *  3. The copy is whole and the body's straight way to it is free, as for the step itself (l.595).
 * To undo: `if (ready() !== null) drop(state, e, 'end'); return false;` alone in the branch, as it was
 * through rev 21 (the plain attack from the feet on the first tick they are in range).
 * "If a slot or `StartGap` is the only thing missing, keep approaching with the copy and try again
 * normally" (l.595): a place refused for want of a slot or by the gap keeps the copy and the hand goes on
 * to its plain start, which asks the same place and is refused as well; the body walks on with its copy.
 * A place refused by the way out is the point failing "against the rest of the tests" ("escape", l.595):
 * the copy ends, with no pop and no step, and the plain card is the body's to try from its feet. What
 * refused the place is read from the frame's own order, with no new word of the host: Host.place asks for
 * the shapes "only when a place is the body's to take" and asks Keep a way out of them last, so a refusal
 * after the shapes were asked for is the way out's, and one before it is a slot's, the gap's or a hold's.
 * PICK (l.595, "end the copy and try the plain parent attack independently", gives no time; l.39, "delay
 * the later attack"): the frame holds a start it refused for want of a way out and asks the way out again
 * no sooner than one step of its probe later, so the plain card asks from the feet at that asking and not
 * on the tick the copy ended. To undo: keep the copy on every refusal (`return false` alone below), as it
 * was until rev 12; the copy's point was then asked first at every asking and the plain card never.
 */
function start(state: State, ctx: Ctx, host: Host, e: Enemy, ready: () => readonly Laid[] | null): boolean {
  if (!onRuleLand(state, ctx, GLAMOUR_CARRIERS) || !carriesHere(state, ctx, e)) return false;
  look(state, ctx, host, e);
  const note = noteOf(e);
  if (STAGES[note.st] !== 'copy') return false;
  const h = copyOf(state, e);
  if (!h) return false;
  const at = centre(h);
  let laid: readonly Laid[] | null = null;
  // The terrain and the view of the point were asked on this tick already, before any body thought (`look`:
  // a copy off the floor, out of view, on another copy or on a warning has ended).
  const whole = formed(state, h) && wayOf(state, host, e, at.x - e.pos.x, at.y - e.pos.y) >= 1;
  if (whole) laid = readyAt(e, at, ready);
  if (laid === null) {
    // Neither the point nor the feet: no attempt is ready, the copy stays.
    if (ready() === null) return false;
    // The feet and not the point: the rule waits while the body's approach brings the point in (true with
    // no place taken); else the copy ends and the card is the feet's.
    if (whole && note.came === 1 && reaches(state, ctx, e, at, ready)) return true;
    drop(state, e, 'end');
    return false;
  }
  const shapes = laid;
  if (isGiant(e)) {
    // A giant takes no place of the land (GLAMOUR_GIANTS, the PICK): the way out alone, and a refusal is
    // the point failing by "escape" (l.595): the copy ends and the card is the boss's from the feet.
    if (!hasRoom(host, null, shapes)) {
      drop(state, e, 'end');
      return false;
    }
  } else {
    let asked = false;
    const taken = takePlace(host, e, () => {
      asked = true;
      return shapes;
    });
    if (!taken) {
      if (asked) drop(state, e, 'end');
      return false;
    }
  }
  note.st = STAGES.indexOf('step');
  note.left = Math.max(1, ctx.ticks(glamourMeasures().step));
  // The step's word for the sound (contract 3, V2, events.ts, ENEMY_BEATS 'copyStep'; SOUND.md l.575, L078,
  // "the Fae Glamour copy takes its step and has not been popped"; l.1934 names the three carriers; the
  // lead's ruling of Dec 3, 2026, 4:05 PM MT: "id the carrier's number, body its data id").
  // PICK (l.575 names the step and no key of it; l.596 gives it three, P1 to P3): on the tick the step
  // begins, P1, once; the copy stands then, looked at on this tick. To undo: send it from `step` at 'used'.
  ctx.emit({ type: 'enemyBeat', id: e.id, body: e.body, beat: 'copyStep' });
  // P1 (l.596, "plants the real leading foot and turns its full body toward the copy"): the body stands
  // this tick, turned to the copy; its walk is the next `GlamourStep` of ticks.
  face(e, at);
  e.vel = { x: 0, y: 0 };
  return true;
}

/** Move the body along a straight way as far as it may go, and say the share it went: the host's step, or for a giant the contract's clip (GLAMOUR_GIANTS). */
function stride(state: State, host: Host, e: Enemy, dx: number, dy: number): number {
  if (!isGiant(e)) return host.step(e, dx, dy);
  const share = giantWay(state, e, dx, dy);
  e.pos = { x: e.pos.x + dx * share, y: e.pos.y + dy * share };
  return share;
}

/**
 * The top of a carrier's thought. True while the step runs: the rule moved the body and the hand does
 * nothing on this tick. False: the hand thinks as ever; on the tick the step lands that is the parent's
 * own start from the new feet (l.596: "If arrival passes the retest, pop the copy at P3 and immediately run
 * the full parent Wind-up from that actual origin, locking the true shape and aim once. The step adds time;
 * it never replaces any warning key or time"; l.595: "Retest the real tell at arrival, using current rider
 * position and aim rules before the true tell locks": the hand's own tests of its card).
 * The step is a straight walk to the copy's locked point in `GlamourStep`, under the solids' rule
 * (Host.step; l.596, "Do not teleport, phase through solids, or move the rider"), the body turned to the
 * copy since the step began (l.596, "turns its full body toward the copy"); the touch is taken away by the frame on every tick
 * the rule answers true (l.597, "During the step the real carrier stays hittable, but causes no body
 * touch").
 * "Freeze pauses a regular or elite's step at its current pose and progress" (l.597): a stunned body does
 * not think, so nothing moves and nothing is counted. "Root stops the carrier's travel, or a new
 * obstruction or route failure occurs while the step is running, end the step at the last legal foot point.
 * Try the plain attack from there with its full warning if legal" (l.597): the copy is dropped and the hand
 * thinks on this tick, the reserved place still the body's. "On a same-tick pop and arrival, pop wins"
 * (l.597): the copy is looked at before the body moves.
 */
function step(state: State, ctx: Ctx, host: Host, e: Enemy): boolean {
  if (!onRuleLand(state, ctx, GLAMOUR_CARRIERS) || !carriesHere(state, ctx, e)) return false;
  look(state, ctx, host, e);
  const note = noteOf(e);
  if (STAGES[note.st] !== 'step') return false;
  const h = copyOf(state, e);
  if (!h || rooted(state, e)) {
    drop(state, e, 'end');
    return false;
  }
  const at = centre(h);
  const dx = (at.x - e.pos.x) / note.left;
  const dy = (at.y - e.pos.y) / note.left;
  if (stride(state, host, e, dx, dy) < 1) {
    e.vel = { x: 0, y: 0 };
    drop(state, e, 'end');
    return false;
  }
  note.left -= 1;
  if (note.left > 0) {
    e.vel = { x: dx * ctx.data.stepHz, y: dy * ctx.data.stepHz };
    return true;
  }
  e.vel = { x: 0, y: 0 };
  drop(state, e, 'used');
  return false;
}

/**
 * The rule as the module's list holds it (rules.ts): its name, and the three calls it answers.
 * `keep`: "No second copy for the same source, including after a straggler re-entry or boss withdrawal"
 * (l.598). An elite withdrawn at a boss's warning returns as a new body (ENEMIES-bosses.md l.71), so the
 * rule's note of its one copy rides with it by the frame's word (frame.ts, LandRule.keep): a body whose
 * chance is over returns with it over. One whose copy stood when it left returns with a note of a copy that
 * is spent (the frame spends a withdrawn body's hazards), and the first look at it closes its chance
 * (`look`: no copy stands). The note names no body: its `hz` is the copy's hazard, the old body's.
 */
export const glamour: LandRule = { rule: GLAMOUR_RULE, keep: KEY, tick, step, start };
