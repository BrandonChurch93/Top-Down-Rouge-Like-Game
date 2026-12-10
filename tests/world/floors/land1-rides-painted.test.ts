// ON THE STORED RIDES OF LAND 1 EVERY THING OF THE FLOORS IS PAINTED (the lead's fb29 of Dec 10, 2026, 10:14 AM
// MT: "take the next open thing of your own record ... failing test first"; his rule that a fault of the first
// ten minutes outranks every other row). The floors' own tests lay their things by hand on a sink; none rode a
// whole level with the packs as they are made and asked of EVERY thing the scene lists whether a painter of
// the floors answers for it and whether what he lays is a picture the packs hold. A thing with no painter is
// the scene's stand-in; a painter that names a frame no pack holds lays nothing (src/world/sheets/pack.ts,
// `lay`: "False where no pack held has the frame"), so the thing is unseen and nothing throws.
//
// WRITTEN TO FIND A FAULT AND FOUND NONE (MEASURED Dec 10, 2026, on main 57b00891 under the lent line): both
// rides are green as written, so no test of this file was red first and no file of src moves with it.
//
// THE TWO RIDES (replays/, made again at the view each was recorded at, read from the ride itself:
// tests/scenes/level/stored-ride.ts; not about the view):
//   1. land 1's first level, no pick of the rider's: the level a new player rides first, whole. The ground,
//      the standing stones, the props, the gems, the coins, the pickups, the chests and a ring's wall.
//   2. land 1's fifth level, every pick: the Bridge. Beside those, the rails with their gates and a raised
//      barrier (the fallen block). This ride also answers three old rows of the floors' record on a ride of
//      the real loop, where they had stood on stills and on beds laid by hand:
//        O1158 (a wall with no legal ground was a flat of grey): every wall the scene lists lays pictures.
//        O1671 (the levels of land 1 that raise a barrier: "none of them is ridden"): this one is.
//        O1593 (the fallen block's cracked picture was never drawn): more than one picture of it is laid.
//
// WHAT IS HELD, on every sampled step (twice a second of the rules) of each ride, for every item of a kind the
// floors paint (FLOORS_KINDS):
//   a. a painter stands for its kind, look and form: no thing of the floors is the scene's stand-in;
//   b. every picture he lays is a frame the packs hold;
//   c. he lays a picture, or one of the four things below, each another test's or another owner's:
//      - a solid that gives way (DrawItem.gives: the scene cuts its pictures about the knight;
//        tests/scenes/level, the give-way's own tests);
//      - a foot (a form other than the thing's own on a solid): its shade alone, a shape under Node, where no
//        texture stands; it must lay something;
//      - a ring's wall that is neither locked nor dead (src/world/floors/ring-wall.ts l.137: nothing, by rule);
//      - a gate of the rules where the wall's run holds the painted gate (src/world/floors/walls.ts,
//        gateIsPainted: the wall's painter laid it; tests/world/floors/gate-way.test.ts, rail.test.ts).
//   d. the test bites: each kind of the ride's list (WANTED) is seen on it.
// NOT HELD HERE, said so: the painters are named outright (register), not through the pack's door (`paint`
// and `enter` of src/world/index.ts load nothing under Node), so a look the pack holds back
// (pipeline/art/held.json) would not show here; no pixel is drawn, so what a picture looks like is not
// held; the steps between two samples are not read. `LAND1_RIDES=all` prints the tally.
// No number of the game and no name of a frame is typed.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { WorldKind } from '../../../src/contracts/world';
import { ticksOf } from '../../../src/sim/contract/index';
import { BARRIER, FLAG, MAP_GATE, MAP_WALL, asWorldItem } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel, shareOf } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { frameInfo, lookFor } from '../../../src/world/index';
import { registerFloors, unregisterFloors } from '../../../src/world/floors/index';
import { registerRaised, unregisterRaised } from '../../../src/world/floors/raised';
import { registerRingWall, unregisterRingWall } from '../../../src/world/floors/ring-wall';
import { registerSolids, unregisterSolids } from '../../../src/world/floors/solids';
import { registerThings, unregisterThings } from '../../../src/world/floors/things';
import { WALLS_PART, gateIsPainted } from '../../../src/world/floors/walls';
import { drop, hold } from '../../../src/world/sheets/pack';
import type { PackJson } from '../../../src/world/sheets/pack';
import { copy, recorder, windowPx } from '../../scenes/level/run';
import { storedRide } from '../../scenes/level/stored-ride';
import { RIDE_MS } from './limits';

