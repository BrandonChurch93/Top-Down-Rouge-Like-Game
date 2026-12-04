// THE FOX'S TRAIL, measured (the lead's word of Dec 3, 2026, 2:30 AM MT: "how often the test riders stood on
// the trail ahead of it at R3's place, and how that ended").
//
// The plan: game-plan/boss-cards/LA1-borderland-keep.md l.174 to l.178 (Head Off: a rider on the trail ahead
// of the Runner, within fox.headoff_range_L in front of it, makes the boar shy: it stands open and spills
// coins); ENEMIES-bosses.md l.575 to l.583 (card R3, Wheel and Gore: "When: the rider is within 4 L"; its
// Recovery is the loop's opening). The two meet at R3's place of the loop: a rider who stands on the trail
// ahead is within R3's range too. The role asks its signature first (runner.ts, `shies` before `seek`), so
// at R3's place a rider on the trail ahead makes it shy; after the shy's opening the loop is taken up at the
// same place, and R3 is played as soon as its When holds.
//
// THE RIDES: every fight of the Fox in the data (the levels of land 1 that hold a Runner), the real loop
// with every real module, from one tick before its mark on the wave clock. Five riders. Three are the bed's
// own (tests/sim/integration/bed.ts): the kiter (EveryTickRider), and the two of addendum 005, `straight`
// and `far` (AwayRider). Two are this measure's, since none of the bed's rides at a Runner: the `chaser`
// steers straight at its body; the `header` does what the card's "Can do" says, he steers at the far end of
// the trail and stands when he is on it. Each rides the warning as the kiter does. His health is filled on
// every tick, so that a fight is ridden to its end whatever hits him; the hits are counted.
// No rider's place is a player's: these are the measure's hands.
//
// Every number of the game is read by its name from the data.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file that names none of its own, in milliseconds: a named number of
// the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file
// stands on vitest's own 5,000). Its ground: such a test rides a fixture, well under a second alone, and a
// whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { STEER_GRID, buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { LevelId, State } from '../../../src/sim/index';
import { kitCardNumber, levels } from '../../../src/data/index';
import { orderOf, runner, runnerOwn } from '../../../src/sim/boss/runner';
import type { RunnerKit } from '../../../src/sim/boss/runner';
import { headOff, headOffOwn } from '../../../src/sim/boss/runner-la1';
import { NEAR, at, hazardById, rideTo, roleFixture, tick, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';
import { AwayRider, EveryTickRider } from '../integration/bed';
import type { BedRider } from '../integration/bed';

const data = buildData();

/** The test's own choices, no numbers of the game. */
const ALL = process.env['FOX_TRAIL'] === 'all';
const SEEDS = ALL ? 10 : 1;
/**
 * The time limit of the rides, in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number
 * of the test's own, at least 240,000 for a test that rides the real loop): they ride the real loop.
 */
const RIDES_MS = 900_000;

const RIDER_R = data.number('rider_body_radius_L');

/** Every fight of the Fox: the levels of land 1 that hold a Runner, and the fight's place in the level. */
const FOX_LEVELS: { id: LevelId; fight: number }[] = [];
for (const land of levels) {
  if (land.number !== 1) continue;
  for (const lv of land.levels) {
    const fight = lv.fights.findIndex((x) => x.role === 'Runner');
    if (fight >= 0) FOX_LEVELS.push({ id: `LA${land.number}.${lv.level}` as LevelId, fight });
  }
}

type Way = 'kiter' | 'straight' | 'far' | 'chaser' | 'header' | 'planter' | 'header who leaves the lane' | 'planter who leaves the lane';
const WAYS: Way[] = ['kiter', 'straight', 'far', 'chaser', 'header', 'planter', 'header who leaves the lane', 'planter who leaves the lane'];

type Place = { x: number; y: number };

/**
 * How far along the trail, from the Runner's middle, the rider's body touches it; null when it does not.
 * The reckoning of the signature's own `shies` (runner-la1.ts), with no range: the whole trail is asked.
 */
function onTrail(trail: Place[], from: Place, rider: Place): number | null {
  let gone = 0;
  let a = from;
  for (const b of trail) {
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    if (length > 0) {
      const ux = (b.x - a.x) / length;
      const uy = (b.y - a.y) / length;
      const along = Math.max(0, Math.min(length, (rider.x - a.x) * ux + (rider.y - a.y) * uy));
      if (gone + along > 0 && Math.hypot(a.x + ux * along - rider.x, a.y + uy * along - rider.y) <= RIDER_R) return gone + along;
    }
    gone += length;
    a = b;
  }
  return null;
}

/**
 * The measure's riders. The chaser steers at the Runner's body. The header steers at the far end of its
 * trail ("cut across the ring's chord to the trail's end", l.177) and the planter at the place of the trail
 * nearest him; each stands when his body is on the trail ("Plant the horse on the trail and wait"), and
 * while there is no trail the header rides at the body and the planter stands. The two who leave the lane
 * do the same, and while a Wheel and Gore is under way they ride square to the line from the boar to them,
 * to the side the ring's middle lies on.
 */
class ToRider implements BedRider {
  private readonly kiter: EveryTickRider;
  /** The way he leaves the lane of the Wheel and Gore under way. */
  private out: Place | null = null;

  constructor(seed: number, private readonly way: Exclude<Way, 'kiter' | 'straight' | 'far'>) {
    this.kiter = new EveryTickRider(seed);
  }

  inputs(state: State): ReturnType<BedRider['inputs']> {
    const fight = state.boss;
    const body = fight !== null && fight.stage === 'fight' ? state.enemies.find((e) => e.id === fight.enemyId && !e.gone) : undefined;
    if (state.run.overlay !== null || fight === null || body === undefined) return this.kiter.inputs(state);
    const trail = headOffOwn(fight).trail;
    const me = state.rider.pos;
    const steer = (dx: number, dy: number): ReturnType<BedRider['inputs']> => {
      const d = Math.hypot(dx, dy);
      if (!(d > 0)) return [{ type: 'steer', x: 0, y: 0 }];
      return [{ type: 'steer', x: Math.round((dx / d) * STEER_GRID) + 0, y: Math.round((dy / d) * STEER_GRID) + 0 }];
    };
    const leaves = this.way === 'header who leaves the lane' || this.way === 'planter who leaves the lane';
    const plants = this.way === 'planter' || this.way === 'planter who leaves the lane';
    if (this.way === 'chaser' || trail.length === 0) {
      if (leaves && runnerOwn(fight).attack === 'gore') {
        // Square to the lane as it was laid, to the side the ring's middle lay on (the other side may be
        // the wall): the way is chosen once, on the tick he sees the tell.
        if (this.out === null) {
          const sx = -(me.y - body.pos.y);
          const sy = me.x - body.pos.x;
          const inward = fight.ring === null ? 1 : Math.sign(sx * (fight.ring.x - me.x) + sy * (fight.ring.y - me.y)) || 1;
          this.out = { x: sx * inward, y: sy * inward };
        }
        return steer(this.out.x, this.out.y);
      }
      this.out = null;
      // With no trail to ride for (it stands, or strikes), a planter stands where he is.
      if (plants) return steer(0, 0);
      return steer(body.pos.x - me.x, body.pos.y - me.y);
    }
    this.out = null;
    if (onTrail(trail, body.pos, me) !== null) return steer(0, 0);
    let to: Place = trail[trail.length - 1]!;
    if (plants) {
      let best = Infinity;
      for (const p of trail) {
        const d = Math.hypot(p.x - me.x, p.y - me.y);
        if (d < best) {
          best = d;
          to = p;
        }
      }
    }
    return steer(to.x - me.x, to.y - me.y);
  }
}

function riderOf(way: Way, seed: number): BedRider {
  if (way === 'kiter') return new EveryTickRider(seed);
  if (way === 'straight' || way === 'far') return new AwayRider(seed, way);
  return new ToRider(seed, way);
}

/** What one rider's fights came to. */
interface Tally {
  fights: number;
  away: number;
  killed: number;
  unended: number;
  /** The times the loop came to R3's place, and the ticks it fled there waiting for R3's When. */
  r3Places: number;
  r3Ticks: number;
  /** Of those ticks: the rider on the trail ahead of it, anywhere on its length. */
  r3OnTrail: number;
  /** How a stay at R3's place ended: a Wheel and Gore begun, a shy, the ride for the gate. */
  r3Gore: number;
  r3Shy: number;
  r3Gate: number;
  /** The Wheel and Gores begun with the rider on the trail ahead on that tick, how far along it he was, and those whose lane hit him. */
  goreOnTrail: number;
  goreOnTrailAlong: number[];
  goreOnTrailHit: number;
  /** The shies, by where the loop stood: at the place of an attack, or in a rest. */
  shies: Record<string, number>;
  /** Wheel and Gores begun, and those whose lane hit the rider. */
  gores: number;
  goreHits: number;
  /** After a shy at R3's place: what came next, and for a Gore how long after the opening's end and whether it hit. */
  afterGore: number;
  afterGoreHit: number;
  afterGoreTicks: number[];
  afterShy: number;
  afterEnd: number;
  /** The rider's hits of the whole fight, by the attack's name. */
  hits: Record<string, number>;
  /**
   * Hits while it stood open from a shy (l.178: "heading it off never hurts the rider"): by its body or a
   * mark it laid after it shied; by a mark it laid before; by others (its helpers, the wave).
   */
  ownHitsInShy: number;
  oldMarksInShy: number;
  othersHitsInShy: number;
}

const tally = (): Tally => ({
  fights: 0, away: 0, killed: 0, unended: 0, r3Places: 0, r3Ticks: 0, r3OnTrail: 0, r3Gore: 0, r3Shy: 0, r3Gate: 0, goreOnTrail: 0, goreOnTrailAlong: [], goreOnTrailHit: 0,
  shies: {}, gores: 0, goreHits: 0, afterGore: 0, afterGoreHit: 0, afterGoreTicks: [], afterShy: 0, afterEnd: 0, hits: {}, ownHitsInShy: 0, oldMarksInShy: 0, othersHitsInShy: 0,
});
const median = (list: number[]): number => (list.length === 0 ? 0 : [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)]!);

