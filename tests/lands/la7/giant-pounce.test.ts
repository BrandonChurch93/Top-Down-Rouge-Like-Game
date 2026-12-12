// The Giant Gloam Hound's Pounce Chain, ridden on the real loop (the report, LAND-7 2 to 8: "The Giant Gloam
// Hound's Pounce Chain (not met in the rides)"; the keeper's row O2383: told 0 times in the ten stored rides).
//
// THE PLAN (game-plan/ENEMIES-bosses.md, card G2, l.635 to l.644):
//   l.637, When: "the rider is 2 to 6 L away."
//   l.638, Tell: "three Charge lanes (FX6-2, way A), each 1.3 L wide and 2.25 L long, shown one after another
//     0.45 s apart; the first aims at the rider, each next one from the end of the last toward the rider at the
//     moment it appears. Each runs its chevrons for 0.9 s".
//   l.640, Strike: "three lunges along the lanes, each 2.25 L in 0.30 s ... Hit each."
//   l.641, Timeline: "Between lunges it lands and crouches for 0.15 s ... If a later lane fails the way-out
//     check when it would show, that lane and the ones after it are cancelled and recovery starts after the
//     last lunge."
//   l.643, What the rider does: "turn hard after each lunge; a straight line away loses to three lunges."
//   l.608: the Giant Pack Flanker's added attack is the Pounce Chain; the kit's addendum 010, rule 6: "A
//     When's range is measured from the giant's middle to the rider's middle".
//   The land's fight: the level of the land whose list of fights holds a giant made of the Pack Flanker (the
//     Giant Gloam Hound), asked of the data.
//
// WHY THE STORED RIDES NEVER MET IT: their rider (`kept-alive`) rides nearer the giant than the When's near
// end, and the giant plays its inherited Cut-in in the card's place (addendum 010, rule 4; the report,
// LAND-7 2). Here the knight keeps the When's distance, and the card is told.
//
// THE HAND OF THE MEASURE is ./elite-ride.ts's (the lords' ride suite's: the wave's clock put one tick before
// the fight's second and the fights before it marked done, the levels given, his health filled, the giant's
// health filled so that his weapons do not fell it, the safety after a hit put out; each said there). The
// bed's rider steers the knight till the fight's ring is locked; from then he is moved by his inputs alone,
// one of three ways:
//   - HOLD: on every tick he rides to the middle of the When's band, on his own side of the giant.
//   - STAND: the same, but from the tick a Chain's first lane is told to the tick its recovery is said he
//     stands where he stood.
//   - TURN: as STAND through the first lunge; from each lunge's end he rides at a right angle off the line
//     of the lane whose lunge is next, to the side of it the ring's middle lies on (he stands on the line:
//     the lane was aimed at him; and where he holds the ring's wall is often at his back, MEASURED: the
//     other side slid him along the wall and into the lunge), to the Chain's recovery. All of a Chain's
//     lanes are told before its first lunge begins (l.641: lane 3 shows as lunge 1 starts), so the turn
//     bends no lane: it leaves one.
// A ride ends when the TIMES-th Chain's recovery is said, or the fight is over.
//
// HIS SHIELD: a lunge the Iron Bulwark turned is a landed hit of 0 (the lead's ruling of Dec 10, 2026, rows O2717
// and O2720, said whole in ./elite-ride.ts): the lane is spent on him and no riderHit is sent. The turns are read
// at the weapons' one door (./elite-ride.ts, `Turned`) and a lane LANDED where it hurt him or, not hurting him,
// was turned (`landed`). MEASURED on the cure's line (f3fb1df8), Dec 10, 2026: without this the STAND knight of
// both seeds read one lane each (told at tick 646, at tick 579) as a lunge that reached him and did not hurt.
//
// WHAT A LANE IS READ BY: the mark's box is the lane as the plan draws it, square-ended from the giant's feet
// to the lunge's end (the boss's layLunge); the hazard's shape is the ground the lunge may hurt on: that same
// box since the boss's J 121 (the keeper's rows O779 and O842: the box in the place of the stand-in; before
// it a capsule inside the box, which left the box's four corners unhurt, and this file reads either).
// Lengths and widths are held on the mark's box, the hurt on the hazard's shape.
//
// WHAT THIS FILE DOES NOT HOLD, said so: that a Chain has three lanes. A later lane is cancelled where it
// "fails the way-out check" (l.641) or, by the boss's PICK, where a wall or a solid leaves it no run
// (src/sim/boss/index.ts, showNextLane), and a lane is cut where a solid stands in it; neither test can be
// read by a test of this folder. The lanes of each Chain are counted and said in the report.
//
// OF l.643 THIS FILE HOLDS: a later lane that reached the place he stood on does not hurt the knight who
// turned and rode clear of it, and each ride has one (the STAND knight is hurt by each such lane). NOT
// HELD, said so: that the turn always saves him. Between a lunge's end and the next lunge's first tick is
// the crouch alone (l.641), and where the next lane reaches deep over him, at the end of a lane a solid
// or the wall cut, he is hurt before he is out (counted in the report, LAND-7 12; a row for the keeper,
// no mark here). Nor the second half, "a straight line away loses to three lunges": the HOLD knight, who
// backs straight away, is not hurt in these rides (the keeper's row O2464).
//
// No number of the game is typed here: each time and length is the kit's, read of the data by its name.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { kitOf } from '../../../src/sim/boss/kit';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { DangerMarkKind, InputBody, LevelId, SimEvent, State, Vec } from '../../../src/sim/contract/index';
import { data } from '../../sim/integration/bed';
import { HURT, SAY, SEEDS, begin, hands, landed, rideTo, steer } from './elite-ride';
import type { Meeting } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

