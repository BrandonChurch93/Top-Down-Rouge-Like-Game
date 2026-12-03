// The probe (the lead's mail of Dec 3, 2026, 12:27 AM MT, RIDERS H2; work/PHASE-2-MAP.md, 2.1 and the row H2):
// one ride of every level of the data in every judged window, each to its end or to its throw, and what the
// rides show beside the caps (kit/07-QUALITY-BAR.md, M6) and of the sound cues (M10).
//
// A ride of the probe is a ride of a level the model may have no cell for: it reads no target row and no
// reading of the model, only what every level has (the data's level, the rider's start, the plan's card
// score and recipes). It gives the run's end and its counts.
//
// A throw does not stop the probe: it is kept with its words and the file and line it was thrown at, and
// the next ride is played. No clock of the machine is read here; the command (bots/probe.mjs) reads the wall
// time outside.
import { CAP_ROW_NAMES, levelId, parseLevelId } from '../src/sim/contract/index';
import type { CapRowName, LevelId, RunStart, SimData, SimEvent, ViewSize } from '../src/sim/contract/index';
import { SHOWCASE_FILE, levelFactsOf, weaponIdsByName } from './command';
import type { CommandIo, SimApi } from './command';
import { BUILD_FILE, FEEL_FILE, MODEL_FILE, RIDER_NAMES, SYSTEMS_FILE, S_PER_MIN, readCardScore, readModelSeeds, readRecipes, readTopHudShare } from './plan';
import type { RiderName } from './plan';
import { playRun } from './play';
import type { SimLike } from './play';
import { makeMind } from './policy';
import { riderStart } from './riders';
import { show } from './table';

/** The table the probe writes when no file is named, and the record the gate reads. */
export const PROBE_TABLE = 'bots/out/probe.md';
export const PROBE_RECORD = 'out/work/bots/probe.json';
/** The form of a body an event of the director lands (EnemyForm of the contract). */
export const EVENT_FORM = 'event';
/** The two caps of a row, as the gate names them. */
export const CAP_KINDS = ['ordinary', 'event'] as const;
export type CapKind = (typeof CAP_KINDS)[number];

/**
 * The rider of the probe.
 * PICK (the lead's mail of Dec 3, 2026, 12:27 AM MT, asks "a ride" of a level and names no rider; the
 * mapper's probe of work/PHASE-2-MAP.md 2.1 rode the all-upgrades rider): the all-upgrades rider of
 * game-plan/BALANCE.md, section 1. He lives longest, so his ride reaches the most of a level. To undo: --rider.
 */
export const PROBE_RIDER: RiderName = 'all';

/** A judged window as the probe rides it: its name in config/showcase.json, the cap row it takes, its view. */
export interface ProbeWindow {
  name: string;
  capRow: CapRowName;
  view: ViewSize;
  /** The top HUD strip's share of the height the view was made with. */
  share: number;
}

/**
 * What the probe needs of the window rule (src/ui/), handed in by the command: the top HUD strip's share of a
 * window's height, and the cap row the window takes. Without it every window rides the plan's share for its
 * shape and the probe names no cap row but the one asked for.
 */
export interface WindowRule {
  shareOf(windowName: string, size: { width: number; height: number }): number;
  /** The family the window rule gives the window (src/ui/window-rule.ts, layoutWindow). */
  familyOf(windowName: string, size: { width: number; height: number }): string;
  from: string;
}

/** The window rule's family with no touch. */
export const FAMILY_COMPUTER = 'computer';
/** The window rule's family of the iPad. */
export const FAMILY_IPAD = 'ipad';

/**
 * The cap row a family of the window rule takes (game-plan/BALANCE.md, On-screen caps: "no touch, Computer; a
 * touch window whose shorter side is 600 pt or more, iPad; any other, Phone"; LR515 (i)).
 * PICK (the app's own reading, capRowOfWindow of src/app/core.ts, is a closure the probe cannot call): the same
 * three lines stand here until the app gives the function: computer, computer; ipad, ipad; any other, phone.
 */
export function capRowOfFamily(family: string): CapRowName {
  const row = family === FAMILY_COMPUTER ? 'computer' : family === FAMILY_IPAD ? 'ipad' : 'phone';
  if (!(CAP_ROW_NAMES as readonly string[]).includes(row)) throw new Error(`The contract names no cap row "${row}"`);
  return row;
}

