// THE STILLWATER PHIAL ON THE REAL LOOP (the keeper's row O1940, the next open clause by my own choice,
// rule 24 (6): the Freeze's file rides the Freeze a Phial lays, and no file of this folder rides the
// Phial's touch itself: who is frozen by it and who is not, and the one event of its end).
// THE PLAN: game-plan/GAME-PLAN-systems.md l.127: "Stillwater Phial | Freezes ordinary enemies on screen
// for a short time (setting); bosses and lords slow only". game-plan/BALANCE-build.md l.125:
// "`phial_freeze_s` = 2.0 s nominal Freeze through ordinary Freeze immunity, then starts ordinary
// immunity. Elites get duration x0.50. Giants, bosses and lords never hard-freeze from it", and its field
// limit: "`phial_field_cap` = 2 reserved+loose". l.118: "Drops stay until taken ... Use one
// camera-viewport snapshot on contact for a screen effect ... A visible target or floor item is one whose
// gameplay collision shape intersects" the view. The contract's word of the end
// (src/sim/contract/events.ts, `freezeEnded`): "the Phial's freeze is over: one event, sent by the field
// phial_freeze_s after the touch".
// THE RIDES: the first level of the first land in whose every fight the table names a stronger form (the
// most elites a level of that land sends), both seeds of the bed, a view of 1 by name, the knight kept
// alive, to a half of the level's length. THE RIDER is the bed's fighter with one thing more, his own and
// no rule: while a Phial lies loose on the field and he would steer or say nothing, he steers at the
// nearest one. The bed's fighter seeks no pickup, and a Phial is rare (l.130: 4% of standard props, a
// third of the 1 in 400 marked regulars), so a ride meets one by luck: the two rides are asked every
// clause and NO count of what they met (a ride's luck is no rule: my own fault three times this day).
// THE STAGE: a third ride, that level on the bed's first seed, on which THE TEST'S HAND puts a Phial on
// the ground at the knight's feet, by the contract's own door for it (`field.place`, "For any module: put
// one thing on the ground"), just before the field's `collect` of that step, so the touch, the freeze and
// its end are the field's own. The hand lays in pairs: one when no freeze of a Phial stands, no Phial
// lies loose and a soft body stands on the screen; the second a half of `phial_freeze_s` later, within
// the first one's freeze; then none until that freeze is over and a half of `status_freeze_immunity_s`
// has run. So the stage meets, by its build and not by luck, a touch on bodies held already, a touch
// within a Phial's freeze, and a touch on bodies whose last hold ended within the immunity's length. One
// test asks that it met them. No guard and no hash are asked of the stage: the hand writes the state.
// THE WATCH: the field's `collect` of the loop's step of the pickups is called through a watch that
// writes nothing: before the call it reads every living body (its form, its hold, whether its circle
// reaches `state.view`) and the Phials on the field; after it the loop's events of the call and the
// bodies again. A TOUCH is a call that sent a `pickupCollected` of the Phial's kind.
// One clause a test:
//   each ride ran its steps and the bed's guards find no fault (the stage: its steps);
//   l.127, "Freezes ordinary enemies on screen", l.125, the length and "Elites get duration x0.50": at a
//     touch every living regular, body of an event, elite and named elite whose circle reaches the view
//     is held, from that step, for `phial_freeze_s` (times `boss_freeze_resistance` on an elite or a named
//     elite), or to the end of a longer hold that stood on it;
//   l.125, "through ordinary Freeze immunity": the same clause asks it of a body whose last hold ended
//     less than `status_freeze_immunity_s` before the touch, and of one held at the touch (both counted);
//   l.127, "on screen": at a touch no body whose circle does not reach the view has its hold changed;
//   l.127, l.125, "bosses and lords slow only", "never hard-freeze from it": at a touch no giant and no
//     boss has its hold changed;
//   l.118, "Drops stay until taken": a touch takes the Phials it tells from the field, as many as it
//     tells; and a Phial that lies loose lies where it lay until a touch takes it;
//   the contract's `freezeEnded`: one is sent `phial_freeze_s` after a touch, on the first live step at
//     or past that time, and none at any other step (a second touch within the first one's freeze moves
//     the end to its own, the field's pick: counted);
//   l.125, "`phial_field_cap` = 2 reserved+loose": on no step does the field hold more Phials, reserved
//     and loose (the field's own count, `tacticalCount`), than the cap;
//   the stage is whole: the hand laid, every Phial it laid was touched on that step, soft bodies were
//     held, an elite or a named elite among them, bodies stood off the screen at a touch, and touches
//     were met on bodies held already, within a Phial's freeze, and on bodies in their immunity;
//   the watch moved nothing; the seeker is what this says (with no Phial on the field he says the
//     fighter's very inputs: read, in `inputs`).
// NOT HELD HERE: what the Freeze does to the body it holds, its marks and its thaw, the immunity that
// starts after it, and the slow of a hard body (tests/sim/integration/freeze-hold-ride.test.ts holds
// them of a Phial's Freeze too); a lord; a helper, a part, a warded or untargetable body (counted by
// form where met, asked nothing: "what a warded or untargetable body takes is the weapons'",
// src/sim/field/index.ts); the drop chances and the carriers' mark (tests/sim/field/tactical.test.ts);
// the touch radius; that a giant or a boss stood on the screen at a touch (counted: the level's own);
// a Phial the cap turns away (the hand's are counted where the field put none down); other levels and
// lands; anything painted or heard.
// No number of the game is typed: the lengths, the share and the cap are the data's, the levels the
// table's, the seeds the bed's, every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { PICKUP, tacticalCount } from '../../../src/sim/field/index';
import { STEER_GRID, ZOOM_NONE, buildModules, levelId, ticksOf } from '../../../src/sim/index';
import type { Ctx, Enemy, InputBody, LevelId, Modules, RunStart, SimEvent, State } from '../../../src/sim/index';
import { BED_SEEDS, FightRider, bedRun, data, start } from './bed';
import type { BedRider, BedRun } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** How many of a clause's finds are printed. */
const SAID = TWO + TWO + TWO;

