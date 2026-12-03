// The rider's policy (work/PHASE-1-MAP.md, 5.1; ruling O10): a rider reads the state and gives the input
// events a player's device would. It steers by a plain rule, answers a hand by the model's fixed score and a
// chest by taking a ready recipe and Collect, and never opens Pause.
//
// The plain rule of steering: of a ring of headings and standing still, take the one whose place a short
// look ahead is least threatened: outside every mark and shot the rider has seen, farthest from the bodies
// that would touch, inside a locked ring; among safe headings, the one nearest the goal (a chest, then a gem,
// a coin or a pickup in sight, then a path round the boss).
//
// Skill by ruling O10: for each attack that would land, one draw on the rider's own stream (never a stream of
// the rules) against the model's share (dodge_contact, dodge_tell, dodge_boss, dodge_lord) decides whether the
// rider reacts in time. An attack he did not react to is not in his steering while it lasts.
import { Stream } from '../src/core/rng';
import { STEER_GRID } from '../src/sim/contract/index';
import type { ChestOverlay, Enemy, HandCard, HandOverlay, Hazard, InputBody, Shape, SimData, State, Vec } from '../src/sim/contract/index';
import type { CardScore } from './plan';

/** The name of the rider's own stream. It is no stream of the rules (RULE_STREAMS) and no draw of the plan. */
export const SKILL_STREAM = 'bots.skill';

/** The kinds of attack the shares are printed by (ruling O10). */
export const ATTACK_KINDS = ['contact', 'tell', 'boss'] as const;
export type AttackKind = (typeof ATTACK_KINDS)[number];

/**
 * The rider's own numbers. PICK (ruling O10 names "a plain rule" and no number): none is a number of the
 * game; each is a property of the automated rider, kept here in one place and named in the report. Lengths and
 * times that the plan does hold are read from the data in `mindOf` instead.
 */
export const OWN = {
  /** How many headings the rider chooses among (a device's stick has more; a keyboard has eight). */
  headings: 16,
  /** The look ahead as a multiple of safety_after_hit_s: he judges the place he would be in after it. */
  lookAheadOfSafety: 1,
  /** How strongly a goal pulls, against one body one length away. */
  goalPull: 0.6,
  /** The cost of a place inside a seen mark, against which no goal and no crowd weighs. */
  markCost: 1000,
  /** How many places along the way to the look-ahead place a mark is judged at. */
  pathSamples: 4,
  /** The least gap counted between two bodies, in L, so that a touching body weighs much and not endlessly. */
  leastGap: 0.05,
  /** A small liking for the heading he already holds, so that he does not shake between two equal ones. */
  keepHeading: 0.02,
} as const;

/** The lengths and times the rider reads from the data once. */
export interface Senses {
  hz: number;
  /** The rider's body and hurt radii in L. */
  bodyR: number;
  hurtR: number;
  /** The look ahead in seconds. */
  lookS: number;
  /** How long an unseen touch stays unseen: contact_damage_interval_s, in ticks. */
  contactTicks: number;
  shares: Record<AttackKind | 'lord', number>;
  rankCap: number;
}

export function sensesOf(data: SimData): Senses {
  return {
    hz: data.stepHz,
    bodyR: data.number('rider_body_radius_L'),
    hurtR: data.number('rider_hurt_radius_L'),
    lookS: data.number('safety_after_hit_s') * OWN.lookAheadOfSafety,
    contactTicks: Math.ceil(data.number('contact_damage_interval_s') * data.stepHz),
    shares: { contact: data.number('dodge_contact'), tell: data.number('dodge_tell'), boss: data.number('dodge_boss'), lord: data.number('dodge_lord') },
    rankCap: data.number('rank_cap'),
  };
}

/** The count of attacks of a kind the rider met, and of those he reacted to in time. */
export interface AttackTally {
  met: number;
  reacted: number;
}

/** The rider's own memory. It is outside the rules and outside the state: only his inputs reach the run. */
export interface Mind {
  senses: Senses;
  score: CardScore;
  /** The recipe relic of each weapon, by data ids. */
  recipes: Record<string, string>;
  stream: Stream;
  /** False in the rows of the model's way: the rules waive the hit by their own draw, so the rider draws nothing and reacts to all he sees. */
  ownDraws: boolean;
  /** Whether the level's last fight is a lord (dodge_lord). */
  lord: boolean;
  /** Each mark or shot met: whether he reacted. By the hazard's id. */
  marks: Map<number, boolean>;
  /** Each body that would touch: whether he reacted, and the tick after which an unseen touch is judged again. */
  bodies: Map<number, { reacted: boolean; until: number }>;
  tally: Record<AttackKind, AttackTally>;
  /** The steering last given, on the grid. */
  steer: Vec;
}

