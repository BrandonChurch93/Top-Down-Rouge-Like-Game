// S4, the enemies (work/PHASE-1-MAP.md, 3.1): the regular bodies of a level, their elite forms and the named
// elite; the motion classes; each attack card as a state machine whose tell, strike and recovery last the
// card's times in ticks; strikes made into hazards; contact; the arrival grace; spawn, damage, kill, remove,
// the far removal and the clean-up. It imports the contract, the data and nothing of another module.
import { atan2, cos, hypot, powInt, sin } from '../../core/math';
import { addEnemy, addHazard, enemyById, firstHit, hitGuarded, moveRound, noteDeparture, sharedStatus, solidGap, solidNormal, solidsOf } from '../contract/index';
import type { Ctx, DamageClass, DataId, EnemiesModule, Enemy, EnemyHit, EnemyHitResult, Hazard, RemoveHow, Solid, SolidHit, SpawnRequest, State, Vec } from '../contract/index';
import { GAITS, bodyDef, gaitSpeed } from './bodies';
import { clipShare } from './clip';
import type { BodyDef, CardDef } from './bodies';
import { hookCap, planNumber, warningBudget } from './plan';

export { CARD_READS, bodyDef, bodyId, cardDef, gaitSpeed, measure } from './bodies';
export { hookCap, planNumber, warningBudget } from './plan';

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
  /** The way the body faces (the guard reads it). */
  fx: number;
  fy: number;
  /** The Pack Flanker's side, 1 or -1. */
  side: number;
  /** The slot of the request. */
  slot: number;
  /** The tick it was first found far behind; -1 when it is not. */
  far: number;
  /** The hazard of the attack in progress; -1 when none. */
  hz: number;
  /** The Rally: the tick its link ends, the Captain that linked it, and whether its next Graze strike is raised. */
  rallyUntil: number;
  rallyBy: number;
  rallyHit: number;
  /** 1 for an event body that keeps the heading it was given (a stampede). */
  lane: number;
  /** 1 while the crowd holds the body (the separation pushed it at the cap's full rate on the last tick). */
  wait: number;
  /** 1 for a body of a ring: it stays out of the ring's open gap, whose bearing from the rider is gx, gy. */
  gap: number;
  gx: number;
  gy: number;
  /** The ticks left of each card's cooldown when an elite withdrew; given back to the body that returns. */
  left: number[];
  /** The turn, 1 or -1, a ground body keeps round a solid that stands in its way; 0 while its way is clear. */
  round: number;
  /** The id of that solid; -1 while the way is clear. */
  roundOf: number;
}

const aiOf = (e: Enemy): Ai => e.ai as unknown as Ai;

const DAMAGE_CLASSES: readonly DamageClass[] = ['Graze', 'Hit', 'Heavy', 'Crushing'];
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

/** True while the body is attacking: a tell, a strike or a recovery is in progress. */
export function attacking(e: Enemy): boolean {
  return aiOf(e).st !== 'move';
}

/** True from the end of the arrival grace (BALANCE-feel.md l.399): it counts from the first tick on screen. */
function graceOver(state: State, ctx: Ctx, e: Enemy): boolean {
  return e.onScreenTick >= 0 && state.clock.tick >= e.onScreenTick + ctx.ticks(ctx.data.number('arrival_grace_s'));
}

function hazardOf(state: State, ai: Ai): Hazard | undefined {
  return ai.hz < 0 ? undefined : state.hazards.find((h) => h.id === ai.hz);
}

/** Spend every hazard a body made that is not spent yet (its marks go with it). */
function spendHazards(state: State, id: number): void {
  for (const h of state.hazards) if (h.owner === 'enemies' && h.ownerId === id && h.phase !== 'spent') h.phase = 'spent';
}

/** Snap every link of a Captain's Rally (ENEMIES-elites.md l.44: he dies or enters Heavy Cleave Recovery). */
function unlink(state: State, captain: number): void {
  for (const e of state.enemies) {
    const ai = aiOf(e);
    if (e.owner === 'enemies' && ai.rallyBy === captain) {
      ai.rallyUntil = 0;
      ai.rallyBy = -1;
      ai.rallyHit = 0;
    }
  }
}

function rallied(state: State, ai: Ai): boolean {
  return state.clock.tick < ai.rallyUntil;
}

