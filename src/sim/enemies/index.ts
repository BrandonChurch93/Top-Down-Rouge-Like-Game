// S4, the enemies (work/PHASE-1-MAP.md, 3.1): the regular bodies of a level, their elite forms and the named
// elite; the motion classes; each attack card as a state machine whose tell, strike and recovery last the
// card's times in ticks; strikes made into hazards; contact; the arrival grace; spawn, damage, kill, remove,
// the far removal and the clean-up. It imports the contract, the data and nothing of another module.
//
// Phase 2: the module's own code plays the cards of three behaviours (a Swarmer's, a Pack Flanker's, a Heavy
// Shieldbearer's: bodies.ts, OWN_ROLES). Every other body's cards are a hand's (./hands.ts, on the frame
// ./frame.ts): the module keeps such a body (its place, its motion between attacks, the push, the guard, the
// freeze, the stun, the leaving) and lends the hand a Host, whose every call is a rule of this file.
import { atan2, cos, hypot, powInt, sin } from '../../core/math';
import { GATE_PASSER, addEnemy, addHazard, clearedBeforeOf, crossingAt, enemyById, firstHit, fliersSolids, hitGuarded, hitKindTold, hudOverGround, insideBounds, lessonOf, moveRound, noteDeparture, pausedAt, promisedBodies, ringGapAt, sentTo, sharedStatus, solidGap, solidNormal, solidsOf, stopsGround, waveDamageMult, wayForward, wholeOf } from '../contract/index';
import type { AnyShape, BoxShape, Ctx, DamageClass, DataId, EnemiesModule, Enemy, EnemyHit, EnemyHitResult, Hazard, LaidShape, LandRuleEnd, LandRuleStart, RemoveHow, Solid, SpawnRequest, State, ToldBlow, Vec } from '../contract/index';
import type { SettingName } from '../../data/index';
import { GAITS, bodyDef, gaitSpeed, recoveryPushOf } from './bodies';
import { burrower, underground } from './burrower';
import { clipShare } from './clip';
import type { BodyDef, CardDef } from './bodies';
import { crowSweep } from './crow';
import { bagOf as eliteBagOf, cardsOfElite, elites } from './elites/index';
import type { EliteBag } from './elites/index';
import { flier, landed } from './flier';
import { glamourStage } from './glamour';
import { shotsCleared, shotsEnded, shotsNoted, shotsOver, teachesPool } from './skirmisher';
import { blastsCleared } from './sapper';
import { broodsCleared } from './splitter';
import type { Gait, Hand, Host, Laid, RuleEnd, SmallChild } from './frame';
import { cardBox, insideRing, ringWall, rooted, strikeClass } from './hand';
import { HANDS, handOf } from './hands';
import { arenaOver, carriesSnags, cinderFall, claimBile, effectsCleared, leaveBile, leaveSnag, restSite, snagsWhereShotsEnd } from './landrule';
import { anyRuleAims, anyRuleEnds, anyRuleStarts, rulesAim, rulesCalled, rulesDied, rulesEnded, rulesKeep, rulesMarch, rulesSpent, rulesStart, rulesStep, rulesTakeUp, rulesTick } from './rules';
import { SHOVE_CARD, SWITCHES, weaponSide, hookCap, planNumber, routeProbeStepS, shoveCap, startGapS, warningBudget } from './plan';
import { escapes, escaping, gatePass, gateRunner, passesGates } from './plunderer';
import { classOrNone, has, markTougher, marked, num, tougher } from './reads';
import { feel, stepRound } from './near';
import { oneWeight, openPack, packMoved, packStep, weightOf } from './pack';
import type { Pack } from './pack';
import { keptOut, onPost, outward, postOf, roundShare, wayPast } from './post';
import type { Post, Round } from './post';
import { holdSummon, inSummonGrace, isSummon } from './summoner';

export { CARD_READS, bodyDef, bodyId, cardDef, gaitSpeed, measure } from './bodies';
export { SWITCHES, hookCap, planNumber, startGapS, warningBudget } from './plan';

/** The machine of one body, kept in enemy.ai. Every field is a number or a word: plain data. */
interface Ai {
  /** Where the attack machine stands. */
  st: 'move' | 'tell' | 'strike' | 'recover';
  /** The tick the present tell, strike or recovery ends. */
  until: number;
  /** The tick each card's cooldown ends, by the card's place in the body's list. */
  cds: number[];
  /** The card in progress and which cut of a pair (0 or 1). */
  card: number;
  cut: number;
  /** The locked bearing of the attack in progress. */
  dx: number;
  dy: number;
  /** The locked origin of a lane under way: the feet where its hazard was laid. */
  ox: number;
  oy: number;
  /** The way the body faces (the guard reads it). */
  fx: number;
  fy: number;
  /**
   * A facing another hand told on the body (Enemy.facing, E4), as this module last read it there
   * (toldNoted): while both stand, the body carries that facing and this module writes none of its own.
   * Both absent on a body no other hand told, which is every body but a boss's helper in its entry today.
   */
  toldX?: number;
  toldY?: number;
  /** The Pack Flanker's side, 1 or -1. */
  side: number;
  /** The slot of the request. */
  slot: number;
  /** The tick it was first found far behind; -1 when it is not. */
  far: number;
  /** The hazard of the attack in progress; -1 when none. */
  hz: number;
  /** 1 from a pair's first rush that a solid or a root stopped short until its recovery ends; absent on any other. */
  cutShort?: number;
  /**
   * The last tick a land rule's step carried the body (LandRule.step): through it the place stays its own, and
   * no other body of its behaviour takes a place (takePlace, the step's reservation). Absent on a body that
   * is in no step: the note goes on the tick the step is over.
   */
  ruleStep?: number;
  /**
   * The ticks a Freeze or a stun held the body inside its arrival grace, and the Enemy.onScreenTick they are
   * of (standStill): the grace ends that many ticks later. Absent on a body never held in its grace; a grace
   * that counts anew (onScreenTick set again) has none of them.
   */
  graceHeld?: number;
  graceOf?: number;
  /** A rally: the tick its link ends, the body that linked it, and whether its next Graze strike is raised. */
  rallyUntil: number;
  rallyBy: number;
  rallyHit: number;
  /** A rally whose card caps the push: the most of a push the body takes while the link lasts; absent on any other. */
  rallyPush?: number;
  /** The way the body's picture faces, 1 to the right or -1 to the left: the sign of the last bearing that had one. */
  face?: number;
  /** 1 for an event body that keeps the heading it was given (a stampede). */
  lane: number;
  /** A ground stampede's body on a level with walls: the L left of its crossing (runLane); absent on any other. */
  laneLeft?: number;
  /** 1 while the crowd holds the body (the separation pushed it at the cap's full rate on the last tick). */
  wait: number;
  /** 1 for a body of a ring: it stays out of the ring's open gap, whose bearing from the rider is gx, gy. */
  gap: number;
  gx: number;
  gy: number;
  /** 1 on a ring's body that stood held inside the ring's open lane, until it is out of it (holdGap); absent on any other. */
  thaw?: number;
  /** The ticks left of each card's cooldown when an elite withdrew; given back to the body that returns. */
  left: number[];
  /** The turn, 1 or -1, a ground body keeps round a solid that stands in its way; 0 while its way is clear. */
  round: number;
  /** The id of that solid; -1 while the way is clear. */
  roundOf: number;
  /** A child of a body (Host.spawnChild): the id of its parent, or of the brood it rose in; absent on any other. */
  parent?: number;
  /** 1 for a Small Child (ENEMIES-behaviours.md l.343): it walks, whatever its body's gait, and pays nothing. */
  small?: number;
  /** The tick the body took its place of the land's WarningBudget; absent while it holds none. */
  place?: number;
  /** 1 while that place stands outside the count (an unmarked strike with the switch off). */
  off?: number;
  /** Its claim on the next free place: the tick it was last refused one, and the first tick of that run. */
  ask?: number;
  since?: number;
  /** The tick it last took a place: StartGap is measured from it. */
  began?: number;
  /**
   * Keep a way out: a start of the body's is held for want of one. `way` is the tick it last asked for its
   * place (the start is given up on the first tick it asks no more), `wayNext` the first tick the way out is
   * asked again. Both absent while no start is held.
   */
  way?: number;
  wayNext?: number;
}

const aiOf = (e: Enemy): Ai => e.ai as unknown as Ai;

/**
 * A FACING ANOTHER HAND TOLD ON A BODY OF THIS MODULE (the keeper's row O3479; Enemy.facing, E4: "its owner
 * writes it"). This module writes each body's facing from its own keys at the end of its move and changes
 * the keys nowhere else between two moves, so at the top of a move a facing that is not the keys' was
 * written by another hand since (a boss on its helper at its entry: src/sim/boss/warlord-la2.ts, `called`).
 * It is noted in the body's bag, and the move leaves it alone until that hand takes it away or tells
 * another. The note, and not the comparison alone, carries it on: a body's keys may come to hold the very
 * way it was told, and the told way would be lost on that tick.
 * PICK (the lead's, kp103 (3) of Dec 12, 2026, 9:05 PM MT, on game-plan/boss-cards/LA2-blackwood-weald.md
 * l.124, "Face each away from an occupied path at entry", which names no length and no writer): "a body in
 * its entry keeps the facing its entry gave it until the entry ends, and the writer of each steps facing
 * leaves it alone". To undo: the one condition at the facing's write in `move`.
 * PICK (the same line says nothing of where the body walks): a told facing steers nothing. The keys, the
 * walk, the cards and the side of the picture's word (`face`) go on by the body's own thought; the guard
 * alone reads the told way (damage), for ENEMIES-behaviours.md l.163 centres it "on its facing".
 * PICK (no line speaks of a take-up from the store inside an entry): the told facing goes with the bag, as
 * `resumed` lays every body anew. To undo: copy the two keys and leave the facing there.
 * Called at the top of the move, before any rule or hand of this module thinks.
 */
function toldNoted(e: Enemy): void {
  const ai = aiOf(e);
  const told = e.facing;
  if (told !== undefined) {
    if (ai.toldX !== undefined && told.x === ai.toldX && told.y === ai.toldY) return;
    if (told.x !== ai.fx || told.y !== ai.fy) {
      ai.toldX = told.x;
      ai.toldY = told.y;
      return;
    }
  }
  if (ai.toldX !== undefined) {
    delete ai.toldX;
    delete ai.toldY;
  }
}

/** The setting that holds each class's damage in land 1, level 1. */
const CLASS_SETTING = { Graze: 'graze', Hit: 'hit', Heavy: 'heavy', Crushing: 'crushing' } as const;

/** The span of the separation grid's key: a count of cells no field reaches, no number of the game. */
const GRID_SPAN = powInt(2, 20);

function dist(a: Vec, b: Vec): number {
  return hypot(a.x - b.x, a.y - b.y);
}

/** How far a body's box lies past the edge of the view (0 or less: some of it is inside the view). */
export function pastEdge(state: State, pos: Vec, radius: number): number {
  const dx = Math.abs(pos.x - state.view.x) - state.view.w / 2 - radius;
  const dy = Math.abs(pos.y - state.view.y) - state.view.h / 2 - radius;
  return Math.max(dx, dy);
}

/** Logically on screen (BALANCE-feel.md l.404): not the whole of its box lies outside the camera rectangle. */
export function onScreen(state: State, e: Enemy): boolean {
  return pastEdge(state, e.pos, e.radius) < 0;
}

/**
 * Under the HUD (ENEMIES-behaviours.md l.37: "Attack attempts blocked by walls, obscured by UI, or denied
 * room do not enter wind-up."): some of the body's box lies under the top HUD strip, which lies over the top
 * of the rectangle shown (work/CAMERA.md: base.hudTop is its height at 1.00x, so times the zoom on the
 * ground; up is the lesser y), or under a part of the HUD that lies over the field (R82: the contract's
 * hudOverGround hands the rectangles on the ground now; every member is taken and no name read). A window
 * with no strip and no such part holds nothing over a body.
 * PICK (ENEMIES-behaviours.md l.37 gives "obscured" no measure): any part of the box under the strip's lower
 * line or inside a rectangle (a box that only touches one is not under it), the box that `onScreen` reads;
 * the manager's BUILD-44, 3 orders the guard, the crowd's first.
 */
export function underHud(state: State, pos: Vec, radius: number): boolean {
  const v = state.view;
  const strip = v.base.hudTop * v.zoom;
  if (strip > 0 && pos.y - radius < v.y - v.h / 2 + strip) return true;
  for (const p of hudOverGround(state)) {
    if (pos.x + radius > p.x && pos.x - radius < p.x + p.w && pos.y + radius > p.y && pos.y - radius < p.y + p.h) return true;
  }
  return false;
}

/**
 * The HUD's guard for a hand's card (`Host.place` of a body that holds no place yet; `Host.clear` of one that
 * holds its own): no part of the body's box under the HUD, or nothing that hurts to lay (the shapes are
 * asked for under the HUD alone).
 */
function hudLets(state: State, e: Enemy, laid: () => readonly Laid[]): boolean {
  return !underHud(state, e.pos, e.radius) || laid().length === 0;
}

/** True while the body is attacking: a tell, a strike or a recovery is in progress. */
export function attacking(e: Enemy): boolean {
  return aiOf(e).st !== 'move';
}

/**
 * True from the end of the arrival grace (BALANCE-feel.md l.399): it counts from the first tick on screen.
 * The grace is a clock of the body (it "starts on first visible entry", ENEMIES-behaviours.md l.29) and
 * stands with it in a Freeze: "When a regular or an elite freezes, its body and all its clocks stop ... At
 * the thaw the body, clocks and marks resume from the same point" (BALANCE-build.md l.94, LR80; the manager's
 * BUILD-57, point 10 (c), Dec 4, 2026: "the plan's letter is against the pick"). The ticks it stood are
 * counted in the body's own bag (standStill); Enemy.onScreenTick stays the tick the body first came on
 * screen, as the contract has it.
 */
function graceOver(state: State, ctx: Ctx, e: Enemy): boolean {
  if (e.onScreenTick < 0) return false;
  const ai = aiOf(e);
  const held = ai.graceOf === e.onScreenTick ? ai.graceHeld ?? 0 : 0;
  return state.clock.tick >= e.onScreenTick + ctx.ticks(ctx.data.number('arrival_grace_s')) + held;
}

/**
 * Contract 3, E7 (c) (ENEMIES-bosses.md l.502; ENEMIES-lords.md l.56): true while a boss or a lord holds the
 * body back from a new tell (`Enemy.holdAttackUntil`); a card under way goes on.
 */
function heldBack(state: State, e: Enemy): boolean {
  return e.holdAttackUntil !== undefined && state.clock.tick < e.holdAttackUntil;
}

/**
 * Contract 3, E3 (ENEMIES-behaviours.md l.436, l.443, l.444, l.462): where the body is, for the scene and
 * for whoever moves it, written once a tick after every body has thought. 'under' while a Burrower is under
 * the soil; 'air' for a body that flies, but for a Flier from the tick its feet touch to its recovery's
 * end; nothing, which reads as the ground, for every other.
 */
function setPose(state: State, ctx: Ctx, e: Enemy, def: BodyDef, hand: Hand | undefined): void {
  const was = e.pose;
  if (hand === burrower && underground(e)) e.pose = 'under';
  else if (def.flies && !(hand === flier && landed(state, e))) e.pose = 'air';
  else delete e.pose;
  // Contract 3, V2 (SOUND.md, E032: the loop of a body under the ground starts and ends with these two).
  if (e.pose === 'under' && was !== 'under') ctx.emit({ type: 'enemyBeat', id: e.id, body: e.body, beat: 'under' });
  if (was === 'under' && e.pose !== 'under') ctx.emit({ type: 'enemyBeat', id: e.id, body: e.body, beat: 'surface' });
}

/**
 * Where a hazard's strike lands.
 * PICK (src/sim/contract/events.ts l.125, "`pos` at 'strike' is where the strike lands, not where the body
 * stands": no point of a shape is named): the middle of its shape, a lane's half way, a sector's middle
 * bearing at its middle radius, a circle's or a ring's centre. To undo: this one function.
 */
function landsAt(h: Hazard): Vec {
  // Where the shape is: the whole shape's own middle, a hole filled (contract 3, wholeOf).
  // NAMED, row O1850: FILLED. Why: this is a place for the sound of a strike and nothing a player stands
  // on; a hole moves no middle, as the contract's own readers have it (clip.ts, hits.ts) and the boss's
  // beat (src/sim/boss/beats.ts).
  const s = wholeOf(h.shape);
  if (s.kind === 'capsule') return { x: (s.x0 + s.x1) / 2, y: (s.y0 + s.y1) / 2 };
  if (s.kind === 'sector') {
    const mid = (s.rInner + s.rOuter) / 2;
    return { x: s.x + cos(s.dir) * mid + 0, y: s.y + sin(s.dir) * mid + 0 };
  }
  return { x: s.x, y: s.y };
}

/**
 * Contract 3, V1 (ENEMIES-behaviours.md l.81; SOUND.md, section 6): the beat of an attack on the tick its
 * stage begins: 'tell' with the tick the strike goes live, 'strike', 'recovery'. The hazard is the one of the
 * attack under way (-1 on a beat that lays none); the class is that hazard's, 'none' for a mark that hurts
 * nothing, and the card's own where no hazard is laid yet. At a strike `pos` is where the strike lands.
 * PICK (src/sim/contract/events.ts l.121, "one beat of an attack, one event a hazard"; a card of several
 * hazards in one stage, a volley or a pair of cuts, is one attack whose stage begins once): one event a
 * stage, with the first hazard of the attack. To undo: send one for each hazard where a hand lays them.
 */
function sendBeat(state: State, ctx: Ctx, e: Enemy, stage: 'tell' | 'strike' | 'recover', heading: string, own: CardDef | undefined, until: number): void {
  const h = hazardOf(state, aiOf(e));
  // A hazard with an effect never hurts (contract H4, H5), a 'solid' among them (3B: "It never hurts and never
  // slows"): the beat of an attack that lays one carries the class 'none'.
  const neutral = h !== undefined && (h.effect !== undefined || h.own['effect'] === 'none');
  const cls: DamageClass | 'none' = neutral ? 'none' : h ? h.class : own ? own.class : classOrNone(heading);
  const pos = stage === 'strike' && h ? landsAt(h) : { x: e.pos.x, y: e.pos.y };
  const beat = stage === 'recover' ? 'recovery' : stage;
  ctx.emit({
    type: 'attackBeat', id: e.id, hazard: h ? h.id : -1, body: e.body, attack: heading.split(',')[0]!.trim(), class: cls, beat, pos,
    ...(stage === 'tell' ? { liveAt: until } : {}),
  });
}

/**
 * Contract 3, E15 (kit/REQUESTS.md, R7; ENEMIES-behaviours.md l.81, "The wind-up is the warning"): what the
 * body's attack card does now, copied once a tick after every body has thought, from the tell's first tick:
 * the stage, the tick it began, the tick it ends (the shifted one for a held body), the card and the locked
 * bearing. Absent while the body moves. A card that lays no mark in its tell is drawn by this alone.
 * The second hand writes its own bodies' (a hand with no `card`).
 * PICK (src/sim/contract/types.ts l.781 to l.785, H8: "an enemy card's own code. The form of the code is the
 * data's to name"; the data keys an enemy's card by its heading and names no shorter code): `card` is the
 * card's heading, as views.enemyAttacks and views.behaviourAttacks are keyed, and the hazard of the attack
 * under way carries the same word in Hazard.card. To undo: one line here.
 */
function setAct(state: State, ctx: Ctx, e: Enemy, def: BodyDef, hand: Hand | undefined): void {
  if (hand && !hand.card) return;
  const ai = aiOf(e);
  if (ai.st === 'move') {
    delete e.act;
    return;
  }
  const own = hand ? undefined : def.cards[ai.card]!;
  const card = hand?.card ? hand.card(ctx, e) : own!.heading;
  const was = e.act;
  const began = !(was && was.state === ai.st && was.card === card);
  const since = began ? state.clock.tick : was.since;
  // A hand that locks no bearing (a Rally) leaves the keys at nought: the way the body faces then. The sum
  // with nought makes a plain zero of either zero.
  const locked = ai.dx !== 0 || ai.dy !== 0;
  e.act = { state: ai.st, since, until: ai.until, card, dir: { x: (locked ? ai.dx : ai.fx) + 0, y: (locked ? ai.dy : ai.fy) + 0 } };
  const h = hazardOf(state, ai);
  if (h && h.card === undefined) h.card = card;
  if (began) sendBeat(state, ctx, e, ai.st, card, own, ai.until);
}

/**
 * Contract 3, H6 (ENEMIES-behaviours.md l.37): the tick a hazard's tell began, on every hazard of the
 * enemies that is first met in its tell: asked at the end of `move` and of `cleanUp`, so the tick is the
 * one it was laid on. A hazard of a body the second hand plays is left to that hand.
 */
function stampTells(state: State): void {
  for (const h of state.hazards) {
    if (h.owner !== 'enemies' || h.phase !== 'tell' || h.tellAt !== undefined) continue;
    const by = h.ownerId < 0 ? undefined : enemyById(state, h.ownerId);
    const hand = by ? handOf(by) : undefined;
    if (hand && !hand.card) continue;
    h.tellAt = state.clock.tick;
  }
}

// ---------------------------------------------------------------------------------------------------
// The land's WarningBudget (ENEMIES-behaviours.md l.38; BALANCE.md l.331; ENEMIES-elites.md l.17): one count
// of places across every card of the module and of every hand, regulars and elites together. A place is a
// body's from the first tick of its tell to the last possible damage of its card, linked attacks included;
// it is kept in the body's own bag, so that it leaves the field with the body.

/** True for a body whose hand is the second hand as it stood before it asked `Host.place` (no `places`). */
function byStage(e: Enemy): boolean {
  return handOf(e) === elites && elites.places !== true;
}

/**
 * The count as it stands in a tick's thought, kept beside the bodies' own bags so that a crowd of ready
 * bodies costs no pass over the field for each: the counted places in use, the bodies of the second hand
 * that are counted by their stage, the bodies whose claims live, and the last start of each behaviour. It is
 * made from the state when the tick's thought begins and kept in step by every place taken or given back; it
 * holds nothing the state does not, and it is dropped when the thought ends.
 */
interface Book {
  /** The land's places and StartGap in ticks, as the data gives them. */
  budget: number;
  gap: number;
  used: number;
  stage: Enemy[];
  claims: Enemy[];
  starts: Map<string, { tick: number; id: number }>;
  /**
   * The lesson's beat: its role while the beat runs ('' else), true once its first tell was seen (the
   * director's note), and the bodies of that role, elites apart, that hold a place.
   */
  beat: string;
  told: boolean;
  held: number;
  /** True while the beat teaches a pool (./skirmisher.ts, teachesPool): no body that is not of the beat takes a counted place. */
  pool: boolean;
}

/**
 * True for a body the lesson's beat is about: of the beat's new role and no elite ("A timed elite still
 * arrives but cannot steal that first tell place", ENEMIES-behaviours.md l.646).
 */
const ofLesson = (b: Book, e: Enemy): boolean => b.beat !== '' && e.role === b.beat && !isElite(e);

let book: Book | null = null;
/** The crowd of the tick's thought (./pack.ts): open while the bodies think, and for no longer. */
let pack: Pack | null = null;

/** True for a land rule's follow-up that holds a place of the land's count on a tick (Host.follow, l.519). */
const holdsPlace = (h: Hazard, tick: number): boolean => h.owner === 'enemies' && h.own['place'] === true && h.phase !== 'spent' && tick < h.endAt;

/**
 * The key of a body's bag under which the births it has promised lie (Host.promise): their places, x then y,
 * a pair a birth. The bag is this module's alone: the director asks the contract's word for the count
 * (R97, EnemiesModule.promisedBirths, below) and reads no bag.
 */
const BIRTHS = 'births';

/** The numbers a place takes in a body's bag: its x and its y. */
const PAIR = 2;

/** The places a body has promised its children, x then y; none = an empty list. */
function birthsOf(e: Enemy): number[] {
  const at = e.ai[BIRTHS];
  return Array.isArray(at) ? at as number[] : [];
}

/** The births the casters on the field have promised, `but`'s own left out: a caster that is gone promises none. */
function promisedBirths(state: State, but: Enemy | null): number {
  let n = 0;
  for (const o of state.enemies) if (!o.gone && o !== but) n += birthsOf(o).length / PAIR;
  return n;
}

/**
 * The room the cap has for a child on this tick, `but`'s own promise left out.
 * PICK (ENEMIES-behaviours.md l.340, "If capped, reduce the new brood"; l.367): the cap a child is held to is
 * the field's on this tick, the event's while an event's bodies stand on it (BALANCE.md l.297 to l.301),
 * counted over every body of the enemies' own, as the director counts its arrivals.
 * The manager's ruling BUILD-47 (b), Dec 4, 2026: "no warning is shown for a body that is not born". No child
 * takes the room a running warning has promised its bodies under the event's cap: the sizes of the
 * director's warnings, by the contract's one reading of them (promisedBodies), as the ring's gap is read.
 * BUILD-53, point 10 (b): nor the room another cast has promised its births (Host.promise).
 */
