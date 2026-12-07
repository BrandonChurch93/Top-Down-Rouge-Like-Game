// The knight who never moves, `node bots/stand.mjs [--level LA1.1] [--seeds N] [--ways still,circle] [--out FILE]`
// (the lead's order of Dec 6, 2026, 7:54 AM MT: "a standing knight (no input at all) on level 1 of land 1, in
// the four windows, over 20 seeds each: the time to death (least, median, most), the health at 0:10, 0:20,
// 0:30, and the same for a knight who rides one slow circle"). It is a MEASURE of the first minute, not a rider
// of the plan: no row of the plan is read against it, no lever is named and no number of the game moves by it.
//
// The knight is the bare rider on his first ride (bots/riders.ts, riderStart 'none'), in the view the app tells
// (bots/bar-view.ts). He answers a hand, a chest and a prompt as the riders do (bots/policy.ts, decide: a screen
// that is not answered stops the clock, so a knight who answered none would stand for ever). On the field he
// sends nothing (still), or holds the stick at a share of its throw and turns it at an even rate (circle).
// No clock of the machine is read here.
import { cos, sin } from '../src/core/math';
import { STEER_GRID, fieldZoomChoices, fieldZoomStart, firstRideStart } from '../src/sim/contract/index';
import type { DataId, InputBody, LevelId, RunStart } from '../src/sim/contract/index';
import { barViewOf } from './bar-view';
import { GATE_LEVEL, GATE_SEEDS } from './command';
import type { CommandIo, SimApi } from './command';
import { levelsSetup, rideWindows } from './levels-ride';
import type { LevelsSetup, RideWindow, WindowRule } from './levels-ride';
import { MODEL_FILE, readModelSeeds } from './plan';
import { STEP_GUARD } from './play';
import { RIDES_WITH, decide, makeMind } from './policy';
import { riderStart } from './riders';
import { median } from './stats';

/** The two ways of the measure: no input at all, and one slow circle (the lead's order). */
export const STAND_WAYS = ['still', 'circle'] as const;
export type StandWay = (typeof STAND_WAYS)[number];

/** The seconds of the wave clock at which his health is read (the lead's order: "the health at 0:10, 0:20, 0:30"). */
export const READ_AT_S: readonly number[] = [10, 20, 30];

/**
 * PICK (no line of the plan; the lead's order says "one slow circle" and no more): the stick is held at half
 * its throw and its direction goes once round in this many seconds. Two figures of the measure, not of the game:
 * the speed he rides at is the rules' for that tilt (src/sim/rider, speedShareOfTilt).
 */
export const CIRCLE = { tiltShare: 0.5, turnS: 10 } as const;

/**
 * PICK (no line of the plan; a guard of the measure): a ride is watched for this many seconds of the wave
 * clock at most, and a knight who still stands then is counted as standing. The first minutes are what is
 * measured; a figure of the measure, not of the game.
 */
export const WATCH_S = 180;

/** The setting that holds how long the first lesson's caption stands (game-plan/SCREENS-run.md l.907). */
export const CAPTION_SETTING = 'teach_ride_caption_s';

/** The hits of one attack of one body on him, in one ride. */
export interface HitsOf {
  hits: number;
  taken: number;
}

/** One ride of the measure. Seconds are of the wave clock. */
export interface StandRide {
  window: string;
  seed: number;
  way: StandWay;
  /** The start value of the field's view the ride carried. */
  zoom: number;
  /** Whether he fell within the watch. */
  fell: boolean;
  /** The second he fell at; null while he stands. */
  deathS: number | null;
  /** The second of the first hit that took health; null when none did. */
  firstHitS: number | null;
  /** The least time between two hits that took health; null under two hits. */
  leastGapS: number | null;
  /** His health as a share of his maximum at each second of READ_AT_S; 0 once he has fallen. */
  healthAt: number[];
  kills: number;
  runLevel: number;
  /** The item of the first card he took; null when no hand opened or the card was a fallback. */
  firstCard: DataId | null;
  /** The hits that took health, by body and attack (`body: attack`). */
  by: Record<string, HitsOf>;
  /** Whether the place he stands on ever changed. */
  moved: boolean;
  /** The calls of step() the ride took. */
  steps: number;
}

/** The start values of the field's view the measure rides: the data's own, and the widest a ride may carry (the view the plan drew). */
export function standZooms(setup: Pick<LevelsSetup, 'data'>): number[] {
  // A first ride's start carries no value of its own: the reader gives the setting's.
  const own = fieldZoomStart(firstRideStart(setup.data), setup.data);
  const widest = Math.max(...fieldZoomChoices(setup.data));
  return own === widest ? [own] : [own, widest];
}