function speedOf(state: State, ctx: Ctx, e: Enemy, def: BodyDef): number {
  const up = rallied(state, aiOf(e)) ? ctx.data.number('rally_speed_classes_up') : 0;
  return gaitSpeed(ctx.data, def.gait + up) * e.slowMult;
}

/** The most attacks of a card in progress at once (ENEMIES-behaviours.md l.80, l.129; BALANCE.md l.331). */
function capOf(state: State, e: Enemy, card: CardDef): number {
  if (e.form === 'elite' || e.form === 'namedElite') return warningBudget(state.meta.level.land);
  if (card.kind === 'lane') {
    // The first lesson beat of the role: the director keeps its end in its own bag (a stand-in: the contract
    // holds no field for it).
    const lesson = state.director.own['lessonUntil'];
    const inLesson = typeof lesson === 'number' && state.clock.tick < lesson;
    return inLesson ? planNumber('cut_in_active_cap_lesson') : planNumber('cut_in_active_cap');
  }
  return hookCap(state.meta.level.land);
}

/**
 * The damage of a class on this level before armour (Hazard.raw): the class's number of land 1, level 1
 * (BALANCE.md l.83 to l.86) times the level's and the land's damage steps.
 * PICK (BALANCE.md l.93, "Later levels and lands multiply them (section 5)"): the two steps level_dmg_step
 * and land_dmg_step only, the reading the rider takes for a hazard that names no raw.
 */
function rawOf(state: State, ctx: Ctx, cls: DamageClass): number {
  const { land, level } = state.meta.level;
  return ctx.data.number(CLASS_SETTING[cls]) * (1 + ctx.data.number('level_dmg_step') * (level - 1)) * (1 + ctx.data.number('land_dmg_step') * (land - 1));
}

/** True for a body the push table of BALANCE-build.md l.98 to l.106 calls an elite. */
const isElite = (e: Enemy): boolean => e.form === 'elite' || e.form === 'namedElite';