/** The test's own choice, no number of the game: the Chains a ride is ridden to. */
const TIMES = 3;
/** The giant's kind in the data's list of a level's fights, and the word of a lane told the plan's way A. */
const FLANKER = 'Pack Flanker';
const CHEVRONS: DangerMarkKind = 'chevrons';

const KIT = kitOf(data, land.number);
const P = KIT.giant.pounce;
const TELL = ticksOf(P.tellS);
/** A tell of a giant's first loop is longer by the kit's own time (ENEMIES-bosses.md, the first loop's rule). */
const FIRST = ticksOf(P.tellS + KIT.firstLoopExtraTellS);
/** A lunge's ticks and the crouch after it: together the time from one lane's tell to the next (l.641). */
const LUNGE = Math.max(1, ticksOf(P.strikeS ?? 0));
const APART = LUNGE + ticksOf(P.crouchS);
/** How far a lunge goes in one tick at the card's pace (l.640, "each 2.25 L in 0.30 s"). */
const STRIDE = P.longL / LUNGE;
/** The measure's own slack, no number of the game: a length's rounding. */
const EPS = 1e-9;
/**
 * The contract's slack of a cut lane, on the upper bound alone (the lead's ruling of Dec 11, 2026, 8:21 PM MT,
 * the keeper's row O3219, by the bosses' builder on the lead's word). The rounding is the contract's: its one
 * door of a time (src/sim/contract/ticks.ts, ticksAtRate, l.19) reads a time to the nearest thousandth of a
 * second before it rounds it up to a whole tick. So a lane may be longer than its live ticks' run by the run
 * of half of one such rounding step at the card's pace (l.640), and no shorter for it.
 * THOUSANDTHS is the contract's MS_PER_S (src/sim/contract/ticks.ts l.5; not exported today): a unit of the
 * clock, no number of the game.
 */
const THOUSANDTHS = 1000;
const SLACK_RUN_L = P.longL / (P.strikeS ?? Number.POSITIVE_INFINITY) / THOUSANDTHS / 2;
/** Where the knight holds: the middle of the When's band; how near is near enough: a part of the lane's width. */
const HOLD_L = (P.fromL + P.toL) / 2;
const SLACK_L = P.wideL / 8;

type Way = 'hold' | 'stand' | 'turn';

