// The dev page of the Walled Courtyard's pillars (work/SAMPLE-MAP.md 3.2, P10). The scene of the build
// (createLevelScene of src/scenes/level/index.ts) on the one render path of the build (src/core/renderer.ts),
// shown a run of the real rules (createSim of src/sim/index.ts with the modules of the registry) started at
// the first level of the first land whose map shape is the plan's Walled Courtyard (GAME-PLAN-systems.md
// l.437 to l.449, read from the plan's own table: no level's number is typed here). The page rides it by
// inputs alone: toward the middle of the pillars named, a share of the way, then it holds still. The packs
// come in by the app's own door (`install(base)`, then the door's `enter` of the run's level), so the
// pillars are drawn by the painter the game names for the class 'pillar' (src/world/floors/solids.ts).
// The page reads no clock and draws nothing of its own. No part of the built site.
import { Container } from 'pixi.js';
import { createStage, finish } from '../../../../src/core/renderer';
import { courtyardPillars, levels, planTable, settingNumber } from '../../../../src/data/index';
import { CAP_ROW_NAMES, STEER_GRID, buildModules, createSim, firstRideStart, viewOf } from '../../../../src/sim/index';
import type { CapRowName, InputBody, Sim, State } from '../../../../src/sim/index';
import { createLevelScene } from '../../../../src/scenes/level/index';
import type { LevelView } from '../../../../src/scenes/level/view';
import { levelId } from '../../../../src/sim/contract/data';
import { planPoint } from '../../../../src/sim/contract/ground';
import { install, lookFor, packOf } from '../../../../src/world/index';
import type { WorldDoor } from '../../../../src/world/index';

/** The plan's word for the walled square with the pillars (GAME-PLAN-systems.md l.441, l.450; BALANCE-feel.md l.305). */
const COURTYARD = 'Walled Courtyard';
/** The class of the contract for a Courtyard's pillar (src/sim/contract/types.ts l.869). */
const PILLAR = 'pillar';

/** The number of the first level whose map shape is the Courtyard, from the plan's table. */
function firstCourtyard(): number {
  const table = planTable('GAME-PLAN-systems').tables.find((t) => t.header.includes('Map shape'));
  if (!table) throw new Error('the plan has no table of the map shapes (GAME-PLAN-systems.md, How the ten levels differ)');
  const row = table.rows.find((r) => r[table.header.indexOf('Map shape')] === COURTYARD);
  if (!row) throw new Error(`the plan's table of the map shapes has no ${COURTYARD}`);
  return Number(row[table.header.indexOf('Level')]);
}

const canvas = document.getElementById('stage') as HTMLCanvasElement;
const width = window.innerWidth;
const height = window.innerHeight;
const stage = await createStage(canvas, width, height);
const top = new Container();
const scene = createLevelScene();
top.addChild(scene.root);
scene.resize(width, height);
let run: Sim | null = null;
let door: WorldDoor | null = null;

function need(): Sim {
  if (!run) throw new Error('No run is started: call courtyardDev.startRun first');
  return run;
}

/** Every overlay answered with its first choice, as the sheets' level page answers it (src/world/sheets/dev/level.ts). */
function overlayInputs(state: State): InputBody[] | null {
  const overlay = state.run.overlay;
  if (overlay === null) return null;
  if (state.run.gateTick < overlay.inputFrom) return [];
  if (overlay.kind === 'revive') return [{ type: 'prompt', prompt: 'revive', rise: true }];
  if (overlay.kind === 'chest') {
    if (overlay.stage === 'reveal') return [{ type: 'skip' }];
    if (overlay.stage === 'choice') return [{ type: 'prompt', prompt: 'chestChoice', choice: overlay.choices[0] ?? null }];
    return [{ type: 'prompt', prompt: 'chestCollect' }];
  }
  if (overlay.banishAsk !== null) return [{ type: 'cancel' }];
  if (overlay.cards.length === 0) return [{ type: 'skip' }];
  return [{ type: 'pick', position: 0 }];
}