function ride(level: { id: LevelId; fight: number }, seed: number, way: Way, t: Tally): void {
  const row = data.level(level.id);
  const sim = createSim({ ...firstRideStart(data), level: level.id, firstRun: false }, seed, 'computer', buildModules());
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < level.fight);
  state.clock.wave = sim.ctx.ticks(row.fights[level.fight]!.atS) - 1;
  const rider = riderOf(way, seed);
  const cap = 2 * sim.ctx.ticks(data.number('boss_warning_s')) + 2 * sim.ctx.ticks(data.number('runner.escape_s')) + sim.ctx.ticks(row.lengthS);
  let began = false;
  /** The loop as the tick before left it. */
  let prev: { phase: string; place: string; attack: string; shied: boolean; leaving: boolean } | null = null;
  /** A shy at R3's place whose sequel is not seen yet: the tick its opening ends. */
  let pending: number | null = null;
  /** The Wheel and Gore under way: its mark's name, and what it began from. */
  let gore: { name: string; afterShy: boolean; onTrail: boolean; hit: boolean } | null = null;
  /** The tick it last shied. */
  let shyAt = -1;
  t.fights += 1;
  for (let i = 0; i < cap && state.run.end === null; i += 1) {
    state.rider.hp = state.rider.maxHp;
    // Before the tick: is the rider on the trail ahead, as the role is about to find him?
    const before = state.boss;
    const bodyBefore = before !== null && before.stage === 'fight' ? state.enemies.find((e) => e.id === before.enemyId && !e.gone) : undefined;
    const along = before !== null && bodyBefore !== undefined ? onTrail(headOffOwn(before).trail, bodyBefore.pos, state.rider.pos) : null;
    const events = sim.step(rider.inputs(state)).events;
    const fight = state.boss;
    if (fight === null) {
      if (began) break;
      continue;
    }
    began = true;
    const body = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
    if (fight.stage !== 'fight' || body === undefined) continue;
    const own = runnerOwn(fight);
    const place = orderOf(own)[own.step] ?? '';
    const inShy = own.shied && own.phase === 'opening';
    if (inShy && !(prev?.shied ?? false)) shyAt = state.clock.tick;
    for (const e of events) {
      if (e.type !== 'riderHit') continue;
      t.hits[e.attack] = (t.hits[e.attack] ?? 0) + 1;
      if (inShy) {
        // A mark it laid before it shied (the caltrops of card R1 lie for their time) is no part of the shy.
        const laidBefore = state.hazards.some((h) => h.ownerId === body.id && h.attack === e.attack && h.liveAt <= shyAt);
        if (e.from !== body.id) t.othersHitsInShy += 1;
        else if (laidBefore) t.oldMarksInShy += 1;
        else t.ownHitsInShy += 1;
      }
      if (gore !== null && !gore.hit && e.attack === gore.name && e.from === body.id) {
        gore.hit = true;
        t.goreHits += 1;
        if (gore.afterShy) t.afterGoreHit += 1;
        if (gore.onTrail) t.goreOnTrailHit += 1;
      }
    }
    if (own.attack !== 'gore') gore = null;
    if (prev !== null) {
      const wasAtR3 = prev.phase === 'run' && prev.place === 'gore' && !prev.leaving;
      if (wasAtR3) {
        t.r3Ticks += 1;
        if (along !== null) t.r3OnTrail += 1;
      }
      // The loop comes to R3's place when the rest before it ends, or the opening of a shy made there.
      const cameToR3 = place === 'gore' && !own.leaving && (prev.place !== 'gore' || (prev.shied && !own.shied)) && (own.phase === 'run' || own.attack === 'gore');
      if (cameToR3) t.r3Places += 1;
      if (inShy && !prev.shied) {
        const where = prev.phase === 'rest' ? 'a rest' : prev.place;
        t.shies[where] = (t.shies[where] ?? 0) + 1;
        if (pending !== null) t.afterShy += 1;
        pending = wasAtR3 ? own.until : null;
        if (wasAtR3) t.r3Shy += 1;
      }
      if (own.attack === 'gore' && prev.attack !== 'gore') {
        t.gores += 1;
        t.r3Gore += 1;
        gore = { name: state.hazards.find((h) => own.hazards.includes(h.id))?.attack ?? '', afterShy: pending !== null, onTrail: along !== null, hit: false };
        if (along !== null) {
          t.goreOnTrail += 1;
          t.goreOnTrailAlong.push(along);
        }
        if (pending !== null) {
          t.afterGore += 1;
          t.afterGoreTicks.push(state.clock.tick - pending);
          pending = null;
        }
      }
      if (own.leaving && !prev.leaving && (wasAtR3 || cameToR3)) t.r3Gate += 1;
    }
    prev = { phase: own.phase, place, attack: own.attack, shied: own.shied, leaving: own.leaving };
  }
  if (pending !== null) t.afterEnd += 1;
  const died = state.stats.bossKillTicks[state.stats.bossKillTicks.length - 1];
  if (state.boss === null && state.fightsDone.includes(level.fight)) {
    if (died !== undefined && died >= 0) t.killed += 1;
    else t.away += 1;
  } else t.unended += 1;
}

