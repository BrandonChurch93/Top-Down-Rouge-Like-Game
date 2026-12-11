// THE PUSH TABLE ON THE REAL LOOP (the keeper's row O1940, the next open clause by my own choice, rule 24
// (6); "class-table push" was named as not held by tests/sim/integration/shield-shove-ride.test.ts and
// shieldbearer-guard-ride.test.ts).
// THE PLAN: game-plan/BALANCE-build.md, the table of l.98 to l.106, column Push: l.100, "Ordinary non-Heavy
// ... Full requested distance"; l.101, "Heavy regular ... 0.50 x requested distance"; l.102, "Named elite ...
// 0.25 x while moving; 0.50 x in a named recovery; 0 x in a planted tell or strike"; l.103, "Other elite ...
// At most 0.50 x, 0 x during a planted tell or strike"; l.112, "`control_push_cap_L` = 2.00 L maximum
// player-caused displacement requested per victim in one tick", "the push table above is the class ceiling;
// an enemy card may only lower it for a pose", "A pose written as planted has zero movement".
// game-plan/ENEMIES-behaviours.md l.172, the Shield Shove's Recovery: "guard down and class-table push".
// THE RIDES: the level of the first land that the roster names as the Ogre-Knight's first, both seeds of
// the bed, a view of 1 by name, the knight kept alive, no save's first run, the first half of the level;
// once the knight stands and once he is the bed's fighter. The weapons that push come to him by the cards
// the bed's riders take; nothing gives one.
// THE WATCH is three doors of the real modules, each calling the real one and writing nothing of the state:
// the enemies' `pushShare` (what was asked of which body, in which part of its card, and the answer), the
// enemies' `push` (only that it was called, and on which step), and the enemies' `move` (before it: every
// push that waits on a body, `Enemy.status.push`, and the body's place; after it: the body's place and
// whether a push still waits). One ride of the first seed is ridden again on the plain modules: its end is
// the watched ride's.
// THE PART OF ITS CARD a body stands in is `Enemy.act` (none, tell, strike, recover), read by the watch.
// One clause a test:
//   the rides are whole: together they met every row of the table the clauses ask of;
//   l.100: an ordinary body that is not Heavy, in no tell and no strike, is answered the whole;
//   l.101: a Heavy regular in no part of a card is answered the Heavy share;
//   l.172, "class-table push": a Heavy regular in its recovery is answered the Heavy share;
//   l.112, "A pose written as planted has zero movement": a regular in a tell or a strike is answered
//     nothing or its class's share, and no third figure (which pose is planted is the card's, held on a
//     fixture by tests/sim/enemies/tell-planted.test.ts; how many of each is printed);
//   l.102: a named elite in no part of a card is answered the moving share; in a recovery no more than the
//     named recovery's share and more than nothing; in a tell or a strike the planted share;
//   l.103: another elite outside a tell and a strike is answered no more than its share and more than
//     nothing; in a tell or a strike the planted share;
//   every push that waits at a move was asked of the table on its own step and answered above nothing (or
//     the enemies' `push` was called on that step), and none is longer than the cap;
//   l.112, "in one tick": every push that waits at a move is of the step before, and none waits after the
//     move on a body that still stands;
//   of each share the ride's pushes were asked at, one push at least moved its body by the whole of it:
//     its move lies no farther from the push alone than the longest step a body of its kind took on this
//     ride with no push on it;
//   l.112, "clip displacement along the line ... against terrain": a push on whose line the contract's own
//     reader of the solids (`firstHit` over `solidsOf`, the solids that stop this body by the contract's
//     words) finds a solid entered at a share of it carries its body along that line no farther than the
//     share and a step of its own;
//   l.112, the same: a push on whose line the reader finds no solid and whose end lies in none, on a body in no tell and no strike,
//     with no ring locked, carries its body along its line by its whole length, less a step of its own;
//   the watch moved nothing; and the bed's guards find no fault.
// A STEP OF ITS OWN is the watch's bound, no figure of the rule: a body walks and is parted from its
// neighbours in the same move, after its push. The bound is twice the longest step a body of its kind took
// on the ride in a move with no push on it. MEASURED Dec 10, 2026, 11:25 AM MT by a throwaway probe: after a push
// on a free line a body lay a little farther off the push alone than the longest step with no push, so
// the single longest step is too tight a bound, and the first writing of this file counted such pushes
// "short" that were not (the figures: work/INTEGRATION.md).
// A LINE THAT BEGINS ON AN EDGE is no free line (turned Dec 11, 2026, on the enemies' builder's reading of
// the join with his agent/enemies-sapper: this file read such a line as free and asked the body its whole
// push). A move lays a body on a solid's edge to within the rounding, on either side of it, and the
// contract's reader finds no entry on a path that begins a rounding inside the edge and goes on into the
// solid (src/sim/contract/solids.ts, firstHit: "at the mercy of the rounding"). So where the reader finds
// no solid on the line, the push's END is asked by the contract's own measure (`liesInSolid`, the body's
// circle at the end of the whole push): an end that lies in a solid makes the line one that ENTERS a
// solid, at the share none, and its body is asked to go no farther along it than a step of its own
// (the enemies' pick and its cure, src/sim/enemies/clip.ts, `solidShare` and `endsIn`: "pushed into it,
// it takes nothing"). Counted apart in the telling.
// A SOLID LEFT is asked of nothing: a body that stands against a solid and is pushed off it (the reader
// says share 0 and a normal along the push) is the enemies' own pick (src/sim/enemies/clip.ts); counted.
// NOT HELD HERE: the clip at the wall of a locked ring (no ring locks in these halves) and at a guard's
// post; the clip's own sums (tests/sim/enemies/clip.test.ts, on a fixture); "counting same-direction
// effects as strongest only" and "take the longest then stable event ID" (the watch does not see the
// distance a weapon asked, only the share and what waits); which weapon asked; the rider's own push
// (`enemies.push`, Rise again: not called on these rides); the push of a rallied regular, of a giant, a
// boss, a lord and a part; a root; the guarded push of a named elite's card; other levels and lands;
// anything painted or heard.
// No number of the game is typed: the shares and the cap are the data's, the level is the roster's, the
// seeds the bed's, every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { catalogue, proseNumber, rosters } from '../../../src/data/index';
import { GATE_PASSER, ZOOM_NONE, buildModules, firstHit, fliersSolids, levelId, liesInSolid, solidsOf, stopsGround, ticksOf } from '../../../src/sim/index';
import type { Enemy, Modules, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, FightRider, StandRider, bedRun, data, start } from './bed';
import type { BedRider, BedRun } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The slack of a sum of floats, in L: a bound of the watch, not a figure of the rule. */
const SLACK = Math.sqrt(Number.EPSILON);
/** The body whose first level is ridden, by the roster's name of it (ENEMIES-roster.md, the first land). */
const OGRE = 'Ogre-Knight';
/** The table's shares (BALANCE-build.md l.100 to l.103) and the cap (l.112), read. */
const WHOLE = ONCE;
const HEAVY = proseNumber('heavy_regular_push_share');
const NAMED_MOVING = proseNumber('named_elite_push_share_moving');
const NAMED_RECOVERY = proseNumber('named_elite_push_share_named_recovery');
const NAMED_PLANTED = proseNumber('named_elite_push_share_planted');
const ELITE_MOST = proseNumber('other_elite_push_share_most');
const ELITE_PLANTED = proseNumber('other_elite_push_share_planted');
const CAP = data.number('control_push_cap_L');