/** The sound cues of one run, heard as its events pass: the ids of the plan's sound list each moment fires. */
export interface CueRun {
  /** The run begins. */
  begin(): readonly string[];
  /** One event of the rules: none, one or many cues. */
  event(event: SimEvent): readonly string[];
}

/**
 * The one seam the probe counts sound cues through (M10); the command hands in the sound owner's counter
 * (src/sound/count.ts, SoundCounter, when the tree holds it; else Phase 1's table, src/sound/cues.ts).
 */
export interface CueMap {
  open(start: RunStart): CueRun;
  /** The cue ids the rules of today can fire, to name the ones no ride reached; absent when the owner gives no list. */
  reachable?: readonly string[];
  /** Every cue id of the sound list (src/data/sound.json, cueOrder), to name a cue fired that the list lacks; absent when not handed in. */
  list?: readonly string[];
  from: string;
}

export interface ProbeArgs {
  /** Null: every level of the data. */
  levels: LevelId[] | null;
  /** Null: every window of config/showcase.json. */
  windows: string[] | null;
  rider: RiderName;
  /** How many seeds a level and window, from the model's first seed. */
  seeds: number;
  /** A file to write the table to, from the repo's root; null for none. */
  out: string | null;
  /** How many commands ride side by side; null for the command's own count. The table is the same for every count. */
  jobs: number | null;
  /** One share of the rides, for a command that rides side by side with others: the rides whose place leaves `index` over `of`. */
  part: { index: number; of: number } | null;
}

/** The words after the command, read. Throws with the usage on a word it does not know. */
export function parseProbeArgs(argv: readonly string[]): ProbeArgs {
  const usage = 'Usage: node bots/probe.mjs [--levels LA1.1,LA1.2 | --land N] [--windows wide,ipad] [--rider none|expected|all] [--seeds N] [--out FILE] [--jobs N]';
  const args: ProbeArgs = { levels: null, windows: null, rider: PROBE_RIDER, seeds: 1, out: null, jobs: null, part: null };
  let land: number | null = null;
  for (let i = 0; i < argv.length; i++) {
    const word = argv[i]!;
    const value = () => {
      const v = argv[++i];
      if (v === undefined) throw new Error(`${word} needs a value. ${usage}`);
      return v;
    };
    if (word === '--levels') {
      args.levels = value().split(',').map((id) => levelId(parseLevelId(id)));
    } else if (word === '--land') {
      land = Number(value());
      if (!Number.isInteger(land) || land < 1) throw new Error(`--land needs a whole number of a land. ${usage}`);
    } else if (word === '--windows') {
      args.windows = value().split(',');
    } else if (word === '--rider') {
      const rider = value();
      if (!(RIDER_NAMES as readonly string[]).includes(rider)) throw new Error(`--rider is one of ${RIDER_NAMES.join(', ')}. ${usage}`);
      args.rider = rider as RiderName;
    } else if (word === '--seeds') {
      args.seeds = Number(value());
      if (!Number.isInteger(args.seeds) || args.seeds < 1) throw new Error(`--seeds needs a whole number, one or more. ${usage}`);
    } else if (word === '--out') {
      args.out = value();
    } else if (word === '--jobs') {
      args.jobs = Number(value());
      if (!Number.isInteger(args.jobs) || args.jobs < 1) throw new Error(`--jobs needs a whole number, one or more. ${usage}`);
    } else if (word === '--part') {
      // The command's own word to the commands it starts: "--part 2/4".
      const m = /^(\d+)\/(\d+)$/.exec(value());
      if (!m || Number(m[1]) >= Number(m[2])) throw new Error(`--part needs a share as "index/count", the index below the count. ${usage}`);
      args.part = { index: Number(m[1]), of: Number(m[2]) };
    } else throw new Error(`"${word}" is no word of the probe. ${usage}`);
  }
  if (land !== null) {
    if (args.levels !== null) throw new Error(`--land and --levels do not go together. ${usage}`);
    args.levels = [`LA${land}.*` as LevelId];
  }
  return args;
}

/** Every level of the data, in the data's order. */
export function everyLevel(data: SimData): LevelId[] {
  return data.tables.levels.flatMap((land) => land.levels.map((l) => levelId({ land: land.number, level: l.level })));
}

