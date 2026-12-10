// A FREEZE HOLDS A BODY ON THE REAL LOOP (the keeper's row O1940, the next open clause by my own choice,
// rule 24 (6): no file of this folder rode a Freeze before this one).
// THE PLAN: game-plan/BALANCE-build.md l.94, LR80: "When a regular or an elite freezes, its body and all its
// clocks stop. Its danger marks stay as they are and stop filling. At the thaw the body, clocks and marks
// resume from the same point. Shots already loosed fly on, and Freeze itself runs on live time so it can
// end." l.96, LR67: "A giant, boss or lord may hard-freeze only in a move, rest or recovery without a
// committed hostile tell or strike." game-plan/ENEMIES-behaviours.md l.28: "Freeze on a regular or elite
// pauses the body and its clocks, including warning fill and attack poses. Keep the mark at its paused
// state and resume from exactly there on thaw; shots already released continue."
// game-plan/ENEMIES-elites.md l.20: Freeze "pauses the elite, all its clocks, and its marks in place until
// thaw while shots already loosed fly on". game-plan/BALANCE-feel.md l.248, the separation: "capped at
// `enemy_sep_push_L_s`".
// THE RIDES: two levels of the first land, the one the roster names as the Ogre-Knight's first and the
// first whose row names a stronger form, both seeds of the bed, the bed's fighter, a view of 1 by name,
// the knight kept alive, no save's first run, the first half of the level. The weapons that freeze come
// to him by the cards the bed's fighter takes; nothing gives one, and a ride may meet no Freeze at all.
// THE WATCH is three doors of the real modules, each calling the real one and writing nothing of the state:
// the enemies' `move` (before it: every body that is held on this step, `tick < Enemy.stunUntil`, and
// shows the status `frozen`, `Enemy.shown`: its place, the push that waits on it, the part of its card,
// `Enemy.act`, the end of its hold and every hazard of its own); the boss's `move`, the last call of the
// step of the moves (after it: the same of the same bodies); and the rider's `takeHits` (the events
// `riderHit` it sends that name a frozen body). The last ride is ridden again on the plain modules: its
// end is the watched ride's.
// A BODY HELD THAT SHOWS NO FREEZE is counted and asked nothing. MEASURED Dec 10, 2026, 12:20 PM MT by a
// throwaway probe on the second level's second seed: 49 bodies, each on the one first move of its hold,
// held by the Stillwater Phial's Freeze (the weapons' bag has `frozenUntil`), the status not yet written
// (the Phial is taken in the step of the pickups, after the step that writes `Enemy.shown`).
// A MOVE below is one step of the moves (the contract's step of `enemies.move` and `boss.move`) on which a
// body stood frozen. One clause a test:
//   the rides are whole: together they met a frozen regular, elite and named elite, a frozen body in a
//     tell, in a strike, in a recovery and in no part of a card, a mark in its tell on a frozen body, and
//     a thaw of a body caught in a part of a card;
//   "its body ... stop": a frozen body in a part of its card, or a hard one, with no push waiting on it,
//     stands after the move where it stood before it;
//   the same, of every frozen body: its own speed, `Enemy.vel`, is nothing after the move;
//   the same, of a frozen body in no part of a card with no push waiting: what parts it from its
//     neighbours carries it no farther in a move than the separation's cap of a step (l.248);
//   "pauses ... attack poses": the part of its card and the card are after the move what they were;
//   "all its clocks stop": the end of that part, `EnemyAct.until`, is one step later after the move;
//   "Its danger marks stay as they are and stop filling": a hazard of its own in its tell is after the
//     move in its tell, of the same shape, its `liveAt` and `endAt` each one step later;
//   "Shots already loosed fly on": a live hazard of its own either stands with it (the same shape, both
//     clocks one step later) or runs on live time (both clocks as they were); one of a single hit
//     (`Hazard.once`, "a shot") that runs on live time is of another shape after the move, it flies;
//     none is spent in a move before its `endAt`, and none is half the one and half the other;
//   no hazard of a frozen body appears in a move;
//   "Freeze itself runs on live time so it can end": the end of the hold, `Enemy.stunUntil`, is after
//     the move what it was;
//   "At the thaw ... resume from the same point": a body caught in a part of its card is, before the
//     first move it is not held on, in that part of that card with as long to run as when it was caught;
//   LR67: a hard body (a giant, a boss) that stands frozen is in no tell and no strike and owns no hazard
//     in its tell or live;
//   the watch moved nothing; and the bed's guards find no fault.
// NOT HELD HERE: how long a Freeze lasts and the half of an elite's (the weapons' own, tests/sim/weapons);
// the Freeze immunity; a hold that is no Freeze (a lord's cut of a helper, a Bombardier's helper held to
// its burst: counted where met); Chill; a root; the substituted slow of a hard body; whether the crowd
// may part a frozen body at all (the plan says "its body ... stop" and names no crowd: counted, and the
// figures are in work/INTEGRATION.md); whether a live strike that stands with its frozen body may land
// on the knight (the plan says the marks "stay as they are": counted); the cooldowns, the arrival grace,
// a rally's link, a land rule's step (the module's own bag: tests/sim/enemies); a lord, a part, a helper;
// other levels and lands; anything painted or heard.
// No number of the game is typed: the cap is the data's, the levels are the roster's and the table's, the
// seeds the bed's, every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { rosters } from '../../../src/data/index';
import { ZOOM_NONE, buildModules, levelId, ticksOf } from '../../../src/sim/index';
import type { Ctx, Enemy, LevelId, Modules, RunStart, SimEvent, State } from '../../../src/sim/index';
import { BED_SEEDS, FightRider, bedRun, data, start } from './bed';
import type { BedRun } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** How many of a clause's finds are printed. */
const SAID = TWO + TWO + TWO;
/** The slack of a sum of floats, in L: a bound of the watch, not a figure of the rule. */
const SLACK = Math.sqrt(Number.EPSILON);
/** The status a frozen body shows (the contract's SHOWN_STATUSES). */
const FROZEN = 'frozen';
/** The body whose first level is ridden, by the roster's name of it (ENEMIES-roster.md, the first land). */
const OGRE = 'Ogre-Knight';
/** The farthest the separation carries a body in one step (BALANCE-feel.md l.248), read. */
const PARTED = data.number('enemy_sep_push_L_s') / data.stepHz;

