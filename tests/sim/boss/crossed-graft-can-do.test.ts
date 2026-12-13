// CROSSED GRAFT'S "CAN DO", ON THE REAL LOOP. The signature of the Hollow Sentinel, the Breaker of Blackwood
// Weald, the second land (src/sim/boss/breaker-la2.ts; game-plan/boss-cards/LA2-blackwood-weald.md l.31 to
// l.37). Its card's play (l.34): "Ride across the marked seam, turn on clear ground, and cross it back before
// the fill closes. ... Hold that split for `sentinel.graft.open_s` = 1.8 s with `open_bonus_boss`."; (l.33)
// "No damage, solid wall or slow. ... Without the return crossing the two tips meet end to end and settle
// flat as the Sentinel lifts its fingers normally."; (l.35) "Offer the seam only if both crossings can be
// reached by one clear out-and-back path at base speed"; (l.36) "Resolve the neutral graft after B3 recovery
// and before any B4 tell."
//
// tests/sim/boss/breaker-la2.test.ts holds every sentence of the card on the boss's fixture, where the rider
// is a stub the test PLACES either side of the seam. tests/sim/boss/breaker-la2-ride.test.ts holds on the
// real loop that the seam is SAID among the fight's grounds. NOT HELD before this file: that a knight who
// rides as the card says, with the real rider's start, speed and turn, in the real ring, among the real
// field, crosses a seam the Sentinel offers and crosses it back before its fill ends, and has the opening.
//
// THE RIDE: a Sentinel's fight on every real module (buildModules), the clock set to the fight's second as
// wrong-foot-can-do.test.ts sets it. The knight is steered by this file (the bed's rider answers the screens
// alone) and KEPT ALIVE (his health is written full on every step), and the Sentinel's health is written
// full on every step, so that the fight lasts the loops asked: what is measured is whether the card's play
// can be done; every hit he took is counted and printed.
// HIS WAY, the cards' words and no more:
//  - while a seam is said among the fight's grounds (the one thing of it a picture reads, and so a player)
//    he rides it as his kind does, whatever else stands;
//  - else, while a mark of the Sentinel's stands he rides out of it by the shortest of sixteen ways if he
//    stands in it, and waits clear of it until it is spent, read as wrong-foot-can-do.test.ts reads a mark;
//  - else he stands where he is.
// THE THREE KNIGHTS differ by the one thing, what each does at a seam:
//  - THE ONE WHO RETURNS rides straight at the place one body of his beyond the seam's middle until his
//    whole body lies beyond the seam's line (l.34 "turn on clear ground"), then turns and rides straight
//    at the place one body of his on the side he came from, until the seam says the return or is gone;
//  - THE ONE WHO TURNS AT THE LINE rides the same way out and turns on the step his own place has passed
//    the seam's line, his body still on it, and rides back: the ride the rule counted until the lead's
//    ruling of Dec 10, 2026, 3:22 AM MT (bb25: "a crossing counts only once his whole body is beyond the
//    line (his place one rider body radius past it)"; "a turn on the very step shows a player no crossing");
//  - THE ONE WHO CROSSES ONCE rides the same way out, and stands there;
//  - THE ONE WHO STANDS does not move for a seam.
// So the return is the cause of the opening.
//
// HELD, on every Sentinel's fight of the data and both seeds of the bed: seams are offered each knight, one
// a loop at most, each after the Quake Stomp, no mark of the Sentinel's told while one is shown; the one who
// returns comes back through EVERY seam offered him before its fill ends (l.35), and the Sentinel stands
// open in the graft's pose for `sentinel.graft.open_s` a return; the one who crosses once and the one who
// stands never have that pose. PRINTED, read and not held (`READING ...`): the seams by loop, the ticks to
// each crossing and the fill's, how far past the line his place came, the Quake Stomps whose recovery ended
// with no seam and where he stood then, the steps a mark stood through a fill, the hits in and out of the
// fills. HELD of every knight since the keeper's row O2623 (the lead's bb25 of Dec 10, 2026, 3:22 AM MT:
// "the seam is tried at two places only ... a rider at the wall seldom sees it. Within the card's words; a
// thinner game than the card means. CURE: more places tried round the rider"): a Quake Stomp's recovery
// ends with no seam ONLY where no seam can lie round him, read by this file in the card's own words with
// his body's width to spare (`roomRound`, below); the count of those that had the room is printed and is
// nought. HELD of the one who turns at the line: his place passes the line in every fill and never by his
// body, no seam says a crossing of his, and the Sentinel never stands in the graft's pose. NOT HELD here: `open_bonus_boss` on the blows landed in the hold (no blow is struck by this
// knight's hand: the fixture's file holds it).
//
// No number of the game is typed: the opening is read by name; the seam is read off the fight's ground.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { SEAM_KIND, SEAM_STATES, crossedGraft } from '../../../src/sim/boss/breaker-la2';
import { bossOwn } from '../../../src/sim/boss/index';
import { laneAway, laneOfMark } from '../../../src/sim/boss/lane';
import { STEER_GRID, firstHit, solidsOf, ticksOf } from '../../../src/sim/contract/index';
import type { InputBody, LevelId, State, Vec } from '../../../src/sim/contract/index';
import { buildModules, createSim, groundsOf } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { inside } from './helpers';