/** The levels the words ask for: every level, the levels named, or a land's (the word "LA<n>.*" of --land). */
export function levelsAsked(args: ProbeArgs, data: SimData): LevelId[] {
  const all = everyLevel(data);
  if (args.levels === null) return all;
  const out: LevelId[] = [];
  for (const asked of args.levels) {
    const whole = /^LA(\d+)\.\*$/.exec(asked);
    const found = whole ? all.filter((id) => parseLevelId(id).land === Number(whole[1])) : all.filter((id) => id === asked);
    if (found.length === 0) throw new Error(`The data holds no level ${asked}`);
    out.push(...found);
  }
  return out;
}

/**
 * The judged windows of config/showcase.json as the probe rides them, in the file's order.
 * PICK (kit/07-QUALITY-BAR.md, M6: "the highest count seen in each window beside its cap"; the lead's mail of
 * Dec 3, 2026, 12:27 AM MT asks the rows phone and ipad beside computer and names no window): every entry of
 * `windows` that has a width and a height is ridden, with the cap row the window rule gives it. Without a
 * window rule a window rides the row Computer.
 */
export function probeWindows(sim: Pick<SimApi, 'viewOf'>, io: Pick<CommandIo, 'read'>, data: SimData, rule?: WindowRule): ProbeWindow[] {
  const windows = (JSON.parse(io.read(SHOWCASE_FILE)) as { windows: Record<string, unknown> }).windows;
  const feel = io.read(FEEL_FILE);
  const out: ProbeWindow[] = [];
  for (const [name, entry] of Object.entries(windows)) {
    const size = entry as { width?: unknown; height?: unknown };
    if (typeof size.width !== 'number' || typeof size.height !== 'number') continue;
    const box = { width: size.width, height: size.height };
    const aspect = box.width / box.height;
    const share = rule ? rule.shareOf(name, box) : readTopHudShare(feel, aspect).value;
    out.push({ name, capRow: capRowOfFamily(rule ? rule.familyOf(name, box) : FAMILY_COMPUTER), view: sim.viewOf(aspect, data, share), share });
  }
  return out;
}

/** Where an error was thrown. */
export interface Thrown {
  message: string;
  /** The file from the repo's root and the line of the first frame of the stack that lies in the repo's own code; null when the stack names none. */
  file: string | null;
  line: number | null;
}

/** The folders of the repo's own code a throw is looked for in, in a stack's frames. */
const OWN_CODE = ['src', 'bots', 'tools', 'tests'];

/**
 * The file and line an error was thrown at: the first frame of its stack that lies in the repo's own code
 * (a path that holds /src/, /bots/, /tools/ or /tests/ and ends in a line and a column).
 */
export function thrownAt(error: unknown): Thrown {
  const message = error instanceof Error ? error.message : String(error);
  const stack = error instanceof Error && typeof error.stack === 'string' ? error.stack : '';
  const frame = new RegExp(`(?:^|[/(\\s])((?:${OWN_CODE.join('|')})/[^\\s():?]+)(?:\\?[^\\s():]*)?:(\\d+):\\d+`);
  for (const line of stack.split('\n')) {
    if (line.includes('node_modules')) continue;
    const m = frame.exec(line);
    if (m) return { message, file: m[1]!, line: Number(m[2]) };
  }
  return { message, file: null, line: null };
}

/** The end of a ride that reached one: what the probe keeps of the run measured (bots/play.ts, RunRecord). */
export interface ProbeEnd {
  route: string;
  /** The calls of step(). */
  steps: number;
  kills: number;
  /** The rider's level at the end. */
  runLevel: number;
  /** The fights won, of the level's fights. */
  fightsWon: number;
}

/** One ride of the probe: a level in a window on a seed, to its end or its throw. Plain data: it can ride in a file. */
export interface ProbeRide {
  level: LevelId;
  window: string;
  capRow: CapRowName;
  seed: number;
  /** The run's end; null when the ride threw. */
  end: ProbeEnd | null;
  thrown: Thrown | null;
  /** How often each event of the rules fired, to the end or to the throw. */
  events: Record<string, number>;
  /** How often each sound cue fired, to the end or to the throw. */
  cues: Record<string, number>;
  /** The most bodies alive at the end of any call of step(), to the end or to the throw, and the wave clock, in seconds, it was first seen at. */
  mostAlive: number;
  mostAliveS: number;
  /** The most bodies on screen (within the view, by their radius) at the end of any call of step(). */
  mostOnScreen: number;
  /**
   * The most enemies alive beside each cap: `ordinary` at a step's end with no body of an event alive, `event`
   * at one with such a body alive. Null for a kind the ride never saw.
   * PICK (kit/07-QUALITY-BAR.md, M6, "the count of enemies alive never passes the cap ..., ordinary or event";
   * game-plan/BALANCE.md l.297 names "Cap during an event" and no state tells an event is on): every enemy
   * alive is counted, whoever owns it, and an event is on while a body of the form `event` lives.
   */
  most: Record<CapKind, number | null>;
  /** The wave clock, in seconds, at the end or at the throw. */
  waveS: number;
}