export interface MindOptions {
  data: SimData;
  seed: number;
  score: CardScore;
  recipes: Record<string, string>;
  /** True when RunStart.modelWay is on. */
  modelWay: boolean;
  lord: boolean;
}

export function makeMind(options: MindOptions): Mind {
  return {
    senses: sensesOf(options.data),
    score: options.score,
    recipes: options.recipes,
    stream: new Stream(options.seed, SKILL_STREAM),
    ownDraws: !options.modelWay,
    lord: options.lord,
    marks: new Map(),
    bodies: new Map(),
    tally: { contact: { met: 0, reacted: 0 }, tell: { met: 0, reacted: 0 }, boss: { met: 0, reacted: 0 } },
    steer: { x: 0, y: 0 },
  };
}

// ---------------------------------------------------------------------------------------------------
// The answers to a hand, a chest and the revive prompt

/** The model's score of one card of a hand (balance_model.py, Build.score), for the build as it stands. */
export function scoreCard(card: HandCard, state: State, mind: Mind): number {
  const s = mind.score;
  const relics = new Set(state.build.relics.map((r) => r.item));
  if (card.item === null) return 0;
  if (card.kind === 'weapon') {
    if (card.isNew) return state.build.weapons.length < s.newWeaponUntil ? s.newWeaponEarly : s.newWeaponLate;
    // The rank the weapon holds now is one under the rank the card gives.
    const held = card.rank - 1;
    const recipe = mind.recipes[card.item];
    return s.weaponRankBase + held + (recipe !== undefined && relics.has(recipe) ? s.weaponRankRecipeBonus : 0);
  }
  if (card.kind === 'relic') {
    if (!card.isNew) return s.relicRank;
    const wanted = new Set(state.build.weapons.map((w) => mind.recipes[w.item]));
    return wanted.has(card.item) ? s.newRelicRecipe : s.newRelicOther;
  }
  return 0;
}

/** The place of the best card: the first of the highest score, as the model's `max` takes it. */
export function bestCard(hand: HandOverlay, state: State, mind: Mind): number {
  let best = 0;
  let bestScore = -Infinity;
  hand.cards.forEach((card, i) => {
    const sc = scoreCard(card, state, mind);
    if (sc > bestScore) {
      best = i;
      bestScore = sc;
    }
  });
  return best;
}

function answerChest(chest: ChestOverlay): InputBody {
  if (chest.stage === 'choice') return { type: 'prompt', prompt: 'chestChoice', choice: chest.choices[0] ?? null };
  return { type: 'prompt', prompt: 'chestCollect' };
}

// ---------------------------------------------------------------------------------------------------
// Shapes

const dist = (ax: number, ay: number, bx: number, by: number) => Math.hypot(ax - bx, ay - by);

/** The distance from a point to a segment. */
function toSegment(px: number, py: number, x0: number, y0: number, x1: number, y1: number): number {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - x0) * dx + (py - y0) * dy) / len2));
  return dist(px, py, x0 + t * dx, y0 + t * dy);
}

/** The angle between two directions, 0 to pi. */
function angleBetween(a: number, b: number): number {
  const d = Math.abs(a - b) % (2 * Math.PI);
  return d > Math.PI ? 2 * Math.PI - d : d;
}

/** How far a point is from a shape, in L: under zero inside it. */
export function shapeDistance(shape: Shape, px: number, py: number): number {
  if (shape.kind === 'circle') return dist(px, py, shape.x, shape.y) - shape.r;
  if (shape.kind === 'capsule') return toSegment(px, py, shape.x0, shape.y0, shape.x1, shape.y1) - shape.r;
  const d = dist(px, py, shape.x, shape.y);
  const radial = Math.max(shape.rInner - d, d - shape.rOuter);
  if (shape.kind === 'ring') return radial;
  const off = angleBetween(Math.atan2(py - shape.y, px - shape.x), shape.dir) - shape.halfAngle;
  if (off <= 0) return radial;
  const side = off >= Math.PI / 2 ? d : d * Math.sin(off);
  return radial <= 0 ? side : Math.hypot(radial, side);
}

/**
 * The shape a hazard threatens over the look ahead. A shot (a live capsule spent by its first hit) flies on:
 * PICK (types.ts, Shape: "a shot is a capsule from where it was to where it is"): its path is that capsule
 * drawn on along its own line for the look ahead. Every other hazard threatens where it lies.
 */
export function threatShape(h: Hazard, senses: Senses): Shape {
  const s = h.shape;
  if (s.kind !== 'capsule' || !h.once || h.phase !== 'live') return s;
  const reach = senses.hz * senses.lookS;
  return { kind: 'capsule', x0: s.x0, y0: s.y0, x1: s.x1 + (s.x1 - s.x0) * reach, y1: s.y1 + (s.y1 - s.y0) * reach, r: s.r };
}

