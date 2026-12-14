// A CHEST THAT LIES IS IN THE PICTURE (the lead's fb27 of Dec 10, 2026, 8:47 AM MT, row A: a chest the knight
// can take must be seen; the lead's fb28 of 9:50 AM MT rules the bound for the chest of a boss and a war chest:
// "not touched before the step at which the scene first shows it"; the rider and field's builder's mail of
// 11:24 AM MT: "an elite's chest at once"). tests/world/floors/giant-chest-after-fall.test.ts holds the first
// giant's chest on beds laid by hand. NOT DONE there, said in my record: an elite's chest. This file rides it.
//
// WHAT IS HELD, on a stored ride made again whole by the real rules (tests/scenes/level/stored-ride.ts), for
// every chest the rules drop whose source has no wait (every source but those of WAITS below):
//   a. from the step it drops to the step it opens, on every step at which it lies unopened in the rules' field
//      and its place is in the picture (the camera's own box, no margin), the scene lists it;
//   b. the floors' painter stands for it and lays at least one picture, every one a frame the packs hold, the
//      strongest not clear through;
//   c. the test bites: the ride holds such a chest, and it is opened on the ride.
// PRINTED, pinned nowhere (`CHEST_SEEN=all`): for each chest of the ride, of every source, the step it dropped,
// the step it opened and the steps it lay in the picture's box and was listed.
// NOT HELD HERE, said so: the chest of a boss and a war chest (their wait is the other file's and the rider and
// field's own tests'); what the picture looks like (no pixel is drawn); a chest whose place lies outside the
// camera's box; whether a chest touched on the step it drops was ever seen (it cannot be: the lead's fb32 of
// 11:56 AM MT rules the same of the giant's, "no fault as ruled").
// Not about the view: the ride is made again at the view it was recorded at, read from the ride itself.
// No number of the game and no name of a frame is typed.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { ChestSource } from '../../../src/sim/contract/types';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel, shareOf } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { frameInfo, lookFor } from '../../../src/world/index';
import { copy, recorder, windowPx } from '../../scenes/level/run';
import { storedRide } from '../../scenes/level/stored-ride';
import { LONG_RIDE_MS } from './limits';
import { dropFloors, holdFloors } from './ride-sweep';
import { rideOfView } from './showcase-ride';

/** The sources whose chest waits for the show of a death (the lead's fb28; src/sim/contract/types.ts, ChestSource). */
const WAITS: readonly ChestSource[] = ['boss', 'war'];
/** The window a ride of each cap row is drawn into (config/showcase.json). */
const WINDOW_OF: Record<string, string> = { computer: 'wide', ipad: 'ipad', phone: 'phoneUpright' };
/** The land's last level, every pick: the stored ride on which elites die (judged/), read by the view of the
 *  showcase that names it (config/showcase.json: the land's lord on the iPad) and by no name of a file, so that a
 *  new record of the stored rides moves it with the view (tests/world/floors/showcase-ride.ts). */
const RIDE = rideOfView('land-1', 'still3');

interface Followed {
  id: number; source: ChestSource; dropped: number; opened: number | null;
  /** The steps it lay unopened with its place in the picture, and of those the steps the scene listed it. */
  inView: number; listed: number;
  faults: string[];
}

function follow(path: string): Followed[] {
  const { file, sim, inputsAt } = storedRide(path);
  const win = windowPx(WINDOW_OF[file.capRow]!);
  const model = new SceneModel();
  model.setScreen(win.width, win.height);
  const all: Followed[] = [];
  const open = new Map<number, Followed>();
  // The loop is bound by the ride's own length.
  for (let n = 0; n < file.steps; n++) {
    const report = sim.step(inputsAt(sim.state.run.gateTick));
    model.tick(sim.state, report.events);
    for (const e of report.events) {
      if (e.type === 'chestDropped') {
        const f: Followed = { id: e.id, source: e.source, dropped: n, opened: null, inView: 0, listed: 0, faults: [] };
        all.push(f);
        open.set(e.id, f);
      }
      if (e.type === 'chestOpened') { const f = open.get(e.id); if (f) f.opened = n; }
    }
    if (open.size === 0) continue;
    const list = copy(model.list(sim.state, 0)) as DrawItem[];
    const cam = model.camera;
    const pixelL = 1 / Math.max(win.width / cam.w, win.height / cam.h);
    const now = sim.state.clock.tick + shareOf(sim.state, 0);
    for (const f of [...open.values()]) {
      const inField = sim.state.field.chests.find((c) => c.id === f.id);
      if (f.opened !== null || inField === undefined || inField.opened) { open.delete(f.id); continue; }
      if (Math.abs(inField.pos.x - cam.x) > cam.w / 2 || Math.abs(inField.pos.y - cam.y) > cam.h / 2) continue;
      f.inView++;
      const at = `step ${n}: the chest ${f.id} (${f.source}, dropped at step ${f.dropped})`;
      const o = list.find((item) => item.kind === 'chest' && item.id === f.id);
      // a. the scene lists it
      if (!o) { f.faults.push(`${at} lies in the picture's box and is not listed`); continue; }
      f.listed++;
      // b. a painter stands and lays pictures the packs hold
      if (lookFor(o.kind, o.look, o.form) === null) { f.faults.push(`${at} has no painter (the scene's stand-in)`); continue; }
      const rec = recorder();
      layItem(o, Object.assign(rec.sink, { now, pixelL }));
      for (const p of rec.pictures) if (frameInfo(p.frame) === null) f.faults.push(`${at}: ${p.frame} is held by no pack`);
      if (rec.pictures.reduce((most, p) => Math.max(most, p.alpha), 0) <= 0) f.faults.push(`${at}: no picture that can be seen is laid`);
    }
  }
  if (process.env.CHEST_SEEN === 'all') {
    for (const f of all) console.log(`CHEST SEEN ${path}: chest ${f.id} (${f.source}): dropped at step ${f.dropped}, opened ${f.opened ?? 'never'}; unopened in the picture's box ${f.inView} steps, listed on ${f.listed}; faults ${f.faults.length}`);
  }
  return all;
}

describe('a chest with no wait lies in the picture from the step it drops to the step it opens (the lead\'s fb27; an elite\'s chest, ridden)', () => {
  beforeAll(holdFloors);
  afterAll(dropFloors);

  it('the land\'s last level, every pick: every chest of a source with no wait is listed by the scene and laid by the floors\' painter on every step it lies in the picture\'s box', { timeout: LONG_RIDE_MS }, () => {
    const chests = follow(RIDE).filter((f) => !WAITS.includes(f.source));
    // c. the test bites
    expect(chests.length).toBeGreaterThan(0);
    expect(chests.some((f) => f.opened !== null && f.listed > 0)).toBe(true);
    expect(chests.flatMap((f) => f.faults).slice(0, 12), 'chests that lay in the picture\'s box unseen').toEqual([]);
  });
});