/** What his device sends on the field before one call of step(): nothing, or the stick on its circle when its place on the grid changes. */
function fieldInput(way: StandWay, tick: number, hz: number, held: { x: number; y: number }): InputBody[] {
  if (way === 'still') return [];
  const a = (2 * Math.PI * tick) / (CIRCLE.turnS * hz);
  // "+ 0": a rounded -0 is given as 0, as the replay file writes it (bots/policy.ts).
  const x = Math.round(cos(a) * CIRCLE.tiltShare * STEER_GRID) + 0;
  const y = Math.round(sin(a) * CIRCLE.tiltShare * STEER_GRID) + 0;
  if (x === held.x && y === held.y) return [];
  held.x = x;
  held.y = y;
  return [{ type: 'steer', x, y }];
}

/**
 * One ride of the measure. The sim is made in the block that goes through the app's door (barViewOf): the view
 * its start holds and the views it is told are the app's own (the guard of the rides made outside the players'
 * way, tests/sim/cards/outside-rides.test.ts, reads the block that makes the sim). The start value of the
 * field's view is one a ride may carry (kit/addenda/032): the rules refuse any other.
 */
export function standRide(setup: LevelsSetup, level: LevelId, window: RideWindow, seed: number, way: StandWay, zoom: number): StandRide {
  const { sim, data } = setup;
  const rule = setup.windowRule;
  const barView = barViewOf(rule.bar, data, level, (kind) => (kind !== undefined ? rule.viewOf(window.name, window.box, data, kind) : window.view));
  const tell = barView.teller();
  const start: RunStart = { ...riderStart('none', { level, view: barView.start, modelWay: false, data }), fieldZoomStart: zoom };
  const run = sim.createSim!(structuredClone(start), seed, window.capRow, sim.buildModules(), { data, buildCommit: setup.buildCommit ?? '' });
  const mind = makeMind({ ...RIDES_WITH, data, seed, score: setup.score, recipes: setup.recipes, modelWay: false, lord: false });
  const state = run.state;
  const hz = data.stepHz;
  const ride: StandRide = { window: window.name, seed, way, zoom, fell: false, deathS: null, firstHitS: null, leastGapS: null, healthAt: [], kills: 0, runLevel: 0, firstCard: null, by: {}, moved: false, steps: 0 };
  const bodies = new Map<number, DataId>();
  for (const e of state.enemies) bodies.set(e.id, e.body);
  const place = { x: state.rider.pos.x, y: state.rider.pos.y };
  const held = { x: 0, y: 0 };
  let picked = false;
  let lastHitTick: number | null = null;
  // The guard of the loop: a screen takes calls of its own beside the wave clock (bots/play.ts, the same multiple).
  const mostSteps = WATCH_S * hz * STEP_GUARD;
  while (state.run.phase === 'live' && state.clock.wave < WATCH_S * hz && ride.steps < mostSteps) {
    const r = state.run;
    const inputs: InputBody[] = r.pause || r.frozen || r.overlay ? decide(state, mind) : fieldInput(way, state.clock.tick, hz, held);
    const told = tell(state);
    if (told) inputs.push(told);
    const events = run.step(inputs).events;
    ride.steps++;
    for (const e of events) {
      if (e.type === 'enemySpawned') bodies.set(e.id, e.body);
      else if (e.type === 'riderHit' && e.taken > 0) {
        const key = `${bodies.get(e.from) ?? String(e.from)}: ${e.attack}`;
        const of = (ride.by[key] ??= { hits: 0, taken: 0 });
        of.hits++;
        of.taken += e.taken;
        if (ride.firstHitS === null) ride.firstHitS = state.clock.wave / hz;
        if (lastHitTick !== null) {
          const gap = (state.clock.tick - lastHitTick) / hz;
          if (ride.leastGapS === null || gap < ride.leastGapS) ride.leastGapS = gap;
        }
        lastHitTick = state.clock.tick;
      } else if (e.type === 'handPicked' && !picked) {
        picked = true;
        ride.firstCard = e.card.item;
      }
    }
    if (state.rider.pos.x !== place.x || state.rider.pos.y !== place.y) ride.moved = true;
    while (ride.healthAt.length < READ_AT_S.length && state.clock.wave >= READ_AT_S[ride.healthAt.length]! * hz) {
      ride.healthAt.push(Math.max(0, state.rider.hp) / state.rider.maxHp);
    }
  }
  ride.fell = state.run.phase !== 'live';
  if (ride.fell) ride.deathS = state.clock.wave / hz;
  // A second he did not live to: he has no health then.
  while (ride.healthAt.length < READ_AT_S.length) ride.healthAt.push(ride.fell ? 0 : Math.max(0, state.rider.hp) / state.rider.maxHp);
  ride.kills = state.stats.kills;
  ride.runLevel = state.xp.level;
  return ride;
}

/** Least, median and most of some figures, as the table shows them; a dash when there is none. */
function spread(values: readonly number[], digits: number): string {
  if (values.length === 0) return '-';
  const fixed = (value: number): string => value.toFixed(digits);
  return `${fixed(Math.min(...values))} / ${fixed(median(values)!)} / ${fixed(Math.max(...values))}`;
}