/** What a ride needs that is the same for every ride of a probe. */
export interface ProbeSetup {
  sim: SimApi;
  data: SimData;
  rider: RiderName;
  score: ReturnType<typeof readCardScore>['value'];
  recipes: ReturnType<typeof readRecipes>['value'];
  cues?: CueMap;
  buildCommit?: string;
}

/** The setup of a probe, from the plan's files. */
export function probeSetup(sim: SimApi, io: Pick<CommandIo, 'read'>, rider: RiderName, cues?: CueMap, buildCommit = ''): ProbeSetup {
  const data = sim.buildData();
  const score = readCardScore(io.read(MODEL_FILE)).value;
  const recipes = readRecipes(io.read(SYSTEMS_FILE), io.read(BUILD_FILE), weaponIdsByName(data)).value;
  return { sim, data, rider, score, recipes, ...(cues ? { cues } : {}), buildCommit };
}

/**
 * Ride one level in one window on one seed: the ride of a level with or without a cell of the model. It
 * never throws: what the rules, the rider or the start throw is kept in `thrown`.
 */
export function probeRide(setup: ProbeSetup, level: LevelId, window: ProbeWindow, seed: number): ProbeRide {
  const { sim, data } = setup;
  const ride: ProbeRide = { level, window: window.name, capRow: window.capRow, seed, end: null, thrown: null, events: {}, cues: {}, mostAlive: 0, mostAliveS: 0, mostOnScreen: 0, most: { ordinary: null, event: null }, waveS: 0 };
  let run: SimLike | null = null;
  try {
    if (!sim.createSim) throw new Error('src/sim/index.ts gives no createSim: the loop of the rules (src/sim/loop/) is not on this branch');
    const facts = levelFactsOf(level, data);
    const start = riderStart(setup.rider, { level, view: window.view, modelWay: false, data });
    const made = sim.createSim(structuredClone(start), seed, window.capRow, sim.buildModules(), { data, buildCommit: setup.buildCommit ?? '' });
    run = made;
    const heard = setup.cues?.open(start);
    const count = (cues: readonly string[]) => {
      for (const cue of cues) ride.cues[cue] = (ride.cues[cue] ?? 0) + 1;
    };
    if (heard) count(heard.begin());
    // The probe's own counts are taken as the events pass, so that a ride that throws keeps what it had.
    const counted: SimLike = {
      get state() {
        return made.state;
      },
      step(inputs) {
        const out = made.step(inputs);
        for (const event of out.events) {
          ride.events[event.type] = (ride.events[event.type] ?? 0) + 1;
          if (heard) count(heard.event(event));
        }
        const state = made.state;
        const halfW = state.view.w / 2;
        const halfH = state.view.h / 2;
        let alive = 0;
        let onScreen = 0;
        let kind: CapKind = 'ordinary';
        for (const e of state.enemies) {
          if (e.gone) continue;
          alive++;
          if (e.form === EVENT_FORM) kind = 'event';
          if (Math.abs(e.pos.x - state.view.x) <= halfW + e.radius && Math.abs(e.pos.y - state.view.y) <= halfH + e.radius) onScreen++;
        }
        if (alive > ride.mostAlive) {
          ride.mostAlive = alive;
          ride.mostAliveS = state.clock.wave / data.stepHz;
        }
        if (onScreen > ride.mostOnScreen) ride.mostOnScreen = onScreen;
        if (alive > (ride.most[kind] ?? -1)) ride.most[kind] = alive;
        return out;
      },
      replay: () => made.replay(),
    };
    const mind = makeMind({ data, seed, score: setup.score, recipes: setup.recipes, modelWay: false, lord: facts.lord });
    const record = playRun(counted, mind, { data, aliveAtS: [] });
    ride.end = { route: record.route, steps: record.steps, kills: record.kills, runLevel: record.runLevel, fightsWon: record.bossKillS.filter((s) => s !== null).length };
  } catch (error) {
    ride.thrown = thrownAt(error);
  }
  if (run) ride.waveS = run.state.clock.wave / data.stepHz;
  return ride;
}

