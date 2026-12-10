// THE SWEEP OF A STORED RIDE FOR THE THINGS OF THE FLOORS (shared by tests/world/floors/land1-rides-painted.test.ts
// and tests/world/floors/land1-late-rides-painted.test.ts; what is held and what is not is said at the head of
// the first). The ride is made again whole by the real rules at the view it was recorded at
// (tests/scenes/level/stored-ride.ts), the scene's list is read twice a second of the rules, and each thing of a
// kind the floors paint is laid on a sink that writes down. No number of the game and no name of a frame is typed.
import { readFileSync } from 'node:fs';
import type { WorldKind } from '../../../src/contracts/world';
import { ticksOf } from '../../../src/sim/contract/index';
import { FLAG, MAP_GATE, asWorldItem } from '../../../src/scenes/level/kinds';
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

/** The kinds of the world the floors paint (src/world/floors/index.ts, paintFloors). */
export const FLOORS_KINDS: readonly WorldKind[] = ['ground', 'solid', 'prop', 'arenaWall', 'gem', 'coin', 'pickup', 'chest'];
/** The form of a thing itself on a solid; any other is a foot of it. */
export const ITSELF = '';
/** The form of a ring's wall after its fight (src/world/floors/ring-wall.ts). */
const RING_DEAD = 'dead';
/** The window a ride of each cap row is drawn into (config/showcase.json). */
const WINDOW_OF: Record<string, string> = { computer: 'wide', ipad: 'ipad', phone: 'phoneUpright' };
/** The steps between two looks at the list: twice a second of the rules. */
const EVERY = Math.round(ticksOf(1) / 2);

const PACKS = ['la1', 'common'].map((name) => JSON.parse(readFileSync(`public/assets/${name}/pack.json`, 'utf8')) as PackJson);

export interface Row { seen: number; pictures: number; frames: Set<string> }
export interface Swept {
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
export function sweep(path: string): Swept {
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

/** The packs as they are made, held, and every painter of the floors named outright (see the first test's head: NOT HELD HERE). */
export function holdFloors(): void {
  for (const p of PACKS) hold(p);
  registerFloors(); registerThings(); registerSolids(); registerRingWall(); registerRaised();
}

/** The same put back, the last named first. */
export function dropFloors(): void {
  unregisterRaised(); unregisterRingWall(); unregisterSolids(); unregisterThings(); unregisterFloors();
  for (const p of PACKS) drop(p);
}

/** The rows of a look on a solid itself (its key in the tally). */
export const rowsOf = (s: Swept, look: string): Row[] => [...s.rows].filter(([key]) => key === `solid "${look}" "${ITSELF}"`).map(([, r]) => r);
