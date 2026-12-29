// The run save: one ride under way, as text (game-plan/GAME-PLAN-exact-rules.md l.119, H1, and l.121, H2).
// The rules' state is kept whole as the rules gave it at a checkpoint; this file adds nothing to it and
// reads nothing of it but the seed and the data set it was made on. The wrapper beside it carries the
// run's version marker (H9: "Store separate version markers"), so that the state's hash and the committed
// replays do not move.
//
// THE PAGE'S COUNT OF THE RIDE (OWED O354; l.99, G4: "Enemy types recorded in the Bestiary add one slain count
// per true kill"; l.125, H4). The rules' state holds no kill by body (src/sim/contract/types.ts, `Stats`), and
// the contract is frozen; what the page counted of the ride beside the state (`RideTallies`) rides in the
// wrapper under `tallies`, so a ride taken up again settles with the kills of before. PICK (H9 l.135, and no
// line names this key): the key is written only where something is counted and a record without it reads as a
// ride with no count, so the records of before this key read whole and `run_schema_version` does not move (it
// is the plan's number, GAME-PLAN-settings.md l.333). To undo: a version of the run and a migrator that adds
// the key.
//
// EVERY TRUE KILL OF THE RIDE (OWED O2722; l.99, G4: "Count rider kills committed through the terminal tick for
// the run and lifetime tallies"; the achievements' table, Slayer of Hosts: "Lifetime true rider kills under
// G4"). The kills by body are those of the Bestiary's bodies alone, and the rules' own count (`stats.kills`)
// holds the boss helpers' deaths (G4: "raw run kills, not lifetime kills"); so the page's count of every true
// kill rides beside the kills by body, as `kills`. PICK, as above: written only where it is one or more, and a
// record without it (one of before this key) reads without one: who settles it takes the kills by body for it.
//
// THE FORMS MADE IN THE RIDE (OWED O2722; the achievements' table, Forge Master: "Count different base weapon
// IDs evolved through committed chest collections"; Bound in Union: "Count different fusion IDs made through
// committed chest collections"; game-plan/GAME-PLAN-catalogue.md l.156: "Evidence from committed chest or stage
// events survives a lost or ended run"). The rules tell each as an event and keep no list of them in the
// state, so the page's lists ride here too, as `evolved` and `fused`: each a list of different names, written
// only where it holds one, and a record without it reads without one.
import { DATA_SET_HASH } from '../../data/index';
import type { State } from '../../sim/contract/index';
import { versionOf } from './account';
import { isObject, parseJson } from './json';
import type { Json } from './json';
import type { SaveRules } from './numbers';

/**
 * What the store holds of a ride:
 * `none` nothing to take up. `ready` a ride of this build and this data, to hand to the rules' resumeSim.
 * `newer` a version above this build's: refused, kept, the account untouched (GAME-PLAN-settings.md l.339).
 * `corrupt` no version, one that cannot be, or a record that does not read whole. `otherData` a ride made on
 * another data set, which the rules do not take up. The last three keep the old data intact and disable
 * Resume until the player discards the ride on purpose (exact-rules l.135, H9).
 */
export type RunRead =
  | { kind: 'none' }
  | { kind: 'ready'; runId: string; why: string; state: State; tallies: RideTallies; revealedLoan?: true; resultIds?: string[] }
  | { kind: 'newer' | 'corrupt' | 'otherData'; why: string };

export { rideOf, runIdOf } from './run-id';

/**
 * What the page counted of a ride beside the rules' state. `slain`: the true kills, by the body killed (the
 * ids the Bestiary names), each a whole count of one or more; a body not killed has no key. `kills`: every
 * true kill of the ride, of whatever body, a whole count of one or more; left out where there is none, and
 * in a record of before the key. `evolved`, `fused`: the weapons evolved (each by its base weapon's id) and
 * the fusions made in the ride, each once, in the order told; left out where there is none.
 */
export interface RideTallies { slain: Record<string, number>; escaped?: Record<string, number>; kills?: number; evolved?: string[]; fused?: string[] }

/** The lists of a ride's count (the head of this file). */
const LISTS = ['evolved', 'fused'] as const;

/** A ride's count with nothing in it. */
export const noTallies = (): RideTallies => ({ slain: {} });