function birthRoom(state: State, but: Enemy | null): number {
  const mine = state.enemies.filter((o) => o.owner === 'enemies' && !o.gone && !isPart(o));
  const taken = mine.length + promisedBirths(state, but);
  const cap = mine.some((o) => o.form === 'event') ? state.meta.capRow.event : state.meta.capRow.ordinary;
  const warned = promisedBodies(state);
  return Math.max(0, warned > 0 ? Math.min(cap - taken, state.meta.capRow.event - taken - warned) : cap - taken);
}

function openBook(state: State, ctx: Ctx): Book {
  const tick = state.clock.tick;
  // The lesson's beat that runs, by the contract's one reading of the director's words (lessonOf: its role,
  // '' where it names none, and whether its first tell was seen). With no beat running there is no role, and
  // `told` is read of a beat with a role alone (takePlace).
  const lesson = lessonOf(state);
  const b: Book = {
    budget: warningBudget(state.meta.level.land), gap: ctx.ticks(startGapS()), used: 0, stage: [], claims: [], starts: new Map(),
    beat: lesson === null ? '' : lesson.role, told: lesson !== null && lesson.told, held: 0,
    pool: lesson !== null && teachesPool(state, ctx),
  };
  for (const o of state.enemies) {
    if (o.owner !== 'enemies' || o.gone) continue;
    const ai = aiOf(o);
    if (ai.place !== undefined) {
      if (ai.off !== 1) b.used += 1;
      if (ofLesson(b, o)) b.held += 1;
    } else if (ai.ask !== undefined && ai.ask >= tick - 1) b.claims.push(o);
    if (isElite(o) && byStage(o)) b.stage.push(o);
    if (ai.began !== undefined) {
      const last = b.starts.get(o.role);
      if (!last || ai.began > last.tick) b.starts.set(o.role, { tick: ai.began, id: o.id });
    }
  }
  // A land rule's follow-up holds a place of its own from its tell to its end (l.519; Host.follow).
  for (const h of state.hazards) if (holdsPlace(h, tick)) b.used += 1;
  return b;
}

/** The book of the tick's thought; outside it (no caller of the module asks there) one made for the call. */
const bookOf = (state: State, ctx: Ctx): Book => book ?? openBook(state, ctx);

/**
 * The places of the land in use, but for the body's own: the counted places and, of the second hand before
 * it asks for places, each body with a card under way and no place of its own.
 */
function placesUsed(b: Book, but: Enemy): number {
  let n = b.used;
  for (const o of b.stage) if (o.id !== but.id && !o.gone && aiOf(o).place === undefined && aiOf(o).st !== 'move') n += 1;
  return n;
}

/** What the rider's module gives for Keep a way out, read guarded: the contract's RiderModule does not name the two yet. */
interface WayOutSide {
  wayOut?(state: State, ctx: Ctx, laid: readonly Laid[]): object | null;
  tellWayOut?(state: State, outcome: 'begun' | 'delayed' | 'cancelled' | 'begunWithNone'): void;
}

/**
 * Keep a way out (ENEMIES-behaviours.md l.39): the damage shapes a warning would lay are asked of the
 * rider's way out, over the hazards that stand and the solids. 'open': he keeps one. 'shut': none. 'unasked':
 * the warning lays no damage shape (a rally, a summon's cue), or no rider's module answers (a bed).
 */
function askWay(state: State, ctx: Ctx, laid: readonly Laid[]): 'open' | 'shut' | 'unasked' {
  const rider = ctx.modules.rider as unknown as WayOutSide;
  if (laid.length === 0 || rider.wayOut === undefined) return 'unasked';
  return rider.wayOut(state, ctx, laid) === null ? 'shut' : 'open';
}

/** Tell the rider's module how a start that asked the way out went (the capture's reading of a ride). */
function tellWay(state: State, ctx: Ctx, outcome: 'begun' | 'delayed' | 'cancelled'): void {
  (ctx.modules.rider as unknown as WayOutSide).tellWayOut?.(state, outcome);
}

/**
 * Keep a way out for a card's first warning (l.39: "If none exists, delay the later attack, or cancel it
 * before showing any mark or wind-up"; "This rule applies even when a difficulty cap would allow another
 * attack"): true when the card may begin. With none the start is held: told as delayed once, asked again no
 * sooner than one `route_probe_step_s` later and on no tick another held start asks on, begun when a way
 * out is found, and given up (cleanUp) on the first tick the body asks for its place no more.
 * PICK (l.39 says "delay ... or cancel" and names no rule between the two): a start is delayed while its
 * body goes on asking, and cancelled when it stops (its "When" no longer holds, it is held or gone). To
 * undo: cancel at the first refusal, here.
 * PICK (l.38, "earliest ready ordinary enemy"): a body whose start is held for want of a way out notes no
 * claim on a place, so that it keeps none from a body whose card leaves a way. To undo: note the claim
 * before the `return false` of takePlace.
 */
function wayKept(state: State, ctx: Ctx, e: Enemy, laid: readonly Laid[]): boolean {
  const ai = aiOf(e);
  const tick = state.clock.tick;
  const says = askWay(state, ctx, laid);
  if (says === 'shut') {
    if (ai.way === undefined) tellWay(state, ctx, 'delayed');
    ai.way = tick;
    // "Waiting bodies continue to reposition, never all queue on the same reset" (l.38): no two held starts
    // ask again on one tick.
    // PICK (ENEMIES-behaviours.md l.38 names no gap between two waiting bodies' askings): the later refused
    // asks one tick after the last tick another held start is to ask on, the least that parts them. To
    // undo: the loop below.
    let next = tick + Math.max(1, ctx.ticks(routeProbeStepS()));
    while (state.enemies.some((o) => o !== e && o.owner === 'enemies' && !o.gone && aiOf(o).way !== undefined && aiOf(o).wayNext === next)) next += 1;
    ai.wayNext = next;
    return false;
  }
  // A held start whose card now lays nothing asks no more: it is given up, and the card begins unasked.
  if (says === 'open') tellWay(state, ctx, 'begun');
  else if (ai.way !== undefined) tellWay(state, ctx, 'cancelled');
  delete ai.way;
  delete ai.wayNext;
  return true;
}

/**
 * Keep a way out for a start that takes no place of the land (Host.hold): held as a card's first warning is,
 * with no budget asked.
 */
function wayFree(state: State, ctx: Ctx, e: Enemy, laid: readonly Laid[]): boolean {
  const ai = aiOf(e);
  const tick = state.clock.tick;
  if (ai.way !== undefined) {
    ai.way = tick;
    if (tick < ai.wayNext!) return false;
  }
  return wayKept(state, ctx, e, laid);
}

/**
 * The starts held for want of a way out as the state stands (Keep a way out, l.39): the bodies of the
 * enemies' whose start was told as delayed and has neither begun nor been given up. With the rider's counts:
 * every start that asked is begun, cancelled or held here. A body that died holding one is counted until
 * the clean-up of its tick tells the start as cancelled, so the sum holds between the two as well.
 */
export function wayHeld(state: State): number {
  let n = 0;
  for (const e of state.enemies) if (e.owner === 'enemies' && aiOf(e).way !== undefined) n += 1;
  return n;
}

/** Keep a way out for a later warning of a card under way (Host.room): asked once, begun or given up. */
function roomFor(state: State, ctx: Ctx, laid: readonly Laid[]): boolean {
  const says = askWay(state, ctx, laid);
  if (says === 'unasked') return true;
  tellWay(state, ctx, says === 'open' ? 'begun' : 'cancelled');
  return says === 'open';
}

/**
 * A land rule's follow-up (Host.follow; Shared placement, ENEMIES-behaviours.md l.519): the place first,
 * then the way out, then the effect stands.
 *  - The place: "transferring the parent place when one is still held rather than counting twice": a body
 *    that holds a counted place gives it up to its effect on this tick; a body that holds none (its card is
 *    over, or its place is uncounted by THE SWITCH) needs a free one. "An already warned effect keeps its
 *    place; never evict it for a new one": with none free there is no effect.
 *  - The way out (l.519, "Test damage, solids and speed changes as applicable through the end of the
 *    proposed effect; the rider must keep a reachable `EscapeGap`"; l.39, "For the widths a slow patch counts
 *    as a solid"): the effect is laid and the rider's way out asked with it on the ground and nothing more
 *    laid, so that a patch is read as the patch it is and a hit as a hit; with none it is taken off again.
 *    Asked once, told as begun or cancelled, as a later warning of a card is (roomFor).
 */
function followUp(state: State, ctx: Ctx, e: Enemy, inits: readonly Omit<Hazard, 'id'>[]): Hazard[] | null {
  const b = bookOf(state, ctx);
  // A body of the boss's (a giant, R89; ENEMIES-bosses.md l.612) holds no place of this module, and its bag
  // is the boss's own: nothing of it is read or written here (ruleland.ts, "WHAT A RULE MAY NOT ASK OF A
  // GIANT"). Its follow-up needs a free place, as a body's that holds none.
  const passes = e.owner === 'enemies' && !e.gone && aiOf(e).place !== undefined && aiOf(e).off !== 1;
  if (!passes && placesUsed(b, e) >= b.budget) return null;
  // A cast of several (Host.cast) is one instance: all of it on the ground, one asking, one place.
  const laid = inits.map((init) => addHazard(state, init));
  const rider = ctx.modules.rider as unknown as WayOutSide;
  if (rider.wayOut !== undefined) {
    const open = rider.wayOut(state, ctx, []) !== null;
    tellWay(state, ctx, open ? 'begun' : 'cancelled');
    if (!open) {
      state.hazards.length -= laid.length;
      return null;
    }
  }
  if (passes) freePlace(e);
  b.used += 1;
  return laid;
}

/**
 * The land's place for a card that would begin on this tick (Host.place). `unmarked`: the card lays no
 * ground mark in its tell (a regular's close strike or shot, ENEMIES-behaviours.md l.36): THE SWITCH says
 * whether it takes a counted place.
 *  - StartGap first: no start within the gap of another body's start in the same behaviour, "even when two
 *    places exist"; such a refusal notes no claim, for the body is not ready before the gap is over.
 *  - Then the count: the places in use and the better claims that wait must leave one. "prioritize an
 *    announced elite, then earliest ready ordinary enemy, ties by arrival order. An elite within range claims
 *    the next free place, never steals an active one": a claim is a refusal of the tick before or of this
 *    one; an elite's is better than an ordinary body's, then the one whose run of refusals began first, then
 *    the lower id, which is the earlier arrival.
 *  - The lesson's beat before both (l.38, "Give the first clear lesson tell its reserved place; otherwise
 *    prioritize an announced elite ..."; l.646, "The 18 s `lesson_beat_s` reserves the new role's first
 *    display and at most one active warning of that new role, with a familiar Swarmer as its only companion.
 *    A timed elite still arrives but cannot steal that first tell place"): while the beat runs, a body of the
 *    new role starts no card while another of that role holds a place; and until the first tell of that role
 *    was seen, one of the land's places is kept from every other body, an elite too, and a body of the new
 *    role takes it before every claim that waits. A place in use is never taken back.
 *    PICK (l.646, "the new role's first display and at most one active warning of that new role"): the place
 *    is kept until the role's first tell of the beat was seen under way (the director's note), and not for the
 *    whole beat; after it the role is held to one warning and the others to the plain count. To undo: `reserve`
 *    below without `!b.told`.
 *    PICK (l.38, "earliest ready ordinary enemy"; l.646, "at most one active warning of that new role"): a
 *    body of the new role that is refused by that hold notes no claim, as a StartGap refusal notes none: it is
 *    not ready while the hold stands. To undo: note the claim before that return.
 *  - The Toad's reveal with them (l.272): while its beat teaches a pool, no body that is not of the beat
 *    takes a counted place (./skirmisher.ts, teachesPool).
 */
function takePlace(state: State, ctx: Ctx, e: Enemy, unmarked: boolean, laid?: () => readonly Laid[]): boolean {
  const ai = aiOf(e);
  if (ai.place !== undefined) return true;
  const tick = state.clock.tick;
  if (ai.way !== undefined) {
    // A start held for want of a way out: it still asks, and the way out is asked again no sooner than one
    // step of the probe after the last asking. Until then the body is not ready: no claim, as for StartGap.
    ai.way = tick;
    if (tick < ai.wayNext!) return false;
  }
  const b = bookOf(state, ctx);
  const gap = b.gap;
  const last = b.starts.get(e.role);
  if (last && tick < last.tick + gap) {
    if (last.id !== e.id) return false;
    // The behaviour's last start is the body's own: only another's start holds it.
    for (const o of state.enemies) {
      if (o.owner !== 'enemies' || o.gone || o.id === e.id || o.role !== e.role) continue;
      const began = aiOf(o).began;
      if (began !== undefined && tick < began + gap) return false;
    }
  }
  // The reservation of a land rule's step (Fae Glamour, l.595): beside StartGap, and a refusal of the same
  // kind (stepHolds).
  if (stepHolds(state, e)) return false;
  const mine = ofLesson(b, e);
  if (mine && b.held > 0) return false;
  const reserve = b.beat !== '' && !b.told && b.held === 0;
  const counted = SWITCHES.unmarkedStrikeTakesPlace || !unmarked;
  // The Toad's reveal (l.272, "A regular reveal teaches one pool before mixing it with other announced
  // attacks"; ./skirmisher.ts, teachesPool, its picks there): while the beat teaches a pool, a body that is
  // not of the beat, an elite too, takes no counted place. It notes no claim: it is not ready while the
  // pool is taught, as for StartGap and for the beat's own hold.
  if (counted && b.pool && !mine) return false;
  const waiting = ai.ask !== undefined && ai.ask >= tick - 1;
  const since = waiting ? ai.since! : tick;
  if (counted) {
    const free = b.budget - placesUsed(b, e) - (reserve && !mine ? 1 : 0);
    let better = 0;
    if (free > 0 && !(reserve && mine)) {
      const elite = isElite(e);
      for (const o of b.claims) {
        const other = aiOf(o);
        if (o.id === e.id || o.gone || other.place !== undefined) continue;
        const first = isElite(o);
        if (first !== elite ? first : other.since! < since || (other.since === since && o.id < e.id)) better += 1;
      }
    }
    if (better >= free) {
      if (!waiting) b.claims.push(e);
      ai.ask = tick;
      ai.since = since;
      return false;
    }
  }
  // Keep a way out, asked last, when the place is the body's to take and before any mark or wind-up.
  if (laid && !wayKept(state, ctx, e, laid())) return false;
  if (counted) b.used += 1;
  delete ai.ask;
  delete ai.since;
  ai.place = tick;
  ai.began = tick;
  if (!counted) ai.off = 1;
  if (mine) b.held += 1;
  b.starts.set(e.role, { tick, id: e.id });
  return true;
}

function freePlace(e: Enemy): void {
  const ai = aiOf(e);
  if (book && ai.place !== undefined && ai.off !== 1) book.used -= 1;
  if (book && ai.place !== undefined && ofLesson(book, e)) book.held -= 1;
  delete ai.place;
  delete ai.off;
}

/**
 * The reservation of a land rule's step (ENEMIES-behaviours.md l.595, Fae Glamour: "Otherwise reserve the
 * ordinary attack place and lock the copy's current ground point for a separate `GlamourStep` ... The
 * reservation prevents a new same-kind tell until this attempt cancels or the true tell starts and its
 * normal `StartGap` runs"): true while another body of the asking body's behaviour is in a rule's step, so
 * that no place is taken beside it, for a tell or for a step of its own. Asked in takePlace beside StartGap
 * and as StartGap is: the refusal notes no claim, for the body is not ready while the step runs (l.595, "If
 * a slot or `StartGap` is the only thing missing, keep approaching with the copy and try again normally").
 * A step is known by the body's own note (Ai.ruleStep): written on every tick the step carries the body or a
 * Freeze holds it in the step (standStill; l.597, "Freeze pauses a regular or elite's step at its current
 * pose and progress"), and taken away on the tick the step is over (stepOver), whether it landed or was cut
 * short (l.597, "end the step at the last legal foot point"): "until this attempt cancels".
 * The two halves: this one holds the others through the step, however long a Freeze makes it; startAnew
 * holds them for StartGap after the true tell.
 * PICK (l.595 says "a new same-kind tell" and names no kind): the kind is the behaviour, as it is for the
 * StartGap the same sentence names (l.38, "between starts of different enemies in the same behaviour, even
 * when two places exist"): Enemy.role, an elite and a regular of it together. To undo: ask the card's name
 * here (capCard) in place of the role.
 * PICK (l.595 says "prevents" and no count): no other body of the behaviour begins, whatever room the
 * behaviour's own cap has left (capOf); the step is not one more attack counted under that cap. To undo:
 * count a stepping body in `active` and in ./hand.ts inProgress, and take this asking out.
 * NOT ASKED where StartGap is not asked: an elite that still holds its place of the land asks none anew
 * (./elites/play.ts, takePlace), and a giant holds no place of this module (./glamour.ts, GLAMOUR_GIANTS).
 */
function stepHolds(state: State, e: Enemy): boolean {
  const tick = state.clock.tick;
  for (const o of state.enemies) {
    if (o.owner !== 'enemies' || o.gone || o.id === e.id || o.role !== e.role) continue;
    const at = aiOf(o).ruleStep;
    // The note of this tick (the body thought before the asking one) or of the tick before (it thinks after).
    if (at !== undefined && at >= tick - 1) return true;
  }
  return false;
}

/**
 * A land rule's step that carried the body on the tick before is over on this one (the rule answered no, or
 * began none): its note goes, and with it the reservation (stepHolds). True where there was such a step.
 */
function stepOver(state: State, e: Enemy): boolean {
  const ai = aiOf(e);
  const was = ai.ruleStep === state.clock.tick - 1;
  delete ai.ruleStep;
  return was;
}

/**
 * The true tell after a land rule's step is a start of its behaviour, and StartGap runs from it
 * (ENEMIES-behaviours.md l.595, "until ... the true tell starts and its normal `StartGap` runs"; l.596, "The
 * step adds time; it never replaces any warning key or time"): the place was taken when the step began, and
 * the start was noted then; it is noted anew on the tick the card begins, the plain card after a step that
 * was cut short as well (l.597, "Try the plain attack from there with its full warning if legal").
 */
function startAnew(state: State, ctx: Ctx, e: Enemy): void {
  const tick = state.clock.tick;
  aiOf(e).began = tick;
  bookOf(state, ctx).starts.set(e.role, { tick, id: e.id });
}

/**
 * The module's own rule for giving a place back (every body but one of a hand with `places`), asked once a
 * tick after every body has thought. The place is kept "from first tell through last possible damage or
 * active spawn cue, including linked attacks" (l.38): through the tell of any card ("Non-damaging buffs
 * count while announced, not while their links sit on screen"); through the strike of a card that hurts;
 * while a hand says the card keeps it (Hand.keeps) or a second cut of the module's own pair may follow the
 * recovery; and while a hazard of the body that can hurt is in its tell or live (a shot in flight; a pool,
 * l.269: "Reserve the original Skirmisher and warning place through the last live damage if there is a
 * pool"; a mark that hurts nothing holds none). The strike is named beside the hazards so that a tick of a
 * strike on which no mark of it lies keeps the place as well.
 * PICK (ENEMIES-behaviours.md l.38 says nothing of a place whose body is gone while its shot still flies or
 * its pool still stands): the place is the body's and leaves with it. To undo: count the owners of such
 * hazards that are no longer on the field.
 */
function settlePlace(state: State, ctx: Ctx, e: Enemy, def: BodyDef, hand: Hand | undefined): void {
  const ai = aiOf(e);
  if (ai.place === undefined || hand?.places === true) return;
  if (ai.st === 'tell') return;
  // A land rule's step carries the body on this tick (LandRule.step): the place it took is kept.
  if (ai.ruleStep === state.clock.tick) return;
  if (hand) {
    if (ai.st === 'strike' && (!hand.card || classOrNone(hand.card(ctx, e)) !== 'none')) return;
    if (hand.keeps?.(state, ctx, e) === true) return;
  } else {
    if (ai.st === 'strike') return;
    if (ai.st === 'recover' && def.cards[ai.card]!.pair && ai.cut === 0) return;
  }
  for (const h of state.hazards) {
    if (h.owner !== 'enemies' || h.ownerId !== e.id || (h.phase !== 'tell' && h.phase !== 'live')) continue;
    // A mark of the body's own that hurts keeps its place of the land's ceiling. One with an effect hurts
    // nothing and keeps none: 'none', 'slow', and 'solid' as well (3B: a wall to be is no attack on the rider).
    if (h.effect === undefined && h.own['effect'] !== 'none') return;
  }
  freePlace(e);
}

/**
 * The warning's clearing of a middle boss (ENEMIES-bosses.md l.60, "At 1.0 s: the field clears"; l.72, "Enemy
 * shots and harmful ground marks still on screen vanish, and marks not yet released are dropped"): true from
 * the tick the field clears to the warning's end. The boss takes the ordinary bodies on that tick, in its own
 * move, after this module's; a body's marks go with it but for what outlives it (own.stays: a Toad's loosed
 * glob and its pool, a Lingering Bile ring, a Cinder Fall pulse, a Splitter's brood that has not risen,
 * a Sapper's live blast and a dead Sapper's pop), and those are this module's to drop (shotsCleared,
 * effectsCleared, broodsCleared, blastsCleared; ENEMIES-behaviours.md l.697, "Drop their active and pending
 * hazards"), at its move's end, so that none of them hurts on the clearing's own tick.
 * PICK (ENEMIES-bosses.md l.72 says "still on screen"; l.69 removes the bodies off the screen, and a mark left
 * with no body is nothing the plan keeps; the lead's ruling of Dec 3, 2026, 10:43 PM MT): the marks off the
 * screen go as well. To undo: ask the view of each mark in the two calls.
 * The tick is the fight's own where it tells one (the contract's BossFight.clearAt, Dec 4, 2026: "written by
 * the boss module where the fight is made, beside `warningUntil`, and never moved after ... Absent = not
 * told: the reader counts back as before"). Where none is told it is counted back from the warning's end by
 * the plan's two values, as the boss counts its own (src/sim/boss/kit.ts, warningS and clearAtS). The key is
 * read by its name through a cast until this tree's contract holds it.
 * PICK (a lord's warning has its own length and its own clearing, ENEMIES-lords.md l.26, and its frame spends
 * every hazard on the field at it): this is not asked in a lord's warning, which the contract tells by the
 * body that stands from its first tick (BossFight.enemyId, "-1 during the warning ... in a lord's warning it
 * is not -1").
 * NOT A SECOND TIME (GAME-PLAN-exact-rules.md l.125, H4: "On resuming live play, replay its full warning ...
 * Do not run field clearing or pay warning loot a second time"): where the fight says its field was cleared
 * before (the contract's BossFight.clearedBefore, read by clearedBeforeOf of cleared.ts; the boss writes it
 * where a take-up makes the fight anew) this is asked first and nothing of the four clearings runs, on the
 * counted tick and on a told one alike.
 */
function fieldClears(state: State, ctx: Ctx): boolean {
  const fight = state.boss;
  // A warning laid anew at a take-up, its field cleared before the save, owes no clearing (O3495).
  if (clearedBeforeOf(fight)) return false;
  if (!fight || fight.stage !== 'warning' || fight.enemyId >= 0) return false;
  const told = (fight as { clearAt?: number }).clearAt;
  if (told !== undefined) return state.clock.tick >= told;
  const began = fight.warningUntil - ctx.ticks(ctx.data.number('boss_warning_s'));
  return state.clock.tick >= began + ctx.ticks(planNumber('boss_warning_field_clears_at_s'));
}

function hazardOf(state: State, ai: Ai): Hazard | undefined {
  return ai.hz < 0 ? undefined : state.hazards.find((h) => h.id === ai.hz);
}

/** Spend every hazard a body made that is not spent yet (its marks go with it). */
function spendHazards(state: State, id: number): void {
  // But for what outlives its body (own.stays: a land rule's effect, l.517).
  for (const h of state.hazards) if (h.owner === 'enemies' && h.ownerId === id && h.phase !== 'spent' && h.own['stays'] !== true) h.phase = 'spent';
}

/**
 * Snap the links of a rally by the body that laid them (ENEMIES-elites.md l.44: the Captain dies or enters
 * Heavy Cleave Recovery; ENEMIES-behaviours.md l.416: a Banner dies): every link, or with `targets` the
 * links to those bodies alone (a body that leaves a zone).
 */
function unlink(state: State, by: number, targets?: readonly Enemy[]): void {
  for (const e of targets ?? state.enemies) {
    const ai = aiOf(e);
    if (e.owner === 'enemies' && ai.rallyBy === by) {
      ai.rallyUntil = 0;
      ai.rallyBy = -1;
      ai.rallyHit = 0;
      delete ai.rallyPush;
      // Contract 3, E5: the scene's pennant falls with the link, and with it the tick of a refresh that
      // passed over it (R130: "deleted where rallyUntil is deleted").
      delete e.rallyUntil;
      delete e.rallyRefreshedAt;
    }
  }
}

