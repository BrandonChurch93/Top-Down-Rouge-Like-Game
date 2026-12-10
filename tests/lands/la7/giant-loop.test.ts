// The loop of the land's three giants, ridden on the real loop against a knight who keeps near.
//
// THE PLAN (game-plan/ENEMIES-bosses.md):
//   l.614: "Loop for every giant: inherited move, rest, inherited move, rest, added attack, opening (2.0 s, a
//     winded pose of the regular's own body). Rests are the land's value in `boss_rest_by_land_s` (0.80 s in
//     land 1); the opening is `boss_opening_s` (2.0 s); the loop then starts again."
//   l.606 to l.611, the table: the Giant Swarmer's inherited move is the Hook and its added attack the Warcry
//     Rally; the Giant Pack Flanker's the Cut-in and the Pounce Chain; the Giant Heavy's the Shield Shove and
//     the Bulwark Slam.
//   kit/addenda/010-a-giant-against-its-body.md, rule 4: "On the first tick of that place the added attack
//     starts if its card's When holds. If it does not, the giant's inherited move is told in that place, with
//     its own full tell, and the opening follows as written".
//   The first loop's tells are longer by the kit's own time (`firstLoopExtraTellS`, as the cards' files of
//     this folder hold it for the added attacks).
//   game-plan/LEAD-RULINGS.md l.93 (LR67), a Freeze on a giant: it holds the body "only while it walks, rests
//     or recovers", and the clock of that rest, recovery or opening stops, "so the opening is longer by the
//     hold"; "During a tell or a strike ... the attack's timing does not change". The knight of these rides
//     bears the bed's weapons, and one of them freezes: a rest, a recovery or an opening in which the giant
//     stood under a freeze (Enemy.stunUntil, the weapons' clock) is held to be no shorter than its time and
//     longer by no more than the ticks so stood; every other one is held to the tick.
//
// THE FIGHTS are asked of the data: the land's first level whose list of fights holds a giant made of each of
// the three behaviours.
//
// THE HAND OF THE MEASURE is ./elite-ride.ts's (each of its hands is said there). The bed's rider steers the
// knight till the fight's ring is locked; from then, on every tick, he rides to NEAR of the giant, on his own
// side of it: a place inside the When of the giant's inherited move, and inside the added attack's where the
// two overlap. He is hurt and healed; nothing of what hurts him is held here (the cards' files hold it).
// A ride ends when LOOPS openings are over, or the fight is.
//
// AN ATTACK is read off the event attackBeat: from a tell of the giant's to the recovery said after it (a
// Pounce Chain tells a lane at a time: its tells before its recovery are one attack). A beat of another
// name's (the land rule's word, Fae Glamour, has class `none`) is no attack and is left out, counted.
// THE OPENING is read off the state (`state.boss.open`), tick by tick. NOT HELD, said so: the event bossOpen,
// which is sent false and true on one tick between an open recovery and the opening (the report, LAND-7 13;
// a row for the keeper).
//
// No number of the game is typed here: each time is the kit's or the data's, read by its name.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { kitOf } from '../../../src/sim/boss/kit';
import type { AttackTimes } from '../../../src/sim/boss/kit';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { InputBody, LevelId, SimEvent, State, Vec } from '../../../src/sim/contract/index';
import { data } from '../../sim/integration/bed';
import { HURT, SAY, SEEDS, begin, hands, rideTo } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

/** The test's own choices, no number of the game: the loops a ride is ridden to; how near his place is near enough. */
const LOOPS = 4;
const SLACK_L = HURT / 4;
/** The places of a loop (l.614: two inherited moves and the added attack's). */
const PLACES = 3;

const KIT = kitOf(data, land.number);
const G = KIT.giant;
/** The land's rest, read of the data by the plan's own name (l.614), and the opening. */
const REST_S = data.numbers('boss_rest_by_land_s')[land.number - 1]!;
const REST = ticksOf(REST_S);
const OPENING = ticksOf(KIT.openingS);

interface Giant {
  /** The behaviour the giant is the giant of, in the data's list of a level's fights. */
  kind: string;
  own: AttackTimes;
  added: AttackTimes;
  /** True where the inherited move's strike follows a lane, which a solid may cut short. */
  lane: boolean;
  /** Where the knight keeps, from the giant's middle. */
  nearL: number;
}
/**
 * NEAR. PICK (no line of the plan: the test's own knight): the middle of the ground between the giant's body,
 * or the near end of the added attack's When where it has one, and the far end of the inherited move's When.
 */
