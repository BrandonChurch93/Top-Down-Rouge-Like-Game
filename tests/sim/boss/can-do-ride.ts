// THE RIDE OF A "CAN DO" TEST, on the real loop: what wrong-foot-can-do.test.ts and
// crossed-graft-can-do.test.ts each carry of their own, set down once for the lands after them. No test of
// its own: a file of the tests' hands.
//
// THE RIDE: one fight of a Breaker on every real module (buildModules), the clock set to the fight's
// second. The knight is steered by the test (the bed's rider answers the screens alone) and KEPT ALIVE (his
// health is written full on every step), and the Breaker's health is written full on every step, so that the
// fight lasts the loops asked: what is measured is whether a card's play can be done; every hit he took is
// counted.
// HIS WAY where the test gives none for a step: while a mark of the Breaker's stands he rides out of it by
// the shortest of sixteen ways if he stands in it, and waits clear of it until it is spent; with none he
// stands where he is. He reads a mark as a player does: a lane is its card's rectangle; a Quake is left by
// its gap alone (ENEMIES-bosses.md l.280 "the gap is the way out", l.284 "ride round the Ogre to the gap"),
// never by a hole of its band; no place in the Breaker's body or beyond the ring's wall is a way out.
// THE CHECK'S OWN WAY (the keeper's row O3090, Dec 11, 2026). His sixteen ways read no prop: steered at a
// place straight behind a prop, or dead on the Breaker's body, he stands held, and a tell whose way out
// the check found round a solid hits him (measured: LA6.10, fight 1, seed 20261202, a Quake's gap behind the
// Long prop he leaned on, and a Column Crush with the Breaker's body in his straight way). So where three
// strides of his own way in a row each moved him less than half a stride, he rides the way the check kept
// at the lock for the rest of that mark (BossOwn.way): straight at its place, a solid sliding him as the check's own ride is
// slid; and where the way has a turn, round its solid by the tests' own steering (bent-ride.ts) until the
// line to the place is clear. A knight never held rides as before, step for step.
//
// No number of the game is typed: the body and the lengths are read by name.
import { levels } from '../../../src/data/index';
import { bossOwn } from '../../../src/sim/boss/index';
import type { BossOwn } from '../../../src/sim/boss/index';
import { laneAway, laneOfMark } from '../../../src/sim/boss/lane';
import { STEER_GRID, ticksOf, wholeOf } from '../../../src/sim/contract/index';
import type { BossFight, Ctx, Enemy, Hazard, InputBody, LevelId, SimEvent, State, Vec } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { EveryTickRider, data, start } from '../integration/bed';
import { headingPast, lineClear, solidOfTurn } from './bent-ride';
import { inside } from './helpers';

/** The ways round the knight a place is tried in: sixteen, evenly. A limit of the tests. */
const WAYS = 16;
export const ROUND: readonly Vec[] = Array.from({ length: WAYS }, (_, n) => ({ x: Math.cos((n * 2 * Math.PI) / WAYS), y: Math.sin((n * 2 * Math.PI) / WAYS) }));
/** How far a way out of a mark is looked for, in lengths of the knight's body: a limit of the tests. */
const REACH = 60;
/** The strides of his own way in a row that move him less than half a stride before he is counted held: a limit of the tests. */
const HELD = 3;

export interface Where { level: LevelId; fight: number; stronger: boolean }

/** The fights of a land's Breaker, in the data's order. */
export function breakersOf(land: number): Where[] {
  return levels.find((l) => l.number === land)!.levels.flatMap((lv) =>
    lv.fights.flatMap((x, fight) => (x.role === 'Breaker' ? [{ level: `LA${land}.${lv.level}` as LevelId, fight, stronger: x.strongerForm }] : [])));
}

/** The steering of a way, on the grid the riders steer on; a way of no length stands still. */
export function steerTo(x: number, y: number): InputBody[] {
  const len = Math.hypot(x, y);
  if (!(len > 0)) return [{ type: 'steer', x: 0, y: 0 }];
  return [{ type: 'steer', x: Math.round((x / len) * STEER_GRID), y: Math.round((y / len) * STEER_GRID) }];
}
export const STAND = steerTo(0, 0);

/**
 * The steering from a place to another round a body in the way: straight where the straight ride keeps
 * `keep` off the body's middle; else along the tangent to the circle of `keep` round it, on the side the
 * end lies; from inside that circle, round it and out. A knight's own sense, no rule of the game: the first
 * rides of land 4 stood him against the Scorpion's body, on the straight line to his wedge.
 */