/**
 * A body dies: the snap of its links, then the cards its death plays (Hand.died: a Split, a Dead Fuse),
 * before its hand lets it go.
 * The snap (SOUND.md E087, "A banner bearer falls and its links snap": "Every link from the bearer to its
 * pack breaks, then the bearer falls"; the contract's beat `linksSnap`): said once, the body's own, when a
 * body other than itself is still linked to it on this tick. A link that ran out is none; a removal is no
 * fall and comes not this way. The second hand says the snap of a link that ends while its caster lives
 * (agreed with its agent by mail, Dec 3, 2026, 1:15 PM MT).
 * PICK (SOUND.md l.474 names the links "from the bearer to its pack" and not the bearer's own): a body
 * that linked itself alone and no other snaps nothing; drop `o.id !== e.id` below to count its own.
 */
function dies(state: State, ctx: Ctx, e: Enemy, weapon: DataId | null): void {
  const tick = state.clock.tick;
  const linked = (o: Enemy): boolean => o.owner === 'enemies' && !o.gone && o.id !== e.id && aiOf(o).rallyBy === e.id && tick < aiOf(o).rallyUntil;
  if (state.enemies.some(linked)) ctx.emit({ type: 'enemyBeat', id: e.id, body: e.body, beat: 'linksSnap' });
  handOf(e)?.died?.(state, ctx, e, hostOf(state, ctx), weapon);
}

function rallied(state: State, ai: Ai): boolean {
  return state.clock.tick < ai.rallyUntil;
}

/**
 * The gait of a body in pursuit: its body's, a Small Child's Walk; a class up while a rally links it, and no
 * higher than Run ("1 speed class up: Slow to Walk, Walk to Run; Run stays Run", ENEMIES-elites.md l.25).
 * PICK (ENEMIES-elites.md l.25 names Slow, Walk and Run, and no gait past Run): a body whose own gait is
 * past Run keeps its own; a rally slows no body. To undo: drop the Math.max.
 */
function gaitOf(state: State, ctx: Ctx, e: Enemy, gait: number): number {
  const ai = aiOf(e);
  const own = ai.small === 1 ? GAITS.indexOf('Walk') : gait;
  if (!rallied(state, ai)) return own;
  return Math.max(own, Math.min(own + ctx.data.number('rally_speed_classes_up'), GAITS.indexOf('Run')));
}

function speedOf(state: State, ctx: Ctx, e: Enemy, def: BodyDef): number {
  return gaitSpeed(ctx.data, gaitOf(state, ctx, e, def.gait)) * e.slowMult;
}

/**
 * The card under whose cap and count a body's card stands: its own; an elite's, its regular's
 * (ENEMIES-behaviours.md l.92, Raking Pair: "clear feet and same cap"; l.141, Crossing Pair: "assigned half
 * and cap"; l.179, Braced Shove: "Same cap as Shield Shove"). A body of OWN_ROLES holds one card a form
 * (./bodies.ts, bodyDef), so the regular's stands at the elite's own place in the list.
 * PICK (l.92, l.141 and l.179 say "same cap" and do not say whether the elite's card is counted with the
 * regular's or beside it): ONE count, an elite's attack and a regular's of the behaviour together under the
 * regular's cap, since a cap of the behaviour's attacks "in progress" (l.80) that an elite stood beside
 * would let more of them stand at once than the cap names. To undo: return the body's own card here, and
 * the cap alone is shared.
 */
function capCard(ctx: Ctx, e: Enemy, at: number): CardDef {
  const own = bodyDef(ctx.data, e.body, e.form).cards[at]!;
  return e.form === 'elite' ? bodyDef(ctx.data, e.body, 'regular').cards[at] ?? own : own;
}

/**
 * The most attacks in progress at once under a card (capCard), the behaviour's own cap
 * (ENEMIES-behaviours.md l.80, l.129, l.167), which stands beside the land's count of places (takePlace).
 */
function capOf(state: State, card: CardDef): number {
  if (card.kind === 'lane') {
    // The first lesson beat of the role: any beat that runs, by the contract's reading (lessonOf).
    return lessonOf(state) !== null ? planNumber('cut_in_active_cap_lesson') : planNumber('cut_in_active_cap');
  }
  // The Shield Shove's own (l.167, "one active, with a second allowed from LA6 onward only on a different
  // rider approach angle"; the lead's en33 of Dec 10, 2026, point 2): the count here, the approach in
  // approachLets.
  if (card.heading === SHOVE_CARD) {
    const own = shoveCap();
    return state.meta.level.land >= own.fromLand ? own.later : own.cap;
  }
  return hookCap(state.meta.level.land);
}

/**
 * The Shield Shove's second (ENEMIES-behaviours.md l.167, "a second allowed from LA6 onward only on a
 * different rider approach angle"): true for every card that stands under another's cap, and for one under
 * the Shove's (the Braced Shove with it, l.179) while fewer than the early lands' count are in progress;
 * past that, true only where the bearing the body would lock lies on another approach than every such
 * attack in progress.
 * PICK (l.167 names "a different rider approach angle" and no angle): two bearings are of different
 * approaches when they lie farther apart than the two fans' halves together (two Shield Shoves: the card's
 * Strike, "Cone at 70 degrees", whole): turned onto one apex, the two fans then share no direction, so no
 * one approach of the rider runs into both. To undo: the angle asked here.
 */
function approachLets(state: State, ctx: Ctx, e: Enemy, card: CardDef, under: CardDef, dir: Vec): boolean {
  if (under.heading !== SHOVE_CARD) return true;
  const others: { ai: Ai; half: number }[] = [];
  for (const o of state.enemies) {
    if (o.owner !== 'enemies' || o.gone || o.id === e.id || isPart(o) || handOf(o) !== undefined) continue;
    const other = aiOf(o);
    if (other.st === 'move' || capCard(ctx, o, other.card).heading !== under.heading) continue;
    others.push({ ai: other, half: bodyDef(ctx.data, o.body, o.form).cards[other.card]!.halfAngle });
  }
  if (others.length < shoveCap().cap) return true;
  return others.every((o) => dir.x * o.ai.dx + dir.y * o.ai.dy < cos(card.halfAngle + o.half));
}

/**
 * The damage of a class on this level before armour (Hazard.raw): the class's number of land 1, level 1
 * (BALANCE.md l.83 to l.86) times the level's and the land's damage steps, times the land's factor on the
 * damage of the wave's enemies (O737; BALANCE.md l.254 to l.261), which is read in ONE place, the contract's
 * waveDamageMult (src/sim/contract/data.ts; the lead's rulings of Dec 3, 2026, 5:05 PM and 5:27 PM MT): the
 * rider's classDamage and this line call it.
 * PICK (BALANCE.md l.93, "Later levels and lands multiply them (section 5)"): the two steps level_dmg_step
 * and land_dmg_step and the land's factor of l.258 and l.261.
 * PICK (BALANCE.md l.258 says "wave enemies" and names no list): every hazard the module lays by this
 * number, an elite's among them (Host.raw), and another body's strike on a body (Host.hurt), as the rider's
 * module takes every strike whose owner is the enemies'. To undo: the factor's line below.
 */
function rawOf(state: State, ctx: Ctx, cls: DamageClass): number {
  const { land, level } = state.meta.level;
  return ctx.data.number(CLASS_SETTING[cls]) * (1 + ctx.data.number('level_dmg_step') * (level - 1)) * (1 + ctx.data.number('land_dmg_step') * (land - 1)) * waveDamageMult(state, ctx);
}

/** True for a body the push table of BALANCE-build.md l.98 to l.106 calls an elite. */
const isElite = (e: Enemy): boolean => e.form === 'elite' || e.form === 'namedElite';

/**
 * True for a body of the enemies' own that no push moves on this tick: an elite in a tell or a strike,
 * planted where its tell began; a body that is no elite in the tell of a card of the module ("the body stays
 * planted for the tell and the aim stays locked from its first frame", ENEMIES-behaviours.md l.36; "During
 * a planted tell, damage still lands but the feet and locked geometry do not move", l.28) and in the travel
 * of a lane ("Ignore external push during authored strike travel", l.28); a body a hand plays, where its
 * hand says so (Hand.planted).
 * A strike that stands is planted as well (the manager's BUILD-31, item 7 (f), Dec 3, 2026, 12:23 PM MT:
 * "zero push in a pose written planted, for every class"; BALANCE-build.md l.112, "A pose written as planted
 * has zero movement"; ENEMIES-behaviours.md l.84, "heel planted", "Feet do not lunge"; l.171, "without moving
 * the feet anchor"): the cone lies where it was laid and the body stays under it. The Recovery is no such
 * pose (l.85, "Ordinary knockback and no extra damage").
 * The tell is planted by ruling (the manager's BUILD-34, point 2, Dec 3, 2026, 2:20 PM MT: "a push moves no
 * regular through the tell and the strike of the moves l.36 names, the close strikes and the shots whose
 * wind-up is the warning"; "l.83's `W1 halts lead foot` draws that planting; it is no leave to move"; her
 * sentence of BUILD-31 7 (f) that the wind-up keeps the table's push is withdrawn). The cards of the module's
 * own code are of those moves, each of them (Hook, Cut-in, Shield Shove); a hand says its own (Hand.planted),
 * and a hand that says nothing keeps the class's push in its tell (tests/sim/enemies/tell-planted.test.ts
 * names every body of the rosters on either side).
 */
function planted(e: Enemy): boolean {
  if (e.owner !== 'enemies') return false;
  // A Burrower under the soil is planted (the lead's ruling of Dec 4, 2026, 8:21 AM MT; ENEMIES-behaviours.md
  // l.462, untargetable, "ordinary hits miss"): no push moves it, asked or not; its dig is no such pose.
  if (handOf(e) === burrower && underground(e)) return true;
  const ai = aiOf(e);
  if (ai.st !== 'tell' && ai.st !== 'strike') return false;
  if (isElite(e)) return true;
  const hand = handOf(e);
  if (hand) return hand.planted?.(e) ?? false;
  return true;
}

/**
 * The heading of the card a named elite of the second hand has under way; null when it has none. The second
 * hand keeps the card's place in its own bag (`enemy.ai.elite`, ./elites/play.ts, EliteBag.card).
 */
function eliteCardInPlay(ctx: Ctx, e: Enemy): string | null {
  const bag = e.ai['elite'] as unknown as EliteBag | undefined;
  if (!bag || bag.card < 0 || !elites.plays(e)) return null;
  const name = bodyDef(ctx.data, e.body, e.form).name;
  return cardsOfElite((s) => ctx.ticks(s), ctx.data.stepHz, name)[bag.card]?.heading ?? null;
}

/**
 * The share of a requested push a body takes, by its class and its pose on this tick (the recipient table of
 * BALANCE-build.md l.100 to l.106): the whole on an ordinary body, heavy_regular_push_share on a Heavy
 * regular; a named elite named_elite_push_share_moving, _named_recovery in the recovery of a card, _planted
 * in a tell or a strike; any other elite other_elite_push_share_most, _planted in a tell or a strike; none on
 * a giant or a boss.
 * PICK (BALANCE-build.md l.102, l.103, l.112, "a pose written as planted"): the data marks no pose of a card
 * as planted, so every tell and strike of an elite's card is taken as planted. A body another module owns
 * shows no pose here: it takes its moving share.
 * A named elite's recovery (the manager's ruling 2 of Dec 2, 2026, 10:43 PM MT): the lower of the table and
 * the card, once (l.112: "the push table above is the class ceiling; an enemy card may only lower it for a
 * pose"): the Rally's Recovery is a "0.25x guarded push" (ENEMIES-elites.md l.46), the Cleave's the table's
 * own (l.57). A card whose Recovery names no share takes the table's. The card is the one the second hand
 * has under way (a pause between two acts of a card is read as its recovery: the hand writes the stage so).
 */
function shareOf(state: State, ctx: Ctx, e: Enemy): number {
  // A part stands where it was planted (contract 3A3; ENEMIES-elites.md l.538, "stationary"): no push moves it.
  if (e.form === 'giant' || e.form === 'boss' || e.form === 'part') return 0;
  if (e.form === 'namedElite') {
    if (planted(e)) return planNumber('named_elite_push_share_planted');
    if (e.owner !== 'enemies' || aiOf(e).st !== 'recover') return planNumber('named_elite_push_share_moving');
    const table = planNumber('named_elite_push_share_named_recovery');
    const heading = eliteCardInPlay(ctx, e);
    const card = heading === null ? null : recoveryPushOf(heading);
    return card === null ? table : Math.min(table, card);
  }
  if (e.form === 'elite') return planted(e) ? planNumber('other_elite_push_share_planted') : planNumber('other_elite_push_share_most');
  // "A pose written as planted has zero movement" (BALANCE-build.md l.112).
  if (planted(e)) return 0;
  const own = e.hpClass === 'Heavy' ? planNumber('heavy_regular_push_share') : 1;
  // A rally whose card caps the push of the bodies it links (ENEMIES-elites.md l.45, "0.50x push cap on linked
  // regulars while linked"): the lower of the class's share and the cap, once (BALANCE-build.md l.112).
  if (e.owner !== 'enemies') return own;
  const ai = aiOf(e);
  return ai.rallyPush !== undefined && rallied(state, ai) ? Math.min(own, ai.rallyPush) : own;
}

/**
 * The rider's place a lead time ahead, the lead capped (ENEMIES-behaviours.md l.125), as the body `e` reckons
 * it: a tougher Pack Flanker by the tougher tier's lead time (l.137, "Tougher tier Light to Medium, lead time
 * 0.52 s with the same cap"; the lead's ruling of Dec 7, 2026, 9:37 AM MT; ./reads.ts, tougher: the
 * director's word of the body).
 * PICK (l.137 stands in the Cut-in's Changes and says "lead time"; the plan holds one lead time of the role,
 * l.125, which its pursuit and its Cut-in's lock, l.129, both read): the tougher lead time is read by both, as
 * the plain one is. To undo: the plain time at the call of `goal`.
 */
function leadPoint(state: State, e: Enemy): Vec {
  const v = state.rider.vel;
  const t = planNumber(tougher(e) ? 'flanker_tougher_lead_time_s' : 'flanker_lead_time_s');
  let lx = v.x * t;
  let ly = v.y * t;
  const len = hypot(lx, ly);
  const cap = planNumber('flanker_lead_cap_L');
  if (len > cap) {
    lx *= cap / len;
    ly *= cap / len;
  }
  return { x: state.rider.pos.x + lx, y: state.rider.pos.y + ly };
}

/**
 * The walls' seam, the hold that hangs on no window (ENEMIES-behaviours.md l.25; BALANCE-feel.md l.332,
 * fliers are "blocked only by outer map walls"): at the end of the move every body of this module stands with
 * its whole circle inside the level's bounds; one that a step, a push or a rule of this tick carried past a
 * bound's line is set back with its edge on it. The field lays a wall only where the window of
 * state.field.solids touches it (field/solids.ts, wallsOfMap), so a body near a wall that is out of the
 * window is stopped by no solid (MEASURED, LA1.6, seed 20261202: a flock of 19 held at the south wall flew
 * through it on the tick the wall left the list); the bounds are there on every tick, and a wall's flat face
 * lies on the bound's own line, so the two never disagree. An Open Field has no bounds: nothing is asked.
 * A part is its host's and is left to it.
 * THE GATE (the lead's order of Dec 4, 2026, 12:18 AM MT, "hold by bounds lets him through a gate";
 * BALANCE-feel.md l.307, "passable only by an escaping Plunderer once its chase timer ends"): the one body a
 * gate lets through is not held at the side of the gate it stands in (./plunderer.ts, gatePass), and its
 * escape ends here, on the tick its middle is past that bound's line (ENEMIES-behaviours.md l.488, "only
 * crossing an authored gate on a walled field ... finishes the escape"), so that no tick ends with it past
 * a wall.
 */
function heldByBounds(state: State, ctx: Ctx, host: Host): void {
  const b = state.field.bounds;
  if (b === undefined || b === null) return;
  for (const e of state.enemies) {
    if (e.owner !== 'enemies' || e.gone || e.form === 'part') continue;
    const pass = gatePass(state, ctx, e);
    if (pass !== null && pass.crossed) {
      escapes(ctx, e, host);
      continue;
    }
    const open = pass === null ? null : pass.side;
    const r = e.radius;
    let x = e.pos.x;
    let y = e.pos.y;
    if (b.x0 !== null && open !== 'x0' && x < b.x0 + r) x = b.x0 + r;
    if (b.x1 !== null && open !== 'x1' && x > b.x1 - r) x = b.x1 - r;
    if (b.y0 !== null && open !== 'y0' && y < b.y0 + r) y = b.y0 + r;
    if (b.y1 !== null && open !== 'y1' && y > b.y1 - r) y = b.y1 - r;
    if (x !== e.pos.x || y !== e.pos.y) e.pos = { x, y };
  }
}

/**
 * The solids that stop this body (contract 2; BALANCE-feel.md l.326: props "stop ground bodies only"; l.332:
 * flyers "glide cleanly over all interior props ...; blocked only by outer map walls on Walled Courtyard and
 * Bridge"): those near the view for a ground body, and of them only the ones the contract's table says stop
 * a flier (the walls' seam, fliersSolids) for a body that flies. Read through solidsOf, never bare.
 * THE GATE (BALANCE-feel.md l.307; the contract's GATE_PASSER and stopsGround): for the escaping Plunderer
 * whose clock is over (./plunderer.ts, passesGates), and for no other body, a gate is not among them.
 * THE WORD OF IT (the contract's Enemy.passesGates, types.ts: "WRITTEN by the body's owner alone, in its own
 * step, on every tick: set where it asks the gates for the body as their passer on that step, taken off
 * (deleted, never false) where it does not"): this is the one place the word is written. Every body of this
 * module comes through here on every tick (move's last pass over them, after the crowd's push), so the word
 * that stands as a tick ends is this module's answer of that tick. No rule of this module reads it back.
 */
function solidsFor(state: State, ctx: Ctx, e: Enemy, def: BodyDef): readonly Solid[] {
  if (!def.flies && passesGates(state, ctx, e)) {
    e.passesGates = true;
    return solidsOf(state).filter((s) => stopsGround(s, GATE_PASSER));
  }
  delete e.passesGates;
  return def.flies ? fliersSolids(solidsOf(state)) : solidsOf(state);
}

/**
 * True when the goal `to` of a body of radius `r` lies in the solid `met`: it "cannot open" (wayRound).
 * THE BOUNDARY IS ONE WALL (ENEMIES-behaviours.md l.25: "Walled Courtyard and Bridge have solid boundary
 * walls"; the lead's ruling of Dec 4, 2026, 9:39 AM MT: "a wall's answer never hangs on its joints"): the
 * field lays it in pieces, a gate one solid between two stretches of wall (BALANCE-feel.md l.307), and a
 * Pack Flanker's goal lies in it whenever the knight rides within the side offset of it (goal()). Where
 * `met` is a piece of the boundary, the goal that lies in ANY piece of it that stops this body lies in the
 * wall: else a body whose feelers met the stretch beside the piece that held its goal took a turn along
 * the wall to the joint, where one whole stretch would have let it walk on. A prop or a pillar is asked
 * alone, as before: the goal in another prop does not open the one in the way.
 */
function goalIn(solids: readonly Solid[], met: Solid, to: Vec, r: number): boolean {
  if (solidGap(met.shape, to.x, to.y, r) < 0) return true;
  if (!ofBoundary(met)) return false;
  return solids.some((s) => ofBoundary(s) && solidGap(s.shape, to.x, to.y, r) < 0);
}

/** A piece of the map's boundary: a wall or a gate of it (the contract's classes; a gate reads as the wall). */
function ofBoundary(s: Solid): boolean {
  return s.class === 'wall' || s.class === 'gate';
}

/**
 * The way a ground body in pursuit takes this tick (BALANCE-feel.md l.331: "lightweight local avoidance
 * (tangent slide plus two forward feeler rays at 1.2 L ahead, steering toward the clearer side)";
 * ENEMIES-behaviours.md l.25: it "walks straight if clear, and otherwise keeps the nearer free side of a
 * solid object until the goal opens. If both sides are equally clear, keep the side picked on arrival").
 * (ux, uy) is the straight way to the goal `to`, `d` how far it is. The answer is a unit vector: the
 * straight way when no feeler meets a solid, else the way along the edge of the solid met first, on its
 * nearer free side. The tangent slide itself is moveRound's, where the step is taken.
 * PICK (l.331 gives the feelers' length and their count and no more): the feelers leave the body's two
 * sides, at its radius from its centre, and run level with the straight way, so together they sweep the
 * band the body would walk; each is no longer than the way to the goal. The nearer free side of the solid
 * a feeler meets first is the side of the straight way its middle does not lie on (for a round solid that
 * is the side whose feeler goes the farther, l.331's "clearer side"; before the flat face of a long one
 * the feelers' lengths would lead to its middle, not to its nearer end); with its middle on the way
 * itself, the side picked on arrival. The side is kept as the turn round that solid (`ai.round`,
 * `ai.roundOf`) "until the goal opens": until the body's own width, swept straight to the goal, no longer
 * meets that solid.
 * While it is kept the body walks along the solid's edge where it stands, and comes no nearer to it. A
 * goal that lies in the solid cannot open: the body walks straight at it and the slide takes it as near
 * as the solid lets it (goalIn: for a piece of the map's boundary, the goal in any piece of it).
 */
function wayRound(solids: readonly Solid[], e: Enemy, ai: Ai, to: Vec, ux: number, uy: number, d: number): Vec {
  if (solids.length === 0) return { x: ux, y: uy };
  let met: Solid | null = null;
  if (ai.round !== 0) {
    const kept = solids.find((s) => s.id === ai.roundOf);
    const shut = kept !== undefined && !goalIn(solids, kept, to, e.radius) && firstHit([kept], e.pos.x, e.pos.y, to.x, to.y, e.radius) !== null;
    if (shut) met = kept;
    else {
      ai.round = 0;
      ai.roundOf = -1;
    }
  }
  if (met === null) {
    const ahead = Math.min(planNumber('feeler_ahead_L'), d);
    const rays = planNumber('feeler_rays');
    // The rays stand from the body's one side to the other (./near.ts, feel: the helper is asked of no solid
    // the body is far from, row O706, and of the others as before).
    const near = feel(solids, e.pos.x, e.pos.y, e.radius, ux, uy, ahead, rays);
    if (near === null || goalIn(solids, near.solid, to, e.radius)) return { x: ux, y: uy };
    met = near.solid;
    // Which side of the straight way the solid's middle lies on: over 0 the side +1.
    const mid = (met.shape.y - e.pos.y) * ux - (met.shape.x - e.pos.x) * uy;
    const side = mid < 0 ? 1 : mid > 0 ? -1 : ai.side;
    // Along the solid's edge: square to the way out of it, toward that side; where that is square to the
    // side too, forward. Kept as the turn round the solid, which the goal's moving does not change.
    const out = solidNormal(met.shape, e.pos.x, e.pos.y);
    const lateral = (out.x * ux + out.y * uy) * side;
    ai.round = lateral > 0 || (lateral === 0 && out.x * uy - out.y * ux >= 0) ? 1 : -1;
    ai.roundOf = met.id;
  }
  const n = solidNormal(met.shape, e.pos.x, e.pos.y);
  return { x: (0 - n.y) * ai.round, y: n.x * ai.round };
}

/**
 * The half angle of a body's guard: the tougher tier's wider arc for a tougher body (ENEMIES-behaviours.md
 * l.175; ./reads.ts, tougher: the director's word of the body, by its clock of the tier, l.717 to l.719), the
 * regular's for a plain one. No number of the level is read: on a level of the tier a body sent plain keeps
 * the regular's arc.
 * PICK (BALANCE.md l.958, "Tougher tier (not modelled separately; inside the level step)"; the lead's ruling
 * of Dec 7, 2026, 9:22 AM MT, reading (a)): a tougher body takes what its cards change and nothing of
 * health, damage or experience; `tier2_hp`, `tier2_dmg` and `tier2_xp` are read by no rule. To undo: a
 * multiplier at the spawn, by the same word of the body.
 */
function guardHalfOf(e: Enemy, def: BodyDef): number {
  return tougher(e) ? def.guardHalfTough : def.guardHalf;
}

/**
 * The rider's line: his heading, or the way forward when he stands still (ENEMIES-behaviours.md l.125, "With
 * the rider still, use its last facing to pick sides"; GAME-PLAN-systems.md l.92, "Facing is the last
 * direction ridden; he keeps it while standing still"; addendum 036, rule 6: a rule outside the weapons that
 * reads the facing where the plan's words mean it reads the way forward).
 * PICK (addendum 036, rule 6 names the reader and leaves the reading to its owner; the lead took this one on
 * Dec 5, 2026, 10:57 PM MT): a rider who moves gives his velocity as before; one who stands gives the way
 * forward, the contract's one function of it (rider.dir, or what is told while a side is told).
 * To undo: the last term back to `{ x: rider.facing, y: 0 }`.
 */
function riderLine(state: State): Vec {
  const rider = state.rider;
  const speed = hypot(rider.vel.x, rider.vel.y);
  return speed > 0 ? { x: rider.vel.x / speed, y: rider.vel.y / speed } : wayForward(state);
}