const near = (from: number, to: number): number => (Math.max(G.bodyR, from) + to) / 2;
const GIANTS: readonly Giant[] = [
  { kind: 'Swarmer', own: G.hook, added: G.warcry, lane: false, nearL: near(0, G.hook.rangeL) },
  { kind: 'Pack Flanker', own: G.cutin, added: G.pounce, lane: true, nearL: near(G.pounce.fromL, G.cutin.toL) },
  { kind: 'Heavy', own: G.shove, added: G.bulwark, lane: false, nearL: near(0, G.shove.rangeL) },
];

interface Where {
  level: LevelId;
  fight: number;
  atS: number;
  card: string;
}
/** The land's first level whose list of fights holds a giant made of a behaviour, and that fight's place in it. */
function whereOf(kind: string): Where {
  for (const row of land.levels) {
    const level = levelId({ land: land.number, level: row.level });
    const fights = data.level(level).fights;
    const fight = fights.findIndex((f) => (f.row as { giantOf?: readonly string[] }).giantOf?.[0] === kind);
    if (fight >= 0) return { level, fight, atS: fights[fight]!.atS, card: fights[fight]!.card };
  }
  throw new Error(`no level of land ${land.number} holds a giant made of the ${kind}`);
}

interface Attack {
  name: string;
  /** The ticks of its first tell, its first strike and its recovery; -1: not said. */
  told: number;
  struck: number;
  rest: number;
  /** How far the knight was from the giant, middle to middle, when it was told. */
  away: number;
  /** How far the knight was inside the ring's wall when it was told (a reading only: nothing is held of it). */
  room: number;
}
interface Ride {
  kind: string;
  seed: number;
  level: LevelId;
  steps: number;
  /** The tick the fight's ring was locked; -1: the ride never came to it. */
  fought: number;
  attacks: Attack[];
  /** Each stretch the fight said open: from its first tick to the first tick it no longer did (-1: still open). */
  open: { from: number; to: number }[];
  /** Tells of the giant's of a name that is neither of its two; beats of such a name of any kind. */
  strange: string[];
  other: Record<string, number>;
  /** The ticks at whose end the giant stood under a freeze or a stun of the weapons' (Enemy.stunUntil). */
  held: number[];
  /** The event bossOpen, as it was sent: the tick and the word. */
  said: { tick: number; open: boolean }[];
  ended: string;
}

const dist = (a: Vec, b: Vec): number => Math.hypot(a.x - b.x, a.y - b.y);

function ride(g: Giant, where: Where, seed: number): Ride {
  const { sim, bed, cap } = begin({ level: where.level, atS: where.atS }, seed);
  const state: State = sim.state;
  const out: Ride = { kind: g.kind, seed, level: where.level, steps: 0, fought: -1, attacks: [], open: [], strange: [], other: {}, held: [], said: [], ended: 'cap' };
  let id = -1;
  while (state.run.end === null && out.steps < cap) {
    hands(state, id);
    const body = id < 0 ? undefined : state.enemies.find((e) => e.id === id && !e.gone);
    let inputs: InputBody[] = bed.inputs(state);
    if (body !== undefined && state.run.overlay === null) {
      const k = state.rider.pos;
      const d = dist(k, body.pos);
      const ux = d > 0 ? (k.x - body.pos.x) / d : 1;
      const uy = d > 0 ? (k.y - body.pos.y) / d : 0;
      inputs = rideTo(state, { x: body.pos.x + ux * g.nearL, y: body.pos.y + uy * g.nearL }, SLACK_L);
    }
    const events: readonly SimEvent[] = sim.step(inputs).events;
    out.steps += 1;
    const tick = state.clock.tick;
    const fight = state.boss;
    if (id < 0 && fight !== null && fight.fight === where.fight && fight.stage === 'fight') {
      id = fight.enemyId;
      out.fought = tick;
    }
    let over = false;
    for (const e of events) {
      if ((e.type === 'bossKilled' || e.type === 'bossEscaped') && id >= 0) over = true;
      if (id < 0) continue;
      if (e.type === 'bossOpen' && e.fight === where.fight) out.said.push({ tick, open: e.open });
      if (e.type !== 'attackBeat' || e.id !== id) continue;
      if (e.attack !== g.own.name && e.attack !== g.added.name) {
        out.other[e.attack] = (out.other[e.attack] ?? 0) + 1;
        if (e.beat === 'tell') out.strange.push(`${e.attack} at tick ${tick}`);
        continue;
      }
      const now = out.attacks[out.attacks.length - 1];
      const running = now !== undefined && now.rest < 0 ? now : undefined;
      if (e.beat === 'tell') {
        if (running === undefined) {
          const giant = state.enemies.find((b) => b.id === id && !b.gone);
          const ring = fight?.ring ?? null;
          out.attacks.push({
            name: e.attack,
            told: tick,
            struck: -1,
            rest: -1,
            away: giant === undefined ? Number.NaN : dist(giant.pos, state.rider.pos),
            room: ring === null ? Number.NaN : ring.r - dist(ring, state.rider.pos),
          });
        } else if (running.name !== e.attack) out.strange.push(`${e.attack} told at tick ${tick} inside the ${running.name}`);
      } else if (running === undefined || running.name !== e.attack) out.strange.push(`a ${e.beat} of the ${e.attack} at tick ${tick} with no tell before it`);
      else if (e.beat === 'strike') {
        if (running.struck < 0) running.struck = tick;
      } else if (e.beat === 'recovery') running.rest = tick;
    }
    const giant = id < 0 ? undefined : state.enemies.find((b) => b.id === id && !b.gone);
    if (giant !== undefined && giant.stunUntil > tick) out.held.push(tick);
    const isOpen = id >= 0 && fight !== null && fight.open === true;
    const last = out.open[out.open.length - 1];
    if (isOpen && (last === undefined || last.to >= 0)) out.open.push({ from: tick, to: -1 });
    if (!isOpen && last !== undefined && last.to < 0) last.to = tick;
    const done = out.open.filter((o) => o.to >= 0).length;
    if (done >= LOOPS && out.attacks.length >= LOOPS * PLACES) {
      out.ended = 'loops';
      break;
    }
    if (over || (id >= 0 && state.enemies.find((e) => e.id === id && !e.gone) === undefined)) {
      out.ended = 'fight over';
      break;
    }
  }
  if (state.run.end !== null) out.ended = `run ${JSON.stringify(state.run.end)}`;
  if (SAY) console.log(JSON.stringify(out));
  return out;
}