// ---------------------------------------------------------------------------------------------------
// Seeing the attacks (ruling O10)

function draw(mind: Mind, kind: AttackKind | 'lord'): boolean {
  const tallyKind: AttackKind = kind === 'lord' ? 'boss' : kind;
  mind.tally[tallyKind].met++;
  const reacted = mind.ownDraws ? mind.stream.next() < mind.senses.shares[kind] : true;
  if (reacted) mind.tally[tallyKind].reacted++;
  return reacted;
}

/** The gap between the rider and a body, in L: under zero when they overlap. */
function gapTo(e: Enemy, px: number, py: number, senses: Senses): number {
  return dist(px, py, e.pos.x, e.pos.y) - e.radius - senses.bodyR;
}

/** How fast a body moves, in L a second, read from its last two places. */
function speedOf(e: Enemy, senses: Senses): number {
  return dist(e.pos.x, e.pos.y, e.prev.x, e.prev.y) * senses.hz;
}

interface Seen {
  /** The marks and shots he steers by, as the shapes they threaten. */
  shapes: Shape[];
  /** The bodies he steers by, with where each will be after the look ahead. */
  bodies: { x: number; y: number; r: number }[];
}

/** Meet this tick's attacks: draw once for each new one, and gather what the rider steers by. */
export function see(state: State, mind: Mind): Seen {
  const senses = mind.senses;
  const rider = state.rider.pos;
  const speed = state.build.derived.mountSpeed;
  const tick = state.clock.tick;
  const shapes: Shape[] = [];
  const margin = senses.hurtR + senses.bodyR;
  const live = new Set<number>();
  for (const h of state.hazards) {
    if (h.phase === 'spent') continue;
    live.add(h.id);
    const shape = threatShape(h, senses);
    let reacted = mind.marks.get(h.id);
    if (reacted === undefined) {
      // The attack would land: the rider stands in it, or within his own width of it.
      if (shapeDistance(shape, rider.x, rider.y) >= margin) continue;
      reacted = draw(mind, h.owner === 'boss' ? (mind.lord && state.boss?.last ? 'lord' : 'boss') : 'tell');
      mind.marks.set(h.id, reacted);
    }
    if (reacted) shapes.push(shape);
  }
  for (const id of mind.marks.keys()) if (!live.has(id)) mind.marks.delete(id);

  const bodies: Seen['bodies'] = [];
  const sight = Math.min(state.view.w, state.view.h) / 2;
  const alive = new Set<number>();
  for (const e of state.enemies) {
    if (e.gone || !e.contact) continue;
    const gap = gapTo(e, rider.x, rider.y, senses);
    if (gap > sight) continue;
    alive.add(e.id);
    // It would touch within the look ahead, each riding straight at the other.
    const touching = gap < (speed + speedOf(e, senses)) * senses.lookS;
    let memory = mind.bodies.get(e.id);
    if (memory && !touching) {
      mind.bodies.delete(e.id);
      memory = undefined;
    }
    if (touching && (!memory || (!memory.reacted && tick >= memory.until))) {
      memory = { reacted: draw(mind, 'contact'), until: tick + senses.contactTicks };
      mind.bodies.set(e.id, memory);
    }
    if (memory && !memory.reacted) continue;
    bodies.push({ x: e.pos.x + (e.pos.x - e.prev.x) * senses.hz * senses.lookS, y: e.pos.y + (e.pos.y - e.prev.y) * senses.hz * senses.lookS, r: e.radius });
  }
  for (const id of mind.bodies.keys()) if (!alive.has(id)) mind.bodies.delete(id);
  return { shapes, bodies };
}

// ---------------------------------------------------------------------------------------------------
// Steering