/** The files and the line of progress of the probe's command. */
export interface ProbeIo extends Pick<CommandIo, 'read' | 'write'> {
  progress?(done: number, total: number, ride: ProbeRide): void;
}

/** One cap of a row beside the highest count the probe saw under it: the gate's reading of M6. */
export interface CapLine {
  row: CapRowName;
  kind: CapKind;
  /** Null when no ride of the row saw a step of this kind. */
  highest: number | null;
  cap: number;
  /** The level the highest count was seen on, and its window. */
  level: LevelId | null;
  window: string | null;
}

/** The six caps beside what the rides saw: each row of the contract, ordinary and event. */
export function capLines(rides: readonly ProbeRide[], data: SimData): CapLine[] {
  const out: CapLine[] = [];
  for (const row of CAP_ROW_NAMES) {
    const caps = data.capRow(row);
    for (const kind of CAP_KINDS) {
      let top: ProbeRide | null = null;
      for (const r of rides) {
        const n = r.capRow === row ? r.most[kind] : null;
        if (n !== null && (top === null || n > top.most[kind]!)) top = r;
      }
      out.push({ row, kind, highest: top ? top.most[kind] : null, cap: caps[kind], level: top?.level ?? null, window: top?.window ?? null });
    }
  }
  return out;
}

export interface ProbeResult {
  text: string;
  rides: ProbeRide[];
  /** The rides that threw. */
  thrown: number;
  levels: LevelId[];
  /** The levels every ride of which reached an end. */
  levelsEnded: number;
  caps: CapLine[];
}

function bar(cells: (string | number)[]): string {
  return `| ${cells.join(' | ')} |`;
}

/** A wave clock as minutes and seconds. */
function clockText(seconds: number): string {
  const s = Math.round(seconds);
  const m = Math.floor(s / S_PER_MIN);
  return `${m}:${String(s - m * S_PER_MIN).padStart(2, '0')}`;
}

/** A throw's place as words. */
function placeText(t: Thrown): string {
  return t.file === null ? 'the stack names no file of the repo' : `${t.file} l.${t.line}`;
}

/** A ride's end in a cell: the route and the wave clock, or the throw. */
function endCell(ride: ProbeRide): string {
  if (ride.end) return `${ride.end.route} at ${clockText(ride.waveS)}`;
  return `THROWS at ${clockText(ride.waveS)}`;
}

export interface ProbeTableInput {
  rides: readonly ProbeRide[];
  levels: readonly LevelId[];
  windows: readonly ProbeWindow[];
  data: SimData;
  rider: RiderName;
  seedFrom: number;
  seeds: number;
  buildCommit: string;
  /** A line on the rules the probe ran on; '' when not known. */
  rules: string;
  eventTypes: readonly string[];
  cues?: CueMap;
  windowRule?: WindowRule;
}

