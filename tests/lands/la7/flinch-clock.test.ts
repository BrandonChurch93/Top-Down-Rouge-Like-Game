// The sound keeps the picture's clock of a flinch, on the real loop, for Land 7's own bodies (the map's row
// O3310).
//
// HIS RULING (the lead's mail cm242 of Dec 12, 2026, 6:48 PM MT): "THE SOUND KEEPS THE PICTURES CLOCK. A row
// whose own words name the flinch starts its voice only on the hit that begins a flinch anew; a hit inside a
// flinch in course starts none; the three shared rows keep the hit."
// THE PLAN: game-plan/sound/cues.tsv l.927, l.928 (the Briar Boggart, the Spore Duchess: "a flinch of this body
// (0.18 s), over the shared flinch sound; not on every flinch"); game-plan/SOUND.md l.152;
// game-plan/ENEMIES-bosses.md l.228 (`boss_flinch_s`).
//
// WHY THIS FILE: ../../sound/flinch-clock.test.ts holds the rule on made events, blows laid by the test's hand.
// This file holds it where a player meets it: the bed's rider and his weapons on the loop's own clock, the
// scene's own keeper of a flinch (src/scenes/level/bodies.ts, BodyMoments) told of every blow of the ride as
// the scene tells it (../../sound/flinch-picture.ts), and the app's road of the sound beside it (a session
// whose moves an engine hears: src/app/sound-door.ts).
//
// WHAT IS HELD, for every fight of the land whose card has a row of the sound its Flinch pose names, both forms,
// both seeds of the bed:
//   (A) THE ROWS: the land has such fights, each row one that names the flinch in its own words of when it
//       plays; no such row of the land goes unridden; the land's other rows that name the flinch are said.
//   (B) NOT IDLE: in every ride blows begin a flinch of the body more than once, and blows fall inside a
//       flinch in course: the clock has work.
//   (C) THE CLOCK: under the clock alone a voice of the row starts on exactly the blows where the picture
//       begins a flinch of that body anew.
//   (D) THE COUNT IS NOT MOVED (the cure's PICK 105): the row is told and counted on every blow of its body.
//   (E) THE PLAN'S BUDGET: under the plan's whole budget the first blow starts a voice and no voice of the row
//       starts on a blow inside a flinch in course.
//
// PICKS of this file, each the reading easiest to undo:
//   PICK 1 (the clock): the audio context's time is the loop's, a tick's part of a second.
//   PICK 2 (the ride): the bed's rider and his weapons, the fight's body kept alive by the test's hands, to the
//       end of the card's second opening: a count of the test bed (as ./flinch-gap.test.ts rides).
//   PICK 3 (the budget of (C)): the clock alone, taken out of the plan's own budget by its name, so that the
//       gap of l.152 and the window of one play do not stand between a blow and its voice; (E) rides the whole.
//
// NOT HELD, each said: the Gloaming Queen's row of effort and flinch: the bed's rider lands no hit on her in
// such a ride (MEASURED for ./flinch-gap.test.ts), so the loop gives it no work. The coffer's lid of the Hob
// Horse-Thief, whose words name its "Flinch key 3": MEASURED Dec 12, 2026 on the head 7914907e, the bed's first
// seed, its three fights of the land ridden as here: the row was told 0 times, no opening of the card ended, and
// each ride ran to the level's end or the bed's cap of steps. The made events hold both rows
// (../../sound/flinch-clock.test.ts rides every row that names the flinch).
//
// No number of the game is typed here: each is asked of the data by its name.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { soundCues } from '../../../src/data/index';
import { levelId, ticksOf } from '../../../src/sim/contract/index';
import type { LevelId, SimEvent } from '../../../src/sim/contract/index';
import { CUE_IDS, SoundEngine, SoundSession, planBudget, planLevels } from '../../../src/sound/index';
import type { ContextLike, GainLike, SoundBudget, SourceLike } from '../../../src/sound/index';
import { BED_SEEDS, data, start } from '../../sim/integration/bed';
import { pictureClock } from '../../sound/flinch-picture';
import { begin, hands } from './elite-ride';
import { LA7_LOOP_MS } from './limits';
import { land } from './ride';

vi.setConfig({ testTimeout: LA7_LOOP_MS, hookTimeout: LA7_LOOP_MS });

/** The word of a flinch in a row's own words of when it plays (the list's column `plays_when`). */
const FLINCH_WORD = 'flinch';
/** The words of a row a card's Flinch pose names (game-plan/sound/cues.tsv). */
const POSE_ROW = 'flinch, the sound its Flinch pose names';
/** The name of the clock in the budget (src/sound/budget.ts). */
const CLOCK = 'flinchClock';
/** PICK 2: the openings of its card a ride rides to the end of: a count of the test bed, any number over one. */
const OPENINGS = 2;
/** One second, to ask the loop for its ticks: a unit. */
const ONE_S = 1;
const TICKS_A_S = ticksOf(ONE_S);
/** PICK 1: the context's time at a tick of the loop. */
const sAt = (tick: number): number => tick / TICKS_A_S;