/** The kinds of the world the floors paint (src/world/floors/index.ts, paintFloors). */
const FLOORS_KINDS: readonly WorldKind[] = ['ground', 'solid', 'prop', 'arenaWall', 'gem', 'coin', 'pickup', 'chest'];
/** The form of a thing itself on a solid; any other is a foot of it. */
const ITSELF = '';
/** The form of a ring's wall after its fight (src/world/floors/ring-wall.ts). */
const RING_DEAD = 'dead';
/** The window a ride of each cap row is drawn into (config/showcase.json). */
const WINDOW_OF: Record<string, string> = { computer: 'wide', ipad: 'ipad', phone: 'phoneUpright' };
/** The steps between two looks at the list: twice a second of the rules. */
const EVERY = Math.round(ticksOf(1) / 2);

const PACKS = ['la1', 'common'].map((name) => JSON.parse(readFileSync(`public/assets/${name}/pack.json`, 'utf8')) as PackJson);

interface Row { seen: number; pictures: number; frames: Set<string> }
interface Swept {
  steps: number;
  looks: number;
  rows: Map<string, Row>;
  kinds: Set<string>;
  /** Faults by rule, each a line that names the step and the thing. */
  standIn: string[];
  unheld: string[];
  unseen: string[];
}

/** The ride made again whole; the list read twice a second, each thing of the floors laid on a sink that writes down. */
function sweep(path: string): Swept {
  const { file, sim, inputsAt } = storedRide(path);
  const win = windowPx(WINDOW_OF[file.capRow]!);
  const model = new SceneModel();
  model.setScreen(win.width, win.height);
  const out: Swept = { steps: 0, looks: 0, rows: new Map(), kinds: new Set(), standIn: [], unheld: [], unseen: [] };
  // The loop is bound by the ride's own length.
  for (let n = 0; n < file.steps; n++) {
    const report = sim.step(inputsAt(sim.state.run.gateTick));
    model.tick(sim.state, report.events);
    out.steps++;
    if (n % EVERY !== 0) continue;
    out.looks++;
    const list = copy(model.list(sim.state, 0));
    const cam = model.camera;
    const pixelL = 1 / Math.max(win.width / cam.w, win.height / cam.h);
    const now = sim.state.clock.tick + shareOf(sim.state, 0);
    for (const o of list as DrawItem[]) {
      if (!FLOORS_KINDS.includes(o.kind)) continue;
      const key = `${o.kind} "${o.look}" "${o.form}"`;
      const at = `step ${n}: ${key} id ${o.id}`;
      out.kinds.add(o.kind);
      let row = out.rows.get(key);
      if (!row) { row = { seen: 0, pictures: 0, frames: new Set() }; out.rows.set(key, row); }
      row.seen++;
      // a. a painter stands
      if (lookFor(o.kind, o.look, o.form) === null) { out.standIn.push(at); continue; }
      const rec = recorder();
      layItem(o, Object.assign(rec.sink, { now, pixelL }));
      // b. every picture is a frame the packs hold
      for (const p of rec.pictures) {
        row.frames.add(p.frame);
        if (frameInfo(p.frame) === null) out.unheld.push(`${at}: ${p.frame}`);
      }
      row.pictures += rec.pictures.length;
      // c. a picture, or one of the four
      if (rec.pictures.length > 0) continue;
      if (o.gives !== undefined) continue;
      if (o.kind === 'solid' && o.form !== ITSELF && o.look !== MAP_GATE) { if (rec.parts.length === 0) out.unseen.push(`${at}: a foot that lays nothing`); continue; }
      if (o.kind === 'arenaWall' && o.form !== RING_DEAD && (o.flags & FLAG.set) === 0) continue;
      if (o.kind === 'solid' && o.look === MAP_GATE && (gateIsPainted(WALLS_PART, asWorldItem(o)) || rec.parts.length > 0)) continue;
      out.unseen.push(`${at}: no picture`);
    }
  }
  if (process.env.LAND1_RIDES === 'all') {
    console.log(`LAND 1 RIDES: ${path}: ${out.steps} steps, the list read ${out.looks} times`);
    for (const [key, r] of [...out.rows].sort()) console.log(`LAND 1 RIDES:   ${key}: seen ${r.seen}, pictures ${r.pictures}, ${r.frames.size} frames`);
  }
  return out;
}

