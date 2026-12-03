// The run save: one ride under way, as text (game-plan/GAME-PLAN-exact-rules.md l.119, H1, and l.121, H2).
// The rules' state is kept whole as the rules gave it at a checkpoint; this file adds nothing to it and
// reads nothing of it but the seed and the data set it was made on. The wrapper beside it carries the
// run's version marker (H9: "Store separate version markers"), so that the state's hash and the committed
// replays do not move.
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
  | { kind: 'ready'; runId: string; why: string; state: State }
  | { kind: 'newer' | 'corrupt' | 'otherData'; why: string };

// PICK (exact-rules l.119, H1: "A saved run stores its unique ID and seed"; the rules' state holds the seed
// and no id, src/sim/contract/types.ts l.761): the save gives the id at the Ride's start, from the count of
// rides this profile has begun and the run's seed. It is unique in a profile, and it is the receipt's key.
export function runIdOf(ride: number, seed: number): string {
  return `r${ride}-s${seed}`;
}

/** The run's record body. The state is written as it stands (the rules' own order of keys). */
export function runBody(runId: string, why: string, state: State, rules: SaveRules): string {
  return JSON.stringify({ run_schema_version: rules.runVersion, run_id: runId, data: state.meta.dataHash, why, state });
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
  return { kind: 'ready', runId: o['run_id'], why: o['why'], state: state as unknown as State };
}