type Rows = Record<string, Record<string, string | number | null>>;
const nameOf = (cue: string): string => String((soundCues as Rows)[cue]?.['name'] ?? '');
const whenOf = (cue: string): string => String((soundCues as Rows)[cue]?.['plays_when'] ?? '');

/** True for a row whose own words of when it plays name the flinch. */
const namesFlinch = (cue: string): boolean => whenOf(cue).toLowerCase().includes(FLINCH_WORD);
/** The rows of the land's own bodies that name the flinch: told by their words, and by the land in their name. */
const OF_LAND = CUE_IDS.filter((cue) => namesFlinch(cue) && nameOf(cue).includes(`(LA${land.number})`));
/** Those of them a card's Flinch pose names: the rows this file rides. */
const POSED = OF_LAND.filter((cue) => nameOf(cue).includes(POSE_ROW));

/** PICK 3: the plan's budget with every thing but the clock left out. */
const clockAlone = (): SoundBudget => Object.fromEntries(Object.entries(planBudget()).filter(([name]) => name === CLOCK)) as unknown as SoundBudget;

/** A fight of the land whose card has a row of the sound its Flinch pose names. */
interface Where {
  level: LevelId;
  fight: number;
  atS: number;
  card: string;
  strong: boolean;
  cues: string[];
}
const FIGHTS: Where[] = land.levels.flatMap((row) => {
  const level = levelId({ land: land.number, level: row.level });
  return data.level(level).fights.flatMap((f, fight) => {
    const cues = POSED.filter((cue) => nameOf(cue) === `${f.card} (LA${land.number}): ${POSE_ROW} (added row)`);
    return cues.length > 0 ? [{ level, fight, atS: f.atS, card: f.card, strong: (f.row as { strongerForm?: boolean }).strongerForm === true, cues }] : [];
  });
});

interface LoopSource extends SourceLike { started: number }

/** A stand-in for the browser's audio context, its time set by the ride; it keeps every voice made. */
class LoopContext implements ContextLike {
  state = 'running';
  currentTime: number | undefined = sAt(0);
  readonly destination = { name: 'destination' };
  readonly sources: LoopSource[] = [];
  resume(): Promise<void> {
    return Promise.resolve();
  }
  createGain(): GainLike {
    return { gain: { value: 1 }, connect(to) { return to; } };
  }
  createBufferSource(): LoopSource {
    const source: LoopSource = { buffer: null, loop: false, started: 0, connect(to) { return to; }, start() { this.started++; }, stop() { /* never heard */ } };
    this.sources.push(source);
    return source;
  }
}

/** An engine under a budget, with a buffer for one row alone, so that no other voice is made or counted. */
function engineOf(budget: SoundBudget, cue: string) {
  const context = new LoopContext();
  const sound = new SoundEngine(() => context, planLevels(), budget);
  sound.tap();
  sound.hold(cue, { cue });
  /** Hears the moves of one event at a tick; true where a voice started by them. */
  const hear = (moves: Parameters<SoundEngine['hear']>[0], tick: number): boolean => {
    context.currentTime = sAt(tick);
    const before = context.sources.length;
    sound.hear(moves);
    return context.sources.slice(before).some((source) => source.started > 0);
  };
  return { hear };
}

interface Ride {
  w: Where;
  seed: number;
  cue: string;
  /**
   * Every blow that told the row, in the loop's order: its tick, the picture's word of it (true where it began
   * a flinch of its body anew), and whether a voice started under the clock alone and under the plan's budget.
   */
  blows: { tick: number; began: boolean; alone: boolean; plan: boolean }[];
  /** The events that told the row and were no blow to the picture. */
  noBlow: number;
  /** How often the session counted the row. */
  counted: number;
  /** The openings of the card that ended in the ride. */
  openings: number;
}

function ride(w: Where, seed: number, cue: string): Ride {
  const { sim, bed, cap } = begin({ level: w.level, atS: w.atS }, seed);
  const state = sim.state;
  const session = new SoundSession();
  const alone = engineOf(clockAlone(), cue);
  const plan = engineOf(planBudget(), cue);
  const picture = pictureClock();
  const first = session.runBegins({ ...start, level: w.level, firstRun: false });
  alone.hear(first, state.clock.tick);
  plan.hear(first, state.clock.tick);
  const out: Ride = { w, seed, cue, blows: [], noBlow: 0, counted: 0, openings: 0 };
  let id = -1;
  for (let steps = 0; state.run.end === null && steps < cap && out.openings < OPENINGS; steps += 1) {
    hands(state, id);
    const events: readonly SimEvent[] = sim.step(bed.inputs(state)).events;
    const tick = state.clock.tick;
    const b = state.boss;
    if (id < 0 && b !== null && b.fight === w.fight && b.stage === 'fight') id = b.enemyId;
    for (const e of events) {
      // The picture is told of every blow of the ride, on every body, as the scene tells it.
      const began = picture(e);
      const moves = session.event(e);
      const a = alone.hear(moves, tick);
      const p = plan.hear(moves, tick);
      if (moves.fire.includes(cue)) {
        if (began === null) out.noBlow += 1;
        else out.blows.push({ tick, began, alone: a, plan: p });
      }
      if (e.type === 'bossOpen' && e.fight === w.fight && !e.open) out.openings += 1;
    }
  }
  out.counted = session.counts()[cue] ?? 0;
  return out;
}