describe('the Fox\'s trail, measured: a rider on the trail ahead of it at the place of the Wheel and Gore (LA1 l.176; ENEMIES-bosses.md l.575)', () => {
  it(`${SEEDS} seeds a level on the ${FOX_LEVELS.length} levels of land 1 that hold a Runner, ${WAYS.length} riders: every fight ends, and a shy never hurts the rider`, () => {
    expect(FOX_LEVELS.length).toBeGreaterThan(0);
    for (const way of WAYS) {
      const t = tally();
      for (const level of FOX_LEVELS) for (let seed = 1; seed <= SEEDS; seed += 1) ride(level, seed, way, t);
      const list = (r: Record<string, number>): string => Object.keys(r).sort().map((k) => `${k} ${r[k]}`).join(', ') || 'none';
      const shies = Object.values(t.shies).reduce((a, b) => a + b, 0);
      const one = (n: number): string => n.toFixed(2);
      console.log(`FOX TRAIL (${FOX_LEVELS.map((l) => l.id).join(', ')}; ${SEEDS} seeds a level; the real loop), the rider ${way}: ${t.fights} fights; the Fox got away at ${t.away}, was killed at ${t.killed}, the fight did not end at ${t.unended}`
        + `; R3'S PLACE: the loop came to it ${t.r3Places} times and fled there ${t.r3Ticks} ticks waiting for R3's When, the rider on the trail ahead of it in ${t.r3OnTrail} of those ticks; a stay there ended in a Wheel and Gore ${t.r3Gore} times, in a shy ${t.r3Shy} times, in the ride for the gate ${t.r3Gate} times`
        + `; of the ${t.gores} Wheel and Gores begun, ${t.goreOnTrail} began with the rider on the trail ahead (${one(median(t.goreOnTrailAlong))} L along it from its middle at the median, ${one(Math.min(...(t.goreOnTrailAlong.length > 0 ? t.goreOnTrailAlong : [0])))} L at the least) and the lane hit him in ${t.goreOnTrailHit} of those; the lane hit the rider in ${t.goreHits} of all`
        + `; SHIES: ${shies} (by the loop's place: ${list(t.shies)}); after a shy at R3's place a Wheel and Gore came next ${t.afterGore} times (${median(t.afterGoreTicks)} ticks after the opening's end at the median, ${Math.max(0, ...t.afterGoreTicks)} at the most; its lane hit the rider ${t.afterGoreHit} times), another shy ${t.afterShy} times, the fight's end ${t.afterEnd} times`
        + `; the rider's hits by attack: ${list(t.hits)}; while it stood open from a shy: hits by its body or a mark laid after it shied ${t.ownHitsInShy}, by a mark it laid before ${t.oldMarksInShy}, by others ${t.othersHitsInShy}`);
      expect(t.unended, `the rider ${way}`).toBe(0);
      // "heading it off never hurts the rider" (l.178): its body does not hurt and it lays no mark while it stands open from a shy.
      expect(t.ownHitsInShy, `the rider ${way}`).toBe(0);
    }
  }, RIDES_MS);
});