/** The land's first level whose list of fights holds a giant made of the Pack Flanker, and that fight's place in it. */
const WHERE = (() => {
  for (const row of land.levels) {
    const level = levelId({ land: land.number, level: row.level });
    const fights = data.level(level).fights;
    const fight = fights.findIndex((f) => (f.row as { giantOf?: readonly string[] }).giantOf?.[0] === FLANKER);
    if (fight >= 0) return { level, fight, atS: fights[fight]!.atS, card: fights[fight]!.card };
  }
  throw new Error(`no level of land ${land.number} holds a giant made of the ${FLANKER}`);
})();
const AT: Meeting = { level: WHERE.level, atS: WHERE.atS };

interface Lane {
  hz: number;
  told: number;
  /** Its tell and its live ticks as it was laid. */
  tell: number;
  live: number;
  liveAt: number;
  endAt: number;
  /** The lane as the plan draws it, the mark's box: from the feet to the lunge's end, and its half width. */
  from: Vec;
  to: Vec;
  half: number;
  /**
   * The shape it was told by, and so the ground its lunge may hurt on: its middle line's two ends, its half
   * width, and whether its ends are square (a box) or round (a capsule, whose ends reach `r` past `a` and `b`).
   */
  cap: { a: Vec; b: Vec; r: number; square: boolean };
  cls: string;
  card: string;
  word: string;
  /**
   * Of the ticks of its lunge before it landed on him: where the knight was on the first, how far he went from
   * there, and the widest gap between his middle and the told shape (under his hurt radius: he overlaps it).
   */
  at: Vec | null;
  shift: number;
  gap: number;
  /** The gap on the tick it hurt him or his shield turned it, the nearer of before and after the step; null: neither. */
  hitGap: number | null;
  /** Where the giant and the knight were when it was told. */
  giant: Vec;
  knight: Vec;
  /** The knight's hits by the card in the lane's live ticks. */
  hits: number;
  /** The hits of the card his shield turned in the lane's live ticks (./elite-ride.ts, `Turned`). */
  turned: number;
}
/** How often a lane landed on him: its hurts, or one where it did not hurt him and his shield turned it. */
const landedOn = (l: Lane): number => landed(l.hits, l.turned);
interface Chain {
  lanes: Lane[];
  /** The tick its recovery was said; -1: not said in the ride. */
  rest: number;
  /** Where the knight was as its first lunge ended; null: it has not. */
  stood: Vec | null;
}
interface Ride {
  seed: number;
  level: LevelId;
  way: Way;
  steps: number;
  /** The tick the fight's ring was locked; -1: the ride never came to it. */
  fought: number;
  chains: Chain[];
  /** The giant's tells in the fight, counted by the attack's name. */
  tells: Record<string, number>;
  classes: string[];
  stray: number;
  ended: string;
}

const dist = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);
const long = (l: Lane): number => dist(l.from, l.to);

/** The gap between a place and the shape a lane was told by: under zero inside it. */
function gapOf(l: Lane, p: Vec): number {
  const { a, b, r, square } = l.cap;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d2 = dx * dx + dy * dy;
  if (square && d2 > 0) {
    // A box: how far past an end along the lane, how far past a side across it; inside, the nearer edge.
    const len = Math.sqrt(d2);
    const on = ((p.x - a.x) * dx + (p.y - a.y) * dy) / len;
    const off = Math.abs(((p.x - a.x) * -dy + (p.y - a.y) * dx) / len);
    const past = Math.max(-on, on - len);
    const beside = off - r;
    return past > 0 || beside > 0 ? Math.hypot(Math.max(0, past), Math.max(0, beside)) : Math.max(past, beside);
  }
  const t = d2 > 0 ? Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.y - a.y) * dy) / d2)) : 0;
  return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy) - r;
}

/** TURN, from the first lunge's end: at a right angle off the line of the lane whose lunge is next, to the side of the ring's middle. */
function turn(state: State, chain: Chain): InputBody[] {
  const tick = state.clock.tick;
  const first = chain.lanes[0];
  if (first === undefined || tick < first.endAt) return steer(0, 0);
  const next = chain.lanes.find((l) => l !== first && tick < l.endAt);
  if (next === undefined) return steer(0, 0);
  const d = long(next);
  if (!(d > 0)) return steer(0, 0);
  const ax = (next.to.x - next.from.x) / d;
  const ay = (next.to.y - next.from.y) / d;
  const side = (q: Vec): number => ax * (q.y - next.from.y) - ay * (q.x - next.from.x);
  const mid = state.boss?.ring ?? null;
  const s = (mid !== null && side(mid) !== 0 ? side(mid) : side(state.rider.pos)) >= 0 ? 1 : -1;
  return steer(-ay * s, ax * s);
}

