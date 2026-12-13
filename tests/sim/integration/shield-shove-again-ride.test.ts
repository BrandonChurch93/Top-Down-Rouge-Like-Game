// A SECOND SHIELD SHOVE, SET UP BY THE TEST, ON THE REAL LOOP (the lead's order ct104 of Dec 11, 2026,
// 12:24 PM MT: "THE FOOT CLAUSE you call THIN gets its own row at the keeper (a second Shield Shove set up
// by the test)"; row O3183 by the keeper's mail of Dec 11, 2026, 2:38 PM MT).
// WHY THIS FILE: the sibling shield-shove-ride.test.ts holds the cooldown of the Ogre-Knight's Shield Shove
// (game-plan/ENEMIES-behaviours.md l.167, "`cooldown_s` 3.10 s") on the rides of the level as the director
// sends it, and there a body's second Shield Shove is the ride's luck: a body must come out of its first
// alive beside a knight's blade and stand to him again inside the watch. The four rides of that file gave
// 4, 5, 0 and 5 of them, and a clause that counts them over the rides together reads red where all give
// none, with no fault in the game. A ride's luck is asked as no rule: here the count is asked of a stage
// built to meet it.
// THE PLAN, game-plan/ENEMIES-behaviours.md:
//   l.167: "**When**: Rider in front within 1.00 L and facing within the planned Cone. `cooldown_s`
//     3.10 s; one active, with a second allowed from LA6 onward only on a different rider approach angle."
// THE STAGE, laid by the test's hand, and nothing else of the loop changed: every module is the real one;
// the real director's `spawn` sends nobody, and at its first call the hand lays ONE body through the real
// enemies' `spawn`: the body the roster of the first land names Ogre-Knight, a regular of the plain tier
// with its own health, behind the knight (against his way forward), twice the card's range off. The level
// is the one the roster names as the body's first, the seed the bed's first, the view 1 BY NAME (the
// lead's rule of Dec 5, 2026, 7:56 PM MT; the clause is no clause of the view). The knight stands from the
// first step to the last, kept alive, and is told no way: so the body walks to him, shoves, recovers,
// waits its cooldown beside a knight who never leaves its front, and shoves again. The knight keeps the
// run's first weapon, and it wears the body down as on any ride: that the body lives to a second Shield
// Shove is asked of the stage, by the clause of the stage, and where the body dies inside the watch the
// field stays empty to the end (the step is printed).
// One clause a test:
//   the plan's words: the card has a cooldown, and the catalogue and the roster name the body;
//   the stage is whole: the hand laid the one body, a regular of the plain tier; the field held that body
//     and no other on any step; the knight never moved and his way forward never turned; every Shield
//     Shove was seen from the first step of its wind-up; and the body came out of a Shield Shove alive
//     and began a second one inside the watch;
//   l.167, "`cooldown_s` 3.10 s": from the step a recovery named as its end to the first step of the
//     body's next Shield Shove are no fewer steps than the card's, for every two of the watch that follow
//     each other, and there is one such two at the least;
//   and the bed's guards find no fault.
// The watch is a quarter of the level long: a bound of the test, no figure of the rule.
// NOT HELD HERE: every other clause of the card (the sibling holds them on the level's own rides); the
// cooldown of a body held by a stun or a Freeze inside it; a second body ("one active", the sibling's
// expected failure, row O2718); the tougher tier, an elite's, a giant's; a knight who moves; a body in
// front of his blade; other levels and lands; anything painted or heard.
// No number of the game is typed: the times and the cooldown are the card's by the data's attack cards;
// the range is the card's measure, read by its place in its fields; the level is the roster's; the card is
// named by its data id and the body by the roster's name of it; the seed is the bed's; every count is of
// what the ride met.
import { describe, expect, it } from 'vitest';
import { attackCard, catalogue, enemyCards, rosters } from '../../../src/data/index';
import { NO_TICK, ZOOM_NONE, buildModules, levelId, ticksOf, wayForward } from '../../../src/sim/index';
import type { InputBody, Modules, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, StandRider, bedRun, data, start } from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The share of the level's length the watch rides: a quarter. A bound, not a figure of the rule. */
const QUARTER = TWO + TWO;
/** No slot of a minute's plan (SpawnRequest.slot: "-1 when none"). */
const NO_SLOT = -ONCE;
/** The card, by its data id (ENEMIES-behaviours.md l.165), and the set of the data's attack cards it stands in. */
const SHOVE = 'Shield Shove, Heavy Shieldbearer';
const SET = 'behaviours';
/** The body, by the roster's name of it (ENEMIES-roster.md, the first land). */
const OGRE = 'Ogre-Knight';
/** The form of the body that owns the card as a regular's. */
const REGULAR = 'regular';
/** The card as the data's attack cards hold it. */
const CARD = attackCard(SET, SHOVE);
/** The card's own words, for the measure no view names. */
const WORDS = enemyCards.find((c) => c.heading === SHOVE);
/** l.167: the range, in L (the first length of the card's When). */
const RANGE = WORDS?.fields['When']?.measures.filter((m) => m.unit === 'L')[NONE]?.value ?? NONE;
/** l.167: the cooldown, in steps. */
const COOLDOWN = ticksOf(CARD.cooldown_s ?? NONE);

