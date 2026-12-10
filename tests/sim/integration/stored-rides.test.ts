// The stored rides and the two words of the window and the facing: R96 (`ViewSize.hudTray`, the tray's
// foot) and R101 (the input `face`, `Rider.faceTold`). Each is hashed only where it is given. A stored ride
// (replays/ and judged/, each the whole file of one rider's run) is played here from its file on the real
// loop with every real module: each of its checkpoints and its end are held against the file's, and the
// state it ends in holds each word's key exactly where the file gives the word.
//
// What this file held before, and why it is turned (the lead's ruling of Dec 4, 2026, 5:41 PM MT): it held
// that every stored ride "was made before either word and gives neither". That was the proof of one round,
// that R96 and R101 moved no ride made before them (the lead's order of 11:51 AM MT); it landed with that
// round. The rides are now made anew on a tree whose page gives the tray, so a ride may give either word,
// and the per-ride claim is gone. What stands from now on is read from the file itself, no window's name
// known here:
//  - the tray's key stands in the last state exactly where the LAST window the play takes (the start's, or
//    the last an input `view` sends) gives a tray that hangs lower than its top strip (state.ts, baseOf:
//    else the key is left off). The last and not any: each window writes the base anew, so a ride that
//    turned from a window with a tray to one without ends with none;
//  - the told side stands exactly where the LAST input `face` of the file tells one, and is that side: a
//    `face` with no side takes the key away (state.ts, setFaceTold).
//
// The one play: the shortest ride, not all of them. The replay tool plays every one (`node tools/replay.mjs`,
// each to its last checkpoint); a play of each here would cost the whole `npm test` minutes for the same
// answer.
//
// PICK (the lead's mail of Dec 4, 2026, 11:58 AM MT: "ON THE HEAD the nine stored rides are of the main
// before it; the capture's builder makes them anew"; no line of the plan names a test for such a tree;
// src/sim/loop/replay.ts, refuseReplay): a stored ride made on another data set is no proof of anything on
// this tree, and the loop refuses it by name. Where no stored ride is of this tree's data set the play is
// SKIPPED, by name in the run's count, never passed in silence; it runs again the moment the rides are made
// anew. To undo: take the skipIf away.
// No number of the game is typed here.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ReplayDataSetError } from '../../../src/sim/contract/index';
import type { ReplayFile, ViewSize } from '../../../src/sim/contract/index';
import { buildModules, playReplay, refuseReplay } from '../../../src/sim/index';
import { data } from './bed';
import { rideLimit } from './limits';

rideLimit();

const ROOT = path.resolve(__dirname, '../../..');
const FOLDERS = ['replays', 'judged'];

interface Stored {
  name: string;
  file: ReplayFile;
}

const stored: Stored[] = FOLDERS.flatMap((folder) => {
  const full = path.join(ROOT, folder);
  if (!fs.existsSync(full)) return [];
  return fs.readdirSync(full).filter((n) => n.endsWith('.json')).sort().map((n) => ({
    name: `${folder}/${n}`,
    file: JSON.parse(fs.readFileSync(path.join(full, n), 'utf8')) as ReplayFile,
  }));
});

/** Whether a file is a ride of this tree's data set; any other refusal of the loop's is thrown on. */
function ofThisDataSet(file: ReplayFile): boolean {
  try {
    refuseReplay(file, data);
    return true;
  } catch (e) {
    if (e instanceof ReplayDataSetError) return false;
    throw e;
  }
}

/** The stored rides this tree can play, the shortest first (by name where two are as long). */
const mine = stored.filter((s) => ofThisDataSet(s.file)).sort((a, b) => a.file.steps - b.file.steps || (a.name < b.name ? -1 : 1));

/** The last window a play of the file takes: its start's, or the last an input `view` sends; none where it gives none. */
function lastWindow(file: ReplayFile): ViewSize | undefined {
  let last: ViewSize | undefined = file.start.view;
  for (const i of file.inputs) if (i.type === 'view') last = i;
  return last;
}

/** Whether a window gives a tray: one that hangs lower than its top strip (absent, the strip is none). */
function givesTray(view: ViewSize | undefined): boolean {
  return view !== undefined && view.hudTray !== undefined && view.hudTray > (view.hudTop ?? 0);
}

/** The side the last input `face` of the file tells; undefined where none is told or the last takes it away. */
function lastTold(file: ReplayFile): 1 | -1 | undefined {
  let side: 1 | -1 | undefined;
  for (const i of file.inputs) if (i.type === 'face') side = i.side;
  return side;
}

describe('the stored rides, with the tray\'s foot (R96) and the told facing side (R101) in the contract', () => {
  it('there are stored rides to hold', () => {
    expect(stored.length).toBeGreaterThan(0);
  });

  it.skipIf(mine.length === 0)('the shortest stored ride of this tree\'s data set, played anew, meets every checkpoint of its file with the same hash, and its end, and ends with the tray\'s key and the told side exactly where its file gives them', () => {
    const { name, file } = mine[0]!;
    expect(file.checkpoints.length, `checkpoints of ${name}`).toBeGreaterThan(0);
    const sim = playReplay(file, buildModules(), { data });
    const played = sim.state.log.checkpoints.map((c) => ({ gateTick: c.gateTick, tick: c.tick, why: c.why, hash: c.hash }));
    const recorded = file.checkpoints.map((c) => ({ gateTick: c.gateTick, tick: c.tick, why: c.why, hash: c.hash }));
    expect(played, `checkpoints of ${name}`).toEqual(recorded);
    expect(sim.state.run.end, `the end of ${name}`).toEqual(file.end);
    // and the state it ends in holds each key exactly where the file gives the word: what is not given is
    // not there to be hashed, and what is given is
    expect('hudTray' in sim.state.view.base, `the tray's key at the end of ${name}`).toBe(givesTray(lastWindow(file)));
    const told = lastTold(file);
    expect('faceTold' in sim.state.rider, `the told side's key at the end of ${name}`).toBe(told !== undefined);
    expect(sim.state.rider.faceTold, `the told side at the end of ${name}`).toBe(told);
  });
});