/** The first land's rows; the level the roster names as the body's first, and the first that names a stronger form. */
const LAND = data.tables.levels[NONE]!;
const ROSTERED = rosters.find((l) => l.number === LAND.number)?.bodies.find((b) => b.name === OGRE);
const FIRST_MET = LAND.levels.find((r) => r.level === ROSTERED?.fields['First met']?.level);
const STRONGER = LAND.levels.find((r) => r.fights.some((f) => f.strongerForm === true));
const LEVELS: readonly LevelId[] = [FIRST_MET, STRONGER].flatMap((row) => (row === undefined ? [] : [levelId({ land: LAND.number, level: row.level })]));

/** The forms the plan's LR80 speaks of ("a regular or an elite") and LR67's hard bodies that the levels hold. */
const SOFT: readonly string[] = ['regular', 'event', 'elite', 'namedElite'];
const HARD: readonly string[] = ['giant', 'boss'];

/** A hazard of a body as the watch keeps it. */
interface Kept { phase: string; liveAt: number; endAt: number; shape: string; once: boolean }
/** A frozen body before a move. */
interface Before {
  id: number; form: string; x: number; y: number; pushed: boolean; part: string; card: string | null; until: number | null; hold: number;
  hazards: Map<number, Kept>;
}
/** A body caught by a Freeze in a part of its card: the part, the card, and how long the part had to run. */
interface Caught { part: string; card: string | null; left: number }
/** What the watch saw of one ride. */
interface Seen {
  /** The moves a body stood frozen on, by its form and the part of its card. */
  moves: Map<string, number>;
  /** The moves a body was held on and showed no Freeze (a stun that is none). */
  otherHolds: number;
  /** The clauses' finds, each a line; and the counts the clauses print. */
  stood: string[]; gait: string[]; parted: string[]; partedMoves: number; partedFarthest: number; pose: string[]; clock: string[];
  marks: string[]; markMoves: number; live: string[]; standing: number; onLiveTime: number; flying: number; appeared: string[];
  hold: string[]; thaw: string[]; thaws: number; hard: string[]; hardMoves: number;
  /** The hits the knight took that name a body frozen on that step: the attack's name and the count. */
  hits: Map<string, number>;
}
function newSeen(): Seen {
  return {
    moves: new Map(), otherHolds: NONE, stood: [], gait: [], parted: [], partedMoves: NONE, partedFarthest: NONE, pose: [], clock: [], marks: [], markMoves: NONE,
    live: [], standing: NONE, onLiveTime: NONE, flying: NONE, appeared: [], hold: [], thaw: [], thaws: NONE, hard: [], hardMoves: NONE, hits: new Map(),
  };
}
const frozenNow = (state: State, e: Enemy): boolean => !e.gone && state.clock.tick < e.stunUntil && (e.shown ?? []).includes(FROZEN);
const partOf = (e: Enemy): string => (e.act === undefined || e.act.state === 'move' ? 'none' : e.act.state);
function hazardsOf(state: State, id: number): Map<number, Kept> {
  const out = new Map<number, Kept>();
  for (const h of state.hazards) if (h.ownerId === id && h.phase !== 'spent') out.set(h.id, { phase: h.phase, liveAt: h.liveAt, endAt: h.endAt, shape: JSON.stringify(h.shape), once: h.once });
  return out;
}
function bump(map: Map<string, number>, key: string): void {
  map.set(key, (map.get(key) ?? NONE) + ONCE);
}