/** The lengths, the share and the cap the plan names (BALANCE-build.md l.87, l.102, l.125), read. */
const PHIAL = ticksOf(data.number('phial_freeze_s'));
const PHIAL_SHARED = ticksOf(data.number('phial_freeze_s') * data.number('boss_freeze_resistance'));
const IMMUNE = ticksOf(data.number('status_freeze_immunity_s'));
const CAP = data.number('phial_field_cap');

/** The forms l.127 calls ordinary and l.125 an elite (LR80's "a regular or an elite", and the body of an event, a regular by its class), those that take the share, and the hard bodies the first land holds. */
const SOFT: readonly string[] = ['regular', 'event', 'elite', 'namedElite'];
const SHARED: readonly string[] = ['elite', 'namedElite'];
const HARD: readonly string[] = ['giant', 'boss'];

/** The first land's rows in whose every fight the table names a stronger form; the first of them is ridden. */
const LAND = data.tables.levels[NONE]!;
const LEVELS: readonly LevelId[] = LAND.levels
  .filter((row) => row.fights.length > NONE && row.fights.every((f) => f.strongerForm === true))
  .map((row) => levelId({ land: LAND.number, level: row.level }))
  .slice(NONE, ONCE);

const loosePhials = (state: State): { id: number; x: number; y: number }[] => state.field.pickups.filter((p) => p.kind === PICKUP.phial).map((p) => ({ id: p.id, x: p.pos.x, y: p.pos.y }));
const onScreen = (state: State, e: Enemy): boolean => Math.abs(e.pos.x - state.view.x) <= state.view.w / TWO + e.radius && Math.abs(e.pos.y - state.view.y) <= state.view.h / TWO + e.radius;

/**
 * The rider of this file: the bed's fighter, who steers at the nearest loose Phial while one lies on the
 * field and he would steer or say nothing. Under a hand, a chest or the prompt he answers as the fighter
 * does. With no Phial on the field his inputs are the fighter's own. A rider's reading and no rule: he
 * writes nothing.
 */
class PhialSeeker implements BedRider {
  private readonly fighter = new FightRider();
  /** The askings he steered at a Phial on. */
  sought = NONE;