// ---------------------------------------------------------------------------------------------------
// R3's place, set by the test's own hand (the rides above never find the Runner fleeing there with the
// rider beyond R3's range: the Wheel and Gore began on the tick the loop came to its place in every one).
// The role alone with the Keep's signature, as tests/sim/boss/runner-la1.test.ts plays it.

type F = RoleFixture<RunnerKit>;
const far = (a: Place, b: Place): number => Math.hypot(a.x - b.x, a.y - b.y);
const WITHIN_R3 = kitCardNumber('R3', 'When', 'within_L');
/** Farther from the Runner than every card's range: no attack starts. */
const BEYOND = Math.max(...(['R1', 'R2', 'R3', 'R4'] as const).map((c) => kitCardNumber(c, 'When', 'within_L'))) + RIDER_R;

/**
 * The Fox flees from the ring's middle toward the right, the rider far behind it on the left, the first
 * stride of that flight ridden and the trail laid; and the loop stands at the Wheel and Gore's place (a
 * stage of the test, as runner-la1.test.ts sets it for the trail's end).
 */
function atR3(): F {
  const f = roleFixture((frame) => runner(frame, [headOff()]), 'Runner');
  rideTo(f, at(f.body.pos, Math.PI, BEYOND));
  tick(f);
  const from = { x: f.fight.ring!.x, y: f.fight.ring!.y };
  f.body.pos = { ...from };
  f.body.prev = { ...from };
  headOffOwn(f.fight).trail = [];
  rideTo(f, at(from, Math.PI, BEYOND));
  tick(f);
  const own = runnerOwn(f.fight);
  expect(own.phase).toBe('run');
  own.step = orderOf(own).indexOf('gore');
  // Still beyond R3's range: it flees on at R3's place and plays nothing.
  tick(f);
  expect(own.phase).toBe('run');
  expect(own.attack).toBe('');
  expect(headOffOwn(f.fight).trail.length).toBeGreaterThan(0);
  return f;
}