/** The watch of a ride: the real modules behind three doors, and what the doors saw. */
function watched(): { modules: Modules; seen: Seen } {
  const real = buildModules();
  const seen = newSeen();
  let before: Before[] = [];
  const caught = new Map<number, Caught>();
  const modules: Modules = {
    ...real,
    enemies: {
      ...real.enemies,
      move(state, ctx) {
        const tick = state.clock.tick;
        before = [];
        for (const e of state.enemies) {
          if (e.gone) continue;
          const frozen = frozenNow(state, e);
          if (!frozen && tick < e.stunUntil) seen.otherHolds += ONCE;
          const part = partOf(e);
          const left = e.act === undefined ? null : e.act.until - tick;
          if (!frozen) {
            // The thaw: the first move a caught body is not held on.
            const was = caught.get(e.id);
            if (was !== undefined && tick >= e.stunUntil) {
              seen.thaws += ONCE;
              if (part !== was.part || (e.act?.card ?? null) !== was.card || left !== was.left) {
                seen.thaw.push(`the step ${tick}, body ${e.id}, ${e.form}: caught in ${was.part} of ${was.card} with ${was.left} steps to run, thawed in ${part} of ${e.act?.card ?? null} with ${left}`);
              }
              caught.delete(e.id);
            }
            continue;
          }
          if (!caught.has(e.id) && part !== 'none' && left !== null) caught.set(e.id, { part, card: e.act?.card ?? null, left });
          before.push({
            id: e.id, form: e.form, x: e.pos.x, y: e.pos.y, pushed: (e.status as { push?: unknown } | undefined)?.push !== undefined,
            part, card: e.act?.card ?? null, until: e.act?.until ?? null, hold: e.stunUntil, hazards: hazardsOf(state, e.id),
          });
        }
        real.enemies.move(state, ctx);
      },
    },
    boss: {
      ...real.boss,
      move(state, ctx) {
        real.boss.move(state, ctx);
        const tick = state.clock.tick;
        for (const b of before) {
          const e = state.enemies.find((x) => x.id === b.id);
          if (e === undefined || e.gone) { caught.delete(b.id); continue; }
          const who = `the step ${tick}, body ${b.id}, ${b.form}, in ${b.part}`;
          bump(seen.moves, `${b.form} ${b.part}`);
          const far = hypot(e.pos.x - b.x, e.pos.y - b.y);
          const hard = HARD.includes(b.form);
          if (!b.pushed) {
            if (b.part !== 'none' || hard) {
              if (far !== NONE) seen.stood.push(`${who}: moved ${far} L with no push waiting`);
            } else if (far !== NONE) {
              seen.partedMoves += ONCE;
              seen.partedFarthest = Math.max(seen.partedFarthest, far);
              if (far > PARTED + SLACK) seen.parted.push(`${who}: moved ${far} L with no push waiting, the separation's cap of a step is ${PARTED} L`);
            }
          }
          if (e.vel.x !== NONE || e.vel.y !== NONE) seen.gait.push(`${who}: its own speed after the move is (${e.vel.x}, ${e.vel.y}) L/s`);
          const part = partOf(e);
          if (part !== b.part || (e.act?.card ?? null) !== b.card) seen.pose.push(`${who} of ${b.card}: after the move in ${part} of ${e.act?.card ?? null}`);
          if (b.part !== 'none' && b.until !== null && e.act?.until !== b.until + ONCE) seen.clock.push(`${who}: the part's end was ${b.until}, after the move ${e.act?.until ?? null}`);
          if (e.stunUntil !== b.hold) seen.hold.push(`${who}: the hold's end was ${b.hold}, after the move ${e.stunUntil}`);
          const after = hazardsOf(state, b.id);
          for (const [id, h] of b.hazards) {
            const now = after.get(id);
            const said = `${who}, its hazard ${id}, ${h.phase}, liveAt ${h.liveAt}, endAt ${h.endAt}`;
            const later = now !== undefined && now.liveAt === h.liveAt + ONCE && now.endAt === h.endAt + ONCE;
            const same = now !== undefined && now.liveAt === h.liveAt && now.endAt === h.endAt;
            if (h.phase === 'tell') {
              seen.markMoves += ONCE;
              if (now === undefined) seen.marks.push(`${said}: gone or spent after the move`);
              else if (now.phase !== 'tell' || !later || now.shape !== h.shape) seen.marks.push(`${said}: after the move ${now.phase}, liveAt ${now.liveAt}, endAt ${now.endAt}, the shape ${now.shape === h.shape ? 'as it was' : 'another'}`);
              continue;
            }
            if (now === undefined) {
              if (tick < h.endAt) seen.live.push(`${said}: gone or spent after the move, before its end`);
              else seen.onLiveTime += ONCE;
            } else if (later && now.shape === h.shape && now.phase === h.phase) seen.standing += ONCE;
            else if (same && now.phase === h.phase && (now.shape !== h.shape || !h.once)) {
              seen.onLiveTime += ONCE;
              if (now.shape !== h.shape) seen.flying += ONCE;
            } else seen.live.push(`${said}: after the move ${now.phase}, liveAt ${now.liveAt}, endAt ${now.endAt}, the shape ${now.shape === h.shape ? 'as it was' : 'another'}`);
          }
          for (const [id, h] of after) if (!b.hazards.has(id)) seen.appeared.push(`${who}: its hazard ${id}, ${h.phase}, appeared in the move`);
          if (hard) {
            seen.hardMoves += ONCE;
            const committed = [...b.hazards.values()].filter((h) => h.phase === 'tell' || h.phase === 'live').length;
            if (b.part === 'tell' || b.part === 'strike' || committed > NONE) seen.hard.push(`${who}: a hard body frozen with ${committed} hazards of its own in a tell or live`);
          }
        }
        before = [];
      },
    },
    rider: {
      ...real.rider,
      takeHits(state, ctx) {
        // The loop's list of the step's events, read and not written; with none to read no hit is counted.
        const sent = (ctx as Ctx & { events?: readonly SimEvent[] }).events ?? [];
        const from = sent.length;
        real.rider.takeHits(state, ctx);
        for (const event of sent.slice(from)) {
          if (event.type !== 'riderHit') continue;
          const e = state.enemies.find((x) => x.id === event.from);
          if (e !== undefined && frozenNow(state, e)) bump(seen.hits, `${e.form} in ${partOf(e)}, ${event.attack}`);
        }
      },
    },
  };
  return { modules, seen };
}