  inputs(state: State): InputBody[] {
    const said = this.fighter.inputs(state);
    const steers = said.length === NONE || (said.length === ONCE && said[NONE]!.type === 'steer');
    if (state.run.overlay !== null || !steers) return said;
    const him = state.rider.pos;
    let near: { x: number; y: number } | null = null;
    let least = Number.POSITIVE_INFINITY;
    for (const p of loosePhials(state)) {
      const far = hypot(p.x - him.x, p.y - him.y);
      if (far < least) {
        least = far;
        near = p;
      }
    }
    if (near === null || least === NONE) return said;
    this.sought += ONCE;
    // `+ NONE` so that no minus zero goes into an input, as the bed's steers.
    return [{ type: 'steer', x: Math.round(((near.x - him.x) / least) * STEER_GRID) + NONE, y: Math.round(((near.y - him.y) / least) * STEER_GRID) + NONE }];
  }
}

/** What the watch saw of one ride. */
interface Seen {
  /** The steps a touch was on; the bodies at the touches, by what they were and what they took. */
  touches: number[]; bodies: Map<string, number>;
  /** Soft bodies on the screen at a touch; of them those that take the share, those held at the touch already, and those in their immunity; bodies off it; hard bodies on it; touches that told more than one Phial; touches within a Phial's freeze. */
  held: number; shared: number; through: number; immune: number; off: number; hard: number; twice: number; again: number;
  /** Phials that were not on the field before a call of `collect` and lie loose after it (a drop of that call: a carrier the call killed, a prop the knight's touch broke), and the steps of the touches whose call left one. */
  born: number; bornAt: number[];
  /** The ends told, and those of them on the very step of their time; the most Phials the field held, reserved and loose, and loose. */
  ends: number; exact: number; most: number; mostLoose: number;
  /** The clauses' finds, each a line. */
  screen: string[]; offScreen: string[]; hardBody: string[]; taken: string[]; lies: string[]; end: string[]; cap: string[];
}
function bump(map: Map<string, number>, key: string): void {
  map.set(key, (map.get(key) ?? NONE) + ONCE);
}