/** The limit of a test that rides the real loop (the lead's rule of Dec 4, 2026, 1:22 AM MT: "at least 240,000 for a test that rides the real loop"). */
const RIDE_MS = 240_000;
vi.setConfig({ testTimeout: RIDE_MS });

/** The signature's land and the contract's pose words of its opening and of its fill, read off the signature itself. */
const SIGN = crossedGraft();
const LAND = SIGN.land;
const SPLIT_POSE = SIGN.seams.poses!.earned!;
/** The seam's words of the first crossing and of the return. */
const [CROSSED, RETURNED] = SEAM_STATES;
/** What a knight does at a seam. */
type Kind = 'returns' | 'turns at the line' | 'crosses once' | 'stands';
/** How many loops of the Sentinel a ride asks before it ends: a limit of the test. */
const LOOPS_ASKED = 6;
/** The ways round the knight a place is tried in: sixteen, evenly. A limit of the test. */
const WAYS = 16;
const ROUND: readonly Vec[] = Array.from({ length: WAYS }, (_, n) => ({ x: Math.cos((n * 2 * Math.PI) / WAYS), y: Math.sin((n * 2 * Math.PI) / WAYS) }));
/** How far a way out of a mark is looked for, in lengths of the knight's body: a limit of the test. */
const REACH = 60;

interface Where { level: LevelId; fight: number; stronger: boolean }

/** The Sentinel's fights, in the data's order. */
const SENTINELS: Where[] = levels.find((l) => l.number === LAND)!.levels.flatMap((lv) =>
  lv.fights.flatMap((x, fight) => (x.role === 'Breaker' ? [{ level: `LA${LAND}.${lv.level}` as LevelId, fight, stronger: x.strongerForm }] : [])));

/** The steering of a way, on the grid the riders steer on; a way of no length stands still. */
function steerTo(x: number, y: number): InputBody[] {
  const len = Math.hypot(x, y);
  if (!(len > 0)) return [{ type: 'steer', x: 0, y: 0 }];
  return [{ type: 'steer', x: Math.round((x / len) * STEER_GRID), y: Math.round((y / len) * STEER_GRID) }];
}
const STAND = steerTo(0, 0);

interface Fill {
  /** The loop it fell in; the frame's attack on the step before it. */
  loop: number;
  after: string;
  /** The ticks of the fill, as the ground says them (`until` less `since`). */
  ticks: number;
  /** The ticks from the lock to the seam's word of the first crossing and of the return; -1: never said. */
  crossedAt: number;
  returnedAt: number;
  /** How far past the seam's line his own place came in the fill, at the farthest, in L. */
  farthest: number;
  /** How far he stood from the seam's middle at the lock, in L. */
  away: number;
}

interface Reading {
  where: Where;
  seed: number;
  kind: Kind;
  /** The steps of the fight ridden, and how the ride ended. */
  steps: number;
  ended: string;
  /** Every tell of the fight, by the kit card of its mark; those of them told while a seam was shown. */
  told: Map<string, number>;
  toldInFill: number;
  /** The fills, in their order. */
  fills: Fill[];
  /** The loops in which the Quake Stomp was told. */
  quakes: Set<number>;
  /** The Quake Stomps whose recovery ended with no seam shown: the loop, and on that step how far he stood from the Sentinel's middle and how much floor lay between his body and the ring's wall, in L; and whether a seam could have lain round him there (`roomRound`). */
  bare: { loop: number; fromBoss: number; toWall: number; room: boolean }[];
  /** The ticks the Sentinel stood open in the graft's pose; the times that pose began. */
  openTicks: number;
  splits: number;
  /** The steps of a fill on which a mark of the Sentinel's stood. */
  markedInFill: number;
  /** The steps he rode out of a mark he stood in. */
  dodged: number;
  /** The hits the knight took in the fight, by the kit card of the mark that hit him ('no card': a body, a helper); those of them while a seam was shown. */
  hits: Map<string, number>;
  hitsInFill: number;
}