/** The knight's inputs once the ring is locked; null where the bed's rider answers (a hand). */
function inputs(state: State, way: Way, giant: Vec | undefined, chain: Chain | undefined): InputBody[] | null {
  if (state.run.overlay !== null || giant === undefined) return null;
  if (way === 'stand' && chain !== undefined && chain.rest < 0) return steer(0, 0);
  if (way === 'turn' && chain !== undefined && chain.rest < 0) return turn(state, chain);
  const at = state.rider.pos;
  const d = dist(at, giant);
  const ux = d > 0 ? (at.x - giant.x) / d : 1;
  const uy = d > 0 ? (at.y - giant.y) / d : 0;
  return rideTo(state, { x: giant.x + ux * HOLD_L, y: giant.y + uy * HOLD_L }, SLACK_L);
}

function ride(seed: number, way: Way): Ride {
  const { sim, bed, cap, turned } = begin(AT, seed);
  const state = sim.state;
  const out: Ride = { seed, level: AT.level, way, steps: 0, fought: -1, chains: [], tells: {}, classes: [], stray: 0, ended: 'cap' };
  const seen = new Set<number>();
  let id = -1;
  while (state.run.end === null && out.steps < cap) {
    hands(state, id);
    const body = id < 0 ? undefined : state.enemies.find((e) => e.id === id && !e.gone);
    const was: Vec = { x: state.rider.pos.x, y: state.rider.pos.y };
    const turnedBefore = turned.length;
    const events: readonly SimEvent[] = sim.step(inputs(state, way, body?.pos, out.chains[out.chains.length - 1]) ?? bed.inputs(state)).events;
    out.steps += 1;
    const tick = state.clock.tick;
    const fight = state.boss;
    if (id < 0 && fight !== null && fight.fight === WHERE.fight && fight.stage === 'fight') {
      id = fight.enemyId;
      out.fought = tick;
    }
    for (const l of out.chains.flatMap((c) => c.lanes)) {
      if (tick < l.liveAt || tick > l.endAt || l.hits > 0 || l.turned > 0) continue;
      l.at ??= was;
      l.shift = Math.max(l.shift, dist(was, l.at));
      l.gap = Math.max(l.gap, gapOf(l, was));
    }
    const open = out.chains[out.chains.length - 1];
    if (open !== undefined && open.stood === null && open.lanes[0] !== undefined && tick >= open.lanes[0].endAt) open.stood = was;
    let over = false;
    for (const e of events) {
      if ((e.type === 'bossKilled' || e.type === 'bossEscaped') && id >= 0) over = true;
      if (id < 0) continue;
      if (e.type === 'attackBeat' && e.id === id && e.beat === 'tell') out.tells[e.attack] = (out.tells[e.attack] ?? 0) + 1;
      if (e.type === 'attackBeat' && e.id === id && e.attack === P.name && e.beat === 'recovery') {
        const now = out.chains[out.chains.length - 1];
        if (now !== undefined && now.rest < 0) now.rest = tick;
      }
      if (e.type === 'riderHit' && e.from === id && e.attack === P.name) {
        out.classes.push(e.class);
        const lane = out.chains.flatMap((c) => c.lanes).find((l) => tick >= l.liveAt && tick <= l.endAt);
        if (lane === undefined) out.stray += 1;
        else {
          lane.hits += 1;
          lane.hitGap ??= Math.min(gapOf(lane, was), gapOf(lane, state.rider.pos));
        }
      }
    }
    // The hits of the card his shield turned on this step: each is of a lane's lunge, as a hurt is, or a stray.
    if (id >= 0) for (const t of turned.slice(turnedBefore)) {
      if (t.from !== id || t.attack !== P.name) continue;
      out.classes.push(t.cls);
      const lane = out.chains.flatMap((c) => c.lanes).find((l) => tick >= l.liveAt && tick <= l.endAt);
      if (lane === undefined) out.stray += 1;
      else {
        lane.turned += 1;
        lane.hitGap ??= Math.min(gapOf(lane, was), gapOf(lane, state.rider.pos));
      }
    }
    const giant = id < 0 ? undefined : state.enemies.find((e) => e.id === id && !e.gone);
    for (const h of state.hazards) {
      if (id < 0 || h.owner !== 'boss' || h.ownerId !== id || h.attack !== P.name) continue;
      if (seen.has(h.id)) {
        // A hold of the giant's clocks slides a mark's ticks (the boss's `holdClocks`): read as it stands now.
        const lane = out.chains.flatMap((c) => c.lanes).find((l) => l.hz === h.id);
        if (lane !== undefined) {
          lane.liveAt = h.liveAt;
          lane.endAt = h.endAt;
        }
        continue;
      }
      seen.add(h.id);
      const box = h.mark?.shape;
      if ((h.shape.kind !== 'capsule' && h.shape.kind !== 'box') || box === undefined || box.kind !== 'box') {
        throw new Error(`a ${h.shape.kind} marked by a ${box?.kind ?? 'nothing'} of the ${P.name} at tick ${tick}: no lane of the card this file knows`);
      }
      let chain = out.chains[out.chains.length - 1];
      if (chain === undefined || chain.rest >= 0) {
        chain = { lanes: [], rest: -1, stood: null };
        out.chains.push(chain);
      }
      chain.lanes.push({
        hz: h.id, told: tick, tell: h.liveAt - tick, live: h.endAt - h.liveAt, liveAt: h.liveAt, endAt: h.endAt,
        from: { x: box.x - box.hx, y: box.y - box.hy }, to: { x: box.x + box.hx, y: box.y + box.hy }, half: box.w,
        cap: h.shape.kind === 'box'
          ? { a: { x: h.shape.x - h.shape.hx, y: h.shape.y - h.shape.hy }, b: { x: h.shape.x + h.shape.hx, y: h.shape.y + h.shape.hy }, r: h.shape.w, square: true }
          : { a: { x: h.shape.x0, y: h.shape.y0 }, b: { x: h.shape.x1, y: h.shape.y1 }, r: h.shape.r, square: false },
        cls: h.class, card: h.card ?? '(no card)', word: h.mark?.kind ?? '(no mark)',
        at: null, shift: 0, gap: Number.NEGATIVE_INFINITY, hitGap: null,
        giant: giant === undefined ? { x: Number.NaN, y: Number.NaN } : { x: giant.pos.x, y: giant.pos.y },
        knight: { x: state.rider.pos.x, y: state.rider.pos.y }, hits: 0, turned: 0,
      });
    }
    const last = out.chains[out.chains.length - 1];
    if (out.chains.length >= TIMES && last !== undefined && last.rest >= 0) {
      out.ended = 'chains';
      break;
    }
    if (over || (id >= 0 && giant === undefined)) {
      out.ended = 'fight over';
      break;
    }
  }
  if (state.run.end !== null) out.ended = `run ${JSON.stringify(state.run.end)}`;
  if (SAY) console.log(JSON.stringify(out));
  return out;
}

