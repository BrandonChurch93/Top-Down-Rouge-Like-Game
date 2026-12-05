// The second small table of the riders (the lead's ruling of Dec 4, 2026, 8:56 AM MT, point 10): one ride a
// level for each weapon that lays a status, by a rider who holds that weapon (Mind.holds, bots/policy.ts).
//
// What it is for: the first table (bots/levels-ride.ts) rides every level with the build the model's score
// gives, so a status met a state of a body only where a hand happened to give its weapon. A body stopped by a
// root while it lay under the soil passed the gate that way. Here every such weapon is held from the first
// hand, on levels whose bodies have states of their own, and the table says what was laid on which state,
// which states never showed a status, and whether each ride reached the level's own end.
//
// Nothing here reads the machine; the rides are the first table's (levelRide), from the same seeds.
import { LAID_STATUSES, levelId } from '../src/sim/contract/index';
import type { DataId, LaidStatus, LevelId, SimData } from '../src/sim/contract/index';
import { WINDOW_NAME } from './command';
import type { CommandIo, SimApi } from './command';
import { GONE_BODY, GROUND_POSE, MOVE_ACT, NO_END, OWN_END, bar, clockText, endCell, levelsPlan, placeText, reachedNoEnd, riderWords, whoseOf } from './levels-ride';
import type { LevelRide, LevelsArgs, LevelsOptions, LevelsPlan } from './levels-ride';

export const HELD_TABLE = 'bots/out/held.md';
export const HELD_RECORD = 'out/work/bots/held.json';
/** The word of --holds that stands for every weapon that lays a status. */
export const HOLDS_STATUS = 'status';

/**
 * The statuses whose weapons are held.
 * PICK (the lead's ruling names "8 status weapons" and no list; no line of the plan): the five the enemies'
 * builder named as what a state of a body must be proven against (its mail of Dec 4, 2026, 9:14 AM MT: root,
 * chill, freeze, burn, rot), taken out of the contract's own list; the data gives eight weapons for them.
 * To undo: another filter here, or the weapons by name (--holds greatsword,thunder_bell).
 */
const NOT_HELD: readonly LaidStatus[] = ['bleed', 'shock'];
export const HELD_STATUSES: readonly LaidStatus[] = LAID_STATUSES.filter((status) => !NOT_HELD.includes(status));

/**
 * The statuses of HELD_STATUSES a weapon lays, by the plan's own settings of that weapon: a setting whose name
 * holds the status as a whole word (w_snares_root_s, w_longbow_chill_stacks). The table says beside it what
 * the weapon laid in its rides, so a weapon this names wrongly is seen.
 */
export function statusesOf(weapon: DataId, data: SimData): LaidStatus[] {
  const settings = data.tables.weapons[weapon]?.settings ?? [];
  return HELD_STATUSES.filter((status) => settings.some((name) => name.split('_').includes(status)));
}

/** The weapons that lay a status of HELD_STATUSES, in the data's order. */
export function statusWeapons(data: SimData): DataId[] {
  return Object.keys(data.tables.weapons).filter((weapon) => statusesOf(weapon, data).length > 0);
}

/**
 * The levels of the second table when the words name none.
 * PICK (the lead's ruling: "the levels the enemies' builder names, about 64 rides"; the builder's mail of
 * Dec 4, 2026, 9:14 AM MT names more levels than eight): one level a land, the fifth of the first three
 * lands and the sixth of the others, which between them hold every level the Burrower is in at those
 * numbers (land 2 and 3 level 5, land 4 and 5 level 6) and, by that mail, the Flier, the crow sweep, the
 * Telegraphed Charger, the Splitter, the Summoner, the War Banner and the Plunderer. The table says which
 * states its rides saw, so a state these levels miss is seen. To undo: --levels.
 */
const FIFTH_UNTIL_LAND = 3;
const FIFTH = 5;
export function heldLevels(data: SimData): LevelId[] {
  const out: LevelId[] = [];
  for (const land of data.tables.levels) {
    const want = land.number <= FIFTH_UNTIL_LAND ? FIFTH : FIFTH + 1;
    const found = land.levels.find((l) => l.level === want);
    if (found) out.push(levelId({ land: land.number, level: found.level }));
  }
  return out;
}