/** How near a place comes to the straight line between two others. */
function nearTo(p: Vec, a: Vec, b: Vec): number {
  const ex = b.x - a.x;
  const ey = b.y - a.y;
  const len2 = ex * ex + ey * ey;
  const t = len2 > 0 ? Math.min(1, Math.max(0, ((p.x - a.x) * ex + (p.y - a.y) * ey) / len2)) : 0;
  return Math.hypot(p.x - (a.x + ex * t), p.y - (a.y + ey * t));
}

/**
 * True where a seam could lie round the knight, read by this file in the card's own words and WITH HIS
 * BODY'S WIDTH TO SPARE, in one of the sixteen ways round him: (l.32) a seam `sentinel.graft.seam_L` long,
 * its middle `sentinel.graft.reach_L` from him, square across his way to it, "on clear floor": both its
 * ends inside the ring's wall, no solid on it, clear of the Sentinel's body; (l.35) "both crossings can be
 * reached by one clear out-and-back path at base speed": the straight ride from him through its middle to a
 * turn one body of his beyond it lies inside the wall, meets no solid and keeps clear of the Sentinel's
 * body, and its length out and back is ridden at knight_ride_speed_L_s in the plain fill less
 * boss_reach_margin_s. The spare: every clearance is asked with one rider_body_radius_L more than his body
 * needs, so that a step's drift of the two and the spacing of the ways the rule tries are no excuse.
 * A reading of the test, of the same card as the rule's and by other words; no number of the game.
 */
function roomRound(state: State, ring: { x: number; y: number; r: number }, boss: { pos: Vec; radius: number }): boolean {
  const n = data.number;
  const body = n('rider_body_radius_L');
  const reach = n('sentinel.graft.reach_L');
  const half = n('sentinel.graft.seam_L') / 2;
  const out = reach + body;
  if (2 * out > (n('sentinel.graft.tell_s') - n('boss_reach_margin_s')) * n('knight_ride_speed_L_s')) return false;
  const spare = body;
  const p = state.rider.pos;
  const solids = solidsOf(state);
  const inRing = (q: Vec): boolean => Math.hypot(q.x - ring.x, q.y - ring.y) <= ring.r - body - spare;
  const keep = boss.radius + body + spare;
  return ROUND.some((w) => {
    const mid = { x: p.x + w.x * reach, y: p.y + w.y * reach };
    const a = { x: mid.x - w.y * half, y: mid.y + w.x * half };
    const b = { x: mid.x + w.y * half, y: mid.y - w.x * half };
    const turn = { x: p.x + w.x * out, y: p.y + w.y * out };
    if (!inRing(a) || !inRing(b) || !inRing(turn)) return false;
    if (nearTo(boss.pos, a, b) < keep || nearTo(boss.pos, p, turn) < keep) return false;
    if (firstHit(solids, a.x, a.y, b.x, b.y, spare) !== null) return false;
    return firstHit(solids, p.x, p.y, turn.x, turn.y, body + spare) === null;
  });
}