/** The first land's rows, and the level the roster names as the body's first. */
const LAND = data.tables.levels[NONE]!;
const ROSTERED = rosters.find((l) => l.number === LAND.number)?.bodies.find((b) => b.name === OGRE);
const FIRST_MET = ROSTERED?.fields['First met']?.level;
const ROW = LAND.levels.find((r) => r.level === FIRST_MET) ?? LAND.levels[NONE]!;
const ID = levelId({ land: LAND.number, level: ROW.level });
/** The steps of a ride: a half of the level's length. A bound, not a figure of the rule. */
const WATCH = Math.floor(ticksOf(data.level(ID).lengthS) / TWO);
/** The bed's start with the level in its place, no save's first run, a view of 1 by name, the knight kept alive. */
const START: RunStart = { ...start, level: ID, firstRun: false, keptAlive: true, fieldZoomStart: ZOOM_NONE };

/** The roster's name of a body by its data id, kept once read; null where the catalogue names none. */
const names = new Map<string, string | null>();
function shownOf(body: string): string | null {
  const kept = names.get(body);
  if (kept !== undefined) return kept;
  let found: string | null = null;
  for (const group of Object.values(catalogue)) found = group.items[body]?.['Shown name']?.raw ?? found;
  names.set(body, found);
  return found;
}