/** The weapons the words ask for: every weapon that lays a status, or the weapons named. */
export function weaponsAsked(holds: readonly string[], data: SimData): DataId[] {
  const out: DataId[] = [];
  for (const word of holds) {
    const found = word === HOLDS_STATUS ? statusWeapons(data) : Object.keys(data.tables.weapons).filter((id) => id === word);
    if (found.length === 0) throw new Error(`--holds: "${word}" is no weapon of the data (${Object.keys(data.tables.weapons).join(', ')}) and not the word ${HOLDS_STATUS}`);
    for (const id of found) if (!out.includes(id)) out.push(id);
  }
  return out;
}

export interface HeldPlan extends LevelsPlan {
  weapons: DataId[];
}

/**
 * The rides of the second table: each weapon on each level, in each window, on each seed.
 * PICK (the lead's ruling asks "about 64 rides" and names no window): the wide window alone when the words
 * name none (the riders' own window, bots/command.ts, WINDOW_NAME). To undo: --windows.
 */
export function heldPlan(args: LevelsArgs, sim: SimApi, io: Pick<CommandIo, 'read'>, options: LevelsOptions): HeldPlan {
  if (args.holds === null) throw new Error('The second table rides with --holds');
  const data = sim.buildData();
  const base = levelsPlan({ ...args, levels: args.levels ?? heldLevels(data), windows: args.windows ?? [WINDOW_NAME] }, sim, io, options);
  const weapons = weaponsAsked(args.holds, data);
  const todo: LevelsPlan['todo'] = [];
  for (const weapon of weapons) for (const ride of base.todo) todo.push({ ...ride, holds: weapon });
  return { ...base, todo, weapons };
}

/** Whether a ride held its weapon and reached the level's own end. */
export function heldWell(ride: LevelRide): boolean {
  return ride.end?.route === OWN_END && ride.held !== undefined && ride.held.since !== null;
}

/** Whether a cell of HeldFacts.laid names a state of this table: not a body that was gone, not one on the ground that only moved. */
const isState = (cell: string): boolean => cell !== GONE_BODY && !cell.endsWith(` ${GROUND_POSE} ${MOVE_ACT}`);
const sum = (row: Record<string, number> | undefined): number => Object.values(row ?? {}).reduce((a, n) => a + n, 0);
const sorted = (keys: Iterable<string>): string[] => [...keys].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

/** The states of bodies the rides saw, with the bodies in each and the bodies that showed each status there. */
export interface StateLine {
  /** "burrower under move": the role, the pose, what the attack card does. */
  state: string;
  /** How many bodies were seen in it, over the rides. */
  bodies: number;
  /** The shown status to how many bodies showed it in this state. */
  shown: Record<string, number>;
  /** The laid status to how often the held weapon laid it on a body in this state. */
  laid: Record<string, number>;
  /** The weapons whose rides laid a status on this state. */
  weapons: DataId[];
}

export function stateLines(rides: readonly LevelRide[]): StateLine[] {
  const lines = new Map<string, StateLine>();
  const lineOf = (state: string) => {
    let line = lines.get(state);
    if (!line) lines.set(state, (line = { state, bodies: 0, shown: {}, laid: {}, weapons: [] }));
    return line;
  };
  for (const ride of rides) {
    const held = ride.held;
    if (!held) continue;
    for (const [state, n] of Object.entries(held.states)) lineOf(state).bodies += n;
    for (const [status, row] of Object.entries(held.shown)) for (const [state, n] of Object.entries(row)) lineOf(state).shown[status] = (lineOf(state).shown[status] ?? 0) + n;
    for (const [status, row] of Object.entries(held.laid)) {
      for (const [state, n] of Object.entries(row)) {
        if (!isState(state)) continue;
        const line = lineOf(state);
        line.laid[status] = (line.laid[status] ?? 0) + n;
        if (!line.weapons.includes(held.weapon)) line.weapons.push(held.weapon);
      }
    }
  }
  return sorted(lines.keys()).map((state) => lines.get(state)!);
}

export interface HeldTableInput {
  rides: LevelRide[];
  plan: HeldPlan;
  args: LevelsArgs;
  buildCommit: string;
  rules: string;
}