/** True for an elite of the enemies' own in a tell or a strike: planted where its tell began. */
function planted(e: Enemy): boolean {
  if (!isElite(e) || e.owner !== 'enemies') return false;
  const st = aiOf(e).st;
  return st === 'tell' || st === 'strike';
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
 * own (l.57). A card whose Recovery names no share takes the table's.
 */
function shareOf(ctx: Ctx, e: Enemy): number {
  if (e.form === 'giant' || e.form === 'boss') return 0;
  if (e.form === 'namedElite') {
    if (planted(e)) return planNumber('named_elite_push_share_planted');
    if (e.owner !== 'enemies' || aiOf(e).st !== 'recover') return planNumber('named_elite_push_share_moving');
    const table = planNumber('named_elite_push_share_named_recovery');
    const card = bodyDef(ctx.data, e.body, e.form).cards[aiOf(e).card]?.recoveryPush ?? null;
    return card === null ? table : Math.min(table, card);
  }
  if (e.form === 'elite') return planted(e) ? planNumber('other_elite_push_share_planted') : planNumber('other_elite_push_share_most');
  return e.hpClass === 'Heavy' ? planNumber('heavy_regular_push_share') : 1;
}

/** The rider's place a lead time ahead, the lead capped (ENEMIES-behaviours.md l.125). */
function leadPoint(state: State): Vec {
  const v = state.rider.vel;
  const t = planNumber('flanker_lead_time_s');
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

const NO_SOLIDS: readonly Solid[] = [];

/**
 * The solids that stop this body (contract 2; BALANCE-feel.md l.326: they "stop ground bodies only"): those
 * near the view for a ground body, none for a body that flies. Read through solidsOf, never bare.
 */
function solidsFor(state: State, def: BodyDef): readonly Solid[] {
  return def.flies ? NO_SOLIDS : solidsOf(state);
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
 * as the solid lets it.
 */
function wayRound(solids: readonly Solid[], e: Enemy, ai: Ai, to: Vec, ux: number, uy: number, d: number): Vec {
  if (solids.length === 0) return { x: ux, y: uy };
  let met: Solid | null = null;
  if (ai.round !== 0) {
    const kept = solids.find((s) => s.id === ai.roundOf);
    const shut = kept !== undefined && solidGap(kept.shape, to.x, to.y, e.radius) >= 0 && firstHit([kept], e.pos.x, e.pos.y, to.x, to.y, e.radius) !== null;
    if (shut) met = kept;
    else {
      ai.round = 0;
      ai.roundOf = -1;
    }
  }
  if (met === null) {
    const ahead = Math.min(planNumber('feeler_ahead_L'), d);
    const rays = planNumber('feeler_rays');
    // The side +1 of the straight way is (-uy, ux); the rays stand from the body's one side to the other.
    let near: SolidHit | null = null;
    for (let i = 0; i < rays; i++) {
      const off = rays > 1 ? e.radius * ((2 * i) / (rays - 1) - 1) : 0;
      const x0 = e.pos.x - uy * off;
      const y0 = e.pos.y + ux * off;
      const hit = firstHit(solids, x0, y0, x0 + ux * ahead, y0 + uy * ahead);
      if (hit !== null && (near === null || hit.t < near.t)) near = hit;
    }
    if (near === null || solidGap(near.solid.shape, to.x, to.y, e.radius) < 0) return { x: ux, y: uy };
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
 * The half angle of a body's guard on the level being ridden: the tougher tier's from the level tier2_from_level
 * of a land on (BALANCE.md l.230, "level 6 of each land"; ENEMIES-rosters.md l.23).
 * PICK (BALANCE.md l.958, "Tougher tier (not modelled separately; inside the level step)"): the rules hold no
 * tier of a body; of the tougher tier they take this one line, the wider arc, by the level's number alone.
 */
function guardHalfOf(state: State, ctx: Ctx, def: BodyDef): number {
  if (def.guardHalfTough === def.guardHalf) return def.guardHalf;
  return ctx.data.level(state.meta.start.level).level >= ctx.data.number('tier2_from_level') ? def.guardHalfTough : def.guardHalf;
}

/** Where a body in pursuit heads. */
function goal(state: State, e: Enemy, def: BodyDef): Vec {
  const rider = state.rider;
  if (def.role !== 'Pack Flanker') return rider.pos;
  // The Pack Flanker: toward the lead point, from its side of the rider's line (the heading, or the facing
  // when the rider stands still).
  const v = rider.vel;
  const speed = hypot(v.x, v.y);
  const hx = speed > 0 ? v.x / speed : rider.facing;
  const hy = speed > 0 ? v.y / speed : 0;
  const off = planNumber('flanker_side_offset_L') * aiOf(e).side;
  // PICK (ENEMIES-behaviours.md l.125, "within 1.70 L seek the attack or continue at Run toward that side"):
  // inside flank_near_L the body heads for its side of the rider himself; outside it, for its side of the
  // lead point, to cut the riding line off.
  const to = dist(e.pos, rider.pos) <= planNumber('flank_near_L') ? rider.pos : leadPoint(state);
  return { x: to.x - hy * off, y: to.y + hx * off };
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
  if (card.kind === 'rally') return;
  let cls = card.class;
  if (cls === 'Graze' && rallied(state, ai) && ai.rallyHit === 1) {
    // The Rally: the next Graze strike of a linked regular takes rally_strike_class.
    const word = ctx.data.word('rally_strike_class');
    const raised = DAMAGE_CLASSES.find((c) => c === word);
    if (!raised) throw new Error(`rally_strike_class is no damage class: "${word}"`);
    cls = raised;
    ai.rallyHit = 0;
  }
  const { x, y } = e.pos;
  const hazard = addHazard(state, {
    ownerId: e.id, owner: 'enemies', attack: card.name, class: cls, phase: 'tell',
    shape: card.kind === 'cone'
      ? { kind: 'sector', x, y, rInner: 0, rOuter: card.reachL, dir: atan2(dy, dx), halfAngle: card.halfAngle }
      : { kind: 'capsule', x0: x, y0: y, x1: x + dx * card.reachL, y1: y + dy * card.reachL, r: card.widthL / 2 },
    liveAt: ai.until, endAt: ai.until + ctx.ticks(card.strikeS), once: true, raw: rawOf(state, ctx, cls), own: {},
  });
  ai.hz = hazard.id;
}

/** The bearing of a new attack; null when the card's "When" does not hold. */
function aim(state: State, ctx: Ctx, e: Enemy, card: CardDef, second: boolean): Vec | null {
  const ai = aiOf(e);
  const rider = state.rider.pos;
  const d = dist(e.pos, rider);
  if (card.kind === 'rally') {
    const walk = GAITS.indexOf('Walk');
    const any = state.enemies.some((o) => o.owner === 'enemies' && !o.gone && o.form === 'regular' && !rallied(state, aiOf(o))
      && bodyDef(ctx.data, o.body, o.form).gait === walk && dist(o.pos, e.pos) <= card.rangeL);
    return any ? { x: ai.fx, y: ai.fy } : null;
  }
  if (d > card.rangeL || d < card.minL) return null;
  if (card.kind === 'cone') {
    if (second) {
      // PICK (ENEMIES-behaviours.md l.93): the second fan turns from the first bearing toward "the side on
      // which the first swing finished"; the card names no side, so it turns toward the side the rider is on.
      const cross = ai.dx * (rider.y - e.pos.y) - ai.dy * (rider.x - e.pos.x);
      const a = atan2(ai.dy, ai.dx) + (cross >= 0 ? card.turn : -card.turn);
      return { x: cos(a), y: sin(a) };
    }
    return d > 0 ? { x: (rider.x - e.pos.x) / d, y: (rider.y - e.pos.y) / d } : { x: ai.fx, y: ai.fy };
  }
  // A lane: the first cut locks toward the predicted intercept, the second toward the rider where he is
  // (ENEMIES-behaviours.md l.129, l.142).
  const to = second ? rider : leadPoint(state);
  const len = dist(e.pos, to);
  return len > 0 ? { x: (to.x - e.pos.x) / len, y: (to.y - e.pos.y) / len } : { x: ai.fx, y: ai.fy };
}


/** The Rally's strike: link the nearest walking regulars inside the radius, ties by arrival. */
function rally(state: State, ctx: Ctx, e: Enemy, card: CardDef): void {
  const walk = GAITS.indexOf('Walk');
  const near = state.enemies
    .filter((o) => o.owner === 'enemies' && !o.gone && o.form === 'regular' && !rallied(state, aiOf(o)) && bodyDef(ctx.data, o.body, o.form).gait === walk && dist(o.pos, e.pos) <= card.rangeL)
    .sort((a, b) => dist(a.pos, e.pos) - dist(b.pos, e.pos) || a.id - b.id)
    .slice(0, planNumber('captain_rally_targets'));
  for (const o of near) {
    const ai = aiOf(o);
    ai.rallyUntil = state.clock.tick + ctx.ticks(card.rallyS);
    ai.rallyBy = e.id;
    ai.rallyHit = 1;
  }
}

/** One tick of one body's machine and motion. `active` counts the attacks in progress by card name. */
function think(state: State, ctx: Ctx, e: Enemy, def: BodyDef, active: Map<string, number>): void {
  const ai = aiOf(e);
  const tick = state.clock.tick;
  const dt = 1 / ctx.data.stepHz;
  e.prev = { x: e.pos.x, y: e.pos.y };
  if (e.onScreenTick < 0 && onScreen(state, e)) e.onScreenTick = tick;
  // A stand-in (SpawnRequest holds no heading): an event body the director gave a velocity on the tick it
  // spawned is a stampede body; it keeps that heading.
  if (e.form === 'event' && tick === e.spawnTick && (e.vel.x !== 0 || e.vel.y !== 0)) {
    const len = hypot(e.vel.x, e.vel.y);
    ai.lane = 1;
    ai.fx = e.vel.x / len;
    ai.fy = e.vel.y / len;
  } else if (e.form === 'event' && tick === e.spawnTick) {
    // A stand-in of the same kind: the director notes the tick a ring landed and the bearing of its open gap
    // in its own bag; a body of that landing keeps out of the gap (BALANCE.md l.326, "a 2 L gap always open").
    const gap = state.director.own['gap'] as { tick: number; x: number; y: number } | undefined;
    if (gap && gap.tick === tick) {
      ai.gap = 1;
      ai.gx = gap.x;
      ai.gy = gap.y;
    }
  }
  // An elite that returns takes up the cooldowns it left with (ENEMIES-bosses.md l.71): the director hands
  // the remainders back in this bag on the tick it spawns the body.
  if (ai.left.length > 0) {
    if (tick === e.spawnTick) ai.cds = ai.cds.map((c, i) => Math.max(c, tick + (ai.left[i] ?? 0)));
    ai.left = [];
  }

  // The push that waits (revision 1 of the contract, SharedStatus.push): left by a weapon or by enemies.push
  // after the class rules; the body's owner applies it at the top of its move and clears it.
  // PICK (BALANCE-build.md l.98 to l.112 give the distance, no time): what the clip leaves of it is applied
  // in one tick.
  // A guard for a writer that does not ask enemies.pushShare: an elite planted in a tell or a strike takes
  // its planted share of what waits (BALANCE-build.md l.112: "a pose written as planted has zero movement").
  // A push is applied here before the card moves on, so the pose is the one the asker saw: for a writer that
  // asked pushShare the guard changes nothing while the planted share is 0, as the data has it.
  const solids = solidsFor(state, def);
  const shared = sharedStatus(e);
  if (shared.push) {
    // Then the clip (BALANCE-build.md l.112): along its own line, stopped at the wall of a locked ring and at
    // a solid of the field.
    const share = (planted(e) ? shareOf(ctx, e) : 1) * clipShare(state, e, shared.push, solids);
    e.pos = { x: e.pos.x + shared.push.x * share, y: e.pos.y + shared.push.y * share };
    delete shared.push;
  }

  if (tick < e.stunUntil) {
    // A freeze or a stun: it neither moves nor attacks, and its clocks stand (ENEMIES-elites.md l.20).
    ai.until += 1;
    ai.cds = ai.cds.map((c) => (c > tick ? c + 1 : c));
    const h = hazardOf(state, ai);
    if (h && h.phase !== 'spent') {
      h.liveAt += 1;
      h.endAt += 1;
    }
    e.vel = { x: 0, y: 0 };
    return;
  }

  const card = def.cards[ai.card]!;
  if (ai.st === 'tell' && tick >= ai.until) {
    ai.st = 'strike';
    ai.until = tick + ctx.ticks(card.strikeS);
    if (card.kind === 'rally') rally(state, ctx, e, card);
  } else if (ai.st === 'strike' && tick >= ai.until) {
    ai.st = 'recover';
    ai.until = tick + ctx.ticks(card.recoveryS);
    ai.hz = -1;
    // The Captain's shield drops in the recovery of his damaging card: every link snaps.
    if (def.guardHalf > 0 && card.kind !== 'rally') unlink(state, e.id);
  } else if (ai.st === 'recover' && tick >= ai.until) {
    const again = card.pair && ai.cut === 0 ? aim(state, ctx, e, card, true) : null;
    if (again) {
      ai.cut = 1;
      startTell(state, ctx, e, def, ai.card, again.x, again.y);
    } else {
      ai.st = 'move';
      ai.cut = 0;
      ai.cds[ai.card] = tick + ctx.ticks(card.cooldownS);
      active.set(card.name, (active.get(card.name) ?? 1) - 1);
    }
  }

  const grace = graceOver(state, ctx, e);
  if (ai.st === 'strike') {
    // A lane's strike carries the body the lane's length in the strike's ticks; its hit shape is the body's
    // sweep of this tick (the swept test). A cone stands.
    if (card.kind === 'lane') {
      const step = card.reachL / ctx.ticks(card.strikeS);
      // A solid stops a travelling strike body (ENEMIES-behaviours.md l.25): it slides along the solid's
      // edge as any ground step does and loses the part of its travel that goes into it.
      e.pos = moveRound(solids, e.pos.x, e.pos.y, e.radius, ai.dx * step, ai.dy * step);
      e.vel = { x: ai.dx * step / dt, y: ai.dy * step / dt };
      const h = hazardOf(state, ai);
      if (h && h.phase !== 'spent') h.shape = { kind: 'capsule', x0: e.prev.x, y0: e.prev.y, x1: e.pos.x, y1: e.pos.y, r: card.widthL / 2 };
    }
    e.contact = false;
    return;
  }
  e.contact = grace;
  if (ai.st !== 'move') return;

  if (ai.lane === 1) {
    // A stampede body keeps its heading and never tells. It crosses at the Sprint in place of its gait
    // (BALANCE-feel.md l.114, the row Event Stampede: 4.40 L/s, the Sprint of BALANCE.md l.86; the manager's
    // ruling 4 of Dec 2, 2026, 10:43 PM MT); what slows a body slows it as before.
    const speed = gaitSpeed(ctx.data, GAITS.indexOf('Sprint')) * e.slowMult;
    e.vel = { x: ai.fx * speed, y: ai.fy * speed };
    // A ground body of a stampede slides past a solid in its lane and keeps its heading.
    e.pos = moveRound(solids, e.pos.x, e.pos.y, e.radius, e.vel.x * dt, e.vel.y * dt);
    return;
  }

  // A new attack: on screen, the grace over, the card's cooldown over, its "When" true, a place under its cap.
  if (grace && onScreen(state, e)) {
    for (let at = 0; at < def.cards.length; at++) {
      const next = def.cards[at]!;
      if (tick < (ai.cds[at] ?? 0)) continue;
      if ((active.get(next.name) ?? 0) >= capOf(state, e, next)) continue;
      const dir = aim(state, ctx, e, next, false);
      if (!dir) continue;
      active.set(next.name, (active.get(next.name) ?? 0) + 1);
      startTell(state, ctx, e, def, at, dir.x, dir.y);
      return;
    }
  }

  // Pursuit at the body's gait.
  const to = goal(state, e, def);
  const d = dist(e.pos, to);
  const reach = ai.wait === 1 ? 0 : speedOf(state, ctx, e, def) * dt;
  if (d > 0) {
    const stepLen = Math.min(reach, d);
    // Straight at the goal where the way is clear; round a solid that stands in it (wayRound), sliding
    // along its edge (moveRound).
    const way = wayRound(solids, e, ai, to, (to.x - e.pos.x) / d, (to.y - e.pos.y) / d, d);
    const ux = way.x;
    const uy = way.y;
    e.pos = moveRound(solids, e.pos.x, e.pos.y, e.radius, ux * stepLen, uy * stepLen);
    e.vel = { x: ux * stepLen / dt, y: uy * stepLen / dt };
    const r = dist(e.pos, state.rider.pos);
    if (r > 0) {
      ai.fx = (state.rider.pos.x - e.pos.x) / r;
      ai.fy = (state.rider.pos.y - e.pos.y) / r;
    }
  } else e.vel = { x: 0, y: 0 };
}

/**
 * Soft separation (BALANCE-feel.md l.248): the centres of two bodies in pursuit are kept enemy_sep_factor
 * times the sum of their radii apart, each pushed no faster than enemy_sep_push_L_s. A body in a tell, a
 * strike or a recovery is anchored and is not moved.
 */
function separate(ctx: Ctx, bodies: Enemy[]): void {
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
  const cxs = xs.map((x) => Math.floor(x / cell));
  const cys = ys.map((y) => Math.floor(y / cell));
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
          px[i]! -= (dx / d) * half;
          py[i]! -= (dy / d) * half;
          px[j]! += (dx / d) * half;
          py[j]! += (dy / d) * half;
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
    if (ai.st !== 'move' || ai.lane === 1 || len === 0) continue;
    const k = Math.min(len, most) / len;
    e.pos = { x: e.pos.x + px[i]! * k, y: e.pos.y + py[i]! * k };
  }
}

/**
 * A ring's gap (BALANCE.md l.326): a lane ev_ring_gap_L wide from the rider out along the gap's bearing stays
 * free of the ring's bodies as the ring closes. A body in pursuit that stands in it is set at its nearer side.
 */
function holdGap(state: State, ctx: Ctx, bodies: Enemy[]): void {
  const half = ctx.data.number('ev_ring_gap_L') / 2;
  const rider = state.rider.pos;
  for (const e of bodies) {
    const ai = aiOf(e);
    if (ai.gap !== 1 || ai.st !== 'move') continue;
    const rx = e.pos.x - rider.x;
    const ry = e.pos.y - rider.y;
    if (rx * ai.gx + ry * ai.gy <= 0) continue;
    const lat = ry * ai.gx - rx * ai.gy;
    const need = half + e.radius;
    if (lat >= need || lat <= -need) continue;
    // On the very middle the body's own side decides: the sign of a zero is never read.
    const shift = (lat > 0 || (lat === 0 && ai.side > 0) ? need : -need) - lat;
    e.pos = { x: e.pos.x - ai.gy * shift, y: e.pos.y + ai.gx * shift };
  }
}

function leave(state: State, e: Enemy): void {
  e.gone = true;
  e.targetable = false;
  e.contact = false;
  spendHazards(state, e.id);
  unlink(state, e.id);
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

export const enemies: EnemiesModule = {
  init(): void {
    // Nothing to set: the lists start empty and every body carries its own machine.
  },

  move(state: State, ctx: Ctx): void {
    const tick = state.clock.tick;
    for (const h of state.hazards) {
      if (h.owner !== 'enemies') continue;
      if (h.phase === 'tell' && tick >= h.liveAt) h.phase = 'live';
      if (h.phase !== 'spent' && tick >= h.endAt) h.phase = 'spent';
    }
    const mine = state.enemies.filter((e) => e.owner === 'enemies' && !e.gone);
    const active = new Map<string, number>();
    const defs = mine.map((e) => bodyDef(ctx.data, e.body, e.form));
    mine.forEach((e, i) => {
      const ai = aiOf(e);
      if (ai.st !== 'move') {
        const name = defs[i]!.cards[ai.card]!.name;
        active.set(name, (active.get(name) ?? 0) + 1);
      }
    });
    mine.forEach((e, i) => think(state, ctx, e, defs[i]!, active));
    separate(ctx, mine);
    holdGap(state, ctx, mine);
    // The crowd's push and the gap's hold never leave a ground body in a solid (BALANCE-feel.md l.326): each
    // is put straight out of any it stands in.
    mine.forEach((e, i) => {
      const solids = solidsFor(state, defs[i]!);
      if (solids.length > 0) e.pos = moveRound(solids, e.pos.x, e.pos.y, e.radius, 0, 0);
      plainZeros(e);
    });
  },

  cleanUp(state: State, ctx: Ctx): void {
    // The far removal (BALANCE-feel.md l.400): an ordinary body that is not attacking and lies
    // despawn_far_margin_L past the edge for despawn_far_delay_s leaves with no reward; an elite is never
    // removed, it comes back to the spawn edge with its health and its cooldowns.
    const tick = state.clock.tick;
    const margin = ctx.data.number('despawn_far_margin_L');
    const delay = ctx.ticks(ctx.data.number('despawn_far_delay_s'));
    for (const e of state.enemies) {
      if (e.owner !== 'enemies' || e.gone) continue;
      const ai = aiOf(e);
      if (ai.st !== 'move' || pastEdge(state, e.pos, e.radius) <= margin) {
        ai.far = -1;
        continue;
      }
      if (ai.far < 0) ai.far = tick;
      if (tick - ai.far < delay) continue;
      if (e.form === 'elite' || e.form === 'namedElite') {
        const out = ctx.data.number('spawn_ring_margin_L') + e.radius;
        const hx = state.view.w / 2 + out;
        const hy = state.view.h / 2 + out;
        e.pos = { x: Math.min(Math.max(e.pos.x, state.view.x - hx), state.view.x + hx), y: Math.min(Math.max(e.pos.y, state.view.y - hy), state.view.y + hy) };
        e.prev = { x: e.pos.x, y: e.pos.y };
        ai.far = -1;
      } else enemies.remove(state, ctx, e.id, 'silent');
    }
    if (state.enemies.some((e) => e.gone)) state.enemies = state.enemies.filter((e) => !e.gone);
    if (state.hazards.some((h) => h.phase === 'spent')) state.hazards = state.hazards.filter((h) => h.phase !== 'spent');
  },

  spawn(state: State, ctx: Ctx, request: SpawnRequest): Enemy {
    const def = bodyDef(ctx.data, request.body, request.form);
    const maxHp = def.hp * request.hpMult;
    // A coin carrier (gold_carrier_share) is drawn for a body of the waves and of the events only: an elite
    // pays by its pouch and its chest, a helper pays nothing (ENEMIES-behaviours.md, Fight helpers).
    const carries = (request.form === 'regular' || request.form === 'event') && ctx.stream('gold.carrier').next() < ctx.data.number('gold_carrier_share');
    // A ground body is born clear of every solid (ENEMIES-behaviours.md l.29, "Skip blocked or unsafe
    // points"; contract 2, FieldModule.freePlace): the field gives the place nearest the one asked where the
    // body is free, the place itself when it is. A body that flies is left where it was asked.
    const at = def.flies ? request.pos : ctx.modules.field.freePlace?.(state, ctx, request.pos, def.radius) ?? request.pos;
    const toRider = { x: state.rider.pos.x - at.x, y: state.rider.pos.y - at.y };
    const len = hypot(toRider.x, toRider.y);
    const id = state.nextId.enemy;
    const ai: Ai = {
      st: 'move', until: 0, cds: def.cards.map(() => 0), card: 0, cut: 0, dx: 0, dy: 0,
      fx: len > 0 ? toRider.x / len : 1, fy: len > 0 ? toRider.y / len : 0,
      // PICK (ENEMIES-behaviours.md l.125): "alternating members by arrival order": the side follows the
      // body's id, which rises in arrival order.
      side: id % 2 === 0 ? 1 : -1,
      slot: request.slot, far: -1, hz: -1, rallyUntil: 0, rallyBy: -1, rallyHit: 0, lane: 0, wait: 0, gap: 0, gx: 0, gy: 0, left: [], round: 0, roundOf: -1,
    };
    const e = addEnemy(state, {
      body: request.body, role: def.role, hpClass: def.hpClass, form: request.form, owner: 'enemies',
      pos: { x: at.x, y: at.y }, prev: { x: at.x, y: at.y }, vel: { x: 0, y: 0 },
      radius: def.radius, hurtRadius: def.hurtRadius, hp: request.hp ?? maxHp, maxHp,
      spawnTick: state.clock.tick, onScreenTick: -1, targetable: true, contact: false, contactClass: def.contactClass,
      slowMult: 1, stunUntil: 0, carriesGold: carries, gone: false, status: {}, ai: ai as unknown as Enemy['ai'],
    });
    ctx.emit({ type: 'enemySpawned', id: e.id, body: e.body, form: e.form, pos: { x: e.pos.x, y: e.pos.y } });
    return e;
  },

  damage(state: State, ctx: Ctx, hit: EnemyHit): EnemyHitResult {
    const e = enemyById(state, hit.enemyId);
    if (!e || e.gone || !e.targetable) return { dealt: 0, killed: false };
    if (e.owner === 'boss') return ctx.modules.boss.damage(state, ctx, e, hit);
    let amount = hit.amount;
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
    const half = guardHalfOf(state, ctx, def);
    const up = half > 0 && !(ai.st === 'recover' && def.cards[ai.card]!.kind !== 'rally');
    const guarded = up && hitGuarded(state, hit, e.pos, ai.fx, ai.fy, half);
    if (guarded) amount *= def.guardMult;
    const dealt = Math.min(amount, e.hp);
    e.hp -= dealt;
    // Contract 2: `guarded` on a hit the guard cut (the amount is what landed after it), `smite` as the
    // weapons gave it; each key is absent when it is not true.
    ctx.emit({
      type: 'enemyHit', id: e.id, weapon: hit.weapon, amount: dealt, crit: hit.crit, pos: { x: e.pos.x, y: e.pos.y },
      ...(hit.smite === true ? { smite: true } : {}), ...(guarded ? { guarded: true } : {}),
    });
    const killed = e.hp <= 0;
    if (killed) enemies.kill(state, ctx, e.id, hit.weapon);
    return { dealt, killed };
  },

  kill(state: State, ctx: Ctx, enemyId: number, weapon: DataId | null): void {
    const e = enemyById(state, enemyId);
    if (!e || e.gone) return;
    leave(state, e);
    e.hp = 0;
    state.stats.kills += 1;
    const minute = state.clock.minute;
    while (state.stats.killsByMinute.length <= minute) state.stats.killsByMinute.push(0);
    state.stats.killsByMinute[minute]! += 1;
    // A helper of a fight and a body of the boss pay nothing here (ENEMIES-behaviours.md, Fight helpers): the
    // fight pays once, by the boss module.
    const pays = e.owner === 'enemies' && e.form !== 'helper';
    if (pays) {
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
    leave(state, e);
    // Ruling O14: at a boss warning a body on screen leaves its gems and coins where it fell, with no credit
    // of a kill. Every other way leaves nothing.
    if (how === 'clearedOnScreen') ctx.modules.field.drop(state, ctx, e, false);
    // No kill: the record says so (the far removal comes this way too).
    noteDeparture(state, e, false, null);
  },

  // The contract's enemies.pushShare (the lead's ruling of Dec 2, 2026, 8:01 PM MT): the share of a requested
  // push a body takes for its class and its pose on this tick (BALANCE-build.md l.100 to l.112). A number
  // from 0 to 1; the asker multiplies its distance by it once, then caps the product at control_push_cap_L.
  // It reads the body alone (a boss's body too) and moves nothing; it does not ask whether the body lives.
  // Contract 2 hands the place the push comes from as a fourth argument, for the cards that split the share
  // by side; no card this module reads by name splits it, so it is not taken.
  pushShare(_state: State, ctx: Ctx, enemy: Enemy): number {
    return shareOf(ctx, enemy);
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
      const share = shareOf(ctx, e);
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
};