const RIDES = new Map<string, Ride>();
const ridden = (seed: number, way: Way): Ride => {
  const k = `${seed} ${way}`;
  const had = RIDES.get(k);
  if (had !== undefined) return had;
  const made = ride(seed, way);
  RIDES.set(k, made);
  return made;
};
const WAYS = ['hold', 'stand', 'turn'] as const;
const lanesOf = (r: Ride): Lane[] => r.chains.flatMap((c) => c.lanes);

const unit = (a: Vec, b: Vec): Vec => {
  const d = dist(a, b);
  return { x: (b.x - a.x) / d, y: (b.y - a.y) / d };
};

describe(`the ${P.name} (card ${P.code}) of the ${WHERE.card}, ${AT.level}, the fight at ${AT.atS} s`, () => {
  beforeAll(() => {
    if (SAY) console.log(JSON.stringify({ consts: { TELL, FIRST, LUNGE, APART, HOLD_L, SLACK_L, STRIDE, HURT, p: P, WHERE } }));
  });

  describe.each(WAYS.map((way) => ({ way, name: way.toUpperCase() })))('$name', ({ way }) => {
    it.each(SEEDS)(`$name: the fight is come to, and the card is told ${TIMES} times, each Chain to its recovery`, ({ seed }) => {
      const r = ridden(seed, way);
      expect(r.fought, 'the tick the ring was locked').toBeGreaterThan(0);
      expect(r.ended).toBe('chains');
      expect(r.chains).toHaveLength(TIMES);
      for (const c of r.chains) expect(c.rest, 'the tick its recovery was said').toBeGreaterThan(0);
    });

    it.each(SEEDS)('$name, l.637: each Chain is begun with the knight in the When\'s band, middle to middle', ({ seed }) => {
      for (const c of ridden(seed, way).chains) {
        const first = c.lanes[0]!;
        const away = dist(first.giant, first.knight);
        expect(away, `the Chain told at tick ${first.told}`).toBeGreaterThanOrEqual(P.fromL);
        expect(away, `the Chain told at tick ${first.told}`).toBeLessThanOrEqual(P.toL);
      }
    });

    it.each(SEEDS)('$name, l.638: each lane is a Charge lane of way A, as wide as the card says and no longer, of the card\'s class', ({ seed }) => {
      for (const l of lanesOf(ridden(seed, way))) {
        const at = `the lane told at tick ${l.told}`;
        expect(l.word, at).toBe(CHEVRONS);
        expect(l.card, at).toBe(P.code);
        expect(l.cls, at).toBe(P.class);
        expect(l.half * 2, at).toBeCloseTo(P.wideL, 9);
        expect(long(l), at).toBeGreaterThan(0);
        expect(long(l), at).toBeLessThanOrEqual(P.longL + EPS);
        // The told shape lies in the lane: no wider, and its two ends inside the lane's.
        expect(l.cap.r, at).toBeLessThanOrEqual(l.half + EPS);
      }
    });

    it.each(SEEDS)('$name, l.638: a lane\'s chevrons run the card\'s tell, or the first loop\'s longer one, and a Chain\'s lanes run the same', ({ seed }) => {
      let plain = false;
      for (const c of ridden(seed, way).chains) {
        const tell = c.lanes[0]!.tell;
        expect([TELL, FIRST], `the Chain told at tick ${c.lanes[0]!.told}`).toContain(tell);
        // The longer tell is the first loop's alone: none follows a Chain of the plain one.
        if (plain) expect(tell).toBe(TELL);
        if (tell === TELL) plain = true;
        for (const l of c.lanes) expect(l.tell, `the lane told at tick ${l.told}`).toBe(tell);
      }
    });

    it.each(SEEDS)('$name, l.638 and l.641: at most the card\'s lanes, each shown a lunge and a crouch after the last', ({ seed }) => {
      for (const c of ridden(seed, way).chains) {
        expect(c.lanes.length).toBeGreaterThanOrEqual(1);
        expect(c.lanes.length).toBeLessThanOrEqual(P.lanes);
        for (let i = 1; i < c.lanes.length; i += 1) {
          expect(c.lanes[i]!.told - c.lanes[i - 1]!.told, `lane ${i + 1} of the Chain told at tick ${c.lanes[0]!.told}`).toBe(APART);
        }
      }
    });

    it.each(SEEDS)('$name, l.638: the first lane runs from the giant at the knight, each next from the end of the last at the knight where he then is', ({ seed }) => {
      // THE EXPECTED START TURNED (the lead's ruling of Dec 11, 2026, 7:44 PM MT, the keeper's row O3219, by the
      // bosses' builder on the lead's word; ENEMIES-bosses.md l.153 with l.638): a lane starts at the FRONT
      // EDGE of the giant's body, its hurt radius from its middle along the lane's own aim; the aim is read
      // from the body's middle; each next lane starts so from the middle the last lunge lands it on, the last
      // lane's length on from the middle before. Until that ruling: the first lane from the giant's middle,
      // each next from the very end of the last.
      for (const c of ridden(seed, way).chains) {
        let from = c.lanes[0]!.giant;
        for (const l of c.lanes) {
          const at = `the lane told at tick ${l.told}`;
          const along = unit(l.from, l.to);
          const aim = unit(from, l.knight);
          expect(dist(l.from, { x: from.x + aim.x * KIT.giant.hurtR, y: from.y + aim.y * KIT.giant.hurtR }), at).toBeLessThanOrEqual(EPS);
          expect(Math.abs(along.x * aim.y - along.y * aim.x), at).toBeLessThanOrEqual(EPS);
          expect(along.x * aim.x + along.y * aim.y, at).toBeGreaterThan(0);
          from = { x: from.x + along.x * long(l), y: from.y + along.y * long(l) };
        }
      }
    });

    it.each(SEEDS)('$name, l.640 and l.641: a lunge runs its lane at the card\'s pace, a whole lane in the card\'s time, and the recovery is said as the last lunge ends', ({ seed }) => {
      for (const c of ridden(seed, way).chains) {
        for (const l of c.lanes) {
          const at = `the lane told at tick ${l.told}, ${long(l)} L long`;
          expect(l.live, at).toBeGreaterThanOrEqual(1);
          expect(l.live, at).toBeLessThanOrEqual(LUNGE);
          // THE UPPER BOUND TAKES THE CONTRACT'S SLACK (SLACK_RUN_L, the ruling said there). Until that ruling:
          // no longer than its live ticks times a stride. The lower bound is as it was.
          expect(long(l), at).toBeLessThanOrEqual(l.live * STRIDE + SLACK_RUN_L + EPS);
          if (l.live > 1) expect(long(l), at).toBeGreaterThan((l.live - 1) * STRIDE - EPS);
        }
        expect(c.rest).toBe(c.lanes[c.lanes.length - 1]!.endAt);
      }
    });

    it.each(SEEDS)('$name, l.640 "Hit each": a hurt by the card, or a hit of it his shield turned, is of its class, in a lane\'s lunge, once a lane, and where the told shape reaches him', ({ seed }) => {
      const r = ridden(seed, way);
      expect(r.stray, 'hurts by the card, and hits of it his shield turned, outside every lane\'s lunge').toBe(0);
      for (const cls of r.classes) expect(cls).toBe(P.class);
      for (const l of lanesOf(r)) {
        const at = `the lane told at tick ${l.told}`;
        expect(l.hits, at).toBeLessThanOrEqual(1);
        expect(landedOn(l), at).toBeLessThanOrEqual(1);
        if (l.hitGap !== null) expect(l.hitGap, at).toBeLessThanOrEqual(HURT + EPS);
      }
    });
  });

  it.each(SEEDS)('$name, STAND, l.640 "Hit each": a lunge lands on the knight who stands where its told shape reaches him (it hurts him, or his shield turns it), and one does', ({ seed }) => {
    const stood = lanesOf(ridden(seed, 'stand')).filter((l) => l.at !== null && l.shift <= EPS && l.gap < HURT - EPS);
    expect(stood.length, 'lanes whose told shape reached the standing knight').toBeGreaterThan(0);
    for (const l of stood) expect(landedOn(l), `the lane told at tick ${l.told}: ${l.hits} hurts, ${l.turned} turned by his shield`).toBe(1);
  });

  it.each(SEEDS)('$name, TURN, l.643 "turn hard after each lunge": a later lane that reached where he stood does not hurt the knight who turned and rode clear of it, and one such is in the ride', ({ seed }) => {
    const r = ridden(seed, 'turn');
    // A lane that reached where he stood lands on the knight who stands, each one (the STAND test above); so one
    // that did not land on this knight (no hurt, and no hit of it turned by his shield) was left by his turn.
    const reached = r.chains.flatMap((c) => c.lanes.slice(1).filter((l) => c.stood !== null && gapOf(l, c.stood) < HURT - EPS));
    const saved = reached.filter((l) => landedOn(l) === 0);
    expect(saved.length, `later lanes that reached where he stood (${reached.length}) and did not land on him`).toBeGreaterThan(0);
    for (const l of saved) expect(l.gap, `the lane told at tick ${l.told}: his widest gap from it in its lunge`).toBeGreaterThanOrEqual(HURT);
  });
});