/** One asking of the table: the step, the body, its form, whether it is Heavy, the part of its card, the answer. */
interface Ask { tick: number; id: number; form: string; heavy: boolean; part: string; share: number }
/**
 * One push that waited on a body at a move: the step of the move, the body and its kind, the part of its
 * card, the step the push is of, its length, how far its move lies from the push alone (`rest`), whether
 * a push still waited on it after the move, how far it moved along the push's line (`along`, in L), what
 * the contract's reader of the solids said of the line before the move (`way`), and whether a ring stood
 * locked.
 */
interface Waited {
  tick: number; id: number; kind: string; part: string; of: number; length: number; rest: number; after: boolean;
  along: number; way: Way; ring: boolean;
}
/**
 * The line of a push by the contract's reader: `free`, no solid on it and the end of the push in none; `entered`, a solid met at the share
 * `t` of it, the push going into the solid (`edge`: begun on its edge, the reader finding no entry and the end of the push lying in it); `left`, the body stands against a solid and the push goes off it.
 */
interface Way { is: 'free' | 'entered' | 'left'; t: number; edge?: boolean }
/** The solids that stop a body, by the contract's words (src/sim/contract/solids.ts): a flier's, a gate passer's, or all. */
function solidsFor(state: State, e: Enemy): ReturnType<typeof solidsOf> {
  const all = solidsOf(state);
  if (e.pose === 'air') return fliersSolids(all);
  return e.passesGates === true ? all.filter((solid) => stopsGround(solid, GATE_PASSER)) : all;
}
function wayOf(state: State, e: Enemy, push: Waiting): Way {
  const solids = solidsFor(state, e);
  const hit = firstHit(solids, e.pos.x, e.pos.y, e.pos.x + push.x, e.pos.y + push.y, e.radius);
  // A line that begins on an edge (the head of this file): the reader finds no entry, and the end of the whole push lies in a solid.
  if (hit === null) return solids.some((solid) => liesInSolid(solid.shape, e.pos.x + push.x, e.pos.y + push.y, e.radius)) ? { is: 'entered', t: NONE, edge: true } : { is: 'free', t: ONCE };
  const out = hit.nx * push.x + hit.ny * push.y;
  if (hit.t > NONE || out < NONE) return { is: 'entered', t: hit.t };
  return { is: out > NONE ? 'left' : 'entered', t: hit.t };
}
/** A push as it waits in a body's status (the contract's SharedStatus.push), read by its three keys. */
interface Waiting { x: number; y: number; tick: number }
function waitingOf(status: unknown): Waiting | null {
  const p = (status as { push?: Partial<Waiting> } | undefined)?.push;
  return p !== undefined && typeof p.x === 'number' && typeof p.y === 'number' && typeof p.tick === 'number' ? { x: p.x, y: p.y, tick: p.tick } : null;
}