/** The first land's rows, and the roster's row of the body in it. */
const LAND = data.tables.levels[NONE]!;
const ROSTERED = rosters.find((l) => l.number === LAND.number)?.bodies.find((b) => b.name === OGRE);
/** The level the roster names as the body's first. */
const FIRST_MET = ROSTERED?.fields['First met']?.level;
const ROW = LAND.levels.find((r) => r.level === FIRST_MET) ?? LAND.levels[NONE]!;
const ID = levelId({ land: LAND.number, level: ROW.level });
const LEVEL = data.level(ID);
/** The steps of the ride. */
const WATCH = Math.floor(ticksOf(LEVEL.lengthS) / QUARTER);
/** The bed's start with the level in its place, no save's first run, a view of 1 by name, the knight kept alive. */
const START: RunStart = { ...start, level: ID, firstRun: false, keptAlive: true, fieldZoomStart: ZOOM_NONE };
/** The body's data id: the catalogue's item whose shown name is the roster's; none where the catalogue names none. */
const BODY = Object.values(catalogue).flatMap((group) => Object.entries(group.items)).find(([, item]) => item['Shown name']?.raw === OGRE)?.[NONE] ?? '';

/** What the hand laid: the body's id, its kind, form and tier, and the step. */
interface Laid { id: number; body: string; form: string; tougher: boolean; tick: number }
/** One Shield Shove of the body: the first step of its wind-up and what the act said on it, the end its recovery named (NO_TICK: it came to none), and whether it was seen to end with the body alive. */
interface Shove { first: number; since: number; state: string; recoveryEnd: number; out: boolean }

/**
 * THE STAGE (the head of this file): the real modules; the real director sends nobody, and at its first
 * call the hand lays the one body behind the knight through the real enemies' `spawn`.
 */
function staged(): { modules: Modules; laid: Laid[] } {
  const real = buildModules();
  const laid: Laid[] = [];
  return {
    laid,
    modules: {
      ...real,
      director: {
        ...real.director,
        spawn(state, ctx) {
          if (laid.length > NONE) return;
          const way = wayForward(state);
          const pos = { x: state.rider.pos.x - way.x * TWO * RANGE, y: state.rider.pos.y - way.y * TWO * RANGE };
          const e = real.enemies.spawn(state, ctx, { body: BODY, form: REGULAR, pos, hpMult: ONCE, hp: null, slot: NO_SLOT });
          laid.push({ id: e.id, body: e.body, form: e.form, tougher: e.tougher === true, tick: state.clock.tick });
        },
      },
    },
  };
}

/** A rider of the bed and the watch: the field's bodies, the knight's place and way, and every Shield Shove of the body, step by step. */
class Watcher implements BedRider {
  private lastTick: number = NO_TICK;
  private open: Shove | null = null;
  private readonly rider = new StandRider();
  readonly shoves: Shove[] = [];
  /** The ids of every body the field held on any step, gone or not; the last step on which it held one (NO_TICK: on none). */
  readonly ids = new Set<number>();
  lastHeld: number = NO_TICK;
  /** The places he stood on and the ways he faced, each written once. */
  readonly places = new Set<string>();
  readonly ways = new Set<string>();
  /** The steps the body stood held by a stun (a stun past the step). */
  held = NONE;