/** The place on the trail so far along it from the Runner's middle. */
function along(f: F, length: number): Place {
  let gone = 0;
  let a: Place = f.body.pos;
  for (const b of headOffOwn(f.fight).trail) {
    const d = far(a, b);
    if (gone + d >= length) return { x: a.x + ((b.x - a.x) / d) * (length - gone), y: a.y + ((b.y - a.y) / d) * (length - gone) };
    gone += d;
    a = b;
  }
  throw new Error(`the trail is ${gone} L long, shorter than ${length} L`);
}

const opens = (f: F): number => f.ctx.events.filter((e) => e.type === 'bossOpen' && e.open).length;

describe('the Fox at the place of the Wheel and Gore, the rider on the trail ahead (LA1 l.176; ENEMIES-bosses.md l.575 to l.583)', () => {
  it('within the Head Off\'s range: it shies, open, and spills its coins; and when that opening ends, the rider still there, the Wheel and Gore is told on that tick, down a lane toward him, and hurts no sooner than its tell\'s time', () => {
    const f = atR3();
    const own = runnerOwn(f.fight);
    const reach = f.body.hurtRadius + f.data.number('fox.headoff_range_L');
    // The test's condition: a place within the Head Off's range is within R3's When too.
    expect(reach).toBeLessThan(WITHIN_R3);
    rideTo(f, along(f, reach - NEAR));
    tick(f);
    // The signature is asked before the card: it shies, and no Wheel and Gore is told.
    expect(own.phase).toBe('opening');
    expect(own.shied).toBe(true);
    expect(own.attack).toBe('');
    expect(f.fight.open).toBe(true);
    expect(f.calls.placed).toHaveLength(f.data.number('fox.headoff.coins'));
    expect(f.state.hazards.filter((h) => h.ownerId === f.body.id)).toHaveLength(0);
    // He plants the horse and waits. The opening is whole.
    const stood = until(f, () => own.phase !== 'opening', 'the opening ends');
    expect(stood).toBe(f.ctx.ticks(f.data.number('runner.opening_s')));
    // The loop goes on from R3's place, and its When holds: the tell begins on the tick the opening ended.
    expect(far(f.body.pos, f.state.rider.pos)).toBeLessThanOrEqual(WITHIN_R3);
    expect(own.phase).toBe('tell');
    expect(own.attack).toBe('gore');
    expect(f.fight.open).toBe(false);
    const lane = hazardById(f, own.hazards[0]!);
    expect(lane.phase).toBe('tell');
    expect(lane.liveAt - f.state.clock.tick).toBeGreaterThanOrEqual(f.ctx.ticks(f.data.number('runner.gore.tell_s')));
    // The lane runs from the boar toward the rider (the body card's mark, LA1 l.172).
    const l = own.lane;
    const to = far(f.body.pos, f.state.rider.pos);
    expect(((l.x1 - l.x0) * (f.state.rider.pos.x - f.body.pos.x) + (l.y1 - l.y0) * (f.state.rider.pos.y - f.body.pos.y)) / (l.length * to)).toBeCloseTo(1, 6);
    // No second spray: the Wheel and Gore spills nothing.
    expect(f.calls.placed).toHaveLength(f.data.number('fox.headoff.coins'));
  });

  it('beyond the Head Off\'s range and within R3\'s When: the Wheel and Gore is told, with no shy, no opening and no coin', () => {
    const f = atR3();
    const own = runnerOwn(f.fight);
    const reach = f.body.hurtRadius + f.data.number('fox.headoff_range_L') + RIDER_R;
    // The test's condition: there is such a place on the trail.
    expect(reach + NEAR).toBeLessThan(WITHIN_R3);
    const spot = along(f, (reach + WITHIN_R3) / 2);
    expect(far(f.body.pos, spot)).toBeLessThanOrEqual(WITHIN_R3);
    expect(onTrail(headOffOwn(f.fight).trail, f.body.pos, spot)).not.toBeNull();
    const before = opens(f);
    rideTo(f, spot);
    tick(f);
    expect(own.phase).toBe('tell');
    expect(own.attack).toBe('gore');
    expect(own.shied).toBe(false);
    expect(opens(f)).toBe(before);
    expect(f.calls.placed).toHaveLength(0);
    // "A trail shows only a path it will run": it plants its feet, and the trail is gone.
    expect(headOffOwn(f.fight).trail).toHaveLength(0);
  });

  it('planted on the trail beyond R3\'s range, waiting (l.177): the Runner rides its trail to him, and the range it comes into first decides: R3\'s When, measured from its middle, before the Head Off\'s, measured in front of its body', () => {
    const f = atR3();
    const own = runnerOwn(f.fight);
    const reach = f.body.hurtRadius + f.data.number('fox.headoff_range_L') + RIDER_R;
    const trail = headOffOwn(f.fight).trail;
    const length = trail.reduce((sum, p, k) => sum + far(k === 0 ? f.body.pos : trail[k - 1]!, p), 0);
    // The test's conditions: the trail reaches beyond R3's range, and R3's range beyond the Head Off's.
    expect(length).toBeGreaterThan(WITHIN_R3 + RIDER_R);
    expect(WITHIN_R3).toBeGreaterThan(reach);
    const spot = along(f, (WITHIN_R3 + RIDER_R + length) / 2);
    expect(far(f.body.pos, spot)).toBeGreaterThan(WITHIN_R3);
    rideTo(f, spot);
    const before = opens(f);
    let rode = 0;
    let last = far(f.body.pos, spot);
    until(f, () => {
      if (own.phase !== 'run') return true;
      // It comes on along its trail, the rider on it ahead: the trail is no lie.
      const now = far(f.body.pos, spot);
      if (rode > 0) expect(now).toBeLessThan(last);
      // The card's When is asked before the tick's stride: all but the last stride end beyond its range.
      if (rode > 0) expect(last).toBeGreaterThan(WITHIN_R3);
      expect(onTrail(headOffOwn(f.fight).trail, f.body.pos, spot)).not.toBeNull();
      last = now;
      rode += 1;
      rideTo(f, spot);
      return false;
    }, 'it stops fleeing');
    expect(rode).toBeGreaterThan(0);
    // The first tick he is within R3's When, it plants its feet: no shy, no opening, no coin.
    expect(far(f.body.pos, spot)).toBe(last);
    expect(far(f.body.pos, spot)).toBeLessThanOrEqual(WITHIN_R3);
    expect(far(f.body.pos, spot)).toBeGreaterThan(reach);
    expect(own.phase).toBe('tell');
    expect(own.attack).toBe('gore');
    expect(own.shied).toBe(false);
    expect(opens(f)).toBe(before);
    expect(f.calls.placed).toHaveLength(0);
    console.log(`FOX TRAIL, R3's place by the numbers of the data: R3's When ${WITHIN_R3} L from its middle; the Head Off reaches ${reach.toFixed(2)} L along the trail from its middle (its hurt radius ${f.body.hurtRadius} L, fox.headoff_range_L ${f.data.number('fox.headoff_range_L')} L, the rider's body ${RIDER_R} L); the trail of fox.path_preview_s is ${length.toFixed(2)} L long; a rider planted ${far(f.body.pos, spot).toFixed(2)} L ahead when it planted its feet`);
  });
});