/** The bed's start with a level in its place, no save's first run, a view of 1 by name, the knight kept alive. */
function startOn(level: LevelId): RunStart {
  return { ...start, level, firstRun: false, keptAlive: true, fieldZoomStart: ZOOM_NONE };
}
/** The steps of a ride: a half of the level's length. A bound, not a figure of the rule. */
function watchOf(level: LevelId): number {
  return Math.floor(ticksOf(data.level(level).lengthS) / TWO);
}

/** The rides: each level on each seed of the bed, the bed's fighter, behind the watch. */
const RIDES = LEVELS.flatMap((level) => BED_SEEDS.map((seed) => {
  const watch = watched();
  const run = bedRun(`a Freeze on ${level}, the bed's fighter, seed ${seed}`, seed, new FightRider(), { start: startOn(level), capSteps: watchOf(level), modules: watch.modules });
  return { level, seed, seen: watch.seen, run };
}));
/** The last ride again on the plain modules, ridden once. */
let plain: BedRun | null = null;
function plainOf(): BedRun {
  const last = RIDES[RIDES.length - ONCE]!;
  plain ??= bedRun(`the same ride on the plain modules, ${last.level}, seed ${last.seed}`, last.seed, new FightRider(), { start: startOn(last.level), capSteps: watchOf(last.level) });
  return plain;
}

/** The moves of the rides together that a reading of "form part" takes. */
function met(take: (form: string, part: string) => boolean): number {
  let count = NONE;
  for (const ride of RIDES) for (const [key, n] of ride.seen.moves) {
    const [form, part] = key.split(' ');
    if (take(form ?? '', part ?? '')) count += n;
  }
  return count;
}
const sum = (of: (seen: Seen) => number): number => RIDES.reduce((total, ride) => total + of(ride.seen), NONE);