/** Where the rider wants to go when nothing threatens: a chest, then what lies in sight, then round the boss. Null: nowhere. */
export function goalOf(state: State, mind: Mind): Vec | null {
  const p = state.rider.pos;
  const nearest = <T extends { pos: Vec }>(things: readonly T[]): T | null => {
    let best: T | null = null;
    let bestD = Infinity;
    for (const t of things) {
      const d = dist(p.x, p.y, t.pos.x, t.pos.y);
      if (d < bestD) {
        best = t;
        bestD = d;
      }
    }
    return best;
  };
  const ring = state.boss?.ring;
  const reachable = (v: Vec) => !ring || !ring.locked || dist(v.x, v.y, ring.x, ring.y) < ring.r - mind.senses.bodyR;
  const chest = nearest(state.field.chests.filter((c) => !c.opened && !c.touched && reachable(c.pos)));
  if (chest) return chest.pos;
  const sight = Math.max(state.view.w, state.view.h) / 2;
  const reach = state.build.derived.pickupRadius;
  const loose = [...state.field.pickups, ...state.field.gems, ...state.field.coins].filter((t) => {
    const d = dist(p.x, p.y, t.pos.x, t.pos.y);
    return d > reach && d < sight && reachable(t.pos);
  });
  const thing = nearest(loose);
  if (thing) return thing.pos;
  const boss = state.boss && state.boss.enemyId >= 0 ? state.enemies.find((e) => e.id === state.boss!.enemyId && !e.gone) : undefined;
  if (boss) {
    // Round the boss: a point a quarter turn on, on the circle one look ahead outside its body.
    const away = Math.atan2(p.y - boss.pos.y, p.x - boss.pos.x);
    const stand = boss.radius + mind.senses.bodyR + state.build.derived.mountSpeed * mind.senses.lookS;
    const on = away + Math.PI / 4;
    return { x: boss.pos.x + Math.cos(on) * stand, y: boss.pos.y + Math.sin(on) * stand };
  }
  return null;
}

/**
 * The cost of riding from where he is to a place after the look ahead: the marks on the way there (so that of
 * two ways out of a mark the shorter one costs less), the bodies and the locked ring at the place itself.
 */
function placeCost(x: number, y: number, seen: Seen, state: State, senses: Senses): number {
  let cost = 0;
  const margin = senses.hurtR + senses.bodyR;
  const p = state.rider.pos;
  for (const shape of seen.shapes) {
    for (let i = 1; i <= OWN.pathSamples; i++) {
      const t = i / OWN.pathSamples;
      const d = shapeDistance(shape, p.x + (x - p.x) * t, p.y + (y - p.y) * t);
      if (d < margin) cost += (OWN.markCost * (1 + (margin - d))) / OWN.pathSamples;
    }
  }
  for (const b of seen.bodies) {
    const gap = Math.max(OWN.leastGap, dist(x, y, b.x, b.y) - b.r - senses.bodyR);
    cost += 1 / (gap * gap);
  }
  const ring = state.boss?.ring;
  if (ring && ring.locked) {
    const over = dist(x, y, ring.x, ring.y) - (ring.r - senses.bodyR);
    if (over > 0) cost += OWN.markCost * (1 + over);
  }
  return cost;
}

/** The steering of this tick, on the grid of STEER_GRID. */
export function steerOf(state: State, mind: Mind): Vec {
  const senses = mind.senses;
  const seen = see(state, mind);
  const p = state.rider.pos;
  const reach = state.build.derived.mountSpeed * senses.lookS;
  const goal = goalOf(state, mind);
  const goalD = goal ? dist(p.x, p.y, goal.x, goal.y) : 0;
  let best: Vec = { x: 0, y: 0 };
  let bestCost = Infinity;
  const judge = (sx: number, sy: number) => {
    const x = p.x + (sx / STEER_GRID) * reach;
    const y = p.y + (sy / STEER_GRID) * reach;
    let cost = placeCost(x, y, seen, state, senses);
    if (goal) cost -= OWN.goalPull * (goalD - dist(x, y, goal.x, goal.y));
    if (sx === mind.steer.x && sy === mind.steer.y) cost -= OWN.keepHeading;
    if (cost < bestCost) {
      bestCost = cost;
      best = { x: sx, y: sy };
    }
  };
  judge(0, 0);
  for (let i = 0; i < OWN.headings; i++) {
    const a = (2 * Math.PI * i) / OWN.headings;
    judge(Math.round(Math.cos(a) * STEER_GRID), Math.round(Math.sin(a) * STEER_GRID));
  }
  return best;
}

// ---------------------------------------------------------------------------------------------------
// One call of step(): what the rider's device sends

/** The inputs the rider gives before one call of step(). He never opens Pause; a Pause he finds, he leaves. */
export function decide(state: State, mind: Mind): InputBody[] {
  const run = state.run;
  if (run.phase !== 'live') return [];
  if (run.pause) return [{ type: 'resume' }];
  if (run.frozen) return [];
  const overlay = run.overlay;
  if (overlay) {
    if (run.gateTick < overlay.inputFrom) return [];
    if (overlay.kind === 'hand') {
      if (overlay.banishAsk !== null) return [{ type: 'cancel' }];
      return [{ type: 'pick', position: bestCard(overlay, state, mind) }];
    }
    if (overlay.kind === 'chest') return [answerChest(overlay)];
    return [{ type: 'prompt', prompt: 'revive', rise: true }];
  }
  const steer = steerOf(state, mind);
  if (steer.x === mind.steer.x && steer.y === mind.steer.y) return [];
  mind.steer = steer;
  return [{ type: 'steer', x: steer.x, y: steer.y }];
}