/** The real modules with the watch on the field's `collect`. It calls the real one with what it was given and writes nothing of the state. */
function watched(): { modules: Modules; seen: Seen } {
  const real = buildModules();
  const seen: Seen = {
    touches: [], bodies: new Map(), held: NONE, shared: NONE, through: NONE, immune: NONE, off: NONE, hard: NONE, twice: NONE, again: NONE, born: NONE, bornAt: [],
    ends: NONE, exact: NONE, most: NONE, mostLoose: NONE, screen: [], offScreen: [], hardBody: [], taken: [], lies: [], end: [], cap: [],
  };
  /** The step the end of the Phial's freeze is due on, or null; the last step each body was seen held on; the loose Phials after the last call. */
  let due: number | null = null;
  const lastHeld = new Map<number, number>();
  let lay = new Map<number, string>();
  const modules: Modules = {
    ...real,
    field: {
      ...real.field,
      collect(state: State, ctx: Ctx): void {
        // The loop's list of the step's events, read and not written; with none to read no touch is seen.
        const sent = (ctx as Ctx & { events?: readonly SimEvent[] }).events ?? [];
        const from = sent.length;
        const tick = state.clock.tick;
        const live = state.run.phase === 'live';
        const before = state.enemies.filter((e) => !e.gone).map((e) => ({ id: e.id, form: e.form, until: e.stunUntil, on: onScreen(state, e) }));
        const loose = loosePhials(state);
        // A Phial that lay loose after the last call lies where it lay.
        for (const p of loose) {
          const was = lay.get(p.id);
          if (was !== undefined && was !== `${p.x},${p.y}`) seen.lies.push(`the step ${tick}: the Phial ${p.id} lay at ${was} and lies at ${p.x},${p.y}`);
        }
        for (const [id, was] of lay) if (!loose.some((p) => p.id === id)) seen.lies.push(`the step ${tick}: the Phial ${id} that lay at ${was} is gone with no touch`);
        const all = tacticalCount(state, PICKUP.phial);
        seen.most = Math.max(seen.most, all);
        seen.mostLoose = Math.max(seen.mostLoose, loose.length);
        if (all > CAP) seen.cap.push(`the step ${tick}: the field holds ${all} Phials, reserved and loose; the cap is ${CAP}`);

        real.field.collect(state, ctx);

        const news = sent.slice(from);
        const ended = news.filter((event) => event.type === 'freezeEnded').length;
        const told = news.filter((event) => event.type === 'pickupCollected' && event.kind === PICKUP.phial).length;
        // The end of the Phial's freeze: one, on the first live step at or past its time, and none else.
        const owed = live && due !== null && tick >= due ? ONCE : NONE;
        if (ended !== owed) seen.end.push(`the step ${tick}: ${ended} told that the Phial's freeze ended; ${due === null ? 'none is due' : `one is due on the step ${due}`}`);
        if (ended > NONE) {
          seen.ends += ended;
          if (tick === due) seen.exact += ONCE;
          due = null;
        }
        const after = loosePhials(state);
        lay = new Map(after.map((p) => [p.id, `${p.x},${p.y}`]));
        // THE COUNT IS BY NAME (set right Dec 10, 2026, on the boss builder's finding of 5:21 PM MT): a Phial the call
        // itself dropped is new after it and is no Phial not taken; the taken are those that lay before and are gone.
        const went = loose.filter((p) => !after.some((q) => q.id === p.id));
        const born = after.filter((q) => !loose.some((p) => p.id === q.id));
        seen.born += born.length;
        if (told > NONE) {
          seen.touches.push(tick);
          if (told > ONCE) seen.twice += ONCE;
          if (due !== null) seen.again += ONCE;
          due = tick + PHIAL;
          if (born.length > NONE) seen.bornAt.push(tick);
          if (went.length !== told) seen.taken.push(`the step ${tick}: the touch told ${told} of the Phial; of the ${loose.length} that lay loose before it ${went.length} are gone after it (new in the call: ${born.length})`);
          for (const b of before) {
            const e = state.enemies.find((x) => x.id === b.id);
            if (e === undefined || e.gone) {
              bump(seen.bodies, `${b.form}, gone in the step`);
              continue;
            }
            const who = `the step ${tick}, body ${b.id}, ${b.form}`;
            const took = e.stunUntil === b.until ? NONE : e.stunUntil - Math.max(b.until, tick);
            bump(seen.bodies, `${b.form} ${b.on ? 'on' : 'off'} the screen${tick < b.until ? ', held' : ''}: ${took} steps more`);
            if (!b.on) {
              seen.off += ONCE;
              if (e.stunUntil !== b.until) seen.offScreen.push(`${who}, off the screen: its hold ran to the step ${b.until} and runs to ${e.stunUntil}`);
            } else if (HARD.includes(b.form)) {
              seen.hard += ONCE;
              if (e.stunUntil !== b.until) seen.hardBody.push(`${who}, on the screen: its hold ran to the step ${b.until} and runs to ${e.stunUntil}`);
            } else if (SOFT.includes(b.form)) {
              seen.held += ONCE;
              if (SHARED.includes(b.form)) seen.shared += ONCE;
              if (tick < b.until) seen.through += ONCE;
              else if (lastHeld.has(b.id) && tick - lastHeld.get(b.id)! <= IMMUNE) seen.immune += ONCE;
              const want = Math.max(b.until, tick + (SHARED.includes(b.form) ? PHIAL_SHARED : PHIAL));
              if (e.stunUntil !== want) seen.screen.push(`${who}, on the screen, its hold to the step ${b.until}: held to the step ${e.stunUntil}; the Phial's holds it to ${want}`);
            }
          }
        } else if (went.length > NONE) seen.taken.push(`the step ${tick}: the Phials ${went.map((p) => p.id).join(', ')} lay loose before the call and are gone after it, and no touch was told`);
        for (const e of state.enemies) if (!e.gone && tick < e.stunUntil) lastHeld.set(e.id, tick);
      },
    },
  };
  return { modules, seen };
}

/** What the hand did: the Phials it asked the field to put down, and those the field put none down for. */
interface Hand { lays: number; refused: number }
/**
 * The stage: the watch, and the test's hand that puts a Phial at the knight's feet by the contract's door
 * (`field.place`) just before the field's `collect`, in pairs: one when no freeze of a Phial of its own
 * stands, no Phial lies loose and a soft body stands on the screen, the second a half of the Phial's length
 * later; then none until that freeze is over and a half of the immunity's length has run.
 */