export function steerRound(p: Vec, to: Vec, body: Vec, keep: number): InputBody[] {
  const dx = to.x - p.x;
  const dy = to.y - p.y;
  const len2 = dx * dx + dy * dy;
  if (!(len2 > 0)) return STAND;
  const t = Math.min(1, Math.max(0, ((body.x - p.x) * dx + (body.y - p.y) * dy) / len2));
  if (Math.hypot(body.x - (p.x + dx * t), body.y - (p.y + dy * t)) >= keep) return steerTo(dx, dy);
  const ox = p.x - body.x;
  const oy = p.y - body.y;
  const d = Math.hypot(ox, oy);
  if (!(d > 0)) return steerTo(dx, dy);
  const sense = Math.sign(ox * (to.y - body.y) - oy * (to.x - body.x)) || 1;
  const u = { x: ox / d, y: oy / d };
  const along = { x: -u.y * sense, y: u.x * sense };
  if (d > keep) {
    const sin = keep / d;
    const cos = Math.sqrt(1 - sin * sin);
    return steerTo(-u.x * cos + along.x * sin, -u.y * cos + along.y * sin);
  }
  const out = Math.min(1, (keep - d) / keep);
  return steerTo(along.x + u.x * out, along.y + u.y * out);
}

/** A step of the fight, as the test's knight meets it. */
export interface Step {
  state: State;
  /** The rules' own context (the data, the ticks), for a signature's helper that asks it. */
  ctx: Ctx;
  fight: BossFight;
  boss: Enemy;
  frame: BossOwn;
  events: readonly SimEvent[];
  /** The marks of the Breaker's that stand. */
  marks: Hazard[];
  /** The knight's body, in L, and where he is. */
  body: number;
  p: Vec;
  /** True where he can stand with his body clear of the Breaker, the ring's wall and every mark that stands. */
  clear(q: Vec): boolean;
}

export interface Ridden {
  where: Where;
  seed: number;
  /** The steps of the fight ridden, and how the ride ended. */
  steps: number;
  ended: string;
  /** Every tell of the fight, by the kit card of its mark. */
  told: Map<string, number>;
  /** The steps he rode out of a mark he stood in by the way of this file. */
  dodged: number;
  /** Of those, the steps he rode the way the check kept, his own way held by a solid. */
  byCheck: number;
  /** Of those again, the steps of a way with a turn in it, the turn's solid found. */
  bent: number;
  /** The hits the knight took in the fight, by the kit card of the mark that hit him ('no card': a body, a helper). */
  hits: Map<string, number>;
}

/** The words a ride ends by when it came to the loops asked. */
export function endedBy(loops: number): string {
  return `${loops} loops`;
}

/**
 * One fight ridden. `each` is asked on every step of the fight, after the step: it reads what the test
 * measures, and answers the knight's steering for the next step, or null for the way of this file. `busy`,
 * where given, holds the ride's end off while it answers true (a thing of the signature's still stands).
 */