/** The probe's table, as text with bars. */
export function printProbe(input: ProbeTableInput): string {
  const { rides, levels, windows, data } = input;
  const out: string[] = [];
  const ofLevel = (level: LevelId) => rides.filter((r) => r.level === level);
  const ended = levels.filter((level) => ofLevel(level).length > 0 && ofLevel(level).every((r) => r.end !== null));
  const thrown = rides.filter((r) => r.thrown !== null);
  const last = input.seedFrom + input.seeds - 1;
  out.push(`# Dusk Knight, the probe: ${levels.length} levels, ${windows.length} windows`);
  out.push('');
  out.push(`One ride a level, window and seed by the rider \`${input.rider}\` of game-plan/BALANCE.md, section 1 (${input.seeds === 1 ? `seed ${input.seedFrom}` : `seeds ${input.seedFrom} to ${last}`}), each to its end or to its throw; data ${data.hash}, build ${input.buildCommit || 'not known'}.${input.rules ? ` ${input.rules}` : ''}`);
  out.push('');
  out.push(`${ended.length} of ${levels.length} levels reach an end in every ride; ${levels.length - ended.length} do not. ${rides.length - thrown.length} of ${rides.length} rides reach an end; ${thrown.length} throw.`);
  out.push('');
  out.push(`The windows are those of ${SHOWCASE_FILE}; each rides the cap row ${input.windowRule ? `of the family the window rule gives it (${input.windowRule.from})` : 'Computer (no window rule was handed in)'}: ${windows.map((w) => `${w.name} ${show(w.view.w)} by ${show(w.view.h)} L, row ${w.capRow}`).join('; ')}.`);

  // One line a level.
  out.push('', '## The levels', '');
  const first = windows[0];
  const heads = ['Level', 'Fights', ...windows.map((w) => `End, ${w.name}`), `Kills${first ? `, ${first.name}` : ''}`, 'Rider level', 'Fights won', 'Most alive', 'The throw, its file and line'];
  out.push(bar(heads), bar(heads.map(() => '---')));
  for (const level of levels) {
    const mine = ofLevel(level);
    const facts = data.level(level);
    const of = (w: ProbeWindow) => mine.filter((r) => r.window === w.name);
    const lead = first ? of(first)[0] : undefined;
    const throwOf = mine.find((r) => r.thrown !== null)?.thrown ?? null;
    out.push(bar([
      level, facts.fights.length,
      ...windows.map((w) => of(w).map(endCell).join('; ') || '-'),
      lead?.end ? lead.end.kills : '-',
      lead?.end ? lead.end.runLevel : '-',
      lead?.end ? `${lead.end.fightsWon} of ${facts.fights.length}` : '-',
      Math.max(0, ...mine.map((r) => r.mostAlive)),
      throwOf ? `${throwOf.message} (${placeText(throwOf)})` : '-',
    ]));
  }

  // The throws, gathered by where they were thrown.
  out.push('', '## The throws, by their file and line', '');
  if (thrown.length === 0) out.push('No ride threw.');
  else {
    const groups = new Map<string, { place: string; rides: ProbeRide[] }>();
    for (const r of thrown) {
      const place = placeText(r.thrown!);
      const g = groups.get(place) ?? { place, rides: [] };
      g.rides.push(r);
      groups.set(place, g);
    }
    out.push(bar(['Thrown at', 'Rides', 'Levels', 'Which levels', 'The words of the first']), bar(['---', '---', '---', '---', '---']));
    const sorted = [...groups.values()].sort((a, b) => b.rides.length - a.rides.length || (a.place < b.place ? -1 : a.place > b.place ? 1 : 0));
    for (const g of sorted) {
      const which = [...new Set(g.rides.map((r) => r.level))];
      out.push(bar([g.place, g.rides.length, which.length, which.join(' '), g.rides[0]!.thrown!.message]));
    }
  }

  // M6: the highest count seen in each window beside its cap.
  out.push('', '## The highest count of enemies alive in each window beside its cap (M6)', '');
  const capHeads = ['Window', 'Cap row', 'Cap, ordinary', 'Cap, event', 'Most alive in any ride', 'On level, at', 'Most on screen in any ride', 'Rides', 'Beside the caps'];
  out.push(bar(capHeads), bar(capHeads.map(() => '---')));
  for (const w of windows) {
    const mine = rides.filter((r) => r.window === w.name);
    const top = mine.reduce<ProbeRide | null>((a, r) => (a === null || r.mostAlive > a.mostAlive ? r : a), null);
    const cap = data.capRow(w.capRow);
    const most = top?.mostAlive ?? 0;
    out.push(bar([
      w.name, `${w.capRow} (cap_${w.capRow}, cap_event_${w.capRow})`, cap.ordinary, cap.event, most, top ? `${top.level}, ${clockText(top.mostAliveS)}` : '-',
      Math.max(0, ...mine.map((r) => r.mostOnScreen)), mine.length,
      mine.length === 0 ? '-' : most <= cap.ordinary ? 'within the ordinary cap' : most <= cap.event ? 'over the ordinary cap, within the event cap' : 'OVER the event cap',
    ]));
  }
  out.push('', 'By cap row, each cap beside the highest count under it (ordinary: at a step with no body of an event alive; event: at a step with one alive):', '');
  const lineHeads = ['Cap row', 'Cap', 'Its number', 'Highest count seen', 'On level, window', 'Holds'];
  out.push(bar(lineHeads), bar(lineHeads.map(() => '---')));
  for (const c of capLines(rides, data)) {
    out.push(bar([c.row, c.kind === 'ordinary' ? `cap_${c.row}` : `cap_event_${c.row}`, c.cap, c.highest ?? 'not seen', c.level === null ? '-' : `${c.level}, ${c.window}`, c.highest === null ? 'not measured' : c.highest <= c.cap ? 'yes' : 'NO']));
  }
  out.push('', 'A ride that throws counts to its throw: a level that throws before its densest minute has not shown its highest count.');

  // M10: the sound cues.
  out.push('', '## The sound cues fired (M10)', '');
  if (!input.cues) out.push('No map of the sound cues was handed to the probe: no cue is counted.');
  else {
    const sums = new Map<string, number>();
    for (const r of rides) for (const [cue, n] of Object.entries(r.cues)) sums.set(cue, (sums.get(cue) ?? 0) + n);
    const fired = [...sums.keys()].sort();
    const { reachable, list } = input.cues;
    out.push(`The map: ${input.cues.from}. ${fired.length} cues fired in ${rides.length} rides${reachable ? `, of ${reachable.length} the rules of today can fire` : ''}${list ? `, of ${list.length} in the sound list` : ''}.`, '');
    out.push(bar(['Cue', 'Fired, all rides', 'Rides it fired in']), bar(['---', '---', '---']));
    for (const cue of fired) out.push(bar([cue, sums.get(cue)!, rides.filter((r) => (r.cues[cue] ?? 0) > 0).length]));
    if (reachable) {
      const never = reachable.filter((cue) => !sums.has(cue)).sort();
      out.push('', `Of the cues the rules of today can fire, not reached by any ride (${never.length}): ${never.length === 0 ? 'none' : never.join(' ')}.`);
    }
    if (list) {
      const strangers = fired.filter((cue) => !list.includes(cue));
      out.push('', `Fired and not in the sound list (${strangers.length}): ${strangers.length === 0 ? 'none' : strangers.join(' ')}.`);
    }
  }

  // The events of the rules.
  out.push('', '## The events of the rules fired', '');
  const names = [...input.eventTypes];
  for (const r of rides) for (const name of Object.keys(r.events)) if (!names.includes(name)) names.push(name);
  out.push(bar(['Event', 'Fired, all rides', 'Rides it fired in']), bar(['---', '---', '---']));
  for (const name of names) out.push(bar([name, rides.reduce((a, r) => a + (r.events[name] ?? 0), 0), rides.filter((r) => (r.events[name] ?? 0) > 0).length]));
  return `${out.join('\n')}\n`;
}