describe('a Freeze on the real loop: the body, its clocks and its marks stand, and resume at the thaw', () => {
  it('the roster and the table of the first land name the two levels, and the data has a cap of the separation above nothing', () => {
    expect(ROSTERED).toBeDefined();
    expect(FIRST_MET).toBeDefined();
    expect(STRONGER).toBeDefined();
    expect(new Set(LEVELS).size).toBe(TWO);
    expect(PARTED).toBeGreaterThan(NONE);
  });

  it('the rides are whole: each ran its steps, and together they met every body, part, mark and thaw the clauses ask of', () => {
    for (const ride of RIDES) {
      const seen = ride.seen;
      const moves = [...seen.moves].sort().map(([key, n]) => `${key} ${n}`).join(', ');
      const hits = [...seen.hits].sort().map(([key, n]) => `${key} ${n}`).join('; ');
      console.log(
        `a Freeze on ${ride.level}, seed ${ride.seed}: ${ride.run.steps} steps; moves a body stood frozen on: ${moves === '' ? 'none' : moves}`
        + `; held with no Freeze shown ${seen.otherHolds}; in no part of a card and parted by the crowd on ${seen.partedMoves} moves, the farthest ${seen.partedFarthest} L (the cap of a step ${PARTED} L)`
        + `; marks in their tell ${seen.markMoves}; live hazards that stood with the body ${seen.standing}, on live time ${seen.onLiveTime} (of another shape after the move ${seen.flying})`
        + `; thaws of a body caught in a part of its card ${seen.thaws}; moves of a hard body ${seen.hardMoves}; hits on the knight that name a frozen body: ${hits === '' ? 'none' : hits}`,
      );
      expect(ride.run.steps, `${ride.level}, seed ${ride.seed}`).toBe(watchOf(ride.level));
    }
    expect(met((form) => form === 'regular'), 'a frozen regular').toBeGreaterThan(NONE);
    expect(met((form) => form === 'elite'), 'a frozen elite').toBeGreaterThan(NONE);
    expect(met((form) => form === 'namedElite'), 'a frozen named elite').toBeGreaterThan(NONE);
    for (const part of ['tell', 'strike', 'recover', 'none']) expect(met((form, p) => SOFT.includes(form) && p === part), `a frozen body in ${part}`).toBeGreaterThan(NONE);
    expect(sum((s) => s.markMoves), 'a mark in its tell on a frozen body').toBeGreaterThan(NONE);
    expect(sum((s) => s.thaws), 'a thaw of a body caught in a part of its card').toBeGreaterThan(NONE);
  });

  describe.each(RIDES)('on $level, seed $seed', (ride) => {
    const seen = ride.seen;
    const first = (said: readonly string[]): string => said.slice(NONE, SAID).join('\n');

    it('"its body ... stop": a frozen body in a part of its card, or a hard one, with no push waiting on it, stands after the move where it stood', () => {
      expect(first(seen.stood)).toBe('');
    });

    it('"its body ... stop": the own speed of a frozen body is nothing after the move', () => {
      expect(first(seen.gait)).toBe('');
    });

    it('a frozen body in no part of a card, with no push waiting, is carried no farther in a move than the separation\'s cap of a step', () => {
      expect(first(seen.parted)).toBe('');
    });

    it('"pauses ... attack poses": the part of its card and the card are after the move what they were', () => {
      expect(first(seen.pose)).toBe('');
    });

    it('"all its clocks stop": the end of the part of its card is one step later after the move', () => {
      expect(first(seen.clock)).toBe('');
    });

    it('"Its danger marks stay as they are and stop filling": a hazard of its own in its tell stays in its tell, of the same shape, both its clocks one step later', () => {
      expect(first(seen.marks)).toBe('');
    });

    it('"Shots already loosed fly on": a live hazard of its own stands with it or runs on live time, one of a single hit that runs on flies, and none is spent in a move before its end', () => {
      expect(first(seen.live)).toBe('');
    });

    it('no hazard of a frozen body appears in a move', () => {
      expect(first(seen.appeared)).toBe('');
    });

    it('"Freeze itself runs on live time so it can end": the end of the hold is after the move what it was', () => {
      expect(first(seen.hold)).toBe('');
    });

    it('"At the thaw ... resume from the same point": a body caught in a part of its card is, at its thaw, in that part of that card with as long to run', () => {
      expect(first(seen.thaw)).toBe('');
    });

    it('LR67: a hard body that stands frozen is in no tell and no strike and owns no hazard in its tell or live', () => {
      expect(first(seen.hard)).toBe('');
    });

    it('the bed\'s guards find no fault', () => {
      expect(ride.run.faults.join('\n')).toBe('');
      expect(ride.run.faultCount).toBe(NONE);
    });
  });

  it('the watch moved nothing: the last ride on the plain modules ends as the watched one', () => {
    const last = RIDES[RIDES.length - ONCE]!;
    expect(plainOf().hash).toBe(last.run.hash);
    expect(plainOf().steps).toBe(last.run.steps);
  });
});