const FIRST_LEVEL = 'replays/la1-1-none-seed-0.json';
const THE_BRIDGE = 'replays/la1-5-all-seed-0.json';

describe('the things of the floors on the stored rides of land 1, with the packs as they are made (the lead\'s fb29)', () => {
  beforeAll(() => {
    for (const p of PACKS) hold(p);
    registerFloors(); registerThings(); registerSolids(); registerRingWall(); registerRaised();
  });
  afterAll(() => {
    unregisterRaised(); unregisterRingWall(); unregisterSolids(); unregisterThings(); unregisterFloors();
    for (const p of PACKS) drop(p);
  });

  it('the first level, whole: every thing of the floors has its painter, every picture he lays is held by the packs, and none is unseen', { timeout: RIDE_MS }, () => {
    const s = sweep(FIRST_LEVEL);
    // d. the test bites: every kind the floors paint is on this ride
    expect([...s.kinds].sort()).toEqual([...FLOORS_KINDS].sort());
    expect(s.standIn, 'things of the floors with no painter (the scene\'s stand-in)').toEqual([]);
    expect(s.unheld, 'pictures named that no pack holds (nothing is laid for them)').toEqual([]);
    expect(s.unseen, 'things of the floors whose painter lays no picture').toEqual([]);
  });

  it('the Bridge (the fifth level): the same; and every wall lays pictures (O1158), the raised barrier is ridden (O1671) and shows more than one picture (O1593), each gate is the wall\'s own painted one or is laid', { timeout: RIDE_MS }, () => {
    const s = sweep(THE_BRIDGE);
    const of = (look: string): Row[] => [...s.rows].filter(([key]) => key === `solid "${look}" "${ITSELF}"`).map(([, r]) => r);
    // d. the test bites: the walls, the gates and the barrier are on this ride
    for (const look of [MAP_WALL, MAP_GATE, BARRIER]) expect(of(look).length, look).toBe(1);
    expect(s.standIn, 'things of the floors with no painter (the scene\'s stand-in)').toEqual([]);
    expect(s.unheld, 'pictures named that no pack holds (nothing is laid for them)').toEqual([]);
    expect(s.unseen, 'things of the floors whose painter lays no picture').toEqual([]);
    // O1158: a wall is pictures at every look at it (rule c holds each; here the count, so that it bites)
    const wall = of(MAP_WALL)[0]!;
    expect(wall.seen).toBeGreaterThan(0);
    expect(wall.pictures).toBeGreaterThanOrEqual(wall.seen);
    // O1671, O1593: the barrier is raised on this ride and is drawn in more than one picture while it stands
    const barrier = of(BARRIER)[0]!;
    expect(barrier.seen).toBeGreaterThan(0);
    expect(barrier.frames.size).toBeGreaterThan(1);
  });
});