/** The watch of a ride: the real modules behind three doors, and what the doors saw. */
interface Watch { modules: Modules; asks: Ask[]; waited: Waited[]; plain: Map<string, number>; door: Set<number> }
function watched(): Watch {
  const real = buildModules();
  const asks: Ask[] = [];
  const waited: Waited[] = [];
  const plain = new Map<string, number>();
  const door = new Set<number>();
  const realShare = real.enemies.pushShare;
  const realPush = real.enemies.push;
  const modules: Modules = {
    ...real,
    enemies: {
      ...real.enemies,
      ...(realShare === undefined ? {} : {
        pushShare(state, ctx, e, from) {
          const share = realShare(state, ctx, e, from);
          asks.push({ tick: state.clock.tick, id: e.id, form: e.form, heavy: e.hpClass === 'Heavy', part: e.act?.state ?? 'none', share });
          return share;
        },
      }),
      ...(realPush === undefined ? {} : {
        push(state, ctx, from, radius, distance) {
          door.add(state.clock.tick);
          realPush(state, ctx, from, radius, distance);
        },
      }),
      move(state, ctx) {
        const ring = state.boss !== null && state.boss.ring !== null && state.boss.ring.locked;
        const before = state.enemies.filter((e) => !e.gone).map((e) => {
          const push = waitingOf(e.status);
          return {
            id: e.id, x: e.pos.x, y: e.pos.y, part: e.act?.state ?? 'none', push,
            kind: `${e.form} ${shownOf(e.body) ?? e.body}`, way: push === null ? null : wayOf(state, e, push),
          };
        });
        real.enemies.move(state, ctx);
        const tick = state.clock.tick;
        for (const b of before) {
          const e = state.enemies.find((x) => x.id === b.id);
          if (e === undefined || e.gone) continue;
          const dx = e.pos.x - b.x;
          const dy = e.pos.y - b.y;
          if (b.push === null) { plain.set(b.kind, Math.max(plain.get(b.kind) ?? NONE, hypot(dx, dy))); continue; }
          const length = hypot(b.push.x, b.push.y);
          waited.push({
            tick, id: b.id, kind: b.kind, part: b.part, of: b.push.tick, length,
            rest: hypot(dx - b.push.x, dy - b.push.y), after: waitingOf(e.status) !== null,
            along: length > NONE ? (dx * b.push.x + dy * b.push.y) / length : NONE, way: b.way ?? { is: 'free', t: ONCE }, ring,
          });
        }
      },
    },
  };
  return { modules, asks, waited, plain, door };
}

/** The riders: the one who stands and the bed's fighter. */
const RIDERS: readonly (readonly [string, () => BedRider])[] = [
  ['stands', () => new StandRider()],
  ['fights as the bed\'s fighter', () => new FightRider()],
];

/** The rides: each rider on each seed of the bed, behind the watch. */
const RIDES = RIDERS.flatMap(([how, make]) => BED_SEEDS.map((seed) => {
  const watch = watched();
  const run = bedRun(`the push table on ${ID}, he ${how}, seed ${seed}`, seed, make(), { start: START, capSteps: WATCH, modules: watch.modules });
  return { how, seed, watch, run, make };
}));
/** The first ride again on the plain modules, ridden once. */
let plain: BedRun | null = null;
function plainOf(): BedRun {
  const first = RIDES[NONE]!;
  plain ??= bedRun(`the same ride on the plain modules, he ${first.how}, seed ${first.seed}`, first.seed, first.make(), { start: START, capSteps: WATCH });
  return plain;
}