/** Where a body in pursuit heads. */
function goal(state: State, e: Enemy, def: BodyDef): Vec {
  const rider = state.rider;
  if (def.role !== 'Pack Flanker') return rider.pos;
  // The Pack Flanker: toward the lead point, from its side of the rider's line (the heading, or the facing
  // when the rider stands still).
  const { x: hx, y: hy } = riderLine(state);
  const off = planNumber('flanker_side_offset_L') * aiOf(e).side;
  // PICK (ENEMIES-behaviours.md l.125, "within 1.70 L seek the attack or continue at Run toward that side"):
  // inside flank_near_L the body heads for its side of the rider himself; outside it, for its side of the
  // lead point, to cut the riding line off.
  const to = dist(e.pos, rider.pos) <= planNumber('flank_near_L') ? rider.pos : leadPoint(state, e);
  const at = { x: to.x - hy * off, y: to.y + hx * off };
  // RULED (the lead's pb129, Dec 13, 2026, 4:42 AM MT, on ENEMIES-bosses.md l.84, "Ours is a solid wall ...
  // The boss cannot leave the ring either", l.85 and l.108, helpers enter through the wall, and
  // ENEMIES-behaviours.md l.125): "A helper who stands beyond the wall of a locked ring is a foe the knight
  // cannot come to"; the walk round the knight (wh21) stops no flanker short of his side point: the WALL does.
  // PICK (a working pick of the lead's, pb129 (2), in the form of the pick at the birth of a child, below):
  // "where the side point of l.125 lies beyond the wall of a locked ring, the flanker seeks it no further
  // out than his own circle may stand inside the wall (the point brought straight toward the rings middle
  // until his circle touches the wall from inside)". The wall is ringWall's (./hand.ts, as insideRing and
  // ./clip.ts read it); none standing, nothing moves. A helper not yet inside comes in through the wall as
  // built: the point he seeks lies inside it. MEASURED before the cure (tests/sim/enemies/
  // flanker-ring-wall.test.ts; tests/sim/weapons/steel_pulse_loop.test.ts, the wall's own bed): with the
  // knight pressed on the wall helper Pack Flankers stood beyond it. The stride's own hold: wallHeld, in
  // pursue. To undo: return `at` here.
  const ring = ringWall(state);
  if (ring === null) return at;
  const out = hypot(at.x - ring.x, at.y - ring.y);
  const most = ring.r - e.radius;
  if (!(out > most)) return at;
  const share = most > 0 ? most / out : 0;
  return { x: ring.x + (at.x - ring.x) * share, y: ring.y + (at.y - ring.y) * share };
}

function startTell(state: State, ctx: Ctx, e: Enemy, def: BodyDef, at: number, dx: number, dy: number): void {
  const ai = aiOf(e);
  const card = def.cards[at]!;
  const tick = state.clock.tick;
  ai.st = 'tell';
  ai.card = at;
  ai.until = tick + ctx.ticks(card.tellS);
  ai.dx = dx;
  ai.dy = dy;
  ai.fx = dx;
  ai.fy = dy;
  ai.hz = -1;
  e.vel = { x: 0, y: 0 };
  // A card that lays its mark lays it now, for the whole tell; a regular's lays none (CardDef.mark): its
  // strike's shape comes with the strike (strikeHazard, from think).
  if (card.mark) strikeHazard(state, ctx, e, card, 'tell');
  // Lingering Bile (l.550, "others claim on starting their authored parent attack"): a Marsh Leech claims
  // its deposit as its rush is told; of a pair once, at the first cut's tell.
  if (card.kind === 'lane') claimBile(state, ctx, e);
}

/**
 * A lane between two distances along it from its locked origin: the card's rectangle of the lane's width
 * between them, square at its two ends (ENEMIES-behaviours.md l.40, "a lane is length by width"; l.133,
 * "clipping its feet-side edge at the locked origin"; the manager's BUILD-36, "a lane hurts and is painted as
 * its card's rectangle"; ./hand.ts, cardBox). What hurts, what is told and the hazard's mark are this one
 * rectangle, corner to corner (the keeper's row O778: the capsule that lay in it is gone). Nothing of it lies
 * behind `from`, past `to` or outside the width.
 */
function laneShape(ai: Pick<Ai, 'ox' | 'oy' | 'dx' | 'dy'>, from: number, to: number, width: number): BoxShape {
  return cardBox(ai.ox + ai.dx * from, ai.oy + ai.dy * from, ai.ox + ai.dx * to, ai.oy + ai.dy * to, width / 2);
}

/** The shape of a card's strike from a place along a bearing: its fan, or the whole of its lane. */
function cardShape(card: CardDef, x: number, y: number, dx: number, dy: number): AnyShape {
  return card.kind === 'cone'
    ? { kind: 'sector', x, y, rInner: 0, rOuter: card.reachL, dir: atan2(dy, dx), halfAngle: card.halfAngle }
    : laneShape({ ox: x, oy: y, dx, dy }, 0, card.reachL, card.widthL);
}

/**
 * What a card of the module's own would lay if its tell began on this tick, for Keep a way out (l.39): the
 * fan where the body stands, or the whole lane its cut crosses, from the tell's end through the strike.
 */
function cardLaid(state: State, ctx: Ctx, e: Enemy, card: CardDef, dir: Vec): Laid[] {
  const from = state.clock.tick + ctx.ticks(card.tellS);
  return [{ shape: cardShape(card, e.pos.x, e.pos.y, dir.x, dir.y), from, to: from + ctx.ticks(card.strikeS) }];
}

/** How far along its lane from the locked origin a body stands. */
function along(e: Enemy, ai: Ai): number {
  return (e.pos.x - ai.ox) * ai.dx + (e.pos.y - ai.oy) * ai.dy;
}

/**
 * The hazard of a card's strike, from the body's place along the locked bearing: laid in the tell as the
 * card's mark (live when the tell ends), or live on the strike's first tick for a card that lays no mark.
 * A lane's origin is locked where the body stands as the hazard is laid.
 */
function strikeHazard(state: State, ctx: Ctx, e: Enemy, card: CardDef, phase: 'tell' | 'live'): void {
  const ai = aiOf(e);
  // A rally: the next Graze strike of a linked regular takes rally_strike_class (./hand.ts, strikeClass).
  const cls = strikeClass(state, ctx, e, card.class);
  const { x, y } = e.pos;
  const { dx, dy } = ai;
  ai.ox = x;
  ai.oy = y;
  // In a tell the stage's end is the tick the hazard goes live; in a strike, the tick it ends.
  const liveAt = phase === 'tell' ? ai.until : state.clock.tick;
  const shape = cardShape(card, x, y, dx, dy);
  const hazard = addHazard(state, {
    ownerId: e.id, owner: 'enemies', attack: card.name, class: cls, phase,
    shape,
    liveAt, endAt: liveAt + ctx.ticks(card.strikeS), once: true, raw: rawOf(state, ctx, cls), own: {},
    // A card that lays no mark for this body (CardDef.mark, the data's): its blow says so to the picture.
    // A lane that lays its mark carries its card's rectangle as the mark (laneMark); a fan's mark is its shape.
    // The word of a lane's mark is the way of its tell (the contract's T50, DANGER_MARK_KINDS): 'chevrons' on
    // a lane the plan gives way A (the Cut-in an elite uses and the Crossing Pair, ENEMIES-behaviours.md l.48,
    // l.131, l.142; CardDef.chevrons), 'lane' on any other. The shape is a lane's either way.
    ...(card.mark
      ? (card.kind === 'lane' ? { mark: { kind: card.chevrons ? 'chevrons' as const : 'lane' as const, shape: laneShape({ ox: x, oy: y, dx, dy }, 0, card.reachL, card.widthL), from: state.clock.tick } } : {})
      : { mark: { kind: 'none' as const, shape, from: state.clock.tick } }),
  });
  ai.hz = hazard.id;
}

/**
 * The bearing of a new attack; null when the card's "When" does not hold. `solids`: those that stop the body.
 */
function aim(state: State, e: Enemy, card: CardDef, second: boolean, solids: readonly Solid[]): Vec | null {
  const ai = aiOf(e);
  const rider = state.rider.pos;
  const d = dist(e.pos, rider);
  if (d > card.rangeL || d < card.minL) return null;
  if (card.kind === 'cone') {
    if (second) {
      // "Second fan centred 35 degrees toward the side on which the first swing finished; never track after
      // lock" (ENEMIES-behaviours.md l.93). The first swing "drags from the weapon side to the far edge"
      // (l.82): it finishes on the far side from the weapon, which keeps its side of the screen in both
      // facings (plan.ts, weaponSide). So the fan turns toward the far side of the screen, whichever way the
      // rider went. Where the first bearing is straight up or down, the way the picture faces decides.
      const right = ai.dx > 0 || (ai.dx === 0 && (ai.face ?? 1) > 0);
      const a = atan2(ai.dy, ai.dx) + (right ? -weaponSide() : weaponSide()) * card.turn;
      return { x: cos(a), y: sin(a) };
    }
    return d > 0 ? { x: (rider.x - e.pos.x) / d, y: (rider.y - e.pos.y) / d } : { x: ai.fx, y: ai.fy };
  }
  // A lane: the first cut locks toward the predicted intercept, the second toward the rider where he is
  // (ENEMIES-behaviours.md l.129, l.142).
  if (!second) {
    // "After approaching the assigned half of the rider's facing line" (l.129; l.141, "assigned half"): the
    // body stands on its own side of that line.
    // PICK (l.129 does not say how near the half is approached): on its side of the line at all. To undo:
    // a least distance from the line here.
    const line = riderLine(state);
    const across = (e.pos.y - rider.y) * line.x - (e.pos.x - rider.x) * line.y;
    if (!(across * ai.side > 0)) return null;
  }
  const to = second ? rider : leadPoint(state, e);
  const len = dist(e.pos, to);
  const dir = len > 0 ? { x: (to.x - e.pos.x) / len, y: (to.y - e.pos.y) / len } : { x: ai.fx, y: ai.fy };
  // "If the intercept would cross a blocked surface, wait and use the next sampled location" (l.129); the
  // second cut: "recheck range, terrain and safe route; skip the follow-up if any fail" (l.141). The way to
  // the intercept, "clipped to the lane length", is asked of the solids and of a locked ring's wall.
  const reach = Math.min(len, card.reachL);
  if (clipShare(state, e, { x: dir.x * reach, y: dir.y * reach }, solids) < 1) return null;
  return dir;
}


/** The top of a body's tick: where it was, its first tick on screen, and what an event's body is told as it lands. */
function begin(state: State, e: Enemy): void {
  const ai = aiOf(e);
  const tick = state.clock.tick;
  e.prev = { x: e.pos.x, y: e.pos.y };
  if (e.onScreenTick < 0 && onScreen(state, e)) e.onScreenTick = tick;
  if (e.form === 'event' && tick === e.spawnTick && ai.lane !== 1) {
    // The director notes the tick a ring landed and the bearing of its open gap; a body of that landing asks
    // the contract's reading of it (ringGapAt) and keeps out of the gap (BALANCE.md l.326, "a 2 L gap always
    // open").
    const gap = ringGapAt(state, tick);
    if (gap !== null) {
      ai.gap = 1;
      ai.gx = gap.x;
      ai.gy = gap.y;
    }
  }
  if (e.form === 'event' && tick === e.spawnTick && ai.lane === 1) {
    // On a level with walls the director notes the tick a ground stampede landed and the length of its
    // crossing; a body of that landing asks the contract's reading of it (crossingAt) and runs that far
    // (runLane).
    const crossing = crossingAt(state, tick);
    if (crossing !== null) ai.laneLeft = crossing;
  }
}

/**
 * The push that waits (revision 1 of the contract, SharedStatus.push): left by a weapon or by enemies.push
 * after the class rules; the body's owner applies it at the top of its move and clears it.
 * PICK (BALANCE-build.md l.98 to l.112 give the distance, no time): what the clip leaves of it is applied
 * in one tick.
 * A guard for a writer that does not ask enemies.pushShare: an elite planted in a tell or a strike takes
 * its planted share of what waits (BALANCE-build.md l.112: "a pose written as planted has zero movement").
 * A push is applied here before the card moves on, so the pose is the one the asker saw: for a writer that
 * asked pushShare the guard changes nothing while the planted share is 0, as the data has it.
 */
function takePush(state: State, ctx: Ctx, e: Enemy, solids: readonly Solid[]): void {
  const shared = sharedStatus(e);
  if (!shared.push) return;
  // Then the clip (BALANCE-build.md l.112): along its own line, stopped at the wall of a locked ring and at
  // a solid of the field.
  // And, for a guard with a post, at the body it guards (row O2428; ./post.ts, roundShare).
  const round = postOf(e) ? guarded(state, ctx, e) : null;
  const clip = clipShare(state, e, shared.push, solids);
  const share = (planted(e) ? shareOf(state, ctx, e) : 1) * (round === null ? clip : Math.min(clip, roundShare(e.pos, shared.push, round)));
  e.pos = { x: e.pos.x + shared.push.x * share, y: e.pos.y + shared.push.y * share };
  delete shared.push;
}

/**
 * An elite that returns takes up the cooldowns it left with (ENEMIES-bosses.md l.71, "each keeping its own
 * health and attack timers"): the director hands the remainders back in the bag `left` as it spawns the body,
 * and each runs on from the end of the arrival's grace (ENEMIES-elites.md l.19: "arrival_grace_s 0.40 s,
 * resuming cooldown after grace"), the first tick the body may start a card. Until then it starts none.
 */
function resume(state: State, ctx: Ctx, e: Enemy): void {
  const ai = aiOf(e);
  if (ai.left.length === 0 || !graceOver(state, ctx, e) || !onScreen(state, e)) return;
  const tick = state.clock.tick;
  ai.cds = ai.left.map((left, i) => Math.max(ai.cds[i] ?? 0, tick + left));
  ai.left = [];
}

/** A tick of a freeze or a stun: the body neither moves nor attacks, and its clocks stand (ENEMIES-elites.md l.20). */
function standStill(state: State, ctx: Ctx, e: Enemy): void {
  const ai = aiOf(e);
  const tick = state.clock.tick;
  // The arrival grace is a clock of the body: a tick the body is held inside it is no tick of the grace
  // (graceOver; BUILD-57, point 10 (c)). A grace that has ended, or has not begun, takes nothing.
  if (e.onScreenTick >= 0 && !graceOver(state, ctx, e)) {
    ai.graceHeld = ai.graceOf === e.onScreenTick ? (ai.graceHeld ?? 0) + 1 : 1;
    ai.graceOf = e.onScreenTick;
  }
  // A Summoner's child: the grace of its appearance is a clock of the body too, and stands with it.
  holdSummon(state, e);
  ai.until += 1;
  ai.cds = ai.cds.map((c) => (c > tick ? c + 1 : c));
  // A land rule's step that the hold caught stands with the body (Fae Glamour, l.597, "Freeze pauses a
  // regular or elite's step at its current pose and progress"): its place is kept through the hold.
  if (ai.ruleStep === tick - 1) ai.ruleStep = tick;
  // The far removal's delay (cleanUp, BALANCE-feel.md l.400) is a clock of the body: it stands with it (LR80).
  if (ai.far >= 0) ai.far += 1;
  // A rally's link on this body is a clock of the linked body (LR80; ENEMIES-behaviours.md l.414): its end
  // stands with it, in the module's record, on the body for the scene (contract 3, E5) and in the Banner
  // hand's record (ai.rally).
  if (tick < ai.rallyUntil) {
    ai.rallyUntil += 1;
    if (e.rallyUntil !== undefined) e.rallyUntil = ai.rallyUntil;
  }
  const link = e.ai['rally'] as { until?: number } | undefined;
  if (link && typeof link.until === 'number' && tick < link.until) link.until += 1;
  const h = hazardOf(state, ai);
  if (h && h.phase !== 'spent') {
    h.liveAt += 1;
    h.endAt += 1;
  }
  e.vel = { x: 0, y: 0 };
}

/**
 * A stampede body keeps its heading and never tells. It crosses at the Sprint in place of its gait
 * (BALANCE-feel.md l.114, the row Event Stampede: 4.40 L/s, the Sprint of BALANCE.md l.86; the manager's
 * ruling 4 of Dec 2, 2026, 10:43 PM MT); what slows a body slows it as before.
 */
function runLane(state: State, ctx: Ctx, e: Enemy, solids: readonly Solid[]): void {
  const ai = aiOf(e);
  const dt = 1 / ctx.data.stepHz;
  const speed = gaitSpeed(ctx.data, GAITS.indexOf('Sprint')) * e.slowMult;
  // On a level with walls the crossing has an end (the manager's reading of Dec 4, 2026, BUILD-41A 4 (a):
  // "the whole group past the far view edge as locked and inside the walls at the crossing's end ... a body
  // pressed to a wall in view is neither" harmless nor outside the screen): the director gives the group
  // the length of its crossing (begin), and the last step is cut to end on it.
  const left = ai.laneLeft;
  // PICK (the manager's reading names the crossing's end and not what a body does there; on an Open Field a
  // stampede's body runs on and leaves by the far removal, BALANCE-feel.md l.400, "leaves with no reward"):
  // on the tick after it reached its crossing's end the body leaves the same way, with no reward, as a Crow
  // Sweep's flock does (crow.ts). To undo: `ai.lane = 0` here, and the body goes on as its role.
  if (left !== undefined && left <= 0) {
    enemies.remove(state, ctx, e.id, 'silent');
    return;
  }
  const share = left === undefined || speed * dt <= left ? 1 : left / (speed * dt);
  e.vel = { x: ai.fx * speed * share, y: ai.fy * speed * share };
  const from = e.pos;
  // A ground body of a stampede slides past a solid in its lane and keeps its heading.
  e.pos = moveRound(solids, e.pos.x, e.pos.y, e.radius, e.vel.x * dt, e.vel.y * dt);
  if (left === undefined) return;
  // The last step ends on the crossing's end. A body that made no way on this tick (a solid it cannot
  // round) has ended its crossing where it stands: none stands at a wall with its heading kept.
  const made = (e.pos.x - from.x) * ai.fx + (e.pos.y - from.y) * ai.fy;
  ai.laneLeft = share < 1 || (speed > 0 && made <= 0) ? 0 : left - made;
}

/**
 * The body a guard with a post guards, as the round place its walk keeps out of (./post.ts, wayPast): the
 * fight's own body (LA8-dawnreach-terrace.md l.170, the posts lie "on a square ... centred on the Hierarch";
 * the post is written by the fight's boss alone, the contract's R73), at the distance BALANCE-feel.md l.248
 * names for two centres ("at least `enemy_sep_factor` ... times `(body_rA + body_rB)` apart"). Null where no
 * body of a fight stands (the warning, the body fallen).
 */
function guarded(state: State, ctx: Ctx, e: Enemy): Round | null {
  const fight = state.boss;
  if (!fight || fight.enemyId < 0 || fight.enemyId === e.id) return null;
  const body = enemyById(state, fight.enemyId);
  if (!body || body.gone) return null;
  return { x: body.pos.x, y: body.pos.y, r: ctx.data.number('enemy_sep_factor') * (body.radius + e.radius) };
}

/**
 * A guard between its attacks (LA8-dawnreach-terrace.md l.170): "called guards do not run at the rider.
 * They take posts"; they "walk to their posts at their normal gait; a guard whose post lies within 2 L of
 * the knight waits where it is until the post is clear". On its post it stands and faces outward (l.171).
 * PICK (l.170 does not say when a walk has reached its post): the tick the post lies within one tick of
 * the body's stride and the way to it is free, the body is set on the post's very point; a body the crowd,
 * a push or its own card moved off it walks back the same way. To undo: `reach` below.
 * PICK (l.170 names no facing for a guard that walks or waits): walking, it faces the way it walks;
 * waiting, it faces as it did. To undo: the two lines that write `ai.fx`.
 */
function toPost(state: State, ctx: Ctx, e: Enemy, def: BodyDef, solids: readonly Solid[], post: Post): void {
  const ai = aiOf(e);
  const dt = 1 / ctx.data.stepHz;
  e.vel = { x: 0, y: 0 };
  if (onPost(e, post)) {
    ai.fx = post.face.x;
    ai.fy = post.face.y;
    return;
  }
  const d = dist(e.pos, post);
  const reach = speedOf(state, ctx, e, def) * dt;
  const was = e.pos;
  if (d <= reach) {
    // The last step: onto the point itself where nothing stands in the way (the post is clear of solids by
    // the addendum's rule 2); the knight near the post does not stop a step this short.
    if (clipShare(state, e, { x: post.x - was.x, y: post.y - was.y }, solids) < 1) return;
    e.pos = { x: post.x, y: post.y };
    ai.fx = post.face.x;
    ai.fy = post.face.y;
  } else {
    // "waits where it is until the post is clear".
    if (!post.clear) return;
    // Round the body it guards (row O2428), then round a solid as in any walk.
    const round = guarded(state, ctx, e);
    const straight = { x: (post.x - was.x) / d, y: (post.y - was.y) / d };
    const past = round === null ? straight : wayPast(was, post, straight.x, straight.y, d, round, ai.side);
    const way = wayRound(solids, e, ai, post, past.x, past.y, d);
    e.pos = moveRound(solids, was.x, was.y, e.radius, way.x * reach, way.y * reach);
    ai.fx = way.x;
    ai.fy = way.y;
  }
  e.vel = { x: (e.pos.x - was.x) / dt, y: (e.pos.y - was.y) / dt };
}

/**
 * True when a guard may begin a card where it stands (LA8-dawnreach-terrace.md l.170, "A guard starts no
 * tell while walking to a post"; l.171, "guards on their posts ... use their own attacks only outward"); a
 * body with no post always may.
 * PICK (l.170 speaks of a guard that walks, not of one that waits off its post): a guard that is not on its
 * post begins no tell, walking or waiting; "a tell already running when the square re-forms finishes where
 * it was locked" (l.170) is the card under way, which this does not touch. To undo: `onPost` here.
 */
function postLets(e: Enemy, dx: number, dy: number): boolean {
  const post = postOf(e);
  return !post || (onPost(e, post) && outward(post, dx, dy));
}

/**
 * The way of a chase that heads past the knight to a place beside him (the Pack Flanker's, goal()): straight
 * where the straight way crosses him nowhere, else round him.
 * RULED (the lead's wh21, Dec 10, 2026, 1:16 PM MT, on ENEMIES-behaviours.md l.26 and l.125): "May an
 * Elite-row body pass through a standing knight: in a walk or a run, NO, by l.26: soft body circles, a slide
 * sideways before a push ... a body that crosses his centre and comes out behind him is a fault"; "Where a
 * flanker built today walks on to the centre of a standing knight, that is against l.125 itself"; and the
 * chase's end at touch "stops no flanker short of his side point".
 * PICK (the ruling names the fault and no way round him; l.26 names the two circles of the crowd's
 * collision, the body's and `rider_body_radius_L`): the way keeps the body's circle off the knight's body
 * circle, the two radii together between the centres, and no farther off than the goal itself stands from
 * him (the side point is reached). Where the straight way comes nearer him than that, the body walks along
 * the tangent to that circle on the side of him the goal lies on (dead on him: the side picked on arrival,
 * as wayRound keeps a solid, l.25); a body already inside it walks square to the line to him, which takes it
 * out. A strike is not a walk and is not turned (l.133, l.144: the card carries the body), and a body its
 * rush left in him stands at its landed feet through its recovery as the card has it (l.134, l.141: "The
 * second starts at the landed feet") and walks out of him so, each step farther from his centre. His hit safety
 * turns nothing off (l.26 lets the mount pass through a body then; it asks no body to walk through him).
 * To undo: the call in pursue.
 */
function roundKnight(state: State, ctx: Ctx, e: Enemy, ai: Ai, to: Vec, straight: Vec, d: number): Vec {
  const knight = state.rider.pos;
  const keep = Math.min(e.radius + ctx.data.number('rider_body_radius_L'), dist(to, knight));
  const cx = knight.x - e.pos.x;
  const cy = knight.y - e.pos.y;
  // How far along the straight way he stands, and how far to its side.
  const along = cx * straight.x + cy * straight.y;
  const aside = cx * straight.y - cy * straight.x;
  if (!(keep > 0) || along <= 0 || along >= d || aside >= keep || aside <= 0 - keep) return straight;
  const dc = hypot(cx, cy);
  // The side of him the goal lies on; dead on him, the body's own. The sign of a zero is never read.
  const turn = aside > 0 ? 1 : aside < 0 ? -1 : ai.side;
  // The line to him (he is ahead on the way, so it has a length), and the tangent from the body to the
  // circle: that line turned, to the side of `turn`, by the angle whose sine is keep / dc. Inside the circle
  // (he rode on to it, or a card carried it there) the turn is a quarter: square to the line to him.
  const s = dc > keep ? keep / dc : 1;
  const c = Math.sqrt(1 - s * s);
  const lx = cx / dc;
  const ly = cy / dc;
  return { x: lx * c - ly * s * turn, y: ly * c + lx * s * turn };
}

/** What the rounding may leave of a body's circle beyond a wall's line, in L: a bound of the arithmetic (as ./clip.ts has it), no number of the game. */
const ROUNDING = 1e-9;