const said = (r: Ride): string => `${r.w.card}${r.w.strong ? ', the stronger form' : ''}, ${r.w.level}, seed ${r.seed}, ${r.cue}`;

describe('the sound keeps the picture\'s clock of a flinch on the real loop, Land 7 (the lead\'s cm242, O3310)', () => {
  let rides: Ride[] = [];
  beforeAll(() => {
    rides = FIGHTS.flatMap((w) => w.cues.flatMap((cue) => BED_SEEDS.map((seed) => ride(w, seed, cue))));
  });

  it('(A) the land has fights whose card has a row of the sound its Flinch pose names, both forms; each such row names the flinch and none goes unridden', () => {
    expect(FIGHTS.length).toBeGreaterThan(0);
    expect(FIGHTS.filter((w) => w.strong).length).toBeGreaterThan(0);
    expect(FIGHTS.filter((w) => !w.strong).length).toBeGreaterThan(0);
    expect(POSED.length).toBeGreaterThan(0);
    // Every row of the land a Flinch pose names is one that names the flinch in its own words: none is lost by the reading.
    expect(CUE_IDS.filter((cue) => nameOf(cue).includes(POSE_ROW) && nameOf(cue).includes(`(LA${land.number})`) && !namesFlinch(cue))).toEqual([]);
    expect([...new Set(FIGHTS.flatMap((w) => w.cues))].sort()).toEqual([...POSED].sort());
    console.log(`la7 flinch clock: ${FIGHTS.map((w) => `${w.card}${w.strong ? ' (stronger)' : ''} ${w.level} ${w.cues.join(' ')}`).join('; ')}; rows of the land that name the flinch and are not ridden here: ${OF_LAND.filter((cue) => !POSED.includes(cue)).join(', ')}`);
  });

  it('(B) not idle: every ride rides its card\'s openings; blows begin a flinch more than once, and blows fall inside a flinch in course', () => {
    expect(rides.length).toBe(FIGHTS.reduce((sum, w) => sum + w.cues.length, 0) * BED_SEEDS.length);
    const faults: string[] = [];
    for (const r of rides) {
      if (r.openings < OPENINGS) faults.push(`${said(r)}: ${r.openings} openings ended, not ${OPENINGS}`);
      if (r.blows.filter((b) => b.began).length < OPENINGS) faults.push(`${said(r)}: ${r.blows.filter((b) => b.began).length} flinches begun`);
      if (!r.blows.some((b) => !b.began)) faults.push(`${said(r)}: no blow inside a flinch in course`);
    }
    expect(faults).toEqual([]);
    console.log(`la7 flinch clock: ${rides.map((r) => `${said(r)}: ${r.blows.length} blows, ${r.blows.filter((b) => b.began).length} flinches begun, ${r.blows.filter((b) => b.alone).length} voices by the clock alone, ${r.blows.filter((b) => b.plan).length} under the plan's budget`).join('; ')}`);
  });

  it('(C) under the clock alone a voice of the row starts on exactly the blows where the picture begins a flinch anew', () => {
    const faults: string[] = [];
    for (const r of rides) {
      const inside = r.blows.filter((b) => b.alone && !b.began).length;
      const lost = r.blows.filter((b) => !b.alone && b.began).length;
      if (inside > 0) faults.push(`${said(r)}: ${inside} voices on blows inside a flinch in course, of ${r.blows.length} blows`);
      if (lost > 0) faults.push(`${said(r)}: ${lost} flinches begun with no voice`);
    }
    expect(faults).toEqual([]);
  });

  it('(D) the count is not moved: the row is told and counted on every blow of its body, and by nothing that is no blow', () => {
    const faults: string[] = [];
    for (const r of rides) {
      if (r.noBlow > 0) faults.push(`${said(r)}: told ${r.noBlow} times by what is no blow to the picture`);
      if (r.counted !== r.blows.length) faults.push(`${said(r)}: counted ${r.counted} times in ${r.blows.length} blows`);
    }
    expect(faults).toEqual([]);
  });

  it('(E) under the plan\'s whole budget the first blow starts a voice, and no voice of the row starts on a blow inside a flinch in course', () => {
    const faults: string[] = [];
    for (const r of rides) {
      if (r.blows[0]?.plan !== true) faults.push(`${said(r)}: the first blow started no voice`);
      const inside = r.blows.filter((b) => b.plan && !b.began).length;
      if (inside > 0) faults.push(`${said(r)}: ${inside} voices on blows inside a flinch in course`);
    }
    expect(faults).toEqual([]);
  });
});