function staged(): { modules: Modules; seen: Seen; hand: Hand } {
  const watch = watched();
  const base = watch.modules;
  const hand: Hand = { lays: NONE, refused: NONE };
  /** The step the hand may lay on next, and whether its next Phial is the second of a pair. */
  let next = NONE;
  let second = false;
  const modules: Modules = {
    ...base,
    field: {
      ...base.field,
      collect(state: State, ctx: Ctx): void {
        const tick = state.clock.tick;
        const wanted = state.run.phase === 'live' && state.rider.hp > NONE && tick >= next && loosePhials(state).length === NONE
          && state.enemies.some((e) => !e.gone && SOFT.includes(e.form) && onScreen(state, e));
        if (wanted) {
          hand.lays += ONCE;
          base.field.place(state, ctx, { kind: 'pickup', pos: { x: state.rider.pos.x, y: state.rider.pos.y }, pickup: PICKUP.phial, amount: NONE });
          if (loosePhials(state).length === NONE) hand.refused += ONCE;
          next = second ? tick + PHIAL + Math.floor(IMMUNE / TWO) : tick + Math.floor(PHIAL / TWO);
          second = !second;
        }
        base.field.collect(state, ctx);
      },
    },
  };
  return { modules, seen: watch.seen, hand };
}

/** The bed's start with a level in its place, no save's first run, a view of 1 by name, the knight kept alive. */
function startOn(level: LevelId): RunStart {
  return { ...start, level, firstRun: false, keptAlive: true, fieldZoomStart: ZOOM_NONE };
}
/** The steps of a ride: a half of the level's length. A bound, not a figure of the rule. */
function watchOf(level: LevelId): number {
  return Math.floor(ticksOf(data.level(level).lengthS) / TWO);
}

/** The rides: each level on each seed of the bed, the seeker, behind the watch. */
const RIDES = LEVELS.flatMap((level) => BED_SEEDS.map((seed) => {
  const watch = watched();
  const rider = new PhialSeeker();
  const run = bedRun(`a Phial on ${level}, the seeker, seed ${seed}`, seed, rider, { start: startOn(level), capSteps: watchOf(level), modules: watch.modules });
  return { level, seed, seen: watch.seen, run, sought: rider.sought };
}));
/** The last ride again on the plain modules, ridden once. */
let plain: BedRun | null = null;
function plainOf(): BedRun {
  const last = RIDES[RIDES.length - ONCE]!;
  plain ??= bedRun(`the same ride on the plain modules, ${last.level}, seed ${last.seed}`, last.seed, new PhialSeeker(), { start: startOn(last.level), capSteps: watchOf(last.level) });
  return plain;
}
/** The stage: the level on the bed's first seed, the seeker, the same half, the test's hand laying Phials. */
const STAGE = (() => {
  const level = LEVELS[NONE]!;
  const seed = BED_SEEDS[NONE]!;
  const stage = staged();
  const rider = new PhialSeeker();
  const run = bedRun(`a Phial laid by the test's hand on ${level}, the seeker, seed ${seed}`, seed, rider, { start: startOn(level), capSteps: watchOf(level), modules: stage.modules });
  return { level, seed, seen: stage.seen, hand: stage.hand, run, sought: rider.sought };
})();
/** A ride's line of what it met. */
function lineOf(name: string, steps: number, sought: number, s: Seen): string {
  return `${name}: ${steps} steps, ${sought} askings steered at a Phial; touches ${s.touches.length} (of more than one Phial ${s.twice}, within a Phial's freeze ${s.again}; Phials new in a call ${s.born}, at a touch on the steps ${s.bornAt.slice(NONE, SAID).join(', ') || 'none'}), the first on the steps ${s.touches.slice(NONE, SAID).join(', ') || 'none'}; soft bodies on the screen at a touch ${s.held} (an elite or a named elite ${s.shared}, held already ${s.through}, in their immunity ${s.immune}); bodies off the screen ${s.off}; hard bodies on it ${s.hard}; ends told ${s.ends}, on the very step ${s.exact}; the most Phials on the field ${s.most}, loose ${s.mostLoose}; the bodies at the touches: ${[...s.bodies].sort().map(([k, n]) => `${k} x${n}`).join('; ') || 'none'}`;
}
/** The finds of a clause, of the rides and of the stage. */
const finds = (of: (seen: Seen) => string[]): string => [
  ...RIDES.flatMap((ride) => of(ride.seen).slice(NONE, SAID).map((line) => `${ride.level}, seed ${ride.seed}: ${line}`)),
  ...of(STAGE.seen).slice(NONE, SAID).map((line) => `the stage: ${line}`),
].join('\n');