/**
 * Where a stride of a Pack Flanker's chase ends: as it was laid, or at the wall of a locked ring.
 * RULED (the lead's pb131, Dec 13, 2026, 5:04 AM MT, his pb129 (2) carried to the stride): "the wall holds
 * him from the first step on which he stands whole inside. In pursue, the stride of a Pack Flankers chase
 * ends no further out than his circle may stand inside the wall, where he stood whole inside before it; the
 * entry through the wall stays as built." MEASURED before it (tests/sim/enemies/flanker-ring-wall.test.ts,
 * the clip of the goal alone laid): one stride of the walk round a knight pressed on the wall (roundKnight)
 * ended beyond the wall.
 * PICK (the ruling names no way of the hold): the stride's end is brought straight toward the ring's middle
 * until his circle touches the wall from inside, as the goal is. To undo: the call in pursue.
 * PICK (pb131 (2), "the hold stands him inside by the very measure your test reads"): he stood whole inside
 * where his circle lay no more than the rounding beyond the wall's line; touching is inside (./hand.ts,
 * insideRing). The bring may leave him a rounding beyond the line: he is held so on the next stride too.
 * To undo: drop `+ ROUNDING`.
 */
function wallHeld(state: State, e: Enemy, was: Vec, to: Vec): Vec {
  const ring = ringWall(state);
  if (ring === null) return to;
  const most = ring.r - e.radius;
  if (hypot(was.x - ring.x, was.y - ring.y) > most + ROUNDING) return to;
  const out = hypot(to.x - ring.x, to.y - ring.y);
  if (!(out > most)) return to;
  const share = most > 0 ? most / out : 0;
  return { x: ring.x + (to.x - ring.x) * share, y: ring.y + (to.y - ring.y) * share };
}

/**
 * Pursuit at the body's gait: the motion of a body between its attacks.
 * A helper its boss stands still (O297; `Enemy.pausedUntil`, read through the contract's `pausedAt`;
 * LA4-scorched-wastes.md l.158, "pauses that opposite flank's guards"): it takes no step before the tick,
 * whatever else is said of it ("a paused body that is also sent stands until the pause ends", types.ts).
 * A helper its boss sends (O297; `Enemy.goTo`, read through the contract's `sentTo`; LA3-blighted-mire.md
 * l.141, "Already risen guards walk to the indicated bank"): the place stands for the rider as the goal of
 * the same walk, at the body's own gait, round a solid and in the room of the crowd as in its chase; the
 * last step ends on the very place, and it stands there until the word is taken off. Neither word is
 * written or taken off here.
 * PICK (the contract's words name no order between a post and a place; no boss writes both): a body with a
 * post keeps to its post. To undo: ask `sentTo` before `postOf` below.
 * PICK (LA3-blighted-mire.md l.141 names no facing for a guard that walks to a bank): walking, it faces the
 * way it walks, as a guard to its post does; standing on the place, the rider. To undo: the line that
 * writes `ai.fx` from `ux`.
 * PICK (the same line names no gait): its own, as in its chase. To undo: `reach` below.
 */
function pursue(state: State, ctx: Ctx, e: Enemy, def: BodyDef, solids: readonly Solid[]): void {
  const ai = aiOf(e);
  const dt = 1 / ctx.data.stepHz;
  if (pausedAt(e, state.clock.tick)) {
    e.vel = { x: 0, y: 0 };
    return;
  }
  const post = postOf(e);
  if (post) {
    toPost(state, ctx, e, def, solids, post);
    return;
  }
  const sent = sentTo(e);
  const to = sent ?? goal(state, e, def);
  const d = dist(e.pos, to);
  const reach = ai.wait === 1 ? 0 : speedOf(state, ctx, e, def) * dt;
  // The chase ends at touch (the keeper's row O969; the lead's ruling of Dec 10, 2026, 8:47 AM MT): a body
  // whose chase heads for the knight himself and whose circle is on his hurt circle (touching) takes no
  // stride: it stands on him no more. A body sent to a place or to a post is in no chase.
  // PICK (the ruling names "the chase"; ENEMIES-behaviours.md l.125 gives the Pack Flanker a goal that is
  // not the knight, "toward that side"): a body that heads past him to its side walks on through the touch
  // and is stopped nowhere short of its side point; its way goes round him (roundKnight, the lead's wh21).
  // To undo: drop `to === state.rider.pos` below.
  if (d > 0 && !(!sent && to === state.rider.pos && touching(state, ctx, e))) {
    const stepLen = Math.min(reach, d);
    // Straight at the goal where the way is clear; round the knight where a chase that heads past him would
    // cross him (roundKnight); round a solid that stands in it (wayRound), sliding along its edge
    // (moveRound).
    const straight = { x: (to.x - e.pos.x) / d, y: (to.y - e.pos.y) / d };
    const clear = !sent && to !== state.rider.pos ? roundKnight(state, ctx, e, ai, to, straight, d) : straight;
    const sx = clear.x;
    const sy = clear.y;
    const way = wayRound(solids, e, ai, to, sx, sy, d);
    const ux = way.x;
    const uy = way.y;
    const was = e.pos;
    const laid = stepRound(solids, was.x, was.y, e.radius, ux * stepLen, uy * stepLen);
    // The room of the crowd (./pack.ts): the stride as it was laid where it comes under no body's distance,
    // else turned along the body ahead, or not taken where the turn has no room.
    const roomed = pack ? packStep(pack, was, laid, solids, ux === straight.x && uy === straight.y ? to : null, way) : laid;
    // The wall of a locked ring holds the stride of a chase that heads past the knight (wallHeld, the
    // lead's pb131). To undo: `roomed` for the call.
    const held = !sent && to !== state.rider.pos ? wallHeld(state, e, was, roomed) : roomed;
    e.pos = held;
    e.vel = held === laid ? { x: ux * stepLen / dt, y: uy * stepLen / dt } : { x: (held.x - was.x) / dt, y: (held.y - was.y) / dt };
    if (sent && (e.pos.x !== sent.x || e.pos.y !== sent.y)) {
      ai.fx = ux;
      ai.fy = uy;
      return;
    }
  } else e.vel = { x: 0, y: 0 };
  const r = dist(e.pos, state.rider.pos);
  if (r > 0 && (d > 0 || sent)) {
    ai.fx = (state.rider.pos.x - e.pos.x) / r;
    ai.fy = (state.rider.pos.y - e.pos.y) / r;
  }
}

/**
 * Where an elite that fell behind comes back in (BALANCE-feel.md l.400; ENEMIES-elites.md l.18: "it re-enters
 * at the nearest clear camera edge alive"): the place of the ring round the view nearest where it stands,
 * the whole body spawn_ring_margin_L past the edge.
 * For an elite's entry the window's top edge counts as blocked (the manager's BUILD-41B, 6 (a), Dec 4, 2026;
 * the lead's order of 1:26 AM MT: "it passes to the next clear edge clockwise, with no draw more from the
 * stream; where no other edge is clear the top is taken as today (no elite is held back for this rule)";
 * the elite's arrival is a shown thing, the gold arrow, the arrival clip, the grace, and under the plates
 * none of it is seen). The top edge is the side of the ring that lies above the view's top, whole (the
 * lead's reading, as the director's aboveTop reads it): a nearest place whose middle is above the view's top
 * line passes to the right edge, then the bottom, then the left, as the player sees a clock's hand go.
 * PICK (the order names the edge and no place on it): on the edge it takes, the place nearest where the body
 * stands, an upright edge's held to the view's top line so that it is never above it. An edge is clear when
 * the field gives that place back unmoved (contract 2, freePlace) and the body's circle there lies inside
 * the level's walls (the same test the director's edgeBlocked makes). To undo: the three places below.
 */
function eliteBack(state: State, ctx: Ctx, e: Enemy): Vec {
  const v = state.view;
  const out = ctx.data.number('spawn_ring_margin_L') + e.radius;
  const hx = v.w / 2 + out;
  const hy = v.h / 2 + out;
  const x = Math.min(Math.max(e.pos.x, v.x - hx), v.x + hx);
  const at = { x, y: Math.min(Math.max(e.pos.y, v.y - hy), v.y + hy) };
  const top = v.y - v.h / 2;
  if (at.y >= top) return at;
  for (const place of [{ x: v.x + hx, y: top }, { x, y: v.y + hy }, { x: v.x - hx, y: top }]) {
    if (!insideBounds(state.field.bounds, place.x, place.y, e.radius)) continue;
    const free = ctx.modules.field.freePlace?.(state, ctx, place, e.radius);
    if (free === undefined || (free.x === place.x && free.y === place.y)) return place;
  }
  return at;
}

/**
 * True while a body's circle is on the knight's hurt circle: the touch of ENEMIES-behaviours.md l.27 ("Enemy
 * touch checks its body circle against `rider_hurt_radius_L` in `BALANCE-feel.md`, not against the rider's
 * larger terrain circle"), by the test the rider himself makes of it (src/sim/rider/index.ts, takeHits: the
 * centres no farther apart than the two radii together). Where a chase ends (pursue; the keeper's row O969).
 * PICK (the lead's ruling of Dec 10, 2026, 8:47 AM MT, "the chase ends at touch ... the touch itself stays
 * as ENEMIES-behaviours.md l.27 has it", names the touch and not which of the knight's two circles a chase
 * stops at; my own line to him had said the sum of the two body radii): the hurt circle, l.27's own. The
 * knight's body circle (`rider_body_radius_L`, l.26) is the larger of his two, and a body that stopped at it
 * would stand clear of the hurt circle: its touch would never land. To undo: the radius asked here.
 */
function touching(state: State, ctx: Ctx, e: Enemy): boolean {
  const dx = e.pos.x - state.rider.pos.x;
  const dy = e.pos.y - state.rider.pos.y;
  const reach = e.radius + ctx.data.number('rider_hurt_radius_L');
  return dx * dx + dy * dy <= reach * reach;
}

/**
 * True when a body may touch the rider on this tick: its arrival grace is over (BALANCE-feel.md l.399) and,
 * for a body a Summoner added, the grace of its appearance too (ENEMIES-behaviours.md l.367).
 */
function mayTouch(state: State, ctx: Ctx, e: Enemy): boolean {
  return graceOver(state, ctx, e) && !inSummonGrace(state, e);
}

/**
 * Briar Snags of the module's own carrier, the Briar Thrall (ENEMIES-behaviours.md l.539): the snag at the
 * tip of the fan that was just cut, from where the cut was locked along its bearing to its reach.
 */
function snagAtTip(state: State, ctx: Ctx, e: Enemy, card: CardDef): void {
  if (!carriesSnags(ctx, e)) return;
  const ai = aiOf(e);
  leaveSnag(state, ctx, hostOf(state, ctx), e, { x: ai.ox + ai.dx * card.reachL, y: ai.oy + ai.dy * card.reachL });
}

/**
 * The last completed movement of one of the module's own cards is over (LandRule.ended; l.546, l.568: "Only
 * the last completed movement of a pair"): a cone's end is its fan's tip, from where the cut was locked
 * along its bearing to its reach (Briar Snags' own anchor, and the land rules' of the list); a lane's is
 * the stopped feet. `blocked`: a solid or a root stopped the rush short.
 */
function cardEnded(state: State, ctx: Ctx, e: Enemy, card: CardDef, blocked: boolean): void {
  const ai = aiOf(e);
  if (card.kind === 'cone') snagAtTip(state, ctx, e, card);
  // Lingering Bile (l.550, "Marsh Leech can seed at the Cut-in landing point"; l.557, "only ... last linked
  // landing can make one"): the claimed deposit at the stopped feet; the rush's damage is over.
  else leaveBile(state, ctx, hostOf(state, ctx), e, e.pos, 0, blocked);
  const at = card.kind === 'cone' ? { x: ai.ox + ai.dx * card.reachL, y: ai.oy + ai.dy * card.reachL } : { x: e.pos.x, y: e.pos.y };
  rulesEnded(state, ctx, hostOf(state, ctx), e, { at, dir: { x: ai.dx, y: ai.dy }, card: card.heading, blocked });
}

/** One tick of one body of the module's own cards: its machine and its motion. `active` counts the attacks in progress by card name. */
function think(state: State, ctx: Ctx, e: Enemy, def: BodyDef, active: Map<string, number>, host: Host): void {
  const ai = aiOf(e);
  const tick = state.clock.tick;
  const dt = 1 / ctx.data.stepHz;
  begin(state, e);
  resume(state, ctx, e);
  const solids = solidsFor(state, ctx, e, def);
  takePush(state, ctx, e, solids);
  if (tick < e.stunUntil) {
    standStill(state, ctx, e);
    return;
  }

  const card = def.cards[ai.card]!;
  if (ai.st === 'tell' && tick >= ai.until) {
    ai.st = 'strike';
    ai.until = tick + ctx.ticks(card.strikeS);
    // A card that laid no mark in its tell: its strike's shape stands from this tick.
    if (!card.mark) strikeHazard(state, ctx, e, card, 'live');
  } else if (ai.st === 'strike' && tick >= ai.until) {
    ai.st = 'recover';
    ai.until = tick + ctx.ticks(card.recoveryS);
    ai.hz = -1;
    // Briar Snags (l.539, "Once per completed Hook ... Anchor at Hook fan tip"; l.546, "in a linked pair
    // only the last completed cut can leave a snag"): a single cut, or the second of a pair.
    if (!card.pair || ai.cut === 1) cardEnded(state, ctx, e, card, false);
  } else if (ai.st === 'recover' && tick >= ai.until) {
    const again = card.pair && ai.cut === 0 ? aim(state, e, card, true, solids) : null;
    const short = ai.cutShort === 1;
    delete ai.cutShort;
    // "Recheck range, terrain and safe route; skip the follow-up if any fail" (l.141): the second warning
    // asks the way out once, and is given up with none.
    if (again && roomFor(state, ctx, cardLaid(state, ctx, e, card, again))) {
      ai.cut = 1;
      startTell(state, ctx, e, def, ai.card, again.x, again.y);
    } else {
      // The first cut of a pair whose second does not follow was its last completed cut (l.546).
      if (card.pair && ai.cut === 0) cardEnded(state, ctx, e, card, short);
      ai.st = 'move';
      ai.cut = 0;
      // A tougher body waits the tougher tier's cooldown where its card names one (l.88, the Hook: "Tougher
      // tier ... with a 1.85 s recovery-to-next-tell cooldown"; ./reads.ts, tierNum: the body's own word).
      ai.cds[ai.card] = tick + ctx.ticks(tougher(e) && has(card.heading, 'tougher_cooldown_s') ? num(card.heading, 'tougher_cooldown_s') : card.cooldownS);
      const under = capCard(ctx, e, ai.card).name;
      active.set(under, (active.get(under) ?? 1) - 1);
    }
  }

  const grace = graceOver(state, ctx, e);
  if (ai.st === 'strike') {
    // A lane's strike carries the body the lane's length in the strike's ticks. A cone stands.
    if (card.kind === 'lane') {
      const step = card.reachL / ctx.ticks(card.strikeS);
      const was = along(e, ai);
      // "A solid obstacle ends travel and starts Recovery, without a second impact" (ENEMIES-behaviours.md
      // l.133; l.144, "stop at walls as in Cut-in"; l.25): the body goes as far along its line as it is free,
      // with no slide, and what is left of its hit is spent where it stops.
      // "If Root interrupts a travelling strike, stop the body, clear the unreached mark immediately and
      // enter Recovery at the stop point" (l.28; BALANCE-build.md LR80): a rooted body goes no step.
      const share = rooted(state, e) ? 0 : clipShare(state, e, { x: ai.dx * step, y: ai.dy * step }, solids);
      e.pos = { x: e.pos.x + ai.dx * step * share, y: e.pos.y + ai.dy * step * share };
      const h = hazardOf(state, ai);
      if (share < 1) {
        if (h && h.phase !== 'spent') h.phase = 'spent';
        ai.st = 'recover';
        ai.until = tick + ctx.ticks(card.recoveryS);
        ai.hz = -1;
        e.vel = { x: 0, y: 0 };
        // A rush that a solid or a root stopped is over where it stopped: of a pair the last, or the first
        // when no second follows (told at its recovery's end, with the note kept here).
        if (!card.pair || ai.cut === 1) cardEnded(state, ctx, e, card, true);
        else ai.cutShort = 1;
      } else {
        e.vel = { x: ai.dx * step / dt, y: ai.dy * step / dt };
        // "Move the front of a 0.52 L deep hurtbox along the lane, using the full width and clipping its
        // feet-side edge at the locked origin" (l.133): the box behind the leading edge, and with it the
        // ground the edge crossed on this tick (the swept test); never behind the origin, never past the
        // lane's length.
        // PICK (l.133 does not say where the body stands on its hurtbox): the leading edge is where the
        // body's centre is, since both go the lane's length in the strike's time; as the Charger's.
        const front = Math.min(along(e, ai), card.reachL);
        const rear = Math.max(Math.min(front - card.depthL, was), 0);
        if (h && h.phase !== 'spent' && front > rear) {
          const laid = laneShape(ai, rear, front, card.widthL);
          h.shape = laid;
          if (h.mark?.kind === 'none') h.mark.shape = laid;
          else if (h.mark) h.mark.shape = laneShape(ai, rear, front, card.widthL);
        }
      }
    }
    e.contact = false;
    if (ai.st !== 'strike') e.contact = mayTouch(state, ctx, e);
    return;
  }
  e.contact = mayTouch(state, ctx, e);
  if (ai.st !== 'move') return;

  if (ai.lane === 1) {
    runLane(state, ctx, e, solids);
    return;
  }

  // A land rule's step carries the body (LandRule.step; Fae Glamour, l.594): no card, no pursuit; "the real
  // carrier stays hittable, but causes no body touch" (l.597); the place it holds stays its own.
  if (rulesStep(state, ctx, host, e)) {
    e.contact = false;
    ai.ruleStep = tick;
    return;
  }
  // No step, or one that is over on this tick: its reservation ends (stepOver), and a card the body begins
  // now is the start StartGap counts from (startAnew).
  const stepped = stepOver(state, e);
  // A land rule marches the body (LandRule.march; Geometric Formation, l.606): its touch stands.
  if (rulesMarch(state, ctx, host, e)) return;

  // A new attack: on screen and clear of the HUD's strip (a body under it goes on in pursuit: "Waiting bodies
  // continue to reposition", l.38), the grace over, the card's cooldown over, its "When" true, a place under
  // its cap.
  if (grace && onScreen(state, e) && !underHud(state, e.pos, e.radius) && !heldBack(state, e)) {
    for (let at = 0; at < def.cards.length; at++) {
      const next = def.cards[at]!;
      if (tick < (ai.cds[at] ?? 0)) continue;
      // The card whose cap and count this one stands under: an elite's, its regular's (capCard).
      const under = capCard(ctx, e, at);
      if ((active.get(under.name) ?? 0) >= capOf(state, under)) continue;
      // A land rule's start, before the body's own feet are tested (LandRule.start; Fae Glamour, l.595, "test
      // the fully formed copy's position first, rather than requiring the original feet to be in range").
      if (anyRuleStarts() && rulesStart(state, ctx, host, e, () => {
        const from = aim(state, e, next, false, solids);
        return from ? cardLaid(state, ctx, e, next, from) : null;
      })) {
        // The rule waits (for a place: "keep approaching with the copy and try again normally"): no card
        // on this tick, the pursuit goes on.
        if (ai.place === undefined) break;
        // The rule took the place and began a step: nothing more on this tick.
        e.contact = false;
        ai.ruleStep = tick;
        return;
      }
      const dir = aim(state, e, next, false, solids);
      if (!dir) continue;
      // A guard of a square: from its post, and outward alone (./post.ts).
      if (!postLets(e, dir.x, dir.y)) continue;
      // A Shield Shove beside one in progress: on another approach alone (l.167).
      if (!approachLets(state, ctx, e, next, under, dir)) continue;
      // The land's place, asked last: a body that is refused goes on in pursuit ("Waiting bodies continue
      // to reposition", l.38).
      if (!takePlace(state, ctx, e, !next.mark, () => cardLaid(state, ctx, e, next, dir))) continue;
      if (stepped) startAnew(state, ctx, e);
      active.set(under.name, (active.get(under.name) ?? 0) + 1);
      startTell(state, ctx, e, def, at, dir.x, dir.y);
      return;
    }
  }
  pursue(state, ctx, e, def, solids);
}

/**
 * One tick of a body a hand plays (./frame.ts): the module keeps the body, the hand its cards. The module
 * takes the push, holds the body through a freeze or a stun (the stage's end, the cooldowns and the hazard
 * of `ai.hz` stand a tick; the hand's `hold` shifts the rest), sets the touch, and asks the hand: `busy`,
 * and the body is the hand's for the tick; `free`, and the module moves it in pursuit as any other.
 */
function thinkHand(state: State, ctx: Ctx, e: Enemy, def: BodyDef, hand: Hand, host: Host): void {
  const ai = aiOf(e);
  const tick = state.clock.tick;
  begin(state, e);
  // An elite that returns: the second hand keeps its timers in its own bag, so what was left goes back there
  // (the hand counts it on from the same tick as `resume` does); any other hand's stand in the module's bag.
  if (ai.left.length > 0 && hand === elites) {
    eliteBagOf(e, ai.left.length).left = ai.left.slice();
    ai.left = [];
  }
  resume(state, ctx, e);
  const solids = solidsFor(state, ctx, e, def);
  takePush(state, ctx, e, solids);
  if (tick < e.stunUntil) {
    standStill(state, ctx, e);
    hand.hold(state, ctx, e);
    return;
  }
  // A stampede body keeps its heading and never tells, whatever its behaviour; the Crow Sweep's flock is its
  // hand's from its first tick (its lane, its band and its flight: ./crow.ts).
  if (ai.lane === 1 && hand !== crowSweep) {
    e.contact = mayTouch(state, ctx, e);
    runLane(state, ctx, e, solids);
    return;
  }
  // The touch: the module's rule; a hand only takes it away (a strike, a dive, a body under the ground).
  e.contact = mayTouch(state, ctx, e);
  // A land rule's step carries the body (LandRule.step; Fae Glamour, l.594): the hand is not asked, the body
  // gives no touch (l.595) and the place it holds stays its own.
  if (rulesStep(state, ctx, host, e)) {
    e.contact = false;
    ai.ruleStep = tick;
    return;
  }
  // No step, or one that is over on this tick: as in `think` (stepOver, startAnew).
  const stepped = stepOver(state, e);
  // OWED O297, the hands' own walks (Hand.walks): where its boss stands this body still or sends it, the place
  // it stands on is kept before the hand is asked. The one reading of the two words: pausedAt and sentTo.
  const led = hand.walks === true && (pausedAt(e, tick) || sentTo(e) !== undefined) ? { x: e.pos.x, y: e.pos.y } : null;
  const says = hand.think(state, ctx, e, host);
  // A step a rule began on this tick (LandRule.start, through Host.ruleStart): as above.
  if (ai.ruleStep === tick) {
    e.contact = false;
    return;
  }
  // The card the hand began where the step ended: the start StartGap counts from (startAnew).
  if (stepped && ai.st !== 'move') startAnew(state, ctx, e);
  // No touch through a strike, as for the module's own cards: the strike's hazard is the hit.
  if (ai.st === 'strike') e.contact = false;
  if (e.gone) return;
  if (says === 'busy') {
    // PICK (src/sim/contract/types.ts, Enemy.goTo, "in place of its chase ... holds back no attack", and
    // Enemy.pausedUntil, "the feet alone, by its own walk"; LA3-blighted-mire.md l.141 and
    // LA4-scorched-wastes.md l.158 name guards and no hand): a hand's walk between two cards is the body's
    // walk, and the words take it; a card is not. So the hand is asked on every tick: a card it has under
    // way runs out as it stands, its travel with it (a dive's descent), and one it may begin it begins
    // (that it begins none is Enemy.holdAttackUntil, which hostOf's mayStart reads). Where it holds no
    // card after its answer, the step it took by its own walk is put back and the module's pursuit walks
    // the body: no step for a paused one, a stride at its own gait to the place for a sent one, and no
    // step on the place. The hand's word on the touch stands (a Flier walked so stays aloft, l.436).
    // To undo: `walks` off the hand.
    if (led === null || ai.st !== 'move') return;
    e.pos = led;
  }
  pursue(state, ctx, e, def, solids);
}

/**
 * The form a child is born in: a child of a fight's helper is a helper (ENEMIES-behaviours.md l.699,
 * "including anything those helpers spawn"); any other is a body of the waves.
 */
function childForm(parent: Enemy | null): 'helper' | 'regular' {
  return parent !== null && parent.form === 'helper' ? 'helper' : 'regular';
}

/**
 * True where a child of this build may be born: a ground body stands free there, by the field's own answer,
 * which holds it inside a map's wall; and no child, on the ground or aloft, is born past a wall the knight
 * cannot pass (the manager's BUILD-55, point 6 (f), Dec 4, 2026): the wall of a locked ring, and for a body
 * that flies the map's (ENEMIES-behaviours.md l.436, "cannot leave the playable world or cross an arena wall").
 */
function legalBirth(state: State, ctx: Ctx, def: BodyDef, pos: Vec): boolean {
  if (!insideRing(state, pos, def.radius)) return false;
  if (def.flies) return insideBounds(state.field.bounds, pos.x, pos.y, def.radius);
  const free = ctx.modules.field.freePlace?.(state, ctx, pos, def.radius);
  return free === undefined || (free.x === pos.x && free.y === pos.y);
}

/**
 * What the module lends the hands (./frame.ts, Host): each call is a rule of this file, so that a hand
 * writes no rule of the body twice.
 */