const RIDES = new Map<string, Ride>();

describe.each(GIANTS.map((g) => ({ g, where: whereOf(g.kind) })).map((x) => ({ ...x, name: x.where.card, level: x.where.level })))(
  'the loop of the $name, $level',
  ({ g, where }) => {
    const of = (seed: number): Ride => {
      const k = `${g.kind} ${seed}`;
      const had = RIDES.get(k);
      if (had !== undefined) return had;
      const made = ride(g, where, seed);
      RIDES.set(k, made);
      return made;
    };
    /** The loops of a ride: its attacks by threes, as they were told. */
    const loopsOf = (r: Ride): Attack[][] => Array.from({ length: LOOPS }, (_, i) => r.attacks.slice(i * PLACES, (i + 1) * PLACES));
    const tellOf = (a: Attack): number => ticksOf((a.name === g.own.name ? g.own : g.added).tellS);
    const firstOf = (a: Attack): number => ticksOf((a.name === g.own.name ? g.own : g.added).tellS + KIT.firstLoopExtraTellS);
    const recOf = (a: Attack): number => ticksOf((a.name === g.own.name ? g.own : g.added).recoveryS);
    const openRec = (a: Attack): boolean => (a.name === g.own.name ? g.own : g.added).openRecovery;
    /** LR67: a clock due at a tick came on it, or, where the giant stood under a freeze in its span, no sooner and later by no more than the ticks so stood. */
    const due = (r: Ride, got: number, from: number, at: number, what: string): void => {
      const stood = r.held.filter((t) => t >= from - 1 && t <= got).length;
      if (stood === 0) expect(got, what).toBe(at);
      else {
        expect(got, `${what} (under a freeze for ${stood} ticks)`).toBeGreaterThanOrEqual(at);
        expect(got, `${what} (under a freeze for ${stood} ticks)`).toBeLessThanOrEqual(at + stood);
      }
    };

    beforeAll(() => {
      if (SAY) console.log(JSON.stringify({ consts: { kind: g.kind, where, nearL: g.nearL, REST_S, REST, OPENING, own: g.own, added: g.added, first: KIT.firstLoopExtraTellS } }));
    });

    it('l.614: the land\'s rest is the kit\'s, read of `boss_rest_by_land_s` by the land\'s number', () => {
      expect(KIT.restS).toBe(REST_S);
      expect(REST).toBeGreaterThan(0);
    });

    it.each(SEEDS)(`$name: the fight is come to, and ${LOOPS} loops are ridden, each attack to its recovery; no tell of the giant's is of another name`, ({ seed }) => {
      const r = of(seed);
      expect(r.fought, 'the tick the ring was locked').toBeGreaterThan(0);
      expect(r.ended).toBe('loops');
      expect(r.strange).toEqual([]);
      expect(r.attacks.length).toBeGreaterThanOrEqual(LOOPS * PLACES);
      for (const a of r.attacks.slice(0, LOOPS * PLACES)) {
        expect(a.struck, `the ${a.name} told at tick ${a.told}: its strike`).toBeGreaterThan(a.told);
        expect(a.rest, `the ${a.name} told at tick ${a.told}: its recovery`).toBeGreaterThanOrEqual(a.struck);
      }
    });

    it.each(SEEDS)('$name, l.614 and addendum 010 rule 4: a loop is the inherited move twice, then the added attack or, where its When fails, the inherited move; the added attack is told in the ride', ({ seed }) => {
      const r = of(seed);
      let added = 0;
      for (const [i, loop] of loopsOf(r).entries()) {
        expect(loop, `loop ${i + 1}`).toHaveLength(PLACES);
        expect(loop[0]!.name, `loop ${i + 1}, place 1`).toBe(g.own.name);
        expect(loop[1]!.name, `loop ${i + 1}, place 2`).toBe(g.own.name);
        expect([g.own.name, g.added.name], `loop ${i + 1}, place 3`).toContain(loop[2]!.name);
        if (loop[2]!.name === g.added.name) added += 1;
      }
      expect(added, 'loops whose third place held the added attack').toBeGreaterThan(0);
    });

    it.each(SEEDS)('$name: a tell runs the move\'s own time, in the first loop the kit\'s longer one', ({ seed }) => {
      for (const [i, loop] of loopsOf(of(seed)).entries()) {
        for (const a of loop) expect(a.struck - a.told, `loop ${i + 1}, the ${a.name} told at tick ${a.told}`).toBe(i === 0 ? firstOf(a) : tellOf(a));
      }
    });

    it.each(SEEDS)('$name: the inherited move\'s strike runs the row\'s time (a lane\'s: no longer)', ({ seed }) => {
      const whole = Math.max(1, ticksOf(g.own.strikeS ?? 0));
      for (const a of of(seed).attacks.slice(0, LOOPS * PLACES)) {
        if (a.name !== g.own.name) continue;
        const at = `the ${a.name} told at tick ${a.told}`;
        if (g.lane) {
          expect(a.rest - a.struck, at).toBeGreaterThanOrEqual(1);
          expect(a.rest - a.struck, at).toBeLessThanOrEqual(whole);
        } else expect(a.rest - a.struck, at).toBe(whole);
      }
    });

    it.each(SEEDS)('$name, l.614 "rest" and LR67: the next move of a loop is told when the recovery of the one before and the land\'s rest are over, and on that very tick at least once', ({ seed }) => {
      const r = of(seed);
      let onTheTick = 0;
      for (const [i, loop] of loopsOf(r).entries()) {
        for (let p = 1; p < loop.length; p += 1) {
          const before = loop[p - 1]!;
          const at = before.rest + recOf(before) + REST;
          due(r, loop[p]!.told, before.rest, at, `loop ${i + 1}, place ${p + 1}`);
          if (loop[p]!.told === at) onTheTick += 1;
        }
      }
      expect(onTheTick, 'moves told on the tick the rest ended').toBeGreaterThan(0);
    });

    it.each(SEEDS)('$name, l.614 "opening" and LR67: the fight says open once a loop, from the third move\'s recovery\'s end (its beginning where the recovery is open) for the opening\'s time, on the tick at least once, and at no other time', ({ seed }) => {
      const r = of(seed);
      const loops = loopsOf(r);
      expect(r.open.length).toBeGreaterThanOrEqual(LOOPS);
      let onTheTick = 0;
      for (const [i, loop] of loops.entries()) {
        const third = loop[PLACES - 1]!;
        const o = r.open[i]!;
        const what = `loop ${i + 1}, after the ${third.name} told at tick ${third.told}`;
        if (openRec(third)) expect(o.from, `${what}: open from`).toBe(third.rest);
        else due(r, o.from, third.rest, third.rest + recOf(third), `${what}: open from`);
        const end = third.rest + recOf(third) + OPENING;
        due(r, o.to, third.rest, end, `${what}: open to`);
        if (o.to === end) onTheTick += 1;
      }
      expect(onTheTick, 'openings over on the tick of their time').toBeGreaterThan(0);
    });

    it.each(SEEDS)('$name, l.614 "the loop then starts again": the next loop\'s first move is told no sooner than the opening\'s end, and on that very tick at least once', ({ seed }) => {
      const r = of(seed);
      let onTheTick = 0;
      for (let i = 1; i < LOOPS; i += 1) {
        const first = r.attacks[i * PLACES]!;
        const end = r.open[i - 1]!.to;
        expect(first.told, `loop ${i + 1}`).toBeGreaterThanOrEqual(end);
        if (first.told === end) onTheTick += 1;
      }
      expect(onTheTick, 'loops begun on the tick the opening ended').toBeGreaterThan(0);
    });
  },
);