  private read(state: State): void {
    const tick = state.clock.tick;
    const way = wayForward(state);
    this.places.add(`${state.rider.pos.x},${state.rider.pos.y}`);
    this.ways.add(`${way.x},${way.y}`);
    if (state.enemies.length > NONE) this.lastHeld = tick;
    for (const e of state.enemies) {
      this.ids.add(e.id);
      if (tick < e.stunUntil) this.held += ONCE;
      const act = e.gone || e.act === undefined || e.act.card !== SHOVE || e.act.state === 'move' ? null : e.act;
      // The Shield Shove ended; or a new wind-up of the body whose last one was not seen to end is a new one.
      if (this.open !== null && (act === null || (act.state === 'tell' && act.since !== this.open.since))) {
        this.open.out = !e.gone;
        this.open = null;
      }
      if (act === null) continue;
      if (this.open === null) {
        this.open = { first: tick, since: act.since, state: act.state, recoveryEnd: NO_TICK, out: false };
        this.shoves.push(this.open);
      }
      // The end the recovery named, as its last step said it (a held body's end moves with it).
      if (act.state === 'recover') this.open.recoveryEnd = act.until;
    }
  }

  inputs(state: State): InputBody[] {
    if (state.clock.tick !== this.lastTick) {
      this.lastTick = state.clock.tick;
      this.read(state);
    }
    return this.rider.inputs(state);
  }
}

/** The ride, ridden once. */
const STAGE = staged();
const WATCHER = new Watcher();
const RUN = bedRun(`a second Shield Shove of one Ogre-Knight laid behind a standing knight on ${ID}`, BED_SEEDS[NONE], WATCHER, { start: START, capSteps: WATCH, modules: STAGE.modules });
/** Each Shield Shove that came to a recovery and out of it alive, beside the body's next one. */
const AGAIN: (readonly [Shove, Shove])[] = WATCHER.shoves.flatMap((c, i): (readonly [Shove, Shove])[] => {
  const next = WATCHER.shoves[i + ONCE];
  return next === undefined || !c.out || c.recoveryEnd === NO_TICK ? [] : [[c, next]];
});

describe(`a second Shield Shove on ${ID}, set up by the test: one Ogre-Knight laid behind a knight who stands`, () => {
  it('the plan\'s words: the card has a cooldown and a range that are not none, and the catalogue and the roster of the first land name the body', () => {
    expect(COOLDOWN).toBeGreaterThan(NONE);
    expect(RANGE).toBeGreaterThan(NONE);
    expect(BODY).not.toBe('');
    expect(ROSTERED).toBeDefined();
    expect(ROW.level).toBe(FIRST_MET);
  });

  it('the stage is whole: the hand laid the one body, the field held it and no other on any step, the knight never moved nor turned, every Shield Shove was seen from the first step of its wind-up, and the body began a second one after it came out of one alive', () => {
    expect(RUN.steps).toBe(WATCH);
    expect(STAGE.laid.length).toBe(ONCE);
    const laid = STAGE.laid[NONE]!;
    expect([laid.body, laid.form, laid.tougher]).toEqual([BODY, REGULAR, false]);
    // The field held that body and no other.
    expect([...WATCHER.ids]).toEqual([laid.id]);
    // The knight stood on one place and faced one way.
    expect(WATCHER.places.size).toBe(ONCE);
    expect(WATCHER.ways.size).toBe(ONCE);
    expect(WATCHER.shoves.length).toBeGreaterThanOrEqual(TWO);
    expect(WATCHER.shoves.filter((c) => c.state !== 'tell' || c.first !== c.since).map((c) => c.first)).toEqual([]);
    // The count the sibling's rides gave by luck, asked here of the stage built to meet it.
    expect(AGAIN.length).toBeGreaterThanOrEqual(ONCE);
    console.log(`  the body ${laid.id} (${laid.body}) laid on the step ${laid.tick}: ${WATCHER.shoves.length} Shield Shoves in ${WATCH} steps, the first on the step ${WATCHER.shoves[NONE]!.first}; ${AGAIN.length} came out alive with a next one; steps the body stood held ${WATCHER.held}; the last step the field held it ${WATCHER.lastHeld}`);
  });

  it('l.167, "`cooldown_s` 3.10 s": from the step a Shield Shove\'s recovery named as its end to the first step of the body\'s next one are no fewer steps than the card\'s cooldown', () => {
    const waits = AGAIN.map(([c, next]) => next.first - c.recoveryEnd);
    expect(waits.length).toBeGreaterThan(NONE);
    console.log(`  the waits between a recovery's end and the body's next Shield Shove, in steps (the card: ${COOLDOWN}): the least ${Math.min(...waits)}, the most ${Math.max(...waits)}, of ${waits.length}`);
    for (const [i, wait] of waits.entries()) expect(wait, `the Shield Shove of the step ${AGAIN[i]![NONE].first}`).toBeGreaterThanOrEqual(COOLDOWN);
  });

  it('and the bed\'s guards find no fault', () => {
    expect([RUN.faultCount, RUN.faults[NONE] ?? '']).toEqual([NONE, '']);
  });
});