export function hostOf(state: State, ctx: Ctx): Host {
  const dt = 1 / ctx.data.stepHz;
  const defOf = (e: Enemy): BodyDef => bodyDef(ctx.data, e.body, e.form);
  const host: Host = {
    graceOver: (e: Enemy): boolean => graceOver(state, ctx, e),
    mayStart(e: Enemy): boolean {
      if (!graceOver(state, ctx, e) || !onScreen(state, e) || heldBack(state, e)) return false;
      // A guard of a square (./post.ts): a hand's card begins on its post alone, while the knight is on the
      // outward side of it (the hand locks its own bearing after: the knight's side stands for it).
      if (!postLets(e, state.rider.pos.x - e.pos.x, state.rider.pos.y - e.pos.y)) return false;
      // The second hand before it asks `place`: its card begins only while a place of the land is free, and
      // its body holds one by its stage (holdsPlace). Every other hand asks `place` itself.
      if (!byStage(e)) return true;
      const b = bookOf(state, ctx);
      return placesUsed(b, e) < b.budget;
    },
    place(e: Enemy, laid?: () => readonly Laid[]): boolean {
      // The HUD's guard for a hand's card (ENEMIES-behaviours.md l.37, "obscured by UI ... do not enter
      // wind-up"; the manager's BUILD-44, 1: "A support cast is no attack attempt"): a card that would lay a
      // shape that hurts does not begin while a part of its body's box is under the strip. No place is taken
      // and no claim noted: the body is not ready, as for StartGap.
      // PICK (BUILD-44, 3 orders "the hands' cards without the Rally" and names no measure of a card that is
      // no attack attempt): a card is bound when it says a shape that hurts to this asking; one that says
      // none (the Shield-Wall Rally, the Banner's call) is not.
      if (laid !== undefined && aiOf(e).place === undefined && !hudLets(state, e, laid)) return false;
      const card = handOf(e)?.card;
      return takePlace(state, ctx, e, card !== undefined && !isElite(e) && !marked(card(ctx, e), true), laid);
    },
    room: (_e: Enemy | null, laid: readonly Laid[]): boolean => roomFor(state, ctx, laid),
    hold: (e: Enemy, laid: readonly Laid[]): boolean => wayFree(state, ctx, e, laid),
    clear: (e: Enemy, laid: readonly Laid[]): boolean => hudLets(state, e, () => laid),
    follow: (e: Enemy, init: Omit<Hazard, 'id'>): Hazard | null => followUp(state, ctx, e, [init])?.[0] ?? null,
    rest: (e: Enemy, hazard: Hazard): void => {
      const rule = hazard.own['rule'];
      if (typeof rule === 'string') restSite(state, ctx, e, rule, hazard.card, hazard.shape, hazard.endAt, hazard.id);
    },
    cast: (e: Enemy, inits: readonly Omit<Hazard, 'id'>[]): Hazard[] | null => followUp(state, ctx, e, inits),
    ended: (e: Enemy, end: RuleEnd): void => rulesEnded(state, ctx, host, e, end),
    free: (e: Enemy): void => freePlace(e),
    stride(e: Enemy, gait: Gait): number {
      return gaitSpeed(ctx.data, gaitOf(state, ctx, e, GAITS.indexOf(gait))) * e.slowMult * dt;
    },
    raw: (cls: DamageClass): number => rawOf(state, ctx, cls),
    // The way of a body along a line: stopped where a push along it would be (./clip.ts: a solid of the
    // field for a ground body, the wall of a locked ring), with no slide.
    way: (e: Enemy, dx: number, dy: number): number => clipShare(state, e, { x: dx, y: dy }, solidsFor(state, ctx, e, defOf(e))),
    step(e: Enemy, dx: number, dy: number): number {
      const share = host.way(e, dx, dy);
      e.pos = { x: e.pos.x + dx * share, y: e.pos.y + dy * share };
      return share;
    },
    // One step of a hand's walk to a place (./frame.ts, Host.walk; row O3765): the pursuit's own way round a
    // solid (wayRound, with the turn it keeps in the body's bag) and its slide along the edge (moveRound),
    // neither written anew; the stride's hold at the wall of a locked ring (wallHeld).
    // PICK (the row names the way round and the slide; ENEMIES-bosses.md l.84, "Ours is a solid wall", names
    // no hand's walk): the wall holds the step as it holds a stride of a chase that heads past the knight,
    // since `step`, which the hands walked by until now, stops at it too (./clip.ts). To undo: `laid` for
    // `held` below.
    walk(e: Enemy, to: Vec, len: number, past?: boolean): number {
      const d = dist(e.pos, to);
      if (!(len > 0) || !(d > 0)) return 0;
      const solids = solidsFor(state, ctx, e, defOf(e));
      const was = e.pos;
      const way = wayRound(solids, e, aiOf(e), to, (to.x - was.x) / d, (to.y - was.y) / d, d);
      const reach = past ? len : Math.min(len, d);
      const laid = moveRound(solids, was.x, was.y, e.radius, way.x * reach, way.y * reach);
      const held = wallHeld(state, e, was, laid);
      e.pos = held;
      return dist(was, held) / len;
    },
    link(by: Enemy, targets: Enemy[], until: number, speedOnly: boolean, pushCap?: number): void {
      for (const o of targets) {
        if (o.owner !== 'enemies' || o.gone) continue;
        const ai = aiOf(o);
        // R130 (Enemy.rallyRefreshedAt, "Absent = no refresh has passed over this link"). PICK
        // (ENEMIES-behaviours.md l.428 and the word's own text name the link's end and the Banner's death,
        // and not a link that ran out by its time and is laid anew, where rallyUntil is written over and
        // never deleted): a link laid anew carries no refresh; the same body's link laid again while it
        // lasts (a refresh) keeps it. To undo: drop the line.
        if (ai.rallyBy !== by.id || !(state.clock.tick < ai.rallyUntil)) delete o.rallyRefreshedAt;
        ai.rallyUntil = until;
        // Contract 3, E5: the same tick on the body itself, for the scene's pennant; the rule reads the bag.
        o.rallyUntil = until;
        ai.rallyBy = by.id;
        ai.rallyHit = speedOnly ? 0 : 1;
        if (pushCap === undefined) delete ai.rallyPush;
        else ai.rallyPush = pushCap;
      }
    },
    unlink: (by: Enemy, targets?: readonly Enemy[]): void => unlink(state, by.id, targets),
    spawnChild(body: DataId, pos: Vec, parent: Enemy | null, small?: SmallChild, hpClass?: string): Enemy | null {
      // A Small Child is given its class by its own word (frame.ts, Host.spawnChild): the two together are a
      // caller's fault, and so is a class the data holds no health for; both are said before anything is born.
      if (small && hpClass !== undefined) throw new Error('Host.spawnChild: a Small Child names its class by `small`; `hpClass` is given with it');
      const classHp = hpClass === undefined ? null : ctx.data.number(`hp_${hpClass.toLowerCase()}` as SettingName);
      // A child of a fight's helper is a helper (ENEMIES-behaviours.md l.699: "including anything those
      // helpers spawn"); any other is a body of the waves.
      const form = childForm(parent);
      const def = bodyDef(ctx.data, body, form);
      // A birth its parent promised (Host.promise; BUILD-53, point 10 (b), "the count told is the count
      // born"): its place under the cap was taken at the tell, and it is spent here, the told place's own or
      // else the first.
      const told = parent !== null && !parent.gone ? birthsOf(parent) : [];
      if (told.length > 0) {
        let at = 0;
        for (let i = 0; i < told.length; i += PAIR) if (told[i] === pos.x && told[i + 1] === pos.y) at = i;
        told.splice(at, PAIR);
        if (told.length === 0) delete parent!.ai[BIRTHS];
        // PICK (the lead's BUILD-53, point 10 (c), "can a place valid at the tell be not free at the birth,
        // and what is shown then": yes, a solid can rise on it in the tell, a Sand Ridge's crest or a ring's
        // wall; ENEMIES-behaviours.md l.366 to l.369 and ENEMIES-elites.md l.21 say nothing of it): the
        // promised child is born at the field's nearest free place, and its circle stays where it was told.
        // To undo: `return null` where the place is not free, and the count born falls under the count told.
        if (!def.flies) pos = ctx.modules.field.freePlace?.(state, ctx, pos, def.radius) ?? pos;
        // BUILD-55, point 6 (f): "a child is never born where the knight cannot come to it, past a ring's
        // wall". The field's nearest free place knows no ring (contract 3B, freePlaceAlong: "NO wall, a
        // map's or a ring's: its caller holds the place to those").
        // PICK (no line says where the promised child goes when that place lies past the wall): it is
        // brought straight toward the ring's middle until its circle touches the wall from inside, and
        // from there on the same way to the first place the field leaves free (freePlaceAlong, "moved
        // straight toward the ring's middle to the first place where one may"). To undo: `return null`.
        const ring = ringWall(state);
        if (ring !== null && !insideRing(state, pos, def.radius) && (pos.x !== ring.x || pos.y !== ring.y)) {
          const out = hypot(pos.x - ring.x, pos.y - ring.y);
          const most = Math.max(0, ring.r - def.radius);
          const wx = (ring.x - pos.x) / out;
          const wy = (ring.y - pos.y) / out;
          const at = { x: ring.x - wx * most, y: ring.y - wy * most };
          pos = def.flies ? at : ctx.modules.field.freePlaceAlong?.(state, ctx, at, def.radius, wx, wy) ?? at;
        }
      } else {
        // The cap (./birthRoom): no child is born past it, nor in the room a warning or a cast has promised.
        if (birthRoom(state, null) === 0) return null;
        // The place is legal when a ground body stands free there (the field's own answer): a child is never
        // moved to another place, it is not born.
        if (!legalBirth(state, ctx, def, pos)) return null;
      }
      // PICK (ENEMIES-behaviours.md l.343, l.367 name a child's class and no health step of the minute): a
      // child takes the share of its class's health its living parent came with, the whole when none lives.
      const hpMult = parent !== null && parent.maxHp > 0 ? parent.maxHp / defOf(parent).hp : 1;
      const of = parent !== null ? parent.id : small ? small.of : -1;
      const child = enemies.spawn(state, ctx, { body, form, pos, hpMult: small ? 1 : hpMult, hp: null, slot: -1, ...(of >= 0 ? { parent: of } : {}) });
      const ai = aiOf(child);
      ai.parent = of;
      // A body born of another body carries no coin (ENEMIES-behaviours.md l.369, of a Summoner's summons:
      // "give no independent experience or loot"; l.343, of a Small Child; ENEMIES-elites.md l.21, of an
      // elite's: "zero experience, zero gold, zero chest"): it pays none at its death (paysNothing), so it
      // shows none while it lives. The lead's order en1 of Dec 9, 2026, 6:18 AM MT: the flag is cleared here,
      // after the birth, and the birth's draw on the coins' stream stands as every body's of the waves does
      // (enemies.spawn), so that no later draw of a run is moved.
      child.carriesGold = false;
      if (small) {
        // A Small Child (l.343): the class it is given, Walk, Graze on touch only, no experience, no coin.
        const size = small.hpClass.toLowerCase();
        child.hpClass = small.hpClass;
        child.maxHp = ctx.data.number(`hp_${size}` as SettingName);
        child.hp = child.maxHp;
        child.radius = ctx.data.number(`enemy_${size}_body_radius_L` as SettingName);
        child.hurtRadius = ctx.data.number(`enemy_${size}_hurt_radius_L` as SettingName);
        child.contactClass = 'Graze';
        ai.small = 1;
        // The tier of the brood (./splitter.ts, childClassOf): the child of a tougher body carries the word.
        if (small.tough) markTougher(child);
      } else if (hpClass !== undefined && classHp !== null && hpClass !== child.hpClass) {
        // A child of a class the caller names (ENEMIES-elites.md l.77, "Kennel Call raises Fodder Gargoyle
        // Hounds at Run speed with Pack Flanker pursuit and Cut-in").
        // PICK (ENEMIES-elites.md l.77 says "Fodder" of the hounds and, of their speed, pursuit and card, the
        // Gargoyle Hound's own; it names no size, and l.78 draws them by "reusing Gargoyle Hound arrival
        // frames"): the class is the health class alone: its word and its health, by the share a plain
        // child takes. The body's size, gait, touch and card stay the roster's (a Small Child, l.343, takes
        // its class's size: it is another thing). To undo: this branch; the roster's class then stands.
        child.hpClass = hpClass;
        child.maxHp = classHp * hpMult;
        child.hp = child.maxHp;
      }
      return child;
    },
    small: (e: Enemy): boolean => e.owner === 'enemies' && aiOf(e).small === 1,
    births(e: Enemy, child: DataId, sites: readonly Vec[]): Vec[] {
      const def = bodyDef(ctx.data, child, childForm(e));
      return sites.filter((p) => legalBirth(state, ctx, def, p)).slice(0, birthRoom(state, e)).map((p) => ({ x: p.x, y: p.y }));
    },
    promise(e: Enemy, child: DataId, sites: readonly Vec[]): Vec[] {
      const taken = host.births!(e, child, sites);
      if (taken.length === 0) delete e.ai[BIRTHS];
      else e.ai[BIRTHS] = taken.flatMap((p) => [p.x, p.y]);
      return taken;
    },
    hurt(target: Enemy, cls: DamageClass, by: Enemy | null, from?: Vec): boolean {
      // A part is broken by the rider alone (ENEMIES-elites.md l.540, "if the rider destroys the planted
      // Chime-Staff"): another body's blast leaves it.
      if (target.owner !== 'enemies' || target.gone || target.hp <= 0 || isPart(target)) return false;
      const dealt = Math.min(rawOf(state, ctx, cls), target.hp);
      target.hp -= dealt;
      // Contract 3, H13 (src/sim/contract/events.ts l.69, "one for each hit that lands"; l.75 to l.78, "a hit
      // no weapon of the rider dealt (the Sapper's blast, the Dead Fuse) says `source: 'enemy'` ...
      // `weapon` may be null on such a hit"; the lead's yes of Dec 4, 2026, 10:30 AM MT): the hit is told,
      // of no weapon, with what landed, where the struck body stands. No guard is asked and no kill is
      // told: what such a death pays is `fall`'s.
      // R113 (events.ts, enemyHit.from: "filled by a sender that lands a foe's hit with no request"): the
      // blast's middle where the strike names one, else the place of the body that hurt; a place of the
      // event's own. With neither the hit has no place to come from, and none is named.
      const place = from ?? (by ? by.pos : undefined);
      ctx.emit({
        type: 'enemyHit', id: target.id, weapon: null, amount: dealt, crit: false, pos: { x: target.pos.x, y: target.pos.y }, source: 'enemy',
        ...(place === undefined ? {} : { from: { x: place.x, y: place.y } }),
      });
      if (target.hp > 0) return false;
      fall(state, ctx, target, true);
      return true;
    },
    perish: (e: Enemy): void => fall(state, ctx, e, false),
    escape: (e: Enemy): void => enemies.remove(state, ctx, e.id, 'silent'),
  };
  // The land rules' say of a hand's aim and of its start: lent only while a rule of the list has one.
  if (anyRuleAims()) host.aim = (e: Enemy, heading: string, plain: Vec): Vec | null => rulesAim(state, ctx, host, e, heading, plain);
  if (anyRuleStarts()) {
    host.ruleStart = (e: Enemy, ready: () => readonly Laid[] | null): 'none' | 'wait' | 'step' => {
      if (!rulesStart(state, ctx, host, e, ready)) return 'none';
      if (aiOf(e).place === undefined) return 'wait';
      aiOf(e).ruleStep = state.clock.tick;
      return 'step';
    };
  }
  return host;
}

/**
 * R113 (src/sim/contract/events.ts, enemyHit.from): the place a foe's blow came from, for the event of a hit
 * this module lands: the request's own `from` where the request says `source: 'enemy'` and names a place,
 * as a place of the event's own (never the request's object); nothing on a foe's hit with no place, and
 * nothing on any other hit, whatever its request holds ("there the blow's way is from the knight, as
 * before, so no event of the knight's hits moves").
 */
function fromOf(hit: EnemyHit): { from?: Vec } {
  return hit.source === 'enemy' && hit.from !== undefined ? { from: { x: hit.from.x, y: hit.from.y } } : {};
}

/**
 * Contract 3A3 (src/sim/contract/types.ts, EnemyForm, 'part'; ENEMIES-elites.md l.551, l.554: the Chime
 * Caller's planted Chime-Staff): a part of the enemies' own, a thing an elite planted. It names the body
 * that holds it in `parent`; it never thinks, moves or touches, pays nothing, stands in no cap, and no
 * health of its own takes it off the field: what lands on it is handed to its holder's hand (Hand.partHit).
 */
function isPart(e: Enemy): boolean {
  return e.form === 'part';
}

/**
 * True for a body that pays nothing at its death: a fight's helper, a Summoner's summon, a Small Child. (A
 * part pays nothing either, and never comes here: no kill takes it, enemies.kill.)
 */
function paysNothing(e: Enemy): boolean {
  return e.owner !== 'enemies' || e.form === 'helper' || isSummon(e) || aiOf(e).small === 1;
}

/**
 * A death that is no kill of the rider's: a body at its own blast (Host.perish: ENEMIES-behaviours.md l.283,
 * "Self dies at S1 and leaves its normal experience and any assigned carrier gold, except in a no-drop fight
 * helper context. A self-detonation is not a rider kill"), or a body another body's strike killed
 * (Host.hurt, with `died`: its hand plays the cards of a death, as for a kill).
 * PICK (ENEMIES-behaviours.md l.59, "On health reaching zero ... drop the regular's ordinary class experience
 * gem at its feet"; l.283 says "not a rider kill" of the Sapper itself and nothing of the bodies its blast
 * kills): such a body leaves what the Sapper leaves, its gems and its coins where it fell, with no credit
 * of a kill: no event of a kill is sent, no count of the run's kills rises (the lead's word en22 of Dec 9,
 * 2026, 8:59 PM MT: the pick stands).
 * An elite so felled leaves nothing (ENEMIES-elites.md l.21, "Only an actual rider kill drops the elite's
 * reward: one upgrade chest ..., plus elite experience and `pouch` gold"; the lead's ruling en22: "an elite
 * felled by anything but the rider leaves none of the chest, the elite experience and the pouch gold"): the
 * field's drop is not asked for it (an elite's is its elite gem and its pouch, src/sim/field, drop), nor
 * the chest.
 */
function fall(state: State, ctx: Ctx, e: Enemy, died: boolean): void {
  if (e.gone) return;
  e.hp = 0;
  if (died) dies(state, ctx, e, null);
  leave(state, ctx, e);
  // Cinder Fall (l.590): "Death from an ally blast may start one only if it is a real gameplay death".
  if (died) {
    cinderFall(state, ctx, hostOf(state, ctx), e);
    rulesDied(state, ctx, hostOf(state, ctx), e);
  }
  if (!paysNothing(e) && !isElite(e)) ctx.modules.field.drop(state, ctx, e, false);
  noteDeparture(state, e, false, null);
}

/**
 * Soft separation (BALANCE-feel.md l.248): the centres of two bodies in pursuit are kept enemy_sep_factor
 * times the sum of their radii apart, each pushed no faster than enemy_sep_push_L_s. A body in a tell, a
 * strike or a recovery is anchored and is not moved. A body under the soil is no body of the crowd.
 */
function separate(state: State, ctx: Ctx, all: Enemy[], tick: number): void {
  // PICK (ENEMIES-behaviours.md l.462, "Underground, body has no contact and ordinary hits miss", says it of
  // the rider's touch and of hits and names no crowd; BALANCE-feel.md l.248 names "enemy centres"): a
  // Burrower under the soil is out of the separation both ways, neither pushed by the bodies above it nor
  // pushing them, so it comes to the point it travels to at its Run (l.462) and moves nothing it is not
  // seen to touch. To undo: this filter.
  const bodies = all.filter((e) => {
    if (handOf(e) !== burrower || !underground(e)) return true;
    // The crowd holds no body it does not meet.
    aiOf(e).wait = 0;
    return false;
  });
  const factor = ctx.data.number('enemy_sep_factor');
  const most = ctx.data.number('enemy_sep_push_L_s') / ctx.data.stepHz;
  let cell = 0;
  for (const e of bodies) cell = Math.max(cell, e.radius * 2 * factor);
  if (cell <= 0) return;
  // A grid of cells as wide as the widest pair: a body meets only the bodies of its cell and the eight round it.
  const n = bodies.length;
  const xs = bodies.map((e) => e.pos.x);
  const ys = bodies.map((e) => e.pos.y);
  const rs = bodies.map((e) => e.radius);
  // Heavy weight pushes light weight, never the other way around (ENEMIES-behaviours.md l.26; the weights are
  // the pack's, pack.ts): of a pair the lighter body takes the whole parting, the heavier none.
  const light = oneWeight(ctx);
  const ws = rs.map((r) => weightOf(light, r));
  // RULED (the lead, Dec 10, 2026, 1:16 PM MT, under BALANCE-build.md l.94, LR80, "When a regular or an elite
  // freezes, its body and all its clocks stop"): the separation "moves no frozen body, the neighbour takes
  // the whole parting under the same cap, never through a wall or prop". The cap is the one below and the
  // solids are the move's own step after this one; a push of a weapon is taken in the body's thought
  // (takePush) and is not this step. Two held bodies are not parted while both are held.
  // PICK (BALANCE-build.md l.94, LR80, and the ruling name a Freeze; the one key the enemies read for a hold
  // is Enemy.stunUntil, "a freeze, a stun", and the body's thought stands still for either): a body held by
  // a stun is not moved by the crowd either. To undo: read the weapons' word of a Freeze here in place of
  // `stunUntil`.
  const stood = bodies.map((e) => tick < e.stunUntil);
  const cxs = xs.map((x) => Math.floor(x / cell));
  const cys = ys.map((y) => Math.floor(y / cell));
  // O2886 (the failing test: tests/sim/enemies/crowd-ends.test.ts, the weapons helper's): a body whose place
  // is no finite number has no cell, and the walk below over the cells beside an infinite one never ends,
  // since an infinite number plus one is itself.
  // PICK (BALANCE-feel.md l.248 names "enemy centres" and no body that stands nowhere; no call of the game
  // lays one): the tick refuses such a body by a throw that names it, so that the fault is told on the tick
  // it is made and no run goes on beside a body with no place. To undo: leave the body out of `bodies`
  // above in place of the throw.
  for (let i = 0; i < n; i++) {
    if (Number.isFinite(cxs[i]!) && Number.isFinite(cys[i]!)) continue;
    const e = bodies[i]!;
    throw new Error(`enemies.separate: body ${e.id} (${e.body}) stands at no finite place (${xs[i]!}, ${ys[i]!}); the crowd has no cell for it`);
  }
  const grid = new Map<number, number[]>();
  for (let i = 0; i < n; i++) {
    const key = cxs[i]! * GRID_SPAN + cys[i]!;
    const list = grid.get(key);
    if (list) list.push(i);
    else grid.set(key, [i]);
  }
  const px = new Array<number>(n).fill(0);
  const py = new Array<number>(n).fill(0);
  for (let i = 0; i < n; i++) {
    const ax = xs[i]!;
    const ay = ys[i]!;
    for (let gx = cxs[i]! - 1; gx <= cxs[i]! + 1; gx++) {
      for (let gy = cys[i]! - 1; gy <= cys[i]! + 1; gy++) {
        const list = grid.get(gx * GRID_SPAN + gy);
        if (!list) continue;
        for (const j of list) {
          if (j <= i) continue;
          const want = (rs[i]! + rs[j]!) * factor;
          let dx = xs[j]! - ax;
          let dy = ys[j]! - ay;
          if (dx >= want || dx <= -want || dy >= want || dy <= -want) continue;
          let d = Math.sqrt(dx * dx + dy * dy);
          if (d >= want) continue;
          const half = (want - d) / 2;
          if (d === 0) {
            // Two bodies on one spot part along the line of their ids: no draw, the same every run.
            dx = 1;
            dy = 0;
            d = 1;
          }
          // The part of the overlap each takes: half and half for one weight, all of it for the lighter;
          // none for a held body, whatever its weight, and all of it for its neighbour that is not held.
          const whole = half + half;
          const mine = stood[i]! ? 0 : stood[j]! ? whole : ws[i]! === ws[j]! ? half : ws[i]! < ws[j]! ? whole : 0;
          const its = stood[j]! ? 0 : whole - mine;
          px[i]! -= (dx / d) * mine;
          py[i]! -= (dy / d) * mine;
          px[j]! += (dx / d) * its;
          py[j]! += (dy / d) * its;
        }
      }
    }
  }
  for (let i = 0; i < n; i++) {
    const e = bodies[i]!;
    const ai = aiOf(e);
    const len = hypot(px[i]!, py[i]!);
    // PICK (BALANCE-feel.md l.248, "soft repulsion ... capped"): a body in pursuit that the crowd pushes at the
    // cap's full rate is held by the crowd and does not close in on the next tick, so a crowd packs at the
    // separation's distance and is not pressed into one spot.
    ai.wait = len > most ? 1 : 0;
    // A body in a tell, a strike or a recovery is anchored; so is a stampede body, which keeps its lane.
    // A held body took no share above: its `len` is nought.
    if (ai.st !== 'move' || ai.lane === 1 || len === 0) continue;
    // PICK (LA8-dawnreach-terrace.md l.170 to l.173 name no crowd round a post): a guard that stands on its
    // post is anchored there, as a body in a card is, so that the square holds its shape; the bodies round
    // it give way. To undo: this line.
    const post = postOf(e);
    if (post && onPost(e, post)) continue;
    // A helper its boss stands still (O297, `Enemy.pausedUntil`: "on every tick before it the body does
    // not walk"): the crowd shifts it no more than its own feet do; the bodies round it give way. A push
    // or a carry of the rider's is not this step and moves it as on any tick.
    if (pausedAt(e, tick)) continue;
    const k = Math.min(len, most) / len;
    const to = { x: e.pos.x + px[i]! * k, y: e.pos.y + py[i]! * k };
    // A guard on the way to its post is not pushed into the body it guards (row O2428; ./post.ts, keptOut).
    const round = post ? guarded(state, ctx, e) : null;
    e.pos = round === null ? to : keptOut(e.pos, to, round);
  }
}