/** The rows of the table the clauses ask of, each a reading of one asking. */
const carded = (a: Ask): boolean => a.part === 'tell' || a.part === 'strike';
const ordinary = (a: Ask): boolean => a.form === 'regular' || a.form === 'event';
const ROWS: Record<string, (a: Ask) => boolean> = {
  /** l.100: ordinary, not Heavy, in no tell and no strike. */
  ordinary: (a) => ordinary(a) && !a.heavy && !carded(a),
  /** l.101: a Heavy regular in no part of a card. */
  heavy: (a) => ordinary(a) && a.heavy && a.part === 'none',
  /** l.172: a Heavy regular in its recovery. */
  heavyRecovery: (a) => ordinary(a) && a.heavy && a.part === 'recover',
  /** l.112: a regular in a tell or a strike. */
  carded: (a) => ordinary(a) && carded(a),
  /** l.102: a named elite, moving, in a recovery, in a tell or a strike. */
  namedMoving: (a) => a.form === 'namedElite' && a.part === 'none',
  namedRecovery: (a) => a.form === 'namedElite' && a.part === 'recover',
  namedPlanted: (a) => a.form === 'namedElite' && carded(a),
  /** l.103: another elite, outside a tell and a strike, and in one. */
  elite: (a) => a.form === 'elite' && !carded(a),
  elitePlanted: (a) => a.form === 'elite' && carded(a),
};
/** The first that is not empty, or nothing. */
function firstSaid(said: readonly string[]): string {
  return said.find((x) => x !== '') ?? '';
}
/** What an asking that should have been answered `share` says where it was not, or nothing. */
function answered(a: Ask, share: number): string {
  return a.share === share ? '' : `the step ${a.tick}, body ${a.id}, ${a.form}${a.heavy ? ', Heavy' : ''}, in ${a.part}: answered ${a.share}, the table has ${share}`;
}
/** What an asking that should have been answered above nothing and no more than `most` says where it was not. */
function atMost(a: Ask, most: number): string {
  return a.share > NONE && a.share <= most ? '' : `the step ${a.tick}, body ${a.id}, ${a.form}, in ${a.part}: answered ${a.share}, the table has no more than ${most}`;
}
/** The answers a body was given on a step. */
function sharesOf(watch: Watch, id: number, tick: number): number[] {
  return watch.asks.filter((a) => a.id === id && a.tick === tick).map((a) => a.share);
}
/** The largest answer above nothing a waiting push was asked at, or nothing where none was. */
function askedAt(watch: Watch, w: Waited): number {
  return Math.max(NONE, ...sharesOf(watch, w.id, w.of));
}
/**
 * A step of a body's own, the watch's bound: twice the longest step a body of its kind took on the ride
 * with no push on it (of any kind, where none of its kind took one).
 */
function ownStep(watch: Watch, kind: string): number {
  return TWO * (watch.plain.get(kind) ?? Math.max(NONE, ...watch.plain.values()));
}
/** Whether the push moved its body by the whole of it, within a step of its own. */
function wholeMove(watch: Watch, w: Waited): boolean {
  return w.rest <= ownStep(watch, w.kind) + SLACK;
}
/** The rows of the clip: a push whose line enters a solid, one that leaves one, and one on a free line on a body in no tell and no strike with no ring locked. */
const enters = (w: Waited): boolean => w.way.is === 'entered';
const leaves = (w: Waited): boolean => w.way.is === 'left';
const open = (w: Waited): boolean => w.way.is === 'free' && !w.ring && w.part !== 'tell' && w.part !== 'strike';