const courtyardDev = {
  width, height,
  /** Start a run of the real rules at the first land's first Walled Courtyard, in this window's view. */
  startRun(row: string, seed: number): { level: string; view: { w: number; h: number }; pillars: { id: number; x: number; y: number; inField: boolean }[] } {
    if (!(CAP_ROW_NAMES as readonly string[]).includes(row)) throw new Error(`There is no cap row "${row}": the rows are ${CAP_ROW_NAMES.join(', ')}`);
    const level = levelId({ land: levels[0]!.number, level: firstCourtyard() });
    run = createSim({ ...firstRideStart(), level, view: viewOf(width / height) }, seed, row as CapRowName, buildModules());
    scene.reset();
    return { level, view: { w: run.state.view.w, h: run.state.view.h }, pillars: courtyardDev.pillars() };
  },
  /**
   * The Courtyard's pillars where the plan pins them (BALANCE-feel.md l.305; the data's courtyardPillars, each
   * pair to the state by planPoint, as src/sim/field/solids.ts places them): a pillar's id is its number in
   * that order, from 0. `inField` says whether the rules hold a solid of the class 'pillar' with that id in
   * the window of the field as it stands now.
   */
  pillars(): { id: number; x: number; y: number; inField: boolean }[] {
    const held = new Set((need().state.field.solids ?? []).filter((s) => s.class === PILLAR).map((s) => s.id));
    return courtyardPillars().map((p, id) => ({ id, ...planPoint(p.x_L, p.y_L), inField: held.has(id) }));
  },
  /**
   * Ride from where the knight stands toward the middle of the pillars named, until `share` of that way is
   * ridden or `seconds` of the rules' clock are over; the scene is ticked with every step's events, as the
   * app ticks it. The share and the seconds are the rider's way, no number of the game.
   */
  rideToward(ids: number[], share: number, seconds: number): { end: string; clockS: number; enemies: number; tick: number; x: number; y: number; view: { x: number; y: number; w: number; h: number } } {
    const sim = need();
    const hz = settingNumber('sim_step_hz');
    const marks = courtyardDev.pillars().filter((p) => ids.includes(p.id));
    if (marks.length !== ids.length) throw new Error(`the run has no pillar of every id asked (${ids.join(', ')})`);
    const from = { x: sim.state.rider.pos.x, y: sim.state.rider.pos.y };
    const mid = { x: marks.reduce((a, p) => a + p.x, 0) / marks.length, y: marks.reduce((a, p) => a + p.y, 0) / marks.length };
    const goal = { x: from.x + (mid.x - from.x) * share, y: from.y + (mid.y - from.y) * share };
    const whole = Math.hypot(goal.x - from.x, goal.y - from.y);
    let end = 'stepCap';
    for (let steps = 0; steps < 2 * seconds * hz; steps++) {
      if (sim.state.run.end !== null) { end = 'runOver'; break; }
      const p = sim.state.rider.pos;
      const left = Math.hypot(goal.x - p.x, goal.y - p.y);
      const ridden = Math.hypot(p.x - from.x, p.y - from.y);
      if (ridden >= whole) { end = 'reached'; break; }
      if (sim.state.clock.tick >= seconds * hz) { end = 'clock'; break; }
      const answer = overlayInputs(sim.state);
      // `+ 0` so that no minus zero goes into an input.
      const steer: InputBody[] = [{ type: 'steer', x: Math.round(((goal.x - p.x) / left) * STEER_GRID) + 0, y: Math.round(((goal.y - p.y) / left) * STEER_GRID) + 0 }];
      const report = sim.step(answer ?? steer);
      scene.tick(sim.state, report.events);
    }
    return { end, clockS: sim.state.clock.tick / hz, enemies: sim.state.enemies.length, tick: sim.state.clock.tick, x: sim.state.rider.pos.x, y: sim.state.rider.pos.y, view: { x: sim.state.view.x, y: sim.state.view.y, w: sim.state.view.w, h: sim.state.view.h } };
  },
  /** The app's way in, whole: `install(base)` once, then the door's `enter` of the run's own level. */
  async world(base: string): Promise<{ level: string; pack: string; ready: boolean; stood: boolean; faults: string[]; ground: boolean; pillar: boolean }> {
    const level = levelId(need().state.meta.level);
    door = install(base);
    const ready = await door.ready;
    const stood = await door.enter(level);
    return { level, pack: packOf(level), ready, stood, faults: [...door.faults()], ground: lookFor('ground', '', '') !== null, pillar: lookFor('solid', PILLAR, '') !== null };
  },
  /** One picture on the canvas; what the scene's view counted for it. */
  show(alpha: number): { parts: number; pictures: number; standIns: number; standInIds: string[] } {
    scene.setDiagnostic('none');
    scene.draw(need().state, alpha);
    stage.renderer.render(top);
    finish(stage);
    const ids = scene.standIns().map((s) => s.id);
    const counts = (scene as LevelView).counts();
    return { parts: counts.parts, pictures: counts.pictures, standIns: ids.length, standInIds: ids };
  },
  /** One picture, as a PNG data address: drawn and read in one call, before the browser lets the canvas go. */
  png(alpha: number): string {
    courtyardDev.show(alpha);
    return canvas.toDataURL('image/png');
  },
};
declare global { interface Window { courtyardDev: typeof courtyardDev } }
window.courtyardDev = courtyardDev;