/**
 * The record the Phase 2 gate reads (the tools agent's mail of Dec 3, 2026, 12:52 AM MT; tools/GATE-2.md):
 * `levels` holds every level once with its end and its error, `cues` the count of each cue fired across the
 * rides, `caps` the six caps beside the highest count. A level's end is that of its first window; its error
 * is the first throw of any of its rides, with the file and line. `rides` holds every ride, for a reader.
 */
export function probeRecordOf(result: ProbeResult, facts: { commit: string; tree: string; dataHash: string; table: string | null }): string {
  const levels = result.levels.map((level) => {
    const mine = result.rides.filter((r) => r.level === level);
    const threw = mine.find((r) => r.thrown !== null)?.thrown ?? null;
    return {
      level, end: threw ? null : (mine[0]?.end?.route ?? null),
      error: threw ? `${threw.message} (${threw.file === null ? 'no file of the repo in the stack' : `${threw.file}:${threw.line}`})` : null,
      file: threw?.file ?? null, line: threw?.line ?? null,
    };
  });
  const cues: Record<string, number> = {};
  for (const r of result.rides) for (const [cue, n] of Object.entries(r.cues)) cues[cue] = (cues[cue] ?? 0) + n;
  const sorted = Object.fromEntries(Object.keys(cues).sort().map((cue) => [cue, cues[cue]!]));
  const rides = result.rides.map((r) => ({
    level: r.level, window: r.window, capRow: r.capRow, seed: r.seed, end: r.end?.route ?? null, waveS: r.waveS, steps: r.end?.steps ?? null,
    mostAlive: r.mostAlive, mostAliveS: r.mostAliveS, mostOnScreen: r.mostOnScreen, most: r.most, thrown: r.thrown, cues: r.cues, events: r.events,
  }));
  return `${JSON.stringify({ commit: facts.commit, tree: facts.tree, dataHash: facts.dataHash, table: facts.table, levels, cues: sorted, caps: result.caps, levelsEnded: result.levelsEnded, thrown: result.thrown, rides }, null, 1)}\n`;
}