describe(`the push table on ${ID}: a body is pushed by its class's share, in one step`, () => {
  it('the roster of the first land names the body and the level it is first met on, and the data has shares from nothing to the whole and a cap above nothing', () => {
    expect(ROSTERED).toBeDefined();
    expect(FIRST_MET).toBe(ROW.level);
    for (const share of [HEAVY, NAMED_MOVING, NAMED_RECOVERY, ELITE_MOST]) {
      expect(share).toBeGreaterThan(NONE);
      expect(share).toBeLessThan(WHOLE);
    }
    expect(NAMED_PLANTED).toBe(NONE);
    expect(ELITE_PLANTED).toBe(NONE);
    expect(CAP).toBeGreaterThan(NONE);
  });

  it('the rides are whole: each ran its steps, and together they met every row of the table the clauses ask of', () => {
    for (const { how, seed, watch, run } of RIDES) {
      const cardedAsks = watch.asks.filter(ROWS['carded']!);
      const lengths = [...new Set(watch.waited.map((w) => w.length.toFixed(TWO + ONCE)))].sort();
      console.log(`  he ${how}, seed ${seed}: ${run.steps} steps; ${watch.asks.length} askings: `
        + Object.entries(ROWS).map(([name, is]) => `${name} ${watch.asks.filter(is).length}`).join(', ')
        + `; a regular in a tell or a strike answered nothing ${cardedAsks.filter((a) => a.share === NONE).length}, its class's share ${cardedAsks.filter((a) => a.share !== NONE).length}`
        + `; ${watch.waited.length} pushes waited at a move, of lengths ${lengths.join(' ')} L; on a line that enters a solid ${watch.waited.filter(enters).length} (of them begun on its edge, the end of the push in it: ${watch.waited.filter((w) => w.way.edge === true).length}), that leaves one ${watch.waited.filter(leaves).length}, on a free line ${watch.waited.filter(open).length}`
        + `; the farthest a body on a free line lay off its push alone: ${Math.max(NONE, ...watch.waited.filter(open).map((w) => w.rest)).toFixed(TWO + TWO)} L; the nearest any came to its bound, a step of its own: ${Math.min(...watch.waited.filter(open).map((w) => ownStep(watch, w.kind) - w.rest)).toFixed(TWO + TWO)} L`
        + `; the enemies' push called on ${watch.door.size} steps`);
      expect(run.steps, `he ${how}, seed ${seed}`).toBe(WATCH);
      expect(run.capped, `he ${how}, seed ${seed}`).toBe(true);
    }
    const all = RIDES.flatMap((r) => r.watch.asks);
    for (const [name, is] of Object.entries(ROWS)) expect(all.filter(is).length, name).toBeGreaterThan(NONE);
    expect(RIDES.flatMap((r) => r.watch.waited).length).toBeGreaterThan(NONE);
    expect(RIDES.flatMap((r) => r.watch.waited).filter(enters).length).toBeGreaterThan(NONE);
    expect(RIDES.flatMap((r) => r.watch.waited).filter(open).length).toBeGreaterThan(NONE);
  });

  for (const { how, seed, watch, run } of RIDES) {
    describe(`beside a knight who ${how}, seed ${seed}`, () => {
      it('l.100, "Ordinary non-Heavy ... Full requested distance": an ordinary body that is not Heavy, in no tell and no strike, is answered the whole', () => {
        expect(firstSaid(watch.asks.filter(ROWS['ordinary']!).map((a) => answered(a, WHOLE)))).toBe('');
      });

      it('l.101, "Heavy regular ... 0.50 x requested distance": a Heavy regular in no part of a card is answered the Heavy share', () => {
        expect(firstSaid(watch.asks.filter(ROWS['heavy']!).map((a) => answered(a, HEAVY)))).toBe('');
      });

      it('l.172, "class-table push": a Heavy regular in its recovery is answered the Heavy share', () => {
        expect(firstSaid(watch.asks.filter(ROWS['heavyRecovery']!).map((a) => answered(a, HEAVY)))).toBe('');
      });

      it('l.112, "A pose written as planted has zero movement": a regular in a tell or a strike is answered nothing or its class\'s share, no third figure', () => {
        expect(firstSaid(watch.asks.filter(ROWS['carded']!).map((a) => (a.share === NONE ? '' : answered(a, a.heavy ? HEAVY : WHOLE))))).toBe('');
      });

      it('l.102, "0.25 x while moving; 0.50 x in a named recovery; 0 x in a planted tell or strike": a named elite is answered by its pose', () => {
        expect(firstSaid(watch.asks.filter(ROWS['namedMoving']!).map((a) => answered(a, NAMED_MOVING)))).toBe('');
        expect(firstSaid(watch.asks.filter(ROWS['namedRecovery']!).map((a) => atMost(a, NAMED_RECOVERY)))).toBe('');
        expect(firstSaid(watch.asks.filter(ROWS['namedPlanted']!).map((a) => answered(a, NAMED_PLANTED)))).toBe('');
      });

      it('l.103, "At most 0.50 x, 0 x during a planted tell or strike": another elite is answered by its pose', () => {
        expect(firstSaid(watch.asks.filter(ROWS['elite']!).map((a) => atMost(a, ELITE_MOST)))).toBe('');
        expect(firstSaid(watch.asks.filter(ROWS['elitePlanted']!).map((a) => answered(a, ELITE_PLANTED)))).toBe('');
      });

      it('every push that waits at a move was asked of the table on its own step and answered above nothing, and none is longer than the cap', () => {
        expect(firstSaid(watch.waited.map((w) => (
          (askedAt(watch, w) > NONE || watch.door.has(w.of)) && w.length > NONE && w.length <= CAP ? ''
            : `the step ${w.tick}, body ${w.id}, ${w.kind}: a push of ${w.length} L of the step ${w.of}, answers of that step ${JSON.stringify(sharesOf(watch, w.id, w.of))}, the cap ${CAP}`)))).toBe('');
      });

      it('l.112, "in one tick": every push that waits at a move is of the step before, and none waits after the move on a body that still stands', () => {
        expect(firstSaid(watch.waited.map((w) => (w.tick - w.of === ONCE && !w.after ? ''
          : `the step ${w.tick}, body ${w.id}, ${w.kind}: a push of the step ${w.of}; one waits after the move: ${w.after}`)))).toBe('');
      });

      it('of each share the pushes were asked at, one push at least moved its body by the whole of it', () => {
        const shares = [...new Set(watch.waited.map((w) => askedAt(watch, w)))].filter((s) => s > NONE);
        expect(shares.length).toBeGreaterThan(NONE);
        for (const share of shares) {
          expect(watch.waited.filter((w) => askedAt(watch, w) === share && wholeMove(watch, w)).length, `the share ${share}`).toBeGreaterThan(NONE);
        }
      });

      it('l.112, "clip displacement along the line ... against terrain": a push whose line enters a solid carries its body along it no farther than the share the contract\'s reader gives, and a step of its own', () => {
        expect(firstSaid(watch.waited.filter(enters).map((w) => (w.along <= w.way.t * w.length + ownStep(watch, w.kind) + SLACK ? ''
          : `the step ${w.tick}, body ${w.id}, ${w.kind}: a push of ${w.length} L enters a solid at the share ${w.way.t}; the body moved ${w.along} L along it; a step of its own is ${ownStep(watch, w.kind)} L`)))).toBe('');
      });

      it('l.112, the same: a push on a free line, on a body in no tell and no strike, carries its body along its line by its whole length, less a step of its own', () => {
        expect(firstSaid(watch.waited.filter(open).map((w) => (w.along >= w.length - ownStep(watch, w.kind) - SLACK ? ''
          : `the step ${w.tick}, body ${w.id}, ${w.kind}, in ${w.part}: a push of ${w.length} L on a free line; the body moved ${w.along} L along it; a step of its own is ${ownStep(watch, w.kind)} L`)))).toBe('');
      });

      it('the bed\'s guards find no fault', () => {
        expect(run.faults).toEqual([]);
        expect(run.faultCount).toBe(NONE);
      });
    });
  }

  it('the watch moved nothing: the first ride on the plain modules ends on the watched ride\'s state', () => {
    const first = RIDES[NONE]!;
    const again = plainOf();
    expect(again.steps).toBe(first.run.steps);
    expect(again.hash).toBe(first.run.hash);
  });
});