/** The key of a hazard's own bag that a strike held with its body carries: the ticks it had been live when the hold caught it. */
const HELD_AGE = 'heldAge';

/** What the move knows of the held bodies before they think: who is held, and the end of each live hazard of theirs. */
interface HeldStrikes { makers: Set<number>; ends: Map<number, number> }

/** The bodies held on this tick (`think` reads the same) and the ends of their live hazards, before any body thinks. */
function heldStrikes(state: State, all: readonly Enemy[], tick: number): HeldStrikes {
  const makers = new Set<number>();
  for (const e of all) if (tick < e.stunUntil) makers.add(e.id);
  const ends = new Map<number, number>();
  if (makers.size > 0) for (const h of state.hazards) if (h.owner === 'enemies' && h.phase === 'live' && makers.has(h.ownerId)) ends.set(h.id, h.endAt);
  return { makers, ends };
}

/**
 * A FROZEN BODY LANDS NO STRIKE. RULED (the lead, Dec 10, 2026, 1:16 PM MT, under BALANCE-build.md l.94, LR80,
 * "At the thaw the body, clocks and marks resume from the same point"): "a frozen body lands no strike, and
 * at the thaw the strike goes on from the same point. The touch of a frozen body stays as it is".
 * A live hazard that stands with its held body is one whose end the body's thought slid one step with the
 * hold (standStill, a hand's `hold`); a shot already loosed did not slide and flies on (LR80), and lands.
 * PICK (BALANCE-build.md l.94, LR80, names no way a live strike is kept from landing; the rider's step asks
 * the phase alone, and of the phases `tell` is the one that "cannot hurt yet", src/sim/contract/types.ts,
 * Hazard.phase): after the bodies thought, such a hazard is written back to the phase `tell` with `liveAt`
 * the next tick, the form of a mark held on the last tick of its tell: the time left to it neither grows
 * nor shrinks, its shape and its mark stand, and its end goes on sliding with the hold. The loop at the
 * head of `move` makes it live again on each tick and this pass takes it back while the body is held, so on
 * the first tick the body is not held it is live for the rider's step; there `liveAt` is set back so that
 * the strike is as old as when it was caught and one tick more, as if the hold had not been. A hold as a
 * stun holds a strike too (the PICK of `separate`). To undo: the two calls in `move`, and the rider's step
 * asks whether a live hazard's maker is held.
 * NOT CURED HERE: a Freeze is laid in the weapons' step, after this move; a hazard that is live on that
 * tick can land in the rider's step of the same tick (the enemies have no step between the two).
 */
function holdStrikes(state: State, tick: number, held: HeldStrikes): void {
  for (const h of state.hazards) {
    if (h.owner !== 'enemies' || h.phase === 'spent') continue;
    const age = h.own[HELD_AGE];
    const maker = held.makers.has(h.ownerId);
    const end = held.ends.get(h.id);
    // The elites' hand, at its own hold, takes a hazard that is live before its `liveAt` back to its tell
    // (./elites/play.ts, hold): a strike this pass caught on an earlier tick, written live on the next, is
    // such a one on every held tick after, and is the caught strike still, not one whose hold is over.
    // MET on the contract's ride of a Freeze (LA1.5, seed 20261202, a named elite held in its strike): read as
    // the hold's end, its `liveAt` sprang to and fro and it thawed older than it was caught
    // (tests/sim/enemies/freeze-elite-strike.test.ts).
    const stands = h.phase === 'live' || (h.phase === 'tell' && typeof age === 'number');
    if (maker && stands && end !== undefined && h.endAt === end + 1) {
      // Caught: how long it had been live (its `liveAt` slid with the hold, so this is its age a tick ago).
      if (typeof age !== 'number') h.own[HELD_AGE] = tick - h.liveAt;
      h.phase = 'tell';
      h.liveAt = tick + 1;
    } else if (typeof age === 'number') {
      // The thaw, or a hold that holds it no more: live from where it was caught.
      h.liveAt = tick - age - 1;
      delete h.own[HELD_AGE];
    }
  }
}

/**
 * A ring's gap (BALANCE.md l.326): a lane ev_ring_gap_L wide from the rider out along the gap's bearing stays
 * free of the ring's bodies as the ring closes. A body in pursuit that stands in it is set at its nearer side.
 * RULED (the lead, Dec 10, 2026, 1:57 PM MT, as the enemies' builder gave it, under BALANCE-build.md l.94,
 * LR80, "its body and all its clocks stop"): a held body is left where it stands, so the lane is not open
 * where a body is frozen in it. A hold as a stun is read as a Freeze, by the PICK of `separate`.
 * RULED (the lead, Dec 10, 2026, as the enemies' builder gave it at 2:17 PM MT): "at the thaw a body inside
 * the lane is not set to its side in one step: it leaves to the nearer side by its own travel, or by a
 * shift no farther in a step than the cap of the separation; the manner is your pick".
 * PICK (BALANCE-build.md l.94, LR80, and BALANCE.md l.326 name no speed a thawed body leaves the lane at):
 * a body that stood held inside the lane carries the word `thaw` until it is out of it, and while it
 * carries it its set is no farther in a step than the separation's cap (BALANCE-feel.md l.248,
 * enemy_sep_push_L_s), toward the nearer side.
 * RULED (the lead's en42, Dec 10, 2026): "a body NOT held can also come into the lane at its middle ... if
 * your measure shows that, it takes the same cure". The measure showed it (the director's bed with a ring
 * due, three seeds, the knight still and ridden seven ways: a never-held body set as far as 1.19 L in one
 * step; the lane starts at the knight, so a body beside him is deep in it on the step he rides back past
 * it, or it walks in over the lane's start, or it ends a card it began there). So the hold carries no body
 * farther in a step than that cap, held before or not.
 * PICK (BALANCE.md l.326, "with a 2 L gap always open", and the ruling's "by its own travel, or by a shift
 * no farther in a step than the cap" together; neither names how the two meet): how deep a body stands in
 * the lane is how far it is from the lane's nearest edge, one of its two sides or its start at the knight.
 * After the hold a body stands no deeper than it stood before its step, in the lane as it lies now, less
 * the cap; one that stood out of the lane before its step stands out of it after. So the lane's edges hold
 * whole against a body's own walk and the crowd's push of that step (the body does not come in: no set is
 * seen), and a body found in the lane (the knight rode the lane over it, the weapons knocked it in, its
 * card or its Freeze ended there) leaves it by the cap a step, toward the edge it is nearest: its side,
 * or back over the lane's start. Where the knight rides across the lane's bearing faster than the cap,
 * the bodies on the side he rides at give way at the cap and stand for a while inside the lane's edge.
 * The word `thaw` changes no set now; it stands for the readers that ask it and goes when the body is out.
 * To undo: `was` is 0 for a body that carries no `thaw` (it is set out whole, as before).
 */
function holdGap(state: State, ctx: Ctx, bodies: Enemy[], tick: number): void {
  const half = ctx.data.number('ev_ring_gap_L') / 2;
  const most = ctx.data.number('enemy_sep_push_L_s') / ctx.data.stepHz;
  const rider = state.rider.pos;
  for (const e of bodies) {
    const ai = aiOf(e);
    if (ai.gap !== 1 || ai.st !== 'move') continue;
    const need = half + e.radius;
    const rx = e.pos.x - rider.x;
    const ry = e.pos.y - rider.y;
    const ahead = rx * ai.gx + ry * ai.gy;
    const lat = ry * ai.gx - rx * ai.gy;
    if (ahead <= 0 || lat >= need || lat <= -need) {
      // Out of the lane: a thawed body is as any other from here.
      if (ai.thaw !== undefined) delete ai.thaw;
      continue;
    }
    if (tick < e.stunUntil) {
      ai.thaw = 1;
      continue;
    }
    // How deep it stands, and how deep the place it stood on before its step lies (`prev`, the top of its
    // tick: begin), in the lane as it lies now.
    const aside = need - (lat < 0 ? -lat : lat);
    const deep = Math.min(aside, ahead);
    const shift = deep - Math.max(0, laneDepth(e.prev, rider, ai, need) - most);
    if (!(shift > 0)) continue;
    if (aside <= ahead) {
      // To its side; on the very middle the body's own side decides: the sign of a zero is never read.
      const to = lat > 0 || (lat === 0 && ai.side > 0) ? shift : -shift;
      e.pos = { x: e.pos.x - ai.gy * to, y: e.pos.y + ai.gx * to };
    } else e.pos = { x: e.pos.x - ai.gx * shift, y: e.pos.y - ai.gy * shift };
    if (shift === deep && ai.thaw !== undefined) delete ai.thaw;
  }
}

/** How deep a place of a body lies in a ring's open lane: how far from the lane's nearest edge, a side or its start at the knight; 0 out of it. */
function laneDepth(at: Vec, rider: Vec, ai: Ai, need: number): number {
  const rx = at.x - rider.x;
  const ry = at.y - rider.y;
  const lat = ry * ai.gx - rx * ai.gy;
  return Math.max(0, Math.min(need - (lat < 0 ? -lat : lat), rx * ai.gx + ry * ai.gy));
}

/**
 * A body leaves the field, whatever the way: a hand's body by its hand (its hazards, its links, what is left
 * of its cooldowns), any other by the module; then it is gone, and every link it laid is snapped.
 */
function leave(state: State, ctx: Ctx, e: Enemy): void {
  const hand = handOf(e);
  if (hand) hand.leave(state, ctx, e);
  else spendHazards(state, e.id);
  // Its place of the land's count leaves with it, and the births it promised ("A caster killed in its tell
  // ends the cast", BUILD-53, point 10 (d)).
  freePlace(e);
  delete e.ai[BIRTHS];
  e.gone = true;
  e.targetable = false;
  e.contact = false;
  unlink(state, e.id);
  // Contract 3A3: a part never outlives the body that holds it (ENEMIES-elites.md l.540, "Killing Chime
  // Caller ... also dissolves the planted staff harmlessly"): it leaves with no kill and no reward.
  if (!isPart(e)) {
    for (const o of state.enemies) if (o.owner === 'enemies' && !o.gone && isPart(o) && o.parent === e.id) enemies.remove(state, ctx, o.id, 'silent');
  }
}

/**
 * No minus zero is left in a body. A step of no length along a direction below zero gives one (a body held
 * still, a body slowed to nothing); the text of a save holds it as a plain zero, and the state would not come
 * back from that text as it went. Adding a zero makes a minus zero a plain one and leaves every other number
 * as it is; the sign of a zero is never read (the engine-math ruling).
 */
function plainZeros(e: Enemy): void {
  const ai = aiOf(e);
  e.pos.x += 0;
  e.pos.y += 0;
  e.prev.x += 0;
  e.prev.y += 0;
  e.vel.x += 0;
  e.vel.y += 0;
  ai.fx += 0;
  ai.fy += 0;
  ai.dx += 0;
  ai.dy += 0;
  ai.gx += 0;
  ai.gy += 0;
}

/**
 * The side a body is given at its birth, 1 or -1 (`Ai.side`).
 * A Pack Flanker takes the side other than that of the member of its pack that arrived last before it and is
 * still on the field (ENEMIES-behaviours.md l.125, "alternating members by arrival order"; row O2253): the
 * ids are given to every body of the field in one row, so a pack that arrives among other bodies took, by
 * the id's parity, ids all odd or all even and stood whole on one side of the knight's line.
 * PICK (ENEMIES-behaviours.md l.125 names "members" and no pack; the contract gives the enemies no bag of
 * their own in the state to keep a count in): a pack is the living Pack Flankers of one body and one form
 * (the regulars of a wave; an elite or a helper of the same body is no member of theirs), and the order is
 * read off the living, so a member that falls leaves the pack even again at the next arrival. A member with
 * no living fellow, and every body that is no Pack Flanker (its side is the one "picked on arrival" of l.25,
 * which nothing alternates), keeps the side of its id's parity as before. To undo: `id % 2 === 0 ? 1 : -1`
 * for every body, at the one place this is called.
 */
function packSide(state: State, role: string, request: SpawnRequest, id: number): number {
  const own = id % 2 === 0 ? 1 : -1;
  if (role !== 'Pack Flanker') return own;
  let last: Enemy | null = null;
  for (const o of state.enemies) {
    if (o.gone || o.owner !== 'enemies' || o.body !== request.body || o.form !== request.form) continue;
    if (last === null || o.id > last.id) last = o;
  }
  return last === null ? own : -aiOf(last).side;
}

/**
 * The machine of a body as it is born (enemies.spawn) and as a take-up from the store lays it anew
 * (enemies.resumed): in no card, every cooldown over, with the way it faces, its side and its slot. One
 * maker, so that the two never part; the keys stand in the order they stood in at the birth.
 */
function newAi(cds: number[], fx: number, fy: number, side: number, slot: number): Ai {
  return {
    st: 'move', until: 0, cds, card: 0, cut: 0, dx: 0, dy: 0,
    fx, fy,
    side,
    slot, ox: 0, oy: 0, far: -1, hz: -1, rallyUntil: 0, rallyBy: -1, rallyHit: 0, lane: 0, wait: 0, gap: 0, gx: 0, gy: 0, left: [], round: 0, roundOf: -1,
  };
}

