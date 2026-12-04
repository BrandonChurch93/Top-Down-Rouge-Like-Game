// The stored rides and the round's two words of the window and the facing (the lead's order of Dec 4, 2026,
// 11:51 AM MT: "the nine stored rides proven not to move; name the test that holds that a stored ride's hash
// stands with R96 and R101 in"). R96 (`ViewSize.hudTray`, the tray's foot) and R101 (the input `face`,
// `Rider.faceTold`) are hashed only where they are given. A stored ride (replays/ and judged/, each the
// whole file of one rider's run) was made before either word and gives neither, so every hash of it must
// stand: the shortest of them is played here from its file on the real loop with every real module, and
// each of its checkpoints and its end are held against the file's.
//
// The one play: the shortest ride, not all of them. The replay tool plays every one (`node tools/replay.mjs`,
// each to its last checkpoint); a play of each here would cost the whole `npm test` minutes for the same
// answer. That every stored ride gives neither word is read from each file, which costs no ride.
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

/** Every window a ride gives: its start's, and each its inputs send. */
function windowsOf(file: ReplayFile): ViewSize[] {
  const sent = file.inputs.flatMap((i) => (i.type === 'view' ? [{ w: i.w, h: i.h, hudTop: i.hudTop, hudOver: i.hudOver, hudTray: i.hudTray } as ViewSize] : []));
  return file.start.view === undefined ? sent : [file.start.view, ...sent];
}

describe('the stored rides, with the tray\'s foot (R96) and the told facing side (R101) in the contract', () => {
  it('there are stored rides to hold', () => {
    expect(stored.length).toBeGreaterThan(0);
  });

  it.each(stored.map((s) => [s.name, s] as const))('%s gives neither word: no window of it carries a tray, and no input of it tells a side', (_name, s) => {
    expect(windowsOf(s.file).filter((v) => v.hudTray !== undefined)).toEqual([]);
    expect(s.file.inputs.filter((i) => i.type === 'face')).toEqual([]);
  });

  it.skipIf(mine.length === 0)('the shortest stored ride of this tree\'s data set, played anew, meets every checkpoint of its file with the same hash, and its end', () => {
    const { name, file } = mine[0]!;
    expect(file.checkpoints.length, `checkpoints of ${name}`).toBeGreaterThan(0);
    const sim = playReplay(file, buildModules(), { data });
    const played = sim.state.log.checkpoints.map((c) => ({ gateTick: c.gateTick, tick: c.tick, why: c.why, hash: c.hash }));
    const recorded = file.checkpoints.map((c) => ({ gateTick: c.gateTick, tick: c.tick, why: c.why, hash: c.hash }));
    expect(played, `checkpoints of ${name}`).toEqual(recorded);
    expect(sim.state.run.end, `the end of ${name}`).toEqual(file.end);
    // and the state it ends in holds neither key: what is not given is not there to be hashed
    expect('hudTray' in sim.state.view.base).toBe(false);
    expect('faceTold' in sim.state.rider).toBe(false);
  });
});