/** The count as its own copy, or null where it is no table of whole counts of one or more. */
function talliesOf(value: Json | undefined): RideTallies | null {
  if (value === undefined) return noTallies();
  if (!isObject(value)) return null;
  const told = noTallies();
  for (const key of ['slain', 'escaped'] as const) {
    const counts = value[key];
    if (key === 'escaped' && counts === undefined) continue;
    if (!isObject(counts)) return null;
    const read: Record<string, number> = {};
    for (const [body, count] of Object.entries(counts)) {
      if (typeof count !== 'number' || !Number.isInteger(count) || count <= 0) return null;
      read[body] = count;
    }
    told[key] = read;
  }
  const kills = value['kills'];
  if (kills !== undefined) {
    if (typeof kills !== 'number' || !Number.isInteger(kills) || kills <= 0) return null;
    told.kills = kills;
  }
  for (const key of LISTS) {
    const ids = value[key];
    if (ids === undefined) continue;
    if (!Array.isArray(ids) || ids.length === 0 || new Set(ids).size !== ids.length) return null;
    const names: string[] = [];
    for (const id of ids) {
      if (typeof id !== 'string' || id.length === 0) return null;
      names.push(id);
    }
    told[key] = names;
  }
  return told;
}

/** The run's record body. The state is written as it stands (the rules' own order of keys). */
export function runBody(runId: string, why: string, state: State, rules: SaveRules, tallies?: RideTallies, revealedLoan = false, resultIds?: string[]): string {
  const kills = tallies?.kills !== undefined && tallies.kills > 0 ? { kills: tallies.kills } : {};
  const lists: { evolved?: string[]; fused?: string[] } = {};
  for (const key of LISTS) { const ids = tallies?.[key]; if (ids !== undefined && ids.length > 0) lists[key] = ids; }
  const escaped = tallies?.escaped && Object.keys(tallies.escaped).length ? { escaped: tallies.escaped } : undefined;
  const counted = tallies !== undefined && (escaped !== undefined || Object.keys(tallies.slain).length > 0 || Object.keys(kills).length > 0 || Object.keys(lists).length > 0);
  return JSON.stringify({ run_schema_version: rules.runVersion, run_id: runId, data: state.meta.dataHash, why, ...(counted ? { tallies: { slain: tallies.slain, ...escaped, ...kills, ...lists } } : {}), ...(revealedLoan ? { revealedLoan } : {}), ...(resultIds?.length ? { resultIds } : {}), state });
}

/** The id a record body names, when it can be read at all. */
export function runIdIn(body: string): string | null {
  const object = parseJson(body);
  return isObject(object) && typeof object['run_id'] === 'string' ? object['run_id'] : null;
}

/** A record body read as a ride of this build. */
export function readRun(body: string, rules: SaveRules): RunRead {
  let object = parseJson(body);
  const marker = versionOf(object, 'run_schema_version', rules.runVersion);
  // PICK (exact-rules l.135, H9, "keep the old data intact, disable Resume for that run, and offer an
  // explanation and a deliberate discard", beside GAME-PLAN-settings.md l.339, "clear/refuse it safely"):
  // a ride that cannot be read is refused and kept; only the player's discard removes it.
  if ('reason' in marker) return { kind: marker.reason === 'newer' ? 'newer' : 'corrupt', why: marker.why };
  for (let v = marker.version; v < rules.runVersion; v++) {
    const migrate = rules.runMigrators[v];
    if (migrate === undefined) return { kind: 'corrupt', why: `run_schema_version ${marker.version} is not one this build reads` };
    object = migrate(object as { [key: string]: Json });
    if (!isObject(object) || object['run_schema_version'] !== v + 1) return { kind: 'corrupt', why: `the ride of version ${v} did not become one of version ${v + 1}` };
  }
  const o = object as { [key: string]: Json };
  const state = o['state'];
  if (typeof o['run_id'] !== 'string' || typeof o['why'] !== 'string' || !isObject(state) || !isObject(state['meta'])) return { kind: 'corrupt', why: 'the ride lacks its id or its state' };
  if (o['data'] !== DATA_SET_HASH || state['meta']['dataHash'] !== DATA_SET_HASH) return { kind: 'otherData', why: `the ride was made on the data set ${String(o['data'])}; the data set here is ${DATA_SET_HASH}` };
  const tallies = talliesOf(o['tallies']);
  if (tallies === null) return { kind: 'corrupt', why: 'the ride\'s count of its kills is no table of whole counts' };
  const ids = o['resultIds'];
  const resultIds = Array.isArray(ids) ? ids.filter((id): id is string => typeof id === 'string') : [];
  return { kind: 'ready', runId: o['run_id'], why: o['why'], state: state as unknown as State, tallies, ...(o['revealedLoan'] === true ? { revealedLoan: true } : {}), ...(resultIds.length ? { resultIds } : {}) };
}
