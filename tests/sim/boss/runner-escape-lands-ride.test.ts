// THE RUNNER'S ESCAPE IN EVERY LAND, ON THE REAL LOOP (the keeper's row O2975, lot 1; the lead's br186 of
// Dec 10, 2026, 10:39 PM MT: "the Runner's five Escape lines, each read against its land's tests first,
// tests alone").
//
// THE LINES. Each land's card of its Runner ends with its Escape line, and by a count of the lines a test
// cites five of the eight were cited by none: game-plan/boss-cards/LA1-borderland-keep.md l.182,
// LA4-scorched-wastes.md l.193, LA5-frostpeak-pass.md l.165, LA6-ashen-citadel.md l.164 and
// LA8-dawnreach-terrace.md l.205. The other three say the same law in their own words
// (LA2-blackwood-weald.md l.172, LA3-blighted-mire.md l.173, LA7-gloaming-glade.md l.200), and all eight
// are ridden here. The line, as LA1 l.182 has it:
//   "Escape (LR32): the escape bar runs only while the fight is live. At `runner.escape_s` the Runner
//   finishes the attack under way, starts no other, and rides for the gate farthest from the knight. ...
//   Its helpers fade with no reward. The ring breaks into gems worth `runner.escape_payout_levels` (half a
//   middle boss's payment). No chest and no gold pile. Coins it spilled are ordinary coins: those on the
//   ground stay to be picked up, up to `runner.trail_gold_cap` for the fight."
//
// WHAT STOOD BEFORE. The role's law is held on a fixture, whose enemies and field are the contract's stubs
// (tests/sim/boss/runner.test.ts; roles.test.ts, "the two ends of a Runner"), and the gems are held on the
// real loop on one level of each map shape (escape-gems-ride.test.ts). No test rode a land's own Runner to
// its escape in each land and read the line's clauses there together.
//
// THE RIDES: every fight of a Runner the data lays, the real loop with every real module, from one tick
// before the fight's mark on the wave clock, two seeds of the bed, three knights: the bed's kiter, the
// bed's knight who keeps as far from the boss as he can, and a knight of this file who rides straight at
// it, so that the bar runs out on many moments of its loop. His health is filled on every tick. No
// knight's hand is a player's: they are the measure's.
//
// WHAT IS READ, each by the test's own reading of the contract's words: the bar (`fight.escapeLeft`), the
// gates (`ring.gates`), the events of the boss, what the boss's module lays on the field (a tap on the
// field's `place` that changes nothing of it), the helpers, the coins and the chests of the state. The
// role's own bag is read for what was under way: its attack, its phase and the tick that phase ends, on
// the tick before the bar runs out and on the tick it does; and for its count of the gold it spilled.
//
// NOT HELD HERE, and where it is: the key poses (the scene's); "at Run with its usual Sprint bursts" of
// LA4 l.193 (runner-la4.test.ts); "leaves the rails" of LA8 l.205 (runner-la8.test.ts); where the gems lie
// (escape-gems-ride.test.ts); the cap of the spilled gold, which no ride of these nears (the print says the
// most a fight spilled): a coin past `runner.trail_gold_cap` spills nothing, on the fixture
// (runner.test.ts, "a coin event past runner.trail_gold_cap spills nothing"; runner-spill-count.test.ts).
// A LAND'S BEAT under way when the bar runs out is counted and not held to its end: a beat may be ended on
// any tick by its own land's word or by a hit (beat.ts, `endWith`), so the test cannot tell a beat dropped
// by the bar from one that ended of itself. What follows it is held as for an attack: no new tell, the
// gate's rules. No number of the game is typed: each is read by its name.
import { describe, expect, it, vi } from 'vitest';
import { levels } from '../../../src/data/index';
import { runnerKit, runnerOwn } from '../../../src/sim/boss/runner';
import { STEER_GRID, ticksOf } from '../../../src/sim/contract/index';
import type { InputBody, LevelId, Modules, State, Vec } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { AwayRider, BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import type { BedRider } from '../integration/bed';

/**
 * The time limit of a test of this file, in the machine's milliseconds: it rides the real loop with every
 * real module (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: at least 240,000 for such a test). A named
 * number of the file's own, no number of the game.
 */
const REAL_RIDE_MS = 240_000;
vi.setConfig({ testTimeout: REAL_RIDE_MS });

/** Two places are one, two worths are one: the sums of the test's own reading, no number of the game. */
const NEAR = 1e-6;
/** The step of the test's walk out through a gate, in L: the test's own. */
const GRAIN_L = 1 / 16;

const dist = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

/** The whole bar, in ticks. */
const FULL = ticksOf(data.number('runner.escape_s'));
const GEMS = data.number('runner.escape_gem_count');
const PAYOUT = data.number('runner.escape_payout_levels');

/** A fight of a Runner, as the data lays it. */
interface Where {
  level: LevelId;
  land: number;
  fight: number;
}
const FIGHTS: Where[] = [];
for (const land of levels) {
  for (const lv of land.levels) {
    lv.fights.forEach((f, at) => {
      if (f.role === 'Runner') FIGHTS.push({ level: `LA${land.number}.${lv.level}`, land: land.number, fight: at });
    });
  }
}

/** The three knights. */
type Way = 'kiter' | 'far' | 'toward';
const WAYS: readonly Way[] = ['kiter', 'far', 'toward'];

/** The knight of this file: straight at the boss while its fight stands, the bed's kiter before it and at every question. */
class TowardRider implements BedRider {
  private readonly kiter: EveryTickRider;

  constructor(seed: number) {
    this.kiter = new EveryTickRider(seed);
  }

  inputs(state: State): InputBody[] {
    const fight = state.boss;
    const body = fight !== null && fight.stage === 'fight' ? state.enemies.find((e) => e.id === fight.enemyId && !e.gone) : undefined;
    if (state.run.overlay !== null || body === undefined) return this.kiter.inputs(state);
    const x = body.pos.x - state.rider.pos.x;
    const y = body.pos.y - state.rider.pos.y;
    const d = Math.hypot(x, y);
    if (!(d > 0)) return this.kiter.inputs(state);
    return [{ type: 'steer', x: Math.round((x / d) * STEER_GRID) + 0, y: Math.round((y / d) * STEER_GRID) + 0 }];
  }
}

const riderOf = (way: Way, seed: number): BedRider => (way === 'kiter' ? new EveryTickRider(seed) : way === 'far' ? new AwayRider(seed, 'far') : new TowardRider(seed));

/** The order of an attack's phases, as the role words them: a phase never goes back in it. */
const ORDER: readonly string[] = ['tell', 'strike', 'recovery'];

/** What a ride saw. */
interface Seen {
  end: 'away' | 'killed' | 'unended';
  /** Every clause the ride broke, in the test's words; none where the line holds. */
  faults: string[];
  /** The ticks the bar stood whole before it first fell (the fight's entry), and the ticks it took to run out from there. */
  ran: number;
  /** An attack was under way on the tick the bar ran out, and of those: it stood in its tell. */
  underWay: boolean;
  inTell: boolean;
  /** A land's own beat was under way on that tick. */
  inBeat: boolean;
  /** The gate that unbarred was not the farthest from the knight (the lead's ruling of Dec 4, 2026: the other gate). */
  other: boolean;
  /** Helpers that stood on the tick before the escape. */
  helpers: number;
  /** Coins and pouches that lay on the ground on the tick before the escape, and the gold the fight spilled by the role's count at its most. */
  coins: number;
  spilt: number;
  /** The ticks from the bar's end to the gate's unbarring, and from there to the escape. */
  toGate: number;
  toEscape: number;
}

const RIDDEN = new Map<string, Seen>();
function ride(where: Where, seed: number, way: Way): Seen {
  const key = `${where.level}|${where.fight}|${seed}|${way}`;
  let got = RIDDEN.get(key);
  if (got === undefined) {
    got = rideOnce(where, seed, way);
    RIDDEN.set(key, got);
  }
  return got;
}

/**
 * One ride, with the field's `place` set back when it is over. buildModules hands every sim the SAME module
 * objects (src/sim/index.ts), so a tap laid over `place` and left there would stand under the next ride's tap
 * (the boss builder's line of Dec 11, 2026, 10:13 PM MT; the keeper's row O3282): each ride takes its own tap off.
 */
function rideOnce(where: Where, seed: number, way: Way): Seen {
  const modules = buildModules();
  const place = modules.field.place;
  try {
    return rideTapped(where, seed, way, modules);
  } finally {
    modules.field.place = place;
  }
}

function rideTapped(where: Where, seed: number, way: Way, modules: Modules): Seen {
  const tag = `${where.level} fight ${where.fight}, seed ${seed}, ${way}`;
  const row = data.level(where.level);
  // THE TAP on the real field's `place`: every call goes through untouched. What is laid on a step is
  // written down with the worth of a level-up as it stood when the first thing of the step was laid.
  let laid: { kind: string; worth: number }[] = [];
  let need = 0;
  const place = modules.field.place;
  modules.field.place = (st, cx, thing) => {
    if (laid.length === 0) need = cx.modules.cards.xpForNextLevel(st, cx);
    laid.push({ kind: thing.kind, worth: thing.kind === 'gem' ? thing.xp : 0 });
    place(st, cx, thing);
  };
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', modules);
  const state = sim.state;
  const ctx = sim.ctx;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
  state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
  const rider = riderOf(way, seed);
  const kit = runnerKit(data, where.land);
  const seen: Seen = { end: 'unended', faults: [], ran: 0, underWay: false, inTell: false, inBeat: false, other: false, helpers: 0, coins: 0, spilt: 0, toGate: -1, toEscape: -1 };
  const fault = (what: string): void => { if (seen.faults.length < 8) seen.faults.push(`${tag}: ${what}`); };
  /** The bar as it stood after the last step; -1 before it is said. */
  let left = -1;
  /** The tick the bar ran out, and the role's two words on it. */
  let out = -1;
  let attack = '';
  let phase = '';
  /** The tick a gate unbarred, and which. */
  let unbarred = -1;
  let gate = -1;
  /** The tick the role set for the end of the phase that was under way when the bar ran out. */
  let until = -1;
  /** A strike of the attack under way was said after the bar ran out. */
  let struck = false;
  /** The role's words as they stood after the step before: what the bar's last tick found under way. */
  let was = { attack: '', phase: '', until: -1 };
  // The guard of the ride: as long as the level's waves last, a length of the data.
  const cap = ticksOf(row.lengthS);
  for (let steps = 0; steps < cap && state.run.end === null; steps++) {
    state.rider.hp = state.rider.maxHp;
    const before = state.boss;
    const mine = before !== null && before.fight === where.fight;
    const helpers = state.enemies.filter((e) => e.form === 'helper' && !e.gone).length;
    const coins = state.field.coins.map((c) => ({ id: c.id, line: c.line }));
    const chests = state.field.chests.length;
    const knightBefore = { x: state.rider.pos.x, y: state.rider.pos.y };
    const tick = state.clock.tick;
    laid = [];
    const events = sim.step(rider.inputs(state)).events;
    if (!mine) continue;
    if (events.some((e) => e.type === 'bossKilled' && e.fight === where.fight)) {
      seen.end = 'killed';
      break;
    }
    const escaped = events.find((e) => e.type === 'bossEscaped');
    if (escaped !== undefined && escaped.type === 'bossEscaped') {
      // THE ESCAPE. It comes after the bar has run out and a gate has unbarred, and at that gate.
      seen.end = 'away';
      seen.helpers = helpers;
      seen.coins = coins.length;
      if (out < 0) fault('it got away before the bar ran out');
      if (unbarred < 0) fault('it got away with no gate unbarred');
      seen.toEscape = state.clock.tick - unbarred;
      const ring = before.ring;
      const body = state.enemies.find((e) => e.id === before.enemyId);
      if (ring !== null && ring.gates !== undefined && gate >= 0) {
        const g = ring.gates[gate]!;
        const at = { x: ring.x + Math.cos(g.dir) * ring.r, y: ring.y + Math.sin(g.dir) * ring.r };
        // It stands in the gate: its middle no farther from the gate's point than its own radius.
        if (dist(escaped.pos, at) > kit.bodyR + NEAR) fault(`it left ${dist(escaped.pos, at)} L from the gate that unbarred`);
      }
      if (body !== undefined && !body.gone) fault('its body still stands after the escape');
      if (state.boss !== null) fault('the fight still stands after the escape');
      // "Its helpers fade with no reward": none stands, none is told as killed, and nothing is laid for them.
      if (state.enemies.some((e) => e.form === 'helper' && !e.gone)) fault('a helper still stands after the escape');
      if (events.some((e) => e.type === 'enemyKilled')) fault('a kill is told on the tick of the escape');
      // "The ring breaks into gems worth `runner.escape_payout_levels`": the gems alone are laid, the
      // data's count of them, and their worth is that share of a level-up as it stood.
      const gems = laid.filter((t) => t.kind === 'gem');
      if (laid.length !== gems.length) fault(`a thing that is no gem is laid on the tick of the escape (${laid.map((t) => t.kind).join(', ')})`);
      if (gems.length !== GEMS) fault(`${gems.length} gems are laid, not the data's ${GEMS}`);
      const worth = gems.reduce((a, g) => a + g.worth, 0);
      if (Math.abs(worth - PAYOUT * need) > NEAR * PAYOUT * need) fault(`the gems are worth ${worth}, not ${PAYOUT * need}`);
      // "No chest and no gold pile."
      if (events.some((e) => e.type === 'chestDropped' || e.type === 'itemDropped')) fault('a chest or an item is dropped on the tick of the escape');
      if (state.field.chests.length !== chests) fault('a chest lies on the ground that did not before the escape');
      // "those on the ground stay to be picked up": each coin that lay there lies there still, or the knight
      // took it up on this tick.
      const still = new Set(state.field.coins.map((c) => c.id));
      const taken = events.filter((e) => e.type === 'pickupCollected').map((e) => (e.type === 'pickupCollected' ? e.kind : ''));
      for (const c of coins) {
        if (still.has(c.id)) continue;
        const at = taken.indexOf(c.line);
        if (at < 0) fault(`a ${c.line} that lay on the ground is gone at the escape and was not taken up`);
        else taken.splice(at, 1);
      }
      break;
    }
    const fight = state.boss;
    if (fight === null || fight.fight !== where.fight) continue;
    const moved = state.clock.tick !== tick;
    const now = fight.escapeLeft ?? -1;
    // "The escape bar runs only while the fight is live": before the ring locks it is not said or stands whole.
    if (fight.stage !== 'fight') {
      if (now >= 0 && now !== FULL) fault(`the bar stands at ${now} of ${FULL} before the fight is live`);
      continue;
    }
    if (now >= 0) {
      // It is whole when it is first said, it never rises, it falls a tick a tick and not at all on a step
      // on which the world stood.
      if (left < 0 && now !== FULL) fault(`the bar is first said at ${now}, not whole (${FULL})`);
      if (left >= 0 && (now > left || left - now > 1)) fault(`the bar went from ${left} to ${now} in one step`);
      if (left >= 0 && !moved && now !== left) fault('the bar fell on a step on which the world stood');
      if (left >= 0 && now < left) seen.ran += 1;
      left = now;
    } else if (left >= 0) fault('the bar is no longer said');
    const boss = fight.enemyId;
    const ring = fight.ring;
    const open = ring?.gates?.map((g, i) => (g.open ? i : -1)).filter((i) => i >= 0) ?? [];
    const own = runnerOwn(fight);
    if (out < 0) {
      // Before the bar runs out both gates are barred.
      if (now !== 0) {
        if (open.length > 0) fault(`a gate stands open with ${now} ticks of the bar left`);
        was = { attack: own.attack, phase: own.phase, until: own.until };
        continue;
      }
      out = state.clock.tick;
      // The attack that stood a tick before with ticks of its phase still to run stands on this tick too: the
      // bar's end drops nothing.
      if (was.attack !== '' && ORDER.includes(was.phase) && was.until > out && own.attack !== was.attack) {
        fault(`${was.attack} stood in its ${was.phase} a tick before the bar ran out, ${was.until - out} ticks of it to go, and ${own.attack === '' ? 'nothing' : own.attack} stands on the tick it ran out`);
      }
      // The role's two words on the tick the bar ran out: what was under way.
      attack = own.attack;
      phase = own.phase;
      until = own.until;
      seen.underWay = attack !== '' && ORDER.includes(phase);
      seen.inTell = seen.underWay && phase === 'tell';
      seen.inBeat = phase === 'beat';
    }
    // "finishes the attack under way, starts no other": from the bar's end on no attack of the boss that
    // hurts is told (a mark of no class, the glint of the rails of LA8 l.197, is no attack).
    for (const e of events) {
      if (e.type !== 'attackBeat' || e.id !== boss || e.tick <= out) continue;
      if (e.beat === 'tell' && e.class !== 'none') fault(`${e.attack} is told ${e.tick - out} ticks after the bar ran out`);
      if (e.beat === 'strike') struck = true;
    }
    if (unbarred < 0) {
      if (open.length === 0) {
        // No gate yet: the attack that was under way is under way still, and it has not gone back in itself.
        if (seen.underWay) {
          if (own.attack !== attack) fault(`${attack} was under way when the bar ran out and ${own.attack === '' ? 'nothing' : own.attack} is now, with no gate unbarred`);
          if (ORDER.indexOf(own.phase) < ORDER.indexOf(phase)) fault(`${attack} went from its ${phase} back to its ${own.phase}`);
          phase = ORDER.includes(own.phase) ? own.phase : phase;
        }
        continue;
      }
      unbarred = state.clock.tick;
      seen.toGate = unbarred - out;
      // The phase that was under way is played to its end: the gate unbars no sooner.
      if (seen.underWay && unbarred < until) fault(`${attack} was cut ${until - unbarred} ticks short by the gate's unbarring`);
      // An attack that stood in its tell is struck before the gate unbars: it is finished, not dropped.
      if (seen.inTell && !struck) fault(`${attack} stood in its tell when the bar ran out and no strike of it was said before the gate unbarred`);
      if (open.length !== 1) fault(`${open.length} gates unbarred`);
      gate = open[0]!;
      // "rides for the gate farthest from the knight": the one that unbarred is the farthest from him, as he
      // stood before the step or after it. Where it is not, the lead's ruling of Dec 4, 2026, 10:11 PM MT
      // stands ("where the gate farthest from the knight lies beyond a wall of the map, or a solid stands on
      // its place, THE OTHER GATE UNBARS") with the blind gate of his br168: the farthest gives the Runner's
      // whole body no free way out through it, by the real field's word on the places of that way.
      const points = ring!.gates!.map((g) => ({ x: ring!.x + Math.cos(g.dir) * ring!.r, y: ring!.y + Math.sin(g.dir) * ring!.r }));
      const farthest = (knight: Vec): number => points.reduce((best, p, i) => (dist(p, knight) > dist(points[best]!, knight) ? i : best), 0);
      const far = [farthest(knightBefore), farthest(state.rider.pos)];
      if (!far.includes(gate)) {
        seen.other = true;
        for (const f of far) {
          const p = points[f]!;
          const ux = (p.x - ring!.x) / ring!.r;
          const uy = (p.y - ring!.y) / ring!.r;
          let shut = false;
          // From its stand inside the wall to its whole body beyond the ring's band.
          for (let d = -kit.bodyR; d <= kit.bodyR + kit.bandL + NEAR && !shut; d += GRAIN_L) {
            const at = { x: p.x + ux * d, y: p.y + uy * d };
            const free = modules.field.freePlace?.(state, ctx, at, kit.bodyR) ?? at;
            shut = dist(free, at) > NEAR;
          }
          if (!shut) fault('the gate that unbarred is not the farthest from the knight, and the farthest has a free way out by the real field');
        }
      }
    } else {
      // From its unbarring the one gate stands open, and no other.
      if (open.length !== 1 || open[0] !== gate) fault('the open gate changed after it unbarred');
      if (own.attack !== '') fault(`${own.attack} is under way after the gate unbarred`);
    }
    // "up to `runner.trail_gold_cap` for the fight": the gold the fight has spilled, by the role's count.
    seen.spilt = Math.max(seen.spilt, own.spilt);
    if (own.spilt > kit.spill.capGold) fault(`${own.spilt} gold spilled, over the cap`);
  }
  return seen;
}

/** The lands, and each one's line. */
const LINES: Record<number, string> = {
  1: 'LA1-borderland-keep.md l.182',
  2: 'LA2-blackwood-weald.md l.172',
  3: 'LA3-blighted-mire.md l.173',
  4: 'LA4-scorched-wastes.md l.193',
  5: 'LA5-frostpeak-pass.md l.165',
  6: 'LA6-ashen-citadel.md l.164',
  7: 'LA7-gloaming-glade.md l.200',
  8: 'LA8-dawnreach-terrace.md l.205',
};

const ridesOf = (land: number): Seen[] => FIGHTS.filter((w) => w.land === land).flatMap((w) => BED_SEEDS.flatMap((seed) => WAYS.map((way) => ride(w, seed, way))));

describe('the Runner\'s escape in every land, on the real loop: the bar, the attack under way, the gate, the helpers, the gems, no chest and no pile, the coins (the boss cards\' Escape lines; LR32)', () => {
  it('the data lays a Runner\'s fight in each of the lands, and each land\'s card has its line', () => {
    for (const land of levels) {
      expect(FIGHTS.filter((w) => w.land === land.number).length, `Land ${land.number}`).toBeGreaterThan(0);
      expect(LINES[land.number], `Land ${land.number}`).toBeDefined();
    }
  });

  for (const land of levels) {
    const line = LINES[land.number] ?? '';
    it(`Land ${land.number} (${line}): every ride ends in the escape, and no clause of the line is broken in it`, () => {
      const rides = ridesOf(land.number);
      expect(rides.length).toBeGreaterThan(0);
      // A knight of the bed who does not kill it: each ride is an escape, so each is read.
      expect(rides.filter((s) => s.end !== 'away').length, `rides of Land ${land.number} that did not end in an escape`).toBe(0);
      expect(rides.flatMap((s) => s.faults)).toEqual([]);
      // The bar runs out in the data's time and no sooner, once it has begun.
      for (const s of rides) expect(s.ran).toBe(FULL);
    });
  }

  it('THE WEIGHT of the rides: the bar ran out with an attack under way, in its tell among them; helpers stood at the escape; coins lay on the ground at it; the other gate was taken by the ruling', () => {
    const all = levels.flatMap((land) => ridesOf(land.number));
    const count = (of: (s: Seen) => boolean): number => all.filter(of).length;
    const longest = (of: (s: Seen) => number): number => all.reduce((a, s) => Math.max(a, of(s)), 0);
    console.log(
      `THE RUNNER'S ESCAPE, the real loop: ${FIGHTS.length} fights of ${levels.length} lands, ${BED_SEEDS.length} seeds, ${WAYS.length} knights: ${all.length} rides, ` +
      `${count((s) => s.end === 'away')} escapes, ${count((s) => s.faults.length > 0)} with a clause broken; the bar ran out with an attack under way in ${count((s) => s.underWay)} ` +
      `(${count((s) => s.inTell)} in its tell), with a land's beat under way in ${count((s) => s.inBeat)}; the gate unbarred ${longest((s) => s.toGate)} ticks after at the most and it was through ` +
      `${longest((s) => s.toEscape)} ticks after that at the most; the other gate in ${count((s) => s.other)}; helpers stood at the escape in ${count((s) => s.helpers > 0)}; coins lay on the ground at it in ${count((s) => s.coins > 0)}; the most gold a fight spilled, by the role's count: ${longest((s) => s.spilt)} of the cap's ${data.number('runner.trail_gold_cap')}`,
    );
    expect(count((s) => s.underWay)).toBeGreaterThan(0);
    expect(count((s) => s.inTell)).toBeGreaterThan(0);
    expect(count((s) => s.helpers > 0)).toBeGreaterThan(0);
    expect(count((s) => s.coins > 0)).toBeGreaterThan(0);
    expect(count((s) => s.other)).toBeGreaterThan(0);
  });
});