describe('the Stillwater Phial on the real loop: its touch freezes the ordinary bodies on the screen, and its end is told once', () => {
  it('the table of the first land names a level in whose every fight a stronger form comes, and the data has a length, a share of it and a cap above nothing', () => {
    expect(LEVELS.length).toBeGreaterThan(NONE);
    expect(PHIAL).toBeGreaterThan(PHIAL_SHARED);
    expect(PHIAL_SHARED).toBeGreaterThan(NONE);
    expect(CAP).toBeGreaterThan(NONE);
  });

  describe.each(RIDES)('$level, seed $seed', (ride) => {
    it('the ride ran its steps, and the bed\'s guards find no fault', () => {
      console.log(lineOf(`${ride.level}, seed ${ride.seed}`, ride.run.steps, ride.sought, ride.seen));
      expect(ride.run.steps).toBe(watchOf(ride.level));
      expect(ride.run.faults.slice(NONE, SAID).join('\n')).toBe('');
      expect(ride.run.faultCount).toBe(NONE);
    });
  });

  it('the stage is whole: it ran its steps, the hand laid, every Phial it laid was touched on that step, soft bodies were held, an elite or a named elite among them, bodies stood off the screen at a touch, and touches were met on bodies held already, within a Phial\'s freeze, and on bodies in their immunity', () => {
    const s = STAGE.seen;
    console.log(lineOf(`the stage on ${STAGE.level}, seed ${STAGE.seed}: the hand laid ${STAGE.hand.lays}, the field put none down for ${STAGE.hand.refused}`, STAGE.run.steps, STAGE.sought, s));
    expect(STAGE.run.steps).toBe(watchOf(STAGE.level));
    expect(STAGE.hand.lays).toBeGreaterThan(NONE);
    expect(s.touches.length).toBeGreaterThanOrEqual(STAGE.hand.lays - STAGE.hand.refused);
    expect(s.held).toBeGreaterThan(NONE);
    expect(s.shared).toBeGreaterThan(NONE);
    expect(s.off).toBeGreaterThan(NONE);
    expect(s.through).toBeGreaterThan(NONE);
    expect(s.again).toBeGreaterThan(NONE);
    expect(s.immune).toBeGreaterThan(NONE);
  });

  it('l.127, "Freezes ordinary enemies on screen", l.125, "`phial_freeze_s` ... through ordinary Freeze immunity", "Elites get duration x0.50": at a touch every living regular, body of an event, elite and named elite whose circle reaches the view is held from that step for the Phial\'s length, an elite for its share of it, or to the end of a longer hold that stood', () => {
    expect(finds((s) => s.screen)).toBe('');
  });

  it('l.127, "on screen": at a touch no body whose circle does not reach the view has its hold changed', () => {
    expect(finds((s) => s.offScreen)).toBe('');
  });

  it('l.127, "bosses and lords slow only", l.125, "never hard-freeze from it": at a touch no giant and no boss on the screen has its hold changed', () => {
    expect(finds((s) => s.hardBody)).toBe('');
  });

  it('l.118, "Drops stay until taken": a touch takes from the field the Phials it tells, as many of those that lay there before it, no Phial leaves it with no touch, and one that lies loose lies where it lay', () => {
    expect(finds((s) => s.taken)).toBe('');
    expect(finds((s) => s.lies)).toBe('');
  });

  it('the contract\'s `freezeEnded`, "one event, sent by the field phial_freeze_s after the touch": one is told on the first live step at or past that time, and none on any other step', () => {
    expect(finds((s) => s.end)).toBe('');
  });

  it('l.125, "`phial_field_cap` = 2 reserved+loose": on no step does the field hold more Phials, reserved and loose, than the cap', () => {
    expect(finds((s) => s.cap)).toBe('');
  });

  it('the watch moved nothing: the last ride on the plain modules ends as the watched one', () => {
    const last = RIDES[RIDES.length - ONCE]!;
    expect(plainOf().hash).toBe(last.run.hash);
    expect(plainOf().steps).toBe(last.run.steps);
  });
});