function ride(where: Where, seed: number, kind: Kind): Reading {
  const row = data.level(where.level);
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
  const state: State = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
  state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
  const rider = new EveryTickRider(seed);
  const body = data.number('rider_body_radius_L');
  const out: Reading = { where, seed, kind, steps: 0, ended: 'the guard', told: new Map(), toldInFill: 0, fills: [], quakes: new Set(), bare: [], openTicks: 0, splits: 0, markedInFill: 0, dodged: 0, hits: new Map(), hitsInFill: 0 };
  /** The kit card of each attack of the boss's whose mark was seen, by the attack's name. */
  const cardOf = new Map<string, string>();
  let inPose = false;
  let attackBefore = '';
  let phaseBefore = '';
  /** The fill being ridden: its lock's tick, or -1. */
  let fillSince = -1;
  /** The fill he has turned back in: its lock's tick, or -1. */
  let turnedIn = -1;
  let steer: InputBody[] | null = null;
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
      out.ended = 'the Sentinel killed';
      break;
    }
    if (fight === null || fight.fight !== where.fight || fight.stage !== 'fight') continue;
    const boss = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
    if (!boss) continue;
    out.steps += 1;
    const frame = bossOwn(fight);
    const seam = groundsOf(fight).find((g) => g.kind === SEAM_KIND);
    const p = state.rider.pos;
    // What the step told.
    for (const h of state.hazards) if (h.owner === 'boss' && h.card !== undefined) cardOf.set(h.attack, h.card);
    for (const e of events) {
      if (e.type === 'riderHit') {
        const by = cardOf.get(e.attack) ?? 'no card';
        out.hits.set(by, (out.hits.get(by) ?? 0) + 1);
        if (seam !== undefined) out.hitsInFill += 1;
      }
      if (e.type !== 'attackBeat' || e.id !== fight.enemyId || e.beat !== 'tell') continue;
      const card = state.hazards.find((h) => h.id === e.hazard)?.card;
      if (card === undefined) continue;
      out.told.set(card, (out.told.get(card) ?? 0) + 1);
      if (frame.attack === 'quake') out.quakes.add(frame.loop);
      if (seam !== undefined) out.toldInFill += 1;
    }
    const pose = fight.pose === SPLIT_POSE;
    if (pose && !inPose) out.splits += 1;
    if (pose && fight.open) out.openTicks += 1;
    inPose = pose;
    // A Quake Stomp's recovery ended on this step and no seam is shown.
    if (attackBefore === 'quake' && phaseBefore === 'recovery' && frame.phase !== 'recovery' && seam === undefined) {
      const ring = fight.ring;
      out.bare.push({
        loop: frame.loop,
        fromBoss: Math.hypot(p.x - boss.pos.x, p.y - boss.pos.y),
        toWall: ring ? ring.r - Math.hypot(p.x - ring.x, p.y - ring.y) - body : Number.NaN,
        room: ring ? roomRound(state, ring, boss) : false,
      });
    }
    phaseBefore = frame.phase;
    const marks = state.hazards.filter((h) => h.owner === 'boss' && h.ownerId === fight.enemyId && h.phase !== 'spent');
    // The seam, read off the fight's ground as a picture reads it.
    if (seam !== undefined && seam.shape.kind === 'capsule') {
      const s = seam.shape;
      const mid = { x: (s.x0 + s.x1) / 2, y: (s.y0 + s.y1) / 2 };
      if (seam.since !== fillSince) {
        fillSince = seam.since;
        out.fills.push({ loop: frame.loop, after: attackBefore, ticks: seam.until - seam.since, crossedAt: -1, returnedAt: -1, farthest: 0, away: Math.hypot(p.x - mid.x, p.y - mid.y) });
      }
      const fill = out.fills[out.fills.length - 1]!;
      if (seam.state === CROSSED && fill.crossedAt < 0) fill.crossedAt = state.clock.tick - seam.since;
      if (seam.state === RETURNED && fill.returnedAt < 0) fill.returnedAt = state.clock.tick - seam.since;
      if (marks.length > 0) out.markedInFill += 1;
      attackBefore = frame.attack;
      if (kind === 'stands') {
        steer = STAND;
        continue;
      }
      // The way square to the seam that points to the side he stood on at the lock (the ground's `side`).
      const len = Math.hypot(s.x1 - s.x0, s.y1 - s.y0);
      const side = seam.side ?? 0;
      const home = { x: (-(s.y1 - s.y0) / len) * side, y: ((s.x1 - s.x0) / len) * side };
      if (seam.state === RETURNED) {
        steer = STAND;
        continue;
      }
      // How far his own place lies beyond the seam's line, on the side away from where he stood at the lock.
      const past = -((p.x - mid.x) * home.x + (p.y - mid.y) * home.y);
      // His whole body lies beyond the line: the card's "turn on clear ground".
      const whole = past >= body;
      fill.farthest = Math.max(fill.farthest, past);
      if (seam.since !== turnedIn && ((kind === 'turns at the line' && past > 0) || (kind === 'returns' && whole && seam.state !== undefined))) turnedIn = seam.since;
      if (seam.since === turnedIn) steer = steerTo(mid.x + home.x * body - p.x, mid.y + home.y * body - p.y);
      else steer = whole ? STAND : steerTo(mid.x - home.x * body - p.x, mid.y - home.y * body - p.y);
      continue;
    }
    attackBefore = frame.attack;
    if (frame.loop >= LOOPS_ASKED && !pose) {
      out.ended = `${LOOPS_ASKED} loops`;
      break;
    }

    // No seam: out of a mark he stands in, and else he stands.
    /**
     * True where the knight can stand and his body lies clear of every mark of the Sentinel's that stands, as
     * wrong-foot-can-do.test.ts reads it: not in the Sentinel's body, not beyond the ring's wall, and clear
     * of each mark. A lane is its card's rectangle, which its mark carries (lane.ts). A Quake (the mark's
     * word `ticks`) is left by its gap alone (ENEMIES-bosses.md l.280 "the gap is the way out").
     */
    const ring = fight.ring;
    const clear = (q: Vec): boolean => {
      const away = Math.hypot(q.x - boss.pos.x, q.y - boss.pos.y);
      if (away <= boss.radius + body) return false;
      if (ring !== undefined && ring !== null && Math.hypot(q.x - ring.x, q.y - ring.y) > ring.r - body) return false;
      return !marks.some((h) => {
        const lane = laneOfMark(h);
        if (lane !== null) return laneAway(lane, q.x, q.y) < body;
        if (h.mark?.kind === 'ticks' && h.shape.kind === 'sector') {
          const s = h.shape;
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
    if (marks.length === 0 || clear(p)) {
      steer = STAND;
      continue;
    }
    let best: Vec | null = null;
    for (let n = 1; n <= REACH && best === null; n++) {
      for (const r of ROUND) {
        const q = { x: p.x + r.x * body * n, y: p.y + r.y * body * n };
        if (clear(q)) {
          best = r;
          break;
        }
      }
    }
    out.dodged += 1;
    steer = best === null ? STAND : steerTo(best.x, best.y);
  }
  return out;
}

function say(r: Reading): string {
  const list = (m: Map<string, number>): string => [...m.entries()].sort().map(([k, n]) => `${k} ${n}`).join(', ') || 'none';
  const fills = r.fills.map((f) => `loop ${f.loop} after ${f.after || 'no attack'}, ${f.away.toFixed(2)} L off, fill ${f.ticks} ticks, crossed at ${f.crossedAt}, back at ${f.returnedAt}, ${f.farthest.toFixed(3)} L past the line at the farthest`).join('; ') || 'none';
  const bare = r.bare.map((b) => `loop ${b.loop} (${b.fromBoss.toFixed(2)} L from the Sentinel, ${b.toWall.toFixed(2)} L of floor to the wall, ${b.room ? 'ROOM FOR A SEAM ROUND HIM' : 'no room round him'})`);
  return `READING Crossed Graft's "can do", ${r.where.level} fight ${r.where.fight}${r.where.stronger ? ' (stronger form)' : ''}, seed ${r.seed}, the knight who ${r.kind}: ${r.steps} steps, ended by ${r.ended}; told ${list(r.told)}, ${r.toldInFill} of them in a fill; seams ${r.fills.length}: ${fills}; Quake Stomps told in ${r.quakes.size} loops, those whose recovery ended with no seam ${r.bare.length}, ${r.bare.filter((b) => b.room).length} of them with room for a seam round him: ${bare.join(', ') || 'none'}; the graft's pose began ${r.splits} times, open in it ${r.openTicks} ticks; a mark stood on ${r.markedInFill} steps of the fills; rode out of a mark on ${r.dodged} steps; hits ${list(r.hits)}, ${r.hitsInFill} of them in a fill`;
}

/** What every knight's ride holds of the seams offered him (l.32 "Once after B3 recovery", l.36 "before any B4 tell"). */
function heldOfEvery(r: Reading): void {
  expect(r.ended).toBe(`${LOOPS_ASKED} loops`);
  expect(r.fills.length).toBeGreaterThan(0);
  expect(new Set(r.fills.map((f) => f.loop)).size).toBe(r.fills.length);
  for (const fill of r.fills) expect(fill.after).toBe('quake');
  expect(r.toldInFill).toBe(0);
  // The keeper's row O2623: no Quake Stomp's recovery ends bare where a seam can lie round him.
  expect(r.bare.filter((b) => b.room).map((b) => `loop ${b.loop}: no seam, ${b.fromBoss.toFixed(2)} L from the Sentinel, ${b.toWall.toFixed(2)} L of floor to the wall, and room for a seam round him`)).toEqual([]);
}

describe('Crossed Graft\'s "can do" on the real loop (breaker-la2.ts; LA2-blackwood-weald.md l.32 to l.36)', () => {
  const RIDES = SENTINELS.flatMap((where) => BED_SEEDS.map((seed) => ({ ...where, seed })));
  const openTicks = ticksOf(data.number('sentinel.graft.open_s'));

  it('the data holds a Sentinel\'s fight', () => {
    expect(SENTINELS.length).toBeGreaterThan(0);
  });

  // l.34: "Ride across the marked seam, turn on clear ground, and cross it back before the fill closes. ... Hold that split for `sentinel.graft.open_s`".
  it.each(RIDES)('$level, fight $fight (the stronger form: $stronger), seed $seed: the knight who rides through the seam and back comes back through every seam offered him before its fill ends, and the Sentinel stands open in the graft\'s pose for the graft\'s opening a return', (ride0) => {
    const r = ride({ level: ride0.level, fight: ride0.fight, stronger: ride0.stronger }, ride0.seed, 'returns');
    console.log(say(r));
    heldOfEvery(r);
    // l.35 "Offer the seam only if both crossings can be reached by one clear out-and-back path at base speed".
    for (const fill of r.fills) {
      expect(fill.crossedAt, `the seam of loop ${fill.loop} was not crossed`).toBeGreaterThanOrEqual(0);
      expect(fill.returnedAt, `the seam of loop ${fill.loop} was not crossed back`).toBeGreaterThan(fill.crossedAt);
      expect(fill.returnedAt).toBeLessThanOrEqual(fill.ticks);
    }
    expect(r.splits).toBe(r.fills.length);
    expect(r.openTicks).toBe(r.fills.length * openTicks);
  });

  // The lead's ruling of Dec 10, 2026, 3:22 AM MT (bb25) on l.34 and l.33: "a crossing counts only once his whole body is beyond the line (his place one rider body radius past it)".
  it.each(RIDES)('$level, fight $fight (the stronger form: $stronger), seed $seed: the knight who turns on the step his place has passed the line, his body still on it, crosses no seam, and the Sentinel never stands in the graft\'s pose', (ride0) => {
    const r = ride({ level: ride0.level, fight: ride0.fight, stronger: ride0.stronger }, ride0.seed, 'turns at the line');
    console.log(say(r));
    heldOfEvery(r);
    const body = data.number('rider_body_radius_L');
    for (const fill of r.fills) {
      expect(fill.farthest).toBeGreaterThan(0);
      expect(fill.farthest).toBeLessThan(body);
      expect(fill.crossedAt).toBe(-1);
      expect(fill.returnedAt).toBe(-1);
    }
    expect(r.splits).toBe(0);
    expect(r.openTicks).toBe(0);
  });

  // l.33: "Without the return crossing the two tips meet end to end and settle flat as the Sentinel lifts its fingers normally."
  it.each(RIDES)('$level, fight $fight (the stronger form: $stronger), seed $seed: the knight who rides through the seam and stays beyond it crosses every seam offered him, and the Sentinel never stands in the graft\'s pose', (ride0) => {
    const r = ride({ level: ride0.level, fight: ride0.fight, stronger: ride0.stronger }, ride0.seed, 'crosses once');
    console.log(say(r));
    heldOfEvery(r);
    for (const fill of r.fills) {
      expect(fill.crossedAt, `the seam of loop ${fill.loop} was not crossed`).toBeGreaterThanOrEqual(0);
      expect(fill.returnedAt).toBe(-1);
    }
    expect(r.splits).toBe(0);
    expect(r.openTicks).toBe(0);
  });

  it.each(RIDES)('$level, fight $fight (the stronger form: $stronger), seed $seed: the knight who stands at every seam crosses none, and the Sentinel never stands in the graft\'s pose', (ride0) => {
    const r = ride({ level: ride0.level, fight: ride0.fight, stronger: ride0.stronger }, ride0.seed, 'stands');
    console.log(say(r));
    heldOfEvery(r);
    for (const fill of r.fills) {
      expect(fill.crossedAt).toBe(-1);
      expect(fill.returnedAt).toBe(-1);
    }
    expect(r.splits).toBe(0);
    expect(r.openTicks).toBe(0);
  });
});