export function rideFight(where: Where, seed: number, loops: number, each: (step: Step) => InputBody[] | null, busy?: (step: Step) => boolean): Ridden {
  const row = data.level(where.level);
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
  const state: State = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
  state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
  const rider = new EveryTickRider(seed);
  const body = data.number('rider_body_radius_L');
  const out: Ridden = { where, seed, steps: 0, ended: 'the guard', told: new Map(), dodged: 0, byCheck: 0, bent: 0, hits: new Map() };
  /** The kit card of each attack of the boss's whose mark was seen, by the attack's name. */
  const cardOf = new Map<string, string>();
  let steer: InputBody[] | null = null;
  const stride = data.number('knight_ride_speed_L_s') / data.stepHz;
  /** Where he stood as the last stride of his own way was steered, null where none was; and the strides of it in a row that held him. */
  let dodgedFrom: Vec | null = null;
  let held = 0;
  /** True while he rides the way the check kept; the solid and the side of its turn, null where it has none. */
  let byCheck = false;
  let round: ReturnType<typeof solidOfTurn> = null;
  // The guard of the ride: half as long as the level's waves last, a length of the data.
  const cap = ticksOf(row.lengthS) / 2;
  for (let steps = 0; state.run.end === null && out.steps < cap && steps < 4 * cap; steps++) {
    state.rider.hp = state.rider.maxHp;
    const fightBefore = state.boss;
    const stood = fightBefore === null ? undefined : state.enemies.find((e) => e.id === fightBefore.enemyId && !e.gone);
    if (stood !== undefined) stood.hp = stood.maxHp;
    const tick = state.clock.tick;
    const his = rider.inputs(state);
    const events = sim.step(steer === null ? his : [...his.filter((i) => i.type !== 'steer'), ...steer]).events;
    steer = null;
    if (state.clock.tick === tick) continue;
    const fight = state.boss;
    if (events.some((e) => e.type === 'bossKilled' && e.fight === where.fight)) {
      out.ended = 'the Breaker killed';
      break;
    }
    if (fight === null || fight.fight !== where.fight || fight.stage !== 'fight') continue;
    const boss = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
    if (!boss) continue;
    out.steps += 1;
    const frame = bossOwn(fight);
    for (const h of state.hazards) if (h.owner === 'boss' && h.card !== undefined) cardOf.set(h.attack, h.card);
    for (const e of events) {
      if (e.type === 'riderHit') {
        const by = cardOf.get(e.attack) ?? 'no card';
        out.hits.set(by, (out.hits.get(by) ?? 0) + 1);
      }
      if (e.type !== 'attackBeat' || e.id !== fight.enemyId || e.beat !== 'tell') continue;
      const card = state.hazards.find((h) => h.id === e.hazard)?.card;
      if (card === undefined) continue;
      out.told.set(card, (out.told.get(card) ?? 0) + 1);
    }
    const p = state.rider.pos;
    const marks = state.hazards.filter((h) => h.owner === 'boss' && h.ownerId === fight.enemyId && h.phase !== 'spent');
    const ring = fight.ring;
    const clear = (q: Vec): boolean => {
      const away = Math.hypot(q.x - boss.pos.x, q.y - boss.pos.y);
      if (away <= boss.radius + body) return false;
      if (ring !== undefined && ring !== null && Math.hypot(q.x - ring.x, q.y - ring.y) > ring.r - body) return false;
      return !marks.some((h) => {
        const lane = laneOfMark(h);
        if (lane !== null) return laneAway(lane, q.x, q.y) < body;
        // A band's hole is no way of this file's (the contract's 3C: the hole filled, by name): the knight
        // who is to stand in one is steered there by his test.
        const whole = wholeOf(h.shape);
        if (h.mark?.kind === 'ticks' && whole.kind === 'sector') {
          const s = whole;
          const from = Math.hypot(q.x - s.x, q.y - s.y);
          if (!(from > body)) return true;
          let off = (Math.atan2(q.y - s.y, q.x - s.x) - s.dir) % (2 * Math.PI);
          if (off > Math.PI) off -= 2 * Math.PI;
          if (off <= -Math.PI) off += 2 * Math.PI;
          return Math.abs(off) <= s.halfAngle + Math.asin(body / from);
        }
        return inside(h.shape, q) || ROUND.some((r) => inside(h.shape, { x: q.x + r.x * body, y: q.y + r.y * body }));
      });
    };
    const step: Step = { state, ctx: sim.ctx, fight, boss, frame, events, marks, body, p, clear };
    const asked = each(step);
    if (frame.loop >= loops && busy?.(step) !== true) {
      out.ended = endedBy(loops);
      break;
    }
    if (asked !== null) {
      steer = asked;
      dodgedFrom = null;
      held = 0;
      byCheck = false;
      continue;
    }
    if (marks.length === 0 || clear(p)) {
      steer = STAND;
      dodgedFrom = null;
      held = 0;
      byCheck = false;
      continue;
    }
    // THE CHECK'S OWN WAY: held on his own way, he rides the way the check kept.
    const way = frame.way;
    held = dodgedFrom !== null && Math.hypot(p.x - dodgedFrom.x, p.y - dodgedFrom.y) < stride / 2 ? held + 1 : 0;
    if (!byCheck && way !== null && held >= HELD) {
      byCheck = true;
      round = way.turn === undefined ? null : solidOfTurn(state, boss, p, body, stride, way.turn);
    }
    if (byCheck && way !== null) {
      out.dodged += 1;
      out.byCheck += 1;
      if (round !== null) out.bent += 1;
      if (round !== null && !lineClear(round.shape, p, way.place, body)) {
        const heading = headingPast(round.shape, p, body, round.side);
        steer = steerTo(Math.cos(heading), Math.sin(heading));
      } else steer = steerTo(way.place.x - p.x, way.place.y - p.y);
      continue;
    }
    let best: Vec | null = null;
    for (let n = 1; n <= REACH && best === null; n++) {
      for (const r of ROUND) {
        if (clear({ x: p.x + r.x * body * n, y: p.y + r.y * body * n })) {
          best = r;
          break;
        }
      }
    }
    out.dodged += 1;
    dodgedFrom = best === null ? null : { ...p };
    steer = best === null ? STAND : steerTo(best.x, best.y);
  }
  return out;
}

/** A count by its word, as the readings print it. */
export function listOf(m: Map<string, number>): string {
  return [...m.entries()].sort().map(([k, n]) => `${k} ${n}`).join(', ') || 'none';
}