const counts = (row: Record<string, number>): string => (Object.keys(row).length === 0 ? '-' : sorted(Object.keys(row)).map((key) => `${key} ${row[key]}`).join(', '));

export function printHeld(input: HeldTableInput): string {
  const { rides, plan, args } = input;
  const { data } = plan.setup;
  const out: string[] = [];
  const well = rides.filter(heldWell);
  const noEnd = rides.filter(reachedNoEnd);
  const thrown = rides.filter((r) => r.thrown !== null);
  const other = rides.filter((r) => r.end !== null && r.end.route !== OWN_END);
  const notHeld = rides.filter((r) => r.held === undefined || r.held.since === null);
  const last = plan.seedFrom + args.seeds - 1;
  out.push(`# Dusk Knight, the riders' second table: ${plan.weapons.length} weapons held, ${plan.levels.length} levels`);
  out.push('');
  out.push(`One ride a weapon, level, window and seed (${args.seeds === 1 ? `seed ${plan.seedFrom}` : `seeds ${plan.seedFrom} to ${last}`}), each to its end or to its throw, by ${riderWords(args.rider)}, who holds the weapon: the level lends it, so the first hand offers it, and he takes its card and then the relic of its recipe whenever a hand offers them (bots/policy.ts, Mind.holds). Data ${data.hash}, build ${input.buildCommit || 'not known'}.${input.rules ? ` ${input.rules}` : ''}`);
  out.push('');
  out.push(`Of ${rides.length} rides, ${well.length} hold their weapon and reach the level's own end (${OWN_END}); ${other.length} end another way, ${thrown.length - noEnd.length} throw, ${noEnd.length} reach no end within the guard of the command (${NO_END}), ${notHeld.length} never hold the weapon.`);
  out.push('');
  out.push(`The weapons are those the plan's settings give a status of ${HELD_STATUSES.join(', ')} (bots/held.ts, statusesOf), or the weapons the words name; the levels are ${plan.levels.join(', ')}; the windows ${plan.windows.map((w) => `${w.name}, row ${w.capRow}`).join('; ')}.`);

  out.push('', '## The rides, one line a ride', '');
  out.push(`"Held from" is the wave clock at which the weapon joined the build; "laid" counts the event statusLaid of that weapon by status (the first laying on a body is told, not each stack); "laid on a state" counts those laid on a body that was off the ground or in an act of its attack card on that tick; which states, the next table says.`, '');
  const heads = ['Weapon', 'Its statuses by the plan', 'Level', 'Window', 'Seed', 'The end', 'Ticks', 'Held from', 'Rank and form held last', 'Laid', 'Laid on a state', 'What throws (its file and line), and whose it is'];
  out.push(bar(heads), bar(heads.map(() => '---')));
  for (const ride of rides) {
    const held = ride.held;
    const laid: Record<string, number> = {};
    const onState: Record<string, number> = {};
    for (const [status, row] of Object.entries(held?.laid ?? {})) {
      laid[status] = sum(row);
      const there = Object.entries(row).filter(([state]) => isState(state));
      if (there.length > 0) onState[status] = there.reduce((a, [, n]) => a + n, 0);
    }
    out.push(bar([
      held?.weapon ?? '-', held ? statusesOf(held.weapon, data).join(', ') || 'none' : '-', ride.level, ride.window, ride.seed,
      ride.end?.route === OWN_END ? `the level's own: ${endCell(ride)}` : ride.end ? `another end: ${endCell(ride)}` : endCell(ride),
      ride.ticks, !held || held.since === null ? 'NEVER HELD' : clockText(held.since / data.stepHz), held && held.since !== null ? `${held.rank}, ${held.form}` : '-',
      counts(laid), counts(onState),
      ride.thrown === null ? '-' : `${ride.thrown.message} (${placeText(ride.thrown)}); ${whoseOf(ride.thrown.file)}`,
    ]));
  }

  out.push('', '## The states of the bodies, over every ride', '');
  out.push(`A state is a body's role, its pose (ground, air, under, out) and what its attack card does (move, tell, strike, recover); a body on the ground that only moves is no state of this table. "Bodies" counts the different bodies seen in the state, a ride at a time; "showed a status" counts those of them that showed it there (Enemy.shown), whichever weapon laid it; "laid there" counts the held weapon's layings on a body in that state.`, '');
  const lines = stateLines(rides);
  const stateHeads = ['State', 'Bodies', 'Showed a status', 'Laid there', 'By the rides of'];
  out.push(bar(stateHeads), bar(stateHeads.map(() => '---')));
  for (const line of lines) out.push(bar([line.state, line.bodies, counts(line.shown), counts(line.laid), line.weapons.join(', ') || '-']));
  const never = lines.filter((line) => Object.keys(line.shown).length === 0 && Object.keys(line.laid).length === 0);
  out.push('');
  out.push(`${lines.length} states were seen; ${never.length} of them never showed a status and had none laid${never.length === 0 ? '.' : `: ${never.map((line) => line.state).join('; ')}.`}`);

  out.push('', '## Each weapon, over its rides', '');
  const weaponHeads = ['Weapon', 'Its statuses by the plan', 'Rides', `Reach the level's own end`, 'Hold it', 'Laid', 'Of the plan\'s statuses never laid'];
  out.push(bar(weaponHeads), bar(weaponHeads.map(() => '---')));
  for (const weapon of plan.weapons) {
    const mine = rides.filter((r) => r.held?.weapon === weapon);
    const laid: Record<string, number> = {};
    for (const ride of mine) for (const [status, row] of Object.entries(ride.held?.laid ?? {})) laid[status] = (laid[status] ?? 0) + sum(row);
    const want = statusesOf(weapon, data);
    out.push(bar([
      weapon, want.join(', ') || 'none', mine.length, mine.filter((r) => r.end?.route === OWN_END).length, mine.filter((r) => r.held?.since !== null).length,
      counts(laid), want.filter((status) => laid[status] === undefined).join(', ') || '-',
    ]));
  }
  out.push('');
  return `${out.join('\n')}\n`;
}

