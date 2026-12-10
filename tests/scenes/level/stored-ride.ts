// A stored ride of replays/, made again by the real rules AT THE VIEW IT WAS RECORDED AT.
// A ride's file carries no word of the view it began at: its start leaves `fieldZoomStart` out, so the
// rules read the data's own start (field_zoom_start), and a ride recorded under one start is another
// ride under another (its taps no longer meet their screens: on the main of Dec 6, 2026, 3:28 AM MT,
// the stored ride of land 1 laid at no view stood 2,310 steps under one Level Up hand). So the view is
// READ FROM THE RIDE ITSELF, typed nowhere, and the test holds as the data stands and with the other
// start laid over it:
// 1. the ride as it is stored, where the rules' own checkpoint of its start (exact-rules H2) is the
//    file's first: the view is then the data's own;
// 2. where it is not (the data's start is not the ride's), each row of the data's choices
//    (field_zoom_start_choices) is given by name and played to the file's next checkpoints, until one
//    row alone makes them at the file's ticks for the file's causes. A start that names its view has
//    another hash than one that leaves it out (state.meta.start is of the hash), so there the hash
//    cannot be read: the gate's tick, the world's tick and the cause are.
// Where no row makes the stored ride it is not of this data: a loud error, never a ride that plays on
// as another.
// PICK (game-plan/systems/exact-rules.md l.193 names the ride's file; the plan and the contract give a
// ride no word of its view): read from the checkpoints, as above. To undo: this file alone, the day a
// ride's start carries the word.
import { readFileSync } from 'node:fs';
import { buildData, fieldZoomChoices } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import type { ReplayFile } from '../../../src/sim/index';

type Sim = ReturnType<typeof createSim>;

export interface StoredRide {
  file: ReplayFile;
  sim: Sim;
  /** The view the ride began at: the data's own start, or a row of its choices. */
  view: number;
  /** True where the ride is played as stored (the rules' checkpoint of its start is the file's). */
  asStored: boolean;
  /** The taps of the ride by the step they are given at (the gate's tick before the step). */
  inputsAt: (step: number) => ReplayFile['inputs'];
}

export function storedRide(path: string): StoredRide {
  const file = JSON.parse(readFileSync(path, 'utf8')) as ReplayFile;
  const first = file.checkpoints[0];
  if (!first) throw new Error(`${path} carries no checkpoint of its start`);
  const byTick = new Map<number, ReplayFile['inputs']>();
  for (const input of file.inputs) {
    const list = byTick.get(input.tick);
    if (list) list.push(input);
    else byTick.set(input.tick, [input]);
  }
  const none: ReplayFile['inputs'] = [];
  const inputsAt = (step: number): ReplayFile['inputs'] => byTick.get(step) ?? none;
  const make = (view: number | null): Sim => createSim(view === null ? file.start : { ...file.start, fieldZoomStart: view }, file.seed, file.capRow, buildModules(), { buildCommit: file.buildCommit });
  const stored = make(null);
  if (stored.state.log.checkpoints[0]?.hash === first.hash) return { file, sim: stored, view: stored.state.view.zoom, asStored: true, inputsAt };
  let rows = fieldZoomChoices(buildData()).map((view) => ({ view, sim: make(view), played: 0 }));
  // Bound: the file's own checkpoints, and its own steps.
  for (let k = 1; k < file.checkpoints.length && rows.length > 1; k++) {
    const want = file.checkpoints[k]!;
    rows = rows.filter((row) => {
      while (row.played <= want.gateTick && row.played < file.steps) {
        row.sim.step(inputsAt(row.played));
        row.played++;
      }
      const got = row.sim.state.log.checkpoints[k];
      return got !== undefined && got.gateTick === want.gateTick && got.tick === want.tick && got.why === want.why;
    });
  }
  if (rows.length !== 1) throw new Error(`${path}: ${rows.length} rows of field_zoom_start_choices make the checkpoints the file names; the ride is not of this data`);
  const view = rows[0]!.view;
  return { file, sim: make(view), view, asStored: false, inputsAt };
}
