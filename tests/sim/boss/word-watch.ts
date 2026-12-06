// The watch of a barrier's word in a play on the real loop, and the stored rides it is asked of (T49,
// Barrier.what: a role says WHAT the solid it raises is; the seat's two makers are the Skylord's fallen block
// and the Runner's wall). No test of its own: the files that hold a maker's word ask it
// (runner-wall-what.test.ts; skylord-block-what.test.ts carries its own copy of the same watch, written in
// T52's cure on a head that was handed in, and takes this one when that head has landed).
//
// What is held of a play, step for step (the state as it stands after a step and the events the step told):
//   THERE: each solid the role's bag holds by its number has a barrier of that number in the field;
//   RIGHT: a barrier of such a number carries the role's word and no other barrier carries it; an end told
//          of such a number carries the word and no other end does.
// A role's word may be asked for by a signature in another's place (the Runner's seam, `what`): the watch is
// asked with the one word the play is to carry.
//
// The stored rides (replays/, judged/). The lead's ruling of Dec 6, 2026, 9:08 AM and 9:25 AM MT: a clause
// that forbade a stored ride to start in a level with the maker's fight was the proof of one round (T49,
// that the word moved no ride stored before it) and is turned: "a ride made after it may start in such a
// level and then carries the word, and the clause must hold THAT (the word is there and right) and not forbid
// the ride". So a ride that starts in such a level is played anew from its file under the watch.
// PICK (the lead's mail of Dec 4, 2026, 11:58 AM MT: "ON THE HEAD the nine stored rides are of the main
// before it; the capture's builder makes them anew"; no line of the plan names a test for such a tree;
// src/sim/loop/replay.ts, refuseReplay; taken by the lead on Dec 6, 2026, 9:24 AM MT, as
// tests/sim/integration/stored-rides.test.ts holds it): a stored ride made on another data set is no proof of
// anything on this tree, and the loop refuses it by name. Its test is SKIPPED, by name in the run's count,
// never passed in silence; it runs the moment the ride is made anew. To undo: take the skipIf away where
// `ofThisDataSet` is asked.
// Whether a play meets its file's checkpoints and end is the replay tool's to hold (`node tools/replay.mjs`)
// and stored-rides.test.ts's; it is not asked again here.
// No number of the game is typed here.
import fs from 'node:fs';
import path from 'node:path';
import { ReplayDataSetError } from '../../../src/sim/contract/index';
import type { Barrier, BarrierWhat, BossFight, ReplayFile, SimEvent, State } from '../../../src/sim/contract/index';
import { buildModules, createSim, refuseReplay } from '../../../src/sim/index';
import type { RoleName } from '../../../src/sim/boss/role';
import { data, inputsByTick } from '../integration/bed';

/**
 * The time limit of a test that rides the real loop with every real module, in the machine's milliseconds
 * (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: at least 240,000 for such a test). No number of the game.
 */
export const REAL_RIDE_MS = 240_000;

/** The faults a play keeps by name: a count of the test, no number of the game. */
const KEPT = 8;

/** What the watch saw in a play. */
export interface Seen {
  /** The numbers of the solids the role's bag held, on any tick so far. */
  solids: Set<number>;
  /** Those of them that lay in the field as a barrier. */
  lain: Set<number>;
  /** The ends told of such barriers. */
  ended: number;
  /** The steps after which the role's fight stood with its bag. */
  fought: number;
  /** What was not as the watch says, each with its tick: the first few. */
  faults: string[];
}
export const newSeen = (): Seen => ({ solids: new Set(), lain: new Set(), ended: 0, fought: 0, faults: [] });

/** A maker of a word: the key of its role's bag in the fight's own, and the solids' numbers that bag holds. */
export interface Maker {
  word: BarrierWhat;
  key: string;
  solids(fight: BossFight): (number | undefined)[];
}

/** One step of a play, read after it. */
export function watch(maker: Maker, state: State, told: readonly SimEvent[], seen: Seen): void {
  const at = state.clock.tick;
  const fault = (words: string) => { if (seen.faults.length < KEPT) seen.faults.push(`tick ${at}: ${words}`); };
  const fight = state.boss;
  const field: Barrier[] = state.field.barriers ?? [];
  if (fight !== null && fight.own[maker.key] !== undefined) {
    seen.fought += 1;
    for (const id of maker.solids(fight)) {
      if (id === undefined) continue;
      seen.solids.add(id);
      if (!field.some((b) => b.id === id)) fault(`the role's bag holds the solid ${id} and the field holds no such barrier`);
    }
  }
  for (const b of field) {
    if (seen.solids.has(b.id)) {
      seen.lain.add(b.id);
      if (b.what !== maker.word) fault(`the role's barrier ${b.id} carries ${String(b.what)}`);
    } else if (b.what === maker.word) fault(`the barrier ${b.id}, none of the role's, carries the word`);
  }
  for (const e of told) {
    if (e.type !== 'barrierEnded') continue;
    if (seen.solids.has(e.id)) {
      seen.ended += 1;
      if (e.what !== maker.word) fault(`the end of the role's barrier ${e.id} is told with ${String(e.what)}`);
    } else if (e.what === maker.word) fault(`the end of the barrier ${e.id}, none of the role's, is told with the word`);
  }
}

/** A ride and the name it is spoken of by. */
export interface Stored { name: string; file: ReplayFile }

const ROOT = path.resolve(__dirname, '../../..');
/** The stored rides: each whole file of replays/ and judged/, in name order, the riders' first. */
export const stored: Stored[] = ['replays', 'judged'].flatMap((folder) => {
  const full = path.join(ROOT, folder);
  if (!fs.existsSync(full)) return [];
  return fs.readdirSync(full).filter((name) => name.endsWith('.json')).sort().map((name) => ({
    name: `${folder}/${name}`,
    file: JSON.parse(fs.readFileSync(path.join(full, name), 'utf8')) as ReplayFile,
  }));
});

/** Whether a ride starts in a level with a fight of the role. */
export const startsWith = (role: RoleName, file: ReplayFile): boolean => data.level(file.start.level).fights.some((x) => x.row.role === role);

/** Whether a file is a ride of this tree's data set; any other refusal of the loop's is thrown on. */
export function ofThisDataSet(file: ReplayFile): boolean {
  try {
    refuseReplay(file, data);
    return true;
  } catch (e) {
    if (e instanceof ReplayDataSetError) return false;
    throw e;
  }
}

/** A ride played anew from its file on the real loop, every step of it under the maker's watch. The loop refuses a file of another data set by name. */
export function playedUnderWatch(maker: Maker, file: ReplayFile): Seen {
  refuseReplay(file, data);
  const inputs = inputsByTick(file);
  const sim = createSim(file.start, file.seed, file.capRow, buildModules(), { data, buildCommit: file.buildCommit });
  const seen = newSeen();
  for (let played = 0; played < file.steps; played++) watch(maker, sim.state, sim.step(inputs.get(played) ?? []).events, seen);
  return seen;
}