export interface HeldResult {
  text: string;
  rides: LevelRide[];
  states: StateLine[];
  /** True when every ride held its weapon and reached the level's own end. */
  pass: boolean;
}

/** The table and the counts of the rides; the table is written where the words ask. */
export function heldResult(plan: HeldPlan, rides: LevelRide[], args: LevelsArgs, io: Pick<CommandIo, 'write'>, options: Pick<LevelsOptions, 'buildCommit' | 'rules'> = {}): HeldResult {
  const text = printHeld({ rides, plan, args, buildCommit: options.buildCommit ?? '', rules: options.rules ?? '' });
  if (args.out !== null) io.write(args.out, text);
  return { text, rides, states: stateLines(rides), pass: rides.length > 0 && rides.every(heldWell) };
}

/**
 * The record of the second table, for the gate (out/work/bots/held.json): `commit`, `tree`, `srcTree` and
 * `dataHash` as the first table's record names them; `table` the file the table was written to, or null;
 * `pass`: every ride held its weapon and reached the level's own end; `ridesCount`; `weapons`, `levels`,
 * `windows`; `notWell`: the rides that did not, each with why; `states`; `rides`: every ride.
 */
export function heldRecordOf(result: HeldResult, plan: HeldPlan, facts: { commit: string; tree: string; srcTree: string; dataHash: string; table: string | null }): string {
  const rides = result.rides.map((r) => ({
    weapon: r.held?.weapon ?? null, level: r.level, window: r.window, capRow: r.capRow, seed: r.seed, end: r.end?.route ?? null, waveS: r.waveS, ticks: r.ticks,
    noEnd: reachedNoEnd(r), thrown: r.thrown, well: heldWell(r), held: r.held ?? null,
  }));
  return `${JSON.stringify({
    commit: facts.commit, tree: facts.tree, srcTree: facts.srcTree, dataHash: facts.dataHash, table: facts.table, pass: result.pass, ridesCount: rides.length,
    weapons: plan.weapons, levels: plan.levels, windows: plan.windows.map((w) => w.name),
    notWell: rides.filter((r) => !r.well).map((r) => ({ weapon: r.weapon, level: r.level, window: r.window, seed: r.seed, why: r.noEnd ? NO_END : r.thrown ? 'throws' : r.end !== OWN_END ? `another end: ${r.end}` : 'never held' })),
    states: result.states, rides,
  }, null, 1)}\n`;
}