/** What a probe rides, settled before its first ride: the same for every command that rides a share of it. */
export interface ProbePlan {
  setup: ProbeSetup;
  levels: LevelId[];
  windows: ProbeWindow[];
  seedFrom: number;
  /** Every ride, in the table's order: level, then window, then seed. */
  todo: { level: LevelId; window: ProbeWindow; seed: number }[];
}

export interface ProbeOptions {
  buildCommit?: string;
  rules?: string;
  windowRule?: WindowRule;
  cues?: CueMap;
}

/** The plan of a probe from its words. */
export function probePlan(args: ProbeArgs, sim: SimApi, io: Pick<CommandIo, 'read'>, options: ProbeOptions = {}): ProbePlan {
  const setup = probeSetup(sim, io, args.rider, options.cues, options.buildCommit ?? '');
  const { data } = setup;
  const levels = levelsAsked(args, data);
  const every = probeWindows(sim, io, data, options.windowRule);
  const windows = args.windows === null ? every : args.windows.map((name) => {
    const found = every.find((w) => w.name === name);
    if (!found) throw new Error(`${SHOWCASE_FILE} holds no window "${name}": its windows are ${every.map((w) => w.name).join(', ')}`);
    return found;
  });
  const seedFrom = readModelSeeds(io.read(MODEL_FILE)).value.from;
  const todo: ProbePlan['todo'] = [];
  for (const level of levels) for (const window of windows) for (let seed = seedFrom; seed < seedFrom + args.seeds; seed++) todo.push({ level, window, seed });
  return { setup, levels, windows, seedFrom, todo };
}

/** Ride a plan's rides, or the share of them a part names, in the plan's order. It goes on after a throw. */
export function probeRides(plan: ProbePlan, part: ProbeArgs['part'], io: Pick<ProbeIo, 'progress'> = {}): ProbeRide[] {
  const mine = plan.todo.filter((_, i) => part === null || i % part.of === part.index);
  const rides: ProbeRide[] = [];
  for (const { level, window, seed } of mine) {
    const ride = probeRide(plan.setup, level, window, seed);
    rides.push(ride);
    io.progress?.(rides.length, mine.length, ride);
  }
  return rides;
}

/** The rides of the shares put back in the plan's order. Throws when a ride of the plan is missing or there twice. */
export function gatherRides(plan: ProbePlan, shares: readonly (readonly ProbeRide[])[]): ProbeRide[] {
  const all = shares.flat();
  return plan.todo.map(({ level, window, seed }) => {
    const found = all.filter((r) => r.level === level && r.window === window.name && r.seed === seed);
    if (found.length !== 1) throw new Error(`The shares of the probe hold ${found.length} rides of ${level} in ${window.name} on seed ${seed}; one was looked for`);
    return found[0]!;
  });
}

/** The table and the counts of a plan's rides; the table is written where the words ask. */
export function probeResult(plan: ProbePlan, rides: ProbeRide[], args: ProbeArgs, sim: Pick<SimApi, 'EVENT_TYPES'>, io: Pick<CommandIo, 'write'>, options: ProbeOptions = {}): ProbeResult {
  const { levels, windows, seedFrom } = plan;
  const { data } = plan.setup;
  const text = printProbe({
    rides, levels, windows, data, rider: args.rider, seedFrom, seeds: args.seeds, buildCommit: options.buildCommit ?? '', rules: options.rules ?? '', eventTypes: sim.EVENT_TYPES,
    ...(options.cues ? { cues: options.cues } : {}), ...(options.windowRule ? { windowRule: options.windowRule } : {}),
  });
  if (args.out !== null) io.write(args.out, text);
  const levelsEnded = levels.filter((level) => rides.filter((r) => r.level === level).every((r) => r.end !== null)).length;
  return { text, rides, thrown: rides.filter((r) => r.thrown !== null).length, levels, levelsEnded, caps: capLines(rides, data) };
}

/** Ride the probe and print its table. It goes on after a throw. */
export function probeCommand(args: ProbeArgs, sim: SimApi, io: ProbeIo, options: ProbeOptions = {}): ProbeResult {
  const plan = probePlan(args, sim, io, options);
  return probeResult(plan, probeRides(plan, args.part, io), args, sim, io, options);
}