export const enemies: EnemiesModule = {
  init(): void {
    // Nothing to set: the lists start empty and every body carries its own machine.
  },

  move(state: State, ctx: Ctx): void {
    // The count of the land's places stands open for the tick's thought, and for no longer.
    book = openBook(state, ctx);
    try {
      const tick = state.clock.tick;
      // A facing another hand told since the last move (toldNoted), before anything here turns a body.
      for (const e of state.enemies) if (e.owner === 'enemies' && !e.gone && !isPart(e)) toldNoted(e);
      // A shot a step that is not this module's spent since the last clean-up, before any of this move's ends.
      shotsNoted(state, 'other');
      for (const h of state.hazards) {
        if (h.owner !== 'enemies') continue;
        if (h.phase === 'tell' && tick >= h.liveAt) h.phase = 'live';
        if (h.phase !== 'spent' && tick >= h.endAt) h.phase = 'spent';
      }
      // A body that returned takes up what a land rule kept on it (LandRule.keep), before any rule or hand thinks.
      for (const e of state.enemies) if (e.ai['note'] !== undefined) rulesTakeUp(e);
      // What lives apart from a body (a shot in flight, a pool, a brood that rises), before any body thinks.
      const host = hostOf(state, ctx);
      for (const { hand } of HANDS) hand.tick?.(state, ctx, host);
      // The land rules of the list (rules.ts), once a tick.
      rulesTick(state, ctx, host);
      // The bodies of this tick, the children of that step among them; a child born while the bodies think
      // (a Summoner's, a Splitter's at a death) thinks from the next tick on.
      // A part (contract 3A3) stands where it was planted: it is no body of the tick's thought or crowd.
      const all = state.enemies.filter((e) => e.owner === 'enemies' && !e.gone && !isPart(e));
      const hands = all.map((e) => handOf(e));
      const active = new Map<string, number>();
      all.forEach((e, i) => {
        const ai = aiOf(e);
        if (hands[i] === undefined && ai.st !== 'move') {
          const name = capCard(ctx, e, ai.card).name;
          active.set(name, (active.get(name) ?? 0) + 1);
        }
      });
      const crowd = openPack(ctx, all);
      pack = crowd;
      const strikes = heldStrikes(state, all, tick);
      all.forEach((e, i) => {
        // A body another body's card took from the field on this tick (a blast, a death) thinks no more.
        if (e.gone) return;
        const def = bodyDef(ctx.data, e.body, e.form);
        const hand = hands[i];
        crowd.now = i;
        if (hand) thinkHand(state, ctx, e, def, hand, host);
        else think(state, ctx, e, def, active, host);
        packMoved(crowd, i);
      });
      pack = null;
      holdStrikes(state, tick, strikes);
      const mine = all.filter((e) => !e.gone);
      separate(state, ctx, mine, tick);
      holdGap(state, ctx, mine, tick);
      // The crowd's push and the gap's hold never leave a ground body in a solid (BALANCE-feel.md l.326): each
      // is put straight out of any it stands in.
      for (const e of mine) {
        const def = bodyDef(ctx.data, e.body, e.form);
        const solids = solidsFor(state, ctx, e, def);
        if (solids.length > 0) e.pos = stepRound(solids, e.pos.x, e.pos.y, e.radius, 0, 0);
        plainZeros(e);
        const hand = handOf(e);
        const ai = aiOf(e);
        if (ai.fx > 0) ai.face = 1;
        else if (ai.fx < 0) ai.face = -1;
        setPose(state, ctx, e, def, hand);
        setAct(state, ctx, e, def, hand);
        // Contract 3, E4 (ENEMIES-behaviours.md l.163): the way the body faces, the one its guard is measured by.
        // A facing another hand told stands until that hand takes it away (toldNoted, O3479).
        if (ai.toldX === undefined || e.facing === undefined) e.facing = { x: ai.fx, y: ai.fy };
        settlePlace(state, ctx, e, def, hand);
      }
      heldByBounds(state, ctx, host);
      // The warning's clearing, before the shots' ends are noted: what it takes did not end.
      if (fieldClears(state, ctx)) {
        shotsCleared(state);
        effectsCleared(state);
        broodsCleared(state);
        blastsCleared(state);
      }
      // The arena's other boundary, the fight's end (l.517; landrule.ts, arenaOver): what its giant left goes.
      else if (arenaOver(state)) effectsCleared(state);
      // A shot spent since the move began was ended by the move: at a wall, at its reach or with its cast.
      shotsNoted(state, 'move');
    } finally {
      book = null;
      pack = null;
    }
  },

  cleanUp(state: State, ctx: Ctx): void {
    // The far removal (BALANCE-feel.md l.400): an ordinary body that is not attacking and lies
    // despawn_far_margin_L past the edge for despawn_far_delay_s leaves with no reward; an elite is never
    // removed, it comes back to the spawn edge with its health and its cooldowns.
    const tick = state.clock.tick;
    // Keep a way out: a start held for want of one is given up on the first tick its body asks no more
    // (its "When" fails, it is frozen, stunned or gone).
    for (const e of state.enemies) {
      if (e.owner !== 'enemies') continue;
      const ai = aiOf(e);
      if (ai.way === undefined || (!e.gone && ai.way >= tick)) continue;
      tellWay(state, ctx, 'cancelled');
      delete ai.way;
      delete ai.wayNext;
    }
    const margin = ctx.data.number('despawn_far_margin_L');
    const delay = ctx.ticks(ctx.data.number('despawn_far_delay_s'));
    for (const e of state.enemies) {
      // A part leaves with its holder alone (contract 3A3), never by the far removal.
      if (e.owner !== 'enemies' || e.gone || isPart(e)) continue;
      const ai = aiOf(e);
      // PICK (ENEMIES-behaviours.md l.29 removes a body the riding knight left behind; the Hierarch's card
      // names no guard that leaves): a guard that has a post is not left behind, however far past the edge
      // its post lies, and its count does not run. To undo: `postOf(e) !== undefined` here.
      // PICK (ENEMIES-behaviours.md l.29 removes "a regular that is not attacking" far past the edge; l.488
      // has the Plunderer leave a field with walls by a gate alone, "never through a wall or merely out of
      // view ... no disappearance short of it", and his gate may lie farther off than that margin): a
      // Plunderer between walls is not taken by the far removal. To undo: `gateRunner(state, e)` here.
      // And on any field (l.29, "Do not cull ... a Plunderer in its own escape sequence"; row O2466): a
      // runner whose escape has begun (plunderer.ts, escaping) is not culled: on the Open Field it leaves
      // by its escape alone, off the camera when its clock is over (l.488, "no disappearance short of it").
      // PICK (ENEMIES-behaviours.md l.29 goes on, "Never discard a chest elite: ... re-enter it", which is
      // no cull): an elite's coming back to the spawn edge stands as it was for an elite of that role in
      // its escape on the Open Field. To undo: `!isElite(e)` here.
      const spared = escaping(e) && !isElite(e);
      if (ai.st !== 'move' || postOf(e) !== undefined || gateRunner(state, e) || spared || pastEdge(state, e.pos, e.radius) <= margin) {
        ai.far = -1;
        continue;
      }
      if (ai.far < 0) ai.far = tick;
      if (tick - ai.far < delay) continue;
      if (e.form === 'elite' || e.form === 'namedElite') {
        e.pos = eliteBack(state, ctx, e);
        e.prev = { x: e.pos.x, y: e.pos.y };
        ai.far = -1;
        // "With a fresh edge cue and arrival grace" (ENEMIES-behaviours.md l.29; ENEMIES-elites.md l.18):
        // the grace counts again from the first tick it is back on screen, and it harms nothing by touch
        // until then.
        e.onScreenTick = -1;
        e.contact = false;
      } else enemies.remove(state, ctx, e.id, 'silent');
    }
    // Briar Snags: a Thorn Archer's bolt that ended on this tick leaves its snag, before the spent leave.
    if (state.hazards.some((h) => h.own['snag'] === true && h.phase === 'spent')) snagsWhereShotsEnd(state, ctx, hostOf(state, ctx));
    // The land rules of the list: a Skirmisher's shot that ended on this tick, before the spent leave.
    if (anyRuleEnds()) shotsEnded(state, ctx, hostOf(state, ctx));
    // The word of a shot's end (hazardEnded), before the spent leave.
    shotsOver(state, ctx);
    // A land rule hears of each hazard of its own that leaves (LandRule.spent; O771), whoever spent it: the
    // last word before the spent leave, so that what the lines above spent is named too.
    rulesSpent(state, ctx, () => hostOf(state, ctx));
    stampTells(state);
    if (state.enemies.some((e) => e.gone)) state.enemies = state.enemies.filter((e) => !e.gone);
    if (state.hazards.some((h) => h.phase === 'spent')) state.hazards = state.hazards.filter((h) => h.phase !== 'spent');
  },

  /**
   * O158, the enemies' half of the row's clause 2 (the contract's Resumable.resumed, called by the loop's
   * resumeRide alone, before the director's own door; game-plan/GAME-PLAN-exact-rules.md l.119, H1: "Do not
   * attempt to save moving attack shots or tell progress for resuming combat"; l.125, H4: "Respawn them with
   * their matching saved type and current health"; the row: "its id, kind and health kept; its strike in
   * progress, a status on it and a knock on it are dropped (\"a respawn by H4\")"). WHERE a body stands
   * after is the director's (src/sim/director/index.ts, resumed): this door moves none.
   * THE HAZARDS: every hazard of the enemies goes, whoever of them laid it (a body's strike, a shot in
   * flight, a pool, a brood's circle, a land rule's effect, an event's mark), and what stands in the field
   * for one is let go with it by its rule's own word (LandRule.spent: a ridge's crest).
   * PICK (H1 names "moving attack shots or tell progress" and no word for a thing that outlives its strike,
   * a pool or a birth told): each is a thing of a strike and goes too; a child told and not yet born is not
   * born. To undo: keep the hazards whose `own.stays` is true.
   * PICK (no line says whether a hazard dropped at a take-up ended): it was cancelled, not ended, as at the
   * field's clearing in a boss's warning (move, above): no shot is said to have missed, no land rule is told
   * an end, no beat is sent. To undo: note the shots (shotsNoted) and say their ends before they go.
   * THE BODIES, in the list's order: a part (contract 3A3) goes with the strike that planted it, by the
   * module's own silent removal. PICK (H4 speaks of enemies; a part is "a thing an elite planted", no body
   * of the field, and its card's state goes with the card): to undo, keep it and its holder's bag.
   * Every other body of the module keeps what it IS (its id, body, role, class, form, sizes, health, touch
   * class, coin, birth tick, parent and tier; the words a boss wrote on it are the boss's) and is given the
   * bag of a body newly born (newAi), with the side and the slot it came with, the way it faces, and what it
   * is by its birth: a child's parent, a Small Child's word, a summon's. Its hand copies what is its own
   * (Hand.anew). The status bag, a knock in it, a slow and a stun go; it stands still, may be hit, touches
   * nothing until its move says so, and its arrival's grace counts anew from when it is next seen.
   * PICK (the row says "a status on it" is dropped; `Enemy.shown` is the weapons' word of the statuses a
   * body shows, written from the bag this door empties): it is taken off with them, so that the state a
   * take-up gives shows no status that is not there; the weapons write it again on their next step. To
   * undo: leave the key.
   * PICK (the row names a strike, a status and a knock; a body carries more that is neither: a stampede's
   * kept heading, a ring's gap, a file's word, a rally's link, a land rule's note, a place of the land's
   * count): each belongs to an arrival or a card that is not restored and goes with the old bag; the body
   * goes on by its role alone. To undo: copy the word in the loop below.
   * It gives out no number, draws from no stream, sends no event and pays nothing.
   */
  resumed(state: State, ctx: Ctx): void {
    for (const h of state.hazards) if (h.owner === 'enemies' && h.phase !== 'spent') h.phase = 'spent';
    rulesSpent(state, ctx, () => hostOf(state, ctx));
    state.hazards = state.hazards.filter((h) => h.owner !== 'enemies');
    for (const e of state.enemies.slice()) if (e.owner === 'enemies' && !e.gone && isPart(e)) enemies.remove(state, ctx, e.id, 'silent');
    state.enemies = state.enemies.filter((e) => e.owner !== 'enemies' || !e.gone);
    for (const e of state.enemies) {
      if (e.owner !== 'enemies') continue;
      const old = e.ai;
      const was = aiOf(e);
      const hand = handOf(e);
      const ai = newAi(hand ? [0] : bodyDef(ctx.data, e.body, e.form).cards.map(() => 0), was.fx, was.fy, was.side, was.slot);
      if (was.face !== undefined) ai.face = was.face;
      if (was.parent !== undefined) ai.parent = was.parent;
      if (was.small !== undefined) ai.small = was.small;
      e.ai = ai as unknown as Enemy['ai'];
      if (old['summon'] !== undefined) e.ai['summon'] = old['summon'];
      e.vel = { x: 0, y: 0 };
      e.slowMult = 1;
      e.stunUntil = 0;
      e.status = {};
      e.contact = false;
      e.targetable = true;
      e.onScreenTick = -1;
      delete e.pose;
      delete e.facing;
      delete e.act;
      delete e.shown;
      delete e.rallyUntil;
      delete e.rallyRefreshedAt;
      delete e.passesGates;
      hand?.anew?.(state, ctx, e, old);
    }
  },

  // R97 (src/sim/contract/modules.ts, EnemiesModule.promisedBirths; BUILD-53, point 10 (b)): the births the
  // casts that stand have promised and not yet borne, one for each place told. It reads and moves nothing.
  promisedBirths: (state: State): number => promisedBirths(state, null),

  spawn(state: State, ctx: Ctx, request: SpawnRequest): Enemy {
    const def = bodyDef(ctx.data, request.body, request.form);
    const maxHp = def.hp * request.hpMult;
    // A coin carrier (gold_carrier_share) is drawn for a body of the waves and of the events only: an elite
    // pays by its pouch and its chest, a helper pays nothing (ENEMIES-behaviours.md, Fight helpers).
    const carries = (request.form === 'regular' || request.form === 'event') && ctx.stream('gold.carrier').next() < ctx.data.number('gold_carrier_share');
    // A ground body is born clear of every solid (ENEMIES-behaviours.md l.29, "Skip blocked or unsafe
    // points"; contract 2, FieldModule.freePlace): the field gives the place nearest the one asked where the
    // body is free, the place itself when it is. A body that flies is left where it was asked.
    // A part (contract 3A3) is planted where its holder's card says: it blocks nothing and is not moved.
    const at = def.flies || request.form === 'part' ? request.pos : ctx.modules.field.freePlace?.(state, ctx, request.pos, def.radius) ?? request.pos;
    const toRider = { x: state.rider.pos.x - at.x, y: state.rider.pos.y - at.y };
    const len = hypot(toRider.x, toRider.y);
    const id = state.nextId.enemy;
    // Row O2253 (ENEMIES-behaviours.md l.125, "on the side assigned at spawn, alternating members by arrival
    // order"; the lead's ruling en44 of Dec 10, 2026: "a packs sides alternate by the order of its own
    // arrivals (l.125), not by the parity of the id"): packSide, above.
    const ai = newAi(def.cards.map(() => 0), len > 0 ? toRider.x / len : 1, len > 0 ? toRider.y / len : 0, packSide(state, def.role, request, id), request.slot);
    const e = addEnemy(state, {
      body: request.body, role: def.role, hpClass: def.hpClass, form: request.form, owner: 'enemies',
      pos: { x: at.x, y: at.y }, prev: { x: at.x, y: at.y }, vel: { x: 0, y: 0 },
      radius: def.radius, hurtRadius: def.hurtRadius, hp: request.hp ?? maxHp, maxHp,
      spawnTick: state.clock.tick, onScreenTick: -1, targetable: true, contact: false, contactClass: def.contactClass,
      slowMult: 1, stunUntil: 0, carriesGold: carries, gone: false, status: {}, ai: ai as unknown as Enemy['ai'],
    });
    // The word of the body (the contract's SpawnRequest.tougher, copied to Enemy.tougher here and nowhere
    // after): who asks says it, the director by its clock of the tier (ENEMIES-behaviours.md l.717 to l.719).
    if (request.tougher === true) markTougher(e);
    // A hand's body: its hand keeps each card's cooldown by the card's place in its own list, from one on.
    if (handOf(e)) ai.cds = [0];
    // Contract 3 (E1, SpawnRequest.heading; ENEMIES-behaviours.md l.117): the way the body rides in from its
    // edge. A body given one is a stampede body: it faces that way and keeps it (runLane; the Crow Sweep's
    // flock locks its lane along it, ./crow.ts).
    if (request.heading) {
      ai.lane = 1;
      ai.fx = request.heading.x;
      ai.fy = request.heading.y;
    }
    // Contract 3 (E2, SpawnRequest.parent): the body that summoned it, for whoever reads the field.
    if (request.parent !== undefined) e.parent = request.parent;
    ctx.emit({ type: 'enemySpawned', id: e.id, body: e.body, form: e.form, pos: { x: e.pos.x, y: e.pos.y } });
    return e;
  },

  damage(state: State, ctx: Ctx, hit: EnemyHit): EnemyHitResult {
    const e = enemyById(state, hit.enemyId);
    if (!e || e.gone) return { dealt: 0, killed: false };
    // The manager's BUILD-55, point 5 (Dec 4, 2026; it overturns the reading of ENEMIES-behaviours.md l.462
    // for a status alone): "a Bleed or a Burn pays each tick as it comes due, under ground as above it".
    // A tick of a status says so on the hit (contract 2, EnemyHit.kind 'status'): it lands on a body of
    // this module's that is not to be hit by a blow (a Burrower under the soil and in the first key of its
    // tell), and "a body that dies under ground dies a true death": the kill below is the one kill there
    // is, at the place the body is, the ripple's head, with its drop; its hand lets go of what it told
    // (Hand.leave) and it does not come up. A blow of any other kind, or of none, misses as before.
    // The manager's BUILD-57, point 3 (work/manager/BUILD-57.md l.20): "A TICK OF A BLEED OR A BURN PAYS ON A
    // BODY WHEREVER THE PLAN DOES NOT CALL THAT BODY INVULNERABLE, UNHITTABLE OR GONE. A body the player
    // cannot aim at is not by that a body that cannot be hurt." So a tick on a body of the boss's that is not
    // to be hit is handed on to the boss as a blow on one that is (3 (a): the unseen leap, the Skylord out
    // of the view), and the boss's answer is the answer: which of its states are invulnerable, leaving or
    // shielded (3 (b)) is the boss's and the lords' to say; this module knows none of them. A part outside
    // the time its card makes it a target "answers nothing, as built" (3 (c)), whoever's it is.
    if (!e.targetable && !(hit.kind === 'status' && !isPart(e))) return { dealt: 0, killed: false };
    if (e.owner === 'boss') return ctx.modules.boss.damage(state, ctx, e, hit);
    // Contract 3A3: what lands on a part of the enemies' is handed to its holder's hand, which keeps the
    // part's own health in its card's state; the part's `hp` is never read or spent here, and the holder's
    // health is not touched. The hand says how much of it landed.
    // PICK (src/sim/contract/types.ts, EnemyForm, 'part', "hands the damage dealt to the holder's hand":
    // no word of a part whose holder's hand takes none): the whole amount is told as dealt and nothing is
    // kept. To undo: the line of `landed` below.
    if (isPart(e)) {
      const asked = e.takenMult === undefined ? hit.amount : hit.amount * e.takenMult;
      const holder = e.parent === undefined ? undefined : enemyById(state, e.parent);
      const hand = holder && !holder.gone ? handOf(holder) : undefined;
      const landed = holder && hand?.partHit ? hand.partHit(state, ctx, holder, e, asked, hit, hostOf(state, ctx)) : asked;
      ctx.emit({
        type: 'enemyHit', id: e.id, weapon: hit.weapon, amount: landed, crit: hit.crit, pos: { x: e.pos.x, y: e.pos.y },
        ...(hit.smite === true ? { smite: true } : {}), ...(hit.shockSpent === true ? { shockSpent: true as const } : {}),
        ...(hit.source === undefined ? {} : { source: hit.source }),
        ...fromOf(hit),
        // T51 (events.ts, enemyHit.kind; SOUND.md l.166): a tick of a status says so, by the contract's one reading.
        ...hitKindTold(hit),
      });
      return { dealt: landed, killed: false };
    }
    // Contract 3, E7 (b) (ENEMIES-bosses.md l.485; ENEMIES-lords.md l.41): the share a boss or a lord wrote
    // on its helper stands before the guard's.
    let amount = e.takenMult === undefined ? hit.amount : hit.amount * e.takenMult;
    const def = bodyDef(ctx.data, e.body, e.form);
    const ai = aiOf(e);
    // The Captain's guard (ENEMIES-elites.md l.35; ENEMIES-behaviours.md l.163): up while he moves, rallies
    // and winds up, down in the recovery of his damaging card. The pose and the share are this module's; what
    // a guard takes is the contract's one reading (hits.ts, hitGuarded): a direct hit of a weapon that does
    // not pierce, from a place inside the frontal arc, is cut to the guard's share; an area hit, a tick of a
    // status, a hit that pierces and a hit from behind pass in full.
    // PICK (the lead's, Dec 2, 2026, 10:47 PM MT, on the manager's ruling of 10:43 PM MT, Part 1 point 1, which
    // leaves it to the build): a hit that says its kind and names no place it comes from passes in full. A hit
    // that fills nothing (a sender not yet on contract 2) is read as before: direct, from where the rider
    // stands.
    // The Heavy Shieldbearer's guard is the same guard by its behaviour (ENEMIES-behaviours.md l.163, "A guard
    // in motion or wind-up"; l.172, the Shield Shove's Recovery: "guard down"; l.183, the Braced Shove's:
    // "0.72 s unguarded"). Its facing follows the rider while it walks and stands still from the tell on
    // ("stops turning during a tell"), so a hit from its side in the wind-up passes in full.
    // PICK (ENEMIES-behaviours.md l.163 names motion and wind-up, l.172 the Recovery, and says nothing of the
    // Strike of 0.14 s between them): the guard stands through the Strike and falls with the Recovery, as the
    // Captain's does.
    // A named elite's cards are the second hand's, and so is the pose of his guard on this tick (GuardPose,
    // in its bag): down in the recovery of a card that opens him, up through his Rally's.
    const half = guardHalfOf(e, def);
    const pose = handOf(e) ? (e.ai['elite'] as unknown as EliteBag | undefined)?.guard ?? 'up' : ai.st === 'recover' ? 'down' : 'up';
    const up = half > 0 && pose === 'up';
    // The guard is centred on the body's facing (l.163): the way another hand told while it stands noted
    // (toldNoted, from this module's next move after the telling on), else the body's own keys.
    const way = ai.toldX !== undefined && e.facing !== undefined ? e.facing : { x: ai.fx, y: ai.fy };
    const guarded = up && hitGuarded(state, hit, e.pos, way.x, way.y, half);
    if (guarded) amount *= def.guardMult;
    const dealt = Math.min(amount, e.hp);
    e.hp -= dealt;
    // Contract 2: `guarded` on a hit the guard cut (the amount is what landed after it), `smite` as the
    // weapons gave it; each key is absent when it is not true.
    ctx.emit({
      type: 'enemyHit', id: e.id, weapon: hit.weapon, amount: dealt, crit: hit.crit, pos: { x: e.pos.x, y: e.pos.y },
      ...(hit.smite === true ? { smite: true } : {}), ...(guarded ? { guarded: true } : {}),
      // Contract 3A2 (EnemyHit.shockSpent): copied from the request as `smite` is; absent when not true.
      ...(hit.shockSpent === true ? { shockSpent: true as const } : {}),
      // Contract 3, H13 (EnemyHit.weapon: "the event enemyHit then carries `source: 'enemy'` too"): a hit no
      // weapon of the rider dealt says so on the event as on the request; absent when the request has none.
      ...(hit.source === undefined ? {} : { source: hit.source }),
      ...fromOf(hit),
      // T51 (events.ts, enemyHit.kind; SOUND.md l.166, "no sound for a tick of damage"): the request's kind is
      // told only where it says 'status', by the contract's one reading; absent on every blow.
      ...hitKindTold(hit),
    });
    const killed = e.hp <= 0;
    if (killed) enemies.kill(state, ctx, e.id, hit.weapon);
    return { dealt, killed };
  },

  kill(state: State, ctx: Ctx, enemyId: number, weapon: DataId | null): void {
    const e = enemyById(state, enemyId);
    if (!e || e.gone) return;
    // PICK (src/sim/contract/types.ts, EnemyForm, 'part', "never removes the part by `hp`"; the contract
    // names no kill of a part): a part is no body to kill: its holder's hand alone takes it off the field
    // (Host.escape), so a kill asked of it does nothing. To undo: this line.
    if (e.owner === 'enemies' && isPart(e)) return;
    e.hp = 0;
    // The snap of its links and the cards a death plays (a Split, a Dead Fuse), before the body's hand lets
    // it go.
    dies(state, ctx, e, weapon);
    leave(state, ctx, e);
    // A middle boss's death is its fight's end, an arena's boundary (ENEMIES-behaviours.md l.517; landrule.ts,
    // arenaOver): the boss ends the fight inside this very hit (it asks this kill and writes `state.boss`
    // null), so no tick of the rules reads its stage 'dying' or 'dead', and what the giant left goes here.
    // Before the death's own Cinder Fall, which is laid after the boundary and stands.
    if (e.owner === 'boss') effectsCleared(state);
    // Cinder Fall (l.583): "On an actual lethal hit ... once per corpse at its final feet", after the body
    // let go of what was its own; a removal never comes this way.
    cinderFall(state, ctx, hostOf(state, ctx), e);
    rulesDied(state, ctx, hostOf(state, ctx), e);
    state.stats.kills += 1;
    const minute = state.clock.minute;
    while (state.stats.killsByMinute.length <= minute) state.stats.killsByMinute.push(0);
    state.stats.killsByMinute[minute]! += 1;
    // A helper of a fight and a body of the boss pay nothing here (ENEMIES-behaviours.md, Fight helpers): the
    // fight pays once, by the boss module. Nor does a Summoner's summon (l.367: "no experience, coins or
    // chest") or a Small Child (l.343: "no experience and no loot").
    if (!paysNothing(e)) {
      ctx.modules.field.drop(state, ctx, e, true);
      if (e.form === 'elite' || e.form === 'namedElite') ctx.modules.chests.drop(state, ctx, { x: e.pos.x, y: e.pos.y }, 'elite');
    }
    // The lead's ruling on `credit`: true for every body the rider's weapons or effects kill, a boss-owned
    // body and a helper included; a removal the rider did not earn goes by remove() and sends no kill.
    // Contract 2: `burning` is the departure's own (noteDeparture reads the body's shared status); the key is
    // absent when the body did not die burning.
    const left = noteDeparture(state, e, true, weapon);
    ctx.emit({
      type: 'enemyKilled', id: e.id, body: e.body, form: e.form, weapon, credit: true, helper: e.form === 'helper',
      ...(left.burning === true ? { burning: true } : {}), pos: { x: e.pos.x, y: e.pos.y },
    });
  },

  remove(state: State, ctx: Ctx, enemyId: number, how: RemoveHow): void {
    const e = enemyById(state, enemyId);
    if (!e || e.gone) return;
    // An elite withdrawn keeps its attack timers (ENEMIES-bosses.md l.71): what is left of each cooldown stays
    // in its bag for the one who holds it; an attack under way is dropped.
    if (how === 'withdrawn') aiOf(e).left = aiOf(e).cds.map((c) => Math.max(0, c - state.clock.tick));
    // And what a land rule keeps on its carrier (LandRule.keep), read before the body lets go of anything.
    const note = how === 'withdrawn' ? rulesKeep(e) : null;
    leave(state, ctx, e);
    if (note !== null) e.ai['note'] = note;
    // The second hand keeps its timers in its own bag and writes what is left of each as it lets the body go.
    if (how === 'withdrawn' && elites.plays(e)) aiOf(e).left = eliteBagOf(e, 0).left.slice();
    // Ruling O14: at a boss warning a body on screen leaves its gems and coins where it fell, with no credit
    // of a kill. Every other way leaves nothing.
    // And a body that pays nothing at its own end leaves nothing at a clearing either (the lead's ruling of
    // Dec 9, 2026, 12:24 PM MT, row O2307; ENEMIES-elites.md l.69, "summoned hounds are cleared by the arena
    // boundary with no drops"; ENEMIES-behaviours.md l.59, "no-drop children, summons and fight helpers are
    // not ordinary wave bodies", l.343, l.369; BALANCE-build.md l.126, "no helper or no-loot child drops";
    // ENEMIES-bosses.md l.67 speaks of "every ordinary enemy"): the one question the kill and the fall ask.
    if (how === 'clearedOnScreen' && !isPart(e) && !paysNothing(e)) ctx.modules.field.drop(state, ctx, e, false);
    // No kill: the record says so (the far removal comes this way too).
    noteDeparture(state, e, false, null);
  },

  // The contract's enemies.pushShare (the lead's ruling of Dec 2, 2026, 8:01 PM MT): the share of a requested
  // push a body takes for its class and its pose on this tick (BALANCE-build.md l.100 to l.112). A number
  // from 0 to 1; the asker multiplies its distance by it once, then caps the product at control_push_cap_L.
  // It reads the body alone (a boss's body too) and moves nothing; it does not ask whether the body lives.
  // Contract 2 hands the place the push comes from as a fourth argument, for the cards that split the share
  // by side; no card this module reads by name splits it, so it is not taken.
  pushShare(state: State, ctx: Ctx, enemy: Enemy): number {
    return shareOf(state, ctx, enemy);
  },

  push(state: State, ctx: Ctx, from: Vec, radius: number, distance: number): void {
    // The recipient table of BALANCE-build.md l.98 to l.106 (shareOf: by class and by the pose of this
    // tick) and the cap of l.112: never more than control_push_cap_L in a tick; asked twice in a tick, the
    // longer stands. A body that takes none of it is left no push.
    if (distance === 0) return;
    const tick = state.clock.tick;
    const cap = ctx.data.number('control_push_cap_L');
    for (const e of state.enemies) {
      if (e.gone || e.hp <= 0) continue;
      const share = shareOf(state, ctx, e);
      if (share === 0) continue;
      const dx = e.pos.x - from.x;
      const dy = e.pos.y - from.y;
      const len = Math.sqrt(dx * dx + dy * dy);
      if (len > radius) continue;
      const d = Math.max(-cap, Math.min(cap, distance * share));
      // A body on the very point is sent the way the rider faces: the same every run.
      const ux = len > 0 ? dx / len : state.rider.facing;
      const uy = len > 0 ? dy / len : 0;
      const shared = sharedStatus(e);
      const has = shared.push;
      if (has && has.tick === tick && Math.sqrt(has.x * has.x + has.y * has.y) >= Math.abs(d)) continue;
      // `+ 0`: a pull along an axis would leave a minus zero in the state (plainZeros says why none is kept).
      shared.push = { x: ux * d + 0, y: uy * d + 0, tick };
    }
  },

  /**
   * The blows to come (the contract's EnemiesModule.toldBlows; the lead's order of Dec 7, 2026, 7:19 PM MT
   * and its correction of 7:20 PM, on the boss builder's J 89): an entry for each hurting shape that the
   * strike of a body in its tell will lay and that the tell did not lay. A card that lays no mark lays its
   * hazard on the strike's first tick (strikeHazard, from think), so through the whole tell nothing of it
   * stands in state.hazards; "On its first frame, a tell locks its origin, facing vector and endpoint"
   * (ENEMIES-behaviours.md l.37), so the blow can be said from that frame: the card's shape at the body's
   * place along the locked bearing, live on the tick the tell ends, for the card's strike.
   * Who has one: a body of the module's own cards in the tell of a card that lays no mark for it (the Hook,
   * the Cut-in, the Shield Shove of a regular); a body of a hand that says its own (Hand.told: the Back
   * Kick, the Shell Snap, the Single Bolt and the Acid Glob). A lane is its card's whole lane, as
   * strikeHazard lays it and as cardLaid gives it to Keep a way out; a shot the whole ground of its flight.
   * Who has none: a body that moves, strikes or recovers; a body that is gone (l.28, "Death cancels the
   * tell"); a part; a card that laid its mark in its tell.
   * A body held in its tell (a Freeze, a stun: Enemy.stunUntil) keeps its entry with the thaw counted in
   * (l.28, "it resumes from exactly there on thaw"): the tell's end stands one tick for each tick the body
   * is held (standStill), and the held ticks still to come after this tick's move are added, so the entry
   * says the tick the strike will be laid. It is counted from after the enemies' move of the tick, where
   * the boss asks it; asked before that move, a held body is read one tick early. It holds while no later
   * hand moves stunUntil: a second hold makes the blow later than said, a hold cut short sooner.
   * A hit and a root change nothing of an entry (l.28: "A normal flinch does not cancel or aim a strike";
   * "Root stops a regular's or elite's travel, not its tell"), and no push moves a body through the tell
   * of one of these cards (planted, above; Hand.planted). The shape is said from where the body stands on
   * the tick it is asked, as the strike lays it from where the body stands then.
   * It reads only: nothing of the state is written and no stream is drawn from.
   */
  toldBlows(state: State, ctx: Ctx): ToldBlow[] {
    const tick = state.clock.tick;
    const out: ToldBlow[] = [];
    for (const e of state.enemies) {
      if (e.owner !== 'enemies' || e.gone || isPart(e)) continue;
      const ai = aiOf(e);
      if (ai.st !== 'tell') continue;
      const liveAt = ai.until + Math.max(e.stunUntil - tick - 1, 0);
      const hand = handOf(e);
      if (hand) {
        for (const told of hand.told?.(state, ctx, e) ?? []) out.push({ ownerId: e.id, shape: told.shape, liveAt, endAt: liveAt + told.ticks });
        continue;
      }
      const card = bodyDef(ctx.data, e.body, e.form).cards[ai.card]!;
      if (card.mark) continue;
      out.push({ ownerId: e.id, shape: cardShape(card, e.pos.x, e.pos.y, ai.dx, ai.dy), liveAt, endAt: liveAt + ctx.ticks(card.strikeS) });
    }
    return out;
  },

  // R89's door (src/sim/contract/modules.ts, EnemiesModule: "the four calls by which a boss's body asks its
  // land's rule at an inherited attack ... the enemies' side fills them, each rule answering for the bodies
  // that carry it (a body that carries none is answered as if no rule stood)"; ENEMIES-behaviours.md l.159),
  // and the fifth of its family (EnemiesModule.landRuleCalled, the helpers a giant calls; the row O2391):
  // each of the five calls hands the boss's body on to the list of the land's rules (rules.ts), with the host
  // a hand of this module is lent, and gives the list's answer back. No state is kept here: a rule keeps its own on
  // the body. Which body carries a rule, and what the rule does at a giant, is the rule's own file's.
  landRuleAim(state: State, ctx: Ctx, body: Enemy, card: string, plain: Vec): Vec | null {
    return rulesAim(state, ctx, hostOf(state, ctx), body, card, plain);
  },

  // The answer's word: a rule that began one and is in its step carries the body ('step', the Fae Glamour's,
  // l.595, read from the rule's own stage on the body); a rule that took the tick with no step yet waits.
  // The seam's `ready` gives the contract's LaidShape, and a rule reads this module's Laid: every shape of
  // the first is a shape of the second (a hazard's shape may hold a hole besides), so it is handed as it is.
  landRuleStart(state: State, ctx: Ctx, body: Enemy, ready: () => readonly LaidShape[] | null): LandRuleStart {
    if (!rulesStart(state, ctx, hostOf(state, ctx), body, ready)) return 'none';
    return glamourStage(body) === 'step' ? 'step' : 'wait';
  },

  landRuleCarry(state: State, ctx: Ctx, body: Enemy): boolean {
    return rulesStep(state, ctx, hostOf(state, ctx), body);
  },

  landRuleEnded(state: State, ctx: Ctx, body: Enemy, end: LandRuleEnd): void {
    rulesEnded(state, ctx, hostOf(state, ctx), body, end);
  },

  // The fifth word: the helpers of one call of a giant, handed on as the boss gave them, once.
  landRuleCalled(state: State, ctx: Ctx, body: Enemy, born: readonly Enemy[]): void {
    rulesCalled(state, ctx, hostOf(state, ctx), body, born);
  },
};