/** The table of the measure: a line for each start of the view, way and window, in the order ridden. */
export function standTable(rides: readonly StandRide[], level: LevelId, captionS: number): string {
  const lines: string[] = [];
  lines.push(`The knight who never moves, and the knight on one slow circle: ${level}, the bare rider's first ride. Seconds are of the wave clock; least / median / most over the seeds. Health is a share of his maximum, in hundredths. A ride is watched for ${WATCH_S} s. The circle: the stick at ${CIRCLE.tiltShare} of its throw, once round in ${CIRCLE.turnS} s. A measure, not a row of the plan.`);
  lines.push('');
  lines.push(`| Start of the view | Way | Window | Fell | Time to death, s | ${READ_AT_S.map((s) => `Health at ${s} s`).join(' | ')} | First hit, s | First hit before the caption's ${captionS} s (\`${CAPTION_SETTING}\`) |`);
  lines.push(`|---|---|---|---|---|${READ_AT_S.map(() => '---|').join('')}---|---|`);
  const groups = new Map<string, StandRide[]>();
  for (const ride of rides) {
    const key = `${ride.zoom} | ${ride.way} | ${ride.window}`;
    const group = groups.get(key);
    if (group) group.push(ride);
    else groups.set(key, [ride]);
  }
  for (const [key, group] of groups) {
    const deaths = group.flatMap((ride) => (ride.deathS === null ? [] : [ride.deathS]));
    const firsts = group.flatMap((ride) => (ride.firstHitS === null ? [] : [ride.firstHitS]));
    const health = READ_AT_S.map((_, at) => spread(group.map((ride) => ride.healthAt[at]! * 100), 0));
    lines.push(`| ${key} | ${deaths.length} of ${group.length} | ${spread(deaths, 1)} | ${health.join(' | ')} | ${spread(firsts, 1)} | ${firsts.filter((s) => s < captionS).length} of ${group.length} |`);
  }
  return `${lines.join('\n')}\n`;
}

export const STAND_USAGE = 'Usage: node bots/stand.mjs [--level LA1.1] [--seeds N] [--ways still,circle] [--out FILE]';

/** What the command is asked: by default the level and the count of seeds of the riders' gate, and both ways. */
export interface StandArgs {
  level: LevelId;
  seeds: number;
  ways: StandWay[];
  out: string | null;
}

export function parseStandArgs(argv: readonly string[]): StandArgs {
  const args: StandArgs = { level: GATE_LEVEL, seeds: GATE_SEEDS, ways: [...STAND_WAYS], out: null };
  for (let i = 0; i < argv.length; i++) {
    const word = argv[i]!;
    const value = (): string => {
      const v = argv[++i];
      if (v === undefined) throw new Error(`${word} needs a value. ${STAND_USAGE}`);
      return v;
    };
    if (word === '--level') {
      const v = value();
      if (!/^LA\d+\.\d+$/.test(v)) throw new Error(`--level takes a level id such as ${GATE_LEVEL}, not "${v}". ${STAND_USAGE}`);
      args.level = v as LevelId;
    } else if (word === '--seeds') {
      const v = value();
      if (!/^[1-9]\d*$/.test(v)) throw new Error(`--seeds takes a whole number above 0, not "${v}". ${STAND_USAGE}`);
      args.seeds = Number(v);
    } else if (word === '--ways') {
      const ways = value().split(',');
      const strange = ways.filter((way) => !(STAND_WAYS as readonly string[]).includes(way));
      if (strange.length > 0 || ways.length === 0) throw new Error(`--ways takes ${STAND_WAYS.join(' or ')}, or both with a comma, not "${ways.join(',')}". ${STAND_USAGE}`);
      args.ways = STAND_WAYS.filter((way) => ways.includes(way));
    } else if (word === '--out') args.out = value();
    else throw new Error(`"${word}" is no word of the command. ${STAND_USAGE}`);
  }
  return args;
}

/** What the command made: every ride, in the order ridden, and the table of them. */
export interface StandResult {
  rides: StandRide[];
  text: string;
}

/**
 * The command: every start of the view, every window of config/showcase.json, every way asked and the seeds of
 * the riders' gate (the model's first seed on), one ride after another. It writes the table when a file is named.
 */
export function standCommand(args: StandArgs, sim: SimApi, io: CommandIo, buildCommit: string, windowRule: WindowRule): StandResult {
  const setup = levelsSetup(sim, io, 'none', undefined, buildCommit, windowRule);
  const windows = rideWindows(sim, io, setup.data, windowRule);
  const from = readModelSeeds(io.read(MODEL_FILE)).value.from;
  const rides: StandRide[] = [];
  for (const zoom of standZooms(setup)) {
    for (const way of args.ways) {
      for (const window of windows) {
        for (let i = 0; i < args.seeds; i++) rides.push(standRide(setup, args.level, window, from + i, way, zoom));
      }
    }
  }
  const text = standTable(rides, args.level, setup.data.number(CAPTION_SETTING));
  if (args.out !== null) io.write(args.out, text);
  return { rides, text };
}
